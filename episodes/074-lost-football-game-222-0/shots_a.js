// Ep 074 shots, beats 0-6 (0 to TB(7) = 34.74 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event
// is keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act starts with
// reset() (talk, turn, rotations, rugby.js face marks, props), so frames do not depend on render order. Every hold has a camera move AND
// people or props moving. Sets, cast and props: prototypes/ricks-look/gridiron1916.js (G16); players are rugby.js people (RB.person).
// [0] A0a FRAME 1: close on the terrified Cumberland player in his too-big helmet; a gold Tech runner whooshes past behind him (0.15-0.6 s);
//     the hand-turned board behind flips 198 -> 205 -> 211 -> 216 -> 222 (by 1.75 s). No label (the board is the number).
//     A0b ('it') the Cumberland "team": a mismatched line in front of their bench (a law book, a backwards helmet, a sweater); label 222 - 0.
//     A0c ('And') Heisman on the Tech sideline, megaphone in hand; he points, cold, on 'every' (snap in).
// [1] A1a ('In') low behind the goal: a Tech runner crosses the line between the H posts on 'touchdown', the referee's arms go up.
//     A1b ('worth') the scoreboard: the scorekeeper boy hangs TECH 6 on 'six'. Chip TOUCHDOWN = 6.  A1c ('A') a normal game: the board
//     flips to 21 - 14, a gold and a maroon player shake hands in front of it. Chip NORMAL GAME 21-14.
// [2] (1916) A2a (crossfade) Cumberland College: students walk past the sign, the groundsman carries off a goal post. Chip TENNESSEE.
//     A2b ('had', crossfade) the dean shuts the football cupboard, the padlock drops on 'scrapped', NO FOOTBALL swings on.
// [3] A3a ('But') insert on the desk: the dean slaps the contract down and runs his finger to GEORGIA TECH.  A3b ('or') the dean holds the
//     contract up to us: $3,000 highlighted on 'three thousand', ringed on 'dollars'; he gulps.
// [4] A4a (crossfade) the fraternity den: the door bursts open, George Allen (baseball cap, bat) strides in, students on the sofa jump.
//     A4b ('fraternity') Allen hauls a student off the sofa, tosses leather helmets: a law student catches one.
//     A4c ('and put', crossfade) the depot: the scratch team climbs into the carriage, Allen waves them on, steam and the whistle.
// [5] A5a (crossfade) the field: a Tech runner goes through two diving Cumberland men and scores on 'scored'.
//     A5b ('and') behind the posts: two more runners score on 'scored' 2 and 3, referee's arms up each time.
//     A5c ('Hit') Heisman to camera: "Hit them clean, but hit them hard!" (mouth.json heisman), fist into palm on 'hard'.
// [6] (HALF TIME) A6a (crossfade) low on the grass: the Cumberland men flop and pant; the board behind flips 119 -> 126 on 'twenty-six'.
//     A6b ('They') the referee holds his big pocket watch to us and winds the minute hand back from 15 to 12 on 'shorter'. Chip 12 MIN QUARTERS.
// Registered EARLY on X.P074 for shots_b.js:
//   { G16 (module), RB (rugby.js), sets { FIELD, OFFICE, FRAT, DEPOT, CAMPUS }, names { field: 'grid16', office: 'office16', frat: 'frat16',
//     depot: 'depot16', campus: 'campus16' },
//   cast { PLAYER (hero), CUMB [7] (scratch side), TECH [6] (gold, 'T'), REF, ALLEN (cap, sweater), ALLENK (Allen in kit), HEISMAN, DEAN,
//     STU [6] (students: 2 and 5 are law students in suits), GROUNDS, BOY (scorekeeper), all },
//   props { BALL, BALL2, HELMS [3], MEGA, CONTRACT, WATCH, POST, BOOKS [3], BAT },
//   helpers { reset, fw/ow/rw/dw/cw (set-local -> world for field/office/frat/depot/campus), arcC, dolly, camT, wt, O, pose, put, inv, lin,
//     board (score track helper: board(track) -> fn(t) for s.board), heis (Heisman's megaphone hand pose) }, T (beat times), TRACK (score tracks) }
// FIELD SHOTS MUST PASS s.board (a board state or fn(t)) and s.crowd: the board keeps whatever it was last given otherwise.
import * as G16 from '../../prototypes/ricks-look/gridiron1916.js';
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const RB = await import('../../prototypes/ricks-look/rugby.js'); await RB.init(X);
const PA = (X.P074 = X.P074 || {}); PA.G16 = G16; PA.RB = RB;
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38 }; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 38, e = false) => { let k = lin(ta, tb, t); if (e) k = k * k * (3 - 2 * k); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
const snap = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0));
const inv = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x), x = ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, y = p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13; return [x, y, p.z / 0.55]; };

// ---------------------------------------------------------------- the kinds of light (set-local windows); the page makes env maps after build
const vn = (x, y, z) => V(x, y, z).normalize();
const DAYC = { tint: [1.0, 0.95, 0.87], amb: '#a49cc4', rim: '#fff0c8', lit: [1.52, 1.38, 1.16], shade: [0.58, 0.52, 0.72], side: 0.26, form: 0.92 };
Object.assign(X.LOOK, {
  field16: { base: 'day', sky: ['#3a76cc', '#7aaee8', '#d6e6f0', '#fff6e0'], fog: ['#d2dce2', 90, 620], exp: 0.94, dir: vn(0.5, 0.62, 0.6), sun: [3.6, 3.15, 2.45], amb: [[0.52, 0.58, 0.76], [0.32, 0.29, 0.22]], haze: 0, cast: DAYC, clouds: 'day', dust: 0.35, mist: '#ffffff' },
  campus16: { base: 'day', sky: ['#3a76cc', '#7aaee8', '#d6e6f0', '#fff6e0'], fog: ['#d2dce2', 70, 420], exp: 0.94, dir: vn(0.45, 0.6, 0.66), sun: [3.6, 3.15, 2.45], amb: [[0.52, 0.58, 0.76], [0.32, 0.29, 0.22]], haze: 0, cast: DAYC, clouds: 'day', dust: 0.25, mist: '#ffffff' },
  depot16: { base: 'day', sky: ['#3a76cc', '#7aaee8', '#d6e6f0', '#fff6e0'], fog: ['#d6dee4', 60, 420], exp: 0.94, dir: vn(0.55, 0.55, 0.62), sun: [3.6, 3.1, 2.4], amb: [[0.52, 0.58, 0.76], [0.32, 0.29, 0.22]], haze: 0, cast: DAYC, clouds: 'day', dust: 0.2, mist: '#ffffff' },
  office16: { base: 'day', fog: ['#3a3028', 20, 80], exp: 1.02, dir: vn(0.8, 0.42, 0.25), sun: [3.4, 2.8, 2.0], amb: [[0.36, 0.31, 0.30], [0.22, 0.16, 0.13]], haze: 0.05, windows: [{ c: [4, 1.75, -0.6], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], w: 1.6, h: 1.5, col: [1.3, 1.12, 0.85] }], bounce: { p: [-0.5, 0.4, -1], col: [0.6, 0.42, 0.26] }, cast: { tint: [0.98, 0.88, 0.78], amb: '#9a80a0', rim: '#ffdca0', lit: [1.45, 1.2, 0.95], shade: [0.52, 0.43, 0.6], side: 0.3, form: 0.95 }, dust: 0.5 },
  frat16: { base: 'day', fog: ['#3a2c22', 20, 80], exp: 1.02, dir: vn(-0.8, 0.45, 0.3), sun: [3.3, 2.7, 1.9], amb: [[0.38, 0.31, 0.28], [0.24, 0.16, 0.12]], haze: 0.05, windows: [{ c: [-4.5, 1.675, -0.4], u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: 1.5, h: 1.45, col: [1.3, 1.1, 0.8] }], bounce: { p: [3.8, 0.5, -1.6], col: [0.8, 0.42, 0.18] }, cast: { tint: [1.0, 0.87, 0.76], amb: '#a080a0', rim: '#ffd498', lit: [1.48, 1.18, 0.92], shade: [0.54, 0.42, 0.58], side: 0.3, form: 0.95 }, dust: 0.45 } });
