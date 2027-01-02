// Ep 058 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t.
// Every hold has a linear camera move (tracking, arc or push), so measure.py never counts it as still.
// [0] A1 frame 1: the hero racing in the tuck on the banked track, front three-quarter, tracking (board behind);
//     A1b ('made', kitchen) the washing machine door swings open on 'washing', the bike pops up beside it on 'machine';
//     A1c ('And', velodrome) the officials' table: one stamp slams BANNED on 'ban', the second on 'twice'.
// [1] A2a the big board: TIME 60:00, the hero sweeping past under it; A2b ('Ride') tracking alongside, the clock runs down and the
//     km roll; A2c ('alone') high over the whole velodrome: one rider on the boards.
// [2] A3a (wind lab) money notes blow down the tunnel past a team rider on a carbon bike; A3b ('Carbon') arc round the bike in the
//     smoke lines, on to the scientists at their laptops on 'scientists'.
// [3] (1993) A4 the tenement at night, a lit window; a blur flight in through it to the hero at the kitchen table: an empty wallet
//     on 'money'; A4b ('So') he saws a tube at the bench, the frame in the vice behind.
// [4] A5a he pulls the drum out of the old washing machine; A5b ('washing') insert: the bearing lifted out; A5c ('The' frame) the
//     narrow frame in the vice, the camera swinging round to its front; A5d ('his') on the track, low in front: knees pumping past it.
// [5] A6a tracking him in the tuck along the straight; A6b ('Folded') side profile: the egg; A6c ('arms') front close: arms under his
//     chest; A6d ('so') the wind lines slide over his back.
// [6] (NORWAY) A7a the first try: he slows, head drops, the board stops short of the record; A7b ('He', hotel) on the bed edge, the
//     clock flips to morning; A7c ('and') next morning flat out, the board rolls to 51.596 on 'six'; A7d ('A') he sits up, fist up,
//     the crowd on its feet.
// Cast: flat stick figures (World of How is stick figures only, george 1 Jan 2027): makeSticky with rich faces, flatcast.js keeps the old
// place / walkTo calls (hands keyed in the frame they were written for, settled after the act); riders go on their bikes with OB.flatRide.
// Registered on X.P058 for shots_b.js: { OB, G (velodrome), KF (kitchen), LAB, HOTEL, HERO, RIVAL (lab rider), OFF [2], SCI [2],
//   BIKE (home-made), CARBON, props { WIND, WIND2, NOTES, SHEET, WALLET, BEARING, POPBIKE }, helpers { onTrack, trackCam, raw, lin,
//   arcC, loc, board, mmss, offAt, SPEED, ... }, hook { cam(t), u0 }, T, bounds }
import * as OB from '../../prototypes/ricks-look/obree1993.js';
import { flatify } from '../../prototypes/ricks-look/flatcast.js';
const TRK = OB.TRACK, TAU = Math.PI * 2;

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, FLY, fx } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P058 = X.P058 || {}; X.P058.OB = OB;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ws') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const pullC = (c, k = 1, dy = 0) => { c.p.sub(c.l).multiplyScalar(k).add(c.l); c.p.y += dy; c.l.y += dy; return c; };   // flat cast: back off / lift for the big heads
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1; };
// orbit of the eye P about the look point L (set coords via W): dAz radians across [ta, tb], push = share of the distance closed
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38, dof: o.dof }; };
// a world point as a person's root-local hand target (people3d o.hl / o.hr)
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };

// ---------------- sets ----------------
const G = X.SETS.velo || X.addSet('velo', OB.velodrome(THREE)); G.userData.cam = cam;
const KF = X.SETS.flat || X.addSet('flat', await OB.kitchenFlat(THREE));
const LAB = X.SETS.lab || X.addSet('lab', await OB.windLab(THREE));
const HOTEL = X.SETS.hotel || X.addSet('hotel', OB.hotelRoom(THREE));
const GW = (x, y, z) => wp(G, V(x, y, z)), KW = (x, y, z) => wp(KF, V(x, y, z)), LW = (x, y, z) => wp(LAB, V(x, y, z)), HW = (x, y, z) => wp(HOTEL, V(x, y, z));
const GM = G.userData.marks, KM = KF.userData.marks, LM = LAB.userData.marks, HM = HOTEL.userData.marks;
Object.assign(X.P058, { G, KF, LAB, HOTEL, names: { velo: 'velo', flat: 'flat', lab: 'lab', hotel: 'hotel' } });

