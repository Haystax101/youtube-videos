// Ep 075 shots, beats 0-6 (0 to TB(7) = 28.66 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event is
// keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act starts with
// reset() (talk, rotations, props, screens, doors, heaps), so frames do not depend on render order. Every hold has a camera move AND people,
// coins or screens moving. Sets and props: prototypes/ricks-look/coins2010.js (C). FLAT CAST (World of How is stick figures only, george 1 Jan
// 2027): makeSticky with rich faces (FLATSPEC below), lit by castLight on the page. flatify(c) lets every call give hand targets as world points
// (o.L / o.R) or as person-local offsets (o.hl / o.hr, from loc()): the figure is placed (cheated 3/4 to the lens), then each hand is solved onto
// its world point with inv() and two corrections (076 pattern). walkLin() walks with legs from the distance covered (a pure function of t).
// [0] A0a FRAME 1: close on THE FLIER behind the coin-counting kiosk tipping a heavy box toward the lens: a river of gold coins pours into the
//     hopper from frame 1, the readout climbs to $1,000 by 1.7 s.  A0b ('then') glide back: his trolley of boxes, the teller watching, a
//     customer at the next window.  A0c ('And') he holds his phone up to the lens: the MILES counter jumps and the plane takes off on 'flights'.
// [1] A1a (crossfade) the corner store: he taps his card on the reader, again and again, +1 MILE each time.  A1b ('Spend') insert: the card
//     taps, the reader says $1.00, the "$1 = 1 MILE" sign pops, +1 MILE on 'mile'.
// [2] (2007) A2a (crossfade) the mint: the press stamps, coins slide down the chute into the bin, a worker lets a handful pour back.
//     A2b ('people') a worker beside the USE DOLLAR COINS! poster holds a fresh coin up to the lens and points at the poster.
// [3] A3a (crossfade) the laptop order page: BOX OF 1,000 $1 COINS, PRICE $1,000, SHIPPING FREE; the cursor runs over it.  A3b ('and', crossfade)
//     the porch: the delivery driver puts a box on the pile and rings; the door opens, the flier grins.
// [4] A4a (crossfade) the kitchen: the flier at his laptop, eyes wide on 'spotted', grin.  A4b ('They') over his shoulder: ORDER clicked on
//     every word, ORDERS 1..5, the MILES counter climbing.  A4c ('coins') the hall: the box piles grow toward the ceiling, he holds up his card.
// [5] A5a (crossfade) the bank doors swing open: he pushes in a trolley stacked with boxes.  A5b ('and') at the kiosk again, low from the left:
//     another box pours, the readout races.  A5c ('Not') the teller, to the lens: "Not you again!" (mouth.json 'teller'), hands up.
// [6] A6 ('So') he holds a coin up to the lens, flips it, shrugs; a "?" pops on 'anywhere'.
// Registered EARLY on X.P075 for shots_b.js: { C (module), sets { BANK, SHOP, MINT, HOUSE, PORCH }, names { bank, shop, mint, house, porch },
//   cast { FLIER, TELLER, DRIVER, CASHIER, WORKER, CUST [4], FLIERB [2], SHOPPER, all }, props { BOX (open, tipping), CBOX [2] (closed,
//   carried), TROLLEY, PHONE, CARD, COIN (hero), STREAM (240 loose coins), STREAM2 (90), QMARK, RULE, PLUS, MILESB (MILES board) },
//   helpers { reset, W (set -> local-to-world), bw, sw, mw, hw, pw, arcC, dolly, camT, wt, O, E, loc, walkLin, put, hand, pour, heldBox,
//   readout, stub, lin }, T (beat times), bounds (shot bounds) }
import * as C from '../../prototypes/ricks-look/coins2010.js';
import { inv as inv0 } from '../../prototypes/ricks-look/brawn2009.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P075 = X.P075 || {}); PA.C = C;
Object.assign(X.LOOK, C.looks(THREE)); X.makeEnv();
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38 }; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 38) => { const k = lin(ta, tb, t); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
// flat heads are about twice the size of the 3D ones: close framings pull back along the same move (k) and lift (dy), dx slides the lens sideways
const pullC = (c, k = 1, dy = 0, dx = 0, py = 0) => { c.p.sub(c.l).multiplyScalar(k).add(c.l); c.p.y += dy + py; c.l.y += dy; c.p.x += dx; return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0));
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const fwdOf = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), rightOf = (yaw) => V(Math.cos(yaw), 0, -Math.sin(yaw));   // rightOf: the person's local +x (the hr side)
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };
const h01 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- sets (registered first, so B can build on them)
const BANK = X.SETS.bank10 || X.addSet('bank10', await C.bank(THREE, X.A));
const SHOP = X.SETS.shop10 || X.addSet('shop10', await C.shop(THREE, X.A));
const MINT = X.SETS.mint10 || X.addSet('mint10', await C.mint(THREE, X.A));
const HOUSE = X.SETS.house10 || X.addSet('house10', await C.house(THREE, X.A));
const PORCH = X.SETS.porch10 || X.addSet('porch10', await C.porch(THREE, X.A));
const Wof = (G) => (x, y, z) => wp(G, V(x, y, z));
const bw = Wof(BANK), sw = Wof(SHOP), mw = Wof(MINT), hw = Wof(HOUSE), pw = Wof(PORCH);
const BM = BANK.userData.marks, SM = SHOP.userData.marks, MM = MINT.userData.marks, HM = HOUSE.userData.marks, PM = PORCH.userData.marks;
const KIOSK = BANK.userData.kiosk, KU = KIOSK.userData, LAP = HOUSE.userData.laptop, READER = SHOP.userData.reader, PRESS = MINT.userData.press, BIN = MINT.userData.bin;
PA.sets = { BANK, SHOP, MINT, HOUSE, PORCH }; PA.names = { bank: 'bank10', shop: 'shop10', mint: 'mint10', house: 'house10', porch: 'porch10' };

