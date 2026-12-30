// Ep 074 shots, beats 7-13 (TB(7) = 34.74 s to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and prop value a pure function of t (frames render out of
// order), every act starts from a clean cast (resetAll: talk, turn, head/body/root rotation, then agent A's reset). Flat Ricks cast, studio finish.
// [7]  B7a (crossfade) the press box: the reporter in his boater holds up the next day's paper, snap in on 'best', his pencil underlines
//      "BEST PLAY OF THE DAY: A RUN THAT LOST SIX YARDS"; a second reporter types behind him.
//      B7b ('was', crossfade) A's field: a Cumberland runner sets off, three gold Tech players hit him on 'run' and shove him six yards back
//      (chip LOST 6 YARDS).  B7c ('Can') close on the Cumberland player, helmet too big: "Can we just go home?" (his own voice, mouth.json 'player').
// [8]  B8a A's scoreboard turns to 222 - 0 on 'twenty-two', the crowd stunned.  B8b ('So') push in on Heisman's cold face on 'coach'.
// [9]  B9a (crossfade, chip SPRING 1916) the baseball diamond: a Cumberland batter swings on 'baseball' and the ball flies.  B9b ('crushed')
//      the 22-0 board: the "22" plate swings down on 'twenty-two', Cumberland cheer, a Tech fielder glares.  B9c ('with') two moustached
//      ringers, smug; a Tech fielder points at them (chip HIRED PROS?).
// [10] B10a (crossfade) Heisman's office: he rips the calendar from MAY to OCTOBER on 'never forgot it'.  B10b ('Twenty-two') he holds up the
//      "22" card; a red third 2 pops in on 'two hundred and twenty-two'.
// [11] B11a (crossfade) the garden race: the little brother breaks the ribbon first on 'little'.  B11b ('then', crossfade, chip 1 YEAR LATER)
//      the road: the big brother breaks the tape on 'beat', the little one a speck far back; the 1 MILE sign pops on 'mile'.
// [12] B12a (crossfade, chip TODAY) the awards stage: the trophy rises out of the stage on its plinth, spots sweeping.  B12b ('named') close on
//      the bronze runner turning.  B12c ('It's') the winner lifts it on 'Heisman', confetti (chip HEISMAN TROPHY).
// [13] B13 (crossfade) A's field: the scoreboard 222 - 0, the Cumberland player and Heisman either side; chip FAIR REVENGE, OR JUST CRUEL?
// Sets and props: prototypes/ricks-look/gridiron1916b.js (mine). A's field, scoreboard and cast (gridiron1916.js) are read from X.P074 or found
// on the page (set userData.kind, cast spec seed); stand-ins from gridiron1916b.js only if A's are missing.
import * as GB from '../../prototypes/ricks-look/gridiron1916b.js';
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';
import { inv as inv0 } from '../../prototypes/ricks-look/brawn2009.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const mixCam = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k) });
const snapIn = (c, t, w, d = 5) => { c.fov = (c.fov ?? 40) - d * ease(w - 0.06, w + 0.1, t); return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); };
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const bump = (t, hits, len = 0.22) => { let a = 0; for (const h of hits) if (t >= h && t < h + len) a = Math.max(a, Math.sin((t - h) / len * Math.PI)); return a; };
const hand = (c, s) => c.handWorld(s, V(0, 0, 0)), headW = (c, dy = 0) => c.head.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0));
const inv = (c, w) => inv0(c, w);
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = inv(c, typeof o.L === 'function' ? o.L() : o.L); if (o.R) q.hr = inv(c, typeof o.R === 'function' ? o.R() : o.R); c.pose(ps, t, q); adj(); } return c; };
// running (or being shoved) without walkTo: legs from the distance covered, the stride along the travel direction after the cheat to camera
const runAt = (c, p, yaw, dist, ex, t, o = {}) => { X.place(c, p, yaw, 'run', E(ex), t, { still: true, dist, dir: 0, ...o }); const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y));
  c.pose('run', t, { ...o, dist, dir }); c.body.rotation.x += o.lean || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0;
  if (o.L || o.R) { const q = { ...o, dist, dir }; if (o.L) q.hl = inv(c, typeof o.L === 'function' ? o.L() : o.L); if (o.R) q.hr = inv(c, typeof o.R === 'function' ? o.R() : o.R); c.pose('run', t, q); c.body.rotation.x += o.lean || 0; c.body.position.y += o.dy || 0; }
  c.root.updateMatrixWorld(true); return c; };
X.INSIDE = X.INSIDE || [];
const RICH = X.RICH;

// ---------------------------------------------------------------- agent A's part (X.P074), found by name, kind or seed; stand-ins otherwise
const P = X.P074 || {};
const pk = (...keys) => { for (const k of keys) { const v = k.split('.').reduce((o, q) => (o == null ? o : o[q]), P); if (v) return v; } return null; };
const bySeed = (seed) => X.CAST.find(c => c.spec && c.spec.seed === seed);
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: RICH, ...spec })); c.qaName = name; return c; };
const setByKind = (re) => { const e = Object.entries(X.SETS).find(([, g]) => g.userData && re.test(g.userData.kind || '')); return e ? e[1] : null; };
const nameOf = (g) => Object.entries(X.SETS).find(([, s]) => s === g)[0];

// my light kinds on the page's LOOK table (the page builds ENV from LOOK after the modules)
if (X.LOOK) { const add = GB.looks(THREE, X.LOOK); for (const [k, q] of Object.entries(add)) if (!X.LOOK[k]) X.LOOK[k] = q; }
const HASL = (k) => !!(X.LOOK && X.LOOK[k] && X.makeEnv);
const L_PRESS = HASL('press16') ? 'press16' : 'day', L_OFF = HASL('hoffice16') ? 'hoffice16' : 'room', L_GARD = HASL('garden') ? 'garden' : 'day', L_STAGE = HASL('stage22') ? 'stage22' : 'stage';
const L_FIELD = pk('env.field', 'looks.field', 'env.FIELD') || (X.LOOK && ['field16', 'grant', 'field'].find(k => X.LOOK[k])) || 'day';

