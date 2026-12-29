// Ep 058 shots, beats 7-14 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order,
// every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t.
// [7]  B1a the rival on a sleek carbon bike tracking round the track, 52.27 KM pops on 'took it back'
//      B1b the hero in the tuck powers past, 52.71 KM pops on 'again'
// [8]  B2a (crossfade) the championship hall: the head official slams the rule book on the jury table on 'stepped in'
//      B2b close: the stamp slams BANNED onto a photo of the tuck on 'banned'
//      B2c1 the hero by the track reads the note, face falling   B2c2 behind him the countdown board: RACE STARTS IN 1:00:00 on 'hour'
// [9]  B3a the hero grins and stretches both arms straight out on 'another one'
//      B3b (crossfade) the Superman position, tracking alongside      B3c (crossfade) the podium, plain gold jersey, trophy up on 'won'
// [10] B4a a second stamp, BANNED on the Superman photo on 'banned'   B4b the head official wags a finger on 'riders'
//      B4c closer: he jabs the photo on 'inventions'
// [11] B5a1 the official opens the rule book   B5a2 top-down: the HOW TO SIT page is blank, a '?' on 'sit'
//      B5b the hero, hands on hips, shrugs on 'why not'
// [12] B6a (crossfade) a baking-contest tent: the baker pushes the toaster down   B6b the toaster pops, a cake comes out on 'toaster'
//      B6c the judges gasp; one stamps BANNED on the toaster-cake card on 'banning'
// [13] B7 (crossfade + BLUR FLIGHT) high in a museum gallery in Edinburgh, flying down to the bike on its plinth; a child points on 'museum'
// [14] B8 the hero beside his bike turns to the lens, slow arc; held to the end
// Sets and props: prototypes/ricks-look/obree1993b.js (mine: championship hall, tent, museum, stamp, photos, rule books, note,
// countdown, toaster, cake, trophy). The velodrome, the hero, the rival, the bikes and the riding pose are agent A's
// (X.P058 from shots_a.js / obree1993.js); until A's module is there, stand-ins from obree1993b.js keep the page running.
import * as OB from '../../prototypes/ricks-look/obree1993b.js';
import { whites } from '../../prototypes/ricks-look/wimbledon2010.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, fx, DUR, cam, P3, FLY } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P058 = X.P058 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
// dAz radians of orbit round the vertical through L, push = fraction of the distance closed over the move, dl = look-point drift
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), RIGHT = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // a person's own right
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); };
const showSpr = (sp, pos, q) => { sp.visible = q > 0.01; sp.position.copy(pos); sp.scale.copy(sp.userData.base).multiplyScalar(Math.max(1e-3, q)); };
const lastShot = () => X.S[X.S.length - 1];
const fz = (h) => (h && h[2] > 0.02 ? [h[0], h[1], h[2] * 0.55] : h);   // seated: people3d reads the sticky's flat hand depth (x 1/0.55)
// a sprite locked to the lens: py = pixel row of its centre (1920 tall), px = pixel column; d metres in front
const lensAt = (px, py, d = 1.6) => { const f = cam.getWorldDirection(V(0, 0, 0)), up = V(0, 1, 0).applyQuaternion(cam.quaternion), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), hh = d * Math.tan(cam.fov * Math.PI / 360), hw = hh * X.W / X.H;
  return cam.position.clone().addScaledVector(f, d).addScaledVector(up, hh * (1 - 2 * py / X.H)).addScaledVector(rt, hw * (2 * px / X.W - 1)); };
// a pop locked to the lens at the focus distance of the shot's subject (so the lens blur keeps it sharp): px, py pixels, k size
const popAt = (sp, who, px, py, k) => { const f = cam.getWorldDirection(V(0, 0, 0)), d = who ? Math.max(1, who.head.getWorldPosition(V(0, 0, 0)).sub(cam.position).dot(f)) : 1.6; showSpr(sp, lensAt(px, py, d), k * d / 1.6); };
const Y_ = (o, p, rx = 0, ry = 0, rz = 0) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); };
X.INSIDE = X.INSIDE || [];

// ---------------- agent A's velodrome, hero, rival, bikes and riding pose (X.P058, obree1993.js) or stand-ins ----------------
const PA = X.P058, OA = PA.OB || null, HA = PA.helpers || null;   // OA: agent A's obree1993.js, HA: its shot helpers (onTrack, trackCam, board, raw, SPEED)
const FB = { hero: ['Male_Adult_03', 1.0], official: ['Business_Male_04', 1.0], offL: ['Business_Female_01', 1.0], offR: ['Business_Male_03', 1.0], rider2: ['Male_Adult_06', 1.0], rider3: ['Male_Adult_17', 1.0],
  baker: ['Female_Adult_08', 1.0], judgeA: ['Business_Female_03', 1.0], judgeB: ['Male_Adult_09', 1.0], mum: ['Female_Adult_12', 1.0], kid: ['Male_Child_02', 1.0] };
const heroModel = PA.HERO ? PA.HERO.name : FB.hero[0], rivalModel = PA.RIVAL ? PA.RIVAL.name : 'Male_Adult_06';
await P3.load(THREE, [...new Set([...Object.values(FB).map(v => v[0]), heroModel, rivalModel])]);
const spec = (seed) => ({ bean: true, seed, hat: 'none', hair: '#3a2a22', hairStyle: 'side', costume: { base: '#3f5a7a' } });
let seedN = 5800; const mine = (role, o = {}) => { const [n, sc] = o.model ? [o.model, 1] : FB[role], seed = ++seedN; const c = X.addCast(P3.person(THREE, X.makeSticky(THREE, spec(seed)), n, { seed, scale: o.scale ?? sc })); c.role = role; c.qaName = role; if (o.paint) whites(THREE, c, o.paint, n + role); return c; };
const HERO = PA.HERO || mine('hero', { paint: '#2a5ad8' });
const HEROG = OA ? X.addCast(OA.person(THREE, X.makeSticky, P3, 'hero', { paint: '#ffc21c' })) : mine('heroGold', { model: heroModel, paint: '#ffc21c' });   // the champion: same man, plain gold kit
HEROG.qaName = 'heroGold';
const OFF = mine('official'), OFFL = mine('offL'), OFFR = mine('offR'), R2 = mine('rider2', { paint: '#d8261c' }), R3 = mine('rider3', { paint: '#1f8a4a' });
const BAKER = mine('baker'), JA = mine('judgeA'), JB = mine('judgeB'), MUM = mine('mum'), KID = mine('kid');

