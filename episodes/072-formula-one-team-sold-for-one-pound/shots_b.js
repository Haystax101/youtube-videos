// Ep 072 shots, beats 6-11 (TB(6) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and prop value a pure function of t (frames render out of
// order), every act starts from a clean cast (resetAll: talk, turn, head/body/root rotation). Flat Ricks characters, studio finish.
// [6]  B6a (crossfade) the wind tunnel: Ross by the back of the white car points under it; the x-ray tunnel glows in on 'back'
//      B6b the cutaway, side on: air streaks rush under the floor and out through the TUNNEL on 'rushes' ('tunnel' pulses)
//      B6c rear three-quarter: press-down arrows on 'sucks', the car squats on 'down'; the engineer leans on the rear wing
// [7]  B7a the scrutineer holds the rule book open to camera: the red MAX SIZE box draws round the tunnel on 'limited'..'size'
//      B7b Ross leans in, finger to his lips ('never said'), then thumbs back at the car on 'sneak'
//      B7c the cutaway: MAX SIZE box, the second tunnel lights on 'second', gold air through the glowing HOLE on 'through'/'hole', car squats
// [8]  B8a (crossfade) agent A's court: the camera glides along the bench, judges reading; arrives on the president at 'ruled'
//      B8b the president lifts the gavel on 'perfectly' and bangs it on 'legal' (impact, snap in)
//      B8c (crossfade) A's factory: the engineer in a headset leaps: "Get it on every car!" (his own voice, moving mouth)
// [9]  B9a (crossfade) airport check-in: the agent points at the THIS BIG sizer, the traveller lifts his case in on 'suitcase'
//      B9b a second, identical case rolls up; he grabs it on 'bring', grinning; the agent is baffled
// [10] B10a (crossfade) the gala: Ross side-hugs a staff member, the camera glides to Button, who lifts the trophy on 'titles' (confetti)
//      B10b (crossfade) the HQ atrium: the BRAWN sign flips to a plain silver car on 'bought', the white car turns silver on 'team'
//      B10c the trophy cabinet: eight cups pop in from 'eight' (chip 8 MORE TITLES)
// [11] B11 (crossfade) A's factory: Ross holds the one-pound coin up to the lens, the white car behind; chip CLEVER OR CHEATING?
// Sets and props: prototypes/ricks-look/brawn2009b.js (mine). A's factory, court, team car, coin and cast (brawn2009.js) are found on the
// page (by userData.kind / spec seed); stand-ins from the same builders only if A's are missing.
import * as BB from '../../prototypes/ricks-look/brawn2009b.js';
import * as BR from '../../prototypes/ricks-look/brawn2009.js';
import * as SB from '../../prototypes/ricks-look/seoul1988b.js';
import * as PB from '../../prototypes/ricks-look/pepsi1996b.js';
import { makeF1 } from '../../prototypes/ricks-look/f1car.js';
import * as A from '../../prototypes/ricks-look/assets.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR } = X;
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
const inv = (c, w) => BR.inv(c, w);
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = inv(c, typeof o.L === 'function' ? o.L() : o.L); if (o.R) q.hr = inv(c, typeof o.R === 'function' ? o.R() : o.R); c.pose(ps, t, q); adj(); } return c; };
X.INSIDE = X.INSIDE || [];
const RICH = X.RICH;
const P72 = (X.P072 = X.P072 || {});

// ---------------------------------------------------------------- cast: A's people when the page has them (by spec seed), else stand-ins
const bySeed = (seed) => X.CAST.find(c => c.spec && c.spec.seed === seed);
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: RICH, ...spec })); c.qaName = name; return c; };
const theirs = (seed, spec, name) => bySeed(seed) || mk(spec, name);
const ROSS = theirs(7201, BR.ROSS_SPEC, 'b_ross'), BUT = theirs(7202, BR.BUTTON_SPEC, 'b_button'), ENG = theirs(7270, BR.engineerSpec(), 'b_engineer');
const JUD = [0, 1, 2].map(i => theirs(7260 + i, BR.judgeSpec(i), 'b_judge' + i));
// my own people
const SCRUT = mk(BB.scrutSpec(), 'b_scrut'), TRAV = mk(BB.travellerSpec(), 'b_traveller'), AGENT = mk(BB.agentSpec(), 'b_agent');
const STF = (P72.cast && P72.cast.STAFF_B && P72.cast.STAFF_B.length >= 4) ? P72.cast.STAFF_B.slice(0, 4) : [0, 1, 2, 3].map(i => mk(BR.staffSpec(4 + i, 'brawn', { seed: 7560 + i }), 'b_staff' + i)); STF.forEach(c => BR.dressStaff(THREE, c));
const MINE = [ROSS, BUT, ENG, ...JUD, SCRUT, TRAV, AGENT, ...STF];
resetAll = () => { if (P72.helpers && P72.helpers.reset) P72.helpers.reset(); for (const c of MINE) { P0(c); c.setTalk(null); c.turn = null; } };

