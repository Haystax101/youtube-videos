// Ep 057 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t.
// Cast: flat stick figures (makeSticky, rich faces; World of How is stick figures only, george 1 Jan 2027). flatcast.js keeps every old
// place / walkTo call: hand targets stay in the frame they were keyed in (c.toW3), the page settles the hands after each act.
// [0] A1 hook (0 - 'for'): the exhausted tall server mid-serve on the worn baseline, ball rising, 59-59 board behind;
//     A1b ('for', time-lapse) high over the court, light stepping day / dusk / night / day, shadows sweeping, the board's games
//     rolling; A1c ('These') a truck along the two players slumped on their chairs either side of the umpire's chair; A1d ('rules')
//     the board flipping 60-59, 60-60, 61-60, 61-61 while the ball flies under it.
// [1] A2a the high TV angle rally, the tally graphic filling games 1-5 v 1-4; A2b ('six') the tall player's fist pump, 6-4 tick,
//     'but' 6-5 NOT YET; A2c ('to') the other man serving, 'two' 7-5 tick + WIN BY 2.
// [2] A3a tracking the tall player along the baseline, 6-6; A3b ('tie') the umpire calls it, TIE BREAK badge, 7-6 tick on
//     'settles'; A3c ('But') a crane over the court; A3d ('final') FINAL SET 6-6, TIE BREAK crossed out on 'no'; A3e ('You')
//     tracking the other man's backhand: they just keep going.
// [3] (2010, golden) A4a the tall player walks in through the gate; A4b the other man follows; A4c a crane over the near-empty
//     court, ball kids running to their spots; A4d two fans in the stand, one yawning.
// [4] (gloom) A5a a rally in the dusk; A5b the umpire squints, the ball whips past unseen; A5c (night) groundstaff pull the covers.
// [5] (DAY 2, flight) A6 high TV angle bright rally, a blur flight down to the board: 10-10 on 'Ten'; A6b long lens past the
//     tall player to the board: 20-20 on 'Twenty', 30-30 on 'Thirty'.
// [6] (47-47, flight) A7 the board rolls to 47-47, glitches on 'freezes', the camera flies over it to the technician behind,
//     the monitors scramble and go black on 'never'; he scratches his head, then shrugs.
// Registered for shots_b.js on X.P057: { WB, G (set), names, TALL, P2, UMP, KIDS, FANS, TECH, GROUND, cast, props { RK1, RK2,
//   BALL, TRAIL, TALLY, BOTTLE }, helpers { props0, cf, raw, S_, CW, L, player, crew, rally, serveStage, kidsAt }, hook { cam(tl),
//   act(tl), shot(t0, T1) }, T }
import * as WB from '../../prototypes/ricks-look/wimbledon2010.js';
import { flatify } from '../../prototypes/ricks-look/flatcast.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, FLY } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P057 = X.P057 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };

// ---------------- set ----------------
const G = X.SETS.a_court || X.addSet('a_court', WB.grassCourt(THREE)); G.userData.cam = cam;
const CW = (x, y, z) => wp(G, V(x, y, z)), GM = G.userData.marks, C = WB.COURT;
Object.assign(X.P057, { WB, G, names: { court: 'a_court' } });

// ---------------- cast ----------------
// flat cast: invented, generic people (no likenesses). Players in tennis whites; sc = root scale (the tall one towers)
const WHITES = (seed, o) => ({ seed, hat: 'none', brows: 'thick', costume: { base: '#f7f7f2', collar: '#f7f7f2', trim: o.trim, seed }, sleeve: '#f7f7f2', legC: '#f2f2ec', shoe: '#f7f7f2', ...o.rest });
const FLATSPEC = {
  tall: () => WHITES(571, { trim: '#2a3a6a', rest: { hair: '#4a2e1a', hairStyle: 'side', stubble: true, wide: 0.98, sc: 1.1 } }),
  player2: () => WHITES(572, { trim: '#c8302e', rest: { hair: '#1e1410', hairStyle: 'side', browC: '#1e1410', wide: 1.02 } }),
  umpire: () => ({ seed: 573, hat: 'none', hair: '#8a8680', hairStyle: 'side', brows: 'bushy', browC: '#6a6660', glasses: true, wide: 1.08, costume: { base: '#f4f2ea', coat: '#2a2f5a', lapels: '#1e2246', neckerchief: '#5a2a78', buttons: '#d8c07a', seed: 573 }, sleeve: '#2a2f5a', legC: '#d8d2c0', shoe: '#1a1416' }),
  ballKid: (i) => ({ seed: 580 + i, hat: 'none', hair: i ? '#a8582a' : '#2a1a12', hairStyle: i ? 'bun' : 'bowl', brows: 'thick', wide: 0.92, costume: { base: '#3f2c78', collar: '#2f8a4a', seed: 580 + i }, sleeve: '#3f2c78', legC: '#2f8a4a', shoe: '#f4f4ee', sc: 0.8 }),
  fan: (i) => [
    { seed: 590, hat: 'straw', hatC: '#efe0b0', hair: '#c89858', hairStyle: 'bob', brows: 'thick', wide: 0.94, costume: { base: '#e86a8a', seed: 590 }, sleeve: '#e86a8a', legC: '#f2eee2', shoe: '#2a1e1a' },
    { seed: 591, hat: 'straw', hatC: '#e8d8a8', hair: '#3a2416', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.04, costume: { base: '#7ab8e8', collar: '#ffffff', seed: 591 }, sleeve: '#7ab8e8', legC: '#d8cfb8', shoe: '#2a1e1a' },
    { seed: 592, hat: 'none', hair: '#2a1a12', hairStyle: 'bun', brows: 'thick', glasses: true, wide: 0.94, costume: { base: '#9ad08a', seed: 592 }, sleeve: '#9ad08a', legC: '#3a4458', shoe: '#eeeee8' },
    { seed: 593, hat: 'straw', hatC: '#f6eed0', hair: '#8a8a88', hairStyle: 'side', brows: 'bushy', browC: '#7a7470', tache: true, tacheC: '#8a8680', wide: 1.08, costume: { base: '#f6d24a', collar: '#ffffff', seed: 593 }, sleeve: '#f6d24a', legC: '#4a4e58', shoe: '#2a1e1a' }][i % 4],
  tech: () => ({ seed: 598, hat: 'none', hair: '#5a3620', hairStyle: 'side', brows: 'bushy', browC: '#3a2414', beard: '#5a3620', wide: 1.08, costume: { base: '#c8302e', vstripes: '#7a1a1a', stripes: '#7a1a1a', stripeN: 7, seed: 598 }, sleeve: '#c8302e', legC: '#3c5478', shoe: '#2a1e16' }),
  ground: (i) => ({ seed: 600 + i, hat: i ? 'flatcap' : 'none', hatC: '#2f4a38', hair: i ? '#8a8680' : '#3a2416', hairStyle: 'side', brows: 'thick', stubble: !i, wide: 1.06, costume: { base: '#2f6a48', apron: i ? '#1f4a30' : undefined, belt: '#1a1a1e', buckle: '#c8b070', seed: 600 + i }, sleeve: '#2f6a48', legC: '#2a2a30', shoe: '#2a1e16' }),
  official: () => ({ seed: 5701, hat: 'none', hair: '#c8c4bc', hairStyle: 'side', brows: 'bushy', browC: '#9a968e', wide: 1.1, costume: { base: '#f4f2ea', coat: '#2f5a3e', lapels: '#1f4a30', neckerchief: '#5a2a78', buttons: '#d8c07a', seed: 5701 }, sleeve: '#2f5a3e', legC: '#8a8a90', shoe: '#1a1416' }),
  dad: () => ({ seed: 5702, hat: 'none', hair: '#3a2416', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.06, costume: { base: '#4a6a9a', collar: '#f4f2ea', seed: 5702 }, sleeve: '#4a6a9a', legC: '#3a3a44', shoe: '#2a1e1a' }),
  mum: () => ({ seed: 5703, hat: 'none', hair: '#8a4a2a', hairStyle: 'bob', brows: 'thick', wide: 0.94, costume: { base: '#c8507a', seed: 5703 }, sleeve: '#c8507a', legC: '#2a2a34', shoe: '#2a1e1a' }),
  kid: () => ({ seed: 5704, hat: 'none', hair: '#2a1a12', hairStyle: 'bowl', brows: 'thick', wide: 0.92, costume: { base: '#f2c230', stripes: '#3a7ad8', seed: 5704 }, sleeve: '#f2c230', legC: '#3a4458', shoe: '#eeeee8', sc: 0.78 }) };
