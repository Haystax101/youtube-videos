// Ep 076 shots, beats 0-5 (0 to TB(6) = 30.88 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event
// is keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act starts with
// reset() (talk, turn, rotations, props, laptop), so frames do not depend on render order. Every hold has a camera move AND people or props
// moving. Flat cast (makeSticky, rich faces), studio finish, castLight (the page). Sets, cast and props: prototypes/ricks-look/swap2005.js (SW).
// [0] A0a FRAME 1: close on KYLE on his snowy doorstep holding the red paperclip up to us; he flips it and catches it (0.12-0.42 s); push in,
//     snap on 'paperclip'. Label 1 PAPERCLIP (script).  A0b ('and') rapid swaps in his hands, one per word: pen ('swapped'), face doorknob
//     ('his'), camp stove ('up'), generator ('whole', he staggers), each with a SWAP! pop.  A0c ('house', crossfade) Kyle in front of THE HOUSE
//     (agent B's town05 set, fallback the doorstep) with a giant house key; on 'And not one swap was a trick' he pockets it and shows both
//     empty palms, shakes his head, winks.
// [1] A1a (crossfade, chip 2005) his bare flat: he walks in past the desk, looks round; a HOUSE? thought bubble pops on 'house'.
//     A1b ('All') low on the desk: the red clip by the laptop; he picks it up on 'paperclip' and lifts it to his eye (crane up).
// [2] A2a the laptop screen (invented SWAP BOARD): the post types out, the pointer clicks POST on 'online', replies pop in.
//     A2b ('bigger') Kyle over the laptop: reply cards fly up out of the screen on 'bigger', 'better', 'return'; fist pump.
// [3] A3a (crossfade, chip SWAP 1) the doorstep: two women walk up; one swaps him a fish pen for the clip on 'pen'; he waves it on 'fish'.
//     A3b ('He') the women walk off; the doorknob man swaps the knob for the pen on 'doorknob'; Kyle holds it to the lens and it winks on 'face'.
// [4] A4a (crossfade) the road trip: low behind the trailer of his open-top runabout; the camp stove drops on 'stove', the generator on
//     'generator' (the old item flies off the back each time). Chip counts the real swap numbers: SWAP 3, 4.  A4b ('a' snowmobile) low
//     front three-quarter: the snowmobile lands on 'snowmobile' (SWAP 6), the 1 YEAR FREE RENT key on 'year's' (SWAP 10).
//     A4c ('and an') very low: a rocker strums a red guitar on the trailer, the AFTERNOON WITH A ROCK STAR ticket lands on 'afternoon' (SWAP 11).
// [5] A5a (crossfade) the actor's den of snow globes: truck along the shelves to the actor shaking a globe; he holds it up on 'globes'.
//     A5b ('gave') Kyle brings his globe; the actor hands him a film script on 'part' and takes the globe on 'get'.  A5c ('I') close on the
//     actor hugging it: "I simply must have it!" (mouth.json 'actor'), snap in on 'must'.
// Registered EARLY on X.P076 for shots_b.js (read it there; build order is A then B):
//   { SW (module), sets { FLAT, STOOP, ROAD, DEN }, names { flat: 'flat05', stoop: 'stoop05', road: 'road05', den: 'den05' },
//     cast { KYLE, WOMEN [2], KNOB (doorknob man), ACTOR, ROCKER, EXTRAS [4] (winter passers-by: EXTRAS[0] shovels next door), all },
//     props { CLIP (hero red paperclip, len 0.14), CLIP2 (a second clip, len 0.12), PEN, KNOBP, STOVE, GEN, SNOWMO, RKEY, TICKET, GUITAR,
//       GLOBE (the actor's), GLOBE2 (Kyle's), SCRIPT, BUBBLE, HKEY (giant house key), CARDS [3] (reply cards) },
//     helpers { reset, W (set -> world fn), sw/fw/rw/dw (stoop/flat/road/den set-local -> world), dolly, arcC, camT, wt, O, pose, put, inv,
//       lin, snap, E, hand, faceCam, popSwap(t, worldFn) (a SWAP! word pop on the overlay), stub(t0, t1) }, T { beat word times } }
// Uses agent B's town05 set (prototypes/ricks-look/swap2005b.js, the HOUSE place at its origin) for A0c when it exists (X.afterBuild).
import * as SW from '../../prototypes/ricks-look/swap2005.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P076 = X.P076 || {}); PA.SW = SW;
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 40 }; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 40, e = false) => { let k = lin(ta, tb, t); if (e) k = k * k * (3 - 2 * k); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
const mixC = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov, b.fov, k) });
const snap = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0));
const inv = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x), x = ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, y = p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13; return [x, y, p.z / 0.55]; };
const bump = (t, at, len = 0.25) => (t >= at && t < at + len ? Math.sin((t - at) / len * PI) : 0);

// ---------------------------------------------------------------- the kinds of light (set-local windows); the page makes env maps after build
const vn = (x, y, z) => V(x, y, z).normalize();
const SNOWC = { tint: [0.97, 0.97, 1.0], amb: '#a0a8d0', rim: '#ffffff', lit: [1.45, 1.42, 1.38], shade: [0.56, 0.56, 0.78], side: 0.25, form: 0.92 };
Object.assign(X.LOOK, {
  stoop05: { base: 'day', sky: ['#4a7cc8', '#8ab4e6', '#dfe9f4', '#ffffff'], fog: ['#dfe7f0', 40, 260], exp: 0.9, dir: vn(0.55, 0.6, 0.6), sun: [3.3, 3.15, 2.9], amb: [[0.58, 0.64, 0.84], [0.42, 0.42, 0.46]], haze: 0, cast: SNOWC, clouds: 'day', dust: 0.0, mist: '#ffffff' },
  road05: { base: 'day', sky: ['#3a72cc', '#7aaae6', '#dce8f2', '#fffaf0'], fog: ['#dfe7ef', 90, 700], exp: 0.9, dir: vn(0.45, 0.55, -0.7), sun: [3.4, 3.15, 2.8], amb: [[0.56, 0.62, 0.82], [0.42, 0.42, 0.46]], haze: 0, cast: SNOWC, clouds: 'day', dust: 0.0, mist: '#ffffff' },
  flat05: { base: 'storm', fog: ['#2a2a30', 20, 80], exp: 1.04, dir: vn(-0.3, 0.5, -1), sun: [2.2, 2.3, 2.6], amb: [[0.44, 0.44, 0.5], [0.26, 0.23, 0.22]], haze: 0.04, windows: [{ c: [1.1, 1.55, -2.6], w: 1.4, h: 1.3, col: [1.15, 1.25, 1.5] }], bounce: { p: [2.6, 1.6, -2.2], col: [1.0, 0.75, 0.45] }, cast: { tint: [0.93, 0.92, 0.95], amb: '#8a86b0', rim: '#e8f0ff', lit: [1.35, 1.3, 1.3], shade: [0.5, 0.48, 0.68], side: 0.3, form: 0.95 }, dust: 0.35 },
  den05: { base: 'night', fog: ['#1a1010', 20, 80], exp: 1.02, dir: vn(-0.45, 0.9, 0.55), sun: [2.6, 2.0, 1.35], amb: [[0.40, 0.28, 0.26], [0.22, 0.13, 0.10]], haze: 0.05, bounce: { p: [3.0, 1.6, -0.5], col: [1.4, 0.9, 0.45] }, cast: { tint: [1.0, 0.88, 0.76], amb: '#9a7898', rim: '#ffd8a0', lit: [1.5, 1.2, 0.92], shade: [0.54, 0.42, 0.58], side: 0.3, form: 0.95 }, dust: 0.45 } });
X.makeEnv && X.makeEnv();

// ---------------------------------------------------------------- sets (registered first, so B can build on them)
const FLAT = X.SETS.flat05 || X.addSet('flat05', await SW.flat05(X));
const STOOP = X.SETS.stoop05 || X.addSet('stoop05', await SW.stoop05(X));
const ROAD = X.SETS.road05 || X.addSet('road05', await SW.road05(X));
const DEN = X.SETS.den05 || X.addSet('den05', await SW.den05(X));
const Wof = (G) => (x, y, z) => wp(G, V(x, y, z));
const fw = Wof(FLAT), sw = Wof(STOOP), rw = Wof(ROAD), dw = Wof(DEN);
const FM = FLAT.userData.marks, SM = STOOP.userData.marks, RM = ROAD.userData.marks, DM = DEN.userData.marks, RU = ROAD.userData;
PA.sets = { FLAT, STOOP, ROAD, DEN }; PA.names = { flat: 'flat05', stoop: 'stoop05', road: 'road05', den: 'den05' };

