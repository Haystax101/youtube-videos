// Ep 065 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event is
// keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t. Every hold has a linear camera
// move (arc or dolly) AND something in the subject moving.
// [0] A0a FRAME 1: Mandel at his table buried in tickets, writing slips two-handed, the printer behind him spitting tickets ("14 JACKPOTS"
//     label); A0b ('fourteen') 14 jackpot cheques pop onto the cork board behind him, he taps his temple on 'trick'; A0c ('He') pull back
//     and up from him to the mountains of tickets; A0d ('And') an official walks in and reaches out, Mandel shrugs, holding up the rulebook.
// [1] A1a a woman on her sofa checks her ticket against the TV draw; A1b ('about') the TV draw, a "1 IN ..." counter rolls up to MILLIONS;
//     A1c ('That's') a crowd outside the lotto shop tears up their tickets.
// [2] (1960s) A2a the Romanian flat: Mandel scribbling at the kitchen table, his wife cooking, the child playing; A2b ('economist') close
//     on the pencil and the maths; A2c ('Stefan') he looks up, the bulb over the table flares on 'spotted'.
// [3] A3a the money sack drops onto a balance on 'jackpot'; A3b ('cost') a stack of tickets with a COST tag lands on the other pan, the sack
//     side stays down; A3c ('buying') Mandel rubs his hands, PROFIT! pops on 'money'.
// [4] A4a friends drop coins into a tin; A4b ('won') Mandel leaps up with a JACKPOT cheque, everyone cheers; A4c ('move') the family walks
//     out of the door with suitcases.
// [5] (Australia) A5a an investor shakes his hand, another stacks banknotes; A5b ('investors'..) the warehouse yard, helpers carrying boxes
//     in; a blur flight in through the roller door to the rows of desks and printers; A5c ('printers') a printer pours out tickets.
// [6] A6a he punches the air as the first cheque slams down on 'Jackpot'; A6b cheques slam one after another, the counter climbs;
//     A6c the board fills, the counter lands on 14 on 'times'.
// Cast: flat stick figures (World of How is stick figures only, george 1 Jan 2027): makeSticky with rich faces; flatcast.js keeps the old
// place / walkTo calls, hands are world points solved after the act (or when a prop reads c.handWorld first).
// Registered on X.P065 for shots_b.js: { L (module), sets { WH, FL, LG, ST }, names, cast { MANDEL, WIFE, CHILD, FRIENDS [3], INVESTORS [2],
//   HELPERS [6], OFFICIAL, CHECKER, LOSERS [5], all }, props { ... }, helpers { raw, lin, arcC, aim, loc, pop, S_, wt, sitAt, writeHands,
//   penIn, atHand, props0, fwdOf }, T, bounds }
import * as L from '../../prototypes/ricks-look/lotto1992.js';
import { flatify } from '../../prototypes/ricks-look/flatcast.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, FLY, fx } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P065 = X.P065 || {}; X.P065.L = L;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ws') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const pullC = (c, k = 1, dy = 0) => { c.p.sub(c.l).multiplyScalar(k).add(c.l); c.p.y += dy; c.l.y += dy; return c; };   // flat cast: back off / lift for the big heads
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1; };
// arcC (057): the eye circles the look point L by dAz radians over [ta, tb] (linear in t), pushing in by `push`
const arcC = (W, t, ta, tb, Lk, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - Lk[0], rz = P[2] - Lk[2], dl = o.dl || [0, 0, 0];
  return { p: W(Lk[0] + s * (rx * c + rz * sn), Lk[1] + s * (P[1] - Lk[1]) + (o.rise || 0) * u, Lk[2] + s * (-rx * sn + rz * c)), l: W(Lk[0] + dl[0] * u, Lk[1] + dl[1] * u, Lk[2] + dl[2] * u), fov: o.fov ?? 38, dof: o.dof }; };
// a linear dolly: eye and look both slide from a to b across [ta, tb]
const aim = (W, t, ta, tb, pa, pb, la, lb, fov = 38, dof) => { const k = lin(ta, tb, t); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov, dof }; };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const DOF = X.CAM.DOFPX;
const fwdOf = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw));

// ---------------- sets ----------------
const WH = X.SETS.warehouse || X.addSet('warehouse', await L.warehouse(THREE));
const FL = X.SETS.flat60 || X.addSet('flat60', await L.flat60(THREE));
const LG = X.SETS.lounge || X.addSet('lounge', await L.lounge(THREE));
const ST = X.SETS.street || X.addSet('street', await L.street(THREE));
const WW = (x, y, z) => wp(WH, V(x, y, z)), FW = (x, y, z) => wp(FL, V(x, y, z)), LW = (x, y, z) => wp(LG, V(x, y, z)), SW = (x, y, z) => wp(ST, V(x, y, z));
const WM = WH.userData.marks, FM = FL.userData.marks, LM = LG.userData.marks, SM = ST.userData.marks;
X.P065.sets = { WH, FL, LG, ST }; X.P065.names = { warehouse: 'warehouse', flat60: 'flat60', lounge: 'lounge', street: 'street' };

// ---------------- cast (flat stick figures, rich faces; invented, generic people, not likenesses) ----------------
const K_ = (seed, base, o = {}) => ({ seed, hat: 'none', brows: 'thick', costume: { base, seed, ...(o.costume || {}) }, sleeve: o.sleeve || base, legC: o.legC || '#2a2a34', shoe: o.shoe || '#2a1e1a', ...o.rest });
const FLATSPEC = {
  // MANDEL: 30s-50s, dark side-parted hair, moustache, glasses, brown cardigan over a white shirt
  mandel: () => K_(651, '#f4f2ea', { costume: { coat: '#7a5232', lapels: '#5a3a20', buttons: '#d8c07a' }, sleeve: '#7a5232', legC: '#3a3440', rest: { hair: '#2a1a12', hairStyle: 'side', tache: true, tacheC: '#2a1a12', glasses: true, wide: 1.04 } }),
  wife: () => K_(652, '#c8507a', { costume: { apron: '#f4f1ea' }, rest: { hair: '#5a3620', hairStyle: 'bun', wide: 0.94 } }),
  child: () => K_(653, '#3a7ad8', { costume: { stripes: '#f2c230' }, legC: '#3a4458', shoe: '#eeeee8', rest: { hair: '#2a1a12', hairStyle: 'bowl', wide: 0.92, sc: 0.75 } }),
  friend: (i) => [K_(654, '#5a6e3a', { costume: { patch: '#3a4a2a' }, legC: '#3a3440', rest: { hat: 'flatcap', hatC: '#4a3a2a', hair: '#7a4a2c', hairStyle: 'side', stubble: true, wide: 1.06 } }),
    K_(655, '#b8502a', { legC: '#2a2a30', rest: { hair: '#1a1214', hairStyle: 'side', wide: 1.0 } }),
    K_(656, '#2c8c8a', { costume: { collar: '#f4f2ea' }, rest: { hair: '#c89858', hairStyle: 'bob', wide: 0.94 } })][i % 3],
  investor: (i) => [K_(658, '#f4f2ea', { costume: { coat: '#22345c', lapels: '#182646', neckerchief: '#c8302e', buttons: '#d8c07a' }, sleeve: '#22345c', legC: '#22283a', shoe: '#1a1416', rest: { hair: '#8a8680', hairStyle: 'side', wide: 1.1 } }),
    K_(659, '#f4f2ea', { costume: { coat: '#4a4e58', lapels: '#3a3e48', neckerchief: '#2a6a4a', buttons: '#2a2a2e' }, sleeve: '#4a4e58', legC: '#3a3e48', shoe: '#1a1416', rest: { hair: '#3a2416', hairStyle: 'side', glasses: true, wide: 1.04 } })][i % 2],
  helper: (i) => [['#e8a62a', '#3c5478', 'none', '#1a1214', 'side', 1.04], ['#8a9098', '#3a3a44', 'beanie', '#7a4a2c', 'side', 1.08], ['#e86a8a', '#2a2a34', 'none', '#a8582a', 'bob', 0.94],
    ['#3a6ab8', '#2a2a30', 'flatcap', '#3a2416', 'side', 1.02], ['#9ad08a', '#3a4458', 'none', '#d8b070', 'bun', 0.94], ['#c84a3a', '#3a3a48', 'none', '#2a1a12', 'bowl', 1.06]].map(([b, l, h, hair, hs, w], j) =>
    K_(660 + j, b, { legC: l, shoe: ['#f2f2ec', '#2a1e1a'][j % 2], rest: { hat: h, hatC: ['#2a4a7a', '#4a3a2a'][j % 2], hair, hairStyle: hs, wide: w, stubble: j === 1 } }))[i % 6],
  official: () => K_(666, '#f4f2ea', { costume: { coat: '#5a5e68', lapels: '#4a4e58', neckerchief: '#8a1a2a', buttons: '#2a2a2e' }, sleeve: '#5a5e68', legC: '#4a4e58', shoe: '#1a1416', rest: { hair: '#b8b4ac', hairStyle: 'side', brows: 'bushy', browC: '#8a8680', glasses: true, wide: 1.12 } }),
  checker: () => K_(667, '#f4f2ea', { costume: { coat: '#2a4a3a', lapels: '#1f3a2c', buttons: '#d8c07a' }, sleeve: '#2a4a3a', legC: '#2a2e3a', rest: { hair: '#2a1a14', hairStyle: 'bun', glasses: true, wide: 0.94 } }),
  loser: (i) => [['#7a3a6a', 'none', '#3a2416', 'bob'], ['#4a6a9a', 'flatcap', '#8a8a88', 'side'], ['#f2c230', 'none', '#1a1214', 'side'], ['#6a6e78', 'beanie', '#a8582a', 'side'], ['#2f8a4a', 'none', '#c89858', 'bun']].map(([b, h, hair, hs], j) =>
    K_(670 + j, b, { rest: { hat: h, hatC: ['#3a3a40', '#d8322e'][j % 2], hair, hairStyle: hs, wide: [0.94, 1.08, 1.02, 1.06, 0.94][j], tache: j === 1, tacheC: '#7a7470' } }))[i % 5],
  // shots_b.js: the lottery clerk and the TV presenter, the two investors in the office, the ticket seller, a kid
  clerk: () => K_(6501, '#f4f2ea', { costume: { coat: '#8a1a2a', lapels: '#6a1020', neckerchief: '#d8b040', buttons: '#d8c07a' }, sleeve: '#8a1a2a', rest: { hair: '#a8582a', hairStyle: 'bob', wide: 0.94 } }),
  presenter: () => K_(6502, '#3ab0a0', { costume: { coat: '#2a8a80', lapels: '#1e6a62', buttons: '#e8d8a0' }, sleeve: '#2a8a80', rest: { hair: '#d8b070', hairStyle: 'bun', wide: 0.94 } }),
  invA: () => K_(6503, '#f4f2ea', { costume: { coat: '#2a2f5a', lapels: '#1e2246', neckerchief: '#d8b040', buttons: '#d8c07a' }, sleeve: '#2a2f5a', legC: '#22283a', shoe: '#1a1416', rest: { hair: '#1a1214', hairStyle: 'side', wide: 1.08 } }),
  invB: () => K_(6504, '#f4f2ea', { costume: { coat: '#6a4a2a', lapels: '#4a3018', neckerchief: '#2a4a8a', buttons: '#2a2a2e' }, sleeve: '#6a4a2a', legC: '#3a3040', shoe: '#1a1416', rest: { hair: '#c8c4bc', hairStyle: 'side', brows: 'bushy', tache: true, tacheC: '#b8b4ac', wide: 1.12 } }),
  seller: () => K_(6505, '#e86a8a', { costume: { apron: '#3a7ad8' }, rest: { hair: '#2a1a12', hairStyle: 'bun', glasses: true, wide: 0.96 } }),
  kid: () => K_(6506, '#f2c230', { costume: { stripes: '#2f8a4a' }, legC: '#3a4458', shoe: '#eeeee8', rest: { hair: '#7a4a2c', hairStyle: 'bowl', wide: 0.92, sc: 0.75 } }) };