// ---------------- sets ----------------
const HALL = X.addSet('b_hall', OB.hall(THREE)), TENT = X.addSet('b_tent', OB.tent(THREE)), MUS = X.addSet('b_museum', OB.museum(THREE));
HALL.userData.camRef.cam = cam;
{ const up0 = HALL.userData.update; HALL.userData.update = (t, s) => { up0(t, s); HALL.userData.clock.userData.set({ s: clockS(t) }); }; }
const HW = (x, y, z) => wp(HALL, V(x, y, z)), TW = (x, y, z) => wp(TENT, V(x, y, z)), MW = (x, y, z) => wp(MUS, V(x, y, z));
const HM = HALL.userData.marks, TM = TENT.userData.marks, MM = MUS.userData.marks;
const CLK = HALL.userData.clock;
let clockS = () => 3600;   // the countdown board: 1:00:00 until 'hour', then ticking; blank after the 1995 cut (set below, a pure function of t)

// ---------------- props ----------------
const STAMP = P_(OB.stamp(THREE)), STAMP2 = P_(OB.stamp(THREE));
const PH_T = P_(OB.photo(THREE, 'tuck')), PH_S = P_(OB.photo(THREE, 'superman')), PH_K = P_(OB.photo(THREE, 'toaster'));
const BOOK = P_(OB.ruleBook(THREE)), OPEN = P_(OB.openBook(THREE)), NOTE = P_(OB.note(THREE)), TROPHY = P_(OB.trophy(THREE));
const TOAST = P_(OB.toaster(THREE)), TOAST2 = P_(OB.toaster(THREE)), CAKE = P_(OB.toastCake(THREE));
const HOMEBIKE = P_(OA ? OA.homeBike(THREE) : OB.standInBike(THREE));
const Q1 = X.addProp(OB.pop(THREE, '?', { fill: '#ffd23a', h: 0.5 }));
const KM1 = X.addProp(OB.pop(THREE, '52.27 KM', { fill: '#ffffff', h: 0.2 })), KM2 = X.addProp(OB.pop(THREE, '52.71 KM', { fill: '#ffd23a', h: 0.2 }));

// ---------------- the jury table: where things lie (hall-local) ----------------
const TB_ = HM.table, ST = HM.stand.clone().add(HALL.position), STY = 0;            // the head official stands behind the middle of the table
const PHT = HW(TB_.x - 0.2, 0.762, TB_.z - 0.3), PHS = HW(TB_.x + 0.12, 0.762, TB_.z - 0.24), BOOKREST = HW(TB_.x + 0.62, 0.79, TB_.z - 0.18);
const stampAt = (P, t, Th, o = {}) => { // the stamp's face above the photo: raised, slammed down on Th, held, lifted
  const up = o.up ?? 0.3, h = t < Th - 0.32 ? up : t < Th ? up * (1 - Math.pow(clamp((t - Th + 0.32) / 0.32), 2.2)) : t < Th + 0.16 ? 0 : up * 0.7 * smooth(Th + 0.16, Th + 0.55, t);
  return P.clone().add(V(o.dx ?? 0, 0.004 + h, o.dz ?? 0)); };
const sitAt = (c, S, t, ex, o = {}) => { P0(c); const p = S.p.clone().add(HALL.position), yaw = S.yaw, onT = (dx) => loc(p, yaw, p.clone().add(V(dx, 0.78, 0.42)));
  c.place(cam, p, yaw, 'sit', ex, t, { seat: HM.seat, edge: 0.22, k2cam: 0, look3d: o.look ?? 0.5, hl: fz(o.hl || onT(-0.18)), hr: fz(o.hr || onT(0.18)) }); c.seat = null; };
const jury = (t, exL, exR, o = {}) => { sitAt(OFFL, HM.seats[0], t, exL, { look: o.lookL ?? 0.35 }); sitAt(OFFR, HM.seats[1], t, exR, { look: o.lookR ?? 0.35 }); };
const handsOnTable = (p, yaw) => ({ hl: loc(p, yaw, p.clone().addScaledVector(RIGHT(yaw), 0.28).add(V(0, 0.8, 0.36))), hr: loc(p, yaw, p.clone().addScaledVector(RIGHT(yaw), -0.28).add(V(0, 0.8, 0.36))) });

// =====================================================================================================================
// [7] "Within a week, a rival on a high tech bike took it back. So Obree took it back again."
const T7 = TB(7), T8 = TB(8), Trival = wt(7, 'rival', 0.22), Ttook = wt(7, 'took', 0.5), TSo7 = wt(7, 'So', 0.65), Tagain = wt(7, 'again', 0.9);
// B1a / B1b: on agent A's velodrome (HA.onTrack puts the bike on the track at u and the rider on it; HA.trackCam rides with him).
// Without A's module: a plain stand-in on the hall apron so the page still runs.
const rideStandIn = (c, bike, t, x0, v, mode) => { const p = HW(x0 + v * t, 0, -6.6); bike.visible = true; bike.position.copy(p); bike.rotation.set(0, 0, 0); bike.userData.set && bike.userData.set({ t, speed: v });
  P0(c); const seat = p.clone().add(V(-0.1, 0.87, 0)), bars = p.clone().add(V(mode === 'superman' ? 0.75 : 0.5, mode === 'superman' ? 0.95 : 0.85, 0));
  c.body.rotation.x = mode === 'upright' ? 0.3 : 1.1; c.place(cam, seat.clone().add(V(0, -0.45, 0)), Math.PI / 2, 'sit', 'grit', t, { seat: 0.45, k2cam: 0, look3d: 0.25, hl: loc(seat, Math.PI / 2, bars.clone().add(V(0, 0, 0.12))), hr: loc(seat, Math.PI / 2, bars.clone().add(V(0, 0, -0.12))) }); };