// ---------------------------------------------------------------- sets: mine, and A's found by kind (stand-ins from A's builders)
const findSet = async (kind, name, make) => { const e = Object.entries(X.SETS).find(([, g]) => g.userData && g.userData.kind === kind); if (e) return e[1]; return X.addSet(name, await make()); };
const TUN = X.addSet('b_tunnel', await BB.tunnel(THREE, A)), TW = (x, y, z) => wp(TUN, V(x, y, z));
const AIR = X.addSet('b_airport', await BB.airport(THREE, A)), AW = (x, y, z) => wp(AIR, V(x, y, z)), AM = AIR.userData.marks;
const GAL = X.addSet('b_gala', await BB.gala(THREE, A)), GW = (x, y, z) => wp(GAL, V(x, y, z)), GM = GAL.userData.marks;
const LOB = X.addSet('b_lobby', await BB.lobby(THREE, A)), LW = (x, y, z) => wp(LOB, V(x, y, z)), LM = LOB.userData.marks;
const COURT = await findSet('court09', 'b_court', () => BR.court(THREE, A)), CW = (x, y, z) => wp(COURT, V(x, y, z)), CM = COURT.userData.marks;
const FAC = await findSet('factory09', 'b_factory', () => BR.factory(THREE, A)), FW = (x, y, z) => wp(FAC, V(x, y, z)), FM = FAC.userData.marks;
const nameOf = (g) => Object.entries(X.SETS).find(([, s]) => s === g)[0];
const CN = nameOf(COURT), FN = nameOf(FAC);
// my own light kind on the page's LOOK table (brawn.html builds ENV from LOOK after the modules): the tunnel's single hard top light
if (X.LOOK && X.LOOK.stage && !X.LOOK.tunnel9) { const { key, ...st } = X.LOOK.stage; void key; X.LOOK.tunnel9 = { ...st, base: 'night', exp: 1.04, dir: new THREE.Vector3(0.42, 1, 0.38).normalize(), sun: [2.9, 2.85, 2.8], amb: [[0.30, 0.34, 0.52], [0.12, 0.13, 0.2]], haze: 0, dust: 0.2, cast: { tint: [0.97, 0.96, 0.97], amb: '#9aa0c0', rim: '#ffffff', lit: [1.42, 1.38, 1.32], shade: [0.56, 0.55, 0.72], side: 0.28, form: 0.95 } }; }
const ENVT = X.LOOK && X.LOOK.tunnel9 && X.makeEnv ? 'tunnel9' : 'stage';

// ---------------------------------------------------------------- props
const CAR = (P72.cars && P72.cars.CAR22) || X.addProp(await BR.teamCar(X, 'brawn')), SILVER = X.addProp(await makeF1(X, { body: '#c8ccd4', trim: '#2a2c34', accent: '#15151c', number: '1' }));
const AF = X.addProp(BB.airflow(THREE));
const BOOK = P_(BB.ruleBook(THREE)), CUP = P_(BB.cup(THREE)), COIN = (P72.props && P72.props.COIN) || P_(BR.coin(THREE)); COIN.rotation.order = 'YXZ';
const GAV = P_(PB.gavel(THREE)), HS = P_(SB.headset(THREE));
const CASE1 = P_(BB.suitcase(THREE, '#e0453a')), CASE2 = P_(BB.suitcase(THREE, '#e0453a')), SIZ = P_(BB.sizer(THREE));
const carAt = (c, p, ry, t, o = {}) => { showAt(c, p, 0, ry, 0); const U = c.userData; U.drive(t, { speed: 0, dist: o.dist ?? 0, rain: false, spray: false }); if (U.hole) { U.hole(0, t); U.hole2(0, t); } if (U.decal) U.decal(1); U.chassis.position.y -= o.sq || 0; c.updateMatrixWorld(true); };
const wearHS = (c) => { c.head.updateMatrixWorld(true); HS.visible = true; c.head.matrixWorld.decompose(HS.position, HS.quaternion, HS.scale); HS.updateMatrixWorld(true); };

// chips: mine first, then A's / the page's labels
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, txt] of CHIPS) if (t >= a - 0.05 && t < b) return [txt, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }

// ================================================================ [6] [7] the wind tunnel
const BELT = 2.5;   // m/s: the rolling road (tunnel.update scrolls at the same speed), so the wheels turn with it
const tunnelCar = (t, sq = 0) => carAt(CAR, TW(0, 0.004, 0), 0, t, { dist: BELT * t, sq });
const diag = (t, o) => { showAt(AF, TW(0, 0.004 - (o.sq || 0), 0)); AF.userData.set({ t, ...o }); };
const t6 = { back: wt(6, 'back', 0.15), car: wt(6, 'car', 0.3), air: wt(6, 'air', 0.4), rush: wt(6, 'rushes', 0.45), tun: wt(6, 'tunnel', 0.6), sucks: wt(6, 'sucks', 0.7), down: wt(6, 'down', 0.8) };
const t7 = { lim: wt(7, 'limited', 0.1), size: wt(7, 'size', 0.2), tun: wt(7, 'tunnel', 0.3), but: wt(7, 'But', 0.4), never: wt(7, 'never', 0.45), sneak: wt(7, 'sneak', 0.6), second: wt(7, 'second', 0.7), through: wt(7, 'through', 0.85), hole: wt(7, 'hole', 0.92) };
// the side-on cutaway framing (car space = tunnel space): the tunnel in the middle of the frame, floor below, arrows above
const sideCam = (t, ta, tb, o = {}) => arcC(TW, t, ta, tb, [-1.55, 0.12, 0.6], [-1.57, 0.52, 4.9], o.az ?? 0.1, o.push ?? 0.1, { fov: o.fov ?? 40 });

