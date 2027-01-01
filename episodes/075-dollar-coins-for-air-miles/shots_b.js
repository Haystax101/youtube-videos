// Ep 075 shots, beats 7-13 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and prop value a pure function of t (frames render out of
// order), every act starts from a clean cast (resetAll: head/body/root rotation, talk, turn, seat).
// Flat stick-figure cast (agent A's flat()/flatify(): makeSticky, rich faces, hands solved onto world points), studio finish, castLight via the page. Every hold has a camera move AND a person or prop moving.
// [7]  B7a (crossfade) the circle diagram: the flier behind the round table points at the CARD, the $1,000 token rides to the COINS
//      B7b ('cost') close over CARD and COINS: "$1,000 = $1,000" pops on 'exactly'; the token rides on to the BANK
//      B7c ('The') high orbit over the table: the money whizzes round and round the circle, the MILES counter ticks with every lap
//      B7d ('but') the flier and the MILES counter: snap in on 'stayed', the plane takes off, he punches the air
// [8]  B8  (crossfade) 2008, the flier's spare room: close on the order page, MAX slams onto the quantity box on 'limit'; the camera pulls
//      back on 'It': he grins at us and clicks, five more order windows pop up, boxes keep landing on the stack behind him
// [9]  B9a (crossfade) 2011, the government office: the official raises the big stamp and slams NO CREDIT CARDS on 'cards'
//      B9b ('This', his own voice) close: "This is a clear abuse!", finger jabbing, fist on the desk on 'abuse'
// [10] B10a ('But') he sighs and opens the big law book on 'admitted': NOT ILLEGAL on 'nobody'
//      B10b (crossfade, 'had') the plane cabin: the flier in the window seat waves at us, clouds stream past (chip NOT ILLEGAL)
// [11] B11a (crossfade, 'buying') the sandwich shop: the customer's 10 note swapped for the keeper's identical 10 note on 'note'
//      B11b ('and') she slides a sandwich over on 'sandwich' (FREE pops), shrugs on 'every'; he grins
// [12] B12a (crossfade, 'And') the warehouse, low: a forklift with a pallet of coin sacks rolls up the aisle; the board rolls to 1,000,000,000+
//      B12b ('piled') crane up and back over rows of sacks and boxes to the horizon; the forks lift the pallet
// [13] B13 (crossfade, 'spend') the cabin: the flier holds a dollar coin up to the lens and flips it; chip CLEVER OR CHEEKY?
// Sets and props: prototypes/ricks-look/coins2010b.js (mine). THE FLIER comes from agent A (X.P075.cast.FLIER, or a CAST member named
// 'flier'); my own people: the official, the deli keeper and customer, the forklift driver. Stand-ins if A's are missing.
import * as CB from '../../prototypes/ricks-look/coins2010b.js';
import * as C from '../../prototypes/ricks-look/coins2010.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P075 = X.P075 || {});
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T0, t, d = 0.18) => { const k = ease(T0 - 0.04, T0 + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T0 - d) * 7) * (k >= 1 ? 1 : 0)); };
const bump = (t, hits, len = 0.22) => { let a = 0; for (const h of hits) if (t >= h && t < h + len) a = Math.max(a, Math.sin((t - h) / len * PI)); return a; };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const mixCam = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k) });
const snapIn = (c, t, w, d = 5) => { c.fov = (c.fov ?? 40) - d * ease(w - 0.06, w + 0.1, t); return c; };
// flat heads are about twice the size of the 3D ones: close framings pull back along the same move (k) and lift (dy), dx slides the lens sideways
const pullC = (c, k = 1, dy = 0, dx = 0) => { c.p.sub(c.l).multiplyScalar(k).add(c.l); c.p.y += dy; c.l.y += dy; c.p.x += dx; return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, arc: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), RIGHT = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // a person's own right
const fz = (h) => h;   // seated hands: world offsets as they are (flatify solves them onto world points)
// hl / hr are the sticky's 'l' / 'r': for a person facing +z, 'l' is their own right (camera-left). side(P, Y, +1, ...) is the 'l' side.
const side = (P, Y, sg, w, y, f = 0) => P.clone().addScaledVector(RIGHT(Y), sg * w).addScaledVector(FWD(Y), f).add(V(0, y, 0));
const toCam = (p) => cam.position.clone().sub(p).normalize();
const faceCam = (o) => { o.parent && o.parent.updateMatrixWorld(true); o.quaternion.copy(cam.quaternion); if (o.parent && o.parent !== X.scene) o.quaternion.premultiply(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert()); o.updateMatrixWorld(true); };
X.INSIDE = X.INSIDE || [];
if (X.LOOK) { const L = CB.lookFor(THREE); for (const [k, q] of Object.entries(L)) if (!X.LOOK[k]) X.LOOK[k] = q; if (X.makeEnv) X.makeEnv(); }
const ENV = (k, alt) => (X.LOOK && X.LOOK[k] ? k : alt);