const flat = (role, i = 0) => { const { sc = 1, ...sp } = FLATSPEC[role](i), c = flatify(THREE, X.makeSticky(THREE, { bean: true, rich: X.RICH, ...sp }), { cam }); c.root.scale.setScalar(sc); c.role = role; c.qaName = role + (i ? i : ''); return X.addCast(c); };
X.P065.flat = flat;
const mkp = (role, o = {}) => flat(role, o.i || 0);
const MANDEL = mkp('mandel'), WIFE = mkp('wife'), CHILD = mkp('child'), FRIENDS = [0, 1, 2].map(i => mkp('friend', { i })), INVESTORS = [0, 1].map(i => mkp('investor', { i }));
const HELPERS = [0, 1, 2, 3].map(i => mkp('helper', { i })), OFFICIAL = mkp('official'), CHECKER = mkp('checker'), LOSERS = [0, 1, 2, 3, 4].map(i => mkp('loser', { i }));
HELPERS.push(mkp('helper', { i: 4 }), mkp('helper', { i: 5 }));
const CASTL = [MANDEL, WIFE, CHILD, ...FRIENDS, ...INVESTORS, ...HELPERS, OFFICIAL, CHECKER, ...LOSERS];
X.P065.cast = { MANDEL, WIFE, CHILD, FRIENDS, INVESTORS, HELPERS, OFFICIAL, CHECKER, LOSERS, all: CASTL };

// ---------------- props ----------------
const P = (o) => X.addProp(o);
const PEN_R = P(L.pencil(THREE)), PEN_L = P(L.pencil(THREE)), BOOK = P(L.rulebook(THREE)), HELD = P(L.slip(THREE, { kind: 'ticket', seed: 2 }));
const ODDS = P(L.card(THREE, '1 IN 10', { px: 120, size: 0.2, w: 1100 })), PROFIT = P(L.card(THREE, 'PROFIT!', { px: 150, size: 0.16, w: 800, bg: '#3fd04a' })), COUNTER = P(L.card(THREE, 'JACKPOTS: 1', { px: 120, size: 0.18, w: 1150 }));
const BAL = P(L.balance(THREE)), SACK = P(L.sack(THREE)), TSTACK = P(L.ticketStack(THREE)), TAG = P(L.priceTag(THREE, 'COST')), TIN = P(L.tin(THREE)), COINS = [0, 1, 2].map(() => P(L.coin(THREE)));
const WIN = P(L.cheque(THREE, { label: 'WIN!' })), CASES = ['#7a4a2a', '#2a4a6a', '#6a2a2a'].map(c => P(L.suitcase(THREE, c))), BRICKS = [0, 1, 2].map(() => P(L.notesBrick(THREE)));
const SLAMS = [...Array(8)].map((_, i) => P(L.cheque(THREE, { n: i + 1 }))), BOXES = [0, 1].map(() => P(L.ticketBox(THREE, { w: 0.46, h: 0.34, d: 0.34 })));
const HALVES = [...Array(10)].map((_, i) => { const g = new THREE.Group(), s = L.slip(THREE, { kind: i % 2 ? 'slip' : 'ticket', seed: 1 + (i % 4) }); s.scale.set(1, 1, 0.5); s.position.z = (i % 2 ? 1 : -1) * 0.0375; g.add(s); return P(g); });
const FLY_T = P(L.flutter(THREE, 40)), SCRAPS = P(L.flutter(THREE, 70, { w: 0.05, d: 0.07 }));
X.P065.props = { PEN_R, PEN_L, BOOK, HELD, ODDS, PROFIT, COUNTER, BAL, SACK, TSTACK, TAG, TIN, COINS, WIN, CASES, BRICKS, SLAMS, BOXES, HALVES, FLY_T, SCRAPS };

// ---------------- helpers ----------------
const props0 = () => { for (const c of X.CAST) { if (c.setTalk) c.setTalk(null); c.turn = null;
    // clear what other shots (incl. shots_b.js) leave on a person, so a pose never depends on the frame rendered before (QA steady order check)
    if (c.head) c.head.rotation.set(0, 0, 0); if (c.body) c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); c.seat = null; }
  WH.userData.fill(1); WH.userData.showCheques(0); FL.userData.bulb.userData.glow(0); FL.userData.bulb.userData.light.intensity = 1.6; FL.userData.door.userData.set(0); FL.userData.papers.visible = true; FL.userData.papers.userData.slide(1);
  BAL.userData.tilt(0); ODDS.userData.pop(1); PROFIT.userData.pop(1); COUNTER.userData.pop(1); };
const SEAT = 0.46;
// a person sat on a chair at mark p facing yaw; o.hands { l, r } world palm targets (l = the person's RIGHT hand), o.grip
const sitAt = (c, p, yaw, t, o = {}) => { c.place(cam, p, yaw, 'sit', o.expr || 'focus', t, { seat: o.seat ?? SEAT, k2cam: o.k2cam ?? 0, look3d: o.look ?? 0.3, still: true, ...(o.extra || {}) }); if (o.obj) c.seat = o.obj;
  if (o.hands) c._hw = { L: o.hands.l || null, R: o.hands.r || null }; };   // flat: world palm targets, solved by flatcast's settle
// two hands scribbling over a table spot (world centre m, facing yaw): fast small loops, a pure function of t
const writeHands = (m, yaw, t, o = {}) => { const fw = fwdOf(yaw), lf = V(Math.cos(yaw), 0, -Math.sin(yaw)), sp = o.speed ?? 1, a = o.amp ?? 1;
  const hand = (side, ph) => { const sx = side === 'l' ? -1 : 1, wx = 0.035 * a * Math.sin(t * 13 * sp + ph) + 0.05 * a * Math.sin(t * 2.3 * sp + ph * 2), wz = 0.018 * a * Math.cos(t * 13 * sp + ph);
    return m.clone().addScaledVector(lf, sx * (o.gap ?? 0.17) + wx).addScaledVector(fw, wz).add(V(0, 0.022 + 0.008 * Math.max(0, Math.sin(t * 6.5 * sp + ph)), 0)); };
  return { l: hand('l', 0), r: o.one ? null : hand('r', 1.7) }; };
