// Ep 079 shots, beats 0-5 (0 to TB(6) = 26.41 s). Owner: builder A. build(X) pushes this part's shots with X.shot() in time order; every event is
// keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act starts with
// reset() (talk, rotations, props, screens, the signs, the vehicles), so frames do not depend on render order. Every hold has a camera move AND
// people, props or screens moving. Sets and props: prototypes/ricks-look/halfway1999.js (Z). FLAT CAST (World of How is stick figures only,
// george 1 Jan 2027): makeSticky with rich faces (FLATSPEC below), lit by castLight on the page; hand targets are world points (stand / sit aim
// the hands and measure where they land, 077's pattern); walks go through walkLin(), whose step length ends every walk with the feet together.
// [0] A0a FRAME 1: close on THE SIGN PAINTER on his step-ladder, brush on the town sign: WAY of HALFWAY painted out, .COM painted in letter by
//     letter (action from frame 1).  A0b ('for') THE THUMBNAIL: his big grinning face beside the fresh HALF.COM (held still ~2.9-3.55 s), then
//     the camera pulls back to the whole sign in the valley; on 'paid' a fat cheque slides into frame.
// [1] (1999) A1a (crossfade) the start-up office: the FOUNDER types, spins his chair round to us on 'brand', shakes the tiny AD BUDGET jar.
//     A1b ('Half') at the whiteboard he writes GET FAMOUS FAST!, underlines it on 'fast' and turns to us.
// [2] A2a ('Its') at the wall map his finger slides west across the USA; the pin drops on 'Oregon', HALFWAY, OREGON pops.  A2b ('Halfway',
//     crossfade) the valley: cows grazing, the pickup on the road, the old HALFWAY sign; POP. counts up to 337.
// [3] A3 (crossfade) the town hall meeting: he walks to the front past the benches; snap zoom on 'Become': arms wide, "Become America's first
//     dot com city!" (mouth 'boss').
// [4] A4a ('The') reverse angle: the townsfolk vote, hands up, YES!  A4b ('over') on the stage he hands the mayor the $100,000 cheque.
//     A4c ('and', crossfade) the little school: the delivery man carries a computer crate to the stack, kids cheer on the porch, x20.
// [5] A5a (crossfade) the road into town: two townsfolk lift the NEW sign HALF.COM / AMERICA'S FIRST DOT COM CITY onto its posts.
//     A5b ('Well') the FARMER on his tractor beside it, looks up at it, then to us: "Well, I never. We're a website now!" (mouth 'farmer').
// Registered EARLY on X.P079 for shots_b.js: { Z (module), sets { VAL, OFF, HALL }, names { valley, office, hall }, cast { PAINTER, FOUNDER,
//   FARMER, MAYOR, DELIVERY, FOLK [8], KIDS [3], all }, props { LADDER, BRUSH, POT, CHEQUE, CRATE, CRATES [20], MARKER, COUNT (popCard),
//   SIGN (the old sign, in the valley), NEW (the new sign) }, helpers { reset, W, vw, ow, hw, dolly, camT, wt, O, E, loc, walkLin, walker,
//   stand, sit, put, faceTo, hand, pop, fwdOf, rightOf, lin, painterOnLadder, brushOn, stub }, T (times), bounds (shot bounds) }
import * as Z from '../../prototypes/ricks-look/halfway1999.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P079 = X.P079 || {}); PA.Z = Z;
Object.assign(X.LOOK, Z.looks(THREE)); X.makeEnv();
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 38, e = false) => { let k = lin(ta, tb, t); if (e) k = k * k * (3 - 2 * k); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
// a camera path through keys [[t, p, l, fov], ...] with smootherstep between keys (holds = two keys with the same framing a little apart)
const path = (W, keys) => (t) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [ta, pa, la, fa = 40] = keys[i], [tb, pb, lb, fb = fa] = keys[i + 1], k0 = lin(ta, tb, t), k = k0 * k0 * k0 * (k0 * (k0 * 6 - 15) + 10);
  return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov: lerp(fa, fb, k) }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0));
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const fwdOf = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), rightOf = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // rightOf: the person's RIGHT hand side
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };

// ---------------------------------------------------------------- sets (registered first, so B can build on them)
const VAL = X.SETS.valley79 || X.addSet('valley79', await Z.valley(THREE, X.A));
const OFF = X.SETS.office79 || X.addSet('office79', await Z.office(THREE, X.A));
const HALL = X.SETS.hall79 || X.addSet('hall79', await Z.hall(THREE, X.A));
const Wof = (G) => (x, y, z) => wp(G, V(x, y, z));
const vw = Wof(VAL), ow = Wof(OFF), hw = Wof(HALL);
const VM = VAL.userData.marks, OM = OFF.userData.marks, HM = HALL.userData.marks;
const SIGN = VAL.userData.sign, NEW = VAL.userData.newSign, PICKUP = VAL.userData.pickup, TRACTOR = VAL.userData.tractor;
PA.sets = { VAL, OFF, HALL, ROAD: VAL, SIGN: VAL }; PA.envs = { sign: 'valley', valley: 'valley', office: 'office', hall: 'hall' }; PA.names = { valley: 'valley79', office: 'office79', hall: 'hall79' };