// ---------------------------------------------------------------- cast
const S_ = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; return c; };
const KYLE = S_(SW.kyleSpec(), 'kyle'), WOMEN = [0, 1].map(i => S_(SW.womanSpec(i), 'woman' + i)), KNOB = S_(SW.knobManSpec(), 'knobman');
const ACTOR = S_(SW.actorSpec(), 'actor'), ROCKER = S_(SW.rockerSpec(), 'rocker'), EXTRAS = [0, 1, 2, 3].map(i => S_(SW.extraSpec(i), 'extra' + i));
const ALL = [KYLE, ...WOMEN, KNOB, ACTOR, ROCKER, ...EXTRAS];
PA.cast = { KYLE, WOMEN, KNOB, ACTOR, ROCKER, EXTRAS, all: ALL };

// ---------------------------------------------------------------- props
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const CLIP = P_(SW.paperclip(THREE, { len: 0.14 })), CLIP2 = P_(SW.paperclip(THREE, { len: 0.12 })), PEN = P_(SW.fishPen(THREE)), KNOBP = P_(SW.doorknob(THREE));
const STOVE = P_(SW.campStove(THREE)), GEN = P_(SW.generator(THREE)), SNOWMO = P_(SW.snowmobile(THREE)), RKEY = P_(SW.rentKey(THREE)), TICKET = P_(SW.ticket(THREE)), GUITAR = P_(SW.guitar(THREE));
const GLOBE = P_(SW.snowGlobe(THREE, { r: 0.1, seed: 3, scene: 'house', flakes: 30 })), GLOBE2 = P_(SW.snowGlobe(THREE, { r: 0.09, seed: 6, scene: 'man', flakes: 26 })), SCRIPT = P_(SW.filmScript(THREE)), BUBBLE = P_(SW.bubble(THREE, 'HOUSE?')), HKEY = P_(SW.houseKey(THREE)), SHOVEL = P_(SW.shovel(THREE));
const cardTex = (s, col) => { const c = document.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.strokeStyle = col; x.lineWidth = 14; x.beginPath(); x.roundRect(8, 8, 496, 184, 40); x.fill(); x.stroke();
  x.fillStyle = col; x.beginPath(); x.arc(90, 100, 48, 0, 2 * PI); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 90, 104); x.fillStyle = '#17121c'; x.font = '800 62px Poppins'; x.fillText(s, 310, 104, 360);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const CARDS = [['I\'LL SWAP!', '#2c8c8a'], ['TRADE YOU!', '#e0262a'], ['DEAL?', '#e8a020']].map(([s, col]) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.117), new THREE.MeshBasicMaterial({ map: cardTex(s, col), transparent: true, toneMapped: false, side: THREE.DoubleSide })); m.userData.noInk = true; g.add(m); g.traverse(q => Object.assign(q.userData, { noCheck: true, noContact: true })); return X.addProp(g); });
const MYPROPS = [CLIP, CLIP2, PEN, KNOBP, STOVE, GEN, SNOWMO, RKEY, TICKET, GUITAR, GLOBE, GLOBE2, SCRIPT, BUBBLE, HKEY, SHOVEL, ...CARDS];
PA.props = { CLIP, CLIP2, PEN, KNOBP, STOVE, GEN, SNOWMO, RKEY, TICKET, GUITAR, GLOBE, GLOBE2, SCRIPT, BUBBLE, HKEY, SHOVEL, CARDS };
X.INSIDE = X.INSIDE || [];

// every act starts from a clean cast: no talk, no turn, no leftover rotations, props at rest, sets at rest
let townUD = null;
const reset = () => { for (const c of ALL) { c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0, 'XYZ'); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  PEN.userData.set({}); KNOBP.userData.set({}); GLOBE.userData.set(0, 0.2); GLOBE2.userData.set(0, 0.2); FLAT.userData.laptop({ typed: 1, posted: 1, replies: 4 }); pops.length = 0; };
const pops = [];   // SWAP! word pops this frame: [k 0..1, world point]
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
const faceCam = (p, roll = 0) => { p.lookAt(cam.position); if (roll) p.rotateZ(roll); p.updateMatrixWorld(true); return p; };
const pose = (c, p, ry, ps, ex, t, o = {}) => { if (o.turn !== undefined) c.turn = o.turn; X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = inv(c, o.L); if (o.R) q.hr = inv(c, o.R); c.pose(ps, t, q); adj(); } return c; };
const walk = (c, a, b, k, ry, ex, t, o = {}) => { if (o.turn !== undefined) c.turn = o.turn; X.walkTo(c, a, b, k, 0, 1, ry, o.pose || 'idle', E(ex), t, o); };
// a SWAP! pop at a world point, drawn on the overlay: k = time since the swap
const popSwap = (t, at, w) => { const k = t - at; if (k >= 0 && k < 0.55) pops.push([k, w()]); };
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); for (const [k, w] of pops) { const v = w.clone().project(cam); if (v.z > 1) continue; const x = Math.min(X.W - 200, Math.max(200, (v.x * 0.5 + 0.5) * X.W)), y = (-v.y * 0.5 + 0.5) * X.H - 60;
  const s = k < 0.12 ? 0.4 + 0.75 * (k / 0.12) : k < 0.2 ? 1.15 - 0.15 * ((k - 0.12) / 0.08) : 1, a = k > 0.42 ? 1 - (k - 0.42) / 0.13 : 1;
  ctx.save(); ctx.translate(x, y - 40 * k); ctx.rotate(-0.12); ctx.scale(s, s); ctx.globalAlpha = Math.max(0, a); ctx.font = '800 92px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 18; ctx.strokeStyle = '#17121c'; ctx.strokeText('SWAP!', 0, 0); ctx.fillStyle = '#ffd23a'; ctx.fillText('SWAP!', 0, 0); ctx.restore(); } }; }
// chips this part adds (the script's labels 2005 and SWAP 1 come from the page)
const chips = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, s] of chips) if (t >= a - 0.05 && t < b) return [s, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.15)]; return prev ? prev(t) : null; }; }

