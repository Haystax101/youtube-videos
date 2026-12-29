// Ep 047 shots, beats 0-5 (0 to TB(6)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t.
// [0] A1  hook: the Pistons holder (red, "FW") hugging the ball at the top of the key, giant Mikan (blue, 99, glasses) LUNGING
//         for it at once; the holder pivots away; Mikan straightens and waves his arms; the booing crowd, paper flying, the
//         end-wall board (19 18, clock 0:03 -> 0:00) behind; A1b ('refusing'): push to the holder's stubborn face, ball clamped to his chest.
// [1] A2  (xf) a normal game: a Laker dribbles the length of the floor and lays it in, the camera racing alongside;
//     A2b ('about'): under the basket, balls swish through one after another while the end board races up to 78 80 on
//         "eighty"; A3 ('This', xf): the frozen 1950 game: players standing still, crowd booing, the board blank -> 19 on
//         "nineteen" -> 18 on "eighteen", FINAL; the camera cranes up to the board.
// [2] A4  (xf) 1950: Lakers whip the ball round the perimeter, the camera dollying with the passes, crowd cheering;
//     A4b ('Minneapolis'): a dolly along the Lakers line (clapping, grinning) ending on giant Mikan; A4c ('George'): low angle
//         on Mikan holding the ball high, glasses glint, two small Pistons jumping can't reach it; A4d ('nobody'): his hook shot
//         over them, swish on "stop"; A4e ("They've"): the team celebrates, a counter ticks to 29 on "nine", "HOME WINS IN A ROW".
// [3] A5  (xf) a snowy day: a 1940s city bus pulls up outside the AUDITORIUM (lit marquee: TONIGHT FT WAYNE vs MINNEAPOLIS);
//     A5b ('come'): the little Pistons file off and walk toward the lens past the marquee, the coach in front with a
//         clipboard and a sly grin on "plan"; A6 ('If', xf): the visitors' dressing room: the coach chalks a tall "99" figure,
//         slashes a big red X over him on "never"; A6b ('ball'): close on the board, "NO BALL = NO POINTS" chalks on, the
//         coach turns to the lens with a sly grin.
// [4] A7  the official rule book on the scorer's table (crowd behind) riffles open on "rule"; A7b ('says'): a magnifying glass
//         glides down the page to TIME TO SHOOT ... with nothing after it; a highlight sweeps the blank on "ever", a red "?" on "shoot".
// [5] A8  the holder at the top of the key clutching the ball, the camera orbiting him, Mikan waiting in the lane with his arms
//         folded; A8b ('Players'): a high wide orbit over all ten players standing still, the ref hands on hips; A8c ('Minutes'):
//         the end board's clock races 9:00 -> 3:00 over the frozen players, the crowd starting to boo.
// Registered for shots_b.js on X.P047 (before any shot code):
//   X.P047 = { CT, sets { arena, street, locker }, names { arena: 'a_arena', street: 'a_street', locker: 'a_locker' },
//     cast { MK (Mikan), H (the hook's holder, Pistons 10), P [4] (other Pistons; P[1] = FOUST, the big rookie, 14), L [4] (Lakers),
//       CO (Pistons coach), REF, all }, props { BALL, BALLS [3], BOOK, MAG, CLIP (coach's clipboard), COUNT (label sprite) },
//     helpers { props0() (call first in every act), cf(t0, fn, type), P(set, x, y, z), stall(t, o) (stages the ten frozen
//       players in the stall formation STALL: o.skip = [chars to leave out], o.mood = expression for the crowd-facing faces),
//       STALL (set-local positions), folded (arms-folded place() options), runTo(c, a, b, t0, t1, t, o), arc(a, b, h, k) },
//     hook: { cam(tl), act(tl) (stages the hook at hook time tl; tl = t - DUR for a loop ending), crowd, shot(t0) (pushes the
//       loop shot from t0 to the end: camera and act) } }
import * as CT from '../../prototypes/ricks-look/court1950.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, fx, cam, DUR } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P047 = X.P047 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };

// ---------------- sets ----------------
const add = (name, f) => X.SETS[name] || X.addSet(name, f());
const ARENA = add('a_arena', () => CT.arena1950(THREE, {})); ARENA.userData.cam = cam;
const LOCK = add('a_locker', () => CT.locker1950(THREE, {})); LOCK.userData.cam = cam;
const STREET = X.SETS.a_street || X.addSet('a_street', await CT.street1950(THREE, {})); STREET.userData.cam = cam;
const P = (g, x, y, z) => wp(g, V(x, y, z));
Object.assign(X.P047, { CT, sets: { arena: ARENA, street: STREET, locker: LOCK }, names: { arena: 'a_arena', street: 'a_street', locker: 'a_locker' } });

// ---------------- cast ----------------
const mk = (spec) => { const c = X.addCast(makeSticky(THREE, spec)); CT.kit(THREE, c); return c; };
const MK = mk(CT.mikanSpec()), H = mk(CT.pistonSpec(0));
const PP = [mk(CT.pistonSpec(1)), mk(CT.foustSpec()), mk(CT.pistonSpec(3)), mk(CT.pistonSpec(4))];
const LL = [0, 1, 2, 3].map(i => mk(CT.lakerSpec(i)));
const CO = mk(CT.coachSpec()), REF = mk(CT.refSpec());
const ALL = [MK, H, ...PP, ...LL, CO, REF];
Object.assign(X.P047, { cast: { MK, H, P: PP, L: LL, CO, REF, all: ALL } });

