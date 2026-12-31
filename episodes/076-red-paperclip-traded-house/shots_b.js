// Ep 076 shots, beats 6-11 (TB(6) = 30.88 s to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and prop value a pure function of t (frames render out of
// order), every act starts from a clean cast (resetAll: talk, turn, head/body/root rotation, props, set state, then agent A's reset).
// Flat Ricks cast, studio finish, castLight (the page).
// [6]  B6a (crossfade) the prairie town: main street, the grain elevator, wheat, bunting; a van drives in, townsfolk walk and wave.
//      B6b ('swapped', crossfade) THE HOUSE: the mayor hands Kyle the giant key on 'house', Kyle hands over the film script on 'film part';
//      the town cheers behind them under the bunting (chip SWAP 14).  B6c ('Welcome') close on the mayor: "Welcome home!" (mouth.json 'mayor').
// [7]  B7 ('So') Kyle on the porch with the key, scratching his head; a big "?" pops beside him on 'why'.
// [8]  B8a (crossfade) THE VALUE LADDER in the wheat: red arrows climb from item to item on 'every swap', WORTH MORE TO THEM pops on 'worth';
//      the crane rises from Kyle pointing up to the house on top.  B8b ('other') the trader hugs the paperclip under a big heart; Kyle with
//      the fish pen gets a tiny grey one on 'Kyle'.  B8c ('And', crossfade) main street: a coach rolls in, the VISIT KIPLING map board draws
//      arrows in from around the world.  B8d ('visitors', crossfade) tourists with suitcases and cameras arrive at the house; a flash on 'world'.
// [9]  B9a (crossfade) the schoolyard: a kid swaps his sandwich for a lunchbox (DAY 1), then the lunchbox for a picnic basket (DAY 2).
//      B9b ('until') the CORNER CAFE door: the owner swaps the kid the cafe keys for the basket on 'hands'; keys up on 'cafe'.
// [10] B10a (crossfade) the gate: Kyle hands the house key to the new owner on 'swapped', waves on 'again'.  B10b ('Today', crossfade, chip
//      TODAY) the cafe on the lawn: coffee poured, customers; the camera rises to the PAPERCLIP CAFE sign as it swings in on 'named'.
// [11] B11 ('Would') close: Kyle holds the red paperclip to the lens; chip WOULD YOU SWAP?
// Sets and props: prototypes/ricks-look/swap2005b.js (mine). Kyle comes from agent A (X.P076.cast.KYLE, or the CAST member with Kyle's seed);
// the paperclip, film script, house key, fish pen and the ladder's trade items are built from A's swap2005.js; stand-ins only if it is missing.
// For A: X.P076.B.house = { set, name 'b_town', marks, at(x, y, z) set-local -> world, state(o) } (THE HOUSE, the giant paperclip on the lawn).
import * as SB from '../../prototypes/ricks-look/swap2005b.js';
import { inv as inv0 } from '../../prototypes/ricks-look/brawn2009.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const SW = await import('../../prototypes/ricks-look/swap2005.js').catch(() => null);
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
// walking without walkTo: legs from the distance covered (a pure function of t), the stride along the travel direction after the cheat to camera
const walkAt = (c, p, yaw, dist, ex, t, o = {}) => { const g = o.run ? 'run' : 'walk'; X.place(c, p, yaw, g, E(ex), t, { still: true, dist, dir: 0, ...o }); const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y));
  const q = { ...o, dist, dir }; if (o.L) q.hl = inv(c, typeof o.L === 'function' ? o.L() : o.L); if (o.R) q.hr = inv(c, typeof o.R === 'function' ? o.R() : o.R); c.pose(g, t, q); c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.root.updateMatrixWorld(true); return c; };
// a walk from A to B between t0 and t1 at constant speed (stands at either end, facing ry)
const stroll = (c, A_, B_, t0, t1, ry, ex, t, o = {}) => { const k = clamp((t - t0) / (t1 - t0)), p = A_.clone().lerp(B_, k), d = B_.clone().sub(A_);
  if (t > t0 && t < t1) return walkAt(c, p, Math.atan2(d.x, d.z), k * d.length(), ex, t, o); return pose(c, p, ry, o.pose || 'idle', ex, t, o); };
X.INSIDE = X.INSIDE || [];
const RICH = X.RICH;

// ---------------------------------------------------------------- agent A's part (X.P076), found by name or seed; stand-ins otherwise
const P = X.P076 || {};
const pk = (...keys) => { for (const k of keys) { const v = k.split('.').reduce((o, q) => (o == null ? o : o[q]), P); if (v) return v; } return null; };
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: RICH, ...spec })); c.qaName = name; return c; };
const KYLE = pk('cast.KYLE', 'cast.kyle', 'KYLE') || X.CAST.find(c => c.qaName === 'kyle' || (c.spec && c.spec.seed === 7601)) || mk(SW ? SW.kyleSpec() : SB.kyleStandSpec(), 'kyle');
// my own copies of A's hand props (separate objects of A's builds, so A's shots and mine never fight over one prop)
const CLIP = P_(SW ? SW.paperclip(THREE, { len: 0.12 }) : SB.clip(THREE, 0.12));
const SCRIPTP = P_(SW && SW.filmScript ? SW.filmScript(THREE) : SB.clapper(THREE));
const KEY = P_(SW && SW.houseKey ? SW.houseKey(THREE) : SB.bigKey(THREE)), KEYS = SW && SW.houseKey ? 1.8 : 1;   // the giant key: A's house-shaped key, scaled up
const PEN = P_(SW && SW.fishPen ? SW.fishPen(THREE) : SB.clip(THREE, 0.2));

// my light kinds on the page's LOOK table (the page builds ENV from LOOK after the modules)
if (X.LOOK) { const add = SB.looks(THREE, X.LOOK); for (const [k, q] of Object.entries(add)) if (!X.LOOK[k]) X.LOOK[k] = q; }
const L_PR = X.LOOK && X.LOOK.prairie ? 'prairie' : 'day', L_TD = X.LOOK && X.LOOK.today ? 'today' : 'day', L_YD = X.LOOK && X.LOOK.yard05 ? 'yard05' : 'day';

// ---------------------------------------------------------------- my sets
const TOWN = X.addSet('b_town', await SB.town(THREE, X.A, SW)), TU = TOWN.userData, TM = TU.marks, HW_ = (x, y, z) => wp(TOWN, V(x, y, z));
TOWN.userData.cam = cam;
const SX = TU.SX, LX = TU.LX, SW_ = (x, y, z) => HW_(SX + x, y, z), LW = (x, y, z) => HW_(LX + x, y, z);
const SCH = X.addSet('b_school', await SB.school(THREE, X.A)), CU = SCH.userData, YW = (x, y, z) => wp(SCH, V(x, y, z));
const CW = (x, y, z) => CU.cafeG.localToWorld(V(x, y, z));
// ground height on the house street: lawn 0, sidewalk 0.1 (z 1.6..2.4), road 0.04
const gy = (z) => (z > 1.6 && z < 2.4 ? 0.1 : z >= 2.4 && z < 8 ? 0.04 : 0);
const HG = (x, z) => HW_(x, gy(z), z);

