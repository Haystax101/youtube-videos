// Ep 034 shots, beats 0-6 (0 to TB(7)): the cold open (on the launch in the bay: the official in a top hat says "in you
// go", a big wave rears behind, you tip in and come up shivering), Athens 1896 (the beach, the band, the crowd, the
// temple hill), you with your Hungarian flag, no pool (the official shrugs at the sea), the launch carries you out, the
// finish line on the beach, the 13 C dip, the wave twice your height, the grease tin and the smearing, "it barely helps",
// the legend of the American (sepia storybook frame), the historian and the PROBABLY NOT stamp, the dive, the crawl
// through the waves and the stagger up the beach. Owner: agent A. build(X) pushes this part's shots with X.shot() in time
// order. Everything is keyed to words (WT / TB) and is a pure function of t.
// Sets: prototypes/ricks-look/athens1896.js bayOfZea -> X.SETS.bay ('day'); greece.js churchillStudy -> X.SETS.a_study.
// Registered for shots_b.js on X.P034 (built before any shot code) = {
//   AT (athens1896 module), W (bay set), P(x, y, z) set-local -> world, G(x, z) world point on the sand (y = sandY),
//   YOU (red-white costume, clean), YOU_G (the same swimmer greased white), AMERICAN (stars and stripes), RIVALS [3]
//   (grown men: blue-white, black-yellow, green-white stripes), OFFICIAL (top hat, frock coat), HISTORIAN, CROWD [LADY,
//   GENT, SAILOR, BAND1, BAND2] (+ named), sets { bay, study }, names { bay: 'bay', study: 'a_study' },
//   props { BOAT (steam launch), GREASE (tin), GLOOP, BLANKET, TOWEL, HFLAG (Hungarian hand flag), SPLASH [2], RINGS [4],
//     MEGA, TUBA, TRUMPET, PARASOL, BOOK, EASEL, STAMP, FRAME, BR_YOU, BR_WAVE } (free props: props0 hides them),
//   props0() (call first in every shot that uses this cast: hides the props, resets head turns),
//   so(o) -> sea options for a shot { seaC: set-local centre, seaAmp, rogue } (spread into the shot object AND pass to the helpers),
//   ride(t, x, z, yaw, so, o) -> poses the BOAT on the swell (set-local x, z, yaw) and returns { deck(dx, dz, dy) world, ... };
//     deck: local x -1.2 = port rail (faces +z of the set when yaw = PI/2), +x starboard, +z bow. boatDY(t, x, z, yaw, so)
//     = the launch's heave (for camera bob),
//   swim(c, x, z, t, so, o) puts c in the water at set-local (x, z), head o.depth (0.32) above the surface; o.stroke 0..1
//     (head-up crawl arms), o.ph, o.ry, o.expr, o.lean, o.ring (foam ring index), returns the water y (world),
//   seaY(x, z, t, so) world water height, bobCam(f, fn) wraps a camera (fn(t) -> dy), look(c, x, y), reach, reach2,
//   blueAt: [[t0, t1, v]] cold-lip ranges for YOU_G (push your own), blueYouAt: the same for YOU (clean), greaseAt (YOU_G is always greased) }.
import * as AT from '../../prototypes/ricks-look/athens1896.js';
import * as GR from '../../prototypes/ricks-look/greece.js';
import * as PL from '../../prototypes/ricks-look/pool.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, hold, fx, cam, fromCam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }

// ---------------- sets ----------------
const W = X.SETS.bay || X.addSet('bay', AT.bayOfZea(THREE, {})); W.userData.cam = cam;
const ST = X.SETS.a_study || X.addSet('a_study', GR.churchillStudy(THREE, {}));
const P = (x, y, z) => wp(W, V(x, y, z)), G = (x, z, dy = 0) => P(x, AT.sandY(z) + dy, z), PS = (x, y, z) => wp(ST, V(x, y, z));

// ---------------- cast ----------------
const add = (spec) => X.addCast(makeSticky(THREE, spec));
const blueAt = [], blueYouAt = [];
const rangeV = (L, t) => { let v = 0; for (const [a, b, k] of L) if (t >= a && t < b) v = Math.max(v, k * clamp((t - a) / 0.25) * clamp((b - t) / 0.15)); return v; };
const CF_YOU = AT.coldFace(), CF_G = AT.coldFace();
CF_YOU.state.fn = (t) => ({ grease: 0, blue: rangeV(blueYouAt, t) }); CF_G.state.fn = (t) => ({ grease: 1, blue: rangeV(blueAt, t) });
const YOU = makeSticky(THREE, AT.youSpec(CF_YOU.spec)), YOU_G = makeSticky(THREE, AT.youSpec({ ...CF_G.spec }));
AT.greaseSuit(YOU_G, 1);
for (const c of [YOU, YOU_G]) { const pin = AT.hunPin(THREE); c.body.add(pin); pin.position.set(0.1, 1.18, 0.075); pin.rotation.z = -0.1; }
X.addCast(YOU); X.addCast(YOU_G);
const AMERICAN = AT.dressAmerican(THREE, makeSticky(THREE, AT.americanSpec())); X.addCast(AMERICAN);
const RIVALS = [0, 1, 2].map(i => add(AT.rivalSpec(i)));
const OFFICIAL = add(AT.officialSpec()), HISTORIAN = add(AT.historianSpec());
const LADY = add(AT.ladySpec()), GENT = add(AT.gentSpec()), SAILOR = add(AT.sailorSpec()), BAND1 = add(AT.bandSpec(0)), BAND2 = add(AT.bandSpec(1));
const SWIMMERS = [YOU, YOU_G, AMERICAN, ...RIVALS];
const ALL = [...SWIMMERS, OFFICIAL, HISTORIAN, LADY, GENT, SAILOR, BAND1, BAND2];
for (const c of SWIMMERS) PL.hideShadows(c, false);

// ---------------- props ----------------
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const BOAT = X.addProp(AT.steamLaunch(THREE));
const TIN = P_(AT.greaseTin(THREE)), GLOOP = P_(AT.gloop(THREE)), GLOOP2 = P_(AT.gloop(THREE)), BLANKET = P_(AT.blanket(THREE)), TOWEL = P_(PL.towel(THREE, { color: '#f2ece0', stripe: '#1f5fc8' }));
const HFLAG = P_(AT.handFlag(THREE, 'hungary')), MEGA = P_(AT.megaphone(THREE)), TUBA = P_(AT.tuba(THREE)), TRUMPET = P_(AT.trumpet(THREE)), PARASOL = P_(AT.parasol(THREE));
const BOOK = P_(AT.book(THREE)), EASEL = P_(AT.legendPainting(THREE));
const SPLASH = [P_(PL.splash(THREE, { seed: 3 })), P_(PL.splash(THREE, { seed: 7 }))], RINGS = [0, 1, 2, 3].map(() => X.addProp(AT.foamRing(THREE)));
const STAMP = X.addProp(AT.stamp(THREE, { w: 0.86 })), FRAME = X.addProp(AT.legendFrame(THREE));
const BR_YOU = X.addProp(AT.bracket(THREE, 'YOU', 1.0, { color: '#ffd23a', lh: 0.2, right: true })), BR_WAVE = X.addProp(AT.bracket(THREE, '2x YOU', 1.0, { color: '#ffffff', lh: 0.2 }));
const SIGN = P_((() => { const g = new THREE.Group(), tex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#f6ecd0'; x.beginPath(); x.moveTo(512, 0); x.lineTo(82, 0); x.lineTo(0, 80); x.lineTo(82, 160); x.lineTo(512, 160); x.closePath(); x.fill(); x.lineWidth = 12; x.strokeStyle = '#1660b8'; x.stroke();
    x.font = '800 70px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1660b8'; x.fillText('SWIMMING', 292, 84); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 0.04), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: '#d8c8a0' })).concat([new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ map: tex })])); b.position.set(-0.5, 1.75, 0); g.add(b);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 8), new THREE.MeshStandardMaterial({ color: '#8a6a40' })); p.position.y = 1.0; g.add(p); return g; })());
