// Ep 078 shots, beats 0-6 (0 to TB(7) = 29.67 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event is
// keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act starts with
// reset() (talk, rotations, props), so frames do not depend on render order. Screens (the wall, laptops, office monitors) are drawn once per
// frame in the shot's post(t), never in the act. Every hold has a camera move AND people, adverts or counters moving. Sets, THE GRID and props:
// prototypes/ricks-look/pixels2005.js (PX). FLAT CAST (World of How is stick figures only, george 1 Jan 2027): makeSticky with rich faces
// (FLATSPEC below), lit by castLight on the page. flatify(c) (075 pattern) lets every call give hand targets as world points (o.L / o.R) or
// person-local offsets (o.hl / o.hr, from loc()): the figure is placed (cheated 3/4 to the lens), then each hand is solved onto its world point
// with inv() and two corrections. walkLin() walks with legs from the distance covered, fitted to end with the feet together.
// [0] A0a FRAME 1: close on THE STUDENT at his desk clicking the trackpad; on the giant wall behind him ONE dot lights up ("+$1" pops), then
//     more, then the whole block floods in; the view starts zooming out.  A0b ('selling') pull back: the whole wall filling block by block,
//     the counter racing; he cheers.  A0c ('This') THE THUMBNAIL: his big amazed face close, the full colourful grid and "$1,000,000" behind;
//     the million lands ~4.15 s, held still 4.3-4.75 (thumbnail 4.6), then he laughs.
// [1] (2005) A1a (crossfade) the same bedroom before the page: he tears an envelope open and pulls out the university offer, grinning.
//     A1b ('university') closer: the STUDENT LOAN statement with its red DEBT stamp; his face drops, he slumps on 'scared'.
// [2] A2a ('So') over his shoulder: he types; the page builds on the laptop, the empty white grid sweeps in on 'million tiny dots'.
//     A2b ('called') the wall is on: he stands beside it; on 'pixels' the wall snaps in until the 10 x 10 pixels of a block show; on 'dollar'
//     he holds up a "$1 EACH" price tag.
// [3] A3a ('You') insert on the laptop: the cursor drags out one block, "100 PIXELS = $100" pops on 'hundred'.  A3b ('and') at the wall: the
//     block glows, the rocket advert drops into it on 'own', the cursor clicks it on 'link' (sparkle).
// [4] A4a (crossfade) the kitchen: mum buys (clicks), spins her laptop round to us: her heart block, then the friend's guitar block lands;
//     the friend leans in pointing, then punches the air.  A4b ('Then', crossfade) the print hall: the reporter holds up the front page
//     STUDENT SELLS PIXELS, the press rolling behind her.
// [5] A5a (crossfade) the office: a track along three workers clicking at their desks, adverts raining into the wall screen behind them.
//     A5b ('Give') the BOSS at his desk: slams it, points at us: "Give me a thousand of them, right now!" (mouth.json 'boss'), slams again;
//     his 1,000-pixel block lands on the wall behind him on 'thousand'.
// [6] A6a (crossfade) the bedroom, the wall nearly full: he scratches his head, puzzled.  A6b ('tiny') he reaches to one tiny square; the wall
//     snaps in on it, it glows, "?" pops on 'square'; he looks back at us.
// Registered EARLY on X.P078 for shots_b.js: { PX (module), GRID (PX.GRID), sets { BR, KI, PR, OF }, names { bedroom, kitchen, press, office },
//   cast { STUDENT, MUM, FRIEND, REPORTER, BOSS, WORKERS [3], all }, props { UNI, LOAN, ENV, PAPER, TAG, DOL, QM, LINK }, screens { WALL
//   (bedroom wall), BLP (bedroom laptop), KLP (kitchen laptop), OWALL (office wall), MON (office monitors) }, helpers { reset, W, bw, kw, pw, ow,
//   dolly, camT, wt, O, E, loc, walkLin, stand, sit, put, faceTo, pop, fwdOf, rightOf, lin, stuSeat, wallW, viewFor, stub }, T (times),
//   bounds (shot bounds) }. Screens: set them in a shot's post(t): WALL.userData.set({ sold, view, ... }) (PX header: page STATE).
import * as PX from '../../prototypes/ricks-look/pixels2005.js';
import { inv as inv0 } from '../../prototypes/ricks-look/brawn2009.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P078 = X.P078 || {}); PA.PX = PX; PA.GRID = PX.GRID;
Object.assign(X.LOOK, PX.looks(THREE)); X.makeEnv();
const NB = X.TL.beats.length, PI = Math.PI, G = PX.GRID;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 38, e = false) => { let k = lin(ta, tb, t); if (e) k = k * k * (3 - 2 * k); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
// flat heads are about twice the size of the 3D ones: close framings pull back along the same move (k) and lift (dy); dx slides the lens sideways, py lifts the lens only
const pullC = (c, k = 1, dy = 0, dx = 0, py = 0) => { c.p.sub(c.l).multiplyScalar(k).add(c.l); c.p.y += dy + py; c.l.y += dy; c.p.x += dx; return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const fwdOf = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), rightOf = (yaw) => V(Math.cos(yaw), 0, -Math.sin(yaw));
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };
const ex = (a, b, t) => Math.exp(lerp(Math.log(a), Math.log(b), clamp(t)));   // log-lerp (zoom spans, fast-growing sums)

// ---------------------------------------------------------------- sets (registered first, so B can build on them)
const BR = X.SETS.bedroom05 || X.addSet('bedroom05', await PX.bedroom05(X));
const KI = X.SETS.kitchen05 || X.addSet('kitchen05', await PX.kitchen05(X));
const PR = X.SETS.press05 || X.addSet('press05', await PX.press05(X));
const OF = X.SETS.office05 || X.addSet('office05', await PX.office05(X));
const Wof = (S) => (x, y, z) => wp(S, V(x, y, z));
const bw = Wof(BR), kw = Wof(KI), pw = Wof(PR), ow = Wof(OF);
const BM = BR.userData.marks, KM = KI.userData.marks, PM = PR.userData.marks, OM = OF.userData.marks;
const WALL = BR.userData.wall, BLP = BR.userData.laptop, KLP = KI.userData.laptop, OWALL = OF.userData.wall, MON = OF.userData.monitors;
PA.sets = { BR, KI, PR, OF }; PA.names = { bedroom: 'bedroom05', kitchen: 'kitchen05', press: 'press05', office: 'office05' };
PA.screens = { WALL, BLP, KLP, OWALL, MON };