// ---------------------------------------------------------------- my people
const MAYOR = mk(SB.mayorSpec(), 'b_mayor'), TOWNS = [0, 1, 2, 3, 4, 5].map(i => mk(SB.townSpec(i), 'b_town' + i)), TRADER = mk(SB.traderSpec(), 'b_trader');
const VIS = [0, 1, 2, 3].map(i => mk(SB.visitorSpec(i), 'b_vis' + i)), KIDS = [0, 1, 2].map(i => mk(SB.kidSpec(i), 'b_kid' + i)), OWNER = mk(SB.ownerSpec(), 'b_owner'), NEWO = mk(SB.newOwnerSpec(), 'b_newowner');
const MINE = [MAYOR, ...TOWNS, TRADER, ...VIS, ...KIDS, OWNER, NEWO], THEIRS = [KYLE];
// ---------------------------------------------------------------- props
const SUIT = [P_(SB.suitcase(THREE, '#3a8ad8')), P_(SB.suitcase(THREE, '#e0453a'))], CAMS = [P_(SB.camera(THREE)), P_(SB.camera(THREE))];
const SAND = P_(SB.sandwich(THREE)), LBOX = P_(SB.lunchbox(THREE)), BASK = P_(SB.basket(THREE)), RING = P_(SB.keyRing(THREE)), MUG = P_(SB.mug(THREE)), MUG2 = P_(SB.mug(THREE)), POT = P_(SB.pot(THREE));
const HEARTS = [P_(SB.heart(THREE, true)), P_(SB.heart(THREE, false))];
const PROPS_B = [CLIP, SCRIPTP, KEY, PEN, ...SUIT, ...CAMS, SAND, LBOX, BASK, RING, MUG, MUG2, POT, ...HEARTS];
resetAll = () => { const r = pk('helpers.reset'); if (r) r(); for (const c of [...MINE, ...THEIRS]) { P0(c); c.setTalk(null); c.turn = null; } for (const p of PROPS_B) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  TU.state({}); if (PEN.userData.set) PEN.userData.set({}); if (SCRIPTP.userData.set) SCRIPTP.userData.set({}); };

// chips: mine in my range (and nothing else there), then A's / the page's labels before it
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, txt] of CHIPS) if (t >= a - 0.05 && t < b) return [txt, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; if (t >= TB(6) - 0.04) return ['', 0]; return prev ? prev(t) : null; }; }
const SEATS = TM.seats;
const sit = (c, i, ex, t, o = {}) => { const s = SEATS[i]; X.SEAT.set(c, s.g); return pose(c, s.p.clone().add(TOWN.position), s.ry, 'sit', ex, t, { seat: 0.47, edge: 0.2, k2cam: 0.25, ...o }); };

// ================================================================ [6] the town, the key, "Welcome home!"
const t6 = { tiny: wt(6, 'tiny', 0.06), town: wt(6, 'town', 0.13), sask: wt(6, 'Saskatchewan', 0.2), swapped: wt(6, 'swapped', 0.33), real: wt(6, 'real', 0.42), house: wt(6, 'house', 0.47), film: wt(6, 'film', 0.57), part: wt(6, 'part', 0.62), welcome: wt(6, 'Welcome', 0.7), home: wt(6, 'home', 0.82) };
// [6a] main street: crane down from over the street toward the elevator; a van drives in, townsfolk stroll and wave
{ const a = TB(6) - 0.04, b = t6.swapped - 0.08;
  shot(a, L_PR, camT(a, (t) => { const k = ease(a, b + 0.3, t); return { p: SW_(-7 + 2.2 * k, lerp(4.6, 1.7, k), lerp(3.4, 2.6, k)), l: SW_(20, lerp(5.5, 5.0, k), -9), fov: 42 }; }, 'ws'), (u, t) => {
    TU.state({ t, van: lerp(46, 4, clamp((t - a) / (b - a + 0.6))) });
    stroll(TOWNS[0], SW_(9, 0.1, -4.4), SW_(5.6, 0.1, -4.6), a - 0.2, b + 0.4, 1.2, [[-9, 'happy'], [t6.town, 'grin']], t, { ph: 0.3 });
    const wv = ease(t6.town - 0.2, t6.town + 0.1, t); stroll(TOWNS[1], SW_(10.2, 0.1, -5.2), SW_(7.4, 0.1, -5.3), a - 0.2, b + 0.4, 1.0, [[-9, 'kind'], [t6.tiny, 'happy']], t, wv > 0.5 ? { R: () => headW(TOWNS[1], 0.25).add(V(0.25 + 0.08 * Math.sin(t * 12), 0, 0.1)) } : {});
    stroll(TOWNS[2], SW_(17, 0.04, -2.5), SW_(16.5, 0.04, 2.6), a - 0.3, b + 0.6, 0, [[-9, 'happy']], t);
  }, O({ place: 'b_town', xf: true, dofType: 'ws', live: 0, focusOn: TOWNS[0] }));
}
// [6b] the house: the key on 'house', the script on 'film part', the town cheering behind
const MP = V(-0.55, 0, -0.35), KP = V(0.55, 0, -0.35);
const CROWD = [[-1.35, -1.5], [0.0, -1.75], [1.35, -1.5], [-2.15, -0.85], [2.15, -0.85], [-2.75, -1.9]];
const crowdAt = (t, cheerFrom) => CROWD.forEach(([x, z], i) => { const c = TOWNS[i], ch = t > cheerFrom + i * 0.06, clap = 0.06 * Math.max(0, Math.sin(t * 13 + i * 1.7));
  if (ch) pose(c, HW_(x, 0, z), -x * 0.12, 'cheer', [[-9, 'laugh']], t + i * 0.37, { ph: i * 1.3, dy: 0.05 * Math.sin(t * 8 + i) ** 2, tilt: 0.05 * Math.sin(t * 3 + i) });
  else pose(c, HW_(x, 0, z), -x * 0.12, 'idle', [[-9, 'happy']], t, { tilt: 0.05 * Math.sin(t * 2.3 + i), L: () => HW_(x - 0.08 + clap, 1.2, z + 0.32), R: () => HW_(x + 0.1 - clap, 1.2, z + 0.34) }); });