// ---------------- cast ----------------
// flat cast: invented, generic people (no likenesses). The hero in a plain blue racing skinsuit, the rival in black.
const FLATSPEC = {
  hero: () => ({ seed: 581, hat: 'none', hair: '#6a3e22', hairStyle: 'side', brows: 'thick', browC: '#4a2a16', stubble: true, wide: 0.96, costume: { base: '#2457c8', collar: '#1a3f96', trim: '#f4f2ea', seed: 581 }, sleeve: '#2457c8', legC: '#1a2a5a', shoe: '#f2f2ec' }),
  heroGold: () => ({ seed: 581, hat: 'none', hair: '#6a3e22', hairStyle: 'side', brows: 'thick', browC: '#4a2a16', stubble: true, wide: 0.96, costume: { base: '#ffc21c', collar: '#d89a10', trim: '#f4f2ea', seed: 581 }, sleeve: '#ffc21c', legC: '#2a2a30', shoe: '#f2f2ec' }),
  rival: () => ({ seed: 582, hat: 'none', hair: '#d8b070', hairStyle: 'side', brows: 'thick', browC: '#a88040', wide: 1.0, costume: { base: '#1e1e26', collar: '#e8261c', trim: '#e8261c', seed: 582 }, sleeve: '#1e1e26', legC: '#1e1e26', shoe: '#f2f2ec' }),
  official: (i) => [{ seed: 583, hat: 'none', hair: '#8a8680', hairStyle: 'side', brows: 'bushy', browC: '#6a6660', glasses: true, wide: 1.1, costume: { base: '#f4f2ea', coat: '#2a3450', lapels: '#1c2440', neckerchief: '#8a1a2a', buttons: '#d8c07a', seed: 583 }, sleeve: '#2a3450', legC: '#2a2e3a', shoe: '#1a1416' },
    { seed: 584, hat: 'none', hair: '#2a1a12', hairStyle: 'side', brows: 'thick', tache: true, tacheC: '#2a1a12', wide: 1.06, costume: { base: '#f4f2ea', coat: '#4a4e58', lapels: '#3a3e48', neckerchief: '#2a4a8a', buttons: '#2a2a2e', seed: 584 }, sleeve: '#4a4e58', legC: '#3a3e48', shoe: '#1a1416' }][i % 2],
  sci: (i) => [{ seed: 586, hat: 'none', hair: '#2a1a12', hairStyle: 'bun', brows: 'thick', glasses: true, wide: 0.94, costume: { base: '#f2f4f6', coat: '#f2f4f6', lapels: '#d8dce2', patch: '#3a7ad8', seed: 586 }, sleeve: '#f2f4f6', legC: '#2a2a34', shoe: '#2a1e1a' },
    { seed: 587, hat: 'none', hair: '#7a4a2c', hairStyle: 'side', brows: 'thick', beard: '#7a4a2c', wide: 1.04, costume: { base: '#f2f4f6', coat: '#f2f4f6', lapels: '#d8dce2', patch: '#e8a62a', seed: 587 }, sleeve: '#f2f4f6', legC: '#3a4458', shoe: '#2a1e1a' }][i % 2],
  fan: (i) => [{ seed: 590, hat: 'none', hair: '#c89858', hairStyle: 'bob', brows: 'thick', wide: 0.94, costume: { base: '#e86a8a', seed: 590 }, sleeve: '#e86a8a', legC: '#2a2a34', shoe: '#2a1e1a' },
    { seed: 591, hat: 'flatcap', hatC: '#3a3a40', hair: '#3a2416', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.04, costume: { base: '#3a7a5a', seed: 591 }, sleeve: '#3a7a5a', legC: '#3a3a44', shoe: '#2a1e1a' }][i % 2],
  // shots_b.js: the chief official, the two seated jury members, two rival riders, the bake-off baker and judges, a mum and her kid
  chief: () => ({ seed: 5801, hat: 'none', hair: '#b8b4ac', hairStyle: 'side', brows: 'bushy', browC: '#8a8680', glasses: true, wide: 1.12, costume: { base: '#f4f2ea', coat: '#3a3e48', lapels: '#2a2e38', neckerchief: '#c8302e', buttons: '#d8c07a', seed: 5801 }, sleeve: '#3a3e48', legC: '#2a2e38', shoe: '#1a1416' }),
  offL: () => ({ seed: 5802, hat: 'none', hair: '#2a1a14', hairStyle: 'bun', brows: 'thick', wide: 0.94, costume: { base: '#f4f2ea', coat: '#22345c', lapels: '#182646', neckerchief: '#d8b040', buttons: '#d8c07a', seed: 5802 }, sleeve: '#22345c', legC: '#22283a', shoe: '#1a1416' }),
  offR: () => ({ seed: 5803, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', tache: true, tacheC: '#1a1214', wide: 1.08, costume: { base: '#f4f2ea', coat: '#5a3a2a', lapels: '#4a2a1c', neckerchief: '#2a4a8a', buttons: '#2a2a2e', seed: 5803 }, sleeve: '#5a3a2a', legC: '#3a3040', shoe: '#1a1416' }),
  rider2: () => ({ seed: 5804, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', wide: 1.0, costume: { base: '#d8261c', collar: '#a81a12', trim: '#f4f2ea', seed: 5804 }, sleeve: '#d8261c', legC: '#2a2a30', shoe: '#f2f2ec' }),
  rider3: () => ({ seed: 5805, hat: 'none', hair: '#a8582a', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.0, costume: { base: '#1f8a4a', collar: '#166a38', trim: '#f4f2ea', seed: 5805 }, sleeve: '#1f8a4a', legC: '#2a2a30', shoe: '#f2f2ec' }),
  baker: () => ({ seed: 5806, hat: 'none', hair: '#c89858', hairStyle: 'bob', brows: 'thick', wide: 0.96, costume: { base: '#e86a8a', apron: '#f4f1ea', seed: 5806 }, sleeve: '#e86a8a', legC: '#2a2a34', shoe: '#2a1e1a' }),
  judgeA: () => ({ seed: 5807, hat: 'none', hair: '#3a2416', hairStyle: 'bun', brows: 'thick', glasses: true, wide: 0.94, costume: { base: '#7a3a6a', coat: '#6a2c5c', lapels: '#4a1e40', buttons: '#e8d8a0', seed: 5807 }, sleeve: '#6a2c5c', legC: '#2a2a34', shoe: '#2a1e1a' }),
  judgeB: () => ({ seed: 5808, hat: 'none', hair: '#8a8a88', hairStyle: 'side', brows: 'bushy', browC: '#7a7470', beard: '#8a8a88', wide: 1.1, costume: { base: '#3a6ab8', collar: '#f4f2ea', seed: 5808 }, sleeve: '#3a6ab8', legC: '#3a3a44', shoe: '#2a1e1a' }),
  mum: () => ({ seed: 5809, hat: 'none', hair: '#8a4a2a', hairStyle: 'bob', brows: 'thick', wide: 0.94, costume: { base: '#2c8c8a', seed: 5809 }, sleeve: '#2c8c8a', legC: '#2a2a34', shoe: '#2a1e1a' }),
  kid: () => ({ seed: 5810, hat: 'none', hair: '#2a1a12', hairStyle: 'bowl', brows: 'thick', wide: 0.92, costume: { base: '#f2c230', stripes: '#d8261c', seed: 5810 }, sleeve: '#f2c230', legC: '#3a4458', shoe: '#eeeee8', sc: 0.78 }) };
const flat = (role, i = 0) => { const { sc = 1, ...sp } = FLATSPEC[role](i), c = flatify(THREE, X.makeSticky(THREE, { bean: true, rich: X.RICH, ...sp }), { cam }); c.root.scale.setScalar(sc); c.role = role; c.qaName = role + (i ? i : ''); return X.addCast(c); };
X.P058.flat = flat;
const mkp = (role, o = {}) => flat(role, o.i || 0);
const HERO = mkp('hero'), RIVAL = mkp('rival'), OFF = [0, 1].map(i => mkp('official', { i })), SCI = [0, 1].map(i => mkp('sci', { i }));
Object.assign(X.P058, { HERO, RIVAL, OFF, SCI, cast: [HERO, RIVAL, ...OFF, ...SCI] });

// ---------------- props ----------------
const BIKE = X.addProp(OB.homeBike(THREE)), CARBON = X.addProp(OB.carbonBike(THREE));
const WIND = X.addProp(OB.streamlines(THREE)), WIND2 = X.addProp(OB.streamlines(THREE, { n: 9, profile: [[0, 1.1, 2.6], [0, 1.18, 1.0], [0, 1.42, 0.55], [0, 1.44, 0.15], [0, 1.36, -0.25], [0, 1.2, -0.65], [0, 1.05, -1.6]] }));
const NOTES = X.addProp(OB.notes(THREE, 46)), SHEET = X.addProp(OB.bannedSheet(THREE)), WALLET = X.addProp(OB.wallet(THREE)), BEARING = X.addProp(OB.bearing(THREE, { s: 1.6 }));
const POPBIKE = X.addProp(OB.homeBike(THREE));
Object.assign(X.P058, { BIKE, CARBON, props: { WIND, WIND2, NOTES, SHEET, WALLET, BEARING, POPBIKE } });

// ---------------- helpers ----------------
const SPEED = 14.3;   // m/s: 51.6 km in an hour
const props0 = () => { for (const c of X.CAST) { c.turn = null; c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); }
  KF.userData.washer.userData.set({}); KF.userData.washer.userData.bearingG.visible = true; KF.userData.frame.visible = true; G.userData.stamps.forEach((s, i) => { s.position.set(i ? 0.95 : -0.2, 0.79, i ? -0.15 : 0.1); s.rotation.set(0, 0, 0); }); };
// the hero (or another rider) on the track at u; the bike is placed first, the pose reads its cranks
const onTrack = (t, u, o = {}) => { const bike = o.bike || BIKE, who = o.who || HERO, q = OB.ride(bike, G, u, o.v ?? 0.3, u);
  OB.flatRide(who, bike, t, o.mode || 'tuck', { cam, look: o.look ?? 0, drop: o.drop ?? 0, expr: o.expr || 'focus', raise: o.raise, raiseK: o.raiseK, hands: o.hands }); return q; };
// a camera in the rider's moving frame: [ahead, out (metres up the bank from his line; < 0 toward the infield), up (above the boards)]
const trackCam = (u, eye, look, fov = 38, dof) => { const at = (o) => { const q = OB.trackAt(u + o[0], 0.3 + o[1]); return V(q.p[0], q.p[1] + o[2], q.p[2]); };
  if (window.DBGC) return { p: G.localToWorld(at(window.DBGC[0])), l: G.localToWorld(at(window.DBGC[1])), fov: window.DBGC[2] || fov, dof: 0 };   // debug: INIT='window.DBGC=[[a,o,u],[a,o,u],fov]'
  // flat cast: the big painted head rides ~0.3 m higher than the old 3D rider's, so every track camera looks 0.2 m higher and backs off 25%
  const l = G.localToWorld(at(look)).add(V(0, 0.2, 0)), p = G.localToWorld(at(eye)).add(V(0, 0.2, 0)); p.sub(l).multiplyScalar(1.25).add(l); return { p, l, fov, dof }; };
const board = (st) => G.userData.board.set(st);
const clockSec = (s) => G.userData.clock.set(s);
const mmss = (sec) => { sec = Math.max(0, sec); const m = Math.floor(sec / 60), s = Math.floor(sec % 60); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
const SEAT_OFF = (i) => wp(G, GM.official[i]);

// ---------------- key times ----------------
const T = { b0: 0, made0: wt(0, 'made', 0.41), washing0: wt(0, 'washing', 0.5), machine0: wt(0, 'machine', 0.57), And0: wt(0, 'And', 0.65), ban0: wt(0, 'ban', 0.87), twice0: wt(0, 'twice', 0.93),
  b1: TB(1), hour1: wt(1, 'hour', 0.17), Ride1: wt(1, 'Ride', 0.4), one1: wt(1, 'one', 0.65), alone1: wt(1, 'alone', 0.75),
  b2: TB(2), fortunes2: wt(2, 'fortunes', 0.15), Carbon2: wt(2, 'Carbon', 0.47), wind2: wt(2, 'wind', 0.67), scientists2: wt(2, 'scientists', 0.85),
  b3: TB(3), had3: wt(3, 'had', 0.29), money3: wt(3, 'money', 0.51), So3: wt(3, 'So', 0.63), built3: wt(3, 'built', 0.71), home3: wt(3, 'home', 0.93),
  b4: TB(4), bearings4: wt(4, 'bearings', 0.04), washing4: wt(4, 'washing', 0.29), The4: wt(4, 'The', 0.46, 2), narrow4: wt(4, 'narrow', 0.6), his4: wt(4, 'his', 0.7), knees4: wt(4, 'knees', 0.79),
  b5: TB(5), Folded5: wt(5, 'Folded', 0.29), egg5: wt(5, 'egg', 0.45), arms5: wt(5, 'arms', 0.5), so5: wt(5, 'so', 0.73), wind5: wt(5, 'wind', 0.79),
  b6: TB(6), failed6: wt(6, 'failed', 0.12), He6: wt(6, 'He', 0.21), morning6: wt(6, 'morning', 0.4), and6: wt(6, 'and', 0.47), fifty6: wt(6, 'fifty', 0.53), six6: wt(6, 'six', 0.64), A6: wt(6, 'A', 0.8), record6: wt(6, 'record', 0.9), b7: TB(7) };
X.P058.T = T;
// shot boundaries per beat: the ideal word cuts, pushed so every shot lasts at least MIN s
const MIN = 1.2, fit = (b) => { const r = b.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = Math.max(r[i], r[i - 1] + MIN); for (let i = r.length - 2; i > 0; i--) r[i] = Math.min(r[i], r[i + 1] - MIN); return r; };
const B0 = fit([0, T.made0 - 0.05, T.And0 - 0.05, T.b1]), B1 = fit([T.b1, T.Ride1 - 0.05, T.alone1 - 0.05, T.b2]), B2 = fit([T.b2, T.Carbon2 - 0.05, T.scientists2 - 0.05, T.b3]), B3 = fit([T.b3, T.So3 - 0.05, T.b4]);
const B4 = fit([T.b4, T.washing4 - 0.05, T.The4 - 0.05, T.his4 - 0.05, T.b5]), B5 = fit([T.b5, T.Folded5 - 0.05, T.arms5 - 0.05, T.so5 - 0.05, T.b6]), B6 = fit([T.b6, T.He6 - 0.05, T.and6 - 0.05, T.A6 - 0.05, T.b7]);
X.P058.bounds = { B0, B1, B2, B3, B4, B5, B6 };

// ================= BEAT 0: "How did this man break a world record on a bike made from a washing machine? And why did the officials ban him, twice?"
// A1 (0 - 'made'): frame 1. The hero in the tuck, front three-quarter from up the bank, the camera tracking with him and sliding back
// toward his side; the big board falls away behind him.
const HOOK_U = 14;
const hookCam = (t, t0 = 0) => { const k = lin(t0, t0 + 2.8, t), u = HOOK_U + SPEED * (t - t0); return trackCam(u, [lerp(3.3, 2.3, k), lerp(1.55, 1.95, k), lerp(1.05, 1.0, k)], [0.3, 0.05, 0.82], 38); };
{ const t0 = B0[0], t1 = B0[1];
  shot(t0, 'in', raw(t0, (t) => hookCam(t, t0), 'ms'),
    (u, t) => { props0(); onTrack(t, HOOK_U + SPEED * (t - t0), { look: 0.3, expr: 'grit' }); board({ time: mmss(2400 + t * 3), km: 34.105 + t * 0.0143, record: '51.151' }); clockSec(2400 + t); },
    S_('velo', { focusOn: HERO, dofType: 'ms', crowd: { cheer: 0.35, fill: 0.85 } })); }
X.P058.hook = { cam: hookCam, u0: HOOK_U };
// A1b ('made' - 'And'): kitchen at night: a push in on the old washing machine; the door swings open on 'washing', the home-made bike
// pops up beside it on 'machine' (a sparkle), as if it came out of it.
{ const t0 = B0[1], t1 = B0[2], WM = KF.userData.washer;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1 + 0.2, t); return { p: KW(lerp(-0.55, -0.25, k), lerp(1.15, 1.05, k), lerp(-0.4, -0.15, k)), l: KW(1.4, 0.62, lerp(0.62, 0.66, k)), fov: 44, dof: 0 }; }, 'ms'),
    (u, t) => { props0(); WM.userData.set({ door: ease(T.washing0 - 0.05, T.washing0 + 0.35, t) }); const s = pop(T.machine0, t, 0.28);
      POPBIKE.visible = s > 0.001; POPBIKE.position.copy(KW(1.15, 0, 0.95)); POPBIKE.rotation.set(0, -Math.PI / 2 + 0.45, 0); POPBIKE.scale.setScalar(Math.max(0.001, s * 0.92)); POPBIKE.userData.ride((t - t0) * 0.6); },
    S_('flat', { xf: true, dofType: 'ms' }));
  fx(T.machine0 + 0.05, 'sparkle', () => KW(1.15, 1.0, 0.95), 0.9); }