// ---------------------------------------------------------------- cast (flat stick figures, rich faces, modern clothes; invented people, no likenesses)
const FLATSPEC = {
  // THE STUDENT, 21: teal-and-purple zip windbreaker over a white tee, jeans, white trainers; messy brown hair
  student: () => ({ seed: 7801, hat: 'none', hair: '#4a2c18', hairStyle: 'side', brows: 'thick', browC: '#3a2012', wide: 1.0, costume: { base: '#2aa8a0', collar: '#f4f2ea', patch: '#6a3aa8', seed: 7801 }, sleeve: '#2aa8a0', legC: '#3c5478', shoe: '#f0f0ea' }),
  // his mum: cardigan over a blouse, hair in a bob, glasses
  mum: () => ({ seed: 7802, hat: 'none', hair: '#8a5a32', hairStyle: 'bob', brows: 'thick', glasses: true, wide: 0.95, costume: { base: '#f4ece0', coat: '#c85a6a', lapels: '#a84a58', buttons: '#f4e8c8', seed: 7802 }, sleeve: '#c85a6a', legC: '#2e3446', shoe: '#2a1e1a' }),
  // his friend: band hoodie, beanie, stubble
  friend: () => ({ seed: 7803, hat: 'beanie', hatC: '#d8322e', hair: '#1a1214', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.04, costume: { base: '#2a2a34', patch: '#f2c230', seed: 7803 }, sleeve: '#2a2a34', legC: '#4f76a6', shoe: '#eeeee8' }),
  // the reporter: camel coat, red scarf, hair in a bun
  reporter: () => ({ seed: 7804, hat: 'none', hair: '#2a1a14', hairStyle: 'bun', brows: 'thick', wide: 0.94, costume: { base: '#f4f2ea', coat: '#b8864a', lapels: '#96683a', neckerchief: '#c8302e', buttons: '#3a2a1a', seed: 7804 }, sleeve: '#b8864a', legC: '#2a2a34', shoe: '#1a1416' }),
  // THE BOSS: navy suit, white shirt, red tie, grey at the temples, moustache
  boss: () => ({ seed: 7805, hat: 'none', hair: '#6a6660', hairStyle: 'side', brows: 'bushy', browC: '#4a4640', tache: true, tacheC: '#5a5650', wide: 1.12, costume: { base: '#f4f2ea', coat: '#22345c', lapels: '#182646', neckerchief: '#c8262a', buttons: '#2a2a2e', seed: 7805 }, sleeve: '#22345c', legC: '#22283a', shoe: '#1a1416' }),
  // office workers: shirts and blouses in office colours
  worker: (i) => [
    { seed: 7810, hat: 'none', hair: '#a8582a', hairStyle: 'bun', brows: 'thick', wide: 0.94, costume: { base: '#6a8ac8', collar: '#f4f2ea', seed: 7810 }, sleeve: '#6a8ac8', legC: '#2a2a34', shoe: '#2a1e1a' },
    { seed: 7811, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', glasses: true, wide: 1.04, costume: { base: '#f4f2ea', neckerchief: '#2a6a4a', seed: 7811 }, sleeve: '#f4f2ea', legC: '#3a3a44', shoe: '#1a1416' },
    { seed: 7812, hat: 'none', hair: '#d8b070', hairStyle: 'bob', brows: 'thick', wide: 0.96, costume: { base: '#7a3a6a', collar: '#f4f2ea', seed: 7812 }, sleeve: '#7a3a6a', legC: '#2a2a34', shoe: '#2a1e1a' }][i % 3],
};
// person-local offset (as loc() gives) -> world point
const toW = (p, yaw, l) => { const c = Math.cos(yaw), s = Math.sin(yaw); return V(p.x + l[0] * c + l[2] * s, p.y + l[1], p.z - l[0] * s + l[2] * c); };
// o.lean (rad, forward) / o.dy (m) bend or drop the body after the pose (076's adj), before the hands are solved
const adjB = (c, q) => { c.body.rotation.x += q.lean || 0; c.body.position.y += q.dy || 0; c.root.updateMatrixWorld(true); };
// solve the hands onto world points: inv() then two corrections on the measured hand position; c.miss: the worst hand miss (m)
const reachTo = (c, ps, t, q, Lw, Rw) => { let l = Lw, r = Rw;
  for (let i = 0; i < 3; i++) { const qq = { ...q }; if (l) qq.hl = inv0(c, l); if (r) qq.hr = inv0(c, r); c.pose(ps, t, qq); adjB(c, q);
    if (i === 2) break; if (l) l = l.clone().add(Lw.clone().sub(c.handWorld('l'))); if (r) r = r.clone().add(Rw.clone().sub(c.handWorld('r'))); }
  c.miss = Math.max(Lw ? Lw.distanceTo(c.handWorld('l')) : 0, Rw ? Rw.distanceTo(c.handWorld('r')) : 0); };
// the flat figure takes this page's place() calls: still (the shot animates it), cheated toward the lens (0.75, seated 0.35 unless o.fk), hands on world points
const flatify = (c) => { const place0 = c.place;
  c.place = (cam_, p, ry = 0, ps = 'idle', ex = 'neutral', t = 0, o = {}) => { const q = { ...o, still: o.still ?? true, k2cam: o.fk ?? c.k2 ?? (ps === 'sit' ? 0.35 : 0.75) }; for (const k of ['hl', 'hr', 'L', 'R', 'look3d', 'grip', 'look']) delete q[k];
    place0(cam_, p, ry, ps, ex, t, q); adjB(c, q); const Lw = o.L || (o.hl ? toW(p, ry, o.hl) : null), Rw = o.R || (o.hr ? toW(p, ry, o.hr) : null); if (Lw || Rw) reachTo(c, ps, t, q, Lw, Rw); else c.miss = 0; };
  c.reachMiss = () => c.miss || 0; return c; };
const flat = (role, i = 0, o = {}) => { const c = X.addCast(flatify(X.makeSticky(THREE, { bean: true, rich: X.RICH, ...FLATSPEC[role](i), ...o }))); c.role = role; c.qaName = role + (i ? i : ''); return c; };
PA.flat = flat; PA.flatify = flatify; PA.FLATSPEC = FLATSPEC; PA.reachTo = reachTo; PA.toW = toW;
const mkp = (role, o = {}) => flat(role, o.i || 0);
const STUDENT = mkp('student'), MUM = mkp('mum'), FRIEND = mkp('friend'), REPORTER = mkp('reporter'), BOSS = mkp('boss'), WORKERS = [0, 1, 2].map(i => mkp('worker', { i }));
PA.cast = { STUDENT, MUM, FRIEND, REPORTER, BOSS, WORKERS, all: [STUDENT, MUM, FRIEND, REPORTER, BOSS, ...WORKERS] };

// ---------------------------------------------------------------- props
const P_ = (o) => X.addProp(o);
const UNI = P_(PX.letter(THREE, 'uni')), LOAN = P_(PX.letter(THREE, 'loan')), ENVL = P_(PX.envelope(THREE)), PAPER = P_(PX.newspaper(THREE)), TAG = P_(PX.priceTag(THREE, '$1 EACH'));
const DOL = P_(PX.popCard(THREE, '+*$1*', { w: 420, h: 240, px: 150, size: 0.1 })), QM = P_(PX.popCard(THREE, '?', { w: 300, h: 360, px: 300, size: 0.34, bg: 'none', fg: '#ffd23a' })), LINK = P_(PX.popCard(THREE, 'LINK', { w: 460, h: 220, px: 130, size: 0.09, bg: '#7af0ff' }));
const MYPROPS = [UNI, LOAN, ENVL, PAPER, TAG, DOL, QM, LINK];
PA.props = { UNI, LOAN, ENVL, PAPER, TAG, DOL, QM, LINK };

// every act starts from a clean state: no talk, no leftover rotations, props at rest, the kitchen laptop turned back (all cast, B's too)
const KLP0 = KLP.rotation.y, KLPP = KLP.position.clone(), BCH = OF.userData.bossChair, BCH0 = BCH.position.z;
const reset = () => { for (const c of X.CAST) { if (c.setTalk) c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0); if (c.head) c.head.rotation.set(0, 0, 0); if (c.body) c.body.rotation.set(0, 0, 0); c.seat = null; c.miss = 0; }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  BR.userData.showWall(true); KLP.rotation.y = KLP0; KLP.position.copy(KLPP); KLP.updateMatrixWorld(true); OF.userData.slam(0); BCH.position.z = BCH0; BCH.updateMatrixWorld(true); };
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
const faceTo = (o, p) => { o.lookAt(p); o.updateMatrixWorld(true); return o; };
// a walk A -> B: f (0..1) = share of the way (linear in t). Legs from the distance covered (a pure function of t), the step length fitted so
// the walk ends with the feet together (no pop into the stand). Hands: o.hl / o.hr offsets in the walker's own frame, or o.L / o.R world points.
// At either end (f <= 0 or >= 1) the walker stands facing ry with o.pose (default idle).
const walkLin = (c, A_, B_, f, vel, ry, exn, t, o = {}) => { const d = B_.clone().sub(A_), D = d.length(), k = clamp(f), p = A_.clone().lerp(B_, k), yaw = Math.atan2(d.x, d.z), step = D / Math.max(1, Math.round(D / (o.run ? 0.75 : 0.5)));
  const q = { ...o, still: true, k2cam: o.fk ?? 0.7, step }; for (const kk of ['hl', 'hr', 'L', 'R', 'look3d', 'grip', 'pose', 'run', 'look']) delete q[kk];
  const moving = f > 0 && f < 1, g = !moving ? (o.pose || 'idle') : o.run ? 'run' : 'walk';
  if (!moving) { c.place(cam, p, ry, g, E(exn), t, { ...q, L: o.L, R: o.R, hl: o.hl, hr: o.hr }); return; }
  c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw, 0); c.face2cam(cam, q.k2cam); const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y));
  Object.assign(q, { dist: k * D, dir }); c.pose(g, t, q); c.face(E(exn), t, 0, q); c.root.updateMatrixWorld(true);
  const Lw = o.L || (o.hl ? toW(p, yaw, o.hl) : null), Rw = o.R || (o.hr ? toW(p, yaw, o.hr) : null);
  if (Lw || Rw) reachTo(c, g, t, q, Lw, Rw); else c.miss = 0; };
