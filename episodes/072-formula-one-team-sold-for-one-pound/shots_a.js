// Ep 072 shots, beats 0-5 (0 to TB(6) = 31.43 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every
// event is keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act
// starts with reset() (talk, rotations, helmets, props, car glows), so frames do not depend on render order. Every hold has a linear camera
// move AND people or props moving. Sets, cast and props: prototypes/ricks-look/brawn2009.js (BR).
// [0] A0a FRAME 1: close on Ross at his desk in the empty factory, the gold coin already in the air, it lands by 0.45 s beside the SOLD papers,
//     he slides it toward the lens; the white car behind him.  A0b ('beat') he walks to the white car and pats its nose.  A0c ('Its') low at the
//     back of the car, push in; he crouches with a torch; the hole in the floor glows on 'hole', air streaks out of the tunnel.
// [1] A1a (crossfade) the technical-check room: an official slams the giant rule book on the table on 'Formula', it falls open.  A1b ('written')
//     insert: pages of car outlines and rulers turn.  A1c ('so') the official kneels at a red car with a long rule under its floor, wags a finger on 'far'.
// [2] (2008) A2a (crossfade) the factory busy round the 2008 car (wheel gun, polishing, a tyre carried across, monitors).  A2b ('Honda') staff under the
//     wall TV: it flips to WE QUIT on 'quit', faces drop.  A2c ('Hundreds') the lamp rows go out back to front; a staffer packs his box on the desk.
// [3] A3a (crossfade) Ross at the desk across from the car maker's man: shows the coin on 'bought', slaps it down on 'pound'; the papers slide over.
//     A3b ('and') Ross rolls the plain word BRAWN onto the sidepod, staff cheer.
// [4] (RACE 1) A4a (crossfade) Melbourne in sunshine: low tracking beside the two white cars.  A4b ('his') at the finish line: #22 crosses on 'first',
//     #23 on 'second', the crew leaps on the pit wall.  A4c ('That') the rival boss in red storms up: "That car is illegal!" (mouth.json rival).
// [5] A5a (crossfade) the podium: Button sprays champagne.  A5b ('won') the factory trophy shelf fills, one cup per beat, WINS 1..6 chip.
//     A5c ('Three', crossfade) the courtroom doors burst open: three rival bosses march in with their papers.
// Registered EARLY on X.P072 for shots_b.js: { BR (module), sets { FACT, RULES, COURT, MELB }, names { factory, rules, court, melb },
//   cast { ROSS, BUTTON, RUBENS, RIVALS [3] (red, navy, sky), OFFICIAL, EXEC, STAFF_H [4] (2008 shirts), STAFF_B [4] (team shirts), all },
//   cars { CAR22, CAR23, HONDA, RED }, props { COIN, DOC, BOOK, RULER, ROLLER, TORCH, BOX, CHAMP, TYRE, TROPHIES [6], PAPERS [3], HELM22, HELM23 },
//   helpers { reset, W (set-local -> world for a set), arcC, dolly, camT, wt, O, pose, put, carAt, inv, stub }, T (beat times) }
import * as BR from '../../prototypes/ricks-look/brawn2009.js';
import { makeHelmet } from '../../prototypes/ricks-look/f1car.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P072 = X.P072 || {}); PA.BR = BR;
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38 }; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 38) => { const k = lin(ta, tb, t); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0)), headW = (c, dy = 0) => c.head.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0));

// ---------------------------------------------------------------- sets (registered first, so B can build on them)
const FACT = X.SETS.factory09 || X.addSet('factory09', await BR.factory(THREE, X.A));
const RULES = X.SETS.rules09 || X.addSet('rules09', await BR.rulesRoom(THREE, X.A));
const COURT = X.SETS.court09 || X.addSet('court09', await BR.court(THREE, X.A));
const MELB = X.SETS.melb09 || X.addSet('melb09', await BR.melbourne(X));
const Wof = (G) => (x, y, z) => wp(G, V(x, y, z));
const fw = Wof(FACT), rw = Wof(RULES), cw = Wof(COURT), mw = Wof(MELB);
const FM = FACT.userData.marks, RM = RULES.userData.marks, CM = COURT.userData.marks, MM = MELB.userData.marks;
PA.sets = { FACT, RULES, COURT, MELB }; PA.names = { factory: 'factory09', rules: 'rules09', court: 'court09', melb: 'melb09' };

// ---------------------------------------------------------------- cast
const mk = (spec, name, staff) => { const c = X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; if (staff) BR.dressStaff(THREE, c); return c; };
const ROSS = mk(BR.ROSS_SPEC, 'ross'), BUTTON = mk(BR.BUTTON_SPEC, 'button'), RUBENS = mk(BR.RUBENS_SPEC, 'rubens');
const RIVALS = [0, 1, 2].map(i => mk(BR.rivalSpec(i), 'rival' + i)), OFFICIAL = mk(BR.officialSpec(0), 'official'), EXEC = mk(BR.execSpec(), 'exec');
const STAFF_H = [0, 1, 2, 3].map(i => mk(BR.staffSpec(i, 'honda'), 'staffH' + i, true)), STAFF_B = [4, 5, 6, 7].map(i => mk(BR.staffSpec(i, 'brawn'), 'staffB' + i, true));
const ALL = [ROSS, BUTTON, RUBENS, ...RIVALS, OFFICIAL, EXEC, ...STAFF_H, ...STAFF_B];
PA.cast = { ROSS, BUTTON, RUBENS, RIVALS, OFFICIAL, EXEC, STAFF_H, STAFF_B, all: ALL };

