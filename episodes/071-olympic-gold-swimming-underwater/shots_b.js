// Ep 071 shots, beats 6-12 (TB(6) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order,
// every event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and water value a pure function of t (frames
// render out of order), every act starts from a clean cast (resetAll). Flat Ricks characters, studio finish.
// [6]  B6a the final: eight backstrokers at the wall, the start signal on 'final', they spring back and vanish under; the surface calms
//      B6b underwater: Suzuki and Berkoff dolphin-kick side by side toward the lens ('under')   B6c close on Suzuki kicking ('Suzuki')
//      B6d the surface: Suzuki breaks through on 'metres'; the camera slides to the next lane, bubbles, Berkoff still under ('Berkoff')
//      B6e (crossfade) the TV booth: the commentator, headset on, on his feet at the window: "Where have they gone?"
// [7]  B7a the last length side by side (tracking)   B7b at the wall: Suzuki reaches on 'reached', fingertips first on 'touched'
//      B7c the board flashes 1 SUZUKI 55.05, Suzuki punches the water on 'fingertip'
// [8]  B8a (crossfade) the swim board office: the official leafs through the rule book, a page turns on 'rules'   B8b insert: the
//      rule page, a red "?" where the underwater rule should be ('far')   B8c (crossfade) the waves diagram: the surface swimmer pushes
//      a bow wave, WAVES on 'waves'   B8d down to the kicker gliding under a calm surface, NO WAVES on 'aren't'
// [9]  B9a (crossfade) the office: the official lifts the stamp   B9b insert: the stamp slams on 'rule', SURFACE BY 10 METRES
//      B9c the pool: the lane-rope marker 10 M, a swimmer pops up before it on 'ten'; on 'fifteen' it slides to 15 M
// [10] B10a (crossfade) the race-walking track: walkers hip-swinging (tracking)   B10b the leader breaks into a sprint on 'allowed',
//      the judge lifts his "?" paddle on 'run'
// [11] B11a (crossfade) Tokyo press room: older Suzuki walks to the podium, flashes   B11b closer: HEAD OF SPORT, flag, flashes on 'Japan'
// [12] B12 (crossfade) Suzuki floating on his back in the empty pool, cap off, turns his head to the lens on 'Would'; slow arc to the end
// Sets and props: prototypes/ricks-look/seoul1988b.js (mine). The pool, swimmers, board and crowd are agent A's (seoul1988.js on
// X.P071) when READY.
import * as SB from '../../prototypes/ricks-look/seoul1988b.js';
import * as A from '../../prototypes/ricks-look/assets.js';
import * as SE from '../../prototypes/ricks-look/seoul1988.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P071 = X.P071 || {});
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
// a straight dolly: camera and look point both slide by d (set-local) over ta..tb, centred on P / L
const dolly = (W, t, ta, tb, L, P_, d, o = {}) => { const u = clamp((t - ta) / (tb - ta)) - 0.5; return { p: W(P_[0] + d[0] * u, P_[1] + d[1] * u, P_[2] + d[2] * u), l: W(L[0] + (o.dl || d)[0] * u, L[1] + (o.dl || d)[1] * u, L[2] + (o.dl || d)[2] * u), fov: o.fov }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); };
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const bump = (t, hits, len = 0.22) => { let a = 0; for (const h of hits) if (t >= h && t < h + len) a = Math.max(a, Math.sin((t - h) / len * Math.PI)); return a; };
const hand = (c, s) => c.handWorld(s, V(0, 0, 0)), headW = (c, dy = 0) => c.head.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0));
// world point -> body-space hand target for c.pose (067's inverse of sticky's arm mapping)
const inv = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x), x = ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, y = p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13; return [x, y, p.z / 0.55]; };
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = inv(c, o.L); if (o.R) q.hr = inv(c, o.R); c.pose(ps, t, q); adj(); } return c; };
X.INSIDE = X.INSIDE || [];
const RICH = X.RICH;

// ---------------------------------------------------------------- my cast
const mk = (spec) => X.addCast(X.makeSticky(THREE, { rich: RICH, limbC: '#6f6470', ...spec }));
const COMM = mk({ seed: 881, hat: 'none', hair: '#5a3622', hairStyle: 'side', tache: true, tacheC: '#5a3622', glasses: true, brows: 'thick', costume: { base: '#f4f0e6', coat: '#8a2a34', lapels: '#6a1e26', cravat: '#24386a', buttons: '#d8b24a' } });
const HS = SB.headset(THREE); COMM.head.add(HS);
const OFFI = mk({ seed: 884, hat: 'none', hair: '#8a7a70', hairStyle: 'side', browC: '#5c4c44', brows: 'thick', tache: true, tacheC: '#8a7a70', costume: { base: '#f6f2ea', coat: '#f4f2ec', lapels: '#d8d4cc', cravat: '#1d3f7a', buttons: '#d8b24a' } });
const WALK = [mk({ seed: 891, hat: 'none', hair: '#2a1a12', hairStyle: 'side', sleeve: null, costume: { base: '#ffd23a', trousers: '#1d3f7a', patch: '#ffffff' } }),
  mk({ seed: 892, hat: 'none', hair: '#c88a3a', hairStyle: 'side', sleeve: null, costume: { base: '#2a8ad0', trousers: '#24202a', patch: '#ffffff' } }),
  mk({ seed: 893, hat: 'none', hair: '#3a2416', hairStyle: 'bowl', sleeve: null, costume: { base: '#e0402a', trousers: '#f4f0e6', patch: '#ffffff' } })];