// ---------------------------------------------------------------- cast: A's flier, my own people
// my own people as flat figures (same recipe as agent A's FLATSPEC; stand-ins from A's specs if A is missing)
const FBSPEC = {
  keeper: { seed: 7501, hat: 'none', hair: '#3a2416', hairStyle: 'bun', brows: 'thick', wide: 0.96, costume: { base: '#f4f1ea', apron: '#2a6a4a', trousers: '#3a3a48', seed: 7501 }, sleeve: '#f4f1ea', legC: '#3a3a48', shoe: '#2a2a32' },
  customer: { seed: 7502, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.04, costume: { base: '#3a6ab8', coat: '#2e5a9e', lapels: '#22467e', buttons: '#e8d8a0', seed: 7502 }, sleeve: '#2e5a9e', legC: '#2a2a34', shoe: '#eeeee8' },
  driver: { seed: 7503, hat: 'beanie', hatC: '#ff8a1a', hair: '#7a4a2c', hairStyle: 'side', brows: 'bushy', browC: '#5a3420', tache: true, tacheC: '#5a3420', wide: 1.1, costume: { base: '#e8e030', stripes: '#c8ccd4', stripeN: 4, trousers: '#2a3446', seed: 7503 }, sleeve: '#e8e030', legC: '#2a3446', shoe: '#2a2226' } };
const flatify = PA.flatify || ((c) => c);
const mine = (role) => { const c = X.addCast(flatify(X.makeSticky(THREE, { bean: true, rich: X.RICH, ...FBSPEC[role] }))); c.role = role; c.qaName = 'b_' + role; return c; };
const theirs = (role) => { const c = PA.flat ? PA.flat(role) : X.addCast(X.makeSticky(THREE, { bean: true, rich: X.RICH, seed: 790 })); c.qaName = 'b_' + (c.qaName || role); return c; };
const findCast = (re) => X.CAST.find(c => re.test(c.qaName || '') || re.test(c.role || ''));
const AC = PA.cast || {};
const FLIER = AC.FLIER || AC.flier || PA.FLIER || findCast(/^flier$/i) || theirs('flier');
const OFFICIAL = AC.OFFICIAL || AC.official || findCast(/^official$/i) || theirs('official');
const KEEPER = mine('keeper'), CUSTOMER = mine('customer'), DRIVER = mine('driver');
const MINE = [FLIER, OFFICIAL, KEEPER, CUSTOMER, DRIVER];
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); };
resetAll = () => { if (PA.helpers && PA.helpers.reset) PA.helpers.reset(); for (const c of MINE) { P0(c); c.seat = null; if (c.setTalk) c.setTalk(null); c.turn = null; } };
const pose = (c, P, Y, ps, ex, t, o = {}) => { c.place(cam, P, Y, ps, ex, t, { k2cam: 0, look3d: 0.6, grip: 0.55, ...o }); return c; };

// ---------------------------------------------------------------- sets
const LOOP = X.addSet('b_loop', await CB.loopRoom(THREE, { board: C.milesBoard(THREE) })), LW = (x, y, z) => wp(LOOP, V(x, y, z)), LM = LOOP.userData.marks;
const DEN = X.addSet('b_den', await CB.den(THREE, { box: () => C.coinBox(THREE) })), DW = (x, y, z) => wp(DEN, V(x, y, z)), DM = DEN.userData.marks;
const OFF = X.addSet('b_office', await CB.office(THREE)), FW = (x, y, z) => wp(OFF, V(x, y, z)), FM = OFF.userData.marks;
const CAB = X.addSet('b_cabin', await CB.cabin(THREE)), CW = (x, y, z) => wp(CAB, V(x, y, z)), CM = CAB.userData.marks;
const DELI = X.addSet('b_deli', await CB.deli(THREE)), SW = (x, y, z) => wp(DELI, V(x, y, z)), SM = DELI.userData.marks;
const VLT = X.addSet('b_vault', await CB.vault(THREE)), VW = (x, y, z) => wp(VLT, V(x, y, z));
const W3 = (W, v) => W(v.x, v.y, v.z);

// ---------------------------------------------------------------- props
const STAMP = P_(CB.stamp(THREE)), MEMO = P_(CB.memo(THREE)), BOOK = P_(CB.lawBook(THREE));
const NOTE1 = P_(CB.note(THREE)), NOTE2 = P_(CB.note(THREE)), SANDW = P_(CB.sandwich(THREE)), FREE = P_(CB.pill(THREE, 'FREE', '#2a9a5a', '#ffffff', 0.085));
const FORK = P_(CB.forklift(THREE)), FORK2 = P_(CB.forklift(THREE)), COIN = P_(C.coin(THREE, { scale: 1.6 })); COIN.rotation.order = 'YXZ';   // A's hero coin (axis y: lies flat), stood up to the lens

// chips: mine first, then A's / the page's labels
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, s] of CHIPS) if (t >= a - 0.05 && t < b) return [s, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }

// ================================================================ [7] the circle diagram
const T7 = TB(7), t7 = { thou: wt(7, 'thousand', 0.08), coins: wt(7, 'coins', 0.2), cost: wt(7, 'cost', 0.26), exactly: wt(7, 'exactly', 0.31), dollars2: wt(7, 'dollars', 0.45, 2), The: wt(7, 'The', 0.55), round: wt(7, 'round', 0.63), circle: wt(7, 'circle', 0.7), but: wt(7, 'but', 0.79), miles: wt(7, 'miles', 0.86), stayed: wt(7, 'stayed', 0.92) }, T8 = TB(8);
// the token: CARD -> COINS by 'coins', -> BANK -> PAID by 'The', then whizzing round twice and a quarter by 'but', then cruising
const lapAt = (t) => 0.25 * smooth(T7 - 0.2, t7.coins + 0.05, t) + 0.5 * smooth(t7.cost - 0.05, t7.The, t) + 2.25 * smooth(t7.The, t7.but, t) + 0.6 * clamp((t - t7.but) / 1.6) + 0.06 * Math.max(0, t - t7.but - 1.6);
const loopSet = (t, tags = 1) => { const lap = lapAt(t), eq = pop(t7.exactly + 0.02, t) * (1 - ease(t7.The - 0.15, t7.The + 0.15, t));
  LOOP.userData.set({ t, lap, flow: 0.4 + 0.6 * smooth(t7.The - 0.2, t7.round, t), miles: 25000 + 1000 * lap + 4000 * smooth(t7.miles - 0.05, t7.stayed + 0.2, t), plane: smooth(t7.stayed - 0.1, t7.stayed + 0.5, t), eq, tags }); LOOP.userData.face(cam); };