// ---------------------------------------------------------------- cast (flat stick figures, rich faces; invented people, no likenesses)
const FLATSPEC = {
  // THE FLIER: 30s, cheerful; mustard travel hoodie with a white drawstring collar, jeans, white trainers
  flier: () => ({ seed: 751, hat: 'none', hair: '#5a3620', hairStyle: 'side', brows: 'thick', browC: '#3a2414', stubble: true, wide: 1.0, costume: { base: '#e8a62a', collar: '#f4f2ea', neckerchief: '#f4f2ea', patch: '#c98a1c', seed: 751 }, sleeve: '#e8a62a', legC: '#3c5478', shoe: '#f0f0ea' }),
  // THE TELLER: navy bank blazer, white blouse, red neck scarf, hair in a bun, glasses
  teller: () => ({ seed: 752, hat: 'none', hair: '#2a1a14', hairStyle: 'bun', brows: 'thick', glasses: true, wide: 0.94, costume: { base: '#f4f2ea', coat: '#22345c', lapels: '#182646', neckerchief: '#c8302e', buttons: '#d8c07a', seed: 752 }, sleeve: '#22345c', legC: '#22283a', shoe: '#1a1416' }),
  // the delivery driver: brown uniform shirt and cap
  driver: () => ({ seed: 753, hat: 'flatcap', hatC: '#5a3e24', hair: '#1a1214', hairStyle: 'side', brows: 'thick', wide: 1.06, costume: { base: '#7a5632', patch: '#e8b43a', belt: '#2a1e14', buckle: '#c8b070', trousers: '#5a3e24', seed: 753 }, sleeve: '#7a5632', legC: '#5a3e24', shoe: '#2a1e16' }),
  // the second teller (carries the coin tray): the bank's navy, hair in a bob
  cashier: () => ({ seed: 754, hat: 'none', hair: '#a8582a', hairStyle: 'bob', brows: 'thick', wide: 0.94, costume: { base: '#f4f2ea', coat: '#22345c', lapels: '#182646', buttons: '#d8c07a', seed: 754 }, sleeve: '#22345c', legC: '#22283a', shoe: '#1a1416' }),
  // the mint worker: grey work shirt, blue apron, beanie
  worker: () => ({ seed: 755, hat: 'beanie', hatC: '#2a4a7a', hair: '#3a2416', hairStyle: 'side', brows: 'bushy', browC: '#3a2416', tache: true, tacheC: '#3a2416', wide: 1.1, costume: { base: '#8a9098', apron: '#2f5a8a', trousers: '#3a3a44', seed: 755 }, sleeve: '#8a9098', legC: '#3a3a44', shoe: '#2a2226' }),
  // THE MINT OFFICIAL (agent B): grey suit, white shirt, wine tie, grey hair, moustache, glasses
  official: () => ({ seed: 756, hat: 'none', hair: '#b8b4ac', hairStyle: 'side', brows: 'bushy', browC: '#8a8680', tache: true, tacheC: '#9a968e', glasses: true, wide: 1.12, costume: { base: '#f4f2ea', coat: '#4a4e58', lapels: '#3a3e48', neckerchief: '#8a1a2a', buttons: '#2a2a2e', seed: 756 }, sleeve: '#4a4e58', legC: '#3a3e48', shoe: '#1a1416' }),
  customer: (i) => [
    { seed: 760, hat: 'none', hair: '#3a2416', hairStyle: 'bun', brows: 'thick', wide: 0.94, costume: { base: '#2c8c8a', coat: '#257a78', lapels: '#1c605e', buttons: '#e8d8a0', seed: 760 }, sleeve: '#257a78', legC: '#2a2a34', shoe: '#2a1e1a' },
    { seed: 761, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.04, costume: { base: '#c84a3a', vstripes: '#a83a2c', seed: 761 }, sleeve: '#c84a3a', legC: '#3a4458', shoe: '#eeeee8' },
    { seed: 762, hat: 'none', hair: '#d8b070', hairStyle: 'bob', brows: 'thick', wide: 0.96, costume: { base: '#7a3a6a', coat: '#6a2c5c', lapels: '#4a1e40', buttons: '#e8d8a0', seed: 762 }, sleeve: '#6a2c5c', legC: '#2a2a34', shoe: '#2a1e1a' },
    { seed: 763, hat: 'flatcap', hatC: '#3a3a40', hair: '#8a8a88', hairStyle: 'side', tache: true, tacheC: '#7a7470', brows: 'thick', wide: 1.1, costume: { base: '#4a6a3a', coat: '#3e5a30', lapels: '#2e4424', buttons: '#2a2a2a', seed: 763 }, sleeve: '#3e5a30', legC: '#3a3440', shoe: '#2a1e1a' }][i % 4],
  flierB: (i) => [
    { seed: 766, hat: 'none', hair: '#2a1a14', hairStyle: 'side', brows: 'thick', wide: 1.0, costume: { base: '#3a6ab8', collar: '#f4f2ea', patch: '#2a58a0', seed: 766 }, sleeve: '#3a6ab8', legC: '#2a2a34', shoe: '#eeeee8' },
    { seed: 767, hat: 'beanie', hatC: '#2a8a5a', hair: '#7a4a2c', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.04, costume: { base: '#8a9098', apron: '#2f5a8a', trousers: '#3a3a44', seed: 767 }, sleeve: '#8a9098', legC: '#3a3a44', shoe: '#2a2226' }][i % 2],
  // the corner-store shopper
  shopper: () => ({ seed: 770, hat: 'beanie', hatC: '#d8322e', hair: '#1a1214', hairStyle: 'bowl', brows: 'thick', wide: 1.0, costume: { base: '#4a5a7a', coat: '#3e4c68', lapels: '#2e3a52', buttons: '#2a2a2a', seed: 770 }, sleeve: '#3e4c68', legC: '#2a2a30', shoe: '#2a1e1a' }),
};
// person-local offset (3D yaw frame, as loc() gives) -> world point
const toW = (p, yaw, l) => { const c = Math.cos(yaw), s = Math.sin(yaw); return V(p.x + l[0] * c + l[2] * s, p.y + l[1], p.z - l[0] * s + l[2] * c); };
// solve the hands onto world points: inv() then two corrections on the measured hand position
const reachTo = (c, ps, t, q, Lw, Rw) => { let l = Lw, r = Rw;
  for (let i = 0; i < 3; i++) { const qq = { ...q }; if (l) qq.hl = inv0(c, l); if (r) qq.hr = inv0(c, r); c.pose(ps, t, qq); adjB(c, q);
    if (i === 2) break; if (l) l = l.clone().add(Lw.clone().sub(c.handWorld('l'))); if (r) r = r.clone().add(Rw.clone().sub(c.handWorld('r'))); }
  c.miss = [Lw ? Lw.distanceTo(c.handWorld('l')) : 0, Rw ? Rw.distanceTo(c.handWorld('r')) : 0]; };
// o.lean (rad, forward) / o.dy (m) bend or drop the body after the pose (076's adj), before the hands are solved
const adjB = (c, q) => { c.body.rotation.x += q.lean || 0; c.body.position.y += q.dy || 0; c.root.updateMatrixWorld(true); };
// the flat figure takes this page's place() calls: still (the shot animates it), cheated toward the lens (k2: 0.75 unless o.fk), hands on world points
const flatify = (c) => { const place0 = c.place;
  c.place = (cam_, p, ry = 0, ps = 'idle', ex = 'neutral', t = 0, o = {}) => { const q = { ...o, still: o.still ?? true, k2cam: o.fk ?? c.k2 ?? 0.75 }; for (const k of ['hl', 'hr', 'L', 'R', 'look3d', 'grip']) delete q[k];
    place0(cam_, p, ry, ps, ex, t, q); adjB(c, q); const Lw = o.L || (o.hl ? toW(p, ry, o.hl) : null), Rw = o.R || (o.hr ? toW(p, ry, o.hr) : null); if (Lw || Rw) reachTo(c, ps, t, q, Lw, Rw); };
  return c; };
const flat = (role, i = 0) => { const c = X.addCast(flatify(X.makeSticky(THREE, { bean: true, rich: X.RICH, ...FLATSPEC[role](i) }))); c.role = role; c.qaName = role + (i ? i : ''); return c; };
PA.flat = flat; PA.flatify = flatify; PA.FLATSPEC = FLATSPEC; PA.reachTo = reachTo; PA.toW = toW;
const mkp = (role, o = {}) => flat(role, o.i || 0);
const FLIER = mkp('flier'), TELLER = mkp('teller'), DRIVER = mkp('driver'), CASHIER = mkp('cashier'), WORKER = mkp('worker');
const CUST = [0, 1, 2, 3].map(i => mkp('customer', { i })), FLIERB = [0, 1].map(i => mkp('flierB', { i })), SHOPPER = mkp('shopper');
const ALL = [FLIER, TELLER, DRIVER, CASHIER, WORKER, ...CUST, ...FLIERB, SHOPPER];
PA.cast = { FLIER, TELLER, DRIVER, CASHIER, WORKER, CUST, FLIERB, SHOPPER, all: ALL };

// ---------------------------------------------------------------- props
const P_ = (o) => X.addProp(o);
const BOX = P_(C.coinBox(THREE, { open: true, seed: 4 })), CBOX = [0, 1].map(() => P_(C.coinBox(THREE))), TROLLEY = P_(C.trolley(THREE)), PHONE = P_(C.phone(THREE)), CARD = P_(C.card(THREE)), COIN = P_(C.coin(THREE, { scale: 1.5 }));
const STREAM = P_(C.coinStream(THREE, 240)), STREAM2 = P_(C.coinStream(THREE, 90));
const QMARK = P_(C.popCard(THREE, '?', { w: 300, h: 300, px: 230, size: 0.32, bg: 'none', fg: '#ffd23a' })), RULE = P_(C.popCard(THREE, '$1 = 1 *MILE*', { w: 900, h: 220, px: 120, size: 0.11 })), PLUS = P_(C.popCard(THREE, '+1 MILE', { w: 640, h: 200, px: 110, size: 0.08, bg: '#7ef07a' }));
const MILESB = P_(C.milesBoard(THREE, { w: 0.9 }));
const MYPROPS = [BOX, ...CBOX, TROLLEY, PHONE, CARD, COIN, STREAM, STREAM2, QMARK, RULE, PLUS, MILESB];
// window.QA.inside: coins in their containers (the open box, the kiosk hopper, the mint bin)
X.INSIDE = X.INSIDE || [];
X.INSIDE.push(() => (BOX.visible && BOX.userData.heap.visible ? { item: BOX.userData.heap, container: BOX } : null));
X.INSIDE.push(() => (BANK.visible && KU.heap.visible ? { item: KU.heap, container: KU.hopper } : null));
X.INSIDE.push(() => (MINT.visible && BIN.userData.heap.visible ? { item: BIN.userData.heap, container: BIN } : null));
PA.props = { BOX, CBOX, TROLLEY, PHONE, CARD, COIN, STREAM, STREAM2, QMARK, RULE, PLUS, MILESB };