const keyIn = (t) => ease(t6.house - 0.06, t6.house + 0.32, t), scrIn = (t) => ease(t6.film - 0.05, t6.part + 0.12, t);
const keyAt = (t) => { const k = keyIn(t), p = HW_(-0.36, 1.12, -0.05).lerp(HW_(0.78, 1.3, 0.08), k).add(V(0, 0.08 * Math.sin(k * PI), 0)); return showAt(KEY, p, 0, -0.15 * (1 - k), lerp(0, 0.55, k) + 0.04 * Math.sin(t * 5) * k, KEYS); };
const scrAt = (t) => { const k = scrIn(t), p = HW_(0.4, 1.12, 0.06).lerp(HW_(-1.0, 1.32, -0.12), k).add(V(0, 0.1 * Math.sin(k * PI), 0)); return showAt(SCRIPTP, p, -0.1, lerp(-0.25, 0.25, k), 0.05 * Math.sin(t * 4)); };
const kgrip = (f) => KEY.localToWorld(V(f, -0.03, -0.03));   // hands on the back edge of the key, so the arm stays behind it
const ceremony = (t, o = {}) => { TU.state({ t, party: 1 }); keyAt(t); scrAt(t); const k = keyIn(t), s = scrIn(t);
  // the mayor: both hands on the key until Kyle has it, then the script in his left hand, the right arm wide on 'Welcome'
  const wide = ease(t6.welcome - 0.15, t6.welcome + 0.12, t); if (o.talk) MAYOR.setTalk(X.talk('mayor'));
  pose(MAYOR, HW_(MP.x, 0, MP.z), 0.35, 'idle', [[-9, 'happy'], [t6.house - 0.1, 'grin'], [t6.film, 'kind'], [t6.welcome - 0.05, 'laugh'], [t6.home + 0.2, 'happy']], t,
    { tilt: 0.05 * Math.sin(t * 2.2) + 0.05 * wide * Math.sin(t * 6), lean: -0.04 * wide, nod: 0.05 * bump(t, [t6.welcome, t6.home], 0.3),
      L: () => (s > 0.85 ? SCRIPTP.localToWorld(V(-0.09, -0.05, 0.02)) : k < 0.6 ? kgrip(0.05 * KEYS) : HW_(MP.x - 0.25, 1.05, MP.z + 0.25)),
      R: () => (k < 0.6 ? kgrip(0.17 * KEYS) : HW_(MP.x + lerp(0.25, 0.62, wide), lerp(1.08, 1.62, wide) + 0.03 * Math.sin(t * 7) * wide, MP.z + 0.25)) });
  // Kyle: script in both hands, then the key in his right; the script leaves his left on 'film'
  pose(KYLE, HW_(KP.x, 0, KP.z), -0.35, 'idle', [[-9, 'happy'], [t6.house, 'surprised'], [t6.house + 0.35, 'laugh'], [t6.film + 0.2, 'grin']], t,
    { tilt: 0.05 * Math.sin(t * 2.7), dy: 0.012 * Math.sin(t * 9) * k,
      L: () => (s < 0.4 ? SCRIPTP.localToWorld(V(0.09, -0.05, 0.02)) : HW_(KP.x - 0.3, 1.0, KP.z + 0.25)), R: () => (k > 0.55 ? kgrip(0.2 * KEYS) : s < 0.1 ? SCRIPTP.localToWorld(V(0.09, -0.1, 0.02)) : HW_(KP.x + 0.3, 1.0, KP.z + 0.2)) });
  crowdAt(t, o.cheer ?? t6.house); };
{ const a = t6.swapped - 0.08, b = t6.welcome - 0.1;
  shot(a, L_PR, camT(a, (t) => arcC(HW_, t, a, b, [0, 1.2, -0.6], [0.2, 1.7, 4.8], -0.12, 0.1, { fov: 42 }), 'ms'), (u, t) => { ceremony(t); }, O({ place: 'b_town', xf: true, focusOn: MAYOR }));
  fx(t6.house + 0.34, 'sparkle', () => kgrip(0.3 * KEYS), 0.6); CHIPS.push([t6.swapped - 0.05, t6.welcome - 0.12, 'SWAP *14*']); }
// [6c] close on the mayor: "Welcome home!"
{ const a = t6.welcome - 0.1, b = TB(7) - 0.04;
  shot(a, L_PR, camT(a, (t) => snapIn(arcC(HW_, t, a, b, [MP.x + 0.25, 1.48, MP.z], [MP.x + 0.55, 1.6, MP.z + 2.5], 0.16, 0.1, { fov: 40 }), t, t6.home, 4), 'ms'), (u, t) => { ceremony(t, { talk: true }); },
    O({ place: 'b_town', focusOn: MAYOR }));
  fx(t6.home + 0.05, 'sparkle', () => HW_(MP.x + 0.1, 2.05, MP.z + 0.3), 0.7); }

// ================================================================ [7] why would a town give away a house?
const t7 = { so: wt(7, 'So', 0.03), why: wt(7, 'why', 0.08), whole: wt(7, 'whole', 0.25), town: wt(7, 'town', 0.37), give: wt(7, 'give', 0.53), house: wt(7, 'house', 0.8) };
{ const a = TB(7) - 0.04, b = TB(8) - 0.03, KPo = TM.porch, qx = KPo.x + 0.6;
  shot(a, L_PR, camT(a, (t) => arcC(HW_, t, a, b, [KPo.x + 0.3, 1.9, KPo.z], [KPo.x + 0.45, 1.55, KPo.z + 3.9], 0.14, 0.12, { fov: 42 }), 'ms'), (u, t) => {
    const q = ease(t7.why - 0.08, t7.why + 0.3, t); TU.state({ t, party: 1, banner: false, q, qAt: [qx, KPo.y + 1.55, KPo.z + 0.3] }); TU.qmark.scale.multiplyScalar(0.36);
    const scr = ease(t7.why - 0.2, t7.why + 0.05, t) * (1 - 0.6 * ease(t7.house - 0.05, t7.house + 0.2, t));
    pose(KYLE, HW_(KPo.x, KPo.y, KPo.z), 0.15, 'idle', [[-9, 'happy'], [t7.why - 0.1, 'sceptical'], [t7.give, 'worried'], [t7.house + 0.1, 'realise']], t,
      { tilt: 0.1 * scr + 0.04 * Math.sin(t * 2), nod: -0.04 * scr,
        R: () => headW(KYLE).add(V(lerp(0.3, 0.2, scr), lerp(-0.45, 0.16, scr) + 0.035 * Math.sin(t * 15) * scr, 0.05)), L: () => HW_(KPo.x - 0.22, KPo.y + 1.02, KPo.z + 0.28) });
    const lh = hand(KYLE, 'l'); showAt(KEY, lh.add(V(-0.08, 0, 0.05)), 0, 0.2, -1.25 + 0.05 * Math.sin(t * 2.5), KEYS * 0.85);
    // a townsman crosses the lawn below the porch
    walkAt(TOWNS[3], HW_(lerp(-1.8, -0.4, clamp((t - a) / (b - a))), 0, KPo.z + 2.0), PI / 2, 1.4 * (t - a), [[-9, 'happy']], t);
  }, O({ place: 'b_town', focusOn: KYLE }));
}

