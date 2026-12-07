// Ep 030 shots, beats 0-4 (0 to TB(5)): frozen in on purpose, DAY 1 (the captain stops the engines), MONTH 1 (sunset,
// forty below, frozen eyelashes), the polar bears and the guard with the flare gun, MONTH 5 (the crack through the camp).
// Owner: agent A. build(X) pushes this part's shots with X.shot() in time order.
// Sets: prototypes/ricks-look/arctic.js arcticWorld, registered as X.SETS.ice (indoor-lit: the set's own sky dome and
//   light). Origin = the camp centre on the ice; the ship lies along x with its centre at (0, 0, -50), bow +x, the camp on
//   its starboard (+z) side; the bridge room is inside the superstructure (marks.bridge / lever / key / stand).
//   Shot options read by the set (put them in the shot's options, next to place): sky (0 day, 1 sunset, 2 night; default
//   2), lamps, smoke, crack [grow, open], sun, aurora, stars, crust (hull frost crust 0..1, default 1).
// Registered for shots_b.js on X.P030 = { YOU, CAPTAIN, GUARD, COLL: [yellow, blue], FROST (YOU's frost state: FROST.k
//   0..1 frosts YOU's lashes and brows; set it in every shot that shows YOU), ARC (the arctic.js module), W (the set),
//   P (set-local -> world), BEARS [5], props: { MUG, BOARD, CORER, FLARE, THERMO } }. Hand props hang on the cast: hide
//   them in B's shots with X.P030.props0().
import * as ARC from '../../prototypes/ricks-look/arctic.js';
import { makeHat } from '../../prototypes/ricks-look/hats.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, place, shot, hold, fx, cam, fromCam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const W = X.SETS.ice || X.addSet('ice', ARC.arcticWorld(THREE, {}));
const WU = W.userData, MK = WU.marks, P = (x, y, z) => wp(W, V(x, y, z)), PV = (v, dy = 0) => wp(W, v.clone().add(V(0, dy, 0)));
const SHIP = WU.ship, CR = WU.crack.userData, zAt = CR.zAt;
// the set's update also handles the hull crust and the dragged tent (by time, so B's shots see the camp as left)
const TDRAG = WT(4, 'drag'), DRAGZ = 2.6, TENT = WU.tents[1], TENT0 = TENT.position.clone();
{ const u0 = WU.update; WU.update = (t, s = {}) => { u0(t, s); const c = s.crust ?? 1.6; SHIP.userData.crust.scale.y = typeof c === 'function' ? c(t) : c;
    TENT.position.z = TENT0.z + DRAGZ * ease(TDRAG, TB(5) - 0.1, t); for (const cb of WU.cables) cb.mesh.visible = !s.noCables; }; }

// ---------------- cast ----------------
const FROST = ARC.frostFace();
const parka = (seed, o, extra = {}) => { const c = X.addCast(makeSticky(THREE, { ...ARC.parkaSpec(seed, o), ...extra })); ARC.dressParka(THREE, c, o); return c; };
const YOU = parka(21, { color: '#ef4a24' }, FROST.spec);
const GUARD = parka(27, { color: '#2f7a46', goggles: false, fur: '#e8dcc0' });
const COLL = [parka(24, { color: '#ffc21a', goggles: false }), parka(25, { color: '#2a7be0' })];
const CAPTAIN = X.addCast(makeSticky(THREE, { seed: 31, hat: 'captain', hatC: '#1f2a48', trimC: '#e8c25a', hair: '#e8e4dc', beard: '#f4f2ee', costume: { base: '#22305a', stripes: '#2a3a68', stripeN: 9, collar: '#f4f2ee' }, legC: '#22283a', limbC: '#22305a', shoe: '#1a1a1a' }));
{ const hg = CAPTAIN.hat, old = hg && hg.children[0]; if (old) { const cap = makeHat(THREE, 'kepi', { color: '#f6f6f2', band: '#1c2748', peak: '#101218', trim: '#e8c25a', flat: true });
    cap.position.copy(old.position); cap.position.y += 0.02; cap.rotation.copy(old.rotation); cap.scale.set(old.scale.x * 1.02, old.scale.y * 1.05, old.scale.z); hg.remove(old); hg.add(cap); } }