// a person standing at p facing yaw with world hand targets L (hl: the sticky's 'l' hand, the person's RIGHT, at their -x) / R (hr: their LEFT)
const stand = (c, p, yaw, pose, exn, t, o = {}) => { const q = { ...o }; delete q.look; delete q.grip; c.place(cam, p, yaw, pose, E(exn), t, q); return c; };
// sitting: hips on a seat of height `seat`, feet over its front edge (o.edge), hands on world points
const sit = (c, p, yaw, seat, exn, t, o = {}) => { const q = { seat, ...o }; delete q.look; delete q.grip; delete q.seatObj; c.place(cam, p, yaw, 'sit', E(exn), t, q);
  if (o.seatObj) { c.seat = o.seatObj; X.SEAT.set(c, o.seatObj); } return c; };

// ---------------------------------------------------------------- the wall and the laptop in world space
const SQ = WALL.userData.square, SQC = SQ.y0 - SQ.S / 2;   // the wall's grid square (local): centre height
const wallW = (bx, by, view) => { WALL.updateMatrixWorld(true); return WALL.localToWorld(WALL.userData.at(bx, by, view)); };
// the view [cx, cy, span] that puts block point (bx, by) at wall-local (lx, ly)
const viewFor = (bx, by, span, lx, ly) => { const s = SQ.S / span; return [bx - lx / s, by + (ly - SQC) / s, span]; };
const lerpView = (a, b, k) => { const s = ex(a[2], b[2], k), ka = (1 / s - 1 / a[2]) / (1 / b[2] - 1 / a[2] || 1); return [lerp(a[0], b[0], isFinite(ka) ? ka : k), lerp(a[1], b[1], isFinite(ka) ? ka : k), s]; };   // the centre moves with the zoom (1/span)
const lpW = (v) => { BLP.updateMatrixWorld(true); return BLP.localToWorld(v.clone()); };
const SEATP = bw(BM.seat.x, 0, BM.seat.z), CHAIR = BR.userData.chair;
// the student at his desk: right hand (L) on the trackpad, tapping on clicks; left hand (R) on the keys
const stuSeat = (t, exn, o = {}) => { const tap = o.tap || 0, pad = lpW(BLP.userData.pad).add(V(-0.025, 0.012 + 0.018 * tap, 0)), key = lpW(BLP.userData.key(0.3, 0.55)).add(V(0, 0.012 + (o.keyTap || 0) * 0.02, 0));
  sit(STUDENT, SEATP, 0, BM.seatY, exn, t, { L: o.L || pad, R: o.R || key, look: o.look ?? 0.75, grip: 0.3, seatObj: CHAIR }); };
const taps = (t, list, d = 0.1) => { let a = 0; for (const c of list) { const u = (t - c) / d; if (u > -1 && u < 1) a = Math.max(a, 1 - Math.abs(u)); } return a; };   // 0..1 finger dip round each click time

// ---------------------------------------------------------------- key times and shot bounds (cut on words, every shot >= 1.2 s)
const T = { selling0: wt(0, 'selling', 0.33), This0: wt(0, 'This', 0.7), five0: wt(0, 'five', 0.86), months0: wt(0, 'months', 0.92),
  b1: TB(1), start1: wt(1, 'start', 0.52), university1: wt(1, 'university', 0.6), scared1: wt(1, 'scared', 0.83), debt1: wt(1, 'debt', 0.93),
  b2: TB(2), built2: wt(2, 'built', 0.06), million2: wt(2, 'million', 0.25), dots2: wt(2, 'dots', 0.37), called2: wt(2, 'called', 0.47), pixels2: wt(2, 'pixels', 0.5), sale2: wt(2, 'sale', 0.78), dollar2: wt(2, 'dollar', 0.86),
  b3: TB(3), blocks3: wt(3, 'blocks', 0.15), hundred3: wt(3, 'hundred', 0.28), and3: wt(3, 'and', 0.4), own3: wt(3, 'own', 0.68), advert3: wt(3, 'advert', 0.78), link3: wt(3, 'link', 0.92),
  b4: TB(4), family4: wt(4, 'family', 0.15), first4: wt(4, 'first', 0.35), Then4: wt(4, 'Then', 0.58), newspapers4: wt(4, 'newspapers', 0.67), found4: wt(4, 'found', 0.83),
  b5: TB(5), piled5: wt(5, 'piled', 0.12), another5: wt(5, 'another', 0.38), Give5: wt(5, 'Give', 0.47), thousand5: wt(5, 'thousand', 0.59), right5: wt(5, 'right', 0.8), now5: wt(5, 'now', 0.87),
  b6: TB(6), anyone6: wt(6, 'anyone', 0.2), tiny6: wt(6, 'tiny', 0.44), square6: wt(6, 'square', 0.54), page6: wt(6, 'page', 0.87), b7: TB(7) };
const B = { a0: 0, b0: T.selling0 - 0.06, c0: T.This0 - 0.06, a1: T.b1 - 0.02, b1: T.university1 - 0.06, a2: T.b2 - 0.04, b2: T.called2 - 0.06,
  a3: T.b3 - 0.02, b3: T.and3 - 0.06, a4: T.b4 - 0.02, b4: T.Then4 - 0.06, a5: T.b5 - 0.02, b5: T.Give5 - 0.06, a6: T.b6 - 0.02, b6: T.tiny6 - 0.06, end: T.b7 - 0.02 };
PA.T = T; PA.bounds = B;
// the hook label over the opening: only until the thumbnail shot, so the counter behind his face stays clear
{ const H0 = (X.SCRIPT.beats[0].label || '').replace(/\*(.+?)\*/g, '<b>$1</b>'); X.hookLabel = (t) => ({ html: H0, show: t < B.c0 - 0.02, scale: 0.7 + 0.3 * clamp(t / 0.18) }); }