// A's field and scoreboard (gridiron1916.js field(): kind 'grid16', userData.board = the hand-turned board, set({ tech, cumb, from, k }))
BP.bat(THREE);   // ballpark1938.js keeps its THREE in a module variable set by its first prop: gridiron1916.js field() calls BP.pennant, which needs it
const G16 = await import('../../prototypes/ricks-look/gridiron1916.js').catch(() => null);
let FIELD = pk('sets.FIELD', 'sets.field', 'sets.grid', 'FIELD') || setByKind(/grid16|field|gridiron/i);
const STAND = !FIELD; if (STAND) FIELD = X.addSet('b_field', G16 ? await G16.field(X) : GB.fieldStandin(THREE));
FIELD.userData.cam = FIELD.userData.cam || cam;
const FN = nameOf(FIELD), FW = (x, y, z) => wp(FIELD, V(x, y, z)), FMK = (FIELD.userData && FIELD.userData.marks) || {};
const fmk = (n, d) => (FMK[n] && FMK[n].isVector3 ? FMK[n].clone() : d.clone());
let BOARD = (FIELD.userData && (FIELD.userData.board || FIELD.userData.scoreboard)) || pk('props.BOARD', 'props.board', 'props.SCOREBOARD') || null;
if (!BOARD) { BOARD = X.addProp(GB.boardStandin(THREE)); BOARD.userData.mine = true; }
const BOARDM = fmk('board', V(-6, 5, -22));
const boardAt = () => { if (BOARD.userData.mine) showAt(BOARD, FW(BOARDM.x, 0, BOARDM.z), 0, 0, 0); };
// the board: every digit that differs swings down on its hook (k 0..1)
const setScore = (t, tech, cumb, from = null, k = 1) => { const u = BOARD.userData; if (u.set) u.set({ tech, cumb, from, k, home: tech, away: cumb, quarter: 4 }); };
const scoreOpt = (tech, cumb) => ({ board: { tech, cumb, quarter: 4 } });
// A's cast: X.P074.cast, else built here from A's specs (rugby.js people) so the preview matches
const RB = await import('../../prototypes/ricks-look/rugby.js'); await RB.init(X);
const person = (spec, o, name) => { const c = RB.person({ rich: RICH, ...spec }, o); c.qaName = name; return c; };
let PLAYER = pk('cast.PLAYER', 'cast.player', 'cast.HERO', 'cast.hero');
if (!PLAYER) { PLAYER = G16 ? person(G16.playerSpec(0), { num: 7, prop: 'b_player' }, 'b_player') : mk(GB.playerStandSpec(), 'b_player'); if (G16 && G16.bigHelmet) G16.bigHelmet(PLAYER); }
const HEIS = pk('cast.HEISMAN', 'cast.heisman', 'cast.HEIS') || mk(G16 ? G16.heismanSpec() : GB.heismanStandSpec(), 'b_heisman');
let TECHS = pk('cast.TECH', 'cast.tech', 'cast.TECHS', 'cast.techs'); if (!Array.isArray(TECHS) || TECHS.length < 3) TECHS = [0, 1, 2].map(i => G16 ? person(G16.techSpec(i), { num: 'T', prop: 'b_tech' + i }, 'b_tech' + i) : mk(GB.techStandSpec(i), 'b_tech' + i));
const CUMBS = pk('cast.CUMB', 'cast.cumb', 'cast.CUMBS', 'cast.cumbs', 'cast.SIDE', 'cast.side');
const RUNNER = (Array.isArray(CUMBS) && CUMBS.find(c => c !== PLAYER)) || (G16 ? person(G16.playerSpec(2), { num: 22, prop: 'b_runner' }, 'b_runner') : PLAYER);
const BALLF = pk('props.FOOTBALL', 'props.football', 'props.BALL', 'props.ball') || (G16 ? X.addProp(await G16.football(X)) : null);
// my own people
const REP = GB.dress(THREE, mk(GB.reporterSpec(), 'b_reporter'), 'boater'), MATE = mk(GB.mateSpec(), 'b_mate');
const CB = [0, 1].map(i => GB.dress(THREE, mk(GB.cumbBallSpec(i), 'b_cumb' + i), 'cap')), RING = [0, 1].map(i => GB.dress(THREE, mk(GB.ringerSpec(i), 'b_ringer' + i), 'cap'));
const TBL = [0, 1].map(i => GB.dress(THREE, mk(GB.techBallSpec(i), 'b_techball' + i), 'cap'));
const LIL = person(GB.littleSpec(), { prop: 'b_little' }, 'b_little'), BIG = person(GB.bigSpec(), { prop: 'b_big' }, 'b_big'), WIN = mk(GB.winnerSpec(), 'b_winner'), HOST = mk(GB.hostSpec(), 'b_host');
CB.forEach(c => BP.uniform(THREE, c, { text: 'CUMB', color: '#7a1e2c', stroke: '#f2ead6', fs: 66, y: 200, pin: true })); RING.forEach(c => BP.uniform(THREE, c, { text: 'CUMB', color: '#7a1e2c', stroke: '#f2ead6', fs: 66, y: 200, pin: true }));
TBL.forEach(c => BP.uniform(THREE, c, { text: 'TECH', color: '#d8a82a', stroke: '#2a2a32', fs: 66, y: 200, pin: false }));
const MINE = [REP, MATE, ...CB, ...RING, ...TBL, LIL, BIG, WIN, HOST];
const THEIRS = [PLAYER, HEIS, ...TECHS, RUNNER];
resetAll = () => { const r = pk('helpers.reset'); if (r) r(); RB.clean(); for (const c of [...MINE, ...THEIRS]) { P0(c); c.setTalk(null); c.turn = null; } };

// ---------------------------------------------------------------- my sets
const PRESS = X.addSet('b_press', await GB.pressBox(THREE)), PW = (x, y, z) => wp(PRESS, V(x, y, z)), PM = PRESS.userData.marks;
const DIA = X.addSet('b_diamond', GB.diamond(THREE)), DW = (x, y, z) => wp(DIA, V(x, y, z)), DM = DIA.userData.marks; DIA.userData.cam = cam;
const OFF = X.addSet('b_office', await GB.office(THREE)), OW = (x, y, z) => wp(OFF, V(x, y, z)), OM = OFF.userData.marks;
const GAR = X.addSet('b_garden', await GB.garden(THREE, X.A)), GW = (x, y, z) => wp(GAR, V(x, y, z)), GM = GAR.userData.marks;
const LANE = X.addSet('b_lane', await GB.lane(THREE, X.A)), LW = (x, y, z) => wp(LANE, V(x, y, z)), LM = LANE.userData.marks;
const AWD = X.addSet('b_awards', await GB.awards(THREE)), AW = (x, y, z) => wp(AWD, V(x, y, z)), AM = AWD.userData.marks;