// ---------------------------------------------------------------- cast (flat stick figures, rich faces, modern clothes; invented people, no likenesses)
const FLATSPEC = {
  // THE SIGN PAINTER (the hook and the thumbnail): white tee under blue work dungarees; ginger hair, stubble
  painter: () => ({ seed: 791, hat: 'none', hair: '#a8582a', hairStyle: 'side', brows: 'bushy', browC: '#7a3a1a', stubble: true, wide: 1.04, costume: { base: '#f4f2ea', apron: '#3a6ab8', patch: '#f2c230', seed: 791 }, sleeve: '#f4f2ea', legC: '#3a6ab8', shoe: '#2a1e1a' }),
  // THE FOUNDER: 20s start-up kid in a bright windbreaker, jeans, white trainers
  founder: () => ({ seed: 792, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', wide: 0.98, costume: { base: '#2f7fe8', collar: '#f4f2ea', patch: '#ffd23a', seed: 792 }, sleeve: '#2f7fe8', legC: '#3c5478', shoe: '#f0f0ea' }),
  // THE FARMER: straw hat, red check shirt, denim bib, grey moustache
  farmer: () => ({ seed: 793, hat: 'straw', hatC: '#c89a50', hair: '#b8b4ac', hairStyle: 'side', brows: 'bushy', browC: '#8a8680', tache: true, tacheC: '#9a968e', wide: 1.1, costume: { base: '#c84a3a', vstripes: '#a83a2c', apron: '#3c5478', seed: 793 }, sleeve: '#c84a3a', legC: '#3c5478', shoe: '#4a3020' }),
  // THE MAYOR: navy blazer, white blouse, red scarf, auburn bob, glasses
  mayor: () => ({ seed: 794, hat: 'none', hair: '#a8582a', hairStyle: 'bob', brows: 'thick', glasses: true, wide: 0.96, costume: { base: '#f4f2ea', coat: '#22345c', lapels: '#182646', neckerchief: '#c8302e', buttons: '#d8c07a', seed: 794 }, sleeve: '#22345c', legC: '#22283a', shoe: '#1a1416' }),
  // the delivery man: brown uniform shirt and cap
  delivery: () => ({ seed: 795, hat: 'flatcap', hatC: '#5a3e24', hair: '#1a1214', hairStyle: 'side', brows: 'thick', wide: 1.06, costume: { base: '#7a5632', patch: '#e8b43a', belt: '#2a1e14', buckle: '#c8b070', trousers: '#5a3e24', seed: 795 }, sleeve: '#7a5632', legC: '#5a3e24', shoe: '#2a1e16' }),
  folk: (i) => [['#e86a8a', '#3a4a6a', 'none', '#3a2416', 'bob', 0.94], ['#3ab0a0', '#2a2a34', 'none', '#1a1214', 'side', 1.02], ['#f2c230', '#3a3a48', 'none', '#2a1a12', 'bun', 0.94],
    ['#5a6e3a', '#3a3440', 'flatcap', '#7a4a2c', 'side', 1.06], ['#b8502a', '#2a2a30', 'none', '#d8b070', 'bob', 0.96], ['#3a7ad8', '#3a3a48', 'beanie', '#6a4028', 'side', 1.04],
    ['#7a3a6a', '#2c2c34', 'none', '#1a1214', 'bowl', 1.0], ['#6a6e78', '#2a2a30', 'none', '#8a8a88', 'side', 1.08]].map(([b, l, h, hair, hs, w], k) =>
    ({ seed: 800 + k * 3, hat: h, hatC: ['#2a6a8a', '#d8322e', '#4a3a2a'][k % 3], hair, hairStyle: hs, brows: 'thick', wide: w, glasses: k === 6, stubble: k === 3, tache: k === 7, tacheC: '#7a7470', costume: { base: b, seed: 800 + k }, sleeve: b, legC: l, shoe: ['#f2f2ec', '#2a1e1a'][k % 2] }))[i % 8],
  kid: (i) => [{ seed: 820, hat: 'none', hair: '#3a2416', hairStyle: 'bowl', brows: 'thick', wide: 0.9, costume: { base: '#e8392e', patch: '#ffd23a', seed: 820 }, sleeve: '#e8392e', legC: '#3c5478', shoe: '#f0f0ea' },
    { seed: 821, hat: 'none', hair: '#d8b070', hairStyle: 'bun', brows: 'thick', wide: 0.9, costume: { base: '#8a4ad8', collar: '#f4f2ea', seed: 821 }, sleeve: '#8a4ad8', legC: '#2a2a34', shoe: '#f0f0ea' },
    { seed: 822, hat: 'beanie', hatC: '#2a8a5a', hair: '#1a1214', hairStyle: 'side', brows: 'thick', wide: 0.9, costume: { base: '#2ab0c8', patch: '#f4f2ea', seed: 822 }, sleeve: '#2ab0c8', legC: '#3a3a48', shoe: '#2a1e1a' }][i % 3] };
const flat = (role, i = 0, o = {}) => { const c = X.addCast(X.makeSticky(THREE, { bean: true, rich: X.RICH, ...FLATSPEC[role](i), ...o })); c.role = role; c.qaName = role + (i ? i : ''); c.miss = 0; c.reachMiss = () => c.miss;
  if (role === 'kid') c.root.scale.setScalar(0.72); c.pose('idle'); return c; };
PA.flat = flat; PA.FLATSPEC = FLATSPEC;
const mkp = (role, o = {}) => flat(role, o.i || 0);
const PAINTER = mkp('painter'), FOUNDER = mkp('founder'), FARMER = mkp('farmer'), MAYOR = mkp('mayor'), DELIVERY = mkp('delivery');
const FOLK = [0, 1, 2, 3, 4, 5, 6, 7].map(i => mkp('folk', { i })), KIDS = [0, 1, 2].map(i => mkp('kid', { i }));
const ALL = [PAINTER, FOUNDER, FARMER, MAYOR, DELIVERY, ...FOLK, ...KIDS];
PA.cast = { PAINTER, FOUNDER, FARMER, MAYOR, DELIVERY, FOLK, KIDS, all: ALL };

// ---------------------------------------------------------------- props
const P_ = (o) => X.addProp(o);
const LADDER = P_(Z.stepLadder(THREE)), BRUSH = P_(Z.brush(THREE)), POT = P_(Z.paintPot(THREE)), CHEQUE = P_(Z.cheque(THREE, { amount: '$100,000' }));
const CRATE = P_(Z.crate(THREE)), CRATES = [...Array(20)].map(() => P_(Z.crate(THREE))), MARKER = P_((() => { const g = new THREE.Group(); g.name = 'marker'; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.12, 12), X.std('#1a1a22', { roughness: 0.5 })); b.position.y = 0.07; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.009, 0.016, 12), X.std('#d8261c', { roughness: 0.4 })); c.position.y = 0.006; g.add(b, c); g.traverse(o => { o.castShadow = true; o.userData.noCheck = true; }); return g; })());
const COUNT = P_(Z.popCard(THREE, 'POP. 337', { w: 900, h: 220, px: 120, size: 0.5 })), LABEL = P_(Z.popCard(THREE, 'HALFWAY, OREGON', { w: 1100, h: 220, px: 110, size: 0.09 }));
const MYPROPS = [LADDER, BRUSH, POT, CHEQUE, CRATE, ...CRATES, MARKER, COUNT, LABEL];
X.INSIDE = X.INSIDE || [];
PA.props = { LADDER, BRUSH, POT, CHEQUE, CRATE, CRATES, MARKER, COUNT, LABEL, SIGN, NEW, PICKUP, TRACTOR };
const CRTS = OFF.userData.crts, BOARD = OFF.userData.board, MAP = OFF.userData.map, JAR = OFF.userData.jar, CHAIR = OFF.userData.chairObj, GAVEL = HALL.userData.gavel;
const rest = (o) => { if (!o) return null; const r = { p: o.position.clone(), q: o.quaternion.clone() }; return () => { o.position.copy(r.p); o.quaternion.copy(r.q); o.updateMatrixWorld(true); }; };
const RESTS = [PICKUP, TRACTOR, CHAIR, JAR, GAVEL, NEW.userData.board].map(rest).filter(Boolean);