X.makeEnv && X.makeEnv();

// ---------------------------------------------------------------- sets (registered first, so B can build on them)
const FIELD = X.SETS.grid16 || X.addSet('grid16', await G16.field(X));
const OFFICE = X.SETS.office16 || X.addSet('office16', await G16.office16(X));
const FRAT = X.SETS.frat16 || X.addSet('frat16', await G16.frat16(X));
const DEPOT = X.SETS.depot16 || X.addSet('depot16', await G16.depot16(X));
const CAMPUS = X.SETS.campus16 || X.addSet('campus16', await G16.campus16(X));
FIELD.userData.cam = X.cam;
const Wof = (G) => (x, y, z) => wp(G, V(x, y, z));
const fw = Wof(FIELD), ow = Wof(OFFICE), rw = Wof(FRAT), dw = Wof(DEPOT), cw = Wof(CAMPUS);
const FM = FIELD.userData.marks, OM = OFFICE.userData.marks, RM = FRAT.userData.marks, DM = DEPOT.userData.marks, CM = CAMPUS.userData.marks;
PA.sets = { FIELD, OFFICE, FRAT, DEPOT, CAMPUS }; PA.names = { field: 'grid16', office: 'office16', frat: 'frat16', depot: 'depot16', campus: 'campus16' };

// ---------------------------------------------------------------- cast
const P = (spec, name, o = {}) => { const c = RB.person({ rich: X.RICH, ...spec }, { num: o.num, prop: name }); c.qaName = name; return c; };
const S_ = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; return c; };
const PLAYER = G16.bigHelmet(P(G16.playerSpec(0), 'player'));
const CUMB = [1, 2, 3, 4, 5, 6, 7].map(i => P(G16.playerSpec(i), 'cumb' + i, { num: i === 4 ? 7 : i === 6 ? 13 : undefined }));
const TECH = [0, 1, 2, 3, 4, 5].map(i => P(G16.techSpec(i), 'tech' + i, { num: 'T' }));
const REF = P(G16.refSpec(), 'ref');
const ALLEN = S_(G16.allenSpec(), 'allen'); BP.capBill(THREE, ALLEN, { color: G16.MAROON });
const ALLENK = P(G16.allenKitSpec(), 'allenKit');
const HEISMAN = S_(G16.heismanSpec(), 'heisman'), DEAN = S_(G16.deanSpec(), 'dean');
const STU = [0, 1, 2, 3, 4, 5].map(i => S_(G16.studentSpec(i), 'stu' + i));
const GROUNDS = S_(G16.groundsmanSpec(), 'groundsman'), BOY = S_(G16.boySpec(), 'boy');
const ALL = [PLAYER, ...CUMB, ...TECH, REF, ALLEN, ALLENK, HEISMAN, DEAN, ...STU, GROUNDS, BOY];
PA.cast = { PLAYER, CUMB, TECH, REF, ALLEN, ALLENK, HEISMAN, DEAN, STU, GROUNDS, BOY, all: ALL };

// ---------------------------------------------------------------- props
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const BALL = P_(await G16.football(X)), BALL2 = P_(await G16.football(X)), HELMS = [0, 1, 2].map(() => P_(G16.helmet16(THREE)));
const MEGA = P_(G16.megaphone(THREE)), CONTRACT = P_(G16.contract16(THREE)), WATCH = P_(G16.watch16(THREE)), POST = P_(G16.post16(THREE));
const BOOKS = ['#6a2a22', '#2a3a5a', '#3a4a2a'].map(c => P_(G16.book(THREE, c))), BAT = P_(BP.bat(THREE));
const MYPROPS = [BALL, BALL2, ...HELMS, MEGA, CONTRACT, WATCH, POST, ...BOOKS, BAT];
PA.props = { BALL, BALL2, HELMS, MEGA, CONTRACT, WATCH, POST, BOOKS, BAT };
X.INSIDE = X.INSIDE || [];

// every act starts from a clean cast: no talk, no turn, no leftover rotations, face marks off, props at rest, sets at rest
const reset = () => { RB.clean(); for (const c of ALL) { c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0, 'XYZ'); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  CONTRACT.userData.set({}); WATCH.userData.set({}); OFFICE.userData.cupboard({}); FRAT.userData.door(0); CAMPUS.userData.post(0); };
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = inv(c, o.L); if (o.R) q.hr = inv(c, o.R); c.pose(ps, t, q); adj(); } return c; };
const board = (track, flip = 0.28) => (t) => G16.scoreAt(track, t, flip);
const tremble = (t, k = 1) => ({ dy: 0.006 * k * Math.sin(t * 37), tilt: 0.03 * k * Math.sin(t * 23) });
// Heisman holds the megaphone in his left hand (bell down by his hip, or raised)
const heis = (t, up = 0) => { const h = hand(HEISMAN, 'l'); put(MEGA, h.clone().add(V(0, -0.02, 0)), null); MEGA.lookAt(h.clone().add(V(-0.1 + 0.2 * up, -0.8 + 1.3 * up, 0.35))); MEGA.translateZ(-0.18); MEGA.updateMatrixWorld(true); };