// ---------------- props ----------------
const BALL = X.addProp(CT.basketball(THREE)), BALLS = [0, 1, 2].map(() => X.addProp(CT.basketball(THREE)));
const BOOK = X.addProp(CT.ruleBook(THREE)), MAG = X.addProp(CT.magnifier(THREE));
const CLIP = X.addProp((() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.012), new THREE.MeshStandardMaterial({ color: '#8a5a2a', roughness: 0.6 })); const p = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.27, 0.004), new THREE.MeshStandardMaterial({ color: '#f6f0de', roughness: 0.8 })); p.position.set(0, -0.015, 0.008);
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.035, 0.02), new THREE.MeshStandardMaterial({ color: '#c0c8d0', roughness: 0.3, metalness: 0.7 })); c.position.set(0, 0.15, 0.012); g.add(b, p, c); g.traverse(q => { q.userData.noCheck = true; q.castShadow = true; }); return g; })());
const COUNT = X.addProp(CT.label(THREE, '20', { h: 1.1, fill: '#ffd23a', cw: 512, ch: 256 })), WINS = X.addProp(CT.label(THREE, 'HOME WINS IN A ROW', { h: 0.42, fill: '#ffffff', bg: '#1f4ab8', cw: 1536, ch: 256 }));
const CHALK = X.addProp((() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 })); m.userData.noCheck = true; return m; })());
Object.assign(X.P047.props = X.P047.props || {}, { BALL, BALLS, BOOK, MAG, CLIP, COUNT });

// ---------------- helpers ----------------
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const props0 = () => { for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); }
  BOOK.userData.set({ open: 0 }); COUNT.visible = WINS.visible = false; };
const glide = (a, b, t0, t1, t) => a.clone().lerp(b, clamp((t - t0) / (t1 - t0)));
const hw = (c, s) => c.handWorld(s, V(0, 0, 0));
const yawOf = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const cf = (t0, fn, type = 'ms') => { const f = (sec) => { const b = fn(t0 + sec); return X.frame(b.tg, b.w, b.yaw, b.elev ?? 4, b.fov ?? 40); }; f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const AW = (x, z, y = 0) => P(ARENA, x, y, z), LW = (x, z, y = 0) => P(LOCK, x, y, z), SW = (x, z, y = 0) => P(STREET, x, y, z);
const AM = ARENA.userData.marks, LM = LOCK.userData.marks, SM = STREET.userData.marks;
const RIM = AW(AM.rimL.x, AM.rimL.z, AM.rimL.y);
const pk = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.sin(Math.PI * k)); };
// a parabolic arc from a to b peaking h above the straight line, k 0..1
const arc = (a, b, h, k) => a.clone().lerp(b, k).add(V(0, 4 * h * k * (1 - k), 0));
const folded = (t, o = {}) => ({ still: true, k2cam: o.k2cam ?? 0.7, hl: [0.17, 1.1, 0.24], hr: [-0.17, 1.08 + 0.01 * Math.sin(t * 1.7), 0.26], fl: [-0.15, 0.05, 0.02], fr: [0.15, 0.05, 0.0] });
const handsHips = (o = {}) => ({ still: true, k2cam: o.k2cam ?? 0.7, hl: [-0.36, 0.92, -0.02], hr: [0.36, 0.92, -0.02] });
// running between two floor points over [t0, t1] (legs from distance; o.dribble: right-hand dribble with BALL-like o.ball)
const runTo = (c, a, b, t0, t1, t, o = {}) => { const k = clamp((t - t0) / (t1 - t0)), p = a.clone().lerp(b, o.ease ? ease(0, 1, k) : k), L = a.distanceTo(b);
  const ex = o.ex || 'focus', op = { still: true, k2cam: o.k2cam ?? 0.55, dist: L * k, dir: 0, step: 0.9, ...(o.dribble ? { ...CT.dribblePose(t, { rate: o.rate ?? 2.6 }), crouch: 0, lean: 0.06 } : {}), ...(o.extra || {}) };
  c.place(cam, p, o.ry ?? yawOf(a, b), k > 0 && k < 1 ? 'run' : 'idle', ex, t, op);
  if (o.dribble && o.ball) o.ball.userData.fly(CT.dribbleBall(c, t, { rate: o.rate ?? 2.6 }), null, t * 8); return p; };

// ---------------- the stall formation (set-local floor points, the -x half) ----------------
const STALL = { H: [-6.8, 0.4], P: [[-5.0, 4.6], [-9.8, -5.2], [-4.6, -4.3], [-9.6, 5.3]], MK: [-11.2, 0.1], L: [[-7.9, 3.5], [-7.7, -3.4], [-10.6, 4.3], [-10.7, -4.4]], REF: [-5.6, 6.6] };
const stall = (t, o = {}) => { const skip = o.skip || [], at = (q) => AW(q[0], q[1]), Hp = at(STALL.H);
  if (!skip.includes(H)) { H.place(cam, Hp, yawOf(Hp, cam.position) * 0 + RY(110), 'idle', o.hEx || 'smug', t, CT.holdPose(t, { k: o.hk ?? 1, k2cam: 0.75 })); BALL.userData.fly(CT.ballAt(H, { fwd: 0.02 }), null, 0); }
  PP.forEach((c, i) => { if (skip.includes(c)) return; const p = at(STALL.P[i]); c.place(cam, p, yawOf(p, Hp), 'idle', ['bored', 'focus', 'sleepy', 'bored'][i], t, { still: true, k2cam: 0.65, hl: [-0.24, 0.96, 0.1], hr: [0.24, 0.96, 0.1], fl: [-0.14, 0.05, 0], fr: [0.14, 0.05, 0.02] }); look(c, 0.15 * Math.sin(t * 0.6 + i), 0); });
  if (!skip.includes(MK)) { const p = at(STALL.MK); MK.place(cam, p, yawOf(p, Hp), 'idle', o.mkEx || 'angry', t, folded(t, { k2cam: 0.7 })); }
  LL.forEach((c, i) => { if (skip.includes(c)) return; const p = at(STALL.L[i]); const tgt = at(STALL.P[i]); c.place(cam, p, yawOf(p, tgt), 'idle', ['angry', 'sceptical', 'bored', 'angry'][i], t, i % 2 ? handsHips({ k2cam: 0.65 }) : CT.guardPose(t, { k: 0.15, crouch: 0.1, ph: i })); });
  if (!skip.includes(REF)) { const p = at(STALL.REF); REF.place(cam, p, yawOf(p, Hp), 'idle', 'bored', t, handsHips({ k2cam: 0.65 })); } };