// ================================================================ [0] the hook
{ const a = B.a0, b = B.b0, c = B.c0, z = B.a1, R0 = G.ads[0];
  // the first block (the rocket, 1 x 1) lit pixel by pixel beside his head, then the flood
  const AN = [0.24, 1.22], V0 = viewFor(R0.x + 0.5, R0.y + 0.5, 3, AN[0], AN[1]), clicks = [0.14, 0.36, 0.55, 0.72], MIL = 4.15;
  const sold0 = (t) => { if (t < clicks[0]) return 0; if (t < 0.82) return clicks.filter(q => t >= q).length; if (t < 1.25) return Math.round(lerp(4, 100, ease(0.82, 1.25, t)));
    if (t < b) return Math.round(ex(100, 20000, lin(1.25, b, t))); if (t < c) return Math.round(ex(20000, 880000, ease(b, c - 0.15, t))); return Math.round(lerp(880000, G.total, ease(c, MIL, t))); };
  const view0 = (t) => { if (t < 0.9) return V0; const V1 = viewFor(R0.x + 0.5, R0.y + 0.5, 24, AN[0], AN[1]); if (t < b) return lerpView(V0, V1, ease(0.9, b + 0.1, t)); return lerpView(V1, [50, 50, 100], ease(b, b + 1.0, t)); };
  const wall0 = (t) => ({ sold: sold0(t), view: view0(t), pix: t < 1.25, tick: t, cursor: t < 1.25 ? [R0.x + 0.5 + 0.18 * Math.sin(t * 5), R0.y + 0.55, taps(t, clicks, 0.12)] : null });
  const post0 = (t) => { const st = wall0(t); WALL.userData.set(st); BLP.userData.set({ ...st, cursor: null }); };
  // A0a: frame 1, ONE person clicking; a single dot lights on the wall beside his head, "+$1" pops for each of the first clicks
  shot(a, 'bedroom05', camT(a, (t) => pullC(dolly(bw, t, a, b, [0.12, 1.22, 0.0], [0.08, 1.21, -0.22], [0.02, 1.2, -1.5], [0.02, 1.2, -1.5], 40), 1.45, 0.1)), (u, t) => {
    const tp = taps(t, clicks, 0.1) + (t > 0.82 && t < 1.3 ? 0.6 * Math.abs(Math.sin(t * 18)) : 0);
    stuSeat(t, [[-9, 'focus'], [0.2, 'surprised'], [0.6, 'happy'], [1.05, 'grin']], { tap: tp, look: 0.55 + 0.3 * ease(0.6, 1.2, t) });
    const n = clicks.filter(q => t >= q).length, tc = clicks[n - 1]; if (n > 0 && t < 1.0) { const O_ = [[5, 5], [4, 5], [5, 4], [4, 4]][n - 1], pp = wallW(R0.x + (O_[0] + 0.5) / 10, R0.y + (O_[1] + 0.5) / 10, view0(t)), age = t - tc;
      put(DOL, pp.add(V(0.02, 0.09 + 0.12 * age, 0.08))); faceTo(DOL, cam.position); DOL.userData.pop(pop(tc, t, 0.16) * (1 - ease(tc + 0.3, tc + 0.42, t))); } },
    O({ place: 'bedroom05', half: 2.6, focusOn: STUDENT, dofType: 'fs', post: post0 }));
  fx(clicks[0] + 0.03, 'sparkle', () => wallW(R0.x + 0.55, R0.y + 0.55, V0).add(V(0, 0, 0.05)), 0.5);
  // A0b: the pull back: the whole wall filling, the counter racing; he clicks faster and faster, then cheers, both fists up
  shot(b, 'bedroom05', camT(b, (t) => dolly(bw, t, b, c, [0.12, 1.34, -0.2], [0.0, 1.42, 1.85], [0.06, 1.3, -1.55], [0.0, 1.36, -1.7], 42, true), 'fs'), (u, t) => {
    const up = ease(2.95, 3.3, t), tp = (1 - up) * Math.abs(Math.sin(t * 16)), sh = 0.03 * Math.sin(t * 11) * up, sp = SEATP.clone();
    const fist = (sd) => sp.clone().add(V(sd * (0.2 + 0.05 * up), lerp(0.78, 1.62 + sh, up), lerp(0.36, 0.05, up)));
    const pad = lpW(BLP.userData.pad).add(V(-0.025, 0.012 + 0.018 * tp, 0)), key = lpW(BLP.userData.key(0.3, 0.55)).add(V(0, 0.012, 0));
    stuSeat(t, [[-9, 'grin'], [2.4, 'happy'], [2.95, 'laugh'], [3.35, 'grin']], { L: pad.lerp(fist(-1), up), R: key.lerp(fist(1), up), look: 0.85 }); },
    O({ place: 'bedroom05', half: 3.4, focusOn: STUDENT, dofType: 'fs', post: post0 }));
  // A0c THUMBNAIL: his amazed face, close, the full grid and $1,000,000 behind; hands fly to his cheeks; still 4.3-4.75; then he laughs
  shot(c, 'bedroom05', camT(c, (t) => pullC(dolly(bw, t, c, z, [-0.36, 1.32, 1.05], [-0.34, 1.32, 0.95], [0.02, 1.62, -1.6], [0.02, 1.62, -1.6], 32), 1.15, -0.2), 'cu'), (u, t) => {
    const ch = ease(3.78, 4.12, t), go = ease(4.78, 5.3, t), head = SEATP.clone().add(V(0, 1.18, 0.08)), sp = SEATP.clone();
    const cheek = (sd) => head.clone().add(V(sd * 0.27, 0.12, 0.1)), rest = (sd) => (sd < 0 ? lpW(BLP.userData.pad).add(V(-0.025, 0.012, 0)) : lpW(BLP.userData.key(0.3, 0.55)).add(V(0, 0.012, 0)));
    const upH = (sd) => sp.clone().add(V(sd * 0.22, 0.86 + 0.03 * Math.abs(Math.sin(t * 9)), 0.34));   // hands drop to the desk edge, drumming, as he laughs
    const hnd = (sd) => rest(sd).lerp(cheek(sd), ch).lerp(upH(sd), go);
    stuSeat(t, [[-9, 'surprised'], [3.92, 'shock'], [4.2, 'surprised'], [4.3, 'shock'], [4.8, 'laugh'], [5.15, 'grin']], { L: hnd(-1), R: hnd(1), look: 0.95 }); },
    O({ place: 'bedroom05', half: 2.4, focusOn: STUDENT, dofType: 'fs', post: post0 }));
  fx(MIL + 0.02, 'sparkle', () => { WALL.updateMatrixWorld(true); return WALL.localToWorld(WALL.userData.counterAt()).add(V(0.24, 0.04, 0.05)); }, 0.6);
  PA.thumb = 4.6;
}