// a pencil in a hand, tip down on the paper, leaning back toward the writer
const penIn = (pen, c, side, yaw, lean = 0.55) => { const h = c.handWorld(side), fw = fwdOf(yaw); pen.visible = true; pen.position.copy(h).addScaledVector(fw, 0.035).add(V(0, -0.04, 0)); pen.rotation.set(0, yaw, 0); pen.rotateX(-lean); pen.rotateZ(side === 'l' ? 0.25 : -0.25); };
// a prop held at a palm: centre it a little in front of the hand
const atHand = (o, c, side, off = [0, 0, 0], yaw = 0) => { const h = c.handWorld(side); o.visible = true; o.position.copy(h).add(V(off[0], off[1], off[2])); o.rotation.set(0, yaw, 0); return h; };
const cheer = (c, p, yaw, t, expr = 'happy', o = {}) => c.place(cam, p, yaw, o.pose || 'cheer', expr, t, { k2cam: o.k2cam ?? 0.2, look3d: o.look ?? 0.5 });

// ---------------- key times ----------------
const T = { b0: 0, fourteen0: wt(0, 'fourteen', 0.27), trick0: wt(0, 'trick', 0.48), He0: wt(0, 'He', 0.53), every0: wt(0, 'every', 0.63), And0: wt(0, 'And', 0.81), nobody0: wt(0, 'nobody', 0.84), stop0: wt(0, 'stop', 0.93),
  b1: TB(1), lottery1: wt(1, 'lottery', 0.27), about1: wt(1, 'about', 0.42), one1: wt(1, 'one', 0.5), millions1: wt(1, 'millions', 0.56), Thats1: wt(1, "That's", 0.66), nobody1: wt(1, 'nobody', 0.85), wins1: wt(1, 'wins', 0.93),
  b2: TB(2), economist2: wt(2, 'economist', 0.33), Romania2: wt(2, 'Romania', 0.5), Stefan2: wt(2, 'Stefan', 0.66), spotted2: wt(2, 'spotted', 0.8),
  b3: TB(3), jackpot3: wt(3, 'jackpot', 0.07), cost3: wt(3, 'cost', 0.34), buying3: wt(3, 'buying', 0.65), money3: wt(3, 'money', 0.9),
  b4: TB(4), friends4: wt(4, 'friends', 0.12), chip4: wt(4, 'chip', 0.2), won4: wt(4, 'won', 0.3), move4: wt(4, 'move', 0.62), family4: wt(4, 'family', 0.7), Australia4: wt(4, 'Australia', 0.85),
  b5: TB(5), raised5: wt(5, 'raised', 0.1), investors5: wt(5, 'investors', 0.3), filled5: wt(5, 'filled', 0.48), warehouse5: wt(5, 'warehouse', 0.6), printers5: wt(5, 'printers', 0.76), tickets5: wt(5, 'tickets', 0.9),
  b6: TB(6), kept6: wt(6, 'kept', 0.07), winning6: wt(6, 'winning', 0.11), Jackpot6: wt(6, 'Jackpot', 0.22), after6: wt(6, 'after', 0.33), dozen6: wt(6, 'dozen', 0.75), times6: wt(6, 'times', 0.86), b7: TB(7) };
X.P065.T = T;
const MIN = 1.2, fit = (b) => { const r = b.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = Math.max(r[i], r[i - 1] + MIN); for (let i = r.length - 2; i > 0; i--) r[i] = Math.min(r[i], r[i + 1] - MIN); return r; };
const B0 = fit([0, T.fourteen0 - 0.08, T.He0 - 0.05, T.And0 - 0.07, T.b1]), B1 = fit([T.b1, T.about1 - 0.13, T.Thats1 - 0.06, T.b2]), B2 = fit([T.b2, T.economist2 - 0.05, T.Stefan2 - 0.06, T.b3]);
const B3 = fit([T.b3, T.cost3 - 0.07, T.buying3 - 0.05, T.b4]), B4 = fit([T.b4, T.won4 - 0.07, T.move4 - 0.24, T.b5]), B5 = fit([T.b5, T.investors5 - 0.08, T.printers5 - 0.05, T.b6]), B6 = fit([T.b6, T.after6 - 0.03, T.dozen6 - 0.36, T.b7]);
X.P065.bounds = { B0, B1, B2, B3, B4, B5, B6 };
X.P065.helpers = { raw, lin, arcC, aim, loc, pop, S_, wt, sitAt, writeHands, penIn, atHand, props0, fwdOf };

// ================= the warehouse: Mandel at his table =================
const TX = WM.table.x, TZ = WM.table.z, TOP = 0.76, CH = WM.chair;
// Mandel sat at his table writing slips two-handed (expr, speed)
const mandelDesk = (t, o = {}) => { const m = WW(TX, TOP, TZ - 0.22), h = o.hands || writeHands(m, 0, t, { speed: o.speed ?? 1.3, amp: o.amp ?? 1 });
  sitAt(MANDEL, WW(CH.x, 0, CH.z), 0, t, { expr: o.expr || 'focus', look: o.look ?? 0.15, k2cam: o.k2cam ?? 0, obj: WM.chairObj, hands: h, grip: 0.5 });
  if (o.pens !== false) { penIn(PEN_R, MANDEL, 'l', 0); if (h.r) penIn(PEN_L, MANDEL, 'r', 0); } };
// slips flying up off the printer behind him and fluttering down
const bp = WH.userData.bossPrinter, BPW = () => bp.getWorldPosition(V(0, 0, 0));
const printerSpray = (t, n = 40) => { const o = BPW().add(V(0, 0.3, 0.12)); FLY_T.visible = true; FLY_T.position.set(0, 0, 0);
  FLY_T.userData.set(t, (i, tt) => { const per = 1.5, ph = (i / n) * per, age = ((tt + ph) % per + per) % per, cyc = Math.floor((tt + ph) / per), r1 = Math.sin(i * 12.9 + cyc * 3.1) * 0.5, r2 = Math.sin(i * 7.7 + cyc * 1.9) * 0.5;
    const vx = -0.7 + r1 * 0.9, vz = -0.15 + r2 * 0.5, vy = 1.6 + r2 * 0.5, g = 2.2, y = o.y + vy * age - 0.5 * g * age * age; if (y < 0.02) return null;
    return [o.x + vx * age + 0.05 * Math.sin(tt * 4 + i), y, o.z + vz * age, age * (3 + r1 * 3), i + age * 2, age * (2 + r2 * 4)]; }); };

// ================= BEAT 0: "How did one man win the lottery fourteen times, with one simple trick? He bought nearly every possible ticket. And nobody could stop him."
// HOOK COUNT (RULEBOOK s3: a repeated act is acted out, >= 3 repeats with the count on screen by 4 s): wins 1-3 in A0a, each a cheque
// slapped onto his table with a sparkle and his hands jumping up; wins 4-14 pop onto the cork board in A0b, the last on 'times'.
// The hook label is the live counter: JACKPOTS: 1 ... 14 (X.hookLabel, read by the page's labels()).
const HW = [0.55, wt(0, 'win', 0.12), 1.5].concat([...Array(11)].map((_, i) => T.fourteen0 + i * (T.trick0 - 0.3 - T.fourteen0) / 10));   // 0.55, 'win', 1.5, then 'fourteen' ... just before 'trick'
const hookWins = (t) => { let n = 0; for (let i = 0; i < 14; i++) if (t >= HW[i] - 0.0001) n = i + 1; return n; };
X.hookLabel = (t) => { const n = hookWins(t), k = n ? clamp((t - HW[n - 1]) / 0.14) : 1; return { html: 'JACKPOTS: <b>' + n + '</b>', scale: (n ? 1 + 0.2 * (1 - k) : 1) * (0.7 + 0.3 * clamp(t / 0.18)), show: true }; };
// the first three cheques on his table: each drops in over the 0.12 s before its win
const hookSlams = (t) => SLAMS.forEach((c, i) => { if (i > 2) return; const ti = HW[i], up = pop(ti - 0.14, t, 0.14), down = ease(ti + 0.38, ti + 0.55, t); if (up <= 0) { c.visible = false; return; }
  // pops up out of the slips in front of him, upright and facing the lens, for ~0.4 s, then flops onto the pile at his right
  c.visible = true; c.userData.set(i + 1); const A = WW(TX + 0.24, TOP + 0.3 + 0.02 * Math.sin(t * 9), TZ + 0.06), B = WW(TX + 0.3 + 0.03 * Math.sin(i * 2.1), TOP + 0.007 + i * 0.004, TZ + 0.02 + 0.02 * Math.cos(i * 1.7));
  const Pk = A.clone().lerp(B, down); Pk.y = lerp(TOP + 0.01, A.y, Math.min(up, 1.1)) * (1 - down) + B.y * down + 0.12 * Math.sin(down * Math.PI); c.position.copy(Pk);
  c.rotation.set(lerp(-0.12, -Math.PI / 2, down), 0, lerp(0.06 * Math.sin(t * 7 + i), 0.3 * Math.sin(i * 1.3 + 0.5), down)); c.scale.setScalar(Math.max(0.01, Math.min(up, 1.15)) * lerp(0.8, 1, down)); });