// ---------------- props ----------------
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const hp = (o, c, s = 'r') => { o.traverse(m => (m.userData.noCheck = true)); c.hand(s).add(o); o.visible = false; return o; };
const MUG = hp((() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 18), std('#2a6fd0')); b.position.y = 0.05; g.add(b);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 18), std('#f2f2ee')); rim.position.y = 0.1; g.add(rim); const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 14), std('#2a6fd0')); h.position.set(0.055, 0.05, 0); g.add(h); g.scale.setScalar(1.7); return g; })(), YOU);
const BOARD = hp((() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.012), std('#8a5a2a')); g.add(b); const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.004), std('#f6f4ec')); p.position.z = 0.009; g.add(p);
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.02), std('#c8ccd2', { metalness: 0.5 })); c.position.set(0, 0.15, 0.01); g.add(c); g.scale.setScalar(1.6); return g; })(), YOU, 'l');
const CORER = hp((() => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 12), std('#c8ccd2', { metalness: 0.5, roughness: 0.3 })); s.position.y = -0.55; g.add(s);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.15, 12), std('#f2b51e')); tip.position.y = -1.15; g.add(tip); const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 8), std('#e8322a')); hnd.rotation.z = Math.PI / 2; hnd.position.y = 0.08; g.add(hnd); g.scale.setScalar(1.3); return g; })(), YOU);
const FLARE = hp(ARC.flarePistol(THREE), GUARD); FLARE.scale.setScalar(2.0);
const CRATE = hp((() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.38, 0.4), std('#c8ccd2', { metalness: 0.45, roughness: 0.35 })); g.add(b); const r = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.42), std('#8a929c')); r.position.y = 0.12; g.add(r); return g; })(), COLL[0], 'r');
const THERMO = X.addProp(ARC.thermometer(THREE, { temp: -20 }));
const ROPES = [0, 1, 2].map(() => { const r = X.addProp(new THREE.Mesh(new THREE.BufferGeometry(), std('#5a2e12', { roughness: 0.75 }))); r.userData.noCheck = true; return r; });
const SIXTY = X.addProp((() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.font = '800 150px Poppins, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#ffd23a'; x.strokeStyle = '#17121c'; x.lineWidth = 16; x.beginPath(); x.roundRect(40, 30, 432, 196, 50); x.fill(); x.stroke(); x.fillStyle = '#17121c'; x.fillText('60+', 256, 136);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); s.renderOrder = 9; s.userData.noDepth = s.userData.noCheck = true; s.userData.inkClass = 'hidden'; return s; })());
const props0 = () => { for (const o of [MUG, BOARD, CORER, FLARE, CRATE]) o.visible = false; FROST.state.k = 0; for (const c of [YOU, GUARD, CAPTAIN, ...COLL]) c.head.rotation.y = 0; };   // pose() does not reset head yaw
const BEARS = [0, 1, 2, 3, 4].map(i => X.addBeast(ARC.polarBear(THREE, { seed: i + 1, scale: [1.3, 0.95, 1.05, 0.9, 0.95][i] })));
// YOU's frost over A's range as a pure function of t (B's range keeps FROST.state.k)
FROST.state.fn = (t) => { if (t >= TB(5)) return null; const Tf2 = WT(2, 'freeze');
  if (t >= WT(4, 'and')) return 0.9; if (t >= TB(4)) return 0.8; if (t >= WT(3, 'a')) return 0.85; if (t >= TB(3)) return 0.7;
  if (t >= WT(2, 'your')) return lerp(0.25, 1, ease(Tf2 - 0.25, Tf2 + 0.15, t)); if (t >= WT(0, 'and') && t < TB(1)) return 0.25; return 0; };
X.P030 = { YOU, CAPTAIN, GUARD, COLL, FROST, ARC, W, P, BEARS, props: { MUG, BOARD, CORER, FLARE, THERMO, CRATE }, props0 };

// ---------------- helpers ----------------
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));
const S_ = (o) => ({ place: 'ice', noFit: true, ...o });
const kick = (k) => { X.S.at(-1).kicks = k; };
const invY = (Y) => (Y > 1.27 ? Y + 0.13 : Y > 0.92 ? (Y - 0.29) / 0.7 : Y);
function reach(c, s, Wp, redo, extra = {}) { redo(extra); const L = c.body.worldToLocal(Wp.clone()), sg = s === 'r' ? 1 : -1; redo({ ...extra, [s === 'r' ? 'hr' : 'hl']: [(L.x - sg * 0.045) / 0.8, invY(L.y), L.z / 0.55] }); }
// a bear walking a -> b (set-local, y 0) at its walk speed starting at time t0 (loops back to a past b); pose overrides
const bearAt = (B, a, b, t, t0, o = {}) => { const d = b.clone().sub(a), L = d.length(), v = (o.speed ?? 1.1) * (B.children[0].scale.x), s = clamp((t - t0) * v, 0, L);
  B.visible = true; B.position.copy(PV(a.clone().lerp(b, s / L))); B.rotation.y = Math.atan2(d.x, d.z); B.userData.update(t, { pose: o.pose || 'walk', speed: v, look: o.look }); B.updateMatrixWorld(true); };
