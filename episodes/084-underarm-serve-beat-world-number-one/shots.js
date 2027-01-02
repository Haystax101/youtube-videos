// Ep 084 shots, every beat. build(X) pushes the shots with X.shot() in time order; every event is keyed to words (wt() with fractional
// fallbacks) and every pose, camera and prop value is a pure function of t. Every act starts with reset(), so frames do not depend on
// render order. Sets: prototypes/ricks-look/clay1989.js (clay court, the analogy pitch, the umpire's rule book). Cast: flat stick figures
// (makeSticky + rich faces). Weight (weight.js): every swing is act() (wind-up, fast, overshoot, settle); every stroke, lunge, cramp, limp,
// lift and fall is heavy().pose with planted feet and the hands on world points; walks get carry(); hits freeze then react; the ball falls
// with gravity. The racket is ALWAYS in Chang's right hand on court (holdRacket from the hand each frame).
import * as CL from '../../prototypes/ricks-look/clay1989.js';
import * as CC from '../../prototypes/ricks-look/clay1989crew.js';
import { cup } from '../../prototypes/ricks-look/brawn2009b.js';
import { E as EZ, track, act, ring, drag, fall, strain, footPlan, heavy, carry, spring } from '../../prototypes/ricks-look/weight.js';
import { addRich, RICH } from '../../prototypes/ricks-look/face2.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
addRich('cramp', { ...RICH.pain, teeth: 1, clench: 1, frown: 1, sweat: 1 });
addRich('gasp', { ...RICH.shock, sweat: 1 });
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const es = ease;
const camT = (fn, type = 'ms') => { const f = (s) => { const c = fn(s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };

// ---------------------------------------------------------------- light: a June afternoon in Paris (sun high from +x, a little behind the usual camera)
const vn = (x, y, z) => V(x, y, z).normalize();
Object.assign(X.LOOK, {
  paris: { base: 'day', sky: ['#3a70c8', '#78a8e0', '#d4e2ee', '#fff0d0'], fog: ['#d2d8de', 90, 700], exp: 0.86, dir: vn(0.55, 0.62, 0.56), sun: [3.5, 3.05, 2.35], amb: [[0.46, 0.50, 0.70], [0.30, 0.22, 0.18]], haze: 0,
    cast: { tint: [1.0, 0.93, 0.84], amb: '#a0909c', rim: '#ffe4b0', lit: [1.48, 1.30, 1.08], shade: [0.56, 0.46, 0.62], side: 0.28, form: 0.92 }, clouds: 'day', dust: 0.35, mist: '#ffffff' },
  park: { base: 'day', sky: ['#3a74cc', '#7aaee6', '#d6e6f0', '#fff4d8'], fog: ['#cfdae4', 80, 600], exp: 0.86, dir: vn(-0.5, 0.66, 0.56), sun: [3.4, 3.1, 2.5], amb: [[0.48, 0.56, 0.74], [0.26, 0.28, 0.2]], haze: 0,
    cast: { tint: [0.98, 0.96, 0.88], amb: '#98a0c0', rim: '#fff0c8', lit: [1.46, 1.36, 1.16], shade: [0.54, 0.52, 0.7], side: 0.26, form: 0.92 }, clouds: 'day', dust: 0.2, mist: '#ffffff' } });
X.makeEnv && X.makeEnv();

// ---------------------------------------------------------------- sets
const G = X.addSet('clay', CL.clayCourt(THREE)); G.userData.cam = cam;
const PT = X.addSet('pitch', CL.pitch(THREE)); PT.userData.cam = cam;
const fw = (x, y, z) => wp(G, V(x, y, z)), pw = (x, y, z) => wp(PT, V(x, y, z));
const HZ = CL.COURT.HZ, SL = CL.COURT.SL, GM = G.userData.marks;

// ---------------------------------------------------------------- cast (flat stick figures; Chang the 17-year-old, Lendl taller, the umpire in a blazer)
const mk = (spec, name, scale = 1) => { const c = X.addCast(X.makeSticky(THREE, { bean: true, rich: X.RICH, ...spec })); c.qaName = name; c.root.scale.setScalar(scale); return c; };
const CHANG = mk({ seed: 8417, hat: 'none', hair: '#141012', hairStyle: 'bowl', brows: 'thick', costume: { base: '#f6f6f0', stripes: '#2a9aa0', stripeN: 5, shirt: '#ffffff' }, wide: 0.92 }, 'chang', 0.96);
const LENDL = mk({ seed: 8461, hat: 'none', hair: '#6a4a30', hairStyle: 'side', brows: 'thick', costume: { base: '#f6f6f0', vstripes: '#e8ecf2', shirt: '#ffffff' }, wide: 1.05 }, 'lendl', 1.07);
const UMP = mk({ seed: 8433, hat: 'none', hair: '#9a9aa2', hairStyle: 'side', glasses: true, tache: true, tacheC: '#8a8a92', costume: { base: '#1f2a4a', shirt: '#ffffff' } }, 'umpire');
const KEEP = mk({ seed: 8488, hat: 'none', hair: '#3a2416', hairStyle: 'side', costume: { base: '#f0c020', stripes: '#1a1a1a', stripeN: 3 } }, 'keeper');
const TAKER = mk({ seed: 8489, hat: 'none', hair: '#1a1410', hairStyle: 'bowl', costume: { base: '#d8261c', shirt: '#ffffff' } }, 'taker');
const ALL = [CHANG, LENDL, UMP, KEEP, TAKER];
CHANG.setTalk(X.talk('chang')); LENDL.setTalk(X.talk('lendl')); UMP.setTalk(X.talk('umpire'));
const HC = heavy(THREE, CHANG), HL = heavy(THREE, LENDL), HU = heavy(THREE, UMP), HK = heavy(THREE, KEEP), HT = heavy(THREE, TAKER);
const HOF = new Map([[CHANG, HC], [LENDL, HL], [UMP, HU], [KEEP, HK], [TAKER, HT]]);

// ---------------------------------------------------------------- props
const P_ = (o, cls = 'paper') => { o.traverse(q => (q.userData.noCheck = true)); o.userData.cls = cls; return X.addProp(o); };
const RK_C = P_(CL.racket(THREE, { frame: '#f4f4f0', accent: '#1f8a9a' }), 'metal'), RK_L = P_(CL.racket(THREE, { frame: '#2a2a30', accent: '#d8261c' }), 'metal');
const BALL = P_(CL.tennisBall(THREE, { r: 0.05 }), 'cloth'), BALL2 = P_(CL.tennisBall(THREE, { r: 0.05 }), 'cloth'), TRAIL = X.addProp(CL.ballTrail(THREE, { n: 9, w: 0.045 }));
const BOTTLE = P_(CL.bottle(THREE), 'paint'), BOOK = P_(CL.ruleBook89(THREE)), CUP = P_(cup(THREE), 'metal');
const FBALL = P_((() => { const g = new THREE.Group(); const tex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#f6f6f0'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#1a1a1e';
  for (let i = 0; i < 6; i++) { x.beginPath(); const cx = 20 + i * 44, cy = 40 + (i % 2) * 48; for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * PI; x.lineTo(cx + 15 * Math.cos(a), cy + 15 * Math.sin(a)); } x.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); m.castShadow = true; g.add(m); g.userData.spin = m; return g; })(), 'paint');
const MYPROPS = [RK_C, RK_L, BALL, BALL2, BOTTLE, BOOK, CUP, FBALL];
// ---------------------------------------------------------------- effects (clay1989crew.js): clay dust, ball marks, sweat, racket swish, flashes; all pure functions of t and per-shot event lists
const PUFF = CC.clayPuffs(THREE), MARKS = CC.ballMarks(THREE), DROPS = CC.sweatDrops(THREE), FLASH = CC.flashStar(THREE);
for (const g of [PUFF, MARKS, DROPS, FLASH]) X.scene.add(g);
const SWC = X.addProp(CC.swishTrail(THREE, { w: 0.2 })), SWL = X.addProp(CC.swishTrail(THREE, { w: 0.22 }));
const pf = (T, p, s = 0.6, n = 6, dir) => ({ T, p, s, n, dir });   // a clay puff
const stepPuffs = (pathF, a, b, per, s = 0.38, n = 4, side = 0.12) => { const o = []; let i = 0; for (let q = a; q < b; q += per, i++) { const p = pathF(q); o.push(pf(q, V(p.x + (i % 2 ? side : -side), 0, p.z), s, n)); } return o; };
const sweat = (c, a, b, per = 0.22) => { const o = []; let i = 0; for (let q = a; q < b; q += per, i++) { const sd = i % 2 ? 1 : -1; o.push({ T: q, p: () => c.head.getWorldPosition(V(0, 0, 0)).add(V(0.12 * sd, 0.18, 0.05)), v: [sd * (0.35 + 0.3 * Math.abs(Math.sin(i * 2.1))), 0.9 + 0.3 * Math.abs(Math.sin(i * 1.3)), 0.15], s: 0.075 }); } return o; };
// where a ball path touches down (local minima under 12 cm), scanned once at build time
const bouncesOf = (fn, a, b) => { const o = []; let y0 = fn(a).y, y1 = fn(a + 1 / 120).y; for (let q = a + 2 / 120; q < b; q += 1 / 120) { const y2 = fn(q).y; if (y1 < 0.12 && y1 <= y0 && y1 < y2) { const p = fn(q - 1 / 120); o.push({ T: q - 1 / 120, p: V(p.x, 0, p.z) }); } y0 = y1; y1 = y2; } return o; };
const ballFx = (fn, a, b, s = 0.45) => { const bs = bouncesOf(fn, a, b); return { puffs: bs.map(e => pf(e.T, e.p, s, 5)), marks: bs.map(e => ({ T: e.T, p: e.p, ry: 0.3 })) }; };
const vfxJoin = (...L) => { const o = { puffs: [], marks: [], drops: [], flashes: [] }; for (const l of L) for (const k of Object.keys(o)) if (l && l[k]) o[k].push(...l[k]); return o; };
// the racket swish: the racket head's path over the last 0.11 s, re-evaluated from the stroke keys (pure), shown only when it moves fast
function swish(c, t, Kf) { const sc = c.root.scale.y, pts = []; for (let i = 0; i < 10; i++) { const K = Kf(t - i * 0.012); pts.push(LV(c, K.hr.map(v => v / sc)).add(LD(c, K.dir).multiplyScalar(0.5))); }
  const d = pts[0].distanceTo(pts[9]); (c === LENDL ? SWL : SWC).userData.set(pts, cam, clamp((d - 0.22) / 0.3)); }
// ---------------------------------------------------------------- the court's crew (background people, not in QA.actors): line judges in chairs, ball kids, photographers with flashes
const mkB = (spec, scale = 1) => { const c = X.makeSticky(THREE, { bean: true, rich: X.RICH, ...spec }); X.addBeast(c.root); c.root.scale.setScalar(scale); return c; };
const JUDGE = GM.judges.map((j, i) => mkB({ seed: 8500 + i, hat: 'straw', hair: ['#2a2020', '#8a7a6a', '#3a2a1a', '#c8b89a'][i % 4], costume: { base: '#1f2a4a', shirt: '#f4f0e6' } }));
const KIDS = [0, 1, 2, 3].map(i => mkB({ seed: 8520 + i, hat: 'none', hair: ['#2a1a10', '#6a4a30', '#141012', '#a07040'][i], hairStyle: i % 2 ? 'bowl' : 'side', costume: { base: '#1f5a3a', shirt: '#ffffff' } }, 0.74));
const PHOTOG = [0, 1, 2, 3].map(i => mkB({ seed: 8540 + i, hat: i % 2 ? 'beanie' : 'none', hair: ['#3a2a1a', '#141012', '#8a6a4a', '#2a2020'][i], costume: { base: ['#c8b48a', '#6a7a5a', '#b0a080', '#5a5a6a'][i], shirt: '#f0ece0' } }, 0.95));
const PCAMS = PHOTOG.map(() => { const g = CC.photoCam(THREE); g.traverse(q => (q.userData.noCheck = true)); return X.addBeast(g); });
const FLAGS = CC.flags(THREE, [[19.5, 6.8, -12, 0], [19.5, 6.8, -4, 0], [19.5, 6.8, 4, 0], [19.5, 6.8, 12, 0], [3, 6.25, -24.2, 0], [7.5, 6.25, -24.2, 0], [-7, 6.25, 24.2, 0], [0, 6.25, 24.2, 0], [7, 6.25, 24.2, 0]]);
const AWN = CC.awnings(THREE, [[19.3, 6.9, 0, -PI / 2, 32], [5.3, 6.35, -24.1, 0, 8.2], [0, 6.35, 24.1, PI, 18.8]]);
G.add(FLAGS); G.add(AWN); G.updateMatrixWorld(true); { const up0 = G.userData.update; G.userData.update = (t, st) => { up0(t, st); FLAGS.userData.update(t); AWN.userData.update(t); }; }
// photographers: two at the -z end (behind Chang's baseline, right of the scoreboard) and two at the +z end; each fires a flash now and then
const PHS = [[6.3, -16.4], [7.6, -15.9], [-6.4, 16.4], [-7.7, 15.9]].map(([x, z]) => V(x, 0, z));
const FLASHT = PHS.map((p, i) => { const o = []; for (let q = 0.6 + i * 0.47; q < DUR; q += 1.6 + 0.9 * Math.abs(Math.sin(i * 3.7 + q))) o.push(q); return o; });
const EXTRA_FLASH = [];   // extra bursts (the trophy, match point): [T, photographer index]
function crew(t) { for (const c of [...JUDGE, ...KIDS, ...PHOTOG]) { c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  const tgt = (p) => p.z > 0 ? Math.atan2(0.9 - p.x, HZ - p.z) : Math.atan2(-0.6 - p.x, -HZ - p.z);
  JUDGE.forEach((c, i) => { const [x, z, ry] = GM.judges[i]; c.place(cam, fw(x, 0, z), ry, 'sit', ['focus', 'stern', 'neutral', 'focus'][i], t + i * 0.7, { seat: 0.49, k2cam: 0.15 }); c.head.rotation.y += 0.35 * Math.sin(t * 0.9 + i * 2); });
  KIDS.forEach((c, i) => { const k = GM.kids[i], ry = [PI / 2, -PI / 2, 0.4, -0.4][i]; c.place(cam, fw(k.x, 0, k.z), ry, 'kneel', 'focus', t + i * 0.9, { k2cam: 0.3 }); c.body.position.y += 0.015 * Math.sin(t * 3 + i); c.head.rotation.y += 0.4 * Math.sin(t * 1.1 + i * 1.7); });
  PHOTOG.forEach((c, i) => { const p = PHS[i], ry = tgt(p), kn = i % 2; c.place(cam, fw(p.x, 0, p.z), ry, 'telescope', i % 2 ? 'focus' : 'neutral', t + i * 0.5, { k2cam: 0.1 }); void kn;
    c.root.updateMatrixWorld(true); const a = c.handWorld('l', V(0, 0, 0)), b = c.handWorld('r', V(0, 0, 0)), m = a.lerp(b, 0.5), cm = PCAMS[i]; cm.visible = true; cm.position.copy(m); cm.rotation.set(0, ry, 0); cm.updateMatrixWorld(true); });
  const fl = []; PHS.forEach((p, i) => { for (const q of FLASHT[i]) fl.push([q, () => PCAMS[i].localToWorld(V(0, 0, 0.42))]); }); for (const [q, i] of EXTRA_FLASH) fl.push([q, () => PCAMS[i].localToWorld(V(0, 0, 0.42))]);
  for (const c of [...JUDGE, ...KIDS, ...PHOTOG]) if (c.root.position.distanceTo(cam.position) < 3.2) c.root.visible = false;   // never a stray head poking into a close shot
  PHOTOG.forEach((c, i) => { if (!c.root.visible) PCAMS[i].visible = false; });
  return fl; }

// every act starts from a clean cast
let SCORE = null; const score = (sets, games) => { SCORE = [sets, games]; };
const reset = () => { for (const c of ALL) { c.turn = null; c.root.rotation.set(0, 0, 0, 'XYZ'); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); if (p !== CUP) p.scale.setScalar(1); } BOOK.userData.set({ open: 1, flip: 0 }); TRAIL.visible = false; };
const shot = (t0, env, camf, actf, opts) => { const sc = (opts && opts.score) || [[2, 2], [4, 3]], onCourt = !opts || !opts.place || opts.place === 'clay';
  return X.shot(t0, env, camf, (u, t) => { reset(); G.userData.score(sc[0], sc[1], { serve: 0 }); const fl = onCourt && !(opts && opts.noCrew) ? crew(t) : []; const r = actf(u, t); const v = (opts && opts.vfx) || {};
    PUFF.userData.draw(t, v.puffs || []); MARKS.userData.draw(t, v.marks || []); DROPS.userData.draw(t, v.drops || []); FLASH.userData.draw(t, onCourt ? fl.concat(v.flashes || []) : []); return r; }, { noDutch: true, ...opts }); };
const put = (p, pos, rot = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); p.updateMatrixWorld(true); return p; };
const spinBall = (B, t, k = 14) => { B.userData.spin.rotation.set(t * k, t * k * 0.7, 0); };