// ---------------------------------------------------------------- cars and props
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const car = async (kind) => { const g = await BR.teamCar(X, kind); g.traverse(q => { if (q.isMesh) q.userData.noFit = true; }); return X.addProp(g); };
const CAR22 = await car('brawn'), CAR23 = await car('brawn2'), HONDA = await car('honda'), RED = await car('red');
const HELM22 = P_(makeHelmet(X, BR.WHITE, { trim: BR.GREEN })), HELM23 = P_(makeHelmet(X, BR.WHITE, { trim: BR.GREEN, accent: '#d8202a' }));
const COIN = P_(BR.coin(THREE)), DOC = P_(BR.handover(THREE)), BOOK = P_(BR.rulebook(THREE, { scale: 1.25 })), RULER = P_(BR.ruler(THREE)), ROLLER = P_(BR.roller(THREE)), TORCH = P_(BR.torch(THREE));
const BOX = P_(BR.packBox(THREE)), CHAMP = P_(BR.champagne(THREE)), TROPHIES = [0, 1, 2, 3, 4, 5].map(i => P_(BR.trophy(THREE, i))), PAPERS = [0, 1, 2].map(() => P_(BR.papers(THREE)));
const TYRE = P_((() => { const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.3, 28), X.std('#22222a', { roughness: 0.85 })), h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.31, 18), X.std('#c4cad2', { roughness: 0.35, metalness: 0.6 })); r.rotation.x = h.rotation.x = PI / 2; r.castShadow = true; g.add(r, h); return g; })());
const GUN = P_((() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 14), X.std('#2a2a34', { roughness: 0.4 })), n = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12), X.std('#c4cad2', { roughness: 0.3, metalness: 0.7 })); b.rotation.x = n.rotation.x = PI / 2; n.position.z = 0.22; g.add(b, n); return g; })());
const CARS = [CAR22, CAR23, HONDA, RED], MYPROPS = [COIN, DOC, BOOK, RULER, ROLLER, TORCH, BOX, CHAMP, TYRE, GUN, ...TROPHIES, ...PAPERS, HELM22, HELM23];
// window.QA.inside: the trophies that land in the case (A5b)
X.INSIDE = X.INSIDE || []; TROPHIES.forEach((tr) => X.INSIDE.push(() => (tr.visible && FACT.userData.trophyCase && tr.position.distanceTo(FACT.position) < 60 && tr.position.y > 1.3 ? { item: tr, container: FACT.userData.trophyCase } : null)));
PA.cars = { CAR22, CAR23, HONDA, RED }; PA.props = { COIN, DOC, BOOK, RULER, ROLLER, TORCH, BOX, CHAMP, TYRE, GUN, TROPHIES, PAPERS, HELM22, HELM23 };

// every act starts from a clean cast: no talk, no leftover rotations, props at rest, car glows off, decals on
const reset = () => { for (const c of ALL) { c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0, 'XYZ'); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  for (const g of CARS) { g.rotation.set(0, 0, 0); g.userData.hole(0); g.userData.hole2(0); g.userData.decal(1); g.userData.steer(0); }
  BOOK.userData.set({}); BOX.userData.set({}); COURT.userData.doors(0); DOC.userData.set({}); CHAMP.userData.spray(0, 0); TORCH.userData.beam.visible = true; };
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = BR.inv(c, o.L); if (o.R) q.hr = BR.inv(c, o.R); c.pose(ps, t, q); adj(); } return c; };
// a car on the set at world p (yaw ry, nose +x at 0), standing still or driving
const carAt = (g, p, ry = 0, t = 0, o = {}) => { g.visible = true; g.position.copy(p); g.rotation.set(0, ry, 0); g.updateMatrixWorld(true); g.userData.drive(t, { speed: o.v ?? 0, dist: o.dist ?? 0, steer: o.steer || 0, rain: false, spray: false }); return g; };
const drive = (g, c, h, t, p, o = {}) => { carAt(g, p, o.ry || 0, t, o); g.userData.sitIn(c, t, o.ex || 'focus', { helmet: h, ...(o.sit || {}) }); h.visible = true; X.SEAT.set(c, g); };
// staff idle business: a weight shift and a small head turn (keeps holds alive)
const busy = (c, t, ph) => ({ tilt: 0.05 * Math.sin(t * 2.3 + ph), dy: 0.008 * Math.sin(t * 4.1 + ph) });