// every act starts from a clean state: no talk, no leftover rotations, props at rest, screens and doors reset (all cast, B's too)
const reset = () => { for (const c of X.CAST) { if (c.setTalk) c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0); if (c.head) c.head.rotation.set(0, 0, 0); if (c.body) c.body.rotation.set(0, 0, 0); c.seat = null; }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  BANK.userData.doors(0); HOUSE.userData.door(0); PORCH.userData.door(0); HOUSE.userData.stacks(0); KU.set(0); KU.heap.userData.level(0.6); KU.heap.userData.jiggle(0, 0); BOX.userData.fill(1); TROLLEY.userData.load(8);
  PHONE.userData.set({}); LAP.userData.set({}); READER.userData.set({}); PRESS.userData.run(0); BIN.userData.heap.userData.level(0.6); BIN.userData.heap.userData.jiggle(0, 0); for (const q of [QMARK, RULE, PLUS]) q.userData.pop(0); };
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
// a walk A -> B with a linear pace: f (0..1) = share of the way, linear in t (vel is kept for the callers; the pace is f). Legs from the distance
// covered (a pure function of t, 076's walkAt); hands: o.hl / o.hr are offsets in the walker's own (cheated) frame, or o.L / o.R world points.
// At either end (f <= 0 or >= 1) the walker stands facing ry with o.pose (default idle).
const walkLin = (c, A_, B_, f, vel, ry, ex, t, o = {}) => { const d = B_.clone().sub(A_), D = d.length(), k = clamp(f), p = A_.clone().lerp(B_, k), yaw = Math.atan2(d.x, d.z);
  const q = { ...o, still: true, k2cam: o.fk ?? 0.7 }; for (const kk of ['hl', 'hr', 'L', 'R', 'look3d', 'grip', 'pose', 'run']) delete q[kk];
  const moving = f > 0 && f < 1, g = !moving ? (o.pose || 'idle') : o.run ? 'run' : 'walk';
  if (!moving) c.place(cam, p, ry, g, E(ex), t, q);
  else { c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw, 0); c.face2cam(cam, q.k2cam); const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y));
    Object.assign(q, { dist: k * D, dir }); c.pose(g, t, q); c.face(E(ex), t, 0, q); }
  c.root.updateMatrixWorld(true);
  const Lw = o.L || (o.hl ? c.root.localToWorld(V(...o.hl)) : null), Rw = o.R || (o.hr ? c.root.localToWorld(V(...o.hr)) : null);
  if (Lw || Rw) reachTo(c, g, t, q, Lw, Rw); };
// a person standing at p facing yaw with world hand targets L (hl: the hand on the person's -x side) / R (hr: +x side)
const stand = (c, p, yaw, pose, ex, t, o = {}) => { const q = { k2cam: 0, look3d: o.look ?? 0.7, still: true, grip: o.grip ?? 0.5, ...o }; if (o.L) q.hl = loc(p, yaw, o.L); if (o.R) q.hr = loc(p, yaw, o.R); delete q.L; delete q.R; c.place(cam, p, yaw, pose, E(ex), t, q); return c; };
// a box held in both hands by its side faces: centre world point m, facing yaw, pitched forward by a (radians; the top tilts toward +fwd)
const heldBox = (b, m, yaw, a = 0, roll = 0) => { b.visible = true; b.rotation.set(0, 0, 0); b.rotation.order = 'YXZ'; b.rotation.y = yaw; b.rotation.x = a; b.rotation.z = roll; b.updateMatrixWorld(true);
  const H = b.userData.H, W = b.userData.W, ctr = V(0, H / 2, 0).applyQuaternion(b.quaternion); b.position.copy(m).sub(ctr); b.updateMatrixWorld(true);
  return { L: b.localToWorld(V(-W / 2 - 0.035, H * 0.5, 0)), R: b.localToWorld(V(W / 2 + 0.035, H * 0.5, 0)), lip: b.localToWorld(V(0, H, b.userData.D / 2)), axis: V(1, 0, 0).applyQuaternion(b.quaternion), out: V(0, 0.15, 1).applyQuaternion(b.quaternion).normalize() }; };
// the river of coins off a box lip into the hopper (pure in t): lip, lateral axis, out direction, floor y where the coins vanish
const pour = (S, t, lip, axis, out, floorY, o = {}) => { const n = o.n ?? 240, per = o.per ?? 0.34, width = o.width ?? 0.24, rate = o.rate ?? 1, sp = o.speed ?? 0.55;
  S.userData.set((i) => { if (h01(i * 3.1) > rate) return null; const ph = h01(i * 1.7) * per, age = (((t + ph) % per) + per) % per, lat = (h01(i * 5.3) - 0.5) * width, v = sp * (0.7 + 0.6 * h01(i * 7.9));
    const x = lip.x + axis.x * lat + out.x * v * age, z = lip.z + axis.z * lat + out.z * v * age, y = lip.y + out.y * v * age - 4.9 * age * age - 0.01; if (y < floorY) return null;
    return [x, y, z, age * (14 + 9 * h01(i)) + i, h01(i * 2.2) * 6, age * 11 + i * 0.7, 1.3]; }); };
const readout = (t) => 610 * Math.max(0, t) + (t > 21 ? 2600 : 0);   // dollars counted on the kiosk: $1,000 by 1.64 s
const CP = 4.0;   // the hero walks and pushes at this pace (m/s 0.9 below)

// ---------------------------------------------------------------- key times and shot bounds (cut on words, every shot >= 1.2 s)
const T = { then0: wt(0, 'then', 0.36), bank0: wt(0, 'bank', 0.58), And0: wt(0, 'And', 0.68), free0: wt(0, 'free', 0.76), flights0: wt(0, 'flights', 0.8), world0: wt(0, 'world', 0.93),
  b1: TB(1), credit1: wt(1, 'credit', 0.1), miles1: wt(1, 'miles', 0.35), spending1: wt(1, 'spending', 0.45), Spend1: wt(1, 'Spend', 0.6), dollar1: wt(1, 'dollar', 0.7), mile1: wt(1, 'mile', 0.9),
  b2: TB(2), Mint2: wt(2, 'Mint', 0.4), people2: wt(2, 'people', 0.5), using2: wt(2, 'using', 0.68), coins2: wt(2, 'coins', 0.9),
  b3: TB(3), online3: wt(3, 'online', 0.2), face3: wt(3, 'face', 0.3), and3: wt(3, 'and', 0.5), delivered3: wt(3, 'delivered', 0.55), door3: wt(3, 'door', 0.76), free3: wt(3, 'free', 0.88),
  b4: TB(4), spotted4: wt(4, 'spotted', 0.18), They4: wt(4, 'They', 0.35), ordered4: wt(4, 'ordered', 0.4), box4: wt(4, 'box', 0.46), after4: wt(4, 'after', 0.54), box4b: wt(4, 'box', 0.6, 2), coins4: wt(4, 'coins', 0.7), credit4: wt(4, 'credit', 0.82), cards4: wt(4, 'cards', 0.9),
  b5: TB(5), carried5: wt(5, 'carried', 0.07), bank5: wt(5, 'bank', 0.27), and5: wt(5, 'and', 0.37), paid5: wt(5, 'paid', 0.41), straight5: wt(5, 'straight', 0.5), Not5: wt(5, 'Not', 0.72), again5: wt(5, 'again', 0.85),
  b6: TB(6), buying6: wt(6, 'buying', 0.2), money6: wt(6, 'money', 0.35), anywhere6: wt(6, 'anywhere', 0.8), b7: TB(7) };