const PROPS = [TIN, GLOOP, GLOOP2, BLANKET, TOWEL, HFLAG, MEGA, TUBA, TRUMPET, PARASOL, BOOK, EASEL, SIGN, ...SPLASH];
// world-space labels: depthTest off, fixed renderOrder, inkShield
const lab = (text, o = {}) => { const s = AT.label(THREE, text, { h: o.h ?? 0.3, fill: o.fill || '#ffffff', bg: o.bg, stroke: o.stroke }); s.material.depthTest = false; s.renderOrder = o.order ?? 40; X.addProp(s); const sh = AT.inkShield(THREE, s); X.addProp(sh); s.userData.shieldCard = sh; return s; };
const showLab = (s, pos, q) => { s.visible = q > 0.01; s.position.copy(pos); s.scale.copy(s.userData.base).multiplyScalar(Math.max(1e-3, q)); s.userData.shieldCard.visible = s.visible; };
const pop = (T0, t, d = 0.18) => { const k = ease(T0 - 0.04, T0 + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T0 - d) * 7) * (k >= 1 ? 1 : 0)); };
const SHIV = lab('BRRR!', { h: 0.26, fill: '#bfe6ff' });
const LABS = [SHIV];

const props0 = () => { for (const o of PROPS) o.visible = false; for (const r of RINGS) r.visible = false; for (const s of LABS) { s.visible = false; s.userData.shieldCard.visible = false; }
  BOAT.visible = false; STAMP.visible = false; FRAME.visible = false; BR_YOU.visible = BR_WAVE.visible = false;
  for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); c.legs.forEach(l => { l.tube.visible = true; l.shoe.visible = true; }); } };

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
const look = (c, x = 0, y = 0) => { c.head.rotation.x = x; c.head.rotation.y = clamp(y, -0.5, 0.5); c.root.updateMatrixWorld(true); };
const invY = (Y) => (Y > 1.27 ? Y + 0.13 : Y > 0.92 ? (Y - 0.29) / 0.7 : Y);
function reach(c, s, Wp, redo, extra = {}) { redo(extra); const L = c.body.worldToLocal(Wp.clone()), sg = s === 'r' ? 1 : -1; redo({ ...extra, [s === 'r' ? 'hr' : 'hl']: [(L.x - sg * 0.045) / 0.8, invY(L.y), L.z / 0.55] }); }
function reach2(c, R, L, redo, extra = {}) { redo(extra); const hv = (Wp, sg) => { const q = c.body.worldToLocal(Wp.clone()); return [(q.x - sg * 0.045) / 0.8, invY(q.y), q.z / 0.55]; }; redo({ ...extra, hr: hv(R, 1), hl: hv(L, -1) }); }
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const inHand = (o, c, s = 'r', off = [0, 0, 0], rot = [0, 0, 0]) => { o.visible = true; o.position.copy(hw(c, s)).add(V(...off)); o.rotation.set(...rot); o.updateMatrixWorld(true); };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const kick = (k) => { X.S.at(-1).kicks = k; };
const so = (o = {}) => ({ seaC: o.seaC || V(0, 0, -95), seaAmp: o.seaAmp ?? 1, rogue: o.rogue || null });
const seaY = (x, z, t, s) => W.position.y + W.userData.seaH(x, z, t, s);
const ride = (t, x, z, yaw, s, o = {}) => BOAT.userData.ride(W, x, z, yaw, t, s, o);
const boatDY = (t, x, z, yaw, s, o = {}) => { const sf = W.userData.seaH, h = (dx, dz) => { const c = Math.cos(yaw), si = Math.sin(yaw); return sf(x + dx * c + dz * si, z - dx * si + dz * c, t, s); };
  return ((h(0, 0) * 2 + h(0, 3.5) + h(0, -3.5) + h(1, 0) + h(-1, 0)) / 6) * (o.heave ?? 0.85) + (o.dy ?? 0); };
// a camera that rides the swell: fn(u) -> dy (u = seconds since the shot start); o.t0 + o.s keep the lens o.clear m above the water under it
const bobCam = (f, fn, o = {}) => { const g = (u) => { const c = f(u), d = fn(u); c.p.y += d; c.l.y += d;
    if (o.s) { const L = W.worldToLocal(c.p.clone()), wy = seaY(L.x, L.z, o.t0 + u, o.s), m = wy + (o.clear ?? 0.55) - c.p.y; if (m > 0) { c.p.y += m; c.l.y += m * 0.7; } } return c; }; g.sec = f.sec; g.type = f.type; return g; };
// head-up crawl arms (body-space hand targets): one arm recovers over the water toward the lens while the other pulls under
const crawl = (t, ph = 0, rate = 5.2) => { const a = t * rate + ph, b = a + Math.PI; const arm = (q, s) => { const up = Math.sin(q); return [s * (0.46 + 0.1 * Math.cos(q)), 1.3 + 0.66 * Math.max(-0.3, up), 0.3 + 0.75 * Math.cos(q) * (up > 0 ? 1 : 0.4)]; }; return { hl: arm(a, -1), hr: arm(b, 1) }; };
const tread = (t, ph = 0) => { const a = Math.sin(t * 6 + ph); return { hl: [-0.42 - 0.08 * a, 1.32, 0.3 + 0.1 * a], hr: [0.42 + 0.08 * a, 1.32, 0.3 - 0.1 * a] }; };
// a swimmer in the water at set-local (x, z): head centre o.depth above the local surface
function swim(c, x, z, t, s, o = {}) { const y = seaY(x, z, t, s), dep = o.depth ?? 0.32, arms = o.stroke ? crawl(t, o.ph || 0, o.rate) : tread(t, o.ph || 0);
  const p = P(x, 0, z); p.y = y + dep - 1.6;
  pl(c, p, o.ry ?? 0, 'idle', o.expr || [[0, 'focus']], t, { still: true, k2cam: o.k2cam ?? 0.85, hl: o.hl || arms.hl, hr: o.hr || arms.hr, fl: [-0.12, 0.4, -0.2], fr: [0.12, 0.4, 0.1], talk: o.talk || 0 });
  if (o.lean) { c.body.rotation.x += o.lean; c.root.updateMatrixWorld(true); }
  if (o.shiver) { c.root.position.x += Math.sin(t * 41) * 0.012 * o.shiver; c.root.updateMatrixWorld(true); }
  PL.hideShadows(c, true);
  if (o.ring != null) { const R = RINGS[o.ring], hp = c.head.getWorldPosition(V(0, 0, 0)); R.position.set(hp.x, y + 0.03, hp.z); R.scale.setScalar(o.ringS ?? 1.1); R.rotation.set(0, t * 0.3, 0); R.userData.set(0.95); R.updateMatrixWorld(true); }
  return y; }
const shiver = (c, t, k = 1) => { c.root.position.x += Math.sin(t * 43) * 0.01 * k; c.body.rotation.z += Math.sin(t * 37) * 0.02 * k; c.root.updateMatrixWorld(true); };
const chatter = (t) => 0.25 + 0.2 * Math.abs(Math.sin(t * 28));
// every bay shot: keep the lens above the water under it (the sea is one-sided: from below it vanishes)
const clampCam = (f, t0, s, clear = 0.6) => { if (!f.sec) return f; const g = (u) => { const c = f(u), L = W.worldToLocal(c.p.clone()), wy = seaY(L.x, L.z, t0 + u, s), m = wy + clear - c.p.y; if (m > 0) { c.p.y += m; c.l.y += m * 0.6; } return c; }; g.sec = true; g.type = f.type; return g; };
const shotB = (t0, env, camf, act, o) => shot(t0, env, o.place === 'bay' ? clampCam(camf, t0, o, o.camClear ?? 0.6) : camf, act, o);