// ================================================================ [0] the hook: one red paperclip ... a whole house
const T_AND0 = wt(0, 'and', 0.37) - 0.06, T_SWAPPED = wt(0, 'swapped', 0.41), T_HIS = wt(0, 'his', 0.46), T_UP = wt(0, 'up', 0.51), T_WHOLE = wt(0, 'whole', 0.57), T_HOUSE = wt(0, 'house', 0.6) - 0.06;
const T_AND0b = wt(0, 'And', 0.72, 2), T_NOT = wt(0, 'not', 0.75), T_TRICK = wt(0, 'trick', 0.92), T_CLIPW = wt(0, 'paperclip', 0.25);
const KP = sw(0.02, SM.LY, -0.42);
{ // A0a: close on Kyle; the flip 0.12-0.42 s; hold to the lens, push in, snap on 'paperclip'
  const off = (x, y, z) => KP.clone().add(V(x, y, z));
  shot(0, 'stoop05', camT(0, (t) => snap(dolly(sw, t, 0, T_AND0, [0.45, 1.68, 2.05], [0.36, 1.66, 1.62], [0.06, 1.55, -0.42], [0.08, 1.56, -0.42], 40), t, T_CLIPW, 5)), (u, t) => {
    const fl = lin(0.12, 0.42, t), inAir = t > 0.12 && t < 0.42, toLens = ease(0.5, 0.95, t), dip = inAir ? 0.09 * Math.sin(fl * PI) : 0;
    const R = off(0.27 + 0.04 * toLens + 0.015 * Math.sin(t * 5), 1.3 - dip + 0.04 * toLens, 0.38 + 0.22 * toLens);
    pose(KYLE, KP, 0, 'idle', [[-9, 'grin'], [0.16, 'surprised'], [0.44, 'happy'], [wt(0, 'one', 0.2) - 0.05, 'scheme'], [T_CLIPW, 'grin'], [T_CLIPW + 0.45, 'laugh']], t, { R, L: off(-0.24, 0.98 + 0.02 * Math.sin(t * 3), 0.12), tilt: 0.05 * Math.sin(t * 2.6) + 0.04 * bump(t, T_CLIPW, 0.4), nod: -0.04 * toLens, dy: 0.012 * Math.sin(t * 4.2) });
    const h = hand(KYLE, 'r'); const pos = inAir ? h.clone().add(V(0, 0.1 + 0.36 * 4 * fl * (1 - fl), 0.02)) : h.clone().add(V(0, 0.1, 0.03));
    put(CLIP, pos, null, 1.45); faceCam(CLIP, inAir ? -fl * 2 * PI * 2 : 0.25 + 0.08 * Math.sin(t * 6)); }, O({ place: 'stoop05', half: 3, focusOn: KYLE }));
  fx(0.44, 'sparkle', () => hand(KYLE, 'r').add(V(0, 0.1, 0.05)), 0.6);
  // A0b: the swaps, one per word, each item bigger; SWAP! pops
  const SEQ = [[CLIP, -9, 1], [PEN, T_SWAPPED, 1], [KNOBP, T_HIS, 1], [STOVE, T_UP, 2], [GEN, T_WHOLE, 2]];
  shot(T_AND0, 'stoop05', camT(T_AND0, (t) => arcC(sw, t, T_AND0, T_HOUSE, [0.0, 1.3, -0.42], [0.6, 1.5, 1.85], 0.16, 0.12, { fov: 40 })), (u, t) => {
    let cur = 0; SEQ.forEach(([, ts], i) => { if (t >= ts) cur = i; }); const [item, ts, hands] = SEQ[cur], age = t - ts, prevH = cur > 0 ? SEQ[cur - 1][2] : 1, kH = cur > 0 ? ease(ts - 0.06, ts + 0.06, t) : 1, nh = lerp(prevH, hands, kH);
    const heavy = item === GEN ? ease(ts, ts + 0.15, t) : 0, stag = heavy * (0.05 * Math.sin(age * 9) * Math.exp(-age * 2));
    const off = (x, y, z) => KP.clone().add(V(x, y, z)), one = nh < 1.5;
    const R = one ? off(0.22 + 0.02 * Math.sin(t * 7), 1.34 + 0.03 * Math.sin(t * 9), 0.38) : off(0.2, 1.1 - 0.12 * heavy, 0.36), L = one ? off(-0.24, 0.98, 0.14) : off(-0.2, 1.1 - 0.12 * heavy, 0.36);
    pose(KYLE, KP.clone().add(V(stag, 0, 0)), 0, 'idle', [[-9, 'laugh'], [T_SWAPPED, 'grin'], [T_HIS, 'surprised'], [T_UP, 'happy'], [T_WHOLE, 'shock'], [T_WHOLE + 0.2, 'pain']], t, { R, L, tilt: 0.05 * Math.sin(t * 8) + stag, lean: 0.12 * heavy, dy: -0.04 * heavy + 0.01 * Math.sin(t * 6) });
    const hr = hand(KYLE, 'r'), hl = hand(KYLE, 'l'), mid = hr.clone().add(hl).multiplyScalar(0.5);
    const pop = (x) => (x < 0 ? 0 : x < 0.1 ? 1.2 * (x / 0.1) : x < 0.18 ? 1.2 - 0.2 * ((x - 0.1) / 0.08) : 1);
    // outgoing item shrinks for 0.06 s before the swap, the new one pops in
    const nxt = SEQ[cur + 1], outK = nxt ? 1 - ease(nxt[1] - 0.06, nxt[1], t) : 1, s = (cur === 0 ? 1 : pop(age)) * outK;
    if (item === CLIP) { put(CLIP, hr.clone().add(V(0, 0.075, 0.03)), null, s); faceCam(CLIP, 0.25); }
    else if (item === PEN) { put(PEN, hr.clone().add(V(0.02, 0.03, 0.03)), null, s * 1.3); faceCam(PEN); PEN.rotateZ(0.5); PEN.userData.set({ wag: Math.sin(t * 16) }); }
    else if (item === KNOBP) { put(KNOBP, hr.clone().add(V(0, 0.05, 0.05)), null, s * 1.5); faceCam(KNOBP); KNOBP.userData.set({ wink: t > ts + 0.15 && t < ts + 0.26 ? 1 : 0 }); }
    else if (item === STOVE) { put(STOVE, mid.clone().add(V(0, -0.12, 0.04)), null, s); STOVE.rotation.y = 0.1; }
    else { put(GEN, mid.clone().add(V(0, -0.3, 0.06)), null, s); GEN.rotation.y = -0.15 + 0.04 * Math.sin(age * 9); }
    for (const [, ts2] of SEQ.slice(1)) popSwap(t, ts2, () => mid.clone().add(V(0.42, 0.12, 0))); }, O({ place: 'stoop05', half: 3.5, focusOn: KYLE }));
  // A0c: in front of THE HOUSE (B's town05; falls back to the doorstep); the giant key, then empty palms: no trick
  const SH = { set: null, k: null };   // resolved in afterBuild: B's town and the spot where Kyle stands
  const HW = (x, y, z) => (SH.set ? wp(SH.set, V(SH.k.x + x, y, SH.k.z - 0.5 + z)) : sw(KP.x - STOOP.position.x + x, y + SM.LY, KP.z + z));
  shot(T_HOUSE, 'stoop05', camT(T_HOUSE, (t) => SH.set ? arcC(HW, t, T_HOUSE, TB(1), [-0.1, 1.85, -1.0], [0.75, 1.0, 2.05], -0.22, 0.1, { fov: 50 }) : arcC(HW, t, T_HOUSE, TB(1), [0, 1.35, 0], [0.7, 1.45, 2.8], -0.2, 0.1, { fov: 42 })), (u, t) => {
    if (SH.set && townUD && townUD.state) townUD.state({ t, busHouse: 0, bus: null, van: null });
    const P = HW(0, 0, 0), off = (x, y, z) => P.clone().add(V(x, y, z)), raise = 1 - ease(T_AND0b - 0.05, T_AND0b + 0.2, t), palms = ease(T_AND0b + 0.15, T_NOT + 0.1, t), shake = t > T_NOT && t < T_NOT + 0.75 ? Math.sin((t - T_NOT) * 22) * (1 - (t - T_NOT) / 0.75) : 0;
    const flip = 0.5 + 0.5 * Math.sin((t - T_NOT) * 5);
    const R = raise > 0.02 ? off(lerp(0.28, 0.5, raise), lerp(1.0, 1.45 + 0.04 * Math.sin(t * 7), raise), lerp(0.25, 0.32, raise)) : off(0.42, 1.08 + 0.05 * flip, 0.3), L = raise > 0.02 ? off(-0.24, 0.98, 0.12) : off(-0.42, 1.08 + 0.05 * (1 - flip), 0.3);
    pose(KYLE, P, -0.1, palms > 0.5 ? 'shrug' : 'idle', [[-9, 'laugh'], [T_HOUSE + 0.4, 'grin'], [T_AND0b, 'focus'], [T_NOT, 'smug'], [wt(0, 'swap', 0.85, 2), 'grin'], [T_TRICK, 'scheme'], [T_TRICK + 0.25, 'laugh']], t, { R, L, tilt: 0.12 * shake + 0.03 * Math.sin(t * 3), nod: -0.04 * raise, dy: 0.012 * Math.sin(t * 5) });
    if (raise > 0.02) { const h = hand(KYLE, 'r'); put(HKEY, h.clone().add(V(0.08, 0.06, 0.04)), null, 1.3 * Math.max(0.0001, raise > 0.2 ? 1 : raise / 0.2)); faceCam(HKEY, 1.25 + 0.1 * Math.sin(t * 6)); }
  }, O({ place: 'stoop05', half: 5, xf: true, focusOn: KYLE }));
  const sA0c = X.S.at(-1); PA.A0c = sA0c;
  fx(T_HOUSE + 0.1, 'sparkle', () => hand(KYLE, 'r').add(V(0, 0.18, 0.08)), 0.75);
  (X.afterBuild = X.afterBuild || []).push(() => { const BH = X.P076 && X.P076.B && X.P076.B.house, e = BH && BH.set ? [BH.name || Object.keys(X.SETS).find(k => X.SETS[k] === BH.set), BH.set] : Object.entries(X.SETS).find(([, g]) => g.userData && g.userData.kind === 'town05'); if (!e || !e[0]) return;
    const [name, g] = e, ud = g.userData, kk = ud.marks && (ud.marks.kyle || ud.marks.porch); if (!kk) return; SH.set = g; SH.k = kk.clone(); townUD = ud; sA0c.place = name; sA0c.env = X.LOOK.prairie ? 'prairie' : 'stoop05'; });
}