// ================================================================ [8] you see: worth more to them; visitors from around the world
const t8 = { see: wt(8, 'see', 0.03), every: wt(8, 'every', 0.08), swap: wt(8, 'swap', 0.12), worth: wt(8, 'worth', 0.2), more: wt(8, 'more', 0.25), other: wt(8, 'other', 0.32), person: wt(8, 'person', 0.35), kyle: wt(8, 'Kyle', 0.43), and: wt(8, 'And', 0.53), town: wt(8, 'town', 0.56),
  used: wt(8, 'used', 0.6), film: wt(8, 'film', 0.64), pull: wt(8, 'pull', 0.74), visitors: wt(8, 'visitors', 0.8), world: wt(8, 'world', 0.94) };
// [8a] the value ladder: the arrows climb on 'every swap', WORTH MORE TO THEM on 'worth'; the crane rises from Kyle to the house on top
{ const a = TB(8) - 0.03, b = t8.other - 0.06, arrows = (t) => 6 * clamp((t - (t8.every - 0.05)) / (t8.person - t8.every - 0.05));
  shot(a, L_PR, camT(a, (t) => { const k = 0.1 * clamp((t - a) / (t8.every - 0.1 - a)) + 0.9 * ease(t8.every - 0.1, t8.person + 0.1, t); return { p: LW(0.4 - 0.5 * k, lerp(1.6, 5.4, k), lerp(5.6, 5.0, k)), l: LW(0, lerp(1.9, 6.9, k), -2), fov: 46 }; }, 'ws'), (u, t) => {
    TU.state({ t, arrows: arrows(t), worth: ease(t8.worth - 0.06, t8.worth + 0.22, t) });
    const pu = ease(a + 0.1, t8.every, t);
    pose(KYLE, LW(-1.55, 0, 0.75), 0.35, 'idle', [[-9, 'happy'], [t8.every, 'surprised'], [t8.worth, 'grin']], t, { tilt: 0.06 * Math.sin(t * 2.4), nod: -0.12 * pu,
      R: () => LW(-1.55 + lerp(0.3, 0.42, pu), lerp(1.05, 2.15, pu) + 0.03 * Math.sin(t * 6) * pu, 0.75 + lerp(0.25, 0.2, pu)), L: () => LW(-1.85, 1.0, 1.0) });
    pose(TRADER, LW(1.55, 0, 0.6), -0.35, 'idle', [[-9, 'happy'], [t8.worth, 'laugh']], t, { tilt: 0.07 * Math.sin(t * 2.0), dy: 0.012 * Math.sin(t * 7),
      L: () => LW(1.43, 1.32 + 0.03 * Math.sin(t * 3), 0.92), R: () => LW(1.62, 1.3 + 0.03 * Math.sin(t * 3), 0.92) });
    showAt(CLIP, LW(1.52, 1.42 + 0.03 * Math.sin(t * 3), 0.95), 0, 0.3 * Math.sin(t * 1.5), 0.15);
  }, O({ place: 'b_town', xf: true, dofType: 'ws', live: 0, focusOn: KYLE }));
}
// [8b] the foot of the ladder: a big heart over the trader hugging the clip on 'other person', a tiny grey one over Kyle on 'Kyle'
{ const a = t8.other - 0.06, b = t8.and - 0.06, hp = V(-0.43, 0, 1.15), kp = V(0.45, 0, 1.15);
  shot(a, L_PR, camT(a, (t) => arcC(LW, t, a, b, [0, 1.6, 1.15], [0.15, 1.6, 4.55], -0.14, 0.1, { fov: 44 }), 'ms'), (u, t) => {
    TU.state({ t, arrows: 6, worth: 1 });
    const hug = ease(a, t8.person, t), c0 = LW(hp.x + 0.08, lerp(1.35, 1.2, hug), hp.z + lerp(0.35, 0.27, hug));
    showAt(CLIP, c0, 0, 0.25 * Math.sin(t * 2), 0.2 + 0.1 * Math.sin(t * 3)); CLIP.scale.setScalar(1.4);
    pose(TRADER, LW(hp.x, 0, hp.z), 0.3, 'idle', [[-9, 'happy'], [t8.other, 'laugh'], [t8.kyle - 0.2, 'happy']], t, { tilt: 0.1 * hug * Math.sin(t * 4), dy: 0.02 * Math.sin(t * 9) ** 2 * hug, lean: 0.06 * hug,
      L: () => c0.clone().add(V(-0.08, -0.04, -0.02)), R: () => c0.clone().add(V(0.08, -0.05, -0.02)) });
    const sh = ease(t8.kyle - 0.2, t8.kyle + 0.1, t), pp = LW(kp.x - 0.18, 1.15 + 0.03 * Math.sin(t * 4), kp.z + 0.32);
    showAt(PEN, pp, 0, 0.3, 0.3 + 0.1 * Math.sin(t * 2), 1.8); if (PEN.userData.set) PEN.userData.set({ wag: Math.sin(t * 9) });
    pose(KYLE, LW(kp.x, 0, kp.z), -0.3, sh > 0.5 ? 'shrug' : 'idle', [[-9, 'kind'], [t8.kyle - 0.15, 'resigned'], [t8.kyle + 0.25, 'grin']], t, { tilt: 0.05 * Math.sin(t * 2.2), ...(sh > 0.5 ? {} : { L: () => pp.clone().add(V(0.02, -0.03, -0.02)) }) });
    if (sh > 0.5) { const lh = hand(KYLE, 'l'); showAt(PEN, lh.add(V(0, 0.04, 0.03)), 0, 0.3, 1.2, 1.8); }
    const hb = ease(t8.other - 0.05, t8.person + 0.1, t); showAt(HEARTS[0], headW(TRADER, 0.62), 0, 0, 0, Math.max(0.01, hb * (0.6 + 0.08 * Math.sin(t * 11))));
    const sb = ease(t8.kyle - 0.08, t8.kyle + 0.15, t); if (sb > 0.01) showAt(HEARTS[1], headW(KYLE, 0.52), 0, 0, 0, 0.2 * sb); else HEARTS[1].visible = false;
    HEARTS.forEach((h, i) => { if (h.visible) { h.lookAt(cam.position); h.rotateZ(0.1 * Math.sin(t * 3 + i)); h.updateMatrixWorld(true); } });
  }, O({ place: 'b_town', focusOn: TRADER }));
}
// [8c] main street: the coach rolls in; the VISIT KIPLING board draws arrows in from around the world
{ const a = t8.and - 0.06, b = t8.visitors - 0.06, busX = (t) => { const k = clamp((t - a) / (b - a + 0.35)); return -24 - 46 * (1 - k) * (1 - k); };
  shot(a, L_PR, camT(a, (t) => arcC(SW_, t, a, b, [-25, 4.2, -4.8], [-5, 1.45, 3.9], -0.06, 0.08, { fov: 38 }), 'ws'), (u, t) => {
    TU.state({ t, bus: busX(t), map: ease(t8.and, t8.pull, t), van: -8 - 12 * (t - a) });
    const pt = ease(t8.used - 0.1, t8.used + 0.2, t);
    pose(TOWNS[4], SW_(-4.6, 0.1, -4.4), 0.5, 'idle', [[-9, 'happy'], [t8.used, 'surprised']], t, { tilt: 0.05 * Math.sin(t * 2.6), R: () => SW_(-4.6 - lerp(0.25, 0.55, pt), lerp(1.0, 1.55, pt), -4.4 + lerp(0.2, 0.45, pt)), L: () => SW_(-4.4, 1.0, -4.2) });
    stroll(TOWNS[5], SW_(-11, 0.1, -5.0), SW_(-7.6, 0.1, -4.9), a - 0.3, b + 0.3, 0.8, [[-9, 'kind'], [t8.film, 'grin']], t);
  }, O({ place: 'b_town', xf: true, dofType: 'ws', focusOn: TOWNS[4] }));
}
// [8d] the house: tourists with suitcases and cameras arrive from both sides; a flash on 'world'
{ const a = t8.visitors - 0.06, b = TB(9) - 0.03, flashT = t8.world + 0.02;
  const W0 = [[V(0.4, 0, 3.3), V(1.5, 0, 3.3)], [V(1.6, 0, 2.8), V(2.9, 0, 2.8)], [V(5.0, 0, 2.65), V(3.7, 0, 2.65)], [V(5.7, 0, 3.45), V(4.5, 0, 3.45)]];
  shot(a, L_PR, camT(a, (t) => arcC(HW_, t, a, b, [2.9, 1.45, 1.4], [2.4, 1.55, 7.0], 0.1, 0.1, { fov: 44 }), 'ms'), (u, t) => {
    TU.state({ t, party: 1 });
    W0.forEach(([A_, B_], i) => { const t0 = a - 0.25 + 0.08 * i, t1 = t0 + 1.0 + 0.1 * i, k = clamp((t - t0) / (t1 - t0)), x = lerp(A_.x, B_.x, k), z = lerp(A_.z, B_.z, k), c = VIS[i];
      const ex = [[-9, 'happy'], [t1 - 0.1, 'grin'], [flashT, i === 1 ? 'focus' : 'laugh']];
      if (i === 1 && t > t1) { const up = ease(t1, t1 + 0.25, t); pose(c, HG(x, z), 0.6, 'idle', ex, t, { R: () => headW(c).add(V(lerp(0.3, 0.12, up), lerp(-0.45, 0.02, up), lerp(0.25, 0.32, up))), L: () => headW(c).add(V(lerp(-0.3, -0.12, up), lerp(-0.45, 0.0, up), lerp(0.25, 0.3, up))) });
        showAt(CAMS[0], headW(c).add(V(0, 0.01, 0.36)), 0, 0.6, 0); }
      else if (i === 2 && t > t1) { const up = ease(t1, t1 + 0.3, t); let ph = null; pose(c, HG(x, z), -0.3, 'idle', ex, t, { R: () => (ph = headW(c).add(V(0.5 * up + 0.05, 0.25 * up - 0.2, 0.35))), tilt: 0.08 * up }); showAt(CAMS[1], ph.clone().add(V(0, 0.05, 0.02)), 0, PI - 0.3, 0.2); }
      else if (t > t0 && t < t1) walkAt(c, HG(x, z), Math.atan2(B_.x - A_.x, B_.z - A_.z), k * A_.distanceTo(B_), ex, t, { ph: i });
      else pose(c, HG(x, z), i < 2 ? 0.4 : -0.4, 'idle', ex, t, { tilt: 0.05 * Math.sin(t * 3 + i) });
      if (i === 0 || i === 3) { const h = hand(c, i === 0 ? 'l' : 'r'); showAt(SUIT[i === 0 ? 0 : 1], h.add(V(0, -0.02, 0)), 0, i === 0 ? 0.3 : -0.3, 0.05 * Math.sin(t * 6 + i)); } });
    // Kyle waves from the porch behind them
    const KPo = TM.porch; pose(KYLE, HW_(KPo.x, KPo.y, KPo.z), 0.3, 'wave', [[-9, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 3) });
  }, O({ place: 'b_town', xf: true, focusOn: VIS[1] }));
  fx(flashT, 'flash', () => headW(VIS[1]).add(V(0, 0.05, 0.42)), 0.5); }

