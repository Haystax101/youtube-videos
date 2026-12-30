// Ep 069 shots, beats 0-5 (0 to TB(6)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB through wt(), with fractional fallbacks) and every animated value is a pure function of t.
// Every hold has a linear camera move (arc, push or track) and somebody or something moves in every shot.
// [0] A0a frame 1: Maurice on the first tee, front three-quarter, already at the top of a huge wild swing; it lands in the first half
//     second, the ball dribbles a few yards, the crowd behind the ropes laughs; A0b ('when') low by the ball as it rolls to a stop, he
//     shades his eyes and peers far down the fairway; A0c ('This') Maurice in his crane cab, waving, the boom slewing; A0d ('and') in
//     front of the leaderboard, his plate flips over to a red 121 on 'worst', the crowd gasps.
// [1] A1a the entries table by the starter's hut: a neat amateur walks up with his bag ('amateur'); A1b he holds up his HANDICAP card
//     on 'handicap', the official peers at it; A1c ('It') the official waves him through while, on the tee behind, a pro hits a clean
//     drive that flies off with a trail on 'actually'.
// [2] (1976) A2a the shipyard: the crane slews a steel plate across, gulls, workers; A2b ('Maurice') Maurice in the cab works the levers
//     and waves; A2c ('shipyard') low on the quay, the plate comes down to the ship, the terraces on the hill behind.
// [3] A3a the beach: Maurice reads a golf book, a page turns on 'book'; A3b ('practising') he swings, the ball skips out to sea (splash);
//     A3c ('and') the park: his iron tears up a divot that flies past a dog walker on 'park'; the dog jumps.
// [4] A4a (beat 4 + 0.17) by the pillar box he turns his empty pockets out and shrugs on 'no handicap'; A4b ('But') he posts the
//     envelope on 'sent'; A4c ('anyway') the official in his office shrugs and stamps the form ACCEPTED on 'accepted'.
// [5] A5a the first tee in qualifying: partners watching, he addresses, swings on 'first shot'; A5b ('dribbled') low track beside the
//     ball as it dribbles a few yards; A5c ('His') the two partners' jaws drop, one covers his mouth; A5d ('This') the partner in the cap
//     shouts "This isn't a circus!" (mouth from mouth.json), pointing.
// Registered on X.P069 for shots_b.js (before any shot code):
//   X.P069 = { LK (prototypes/ricks-look/links1976.js), sets { LINKS, YARD, BEACH, PARK, OFFICE }, names { links, yard, beach, park, office },
//     cast { MAURICE, MAURICE_D (disguise: moustache, glasses outline, flat cap; speaker 'maurice'), P0 (white cap, speaker 'partner'),
//       P1 (blond), OFFICIAL, PLAYER, FANS [3], WORKERS [3], WALKER, DOG (makeDog api; DOG.root is a beast), all },
//     props { CLUB [4] (0 Maurice's driver, 1 P0's, 2 P1's, 3 spare), IRON, BALL [2], TRAIL [2], TEE [2], BAG [2], DIVOT, BOOK, HCARD,
//       ENVELOPE, FORM, STAMP, POCKETS },
//     helpers { talkOn, wt, lin, raw, arcC, S_, LW (links-local -> world), YW, BW, PW, OW, toLocal, locDir, facing, reset, pop, hud,
//       inHand, swing(c, club, p, ry, t, tHit, o) -> club angle, swingAng, restClub(c, club, p, ry, t, expr, o), dribble, flight,
//       ballOn(ball, q), trailOf(trail, fn, t, t0), links(o) (the s.links state helper), BOARD (default board rows), boardRows(o) },
//     T (key times), bounds }
import * as LK from '../../prototypes/ricks-look/links1976.js';
import { makeDog } from '../../prototypes/sticky-look/animals.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, fx, makeSticky } = X;
try { await document.fonts.load('800 100px Poppins'); await document.fonts.load('900 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P069 = X.P069 || {}; X.P069.LK = LK;
const PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ws') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, arc: 0, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };
// orbit of the eye P about the look point L (set coords via W): dAz radians across [ta, tb], push = share of the distance closed
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38, dof: o.dof }; };

// ---------------- sets ----------------
const LINKS = X.SETS.links || X.addSet('links', await LK.links(THREE)); LINKS.userData.cam = cam;
const YARD = X.SETS.yard || X.addSet('yard', await LK.shipyard(THREE));
const BEACH = X.SETS.beach || X.addSet('beach', await LK.beach(THREE));
const PARK = X.SETS.park || X.addSet('park', await LK.park(THREE));
const OFFICE = X.SETS.office || X.addSet('office', LK.office(THREE));
const LU = LINKS.userData, LM = LU.marks, YU = YARD.userData, YM = YU.marks, BU = BEACH.userData, BM = BU.marks, PU = PARK.userData, PM = PU.marks, OU = OFFICE.userData, OM = OU.marks;
const W_ = (G) => (x, y, z) => wp(G, V(x, y, z)), LW = W_(LINKS), YW = W_(YARD), BW = W_(BEACH), PW = W_(PARK), OW = W_(OFFICE);
const wv = (G, v) => wp(G, v);
Object.assign(X.P069, { sets: { LINKS, YARD, BEACH, PARK, OFFICE }, names: { links: 'links', yard: 'yard', beach: 'beach', park: 'park', office: 'office' } });

// ---------------- cast ----------------
const mk = (spec, name) => { const c = X.addCast(makeSticky(THREE, spec)); c.qaName = name; LK.dress(X, c); return c; };
const MAURICE = mk(LK.mauriceSpec(), 'maurice'), MAURICE_D = mk(LK.mauriceSpec({ disguise: true, seed: 6902 }), 'mauriceD');
const P0 = mk(LK.partnerSpec(0), 'partner0'), P1 = mk(LK.partnerSpec(1), 'partner1'), OFFICIAL = mk(LK.officialSpec(), 'official'), PLAYER = mk(LK.playerSpec(), 'player');
const FANS = [0, 1, 2].map(i => mk(LK.fanSpec(i), 'fan' + i)), WORKERS = [0, 1, 2].map(i => mk(LK.workerSpec(i), 'worker' + i)), WALKER = mk(LK.walkerSpec(), 'walker');
const DOG = makeDog(THREE, { fur: '#c8843a', seed: 5 }); X.addBeast(DOG.root);
const ALL = [MAURICE, MAURICE_D, P0, P1, OFFICIAL, PLAYER, ...FANS, ...WORKERS, WALKER];
const talkOn = () => { P0.setTalk(X.talk('partner')); MAURICE_D.setTalk(X.talk('maurice')); MAURICE.setTalk(X.talk('maurice')); }; talkOn();   // B: call X.P069.helpers.talkOn() if you reset talk
Object.assign(X.P069, { cast: { MAURICE, MAURICE_D, P0, P1, OFFICIAL, PLAYER, FANS, WORKERS, WALKER, DOG, all: ALL } });

// ---------------- props ----------------
const P = (o) => X.addProp(o);
const CLUB = [0, 1, 2, 3].map(i => P(LK.club(THREE, 'driver'))), IRON = P(LK.club(THREE, 'iron')), BALL = [0, 1].map(() => P(LK.ball(THREE))), TRAIL = [0, 1].map(() => P(LK.trail(THREE))), TEE = [0, 1].map(() => P(LK.teePeg(THREE)));
const BAG = [0, 1].map(() => P(LK.bag(THREE))), DIVOT = P(LK.divot(THREE)), BOOK = P(LK.book(THREE)), HCARD = P(LK.handicapCard(THREE, 4)), ENVELOPE = P(LK.envelope(THREE)), FORM = P(LK.form(THREE)), STAMP = P(LK.stamp(THREE)), POCKETS = P(LK.pockets(THREE));
Object.assign(X.P069, { props: { CLUB, IRON, BALL, TRAIL, TEE, BAG, DIVOT, BOOK, HCARD, ENVELOPE, FORM, STAMP, POCKETS } });
X.INSIDE = X.INSIDE || [];