// ================================================================ [1] 2005: his flat; HOUSE?; the clip on his desk
const T_ALL = wt(1, 'All', 0.6) - 0.06, T_WANTED = wt(1, 'wanted', 0.43), T_HOUSE1 = wt(1, 'house', 0.5), T_CLIP1 = wt(1, 'paperclip', 0.8), T_DESK = wt(1, 'desk', 0.92);
{ const a = TB(1) - 0.04, DK = FM.desk, CLP = fw(FM.desk.x + 0.3, 0.757, FM.desk.z - 0.02), STOP = [0.35, 0, -0.42];
  // A1a: he walks in past the desk, looks round the bare room; HOUSE? pops on 'house'
  shot(a, 'flat05', camT(a, (t) => arcC(fw, t, a, T_ALL, [0.3, 1.2, -0.7], [1.35, 1.45, 3.1], 0.26, 0.1, { fov: 42 }), 'ms'), (u, t) => {
    const wk = lin(a + 0.05, a + 1.55, t), A_ = fw(FM.walk0.x, 0, FM.walk0.z), B_ = fw(...STOP);
    if (wk < 1) walk(KYLE, A_, B_, wk, -PI / 2 - 0.3, [[-9, 'happy']], t);
    else { const look = t < T_WANTED ? Math.sin((t - a - 1.55) * 3.2) * 0.8 : 0.15 * Math.sin(t * 2); const up = ease(T_HOUSE1 - 0.1, T_HOUSE1 + 0.25, t);
      const sw_ = Math.sin((t - a) * 4.4), ar = t < T_WANTED ? { R: B_.clone().add(V(0.3 + 0.25 * Math.max(0, sw_), 1.05 + 0.4 * Math.max(0, sw_), 0.15)), L: B_.clone().add(V(-0.3 - 0.25 * Math.max(0, -sw_), 1.05 + 0.4 * Math.max(0, -sw_), 0.15)) } : {};
      pose(KYLE, B_, 0.1, t > T_WANTED ? 'hips' : 'idle', [[-9, 'sceptical'], [a + 2.0, 'bored'], [T_WANTED, 'realise'], [T_HOUSE1, 'happy'], [T_HOUSE1 + 0.4, 'scheme']], t, { ...ar, turn: clamp(look, -1, 1), nod: -0.16 * up, tilt: 0.04 * Math.sin(t * 2.4) + (t > T_WANTED ? 0.12 * Math.sin(t * 5) : 0), dy: 0.01 * Math.sin(t * 3.6) + (t > T_WANTED ? 0.035 * Math.abs(Math.sin(t * 6)) : 0) }); }
    const bk = t - T_HOUSE1 + 0.05; if (bk > 0) { const s = bk < 0.14 ? 1.15 * bk / 0.14 : bk < 0.22 ? 1.15 - 0.15 * (bk - 0.14) / 0.08 : 1, hp = KYLE.head.getWorldPosition(V(0, 0, 0)); put(BUBBLE, hp.add(V(0.12 + 0.05 * Math.sin(t * 4), 0.56 + 0.05 * Math.sin(t * 5), 0.05)), null, s * (0.72 + 0.04 * Math.sin(t * 7))); faceCam(BUBBLE, 0.12 * Math.sin(t * 3.2)); } }, O({ place: 'flat05', half: 4, xf: true, focusOn: KYLE }));
  // A1b: low on the desk: the clip by the laptop; he picks it up on 'paperclip' and lifts it to his eye; the camera cranes up with it
  const SEAT = fw(FM.seat.x, 0, FM.seat.z), pick = T_CLIP1 - 0.12, lift = T_CLIP1 + 0.15;
  const c0 = (t) => dolly(fw, t, T_ALL, pick, [DK.x + 0.62, 1.08, DK.z + 0.5], [DK.x + 0.56, 1.04, DK.z + 0.42], [DK.x + 0.3, 0.76, DK.z - 0.02], [DK.x + 0.3, 0.77, DK.z - 0.04], 38);
  const c1 = (t) => dolly(fw, t, lift, TB(2), [DK.x + 0.5, 1.2, DK.z + 0.95], [DK.x + 0.45, 1.2, DK.z + 0.82], [DK.x + 0.05, 1.12, DK.z - 0.5], [DK.x + 0.04, 1.12, DK.z - 0.5], 38);
  shot(T_ALL, 'flat05', camT(T_ALL, (t) => mixC(c0(t), c1(t), ease(pick + 0.05, lift + 0.4, t)), 'insert'), (u, t) => {
    const reach = ease(pick - 0.3, pick, t), up = ease(pick + 0.05, lift + 0.3, t), drum = Math.abs(Math.sin(t * 15)) * (1 - reach);
    const lifted = CLP.clone().lerp(fw(DK.x + 0.3, 1.24, DK.z - 0.3), up), Rt = t < pick ? CLP.clone().add(V(0.1 * (1 - reach), 0.05 + 0.03 * drum, -0.06 * (1 - reach))) : lifted.clone().add(V(0.0, -0.06, -0.02)), sh = bump(t, T_DESK, 0.45);
    pose(KYLE, SEAT, 0, 'sit', [[-9, 'bored'], [T_ALL + 0.6, 'sleepy'], [pick - 0.1, 'focus'], [lift, 'happy'], [T_DESK, 'sceptical']], t, { seat: FM.chairSeat, edge: 0.22, R: Rt, L: fw(DK.x - 0.2, 0.8 + 0.12 * sh, DK.z - 0.02 + 0.03 * Math.sin(t * 2)), tilt: 0.05 * Math.sin(t * 2.2) + 0.06 * sh, nod: 0.12 * (1 - up) });
    X.SEAT.set(KYLE, FLAT);
    const hp = t < pick ? CLP : hand(KYLE, 'r').add(V(0, 0.07, 0.02)); put(CLIP2, hp); if (t < pick) CLIP2.rotation.set(-PI / 2, 0, 0.6); else { faceCam(CLIP2, 0.3 + 0.1 * Math.sin(t * 5)); } }, O({ place: 'flat05', half: 2.5, focusOn: KYLE, dofType: 'insert', dofSeq: [[lift, 'ms']] }));
}