// ---------------------------------------------------------------- props
const PAPER = P_(GB.newspaper(THREE)), PEN = P_(GB.pencil(THREE)), CARD = P_(GB.numCard(THREE)), TRO = P_(GB.trophy(THREE)), BAT = P_(BP.bat(THREE)), BALL = P_(BP.baseball(THREE, { r: 0.05 }));
const FOOT = P_((() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 12), X.std('#7a4a26', { roughness: 0.5 })); m.scale.set(0.62, 0.62, 1.0); m.castShadow = true; g.add(m); return g; })());
const PROPS_B = [PAPER, PEN, CARD, TRO, BAT, BALL, FOOT];
{ const r0 = resetAll; resetAll = () => { r0(); for (const p of PROPS_B) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); } PAPER.userData.set({}); CARD.userData.set({}); OFF.userData.calendar.userData.set({ page: 0 }); OFF.userData.card.visible = true;
  DIA.userData.board.userData.set({ cum: 1 }); GAR.userData.tape.set({}); LANE.userData.tape.set({}); LANE.userData.sign.set({}); AWD.userData.lift(1); }; }

// chips: mine first, then A's / the page's labels
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, txt] of CHIPS) if (t >= a - 0.05 && t < b) return [txt, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }

// ================================================================ [7] the press box, the run that lost six yards, "Can we just go home?"
const t7 = { news: wt(7, 'newspaper', 0.05), said: wt(7, 'said', 0.12), best: wt(7, 'best', 0.27), play: wt(7, 'play', 0.32), day: wt(7, 'day', 0.38), was: wt(7, 'was', 0.42), run: wt(7, 'run', 0.46), lost: wt(7, 'lost', 0.53), six: wt(7, 'six', 0.58), yards: wt(7, 'yards', 0.63), can: wt(7, 'Can', 0.72), home: wt(7, 'home', 0.9) };
// [7a] the reporter holds up the paper; the pencil underlines the best play
{ const a = TB(7) - 0.04, b = t7.was - 0.02, R = PM.reporter, rp = PW(R.x, 0, R.z), mp = PW(PM.mate.x, 0, PM.mate.z);
  const paperAt = (t) => { const up = ease(a + 0.02, t7.news + 0.25, t); return PW(R.x - 0.56, lerp(0.62, 1.12, up) + 0.006 * Math.sin(t * 2.6), R.z + 0.32); };
  const camA = (t) => arcC(PW, t, a, b, [R.x - 0.28, 1.42, R.z + 0.2], [R.x - 0.15, 1.58, R.z + 3.2], -0.16, 0.1, { fov: 40 });
  const camB = (t) => arcC(PW, t, a, b, [R.x - 0.42, 1.47, R.z + 0.3], [R.x - 0.36, 1.5, R.z + 2.2], -0.1, 0.08, { fov: 38 });
  shot(a, L_PRESS, camT(a, (t) => mixCam(camA(t), camB(t), ease(t7.best - 0.08, t7.best + 0.14, t)), 'ms'), (u, t) => {
    PRESS.userData.update(t);
    const pp = paperAt(t), tilt = 0.04 * Math.sin(t * 1.7); showAt(PAPER, pp, -0.06, 0.18, tilt); const under = ease(t7.best + 0.05, t7.was - 0.12, t); PAPER.userData.set({ under });
    const g = PAPER.userData.grip, line = PAPER.localToWorld(PAPER.userData.line.clone()), lw = PAPER.userData.lineW, tip = PAPER.localToWorld(V(lerp(-lw / 2, lw / 2, under), PAPER.userData.line.y - 0.03, 0.03));
    const write = ease(t7.best - 0.25, t7.best, t); void line;
    const penTip = tip.clone().lerp(PW(R.x + 0.25, 1.25, R.z + 0.35), 1 - write);
    showAt(PEN, penTip, -0.5, 0, -0.55 + 0.08 * Math.sin(t * 20) * write);
    pose(REP, rp, 0.12, 'idle', [[-9, 'focus'], [t7.news, 'grin'], [t7.best - 0.1, 'scheme'], [t7.day, 'laugh'], [t7.was - 0.25, 'smug']], t, { tilt: 0.06 * Math.sin(t * 2.3) + 0.04 * Math.sin(t * 5), lean: 0.05, dy: 0.008 * Math.sin(t * 5),
      L: () => PAPER.localToWorld(g.r.clone()), R: () => penTip.clone().add(V(0.035, 0.09, 0.05)) });
    // the mate types (hands hop on the keys), glances up at the paper on 'said'
    const ty = (s) => 0.025 * Math.max(0, Math.sin(t * 17 + s));
    pose(MATE, mp, 0.2, 'idle', [[-9, 'focus'], [t7.said, 'surprised'], [t7.said + 0.6, 'focus']], t, { lean: 0.18, nod: 0.1 - 0.12 * bump(t, [t7.said], 0.7), tilt: 0.04 * Math.sin(t * 3),
      L: () => PW(PM.typer.x - 0.1, 1.2 + ty(0), PM.typer.z + 0.05), R: () => PW(PM.typer.x + 0.1, 1.2 + ty(1.7), PM.typer.z + 0.05) });
  }, O({ place: 'b_press', xf: true, focusOn: REP }));
  fx(t7.best + 0.05, 'sparkle', () => PAPER.localToWorld(PAPER.userData.line.clone().add(V(0.15, 0.05, 0.03))), 0.5); }

// [7b] the run: the carrier and three Tech players meet on 'run' and the pile is shoved six yards back by 'yards'
const YD = 0.9144;
{ const a = t7.was - 0.02, b = t7.can - 0.08, F0 = fmk('play', V(-4, 0, 2)), hit = t7.run + 0.06, back = 6 * YD, D = V(1, 0, 0);
  const cx = (t) => F0.x - back * ease(hit + 0.05, t7.yards + 0.12, t);
  const camF = (t) => { const x = lerp(cx(t), cx(t) - 0.4, 0.5) + 0.35 * (t - a); return { p: FW(x + 0.3, 1.3, F0.z + 6.0), l: FW(x, 0.85, F0.z), fov: 40 }; };
  shot(a, L_FIELD, camT(a, camF, 'ms'), (u, t) => {
    setScore(t, 150, 0); const C = FW(cx(t), 0, F0.z), shove = ease(hit, hit + 0.2, t) * (1 - 0.6 * ease(t7.yards + 0.1, t7.yards + 0.4, t));
    RB.pile([RUNNER], TECHS.slice(0, 3), C, D, t, { join: ease(a - 0.2, hit, t), shove, exprW: 'panic', exprB: 'grin' }); if (BALLF) RB.carry(BALLF, RUNNER, 'r', D);
  }, O({ place: FN, xf: true, focusOn: RUNNER, live: 0, ...scoreOpt(150, 0), crowd: (t) => ({ cheer: ease(t7.run, t7.run + 0.3, t), stand: 0.3 }) }));
  fx(hit, 'impact', () => FW(F0.x, 1.0, F0.z + 0.3), 0.9); fx(t7.six, 'dust', () => FW(cx(t7.six), 0.05, F0.z + 0.4), 0.7); fx(t7.yards + 0.15, 'dust', () => FW(cx(t7.yards + 0.15) - 0.6, 0.05, F0.z + 0.3), 0.6);
  CHIPS.push([t7.lost - 0.05, t7.can - 0.1, 'LOST *6 YARDS*']); }