const SB1 = HA ? null : P_(OB.standInBike(THREE)), SB2 = HA ? null : P_(OB.standInBike(THREE));
const RIVAL = PA.RIVAL || mine('rival', { model: 'Male_Adult_06', paint: '#17121c' });
const SPD = HA ? HA.SPEED : 9, rawC = (t0, fn, type) => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const reset0 = () => { if (HA) HA.props0(); };
// B1a1: the rival on the sleek carbon bike, tracked from up the bank in front of him
const Thigh = wt(7, 'high', 0.37), Tb1 = Math.max(T7 + 1.3, Thigh - 0.08);
const rivalRide = (t, u) => HA.onTrack(t, u, { who: RIVAL, bike: PA.CARBON, mode: { a: 'upright', b: 'tuck', k: 0.75 }, hands: 'tuck', look: 0.12, expr: [[0, 'focus'], [Ttook, 'smug']] });
const rivalBoard = (t) => { const k = ease(Trival, Ttook, t), done = t >= Ttook; HA.board({ time: done ? '60:00' : HA.mmss(3585 + 15 * k), km: done ? 52.27 : 52.1 + 0.17 * k, record: '51.596', note: done ? 'NEW RECORD' : undefined, flash: done && Math.floor((t - Ttook) * 6) % 2 === 0 }); };
{ const t0 = T7, t1 = Tb1, u0 = 2;
  if (HA) shot(t0, 'in', rawC(t0, (t) => { const k = clamp((t - t0) / (t1 - t0)), u = u0 + SPD * 1.01 * (t - t0); return HA.trackCam(u, [lerp(3.9, 2.5, k), lerp(1.05, 1.85, k), lerp(0.7, 0.95, k)], [0.3, 0.05, 0.98], 38, X.CAM.DOFPX.ms); }, 'ms'),
    (u, t) => { reset0(); rivalRide(t, u0 + SPD * 1.01 * (t - t0)); rivalBoard(t); },
    O({ place: PA.names.velo, xf: true, focusOn: RIVAL, crowd: { cheer: 0.4, fill: 0.9 } }));
  else shot(t0, 'in', camT(t0, (t) => { const x = -6 + 9 * (t - t0); return { p: HW(x + 0.4, 1.0, -3.6), l: HW(x + 0.2, 0.9, -6.6) }; }, 'ms'),
    (u, t) => { rideStandIn(RIVAL, SB1, t - t0, -6, 9, 'upright'); },
    O({ place: 'b_hall', xf: true, focusOn: RIVAL, crowd: { cheer: 0.3 } })); }
// B1a2: low in front of him from the infield side; his new record, 52.27 KM, pops on 'took it back' (the board behind rolls to it too)
{ const t0 = Tb1, t1 = TSo7 - 0.03, uAt = (t) => 30 + SPD * 1.01 * (t - t0);
  if (HA) shot(t0, 'in', rawC(t0, (t) => { const k = clamp((t - t0) / (t1 - t0)); return HA.trackCam(uAt(t), [lerp(3.3, 2.7, k), lerp(-1.3, -1.7, k), 0.75], [0.4, 0, 0.98], 38, 0); }, 'ms'),
    (u, t) => { reset0(); rivalRide(t, uAt(t)); rivalBoard(t); popAt(KM1, RIVAL, 540, 330, pop(Ttook, t, 0.14) * 0.62); },
    O({ place: PA.names.velo, focusOn: RIVAL, crowd: (t) => ({ cheer: t > Ttook ? 0.8 : 0.4, fill: 0.9, stand: t > Ttook ? 0.5 : 0 }) }));
  else shot(t0, 'in', camT(t0, (t) => { const x = 6 + 9 * (t - t0); return { p: HW(x + 0.4, 1.0, -3.6), l: HW(x + 0.2, 0.9, -6.6) }; }, 'ms'),
    (u, t) => { rideStandIn(RIVAL, SB1, t - t0, 6, 9, 'upright'); popAt(KM1, RIVAL, 540, 330, pop(Ttook, t, 0.14) * 0.62); },
    O({ place: 'b_hall', focusOn: RIVAL, crowd: { cheer: 0.3 } })); }
// B1b: the hero back in the tuck, flat out, tracked from the infield; the board rolls past 52.713 on 'again'
{ const t0 = TSo7 - 0.03, t1 = T8, u0 = 9;
  if (HA) shot(t0, 'in', rawC(t0, (t) => { const k = clamp((t - t0) / (t1 - t0)), u = u0 + SPD * 1.03 * (t - t0); return HA.trackCam(u, [lerp(3.3, 2.6, k), lerp(-2.0, -2.5, k), 0.85], [0.3, 0, 0.98], 38, 0); }, 'ms'),
    (u, t) => { reset0(); const k = ease(t0, Tagain, t), done = t >= Tagain; HA.onTrack(t, u0 + SPD * 1.03 * (t - t0), { look: 0.15, expr: [[0, 'grit'], [Tagain + 0.1, 'grin']] });
      HA.board({ time: done ? '60:00' : HA.mmss(3588 + 12 * k), km: done ? 52.713 : 52.55 + 0.163 * k, record: '52.270', note: done ? 'NEW RECORD' : undefined, flash: done && Math.floor((t - Tagain) * 6) % 2 === 0 });
      popAt(KM2, HERO, 540, 330, pop(Tagain, t, 0.14) * 0.62); },
    O({ place: PA.names.velo, focusOn: HERO, crowd: (t) => ({ cheer: t > Tagain ? 1 : 0.6, fill: 0.9, stand: t > Tagain ? 0.9 : 0.2 }) }));
  else shot(t0, 'in', camT(t0, (t) => { const x = -4 + 10 * (t - t0); return { p: HW(x + 1.6, 1.1, -3.2), l: HW(x + 0.3, 0.8, -6.6) }; }, 'ms'),
    (u, t) => { rideStandIn(HERO, SB2, t - t0, -4, 10, 'tuck'); popAt(KM2, HERO, 540, 330, pop(Tagain, t, 0.14) * 0.62); },
    O({ place: 'b_hall', focusOn: HERO, crowd: { cheer: 0.7, stand: 0.5 } })); }

// [8] "Then the officials stepped in. His tuck position was banned, and he found out an hour before a world championship race."
const Tofficials = wt(8, 'officials', 0.06), Tstepped = wt(8, 'stepped', 0.14), THis = wt(8, 'His', 0.24), Tbanned = wt(8, 'banned', 0.44), Tand8 = wt(8, 'and', 0.52), Thour = wt(8, 'hour', 0.68), Twc = wt(8, 'world', 0.81), T9 = TB(9);
// B2a: the jury table: the head official holds the rule book to his chest, slams it flat on 'stepped'; the two seated look up
const bookB2 = (t) => { const k = smooth(Tstepped - 0.25, Tstepped + 0.02, t), held = ST.clone().add(V(0, 1.18, 0.3)), p = held.clone().lerp(BOOKREST.clone().add(V(-0.6, 0, -0.02)), k); p.y += 0.15 * Math.sin(Math.PI * k);
  return { p, rx: lerp(-0.15, -Math.PI / 2, k) }; };