// ---------------------------------------------------------------- [6a] Ross by the back of the car, pointing under it
{ const a = TB(6) - 0.05, b = t6.air - 0.1, rp = TW(-3.2, 0, 1.75);
  shot(a, ENVT, camT(a, (t) => arcC(TW, t, a, b, [-2.8, 0.8, 1.1], [-3.9, 1.3, 5.3], -0.16, 0.12, { fov: 40 }), 'ms'), (u, t) => {
    tunnelCar(t); const g = ease(t6.back - 0.1, t6.back + 0.35, t); diag(t, { one: g * 0.9, flow: ease(t6.car - 0.2, t6.car + 0.3, t) * 0.5 });
    const pt = ease(t6.back - 0.35, t6.back + 0.05, t), wag = 0.03 * Math.sin(t * 6);
    pose(ROSS, rp, 0.5, 'idle', [[-9, 'kind'], [t6.back - 0.1, 'focus'], [t6.car + 0.2, 'smug']], t, { lean: 0.08 * pt, tilt: 0.06 * Math.sin(t * 3), dy: 0.01 * Math.sin(t * 5),
      R: () => TW(lerp(-2.95, -2.55, pt), lerp(1.02, 0.7, pt) + wag, lerp(2.0, 1.4, pt)), L: () => TW(-3.5, 0.98, 1.9) });
  }, O({ place: 'b_tunnel', xf: true, focusOn: ROSS })); }

// ---------------------------------------------------------------- [6b] the cutaway: air rushes out through the tunnel
{ const a = t6.air - 0.1, b = t6.sucks - 0.06;
  shot(a, ENVT, camT(a, (t) => sideCam(t, a, b), 'ms'), (u, t) => {
    tunnelCar(t); const pulse = 1 + 0.25 * bump(t, [t6.tun], 0.45);
    diag(t, { one: 0.9 * pulse, flow: lerp(0.5, 1, ease(t6.rush - 0.1, t6.rush + 0.3, t)), flow2: 0 });
  }, O({ place: 'b_tunnel', live: 0 })); }

// ---------------------------------------------------------------- [6c] pressed down: arrows on 'sucks', the car squats on 'down'
{ const a = t6.sucks - 0.06, b = TB(7) - 0.04, ep = TW(-0.45, 0, 1.75);
  const sqK = (t) => 0.035 * ease(t6.down - 0.08, t6.down + 0.18, t);
  shot(a, ENVT, camT(a, (t) => arcC(TW, t, a, b, [-1.1, 0.95, 0.2], [-4.6, 1.75, 4.6], 0.16, 0.12, { fov: 40 }), 'ms'), (u, t) => {
    const sq = sqK(t); tunnelCar(t, sq); diag(t, { one: 0.75, flow: 1, arrows: ease(t6.sucks - 0.05, t6.sucks + 0.45, t), push: ease(t6.down - 0.1, t6.down + 0.15, t), sq });
    const pr = ease(t6.down - 0.15, t6.down + 0.1, t);
    pose(ENG, ep, -0.5, 'kneel', [[-9, 'focus'], [t6.sucks + 0.2, 'surprised'], [t6.down + 0.05, 'shock'], [t6.down + 0.5, 'grin']], t, { q: 1, nod: -0.12 - 0.08 * pr, tilt: 0.06 * Math.sin(t * 4), dy: 0.03 * bump(t, [t6.down], 0.3),
      L: () => TW(-0.75, 0.62 + 0.25 * pr, 1.95), R: () => TW(-0.1, 0.55 + 0.3 * pr, 2.0) });
  }, O({ place: 'b_tunnel', focusOn: ENG }));
}

// ---------------------------------------------------------------- [7a] the scrutineer and the rule book: MAX SIZE drawn round the tunnel
{ const a = TB(7) - 0.04, b = t7.but - 0.08, sp = TW(-3.15, 0, 1.75), tap = t7.tun;
  const bookAt = (t) => { const lift = ease(a, a + 0.35, t); return TW(-3.15, lerp(0.74, 0.8, lift) + 0.008 * Math.sin(t * 3), 2.2); };
  shot(a, ENVT, camT(a, (t) => arcC(TW, t, a, b, [-3.1, 1.36, 1.9], [-2.95, 1.55, 4.75], 0.14, 0.12, { fov: 38 }), 'ms'), (u, t) => {
    tunnelCar(t); diag(t, { one: 0.55, flow: 0.7 }); const bp = bookAt(t); showAt(BOOK, bp, -0.22, 0, 0, 1.3); BOOK.userData.set({ box: ease(t7.lim - 0.05, t7.size + 0.25, t) });
    const g = BOOK.userData.grip, tp = bump(t, [tap - 0.08], 0.35);
    pose(SCRUT, sp, 0, 'idle', [[-9, 'stern'], [t7.lim, 'focus'], [t7.size + 0.3, 'sceptical'], [tap + 0.1, 'stern']], t, { tilt: 0.05 * Math.sin(t * 2.5), dy: 0.008 * Math.sin(t * 5),
      L: () => BOOK.localToWorld(g.l.clone()), R: () => tp > 0.02 ? BOOK.localToWorld(V(0.15, 0.2 + 0.02 * tp, 0.03 + 0.04 * tp)) : BOOK.localToWorld(g.r.clone()) });
  }, O({ place: 'b_tunnel', focusOn: SCRUT }));
}