const B = { a0: 0, b0: T.then0 - 0.06, c0: T.And0 - 0.06, a1: T.b1 - 0.02, b1: T.Spend1 - 0.06, a2: T.b2 - 0.04, b2: T.people2 - 0.06, a3: T.b3 - 0.04, b3: T.and3 - 0.06,
  a4: T.b4 - 0.04, b4: T.They4 - 0.06, c4: T.coins4 - 0.06, a5: T.b5 - 0.04, b5: T.and5 - 0.06, c5: T.Not5 - 0.1, a6: T.b6 - 0.04, end: T.b7 - 0.04 };
PA.T = T; PA.bounds = B;

// ================================================================ the bank kiosk: the hero tips a box (shared by A0a, A0b, A5b)
const FP = bw(BM.flier.x, 0, BM.flier.z), HOP = bw(BM.hopper.x, BM.hopper.y, BM.hopper.z), TRP = bw(BM.trolley.x, 0, BM.trolley.z);
// the box over the hopper: held at chest height, rocking as he shakes the coins out (tilt a in radians, from k 0..1 of the pour)
const tipping = (t, o = {}) => { const a = (o.a ?? 1.35) + 0.08 * Math.sin(t * 7.3) * (o.shake ?? 1), m = V(HOP.x + 0.15 + 0.01 * Math.sin(t * 9.1), 1.24 + 0.015 * Math.sin(t * 7.3 + 1), HOP.z - 0.08);
  const hb = rollBox(BOX, m, a); BOX.userData.fill(o.fill ?? 0.5); pour(STREAM, t, hb.lip, hb.axis, hb.out, HOP.y + 0.03, { width: 0.2, rate: o.rate ?? 1, speed: 0.35, per: 0.3 });
  KU.heap.userData.level(o.level ?? 0.75); KU.heap.userData.jiggle(t, 1); return hb; };
// the box held by its side faces and rolled toward -x (its top edge at -x is the lip the coins pour over); hb.L is the low hand
const rollBox = (b, m, a) => { b.visible = true; b.rotation.set(0, 0, a); b.updateMatrixWorld(true); const H = b.userData.H, W = b.userData.W, D = b.userData.D, ctr = V(0, H / 2, 0).applyQuaternion(b.quaternion); b.position.copy(m).sub(ctr); b.updateMatrixWorld(true);
  return { L: b.localToWorld(V(-W / 2 - 0.035, H * 0.45, -D * 0.3)), R: b.localToWorld(V(W / 2 + 0.035, H * 0.45, -D * 0.3)), lip: b.localToWorld(V(-W / 2, H, 0)), axis: V(0, 0, 1).applyQuaternion(b.quaternion), out: V(-1, 0.2, 0).applyQuaternion(b.quaternion).normalize() }; };
const flierTip = (t, ex, o = {}) => { const hb = tipping(t, o); stand(FLIER, FP, 0, 'idle', ex, t, { L: hb.L, R: hb.R, grip: 0.1, look: o.look ?? 0.85, ...(o.extra || {}) }); return hb; };
const trolleyAt = (p, yaw, n = 8) => { put(TROLLEY, p, [0, yaw, 0]); TROLLEY.userData.load(n); };
// a customer at the second teller window, talking (back three-quarters to us), and the second teller
const window2 = (t) => { const p = bw(-3.7, 0, -1.55); stand(CUST[0], p, PI + 0.35, 'talk', 'kind', t, { look: 0.2 }); stand(CUST[2], bw(-3.7, 0, -2.75), 0.25, 'idle', [[-9, 'kind'], [0.8, 'happy']], t, { look: 0.5, L: bw(-3.92, 1.1 + 0.03 * Math.sin(t * 5), -2.2), R: bw(-3.45, 1.1, -2.25) }); };
const tellerWatch = (t, ex, o = {}) => stand(TELLER, bw(BM.teller[0].x, 0, BM.teller[0].z), 0.35, o.pose || 'idle', ex, t, { look: o.look ?? 0.6, ...(o.hands || {}) });
// a third teller walks behind the counter carrying a coin tray (background life; she crosses the bank in 7 s, looping)
// lap: fixed lap number (no wrap): the walk just carries on to the right past B at the same pace (A6, so she never jumps back to A mid-shot)
const backTeller = (t, lap = null) => { const per = 7, A_ = bw(-4.6, 0, -3.8), B_ = lap === null ? bw(2.3, 0, -3.8) : bw(-4.6 + 2 * 6.9, 0, -3.8), k = lap === null ? (((t + 1.3) % per) + per) % per / per : (t + 1.3 - lap * per) / (2 * per); walkLin(CASHIER, A_, B_, k, (B_.x - A_.x) / (lap === null ? per : 2 * per), PI / 2, 'focus', t, { pose: 'hold', hl: [-0.17, 1.0, 0.33], hr: [0.17, 1.0, 0.33], grip: 0.2, k2cam: 0.2 }); };
const walker = (c, t, ta, tb, A_, B_, vel, ex) => { const f = lin(ta, tb, t), d = B_.clone().sub(A_); walkLin(c, A_, B_, f, vel, Math.atan2(d.x, d.z), ex, t); };

// ================================================================ [0] the hook
{ const a = B.a0, b = B.b0, c = B.c0, z = B.a1;
  // A0a: frame 1: close; the coins are already pouring at t = 0, the readout climbs past $1,000
  shot(a, 'bank', camT(a, (t) => pullC(dolly(bw, t, a, b, [2.0, 1.5, 1.25], [1.92, 1.48, 1.02], [1.4, 1.36, -0.95], [1.4, 1.37, -0.98], 40), 1.45, 0.12)), (u, t) => {
    flierTip(t, [[-9, 'focus'], [0.5, 'grin'], [1.4, 'smug']], { a: 1.15 + 0.2 * ease(0, 0.4, t), fill: lerp(0.8, 0.55, lin(0, 6, t)) }); KU.set(readout(t), { ping: t > 1.64 && t < 1.9 ? 1 : 0 });
    trolleyAt(TRP, -0.35, 7); /* frame 1 shows ONE person: no teller here */ window2(t); }, O({ place: 'bank10', half: 3, focusOn: FLIER }));
  fx(0.3, 'sparkle', () => HOP.clone().add(V(0, 0.08, 0.05)), 0.5); fx(1.66, 'sparkle', () => bw(BM.kiosk.x - 0.47, 1.4, BM.kiosk.z + 0.1), 0.6);
  // A0b: glide back and round: the trolley of boxes beside him, the teller rolling her eyes, the next window busy, a customer crossing
  shot(b, 'bank', camT(b, (t) => dolly(bw, t, b, c, [2.35, 1.55, 1.35], [3.9, 1.7, 2.45], [1.55, 1.25, -1.2], [1.2, 1.25, -1.4], 42), 'ws'), (u, t) => {
    flierTip(t, [[-9, 'smug'], [T.bank0, 'grin']], { fill: lerp(0.8, 0.55, lin(0, 6, t)) }); KU.set(readout(t)); trolleyAt(TRP, -0.35, 7);
    tellerWatch(t, [[-9, 'bored'], [T.bank0 - 0.1, 'sceptical']], { hands: { L: bw(0.12, 1.2, -2.3), R: bw(0.5, 1.2 + 0.05 * Math.abs(Math.sin(t * 6)), -2.28) } }); window2(t);
    backTeller(t); }, O({ place: 'bank10', half: 5, focusOn: FLIER, dofType: 'ws' }));
  // A0c: close on him: the box down on the trolley, he holds his phone up to the lens; the MILES counter jumps on 'free', the plane takes off on 'flights'
  const miles = (t) => 12400 + 3100 * ease(T.free0 - 0.05, T.flights0 + 0.25, t) + 1800 * ease(T.world0 - 0.3, T.world0 + 0.2, t);
  shot(c, 'bank', camT(c, (t) => pullC(dolly(bw, t, c, z, [1.86, 1.55, 0.42], [1.4, 1.55, 0.24], [1.62, 1.52, -1.02], [1.56, 1.54, -1.02], 40), 1.5, 0.12)), (u, t) => {
    const up = ease(c, c + 0.35, t), pump = ease(T.flights0 - 0.1, T.flights0 + 0.05, t) * Math.abs(Math.sin((t - T.flights0) * 7.5));
    const ph = FP.clone().add(V(-0.16 + 0.01 * Math.sin(t * 3), lerp(1.15, 1.44, up) + 0.015 * Math.sin(t * 4.1), 0.45)); put(PHONE, ph); PHONE.lookAt(cam.position); PHONE.updateMatrixWorld(true);
    PHONE.userData.set({ miles: miles(t), plane: ease(T.flights0 - 0.15, T.flights0 + 0.7, t), ping: Math.max(0, 1 - Math.abs(t - T.flights0 - 0.1) / 0.3), gain: t > T.free0 ? Math.round(miles(t) - 12400) : 0 });
    const hold = PHONE.localToWorld(V(0.0, -0.045, -0.026));
    stand(FLIER, FP, 0, 'idle', [[-9, 'smug'], [T.free0, 'grin'], [T.flights0 + 0.1, 'laugh']], t, { L: hold, R: FP.clone().add(V(0.3, 1.0 + 0.55 * pump, 0.28)), grip: 0.75, look: 0.9 });
    KU.set(readout(t)); KU.heap.userData.level(0.8); KU.heap.userData.jiggle(t, 0.6); trolleyAt(TRP, -0.35, 7); put(BOX, TRP.clone().add(V(0, 0.75, 0)), [0, -0.35, 0]); BOX.userData.fill(0.5); tellerWatch(t, 'bored'); window2(t); }, O({ place: 'bank10', half: 3, focusOn: FLIER }));
  fx(T.flights0 + 0.12, 'sparkle', () => PHONE.getWorldPosition(V(0, 0, 0)).add(V(0.02, -0.12, 0.05)), 0.46);
}