// ================================================================ [2] online: the SWAP BOARD post; replies pour in
const T_ONLINE = wt(2, 'online', 0.15), T_ASKED = wt(2, 'asked', 0.3), T_SOME = wt(2, 'something', 0.4), T_BIG = wt(2, 'bigger', 0.52) - 0.06, T_BETTER = wt(2, 'better', 0.68), T_RET = wt(2, 'return', 0.82);
{ const DK = FM.desk, SC = FM.screen, a = TB(2) - 0.04;
  // A2a: the screen: typing, pointer to POST, click on 'online', two replies pop in
  const n = V(0, Math.sin(0.25), -Math.cos(0.25)), tg = (cx, cy) => V(SC.x - (cx / 1024 - 0.5) * 0.35, SC.y + (0.5 - cy / 720) * 0.228, SC.z + (0.5 - cy / 720) * 0.057);
  const T1 = tg(470, 210), T2 = tg(860, 300), T3 = tg(520, 470), kf = [[a, T1], [T_ONLINE - 0.3, T1], [T_ONLINE - 0.08, T2], [T_ASKED - 0.15, T2], [T_ASKED + 0.15, T3], [T_BIG, T3]];
  const scrCam = (t) => { let L = kf[0][1].clone(); for (let i = 1; i < kf.length; i++) { const [ta, A_] = kf[i - 1], [tb, B_] = kf[i]; if (t >= ta) L = A_.clone().lerp(B_, ease(ta, tb, t)); } const d = lerp(0.64, 0.57, lin(a, T_BIG, t)); const P = L.clone().addScaledVector(n, d); return { p: fw(P.x, P.y, P.z), l: fw(L.x, L.y, L.z), fov: 36 }; };
  shot(a, 'flat05', camT(a, scrCam, 'insert'), (u, t) => {
    const typed = lerp(0.45, 1, lin(a, T_ONLINE - 0.3, t)), cursor = ease(T_ONLINE - 0.3, T_ONLINE - 0.05, t), posted = t < T_ONLINE ? 0 : t < T_ONLINE + 0.12 ? 0.2 : 1;
    FLAT.userData.laptop({ typed, cursor: posted >= 1 ? 1 : cursor, posted, replies: clamp((t - T_ASKED) / 0.22) + clamp((t - T_SOME) / 0.22), t }); }, O({ place: 'flat05', half: 2, focusOn: null, dofType: 'insert' }));
  // A2b: Kyle over the laptop; reply cards fly up out of the screen on 'bigger', 'better', 'return'; fist pump on 'return'
  const SEAT = fw(FM.seat.x, 0, FM.seat.z), CT = [T_BIG + 0.06, T_BETTER, T_RET];
  shot(T_BIG, 'flat05', camT(T_BIG, (t) => snap(arcC(fw, t, T_BIG, TB(3), [DK.x, 1.12, DK.z - 0.4], [DK.x + 0.42, 1.12, DK.z + 1.2], 0.2, 0.12, { fov: 40 }), t, T_BETTER, 4)), (u, t) => {
    const pump = ease(T_RET - 0.15, T_RET + 0.05, t) * (1 - ease(T_RET + 0.4, T_RET + 0.6, t)), typing = t < T_BIG + 0.3 ? 1 : 0.3;
    FLAT.userData.laptop({ typed: 1, posted: 1, replies: 2 + clamp((t - CT[0]) / 0.2) + clamp((t - CT[1]) / 0.2), t });
    const kb = fw(DK.x, 0.87, DK.z - 0.08), tp = (s) => 0.025 * typing * Math.abs(Math.sin(t * 17 + s));
    pose(KYLE, SEAT, 0, 'sit', [[-9, 'focus'], [CT[0], 'surprised'], [CT[1], 'laugh'], [CT[2], 'grin'], [CT[2] + 0.45, 'happy']], t, { seat: FM.chairSeat, edge: 0.22, L: kb.clone().add(V(-0.14, tp(0), 0)), R: pump > 0.05 ? fw(DK.x + 0.32, lerp(0.85, 1.75, pump), DK.z - 0.55) : kb.clone().add(V(0.14, tp(2), 0)), lean: 0.08 * bump(t, CT[0], 0.5) - 0.05 * pump, tilt: 0.05 * Math.sin(t * 3) + 0.05 * bump(t, CT[1], 0.4), dy: 0.03 * pump });
    X.SEAT.set(KYLE, FLAT);
    const top = fw(DK.x, 1.05, DK.z + 0.22); CARDS.forEach((cd, i) => { const k = t - CT[i]; if (k < 0) return; const y = 0.08 + 0.55 * (1 - Math.exp(-k * 2.4)), s = k < 0.15 ? k / 0.15 : 1; const sx = [-0.52, 0.54, -0.46][i]; put(cd, top.clone().add(V(sx * Math.min(1, 0.75 + k * 2) + 0.03 * Math.sin(k * 3 + i), y * [0.55, 0.75, 1.0][i] + 0.02 * Math.sin(t * 4 + i), 0.12)), null, s * 0.8); faceCam(cd, 0.12 * (i - 1)); }); }, O({ place: 'flat05', half: 2.5, focusOn: KYLE }));
}