const flat = (role, i = 0) => { const { sc = 1, ...sp } = FLATSPEC[role](i); const c = flatify(THREE, X.makeSticky(THREE, { bean: true, rich: X.RICH, ...sp }), { cam });
  c.root.scale.setScalar(sc); c.role = role; c.qaName = role + (i ? i : ''); return X.addCast(c); };
X.P057.flat = flat;
const mkp = (role, o = {}) => flat(role, o.i || 0);
const TALL = mkp('tall'), P2 = mkp('player2'), UMP = mkp('umpire'), KIDS = [0, 1].map(i => mkp('ballKid', { i })), FANS = [mkp('fan', { i: 0 }), mkp('fan', { i: 2 })], TECH = mkp('tech'), GROUND = [0, 1].map(i => mkp('ground', { i }));
const ALL = [TALL, P2, UMP, ...KIDS, ...FANS, TECH, ...GROUND];
Object.assign(X.P057, { TALL, P2, UMP, KIDS, FANS, TECH, GROUND, cast: ALL });

// ---------------- props ----------------
const RK1 = X.addProp(WB.racket(THREE, { frame: '#f2f2f2', accent: '#d8261c' })), RK2 = X.addProp(WB.racket(THREE, { frame: '#1e1e24', accent: '#ffd23a' }));
const BALL = X.addProp(WB.tennisBall(THREE)), TRAIL = X.addProp(WB.ballTrail(THREE)), TALLY = X.addProp(WB.gamesTally(THREE)), BOTTLE = X.addProp(WB.bottle(THREE));
Object.assign(X.P057, { props: { RK1, RK2, BALL, TRAIL, TALLY, BOTTLE } });

// ---------------- helpers ----------------
const props0 = (t) => { G.userData.cover(0); if (t !== undefined) board(...boardAt(t)); for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); } };
// linear 0..1 between a and b: constant-speed camera moves (no slow ends that read as still)
const lin = (a, b, t) => clamp((t - a) / (b - a));
const cf = (t0, fn, type = 'ms') => { const f = (sec) => { const b = fn(t0 + sec); const r = X.frame(b.tg, b.w, b.yaw, b.elev ?? 4, b.fov ?? 40); if (b.dof !== undefined) r.dof = b.dof; return r; }; f.sec = true; f.type = type; return f; };
const raw = (t0, fn, type = 'ws') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };   // fn(t) -> { p, l, fov, dof? }
const S_ = (o = {}) => ({ place: 'a_court', noFit: true, ...o });
const L = (c, v) => c.toW3(v);   // a point in the frame the hands are keyed in (flatcast.js)
const dirW = (c, v) => c.dirW3(v);
const pop = (T0, t, d = 0.2) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1; };
const NAMES = ['ISNER', 'MAHUT'];
const board = (games, o = {}) => G.userData.board.set({ names: NAMES, sets: o.sets ?? [2, 2], games, serve: o.serve ?? 0, glitch: o.glitch || 0, dark: o.dark || 0, t: o.t || 0 });
const racketOn = (c, R, st) => WB.holdRacket(R, c.handWorld('l'), dirW(c, st.head), dirW(c, st.face));   // in the hand as it landed (flatcast settles it first)
// a player on a path [[t, x, z], ...] (court coords), strokes at hits [[t, 'fore'|'back']]: walks / runs between path points, swings
// at each hit, holds the racket ready otherwise. o: { ry (facing, rad), R (racket), expr, k2cam, look3d, run }
const player = (c, t, o) => { const P = o.path, ry = o.ry ?? 0; let st = WB.READY_POSE;
  // strokes whose windows overlap (hits < 1.4 s apart) cross-fade over the overlap instead of switching, so no joint jumps
  for (const [th, side] of (o.hits || [])) if (t > th - 0.6 && t < th + 0.8) { const s2 = WB.strokeAt(t, th, side);
    if (st === WB.READY_POSE) st = s2; else { const k = clamp((t - th + 0.6) / (st.th + 1.4 - th)), w = k * k * k * (k * (6 * k - 15) + 10), mix = (a, b) => a.map((v, j) => lerp(v, b[j], w));
      st = { hl: mix(st.hl, s2.hl), hr: mix(st.hr, s2.hr), head: mix(st.head, s2.head).map((v, j, a) => v / (Math.hypot(...a) || 1)), face: mix(st.face, s2.face) }; }
    st.th = th; }
  const hands = { hl: st.hl, hr: st.hr, grip: 0.6, k2cam: o.k2cam ?? 0.2, look3d: o.look3d ?? 0.4, still: true };
  let i = 0; while (i < P.length - 1 && t > P[i + 1][0]) i++;
  const A = P[i], B = P[Math.min(i + 1, P.length - 1)], pa = CW(A[1], 0, A[2]), pb = CW(B[1], 0, B[2]);
  if (B !== A && t > A[0] && pa.distanceTo(pb) > 0.05) c.walkTo(cam, pa, pb, t, A[0], B[0], ry, 'idle', o.expr || 'focus', t, { ...hands, run: o.run });
  else c.place(cam, t <= A[0] ? pa : pb, ry, o.pose || 'idle', o.expr || 'focus', t, hands);
  if (o.lean) c.body.rotation.x = o.lean;
  if (o.R) racketOn(c, o.R, st); return st; };
// where a player's racket meets the ball at a hit (court coords path, so it can be asked for any time)
const pathAt = (P, t) => { let i = 0; while (i < P.length - 1 && t > P[i + 1][0]) i++; const A = P[i], B = P[Math.min(i + 1, P.length - 1)], k = B === A ? 0 : clamp((t - A[0]) / (B[0] - A[0])); return [lerp(A[1], B[1], k), lerp(A[2], B[2], k)]; };
const hitPoint = (P, ry, th, side) => { const [x, z] = pathAt(P, th), s = side === 'back' ? 1 : -1, c = Math.cos(ry), sn = Math.sin(ry), lx = s * 0.95, lz = 0.45; return CW(x + lx * c + lz * sn, 1.0, z - lx * sn + lz * c); };
// a whole rally: two players (a at -z facing +z, b at +z facing -z), alternate hits, the ball between their racket points
const rally = (t, o) => { const hits = [...o.a.hits.map(h => ({ t: h[0], p: hitPoint(o.a.path, 0, h[0], h[1]) })), ...o.b.hits.map(h => ({ t: h[0], p: hitPoint(o.b.path, Math.PI, h[0], h[1]) }))].sort((p, q) => p.t - q.t);
  if (o.a.c) player(o.a.c, t, { ...o.a, ry: 0 }); if (o.b.c) player(o.b.c, t, { ...o.b, ry: Math.PI });
  const at = (tt) => WB.rallyBall(tt, hits, { h: o.h ?? 1.2 }); const bp = at(t); BALL.visible = o.ball !== false; BALL.position.copy(bp); BALL.userData.spin.rotation.set(t * 18, t * 11, 0);
  if (o.trail !== false) { const pts = []; for (let i = 0; i < 8; i++) pts.push(at(t - i * 0.014)); TRAIL.visible = true; TRAIL.userData.set(pts, cam); } return bp; };