// hands jump up for 0.35 s at each of the first three wins
const winJump = (h, t) => { let j = 0; for (let i = 0; i < 3; i++) { const d = t - HW[i]; if (d > -0.1 && d < 0.4) j = Math.max(j, Math.sin(clamp((d + 0.1) / 0.5) * Math.PI)); }
  if (j > 0) { h.l = h.l.clone().add(V(0, 0.22 * j, 0.04 * j)); if (h.r) h.r = h.r.clone().add(V(0, 0.22 * j, 0.04 * j)); } return j; };
// A0a (0 - 'fourteen'): FRAME 1: front three-quarter, Mandel writing two-handed at speed, tickets flying off the printer behind; arcing in
{ const t0 = B0[0], t1 = B0[1];
  shot(t0, 'in', raw(t0, (t) => arcC(WW, t, t0 - 0.2, t1 + 0.3, [TX + 0.12, 0.98, TZ - 0.45], [TX + 1.05, 1.42, TZ + 1.45], 0.85, 0.3, { fov: 40, dof: DOF.ms, dl: [0.05, 0.02, 0] }), 'ms'),
    (u, t) => { props0(); hookSlams(t); const h = writeHands(WW(TX, TOP, TZ - 0.22), 0, t, { speed: 1.3, amp: 1 }), j = winJump(h, t);
      mandelDesk(t, { hands: h, expr: j > 0.2 ? 'grin' : 'focus', look: 0.15 + 0.25 * j }); printerSpray(t); },
    S_('warehouse', { focusOn: MANDEL, dofType: 'ms' }));
  for (let i = 0; i < 3; i++) fx(HW[i] + 0.02, 'sparkle', ((j) => () => SLAMS[j].getWorldPosition(V(0, 0, 0)).add(V(0.13, 0.07, 0.02)))(i), 0.4); }
// A0b ('fourteen' - 'He'): lower and wider: 14 cheques pop onto the board behind him one after another; he taps his temple on 'trick' and grins
const chequePop = (t) => WH.userData.showCheques((i) => pop(HW[i] - 0.06, t, 0.16));   // board cheque i appears with win i (the first 3 are up already)
{ const t0 = B0[1], t1 = B0[2], ta = T.fourteen0, tb = Math.min(T.fourteen0 + 0.85, T.trick0 - 0.3);
  shot(t0, 'in', raw(t0, (t) => aim(WW, t, t0 - 0.2, t1 + 0.2, [TX + 0.95, 1.25, TZ + 3.2], [TX - 0.6, 1.28, TZ + 2.6], [TX - 0.15, 1.3, TZ - 0.9], [TX + 0.3, 1.32, TZ - 0.9], 50, DOF.ms), 'ms'),
    (u, t) => { props0(); hookSlams(t); chequePop(t); const tap = ease(T.trick0 - 0.25, T.trick0 + 0.05, t), back = ease(t1 - 0.3, t1, t);
      const m = WW(TX, TOP, TZ - 0.22), h = writeHands(m, 0, t, { speed: 1.3 * (1 - tap), amp: 1 - tap });
      if (tap > 0) { const temple = MANDEL.head.getWorldPosition(V(0, 0, 0)).add(V(-0.13, 0.02, 0.03)); h.l = h.l.clone().lerp(temple, tap * (1 - back)); h.l.y += 0.03 * Math.sin(t * 18) * tap * (1 - back); }
      mandelDesk(t, { hands: h, expr: [[0, 'focus'], [ta + 0.2, 'surprised'], [T.trick0 - 0.25, 'grin']], look: lerp(0.15, 0.7, ease(ta + 0.3, ta + 0.6, t)), k2cam: 0.1 }); printerSpray(t); },
    S_('warehouse', { focusOn: MANDEL, dofType: 'ms' }));
  for (let i = 3; i < 14; i += 2) fx(HW[i] + 0.04, 'sparkle', ((j) => () => WH.userData.cheques[j].getWorldPosition(V(0, 0, 0)).add(V(0, 0, 0.1)))(i), 0.4); }
// A0c ('He' - 'And'): pull back and up from him over the heaps: mountains of tickets and stacks of boxes all round; printers running
{ const t0 = B0[2], t1 = B0[3];
  shot(t0, 'in', raw(t0, (t) => aim(WW, t, t0 - 0.15, t1 + 0.15, [TX + 0.35, 1.4, TZ + 1.7], [TX - 2.6, 4.8, TZ + 6.2], [TX + 0.05, 1.05, TZ - 0.3], [TX + 1.2, 1.2, TZ - 3.6], 42, DOF.fs), 'fs'),
    (u, t) => { props0(); hookSlams(t); WH.userData.showCheques(14); mandelDesk(t, { expr: 'smug', look: 0.25, k2cam: 0.1 }); printerSpray(t); },
    S_('warehouse', { focusOn: MANDEL, dofType: 'fs' })); }
// A0d ('And' - beat 1): in front of his table: an official in a suit strides in from the left and reaches out to stop him; Mandel shrugs,
// holding the rule book up to him
{ const t0 = B0[3], t1 = B0[4], MP = WW(TX + 0.4, 0, TZ + 0.95), MY = -0.55, OA = WW(TX - 2.1, 0, TZ + 1.7), OB = WW(TX - 0.48, 0, TZ + 1.08), Tarr = t0 + 0.75;
  shot(t0, 'in', raw(t0, (t) => arcC(WW, t, t0 - 0.2, t1 + 0.2, [TX + 0.0, 1.28, TZ + 0.95], [TX + 0.35, 1.5, TZ + 4.3], -0.8, 0.25, { fov: 40, dof: DOF.ms }), 'ms'),
    (u, t) => { props0(); WH.userData.showCheques(14); printerSpray(t);
      const oy = Math.atan2(OB.x - OA.x, OB.z - OA.z);   // flat cast: he stops facing oy + 0.05 (not + 0.25): the camera's arc would swing him past the back-view turn (126 deg)
      if (t < Tarr) L.footPose(OFFICIAL, t, 'walk', { cam, a: OA, b: OB, t0: t0 - 0.9, t1: Tarr, expr: 'angry', look: 0.1 });
      else { const r = ease(Tarr, Tarr + 0.35, t), hand = MP.clone().add(V(0, 1.25, 0)).lerp(OB.clone().add(V(0.3, 1.3, 0)), 0.45); OFFICIAL.place(cam, OB, oy + 0.05, 'idle', 'angry', t, { k2cam: 0, look3d: 0.15, hl: loc(OB, oy + 0.05, OB.clone().add(V(0.25, 1.05, 0.1)).lerp(hand, r)), grip: 0.1 }); }
      const sh = ease(T.nobody0 - 0.1, T.nobody0 + 0.25, t), bookW = MP.clone().add(V(-0.12, 1.42 + 0.05 * Math.sin(t * 2.4), 0.25)), rise = ease(t0 - 0.1, t0 + 0.35, t);
      MANDEL.place(cam, MP, MY, sh > 0.4 ? 'shrug' : 'idle', [[0, 'smug'], [T.nobody0, 'grin']], t, { k2cam: 0.2, look3d: 0.4, hr: loc(MP, MY, MP.clone().add(V(0.15, 0.95, 0.12)).lerp(bookW, rise)), grip: 0.3 });
      atHand(BOOK, MANDEL, 'r', [0, 0.02, 0.03], MY - 0.3); },
    S_('warehouse', { focusOn: MANDEL, dofType: 'ms' })); }

// ================= BEAT 1: "Your chance of winning a big lottery is about one in millions. That's why almost nobody wins."
// the woman on her sofa, the ticket held up in both hands in front of her chest
const checkerSit = (t, o = {}) => { const p = LW(LM.seat.x, 0, LM.seat.z), up = o.up ?? 0, c = LW(LM.seat.x + 0.02, 0.98 + 0.1 * up, LM.seat.z + 0.38 + 0.08 * up);
  const hl = c.clone().add(V(-0.06, -0.01, -0.005)), hr = c.clone().add(V(0.06, -0.01, -0.005));
  sitAt(CHECKER, p, 0, t, { seat: 0.44, expr: o.expr || 'focus', look: o.look ?? 0.2, k2cam: o.k2cam ?? 0, obj: LM.sofa, hands: { l: hl, r: hr }, grip: 0.55 });
  HELD.visible = true; HELD.position.copy(CHECKER.handWorld('l').add(CHECKER.handWorld('r')).multiplyScalar(0.5)).add(V(0, 0.035, 0.03)); HELD.rotation.set(Math.PI / 2 - 0.25, 0, 0); };
// A1a (beat 1 - 'about'): she holds her ticket up, eyes going between it and the TV, hopeful; the camera pushes in
{ const t0 = B1[0], t1 = B1[1], s = LM.seat;
  shot(t0, 'in', raw(t0, (t) => aim(LW, t, t0 - 0.2, t1 + 0.2, [s.x + 1.15, 1.27, s.z + 2.75], [s.x + 0.35, 1.2, s.z + 1.95], [s.x, 0.92, s.z + 0.1], [s.x + 0.02, 0.93, s.z + 0.1], 40, DOF.ms), 'ms'),
    (u, t) => { props0(); LG.userData.tv(t, { show: 2 }); const lk = 0.5 + 0.5 * Math.sin(t * 2.6);
      checkerSit(t, { up: ease(T.lottery1 - 0.2, T.lottery1 + 0.3, t), expr: [[0, 'kind'], [T.lottery1, 'focus']], look: 0.1 + 0.3 * lk }); },
    S_('lounge', { xf: true, focusOn: CHECKER, dofType: 'ms' })); }