// ================================================================ [3] the doorstep: a fish pen; a doorknob with a face
const T_SWAP3 = wt(3, 'swapped', 0.12), T_PEN = wt(3, 'pen', 0.24), T_FISH = wt(3, 'fish', 0.42), T_HE3 = wt(3, 'He', 0.55) - 0.06, T_KNOB = wt(3, 'doorknob', 0.77), T_FACE = wt(3, 'face', 0.9);
{ const a = TB(3) - 0.04, KP3 = sw(0.05, SM.LY, -0.32), W0 = sw(-0.92, 0, 0.42), W1 = sw(-1.72, 0, 0.72), KM = sw(0.98, 0, 0.42);
  // A3a: the women walk up; the clip for the fish pen on 'pen'; he waves the pen on 'fish'
  const HM = sw(-0.44, 1.12, 0.1);
  shot(a, 'stoop05', camT(a, (t) => snap(arcC(sw, t, a, T_HE3, [-0.5, 1.3, 0.0], [0.7, 1.45, 3.2], 0.2, 0.1, { fov: 42 }), t, T_FISH, 4)), (u, t) => {
    const reach = ease(T_SWAP3, T_PEN - 0.05, t) * (1 - ease(T_PEN + 0.12, T_PEN + 0.45, t)), done_ = t > T_PEN, wave = Math.max(ease(T_FISH - 0.25, T_FISH, t), 0.7 * ease(T_PEN + 0.1, T_PEN + 0.35, t));
    const KL = reach > 0.02 ? HM.clone().add(V(0.05, 0, 0)) : done_ ? KP3.clone().add(V(-0.2 + 0.1 * wave, 1.05 + 0.45 * wave + 0.05 * Math.sin(t * 9) * wave, 0.32)) : KP3.clone().add(V(-0.26, 1.02, 0.16));
    pose(KYLE, KP3, -0.35, 'idle', [[-9, 'happy'], [T_SWAP3, 'scheme'], [T_PEN, 'surprised'], [T_FISH - 0.1, 'laugh']], t, { L: KL, R: KP3.clone().add(V(0.3 + 0.08 * Math.sin(t * 5.3), 1.05 + 0.32 * Math.abs(Math.sin(t * 4.1)), 0.2)), tilt: 0.12 * Math.sin(t * 3.9) + 0.05 * bump(t, T_FISH, 0.5), nod: 0.12 * Math.sin(t * 5.9), dy: 0.02 * Math.abs(Math.sin(t * 5)) });
    const w0k = lin(a, a + 0.6, t), w1k = lin(a, a + 0.75, t);
    if (w0k < 1) walk(WOMEN[0], sw(-3.9, 0, 0.9), W0, w0k, PI / 2, [[-9, 'happy']], t);
    else pose(WOMEN[0], W0, 0.6, 'idle', [[-9, 'kind'], [T_PEN, 'happy'], [T_FISH, 'laugh']], t, { L: W0.clone().add(V(-0.3 - 0.06 * Math.sin(t * 6.2), 1.15 + 0.35 * Math.abs(Math.sin(t * 3.7)), 0.18)), R: reach > 0.02 ? HM.clone().add(V(-0.05, 0, 0)) : done_ ? W0.clone().add(V(0.22, 1.42 + 0.04 * Math.sin(t * 6), 0.3)) : W0.clone().add(V(0.24, 1.05, 0.22)), tilt: 0.14 * Math.sin(t * 4.6), nod: 0.14 * Math.sin(t * 6.7), dy: 0.03 * Math.abs(Math.sin(t * 6)) });
    if (w1k < 1) walk(WOMEN[1], sw(-4.8, 0, 1.25), W1, w1k, PI / 2, [[-9, 'happy']], t);
    else { const cl = Math.abs(Math.sin((t - a) * 14)); pose(WOMEN[1], W1, 0.4, 'idle', [[-9, 'happy'], [T_PEN, 'laugh']], t, { L: W1.clone().add(V(-0.03 - 0.07 * cl, 1.22, 0.3)), R: W1.clone().add(V(0.03 + 0.07 * cl, 1.22, 0.3)), tilt: 0.1 * Math.sin(t * 3.6), dy: 0.035 * Math.abs(Math.sin(t * 7)) }); }
    const kh = hand(KYLE, 'l'), wh = WOMEN[0].root.visible ? hand(WOMEN[0], 'r') : W0;
    if (!done_) { put(CLIP2, kh.clone().add(V(0, 0.06, 0.02))); faceCam(CLIP2, 0.3); put(PEN, wh.clone().add(V(0, 0.03, 0.03)), null, 1.3); faceCam(PEN); PEN.rotateZ(0.4 + 0.35 * Math.sin(t * 8)); PEN.userData.set({ wag: Math.sin(t * 18) }); }
    else { put(PEN, kh.clone().add(V(0, 0.03, 0.03)), null, 1.35); faceCam(PEN); PEN.rotateZ(0.5 + 0.3 * Math.sin(t * 7) * wave); PEN.userData.set({ wag: Math.sin(t * 18) }); put(CLIP2, wh.clone().add(V(0, 0.07, 0.02))); faceCam(CLIP2, -0.3); }
    if (reach > 0.3) X.touch(KYLE, WOMEN[0]);
    popSwap(t, T_PEN, () => HM.clone().add(V(0, 0.2, 0))); }, O({ place: 'stoop05', half: 4, xf: true, focusOn: KYLE }));
  // A3b: the women walk off; the doorknob man swaps the knob for the pen on 'doorknob'; Kyle holds it to the lens; it winks on 'face'
  chips.push([wt(3, 'swapped', 0.6, 2), T_KNOB + 0.55, 'SWAP *2*']);
  const HM2 = sw(0.52, 1.12, 0.12), up = (t) => ease(T_KNOB + 0.25, T_FACE - 0.15, t);
  const cA = (t) => dolly(sw, t, T_HE3, T_KNOB + 0.2, [0.0, 1.5, 3.6], [0.12, 1.5, 3.3], [0.66, 1.38, -0.05], [0.66, 1.38, -0.05], 42);
  const cB = (t) => dolly(sw, t, T_KNOB + 0.2, TB(4), [0.15, 1.52, 1.3], [0.16, 1.52, 1.1], [0.22, 1.45, 0.05], [0.22, 1.45, 0.05], 40);
  shot(T_HE3, 'stoop05', camT(T_HE3, (t) => mixC(cA(t), cB(t), ease(T_KNOB + 0.25, T_FACE - 0.1, t))), (u, t) => {
    const reach = ease(T_HE3 + 0.55, T_KNOB - 0.05, t) * (1 - ease(T_KNOB + 0.1, T_KNOB + 0.3, t)), done_ = t > T_KNOB, U_ = up(t);
    const KR = reach > 0.02 ? HM2.clone().add(V(-0.05, 0, 0)) : done_ ? KP3.clone().add(V(0.2 + 0.08 * U_, lerp(1.1, 1.3, U_) + 0.02 * Math.sin(t * 6), lerp(0.22, 0.55, U_))) : KP3.clone().add(V(0.24, 1.0, 0.16));
    pose(KYLE, KP3, 0.3, 'idle', [[-9, 'happy'], [T_HE3 + 0.4, 'kind'], [T_KNOB, 'surprised'], [T_FACE, 'shock'], [T_FACE + 0.2, 'laugh']], t, { R: KR, L: KP3.clone().add(V(-0.3 - 0.08 * Math.sin(t * 5.3), 1.02 + 0.35 * Math.abs(Math.sin(t * 3.9)), 0.18)), tilt: 0.12 * Math.sin(t * 3.8) + 0.06 * bump(t, T_FACE + 0.1, 0.5), nod: 0.12 * Math.sin(t * 6.1) * (1 - up(t)), dy: 0.025 * Math.abs(Math.sin(t * 5.5)) });
    const kk = lin(T_HE3, T_HE3 + 0.6, t);
    if (kk < 1) walk(KNOB, sw(3.6, 0, 0.95), KM, kk, -PI / 2, [[-9, 'grin']], t);
    else pose(KNOB, KM, -0.6, done_ && t > T_FACE + 0.1 ? 'raise' : 'idle', [[-9, 'grin'], [T_KNOB, 'happy'], [T_FACE + 0.1, 'laugh']], t, reach > 0.02 ? { L: HM2.clone().add(V(0.05, 0, 0)), R: KM.clone().add(V(0.3 + 0.06 * Math.sin(t * 6), 1.1 + 0.35 * Math.abs(Math.sin(t * 4.3)), 0.18)), tilt: 0.14 * Math.sin(t * 4), nod: 0.16 * Math.sin(t * 7.3), dy: 0.03 * Math.abs(Math.sin(t * 6.5)) } : { R: KM.clone().add(V(0.3, 1.05 + 0.3 * Math.abs(Math.sin(t * 4.3)), 0.18)), L: done_ ? KM.clone().add(V(-0.22 + 0.06 * Math.sin(t * 9), 1.42 + 0.08 * Math.sin(t * 7), 0.28)) : KM.clone().add(V(-0.24, 1.05 + 0.12 * Math.abs(Math.sin(t * 6)), 0.2)), tilt: 0.1 * Math.sin(t * 4), dy: 0.03 * Math.abs(Math.sin(t * 6.5)) });
    // the women walk off along the sidewalk behind
    WOMEN.forEach((c, i) => { const k = lin(T_HE3 - 0.2, T_HE3 + 1.6, t); walk(c, i ? sw(-1.72, 0, 0.72) : sw(-0.92, 0, 0.42), sw(i ? -5.9 : -5.2, 0, i ? 1.4 : 1.05), k, -PI / 2, [[-9, i ? 'laugh' : 'happy']], t); if (i === 0) { put(CLIP2, hand(c, 'r').add(V(0, 0.06, 0.02))); faceCam(CLIP2, 0.3); } });
    const kh = hand(KYLE, 'r'), mh = KNOB.root.visible ? hand(KNOB, 'l') : KM;
    if (!done_) { put(PEN, kh.clone().add(V(0, 0.03, 0.03)), null, 1.3); faceCam(PEN); PEN.rotateZ(0.5); put(KNOBP, mh.clone().add(V(0, 0.05, 0.05)), null, 1.5); faceCam(KNOBP, 0.2 * Math.sin(t * 6)); }
    else { put(KNOBP, kh.clone().add(V(0, 0.05, 0.06)), null, 1.6); faceCam(KNOBP, 0.06 * Math.sin(t * 5)); KNOBP.userData.set({ wink: t > T_FACE + 0.03 && t < T_FACE + 0.33 ? 1 : 0, look: t > T_FACE + 0.33 ? 1 : 0 }); put(PEN, mh.clone().add(V(0, 0.03, 0.03)), null, 1.3); faceCam(PEN); PEN.rotateZ(-0.4); }
    if (reach > 0.3) X.touch(KYLE, KNOB);
    popSwap(t, T_KNOB, () => HM2.clone().add(V(0, 0.2, 0))); }, O({ place: 'stoop05', half: 4, focusOn: KYLE }));
  fx(T_FACE + 0.04, 'sparkle', () => hand(KYLE, 'r').add(V(0.08, 0.14, 0.08)), 0.5);
  // the neighbour shovels snow next door in every doorstep shot except frame 1
  for (const s of X.S) if (s.place === 'stoop05' && s.t > 0.5 && s !== X.P076.A0c) { const act = s.act; s.act = (u, t) => { const r = act(u, t); if (s.place !== 'stoop05') return r; const N = sw(SM.shovel.x, 0, SM.shovel.z), sh = Math.sin(t * 4.2);
    pose(EXTRAS[0], N, -0.4, 'broom', [[-9, 'focus'], [s.t + 0.9, 'bored']], t, { rate: 4.2, lean: 0.12 + 0.08 * Math.max(0, sh), tilt: 0.04 * sh }); const m = hand(EXTRAS[0], 'l').add(hand(EXTRAS[0], 'r')).multiplyScalar(0.5); put(SHOVEL, m); SHOVEL.lookAt(hand(EXTRAS[0], 'r')); SHOVEL.rotateX(PI / 2); SHOVEL.updateMatrixWorld(true); return r; }; }
}