// ================================================================ [0] the hook
const T_IT = wt(0, 'it', 0.45) - 0.06, T_AND = wt(0, 'And', 0.68, 3) - 0.06, T_EVERY = wt(0, 'every', 0.85);
const TRACK0 = [[-9, 198, 0, 4], [0.58, 205, 0, 4], [0.95, 211, 0, 4], [1.32, 216, 0, 4], [1.72, 222, 0, 4]];
X.hookLabel = (t) => ({ html: '<b>222</b> - 0', show: t >= 1.74, scale: 0.7 + 0.3 * clamp((t - 1.74) / 0.18) });
{ const PP = fw(14, 0, -6), runZ = -7.5;
  // A0a: close on the player; the runner passes behind him 0.12-0.62 s; the board flips up to 222
  shot(0, 'field16', camT(0, (t) => dolly(fw, t, 0, T_IT, [14.32, 1.52, -2.85], [14.22, 1.5, -3.2], [14.0, 2.55, -14], [14.0, 2.6, -14], 40)), (u, t) => {
    const k = lin(0.12, 0.62, t), rx = lerp(8.6, 19.6, k); if (t > 0.05 && t < 0.75) RB.run(TECH[0], fw(rx, 0, runZ), 1, rx, 'grin', t, { ball: BALL });
    const look = t < 0.75 ? lerp(-0.7, 0.75, ease(0.12, 0.62, t)) : lerp(0.75, 0.0, ease(0.8, 1.3, t)), cringe = ease(0.12, 0.3, t) * (1 - ease(0.7, 1.1, t)), clutch = ease(1.6, 1.85, t);
    const ex = [[-9, 'worried'], [0.2, 'shock'], [0.55, 'pain'], [1.05, 'worried'], [1.45, 'surprised'], [1.78, 'shock'], [2.2, 'pain'], [2.65, 'sad']];
    pose(PLAYER, PP, 0.05, clutch > 0.5 ? 'head' : 'clutch', ex, t, { turn: look, lean: -0.06 * cringe, ...tremble(t, 1 + cringe) });
    // the second runner and the referee, far back, keep the field alive
    { const k2 = lin(0.7, 2.2, t), x2 = lerp(8, 24, k2); if (k2 > 0 && k2 < 1) RB.run(TECH[1], fw(x2, 0, -15.5), 1, x2, 'grin', t, { ball: BALL2 }); }
    if (t > 0.55) pose(REF, fw(18.6, 0, -17.5), -0.3, 'cheer', 'stern', t, { ph: 1 }); }, O({ place: 'grid16', half: 6, focusOn: PLAYER, dofType: 'off', board: board(TRACK0, 0.24), crowd: (t) => ({ cheer: 0.3 + 0.5 * ease(1.6, 1.9, t), stand: 0.2 }) }));
  fx(0.34, 'dust', () => fw(13.2, 0.1, runZ), 0.7); fx(0.5, 'dust', () => fw(16.6, 0.1, runZ), 0.6); fx(1.74, 'sparkle', () => FIELD.localToWorld(FM.board.clone().add(V(-0.6, 0.6, 0.4))), 0.9);
  // A0b: the scratch side in a line in front of their bench; the camera trucks along them
  const LINE = [[CUMB[2], 11.4, 'idle', [[-9, 'focus'], [T_IT + 0.7, 'bored']], { book: 0 }], [CUMB[0], 12.5, 'idle', [[-9, 'sceptical'], [T_IT + 0.5, 'worried']], {}], [PLAYER, 13.6, 'clutch', [[-9, 'worried'], [T_IT + 0.6, 'sad']], {}], [CUMB[4], 14.7, 'shrug', [[-9, 'surprised'], [T_IT + 0.8, 'sceptical']], {}], [CUMB[1], 15.8, 'idle', [[-9, 'sleepy'], [T_IT + 0.9, 'bored']], {}]];
  shot(T_IT, 'field16', camT(T_IT, (t) => dolly(fw, t, T_IT, T_AND, [11.4, 1.42, -18.0], [15.2, 1.42, -18.2], [12.4, 1.2, -23.2], [15.0, 1.2, -23.2], 40)), (u, t) => {
    LINE.forEach(([c, x, ps, ex], i) => { const ph = i * 1.3; if (c === CUMB[2]) { pose(c, fw(x, 0, -22.2), 0.1, 'hold', ex, t, { nod: 0.18, tilt: 0.04 * Math.sin(t * 2 + ph) }); const m = hand(c, 'l').add(hand(c, 'r')).multiplyScalar(0.5); put(BOOKS[0], m.add(V(0, 0.05, 0.04)), [1.1 + 0.05 * Math.sin(t * 3), 0, 0]); }
      else if (c === CUMB[0]) pose(c, fw(x, 0, -22.2), -0.1, 'head', ex, t, { tilt: 0.05 * Math.sin(t * 3 + ph), hl: [-0.3, 1.62 + 0.04 * Math.sin(t * 9), 0.05], hr: [0.3, 1.6 - 0.04 * Math.sin(t * 9), 0.05] });
      else pose(c, fw(x, 0, -22.2), 0.05 * (i - 2), ps, ex, t, { ...(c === PLAYER ? tremble(t) : { tilt: 0.05 * Math.sin(t * 2.4 + ph), dy: 0.01 * Math.sin(t * 3 + ph) }) }); });
    pose(ALLENK, fw(17.0, 0, -22.4), -0.15, 'cheer', [[-9, 'grin'], [T_IT + 0.5, 'laugh']], t, { dy: 0.04 * Math.abs(Math.sin(t * 6)), ph: 2 }); }, O({ place: 'grid16', half: 6, focusOn: PLAYER, dofType: 'ms', board: { tech: 222, cumb: 0, quarter: 4 }, crowd: { cheer: 0.2 } }));
  // A0c: Heisman on the Tech sideline; he points, cold, on 'every'
  const HP = fw(FM.heisman.x, 0, FM.heisman.z);
  shot(T_AND, 'field16', camT(T_AND, (t) => snap(dolly(fw, t, T_AND, TB(1), [-1.85, 1.62, -21.7], [-1.95, 1.62, -22.2], [-2.2, 1.68, -25.4], [-2.2, 1.68, -25.4], 40), t, T_EVERY, 7)), (u, t) => {
    const pt = ease(T_EVERY - 0.25, T_EVERY, t); pose(HEISMAN, HP, 0.15, pt > 0.5 ? 'point' : 'idle', [[-9, 'stern'], [T_AND + 0.5, 'focus'], [T_EVERY, 'angry'], [wt(0, 'single', 0.9), 'smug'], [wt(0, 'point', 0.95), 'stern']], t, { hl: [-0.26, 0.98, 0.12], tilt: 0.03 * Math.sin(t * 2), nod: -0.05 * pt });
    heis(t, 0);
    [TECH[2], TECH[3], TECH[4]].forEach((c, i) => pose(c, fw(-7.6 + i * 1.5, 0, -26.45), 0, 'sit', [[-9, 'grin'], [T_AND + 0.4 + 0.2 * i, 'laugh']], t, { seat: 0.46, edge: 0.18, dy: 0.02 * Math.abs(Math.sin(t * 5 + i)), tilt: 0.05 * Math.sin(t * 3 + i) })); }, O({ place: 'grid16', half: 5, focusOn: HEISMAN, board: { tech: 222, cumb: 0, quarter: 4 }, crowd: { cheer: 0.25 } }));
  { const seatQA = () => { X.SEAT.set(TECH[2], FIELD); X.SEAT.set(TECH[3], FIELD); X.SEAT.set(TECH[4], FIELD); }; const s = X.S.at(-1), a = s.act; s.act = (u, t) => { const r = a(u, t); seatQA(); return r; }; }
}