// ================================================================ [1] the card and the miles
{ const a = B.a1, b = B.b1, z = B.a2, RD = sw(SM.reader.x, SM.reader.y, SM.reader.z), BP = sw(SM.buyer.x, 0, SM.buyer.z), BY = PI - 0.12;
  const taps = [T.credit1, T.miles1 + 0.05, T.spending1 + 0.25, wt(1, 'Spend', 0.6) - 0.3].map(q => q);   // A1a taps; A1b taps on 'dollar' and 'mile'
  const tapK = (t, list) => { let k = 0; for (const q of list) k = Math.max(k, Math.max(0, 1 - Math.abs(t - q) / 0.16)); return k; };
  const cardOver = (t, list) => { const k = tapK(t, list); return RD.clone().add(V(0.0 + 0.01 * Math.sin(t * 2), 0.17 - 0.13 * k + 0.02 * Math.sin(t * 5), 0.11 - 0.05 * k)); };
  const lastTap = (t, list) => list.filter(q => t >= q).length;
  // A1a: behind the counter, low, looking up at him over the reader: tap, tap, tap, +1 MILE each time; a shopper passes behind him
  shot(a, 'shop', camT(a, (t) => pullC(dolly(sw, t, a, b, [0.92, 1.46, -1.05], [0.84, 1.45, -0.85], [0.4, 1.4, 0.6], [0.4, 1.42, 0.6], 40), 1.45, 0.1)), (u, t) => {
    const cp = cardOver(t, taps); put(CARD, cp, null); CARD.lookAt(cp.clone().add(V(0, 1, 0.15))); CARD.rotateX(PI / 2); CARD.updateMatrixWorld(true);
    const n = lastTap(t, taps), ok = n > 0 && t - taps[n - 1] < 0.35; READER.userData.set({ text: ok ? '+1 MILE' : 'TAP CARD', ok: ok ? 1 : 0 }); READER.rotation.y = 0.15;
    stand(FLIER, BP, BY, 'idle', [[-9, 'kind'], [taps[0] + 0.1, 'happy'], [taps[2], 'grin']], t, { R: cp.clone().add(V(0.0, 0.035, 0.07)), L: BP.clone().add(V(0.25, 0.95, -0.1)), grip: 0.6, look: 0.85 });
    if (n > 0) { const k = clamp((t - taps[n - 1]) / 0.6); put(PLUS, RD.clone().add(V(-0.02, 0.3 + 0.2 * k, 0.05))); PLUS.lookAt(cam.position); PLUS.userData.pop(pop(taps[n - 1], t, 0.18) * (1 - ease(0.45, 0.6, t - taps[n - 1]))); }
    walker(SHOPPER, t, a - 0.5, b + 2.3, sw(-2.2, 0, 2.05), sw(3.4, 0, 1.7), 1.1, 'focus'); }, O({ place: 'shop10', half: 3, xf: true, focusOn: FLIER }));
  taps.slice(0, 2).forEach(q => fx(q + 0.02, 'sparkle', () => RD.clone().add(V(0, 0.08, 0.05)), 0.46));
  // A1b: insert on the reader: the card comes down on 'dollar' ($1.00) and on 'mile' (+1 MILE); the "$1 = 1 MILE" sign pops on 'Spend'
  const taps2 = [T.dollar1, T.mile1];
  shot(b, 'shop', camT(b, (t) => dolly(sw, t, b, z, [0.72, 1.34, -0.42], [0.66, 1.3, -0.36], [0.36, 1.08, 0.12], [0.36, 1.06, 0.12], 40), 'insert'), (u, t) => {
    const cp = cardOver(t, taps2); put(CARD, cp, null); CARD.lookAt(cp.clone().add(V(0, 1, 0.15))); CARD.rotateX(PI / 2); CARD.updateMatrixWorld(true);
    const txt = t >= T.mile1 ? '+1 MILE' : t >= T.dollar1 ? '$1.00' : 'TAP CARD'; READER.userData.set({ text: txt, ok: t >= T.mile1 ? 1 : 0 }); READER.rotation.y = 0.15;
    stand(FLIER, BP, BY, 'idle', [[-9, 'happy'], [T.mile1, 'grin']], t, { R: cp.clone().add(V(0.0, 0.035, 0.07)), L: BP.clone().add(V(0.25, 0.95, -0.1)), grip: 0.6, look: 0.85 });
    put(RULE, RD.clone().add(V(-0.04, 0.27, 0.02))); RULE.lookAt(cam.position); RULE.userData.pop(pop(T.Spend1 + 0.05, t, 0.2)); RULE.userData.set(t >= T.mile1 ? '$1 = 1 *MILE*' : '$1 = 1 MILE');
    walker(SHOPPER, t, a - 0.5, b + 2.3, sw(-2.2, 0, 2.05), sw(3.4, 0, 1.7), 1.1, 'focus'); }, O({ place: 'shop10', half: 2, focusOn: null, dofType: 'insert' }));
  fx(T.mile1 + 0.02, 'sparkle', () => RD.clone().add(V(0, 0.1, 0.05)), 0.5);
}