// every act starts from a clean state: no talk, no leftover rotations, props at rest, screens, signs and vehicles reset (all cast, B's too)
const reset = () => { for (const c of X.CAST) { if (c.setTalk) c.setTalk(null); c.turn = null; if (c.head) c.head.rotation.set(0, 0, 0); if (c.body) c.body.rotation.set(0, 0, 0); c.seat = null; c.miss = 0; }
  FARMER.touch = undefined; if (FARMER.wornHat) FARMER.wornHat.rotation.x = 0;
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  RESTS.forEach(f => f()); SIGN.userData.set({ cover: 1, com: 1 }); NEW.userData.set({}); NEW.visible = true; CRTS.forEach(c => c.userData.set({})); BOARD.userData.set({ k: 0 }); MAP.userData.set({}); JAR.userData.set({}); CHEQUE.userData.set({});
  COUNT.userData.pop(1); LABEL.userData.pop(1); COUNT.visible = false; LABEL.visible = false; };
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
// walks: the sticky's feet are planted by distance; the step length is fitted so every walk ends with the feet together (no pop into the stand).
// o.L / o.R: world hand targets, or functions (c) -> world point read after the walk pose (a crate carried in front of the chest)
const ilin = (f) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(f, 1e-4, 1 - 1e-4)) / 3);
const walkLin = (c, A_, B_, f, vel, ry, ex, t, o = {}) => { const D = A_.distanceTo(B_), step = D / Math.max(1, Math.round(D / (o.run ? 0.75 : 0.5))), q = { step, still: true, run: !!o.run };
  c.walkTo(cam, A_, B_, ilin(f), 0, 1, ry, 'idle', E(ex), t, q);
  if (o.L || o.R || o.adj) { const d = B_.clone().sub(A_), yaw = Math.atan2(d.x, d.z), dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y)), Lw = typeof o.L === 'function' ? o.L(c) : o.L, Rw = typeof o.R === 'function' ? o.R(c) : o.R;
    aimHands(c, o.run ? 'run' : 'walk', t, { ...q, dir, dist: clamp(f, 1e-4, 1 - 1e-4) * D }, Lw, Rw, o.adj); } };
const walker = (c, t, ta, tb, A_, B_, vel, ex, o) => { const f = lin(ta, tb, t), dd = B_.clone().sub(A_); walkLin(c, A_, B_, f, vel, Math.atan2(dd.x, dd.z), ex, t, o); };
// hands on world points: the sticky's hand targets are written for an older, wider body (076's inv() maps a world point onto them); three
// more passes measure where each hand landed and correct the target, so a grip lands on its prop. L: the sticky's 'l' hand = the person's
// own RIGHT hand (at their -x); R: their LEFT. o.adj(c) runs after every pose (head nods, tilts, leans). c.miss: the worst hand miss (m).
const inv = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x), x = ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, y = p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13; return [x, y, p.z / 0.55]; };
const slope = (y) => (y > 0.9 && y < 1.4 ? 0.7 : 1);
const aimHands = (c, ps, t, q, L, R, adj) => { if (adj) { adj(c); c.root.updateMatrixWorld(true); } if (!L && !R) return c;
  let gl = L && inv(c, L), gr = R && inv(c, R);
  const fix = (g, W, s) => { const h = c.body.worldToLocal(c.handWorld(s)), w = c.body.worldToLocal(W.clone()); return [g[0] + (w.x - h.x) / (Math.abs(g[0]) < 0.2 ? 1.045 : 0.8), g[1] + (w.y - h.y) / slope(g[1]), g[2] + (w.z - h.z) / 0.55]; };
  for (let it = 0; it < 4; it++) { if (gl) q.hl = gl; if (gr) q.hr = gr; c.pose(ps, t, q); if (adj) adj(c); c.root.updateMatrixWorld(true); if (it === 3) break; if (gl) gl = fix(gl, L, 'l'); if (gr) gr = fix(gr, R, 'r'); }
  c.miss = Math.max(c.miss || 0, L ? c.handWorld('l').distanceTo(L) : 0, R ? c.handWorld('r').distanceTo(R) : 0); return c; };
// a person standing at p facing yaw (turned o.k2cam of the way to the lens, 0.8 as every flat figure) with world hand targets L / R
const stand = (c, p, yaw, pose, ex, t, o = {}) => { const q = { still: true, k2cam: o.k2cam ?? 0.8, ...(o.q || {}) }; if (o.turn !== undefined) c.turn = o.turn;
  c.place(cam, p, yaw, pose, E(ex), t, q); return aimHands(c, pose, t, q, o.L, o.R, o.adj); };
// sitting: hips on a seat of height `seat` above p, feet over its front edge (o.edge: hips to the edge); seated people turn less to the lens (0.35)
const sit = (c, p, yaw, seat, ex, t, o = {}) => { const q = { seat, still: true, k2cam: o.k2cam ?? 0.35, ...(o.edge !== undefined ? { edge: o.edge } : {}), ...(o.q || {}) }; if (o.turn !== undefined) c.turn = o.turn;
  c.place(cam, p, yaw, 'sit', E(ex), t, q); aimHands(c, 'sit', t, q, o.L, o.R, o.adj);
  if (o.seatObj) { c.seat = o.seatObj; X.SEAT.set(c, o.seatObj); } return c; };
// flat heads are about twice the size of the 3D ones: close framings pull back along the same move (k) and lift (dy), dx slides the lens sideways
const pullC = (c, k = 1, dy = 0, dx = 0) => { c.p.sub(c.l).multiplyScalar(k).add(c.l); c.p.y += dy; c.l.y += dy; c.p.x += dx; return c; };
const pp = (fn, k, dy, dx, dfov = 0) => (t) => { const c = pullC(fn(t), k, dy, dx); if (dfov) c.fov = (c.fov ?? 40) + dfov; return c; };
const faceTo = (o, p) => { o.lookAt(p); o.updateMatrixWorld(true); return o; };
const shoulder = (c, p, yaw, side = 'R') => p.clone().add(V(0, 1.42, 0)).addScaledVector(rightOf(yaw), side === 'R' ? 0.18 : -0.18);   // 'R' = the person's right

// ---------------------------------------------------------------- key times and shot bounds (cut on words, every shot >= 1.2 s)
const T = { for0: wt(0, 'for', 0.48), year0: wt(0, 'year', 0.6), And0: wt(0, 'And', 0.72), paid0: wt(0, 'paid', 0.86),
  b1: TB(1), brand1: wt(1, 'brand', 0.25), Half1: wt(1, 'Half', 0.48), famous1: wt(1, 'famous', 0.77), fast1: wt(1, 'fast', 0.88),
  b2: TB(2), tiny2: wt(2, 'tiny', 0.17), Oregon2: wt(2, 'Oregon', 0.4), Halfway2: wt(2, 'Halfway', 0.53), fewer2: wt(2, 'fewer', 0.72), four2: wt(2, 'four', 0.8), people2: wt(2, 'people', 0.9),
  b3: TB(3), offer3: wt(3, 'offer', 0.25), Become3: wt(3, 'Become', 0.35), first3: wt(3, 'first', 0.6), city3: wt(3, 'city', 0.85),
  b4: TB(4), yes4: wt(4, 'yes', 0.12), over4: wt(4, 'over', 0.3), dollars4: wt(4, 'dollars', 0.54), and4: wt(4, 'and', 0.64), twenty4: wt(4, 'twenty', 0.68), school4: wt(4, 'school', 0.93),
  b5: TB(5), up5: wt(5, 'up', 0.15), town5: wt(5, 'town', 0.3), Well5: wt(5, 'Well', 0.41), never5: wt(5, 'never', 0.58), website5: wt(5, 'website', 0.78), now5: wt(5, 'now', 0.88), b6: TB(6) };