// QA: everything put into something (the page's QA object is created after build; attach on set)
X.INSIDE = X.INSIDE || [];
if (!Object.getOwnPropertyDescriptor(window, 'QA') || Object.getOwnPropertyDescriptor(window, 'QA').configurable) {
  let qa = window.QA; Object.defineProperty(window, 'QA', { configurable: true, get: () => qa, set: (v) => { qa = v; if (v && !v.inside) v.inside = () => X.INSIDE.flatMap(f => f()); } }); }
Object.assign(X.P047, { helpers: { props0, cf, P, stall, STALL, folded, handsHips, runTo, arc, look, glide } });

// ---------------- the hook (A1; reused by B for the loop ending) ----------------
const HOOK_CROWD = { boo: 0.65, paper: 0.12, bored: 0.06, cheer: 0.0, stand: 0.55 };
const hookCtx = { G: ARENA, holder: H, mikan: MK, ball: BALL, cam, mate: PP[0], guard: LL[0], ref: REF };
const hookBoard = (tl) => { ARENA.userData.board({ l: 'FT WAYNE', r: 'MINNEAPOLIS', ls: 19, rs: 18, clock: Math.max(0, 3 - Math.floor(Math.max(0, tl))), text: '4TH QTR' }); };
const hookAct = (tl) => { props0(); hookBoard(tl); CT.hookStage(tl, hookCtx); };
const hookCamB = (tl) => CT.hookCam(ARENA, tl);
X.P047.hook = { cam: hookCamB, act: hookAct, ctx: hookCtx, crowd: HOOK_CROWD,
  shot(t0) { const T1 = DUR; shot(t0, 'in', cf(t0, (t) => hookCamB(t - T1), 'ms'), (u, t) => hookAct(t - T1), S_('a_arena', { focusOn: H, dofType: 'fs', crowd: HOOK_CROWD, litter: 0.5 })); } };

// ---------------- key times ----------------
const T = { team0: wt(0, 'team', 0.06), refusing: wt(0, 'refusing', 0.55), shoot0: wt(0, 'shoot', 0.82), b1: TB(1),
  scores: wt(1, 'scores', 0.24), about: wt(1, 'about', 0.32), eighty: wt(1, 'eighty', 0.4), this1: wt(1, 'This', 0.56), nineteen1: wt(1, 'nineteen', 0.72), eighteen1: wt(1, 'eighteen', 0.9),
  b2: TB(2), fifty: wt(2, 'fifty', 0.14), minneapolis: wt(2, 'Minneapolis', 0.24), george: wt(2, 'George', 0.42), giant: wt(2, 'giant', 0.55), nobody: wt(2, 'nobody', 0.58), stop: wt(2, 'stop', 0.7), theyve: wt(2, "They've", 0.73), nine: wt(2, 'nine', 0.83), home: wt(2, 'home', 0.85), row: wt(2, 'row', 0.97),
  b3: TB(3), come: wt(3, 'come', 0.27), plan: wt(3, 'plan', 0.48), if3: wt(3, 'If', 0.55), never: wt(3, 'never', 0.66), ball3: wt(3, 'ball', 0.82), cant: wt(3, "can't", 0.9), score3: wt(3, 'score', 0.95),
  b4: TB(4), rule: wt(4, 'rule', 0.4), says: wt(4, 'says', 0.55), ever: wt(4, 'ever', 0.7), shoot4: wt(4, 'shoot', 0.9),
  b5: TB(5), hold: wt(5, 'hold', 0.15), players: wt(5, 'Players', 0.33), still: wt(5, 'still', 0.5), minutes: wt(5, 'Minutes', 0.62), nobody5: wt(5, 'nobody', 0.82), b6: TB(6) };

// ================= BEAT 0: "This team won a basketball game by refusing to shoot the ball." (19-18)
// A1 (0 - 'refusing'): the hook (CT.hookStage): Mikan lunges for the ball in the first frames, the holder pivots away and
// hugs it; the camera drifts round them; the end board (19 18) and the booing crowd behind.
{ shot(0, 'in', cf(0, (t) => hookCamB(t), 'ms'), (u, t) => hookAct(t), S_('a_arena', { focusOn: H, dofType: 'fs', crowd: HOOK_CROWD, litter: 0.5 }));
  fx(CT.HOOK_LUNGE + 0.02, 'impact', () => CT.ballAt(H).add(V(0.1, 0.05, 0)), 0.22); }
// A1b ('refusing' - beat 1): push in on the holder's stubborn face, the ball clamped to his chest, Mikan's waving arms behind.
{ const t0 = T.refusing - 0.05, t1 = T.b1;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.2, t), h = ARENA.localToWorld(V(...CT.HOOK_POS.holder)).add(V(0.146, 1.398, -0.04 - 0.004 * k)); return { tg: h.clone().add(V(0, -0.22 - 0.04 * k, 0)), w: lerp(1.5, 1.05, k), yaw: lerp(96, 104, k), elev: 1.5, fov: 34 }; }, 'cu'),
  (u, t) => { hookAct(t); const k = ease(T.shoot0 - 0.2, T.shoot0 + 0.1, t); H.head.rotation.z = -0.06 * k; H.root.updateMatrixWorld(true); BALL.userData.fly(CT.ballAt(H, { fwd: 0.02 }), null, 0); },
  S_('a_arena', { focusOn: H, dofType: 'cu', crowd: HOOK_CROWD, litter: 0.5 }));
  fx(T.shoot0 + 0.05, 'steam', () => H.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.3, 0)), 0.3); }