// [7c] the player, close: "Can we just go home?"
{ const a = t7.can - 0.08, b = TB(8) - 0.03, F0 = fmk('play', V(0, 0, 0)), pp = V(F0.x - 6.0, 0, F0.z + 0.6), tk = X.talk('player');
  shot(a, L_FIELD, camT(a, (t) => arcC(FW, t, a, b, [pp.x, 1.5, pp.z], [pp.x + 0.25, 1.6, pp.z + 2.7], 0.18, 0.14, { fov: 38 }), 'ms'), (u, t) => {
    boardAt(); setScore(t, 150, 0); PLAYER.setTalk(tk);
    const hm = bump(t, [t7.home - 0.1], 0.5);
    pose(PLAYER, FW(pp.x, 0, pp.z), 0, 'clutch', [[-9, 'worried'], [t7.can, 'panic'], [t7.can + 0.42, 'sad'], [t7.home - 0.05, 'panic'], [t7.home + 0.3, 'worried']], t, { lean: 0.1 + 0.04 * Math.sin(t * 4), tilt: 0.07 * Math.sin(t * 2.6) - 0.06 * hm, nod: 0.05 * Math.sin(t * 3.3), dy: 0.012 * Math.sin(t * 11) });
    // two Tech players jog back to their huddle behind him, the ball tossed between them
    TECHS.slice(0, 2).forEach((c, i) => { const x = pp.x + 1.8 + 1.1 * i + 1.6 * (t - a), z = pp.z - 3.2 - 0.6 * i; runAt(c, FW(x, 0, z), PI / 2, 1.6 * (t - a) + i, [[-9, 'laugh']], t, { ph: i * 1.7 }); });
  }, O({ place: FN, focusOn: PLAYER, ...scoreOpt(150, 0), crowd: { cheer: 0.3 } })); }

// ================================================================ [8] 222 - 0, and the coach who wanted it
const t8 = { ended: wt(8, 'ended', 0.05), two: wt(8, 'two', 0.12), tt: wt(8, 'twenty-two', 0.28), nothing: wt(8, 'nothing', 0.45), so: wt(8, 'So', 0.62), why: wt(8, 'why', 0.66), coach: wt(8, 'coach', 0.82), that: wt(8, 'that', 0.95) };
{ const a = TB(8) - 0.03, b = t8.so - 0.08, BM = BOARDM;
  shot(a, L_FIELD, camT(a, (t) => snapIn(arcC(FW, t, a, b, [BM.x, 3.4, BM.z + 5], [BM.x + 1.0, 2.4, BM.z + 18.5], 0.12, 0.08, { fov: 42 }), t, t8.tt, 6), 'ws'), (u, t) => {
    boardAt(); setScore(t, 222, 0, [216, 0], clamp((t - (t8.tt - 0.12)) / 0.45));
    // the crowd in front of the board: stunned; A's crowd if the field has one
    if (FIELD.userData.crowd && FIELD.userData.crowd.userData && FIELD.userData.crowd.userData.update) { /* A's update(t, s) runs from the page */ }
    TECHS.slice(0, 3).forEach((c, i) => { const p = FW(BM.x - 1.5 + 1.5 * i, 0, BM.z + 8.5 + 0.4 * (i % 2)); pose(c, p, 0, i === 1 ? 'cheer' : 'idle', [[-9, 'grin'], [t8.tt + 0.05 * i, 'laugh']], t + i * 0.4, { ph: i * 1.1, dy: 0.04 * Math.abs(Math.sin(t * 6 + i)) }); });
  }, O({ place: FN, xf: true, dofType: 'ws', live: 0, board: (t) => ({ tech: 222, cumb: 0, from: [216, 0], k: clamp((t - (t8.tt - 0.12)) / 0.45), quarter: 4 }), crowd: (t) => ({ hush: ease(t8.tt + 0.1, t8.tt + 0.5, t), stand: 0.5 }) }));
  fx(t8.tt + 0.05, 'flash', () => FW(BM.x, 5.0, BM.z + 0.3), 0.8); }
{ const a = t8.so - 0.08, b = TB(9) - 0.03, hp = fmk('heisman', fmk('bench', V(8, 0, -20)).add(V(0, 0, 1.8)));
  shot(a, L_FIELD, camT(a, (t) => { const k = ease(a, t8.coach + 0.1, t); return { p: FW(hp.x + lerp(0.5, 0.18, k), lerp(1.55, 1.68, k), hp.z + lerp(3.2, 1.8, k)), l: FW(hp.x, lerp(1.45, 1.62, k), hp.z), fov: 38 }; }, 'ms'), (u, t) => {
    boardAt(); setScore(t, 222, 0); const fold = ease(a, a + 0.4, t);
    pose(HEIS, FW(hp.x, 0, hp.z), -0.1, 'idle', [[-9, 'stern'], [t8.why, 'focus'], [t8.coach - 0.05, 'smug'], [t8.that + 0.1, 'stern']], t, { tilt: 0.05 * Math.sin(t * 1.9), nod: -0.04 * ease(t8.coach - 0.1, t8.coach + 0.2, t), dy: 0.006 * Math.sin(t * 4),
      L: () => FW(hp.x + lerp(-0.3, 0.12, fold), lerp(0.95, 1.12, fold), hp.z + lerp(0.1, 0.3, fold)), R: () => FW(hp.x + lerp(0.3, -0.12, fold), lerp(0.95, 1.08, fold), hp.z + lerp(0.1, 0.32, fold)) });
  }, O({ place: FN, focusOn: HEIS, ...scoreOpt(222, 0), crowd: { hush: 0.5 } })); }

