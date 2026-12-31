// Ep 077 shots, beats 0-4 (0 to TB(5) = 24.43 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event is
// keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act starts with
// reset() (talk, rotations, props, screens, stacks), so frames do not depend on render order. Every hold has a camera move AND people, boxes or
// screens moving. Sets, cast and props: prototypes/ricks-look/pizza2018.js (Z). 3D people (people3d.js): hand targets are given in world space
// through loc() with k2cam 0; walks go through walkLin(), which primes people3d's pace so the gait never depends on the first frame drawn.
// Tattoos are painted into the people's own skin textures (Z.skin): they bend with the limb. X.inkFrame(t, si) (called by the page after
// P3.settle) sets every tattoo for the frame from the shot's `ink: (t) => ({ customer: k, customerF: fresh, q0, q1, q2 })`; default fully inked.
// [0] A0a FRAME 1: close on THE CUSTOMER in the tattoo chair, a pizza box on his lap, the PIZZA ROCKET logo being inked on his forearm (ink line
//     sweeping round from frame 1, the machine buzzing, the artist's gloved hand only).  A0b ('hundred') he lifts the fresh tattoo to the lens,
//     grinning, while three stacks of pizza boxes shoot up behind him.  A0c ('It') insert: the wall calendar flips DAY 1..5; STOP stamp on 'five'.
// [1] (RUSSIA 2018) A1a (crossfade) the street, late summer: a waitress unrolls the TATTOO = 100 PIZZAS A YEAR poster inside the PIZZA ROCKET
//     window; the customer walks up, stops, turns to us grinning.  A1b ('Get') beside the poster: he points at it, then taps his forearm.
//     A1c ('post') over his shoulder: he photographs the tattoo, flash, POSTING..., POSTED!  A1d ('to', crossfade) the pizzeria counter: boxes
//     drop onto the stack, "x100 / YEAR" counts up, he cheers.
// [2] A2a ('Every') the calendar over the counter flips through a century, 2018 ... 2118; the cook gapes up at it.  A2b ('They') the waitress
//     draws a red line over SEP-OCT on the year planner; PLANNED: 2 MONTHS on 'months'.
// [3] A3a (crossfade) the queue outside the tattoo studio in gold evening light, shuffling forward, faces to us.  A3b ('The', crossfade) inside:
//     a woman lifts her fresh forearm tattoo; the camera glides to the next chair, where the artist inks a shin on 'legs'.  A3c ('anywhere') a
//     man on a low stool, head bowed, the logo on the back of his neck; the artist turns to the lens: "Next!" (mouth.json 'artist').
// [4] A4a (crossfade) the customer at a pizzeria table, open box, steam, phone in hand, grinning as it buzzes.  A4b ('flooded') the phone: the
//     pizzarocket page fills with tattoo photos, the count racing, hearts popping.
// Registered EARLY on X.P077 for shots_b.js: { Z (module), logo (ctx, cx, cy, r) => void, sets { STUDIO, STREET, PIZZ }, names { studio,
//   street, pizzeria }, cast { CUSTOMER, ARTIST, STAFF [2], QUEUE [8], all }, skins { customer, artist, q0, q1, q2 } (Z.skin handles),
//   tattoo { customer: id } (S.at(id, X, Y) -> skin point), INKS [{ name, S, id }] (push your own), props { LAPBOX, OPENBOX, STACKS [3], PHONE,
//   MACHINE, POSTER, MARKER, COUNT (x100 popCard) }, helpers { reset, W, tw, sw, pw, dolly, camT, wt, O, E, loc, walkLin, stand, sit, put,
//   hand, pop, fwdOf, rightOf, lin, inkCustomer, artistInk, machineOn, stub }, T (times), bounds (shot bounds) }
import * as Z from '../../prototypes/ricks-look/pizza2018.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam, P3 } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P077 = X.P077 || {}); PA.Z = Z; PA.logo = (x, cx, cy, r) => Z.drawLogo(x, cx, cy, r);
Object.assign(X.LOOK, Z.looks(THREE)); X.makeEnv();
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 38, e = false) => { let k = lin(ta, tb, t); if (e) k = k * k * (3 - 2 * k); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0));
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const fwdOf = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), rightOf = (yaw) => V(Math.cos(yaw), 0, -Math.sin(yaw));
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };
const h01 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- sets (registered first, so B can build on them)
const STUDIO = X.SETS.studio77 || X.addSet('studio77', await Z.studio(THREE, X.A));
const STREET = X.SETS.street77 || X.addSet('street77', await Z.street(THREE, X.A));
const PIZZ = X.SETS.pizzeria77 || X.addSet('pizzeria77', await Z.pizzeria(THREE, X.A));
const Wof = (G) => (x, y, z) => wp(G, V(x, y, z));
const tw = Wof(STUDIO), sw = Wof(STREET), pw = Wof(PIZZ);
const TM = STUDIO.userData.marks, SM = STREET.userData.marks, PM = PIZZ.userData.marks;
const SCAL = STUDIO.userData.calendar, PCAL = PIZZ.userData.calendar, PLAN = PIZZ.userData.planner, PSTACK = PIZZ.userData.stack;
PA.sets = { STUDIO, STREET, PIZZ }; PA.names = { studio: 'studio77', street: 'street77', pizzeria: 'pizzeria77' };