// ---------------------------------------------------------------- pose core
// ply(c, t, ex, o): the whole body through heavy().pose, with hands / feet given in the person's own frame (x right, y up, z forward,
// after the turn to camera), so a stroke is authored once and works from any camera. o: at (world ground point), ry, k2 (turn to camera),
// dy, lean, fwd, tilt, nod, hx, fl / fr (feet, local), hl / hr (hands, local) or HLw / HRw (world), rk: { dir, face } (racket in the
// right hand, local directions), pose (base pose name), seat.
const LV = (c, a) => c.root.localToWorld(V(a[0], a[1], a[2]));
const LD = (c, a) => V(a[0], a[1], a[2]).applyQuaternion(c.root.quaternion).normalize();
const FEET0 = [[-0.13, 0, 0.02], [0.13, 0, -0.02]];
function ply(c, t, ex, o) { const H = HOF.get(c), sc = c.root.scale.y;
  c.place(cam, o.at, o.ry || 0, o.pose || 'attention', ex, t, { still: true, k2cam: o.k2 ?? 0.6 }); c.root.updateMatrixWorld(true);
  const f = o.fl || FEET0[0], g = o.fr || FEET0[1], L = o.HLw || (o.hl ? LV(c, o.hl.map((v, i) => i === 1 ? v / sc : v / sc)) : null), R = o.HRw || (o.hr ? LV(c, o.hr.map(v => v / sc)) : null);
  const miss = H.pose(cam, t, ex, { at: o.at, ry: o.ry || 0, dy: o.dy, lean: o.lean, fwd: o.fwd, tilt: o.tilt, nod: o.nod, hx: o.hx, hy: o.hy, pose: o.pose, feet: [LV(c, f.map(v => v / sc)), LV(c, g.map(v => v / sc))], hands: [L, R], o: { k2cam: o.k2 ?? 0.6 } });
  if (o.rk) { const R3 = o.rkObj || (c === LENDL ? RK_L : RK_C), grip = c.handWorld('r', V(0, 0, 0)); CL.holdRacket(R3, grip, LD(c, o.rk.dir), LD(c, o.rk.face || [0, 0.2, 1])); R3.scale.setScalar(1); }
  c.miss = Math.max(miss.hl, miss.hr); return miss; }
// keyed stroke curves: K = [[phase, hand r [3], racket dir [3], hand l [3], lean, fwd, twist(dy)], ...]; phase from act()
const kAt = (K, ph) => { const p = clamp(ph, K[0][0], K.at(-1)[0]); let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const A = K[i], B = K[i + 1], k = es(0, 1, (p - A[0]) / (B[0] - A[0]));
  const L3 = (a, b) => a.map((v, j) => lerp(v, b[j], k)); return { hr: L3(A[1], B[1]), dir: L3(A[2], B[2]), hl: L3(A[3], B[3]), lean: lerp(A[4], B[4], k), fwd: lerp(A[5], B[5], k), dy: lerp(A[6], B[6], k) }; };
// extrapolate a little past the ends so act()'s wind-up (phase < 0) and overshoot (> 1) show
const kX = (K, ph) => { if (ph >= K[0][0] && ph <= K.at(-1)[0]) return kAt(K, ph); const e = ph < K[0][0] ? 0 : K.length - 1, n = ph < K[0][0] ? 1 : K.length - 2, a = kAt(K, K[e][0]), b = kAt(K, K[n][0]), s = (ph - K[e][0]) / (K[n][0] - K[e][0]);
  const L3 = (x, y) => x.map((v, j) => lerp(v, y[j], s)); return { hr: L3(a.hr, b.hr), dir: L3(a.dir, b.dir), hl: L3(a.hl, b.hl), lean: lerp(a.lean, b.lean, s), fwd: lerp(a.fwd, b.fwd, s), dy: lerp(a.dy, b.dy, s) }; };
// READY: racket in front, left hand on the throat
const READY = { hr: [0.2, 0.98, 0.38], dir: [-0.35, 0.45, 0.85], hl: [-0.05, 1.08, 0.5] };
// UNDERARM serve (right-hander): 0 ball held out in front, racket low behind; 0.5 contact at knee height in front; 1 follow-through up
const UNDER = [[0, [0.36, 0.72, -0.22], [0.15, -0.75, -0.6], [-0.1, 1.02, 0.42], 0.0, 0.18, -0.06], [0.5, [0.3, 0.58, 0.34], [0.1, -0.15, 1], [-0.2, 0.95, 0.25], 0.02, 0.28, -0.1],
  [1, [0.42, 1.32, 0.4], [0.3, 0.92, 0.15], [-0.32, 0.92, 0.1], -0.03, 0.05, 0.0]];
// OVERARM serve: 0 ready, 0.3 trophy (toss up), 0.55 racket drop, 0.72 contact high, 1 follow-through across
const OVER = [[0, [0.22, 1.0, 0.32], [-0.3, 0.5, 0.8], [-0.05, 1.05, 0.45], 0, 0, 0], [0.3, [0.45, 1.45, -0.18], [0.1, 0.5, -0.85], [-0.12, 2.0, 0.3], -0.12, -0.12, -0.05],
  [0.55, [0.36, 1.6, -0.34], [0.1, -1, -0.4], [-0.3, 1.85, 0.32], -0.2, -0.18, -0.12], [0.72, [0.2, 2.1, 0.32], [0.05, 1, 0.3], [-0.38, 1.1, 0.25], 0.05, 0.1, 0.02],
  [1, [-0.3, 0.98, 0.42], [-0.6, -0.7, 0.35], [-0.28, 1.0, 0.25], 0.18, 0.3, -0.08]];
// FOREHAND: 0 take-back, 0.5 contact beside and in front, 1 follow-through over the left shoulder
const FORE = [[0, [0.52, 1.05, -0.32], [0.35, 0.35, -1], [-0.3, 1.1, 0.4], 0.06, 0.05, -0.08], [0.5, [0.46, 1.0, 0.4], [1, 0.12, 0.25], [-0.32, 1.05, 0.2], 0.0, 0.15, -0.1],
  [1, [-0.22, 1.5, 0.28], [-0.35, 0.8, -0.5], [-0.3, 1.02, 0.1], -0.08, 0.05, -0.02]];
// phase of one stroke hitting at T: ready until T - w, act() through it; 'back' to ready afterwards over 0.6 s
const strokePh = (t, T, o = {}) => act(t, T - (o.lead ?? 0.12), 0, 1, { wind: o.wind ?? 0.14, wt: o.wt ?? 0.35, go: o.go ?? 0.22, over: o.over ?? 0.12, settle: o.settle ?? 0.35 });
const mixR = (a, b, k) => ({ hr: a.hr.map((v, j) => lerp(v, b.hr[j], k)), dir: a.dir.map((v, j) => lerp(v, b.dir[j], k)), hl: a.hl.map((v, j) => lerp(v, b.hl[j], k)), lean: lerp(a.lean || 0, b.lean || 0, k), fwd: lerp(a.fwd || 0, b.fwd || 0, k), dy: lerp(a.dy || 0, b.dy || 0, k) });
// a stroke with its way in from ready and back out: k0 ready -> stroke start, then the act, then back to ready
function stroke(K, t, T, o = {}) { const ph = strokePh(t, T, o), inK = es(T - (o.inT ?? 0.7), T - 0.3, t), outK = o.noBack ? 0 : es(T + 0.75, T + 1.35, t), s = kX(K, ph); return mixR(mixR(READY, s, inK), READY, outK); }
const bob = (t, ph = 0, a = 0.02) => a * Math.sin(t * 6 + ph);
// split step / bounce on the toes while waiting
const waitFeet = (t, ph = 0, w = 0.2) => { const s = Math.max(0, Math.sin(t * 5.4 + ph)); return [[-w, 0.02 * s, 0.04], [w, 0.02 * Math.max(0, Math.sin(t * 5.4 + ph + PI)), -0.04]]; };

// ---------------------------------------------------------------- words
const T0b = wt(0, 'best', 0.5), T0and = wt(0, 'And', 0.72), T0legs = wt(0, 'legs', 0.8);
const T1 = TB(1), T1boy = wt(1, 'boy', 0.35), T1number = wt(1, 'number', 0.55), T1losing = wt(1, 'losing', 0.72), T1nothing = wt(1, 'nothing', 0.95), T1the = wt(1, 'The', 0.33), T1world = wt(1, 'world', 0.5);
const T2 = TB(2), T2wins = wt(2, 'wins', 0.2), T2next = wt(2, 'next', 0.26), T2two = wt(2, 'two', 0.3), T2then = wt(2, 'Then', 0.4), T2cramp = wt(2, 'cramp', 0.58), T2my = wt(2, 'My', 0.66), T2lock = wt(2, 'locking', 0.8);
const T3 = TB(3), T3hurts = wt(3, 'hurts', 0.12), T3between = wt(3, 'Between', 0.2), T3gulps = wt(3, 'gulps', 0.32), T3slowly = wt(3, 'slowly', 0.45), T3umpire = wt(3, 'umpire', 0.55), T3warns = wt(3, 'warns', 0.6), T3time = wt(3, 'Time', 0.68), T3chang = wt(3, 'Chang', 0.92);
const T4 = TB(4), T4tosses = wt(4, 'tosses', 0.12), T4scoops = wt(4, 'scoops', 0.22), T4net = wt(4, 'net', 0.3), T4below = wt(4, 'below', 0.34), T4what = wt(4, 'What', 0.42), T4doing = wt(4, 'doing', 0.5);
const T4world = wt(4, 'world', 0.56), T4rushes = wt(4, 'rushes', 0.62), T4return = wt(4, 'return', 0.7), T4weak = wt(4, 'weak', 0.75), T4boy = wt(4, 'boy', 0.84), T4wins = wt(4, 'wins', 0.88), T4point = wt(4, 'point', 0.96);
const T5 = TB(5), T5umpire = wt(5, 'umpire', 0.6), T5stop = wt(5, 'stop', 0.85);
const T6 = TB(6), T6rules = wt(6, 'rules', 0.1), T6hit = wt(6, 'hit', 0.22), T6bounces = wt(6, 'bounces', 0.35), T6never = wt(6, 'never', 0.42), T6how = wt(6, 'how', 0.48), T6cricket = wt(6, 'Cricket', 0.52), T6banned = wt(6, 'banned', 0.58), T6tennis = wt(6, 'Tennis', 0.75), T6legal = wt(6, 'legal', 0.9);
const T7 = TB(7), T7keeper = wt(7, 'goalkeeper', 0.2), T7rocket = wt(7, 'rocket', 0.55), T7penalty = wt(7, 'penalty', 0.7), T7rolls = wt(7, 'rolls', 0.88);
const T8 = TB(8), T8match = wt(8, 'match', 0.05), T8right = wt(8, 'right', 0.16), T8stands = wt(8, 'stands', 0.12), T8service = wt(8, 'service', 0.22), T8world = wt(8, 'world', 0.3), T8double = wt(8, 'double', 0.38), T8faults = wt(8, 'faults', 0.42);
const T8a = wt(8, 'A', 0.47), T8week = wt(8, 'week', 0.5), T8barely = wt(8, 'barely', 0.6), T8champ = wt(8, 'champion', 0.68), T8young = wt(8, 'youngest', 0.76), T8big = wt(8, 'biggest', 0.93);
const T9 = TB(9), T9served = wt(9, 'served', 0.5), T9under = wt(9, 'underarm', 0.75);