// the umpire in his high chair (faces +x), and two ball kids crouched at the net posts
// (+0.2 m x: clear of the chair back; the same offset B uses in shots_b.js, so it lives here, not in marks.umpire)
// the umpire's seat board (the overlap check skips a seated person's own seat, as on the other flat pages)
const UCHAIR = (() => { const u = wp(G, GM.umpire), bb = new THREE.Box3(), c = V(0, 0, 0); let best = null, bd = 0.9; G.traverse(o => { if (!o.isMesh || !o.geometry) return; bb.setFromObject(o).getCenter(c); const d = Math.hypot(c.x - u.x, c.z - u.z) + Math.abs(bb.max.y - bb.min.y - 0.06) * 3 + Math.abs(c.y - 1.9) * 0.5; if (d < bd) { bd = d; best = o; } }); return best; })();
const umpire = (t, o = {}) => { UMP.seat = UCHAIR; UMP.place(cam, wp(G, GM.umpire).add(V(0.2, 0, 0)), Math.PI / 2, o.pose || 'sit', o.expr || 'neutral', t, { seat: 0.57,   // flat bean sits 10 cm higher than the 3D hips did (clear of the seat board)
    k2cam: o.k2cam ?? 0, look3d: o.look3d ?? 0.3, still: true, ...(o.hands || {}) }); };
const kidsAt = (t, o = {}) => KIDS.forEach((c, i) => { const m = GM.kids[i]; c.place(cam, wp(G, m), i ? -Math.PI / 2 : Math.PI / 2, 'kneel', 'focus', t, { k2cam: 0.2, look3d: 0.3, still: true, q: 0.85, fr: [0.11, 0.36, -0.68] }); });   // one knee down; the back foot set far enough behind that the flat knee lands on the grass, not under it
const crew = (t, o = {}) => { umpire(t, o.ump); if (o.kids !== false) kidsAt(t); };
const serveStage = (c, R, tl, ctx) => WB.hookStage(tl, { G, server: c, racket: R, ball: BALL, trail: TRAIL, cam, ...ctx });
const tally = (st, sx = 0, sy = 0.52, h = 0.19) => { TALLY.userData.set({ names: NAMES, ...st }); WB.hudPlace(TALLY, cam, sx, sy, h); };

// the hook (B reuses it for a loop ending)
const HOOKB = { board: { sets: [2, 2], games: [59, 59], names: NAMES } };
const hookAct = (tl, o = {}) => { props0(); serveStage(TALL, RK1, tl, { ...HOOKB, ...o }); };
X.P057.hook = { cam: (tl) => WB.hookCam(G, tl), act: hookAct,
  shot(t0, T1 = DUR, env = 'golden') { shot(t0, env, cf(t0, (t) => WB.hookCam(G, t - T1), 'ms'), (u, t) => hookAct(t - T1), S_({ focusOn: TALL, dofType: 'fs' })); } };

// ---------------- key times ----------------
const T = { for0: wt(0, 'for', 0.29), three0: wt(0, 'three', 0.33), these0: wt(0, 'These', 0.49), had0: wt(0, 'had', 0.6), rules0: wt(0, 'rules', 0.78), wouldnt0: wt(0, "wouldn't", 0.84), let0: wt(0, 'let', 0.87), it0: wt(0, 'it', 0.9, 2), end0: wt(0, 'end', 0.93),
  b1: TB(1), win1: wt(1, 'win', 0.18), set1: wt(1, 'set', 0.26), winning1: wt(1, 'winning', 0.34), six1: wt(1, 'six', 0.42), but1: wt(1, 'but', 0.56), to1: wt(1, 'to', 0.68), two1: wt(1, 'two', 0.8),
  b2: TB(2), six2: wt(2, 'six', 0.13), tie2: wt(2, 'tie', 0.25), settles2: wt(2, 'settles', 0.31), But2: wt(2, 'But', 0.42), final2: wt(2, 'final', 0.6), no2: wt(2, 'no', 0.71), break2: wt(2, 'break', 0.76, 2), You2: wt(2, 'You', 0.81),
  b3: TB(3), Nicolas3: wt(3, 'Nicolas', 0.19), walk3: wt(3, 'walk', 0.34), small3: wt(3, 'small', 0.46), nobody3: wt(3, 'nobody', 0.79),
  b4: TB(4), dark4: wt(4, 'dark', 0.38), ball4: wt(4, 'ball', 0.58), Theyll4: wt(4, "They'll", 0.67),
  b5: TB(5), other5: wt(5, 'other', 0.35), Ten5: wt(5, 'Ten', 0.45), Twenty5: wt(5, 'Twenty', 0.62), Thirty5: wt(5, 'Thirty', 0.8),
  b6: TB(6), seven6: wt(6, 'seven', 0.1), freezes6: wt(6, 'freezes', 0.37), never6: wt(6, 'never', 0.61), high6: wt(6, 'high', 0.92), b7: TB(7) };
X.P057.T = T;
// shot boundaries per beat: the ideal word cuts, pushed so every shot lasts at least MIN s (the Chatterbox take is faster than the draft)
const MIN = 1.2, fit = (b) => { const r = b.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = Math.max(r[i], r[i - 1] + MIN); for (let i = r.length - 2; i > 0; i--) r[i] = Math.min(r[i], r[i + 1] - MIN); return r; };
const B0 = fit([0, T.for0 - 0.05, T.these0 - 0.05, T.rules0 - 0.05, T.b1]), B1 = fit([T.b1, T.six1 - 0.05, T.to1 - 0.05, T.b2]), B2 = fit([T.b2, T.tie2 - 0.05, T.But2 - 0.05, T.final2 - 0.05, T.You2 - 0.05, T.b3]);
const B3 = fit([T.b3, T.Nicolas3 - 0.05, T.small3 - 0.05, T.nobody3 - 0.05, T.b4]), A5A = T.b5 - T.b4 >= 3 * MIN + 0.15, B4 = A5A ? fit([T.b4, T.dark4 - 0.05, T.Theyll4 - 0.05, T.b5]) : fit([T.b4, T.Theyll4 - 0.05, T.b5]), iB = A5A ? 1 : 0;
const B5 = fit([T.b5, Math.max(T.Twenty5 - 0.05, T.b5 + 2.6), T.b6]);
X.P057.bounds = { B0, B1, B2, B3, B4, B5 };
// the games tally through beats 1-2, one function of t (so a shot boundary can move without losing an event)
const tallyAt = (t) => { const P = (tt, d = 0.22) => pop(tt, t, d);
  if (t < T.b2) { if (t < T.six1) { const t0 = T.b1, t1 = T.six1 - 0.1, n = 9, chip = (i) => lerp(t0 + 0.15, t1, i / (n - 1)); let a = 0, b = 0, pa = 1, pb = 1; for (let i = 0; i < n; i++) { if (t < chip(i)) break; if (i % 2 === 0) { a++; pa = P(chip(i)); } else { b++; pb = P(chip(i)); } } return { a, b, popA: pa, popB: pb }; }
    if (t < T.but1) return { a: 6, b: 4, popA: P(T.six1), tick: t > T.six1 + 0.2 ? 0 : -1 };
    if (t < T.two1) return { a: 6, b: 5, popB: P(T.but1), badge: 'NOT YET', badgeK: P(T.but1 + 0.05, 0.24), badgeC: '#ff8a6a' };
    return { a: 7, b: 5, popA: P(T.two1), tick: t > T.two1 + 0.15 ? 0 : -1, badge: 'WIN BY 2', badgeK: P(T.two1 + 0.08, 0.24) }; }
  if (t < T.But2) { const set = t >= T.settles2; return { a: set ? 7 : 6, b: t >= T.six2 ? 6 : 5, popB: P(T.six2), popA: P(T.settles2), tick: set && t > T.settles2 + 0.15 ? 0 : -1, badge: t >= T.tie2 ? 'TIE BREAK' : '', badgeK: P(T.tie2, 0.24) }; }
  const nob = t >= T.break2 + 0.15; return { a: 6, b: 6, note: 'FINAL SET', badge: t >= T.final2 ? (nob ? 'NO TIE BREAK' : 'TIE BREAK') : '', badgeK: P(T.final2 + 0.05, 0.24), cross: nob ? 0 : ease(T.no2, T.no2 + 0.35, t), badgeC: nob ? '#ff8a6a' : '#ffd23a' }; };