const B = { a0: 0, b0: T.for0 - 0.06, a1: T.b1 - 0.02, b1: T.Half1 - 0.072, a2: T.b2 - 0.04, b2: T.Halfway2 - 0.06, a3: T.b3 - 0.04, a4: T.b4 - 0.04, b4: T.over4 - 0.06, c4: T.and4 - 0.06,
  a5: T.b5 - 0.04, b5: T.Well5 - 0.1, end: T.b6 - 0.04 };
PA.T = T; PA.bounds = B;

// ================================================================ the painter on his ladder at the old sign (A0a, A0b; B10 can reuse it)
const SG = (x, y, z) => SIGN.localToWorld(V(x, y, z));   // sign-local -> world
const LADP = SG(0.98, 0, 0.44), LADY = -0.62;
const ladder = () => put(LADDER, LADP, [0, LADY, 0]);
// the brush on a point of the board (world), handle leaning back toward the painter's right shoulder; returns the grip point
const brushOn = (tip, sh, t, dab = 0) => { const n = V(0, 0, 1).transformDirection(SIGN.matrixWorld), axis = sh.clone().sub(tip).normalize().add(n.clone().multiplyScalar(0.35)).add(V(0, 0.55, 0)).normalize();
  put(BRUSH, tip.clone().addScaledVector(n, 0.004 + dab)); BRUSH.quaternion.setFromUnitVectors(V(0, 1, 0), axis); BRUSH.updateMatrixWorld(true); return BRUSH.localToWorld(BRUSH.userData.grip.clone()); };
// the painter standing on the platform; st = the sign state the brush works on (null: brush held up by his shoulder); potUp: the tin in his left hand
const painterOnLadder = (t, st, ex, o = {}) => { ladder(); const P = LADP.clone().add(V(0, LADDER.userData.top, 0)), yaw = o.yaw ?? LADY, sh = shoulder(PAINTER, P, yaw, 'R');
  let grip; if (st) grip = brushOn(SG(...SIGN.userData.tip(st).toArray()), sh, t, o.dab || 0);
  else { const hp = o.brushAt || P.clone().add(V(0, 1.55, 0)).addScaledVector(rightOf(yaw), 0.3).addScaledVector(fwdOf(yaw), 0.22); put(BRUSH, hp); BRUSH.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.15, 1, 0.2).normalize()); BRUSH.rotateY(o.spin || 0); BRUSH.updateMatrixWorld(true); grip = BRUSH.localToWorld(BRUSH.userData.grip.clone()); }
  const potG = o.potAt || P.clone().add(V(0, 0.92 + 0.02 * Math.sin(t * 2.1), 0)).addScaledVector(rightOf(yaw), -0.26).addScaledVector(fwdOf(yaw), 0.1);
  put(POT, potG.clone().sub(POT.userData.grip), [0, yaw + 0.4, 0]);
  stand(PAINTER, P, yaw, 'idle', ex, t, { L: grip, R: potG, look: o.look ?? 0.85, grip: 0.75 }); return { P, yaw }; };
const coverK = (t) => 0.14 + 0.86 * ease(0, 0.82, t), comK = (t) => lin(0.9, 2.05, t);

// ================================================================ [0] the hook
{ const a = B.a0, b = B.b0, z = B.a1;
  // A0a: frame 1, ONE person: the painter on his ladder, brush on the sign, WAY painted out and .COM painted in; a glance to us, then the grin
  shot(a, 'valley', camT(a, path(vw, [[a - 0.3, [0.0, 1.8, 5.2], [4.6, 2.0, 0.2], 40], [1.7, [1.75, 2.0, 3.9], [4.98, 2.1, 0.3], 40], [b + 0.3, [2.5, 2.25, 3.3], [5.22, 2.25, 0.36], 40]]), 'ws'), (u, t) => {
    const st = { cover: coverK(t), com: comK(t), wet: 1, t }; SIGN.userData.set(st);
    painterOnLadder(t, st, [[-9, 'focus'], [1.0, 'happy'], [2.0, 'grin']], { look: 0.45 + 0.4 * ease(1.7, 2.1, t), yaw: LADY - 0.18 * comK(t) }); },
    O({ place: 'valley79', half: 4, focusOn: PAINTER, dofType: 'ws' }));
  fx(2.08, 'sparkle', () => SG(0.6, 2.05, 0.08), 0.55);
  // A0b: THE THUMBNAIL: his big grinning face beside the fresh HALF.COM, brush raised (still ~2.9-3.55); then the pull-back to the whole sign in
  // the valley, and on 'paid' the fat cheque slides in from the right
  const hold0 = b + 0.7, hold1 = hold0 + 0.42;
  shot(b, 'valley', camT(b, path(vw, [[b, [2.7, 2.35, 3.3], [5.22, 2.28, 0.36], 42], [hold0, [1.75, 2.5, 1.95], [4.85, 2.38, 0.25], 44], [hold1, [1.74, 2.5, 1.94], [4.85, 2.38, 0.25], 44], [z + 0.5, [1.5, 2.0, 6.6], [4.6, 2.05, 0], 42]]), 'cu'), (u, t) => {
    SIGN.userData.set({ cover: 1, com: 1, wet: 1 - 0.4 * lin(b, z, t) });
    const up = ease(b - 0.05, b + 0.4, t), bob = 0.012 * Math.sin(t * 5) * (1 - lin(hold0 - 0.1, hold0, t) + lin(hold1, hold1 + 0.1, t));
    const P = LADP.clone().add(V(0, LADDER.userData.top, 0)), yaw = LADY - 0.38 * ease(b - 0.1, b + 0.35, t);
    const from = SG(...SIGN.userData.tip({ cover: 1, com: 1, t: 2.2 }).toArray()), to = P.clone().add(V(0, 1.42 + bob, 0)).addScaledVector(rightOf(yaw), 0.4).addScaledVector(fwdOf(yaw), 0.2);
    const ch = ease(T.paid0 - 0.2, T.paid0 + 0.25, t);
    painterOnLadder(t, null, [[-9, 'grin'], [hold1 + 0.1, 'laugh'], [T.paid0 + 0.05, 'surprised']], { yaw, brushAt: from.lerp(to, up), look: 0.95 - 0.3 * ch });
    const CQ = SG(0.15 + 1.4 * (1 - ease(T.paid0 - 0.08, T.paid0 + 0.28, t)), 1.2, 0.75); put(CHEQUE, CQ, [0, -0.15, 0.06 * Math.sin(t * 3)]); CHEQUE.visible = t > T.paid0 - 0.1; CHEQUE.userData.set({ flap: 1, t }); },
    O({ place: 'valley79', half: 4, focusOn: PAINTER, dofSeq: [[hold1 + 0.4, 'ws']] }));
  fx(T.paid0 + 0.32, 'sparkle', () => SG(0.15, 1.35, 0.8), 0.6);
}