// ---------------- helpers ----------------
const reset = () => { for (const c of ALL) { c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.seat = null; } BALL.forEach(b => b.userData.spin.rotation.set(0, 0, 0)); };
const facing = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const camDir = V(0, 0, 0), camR = V(0, 0, 0), camU = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0);
const hud = (m, sx, sy, wFrac, k = 1, o = {}) => { if (k <= 0) { m.visible = false; return m; } const d = o.d ?? 2.2, vh = 2 * d * Math.tan(cam.fov * PI / 360), vw = vh * X.W / X.H; cam.getWorldDirection(camDir); camR.set(1, 0, 0).applyQuaternion(cam.quaternion); camU.set(0, 1, 0).applyQuaternion(cam.quaternion);
  m.visible = true; m.position.copy(cam.position).addScaledVector(camDir, d).addScaledVector(camR, (sx / 1080 - 0.5) * vw).addScaledVector(camU, (0.5 - sy / 1920) * vh); m.quaternion.copy(cam.quaternion); if (o.rot) m.rotateZ(o.rot);
  const w0 = o.w0 ?? 1; m.scale.setScalar(wFrac * vw * k / w0); m.traverse(q => { q.userData.noDepth = true; }); m.updateMatrixWorld(true); return m; };
const SQ = new THREE.Quaternion(), SE = new THREE.Euler();
const inHand = (c, side, m, o = {}) => { c.root.updateMatrixWorld(true); m.visible = true; const h = c.handWorld(side); m.position.copy(h); if (o.off) m.position.add(o.off); c.root.getWorldQuaternion(m.quaternion); if (o.rot) m.quaternion.multiply(SQ.setFromEuler(SE.set(...o.rot))); if (o.s) m.scale.setScalar(o.s); m.updateMatrixWorld(true); return m; };
const midHands = (c, out = V(0, 0, 0)) => c.handWorld('l', v1).add(c.handWorld('r', v2)).multiplyScalar(0.5).clone();
// root-local <-> world for a person standing at p facing ry
const toLocal = (p, ry, w) => { const dx = w.x - p.x, dz = w.z - p.z, c = Math.cos(ry), s = Math.sin(ry); return [dx * c - dz * s, w.y - p.y, dx * s + dz * c]; };
const locDir = (d, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return V(d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c).normalize(); };
const locPt = (p, ry, l) => { const c = Math.cos(ry), s = Math.sin(ry); return V(p.x + l[0] * c + l[2] * s, p.y + l[1], p.z - l[0] * s + l[2] * c); };

// ---- the golf swing (frontal plane, the golfer faces the camera side; backswing to his local -x, follow-through to +x = the target)
// club angle th: 0 = head on the ball (address), + = back and up, - = through to the finish. Pure in t.
const swingAng = (t, tHit, o = {}) => { const u = t - tHit, top = o.top ?? 3.4, fin = o.fin ?? -3.9, back = o.back ?? 0.75, ret = o.ret ?? 1.7, rest = o.rest ?? -0.3, w0 = 0.05 * Math.sin(t * 3.3) * (o.waggle ?? 1);
  if (u < -back - 0.22) return w0;
  if (u < -0.22) return lerp(w0, top, ease(-back - 0.22, -0.22, u));
  if (u < 0) { const k = (u + 0.22) / 0.22; return lerp(top, 0, k * k); }
  if (u < 0.3) { const k = u / 0.3; return lerp(0, fin, 1 - (1 - k) * (1 - k)); }
  const Lh = Math.max(0.05, ret - 0.9); if (u < ret - 0.6) return fin + 0.05 * Math.sin(PI * (u - 0.3) / Lh);
  return lerp(fin, rest, ease(ret - 0.6, ret, u)); };
const swingHands = (th) => { const ph = th * (th > 0 ? 0.56 : 0.5), hx = -0.42 * Math.sin(ph), hy = 1.36 - 0.42 * Math.cos(ph), hz = 0.3 - 0.14 * (1 - Math.cos(ph));
  const d = [-Math.sin(th), -Math.cos(th), 0.38 * Math.cos(th) - 0.1], L = Math.hypot(...d); return { h: [hx, hy, hz], d: d.map(v => v / L) }; };
const BALL_OFF = [0.06, 0.56];   // the ball, golfer-local (x, z), where the club head rests at address
const ballSpot = (p, ry) => locPt(p, ry, [BALL_OFF[0], LK.BALL_R, BALL_OFF[1]]);
const golferAt = (ball, ry) => locPt(V(ball.x, ball.y, ball.z), ry, [-BALL_OFF[0], 0, -BALL_OFF[1]]).setY(ball.y);
const placeClub = (c, club, ry, d) => { const g = midHands(c), dw = locDir(d, ry), side = locDir([1, 0, 0], ry); LK.holdClub(club, g.addScaledVector(dw, -0.05), dw, side); return club; };
const swing = (c, club, p, ry, t, tHit, o = {}) => { const th = swingAng(t, tHit, o), { h, d } = swingHands(th), u = t - tHit, ph = th * 0.5;
  const hr = h, hl = [h[0] + d[0] * 0.09, h[1] + d[1] * 0.09, h[2] + d[2] * 0.09], wild = o.wild ? Math.exp(-Math.max(0, u - 0.25) * 1.6) * (u > 0.15 ? 1 : 0) : 0;
  const fr = [0.22, 0.05 + (o.wild ? 0.16 * Math.max(0, Math.sin(clamp((u - 0.2) / 0.7) * PI)) : 0), 0.02], fl = [-0.22, 0.05, 0.02];
  c.place(cam, p, ry, 'idle', o.expr || 'focus', t, { still: true, k2cam: 0, hl, hr, fl, fr });
  c.body.rotation.z = -0.07 * Math.sin(ph) + wild * 0.14 * Math.sin(u * 9); c.body.rotation.y = 0.12 * Math.sin(ph); c.head.rotation.x = u < 0.08 ? 0.12 : 0.12 - 0.2 * ease(0.08, 0.4, u);
  placeClub(c, club, ry, d); return th; };
// standing at ease with the club head on the ground in front (both hands on the grip); o.droop lowers the hands (shock)
const restClub = (c, club, p, ry, t, expr, o = {}) => { const dr = o.droop ?? 0, h = [0.02, 0.95 - 0.18 * dr, 0.3 + 0.05 * Math.sin(t * 1.7)], d = [0.05, -0.9, 0.42 - 0.3 * dr], L = Math.hypot(...d), dn = d.map(v => v / L);
  c.place(cam, p, ry, 'idle', expr, t, { k2cam: o.k2cam ?? 0.3, still: o.still ?? true, hl: [h[0] - 0.02, h[1] - 0.07, h[2] + 0.03], hr: h, ...(o.place || {}) }); placeClub(c, club, c.root.rotation.y, dn); return club; };
// the ball after a hit: dribble along dirW (D metres over Tr s, decelerating) or flight (v m/s, up m/s, bounces on a surface y)
const dribble = (t, tHit, from, dirW, o = {}) => { const u = t - tHit, D = o.D ?? 2.8, Tr = o.Tr ?? 1.5; if (u <= 0) return { p: from.clone(), rot: 0 };
  const k = clamp(u / Tr), s = D * (1 - (1 - k) * (1 - k)), drop = Math.max(0, (from.y - (o.y0 ?? from.y)) * (1 - u / 0.12)), hop = 0.06 * Math.max(0, Math.sin(clamp(u / 0.32) * PI));
  return { p: from.clone().addScaledVector(dirW, s).setY((o.y0 ?? from.y) + drop + hop), rot: s / LK.BALL_R }; };
const flight = (t, tHit, from, dirW, o = {}) => { let u = t - tHit; if (u <= 0) return { p: from.clone(), rot: 0, land: [] }; let v = o.v ?? 30, up = o.up ?? 12; const g = 9.8, y0 = o.y ?? 0, n = o.n ?? 3, land = [];
  let p = from.clone(), dist = 0, h0 = from.y, tt = tHit;
  for (let i = 0; i <= n; i++) { const tl = (up + Math.sqrt(up * up + 2 * g * Math.max(0, h0 - y0))) / g; if (u < tl || i === n) { const uu = Math.min(u, tl); return { p: from.clone().addScaledVector(dirW, dist + v * uu).setY(Math.max(y0, h0 + up * uu - 4.9 * uu * uu)), rot: (dist + v * uu) / LK.BALL_R, land }; }
    dist += v * tl; u -= tl; tt += tl; land.push(tt); h0 = y0; up *= o.e ?? 0.35; v *= o.f ?? 0.55; }
  return { p, rot: 0, land }; };
