// Ep 073 shots, beats 7-14 (TB(7) = 32.74 s to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order; every
// event is keyed to words (WT / TB, with fractional fallbacks); every pose, camera and prop value is a pure function of t (frames render out
// of order); every act starts from a clean cast (resetAll: talk, turn, head / body / root rotation, root scale). Flat Ricks cast, studio finish.
// [7]  B7a (crossfade) the moon, work done: Mitchell drops a rock bag into the hand cart, Shepard dusts his gloves, reaches for his hip pouch on 'pulled'
//      B7b from behind the TV camera (its point of view): he pulls the sock out on 'out', tips it, the club head drops into his glove, held up to the lens on 'TV'
// [8]  B8a (crossfade) mission control 1971: the big screen shows the grainy TV picture; controllers lean in, one turns and points
//      B8b (crossfade) the moon: club at address, the stiff suit won't let both hands meet; the left hand lets go on 'one', a one-handed waggle
//      B8c wide: first try on 'tries' and second on 'kicked': dust sprays (ballistic, no drift), the ball hops, then trickles into the crater
// [9]  B9a he hits one clean on 'hit': the camera glides up after the ball as it sails into the black sky past Earth
//      B9b close: visor up, Shepard: "Miles and miles and miles!" (his own voice, mouth.json 'shepard'), a low-gravity hop on each 'miles'
// [10] B10a (crossfade) the diagram: both balls launch on 'see'; NO AIR on 'no air'; air arrows push the Earth ball back on 'slow', it drops short
//      B10b along the moon lane: gravity arrows, GRAVITY 1/6 on 'sixth', the moon ball floats on and lands on 'back'
// [11] B11a (crossfade) 2021: the image expert at his desk at night seen over his monitors: types, then leans in to the screen (chip 2021 from the script)
//      B11b over his shoulder: red circles round the two balls on 'golf balls' and 'photos', he taps the screen with a pen
//      B11c over his shoulder to the map screen: the measure line grows from 'best', the yards count up to 40 on 'forty yards'
// [12] B12a (crossfade) a football pitch: the kicker boasts arms wide on 'boasting', fists on 'monster', kicks on 'kick'
//      B12b low on the edge of the box: the ball dribbles in and stops on the line on 'edge'..'box'; his mates shrug, his face drops
// [13] B13a (crossfade) the golf museum: the moon club in its glass case, visitors behind it lean over the glass
//      B13b wider: a child mimes a one-handed swing beside the case, the woman laughs, the man points at the club
// [14] B14 (crossfade) the moon: Shepard holds the club up to the lens, visor up, slow push; chip WOULD YOU HAVE LET HIM?
// Sets and props: prototypes/ricks-look/apollo1971b.js (mine; the moon is shared with A through AB.buildMoon). A's cast, helmet, club, sock and
// ball builders come from apollo1971.js (read only); A's people are found on the page by spec seed (Shepard in the suit = seed 7301 with c.suit).
import * as AB from '../../prototypes/ricks-look/apollo1971b.js';
import * as AP from '../../prototypes/ricks-look/apollo1971.js';
import * as SB from '../../prototypes/ricks-look/seoul1988b.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR } = X;
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const mixCam = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k) });
const snapIn = (c, t, w, d = 5) => { c.fov = (c.fov ?? 40) - d * ease(w - 0.06, w + 0.1, t); return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1); };
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const bump = (t, hits, len = 0.22) => { let a = 0; for (const h of hits) if (t >= h && t < h + len) a = Math.max(a, Math.sin((t - h) / len * Math.PI)); return a; };
const hand = (c, s) => c.handWorld(s, V(0, 0, 0)), headW = (c, dy = 0) => c.head.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0));
const inv = (c, w) => AP.inv(c, w);
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = inv(c, typeof o.L === 'function' ? o.L() : o.L); if (o.R) q.hr = inv(c, typeof o.R === 'function' ? o.R() : o.R); c.pose(ps, t, q); adj(); } return c; };
X.INSIDE = X.INSIDE || [];
const RICH = X.RICH, P73 = (X.P073 = X.P073 || {});
AB.addLooks(X);

// ---------------------------------------------------------------- cast: A's people when the page has them (by spec seed), else stand-ins
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: RICH, ...spec })); c.qaName = name; return c; };
const suited = (seed, spec, name, cmd) => { let c = X.CAST.find(q => q.spec && q.spec.seed === seed && q.suit); if (!c) { c = mk(spec, name); AP.dressSuit(THREE, c, { commander: cmd }); } return c; };
const SHEP = suited(7301, AP.SUIT_SPEC, 'b_shepard', true), MITCH = suited(7302, AP.MITCHELL_SPEC, 'b_mitchell', false);
const helm = (cmd) => X.addProp(AP.spaceHelmet(THREE, { commander: cmd }));
const HS = helm(true), HM = helm(false);
const CTL = [0, 1, 2, 3, 4].map(i => mk(AB.ctlSpec(i), 'b_ctl' + i)), ANA = mk(AB.analystSpec(), 'b_analyst'), KICK = mk(AB.kickerSpec(), 'b_kicker'), MATES = [0, 1, 2].map(i => mk(AB.mateSpec(i), 'b_mate' + i));
const VIS = [0, 1, 2].map(i => mk(AB.visitorSpec(i), 'b_visitor' + i));
const MINE = [SHEP, MITCH, ...CTL, ANA, KICK, ...MATES, ...VIS];
resetAll = () => { if (P73.helpers && P73.helpers.reset) P73.helpers.reset(); for (const c of MINE) { P0(c); c.setTalk(null); c.turn = null; } };

// ---------------------------------------------------------------- sets
const MOON = await AB.buildMoon(X), MN = P73.moonName, MW = (x, y, z) => wp(MOON, V(x, y, z)), MM = MOON.userData.marks, H = MOON.userData.H, PUFF = MOON.userData.puffs;
const MC = X.addSet('b_mocr', await AB.mocr(THREE, X.A)), CW = (x, y, z) => wp(MC, V(x, y, z)), CM = MC.userData.marks;
const DG = X.addSet('b_diag', await AB.diagram(THREE)), DW = (x, y, z) => wp(DG, V(x, y, z)), DM = DG.userData.marks;
const LB = X.addSet('b_lab', await AB.lab(THREE, X.A)), LW = (x, y, z) => wp(LB, V(x, y, z)), LM = LB.userData.marks;
const PT = X.addSet('b_pitch', await AB.pitch(THREE, X.A)), PW = (x, y, z) => wp(PT, V(x, y, z)), PM = PT.userData.marks;
const MU = X.addSet('b_museum', await AB.museum(THREE, X.A)), UW = (x, y, z) => wp(MU, V(x, y, z)), UM = MU.userData.marks;
const MOONO = { place: MN, noClouds: true, half: 9 };