X.P034 = { AT, W, P, G, YOU, YOU_G, AMERICAN, RIVALS, OFFICIAL, HISTORIAN, CROWD: [LADY, GENT, SAILOR, BAND1, BAND2], LADY, GENT, SAILOR, BAND1, BAND2,
  sets: { bay: W, study: ST }, names: { bay: 'bay', study: 'a_study' },
  props: { BOAT, GREASE: TIN, GLOOP, BLANKET, TOWEL, HFLAG, SPLASH, RINGS, MEGA, TUBA, TRUMPET, PARASOL, BOOK, EASEL, STAMP, FRAME, BR_YOU, BR_WAVE },
  props0, so, ride, boatDY, swim, crawl, tread, seaY, bobCam, look, reach, reach2, shiver, chatter, blueAt, blueYouAt, inHand, lab, showLab, pop };

// ---------------- key times ----------------
const T = { race: WT(0, 'race'), boat0: WT(0, 'boat'), dumping: WT(0, 'dumping'), freezing: WT(0, 'freezing'), stormy: WT(0, 'stormy'), sea0: WT(0, 'sea'),
  b1: TB(1), ninety: WT(1, 'ninety'), first: WT(1, 'first'), modern: WT(1, 'modern'), olympics: WT(1, 'Olympics'), athens: WT(1, 'Athens'), youre: WT(1, "You're"), eighteen1: WT(1, 'eighteen', 2), swimmer: WT(1, 'swimmer'), hungary: WT(1, 'Hungary'),
  b2: TB(2), no2: WT(2, 'no'), pool: WT(2, 'pool'), boat2: WT(2, 'boat'), carries: WT(2, 'carries'), you2: WT(2, 'you'), far: WT(2, 'far'), bay: WT(2, 'bay'), and2: WT(2, 'and'), finish: WT(2, 'finish'), beach: WT(2, 'beach'),
  b3: TB(3), thirteen: WT(3, 'thirteen'), degrees: WT(3, 'degrees'), and3: WT(3, 'and'), waves3: WT(3, 'waves'), twice: WT(3, 'twice'), tall: WT(3, 'tall'),
  b4: TB(4), smear: WT(4, 'smear'), whole: WT(4, 'whole'), body: WT(4, 'body'), thick: WT(4, 'thick'), grease: WT(4, 'grease'), keep: WT(4, 'keep'), cold: WT(4, 'cold'), barely: WT(4, 'barely'), helps: WT(4, 'helps'),
  b5: TB(5), american: WT(5, 'American'), jumped: WT(5, 'jumped'), climbed: WT(5, 'climbed'), back5: WT(5, 'back'), out5: WT(5, 'out'), historians: WT(5, 'Historians'), probably: WT(5, 'probably'), never: WT(5, 'never'), happened: WT(5, 'happened'),
  b6: TB(6), dive: WT(6, 'dive'), fight: WT(6, 'fight'), waves6: WT(6, 'waves'), for6: WT(6, 'for'), eighteen6: WT(6, 'eighteen'), minutes: WT(6, 'minutes'), and6: WT(6, 'and', 2), win: WT(6, 'win'), hundred: WT(6, 'hundred'), metres: WT(6, 'metres'), b7: TB(7) };

// the launch out in the bay for the boat shots: broadside to the beach, port rail (local x -1.2) toward +z of the set;
// local deck z (bow +) maps to set +x. Staging keeps people forward of the funnel (deck z >= 1.8) so it stays out of frame.
const BX = 0, BZ = -95, BYAW = Math.PI / 2;
const boatCam = (camf, t0, s, k = 0.9, o = {}) => bobCam(camf, (u) => boatDY(t0 + u, BX, BZ, BYAW, s, o) * k);

// ================= BEAT 0: "What if your Olympic race started with a boat dumping you in a freezing, stormy sea?" ======
// A1 (0 - 'dumping'): on the launch: YOU at the port rail hugging himself, the OFFICIAL in his top hat beside him points
// down at the water ("in you go"); a big wave rears up behind the boat, lifts it on "boat" and YOU tips over the rail.
{ const t0 = 0, t1 = T.dumping, s = so({ seaAmp: 0.9, rogue: { z0: BZ, t0: T.boat0 + 0.25, A: 3.0, L: 28, sigma: 9 } }), tip = (t) => ease(t1 - 0.4, t1 + 0.05, t);
  const base = { tg: P(BX + 2.75, 2.55, BZ + 1.0), w: 2.55, yaw: -4, elev: -4, fov: 40 };
  shotB(t0, 'day', boatCam(hold(t0, base, [{ T: T.race, f: 10, w: 2.2, tg: P(BX + 2.55, 2.6, BZ + 1.0) }], { push: 0.0016, type: 'ms' }), t0, s),
  (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s);
    const pY = D.deck(-0.85, 2.2), k = tip(t);
    pl(YOU, pY.clone().add(V(0, -0.3 * k, 0.3 * k)), RY(-6), 'clutch', [[0, 'worried'], [T.race, 'shock']], t, { still: true, k2cam: 0.85, talk: t < T.race ? chatter(t) * 0.6 : 0 }); YOU.body.rotation.x = 0.55 * k; shiver(YOU, t, 1 - k);
    look(YOU, 0.18 * (1 - k) - 0.1 * k, 0);
    const pO = D.deck(-0.5, 3.35), pt = ease(0.35, 0.7, t) * (1 - ease(T.boat0 - 0.1, T.boat0 + 0.2, t));
    pl(OFFICIAL, pO, RY(-14), 'idle', [[0, 'smug'], [T.boat0, 'shock']], t, { k2cam: 0.8, hr: [lerp(0.3, 0.4, pt), lerp(0.95, 0.8, pt), lerp(0.1, 0.6, pt)], hl: pt > 0.5 ? [-0.34, 1.1 + 0.1 * Math.sin(t * 8), 0.3] : undefined, talk: t < 1.3 ? 0.4 * Math.abs(Math.sin(t * 9)) : 0 });
    look(OFFICIAL, 0.12 * pt, -0.15); },
  S_('bay', { ...s, focusOn: YOU, dofType: 'ms', crowd: 0.2 }));
}
// A2 ('dumping' - beat 1): in the water: the splash where YOU hits the sea, then his head pops up out of a white cap right
// in front of the lens, shivering, teeth chattering, lips going blue; the launch's hull towers behind.
blueYouAt.push([T.dumping + 0.9, TB(1) + 0.1, 1]);
{ const t0 = T.dumping, s = so({ seaAmp: 0.85, seaC: V(BX + 2.4, 0, BZ + 4.2) }), xs = BX + 2.4, zs = BZ + 3.2, tin = t0 + 0.1, up = t0 + 0.75;
  const camf = hold(t0, { tg: P(xs, 0.45, zs), w: 1.9, yaw: -4, elev: 4, fov: 40 }, [{ T: T.freezing - 0.04, f: 9, w: 1.55, tg: P(xs, 0.5, zs) }], { push: 0.0016, type: 'cu' });
  shotB(t0, 'day', bobCam(camf, (u) => (W.userData.seaH(xs, zs + 2.5, t0 + u, s) * 0.55 + W.userData.seaH(xs, zs, t0 + u, s) * 0.45)), (u, t) => { props0(); ride(t, BX, BZ, BYAW, s);
    const sp = SPLASH[0], kS = clamp((t - tin) / 0.9); sp.visible = kS > 0 && kS < 1; sp.position.set(P(xs, 0, zs).x, seaY(xs, zs, t, s), P(xs, 0, zs).z); sp.userData.set(kS, 1.5); sp.updateMatrixWorld(true);
    const k = ease(up - 0.15, up + 0.25, t);
    if (t < tin) { YOU.root.visible = false; }
    else swim(YOU, xs, zs, t, s, { depth: lerp(-0.9, 0.36, k), expr: [[0, 'shock'], [T.freezing - 0.1, 'pain'], [T.stormy, 'worried']], talk: t > T.freezing ? chatter(t) : 0, shiver: t > up ? 1.2 : 0, ring: t > up ? 0 : null, ringS: 1.2 });
    if (YOU.root.visible) look(YOU, -0.05, 0); },
  S_('bay', { ...s, focusOn: YOU, dofType: 'cu' }));
  fx(T.freezing + 0.05, 'sparkle', () => YOU.head.getWorldPosition(V(0, 0, 0)).add(V(0.35, 0.3, 0.1)), 0.4); }