const offB2 = (t, ex) => { const b = bookB2(t), k = smooth(Tstepped + 0.15, Tstepped + 0.55, t), rest = handsOnTable(ST, STY);
  const hl = b.p.clone().addScaledVector(RIGHT(STY), 0.13).add(V(0, 0.02, 0)), hr = b.p.clone().addScaledVector(RIGHT(STY), -0.13).add(V(0, 0.02, 0));
  const L = loc(ST, STY, hl), R = loc(ST, STY, hr); P0(OFF); OFF.place(cam, ST, STY, 'idle', ex, t, { k2cam: 0, look3d: 0.6, hl: L.map((v, i) => lerp(v, rest.hl[i], k)), hr: R.map((v, i) => lerp(v, rest.hr[i], k)) }); };
{ const t0 = T8, t1 = THis - 0.03;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [TB_.x - 0.25, 1.42, TB_.z - 0.6], [TB_.x + 0.85, 1.62, TB_.z + 2.5], 0.5, 0.3), 'ms'),
    (u, t) => { const b = bookB2(t); Y_(BOOK, b.p, b.rx, 0, 0); offB2(t, [[0, 'smug'], [Tstepped, 'angry']]);
      const look = smooth(Tstepped, Tstepped + 0.3, t); jury(t, [[0, 'bored'], [Tstepped + 0.05, 'surprised']], [[0, 'focus'], [Tstepped + 0.08, 'surprised']], { lookL: lerp(0.3, 0.1, look), lookR: lerp(0.35, 0.1, look) });
      OFFL.puppet.head.rotation.y = 0.5 * look; OFFR.puppet.head.rotation.y = -0.5 * look; },
    O({ place: 'b_hall', xf: true, focusOn: OFF, crowd: { cheer: 0.1 } })); }
// B2b: close on the photo of the tuck; the stamp slams BANNED on 'banned'
{ const t0 = THis - 0.03, t1 = Tand8 - 0.3;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [TB_.x - 0.15, 1.22, TB_.z - 0.5], [TB_.x + 0.6, 1.5, TB_.z + 1.6], -0.4, 0.25), 'ms'),
    (u, t) => { Y_(BOOK, BOOKREST, -Math.PI / 2, 0.3, 0); Y_(PH_T, PHT, 0, 0.12, 0); PH_T.userData.set({ k: t >= Tbanned ? 1 : 0 });
      const sp = stampAt(PHT, t, Tbanned); Y_(STAMP, sp, 0, 0.15, 0); const knob = sp.clone().add(V(0, 0.12, 0));
      P0(OFF); OFF.place(cam, ST, STY, 'idle', [[0, 'focus'], [Tbanned - 0.1, 'angry']], t, { k2cam: 0, look3d: 0.35, hl: loc(ST, STY, knob), ...{ hr: handsOnTable(ST, STY).hr } }); OFF.puppet.head.rotation.x = 0.25; },
    O({ place: 'b_hall', focusOn: OFF, dofType: 'cu', crowd: { cheer: 0.1 } }));
  fx(Tbanned, 'impact', () => PHT.clone().add(V(0, 0.02, 0)), 0.6); }
// B2c1: by the track, the hero reads the note; his face falls on 'found out'
const WAIT = HM.wait.clone().add(HALL.position), WY = 0.35;
const noteHold = (t, lift = 0) => { const p = WAIT.clone().addScaledVector(FWD(WY), 0.3).add(V(0, 1.22 + lift, 0)); return p; };
const heroNote = (t, ex, o = {}) => { const np = noteHold(t, o.lift || 0); Y_(NOTE, np, -0.55, WY, 0); NOTE.rotation.order = 'YXZ'; NOTE.rotation.set(-0.55, WY + Math.PI, 0);
  P0(HERO); HERO.place(cam, WAIT, WY, 'idle', ex, t, { k2cam: 0, look3d: o.look ?? 0.2, hl: loc(WAIT, WY, np.clone().addScaledVector(RIGHT(WY), 0.1)), hr: loc(WAIT, WY, np.clone().addScaledVector(RIGHT(WY), -0.1)) }); HERO.puppet.head.rotation.x = o.down ?? 0.3; };
{ const t0 = Tand8 - 0.3, t1 = Thour - 0.1;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [HM.wait.x + 0.05, 1.45, HM.wait.z + 0.15], [HM.wait.x + 1.25, 1.62, HM.wait.z + 2.1], 0.35, 0.25), 'ms'),
    (u, t) => { heroNote(t, [[0, 'focus'], [Tand8 + 0.4, 'worried']], { look: 0.15, down: 0.32 }); },
    O({ place: 'b_hall', focusOn: HERO, dofType: 'cu', crowd: { cheer: 0.1 } })); }
// B2c2: wider, low: the countdown board behind him, RACE STARTS IN 1:00:00 and ticking; he looks up at the lens, stunned
{ const t0 = Thour - 0.1, t1 = T9;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [HM.wait.x + 0.3, 2.0, HM.wait.z - 1.1], [HM.wait.x - 1.0, 1.55, HM.wait.z + 2.7], -0.25, 0.2), 'fs'),
    (u, t) => { heroNote(t, [[0, 'worried'], [Twc, 'shock']], { look: lerp(0.15, 0.7, smooth(Thour, Thour + 0.5, t)), down: lerp(0.3, 0.0, smooth(Thour, Thour + 0.5, t)), lift: -0.12 * smooth(Thour, Thour + 0.5, t) });
      },
    O({ place: 'b_hall', focusOn: HERO, dofType: 'fs', crowd: { cheer: 0.15 } })); }