// ---------------------------------------------------------------- props
const CLUB = P_(AP.club(THREE)), CLUB2 = P_(AP.club(THREE)), HEAD = P_(AP.clubHead(THREE)), SOCK = P_(AP.sock(THREE)), BALL = P_(AP.golfBall(THREE)), BALL2 = P_(AP.golfBall(THREE));
const TONGS = P_(AB.tongs(THREE)), BAG = P_(AB.rockBag(THREE)), PEN = P_(AP.pen(THREE));
const FBALL = P_((await X.A.loadModel('football_old').catch(() => null)) || (() => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), new THREE.MeshStandardMaterial({ color: '#f4f2ea', roughness: 0.5 }))); return g; })());
const HSET = [0, 1, 2, 3, 4].map(() => P_(SB.headset(THREE)));
const wearHS = (c, H_) => { c.head.updateMatrixWorld(true); H_.visible = true; c.head.matrixWorld.decompose(H_.position, H_.quaternion, H_.scale); H_.updateMatrixWorld(true); };
// the ball trail over the black sky: little dots along the last second of flight
const TRAIL = X.addProp((() => { const I = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, toneMapped: false, depthWrite: false }), 24); I.frustumCulled = false; I.traverse(q => Object.assign(q.userData, { noInk: true, noDepth: true, noCheck: true, noContact: true, noFit: true })); return I; })());
const M4 = new THREE.Matrix4();
// the club in a hand: grip at the hand; the shaft swung by phi in the swing plane (about world z through the grip), tilted forward by beta;
// the face points along -x (the swing direction at impact), the toe away from the golfer (+z)
const QB = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -PI / 2), QX = new THREE.Quaternion(), QZ = new THREE.Quaternion(), QY = new THREE.Quaternion();
const clubAt = (C, grip, phi, beta = -0.2, yaw = 0, on = 1) => { QZ.setFromAxisAngle(V(0, 0, 1), phi); QX.setFromAxisAngle(V(1, 0, 0), beta); QY.setFromAxisAngle(V(0, 1, 0), yaw); C.quaternion.copy(QY).multiply(QZ).multiply(QX).multiply(QB);
  C.scale.setScalar(1); C.visible = true; C.userData.head(on); const g = C.userData.grip.clone().applyQuaternion(C.quaternion); C.position.copy(grip).sub(g); C.updateMatrixWorld(true); return C; };
// club geometry in its own space (identity): grip -> tip
CLUB.position.set(0, 0, 0); CLUB.quaternion.identity(); CLUB.userData.head(1); CLUB.updateMatrixWorld(true);
const TIPL = CLUB.worldToLocal(CLUB.userData.tip()), G2T = TIPL.clone().sub(CLUB.userData.grip);
// the one-handed swing (Shepard faces +z, ry 0): the right hand circles the shoulder in the x-y plane; theta 0 = impact, + = back (to +x)
const SHO = V(0.24, 1.36, 0.14), ARM = 0.5, HFWD = 0.1, WRIST = 1.4;
const handOff = (th) => V(SHO.x + ARM * Math.sin(th), SHO.y - ARM * Math.cos(th), SHO.z + HFWD);
const tipOff = (th, beta = -0.2) => { QZ.setFromAxisAngle(V(0, 0, 1), WRIST * th); QX.setFromAxisAngle(V(1, 0, 0), beta); const q = QZ.clone().multiply(QX).multiply(QB); return handOff(th).add(G2T.clone().applyQuaternion(q)); };
const IMP = tipOff(0);   // where the club face meets the ball, from his root
// swing curve: address, back to `top` at tb, through 0 at ti, follow to `fol`, settle to `after`
const swingTh = (t, ti, o = {}) => { const tb = ti - (o.down ?? 0.2), t0 = tb - (o.back ?? 0.35), up = o.top ?? 1.25, fol = o.fol ?? -1.15, ad = o.addr ?? 0.06, hd = o.hold ?? 0.25;
  if (t < t0) return ad; if (t < tb) return lerp(ad, up, ease(t0, tb, t)); if (t < ti) { const k = (t - tb) / (ti - tb); return lerp(up, 0, k * k); }
  const k = clamp((t - ti) / 0.28), th = lerp(0, fol, 1 - (1 - k) * (1 - k)); return t > ti + 0.28 + hd ? lerp(fol, o.after ?? -0.5, ease(ti + 0.28 + hd, ti + 0.9 + hd, t)) : th; };
const ballR = 0.027, BALL0 = MM.ball.clone(), SHEPP = V(BALL0.x - IMP.x, 0, BALL0.z - IMP.z);   // his root so the face meets the ball
const wearHelmet = (c, H_, up) => AP.wearHelmet(c, H_, up);
const swingPose = (t, th, ex, o = {}) => { const P = o.at || SHEPP, ho = handOff(th), Hw = MW(P.x + ho.x, P.y + ho.y, P.z + ho.z);
  pose(SHEP, MW(P.x, H(P.x, P.z), P.z), 0, 'idle', ex, t, { lean: 0.1 + (o.lean || 0), tilt: o.tilt ?? 0.04 * Math.sin(t * 2.3), roll: -0.08 * Math.sin(th), dy: o.dy || 0, R: () => Hw, L: o.L || (() => MW(P.x - 0.36, 1.0 + 0.05 * Math.sin(t * 3), P.z + 0.18)) });
  wearHelmet(SHEP, HS, o.visor ?? 1); clubAt(CLUB, hand(SHEP, 'r'), WRIST * th, -0.2, 0, 1); };
const flyBall = (B, f, t, o = {}) => { const r = f(t), p = MW(r.p.x, r.p.y, r.p.z); showAt(B, p, r.spin * 0.7, 0, r.spin * 0.4, o.scale ? o.scale(r) : 1); return r; };
// chips: mine first, then the page's / A's
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, txt] of CHIPS) if (t >= a - 0.05 && t < b) return [txt, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }

// ================================================================ [7] the work done, the sock comes out
const t7 = { work: wt(7, 'work', 0.08), done: wt(7, 'done', 0.22), he: wt(7, 'he', 0.32), pulled: wt(7, 'pulled', 0.37), out: wt(7, 'out', 0.5), front: wt(7, 'front', 0.6), tv: wt(7, 'TV', 0.72), camera: wt(7, 'camera', 0.82) };
const C7 = V(MM.cart.x, 0, MM.cart.z), MIT7 = V(C7.x - 0.35, 0, C7.z + 0.75), CUT7 = wt(7, 'pulled', 0.37) + 0.16;
// Mitchell lifts a bag into the cart and lets go (drop at 'done'); Shepard dusts his gloves, then reaches for the pouch on 'pulled'
{ const a = TB(7) - 0.04, b = CUT7, tGo = t7.done;
  shot(a, 'moon', camT(a, (t) => arcC(MW, t, a, b, [0.9, 1.15, -0.9], [-0.9, 1.45, 4.3], 0.12, 0.08, { fov: 44 }), 'ms'), (u, t) => {
    const lift = ease(a, tGo - 0.1, t), drop = ease(tGo - 0.05, tGo + 0.3, t);
    const bagW = MW(lerp(MIT7.x + 0.05, C7.x - 0.1, lift), lerp(0.62, 1.12, Math.sin(lift * PI * 0.8)) - 0.66 * drop + 0.04 * Math.sin(t * 4) * (1 - drop), lerp(MIT7.z + 0.32, C7.z + 0.15, lift));
    if (drop < 0.95) showAt(BAG, bagW, 0.1, 0.4, 0.1); const g = BAG.localToWorld(BAG.userData.grip.clone());
    pose(MITCH, MW(MIT7.x, H(MIT7.x, MIT7.z), MIT7.z), -0.55, 'idle', [[-9, 'focus'], [tGo + 0.1, 'happy']], t, { lean: 0.12 * lift, tilt: 0.04 * Math.sin(t * 2.4), dy: 0.02 * bump(t, [tGo + 0.05], 0.4), R: () => (drop < 0.6 ? g.clone().add(V(0.03, 0.02, 0)) : MW(MIT7.x + 0.35, 1.05, MIT7.z + 0.25)), L: () => (drop < 0.6 ? g.clone().add(V(-0.05, 0.01, 0)) : MW(MIT7.x - 0.32, 1.0, MIT7.z + 0.15)) });
    wearHelmet(MITCH, HM, 0.85);
    const reach = ease(t7.he - 0.05, t7.pulled + 0.12, t), clap = (1 - reach) * Math.max(0, Math.sin(t * 9));
    pose(SHEP, MW(SHEPP.x, 0, SHEPP.z), 0.15, 'idle', [[-9, 'happy'], [t7.he, 'scheme']], t, { tilt: 0.05 * Math.sin(t * 2.1), lean: 0.06 * reach, dy: 0.01 * Math.sin(t * 6),
      R: () => MW(SHEPP.x + 0.12 - 0.04 * clap, 1.08 + 0.04 * clap, SHEPP.z + 0.32).lerp(SHEP.suit.pouchMouth().add(V(0, 0.03, 0.02)), reach), L: () => MW(SHEPP.x - 0.1 + 0.04 * clap, 1.08 + 0.04 * clap, SHEPP.z + 0.32).lerp(MW(SHEPP.x - 0.34, 0.98, SHEPP.z + 0.12), reach) });
    wearHelmet(SHEP, HS, 1);
  }, O({ ...MOONO, xf: true, focusOn: SHEP }));
  PUFF.push({ t0: t7.done + 0.02, at: [C7.x - 0.1, 0.45, C7.z + 0.15], n: 50, v: 0.8, up: 0.9, seed: 71, size: 0.8 }); fx(t7.done + 0.02, 'impact', () => MW(C7.x - 0.1, 0.5, C7.z + 0.15), 0.5); }
// over the TV camera: sock out, tipped, the head drops into the left glove, held up to the lens on 'TV'
{ const a = CUT7, b = wt(8, 'In', 0.02) - 0.08, TVp = MM.tv, TVd = V(TVp.x - SHEPP.x, 0, TVp.z - SHEPP.z).normalize(), TVs = V(-TVd.z, 0, TVd.x), ry = Math.atan2(TVp.x - SHEPP.x, TVp.z - SHEPP.z) * 0.85, sP = MW(SHEPP.x, 0, SHEPP.z);
  const tOut = t7.out, tTip = t7.front, tHold = t7.tv;
  shot(a, 'moon', camT(a, (t) => snapIn(arcC(MW, t, a, b, [SHEPP.x, 1.32, SHEPP.z], [TVd.x * 4.4 + SHEPP.x + TVs.x * 0.55, 1.5, TVd.z * 4.4 + SHEPP.z + TVs.z * 0.55], -0.1, 0.08, { fov: 30 }), t, tHold, 3), 'ms'), (u, t) => {
    const pull = ease(a, tOut + 0.05, t), up = ease(tOut, tTip, t), tip = ease(tTip - 0.05, tTip + 0.2, t), drop = ease(tTip + 0.12, tTip + 0.32, t), hold = ease(tHold - 0.25, tHold + 0.08, t);
    pose(SHEP, sP, ry, 'idle', [[-9, 'scheme'], [tOut, 'grin'], [tHold, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 2.6), lean: 0.05, dy: 0.012 * bump(t, [tHold], 0.5),
      R: () => { const pm = SHEP.suit.pouchMouth().add(V(0, 0.03, 0.04)), chest = SHEP.root.localToWorld(V(0.18, 1.22, 0.42)), over = SHEP.root.localToWorld(V(0.3, 1.32, 0.48)), side = SHEP.root.localToWorld(V(0.42, 1.02, 0.3));
        return pm.lerp(chest, pull).lerp(over, up).lerp(side, hold); },
      L: () => { const rest = SHEP.root.localToWorld(V(-0.3, 1.0, 0.2)), catchP = SHEP.root.localToWorld(V(-0.04, 1.16, 0.46)), lens = SHEP.root.localToWorld(V(-0.45, 1.3, 0.5)); return rest.lerp(catchP, up).lerp(lens, hold); } });
    wearHelmet(SHEP, HS, 1);
    const rh = hand(SHEP, 'r'), lh = hand(SHEP, 'l');
    SOCK.visible = true; SOCK.position.copy(rh).add(V(0, 0.02, 0)); SOCK.rotation.set(0, ry, lerp(0, 2.7, tip) * (1 - hold) + 0.25 * Math.sin(t * 5) * hold, 'YXZ'); SOCK.userData.set({ fill: lerp(0.7, 0.35, drop), sway: 0.1 * Math.sin(t * 6) }); SOCK.updateMatrixWorld(true);
    if (drop > 0) { const from = SOCK.localToWorld(SOCK.userData.inner(0.15)), to = lh.clone().add(V(0, 0.05, 0.02)), p = from.lerp(to, drop); p.y += 0.06 * Math.sin(drop * PI); showAt(HEAD, p, 0.3 * (1 - drop), ry + lerp(2, 0, drop), lerp(1.2, 0.3, drop) + 0.1 * Math.sin(t * 4) * hold, 1.15);
      if (hold > 0) { HEAD.rotation.z = -0.6 + 0.15 * Math.sin(t * 5); HEAD.updateMatrixWorld(true); } }
  }, O({ ...MOONO, focusOn: SHEP }));
  fx(t7.tv + 0.05, 'sparkle', () => hand(SHEP, 'l').add(V(0, 0.12, 0.05)), 0.55); }