// ================= BEAT 1: "It's eighteen ninety six, the first modern Olympics, in Athens. You're an eighteen year old
// swimmer from Hungary." (1896)
// A3 (beat 1 - 'modern'): the beach is a party: the brass band plays in the bandstand, the crowd waves hats and
// handkerchiefs, a lady with a parasol and a gent in a boater stroll past, Greek flags and blue-white bunting.
{ const t0 = T.b1, t1 = T.modern, BD = G(-12.5, 4.9).sub(W.position);
  shotB(t0, 'day', hold(t0, { tg: P(BD.x + 0.1, BD.y + 1.35, BD.z - 0.3), w: 4.2, yaw: 172, elev: 4, fov: 40 }, [{ T: T.ninety, f: 12, w: 3.5, tg: P(BD.x + 0.1, BD.y + 1.5, BD.z) }], { push: 0.0014, type: 'fs' }),
  (u, t) => { props0(); const k = (t - t0) / (t1 - t0);
    const b1 = wp(W, BD.clone().add(V(-0.85, 0, 0.2))), b2 = wp(W, BD.clone().add(V(0.85, 0, 0.1)));
    pl(BAND1, b1, RY(190), 'hold', [[0, 'focus']], t, { still: true, k2cam: 0.8, hl: [-0.2, 1.15, 0.35], hr: [0.2, 1.05 + 0.05 * Math.sin(t * 8), 0.35] }); BAND1.root.position.y += Math.abs(Math.sin(t * 4)) * 0.03; BAND1.root.updateMatrixWorld(true);
    TUBA.visible = true; TUBA.position.copy(BAND1.body.localToWorld(V(0.02, 0.82, 0.24))); TUBA.rotation.set(0, BAND1.root.rotation.y, 0.2); TUBA.updateMatrixWorld(true);
    pl(BAND2, b2, RY(168), 'hold', [[0, 'happy']], t, { still: true, k2cam: 0.8, hl: [-0.05, 1.42, 0.45], hr: [0.08, 1.4, 0.4] }); BAND2.head.rotation.z = Math.sin(t * 4) * 0.05;
    TRUMPET.visible = true; TRUMPET.position.copy(BAND2.body.localToWorld(V(0.16, 1.24, 0.3))); TRUMPET.rotation.set(-0.15, BAND2.root.rotation.y, 0); TRUMPET.updateMatrixWorld(true);
    X.walkTo(LADY, G(BD.x + 1.9, BD.z + 0.9), G(BD.x + 3.0, BD.z + 0.95), k, 0, 1, RY(95), 'idle', 'happy', t, { step: 0.42, hr: [0.25, 1.55, 0.2] }); PARASOL.visible = true; PARASOL.position.copy(hw(LADY, 'r')).add(V(0, -0.4, 0)); PARASOL.rotation.set(0, 0, -0.15); PARASOL.updateMatrixWorld(true);
    X.walkTo(GENT, G(BD.x + 2.8, BD.z + 0.2), G(BD.x + 3.9, BD.z + 0.15), k, 0, 1, RY(95), 'idle', 'grin', t, { step: 0.45 }); },
  S_('bay', { xf: true, focusOn: BAND2, dofType: 'fs', crowd: 0.7, seaC: V(0, 0, -30) }));
  fx(T.ninety + 0.1, 'sparkle', () => TRUMPET.localToWorld(V(0, 0, 0.5)), 0.4); }