// ================================================================ [1] 1999: the start-up office
{ const a = B.a1, b = B.b1, z = B.a2;
  // A1a: over his shoulder at the screen (HALF.COM, COMING SOON); he grabs the tiny AD BUDGET jar, spins his chair round to us on 'brand' and shakes it
  const CP = ow(OM.chair.x, 0, OM.chair.z), spin = (t) => ease(T.brand1 - 0.3, T.brand1 + 0.2, t), KB = ow(0.5, 0.79, -1.27), KB2 = ow(0.84, 0.79, -1.25), JR = ow(OM.jar.x, OM.jar.y, OM.jar.z);
  const grab = (t) => ease(T.brand1 - 0.9, T.brand1 - 0.58, t), JOFF = V(0, -0.055, 0);
  shot(a, 'office', camT(a, pp(path(ow, [[a, [1.55, 1.62, 0.4], [0.6, 1.0, -1.5], 40], [T.brand1 - 0.3, [1.55, 1.6, 0.3], [0.75, 1.0, -1.5], 40], [T.brand1 + 0.3, [1.0, 1.35, 0.62], [0.92, 1.05, -1.0], 40], [b, [0.98, 1.33, 0.5], [0.92, 1.05, -1.0], 40]]), 1.3, 0.45, -0.6)), (u, t) => {
    const k = spin(t), yaw = PI + PI * k, g_ = grab(t), typ = (s) => 0.012 * Math.abs(Math.sin(t * (17 + s * 3)));
    CHAIR.rotation.y = yaw - PI; CHAIR.updateMatrixWorld(true); CRTS[0].userData.set({ mode: 'site', t, k: lin(a, b, t) }); CRTS[1].userData.set({ mode: 'code' });
    const chest = CP.clone().add(V(0, 0.98, 0)).addScaledVector(fwdOf(yaw), 0.32).addScaledVector(rightOf(yaw), 0.1), shake = ease(T.brand1 + 0.15, T.brand1 + 0.4, t), jh = chest.clone().add(V(0.02 * Math.sin(t * 23) * shake, 0.2 * shake + 0.03 * Math.sin(t * 21) * shake, 0));
    const atJar = JR.clone().sub(JOFF), L_ = g_ < 1 ? KB2.clone().add(V(0, typ(1), 0)).lerp(atJar, g_) : atJar.clone().lerp(jh, ease(T.brand1 - 0.55, T.brand1 - 0.3, t));
    const R_ = KB.clone().add(V(0, typ(0) * (1 - k), 0)).lerp(CP.clone().add(V(0, 0.7, 0)).addScaledVector(fwdOf(yaw), 0.3).addScaledVector(rightOf(yaw), -0.16), ease(T.brand1 - 0.35, T.brand1 + 0.1, t));
    if (g_ >= 1) { put(JAR, L_.clone().add(JOFF)); JAR.userData.set({ rattle: shake, t }); }
    sit(FOUNDER, CP, yaw, 0.58, [[-9, 'focus'], [T.brand1 - 0.6, 'happy'], [T.brand1 + 0.2, 'grin'], [T.Half1 - 0.45, 'laugh']], t, { L: L_, R: R_, look: k < 0.5 ? 0.15 : 0.9, grip: 0.6, seatObj: CHAIR }); },
    O({ place: 'office79', half: 3, xf: true, focusOn: FOUNDER }));
  // A1b: at the whiteboard (seen from its left end): GET FAMOUS FAST! in marker with his left hand, the red underline on 'fast'; he turns to us grinning
  const BP = ow(-1.0, 0, -2.45), BY = -2.6, wk = (t) => ease(b + 0.05, T.fast1 - 0.08, t), ln = (t) => ease(T.fast1, T.fast1 + 0.3, t), turn = (t) => ease(T.fast1 + 0.28, T.fast1 + 0.6, t);
  shot(b, 'office', camT(b, pp(path(ow, [[b, [-2.9, 1.62, -1.1], [-1.05, 1.5, -2.8], 44], [z, [-2.8, 1.6, -0.95], [-1.03, 1.5, -2.8], 44]]), 1.25, 0.1, -0.5)), (u, t) => {
    const st = { k: wk(t), line: ln(t) }; BOARD.userData.set(st); const k2 = turn(t), yaw = BY + 1.6 * k2;
    const tip = BOARD.localToWorld(BOARD.userData.pen(st)), away = BP.clone().add(V(0, 1.45, 0)).addScaledVector(rightOf(yaw), -0.3).addScaledVector(fwdOf(yaw), 0.3), pt = tip.lerp(away, k2);
    put(MARKER, pt.clone().add(V(0, 0, 0.004))); MARKER.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.5, -0.2, 1).normalize()); MARKER.updateMatrixWorld(true);
    stand(FOUNDER, BP, yaw, 'idle', [[-9, 'focus'], [T.famous1, 'happy'], [T.fast1 + 0.3, 'grin']], t, { R: MARKER.localToWorld(V(0, 0.075, 0)), L: BP.clone().add(V(0, 0.95, 0)).addScaledVector(rightOf(yaw), 0.24).addScaledVector(fwdOf(yaw), 0.05 + 0.1 * k2), look: 0.6 + 0.35 * k2, grip: 0.7, k2cam: lerp(0.5, 0.8, k2) }); },
    O({ place: 'office79', half: 3, focusOn: FOUNDER, expMul: 0.72 }));   // expMul: the pale whiteboard wall read washed out (check_bright)
}