// ================================================================ [8] mission control; the stiff suit; the first tries
const t8 = { In: wt(8, 'In', 0.0), stiff: wt(8, 'stiff', 0.05), suit: wt(8, 'suit', 0.17), only: wt(8, 'only', 0.28), swing: wt(8, 'swing', 0.33), one: wt(8, 'one', 0.42), hand: wt(8, 'hand', 0.45), His: wt(8, 'His', 0.6), tries: wt(8, 'tries', 0.7), kicked: wt(8, 'kicked', 0.82), dust: wt(8, 'dust', 0.9) };
{ const a = t8.In - 0.08, b = t8.only - 0.04;
  shot(a, 'mocr', camT(a, (t) => arcC(CW, t, a, b, [-0.6, 0.15, -5.9], [0.5, 2.6, 2.4], -0.03, 0.06, { fov: 50 }), 'ms'), (u, t) => {
    const lean = ease(a, t8.stiff + 0.2, t);
    MC.userData.tv(t, { hold: 1 - ease(t8.stiff, t8.suit + 0.3, t), swing: 0.35 * Math.sin((t - t8.suit) * 4) * ease(t8.suit, t8.suit + 0.3, t), roll: 0.4 });
    CTL.forEach((c, i) => { const m = CM.ctl[i], ph = i * 1.3, cx = m.x, cz = m.z, cy = m.y;
      if (i === 1) {   // stands, turns to the room and points at the screen
        const turn = ease(t8.stiff - 0.1, t8.stiff + 0.3, t); pose(c, CW(cx, cy, cz), lerp(PI - 0.5, 0.26, turn), 'idle', [[-9, 'focus'], [t8.stiff, 'surprised'], [t8.suit + 0.2, 'laugh']], t, { tilt: 0.06 * Math.sin(t * 3), dy: 0.01 * Math.sin(t * 5),
          L: () => CW(cx - 0.55, lerp(1.0, 1.75, turn) + 0.03 * Math.sin(t * 7), cz - 0.35 * turn), R: () => CW(cx + 0.32, 1.02, cz + 0.12) });
      } else pose(c, CW(cx, cy, cz), PI + 0.08 * Math.sin(i * 2.1), 'idle', [[-9, 'focus'], [t8.stiff + 0.1 * i, i % 2 ? 'surprised' : 'grin']], t, { lean: 0.16 * lean + 0.03 * Math.sin(t * 2 + ph), tilt: 0.05 * Math.sin(t * 2.5 + ph), nod: 0.04 * Math.sin(t * 3 + ph),
        L: () => CW(cx - 0.25, cy + 0.8, cz - 0.42 - 0.05 * lean), R: () => (i === 4 ? headW(c, 0.02).add(V(0.25, 0, 0)) : CW(cx + 0.25, cy + 0.8 + 0.03 * Math.max(0, Math.sin(t * 6 + ph)), cz - 0.42 - 0.05 * lean)) });
      wearHS(c, HSET[i]); });
  }, O({ place: 'b_mocr', xf: true, focusOn: CTL[1], dofType: 'ws' })); }
// the stiff suit: both hands won't meet on the grip; the left lets go on 'one', a one-handed waggle
{ const a = t8.only - 0.04, b = t8.His - 0.04;
  shot(a, 'moon', camT(a, (t) => arcC(MW, t, a, b, [SHEPP.x + 0.1, 0.92, SHEPP.z + 0.15], [SHEPP.x - 0.7, 1.3, SHEPP.z + 3.5], 0.16, 0.08, { fov: 40 }), 'ms'), (u, t) => {
    const off = ease(t8.one - 0.08, t8.one + 0.15, t), strain = (1 - off) * (0.5 + 0.5 * Math.sin(t * 14)), th = 0.06 + 0.22 * Math.sin((t - t8.one) * 5) * ease(t8.one + 0.1, t8.hand + 0.2, t);
    showAt(BALL, MW(BALL0.x, H(BALL0.x, BALL0.z) + ballR, BALL0.z));
    swingPose(t, th, [[-9, 'focus'], [t8.swing - 0.1, 'angry'], [t8.one + 0.05, 'surprised'], [t8.hand + 0.25, 'grin']], { lean: 0.04, tilt: 0.04 * Math.sin(t * 2) + 0.03 * strain,
      L: () => SHEP.root.localToWorld(V(-0.02 + 0.05 * strain, 1.0 + 0.02 * strain, 0.36)).lerp(SHEP.root.localToWorld(V(-0.4, 1.08, 0.12)), off) });
  }, O({ ...MOONO, xf: true, focusOn: SHEP }));
  fx(t8.one + 0.02, 'sparkle', () => hand(SHEP, 'l').add(V(0, 0.1, 0.05)), 0.5); }
// the first tries: two duffs, dust, the ball hops, then trickles into the crater
const B8a = AB.ball(t8.tries + 0.01, 0.4, 25, { at: { x: BALL0.x, y: ballR, z: BALL0.z }, yaw: -PI / 2, H }), B8p = B8a(t8.kicked).p;
const CRV = V(MM.crater.x - B8p.x, 0, MM.crater.z - B8p.z), B8b = AB.ball(t8.kicked + 0.01, 1.75, 7, { at: { x: B8p.x, y: B8p.y, z: B8p.z }, yaw: Math.atan2(CRV.x, CRV.z), H });
{ const a = t8.His - 0.04, b = TB(9) - 0.04;
  shot(a, 'moon', camT(a, (t) => arcC(MW, t, a, b, [-0.45, 0.7, -0.25], [0.55, 1.25, 3.7], -0.12, 0.08, { fov: 44 }), 'ws'), (u, t) => {
    const th = t < t8.tries + 0.2 ? swingTh(t, t8.tries, { back: 0.28, down: 0.17, top: 1.1, fol: -0.9, hold: 0.06, after: 0.06 }) : swingTh(t, t8.kicked, { back: 0.2, down: 0.15, top: 1.2, fol: -1.0, hold: 0.1, after: -0.3 });
    const r = t < t8.kicked ? B8a(t) : B8b(t); showAt(BALL, MW(r.p.x, r.p.y, r.p.z), r.spin, 0, 0);
    swingPose(t, th, [[-9, 'focus'], [t8.tries + 0.05, 'shock'], [t8.tries + 0.35, 'angry'], [t8.kicked + 0.05, 'surprised'], [t8.dust + 0.05, 'resigned']], { lean: 0.03, dy: -0.012 * bump(t, [t8.tries, t8.kicked], 0.3) });
    const lg = ease(t8.kicked + 0.1, t8.kicked + 0.35, t), mp = MW(MM.mitchell.x, H(MM.mitchell.x, MM.mitchell.z), MM.mitchell.z);
    pose(MITCH, mp, -0.65, 'idle', [[-9, 'focus'], [t8.tries + 0.1, 'grin'], [t8.kicked + 0.1, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 3) + 0.06 * lg * Math.sin(t * 11), dy: 0.02 * lg * Math.abs(Math.sin(t * 9)), lean: -0.05 * lg,
      R: () => MW(MM.mitchell.x + 0.3, 1.02 + 0.05 * lg * Math.sin(t * 9), MM.mitchell.z + 0.22), L: () => MW(MM.mitchell.x - 0.28, 1.05 + 0.2 * lg, MM.mitchell.z + 0.3) });
    wearHelmet(MITCH, HM, 1); showAt(TONGS, hand(MITCH, 'r'), 0, -0.65, 0.15);
  }, O({ ...MOONO, focusOn: SHEP, dofType: 'ws' }));
  for (const [tt, n, v, s] of [[t8.tries, 110, 1.5, 1], [t8.kicked, 170, 2.0, 1.2]]) { PUFF.push({ t0: tt + 0.01, at: [BALL0.x + 0.05, 0.01, BALL0.z], n, v, up: 0.75, dir: [-0.6, 0.1], seed: Math.round(tt * 100), size: s }); fx(tt + 0.01, 'impact', () => MW(BALL0.x, 0.05, BALL0.z), 0.5); } }