// A1c ('And' - beat 1): the officials' table by the track: the first official slams his stamp down on 'ban', the second on 'twice';
// the sheet between them shows BANNED, then BANNED again. A slow arc round the table.
const offAt = (t, i, slamT, o = {}) => { const tg = G.userData.table, st = G.userData.stamps[i], pos = SEAT_OFF(i), yaw = -Math.PI / 2;
  // stamp path in table space: lifted high before the slam, down on the sheet at slamT, then up a little
  const up = slamT === null ? 0 : ease(slamT - 0.55, slamT - 0.2, t) * (1 - ease(slamT - 0.06, slamT, t)) + 0.6 * ease(slamT + 0.12, slamT + 0.45, t) + 0.5 * (1 - ease(slamT - 0.7, slamT - 0.35, t)), sx = i ? -0.3 : 0.3, sz = -0.38;   // each in front of his own chair: official[i] sits at world z = table.z + (i ? -0.6 : 0.6) = table-local x
  st.position.set(sx, 0.79 + 0.22 * up, sz); st.rotation.set(0, i ? 0.3 : -0.2, 0); tg.updateMatrixWorld(true); const hw = st.localToWorld(V(0, 0.11, 0));
  OFF[i].place(cam, pos, yaw, 'sit', o.expr || [[0, 'focus'], [slamT ?? 99, 'angry']], t, { seat: 0.48, k2cam: 0.1, look3d: o.look ?? 0.3, still: true, ...(() => { const h = loc(pos, yaw, hw.clone().add(V(0, 0.18, 0))), rest = [-Math.sign(h[0]) * 0.2, 1.1, 0.32]; return h[0] < 0 ? { hl: h, hr: rest } : { hr: h, hl: rest }; })(), grip: 0.8 }); OFF[i].seat = tg; OFF[i].settle();
  // the IK hand lands near, not exactly on, the handle: put the stamp in the palm that holds it (base 0.11 below the palm, never under the top)
  { const side = loc(pos, yaw, hw)[0] < 0 ? 'l' : 'r', pw = tg.worldToLocal(OFF[i].handWorld(side)); st.position.set(pw.x, Math.max(0.79, pw.y - 0.11), pw.z); tg.updateMatrixWorld(true); } };   // the stamp in the near-side hand, the other flat on the table
{ const t0 = B0[2], t1 = B0[3];
  shot(t0, 'in', raw(t0, (t) => arcC(GW, t, t0 - 0.2, t1 + 0.2, [GM.table.x + 0.4, 1.05, GM.table.z], [GM.table.x - 2.7, 1.5, GM.table.z - 0.45], -0.35, 0.15, { fov: 46, dof: 0 }), 'ms'),
    (u, t) => { props0(); offAt(t, 0, T.ban0); offAt(t, 1, T.twice0); SHEET.visible = true; SHEET.position.copy(GW(GM.table.x + 0.3, 0.797, GM.table.z + 0.05)); SHEET.rotation.set(0, Math.PI, 0);
      SHEET.userData.set(t < T.twice0 ? ease(T.ban0, T.ban0 + 0.1, t) : ease(T.twice0, T.twice0 + 0.1, t), t < T.twice0 ? 1 : 2); },
    S_('velo', { xf: true, focusOn: OFF[0], dofType: 'ms', crowd: { cheer: 0.1, fill: 0.85 } }));
  const stampFoot = (i) => G.userData.stamps[i].localToWorld(V(0, 0.03, 0));   // the burst where each stamp hits
  fx(T.ban0 + 0.02, 'impact', () => stampFoot(0), 0.45); fx(T.twice0 + 0.02, 'impact', () => stampFoot(1), 0.45); }