// what the courtside board shows by default (shots override it): beats 1-2 mirror the tally, 3 a fresh match, 4 after four sets
const boardAt = (t) => { if (t < T.b1) return [[59, 59]]; if (t < T.b3) { const q = tallyAt(t); return [[q.a, q.b], { sets: [0, 0] }]; } if (t < T.b4) return [[0, 0], { sets: [0, 0] }]; if (t < T.b5) return [[3, 3]]; return [[10, 10]]; };

// the hook camera: frame 1 exactly WB.HOOK_CAM, then a steady pull-back with a slight orbit (keeps the 59-59 and the server in frame) (motion from the first frame on)
const hookCamA = (t) => { const H = WB.HOOK_CAM, k = clamp(t / 1.42), e = k * (0.8 + 0.4 * k);
  return { tg: CW(H.tg[0] + 0.12 * e, H.tg[1] + 0.05 * e, H.tg[2]), w: H.w + 1.1 * e, yaw: H.yaw + 7 * e, elev: H.elev + 1 * e, fov: H.fov }; };
// ================= BEAT 0: "Try playing one tennis match for three days straight. These two men had to, because the rules wouldn't let it end."
// A1 (0 - 'for'): frame 1. The tall server mid-toss on the worn baseline, the 59-59 board over his shoulder; the ball goes at 0.5 s.
{ const t0 = 0; shot(t0, 'golden', cf(t0, hookCamA, 'ms'), (u, t) => { hookAct(t); kidsAt(t); }, S_({ focusOn: TALL, dofType: 'fs', crowd: { cheer: 0.25, fill: 1 } })); }
// A1b ('for' - 'These'): time-lapse: high over the court from behind the +z end; the light steps day / dusk / night / day, shadows
// sweep round, the crowd flickers, the board's games roll up; the players are blurs of a rally.
{ const t0 = B0[1], t1 = B0[2], seq = ['golden', 'gloom', 'night', 'night', 'day', 'day', 'golden', 'gloom', 'night', 'day', 'day', 'golden'], step = (t1 - t0) / seq.length;
  const RA = { a: { c: TALL, R: RK1, path: [[t0 - 1, -0.6, -12.2], [t0 + 0.6, 0.9, -12.0], [t1 + 1, -0.4, -12.1]], hits: [[t0 + 0.1, 'fore'], [t0 + 0.95, 'back']] },
    b: { c: P2, R: RK2, path: [[t0 - 1, 0.5, 12.2], [t0 + 0.7, -1.0, 12.0], [t1 + 1, 0.3, 12.1]], hits: [[t0 + 0.52, 'fore']] }, h: 1.6 };
  let SH = null;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: CW(-1.0, 0.0, lerp(-2.0, -3.5, k)), w: 19, yaw: lerp(-8, 6, k), elev: lerp(26, 30, k), fov: 40 }; }, 'ws'),
    (u, t) => { props0(t); SH.toneYaw = 40 + (t - t0) * 420; rally(t, RA); crew(t, { kids: false });
      board([Math.floor(lerp(14, 59, ease(t0, t1, t))), Math.floor(lerp(14, 59, ease(t0 + 0.08, t1, t)))]); },
    S_({ dofType: 'ws', envAt: (t) => seq[clamp(Math.floor((t - t0) / step), 0, seq.length - 1)], crowd: (t) => ({ cheer: 0.2 + 0.6 * Math.abs(Math.sin(t * 9)), fill: 1 }) }));
  SH = X.S.at(-1); }
// A1c ('These' - 'rules'): a slow truck along the two players slumped on their chairs either side of the umpire's chair: the tall
// one swigs from a bottle, the other sits hunched, then lifts his head to us on 'had'.
// the courtside chair each player sits on (seat board + towel: their parent group), declared as the seat for the overlap check
const chairOf = (mk) => { const u = wp(G, mk), bb = new THREE.Box3(), c = V(0, 0, 0); let best = null, bd = 0.6; G.traverse(o => { if (!o.isMesh || !o.geometry) return; bb.setFromObject(o).getCenter(c); const d = Math.hypot(c.x - u.x, c.z - u.z) + Math.abs(bb.max.y - bb.min.y - 0.06) * 3 + Math.abs(c.y - 0.5); if (d < bd) { bd = d; best = o; } }); return best && best.parent !== G ? best.parent : best; };
const CHA = chairOf(GM.chairA), CHB = chairOf(GM.chairB);
const TALLSEAT = (t, o = {}) => { TALL.seat = CHA; const d = o.drink ?? 0; TALL.place(cam, wp(G, GM.chairA).add(V(0.17, 0, 0)), Math.PI / 2, 'sit', o.expr || [[0, 'fever']], t, { seat: GM.seatY + 0.1, k2cam: 0.25, look3d: o.look3d ?? 0.3, still: true,
    hl: [lerp(-0.36, -0.07, d), lerp(0.78, 1.42, d), lerp(0.28, 0.22, d)], hr: [0.24, 0.6, 0.34], grip: 0.5 });
  TALL.body.rotation.x = lerp(0.2, -0.15, d); if (TALL.puppet.head) TALL.puppet.head.rotation.x = -0.45 * d;
  BOTTLE.visible = true; BOTTLE.position.copy(TALL.handWorld('l').add(V(0, -0.08, 0))); BOTTLE.quaternion.copy(TALL.root.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -1.9 * d)); };
const P2SEAT = (t, o = {}) => { P2.seat = CHB; const up = o.up ?? 0; P2.place(cam, wp(G, GM.chairB).add(V(0.24, 0, 0)), Math.PI / 2, 'sit', o.expr || [[0, 'sad']], t, { seat: GM.seatY + 0.13, k2cam: 0.3, look3d: 0.2 + 0.5 * up, still: true,
    hl: [-0.13, lerp(0.72, 0.76, up), 0.34], hr: [0.13, lerp(0.72, 0.76, up), 0.34], grip: 0.5 }); P2.body.rotation.x = lerp(0.16, 0.06, up); if (P2.puppet.head) P2.puppet.head.rotation.x = lerp(0.6, -0.05, up); };
{ const t0 = B0[2], t1 = B0[3], mid = (t0 + t1) / 2; let sh = null;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(mid - 0.38, mid + 0.38, t); const m = Math.sin(Math.PI * k); return { tg: CW(-6.62, 0.95 + 0.25 * m, lerp(-1.35, 1.35, k)), w: 1.8 + 1.7 * m, yaw: lerp(100, 80, k), elev: 15 + 12 * m, fov: 38 }; }, 'ms'),   // rises and widens over the umpire's chair between them
    (u, t) => { props0(t); sh.focusOn = t > mid ? P2 : TALL; TALLSEAT(t, { drink: ease(t0 + 0.05, t0 + 0.45, t) * (1 - ease(t0 + 1.0, t0 + 1.35, t)) }); P2SEAT(t, { up: ease(T.had0 - 0.1, T.had0 + 0.35, t), expr: [[0, 'sad'], [T.had0 + 0.1, 'fever']] }); umpire(t, { look3d: 0.1 }); },
    S_({ focusOn: TALL, dofType: 'ms', xf: true, crowd: { cheer: 0.05, fill: 1 } }));
  sh = X.S.at(-1); }