const JUDGE = mk({ seed: 895, hat: 'flatcap', hatC: '#f4f0e6', hair: '#6a5a50', brows: 'thick', costume: { base: '#f6f2ea', coat: '#1d3f7a', lapels: '#16306a', cravat: '#c8202c', buttons: '#d8b24a' } });
const OLD = mk({ seed: 897, hat: 'none', hair: '#2e2a2e', hairStyle: 'side', brows: 'thick', browC: '#2a2228', costume: { base: '#f6f2ea', coat: '#2a2e3a', lapels: '#1e2230', cravat: '#c8102e', buttons: '#2a2e3a' } });
const MINE = [COMM, OFFI, ...WALK, JUDGE, OLD];
resetAll = () => { for (const c of MINE) { P0(c); c.setTalk(null); } };

// ---------------------------------------------------------------- props
const BOOK = P_(SB.ruleBook(THREE)), STAMP = P_(SB.stamp(THREE)), PAD = P_(SB.paddle(THREE)), MARKER = P_(SB.laneMarker(THREE));

// ---------------------------------------------------------------- my sets
const BOOTH = X.addSet('b_booth', await SB.booth(THREE, A)), BW = (x, y, z) => wp(BOOTH, V(x, y, z));
const OFF = X.addSet('b_office', await SB.office(THREE, A)), OW = (x, y, z) => wp(OFF, V(x, y, z));
const TRK = X.addSet('b_track', await SB.track(THREE, A)), TW = (x, y, z) => wp(TRK, V(x, y, z));
const PRS = X.addSet('b_press', await SB.press(THREE, A)), PW = (x, y, z) => wp(PRS, V(x, y, z));
const BM = BOOTH.userData.marks, OM = OFF.userData.marks, PM = PRS.userData.marks;

// my chip over the pool shots (the 30 M distance); everything else falls through to A's / the page's labels
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, txt] of CHIPS) if (t >= a - 0.05 && t < b) return [txt, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }

// ================================================================ [6e] the booth: "Where have they gone?"
{ const a = wt(6, 'Where', 0.85) - 0.21, b = TB(7) - 0.05, w0 = wt(6, 'Where', 0.85), tk = X.talk('commentator');
  const me = BM.talker.clone().add(V(0, 0, 0.18)), L = [me.x, 1.5, me.z], P = [me.x - 0.15, 1.5, -3.55];
  shot(a, 'room', camT(a, (t) => arcC(BW, t, a, b, L, P, 0.22, 0.16, { fov: 36 }), 'ms'), (u, t) => {
    BOOTH.userData.update(t); COMM.setTalk(tk);
    const wave = Math.sin(t * 9), jit = 0.5 + 0.5 * Math.sin(t * 13);
    const ex = [[-9, 'focus'], [w0 - 0.12, 'shock'], [w0 + 0.42, 'panic'], [w0 + 0.9, 'surprised']];
    const p = BW(me.x + 0.04 * Math.sin(t * 5), 0, me.z);
    const base = { lean: 0.05 + 0.05 * ease(w0 - 0.1, w0 + 0.2, t), dy: 0.02 * Math.abs(Math.sin(t * 8)), tilt: 0.06 * Math.sin(t * 7), roll: 0.03 * Math.sin(t * 4) };
    pose(COMM, p, PI, 'idle', ex, t, base);   // places him; the ear (left hand) target is read from this frame's head
    const pl = headW(COMM).add(V(-0.3, -0.06, -0.03)); pose(COMM, p, PI, 'idle', ex, t, { ...base, L: pl, R: BW(me.x - 0.38 - 0.1 * jit, 1.25 + 0.3 * ease(w0, w0 + 0.25, t) + 0.08 * wave, me.z - 0.45) });
  }, O({ place: 'b_booth', xf: true, focusOn: COMM, live: 0 })); }

// ================================================================ [8a] [8b] the office: the rule book
const OFFP = OW(OM.official.x, 0, OM.official.z - 0.14), BOOKS = 1.6, BK = OW(OM.book.x, OM.book.y, OM.book.z - 0.22), bookW = (x, y, z) => BK.clone().add(V(x * BOOKS, y * BOOKS, z * BOOKS));
const putBook = (o) => { showAt(BOOK, BK, 0, 0, 0, BOOKS); BOOK.userData.set(o); };
{ const a = TB(8) + 0.22, b = wt(8, 'how', 0.2) + 0.5, pg = wt(8, 'rules', 0.1);
  const L = [OM.official.x, 1.25, OM.official.z + 0.3], P = [OM.official.x + 0.5, 1.5, 1.45];
  shot(a, 'room', camT(a, (t) => arcC(OW, t, a, b, L, P, -0.24, 0.2, { fov: 38 }), 'ms'), (u, t) => {
    OFF.userData.update(t); const pk = ease(pg - 0.2, pg + 0.45, t); putBook({ page: pk });
    const tip = pk > 0.02 && pk < 0.98 ? bookW(0.21 * Math.cos(PI * pk), 0.04 + 0.16 * Math.sin(PI * pk), 0) : bookW(pk < 0.5 ? 0.2 : -0.2, 0.03, 0.05);
    pose(OFFI, OFFP, 0, 'idle', [[-9, 'focus'], [pg + 0.5, 'sceptical'], [b - 0.5, 'worried']], t, { lean: 0.22, nod: 0.12, tilt: 0.05 * Math.sin(t * 3), dy: 0.01 * Math.sin(t * 5),
      R: tip, L: bookW(-0.12, 0.03, 0.14 + 0.02 * Math.sin(t * 2)) });
  }, O({ place: 'b_office', xf: true, focusOn: OFFI }));
  const c = b, d = wt(8, 'On', 0.45) - 0.05, q0 = wt(8, 'far', 0.3);
  shot(c, 'room', camT(c, (t) => arcC(OW, t, c, d, [OM.book.x + 0.15, OM.book.y + 0.02, OM.book.z - 0.22], [OM.book.x + 0.25, OM.book.y + 0.62, OM.book.z + 0.42], 0.2, 0.18, { fov: 36 }), 'cu'), (u, t) => {
    OFF.userData.update(t); putBook({ q: t >= q0 }); const g = bump(t, [q0], 0.35);
    pose(OFFI, OFFP, 0, 'idle', [[-9, 'sceptical'], [q0, 'surprised'], [q0 + 0.5, 'worried']], t, { lean: 0.25, nod: 0.14, dy: 0.01 * Math.sin(t * 5), R: bookW(0.2 - 0.16 * ease(c, q0, t), 0.035 + 0.05 * g, 0.03 + 0.06 * Math.sin(t * 2)), L: bookW(-0.12, 0.03, 0.14) });
  }, O({ place: 'b_office', dofType: 'cu' })); fx(q0 + 0.05, 'sparkle', () => bookW(0.11, 0.06, 0.02), 0.6); }