// ================= BEAT 1: "In cycling, the hour record is simple. Ride as far as you can in one hour, alone, round a track."
// A2a (beat 1 - 'Ride'): low on the apron by the big board: TIME 60:00, the clock's hand at the top; the hero sweeps past in front.
{ const t0 = B1[0], t1 = B1[1], u0 = 12.35 - SPEED * 1.0;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0 - 0.3, t1 + 0.3, t); return { p: GW(-TRK.R - 0.6, lerp(1.5, 1.8, k), lerp(-1.5, -4.0, k)), l: GW(-TRK.R + lerp(5.0, 5.8, k), 3.0, -15.5), fov: 40, dof: 0 }; }, 'ws'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0 }); board({ time: '60:00', km: 0, record: '51.151' }); clockSec(0); },
    S_('velo', { xf: true, dofType: 'ws', crowd: { cheer: 0.2, fill: 0.85 } })); }
// A2b ('Ride' - 'alone'): tracking alongside from the infield, the board behind him: the clock runs down 60:00 -> 0:00 and the km roll
{ const t0 = B1[1], t1 = B1[2], u0 = -6;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + SPEED * (t - t0); return trackCam(u, [lerp(1.2, -0.2, k), -3.6, 1.0], [0.2, 0, 0.8], 36); }, 'ms'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0.15 }); const k = ease(t0 + 0.1, T.one1 + 0.4, t); board({ time: mmss(3600 * (1 - k)), km: 51.151 * k * 0.96, record: '51.151' }); clockSec(3600 * k); },
    S_('velo', { focusOn: HERO, dofType: 'ms', crowd: { cheer: 0.25, fill: 0.85 } })); }