// ================================================================ [9] that spring: 22 - 0 at baseball, with two ringers
const t9 = { spring: wt(9, 'spring', 0.08), cumb: wt(9, "Cumberland's", 0.15), baseball: wt(9, 'baseball', 0.22), team: wt(9, 'team', 0.28), crushed: wt(9, 'crushed', 0.34), tt: wt(9, 'twenty-two', 0.5), nothing: wt(9, 'nothing', 0.58), withw: wt(9, 'with', 0.66), players: wt(9, 'players', 0.7), called: wt(9, 'called', 0.8), hired: wt(9, 'hired', 0.85), pros: wt(9, 'professionals', 0.9) };
// [9a] the batter: swing on 'baseball', the ball flies, he laughs in the follow-through
{ const a = TB(9) - 0.03, b = t9.crushed - 0.02, bm = DM.batter, hitT = t9.baseball + 0.05;
  shot(a, 'day', camT(a, (t) => arcC(DW, t, a, b, [bm.x + 0.2, 1.2, bm.z - 0.05], [bm.x + 2.3, 1.35, bm.z + 1.25], 0.16, 0.12, { fov: 40 }), 'ms'), (u, t) => {
    const wind = ease(a + 0.2, hitT - 0.25, t), sw = ease(hitT - 0.18, hitT + 0.08, t), go = ease(b + 0.1, b + 0.4, t);   // (never inside the shot: he holds the follow-through, laughing, till the cut)
    // the swing: hands from over the back shoulder round to the front
    const hy = 1.32 + 0.12 * wind - 0.2 * sw, hz = lerp(-0.28, 0.42, sw), hx = lerp(0.12, -0.15, sw);
    const Bp = DW(bm.x, 0.03, bm.z), ry = PI / 2;
    if (go < 0.01) pose(CB[0], Bp, ry, 'idle', [[-9, 'focus'], [hitT - 0.05, 'angry'], [hitT + 0.12, 'laugh']], t, { lean: 0.08 + 0.12 * sw, roll: -0.08 * sw, tilt: 0.04 * Math.sin(t * 3),
      R: () => CB[0].body.localToWorld(V(hx + 0.05, hy, hz)), L: () => CB[0].body.localToWorld(V(hx - 0.04, hy - 0.06, hz - 0.02)) });
    else runAt(CB[0], DW(bm.x + 1.6 * go * go * 2, 0.03, bm.z - 1.2 * go * go * 2), PI * 0.75, 3 * go * go, [[-9, 'laugh']], t, { lean: 0.12 });
    // the bat: in his hands until he lets go, then on the ground
    if (go < 0.01) { const h = hand(CB[0], 'r').lerp(hand(CB[0], 'l'), 0.5), sh = CB[0].body.localToWorld(V(0, 1.2, -0.05)), d = h.clone().sub(sh).setY(0).normalize();
      const out = d.multiplyScalar(lerp(0.4, 1, sw)).add(V(0, lerp(0.95, 0.15, sw), 0)).normalize(); BAT.visible = true; BAT.position.copy(h); BAT.rotation.set(0, 0, 0); BAT.quaternion.setFromUnitVectors(V(0, 1, 0), out); BAT.updateMatrixWorld(true); }
    else showAt(BAT, DW(bm.x + 0.5, 0.04, bm.z + 0.3), PI / 2, 0.4, 0);
    // the ball: comes in, and goes off high to the outfield after the hit
    if (t < hitT) { const k = clamp((t - (hitT - 0.45)) / 0.45); if (k > 0) { BALL.visible = true; BALL.position.copy(DW(lerp(0, bm.x + 0.35, k), lerp(1.5, 0.95, k), lerp(-14, bm.z + 0.35, k))); BALL.updateMatrixWorld(true); } }
    else { const k = t - hitT; BALL.visible = k < 1.4; BALL.position.copy(DW(bm.x + 0.35 + 6 * k, 0.95 + 9 * k - 4.9 * k * k, bm.z + 0.35 - 18 * k)); BALL.updateMatrixWorld(true); }
    BALL.userData.set && BALL.userData.set({ spin: t * 20 });
    DIA.userData.board.userData.set({ cum: 0 });
  }, O({ place: 'b_diamond', xf: true, focusOn: CB[0], crowd: (t) => ({ cheer: ease(t9.baseball, t9.baseball + 0.3, t), stand: ease(t9.baseball, t9.baseball + 0.4, t) * 0.8 }) }));
  fx(hitT, 'impact', () => DW(bm.x + 0.4, 1.0, bm.z + 0.35), 0.8); CHIPS.push([t9.spring - 0.05, t9.crushed - 0.1, 'SPRING 1916']); }
// [9b] the board: the 22 plate swings down on 'twenty-two'; Cumberland cheer, a Tech fielder glares
{ const a = t9.crushed - 0.02, b = t9.withw - 0.06, BMk = DM.board, hang = t9.tt - 0.05;
  shot(a, 'day', camT(a, (t) => snapIn(arcC(DW, t, a, b, [BMk.x + 1.5, 2.0, BMk.z - 0.2], [BMk.x + 9.6, 1.75, BMk.z - 0.6], -0.14, 0.1, { fov: 40 }), t, hang + 0.1, 4), 'ms'), (u, t) => {
    DIA.userData.board.userData.set({ cum: ease(hang, hang + 0.35, t), flash: bump(t, [hang + 0.3], 0.5) });
    const joy = ease(hang + 0.1, hang + 0.3, t);
    [[CB[1], V(BMk.x + 2.4, 0, BMk.z + 0.7), 0], [CB[0], V(BMk.x + 2.2, 0, BMk.z - 0.5), 1]].forEach(([c, m, i]) => { const jump = joy * Math.max(0, Math.sin(t * 9 + i * 1.6)) * 0.18;
      pose(c, DW(m.x, 0, m.z), PI / 2, joy > 0.5 ? 'cheer' : 'idle', [[-9, 'happy'], [hang + 0.1, 'laugh']], t + i * 0.3, { dy: jump, ph: i, tilt: 0.06 * Math.sin(t * 5 + i) }); });
    const tg = DM.glare[1];
    pose(TBL[0], DW(BMk.x + 4.2, 0, BMk.z - 1.3), PI / 2 + 0.45, 'hips', [[-9, 'sceptical'], [hang + 0.15, 'angry']], t, { tilt: 0.05 * Math.sin(t * 2), nod: 0.04 * Math.sin(t * 3), lean: 0.06 * Math.sin(t * 1.5) });
  }, O({ place: 'b_diamond', dofType: 'ws', crowd: (t) => ({ cheer: ease(t9.tt, t9.tt + 0.3, t), stand: 0.7 }) }));
  fx(hang + 0.32, 'sparkle', () => DW(BMk.x + 0.3, 2.75, BMk.z - 1.0), 0.6); }