// A3b ('modern' - 'You're'): the wide: over the surf to the finish flags, the crowd and the grandstand, the promenade
// houses, the town and the temple on its hill; glide up to the temple on "Athens".
{ const t0 = T.modern, t1 = T.youre;
  shotB(t0, 'day', hold(t0, fromCam(W, { p: V(-3, 3.2, -26), l: V(4, 5.5, 30) }, 40), [{ T: T.athens - 0.1, dur: t1 - T.athens + 0.1, tg: P(30, 26, 160), w: 60 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); },
  S_('bay', { dofType: 'ws', crowd: 0.8, seaC: V(0, 0, -26), seaAmp: 0.7 })); }
// A4 ('You're' - beat 2): on the beach by the jetty: YOU in the red-white striped costume, grinning, waving a little
// Hungarian flag on "Hungary"; two big rivals stretch behind him; the launch waits at the jetty.
{ const t0 = T.youre, t1 = T.b2, JX = -21.0, JZ = 2.6, wave = (t) => ease(T.swimmer - 0.2, T.hungary, t), s = so({ seaC: V(-22, 0, -12), seaAmp: 0.6 });
  shotB(t0, 'day', hold(t0, { tg: G(JX, JZ, 1.45), w: 2.7, yaw: 8, elev: 4, fov: 40 }, [{ T: T.hungary - 0.03, f: 9, w: 2.1, tg: G(JX + 0.1, JZ, 1.55) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); ride(t, -21.4, -15.5, 0.0, s, { heave: 0.6 });
    const wk = wave(t), hr = [lerp(0.3, 0.42, wk), lerp(1.0, 1.78 + 0.05 * Math.sin(t * 9), wk), lerp(0.2, 0.15, wk)];
    pl(YOU, G(JX, JZ), RY(-5), 'idle', [[0, 'happy'], [T.eighteen1, 'grin'], [T.hungary, 'happy']], t, { k2cam: 0.85, hr });
    HFLAG.visible = true; HFLAG.position.copy(hw(YOU, 'r')); HFLAG.rotation.set(0, 0.3, -0.25 + 0.25 * Math.sin(t * 7) * wk); HFLAG.userData.update(t); HFLAG.updateMatrixWorld(true);
    const ac = Math.sin(t * 5);
    pl(RIVALS[0], G(JX - 1.3, JZ - 1.6), RY(25), 'idle', [[0, 'smug']], t, { k2cam: 0.7, hl: [-0.5, 1.4 + 0.35 * ac, 0.1 * Math.cos(t * 5)], hr: [0.5, 1.4 - 0.35 * ac, -0.1 * Math.cos(t * 5)] });
    pl(RIVALS[1], G(JX + 1.35, JZ - 1.9), RY(-25), 'hips', [[0, 'sceptical']], t, { k2cam: 0.7 }); look(RIVALS[1], 0, -0.2); },
  S_('bay', { xf: true, focusOn: YOU, dofType: 'ms', crowd: 0.5, ...s }));
  fx(T.hungary + 0.05, 'sparkle', () => HFLAG.localToWorld(V(0.25, 0.45, 0)), 0.45); }

// ================= BEAT 2: "There's no pool. A boat carries you far out into the bay, and the finish line is the beach."
// A5 (beat 2 - 'you'): at the water's edge the OFFICIAL by a SWIMMING sign shrugs on "no pool", then turns and points
// out at the launch waiting off the jetty on "boat".
{ const t0 = T.b2, t1 = T.you2, OX = -19.3, OZ = 1.6, sh = (t) => t > T.no2 - 0.1 && t < T.boat2 - 0.12, pt = (t) => ease(T.boat2 - 0.15, T.boat2 + 0.2, t), s = so({ seaC: V(-20, 0, -12), seaAmp: 0.6 });
  shotB(t0, 'day', hold(t0, { tg: G(OX + 0.25, OZ, 1.35), w: 3.0, yaw: -6, elev: 4, fov: 40 }, [{ T: T.pool - 0.03, f: 9, w: 2.3 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); ride(t, -21.4, -15.5, 0.0, s, { heave: 0.6 });
    SIGN.visible = true; SIGN.position.copy(G(OX + 1.55, OZ - 0.7)); SIGN.rotation.set(0, -0.1, 0); SIGN.updateMatrixWorld(true);
    const k = pt(t);
    pl(OFFICIAL, G(OX, OZ), RY(-10 + 20 * k), sh(t) ? 'shrug' : 'idle', [[0, 'neutral'], [T.no2, 'sceptical'], [T.boat2, 'smug']], t, { k2cam: 0.8, hr: k > 0.05 ? [lerp(0.3, 0.5, k), lerp(0.95, 1.5, k), lerp(0.05, -0.2, k)] : undefined, talk: t < T.pool + 0.4 ? 0.3 * Math.abs(Math.sin(t * 10)) : 0 });
    look(OFFICIAL, 0, k * 0.3); },
  S_('bay', { xf: true, focusOn: OFFICIAL, dofType: 'ms', crowd: 0.3, ...s })); }
// A6 ('you' - 'and'): the launch chugs out into the bay toward the lens, smoke pouring from its funnel, the swimmers on
// deck (YOU waving, the American, two rivals), the beach and the town shrinking behind; the camera tracks with it.
{ const t0 = T.you2, t1 = T.and2, bz = (t) => lerp(-30, -36.5, (t - t0) / (t1 - t0 + 0.4)), s = so({ seaC: V(0, 0, -36), seaAmp: 0.8 }), BYW = Math.PI;
  const camf = (u) => { const t = t0 + u, z = bz(t), f = hold(t0, { tg: P(0.3, 1.9, z - 1.0), w: 5.0, yaw: 156, elev: 8, fov: 40 }, [{ T: T.far - 0.03, f: 12, w: 4.3 }], { push: 0.0014, type: 'fs' })(u); return f; };
  const cf = bobCam(camf, (u) => boatDY(t0 + u, 0, bz(t0 + u), BYW, s) * 0.8); cf.sec = true; cf.type = 'fs';
  shotB(t0, 'day', cf,
  (u, t) => { props0(); const D = ride(t, 0, bz(t), BYW, s);
    const spots = [[YOU, 0.55, 2.6, 'wave', 'grin'], [AMERICAN, -0.6, 2.2, 'hips', 'smug'], [RIVALS[0], 0.6, 1.4, 'idle', 'focus'], [RIVALS[2], -0.55, 1.2, 'idle', 'neutral']];
    for (const [c, dx, dz, pose, ex] of spots) pl(c, D.deck(dx, dz), RY(180 + (dx > 0 ? 18 : -18)), pose, ex, t, { k2cam: 0.85 });
    pl(OFFICIAL, D.deck(0.0, -1.0), RY(180), 'idle', 'smug', t, { k2cam: 0.8 }); },
  S_('bay', { ...s, focusOn: YOU, dofType: 'fs', crowd: 0.4 }));
  fx(t0 + 0.5, 'smoke', () => BOAT.localToWorld(V(0, AT.DECK + 3.2, 0.6)), 0.7); }
// A7 ('and' - beat 3): the finish line is the beach: from the surf, the two flag poles, the FINISH banner and the rope,
// the crowd cheering behind and on the grandstand; push in on "finish".
{ const t0 = T.and2, t1 = T.b3;
  shotB(t0, 'day', hold(t0, fromCam(W, { p: V(1.2, 1.8, -7.5), l: V(0, 3.4, 8) }, 40), [{ T: T.finish - 0.03, f: 12, w: 7.6, tg: P(0, 3.6, 5) }], { push: 0.0016, type: 'ws' }),
  (u, t) => { props0(); pl(OFFICIAL, G(1.4, 5.0), RY(-10), 'raise', [[0, 'happy'], [T.beach, 'grin']], t, { k2cam: 0.8 }); },
  S_('bay', { xf: true, dofType: 'ws', crowd: 0.9, seaC: V(0, 0, -8), seaAmp: 0.7 }));
  fx(T.finish + 0.1, 'sparkle', () => P(0, 4.9, 4.4), 0.6); }

// ================= BEAT 3: "The water is about thirteen degrees, and the waves are twice as tall as you." (13 C) =====
// A8 (beat 3 - 'and'): YOU kneels at the launch's rail and dips a hand into the swell; on "thirteen" he yanks it back,
// hugs himself and shivers, lips going blue, teeth chattering ("BRRR!").
blueYouAt.push([T.thirteen + 0.1, T.and3 + 0.2, 1]);
{ const t0 = T.b3, t1 = T.and3, s = so({ seaAmp: 0.75, seaC: V(BX + 2, 0, BZ + 3) }), yank = (t) => ease(T.thirteen - 0.1, T.thirteen + 0.2, t);
  const camf = hold(t0, { tg: P(BX + 2.1, 1.3, BZ + 1.2), w: 2.6, yaw: -8, elev: 3, fov: 40 }, [{ T: T.thirteen - 0.03, f: 8, w: 2.2, tg: P(BX + 2.1, 1.45, BZ + 1.2) }], { push: 0.0016, type: 'ms' });
  shotB(t0, 'day', boatCam(camf, t0, s), (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s); const k = yank(t);
    const pk = D.deck(-0.78, 2.1), dip = D.deck(-1.55, 2.25, -0.78); const wy = seaY(dip.x - W.position.x, dip.z, t, s); dip.y = Math.max(dip.y, wy + 0.02);
    const redo = (o) => pl(YOU, pk, RY(-4), 'kneel', [[0, 'focus'], [T.thirteen, 'pain'], [T.degrees, 'worried']], t, { still: true, k2cam: 0.85, talk: t > T.thirteen ? chatter(t) : 0, ...o });
    if (k < 0.5) reach(YOU, 'l', dip, redo, { hr: [0.3, 0.75, 0.3] }); else redo({ hl: [-0.12, 1.2 - 0.36, 0.25], hr: [0.12, 1.22 - 0.36, 0.25] });
    if (k > 0.3) shiver(YOU, t, 1.3); look(YOU, 0.12 * (1 - k), 0);
    showLab(SHIV, YOU.head.getWorldPosition(V(0, 0, 0)).add(V(0.62, 0.32, 0.1)), pop(T.thirteen + 0.25, t) * (1 - ease(t1 - 0.2, t1, t))); },
  S_('bay', { ...s, focusOn: YOU, dofType: 'ms' }));
  fx(T.thirteen + 0.02, 'impact', () => YOU.handWorld('l', V(0, 0, 0)), 0.3); }
// A9 ('and' - beat 4): the wave twice as tall as you: a long lens from the water: YOU stands at the rail while a huge
// swell rears up just behind the launch; a yellow YOU bracket beside him, a white 2x YOU bracket on the wave.
{ const t0 = T.and3, t1 = T.b4, RG = { z0: BZ - 4.5, t0: T.b4 + 0.5, A: 3.0, L: 26, sigma: 7 }, s = so({ seaAmp: 0.6, seaC: V(BX, 0, BZ), rogue: RG }), gr = (t) => ease(T.twice - 0.1, T.twice + 0.3, t);
  const base = { tg: P(BX + 2.45, 1.9, BZ - 0.5), w: 3.8, yaw: 4, elev: -3, fov: 18 };
  shotB(t0, 'day', boatCam(hold(t0, base, [{ T: T.waves3, f: 10, w: 3.3 }], { push: 0.001, type: 'fs' }), t0, s, 1, { heave: 0.3 }), (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s, { heave: 0.3, roll: 0.2, pitch: 0.2 });
    const pY = D.deck(-0.85, 2.7); pl(YOU, pY, RY(0), 'idle', [[0, 'neutral'], [T.waves3, 'surprised'], [T.twice + 0.2, 'shock']], t, { k2cam: 0.85 }); look(YOU, -0.12 * gr(t), 0.25 * gr(t));
    const k = gr(t), foot = YOU.root.position.clone(), top = YOU.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.27, 0)), hY = top.y - foot.y;
    BR_YOU.visible = k > 0.01; BR_YOU.position.copy(foot).add(V(0.42, 0, 0.3)); BR_YOU.quaternion.copy(cam.quaternion); BR_YOU.userData.set(k, hY); BR_YOU.updateMatrixWorld(true);
    const wx = BX + 2.0, wz = BZ - 4.5, crest = seaY(wx, wz, RG.t0, s), k2 = ease(T.twice + 0.15, T.tall + 0.15, t);
    BR_WAVE.visible = k2 > 0.01; BR_WAVE.position.copy(P(wx, 0, wz + 1.5)).setY(crest - 2 * hY); BR_WAVE.quaternion.copy(cam.quaternion); BR_WAVE.userData.set(k2, 2 * hY); BR_WAVE.updateMatrixWorld(true);
    pl(SAILOR, D.deck(0.5, 4.4), RY(-20), 'grab', [[0, 'worried'], [T.twice, 'shock']], t, { k2cam: 0.8 }); },
  S_('bay', { ...s, focusOn: YOU, dofType: 'ws' }));
  fx(T.tall + 0.15, 'sparkle', () => P(BX + 1.7, 0, BZ - 4.5).setY(seaY(BX + 1.7, BZ - 4.5, T.tall + 0.35, so({ seaAmp: 0.6, rogue: RG })) + 0.3), 0.6); }