// ---------------------------------------------------------------- chips and the hook label
const chips = [[T8match - 0.05, T8match + 1.6, 'MATCH POINT'], [T8young - 0.05, T8young + 1.9, '*YOUNGEST* EVER']];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, s] of chips) if (t >= a && t < b) return [s, clamp((t - a) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }
X.hookLabel = (t) => ({ html: '<b>17</b> V WORLD NO. 1', show: t < T0and - 0.05, scale: 0.7 + 0.3 * clamp(t / 0.18) });

// ---------------------------------------------------------------- overlay: rule tags (anchored to screen), a '?' over the umpire
const OV = { tags: [], q: null };
const tag = (ctx, s, x, y, col, k, ic) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.translate(x, y); const kk = Math.min(1, k * 1.25), sc = 0.78 + 0.22 * kk * kk * (3 - 2 * kk);   // a smooth ease in, no overshoot (QA counted the bounce as a pop) ctx.scale(sc, sc); ctx.font = '800 66px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const w = ctx.measureText(s).width + 150; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#17121c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-w / 2, -54, w, 108, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-w / 2 + 60, 0, 36, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath();
  if (ic === 'ok') { ctx.moveTo(-w / 2 + 43, 2); ctx.lineTo(-w / 2 + 56, 17); ctx.lineTo(-w / 2 + 79, -13); } else { ctx.moveTo(-w / 2 + 47, -13); ctx.lineTo(-w / 2 + 73, 13); ctx.moveTo(-w / 2 + 73, -13); ctx.lineTo(-w / 2 + 47, 13); } ctx.stroke();
  ctx.fillStyle = '#17121c'; ctx.fillText(s, 36, 4); ctx.restore(); };
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); for (const [a, b, s, y, col, ic] of OV.list) if (t >= a - 0.02 && t < b) tag(ctx, s, X.W / 2, y, col, clamp((t - a) / 0.22) * clamp((b - t) / 0.15) * 1.0, ic);
  if (t >= T5 + 0.5 && t < T6 - 0.05 && OV.q) { const v = OV.q.clone().project(cam), x = (v.x * 0.5 + 0.5) * X.W, y = (-v.y * 0.5 + 0.5) * X.H, k = clamp((t - T5 - 0.5) / 0.2), s = 0.6 + 0.4 * k + 0.12 * Math.sin(Math.min(1, k) * PI) + 0.04 * Math.sin(t * 7);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = '800 190px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#17121c'; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#ffd23a'; ctx.fillText('?', 0, 0); ctx.restore(); } }; }
(X.afterBuild = X.afterBuild || []).push(async () => { try { await Promise.all(['800 66px Poppins', '800 190px Poppins'].map(f => document.fonts.load(f))); } catch (e) {} });   // the tags never draw in a fallback font on a chunk's first frame
OV.list = [[T6hit - 0.05, T6how + 0.9, 'HIT IT BEFORE IT BOUNCES', 470, '#2aa63c', 'ok'], [T6never - 0.02, T6how + 0.9, 'HOW? ANY WAY YOU LIKE', 1540, '#2aa63c', 'ok'],
  [T6banned - 0.1, DUR, 'CRICKET: BANNED', 470, '#e0261c', 'no'], [T6legal - 0.25, DUR, 'TENNIS: STILL LEGAL', 1540, '#2aa63c', 'ok']].map(a => { if (a[2] === 'CRICKET: BANNED' || a[2] === 'TENNIS: STILL LEGAL') a[1] = T7 - 0.05; return a; });

// ---------------------------------------------------------------- the court's people that are on in most shots
const CH0 = V(-0.6, 0, -HZ - 0.3), LE0 = V(0.9, 0, HZ + 0.5);   // Chang's and Lendl's baseline spots (set-local)
const crowdIdle = { cheer: 0.08, sign: 0.04, stand: 0 };
const crowdRoar = (T) => (t) => { const k = es(T, T + 0.35, t) * (1 - 0.5 * es(T + 2.2, T + 3.5, t)); return { cheer: 0.1 + 0.8 * k, sign: 0.12 * k, stand: k }; };
// the umpire up in his chair (seated, faces +x), writing / looking along the court
const UMPSEAT = V(GM.umpire.x + 0.1, GM.umpire.y, GM.umpire.z);
const umpire = (t, ex, o = {}) => { const at = wp(G, V(UMPSEAT.x, UMPSEAT.y, UMPSEAT.z)); const look = o.look ?? 0.25 * Math.sin(t * 0.9);
  ply(UMP, t, ex, { at, ry: PI / 2 + look, pose: 'sit', k2: o.k2 ?? 0.35, dy: 0, fwd: o.fwd ?? 0.08, nod: o.nod ?? 0, tilt: o.tilt ?? 0, fl: [-0.12, 0.0, 0.42], fr: [0.12, 0.0, 0.46], hl: o.hl || [-0.18, 0.95, 0.38], hr: o.hr || [0.2, 0.95, 0.4] });
  X.SEAT.set(UMP, G); };

// ================================================================ SHOTS
const ENV = 'paris', O = (o = {}) => ({ place: 'clay', dofType: 'ms', noFit: true, crowd: crowdIdle, ...o });
const ballAt = (B, p, t) => { put(B, p); spinBall(B, t); };
const ballPath = (t, pts) => { // pts: [[t, V3, h (arc height to the next), bounce?]]: straight lines with a parabola hump on top
  if (t <= pts[0][0]) return pts[0][1].clone(); let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++; const [a, A, h = 0] = pts[i], [b, B] = pts[i + 1], k = clamp((t - a) / (b - a)), p = A.clone().lerp(B, k); p.y += 4 * h * k * (1 - k); return p; };
const trailOn = (fn, t, n = 7, dt = 0.014) => { const pts = []; for (let i = 0; i < n; i++) pts.push(fn(t - i * dt)); TRAIL.visible = true; TRAIL.userData.set(pts, cam); };

// ---------- 0a HOOK (0 .. T0b): Chang already at the baseline, ball held out, scoops it underarm at 0.42 s; the ball floats off toward the net
{ const t0 = 0, TC = 0.42;
  const C = CH0.clone(), ry = 0.0;
  const cA = fw(C.x + 0.1, 1.05, C.z), camf = X.hold(t0, { tg: cA, w: 2.5, yaw: -28, elev: 3, fov: 38 }, [{ at: 0.9, f: 30, wMul: 1.35, dElev: 4 }], { type: 'ms', push: 0.001 });
  let cp = null;
  const ballFn = (t) => { const s = t - t0; const hand = cp || fw(C.x - 0.2, 0.95, C.z + 0.42); if (s < TC - 0.2) return hand.clone(); const drop = s - (TC - 0.2); if (s < TC) { const p = hand.clone(); p.y = fall(drop, hand.y, 0.55, []); p.x += 0.35 * drop; return p; }
    const c = fw(C.x + 0.3, 0.58, C.z + 0.42), net = fw(0.2, 1.75, 0), land = fw(0.5, 0.05, SL - 0.8); return ballPath(t, [[t0 + TC, c, 1.2], [t0 + TC + 1.1, net, 0.0], [t0 + TC + 1.95, land]]); };
  shot(t0, ENV, camf, (u, t) => { const s = t - t0, ph = act(t, t0 + TC - 0.12, 0, 1, { wind: 0.1, wt: 0.3, go: 0.2, over: 0.14, settle: 0.4 }), K = kX(UNDER, ph);
    const pt = act(t, t0 + TC + 0.55, 0, 1, { wind: 0.12, go: 0.25, over: 0.2, settle: 0.4 }), sh = es(1.4, 1.7, t) * Math.sin((t - 1.4) * 6.5);
    ply(CHANG, t, [[-9, 'scheme'], [t0 + TC + 0.35, 'grin'], [t0 + 1.4, 'scheme']], { at: fw(C.x, 0, C.z), ry: ry + 0.12 * sh, k2: 0.55, dy: -0.06 + K.dy + 0.03 * Math.abs(sh), lean: K.lean + 0.06 * sh, fwd: K.fwd, hr: K.hr, hl: K.hl.map((v, j) => lerp(v, [-0.62, 1.3, 0.3][j], clamp(pt, 0, 1.15))), rk: { dir: K.dir, face: [0, 0.6, 0.6] }, fl: [-0.18, 0, 0.12], fr: [0.2, 0, -0.1] });
    swish(CHANG, t, (q) => kX(UNDER, act(q, t0 + TC - 0.12, 0, 1, { wind: 0.1, wt: 0.3, go: 0.2, over: 0.14, settle: 0.4 })));
    const b = s < TC - 0.2 ? CHANG.handWorld('l', V(0, 0, 0)).add(V(0, 0.06, 0)) : ballFn(t); if (s < TC - 0.2) cp = b.clone(); ballAt(BALL, b, s > TC ? t : 0); if (s > TC) trailOn(ballFn, t);
  }, O({ focusOn: CHANG, vfx: { puffs: [pf(t0 + TC - 0.05, fw(C.x + 0.15, 0, C.z + 0.12), 0.45, 5)] } }));
  X.fx(t0 + TC, 'impact', () => fw(C.x + 0.3, 0.6, C.z + 0.45), 0.5); }

// ---------- 0b "the best player in the world": Lendl at the far baseline, waiting, sees the floater and lunges in, racket out
{ const t0 = T0b - 0.12, TL0 = t0 + 0.28;
  const P0 = LE0.clone(), run = track([[TL0, 0], [TL0 + 0.55, 2.6, EZ.in], [TL0 + 1.0, 3.5, EZ.out]]);
  const camf = camT((s) => { const k = es(0.4, 1.2, s); return X.frame(fw(P0.x - 0.2, 1.15, P0.z - 1.6 * k), 2.5, 200 - 6 * s, 4, 38); }, 'fs');
  shot(t0, ENV, camf, (u, t) => { const d = run(t), at = fw(P0.x - 0.2 * d / 3.5, 0, P0.z - d), moving = t > TL0 && t < TL0 + 1.0;
    const lunge = es(TL0 + 0.6, TL0 + 1.0, t), F = moving ? footPlan([{ a: TL0, b: TL0 + 0.25, i: 0, x: -0.12 }, { a: TL0 + 0.2, b: TL0 + 0.45, i: 1, x: 0.14 }], [-0.2, 0.2])(t) : null;
    const wf = waitFeet(t, 0.5, 0.22), fl = [-0.24, 0, 0.1 + 0.4 * lunge], fr = [0.24, moving ? 0.08 * Math.abs(Math.sin((t - TL0) * 9)) : 0, -0.15];
    ply(LENDL, t, [[-9, 'focus'], [TL0 - 0.05, 'surprised'], [TL0 + 0.35, 'shock'], [TL0 + 0.6, 'panic'], [TL0 + 1.05, 'angry']], { at, ry: PI, k2: 0.55, dy: -0.12 - 0.22 * lunge + bob(t, 0, 0.015 * (1 - lunge)), fwd: 0.18 + 0.3 * lunge, lean: 0.05 * Math.sin((t - TL0) * 9) * (moving ? 1 : 0), fl: t < TL0 ? wf[0] : fl, fr: t < TL0 ? wf[1] : fr,
      hr: mixR(READY, { hr: [0.55, 0.62, 0.55], dir: [0.6, -0.5, 0.6], hl: [-0.4, 1.1, 0.2] }, lunge).hr, hl: mixR(READY, { hr: [0.55, 0.62, 0.55], dir: [0.6, -0.5, 0.6], hl: [-0.45, 1.15, 0.15] }, lunge).hl, rk: { dir: mixR(READY, { hr: [0, 0, 0], dir: [0.6, -0.5, 0.6], hl: [0, 0, 0] }, lunge).dir } });
    carry(LENDL, t, (q) => { const dd = run(q); return { x: P0.x - 0.2 * dd / 3.5, z: P0.z - dd }; }, { gain: 1.2 });
    const bp = ballPath(t, [[t0, fw(0.3, 2.3, -1.5), 0.3], [TL0 + 0.55, fw(0.5, 0.05, SL - 0.8), 0.45], [TL0 + 1.3, fw(0.6, 0.05, SL + 1.6)]]); ballAt(BALL, bp, t);
  }, O({ focusOn: LENDL, xf: true, dofType: 'fs', vfx: vfxJoin({ puffs: stepPuffs((q) => { const dd = run(q); return fw(P0.x - 0.2 * dd / 3.5, 0, P0.z - dd).sub(G.position).add(G.position); }, TL0 + 0.05, TL0 + 0.75, 0.16, 0.45, 5) },
    { puffs: [pf(TL0 + 0.62, fw(P0.x - 0.2, 0, P0.z - 3.4), 1.0, 9, [0, 0, -1])], marks: [{ T: TL0 + 0.55, p: fw(0.5, 0, SL - 0.8), ry: 0.2 }] }) }));
  X.fx(TL0 + 0.55, 'dust', () => fw(0.5, 0.05, SL - 0.8), 0.5); }

// ---------- 0c "And his legs had almost stopped working": Chang close, bent over, one hand clamped on his thigh, racket hanging from the other
{ const t0 = T0and - 0.08;
  const C = CH0.clone().add(V(0.4, 0, 0.6)), camf = X.hold(t0, { tg: fw(C.x, 1.15, C.z), w: 1.55, yaw: -16, elev: 2, fov: 38 }, [{ T: T0legs + 0.05, f: 14, wMul: 0.86 }], { type: 'cu', push: 0.0012 });
  shot(t0, ENV, camf, (u, t) => { const s = t - t0, grab = act(t, T0legs, 0, 1, { wind: 0.2, wt: 0.25, go: 0.16, over: 0.25, settle: 0.5 }), sg = strain(t, T0legs + 0.1, t0 + 4, 0.03);
    ply(CHANG, t, [[-9, 'worried'], [T0legs - 0.15, 'pain'], [T0legs + 0.05, 'cramp'], [T0legs + 0.45, 'panic'], [T0legs + 0.8, 'cramp']], { at: fw(C.x, 0, C.z), ry: -0.15, k2: 0.6, dy: -0.06 - 0.07 * grab, fwd: 0.12 + 0.36 * grab + sg, lean: 0.08 * grab, tilt: -0.06 * grab + sg * 0.5, nod: -0.25 * grab, fl: [-0.2, 0, 0.18], fr: [0.2, 0, -0.08],
      hl: [lerp(-0.3, -0.13, grab), lerp(1.0, 0.62, grab), lerp(0.25, 0.2, grab)], hr: [0.34, lerp(0.9, 0.66, grab), lerp(0.2, 0.12, grab)], rk: { dir: [0.15, -0.8, 0.5], face: [1, 0, 0.2] } });
  }, O({ focusOn: CHANG, xf: true, dofType: 'cu', vfx: { drops: sweat(CHANG, T0legs - 0.1, T1, 0.2) } })); }

// ---------- 1a "It's a huge tournament on red clay": ONE establishing wide from high in the corner (flags, awnings, the full stand), a rally under way
const HITS1 = []; for (let i = 0; i < 9; i++) HITS1.push(T1number + 0.1 + (i - 4) * 1.0);   // Lendl's winner (hit 4) lands on "number one"
{ const t0 = T1 - 0.04, t1 = T1the - 0.04;
  const camf = camT((s) => { const k = es(0, 2.0, s); return X.frame(fw(0.2, 0.5, -0.5), lerp(13.5, 11.5, k), 32 - 9 * s, lerp(34, 29, k), 46); }, 'ws');
  shot(t0, ENV, camf, (u, t) => { rally(t, HITS1, { winner: T1number }); }, O({ score: [[0, 1], [3, 5]], xf: true, dofType: 'ws', vfx: rallyFx(HITS1, T1number, t0, t1) })); }
// ---------- 1a2 "The boy...": low courtside, Chang big, his forehand (swish, clay kicked up by the plant)
{ const t0 = T1the - 0.04, t1 = T1world - 0.1, xC = rallyPlan(HITS1, { winner: T1number }).xAt[1], Z = -HZ - 0.9;
  const camf = camT((s) => X.frame(fw(xC(t0 + s) * 0.9 + 0.15, 1.0, Z), 2.3 - 0.15 * s, -24 + 6 * s, 1.5, 38), 'ms');
  shot(t0, ENV, camf, (u, t) => { rally(t, HITS1, { winner: T1number }); }, O({ score: [[0, 1], [3, 5]], focusOn: CHANG, dofType: 'ms', vfx: rallyFx(HITS1, T1number, t0, t1) })); }
// ---------- 1a3 "...the world number one": Lendl big at his baseline, the winner, a push-in on his smug face; the crowd rises
{ const t0 = T1world - 0.1, t1 = T1losing - 0.1, xL = rallyPlan(HITS1, { winner: T1number }).xAt[0], Z = HZ + 0.9;
  const camf = camT((s) => { const k = es(0.9, 1.9, s); return X.frame(fw(xL(t0 + s) * 0.9 - 0.1, lerp(1.0, 1.35, k) * 1.07, Z), lerp(2.5, 1.55, k), 196 - 5 * s, 2, 38); }, 'ms');
  shot(t0, ENV, camf, (u, t) => { rally(t, HITS1, { winner: T1number }); }, O({ score: [[0, 1], [3, 5]], focusOn: LENDL, dofType: 'ms', vfx: rallyFx(HITS1, T1number, t0, t1), crowd: (t) => ({ cheer: 0.06 + 0.7 * es(T1number + 0.3, T1number + 0.6, t), sign: 0.3 * es(T1number + 0.3, T1number + 0.6, t), stand: 0.7 * es(T1number + 0.3, T1number + 0.8, t) }) }));
  X.fx(T1number + 0.4, 'dust', () => fw(-2.5, 0.05, -9.5), 0.6); }
function rallyPlan(hits, o = {}) { const xs = hits.map((h, i) => (i % 2 ? -1 : 1) * (1.2 + 1.5 * Math.abs(Math.sin(i * 2.3)))), P = hits.map((h, i) => i % 2 ? fw(xs[i], 0.9, -HZ - 0.6) : fw(xs[i], 0.9, HZ + 0.6));
  let last = hits.length - 1; if (o.winner) { last = hits.findIndex(h => h > o.winner - 0.5); if (last < 0) last = hits.length - 1; if (last % 2) last--; }
  const H = hits.slice(0, last + 1), xAt = [0, 1].map(side => { const mine = H.map((h, i) => [h, i]).filter(([h, i]) => i % 2 === side); return track([[H[0] - 1, side ? -1 : 1], ...mine.map(([h, i]) => [h, xs[i] * 0.75 - (side ? -0.35 : 0.35)])]); });
  return { xs, P, last, H, xAt }; }
// clay puffs where the rally ball lands and under each hitter's plant, ball marks, for one shot's window
function rallyFx(hits, winner, a, b) { const R = rallyPlan(hits, { winner }), win = fw(-2.5, 0.05, -9.5), out = fw(-4.5, 0.6, -HZ - 4), Pp = R.P.slice(0, R.last + 1), H = R.H;
  const bfn = (q) => { if (q > H.at(-1)) { const k = clamp((q - H.at(-1)) / 0.55); const p = Pp.at(-1).clone().lerp(win, k); p.y = lerp(0.9, 0.05, k) + 4 * 0.7 * k * (1 - k); if (k >= 1) { const k2 = clamp((q - H.at(-1) - 0.55) / 0.5); return win.clone().lerp(out, k2).setY(0.05 + 4 * 0.5 * k2 * (1 - k2)); } return p; }
    return CL.rallyBall(q, H.map((h, i) => ({ t: h, p: Pp[i] })), { h: 1.3 }); };
  const bf = ballFx(bfn, a - 0.8, b), plants = H.map((h, i) => { const side = i % 2, x = R.xAt[side](h), z = side ? -HZ - 0.9 : HZ + 0.9; return pf(h - 0.05, fw(x + (side ? 0.2 : -0.2), 0, z), 0.5, 6); });
  return vfxJoin(bf, { puffs: plants }); }
function rally(t, hits, o = {}) { const xs = hits.map((h, i) => (i % 2 ? -1 : 1) * (1.2 + 1.5 * Math.abs(Math.sin(i * 2.3)))), P = hits.map((h, i) => i % 2 ? fw(xs[i], 0.9, -HZ - 0.6) : fw(xs[i], 0.9, HZ + 0.6));
  let last = hits.length - 1; if (o.winner) { last = hits.findIndex(h => h > o.winner - 0.5); if (last < 0) last = hits.length - 1; if (last % 2) last--; }
  const H = hits.slice(0, last + 1), Pp = P.slice(0, last + 1); const win = fw(-2.5, 0.05, -9.5), out = fw(-4.5, 0.6, -HZ - 4);
  const bfn = (q) => { if (q > H.at(-1)) { const k = clamp((q - H.at(-1)) / 0.55); const p = Pp.at(-1).clone().lerp(win, k); p.y = lerp(0.9, 0.05, k) + 4 * 0.7 * k * (1 - k); if (k >= 1) { const k2 = clamp((q - H.at(-1) - 0.55) / 0.5); return win.clone().lerp(out, k2).setY(0.05 + 4 * 0.5 * k2 * (1 - k2)); } return p; }
    return CL.rallyBall(q, H.map((h, i) => ({ t: h, p: Pp[i] })), { h: 1.3 }); };
  ballAt(BALL, bfn(t), t); trailOn(bfn, t, 6, 0.018);
  for (const [c, side] of [[LENDL, 0], [CHANG, 1]]) { const mine = H.map((h, i) => [h, i]).filter(([h, i]) => i % 2 === side), xAt = track([[H[0] - 1, side ? -1 : 1], ...mine.map(([h, i]) => [h, xs[i] * 0.75 - (side ? -0.35 : 0.35)])]);
    const next = mine.find(([h]) => h > t - 0.5) || mine.at(-1), T = next ? next[0] : t + 9, HL = H.at(-1), reach = side === 1 && o.winner ? act(t, HL + 0.12, 0, 1, { wind: 0.08, go: 0.2, over: 0.3, settle: 0.4 }) - act(t, HL + 0.8, 0, 1, { wind: 0.1, go: 0.3, over: 0.25, settle: 0.45 }) : 0,
      x = spring(xAt, t, { f: 1.6, z: 0.35 }) - 0.35 * reach, z = side ? -HZ - 0.9 : HZ + 0.9, br = 0.012 * Math.sin(t * 2.6 + side);
    const K = next ? stroke(FORE, t, T, { inT: 0.6 }) : READY, beaten = side === 1 && o.winner && t > H.at(-1) + 0.2;
    ply(c, t, beaten ? 'sad' : c === LENDL && o.winner && t > H.at(-1) ? 'smug' : 'focus', { at: fw(x, 0, z), ry: side ? 0 : PI, k2: 0.5, dy: -0.1 + (K.dy || 0) + br - 0.08 * reach, fwd: 0.12 + (K.fwd || 0) + 0.15 * reach, lean: (K.lean || 0), hr: K.hr, hl: K.hl, rk: { dir: K.dir }, fl: [-0.25, 0, 0.05], fr: [0.25, 0, -0.05] });
    if (next) swish(c, t, (q) => stroke(FORE, q, T, { inT: 0.6 }));
    carry(c, t, (q) => ({ x: fw(xAt(q), 0, z).x, z: fw(0, 0, z).z }), { gain: 1.0 }); } }

// ---------- 1b "and he's losing two sets to nothing": Chang trudges back to the baseline, the board behind him 0-2
{ const t0 = T1losing - 0.1, t1 = T2 - 0.04;
  const A0 = fw(1.5, 0, -HZ - 0.2), A1 = fw(-0.9, 0, -HZ - 0.5), walk = (q) => A0.clone().lerp(A1, es(t0 + 0.1, t1 + 0.3, q));
  const camf = camT((s) => { const p = walk(t0 + s); return X.frame(V(p.x + 0.2, 1.15, p.z), 2.5, 12 - 4 * s, 2, 38); }, 'fs');
  shot(t0, ENV, camf, (u, t) => { const k = es(t0 + 0.1, t1 + 0.3, t), p = walk(t), n = Math.floor(k * 6);
    CHANG.walkTo(cam, A0, A1, k, 0, 1.2, -PI / 2, 'walk', 'sad', t, {}); carry(CHANG, t, (q) => { const w = walk(q); return { x: w.x, z: w.z }; }, { gain: 0.8 });
    const g = CHANG.handWorld('r', V(0, 0, 0)); CL.holdRacket(RK_C, g.add(LD(CHANG, [0.12, 0, 0.5]).multiplyScalar(0.07)), LD(CHANG, [0.35, 0.6, 0.7]), LD(CHANG, [1, 0, 0])); CHANG.head.rotation.x += 0.18; CHANG.head.rotation.z += 0.08 * Math.sin(t * 3.2);   // head shaking
  }, O({ focusOn: CHANG, dofType: 'fs', score: [[0, 2], [0, 0]], vfx: { puffs: stepPuffs(walk, t0 + 0.35, t1, 0.45, 0.32, 4, 0.1) } })); }

// ---------- 2a "Somehow he fights back and wins the next two sets": Chang's forehand winner, fist pump; the board ticks 1-2, then 2-2
{ const t0 = T2 - 0.04, t1 = T2then - 0.08, TH = t0 + 0.5;
  const C = fw(-0.5, 0, -HZ - 0.5), camf = X.hold(t0, { tg: fw(-0.75, 1.45, -HZ - 0.8), w: 2.5, yaw: 14, elev: 2, fov: 38 }, [{ T: T2wins, f: 12, wMul: 0.78 }, { T: T2two, f: 10, wMul: 0.9 }], { type: 'ms', push: 0.0016 });
  const bfnA = (q) => q < TH ? fw(0.6, 0.6, -HZ + 6).lerp(fw(-0.2, 1.0, -HZ - 0.1), es(t0, TH, q)) : ballPath(q, [[TH, fw(-0.2, 1.0, -HZ - 0.1), 0.6], [TH + 0.9, fw(3.6, 0.05, 2.5)]]);
  shot(t0, ENV, camf, (u, t) => { const K = stroke(FORE, t, TH, { noBack: true, inT: 0.45 }), pump = act(t, T2wins + 0.05, 0, 1, { wind: 0.25, go: 0.15, over: 0.2, settle: 0.3 }), pump2 = act(t, T2two + 0.05, 0, 1, { wind: 0.25, go: 0.15, over: 0.25, settle: 0.3 });
    const c0 = act(t, TH + 0.4, 0, 1, { wind: 0.1, go: 0.18, over: 0.25, settle: 0.3 }) * (1 - act(t, TH + 1.0, 0, 1, { wind: 0.05, go: 0.25, over: 0.25, settle: 0.35 })), up = Math.max(0.55 * c0, pump) + 0.22 * (pump2 - act(t, T2two + 0.32, 0, 1, { wind: 0.05, go: 0.2, over: 0.25, settle: 0.35 })),   // the fist stays up between the sets; the second set is a punch higher (no dip between: QA pop at 13.67)
      R = mixR(K, { hr: [0.3, 1.9, 0.3], dir: [0.1, 1, 0.2], hl: [-0.25, 0.95, 0.3], lean: 0, fwd: -0.1, dy: 0.04 }, Math.max(0, Math.min(1.2, up)));
    ply(CHANG, t, [[-9, 'focus'], [TH + 0.35, 'grin'], [T2wins, 'laugh'], [T2two, 'grin']], { at: C, ry: 0.25, k2: 0.55, dy: -0.08 + R.dy + 0.014 * Math.sin(t * 2.8) + 0.05 * ring(t, T2two + 0.2, 2.2, 0.25), fwd: 0.1 + R.fwd, lean: R.lean, hr: R.hr, hl: R.hl, rk: { dir: R.dir }, fl: [-0.24, 0, 0.1], fr: [0.24, 0, -0.08] });
    const bfn = bfnA; swish(CHANG, t, (q) => stroke(FORE, q, TH, { noBack: true, inT: 0.45 }));
    if (t < TH + 0.9) { ballAt(BALL, bfn(t), t); if (t > TH) trailOn(bfn, t); }
    G.userData.score([t > T2two ? 2 : t > T2wins ? 1 : 0, 2], [0, 0], { serve: 0 });
  }, O({ focusOn: CHANG, dofType: 'ms', vfx: vfxJoin(ballFx(bfnA, t0, t1), { puffs: [pf(TH - 0.05, fw(-0.3, 0, -HZ - 0.4), 0.55, 6), pf(T2two + 0.2, fw(-0.5, 0, -HZ - 0.5), 0.4, 5)] }), crowd: (t) => ({ cheer: 0.1 + 0.7 * Math.max(es(T2wins, T2wins + 0.3, t), es(T2two, T2two + 0.3, t)), sign: 0.15 + 0.4 * es(T2two, T2two + 0.3, t), stand: 0.6 * es(T2two, T2two + 0.4, t) }) }));
  X.fx(TH, 'impact', () => fw(-0.2, 1.0, -HZ - 0.1), 0.5); }

// ---------- 2b "Then his legs start to cramp": Chang runs wide for a ball, his leg locks mid-stride, he hops and grabs it
{ const t0 = T2then - 0.08, t1 = T2my - 0.1, TLOCK = T2cramp;
  const xr = track([[t0, -0.6], [TLOCK, -3.0, EZ.lin], [TLOCK + 0.35, -3.35, EZ.out]]), Z = -HZ - 0.6;
  const camf = camT((s) => X.frame(fw(xr(t0 + s) + 0.3, 0.95, Z), 2.5, -22 + 4 * s, 0.5, 38), 'fs');
  const bfnB = (q) => ballPath(q, [[t0, fw(1.5, 1.6, 0), 0.5], [t0 + 0.6, fw(-3.4, 0.05, -HZ + 1.2), 0.5], [t0 + 1.3, fw(-4.6, 0.05, -HZ - 3.5)]]);
  const slide = []; for (let q = TLOCK; q < TLOCK + 0.36; q += 0.07) slide.push(pf(q, fw(xr(q) - 0.1, 0, Z), 0.75, 7, [-1, 0, 0]));
  shot(t0, ENV, camf, (u, t) => { const x = xr(t), running = t < TLOCK, lock = es(TLOCK, TLOCK + 0.12, t), sg = strain(t, TLOCK + 0.1, t1 + 0.5, 0.04);
    const s = t - t0, ph = (x + 0.6) / 0.75 * PI, lift = running ? 0.14 * Math.abs(Math.sin(ph)) : 0;
    const fl = running ? [-0.15 + 0.3 * Math.sin(ph), Math.max(0, Math.sin(ph)) * 0.16, 0.05] : [-0.28, 0.0, 0.05], fr = running ? [0.15 - 0.3 * Math.sin(ph), Math.max(0, -Math.sin(ph)) * 0.16, -0.05] : [lerp(0.15, 0.22, lock), lerp(0, 0.34, lock) + ring(t, TLOCK + 0.1, 3, 0.2) * 0.04, lerp(0, 0.2, lock)];
    const hop = t > TLOCK + 0.2 ? Math.max(0, Math.sin((t - TLOCK - 0.2) * 7)) * 0.06 * Math.exp(-(t - TLOCK - 0.2) * 1.6) : 0;
    ply(CHANG, t, [[-9, 'focus'], [TLOCK - 0.02, 'shock'], [TLOCK + 0.3, 'panic'], [TLOCK + 0.6, 'cramp'], [TLOCK + 0.95, 'pain']], { at: fw(x, 0, Z), ry: -PI / 2 + 0.6, k2: 0.6, dy: -0.06 - 0.12 * lock + lift * 0.3 + hop, fwd: 0.22 + 0.25 * lock + sg, lean: running ? 0.1 : lerp(0.1, -0.15, lock), nod: -0.15 * lock, tilt: sg,
      fl, fr, hr: [lerp(0.42, 0.45, lock), lerp(0.92, 0.8, lock), lerp(0.1, 0.2, lock)], hl: [lerp(-0.35, 0.14, lock), lerp(1.05, 0.56, lock), lerp(0.2, 0.2, lock)], rk: { dir: [0.5, lerp(0.4, -0.6, lock), 0.55] } });
    carry(CHANG, t, (q) => ({ x: fw(xr(q), 0, Z).x, z: fw(0, 0, Z).z }), { gain: 1.3 });
    const bfn = (q) => ballPath(q, [[t0, fw(1.5, 1.6, 0), 0.5], [t0 + 0.6, fw(-3.4, 0.05, -HZ + 1.2), 0.5], [t0 + 1.3, fw(-4.6, 0.05, -HZ - 3.5)]]); ballAt(BALL, bfn(t), t);
  }, O({ focusOn: CHANG, dofType: 'fs', kicks: [[T2cramp, 2]], vfx: vfxJoin(ballFx(bfnB, t0, t1), { puffs: stepPuffs((q) => fw(xr(q), 0, Z), t0 + 0.08, TLOCK, 0.16, 0.42, 5).concat(slide), drops: sweat(CHANG, TLOCK + 0.1, t1 + 0.2, 0.18) }) }));
  X.fx(T2cramp + 0.02, 'impact', () => CHANG.root.localToWorld(V(0.2, 0.45, 0.1)), 0.55); }

// ---------- 2c Chang: "My legs are locking up!" close, bent over both hands on the thigh, racket hanging
{ const t0 = T2my - 0.1, t1 = T3 - 0.04, C = fw(-3.2, 0, -HZ - 0.6);
  const camf = X.hold(t0, { tg: fw(-3.2 + 0.05, 1.1, -HZ - 0.6), w: 1.5, yaw: -6, elev: 0, fov: 38 }, [], { type: 'cu', push: 0.0016 });
  shot(t0, ENV, camf, (u, t) => { const sg = strain(t, t0, t1 + 0.4, 0.035), rock = Math.sin((t - t0) * 2.4) * 0.05, yell = act(t, T2lock, 0, 1, { wind: 0.2, go: 0.15, over: 0.3, settle: 0.5 });
    ply(CHANG, t, [[-9, 'pain'], [t0 + 0.3, 'cramp'], [T2lock - 0.05, 'panic'], [T2lock + 0.45, 'cramp']], { at: C, ry: -0.2, k2: 0.6, dy: -0.2 + 0.04 * yell, fwd: 0.42 - 0.18 * yell + sg, lean: rock, nod: -0.3 + 0.2 * yell, tilt: rock * 0.6,
      fl: [-0.24, 0, 0.15], fr: [0.2, 0, -0.1], hl: [-0.12, 0.6, 0.2], hr: [0.3, 0.7, 0.14], rk: { dir: [0.2, -0.85, 0.4], face: [1, 0, 0.2] } });
  }, O({ focusOn: CHANG, dofType: 'cu', xf: false, vfx: { drops: sweat(CHANG, t0, t1 + 0.2, 0.17) } })); }

// ---------- 3a "Every step hurts": he limps back along the baseline, the right leg stiff, a wince on every step
{ const t0 = T3 - 0.04, t1 = T3between - 0.08, Z = -HZ - 0.5;
  const steps = []; let x = -3.0; const FX0 = [-3.15, -2.85];
  const st = [[0.15, 0.55, 1], [0.6, 0.85, 0], [1.05, 1.5, 1], [1.5, 1.75, 0], [1.95, 2.4, 1], [2.4, 2.65, 0]];
  const plan = footPlan(st.map(([a, b, i], j) => ({ a: t0 + a, b: t0 + b, i, x: -3.0 + 0.32 * (j + 1) + (i ? 0.15 : -0.15), up: i ? 0.03 : 0.08 })), FX0);
  const bx = (q) => { const F = plan(q); return (F.x[0] + F.x[1]) / 2; };
  const camf = camT((s) => X.frame(fw(bx(t0 + s) + 0.15, 1.05, Z), 2.25, -26 + 3 * s, 1.5, 38), 'fs');
  shot(t0, ENV, camf, (u, t) => { const F = plan(t), xb = (F.x[0] + F.x[1]) / 2, onBad = st.some(([a, b, i]) => i === 0 && t > t0 + a && t < t0 + b), dip = st.reduce((acc, [a, b, i]) => acc + (i === 1 ? Math.sin(PI * clamp((t - t0 - a) / (b - a))) : 0), 0);
    const land = st.reduce((acc, [a, b, i]) => acc + (i === 1 ? ring(t, t0 + b, 3, 0.15) : 0), 0);
    ply(CHANG, t, st.flatMap(([a, b, i]) => i === 1 ? [[t0 + a - 0.02, 'cramp'], [t0 + b + 0.1, 'worried']] : []).concat([[-9, 'worried']]).sort((p, q) => p[0] - q[0]),
      { at: fw(xb, 0, Z), ry: PI / 2 - 0.5, k2: 0.6, dy: -0.08 - 0.07 * dip - 0.03 * land, fwd: 0.2 + 0.08 * dip, lean: 0.12 * dip - 0.04, nod: -0.1 * dip, tilt: 0.05 * land,
        fl: [F.x[0] - xb, F.y[0], 0.05], fr: [F.x[1] - xb, F.y[1], -0.05], hl: [-0.12, 0.6 + 0.03 * dip, 0.18], hr: [0.36, 0.82, 0.12], rk: { dir: [0.2, -0.85, 0.4], face: [1, 0, 0.2] } });
    carry(CHANG, t, (q) => ({ x: fw(bx(q), 0, Z).x, z: fw(0, 0, Z).z }), { gain: 1.2 });
  }, O({ focusOn: CHANG, dofType: 'fs', xf: true, vfx: { puffs: st.map(([a, b, i]) => pf(t0 + b, fw(plan(t0 + b + 0.01).x[i], 0, Z + (i ? -0.05 : 0.05)), i ? 0.5 : 0.36, 5)), drops: sweat(CHANG, t0 + 0.2, t1, 0.3) } })); }

// ---------- 3b "Between points he gulps down water, so slowly": at his chair, drinking, head back, racket in the other hand; umpire behind
{ const t0 = T3between - 0.08, t1 = T3time - 0.12;
  const C = wp(G, V(GM.chairA.x + 0.7, 0, GM.chairA.z - 0.2)), camf = X.hold(t0, { tg: fw(GM.chairA.x + 0.5, 1.45, GM.chairA.z + 0.3), w: 2.5, yaw: 104, elev: 2, fov: 38 }, [{ T: T3slowly, f: 30, wMul: 0.8 }], { type: 'ms', push: 0.0012 });
  shot(t0, ENV, camf, (u, t) => { const dn = act(t, T3slowly - 0.55, 0, 1, { wind: 0.1, go: 0.3, over: 0.12, settle: 0.4 }), up = act(t, t0 + 0.35, 0, 1, { wind: 0.15, go: 0.3, over: 0.08, settle: 0.4 }) * (1 - dn), gulp = Math.max(0, Math.sin((t - t0) * 5.2)) * es(t0 + 0.8, t0 + 1.1, t) * (1 - dn);
    const fh = act(t, T3slowly - 0.25, 0, 1, { wind: 0.12, go: 0.3, over: 0.15, settle: 0.4 }), pour = es(T3slowly + 0.1, T3slowly + 0.35, t) * (1 - es(T3warns - 0.25, T3warns, t)), look = act(t, T3warns - 0.1, 0, 1, { wind: 0.15, go: 0.25, over: 0.2, settle: 0.4 }), br = 0.02 * Math.sin(t * 3.4);
    const shiver = pour * 0.03 * Math.sin(t * 16), down = act(t, T3warns - 0.3, 0, 1, { wind: 0.08, go: 0.3, over: 0.15, settle: 0.4 }), tipH = fh * (1 - down);   // the bottle goes up and down out to his side, never across his face
    ply(CHANG, t, [[-9, 'sad'], [t0 + 0.6, 'sleepy'], [T3slowly + 0.15, 'pain'], [T3slowly + 0.45, 'kind'], [T3umpire, 'worried'], [T3warns + 0.2, 'sad']], { at: C, ry: PI / 2 + 0.35 - 0.3 * look, k2: 0.6, dy: -0.06 + br - 0.03 * pour, fwd: -0.05 - 0.15 * up + 0.18 * fh * (1 - down), nod: 0.35 * up - 0.06 * gulp - 0.15 * look - 0.25 * fh * (1 - down) + shiver, lean: 0.03 * Math.sin(t * 1.3),
      fl: [-0.18, 0, 0.05], fr: [0.18, 0, -0.03], hl: [lerp(-0.3, -0.34, up) + 0.12 * tipH - 0.42 * Math.sin(PI * clamp(tipH)), lerp(0.95, 1.48 + 0.02 * gulp, up) + 1.22 * tipH, lerp(0.2, 0.36, up) - 0.05 * tipH], hr: [0.38, 0.85 + br, 0.1], rk: { dir: [0.15, -0.9, 0.35], face: [1, 0, 0.2] } });
    const h = CHANG.handWorld('l', V(0, 0, 0)), tip = clamp(fh * (1 - down)); put(BOTTLE, h.clone().add(V(0.02, -0.12 * (1 - 1.6 * tip), 0.02)), [0, 0, -PI * 0.1 - 1.2 * up * (1 - 0.15 * gulp) - 2.25 * tip]); BOTTLE.scale.setScalar(1.5);
    const ua = act(t, T3umpire - 0.1, 0, 1, { wind: 0.15, go: 0.25, over: 0.2, settle: 0.4 }), tap = Math.abs(Math.sin((t - T3umpire) * 7)) * clamp(ua);
    umpire(t, [[-9, 'stern'], [T3slowly, 'sceptical']], { look: -0.5, fwd: 0.08 + 0.12 * ua, nod: 0.1 * ua, hl: [-0.15 + 0.05 * ua, 0.95 + 0.25 * ua, 0.35 + 0.1 * ua], hr: [0.2 - 0.22 * ua, 0.95 + 0.3 * ua + 0.04 * tap, 0.35 + 0.1 * ua] });
  }, O({ focusOn: CHANG, xf: true, vfx: { drops: (() => { const o = []; for (let q = T3slowly + 0.12; q < T3warns - 0.3; q += 0.045) o.push({ T: q, p: () => BOTTLE.localToWorld(V(0, 0.27, 0)), v: [0.04 * Math.sin(q * 40), -0.5, 0.04 * Math.cos(q * 33)], s: 0.035, life: 0.14 }); return o; })() } })); X.INSIDE.push(() => null);
  X.fx(T3slowly + 0.25, 'splash', () => CHANG.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.2, 0)), 0.5); }