// ================================================================ [2] 2007: the mint
{ const a = B.a2, b = B.b2, z = B.a3, C0 = mw(MM.chute[0].x, MM.chute[0].y, MM.chute[0].z), C1 = mw(MM.chute[1].x, MM.chute[1].y, MM.chute[1].z), BINW = mw(MM.bin.x, 0.42, MM.bin.z);
  // coins: blanks ride the conveyor into the die, fresh coins slide down the chute and drop into the bin (pure in t)
  const mintCoins = (t, handOut) => { const dc = C1.clone().sub(C0); STREAM2.userData.set((i) => { if (i < 30) { const per = 1.4, ph = (i / 30) * per, age = (((t + ph) % per) + per) % per, k = age / per; return [mw(-2.5, 1.0, -1.55).x + 2.45 * k, mw(0, 1.005, 0).y, mw(0, 0, -1.55).z + 0.04 * Math.sin(i), 0, i, 0]; }
      const j = i - 30, per = 0.9, ph = (j / 60) * per, age = (((t + ph) % per) + per) % per, sl = 0.55;
      if (age < sl) { const k = age / sl, p = C0.clone().addScaledVector(dc, k); return [p.x + 0.03 * Math.sin(j * 2.1), p.y + 0.012, p.z + 0.03 * Math.cos(j * 1.3), -0.27, j, 0]; }
      const fa = age - sl, p = C1.clone().addScaledVector(dc.clone().normalize(), 0.8 * fa); p.y -= 4.9 * fa * fa; if (p.y < BINW.y + 0.02) return null; return [p.x, p.y, p.z, fa * 20 + j, j, fa * 13]; });
    PRESS.userData.run(t); BIN.userData.heap.userData.level(0.55 + 0.1 * lin(a, z, t)); BIN.userData.heap.userData.jiggle(t, 0.3); };
  // A2a: the press stamps three a second, coins slide down the chute; a worker lets a handful run through his fingers; another works the panel
  const WP = mw(2.15, 0, -1.5), WY = 0.3;
  shot(a, 'mint', camT(a, (t) => dolly(mw, t, a, b, [3.25, 1.52, 1.75], [2.15, 1.5, 1.6], [1.85, 1.1, -1.45], [1.75, 1.1, -1.42], 42), 'ws'), (u, t) => {
    mintCoins(t); const sc = Math.sin((t - a) * 4.6), hh = BINW.clone().add(V(0.05 + 0.05 * Math.cos((t - a) * 2.3), 0.36 + 0.16 * sc, -0.12));   // z -0.12: toward him, inside his reach
    stand(WORKER, WP, WY, 'idle', [[-9, 'focus'], [T.Mint2, 'happy']], t, { L: hh.clone().add(V(-0.08, 0, 0)), R: hh.clone().add(V(0.08, 0.02, 0.02)), grip: 0.55, look: 0.5 });
    // a few coins trickle from his hands back into the bin as he lifts them
    const hm = hand(WORKER, 'l').add(hand(WORKER, 'r')).multiplyScalar(0.5);
    STREAM.userData.set((i) => { if (i > 24) return null; const per = 0.5, age = (((t + i * 0.021) % per) + per) % per, p = hm.clone().add(V(0.02 * Math.sin(i * 3), -0.04 - 4.9 * age * age, 0.02 * Math.cos(i * 2))); if (p.y < BINW.y + 0.05) return null; return [p.x, p.y, p.z, age * 18 + i, i, age * 10]; });
    stand(FLIERB[1], mw(-1.05, 0, -0.5), PI + 0.5, 'idle', 'focus', t, { L: mw(-1.25 + 0.03 * Math.sin(t * 6), 1.28, -1.05), R: mw(-1.0, 1.26 + 0.03 * Math.cos(t * 5), -1.08), look: 0.2 }); }, O({ place: 'mint10', half: 5, xf: true, focusOn: WORKER, dofType: 'ws' }));
  for (const q of [a + 0.35, a + 1.35]) fx(q, 'steam', () => mw(0, 1.4, -1.3), 0.7);
  // A2b: beside the poster: the worker holds a fresh coin up to the lens and points at USE DOLLAR COINS! on 'using'
  const PP = mw(-4.1, 0, -6.15), PY = 0.25;
  shot(b, 'mint', camT(b, (t) => dolly(mw, t, b, z, [-3.15, 1.6, -2.85], [-4.15, 1.58, -3.1], [-3.72, 1.6, -6.3], [-3.9, 1.6, -6.35], 44)), (u, t) => {
    const pt = ease(T.using2 - 0.25, T.using2 + 0.05, t), flip = Math.max(0, Math.sin((t - b) * 5.2));
    const rise = ease(b, b + 0.5, t), hold = PP.clone().add(V(0.28 - 0.08 * rise + 0.04 * Math.sin(t * 2.6), 0.98 + 0.34 * rise + 0.06 * Math.sin(t * 5.2), 0.22 + 0.2 * rise)), point = PP.clone().add(V(0.55 + 0.05 * Math.sin(t * 4.5), 1.6 + 0.09 * Math.sin(t * 9), 0.28)), rp = hold.clone().lerp(point, pt);
    stand(WORKER, PP, PY, 'idle', [[-9, 'happy'], [T.using2, 'grin']], t, { R: rp, L: PP.clone().add(V(-0.26, 1.0 + 0.1 * Math.sin(t * 4.1), 0.22 + 0.06 * Math.sin(t * 2.2))), grip: 0.6, look: 0.9 });
    put(COIN, hand(WORKER, 'r').add(V(0, 0.07 + 0.12 * flip * flip * (1 - pt), 0.02)), [PI / 2 + (t - b) * 9 * (flip > 0.05 && pt < 0.5 ? 1 : 0), 0, 0], 1.7); PRESS.userData.run(t); }, O({ place: 'mint10', half: 3, focusOn: WORKER }));
}

// ================================================================ [3] online at face value, free to your door
{ const a = B.a3, b = B.b3, z = B.a4, CH = hw(HM.chair.x, 0, HM.chair.z), LP = LAP.localToWorld(V(0, 0.018, 0.065)), LPAD = (dx, dz) => LAP.localToWorld(V(dx, 0.02, 0.065 + dz));
  // the flier sat at the laptop: hands on the trackpad / keys (pure in t)
  const sitLap = (t, ex, o = {}) => { const R = o.R || LPAD(-0.02 + 0.015 * Math.sin(t * 2.3), 0.01 * Math.cos(t * 1.7)), L = o.L || LAP.localToWorld(V(0.09, 0.02, -0.02));
    FLIER.place(cam, CH, 0, 'sit', E(ex), t, { seat: 0.46, k2cam: 0, look3d: o.look ?? 0.5, still: true, hl: loc(CH, 0, L), hr: loc(CH, 0, R), grip: o.grip ?? 0.35 }); FLIER.seat = HM.chairObj; };
  // A3a: the order page over his shoulder: the cursor runs over PRICE $1,000 and SHIPPING FREE
  shot(a, 'kitchen', camT(a, (t) => pullC(dolly(hw, t, a, b, [2.15, 1.36, -2.95], [1.75, 1.3, -2.85], [1.58, 0.92, -1.9], [1.6, 0.9, -1.9], 40), 1.0, 0.05, 0.35), 'insert'), (u, t) => {
    const k = lin(a, b, t), cu = [lerp(0.22, 0.48, ease(0, 0.45, k)), lerp(0.85, 0.47, ease(0, 0.45, k)) + 0.06 * ease(0.5, 0.8, k)]; LAP.userData.set({ page: 'shop', orders: 0, miles: 12400, cursor: cu });
    sitLap(t, 'focus', { R: LPAD(-0.03 + 0.03 * (cu[0] - 0.3), 0.015 * (cu[1] - 0.6)) }); HOUSE.userData.stacks(8); }, O({ place: 'house10', half: 3, xf: true, focusOn: null, dofType: 'insert' }));
  // A3b: the porch: the driver carries a box along the deck, puts it on the pile and rings; the door opens, the flier grins
  const DA = pw(2.45, PM.deckY, 0.68), DB = pw(1.2, PM.deckY, 0.66), DY0 = -PI / 2, arr = b + 0.62, down = arr + 0.3, bell = T.door3 + 0.02, open = bell + 0.14, PILE = pw(0.72, PM.deckY, 0.75);
  shot(b, 'porch', camT(b, (t) => dolly(pw, t, b, z, [-1.45, 1.5, 4.6], [-1.2, 1.48, 4.2], [0.5, 1.3, 0.6], [0.45, 1.3, 0.55], 42), 'ws'), (u, t) => {
    PORCH.userData.door(ease(open, open + 0.3, t)); const box2 = PILE.clone().add(V(0, 0.262, 0)); put(CBOX[1], PILE, [0, DY0 + 0.05, 0]);   // the pile turned to match how he carries the box: no twist at set-down
    if (t < arr) { const f = lin(b - 0.25, arr, t), wpnt = DA.clone().lerp(DB, f), bob = 0.012 * Math.abs(Math.sin(f * PI * 6)), hb = heldBox(CBOX[0], wpnt.clone().add(V(0, 1.05 - bob, 0)).addScaledVector(fwdOf(DY0), 0.42), DY0, 0);
      walkLin(DRIVER, DA, DB, f, 1.6, DY0, 'focus', t, { pose: 'idle', L: hb.L.add(V(0, 0.08, 0)), R: hb.R.add(V(0, 0.08, 0)) }); }
    else { const k = ease(arr, down, t), m = DB.clone().add(V(0, 1.05, 0)).addScaledVector(fwdOf(DY0), 0.42).lerp(box2.clone().add(V(0, 0.13, 0)), k), hb = k < 1 ? heldBox(CBOX[0], m, DY0 + 0.05 * k, 0) : null;
      if (k >= 1) put(CBOX[0], box2, [0, DY0 + 0.05, 0]); const ring = ease(bell - 0.2, bell, t) * (1 - ease(bell + 0.15, bell + 0.4, t)), bp = pw(PM.bell.x + 0.02, PM.bell.y, PM.bell.z + 0.05).lerp(DB.clone().add(V(0, 1.4, 0)), 0.17), yaw = lerp(DY0, -0.95, ease(down + 0.1, z, t));
      const kq = ease(arr, down, t) * (1 - ease(down + 0.15, down + 0.45, t));   // he bends over to set the box on the pile (flat arms are short)
      stand(DRIVER, DB, DY0, 'idle', [[-9, 'focus'], [open, 'happy']], t, hb ? { L: hb.L.add(V(0, 0.08, 0)), R: hb.R.add(V(0, 0.08, 0)), grip: 0.1, look: 0.6, lean: 0.45 * kq } : { lean: 0.45 * kq, L: (ring > 0.01 ? DB.clone().add(V(-0.12, 1.0, -0.25)).lerp(bp, ring) : DB.clone().add(V(-0.12, 0.98, -0.22))).lerp(box2.clone().add(V(0, 0.13, 0)).addScaledVector(rightOf(DY0), -0.215).add(V(0, 0.08, 0)), 1 - ease(down, down + 0.22, t)), R: DB.clone().add(V(-0.1, 0.98, 0.25)).lerp(box2.clone().add(V(0, 0.13, 0)).addScaledVector(rightOf(DY0), 0.215).add(V(0, 0.08, 0)), 1 - ease(down, down + 0.22, t)), look: 0.75 }); }
    const fA = pw(0.12, PM.deckY, -0.75), fB = pw(0.12, PM.deckY, 0.12), fk = lin(open + 0.2, open + 0.95, t);
    if (t > open + 0.2) { if (fk < 1) walkLin(FLIER, fA, fB, fk, 0.87 / 0.75, 0, [[-9, 'surprised'], [open + 0.3, 'grin']], t); else stand(FLIER, fB, -0.25, 'wave', [[-9, 'grin']], t, { look: 0.9 }); } }, O({ place: 'porch10', half: 5, xf: true, focusOn: DRIVER, dofType: 'ws' }));
  fx(down + 0.02, 'dust', () => box2W(), 0.6); fx(bell + 0.02, 'sparkle', () => pw(PM.bell.x, PM.bell.y + 0.05, 0.1), 0.46);
  const box2W = () => PILE.clone().add(V(0, 0.52, 0.05));
}