const FP = W3(LW, LM.flier), FY = 0;
// the flier behind the table: idle with a point (right hand toward a station), or both fists up
const flierLoop = (t, o = {}) => { const pt = o.point ?? 0, tgt = o.at ? W3(LW, o.at).add(V(0, 0.2, 0)) : FP.clone().add(V(-0.3, 1.2, 0.5)), sh = side(FP, FY, 1, 0.2, 1.38), dir = tgt.clone().sub(sh).normalize();
  const pointH = sh.clone().addScaledVector(dir, 0.55), cheer = o.cheer ?? 0;
  const hlP = side(FP, FY, 1, 0.24, 0.92, 0.12).lerp(pointH, pt).lerp(side(FP, FY, 1, 0.3, 1.85 + 0.05 * Math.sin(t * 12), 0.15), cheer);
  const hrP = side(FP, FY, -1, 0.24, 0.92 + 0.02 * Math.sin(t * 3), 0.12).lerp(side(FP, FY, -1, 0.3, 1.82 + 0.05 * Math.sin(t * 12 + 1), 0.15), cheer);
  pose(FLIER, FP, FY, 'idle', o.ex || [[0, 'happy']], t, { look3d: o.look ?? 0.7, grip: 0.6 + 0.3 * cheer, hl: loc(FP, FY, hlP), hr: loc(FP, FY, hrP) }); };
// B7a: the flier points at the card, then at the coins as the token gets there
{ const a = T7 - 0.04, b = t7.cost - 0.02;
  shot(a, ENV('loop10', 'stage'), camT(a, (t) => arcC(LW, t, a, b, [0.05, 1.22, -0.55], [0.3, 1.9, 2.35], 0.22, 0.12, { fov: 40 }), 'ms'), (u, t) => {
    loopSet(t); const k = smooth(t7.thou - 0.3, t7.thou + 0.05, t), k2 = smooth(t7.coins - 0.3, t7.coins + 0.05, t);
    const at = LM.st[0].clone().lerp(LM.st[1], k2);
    flierLoop(t, { point: k, at, ex: [[0, 'happy'], [t7.thou, 'focus'], [t7.coins, 'grin']], look: lerp(0.8, 0.45, k) * (1 - 0.5 * k2) + 0.4 * k2 });
  }, O({ place: 'b_loop', xf: true, focusOn: FLIER }));
  fx(t7.coins + 0.05, 'sparkle', () => W3(LW, LM.st[1]).add(V(0, 0.3, 0)), 0.6); }
// B7b: over CARD and COINS: "$1,000 = $1,000"; the token rides on toward the bank
{ const a = t7.cost - 0.02, b = t7.The - 0.04;
  shot(a, ENV('loop10', 'stage'), camT(a, (t) => arcC(LW, t, a, b, [-0.25, 1.05, -0.25], [0.12, 1.85, 1.12], -0.4, 0.16, { fov: 40 }), 'ms'), (u, t) => {
    loopSet(t); flierLoop(t, { point: 0.2, at: LM.st[1], ex: [[0, 'grin'], [t7.exactly, 'smug']], look: 0.6 });
  }, O({ place: 'b_loop', focusOn: null, dofType: 'ms' }));
  fx(t7.exactly + 0.05, 'sparkle', () => LW(-0.3, 1.45, -0.3), 0.6); }
// B7c: the high orbit: round and round
{ const a = t7.The - 0.04, b = t7.but - 0.02;
  shot(a, ENV('loop10', 'stage'), camT(a, (t) => arcC(LW, t, a, b, [0.0, 1.05, -0.35], [0.0, 2.85, 1.95], 0.7, 0.1, { fov: 40 }), 'wide'), (u, t) => {
    loopSet(t); const tk = lapAt(t), ang = PI + tk * 2 * PI, tok = LW(LM.R * Math.cos(ang), LM.tableY, LM.R * Math.sin(ang));
    flierLoop(t, { point: 0.55, at: LOOP.worldToLocal(tok.clone()), ex: [[0, 'surprised'], [t7.round, 'laugh']], look: 0.3 });
  }, O({ place: 'b_loop', focusOn: null, dofType: 'wide' }));
  fx(t7.circle + 0.05, 'sparkle', () => LW(0, 1.2, 0), 0.7); }
// B7d: the MILES counter and the flier: snap in on 'stayed', the plane takes off, fists up
{ const a = t7.but - 0.02, b = T8 - 0.02;
  shot(a, ENV('loop10', 'stage'), camT(a, (t) => snapIn(arcC(LW, t, a, b, [0.28, 1.5, -1.2], [-0.05, 1.7, 1.75], -0.3, 0.14, { fov: 46 }), t, t7.stayed, 6), 'ms'), (u, t) => {
    loopSet(t, 0); const ch = smooth(t7.stayed - 0.15, t7.stayed + 0.2, t);
    flierLoop(t, { point: 0.6 * smooth(a, a + 0.3, t) * (1 - ch), at: LM.miles.clone().add(V(0, -0.15, 0)), cheer: ch, ex: [[0, 'smug'], [t7.miles, 'grin'], [t7.stayed, 'laugh']], look: 0.8 });
  }, O({ place: 'b_loop', focusOn: FLIER }));
  fx(t7.stayed + 0.05, 'sparkle', () => W3(LW, LM.miles).add(V(-0.2, 0.55, 0)), 0.8); }