// ================================================================ [9a] [9b] the stamp
{ const a = TB(9) - 0.05, im = wt(9, 'rule', 0.3) + 0.06, b = im - 0.42, z = wt(9, 'within', 0.55) - 0.15;
  // the stamp's hand path: raised high, down onto the right page at im, held 0.2 s, lifted
  const stampAt = (t) => { const up = 1 - ease(im - 0.32, im, t) + ease(im + 0.22, im + 0.55, t) * 0.7, hi = ease(a, a + 0.6, t);
    return bookW(0.11, 0.024, 0.03).add(V(0, 0.003 + up * lerp(0.25, 0.75, hi), 0)); };
  const stampDo = (t, ex) => { const s = stampAt(t), grip = s.clone().add(V(0, 0.13 * BOOKS * 0.8, 0)); const k = ease(im, im + 0.04, t);
    putBook({ stamp: t < im + 0.22 ? 0 : ease(im + 0.22, im + 0.4, t) * (1 + 0 * k), q: t < im });
    pose(OFFI, OFFP, 0, 'idle', ex, t, { lean: 0.2, nod: 0.1, dy: 0.012 * Math.sin(t * 6) - 0.03 * bump(t, [im], 0.2), R: grip, L: bookW(-0.12, 0.03, 0.12) });
    const h = hand(OFFI, 'r'); showAt(STAMP, h.clone().sub(V(0, 0.13 * BOOKS * 0.8, 0)), 0, 0.2, 0, BOOKS * 0.8); };
  // the angry face (with its steam puff) waits for the cut to the insert, so it never pops mid-shot
  shot(a, 'room', camT(a, (t) => arcC(OW, t, a, b, [OM.official.x, 1.35, OM.official.z + 0.3], [OM.official.x - 0.55, 1.55, 1.5], 0.24, 0.2, { fov: 38 }), 'ms'), (u, t) => { OFF.userData.update(t); stampDo(t, [[-9, 'stern']]); }, O({ place: 'b_office', xf: true, focusOn: OFFI }));
  shot(b, 'room', camT(b, (t) => arcC(OW, t, b, z, [OM.book.x + 0.17, OM.book.y, OM.book.z - 0.04], [OM.book.x + 0.4, OM.book.y + 1.05, OM.book.z + 0.4], -0.2, 0.16, { fov: 36 }), 'cu'), (u, t) => { OFF.userData.update(t); stampDo(t, [[-9, 'angry'], [im + 0.3, 'smug']]); }, O({ place: 'b_office', dofType: 'cu' }));
  fx(im + 0.02, 'impact', () => bookW(0.11, 0.03, 0.03), 0.35); }