// ================= BEAT 1: "Normally, each team scores about eighty points. This game ended nineteen to eighteen."
const race = (t) => { const k = ease(T.b1 - 0.1, T.eighty + 0.05, t); return [Math.round(lerp(18, 78, k)), Math.round(lerp(20, 80, k))]; };
// A2 (beat 1 - 'about'): a normal game: a Laker dribbles hard toward the -x basket and lays it in on "scores"; a Piston
// chases; the camera races alongside low; crowd cheering, the board ticking up.
{ const t0 = T.b1, t1 = T.about - 0.15, a = AW(-7.4, 1.1), b = AW(-11.2, 0.5), lay = T.scores - 0.08, rel = lay + 0.12, swish = rel + 0.32;
  shot(t0, 'in', cf(t0, (t) => { const p = glide(a, b, t0 - 0.1, lay, t); return { tg: p.clone().add(V(-0.5, 1.2, 0)), w: 2.5, yaw: lerp(232, 246, (t - t0) / (t1 - t0)), elev: 3, fov: 38 }; }, 'ms'),
  (u, t) => { props0(); const r = race(t); ARENA.userData.board({ l: 'FT WAYNE', r: 'MINNEAPOLIS', ls: r[0], rs: r[1], clock: 8 * 60 - Math.floor((t - t0) * 9), text: '2ND QTR' });
    const L = LL[1];
    if (t < lay) runTo(L, a, b, t0 - 0.1, lay, t, { dribble: true, ball: BALL, ex: 'focus', rate: 2.6, extra: { step: Math.max(0.9, a.distanceTo(b) * 0.42 / (lay - t0 + 0.1)) } });
    else { const k = clamp((t - lay) / 0.35), jump = Math.sin(Math.PI * clamp((t - lay) / 0.5)) * 0.45, p = b.clone().add(V(-0.4 * k, jump, 0)); L.place(cam, p, yawOf(a, b), 'idle', 'grin', t, { ...CT.shootPose(0.3 + k * 0.7), fr: [0.14, 0.05 + 0.2 * jump, 0.18], k2cam: 0.55 });
      if (t < rel) BALL.userData.fly(CT.ballAt(L).add(V(0, 0.1, 0)), null, t * 6); else { const bk = clamp((t - rel) / (swish - rel)); const st = V(0, 0, 0).copy(b).add(V(-0.3, 2.3, 0)); BALL.userData.fly(bk < 1 ? arc(st, RIM.clone().add(V(0, 0.05, 0)), 0.5, bk) : RIM.clone().add(V(0, -0.5 * clamp((t - swish) / 0.25) - 0.05, 0)), null, t * 9); } }
    const c2 = PP[2]; runTo(c2, AW(-4.6, -0.8), AW(-9.6, -0.6), t0 - 0.1, lay + 0.2, t, { ex: 'angry', extra: { step: 5.0 * 0.42 / (lay - t0 + 0.3) } }); },
  S_('a_arena', { xf: true, focusOn: LL[1], dofType: 'ms', crowd: { cheer: 0.75, stand: 0.7 } }));
 }
// A2b ('about' - 'This'): under the basket: three balls drop through the net one after another (a montage blur of baskets)
// while the end board behind races to 78 80 on "eighty".
{ const t0 = T.about - 0.15, t1 = T.this1 - 0.05, drops = [t0 + 0.22, t0 + 0.56, t0 + 0.9];
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: AW(-14.2, -1.4, 4.1 + 0.1 * k), w: lerp(5.4, 4.8, k), yaw: lerp(74, 80, k), elev: -9, fov: 38 }; }, 'ws'),
  (u, t) => { props0(); const r = race(t); ARENA.userData.board({ l: 'FT WAYNE', r: 'MINNEAPOLIS', ls: r[0], rs: r[1], clock: 2 * 60 - Math.floor((t - t0) * 30), text: '4TH QTR' });
    drops.forEach((d, i) => { const bb = i === 0 ? BALL : BALLS[i - 1], from = AW(-6 - i * 0.8, [-2.5, 2.2, 0.4][i], 3.4); const k = (t - (d - 0.32)) / 0.32;
      if (k < 0) { bb.visible = false; return; } if (k < 1) bb.userData.fly(arc(from, RIM.clone().add(V(0, 0.05, 0)), 1.0, k), V(-8, 0, 0), t * 10); else { const dk = t - d; bb.userData.fly(RIM.clone().add(V(0.05 * i, -Math.min(2.9, 4.9 * dk * dk + 1.2 * dk), 0.04 * i)), null, t * 10); } });
    // two players under the rim jostling (one Laker with arms up, one Piston)
    LL[2].place(cam, AW(-11.9, 1.3), RY(100), 'idle', 'happy', t, { still: true, k2cam: 0.6, hl: [-0.4, 1.9 + 0.06 * Math.sin(t * 9), 0.2], hr: [0.4, 1.9 - 0.06 * Math.sin(t * 9), 0.2] });
    PP[3].place(cam, AW(-11.6, -0.4), RY(70), 'idle', 'worried', t, { ...CT.guardPose(t, { k: 0.8 }), hl: [-0.4, 1.9, 0.2], hr: [0.4, 1.95, 0.2] }); },
  S_('a_arena', { focusOn: LL[2], dofType: 'ws', crowd: { cheer: 0.9, stand: 0.9 } }));
  fx(T.about + 0.15, 'sparkle', () => RIM.clone().add(V(0, -0.15, 0)), 0.3); }
// A3 ('This' - beat 2): the frozen 1950 game: the ten players standing still in the stall formation, crowd booing, paper
// flying; the end board reads FINAL, its scores blank until "nineteen" (19) and "eighteen" (18); the camera cranes up to it.
{ const t0 = T.this1 - 0.05, t1 = T.b2;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.4, t); return { tg: AW(lerp(-9.0, -12.5, k), lerp(-0.6, -1.8, k), lerp(1.6, 4.2, k)), w: lerp(7.0, 7.6, k), yaw: lerp(70, 78, k), elev: lerp(-2, -6, k), fov: 36 }; }, 'ws'),
  (u, t) => { props0(); const b0 = { l: 'FT WAYNE', r: 'MINNEAPOLIS', ls: '', rs: '', clock: '0:00', text: 'FINAL' };
    const k1 = clamp((t - T.nineteen1) / 0.2), k2 = clamp((t - T.eighteen1) / 0.2);
    if (k1 <= 0) ARENA.userData.board(b0); else if (k1 < 1) ARENA.userData.board({ ...b0, ls: 19 }, k1, b0); else if (k2 <= 0) ARENA.userData.board({ ...b0, ls: 19 }); else if (k2 < 1) ARENA.userData.board({ ...b0, ls: 19, rs: 18 }, k2, { ...b0, ls: 19 }); else ARENA.userData.board({ ...b0, ls: 19, rs: 18 });
    stall(t, { hEx: 'smug' }); },
  S_('a_arena', { xf: true, focusOn: H, dofType: 'ws', crowd: { boo: 0.75, paper: 0.15, stand: 0.6 }, litter: 0.7 }));
  fx(T.nineteen1 + 0.02, 'flash', () => AW(AM.endBoard.x + 0.3, AM.endBoard.z - 1.5, AM.endBoard.y), 0.9); fx(T.eighteen1 + 0.02, 'flash', () => AW(AM.endBoard.x + 0.3, AM.endBoard.z + 1.5, AM.endBoard.y), 0.9); }