// ================================================================ [8] 2008: the limit, and five more orders
const t8 = { limit: wt(8, 'limit', 0.25), orders: wt(8, 'orders', 0.4), It: wt(8, 'It', 0.6), didnt: wt(8, "didn't", 0.66), stop: wt(8, 'stop', 0.76), them: wt(8, 'them', 0.88) }, T9 = TB(9);
const DFP = DW(0.82, 0, -0.78), DFY = -1.75;   // the flier beside the desk, side on to the screen, head to us
const popsAt = (t) => clamp((t - (t8.didnt - 0.05)) / 0.14, 0, 5);
const clickAt = (t) => { const p = popsAt(t); return p > 0 && p < 5 ? Math.max(0, 1 - 3 * (p - Math.floor(p))) : 0; };
const denSet = (t) => { const p = popsAt(t), cu = p > 0 ? 0.62 + 0.05 * Math.floor(p) : lerp(0.72, 0.6, smooth(T8, t8.limit, t)), cv = p > 0 ? 0.6 + 0.045 * Math.floor(p) : lerp(0.6, 0.44, smooth(T8, t8.limit, t));
  DEN.userData.set({ t, stamp: smooth(t8.limit - 0.04, t8.limit + 0.14, t), pops: p, cur: [cu, cv], click: clickAt(t), boxes: 6 + 6 * smooth(t8.didnt, T9 - 0.15, t) }); };
{ const a = T8 - 0.02, b = T9 - 0.02, S0 = W3(DW, DM.screen);
  const camS = (t) => ({ p: S0.clone().add(V(0.14 + 0.04 * (t - a), 0.05, 0.92 - 0.06 * (t - a))), l: S0.clone().add(V(0.1, 0.03, 0)), fov: 40 });
  const camW = (t) => arcC(DW, t, t8.It - 0.2, b + 0.3, [0.55, 1.2, -1.0], [-0.45, 1.5, 1.4], -0.2, 0.12, { fov: 40 });
  shot(a, ENV('den10', 'room'), camT(a, (t) => snapIn(mixCam(camS(t), camW(t), smooth(t8.It - 0.25, t8.didnt + 0.2, t)), t, t8.limit, 4), 'ms'), (u, t) => {
    denSet(t); const ck = clickAt(t), M0 = W3(DW, DM.mouse), mh = M0.clone().add(V(0.0, 0.04 + 0.012 * ck, 0.02));
    const turn = smooth(t8.It - 0.2, t8.didnt + 0.1, t);
    pose(FLIER, DFP, DFY, 'idle', [[0, 'focus'], [t8.limit + 0.1, 'sceptical'], [t8.It, 'smug'], [t8.stop, 'grin']], t, { look3d: lerp(0.1, 0.85, turn), grip: 0.5,
      hl: loc(DFP, DFY, mh), hr: loc(DFP, DFY, side(DFP, DFY, -1, 0.22, 0.95 + 0.03 * Math.sin(t * 4), 0.1)) });
  }, O({ place: 'b_den', xf: true, focusOn: null, dofSeq: [[a, 'insert'], [t8.It, 'ms']] }));
  fx(t8.limit + 0.08, 'impact', () => S0.clone().add(V(0.12, 0.08, 0.03)), 0.5); fx(t8.them + 0.05, 'dust', () => DW(1.5, 0.5, -1.5), 0.6); }

// ================================================================ [9] 2011: the ban, "This is a clear abuse!"
const t9 = { eleven: wt(9, 'eleven', 0.14), banned: wt(9, 'banned', 0.22), cards: wt(9, 'cards', 0.33), coins: wt(9, 'coins', 0.4), alto: wt(9, 'altogether', 0.46), This: wt(9, 'This', 0.59), clear: wt(9, 'clear', 0.75), abuse: wt(9, 'abuse', 0.86) }, T10 = TB(10);
const OP = W3(FW, FM.official), OY = 0, DY = FM.deskY, PAPER = W3(FW, FM.paper).add(V(0, 0, -0.2)),   // memo and stamp 20 cm nearer him than for the 3D man (flat arms are short)
  HIT = t9.cards + 0.02;
// the stamp: resting on the desk, lifted to the shoulder from 'eleven', slammed down on 'cards', lifted off and put down again
const stampAt = (t) => { const rest = W3(FW, FM.stampRest).add(V(0, 0, -0.2)), high = side(OP, OY, -1, 0.3, 1.42, 0.45), on = PAPER.clone().add(V(0.0, 0, 0.02));
  const k1 = smooth(t9.eleven - 0.2, t9.banned + 0.1, t), k2 = smooth(HIT - 0.16, HIT, t), k3 = smooth(HIT + 0.3, HIT + 0.7, t), k4 = smooth(t9.alto + 0.25, t9.alto + 0.7, t);
  let p = rest.clone().lerp(high, k1); p.lerp(on, k2); p.lerp(on.clone().add(V(0.12, 0.3, -0.15)), k3); p.lerp(rest, k4); const shake = 0.012 * Math.sin(t * 17) * k1 * (1 - k2); p.y += shake; return p; };