// ================================================================ [10] the race walk
{ const a = TB(10) - 0.05, b = wt(10, 'wrote', 0.4) - 0.05, z = TB(11) - 0.05, sp = wt(10, 'allowed', 0.75) - 0.2, rq = wt(10, 'run', 0.95);
  const v = 1.8, lane = [-2.45, -1.23, -2.45], x0 = [-1.2, -3.6, -5.4], wx = (i, t) => x0[i] + v * (t - a);
  // walkers: walkTo over the whole beat (positions a pure function of t); the leader sprints from sp
  const lead = (t) => t < sp ? wx(0, t) : wx(0, sp) + v * (t - sp) + 2.0 * Math.pow(Math.max(0, t - sp), 1.6);
  // gait (people3d walkTo): clip phase = distance / (clip travel * stride), and stride comes from pace(), which measures the speed
  // ONCE per (a, b, u0, u1) key from the first two calls a page happens to make. With a non-linear u that made the stride
  // depend on which frame a render chunk started on (the 55.9 s pop on GitHub). So every walkTo below is primed first with two
  // fixed calls that set its pace to the true speed, whatever frame comes first. The leader's sprint is its own run segment whose
  // start point is chosen so the run clip enters at the same cycle fraction the walk clip has reached at sp.
  const lin = (f) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(f, 1e-4, 1 - 1e-4)) / 3);   // inverse smoothstep: walkTo eases u
  const CYW = 1.214, CYR = 2.1118, VR = 4.0, stW = Math.max(1, v / 1.5), stR = Math.max(1, VR / 3.2);
  const xs = lead(sp), xe = xs + 0.8;   // the walk segment runs past sp so its end fade never shows
  const frac = (q) => q - Math.floor(q), fW = frac((xs - (lead(a - 0.4))) / (CYW * stW)), xr0 = xs - CYR * stR * (fW + (fW < 0.4 ? 1 : 0));
  const seg = (c, A_, B_, x, vel, run, ry, ex, t) => { const D = A_.distanceTo(B_), d = 0.01 * vel / D;
    c.walkTo(cam, A_, B_, 0.5, 0, 1, ry, 'walk', ex, -1000, { run }); c.walkTo(cam, A_, B_, 0.5 + d, 0, 1, ry, 'walk', ex, -999.99, { run });
    c.walkTo(cam, A_, B_, lin(x), 0, 1, ry, 'walk', ex, t, { run }); };
  const walkers = (t, on = [0, 1, 2]) => { for (const i of on) {
      if (i === 0) { const x0 = lead(a - 0.4), x1 = lead(z + 0.4);
        if (t < sp) seg(WALK[0], TW(x0, 0, lane[0]), TW(xe, 0, lane[0]), (lead(t) - x0) / (xe - x0), v, false, PI / 2, E([[-9, 'focus']]), t);
        else seg(WALK[0], TW(xr0, 0, lane[0]), TW(x1, 0, lane[0]), (lead(t) - xr0) / (x1 - xr0), VR, true, PI / 2, E([[-9, 'grin']]), t); }
      else { const x0 = wx(i, a - 0.4), x1 = wx(i, z + 0.4); seg(WALK[i], TW(x0, 0, lane[i]), TW(x1, 0, lane[i]), (wx(i, t) - x0) / (x1 - x0), v, false, PI / 2, E([[-9, 'focus']]), t); } } };
  shot(a, 'day', camT(a, (t) => { const x = wx(0, t) + 0.1; return { p: TW(x + 0.5, 1.35, 2.2), l: TW(x, 1.15, -2.2), fov: 40 }; }, 'ms'), (u, t) => { walkers(t); }, O({ place: 'b_track', xf: true, live: 0, focusOn: WALK[0] }));
  const jx = lead(rq - 0.45) + 0.5;   // the sprinter passes the judge just before 'run'
  // the camera rides with the leader (walk, then the sprint), then settles on the judge for the paddle
  const cxB = (t) => lerp(lead(t) + 0.4, jx + 0.1 + 0.6 * (t - rq), ease(rq - 0.75, rq - 0.25, t)); const JP = TW(jx, 0, -4.45);
  shot(b, 'day', camT(b, (t) => ({ p: TW(cxB(t) - 0.3, 1.4, 3.0), l: TW(cxB(t), 1.15, -2.6), fov: 38 }), 'ms'), (u, t) => {
    walkers(t); const up = ease(rq - 0.3, rq, t), look = ease(sp, sp + 0.5, t);
    pose(JUDGE, JP, 0.15 - 0.6 * look, 'idle', [[-9, 'focus'], [sp + 0.2, 'surprised'], [rq - 0.2, 'sceptical']], t, { tilt: 0.08 * Math.sin(t * 4) + 0.1 * up, dy: 0.01 * Math.sin(t * 6), R: TW(jx + 0.3, lerp(0.95, 1.95, up), -4.25), L: TW(jx - 0.28, 1.0, -4.3) });
    const h = hand(JUDGE, 'r'); showAt(PAD, h.clone().sub(V(0, 0.06, 0)), 0, 0.1, 0.05 * Math.sin(t * 6)); }, O({ place: 'b_track', focusOn: JUDGE }));
  fx(sp + 0.1, 'dust', () => TW(lead(sp + 0.1) - 0.3, 0.05, lane[0]), 0.7); fx(sp + 0.45, 'dust', () => TW(lead(sp + 0.45) - 0.3, 0.05, lane[0]), 0.6); }

// ================================================================ [11] the press room
{ const a = TB(11) - 0.05, b = wt(11, 'became', 0.33) + 0.35, z = TB(12) - 0.15, sk = PM.speaker.clone();
  PRS.userData.flashAt.push(a + 0.35, wt(11, 'Suzuki', 0.2), wt(11, 'head', 0.45) + 0.05, wt(11, 'sport', 0.6), wt(11, 'Japan', 0.9) + 0.05, wt(11, 'whole', 0.8) - 0.05);
  const from = PW(sk.x - 1.7, sk.y, sk.z - 0.05), to = PW(sk.x, sk.y, sk.z), wE = a + 1.05;
  shot(a, 'gallery', camT(a, (t) => arcC(PW, t, a, b, [-0.3, 1.5, -0.3], [0.6, 1.6, 4.6], -0.22, 0.18, { fov: 38 }), 'ms'), (u, t) => { PRS.userData.update(t);
    if (t < wE) OLD.walkTo(cam, from, to, (t - a) / (wE - a), 0, 1, 0, 'idle', E([[-9, 'kind']]), t, {});
    else pose(OLD, to, 0, 'idle', [[-9, 'kind'], [wE + 0.35, 'happy']], t, { tilt: 0.05 * Math.sin(t * 3), dy: 0.01 * Math.sin(t * 5), R: PW(0.36, 1.31, 0.02), L: PW(-0.36, 1.31, 0.02 + 0.015 * Math.sin(t * 4)) }); }, O({ place: 'b_press', xf: true, focusOn: OLD }));
  shot(b, 'gallery', camT(b, (t) => arcC(PW, t, b, z, [0, 1.5, -0.35], [-0.25, 1.98, 2.1], 0.22, 0.16, { fov: 36 }), 'ms'), (u, t) => { PRS.userData.update(t); const g = Math.sin(t * 2.6);
    pose(OLD, to, 0, 'idle', [[-9, 'happy'], [wt(11, 'sport', 0.6), 'kind'], [wt(11, 'Japan', 0.9), 'grin']], t, { tilt: 0.05 * g, nod: 0.04 * Math.sin(t * 4), dy: 0.01 * Math.sin(t * 5), R: PW(0.3 + 0.08 * g, 1.42 + 0.12 * Math.max(0, g), 0.2), L: PW(-0.36, 1.31, 0.02) }); }, O({ place: 'b_press', focusOn: OLD })); }