// ---------------------------------------------------------------- [7b] Ross leans in: shh ... thumbs back at the car on 'sneak'
{ const a = t7.but - 0.08, b = t7.second - 0.14, rp = TW(0.55, 0, 1.7);
  shot(a, ENVT, camT(a, (t) => arcC(TW, t, a, b, [0.62, 1.5, 1.75], [0.95, 1.62, 4.55], -0.16, 0.14, { fov: 38 }), 'ms'), (u, t) => {
    tunnelCar(t); diag(t, { one: 0.4, flow: 0.6 });
    const sh = ease(t7.never - 0.25, t7.never, t) * (1 - ease(t7.sneak - 0.2, t7.sneak, t)), th = ease(t7.sneak - 0.15, t7.sneak + 0.1, t), lean = 0.14 * ease(a, a + 0.4, t);
    pose(ROSS, rp, 0.15, 'idle', [[-9, 'smug'], [t7.never - 0.1, 'scheme'], [t7.sneak + 0.15, 'grin']], t, { lean, tilt: 0.08 * Math.sin(t * 2.2) + 0.08 * sh, nod: 0.04 * Math.sin(t * 3), dy: 0.008 * Math.sin(t * 5),
      R: () => { const h = headW(ROSS); const sp = h.clone().add(V(0.04, -0.1, 0.34)), th0 = TW(0.15 + 0.03 * Math.sin(t * 6), 1.38, 1.5); return sp.lerp(th0, th).lerp(TW(0.9, 1.0, 1.85), 1 - Math.max(sh, th)); },
      L: () => TW(0.2, 0.98, 1.85) });
  }, O({ place: 'b_tunnel', focusOn: ROSS })); }

// ---------------------------------------------------------------- [7c] the cutaway: the second tunnel on top, fed through the hole
{ const a = t7.second - 0.14, b = TB(8) - 0.03;
  const sqK = (t) => 0.03 * ease(t7.hole - 0.1, t7.hole + 0.2, t);
  shot(a, ENVT, camT(a, (t) => sideCam(t, a, b, { az: -0.12, push: 0.12 }), 'ms'), (u, t) => {
    const sq = sqK(t); tunnelCar(t, sq);
    const two = ease(t7.second - 0.08, t7.second + 0.25, t), hole = ease(t7.through - 0.1, t7.through + 0.2, t) * (1 + 0.3 * bump(t, [t7.hole], 0.4));
    diag(t, { one: 0.9, box: 1 - 0.65 * two, two, hole, flow: 1, flow2: ease(t7.through - 0.05, t7.through + 0.35, t), arrows: ease(t7.hole - 0.2, t7.hole + 0.2, t), push: ease(t7.hole - 0.1, t7.hole + 0.2, t), sq });
  }, O({ place: 'b_tunnel', live: 0 }));
  fx(t7.hole + 0.02, 'flash', () => TW(-1.09, 0.08, 1.0), 0.5); }

// ================================================================ [8] the court (A's) and the engineer
const t8 = { judges: wt(8, 'judges', 0.2), ruled: wt(8, 'ruled', 0.3), perf: wt(8, 'perfectly', 0.45), legal: wt(8, 'legal', 0.6), get: wt(8, 'Get', 0.7), every: wt(8, 'every', 0.85) };
const chairs = CM.judges.map(m => { let best = null, bd = 9; COURT.children.forEach(o => { if (!o.isGroup) return; const d = Math.hypot(o.position.x - m.x, o.position.z - (m.z - 0.05)); if (d < bd) { bd = d; best = o; } }); return bd < 0.4 ? best : null; });
const judgeAt = (i, t, ex, o = {}) => { const m = CM.judges[i], c = JUD[i]; if (chairs[i]) X.SEAT.set(c, chairs[i]);
  return pose(c, CW(m.x, m.y - 0.48, m.z + 0.04), 0, 'sit', ex, t, { seat: 0.5, edge: 0.22, ...o }); };
const deskY = CM.bench ? CM.bench.y : 1.585, deskZ = CM.bench ? CM.bench.z : -4.85;
const readPaper = (i, t, ex, ph = 0) => { const m = CM.judges[i], s = Math.sin(t * 2.2 + ph);
  judgeAt(i, t, ex, { lean: 0.12, nod: 0.12 + 0.04 * s, tilt: 0.05 * Math.sin(t * 1.7 + ph), L: () => CW(m.x - 0.2, deskY + 0.02, deskZ - 0.32 + 0.03 * s), R: () => CW(m.x + 0.2, deskY + 0.02 + 0.03 * Math.max(0, s), deskZ - 0.34) }); };