const memoOn = (t) => { showAt(MEMO, PAPER, 0, 0.08, 0); MEMO.userData.set({ stamp: smooth(HIT - 0.01, HIT + 0.05, t) }); };
const stampOn = (t) => { const p = stampAt(t); showAt(STAMP, p, 0, 0.08, 0); return STAMP.localToWorld(STAMP.userData.grip.clone()); };
const bookOn = (t, open = 0, hi = 0) => { showAt(BOOK, W3(FW, FM.book).add(V(0.05, 0, 0)), 0, 0.05, 0); BOOK.userData.set({ open, hi }); };
const offRest = (s) => side(OP, OY, s, 0.26, DY + 0.07, 0.36);   // s = +1: the hl side
{ const a = T9 - 0.02, b = t9.This - 0.1;
  shot(a, ENV('office11', 'room'), camT(a, (t) => snapIn(pullC(arcC(FW, t, a, b, [-0.05, 1.12, -0.82], [0.4, 1.78, 1.55], 0.24, 0.12, { fov: 40 }), 1.12, 0.16), t, HIT, 5), 'ms'), (u, t) => {
    memoOn(t); bookOn(t); const g = stampOn(t), pt = smooth(t9.alto - 0.15, t9.alto + 0.15, t) * (1 - smooth(t9.This - 0.4, t9.This - 0.15, t));
    const left = offRest(1).lerp(PAPER.clone().add(V(-0.08, 0.19, -0.16)), pt);   // points at the memo's near edge (in reach)
    pose(OFFICIAL, OP, OY, 'idle', [[0, 'stern'], [t9.banned - 0.1, 'focus'], [HIT - 0.04, 'angry'], [HIT + 0.35, 'smug'], [t9.alto, 'stern']], t, { lean: 0.12 * smooth(HIT - 0.2, HIT, t) * (1 - smooth(HIT + 0.3, HIT + 0.7, t)), look3d: 0.55 - 0.25 * smooth(HIT - 0.4, HIT, t) * (1 - smooth(HIT + 0.3, HIT + 0.6, t)), grip: 0.85,
      hr: loc(OP, OY, g), hl: loc(OP, OY, left) });
  }, O({ place: 'b_office', xf: true, focusOn: OFFICIAL, kicks: [[HIT, 0.6]] }));
  fx(HIT + 0.01, 'impact', () => PAPER.clone().add(V(0, 0.03, 0)), 0.55); }
// B9b: close: "This is a clear abuse!" (his own voice), finger jabbing, fist on the desk on 'abuse'
{ const a = t9.This - 0.1, b = T10 - 0.02, BANG = t9.abuse + 0.04;
  shot(a, ENV('office11', 'room'), camT(a, (t) => snapIn(pullC(arcC(FW, t, a, b, [0.0, 1.5, -1.25], [-0.35, 1.55, 0.42], -0.3, 0.12, { fov: 40 }), 1.45, 0.1), t, t9.clear, 5), 'cu'), (u, t) => {
    memoOn(t); bookOn(t); stampOn(t); OFFICIAL.setTalk(X.talk('official'));
    const jab = smooth(t9.This - 0.05, t9.This + 0.2, t) * (1 - smooth(BANG - 0.35, BANG - 0.15, t)), jw = 0.05 * Math.sin((t - t9.This) * 2 * PI * 3.2) * jab;
    const fistUp = smooth(BANG - 0.4, BANG - 0.15, t) * (1 - smooth(BANG - 0.12, BANG, t)), down = smooth(BANG - 0.12, BANG, t) * (1 - smooth(BANG + 0.25, BANG + 0.55, t));
    const hl = offRest(1).lerp(side(OP, OY, 1, 0.4, 1.36 + jw, 0.5 + jw), jab);
    const fist = side(OP, OY, -1, 0.22, DY + 0.05, 0.36), hr = offRest(-1).lerp(fist.clone().add(V(0, 0.32, -0.05)), fistUp).lerp(fist, down);
    pose(OFFICIAL, OP, OY, 'idle', [[0, 'angry'], [t9.clear - 0.1, 'grit'], [BANG, 'angry'], [BANG + 0.4, 'stern']], t, { look3d: 0.9, grip: 0.95, hl: loc(OP, OY, hl), hr: loc(OP, OY, hr) });
  }, O({ place: 'b_office', focusOn: OFFICIAL, dofType: 'cu', kicks: [[BANG, 0.35]] }));
  fx(BANG + 0.01, "impact", () => side(OP, OY, -1, 0.22, DY + 0.06, 0.36), 0.5); }