// ================================================================ [9] the clean hit; "Miles and miles and miles!"
const t9 = { Then: wt(9, 'Then', 0.0), hit: wt(9, 'hit', 0.05), clean: wt(9, 'clean', 0.14), sailed: wt(9, 'sailed', 0.27), away: wt(9, 'away', 0.33), m1: wt(9, 'Miles', 0.44), m2: wt(9, 'miles', 0.62, 2), m3: wt(9, 'miles', 0.82, 3) };
const tImp = t9.hit + 0.12, FLY = AB.ball(tImp, 8.3, 30, { at: { x: BALL0.x, y: ballR, z: BALL0.z }, yaw: Math.atan2(-0.9, -0.42), H });
{ const a = TB(9) - 0.04, b = t9.m1 - 0.1;
  const camA = (t) => arcC(MW, t, a, b, [SHEPP.x + 0.05, 1.0, SHEPP.z + 0.1], [SHEPP.x - 0.95, 1.2, SHEPP.z + 3.6], 0.1, 0.06, { fov: 46 });
  const camB = (t) => { const r = FLY(t - 0.05).p, l = MW(r.x, Math.max(1.2, r.y), r.z); return { p: MW(SHEPP.x - 0.5, 1.25 + 0.4 * ease(tImp, b, t), SHEPP.z + 3.6), l, fov: 44 }; };
  shot(a, 'moon', camT(a, (t) => { const k = ease(tImp + 0.15, tImp + 1.0, t); return k <= 0 ? camA(t) : mixCam(camA(t), camB(t), k); }, 'ms'), (u, t) => {
    const th = swingTh(t, tImp, { back: 0.3, down: 0.16, top: 1.3, fol: -1.3, hold: 0.5, after: -0.9 });
    const r = flyBall(BALL2, FLY, t, { scale: (q) => 1 + Math.hypot(q.p.x - BALL0.x, q.p.z - BALL0.z) * 0.35 });
    let n = 0; if (r.fly) for (let i = 1; i <= 24; i++) { const q = FLY(t - i * 0.04); if (!q.fly) break; const p = MW(q.p.x, q.p.y, q.p.z), s = 0.012 * (1 + Math.hypot(q.p.x - BALL0.x, q.p.z - BALL0.z) * 0.3) * (1 - i / 26); M4.makeScale(s, s, s).setPosition(p); TRAIL.setMatrixAt(n++, M4); }
    TRAIL.count = n; TRAIL.instanceMatrix.needsUpdate = true; TRAIL.visible = n > 0;
    const look = ease(tImp + 0.1, tImp + 0.5, t);
    swingPose(t, th, [[-9, 'focus'], [tImp + 0.05, 'surprised'], [t9.sailed, 'laugh']], { tilt: 0.04 * Math.sin(t * 2) - 0.08 * look, dy: 0.05 * bump(t, [t9.away], 0.7) });
    const mp = MW(MM.mitchell.x, H(MM.mitchell.x, MM.mitchell.z), MM.mitchell.z), wv = ease(t9.sailed, t9.away, t);
    pose(MITCH, mp, -0.65 + 0.4 * look, wv > 0.5 ? 'cheer' : 'idle', [[-9, 'focus'], [tImp + 0.1, 'surprised'], [t9.sailed + 0.1, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 3), dy: 0.03 * wv * Math.abs(Math.sin(t * 6)) });
    wearHelmet(MITCH, HM, 1);
  }, O({ ...MOONO, focusOn: SHEP, dofType: 'ws' }));
  PUFF.push({ t0: tImp + 0.005, at: [BALL0.x, 0.01, BALL0.z], n: 60, v: 1.1, up: 0.6, dir: [-0.5, -0.4], seed: 91, size: 0.8 });
  fx(tImp + 0.005, 'impact', () => MW(BALL0.x, 0.06, BALL0.z), 0.6); fx(t9.clean + 0.05, 'sparkle', () => { const q = FLY(t9.clean + 0.05).p; return MW(q.x, q.y + 0.1, q.z); }, 0.55); }
// close: visor up, his own voice, a little low-g hop on each 'miles'
{ const a = t9.m1 - 0.1, b = TB(10) - 0.04, tk = X.talk('shepard'), hops = [t9.m1, t9.m2, t9.m3], HT = 0.62;
  const hop = (t) => { let y = 0; for (const h of hops) { const u = t - h - 0.02; if (u > 0 && u < HT) y = Math.max(y, 0.5 * AB.G_MOON * u * (HT - u)); } return y; };
  shot(a, 'moon', camT(a, (t) => arcC(MW, t, a, b, [SHEPP.x + 0.08, 1.62, SHEPP.z + 0.05], [SHEPP.x + 0.55, 1.72, SHEPP.z + 2.1], -0.16, 0.12, { fov: 38 }), 'ms'), (u, t) => {
    SHEP.setTalk(tk); const sw = ease(t9.m1 - 0.15, t9.m1 + 0.25, t), far = ease(t9.m3 - 0.2, t9.m3 + 0.3, t), y = hop(t);
    pose(SHEP, MW(SHEPP.x, y, SHEPP.z), 0.1, 'idle', [[-9, 'laugh'], [t9.m1, 'grin'], [t9.m2 + 0.1, 'laugh'], [t9.m3 + 0.2, 'happy']], t, { tilt: 0.06 * Math.sin(t * 3.2), lean: -0.04 * sw, nod: 0.03 * Math.sin(t * 5),
      L: () => SHEP.root.localToWorld(V(lerp(-0.3, -0.55, sw) - 0.15 * far, lerp(1.0, 1.62, sw) + 0.1 * far + 0.05 * Math.sin(t * 4), lerp(0.15, 0.4, sw))), R: () => SHEP.root.localToWorld(V(0.36, 1.0 + 0.04 * Math.sin(t * 3), 0.25)) });
    wearHelmet(SHEP, HS, 1); clubAt(CLUB, hand(SHEP, 'r'), -0.25 + 0.08 * Math.sin(t * 3), -0.1, 0.1, 1);
    const mp = MW(MM.mitchell.x, H(MM.mitchell.x, MM.mitchell.z), MM.mitchell.z); pose(MITCH, mp, -0.6, 'cheer', [[-9, 'laugh']], t, { ph: 0.6, dy: 0.03 * Math.abs(Math.sin(t * 5)) }); wearHelmet(MITCH, HM, 1);
  }, O({ ...MOONO, focusOn: SHEP }));
  for (const h of hops) PUFF.push(AB.stepPuff(h + 0.02 + HT, [SHEPP.x, 0.01, SHEPP.z + 0.1], Math.round(h * 100))); }