// ================================================================ the pool shots (agent A's pool and swimmers)
// ================================================================ the pool, the underwater view and the diagram tank (agent A's)
// A's sets are found by kind (shots_a.js registers them); A's swimmers by spec seed. Stand-ins (the same SE builders) only if missing.
const findSet = async (kind, name, make) => { const e = Object.entries(X.SETS).find(([, g]) => g.userData && g.userData.kind === kind); if (e) return e[0]; X.addSet(name, await make()); return name; };
const HN = await findSet('hall88', 'b_hall', () => SE.hall(THREE)), UN = await findSet('under88', 'b_under', () => SE.under(THREE)), TN = await findSet('tank88', 'b_tank', () => SE.tank(THREE));
const HALL = X.SETS[HN], HU = HALL.userData, HW = (x, y, z) => wp(HALL, V(x, y, z));
const UND = X.SETS[UN], UU = UND.userData, UW = (x, y, z) => wp(UND, V(x, y, z));
const TNK = X.SETS[TN], TU = TNK.userData, KW = (x, y, z) => wp(TNK, V(x, y, z));
const LZ = SE.laneZ, LS = PA.laneSuzuki ?? 3, LB = PA.laneBerkoff ?? 4, WALLX = SE.POOL.x0;
const bySeed = (seed) => X.CAST.find(c => c.spec && c.spec.seed === seed);
const swimmer = (seed, spec, name) => { const f = bySeed(seed); if (f) return f; const c = X.addCast(X.makeSticky(THREE, { rich: RICH, ...spec })); SE.dress(THREE, c, 'swim'); c.qaName = name; return c; };
const SUZ = swimmer(7101, SE.suzukiSpec(), 'b_suzuki'), BER = swimmer(7102, SE.berkoffSpec(), 'b_berkoff');
const OTH = [0, 1, 2, 3, 4, 5].map(i => swimmer(7110 + i, SE.swimmerSpec(i), 'b_sw' + i));
// Suzuki with his cap and goggles off for the last shot (same face seed, black hair)
const SZ0 = X.addCast(X.makeSticky(THREE, { rich: RICH, ...SE.suzukiSpec({ goggles: false, spec: { hair: '#1a1414', hairStyle: 'side' } }) })); SE.dress(THREE, SZ0, 'swim'); SZ0.qaName = 'b_suzuki_bare';
const POOLC = [SUZ, BER, ...OTH, SZ0]; { const r0 = resetAll; resetAll = () => { if (PA.helpers && PA.helpers.reset) PA.helpers.reset(); r0(); for (const c of POOLC) { P0(c); c.setTalk(null); c.turn = null; } }; }
// A's backstroke-with-splashes (returns this swimmer's foam rings) and 3D splashes when there; plain poses otherwise
const back = (c, hip, dir, t, o = {}, si = -1) => (PA.helpers && PA.helpers.backAt ? PA.helpers.backAt(c, hip, dir, t, o, si) : (SE.backstroke(X, c, hip, dir, t, o), []));
const splash = (i, w, u, size = 0.8) => { if (PA.helpers && PA.helpers.splashAt) PA.helpers.splashAt(i, w, u, size); };
const laneOf = (i) => (i === LS ? SUZ : i === LB ? BER : OTH[[1, 2, 3, 4, 5, 6, 7, 8].filter(j => j !== LS && j !== LB).indexOf(i)]);
const FINAL = [[1, LS, 'SUZUKI', 'JPN', '55.05'], [2, LB, 'BERKOFF', 'USA', '55.18'], [3, 5, 'POLYANSKIY', 'URS', '55.20'], [4, 6, 'ZABOLOTNOV', 'URS', '55.37'], [5, 2, 'BALTRUSCH', 'GDR', '55.77'], [6, 7, 'KINGSMAN', 'NZL', '56.07']];
const START = { sub: 'FINAL', rows: SE.BOARD_ROWS([[null, 1], [null, 2], [null, LS, 'SUZUKI', 'JPN'], [null, LB, 'BERKOFF', 'USA'], [null, 5], [null, 6], [null, 7], [null, 8]]) };
const boardFinal = (t, t0) => ({ sub: 'FINAL', rows: SE.BOARD_ROWS(FINAL), hi: Math.floor((t - t0) * 4) % 2 === 0 || t - t0 > 1.2 ? 0 : -1, wr: 0 });
const ringsAt = (list) => HU.rings(list.map(([x, z, r, a]) => [x, z, r, a]));
const gripW = (i, sd) => wp(HALL, HU.grip(i, sd));