// ================= BEAT 2: "But in nineteen fifty, the Minneapolis Lakers have George Mikan, a giant nobody can stop. They've won twenty nine home games in a row." (1950)
const lakersBoard = (t) => ARENA.userData.board({ l: 'FT WAYNE', r: 'MINNEAPOLIS', ls: 31, rs: 44, clock: 6 * 60 - Math.floor(t * 0.7) % 60, text: '3RD QTR' });
// A4 (beat 2 - 'Minneapolis'): the Lakers whip the ball round the perimeter (passes on a 0.55 s beat), the camera dollying
// alongside; the crowd cheering.
{ const t0 = T.b2, t1 = T.minneapolis - 0.05, pts = [[-5.0, 2.2], [-7.4, -1.9], [-9.6, 1.6], [-6.2, 0.1]], per = 0.5;
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: AW(lerp(-6.6, -7.8, k), 0.2, 1.1), w: 5.0, yaw: lerp(60, 76, k), elev: 14, fov: 38 }; }, 'ws'),
  (u, t) => { props0(); lakersBoard(t); const n = Math.floor((t - t0) / per), f = ((t - t0) / per) % 1, from = n % 4, to = (n + 1) % 4;
    LL.forEach((c, i) => { const p = AW(pts[i][0], pts[i][1]), tgt = AW(pts[to][0], pts[to][1]); const passing = i === from && f < 0.35, catching = i === to && f > 0.6;
      c.place(cam, p, yawOf(p, i === from ? tgt : AW(pts[from][0], pts[from][1])), 'idle', i === from ? 'focus' : 'grin', t, passing ? CT.passPose(f / 0.35) : catching ? { ...CT.passPose(0.3), k2cam: 0.6 } : CT.guardPose(t, { k: 0.4, crouch: 0.08, ph: i })); });
    const a = CT.ballAt(LL[from]), b = CT.ballAt(LL[to]); BALL.userData.fly(arc(a, b, 0.25, clamp((f - 0.15) / 0.6)), b.clone().sub(a).multiplyScalar(2), t * 7);
    PP.forEach((c, i) => { const p = AW(pts[i][0] - 0.9, pts[i][1] * 0.7); c.place(cam, p, yawOf(p, AW(pts[from][0], pts[from][1])), 'idle', 'worried', t, CT.guardPose(t, { k: 1, ph: i * 1.3 })); }); },
  S_('a_arena', { xf: true, focusOn: LL[0], dofType: 'ws', crowd: { cheer: 0.85, stand: 0.8 } })); }
// A4b ('Minneapolis' - 'George'): a dolly along the Lakers lined up at the sideline, clapping and grinning, ending on giant Mikan.
const LINE = (i) => AW(-6.0 - i * 1.15, 5.6);
{ const t0 = T.minneapolis - 0.05, t1 = T.george - 0.12;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0 - 0.2, t1 + 0.25, t); const p = LINE(0).lerp(LINE(4), k); return { tg: p.add(V(0, lerp(1.55, 1.95, k), -0.1)), w: lerp(2.6, 3.0, k), yaw: 200, elev: 2, fov: 36 }; }, 'ms'),
  (u, t) => { props0(); lakersBoard(t);
    LL.forEach((c, i) => { const cl = Math.sin(t * 11 + i * 1.3); c.place(cam, LINE(i), RY(185), 'idle', [[0, ['grin', 'happy', 'laugh', 'grin'][i]]], t, { still: true, k2cam: 0.7, hl: [-0.06 - 0.06 * cl, 1.18, 0.34], hr: [0.06 + 0.06 * cl, 1.18, 0.34] }); c.body.position.y += 0.03 * Math.max(0, Math.sin(t * 6 + i)); c.root.updateMatrixWorld(true); });
    MK.place(cam, LINE(4), RY(170), 'idle', [[0, 'smug']], t, { ...folded(t, { k2cam: 0.75 }) }); },
  S_('a_arena', { focusOn: LL[2], dofType: 'ms', crowd: { cheer: 0.85, stand: 0.85 } })); }
// A4c ('George' - 'nobody'): low angle on Mikan holding the ball up high in one hand; two small Pistons jump at his chest and
// can't reach it; his glasses glint on "giant"; the camera orbits low.
{ const t0 = T.george - 0.12, t1 = T.nobody - 0.12, C = AW(-9.2, -0.6);
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: C.clone().add(V(0, 2.0, 0)), w: lerp(3.2, 2.9, k), yaw: lerp(64, 86, k), elev: -7, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); lakersBoard(t);
    MK.place(cam, C, RY(80), 'idle', [[0, 'smug'], [T.giant, 'grin']], t, { still: true, k2cam: 0.7, hr: [0.3, 2.06, 0.22], hl: [-0.36, 1.2 + 0.03 * Math.sin(t * 3), 0.3] });
    BALL.userData.fly(hw(MK, 'r').add(V(0, 0.16, 0)), null, 0);
    [PP[0], PP[2]].forEach((c, i) => { const ph = i * 0.45, j = Math.max(0, Math.sin((t - t0) * 6.2 + ph * 6)) * 0.5, p = C.clone().add(V(0.15, 0, i ? -0.95 : 0.9)).add(V(0, j, 0));
      c.place(cam, p, yawOf(p, C), 'idle', i ? 'angry' : 'worried', t, { still: true, k2cam: 0.6, hl: [-0.2, 1.95, 0.25], hr: [0.2, 2.0, 0.25], fl: [-0.12, 0.05 + j * 0.3, 0.05], fr: [0.12, 0.05 + j * 0.3, 0.05] }); }); },
  S_('a_arena', { focusOn: MK, dofType: 'ms', crowd: { cheer: 0.8, stand: 0.7 } }));
  fx(T.giant + 0.02, 'sparkle', () => MK.head.getWorldPosition(V(0, 0, 0)).add(V(0.08, 0.04, 0.2)), 0.35); }