// A1b ('about' - 'That's'): the TV draw: the balls tumble and drop into place; a counter rolls 1 IN 10 ... 1 IN 1,000,000 then MILLIONS
const oddsText = (t) => { const a = T.one1 - 0.15, b = T.millions1; if (t < a) return '1 IN 10'; if (t >= b) return '1 IN MILLIONS'; const k = (t - a) / (b - a), n = Math.pow(10, 1 + 5 * k), q = Math.pow(10, Math.floor(Math.log10(n))), v = Math.floor(n / q) * q; return '1 IN ' + v.toLocaleString('en-US'); };
{ const t0 = B1[1], t1 = B1[2], tv = LM.tv;
  shot(t0, 'in', raw(t0, (t) => aim(LW, t, t0 - 0.2, t1 + 0.2, [tv.x - 0.25, tv.y + 0.08, tv.z - 1.35], [tv.x - 0.12, tv.y + 0.06, tv.z - 1.0], [tv.x, tv.y + 0.12, tv.z], [tv.x, tv.y + 0.1, tv.z], 40, DOF.insert), 'insert'),
    (u, t) => { props0(); LG.userData.tv(t, { show: 2 + Math.floor(clamp((t - t0) / (t1 - t0 - 0.2)) * 4.99) });
      ODDS.visible = true; ODDS.position.copy(LW(tv.x, tv.y + 0.43, tv.z - 0.12)); ODDS.lookAt(cam.position); ODDS.userData.set(oddsText(t)); ODDS.userData.pop(pop(T.about1 - 0.05, t, 0.2)); },
    S_('lounge', { dofType: 'insert' })); }
// A1c ('That's' - beat 2): outside the lotto shop, a row of people tear their tickets in half and toss the bits; the camera trucks along
const tearAt = (c, i, t, o = {}) => { const p = SM.crowd[i], yaw = (i - 2) * -0.12, P0 = wp(ST, p), fw = fwdOf(yaw), lf = V(Math.cos(yaw), 0, -Math.sin(yaw)), tt = o.tear + i * 0.13;
  const k = ease(tt, tt + 0.22, t), toss = ease(tt + 0.55, tt + 0.85, t), c0 = P0.clone().addScaledVector(fw, 0.3).add(V(0, 1.15, 0));
  const hl = c0.clone().addScaledVector(lf, -0.045 - 0.16 * k).add(V(0, -0.04 * k + 0.25 * toss, 0)), hr = c0.clone().addScaledVector(lf, 0.045 + 0.16 * k).add(V(0, -0.04 * k + 0.25 * toss, 0));
  c.place(cam, P0, yaw, 'idle', k > 0.5 ? (i % 2 ? 'angry' : 'sad') : 'sceptical', t, { k2cam: 0.15, look3d: 0.25 + 0.2 * k, hl: loc(P0, yaw, hl), hr: loc(P0, yaw, hr), grip: 0.6 });
  for (const [j, s] of [[0, 'l'], [1, 'r']]) { const hh = HALVES[i * 2 + j]; if (toss > 0.6) { hh.visible = false; continue; } atHand(hh, c, s, [0, 0.02, 0], yaw); hh.position.addScaledVector(fw, 0.025); hh.rotation.set(Math.PI / 2 - 0.1, yaw, (j ? -1 : 1) * 0.5 * k); }
  return { k, toss, at: c0, tt }; };
{ const t0 = B1[2], t1 = B1[3], tear = T.Thats1 + 0.12;
  shot(t0, 'day', raw(t0, (t) => aim(SW, t, t0 - 0.2, t1 + 0.2, [-1.3, 1.7, 7.4], [1.5, 1.65, 6.6], [-0.1, 1.3, 0.6], [0.95, 1.3, 0.6], 46, DOF.fs), 'fs'),
    (u, t) => { props0(); const tosses = LOSERS.map((c, i) => tearAt(c, i, t, { tear }));
      SCRAPS.visible = true; SCRAPS.position.set(0, 0, 0); SCRAPS.userData.set(t, (j, tt) => { const i = j % 5, q = tosses[i]; const t2 = q.tt + 0.62 + (j / 5 | 0) * 0.03, age = tt - t2; if (age < 0) return null;
        const r1 = Math.sin(j * 9.1) * 0.5, r2 = Math.sin(j * 4.3) * 0.5, y = q.at.y + 0.3 + (1.2 + r2) * age - 1.6 * age * age; if (y < 0.13) return null;
        return [q.at.x + 0.6 * r1 * age * 1.6, y, q.at.z + (0.4 + r2 * 0.4) * age * 1.6, age * 5 * r1, j + age * 3, age * 6 * r2]; }); },
    S_('street', { xf: true, dofType: 'fs', focusOn: LOSERS[2] })); }

// ================= BEAT 2: "But in the nineteen sixties, an economist in Romania called Stefan Mandel spotted something."
const FC = FM.chair;
const mandelFlat = (t, o = {}) => { const m = FW(0.02, TOP, -0.2), h = o.hands || writeHands(m, 0, t, { speed: o.speed ?? 1, amp: o.amp ?? 1, one: true });
  if (!h.r) h.r = FW(0.2, TOP + 0.015, -0.24);
  sitAt(MANDEL, FW(FC.x, 0, FC.z), 0, t, { expr: o.expr || 'focus', look: o.look ?? 0.15, k2cam: o.k2cam ?? 0, obj: FM.chairObj, hands: h, grip: 0.5 }); if (o.pen !== false) penIn(PEN_R, MANDEL, 'l', 0); };
// his wife wipes the table beside him with a cloth (hand sweeping to and fro)
const CLOTH = P(L.cloth(THREE));
const wifeCook = (t) => { const p = FW(0.84, 0, -0.5), yaw = -1.75, st = FW(0.47 + 0.07 * Math.sin(t * 3.4), TOP + 0.02, -0.22 + 0.05 * Math.cos(t * 3.4));   // close enough that the wiping hand really reaches (QA steady)
  WIFE.place(cam, p, yaw, 'idle', 'kind', t, { k2cam: 0.1, look3d: 0.15, hl: loc(p, yaw, st), grip: 0.4 }); CLOTH.visible = true; CLOTH.position.copy(WIFE.handWorld('l')).setY(TOP + 0.004); CLOTH.rotation.set(0, t * 0.5, 0); };
const childPlay = (t) => { const p = FW(FM.child.x, 0, FM.child.z), yaw = -2.4, blk = FW(FM.child.x - 0.17, 0.22 + 0.06 * Math.max(0, Math.sin(t * 3.0)), FM.child.z - 0.16);   // a kneeling child's hand reaches down to ~0.19 m only (QA steady)
  CHILD.place(cam, p, yaw, 'kneel', 'happy', t, { k2cam: 0.1, look3d: 0.2, hl: loc(p, yaw, blk), grip: 0.6 }); };
// A2a (beat 2 - 'economist', 1960s): the flat, wide: Mandel scribbling at the kitchen table under the bulb, his wife stirring a pot, the
// child playing with blocks; the camera trucks slowly right
{ const t0 = B2[0], t1 = B2[1];
  shot(t0, 'in', raw(t0, (t) => aim(FW, t, t0 - 0.2, t1 + 0.2, [-1.05, 1.55, 2.25], [0.05, 1.55, 2.28], [0.3, 0.9, -0.5], [0.5, 0.9, -0.55], 46, DOF.ws), 'ws'),
    (u, t) => { props0(); mandelFlat(t); wifeCook(t); childPlay(t); },
    S_('flat60', { xf: true, focusOn: MANDEL, dofType: 'ws' })); }
// A2b ('economist' - 'Stefan'): close on Mandel scribbling sums, a sheet pushed aside on 'Romania'; slow arc
{ const t0 = B2[1], t1 = B2[2];
  shot(t0, 'in', raw(t0, (t) => pullC(arcC(FW, t, t0 - 0.2, t1 + 0.2, [0.02, 1.0, -0.42], [-0.75, 1.32, 1.05], 0.5, 0.18, { fov: 40, dof: DOF.ms }), 1.25, 0.12), 'ms'),
    (u, t) => { props0(); FL.userData.papers.userData.slide(1 - 0.6 * ease(T.Romania2 - 0.1, T.Romania2 + 0.4, t)); mandelFlat(t, { speed: 1.3, expr: 'focus', look: 0.05 }); wifeCook(t); },
    S_('flat60', { focusOn: MANDEL, dofType: 'ms' })); }