// ================================================================ [10] not illegal; the flier flies on
const t10 = { Mint: wt(10, 'Mint', 0.18), admitted: wt(10, 'admitted', 0.28), nobody: wt(10, 'nobody', 0.45), had: wt(10, 'had', 0.6), broken: wt(10, 'broken', 0.66), law: wt(10, 'law', 0.85) };
const t11 = { buying: wt(11, 'buying', 0.08), ten: wt(11, 'ten', 0.17), note: wt(11, 'note', 0.28), ten2: wt(11, 'ten', 0.36, 2), pounds: wt(11, 'pounds', 0.42), and: wt(11, 'and', 0.56), free: wt(11, 'free', 0.66), sandwich: wt(11, 'sandwich', 0.72), every: wt(11, 'every', 0.84), time: wt(11, 'time', 0.9) }, T12 = TB(12);
CHIPS.push([t10.nobody + 0.02, t11.buying - 0.1, 'NOT <b>ILLEGAL</b>']);
{ const a = T10 - 0.02, b = t10.had - 0.02, op0 = t10.admitted - 0.15, op1 = t10.admitted + 0.3;
  shot(a, ENV('office11', 'room'), camT(a, (t) => pullC(arcC(FW, t, a, b, [-0.25, 1.15, -0.85], [0.05, 2.05, 0.95], 0.32, 0.14, { fov: 40 }), 1.15, 0.08), 'ms'), (u, t) => {
    memoOn(t); stampOn(t); const open = smooth(op0, op1, t), hi = pop(t10.nobody + 0.02, t);
    bookOn(t, open, hi); const E = (k) => BOOK.localToWorld(BOOK.userData.edge(k, -0.36)).add(V(0, 0.03, 0)), rest = offRest(1);
    // his camera-left hand (his own right) lifts the cover by the near end of its free edge (in reach), follows it over, then rests on the left page
    const hl = t < op0 ? rest.clone().lerp(E(0), smooth(a + 0.15, op0, t)) : t < op1 + 0.1 ? E(open) : E(1).lerp(rest, smooth(op1 + 0.1, op1 + 0.5, t)).add(V(0, 0.14 * Math.sin(PI * smooth(op1 + 0.1, op1 + 0.5, t)), 0));
    const pt = smooth(t10.nobody - 0.12, t10.nobody + 0.12, t), hr = offRest(-1).lerp(W3(FW, FM.book).add(V(0.22, 0.2, -0.08)), pt);
    pose(OFFICIAL, OP, OY, 'idle', [[0, 'sad'], [t10.admitted, 'worried'], [t10.nobody + 0.1, 'sceptical']], t, { look3d: lerp(0.55, 0.15, smooth(op0, op1, t)) + 0.3 * pt, grip: 0.6, hl: loc(OP, OY, hl), hr: loc(OP, OY, hr) });
  }, O({ place: 'b_office', focusOn: OFFICIAL }));
  fx(t10.nobody + 0.05, 'sparkle', () => W3(FW, FM.book).add(V(0.2, 0.12, 0)), 0.6); }
// the flier in the window seat (cabin): waving (B10b) or the coin to the lens (B13)
const SPp = W3(CW, CM.seat).add(V(0.08, 0, 0)), SPY = 0, SEATH = CM.seatH;   // +8 cm: the flat head is wider than the seat's 3D one, keep it off the window frame
const seated = (t, o = {}) => { const wave = o.wave ?? 0, ww = 0.09 * Math.sin(t * 2 * PI * 2.2), up = side(SPp, SPY, -1, 0.48 + 0.8 * ww, 1.5 + 0.03 * Math.sin(t * 4.4), 0.26);
  const hl = o.hl || side(SPp, SPY, 1, 0.1, 0.64, 0.3), hr = o.hr || side(SPp, SPY, -1, 0.2, 0.68, 0.32).lerp(up, wave);
  pose(FLIER, SPp, SPY, 'sit', o.ex || [[0, 'happy']], t, { seat: SEATH, edge: 0.22, look3d: o.look ?? 0.85, grip: o.grip ?? 0.5, hl: fz(loc(SPp, SPY, hl)), hr: fz(loc(SPp, SPY, hr)) });
  FLIER.seat = CAB.userData.seat; if (X.SEAT) X.SEAT.set(FLIER, CAB.userData.seat); };
{ const a = t10.had - 0.02, b = t11.buying - 0.02;
  shot(a, ENV('cabin10', 'cabin'), camT(a, (t) => pullC(arcC(CW, t, a, b, [-0.6, 1.05, 0.0], [0.55, 1.22, 1.25], 0.3, 0.12, { fov: 40 }), 1.35, 0.12), 'ms'), (u, t) => {
    seated(t, { wave: smooth(a, a + 0.35, t), ex: [[0, 'grin'], [t10.law, 'laugh']] });
  }, O({ place: 'b_cabin', xf: true, focusOn: FLIER })); }

// ================================================================ [11] the sandwich shop
const KP = W3(SW, SM.keeper).add(V(-0.05, 0, 0.13)), KY = -0.35, CP = SW(-0.98, 0, 0.0), CY_ = 1.2, HO = W3(SW, SM.handoff), CYH = SM.counterY;
// the swap: the notes meet over the counter on 'note' and cross: the customer's note goes to her, hers to him
const swapK = (t) => smooth(t11.note - 0.25, t11.note + 0.3, t);
const reachK = (t) => smooth(t11.ten - 0.3, t11.note - 0.15, t) * (1 - smooth(t11.note + 0.3, t11.pounds + 0.05, t));
const custHand = (t, o = {}) => { const rest = CP.clone().addScaledVector(FWD(CY_), 0.22).addScaledVector(RIGHT(CY_), 0.18).add(V(0, 1.08, 0)), out = HO.clone().add(V(-0.07, -0.02, 0.04)), look = CP.clone().addScaledVector(FWD(CY_), 0.32).addScaledVector(RIGHT(CY_), 0.1).add(V(0, 1.35, 0));
  return rest.clone().lerp(out, reachK(t)).lerp(look, o.look ?? smooth(t11.pounds - 0.1, t11.pounds + 0.3, t) * (1 - smooth(t11.and + 0.3, t11.free, t))); };