// ================================================================ [10] the diagram: no air, a sixth of the gravity
const t10 = { see: wt(10, 'see', 0.03), no: wt(10, 'no', 0.2), air: wt(10, 'air', 0.26), slow: wt(10, 'slow', 0.32), and: wt(10, 'and', 0.53), only: wt(10, 'only', 0.56), sixth: wt(10, 'sixth', 0.63), gravity: wt(10, 'gravity', 0.75), back: wt(10, 'back', 0.95) };
const DRIFT_END = 47.9, diagSet = (t) => DG.userData.set({ t, drift: t < DRIFT_END ? 0.3 * (DRIFT_END - t) : 0, te: t10.see, tm: t10.see, air: ease(t10.air - 0.1, t10.slow + 0.2, t) * (1 - ease(t10.and, t10.and + 0.3, t)), grav: ease(t10.only, t10.sixth, t),
  labels: { earth: 1, moon: 1, noair: ease(t10.no - 0.05, t10.no + 0.15, t), air: ease(t10.air - 0.05, t10.air + 0.15, t) * (1 - ease(t10.and, t10.and + 0.3, t)), sixth: ease(t10.sixth - 0.05, t10.sixth + 0.15, t), g1: ease(t10.gravity - 0.05, t10.gravity + 0.15, t) } });
{ const a = TB(10) - 0.04, b = t10.and - 0.04;
  shot(a, 'diag', camT(a, (t) => arcC(DW, t, a, b, [0.05, 2.5, 0], [0.35, 2.5, 11.0], 0.06, 0.08, { fov: 40 }), 'ws'), (u, t) => { diagSet(t); }, O({ place: 'b_diag', xf: true, dofType: 'ws', live: 0 }));
  fx(t10.see + 0.02, 'impact', () => DW(DM.earth.x, DM.YE + 0.1, 0.12), 0.5); }
{ const a = t10.and - 0.04, b = TB(11) - 0.04;
  const camX = (t) => lerp(0.1, Math.min(0.55, (DM.moon.x + DM.RM * clamp((t - t10.see) / DM.FM)) * 0.4), ease(a, b, t));
  shot(a, 'diag', camT(a, (t) => ({ p: DW(camX(t), 1.1, 9.2 - 0.5 * ease(a, b, t)), l: DW(camX(t), 1.0, 0), fov: 40 }), 'ws'), (u, t) => { diagSet(t); }, O({ place: 'b_diag', dofType: 'ws', live: 0 }));
  fx(t10.sixth + 0.02, 'sparkle', () => DW(1.15, DM.YM + 0.9, 0.2), 0.55); fx(DM.FM + t10.see, 'impact', () => DW(DM.moon.x + DM.RM, DM.YM + 0.07, 0.12), 0.5); }

// ================================================================ [11] 2021: the image expert finds the balls
const t11 = { later: wt(11, 'later', 0.12), image: wt(11, 'image', 0.24), found: wt(11, 'found', 0.36), golf: wt(11, 'golf', 0.42), balls: wt(11, 'balls', 0.47), photos: wt(11, 'photos', 0.58), The: wt(11, 'The', 0.7), best: wt(11, 'best', 0.72), forty: wt(11, 'forty', 0.88), yards: wt(11, 'yards', 0.94) };
const labSet = (t) => LB.userData.set({ zoom: ease(t11.later, t11.found, t), c1: ease(t11.golf - 0.05, t11.balls + 0.15, t), c2: ease(t11.photos - 0.1, t11.photos + 0.3, t), m: ease(t11.best, t11.yards, t) });
const AN = LM.analyst, anaAt = (t, ex, o = {}) => pose(ANA, LW(AN.x, 0, AN.z), PI + (o.ry || 0), 'idle', ex, t, { ...o, tilt: 0.04 * Math.sin(t * 2.2) + (o.tilt || 0), lean: o.lean ?? 0.1, dy: 0.006 * Math.sin(t * 4) });
{ const a = TB(11) - 0.04, b = t11.found - 0.04, MS = LM.mouse, KY = LM.keys;
  shot(a, 'lab21', camT(a, (t) => arcC(LW, t, a, b, [AN.x, 1.45, AN.z], [AN.x + 0.4, 2.25, AN.z - 1.25], -0.1, 0.1, { fov: 44 }), 'ms'), (u, t) => {
    labSet(t); const type = 1 - ease(t11.later + 0.1, t11.image, t), ty = (k) => 0.012 * Math.max(0, Math.sin(t * 17 + k)), lean = ease(t11.later, t11.found, t);
    anaAt(t, [[-9, 'focus'], [t11.later + 0.1, 'sceptical'], [t11.image + 0.1, 'focus']], { lean: 0.08 + 0.12 * lean,
      R: () => LW(lerp(KY.x + 0.12, MS.x, 1 - type), KY.y + 0.02 + ty(0) * type, lerp(KY.z, MS.z, 1 - type) + 0.015 * Math.sin(t * 3) * (1 - type)), L: () => LW(KY.x - 0.12, KY.y + 0.02 + ty(1.7) * type, KY.z).lerp(headW(ANA, -0.25).add(V(-0.05, 0, 0.1)), ease(t11.image, t11.found - 0.2, t)) });
    LB.userData.mouse.position.set(MS.x + 0.015 * Math.sin(t * 3) * (1 - type), MS.y - 0.015, MS.z);
  }, O({ place: 'b_lab', xf: true, focusOn: ANA })); }
{ const a = t11.found - 0.04, b = t11.The - 0.04, SC = LM.screen;
  shot(a, 'lab21', camT(a, (t) => arcC(LW, t, a, b, [SC.x + 0.02, SC.y - 0.02, SC.z], [AN.x - 0.7, 2.0, AN.z + 0.55], 0.08, 0.1, { fov: 38 }), 'ms'), (u, t) => {
    labSet(t); const tap = bump(t, [t11.balls + 0.05, t11.photos + 0.1], 0.3), pt = ease(t11.golf - 0.3, t11.golf, t);
    anaAt(t, [[-9, 'focus'], [t11.balls, 'surprised'], [t11.photos + 0.2, 'grin']], { lean: 0.2,
      R: () => LW(AN.x + 0.22, 1.12, AN.z - 0.25).lerp(LW(SC.x + lerp(-0.05, 0.08, ease(t11.balls, t11.photos, t)), SC.y - 0.06, SC.z + 0.12 - 0.05 * tap), pt), L: () => LW(AN.x - 0.25, 1.08, AN.z - 0.3) });
    showAt(PEN, hand(ANA, 'r').add(V(0, 0.02, -0.06)), 0, PI / 2 + 0.3, 0.5);
  }, O({ place: 'b_lab', focusOn: ANA }));
  fx(t11.photos + 0.25, 'sparkle', () => LW(SC.x + 0.1, SC.y + 0.05, SC.z + 0.05), 0.5); }
{ const a = t11.The - 0.04, b = TB(12) - 0.04, MP = LM.map;
  shot(a, 'lab21', camT(a, (t) => snapIn(arcC(LW, t, a, b, [MP.x - 0.05, MP.y - 0.02, MP.z], [AN.x + 0.6, 2.15, AN.z + 0.55], -0.08, 0.08, { fov: 40 }), t, t11.forty, 4), 'ms'), (u, t) => {
    labSet(t); const turn = ease(t11.forty - 0.2, t11.forty + 0.15, t);
    anaAt(t, [[-9, 'focus'], [t11.best, 'sceptical'], [t11.forty - 0.05, 'surprised'], [t11.yards + 0.2, 'smug']], { ry: 0.25 - 2.45 * turn, lean: 0.14 - 0.1 * turn, tilt: 0.06 * turn,
      R: () => LW(AN.x + 0.35, 1.1, AN.z - 0.32).lerp(LW(AN.x + 0.3, 1.5, AN.z - 0.1), turn), L: () => LW(AN.x - 0.25, 1.08, AN.z - 0.3) });
    showAt(PEN, hand(ANA, 'r').add(V(0, 0.03, 0)), 0.3, 0.4, 1.2 * turn);
  }, O({ place: 'b_lab', focusOn: ANA }));
  fx(t11.yards + 0.05, 'sparkle', () => LW(MP.x, MP.y + 0.12, MP.z + 0.05), 0.55); }