// ================================================================ [1] the rule: a touchdown is six; a normal game
const T_TD = wt(1, 'touchdown', 0.2), T_WORTH = wt(1, 'worth', 0.31) - 0.06, T_SIX = wt(1, 'six', 0.36), T_A = wt(1, 'A', 0.55, 2) - 0.06, T_21 = wt(1, 'twenty-one', 0.78), T_14 = wt(1, 'fourteen', 0.9);
{ const a = TB(1) - 0.04;
  // A1a: low behind the +x goal: the runner comes at us and crosses the line between the posts on 'touchdown'
  const xr = (t) => { const q = t - T_TD; return q < 0 ? G16.GL + 7.0 * q : G16.GL + 7.0 * q - 5.0 * q * q; };
  shot(a, 'field16', camT(a, (t) => dolly(fw, t, a, T_WORTH, [56.5, 0.75, 3.6], [55.6, 0.8, 3.3], [44.5, 1.6, 0.3], [45.4, 1.7, 0.2], 40)), (u, t) => {
    const x = Math.min(xr(t), 50.2), over = t > T_TD; RB.run(TECH[1], fw(x, 0, 0.6), 1, x, over ? 'laugh' : 'grin', t, { ball: BALL });
    if (over) { const up = ease(T_TD, T_TD + 0.25, t); BALL.position.y += 0.4 * up; BALL.updateMatrixWorld(true); }
    { const dk = lin(T_TD - 0.75, T_TD - 0.05, t); if (dk > 0) RB.dive(CUMB[1], fw(41.6, 0, -2.3), fw(44.2, 0, -0.6), dk, V(1, 0, 0.6), t, { expr: [[-9, 'shock'], [T_TD, 'pain']] }); else RB.run(CUMB[1], fw(lerp(38, 41.6, lin(a, T_TD - 0.75, t)), 0, -2.3), 1, t * 8, 'panic', t); }
    { const rk = ease(T_TD + 0.02, T_TD + 0.18, t); pose(REF, fw(46.4, 0, -4.4), -0.5, rk > 0.5 ? 'cheer' : 'idle', [[-9, 'focus'], [T_TD + 0.05, 'stern']], t, { ph: 0.5 }); RB.whistleAt(REF, t > T_TD - 0.1 && t < T_TD + 0.5 ? 'mouth' : 'chest'); } }, O({ place: 'grid16', half: 8, focusOn: TECH[1], dofType: 'fs', board: { tech: 0, cumb: 0, quarter: 1 }, crowd: (t) => ({ cheer: t > T_TD ? 0.8 : 0.3, stand: t > T_TD ? 0.5 : 0 }) }));
  fx(T_TD + 0.02, 'dust', () => fw(G16.GL + 0.4, 0.1, 0.6), 0.9); fx(T_TD + 0.05, 'sparkle', () => fw(G16.GL, 3.2, 0), 0.8);
  { const prev = X.chipFn; X.chipFn = (t) => { if (t >= T_TD + 0.1 && t < T_A - 0.05) return ['TOUCHDOWN = *6*', clamp((t - T_TD - 0.1) / 0.15) * clamp((T_A - 0.05 - t) / 0.15)]; if (t >= T_21 - 0.1 && t < TB(2) - 0.1) return ['NORMAL GAME: *21-14*', clamp((t - T_21 + 0.1) / 0.15) * clamp((TB(2) - 0.1 - t) / 0.15)]; return prev ? prev(t) : null; }; }
  // A1b: the scoreboard; the boy on the platform hangs TECH 6 on 'six'
  const BB = FM.board, BOYP = fw(FM.boy.x, FM.boy.y, FM.boy.z);
  shot(T_WORTH, 'field16', camT(T_WORTH, (t) => dolly(fw, t, T_WORTH, T_A, [BB.x + 1.2, BB.y - 1.3, BB.z + 9.2], [BB.x + 1.1, BB.y - 1.2, BB.z + 8.2], [BB.x + 0.9, BB.y - 0.15, BB.z], [BB.x + 0.9, BB.y - 0.1, BB.z], 40)), (u, t) => {
    const reach = ease(T_SIX - 0.35, T_SIX - 0.1, t) * (1 - ease(T_SIX + 0.3, T_SIX + 0.6, t)); pose(BOY, BOYP, -0.5, 'idle', [[-9, 'focus'], [T_SIX, 'grin']], t, { R: reach > 0.05 ? fw(BB.x + 2.6, BB.y + 0.9 + 0.1 * Math.sin(t * 6), BB.z + 0.25) : null, L: fw(BB.x + 3.4, BB.y - 0.95, BB.z + 0.3), lean: 0.1 * reach, tilt: 0.04 * Math.sin(t * 3) });
    const pl = hand(BOY, 'l'); put(HELMS[0], pl, [0, 0, 0], 0.0001); HELMS[0].visible = false; }, O({ place: 'grid16', half: 6, focusOn: BOY, dofType: 'fs', board: board([[-9, 0, 0, 1], [T_SIX, 6, 0, 1]], 0.3), crowd: { cheer: 0.5 } }));
  // A1c: a normal game: the board shows 21 - 14; a gold and a maroon player shake hands in front of it
  shot(T_A, 'field16', camT(T_A, (t) => dolly(fw, t, T_A, TB(2), [14.6, 1.0, -14.8], [14.4, 1.05, -15.6], [14.1, 3.5, -24], [14.1, 3.6, -24], 42)), (u, t) => {
    const sh = Math.sin(t * 9) * 0.04, mid = fw(14.05, 1.06 + sh, -19.55);
    pose(TECH[2], fw(13.45, 0, -19.6), 0.9, 'idle', [[-9, 'happy'], [T_21 + 0.1, 'grin'], [T_14 + 0.1, 'kind']], t, { R: mid, tilt: 0.04 * Math.sin(t * 3) });
    pose(CUMB[3], fw(14.65, 0, -19.5), -0.9, 'idle', [[-9, 'kind'], [T_21 + 0.2, 'happy'], [T_14 + 0.15, 'grin']], t, { R: mid.clone().add(V(0.02, 0.0, 0.03)), tilt: -0.04 * Math.sin(t * 3) });
    X.touch(TECH[2], CUMB[3]);
    [[TECH[4], 10.6, -21.4, 'cheer'], [CUMB[5], 17.6, -21.0, 'idle']].forEach(([c, x, z, ps], i) => pose(c, fw(x, 0, z), 0.2 - 0.4 * i, ps, i ? 'sceptical' : 'laugh', t, { ph: i, dy: 0.03 * Math.abs(Math.sin(t * 5 + i)) })); }, O({ place: 'grid16', half: 7, focusOn: TECH[2], dofType: 'fs', board: board([[-9, 0, 0, 4], [T_21, 21, 0, 4], [T_14, 21, 14, 4]], 0.3), crowd: (t) => ({ cheer: 0.25 + 0.3 * ease(T_14, T_14 + 0.2, t), stand: 0.1 }) }));
}