// A2c ('alone' - beat 2): high over the velodrome: one small rider on the huge oval, the camera drifting round
{ const t0 = B1[2], t1 = B1[3], u0 = 40;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0 - 0.3, t1 + 0.3, t); return { p: GW(lerp(8, 12, k), lerp(19, 17, k), lerp(-14, -10, k)), l: GW(lerp(-21, -20, k), 0.5, lerp(17, 21, k)), fov: 30, dof: 0 }; }, 'ws'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0 }); board({ time: '60:00', km: 0, record: '51.151' }); },
    S_('velo', { dofType: 'ws', crowd: { cheer: 0.05, fill: 0.3 } })); }

// ================= BEAT 2: "Big teams spent fortunes chasing it. Carbon bikes, wind tunnels, scientists."
const labRider = (t, o = {}) => { CARBON.visible = true; CARBON.position.copy(LW(0, 0.12, 0)); CARBON.rotation.set(0, Math.PI, 0); CARBON.userData.ride(t * 12); CARBON.updateMatrixWorld(true);
  OB.flatRide(RIVAL, CARBON, t, { a: 'upright', b: 'tuck', k: 0.75 }, { cam, look: o.look ?? 0, expr: 'focus', hands: 'tuck' }); };
const sciAt = (t, o = {}) => SCI.forEach((c, i) => { const p = wp(LAB, LM.sci[i]), yaw = Math.PI / 2 + (i ? -0.35 : 0.3);   // at the desk facing +x (their laptops), turning to us on 'scientists'
  c.place(cam, p, yaw, 'idle', i ? [[0, 'focus'], [o.turn ?? 99, 'smug']] : [[0, 'neutral'], [o.turn ?? 99, 'happy']], t, { k2cam: o.k2cam ?? 0, look3d: o.look ?? 0.2, still: true }); });
const smokeOn = (t, k) => { WIND2.visible = true; WIND2.position.copy(CARBON.position); WIND2.quaternion.copy(CARBON.quaternion); WIND2.userData.set(t, k); };
// A3a (beat 2 - 'Carbon'): down the tunnel from behind the fan side: money notes whirl past the team rider; a push toward him
{ const t0 = B2[0], t1 = B2[1];
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0 - 0.3, t1 + 0.3, t); return { p: LW(lerp(-1.6, -1.2, k), lerp(1.55, 1.35, k), lerp(-4.6, -3.2, k)), l: LW(0.1, 1.0, 0.2), fov: 40, dof: 0 }; }, 'ws'),
    (u, t) => { props0(); labRider(t); sciAt(t); smokeOn(t, 0.8); NOTES.visible = true; NOTES.position.copy(LW(0, 0, 0)); NOTES.rotation.set(0, 0, 0);
      NOTES.userData.set(t, ease(t0 - 0.2, T.fortunes2, t), (i, tt) => { const h = (n) => { const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); }, sp = 3 + 2 * h(1), z = ((tt * sp + h(2) * 12) % 12) - 5.5;
        return [(h(3) - 0.5) * 2.8 + 0.3 * Math.sin(tt * 3 + i), 0.4 + h(4) * 2.4 + 0.25 * Math.sin(tt * 2.3 + i * 2), z]; }); },
    S_('lab', { xf: true, dofType: 'ws' })); }
// A3b ('Carbon' - 'scientists'): arc round the carbon bike in the smoke lines
{ const t0 = B2[1], t1 = B2[2];
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0 - 0.2, t1 + 0.2, t), a = lerp(-0.9, 0.35, k), r = lerp(2.4, 3.2, k), L = V(lerp(0.0, 0.15, k), lerp(0.95, 1.2, k), lerp(0.1, 0.25, k));
    return pullC({ p: LW(L.x * 0.4 + r * Math.sin(a) + 0.6, lerp(1.25, 1.45, k), r * Math.cos(a) * 0.9 + 0.5), l: LW(L.x, L.y, L.z), fov: 38, dof: 0 }, 1.15, 0.3); }, 'ms'),
    (u, t) => { props0(); labRider(t); smokeOn(t, 1); sciAt(t, { turn: T.scientists2, k2cam: t > T.scientists2 ? 0.5 : 0, look: t > T.scientists2 ? 0.7 : 0.15 }); },
    S_('lab', { focusOn: RIVAL, dofType: 'ms' })); }
// A3c ('scientists' - beat 3): from behind the control desk, front three-quarter on the two scientists at their laptops, the tunnel
// and the rider through the glass behind them; a slow linear push; they look up at us
{ const t0 = B2[2], t1 = B2[3];
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0 - 0.2, t1 + 0.2, t); return { p: LW(lerp(7.4, 6.9, k), lerp(1.62, 1.55, k), lerp(2.05, 1.95, k)), l: LW(3.75, 1.22, lerp(0.3, 0.32, k)), fov: 44, dof: 0 }; }, 'ms'),
    (u, t) => { props0(); labRider(t); smokeOn(t, 1); sciAt(t, { turn: t0 + 0.15, k2cam: 0.45, look: lerp(0.2, 0.7, ease(t0 + 0.05, t0 + 0.5, t)) }); },
    S_('lab', { dofType: 'ws' })); }

