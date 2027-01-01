// Ep 073 shots, beats 0-6 (0 to TB(7) = 32.74 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every
// event is keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act
// starts with reset() (talk, turn, rotations, prop scales, sock fill, set state), so frames do not depend on render order. Every hold has
// a camera move AND people or props moving. Sets, cast and props: prototypes/ricks-look/apollo1971.js (AP); the moon is agent B's
// (apollo1971b.js buildMoon, shared through X.P073.moon).
// [0] A0a FRAME 1 (moon): close on Shepard in his suit, visor up, holding a white sock upside down: the club head slides out and drops
//     into his glove by 0.45 s; he shows it to the lens on 'golf club'.  A0b ('all') he clicks the head onto the moon-tool handle on
//     'moon', then pulls a golf ball out of the sock in his hip pouch on 'hidden' and lets it fall (slow, low gravity) on 'sock'.
//     A0c ('This') low and wide: the ball lands by the tee, he addresses it one-handed, waggles; the lunar module and Earth behind.
//     A0d ('used') over the TV camera on its tripod: he waves to it on 'live TV'.
// [1] A1a (crossfade) the suit room's weigh table: the scale's needle sits on the packed kit; a technician lifts the pen off on 'every gram',
//     the needle drops, the EVERY GRAM COUNTS list ticks itself off.  A1b ('and') the moon-tool rack: a technician hangs the scoop on the
//     SCOOP hook on 'tool' and taps its label on 'job'.
// [2] (1971) A2a (crossfade) the launch complex at dawn: Shepard in his flight jacket walks down the road toward the lens, the white rocket
//     towering behind.  A2b ('Shepard') he stops and points up at it on 'command' (chip APOLLO 14).  A2c ('And', crossfade) his office:
//     he putts on the carpet strip; the ball drops in the cup on 'golf' and he punches the air.
// [3] A3a (crossfade) the director's office: Shepard mimes a golf swing at the desk on 'hit'; Gilruth looks up.  A3b ('Absolutely')
//     close on Gilruth: he slams the desk and shouts "Absolutely no way!" (mouth.json 'boss'), papers jump.
// [4] A4a ('So') Shepard, hand on heart on 'promised', slaps his own dollars on the desk on 'himself'.  A4b ('and') one finger up on 'only',
//     a little swing on 'swing', a flat hand chop on 'end'; Gilruth listens behind, arms folded.  A4c ('if') Gilruth sighs and waves him off.
// [5] A5a (crossfade) the pro shop: the pro slides a 6-iron head onto the moon-tool handle in the vice ('fixed'), it clicks on 'head',
//     he twists it tight.  A5b ('tool') insert: a second moon tool scoops a grey rock out of the sample tray on 'scooping'.
// [6] A6a (crossfade) the suit room: Shepard in his suit drops the club head into the sock on 'club head'.  A6b ('two') one ball on 'two',
//     one on 'balls', then he stuffs the sock in his hip pouch on 'socks' and pats it; a technician walks past behind, reading.
// Registered EARLY on X.P073 for shots_b.js: { AP (module), sets { OFFICE, SHOP, CREW, PAD }, names { office, shop, crew, pad },
//   cast { SUIT (Shepard in the suit), SHEP (Shepard on Earth), GIL, PRO, TECH [3], all }, helm (SUIT's helmet: AP.wearHelmet(SUIT, helm, up)),
//   props { CLUB, HEAD, HANDLE, SOCK, BALLS [2], OBALL, PUTTER, CASH, PEN, SCOOP, ROCK, SCREW },
//   helpers { reset, W, arcC, dolly, camT, wt, O, pose, put, orient, gripAt, lin, inv, snapIn }, T (word times), moon / moonName (B's) }
import * as AP from '../../prototypes/ricks-look/apollo1971.js';
import * as AB from '../../prototypes/ricks-look/apollo1971b.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P073 = X.P073 || {}); PA.AP = AP;
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38 }; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 38) => { const k = lin(ta, tb, t); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
const snapIn = (c, t, w, d = 5) => { c.fov = (c.fov ?? 40) - d * ease(w - 0.06, w + 0.1, t); return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0));

// ---------------------------------------------------------------- sets (registered first, so B can build on them)
const OFFICE = X.SETS.office71 || X.addSet('office71', await AP.office71(THREE, X.A));
const SHOP = X.SETS.shop71 || X.addSet('shop71', await AP.shop71(THREE, X.A));
const CREW = X.SETS.crew71 || X.addSet('crew71', await AP.crew71(THREE, X.A));
const PAD = X.SETS.pad71 || X.addSet('pad71', await AP.pad71(THREE, X.A));
const MOON = await AB.buildMoon(X), MOONN = PA.moonName;
const Wof = (G) => (x, y, z) => wp(G, V(x, y, z));
const ow = Wof(OFFICE), sw = Wof(SHOP), cw = Wof(CREW), pw = Wof(PAD), mw = Wof(MOON);
const OM = OFFICE.userData.marks, SM = SHOP.userData.marks, CM = CREW.userData.marks, PM = PAD.userData.marks, MM = MOON.userData.marks;
PA.sets = { OFFICE, SHOP, CREW, PAD }; PA.names = { office: 'office71', shop: 'shop71', crew: 'crew71', pad: 'pad71' };

// ---------------------------------------------------------------- cast
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; return c; };
const SUIT = mk(AP.SUIT_SPEC, 'shepardSuit'), SHEP = mk(AP.SHEPARD_SPEC, 'shepard'), GIL = mk(AP.GILRUTH_SPEC, 'gilruth'), PRO = mk(AP.PRO_SPEC, 'pro');
const TECH = [0, 1, 2].map(i => mk(AP.techSpec(i), 'tech' + i));
AP.dressSuit(THREE, SUIT, { commander: true });
const HELM = X.addProp(AP.spaceHelmet(THREE, { commander: true }));
const ALL = [SUIT, SHEP, GIL, PRO, ...TECH];
PA.cast = { SUIT, SHEP, GIL, PRO, TECH, all: ALL }; PA.helm = HELM;

// ---------------------------------------------------------------- props
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const CLUB = P_(AP.club(THREE)), HEAD = X.addProp(AP.clubHead(THREE)), HANDLE = P_(AP.scoopHandle(THREE)), SOCK = X.addProp(AP.sock(THREE)), BALLS = [0, 1].map(() => X.addProp(AP.golfBall(THREE)));
const OBALL = P_(AP.golfBall(THREE)), PUTTER = P_(AP.putter(THREE)), CASH = P_(AP.cash(THREE)), PEN = P_(AP.pen(THREE)), SCOOP = P_(AP.scoopTool(THREE)), ROCK = P_(AP.rock(THREE, 4));
const SCREW = P_((() => { const g = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.1, 10), X.std('#c8261c', { roughness: 0.5 })), s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), X.std('#dfe3ea', { roughness: 0.2, metalness: 0.9 })); h.position.y = 0.05; s.position.y = -0.06; g.add(h, s); return g; })());
const MYPROPS = [CLUB, HEAD, HANDLE, SOCK, ...BALLS, OBALL, PUTTER, CASH, PEN, SCOOP, ROCK, SCREW];
[CLUB, HEAD, HANDLE, PUTTER, PEN, SCOOP, SCREW].forEach(p => (p.userData.studioCls = 'metal')); SOCK.userData.studioCls = 'cloth'; HELM.userData.studioCls = 'paint';
PA.props = { CLUB, HEAD, HANDLE, SOCK, BALLS, OBALL, PUTTER, CASH, PEN, SCOOP, ROCK, SCREW };
// window.QA.inside: the club head and the balls while they are down in the sock, the sock while it is in the hip pouch (state set by the acts)
const IN = { head: false, balls: [false, false], sock: false };
X.INSIDE = X.INSIDE || []; X.INSIDE.push(() => (IN.head && HEAD.visible && SOCK.visible ? { item: HEAD, container: SOCK } : null));
BALLS.forEach((b, i) => X.INSIDE.push(() => (IN.balls[i] && b.visible && SOCK.visible ? { item: b, container: SOCK } : null)));
X.INSIDE.push(() => (IN.sock && SOCK.visible && SUIT.root.visible ? { item: SOCK, container: SUIT.suit.pouch } : null));