// ================================================================ [2] 1916: Cumberland College; football scrapped
const T_TENN = wt(2, 'Tennessee', 0.36), T_HAD = wt(2, 'had', 0.68) - 0.06, T_SCRAP = wt(2, 'scrapped', 0.76), T_FOOT2 = wt(2, 'football', 0.84);
{ const a = TB(2) - 0.04;
  { const prev = X.chipFn; X.chipFn = (t) => { if (t >= T_TENN - 0.05 && t < T_HAD - 0.05) return ['TENNESSEE', clamp((t - T_TENN + 0.05) / 0.15) * clamp((T_HAD - 0.05 - t) / 0.15)]; return prev ? prev(t) : null; }; }
  // A2a: the campus: crane down from the cupola to the sign; students walk the path; the groundsman carries off a goal post
  shot(a, 'campus16', camT(a, (t) => dolly(cw, t, a, T_HAD, [2.6, 7.5, 13.5], [-0.4, 2.2, 12.0], [0, 9.5, -14], [-5.0, 0.9, -0.6], 44, true), 'ws'), (u, t) => {
    const k = lin(a, T_HAD, t);
    X.walkTo(STU[0], cw(-9, 0, 4.2), cw(-1.5, 0, 4.2), k, 0, 1, PI / 2, 'hold', 'happy', t, { hl: [-0.12, 1.05, 0.3], hr: [0.12, 1.05, 0.3] }); put(BOOKS[1], hand(STU[0], 'l').add(hand(STU[0], 'r')).multiplyScalar(0.5).add(V(0, 0.04, 0.05)), [0, 0.3, 0]);
    X.walkTo(STU[2], cw(6, 0, 3.6), cw(0.6, 0, 3.6), k, 0, 1, -PI / 2, 'idle', 'sceptical', t, {}); put(BOOKS[2], hand(STU[2], 'r').add(V(0, 0.02, 0.04)), [PI / 2, 0, 0.2]);
    X.walkTo(STU[1], cw(1.2, 0, 7.0), cw(-3.5, 0, 6.2), k, 0, 1, -PI / 2, 'idle', 'kind', t, {});
    // the groundsman shoulders a white upright and walks off right
    const gk = lin(a + 0.3, T_HAD, t), gp = cw(lerp(4.5, 9.5, gk), 0, 1.2); X.walkTo(GROUNDS, cw(4.5, 0, 1.2), cw(9.5, 0, 1.2), gk, 0, 1, PI / 2, 'idle', 'focus', t, { hr: [0.2, 1.72, 0.1], hl: [-0.1, 1.62, 0.2] });
    const sh = hand(GROUNDS, 'r'); put(POST, sh.clone().add(V(-0.2, 0.05, 0)), [0, 0, 1.25]); }, O({ place: 'campus16', half: 12, xf: true, focusOn: STU[0], dofType: 'ws' }));
  // A2b: the office: the dean shuts the cupboard, the padlock drops on 'scrapped', NO FOOTBALL swings on on 'football'
  const CB = OM.cupboard, DP = ow(CB.x + 0.62, 0, CB.z + 0.12);
  shot(T_HAD, 'office16', camT(T_HAD, (t) => dolly(ow, t, T_HAD, TB(3), [CB.x + 0.95, 1.5, CB.z + 2.9], [CB.x + 0.8, 1.48, CB.z + 2.5], [CB.x + 0.1, 1.25, CB.z - 0.6], [CB.x + 0.1, 1.25, CB.z - 0.6], 42)), (u, t) => {
    const shut = ease(T_HAD + 0.05, T_SCRAP - 0.1, t), lock = ease(T_SCRAP - 0.08, T_SCRAP + 0.25, t), sign = ease(T_FOOT2 - 0.1, T_FOOT2 + 0.45, t); OFFICE.userData.cupboard({ doors: shut, lock, sign });
    const lp = OFFICE.localToWorld(OM.lockAt.clone());
    pose(DEAN, DP, -0.55, 'idle', [[-9, 'stern'], [T_SCRAP, 'sad'], [T_FOOT2 + 0.1, 'stern']], t, { R: shut < 0.98 ? ow(CB.x + 0.45 - 0.4 * shut, 1.05, CB.z + 0.55 + 0.25 * (1 - shut)) : lp.clone().add(V(0.12, -0.05 + 0.06 * (1 - lock), 0.05)), L: sign > 0.02 && sign < 0.9 ? ow(CB.x + 0.1, 1.5, CB.z + 0.42) : null, lean: 0.06, tilt: 0.04 * Math.sin(t * 3) }); }, O({ place: 'office16', half: 4, xf: true, focusOn: DEAN }));
  fx(T_SCRAP + 0.02, 'impact', () => OFFICE.localToWorld(OM.lockAt.clone().add(V(0, -0.05, 0.1))), 0.6);
}

// ================================================================ [3] the contract: play Georgia Tech, or pay $3,000
const T_BUT = TB(3) - 0.06, T_GA = wt(3, 'Georgia', 0.5), T_OR = wt(3, 'or', 0.67) - 0.06, T_3K = wt(3, 'three', 0.75), T_DOL = wt(3, 'dollars', 0.88);
{ const D = OM.desk, DP = ow(OM.dean.x, 0, OM.dean.z), CS = 1.6;
  // A3a: top-down insert: the contract slaps down on the desk, the dean's finger runs to GEORGIA TECH
  const slap = T_BUT + 0.3, cAt = ow(D.x + 0.05, D.y + 0.016, D.z + 0.08);
  shot(T_BUT, 'office16', camT(T_BUT, (t) => snap(dolly(ow, t, T_BUT, T_OR, [D.x + 0.06, D.y + 1.75, D.z + 0.2], [D.x + 0.06, D.y + 1.58, D.z + 0.18], [D.x + 0.05, D.y, D.z + 0.04], [D.x + 0.05, D.y, D.z + 0.03], 40), t, T_GA, 5), 'insert'), (u, t) => {
    const dn = ease(slap - 0.25, slap, t), bob = t > slap ? Math.exp(-(t - slap) * 10) * Math.sin((t - slap) * 34) * 0.012 : 0; put(CONTRACT, cAt.clone().add(V(0, 0.35 * (1 - dn) + Math.max(0, bob), -0.1 * (1 - dn))), [0.4 * (1 - dn), 0.05, 0], CS);
    const fy = (T_GA - slap); const fk = ease(slap + 0.15, T_GA, t), fingerP = cAt.clone().add(V(-0.05 + 0.08 * Math.sin(t * 2), 0.03 + 0.015 * Math.sin(t * 9), lerp(-0.2, -0.03, fk)));
    pose(DEAN, DP, 0, 'idle', [[-9, 'stern'], [slap, 'worried'], [T_GA, 'shock']], t, { R: t < slap ? cAt.clone().add(V(0.25, 0.3 * (1 - dn) + 0.04, 0.1)) : fingerP, L: t < slap ? cAt.clone().add(V(-0.25, 0.3 * (1 - dn) + 0.04, 0.1)) : cAt.clone().add(V(-0.3, 0.04, 0.2)), lean: 0.02 }); }, O({ place: 'office16', half: 3, focusOn: null, dofType: 'insert' }));
  fx(slap + 0.01, 'impact', () => cAt.clone().add(V(0, 0.05, 0.25)), 0.6);
  // A3b: the dean holds the contract up to us: $3,000 highlighted on 'three thousand', ringed on 'dollars'; he gulps
  shot(T_OR, 'office16', camT(T_OR, (t) => dolly(ow, t, T_OR, TB(4), [D.x + 0.3, 1.52, D.z + 1.95], [D.x + 0.25, 1.5, D.z + 1.6], [D.x - 0.02, 1.38, D.z - 0.7], [D.x - 0.02, 1.38, D.z - 0.7], 40)), (u, t) => {
    const up = ease(T_OR, T_OR + 0.3, t), cp = ow(D.x - 0.02, lerp(0.9, 1.12, up), D.z - 0.34), shake = 0.006 * Math.sin(t * 31);
    put(CONTRACT, cp.clone().add(V(shake, 0, 0)), [PI / 2 - 0.12, 0, 0.03 * Math.sin(t * 4)], CS); CONTRACT.userData.set({ hi: ease(T_3K - 0.05, T_DOL, t), circle: ease(T_DOL, T_DOL + 0.25, t) });
    const W2 = 0.42 * CS / 2; const L = cp.clone().add(V(-W2 + 0.02, 0.18, 0.02)), R = cp.clone().add(V(W2 - 0.02, 0.18, 0.02));
    pose(DEAN, DP, 0, 'idle', [[-9, 'worried'], [T_3K, 'shock'], [T_DOL - 0.05, 'pain'], [T_DOL + 0.45, 'worried']], t, { L, R, tilt: 0.03 * Math.sin(t * 5), nod: 0.06 * ease(T_DOL, T_DOL + 0.2, t), dy: -0.02 * ease(T_DOL + 0.1, T_DOL + 0.25, t) * (1 - ease(T_DOL + 0.3, T_DOL + 0.5, t)) }); }, O({ place: 'office16', half: 3, focusOn: DEAN }));
}