// A4d ('nobody' - "They've"): Mikan's sweeping hook shot over the two defenders, the ball arcs into the rim and swishes on "stop".
{ const t0 = T.nobody - 0.12, t1 = T.theyve - 0.05, C = AW(-10.6, -1.5), rel = T.stop - 0.55, sw = T.stop + 0.02;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1, t); return { tg: C.clone().add(V(-0.45, lerp(1.75, 1.95, k), 0.2)), w: lerp(3.0, 3.25, k), yaw: lerp(100, 108, k), elev: 0, fov: 38 }; }, 'ms'),
  (u, t) => { props0(); lakersBoard(t); const k = clamp((t - (rel - 0.5)) / 0.9);
    MK.place(cam, C, RY(100), 'idle', [[0, 'focus'], [sw, 'grin']], t, CT.shootPose(k, { hook: true, k2cam: 0.7 }));
    if (t < rel) BALL.userData.fly(hw(MK, 'r').add(V(0, 0.15, 0)), null, 0); else { const bk = clamp((t - rel) / (sw - rel)), st = V(0, 0, 0).copy(C).add(V(0, 2.75, -0.1)); BALL.userData.fly(bk < 1 ? arc(st, RIM.clone().add(V(0, 0.05, 0)), 1.1, bk) : RIM.clone().add(V(0, -Math.min(2.9, 4.9 * (t - sw) ** 2 + 1.2 * (t - sw)), 0)), bk < 1 ? V(-2, 1, 3) : null, t * 9); }
    [PP[0], PP[2]].forEach((c, i) => { const j = Math.max(0, Math.sin(Math.PI * clamp((t - rel + 0.25) / 0.55))) * 0.45, p = C.clone().add(V(-0.2, j, i ? -1.1 : 1.1));
      c.place(cam, p, yawOf(p, C), 'idle', 'shock', t, { still: true, k2cam: 0.6, hl: [-0.2, 1.9, 0.25], hr: [0.2, 1.95, 0.25], fl: [-0.12, 0.05 + j * 0.3, 0.05], fr: [0.12, 0.05 + j * 0.3, 0.05] }); }); },
  S_('a_arena', { focusOn: MK, dofType: 'ms', crowd: { cheer: 0.9, stand: 0.9 } }));
  fx(T.stop + 0.04, 'sparkle', () => RIM.clone().add(V(0, -0.15, 0)), 0.4); }
// A4e ("They've" - beat 3): the Lakers celebrate round Mikan (jumping, arms up), a big gold counter over them ticks 20 -> 29
// landing on "nine", then the "HOME WINS IN A ROW" tag pops on "home". The camera pushes in.
{ const t0 = T.theyve - 0.05, t1 = T.b3, C = AW(-6.0, 0.4);
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: C.clone().add(V(0, 2.15, 0)), w: lerp(4.4, 3.8, k), yaw: 96, elev: 3, fov: 38 }; }, 'ms'),
  (u, t) => { props0(); lakersBoard(t);
    MK.place(cam, C, RY(95), 'idle', 'laugh', t, { still: true, k2cam: 0.75, hl: [-0.42, 1.95 + 0.06 * Math.sin(t * 8), 0.2], hr: [0.42, 1.95 - 0.06 * Math.sin(t * 8), 0.2] });
    LL.forEach((c, i) => { const p = C.clone().add(V(0.3 + (i % 2) * 0.6, 0, [-1.3, 1.3, -2.4, 2.4][i])), j = Math.max(0, Math.sin(t * 7 + i * 1.7)) * 0.3;
      c.place(cam, p.add(V(0, j, 0)), yawOf(p, C) * 0.4 + RY(95) * 0.6, 'idle', ['happy', 'laugh', 'grin', 'happy'][i], t, { still: true, k2cam: 0.7, hl: [-0.42, 1.85, 0.2], hr: [0.42, 1.85, 0.2], fl: [-0.12, 0.05 + j * 0.2, 0.05], fr: [0.12, 0.05 + j * 0.2, 0.05] }); });
    const n = Math.round(lerp(20, 29, ease(t0 + 0.05, T.nine, t))); COUNT.visible = true; COUNT.userData.text(String(n)); COUNT.position.copy(C).add(V(0.2, 3.35, 0)); const ps = 1 + 0.25 * Math.max(0, 1 - Math.abs(t - T.nine) / 0.15); COUNT.scale.set(2.6 * ps, 1.3 * ps, 1);
    const wk = pk(T.home, t); WINS.visible = wk > 0.01; WINS.position.copy(C).add(V(0.2, 2.75, 0)); WINS.scale.set(2.52 * wk, 0.42 * wk, 1); },
  S_('a_arena', { focusOn: MK, dofType: 'ms', crowd: { cheer: 1, stand: 1 } }));
  fx(T.nine + 0.02, 'sparkle', () => AW(-6.0, 0.4, 3.6), 0.5); }

// ================= BEAT 3: "The little Fort Wayne Pistons come to town with a plan. If Mikan never gets the ball, he can't score."
const busK = (t) => ease(T.b3 - 0.6, T.come - 0.25, t);
const BUSDOOR = () => SW(SM.door.x, SM.door.z, 0.16);
// A5 (beat 3 - 'come'): a snowy afternoon: the bus rolls in and stops at the kerb outside the AUDITORIUM, its marquee lit; low along
// the sidewalk.
{ const t0 = T.b3, t1 = T.come - 0.04;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: SW(lerp(-1.0, 1.5, k), -3.4, 2.6), w: lerp(11.0, 9.8, k), yaw: lerp(58, 64, k), elev: 4, fov: 38 }; }, 'ws'),
  (u, t) => { props0(); },
  S_('a_street', { xf: true, dofType: 'ws', bus: busK, sunYaw: -1 })); }