// A1d ('rules' - beat 1): low on court under the board: the games flip 60-59, 60-60, 61-60, 61-61 on "wouldn't / let / it / end"
// while a rally's ball arcs through the frame below it.
{ const t0 = B0[3], t1 = B0[4];
  const RA = { a: { c: TALL, R: RK1, path: [[t0 - 2, -2.2, -12.4], [t0 + 0.7, -3.4, -12.6], [t1 + 1, -2.6, -12.4]], hits: [[t0 + 0.1, 'fore'], [t0 + 1.05, 'back']] }, b: { path: [[t0 - 2, -1.0, 12.0]], hits: [[t0 - 0.4, 'fore'], [t0 + 0.6, 'back'], [t0 + 1.5, 'fore']] }, h: 3.2 };
  shot(t0, 'golden', cf(t0, (t) => { const k = lin(t0 - 0.5, t1 + 0.4, t); return { tg: CW(-4.0, lerp(3.2, 3.35, k), -18.6), w: lerp(7.7, 5.0, k), yaw: lerp(14, -8, k), elev: -9, fov: 38, dof: 0 }; }, 'ws'),
    (u, t) => { props0(t); rally(t, RA); const g = [[0, 59, 59], [T.wouldnt0, 60, 59], [T.let0, 60, 60], [T.it0, 61, 60], [T.end0, 61, 61]].filter(q => t >= q[0]).at(-1); board([g[1], g[2]], { serve: g[1] > g[2] ? 1 : 0 }); },
    S_({ dofType: 'ws', crowd: (t) => ({ cheer: 0.35 + 0.3 * Math.sin(t * 3), fill: 1 }) })); }

// ================= BEAT 1: "In tennis, you win a set by winning six games, but you have to win by two clear games."
// A2a (beat 1 - 'six'): the high TV angle from behind the -z end: a full rally; the tally graphic fills a chip per game.
const TV = (k, o = {}) => ({ p: CW(lerp(2.5, -0.5, k), lerp(10.0, 9.2, k), lerp(-28.5, -26.0, k) + (o.dz || 0)), l: CW(lerp(2.2, -2.2, k), 0, lerp(-1.5, -0.5, k)), fov: 38, dof: 0 });   // trucks across with the rally
{ const t0 = B1[0], t1 = B1[1];
  const RA = { a: { c: TALL, R: RK1, path: [[t0 - 1, -0.5, -12.3], [t0 + 0.5, 2.2, -12.0], [t0 + 1.2, -1.8, -12.2], [t1 + 1, 0.5, -12.1]], hits: [[t0 + 0.1, 'fore'], [t0 + 0.95, 'back'], [t0 + 1.75, 'fore']] },
    b: { c: P2, R: RK2, path: [[t0 - 1, 0.4, 12.3], [t0 + 0.6, -1.9, 12.1], [t0 + 1.4, 2.0, 12.0], [t1 + 1, 0, 12.2]], hits: [[t0 + 0.52, 'fore'], [t0 + 1.35, 'back']] }, h: 1.4 };
  shot(t0, 'day', raw(t0, (t) => TV(lin(t0 - 0.5, t1 + 0.4, t)), 'ws'),
    (u, t) => { props0(t); rally(t, RA); crew(t); board([3, 3], { sets: [0, 0] }); tally(tallyAt(t)); },
    S_({ xf: true, dofType: 'ws', crowd: { cheer: 0.15, fill: 1 } })); }
// A2b ('six' - 'to'): the tall player's fist pump at his baseline: 6-4, a green tick; on 'but' the tally swaps to 6-5 and NOT YET.
{ const t0 = B1[1], t1 = B1[2];
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: CW(-0.6, 1.55, -12.1), w: lerp(2.4, 2.2, k), yaw: lerp(-24, -32, k), elev: 2, fov: 38, dof: 0 }; }, 'fs'),
    (u, t) => { props0(t); const up = ease(T.six1, T.six1 + 0.3, t) * (1 - ease(T.but1 + 0.1, T.but1 + 0.5, t));
      TALL.place(cam, CW(-0.6, 0, -12.1), -0.35, 'idle', [[0, 'grin'], [T.but1 + 0.1, 'focus']], t, { still: true, k2cam: 0.3, look3d: 0.5, hl: [lerp(-0.25, -0.3, up), lerp(1.0, 2.0, up), lerp(0.35, 0.25, up)], hr: [lerp(0.12, 0.35, up), lerp(1.0, 1.2, up), 0.3], grip: 0.7 });
      const st = { hl: [lerp(-0.25, -0.3, up), lerp(1.0, 2.0, up), lerp(0.35, 0.25, up)], head: [lerp(0.1, -0.2, up), lerp(0.3, 1, up), lerp(1, 0.1, up)], face: [0, 0.2, 1] }; racketOn(TALL, RK1, st);
      tally(tallyAt(t)); },
    S_({ focusOn: TALL, dofType: 'fs', crowd: (t) => ({ cheer: 0.6 * (1 - ease(T.but1, T.but1 + 0.4, t)) + 0.1, fill: 1 }) })); }
// A2c ('to' - beat 2): the other man serves from the far baseline (front three-quarter); on 'two' the 7th chip pops: 7-5, tick,
// WIN BY 2.
{ const t0 = B1[2], t1 = B1[3], TH = Math.min(t0 + 0.75, T.two1 - 0.1);
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: CW(1.25, 1.75, 12.3), w: lerp(3.0, 2.7, k), yaw: lerp(204, 198, k), elev: -4, fov: 38, dof: 0 }; }, 'fs'),
    (u, t) => { props0(t); serveStage(P2, RK2, t - TH + 0.5, { hs: 0.92, pos: [0.75, 0, C.HZ + 0.25], ry: Math.PI + 0.3, to: [-1.9, 0.1, -5.6], board: null, expr: [[0, 'focus'], [0.9, 'grit']] }); kidsAt(t); tally(tallyAt(t)); },
    S_({ focusOn: P2, dofType: 'fs', crowd: { cheer: 0.15, fill: 1 } })); }

// ================= BEAT 2: "Normally, at six all, a quick tie break settles it. But at Wimbledon, the final set had no tie break. You just keep going."
// A3a (beat 2 - 'tie'): tracking along the -z baseline with the tall player as he runs right and hits a forehand; tally 6-6 on 'six'.
{ const t0 = B2[0], t1 = B2[1], TH = t1 - 0.3, path = [[t0 - 1, -2.4, -12.2], [t0 + 0.1, -2.4, -12.2], [TH - 0.05, 1.2, -12.0], [t1 + 1, 1.2, -12.0]];
  const RA = { a: { c: TALL, R: RK1, path, hits: [[TH, 'fore']] }, b: { path: [[t0 - 1, -0.5, 12.0]], hits: [[t0 - 0.1, 'back'], [TH + 0.9, 'fore']] }, h: 1.3 };
  shot(t0, 'day', cf(t0, (t) => { const [x] = pathAt(path, t); return { tg: CW(x - 0.2, 1.45, -12.0), w: 3.0, yaw: -20, elev: 4, fov: 38, dof: 0 }; }, 'fs'),
    (u, t) => { props0(t); rally(t, RA); tally(tallyAt(t)); },
    S_({ focusOn: TALL, dofType: 'fs', crowd: { cheer: 0.2, fill: 1 } })); }
// A3b ('tie' - 'But'): the umpire in his chair calls it (mouth moving); TIE BREAK pops on 'tie'; 7-6 and a tick on 'settles'.
{ const t0 = B2[1], t1 = B2[2];
  shot(t0, 'day', cf(t0, (t) => { const k = lin(t0 - 0.5, t1 + 0.4, t); return { tg: CW(-7.1, 2.15, 0.05), w: lerp(1.85, 1.15, k), yaw: lerp(54, 88, k), elev: -10, fov: 38, dof: 0 }; }, 'ms'),
    (u, t) => { props0(t); UMP.setTalk((tt) => (tt > T.tie2 - 0.05 && tt < T.settles2 + 0.3 ? 0.5 + 0.4 * Math.abs(Math.sin(tt * 17)) : 0)); umpire(t, { expr: [[0, 'neutral'], [T.settles2, 'kind']], look3d: 0.55, k2cam: 0.2 });
      tally(tallyAt(t), 0, -0.7, 0.18); },
    S_({ focusOn: UMP, dofType: 'ms', crowd: { cheer: 0.1, fill: 1 } })); }