// [8a] glide along the bench: left judge, then the president
{ const a = TB(8) - 0.03, jz = CM.judges[0].z;
  const camL = (t) => ({ p: CW(-1.55 + 0.25 * (t - a), 2.15, jz + 3.6), l: CW(-1.95 + 0.25 * (t - a), 1.8, jz), fov: 40 }), camP = () => ({ p: CW(0.35, 2.12, jz + 3.45), l: CW(0.0, 1.82, jz), fov: 40 });
  shot(a, 'court', camT(a, (t) => mixCam(camL(t), camP(t), ease(t8.judges - 0.25, t8.ruled - 0.05, t)), 'ms'), (u, t) => {
    readPaper(0, t, [[-9, 'focus'], [t8.judges + 0.2, 'sceptical']], 0); readPaper(2, t, [[-9, 'stern']], 1.3);
    const up = ease(t8.judges - 0.1, t8.judges + 0.25, t); judgeAt(1, t, [[-9, 'focus'], [t8.judges + 0.05, 'stern']], { lean: 0.12 - 0.1 * up, nod: 0.14 * (1 - up), L: () => CW(-0.22, deskY + 0.02, deskZ - 0.32), R: () => CW(0.22, deskY + 0.02 + 0.08 * up, deskZ - 0.36) });
  }, O({ place: CN, xf: true, focusOn: JUD[1], live: 0 })); }
// [8b] the gavel: lifted on 'perfectly', down on 'legal'
{ const a = t8.ruled + 0.2, b = t8.get - 0.1, jz = CM.judges[1].z, G = CM.gavel || V(0.5, 1.66, -4.7);
  const ang = (t) => { const up = ease(t8.perf - 0.25, t8.perf + 0.2, t), dn = ease(t8.legal - 0.1, t8.legal, t), re = ease(t8.legal + 0.08, t8.legal + 0.3, t) * 0.4; return lerp(lerp(0.1, -0.9, up), 0.48, dn) - re * 0.5; };
  shot(a, 'court', camT(a, (t) => snapIn(arcC(CW, t, a, b, [0.3, 1.78, jz + 0.7], [0.7, 1.98, jz + 3.3], 0.14, 0.1, { fov: 40 }), t, t8.legal, 6), 'ms'), (u, t) => {
    readPaper(0, t, [[-9, 'sceptical'], [t8.legal + 0.05, 'surprised']], 0.4); readPaper(2, t, [[-9, 'stern'], [t8.legal + 0.05, 'surprised']], 1.1);
    // the gavel: the handle end in his right hand, the head 0.25 m on, swung about x; aimed so the head meets the block at 'legal'
    const A0 = ang(t), headAt = (h) => h.clone().add(V(0, -0.25 * Math.sin(A0), 0.25 * Math.cos(A0)));
    const handT = () => { const blk = CW(G.x, G.y + 0.045, G.z), AL = ang(t8.legal); return blk.clone().sub(V(0, -0.25 * Math.sin(AL), 0.25 * Math.cos(AL))).add(V(0, 0.18 * (1 - ease(t8.legal - 0.1, t8.legal, t)) * ease(t8.perf - 0.25, t8.perf + 0.2, t), -0.02)); };
    judgeAt(1, t, [[-9, 'stern'], [t8.perf - 0.1, 'focus'], [t8.legal - 0.04, 'angry'], [t8.legal + 0.3, 'smug']], { lean: 0.22 + 0.06 * ease(t8.legal - 0.1, t8.legal, t), tilt: 0.04 * Math.sin(t * 3), R: handT, L: () => CW(-0.24, deskY + 0.02, deskZ - 0.3) });
    const h = hand(JUD[1], 'r'); showAt(GAV, headAt(h), A0, 0, 0);
  }, O({ place: CN, focusOn: JUD[1] }));
  fx(t8.legal + 0.01, 'impact', () => CW(G.x, G.y + 0.06, G.z), 0.6); }
// [8c] the factory: the engineer, headset on, leaps: "Get it on every car!"
{ const a = t8.get - 0.1, b = TB(9) - 0.04, em = FM.engineer || V(8.0, 0, -7.6), tk = X.talk('engineer'), j0 = t8.get - 0.02;
  shot(a, 'factory', camT(a, (t) => arcC(FW, t, a, b, [em.x, 1.5, em.z + 0.2], [em.x + 0.35, 1.62, em.z + 3.0], 0.2, 0.14, { fov: 38 }), 'ms'), (u, t) => {
    ENG.setTalk(tk); const jump = Math.max(0, Math.sin(clamp((t - j0) / 0.55) * PI)) * 0.22, up = ease(j0 - 0.1, j0 + 0.15, t), pt = ease(t8.every - 0.2, t8.every + 0.05, t);
    pose(ENG, FW(em.x, 0, em.z), 0, 'idle', [[-9, 'happy'], [j0, 'laugh'], [t8.every, 'grin']], t, { dy: jump, tilt: 0.1 * Math.sin(t * 7), lean: -0.06 * up + 0.1 * pt,
      L: () => FW(em.x - 0.5, lerp(1.0, 2.05, up) + 0.05 * Math.sin(t * 9), em.z + 0.2), R: () => FW(em.x + lerp(0.5, 0.3, pt), lerp(lerp(1.0, 2.05, up), 1.48, pt) + 0.05 * Math.sin(t * 9 + 1), em.z + lerp(0.2, 0.75, pt)) });
    wearHS(ENG);
  }, O({ place: FN, xf: true, focusOn: ENG, lamps: 5, tv: 'logo' }));
  fx(j0 + 0.56, 'dust', () => FW(em.x, 0.05, em.z + 0.1), 0.6); }