// ================================================================ [0] the hook: the coin, the car, the hole
const T_POUND0 = wt(0, 'pound', 0.33), T_BEAT = wt(0, 'beat', 0.36) - 0.05, T_ITS = wt(0, 'Its', 0.62) - 0.05, T_HOLE = wt(0, 'hole', 0.8);
{ const D = FM.desk, R0 = FM.ross, coinTo = fw(D.x + 0.12, D.y, D.z + 0.05), coinEnd = fw(D.x + 0.12, D.y, D.z + 0.32), DOCP = fw(D.x - 0.28, D.y + 0.001, D.z + 0.08), slide = [1.0, 1.55];
  const carP = fw(FM.car.x, 0, FM.car.z);
  // A0a: close on Ross; the coin is already flying at frame 1 and lands at 0.42 s
  shot(0, 'factory', camT(0, (t) => dolly(fw, t, 0, T_BEAT, [D.x + 0.45, 1.52, D.z + 2.55], [D.x + 0.33, 1.48, D.z + 2.2], [D.x - 0.02, 1.36, D.z - 0.3], [D.x - 0.02, 1.34, D.z - 0.3], 40)), (u, t) => {
    carAt(CAR22, carP, 0, t); put(DOC, DOCP, [0, 0.12, 0]); DOC.userData.set({ stamp: 1 });
    const pushK = ease(slide[0], slide[1], t), reach = ease(slide[0] - 0.3, slide[0], t) * (1 - ease(slide[1], slide[1] + 0.3, t)), flickUp = 1 - ease(0.0, 0.35, t);
    const cp = coinTo.clone().lerp(coinEnd, pushK); const R = reach > 0.02 ? cp.clone().add(V(0.02, 0.05, -0.04)) : fw(R0.x + 0.34, 1.0 + 0.32 * flickUp, R0.z + 0.42 - 0.1 * flickUp);
    pose(ROSS, fw(R0.x, 0, R0.z), 0, 'idle', [[-9, 'smug'], [0.4, 'grin'], [1.0, 'scheme'], [1.7, 'smug']], t, { R, hl: [-0.24, 0.98, 0.1], lean: 0.1 * reach + 0.04, tilt: 0.04 * Math.sin(t * 3), nod: -0.05 + 0.08 * ease(0.15, 0.42, t) * (1 - ease(0.6, 0.9, t)) });
    const st = COIN.userData.flip(t, -0.22, fw(R0.x + 0.36, 1.45, R0.z + 0.5), coinTo, { land: 0.64, up: 0.24, spin: 30 }); if (t > slide[0]) { COIN.position.copy(cp).add(V(0, COIN.userData.h / 2, 0)); COIN.rotation.set(0, 0, 0); COIN.updateMatrixWorld(true); } }, O({ place: 'factory09', half: 4, focusOn: ROSS }));
  fx(0.43, 'sparkle', () => coinTo.clone().add(V(0, 0.08, 0)), 0.55);
  // A0b: Ross walks to the white car and pats its nose
  const wa = fw(0.6, 0, -0.55), wb = fw(1.35, 0, -1.25), pat = [wt(0, 'whole', 0.5), wt(0, 'Formula', 0.55)];
  shot(T_BEAT, 'factory', camT(T_BEAT, (t) => dolly(fw, t, T_BEAT, T_ITS, [4.9, 1.45, 2.3], [4.4, 1.38, 2.0], [0.9, 0.9, -1.9], [0.8, 0.9, -2.0], 40)), (u, t) => {
    carAt(CAR22, carP, 0, t); const k = lin(T_BEAT, pat[0] - 0.05, t), p = wa.clone().lerp(wb, ease(0, 1, k));
    if (k < 1) X.walkTo(ROSS, wa, wb, k, 0, 1, 2.4, 'idle', 'grin', t, { still: true });
    else { const tap = Math.max(...pat.map(q => Math.max(0, 1 - Math.abs(t - q) / 0.12))); const ts = Math.abs(Math.sin((t - pat[0]) * 5.2)); pose(ROSS, wb, 2.4, 'idle', [[-9, 'grin'], [pat[1], 'happy']], t, { R: fw(1.75, 0.82 + 0.07 * tap, -1.72), hl: [-0.32, 1.0 + 0.4 * ts, 0.26], lean: 0.08 + 0.06 * Math.sin(t * 5.2), roll: 0.1 * Math.sin(t * 5.2), dy: 0.04 * ts, tilt: 0.12 * Math.sin(t * 4) }); }
    const toss = k < 1 ? 0 : Math.abs(Math.sin((t - pat[0]) * 5.2)); put(COIN, hand(ROSS, 'l').add(V(0, 0.02 + 0.2 * toss * toss, 0.03)), [PI / 2 + (k < 1 ? 0 : (t - pat[0]) * 14), 0, 0]);
    X.walkTo(STAFF_B[0], fw(-3.2, 0, -5.4), fw(3.6, 0, -5.4), lin(T_BEAT, T_ITS, t), 0, 1, -PI / 2, 'idle', 'happy', t, {}); }, O({ place: 'factory09', half: 5, focusOn: ROSS }));
  // A0c: low at the back of the car, push in; he crouches by the rear wheel with a torch; the hole lights on 'hole'
  shot(T_ITS, 'factory', camT(T_ITS, (t) => dolly(fw, t, T_ITS, TB(1), [-7.4, 0.62, -1.95], [-6.6, 0.6, -2.0], [-2.75, 0.98, -1.6], [-2.85, 0.86, -1.68], 40)), (u, t) => {
    carAt(CAR22, carP, 0, t); const g = ease(T_HOLE - 0.12, T_HOLE + 0.1, t); CAR22.userData.hole(g, t);
    const kp = fw(-3.25, 0, -1.35); pose(ROSS, kp, -1.9, 'kneel', [[-9, 'focus'], [T_HOLE - 0.05, 'realise'], [T_HOLE + 0.5, 'scheme']], t, { R: fw(-3.45, 0.62 - 0.06 * g, -1.62), hl: t > T_HOLE + 0.1 ? [-0.3, 0.9 + 0.5 * Math.abs(Math.sin((t - T_HOLE - 0.1) * 6)), 0.25] : [-0.3, 0.7, 0.2], dy: 0.03 * Math.sin(t * 7), roll: 0.1 * Math.sin((t - T_ITS) * 4.4), lean: 0.08 * Math.sin((t - T_ITS) * 3.1), tilt: 0.09 * Math.sin(t * 3), q: 0.6, fl: [-0.11, 0.05 + 0.216, 0.2], fr: [0.11, 0.07 + 0.216, -0.23] });
    const h = hand(ROSS, 'r'); put(TORCH, h.clone().add(V(0, 0.02, 0)), null); const sw = 1 - g; TORCH.lookAt(fw(-2.35 + 0.9 * sw * Math.sin((t - T_ITS) * 3.4), 0.2, -2.4 + 0.5 * sw * Math.cos((t - T_ITS) * 3.4))); TORCH.userData.beam.material.opacity = 0.16 + 0.1 * g; }, O({ place: 'factory09', half: 4, focusOn: ROSS, dofType: 'ms', expMul: 1.0 }));
  fx(T_HOLE + 0.02, 'sparkle', () => fw(-1.05, 0.3, -2.4), 0.8);
}