// every act starts from a clean cast: no talk, no leftover rotations, props at rest
const reset = () => { for (const c of ALL) { c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0, 'XYZ'); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(1); }
  CLUB.userData.head(1); SOCK.userData.set({ fill: 0, sway: 0 }); IN.head = false; IN.balls[0] = IN.balls[1] = false; IN.sock = false; SOCK.scale.set(1, 1, 1); };
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
// orient a prop: its local -y along `down` (a shaft from the grip toward the head), local +z as close to `face` as possible
const M4 = new THREE.Matrix4();
const orient = (p, down, face = V(0, 0, 1)) => { const y = down.clone().normalize().negate(), z = face.clone().addScaledVector(y, -face.dot(y)); if (z.lengthSq() < 1e-6) z.set(1, 0, 0).addScaledVector(y, -y.x); z.normalize(); const x = y.clone().cross(z); M4.makeBasis(x, y, z); p.quaternion.setFromRotationMatrix(M4); return p; };
// put a prop's local point `loc` on the world point `w` (after orient)
const gripAt = (p, w, loc) => { p.visible = true; p.scale.setScalar(1); p.position.copy(w).sub(loc.clone().applyQuaternion(p.quaternion)); p.updateMatrixWorld(true); return p; };
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = AP.inv(c, o.L); if (o.R) q.hr = AP.inv(c, o.R); c.pose(ps, t, q); adj(); } return c; };
// alive(): a bigger whole-body 'something is happening' layer (head bob, sway, bounce) for holds the motion QA flagged as quiet; g gates it on/off
const alive = (t, ph, g = 1) => ({ tilt: 0.11 * g * Math.sin(t * 4.6 + ph), roll: 0.05 * g * Math.sin(t * 3.3 + ph), dy: 0.03 * g * Math.abs(Math.sin(t * 4.2 + ph)), nod: 0.06 * g * Math.sin(t * 5.3 + ph * 2) });
const busy = (t, ph) => ({ tilt: 0.05 * Math.sin(t * 2.3 + ph), dy: 0.008 * Math.sin(t * 4.1 + ph) });

// ================================================================ [0] the hook, on the moon
const T_ALL = wt(0, 'all', 0.2), T_MOON0 = wt(0, 'moon', 0.32), T_HID = wt(0, 'hidden', 0.39), T_SOCK = wt(0, 'sock', 0.47), T_THIS = wt(0, 'This', 0.57), T_USED = wt(0, 'used', 0.8) - 0.12, T_LIVE = wt(0, 'live', 0.87), T_GOLF0 = wt(0, 'golf', 0.12);
const G_M = 1.62, TEE = mw(MM.tee.x, MM.tee.y, MM.tee.z), BALL0 = mw(MM.ball.x, AP.golfBall(THREE).userData.r, MM.ball.z);
// the dropped ball: let go at T_SOCK - 0.02 from the right glove, falls under moon gravity, a small bounce, rests on the ball mark
const RELEASE = T_SOCK + 0.02, DROP_H = 0.98;
const ballDrop = (t, from) => { const u = t - RELEASE; if (u < 0) return null; const tf = Math.sqrt(2 * (DROP_H - 0.027) / G_M); const B = BALL0.clone();
  if (u < tf) { const k = u / tf; return V(lerp(from.x, B.x, k), Math.max(B.y, from.y - 0.5 * G_M * u * u), lerp(from.z, B.z, k)); }
  const ub = u - tf, vb = 0.32 * G_M * tf, hb = Math.max(0, vb * ub - 0.5 * G_M * ub * ub); return B.clone().setY(B.y + hb); };