// ================================================================ [9] it's like swapping your sandwich ... until somebody hands you the cafe
const t9 = { like: wt(9, 'like', 0.03), swapping: wt(9, 'swapping', 0.08), sandwich: wt(9, 'sandwich', 0.18), better: wt(9, 'better', 0.32), lunch: wt(9, 'lunch', 0.37), every: wt(9, 'every', 0.48), day: wt(9, 'day', 0.53), until: wt(9, 'until', 0.64), somebody: wt(9, 'somebody', 0.7), hands: wt(9, 'hands', 0.78), cafe: wt(9, 'café', 0.88) };
{ const a = TB(9) - 0.03, b = t9.until - 0.06, KP0 = V(0.35, 0, 1.15), s1 = t9.better - 0.18, s2 = t9.day - 0.02, L1 = V(-0.45, 0, 1.2), R2 = V(1.15, 0, 1.2);
  const xfer = (t, ts) => ease(ts - 0.1, ts + 0.18, t);
  shot(a, L_YD, camT(a, (t) => arcC(YW, t, a, b, [0.35, 0.95, 1.1], [0.45, 1.1, 4.7], -0.12, 0.1, { fov: 44 }), 'ms'), (u, t) => {
    const k1 = xfer(t, s1), k2 = xfer(t, s2);
    // the hero kid at the table: sandwich -> lunchbox -> picnic basket
    const hk = YW(KP0.x, 0.7 + 0.02 * Math.sin(t * 5) + 0.09 * Math.max(0, Math.sin(t * 4.2)) * (1 - k1), KP0.z + 0.32);
    const sandP = k1 < 1 ? hk.clone().lerp(YW(L1.x + 0.12, 0.72, L1.z + 0.3), k1).add(V(0, 0.12 * Math.sin(k1 * PI), 0)) : null;
    const boxP = k2 < 1 ? YW(L1.x + 0.12, 0.68, L1.z + 0.3).lerp(hk, k1).add(V(0, 0.1 * Math.sin(k1 * PI), 0)).lerp(YW(R2.x - 0.12, 0.68, R2.z + 0.3), k2).add(V(0, 0.1 * Math.sin(k2 * PI), 0)) : null;
    const baskP = YW(R2.x - 0.12, 0.72, R2.z + 0.3).lerp(hk.clone().add(V(0, -0.1, 0)), k2).add(V(0, 0.1 * Math.sin(k2 * PI), 0));
    // kid 1 walks in from the left with the lunchbox, swaps, walks off with the sandwich; kid 2 the same from the right with the basket
    const k1in = clamp((t - (a - 0.3)) / (s1 - 0.2 - (a - 0.3))), k1out = clamp((t - (s1 + 0.4)) / 0.9), x1 = lerp(-1.5, L1.x, k1in) - 2.2 * k1out * k1out;
    if (t < s1 - 0.2) walkAt(KIDS[1], YW(x1, 0, L1.z), PI / 2, (x1 + 1.5), [[-9, 'happy']], t, { ph: 0.5 });
    else if (t < s1 + 0.4) pose(KIDS[1], YW(x1, 0, L1.z), 0.5, 'idle', [[-9, 'happy'], [s1 + 0.1, 'laugh']], t, { L: () => (sandP && k1 > 0.5 ? sandP.clone().add(V(-0.06, -0.02, -0.03)) : (boxP || hk).clone().add(V(-0.12, 0.02, 0))), R: () => (sandP && k1 > 0.5 ? sandP.clone().add(V(0.06, -0.02, -0.03)) : (boxP || hk).clone().add(V(0.12, 0.02, 0))) });
    else walkAt(KIDS[1], YW(x1, 0, L1.z), -PI / 2, 2.2 * k1out * k1out, [[-9, 'laugh']], t);
    const k2in = clamp((t - (s1 + 0.25)) / (s2 - 0.2 - (s1 + 0.25))), k2out = clamp((t - (s2 + 0.35)) / 0.8), x2 = lerp(3.4, R2.x, k2in) + 2.4 * k2out * k2out;
    if (t < s1 + 0.25) KIDS[2].root.visible = false;
    else if (t < s2 - 0.2) walkAt(KIDS[2], YW(x2, 0, R2.z), -PI / 2, (3.4 - x2), [[-9, 'happy']], t, { ph: 1.1 });
    else if (t < s2 + 0.35) pose(KIDS[2], YW(x2, 0, R2.z), -0.5, 'idle', [[-9, 'happy'], [s2 + 0.1, 'grin']], t, { L: () => (k2 > 0.5 ? boxP || baskP : baskP).clone().add(V(-0.13, 0.04, 0)), R: () => (k2 > 0.5 ? boxP || baskP : baskP).clone().add(V(0.13, 0.04, 0)) });
    else walkAt(KIDS[2], YW(x2, 0, R2.z), PI / 2, 2.4 * k2out * k2out, [[-9, 'laugh']], t);
    // what each kid carries away
    if (sandP) showAt(SAND, sandP, 0.2, 0.3, 0); else showAt(SAND, hand(KIDS[1], 'r').add(V(0, 0.02, 0.04)), 0.2, 0.3, 0);
    if (boxP) showAt(LBOX, boxP, 0, 0.1 * Math.sin(t * 2), 0); else showAt(LBOX, hand(KIDS[2], 'l').lerp(hand(KIDS[2], 'r'), 0.5).add(V(0, -0.14, 0)), 0, 0, 0);
    if (KIDS[2].root.visible || k2 > 0) showAt(BASK, baskP, 0, 0.2 * Math.sin(t * 1.6), 0, 0.8); else BASK.visible = false;
    const gl = (k1 > 0.5 ? 1 : 0) + (k2 > 0.5 ? 1 : 0), held = k2 > 0.5 ? baskP : k1 > 0.5 ? boxP : sandP;
    pose(KIDS[0], YW(KP0.x, 0, KP0.z), 0, 'idle', [[-9, 'sad'], [s1 + 0.05, 'surprised'], [s1 + 0.35, 'happy'], [s2 + 0.05, 'laugh']], t, { tilt: 0.06 * Math.sin(t * 2.4) + 0.12 * (1 - k1) * Math.sin(t * 5), dy: 0.03 * gl * Math.sin(t * 8) ** 2,
      L: () => held.clone().add(V(-0.13, 0.05, -0.02)), R: () => held.clone().add(V(0.13, 0.05, -0.02)) });
  }, O({ place: 'b_school', xf: true, focusOn: KIDS[0] }));
  CHIPS.push([t9.swapping - 0.1, t9.every - 0.06, 'DAY 1'], [t9.every - 0.04, t9.until - 0.08, 'DAY 2']); }