// ================================================================ [4] the road trip: stove, generator, snowmobile, a year's rent, a rock star
const T_THEN = TB(4) - 0.04, T_STOVE = wt(4, 'stove', 0.14), T_GEN = wt(4, 'generator', 0.27), T_SNA = wt(4, 'a', 0.38, 3) - 0.06, T_SNOW = wt(4, 'snowmobile', 0.41), T_YEAR = wt(4, "year's", 0.56), T_RENT = wt(4, 'rent', 0.66);
const T_ANDAN = wt(4, 'and', 0.72) - 0.06, T_AFTER = wt(4, 'afternoon', 0.78), T_ROCK = wt(4, 'rock', 0.89), T_STAR = wt(4, 'star', 0.94);
{ const RIG = { x0: 0, v: 15, t0: T_THEN }, LOAD = [['stove', T_STOVE], ['generator', T_GEN], ['snowmobile', T_SNOW], ['key', T_YEAR + 0.1], ['ticket', T_AFTER]];
  const rx = (t) => RU.rigX(t, { rig: RIG }), R_ = (t) => (x, y, z) => rw(rx(t) + x, y, z);   // rig-local -> world at time t
  chips.push([T_STOVE, T_GEN - 0.05, 'SWAP *3*'], [T_GEN, T_SNOW - 0.05, 'SWAP *4*'], [T_SNOW, T_YEAR + 0.05, 'SWAP *6*'], [T_YEAR + 0.1, T_AFTER - 0.05, 'SWAP *10*'], [T_AFTER, TB(5) - 0.08, 'SWAP *11*']);
  const DRV = RM.driver;
  const driver = (t, o = {}) => { const W = R_(t), P = W(DRV.x, DRV.y - 0.47, DRV.z), wh = W(RM.wheel.x - 0.08, RM.wheel.y + 0.06, RM.wheel.z), wave = o.wave || 0;
    pose(KYLE, P, PI / 2, 'sit', o.ex || [[-9, 'happy']], t, { seat: 0.47, edge: 0.2, tuck: true, k2cam: o.k2cam ?? 0.7, L: wh.clone().add(V(0, 0.02 * Math.sin(t * 3), -0.12)), R: wave > 0.05 ? W(DRV.x + 0.1, lerp(1.1, 1.85, wave) + 0.05 * Math.sin(t * 12), DRV.z - 0.3) : wh.clone().add(V(0, -0.02 * Math.sin(t * 3), 0.12)), tilt: 0.04 * Math.sin(t * 2.6) + (o.tilt || 0), dy: 0.012 * Math.sin(t * 9) });
    X.SEAT.set(KYLE, ROAD); };
  const roadAct = (fn) => (u, t) => { ROAD.userData.update(t, { rig: RIG, load: LOAD }); return fn(u, t); };
  // A4a: low behind the trailer; stove on 'stove', generator on 'generator'
  shot(T_THEN, 'road05', camT(T_THEN, (t) => { const W = R_(t), k = lin(T_THEN, T_SNA, t); return { p: W(3.5 - 0.4 * k, 2.1, -2.0 - 0.1 * k), l: W(-3.0, 1.0, 0.1), fov: 46 }; }, 'ms'), roadAct((u, t) => {
    const lookBack = ease(T_STOVE - 0.3, T_STOVE, t) * (1 - ease(T_GEN + 0.5, T_GEN + 0.9, t)); driver(t, { k2cam: 0.6 + 0.3 * lookBack, wave: bump(t, T_STOVE + 0.1, 0.6) + bump(t, T_GEN + 0.1, 0.6), ex: [[-9, 'happy'], [T_STOVE, 'laugh'], [T_GEN, 'surprised'], [T_GEN + 0.3, 'grin']] }); }), O({ place: 'road05', half: 9, xf: true, focusOn: KYLE, dofType: 'fs' }));
  fx(T_STOVE + 0.02, 'dust', () => rw(rx(T_STOVE) + RM.bed.x, RM.bed.y + 0.05, 0.4), 0.7);
  // A4b: low front three-quarter: snowmobile on 'snowmobile', the key post on "year's"
  shot(T_SNA, 'road05', camT(T_SNA, (t) => { const W = R_(t), k = lin(T_SNA, T_ANDAN, t); return { p: W(4.0 - 0.6 * k, 1.6, -3.8 - 0.2 * k), l: W(-2.2, 1.2, 0.0), fov: 46 }; }, 'ms'), roadAct((u, t) => {
    driver(t, { k2cam: 0.8, wave: bump(t, T_SNOW + 0.05, 0.6) + bump(t, T_RENT, 0.55), ex: [[-9, 'happy'], [T_SNOW, 'shock'], [T_SNOW + 0.3, 'laugh'], [T_YEAR + 0.1, 'grin'], [T_RENT, 'happy']] }); }), O({ place: 'road05', half: 9, focusOn: KYLE }));
  fx(T_SNOW + 0.02, 'impact', () => rw(rx(T_SNOW) + RM.bed.x, RM.bed.y + 0.3, 0.6), 0.9);
  // A4c: very low behind the trailer: the rocker strums, the ticket lands on 'afternoon', a power pose on 'rock star'
  shot(T_ANDAN, 'road05', camT(T_ANDAN, (t) => { const W = R_(t), k = lin(T_ANDAN, TB(5), t); return snap({ p: W(-5.7 + 0.3 * k, 0.9, -3.9 + 0.2 * k), l: W(-6.05, 1.55, 0.3), fov: 46 }, t, T_ROCK, 5); }, 'ms'), roadAct((u, t) => {
    const W = R_(t), P = W(-6.05, RM.bed.y, 0.3), st = Math.sin(t * 15), pw = ease(T_ROCK - 0.1, T_ROCK + 0.1, t) * (1 - ease(TB(5) - 0.3, TB(5), t)), bang = Math.max(0, Math.sin(t * 9)), RY_ = Math.atan2(1.05, -4) + 0.35, UP = V(0, 1, 0), lo = (v) => v.sub(P).applyAxisAngle(UP, RY_ + 0.4).add(P);
    pose(ROCKER, P, RY_, 'idle', [[-9, 'grin'], [T_AFTER, 'laugh'], [T_ROCK, 'shock'], [T_STAR, 'grin']], t, { L: lo(P.clone().add(V(-0.38 + 0.0 * pw, 1.22 + 0.55 * pw, 0.28))), R: lo(pw > 0.5 ? P.clone().add(V(0.36, 1.85 + 0.04 * st, 0.2)) : P.clone().add(V(0.05, 1.0 + 0.05 * st, 0.32))), nod: 0.14 * bang * (1 - pw), tilt: 0.05 * Math.sin(t * 4.5), dy: 0.02 * bang, lean: -0.06 * pw });
    X.SEAT.set(ROCKER, ROAD);
    const b = ROCKER.root.localToWorld(V(0.02, 1.02, 0.26)); put(GUITAR, b); GUITAR.quaternion.copy(ROCKER.root.quaternion); GUITAR.rotateZ(0.55 + 0.25 * pw); GUITAR.rotateY(0.15); GUITAR.updateMatrixWorld(true);
    driver(t, { k2cam: 0.5, ex: [[-9, 'happy'], [T_ROCK, 'laugh']], wave: bump(t, T_STAR, 0.5) }); }), O({ place: 'road05', half: 9, focusOn: ROCKER }));
  fx(T_STAR - 0.05, 'sparkle', () => ROCKER.head.getWorldPosition(V(0, 0, 0)).add(V(0.4, 0.3, 0.2)), 0.8);
}