const keepHand = (t) => { const rest = side(KP, KY, 1, 0.15, 1.02, 0.3), out = HO.clone().add(V(0.07, -0.01, -0.03)); return rest.lerp(out, reachK(t)); };
const noteIn = (N, h, roll = 0) => { const d = toCam(h); showAt(N, h.clone().addScaledVector(d, 0.03).add(V(0, 0.035, 0)), 0, Math.atan2(d.x, d.z), roll); };
const sandAt = (t) => { const k = smooth(t11.free - 0.2, t11.sandwich + 0.15, t), from = SW(0.15, CYH + 0.02, -0.65), to = SW(-0.62, CYH + 0.002, -0.32); const p = from.clone().lerp(to, k); p.y += 0.06 * Math.sin(k * PI); return { p, k }; };
const deliAct = (t, o = {}) => { const ch = custHand(t), kh = keepHand(t), s = swapK(t);
  const sd = sandAt(t), push = o.sand ? smooth(t11.free - 0.25, t11.free, t) * (1 - smooth(t11.sandwich + 0.15, t11.sandwich + 0.4, t)) : 0, shrug = o.sand ? smooth(t11.every - 0.2, t11.every + 0.1, t) * (1 - smooth(t11.time + 0.4, t11.time + 0.8, t)) : 0;
  const grab = o.sand ? smooth(t11.every - 0.25, t11.every + 0.05, t) : 0, lift = o.sand ? smooth(t11.time - 0.1, t11.time + 0.3, t) : 0;   // he picks the sandwich up and lifts it, grinning
  const kL = kh.clone().lerp(sd.p.clone().add(V(0.05, 0.08, -0.02)), push), sh = (sg) => side(KP, KY, sg, 0.4, 1.12, 0.25);
  const kR = side(KP, KY, -1, 0.22, 1.03, 0.22);
  pose(KEEPER, KP, KY, 'idle', o.kex || [[0, 'kind']], t, { look3d: o.klook ?? 0.55, grip: 0.6, hl: loc(KP, KY, kL.clone().lerp(sh(1), shrug)), hr: loc(KP, KY, kR.lerp(sh(-1), shrug)) });
  const cR = side(CP, CY_, -1, 0.2, 0.92 + 0.02 * Math.sin(t * 3), 0.1).lerp(sd.p.clone().add(V(0, 0.06, 0)), grab).lerp(side(CP, CY_, -1, 0.12, 1.22 + 0.03 * Math.sin(t * 7), 0.38), lift);
  pose(CUSTOMER, CP, CY_, 'idle', o.cex || [[0, 'happy']], t, { look3d: o.clook ?? 0.5, grip: 0.7, hl: loc(CP, CY_, ch), hr: loc(CP, CY_, cR) });
  // he holds his note in his near hand, she holds hers in hers; they cross on 'note' (each passes to the other's hand)
  if (o.sand) { if (lift > 0.001) { const h = CUSTOMER.handWorld('r'); showAt(SANDW, sd.p.clone().lerp(h.clone().add(V(0, -0.03, 0)), lift), 0, 1.1 + 0.4 * lift, 0, 1.15); } else showAt(SANDW, sd.p, 0, 0.5 + 0.6 * sd.k, 0, 1.15); }
  const hC = CUSTOMER.handWorld('l'), hK = KEEPER.handWorld('l');
  if (!o.sand) { noteIn(NOTE1, s < 0.5 ? hC : hK, 0.1 * Math.sin(t * 3)); noteIn(NOTE2, s < 0.5 ? hK : hC, -0.1 * Math.sin(t * 3 + 1)); } else noteIn(NOTE2, hC, -0.1 * Math.sin(t * 3 + 1));
  if (o.sand) { const fk = pop(t11.free + 0.02, t); FREE.visible = fk > 0.01; if (FREE.visible) { FREE.position.copy(SANDW.position).add(V(0, 0.2, 0)); FREE.scale.setScalar(Math.max(0.01, fk)); faceCam(FREE); } } };
{ const a = t11.buying - 0.02, b = t11.and - 0.02;
  shot(a, ENV('deli10', 'room'), camT(a, (t) => pullC(arcC(SW, t, a, b, [-0.62, 1.32, -0.38], [0.55, 1.62, 2.05], -0.26, 0.14, { fov: 40 }), 1.15, 0.0), 'ms'), (u, t) => {
    deliAct(t, { kex: [[0, 'kind'], [t11.note, 'focus'], [t11.pounds, 'kind']], cex: [[0, 'happy'], [t11.note, 'focus'], [t11.pounds + 0.15, 'sceptical']], clook: lerp(0.55, 0.2, reachK(t)) });
  }, O({ place: 'b_deli', xf: true, focusOn: CUSTOMER }));
  fx(t11.note + 0.05, 'sparkle', () => HO.clone(), 0.5); fx(t11.buying + 0.1, 'steam', () => W3(SW, SM.coffee).add(V(0, 0.05, 0.2)), 0.6); }
{ const a = t11.and - 0.02, b = T12 - 0.02;
  shot(a, ENV('deli10', 'room'), camT(a, (t) => snapIn(arcC(SW, t, a, b, [-0.62, 1.25, -0.3], [-0.45, 1.55, 2.15], 0.28, 0.12, { fov: 44 }), t, t11.sandwich, 4), 'ms'), (u, t) => {
    deliAct(t, { sand: true, kex: [[0, 'kind'], [t11.sandwich, 'happy'], [t11.every, 'smug']], cex: [[0, 'sceptical'], [t11.free, 'surprised'], [t11.sandwich + 0.2, 'grin']], clook: 0.7, klook: 0.8 });
  }, O({ place: 'b_deli', focusOn: CUSTOMER }));
  }