const T_LAND = RELEASE + Math.sqrt(2 * (DROP_H - 0.027) / G_M);
const MO = (o) => O({ place: MOONN, noClouds: true, half: 9, ...o });
{ // A0a: close; the sock upside down in his left glove, the head slides out and drops into his right glove by 0.45 s, shown to the lens
  const SP = TEE, cuff = (t) => mw(-0.32 + 0.01 * Math.sin(t * 9) + 0.04 * ease(0.55, 1.0, t), 1.34 + 0.012 * Math.sin(t * 13) - 0.08 * ease(0.55, 1.0, t), 0.3), catchP = (t) => mw(lerp(-0.27, -0.12, ease(0.5, 0.95, t)), 1.04 + 0.14 * ease(0.5, 0.95, t), 0.4 + 0.12 * ease(0.5, 0.95, t));
  shot(0, 'moon', camT(0, (t) => dolly(mw, t, 0, T_ALL, [0.12, 1.5, 2.45], [0.1, 1.48, 2.2], [-0.12, 1.42, 0.1], [-0.11, 1.42, 0.1], 40)), (u, t) => {
    const shake = (1 - ease(0.3, 0.5, t)) * Math.sin(t * 34) * 0.02, C = cuff(t).add(V(shake, 0, 0)), drop = ease(0.0, 0.42, t);
    pose(SUIT, SP, 0, 'idle', [[-9, 'focus'], [0.42, 'grin'], [T_GOLF0, 'laugh']], t, { L: C.clone().add(V(0, 0.03, 0)), R: catchP(t), tilt: 0.04 * Math.sin(t * 3), nod: -0.04 });
    AP.wearHelmet(SUIT, HELM, 1);
    orient(SOCK, V(0, 1, 0), V(0, 0, 1)); gripAt(SOCK, C, V(0, 0, 0)); SOCK.userData.set({ fill: 0.15 * (1 - drop), sway: shake * 4 });
    const cp = catchP(t), hc = drop < 1 ? C.clone().add(V(0.0, -0.07, 0.01)).lerp(cp.clone().add(V(0.0, 0.07, 0.03)), drop * drop) : hand(SUIT, 'r').add(V(0.0, 0.07, 0.03));
    // falling: toe down out of the sock, turning flat into the glove; then held up, face to the lens
    orient(HEAD, V(0, -1, 0), V(0, 0, 1)); HEAD.rotateZ(lerp(0.9, 0, ease(0.0, 0.45, t)) + 0.2 * ease(0.5, 0.9, t) + 0.05 * Math.sin(t * 7)); gripAt(HEAD, hc, V(0, 0, 0)); }, MO({ focusOn: SUIT, dofType: 'ms' }));
  // A0b: the head clicks onto the handle on 'moon'; a ball out of the sock in his hip pouch on 'hidden', let go on 'sock'
  const clickT = T_MOON0 + 0.06;
  shot(T_ALL, 'moon', camT(T_ALL, (t) => arcC(mw, t, T_ALL, T_THIS, [0.0, 1.12, 0.1], [1.3, 1.15, 3.6], 0.18, 0.08, { fov: 40 })), (u, t) => {
    const lift = ease(T_ALL, clickT - 0.15, t), gone = t > clickT;
    const LH = mw(-0.2, 1.12 + 0.06 * lift, 0.32), shaftDown = V(0.12, -1, 0.18);
    // ball: out of the pouch into the right glove on 'hidden', held up, let go on 'sock'
    const pullK = ease(T_HID - 0.05, T_HID + 0.3, t), RH0 = gone ? mw(0.22 - 0.05 * pullK, lerp(1.05, 0.98, pullK) + 0.02 * Math.sin(t * 6), 0.34 + 0.08 * pullK) : LH.clone().add(V(0.12, -0.55 + 0.42 * lift, 0.06));
    pose(SUIT, TEE, 0, 'idle', [[-9, 'grin'], [clickT, 'happy'], [T_HID, 'scheme'], [T_SOCK, 'grin']], t, { L: LH, R: RH0, tilt: 0.05 * Math.sin(t * 2.6), nod: -0.03 });
    AP.wearHelmet(SUIT, HELM, 1);
    orient(CLUB, shaftDown, V(0, 0, 1)); gripAt(CLUB, hand(SUIT, 'l').add(V(0, 0.02, 0.02)), CLUB.userData.grip); CLUB.userData.head(gone ? 1 : 0);
    if (!gone) { const sock = CLUB.localToWorld(CLUB.userData.socket.clone()); const hp = hand(SUIT, 'r').add(V(0, 0.04, 0.02)), k = ease(clickT - 0.3, clickT, t); orient(HEAD, shaftDown, V(0, 0, 1)); HEAD.rotateZ(-PI / 2 + 0.2); gripAt(HEAD, hp.clone().lerp(sock.add(V(0.03, -0.04, 0)), k), V(0, 0, 0)); }
    // the sock rides in the hip pouch, cuff up
    const pm = SUIT.suit.pouchMouth(); orient(SOCK, SUIT.suit.pouchAt(1).sub(pm), V(0, 0, 1)); gripAt(SOCK, pm.clone().add(V(0, 0.2, 0)), V(0, 0, 0)); SOCK.userData.set({ fill: 0.25 }); IN.sock = true; X.SEAT.set(SUIT, [SOCK, BALLS[1]]);
    const inS = (k) => SOCK.localToWorld(SOCK.userData.inner(k)), b = BALLS[0];
    if (t < T_HID) { put(b, inS(0.3)); IN.balls[0] = true; put(BALLS[1], inS(0.45)); IN.balls[1] = true; }
    else { const held = hand(SUIT, 'r').add(V(0, -0.03, 0.03)); const outK = ease(T_HID, T_HID + 0.28, t); if (t < RELEASE) put(b, inS(0.3).lerp(held, outK)); else put(b, ballDrop(t, held)); put(BALLS[1], inS(0.45)); IN.balls[1] = true; } }, MO({ focusOn: SUIT }));
  fx(clickT + 0.01, 'sparkle', () => CLUB.localToWorld(CLUB.userData.socket.clone()), 0.6);
  // A0c: low and wide; the ball lands, he addresses it one-handed and waggles. Lunar module and Earth behind
  const relP = mw(0.17, DROP_H, 0.42);
  shot(T_THIS, 'moon', camT(T_THIS, (t) => dolly(mw, t, T_THIS, T_USED, [1.6, 0.55, 3.9], [1.3, 0.55, 3.55], [-0.2, 1.05, -0.4], [-0.15, 1.02, -0.3], 42), 'ws'), (u, t) => {
    const land = lin(T_LAND, T_LAND + 0.25, t), wag = Math.sin((t - T_THIS) * 7) * 0.12 * ease(T_LAND, T_LAND + 0.3, t), al = alive(t, 0.4, 1);
    put(BALLS[0], ballDrop(t, relP) || relP);
    const tgt = BALL0.clone().add(V(-0.07 + wag, 0.0, -0.02)), hx = 0.24, hz = 0.24, d = Math.hypot(tgt.x - hx, tgt.z - hz), hy = 0.04 + Math.sqrt(Math.max(0.05, 0.8 * 0.8 - d * d));
    const RHt = mw(hx + wag * 0.4, hy * lerp(1.12, 1, land), hz);
    const hop = 0.12 * Math.sin(Math.PI * clamp((t - T_THIS) / (T_LAND - T_THIS)));   // one slow low-gravity bunny hop while the ball comes down
    pose(SUIT, TEE.clone().add(V(0, hop, 0)), 0.25, 'idle', [[-9, 'grin'], [T_LAND, 'focus'], [T_LAND + 0.6, 'scheme']], t, { R: RHt.clone().add(V(0, hop, 0)), hl: [-0.3 + 0.08 * Math.sin(t * 6), 1.0 + 0.12 * Math.abs(Math.sin(t * 3.5)), 0.1], lean: 0.12 * land, tilt: al.tilt, roll: al.roll + 0.1 * wag, nod: al.nod, turn: 0.25 * Math.sin((t - T_THIS) * 3.5), dy: -0.03 * land + 0.05 * Math.abs(Math.sin((t - T_THIS) * 4.4)) });
    AP.wearHelmet(SUIT, HELM, 1);
    const hp = hand(SUIT, 'r'); orient(CLUB, tgt.clone().sub(hp), V(1, 0, 0.3)); gripAt(CLUB, hp.add(V(0, 0.02, 0.02)), CLUB.userData.grip);
    const pm = SUIT.suit.pouchMouth(); orient(SOCK, SUIT.suit.pouchAt(1).sub(pm), V(0, 0, 1)); gripAt(SOCK, pm.clone().add(V(0, 0.2, 0)), V(0, 0, 0)); SOCK.userData.set({ fill: 0.15 }); IN.sock = true; X.SEAT.set(SUIT, [SOCK, BALLS[1]]);
    put(BALLS[1], SOCK.localToWorld(SOCK.userData.inner(0.45))); IN.balls[1] = true; }, MO({ focusOn: SUIT, dofType: 'ws' }));
  if (MOON.userData.puffs) MOON.userData.puffs.push({ t0: T_LAND, at: [MM.ball.x, 0.01, MM.ball.z], n: 40, v: 0.5, up: 0.4, seed: 3, size: 0.7 });
  if (MOON.userData.puffs) MOON.userData.puffs.push({ t0: T_LAND, at: [MM.tee.x, 0.01, MM.tee.z], n: 50, v: 0.6, up: 0.35, seed: 5, size: 0.8 });   // his boots landing from the hop
  // A0d: over the TV camera on its tripod; he waves to it on 'live TV'
  const tv = mw(MM.tv.x, 0, MM.tv.z), dir = V(MM.tv.x - MM.tee.x, 0, MM.tv.z - MM.tee.z).normalize(), side = V(dir.z, 0, -dir.x);
  const cP = (k) => V(MM.tv.x, 0, MM.tv.z).addScaledVector(dir, lerp(1.7, 1.5, k)).addScaledVector(side, lerp(0.22, 0.2, k));
  shot(T_USED, 'moon', camT(T_USED, (t) => { const k = lin(T_USED, TB(1), t), p = cP(k); return { p: mw(p.x, 1.5 - 0.02 * k, p.z), l: mw(MM.tee.x + 0.05, 0.95, MM.tee.z + 0.05), fov: 40 }; }), (u, t) => {
    const wave = ease(T_USED + 0.02, T_USED + 0.22, t), wg = Math.sin((t - T_USED) * 11) * 0.16 * wave, al = alive(t, 1.3, 1);
    put(BALLS[0], BALL0);
    const tgt = BALL0.clone().add(V(-0.07, 0, -0.02)), hy = 0.04 + Math.sqrt(0.8 * 0.8 - 0.31 * 0.31);
    pose(SUIT, TEE, 0.25, 'idle', [[-9, 'scheme'], [T_LIVE - 0.05, 'laugh']], t, { R: mw(0.24, hy, 0.24), L: wave > 0.02 ? mw(-0.5 + wg, lerp(1.0, 1.82, wave), 0.25) : null, hl: wave > 0.02 ? undefined : [-0.3, 1.0, 0.1], lean: 0.1, tilt: al.tilt, roll: al.roll, nod: al.nod, dy: 0.06 * Math.abs(Math.sin((t - T_USED) * 4.6)), turn: 0.35 + 0.15 * Math.sin((t - T_USED) * 3) });
    AP.wearHelmet(SUIT, HELM, 1);
    const hp = hand(SUIT, 'r'); orient(CLUB, tgt.clone().sub(hp), V(1, 0, 0.3)); gripAt(CLUB, hp.add(V(0, 0.02, 0.02)), CLUB.userData.grip);
    const pm = SUIT.suit.pouchMouth(); orient(SOCK, SUIT.suit.pouchAt(1).sub(pm), V(0, 0, 1)); gripAt(SOCK, pm.clone().add(V(0, 0.2, 0)), V(0, 0, 0)); SOCK.userData.set({ fill: 0.15 }); IN.sock = true; X.SEAT.set(SUIT, [SOCK, BALLS[1]]);
    put(BALLS[1], SOCK.localToWorld(SOCK.userData.inner(0.45))); IN.balls[1] = true; void tv; }, MO({ focusOn: SUIT }));
}