// ---------------------------------------------------------------- cast (3D people, generic faces, not likenesses)
await Z.loadCast(THREE, P3, ['customer', 'artist', 'staff:*', 'queue:*']);
const mkp = (role, o) => X.addCast(Z.person(THREE, X.makeSticky, P3, role, o));
const CUSTOMER = mkp('customer'), ARTIST = mkp('artist'), STAFF = [0, 1].map(i => mkp('staff', { i })), QUEUE = [0, 1, 2, 3, 4, 5, 6, 7].map(i => mkp('queue', { i }));
const ALL = [CUSTOMER, ARTIST, ...STAFF, ...QUEUE];
PA.cast = { CUSTOMER, ARTIST, STAFF, QUEUE, all: ALL };
// tattoos and gloves, painted into the skin textures (bind-space dirs: +x the person's left, -y front, +z up)
const SKC = Z.skin(THREE, CUSTOMER, { res: 2048 }), TAT = SKC.add({ bone: 'L_Forearm', at: 0.5, size: 0.105, dir: [1, 0, 0], rot: 0 });
const SKA = Z.skin(THREE, ARTIST, { res: 1024, gloves: '#16171d' }); SKA.add({ bone: 'L_UpperArm', child: 'L_Forearm', at: 0.6, size: 0.07, dir: [1, 0, 0], art: Z.flashArt(1), stat: true, match: /L_UpperArm/ }); SKA.add({ bone: 'R_UpperArm', child: 'R_Forearm', at: 0.6, size: 0.07, dir: [-1, 0, 0], art: Z.flashArt(0), stat: true, match: /R_UpperArm/ });
const SKQ0 = Z.skin(THREE, QUEUE[0], { res: 1024 }), TQ0 = SKQ0.add({ bone: 'L_Forearm', at: 0.5, size: 0.08, dir: [1, 0, 0] });
const SKQ1 = Z.skin(THREE, QUEUE[1], { res: 1024 }), TQ1 = SKQ1.add({ bone: 'R_Calf', at: 0.22, size: 0.09, dir: [0, -1, 0], match: /R_Calf/ });
const SKQ2 = Z.skin(THREE, QUEUE[2], { res: 1024 }), TQ2 = SKQ2.add({ bone: 'Neck', child: 'Head', at: 0.1, size: 0.07, dir: [0, 1, 0], match: /Neck|Head|Spine2/ });
const INKS = [{ name: 'customer', S: SKC, id: TAT }, { name: 'q0', S: SKQ0, id: TQ0 }, { name: 'q1', S: SKQ1, id: TQ1 }, { name: 'q2', S: SKQ2, id: TQ2 }];
const SKINS = [SKC, SKA, SKQ0, SKQ1, SKQ2];
X.inkFrame = (t, si) => { const s = X.S[si], m = (s && s.ink && s.ink(t)) || {}; for (const e of PA.INKS) { e.S.set(e.id, m[e.name] ?? 1); e.S.fresh(e.id, m[e.name + 'F'] ?? 0); } for (const S of new Set(PA.INKS.map(e => e.S))) S.flush(); };
PA.skins = { customer: SKC, artist: SKA, q0: SKQ0, q1: SKQ1, q2: SKQ2 }; PA.tattoo = { customer: TAT, q0: TQ0, q1: TQ1, q2: TQ2 }; PA.INKS = INKS; void SKINS;

// ---------------------------------------------------------------- props
const P_ = (o) => X.addProp(o);
const LAPBOX = P_(Z.pizzaBox(THREE)), OPENBOX = P_(Z.pizzaBox(THREE, { open: true })), STACKS = [0, 1, 2].map(() => P_(Z.boxStack(THREE, 40)));
const PHONE = P_(Z.phone(THREE)), MACHINE = P_(Z.machine(THREE)), POSTER = P_(Z.poster(THREE));
const COUNT = P_(Z.popCard(THREE, 'x100 / YEAR', { w: 900, h: 220, px: 120, size: 0.16 }));
const MARKER = P_((() => { const g = new THREE.Group(); g.name = 'marker'; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.12, 12), X.std('#f4f2ec', { roughness: 0.5 })); b.position.y = 0.07; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.009, 0.016, 12), X.std('#d8261c', { roughness: 0.4 })); c.position.y = 0.006; g.add(b, c); g.traverse(o => { o.castShadow = true; o.userData.noCheck = true; }); return g; })());
const MYPROPS = [LAPBOX, OPENBOX, ...STACKS, PHONE, MACHINE, POSTER, COUNT, MARKER];
X.INSIDE = X.INSIDE || [];
X.INSIDE.push(() => (OPENBOX.visible ? { item: OPENBOX.userData.pizza, container: OPENBOX.userData.inner } : null));
PA.props = { LAPBOX, OPENBOX, STACKS, PHONE, MACHINE, POSTER, MARKER, COUNT };

// every act starts from a clean state: no talk, no leftover rotations, props at rest, screens and stacks reset (all cast, B's too)
const reset = () => { for (const c of X.CAST) { if (c.setTalk) c.setTalk(null); if (c.head) c.head.rotation.set(0, 0, 0); if (c.body) c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); c.seat = null; }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  SCAL.userData.set({ head: 'DAY', big: 1 }); PCAL.userData.set({ head: 'YEAR', big: 2018 }); PLAN.userData.set({}); PSTACK.userData.show(4); STACKS.forEach(s => s.userData.show(40)); OPENBOX.userData.lid(1);
  PHONE.userData.set({}); POSTER.userData.roll(1); COUNT.userData.pop(0); MACHINE.userData.buzz(0, 0); };
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
// walkTo with a linear pace (071's fix): two fixed calls teach people3d the walk's speed first, whatever frame comes first
const ilin = (f) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(f, 1e-4, 1 - 1e-4)) / 3);
const walkLin = (c, A_, B_, f, vel, ry, ex, t, o = {}) => { const D = A_.distanceTo(B_), d = 0.01 * vel / D, q = { k2cam: 0.3, ...o, run: !!o.run }, pose = o.pose || 'walk';
  c.walkTo(cam, A_, B_, 0.5, 0, 1, ry, pose, ex, -1000, q); c.walkTo(cam, A_, B_, 0.5 + d, 0, 1, ry, pose, ex, -999.99, q); c.walkTo(cam, A_, B_, ilin(f), 0, 1, ry, pose, E(ex), t, q); };