// ================= BEAT 3: "Graeme Obree, from Scotland, had no team and no money. So he built his own bike at home."
// A4 (beat 3 - 'So', 1993 night): the tenement from the street, the lit window; on 'had' a blur flight in through it to the hero at
// his kitchen table, an open wallet in his hands: empty on 'money'.
const heroAtTable = (t, o = {}) => { const p = wp(KF, KM.chair), yaw = Math.PI, hands = { hl: [-0.1, 0.86, 0.34], hr: [0.1, 0.86, 0.34] };
  HERO.place(cam, p, yaw, 'sit', o.expr || 'neutral', t, { seat: 0.47, k2cam: 0.15, look3d: o.look ?? 0.25, still: true, ...hands, grip: 0.4 }); HERO.seat = KF.userData.chair;
  if (HERO.puppet.head) HERO.puppet.head.rotation.x = o.down ?? 0.3; WALLET.visible = true; HERO.settle(); WALLET.position.copy(HERO.toW3([0.0, 0.84, 0.36])); WALLET.rotation.set(0, yaw, 0); WALLET.rotateX(-0.9); WALLET.userData.open(o.open ?? 1); };
{ const t0 = B3[0], t1 = B3[1], Tf0 = clamp(T.had3 - 0.55, t0 + 0.75, t1 - 1.3), Tf1 = Tf0 + 0.62, O = KM.outside, WC = KM.windowC;
  const hold0 = (t) => { const k = lin(t0 - 0.3, Tf0 + 0.4, t); return { p: KW(lerp(O.x - 0.85, O.x - 0.9, k), lerp(O.y - 0.2, O.y - 0.05, k), lerp(O.z, O.z + 1.4, k)), l: KW(WC.x + 0.05, WC.y - 0.1, WC.z), fov: 40, dof: 0 }; };
  const hold1 = (t) => { const k = lin(Tf1 - 0.4, t1 + 0.3, t); return { p: KW(lerp(-0.3, -0.12, k), lerp(1.55, 1.5, k), lerp(-1.62, -1.6, k)), l: KW(lerp(-0.62, -0.56, k), 0.98, -0.3), fov: 48, dof: X.CAM.DOFPX.ms }; };
  const PATH = FLY.flightPath({ holds: [hold0, hold1], flights: [{ t0: Tf0, t1: Tf1, lift: 0.05, shape: 'arc', fov: 2, dip: 0.02 }] });
  shot(t0, 'in', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'ms'; return f; })(),
    (u, t) => { props0(); const op = ease(T.money3 - 0.25, T.money3 + 0.1, t); heroAtTable(t, { open: op, down: lerp(0.45, 0.15, ease(T.money3 + 0.1, T.money3 + 0.5, t)), expr: [[0, 'neutral'], [T.money3 + 0.1, 'worried']], look: lerp(0.1, 0.45, ease(T.money3 + 0.1, T.money3 + 0.5, t)) }); },
    S_('flat', { xf: true, fly: PATH, sunT: t0, dofType: 'ws', dofSeq: [[Tf1, 'ms']], focusOn: HERO })); }
// A4b ('So' - beat 4): back at the table he saws a steel tube for the frame (strokes 0.62 s), steadying it with his other hand; the
// camera arcs across in front of him from the window side.
const SAW = KF.userData.saw, TUBE = X.addProp((() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.7, 14), new THREE.MeshStandardMaterial({ color: '#b8c0c8', roughness: 0.3, metalness: 0.7 })); m.castShadow = true; m.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(m); g.traverse(q => (q.userData.noCheck = true)); return g; })());
const sawing = (t, k = 1) => { const p = wp(KF, KM.chair).add(V(0, 0, 0.1)),   /* flat cast: 0.1 m back, the big head clears the lamp */ yaw = Math.PI, ph = Math.sin(t * TAU / 0.62), cut = KW(KM.chair.x + 0.08, 0.777, -0.74);
  TUBE.visible = true; TUBE.position.copy(cut); TUBE.rotation.set(0, 0, 0);
  const hp = cut.clone().add(V(0, 0.055, 0.2 + 0.09 * ph * k)); SAW.position.copy(KF.worldToLocal(hp.clone())); SAW.rotation.set(0, Math.PI / 2, 0); SAW.updateMatrixWorld(true);
  HERO.place(cam, p, yaw, 'sit', [[0, 'focus']], t, { seat: 0.47, k2cam: 0.1, look3d: 0.3, still: true, hr: loc(p, yaw, hp.clone().add(V(0, 0.0, 0.0))), hl: loc(p, yaw, cut.clone().add(V(-0.2, 0.03, 0))), grip: 0.85 }); HERO.seat = KF.userData.chair;
  HERO.body.rotation.x = 0.2; if (HERO.puppet.head) HERO.puppet.head.rotation.x = 0.12; };
{ const t0 = B3[1], t1 = B3[2], C = KM.chair;
  shot(t0, 'in', raw(t0, (t) => pullC(arcC(KW, t, t0 - 0.2, t1 + 0.2, [C.x + 0.05, 0.95, C.z - 0.3], [C.x + 1.0, 1.35, C.z - 1.05], 0.4, 0.1, { fov: 44, dof: X.CAM.DOFPX.ms }), 1.3, 0.15), 'ms'),
    (u, t) => { props0(); KF.userData.saw.visible = true; sawing(t); },
    S_('flat', { focusOn: HERO, dofType: 'ms' }));
  fx(T.built3 + 0.1, 'dust', () => KW(KM.chair.x + 0.08, 0.8, -0.74), 0.3); }

// ================= BEAT 4: "The bearings came out of an old washing machine. The frame was so narrow, his knees couldn't hit it."
const WM = KF.userData.washer;
const drumFrontW = () => WM.userData.drumG.localToWorld(V(0, 0, 0.21));
const kneel = (t, o = {}) => { const p = wp(KF, KM.kneel), yaw = Math.PI / 2; WM.updateMatrixWorld(true); const d = drumFrontW();
  const hl = d.clone().add(V(0, 0.12, 0.14)), hr = o.hr || d.clone().add(V(0, 0.12, -0.14));
  HERO.place(cam, p, yaw, 'kneel', o.expr || 'focus', t, { k2cam: 0.15, look3d: o.look ?? 0.25, still: true, hl: loc(p, yaw, hl), hr: loc(p, yaw, hr), grip: 0.8, q: 0.85, fr: [0.11, 0.4, -0.68] }); HERO.seat = WM; };   // flat kneel: shin flat on the rug (as 057, +4 cm for the rug)   // hands in the drum: the machine is what he touches