// ================================================================ [1] every gram counts; every tool has a job
{ const a = TB(1) - 0.04, gram = wt(1, 'gram', 0.3), b = wt(1, 'and', 0.57) - 0.04, tool = wt(1, 'tool', 0.65), job = wt(1, 'job', 0.9), ST = CM.scaleTable, TR = CM.trayTop;
  const CW = (o) => O({ place: 'crew71', half: 4, ...o });
  // A1a: the weigh table; the pen comes off on 'every gram', the needle falls back, the list ticks itself
  const penOn = cw(TR.x + 0.09, TR.y + 0.012, TR.z + 0.1), lift = (t) => ease(gram - 0.32, gram + 0.05, t);
  shot(a, 'crew71', camT(a, (t) => dolly(cw, t, a, b, [ST.x + 0.75, 1.4, ST.z + 2.9], [ST.x + 0.65, 1.37, ST.z + 2.6], [ST.x + 0.1, 1.2, ST.z - 0.35], [ST.x + 0.1, 1.18, ST.z - 0.35], 40)), (u, t) => {
    const k = lift(t), up = penOn.clone().add(V(0.05 * k + 0.12 * k * Math.sin((t - gram) * 8), 0.5 * k + 0.06 * k * Math.sin((t - gram) * 5), 0.12 * k));
    pose(TECH[0], cw(CM.weigher.x, 0, CM.weigher.z), 0, 'idle', [[-9, 'focus'], [gram, 'stern'], [gram + 0.5, 'smug']], t, { R: k > 0.02 ? up.clone().add(V(0.0, 0.05, 0.02)) : penOn.clone().add(V(0.02, 0.06, 0.02)).lerp(penOn.clone().add(V(0.02, 0.06, 0.02)), 1), L: cw(ST.x + 0.25, ST.y + 0.06, ST.z + 0.12), lean: 0.1 * (1 - k) + 0.02, ...(t < gram - 0.2 ? busy(t, 1) : alive(t, 1, 1.2)), turn: 0.35 * Math.sin((t - gram) * 9) * ease(gram - 0.1, gram + 0.1, t) * (1 - ease(gram + 0.9, gram + 1.1, t)) });
    if (k < 0.02) { put(PEN, penOn, [0, 0.4, 0]); } else { put(PEN, hand(TECH[0], 'r').add(V(0, 0.01, 0.03)), [0, 0.3 + 0.4 * Math.sin(t * 8) * k, 0.3]); }
    pose(TECH[1], cw(ST.x - 1.15, 0, ST.z + 0.35), 0.5, 'idle', [[-9, 'kind'], [gram + 0.2, 'focus']], t, { R: cw(ST.x - 0.95, 1.25, ST.z + 0.65), L: cw(ST.x - 1.1, 1.2, ST.z + 0.7), nod: 0.12, ...busy(t, 2) }); }, CW({ xf: true, focusOn: TECH[0], kg: (t) => lerp(3.62, 3.4, ease(gram - 0.25, gram + 0.15, t)) + 0.04 * Math.exp(-Math.max(0, t - gram - 0.15) * 6) * Math.sin((t - gram) * 30), ticks: (t) => clamp((t - a - 0.2) / 0.33, 0, 6) }));
  // A1b: the moon-tool rack; the scoop goes on its hook on 'tool', a tap on the label on 'job'
  const HK = CM.hook, RP = cw(CM.racker.x - 0.35, 0, CM.racker.z - 0.15);
  shot(b, 'crew71', camT(b, (t) => dolly(cw, t, b, TB(2), [CM.rack.x - 1.15, 1.5, CM.rack.z + 3.9], [CM.rack.x - 1.2, 1.48, CM.rack.z + 3.6], [CM.rack.x - 0.85, 1.3, CM.rack.z + 0.1], [CM.rack.x - 0.88, 1.28, CM.rack.z + 0.1], 42)), (u, t) => {
    const hang = ease(tool - 0.2, tool + 0.12, t), tap = Math.max(0, 1 - Math.abs(t - job) / 0.1), lbl = cw(HK.x, CM.rack.y - 0.55, HK.z + 0.04);
    const hookW = cw(HK.x, HK.y, HK.z), from = cw(HK.x - 0.3, HK.y - 0.35, HK.z + 0.45), gp = from.clone().lerp(hookW.clone().add(V(0, -0.02, 0.0)), hang);
    const wIn = clamp((t - b) / (tool - 0.2 - b));   // he walks in from the left carrying the scoop, then hangs it
    pose(TECH[2], RP, 1.2, 'idle', [[-9, 'focus'], [tool + 0.1, 'kind'], [job, 'smug']], t, { R: hang < 0.999 || t < tool + 0.35 ? gp.clone().add(V(0, 0.0, 0.04)) : lbl.clone().add(V(0.02, 0.05 * (1 - tap), 0.08 - 0.05 * tap)), L: cw(RP.x - 0.1 + 0.25, 1.0, RP.z + 0.25), lean: 0.06, ...(t > tool + 0.2 && t < 9.98 ? alive(t, 3, 1.2) : busy(t, 3)), turn: t > tool + 0.2 && t < 9.98 ? 0.25 * Math.sin(t * 3.8) : 0 });
    if (wIn < 1) { const hrB = AP.inv(TECH[2], gp.clone().add(V(0, 0.0, 0.04))); X.walkTo(TECH[2], RP.clone().add(V(-0.75, 0, 0.15)), RP, wIn, 0, 1, PI / 2, 'idle', [[-9, 'focus']], t, { hr: hrB }); gp.copy(hand(TECH[2], 'r').add(V(0, 0, -0.04))); }
    orient(SCOOP, V(0.0, -1, 0.06 * (1 - hang)), V(0, 0, 1)); gripAt(SCOOP, gp, V(0, -0.02, 0)); }, CW({ focusOn: TECH[2] }));
  fx(tool + 0.03, 'sparkle', () => cw(HK.x, HK.y, HK.z + 0.05), 0.5);
}