// ---------------------------------------------------------------- [6a] the start: on 'final' they spring back and vanish under
{ const a = TB(6) - 0.05, go = wt(6, 'final', 0.1) + 0.06, b = wt(6, 'disappeared', 0.2) + 0.12;
  const lanes = [1, 2, 3, 4, 5, 6, 7, 8], dl = (i) => 0.035 * ((i * 37) % 5), pushK = (i, t) => clamp((t - go - dl(i)) / 0.6);
  shot(a, 'hall', camT(a, (t) => arcC(HW, t, a, b, [WALLX + 0.4, -0.1, -6.9], [WALLX - 2.6, 1.9, -3.3], 0.12, 0.14, { fov: 44 }), 'ws'), (u, t) => {
    const R = [];
    lanes.forEach((i, j) => { const c = laneOf(i), k = pushK(i, t), z = LZ(i);
      if (k < 0.82) SE.wallStart(X, c, HW(WALLX + 0.55, -0.3, z), t + j * 0.4, { push: k, L: gripW(i, -1), R: gripW(i, 1), expr: k > 0 ? 'focus' : 'stern' });
      else { c.root.visible = false; const gx = WALLX + 2.2 + 2.1 * (t - go - dl(i) - 0.5); if (j >= 1 && j <= 4) HU.ghost(j - 1, gx, z, Math.PI / 2, 0.7 * (1 - ease(0.6, 1.4, t - go))); }
      const e = t - go - dl(i) - 0.42; if (e > 0 && e < 1.4) R.push([WALLX + 2.1, z, 0.3 + 0.9 * e, 0.9 * (1 - e / 1.4)]); });
    ringsAt(R); }, O({ place: HN, xf: true, dofType: 'ws', crowd: (t) => 0.4 + 0.4 * ease(go, go + 0.4, t), mood: 'cheer', board: START }));
  for (const i of [2, 3, 4, 5, 6]) fx(go + dl(i) + 0.42, 'splash', () => HW(WALLX + 2.0, 0.1, LZ(i)), 0.75); }

// ---------------------------------------------------------------- [6b] [6c] underwater: both kicking toward the lens, then close on Suzuki
{ const a = wt(6, 'disappeared', 0.2) + 0.12, b = wt(6, 'Suzuki', 0.33) - 0.07, z = wt(6, 'metres', 0.6) - 0.21, th = wt(6, 'thirty', 0.55);
  const xs = (t) => WALLX + 2.4 + 2.05 * (t - a), xb = (t) => xs(t) + 0.35, dep = 0.95;
  const kickers = (t, up = 0) => { SE.kick(X, SUZ, UW(xs(t), -dep + 0.45 * up, LZ(LS)), V(1, 0.25 * up, 0), t, { expr: [[-9, 'focus'], [b + 0.6, 'stern']], pitch: -0.12 * up });
    SE.kick(X, BER, UW(xb(t), -dep - 0.05, LZ(LB)), V(1, 0, 0), t + 0.13, { expr: [[-9, 'grin']] }); };
  for (const [c, f, lz] of [[SUZ, xs, LZ(LS)], [BER, xb, LZ(LB)]]) UU.bubbles.trail((born) => V(f(born) + 0.95, -dep + 0.15, lz), a - 0.2, z + 0.2, 9, { size: 0.05 });
  const mz = (LZ(LS) + LZ(LB)) / 2;
  shot(a, 'under', camT(a, (t) => { const x = xs(t); return { p: UW(x + 3.0 + 0.25 * (t - a), -0.68, LZ(LS) + 3.2), l: UW(x + 1.0, -0.97, mz + 0.5), fov: 40 }; }, 'ms'), (u, t) => kickers(t), O({ place: UN, live: 0, focusOn: SUZ }));
  shot(b, 'under', camT(b, (t) => { const x = xs(t); return { p: UW(x + 2.1, -0.75 + 0.15 * (t - b), LZ(LS) + 1.45), l: UW(x + 0.55, -0.9, LZ(LS)), fov: 38 }; }, 'ms'), (u, t) => kickers(t, ease(z - 0.5, z, t)), O({ place: UN, live: 0, focusOn: SUZ }));
  CHIPS.push([th - 0.05, th + 1.25, '30 M']); }

// ---------------------------------------------------------------- [6d] the surface: Suzuki breaks through, Berkoff still under
{ const a = wt(6, 'metres', 0.6) - 0.21, sf = wt(6, 'metres', 0.6) + 0.04, bk = wt(6, 'Berkoff', 0.73), bs = wt(6, 'longer', 0.82) + 0.22, z = wt(6, 'Where', 0.85) - 0.21;
  const xs = (t) => 4.2 + 1.55 * (t - a), xb = (t) => xs(t) + 1.6 + 0.4 * (t - a);
  shot(a, 'hall', camT(a, (t) => { const x = xs(t), k = ease(bk - 0.2, bk + 0.5, t), lz = lerp(LZ(LS), (LZ(LS) + LZ(LB)) / 2 - 0.4, k); return { p: HW(x - 0.3 + 0.5 * k, 0.8, lz + 2.9), l: HW(x + 0.75 + 0.6 * k, 0.05, lz), fov: 38 }; }, 'ms'), (u, t) => {
    const R = []; const up = ease(sf - 0.12, sf + 0.18, t);
    if (t < sf - 0.08) { SUZ.root.visible = false; HU.ghost(0, xs(t), LZ(LS), Math.PI / 2, 0.75); }
    else { R.push(...back(SUZ, HW(xs(t), lerp(-0.55, -0.1, up), LZ(LS)), V(1, 0, 0), t, { expr: [[-9, 'focus'], [sf + 0.6, 'stern']] }, 0)); splash(4, HW(xs(sf) + 0.5, 0, LZ(LS)), t - sf, 1.0); }
    if (t < bs) { BER.root.visible = false; HU.ghost(1, xb(t), LZ(LB), Math.PI / 2, 0.7); R.push([xb(t) + 0.9, LZ(LB), 0.22 + 0.08 * Math.sin(t * 9), 0.45]); }
    else { const u2 = ease(bs - 0.05, bs + 0.25, t); R.push(...back(BER, HW(xb(t), lerp(-0.55, -0.1, u2), LZ(LB)), V(1, 0, 0), t + 0.3, { expr: 'grin' }, 2)); splash(5, HW(xb(bs) + 0.5, 0, LZ(LB)), t - bs, 0.9); }
    ringsAt(R); }, O({ place: HN, live: 0, focusOn: SUZ, crowd: 0.7, mood: 'cheer', board: START }));
  }