// A5a (beat 4 - 'washing'): kneeling at the open machine he hauls the drum out
{ const t0 = B4[0], t1 = B4[1];
  shot(t0, 'in', raw(t0, (t) => pullC(arcC(KW, t, t0 - 0.2, t1 + 0.2, [KM.kneel.x + 0.3, 0.62, KM.kneel.z], [KM.kneel.x + 0.5, 1.2, KM.kneel.z + 1.15], -0.2, 0.12, { fov: 52, dof: X.CAM.DOFPX.ms }), 1.0, 0.12), 'ms'),
    (u, t) => { props0(); const dr = ease(t0 + 0.1, t1 - 0.1, t); WM.userData.set({ door: 1, drum: 0.1 + 0.35 * dr }); kneel(t, { expr: [[0, 'grit']] }); HERO.body.rotation.x = 0.15 - 0.2 * dr; },
    S_('flat', { focusOn: HERO, dofType: 'ms' })); }
// A5b ('washing' - 'The'): still kneeling, he lifts the bearing out of the drum and holds it up to the lens: it glints
{ const t0 = B4[1], t1 = B4[2];
  shot(t0, 'in', raw(t0, (t) => pullC(arcC(KW, t, t0 - 0.2, t1 + 0.2, [KM.kneel.x + 0.3, 0.8, KM.kneel.z + 0.05], [KM.kneel.x + 0.6, 0.98, KM.kneel.z + 1.2], 0.0, 0.15, { dl: [0, 0.2, 0], rise: 0.12, fov: 46, dof: X.CAM.DOFPX.cu }), 1.0, 0.1), 'cu'),
    (u, t) => { props0(); const lift = ease(t0 + 0.05, t0 + 0.6, t), p = wp(KF, KM.kneel); WM.userData.set({ door: 1, drum: 0.45, bearing: 0 }); WM.userData.bearingG.visible = false; WM.updateMatrixWorld(true);
      const from = drumFrontW().add(V(-0.04, 0, 0)), to = p.clone().add(V(0.3, 0.92, 0.22)), bw = from.clone().lerp(to, lift); BEARING.visible = true; BEARING.position.copy(bw); BEARING.rotation.set(0, -0.9 + 0.5 * lift, 0);
      kneel(t, { hr: bw.clone().add(V(0.0, -0.05, 0.0)), expr: [[0, 'focus'], [t0 + 0.5, 'happy']], look: 0.35 }); HERO.settle();
      { const pw = HERO.handWorld('r'), tc = cam.position.clone().sub(pw).normalize(); BEARING.position.copy(pw.addScaledVector(tc, 0.05).add(V(0, 0.04, 0))); BEARING.lookAt(cam.position); } },   // in his fingers, face to the lens
    S_('flat', { dofType: 'cu', focusOn: HERO }));
  fx(T.washing4 + 0.55, 'sparkle', () => BEARING.position.clone(), 0.5); }
// A5c ('The' - 'his'): on the track, dead ahead of him and low, tracking: the frame seen nose-on is a thin line between his knees
{ const t0 = B4[2], t1 = B4[3], u0 = 4;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + SPEED * (t - t0); return trackCam(u, [lerp(3.0, 2.5, k), lerp(0.25, 0.05, k), 0.75], [0, 0, 0.72], 34, X.CAM.DOFPX.ms); }, 'ms'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0.6, expr: 'grit' }); },
    S_('velo', { xf: true, focusOn: HERO, dofType: 'ms', crowd: { cheer: 0.3, fill: 0.85 } })); }
// A5d ('his' - beat 5): low front three-quarter, knee height: his knees pump right past the narrow frame
{ const t0 = B4[3], t1 = B4[4], u0 = 24;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + SPEED * (t - t0); return trackCam(u, [lerp(2.3, 2.0, k), lerp(-1.0, -0.85, k), 0.95], [0.15, 0, 0.88], 40, X.CAM.DOFPX.ms); }, 'ms'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { mode: { a: 'upright', b: 'tuck', k: 0.7 }, hands: 'tuck', look: 0.3, expr: 'grit' }); },
    S_('velo', { focusOn: HERO, dofType: 'ms', crowd: { cheer: 0.3, fill: 0.85 } })); }

// ================= BEAT 5: "And he rode it like nobody ever had. Folded up like an egg, arms tucked under his chest, so the wind slid right over him."
// A6a (beat 5 - 'Folded'): tracking him from the infield along the straight, wide, the crowd and the officials' table sliding behind
{ const t0 = B5[0], t1 = B5[1], u0 = 0;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + SPEED * (t - t0); return trackCam(u, [lerp(-1.2, 1.6, k), -5.2, 1.3], [0.4, 0.5, 0.85], 38); }, 'ws'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0.1 }); offAt(t, 0, null, { look: 0.6 }); offAt(t, 1, null, { look: 0.6 }); board({ time: '21:40', km: 18.62, record: '51.151' }); },
    S_('velo', { focusOn: HERO, dofType: 'ws', crowd: { cheer: 0.45, fill: 0.85 } })); }
// A6b ('Folded' - 'arms'): pure side profile, close and level: the egg shape, the camera sliding from his front quarter to the side
{ const t0 = B5[1], t1 = B5[2], u0 = 8;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + SPEED * (t - t0); return trackCam(u, [lerp(1.2, 0.25, k), -2.75, 0.85], [0.25, 0, 0.78], 38, X.CAM.DOFPX.fs); }, 'fs'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0.05 }); },
    S_('velo', { focusOn: HERO, dofType: 'fs', crowd: { cheer: 0.3, fill: 0.85 } })); }
// A6c ('arms' - 'so'): front close, a little low: his forearms folded under his chest, chin over his hands
{ const t0 = B5[2], t1 = B5[3], u0 = 30;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + SPEED * (t - t0); return trackCam(u, [lerp(2.2, 1.95, k), lerp(-0.85, -0.6, k), lerp(1.08, 1.02, k)], [0.3, 0, 0.92], 38, X.CAM.DOFPX.cu); }, 'cu'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0.35, expr: 'grit' }); },
    S_('velo', { focusOn: HERO, dofType: 'cu', crowd: { cheer: 0.3, fill: 0.85 } })); }