// ================================================================ [2] 1971: Shepard, the rocket, his putting
const T_SHEP = wt(2, 'Shepard', 0.27) - 0.04, T_COMMAND = wt(2, 'command', 0.45), T_APOLLO = wt(2, 'Apollo', 0.52), T_AND2 = wt(2, 'And', 0.75) - 0.04, T_GOLF2 = wt(2, 'golf', 0.93);
{ const prev = X.chipFn; X.chipFn = (t) => { if (t >= T_APOLLO - 0.05 && t < T_APOLLO + 1.5) return ['APOLLO *14*', clamp((t - T_APOLLO + 0.05) / 0.15) * clamp((T_APOLLO + 1.5 - t) / 0.2)]; return prev ? prev(t) : null; }; }
{ const a = TB(2) - 0.04, A_ = pw(PM.walkA.x, 0, PM.walkA.z), B_ = pw(PM.walkB.x, 0, PM.walkB.z);
  const PO = (o) => O({ place: 'pad71', half: 8, ...o });
  // A2a: wide, low; he walks down the road toward the lens, the rocket behind
  shot(a, 'pad71', camT(a, (t) => dolly(pw, t, a, T_SHEP, [-0.05, 0.8, 1.3], [0.0, 0.82, 0.9], [0.45, 7.5, -40], [0.5, 7.2, -40], 46), 'ws'), (u, t) => {
    const k = lin(a, T_SHEP + 1.0, t); X.walkTo(SHEP, A_, B_, k, 0, 1, 0, 'idle', [[-9, 'happy']], t, {}); }, PO({ xf: true, focusOn: SHEP, dofType: 'ws' }));
  // A2b: he stops and points up at the rocket on 'command'
  shot(T_SHEP, 'pad71', camT(T_SHEP, (t) => dolly(pw, t, T_SHEP, T_AND2, [1.6, 1.25, 1.2], [1.35, 1.22, 0.9], [0.3, 2.1, -5], [0.3, 2.3, -5], 42)), (u, t) => {
    const k = lin(a, T_SHEP + 1.0, t), pt = ease(T_COMMAND - 0.2, T_COMMAND + 0.05, t), g2 = t >= 12.05 ? ease(12.05, 12.3, t) : 0, al = alive(t, 2, g2);
    if (k < 1) X.walkTo(SHEP, A_, B_, k, 0, 1, 0, 'idle', [[-9, 'happy']], t, {});
    else pose(SHEP, B_, -0.3, pt > 0.5 ? 'pointup' : 'idle', [[-9, 'happy'], [T_COMMAND, 'grin'], [T_APOLLO + 0.3, 'laugh']], t, { turn: lerp(0, -0.5, pt) + 0.15 * g2 * Math.sin(t * 3.4), tilt: 0.04 * Math.sin(t * 3) + al.tilt, roll: al.roll, nod: -0.08 * pt + al.nod, dy: 0.01 * Math.sin(t * 5) + 0.05 * g2 * Math.abs(Math.sin(t * 5.5)) });
    if (g2 > 0) { const wk = clamp((t - 12.05) / 2.2); X.walkTo(TECH[0], pw(-2.6, 0, -4.4), pw(1.9, 0, -3.6), wk, 0, 1, PI / 2, 'idle', [[-9, 'focus']], t, {}); } }, PO({ focusOn: SHEP }));
  // A2c: his office putting strip: the ball drops in the cup on 'golf', he punches the air
  const CUP = OM.cup, BF = V(CUP.x - 1.35, OM.puttFrom.y, CUP.z), hitT = T_AND2 + 0.42, inT = T_GOLF2 - 0.02, SP = ow(BF.x - 0.06, 0, BF.z - 0.48);
  const ballX = (t) => t < hitT ? BF.x : lerp(BF.x, CUP.x, 1 - Math.pow(1 - clamp((t - hitT) / (inT - hitT)), 1.6));
  shot(T_AND2, 'office71', camT(T_AND2, (t) => dolly(ow, t, T_AND2, TB(3), [CUP.x + 1.5, 0.95, CUP.z + 1.45], [CUP.x + 1.35, 0.92, CUP.z + 1.3], [BF.x - 0.1, 0.9, BF.z - 0.4], [BF.x, 0.88, BF.z - 0.4], 46)), (u, t) => {
    const back = ease(T_AND2, hitT - 0.12, t) * (1 - ease(hitT - 0.12, hitT, t)), thru = ease(hitT - 0.12, hitT + 0.15, t), cheer = ease(inT - 0.05, inT + 0.1, t);
    const sx = -0.2 * back + 0.24 * thru, HP = ow(BF.x - 0.02 + sx * 0.7, 0.92, BF.z - 0.2);
    if (cheer < 0.5) pose(SHEP, SP, 0, 'idle', [[-9, 'focus']], t, { R: HP, L: HP.clone().add(V(-0.04, 0.06, 0)), lean: 0.22, nod: 0.18 + 0.06 * Math.sin(t * 7), tilt: 0.1 * Math.sin(t * 5), roll: 0.08 * (thru - back), dy: 0.03 * Math.abs(Math.sin(t * 6)) });
    else pose(SHEP, SP, 0, 'cheer', [[-9, 'focus'], [inT, 'laugh']], t, { hl: [-0.24, 0.98, 0.1], hr: [0.42, 1.86 + 0.06 * Math.sin(t * 16), 0.18], dy: 0.04 * Math.abs(Math.sin(t * 8)) });
    if (cheer < 0.5) { const hp = hand(SHEP, 'r'), head = ow(BF.x - 0.06 + sx, 0.012, BF.z); orient(PUTTER, head.clone().sub(hp), V(1, 0, 0)); gripAt(PUTTER, hp.clone().add(V(0, 0.02, 0)), PUTTER.userData.grip); }
    else { const hp = hand(SHEP, 'l'); orient(PUTTER, V(0.1, -1, 0.2), V(1, 0, 0)); gripAt(PUTTER, hp.clone().add(V(0, 0.02, 0)), PUTTER.userData.grip); }
    const bx = ballX(t), drop = ease(inT - 0.04, inT + 0.04, t); put(OBALL, ow(bx, BF.y - 0.06 * drop, BF.z), [0, 0, -(bx - BF.x) / 0.027]); OBALL.visible = drop < 0.95; }, O({ place: 'office71', half: 3.5, xf: true, focusOn: SHEP }));
  fx(inT + 0.02, 'sparkle', () => ow(CUP.x, 0.12, CUP.z), 0.6);
}