// A5b ('come' - 'If'): the little Pistons file off the bus and walk toward the lens past the marquee, the coach in front with a
// clipboard, a sly grin on "plan".
{ const t0 = T.come - 0.04, t1 = T.if3 - 0.05, walkers = [CO, H, PP[1], PP[0], PP[2]];
  const wpath = (i) => { const st = t0 - 1.1 + i * 0.45, a = BUSDOOR().add(V(0.2, 0, -0.5 - 0.35 * (i % 2))), b = SW(9.4 - i * 0.95, -4.4 - (i % 2) * 0.7, 0.16); return { st, a, b }; };
  const wpos = (i, t) => { const { st, a, b } = wpath(i); return a.clone().lerp(b, clamp((t - st) / 2.6)); };
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.2, t), c = wpos(0, t).lerp(wpos(2, t), 0.5); return { tg: c.add(V(0, 1.15, 0)), w: lerp(3.8, 3.4, k), yaw: lerp(70, 78, k), elev: 4, fov: 38 }; }, 'ms'),
  (u, t) => { props0();
    walkers.forEach((c, i) => { const { st, a, b } = wpath(i), k = clamp((t - st) / 2.6);
      if (t < st) return; const p = a.clone().lerp(b, k); const ex = c === CO ? [[0, 'smug'], [T.plan, 'grin']] : ['focus', 'grin', 'focus', 'sceptical'][i - 1];
      c.place(cam, p, yawOf(a, b), k < 1 ? 'walk' : 'idle', ex, t, { still: true, k2cam: 0.6, dist: k * a.distanceTo(b), dir: 0, ...(c === CO ? { hl: [-0.12, 1.12, 0.3] } : {}) });
      if (c === CO) { CLIP.visible = true; CLIP.position.copy(hw(CO, 'l')).add(V(0.04, 0.05, 0.0)); CLIP.rotation.set(-0.3, yawOf(a, b) + 0.5, 0); CLIP.updateMatrixWorld(true); } }); },
  S_('a_street', { focusOn: CO, dofType: 'fs', bus: 1, sunYaw: -1 }));
 }
// A6 ('If' - 'ball'): the dressing room: the coach chalks a tall "99" figure on the wheeled board, then slashes a big red X over
// it on "never"; Pistons on the bench in the foreground edges.
const planSt = (t) => ({ mode: 'plan', fig: ease(T.if3 - 0.2, T.never - 0.1, t), x: ease(T.never - 0.02, T.never + 0.4, t), text: ease(T.ball3 - 0.05, T.score3 + 0.25, t), arrows: ease(T.cant, T.score3 + 0.35, t) });
const coachChalk = (t, writing, o = {}) => { const bd = LOCK.userData.board, bc = LW(LM.board.x, LM.board.z, LM.board.y), cp = LW(LM.coach.x, LM.coach.z);
  const reach = o.reach ?? [0.5, 1.0], hx = lerp(-0.35, 0.45, reach[0]), hy = lerp(1.05, 1.62, reach[1]), wob = writing ? 0.03 * Math.sin(t * 22) : 0;
  CO.place(cam, cp, RY(-60) + (o.turn ?? 0), 'idle', o.ex || 'focus', t, { still: true, k2cam: o.k2cam ?? 0.6, hr: [hx - 0.25 + wob, hy + wob, 0.55], hl: [-0.3, 0.95, 0.2] });
  CLIP.visible = false; CHALK.visible = writing; if (writing) { CHALK.position.copy(hw(CO, 'r')).add(V(0, 0, 0.03)); CHALK.rotation.set(0.6, 0, 0.3); CHALK.updateMatrixWorld(true); }
  bd.userData.set(planSt(t)); return bc; };
{ const t0 = T.if3 - 0.05, t1 = T.ball3 - 0.05;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.2, t); return { tg: LW(0.45, LM.board.z + 0.3, 1.3), w: lerp(2.9, 2.6, k), yaw: lerp(-14, -6, k), elev: 4, fov: 38 }; }, 'ms'),
  (u, t) => { props0(); const st = planSt(t), fx0 = st.fig < 1 ? [0.2 + 0.2 * Math.sin(st.fig * 9), 0.3 + 0.6 * st.fig] : st.x < 1 ? [0.15 + 0.4 * st.x, 0.9 - 0.7 * st.x] : [0.5, 0.5];
    coachChalk(t, st.fig > 0 && st.fig < 1 || st.x > 0 && st.x < 1, { reach: fx0, ex: [[0, 'focus'], [T.never + 0.2, 'smug']] });
    // two Pistons on the near bench, seen from behind three-quarter at the frame edges, nodding
    [[PP[0], -1.6], [H, 1.6]].forEach(([c, x], i) => c.place(cam, LW(x, LM.bench2[0].z - 0.02), RY(180) + (x < 0 ? -0.35 : 0.35), 'sit', i ? 'grin' : 'focus', t, { seat: 0.45, edge: 0.24, still: true, k2cam: 0.5, hl: [-0.22, 0.75, 0.32], hr: [0.22, 0.75, 0.32] })); },
  S_('a_locker', { xf: true, focusOn: CO, dofType: 'ms' }));
  fx(T.never + 0.1, 'impact', () => LW(LM.board.x - 0.4, LM.board.z + 0.05, LM.board.y), 0.4); }
// A6b ('ball' - beat 4): close on the board: "NO BALL = NO POINTS" chalks on, little circles round the 99; the coach turns
// his head to the lens with a sly grin.
{ const t0 = T.ball3 - 0.05, t1 = T.b4;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.2, t); return { tg: LW(0.5, LM.board.z + 0.1, 1.28), w: lerp(2.25, 2.0, k), yaw: lerp(-4, 4, k), elev: 3, fov: 36 }; }, 'cu'),
  (u, t) => { props0(); const st = planSt(t); const tx = st.text; coachChalk(t, tx > 0 && tx < 1, { reach: [0.6 + 0.35 * tx, 0.85 - 0.5 * tx], ex: [[0, 'focus'], [T.cant + 0.1, 'smug']], turn: ease(T.score3 - 0.1, T.score3 + 0.2, t) * 0.5, k2cam: lerp(0.6, 0.85, ease(T.score3 - 0.1, T.score3 + 0.2, t)) }); },
  S_('a_locker', { focusOn: CO, dofType: 'cu' }));
 }