// ================================================================ [4] frequent fliers spot it: order after order
{ const a = B.a4, b = B.b4, c = B.c4, z = B.a5, CH = hw(HM.chair.x, 0, HM.chair.z), LPAD = (dx, dz) => LAP.localToWorld(V(dx, 0.02, 0.065 + dz));
  const clicks = [T.ordered4, T.box4, T.after4, T.box4b, T.coins4 - 0.12], nClick = (t) => clicks.filter(q => t >= q).length, clickK = (t) => { let k = 0; for (const q of clicks) k = Math.max(k, Math.max(0, 1 - Math.abs(t - q) / 0.09)); return k; };
  const milesAt = (t) => 12400 + 1000 * nClick(t) + 1000 * ease(clicks[0], clicks[4] + 0.3, t) * 0;
  const sitLap = (t, ex, o = {}) => { FLIER.place(cam, CH, 0, 'sit', E(ex), t, { seat: 0.46, k2cam: 0, look3d: o.look ?? 0.55, still: true, hl: loc(CH, 0, o.L), hr: loc(CH, 0, o.R), grip: o.grip ?? 0.4 }); FLIER.seat = HM.chairObj; };
  // A4a: across the table: he looks up from the screen, eyes wide on 'spotted', then the grin; his card comes up beside his face
  shot(a, 'kitchen', camT(a, (t) => pullC(dolly(hw, t, a, b, [1.82, 1.32, -0.6], [1.42, 1.31, -0.85], [1.54, 1.18, -2.45], [1.5, 1.19, -2.45], 38), 1.45, 0.12)), (u, t) => {
    LAP.userData.set({ page: 'shop', orders: 0, miles: 12400 }); const up = ease(T.spotted4 + 0.1, T.spotted4 + 0.45, t), cp = CH.clone().add(V(-0.22, 1.02 + 0.12 * up, 0.36));
    void cp; CARD.visible = false;   // the card stays out of this shot: the hand cannot bring it up past the laptop cleanly
    sitLap(t, [[-9, 'focus'], [T.spotted4 - 0.05, 'surprised'], [T.spotted4 + 0.4, 'grin']], { R: LPAD(-0.02 + 0.03 * Math.sin(t * 7), 0.015 * Math.sin(t * 4.3)), L: LAP.localToWorld(V(0.09 + 0.02 * up, 0.02 + 0.03 * up, -0.02)), look: 0.3, grip: 0.4 });
    HOUSE.userData.stacks(10); }, O({ place: 'house10', half: 3, xf: true, focusOn: FLIER }));
  fx(T.spotted4 + 0.02, 'sparkle', () => FLIER.head.getWorldPosition(V(0, 0, 0)).add(V(0.15, 0.15, 0.1)), 0.5);
  // A4b: over his shoulder: ORDER clicked on every word; ORDERS 1..5; the MILES counter climbs
  shot(b, 'kitchen', camT(b, (t) => pullC(dolly(hw, t, b, c, [1.88, 1.33, -2.98], [1.84, 1.3, -2.86], [1.6, 0.92, -1.9], [1.6, 0.91, -1.9], 40), 1.0, 0.05, 0.35), 'insert'), (u, t) => {
    const n = nClick(t), ck = clickK(t); LAP.userData.set({ page: 'shop', orders: n, miles: 12400 + 1000 * n, cursor: [0.3 + 0.01 * Math.sin(t * 7), 0.81], click: ck, ping: n ? Math.max(0, 1 - (t - clicks[n - 1]) / 0.3) : 0 });
    sitLap(t, 'grin', { R: LPAD(-0.01, 0.005).add(V(0, 0.025 * (1 - ck) + 0.01 * Math.abs(Math.sin(t * 8)), 0)), L: LAP.localToWorld(V(0.11, 0.02, -0.03)), look: 0.3 }); HOUSE.userData.stacks(10); }, O({ place: 'house10', half: 3, focusOn: null, dofType: 'insert' }));
  // A4c: the hall: the piles of coin boxes grow toward the ceiling with every word; he holds his card up to the lens
  const drops = [c + 0.08, T.credit4 - 0.1, T.credit4 + 0.12, T.cards4, T.cards4 + 0.25, T.cards4 + 0.45];
  const FPH = hw(0.32, 0, 2.55);
  shot(c, 'kitchen', camT(c, (t) => pullC(dolly(hw, t, c, z, [0.72, 1.45, 0.75], [0.65, 1.45, 0.95], [-0.1, 1.3, 3.2], [-0.15, 1.3, 3.25], 44), 1.15, 0.1), 'ws'), (u, t) => {
    let nn = 26; drops.forEach(q => { nn += clamp((t - q + 0.14) / 0.14); }); HOUSE.userData.stacks(nn);
    const cp = FPH.clone().add(V(-0.55, 1.6 + 0.04 * Math.sin(t * 6), 0.5));
    stand(FLIER, FPH, PI - 0.35, 'idle', [[-9, 'grin'], [T.credit4, 'laugh']], t, { R: cp, L: FPH.clone().add(V(0.28, 0.95, 0.0)), grip: 0.55, look: 0.9 });
    put(CARD, hand(FLIER, 'r')); CARD.lookAt(cam.position); CARD.translateX(-0.035); CARD.translateY(0.012); CARD.translateZ(0.006); CARD.updateMatrixWorld(true); }, O({ place: 'house10', half: 4, focusOn: FLIER, dofType: 'ws' }));
  drops.slice(1, 4).forEach((q, i) => fx(q + 0.01, 'dust', () => HOUSE.userData.stackTop(Math.min(4, 3 + (i % 2)), 30).add(V(0.1, 0.05, 0)), 0.55));
}