// [9c] the two ringers, smug; a Tech fielder points at them on 'players' ... 'professionals'
{ const a = t9.withw - 0.06, b = TB(10) - 0.03, r0 = V(2.0, 0.03, 0.8), r1 = V(2.85, 0.03, 0.5), pt = V(3.2, 0.03, 2.0);
  shot(a, 'day', camT(a, (t) => arcC(DW, t, a, b, [2.55, 1.4, 0.75], [2.4, 1.55, 5.35], 0.14, 0.12, { fov: 44 }), 'ms'), (u, t) => {
    DIA.userData.board.userData.set({ cum: 1 });
    const tw = 0.5 + 0.5 * Math.sin(t * 9);
    pose(RING[0], DW(r0.x, r0.y, r0.z), 0.15, 'idle', [[-9, 'smug'], [t9.called, 'scheme'], [t9.pros, 'smug']], t, { tilt: 0.06 * Math.sin(t * 2.2), dy: 0.006 * Math.sin(t * 5),
      R: () => headW(RING[0], -0.12).add(V(0.17, 0, 0.24 + 0.01 * tw)), L: () => DW(r0.x - 0.32, 0.98, r0.z + 0.1) });
    // the second leans on his bat, chewing (head bob), then a slow wink-grin at the lens on 'hired'
    const bp = DW(r1.x + 0.38, 0.03, r1.z + 0.28); showAt(BAT, bp, 0, 0, 0); BAT.rotation.set(0, 0, 0.2); BAT.position.copy(bp); BAT.updateMatrixWorld(true);
    const knob = BAT.localToWorld(V(0, 0.86, 0));
    pose(RING[1], DW(r1.x, r1.y, r1.z), -0.15, 'idle', [[-9, 'bored'], [t9.hired, 'grin'], [t9.pros + 0.2, 'smug']], t, { lean: 0.06, roll: -0.05, nod: 0.05 * Math.max(0, Math.sin(t * 7)), tilt: 0.04 * Math.sin(t * 2),
      R: () => knob.clone().add(V(0, 0.02, 0)), L: () => knob.clone().add(V(-0.03, 0.08, 0.02)) });
    const p = ease(t9.players - 0.25, t9.players + 0.05, t), jab = 0.04 * Math.sin(t * 12) * p;
    pose(TBL[1], DW(pt.x, pt.y, pt.z), -0.85, 'idle', [[-9, 'sceptical'], [t9.players, 'angry'], [t9.pros, 'shock']], t, { lean: 0.04 + 0.06 * p, tilt: 0.05 * Math.sin(t * 3),
      L: () => DW(pt.x - lerp(0.25, 0.62, p) - jab, lerp(0.98, 1.45, p), pt.z + lerp(0.15, -0.12, p)), R: () => DW(pt.x + 0.28, 0.98, pt.z + 0.1) });
  }, O({ place: 'b_diamond', focusOn: RING[0], crowd: { cheer: 0.15, stand: 0.2 } }));
  CHIPS.push([t9.hired - 0.05, TB(10) - 0.04, 'HIRED *PROS?*']); }

// ================================================================ [10] Heisman never forgot: 22 becomes 222
const t10 = { coach: wt(10, 'coach', 0.08), john: wt(10, 'John', 0.15), heis: wt(10, 'Heisman', 0.22), never: wt(10, 'never', 0.33), forgot: wt(10, 'forgot', 0.4), it: wt(10, 'it', 0.48), tt: wt(10, 'Twenty-two', 0.53), became: wt(10, 'became', 0.62), two: wt(10, 'two', 0.7), hundred: wt(10, 'hundred', 0.76), and: wt(10, 'and', 0.8), tt2: wt(10, 'twenty-two', 0.85, 2) };
{ const a = TB(10) - 0.03, b = t10.tt - 0.04, C = OM.calendar, hp = V(C.x - 0.62, 0, C.z + 0.62), tears = [0, 1, 2, 3, 4].map(i => lerp(t10.never - 0.05, t10.it + 0.05, i / 4));
  const page = (t) => { let p = 0; for (const T0 of tears) p += clamp((t - T0) / 0.5); return p; };
  shot(a, L_OFF, camT(a, (t) => arcC(OW, t, a, b, [C.x - 0.4, 1.62, C.z + 0.5], [C.x - 0.15, 1.7, C.z + 3.7], -0.14, 0.12, { fov: 40 }), 'ms'), (u, t) => {
    const p = page(t); OFF.userData.calendar.userData.set({ page: p }); const f = p - Math.floor(p), rip = tears.some(T0 => t >= T0 - 0.14 && t < T0 + 0.1);
    // he grabs the top sheet and rips it down and away, then his hand goes back up for the next one
    const reach = tears.reduce((m, T0) => Math.max(m, bump(t, [T0 - 0.16], 0.34)), 0);
    pose(HEIS, OW(hp.x, 0, hp.z), -0.35, 'idle', [[-9, 'stern'], [t10.never - 0.1, 'angry'], [t10.it + 0.1, 'scheme']], t, { tilt: 0.05 * Math.sin(t * 2.2) + 0.05 * reach, lean: 0.04 + 0.06 * reach, nod: -0.04 * reach,
      R: () => OW(C.x - 0.1 + 0.08 * reach, lerp(1.25, 1.72, Math.max(reach, t > t10.never - 0.3 && t < t10.it + 0.3 ? 0.55 : 0)), C.z + 0.12 + 0.1 * (1 - reach)), L: () => OW(hp.x - 0.3, 0.98, hp.z + 0.12) });
    void f; void rip;
  }, O({ place: 'b_office', xf: true, focusOn: HEIS }));
  tears.forEach((T0, i) => { if (i % 2 === 0) fx(T0 + 0.05, 'dust', () => OW(C.x, 1.7, C.z + 0.15), 0.5); }); }
{ const a = t10.tt - 0.04, b = TB(11) - 0.03, hp = V(0.1, 0, -1.15), grow = (t) => ease(t10.two - 0.08, t10.tt2 + 0.12, t);
  shot(a, L_OFF, camT(a, (t) => snapIn(arcC(OW, t, a, b, [0.1, 1.45, hp.z + 0.3], [0.32, 1.55, hp.z + 2.9], 0.16, 0.12, { fov: 40 }), t, t10.tt2, 5), 'ms'), (u, t) => {
    OFF.userData.calendar.userData.set({ page: 5 }); OFF.userData.card.visible = false;
    const up = ease(a, a + 0.3, t), cp = OW(hp.x + 0.02 * Math.sin(t * 2), lerp(1.12, 1.3, up) + 0.01 * Math.sin(t * 5), hp.z + 0.42); showAt(CARD, cp, -0.05, 0, 0.03 * Math.sin(t * 1.7)); CARD.userData.set({ third: grow(t) });
    const g = CARD.userData.grip;
    pose(HEIS, OW(hp.x, 0, hp.z), 0, 'idle', [[-9, 'stern'], [t10.became, 'focus'], [t10.two, 'scheme'], [t10.tt2 + 0.1, 'smug']], t, { tilt: 0.05 * Math.sin(t * 2.4), nod: 0.03 * Math.sin(t * 3), dy: 0.006 * Math.sin(t * 4.5),
      L: () => CARD.localToWorld(g.l.clone()), R: () => CARD.localToWorld(g.r.clone()) });
  }, O({ place: 'b_office', focusOn: HEIS }));
  fx(t10.tt2 + 0.05, 'sparkle', () => CARD.localToWorld(V(0.21, 0, 0.05)), 0.6); }