// ---------------------------------------------------------------- [7a] [7b] [7c] the last length, the touch, the board
{ const a = TB(7) - 0.05, b = wt(7, 'reached', 0.35) - 0.07, rc = wt(7, 'reached', 0.35), tt = wt(7, 'touched', 0.58), c = wt(7, 'by', 0.75) - 0.25, z = TB(8) + 0.22, fp = wt(7, 'fingertip', 0.85);
  const V7 = 1.7, hipS = (t) => WALLX + 2.05 + V7 * (tt - t), hipB = (t) => WALLX + 2.05 + V7 * (tt + 0.13 - t);
  // backstroke home; from 'reached' the lead arm goes back over the head and the body glides on to the wall (fingertips at WALLX at tt)
  const finish = (c0, hip, t, tT, lane, ph, ex) => { const reach = ease(tT - 0.75, tT - 0.35, t);
    if (reach < 0.02) { SE.backstroke(X, c0, HW(hip(t), -0.1, LZ(lane)), V(-1, 0, 0), t + ph, { expr: ex }); return; }
    const o = { hl: [-0.1, lerp(1.4, 2.1, reach), 0.12], hr: [0.26, lerp(1.2, 0.95, reach), 0.05], expr: ex, rollK: 0.6, pitch: -0.3, chin: 0.3 }, h0 = HW(hip(t), -0.04, LZ(lane));
    SE.kick(X, c0, h0, V(-1, 0, 0), t * 0.4 + ph, o); const d = hand(c0, 'l').x - h0.x, want = HW(WALLX + 0.02 + Math.max(0, V7 * (tT - t)), 0, 0).x;
    SE.kick(X, c0, V(want - d, h0.y, h0.z), V(-1, 0, 0), t * 0.4 + ph, o); };
  const mz = (LZ(LS) + LZ(LB)) / 2;
  shot(a, 'hall', camT(a, (t) => { const x = hipS(t); return { p: HW(x - 1.7, 1.9, -3.4), l: HW(x - 0.75, -0.6, -7.4), fov: 38 }; }, 'ms'), (u, t) => {
    const R = [...back(SUZ, HW(hipS(t), -0.1, LZ(LS)), V(-1, 0, 0), t, { expr: [[-9, 'stern'], [a + 0.7, 'angry']] }, 0), ...back(BER, HW(hipB(t), -0.1, LZ(LB)), V(-1, 0, 0), t + 0.35, { expr: 'focus' }, 2)];
    ringsAt([...R, [hipS(t) + 0.8, LZ(LS), 0.35, 0.5], [hipB(t) + 0.8, LZ(LB), 0.35, 0.5]].slice(0, 12)); }, O({ place: HN, live: 0, xf: true, focusOn: SUZ, crowd: 0.85, mood: 'jump', board: START }));
  shot(b, 'hall', camT(b, (t) => arcC(HW, t, b, c, [WALLX + 0.6, -0.55, LZ(LS) - 0.6], [WALLX + 1.6, 2.6, LZ(LS) + 3.4], 0.16, 0.12, { fov: 38 }), 'ms'), (u, t) => {
    finish(SUZ, hipS, t, tt, LS, 0, [[-9, 'angry'], [tt, 'shock']]); finish(BER, hipB, t, tt + 0.13, LB, 0.35, [[-9, 'focus'], [tt + 0.2, 'shock']]);
    splash(4, HW(WALLX + 0.25, 0, LZ(LS)), t - tt, 0.8); splash(5, HW(WALLX + 0.25, 0, LZ(LB)), t - tt - 0.13, 0.6);
    ringsAt([[Math.max(hipS(t), WALLX + 1) + 0.2, LZ(LS), 0.5, 0.7], [Math.max(hipB(t), WALLX + 1) + 0.2, LZ(LB), 0.5, 0.7]]); }, O({ place: HN, focusOn: SUZ, crowd: 0.9, mood: 'jump', board: START }));
  // the camera stands on the end deck between two blocks, on the line from the results board through Suzuki: him below, the board above
  const SP = (t) => HW(WALLX + 0.7, 0, LZ(LS) + 0.25), SRY = Math.atan2(-2.56, 3.55);
  shot(c, 'hall', camT(c, (t) => arcC(HW, t, c, z, [-23.9, 0.12, -6.9], [-27.06, 1.75, -2.45], 0.24, 0.16, { fov: 40 }), 'ws'), (u, t) => {
    const pk = bump(t, [fp - 0.18], 0.5), up = ease(c, c + 0.25, t);
    SE.tread(X, SUZ, SP(t), SRY, t, { expr: [[-9, 'shock'], [c + 0.3, 'grin'], [fp, 'laugh']], hl: [-0.42, 1.0 + 0.3 * up, 0.3], hr: [0.3, lerp(1.0, 2.05, up) - 0.9 * pk, 0.3 + 0.1 * pk], tilt: 0.08 * Math.sin(t * 6), lean: -0.1 });
    splash(4, HW(WALLX + 1.05, 0, LZ(LS) + 0.25), t - fp, 0.9); ringsAt([[WALLX + 0.9, LZ(LS), 0.55 + 0.2 * pk, 0.8]]); }, O({ place: HN, focusOn: SUZ, dofType: 'ws', crowd: 1, mood: 'jump', board: (t) => boardFinal(t, c) }));
  }