// A3c ('But' - 'final'): a crane down over the court from the +x stand corner: the board, the packed stands, golden light.
{ const t0 = B2[2], t1 = B2[3];
  const RA = { a: { c: TALL, R: RK1, path: [[t0 - 1, 0.4, -12.1], [t0 + 0.6, -1.4, -12.0], [t1 + 1, 0.2, -12.1]], hits: [[t0 + 0.2, 'fore'], [t0 + 1.2, 'back']] }, b: { c: P2, R: RK2, path: [[t0 - 1, -0.6, 12.1], [t0 + 0.8, 1.2, 12.0], [t1 + 1, 0, 12.1]], hits: [[t0 + 0.7, 'fore']] }, h: 1.3 };
  shot(t0, 'day', raw(t0, (t) => { const k = ease(t0, t1 + 0.4, t); return { p: CW(lerp(13.5, 12.0, k), lerp(11.5, 8.5, k), lerp(13.5, 11.0, k)), l: CW(-1.2, 0.5, lerp(-6.0, -7.5, k)), fov: 40, dof: 0 }; }, 'ws'),
    (u, t) => { props0(t); rally(t, RA); crew(t); board([6, 6], { sets: [2, 2] }); }, S_({ xf: true, dofType: 'ws', crowd: (t) => ({ cheer: 0.3 + 0.2 * Math.sin(t * 2), fill: 1 }) })); }
// A3d ('final' - 'You'): the tall player bouncing the ball before serving; FINAL SET 6-6, TIE BREAK pops and is crossed out on 'no'.
{ const t0 = B2[3], t1 = B2[4];
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: CW(-0.75, 1.3, -12.2), w: lerp(2.6, 2.3, k), yaw: lerp(-18, -26, k), elev: 3, fov: 38, dof: 0 }; }, 'fs'),
    (u, t) => { props0(t); const ph = ((t - t0) % 0.5) / 0.5, hb = Math.abs(Math.cos(ph * Math.PI)), hy = 0.04 + hb * 0.9, hand = [0.24, lerp(0.78, 0.98, hb), 0.42];
      TALL.place(cam, CW(-0.75, 0, -12.2), -0.3, 'idle', [[0, 'grit']], t, { still: true, k2cam: 0.3, look3d: 0.35, hl: [-0.28, 1.0, 0.3], hr: hand, grip: 0.4 }); TALL.body.rotation.x = 0.15; if (TALL.puppet.head) TALL.puppet.head.rotation.x = 0.3;
      racketOn(TALL, RK1, { hl: [-0.28, 1.0, 0.3], head: [-0.4, -0.2, 1], face: [1, 0, 0] }); BALL.visible = true; BALL.position.copy(L(TALL, [0.26, hy, 0.46]));
      tally(tallyAt(t)); board([6, 6]); },
    S_({ focusOn: TALL, dofType: 'fs', crowd: { cheer: 0.1, fill: 1 } })); }
// A3e ('You' - beat 3): tracking along the far baseline with the other man running left for a backhand: they just keep going.
{ const t0 = B2[4], t1 = B2[5], TH = t0 + Math.min(0.95, (t1 - t0) * 0.7), path = [[t0 - 1, 1.7, 12.2], [t0 - 0.5, 1.7, 12.2], [TH - 0.05, -1.2, 12.0], [t1 + 1, -1.2, 12.0]];
  const RA = { a: { path: [[t0 - 1, 0.5, -12.0]], hits: [[t0 + 0.1, 'fore'], [TH + 0.85, 'fore']] }, b: { c: P2, R: RK2, path, hits: [[TH, 'back']], expr: 'grit' }, h: 1.3 };
  shot(t0, 'day', cf(t0, (t) => { const [x] = pathAt(path, t); return { tg: CW(x - 0.2, 1.3, 12.0), w: 2.45, yaw: 196, elev: 4, fov: 38, dof: X.CAM.DOFPX.fs }; }, 'fs'),
    (u, t) => { props0(t); rally(t, RA); }, S_({ focusOn: P2, dofType: 'fs', crowd: { cheer: 0.2, fill: 1 } })); }

// ================= BEAT 3: "So when John Isner and Nicolas Mahut walk onto a small outside court one Tuesday evening, nobody expects much."
const GATE = GM.gate, gate = (dx, dz) => CW(GATE.x + dx, 0, GATE.z + dz);
const carry = (c, R) => { const st = { hl: [-0.32, 0.82, 0.12], head: [-0.15, -0.25, 1], face: [1, 0, 0] }; racketOn(c, R, st); return st; };
// A4a (xf, beat 3 - 'Nicolas'): golden evening; the tall player walks in through the gate toward us, racket at his side.
{ const t0 = B3[0], t1 = B3[1], a = gate(0.2, 0), b = gate(2.3, 1.3);
  shot(t0, 'golden', cf(t0, (t) => { const k = ease(t0 - 0.2, t1 + 0.4, t); return { tg: CW(GATE.x + lerp(0.6, 1.9, k), 1.6, GATE.z + lerp(0.4, 1.15, k)), w: 2.5, yaw: lerp(70, 62, k), elev: 2, fov: 38 }; }, 'fs'),
    (u, t) => { props0(t); TALL.walkTo(cam, a, b, t, t0 - 0.3, t1 + 0.6, 0.95, 'idle', 'focus', t, { k2cam: 0.25, look3d: 0.35, hl: [-0.32, 0.82, 0.12], grip: 0.6 }); carry(TALL, RK1); },
    S_({ xf: true, focusOn: TALL, dofType: 'fs', crowd: { cheer: 0.05, fill: 0.22 } })); }
// A4b ('Nicolas' - 'small'): the other man comes through the gate after him; the camera drifts across to him.
{ const t0 = B3[1], t1 = B3[2], a = gate(0.2, 0), b = gate(2.2, 1.2);
  shot(t0, 'golden', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: CW(GATE.x + lerp(0.6, 1.6, k), 1.5, GATE.z + lerp(0.2, 0.9, k)), w: lerp(2.6, 2.3, k), yaw: lerp(58, 66, k), elev: 2, fov: 38 }; }, 'fs'),
    (u, t) => { props0(t); P2.walkTo(cam, a, b, t, t0 - 0.1, t1 + 0.4, 0.95, 'idle', 'neutral', t, { k2cam: 0.3, look3d: 0.4, hl: [-0.32, 0.82, 0.12], grip: 0.6 }); carry(P2, RK2);
 },
    S_({ focusOn: P2, dofType: 'fs', crowd: { cheer: 0.05, fill: 0.22 } })); }
// A4c ('small' - 'nobody'): a crane down from high over the +z end: a small court, a scatter of fans, the players heading for their
// chairs, two ball kids running to the net posts.
{ const t0 = B3[2], t1 = B3[3];
  shot(t0, 'golden', raw(t0, (t) => { const k = lin(t0 - 0.5, t1 + 0.4, t); return { p: CW(lerp(7.5, 2.0, k), lerp(17, 6.5, k), lerp(27.0, 18.5, k)), l: CW(lerp(-0.4, -5.2, k), 0.4, lerp(-1.5, -5.0, k)), fov: 40, dof: 0 }; }, 'ws'),
    (u, t) => { props0(t); TALL.walkTo(cam, gate(1.6, 3.2), CW(-7.4, 0, -2.0), t, t0 - 0.5, t1 + 0.4, Math.PI * 0.9, 'idle', 'focus', t, { k2cam: 0, look3d: 0.1, hl: [-0.32, 0.82, 0.12], grip: 0.6 }); carry(TALL, RK1);
      P2.walkTo(cam, CW(-4.4, 0, 7.5), CW(-5.9, 0, 1.9), t, t0 - 0.3, t1 + 0.8, Math.PI * 1.08,   // stays on his own (+z) side: no net, no umpire's platform
        'idle', 'neutral', t, { k2cam: 0, look3d: 0.1, hl: [-0.32, 0.82, 0.12], grip: 0.6 }); carry(P2, RK2);
      KIDS.forEach((c, i) => { const m = GM.kids[i], from = i ? CW(8.6, 0, -14) : CW(-3.6, 0, 6.5); const to = wp(G, m), end = to.clone().addScaledVector(from.clone().sub(to).normalize(), 0.7); c.walkTo(cam, from, end, t,   // stops short of the umpire's platform (kidsAt kneels them on the mark later)
        t0 - 0.2, t0 + 1.5 + 0.2 * i, i ? -Math.PI / 2 : Math.PI / 2, 'idle', 'happy', t, { k2cam: 0, look3d: 0, run: true, step: from.distanceTo(end) / Math.max(1, Math.round(from.distanceTo(end) / 0.75)) }); });
      umpire(t); board([0, 0], { sets: [0, 0] }); },
    S_({ dofType: 'ws', crowd: { cheer: 0.0, bored: 0.3, fill: 0.2 } })); }