const aimProp = (o, dir, side) => { const z = dir.clone().normalize(), x = side.clone().sub(z.clone().multiplyScalar(side.dot(z))).normalize(), y = z.clone().cross(x);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); o.parent.updateMatrixWorld(true); const pq = o.parent.getWorldQuaternion(new THREE.Quaternion()); o.quaternion.copy(pq.invert().multiply(q)); o.updateMatrixWorld(true); };
X.P030.aimProp = aimProp;
const groundY = (x, z) => { const h = WU.ground.userData.height; return h ? Math.max(0, h(x, z)) : 0; };
const shiver = (c, t, a = 1) => { c.head.rotation.z += Math.sin(t * 31) * 0.025 * a; c.body.position.x += Math.sin(t * 27) * 0.006 * a; c.root.updateMatrixWorld(true); };
const NIGHT = { sky: 2 }, DAY = { sky: 0 };

// ================= BEAT 0: "I dare you to freeze your ship into the Arctic ice on purpose, and live there for a whole year." =====
// A1a (0 - 'into'): polar night, the red icebreaker locked in the floodlit ice; YOU in front of it waves you on, then points
// back at the ship on "freeze" as the frost crust creaks up the hull (sparkles along the waterline).
{ const t0 = 0, Tf = WT(0, 'freeze'), Ts = WT(0, 'ship');
  const AIM = V(12, 9, -50), C = AIM.clone().add(V(Math.cos(0.42), 0, Math.sin(0.42)).multiplyScalar(118)); C.y = groundY(C.x, C.z) + 1.0;
  const dir = AIM.clone().sub(C).setY(0).normalize(), right = V(-dir.z, 0, dir.x), YL = C.clone().addScaledVector(dir, 3.6).addScaledVector(right, 0.52); YL.y = groundY(YL.x, YL.z);
  const base = fromCam(W, { p: C, l: AIM }, 46), yawC = Math.atan2(-dir.x, -dir.z) * 180 / Math.PI;
  shot(t0, 'in', hold(t0, base, [], { push: 0, type: 'ws' }),
  (u, t) => { props0();
    place(YOU, PV(YL), RY(yawC - 28), t < Tf ? 'wave' : 'point', [[0, 'grin'], [Tf, 'smug']], t, t < Tf ? {} : { hr: [-0.55, 1.55, -0.3] }); },
  S_({ focusOn: YOU, ...NIGHT, crust: (t) => lerp(0.3, 2.2, ease(Tf - 0.1, WT(0, 'ice'), t)), dofType: 'ws' }));
  fx(Tf + 0.15, 'sparkle', () => P(30, 3, -39), 4); }
// A1b ('into' - 'and'): low by the hull: rime and ice crust creeping up the red plates; YOU pats the hull, shrugs "on purpose".
{ const t0 = WT(0, 'into'), Tp = WT(0, 'purpose'), YP = P(15.5, 0, -36.6);
  shot(t0, 'in', hold(t0, { tg: P(15.3, 1.25, -37.0), w: 2.4, yaw: 62, elev: 2, fov: 40 }, [{ T: Tp, f: 10, w: 2.15 }], { push: 0.0018, type: 'fs' }),
  (u, t) => { props0(); const pat = t < Tp - 0.1;
    place(YOU, YP, RY(20), pat ? 'idle' : 'shrug', [[0, 'focus'], [Tp, 'grin']], t, pat ? { hl: [-0.42, 1.25 + Math.max(0, Math.sin(t * 9)) * 0.06, -0.45] } : {}); },
  S_({ focusOn: YOU, ...NIGHT, crust: (t) => lerp(1.6, 2.2, ease(t0, Tp, t)) }));
}
// A2 ('and' - beat 1): at the yellow tent: YOU with a steaming mug, a cheerful shrug; snap zoom on "year".
{ const t0 = WT(0, 'and'), Tw = WT(0, 'whole'), Ty = WT(0, 'year'), YP = P(-2.6, 0, -3.0);
  shot(t0, 'in', hold(t0, { tg: P(-2.75, 1.5, -3.0), w: 2.3, yaw: 14, elev: 3, fov: 40 }, [{ T: Ty - 0.03, f: 7, w: 1.6, tg: P(-2.65, 1.62, -3.0) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); MUG.visible = true; FROST.state.k = 0.25;
    place(YOU, YP, RY(10), t < Tw ? 'drink' : 'shrug', [[0, 'happy'], [Tw, 'grin']], t, t < Tw ? { hr: [0.18, 1.3, 0.35] } : { hr: [0.5, 1.32, 0.22] }); shiver(YOU, t, 0.4); },
  S_({ focusOn: YOU, ...NIGHT }));
  fx(t0 + 0.05, 'steam', () => YOU.handWorld('r').add(V(0, 0.22, 0)), 0.45); }

// ================= BEAT 1: "It's twenty nineteen. You're a scientist on an icebreaker, and the captain switches off the engines in the ice." (DAY 1)
// A3a (beat 1 - 'You're'): DAY 1, low sun: the whole red ship in the ice, funnel smoking, crew unloading at the gangway.
const GF = MK.gangwayFoot;
{ const t0 = TB(1), t1 = WT(1, "You're");
  shot(t0, 'in', hold(t0, { tg: P(2, 12, -48), w: 74, yaw: 38, elev: 5, fov: 40 }, [], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); CRATE.visible = true;
    X.walkTo(COLL[0], PV(GF, 0).add(V(-0.4, 0, 1.2)), P(1.3, 0, -22), u, 0, 1, 0, 'hold', 'focus', t, { hr: [0.12, 1.04, 0.3], hl: [-0.12, 1.04, 0.3] });
    place(COLL[1], PV(GF).add(V(3, 0, 2)), RY(30), 'point', 'grin', t); place(YOU, PV(GF).add(V(4.5, 0, 3.5)), RY(20), 'idle', 'happy', t); },
  S_({ focusOn: YOU, xf: true, ...DAY, smoke: 1, dofType: 'ws' }));
  void t1; }