// a person standing at p facing yaw with world hand targets L (hl: the person's RIGHT hand, at their -x) / R (hr: their LEFT hand)
const stand = (c, p, yaw, pose, ex, t, o = {}) => { const q = { k2cam: 0, look3d: o.look ?? 0.7, still: true, grip: o.grip ?? 0.5, ...o }; if (o.L) q.hl = loc(p, yaw, o.L); if (o.R) q.hr = loc(p, yaw, o.R); delete q.L; delete q.R; delete q.look; c.place(cam, p, yaw, pose, E(ex), t, q); return c; };
// sitting: people3d takes a seated person's hand spots from the flat puppet, which lands them up to 0.3 m low; three passes aim off by the miss
const sit = (c, p, yaw, seat, ex, t, o = {}) => { const q = { seat, k2cam: 0, look3d: o.look ?? 0.6, still: true, grip: o.grip ?? 0.45, ...o }; delete q.L; delete q.R; delete q.look; delete q.seatObj;
  let aL = o.L && o.L.clone(), aR = o.R && o.R.clone();
  for (let it = 0; it < 3; it++) { if (aL) q.hl = loc(p, yaw, aL); if (aR) q.hr = loc(p, yaw, aR); c.place(cam, p, yaw, 'sit', E(ex), t, q); if (it === 2) break;
    if (aL) aL.add(o.L.clone().sub(c.handWorld('l'))); if (aR) aR.add(o.R.clone().sub(c.handWorld('r'))); }
  if (o.seatObj) { c.seat = o.seatObj; X.SEAT.set(c, o.seatObj); } return c; };
const faceTo = (o, p) => { o.lookAt(p); o.updateMatrixWorld(true); return o; };
// the tattoo machine with its needle on a world point, its body leaning back along axis; returns the grip point for the artist's right hand
const machineOn = (tip, axis, t, buzz = 1) => { MACHINE.visible = true; MACHINE.position.copy(tip); MACHINE.quaternion.setFromUnitVectors(V(0, 1, 0), axis.clone().normalize()); MACHINE.userData.buzz(t, buzz); MACHINE.updateMatrixWorld(true); return MACHINE.localToWorld(V(0, 0.07, 0)); };

// ---------------------------------------------------------------- key times and shot bounds (cut on words, every shot >= 1.2 s)
const T = { hundred0: wt(0, 'hundred', 0.4), It0: wt(0, 'It', 0.78), stop0: wt(0, 'stop', 0.83), five0: wt(0, 'five', 0.93), days0: wt(0, 'days', 0.96),
  b1: TB(1), Russia1: wt(1, 'Russia', 0.25), offer1: wt(1, 'offer', 0.36), Get1: wt(1, 'Get', 0.44), logo1: wt(1, 'logo', 0.48), tattooed1: wt(1, 'tattooed', 0.52), post1: wt(1, 'post', 0.62), photo1: wt(1, 'photo', 0.66), win1: wt(1, 'win', 0.74), to1: wt(1, 'to', 0.78), hundred1: wt(1, 'hundred', 0.82), pizzas1: wt(1, 'pizzas', 0.89), year1: wt(1, 'year', 0.95),
  b2: TB(2), hundred2: wt(2, 'hundred', 0.27), They2: wt(2, 'They', 0.5), planned2: wt(2, 'planned', 0.56), two2: wt(2, 'two', 0.78), months2: wt(2, 'months', 0.9),
  b3: TB(3), queued3: wt(3, 'queued', 0.07), The3: wt(3, 'The', 0.34), arms3: wt(3, 'arms', 0.51), legs3: wt(3, 'legs', 0.58), anywhere3: wt(3, 'anywhere', 0.66), see3: wt(3, 'see', 0.8), Next3: wt(3, 'Next', 0.88),
  b4: TB(4), photos4: wt(4, 'photos', 0.33), flooded4: wt(4, 'flooded', 0.48), page4: wt(4, 'page', 0.8), b5: TB(5) };
const B = { a0: 0, b0: T.hundred0 - 0.06, c0: T.It0 - 0.06, a1: T.b1 - 0.02, b1: T.Get1 - 0.06, c1: T.post1 - 0.06, d1: T.to1 - 0.06, a2: T.b2 - 0.04, b2: T.They2 - 0.06,
  a3: T.b3 - 0.04, b3: T.The3 - 0.06, c3: T.anywhere3 - 0.06, a4: T.b4 - 0.04, b4: T.flooded4 - 0.06, end: T.b5 - 0.04 };
PA.T = T; PA.bounds = B;

// ================================================================ the studio chair: the customer with his forearm on the board (A0a, A0b; B8)
const CH = tw(0, 0, -1.0), CHY = 0, SEAT = TM.seatY, CHAIR = STUDIO.userData.chairA;
const lapBox = () => put(LAPBOX, tw(0.0, 0.705, -0.72), [0, 0.04, 0]);
const custChair = (t, ex, o = {}) => { const arm = o.arm || tw(0.41, 0.99, -0.5), rh = o.rh || tw(-0.1, 0.78, -0.62);
  sit(CUSTOMER, CH, CHY, SEAT, ex, t, { R: arm, L: rh, look: o.look ?? 0.55, grip: o.grip ?? 0.25, seatObj: CHAIR }); };
// the artist on his stool beside the board, the machine on the tattoo's ink front (X, Y in logo coords), his left hand stretching the skin
const ASP = tw(TM.stool.x, 0, TM.stool.z), AST = tw(1.08, 0, -0.8), AY = Math.atan2(0.4 - 1.08, -0.72 + 0.8);
const artistInk = (t, k, ex, o = {}) => { const a = -PI / 2 + 2 * PI * clamp(k < 0.6 ? k / 0.6 : (k - 0.6) / 0.4), rr = k < 0.6 ? 0.44 : 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t * 13));
  const q = SKC.at(TAT, rr * Math.cos(a), -rr * Math.sin(a)), toA = AST.clone().add(V(0, 1.3, 0)).sub(q.p).normalize(), axis = q.n.clone().multiplyScalar(0.75).addScaledVector(toA, 0.65).add(V(0, 0.25, 0));
  const tip = q.p.clone().addScaledVector(q.n, 0.002 + 0.0015 * Math.abs(Math.sin(t * 40))), grip = machineOn(tip, axis, t, o.buzz ?? 1), stretch = SKC.at(TAT, 0, -0.85);
  stand(ARTIST, AST, AY, 'idle', ex, t, { L: grip, R: stretch.p.clone().addScaledVector(stretch.n, 0.03), look: o.look ?? 0.25, grip: 0.7 }); return q; };
const inkK = (t) => 0.25 + 0.65 * ease(0, B.b0 + 0.05, t);   // the hook: ink line visible from frame 1, outline done by ~1.3 s, colour going in