// [9b] the CORNER CAFE door: basket for the cafe keys on 'hands'; keys up on 'cafe' (cafe-local coordinates: the door faces +z)
{ const a = t9.until - 0.06, b = TB(10) - 0.04, sw = t9.hands - 0.02, kp = V(0.75, 0, 1.85), op = V(-0.1, 0, 1.0);
  shot(a, L_YD, camT(a, (t) => arcC(CW, t, a, b, [0.3, 1.75, 1.3], [-2.9, 1.6, 5.6], 0.12, 0.1, { fov: 44 }), 'ms'), (u, t) => {
    const k = ease(sw - 0.08, sw + 0.22, t), up = ease(t9.cafe - 0.2, t9.cafe + 0.05, t);
    const kb = CW(kp.x - 0.38, 0.86, kp.z + 0.24), ob = CW(op.x + 0.05, 0.95, op.z + 0.36);
    const bp = kb.clone().lerp(ob, k).add(V(0, 0.12 * Math.sin(k * PI), 0)); showAt(BASK, bp, 0, -0.8, 0, 0.8);
    const r0 = CW(op.x + 0.2, 1.35, op.z + 0.4), r1 = CW(kp.x - 0.34, 1.08, kp.z + 0.26), r2 = CW(kp.x - 0.1, 1.85 + 0.03 * Math.sin(t * 9), kp.z - 0.05);
    const rp = r0.clone().lerp(r1, k).lerp(r2, up).add(V(0, 0.1 * Math.sin(k * PI) + 0.02 * Math.sin(t * 6) * (1 - k), 0)); showAt(RING, rp, 0, -0.9 + 0.5 * Math.sin(t * 3) * up, 0.25 * Math.sin(t * 7));
    pose(OWNER, CW(op.x, 0, op.z), 0.2, 'idle', [[-9, 'kind'], [sw - 0.15, 'grin'], [sw + 0.3, 'happy']], t, { lean: 0.08 * (1 - k), tilt: 0.05 * Math.sin(t * 2.3),
      R: () => (k < 0.5 ? rp.clone().add(V(0, 0.05, 0)) : ob.clone().add(V(0.13, 0.05, 0))), L: () => (k > 0.5 ? ob.clone().add(V(-0.13, 0.05, 0)) : CW(op.x - 0.25, 1.0, op.z + 0.2)) });
    pose(KIDS[0], CW(kp.x, 0, kp.z), -0.9, up > 0.5 ? 'cheer' : 'idle', [[-9, 'happy'], [sw, 'surprised'], [t9.cafe - 0.1, 'laugh']], t, { dy: 0.12 * up * Math.sin(t * 9) ** 2, tilt: 0.06 * Math.sin(t * 3),
      ...(up > 0.5 ? { R: () => rp.clone().add(V(0, -0.05, 0)) } : { L: () => (k < 0.5 ? bp.clone().add(V(-0.13, 0.05, 0)) : CW(kp.x - 0.25, 0.9, kp.z + 0.15)), R: () => (k < 0.5 ? bp.clone().add(V(0.13, 0.05, 0)) : rp.clone().add(V(0, -0.04, 0))) }) });
  }, O({ place: 'b_school', focusOn: KIDS[0] }));
  fx(t9.cafe + 0.02, 'sparkle', () => RING.getWorldPosition(V(0, 0, 0)), 0.6); }