// A3b ("You're" - 'and'): YOU at the gangway foot with a clipboard, ticking boxes; a colleague carries a crate past behind.
{ const t0 = WT(1, "You're"), Tsc = WT(1, 'scientist'), Tic = WT(1, 'icebreaker'), YP = PV(GF).add(V(3.2, 0, 3.6));
  shot(t0, 'in', hold(t0, { tg: YP.clone().add(V(0.1, 1.45, 0)), w: 2.5, yaw: 24, elev: 2, fov: 40 }, [{ T: Tic, dur: 0.7, w: 3.4, tg: YP.clone().add(V(-0.6, 1.9, -0.5)), elev: -2 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); BOARD.visible = true; CRATE.visible = true;
    place(YOU, YP, RY(20), 'idle', [[0, 'focus'], [Tsc, 'grin'], [Tic, 'happy']], t, { hl: [-0.12, 1.12, 0.36], hr: [-0.02 + Math.sin(t * 10) * 0.03, 1.12, 0.4] });
    X.walkTo(COLL[0], YP.clone().add(V(-3.0, 0, -3.0)), YP.clone().add(V(1.6, 0, -3.1)), u, 0, 1, RY(90), 'hold', 'focus', t, { hr: [0.12, 1.04, 0.3], hl: [-0.12, 1.04, 0.3] }); },
  S_({ focusOn: YOU, ...DAY, smoke: 1 }));
}
// A4a ('and' - 'off'+): the bridge: the captain grabs the big engine lever and hauls it back to STOP on "switches", then
// turns the key; the green lamp goes red.
const BR = { st: MK.stand, cap: MK.stand.clone().add(V(-0.85, 0, 0.1)) };
const T4b = (WT(1, 'off') + WT(1, 'engines')) / 2 + 0.12;
{ const t0 = WT(1, 'and'), Tsw = WT(1, 'switches'), Toff = WT(1, 'off');
  const lvK = (t) => ease(Tsw - 0.05, Tsw + 0.35, t), keyK = (t) => ease(Toff + 0.05, Toff + 0.3, t);
  const knob = (t) => { const rz = lerp(-0.55, 0.45, lvK(t)); return PV(BR.st, 1.14).add(V(-0.05 - Math.sin(rz) * 0.44, Math.cos(rz) * 0.44, -0.18)); };
  shot(t0, 'in', hold(t0, { tg: PV(BR.cap, 1.4).add(V(0.35, 0, -0.1)), w: 1.7, yaw: 22, elev: 6, fov: 50 }, [{ T: Tsw, f: 8, w: 1.45 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); SHIP.userData.lever(lvK(t)); SHIP.userData.key(keyK(t));
    const cp = (o) => place(CAPTAIN, PV(BR.cap), RY(45), 'idle', [[0, 'focus'], [Tsw, 'angry'], [Toff + 0.2, 'smug']], t, { still: true, ...o });
    reach(CAPTAIN, 'r', knob(t).add(V(0, 0.02, 0)), cp, t > Toff ? { hl: [-0.1 + 0.5, 1.15, 0.45] } : {}); },
  S_({ focusOn: CAPTAIN, xf: true, ...DAY, smoke: 1, sun: V(0.6, 0.5, 0.6) }));
  fx(Tsw + 0.3, 'impact', () => knob(Tsw + 0.4), 0.35); }
// A4b ('off'/'engines' - beat 2): outside: the funnel's smoke dies on "engines"; the radar keeps turning.
{ const t0 = T4b, Te = WT(1, 'engines');
  shot(t0, 'in', hold(t0, { tg: PV(MK.funnelTop, -2.5), w: 24, yaw: 62, elev: 6, fov: 40 }, [{ at: 0.1, dur: 1.0, w: 20 }], { push: 0.001, type: 'ws' }),
  (u, t) => { props0(); },
  S_({ xf: true, ...DAY, smoke: (t) => 1 - ease(Te + 0.1, Te + 0.9, t), dofType: 'ws' }));
  fx(Te + 0.1, 'smoke', () => PV(MK.funnelTop, 1), 1.6); }

// ================= BEAT 2: "Then the sun sets and doesn't come back for months. It's forty below, and your eyelashes freeze." (MONTH 1)
// A5 (beat 2 - "It's"): the sun slides below the ice horizon behind the ship, the sky goes deep violet, stars and the
// aurora come out, the ship's floodlights flick on.
{ const t0 = TB(2), Tsets = WT(2, 'sets'), Tm = WT(2, 'months');
  const ph = (t) => (t < Tsets ? lerp(0.55, 1.0, ease(t0, Tsets, t)) : lerp(1.0, 2.0, ease(Tsets, Tm - 0.1, t)));
  shot(t0, 'in', hold(t0, { tg: P(-14, 13, -56), w: 66, yaw: 24, elev: 4, fov: 40 }, [{ T: Tm, f: 10, w: 60 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); },
  S_({ xf: true, sky: ph, lamps: (t) => (t >= Tm - 0.05 ? 1 : 0), dofType: 'ws' }));
  fx(Tm + 0.03, 'glow', () => P(12.5, 32.4, -47.4), 4); }
// A6 ("It's" - 'your'): the thermometer insert: the red column drops to minus forty, frost creeps over the glass.
{ const t0 = WT(2, "It's"), Tf = WT(2, 'forty'), Tb = WT(2, 'below'), TP = PV(MK.thermo, 0.36).add(V(0, 0, 0.12));
  shot(t0, 'in', hold(t0, { tg: TP.clone().add(V(0, -0.06, 0)), w: 0.62, yaw: 12, elev: 3, fov: 40, oy: 0 }, [{ T: Tf, f: 8, w: 0.5, tg: TP.clone().add(V(0, -0.14, 0)) }], { push: 0.0015, type: 'insert' }),
  (u, t) => { props0(); THERMO.visible = true; THERMO.position.copy(TP); THERMO.rotation.set(0, RY(12), 0); THERMO.userData.set(lerp(-18, -40, ease(t0 + 0.1, Tb, t)), lerp(0.15, 1, ease(t0, Tb + 0.3, t))); },
  S_({ ...NIGHT, dofType: 'insert' }));
}
// A7 ('your' - beat 3): close on YOU in the hood: breath steam, the lashes and brows frost white on "freeze"; a stiff blink, shivering.
{ const t0 = WT(2, 'your'), Tf = WT(2, 'freeze'), YP = P(-5.5, 0, -1.5);
  shot(t0, 'in', hold(t0, { tg: YP.clone().add(V(0, 1.62, 0)), w: 1.25, yaw: 8, elev: 2, fov: 40 }, [{ T: Tf, f: 6, w: 1.02 }], { push: 0.0015, type: 'cu' }),
  (u, t) => { props0(); FROST.state.k = lerp(0.25, 1, ease(Tf - 0.25, Tf + 0.15, t));
    place(YOU, YP, RY(6), 'clutch', [[0, 'worried'], [Tf, 'shock'], [Tf + 0.35, 'sleepy']], t, { still: true }); shiver(YOU, t, 1.4); },
  S_({ focusOn: YOU, ...NIGHT }));
}

// ================= BEAT 3: "Polar bears keep wandering past, more than sixty of them, so a guard with a flare gun follows you everywhere."
// A8 (beat 3 - 'more'): low on the ice: a big polar bear plods past the edge of the floodlit camp; YOU freezes mid-step.
{ const t0 = TB(3), Tb = WT(3, 'bears'), BA = V(2.6, 0, 12.4), BB = V(-3.0, 0, 12.2), YP = P(-0.9, 0, 14.6);
  shot(t0, 'in', hold(t0, { tg: P(0.2, 1.15, 13.2), w: 3.6, yaw: 172, elev: 1, fov: 40 }, [{ T: Tb, f: 12, w: 3.3 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); FROST.state.k = 0.7; bearAt(BEARS[0], BA, BB, t, t0 - 0.5, { speed: 0.6 });
    place(YOU, YP, RY(195), 'idle', [[0, 'focus'], [Tb, 'shock']], t, { still: true, fr: [0.12, 0.2, 0.25], hl: [-0.35, 1.2, 0.2], hr: [0.3, 1.0, 0.1] }); YOU.head.rotation.y = lerp(0, 0.35, ease(Tb, Tb + 0.25, t)); YOU.root.updateMatrixWorld(true); },
  S_({ focusOn: YOU, ...NIGHT, dofType: 'ws', beams: 0.4 }));
}
// A9 ('more' - 'a'): looking out from the camp edge across the floodlit ice: bears everywhere at different distances;
// "60+" pops on "sixty".
{ const t0 = WT(3, 'more'), Tsx = WT(3, 'sixty');
  const paths = [[V(2.2, 0, 15.5), V(-1.2, 0, 15.0)], [V(-3.6, 0, 22), V(-1.8, 0, 24)], [V(3.2, 0, 27), V(5.0, 0, 25.5)], [V(-2.0, 0, 33), V(-4.5, 0, 34)], [V(1.0, 0, 40), V(3.5, 0, 41)]];
  shot(t0, 'in', hold(t0, { tg: P(0, 1.9, 22), w: 7.2, yaw: 176, elev: 2, fov: 26 }, [{ T: Tsx, f: 9, w: 6.4 }], { push: 0.0014, type: 'ws' }),
  (u, t) => { props0(); BEARS.forEach((B, i) => bearAt(B, paths[i][0], paths[i][1], t, t0 - 0.3 * i, { pose: i === 2 ? 'sniff' : 'walk' }));
    SIXTY.visible = t >= Tsx; const k = ease(Tsx, Tsx + 0.12, t); SIXTY.position.copy(P(0, 5.6, 24)); SIXTY.scale.set(3.6 * (0.6 + 0.4 * k), 1.8 * (0.6 + 0.4 * k), 1); },
  S_({ ...NIGHT, dofType: 'ws', beams: 0.4, sun: V(-0.5, 0.6, 0.6) }));
  fx(Tsx, 'sparkle', () => P(-1.6, 6.3, 24), 1.2); }
// A10 ('a' - beat 4): YOU trudges toward the camera with the ice corer; the guard right beside, flare pistol up, glancing
// round; on "everywhere" YOU stops, the guard bumps to a stop too.
{ const t0 = WT(3, 'a'), Tg = WT(3, 'guard'), Tfl = WT(3, 'flare'), Tev = WT(3, 'everywhere');
  const YA = P(-1.0, 0, -6.0), YB = P(-1.0, 0, -2.2), GA = P(0.5, 0, -6.6), GB = P(0.5, 0, -2.75);
  const uStop = (Tev - t0) / (TB(4) - t0);
  shot(t0, 'in', hold(t0, { tg: P(-0.2, 1.5, -4.9), w: 3.1, yaw: 8, elev: 3, fov: 40 }, [{ at: 0.05, dur: Tev - t0, tg: P(-0.2, 1.5, -2.6), w: 2.9 }, { T: Tev, f: 8, w: 2.85, tg: P(-0.2, 1.55, -2.5) }], { push: 0.0012, type: 'ms' }),
  (u, t) => { props0(); CORER.visible = true; FLARE.visible = true; FROST.state.k = 0.85;
    X.walkTo(YOU, YA, YB, u, 0, uStop, RY(0), 'hold', [[0, 'focus'], [Tev + 0.1, 'sceptical']], t, { hr: [0.12, 1.12, 0.35], hl: [-0.1, 1.0, 0.35] });
    const gl = Math.sin(t * 3.1) * 0.6; X.walkTo(GUARD, GA, GB, u, 0.04, Math.min(1, uStop + 0.04), RY(0), 'idle', [[0, 'focus'], [Tg, 'sceptical'], [Tev + 0.15, 'surprised']], t, { hr: [0.34, 1.5, 0.3], look: 1 });
    if (t > Tev + 0.05) { GUARD.body.rotation.x = -0.12 * Math.exp(-(t - Tev) * 6); } GUARD.head.rotation.y = t < Tev ? clamp(gl * 0.5, -0.3, 0.3) : 0; GUARD.root.updateMatrixWorld(true); aimProp(FLARE, V(0.25, 1, 0.1), V(0, 0, 1)); },
  S_({ focusOn: YOU, ...NIGHT }));
  fx(Tev + 0.05, 'dust', () => P(-0.25, 0.05, -2.4), 0.6); }

// ================= BEAT 4: "Then the ice cracks. A split opens right through your camp, and you drag the tents to safety." (MONTH 5)
const Tcr = WT(4, 'cracks'), Tsp = WT(4, 'split'), Tcamp = WT(4, 'camp');
const crackS = (t) => [ease(Tcr - 0.3, Tcr + 0.12, t), t < Tsp ? 0.12 * ease(Tcr, Tcr + 0.3, t) : lerp(0.12, 3.0, ease(Tsp, Tcamp + 0.1, t))];
// A11 (beat 4 - 'A'): ground-level insert, lens 0.4 m above the snow: on "cracks" a jagged inky crack (blue ice walls,
// splinters) shoots from YOU's boots straight at the lens in ~0.3 s; impact, snow puffs, a kick; YOU hops back in shock.
// The crack here is a local mesh (CRK) on slab A; the world crack stays closed in this shot.
const CRK = (() => { const g = new THREE.Group(), mk = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -6 });
  const core = new THREE.Mesh(new THREE.BufferGeometry(), mk('#04060c')), wall = new THREE.Mesh(new THREE.BufferGeometry(), mk('#3f8fe0')), lip = new THREE.Mesh(new THREE.BufferGeometry(), mk('#bfe4ff')), spl = new THREE.Mesh(new THREE.BufferGeometry(), mk('#eaf6ff'));
  for (const m of [core, wall, lip, spl]) { m.userData.noCheck = true; m.userData.inkClass = 'hidden'; g.add(m); } wall.renderOrder = 1; core.renderOrder = 2; lip.renderOrder = 0; spl.renderOrder = 3;
  // the zig-zag, far end (u 0, at YOU's boots) to near end (u 1, under the lens), in the group's frame: x along the crack toward the lens, z sideways
  const N = 14, pts = []; for (let i = 0; i <= N; i++) { const u = i / N; pts.push([u * 5.2, i === 0 ? 0 : ((i % 2 ? 1 : -1) * (0.16 + 0.22 * ((i * 37 % 11) / 11)) * (0.5 + u))]); }
  const half = (u) => 0.05 + 0.26 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.6 * (0.6 + 0.6 * u);
  const strip = (len, wOf, y) => { const pos = [], idx = []; let n = 0; for (let i = 0; i < N; i++) { const [xa, za] = pts[i], [xb, zb] = pts[i + 1]; for (let k = 0; k <= 3; k++) { const f = k / 3, x = xa + (xb - xa) * f, z = za + (zb - za) * f, u = x / 5.2; if (u > len) break;
        const w = wOf(u) * Math.min(1, (len - u) * 9); pos.push(x, y, z - w, x, y, z + w); if (n) idx.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2); n++; } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); return geo; };
  const splinters = (len) => { const pos = []; for (let i = 1; i < N; i++) { const [x, z] = pts[i], u = x / 5.2; if (u > len - 0.02) break; const w = half(u);
      for (const sd of [-1, 1]) { const L = 0.12 + 0.22 * ((i * 13 + (sd > 0 ? 5 : 0)) % 7) / 7, a = sd * (0.9 + 0.5 * ((i * 7) % 5) / 5); pos.push(x - 0.05, 0.012, z + sd * w, x + 0.05, 0.012, z + sd * w, x + Math.sin(a) * 0.04 * sd, 0.012, z + sd * (w + L)); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return geo; };
  g.userData.set = (len) => { g.visible = len > 0.001; if (!g.visible) return; for (const [m, f] of [[lip, () => strip(len, (u) => half(u) + 0.07, 0.006)], [wall, () => strip(len, (u) => half(u) + 0.03, 0.009)], [core, () => strip(len, (u) => half(u) * 0.78, 0.012)], [spl, () => splinters(len)]]) { m.geometry.dispose(); m.geometry = f(); } };
  return X.addProp(g); })();
{ const t0 = TB(4), SY = 0.11, ZC = -2.6, FAR = V(0.9, 0, ZC), CAMP = V(6.5, SY + 0.4, ZC + 0.12);   // slab A top ~0.11 (0.03 + bevel)
  const grow = (t) => (t < Tcr - 0.05 ? 0.06 * ease(t0 + 0.3, Tcr - 0.05, t) : lerp(0.06, 1, ease(Tcr - 0.05, Tcr + 0.27, t)));
  const atU = (u) => P(FAR.x + u * 5.2, SY + 0.05, FAR.z);
  shot(t0, 'in', hold(t0, fromCam(W, { p: CAMP, l: V(1.2, SY + 0.58, ZC + 0.08) }, 40), [], { push: 0.0008, type: 'ws' }),
  (u, t) => { props0(); FROST.state.k = 0.8; CRK.visible = true; CRK.position.copy(PV(FAR, SY)); CRK.rotation.set(0, 0, 0); CRK.userData.set(grow(t));
    const j = clamp((t - Tcr - 0.04) / 0.42), hop = Math.sin(j * Math.PI) * 0.3, back = ease(Tcr + 0.04, Tcr + 0.46, t) * 0.7;
    place(YOU, P(FAR.x - 0.35 - back, 0, FAR.z - 0.5).add(V(0, hop, 0)), RY(64), 'idle', [[0, 'focus'], [Tcr - 0.02, 'shock']], t,
      t < Tcr ? { hl: [-0.3, 1.05, 0.25], hr: [0.3, 1.05, 0.25] } : { still: true, hl: [-0.45, 1.62, 0.25], hr: [0.45, 1.62, 0.25], fl: [-0.12, 0.14 * Math.sin(j * Math.PI), 0.18] });
    if (t < Tcr) { YOU.head.rotation.x = 0.25; YOU.root.updateMatrixWorld(true); } },
  S_({ focusOn: YOU, xf: true, ...NIGHT, crack: [0, 0], noCables: true, dofType: 'ws', beams: 0.5 }));
  kick([[Tcr + 0.02, 1.0], [Tcr + 0.24, 1.6]]);
  fx(Tcr - 0.02, 'impact', () => atU(0.05).add(V(0, 0.1, 0)), 0.6); fx(Tcr + 0.08, 'dust', () => atU(0.3).add(V(0, 0, 0.35)), 0.35); fx(Tcr + 0.17, 'dust', () => atU(0.62).add(V(0, 0, -0.4)), 0.35); fx(Tcr + 0.26, 'impact', () => atU(0.9).add(V(0, 0.08, 0.3)), 0.3); }
// A12 ('A' - 'and'): high over the camp: the crack widens into a lead of black, steaming water between the tents and huts;
// the cables stretch across it.
{ const t0 = WT(4, 'A');
  shot(t0, 'in', hold(t0, { tg: P(0, 0, 1.0), w: 30, yaw: 14, elev: 48, fov: 40 }, [{ T: WT(4, 'camp'), f: 14, w: 26 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); FROST.state.k = 0.8;
    walkerPanic(t); },
  S_({ ...NIGHT, crack: crackS, dofType: 'ws', beams: 0, snow: 0 }));
  fx(Tsp + 0.1, 'impact', () => P(-4, 0.3, zAt(-4) + 1), 1.6); }
function walkerPanic(t) { place(YOU, P(-5.5, 0, 5.5), RY(180), 'head', 'shock', t); place(COLL[0], P(3.5, 0, 6.8), RY(200), 'point', 'shock', t); place(COLL[1], P(-1.0, 0, -6.4), RY(10), 'head', 'worried', t); place(GUARD, P(10, 0, -5), RY(-20), 'idle', 'surprised', t, { hr: [0.34, 1.5, 0.3] }); FLARE.visible = true; aimProp(FLARE, V(0.25, 1, 0.1), V(0, 0, 1)); }
// A13 ('and' - beat 5): YOU and two colleagues haul the orange tent away from the edge toward the camera, straining, the
// black lead steaming behind them.
{ const t0 = WT(4, 'and'), Td = TDRAG;
  shot(t0, 'in', hold(t0, { tg: P(-2.5, 1.45, 10.2), w: 3.9, yaw: 12, elev: 5, fov: 40 }, [{ T: Td, f: 10, w: 3.6, tg: P(-2.5, 1.5, 11.2) }, { at: 1.0, dur: 0.8, tg: P(-2.5, 1.5, 12.0), w: 4.0 }], { push: 0.0012, type: 'fs' }),
  (u, t) => { props0(); FROST.state.k = 0.9; const dz = DRAGZ * ease(Td, TB(5) - 0.1, t), pull = Math.sin(t * 7) * 0.05, z0 = TENT0.z + CR.open + dz;
    const haul = (c, x, z, ph, ex) => { place(c, P(x, 0, z), RY(-8), 'idle', ex, t, { still: true, hl: [-0.2, 1.42 + pull, 0.02], hr: [0.16, 1.36 + pull, 0.06] }); c.body.rotation.x = 0.22 + Math.sin(t * 7 + ph) * 0.05; c.root.updateMatrixWorld(true); };
    haul(YOU, -2.5, z0 + 2.8, 0, [[0, 'focus'], [Td, 'pain']]); haul(COLL[0], -4.0, z0 + 2.5, 1, 'pain'); haul(COLL[1], -1.0, z0 + 2.55, 2, [[0, 'worried'], [Td, 'pain']]);
    // the rope from the tent door to their hands
    TENT.updateMatrixWorld(true); [[COLL[0], -0.7], [YOU, 0], [COLL[1], 0.7]].forEach(([c, dx], i) => { const a = TENT.localToWorld(V(dx, 0.35, 1.2)), b = c.handWorld('l'), R = ROPES[i];
      R.visible = true; R.geometry.dispose(); R.geometry = new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 4, 0.035, 6, false); }); },
  S_({ focusOn: YOU, ...NIGHT, crack: (t) => [1, 3.0], dofType: 'fs' }));
  fx(TDRAG + 0.1, 'dust', () => P(-2.5, 0.1, TENT0.z + 3.6), 0.9); }
}