// ================================================================ [9] the airport: one bag this big, so bring two
const t9 = { rule: wt(9, 'rule', 0.1), suit: wt(9, 'suitcase', 0.3), only: wt(9, 'only', 0.45), thisw: wt(9, 'this', 0.5), big: wt(9, 'big', 0.55), so: wt(9, 'so', 0.65), bring: wt(9, 'bring', 0.85), two: wt(9, 'two', 0.9) };
const SZ = V(AM.sizer.x, 0, AM.sizer.z), TP = V(AM.traveller.x, 0, AM.traveller.z), AGP = V(AM.agent.x, 0, AM.agent.z);
// case 1: beside him (handle out), lifted over the sizer from 'suitcase', down inside it by 'only'
const case1 = (t) => { const k1 = ease(t9.suit - 0.15, t9.suit + 0.3, t), k2 = ease(t9.suit + 0.3, t9.only + 0.4, t), beside = V(TP.x + 0.42, 0.0, TP.z + 0.18), over = V(SZ.x, 0.7, SZ.z), into = V(SZ.x, 0.035, SZ.z);
  const land = t9.only + 0.4, bo = t > land ? 0.05 * Math.abs(Math.sin((t - land) * 11)) * Math.max(0, 1 - (t - land) / 0.55) : 0;
  const p = k2 > 0 ? over.clone().lerp(into, k2).add(V(0, bo, 0)) : beside.clone().lerp(over, k1).add(V(0, 0.12 * Math.sin(k1 * PI), 0)); return { p, handle: 1 - ease(t9.suit - 0.4, t9.suit - 0.15, t), lift: k1 > 0.01 && k2 < 0.98 }; };
const putCase = (C, p, ry, handle) => { showAt(C, AW(p.x, p.y, p.z), 0, ry, 0); C.userData.set({ handle }); };
X.INSIDE.push(() => (CASE1.visible && SIZ.visible && AW(SZ.x, 0.035, SZ.z).distanceTo(CASE1.position) < 0.05 ? { item: CASE1, container: SIZ } : null));
const sizerOn = (t) => { showAt(SIZ, AW(SZ.x, 0, SZ.z), 0, 0, 0); SIZ.userData.set({ flash: bump(t, [t9.thisw - 0.05], 0.6) + 0.25 * bump(t, [t9.rule], 0.4) }); };
const agentDo = (t, ex, o = {}) => pose(AGENT, AW(AGP.x, 0, AGP.z), 0.25, 'idle', ex, t, { tilt: 0.05 * Math.sin(t * 2.6), dy: 0.008 * Math.sin(t * 5), ...o });
{ const a = TB(9) - 0.04, b = t9.so - 0.08;
  shot(a, 'gallery', camT(a, (t) => arcC(AW, t, a, b, [SZ.x - 0.05, 1.1, -0.1], [SZ.x + 0.25, 1.5, 4.9], -0.16, 0.12, { fov: 40 }), 'ms'), (u, t) => {
    AIR.userData.update(t); sizerOn(t); const c = case1(t); putCase(CASE1, c.p, 0.12, c.handle);
    const pt = ease(t9.rule - 0.2, t9.rule + 0.1, t) * (1 - ease(t9.suit, t9.suit + 0.3, t)), big = ease(t9.thisw - 0.15, t9.thisw + 0.1, t) * (1 - ease(t9.big + 0.35, t9.big + 0.6, t)), wv = 0.08 * Math.sin(t * 9) * big;
    agentDo(t, [[-9, 'kind'], [t9.rule, 'stern'], [t9.thisw - 0.05, 'smug']], { R: () => AW(AGP.x + lerp(0.35, 0.42, big) - 0.5 * Math.abs(wv), lerp(1.12, 1.35, Math.max(pt, big)), AGP.z + lerp(0.45, 0.6, pt)), L: () => pt > 0.02 ? AW(AGP.x - 0.25 - 0.45 * pt, 1.12 + 0.25 * pt, AGP.z + 0.5 + 0.2 * pt) : AW(AGP.x - lerp(0.3, 0.6, big) - wv, lerp(1.1, 1.45, big), AGP.z + lerp(0.45, 0.6, big)) });
    const grab = c.lift ? CASE1.localToWorld(CASE1.userData.carry.clone()) : (c.handle > 0.5 ? CASE1.localToWorld(CASE1.userData.handleTop.clone()) : null);
    const cel = c.lift ? 0 : ease(t9.only + 0.45, t9.only + 0.7, t);
    pose(TRAV, AW(TP.x, 0, TP.z), 0.35, 'idle', [[-9, 'happy'], [t9.suit - 0.1, 'focus'], [t9.only + 0.05, 'grin'], [t9.only + 0.5, 'laugh']], t, { lean: 0.1 * (c.lift ? 1 : 0), dy: 0.008 * Math.sin(t * 5) + 0.035 * cel * Math.abs(Math.sin(t * 7)), tilt: 0.05 * Math.sin(t * 3) + 0.08 * cel * Math.sin(t * 7),
      R: grab ? (() => grab) : (() => AW(TP.x + 0.35 + 0.05 * cel, lerp(1.0, 1.5, cel) + 0.07 * cel * Math.sin(t * 10), TP.z + 0.2 + 0.1 * cel)), L: () => AW(TP.x - 0.32 - 0.08 * cel, lerp(0.98 + 0.06 * Math.sin(t * 4), 1.45 + 0.07 * Math.sin(t * 10 + 1.5), cel), TP.z + 0.15 + 0.1 * cel) });
  }, O({ place: 'b_airport', xf: true, focusOn: TRAV })); }