// ================= BEAT 4: "And back then, there's no rule that says you ever have to shoot." (NO RULE)
const BOOKP = () => AW(AM.table.x + 0.35, AM.table.z - 0.12, AM.table.y + 0.005), BLANK = () => BOOKP().add(V(-0.162, 0.026, -0.048));
// A7 (beat 4 - 'says'): the official rule book on the scorer's table, the booing crowd behind; it riffles open, pages flipping
// fast, and lands open on "rule"; the camera pushes in.
{ const t0 = T.b4, t1 = T.says - 0.04;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t), b = BOOKP(); return { tg: b.clone().add(V(0, -0.04, 0.0)), w: lerp(0.6, 0.48, k), yaw: lerp(-20, -10, k) + 180, elev: lerp(34, 40, k), fov: 34 }; }, 'insert'),
  (u, t) => { props0(); const op = ease(t0 - 0.1, t0 + 0.35, t), fs0 = t0 + 0.3, fd = Math.max(0.4, T.rule - 0.08 - fs0), fn = Math.max(1, Math.floor(fd / 0.42)), fl = fn * clamp((t - fs0) / fd); BOOK.visible = true; BOOK.position.copy(BOOKP()); BOOK.rotation.set(0, Math.PI, 0); BOOK.userData.set({ open: op, flip: fl }); BOOK.updateMatrixWorld(true);
    stall(t, { skip: [] }); },
  S_('a_arena', { dofType: 'insert', crowd: { boo: 0.5, paper: 0.15, bored: 0.1, stand: 0.3 } })); }
// A7b ('says' - beat 5): the magnifying glass glides down the right page to TIME TO SHOOT ... and the blank after it; a yellow
// highlight sweeps the blank on "ever", a red "?" pops on "shoot".
{ const t0 = T.says - 0.04, t1 = T.b5;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.2, t), bl = BLANK(); return { tg: bl.clone().add(V(0.05, 0.03, 0.0)), w: lerp(0.44, 0.39, k), yaw: 180 - 6, elev: 58, fov: 32 }; }, 'insert'),
  (u, t) => { props0(); BOOK.visible = true; BOOK.position.copy(BOOKP()); BOOK.rotation.set(0, Math.PI, 0); BOOK.userData.set({ open: 1, flip: 0, hi: ease(T.ever - 0.05, T.shoot4 + 0.05, t) }); BOOK.updateMatrixWorld(true);
    const bl = BLANK(), k = ease(t0, T.ever - 0.05, t), from = bl.clone().add(V(-0.12, 0.1, -0.12)), to = bl.clone().add(V(-0.055, 0.07, 0.01));
    MAG.visible = true; MAG.position.copy(from.lerp(to, k)).add(V(0.004 * Math.sin(t * 3), 0, 0)); MAG.rotation.set(-Math.PI / 2 + 0.25, 0, Math.PI + 0.6); MAG.updateMatrixWorld(true);
    stall(t, {}); },
  S_('a_arena', { dofType: 'insert', crowd: { boo: 0.5, paper: 0.18, bored: 0.12, stand: 0.3 } }));
 }

// ================= BEAT 5: "So they just hold the ball. Players stand still. Minutes go by with nobody moving."
const stallBoard = (t, c) => ARENA.userData.board({ l: 'FT WAYNE', r: 'MINNEAPOLIS', ls: 17, rs: 18, clock: c, text: '4TH QTR' });
// A8 (beat 5 - 'Players'): the holder at the top of the key hugging the ball tighter on "hold", the camera orbiting him; Mikan
// waits in the lane behind with his arms folded.
{ const t0 = T.b5, t1 = T.players - 0.05, C = AW(STALL.H[0], STALL.H[1]);
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: C.clone().add(V(-0.6, 1.35, 0.0)), w: lerp(3.2, 2.9, k), yaw: lerp(52, 92, ease(0, 1, k)), elev: 2, fov: 36 }; }, 'ms'),
  (u, t) => { props0(); stallBoard(t, 9 * 60 + 40 - Math.floor(t - t0)); stall(t, { hk: 1, hEx: [[0, 'focus'], [T.hold, 'smug']] }); },
  S_('a_arena', { focusOn: H, dofType: 'ms', crowd: { boo: 0.35, bored: 0.25, paper: 0.08, stand: 0.2 } })); }
// A8b ('Players' - 'Minutes'): a high wide orbit over all ten players standing still in their spots, the ref hands on hips.
{ const t0 = T.players - 0.05, t1 = T.minutes - 0.05;
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: AW(-8.0, 0.2, 0.6), w: 9.5, yaw: lerp(22, 50, k), elev: lerp(38, 34, k), fov: 38 }; }, 'ws'),
  (u, t) => { props0(); stallBoard(t, 9 * 60 + 36 - Math.floor(t - t0)); stall(t, {}); },
  S_('a_arena', { dofType: 'ws', crowd: { boo: 0.45, bored: 0.3, paper: 0.1, stand: 0.3 } })); }
// A8c ('Minutes' - beat 6): the end board's clock races 9:00 -> 3:00 over the frozen players; the crowd starts to boo and throw.
{ const t0 = T.minutes - 0.05, t1 = T.b6;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.4, t); return { tg: AW(-13.0, -1.6, lerp(3.0, 3.8, k)), w: lerp(8.4, 7.4, k), yaw: lerp(84, 76, k), elev: -4, fov: 36 }; }, 'ws'),
  (u, t) => { props0(); const k = clamp((t - t0) / (t1 - t0)); stallBoard(t, Math.round(lerp(9 * 60, 3 * 60, k))); stall(t, { mkEx: 'bored' }); },
  S_('a_arena', { dofType: 'ws', crowd: (t) => ({ boo: lerp(0.45, 0.8, clamp((t - t0) / (t1 - t0))), paper: 0.12, bored: 0.2, stand: 0.5 }), litter: (t) => 0.6 * clamp((t - t0) / (t1 - t0)) })); }
}