// ================================================================ [0] the hook
{ const a = B.a0, b = B.b0, c = B.c0, z = B.a1;
  // A0a: frame 1, ONE person: the customer, the machine buzzing on his forearm, the logo's outline sweeping round; a wince, then the grin
  shot(a, 'tattoo', camT(a, (t) => dolly(tw, t, a, b, [1.16, 1.42, 0.12], [1.08, 1.41, 0.04], [0.34, 1.12, -0.77], [0.34, 1.13, -0.77], 44)), (u, t) => {
    custChair(t, [[-9, 'focus'], [0.45, 'pain'], [0.95, 'focus'], [1.55, 'grin']], { look: 0.45 + 0.35 * ease(1.3, 1.8, t) }); lapBox();
    artistInk(t, inkK(t), 'focus'); }, O({ place: 'studio77', half: 2.5, focusOn: CUSTOMER, ink: (t) => ({ customer: inkK(t), customerF: 0.5 }) }));
  // A0b: he lifts the fresh tattoo to the lens, grinning; three stacks of pizza boxes shoot up behind him (about 100 boxes)
  const up = (t) => ease(b, b + 0.45, t), stk = (i, t) => 40 * ease(b + 0.15 + 0.22 * i, c + 0.25 + 0.15 * i, t);
  shot(b, 'tattoo', camT(b, (t) => dolly(tw, t, b, c, [0.18, 1.3, 1.25], [0.12, 1.28, 0.95], [0.08, 1.2, -1.2], [0.08, 1.22, -1.2], 40)), (u, t) => {
    const k = up(t), w = 0.05 * Math.sin(t * 5.5), arm = tw(0.41, 0.99, -0.5).lerp(tw(-0.1 + w, 1.15 + 0.6 * w, -0.66), k);
    custChair(t, [[-9, 'happy'], [b + 0.3, 'grin'], [T.hundred0 + 0.9, 'laugh']], { arm, rh: tw(-0.12 - 0.1 * k, 0.78, -0.62), look: 0.85 }); lapBox();
    [[-0.55, -2.05], [0.6, -2.1], [0.05, -2.55]].forEach(([x, zz], i) => { put(STACKS[i], tw(x, 0, zz), [0, 0.2 * i, 0]); STACKS[i].userData.show(stk(i, t)); });
    const ay = Math.atan2(-0.82, 0.06) + 0.9, af = V(Math.sin(ay), 0, Math.cos(ay)), ar = V(-Math.cos(ay), 0, Math.sin(ay));   // hands on his thighs, relative to his facing
    sit(ARTIST, ASP, ay, TM.stoolY, [[-9, 'happy']], t, { look: 0.3, L: ASP.clone().addScaledVector(af, 0.3).addScaledVector(ar, 0.14).add(V(0, 0.62, 0)), R: ASP.clone().addScaledVector(af, 0.3).addScaledVector(ar, -0.14).add(V(0, 0.62, 0)), seatObj: STUDIO.userData.stools[0] }); },
    O({ place: 'studio77', half: 3, focusOn: CUSTOMER, ink: () => ({ customer: 1, customerF: 0.5 }) }));
  fx(b + 0.5, 'sparkle', () => SKC.centre(TAT).p.add(V(0, 0.05, 0.05)), 0.5);
  // A0c: insert: the calendar on the studio wall flips DAY 1 .. DAY 5; the STOP stamp slams down on 'five'
  const flips = [c + 0.1, c + 0.3, c + 0.5, c + 0.7], st = T.five0 - 0.02;
  shot(c, 'tattoo', camT(c, (t) => dolly(tw, t, c, z, [1.5, 1.56, -1.78], [1.56, 1.58, -2.02], [1.65, 1.6, -2.96], [1.65, 1.6, -2.96], 38), 'insert'), (u, t) => {
    const n = flips.filter(q => t >= q).length, f = n < 4 ? clamp((t - flips[n] + 0.18) / 0.18) : 0, cur = n + 1, prevK = n < 4 && t > flips[n] - 0.18;
    SCAL.userData.set({ head: 'DAY', big: prevK ? cur + 1 : cur, prev: cur, flip: prevK ? f : 0, stamp: clamp((t - st) / 0.16), sub: 'SEPTEMBER 2018' }); }, O({ place: 'studio77', half: 2, focusOn: null, dofType: 'insert', kicks: [[T.five0, 1.2]] }));
  fx(st + 0.12, 'impact', () => tw(1.65, 1.6, -2.85), 0.55);
}