// ================================================================ [1] the rule book
{ const a = TB(1) - 0.04, slam = wt(1, 'Formula', 0.4) + 0.1, b = wt(1, 'written', 0.44) - 0.06, c = wt(1, 'so', 0.7) - 0.06, far = wt(1, 'far', 0.84), TBL = RM.table, bk = rw(TBL.x, TBL.y, TBL.z + 0.08);
  const BU = BOOK.userData, OP = rw(RM.official.x, 0, RM.official.z - 0.12);
  const bookAt = (t) => { const k = ease(slam - 0.32, slam, t) ; const up = 1 - k; const p = bk.clone().add(V(0, 0.36 * up + (t < slam - 0.32 ? 0.36 : 0), -0.12 * up)); return p; };
  shot(a, 'rules', camT(a, (t) => dolly(rw, t, a, b, [TBL.x + 0.55, 1.45, TBL.z + 3.1], [TBL.x + 0.45, 1.4, TBL.z + 2.75], [TBL.x, 1.3, TBL.z - 0.3], [TBL.x, 1.27, TBL.z - 0.3], 40)), (u, t) => {
    const p = bookAt(t), bob = t < slam ? 0 : Math.exp(-(t - slam) * 9) * Math.sin((t - slam) * 30) * 0.01; put(BOOK, p.clone().add(V(0, Math.max(0, bob), 0)), [0, 0, 0]);
    BU.set({ open: ease(slam + 0.25, slam + 0.7, t), page: ease(slam + 0.75, b, t) * 0.9 });
    const PW = BU.PW * 1, holdK = t < slam + 0.05 ? 1 : 1 - ease(slam + 0.05, slam + 0.3, t);
    const L = holdK > 0.5 ? p.clone().add(V(-PW * 0.42, 0.1, 0.05)) : rw(TBL.x - 0.55, 0.86, TBL.z + 0.1), R = holdK > 0.5 ? p.clone().add(V(PW * 0.42, 0.1, 0.05)) : rw(TBL.x + 0.5, 0.86 + 0.02 * Math.sin(t * 6), TBL.z + 0.15);
    pose(OFFICIAL, OP, 0, 'idle', [[-9, 'stern'], [slam, 'angry'], [slam + 0.5, 'smug']], t, { L, R, lean: 0.05 + 0.12 * ease(slam - 0.2, slam, t) * (1 - ease(slam + 0.2, slam + 0.6, t)), tilt: 0.04 * Math.sin(t * 3) }); }, O({ place: 'rules09', half: 4, xf: true, focusOn: OFFICIAL }));
  fx(slam, 'impact', () => bk.clone().add(V(0, 0.2, 0.2)), 0.9);
  // A1b: insert: pages turn, the official's finger runs along a ruler line
  shot(b, 'rules', camT(b, (t) => dolly(rw, t, b, c, [TBL.x + 0.05, TBL.y + 1.75, TBL.z + 0.95], [TBL.x + 0.04, TBL.y + 1.55, TBL.z + 0.82], [TBL.x, TBL.y, TBL.z + 0.06], [TBL.x, TBL.y, TBL.z + 0.06], 40), 'insert'), (u, t) => {
    put(BOOK, bk, [0, -PI / 2, 0]); BU.set({ open: 1, page: 0.9 + 2.1 * lin(b + 0.1, c - 0.1, t) });
    const pen = rw(TBL.x + 0.22, TBL.y + 0.17 + 0.01 * Math.sin(t * 9), TBL.z + 0.3 - 0.25 * Math.sin((t - b) * 2.4)); put(RULER, pen, [0, PI / 2 + 0.3 * Math.sin((t - b) * 2.4), 0], 0.3); }, O({ place: 'rules09', half: 3, dofType: 'insert', focusOn: null }));
  // A1c: the official kneels at a red car and runs a long rule under its floor; finger wag on 'far'
  const CP = rw(RM.car.x, 0, RM.car.z), KP = rw(RM.car.x - 0.75, 0, RM.car.z + 1.3);
  shot(c, 'rules', camT(c, (t) => dolly(rw, t, c, TB(2), [RM.car.x - 2.2, 0.95, RM.car.z + 4.6], [RM.car.x - 1.9, 0.9, RM.car.z + 4.2], [RM.car.x - 0.5, 0.72, RM.car.z + 0.7], [RM.car.x - 0.5, 0.7, RM.car.z + 0.65], 42)), (u, t) => {
    carAt(RED, CP, 0, t); const w = ease(far - 0.15, far, t) * (1 - ease(TB(2) - 0.3, TB(2), t)), slideR = 0.38 * Math.sin((t - c) * 4.2);
    const rs = rw(RM.car.x - 0.1 + slideR, 0.06, RM.car.z + 1.05); put(RULER, rs, [0, PI / 2 + 0.1, 0]);
    pose(OFFICIAL, KP, 0.35, 'kneel', [[-9, 'focus'], [far - 0.1, 'stern']], t, { L: rs.clone().add(V(0.0, 0.03, 0.12)), R: w > 0.5 ? rw(KP.x - 0.35 + 0.13 * Math.sin(t * 16), 1.25, KP.z + 0.25) : rw(KP.x - 0.3 + 0.2 * Math.sin((t - c) * 4.2), 0.85 + 0.15 * Math.abs(Math.sin((t - c) * 4.2)), KP.z - 0.1), lean: 0.14 * Math.sin((t - c) * 4.2), roll: 0.06 * Math.sin((t - c) * 4.2 + 1.2), dy: 0.02, tilt: 0.1 * Math.sin(t * 5), q: 0.6, fl: [-0.11, 0.05 + 0.216, 0.2], fr: [0.11, 0.07 + 0.216, -0.23] }); }, O({ place: 'rules09', half: 4, focusOn: OFFICIAL }));
}