// A6d ('so' - beat 6): high side tracking: white wind lines slide in over his head and off his back
{ const t0 = B5[3], t1 = B5[4], u0 = 2;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + SPEED * (t - t0); return trackCam(u, [lerp(0.9, 0.1, k), -3.5, 1.9], [0.35, 0, 0.85], 38, X.CAM.DOFPX.fs); }, 'fs'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0.05 }); WIND.visible = true; WIND.position.copy(BIKE.position); WIND.quaternion.copy(BIKE.quaternion); WIND.userData.set(t, ease(t0, T.wind5, t)); },
    S_('velo', { focusOn: HERO, dofType: 'fs', crowd: { cheer: 0.3, fill: 0.85 } })); }

// ================= BEAT 6: "His first try failed. He slept, came back the next morning, and rode fifty one point six kilometres. A new world record."
// A7a (beat 6 - 'He'): the first try: he slows (the camera with him), sits up, head drops; the board behind: 60:00, SHORT (failed try; exact distance not verified), red
{ const t0 = B6[0], t1 = B6[1], u0 = 12, v0 = 11, a = 4.0, uAt = (t) => { const s = clamp(t - t0, 0, v0 / a); return u0 + v0 * s - 0.5 * a * s * s + v0 * 0 + Math.max(0, t - t0 - v0 / a) * 0; };
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t); return trackCam(uAt(t), [lerp(3.2, 2.7, k), lerp(1.6, 1.95, k), 1.1], [0.3, 0.05, 0.85], 38, X.CAM.DOFPX.ms); }, 'ms'),
    (u, t) => { props0(); const sl = ease(T.failed6 - 0.2, T.failed6 + 0.5, t); onTrack(t, uAt(t), { mode: { a: 'tuck', b: 'upright', k: sl }, hands: sl > 0.5 ? 'upright' : 'tuck', drop: sl * 0.8, look: 0, expr: [[0, 'grit'], [T.failed6, 'sad']] });
      board({ time: '60:00', km: 'SHORT', kmCol: '#ff5a4a', record: '51.151' }); },
    S_('velo', { focusOn: HERO, dofType: 'ms', crowd: { cheer: 0.0, fill: 0.85 } })); }
// A7b ('He' - 'and', hotel): night, sitting on the bed edge, head down; the clock flips to the morning on 'morning', the room warms,
// he looks up, set.
const hotelSit = (t, o = {}) => { const p = wp(HOTEL, HM.bedEdge), yaw = -Math.PI / 2; HERO.place(cam, p, yaw, 'sit', o.expr, t, { seat: 0.62, edge: 0.12, k2cam: 0.2, look3d: o.look ?? 0.2, still: true, hl: [-0.17, 0.62, 0.36], hr: [0.17, 0.62, 0.36], grip: 0.3 });
  HERO.seat = HOTEL; if (HERO.puppet.head) HERO.puppet.head.rotation.x = o.down ?? 0; };
{ const t0 = B6[1], t1 = B6[2], E = HM.bedEdge;
  shot(t0, 'in', raw(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [E.x - 0.2, 0.95, E.z], [E.x - 1.75, 1.3, E.z - 1.3], 0.4, 0.15, { fov: 48, dof: X.CAM.DOFPX.ms }), 'ms'),
    (u, t) => { props0(); const m = ease(T.morning6 - 0.15, T.morning6 + 0.35, t); HOTEL.userData.morning(m); const ck = m < 0.5 ? [23, 58 + Math.floor(clamp((t - t0) / 0.8) * 1.9)] : [6, 0]; HOTEL.userData.clock.set(ck[0], ck[1]);
      hotelSit(t, { expr: [[0, 'sad'], [T.morning6 + 0.1, 'focus']], down: lerp(0.55, -0.05, ease(T.morning6, T.morning6 + 0.45, t)), look: lerp(0.0, 0.5, ease(T.morning6, T.morning6 + 0.45, t)) }); },
    S_('hotel', { xf: true, focusOn: HERO, dofType: 'ms' })); }
// A7c ('and' - 'A'): the next morning, flat out, tracking from the infield with the board behind: the km roll to 51.596 on 'six'
{ const t0 = B6[2], t1 = B6[3], u0 = 8 - SPEED * (T.six6 - B6[2]);
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + SPEED * (t - t0); return trackCam(u, [lerp(2.8, 2.2, k), lerp(2.3, 2.6, k), 1.25], [0.25, 0, 0.9], 38); }, 'ms'),
    (u, t) => { props0(); onTrack(t, u0 + SPEED * (t - t0), { look: 0.15, expr: 'grit' }); const k = ease(t0, T.six6, t), done = t >= T.six6;
      board({ time: done ? '60:00' : mmss(3590 + 10 * k), km: done ? 51.596 : 51.45 + 0.146 * k, record: '51.151', flash: done && Math.floor((t - T.six6) * 6) % 2 === 0, note: done ? 'NEW RECORD' : undefined }); },
    S_('velo', { xf: true, focusOn: HERO, dofType: 'ms', crowd: (t) => ({ cheer: t > T.six6 ? 0.9 : 0.5, fill: 0.9, stand: t > T.six6 ? 0.8 : 0.1 }) }));
  fx(T.six6 + 0.05, 'sparkle', () => GW(-TRK.R + 7.3, 6.5, -16), 1.2); }
// A7d ('A' - beat 7): he sits up and punches the air past the finish, the crowd on its feet; the camera arcs from in front to his side
{ const t0 = B6[3], t1 = B6[4], u0 = 30, v0 = 12;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), u = u0 + v0 * (t - t0); return trackCam(u, [lerp(3.4, 2.4, k), lerp(1.7, 2.4, k), 1.35], [0.2, 0, 1.05], 40, X.CAM.DOFPX.ms); }, 'ms'),
    (u, t) => { props0(); const up = ease(t0 + 0.05, t0 + 0.65, t); onTrack(t, u0 + v0 * (t - t0), { mode: { a: 'tuck', b: 'upright', k: up }, hands: 'upright', raise: 'r', raiseK: up, look: 0.4, expr: [[0, 'grit'], [t0 + 0.2, 'laugh']] });
      board({ time: '60:00', km: 51.596, record: '51.151', note: 'NEW RECORD' }); },
    S_('velo', { focusOn: HERO, dofType: 'ms', crowd: { cheer: 1, fill: 0.9, stand: 1 } })); }

X.P058.helpers = { props0, onTrack, trackCam, raw, lin, arcC, loc, board, mmss, pop, offAt, heroAtTable, hotelSit, SPEED, S_ };
}