// ================================================================ [1] the offer: Russia 2018
{ const a = B.a1, b = B.b1, c = B.c1, d = B.d1, z = B.a2;
  const PST = sw(-7.6, 1.6, -0.22), WA = sw(-7.05, 0, -0.54), roll = (t) => 0.08 + 0.92 * ease(a + 0.05, a + 1.1, t);
  const posterUp = (t) => { put(POSTER, PST); POSTER.userData.roll(roll(t)); };
  // the waitress inside the glass, holding the poster's right edge as it unrolls, then smoothing it
  const waitress = (t) => { const rk = roll(t), bot = PST.clone().add(V(0.3, -0.85 * rk, -0.02)), bl = ease(a + 0.85, a + 1.25, t), sm = Math.sin(t * 4.2) * bl;
    stand(STAFF[1], WA, 0.15, 'idle', [[-9, 'focus'], [a + 1.2, 'happy']], t, { L: PST.clone().add(V(0.3, -0.02, -0.03)), R: bot.add(V(0.02, 0.05, -0.02)).lerp(PST.clone().add(V(0.32, -0.45 + 0.05 * sm, -0.04)), bl), look: 0.4, grip: 0.4 }); };
  // A1a: the street; the poster unrolls in the window; he walks in from the right, stops, turns to us on 'offer'
  const CA = sw(-9.3, 0, 1.55), CB = sw(-7.3, 0, 1.1), arr = a + 1.65;
  shot(a, 'street', camT(a, (t) => dolly(sw, t, a, b, [-4.45, 1.5, 3.9], [-4.85, 1.48, 3.6], [-7.3, 1.35, 0.4], [-7.4, 1.35, 0.4], 40), 'ws'), (u, t) => {
    posterUp(t); waitress(t);
    if (t < arr) walkLin(CUSTOMER, CA, CB, lin(a - 0.1, arr, t), 2.05 / 1.75, Math.atan2(CB.x - CA.x, CB.z - CA.z), 'happy', t, { k2cam: 0.3 });
    else stand(CUSTOMER, CB, lerp(Math.atan2(CB.x - CA.x, CB.z - CA.z), -2.9, ease(arr, arr + 0.4, t)) + lerp(0, 3.3, ease(T.offer1 - 0.3, T.offer1 + 0.1, t)), 'idle', [[-9, 'surprised'], [T.offer1 - 0.1, 'grin']], t, { look: lerp(0.2, 0.9, ease(T.offer1 - 0.3, T.offer1, t)) });
    walker(QUEUE[4], t, a - 2, b + 2, sw(-12.5, 0, 2.9), sw(-3.0, 0, 3.1), 1.2, 'focus'); }, O({ place: 'street77', half: 6, xf: true, focusOn: CUSTOMER, dofType: 'ws' }));
  // A1b: beside the poster: he points at it ('logo'), then taps his forearm ('tattooed')
  const HP = sw(-6.8, 0, 0.62), HY = 0.42;
  shot(b, 'street', camT(b, (t) => dolly(sw, t, b, c, [-6.2, 1.52, 2.5], [-6.4, 1.5, 2.25], [-7.05, 1.35, 0.3], [-7.05, 1.36, 0.3], 40)), (u, t) => {
    posterUp(z); waitress(z + 1); const pt = ease(b + 0.05, T.logo1, t) * (1 - ease(T.tattooed1 - 0.2, T.tattooed1, t)), tap = ease(T.tattooed1 - 0.25, T.tattooed1, t), show = ease(T.tattooed1 + 0.1, T.tattooed1 + 0.5, t), arm = HP.clone().add(V(0.12 + 0.05 * show * Math.sin(t * 7), 1.18 + 0.1 * show, 0.32 + 0.16 * show)), tp = Math.abs(Math.sin((t - T.tattooed1) * 9)) * tap;
    const Rh = HP.clone().add(V(0.22, 0.95, 0.05)).lerp(arm, tap), Lh = HP.clone().add(V(-0.22, 0.96, 0.08)).lerp(sw(-7.3, 1.42, 0.22), pt).lerp(arm.clone().add(V(-0.06, 0.05 + 0.07 * tp, 0.02)), tap * (1 - 0.7 * show));
    stand(CUSTOMER, HP, HY, 'idle', [[-9, 'grin'], [T.logo1, 'happy'], [T.tattooed1, 'laugh']], t, { L: Lh, R: Rh, look: 0.9, grip: 0.3 }); }, O({ place: 'street77', half: 3, focusOn: CUSTOMER }));
  // A1c: over his shoulder: the phone over the forearm: the photo, a flash, POSTING..., POSTED!
  const shut = T.photo1 - 0.05;
  shot(c, 'street', camT(c, (t) => dolly(sw, t, c, d, [-7.18, 1.64, 0.66], [-7.14, 1.62, 0.7], [-6.7, 1.3, 1.02], [-6.7, 1.3, 1.02], 40), 'insert'), (u, t) => {
    posterUp(z); waitress(z + 1); const arm = HP.clone().add(V(0.16, 1.12, 0.38)), rise = 1 - ease(c - 0.05, c + 0.4, t), away = ease(shut + 0.55, d + 0.15, t), ph = HP.clone().add(V(0.06 + 0.005 * Math.sin(t * 3) - 0.08 * away, 1.36 + 0.01 * Math.sin(t * 2.3) - 0.18 * rise + 0.12 * away, 0.38 - 0.06 * away));
    const wob = ease(shut + 0.25, shut + 0.45, t); put(PHONE, ph); faceTo(PHONE, HP.clone().add(V(0.09 * wob * Math.sin(t * 7.5), 1.62 + 0.06 * wob * Math.cos(t * 6), 0.05))); const mode = t < shut ? 'camera' : 'post', up = ease(shut + 0.2, shut + 0.75, t);
    PHONE.userData.set({ mode, flash: Math.max(0, 1 - Math.abs(t - shut - 0.04) / 0.1), up });
    stand(CUSTOMER, HP, HY, 'idle', [[-9, 'focus'], [shut + 0.1, 'happy'], [shut + 0.8, 'grin']], t, { L: PHONE.localToWorld(V(-0.02, -0.035, -0.022)), R: arm, look: 0.15, grip: 0.65 }); }, O({ place: 'street77', half: 2, focusOn: null, dofType: 'insert' }));
  fx(shut + 0.02, 'flash', () => PHONE.getWorldPosition(V(0, 0, 0)).add(V(0, 0.02, 0.03)), 0.35);
  // A1d: the pizzeria counter: boxes drop onto the stack, "x100 / YEAR" counts up, he cheers on 'hundred'
  const ST0 = pw(PM.stack.x, PM.stack.y, PM.stack.z), BYP = pw(0.3, 0, 0.35), CK = pw(0.64, 0, -1.1), n100 = (t) => Math.round(100 * ease(d + 0.15, T.pizzas1 + 0.1, t));
  shot(d, 'pizzeria', camT(d, (t) => dolly(pw, t, d, z, [0.86, 1.55, 2.7], [0.8, 1.52, 2.45], [0.62, 1.42, -0.6], [0.65, 1.44, -0.6], 40)), (u, t) => {
    const m = 4 + 18 * ease(d - 0.1, z - 0.1, t), top = ST0.clone().add(V(0, PSTACK.userData.top(m) + 0.02, 0)); PSTACK.userData.show(m);
    const sl = 0.12 * Math.abs(Math.sin(t * 6.5)), hy = Math.min(top.y - 0.05, 1.38) + sl; stand(STAFF[0], CK, 0.25, 'idle', [[-9, 'happy'], [T.hundred1, 'laugh']], t, { L: V(top.x - 0.25, hy, top.z + 0.02), R: V(top.x - 0.08, hy - 0.03, top.z + 0.15), look: 0.6, grip: 0.3 });
    const ch = ease(T.hundred1 - 0.1, T.hundred1 + 0.25, t);
    const BY0 = BYP.clone().add(V(-0.31, 0, -0.45)), wf = lin(d - 0.35, d + 0.3, t);   // walks up toward the lens along his final facing (0.6), so the stop doesn't snap
    if (wf < 1) walkLin(CUSTOMER, BY0, BYP, wf, 0.55 / 0.65, Math.atan2(BYP.x - BY0.x, BYP.z - BY0.z), 'surprised', t, { k2cam: 0.4 });
    else { const yw = 0.6 + 0.2 * ch, fw = V(Math.sin(yw), 0, Math.cos(yw)), rt = V(-Math.cos(yw), 0, Math.sin(yw)), hk = ease(d + 0.3, T.hundred1 + 0.25, t), hb = 0.05 * Math.sin(t * 9) * hk;
      const hand = (sd) => BYP.clone().addScaledVector(rt, sd * (0.24 - 0.08 * hk)).addScaledVector(fw, 0.08 + 0.08 * hk).add(V(0, 0.92 + 0.85 * hk + hb, 0));
      stand(CUSTOMER, BYP, yw, 'idle', [[-9, 'surprised'], [T.hundred1 - 0.05, 'laugh']], t, { look: 0.8, L: hand(1), R: hand(-1), grip: 0.2 }); }
    put(COUNT, V(top.x - 0.5, Math.max(top.y + 0.22, 2.0), top.z + 0.25)); faceTo(COUNT, cam.position); COUNT.userData.pop(pop(d + 0.1, t, 0.2)); COUNT.userData.set(`x${n100(t)} / *YEAR*`); }, O({ place: 'pizzeria77', half: 3, xf: true, focusOn: CUSTOMER }));
  fx(T.pizzas1 + 0.12, 'sparkle', () => ST0.clone().add(V(0, PSTACK.userData.top(20) + 0.3, 0.06)), 0.5);
}