// ================================================================ [2] 2008: the factory, the news, the lights go out
{ const a = TB(2) - 0.04, b = wt(2, 'Honda', 0.36) - 0.06, quit = wt(2, 'quit', 0.43), c = wt(2, 'Hundreds', 0.64) - 0.06, lostT = wt(2, 'lost', 0.85), carP = fw(FM.car.x, 0, FM.car.z);
  // A2a: busy factory round the 2008 car
  shot(a, 'factory', camT(a, (t) => dolly(fw, t, a, b, [-3.6, 1.45, 3.6], [-2.6, 1.42, 3.5], [0.2, 0.95, -1.8], [0.6, 0.95, -1.9], 44)), (u, t) => {
    carAt(HONDA, carP, 0, t); const wf = fw(1.45, 0.34, -1.6);
    pose(STAFF_H[0], fw(2.1, 0, -1.15), -2.2, 'kneel', [[-9, 'focus'], [a + 1.1, 'happy']], t, { R: wf.clone().add(V(0, 0.08, 0.32)), L: wf.clone().add(V(-0.12, 0.1, 0.36)), ...busy(STAFF_H[0], t, 1) });
    put(GUN, wf.clone().add(V(0, 0.06, 0.22)), [0, 0, (t * 40) % (2 * PI)]); HONDA.userData.wheels.spin(t * 30, 3, t);
    { const wq = fw(-2.25 + 0.06 * Math.sin(t * 9), 0.98 + 0.04 * Math.cos(t * 9), -2.2); pose(STAFF_H[1], fw(-3.05, 0, -1.75), PI / 2, 'idle', [[-9, 'focus'], [a + 1.3, 'kind']], t, { R: wq, L: fw(-2.3, 0.95, -2.6), lean: 0.08, ...busy(STAFF_H[1], t, 2) }); }
    const kx = lin(a, b, t); X.walkTo(STAFF_H[2], fw(-3.4, 0, 0.6), fw(0.8, 0, 0.8), kx, 0, 1, 0, 'hold', 'happy', t, { hl: [-0.3, 1.02, 0.5], hr: [0.3, 1.02, 0.5] });
    const hc = hand(STAFF_H[2], 'l').add(hand(STAFF_H[2], 'r')).multiplyScalar(0.5); put(TYRE, hc.add(V(0, 0.0, 0.2)), [0, PI / 2, 0]);
    pose(STAFF_H[3], fw(4.6, 0, -7.3), 0.2, 'idle', [[-9, 'focus'], [a + 0.9, 'smug']], t, { R: fw(4.6, 0.97, -8.2 + 0.03 * Math.sin(t * 14)), L: fw(4.35, 0.97, -8.15), lean: 0.1 }); }, O({ place: 'factory09', half: 6, xf: true, focusOn: STAFF_H[2], dofType: 'ws', tv: 'race' }));
  // A2b: under the wall TV: the news flips to WE QUIT on 'quit'
  const tvM = FM.tv; shot(b, 'factory', camT(b, (t) => dolly(fw, t, b, c, [tvM.x + 0.15, 1.5, tvM.z + 8.2], [tvM.x + 0.1, 1.48, tvM.z + 7.7], [tvM.x, 1.95, tvM.z + 2.2], [tvM.x, 2.0, tvM.z + 2.2], 50)), (u, t) => {
    const sh = ease(quit - 0.05, quit + 0.1, t), mv = ease(14.0, 14.2, t);
    [[STAFF_H[0], -1.05, 2.9, 'happy', 'shock', 'head'], [STAFF_H[1], 0.05, 3.3, 'kind', 'panic', 'cover'], [STAFF_H[3], 1.05, 2.8, 'smug', 'sad', 'slump']].forEach(([c, dx, dz, e0, e1, p1], i) => {
      pose(c, fw(tvM.x + dx, 0, tvM.z + dz), 0.3 * Math.sign(dx), sh > 0.5 ? p1 : 'idle', [[-9, e0], [quit + 0.04 * i, e1]], t, { turn: sh > 0.5 ? 0 : -0.6 * Math.sign(dx || 1), nod: -0.1 * (1 - sh) + 0.14 * mv * Math.sin(t * 9 + i * 2), roll: 0.12 * mv * Math.sin(t * 6.5 + i * 1.7), dy: 0.03 * mv * Math.abs(Math.sin(t * 8 + i)), tilt: 0.04 * Math.sin(t * 3 + i) + 0.2 * mv * Math.sin(t * 7 + i * 2.3) }); }); }, O({ place: 'factory09', half: 5, focusOn: STAFF_H[1], tv: (t) => (t < quit ? 'race' : 'quit') }));
  fx(quit + 0.02, 'flash', () => fw(tvM.x, tvM.y, tvM.z + 0.2), 0.8);
  // A2c: the lamp rows go out back to front; a staffer packs his box on the desk
  const D = FM.desk, lampK = (t) => 5 - 4 * lin(c + 0.35, c + 1.85, t);
  shot(c, 'factory', camT(c, (t) => dolly(fw, t, c, TB(3), [D.x + 1.2, 1.0, D.z + 3.4], [D.x + 1.0, 0.98, D.z + 3.05], [D.x - 0.6, 2.75, D.z - 6], [D.x - 0.6, 2.8, D.z - 6], 54)), (u, t) => {
    carAt(HONDA, carP, 0, t); const fl = ease(lostT - 0.2, lostT + 0.4, t), bx = fw(D.x + 0.15, D.y + 0.005, D.z + 0.02); put(BOX, bx, [0, -0.15, 0]); BOX.userData.set({ flaps: fl });
    pose(STAFF_H[2], fw(D.x + 0.15, 0, D.z - 0.62), 0, 'idle', [[-9, 'sad'], [lostT, 'worried']], t, { L: bx.clone().add(V(-0.2, 0.38 + 0.1 * Math.sin(t * 6), -0.05)), R: bx.clone().add(V(0.2, 0.36 - 0.1 * Math.sin(t * 6), -0.05)), lean: 0.09 + 0.03 * Math.sin(t * 3), roll: 0.06 * Math.sin(t * 6), nod: 0.1 });
    pose(STAFF_H[0], fw(-2.4, 0, -0.9), 0.3, 'slump', 'sad', t, { dy: -0.01 * Math.sin(t * 2) }); pose(STAFF_H[3], fw(2.5, 0, -1.0), -0.4, 'chin', [[-9, 'worried'], [c + 1.0, 'sad']], t, {}); pose(STAFF_H[1], fw(3.2, 0, -4.2), -0.2, 'head', 'panic', t, { tilt: 0.16 * Math.sin(t * 5), roll: 0.1 * Math.sin(t * 6) });
    }, O({ place: 'factory09', half: 7, focusOn: STAFF_H[2], dofType: 'ws', lamps: lampK, tv: 'off', expMulF: (t) => lerp(1, 0.7, lin(c + 0.35, c + 1.95, t)) }));
}