// ================================================================ [1] 2005: the offer, then the debt
{ const a = B.a1, b = B.b1, z = B.a2, P = bw(0.25, 0, -0.18), Y = 0;
  const E0 = (t) => { const f = 1 - ease(a + 0.7, a + 0.95, t), g = lift(t); return P.clone().add(V(0.05 + 0.03 * Math.sin(t * 4.4) * f + 0.05 * Math.sin(t * 3.3) * g, 1.1 + 0.04 * Math.sin(t * 6.2) * f + 0.03 * Math.sin(t * 4.1) * g, 0.3)); }, pull = (t) => ease(a + 0.85, a + 1.5, t), lift = (t) => ease(a + 1.55, a + 2.1, t);
  // A1a: the room before the page (plain back wall, posters); he slides the university offer out of its envelope, reads, grins
  shot(a, 'bedroom05', camT(a, (t) => pullC(dolly(bw, t, a, b, [0.62, 1.52, 2.05], [0.52, 1.5, 1.65], [0.22, 1.5, -0.3], [0.22, 1.52, -0.3], 38), 1.35, 0.12), 'fs'), (u, t) => {
    BR.userData.showWall(false); const e = E0(t), k = pull(t), L_ = lift(t);
    put(ENVL, e.clone().add(V(0, -0.08 * L_, 0)), [0, 0, 0.1 * L_]);
    const sy = lerp(0.3, 1, Math.max(k, L_)), lc = e.clone().add(V(-0.02, -0.02 + 0.297 * sy / 2 + 0.1 * k, -0.005)).lerp(P.clone().add(V(-0.16, 1.4, 0.32)), L_);   // unfolds as it slides up out of the envelope
    put(UNI, lc, [0, 0.12 * L_, 0.04 * Math.sin(t * 4) * L_]); UNI.scale.set(1, sy, 1); UNI.updateMatrixWorld(true);
    const top = UNI.localToWorld(V(-0.085, 0.13, 0)), rside = ENVL.localToWorld(V(0.11, 0, 0.004));
    stand(STUDENT, P, Y + 0.12 * Math.sin(t * 2.4), 'idle', [[-9, 'focus'], [a + 0.5, 'kind'], [a + 1.45, 'surprised'], [a + 1.8, 'happy'], [a + 2.2, 'grin'], [a + 2.5, 'laugh']], t, { L: top, R: rside, look: 0.45 + 0.45 * L_, grip: 0.7 }); },
    O({ place: 'bedroom05', half: 3, xf: true, focusOn: STUDENT, dofType: 'fs' }));
  // A1b: closer: the student loan statement, red DEBT stamp; his face falls on 'scared', he slumps
  shot(b, 'bedroom05', camT(b, (t) => pullC(dolly(bw, t, b, z, [0.44, 1.56, 1.55], [0.4, 1.56, 1.35], [0.22, 1.6, -0.25], [0.22, 1.57, -0.25], 38), 1.5, 0.1)), (u, t) => {
    BR.userData.showWall(false); const sl = ease(T.scared1 - 0.1, T.scared1 + 0.45, t), c = P.clone().add(V(0.02 + 0.005 * Math.sin(t * 3) + 0.035 * Math.sin(t * 7) * sl, lerp(1.22, 1.06, sl) + 0.012 * Math.sin(t * 2.6), 0.3));
    put(LOAN, c, [-0.12 - 0.35 * sl, 0, 0.03 * Math.sin(t * 2)]);
    stand(STUDENT, P, Y + 0.14 * Math.sin(t * 7) * sl + 0.06 * Math.sin(t * 2.2), 'idle', [[-9, 'happy'], [b + 0.25, 'surprised'], [b + 0.6, 'sceptical'], [T.scared1 - 0.35, 'worried'], [T.scared1 + 0.05, 'shock'], [T.scared1 + 0.4, 'sad']], t,
      { L: LOAN.localToWorld(V(-0.095, 0.13, 0)), R: LOAN.localToWorld(V(0.095, 0.13, 0)), look: lerp(0.85, 0.35, sl), grip: 0.7 }); },
    O({ place: 'bedroom05', half: 2.6, focusOn: STUDENT }));
}

// ================================================================ [2] he builds the page; a million tiny dots, called pixels, $1 each
{ const a = B.a2, b = B.b2, z = B.a3;
  const build2 = (t) => ease(a + 0.15, T.dots2 + 0.05, t) , typing = (t) => t < T.dots2 + 0.2;
  // A2a: over his shoulder: he types, the page builds on the laptop, the white grid sweeps in on 'a million tiny dots'
  shot(a, 'bedroom05', camT(a, (t) => pullC(dolly(bw, t, a, b, [0.85, 1.95, -2.0], [0.66, 1.82, -1.68], [0.0, 0.94, -0.87], [0.0, 0.93, -0.86], 40, true), 1.0), 'ots'), (u, t) => {
    BR.userData.showWall(false); const ty = typing(t), k1 = ty ? Math.abs(Math.sin(t * 11)) : 0, k2 = ty ? Math.abs(Math.sin(t * 11 + 1.6)) : 0;
    const Lk = lpW(BLP.userData.key(0.68, 0.5)).add(V(0.02 * Math.sin(t * 3), 0.012 + 0.045 * k1, 0)), Rk = lpW(BLP.userData.key(0.3, 0.5)).add(V(0.02 * Math.sin(t * 2.6), 0.012 + 0.045 * k2, 0));
    stuSeat(t, [[-9, 'focus'], [T.million2, 'kind'], [T.dots2 + 0.2, 'happy']], { L: ty ? Lk : lpW(BLP.userData.pad).add(V(-0.025, 0.012, 0)), R: Rk, look: 0.1 }); },
    O({ place: 'bedroom05', half: 2.4, focusOn: null, dofType: 'ots', post: (t) => { BLP.userData.set({ sold: 0, build: build2(t), tick: t }); } }));
  // A2b: the wall: he stands beside it; on 'pixels' it snaps in to the 10 x 10 pixels of one block; on 'dollar' he holds up "$1 EACH"
  const P = bw(0.98, 0, -1.56), Y = -0.35, zin = (t) => ease(T.pixels2 - 0.08, T.pixels2 + 0.2, t) * (1 - ease(T.sale2 - 0.1, T.sale2 + 0.35, t));
  const AN = [0.55, 1.15], VZ = viewFor(47.5, 41.5, 2.6, AN[0], AN[1]), view2 = (t) => lerpView([50, 50, 100], VZ, zin(t));
  shot(b, 'bedroom05', camT(b, (t) => pullC(dolly(bw, t, b, z, [0.98, 1.45, 0.85], [0.95, 1.46, 0.6], [0.72, 1.4, -1.7], [0.74, 1.42, -1.7], 40), 1.3, 0.1)), (u, t) => {
    const g = ease(T.pixels2 - 0.3, T.pixels2, t) * (1 - ease(T.sale2 - 0.3, T.sale2, t)), tg = ease(T.dollar2 - 0.35, T.dollar2 - 0.05, t), sw = 0.03 * Math.sin(t * 6);
    const wallPt = wallW(47.5, 41.5, view2(t)), toW = wallPt.clone().sub(P.clone().add(V(0, 1.35, 0))).setLength(0.5).add(P.clone().add(V(0, 1.35, 0)));
    const Rh = P.clone().add(V(0.2, 0.92, 0.06)).lerp(toW, g), tagH = P.clone().add(V(-0.26 + sw * 0.3, 1.38 + 0.02 * Math.sin(t * 4), 0.28));
    const Lh = P.clone().add(V(-0.2, 0.92, 0.08)).lerp(tagH, tg);
    if (tg > 0.02) { put(TAG, Lh.clone().add(V(0.02, -0.03, 0.03)), [0, 0, -0.15 + 0.1 * Math.sin(t * 5)]); faceTo(TAG, cam.position); TAG.rotateZ(-0.12 + 0.08 * Math.sin(t * 5)); TAG.scale.setScalar(Math.max(0.0001, pop(T.dollar2 - 0.2, t, 0.25))); }
    stand(STUDENT, P, Y + 0.3 * g, 'idle', [[-9, 'happy'], [T.pixels2 - 0.2, 'surprised'], [T.pixels2 + 0.25, 'grin'], [T.sale2, 'happy'], [T.dollar2 - 0.1, 'grin']], t, { L: Lh, R: Rh, look: lerp(0.9, 0.5, g), grip: 0.6 }); },
    O({ place: 'bedroom05', half: 3, focusOn: STUDENT, kicks: [[T.pixels2 + 0.02, 1.4]], post: (t) => { WALL.userData.set({ sold: 0, view: view2(t), tick: t }); } }));
  fx(T.dollar2 + 0.05, 'sparkle', () => TAG.getWorldPosition(V(0, 0, 0)).add(V(0.14, 0.05, 0.04)), 0.5);
}