// ================================================================ [2] every year, for a hundred years; planned: two months
{ const a = B.a2, b = B.b2, z = B.a3, ST0 = pw(PM.stack.x, PM.stack.y, PM.stack.z);
  // A2a: the calendar flips through a century in jumps of eight years; the cook gapes up at it and points; the stack keeps growing
  const yr = (t) => { const e = ease(a + 0.15, T.They2 - 0.3, t) * 12.5, n = Math.floor(e), f = e - n; return { n, f: n >= 12.5 ? 0 : f }; };
  shot(a, 'pizzeria', camT(a, (t) => dolly(pw, t, a, b, [0.62, 1.45, 1.65], [0.6, 1.48, 1.35], [0.72, 1.85, -2.2], [0.72, 1.88, -2.2], 40)), (u, t) => {
    const { n, f } = yr(t), y = Math.min(2118, 2018 + 8 * n), nx = Math.min(2118, y + 8), fin = y >= 2118;
    PCAL.userData.set({ head: 'YEAR', big: fin ? 2118 : (f > 0.05 ? nx : y), prev: y, flip: fin ? 0 : f, sub: fin ? '100 YEARS!' : '' }); PSTACK.userData.show(12 + 6 * ease(a, z, t));
    const pt = ease(a + 0.25, a + 0.55, t), cp = pw(0.3, 0, -1.25), sh = 0.03 * Math.sin(t * 7);
    stand(STAFF[0], cp, 0.15, 'idle', [[-9, 'surprised'], [T.hundred2, 'shock']], t, { L: cp.clone().add(V(-0.3, 1.25 + 0.45 * pt + sh, 0.22)), R: cp.clone().add(V(0.22, 0.95, 0.15)), look: 0.75 }); }, O({ place: 'pizzeria77', half: 3, focusOn: STAFF[0] }));
  // A2b: the waitress draws a red line over SEP-OCT on the year planner; PLANNED: 2 MONTHS pops on 'months'
  const WP = pw(PM.plannerBy.x, 0, PM.plannerBy.z), WY = -0.45, ln = (t) => ease(T.planned2, T.two2 + 0.3, t);
  shot(b, 'pizzeria', camT(b, (t) => dolly(pw, t, b, z, [2.12, 1.56, 0.6], [2.66, 1.55, 0.05], [2.62, 1.5, -2.7], [3.1, 1.5, -2.7], 40)), (u, t) => {
    const k = ln(t); PLAN.userData.set({ k, label: ease(T.months2 - 0.05, T.months2 + 0.15, t) });
    const drawing = k > 0 && k < 1, tap = k >= 1 ? Math.abs(Math.sin((t - T.two2 - 0.3) * 9)) : 0;
    const tip = PLAN.localToWorld(PLAN.userData.pen(k)).add(V(0, (drawing ? 0.022 : 0.003) * Math.sin(t * 24), 0.004 + 0.07 * tap)), lift = k <= 0 ? 0.05 : 0, axis = V(0.35, -0.3, 1).normalize();
    put(MARKER, tip.clone().add(V(0, lift * 0.3, lift))); MARKER.quaternion.setFromUnitVectors(V(0, 1, 0), axis); MARKER.updateMatrixWorld(true);
    const td = ease(T.months2 - 0.25, T.months2 + 0.15, t); stand(STAFF[1], WP, WY + 0.12 * td, 'idle', [[-9, 'focus'], [T.months2 - 0.1, 'happy']], t, { L: MARKER.localToWorld(V(0, 0.075, 0)), R: WP.clone().add(V(0.15, 0.95, 0.12)).lerp(WP.clone().add(V(0.4, 1.45 + 0.06 * Math.sin(t * 9), 0.3)), td), look: 0.55 + 0.35 * td, grip: 0.7 });
    stand(STAFF[0], pw(-0.9, 0, -1.25), 0.4 + 0.15 * Math.sin(t * 3), 'idle', 'focus', t, { L: pw(-1.25, 1.02, -0.72), R: pw(-0.75 + 0.22 * Math.sin(t * 4.5), 1.02, -0.72 + 0.08 * Math.cos(t * 4.5)), look: 0.3 }); }, O({ place: 'pizzeria77', half: 3, focusOn: STAFF[1] }));
}