const ballOn = (b, q, dirW) => { b.visible = true; b.position.copy(q.p); if (dirW) b.rotation.set(0, Math.atan2(dirW.x, dirW.z), 0); b.userData.spin.rotation.x = q.rot || 0; b.updateMatrixWorld(true); return b; };
const trailOf = (tr, fn, t, t0, n = 16, dt = 0.022) => { if (t <= t0 + 0.02) { tr.visible = false; return; } const pts = []; for (let i = n - 1; i >= 0; i--) { const tt = t - i * dt; if (tt < t0) continue; pts.push(fn(tt)); } tr.visible = true; tr.userData.set(pts, cam, 0.03); };
const teeAt = (pg, p) => { pg.visible = true; pg.position.copy(p).setY(p.y + 0.05); pg.updateMatrixWorld(true); };
// the links state for a shot: s.links = { crowd, mood, look (links-local), board, wind }
const links = (o = {}) => ({ links: { crowd: 0.55, mood: 'idle', ...o } });
const BOARD = [['D. ASHWORTH', 71, 'E'], ['P. MELLOR', 72, '+1'], ['R. KEMBLE', 74, '+3'], ['T. HALLAM', 75, '+4'], ['J. BRIERLEY', 78, '+7'], ['M. FLITCROFT', '-', '']];
const boardRows = (o = {}) => BOARD.map(([name, score, par], i) => ({ name, score, par, ...(i === 5 ? o : {}) }));
X.P069.helpers = { talkOn, wt, lin, raw, arcC, S_, LW, YW, BW, PW, OW, toLocal, locDir, locPt, facing, reset, pop, hud, inHand, midHands, swing, swingAng, swingHands, restClub, placeClub, ballSpot, golferAt, dribble, flight, ballOn, trailOf, teeAt, links, BOARD, boardRows };

// ---------------- key times ----------------
const T = { b0: 0, when0: wt(0, 'when', 0.27), never0: wt(0, 'never', 0.33), This0: wt(0, 'This', 0.58), crane0: wt(0, 'crane', 0.6), driver0: wt(0, 'driver', 0.62), and0: wt(0, 'and', 0.73), worst0: wt(0, 'worst', 0.82), score0: wt(0, 'score', 0.84), history0: wt(0, 'history', 0.9),
  b1: TB(1), amateur1: wt(1, 'amateur', 0.25), needs1: wt(1, 'needs', 0.35), handicap1: wt(1, 'handicap', 0.5), It1: wt(1, 'It', 0.62), proves1: wt(1, 'proves', 0.66), actually1: wt(1, 'actually', 0.8), play1: wt(1, 'play', 0.92),
  b2: TB(2), Maurice2: wt(2, 'Maurice', 0.3), drove2: wt(2, 'drove', 0.5), crane2: wt(2, 'crane', 0.6), shipyard2: wt(2, 'shipyard', 0.7), north2: wt(2, 'north', 0.82), England2: wt(2, 'England', 0.9),
  b3: TB(3), golf3: wt(3, 'golf', 0.2), book3: wt(3, 'book', 0.33), practising3: wt(3, 'practising', 0.4), beach3: wt(3, 'beach', 0.64), and3: wt(3, 'and', 0.69), local3: wt(3, 'local', 0.83), park3: wt(3, 'park', 0.92),
  b4: TB(4), no4: wt(4, 'no', 0.08), handicap4: wt(4, 'handicap', 0.12), all4: wt(4, 'all', 0.29), But4: wt(4, 'But', 0.35), sent4: wt(4, 'sent', 0.43), form4: wt(4, 'form', 0.6), anyway4: wt(4, 'anyway', 0.64), and4: wt(4, 'and', 0.76), accepted4: wt(4, 'accepted', 0.87),
  b5: TB(5), day5: wt(5, 'day', 0.08), first5: wt(5, 'first', 0.18), shot5: wt(5, 'shot', 0.22), dribbled5: wt(5, 'dribbled', 0.26), yards5: wt(5, 'yards', 0.42), His5: wt(5, 'His', 0.48), partners5: wt(5, 'partners', 0.55), couldn5: wt(5, "couldn't", 0.62), believe5: wt(5, 'believe', 0.66),
  This5: wt(5, 'This', 0.77), circus5: wt(5, 'circus', 0.88), b6: TB(6) };
X.P069.T = T;
const MIN = 1.2, fit = (b) => { const r = b.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = Math.max(r[i], r[i - 1] + MIN); for (let i = r.length - 2; i > 0; i--) r[i] = Math.min(r[i], r[i + 1] - MIN); return r; };
const B0 = fit([0, Math.min(T.when0 - 0.02, 2.15), T.This0 - 0.12, Math.max(T.and0 - 0.05, T.This0 + 1.1), T.b1]);
const B1 = fit([T.b1, T.needs1 - 0.06, T.It1 - 0.1, T.b2]);
const B2 = fit([T.b2, T.Maurice2 - 0.1, T.shipyard2 - 0.15, T.b3]);
const B3 = fit([T.b3, T.practising3 - 0.2, T.and3 + 0.05, T.b4 + 0.17]);
const B4 = fit([B3.at(-1), T.But4 - 0.1, T.anyway4 - 0.05, T.b5]);
const B5 = fit([T.b5, T.dribbled5 + 0.1, T.His5 + 0.1, T.This5 - 0.12, T.b6]);
X.P069.bounds = { B0, B1, B2, B3, B4, B5 };

// ---------------- shared staging ----------------
const BALL0 = LW(0, 0.05 + LK.BALL_R, 0), RY0 = 0, GOLF0 = golferAt(LW(0, 0, 0), RY0), TGT = V(1, 0, 0);   // the first tee: ball on its peg, golfer, target +x
const PART = LM.partner.map(p => LW(p.x, 0, p.z));
const hookHit = 0.3;
const maurTee = (t, tHit, o = {}) => { const th = swing(MAURICE, CLUB[0], GOLF0, RY0, t, tHit, { wild: true, top: 3.9, fin: -4.6, back: 0.8, expr: o.expr || [[0, 'focus'], [tHit + 0.18, 'surprised'], [tHit + 1.1, 'grin']], ...o });
  teeAt(TEE[0], LW(0, 0, 0)); const q = dribble(t, tHit, BALL0, TGT, { D: 2.7, Tr: 1.6, y0: LK.BALL_R }); ballOn(BALL[0], q, TGT);
  const bg = LW(0.9, 0, -0.9); BAG[0].visible = true; BAG[0].position.copy(bg); BAG[0].rotation.set(0.32, 0.4, 0.05); BAG[0].updateMatrixWorld(true); return th; };
const crowdLaugh = (tA) => (t) => t > tA ? 'laugh' : 'idle';

// ================= BEAT 0: "Try entering golf's biggest tournament when you've never played a full round in your life. This crane driver did, and he got the worst score in its history."
// A0a frame 1 (0 - 'when'): front three-quarter, Maurice already at the top of a wild backswing; it lands at 0.3 s, the ball dribbles off
// to the right, he spins through and wobbles; the crowd behind the ropes laughs. Slow arc in and round.
{ const t0 = B0[0], t1 = B0[1], L0 = [0.25, 1.2, -0.45];
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: LW(lerp(-1.5, -0.1, k), lerp(1.3, 1.42, k), lerp(3.35, 2.45, k)), l: LW(lerp(0.0, 0.4, k), lerp(1.15, 1.2, k), lerp(-0.5, -0.45, k)), fov: 42 }; }, 'ms'),
    (u, t) => { reset(); maurTee(t, hookHit); },
    S_('links', { focusOn: MAURICE, dofType: 'ms', ...links({ crowd: 0.85, mood: crowdLaugh(hookHit + 0.5), board: { rows: boardRows() } }) }));
  fx(hookHit + 0.01, 'impact', () => BALL0.clone().add(V(0, 0.05, 0.05)), 0.35); fx(hookHit + 0.02, 'dust', () => LW(0.05, 0.02, 0.05), 0.3); }