// A2c ('Stefan' - beat 3): low and close, the bulb above him in frame: on 'spotted' he stops dead, looks up, eyes wide; the bulb flares
{ const t0 = B2[2], t1 = B2[3], sp = T.spotted2;
  shot(t0, 'in', raw(t0, (t) => arcC(FW, t, t0 - 0.2, t1 + 0.2, [0.0, 1.1, -0.5], [0.5, 0.98, 1.0], -0.4, 0.2, { fov: 54, dof: DOF.cu }), 'cu'),
    (u, t) => { props0(); const k = ease(sp - 0.12, sp + 0.15, t), lift = ease(sp, sp + 0.4, t); FL.userData.bulb.userData.glow(k); FL.userData.bulb.userData.light.intensity = 1.6 + 2.6 * k;
      const m = FW(0.02, TOP, -0.2), h = writeHands(m, 0, t, { speed: 1.2 * (1 - k), amp: 1 - k, one: true }); h.l = h.l.clone().lerp(FW(-0.16, 1.32, -0.42), lift);
      mandelFlat(t, { hands: h, expr: [[0, 'focus'], [sp - 0.05, 'surprised'], [sp + 0.5, 'happy']], look: lerp(0.1, 0.55, k), k2cam: 0.15 }); },
    S_('flat60', { focusOn: MANDEL, dofType: 'cu' }));
  fx(sp + 0.05, 'glow', () => FW(0, 1.62, -0.5), 0.5); fx(sp + 0.1, 'sparkle', () => FW(0.05, 1.6, -0.5), 0.5); }

// ================= BEAT 3: "If the jackpot is bigger than the cost of buying every number, buying them all makes you money."
const BX = 0.0, BZ = 0.06;
// the balance on the table with the sack (left, dropped on 'jackpot') and the tickets with their COST tag (right, dropped on 'cost')
const balanceAt = (t) => { FL.userData.papers.userData.slide(1.6); BAL.visible = true; BAL.position.copy(FW(BX, TOP + 0.012, BZ)); BAL.rotation.set(0, 0, 0);
  const sk = clamp((t - T.jackpot3) / 0.22), tk = clamp((t - T.cost3) / 0.22), wob = (t0, a) => (t > t0 ? a * Math.exp(-(t - t0) * 3.2) * Math.sin((t - t0) * 13) : 0);
  const tilt = (sk >= 1 ? 0.3 : 0.3 * sk * sk) - (tk >= 1 ? 0.12 : 0.12 * tk * tk) + wob(T.jackpot3 + 0.22, 0.1) - wob(T.cost3 + 0.22, 0.07); BAL.userData.tilt(tilt); BAL.updateMatrixWorld(true);
  const pl = BAL.localToWorld(BAL.userData.pan('l')), pr = BAL.localToWorld(BAL.userData.pan('r'));
  SACK.visible = t > T.jackpot3 - 0.4; SACK.position.copy(pl).add(V(0, 0.45 * (1 - sk * sk), 0)); SACK.rotation.set(0, 0.3, 0);
  TSTACK.visible = t > T.cost3 - 0.4; TSTACK.position.copy(pr).add(V(0, 0.45 * (1 - tk * tk), 0)); TSTACK.rotation.set(0, -0.2, 0);
  TAG.visible = TSTACK.visible; TAG.position.copy(TSTACK.position).add(V(0.02, 0.15, 0.1)); TAG.rotation.set(0, -0.15 + 0.12 * Math.sin(t * 3), 0.1 * Math.sin(t * 2.2)); TAG.scale.setScalar(1.4);
  return { pl, pr }; };
// A3a (beat 3 - 'cost'): the balance in front of Mandel; the money sack thumps onto the left pan on 'jackpot', the beam tips; a push in
{ const t0 = B3[0], t1 = B3[1];
  shot(t0, 'in', raw(t0, (t) => aim(FW, t, t0 - 0.2, t1 + 0.2, [BX - 0.2, 1.5, BZ + 1.6], [BX - 0.12, 1.45, BZ + 1.25], [BX - 0.05, 1.05, BZ - 0.2], [BX - 0.04, 1.05, BZ - 0.2], 40, DOF.ms), 'ms'),
    (u, t) => { props0(); balanceAt(t); const h = { l: FW(-0.24, TOP + 0.02, -0.28), r: FW(0.24, TOP + 0.02, -0.28) }; h.l.x += 0.02 * Math.sin(t * 3.1); mandelFlat(t, { hands: h, pen: false, expr: [[0, 'focus'], [T.jackpot3 + 0.2, 'surprised']], look: 0.1 }); },
    S_('flat60', { focusOn: MANDEL, dofType: 'ms' }));
  fx(T.jackpot3 + 0.22, 'impact', () => BAL.localToWorld(BAL.userData.pan('l')).add(V(0, 0.1, 0.05)), 0.15); }
// A3b ('cost' - 'buying'): closer on the right pan: the stack of tickets with its COST tag lands; the beam wobbles, the sack stays down
{ const t0 = B3[1], t1 = B3[2];
  shot(t0, 'in', raw(t0, (t) => arcC(FW, t, t0 - 0.2, t1 + 0.2, [BX + 0.2, 1.02, BZ], [BX + 0.45, 1.28, BZ + 0.85], -0.5, 0.15, { fov: 40, dof: DOF.insert }), 'insert'),
    (u, t) => { props0(); balanceAt(t); const h = { l: FW(-0.24, TOP + 0.02, -0.28), r: FW(0.24, TOP + 0.02, -0.28) }; mandelFlat(t, { hands: h, pen: false, expr: 'focus', look: 0.1 }); },
    S_('flat60', { dofType: 'insert' }));
  fx(T.cost3 + 0.22, 'dust', () => BAL.localToWorld(BAL.userData.pan('r')).add(V(0, 0.02, 0)), 0.12); }
// A3c ('buying' - beat 4): Mandel leans over the balance rubbing his hands, grinning; PROFIT! pops over the sack on 'money'
{ const t0 = B3[2], t1 = B3[3];
  shot(t0, 'in', raw(t0, (t) => arcC(FW, t, t0 - 0.2, t1 + 0.2, [0.0, 1.12, -0.3], [0.45, 1.5, 1.3], 0.42, 0.16, { fov: 40, dof: DOF.ms }), 'ms'),
    (u, t) => { props0(); const q = balanceAt(t); const c = FW(0, 0.98, -0.25), rub = Math.sin(t * 11) * 0.03; mandelFlat(t, { hands: { l: c.clone().add(V(-0.03 + rub, 0, 0)), r: c.clone().add(V(0.03 + rub, 0.02, 0)) }, pen: false, expr: [[0, 'smug'], [T.money3 - 0.2, 'grin']], look: 0.5, k2cam: 0.2 });
      PROFIT.visible = true; PROFIT.position.copy(q.pl).add(V(-0.05, 0.42, 0.05)); PROFIT.lookAt(cam.position); PROFIT.userData.pop(pop(T.money3 - 0.08, t, 0.22)); },
    S_('flat60', { focusOn: MANDEL, dofType: 'ms' }));
  fx(T.money3 + 0.05, 'sparkle', () => BAL.localToWorld(BAL.userData.pan('l')).add(V(0, 0.4, 0)), 0.4); }

// ================= BEAT 4: "So he got friends to chip in, won, and used the money to move his family to Australia."
const TINP = FW(0, TOP, -0.02);
const FRS = [{ p: FW(-0.58, 0, -0.62), yaw: 0.75, drop: () => T.friends4 + 0.1 }, { p: FW(0.58, 0, -0.62), yaw: -0.75, drop: () => T.chip4 + 0.05 }, { p: FW(-0.25, 0, -1.25), yaw: 0.2, drop: () => T.chip4 + 0.3 }];
// A4a (beat 4 - 'won'): two friends at the table ends drop coins into the tin in front of Mandel, a third waits with his coin; a slow push
{ const t0 = B4[0], t1 = B4[1];
  shot(t0, 'in', raw(t0, (t) => aim(FW, t, t0 - 0.2, t1 + 0.2, [0.5, 1.8, 2.25], [-0.35, 1.62, 1.75], [0.0, 1.02, -0.05], [0.0, 1.02, -0.05], 56, DOF.ms), 'ms'),
    (u, t) => { props0(); FL.userData.papers.userData.slide(1.6); TIN.visible = true; TIN.position.copy(TINP);
      mandelFlat(t, { hands: { l: FW(-0.2, TOP + 0.02, -0.2), r: FW(0.2, TOP + 0.02, -0.2) }, pen: false, expr: 'happy', look: 0.3 });
      FRS.forEach((f, i) => { const c = FRIENDS[i], td = f.drop(), hk = ease(td - 0.45, td - 0.1, t), over = TINP.clone().add(V(i === 0 ? -0.13 : 0.13, 0.26, -0.02)), rest = f.p.clone().addScaledVector(fwdOf(f.yaw), 0.25).add(V(0, 0.95, 0));
        const hw = i < 2 ? rest.clone().lerp(over, hk * (1 - ease(td + 0.15, td + 0.5, t))) : f.p.clone().addScaledVector(fwdOf(f.yaw), 0.3).add(V(0, 1.15 + 0.03 * Math.sin(t * 5), 0));
        c.place(cam, f.p, f.yaw, 'idle', i === 2 ? 'grin' : 'happy', t, { k2cam: 0.1, look3d: 0.3, hl: loc(f.p, f.yaw, hw), grip: 0.6 });
        const cn = COINS[i], fall = clamp((t - td) / 0.22); cn.visible = true; if (t < td || i === 2) { cn.position.copy(c.handWorld('l')).add(V(0, -0.015, 0)); } else { const a = over.clone().add(V(0, -0.04, 0)); cn.position.copy(a).lerp(TINP.clone().add(V(0, 0.09, 0)), fall * fall); if (fall >= 1) cn.visible = false; } cn.rotation.set(t * 9 + i, 0, t * 5); }); },
    S_('flat60', { focusOn: MANDEL, dofType: 'ms' }));
  for (let i = 0; i < 2; i++) fx(FRS[i].drop() + 0.22, 'sparkle', () => TINP.clone().add(V(0, 0.14, 0)), 0.2); }