// ---------- 3c the umpire: "Time violation, Mister Chang!" leaning over the chair's front, pointing down at him
{ const t0 = T3time - 0.12, t1 = T4 - 0.04;
  const camf = X.hold(t0, { tg: wp(G, V(UMPSEAT.x + 0.3, UMPSEAT.y + 0.85, UMPSEAT.z)), w: 1.8, yaw: 80, elev: -12, fov: 38 }, [{ T: T3chang - 0.05, f: 10, wMul: 0.86 }], { type: 'cu', push: 0.0014 });
  shot(t0, ENV, camf, (u, t) => { const pt = act(t, T3time + 0.05, 0, 1, { wind: 0.2, go: 0.16, over: 0.2, settle: 0.4 }), jab = act(t, T3chang, 0, 1, { wind: 0.3, go: 0.1, over: 0.3, settle: 0.3 }) * 0.5;
    umpire(t, [[-9, 'stern'], [T3time, 'angry']], { look: 0.2, fwd: 0.1 + 0.18 * pt, nod: 0.1 * pt, k2: 0.5, hr: [lerp(0.2, 0.34, pt), lerp(0.95, 1.25 - 0.06 * jab, pt), lerp(0.4, 0.62 + 0.05 * jab, pt)], hl: [-0.16, 0.95, 0.38] });
  }, O({ focusOn: UMP, dofType: 'cu', xf: true })); }