// ================================================================ [4] the round-up: the fraternity den, the train
const T_BASE = wt(4, 'baseball', 0.06), T_CAPT = wt(4, 'captain', 0.14), T_FRAT = wt(4, 'fraternity', 0.38) - 0.06, T_BROS = wt(4, 'brothers', 0.48), T_LAW = wt(4, 'law', 0.58), T_PUT = wt(4, 'and', 0.75, 2) - 0.06, T_TRAIN = wt(4, 'train', 0.92);
{ const a = TB(4) - 0.04, SOF = RM.sofa.map(p => rw(p.x, 0, p.z)), DOOR = rw(RM.door.x, 0, RM.door.z), OUT = rw(RM.doorOut.x, 0, RM.doorOut.z);
  const sitS = (c, i, ex, t, o = {}) => { pose(c, SOF[i].clone().add(V(0.05 * (i - 1), 0, 0)), 0.08 * (i - 1), 'sit', ex, t, { seat: 0.54, edge: 0.2, ...o }); X.SEAT.set(c, FRAT); };
  // A4a: the door bursts open; Allen strides in with the bat on his shoulder; the sofa jumps
  const burst = T_BASE - 0.05;
  shot(a, 'frat16', camT(a, (t) => dolly(rw, t, a, T_FRAT, [-1.2, 1.5, 3.2], [-1.4, 1.48, 2.75], [-1.95, 1.25, -2.4], [-2.0, 1.25, -2.4], 46)), (u, t) => {
    const k = lin(burst + 0.06, T_CAPT + 0.1, t); if (k < 1) X.walkTo(ALLEN, DOOR.clone().add(V(0, 0, -0.42)), DOOR.clone().add(V(0.05, 0, 0.55)), k, 0, 1, 0.1, 'idle', [[-9, 'grin']], t, { hr: [0.3, 1.6, -0.05] }); else pose(ALLEN, DOOR.clone().add(V(0.05, 0, 0.55)), 0.3, 'wave', [[-9, 'grin'], [T_CAPT + 0.3, 'laugh']], t, { hl: [-0.28, 1.55, -0.02] });
    if (t < burst + 0.06) ALLEN.root.visible = false; else put(BAT, hand(ALLEN, k < 1 ? 'r' : 'l').add(V(0, 0.02, 0)), null); BAT.lookAt(hand(ALLEN, k < 1 ? 'r' : 'l').add(V(-0.35, 0.35, -0.5))); BAT.rotateX(PI / 2); BAT.updateMatrixWorld(true);
    const jump = ease(burst, burst + 0.15, t);
    sitS(STU[0], 2, [[-9, 'sleepy'], [burst + 0.05, 'shock'], [burst + 0.6, 'surprised']], t, { turn: -0.4 * jump, dy: 0.05 * jump * (1 - ease(burst + 0.2, burst + 0.5, t)) });
    sitS(STU[1], 1, [[-9, 'bored'], [burst + 0.1, 'shock'], [burst + 0.7, 'sceptical']], t, { turn: -0.5 * jump, dy: 0.06 * jump * (1 - ease(burst + 0.25, burst + 0.55, t)) });
    sitS(STU[2], 0, [[-9, 'focus'], [burst + 0.15, 'surprised'], [burst + 0.8, 'worried']], t, { turn: -0.5 * jump, hl: [-0.13, 1.02, 0.34], hr: [0.13, 1.02, 0.34] }); put(BOOKS[0], hand(STU[2], 'l').add(hand(STU[2], 'r')).multiplyScalar(0.5).add(V(0, 0.07, 0.04)), [1.2, 0.2, 0]);
  }, O({ place: 'frat16', half: 4, xf: true, focusOn: ALLEN, frat: (t) => ease(burst - 0.05, burst + 0.12, t) }));
  fx(burst + 0.08, 'impact', () => rw(RM.door.x + 0.4, 1.3, RM.door.z - 0.4), 0.7);
  // A4b: Allen hauls a student off the sofa on 'brothers'; tosses a helmet to the law student on 'law'
  const AP = rw(1.8, 0, -1.7), toss = T_LAW - 0.32, UP = rw(1.42, 0, -2.0);
  shot(T_FRAT, 'frat16', camT(T_FRAT, (t) => dolly(rw, t, T_FRAT, T_PUT, [1.2, 1.55, 1.75], [1.1, 1.52, 1.5], [0.95, 1.1, -2.2], [0.93, 1.1, -2.2], 60)), (u, t) => {
    const pull = ease(T_BROS - 0.2, T_BROS + 0.3, t);
    pose(ALLEN, AP, -0.6, 'idle', [[-9, 'grin'], [T_BROS, 'laugh'], [toss, 'grin']], t, { L: SOF[2].clone().lerp(UP, pull).add(V(0.12, 1.05 + 0.1 * pull, 0.22)), R: t < toss ? rw(2.1, 1.0, -1.45) : rw(1.9, 1.7, -1.8), lean: 0.15 - 0.1 * pull });
    if (pull < 0.5) sitS(STU[0], 2, [[-9, 'surprised'], [T_BROS - 0.1, 'shock']], t, { R: hand(ALLEN, 'l').clone().add(V(-0.05, 0, 0)) });
    else { const sp = SOF[2].clone().add(V(0.05, 0, 0)).lerp(UP, ease(0.5, 1, pull)); pose(STU[0], sp, 0.5, 'idle', [[-9, 'shock'], [T_BROS + 0.4, 'worried']], t, { R: hand(ALLEN, 'l').clone().add(V(-0.06, 0, 0)), lean: 0.1 }); }
    X.touch(ALLEN, STU[0]);
    sitS(STU[1], 1, [[-9, 'sceptical'], [T_BROS + 0.2, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 4) });
    const ck = lin(toss, T_LAW + 0.05, t), from = rw(1.9, 1.75, -1.8), to = SOF[0].clone().add(V(-0.05, 1.12, 0.32)); const hp = from.clone().lerp(to, ck); hp.y += 0.9 * 4 * ck * (1 - ck);
    sitS(STU[2], 0, [[-9, 'worried'], [T_LAW, 'shock'], [T_LAW + 0.5, 'sceptical']], t, ck >= 1 ? { L: to.clone().add(V(-0.1, 0, 0)), R: to.clone().add(V(0.1, 0, 0)) } : {});
    if (t >= toss - 0.5) put(HELMS[1], t < toss ? hand(ALLEN, 'r').add(V(0, 0.08, 0)) : hp, [0.3 * ck * 6, 0.5, 0]); }, O({ place: 'frat16', half: 4, focusOn: ALLEN, frat: 1 }));
  // A4c: the depot: the scratch team climbs into the carriage; Allen waves them on; steam on 'train'
  const D0 = DEPOT.userData.doorAt(18), DOOR2 = dw(D0.x, D0.y, D0.z), AL = dw(D0.x + 0.75, DM.platformY, 1.15);
  shot(T_PUT, 'depot16', camT(T_PUT, (t) => dolly(dw, t, T_PUT, TB(5), [D0.x + 2.7, 2.3, 4.1], [D0.x + 2.35, 2.25, 3.75], [D0.x - 0.25, 1.85, 0.9], [D0.x - 0.2, 1.85, 0.9], 44)), (u, t) => {
    const q = [STU[3], STU[4], STU[5]]; q.forEach((c, i) => { const k = lin(T_PUT + i * 0.36, T_PUT + 0.6 + i * 0.36, t), A_ = dw(D0.x - 2.6 + 0.7 * i, DM.platformY, 1.6 + 0.35 * i), B_ = dw(D0.x, DM.platformY, D0.z + 0.6);
      if (k < 1) X.walkTo(c, A_, B_, k, 0, 1, PI / 2 + 0.25, 'idle', [[-9, i === 1 ? 'worried' : 'sceptical']], t, {}); else { const up = ease(0, 0.4, (t - (T_PUT + 0.6 + i * 0.36)) / 0.5); pose(c, B_.clone().add(V(0, 0.32 * up, -0.55 * up)), PI, 'idle', 'worried', t, {}); if (up > 0.9) c.root.visible = false; } });
    put(HELMS[2], hand(STU[4], 'r').add(V(0, -0.02, 0.05)), [0, 0, 0]);
    pose(ALLEN, AL, 0.75, 'wave', [[-9, 'grin'], [T_TRAIN, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 4) }); }, O({ place: 'depot16', half: 8, xf: true, focusOn: ALLEN, train: 18 }));
  fx(T_TRAIN - 0.05, 'steam', () => DEPOT.localToWorld(DEPOT.userData.chimneyAt(18)), 1.4); fx(T_PUT + 0.2, 'steam', () => DEPOT.localToWorld(DEPOT.userData.chimneyAt(18)), 1.0);
}