// ================= BEAT 4: "So you smear your whole body in thick grease to keep out the cold. It barely helps." ======
// A10 (beat 4 - 'thick'): at the rail: YOU digs a big gloopy handful out of the GREASE tin on the bench on "smear" and
// slathers it up his other arm.
{ const t0 = T.b4, t1 = T.thick, s = so({ seaAmp: 0.6, seaC: V(BX + 2, 0, BZ + 3) }), dig = (t) => ease(T.smear - 0.3, T.smear + 0.02, t) * (1 - ease(T.smear + 0.08, T.smear + 0.38, t)), rub = (t) => ease(T.smear + 0.25, T.smear + 0.5, t);
  const camf = hold(t0, { tg: P(BX + 2.25, 1.85, BZ + 0.9), w: 2.1, yaw: -6, elev: 7, fov: 40 }, [{ T: T.smear - 0.04, f: 9, w: 1.75, tg: P(BX + 2.3, 1.85, BZ + 0.9) }], { push: 0.0016, type: 'ms' });
  shotB(t0, 'day', boatCam(camf, t0, s, 0.95), (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s);
    const pY = D.deck(-0.55, 1.95), tinP = D.deck(-0.85, 2.85, 0.3);
    TIN.visible = true; TIN.position.copy(tinP); TIN.rotation.set(0, Math.PI - 0.35, 0); TIN.updateMatrixWorld(true); const scoop = TIN.localToWorld(TIN.userData.scoop.clone());
    const redo = (o) => pl(YOU, pY, RY(-8), 'idle', [[0, 'focus'], [T.smear + 0.15, 'grin']], t, { still: true, k2cam: 0.85, hr: [0.3, 0.95, 0.3], ...o });
    const d = dig(t), r = rub(t); redo({}); const rest = hw(YOU, 'l');
    if (d > 0.01) reach(YOU, 'l', rest.clone().lerp(scoop.clone().add(V(0, 0.03, 0)), d), redo);
    else if (r > 0) redo({ hr: [0.42, 1.25, 0.32], hl: [lerp(-0.3, 0.3, r) + 0.07 * Math.sin(t * 14), 1.15 + 0.12 * Math.sin(t * 7), 0.5] });
    GLOOP.visible = t > T.smear - 0.05 && r < 0.95; GLOOP.position.copy(hw(YOU, 'l')).add(V(0, 0.04, 0.03)); GLOOP.scale.setScalar(1.3 * (1 - r * 0.6)); GLOOP.updateMatrixWorld(true); look(YOU, d > 0.2 ? 0.2 : 0.05, d > 0.2 ? -0.25 : 0.1); },
  S_('bay', { ...s, focusOn: YOU, dofType: 'ms' })); }
// A10b ('thick' - 'cold'): now white with grease from head to toe, YOU rubs it over his face with both hands, then grins
// a thumbs up at the lens ("to keep out the cold").
{ const t0 = T.thick, t1 = T.cold, s = so({ seaAmp: 0.6, seaC: V(BX + 2, 0, BZ + 3) }), rubF = (t) => 1 - ease(T.keep - 0.1, T.keep + 0.2, t);
  const camf = hold(t0, { tg: P(BX + 2.2, 2.65, BZ + 1.05), w: 1.85, yaw: -6, elev: 4, fov: 40 }, [{ T: T.grease - 0.03, f: 8, w: 1.5, tg: P(BX + 2.2, 2.72, BZ + 1.05) }], { push: 0.0016, type: 'cu' });
  shotB(t0, 'day', boatCam(camf, t0, s, 0.95), (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s); const rf = rubF(t), w = Math.sin(t * 13);
    pl(YOU_G, D.deck(-0.82, 2.2), RY(-4), 'idle', [[0, 'focus'], [T.keep - 0.05, 'grin']], t, { still: true, k2cam: 0.9,
      hl: rf > 0.5 ? [-0.2 + 0.05 * w, 1.62 + 0.06 * Math.cos(t * 11), 0.36] : [-0.3, 0.95, 0.2], hr: rf > 0.5 ? [0.2 - 0.05 * w, 1.6 - 0.06 * Math.cos(t * 11), 0.36] : [0.42, 1.62, 0.35] });
    GLOOP2.visible = rf > 0.5; GLOOP2.position.copy(hw(YOU_G, 'l')).add(V(0, 0.03, 0.03)); GLOOP2.scale.setScalar(0.7); GLOOP2.updateMatrixWorld(true); },
  S_('bay', { ...s, focusOn: YOU_G, dofType: 'cu' }));
  fx(T.keep + 0.15, 'sparkle', () => hw(YOU_G, 'r').add(V(0.1, 0.12, 0.05)), 0.45); }
// A11 ('cold' - beat 5): "It barely helps": a slop of spray over the rail, YOU (greased white) shakes like a leaf, blue
// lips and chattering teeth, hugging himself; the official behind shrugs.
blueAt.push([T.cold + 0.2, TB(5) + 0.1, 1]);
{ const t0 = T.cold, t1 = T.b5, s = so({ seaAmp: 0.95, seaC: V(BX + 2, 0, BZ + 3) });
  const camf = hold(t0, { tg: P(BX + 2.5, 2.5, BZ + 1.05), w: 2.3, yaw: 6, elev: 3, fov: 40 }, [{ T: T.barely - 0.03, f: 8, w: 1.75, tg: P(BX + 2.35, 2.62, BZ + 1.05) }], { push: 0.0016, type: 'cu' });
  shotB(t0, 'day', boatCam(camf, t0, s, 0.95), (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s);
    pl(YOU_G, D.deck(-0.82, 2.2), RY(4), 'clutch', [[0, 'worried'], [T.barely, 'pain']], t, { still: true, k2cam: 0.9, talk: chatter(t) }); shiver(YOU_G, t, 1.6);
    pl(OFFICIAL, D.deck(-0.25, 3.35), RY(-30), t > T.helps - 0.1 ? 'shrug' : 'idle', [[0, 'sceptical']], t, { k2cam: 0.75 }); look(OFFICIAL, 0, -0.3);
    const sp = SPLASH[1], kS = clamp((t - t0 - 0.1) / 1.1); sp.visible = kS > 0 && kS < 1; sp.position.copy(D.deck(-1.3, 1.6, -0.55)); sp.userData.set(kS, 1.1); sp.updateMatrixWorld(true);
    showLab(SHIV, YOU_G.head.getWorldPosition(V(0, 0, 0)).add(V(0.42, 0.42, 0.1)), 0.62 * pop(T.barely + 0.1, t)); },
  S_('bay', { ...s, focusOn: YOU_G, dofType: 'cu' })); }