// ================================================================ [3] the ask: "Absolutely no way!"
const T_ABS = wt(3, 'Absolutely', 0.62) - 0.1, T_HIT = wt(3, 'hit', 0.29), T_MOON3 = wt(3, 'moon', 0.5), T_WAY = wt(3, 'way', 0.9);
const DK = OM.desk, BOSS = ow(OM.boss.x, 0, OM.boss.z), VIS = ow(OM.visitor.x, 0, OM.visitor.z), OF = (o) => O({ place: 'office71', half: 4, ...o, blinds: 0.6 });
{ const a = TB(3) - 0.04;
  // A3a: three-quarter on the desk: Shepard mimes a swing on 'hit'; Gilruth looks up from his papers on 'moon'
  shot(a, 'office71', camT(a, (t) => dolly(ow, t, a, T_ABS, [DK.x + 2.7, 1.5, DK.z + 3.1], [DK.x + 2.35, 1.48, DK.z + 2.8], [DK.x + 0.1, 1.28, DK.z + 0.25], [DK.x + 0.1, 1.27, DK.z + 0.25], 40)), (u, t) => {
    const sw = ease(T_HIT - 0.35, T_HIT, t), ph = (t - T_HIT) * 5.5, arc = t < T_HIT - 0.35 ? -1.1 : t < T_HIT ? lerp(-1.1, -1.4, sw) : Math.max(-1.4, -1.4 + 3.2 * clamp(ph / PI)) - 0.25 * Math.sin(Math.max(0, ph - PI));
    const hx = Math.sin(arc) * 0.42, hy = 1.28 - Math.cos(arc) * 0.42;
    pose(SHEP, VIS, 2.1, 'idle', [[-9, 'kind'], [T_HIT - 0.1, 'grin'], [T_MOON3, 'scheme']], t, { hr: [hx, hy, 0.4], hl: [hx - 0.05, hy + 0.07, 0.4], body: 0, roll: 0.06 * Math.sin(arc), tilt: 0.05 * Math.sin(t * 3), turn: -0.2 });
    const look = ease(T_MOON3 - 0.1, T_MOON3 + 0.2, t);
    pose(GIL, BOSS, 0, 'idle', [[-9, 'bored'], [T_HIT, 'sceptical'], [T_MOON3, 'shock']], t, { L: ow(DK.x - 0.25, DK.y + 0.06 + 0.25 * look, DK.z + 0.1), R: ow(DK.x + 0.15, DK.y + 0.05, DK.z + 0.05 + 0.05 * Math.sin(t * 7) * (1 - look)), nod: 0.2 * (1 - look), lean: 0.15 * (1 - look) });
    put(CASH, ow(9, -9, 9)); CASH.visible = false; }, OF({ xf: true, focusOn: SHEP }));
  // A3b: close on Gilruth: the fist comes down on the desk on 'Absolutely'; he shouts the line to the lens
  const slamT = T_ABS + 0.16;
  shot(T_ABS, 'office71', camT(T_ABS, (t) => snapIn(dolly(ow, t, T_ABS, TB(4), [DK.x + 0.3, 1.62, DK.z + 1.55], [DK.x + 0.25, 1.6, DK.z + 1.35], [DK.x, 1.5, DK.z - 0.6], [DK.x, 1.5, DK.z - 0.6], 40), t, slamT, 4), 'cu'), (u, t) => {
    GIL.setTalk(X.talk('boss')); const k = clamp((t - T_ABS) / 0.3) * 0.74, jab = Math.sin(t * 9) * ease(slamT + 0.3, slamT + 0.5, t);
    pose(GIL, BOSS, 0, t < slamT + 0.25 ? 'slam' : 'wag', [[-9, 'stern'], [slamT - 0.05, 'angry'], [T_WAY, 'angry']], t, { k, lean: 0.07 * ease(slamT - 0.1, slamT, t), tilt: 0.06 * jab, nod: 0.05 * Math.max(0, jab) });
    put(CASH, ow(9, -9, 9)); CASH.visible = false; }, OF({ focusOn: GIL, dofType: 'cu', kicks: [[slamT, 0.6]] }));
  fx(slamT, 'impact', () => ow(DK.x + 0.25, DK.y + 0.1, DK.z + 0.1), 0.9);
}

// ================================================================ [4] the promise
{ const a = TB(4) - 0.04, prom = wt(4, 'promised', 0.06), pay = wt(4, 'pay', 0.15), self = wt(4, 'himself', 0.24), b = wt(4, 'and', 0.4) - 0.04, only = wt(4, 'only', 0.44), swing = wt(4, 'swing', 0.53), end = wt(4, 'end', 0.67), c = wt(4, 'if', 0.75) - 0.04;
  const cashDesk = ow(DK.x + 0.2, DK.y + 0.015, DK.z + 0.32);
  // A4a: from behind the desk: hand on heart on 'promised', the dollars come out and slap down on 'himself'
  shot(a, 'office71', camT(a, (t) => dolly(ow, t, a, b, [DK.x + 1.3, 1.5, DK.z - 1.45], [DK.x + 1.2, 1.48, DK.z - 1.25], [DK.x + 0.15, 1.3, DK.z + 0.85], [DK.x + 0.15, 1.3, DK.z + 0.85], 40)), (u, t) => {
    const heart = ease(prom - 0.1, prom + 0.12, t) * (1 - ease(pay - 0.15, pay, t)), out = ease(pay - 0.1, pay + 0.2, t), slap = ease(self - 0.12, self + 0.04, t);
    const chest = [-0.07, 1.24, 0.34], pocket = [0.27, 0.92, 0.12], shown = [0.3, 1.36, 0.5], mixA = (A_, B_, k) => A_.map((v, i) => lerp(v, B_[i], k));
    const hr = heart > 0.01 ? mixA([0.26, 0.98, 0.1], chest, heart) : mixA(pocket, shown, out);
    pose(SHEP, VIS, PI, 'idle', [[-9, 'kind'], [prom, 'happy'], [pay, 'grin'], [self, 'smug']], t, slap > 0.01 ? { R: cashDesk.clone().add(V(0, 0.05 + 0.25 * (1 - slap), 0)), lean: 0.12 * slap, tilt: 0.05 * Math.sin(t * 3) } : { hr, tilt: 0.05 * Math.sin(t * 3), nod: 0.06 * heart });
    if (slap > 0.99) put(CASH, cashDesk, [0, 0.4, 0]); else if (out > 0.01) put(CASH, hand(SHEP, 'r').add(V(0, 0.01, 0)), [0.2 * Math.sin(t * 6), 0.4, 0.15]); else CASH.visible = false;
    pose(GIL, BOSS, 0, 'idle', [[-9, 'sceptical'], [self, 'shock']], t, { tilt: 0.04 * Math.sin(t * 2), nod: 0.08 * ease(self, self + 0.2, t) }); }, OF({ focusOn: SHEP }));
  fx(self + 0.04, 'impact', () => cashDesk.clone().add(V(0, 0.05, 0)), 0.6);
  // A4b: one finger up on 'only', a little swing on 'swing', a flat chop on 'end'; Gilruth, arms folded, behind the desk
  shot(b, 'office71', camT(b, (t) => dolly(ow, t, b, c, [DK.x - 1.4, 1.5, DK.z + 3.6], [DK.x - 1.25, 1.48, DK.z + 3.3], [DK.x + 0.05, 1.32, DK.z + 0.35], [DK.x + 0.05, 1.32, DK.z + 0.35], 40)), (u, t) => {
    const f1 = ease(only - 0.15, only + 0.05, t) * (1 - ease(swing - 0.2, swing - 0.05, t)), s1 = ease(swing - 0.15, swing + 0.1, t) * (1 - ease(end - 0.2, end - 0.05, t)), ch = ease(end - 0.15, end, t);
    const swA = Math.sin((t - swing) * 9) * 0.25 * s1;
    let hr = [0.26, 0.98, 0.1], hl = [-0.26, 0.98, 0.1];
    if (f1 > 0.01) hr = [0.34, lerp(0.98, 1.95, f1), lerp(0.1, 0.25, f1)];
    if (s1 > 0.01) { const x = Math.sin(swA - 0.5) * 0.4, y = 1.25 - Math.cos(swA - 0.5) * 0.3; hr = [x, y, 0.4]; hl = [x - 0.05, y + 0.07, 0.4]; }
    if (ch > 0.01) hr = [lerp(0.1, 0.38, ch), lerp(1.4, 1.22, ch), 0.5];
    pose(SHEP, VIS, -2.1, 'idle', [[-9, 'smug'], [only, 'kind'], [swing, 'grin'], [end, 'stern']], t, { hr, hl, ...alive(t, 0.7, 1.2), turn: 0.2 * Math.sin(t * 3.1) });
    pose(GIL, BOSS, 0, 'chin', [[-9, 'sceptical'], [end, 'resigned']], t, { tilt: 0.08 * Math.sin(t * 2.6), nod: 0.04 * Math.sin(t * 3), turn: 0.35 * Math.sin(t * 4.2), dy: 0.02 * Math.abs(Math.sin(t * 3)) });
    put(CASH, cashDesk, [0, 0.4, 0]); }, OF({ focusOn: SHEP }));
  // A4c: close on Gilruth: a sigh, eyes up, a flap of the hand: off you go
  shot(c, 'office71', camT(c, (t) => dolly(ow, t, c, TB(5), [DK.x - 0.35, 1.6, DK.z + 1.5], [DK.x - 0.32, 1.58, DK.z + 1.32], [DK.x, 1.52, DK.z - 0.6], [DK.x, 1.52, DK.z - 0.6], 40), 'cu'), (u, t) => {
    const fl = ease(c + 0.4, c + 0.55, t), flap = Math.sin((t - c) * 14) * fl;
    pose(GIL, BOSS, 0, 'idle', [[-9, 'resigned'], [c + 0.35, 'sleepy'], [c + 0.75, 'kind']], t, { hr: fl > 0.01 ? [0.36 + 0.05 * flap, 1.3 + 0.07 * flap, 0.42] : [0.26, 0.98, 0.1], dy: -0.02 * Math.sin(clamp((t - c) / 0.5) * PI), nod: -0.12 * Math.sin(clamp((t - c) / 0.5) * PI), tilt: 0.06 * Math.sin(t * 2.5) });
    put(CASH, cashDesk, [0, 0.4, 0]); }, OF({ focusOn: GIL, dofType: 'cu' }));
}