// ================================================================ [12] the boast and the dribble
const t12 = { boast: wt(12, 'boasting', 0.12), monster: wt(12, 'monster', 0.32), kick: wt(12, 'kick', 0.44), that: wt(12, 'that', 0.5), reached: wt(12, 'reached', 0.63), edge: wt(12, 'edge', 0.74), box: wt(12, 'box', 0.83) };
const KP = PM.kicker, B0 = PM.ballAt, BE = PM.boxEdge, rollT = t12.edge + 0.2 - (t12.kick + 0.03), rollD = B0.z - BE.z;
const rollS = (t) => { const u = clamp((t - t12.kick - 0.03) / rollT); return rollD * (1 - (1 - u) * (1 - u)); };
const fball = (t) => { const s = rollS(t); showAt(FBALL, PW(B0.x - 0.02 * s, 0.11 + 0.08 * bump(t, [t12.kick + 0.03], 0.25), B0.z - s), -s / 0.11, 0, 0); };
const kickerPose = (t, ex) => { const k = ease(t12.kick - 0.22, t12.kick, t), back = ease(t12.kick - 0.45, t12.kick - 0.2, t) * (1 - k), wide = ease(t12.boast - 0.2, t12.boast + 0.1, t) * (1 - ease(t12.monster - 0.15, t12.monster, t)), fist = ease(t12.monster - 0.15, t12.monster + 0.05, t) * (1 - ease(t12.kick - 0.5, t12.kick - 0.3, t));
  const rel = 1 - ease(t12.kick + 0.15, t12.kick + 0.5, t);
  pose(KICK, PW(KP.x, 0, KP.z), PI, 'idle', ex, t, { tilt: 0.06 * Math.sin(t * 3) + 0.05 * wide, lean: -0.08 * wide + 0.08 * back - 0.06 * k, dy: 0.03 * bump(t, [t12.monster - 0.05], 0.35),
    fr: [0.11, 0.05 + 0.25 * back + 0.18 * k * rel, -0.32 * back + 0.5 * k * rel],
    L: () => KICK.root.localToWorld(V(lerp(lerp(-0.3, -0.72, wide), -0.3, fist), lerp(lerp(1.0, 1.55, wide), 1.6, fist) + 0.05 * Math.sin(t * 9) * fist, 0.2)), R: () => KICK.root.localToWorld(V(lerp(lerp(0.3, 0.72, wide), 0.3, fist), lerp(lerp(1.0, 1.55, wide), 1.6, fist) + 0.05 * Math.sin(t * 9 + 1) * fist, 0.2)) }); };
const matesPose = (t, shrug) => MATES.forEach((c, i) => { const m = PM.mates[i]; pose(c, PW(m.x, 0, m.z), PI + (i - 1) * 0.25, shrug > 0.5 ? 'shrug' : 'idle', [[-9, 'happy'], [t12.kick + 0.3, 'surprised'], [t12.edge + 0.1 * i, i === 1 ? 'laugh' : 'sceptical']], t + i * 0.4, { tilt: 0.05 * Math.sin(t * 2.4 + i), dy: 0.008 * Math.sin(t * 5 + i) }); });
{ const a = TB(12) - 0.04, b = t12.that - 0.04;
  shot(a, 'pitch', camT(a, (t) => arcC(PW, t, a, b, [KP.x + 0.05, 0.95, KP.z - 0.3], [KP.x + 0.7, 1.3, KP.z - 3.4], 0.16, 0.08, { fov: 44 }), 'ms'), (u, t) => {
    fball(t); kickerPose(t, [[-9, 'smug'], [t12.boast, 'laugh'], [t12.monster, 'grin'], [t12.kick - 0.2, 'focus']]); matesPose(t, 0);
  }, O({ place: 'b_pitch', xf: true, focusOn: KICK }));
  fx(t12.kick + 0.03, 'impact', () => PW(B0.x, 0.15, B0.z), 0.55); }
{ const a = t12.that - 0.04, b = TB(13) - 0.04;
  shot(a, 'pitch', camT(a, (t) => arcC(PW, t, a, b, [BE.x, 0.45, BE.z + 3.0], [BE.x - 0.25, 0.5, BE.z - 2.7], 0.08, 0.05, { fov: 30 }), 'ms'), (u, t) => {
    fball(t); kickerPose(t, [[-9, 'focus'], [t12.reached, 'worried'], [t12.edge + 0.1, 'sad']]); matesPose(t, ease(t12.edge - 0.1, t12.edge, t));
  }, O({ place: 'b_pitch', focusOn: KICK, dofType: 'ws' }));
  fx(t12.box + 0.02, 'sparkle', () => PW(BE.x, 0.32, BE.z), 0.5); }

