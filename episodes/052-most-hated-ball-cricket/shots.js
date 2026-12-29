// 052 shots: all 15 beats. Everything is a pure function of t; every timing hangs on a spoken word (T(beat, word, n)).
// Sticky people turn to the lens, so poses are written in SCREEN space: local -x = the viewer's left.
import { buildMCG } from '../../prototypes/ricks-look/mcg1981.js';
import * as CB from '../../prototypes/ricks-look/cricket1981b.js';
import * as P from '../../prototypes/ricks-look/cricket1981p.js';
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';
import { makeSticky, wordsTrack } from '../../prototypes/ricks-look/sticky.js';

export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, TB, hold, shot, fx, cam, WORDS, DUR } = X;
  const T = (b, w, n) => WT(b, w, n);
  const G = X.addSet('mcg', await buildMCG(X)), VG = X.addSet('village', await CB.villageGreen(X)), LG = X.addSet('lounge', await CB.lounge(X)), AL = X.addSet('alley', await CB.alley(X));
  LG.traverse(o => { if (o.name === 'merged') o.userData.noCheck = true; });   // one merged mesh spans the whole room: its box holds everybody (check_contact still tests its triangles)
  const D = G.userData, SETG = { mcg: G, village: VG, lounge: LG, alley: AL };
  let where = 'mcg', DZ = 0; const W = (x, y, z) => X.wp(SETG[where], V(x, y, z + DZ)), At = (s) => (x, y, z) => X.wp(SETG[s], V(x, y, z));

  // ================= PEOPLE =================
  const YEL = '#f0b414', GRN = '#1c6b3c', BEI = '#c9ad74', BRN = '#6a3c1e';
  const mk = (name, s) => { const c = X.addCast(makeSticky(THREE, { bean: true, hat: 'none', ...s, costume: { ...s.costume, seed: s.seed } })); c.name = name; c.userData = c.userData || {}; return c; };
  const aus = (seed, o) => ({ seed, costume: { base: YEL, collar: GRN, belt: GRN, trousers: YEL }, sleeve: YEL, legC: '#8a6a1c', shoe: '#f2efe6', steam: false, ...o });
  const TREV = mk('trevor', aus(701, { hair: '#7a4420', hairStyle: 'bowl' })); TREV.root.scale.setScalar(0.92);
  const CAP = mk('captain', aus(702, { hair: '#2a1a12', hairStyle: 'side', brows: 'thick', hat: 'flatcap', hatC: GRN })); BP.capBill(THREE, CAP, { color: GRN, y: -0.09 });
  const KEEP = mk('keeper', aus(703, { hair: '#1f1512', hairStyle: 'side', tache: true, tacheC: '#1f1512', brows: 'thick' }));
  const BRI = mk('brian', { seed: 711, hair: '#3a2214', hairStyle: 'side', brows: 'thick', costume: { base: BEI, collar: BRN, belt: BRN, trousers: BEI }, sleeve: BEI, legC: '#8a6a40', shoe: '#f2efe6' });
  const MATE = mk('partner', { seed: 712, hair: '#c08a3a', hairStyle: 'side', costume: { base: BEI, collar: BRN, belt: BRN, trousers: BEI }, sleeve: BEI, legC: '#8a6a40', shoe: '#f2efe6' });
  const UMP = mk('umpire', { seed: 721, hair: '#c9c6c0', hairStyle: 'side', tache: true, tacheC: '#c9c6c0', hat: 'homburg', hatC: '#e6e2d8', trimC: '#2a2a3a', costume: { base: '#e6e4e2', collar: '#cfd6e6', cravat: '#2a4a8a', buttons: '#7a7a88', belt: '#23232e', trousers: '#23232e' }, sleeve: '#e6e4e2', legC: '#23232e' });
  const PM = mk('pm', { seed: 731, hair: '#8f8f9a', hairStyle: 'side', wide: 1.12, brows: 'thick', costume: { base: '#2a3a6a', shirt: '#ffffff', collar: '#ffffff', cravat: '#c8302e', buttons: '#c8b070', trousers: '#2a3a6a' }, sleeve: '#2a3a6a', legC: '#2a3a6a' });
  const RUG = mk('rugby', { seed: 711, hair: '#3a2214', hairStyle: 'side', brows: 'thick', costume: { base: '#24242e', collar: '#ffffff', belt: '#ffffff', trousers: '#24242e' }, sleeve: '#24242e', legC: '#24242e' });
  const WAL = [0, 1].map(i => mk('wales' + i, { seed: 740 + i, hair: i ? '#1f1512' : '#a85a24', hairStyle: 'side', costume: { base: '#d3202a', collar: '#ffffff', belt: '#ffffff', trousers: '#f2efe6' }, sleeve: '#d3202a', legC: '#d3202a' }));
  const OLDB = mk('oldbowler', { seed: 751, hat: 'topper', hatC: '#24222c', hair: '#5a3418', beard: undefined, tache: true, tacheC: '#5a3418', costume: { base: '#f0ead8', vest: '#2f6a8a', cravat: '#c8302e', buttons: '#e0b04a', trousers: '#e8dfc6' }, sleeve: '#f0ead8', legC: '#d8caa4' });
  const OLDT = mk('oldbatter', { seed: 752, hat: 'topper', hatC: '#6a3a24', hair: '#2a1a12', costume: { base: '#f0ead8', vest: '#a8402e', cravat: '#2a4a8a', buttons: '#e0b04a', trousers: '#e8dfc6' }, sleeve: '#f0ead8', legC: '#d8caa4' });
  const OLDU = mk('oldumpire', { seed: 753, hat: 'topper', hatC: '#24222c', hair: '#d8d4cc', tache: true, tacheC: '#d8d4cc', glasses: true, costume: { base: '#33313f', shirt: '#ffffff', collar: '#ffffff', cravat: '#7a48a0', buttons: '#c8b070' }, sleeve: '#33313f', legC: '#33313f' });
  const OVER = mk('overarm', { seed: 754, hat: 'flatcap', hatC: '#2a4a8a', hair: '#8a4a22', tache: true, tacheC: '#8a4a22', costume: { base: '#f0ead8', braces: '#2a4a8a', trousers: '#e8dfc6' }, sleeve: '#f0ead8', legC: '#d8caa4' });
  const BASE = mk('slugger', { seed: 761, hat: 'flatcap', hatC: '#c8302e', hair: '#3a2416', costume: { base: '#f2f0ea', vstripes: '#c8302e', belt: '#24407c', trousers: '#f2f0ea' }, sleeve: '#f2f0ea', legC: '#c8302e' }); BP.capBill(THREE, BASE, { color: '#c8302e' });
  for (const c of [BRI, MATE, KEEP]) P.pads(X, c); P.mitts(X, KEEP); P.gloves(X, BRI, '#e2ddd0', 0.05);
  for (const c of [BRI, MATE]) BP.uniform(THREE, c, { text: 'NZ', fs: 120, y: 200, color: BRN, stroke: '#efe0b8', pin: false });
  for (const [c, n] of [[CAP, 'captain'], [UMP, 'umpire'], [BRI, 'brian'], [KEEP, 'keeper'], [PM, 'pm']]) c.setTalk(wordsTrack(WORDS, n));

  // ================= PROPS =================
  const add = (g) => X.addProp(g), BAT = add(P.bat(X)), BAT2 = add(P.bat(X)), BALL = add(P.ball(X, 0.085)), BOOK = add(P.rules(X)), STAMP = add(P.stampTool(X)), POSTS = add(P.posts(X)), RB = add(P.rugbyBall(X, 0.14)), ARC = add(P.arc(X, 34, 0.03)), SLUG = add(BP.bat(THREE));
  const camR = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), UPV = V(0, 1, 0);
  const right = () => camR.setFromMatrixColumn(cam.matrixWorld, 0);
  // a bat in a hand: ang 0 = blade straight down, + = blade out to the viewer's right, PI = up
  const batIn = (b, c, side, ang, near = 0.07) => { c.handWorld(side, v1); right(); const dir = v2.copy(camR).multiplyScalar(Math.sin(ang)).addScaledVector(UPV, -Math.cos(ang)); const to = V(0, 0, 0).copy(cam.position).sub(v1).normalize(); const top = v1.clone().addScaledVector(dir, -0.13).addScaledVector(to, near); P.holdBat(b, top, top.clone().add(dir), cam); };
  const batFree = (b, p, ang) => { right(); const dir = V(0, 0, 0).copy(camR).multiplyScalar(Math.sin(ang)).addScaledVector(UPV, -Math.cos(ang)); const top = p.clone().addScaledVector(dir, -0.46); P.holdBat(b, top, top.clone().add(dir), cam); };
  const ballAt = (x, y, z, turn = 0, o = BALL) => { o.visible = true; o.position.copy(W(x, y, z)); (o.userData.spin || o).rotation.x = turn; };
  const ballIn = (c, side, dy = 0.05) => { BALL.visible = true; c.handWorld(side, BALL.position); BALL.position.y += dy; v2.copy(cam.position).sub(BALL.position).normalize(); BALL.position.addScaledVector(v2, 0.07); };

  // ================= SHOT HELPERS =================
  let lastScore = ''; const score = (l) => { const k = l.join('/'); if (k !== lastScore) { lastScore = k; D.score(l); } };
  const S1 = ['1 BALL LEFT', 'AUSTRALIA|235', 'NEW ZEALAND|229', 'TO TIE|6', 'BALLS|1'], S2 = ['6 RUNS TO TIE', 'AUSTRALIA|235', 'NEW ZEALAND|229', 'NEEDED|6', 'BALLS|1'], S3 = ['AUSTRALIA WIN', 'AUSTRALIA|235', 'NEW ZEALAND|229', 'BALLS|0'];
  const pre = (o) => (t) => { const m = o.mood || 'idle', l = typeof o.crowd === 'function' ? o.crowd(t) : (o.crowd ?? 0.45); D.crowd(l, m); score(o.board || S1); for (const s of D.stumps) s.userData.rest(); };
  const cf = (place, t0, type, fn) => { const w = At(place), f = (s) => { const q = fn(t0 + s, s); return { p: w(...q.p), l: w(...q.l), fov: q.fov ?? 42, roll: q.roll || 0 }; }; f.sec = true; f.type = type; return f; };
  const opt = (o) => { const place = o.place || 'mcg'; return { place, env: place === 'mcg' || place === 'village' ? 'day' : 'in', pre: place === 'mcg' ? pre(o) : place === 'village' ? () => VG.userData.crowd(o.mood || 'clap', o.crowd ?? 0.7) : undefined }; };
  const run = (place, act, dz = 0) => (u, t) => { where = place; DZ = dz; BALL.scale.setScalar(1.2); BALL.userData.spin.rotation.set(0, 0, 0); act(t, u); for (const c of [BRI, MATE, KEEP]) P.trackPads(c, cam); };
  // free camera
  const C = (t0, type, camf, act, o = {}) => { const q = opt(o); shot(t0, q.env, cf(q.place, t0, type, camf), run(q.place, act), { place: q.place, noFit: true, dofType: type, pre: q.pre, focusOn: o.focusOn, glide: o.glide, xf: o.xf }); };
  // every held shot arcs slowly round its subject, alternating sides, and eases in: the crowd slides past behind them
  let arcN = 0; const arcing = (f, rate) => { const sg = arcN++ % 2 ? -1 : 1, g = (s) => { const q = f(s), a = sg * rate * (s - 1.0) * Math.PI / 180, dx = q.p.x - q.l.x, dz = q.p.z - q.l.z, c = Math.cos(a), n = Math.sin(a), k = 1 - 0.012 * Math.min(s, 5); return { ...q, p: V(q.l.x + (dx * c + dz * n) * k, q.l.y + (q.p.y - q.l.y) * k, q.l.z + (dz * c - dx * n) * k) }; }; g.sec = f.sec; g.type = f.type; return g; };
  // held framing: target point, width in metres, yaw (0 = camera on +z, -90 = camera on -x)
  const H = (t0, tg, w, yaw, elev, fov, bursts, act, o = {}) => { const q = opt(o), dz = o.dz || 0, wp0 = At(q.place), wp = (x, y, z) => wp0(x, y, z + dz); shot(t0, q.env, arcing(hold(t0, { tg: wp(...tg), w, yaw, elev, fov }, bursts.map(b => ({ ...b, ...(b.tg ? { tg: wp(...b.tg) } : {}) })), { push: o.push ?? 0.004, type: o.type }), o.arc ?? 3.4), run(q.place, act, dz), { place: q.place, noFit: true, pre: q.pre, dofType: o.type, focusOn: o.focusOn, glide: o.glide, xf: o.xf }); };
  const st = (c, x, z, ry, pose, ex, t, o = {}) => c.place(cam, W(x, o.y ?? 0, z), ry, pose, ex, t, o);
  // a crouch of depth k (feet stay on the ground), hands in screen space for the crouched body
  const crouch = (c, x, z, ry, k, ex, t, o = {}) => { const d = 0.36 * k, th = (o.lean || 0) * k, fy = (x) => (0.05 + d - x * Math.sin(th)) / Math.cos(th); c.place(cam, W(x, 0, z), ry, 'idle', ex, t, { still: true, fl: [-0.11 - 0.14 * k, fy(-0.11 - 0.14 * k), 0.2 * k], fr: [0.11 + 0.12 * k, fy(0.11 + 0.12 * k), -0.2 * k], hl: o.hl, hr: o.hr }); c.body.position.y = -d; c.body.rotation.z = (o.lean || 0) * k; c.root.updateMatrixWorld(true); };
  // the underarm ball, let go at `rel`; sd -1 rolls it to the viewer's left, 1 to the right
  const underarm = (c, t, rel, x, z, ry, ex, sd = -1) => { const k = ease(rel - 0.6, rel - 0.28, t) * (1 - 0.55 * ease(rel + 0.7, rel + 1.3, t)), a = ease(rel - 0.28, rel + 0.02, t), f = ease(rel + 0.02, rel + 0.3, t);
    const h = [sd * lerp(lerp(-0.5, 0.52, a), 0.66, f), lerp(lerp(0.95, 0.36, Math.sin(Math.min(1, a * 1.0) * Math.PI / 2)), 0.98, f), 0.28], o2 = [-sd * 0.36, 1.0, 0.1]; crouch(c, x, z, ry, k, ex, t, { lean: -sd * 0.26, [sd < 0 ? 'hl' : 'hr']: h, [sd < 0 ? 'hr' : 'hl']: o2 }); };
  const br = (t, k = 1) => Math.sin(t * 2.6) * 0.03 * k;
  // Brian ready with the bat, tapping
  const ready = (c, b, x, z, ry, ex, t, o = {}) => { const tap = Math.max(0, Math.sin(t * 5.2)) * 0.12; st(c, x, z, ry, 'idle', ex, t, { still: false, look: 0.5, hr: [0.16, 0.98 + tap * 0.3, 0.32], hl: [0.05, 1.08 + tap * 0.3, 0.3], ...o }); batIn(b, c, 'r', o.ang ?? (0.42 + tap)); };

  // ================= 0 HOOK =================
  { const so = T(0, 'so') - 0.06, an = T(0, 'And') - 0.06, sm = T(0, 'smash');
    const bz = (t) => lerp(-1.62, -3.0, clamp((t + 0.12) / 2.15)), rl = (t) => { const z = bz(t), y = 0.085 + 0.2 * (1 - ease(-0.2, 0.12, t)); ballAt(-0.3, y, z, -z / 0.085); };
    H(0, [0, 1.22, -2.2], 2.5, -78, 5, 36, [{ T: 0.7, f: 30, w: 2.46 }], (t) => { underarm(TREV, t, -0.02, 0.1, -1.32, -2.2, [[0, 'focus'], [0.9, 'worried']], -1); rl(t); st(BRI, 0.35, -3.12, 0.3, 'idle', [[0, 'shock'], [1.2, 'angry']], t, { still: true, hr: [0.24, 1.12 + br(t), 0.3], hl: [0.12, 1.2 + br(t), 0.3] }); batIn(BAT, BRI, 'r', 0.62 + 0.1 * Math.sin(t * 6)); }, { crowd: 0.6, mood: 'idle', type: 'fs' });
    // from behind the ball: he winds up for a huge hit, and the ball just dribbles into his bat
    C(so, 'fs', (t, s) => ({ p: [0.12, 0.34 + 0.05 * s, 0.35 - 0.42 * s], l: [0.2, 1.1 + 0.04 * s, -2.9], fov: 50 }), (t) => { const k = clamp((t - so) / (sm + 0.02 - so)), z = lerp(-0.95, -2.62, k), up = 1 - ease(sm - 0.5, sm - 0.08, t); ballAt(0.02, 0.085, z, -z / 0.085);
      st(BRI, 0.42, -2.95, 0.1, 'idle', [[0, 'surprised'], [sm - 0.35, 'worried'], [sm + 0.05, 'angry']], t, { still: true, hr: [lerp(0.0, 0.42, up), lerp(0.88, 1.7, up), 0.32], hl: [lerp(-0.08, 0.26, up), lerp(1.0, 1.66, up), 0.3] }); batIn(BAT, BRI, 'r', lerp(-0.12, 2.45, up)); }, { crowd: 0.6, mood: 'cheer', focusOn: BRI });
    H(an, [0.08, 1.52, -1], 2.2, 8, 3, 36, [{ T: T(0, 'legal') - an - 0.06, f: 14, w: 1.95 }], (t) => { const k = ease(an, an + 0.25, t); st(UMP, -0.18, -1, 0.2, t > T(0, 'legal') - 0.08 ? 'shrug' : 'idle', [[0, 'bored'], [T(0, 'legal') - 0.1, 'smug']], t, { still: true, ...(t > T(0, 'legal') - 0.08 ? {} : { hr: [0.3, 1.0 + 0.2 * k, 0.4], hl: [-0.24, 0.9, 0.2] }) }); st(BRI, 0.55, -1.75, -0.4, 'head', 'shock', t, {}); }, { focusOn: UMP, crowd: 0.8, mood: 'boo', type: 'ms' });
    fx(sm + 0.02, 'dust', () => At('mcg')(0.15, 0.06, -2.6), 0.5); }

  // ================= 1 STAKES =================
  { const a = TB(1) - 0.05, b = T(1, 'fifty') - 0.08, c = T(1, 'and') - 0.05;
    C(a, 'ws', (t, s) => ({ p: [lerp(8, 10.5, ease(0, 2.1, s)), 2.0 + 0.6 * ease(0, 2.1, s), lerp(6, -16, ease(0, 2.1, s))], l: [15.2, lerp(9.5, 12.0, ease(0, 2, s)), -60], fov: 36 }), () => {}, { crowd: 0.7, mood: 'cheer', xf: true });
    C(b, 'ws', (t, s) => ({ p: [-26 + 4.5 * s, 2.4 + s * 0.3, -34], l: [-34 + 5.0 * s, 5.0 + s * 0.4, -62], fov: 34 }), () => {}, { crowd: 1, mood: 'cheer' });
    H(c, [0.1, 1.25, -2.9], 2.45, 4, 3, 36, [{ T: T(1, 'catch') - c - 0.15, f: 18, w: 2.2 }], (t) => { const y = t > T(1, 'catch') - 0.1; ready(BRI, BAT, -0.42, -2.9, 0.2, y ? 'grin' : 'focus', t); st(MATE, 0.62, -3.3, -0.3, y ? 'cheer' : 'hips', y ? 'grin' : 'worried', t, {}); }, { focusOn: BRI, crowd: 0.8, mood: 'cheer', type: 'ms' }); }

  // ================= 2 SIX =================
  { const a = TB(2) - 0.05, b = T(2, 'And') - 0.05, w1 = T(2, 'one', 2) - 0.1, s0 = T(2, 'Smash'), o = T(2, 'right') - 0.02, e = T(2, 'without') - 0.12;
    C(a, 'ms', (t, s) => ({ p: [6.2 + 0.42 * s, 1.0, 14.2 - 0.3 * s], l: [8.35, 1.95, 4], fov: 40 }), (t) => { ready(BRI, BAT, 7.25, 10.9, -0.1, [[0, 'worried'], [T(2, 'runs') - 0.05, 'focus']], t, {}); }, { focusOn: BRI, crowd: 0.6, board: S2, mood: 'cheer' });
    // the bowler comes at you: an ordinary overarm ball, bouncing
    H(b, [0.1, 1.15, -1], 2.5, 6, 2, 38, [{ T: w1 - b - 0.2, f: 24, w: 2.1 }], (t) => { const k = clamp((t - w1 + 0.42) / 0.5), rn = ease(b, w1 - 0.4, t); st(TREV, lerp(0.6, 0.1, rn), lerp(-5, -1.2, rn), 0, k > 0.02 ? 'throw' : 'run', 'focus', t, { k, still: true, dist: rn * 3.8, dir: 0 }); if (k < 0.72) ballIn(TREV, 'r', 0.04); else { const q = clamp((t - w1 - 0.0) / 0.5); ballAt(lerp(0.3, 0.05, q), Math.abs(lerp(1.35, 0.1, Math.min(1, q * 1.6))) + (q > 0.62 ? Math.sin((q - 0.62) / 0.38 * 1.6) * 0.5 : 0), lerp(-0.8, 1.6, q), q * 9); } }, { focusOn: TREV, crowd: 0.7, type: 'fs' });
    // SMASH
    const s1 = s0 - 0.42, sw = (t) => ease(s0 - 0.16, s0 + 0.12, t);
    H(s1, [0.05, 1.3, -2.9], 2.05, 10, 1, 40, [], (t) => { const k = sw(t); st(BRI, 0.05, -2.9, 0.1, 'idle', [[0, 'focus'], [s0 + 0.02, 'grin']], t, { still: true, hr: [lerp(0.45, -0.42, k), lerp(1.6, 1.75, k) - 0.75 * Math.sin(k * Math.PI), 0.38], hl: [lerp(0.3, -0.5, k), lerp(1.66, 1.6, k) - 0.7 * Math.sin(k * Math.PI), 0.34] }); batIn(BAT, BRI, 'r', lerp(2.5, -2.6, k)); const q = (t - s0) / 0.42, p = q < 0 ? [lerp(-1.5, -0.12, clamp(1 + (t - s0) / 0.34)), 0.35 + 0.3 * clamp(1 + (t - s0) / 0.34), -2.4] : [-0.12 - 1.3 * q, 0.65 + 3.2 * q, -2.4 + 0.6 * q]; ballAt(...p, t * 20); }, { focusOn: BRI, crowd: 0.8, mood: 'cheer', type: 'fs' });
    fx(s0 + 0.02, 'impact', () => At('mcg')(-0.12, 0.72, -2.3), 0.8);
    const fl0 = o, fl1 = T(2, 'bounce') + 0.12, path = (k) => V(lerp(0, -19, k), 1.2 + 25 * k * (1 - k) * 1.35 + 6.2 * k, lerp(-4, -74, k)), kf = (t) => { const u = clamp((t - fl0 + 0.1) / (fl1 - fl0 + 0.1)); return u * 0.9 + 0.1 * u * u; };
    C(o, 'ws', (t, s) => { const k = kf(t), b0 = path(k), c0 = path(Math.max(0, k - 0.1)); return { p: [c0.x * 0.8 + 1.0, Math.max(1.8, c0.y * 0.62), lerp(4, -50, ease(0, 1, k))], l: [b0.x, b0.y * lerp(0.8, 1, k), b0.z - 4], fov: lerp(48, 34, k) }; }, (t) => { const k = kf(t), b0 = path(k); BALL.scale.setScalar(lerp(1.6, 4.2, k)); ballAt(b0.x, b0.y, b0.z, t * 18); ARC.visible = true; ARC.position.copy(W(0, 0, 0)); ARC.children.forEach((m, i) => m.scale.setScalar(2 + i * 0.16)); ARC.userData.show(u => path(u), k - 0.02); }, { crowd: 1, mood: 'cheer' }); }

  // ================= 3 THE BATSMAN =================
  { const a = TB(3) - 0.05, n = T(3, 'from') - 0.08, r = T(3, 'He') - 0.06, k0 = T(3, 'he', 2) - 0.08, kk = T(3, 'kick') + 0.0, d = T(3, 'dying') - 0.05;
    H(a, [0.05, 1.05, -2.6], 2.5, -16, 2, 36, [{ T: T(3, 'Brian') - a - 0.2, f: 24, w: 1.75, tg: [0.05, 1.3, -2.6] }], (t) => ready(BRI, BAT, 0, -2.6, 0.0, [[0, 'focus'], [T(3, 'Brian') - 0.05, 'smug']], t), { focusOn: BRI, crowd: 0.7, mood: 'cheer', type: 'fs' });
    H(n, [0.05, 1.42, -2.6], 1.5, 14, 0, 36, [], (t) => { st(BRI, 0, -2.6, 0.1, 'wave', 'grin', t, { still: true }); BAT.visible = false; }, { focusOn: BRI, glide: true, crowd: 0.9, mood: 'cheer', type: 'ms' });
    const X0 = -8, rx = (t) => lerp(-24, -15.5, clamp((t - r) / (k0 - r)));
    C(r, 'fs', (t, s) => ({ p: [X0 + 0.9, 1.15, rx(t) + 4.4], l: [X0 + 0.05, 1.1, rx(t)], fov: 42 }), (t) => { const z = rx(t); POSTS.visible = true; POSTS.position.copy(W(X0, 0, -36)); st(RUG, X0, z, 0, 'run', 'grin', t, { still: true, dir: 0, dist: (z + 24) * 0.55, hl: [-0.1, 1.12, 0.34] }); RUG.handWorld('l', RB.position); RB.visible = true; RB.scale.setScalar(1.15); RB.rotation.set(0, 0, 0.9); v2.copy(cam.position).sub(RB.position).normalize(); RB.position.addScaledVector(v2, 0.12); st(WAL[0], X0 - 1.0, z - 1.6, 0.1, 'run', 'angry', t, { still: true, dir: 0, dist: (z + 23.6) * 0.55, hr: [0.5, 1.4, 0.4] }); st(WAL[1], X0 + 1.05, z - 2.5, -0.1, 'run', 'shock', t, { still: true, dir: 0, dist: (z + 23.2) * 0.55, hl: [-0.5, 1.3, 0.4] }); }, { focusOn: RUG, crowd: 1, mood: 'cheer', xf: true });
    // the kick, seen from low behind the ball: up between the posts
    const kp = (u) => V(lerp(X0 + 0.25, X0 + 0.1, u), 0.2 + 6.2 * u - 1.0 * u * u, lerp(-14.4, -37, u));
    C(k0, 'fs', (t, s) => { const u = clamp((t - kk) / 1.0); return { p: [X0 + 0.55, 0.75, -9.9 - 0.3 * s], l: [X0 - 0.16, 1.95 + 1.6 * ease(0, 1, u), -20], fov: 48 }; }, (t) => { const u = (t - kk) / 0.95, q = ease(kk - 1.0, kk - 0.06, t), f = ease(kk - 0.1, kk + 0.08, t) * (1 - ease(kk + 0.4, kk + 0.75, t)); POSTS.visible = true; POSTS.position.copy(W(X0, 0, -31)); st(RUG, lerp(X0 - 1.15, X0 - 0.35, q), -14.6, 0.2, q > 0.02 && q < 0.98 ? 'run' : 'idle', [[0, 'focus'], [kk + 0.25, 'shock']], t, { still: true, dir: Math.PI / 2, dist: q, ...(f > 0.02 ? { fr: [0.15 + 0.4 * f, 0.05 + 0.62 * f, 0.3 * f], hl: [-0.55, 1.3, 0.1], hr: [0.3, 1.5, 0.1] } : {}) });
      RB.visible = true; RB.scale.setScalar(1.3); if (u < 0) { RB.position.copy(W(X0 + 0.25, 0.24, -14.4)); RB.rotation.set(0, 0, 0.15); } else { const p = kp(clamp(u)); RB.scale.setScalar(1.3 + 1.2 * clamp(u)); RB.position.copy(W(p.x, p.y, p.z)); RB.rotation.set(t * 16, 0, 0.15); } }, { crowd: 1, mood: 'cheer', focusOn: RUG });
    fx(kk + 0.03, 'dust', () => At('mcg')(X0 + 0.25, 0.1, -14.2), 0.7);
    H(d, [X0 + 0.1, 1.45, -20], 2.6, 6, 3, 38, [], (t) => { POSTS.visible = true; POSTS.position.copy(W(X0, 0, -34)); const j = Math.abs(Math.sin((t - d) * 7)) * 0.16; st(RUG, X0 - 0.05, -20, 0, 'cheer', 'laugh', t, { y: j, still: true }); st(WAL[0], X0 + 0.95, -20.9, -0.2, 'head', 'sad', t, {}); st(WAL[1], X0 - 1.05, -21.2, 0.2, 'slump', 'sad', t, {}); }, { focusOn: RUG, crowd: 1, mood: 'cheer', type: 'fs' });
    fx(d + 0.15, 'sparkle', () => At('mcg')(X0 - 0.5, 2.3, -19.8), 0.9); }

  // ================= 4 THE CAPTAIN =================
  { const a = TB(4) - 0.05, b = T(4, 'The', 1), r = T(4, 'bowler') - 0.14, s = T(4, 'So') - 0.06, j = T(4, 'Just') - 0.1, gr = T(4, 'ground');
    H(a, [0.1, 1.3, 3], 2.0, 10, 2, 36, [{ T: T(4, 'risk') - a - 0.2, f: 18, w: 1.65 }], (t) => { const w = (t - a) * 0.16; st(CAP, -0.25 + w, 3, 0.2, 'idle', [[0, 'sceptical'], [T(4, 'risk') - 0.1, 'worried']], t, { look: 1.3, hr: [0.1, 1.42 + 0.03 * Math.sin(t * 9), 0.36], hl: [-0.25, 0.98, 0.0] }); ready(BRI, BAT, 1.0, -1.6, -0.2, 'grin', t); }, { focusOn: CAP, crowd: 0.7, mood: 'cheer', xf: true, type: 'ms' });
    H(r, [0.0, 1.1, 6], 2.1, -14, 2, 36, [{ T: T(4, 'Trevor') - r - 0.15, f: 18, w: 1.6, tg: [0, 1.25, 6] }], (t) => { const q = ((t - r) * 1.7) % 1, up = Math.sin(q * Math.PI), wv = t > T(4, 'Trevor') - 0.1; st(TREV, 0, 6, 0.1, 'idle', wv ? 'happy' : 'neutral', t, { still: true, hr: [0.3, 1.0 + 0.05 * up, 0.35], hl: wv ? [-0.45 + 0.07 * Math.sin(t * 12), 1.75, 0.1] : [-0.28, 0.75, 0.05] }); ballIn(TREV, 'r', 0.06 + 0.36 * up); }, { focusOn: TREV, crowd: 0.6, type: 'ms' });
    const two = (t, x) => { const talk = t > j; st(TREV, 0.42, 6, -0.2, 'hold', [[0, 'neutral'], [s + 0.3, 'surprised'], [T(4, 'along') - 0.05, 'sceptical'], [gr, 'shock']], t, { still: true }); ballIn(TREV, 'r', 0.05); if (!talk) return; };
    H(s, [0.0, 1.12, 6], 2.5, -4, 2, 36, [], (t) => { const k = clamp((t - s) / (j - s - 0.05)), x = lerp(-1.75, -0.36, k); two(t); if (k < 1) st(CAP, x, 5.95, Math.PI / 2, 'walk', 'smug', t, { still: true, dir: Math.PI / 2, dist: (x + 1.75) * 1.0 }); else st(CAP, x, 5.95, 0.4, 'idle', 'smug', t, {}); }, { focusOn: TREV, crowd: 0.5, type: 'fs', glide: true });
    H(j, [0.02, 1.3, 6], 1.85, 6, 2, 36, [], (t) => { two(t); const k = ease(T(4, 'roll') - 0.1, gr, t); st(CAP, -0.36, 5.95, 0.5, 'idle', [[0, 'smug'], [gr + 0.1, 'grin']], t, { still: true, hr: [0.12 + 0.42 * k, 1.15 - 0.24 * Math.sin(k * Math.PI) + 0.1 * k, 0.42], hl: [-0.3, 1.0, 0.05] }); }, { focusOn: CAP, glide: true, crowd: 0.4, type: 'ms' }); }

  // ================= 5 THE UMPIRE =================
  { const a = TB(5) - 0.05, l = T(5, 'Last') - 0.1, y = T(5, 'You\'re') - 0.1;
    H(a, [0.05, 1.15, 0], 2.5, 12, 2, 36, [], (t) => { const k = clamp((t - a) / 1.3), x = lerp(-1.7, -0.45, k); if (k < 1) st(UMP, x, 0, Math.PI / 2, 'walk', 'worried', t, { still: true, dir: Math.PI / 2, dist: x + 1.7 }); else st(UMP, x, 0, 0.4, 'stop', 'worried', t, { still: true }); ready(BRI, BAT, 0.6, -0.15, -0.3, [[0, 'focus'], [a + 1.0, 'surprised']], t, {}); }, { dz: 2.5, focusOn: UMP, crowd: 0.5, type: 'fs', xf: true });
    H(l, [-0.32, 1.42, 0], 1.5, 4, 1, 36, [], (t) => { const u = t > T(5, 'Underarm') - 0.08; st(UMP, -0.45, 0, 0.3, u ? 'idle' : 'pointup', u ? 'worried' : 'focus', t, { still: true, ...(u ? { hr: [0.2 + 0.3 * ease(T(5, 'Underarm'), T(5, 'Underarm') + 0.45, t), 0.95, 0.42], hl: [-0.26, 1.0, 0.1] } : {}) }); ready(BRI, BAT, 0.6, -0.4, -0.3, u ? 'shock' : 'surprised', t, {}); }, { dz: 2.5, focusOn: UMP, crowd: 0.4, type: 'ms', glide: true });
    H(y, [0.5, 1.45, -0.15], 1.4, -4, 0, 36, [], (t) => { st(BRI, 0.45, -0.2, 0, 'shrug', 'laugh', t, { still: false }); st(UMP, -0.5, -0.5, 0.3, 'hold', 'worried', t, {}); }, { dz: 2.5, focusOn: BRI, crowd: 0.4, type: 'ms' }); }

  // ================= 6 THE KEEPER =================
  { const a = TB(6) - 0.05, sh = T(6, 'shaking') - 0.15, n = T(6, 'No') - 0.1, dn = T(6, 'Don\'t') - 0.1;
    H(a, [0.1, 0.95, -6.3], 2.7, -10, 4, 38, [{ T: sh - a - 0.3, f: 26, w: 1.9, tg: [0.05, 1.22, -6.6] }], (t) => { const k = 1 - ease(a + 0.5, a + 1.0, t); if (k > 0.02) crouch(KEEP, 0, -6.6, 0.1, k, [[0, 'focus'], [a + 0.6, 'surprised']], t, { hl: [-0.16, 0.86, 0.36], hr: [0.16, 0.86, 0.36] }); else st(KEEP, 0, -6.6, 0.1, 'shake', 'sad', t, { still: true, hl: [-0.4, 0.95, 0.2], hr: [0.4, 0.95, 0.2] }); }, { focusOn: KEEP, crowd: 0.5, type: 'fs', xf: true });
    H(n, [0, 1.42, -6.6], 1.55, 5, 1, 36, [{ T: dn - n, f: 14, w: 1.35 }], (t) => { const w = t < dn; st(KEEP, 0, -6.6, 0, w ? 'shake' : 'idle', w ? 'angry' : 'shock', t, { still: true, ...(w ? { hr: [0.36 + Math.sin(t * 11) * 0.1, 1.42, 0.42], hl: [-0.3, 0.95, 0.1] } : { hl: [-0.42, 1.38 + Math.sin(t * 13) * 0.05, 0.42], hr: [0.42, 1.38 - Math.sin(t * 13) * 0.05, 0.42] }) }); }, { focusOn: KEEP, crowd: 0.5, type: 'ms', glide: true }); }

  // ================= 7 THE LAST BALL =================
  { const a = TB(7) - 0.05, rel = T(7, 'The') + 0.1, b = T(7, 'ball') + 0.05, c = T(7, 'Brian') - 0.12, bl = T(7, 'blocks') + 0.0, d = T(7, 'and') - 0.05, th = T(7, 'throws');
    H(a, [0.0, 1.0, 5], 2.4, 14, 3, 37, [{ T: rel - 0.6 - a, f: 20, w: 2.05, tg: [0.1, 0.8, 5.2] }], (t) => { const k = clamp((t - a) / (rel - 0.6 - a)); if (k < 1) { st(TREV, -0.5 + 0.5 * k, lerp(3.4, 5, k), 0.3, 'walk', 'worried', t, { still: true, dir: 0.2, dist: k * 1.7, hr: [0.26, 0.95, 0.3] }); } else underarm(TREV, t, rel, 0, 5, 0.1, 'focus', 1); const q = clamp((t - rel) / 0.5); if (t < rel) ballIn(TREV, 'r', -0.02); else ballAt(0.62 + 0.55 * q, 0.085 + 0.14 * (1 - ease(0, 0.2, q)), 5.25 + 0.75 * q, q * 14); }, { focusOn: TREV, crowd: 0.25, type: 'fs', xf: true });
    // right down beside the ball as it trundles
    const bz = (t) => lerp(3.4, -2.35, 1 - (1 - clamp((t - b) / (bl - b))) ** 1.35);
    C(b, 'fs', (t, s) => { const z = Math.max(bz(t), -1.2); return { p: [-0.3, 0.32, z + 1.35], l: [0.17, 0.62, z - 1.2], fov: 46 }; }, (t) => { const z = bz(t); ballAt(0.02, 0.085, z, -z / 0.085); st(BRI, 0.42, -2.95, 0.1, 'idle', 'angry', t, { still: true, hr: [0.12, 1.0, 0.32], hl: [0.0, 1.08, 0.3] }); batIn(BAT, BRI, 'r', 0.15); }, { crowd: 0.2, focusOn: null });
    H(c, [0.15, 1.0, -2.9], 2.1, 8, 3, 37, [], (t) => { const k = ease(bl - 0.2, bl, t), z = t < bl ? lerp(-1.4, -2.55, clamp((t - c) / (bl - c))) : -2.55 + 0.3 * ease(bl, bl + 0.4, t); ballAt(-0.08, 0.085, z, -z / 0.085); st(BRI, 0.25, -2.95, 0.1, 'slump', 'angry', t, { still: true, hr: [lerp(0.2, -0.05, k), 0.86, 0.36], hl: [lerp(0.05, -0.15, k), 0.95, 0.34] }); batIn(BAT, BRI, 'r', lerp(0.3, -0.15, k)); }, { focusOn: BRI, crowd: 0.3, type: 'fs' });
    H(d, [0.42, 1.25, -2.9], 2.6, -6, 2, 38, [], (t) => { const w = clamp((t - th + 0.05) / 0.22), u = clamp((t - th - 0.12) / 0.95), g = t > th + 0.12; st(BRI, -0.2, -2.95, 0.1, u > 0.75 ? 'hips' : 'idle', 'angry', t, { still: true, ...(u > 0.75 ? {} : { hr: [lerp(-0.2, 0.62, w), lerp(1.3, 1.6, Math.sin(w * Math.PI / 2)), 0.3], hl: [-0.35, 1.05, 0.1] }) }); ballAt(-0.55, 0.085, -2.4, 0); if (!g) batIn(BAT, BRI, 'r', lerp(-1.4, 2.2, w)); else { const y = 1.35 + 2.0 * u - 3.25 * u * u; batFree(BAT, W(0.35 + 0.72 * u, Math.max(0.1, y), -2.9 + 0.5 * u), 2.2 - 8.2 * Math.min(u, 1) + (u >= 1 ? 0 : 0)); } }, { focusOn: BRI, crowd: 0.5, mood: 'boo', type: 'fs', glide: true });
    fx(th + 1.02, 'dust', () => At('mcg')(1.05, 0.1, -2.4), 0.6); }

  // ================= 8 WIN AND BOO =================
  { const a = TB(8) - 0.05, b = T(8, 'and') - 0.05, s = T(8, 'starts') - 0.1;
    H(a, [0, 1.25, 6], 2.0, -8, 2, 36, [], (t) => { st(CAP, -0.42, 6, 0.2, 'cheer', 'grin', t, { y: Math.abs(Math.sin(t * 7)) * 0.05, still: true }); st(TREV, 0.42, 6, -0.2, 'hold', 'worried', t, { look: 1.3 }); }, { focusOn: CAP, crowd: 0.6, mood: 'boo', board: S3, type: 'ms' });
    C(b, 'ws', (t, q) => ({ p: [24 - 3.5 * q, 2.6, -30], l: [32 - 4.5 * q, 5.6 + 0.3 * q, -62], fov: 32 }), () => {}, { crowd: 1, mood: 'boo', board: S3 });
    C(s, 'ws', (t, q) => ({ p: [0.9 - 0.45 * q, 1.0, 9.6 - 0.6 * q], l: [0.1, 1.9, 0], fov: 44 }), (t) => { st(TREV, 0.05, 5.6, 0.2, 'cover', 'shock', t, {}); }, { focusOn: TREV, crowd: 1, mood: 'boo', board: S3 }); }

  // ================= 9 HOW =================
  { const a = TB(9) - 0.05, al = T(9, 'allowed');
    H(a, [0.02, 1.25, 0], 2.05, 6, 2, 36, [{ T: al - a - 0.25, f: 16, w: 1.95 }], (t) => { const k = ease(al - 0.2, al, t); st(BRI, 0.48, 0, -0.3, 'shrug', 'angry', t, {}); st(UMP, -0.45, 0, 0.3, 'idle', [[0, 'worried'], [al - 0.1, 'smug']], t, { still: true, hr: [0.1, 0.9 + 0.22 * k, 0.42], hl: [-0.12, 0.9 + 0.22 * k, 0.42] }); if (k > 0) { BOOK.visible = true; BOOK.userData.page('both'); BOOK.scale.setScalar(0.8); v1.copy(W(-0.45, 0.72 + 0.4 * k, 0)); v2.copy(cam.position).sub(v1).setY(0).normalize(); BOOK.position.copy(v1).addScaledVector(v2, 0.3); BOOK.rotation.set(-0.12, Math.atan2(v2.x, v2.z), 0); } }, { dz: 2.5, focusOn: UMP, crowd: 0.7, mood: 'boo', board: S3, type: 'ms', xf: true }); }

  // ================= 10 YOU SEE =================
  { const a = TB(10) - 0.05, e = T(10, 'everyone') - 0.1, un = T(10, 'underarm') + 0.05, ov = T(10, 'Then') - 0.06, ow = T(10, 'overarm'), n = T(10, 'but') - 0.06, cr = T(10, 'crossed'), ru = T(10, 'The', 1), r = T(10, 'rules') - 0.16, w = T(10, 'warn') - 0.14; const VO = { place: 'village' };
    const tossX = (t, rel, x0, x1, z0, z1) => { const u = clamp((t - rel) / 0.8); ballAt(lerp(x0, x1, u), 0.085 + (1 - Math.min(1, u * 3)) * 0.2, lerp(z0, z1, u), -u * 22); return u; };
    H(a, [0.0, 1.2, -1.2], 4.2, -30, 6, 40, [{ T: 0.4, f: 40, w: 3.6 }], (t) => { const rel = a + 1.25; underarm(OLDB, t, rel, -1.35, 0.1, 0.2, 'grin', 1); if (t < rel) ballIn(OLDB, 'r', -0.02); else tossX(t, rel, -0.7, 1.2, 0.0, -1.6); ready(OLDT, BAT2, 1.45, -2.0, -0.2, 'focus', t, { ang: -0.35 }); }, { ...VO, focusOn: null, crowd: 0.8, type: 'ws', xf: true });
    H(e, [0.0, 0.98, 1.5], 2.5, -14, 3, 38, [], (t) => { underarm(OLDB, t, un, -0.3, 1.5, 0.1, [[0, 'focus'], [un + 0.1, 'grin']], 1); if (t < un) ballIn(OLDB, 'r', -0.02); else ballAt(0.35 + (t - un) * 1.9, 0.1, 1.6 + (t - un) * 0.6, t * 14); }, { ...VO, focusOn: OLDB, crowd: 0.8, type: 'fs' });
    H(ov, [0.05, 1.15, 1.5], 2.6, 8, 2, 38, [], (t) => { const k = clamp((t - ow + 0.16) / 0.5), rn = ease(ov, ow - 0.1, t); st(OVER, 0, lerp(0.2, 1.3, rn), 0, k > 0 ? 'throw' : 'run', 'focus', t, { k, still: true, dir: 0, dist: rn * 1.2 }); if (k < 0.75) ballIn(OVER, 'r', 0.05); else { const u = clamp((t - ow - 0.2) / 0.55); ballAt(0.2 + 0.1 * u, u < 0.6 ? lerp(1.5, 0.1, u / 0.6) : 0.1 + (u - 0.6) * 1.6, 1.8 + 2.6 * u, t * 18); } }, { ...VO, focusOn: OVER, crowd: 0.9, mood: 'cheer', type: 'fs' });
    const book = (t, c, x, z, pg, y = 1.0, sc = 1.15, near = 0.34, stamped = false, ks = 1) => { BOOK.visible = true; BOOK.userData.page(pg, stamped, ks); BOOK.scale.setScalar(sc); v1.copy(W(x, y, z)); v2.copy(cam.position).sub(v1).setY(0).normalize(); BOOK.position.copy(v1).addScaledVector(v2, near); BOOK.rotation.set(-0.1, Math.atan2(v2.x, v2.z) + Math.sin(t * 1.7) * 0.03, Math.sin(t * 1.3) * 0.015); };
    H(n, [0, 1.3, 0.5], 1.42, -8, 2, 36, [{ T: cr - n - 0.1, f: 20, w: 1.26, tg: [0, 1.25, 0.5] }], (t) => { st(OLDU, 0, 0.5, 0, 'idle', [[0, 'neutral'], [cr - 0.05, 'surprised'], [cr + 0.6, 'sceptical']], t, { still: true, hl: [-0.42, 0.95, 0.42], hr: [0.42, 0.95, 0.42] }); book(t, OLDU, 0, 0.5, 'both'); }, { ...VO, focusOn: OLDU, crowd: 0.5, type: 'insert' });
    H(r, [-0.05, 1.3, 0.5], 1.3, 6, 2, 36, [], (t) => { st(OLDU, 0, 0.5, 0, 'nod', 'smug', t, { still: true, hl: [-0.42, 0.95, 0.42], hr: [0.42, 0.95, 0.42] }); book(t, OLDU, 0, 0.5, 'warn'); }, { ...VO, focusOn: OLDU, crowd: 0.5, type: 'insert', glide: true });
    H(w, [0.0, 1.25, 0.4], 2.2, -10, 2, 36, [], (t) => { st(OLDU, -0.45, 0.4, 0.3, 'wag', 'focus', t, { still: true }); ready(OLDT, BAT2, 0.55, 0.2, -0.3, [[0, 'surprised'], [T(10, 'first') - 0.1, 'worried']], t, { ang: 0.4 }); }, { ...VO, focusOn: OLDU, crowd: 0.7, type: 'ms' }); }

  // ================= 11 PHYSICS =================
  { const a = TB(11) - 0.05, bn = T(11, 'bounces'), g = T(11, 'get') - 0.05, un = T(11, 'underneath') + 0.05, r = T(11, 'A', 2) - 0.08, nv = T(11, 'never'), fl = T(11, 'floor');
    // side on: the ball drops, bounces up to bat height, and he gets under it. From the right of the frame to the left
    const f = (k) => { const x = lerp(1.75, 0.0, k), kb = 0.42; const y = k < kb ? lerp(2.1, 0.09, (k / kb) ** 1.4) : 0.09 + 0.93 * Math.sin((k - kb) / (1 - kb) * 1.62); return V(x, y, 0); };
    const kt = (t) => t < bn ? 0.42 * clamp((t - a - 0.1) / (bn - a - 0.1)) : 0.42 + 0.58 * clamp((t - bn) / (un - bn));
    const cz = 1.2; H(a, [0.22, 1.18, cz], 3.0, 0, 2, 38, [{ T: g - a, f: 34, w: 2.65, tg: [0.0, 1.2, cz] }], (t) => { const k = kt(t), hit = t - un, sw = ease(un - 0.45, un + 0.1, t), p = hit < 0 ? f(k) : V(3.2 * hit, 1.02 + 4.6 * hit, 0); ballAt(p.x, p.y, cz + 0.35, t * 8); ARC.visible = true; ARC.position.copy(W(0, 0, cz + 0.33)); ARC.children.forEach(m => m.scale.setScalar(0.75)); if (hit < 0) ARC.userData.show(f, k - 0.02); else ARC.userData.show(u => f(u), 1);
      st(BRI, -0.55, cz, 0.1, 'idle', [[0, 'focus'], [un, 'grin']], t, { still: true, hr: [lerp(-0.34, 0.1, sw), lerp(1.42, 1.34, Math.min(1, sw * 1.5)) - 0.4 * Math.sin(sw * Math.PI) + 0.45 * ease(un, un + 0.35, t), 0.36], hl: [lerp(-0.42, -0.05, sw), lerp(1.5, 1.42, Math.min(1, sw * 1.5)) - 0.4 * Math.sin(sw * Math.PI) + 0.45 * ease(un, un + 0.35, t), 0.34] }); batIn(BAT, BRI, 'r', lerp(-2.75, 1.25, sw) + 1.3 * ease(un, un + 0.35, t)); }, { crowd: 0.6, mood: 'cheer', focusOn: BRI, type: 'fs', xf: true });
    fx(bn + 0.02, 'dust', () => At('mcg')(f(0.42).x, 0.08, cz + 0.4), 0.7); fx(un + 0.02, 'impact', () => At('mcg')(0.02, 1.02, cz + 0.45), 0.6);
    const x2 = (t) => lerp(1.5, -0.15, clamp((t - r) / (fl + 0.1 - r)));
    H(r, [0.0, 0.95, cz], 2.55, 4, 1, 38, [], (t) => { const sw = ease(nv - 0.1, nv + 0.3, t), p = x2(t); ballAt(p, 0.085, cz + 0.35, 0); BALL.userData.spin.rotation.set(0, 0, -p / 0.085); st(BRI, -0.55, cz, 0.1, 'idle', [[0, 'focus'], [nv + 0.2, 'shock'], [fl, 'sad']], t, { still: true, hr: [lerp(-0.34, 0.5, sw), lerp(1.42, 1.02, Math.sin(sw * Math.PI)) + 0.2 * sw, 0.36], hl: [lerp(-0.42, 0.32, sw), lerp(1.5, 1.1, Math.sin(sw * Math.PI)) + 0.2 * sw, 0.34] }); batIn(BAT, BRI, 'r', lerp(-2.75, 2.0, sw)); }, { crowd: 0.4, focusOn: BRI, type: 'fs' }); }

  // ================= 12 BOWLING ALLEY =================
  { const a = TB(12) - 0.05, hr = T(12, 'home'), bl = T(12, 'ball'), U = AL.userData; BASE.name = 'slugger';
    C(a, 'fs', (t, s) => ({ p: [-0.6 + 0.4 * s, 0.75 + 0.12 * s, 2.7 - 0.45 * s], l: [0.12, 1.12, -3], fov: 46 }), (t) => { const sw = ease(hr - 0.05, hr + 0.3, t), z = t < hr + 0.1 ? lerp(1.6, -1.5, clamp((t - a) / (hr + 0.1 - a))) : lerp(-1.5, -11, clamp((t - hr - 0.1) / (bl - hr - 0.1))); if (t < bl) U.roll(-0.12, z); U.score(t > bl ? 'STRIKE!' : 'YOUR TURN!'); if (t > bl) U.strike(t - bl);
      st(BASE, 0.38, -1.7, 0.1, 'idle', [[0, 'focus'], [hr + 0.25, 'shock']], t, { still: true, hr: [lerp(0.42, -0.3, sw), 1.45 - 0.4 * Math.sin(sw * Math.PI), 0.38], hl: [lerp(0.3, -0.42, sw), 1.4 - 0.4 * Math.sin(sw * Math.PI), 0.36] });
      BASE.handWorld('r', v1); const an = lerp(0.35, -4.0, sw); right(); const dir = V(0, 0, 0).copy(camR).multiplyScalar(Math.sin(an)).addScaledVector(UPV, Math.cos(an)), to = V(0, 0, 0).copy(cam.position).sub(v1).normalize(); SLUG.visible = true; SLUG.scale.setScalar(1.15); SLUG.position.copy(v1).addScaledVector(dir, -0.1).addScaledVector(to, 0.07); SLUG.quaternion.setFromUnitVectors(UPV, dir); }, { place: 'alley', focusOn: BASE, xf: true }); }

  // ================= 13 BANNED, YELLOW =================
  { const a = TB(13) - 0.05, bn = T(13, 'banned'), p = T(13, 'And') - 0.05, q = T(13, 'It') - 0.1, h = T(13, 'He') - 0.08, au = T(13, 'Australia') - 0.1, ye = T(13, 'yellow'); const L0 = { place: 'lounge' };
    H(a, [-0.1, 1.24, 0], 1.3, 4, 2, 36, [], (t) => { const d0 = ease(bn - 0.3, bn, t), up = ease(bn + 0.14, bn + 0.62, t), on = t >= bn - 0.01; st(UMP, 0, 0, 0, 'idle', [[0, 'focus'], [bn, 'smug']], t, { still: true, hl: [-0.42, 0.92, 0.42], hr: [lerp(0.6, 0.1, d0) + 0.5 * up, lerp(1.6, 1.12, d0) + 0.35 * up, 0.5] });
      BOOK.visible = true; BOOK.userData.page('banned', on, 1); BOOK.scale.setScalar(1.15); v1.copy(W(0, 1.0, 0)); v2.copy(cam.position).sub(v1).setY(0).normalize(); BOOK.position.copy(v1).addScaledVector(v2, 0.34); BOOK.rotation.set(-0.1, Math.atan2(v2.x, v2.z), 0); const k = d0 * (1 - up); right(); STAMP.visible = t < bn + 0.64; STAMP.position.copy(BOOK.position).addScaledVector(camR, lerp(1.35, -0.2, k)).addScaledVector(v2, lerp(0.4, 0.07, k)); STAMP.position.y += lerp(0.5, 0.0, k); STAMP.rotation.set(Math.PI / 2 - 0.1, 0, 0); }, { dz: 2.5, focusOn: UMP, crowd: 0.8, mood: 'cheer', type: 'insert', xf: true });
    const tv = (t) => LG.userData.tv(((t - p) * 0.9 + 0.7) % 4);
    H(p, [0.0, 1.15, -1], 2.4, 18, 3, 38, [{ T: T(13, 'furious') - p - 0.15, f: 16, w: 1.75, tg: [0, 1.35, -1] }], (t) => { tv(t); const f = t > T(13, 'furious') - 0.08; st(PM, 0, -0.8, 0.1, f ? 'slam' : 'hips', f ? 'angry' : 'shock', t, { still: f, k: f ? clamp((t - T(13, 'furious') + 0.3) / 0.55) : 0 }); }, { ...L0, focusOn: PM, type: 'fs', xf: true });
    H(q, [0.02, 1.5, -1], 1.35, -2, 0, 36, [{ T: T(13, 'cowardice') - q - 0.1, f: 10, w: 1.1 }], (t) => { tv(t); st(PM, 0, -0.8, 0, 'idle', 'angry', t, { still: true, hr: [0.42, 1.5 + Math.sin(t * 13) * 0.08, 0.45], hl: [-0.26, 0.98, 0.05] }); }, { ...L0, focusOn: PM, type: 'ms', glide: true });
    C(h, 'fs', (t, s) => ({ p: [1.25 - 0.4 * s, 1.5, 2.7 - 0.3 * s], l: [-0.42, 1.12, -0.9], fov: 50 }), (t) => { LG.userData.tv(clamp((t - h) * 0.6, 0, 1.1)); st(PM, 0.12, -0.8, -0.2, 'idle', 'smug', t, { still: true, hl: [-0.6, 1.12 + Math.sin(t * 8) * 0.04, 0.45], hr: [0.25, 0.98, 0.05] }); }, { ...L0, focusOn: PM });
    H(au, [0, 1.15, 6], 1.95, 4, 2, 36, [{ T: ye - au - 0.1, f: 12, w: 1.6 }], (t) => { const y = t > ye - 0.08; st(CAP, -0.42, 6, 0.2, 'idle', y ? 'shock' : 'surprised', t, { still: true, hl: [-0.16, 1.08, 0.34], hr: [0.16, 1.08, 0.34] }); st(TREV, 0.42, 6, -0.2, 'idle', y ? 'shock' : 'surprised', t, { still: true, hl: [-0.16, 1.02 + br(t), 0.34], hr: [0.16, 1.02 + br(t), 0.34] }); }, { focusOn: CAP, crowd: 0.8, mood: 'boo', board: S3, type: 'ms', xf: true }); }

  // ================= 14 CTA =================
  { const a = TB(14) - 0.05, cl = T(14, 'clever') - 0.08, co = T(14, 'cowardly') - 0.08;
    H(a, [0, 1.2, 6], 2.1, -4, 2, 36, [{ T: co - a, f: 16, w: 1.85 }], (t) => { st(CAP, -0.45, 6, 0.2, t > cl && t < co ? 'pointup' : 'hips', t > cl ? 'smug' : 'neutral', t, { still: t > cl }); st(TREV, 0.45, 6, -0.2, t > co ? 'cover' : 'hold', t > co ? 'worried' : 'neutral', t, {}); }, { focusOn: CAP, crowd: 0.8, mood: 'boo', board: S3, glide: true, type: 'ms' }); }
  X.inside = () => [];
}