// ================================================================ [5] the actor's den: snow globes; a part in a film; "I simply must have it!"
const T_ACTOR = wt(5, 'actor', 0.1), T_COLL = wt(5, 'collected', 0.17), T_GLOBES = wt(5, 'globes', 0.28), T_GAVE = wt(5, 'gave', 0.34) - 0.06, T_PART = wt(5, 'part', 0.41), T_FILM = wt(5, 'film', 0.47), T_JUST = wt(5, 'just', 0.53), T_GET = wt(5, 'get', 0.59), T_ONE = wt(5, 'one', 0.63);
const T_I = wt(5, 'I', 0.7) - 0.1, T_MUST = wt(5, 'must', 0.84), T_HAVE = wt(5, 'have', 0.9);
{ const a = TB(5) - 0.04, AP = dw(DM.actor.x, 0, DM.actor.z), tk = X.talk('actor');
  // A5a: truck along the globe shelves to the actor shaking his globe; he turns to us on 'actor', sweeps to the shelves on 'collected', holds it up on 'globes'
  shot(a, 'den05', camT(a, (t) => dolly(dw, t, a, T_GAVE, [-0.9, 1.5, 0.3], [-0.2, 1.48, 0.7], [-0.1, 1.4, -1.95], [0.25, 1.42, -1.8], 40, true)), (u, t) => {
    const sweep = ease(T_COLL - 0.1, T_COLL + 0.25, t) * (1 - ease(T_GLOBES - 0.3, T_GLOBES - 0.05, t)), upG = ease(T_GLOBES - 0.15, T_GLOBES + 0.15, t), shake = t < T_ACTOR ? Math.sin(t * 16) : 0;
    const G = upG > 0.02 ? AP.clone().add(V(0.12, lerp(1.15, 1.5, upG), lerp(0.3, 0.42, upG))) : AP.clone().add(V(0.05 + 0.04 * shake, 1.12 + 0.05 * Math.abs(shake), 0.3));
    pose(ACTOR, AP, t < T_ACTOR ? -0.9 : 0, 'idle', [[-9, 'kind'], [T_ACTOR, 'surprised'], [T_ACTOR + 0.25, 'happy'], [T_COLL, 'smug'], [T_GLOBES, 'grin']], t, { turn: t < T_ACTOR ? -0.6 : 0, R: G.clone().add(V(0.09, -0.06, 0)), L: sweep > 0.05 ? AP.clone().add(V(-0.3 - 0.35 * sweep, 1.15 + 0.4 * sweep, 0.2)) : G.clone().add(V(-0.09, -0.06, 0)), tilt: 0.06 * Math.sin(t * 2.4), dy: 0.01 * Math.sin(t * 3.5) });
    put(GLOBE, G.clone().add(V(0, -0.13, 0))); GLOBE.userData.set(t, t < T_ACTOR ? 1 : 0.5); }, O({ place: 'den05', half: 4, xf: true, focusOn: ACTOR }));
  // A5b: Kyle with his globe; the actor gives him the script on 'part'/'film', takes the globe on 'get'
  const KP5 = dw(0.72, 0, -1.0), AP5 = dw(-0.08, 0, -1.7), MID = dw(0.34, 1.12, -1.22);
  shot(T_GAVE, 'den05', camT(T_GAVE, (t) => arcC(dw, t, T_GAVE, T_I, [0.3, 1.3, -1.35], [0.55, 1.45, 1.7], -0.22, 0.1, { fov: 42 })), (u, t) => {
    const scrUp = ease(T_PART - 0.2, T_PART + 0.1, t), give = ease(T_FILM - 0.2, T_FILM, t) * (1 - ease(T_JUST, T_JUST + 0.2, t)), gotS = t > T_FILM, grab = ease(T_JUST, T_GET - 0.05, t), gotG = t > T_GET, hug = ease(T_GET + 0.05, T_ONE + 0.2, t);
    // the actor: script in his right hand, then both hands to the globe, then he hugs it
    const AR = give > 0.02 ? MID.clone().add(V(-0.05, 0.05, 0)) : grab > 0.02 && !gotG ? MID.clone().add(V(-0.06, -0.02, 0)) : gotG ? AP5.clone().add(V(0.1, lerp(1.15, 1.2, hug), 0.32)) : AP5.clone().add(V(0.25, lerp(1.0, 1.35, scrUp), 0.25));
    const AL = grab > 0.02 && !gotG ? MID.clone().add(V(-0.12, -0.06, 0.04)) : gotG ? AP5.clone().add(V(-0.1, lerp(1.15, 1.2, hug), 0.32)) : AP5.clone().add(V(-0.26, 1.0, 0.14));
    pose(ACTOR, AP5, 0.4, 'idle', [[-9, 'smug'], [T_PART, 'happy'], [T_JUST, 'scheme'], [T_GET, 'surprised'], [T_ONE, 'happy']], t, { R: AR, L: AL, tilt: 0.06 * Math.sin(t * 2.8) + 0.08 * hug, lean: 0.06 * grab * (1 - hug), dy: 0.012 * Math.sin(t * 3.3) });
    const KR = !gotG ? MID.clone().add(V(0.08, -0.04, 0)).lerp(KP5.clone().add(V(-0.12, 1.12, 0.3)), 1 - Math.max(grab, 0.25)) : KP5.clone().add(V(0.24, 1.0, 0.16)), KL = give > 0.02 ? MID.clone().add(V(0.06, 0.05, 0)) : gotS ? KP5.clone().add(V(-0.32, 1.02 + 0.04 * Math.sin(t * 5), 0.3)) : KP5.clone().add(V(-0.25, 0.98, 0.12));
    pose(KYLE, KP5, -0.45, 'idle', [[-9, 'happy'], [T_PART, 'surprised'], [T_FILM + 0.1, 'grin'], [T_GET, 'laugh']], t, { R: KR, L: KL, tilt: 0.05 * Math.sin(t * 3.1), dy: 0.01 * Math.sin(t * 4) });
    if (give > 0.3 || (grab > 0.3 && !gotG)) X.touch(KYLE, ACTOR);
    if (scrUp > 0.02) { const h = gotS ? hand(KYLE, 'l') : hand(ACTOR, 'r'); put(SCRIPT, h.clone().add(V(0, 0.12, 0.04)), null, Math.min(1, scrUp * 1.3)); faceCam(SCRIPT, gotS ? 0.15 * Math.sin(t * 5) : -0.1); }
    const gp = gotG ? hand(ACTOR, 'l').add(hand(ACTOR, 'r')).multiplyScalar(0.5).add(V(0, -0.11, 0.04)) : hand(KYLE, 'r').add(V(0, -0.1, 0.03)); put(GLOBE2, gp); GLOBE2.userData.set(t, gotG ? 0.9 : 0.3); }, O({ place: 'den05', half: 4, focusOn: ACTOR }));
  // A5c: close on the actor, hugging the globe: "I simply must have it!"
  shot(T_I, 'den05', camT(T_I, (t) => snap(arcC(dw, t, T_I, TB(6), [-0.2, 1.55, -1.55], [0.1, 1.62, -0.1], 0.18, 0.1, { fov: 40 }), t, T_MUST, 5)), (u, t) => {
    ACTOR.setTalk(tk); const P = dw(-0.2, 0, -1.55), back = ease(T_HAVE - 0.1, T_HAVE + 0.25, t), sq = bump(t, T_MUST - 0.05, 0.4);
    pose(ACTOR, P, 0.1, 'idle', [[-9, 'happy'], [T_I + 0.2, 'grin'], [T_MUST, 'surprised'], [T_HAVE, 'laugh'], [T_HAVE + 0.45, 'happy']], t, { L: P.clone().add(V(-0.11 - 0.02 * sq, 1.18 + 0.02 * Math.sin(t * 4), 0.33)), R: P.clone().add(V(0.11 + 0.02 * sq, 1.18 + 0.02 * Math.sin(t * 4 + 1), 0.33)), tilt: 0.1 * Math.sin(t * 2.2) + 0.08 * back, nod: -0.16 * back + 0.05 * sq, lean: -0.08 * back + 0.04 * sq, dy: 0.012 * Math.sin(t * 5) });
    const gp = hand(ACTOR, 'l').add(hand(ACTOR, 'r')).multiplyScalar(0.5).add(V(0, -0.11, 0.05)); put(GLOBE2, gp); GLOBE2.userData.set(t, 0.8); }, O({ place: 'den05', half: 3, focusOn: ACTOR }));
  fx(T_MUST + 0.05, 'sparkle', () => GLOBE2.getWorldPosition(V(0, 0, 0)).add(V(0.12, 0.25, 0.1)), 0.6);
}

// a stand-in for B's shots until shots_b.js lands: Kyle on the doorstep with the clip
const stub = (t0, t1) => shot(t0, 'stoop05', camT(t0, (t) => arcC(sw, t, t0, t1, [0.02, 1.5, -0.42], [0.5, 1.6, 2.2], 0.2, 0.08, { fov: 40 })), (u, t) => {
  pose(KYLE, KP, 0, 'idle', [[-9, 'happy'], [t0 + 2, 'grin'], [t0 + 5, 'smug']], t, { R: KP.clone().add(V(0.22, 1.36, 0.36)), tilt: 0.05 * Math.sin(t * 2), dy: 0.01 * Math.sin(t * 3) }); put(CLIP, hand(KYLE, 'r').add(V(0, 0.075, 0.03))); faceCam(CLIP, 0.25 + 0.1 * Math.sin(t * 3)); }, O({ place: 'stoop05', half: 3, xf: true, focusOn: KYLE }));
PA.helpers = { reset, W: Wof, sw, fw, rw, dw, dolly, arcC, camT, wt, O, pose, put, inv, lin, snap, E, hand, faceCam, popSwap, stub, walk, mixC };
PA.T = { T_HOUSE, T_CLIP1, T_ONLINE, T_PEN, T_KNOB, T_FACE, T_STOVE, T_GEN, T_SNOW, T_YEAR, T_AFTER, T_ROCK, T_PART, T_GET, T_I, T_MUST };
}