// [9b] the second, identical case rolls up; he grabs it on 'bring'
{ const a = t9.so - 0.08, b = TB(10) - 0.04, arrive = t9.bring, C2 = V(TP.x - 0.38, 0, TP.z + 0.25), from = V(TP.x - 2.6, 0, TP.z + 0.2);
  const c2 = (t) => from.clone().lerp(C2, 1 - Math.pow(1 - clamp((t - a) / (arrive - a)), 2));
  shot(a, 'gallery', camT(a, (t) => arcC(AW, t, a, b, [TP.x + 0.15, 1.08, 0.1], [TP.x + 0.35, 1.42, 4.6], 0.16, 0.14, { fov: 40 }), 'ms'), (u, t) => {
    AIR.userData.update(t); sizerOn(t); putCase(CASE1, V(SZ.x, 0.035, SZ.z), 0.12, 0);
    const p2 = c2(t); putCase(CASE2, p2, 0.12 + 0.03 * Math.sin(t * 9) * (1 - ease(arrive - 0.1, arrive, t)), 1); CASE2.rotation.z = 0.08 * (1 - ease(arrive - 0.15, arrive + 0.05, t)); CASE2.updateMatrixWorld(true);
    const reach = ease(arrive - 0.35, arrive - 0.05, t), h2 = CASE2.localToWorld(CASE2.userData.handleTop.clone());
    pose(TRAV, AW(TP.x, 0, TP.z), 0.15, 'idle', [[-9, 'grin'], [t9.bring, 'laugh'], [t9.two + 0.1, 'smug']], t, { dy: 0.012 * Math.abs(Math.sin(t * 6)), tilt: 0.07 * Math.sin(t * 3.4),
      L: () => AW(TP.x - 0.32, 1.0, TP.z + 0.2).lerp(h2, reach), R: () => AW(TP.x + 0.4, lerp(1.0, 1.55, ease(t9.two - 0.1, t9.two + 0.15, t)), TP.z + 0.25) });
    const bf = ease(t9.two - 0.1, t9.two + 0.15, t);
    agentDo(t, [[-9, 'smug'], [t9.bring - 0.05, 'surprised'], [t9.two + 0.05, 'shock']], { lean: -0.06 * bf, R: () => AW(AGP.x + 0.3, lerp(1.12, 1.75, bf), AGP.z + 0.4), L: () => AW(AGP.x - 0.3, lerp(1.12, 1.62, bf), AGP.z + 0.45) });
  }, O({ place: 'b_airport', focusOn: TRAV })); }

// ================================================================ [10] champions, the silver car, eight more titles
const t10 = { both: wt(10, 'both', 0.15), won: wt(10, 'won', 0.1), titles: wt(10, 'titles', 0.22), then: wt(10, 'Then', 0.38), bought: wt(10, 'bought', 0.5), team: wt(10, 'team', 0.58), eight: wt(10, 'eight', 0.75), row: wt(10, 'row', 0.95) };
const GY = GM.stageY;
{ const a = TB(10) - 0.04, b = t10.then - 0.06, lift = t10.titles; GAL.userData.burst = lift - 0.05;
  const hugC = () => ({ p: GW(-1.55, 1.95, 3.6), l: GW(-1.75, 1.6 + GY * 0.3, 0.0), fov: 40 }), winC = (t) => ({ p: GW(0.25 + 0.05 * (t - a), 2.45, 4.1), l: GW(0.0, 2.2, 0.0), fov: 40 });
  shot(a, 'stage', camT(a, (t) => snapIn(mixCam(hugC(t), winC(t), ease(t10.both - 0.05, lift - 0.12, t)), t, lift, 4), 'ms'), (u, t) => {
    GAL.userData.update(t);
    // Ross and a staff member side by side, arms round each other's shoulders, bouncing
    const hb = 0.03 * Math.abs(Math.sin(t * 5)), rp = GW(-2.17, GY, 0.2), sp = GW(-1.3, GY, 0.25);
    pose(ROSS, rp, 0.25, 'idle', [[-9, 'laugh'], [a + 0.6, 'happy']], t, { dy: hb, tilt: -0.03 + 0.03 * Math.sin(t * 5), roll: 0.02, R: () => headW(STF[0], -0.38).add(V(0.12, 0, -0.05)), L: () => GW(-2.55, GY + 1.0 + 0.05 * Math.sin(t * 6), 0.45) });
    pose(STF[0], sp, -0.25, 'idle', [[-9, 'grin'], [a + 0.5, 'laugh']], t, { dy: 0.03 * Math.abs(Math.sin(t * 5 + 0.5)), tilt: 0.03, roll: -0.02, L: () => headW(ROSS, -0.4).add(V(-0.14, 0, -0.05)), R: () => GW(-0.92, GY + 1.05 + 0.06 * Math.sin(t * 6), 0.5) });
    // Button with the trophy: at the chest, lifted overhead on 'titles'
    const k = ease(lift - 0.3, lift + 0.1, t), cupY = lerp(1.0, 1.92, k) + 0.03 * Math.sin(t * 7) * k, cp = GW(0.0, GY + cupY, 0.42 - 0.12 * k);
    showAt(CUP, cp, 0, 0.2 * Math.sin(t * 1.5), 0.05 * Math.sin(t * 5) * k); const gp = CUP.userData.grip;
    pose(BUT, GW(0.0, GY, 0.0), 0, 'idle', [[-9, 'happy'], [lift - 0.15, 'laugh']], t, { dy: 0.02 * Math.abs(Math.sin(t * 6)) * k, tilt: 0.05 * Math.sin(t * 3), lean: -0.05 * k, L: () => CUP.localToWorld(gp.l.clone()), R: () => CUP.localToWorld(gp.r.clone()) });
    STF.slice(1, 4).forEach((c, i) => { const m = GM.staff[i]; pose(c, GW(m.x, GY, m.z), 0, 'cheer', [[-9, 'happy'], [lift + 0.05 * i, 'laugh']], t + i * 0.37, { ph: i * 1.3, dy: 0.04 * Math.abs(Math.sin(t * 6 + i)) }); });
  }, O({ place: 'b_gala', xf: true, focusOn: BUT, live: 0 }));
  fx(lift - 0.02, 'flash', () => GW(-3.4, GY + 0.9, 0.4), 0.5); }