// ================================================================ [3] the queue, the tattoos, "Next!"
const walker = (c, t, ta, tb, A_, B_, vel, ex) => { const f = lin(ta, tb, t), dd = B_.clone().sub(A_); walkLin(c, A_, B_, f, vel, Math.atan2(dd.x, dd.z), ex, t); };
{ const a = B.a3, b = B.b3, c = B.c3, z = B.a4;
  // A3a: the queue on the pavement, everyone facing the studio door (toward the lens); a wave of small steps forward, front to back
  const POSES = ['idle', 'talk', 'sway', 'chin', 'idle', 'talk', 'attention', 'sway'], EXS = ['happy', 'kind', 'focus', 'happy', 'kind', 'focus', 'happy', 'bored'];
  const qAt = (i, t) => { const P0 = sw(SM.queue[i + 1].x, 0, SM.queue[i + 1].z), P1 = P0.clone().add(V(0.36, 0, 0)), ts = a + 0.02 + 0.16 * i, f = lin(ts, ts + 0.6, t); return { P0, P1, f, ts }; };
  shot(a, 'street', camT(a, (t) => dolly(sw, t, a, b, [5.7, 1.25, 2.75], [5.45, 1.22, 2.55], [1.4, 1.3, 1.1], [1.45, 1.3, 1.1], 40), 'ws'), (u, t) => {
    QUEUE.forEach((q, i) => { const { P0, P1, f } = qAt(i, t);
      if (f > 0 && f < 1) walkLin(q, P0, P1, f, 0.36 / 0.6, PI / 2, EXS[i], t, { k2cam: 0.5 }); else stand(q, f >= 1 ? P1 : P0, PI / 2 + 0.25 * Math.sin(i * 2.1), POSES[i], EXS[i], t, { look: 0.75 }); });
    walker(STAFF[0], t, a - 1.5, z, sw(7.5, 0, 3.0), sw(-1.5, 0, 3.05), 1.15, 'focus'); }, O({ place: 'street77', half: 6, xf: true, focusOn: QUEUE[0], dofType: 'ws', ink: () => ({ q0: 0, q1: 0, q2: 0 }) }));
  // A3b: inside: a woman in chair A lifts her fresh forearm tattoo; the camera glides left to chair B, where the artist (outer side) inks her right shin on 'legs'
  const CB = tw(TM.chairB.x, 0, TM.chairB.z), A3 = tw(TM.stool3.x, 0, TM.stool3.z), shin = (t) => SKQ1.at(TQ1, 0, 0), q1k = (t) => 0.55 + 0.45 * ease(b, T.legs3 + 0.3, t);
  shot(b, 'tattoo', camT(b, (t) => dolly(tw, t, b, c, [0.0, 1.32, 2.45], [-1.0, 1.27, 2.3], [-0.15, 0.95, -0.8], [-1.2, 0.88, -0.8], 46)), (u, t) => {
    const lift = ease(b, b + 0.4, t), arm = tw(0.41, 0.99, -0.5).lerp(tw(0.1 + 0.08 * Math.sin(t * 3.6), 1.14 + 0.06 * Math.sin(t * 2.7), -0.64), lift);
    sit(QUEUE[0], CH, 0, SEAT, [[-9, 'happy'], [T.arms3, 'grin']], t, { R: arm, L: tw(-0.15, 0.8, -0.65), look: 0.6, seatObj: CHAIR });
    sit(QUEUE[1], CB, 0, SEAT, [[-9, 'pain'], [T.legs3 - 0.1, 'grin']], t, { R: CB.clone().add(V(0.2, 0.74, 0.0)).lerp(CB.clone().add(V(0.24, 1.12 + 0.08 * Math.sin(t * 8), 0.18)), ease(T.legs3 - 0.5, T.legs3 - 0.1, t)), L: CB.clone().add(V(-0.2, 0.74 + 0.03 * Math.abs(Math.sin(t * 5)), 0.02)), look: 0.6, seatObj: STUDIO.userData.chairB });
    const q = shin(t), toA = A3.clone().add(V(0, 0.9, 0)).sub(q.p).normalize(), grip = machineOn(q.p.clone().addScaledVector(q.n, 0.002), q.n.clone().multiplyScalar(0.6).addScaledVector(toA, 1.2).add(V(0, 0.3, 0)), t);
    sit(ARTIST, A3, 0.2 * Math.atan2(q.p.x - A3.x, q.p.z - A3.z), TM.stoolY, 'focus', t, { L: grip, R: q.p.clone().add(V(-0.06, 0.14, 0.04)), look: 0.2, grip: 0.7, seatObj: STUDIO.userData.stools[2] }); },
    O({ place: 'studio77', half: 3, xf: true, focusOn: QUEUE[1], ink: (t) => ({ q0: 1, q0F: 0.5, q1: q1k(t), q1F: 0.6, q2: 0 }) }));
  // A3c: a man on the low stool, head bowed, the logo going on the back of his neck; the artist straightens, turns to the lens: "Next!"
  const NP = tw(TM.stool2.x, 0, TM.stool2.z), NY = -2.4, AP = tw(TM.stool2.x + 0.5, 0, TM.stool2.z - 0.3), turn = (t) => ease(T.Next3 - 0.35, T.Next3 - 0.05, t), tk = X.talk('artist');
  shot(c, 'tattoo', camT(c, (t) => dolly(tw, t, c, z, [0.42, 1.52, -0.12], [0.08, 1.47, -0.52], [-0.85, 1.15, -2.1], [-0.82, 1.22, -2.12], 40)), (u, t) => {
    const wn = 1 - ease(T.Next3 - 0.3, T.Next3, t); QUEUE[2].puppet.head.rotation.x = 0.5 * (1 - 0.6 * ease(T.Next3 + 0.1, T.Next3 + 0.5, t)) + 0.12 * Math.sin(t * 5) * wn;
    sit(QUEUE[2], NP, NY, 0.46, [[-9, 'pain'], [T.Next3 + 0.15, 'happy']], t, { L: NP.clone().add(V(-0.3, 0.6 + 0.07 * Math.abs(Math.sin(t * 6)) * wn, -0.05)), R: NP.clone().add(V(-0.05, 0.6, -0.3)), look: 0.1, seatObj: STUDIO.userData.stools[1] });
    const q = SKQ2.at(TQ2, 0, 0), k = turn(t), ay = Math.atan2(q.p.x - AP.x, q.p.z - AP.z), yaw = lerp(ay, 0.45, k);
    let grip; if (k < 0.5) grip = machineOn(q.p.clone().addScaledVector(q.n, 0.002), q.n.clone().multiplyScalar(0.7).add(V(0.25, 0.5, 0.2)), t, 1);
    else { const hp = AP.clone().add(V(-0.12, 1.42 + 0.03 * Math.sin(t * 9), 0.3)); grip = machineOn(hp.clone().add(V(0, -0.06, 0.02)), V(0.1, -1, 0.15).negate(), t, 1); }
    ARTIST.setTalk(tk); stand(ARTIST, AP, yaw, 'idle', [[-9, 'focus'], [T.Next3 - 0.25, 'angry'], [T.Next3 + 0.45, 'happy']], t, { L: grip, R: k < 0.5 ? q.p.clone().add(V(0.06 + 0.07 * Math.sin(t * 6), 0.05 + 0.03 * Math.cos(t * 6), 0.05)) : AP.clone().add(V(0.3, 1.05 + 0.25 * ease(T.Next3, T.Next3 + 0.2, t), 0.25)), look: lerp(0.2, 0.95, k), grip: 0.7 }); },
    O({ place: 'studio77', half: 3, focusOn: ARTIST, ink: (t) => ({ q0: 1, q1: 1, q2: 0.6 + 0.4 * ease(c, T.Next3 - 0.4, t), q2F: 0.6 }) }));
  fx(T.Next3 + 0.04, 'impact', () => ARTIST.head.getWorldPosition(V(0, 0, 0)).add(V(0.18, 0.2, 0.1)), 0.5);
}