// ================================================================ [3] Ross buys the team for a pound, paints his name on
{ const a = TB(3) - 0.04, bought = wt(3, 'bought', 0.26), pound = wt(3, 'pound', 0.54) + 0.03, b = wt(3, 'and', 0.86) - 0.06, nameT = wt(3, 'name', 0.79), D = FM.desk, carP = fw(FM.car.x, 0, FM.car.z);
  const RP = fw(FM.ross.x - 0.1, 0, FM.ross.z), EP = fw(FM.exec.x, 0, FM.exec.z), coinDesk = fw(D.x - 0.05, D.y, D.z + 0.05);
  shot(a, 'factory', camT(a, (t) => dolly(fw, t, a, b, [D.x + 4.3, 1.42, D.z + 0.6], [D.x + 3.85, 1.4, D.z + 0.55], [D.x - 0.05, 1.42, D.z + 0.02], [D.x - 0.05, 1.4, D.z + 0.02], 44)), (u, t) => {
    carAt(CAR22, carP, 0, t); CAR22.userData.decal(0);
    const show = ease(bought - 0.1, bought + 0.2, t), slap = ease(pound - 0.16, pound, t), slid = ease(pound + 0.25, b - 0.15, t);
    const R = slap > 0.01 ? coinDesk.clone().lerp(coinDesk, 1).add(V(0, 0.05 + 0.3 * (1 - slap), 0)) : (show > 0.01 ? fw(RP.x + 0.3 + 0.08 * Math.sin(t * 7) * show, lerp(1.0, 1.42, show), RP.z + 0.3) : fw(RP.x + 0.28, 1.0 + 0.12 * Math.abs(Math.sin(t * 6)), RP.z + 0.15));
    pose(ROSS, RP, 0, 'idle', [[-9, 'kind'], [bought, 'smug'], [pound, 'grin']], t, { R, hl: [-0.25, 0.98, 0.05], lean: 0.12 * slap, nod: 0.08 * Math.sin(t * 4.5) * (1 - slap), roll: 0.08 * Math.sin(t * 4.2) * (1 - slap), dy: 0.035 * Math.abs(Math.sin(t * 5)) * (1 - slap), tilt: 0.1 * Math.sin(t * 3) });
    if (slap < 0.999) put(COIN, hand(ROSS, 'r').add(V(0, 0.04, 0.02)), [PI / 2 - 0.4, 0, 0]); else put(COIN, coinDesk.clone().add(V(0, COIN.userData.h / 2, 0)), [0, 0, 0]);
    const docP = fw(D.x + 0.35 - 0.3 * slid, D.y + 0.001, D.z + 0.25 - 0.18 * slid); put(DOC, docP, [0, PI + 0.2, 0]);
    const talkK = 1 - ease(pound - 0.2, pound, t); pose(EXEC, EP, PI, 'idle', [[-9, 'stern'], [pound + 0.02, 'shock'], [pound + 0.55, 'sad']], t, { R: slid > 0.01 && slid < 0.99 ? docP.clone().add(V(0.05, 0.04, 0.1)) : null, hr: [0.3 + 0.08 * Math.sin(t * 5.5) * talkK, 0.98 + 0.3 * talkK * Math.abs(Math.sin(t * 5.5)), 0.08 + 0.25 * talkK], hl: [-0.25 - 0.06 * talkK * Math.sin(t * 4), 0.98 + 0.22 * talkK * Math.abs(Math.sin(t * 4 + 1)), 0.05 + 0.2 * talkK], roll: 0.1 * talkK * Math.sin(t * 3.6), dy: 0.02 * talkK * Math.abs(Math.sin(t * 5.5)), turn: 0.35 * talkK * Math.sin(t * 2.2), lean: 0.1 * Math.sin(PI * slid), nod: 0.12 * ease(pound, pound + 0.2, t), tilt: -0.04 * Math.sin(t * 3) });
    X.walkTo(STAFF_B[1], fw(D.x - 3.6, 0, D.z - 3.4), fw(D.x - 3.6, 0, D.z + 3.6), lin(a, b, t), 0, 1, 0, 'hold', 'focus', t, { hl: [-0.3, 1.02, 0.5], hr: [0.3, 1.02, 0.5] }); put(TYRE, hand(STAFF_B[1], 'l').add(hand(STAFF_B[1], 'r')).multiplyScalar(0.5).add(V(0, 0, 0.2)), [0, 0, 0]); }, O({ place: 'factory09', half: 4, xf: true, focusOn: ROSS,
    dofSeq: [[a, 'ms']] }));
  fx(pound + 0.01, 'impact', () => coinDesk.clone().add(V(0, 0.1, 0)), 0.7);
  // A3b: the roller paints BRAWN on the sidepod, front to back; staff cheer behind the car
  const k0 = b + 0.12, k1 = nameT + 0.25, rollAt = (k) => CAR22.localToWorld(V(lerp(-0.9, 0.6, k), 0.47, 0.72));
  shot(b, 'factory', camT(b, (t) => dolly(fw, t, b, TB(4), [3.3, 1.35, 1.2], [2.95, 1.3, 0.95], [-0.05, 0.95, -1.4], [-0.2, 0.95, -1.45], 46)), (u, t) => {
    carAt(CAR22, carP, 0, t); const k = lin(k0, k1, t); CAR22.userData.decal(k); const head = rollAt(k);
    put(ROLLER, head.clone().add(V(0, -0.06, 0.12)), [0.35, 0, 0]); const grip = ROLLER.localToWorld(ROLLER.userData.grip.clone());
    pose(ROSS, fw(lerp(-0.9, 0.4, ease(k0 - 0.1, k1, t)), 0, -0.85), PI - 0.5, 'idle', [[-9, 'focus'], [nameT - 0.1, 'grin']], t, { R: grip, L: grip.clone().add(V(0.05, -0.12, 0.02)), lean: 0.1 });
    const ch = ease(nameT - 0.2, nameT, t); STAFF_B.slice(0, 3).forEach((c, i) => pose(c, fw(-2.4 + i * 2.2, 0, -4.4 - (i % 2) * 0.5), 0, ch > 0.5 ? 'cheer' : 'idle', [[-9, 'smug'], [nameT + 0.05 * i, 'laugh']], t, { ph: i, dy: ch * 0.08 * Math.abs(Math.sin(t * 7 + i)) })); }, O({ place: 'factory09', half: 5, focusOn: ROSS, lamps: 5, tv: 'logo' }));
  fx(k1, 'sparkle', () => CAR22.localToWorld(V(-0.15, 0.6, 0.8)), 0.8);
}