// ---------- 4a "So in the final set, he tosses the ball, and scoops it over the net from below": the underarm serve, side-on
{ const t0 = T4 - 0.04, TT = T4tosses, TC = T4scoops + 0.05, C = CH0.clone();
  const camf = camT((s) => { const k = es(TC - 0.3 - t0, TC + 0.35 - t0, s), k2 = es(TC + 0.6 - t0, TC + 1.6 - t0, s); return X.frame(fw(C.x + 0.15 + 0.1 * k, lerp(1.0, 1.32, k) - 0.15 * k2, C.z + 0.2), lerp(2.4, 1.35, k) + 0.5 * k2, 62 - 10 * k + 14 * k2, lerp(-4, 1, k), 38); }, 'ms');
  const ballFn = (t, hold) => { if (t < TT) return hold; const s = t - TT, top = hold.y + 0.45; if (t < TC) { const p = hold.clone(); const v = Math.sqrt(2 * 9.8 * 0.45), y = hold.y + v * s - 4.9 * s * s; p.y = Math.max(0.55, y); p.x += 0.2 * clamp(s / (TC - TT)); return p; }
    return ballPath(t, [[TC, fw(C.x + 0.3, 0.58, C.z + 0.42), 1.3], [TC + 1.5, fw(0.2, 1.75, 0)]]); };
  let hold = null;
  shot(t0, ENV, camf, (u, t) => { const bounce = t < TT - 0.5 ? Math.abs(Math.sin((t - t0) * 4.2)) : 0, ph = act(t, TC - 0.12, 0, 1, { wind: 0.1, wt: 0.35, go: 0.2, over: 0.14, settle: 0.4 }), K = kX(UNDER, ph);
    const hl0 = [-0.1, 1.02 - 0.3 * (t < TT - 0.5 ? Math.sin((t - t0) * 4.2) ** 2 : 0), 0.42];
    swish(CHANG, t, (q) => kX(UNDER, act(q, TC - 0.12, 0, 1, { wind: 0.1, wt: 0.35, go: 0.2, over: 0.14, settle: 0.4 })));
    ply(CHANG, t, [[-9, 'focus'], [TT - 0.3, 'scheme'], [TC + 0.3, 'grin'], [TC + 0.8, 'smug']], { at: fw(C.x, 0, C.z), ry: 0.1, k2: 0.5, dy: -0.06 + K.dy, lean: K.lean, fwd: K.fwd, hr: K.hr, hl: t < TT ? hl0 : K.hl, rk: { dir: K.dir, face: [0, 0.6, 0.6] }, fl: [-0.18, 0, 0.12], fr: [0.2, 0, -0.1] });
    const hw = CHANG.handWorld('l', V(0, 0, 0)).add(V(0, 0.07, 0)); if (t < TT) { hold = hw; const bb = hw.clone(); if (t < TT - 0.5) bb.y = lerp(hw.y, 0.05, 1 - Math.abs(Math.cos((t - t0) * 4.2 * 0.5 * 2) )) * 0 + hw.y - (hw.y - 0.05) * (Math.sin((t - t0) * 4.2) ** 2 > 0.6 ? 0 : 0); ballAt(BALL, bb, 0); }
    else { ballAt(BALL, ballFn(t, hold || hw), t); if (t > TC) trailOn((q) => ballFn(q, hold || hw), t); }
    void bounce;
  }, O({ focusOn: CHANG, xf: true, crowd: (t) => ({ cheer: 0.05, sign: 0.03 + 0.2 * es(TC + 0.3, TC + 0.6, t), stand: 0.25 * es(TC + 0.3, TC + 0.7, t) }), vfx: { puffs: [pf(TC - 0.04, fw(C.x + 0.2, 0, C.z + 0.15), 0.5, 6)].concat([0, 1, 2].map(k => pf(t0 + 0.37 + k * 0.75, fw(C.x - 0.1, 0, C.z + 0.42), 0.3, 4)).filter(e => e.T < TT - 0.5)) } }));
  X.fx(TC, 'impact', () => fw(C.x + 0.3, 0.6, C.z + 0.45), 0.5); }

