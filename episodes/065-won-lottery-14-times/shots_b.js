// Ep 065 shots, beats 7-13 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order,
// every event keyed to words (WT / TB, with fractional fallbacks), every pose and camera a pure function of t (frames render out of
// order). 3D people (people3d.js). Every hold has a linear camera move (arcC / track) and a person or prop moving.
// [7]  B1a crossfade to the 3D US map, a toy airliner flies in from the Pacific (1992 chip)   B1b (blur flight) close on the eastern
//      state: it rises and glows on 'American', the pin drops on 'lottery', STATE LOTTO pops   B1c (blur flight) the ticket tower grows
//      on 'seven million', the counter rolls to 7,000,000, the $7,000,000 price tag on 'numbers'   B1d ('and') both towers: the gold
//      jackpot tower rises almost four times higher on 'twenty-seven', JACKPOT on 'jackpot'
// [8]  B2a crossfade to the corner shop: a team member swings a box of tickets off the counter onto the stack ('box'), the terminal
//      prints nonstop   B2b ('from') the street: two team members carry boxes past shop after shop to the van (tracking)
//      B2c the clerk: "You want how many?"
// [9]  B3a crossfade: the TV draw, balls blowing, the last balls ride the chute ('drawn')   B3b Mandel in the motel room among boxes,
//      the TV shows the numbers: "We have the winning ticket." (holds the ticket up)
// [10] B4a crossfade: the investigators' office, one flips through the rule binder, the other reads over his shoulder ('rules')
//      B4b ('one') insert: his finger runs down the rules, a page turns on 'every'   B4c ('So') he shrugs, the other shakes his head
//      B4d ('and') the draw studio: the official hands Mandel the giant cheque, camera flash on 'pay'
// [11] B5a crossfade: the school fete raffle: a kid scoops every ticket out of the bucket ('raffle')   B5b ('You') he hugs the lot,
//      grinning; the seller gapes   B5c ('prize') the seller pushes the teddy over; $50 PRIZE / ALL TICKETS $20 tags
// [12] B6a crossfade: the office: the official walks to the RULES board, stamp raised   B6b ('nobody') NO BULK BUYING stamped on
//      B6c crossfade ('And') the island: Mandel in a lounger, palms, sea, sips his coconut on 'retired'
// [13] B7 ('Would') closer: he turns to the lens and holds up a ticket; slow arc to the end
// Sets and props: prototypes/ricks-look/lotto1992b.js (mine). Mandel, the team members and the official come from agent A
// (X.P065 / lotto1992.js) when there; otherwise the same roles are made here from lotto1992.js's person(), or a stand-in model.
import * as LB from '../../prototypes/ricks-look/lotto1992b.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam, P3, FLY } = X;
// every act starts from a clean cast (resetAll, below the cast): another part's frame may have run just before this one on the same worker
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P065 = X.P065 || {});
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, arc: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), RIGHT = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // a person's own right
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); };
const fz = (h) => (h && h[2] > 0.02 ? [h[0], h[1], h[2] * 0.55] : h);   // seated: people3d reads the sticky's flat hand depth (x 1/0.55)
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const mid = (c) => c.handWorld('l').add(c.handWorld('r')).multiplyScalar(0.5);
X.INSIDE = X.INSIDE || [];
// walks: people3d learns a walk's speed from the first two calls it sees; prime each walk once so the stride is the same whatever
// frame renders first (as dia1996.js primePace), and feed walkTo the inverse of its ease so the walk runs at constant speed
const PRIMED = new Set();
const walk = (c, a, b, t, t0, t1, ry, expr, o = {}) => { const key = [c.qaName, a.x, a.z, b.x, b.z, t0, t1].map((x) => (typeof x === 'number' ? x.toFixed(3) : x)).join();
  if (!PRIMED.has(key)) { PRIMED.add(key); const um = (t0 + t1) / 2, d = Math.min(0.01, (t1 - t0) / 10); c.walkTo(cam, a, b, um, t0, t1, ry, 'walk', expr, -1e4, o); c.walkTo(cam, a, b, um + d, t0, t1, ry, 'walk', expr, -1e4 + d, o); }
  const f = clamp((t - t0) / (t1 - t0)), u = f <= 0 ? t0 : f >= 1 ? t1 : t0 + (t1 - t0) * (0.5 - Math.sin(Math.asin(1 - 2 * f) / 3));
  c.walkTo(cam, a, b, u, t0, t1, ry, 'walk', expr, t, o); };