// ================================================================ [5] scored, and scored, and scored; Heisman's line
const T_SC1 = wt(5, 'scored', 0.25), T_AND5 = wt(5, 'and', 0.3) - 0.06, T_SC2 = wt(5, 'scored', 0.4, 2), T_SC3 = wt(5, 'scored', 0.55, 3), T_HIT = wt(5, 'Hit', 0.6) - 0.06, T_CLEAN = wt(5, 'clean', 0.68), T_HARD = wt(5, 'hard', 0.85);
{ const a = TB(5) - 0.04;
  // A5a: a runner goes through two diving Cumberland men and scores on 'scored'
  const xr = (t) => G16.GL + 8.5 * (t - T_SC1);
  shot(a, 'field16', camT(a, (t) => dolly(fw, t, a, T_AND5, [50.5, 1.0, 9.2], [50.0, 1.05, 8.4], [42.0, 1.1, 1.0], [43.2, 1.1, 0.8], 42)), (u, t) => {
    const x = Math.min(xr(t), 49.5); RB.run(TECH[3], fw(x, 0, 1.2), 1, x, t > T_SC1 ? 'laugh' : 'grin', t, { ball: BALL });
    [[CUMB[0], -1.4, T_SC1 - 0.55], [CUMB[6], 2.6, T_SC1 - 0.35]].forEach(([c, dz, t0], i) => { const k = lin(t0, t0 + 0.6, t); const A_ = fw(41.2 + 1.4 * i, 0, 1.2 + dz), B_ = fw(42.4 + 1.6 * i, 0, 1.2 + dz * 0.25); if (k > 0) RB.dive(c, A_, B_, k, V(0.3, 0, -Math.sign(dz)), t, { expr: [[-9, 'angry'], [t0 + 0.35, 'pain']] }); else pose(c, A_, PI / 2, 'idle', 'panic', t, { lean: 0.15 }); });
    pose(REF, fw(46.8, 0, 6.2), -0.9, t > T_SC1 + 0.05 ? 'cheer' : 'idle', [[-9, 'focus'], [T_SC1 + 0.05, 'stern']], t, { ph: 2 }); }, O({ place: 'grid16', half: 8, xf: true, focusOn: TECH[3], dofType: 'fs', board: { tech: 62, cumb: 0, quarter: 2 }, crowd: (t) => ({ cheer: t > T_SC1 ? 0.75 : 0.35, stand: t > T_SC1 ? 0.4 : 0.1 }) }));
  fx(T_SC1 - 0.1, 'impact', () => fw(G16.GL - 3.2, 0.6, 1.0), 0.7); fx(T_SC1, 'dust', () => fw(G16.GL, 0.1, 1.2), 0.8);
  // A5b: behind the posts: two more runners score, the referee's arms go up each time
  shot(T_AND5, 'field16', camT(T_AND5, (t) => dolly(fw, t, T_AND5, T_HIT, [53.2, 1.35, -2.4], [52.6, 1.35, -2.1], [40, 1.3, 0.8], [40, 1.3, 0.6], 40)), (u, t) => {
    [[TECH[4], T_SC2, -1.0, BALL], [TECH[5], T_SC3, 1.6, BALL2]].forEach(([c, ts, z, b], i) => { const x = Math.min(G16.GL + 9 * (t - ts) - (t > ts ? 4 * (t - ts) * (t - ts) : 0), 50.5); if (t > ts - 1.4) RB.run(c, fw(x, 0, z), 1, x, t > ts ? 'laugh' : 'grin', t, { ball: b }); });
    const up = Math.max(ease(T_SC2, T_SC2 + 0.12, t) * (1 - ease(T_SC2 + 0.4, T_SC2 + 0.5, t)), ease(T_SC3, T_SC3 + 0.12, t));
    pose(REF, fw(45.9, 0, 4.6), -2.0, up > 0.5 ? 'cheer' : 'idle', [[-9, 'stern'], [T_SC2, 'focus'], [T_SC3, 'stern']], t, { ph: 3 });
    { const k = lin(T_AND5, T_HIT, t), x = lerp(37, 41.5, k); RB.run(CUMB[2], fw(x, 0, 3.6), 1, x, 'panic', t, { lean: 0.12, step: 0.6 }); } }, O({ place: 'grid16', half: 8, focusOn: TECH[4], dofType: 'fs', board: { tech: 76, cumb: 0, quarter: 2 }, crowd: (t) => ({ cheer: 0.7, stand: 0.35 }) }));
  fx(T_SC2, 'dust', () => fw(G16.GL, 0.1, -1.0), 0.7); fx(T_SC3, 'dust', () => fw(G16.GL, 0.1, 1.6), 0.7);
  // A5c: Heisman to camera: "Hit them clean, but hit them hard!"
  const HP = fw(FM.heisman.x, 0, FM.heisman.z), tk = X.talk('heisman');
  shot(T_HIT, 'field16', camT(T_HIT, (t) => snap(dolly(fw, t, T_HIT, TB(6), [-2.45, 1.62, -22.95], [-2.4, 1.62, -23.35], [-2.2, 1.72, -25.4], [-2.2, 1.72, -25.4], 40), t, T_HARD, 5)), (u, t) => {
    HEISMAN.setTalk(tk); const hit = Math.max(0, 1 - Math.abs(t - T_HARD) / 0.12), jab = Math.max(0, 1 - Math.abs(t - T_CLEAN) / 0.14);
    pose(HEISMAN, HP, 0.05, 'idle', [[-9, 'angry'], [T_CLEAN, 'focus'], [wt(5, 'but', 0.75), 'angry'], [T_HARD, 'shock'], [T_HARD + 0.3, 'angry']], t, { R: fw(-1.9, 1.32 + 0.12 * jab - 0.18 * hit, -25.0), hl: [-0.26, 1.0, 0.14], lean: 0.08 * hit + 0.05 * jab, nod: -0.03 + 0.08 * hit, tilt: 0.04 * Math.sin(t * 4) });
    heis(t, 0);
    [TECH[0], TECH[1], TECH[2]].forEach((c, i) => { pose(c, fw(-6.2 + i * 1.6, 0, -26.45), 0, 'sit', [[-9, 'focus'], [T_HARD + 0.05 * i, 'grin']], t, { seat: 0.46, edge: 0.18, nod: 0.12 * Math.max(0, Math.sin(t * 6 + i)), tilt: 0.03 * Math.sin(t * 3 + i) }); X.SEAT.set(c, FIELD); }); }, O({ place: 'grid16', half: 4, focusOn: HEISMAN, board: { tech: 89, cumb: 0, quarter: 2 }, crowd: { cheer: 0.3 } }));
}