// ---------- 4b the ball floats over the net, slow and high (insert at the net tape), Lendl far behind it
{ const t0 = T4net - 0.3, t1 = T4what - 0.12, TN = t0 + 0.55;
  const camf = camT((s) => { const p = fw(1.0 - 0.15 * s, 1.35, -2.3 + 0.25 * s), l = fw(0.3, 1.05, 2.5); return { p, l, fov: 44 }; }, 'insert');
  shot(t0, ENV, camf, (u, t) => { const bp = ballPath(t, [[t0 - 0.4, fw(0.1, 2.0, -3.5), 0.15], [TN, fw(0.2, 1.75, 0), 0.0], [TN + 0.9, fw(0.5, 0.05, SL - 0.8)]]); ballAt(BALL, bp, t * 0.5); trailOn((q) => ballPath(q, [[t0 - 0.4, fw(0.1, 2.0, -3.5), 0.15], [TN, fw(0.2, 1.75, 0), 0.0], [TN + 0.9, fw(0.5, 0.05, SL - 0.8)]]), t, 8, 0.02);
    const wf = waitFeet(t, 0.2, 0.24), alarm = es(TN - 0.1, TN + 0.3, t);
    ply(LENDL, t, [[-9, 'focus'], [TN - 0.1, 'surprised']], { at: LE0.clone().add(G.position), ry: PI, k2: 0.5, dy: -0.14 + 0.06 * alarm, fwd: 0.2 - 0.1 * alarm, fl: wf[0], fr: wf[1], hr: READY.hr, hl: READY.hl, rk: { dir: READY.dir } });
  }, O({ focusOn: null, dofType: 'insert', xf: false })); }

// ---------- 4c Lendl: "What is he doing?" close, arms out, then he sets off
{ const t0 = T4what - 0.12, t1 = T4world - 0.08, P0 = LE0.clone();
  const camf = X.hold(t0, { tg: fw(P0.x, 1.35 * 1.07, P0.z), w: 1.65, yaw: 196, elev: -2, fov: 38 }, [], { type: 'cu', push: 0.0016 });
  shot(t0, ENV, camf, (u, t) => { const sp = act(t, T4what + 0.05, 0, 1, { wind: 0.2, go: 0.15, over: 0.25, settle: 0.5 });
    ply(LENDL, t, [[-9, 'surprised'], [t0 + 0.3, 'shock'], [T4what + 0.35, 'sceptical'], [T4doing - 0.1, 'angry'], [T4doing + 0.35, 'panic']], { at: fw(P0.x, 0, P0.z), ry: PI, k2: 0.6, dy: -0.06, fwd: 0.05 - 0.08 * sp, nod: -0.08 * sp, tilt: 0.06 * Math.sin(t * 2.2),
      hr: [lerp(0.2, 0.52, sp), lerp(0.98, 1.18, sp), lerp(0.38, 0.28, sp)], hl: [lerp(-0.05, -0.5, sp), lerp(1.08, 1.2, sp), lerp(0.5, 0.3, sp)], rk: { dir: [lerp(-0.35, 0.5, sp), 0.6, 0.6] } });
  }, O({ focusOn: LENDL, dofType: 'cu' })); }

// ---------- 4d "The world number one rushes in, his return is weak": Lendl sprints in and lunges; the return pops up short
{ const t0 = T4world - 0.08, t1 = T4boy - 0.1, TR = T4return;
  const d = track([[t0, 0], [t0 + 0.2, 0.2, EZ.in], [TR - 0.05, 5.2, EZ.lin], [TR + 0.3, 5.8, EZ.out]]), P0 = LE0.clone();
  const camf = camT((s) => { const z = P0.z - d(t0 + s); return X.frame(fw(P0.x - 0.35, 0.95, z - 0.3), 2.35, 222 + 4 * s, 1, 38); }, 'fs');
  const bfnD = (q) => q < TR ? ballPath(q, [[t0 - 0.5, fw(0.5, 0.05, SL - 0.8), 0.5], [TR, fw(P0.x - 0.15 * 5.2 / 5.8 + 0.4, 0.55, P0.z - 5.2 - 0.3)]]) : ballPath(q, [[TR, fw(P0.x - 0.6, 0.55, P0.z - 5.5), 1.0], [TR + 1.2, fw(-0.8, 0.05, -HZ + 5)]]);
  shot(t0, ENV, camf, (u, t) => { const z = P0.z - d(t), run = t < TR - 0.1, ph = (d(t) / 0.75) * PI, lunge = es(TR - 0.3, TR, t), K = stroke(FORE, t, TR, { inT: 0.35, go: 0.18, over: 0.05, settle: 0.5 });
    const fl = run ? [-0.15, Math.max(0, Math.sin(ph)) * 0.18, 0.3 * Math.sin(ph)] : [-0.3, 0, -0.2], fr = run ? [0.15, Math.max(0, -Math.sin(ph)) * 0.18, -0.3 * Math.sin(ph)] : [0.32, 0, 0.6];
    swish(LENDL, t, (q) => stroke(FORE, q, TR, { inT: 0.35, go: 0.18, over: 0.05, settle: 0.5 }));
    ply(LENDL, t, [[-9, 'realise'], [t0 + 0.3, 'panic'], [TR - 0.15, 'focus'], [TR + 0.1, 'shock'], [TR + 0.45, 'worried'], [TR + 0.8, 'angry']], { at: fw(P0.x - 0.15 * d(t) / 5.8, 0, z), ry: PI - 0.15, k2: 0.5, dy: -0.06 - 0.16 * lunge, fwd: 0.3 + 0.15 * lunge + (run ? 0.02 * Math.sin(ph * 2) : 0), lean: run ? 0.05 * Math.sin(ph) : 0.1 * lunge, fl, fr, hr: K.hr, hl: K.hl, rk: { dir: K.dir } });
    carry(LENDL, t, (q) => ({ x: fw(P0.x - 0.15 * d(q) / 5.8, 0, 0).x, z: fw(0, 0, P0.z - d(q)).z }), { gain: 1.4 });
    const hitP = LENDL.handWorld('r', V(0, 0, 0)).add(V(0.0, -0.05, -0.25)), bfn = (q) => q < TR ? ballPath(q, [[t0 - 0.5, fw(0.5, 0.05, SL - 0.8), 0.5], [TR, fw(P0.x - 0.15 * 5.2 / 5.8 + 0.4, 0.55, P0.z - 5.2 - 0.3)]]) : ballPath(q, [[TR, fw(P0.x - 0.6, 0.55, P0.z - 5.5), 1.0], [TR + 1.2, fw(-0.8, 0.05, -HZ + 5)]]);
    ballAt(BALL, bfn(t), t); trailOn(bfn, t); void hitP;
  }, O({ focusOn: LENDL, dofType: 'fs', xf: true, vfx: vfxJoin(ballFx(bfnD, t0, t1), { puffs: stepPuffs((q) => fw(P0.x - 0.15 * d(q) / 5.8, 0, P0.z - d(q)), t0 + 0.2, TR - 0.15, 0.15, 0.45, 5).concat([pf(TR - 0.02, fw(P0.x - 0.15 - 0.3, 0, P0.z - 5.75), 1.1, 9, [0, 0, -1]), pf(TR + 0.12, fw(P0.x - 0.4, 0, P0.z - 5.9), 0.7, 6, [0, 0, -1])]) }) }));
  X.fx(TR, 'dust', () => fw(LE0.x - 0.4, 0.05, LE0.z - 5.6), 0.55); }