// ================================================================ [10] later he swapped it again; today it's the PAPERCLIP CAFE
const t10 = { later: wt(10, 'Later', 0.03), swapped: wt(10, 'swapped', 0.13), house: wt(10, 'house', 0.22), again: wt(10, 'again', 0.28), today: wt(10, 'Today', 0.42), cafe: wt(10, 'café', 0.55), named: wt(10, 'named', 0.7), paperclip: wt(10, 'paperclip', 0.83) };
{ const a = TB(10) - 0.04, b = t10.today - 0.06, kp = V(0.42, 0, 2.05), np = V(-0.42, 0, 2.05);
  shot(a, L_PR, camT(a, (t) => arcC(HW_, t, a, b, [0, 1.3, 1.9], [0.15, 1.5, 5.3], 0.14, 0.1, { fov: 42 }), 'ms'), (u, t) => {
    TU.state({ t });
    const k = ease(t10.swapped - 0.08, t10.swapped + 0.26, t), wv = ease(t10.again - 0.2, t10.again, t);
    const walkX = lerp(1.6, kp.x, clamp((t - a + 0.3) / (t10.swapped - 0.3 - a + 0.3))), p0 = HW_(walkX - 0.18, 1.12, kp.z + 0.3), p1 = HW_(np.x + 0.05, 1.0, np.z + 0.32), kpos = p0.clone().lerp(p1, k).add(V(0, 0.1 * Math.sin(k * PI), 0));
    showAt(KEY, kpos, 0, -0.2, lerp(0.3, 0.15, k) + 0.04 * Math.sin(t * 4), KEYS * 0.85);
    const kg = (f) => KEY.localToWorld(V(f, -0.03, -0.03));
    pose(NEWO, HG(np.x, np.z), 0.35, 'idle', [[-9, 'happy'], [t10.swapped, 'surprised'], [t10.swapped + 0.35, 'laugh']], t, { tilt: 0.06 * Math.sin(t * 2.6) + 0.06 * k * Math.sin(t * 5), dy: 0.015 * k * Math.sin(t * 8) ** 2,
      L: () => (k > 0.4 ? kg(0.05) : HW_(np.x - 0.25, 1.0, np.z + 0.2)), R: () => (k > 0.4 ? kg(0.2) : HW_(np.x + 0.25, 1.0, np.z + 0.2)) });
    const back = 0.25 * ease(t10.house, t10.again, t), arrive = t10.swapped - 0.3;
    // the walk ends on a whole stride (feet under the hips), then a short settle with a tiny stride lowers the lifted foot and the
    // body turns to us over 0.35 s: no one-frame jump from walk to stand (the full render popped at 51.07 s)
    const wk = clamp((t - a + 0.3) / (arrive - a + 0.3)), settle = 0.25, turn = -PI / 2 + (PI / 2 - 0.3) * ease(arrive - 0.05, arrive + 0.3, t);
    if (t < arrive) walkAt(KYLE, HG(lerp(1.6, kp.x, wk), kp.z + 0.05), -PI / 2, 1.0 * wk, [[-9, 'happy']], t, { R: () => kg(0.24) });
    else if (t < arrive + settle) { const e = ease(arrive, arrive + settle, t), d = 0.015 * (1 - e);   // walk's end state (a = 2 pi: left foot up 10 cm, body up 1.5 cm) eased into the stand
      pose(KYLE, HG(kp.x, kp.z + 0.05), turn, 'idle', [[-9, 'happy']], t, { fl: [-0.09 - 0.01 * e, 0.05 + 0.1 * (1 - e) - d, 0], fr: [0.09 + 0.01 * e, 0.05 - d, 0], hl: [-0.27 - 0.01 * e, 0.74 - 0.08 * e, 0.05 * e],
        dy: d, lean: 0.02 * (1 - e), tilt: lerp(-0.019, 0.05 * Math.sin(t * 2.3), e), R: () => kg(0.24) }); }
    else pose(KYLE, HG(kp.x + back, kp.z + 0.05), turn, wv > 0.5 ? 'wave' : 'idle', [[-9, 'happy'], [t10.swapped + 0.2, 'kind'], [t10.again, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 2.3),
      ...(wv > 0.5 ? {} : { R: () => (k < 0.6 ? kg(0.24) : HW_(kp.x + back + 0.3, 1.0, kp.z + 0.25)) }) });
    // a neighbour walks across the lawn behind them
    stroll(TOWNS[2], HG(-3.2, 1.0), HG(-1.3, 1.0), a - 0.2, b, 0.4, [[-9, 'kind']], t);
  }, O({ place: 'b_town', xf: true, focusOn: KYLE }));
}
// [10b] today: coffee poured at the tables, then the rise to the PAPERCLIP CAFE sign as it swings in on 'named'
const T0 = TM.tables[0], T1 = TM.tables[1], TW0 = (x, y, z) => HW_(T0.x + x, y, T0.z + z), TW1 = (x, y, z) => HW_(T1.x + x, y, T1.z + z);
const cafeLife = (t) => {
  const pourK = clamp((t - (t10.today + 0.05)) / 1.1);
  sit(VIS[0], 0, [[-9, 'happy'], [t10.cafe + 0.15, 'laugh']], t, { L: () => TW0(-0.02, 0.98, 0.25), R: () => TW0(0.2, 0.82, 0.32), tilt: 0.05 * Math.sin(t * 2) });
  sit(VIS[1], 1, [[-9, 'kind']], t, { R: () => TW0(-0.2, 0.84, 0.3), tilt: 0.05 * Math.sin(t * 2.6 + 1) });
  sit(VIS[2], 2, [[-9, 'happy'], [t10.cafe - 0.1, 'grin']], t, { R: () => TW1(0.28, 0.84 + 0.04 * Math.sin(t * 3), 0.17), tilt: 0.06 * Math.sin(t * 3.1) });
  const sip = Math.max(0, Math.sin(t * 2.4)) ** 2, mugP = TW1(-0.3 + 0.05 * sip, lerp(0.78, 1.42, sip), lerp(0.2, -0.1, sip));
  sit(VIS[3], 3, [[-9, 'kind'], [t10.named - 0.1, 'happy']], t, { R: () => mugP.clone().add(V(0.05, 0, 0)), L: () => TW1(-0.7, 0.84, 0.17) });
  showAt(MUG, mugP.clone().add(V(0, -0.03, 0)), 0, 0.5, 0); showAt(MUG2, TW1(0.3, 0.76, 0.11), 0, -0.4, 0);
  sit(TOWNS[4], 4, [[-9, 'happy']], t, { tilt: 0.05 * Math.sin(t * 2.1) }); sit(TOWNS[5], 5, [[-9, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 2.7), dy: 0.01 * Math.sin(t * 7) });
  // the owner pours: the pot tips over the mug, then she straightens and smiles at us
  const tip = Math.sin(clamp(pourK * 1.25) * PI), potP = TW1(0.58, 1.0 + 0.02 * Math.sin(t * 5), 0.12);
  showAt(POT, potP, 0, 0.4, -0.9 * tip);
  pose(NEWO, TW1(1.28, 0, -0.4).setY(0), -0.6, 'idle', [[-9, 'kind'], [t10.cafe, 'happy']], t, { lean: 0.08 * tip, tilt: 0.05 * Math.sin(t * 2.4), R: () => POT.localToWorld(V(-0.1, 0.12, 0.02)), L: () => TW1(1.45, 1.0, -0.12) }); };
{ const a = t10.today - 0.06, b = TB(11) - 0.04, up = (t) => ease(t10.named - 0.1, t10.paperclip - 0.02, t);
  const camA = (t) => arcC(HW_, t, a, t10.named, [T1.x - 0.05, 1.0, T1.z - 0.2], [T1.x + 0.35, 1.3, T1.z + 3.3], 0.12, 0.1, { fov: 42 }), camB = (t) => ({ p: HW_(0.35 + 0.35 * (t - t10.named), 2.4 - 0.12 * (t - t10.named), 6.9 - 0.7 * (t - t10.named)), l: HW_(0.2, 2.45, -2.8), fov: 42 });
  shot(a, L_TD, camT(a, (t) => snapIn(mixCam(camA(Math.min(t, t10.named)), camB(t), up(t)), t, t10.paperclip, 4), 'ms'), (u, t) => {
    TU.state({ t, cafe: 1, sign: ease(t10.named - 0.05, t10.named + 0.4, t), signT: t10.named + 0.4 }); cafeLife(t);
  }, O({ place: 'b_town', xf: true, live: 0, focusOn: VIS[3], dofSeq: [[t10.named + 0.2, 'ws']] }));
  void b; fx(t10.paperclip + 0.05, 'sparkle', () => HW_(-1.3, TM.porchY + 2.85, -2.65), 0.8); CHIPS.push([t10.today - 0.04, t10.named - 0.1, 'TODAY']); }