// ================= BEAT 5: "Legend says the American swimmer jumped in and climbed straight back out. Historians say
// that probably never happened." (MYTH?)
// A12 (beat 5 - 'jumped'): the legend, in a sepia storybook frame: the American in his stars and stripes on the rail,
// flexing and grinning at the lens, the official nodding.
const legendOn = (t, t0) => { FRAME.userData.fit(cam, ease(t0, t0 + 0.25, t)); };
{ const t0 = T.b5, t1 = T.jumped, s = so({ seaAmp: 0.6, seaC: V(BX + 2, 0, BZ + 3) });
  const camf = hold(t0, { tg: P(BX + 2.75, 2.3, BZ + 1.0), w: 2.7, yaw: -6, elev: 2, fov: 40 }, [{ T: T.american - 0.03, f: 9, w: 2.25, tg: P(BX + 2.5, 2.4, BZ + 1.0) }], { push: 0.0016, type: 'ms' });
  shotB(t0, 'day', boatCam(camf, t0, s, 0.95), (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s);
    const fl = Math.abs(Math.sin(t * 3)); pl(AMERICAN, D.deck(-0.82, 2.25), RY(-6), 'idle', [[0, 'smug'], [T.american, 'grin']], t, { k2cam: 0.85, hl: [-0.45, 1.5 + 0.08 * fl, 0.1], hr: [0.45, 1.5 + 0.08 * fl, 0.1] });
    pl(OFFICIAL, D.deck(-0.45, 3.4), RY(-25), 'nod', [[0, 'happy']], t, { k2cam: 0.75 }); legendOn(t, T.b5); },
  S_('bay', { ...s, focusOn: AMERICAN, dofType: 'ms', expMul: 1.02 })); }
// A12b ('jumped' - 'Historians'): he jumps in (splash) and on "climbed" scrambles straight back up the side and over the
// rail, shivering, a towel round his shoulders.
{ const t0 = T.jumped, t1 = T.historians, s = so({ seaAmp: 0.6, seaC: V(BX + 2, 0, BZ + 3) }), xs = BX + 2.3, zs = BZ + 2.1, tin = t0 + 0.25;
  const camf = hold(t0, { tg: P(BX + 2.3, 1.5, BZ + 1.5), w: 3.1, yaw: 14, elev: 4, fov: 40 }, [{ T: T.climbed - 0.03, f: 10, w: 2.6, tg: P(BX + 2.3, 1.75, BZ + 1.4) }], { push: 0.0014, type: 'fs' });
  shotB(t0, 'day', boatCam(camf, t0, s, 0.9), (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s);
    const sp = SPLASH[0], kS = clamp((t - tin) / 0.9); sp.visible = kS > 0 && kS < 1; sp.position.copy(P(xs, 0, zs)).setY(seaY(xs, zs, t, s)); sp.userData.set(kS, 1.3); sp.updateMatrixWorld(true);
    const rail = D.deck(-1.0, 2.3), deckP = D.deck(-0.7, 2.3);
    if (t < tin) { const k = ease(t0, tin, t); const p = rail.clone().lerp(P(xs, 0, zs).setY(seaY(xs, zs, t, s) - 1.0), k); p.y += Math.sin(k * Math.PI) * 0.5; pl(AMERICAN, p, 0, 'cheer', [[0, 'grin']], t, { still: true, k2cam: 0.85 }); }
    else if (t < T.climbed - 0.1) { swim(AMERICAN, xs, zs, t, s, { depth: lerp(-0.6, 0.32, ease(tin, tin + 0.35, t)), expr: [[0, 'shock']], shiver: 1.5, ring: 0 }); }
    else { const k = ease(T.climbed - 0.1, T.out5, t), wy = seaY(xs, zs, t, s); const p = P(xs, 0, zs).setY(wy - 1.3).lerp(deckP, k); pl(AMERICAN, p, 0, k < 0.95 ? 'climb' : 'clutch', [[0, 'shock'], [T.out5, 'worried']], t, { still: true, k2cam: 0.85, talk: chatter(t) * 0.8 }); if (k > 0.9) { shiver(AMERICAN, t, 1.5); TOWEL.visible = true; AMERICAN.body.add(TOWEL); TOWEL.position.set(0, 1.0, 0); } }
    pl(OFFICIAL, D.deck(-0.45, 3.4), RY(-25), t > T.climbed ? 'shrug' : 'idle', [[0, 'surprised'], [T.climbed, 'sceptical']], t, { k2cam: 0.75 }); legendOn(t, -99); },
  S_('bay', { ...s, focusOn: AMERICAN, dofType: 'fs', expMul: 1.02 }));
  fx(T.out5, 'sparkle', () => AMERICAN.head.getWorldPosition(V(0, 0, 0)).add(V(0.4, 0.3, 0)), 0.4); }