// ================================================================ [4] the photos flood the page
{ const a = B.a4, b = B.b4, z = B.end, CP = pw(PM.chair.x, 0, PM.chair.z), BOXP = pw(2.32, PM.table.y + 0.02, 1.48);
  const feedN = (t) => 9 + 26 * ease(a + 0.2, z, t), hearts = (t) => [0, 1, 2, 3, 4, 5].map(i => { const t0 = a + 0.4 + 0.33 * i, k = clamp((t - t0) / 0.6); return [40 + 170 * h01(i * 3.3), 330 + 180 * h01(i * 5.1) - 70 * k, k > 0 && k < 1 ? 1 - k : 0]; });
  const feed = (t) => ({ mode: 'feed', n: feedN(t), scroll: Math.max(0, (Math.ceil(feedN(t) / 3) - 6) * 84), count: 120 + 260 * ease(a + 0.1, z, t), ping: Math.max(0, 1 - ((t * 3) % 1) / 0.3) * 0.6, pop: (feedN(t) % 1), hearts: hearts(t) });
  const phoneHand = (t, toCam) => { const up = toCam ? 1 : ease(a - 0.1, a + 0.55, t), wv = toCam ? 0.01 : 0.045; const ph = CP.clone().add(V(0.24 + wv * Math.sin(t * 4), 0.97 + 0.09 * up + wv * Math.sin(t * 5.3), -0.36)); put(PHONE, ph); faceTo(PHONE, toCam ? cam.position : CP.clone().add(V(0, 1.3, 0.05))); PHONE.userData.set(feed(t)); return PHONE.localToWorld(V(0.018, -0.04, -0.02)); };
  const table = (t) => { put(OPENBOX, BOXP, [0, PI / 2, 0]); OPENBOX.userData.lid(1); };
  // A4a: across the table: he grins at his phone as it keeps buzzing; open box, steam; the street bright in the window behind
  shot(a, 'pizzeria', camT(a, (t) => dolly(pw, t, a, b, [2.25, 1.36, 0.42], [2.3, 1.33, 0.62], [2.42, 1.16, 2.05], [2.42, 1.17, 2.05], 40)), (u, t) => {
    table(t); const g = phoneHand(t, false), bz = 0.008 * Math.sin(t * 60) * (((t * 3) % 1) < 0.3 ? 1 : 0); g.x += bz;
    sit(CUSTOMER, CP, PI, 0.46, [[-9, 'happy'], [a + 0.5, 'laugh'], [a + 1.0, 'grin']], t, { R: g, L: BOXP.clone().add(V(0.12, 0.1 + 0.03 * Math.sin(t * 3), 0.05)), look: 0.55, grip: 0.6, seatObj: PIZZ.userData.chairObj }); }, O({ place: 'pizzeria77', half: 3, xf: true, focusOn: CUSTOMER }));
  fx(a + 0.6, 'sparkle', () => SKC.centre(TAT).p.add(V(-0.32, -0.12, 0)), 0.5);   // right of the tattoo (on the phone it sat on his face)
  // A4b: the phone, held up to the lens across the table: the page fills with tattoo photos, the count racing toward hundreds, hearts popping
  shot(b, 'pizzeria', camT(b, (t) => dolly(pw, t, b, z, [2.7, 1.17, 1.42], [2.69, 1.16, 1.48], [2.64, 1.08, 1.79], [2.64, 1.08, 1.79], 36), 'insert'), (u, t) => {
    table(t); const g = phoneHand(t, true);
    sit(CUSTOMER, CP, PI, 0.46, 'grin', t, { R: g, L: BOXP.clone().add(V(0.12, 0.1, 0.05)), look: 0.3, grip: 0.6, seatObj: PIZZ.userData.chairObj }); }, O({ place: 'pizzeria77', half: 2, focusOn: null, dofType: 'insert' }));
}

// ---------------------------------------------------------------- a stand-in for B's shots until shots_b.js lands: the customer grinning in the chair
const stub = (t0, t1) => shot(t0, 'tattoo', camT(t0, (t) => dolly(tw, t, t0, t1, [0.25, 1.35, 0.9], [0.2, 1.33, 0.7], [0.08, 1.15, -1.0], [0.08, 1.16, -1.0], 40)), (u, t) => {
  custChair(t, 'grin', { arm: tw(0.3, 1.25 + 0.03 * Math.sin(t * 3), -0.62), look: 0.85 }); lapBox(); }, O({ place: 'studio77', half: 3, xf: true, focusOn: CUSTOMER }));
PA.helpers = { reset, W: Wof, tw, sw, pw, dolly, camT, wt, O, E, loc, walkLin, walker, stand, sit, put, faceTo, hand, pop, fwdOf, rightOf, lin, custChair, lapBox, artistInk, machineOn, stub };
}