// [10b] the atrium: the sign flips on 'bought', the car turns silver on 'team'
{ const a = t10.then - 0.06, b = t10.eight - 0.1, sw = t10.team + 0.02, P = LM.plinth;
  shot(a, 'hall', camT(a, (t) => arcC(LW, t, a, b, [0, 2.2, -2.0], [0.45, 1.45, 5.4], 0.14, 0.08, { fov: 42 }), 'ws'), (u, t) => {
    LOB.userData.update(t); LOB.userData.set({ flip: ease(t10.bought - 0.15, t10.bought + 0.45, t), n: 0 });
    const ry = -PI / 2 + 0.35 * Math.sin(LOB.userData.turn(t) * 2.2), at = LW(P.x, P.y + 0.002, P.z);
    if (t < sw) carAt(CAR, at, ry, t); else carAt(SILVER, at, ry, t);
  }, O({ place: 'b_lobby', xf: true, dofType: 'ws' }));
  fx(sw - 0.02, 'flash', () => LW(P.x, 0.8, P.z + 0.6), 0.6); }
// [10c] the trophy cabinet: eight cups pop in from 'eight'
{ const a = t10.eight - 0.1, b = TB(11) - 0.04, C = LM.cabinet, n = (t) => 8 * ease(t10.eight - 0.04, t10.row, t) + 0.3 * clamp((t - t10.eight + 0.04) / 0.1);
  shot(a, 'hall', camT(a, (t) => arcC(LW, t, a, b, [C.x, C.y, C.z - 0.2], [C.x - 0.3, C.y + 0.2, C.z + 4.6], -0.2, 0.1, { fov: 40 }), 'ms'), (u, t) => {
    LOB.userData.update(t); LOB.userData.set({ flip: 1, n: n(t) });
  }, O({ place: 'b_lobby' }));
  CHIPS.push([t10.eight - 0.02, TB(11) - 0.04, '8 MORE TITLES']); fx(t10.row - 0.1, 'sparkle', () => LW(C.x, C.y + 1.1, C.z + 0.1), 0.6); }

// ================================================================ [11] Ross and the coin: clever, or cheating?
{ const a = TB(11) - 0.04, z = DUR, ch = wt(11, 'cheating', 0.8), cl = wt(11, 'Clever', 0.05), car = FM.car || V(0, 0, -2.4), rp = V(car.x + 0.85, 0, car.z + 2.35);
  shot(a, 'factory', camT(a, (t) => arcC(FW, t, a, z + 0.3, [rp.x - 0.05, 1.52, rp.z + 0.1], [rp.x - 0.35, 1.6, rp.z + 3.05], 0.2, 0.16, { fov: 38 }), 'ms'), (u, t) => {
    carAt(CAR, FW(car.x, 0, car.z), 0, t);
    const up = ease(a, cl + 0.2, t), tw = 0.25 * Math.sin(t * 2.4);
    pose(ROSS, FW(rp.x, 0, rp.z), -0.1, 'idle', [[-9, 'smug'], [ch - 0.1, 'scheme']], t, { tilt: 0.06 * Math.sin(t * 2) + 0.05 * ease(ch - 0.2, ch + 0.1, t), dy: 0.008 * Math.sin(t * 5), nod: 0.03 * Math.sin(t * 3),
      R: () => FW(rp.x + lerp(0.4, 0.3, up), lerp(1.05, 1.5, up), rp.z + lerp(0.3, 0.62, up)), L: () => FW(rp.x - 0.3, 0.98, rp.z + 0.2) });
    const h = hand(ROSS, 'r'); showAt(COIN, h.clone().add(V(0.0, 0.1, 0.07)), PI / 2, tw, 0.08 * Math.sin(t * 1.3), 1.6);
  }, O({ place: FN, xf: true, focusOn: ROSS, lamps: 5, tv: 'logo' }));
  CHIPS.push([cl - 0.05, DUR + 1, 'CLEVER OR CHEATING?']); fx(cl + 0.25, 'sparkle', () => hand(ROSS, 'r').add(V(0, 0.12, 0.1)), 0.5); }

P72.B = { TUN, AIR, GAL, LOB, CAR, SILVER, AF };
}