// [9] "So he came up with another one. Arms stretched straight out in front, like Superman. And he won the world title with it."
clockS = (t) => (t < T9 ? 3600 - Math.max(0, t - Thour - 0.4) : -1);
const Tanother = wt(9, 'another', 0.15), TArms = wt(9, 'Arms', 0.28), TSuper = wt(9, 'Superman', 0.6), TAnd9 = wt(9, 'And', 0.73), Twon = wt(9, 'won', 0.79), Ttitle = wt(9, 'title', 0.88), T10 = TB(10);
// B3a: the hero, by the track, grins and stretches both arms straight out in front on 'another one'
{ const t0 = T9, t1 = TArms - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [HM.wait.x + 0.1, 1.5, HM.wait.z + 0.15], [HM.wait.x + 2.4, 1.5, HM.wait.z + 1.9], -0.5, 0.4, { dl: [0.45, 0, -0.3] }), 'ms'),
    (u, t) => { const k = smooth(Tanother - 0.25, Tanother + 0.2, t), Sh = WAIT.clone().add(V(0, 1.4, 0)).addScaledVector(FWD(WY), 0.04);
      const arm = (s) => Sh.clone().addScaledVector(RIGHT(WY), s * lerp(0.26, 0.14, k)).addScaledVector(FWD(WY), lerp(0.16, 0.5, k)).add(V(0, lerp(-0.5, 0.02, k), 0));
      P0(HERO); HERO.place(cam, WAIT, WY, 'idle', [[0, 'focus'], [Tanother - 0.2, 'grin']], t, { k2cam: 0, look3d: 0.55, hl: loc(WAIT, WY, arm(1)), hr: loc(WAIT, WY, arm(-1)) }); },
    O({ place: 'b_hall', xf: false, focusOn: HERO, crowd: { cheer: 0.15 } }));
  fx(Tanother + 0.1, 'sparkle', () => WAIT.clone().add(V(0.25, 1.95, 0.3)), 0.6); }
// B3b: the Superman position, tracking alongside (A's track; stand-in on the hall apron)
{ const t0 = TArms - 0.05, t1 = TAnd9 - 0.03, u0 = 6;
  if (HA) shot(t0, 'in', rawC(t0, (t) => { const k = clamp((t - t0) / (t1 - t0)), u = u0 + SPD * (t - t0); return HA.trackCam(u, [lerp(3.9, 2.5, k), lerp(-1.2, -2.0, k), lerp(0.7, 0.9, k)], [0.4, 0, 0.98], 38, X.CAM.DOFPX.ms); }, 'ms'),
    (u, t) => { reset0(); HA.onTrack(t, u0 + SPD * (t - t0), { mode: 'superman', hands: 'superman', look: 0.2, expr: [[0, 'grit'], [TSuper, 'focus']] }); HA.board({ time: '04:11', km: '4.000', note: 'PURSUIT FINAL', noteCol: '#ffd23a' }); },
    O({ place: PA.names.velo, xf: true, focusOn: HERO, crowd: { cheer: 0.7, fill: 0.95, stand: 0.3 } }));
  else shot(t0, 'in', camT(t0, (t) => { const x = -6 + 9.5 * (t - t0); return { p: HW(x + 1.2, 1.15, -3.4), l: HW(x + 0.4, 0.9, -6.6) }; }, 'ms'),
    (u, t) => { rideStandIn(HERO, SB2, t - t0, -6, 9.5, 'superman'); }, O({ place: 'b_hall', focusOn: HERO, crowd: { cheer: 0.6, stand: 0.3 } })); }
// B3c: the podium: the champion in plain gold, the trophy up over his head on 'won'; second and third clap
const POD = HM.podium, PODW = HW(POD.x, 0.62, POD.z), P2W = HW(POD.x - 1.05, 0.42, POD.z), P3W = HW(POD.x + 1.05, 0.3, POD.z);
{ const t0 = TAnd9 - 0.03, t1 = T10;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [POD.x, 1.9, POD.z], [POD.x + 1.0, 1.2, POD.z + 5.6], 0.45, 0.3, { rise: 0.2 }), 'fs'),
    (u, t) => { const up = smooth(Twon - 0.3, Twon + 0.1, t), y = 0.7 * up + 0.04 * Math.sin((t - Twon) * 5) * up, tp = PODW.clone().addScaledVector(FWD(0), lerp(0.4, 0.12, up)).add(V(0, lerp(1.05, 1.85, up) + y * 0.15, 0));
      TROPHY.visible = true; TROPHY.position.copy(tp.clone().add(V(0, -0.14, 0))); TROPHY.rotation.set(0, 0.3, 0);
      P0(HEROG); HEROG.place(cam, PODW, 0, 'idle', [[0, 'happy'], [Twon, 'laugh']], t, { k2cam: 0.3, look3d: 0.7, hl: loc(PODW, 0, tp.clone().add(V(-0.12, -0.04, 0))), hr: loc(PODW, 0, tp.clone().add(V(0.12, -0.04, 0))) });
      P0(R2); R2.place(cam, P2W, 0.3, 'clap', [[0, 'kind']], t, { k2cam: 0.2, look3d: 0.4 }); P0(R3); R3.place(cam, P3W, -0.3, 'clap', [[0, 'kind']], t, { k2cam: 0.2, look3d: 0.4 }); },
    O({ place: 'b_hall', xf: true, focusOn: HEROG, dofType: 'fs', crowd: (t) => ({ cheer: 0.5 + 0.5 * smooth(Twon - 0.1, Twon + 0.3, t), stand: smooth(Twon - 0.2, Twon + 0.4, t) }) }));
  fx(Twon + 0.05, 'sparkle', () => PODW.clone().add(V(0, 2.2, 0.2)), 0.9); }

// [10] "So they banned that too. They said races should be won by riders, not by inventions."
const Tbanned2 = wt(10, 'banned', 0.07), Traces = wt(10, 'races', 0.34), Triders = wt(10, 'riders', 0.62), Tnot = wt(10, 'not', 0.74), Tinv = wt(10, 'inventions', 0.83), T11 = TB(11);
// B4a: the jury table again: the Superman photo next to the stamped tuck; the stamp comes down on it on 'banned'
{ const t0 = T10, t1 = Traces - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [TB_.x - 0.05, 1.22, TB_.z - 0.5], [TB_.x - 0.7, 1.5, TB_.z + 1.6], 0.38, 0.25), 'ms'),
    (u, t) => { Y_(BOOK, BOOKREST, -Math.PI / 2, 0.3, 0); Y_(PH_T, PHT, 0, 0.12, 0); PH_T.userData.set({ k: 1 }); Y_(PH_S, PHS, 0, -0.1, 0); PH_S.userData.set({ k: t >= Tbanned2 ? 1 : 0 });
      const sp = stampAt(PHS, t, Tbanned2, { up: 0.3 }); Y_(STAMP, sp, 0, -0.1, 0); const knob = sp.clone().add(V(0, 0.12, 0));
      P0(OFF); OFF.place(cam, ST, STY, 'idle', [[0, 'smug'], [Tbanned2 - 0.1, 'angry'], [Tbanned2 + 0.4, 'smug']], t, { k2cam: 0, look3d: 0.4, hl: loc(ST, STY, knob), hr: handsOnTable(ST, STY).hr }); OFF.puppet.head.rotation.x = 0.22; },
    O({ place: 'b_hall', focusOn: OFF, dofType: 'cu', crowd: { cheer: 0.1 } }));
  fx(Tbanned2, 'impact', () => PHS.clone().add(V(0, 0.02, 0)), 0.6); }