// ================================================================ [5] the pro shop: the club head onto the moon-tool handle
{ const a = TB(5) - 0.04, fixed = wt(5, 'fixed', 0.18), headT = wt(5, 'head', 0.33), handleT = wt(5, 'handle', 0.47), b = wt(5, 'tool', 0.58) - 0.04, scoopT = wt(5, 'scooping', 0.74), BN = SM.bench, VC = SM.vice, PRP = sw(SM.pro.x, 0, SM.pro.z);
  const SH = (o) => O({ place: 'shop71', half: 3.5, ...o });
  // the handle lies in the vice along x, its socket end out to +x; the head slides on the last 6 cm and clicks on 'head'
  const gripW = sw(VC.x - 0.48, VC.y, VC.z), socketW = gripW.clone().add(V(0.78, 0, 0));
  shot(a, 'shop71', camT(a, (t) => dolly(sw, t, a, b, [BN.x + 0.6, 1.5, BN.z + 2.9], [BN.x + 0.55, 1.47, BN.z + 2.6], [VC.x - 0.05, 1.22, VC.z - 0.35], [VC.x - 0.02, 1.2, VC.z - 0.35], 40)), (u, t) => {
    const on = ease(fixed - 0.1, headT, t), twist = ease(headT + 0.1, headT + 0.25, t), tw = Math.sin((t - headT) * 16) * twist;
    orient(CLUB, V(1, 0, 0), V(0, 1, 0)); gripAt(CLUB, gripW, V(0, 0, 0)); CLUB.userData.head(on < 0.02 ? 0 : 1); CLUB.userData.headObj.position.y = CLUB.userData.socket.y - 0.06 * (1 - on); CLUB.userData.headObj.rotation.y = 0.15 * tw;
    const hw = CLUB.localToWorld(V(0.06, CLUB.userData.socket.y - 0.03 - 0.06 * (1 - on), 0)), from = socketW.clone().add(V(0.22, 0.12, 0.25));
    const R = on < 0.02 ? from.clone().lerp(socketW.clone().add(V(0.07, 0.0, 0.03)), ease(a, fixed - 0.1, t)) : hw.clone().add(V(0.0, 0.03, 0.05));
    if (on < 0.02) { orient(HEAD, V(1, 0, 0), V(0, 1, 0)); HEAD.rotateZ(PI / 2); gripAt(HEAD, hand(PRO, 'r'), V(-0.03, 0.0, 0)); } else HEAD.visible = false;
    pose(PRO, PRP, 0, 'idle', [[-9, 'focus'], [headT, 'happy'], [handleT, 'grin']], t, { R, L: twist > 0.01 ? socketW.clone().add(V(-0.05, 0.05 + 0.01 * tw, 0.04)) : sw(VC.x - 0.15, VC.y + 0.04, VC.z + 0.1), lean: 0.14, tilt: 0.04 * Math.sin(t * 3) });
    if (twist > 0.01) { const sp = hand(PRO, 'l'); orient(SCREW, V(0, -1, 0.15), V(0, 0, 1)); SCREW.rotateY(tw * 2); gripAt(SCREW, sp.add(V(0, 0.02, 0)), V(0, 0.05, 0)); } }, SH({ xf: true, focusOn: PRO }));
  fx(headT + 0.02, 'sparkle', () => socketW.clone().add(V(0.04, 0.02, 0.02)), 0.6);
  // A5b: insert at the rock tray: a second moon tool scoops a grey rock on 'scooping' and lifts it
  const TRY = SM.tray, rockAt = sw(TRY.x + 0.02, TRY.y + 0.04, TRY.z + 0.02);
  shot(b, 'shop71', camT(b, (t) => dolly(sw, t, b, TB(6), [TRY.x + 0.55, 1.35, TRY.z + 1.25], [TRY.x + 0.5, 1.3, TRY.z + 1.05], [TRY.x + 0.12, 1.0, TRY.z], [TRY.x + 0.12, 1.02, TRY.z], 40), 'insert'), (u, t) => {
    const dip = ease(b + 0.05, scoopT, t), up = ease(scoopT + 0.05, scoopT + 0.4, t), pan = rockAt.clone().add(V(-0.06 + 0.1 * dip, 0.03 + 0.25 * up, 0.0));
    const grip = sw(TRY.x + 0.55, 1.42 + 0.1 * up, TRY.z + 0.05), down = pan.clone().sub(grip);
    orient(SCOOP, down, V(0, 1, 0.3)); gripAt(SCOOP, grip, SCOOP.userData.grip); SCOOP.updateMatrixWorld(true);
    // put the pan, not the grip, on its mark: shift the whole tool so the scoop lip sits at `pan`
    const tip = SCOOP.localToWorld(SCOOP.userData.scoopTip.clone()); SCOOP.position.add(pan.clone().sub(tip)); SCOOP.updateMatrixWorld(true);
    const rk = dip > 0.9 ? SCOOP.localToWorld(SCOOP.userData.scoopTip.clone()).add(V(0, 0.015, 0)) : rockAt; put(ROCK, rk, [0.3, 1.0, 0], 0.7);
    pose(PRO, PRP, 0, 'idle', [[-9, 'focus'], [scoopT + 0.3, 'happy']], t, { R: SCOOP.localToWorld(SCOOP.userData.grip.clone()), L: sw(BN.x - 0.1, BN.y + 0.05, BN.z + 0.1), lean: 0.18, nod: 0.1 }); }, SH({ focusOn: null, dofType: 'insert' }));
}