// ================================================================ [4] Melbourne, race 1: first and second; the rival boss
{ const a = TB(4) - 0.04, b = wt(4, 'his', 0.32) - 0.06, first = wt(4, 'first', 0.55, 2), second = wt(4, 'second', 0.65), c = wt(4, 'That', 0.71) - 0.1, V0 = 40;
  const z22 = -3.4, z23 = -1.3, x22 = (t) => V0 * (t - first), x23 = (t) => V0 * (t - second);
  const pair = (t, o = {}) => { drive(CAR22, BUTTON, HELM22, t, mw(x22(t), 0, z22), { v: V0, dist: x22(t), ex: o.ex22 || 'focus', sit: o.sit22 }); drive(CAR23, RUBENS, HELM23, t, mw(x23(t) - (o.gap || 0), 0, z23), { v: V0, dist: x23(t), ex: 'focus' }); };
  // A4a: low, tracking beside the two cars down the straight (camera runs a little slower than the cars)
  shot(a, 'melb', camT(a, (t) => { const x = x22(t); return { p: mw(x + 4.6 - 2.2 * (t - a), 0.42, -7.3), l: mw(x + 0.2, 0.55, z22 + 0.4), fov: 42 }; }, 'ms'), (u, t) => { pair(t, { gap: 6 }); }, O({ place: 'melb09', half: 10, xf: true, focusOn: BUTTON, dofType: 'ms', crowd: 0.7 }));
  // A4b: at the line: #22 on 'first', #23 on 'second', the crew leaps on the pit wall
  shot(b, 'melb', camT(b, (t) => dolly(mw, t, b, c, [6.2, 0.62, -7.8], [5.8, 0.6, -7.7], [-6, 0.95, 0.5], [-6, 1.0, 0.6], 56), 'ws'), (u, t) => { pair(t, { ex22: t > first ? 'laugh' : 'focus', sit22: t > first ? { hl: 'fist' } : {} });
    const up = ease(first - 0.05, first + 0.1, t); [ROSS, ...STAFF_B].forEach((p, i) => { const x = -9.2 + i * 1.3, j = up * Math.abs(Math.sin((t - first) * 7 + i * 0.9)) * 0.3; pose(p, mw(x, 0.13, 4.25), PI, up > 0.5 ? 'cheer' : 'idle', [[-9, 'focus'], [first + 0.03 * i, i ? 'laugh' : 'happy']], t, { dy: j, ph: i }); }); }, O({ place: 'melb09', half: 12, focusOn: ROSS, dofType: 'ws', crowd: (t) => (t > first ? 1 : 0.6), flag: 'chequered' }));
  fx(first + 0.02, 'sparkle', () => mw(0, 1.6, z22), 0.9);
  // A4c: the rival boss storms up the pit lane: "That car is illegal!"
  const RV = RIVALS[0], tk = X.talk('rival'), il = wt(4, 'illegal', 0.85), BP0 = mw(-6, 0, 10.4), BP1 = mw(-6, 0, 8.3);
  shot(c, 'melb', camT(c, (t) => dolly(mw, t, c, TB(5), [-5.45, 1.55, 5.0], [-5.55, 1.53, 5.3], [-6.0, 1.45, 8.4], [-6.0, 1.43, 8.4], 40)), (u, t) => {
    RV.setTalk(tk); const k = lin(c, c + 0.4, t); const jab = Math.sin(t * 11);
    if (k < 1) X.walkTo(RV, BP0, BP1, k, 0, 1, PI, 'point', 'angry', t, { talk: 0 }); else pose(RV, BP1, PI, 'point', [[-9, 'angry'], [il, 'shock'], [il + 0.4, 'angry']], t, { hr: [0.36 + 0.05 * jab, 1.38 + 0.06 * jab, 0.6], lean: 0.08 + 0.04 * Math.max(0, jab), dy: 0.012 * Math.abs(jab), tilt: 0.05 * Math.sin(t * 7) });
    pose(STAFF_B[3], mw(-4.2, 0, 11.6), PI - 0.3, 'chin', [[-9, 'sceptical'], [il, 'smug']], t, {}); }, O({ place: 'melb09', half: 5, focusOn: RV, crowd: 0.5 }));
}