// A0b ('when' - 'This'): low by the ball's line: it rolls toward the lens and stops; behind it Maurice comes out of his finish, shades
// his eyes and peers far down the fairway (over the lens); the crowd laughs behind. Truck along the ball's line, pushing in.
{ const t0 = B0[1], t1 = B0[2];
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: LW(lerp(4.9, 3.5, k), lerp(0.42, 0.62, k), lerp(1.8, 0.7, k)), l: LW(lerp(1.0, 0.45, k), lerp(0.75, 0.95, k), lerp(-0.35, -0.5, k)), fov: 40 }; }, 'ms'),
    (u, t) => { reset(); const look = ease(hookHit + 1.55, hookHit + 1.9, t);
      if (look <= 0) maurTee(t, hookHit, { expr: [[0, 'surprised'], [hookHit + 1.1, 'grin']] });
      else { MAURICE.place(cam, GOLF0, RY0 + 0.75 * look, 'brow', [[0, 'grin'], [hookHit + 2.4, 'happy']], t, { still: true, k2cam: 0.25, hl: [-0.24, 0.92, 0.22] }); MAURICE.head.rotation.z = 0.06 * Math.sin(t * 1.3);
        const d = [0.1, -0.95, -0.25], L = Math.hypot(...d); MAURICE.root.updateMatrixWorld(true); const h = MAURICE.handWorld('l', V(0, 0, 0)), dw = locDir(d.map(v => v / L), MAURICE.root.rotation.y); LK.holdClub(CLUB[0], h.addScaledVector(dw, -0.05), dw, locDir([1, 0, 0], MAURICE.root.rotation.y));
        teeAt(TEE[0], LW(0, 0, 0)); ballOn(BALL[0], dribble(t, hookHit, BALL0, TGT, { D: 2.7, Tr: 1.6, y0: LK.BALL_R }), TGT); BAG[0].visible = true; BAG[0].position.copy(LW(0.9, 0, -0.9)); BAG[0].rotation.set(0.32, 0.4, 0.05); BAG[0].updateMatrixWorld(true); } },
    S_('links', { focusOn: MAURICE, dofType: 'ms', ...links({ crowd: 0.9, mood: 'laugh', board: { rows: boardRows() } }) })); }
// A0c ('This' - 'and'): the crane cab high over the yard, the boom slewing; Maurice at the window waves down, his other hand on a lever.
// The camera rides with the cab (it slews) and arcs round the window, so the yard slides past behind.
const slewC = (t) => -0.35 + 0.16 * t;   // the hook's slew (rad), pure
const cabCam = (t, slew, Lc, Pc, dAz, push, o = {}) => { YU.crane({ slew }); const C = YU.cabAt(), g = C.group, W = (x, y, z) => g.localToWorld(V(x, y, z)); return { ...arcC(W, t, o.ta, o.tb, Lc, Pc, dAz, push, o), far: true }; };
const inCab = (c, t, o = {}) => { YU.crane({ slew: o.slew, lever0: o.lever0 ?? 0, lever1: o.lever1 ?? 0, drop: o.drop, sway: o.sway, load: 1 }); const C = YU.cabAt(), p = C.p, ry = C.ry;
  const wave = o.wave ?? 0, kL = C.knob(0), hl = toLocal(p, ry, kL), kR = C.knob(1), hrL = toLocal(p, ry, kR), wv = Math.sin(t * 9) * 0.07;
  const hr = wave > 0 ? [lerp(hrL[0], 0.46 + wv, wave), lerp(hrL[1], 1.78, wave), lerp(hrL[2], 0.22, wave)] : hrL;
  c.place(cam, p, ry, 'idle', o.expr || 'happy', t, { still: true, k2cam: 0.25, hl, hr }); c.seat = C.group; return C; };
{ const t0 = B0[2], t1 = B0[3];
  shot(t0, 'sea', raw(t0, (t) => cabCam(t, slewC(t), [0.1, 1.45, 0.45], [-0.9, 1.25, 3.6], 0.5, 0.3, { ta: t0, tb: t1, fov: 40, dof: 0, dl: [0.3, 0.12, 0] }), 'ms'),
    (u, t) => { reset(); inCab(MAURICE, t, { slew: slewC(t), wave: 1, lever0: 0.25 * Math.sin(t * 2), expr: [[0, 'happy'], [T.driver0, 'grin']] }); },
    S_('yard', { focusOn: MAURICE, dofType: 'ms', xf: true, yard: { slew: slewC, lever0: (t) => 0.25 * Math.sin(t * 2), drop: (t) => 10 + 1.5 * Math.sin(t * 0.8), sway: (t) => 0.06 * Math.sin(t * 1.7) } })); }
// A0d ('and' - beat 1): Maurice in front of the leaderboard, grinning, club over his shoulder; on 'worst' his plate turns over to a red
// 121, the crowd below gasps. Arc round and push toward the board.
const flipK = (t) => ease(T.worst0 - 0.05, T.score0 + 0.12, t);
const BOARD121 = (t) => ({ rows: boardRows({ score: '-', to: 121, flip: flipK(t), hi: flipK(t) > 0.5 }) });
{ const t0 = B0[3], t1 = B0[4], BD = LM.board, BY = LM.boardYaw, nx = Math.sin(BY), nz = Math.cos(BY), tx = nz, tz = -nx, at = (n, g, y = 0) => [BD.x + nx * n + tx * g, y, BD.z + nz * n + tz * g];
  const MP = LW(...at(2.6, 1.0)), L0 = at(0.4, 1.4, 2.0), P0_ = at(6.9, 1.4, 1.2), FANP = [at(2.0, 0.25), at(2.0, 2.05), at(1.6, -2.4)].map(a => LW(...a));
  shot(t0, 'sea', raw(t0, (t) => arcC(LW, t, t0, t1, L0, P0_, -0.2, 0.12, { fov: 46, dof: 0, dl: [0, 0.25, 0] }), 'ws'),
    (u, t) => { reset(); const lk = ease(T.worst0 - 0.3, T.worst0 + 0.1, t), gp = ease(T.worst0 + 0.02, T.worst0 + 0.2, t);
      MAURICE.place(cam, MP, facing(MP, 0.1) - 0.9 * lk, 'idle', [[0, 'grin'], [T.score0 + 0.1, 'smug']], t, { k2cam: 0.55, still: true, hr: [0.3, 1.55, 0.05], hl: [0.12, 1.42, 0.22] });
      const h = MAURICE.handWorld('r', V(0, 0, 0)), ry = MAURICE.root.rotation.y, dw = locDir([-0.35, 0.55, -0.75], ry); LK.holdClub(CLUB[0], h.addScaledVector(dw, -0.08), dw, locDir([1, 0, 0], ry));
      FANS.forEach((f, i) => { const p = FANP[i]; f.place(cam, p, facing(p, i === 1 ? -0.5 : 0.5), 'idle', [[0, 'neutral'], [T.worst0 + 0.1, 'shock']], t, { k2cam: 0.35, still: gp > 0,
        hl: [lerp(-0.27, -0.07, gp), lerp(0.74, 1.5, gp), lerp(0.05, 0.34, gp)], hr: [lerp(0.27, 0.07, gp), lerp(0.74, 1.47, gp), lerp(0.05, 0.36, gp)] }); }); },
    S_('links', { focusOn: MAURICE, dofType: 'ws', xf: true, ...links({ crowd: 0.8, mood: (t) => t > T.worst0 + 0.1 ? 'gasp' : 'idle', look: LM.board, board: BOARD121 }) }));
  fx(T.worst0 + 0.22, 'impact', () => wv(LINKS, LM.plate(5)).add(V(0, 0, 0.4)), 1.0); }