// A4b ('won' - 'move'): he leaps up behind the table holding a JACKPOT cheque over his head; the friends cheer; a push in
{ const t0 = B4[1], t1 = B4[2], MP = FW(-0.55, 0, -1.0), up = (t) => ease(T.won4 - 0.12, T.won4 + 0.2, t);
  shot(t0, 'in', raw(t0, (t) => aim(FW, t, t0 - 0.2, t1 + 0.2, [0.15, 1.5, 2.2], [-0.6, 1.42, 1.55], [-0.6, 1.42, -0.5], [-0.25, 1.44, -0.55], 46, DOF.ms), 'ms'),
    (u, t) => { props0(); FL.userData.papers.userData.slide(1.6); TIN.visible = true; TIN.position.copy(TINP); const k = up(t), bob = 0.04 * Math.sin(t * 9) * k;
      const cW = MP.clone().add(V(0, lerp(1.25, 1.95, k) + bob, 0.32)), hl = cW.clone().add(V(-0.28, -0.08, -0.01)), hr = cW.clone().add(V(0.28, -0.08, -0.01));
      MANDEL.place(cam, MP, 0, 'idle', [[0, 'surprised'], [T.won4, 'grin']], t, { k2cam: 0.3, look3d: 0.6, hl: loc(MP, 0, hl), hr: loc(MP, 0, hr), grip: 0.4 });
      WIN.visible = true; WIN.position.copy(MANDEL.handWorld('l').add(MANDEL.handWorld('r')).multiplyScalar(0.5)).add(V(0, 0.07, 0.03)); WIN.rotation.set(0, 0, 0.05 * Math.sin(t * 7));
      cheer(FRIENDS[0], FW(0.3, 0, -0.95), -0.3, t, 'laugh'); cheer(FRIENDS[1], FW(0.95, 0, -0.55), -0.6, t, 'laugh', { pose: 'clap' }); cheer(FRIENDS[2], FW(-1.35, 0, -0.75), 0.5, t, 'happy', { pose: 'clap' }); },
    S_('flat60', { focusOn: MANDEL, dofType: 'ms' }));
  fx(T.won4 + 0.15, 'sparkle', () => FW(-0.55, 2.05, -0.7), 0.6); fx(T.won4 + 0.05, 'flash', () => FW(-0.55, 1.9, -0.65), 0.4); }
// A4c ('move' - beat 5): the family carry their suitcases across the room and out through the open door; the camera pans with them
{ const t0 = B4[2], t1 = B4[3], v = 1.15, legs = [[MANDEL, [0.55, 0.95], t0 - 0.55, 0], [WIFE, [-0.45, 0.85], t0 - 0.5, 1], [CHILD, [-1.15, 1.05], t0 - 0.62, -1]];
  const walkOf = ([c, a, ts]) => { const A = FW(a[0], 0, a[1]), B = FW(3.7, 0, 1.25) /* flat cast: wider of the open door leaf */, d = A.distanceTo(B); return { a: A, b: B, t0: ts, t1: ts + d / (c === CHILD ? 0.95 : v) }; };
  shot(t0, 'in', raw(t0, (t) => aim(FW, t, t0 - 0.2, t1 + 0.2, [1.95, 1.45, 2.2], [1.55, 1.45, 2.25], [0.1, 1.0, 0.55], [1.3, 1.0, 0.8], 60, DOF.fs), 'fs'),
    (u, t) => { props0(); FL.userData.door.userData.set(1); FL.userData.papers.visible = false;
      legs.forEach((lg, i) => { const [c, , , ci] = lg, w = walkOf(lg); L.footPose(c, t, 'walk', { cam, ...w, expr: i === 2 ? 'happy' : 'kind', look: 0.25, k2cam: 0.1, extra: ci >= 0 ? { hl: [-0.24, 0.78, 0.02], grip: 0.8 } : {} });
        if (ci >= 0) { const cs = CASES[ci]; atHand(cs, c, 'l', [0, 0.015, 0], Math.atan2(w.b.x - w.a.x, w.b.z - w.a.z) + Math.PI / 2); } }); },
    S_('flat60', { focusOn: MANDEL, dofType: 'fs' })); }

// ================= BEAT 5: "There, he raised money from investors and filled a warehouse with printers and tickets."
// A5a (beat 5 - 'investors', Australia): in front of his table: an investor in a suit shakes his hand, the other stacks banknotes on the table
{ const t0 = B5[0], t1 = B5[1], MP = WW(TX - 0.45, 0, TZ + 1.05), IP = WW(TX + 0.42, 0, TZ + 1.08), I2 = WW(TX + 1.08, 0, TZ + 0.6);   // flat cast: up to the table edge (reaches the bricks without a lean into the other investor's head)
  shot(t0, 'in', raw(t0, (t) => arcC(WW, t, t0 - 0.2, t1 + 0.2, [TX + 0.05, 1.3, TZ + 0.95], [TX + 0.2, 1.52, TZ + 4.1], 0.38, 0.14, { fov: 42, dof: DOF.ms }), 'ms'),
    (u, t) => { props0(); WH.userData.fill(0.18); WH.userData.showCheques(1); const shake = 0.035 * Math.sin(t * 15) * (1 - ease(t1 - 0.35, t1, t)), mid = WW(TX - 0.01, 1.02 + shake, TZ + 1.32);
      MANDEL.place(cam, MP, 1.15, 'idle', 'happy', t, { k2cam: 0.25, look3d: 0.45, hl: loc(MP, 1.15, mid.clone().add(V(-0.03, 0, 0))), grip: 0.7 });
      INVESTORS[0].place(cam, IP, -1.15, 'idle', 'smug', t, { k2cam: 0.25, look3d: 0.4, hl: loc(IP, -1.15, mid.clone().add(V(0.03, 0, 0))), grip: 0.7 });
      const tb = [t0 + 0.15, t0 + 0.6, t0 + 1.05], ry2 = -2.2;   // flat cast: -2.2 not -2.5, so the camera arc never swings him into the back view
      BRICKS.forEach((b, i) => { const land = WW(TX + 0.55 - i * 0.02, TOP + i * 0.036, TZ + 0.22 + i * 0.01), k = ease(tb[i] - 0.3, tb[i], t); b.visible = t > tb[i] - 0.45; b.position.copy(land).add(V(0.15 * (1 - k), 0.18 * (1 - k), 0.2 * (1 - k))); b.rotation.set(0, 0.3 + i * 0.1, 0); });
      const hk = Math.max(...tb.map((x) => clamp(1 - Math.abs(((t - x + 0.45) / 0.55) - 0.5) * 2))),   /* flat cast: one continuous pulse per brick (no jump between them) */ hand = WW(TX + 0.62, TOP + 0.17 + 0.12 * clamp(1 - hk), TZ + 0.35);
      INVESTORS[1].place(cam, I2, ry2, 'idle', 'focus', t, { k2cam: 0.1, look3d: 0.2, hl: loc(I2, ry2, hand), grip: 0.6 }); },
    S_('warehouse', { xf: true, focusOn: MANDEL, dofType: 'ms' })); }
// A5b ('investors' - 'printers'): the yard: two helpers carry boxes in through the roller door; a blur flight in through the door to the
// rows of desks, helpers writing, printers pouring paper; the box stacks rise
const carry = (c, t, a, b, t0s, box) => { const A = WW(...a), B = WW(...b), w = { a: A, b: B, t0: t0s, t1: t0s + A.distanceTo(B) / 1.1 };
  L.footPose(c, t, 'walk', { cam, ...w, expr: 'focus', look: 0.15, k2cam: 0, extra: { hl: [-0.2, 1.0, 0.3], hr: [0.2, 1.0, 0.3], grip: 0.3 } });
  const yaw = Math.atan2(B.x - A.x, B.z - A.z); box.visible = true; box.position.copy(c.handWorld('l').add(c.handWorld('r')).multiplyScalar(0.5)).add(V(0, -0.17, 0)); box.rotation.set(0, yaw, 0); };