// ================================================================ [12] over a billion coins in storage
const t12 = { coins: wt(12, 'coins', 0.06), Over: wt(12, 'Over', 0.17), billion: wt(12, 'billion', 0.23), piled: wt(12, 'piled', 0.43), storage: wt(12, 'storage', 0.53), because: wt(12, 'because', 0.64), spend: wt(12, 'spend', 0.9) }, T13 = TB(13);
const FKY = -PI / 2;   // forks toward +z (the camera)
const forkAt = (t) => { const a = T12 - 0.3, b = t12.piled + 0.1, k = smooth(a, b, t), z = lerp(-10.5, -1.2, 1 - Math.pow(1 - clamp((t - a) / (b - a)), 1.6)); void k; return VW(0.0, 0, z); };
const forkDist = (t) => forkAt(t).z - forkAt(T12 - 0.3).z;
const vaultAct = (t) => { VLT.userData.set({ count: smooth(t12.Over - 0.05, t12.billion + 0.4, t) }); const p = forkAt(t), lift = 0.12 + 0.75 * smooth(t12.storage, t12.spend - 0.2, t);
  showAt(FORK, p, 0, FKY, 0); FORK.userData.set({ lift, t, roll: forkDist(t) });
  const M = FORK.userData.marks, dp = FORK.localToWorld(M.driver.clone()).setY(0.24), gl = FORK.localToWorld(M.grip.l.clone()), gr = FORK.localToWorld(M.grip.r.clone()), DY_ = FKY + PI / 2;
  pose(DRIVER, dp, DY_, 'idle', [[0, 'focus'], [t12.billion, 'bored'], [t12.because, 'sleepy']], t, { look3d: 0.35, grip: 0.9, hl: loc(dp, DY_, gr), hr: loc(dp, DY_, gl) });
  // a second forklift crossing far down the aisle
  const p2 = VW(lerp(-3.5, 3.5, clamp((t - T12) / 5)), 0, -34); showAt(FORK2, p2, 0, 0, 0); FORK2.userData.set({ lift: 0.3, t, roll: p2.x }); };
{ const a = T12 - 0.02, b = t12.piled - 0.02;
  shot(a, ENV('vault10', 'stage'), camT(a, (t) => { const k = smooth(a, b + 0.3, t); return { p: VW(0.75 - 0.25 * k, 0.62 + 0.15 * k, 3.3 + 0.9 * k), l: VW(0.0, 1.95 + 0.25 * k, -3.2 - 0.5 * k), fov: 42 }; }, 'ms'), (u, t) => {
    vaultAct(t); }, O({ place: 'b_vault', xf: true, focusOn: DRIVER, live: 0 }));
  fx(t12.billion + 0.2, 'sparkle', () => VW(0, 5.6, -6.9), 1.0); }
{ const a = t12.piled - 0.02, b = t12.spend - 0.04;
  shot(a, ENV('vault10', 'stage'), camT(a, (t) => { const k = smooth(a - 0.1, b + 0.2, t); return { p: VW(0.4 + 1.8 * k, 1.9 + 6.2 * k, 4.6 + 3.2 * k), l: VW(0.0, 1.4 + 0.2 * k, -2.0 - 20 * k), fov: 42 }; }, 'wide'), (u, t) => {
    vaultAct(t); }, O({ place: 'b_vault', focusOn: null, dofType: 'wide', live: 0, half: 14 }));
  fx(t12.storage + 0.1, 'dust', () => forkAt(t12.storage).add(V(0, 0.2, 1.2)), 0.7); }

// ================================================================ [13] the coin to the lens: CLEVER OR CHEEKY?
const t13 = { Clever: wt(13, 'Clever', 0.0), or: wt(13, 'or', 0.45), cheeky: wt(13, 'cheeky', 0.6) };
CHIPS.push([t13.Clever - 0.02, DUR + 1, 'CLEVER OR <b>CHEEKY?</b>']);
{ const a = t12.spend - 0.04, b = DUR;
  shot(a, ENV('cabin10', 'cabin'), camT(a, (t) => pullC(arcC(CW, t, a, b + 0.2, [-0.66, 1.12, 0.15], [-0.4, 1.3, 1.62], -0.3, 0.14, { fov: 40 }), 1.4, 0.12), 'ms'), (u, t) => {
    const up = smooth(a, a + 0.45, t), hold = side(SPp, SPY, -1, lerp(0.2, 0.2, up), lerp(0.75, 0.95, up) + 0.03 * Math.sin(t * 5.3), lerp(0.32, 0.45, up));
    seated(t, { hr: hold, ex: [[0, 'happy'], [t13.Clever, 'smug'], [t13.cheeky, 'grin']], look: 0.9, grip: 0.8 });
    const h = FLIER.handWorld('r'), d = toCam(h), flip = 2 * PI * smooth(t13.cheeky - 0.1, t13.cheeky + 0.35, t);
    showAt(COIN, h.clone().addScaledVector(d, 0.035).add(V(0, 0.028, 0)), PI / 2, Math.atan2(d.x, d.z) + flip, 0.1 * Math.sin(t * 3));
  }, O({ place: 'b_cabin', xf: true, focusOn: FLIER }));
  }
PA.B = { CB, LOOP, DEN, OFF, CAB, DELI, VLT, cast: { OFFICIAL, KEEPER, CUSTOMER, DRIVER } };
}