// A13 ('Historians' - beat 6): in a book-lined study the HISTORIAN, spectacles on, a book in one hand, stands by the legend
// painting on its easel and shakes his head; on "never" a red PROBABLY NOT stamp slams onto the picture.
{ const t0 = T.historians, t1 = T.b6, EP = PS(-0.5, 0, 1.45), HP = PS(0.45, 0, 1.75);
  shotB(t0, 'in', hold(t0, { tg: PS(0.0, 1.5, 1.55), w: 2.6, yaw: 0, elev: 4, fov: 40 }, [{ T: T.never - 0.03, f: 8, w: 2.2, tg: PS(-0.1, 1.5, 1.55) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); EASEL.visible = true; EASEL.position.copy(EP); EASEL.rotation.set(0, 0.2, 0); EASEL.updateMatrixWorld(true);
    pl(HISTORIAN, HP, RY(-14), t > T.probably - 0.1 && t < T.happened + 0.3 ? 'shake' : 'idle', [[0, 'focus'], [T.probably, 'sceptical']], t, { k2cam: 0.85, hl: [-0.12, 1.12, 0.35] });
    BOOK.visible = true; BOOK.position.copy(hw(HISTORIAN, 'l')).add(V(0.05, 0.02, 0.05)); BOOK.rotation.set(-1.1, -0.3, 0); BOOK.updateMatrixWorld(true);
    const pic = EASEL.userData.pic.getWorldPosition(V(0, 0, 0)); STAMP.position.copy(pic).add(V(0.03, -0.05, 0.08)); STAMP.quaternion.copy(cam.quaternion); STAMP.userData.set(clamp((t - T.never + 0.05) / 0.3)); STAMP.updateMatrixWorld(true); },
  S_('a_study', { xf: true, focusOn: HISTORIAN, dofType: 'ms' }));
  fx(T.never + 0.1, 'impact', () => EASEL.userData.pic.getWorldPosition(V(0, 0, 0)).add(V(0, 0, 0.15)), 0.5); }

// ================= BEAT 6: "You dive in and fight the waves for eighteen minutes, and win by nearly a hundred metres."
// A14 (beat 6 - 'for'): the dive: YOU, greased white, crouches on the rail and launches out in a flat racing dive on
// "dive" (kick), hits the water in a crown of spray and comes up stroking; the rivals dive behind him.
{ const t0 = T.b6, t1 = T.for6, s = so({ seaAmp: 0.85, seaC: V(BX + 2.5, 0, BZ + 4) }), go = T.dive - 0.02, land = go + 0.5, xs = BX + 2.6, zs = BZ + 4.4;
  const camf = hold(t0, { tg: P(BX + 2.4, 1.6, BZ + 2.5), w: 3.4, yaw: 32, elev: 4, fov: 40 }, [{ T: T.fight - 0.03, f: 12, w: 2.6, tg: P(xs, 0.9, zs) }], { push: 0.0012, type: 'fs' });
  shotB(t0, 'day', boatCam(camf, t0, s, 0.8), (u, t) => { props0(); const D = ride(t, BX, BZ, BYAW, s);
    const rail = D.deck(-1.05, 2.6), wy = seaY(xs, zs, t, s);
    if (t < go) { pl(YOU_G, rail, 0, 'idle', [[0, 'focus']], t, { still: true, k2cam: 0.85, hl: [-0.3, 0.7, 0.45], hr: [0.3, 0.7, 0.45] }); YOU_G.body.rotation.x = 0.45 * ease(t0, go, t); YOU_G.root.position.y -= 0.12 * ease(t0, go, t); YOU_G.root.updateMatrixWorld(true); }
    else if (t < land) { const k = (t - go) / (land - go), p = rail.clone().lerp(P(xs, 0, zs).setY(wy - 0.9), k); p.y += Math.sin(k * Math.PI) * 0.7; pl(YOU_G, p, 0, 'idle', [[0, 'angry']], t, { still: true, k2cam: 0.85, hl: [-0.12, 2.1, 0.4], hr: [0.12, 2.1, 0.4], fl: [-0.06, 0.05, -0.3], fr: [0.06, 0.05, -0.3] });
      YOU_G.root.rotateX(lerp(0.5, 1.5, k)); YOU_G.root.updateMatrixWorld(true); }
    else swim(YOU_G, xs, zs + 0.8 * ease(land, t1, t), t, s, { depth: lerp(-0.5, 0.32, ease(land + 0.1, land + 0.45, t)), stroke: 1, lean: 0.25, expr: [[0, 'angry']], ring: 0 });
    const sp = SPLASH[0], kS = clamp((t - land + 0.03) / 0.9); sp.visible = kS > 0 && kS < 1; sp.position.copy(P(xs, 0, zs)).setY(wy); sp.userData.set(kS, 1.6); sp.updateMatrixWorld(true);
    for (const [c, dz, dl] of [[RIVALS[0], 1.3, 0.35], [RIVALS[1], 3.7, 0.5]]) { const g2 = go + dl; if (t < g2) { pl(c, D.deck(-1.0, dz), 0, 'idle', [[0, 'focus']], t, { still: true, k2cam: 0.8, hl: [-0.3, 0.7, 0.45], hr: [0.3, 0.7, 0.45] }); c.body.rotation.x = 0.4; c.root.updateMatrixWorld(true); }
      else if (t < g2 + 0.5) { const k = (t - g2) / 0.5, x2 = BX + dz, p = D.deck(-1.0, dz).lerp(P(x2, 0, zs - 0.4).setY(wy - 0.9), k); p.y += Math.sin(k * Math.PI) * 0.6; pl(c, p, 0, 'idle', [[0, 'angry']], t, { still: true, k2cam: 0.8, hl: [-0.12, 2.1, 0.4], hr: [0.12, 2.1, 0.4] }); c.root.rotateX(lerp(0.5, 1.5, k)); c.root.updateMatrixWorld(true); }
      else c.root.visible = false; } },
  S_('bay', { ...s, focusOn: YOU_G, dofType: 'fs' }));
  kick([[T.dive + 0.02, 1.4]]); fx(go + 0.5, 'impact', () => P(xs, 0, zs).setY(seaY(xs, zs, go + 0.5, s) + 0.4), 0.55); }
// A15 ('for' - 'win'): eighteen minutes of fighting the swell: YOU crawls head-up toward the lens through big white-capped
// waves, the camera riding the swell ahead of him; the rivals far behind.
{ const t0 = T.for6, t1 = T.win, s = so({ seaAmp: 1.0, seaC: V(5, 0, -60) }), zf = (t) => -62 + (t - t0) * 0.9, xs = 5;
  const camf = (u) => { const t = t0 + u, z = zf(t); return hold(t0, { tg: P(xs, 0.85, z), w: 2.1, yaw: -6, elev: 6, fov: 40 }, [{ T: T.minutes - 0.03, f: 9, w: 1.8 }], { push: 0.0014, type: 'ms' })(u); };
  const cf = bobCam(camf, (u) => { const t = t0 + u, z = zf(t); return W.userData.seaH(xs, z + 3.5, t, s) * 0.6 + W.userData.seaH(xs, z, t, s) * 0.4; }); cf.sec = true; cf.type = 'ms';
  shotB(t0, 'day', cf, (u, t) => { props0();
    swim(YOU_G, xs, zf(t), t, s, { stroke: 1, lean: 0.22, rate: 5.4, depth: 0.4, expr: [[0, 'angry'], [T.minutes, 'pain']], ring: 0, ringS: 0.75, talk: 0.2 });
    swim(RIVALS[0], xs - 3.5, zf(t) - 9, t, s, { stroke: 1, lean: 0.22, ph: 1.3, expr: [[0, 'pain']], ring: 1 }); swim(RIVALS[2], xs + 3.2, zf(t) - 14, t, s, { stroke: 1, lean: 0.22, ph: 2.6, expr: [[0, 'pain']], ring: 2 }); },
  S_('bay', { ...s, focusOn: YOU_G, dofType: 'ms', crowd: 0.2 })); }
// A16 ('win' - beat 7): YOU staggers up out of the surf onto the beach, arms up on "hundred"; the crowd behind the rope
// cheers and waves hats; the rivals are tiny heads far out in the bay.
{ const t0 = T.win, t1 = T.b7, s = so({ seaAmp: 0.8, seaC: V(0, 0, -20) }), up = (t) => ease(T.hundred - 0.2, T.hundred + 0.15, t);
  shotB(t0, 'day', hold(t0, { tg: G(-0.8, 1.4, 1.45), w: 2.7, yaw: 62, elev: 5, fov: 40 }, [{ T: T.hundred - 0.03, f: 10, w: 2.3, tg: G(-0.7, 1.9, 1.6) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); const k = up(t);
    X.walkTo(YOU_G, G(-1.1, -0.4), G(-0.7, 1.9), (t - t0) / (t1 - t0), 0, 0.72, RY(40), 'idle', [[0, 'pain'], [T.hundred, 'laugh']], t, { step: 0.42, hl: k > 0 ? [-0.5, lerp(0.8, 1.85, k), 0.15] : undefined, hr: k > 0 ? [0.5, lerp(0.8, 1.85, k), 0.15] : undefined });
    YOU_G.body.rotation.z += Math.sin(t * 4.2) * 0.06 * (1 - k); YOU_G.root.updateMatrixWorld(true);
    for (const [c, x, z, ph] of [[RIVALS[0], -14, -70, 0.5], [RIVALS[2], -6, -95, 1.9]]) swim(c, x, z, t, s, { stroke: 1, lean: 0.22, ph, expr: [[0, 'pain']] });
    pl(OFFICIAL, G(-2.9, 4.4), RY(30), 'cheer', [[0, 'grin']], t, { k2cam: 0.75 }); pl(GENT, G(-6.6, 7.0), RY(40), 'cheer', [[0, 'laugh']], t, { k2cam: 0.75 }); },
  S_('bay', { ...s, focusOn: YOU_G, dofType: 'ms', crowd: 1, xf: true }));
  fx(T.hundred + 0.05, 'sparkle', () => YOU_G.head.getWorldPosition(V(0, 0, 0)).add(V(0.5, 0.4, 0)), 0.5); }
}