// ---------------------------------------------------------------- [8c] [8d] the diagram tank: waves on top, calm underneath
{ const a = wt(8, 'On', 0.45) - 0.05, b = wt(8, 'Underneath', 0.8) - 0.12, z = TB(9) - 0.05, wv = wt(8, 'waves', 0.65), nw = wt(8, "aren't", 0.9);
  const TY = SE.TANK_Y, xa = (t) => -3.2 + 0.5 * (t - a), xb = (t) => xa(t) + 3.4 + 0.35 * (t - a), TOP = OTH[1];
  const diag = (t) => { TU.waves(xa(t) + 0.15, 1, t); TU.labels(ease(wv - 0.05, wv + 0.2, t), ease(nw - 0.05, nw + 0.2, t), { xW: xa(t) + 0.6, yW: TY + 0.75, xN: xb(t) + 0.2, yN: TY + 0.55 });
    SE.backstroke(X, TOP, KW(xa(t), TY - 0.1, 0.1), V(1, 0, 0), t, { expr: [[-9, 'focus'], [wv, 'pain']] }); SE.kick(X, SUZ, KW(xb(t), 1.2, -0.1), V(1, 0, 0), t, { expr: [[-9, 'focus'], [nw, 'smug']] }); };
  shot(a, 'tank', camT(a, (t) => { const x = xa(t) + 0.45; return { p: KW(x + 0.3, TY + 0.5, 3.8), l: KW(x + 0.2, TY - 0.15, 0), fov: 38 }; }, 'ms'), (u, t) => diag(t), O({ place: TN, xf: true, live: 0, focusOn: TOP }));
  fx(wv + 0.02, 'splash', () => KW(xa(wv) + 0.8, TY + 0.15, 0.6), 0.7);
  shot(b, 'tank', camT(b, (t) => { const x = xb(t) + 0.1, k = ease(b, b + 0.5, t); return { p: KW(x + 0.35 - 0.2 * (t - b), lerp(1.75, 1.45, k), 4.1), l: KW(x, lerp(1.5, 1.38, k), 0), fov: 38 }; }, 'ms'), (u, t) => diag(t), O({ place: TN, live: 0, focusOn: SUZ })); }

// ---------------------------------------------------------------- [9c] the lane-rope marker: 10 M, then 15 M
{ const a = wt(9, 'within', 0.55) - 0.15, tn = wt(9, 'ten', 0.65), ff = wt(9, 'fifteen', 0.92), z = TB(10) - 0.05, RZ = (LZ(LS) + LZ(LB)) / 2;
  // seen from behind the swimmer, looking down the lane: the marker board faces the start wall; it slides on to 15 m on 'fifteen'
  const mx = (t) => WALLX + 10 + 5 * ease(ff - 0.05, ff + 0.45, t), sx = (t) => WALLX + 6.5 + 1.9 * (t - a), su = tn - 0.12, cx = (t) => WALLX + 3.2 + 2.4 * (t - a);
  shot(a, 'hall', camT(a, (t) => ({ p: HW(cx(t), 2.3, LZ(LB) + 1.7), l: HW(cx(t) + 7.0, -0.2, RZ - 0.3), fov: 38 }), 'ms'), (u, t) => {
    const n = t >= ff + 0.2 ? 15 : 10; showAt(MARKER, HW(mx(t), 0.012 * Math.sin(t * 1.7), RZ), 0, -PI / 2, 0, 1.7); MARKER.userData.set({ n, k: 1 - 0.35 * bump(t, [ff + 0.2], 0.3) });
    if (t < su) { BER.root.visible = false; HU.ghost(0, sx(t), LZ(LB), Math.PI / 2, 0.75); HU.rings([[sx(t) + 0.9, LZ(LB), 0.22, 0.4]]); }
    else { const up = ease(su, su + 0.3, t); HU.rings(back(BER, HW(sx(t), lerp(-0.55, -0.1, up), LZ(LB)), V(1, 0, 0), t, { expr: [[-9, 'focus'], [ff, 'worried']] }, 0)); splash(4, HW(sx(su) + 0.5, 0, LZ(LB)), t - su, 0.9); } }, O({ place: HN, xf: true, live: 0, focusOn: BER, crowd: 0.3, board: { sub: 'RULES', rows: SE.BOARD_ROWS([[null, null, 'BACKSTROKE:', 'SURFACE', 'BY 10 M']]) } }));
  fx(ff + 0.25, 'sparkle', () => HW(mx(ff + 0.4), 1.6, RZ), 0.7); }

// ---------------------------------------------------------------- [12] the end: Suzuki floating in the empty pool, turns to the lens
{ const a = TB(12) - 0.15, wd = wt(12, 'Would', 0.04), z = DUR, P = [-6.0, -0.1, LZ(4)];
  shot(a, 'hall', camT(a, (t) => arcC(HW, t, a, z + 0.3, [P[0] + 0.65, 0.05, P[2]], [P[0] + 1.6, 2.6, P[2] + 1.6], 0.2, 0.12, { fov: 38 }), 'ms'), (u, t) => {
    const look = ease(wd - 0.1, wd + 0.35, t); SE.backstroke(X, SZ0, HW(P[0] + 0.05 * Math.sin(t * 0.8), 0.0 + 0.015 * Math.sin(t * 1.6), P[2]), V(1, 0, 0.12), t * 0.25 + 0.4, { expr: [[-9, 'sleepy'], [wd + 0.05, 'smug']], rollK: lerp(0.2, 0.9, look), lie: 1.45 });
    HU.rings([[P[0] + 0.5, P[2], 0.55 + 0.05 * Math.sin(t * 2), 0.6], [P[0] + 0.5, P[2], 0.9 + 0.35 * ((t * 0.6) % 1), 0.5 * (1 - (t * 0.6) % 1)]]); }, O({ place: HN, xf: true, focusOn: SZ0, empty: true, board: { sub: 'FINAL', rows: SE.BOARD_ROWS(FINAL), hi: 0 } })); }

X.P071.B = { BOOTH, OFF, TRK, PRS };
}