// ================================================================ [6] the sock: the club head and two balls go in; into the hip pouch
{ const a = TB(6) - 0.04, clubT = wt(6, 'club', 0.25), two = wt(6, 'two', 0.42), ballsT = wt(6, 'balls', 0.55), socksT = wt(6, 'socks', 0.85), SU = cw(CM.suitUp.x, 0, CM.suitUp.z);
  const CR = (o) => O({ place: 'crew71', half: 4, ...o });
  const cuffAt = (t) => cw(CM.suitUp.x - 0.12 + 0.01 * Math.sin(t * 5), 1.32, CM.suitUp.z + 0.36);
  const inS = (k) => SOCK.localToWorld(SOCK.userData.inner(k));
  const holdSock = (t, C) => { orient(SOCK, V(0, -1, 0), V(0, 0, 1)); SOCK.rotateZ(0.05 * Math.sin(t * 4)); gripAt(SOCK, C, V(0, 0, 0)); };
  const ballIn = (i, T0, t, R) => { const k = ease(T0 - 0.25, T0 + 0.05, t); if (k <= 0) { put(BALLS[i], R.clone().add(V(0, 0.02, 0.03))); return; } const top = SOCK.localToWorld(V(0, 0.06, 0)), deep = inS([0.42, 0.28][i]);
    put(BALLS[i], k < 0.6 ? R.clone().add(V(0, 0.02, 0.03)).lerp(top, k / 0.6) : top.clone().lerp(deep, (k - 0.6) / 0.4)); IN.balls[i] = k > 0.99; };
  const helmetOnBench = () => AP.holdHelmet(HELM, cw(CM.bench.x + 0.55, CM.bench.y + 0.36, CM.bench.z), 0.3, X.scene);
  // A6a: suited (helmet off, on the bench), he lowers the club head into the sock on 'club head'
  shot(a, 'crew71', camT(a, (t) => dolly(cw, t, a, two - 0.04, [CM.suitUp.x + 0.5, 1.5, CM.suitUp.z + 2.9], [CM.suitUp.x + 0.42, 1.47, CM.suitUp.z + 2.6], [CM.suitUp.x + 0.0, 1.25, CM.suitUp.z], [CM.suitUp.x + 0.0, 1.24, CM.suitUp.z], 40)), (u, t) => {
    const C = cuffAt(t), drop = ease(clubT - 0.2, clubT + 0.35, t);
    const R = drop < 0.5 ? C.clone().add(V(0.3 - 0.3 * drop * 2, 0.02 + 0.08 * drop * 2, 0.06)) : C.clone().add(V(0.0, 0.1, 0.03));
    pose(SUIT, SU, 0, 'idle', [[-9, 'scheme'], [clubT, 'grin'], [clubT + 0.7, 'smug']], t, { L: C.clone().add(V(-0.03, 0.03, 0)), R, turn: 0.25 * Math.sin((t - a) * 2.2), tilt: 0.05 * Math.sin(t * 3) });
    holdSock(t, C); SOCK.userData.set({ fill: 0.95 * ease(clubT - 0.35, clubT, t) });
    const hr = hand(SUIT, 'r').add(V(0, -0.02, 0.02)), deep = inS(0.55);
    orient(HEAD, V(0, -1, 0), V(0, 0, 1)); HEAD.rotateZ(PI / 2); gripAt(HEAD, drop < 0.5 ? hr : SOCK.localToWorld(V(0, 0.02, 0)).lerp(deep, (drop - 0.5) * 2), V(0, 0, 0)); IN.head = t > clubT + 0.45;
    helmetOnBench(); for (let i = 0; i < 2; i++) put(BALLS[i], cw(CM.bench.x + 0.15 + i * 0.07, CM.bench.y + 0.0 + 0.027, CM.bench.z + 0.08)); }, CR({ xf: true, focusOn: SUIT }));
  // A6b: a ball on 'two', a ball on 'balls', the sock into the hip pouch on 'socks', a pat; a technician walks past behind
  shot(two - 0.04, 'crew71', camT(two - 0.04, (t) => dolly(cw, t, two - 0.04, TB(7), [CM.suitUp.x - 0.75, 1.3, CM.suitUp.z + 3.1], [CM.suitUp.x - 0.65, 1.28, CM.suitUp.z + 2.8], [CM.suitUp.x + 0.1, 1.12, CM.suitUp.z], [CM.suitUp.x + 0.1, 1.1, CM.suitUp.z], 42)), (u, t) => {
    const stuff = ease(socksT - 0.35, socksT + 0.05, t), pat = Math.max(0, Math.sin(clamp((t - socksT - 0.1) / 0.3) * PI * 2));
    const C0 = cuffAt(t);
    pose(SUIT, SU, 0, 'idle', [[-9, 'grin'], [ballsT, 'scheme'], [socksT, 'smug']], t, { L: C0.clone().add(V(-0.03, 0.03, 0)), R: C0.clone().add(V(0.3, -0.05, 0.08)), turn: 0.3 * Math.sin((t - two) * 2.4), tilt: 0.05 * Math.sin(t * 3) });
    const pm = SUIT.suit.pouchMouth(), pin = pm.clone().add(V(0, 0.2, 0)), C = stuff < 0.01 ? C0 : C0.clone().lerp(pin, stuff);
    if (stuff > 0.01) { pose(SUIT, SU, 0, 'idle', [[-9, 'grin'], [ballsT, 'scheme'], [socksT, 'smug']], t, { L: C.clone().add(V(-0.03, 0.03 + 0.04 * pat, 0.01)), R: pin.clone().add(V(0.05, -0.05 + 0.04 * pat, 0.06)), turn: 0.3 * Math.sin((t - two) * 2.4), tilt: 0.05 * Math.sin(t * 3) }); }
    if (stuff < 0.01) holdSock(t, C); else { const down = SUIT.suit.pouchAt(1).sub(pm).normalize().add(V(0.3, 0, 0.25)).normalize(); orient(SOCK, V(0, -1, 0).lerp(down, stuff), V(0, 0, 1)); gripAt(SOCK, C, V(0, 0, 0)); IN.sock = stuff > 0.99; X.SEAT.set(SUIT, [SOCK, BALLS[1]]); }
    SOCK.userData.set({ fill: 0.95 + 0.1 * ease(two, ballsT + 0.3, t) });
    put(HEAD, inS(0.55)); orient(HEAD, SOCK.localToWorld(V(0, -1, 0)).sub(SOCK.localToWorld(V(0, 0, 0))), V(0, 0, 1)); HEAD.rotateZ(PI / 2); gripAt(HEAD, inS(0.55), V(0, 0, 0)); IN.head = true;
    const R = hand(SUIT, 'r'); ballIn(0, two, t, t < two - 0.25 ? R : R); ballIn(1, ballsT, t, R);
    if (t < two - 0.25 + 0.0001) for (let i = 0; i < 2; i++) put(BALLS[i], cw(CM.bench.x + 0.15 + i * 0.07, CM.bench.y + 0.027, CM.bench.z + 0.08));
    else if (t < ballsT - 0.25) put(BALLS[1], cw(CM.bench.x + 0.22, CM.bench.y + 0.027, CM.bench.z + 0.08));
    helmetOnBench();
    const wk = lin(two - 0.04, TB(7) + 0.4, t); X.walkTo(TECH[1], cw(CM.walkA.x, 0, CM.walkA.z), cw(CM.walkB.x + 0.6, 0, CM.walkB.z), wk, 0, 1, PI / 2, 'idle', 'focus', t, { hl: [-0.12, 1.32, 0.34], hr: [0.12, 1.3, 0.34] });
    put(PEN, hand(TECH[1], 'r').add(V(0.0, 0.05, 0.02)), [0, 0, 0.4]); }, CR({ focusOn: SUIT }));
  fx(socksT + 0.05, 'sparkle', () => SUIT.suit.pouchMouth().add(V(0, 0.25, 0.05)), 0.5);
}

// ---------------------------------------------------------------- per-shot set state the page does not know: crew room scale / list
{ const own = X.S.filter(s => s.place === 'crew71'); for (const s of own) { const act = s.act; s.act = (u, t) => { CREW.userData.update(t, { kg: s.kg ?? 3.4, ticks: s.ticks ?? 6 }); return act(u, t); }; } }
{ const own = X.S.filter(s => s.place === 'office71'); for (const s of own) { const act = s.act; s.act = (u, t) => { OFFICE.userData.update(t, { blinds: s.blinds ?? 0.6 }); return act(u, t); }; } }
PA.helpers = { reset, W: Wof, ow, sw, cw, pw, mw, arcC, dolly, camT, wt, O, pose, put, orient, gripAt, lin, inv: AP.inv, snapIn, busy };
PA.T = { T_ALL, T_MOON0, T_HID, T_SOCK, T_THIS, T_USED, T_LIVE, T_LAND };
}