// ================================================================ [11] the brothers' race, and a year later
const t11 = { losing: wt(11, 'losing', 0.08), race: wt(11, 'race', 0.18), little: wt(11, 'little', 0.3), brother: wt(11, 'brother', 0.36), then: wt(11, 'then', 0.44), waiting: wt(11, 'waiting', 0.5), year: wt(11, 'year', 0.58), beat: wt(11, 'beat', 0.68), him: wt(11, 'him', 0.73), whole: wt(11, 'whole', 0.86), mile: wt(11, 'mile', 0.92) };
{ const a = TB(11) - 0.04, b = t11.then - 0.03, FZ = GM.FZ, s0 = GM.start, f0 = GM.finish, tL = t11.little, tB = t11.little + 0.32;
  const zAt = (t, T1, z0) => lerp(z0, FZ + 0.6, clamp((t - (a + 0.05)) / (T1 - a - 0.05))) + Math.max(0, (t - T1)) * 0.0;
  shot(a, L_GARD, camT(a, (t) => arcC(GW, t, a, b, [0, 0.8, 0.8], [0.3, 1.5, 7.6], 0.14, 0.1, { fov: 40 }), 'ms'), (u, t) => {
    GAR.userData.update && GAR.userData.update(t); GAR.userData.tape.set({ k: ease(tL - 0.05, tL + 0.4, t), t });
    const lz = t < tL + 0.05 ? zAt(t, tL, s0[0].z) : FZ + 0.6 + 0.5 * ease(tL, tL + 0.5, t), bz = t < tB ? zAt(t, tB, s0[1].z) : FZ + 0.6 + 0.2 * ease(tB, tB + 0.4, t);
    if (t < tL + 0.35) RB.run(LIL, GW(s0[0].x, 0.02, lz), V(0.45, 0, 1), (lz - s0[0].z), [[-9, 'focus'], [tL - 0.1, 'happy']], t, { step: 0.6 });
    else pose(LIL, GW(s0[0].x, 0.02, lz), 0.1, 'cheer', [[-9, 'laugh']], t, { dy: 0.1 * Math.max(0, Math.sin(t * 10)) });
    if (t < tB + 0.15) RB.run(BIG, GW(s0[1].x, 0.02, bz), V(0.45, 0, 1), (bz - s0[1].z), [[-9, 'focus'], [tL, 'shock']], t, { step: 0.7, ph: 0.3 });
    else pose(BIG, GW(s0[1].x, 0.02, bz), -0.15, 'hips', [[-9, 'angry'], [tB + 0.45, 'sad']], t, { tilt: 0.08 * Math.sin(t * 3), lean: 0.05 * Math.sin(t * 4), dy: 0.01 * Math.sin(t * 9) });
  }, O({ place: 'b_garden', xf: true, focusOn: LIL }));
  fx(tL + 0.02, 'sparkle', () => GW(-0.4, 0.95, FZ + 0.1), 0.6); fx(tB + 0.18, 'dust', () => GW(s0[1].x, 0.05, FZ + 0.6), 0.5); }
{ const a = t11.then - 0.03, b = TB(12) - 0.03, Fm = LM.finish, brk = t11.beat + 0.02, Sm = LM.sign;
  shot(a, L_GARD, camT(a, (t) => { const k = ease(a, brk + 0.25, t); return snapIn({ p: LW(Fm.x + 2.5 - 0.4 * k, 1.5, Fm.z + 7.5 - 0.6 * k), l: LW(lerp(Fm.x - 3, Fm.x + 1.1, k), 1.0, Fm.z + 0.2), fov: 42 }, t, t11.mile, 3); }, 'ws'), (u, t) => {
    LANE.userData.tape.set({ k: ease(brk - 0.03, brk + 0.4, t), t }); LANE.userData.sign.set({ pop: ease(t11.mile - 0.1, t11.mile + 0.35, t), t });
    const x = t < brk ? lerp(Fm.x - 5.5, Fm.x, clamp((t - a) / (brk - a))) : Fm.x + 0.9 * ease(brk, brk + 0.5, t);
    if (t < brk + 0.2) RB.run(BIG, LW(x, 0.02, Fm.z + 0.2), 1, x - (Fm.x - 5.5), [[-9, 'focus'], [brk - 0.3, 'grin']], t, { step: 0.75 });
    else pose(BIG, LW(x, 0.02, Fm.z + 0.2), 0.3, 'cheer', [[-9, 'laugh'], [t11.mile, 'smug']], t, { dy: 0.08 * Math.max(0, Math.sin(t * 9)) });
    // the little brother, far, far back down the road, still running
    const lx = LM.far.x + 1.2 * (t - a); RB.run(LIL, LW(lx, 0.02, LM.far.z), 1, 1.2 * (t - a), [[-9, 'pain']], t, { step: 0.5 });
  }, O({ place: 'b_lane', xf: true, dofType: 'ws', focusOn: BIG }));
  fx(brk + 0.02, 'sparkle', () => LW(Fm.x + 0.2, 1.1, Fm.z), 0.7); CHIPS.push([a + 0.02, a + 1.25, '1 YEAR LATER']); }