// ================================================================ [2] he finds Halfway: the map, then the valley
{ const a = B.a2, b = B.b2, z = B.a3;
  // A2a: at the map: his finger slides west from the middle of the USA; the pin drops on 'Oregon', HALFWAY, OREGON pops beside it
  const MP = ow(3.45, 0, -0.5), MY = -2.21, fing = (t) => ease(a + 0.15, T.Oregon2 - 0.05, t);
  shot(a, 'office', camT(a, path(ow, [[a - 0.5, [0.15, 1.66, -2.6], [3.45, 1.45, -0.8], 50], [b, [1.1, 1.58, -2.3], [3.57, 1.45, -0.82], 44]])), (u, t) => {
    const pin = ease(T.Oregon2 - 0.05, T.Oregon2 + 0.12, t); MAP.userData.set({ pin, glow: pin, label: 0 });
    const lon = lerp(-97, -117.11, fing(t)), lat = lerp(39, 44.88, fing(t)), fp = MAP.localToWorld(MAP.userData.pt(lon, lat).add(V(0, 0, 0.01))), tap = pin > 0 ? 0 : 0.01 * Math.sin(t * 14);
    const away = ease(T.Oregon2 + 0.1, T.Oregon2 + 0.4, t), L_ = fp.clone().add(V(0, tap, 0)).lerp(MP.clone().add(V(0, 1.3, 0)).addScaledVector(rightOf(MY), 0.3).addScaledVector(fwdOf(MY), 0.25), away);
    stand(FOUNDER, MP, MY - 0.15 * away, 'idle', [[-9, 'focus'], [T.Oregon2 - 0.05, 'surprised'], [T.Oregon2 + 0.35, 'grin']], t, { L: L_, R: MP.clone().add(V(0, 0.95, 0)).addScaledVector(rightOf(MY), -0.25), look: 0.35 + 0.55 * away, grip: 0.7, k2cam: 0.6 });
    put(LABEL, MAP.localToWorld(MAP.userData.halfway.clone().add(V(0.3, 0.15, 0.03)))); faceTo(LABEL, cam.position); LABEL.userData.pop(pop(T.Oregon2 + 0.05, t, 0.2)); },
    O({ place: 'office79', half: 3, focusOn: FOUNDER }));
  fx(T.Oregon2 + 0.04, 'impact', () => MAP.localToWorld(MAP.userData.halfway.clone().add(V(0, 0.03, 0.03))), 0.5);
  // A2b: the valley from above the pasture, craning down: cows grazing, the pickup driving in, the old sign; POP. counts up to 337
  const pick = (t) => lerp(-60, 8, lin(b - 0.5, z + 0.5, t));
  shot(b, 'valley', camT(b, path(vw, [[b - 0.6, [-9.2, 8.4, 15], [-4, 3.1, -30], 44], [z + 0.8, [-8.0, 2.9, 8.6], [-4, 2.3, -30], 44]]), 'ws'), (u, t) => {
    SIGN.userData.set({ cover: 0, com: 0 }); NEW.visible = false; PICKUP.position.z = pick(t); PICKUP.position.x = 1.6; PICKUP.rotation.y = -PI / 2; PICKUP.updateMatrixWorld(true);
    const n = Math.round(337 * ease(T.fewer2 - 0.2, T.people2 + 0.05, t)); put(COUNT, vw(-6.5, 5.2, -6)); faceTo(COUNT, cam.position); COUNT.userData.pop(pop(T.fewer2 - 0.25, t, 0.2)); COUNT.userData.set(`POP. *${n}*`);
    walker(FOLK[5], t, b - 1, z + 2, vw(-3.9, 0, -6), vw(-3.9, 0, 4), 1.2, 'happy'); }, O({ place: 'valley79', half: 14, xf: true, focusOn: null, dofType: 'ws' }));
}

// ================================================================ [3] the offer at the town meeting
const seatAt = (i) => HM.rows[i];
const audience = (t, up = 0, o = {}) => { const who = [FOLK[0], FOLK[1], FOLK[2], FOLK[3], FOLK[4], FOLK[6], FOLK[7], FARMER]; const spots = [2, 3, 8, 9, 14, 15, 20, 21];
  who.forEach((c, i) => { const s = seatAt(spots[i]), p = hw(s.x, 0, s.z), yaw = PI + (o.turn ? o.turn(i) : 0), r = up * (i % 3 === 1 ? 0.8 : 1), hb = 0.04 * Math.sin(t * 7 + i);
    const L_ = p.clone().add(V(0, 0.62, 0)).addScaledVector(fwdOf(yaw), 0.28).addScaledVector(rightOf(yaw), 0.14).lerp(p.clone().add(V(0, 1.3 + hb * r, 0)).addScaledVector(rightOf(yaw), 0.16).addScaledVector(fwdOf(yaw), 0.2), r);
    const R_ = p.clone().add(V(0, 0.62, 0)).addScaledVector(fwdOf(yaw), 0.28).addScaledVector(rightOf(yaw), -0.14);
    sit(c, p, yaw, HM.seatY, o.ex ? o.ex(i) : [[-9, ['kind', 'focus', 'happy', 'sceptical'][i % 4]]], t, { L: L_, R: R_, look: o.look ?? 0.3, grip: 0.35, seatObj: s.bench }); }); };
const council = (t, ex = 'kind') => { const MP_ = hw(0, 0.3, -5.82); sit(MAYOR, MP_, 0, 0.46, ex, t, { L: hw(-0.2, 1.16, -5.44), R: hw(0.2, 1.16 + 0.01 * Math.sin(t * 3), -5.44), look: 0.5, seatObj: HALL.userData.chairs[1] }); };
{ const a = B.a3, z = B.a4, bt = X.talk('boss');
  // A3: wide from the back of the hall: he walks across the front to the middle; snap zoom on 'Become': arms wide, his line to us
  const FA = hw(3.2, 0, -3.7), FB = hw(0.3, 0, -3.55), arr = T.offer3 + 0.1, snap = T.Become3 - 0.12;
  shot(a, 'hall', camT(a, ((f) => (t) => { const c = f(t), k = 1 - lin(snap, snap + 0.22, t); c.p.y += 0.55 * k; c.l.y += 0.15 * k; return c; })(path(hw, [[a - 0.5, [1.1, 1.8, 3.6], [0.6, 1.1, -3.5], 50], [snap, [0.45, 1.72, 3.3], [0.35, 1.15, -3.5], 50], [snap + 0.22, [0.32, 1.55, -1.5], [0.3, 1.5, -3.55], 40], [z, [0.32, 1.53, -1.62], [0.3, 1.5, -3.55], 40]]))), (u, t) => {
    audience(t, 0, { look: 0.15 }); council(t, [[-9, 'kind'], [T.first3, 'surprised']]);
    const wide = ease(T.Become3 - 0.1, T.Become3 + 0.25, t), pump = 0.06 * Math.sin((t - T.Become3) * 8) * wide, yaw = 0;
    if (t < arr) walkLin(FOUNDER, FA, FB, lin(a - 0.4, arr, t), 2.95 / 1.35, Math.atan2(FB.x - FA.x, FB.z - FA.z), 'happy', t);
    else { FOUNDER.setTalk(bt); const rt = rightOf(yaw), hand_ = (s) => FB.clone().add(V(0, lerp(1.0, 1.62, wide) + pump, 0)).addScaledVector(rt, s * lerp(0.3, 0.62, wide)).addScaledVector(fwdOf(yaw), lerp(0.12, 0.2, wide));
      stand(FOUNDER, FB, lerp(Math.atan2(FB.x - FA.x, FB.z - FA.z), yaw, ease(arr, arr + 0.3, t)), 'idle', [[-9, 'happy'], [T.Become3 - 0.1, 'grin'], [T.first3, 'laugh'], [T.city3, 'grin']], t, { L: hand_(1), R: hand_(-1), look: 0.95, grip: 0.2 }); } },
    O({ place: 'hall79', half: 4, xf: true, focusOn: FOUNDER, dofSeq: [[a, 'ws'], [snap + 0.1, 'ms']] }));
  fx(T.Become3 + 0.18, 'sparkle', () => hw(0.3, 2.05, -3.4), 0.6);
}