// ---------- 4e "and the boy wins the point": Chang's forehand pass flashes down the line; fist up; the crowd goes wild
{ const t0 = T4boy - 0.1, TH = T4boy + 0.3, C = fw(-0.9, 0, -HZ + 4.5);
  const camf = X.hold(t0, { tg: fw(-0.9, 1.2, -HZ + 4.5), w: 2.2, yaw: 20, elev: 1, fov: 38 }, [{ T: T4point - 0.05, f: 14, wMul: 0.8 }], { type: 'ms', push: 0.0016 });
  shot(t0, ENV, camf, (u, t) => { const K = stroke(FORE, t, TH, { noBack: true, inT: 0.35, go: 0.16, over: 0.16 }), pump = act(t, T4point, 0, 1, { wind: 0.25, go: 0.15, over: 0.2, settle: 0.35 });
    const R = mixR(K, { hr: [0.34, 1.0, 0.44], dir: [0.2, 0.9, 0.1], hl: [-0.3, 1.9, 0.25], lean: 0.05, fwd: -0.08, dy: 0.02 }, clamp(pump)); swish(CHANG, t, (q) => stroke(FORE, q, TH, { noBack: true, inT: 0.35, go: 0.16, over: 0.16 }));
    ply(CHANG, t, [[-9, 'focus'], [TH + 0.2, 'grin'], [T4point, 'laugh']], { at: C, ry: 0.3, k2: 0.55, dy: -0.12 + R.dy, fwd: 0.16 + R.fwd, lean: R.lean, hr: R.hr, hl: R.hl, rk: { dir: R.dir }, fl: [-0.26, 0, 0.12], fr: [0.26, 0, -0.06] });
    const bfn = (q) => q < TH ? ballPath(q, [[t0 - 0.6, fw(0.0, 1.5, -3), 0.4], [TH, fw(-0.4, 1.0, -HZ + 4.9)]]) : ballPath(q, [[TH, fw(-0.4, 1.0, -HZ + 4.9), 0.3], [TH + 0.55, fw(-4.0, 0.05, 8)]]);
    if (t < TH + 0.55) { ballAt(BALL, bfn(t), t); trailOn(bfn, t); }
  }, O({ focusOn: CHANG, crowd: (t) => { const k = es(T4wins, T4wins + 0.35, t); return { cheer: 0.1 + 0.85 * k, sign: 0.5 * k, stand: k }; }, vfx: { puffs: [pf(TH - 0.05, fw(-0.6, 0, -HZ + 4.6), 0.6, 7), pf(T4point + 0.1, fw(-0.9, 0, -HZ + 4.5), 0.4, 5)], flashes: [[T4wins + 0.2, () => fw(4, 2.9, -HZ - 8), 1.2], [T4wins + 0.5, () => fw(7.5, 3.3, -HZ - 9), 1.2], [T4wins + 0.75, () => fw(2.5, 3.6, -HZ - 10), 1.2]] } }));
  X.fx(TH, 'impact', () => fw(-0.4, 1.0, -HZ + 4.9), 0.55); X.fx(T4point, 'sparkle', () => fw(-1.2, 2.2, -HZ + 4.5), 0.6); }

// ---------- 5 "So why didn't the umpire stop it?": the umpire leafs through his rule book, frowns, shrugs
{ const t0 = T5 - 0.04, t1 = T6 - 0.04;
  const camf = X.hold(t0, { tg: wp(G, V(UMPSEAT.x + 0.25, UMPSEAT.y + 0.8, UMPSEAT.z)), w: 1.9, yaw: 70, elev: -10, fov: 38 }, [{ T: T5stop, f: 12, wMul: 0.88 }], { type: 'cu', push: 0.0014 });
  shot(t0, ENV, camf, (u, t) => { const lift = act(t, t0 + 0.25, 0, 1, { wind: 0.1, go: 0.25, over: 0.08, settle: 0.3 }), shrug = act(t, T5stop, 0, 1, { wind: 0.15, go: 0.18, over: 0.25, settle: 0.4 }), fl = clamp((t - t0 - 0.6) / 0.5);
    const hl = [lerp(-0.16, -0.2, lift) - 0.12 * shrug, lerp(0.95, 1.12, lift) + 0.14 * shrug, lerp(0.38, 0.45, lift)], hr = [lerp(0.2, 0.2, lift) + 0.12 * shrug, lerp(0.95, 1.12, lift) + 0.14 * shrug, lerp(0.38, 0.45, lift)];
    const g1 = act(t, t0 + 0.75, 0, 1, { wind: 0.05, go: 0.12, over: 0.2, settle: 0.2 }) - act(t, t0 + 1.02, 0, 1, { wind: 0.05, go: 0.12, over: 0.15, settle: 0.2 }), g2 = act(t, t0 + 1.32, 0, 1, { wind: 0.08, go: 0.1, over: 0.3, settle: 0.35 });
    umpire(t, [[-9, 'sceptical'], [t0 + 0.75, 'neutral'], [t0 + 1.02, 'focus'], [t0 + 1.32, 'surprised'], [t0 + 1.7, 'realise'], [T5stop, 'sceptical']], { look: 0.15 - 0.55 * (g1 + g2) * (1 - 0.5 * shrug), fwd: 0.12 - 0.06 * shrug, nod: 0.18 * lift * (1 - shrug) - 0.05 * shrug, tilt: 0.1 * shrug, hl, hr });
    const a = UMP.handWorld('l', V(0, 0, 0)), b = UMP.handWorld('r', V(0, 0, 0)), mid = a.clone().lerp(b, 0.5).add(V(0, 0.08, 0)); put(BOOK, mid); BOOK.lookAt(cam.position); BOOK.rotateX(-0.35); BOOK.userData.set({ open: 0.2 + 0.8 * lift, flip: fl });
    OV.q = wp(G, V(UMPSEAT.x + 0.2, UMPSEAT.y + 1.85, UMPSEAT.z - 0.35));
  }, O({ focusOn: UMP, dofType: 'cu', xf: true }));
  X.fx(T5stop, 'sparkle', () => wp(G, V(UMPSEAT.x + 0.2, UMPSEAT.y + 1.6, UMPSEAT.z)), 0.5); }

// ---------- 6a "You see, the rules only say you must hit the ball before it bounces. They never say how.": slow replay of the serve
{ const t0 = T6 - 0.04, t1 = T6cricket - 0.1, C = CH0.clone(), SLOW = 0.32, TC = T6hit + 0.15;
  const slow = (t) => TC + (t - TC) * SLOW;   // replay time runs at a third of the speed around the contact
  const camf = camT((s) => X.frame(fw(C.x + 0.2, 1.2, C.z + 0.25), lerp(2.15, 2.6, es(0, 4.2, s)), 58 + 10 * s, 2 + s, 38), 'ms');
  shot(t0, ENV, camf, (u, t) => { const q = slow(t), ph = act(q, TC - 0.12, 0, 1, { wind: 0.1, wt: 0.3, go: 0.2, over: 0.14, settle: 0.4 }), K = kX(UNDER, ph);
    swish(CHANG, t, (r) => kX(UNDER, act(slow(r), TC - 0.12, 0, 1, { wind: 0.1, wt: 0.3, go: 0.2, over: 0.14, settle: 0.4 })));
    ply(CHANG, q, [[-9, 'focus'], [TC + 0.1, 'scheme']], { at: fw(C.x, 0, C.z), ry: 0.1, k2: 0.5, dy: -0.06 + K.dy, lean: K.lean, fwd: K.fwd, hr: K.hr, hl: K.hl, rk: { dir: K.dir, face: [0, 0.6, 0.6] }, fl: [-0.18, 0, 0.12], fr: [0.2, 0, -0.1] });
    const hw = fw(C.x - 0.15, 1.05, C.z + 0.42), TT = TC - 0.35, c = fw(C.x + 0.3, 0.58, C.z + 0.42), bp = q < TT ? hw : q < TC ? hw.clone().lerp(c, es(TT, TC, q)).setY(fall(q - TT, hw.y + 0.02, 0.58, [])) : ballPath(q, [[TC, c, 1.3], [TC + 1.5, fw(0.2, 1.75, 0)]]);
    ballAt(BALL, bp, q); if (q > TC) trailOn((r) => ballPath(slow(r), [[TC, c, 1.3], [TC + 1.5, fw(0.2, 1.75, 0)]]), t, 6, 0.03);
  }, O({ focusOn: CHANG, xf: true, crowd: { cheer: 0.02, sign: 0, stand: 0 }, expMul: 0.97 })); }

// ---------- 6b "Cricket banned its famous underarm trick. Tennis never did, and it's still legal today.": Chang bouncing a ball, a cheeky grin
{ const t0 = T6cricket - 0.1, t1 = T7 - 0.04, C = fw(0.4, 0, -HZ - 0.4);
  const camf = camT((s) => X.frame(fw(0.4, 1.15, -HZ - 0.4), lerp(2.3, 1.9, es(0, 4.5, s)), -24 + 7 * s, 2, 38), 'ms');
  shot(t0, ENV, camf, (u, t) => { const s = t - t0, per = 0.62, n = Math.floor(s / per), f = (s / per) % 1, shrug = act(t, T6tennis, 0, 1, { wind: 0.2, go: 0.2, over: 0.25, settle: 0.4 }) * (1 - es(T6tennis + 0.9, T6tennis + 1.2, t));
    const handY = 1.0 - 0.1 * Math.sin(f * 2 * PI) ** 2;
    ply(CHANG, t, [[-9, 'scheme'], [T6banned, 'sceptical'], [T6tennis, 'grin'], [T6legal, 'scheme']], { at: C, ry: -0.1, k2: 0.6, dy: -0.04 + 0.02 * Math.sin(f * 2 * PI), fwd: 0.06, tilt: 0.1 * shrug, lean: 0.03 * Math.sin(s * 1.7),
      hl: [-0.28 - 0.1 * shrug, handY + 0.12 * shrug, 0.4], hr: [0.3 + 0.1 * shrug, 0.95 + 0.15 * shrug, 0.32], rk: { dir: [-0.2, 0.55, 0.8] } });
    const h = CHANG.handWorld('l', V(0, 0, 0)), gy = 0.05, top = h.y - 0.06, y = top - (top - gy) * (1 - (2 * f - 1) ** 2); ballAt(BALL, V(h.x, y, h.z + 0.02), 0);
    umpire(t, 'sceptical', {});
  }, O({ focusOn: CHANG, xf: true, crowd: (t) => ({ cheer: 0.04, sign: 0.02, stand: 0 }) }));
  for (let i = 0; i < 8; i++) X.fx(T6cricket - 0.1 + 0.31 + i * 0.62, 'dust', () => fw(0.2, 0.05, -HZ), 0.46); }

// ---------- 7 "It's like a goalkeeper waiting for a rocket, and the penalty just rolls in": the keeper dives the wrong way, the ball trickles in
{ const t0 = T7 - 0.04, t1 = T8 - 0.04, TK = T7penalty + 0.05, TD = T7rocket + 0.15;
  const KP = pw(0.2, 0, 0.35), camf = X.hold(t0, { tg: pw(-0.6, 1.05, 0.9), w: 4.0, yaw: -24, elev: 3, fov: 38 }, [{ T: TK + 0.4, f: 30, wMul: 0.85, ox: 0.1 }], { type: 'fs', push: 0.0012 });
  shot(t0, 'park', camf, (u, t) => { const sway = Math.sin((t - t0) * 4) * 0.3, dive = es(TD, TD + 0.45, t), air = Math.sin(PI * clamp((t - TD) / 0.55)) * 0.6 * (t < TD + 0.55 ? 1 : 0), hit = t > TD + 0.5;
    const dx = -1.5 * es(TD, TD + 0.5, t);
    ply(KEEP, t, [[-9, 'focus'], [TD, 'grin'], [TD + 0.7, 'shock'], [T7rolls + 0.2, 'sad']], { at: V(KP.x + sway * (1 - dive) + dx, 0, KP.z), ry: 0, k2: 0.5, dy: -0.15 + air + (hit ? 0.1 : 0.1 * dive) + (hit ? ring(t, TD + 0.5, 3, 0.15) * 0.03 : 0), lean: 1.25 * dive, fwd: 0.12,
      fl: [-0.3 + 0.2 * dive, 0.4 * dive, 0], fr: [0.3 + 0.6 * dive, 0.65 * dive, 0], hl: [-0.55 - 0.3 * dive, 1.2 + 0.8 * dive, 0.35], hr: [0.55 - 0.9 * dive, 1.2 + 0.9 * dive, 0.35] });
    const kp = act(t, TK, 0, 1, { wind: 0.3, wt: 0.4, go: 0.2, over: 0.1, settle: 0.4 }), TA = pw(-2.4, 0, 9.0);
    ply(TAKER, t, [[-9, 'focus'], [TK, 'scheme'], [T7rolls, 'grin']], { at: TA, ry: 2.9, k2: 0.55, dy: -0.04, fwd: 0.1, fl: [-0.15, 0, 0], fr: [0.15, 0.12 * Math.sin(PI * clamp(kp)), 0.12 + 0.35 * (kp - 0.5)], hl: [-0.35, 1.0, 0.1], hr: [0.35, 1.0, 0.1] });
    const bp = t < TK ? pw(-2.05, 0.11, 8.45) : pw(-2.05, 0.11, 8.45).lerp(pw(1.6, 0.11, -1.2), es(TK, TK + (T7rolls + 0.5 - TK), t) ** 0.9); ballAt(FBALL, bp, t > TK ? (t - TK) * 3 : 0);
  }, O({ place: 'pitch', focusOn: KEEP, dofType: 'fs', xf: true, crowd: (t) => ({ cheer: 0.1 + 0.6 * es(T7rolls + 0.3, T7rolls + 0.6, t), sign: 0.05, stand: 0.5 * es(T7rolls + 0.3, T7rolls + 0.7, t) }), net: (t) => es(T7rolls + 0.4, T7rolls + 0.7, t) * 0.6 * (1 - 0.5 * es(T7rolls + 0.7, T7rolls + 1.2, t)), netX: 1.6 }));
  X.fx(TD + 0.5, 'dust', () => pw(-2.0, 0.1, 0.4), 0.7); }