// ================================================================ [5] six wins in seven; to court
{ const a = TB(5) - 0.04, b = wt(5, 'won', 0.29) - 0.06, c = wt(5, 'Three', 0.65) - 0.08, sixT = wt(5, 'six', 0.35), PD = MM.podium.map(q => mw(q.x, q.y, q.z));
  // A5a: the podium, Button sprays the champagne at the lens
  shot(a, 'melb', camT(a, (t) => ((t) => { const P0 = MM.podium[0]; return dolly(mw, t, a, b, [P0.x - 0.3, 2.1, P0.z - 4.9], [P0.x - 0.4, 2.05, P0.z - 4.5], [P0.x - 0.5, 2.2, P0.z], [P0.x - 0.5, 2.25, P0.z], 44); })(t)), (u, t) => {
    const sp = ease(a + 0.15, a + 0.45, t), sw = Math.sin(t * 5) * 0.12;
    pose(BUTTON, PD[0], PI, 'idle', [[-9, 'grin'], [a + 0.5, 'laugh']], t, { L: PD[0].clone().add(V(-0.14 + sw, 1.25 + 0.15 * sp, -0.38)), R: PD[0].clone().add(V(0.04 + sw, 1.1 + 0.12 * sp, -0.4)), dy: 0.03 * Math.abs(Math.sin(t * 6)) });
    const hl = hand(BUTTON, 'l'), hr = hand(BUTTON, 'r'), mid = hl.clone().add(hr).multiplyScalar(0.5); put(CHAMP, mid.add(V(0, -0.06, 0)), null); CHAMP.lookAt(PD[0].clone().add(V(0.6 + 2 * sw, 3.3, -4))); CHAMP.rotateX(PI / 2); CHAMP.userData.spray(t, sp);
    pose(RUBENS, PD[1], PI, 'cheer', [[-9, 'happy'], [a + 0.7, 'laugh']], t, { ph: 1, dy: 0.05 * Math.abs(Math.sin(t * 7)) }); pose(RIVALS[2], PD[2], PI, 'idle', [[-9, 'sceptical'], [a + 0.8, 'angry']], t, { tilt: 0.05 * Math.sin(t * 3) }); }, O({ place: 'melb09', half: 6, xf: true, focusOn: BUTTON, crowd: 0.9 }));
  // A5b: the trophy shelf: one cup lands per beat, WINS 1..6
  const T6 = [b + 0.1, wt(5, 'six', 0.35), wt(5, 'of', 0.4), wt(5, 'first', 0.45, 1), wt(5, 'seven', 0.5), wt(5, 'races', 0.55)].map((q, i) => (i ? q : Math.min(q, sixT - 0.18)));
  const TS = FM.trophy, slot = (i) => fw(TS[i].x, TS[i].y, TS[i].z);
  { const prev = X.chipFn; X.chipFn = (t) => { if (t >= b && t < c - 0.05) { let n = 0; T6.forEach(q => { if (t >= q) n = Math.max(n, T6.indexOf(q) + 1); }); return n ? ['WINS *' + n + '*', 1] : null; } return prev ? prev(t) : null; }; }
  shot(b, 'factory', camT(b, (t) => dolly(fw, t, b, c, [-8.0, 1.58, -5.2], [-8.25, 1.55, -5.5], [-11.0, 1.38, -8.5], [-11.1, 1.38, -8.5], 46)), (u, t) => {
    T6.forEach((q, i) => { const k = ease(q - 0.14, q, t); if (k <= 0) return; const s = slot(i), bounce = Math.max(0, Math.sin(clamp((t - q) / 0.2) * PI)) * 0.03; put(TROPHIES[i], s.clone().add(V(0, 0.45 * (1 - k) + bounce, 0)), [0, 0.3 * (1 - k), 0], 1.0); });
    let n = 0; T6.forEach((q, i) => { if (t >= q - 0.1) n = i; }); const tg = slot(Math.min(6, n));
    pose(BUTTON, fw(TS[3].x + 0.55, 0, TS[3].z + 1.15), 0.4, 'idle', [[-9, 'grin'], [T6[2], 'laugh'], [T6[4], 'grin']], t, { R: tg.clone().add(V(0.25, 0.25, 0.35)), hl: [-0.26, 0.98, 0.05], dy: 0.02 * Math.abs(Math.sin(t * 5)), tilt: 0.05 * Math.sin(t * 3) }); }, O({ place: 'factory09', half: 4, focusOn: BUTTON, lamps: 5, tv: 'logo' }));
  [0, 5].forEach((i) => fx(T6[i] + 0.01, 'sparkle', () => slot(i).clone().add(V(0, 0.4, 0.1)), 0.5));
  // A5c: the courtroom doors burst open; three rival bosses march down the aisle with papers
  const dOpen = c + 0.12, ent = (i) => dOpen + 0.08 + 0.12 * i;
  shot(c, 'court', camT(c, (t) => dolly(cw, t, c, TB(6), [0.55, 1.55, 0.6], [0.5, 1.5, 0.95], [0.0, 1.45, 5.5], [0.0, 1.45, 5.3], 46)), (u, t) => {
    COURT.userData.doors(ease(dOpen - 0.05, dOpen + 0.2, t));
    RIVALS.forEach((rv, i) => { const x = [0, -0.55, 0.55][i], z0 = 7.4 + (i ? 0.6 : 0), z1 = 3.4 + (i ? 0.7 : 0), dur = 1.1, k = lin(ent(i), ent(i) + dur, t), A_ = cw(x, 0, z0), B_ = cw(x, 0, z1);
      if (k < 1) X.walkTo(rv, A_, B_, k, 0, 1, PI, 'raise', 'angry', t, { hr: [0.36, 1.82 + 0.04 * Math.sin(t * 8 + i), 0.2] }); else pose(rv, B_, PI, 'raise', [[-9, 'angry'], [TB(6) - 0.4, 'smug']], t, { hr: [0.36, 1.86, 0.2], dy: 0.01 * Math.sin(t * 6 + i) });
      const h = hand(rv, 'r'); put(PAPERS[i], h.clone().add(V(0, 0.1, 0.02)), [0, PI, 0.1 * Math.sin(t * 5 + i)]); }); }, O({ place: 'court09', half: 6, xf: true, focusOn: RIVALS[0], dofType: 'ms' }));
  fx(dOpen + 0.1, 'impact', () => cw(0, 1.4, 6.3), 0.8);
}

// ---------------------------------------------------------------- per-shot extras the page does not know: lamps / tv / exposure / flag
{ const own = X.S.filter(s => s.place); for (const s of own) { const act = s.act; s.act = (u, t) => { if (s.expMulF) s.expMul = s.expMulF(t); if (s.flag) MELB.userData.marshalFlag(s.flag); else if (s.place === 'melb09') MELB.userData.marshalFlag(null); return act(u, t); }; } }
// a stand-in for B's shots until shots_b.js lands: Ross at the desk in the factory
const stub = (t0, t1) => shot(t0, 'factory', camT(t0, (t) => dolly(fw, t, t0, t1, [FM.desk.x + 0.4, 1.4, FM.desk.z + 2.4], [FM.desk.x + 0.3, 1.36, FM.desk.z + 2.0], [FM.desk.x, 1.25, FM.desk.z - 0.4], [FM.desk.x, 1.22, FM.desk.z - 0.4], 40)), (u, t) => {
  carAt(CAR22, fw(FM.car.x, 0, FM.car.z), 0, t); pose(ROSS, fw(FM.ross.x, 0, FM.ross.z), 0, 'idle', 'smug', t, { R: fw(FM.ross.x + 0.3, 1.3 + 0.05 * Math.sin(t * 3), FM.ross.z + 0.4) }); put(COIN, hand(ROSS, 'r').add(V(0, 0.05, 0.02)), [PI / 2, 0, 0]); }, O({ place: 'factory09', half: 4, xf: true, focusOn: ROSS }));
PA.helpers = { reset, W: Wof, fw, rw, cw, mw, arcC, dolly, camT, wt, O, pose, put, carAt, drive, inv: BR.inv, busy, stub, lin };
PA.T = { T_BEAT, T_ITS, T_HOLE };
}