// A4d ('nobody' - beat 4): two fans in the +x stand: one yawns, the other checks her watch; a slow lateral glide.
const FANSEAT = (c, z, t, o) => { c.place(cam, CW(C.EX + 1.12, 0.35, z), -Math.PI / 2, 'sit', o.expr, t, { seat: 0.44, k2cam: 0.3, look3d: o.look3d ?? 0.4, still: true, ...(o.hands || {}) }); };
{ const t0 = B3[3], t1 = B3[4];
  shot(t0, 'golden', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: CW(C.EX + 1.2, 1.2, lerp(-3.05, -2.9, k)), w: 2.5, yaw: lerp(-110, -100, k), elev: 8, fov: 38 }; }, 'fs'),
    (u, t) => { props0(t); const y = ease(t0 + 0.15, t0 + 0.5, t) * (1 - ease(t1 - 0.25, t1, t));
      FANSEAT(FANS[0], -3.6, t, { expr: [[0, 'bored'], [t0 + 0.15, 'sleepy']], hands: { hl: [lerp(-0.15, -0.08, y), lerp(0.7, 1.12, y), 0.3], hr: [0.15, 0.7, 0.3] }, look3d: 0.2 });
      if (FANS[0].puppet.head) FANS[0].puppet.head.rotation.x = -0.25 * y;
      const w = ease(t0 + 0.4, t0 + 0.8, t); FANSEAT(FANS[1], -2.4, t, { expr: [[0, 'bored']], hands: { hl: [-0.1, lerp(0.62, 0.95, w), 0.36], hr: [0.08, lerp(0.62, 0.97, w), 0.34] }, look3d: 0.1 });
      if (FANS[1].puppet.head) FANS[1].puppet.head.rotation.x = 0.35 * w; },
    S_({ focusOn: FANS[0], dofType: 'fs', crowd: { cheer: 0, bored: 0.5, fill: 0.22, near: 14 } })); }

// ================= BEAT 4: "After four sets, it gets too dark to see the ball. They'll finish tomorrow."
// A5a (beat 4 - 'dark'): dusk deepening: tracking the other man along his baseline in the gloom, the ball a faint streak.
if (A5A) { const t0 = B4[0], t1 = B4[1], TH = t0 + Math.min(1.05, (t1 - t0) * 0.75), path = [[t0 - 1, -1.2, 12.2], [t0 + 0.1, -1.2, 12.2], [TH - 0.05, 1.6, 12.0], [t1 + 1, 1.6, 12.0]];
  const RA = { a: { path: [[t0 - 1, 0.6, -12.0]], hits: [[t0 + 0.15, 'back'], [TH + 0.9, 'fore']] }, b: { c: P2, R: RK2, path, hits: [[TH, 'fore']], expr: 'focus' }, h: 1.3 };
  shot(t0, 'gloom', cf(t0, (t) => { const [x] = pathAt(path, t); return { tg: CW(x + 0.1, 1.4, 12.0), w: 3.1, yaw: 204, elev: 4, fov: 38, dof: X.CAM.DOFPX.fs }; }, 'fs'),
    (u, t) => { props0(t); rally(t, RA); }, S_({ xf: true, focusOn: P2, dofType: 'fs', crowd: { cheer: 0.05, fill: 0.3 } })); }
// A5b ('dark' - "They'll"): the umpire squints into the gloom, a hand over his brow; the ball whips past his chair unseen.
{ const t0 = B4[iB], t1 = B4[iB + 1], TB_ = Math.max(T.ball4, B4[iB] + 0.45);
  shot(t0, 'gloom', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: CW(-7.3, 2.3, 0.05), w: lerp(1.4, 1.2, k), yaw: lerp(64, 72, k), elev: -8, fov: 38, dof: X.CAM.DOFPX.ms }; }, 'ms'),
    (u, t) => { props0(t); const h = ease(t0 + 0.05, t0 + 0.4, t); umpire(t, { expr: [[0, 'focus'], [TB_ + 0.1, 'surprised']], look3d: 0.15, k2cam: 0, hands: { hr: [lerp(0.2, 0.06, h), lerp(0.62, 1.7, h), lerp(0.35, 0.32, h)], hl: [-0.2, 0.62, 0.35] } });
      if (UMP.puppet.head) UMP.puppet.head.rotation.y = 0.25 * Math.sin((t - t0) * 2.5);
      const k = clamp((t - (TB_ - 0.2)) / 0.4), a = CW(-5.5, 2.6, -6), b = CW(-5.8, 1.8, 6); BALL.visible = k > 0 && k < 1; BALL.position.copy(a.clone().lerp(b, k)); const pts = []; if (BALL.visible) for (let i = 0; i < 7; i++) pts.push(a.clone().lerp(b, clamp(k - i * 0.04))); TRAIL.visible = BALL.visible; TRAIL.userData.set(pts, cam); },
    S_({ xf: !A5A, focusOn: UMP, dofType: 'ms', crowd: { cheer: 0, fill: 0.3 } })); }
// A5c ("They'll" - beat 5): night: wide from the +z end: two groundstaff run the covers out over the court; the players walk off.
{ const t0 = B4[iB + 1], t1 = B4[iB + 2], cov = (t) => lerp(0.29, 0.43, ease(t0 - 0.8, t1 + 0.8, t));   // the staff stop short of the net
  shot(t0, 'night', raw(t0, (t) => { const k = lin(t0 - 0.5, t1 + 0.4, t); return { p: CW(lerp(1.4, 0.0, k), lerp(4.6, 3.5, k), lerp(11.8, 8.0, k)), l: CW(lerp(-0.4, 0.1, k), 0.4, lerp(-1.5, -3.0, k)), fov: 40, dof: 0 }; }, 'ws'),
    (u, t) => { props0(t); const k = cov(t), ez = G.userData.coverEdge(k); G.userData.cover(k, t);
      GROUND.forEach((c, i) => { const x = i ? 1.9 : -1.9, a = CW(x, 0, G.userData.coverEdge(cov(t0 - 0.8)) + 0.6), b = CW(x, 0, G.userData.coverEdge(cov(t1 + 0.8)) + 0.6);
        c.walkTo(cam, a, b, t, t0 - 0.8, t1 + 0.8, 0, 'idle', 'focus', t, { k2cam: 0.1, look3d: 0.2, hl: [-0.24, 0.8, -0.27], hr: [0.24, 0.8, -0.27], grip: 0.8 }); c.body.rotation.x = -0.18; });
      TALL.walkTo(cam, CW(-6.2, 0, -3.5), CW(-8.6, 0, -6.0), t, t0 - 0.6, t1 + 1.2, -2.2, 'idle', 'neutral', t, { k2cam: 0, look3d: 0, hl: [-0.32, 0.82, 0.12], grip: 0.6 }); carry(TALL, RK1);
      P2.walkTo(cam, CW(-6.4, 0, -1.6), CW(-8.6, 0, -4.6), t, t0 - 0.4, t1 + 1.4, -2.2, 'idle', 'neutral', t, { k2cam: 0, look3d: 0, hl: [-0.32, 0.82, 0.12], grip: 0.6 }); carry(P2, RK2);
      umpire(t); board([3, 3], { sets: [2, 2] }); },
    S_({ dofType: 'ws', crowd: { cheer: 0, fill: 0.15 } })); }