// ================================================================ [3] blocks of a hundred; your own little advert and a link
{ const a = B.a3, b = B.b3, z = B.a4, R0 = G.ads[0];
  // A3a: insert: the laptop screen: the cursor drags out one block; "100 PIXELS = $100" pops on 'hundred'
  const SC = () => lpW(BLP.userData.screen(0.5, 0.5)), SN = () => { const c = SC(), r = lpW(BLP.userData.screen(1, 0.5)).sub(c), up = lpW(BLP.userData.screen(0.5, 0)).sub(c); return r.cross(up).normalize(); };
  const drag = (t) => ease(T.blocks3 - 0.1, T.blocks3 + 0.45, t), V3a = [47.5, 41.8, 7.5];
  shot(a, 'bedroom05', camT(a, (t) => { const c = SC(), n = SN(), k = lin(a, b, t); return { p: c.clone().addScaledVector(n, lerp(0.74, 0.46, ease(a, b, t))).add(V(0.04 * k, 0.005, 0)), l: c.clone().add(V(0, 0.004, 0)), fov: 40 }; }, 'insert'), (u, t) => { },
    O({ place: 'bedroom05', half: 2, focusOn: null, dofType: 'insert', post: (t) => { const d = drag(t), cx = lerp(R0.x + 0.2, R0.x + 1, d) + (2.6 + 0.6 * Math.sin(t * 5)) * (1 - ease(a, T.blocks3 - 0.1, t)), cy = lerp(R0.y + 0.2, R0.y + 1, d) + (2.2 + 0.5 * Math.cos(t * 4)) * (1 - ease(a, T.blocks3 - 0.1, t));
      BLP.userData.set({ sold: 0, view: V3a, tick: t, hl: [R0.x, R0.y, Math.max(0.02, d), Math.max(0.02, d), ease(T.blocks3 - 0.15, T.blocks3, t)], cursor: [cx, cy, taps(t, [T.blocks3 - 0.1], 0.1)], note: ['100 PIXELS = $100', pop(T.hundred3 - 0.05, t, 0.22)] }); } }));
  // A3b: at the wall: the block glows; the rocket advert drops into it on 'own'; the cursor clicks it on 'link'; he touches it, grins at us
  const P = bw(1.02, 0, -1.6), Y = -0.45, AN = [0.62, 1.36], VB = viewFor(R0.x + 0.5, R0.y + 0.5, 9, AN[0], AN[1]), land = T.own3 - 0.05, clk = T.link3 - 0.08;
  shot(b, 'bedroom05', camT(b, (t) => dolly(bw, t, b, z, [1.55, 1.5, 0.55], [1.45, 1.5, 0.32], [0.85, 1.42, -1.7], [0.85, 1.43, -1.7], 40), 1.25, 0.08), (u, t) => {
    const blk = wallW(R0.x + 0.5, R0.y + 0.5, VB), touch = ease(b + 0.15, b + 0.6, t) * (1 - ease(land - 0.3, land, t)) + ease(T.advert3 - 0.1, T.advert3 + 0.25, t) * (1 - ease(clk + 0.25, clk + 0.5, t));
    const sh = P.clone().add(V(0.18, 1.38, 0)), Rt = blk.clone().add(V(0.09, -0.02, 0.07)); Rt.sub(sh).setLength(Math.min(Rt.distanceTo(sh), 0.56)).add(sh);
    stand(STUDENT, P, Y + 0.25 * touch, 'idle', [[-9, 'happy'], [b + 0.5, 'focus'], [land, 'surprised'], [land + 0.3, 'grin'], [clk, 'happy'], [clk + 0.3, 'laugh']], t,
      { R: P.clone().add(V(0.22, 0.92, 0.05)).lerp(Rt, touch), L: P.clone().add(V(-0.2, 0.93, 0.1)), look: lerp(0.9, 0.35, touch), grip: 0.3 });
    const lk = pop(clk + 0.02, t, 0.2); if (lk > 0) { put(LINK, blk.clone().add(V(-0.02, 0.16, 0.1))); faceTo(LINK, cam.position); LINK.userData.pop(lk); } },
    O({ place: 'bedroom05', half: 3, focusOn: STUDENT, post: (t) => { const k = clamp((t - land) / 0.3);
      WALL.userData.set({ sold: k > 0 ? Math.round(100 * Math.min(0.999, k) + (k >= 1 ? 1 : 0)) : 0, view: VB, tick: t, hl: [R0.x, R0.y, 1, 1, 1 - ease(land + 0.2, land + 0.5, t)], cursor: t > land + 0.2 ? [lerp(R0.x + 1.6, R0.x + 0.55, ease(land + 0.2, clk - 0.05, t)), lerp(R0.y + 1.4, R0.y + 0.6, ease(land + 0.2, clk - 0.05, t)), taps(t, [clk], 0.12)] : null }); } }));
  fx(land + 0.04, 'impact', () => wallW(R0.x + 0.5, R0.y + 0.5, VB).add(V(0, 0, 0.05)), 0.46);
  fx(clk + 0.03, 'sparkle', () => wallW(R0.x + 0.6, R0.y + 0.6, VB).add(V(0, 0, 0.06)), 0.5);
}