// ================================================================ [4] the deal: the vote, the cheque, the computers
{ const a = B.a4, b = B.b4, c = B.c4, z = B.a5;
  // A4a: reverse angle from the stage: the townsfolk look at each other, then every hand goes up on 'yes'; YES! pops
  const upK = (t) => ease(T.yes4 - 0.5, T.yes4 + 0.25, t);
  shot(a, 'hall', camT(a, pp(path(hw, [[a, [-0.5, 1.85, -3.9], [0.0, 0.95, 0.4], 50], [b, [0.55, 1.8, -3.5], [0.2, 0.95, 0.4], 50]]), 1.2, 0.15, 0, 8), 'ws'), (u, t) => {
    audience(t, upK(t), { look: 0.55, turn: (i) => 0.35 * Math.sin(i * 2.3) * (1 - upK(t)), ex: (i) => [[-9, ['sceptical', 'focus', 'kind', 'surprised'][i % 4]], [T.yes4 - 0.2 + 0.03 * i, ['happy', 'grin', 'laugh'][i % 3]]] });
    put(COUNT, hw(0.15, 1.75, -1.0)); faceTo(COUNT, cam.position); COUNT.userData.pop(pop(T.yes4, t, 0.2)); COUNT.scale.multiplyScalar(0.6); COUNT.updateMatrixWorld(true); COUNT.userData.set('*YES!*'); }, O({ place: 'hall79', half: 5, focusOn: FOLK[1], dofType: 'ws' }));
  fx(T.yes4 + 0.05, 'impact', () => hw(0.55, 1.75, -1.35), 0.5);
  // A4b: on the stage: he hands her the $100,000 cheque; both hold it to us, grinning
  const FP = hw(0.55, 0.3, -4.55), MP_ = hw(-0.55, 0.3, -4.55), slide = (t) => ease(b, b + 0.45, t);
  shot(b, 'hall', camT(b, pp(path(hw, [[b, [0.7, 1.6, -0.7], [0.05, 1.45, -4.6], 42], [c + 0.3, [-0.65, 1.62, -1.1], [-0.05, 1.45, -4.6], 42]]), 1.3, 0.05, 0)), (u, t) => {
    audience(t, 0, { look: 0.2 }); const s = slide(t), CQ = hw(lerp(0.45, 0.0, s), 1.42 + 0.02 * Math.sin(t * 3), -4.2); put(CHEQUE, CQ, [0, 0, 0.03 * Math.sin(t * 4)]); CHEQUE.userData.set({ flap: 0.3, t });
    const eL = CHEQUE.localToWorld(CHEQUE.userData.edge(-1)), eR = CHEQUE.localToWorld(CHEQUE.userData.edge(1)), mayorK = ease(b + 0.25, b + 0.5, t);
    stand(FOUNDER, FP, -0.25, 'idle', [[-9, 'grin'], [T.dollars4, 'laugh']], t, { R: eR.clone().add(V(0.02, 0.0, -0.02)), L: FP.clone().add(V(-0.2, 0.95, 0.05)), look: 0.9, grip: 0.6 });
    stand(MAYOR, MP_, 0.25, 'idle', [[-9, 'surprised'], [T.dollars4 - 0.1, 'happy']], t, { R: eL.clone().add(V(-0.02, 0, -0.02)).lerp(MP_.clone().add(V(-0.15, 0.95, 0.15)), 1 - mayorK), L: MP_.clone().add(V(-0.2, 0.95, 0.05)), look: 0.9, grip: 0.6 }); },
    O({ place: 'hall79', half: 3, focusOn: FOUNDER }));
  fx(T.dollars4 - 0.05, 'sparkle', () => hw(0.35, 1.6, -4.1), 0.55);
  // A4c: the little school: the delivery man carries a crate to the growing stack, the kids cheer on the porch; x1 .. x20
  const SD = VM.schoolSteps, ST0 = vw(SD.x - 0.4, 0, SD.z + 2.4), n20 = (t) => Math.round(lerp(8, 20, ease(c, T.school4, t)));
  const stackAt = (i) => { const row = Math.floor(i / 5), col = i % 5; return vw(SD.x - 0.6 - row * 0.02, 0.46 * row, SD.z + 1.4 + col * 0.58 - row * 0.02); };
  const DA = vw(SD.x - 4.6, 0, SD.z + 3.2), DB = vw(SD.x - 1.3, 0, SD.z + 2.6);
  shot(c, 'valley', camT(c, path(vw, [[c, [SD.x - 6.2, 1.5, SD.z + 6.2], [SD.x - 0.6, 1.2, SD.z + 1.6], 42], [z, [SD.x - 6.0, 1.45, SD.z + 5.6], [SD.x - 0.6, 1.2, SD.z + 1.6], 42]]), 'ws'), (u, t) => {
    const n = n20(t); CRATES.forEach((q, i) => { if (i < n - 1) put(q, stackAt(i), [0, PI / 2 + 0.04 * Math.sin(i * 3), 0]); else q.visible = false; });
    const f = lin(c - 0.3, T.school4 - 0.1, t), ry = Math.atan2(DB.x - DA.x, DB.z - DA.z);
    // the crate carried up over his head (he walks away from us: held in front it would hide behind his flat back), hands under its bottom corners
    const crateAt = (q) => { const dp = q.root.position, dy = q.root.rotation.y, bob = q.body.position.y; return { m: dp.clone().add(V(0, 2.14 + bob, 0)).addScaledVector(fwdOf(dy), 0.04), dy }; };
    const side_ = (q, sg) => { const { m, dy } = crateAt(q); return m.clone().addScaledVector(rightOf(dy), sg * (CRATE.userData.W / 2 - 0.03)).add(V(0, -CRATE.userData.H / 2 - 0.015, 0)); };
    walkLin(DELIVERY, DA, DB, f, DA.distanceTo(DB) / (T.school4 - c + 0.2), ry, 'happy', t, { L: (q) => side_(q, 1), R: (q) => side_(q, -1) });
    { const { m, dy } = crateAt(DELIVERY); put(CRATE, m.clone().add(V(0, -CRATE.userData.H / 2, 0)), [0, dy, 0]); }
    KIDS.forEach((k, i) => { const p = vw(8.35 + 0.3 * (i === 1), 0.6, SD.z - 0.95 + i * 0.95); stand(k, p, -PI / 2 + 0.3 * (i - 1), 'cheer', [[-9, 'happy'], [T.twenty4 + 0.1 * i, 'laugh']], t, { look: 0.8 }); });
    put(COUNT, vw(SD.x - 1.3, 2.55, SD.z + 2.8)); faceTo(COUNT, cam.position); COUNT.userData.pop(pop(T.twenty4 - 0.05, t, 0.2)); COUNT.userData.set(`x*${n}*`); },
    O({ place: 'valley79', half: 6, xf: true, focusOn: DELIVERY, dofType: 'ws' }));
  fx(T.school4 - 0.05, 'dust', () => vw(SD.x - 0.6, 0.1, SD.z + 2.2), 0.6);
}