// B4b: the head official upright, wagging a finger on 'riders'
const wagHand = (t, k) => { const S = ST.clone().add(V(0, 1.42, 0)).addScaledVector(RIGHT(STY), 0.18); return S.addScaledVector(FWD(STY), 0.36).add(V(0.08 * Math.sin((t - Triders) * 2 * Math.PI * 2.2) * k, lerp(-0.45, 0.36, k), 0)); };
const tablePhotos = () => { Y_(BOOK, BOOKREST, -Math.PI / 2, 0.3, 0); Y_(PH_T, PHT, 0, 0.12, 0); PH_T.userData.set({ k: 1 }); Y_(PH_S, PHS, 0, -0.1, 0); PH_S.userData.set({ k: 1 }); Y_(STAMP, PHS.clone().add(V(0.32, 0.004, 0.05)), 0, 0.5, 0); };
{ const t0 = Traces - 0.05, t1 = Tnot - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [TB_.x, 1.5, TB_.z - 0.8], [TB_.x + 1.0, 1.6, TB_.z + 2.1], -0.34, 0.24), 'ms'),
    (u, t) => { tablePhotos(); const k = smooth(Traces - 0.1, Triders - 0.15, t);
      P0(OFF); OFF.place(cam, ST, STY, 'idle', [[0, 'sceptical'], [Triders - 0.1, 'angry']], t, { k2cam: 0.2, look3d: 0.85, hl: loc(ST, STY, wagHand(t, k)), hr: handsOnTable(ST, STY).hr });
      OFF.puppet.head.rotation.z = 0.08 * Math.sin((t - Triders) * 2 * Math.PI * 1.1) * k; jury(t, 'focus', 'smug', { lookL: 0.2, lookR: 0.25 }); },
    O({ place: 'b_hall', focusOn: OFF, crowd: { cheer: 0.1 } })); }
// B4c: closer, from the other side: he jabs the Superman photo on 'inventions'
{ const t0 = Tnot - 0.05, t1 = T11 + 0.16;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [TB_.x + 0.05, 1.25, TB_.z - 0.55], [TB_.x - 0.95, 1.5, TB_.z + 1.3], 0.32, 0.26), 'cu'),
    (u, t) => { tablePhotos(); const jab = smooth(Tinv - 0.3, Tinv, t) * (1 - 0.6 * smooth(Tinv + 0.35, Tinv + 0.7, t)), tap = PHS.clone().add(V(0, 0.05 + 0.04 * Math.abs(Math.sin((t - Tinv) * 9)) * (t > Tinv ? 1 : 0), 0));
      const hand = wagHand(t, 1).lerp(tap, jab); P0(OFF); OFF.place(cam, ST, STY, 'idle', [[0, 'angry'], [Tinv + 0.1, 'smug']], t, { k2cam: 0.2, look3d: 0.8, hl: loc(ST, STY, hand), hr: handsOnTable(ST, STY).hr }); },
    O({ place: 'b_hall', focusOn: OFF, dofType: 'cu', crowd: { cheer: 0.1 } })); }

// [11] "You see, the rules had never said how you had to sit on a bike. Obree just asked why not."
const Trules = wt(11, 'rules', 0.12), Tnever = wt(11, 'never', 0.2), Thow = wt(11, 'how', 0.3), Tsit = wt(11, 'sit', 0.44), TObree = wt(11, 'Obree', 0.58), Twhy = wt(11, 'why', 0.84), T12 = TB(12);
const OPENP = HW(TB_.x + 0.05, 0.762, TB_.z - 0.22);
// B5a1: the official opens the rule book on the table and runs a finger down it
{ const t0 = T11 + 0.16, t1 = Thow - 0.06;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [TB_.x, 1.15, TB_.z - 0.5], [TB_.x + 0.7, 1.55, TB_.z + 1.7], 0.3, 0.25), 'ms'),
    (u, t) => { Y_(OPEN, OPENP, 0, 0, 0); Y_(PH_T, PHT.clone().add(V(-0.25, 0, 0.05)), 0, 0.12, 0); PH_T.userData.set({ k: 1 }); Y_(PH_S, PHS.clone().add(V(0.38, 0, 0.0)), 0, -0.1, 0); PH_S.userData.set({ k: 1 });
      const run = smooth(Trules, Thow, t), fing = OPENP.clone().add(V(-0.13, 0.03, lerp(-0.12, 0.1, run)));
      P0(OFF); OFF.place(cam, ST, STY, 'idle', [[0, 'focus'], [Tnever, 'sceptical']], t, { k2cam: 0, look3d: 0.45, hl: loc(ST, STY, fing), hr: loc(ST, STY, OPENP.clone().add(V(0.2, 0.03, 0.05))) }); OFF.puppet.head.rotation.x = 0.12; },
    O({ place: 'b_hall', focusOn: OFF, crowd: { cheer: 0.1 } })); }
// B5a2: top-down onto the page: HOW TO SIT, and nothing under it. A '?' pops on 'sit'
{ const t0 = Thow - 0.06, t1 = TObree - 0.05, PG = OPENP.clone().add(V(0.13, 0, 0)), L = [PG.x - HALL.position.x, 0.77, PG.z];
  shot(t0, 'in', camT(t0, (t) => { const k = clamp((t - t0 + 0.2) / (t1 - t0 + 0.4)); return { p: HW(L[0] + lerp(0.12, 0.08, k), lerp(1.42, 1.22, k), L[2] + lerp(0.32, 0.22, k)), l: HW(L[0] + lerp(0.0, 0.0, k), 0.77, L[2] - lerp(0.0, 0.02, k)) }; }, 'insert'),
    (u, t) => { Y_(OPEN, OPENP, 0, 0, 0); const q = pop(Tsit, t, 0.2) * (1 + 0.04 * Math.sin(t * 6)); showSpr(Q1, PG.clone().add(V(0.05, 0.1, 0.07)), q * 0.15); },
    O({ place: 'b_hall', focusOn: null, dofType: 'insert', crowd: { cheer: 0.05 } })); }