// ================================================================ [11] would you have made the first swap?
{ const a = TB(11) - 0.04, z = DUR, kp = V(0.25, 0, 1.15), would = wt(11, 'Would', 0.02), you = wt(11, 'you', 0.12), swap = wt(11, 'swap', 0.8), pt = (t) => ease(you - 0.15, you + 0.1, t) * (1 - ease(swap - 0.05, swap + 0.3, t));
  shot(a, L_TD, camT(a, (t) => arcC(HW_, t, a, z + 0.3, [kp.x, 1.55, kp.z], [kp.x + 0.1, 1.55, kp.z + 2.6], -0.16, 0.1, { fov: 40 }), 'ms'), (u, t) => {
    TU.state({ t, cafe: 1, sign: 1 }); cafeLife(t);
    const lift = ease(a, a + 0.35, t); let cp = null;   // the clip rides in front of his chin: worked out once he is placed (headW after the place)
    pose(KYLE, HW_(kp.x, 0, kp.z), -0.1, 'idle', [[-9, 'grin'], [would + 0.2, 'scheme'], [swap - 0.1, 'happy']], t, { tilt: 0.06 * Math.sin(t * 2.2), nod: 0.04 * bump(t, [swap], 0.35),
      lean: 0.05 * Math.sin(t * 3.1), roll: 0.04 * Math.sin(t * 2.3), dy: 0.02 * Math.sin(t * 6) ** 2,
      ...(t > you - 0.15 && t < swap + 0.3 ? { L: () => HW_(kp.x - lerp(0.28, 0.12, pt(t)), lerp(1.0, 1.5, pt(t)), kp.z + lerp(0.22, 0.6, pt(t))) } : { L: () => HW_(kp.x - 0.28, 1.0, kp.z + 0.22) }),
      R: () => { cp = headW(KYLE).add(V(lerp(0.3, 0.14, lift), lerp(-0.5, -0.3, lift), lerp(0.2, 0.46, lift))); return cp.clone().add(V(0.02, -0.13, -0.02)); } });
    showAt(CLIP, cp, 0, 0.5 * Math.sin(t * 2.6), 0.15 * Math.sin(t * 4)); CLIP.scale.setScalar(1.8);
    walkAt(TOWNS[0], HW_(lerp(-1.1, 1.5, clamp((t - a) / (z - a))), 0, 0.3), PI / 2, 2.6 * clamp((t - a) / (z - a)), [[-9, 'happy']], t);
  }, O({ place: 'b_town', focusOn: KYLE }));
  CHIPS.push([would - 0.03, DUR + 1, 'WOULD YOU<br>*SWAP?*']); }

X.P076 = X.P076 || {}; X.P076.B = { TOWN, SCHOOL: SCH, house: { set: TOWN, name: 'b_town', marks: TM, at: HW_, state: TU.state }, MAYOR, TOWNS, VIS, KIDS };
}