// ================================================================ [4] friends and family; then the newspapers
{ const a = B.a4, b = B.b4, z = B.a5;
  const MP = kw(KM.chairs[0].x, 0, KM.chairs[0].z), FP = kw(-0.92, 0, -1.6), buy = a + 0.32, turn = (t) => ease(a + 0.5, a + 1.0, t), gland = T.first4 - 0.1;
  const PV = [KLPP.x - 0.051, KLPP.z - 0.003], kit = (t) => { const th = lerp(2.64, 0.62, turn(t)); KLP.position.set(PV[0] + 0.19 * Math.sin(th), KLPP.y, PV[1] + 0.19 * Math.cos(th)); KLP.rotation.y = th; KLP.updateMatrixWorld(true); };   // spun round the top of its lid, which she holds
  const KW = (v) => { KLP.updateMatrixWorld(true); return KLP.localToWorld(v.clone()); };
  // A4a: mum clicks, spins her laptop round to us: her heart block; the friend's guitar block lands; he points, then punches the air
  shot(a, 'kitchen05', camT(a, (t) => pullC(dolly(kw, t, a, b, [0.78, 1.3, 1.45], [0.7, 1.3, 1.22], [0.1, 1.1, -0.42], [0.1, 1.1, -0.42], 40), 1.35, 0.1)), (u, t) => {
    kit(t); const tr = turn(t), lidTop = KW(V(0, 0.27, -0.18)), pad = KW(V(0, 0.034, 0.075)).add(V(0, 0.02 * taps(t, [buy], 0.1), 0)), hold = ease(a + 0.36, a + 0.5, t), ta = ease(a + 1.05, a + 1.35, t);
    const Lh = pad.lerp(lidTop, hold).lerp(MP.clone().add(V(-0.42 + 0.07 * Math.sin(t * 7), 1.2 + 0.07 * Math.sin(t * 9), 0.35)), ta), Rh = MP.clone().add(V(0.24, 0.85, 0.36 + 0.02 * Math.sin(t * 3)));
    sit(MUM, MP, 0, KM.seatY, [[-9, 'focus'], [buy + 0.05, 'happy'], [a + 0.75, 'grin'], [gland + 0.05, 'laugh'], [gland + 0.5, 'grin']], t, { L: Lh, R: Rh, look: lerp(0.3, 0.85, tr), grip: 0.4, seatObj: KI.userData.chairs[0] });
    const sh = FP.clone().add(V(-0.16, 1.42, 0.05)), toS = KW(V(0, 0.15, -0.1)).sub(sh).setLength(0.5).add(sh), pump = ease(gland + 0.02, gland + 0.25, t), pb = 0.12 * Math.sin((t - gland) * 10) * pump;
    const chairTop = kw(KM.chairs[0].x - 0.12, 0.92, KM.chairs[0].z - 0.2);
    stand(FRIEND, FP, 0.25, 'idle', [[-9, 'happy'], [a + 0.8, 'surprised'], [gland, 'laugh'], [gland + 0.45, 'grin']], t, { L: FP.clone().add(V(-0.22, 0.95, 0.08)).lerp(toS, ease(a + 0.75, a + 1.05, t) * (1 - pump)).lerp(FP.clone().add(V(-0.26, 1.78 + pb, 0.1)), pump), R: FP.clone().add(V(0.22, 0.93, 0.06)), look: 0.8, grip: 0.4 }); },
    O({ place: 'kitchen05', half: 2.6, xf: true, focusOn: MUM, post: (t) => { const s = t < buy ? G.cum[0] : t < gland ? Math.round(lerp(G.cum[0], G.cum[1], clamp((t - buy) / 0.3))) : Math.round(lerp(G.cum[1], G.cum[2], clamp((t - gland) / 0.3)));
      KLP.userData.set({ sold: s, view: [47.6, 43.2, 8], tick: t, hl: t > buy ? [G.ads[G.mum].x, G.ads[G.mum].y, 1, 1, 1 - ease(buy + 0.8, buy + 1.1, t)] : null }); } }));
  fx(gland + 0.06, 'sparkle', () => KW(KLP.userData.screen(0.36, 0.62)).add(V(0, 0.02, 0.03)), 0.5);
  // A4b: the print hall: the reporter lifts the fresh front page STUDENT SELLS PIXELS; the press rolls behind her
  const RP = pw(PM.reporter.x, 0, PM.reporter.z);
  shot(b, 'press05', camT(b, (t) => pullC(dolly(pw, t, b, z, [0.98, 1.5, 2.85], [0.72, 1.4, 2.15], [0.6, 1.32, 0.5], [0.6, 1.33, 0.5], 40), 1.2, 0.1)), (u, t) => {
    const up = ease(b, T.newspapers4 - 0.05, t), c = RP.clone().add(V(0.02 + 0.04 * Math.sin(t * 4.5) * up, lerp(0.82, 1.1, up) + 0.03 * Math.sin(t * 7) * up, 0.32));
    put(PAPER, c, [-0.08, 0, 0.03 * Math.sin(t * 5.5) * up]);
    stand(REPORTER, RP, 0.12 * Math.sin(t * 3), 'idle', [[-9, 'happy'], [b + 0.35, 'grin'], [T.found4 - 0.05, 'laugh']], t, { L: PAPER.localToWorld(V(-0.17, 0.26, 0.01)), R: PAPER.localToWorld(V(0.17, 0.26, 0.01)), look: 0.85, grip: 0.75 }); },
    O({ place: 'press05', half: 3, xf: true, focusOn: REPORTER }));
}

// ================================================================ [5] companies piled in; the boss: "Give me a thousand of them, right now!"
{ const a = B.a5, b = B.b5, z = B.a6, BI = G.boss, bossAd = G.ads[BI], land = T.thousand5 + 0.02;
  const sold5 = (t) => t < b ? Math.round(lerp(G.cum[BI - 1] - 260000, G.cum[BI - 1], ease(a, b, t))) : t < land ? G.cum[BI - 1] : t < land + 0.3 ? Math.round(lerp(G.cum[BI - 1] + 1, G.cum[BI], clamp((t - land) / 0.3))) : Math.round(lerp(G.cum[BI], G.cum[BI] + 60000, lin(land + 0.3, z, t)));
  const WK = OM.workers.map(p => ow(p.x, 0, p.z));
  // A5a: a track along the three workers clicking at their desks; the wall screen behind them fills with adverts, one after another
  shot(a, 'office05', camT(a, (t) => { const k = lin(a, b, t); return { p: ow(lerp(-1.35, 1.2, k), 1.75, 0.75), l: ow(lerp(-1.2, 1.05, k), 1.2, -2.0), fov: 44 }; }, 'fs'), (u, t) => {
    WORKERS.forEach((w, i) => { const P = WK[i], kb = ow(OM.workers[i].x, 0.77, -1.26), k1 = Math.abs(Math.sin(t * (14 + i * 2) + i)), k2 = Math.abs(Math.sin(t * (14 + i * 2) + i + 1.7)), cheer = i === 1 ? ease(T.another5 - 0.2, T.another5 + 0.1, t) : 0;
      sit(w, P, 0, OM.seatY, [[-9, 'focus'], [a + 0.3 + 0.25 * i, 'happy'], [a + 0.9 + 0.2 * i, 'grin'], [T.another5, i === 1 ? 'laugh' : 'happy']], t,
        { L: kb.clone().add(V(-0.1, 0.015 + 0.02 * k1 * (1 - cheer), 0)).lerp(P.clone().add(V(-0.25, 1.35, 0.3)), cheer), R: kb.clone().add(V(0.12, 0.015 + 0.02 * k2, 0)), look: 0.5 + 0.3 * (i % 2), grip: 0.3, seatObj: OF.userData.chairs[i] }); }); },
    O({ place: 'office05', half: 4, xf: true, focusOn: WORKERS[1], dofType: 'fs', post: (t) => { const st = { sold: sold5(t), tick: t }; OWALL.userData.set(st); MON.set(st); } }));
  // A5b: the boss at his desk: slam, point at us, slam again; his 1,000-pixel block (the navy tie advert) lands on the wall behind him
  const BP = ow(OM.boss.x, 0, OM.boss.z), s1 = T.Give5 - 0.02, s2 = T.now5 - 0.02, tk = X.talk('boss'), VBo = [bossAd.x + 2.5, bossAd.y + 1, 30];
  const slamK = (t) => { for (const s of [s1, s2]) if (t > s && t < s + 0.3) return (t - s) / 0.3; return 0; };   // papers and the pen pot jump
  shot(b, 'office05', camT(b, (t) => pullC(dolly(ow, t, b, z, [0.12, 1.5, 2.4], [0.06, 1.52, 2.05], [0.0, 1.36, 0.3], [0.0, 1.38, 0.3], 38), 1.45, 0.12)), (u, t) => {
    OF.userData.slam(slamK(t)); BOSS.setTalk(tk); BCH.position.z = BCH0 - 0.14; BCH.updateMatrixWorld(true);   // his chair pushed back a little: the flat figure is deeper than the 3D man
    const dn1 = ease(s1 - 0.22, s1, t) * (1 - ease(s1 + 0.12, s1 + 0.4, t)), pt = ease(T.thousand5 - 0.25, T.thousand5 + 0.05, t) * (1 - ease(T.right5 - 0.15, s2 - 0.05, t)), dn2 = ease(s2 - 0.2, s2, t) * (1 - ease(s2 + 0.15, s2 + 0.45, t));
    const desk = (sd) => BP.clone().add(V(sd * 0.2, 0.86, 0.19)), rest = (sd) => BP.clone().add(V(sd * 0.22, 0.95, 0.12)), point = BP.clone().add(V(-0.12 + 0.02 * Math.sin(t * 9), 1.38, 0.5));
    const Lh = rest(-1).lerp(desk(-1), Math.max(dn1, dn2)).lerp(point, pt), Rh = rest(1).lerp(desk(1), dn2);
    stand(BOSS, BP, 0, 'idle', [[-9, 'angry'], [s1 + 0.1, 'grit'], [T.thousand5 - 0.1, 'angry'], [T.right5 - 0.1, 'grit'], [s2 + 0.15, 'angry']], t, { L: Lh, R: Rh, look: 0.95, grip: 0.1 }); },
    O({ place: 'office05', half: 3, focusOn: BOSS, kicks: [[s1, 1.6], [s2, 1.8]], post: (t) => { const st = { sold: sold5(t), tick: t, view: lerpView([50, 50, 100], VBo, ease(b + 0.1, land - 0.15, t)) }; OWALL.userData.set(st); MON.set({ sold: sold5(t) }); } }));
  fx(s1 + 0.01, 'impact', () => BP.clone().add(V(-0.2, 0.82, 0.22)), 0.55);
  fx(s2 + 0.01, 'impact', () => BP.clone().add(V(0.0, 0.82, 0.24)), 0.6);
}