// B5b: the hero by the track, hands on hips: a shrug and a grin on 'why not'
{ const t0 = TObree - 0.05, t1 = T12;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [HM.wait.x, 1.35, HM.wait.z], [HM.wait.x + 1.4, 1.5, HM.wait.z + 2.4], 0.4, 0.28), 'ms'),
    (u, t) => { P0(HERO); const sh = t > Twhy - 0.12; HERO.place(cam, WAIT, WY - 0.2, sh ? 'shrug' : 'hips', [[0, 'sceptical'], [Twhy - 0.05, 'grin']], t, { k2cam: 0.25, look3d: 0.75 }); HERO.puppet.head.rotation.z = 0.14 * smooth(Twhy - 0.1, Twhy + 0.25, t); },
    O({ place: 'b_hall', focusOn: HERO, crowd: { cheer: 0.1 } })); }

// [12] "It's like winning a baking contest with a cake made in a toaster, and the judges banning toasters."
const Tbaking = wt(12, 'baking', 0.18), Tcake = wt(12, 'cake', 0.42), Ttoaster = wt(12, 'toaster', 0.57), Tjudges = wt(12, 'judges', 0.74), Tbanning = wt(12, 'banning', 0.82), T13 = TB(13);
const COOK = TM.cook.clone().add(TENT.position), CY = 0, TOASTP = TW(TM.bench.x + 0.22, TM.bench.y, TM.bench.z - 0.24);
const Tpop = Ttoaster - 0.28, Tlift0 = Ttoaster + 0.02, Tlift1 = Ttoaster + 0.42;
const cakeAt = (t) => { const k = smooth(Tpop, Tpop + 0.12, t), base = TOASTP.clone().add(V(0, 0.04 + 0.1 * k, -0.04)), up = smooth(Tlift0, Tlift1, t), held = COOK.clone().addScaledVector(FWD(CY), 0.42).add(V(0.12, 1.28, 0)); return base.lerp(held, up); };
const bakerAct = (t, ex, o = {}) => { const lever = TOASTP.clone().add(V(-0.1, 0.07 + 0.11 * (1 - smooth(Tbaking - 0.3, Tbaking, t)) * (t < Tpop ? 1 : 0), 0.11));
  const push = smooth(Tbaking - 0.6, Tbaking - 0.3, t) * (1 - smooth(Tbaking + 0.15, Tbaking + 0.5, t)), up = smooth(Tlift0 - 0.25, Tlift0, t), c = cakeAt(t);
  const rest = COOK.clone().addScaledVector(FWD(CY), 0.42).add(V(0.25, 0.95, 0)), restR = COOK.clone().addScaledVector(FWD(CY), 0.42).add(V(-0.25, 0.95, 0));
  const hr = up > 0.01 ? c.clone().add(V(0.13, 0.06, 0)) : rest, hl = up > 0.01 ? c.clone().add(V(-0.13, 0.06, 0)).lerp(restR, 1 - up) : restR.clone().lerp(lever.clone().add(V(-0.02, 0.02, 0.04)), push);
  P0(BAKER); BAKER.place(cam, COOK, CY, 'idle', ex, t, { k2cam: 0, look3d: o.look ?? 0.5, hl: loc(COOK, CY, hl), hr: loc(COOK, CY, hr) }); };
const tentProps = (t) => { Y_(TOAST, TOASTP, 0, 0, 0); TOAST.userData.set({ pop: t < Tbaking ? 1 : t < Tpop ? 0 : 1 }); Y_(CAKE, cakeAt(t), 0, 0, 0); };
// B6a: wide in the tent: the baker beams and pushes the toaster lever down on 'baking contest'
{ const t0 = T12, t1 = Tcake - 0.1;
  shot(t0, 'in', camT(t0, (t) => arcC(TW, t, t0 - 0.2, t1 + 0.2, [TM.bench.x - 0.05, 1.25, TM.bench.z - 0.5], [TM.bench.x - 1.0, 1.7, TM.bench.z + 2.0], -0.36, 0.22), 'fs'),
    (u, t) => { tentProps(t); bakerAct(t, [[0, 'happy'], [Tbaking, 'grin']], { look: 0.6 }); },
    O({ place: 'b_tent', xf: true, focusOn: BAKER, dofType: 'fs' })); }
// B6b: closer: the toaster pops, a cake rises out of the slot on 'toaster' and she lifts it up, proud
{ const t0 = Tcake - 0.1, t1 = Tjudges - 0.15;
  shot(t0, 'in', camT(t0, (t) => arcC(TW, t, t0 - 0.2, t1 + 0.2, [TM.bench.x + 0.15, 1.2, TM.bench.z - 0.3], [TM.bench.x - 0.55, 1.45, TM.bench.z + 1.75], -0.32, 0.25), 'ms'),
    (u, t) => { tentProps(t); bakerAct(t, [[0, 'focus'], [Tpop, 'surprised'], [Tlift0 + 0.1, 'laugh']], { look: lerp(0.25, 0.75, smooth(Tlift0, Tlift1, t)) }); },
    O({ place: 'b_tent', focusOn: BAKER }));
  fx(Tpop + 0.05, 'steam', () => TOASTP.clone().add(V(0, 0.3, 0)), 0.5); fx(Tlift1, 'sparkle', () => COOK.clone().add(V(0.12, 1.45, 0.42)), 0.5); }