// ================= BEAT 5: "On day two, neither man can break the other. Ten all. Twenty all. Thirty all."
// A6 (xf, beat 5 - 'Twenty'): DAY 2, bright: the high TV angle on a fast rally, then a blur flight down to the board: 10-10 on 'Ten'.
const boardCam = (k, o = {}) => ({ p: CW(lerp(-1.6, -5.2, k), lerp(3.3, 3.8, k), lerp(-5.4, -6.8, k) + (o.dz || 0)), l: CW(lerp(-3.8, -4.5, k), 3.75, -18.85), fov: 38, dof: 0 });   // trucks across the board as the digits flip
{ const t0 = B5[0], t1 = B5[1], Tf0 = clamp(T.Ten5 - 0.85, t0 + 0.9, t1 - 1.5), Tf1 = Tf0 + 0.62;
  const RA = { a: { c: TALL, R: RK1, path: [[t0 - 1, 0.5, -12.2], [t0 + 0.9, -1.4, -12.0], [t0 + 1.9, 0.6, -11.9], [t1 + 1, 0, -12.1]], hits: [[t0 + 0.1, 'fore'], [t0 + 1.0, 'back'], [t0 + 1.9, 'fore']], k2cam: 0, look3d: 0 },
    b: { c: P2, R: RK2, path: [[t0 - 1, -0.5, 12.2], [t0 + 1.0, 1.3, 12.0], [t0 + 2.3, -0.6, 12.1], [t1 + 1, 0, 12.1]], hits: [[t0 + 0.55, 'fore'], [t0 + 1.45, 'back']], k2cam: 0, look3d: 0 }, h: 1.2 };
  const PATH = FLY.flightPath({ holds: [(t) => TV(lin(t0 - 0.5, Tf0 + 0.5, t), { dz: 1.5 }), (t) => boardCam(lin(Tf1 - 0.5, t1 + 0.4, t))], flights: [{ t0: Tf0, t1: Tf1, lift: 1.2, shape: 'arc' }] });
  shot(t0, 'day', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'ws'; return f; })(),
    (u, t) => { props0(t); rally(t, RA); crew(t); const g = t >= T.Ten5 ? 10 : 9; board([g, g === 10 ? 10 : 9], { sets: [2, 2], serve: 1 }); },
    S_({ xf: true, fly: PATH, sunT: t0, dofType: 'ws', crowd: (t) => ({ cheer: 0.3 + 0.3 * Math.sin(t * 4), fill: 1 }) })); }
// A6b ('Twenty' - beat 6): long lens from the far end, low, past nothing to the tall player rallying under the board: 20-20 on
// 'Twenty', 30-30 on 'Thirty' (the digits roll through the games between).
{ const t0 = B5[1], t1 = B5[2];
  const RA = { a: { c: TALL, R: RK1, path: [[t0 - 1, -2.0, -12.1], [t0 + 0.5, -3.4, -12.0], [t0 + 1.3, -1.6, -12.2], [t1 + 1, -2.4, -12.1]], hits: [[t0 + 0.3, 'fore'], [t0 + 1.1, 'back'], [t0 + 1.9, 'fore']] },
    b: { path: [[t0 - 1, 0.5, 12.0]], hits: [[t0 - 0.1, 'fore'], [t0 + 0.7, 'back'], [t0 + 1.5, 'fore']] }, h: 1.2 };
  shot(t0, 'day', raw(t0, (t) => { const k = lin(t0 - 0.5, t1 + 0.4, t); const P = RA.a.path, px = (pathAt(P, t - 0.3)[0] + pathAt(P, t)[0] + pathAt(P, t + 0.3)[0]) / 3 + 2.4;   // the long lens follows the tall player (smoothed)
    return { p: CW(lerp(0.7, -0.7, k) + 0.6 * px, 2.9, 13.5), l: CW(lerp(-2.95, -3.95, k) + 0.6 * px, lerp(2.4, 2.2, k), -14.5), fov: 14.5, dof: 0 }; }, 'ws'),
    (u, t) => { props0(t); rally(t, RA); kidsAt(t); const g = t >= T.Thirty5 ? 30 : t >= T.Twenty5 ? Math.min(29, 20 + Math.floor((t - T.Twenty5) / ((T.Thirty5 - T.Twenty5) / 10))) : 19; board([g, g], { sets: [2, 2], serve: g % 2 }); },
    S_({ dofType: 'ws', crowd: (t) => ({ cheer: 0.2 + 0.25 * Math.sin(t * 5), fill: 1 }) })); }

// ================= BEAT 6: "At forty seven all, the scoreboard freezes. Its programmers never imagined a score this high."
// A7 (beat 6 - beat 7): the board close from the court: 45-45, 46-46, 47-47 on 'seven'; it glitches on 'freezes'; a blur flight
// up over it and down behind to the technician's platform: the monitors scramble and go black on 'never'; he scratches his head,
// then shrugs on 'high'.
{ const t0 = T.b6, Tf0 = Math.min(T.freezes6 + 0.3, T.never6 - 0.95), Tf1 = Tf0 + 0.66, t1 = T.b7, TM = GM.tech;
  const techCam = (t) => { const k = lin(Tf1 - 0.6, t1 + 0.3, t); return { p: CW(TM.x + lerp(2.2, 0.0, k), lerp(1.85, 1.6, k), TM.z - lerp(5.2, 3.4, k)), l: CW(TM.x + lerp(0.35, -0.25, k), 1.3, TM.z + 0.3), fov: 38, dof: X.CAM.DOFPX.fs, focus: TECH }; };
  const PATH = FLY.flightPath({ holds: [(t) => { const k = lin(t0 - 0.5, Tf0 + 0.5, t); return boardCam(k, { dz: lerp(1.2, -0.7, k) }); }, techCam], flights: [{ t0: Tf0, t1: Tf1, lift: 3.2, shape: 'over' }] });
  shot(t0, 'day', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'ws'; return f; })(),
    (u, t) => { props0(t); const g = t >= T.seven6 ? 47 : t >= t0 + 0.2 ? 46 : 45, gl = ease(T.freezes6 - 0.05, T.freezes6 + 0.4, t) * (1 - 0.2 * ease(T.never6, T.never6 + 0.3, t)), dk = ease(T.never6 + 0.05, T.never6 + 0.45, t);
      board([g, g], { sets: [2, 2], serve: 0, glitch: gl, dark: dk, t });
      const sk = ease(T.never6 - 0.1, T.never6 + 0.3, t) * (1 - ease(T.high6 - 0.35, T.high6 - 0.05, t)), sg = ease(T.high6 - 0.25, T.high6 + 0.1, t), wig = 0.025 * Math.sin(t * 15) * sk;
      TECH.place(cam, wp(G, TM), Math.PI + 0.15, 'idle', [[0, 'focus'], [T.freezes6 + 0.5, 'surprised'], [T.never6 + 0.4, 'worried'], [T.high6 - 0.1, 'sceptical']], t, { still: true, k2cam: 0.4, look3d: 0.5,
        hl: [lerp(lerp(-0.22, -0.1, sk), -0.48, sg), lerp(lerp(0.85, 1.86, sk) + wig, 1.05, sg), lerp(lerp(0.12, 0.02, sk), 0.28, sg)], hr: [lerp(0.22, 0.48, sg), lerp(0.85, 1.05, sg), lerp(0.12, 0.28, sg)], grip: 0.2 });
      crew(t, { kids: false }); },
    S_({ fly: PATH, sunT: t0, dofType: 'ws', dofSeq: [[Tf1, 'fs']], focusOn: TECH, crowd: { cheer: 0.25, fill: 1 } })); }
X.P057.UCHAIR = UCHAIR; X.P057.helpers = { props0, cf, raw, S_, CW, L, player, crew, umpire, kidsAt, rally, serveStage, tally, board, racketOn, carry, pop, TV, boardCam };
}