// ================= BEAT 1: "To enter the Open, an amateur needs an official handicap. It proves you can actually play."
const TB_ = LM.table, DESK = LW(LM.desk.x, 0, LM.desk.z), FRONT = LW(LM.front.x, 0, LM.front.z);
const official = (t, pose = 'idle', expr = 'neutral', o = {}) => OFFICIAL.place(cam, DESK, o.ry ?? 0, pose, expr, t, { k2cam: o.k2cam ?? 0.5, ...o });
const writing = (t) => { const s = Math.sin(t * 11) * 0.025; return { hr: [0.12 + s, 0.86, 0.48], hl: [-0.2, 0.84, 0.42] }; };
// A1a (beat 1 - 'needs'): the entries table by the starter's hut; the official writes, a neat amateur walks up with his bag on his shoulder
// and stops in front of the table on 'amateur'. Truck right with him.
const PLAYER_A = LW(LM.front.x - 3.4, 0, LM.front.z + 0.5);
const playerBag = (c) => { c.root.updateMatrixWorld(true); BAG[1].visible = true; c.body.updateMatrixWorld(true); BAG[1].position.copy(c.handWorld('l', V(0, 0, 0))).add(V(0, -0.62, 0)); BAG[1].quaternion.copy(c.root.quaternion); BAG[1].rotateZ(0.1); BAG[1].updateMatrixWorld(true); };
{ const t0 = B1[0], t1 = B1[1], tW = T.amateur1 + 0.1;
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: LW(lerp(-3.4, -5.0, k), lerp(1.45, 1.6, k), lerp(1.9, 1.0, k)), l: LW(lerp(-7.3, -7.7, k), 1.15, lerp(-1.75, -1.95, k)), fov: 44, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); const w = writing(t); official(t, 'idle', [[0, 'focus'], [tW, 'neutral']], { ...(t < tW ? w : { hr: [0.12, 0.86, 0.46], hl: [-0.2, 0.84, 0.42] }), still: true, ry: 0.15 });
      PLAYER.walkTo(cam, PLAYER_A, FRONT, t, t0 - 0.4, tW, PI, 'idle', [[0, 'happy'], [tW, 'kind']], t, { k2cam: 0.5, step: 0.55, hl: [-0.3, 0.86, 0.06], ry0: PI / 2 + 0.3 }); playerBag(PLAYER);
      FANS[0].place(cam, LW(-12.7, 0, -5.4), 0.7, 'idle', 'neutral', t, { k2cam: 0.2, calm: true }); },
    S_('links', { focusOn: OFFICIAL, dofType: 'ws', xf: true, ...links({ crowd: 0.5 }) })); }
// A1b ('needs' - 'It'): over the table: the amateur holds his HANDICAP card up on 'handicap', the official leans in and peers at it. Push in.
{ const t0 = B1[1], t1 = B1[2], tC = T.handicap1 - 0.25, L0 = [TB_.x + 0.05, 1.4, TB_.z + 0.05];
  shot(t0, 'sea', raw(t0, (t) => arcC(LW, t, t0, t1, L0, [L0[0] + 4.8, 1.55, L0[2] + 0.1], 0.2, 0.12, { fov: 46, dl: [0, 0.05, 0] }), 'ms'),
    (u, t) => { reset(); const up = ease(tC, tC + 0.3, t), lean = ease(T.handicap1, T.handicap1 + 0.35, t);
      official(t, 'idle', [[0, 'neutral'], [T.handicap1 + 0.05, 'sceptical']], { ry: 0.25, still: true, hr: [lerp(0.12, 0.07, lean), lerp(0.86, 1.5, lean), lerp(0.46, 0.34, lean)], hl: [lerp(-0.2, 0.02, lean), lerp(0.84, 1.08, lean), lerp(0.42, 0.3, lean)] }); OFFICIAL.head.rotation.z = 0.08 * lean;
      PLAYER.place(cam, FRONT, PI + 0.35, 'offer', [[0, 'kind'], [T.handicap1, 'smug']], t, { k2cam: 0.45, k: up, still: true, hl: [-0.3, 0.86, 0.06] }); playerBag(PLAYER);
      if (up > 0.02) inHand(PLAYER, 'r', HCARD, { off: V(0, 0.07, 0), s: 1.25 }).lookAt(cam.position); },
    S_('links', { focusOn: PLAYER, dofType: 'ms', ...links({ crowd: 0.5 }) }));
  fx(T.handicap1 + 0.05, 'sparkle', () => PLAYER.handWorld('r', V(0, 0, 0)).add(V(0, 0.2, 0)), 0.4); }
// A1c ('It' - beat 2): the official nods and waves him through toward the tee; behind them on the tee a pro (P1) hits a clean drive that
// flies off with a trail on 'actually'; the crowd claps. Wide, trucking right toward the tee.
const PRO = golferAt(LW(0, 0, 0), RY0), proHit = T.actually1 - 0.05, PROBALL = LW(0, 0.05 + LK.BALL_R, 0), proDir = V(1, 0, 0.12).normalize();
const proFly = (t) => flight(t, proHit, PROBALL, proDir, { v: 44, up: 16, n: 1 }).p.addScaledVector(V(0, 1, 0), 0);
{ const t0 = B1[2], t1 = B1[3], tWave = T.It1 + 0.15;
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: LW(lerp(-13.2, -12.6, k), lerp(1.45, 1.6, k), lerp(-3.4, -3.0, k)), l: LW(lerp(-7.2, -6.6, k), lerp(1.2, 1.3, k), lerp(-2.45, -2.25, k)), fov: 44, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); const wave = ease(tWave, tWave + 0.3, t);
      official(t, 'idle', [[0, 'neutral'], [tWave, 'kind']], { ry: -0.7, k2cam: 0.45, still: true, hl: [-0.11, 1.04, 0.3], hr: [lerp(0.11, 0.48, wave), lerp(1.04, 1.38 + 0.05 * Math.sin(t * 8) * wave, wave), lerp(0.3, 0.42, wave)] });
      if (wave <= 0) OFFICIAL.head.rotation.x = Math.max(0, Math.sin(t * 7)) * 0.14;
      PLAYER.walkTo(cam, FRONT, LW(LM.front.x + 3.2, 0, LM.front.z + 0.6), t, T.proves1, t1 + 0.8, PI / 2 - 0.25, 'idle', 'happy', t, { k2cam: 0.35, step: 0.55, hl: [-0.3, 0.86, 0.06], ry0: PI }); playerBag(PLAYER);
      swing(P1, CLUB[2], PRO, RY0, t, proHit, { expr: [[0, 'focus'], [proHit + 0.3, 'smug']], back: 0.7 }); teeAt(TEE[1], LW(0, 0, 0));
      const q = flight(t, proHit, PROBALL, proDir, { v: 44, up: 16, n: 1 }); if (t < proHit + 1.6) ballOn(BALL[1], q, proDir); trailOf(TRAIL[1], (tt) => flight(tt, proHit, PROBALL, proDir, { v: 44, up: 16, n: 1 }).p, t, proHit); },
    S_('links', { focusOn: OFFICIAL, dofType: 'ws', ...links({ crowd: 0.8, mood: (t) => t > proHit + 0.25 ? 'clap' : 'idle' }) }));
  fx(proHit + 0.01, 'impact', () => PROBALL.clone().add(V(0, 0.05, 0)), 0.3); }

// ================= BEAT 2 (1976): "In nineteen seventy-six, Maurice Flitcroft drove a crane at a shipyard in the north of England."
const slew2 = (t) => -0.55 + 0.42 * ease(T.b2 - 0.5, T.b3 + 0.3, t) + 0.05 * Math.sin(t * 0.7);   // one long slew across beat 2, pure
const drop2 = (t) => 8 + 6 * ease(T.shipyard2 - 0.3, T.b3 + 0.2, t);
const yard2 = { slew: slew2, drop: drop2, sway: (t) => 0.07 * Math.sin(t * 1.5), lever0: (t) => 0.3 * Math.sin(t * 2.2), lever1: (t) => -0.25 * Math.sin(t * 1.7 + 1) };
const worker = (c, i, t, o = {}) => { const m = YM.worker[i], p = YW(m.x, 0, m.z); c.place(cam, p, o.ry ?? facing(p, 0.2), o.pose || 'idle', o.expr || 'neutral', t, { k2cam: 0.5, ...o }); };
// A2a (beat 2 - 'Maurice'): wide over the quay: the crane slews a steel plate toward the ship, gulls wheel, two workers walk the quay.
// Crane up and truck left.
{ const t0 = B2[0], t1 = B2[1];
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: YW(lerp(36, 31, k), lerp(5, 8, k), lerp(-26, -22, k)), l: YW(lerp(-2, -4, k), lerp(12, 14, k), lerp(4, 6, k)), fov: 46, dof: 0, far: true }; }, 'ws'),
    (u, t) => { reset(); YU.crane({ slew: slew2(t), drop: drop2(t), sway: yard2.sway(t), load: 1 });
      WORKERS[0].walkTo(cam, YW(14, 0, -2.5), YW(2, 0, -2.2), t, t0 - 0.5, t1 + 2.5, -PI / 2, 'idle', 'neutral', t, { k2cam: 0.3, step: 0.6 });
      WORKERS[1].walkTo(cam, YW(18, 0, -5.2), YW(7, 0, -4.4), t, t0 - 0.3, t1 + 2.5, -PI / 2, 'idle', 'neutral', t, { k2cam: 0.3, step: 0.6 }); worker(WORKERS[2], 2, t, { pose: 'point', ry: PI * 0.8 }); },
    S_('yard', { dofType: 'ws', xf: true, yard: yard2 })); }