// ================================================================ [6] half time: 126 - 0; the second half made shorter
const T_26 = wt(6, 'twenty-six', 0.33), T_THEY = wt(6, 'They', 0.62) - 0.06, T_SHORT = wt(6, 'shorter', 0.9);
{ const a = TB(6) - 0.04;
  // A6a: low on the grass: the scratch side flops and pants; the board behind flips 119 -> 126
  shot(a, 'field16', camT(a, (t) => dolly(fw, t, a, T_THEY, [14.9, 0.85, -7.6], [14.6, 0.95, -8.6], [14.2, 3.6, -26], [14.2, 3.75, -26], 42)), (u, t) => {
    const br = (ph) => 0.5 + 0.5 * Math.sin(t * 7 + ph);
    RB.slump(PLAYER, fw(14.1, 0, -12.4), 1, t, [[-9, 'sad'], [T_26, 'pain'], [T_26 + 0.6, 'sad']], { dir: V(0.2, 0, 1) }); PLAYER.body.position.y -= 0.01 * br(0); PLAYER.root.updateMatrixWorld(true);
    RB.kneelDown(CUMB[1], fw(12.3, 0, -14.2), 1, t, [[-9, 'pain'], [T_26 + 0.2, 'sad']], { dir: V(0.5, 0, 1) });
    pose(CUMB[0], fw(16.3, 0, -14.0), -0.3, 'lie', [[-9, 'sleepy'], [a + 1.2, 'pain']], t, { seat: 0.14, lie: 1.45, toss: 0.6, chin: 0.2 });
    RB.slump(CUMB[3], fw(17.6, 0, -16.8), 1, t, [[-9, 'worried'], [T_26 + 0.3, 'pain']], { dir: V(-0.4, 0, 1) });
    pose(CUMB[5], fw(10.6, 0, -17.2), 0.4, 'idle', [[-9, 'sad'], [T_26, 'shock']], t, { R: fw(10.95, 1.5 + 0.1 * Math.sin(t * 9), -16.9), tilt: 0.06 * Math.sin(t * 2) }); put(HELMS[0], hand(CUMB[5], 'r').add(V(0, 0.05, 0.02)), [0.4 * Math.sin(t * 9), 0, 0.3]); }, O({ place: 'grid16', half: 9, xf: true, focusOn: PLAYER, dofType: 'fs', board: board([[-9, 119, 0, 2], [T_26, 126, 0, 2]], 0.3), crowd: (t) => ({ cheer: 0.15, hush: 0.1 }) }));
  fx(T_26 + 0.25, 'sparkle', () => FIELD.localToWorld(FM.board.clone().add(V(0.6, 0.6, 0.4))), 0.8);
  // A6b: the referee holds the big pocket watch to us and winds the minute hand back from 15 to 12 on 'shorter'
  { const prev = X.chipFn; X.chipFn = (t) => { if (t >= T_SHORT - 0.05 && t < TB(7) - 0.05) return ['QUARTERS: *12* MIN', clamp((t - T_SHORT + 0.05) / 0.15)]; return prev ? prev(t) : null; }; }
  const RP = fw(20.5, 0, -14.5);
  shot(T_THEY, 'field16', camT(T_THEY, (t) => dolly(fw, t, T_THEY, TB(7), [20.75, 1.5, -12.1], [20.7, 1.48, -12.45], [20.5, 1.42, -14.5], [20.5, 1.42, -14.5], 40)), (u, t) => {
    const wind = ease(T_SHORT - 0.3, T_SHORT + 0.15, t), wp_ = fw(20.42, 1.28, -14.0);
    pose(REF, RP, 0.05, 'idle', [[-9, 'stern'], [T_SHORT - 0.3, 'focus'], [T_SHORT + 0.2, 'smug']], t, { L: wp_.clone().add(V(-0.04, -0.07, 0)), R: wp_.clone().add(V(0.05, 0.07 + 0.01 * Math.sin(t * 30) * wind, 0.0)), tilt: 0.03 * Math.sin(t * 3) });
    put(WATCH, wp_, [-0.15, 0, 0], 1.6); WATCH.userData.set({ min: lerp(15, 12, wind), t });
    [[CUMB[4], 18.0, -18.4], [TECH[1], 23.2, -18.8]].forEach(([c, x, z], i) => { const k = lin(T_THEY, TB(7), t); X.walkTo(c, fw(x, 0, z), fw(x + (i ? -1.6 : 1.6), 0, z + 0.2), k, 0, 1, 0, 'idle', i ? 'grin' : 'sad', t, {}); }); }, O({ place: 'grid16', half: 4, focusOn: REF, board: { tech: 126, cumb: 0, quarter: 2 }, crowd: { cheer: 0.1 } }));
}

// ---------------------------------------------------------------- per-shot extras the page does not know: frat door, depot train
{ for (const s of X.S) { if (!s.place) continue; const act = s.act, door = s.frat, tr = s.train; if (s.place === 'frat16') s.act = (u, t) => { const r = act(u, t); FRAT.userData.door(typeof door === 'function' ? door(t) : door ?? 0); return r; };
  if (s.place === 'depot16') s.act = (u, t) => { DEPOT.userData.update(t, { train: tr }); return act(u, t); }; } }
// a stand-in for B's shots until shots_b.js lands: the player and the 222 - 0 board
const stub = (t0, t1) => shot(t0, 'field16', camT(t0, (t) => dolly(fw, t, t0, t1, [14.3, 1.5, -2.9], [14.2, 1.5, -3.3], [14, 2.6, -14], [14, 2.6, -14], 40)), (u, t) => {
  pose(PLAYER, fw(14, 0, -6), 0, 'clutch', 'worried', t, tremble(t)); }, O({ place: 'grid16', half: 6, focusOn: PLAYER, dofType: 'fs', board: { tech: 222, cumb: 0, quarter: 4 }, crowd: { cheer: 0.2 } }));
PA.helpers = { reset, W: Wof, fw, ow, rw, dw, cw, arcC, dolly, camT, wt, O, pose, put, inv, lin, board, heis, tremble, snap, stub, E };
PA.T = { T_IT, T_AND, T_EVERY, T_TD, T_SIX, T_SCRAP, T_HIT, T_HARD, T_26 };
PA.TRACK = { TRACK0 };
}