// ---------------- agent A's cast (X.P065) or the same roles from lotto1992.js ----------------
let LA = PA.L || null; if (!LA) { try { LA = await import('../../prototypes/ricks-look/lotto1992.js'); } catch (e) { LA = null; } }
const AS = [PA.cast, PA.props, PA];
const pick = (...ks) => { for (const o of AS) if (o) for (const k of ks) if (o[k]) return o[k]; return null; };
const FB = { mandel: 'Male_Adult_03', official: 'Business_Male_03', helper0: 'Male_Adult_06', helper1: 'Wood_Male_01', clerk: 'Business_Female_04', presenter: 'Business_Female_01', invA: 'Business_Male_01', invB: 'Business_Male_04', kid: 'Male_Child_02', seller: 'Female_Adult_01' };
await P3.load(THREE, [...new Set(Object.values(FB))]);
let seedN = 6500;
const mine = (role, model, o = {}) => { const seed = ++seedN; const c = X.addCast(P3.person(THREE, X.makeSticky(THREE, { bean: true, seed, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#3f5a7a' } }), model, { seed, scale: o.scale ?? 1, tint: o.tint })); c.role = role; c.qaName = role; return c; };
const theirs = (role, i, model) => { if (LA && LA.person) { try { const c = X.addCast(LA.person(THREE, X.makeSticky, P3, role, { i })); c.qaName = 'b_' + (c.qaName || role); return c; } catch (e) { /* fall through */ } } return mine(role + (i || ''), model); };
const MANDEL = pick('MANDEL', 'mandel') || theirs('mandel', 0, FB.mandel);
const OFFICIAL = pick('OFFICIAL', 'official') || theirs('official', 0, FB.official);
const HELPERS = (() => { const h = pick('HELPERS', 'helpers'); return h && h.length >= 2 ? h : [theirs('helper', 0, FB.helper0), theirs('helper', 2, FB.helper1)]; })();
const CLERK = mine('clerk', FB.clerk), PRES = mine('presenter', FB.presenter), INVA = mine('invA', FB.invA), INVB = mine('invB', FB.invB), SELLER = mine('seller', FB.seller);
const KID = mine('kid', FB.kid);
if (CLERK.setTalk) CLERK.setTalk(X.talk('clerk'));
const talkMandel = () => { if (MANDEL.setTalk) MANDEL.setTalk(X.talk('mandel')); }; talkMandel();
resetAll = () => { for (const c of [MANDEL, OFFICIAL, ...HELPERS, CLERK, PRES, INVA, INVB, SELLER, KID]) { if (!c) continue; P0(c); c.seat = null; }
  if (CLERK.setTalk) CLERK.setTalk(X.talk('clerk')); talkMandel(); };

// ---------------- sets ----------------
const MAP = X.addSet('b_map', LB.usMap(THREE)), MM = MAP.userData.marks, MW = (x, y, z) => wp(MAP, V(x, y, z));
const SHOP = X.addSet('b_shop', await LB.shop92(THREE, X.A)), SM = SHOP.userData.marks, SW = (x, y, z) => wp(SHOP, V(x, y, z));
const STR = X.addSet('b_street', await LB.street92(THREE, X.A)), RW = (x, y, z) => wp(STR, V(x, y, z));
const STU = X.addSet('b_studio', LB.drawStudio(THREE)), DM = STU.userData.marks, DW = (x, y, z) => wp(STU, V(x, y, z));
const MOT = X.addSet('b_motel', LB.motel92(THREE)), TM = MOT.userData.marks, TW = (x, y, z) => wp(MOT, V(x, y, z));
const OFF = X.addSet('b_office', await LB.office92(THREE, X.A)), FM = OFF.userData.marks, FW = (x, y, z) => wp(OFF, V(x, y, z));
const FETE = X.addSet('b_fete', await LB.fete(THREE, X.A)), EM = FETE.userData.marks, EW = (x, y, z) => wp(FETE, V(x, y, z));
const BCH = X.addSet('b_beach', LB.beach(THREE)), BM = BCH.userData.marks, BW = (x, y, z) => wp(BCH, V(x, y, z));
const W3 = (W, v) => W(v.x, v.y, v.z);

// ---------------- props ----------------
const BOXC = P_(LB.ticketBox(THREE)), BOX1 = P_(LB.ticketBox(THREE)), BOX2 = P_(LB.ticketBox(THREE));
const TICKET = P_(LB.ticket(THREE, 0)) /* seed 0 = the six drawn numbers */, BOOK = P_(LB.ruleBook(THREE)), STAMP = P_(LB.stamp(THREE)), CHEQUE = P_(LB.cheque(THREE));
const BUCKET = P_(LB.bucket(THREE)), ARM = P_(LB.armful(THREE)), TEDDY = P_(LB.teddy(THREE));
// the raffle tags are camera-facing card meshes, not sprites: sprites write no depth, so the focus blur and the people layer cut them up
const card = (spr) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: spr.material.map, transparent: true, alphaTest: 0.4, toneMapped: false, fog: false, depthTest: false })); m.userData.base = spr.userData.base.clone(); m.userData.card = true; m.userData.inkClass = 'hidden'; m.renderOrder = 9; return m; };
const TAG50 = P_(card(LB.label(THREE, '$50 PRIZE', { fill: '#ffffff', bg: '#2a8a4a', h: 0.1 }))), TAG20 = P_(card(LB.label(THREE, 'ALL TICKETS $20', { fill: '#ffffff', bg: '#d8261c', h: 0.085 })));
const tagAt = (s, k01, p) => { s.visible = k01 > 0.01; if (!s.visible) return; s.position.copy(p); s.scale.copy(s.userData.base).multiplyScalar(Math.max(0.001, k01)); if (s.userData.card) { s.scale.z = 1; s.quaternion.copy(cam.quaternion); } s.updateMatrixWorld(true); };
// a box held in both hands: centred between the palms, turned with the person (box local x across the hands)
const holdBox = (B, c, yaw, dy = -0.16) => { const m = mid(c); showAt(B, m.add(V(0, dy, 0)), 0, yaw, 0); };

// =====================================================================================================================
// [7] "Then, in nineteen ninety-two, he found an American lottery with only seven million possible numbers, and a twenty-seven million dollar jackpot."
const T7 = TB(7), T8 = TB(8), TAmer = wt(7, 'American', 0.3), Tlott = wt(7, 'lottery', 0.38), Tseven = wt(7, 'seven', 0.52), Tnums = wt(7, 'numbers', 0.65), Tand7 = wt(7, 'and', 0.71), T27 = wt(7, 'twenty-seven', 0.76), Tdollar = wt(7, 'dollar', 0.89), Tjack = wt(7, 'jackpot', 0.94);
const ST = MM.state, TK = MM.tick, JK = MM.jack;
const mapState = (t) => ({ t, plane: (t - (T7 - 0.4)) / (TAmer + 0.1 - (T7 - 0.4)), state: smooth(TAmer - 0.1, TAmer + 0.35, t), pin: smooth(Tlott - 0.1, Tlott + 0.3, t), tag: pop(Tlott + 0.25, t),
  tick: smooth(Tseven - 0.05, Tnums + 0.15, t), count: smooth(Tseven - 0.05, Tnums + 0.1, t), price: pop(Tnums + 0.05, t), jack: smooth(T27 - 0.05, Tdollar + 0.25, t), jlab: pop(Tjack, t) });
{ const f0 = TAmer - 0.62, f1 = f0 + 0.6, g0 = Tseven - 0.17, g1 = g0 + 0.6;
  const LA_ = [2.0, 0.6, -0.5], LB_ = [ST.x, 0.9, ST.z], LC = [TK.x, 0.95, TK.z];
  const camA = (t) => { const c = arcC(MW, t, T7 - 0.3, f1 + 0.2, LA_, [16, 7.5, 5.0], 0.22, 0.18, { fov: 40 }); return { p: c.p, l: c.l, fov: 40, dof: 0 }; };
  const camB = (t) => { const c = arcC(MW, t, f0, g1, LB_, [ST.x + 4.3, 6.2, ST.z + 5.4], -0.3, 0.2, { fov: 40 }); return { p: c.p, l: c.l, fov: 40, dof: 0 }; };
  const camC = (t) => { const c = arcC(MW, t, g0, Tand7 + 0.3, LC, [TK.x + 2.3, 3.7, TK.z + 5.6], 0.3, 0.18, { fov: 40 }); return { p: c.p, l: c.l, fov: 40, dof: 0 }; };
  const PATH = FLY.flightPath({ holds: [camA, camB, camC], flights: [{ t0: f0, t1: f1, lift: 1.4, shape: 'arc' }, { t0: g0, t1: g1, lift: 1.0, shape: 'arc' }] });
  const act = (u, t) => { MAP.userData.set(mapState(t)); };
  const S1 = (t0, xf) => shot(t0, 'in', camT(t0, (t) => PATH.camAt(t), 'ws'), act, O({ place: 'b_map', xf, fly: PATH, focusOn: null, dofType: 'ws' }));
  S1(T7 - 0.05, true);       // B1a: the plane flies in over the map, flight 1 at the end
  S1(f1, false);             // B1b: the state, the pin, STATE LOTTO; flight 2 at the end
  S1(g1, false);             // B1c: the ticket tower and its counter
  fx(TAmer + 0.12, 'sparkle', () => MW(ST.x, 1.2, ST.z), 0.9); fx(Tnums + 0.1, 'sparkle', () => MW(TK.x, 1.9, TK.z), 0.8); }
// B1d ('and'): both towers side by side: the jackpot one rises almost four times higher
{ const t0 = Tand7 + 0.08, t1 = T8, L = [lerp(TK.x, JK.x, 0.62), 2.3, TK.z];
  shot(t0, 'in', camT(t0, (t) => arcC(MW, t, t0 - 0.2, t1 + 0.2, L, [L[0] - 0.2, 6.6, L[2] + 16.0], 0.2, 0.12, { fov: 40 }), 'ws', 0),
    (u, t) => { MAP.userData.set(mapState(t)); }, O({ place: 'b_map', focusOn: null, dofType: 'ws' }));
  fx(T27 + 0.1, 'sparkle', () => MW(JK.x, 2.0, JK.z), 1.2); fx(Tjack + 0.05, 'sparkle', () => MW(JK.x, MM.jackH + 1.1, JK.z), 1.4); }

// [8] "His team bought tickets by the box, from shop after shop, for days. / You want how many?"
const Tteam = wt(8, 'team', 0.05), Tbox = wt(8, 'box', 0.3), Tfrom = wt(8, 'from', 0.37), TYou8 = wt(8, 'You', 0.8), Tmany = wt(8, 'many', 0.92), T9 = TB(9);
// B2a: the shop: helper 0 swings a box off the counter end onto the stack; the clerk works the terminal
const HSP = SW(2.3, 0, -0.3), B1 = SW(2.43, 0.66, 0.35), HY0 = -1.7, HY1 = Math.atan2(B1.x - HSP.x, B1.z - HSP.z);
const Tl2 = Tbox - 0.05;
// he comes in holding a box at the chest, swings round to the stack and sets it down on 'box'
const carryBox = (t) => { const b = smooth(T8 - 0.2, Tl2 - 0.45, t), d = smooth(Tl2 - 0.4, Tl2, t), yaw = lerp(HY0, HY1, b);
  const held = HSP.clone().addScaledVector(FWD(yaw), 0.42).setY(0.98); return { p: held.lerp(B1, d), yaw, landed: t >= Tl2 }; };
const clerkKeys = (t) => { const T0p = W3(SW, SM.terminal); const k = (i, ph) => { const s = Math.floor(t * 3.3 + ph), x = -0.12 + ((s * 7 + i) % 4) * 0.08, z = 0.06 + ((s * 3 + i) % 3) * 0.04, tap = Math.max(0, Math.sin((t * 3.3 + ph) * 2 * PI)) * 0.02;
    return T0p.clone().add(V(x, 0.25 + tap, z)); }; return [k(0, 0), k(1, 0.5)]; };
const clerkAct = (t, o = {}) => { const C = W3(SW, SM.clerk), cy = 0; const [ka, kb] = clerkKeys(t); P0(CLERK);
  CLERK.place(cam, C, cy, 'idle', o.ex || [[0, 'focus']], t, { k2cam: o.k2c ?? 0, look3d: o.look ?? 0.2, grip: 0.3, ...(o.hands === false ? {} : { hl: loc(C, cy, ka), hr: loc(C, cy, kb) }) });
  if (o.headX != null) CLERK.puppet.head.rotation.x = o.headX; };
const shopAct = (t) => { const cb = carryBox(t); SHOP.userData.set({ t, stack: (cb.landed ? 5 : 4) / 8, print: 1 });
  showAt(BOXC, cb.p, 0, cb.yaw, 0); BOXC.visible = !cb.landed; const hx = (s) => cb.p.clone().addScaledVector(RIGHT(cb.yaw), s * 0.265).add(V(0, 0.17, 0));
  const rel = smooth(Tl2, Tl2 + 0.35, t), pY = cb.landed ? HY1 : cb.yaw, rest = (s) => HSP.clone().addScaledVector(RIGHT(pY), s * 0.22).addScaledVector(FWD(pY), 0.15).add(V(0, 0.95, 0));
  P0(HELPERS[0]); HELPERS[0].place(cam, HSP, pY, 'idle', [[0, 'focus'], [Tl2, 'happy']], t, { k2cam: 0, look3d: lerp(0.1, 0.4, rel), grip: 0.6, hl: loc(HSP, pY, lerpV(hx(1), rest(1), rel)), hr: loc(HSP, pY, lerpV(hx(-1), rest(-1), rel)) });
  clerkAct(t); };
{ const t0 = T8 - 0.05, t1 = Tfrom - 0.03, L = [2.2, 1.05, -0.25];
  shot(t0, 'in', camT(t0, (t) => arcC(SW, t, t0 - 0.2, t1 + 0.2, L, [0.95, 1.6, 2.7], -0.34, 0.2, { fov: 44 }), 'ms'),
    (u, t) => { shopAct(t); }, O({ place: 'b_shop', xf: true, focusOn: HELPERS[0] }));
  fx(Tl2 + 0.02, 'dust', () => B1.clone().add(V(0, 0.05, 0)), 0.5); }
// B2b: the street: two team members carry boxes along the pavement toward the van, past the shops (camera tracks with them)
const VX = 1.3, Tw0 = Tfrom - 0.03, Tw1 = TYou8 - 0.25, wa = Tw0 - 0.3, wb = Tw1 + 0.4, WD = VX * (wb - wa);
const W1a = RW(-3.6, 0.12, 1.85), W1b = RW(-3.6 + WD, 0.12, 1.85), W2a = RW(-5.1, 0.12, 1.2), W2b = RW(-5.1 + WD, 0.12, 1.2);
const CARRY = { hl: [-0.265, 1.12, 0.3], hr: [0.265, 1.12, 0.3] };   // local: in front of the chest, a box width apart
{ const t0 = Tw0, t1 = Tw1, ry = PI / 2;
  shot(t0, 'day', camT(t0, (t) => { const x = -3.6 + VX * (t - wa); return { p: RW(x + 3.0, 1.55, 4.4), l: RW(x - 0.05, 1.25, 1.2), fov: 42 }; }, 'ms'),
    (u, t) => { for (const [c, a, b, B] of [[HELPERS[0], W1a, W1b, BOX1], [HELPERS[1], W2a, W2b, BOX2]]) { P0(c); walk(c, a, b, t, wa, wb, ry, [[0, 'focus']], { k2cam: 0, look3d: 0.3, grip: 0.6, ...CARRY }); holdBox(B, c, ry); } },
    O({ place: 'b_street', focusOn: HELPERS[0], sunYaw: 1, sunEl: 40 })); }
// B2c: the clerk, eyebrows up: "You want how many?" (her mouth follows her voice); the terminal still printing in front of her
{ const t0 = Tw1, t1 = T9, L = [0.22, 1.5, -1.6];
  shot(t0, 'in', camT(t0, (t) => arcC(SW, t, t0 - 0.2, t1 + 0.2, L, [0.6, 1.55, 0.35], -0.3, 0.16, { fov: 38 }), 'cu'),
    (u, t) => { SHOP.userData.set({ t, stack: 5 / 8, print: 1 }); const k = smooth(TYou8 - 0.25, TYou8 + 0.1, t);
      clerkAct(t, { ex: [[0, 'focus'], [TYou8 - 0.15, 'surprised'], [Tmany + 0.1, 'sceptical']], look: lerp(0.3, 0.75, k), k2c: 0.3, hands: false, headX: -0.06 * k }); },
    O({ place: 'b_shop', focusOn: CLERK, dofType: 'cu' })); }

// [9] "Then the numbers were drawn. / We have the winning ticket."
const Tdrawn = wt(9, 'drawn', 0.4), TWe = wt(9, 'We', 0.52), Twin = wt(9, 'winning', 0.7), Tticket9 = wt(9, 'ticket', 0.82), T10 = TB(10);
// B3a: the draw: balls blowing; the last three balls ride the chute into the rack; the presenter waves at the machine
const PRP = W3(DW, DM.presenter).add(V(-0.45, 0, 0.15)), PRY = -0.5;
const presAct = (t, o = {}) => { const g = o.point ?? 0, hand = PRP.clone().addScaledVector(RIGHT(PRY), 0.35).addScaledVector(FWD(PRY), 0.35).add(V(0, 1.25 + 0.08 * Math.sin(t * 5), 0));
  P0(PRES); PRES.place(cam, PRP, PRY, 'idle', o.ex || [[0, 'happy']], t, { k2cam: 0.3, look3d: 0.5, ...(g > 0.01 ? { hl: loc(PRP, PRY, lerpV(PRP.clone().addScaledVector(RIGHT(PRY), 0.22).add(V(0, 0.9, 0.05)), hand, g)) } : {}) }); };
{ const t0 = T9 - 0.05, t1 = TWe - 0.13, L = [0.55, 1.65, -0.9];
  shot(t0, 'in', camT(t0, (t) => arcC(DW, t, t0 - 0.2, t1 + 0.2, L, [1.25, 1.8, 3.7], 0.3, 0.2, { fov: 46 }), 'fs'),
    (u, t) => { STU.userData.set({ t, drawn: lerp(3, 6, smooth(T9 - 0.1, Tdrawn + 0.2, t)) }); presAct(t, { point: smooth(T9, T9 + 0.4, t), ex: [[0, 'happy'], [Tdrawn, 'grin']] }); },
    O({ place: 'b_studio', xf: true, focusOn: PRES, dofType: 'fs' }));
  fx(Tdrawn + 0.15, 'sparkle', () => DW(-1.75, DM.machine.y + 0.3, DM.machine.z), 0.8); }
// B3b: the motel room: boxes to the ceiling, the TV shows all six numbers; Mandel holds up the ticket: "We have the winning ticket."
const MP = W3(TW, TM.mandel), MY = 0.15;
const ticketIn = (c, side, roll = 0) => { const hw = c.handWorld(side), toC = cam.position.clone().sub(hw).normalize(); showAt(TICKET, hw.addScaledVector(toC, 0.035).add(V(0, 0.05, 0)), 0, Math.atan2(toC.x, toC.z), roll); };
{ const t0 = TWe - 0.13, t1 = T10, L = [TM.mandel.x - 0.25, 1.45, TM.mandel.z];
  shot(t0, 'in', camT(t0, (t) => arcC(TW, t, t0 - 0.2, t1 + 0.2, L, [L[0] + 0.85, 1.55, L[2] + 2.25], -0.32, 0.18, { fov: 40 }), 'ms'),
    (u, t) => { MOT.userData.set({ t, k: 1 }); talkMandel(); const up = smooth(TWe - 0.15, TWe + 0.3, t), sh = 0.03 * Math.sin(t * 13) * smooth(Twin - 0.1, Twin + 0.1, t);
      const hand = MP.clone().addScaledVector(RIGHT(MY), 0.3).addScaledVector(FWD(MY), 0.3).add(V(0, lerp(1.05, 1.5, up) + sh, 0));
      P0(MANDEL); MANDEL.place(cam, MP, MY, 'idle', [[0, 'happy'], [TWe, 'grin'], [Tticket9, 'happy']], t, { k2cam: 0.3, look3d: 0.75, grip: 0.75, hl: loc(MP, MY, hand) });
      ticketIn(MANDEL, 'l', 0.1 * Math.sin(t * 3)); },
    O({ place: 'b_motel', focusOn: MANDEL }));
  fx(Twin + 0.05, 'sparkle', () => TICKET.position.clone().add(V(0, 0.1, 0)), 0.5); }

// [10] "You see, nothing in the rules said one person couldn't buy almost every ticket. So investigators found nothing illegal, and the lottery had to pay."
const Trules = wt(10, 'rules', 0.16), Tone10 = wt(10, 'one', 0.24), Tevery = wt(10, 'every', 0.42), TSo = wt(10, 'So', 0.54), Tinv = wt(10, 'investigators', 0.57), Tillegal = wt(10, 'illegal', 0.73), Tand10 = wt(10, 'and', 0.8), Tpay = wt(10, 'pay', 0.96), T11 = TB(11);
const BKP = W3(FW, FM.desk).add(V(0.0, 0.0, -0.22)), BKY = 0;   // the binder on the desk, spine along z
const IA = FW(-0.6, 0, -1.34), IAY = 0, IB = FW(0.18, 0, -1.55), IBY = -0.8;
const PW_ = 0.21;
// flip cycle: 0.35 of each cycle the hand travels back over the binder, 0.65 it turns a page (pure in t)
const flipAt = (t, ta, per) => { const c = Math.max(0, (t - ta) / per), n = Math.floor(c), ph = c - n; return ph < 0.35 ? { flip: n, hand: ph / 0.35, turning: false } : { flip: n + (ph - 0.35) / 0.65, hand: 1, turning: true, f: (ph - 0.35) / 0.65 }; };
const bookAct = (q) => { showAt(BOOK, BKP, 0, BKY, 0); BOOK.userData.set({ flip: q }); };
const edgeW = (f) => { const e = f * f * (3 - 2 * f), a = PI * e; return BOOK.localToWorld(V(PW_ * Math.cos(a) * 0.92, 0.05 + PW_ * Math.sin(a) * 0.92, 0.05)); };
const invAAct = (t, q) => { P0(INVA); INVA.place(cam, IA, IAY, 'idle', q.ex || [[0, 'focus']], t, { k2cam: 0, look3d: q.look ?? 0.15, grip: 0.4, hr: loc(IA, IAY, q.hl), ...(q.hr ? { hl: loc(IA, IAY, q.hr) } : {}) }); INVA.puppet.head.rotation.x = q.headX ?? 0.3; };
const invBAct = (t, q = {}) => { P0(INVB); INVB.place(cam, IB, IBY, 'idle', q.ex || [[0, 'sceptical']], t, { k2cam: 0.1, look3d: q.look ?? 0.2 }); INVB.puppet.head.rotation.x = q.headX ?? 0.25; if (q.shake) INVB.puppet.head.rotation.y = 0.28 * Math.sin((t - q.shake) * 2 * PI * 1.6) * smooth(q.shake, q.shake + 0.15, t); };
const leftRest = () => BKP.clone().add(V(-0.3, 0.06, 0.06));
// B4a: across the desk: investigator A flips through the binder, B reads over his shoulder
{ const t0 = T10 - 0.05, t1 = Tone10 - 0.05, L = [-0.5, 1.2, -1.2];
  shot(t0, 'in', camT(t0, (t) => arcC(FW, t, t0 - 0.2, t1 + 0.2, L, [-0.15, 1.6, 1.35], 0.34, 0.2, { fov: 42 }), 'ms'),
    (u, t) => { const q = flipAt(t, T10 - 0.4, 0.72); bookAct(q.flip); const hand = q.turning ? edgeW(q.f) : edgeW(1).lerp(edgeW(0), q.hand).add(V(0, 0.05 * Math.sin(PI * q.hand), 0));
      invAAct(t, { hl: hand, hr: leftRest(), ex: [[0, 'focus'], [Trules, 'sceptical']] }); invBAct(t); },
    O({ place: 'b_office', xf: true, focusOn: INVA })); }
// B4b: insert on the binder: his finger runs down the rules; a page turns on 'every'
{ const t0 = Tone10 - 0.05, t1 = TSo - 0.15, L = [BKP.x - OFF.position.x, BKP.y + 0.05, BKP.z - OFF.position.z], tf = Tevery - 0.2;
  shot(t0, 'in', camT(t0, (t) => arcC(FW, t, t0 - 0.2, t1 + 0.2, L, [L[0] + 0.12, L[1] + 0.42, L[2] + 0.78], 0.75, 0.34, { fov: 40 }), 'insert'),
    (u, t) => { let hand; if (t < tf) { bookAct(1); const run = smooth(t0 + 0.05, tf - 0.25, t), finger = BOOK.localToWorld(V(PW_ * 0.55, 0.07, lerp(-0.1, 0.11, run))); hand = finger.lerp(edgeW(0), smooth(tf - 0.25, tf, t)); }
      else { const q = flipAt(t, tf - 0.72 * 0.35, 0.72); bookAct(1 + q.flip); hand = q.turning ? edgeW(q.f) : edgeW(1).lerp(edgeW(0), q.hand).add(V(0, 0.05 * Math.sin(PI * q.hand), 0)); }
      invAAct(t, { hl: hand, hr: leftRest(), ex: [[0, 'focus']], headX: 0.35 }); invBAct(t, { look: 0.1 }); },
    O({ place: 'b_office', focusOn: null, dofType: 'insert' })); }
// B4c: he straightens up and shrugs; B shakes his head ('nothing illegal')
{ const t0 = TSo - 0.15, t1 = Tand10 - 0.05, L = [-0.2, 1.4, -1.4];
  shot(t0, 'in', camT(t0, (t) => arcC(FW, t, t0 - 0.2, t1 + 0.2, L, [0.15, 1.65, 2.0], -0.8, 0.36, { fov: 40 }), 'ms'),
    (u, t) => { bookAct(2); const k = smooth(Tillegal - 0.35, Tillegal + 0.1, t) * (1 - 0.3 * smooth(Tand10 - 0.4, Tand10, t)), up = smooth(t0, t0 + 0.45, t);
      const side = (sg) => IA.clone().addScaledVector(RIGHT(IAY), sg * lerp(0.2, 0.45, k)).addScaledVector(FWD(IAY), lerp(0.14, 0.32, k)).add(V(0, lerp(0.95, 1.12, k), 0));
      const onBook = (sg) => BKP.clone().add(V(-sg * 0.12, 0.08, 0.05));
      invAAct(t, { hl: lerpV(onBook(-1), side(-1), up), hr: lerpV(onBook(1), side(1), up), ex: [[0, 'focus'], [Tinv, 'sceptical'], [Tillegal - 0.1, 'kind']], look: lerp(0.15, 0.7, up), headX: lerp(0.3, 0, up) });
      INVA.puppet.head.rotation.z = 0.14 * k; invBAct(t, { ex: [[0, 'sceptical'], [Tillegal, 'worried']], shake: Tillegal - 0.2, headX: lerp(0.25, 0.05, up), look: 0.35 }); },
    O({ place: 'b_office', focusOn: INVA })); }
// B4d: the draw studio stage: the official hands Mandel the giant cheque; flash on 'pay'
const OP = DW(-0.98, 0.3, 0.85), OY = 0.55, MP2 = DW(0.98, 0.3, 0.85), MY2 = -0.55;
const chequeAt = (t) => { const s = smooth(Tand10 - 0.1, Tpay - 0.2, t); return { p: DW(lerp(-0.3, 0.05, s), 1.18 + 0.04 * Math.sin(t * 4), 1.05), tilt: 0.04 * Math.sin(t * 3) }; };
{ const t0 = Tand10 - 0.05, t1 = T11, L = [0, 1.4, 0.8];
  shot(t0, 'in', camT(t0, (t) => arcC(DW, t, t0 - 0.2, t1 + 0.2, L, [0.5, 1.6, 6.3], 0.26, 0.16, { fov: 40 }), 'fs'),
    (u, t) => { STU.userData.set({ t, drawn: 6 }); talkMandel(); const c = chequeAt(t); showAt(CHEQUE, c.p, 0, 0, c.tilt);
      const cw = (x, y) => CHEQUE.localToWorld(V(x, y, 0.03)), H = 0.3;
      P0(OFFICIAL); OFFICIAL.place(cam, OP, OY, 'idle', [[0, 'kind'], [Tpay, 'happy']], t, { k2cam: 0, look3d: 0.5, grip: 0.7, hl: loc(OP, OY, cw(-0.62, H * 0.55)), hr: loc(OP, OY, cw(-0.66, -H * 0.5)) });
      P0(MANDEL); MANDEL.place(cam, MP2, MY2, 'idle', [[0, 'happy'], [Tpay - 0.2, 'grin']], t, { k2cam: 0, look3d: 0.7, grip: 0.7, hl: loc(MP2, MY2, cw(0.66, -H * 0.5)), hr: loc(MP2, MY2, cw(0.62, H * 0.55)) }); },
    O({ place: 'b_studio', focusOn: MANDEL, dofType: 'fs' }));
  fx(Tpay + 0.02, 'flash', () => DW(0.9, 1.9, 1.6), 0.6); fx(Tpay + 0.1, 'sparkle', () => DW(0.1, 1.6, 1.1), 1.0); }

// [11] "It's like buying every ticket in a raffle. You can't lose, as long as the prize is worth more than all the tickets."
const Tbuy11 = wt(11, 'buying', 0.06), Traffle = wt(11, 'raffle', 0.3), TYou11 = wt(11, 'You', 0.36), Tlose = wt(11, 'lose', 0.42), Tprize = wt(11, 'prize', 0.63), Tworth = wt(11, 'worth', 0.71), Ttick11 = wt(11, 'tickets', 0.88), T12 = TB(12);
const KP = W3(EW, EM.kid), KY = EM.kidYaw, SP = W3(EW, EM.seller).add(V(0.08, 0, 0.12)), SY = 0.75, BKT = W3(EW, EM.bucket);
const scoop = (t) => smooth(Tbuy11 - 0.1, Traffle + 0.15, t);
// three scoops: the hands dip into the bucket and come back to the chest
const armAt = (t) => { const k = scoop(t), chest = KP.clone().addScaledVector(FWD(KY), 0.28).add(V(0, 0.96, 0)), dip = BKT.clone().add(V(0, 0.33, 0)), ph = k * 3, f = ph - Math.floor(ph), dk = k >= 1 ? 0 : Math.sin(PI * f) ** 2;
  return { k, hands: chest.clone().lerp(dip, dk), chest }; };
const kidAct = (t, o = {}) => { const a = armAt(t), c = a.k >= 1 ? a.chest : a.hands, hug = o.hug ?? 0, sq = 0.02 * Math.sin(t * 6) * hug;
  P0(KID); KID.place(cam, KP, KY, 'idle', o.ex || [[0, 'focus']], t, { k2cam: 0, look3d: o.look ?? 0.4, grip: 0.5, hl: loc(KP, KY, c.clone().addScaledVector(RIGHT(KY), 0.13 + sq)), hr: loc(KP, KY, c.clone().addScaledVector(RIGHT(KY), -0.13 - sq)) });
  showAt(BUCKET, BKT, 0, 0, 0); BUCKET.userData.set({ fill: 1 - a.k });
  showAt(ARM, mid(KID).add(V(0, 0.02, 0)), 0, KY, 0, Math.max(0.05, Math.min(1, a.k * 1.2))); };
const sellerAct = (t, o = {}) => { P0(SELLER); const g = o.push ?? 0, tp = o.teddy;
  SELLER.place(cam, SP, SY, 'idle', o.ex || [[0, 'kind']], t, { k2cam: 0, look3d: o.look ?? 0.5, grip: 0.4, ...(tp && g > 0.01 ? { hl: loc(SP, SY, lerpV(SP.clone().addScaledVector(RIGHT(SY), 0.22).add(V(0, 0.9, 0.12)), tp.clone().add(V(0.16, 0.4, -0.06)), g)), hr: loc(SP, SY, lerpV(SP.clone().addScaledVector(RIGHT(SY), -0.22).add(V(0, 0.9, 0.12)), tp.clone().add(V(0.02, 0.4, -0.16)), g)) } : {}) }); };
const teddyAt = (t) => { const s = smooth(Tworth - 0.2, Tworth + 0.35, t); return W3(EW, EM.prize).add(V(lerp(0, -0.25, s), 0, lerp(0, 0.12, s))); };
// B5a: along the raffle table: the kid scoops the bucket empty
{ const t0 = T11 - 0.05, t1 = TYou11 - 0.06, L = [-0.7, 1.0, -0.15];
  shot(t0, 'day', camT(t0, (t) => arcC(EW, t, t0 - 0.2, t1 + 0.2, L, [1.0, 1.95, 2.9], 0.5, 0.3, { fov: 42 }), 'ms'),
    (u, t) => { kidAct(t, { ex: [[0, 'focus'], [Traffle, 'happy']] }); sellerAct(t, { ex: [[0, 'kind'], [Traffle - 0.2, 'surprised']] }); showAt(TEDDY, teddyAt(t), 0, 0.6, 0); },
    O({ place: 'b_fete', xf: true, focusOn: KID, sunYaw: -1, sunEl: 40 })); }
// B5b: closer: he hugs the whole heap, grinning; the seller gapes behind
{ const t0 = TYou11 - 0.06, t1 = Tprize - 0.12, L = [-1.1, 1.05, 0.1];
  shot(t0, 'day', camT(t0, (t) => arcC(EW, t, t0 - 0.2, t1 + 0.2, L, [0.2, 1.5, 1.35], -0.34, 0.18, { fov: 40 }), 'cu'),
    (u, t) => { kidAct(t, { hug: 1, ex: [[0, 'happy'], [Tlose, 'grin']], look: 0.7 }); sellerAct(t, { ex: [[0, 'surprised'], [Tlose, 'shock']], look: 0.3 }); showAt(TEDDY, teddyAt(t), 0, 0.6, 0); },
    O({ place: 'b_fete', focusOn: KID, dofType: 'cu', sunYaw: -1, sunEl: 40 })); }
// B5c: the seller pushes the teddy over; $50 PRIZE pops on 'prize', ALL TICKETS $20 on 'tickets'
{ const t0 = Tprize - 0.12, t1 = T12, L = [-0.62, 1.1, -0.15];
  shot(t0, 'day', camT(t0, (t) => arcC(EW, t, t0 - 0.2, t1 + 0.2, L, [1.0, 1.9, 2.75], 0.45, -0.42, { fov: 50 }), 'ms', 0),   // no focus blur: the price tags stay crisp
    (u, t) => { kidAct(t, { hug: 1, ex: [[0, 'grin'], [Tworth + 0.3, 'happy']], look: 0.5 }); const tp = teddyAt(t); showAt(TEDDY, tp, 0, 0.6, 0);
      sellerAct(t, { push: smooth(Tworth - 0.4, Tworth - 0.15, t) * (1 - smooth(Tworth - 0.02, Tworth + 0.3, t)), teddy: tp, ex: [[0, 'worried'], [Tworth, 'kind']], look: 0.4 });
      tagAt(TAG50, pop(Tprize, t), W3(EW, EM.prize).add(V(-0.22, 0.3, 0.42))); tagAt(TAG20, pop(Ttick11, t), W3(EW, EM.prize).add(V(-0.4, 0.1, 0.42))); },
    O({ place: 'b_fete', focusOn: KID, sunYaw: -1, sunEl: 40 }));
  fx(Tprize + 0.05, 'sparkle', () => W3(EW, EM.prize).add(V(-0.22, 0.3, 0.42)), 0.5); }

// [12] "Lotteries changed their rules so nobody could do it again. And Mandel retired to a tropical island."
const Trules12 = wt(12, 'rules', 0.2), Tnobody = wt(12, 'nobody', 0.28), TAnd12 = wt(12, 'And', 0.55), Tretired = wt(12, 'retired', 0.65), Tisland = wt(12, 'island', 0.9), T13 = TB(13);
const OB = FW(-0.68, 0, -1.85), OBY = 1.02, HIT = W3(FW, FM.board).add(V(-0.5, -0.34, 0.03)), Thit = Tnobody;
const stampHand = (t) => { const ready = OB.clone().addScaledVector(FWD(OBY), 0.3).addScaledVector(RIGHT(OBY), 0.12).add(V(0, 1.32, 0)), back = HIT.clone().add(V(0.0, 0.08, 0.24)), k1 = smooth(Thit - 0.55, Thit - 0.12, t), k2 = smooth(Thit - 0.12, Thit, t), k3 = smooth(Thit + 0.25, Thit + 0.6, t);
  return ready.clone().lerp(back, k1).lerp(HIT.clone().add(V(0, 0, 0.12)), k2).lerp(back, k3); };
const officialAct = (t, o = {}) => { P0(OFFICIAL);
  if (o.walk && t < o.w1) walk(OFFICIAL, o.wa, OB, t, o.w0, o.w1, OBY, [[0, 'focus']], { k2cam: 0, look3d: 0.2, grip: 0.8, hl: loc(OB, OBY, stampHand(o.w1)) });
  else OFFICIAL.place(cam, OB, OBY, 'idle', o.ex || [[0, 'focus'], [Thit + 0.2, 'smug']], t, { k2cam: 0, look3d: o.look ?? 0.25, grip: 0.8, hl: loc(OB, OBY, stampHand(t)) });
  showAt(STAMP, OFFICIAL.handWorld('l').add(V(0, 0, -0.12)), PI / 2, 0, 0); };
// B6a: the official walks up to the RULES board, stamp in hand
{ const t0 = T12 - 0.05, t1 = Thit - 0.3, WA = FW(-1.95, 0, -1.5), L = [-0.35, 1.35, -1.85];
  shot(t0, 'in', camT(t0, (t) => arcC(FW, t, t0 - 0.2, t1 + 0.2, L, [0.7, 1.5, 0.75], 0.32, 0.2, { fov: 44 }), 'ms'),
    (u, t) => { OFF.userData.set({ rule5: 0 }); officialAct(t, { walk: true, wa: WA, w0: T12 - 0.3, w1: Trules12 + 0.05 }); },
    O({ place: 'b_office', xf: true, focusOn: OFFICIAL })); }
// B6b: close on the board: the stamp lands on 'nobody' and 5. NO BULK BUYING! appears
{ const t0 = Thit - 0.3, t1 = TAnd12 - 0.08, L = [FM.board.x - 0.45, FM.board.y - 0.45, FM.board.z + 0.3];
  shot(t0, 'in', camT(t0, (t) => arcC(FW, t, t0 - 0.2, t1 + 0.2, L, [L[0] + 1.0, L[1] + 0.05, L[2] + 2.7], -0.3, 0.2, { fov: 40 }), 'ms'),
    (u, t) => { OFF.userData.set({ rule5: smooth(Thit - 0.01, Thit + 0.2, t) }); officialAct(t, { look: 0.45 }); },
    O({ place: 'b_office', focusOn: OFFICIAL }));
  fx(Thit + 0.02, 'impact', () => HIT.clone().add(V(0, 0, 0.05)), 0.4); fx(Thit + 0.05, 'dust', () => HIT.clone().add(V(0, -0.05, 0.05)), 0.35); }
// B6c: the island: Mandel in the lounger, sips his coconut on 'retired', raises it on 'island'
const CHP = W3(BW, BM.chair.p), CHY = BM.chair.yaw, DRINK = BM.drink;
const beachAct = (t, o = {}) => { BCH.userData.set({ t }); const sip = smooth(Tretired - 0.25, Tretired + 0.15, t) * (1 - smooth(Tretired + 0.55, Tretired + 0.9, t)), raise = o.raise ?? smooth(Tisland - 0.3, Tisland + 0.1, t);
  const rest = CHP.clone().addScaledVector(RIGHT(CHY), 0.24).addScaledVector(FWD(CHY), 0.2).add(V(0, 0.74, 0)), mouth = CHP.clone().addScaledVector(RIGHT(CHY), 0.07).addScaledVector(FWD(CHY), 0.16).add(V(0, 1.08, 0)), up = CHP.clone().addScaledVector(RIGHT(CHY), 0.36).addScaledVector(FWD(CHY), 0.22).add(V(0, 1.18, 0));
  const hand = rest.clone().lerp(mouth, sip).lerp(up, raise), tk = o.ticket ?? 0, tkH = CHP.clone().addScaledVector(RIGHT(CHY), -0.28).addScaledVector(FWD(CHY), lerp(0.18, 0.32, tk)).add(V(0, lerp(0.72, 1.12, tk), 0));
  P0(MANDEL); MANDEL.place(cam, CHP, CHY, 'sit', o.ex || [[0, 'happy']], t, { seat: BM.seatH, edge: 0.22, k2cam: 0, look3d: o.look ?? 0.35, grip: 0.7, hl: fz(loc(CHP, CHY, hand)), ...(tk > 0.01 ? { hr: fz(loc(CHP, CHY, tkH)) } : {}) });
  MANDEL.seat = BCH.userData.lounger; MANDEL.puppet.head.rotation.y = o.headY ?? 0.0;
  DRINK.position.copy(BCH.worldToLocal(MANDEL.handWorld('l').add(V(0, -0.06, 0)))); DRINK.updateMatrixWorld(true);
  if (tk > 0.01) ticketIn(MANDEL, 'r', -0.1); };
{ const t0 = TAnd12 - 0.08, t1 = T13, L = [0.05, 0.95, 0.55];
  shot(t0, 'day', camT(t0, (t) => arcC(BW, t, t0 - 0.2, t1 + 0.2, L, [1.3, 1.35, 3.6], 0.7, 0.34, { fov: 42 }), 'ms'),
    (u, t) => { talkMandel(); beachAct(t, { ex: [[0, 'happy'], [Tretired + 0.3, 'grin']], headY: 0.2 * Math.sin(t * 0.9) }); },
    O({ place: 'b_beach', xf: true, focusOn: MANDEL, sunYaw: -1, sunEl: 45 }));
  fx(Tisland + 0.05, 'sparkle', () => MANDEL.handWorld('l').add(V(0, 0.2, 0)), 0.5); }

// [13] "Would you have chipped in for his tickets?"  B7: closer: he turns to the lens and holds up a ticket; slow arc to the end
const Twould = wt(13, 'Would', 0.0), Tchip = wt(13, 'chipped', 0.3), Ttick13 = wt(13, 'tickets', 0.75);
{ const t0 = T13, L = [0.0, 1.05, 0.6];
  shot(t0, 'day', camT(t0, (t) => arcC(BW, t, t0 - 0.1, DUR + 0.3, L, [-0.75, 1.25, 2.35], -0.6, 0.3, { fov: 40 }), 'ms'),
    (u, t) => { talkMandel(); const turn = smooth(t0, t0 + 0.5, t), down = smooth(t0, t0 + 0.45, t); beachAct(t, { raise: 1 - down, ticket: smooth(Tchip - 0.3, Tchip + 0.1, t), ex: [[0, 'happy'], [Twould + 0.2, 'smug'], [Ttick13, 'grin']], look: lerp(0.3, 0.85, turn), headY: lerp(0.35, 0, turn) }); },
    O({ place: 'b_beach', focusOn: MANDEL, sunYaw: -1, sunEl: 45 })); }
X.P065.B = { LB, MAP, SHOP, STR, STU, MOT, OFF, FETE, BCH };
}