// B6c: the judges gasp; the standing judge slams BANNED onto the toaster-cake card on 'banning'
const JS = TM.jstand.clone().add(TENT.position), JSY = Math.PI, JT = TM.judges, PHKP = TW(JT.x + 0.32, 0.762, JT.z + 0.1), T2P = TW(JT.x - 0.05, 0.76, JT.z + 0.05);
{ const t0 = Tjudges - 0.15, t1 = T13;
  shot(t0, 'in', camT(t0, (t) => arcC(TW, t, t0 - 0.2, t1 + 0.2, [JT.x + 0.08, 1.2, JT.z + 0.55], [JT.x + 1.0, 1.5, JT.z - 3.0], 0.3, 0.22), 'ms'),
    (u, t) => { Y_(PH_K, PHKP, 0, Math.PI + 0.15, 0); PH_K.userData.set({ k: t >= Tbanning ? 1 : 0 }); Y_(TOAST2, T2P, 0, Math.PI + 0.3, 0); TOAST2.userData.set({ pop: 1 });
      const sp = stampAt(PHKP, t, Tbanning, { up: 0.32 }); Y_(STAMP2, sp, 0, Math.PI, 0);
      P0(JA); JA.place(cam, JS, JSY, 'idle', [[0, 'shock'], [Tbanning - 0.15, 'angry']], t, { k2cam: 0, look3d: 0.35, hr: loc(JS, JSY, sp.clone().add(V(0, 0.12, 0))), hl: handsOnTable(JS, JSY).hl }); JA.puppet.head.rotation.x = 0.15 * smooth(Tbanning - 0.4, Tbanning, t);
      const s = TM.jseats[0], sp2 = s.p.clone().add(TENT.position); P0(JB);
      JB.place(cam, sp2, s.yaw, 'sit', [[0, 'shock'], [Tbanning + 0.1, 'sceptical']], t, { seat: TM.seat, edge: 0.22, k2cam: 0, look3d: 0.45, hl: fz(loc(sp2, s.yaw, sp2.clone().addScaledVector(RIGHT(s.yaw), 0.18).addScaledVector(FWD(s.yaw), 0.42).add(V(0, 0.78, 0)))), hr: fz(loc(sp2, s.yaw, sp2.clone().addScaledVector(RIGHT(s.yaw), -0.18).addScaledVector(FWD(s.yaw), 0.42).add(V(0, 0.78, 0)))) }); },
    O({ place: 'b_tent', focusOn: JA }));
  fx(Tbanning, 'impact', () => PHKP.clone().add(V(0, 0.02, 0)), 0.6); }

// [13] "Today his washing machine bike sits in a museum in Edinburgh."
const Ttoday = wt(13, 'Today', 0.02), Tmuseum = wt(13, 'museum', 0.62), TEd = wt(13, 'Edinburgh', 0.78), T14 = TB(14);
const PLW = MM.plinth.clone().add(MUS.position), BIKEP = PLW.clone();
const bikeOn = () => { HOMEBIKE.visible = true; HOMEBIKE.position.copy(BIKEP); HOMEBIKE.rotation.set(0, OA ? Math.PI / 2 : 0, 0); if (HOMEBIKE.userData.ride) HOMEBIKE.userData.ride(0.3); else HOMEBIKE.userData.set && HOMEBIKE.userData.set({ t: 0, speed: 0 }); };
const VS = MM.visitors.map(v => ({ p: v.p.clone().add(MUS.position), yaw: v.yaw }));
const visitors = (t, o = {}) => { const pt = smooth(Tmuseum - 0.3, Tmuseum + 0.05, t) * (1 - smooth(TEd + 0.6, TEd + 1.0, t)), kp = VS[1];
  P0(MUM); MUM.place(cam, VS[0].p, VS[0].yaw, 'idle', [[0, 'kind'], [Tmuseum, 'happy']], t, { k2cam: 0, look3d: o.look ?? 0.25 });
  const aim = PLW.clone().add(V(0.1, 0.45, 0)), sh = kp.p.clone().add(V(0, 1.0, 0)), d = aim.clone().sub(sh).normalize(), hand = sh.clone().addScaledVector(RIGHT(kp.yaw), 0.12).addScaledVector(d, 0.42);
  P0(KID); KID.place(cam, kp.p, kp.yaw, 'idle', [[0, 'surprised'], [Tmuseum, 'grin']], t, { k2cam: 0, look3d: o.lookK ?? 0.2, ...(pt > 0.02 ? { hl: loc(kp.p, kp.yaw, sh.clone().addScaledVector(RIGHT(kp.yaw), 0.18).add(V(0, -0.45, 0.05)).lerp(hand, pt)) } : {}) }); KID.puppet.head.rotation.x = -0.12; };
// B7: crossfade into the gallery high under the skylight, a blur flight down behind the plinth: the bike in front, mum and child looking at it
const Tf0 = Ttoday + 0.35, Tf1 = Math.min(Tf0 + 0.65, Tmuseum - 0.4);
const camA = (t) => { const k = smooth(T13, Tf0 + 0.3, t); return { p: MW(lerp(-2.6, -2.3, k), 4.4, lerp(7.6, 7.3, k)), l: MW(0.1, 0.6, lerp(0.2, 0.0, k)), fov: 42 }; };
const camB = (t) => { const k = clamp((t - Tf1 + 0.3) / (T14 - Tf1 + 0.5)); return { p: MW(lerp(1.35, 0.05, k), lerp(1.8, 1.65, k), lerp(3.6, 3.95, k)), l: MW(lerp(0.15, 0.0, k), 1.05, -0.35), fov: 40, dof: X.CAM.DOFPX.ms }; };
const PATH1 = FLY.flightPath({ holds: [camA, camB], flights: [{ t0: Tf0, t1: Tf1, lift: 1.2, shape: 'arc' }] });
{ const t0 = T13;
  shot(t0, 'in', (() => { const f = (s) => PATH1.camAt(t0 + s); f.sec = true; f.type = 'ms'; return f; })(),
    (u, t) => { bikeOn(); visitors(t, { look: 0.3, lookK: 0.25 }); },
    O({ place: 'b_museum', xf: true, fly: PATH1, sunT: Tf1 + 0.2, focusOn: KID, dofType: 'ms' })); }
// [14] "Genius, or cheating?"  B8: the hero beside his bike, a slow arc; he turns to the lens on 'Genius'; held to the end
const Tor = wt(14, 'or', 0.4), HP = MW(2.02, 0, 0.92), CA = 0.7, HY0 = -1.3, HY1 = 0.12;
{ const t0 = T14, L0 = [1.4, 1.02, 0.7], P0c = [1.9 + 5.0 * Math.sin(CA), 1.38, 0.92 + 5.0 * Math.cos(CA)];
  shot(t0, 'in', camT(t0, (t) => arcC(MW, t, t0 - 0.1, DUR + 0.3, L0, P0c, -0.3, 0.16, { dl: [0.1, 0, 0], fov: 40 }), 'ms'),
    (u, t) => { bikeOn(); const turn = smooth(t0 + 0.05, t0 + 0.6, t);
      P0(HERO); HERO.place(cam, HP, lerp(HY0, HY1, turn), 'idle', [[0, 'kind'], [t0 + 0.4, 'smug'], [Tor, 'grin']], t, { k2cam: 0.5 * turn, look3d: lerp(0.15, 0.85, turn) }); },
    O({ place: 'b_museum', focusOn: HERO })); }
X.P058.B = { OB, HALL, TENT, MUS };
}