// ================================================================ [12] today: the trophy named after him
const t12 = { today: wt(12, 'Today', 0.02), biggest: wt(12, 'biggest', 0.1), prize: wt(12, 'prize', 0.16), football: wt(12, 'football', 0.32), named: wt(12, 'named', 0.43), coach: wt(12, 'coach', 0.58), its: wt(12, "It's", 0.7), called: wt(12, 'called', 0.75), heis: wt(12, 'Heisman', 0.82), trophy: wt(12, 'Trophy', 0.9) };
const SY = AM.stageY, PLz = AM.plinth.z;
const trophyOnPlinth = (t, k) => { AWD.userData.lift(k); const top = AWD.userData.plinthG.localToWorld(V(0, 1.03, 0)); showAt(TRO, top, 0, 0.6 * t, 0, 1.35); return top; };
{ const a = TB(12) - 0.03, b = t12.named - 0.05, rise = (t) => ease(t12.today + 0.1, t12.prize + 0.25, t);
  shot(a, L_STAGE, camT(a, (t) => arcC(AW, t, a, b, [0, 1.5, -0.4], [0.6, 3.1, 7.0], 0.12, 0.08, { fov: 42 }), 'ws'), (u, t) => {
    AWD.userData.update(t); trophyOnPlinth(t, rise(t));
    const clap = 0.06 * Math.max(0, Math.sin(t * 13));
    pose(HOST, AW(AM.host.x, SY, AM.host.z), 0.35, 'idle', [[-9, 'kind'], [t12.prize, 'happy']], t, { tilt: 0.04 * Math.sin(t * 2), L: () => AW(AM.host.x - 0.05 + clap, SY + 1.32, AM.host.z + 0.35), R: () => AW(AM.host.x + 0.12 - clap, SY + 1.32, AM.host.z + 0.38) });
    pose(WIN, AW(AM.winner.x + 0.8, SY, AM.winner.z + 0.1), -0.3, 'idle', [[-9, 'surprised'], [t12.prize, 'happy']], t, { tilt: 0.05 * Math.sin(t * 2.6), L: () => AW(AM.winner.x + 0.75 - clap, SY + 1.25, AM.winner.z + 0.45), R: () => AW(AM.winner.x + 0.92 + clap, SY + 1.25, AM.winner.z + 0.45) });
  }, O({ place: 'b_awards', xf: true, dofType: 'ws', focusOn: WIN }));
  fx(t12.prize + 0.2, 'sparkle', () => AW(0, SY + 1.4, PLz), 0.8); CHIPS.push([t12.today - 0.05, t12.prize + 0.6, 'TODAY']); }
{ const a = t12.named - 0.05, b = t12.its - 0.04;
  shot(a, L_STAGE, camT(a, (t) => snapIn(arcC(AW, t, a, b, [0, SY + 1.32, PLz], [0.35, SY + 1.45, PLz + 2.1], 0.22, 0.12, { fov: 38 }), t, t12.coach, 4), 'insert'), (u, t) => {
    AWD.userData.update(t); trophyOnPlinth(t, 1);
  }, O({ place: 'b_awards', dofType: 'insert' }));
  fx(t12.coach, 'sparkle', () => AW(0.12, SY + 1.7, PLz + 0.1), 0.6); }
{ const a = t12.its - 0.04, b = TB(13) - 0.03, wp0 = V(0, SY, PLz + 0.55), lift = t12.heis - 0.05; AWD.userData.burst = lift + 0.05;
  shot(a, L_STAGE, camT(a, (t) => snapIn(arcC(AW, t, a, b, [0, SY + 1.85, wp0.z], [0.3, SY + 2.0, wp0.z + 4.4], -0.16, 0.12, { fov: 40 }), t, lift, 4), 'ms'), (u, t) => {
    AWD.userData.update(t); AWD.userData.lift(1);
    const k = ease(lift - 0.3, lift + 0.15, t), ty = lerp(0.82, 1.95, k) + 0.03 * Math.sin(t * 7) * k, tp = AW(wp0.x, SY + ty, wp0.z + 0.42 - 0.12 * k);
    showAt(TRO, tp, 0, 0.15 * Math.sin(t * 1.5), 0.05 * Math.sin(t * 5) * k, 1.35); const g = TRO.userData.grip;
    pose(WIN, AW(wp0.x, SY, wp0.z), 0, 'idle', [[-9, 'happy'], [lift - 0.15, 'laugh']], t, { dy: 0.02 * Math.abs(Math.sin(t * 6)) * k, tilt: 0.05 * Math.sin(t * 3), lean: -0.05 * k, L: () => TRO.localToWorld(g.l.clone().multiplyScalar(1)), R: () => TRO.localToWorld(g.r.clone()) });
    const clap = 0.06 * Math.max(0, Math.sin(t * 13));
    pose(HOST, AW(wp0.x - 1.25, SY, wp0.z - 0.4), 0.3, 'idle', [[-9, 'happy'], [lift, 'laugh']], t, { L: () => AW(wp0.x - 1.3 + clap, SY + 1.3, wp0.z - 0.05), R: () => AW(wp0.x - 1.12 - clap, SY + 1.3, wp0.z - 0.02) });
  }, O({ place: 'b_awards', focusOn: WIN }));
  fx(lift + 0.05, 'flash', () => AW(-2.6, SY + 1.0, 0.6), 0.5); CHIPS.push([t12.heis - 0.05, TB(13) - 0.04, 'HEISMAN TROPHY']); }

// ================================================================ [13] back at the 222 - 0 board: fair revenge, or just cruel?
{ const a = TB(13) - 0.03, z = DUR, BM = BOARDM, fair = wt(13, 'Fair', 0.05), cruel = wt(13, 'cruel', 0.8), pp = V(BM.x - 0.85, 0, BM.z + 9), hp = V(BM.x + 0.85, 0, BM.z + 9);
  shot(a, L_FIELD, camT(a, (t) => arcC(FW, t, a, z + 0.3, [BM.x, 3.4, BM.z + 6], [BM.x + 0.3, 0.95, BM.z + 17], 0.14, 0.08, { fov: 48 }), 'ms'), (u, t) => {
    boardAt(); setScore(t, 222, 0); const sh = ease(cruel - 0.3, cruel, t);
    pose(PLAYER, FW(pp.x, 0, pp.z), 0.25, sh > 0.5 ? 'shrug' : 'idle', [[-9, 'sad'], [fair + 0.3, 'worried'], [cruel, 'sad']], t, { tilt: 0.07 * Math.sin(t * 2.4), dy: 0.008 * Math.sin(t * 9) });
    pose(HEIS, FW(hp.x, 0, hp.z), -0.25, 'idle', [[-9, 'smug'], [cruel - 0.1, 'scheme']], t, { tilt: 0.05 * Math.sin(t * 1.8), nod: 0.03 * Math.sin(t * 2.7),
      L: () => FW(hp.x + 0.12, 1.12, hp.z + 0.3), R: () => FW(hp.x - 0.12, 1.08, hp.z + 0.32) });
  }, O({ place: FN, xf: true, focusOn: PLAYER, ...scoreOpt(222, 0), crowd: { hush: 0.3, cheer: 0.2 } }));
  CHIPS.push([fair - 0.05, DUR + 1, 'FAIR REVENGE,<br>OR JUST *CRUEL?*']); }

X.P074 = X.P074 || {}; X.P074.B = { LIL, BIG, PRESS, DIA, OFF, GAR, LANE, AWD, PAPER, CARD, TRO, standins: STAND };
}