const deskWorkers = [[0, 2], [1, 3], [4, 6], [5, 7]];
const writersAt = (t) => deskWorkers.forEach(([hi, si]) => { const c = HELPERS[hi], s = WM.seats[si], top = WM.deskTop[si];
  sitAt(c, WW(s.x, 0, s.z), 0, t, { expr: 'focus', look: 0.1, obj: WM.seatObj[si], hands: writeHands(WW(top.x, 0.74, top.z - 0.2), 0, t + hi * 0.7, { speed: 1.1, gap: 0.15 }), grip: 0.5 }); });
{ const t0 = B5[1], t1 = B5[2], Tf0 = clamp(T.filled5 - 0.12, t0 + 0.75, t1 - 1.65), Tf1 = Tf0 + 0.9, D_ = WM.door;
  const hold0 = (t) => { const k = lin(t0 - 0.3, Tf0 + 0.3, t); return { p: WW(lerp(2.2, 1.7, k), lerp(2.0, 1.95, k), D_.z + lerp(11.5, 10.6, k)), l: WW(0.0, 2.1, D_.z - lerp(0.3, 0.6, k)), fov: 44, dof: 0 }; };
  const hold1 = (t) => { const k = lin(Tf1 - 0.3, t1 + 0.3, t); return { p: WW(lerp(-0.7, -1.1, k), lerp(2.25, 2.15, k), lerp(1.8, 1.4, k)), l: WW(lerp(-4.5, -4.75, k), 0.95, lerp(-4.6, -4.9, k)), fov: 42, dof: DOF.fs }; };
  const PATH = FLY.flightPath({ holds: [hold0, hold1], flights: [{ t0: Tf0, t1: Tf1, lift: 0.4, shape: 'arc', fov: 3, dip: 0.04 }] });
  shot(t0, 'in', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'fs'; return f; })(),
    (u, t) => { props0(); WH.userData.fill(lerp(0.3, 0.55, lin(t0, t1, t))); WH.userData.showCheques(2);
      carry(HELPERS[2], t, [1.6, 0, D_.z + 4.2], [0.6, 0, D_.z - 2.0], t0 - 1.2, BOXES[0]); carry(HELPERS[3], t, [2.4, 0, D_.z + 5.6], [1.2, 0, D_.z - 1.0], t0 - 1.0, BOXES[1]); writersAt(t); },
    S_('warehouse', { fly: PATH, sunT: t0, dofType: 'ws', dofSeq: [[Tf1, 'fs']], focusOn: HELPERS[2], expMul: 0.7 })); }   // expMul: the pale warehouse read washed out (check_bright)
// A5c ('printers' - beat 6): close on a printer pouring fan-fold tickets off the desk, the head shuttling; the helper writing beside it
{ const t0 = B5[2], t1 = B5[3], s = WM.deskTop[7];
  shot(t0, 'in', raw(t0, (t) => arcC(WW, t, t0 - 0.2, t1 + 0.2, [s.x + 0.2, 0.98, s.z - 0.1], [s.x + 1.35, 1.3, s.z + 1.15], 0.45, 0.15, { fov: 40, dof: DOF.insert }), 'insert'),
    (u, t) => { props0(); WH.userData.fill(0.6); writersAt(t); },
    S_('warehouse', { dofType: 'insert' })); }

// ================= BEAT 6: "And he kept winning. Jackpot after jackpot, more than a dozen times."
const slamT = (i) => T.Jackpot6 + i * (T.times6 - T.Jackpot6) / 13;   // the i-th win lands (0-based), the 14th on 'times'
const wins = (t) => { let n = 0; for (let i = 0; i < 14; i++) if (t >= slamT(i) - 0.0001) n = i + 1; return n; };
// cheques slamming down onto the table front and stacking (the newest 8 drawn); each drops in over the 0.12 s before its time
const slams = (t) => { const n = wins(t + 0.12); SLAMS.forEach((c, j) => { const i = n - SLAMS.length + j; if (i < 0 || i >= 14) { c.visible = false; return; } const ti = slamT(i), k = clamp((t - ti + 0.12) / 0.12);
    c.visible = true; c.userData.set(i + 1); c.position.copy(WW(TX + 0.05 + 0.03 * Math.sin(i * 2.1), TOP + 0.007 + i * 0.004 + 0.5 * (1 - k), TZ + 0.12 + 0.02 * Math.cos(i * 1.7))); c.rotation.set(-Math.PI / 2, 0, 0.25 * Math.sin(i * 1.3)); }); };
const counterAt = (t, p, s = 1) => { COUNTER.visible = true; COUNTER.position.copy(p); COUNTER.scale.setScalar(s); COUNTER.lookAt(cam.position); COUNTER.userData.set('JACKPOTS: ' + Math.max(1, wins(t))); COUNTER.userData.pop(pop(T.Jackpot6 - 0.05, t, 0.2) * (1 + 0.12 * clamp(1 - (t - slamT(Math.max(0, wins(t) - 1))) / 0.12))); };
// A6a (beat 6 - 'after'): Mandel at his table punches the air; on 'Jackpot' the first cheque slams down in front of him; helpers cheer
{ const t0 = B6[0], t1 = B6[1];
  shot(t0, 'in', raw(t0, (t) => aim(WW, t, t0 - 0.2, t1 + 0.2, [TX + 0.9, 1.4, TZ + 2.4], [TX - 0.15, 1.34, TZ + 1.7], [TX + 0.05, 1.1, TZ - 0.4], [TX + 0.02, 1.12, TZ - 0.45], 42, DOF.ms), 'ms'),
    (u, t) => { props0(); WH.userData.fill(0.8); WH.userData.showCheques(Math.min(4, wins(t) + 2)); const k = ease(T.kept6 - 0.1, T.winning6 + 0.1, t), pump = 0.06 * Math.sin(t * 10) * k;
      const h = writeHands(WW(TX, TOP, TZ - 0.22), 0, t, { speed: 1.3 * (1 - k), amp: 1 - k }); h.l = h.l.clone().lerp(WW(TX - 0.28, 1.75 + pump, TZ - 0.55), k); h.r = h.r.clone().lerp(WW(TX + 0.28, 1.75 - pump, TZ - 0.55), k);
      mandelDesk(t, { hands: h, pens: k < 0.3, expr: [[0, 'focus'], [T.kept6, 'grin']], look: 0.5, k2cam: 0.2 }); slams(t);
      cheer(HELPERS[0], WW(TX - 1.05, 0, TZ - 0.5), 0.6, t, 'laugh'); cheer(HELPERS[1], WW(TX + 1.15, 0, TZ - 0.15), -0.7, t, 'happy', { pose: 'clap' }); },
    S_('warehouse', { focusOn: MANDEL, dofType: 'ms' }));
  fx(T.Jackpot6 + 0.02, 'impact', () => WW(TX, TOP + 0.05, TZ + 0.15), 0.25); }
// A6b ('after' - 'dozen'): high over the table front: cheque after cheque slams onto the pile, the counter ticking up over it; an arc
{ const t0 = B6[1], t1 = B6[2];
  shot(t0, 'in', raw(t0, (t) => arcC(WW, t, t0 - 0.2, t1 + 0.2, [TX + 0.05, TOP + 0.3, TZ + 0.05], [TX + 0.4, TOP + 1.25, TZ + 1.45], 0.6, 0.15, { fov: 42, dof: DOF.insert }), 'insert'),
    (u, t) => { props0(); WH.userData.fill(0.9); slams(t); counterAt(t, WW(TX + 0.12, TOP + 0.6, TZ + 0.5), 0.5); mandelDesk(t, { expr: 'grin', look: 0.3, speed: 0.6, amp: 0.6 }); },
    S_('warehouse', { dofType: 'insert' }));
  for (let i = 2; i < 14; i += 2) if (slamT(i) > t0 && slamT(i) < t1) fx(slamT(i) + 0.02, 'impact', () => WW(TX, TOP + 0.08, TZ + 0.15), 0.18); }
// A6c ('dozen' - beat 7): wide: Mandel on his feet in front of the table, arms up; behind him the board fills with cheques, the counter lands
// on 14 on 'times'; helpers clap
{ const t0 = B6[2], t1 = B6[3], MP = WW(TX + 0.05, 0, TZ + 0.95);
  shot(t0, 'in', raw(t0, (t) => arcC(WW, t, t0 - 0.2, t1 + 0.2, [TX + 0.0, 1.55, TZ + 0.3], [TX + 0.5, 1.6, TZ + 5.0], -0.45, 0.16, { fov: 48, dof: DOF.fs }), 'fs'),
    (u, t) => { props0(); WH.userData.fill(1); WH.userData.showCheques((i) => (i < wins(t) ? pop(slamT(i), t, 0.14) : 0)); slams(t); counterAt(t, WW(TX + 0.05, 2.6, TZ + 0.6), 1.4);
      { const pm = 0.07 * Math.sin(t * 9), hu = MP.clone().add(V(0, 1.95, 0.12)); MANDEL.place(cam, MP, 0, 'idle', 'grin', t, { k2cam: 0.3, look3d: 0.6, hl: loc(MP, 0, hu.clone().add(V(-0.3, pm, 0))), hr: loc(MP, 0, hu.clone().add(V(0.3, -pm, 0))), grip: 0.9 }); } cheer(HELPERS[0], WW(TX - 0.75, 0, TZ + 0.65), 0.45, t, 'happy', { pose: 'clap' }); cheer(HELPERS[1], WW(TX + 0.82, 0, TZ + 0.6), -0.45, t, 'laugh', { pose: 'clap' }); printerSpray(t); },
    S_('warehouse', { focusOn: MANDEL, dofType: 'fs' }));
  fx(T.times6 + 0.05, 'sparkle', () => WW(TX + 0.05, 2.6, TZ + 0.6), 0.6); }

// contents that sit inside containers on purpose (contact check)
X.INSIDE = X.INSIDE || []; X.INSIDE.push(() => { const out = []; if (TIN.visible) COINS.forEach(c => c.visible && out.push({ item: c, container: TIN })); return out; });
}