// A2b ('Maurice' - 'shipyard'): at the cab window: Maurice works the levers, then waves down on 'crane'. The camera rides the slewing cab.
{ const t0 = B2[1], t1 = B2[2], tWv = T.crane2 - 0.15;
  shot(t0, 'sea', raw(t0, (t) => cabCam(t, slew2(t), [0.1, 1.5, 0.45], [1.0, 1.1, 3.3], -0.4, 0.18, { ta: t0, tb: t1, fov: 40 }), 'ms'),
    (u, t) => { reset(); const wv_ = ease(tWv, tWv + 0.25, t); inCab(MAURICE, t, { slew: slew2(t), wave: wv_, lever0: yard2.lever0(t), lever1: yard2.lever1(t), drop: drop2(t), sway: yard2.sway(t), expr: [[0, 'focus'], [tWv, 'grin']] }); },
    S_('yard', { focusOn: MAURICE, dofType: 'ms', yard: yard2 })); }
// A2c ('shipyard' - beat 3): low on the quay looking up past two workers at the crane: the plate comes down toward the ship, gulls, the
// terraced streets on the hill behind (the north of England). Low push and tilt up.
{ const t0 = B2[2], t1 = B2[3];
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: YW(lerp(-20.5, -18.8, k), lerp(0.9, 0.7, k), lerp(-14.6, -13.0, k)), l: YW(lerp(0, 0.5, k), lerp(5.8, 6.4, k), lerp(-6.5, -5.5, k)), fov: 46, dof: 0, far: true }; }, 'ws'),
    (u, t) => { reset(); YU.crane({ slew: slew2(t), drop: drop2(t), sway: yard2.sway(t), load: 1 });
      const w0 = YW(-16.05, 0, -13.25), w1 = YW(-15.65, 0, -11.25), up = ease(T.north2 - 0.2, T.north2 + 0.1, t);
      WORKERS[0].place(cam, w0, facing(w0, 0.5), 'idle', [[0, 'focus'], [T.north2, 'happy']], t, { k2cam: 0.5, still: up > 0, hr: [lerp(0.25, 0.52, up), lerp(0.74, 2.0, up), lerp(0.05, 0.22, up)] });
      WORKERS[1].place(cam, w1, facing(w1, -0.6), 'wave', 'happy', t, { k2cam: 0.5 }); },
    S_('yard', { dofType: 'ws', yard: yard2 })); }

// ================= BEAT 3: "He'd taught himself golf from a book, practising on the beach and in the local park."
const BRY = -PI / 2, BSPOT = BW(BM.spot.x, BM.spot.y, BM.spot.z), BBALL = ballSpot(BSPOT, BRY).setY(BM.spot.y + LK.BALL_R), BDIR = V(0, 0, 1);
// A3a (beat 3 - 'practising'): on the beach Maurice reads the golf book held open in both hands, nods, copies the grip with his head;
// a page turns on 'book'; the club lies on the pebbles at his feet. Arc round, pushing in.
{ const t0 = B3[0], t1 = B3[1], BKP = BW(BM.book.x, BM.book.y, BM.book.z), L0 = [BM.book.x, BM.book.y + 1.35, BM.book.z];
  shot(t0, 'sea', raw(t0, (t) => arcC(BW, t, t0, t1, L0, [L0[0] - 1.4, L0[1] + 0.35, L0[2] - 2.4], 0.5, 0.28, { fov: 40, rise: 0.15 }), 'ms'),
    (u, t) => { reset(); const nod = Math.sin(t * 3.1) * 0.05;
      MAURICE.place(cam, BKP, facing(BKP, 0.2), 'idle', [[0, 'focus'], [T.book3 + 0.1, 'happy']], t, { k2cam: 0.6, still: true, hl: [-0.19, 1.16 + nod * 0.3, 0.36], hr: [0.19, 1.16 + nod * 0.3, 0.36] }); MAURICE.head.rotation.x = 0.16 + nod;
      const m = midHands(MAURICE), ry = MAURICE.root.rotation.y; BOOK.visible = true; BOOK.position.copy(m).add(locDir([0, 0, 1], ry).multiplyScalar(0.02)); BOOK.rotation.set(0, 0, 0); BOOK.rotation.y = ry; BOOK.rotateX(-1.2); BOOK.updateMatrixWorld(true);
      BOOK.userData.open(1); BOOK.userData.flip(lin(T.book3 - 0.2, T.book3 + 0.35, t));
      const cl = BKP.clone().add(locDir([0.5, 0, 0.45], ry)).setY(BM.book.y + 0.03); LK.holdClub(CLUB[0], cl, locDir([0.8, 0, -0.5], ry), V(0, 1, 0)); },
    S_('beach', { focusOn: MAURICE, dofType: 'ms', xf: true })); }
// A3b ('practising' - 'and'): front three-quarter on the beach: he swings, sand sprays, the ball skips out over the waves and splashes.
const bHit = Math.max(B3[1] + 0.55, T.beach3 - 0.35), bFly = (t) => flight(t, bHit, BBALL, BDIR, { v: 12, up: 3.6, y: -0.6, n: 3, e: 0.4, f: 0.6 });
{ const t0 = B3[1], t1 = B3[2], C0 = BW(BM.spot.x - 0.25, BM.spot.y + 1.05, BM.spot.z + 0.25), landP = bFly(bHit + 5).p;
  shot(t0, 'sea', raw(t0, (t) => { const k = lin(t0, t1, t), l = C0.clone().add(V(0, 0.05 * k, 0.1 * k));
      return { p: BW(lerp(-3.2, -2.7, k), BM.spot.y + lerp(1.4, 1.75, k), BM.spot.z + lerp(-1.8, -1.6, k)), l, fov: 44 }; }, 'ms'),
    (u, t) => { reset(); swing(MAURICE, CLUB[0], BSPOT, BRY, t, bHit, { expr: [[0, 'focus'], [bHit + 0.3, 'grin']], back: 0.7, k2: 0 });
      const q = bFly(t); if (t - bHit < 2.4) ballOn(BALL[0], q, BDIR); trailOf(TRAIL[0], (tt) => bFly(tt).p, t, bHit); },
    S_('beach', { focusOn: MAURICE, dofType: 'ms' }));
  fx(bHit + 0.01, 'dust', () => BBALL.clone(), 0.5); fx(bHit + 0.01, 'impact', () => BBALL.clone().add(V(0, 0.06, 0)), 0.3);
  for (const tl of bFly(bHit + 5).land.slice(0, 3)) fx(tl, 'splash', () => bFly(tl + 0.001).p.setY(-0.6), 0.9); }