// ---------- 8a "Then on match point, he stands right up near the service line": Chang walks in toward us (camera backing off in front of him), a push-in on his scheming face
const A8 = [fw(-0.5, 0, -HZ - 0.3), fw(-0.5, 0, -SL - 0.6)], k8 = (q) => es(T8stands - 0.2, T8service + 0.4, q), walk8 = (q) => A8[0].clone().lerp(A8[1], k8(q));
{ const t0 = T8 - 0.04, t1 = T8service - 0.05;
  const camf = camT((s) => { const p = walk8(t0 + s), k = es(T8right - t0, T8service - t0, s); return X.frame(V(p.x + 0.05, lerp(1.1, 1.38, k), p.z), lerp(2.5, 1.45, k), 14 - 8 * k, lerp(1, 2, k), 38); }, 'ms');
  shot(t0, ENV, camf, (u, t) => { const kk = k8(t), moving = kk > 0.001 && kk < 0.999, wf = waitFeet(t, 0, 0.24);
    if (moving) { CHANG.walkTo(cam, A8[0], A8[1], kk, 0, 1, 0, 'walk', [[-9, 'focus'], [T8right, 'scheme']], t, {}); } else ply(CHANG, t, [[-9, 'focus'], [T8stands - 0.3, 'scheme']], { at: walk8(t), ry: 0, k2: 0.55, dy: -0.14 + bob(t, 0, 0.015), fwd: 0.2, fl: wf[0], fr: wf[1], hr: READY.hr, hl: READY.hl, rk: { dir: READY.dir } });
    if (moving) { CHANG.body.rotation.x += 0.08; const g = CHANG.handWorld('r', V(0, 0, 0)); CL.holdRacket(RK_C, g, LD(CHANG, [0.2, 0.5, 0.8]), LD(CHANG, [1, 0, 0])); }
    carry(CHANG, t, (q) => { const w = walk8(q); return { x: w.x, z: w.z }; }, { gain: 1.0 });
  }, O({ focusOn: CHANG, dofType: 'ms', xf: true, vfx: { puffs: stepPuffs(walk8, T8stands - 0.05, T8service + 0.35, 0.42, 0.34, 4, 0.1) }, crowd: (t) => ({ cheer: 0.05 + 0.3 * es(T8stands, T8service, t), sign: 0.1, stand: 0.3 * es(T8stands, T8service, t) }) })); }
// ---------- 8a2 over Chang's shoulder from behind, at the service line: Lendl far away at the baseline, bouncing the ball; the crowd murmurs
{ const t0 = T8service - 0.05, t1 = T8world - 0.1, P0 = fw(0.8, 0, HZ + 0.3);
  const camf = camT((s) => { const a = A8[1]; return { p: V(a.x + 0.5, 1.95, a.z - 3.6 + 0.15 * s), l: fw(0.0, 1.15, HZ - 3), fov: 36 }; }, 'ms');
  shot(t0, ENV, camf, (u, t) => { const wf = waitFeet(t, 0, 0.26), bnc = Math.abs(Math.sin((t - t0) * PI / 0.42));
    ply(CHANG, t, 'scheme', { at: A8[1], ry: 0, k2: 0, dy: -0.16 + bob(t, 0, 0.02), fwd: 0.24, fl: wf[0], fr: wf[1], hr: READY.hr, hl: READY.hl, rk: { dir: READY.dir } });
    const K = kX(OVER, 0); ply(LENDL, t, 'focus', { at: P0, ry: PI + 0.3, k2: 0.2, dy: -0.04 - 0.03 * bnc, fwd: 0.06 * bnc, nod: 0.1 * bnc, hr: K.hr, hl: [K.hl[0], K.hl[1] - 0.12 * bnc, K.hl[2]], rk: { dir: K.dir }, fl: [-0.2, 0, 0.15], fr: [0.2, 0, -0.1] });
    const h = LENDL.handWorld('l', V(0, 0, 0)), f = ((t - t0) / 0.42) % 1, y = h.y - 0.05 - (h.y - 0.1) * (1 - (2 * f - 1) ** 2); ballAt(BALL, V(h.x, y, h.z + 0.03), 0);
  }, O({ focusOn: null, dofType: 'ws', crowd: (t) => ({ cheer: 0.2, sign: 0.15, stand: 0.3 }) })); }

// ---------- 8b "The world number one double faults": Lendl bounces the ball (his first serve already in the net), tosses, serves long; he stares
{ const t0 = T8world - 0.1, T2s = T8faults - 0.05, P0 = fw(0.8, 0, HZ + 0.3), TB0 = T2s - 0.5 - 0.42;
  const camf = X.hold(t0, { tg: fw(0.65, 1.45, HZ + 0.1), w: 2.5, yaw: 204, elev: 3, fov: 38 }, [{ T: T2s + 0.5, f: 14, wMul: 0.72 }], { type: 'fs', push: 0.0016 });
  const srv = (t, T) => act(t, T - 0.38, 0, 1, { wind: 0.06, wt: 0.22, go: 0.78, over: 0.08, settle: 0.35 });   // an even swing: no one-frame jump from the racket drop to contact
  shot(t0, ENV, camf, (u, t) => { const ph = srv(t, T2s), K = kX(OVER, ph), stare = act(t, T2s + 0.6, 0, 1, { wind: 0.1, go: 0.25, over: 0.25, settle: 0.4 }), bnc = t < TB0 ? Math.abs(Math.sin((t - t0) * PI / 0.42)) : 0;
    swish(LENDL, t, (q) => kX(OVER, srv(q, T2s)));
    ply(LENDL, t, [[-9, 'angry'], [t0 + 0.35, 'focus'], [T2s + 0.3, 'worried'], [T2s + 0.55, 'shock'], [T2s + 0.95, 'angry']], { at: P0, ry: PI + 0.3, k2: 0.5, dy: -0.04 + K.dy - 0.03 * bnc, lean: K.lean, fwd: K.fwd + 0.06 * bnc - 0.1 * stare, nod: -0.1 * stare + 0.1 * bnc, hr: K.hr, hl: t < TB0 ? [K.hl[0], K.hl[1] - 0.12 * bnc, K.hl[2]] : K.hl, rk: { dir: K.dir }, fl: [-0.2, 0, 0.15], fr: [0.2, 0, -0.1] });
    const toss = (T) => (q) => { const a = T - 0.35, c = fw(0.8 - 0.1, 2.45 * 1.07, HZ + 0.3 - 0.35); if (q < a) return LENDL.handWorld('l', V(0, 0, 0)).add(V(0, 0.06, 0)); return c.clone().setY(1.6 + 4.2 * (q - a) - 4.9 * (q - a) ** 2 + 0.9); };
    const second = (q) => q < T2s ? toss(T2s)(q) : ballPath(q, [[T2s, fw(0.7, 2.5, HZ), 0.25], [T2s + 0.5, fw(-1.4, 0.05, -SL - 0.7), 0.3], [T2s + 0.95, fw(-2.2, 0.05, -HZ - 3)]]);
    if (t < TB0) { const h = LENDL.handWorld('l', V(0, 0, 0)), f = ((t - t0) / 0.42) % 1, y = h.y - 0.05 - (h.y - 0.1) * (1 - (2 * f - 1) ** 2); ballAt(BALL, V(h.x, y, h.z + 0.03), 0); }
    else { ballAt(BALL, second(t), t); if (t > T2s) trailOn(second, t); }
    X.INSIDE.length; }, O({ focusOn: LENDL, dofType: 'fs', xf: false, vfx: { puffs: [pf(T2s - 0.02, fw(0.9, 0, HZ + 0.2), 0.45, 5)] }, crowd: (t) => ({ cheer: 0.04 + 0.85 * es(T2s + 0.45, T2s + 0.7, t), sign: 0.2 * es(T2s + 0.45, T2s + 0.7, t), stand: es(T2s + 0.45, T2s + 0.8, t) }) }));
  X.fx(T2s, 'impact', () => fw(0.7, 2.5, HZ), 0.5); X.fx(T8faults + 0.45, 'dust', () => fw(-1.4, 0.05, -SL - 0.7), 0.55); }

// ---------- 8c "A week later, the boy who could barely run is champion...": Chang heaves the silver cup up over his head, the crowd on its feet
{ const t0 = T8a - 0.06, C = fw(0.4, 0, 2.4), TU = T8champ - 0.1;
  const camf = X.hold(t0, { tg: fw(0.4, 1.65, 2.4), w: 2.5, yaw: -12, elev: -5, fov: 38 }, [{ T: T8young, f: 20, wMul: 0.8 }], { type: 'ms', push: 0.0016 });
  const FL8 = []; for (let i = 0; i < 14; i++) { const q = TU + 0.1 + i * 0.23 + 0.08 * Math.sin(i * 5.1); FL8.push([q, ((x, y, z) => () => fw(x, y, z))(1.5 + 7 * Math.abs(Math.sin(i * 2.7)), 2.6 + 1.6 * Math.abs(Math.sin(i * 1.9)), -HZ - 7.5 - 2.5 * Math.abs(Math.sin(i * 3.3))), 1.3]); }
  shot(t0, ENV, camf, (u, t) => { const s = t - t0, sgn = strain(t, TU - 0.5, TU, 0.02), up = act(t, TU, 0, 1, { wind: 0.15, wt: 0.45, go: 0.25, over: 0.25, settle: 0.5 }), bounce = t > TU + 0.8 ? 0.05 * Math.sin((t - TU) * 5.2) : 0;
    const cupY = lerp(1.15, 1.98, clamp(up)) + 0.04 * Math.sin(Math.max(0, t - TU - 0.6) * 4), hp = fw(0.4 + 0.42 + 0.02 * Math.sin(t * 3), cupY + bounce, 2.4 + 0.2);
    CUP.visible = true; CUP.position.copy(hp.clone().add(V(0, -0.22, 0))); CUP.rotation.set(0, 0.2 * Math.sin(t * 1.5), 0.05 * Math.sin(t * 2.3)); CUP.updateMatrixWorld(true);
    const fist = act(t, TU + 0.15, 0, 1, { wind: 0.2, go: 0.15, over: 0.2, settle: 0.4 }), pumpY = 0.08 * Math.max(0, Math.sin((t - TU - 0.6) * 6)) * (t > TU + 0.6 ? 1 : 0);
    ply(CHANG, t, [[-9, 'happy'], [TU - 0.5, 'focus'], [TU + 0.1, 'laugh'], [T8young, 'grin']], { at: C, ry: 0, k2: 0.6, dy: -0.04 - 0.08 * es(TU - 0.5, TU - 0.2, t) * clamp(1 - up) + bounce, fwd: 0.05 - 0.1 * up + sgn, nod: -0.12 * up, HRw: hp, hl: [-0.36, lerp(1.0, 1.55, clamp(fist)) + pumpY, 0.3], fl: [-0.2, 0, 0.05], fr: [0.2, 0, -0.05] });
  }, O({ focusOn: CHANG, xf: true, dofType: 'ms', vfx: { flashes: FL8 }, crowd: (t) => ({ cheer: 0.85, sign: 0.6, stand: 1 }) }));
  X.fx(T8champ, 'sparkle', () => fw(0.4, 2.7, 2.7), 0.8); }

// ---------- 9 "Would you have served underarm?" THUMBNAIL: Chang's big scheming face, ball up in one hand, racket held low and cocked for the underarm
{ const t0 = T9 - 0.04, C = CH0.clone().add(V(0.3, 0, 0.6)), TC = T9under + 0.15;
  const camf = X.hold(t0, { tg: fw(C.x, 1.35, C.z), w: 1.3, yaw: -10, elev: 1, fov: 38 }, [], { type: 'cu', push: 0.0006 });
  shot(t0, ENV, camf, (u, t) => { const ph = act(t, TC, 0, 0.55, { wind: 0.25, wt: 0.4, go: 0.2, over: 0.15, settle: 0.5 }), K = kX(UNDER, ph), wink = t > T9served - 0.05;
    ply(CHANG, t, [[-9, 'scheme'], [T9served, 'grin']], { at: fw(C.x, 0, C.z), ry: -0.12, k2: 0.75, dy: -0.04 + K.dy * 0.5, fwd: 0.05 + K.fwd * 0.5, lean: 0.02 * Math.sin(t * 1.4), tilt: 0.06, hr: K.hr, hl: [-0.44, 1.28, 0.4], rk: { dir: K.dir, face: [0, 0.6, 0.6] }, fl: [-0.18, 0, 0.1], fr: [0.2, 0, -0.06] });
    const h = CHANG.handWorld('l', V(0, 0, 0)); ballAt(BALL, h.add(V(0, 0.07, 0.03)), 0); void wink;
  }, O({ focusOn: CHANG, xf: true, dofType: 'cu', crowd: { cheer: 0.06, sign: 0.02, stand: 0 } }));
  X.THUMB = T9 + 0.35; }

X.INSIDE.length = 0;
}