// ================================================================ [13] the museum
const t13 = { club: wt(13, 'club', 0.18), sits: wt(13, 'sits', 0.3), golf: wt(13, 'golf', 0.45), museum: wt(13, 'museum', 0.57), America: wt(13, 'America', 0.75) };
const CI = UM.caseIn, CLQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, -PI / 2 - 0.04, 'XYZ'));
const clubInCase = () => { CLUB2.visible = true; CLUB2.userData.head(1); CLUB2.quaternion.copy(CLQ); CLUB2.scale.setScalar(1); CLUB2.position.copy(UW(CI.x + 0.4, CI.y + 0.15, CI.z - 0.05)); CLUB2.updateMatrixWorld(true); };
X.INSIDE.push(() => (CLUB2.visible ? { item: CLUB2, container: MU.userData.glass } : null));
const visitors = (t, o = {}) => { const [vm, vw, vk] = VIS, l = o.lean ?? 1, v0 = UM.visitors[0], v1 = UM.visitors[1], v2 = UM.visitors[2];
  pose(vm, UW(v0.x, 0, v0.z), 0.1 + 0.14 * Math.sin(t * 1.7), 'idle', [[-9, 'focus'], [t13.club + 0.1, 'surprised'], [t13.museum, 'happy']], t, { lean: 0.15 * l + 0.05 * Math.sin(t * 2.4), nod: 0.1 * l + 0.03 * Math.sin(t * 3.1), tilt: 0.12 * Math.sin(t * 1.9), R: o.point ? (() => UW(0.05 + 0.09 * Math.sin(t * 7), UM.CY + 0.82 + 0.05 * Math.sin(t * 5), v0.z + 0.5)) : null, L: () => UW(v0.x - 0.15, UM.CY + 0.68, v0.z + 0.5) });
  pose(vw, UW(v1.x, 0, v1.z), -0.12 - 0.2 * Math.sin(t * 1.5 + 0.7), 'idle', [[-9, 'kind'], [t13.sits, 'happy'], [t13.America - 0.1, 'laugh']], t, { lean: 0.16 * l + 0.08 * Math.sin(t * 2.6 + 0.5), nod: 0.06, tilt: 0.12 * Math.sin(t * 2.2 + 1), dy: 0.025 * (o.laugh || 0) * Math.abs(Math.sin(t * 9)) });
  vk.root.scale.setScalar(0.68); const sw = o.swing || 0, a = Math.sin((t - t13.golf) * 6) * sw;
  pose(vk, UW(v2.x, 0.13 * sw * Math.abs(Math.sin((t - t13.golf) * 4.4)), v2.z), -0.5 + 0.45 * a, 'idle', [[-9, 'happy'], [t13.golf, 'grin']], t, { tilt: 0.06 * Math.sin(t * 3) + 0.1 * a, lean: 0.12 * a, R: () => vk.root.localToWorld(V(0.18 + 0.42 * a, 0.85 + 0.25 * Math.abs(a) * sw + 0.2 * (1 - sw), 0.32)), L: () => vk.root.localToWorld(V(-0.3, 0.95, 0.12)) }); vk.root.scale.setScalar(0.68); vk.root.updateMatrixWorld(true); };
{ const a = TB(13) - 0.04, b = t13.golf - 0.04;
  shot(a, 'museum73', camT(a, (t) => arcC(UW, t, a, b, [CI.x, CI.y - 0.05, CI.z - 0.35], [CI.x + 0.4, CI.y + 1.3, CI.z + 1.7], 0.16, 0.1, { fov: 44 }), 'ms'), (u, t) => { clubInCase(); visitors(t, { lean: ease(a, t13.sits, t) }); }, O({ place: 'b_museum', xf: true, focusOn: VIS[0] })); }
{ const a = t13.golf - 0.04, b = TB(14) - 0.04;
  shot(a, 'museum73', camT(a, (t) => arcC(UW, t, a, b, [0.55, 0.85, -0.6], [0.85, 1.5, 3.9], -0.05, 0.04, { fov: 44 }), 'ms'), (u, t) => { clubInCase(); visitors(t, { lean: 0.6, swing: ease(t13.golf, t13.golf + 0.25, t), point: true, laugh: ease(t13.America - 0.2, t13.America, t) }); }, O({ place: 'b_museum', focusOn: VIS[2], dofType: 'ws' }));
  fx(t13.museum + 0.05, 'sparkle', () => UW(CI.x + 0.3, CI.y + 0.4, CI.z + 0.1), 0.5); }

// ================================================================ [14] back on the moon: would you have let him?
{ const a = TB(14) - 0.04, z = DUR, tk = wt(14, 'take', 0.6);
  shot(a, 'moon', camT(a, (t) => arcC(MW, t, a, z + 0.3, [SHEPP.x + 0.05, 1.6, SHEPP.z + 0.1], [SHEPP.x - 0.35, 1.55, SHEPP.z + 2.3], 0.14, 0.16, { fov: 38 }), 'ms'), (u, t) => {
    const up = ease(a, a + 0.55, t);
    pose(SHEP, MW(SHEPP.x, 0, SHEPP.z), -0.05 + 0.12 * Math.sin(t * 1.8), 'idle', [[-9, 'grin'], [tk, 'smug']], t, { tilt: 0.12 * Math.sin(t * 2.6), dy: 0.015 * Math.sin(t * 4),
      R: () => SHEP.root.localToWorld(V(0.32, lerp(1.0, 1.45, up) + 0.08 * Math.sin(t * 4), lerp(0.2, 0.42, up))), L: () => SHEP.root.localToWorld(V(-0.3, lerp(1.0, 1.32, up) + 0.06 * Math.sin(t * 4 + 1), lerp(0.2, 0.42, up))) });
    wearHelmet(SHEP, HS, 1); const rh = hand(SHEP, 'r'), lh = hand(SHEP, 'l'), d = lh.clone().sub(rh); d.y -= 0.35; d.normalize();
    CLUB.visible = true; CLUB.userData.head(1); CLUB.scale.setScalar(1); CLUB.quaternion.setFromUnitVectors(V(0, -1, 0), d); const g = CLUB.userData.grip.clone().applyQuaternion(CLUB.quaternion); CLUB.position.copy(rh).sub(g); CLUB.updateMatrixWorld(true);
  }, O({ ...MOONO, xf: true, focusOn: SHEP }));
  CHIPS.push([wt(14, 'Would', 0.02), DUR + 1, 'WOULD YOU HAVE LET HIM?']); }

P73.B = { MOON, MC, DG, LB, PT, MU };
}