// A3c ('and' - beat 4 + 0.17): the park: his iron tears up a divot that sails past a dog walker on the path on 'park'; she ducks, the
// dog jumps back. Wide, trucking.
const PRY = 0, PSPOT = PW(PM.spot.x, 0, PM.spot.z), PBALL = ballSpot(PSPOT, PRY), pHit = T.local3 - 0.05;
const WALK0 = PW(PM.walk1.x, 0, PM.walk1.z), WALK1 = PW(PM.walk0.x, 0, PM.walk0.z), WU0 = T.b3 + 0.1, WU1 = T.b3 + 9.1, walkP = (t) => WALK0.clone().lerp(WALK1, ease(WU0, WU1, t));
const divotTo = (t) => walkP(T.park3 + 0.15).add(V(-0.6, 0, 1.0));
const divotAt = (t) => { const k = clamp((t - pHit) / (T.park3 + 0.15 - pHit)), a = PBALL.clone().setY(0.03), b = divotTo(t).setY(0.03); return { p: a.lerp(b, k).add(V(0, 2.1 * Math.sin(PI * k), 0)), k }; };
{ const t0 = B3[2], t1 = B3[3];
  shot(t0, 'day', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: PW(lerp(2.5, 4.5, k), lerp(1.5, 1.7, k), lerp(10.5, 9.6, k)), l: PW(lerp(2.7, 3.5, k), 1.0, lerp(2.8, 2.7, k)), fov: 46, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); swing(MAURICE, IRON, PSPOT, PRY, t, pHit, { expr: [[0, 'focus'], [pHit + 0.4, 'surprised']], back: 0.6, top: 3.1 });
      const d = divotAt(t); DIVOT.visible = true; DIVOT.position.copy(d.k > 0 ? d.p : PBALL.clone().setY(0.0)); DIVOT.rotation.set(d.k * 9, d.k * 4, d.k * 6); if (d.k <= 0) DIVOT.visible = false; DIVOT.updateMatrixWorld(true);
      if (t < pHit) ballOn(BALL[0], { p: PBALL, rot: 0 }); else ballOn(BALL[0], dribble(t, pHit, PBALL, V(1, 0, 0), { D: 0.9, Tr: 0.8 }), V(1, 0, 0));
      const duck = ease(T.park3 - 0.2, T.park3 + 0.05, t) * (1 - ease(T.park3 + 0.35, T.park3 + 0.7, t));
      WALKER.walkTo(cam, WALK0, WALK1, t, WU0, WU1, -PI / 2, 'idle', [[0, 'neutral'], [T.park3 - 0.15, 'shock']], t, { k2cam: 0.5, step: 0.5 }); WALKER.body.rotation.x = 0.18 * duck; WALKER.head.rotation.x = 0.25 * duck;
      const dp = walkP(t).add(V(-0.7, 0, 0.9)), jump = Math.max(0, Math.sin(clamp((t - T.park3 + 0.05) / 0.4) * PI)); DOG.root.visible = true; DOG.root.position.copy(dp).add(V(0.25 * jump, 0.25 * jump, 0)); DOG.root.rotation.set(0, -PI / 2 + 0.6 * ease(T.park3 - 0.1, T.park3 + 0.2, t), 0);
      DOG.pose(jump > 0 ? 'look' : 'trot', t, { turn: 0.6 }); DOG.face(t > T.park3 - 0.05 ? 'shock' : 'happy', t); DOG.face2cam(cam); DOG.root.updateMatrixWorld(true); },
    S_('park', { focusOn: MAURICE, dofType: 'ws', xf: true }));
  fx(pHit + 0.01, 'dust', () => PBALL.clone(), 0.55); fx(T.park3 + 0.16, 'dust', () => divotTo(0).setY(0.05), 0.5); }

// ================= BEAT 4: "He had no handicap at all. But he sent off his entry form anyway, and it was accepted."
const PBX = PM.postbox, SLOT = PW(PM.slot.x, PM.slot.y, PM.slot.z);
// A4a (beat 4 + 0.17 - 'But'): on the pavement by the pillar box, envelope in hand, Maurice turns his empty pockets out and shrugs with a
// grin on 'no handicap'. Arc round, pushing in.
{ const t0 = B4[0], t1 = B4[1], MP = PW(PBX.x + 1.2, 0.15, PBX.z + 0.45), L0 = [PBX.x + 1.0, 1.3, PBX.z + 0.4], tSh = T.handicap4 - 0.05;
  shot(t0, 'day', raw(t0, (t) => arcC(PW, t, t0, t1, L0, [L0[0] + 2.6, 1.55, L0[2] + 2.3], 0.3, 0.14, { fov: 42 }), 'ms'),
    (u, t) => { reset(); const sh = ease(tSh, tSh + 0.25, t);
      MAURICE.place(cam, MP, facing(MP, -0.15), 'idle', [[0, 'neutral'], [tSh, 'grin']], t, { k2cam: 0.6, still: true, hl: [lerp(-0.24, -0.5, sh), lerp(0.98, 1.3, sh), lerp(0.2, 0.2, sh)], hr: [lerp(0.25, 0.5, sh), lerp(0.9, 1.3, sh), lerp(0.12, 0.2, sh)] }); MAURICE.head.rotation.z = 0.12 * sh;
      POCKETS.visible = sh > 0; if (sh > 0) { MAURICE.root.updateMatrixWorld(true); POCKETS.position.copy(MAURICE.root.position); POCKETS.quaternion.copy(MAURICE.root.quaternion); POCKETS.userData.out(sh); POCKETS.updateMatrixWorld(true); }
      inHand(MAURICE, 'l', ENVELOPE, { rot: [0, 0, 0.3], off: V(0, 0.03, 0) }); },
    S_('park', { focusOn: MAURICE, dofType: 'ms', xf: true }));
  fx(tSh + 0.2, 'sparkle', () => PW(PBX.x + 1.2, 1.0, PBX.z + 0.6), 0.4); }
// A4b ('But' - 'anyway'): by the box from the road side: he lifts the envelope to the slot and posts it on 'sent', pats the box, beams.
{ const t0 = B4[1], t1 = B4[2], MP = PW(PBX.x + 0.45, 0.15, PBX.z + 0.68), tIn = T.sent4 + 0.05, L0 = [PBX.x + 0.35, 1.35, PBX.z + 0.45];
  shot(t0, 'day', raw(t0, (t) => arcC(PW, t, t0, t1, L0, [PBX.x - 2.1, 1.6, PBX.z + 1.2], -0.5, 0.26, { fov: 40 }), 'ms'),
    (u, t) => { reset(); const ry = Math.atan2(SLOT.x - MP.x, SLOT.z - MP.z), reach = ease(t0 + 0.05, tIn - 0.05, t), push = ease(tIn, tIn + 0.22, t), pat = t > tIn + 0.45 ? ease(tIn + 0.45, tIn + 0.65, t) : 0;
      const slotL = toLocal(MP, ry, SLOT), hr0 = [0.22, 1.05, 0.25], hr = pat > 0 ? [lerp(slotL[0], slotL[0] + 0.05, pat), lerp(slotL[1], slotL[1] + 0.25 + 0.04 * Math.sin(t * 14), pat), lerp(slotL[2] - 0.05, slotL[2] - 0.12, pat)] : [lerp(hr0[0], slotL[0], reach), lerp(hr0[1], slotL[1], reach), lerp(hr0[2], slotL[2] - 0.06, reach) + 0.04 * push];
      MAURICE.place(cam, MP, ry, 'idle', [[0, 'focus'], [tIn + 0.2, 'happy']], t, { k2cam: 0.35, still: true, hr, hl: [-0.25, 0.95, 0.05] });
      if (push < 0.85) { const h = MAURICE.handWorld('r', V(0, 0, 0)), into = SLOT.clone().add(V(0, 0, -0.18)); ENVELOPE.visible = true; ENVELOPE.position.copy(push > 0 ? SLOT.clone().lerp(into, push) : h); ENVELOPE.quaternion.setFromEuler(SE.set(0, ry, 0)); ENVELOPE.rotateY(PI / 2); ENVELOPE.rotateX(0); ENVELOPE.updateMatrixWorld(true); } },
    S_('park', { focusOn: MAURICE, dofType: 'ms' }));
  fx(tIn + 0.2, 'impact', () => SLOT.clone().add(V(0, 0.05, 0.1)), 0.3); }