// ================================================================ [5] the new signs, the farmer's line
{ const a = B.a5, b = B.b5, z = B.end, NS = VM.newSign, NB_ = NEW.userData.board, CY = NEW.userData.CY, NW = NEW.userData.W, NH = NEW.userData.H, ft = X.talk('farmer');
  const lift = (t) => ease(a + 0.15, T.up5 + 0.05, t), boardY = (t) => lerp(CY - 0.62, CY, lift(t)), setBoard = (t) => { NB_.position.y = boardY(t) + 0.02 * Math.sin(t * 9) * (1 - lift(t)); NB_.rotation.z = 0.04 * (1 - lift(t)); NEW.updateMatrixWorld(true); };
  // A5a: low and wide on the road: two townsfolk lift the new board onto its posts (it clunks home on 'up'); the old one far behind
  shot(a, 'valley', camT(a, path(vw, [[a, [NS.x + 1.6, 1.45, NS.z + 12.2], [NS.x + 0.2, 1.6, NS.z], 52], [b + 0.6, [NS.x - 0.6, 1.55, NS.z + 10.4], [NS.x - 0.1, 1.65, NS.z], 52]])), (u, t) => {
    setBoard(t); [FOLK[1], FOLK[3]].forEach((c, i) => { const s = i ? 1 : -1, p = vw(NS.x + s * (NW / 2 + 0.32), 0, NS.z + 0.18), yaw = -s * 0.9, edgeP = NB_.localToWorld(V(s * (NW / 2 + 0.065), -NH / 2 + 0.08, 0.0)), edgeP2 = NB_.localToWorld(V(s * (NW / 2 + 0.065), -NH / 2 + 0.32, 0.0));
      const done_ = ease(T.up5 + 0.15, T.up5 + 0.75, t), rest_ = p.clone().add(V(0, 1.0, 0)).addScaledVector(fwdOf(yaw), 0.25);
      stand(c, p, yaw, 'idle', [[-9, 'focus'], [T.up5 + 0.1, 'happy']], t, { L: edgeP.clone().lerp(rest_.clone().addScaledVector(rightOf(yaw), 0.2), done_), R: edgeP2.clone().lerp(rest_.clone().addScaledVector(rightOf(yaw), -0.2), done_), look: 0.5 + 0.3 * done_, grip: 0.3 }); });
    PICKUP.position.set(1.6, 0.03, lerp(-70, -10, lin(a, z, t))); PICKUP.rotation.y = -PI / 2; PICKUP.updateMatrixWorld(true); }, O({ place: 'valley79', half: 6, xf: true, focusOn: FOLK[1], dofType: 'ws' }));
  fx(T.up5 + 0.06, 'dust', () => vw(NS.x, CY - NH / 2 - 0.05, NS.z + 0.2), 0.7);
  // A5b: the farmer on his tractor rolls up beside the sign and stops, looks up at it, then to us: "Well, I never. We're a website now!"
  let TCAB = null; TCAB = []; TRACTOR.traverse(o => { if (o.isMesh && /sitBox|wheelSit/.test(o.name)) TCAB.push(o); });
  const TA = vw(NS.x + 3.0, 0.03, NS.z - 2.5), TB_ = vw(NS.x + 3.0, 0.03, NS.z + 4.5), stop = (t) => ease(b - 0.9, b + 0.9, t);
  shot(b, 'valley', camT(b, pp(path(vw, [[b, [NS.x + 4.6, 2.25, NS.z + 6.6], [NS.x + 2.75, 2.25, NS.z + 4.0], 38], [z, [NS.x + 4.3, 2.22, NS.z + 6.0], [NS.x + 2.75, 2.25, NS.z + 4.0], 36]]), 1.15, 0, 0)), (u, t) => {
    NB_.position.y = CY; NEW.updateMatrixWorld(true); const k = stop(t), tp = TA.clone().lerp(TB_, k); TRACTOR.position.copy(tp); TRACTOR.rotation.y = -PI / 2; TRACTOR.position.y += 0.008 * Math.sin(t * 31) * (1 - k * 0.6); TRACTOR.updateMatrixWorld(true);
    const seat = TRACTOR.localToWorld(V(-0.5, 1.3, 0)), yaw = 0.12 * Math.sin(t * 1.3); FARMER.setTalk(ft); FARMER.touch = TCAB; if (FARMER.wornHat) FARMER.wornHat.rotation.x = -0.3;   // brim pushed up so we see his eyes
      // the tractor's cab is one solid block (seat box): his legs sit inside it, hidden by the fenders
    const wheel = TRACTOR.localToWorld(V(-0.12, 1.66, 0)), thumb = ease(T.never5 - 0.15, T.never5 + 0.15, t) * (1 - ease(T.now5 - 0.1, T.now5 + 0.2, t)), hp = FARMER.head.getWorldPosition(V(0, 0, 0));
    sit(FARMER, seat, yaw, 0.0, [[-9, 'happy'], [T.Well5 - 0.05, 'surprised'], [T.never5 + 0.1, 'laugh'], [T.website5, 'grin']], t, { L: wheel.clone().add(V(0.14, 0, 0.0)).lerp(hp.clone().add(V(-0.36, -0.38, 0.18)), thumb), R: wheel.clone().add(V(-0.14, 0, 0.0)), look: 0.6, grip: 0.6, seatObj: TRACTOR }); },
    O({ place: 'valley79', half: 4, focusOn: FARMER }));
  fx(b + 0.9, 'smoke', () => TRACTOR.localToWorld(V(0.9, 2.5, -0.3)), 0.5);
}

// ---------------------------------------------------------------- a stand-in for B's shots until shots_b.js lands: the painter grinning by the sign
const stub = (t0, t1) => shot(t0, 'valley', camT(t0, path(vw, [[t0, [3.75, 2.4, 1.9], [4.98, 2.3, 0.3], 40], [t1, [3.55, 2.3, 2.4], [4.9, 2.25, 0.2], 40]])), (u, t) => {
  SIGN.userData.set({ cover: 1, com: 1 }); painterOnLadder(t, null, 'grin', { yaw: LADY + 0.2, look: 0.9 }); }, O({ place: 'valley79', half: 4, xf: true, focusOn: PAINTER }));
PA.helpers = { reset, W: Wof, vw, ow, hw, dolly, path, camT, wt, O, E, loc, walkLin, walker, stand, sit, put, faceTo, hand, pop, fwdOf, rightOf, lin, shoulder, ladder, brushOn, painterOnLadder, audience, council, stub };
}