// ================================================================ [6] so why would anyone pay for a tiny square?
{ const a = B.a6, b = B.b6, z = B.end, P = bw(1.0, 0, -1.58), Y = -0.2, S6 = G.cum[G.last - 1] - 24000;
  const sold6 = (t) => Math.round(lerp(S6 - 60000, S6, lin(a, z, t)));
  // the tiny square: a 1 x 1 advert already sold, near the middle
  const SQI = (() => { let best = 0, bd = 1e9; G.ads.forEach((q, i) => { if (q.w * q.h !== 1 || G.cum[i] > S6 - 60000) return; const d = Math.hypot(q.x - 60, q.y - 38); if (d < bd) { bd = d; best = i; } }); return best; })(), SA = G.ads[SQI];
  // A6a: the wall nearly full: he turns to us and scratches his head
  shot(a, 'bedroom05', camT(a, (t) => pullC(dolly(bw, t, a, b, [0.7, 1.56, 0.25], [0.74, 1.56, 0.05], [0.88, 1.5, -1.6], [0.88, 1.5, -1.6], 38), 1.45, 0.1)), (u, t) => {
    const up = ease(a + 0.05, a + 0.4, t), sc = 0.018 * Math.sin(t * 17) * up, head = P.clone().add(V(0.0, 1.62, 0.02));
    stand(STUDENT, P, Y, 'idle', [[-9, 'kind'], [a + 0.25, 'sceptical'], [a + 0.7, 'worried'], [a + 1.05, 'sceptical']], t, { R: P.clone().add(V(0.2, 0.93, 0.05)).lerp(head.clone().add(V(0.1 + sc, 0.1, -0.02 + sc)), up), L: P.clone().add(V(-0.2, 0.93, 0.08)), look: 0.9, grip: 0.3 }); },
    O({ place: 'bedroom05', half: 3, xf: true, focusOn: STUDENT, post: (t) => WALL.userData.set({ sold: sold6(t), tick: t }) }));
  // A6b: he reaches to one tiny square; the wall snaps in on it on 'tiny', it glows, "?" pops on 'square'; he looks back at us, puzzled
  const AN = [0.62, 1.42], VS = viewFor(SA.x + 0.5, SA.y + 0.5, 12, AN[0], AN[1]), zin = (t) => ease(T.tiny6 - 0.02, T.tiny6 + 0.22, t), view6 = (t) => lerpView([50, 50, 100], VS, zin(t));
  shot(b, 'bedroom05', camT(b, (t) => pullC(dolly(bw, t, b, z, [1.62, 1.5, -0.32], [1.5, 1.5, -0.46], [0.72, 1.44, -1.78], [0.74, 1.44, -1.78], 40), 1.6, 0.08)), (u, t) => {
    const sq = wallW(SA.x + 0.5, SA.y + 0.5, view6(t)), sh = P.clone().add(V(0.18, 1.38, 0)), Rt = sq.clone().add(V(0.05, -0.05, 0.08)); Rt.sub(sh).setLength(Math.min(Rt.distanceTo(sh), 0.56)).add(sh);
    const r = ease(b + 0.05, b + 0.4, t), back = ease(T.square6 + 0.3, T.square6 + 0.75, t), shrug = ease(T.square6 + 0.7, T.square6 + 1.05, t);   // palms up: no idea
    stand(STUDENT, P, Y - 0.35 * r * (1 - back), 'idle', [[-9, 'sceptical'], [T.tiny6 + 0.1, 'surprised'], [T.square6 + 0.1, 'sceptical'], [T.square6 + 0.55, 'worried'], [T.page6 - 0.1, 'sceptical']], t,
      { R: P.clone().add(V(0.2, 0.93, 0.05)).lerp(Rt, r).lerp(P.clone().add(V(0.3, 1.02 + 0.05 * Math.sin(t * 7), 0.22)), shrug), L: P.clone().add(V(-0.2, 0.93, 0.08)).lerp(P.clone().add(V(-0.3, 1.02 + 0.05 * Math.sin(t * 7 + 0.5), 0.22)), shrug), look: lerp(0.25, 0.9, back), grip: 0.2 });
    const q = pop(T.square6 - 0.03, t, 0.22); if (q > 0) { put(QM, sq.clone().add(V(0.12, 0.2 + 0.02 * Math.sin(t * 4), 0.12))); faceTo(QM, cam.position); QM.userData.pop(q); } },
    O({ place: 'bedroom05', half: 3, focusOn: STUDENT, kicks: [[T.tiny6 + 0.02, 1.2]], post: (t) => WALL.userData.set({ sold: sold6(t), view: view6(t), tick: t, hl: [SA.x, SA.y, 1, 1, ease(T.tiny6 + 0.1, T.tiny6 + 0.3, t)] }) }));
  fx(T.square6 + 0.02, 'sparkle', () => wallW(SA.x + 0.5, SA.y + 0.5, VS).add(V(0.02, 0.02, 0.06)), 0.5);
}

// ---------------------------------------------------------------- a stand-in for B's shots until shots_b.js lands: at his desk, the wall full
const stub = (t0, t1) => shot(t0, 'bedroom05', camT(t0, (t) => dolly(bw, t, t0, t1, [0.2, 1.4, 0.9], [0.15, 1.4, 0.6], [0.05, 1.3, -1.5], [0.05, 1.3, -1.5], 40)), (u, t) => {
  stuSeat(t, 'grin', { tap: Math.abs(Math.sin(t * 6)), look: 0.85 }); }, O({ place: 'bedroom05', half: 3, xf: true, focusOn: STUDENT, post: (t) => WALL.userData.set({ sold: G.total, money: 1037100, tick: t }) }));
PA.helpers = { reset, W: Wof, bw, kw, pw, ow, dolly, camT, wt, O, E, loc, walkLin, stand, sit, put, faceTo, pop, fwdOf, rightOf, lin, ex, taps, stuSeat, wallW, viewFor, lerpView, stub };
window.THUMB = PA.thumb;
}