// A4c ('anyway' - beat 5): the official's office: he reads the form on his desk, shrugs on 'and', then brings the rubber stamp down on it
// on 'accepted': a red ACCEPTED. Push in, arcing.
const OFP = OW(OM.official.x, 0, OM.official.z), FORMP = OW(OM.form.x, OM.form.y, OM.form.z), STP = OW(OM.stamp.x, OM.stamp.y, OM.stamp.z);
{ const t0 = B4[2], t1 = B4[3], tSh = T.and4 - 0.05, tSt = T.accepted4, L0 = [OM.official.x + 0.05, 1.3, OM.official.z + 0.35];
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0, t1, L0, [L0[0] + 0.7, 1.55, L0[2] + 2.9], 0.32, 0.16, { fov: 40 }), 'ms'),
    (u, t) => { reset(); const sh = Math.sin(clamp((t - tSh) / 0.42) * PI), grab = ease(tSh + 0.38, tSh + 0.58, t), up = ease(tSt - 0.32, tSt - 0.12, t), dn = ease(tSt - 0.1, tSt, t), lift = ease(tSt + 0.25, tSt + 0.5, t);
      const fL = toLocal(OFP, 0, FORMP), sL = toLocal(OFP, 0, STP), sy = 0.2 + 0.3 * up * (1 - dn) + 0.05 * lift;   // stamp hand above the form (its handle top is ~0.25 above the face)
      const hrStamp = grab > 0 ? [lerp(sL[0], fL[0], up), lerp(sL[1] + 0.22, fL[1] + sy, up), lerp(sL[2], fL[2], up)] : [0.2, 0.92, 0.42];
      OFFICIAL.place(cam, OFP, 0, sh > 0.05 ? 'shrug' : 'idle', [[0, 'focus'], [tSh, 'bored'], [tSt, 'smug']], t, { k2cam: 0.4, still: true, ...(sh > 0.05 ? {} : { hr: hrStamp, hl: [fL[0] - 0.12, fL[1] + 0.06, fL[2] - 0.02] }) });
      FORM.visible = true; FORM.position.copy(FORMP).add(V(0, 0.002, 0)); FORM.rotation.set(-PI / 2, 0, 0.08); FORM.updateMatrixWorld(true); FORM.userData.stamp(t < tSt ? 0 : ease(tSt, tSt + 0.12, t));
      STAMP.visible = true; if (grab > 0 && sh <= 0.05) { const h = OFFICIAL.handWorld('r', V(0, 0, 0)); STAMP.position.copy(h).add(V(0, -0.22, 0)); } else STAMP.position.copy(STP); STAMP.rotation.set(0, 0, 0); STAMP.updateMatrixWorld(true); },
    S_('office', { focusOn: OFFICIAL, dofType: 'ms', xf: true }));
  fx(tSt + 0.01, 'impact', () => FORMP.clone().add(V(0, 0.05, 0)), 0.45); }

// ================= BEAT 5: "On the day, his first shot dribbled a few yards. His playing partners couldn't believe it." partner: "This isn't a circus!"
const mHit = T.dribbled5 - 0.02;
const partners = (t, o = {}) => { const ex = o.expr || [[0, 'neutral'], [mHit + 0.25, 'shock']], dr = o.droop ?? ((tt) => ease(T.couldn5 - 0.15, T.couldn5 + 0.25, tt));
  if (o.p0 !== false) { if (o.shout) shout(t); else restClub(P0, CLUB[1], PART[0], facing(PART[0], -0.25), t, ex, { droop: dr(t) }); }
  const cov = t > T.believe5 - 0.1; if (cov && o.cover !== false) { P1.place(cam, PART[1], facing(PART[1], -0.35), 'cover', [[0, 'shock']], t, { k2cam: 0.35 }); const c = LW(LM.partner[1].x + 0.35, 0.02, LM.partner[1].z + 0.4); LK.holdClub(CLUB[2], c.clone().add(V(0, 0.95, -0.2)), V(-0.05, -1, 0.21).normalize(), V(1, 0, 0)); }
  else restClub(P1, CLUB[2], PART[1], facing(PART[1], -0.35), t, ex, { droop: dr(t) * 0.6 }); };
// the shout: P0 swings round to Maurice and points, wagging, mouth from mouth.json ('partner')
const shout = (t) => { const p = PART[0], k = ease(T.This5 - 0.25, T.This5, t), ry = facing(p, -0.25) - 0.5 * k;
  P0.place(cam, p, ry, k > 0.5 ? 'wag' : 'idle', [[0, 'shock'], [T.This5 - 0.1, 'angry']], t, { k2cam: 0.45 }); const h = P0.handWorld('l', V(0, 0, 0)); LK.holdClub(CLUB[1], h.clone().add(V(0, -0.02, 0)), V(0.25, -1, 0.15).normalize(), V(1, 0, 0)); };
// A5a (beat 5 - 'dribbled'): the first tee in qualifying, wide from the side: the partners watch, Maurice waggles, swings on 'first shot'.
{ const t0 = B5[0], t1 = B5[1], L0 = [1.4, 1.1, -1.3];
  shot(t0, 'sea', raw(t0, (t) => arcC(LW, t, t0, t1, L0, [-2.3, 1.6, 4.1], -0.14, 0.12, { fov: 44, dof: 0, dl: [0.15, 0, 0] }), 'ws'),
    (u, t) => { reset(); maurTee(t, mHit, { back: 0.85, expr: [[0, 'focus'], [mHit + 0.15, 'surprised']] }); partners(t, { droop: () => 0 }); },
    S_('links', { focusOn: MAURICE, dofType: 'ws', xf: true, ...links({ crowd: 0.7, mood: 'idle', board: { rows: boardRows() } }) }));
  fx(mHit + 0.01, 'impact', () => BALL0.clone().add(V(0, 0.05, 0.05)), 0.35); }
// A5b ('dribbled' - 'His'): low beside the ball, tracking it as it dribbles a few yards and stops; Maurice's finish behind, out of focus.
{ const t0 = B5[1], t1 = B5[2], bx = (t) => dribble(t, mHit, BALL0, TGT, { D: 2.7, Tr: 1.6, y0: LK.BALL_R }).p;
  shot(t0, 'sea', raw(t0, (t) => { const b = bx(t), k = lin(t0, t1, t); return { p: V(b.x + lerp(0.9, 1.25, k), LINKS.position.y + 0.28, b.z + 1.05), l: V(b.x - 0.55, 0.12, b.z - 0.25), fov: 42 }; }, 'cu'),
    (u, t) => { reset(); maurTee(t, mHit, { back: 0.85, expr: [[0, 'surprised'], [mHit + 0.9, 'worried']] }); },
    S_('links', { focusOn: null, dofType: 'cu', ...links({ crowd: 0.8, mood: (t) => t > mHit + 0.6 ? 'laugh' : 'idle' }) })); }
// A5c ('His' - 'This'): the two playing partners: jaws drop, P0's club droops on "couldn't", P1 claps his hands over his mouth on
// 'believe'; Maurice small behind them. Arc round, pushing in.
{ const t0 = B5[2], t1 = B5[3], C = PART[0].clone().lerp(PART[1], 0.5), L0 = [C.x - LINKS.position.x, 1.35, C.z - LINKS.position.z];
  shot(t0, 'sea', raw(t0, (t) => arcC(LW, t, t0, t1, L0, [L0[0] + 0.6, 1.55, L0[2] + 4.1], 0.65, 0.34, { fov: 40, dl: [0.2, 0, 0] }), 'ms'),
    (u, t) => { reset(); partners(t, { expr: [[0, 'surprised'], [T.couldn5 - 0.1, 'shock']] }); maurTee(t, mHit, { expr: [[0, 'worried']] }); },
    S_('links', { focusOn: P0, dofType: 'ms', ...links({ crowd: 0.8, mood: 'shake' }) })); }
// A5d ('This' - beat 6): close on the partner in the cap: he rounds on Maurice, pointing and wagging: "This isn't a circus!" The crowd laughs.
{ const t0 = B5[3], t1 = B5[4], L0 = [LM.partner[0].x + 0.05, 1.55, LM.partner[0].z];
  shot(t0, 'sea', raw(t0, (t) => arcC(LW, t, t0, t1, L0, [L0[0] - 0.9, 1.7, L0[2] + 2.6], -0.55, 0.3, { fov: 40, dl: [0, 0.04, 0] }), 'ms'),
    (u, t) => { reset(); partners(t, { shout: true, cover: true }); },
    S_('links', { focusOn: P0, dofType: 'ms', ...links({ crowd: 0.85, mood: (t) => t > T.circus5 ? 'laugh' : 'shake' }) })); }
}