// ================================================================ [5] to the bank: the teller has had enough
{ const a = B.a5, b = B.b5, c = B.c5, z = B.a6, PA0 = bw(3.45, 0, 5.35), PB0 = bw(3.05, 0, 2.2), vel = 0.95;
  // A5a: inside, looking at the doors: they swing open, he pushes in a trolley stacked high with coin boxes
  shot(a, 'bank', camT(a, (t) => dolly(bw, t, a, b, [2.45, 1.45, 0.55], [2.5, 1.42, 0.35], [3.35, 1.15, 3.6], [3.3, 1.12, 3.2], 42), 'ws'), (u, t) => {
    BANK.userData.doors(ease(a - 0.2, a + 0.35, t)); const f = lin(a - 0.5, z + 1.2, t), yaw = Math.atan2(PB0.x - PA0.x, PB0.z - PA0.z), fw = fwdOf(yaw), P = PA0.clone().lerp(PB0, f);
    walkLin(FLIER, PA0, PB0, f, vel, yaw, [[-9, 'happy'], [T.bank5, 'grin']], t, { pose: 'hold', hl: [-0.15, 1.0, 0.42], hr: [0.15, 1.0, 0.42], grip: 0.6, k2cam: 0 });
    trolleyAt(P.clone().addScaledVector(fw, 0.42 + 0.36).add(V(0, 0, 0)), yaw, 8);
    tellerWatch(t, 'sceptical'); }, O({ place: 'bank10', half: 5, xf: true, focusOn: FLIER, dofType: 'ws', expMul: 0.86 }));
  // A5b: at the kiosk again, low from the left: another box pours; the readout races; the teller folds her arms
  shot(b, 'bank', camT(b, (t) => pullC(dolly(bw, t, b, c, [0.85, 1.18, 0.65], [0.98, 1.2, 0.45], [1.62, 1.22, -0.95], [1.62, 1.24, -0.95], 40), 1.35, 0.14)), (u, t) => {
    flierTip(t, [[-9, 'focus'], [T.straight5, 'grin']], { a: 1.4, fill: 0.6 }); KU.set(readout(t), { ping: t > T.straight5 && t < T.straight5 + 0.3 ? 1 : 0 }); trolleyAt(TRP, -0.35, 8);
    tellerWatch(t, [[-9, 'sceptical'], [T.paid5, 'angry']], { look: 0.7 }); window2(t); }, O({ place: 'bank10', half: 3, focusOn: FLIER }));
  fx(b + 0.15, 'sparkle', () => HOP.clone().add(V(0, 0.08, 0.05)), 0.5);
  // A5c: the teller, to the lens: "Not you again!" (her own voice, mouth from mouth.json), hands thrown up, then a slump
  const TP = bw(BM.teller[0].x, 0, BM.teller[0].z), tk = X.talk('teller');
  shot(c, 'bank', camT(c, (t) => pullC(dolly(bw, t, c, z, [0.5, 1.58, -1.42], [0.47, 1.57, -1.6], [0.3, 1.5, -2.75], [0.3, 1.52, -2.75], 40), 1.6, 0.12, 0, -0.22)), (u, t) => {
    TELLER.setTalk(tk); const up = ease(T.Not5 - 0.05, T.Not5 + 0.2, t) * (1 - ease(T.again5 + 0.35, T.again5 + 0.75, t)), sh = Math.sin(t * 11) * up;
    stand(TELLER, TP, 0.05, 'idle', [[-9, 'bored'], [T.Not5 - 0.02, 'angry'], [T.again5, 'shock'], [T.again5 + 0.45, 'bored']], t, { L: TP.clone().add(V(-0.3 - 0.04 * up, lerp(1.12, 1.4, up) + 0.03 * sh, lerp(0.42, 0.3, up))), R: TP.clone().add(V(0.3 + 0.04 * up, lerp(1.12, 1.4, up) - 0.03 * sh, lerp(0.42, 0.3, up))), grip: 0.2, look: 0.95 });
    window2(t); KU.set(readout(t)); }, O({ place: 'bank10', half: 3, focusOn: TELLER }));
  fx(T.Not5 + 0.05, 'impact', () => TP.clone().add(V(0.0, 1.75, 0.35)), 0.6);
}

// ================================================================ [6] the question
{ const a = B.a6, z = B.end;
  shot(a, 'bank', camT(a, (t) => pullC(dolly(bw, t, a, z, [1.72, 1.58, 0.3], [1.66, 1.57, 0.05], [1.58, 1.48, -1.0], [1.58, 1.5, -1.0], 40), 1.45, 0.12)), (u, t) => {
    const fl = (t - a) % 0.85, air = fl < 0.55, hp = FP.clone().add(V(-0.18, 1.22 + 0.02 * Math.sin(t * 3), 0.5)), sh = ease(T.anywhere6 - 0.25, T.anywhere6, t);
    stand(FLIER, FP, 0, 'idle', [[-9, 'sceptical'], [T.money6, 'worried'], [T.anywhere6 - 0.2, 'surprised']], t, { L: hp.clone().lerp(FP.clone().add(V(-0.5, 1.3, 0.25)), sh), R: FP.clone().add(V(0.28, 0.98, 0.15)).lerp(FP.clone().add(V(0.5, 1.3, 0.25)), sh), grip: 0.4, look: 0.95 });
    FLIER.head.rotation.z += 0.12 * sh; const hh = hand(FLIER, 'l').add(V(0.06 * (1 - sh), -0.02 * (1 - sh), 0)), lift = air ? 4 * 0.22 * (fl / 0.55) * (1 - fl / 0.55) : 0; put(COIN, hh.clone().add(V(0.0, 0.07 + lift, 0.05)), [PI / 2 - 0.3 + (air ? fl * 26 : 0), 0, 0]);
    put(QMARK, FP.clone().add(V(0.0, 2.02, 0.15))); QMARK.lookAt(cam.position); QMARK.userData.pop(pop(T.anywhere6, t, 0.2));
    KU.set(readout(t)); KU.heap.userData.level(0.85); KU.heap.userData.jiggle(t, 0.5); trolleyAt(TRP, -0.35, 6); tellerWatch(t, [[-9, 'bored'], [T.money6, 'sceptical']], { hands: { L: bw(0.12, 1.2, -2.3), R: bw(0.5, 1.2 + 0.05 * Math.abs(Math.sin(t * 7)), -2.28) } }); window2(t);
    backTeller(t, 3); }, O({ place: 'bank10', half: 3, focusOn: FLIER }));
  fx(T.anywhere6 + 0.03, 'sparkle', () => FP.clone().add(V(0.1, 2.05, 0.2)), 0.5);
}

// ---------------------------------------------------------------- a stand-in for B's shots until shots_b.js lands: the flier at the kiosk
const stub = (t0, t1) => shot(t0, 'bank', camT(t0, (t) => dolly(bw, t, t0, t1, [2.12, 1.52, 0.95], [2.0, 1.49, 0.7], [1.62, 1.3, -0.92], [1.62, 1.3, -0.95], 40)), (u, t) => {
  flierTip(t, 'grin'); KU.set(readout(t)); trolleyAt(TRP, -0.35, 7); tellerWatch(t, 'bored'); }, O({ place: 'bank10', half: 3, xf: true, focusOn: FLIER }));
PA.helpers = { reset, W: Wof, bw, sw, mw, hw, pw, arcC, dolly, camT, wt, O, E, loc, walkLin, stand, put, hand, pour, heldBox, tipping, flierTip, readout, trolleyAt, tellerWatch, window2, walker, pop, fwdOf, rightOf, stub, lin };
}
