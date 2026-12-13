// Ep 036 shots, beats 0-6 (0 to TB(7)): the cold open (her pale face under a pane of clear ice, a flat heart line; then
// the same woman in a white coat striding down a bright hospital corridor), 1999 in the mountains above the fjord (the
// three doctors at the top of a steep slope; her grin), the run down, losing control, the tumble and the headfirst slam
// onto the frozen stream, the ice breaking, the under-ice cutaway (sliding under, the air pocket, the heart stopping),
// only the skis sticking out while her friends skid to a stop, the rescue team smashing the ice with a garden shovel and
// hauling her out. Owner: agent A. build(X) pushes this part's shots with X.shot() in time order. Everything is keyed to
// words (WT / TB) and is a pure function of t.
// Sets: prototypes/ricks-look/narvik1999.js slope -> 'a_slope' (env 'day'), underIce -> 'a_under' (indoor, teal),
// corridor -> 'a_corridor' (indoor, bright).
// Registered for shots_b.js on X.P036 (built before any shot code) = {
//   NV (the module), sets { slope, under, corridor }, names { slope: 'a_slope', under: 'a_under', corridor: 'a_corridor' },
//   SHE (the hero; call dressSHE(t, look) AFTER every place / walkTo: look 'ski' | 'coat' | 'gown'),
//   SHE_COLD (the same woman with pale-blue skin: dressCOLD(t, look, closed) BEFORE posing (the face is drawn in place()); closed = eyes painted shut),
//   HIM (tall, brown hair, blue ski jacket), FRIEND (dark hair, yellow jacket, navy beanie), RESCUERS [red, red, police],
//   NURSE, DOC (corridor extras), props { SHOVEL, LEGS (legsOut), ECG (strip sprite), ECGS (its ink shield) },
//   props0() (resets head turns, hides nothing: call first in every act that uses this cast), skisOn(c, yaw, o) (skis +
//   poles on c's feet / hands after posing: o.pitch, o.roll, o.poles false), skier(c, p, yaw, t, expr, o) (a skier's
//   crouch at world p), PS(x, y, z) / PG(x, z, dy) slope set-local -> world (PG sits on the snow), groundY(x, z) (local),
//   look(c, yaw, pitch), hud(spr, ndcX, ndcY, hFrac) (a sprite pinned to the frame) }.
import * as NV from '../../prototypes/ricks-look/narvik1999.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, hold, fx, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }

// ---------------- sets ----------------
const SL = X.SETS.a_slope || X.addSet('a_slope', await NV.slope(THREE, {})); SL.userData.cam = cam;
const UI = X.SETS.a_under || X.addSet('a_under', NV.underIce(THREE, {})); UI.userData.cam = cam;
const CO = X.SETS.a_corridor || X.addSet('a_corridor', NV.corridor(THREE, {}));
const GY = (x, z) => NV.groundY(x, z);
const PS = (x, y, z) => wp(SL, V(x, y, z)), PG = (x, z, dy = 0) => PS(x, GY(x, z) + dy, z), PU = (x, y, z) => wp(UI, V(x, y, z)), PC = (x, y, z) => wp(CO, V(x, y, z));
const HOLE = PS(0, NV.yb(0) + 0.02, 0), ICE = HOLE.y;

// ---------------- cast ----------------
const COLD = { closed: false };
const SHE = makeSticky(THREE, NV.sheSpec()); NV.outfitSHE(THREE, SHE); X.addCast(SHE);
const SHE_COLD = makeSticky(THREE, NV.sheColdSpec({ closed: () => COLD.closed })); NV.outfitSHE(THREE, SHE_COLD); X.addCast(SHE_COLD);
const HIM = X.addCast(makeSticky(THREE, NV.himSpec())), FRIEND = X.addCast(makeSticky(THREE, NV.friendSpec()));
const RESCUERS = [0, 1, 2].map(i => X.addCast(makeSticky(THREE, NV.rescuerSpec(i))));
const NURSE = X.addCast(makeSticky(THREE, NV.nurseSpec())), DOC = X.addCast(makeSticky(THREE, NV.doctorSpec()));
const ALL = [SHE, SHE_COLD, HIM, FRIEND, ...RESCUERS, NURSE, DOC];

// ---------------- props ----------------
const GEAR = new Map(); for (const [c, col, side, boot] of [[SHE, '#ffd21c', '#d8262a', '#f4f4f0'], [SHE_COLD, '#ffd21c', '#d8262a', '#f4f4f0'], [HIM, '#f4f4f0', '#1f5fc8', '#26242c'], [FRIEND, '#2fb0e0', '#ffc81c', '#f4f4f0']])
  GEAR.set(c, { s: [0, 1].map(() => X.addProp(NV.skis(THREE, { color: col, side, boot }))), p: [0, 1].map(() => X.addProp(NV.pole(THREE))) });
const SHOVEL = X.addProp(NV.shovel(THREE)), LEGS = X.addProp(NV.legsOut(THREE, { color: '#ffd21c', side: '#d8262a' }));
const ECG = X.addProp(NV.ecgStrip(THREE, { h: 0.3 })), ECGS = X.addProp(NV.inkShield(THREE, ECG));

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const dressSHE = (t, lk = 'ski') => SHE.userData.dress(t, lk);
const dressCOLD = (t, lk = 'ski', closed = false) => { COLD.closed = !!closed; SHE_COLD.userData.dress(t, lk); };
const props0 = () => { for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); } COLD.closed = false; };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const yawOf = (dx, dz) => Math.atan2(dx, dz);
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), EU = new THREE.Euler(0, 0, 0, 'YXZ'), UPY = V(0, 1, 0), DOWN = V(0, -1, 0);
// skis on c's feet (after posing): world yaw of the skis, o.pitch (nose down +), o.roll (about the lens axis, follows a
// tumbling body), o.splay (rad, tips apart); poles from the hands to the snow behind unless o.poles === false
function skisOn(c, yaw, o = {}) { const g = GEAR.get(c); if (!g) return; c.root.updateMatrixWorld(true); const roll = o.roll || 0, axis = c.root.localToWorld(V(0, 0, 1)).sub(c.root.position).setY(0).normalize();
  c.legs.forEach((l, i) => { const sk = g.s[i], p = l.shoe.getWorldPosition(V(0, 0, 0)); sk.visible = true; sk.position.copy(p).add(V(0, -0.012, 0));
    EU.set(o.pitch || 0, yaw + (o.splay || 0) * (i ? 1 : -1), 0); Q.setFromEuler(EU); if (roll) { Q2.setFromAxisAngle(axis, roll); Q.premultiply(Q2); } sk.quaternion.copy(Q); sk.updateMatrixWorld(true); });
  if (o.poles === false) return; ['l', 'r'].forEach((s, i) => { const pp = g.p[i], h = c.handWorld(s, V(0, 0, 0)); pp.visible = true; pp.position.copy(h);
    const tip = o.tips ? o.tips[i] : h.clone().add(V(Math.sin(yaw) * -0.35 + (i ? 0.25 : -0.25) * Math.cos(yaw), -1.0, Math.cos(yaw) * -0.35 - (i ? 0.25 : -0.25) * Math.sin(yaw)));
    pp.quaternion.setFromUnitVectors(DOWN, tip.clone().sub(h).normalize()); pp.updateMatrixWorld(true); }); }
// a skier's crouch at world p (feet), facing yaw (the billboard turns the body toward the lens)
function skier(c, p, yaw, t, expr, o = {}) { const cr = o.crouch ?? 0.12, bob = Math.sin(t * 3.1 + (o.ph || 0)) * 0.01;
  pl(c, p, yaw, 'idle', expr, t, { still: o.still ?? true, k2cam: o.k2cam ?? 0.75, fl: o.fl || [-0.12, 0.05 + cr, 0.04], fr: o.fr || [0.12, 0.05 + cr, -0.04], hl: o.hl || [-0.38, 0.92 + bob, 0.3], hr: o.hr || [0.38, 0.92 - bob, 0.3] });
  c.body.position.y -= cr; c.body.rotation.x += o.lean ?? 0.1; c.body.rotation.z += o.tilt || 0; c.root.updateMatrixWorld(true); }
const slopePitch = (x, z, yaw) => { const dx = Math.sin(yaw) * 0.6, dz = Math.cos(yaw) * 0.6; return Math.atan2(GY(x - dx, z - dz) - GY(x + dx, z + dz), 1.2); };
// roll a posed character in its own plane about a body point at height hc (centre stays at the world point C)
function rollAbout(c, C, theta, hc = 1.0) { c.root.rotation.z = theta; c.root.position.set(0, 0, 0); c.root.updateMatrixWorld(true); const off = c.root.localToWorld(V(0, hc, 0)); c.root.position.copy(C).sub(off); c.root.updateMatrixWorld(true); }
const rollSign = (c, travel) => { c.root.updateMatrixWorld(true); const xa = c.root.localToWorld(V(1, 0, 0)).sub(c.root.position); return travel.dot(xa) > 0 ? -1 : 1; };
// a sprite pinned to the frame (ndc x, y; height as a fraction of the frame height), at 1.2 m in front of the lens
const hud = (spr, nx, ny, hf, d = 1.2) => { cam.updateMatrixWorld(true); const hh = d * Math.tan(cam.fov * Math.PI / 360), p = V(nx * hh * cam.aspect, ny * hh, -d).applyMatrix4(cam.matrixWorld);
  spr.visible = true; spr.position.copy(p); const s = 2 * hh * hf; spr.scale.set(s * 3, s, 1); ECGS.visible = spr === ECG; };
// the strip sits at the focus distance (the focused character's head) so the lens keeps it sharp
const ecgAt = (t, o, who) => { ECG.userData.draw(t, o); const f = cam.getWorldDirection(V(0, 0, 0)), d = who ? Math.max(0.6, who.head.getWorldPosition(V(0, 0, 0)).sub(cam.position).dot(f)) : 1.2; hud(ECG, 0, -0.7, 0.085, d); };

X.P036 = { NV, sets: { slope: SL, under: UI, corridor: CO }, names: { slope: 'a_slope', under: 'a_under', corridor: 'a_corridor' }, SHE, SHE_COLD, HIM, FRIEND, RESCUERS, NURSE, DOC,
  props: { SHOVEL, LEGS, ECG, ECGS }, props0, dressSHE, dressCOLD, skisOn, skier, PS, PG, PU, PC, groundY: GY, look, hud, ecgAt, GEAR };

// ---------------- key times ----------------
const T = { under0: WT(0, 'under'), ice0: WT(0, 'ice'), and0: WT(0, 'and'), back0: WT(0, 'back'), work0: WT(0, 'work'),
  b1: TB(1), nineteen: WT(1, 'nineteen'), mountains: WT(1, 'mountains'), norway: WT(1, 'Norway'), A: WT(1, 'A'), young: WT(1, 'young'), swedish: WT(1, 'Swedish'), doctor1: WT(1, 'doctor'), skiing: WT(1, 'skiing'), steep: WT(1, 'steep'), two: WT(1, 'two'), friends: WT(1, 'friends'),
  b2: TB(2), loses: WT(2, 'loses'), control: WT(2, 'control'), slams: WT(2, 'slams'), headfirst: WT(2, 'headfirst'), onto: WT(2, 'onto'), frozen: WT(2, 'frozen'), stream: WT(2, 'stream'), The2: WT(2, 'The'), ice2: WT(2, 'ice'), breaks: WT(2, 'breaks'),
  b3: TB(3), body3: WT(3, 'body'), slide: WT(3, 'slide'), under3: WT(3, 'under'), ice3: WT(3, 'ice'), freezing: WT(3, 'freezing'), water3: WT(3, 'water'), Only: WT(3, 'Only'), skis3: WT(3, 'skis'), stick: WT(3, 'stick'),
  b4: TB(4), tiny: WT(4, 'tiny'), pocket: WT(4, 'pocket'), air: WT(4, 'air'), fights: WT(4, 'fights'), forty: WT(4, 'forty'), minutes4: WT(4, 'minutes'),
  b5: TB(5), Then: WT(5, 'Then'), heart5: WT(5, 'heart'), stops: WT(5, 'stops'),
  b6: TB(6), smash: WT(6, 'smash'), through: WT(6, 'through'), ice6: WT(6, 'ice'), garden: WT(6, 'garden'), shovel: WT(6, 'shovel'), shes: WT(6, "She's"), under6: WT(6, 'under'), eighty: WT(6, 'eighty'), b7: TB(7) };

// ---------------- the run: her line from the top to the launch off the bank lip ----------------
const TOP = { x: -9.6, z: -29.5 }, LAUNCH = { x: -0.35, z: -1.75 }, T_PUSH = T.skiing - 0.1, T_LAUNCH = T.slams + 0.05, T_HIT = T.onto + 0.06;
const line = (u, dx = 0) => { const x = lerp(TOP.x, LAUNCH.x, u) + 2.4 * Math.sin(u * Math.PI * 2) * Math.sqrt(Math.max(0, 1 - u)) + dx * (1 - u * 0.6), z = lerp(TOP.z, LAUNCH.z, u); return { x, z }; };
const runU = (t, delay = 0) => Math.pow(clamp((t - T_PUSH - delay) / (T_LAUNCH - T_PUSH)), 1.55);
const runAt = (t, delay = 0, dx = 0, umax = 1) => { const u = Math.min(umax, runU(t, delay)), a = line(u, dx), b = line(Math.min(1, u + 0.01), dx); return { x: a.x, z: a.z, u, yaw: yawOf(b.x - a.x, b.z - a.z) }; };
// where each skier stands at the top (facing uphill toward the lens on the uphill side)
const STAND = { SHE: { x: TOP.x, z: TOP.z }, FRIEND: { x: TOP.x - 1.5, z: TOP.z + 0.9 }, HIM: { x: TOP.x + 1.7, z: TOP.z - 0.5 } };

// ================= BEAT 0: "Her heart stopped for hours under the ice, and she still went back to work." ===========
// A1 (0 - 'and'): the cold open: looking down through a pane of clear blue ice on the frozen stream: her pale face just
// under it, eyes shut, hair drifting, trapped bubbles; a heart-monitor strip at the foot of the frame reads a flat line.
{ const t0 = 0, t1 = T.and0, W0 = SL.userData.WIN, wx = (W0.x0 + W0.x1) / 2, face = PS(wx + 0.05, NV.yb(wx) - 0.2, -0.35), al = 80 * Math.PI / 180;
  shot(t0, 'snow', hold(t0, { tg: face.clone().add(V(0, 0, 0.0)), w: 1.4, yaw: 0, elev: 80, fov: 40 }, [{ T: T.under0 - 0.03, f: 12, w: 1.2 }], { push: 0.0018, type: 'cu' }),
  (u, t) => { props0(); const sway = Math.sin(t * 1.3) * 0.03;
    dressCOLD(t, 'ski', true); pl(SHE_COLD, face.clone(), 0, 'idle', 'neutral', t, { still: true, k2cam: 0, hl: [-0.36, 1.5 + sway, 0.1], hr: [0.38, 1.46 - sway, 0.1] });
    const head = V(0, 1.6, 0).applyAxisAngle(V(1, 0, 0), -al); SHE_COLD.root.rotation.set(-al, 0, sway * 0.6); SHE_COLD.root.position.copy(face).sub(head).add(V(sway, 0, 0)); SHE_COLD.root.updateMatrixWorld(true);
    ecgAt(t, { flatAt: 0 }, SHE_COLD); },
  S_('a_slope', { focusOn: SHE_COLD, dofType: 'cu', toneYaw: 40, sunEl: 55, sparkle: 0 })); }
// A2 ('and' - beat 1): a bright hospital corridor: she strides toward the lens in a white coat, the fjord in the
// windows, a nurse crossing behind; on "back" she breaks into a grin.
{ const t0 = T.and0, t1 = T.b1, A = PC(0.25, 0, -8.2), B = PC(0.25, 0, -5.6), zAt = (t) => lerp(A.z, B.z, clamp((t - t0) / (t1 - t0 + 0.3)));
  const camf = (u) => { const t = t0 + u; return hold(t0, { tg: V(A.x, A.y + 1.5, zAt(t)), w: 1.75, yaw: 8, elev: 2, fov: 40 }, [{ T: T.back0 - 0.03, f: 12, w: 1.5 }], { push: 0.0012, type: 'ms' })(u); }; camf.sec = true; camf.type = 'ms';
  shot(t0, 'in', camf, (u, t) => { props0(); const k = (t - t0) / (t1 - t0 + 0.3);
    X.walkTo(SHE, A, B, k, 0, 1, 0, 'idle', [[0, 'happy'], [T.back0, 'grin']], t, { step: 0.62 }); dressSHE(t, 'coat');
    X.walkTo(NURSE, PC(-1.2, 0, -13.5), PC(1.1, 0, -13.0), k, 0, 1, RY(90), 'idle', [[0, 'kind']], t, { step: 0.5 });
    X.walkTo(DOC, PC(0.2, 0, -17), PC(0.1, 0, -20), k, 0, 1, RY(180), 'idle', 'neutral', t, { step: 0.5 }); },
  S_('a_corridor', { xf: true, focusOn: SHE, dofType: 'ms' }));
  fx(T.back0 + 0.1, 'sparkle', () => SHE.head.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.3, 0.1)), 0.4); }

// ================= BEAT 1: "It's nineteen ninety nine, in the mountains of Norway. A young Swedish doctor is skiing a
// steep slope with two doctor friends." (1999) ==========================================================================
// A3 (beat 1 - 'A'): wide from above the three skiers at the top of the slope, the fjord and the white peaks below
// them; they lean on their poles, one waves up at the lens.
const atTop = (t, o = {}) => { const S0 = STAND.SHE, F0 = STAND.FRIEND, H0 = STAND.HIM;
  skier(SHE, PG(S0.x, S0.z), RY(180), t, o.she || [[0, 'happy']], { crouch: 0.05, lean: -0.02, still: false, k2cam: 0.85, hl: o.shl, hr: o.shr }); dressSHE(t, 'ski'); skisOn(SHE, RY(90), { pitch: 0 });
  skier(FRIEND, PG(F0.x, F0.z), RY(170), t, [[0, 'happy']], { crouch: 0.05, lean: -0.02, still: false, k2cam: 0.8, ph: 1, hr: o.fhr }); skisOn(FRIEND, RY(80), { pitch: 0.05 });
  skier(HIM, PG(H0.x, H0.z), RY(190), t, [[0, 'grin']], { crouch: 0.05, lean: -0.02, still: false, k2cam: 0.8, ph: 2, hr: o.hhr }); skisOn(HIM, RY(100), { pitch: -0.04 }); };
{ const t0 = T.b1, t1 = T.A, C0 = PG(TOP.x, TOP.z, 1.1);
  shot(t0, 'snow', hold(t0, { tg: C0.clone().add(V(0.3, -0.4, 3.2)), w: 7.5, yaw: 188, elev: 26, fov: 40 }, [{ T: T.mountains - 0.03, f: 24, w: 6.6 }], { push: 0.001, type: 'ws' }),
  (u, t) => { props0(); const wv = Math.sin(t * 9) * 0.08; atTop(t, { fhr: [0.42 + wv, 1.78, 0.12] }); },
  S_('a_slope', { xf: true, focusOn: SHE, dofType: 'ws', toneYaw: 120, sunEl: 30 })); }
// A4 ('A' - 'skiing'): close on her at the top, grinning at the lens, her friends behind her on the slope; on "doctor"
// she tugs her headband straight and gives the lens a cheeky look.
{ const t0 = T.A, t1 = T.skiing, S0 = STAND.SHE;
  shot(t0, 'snow', hold(t0, { tg: PG(S0.x, S0.z, 1.5), w: 1.6, yaw: 196, elev: 9, fov: 40 }, [{ T: T.swedish - 0.03, f: 12, w: 1.35 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const k = ease(T.doctor1 - 0.15, T.doctor1 + 0.15, t) * (1 - ease(T.doctor1 + 0.5, T.doctor1 + 0.8, t));
    atTop(t, { she: [[0, 'happy'], [T.young, 'grin'], [T.doctor1 + 0.3, 'smug']], shl: k > 0 ? [-0.2, lerp(0.92, 1.72, k), lerp(0.3, 0.2, k)] : undefined, shr: k > 0 ? [0.2, lerp(0.92, 1.72, k), lerp(0.3, 0.2, k)] : undefined }); },
  S_('a_slope', { focusOn: SHE, dofType: 'ms', toneYaw: 110, sunEl: 30 }));
  }
// A4b ('skiing' - beat 2): she pushes off down the steep slope toward the lens, carving, her two friends following
// behind her; the camera backs away low in front of her.
const runSHE = (t, expr, o = {}) => { const q = runAt(t, 0, 0, o.umax ?? 1), p = PG(q.x, q.z), carve = Math.sin(q.u * Math.PI * 4) * 0.12;
  skier(SHE, p, q.yaw, t, expr, { crouch: 0.16, lean: 0.16, tilt: carve, k2cam: 0.7, hl: o.hl, hr: o.hr }); dressSHE(t, 'ski'); skisOn(SHE, q.yaw + (o.splay0 || 0), { pitch: slopePitch(q.x, q.z, q.yaw), splay: o.splay || 0 }); return { p, q }; };
const runPal = (c, t, delay, dx, expr) => { const q = runAt(t, delay, dx, 0.93), p = PG(q.x, q.z); if (q.u <= 0) return null;
  skier(c, p, q.yaw, t, expr, { crouch: 0.15, lean: 0.14, tilt: Math.sin(q.u * Math.PI * 4 + 1) * 0.1, k2cam: 0.7, ph: delay }); skisOn(c, q.yaw, { pitch: slopePitch(q.x, q.z, q.yaw) }); return p; };
{ const t0 = T.skiing, t1 = T.b2;
  const camf = (u) => { const t = t0 + u, q = runAt(t), a = line(Math.min(1, q.u + 0.22)), tg = PG(q.x, q.z, 1.25), cp = PG(a.x, a.z, 1.5);
    const d = cp.clone().sub(tg), D = Math.hypot(d.x, d.z); return hold(t0, { tg, w: 3.0 - 0.6 * clamp(u / 2), yaw: Math.atan2(d.x, d.z) * 180 / Math.PI + 14, elev: 4, fov: 40 }, [{ T: T.friends - 0.03, f: 14, w: 2.6 }], { push: 0.001, type: 'ms' })(u); }; camf.sec = true; camf.type = 'ms';
  shot(t0, 'snow', camf, (u, t) => { props0(); const q = runAt(t);
    if (q.u <= 0) { atTop(t, { she: [[0, 'grin']] }); }
    else { runSHE(t, [[0, 'grin'], [T.steep, 'happy']]);
      if (!runPal(FRIEND, t, 0.45, -1.6, [[0, 'happy']])) { const F0 = STAND.FRIEND; skier(FRIEND, PG(F0.x, F0.z), RY(170), t, 'happy', { crouch: 0.05 }); skisOn(FRIEND, RY(80)); }
      if (!runPal(HIM, t, 0.8, 1.7, [[0, 'grin']])) { const H0 = STAND.HIM; skier(HIM, PG(H0.x, H0.z), RY(190), t, 'grin', { crouch: 0.05 }); skisOn(HIM, RY(100)); } } },
  S_('a_slope', { focusOn: SHE, dofType: 'ms', toneYaw: 100, sunEl: 32 }));
  }

// ================= BEAT 2: "She loses control and slams headfirst onto a frozen stream. The ice breaks." ============
// A5 (beat 2 - 'headfirst'): she rockets toward the lens, wobbles on "loses", arms windmilling on "control", skis
// splaying; on "slams" she catches the lip of the gully and launches.
{ const t0 = T.b2, t1 = T.headfirst;
  const camf = (u) => { const t = Math.min(t0 + u, T_LAUNCH), q = runAt(t), a = line(Math.min(1, q.u + 0.12)), tg = PG(q.x, q.z, 1.2), cp = PG(a.x, a.z, 1.0); const d = cp.clone().sub(tg);
    return hold(t0, { tg, w: 2.5, yaw: Math.atan2(d.x, d.z) * 180 / Math.PI - 18, elev: 0, fov: 40 }, [{ T: T.control - 0.03, f: 10, w: 2.15 }], { push: 0.0008, type: 'ms' })(u); }; camf.sec = true; camf.type = 'ms';
  shot(t0, 'snow', camf, (u, t) => { props0(); const wob = ease(T.loses - 0.1, T.loses + 0.2, t), fl = ease(T.control - 0.1, T.control + 0.1, t), w = Math.sin(t * 13) * wob, a = Math.sin(t * 15);
    if (t < T_LAUNCH) { const { p, q } = runSHE(t, [[0, 'happy'], [T.loses, 'worried'], [T.control, 'shock']], { hl: fl > 0 ? [-0.45, 1.3 + 0.45 * a * fl, 0.2] : undefined, hr: fl > 0 ? [0.45, 1.3 - 0.45 * a * fl, 0.2] : undefined, splay: 0.25 * wob * (0.5 + 0.5 * Math.sin(t * 7)), splay0: 0.15 * w });
      SHE.body.rotation.z += 0.22 * w; SHE.root.updateMatrixWorld(true); }
    else { flight(t); }
    runPal(FRIEND, t, 0.45, -1.6, [[0, 'happy'], [T.control + 0.2, 'shock']]); },
  S_('a_slope', { focusOn: SHE, dofType: 'ms', toneYaw: 95, sunEl: 32 }));
  fx(T.loses + 0.1, 'dust', () => SHE.root.position.clone().add(V(0, 0.15, 0)), 0.7); }
// her tumble: from the lip to the stream, rolling head over heels in her own plane; head lands on the ice at T_HIT
function flight(t) { const L0 = PG(LAUNCH.x, LAUNCH.z), k = clamp((t - T_LAUNCH) / (T_HIT - T_LAUNCH)), C0 = L0.clone().add(V(0, 1.0, 0)), C1 = HOLE.clone().add(V(0, 0.87, 0.02));
  const C = C0.clone().lerp(C1, k).add(V(0, 1.1 * Math.sin(Math.PI * k), 0)), a = Math.sin(t * 17);
  pl(SHE, C.clone(), RY(10), 'idle', [[0, 'shock']], t, { still: true, k2cam: 0.85, hl: [-0.5, 1.5 + 0.3 * a, 0.2], hr: [0.5, 1.5 - 0.3 * a, 0.2], fl: [-0.14, 0.15 + 0.2 * Math.max(0, a), 0.1], fr: [0.14, 0.15 + 0.2 * Math.max(0, -a), -0.1] }); dressSHE(t, 'ski');
  const sg = rollSign(SHE, V(0, 0, 1)), th = sg * lerp(0.25, Math.PI, k * k * (3 - 2 * k)); rollAbout(SHE, C, th, 1.0); skisOn(SHE, RY(10), { roll: th, pitch: 0.2, splay: 0.3, poles: false }); return th; }
// A6 ('headfirst' - 'stream'): side-on at the gully: she tumbles through the air over the bank and slams headfirst onto
// the frozen stream (kick), a spray of snow.
{ const t0 = T.headfirst, t1 = T.stream, tg = HOLE.clone().add(V(-0.1, 1.15, -0.6));
  shot(t0, 'snow', hold(t0, { tg, w: 3.4, yaw: 62, elev: 14, fov: 40 }, [{ T: T_HIT - 0.05, f: 6, w: 3.0, tg: HOLE.clone().add(V(0, 0.9, -0.2)) }], { push: 0.001, type: 'fs' }),
  (u, t) => { props0(); flight(Math.min(t, T_HIT));
    const fp = [[0, 'shock'], [T.frozen + 0.3, 'happy']]; runPal(FRIEND, t, 0.45, -1.6, [[0, 'shock']]); runPal(HIM, t, 0.8, 1.7, [[0, 'shock']]); },
  S_('a_slope', { focusOn: SHE, dofType: 'fs', toneYaw: 100, sunEl: 34, kicks: [[T_HIT, 1.4]], hole: (t) => ({ crack: 0.25 * ease(T_HIT, T_HIT + 0.2, t), open: 0, r: 0.55 }) }));
  fx(T_HIT + 0.02, 'impact', () => HOLE.clone().add(V(0, 0.25, 0.1)), 0.6); fx(T_HIT + 0.04, 'dust', () => HOLE.clone().add(V(0, 0.1, 0.2)), 0.8); }
// A6b ('stream' - beat 3): low at the ice: she is upside down, head on the ice, legs and skis in the air; cracks race out
// from her head on "The ice", and on "breaks" the ice gives way and she drops into the black water up to her boots.
const sinkK = (t) => ease(T.breaks + 0.05, T.breaks + 0.6, t);
{ const t0 = T.stream, t1 = T.b3;
  shot(t0, 'snow', hold(t0, { tg: HOLE.clone().add(V(0, 0.45, 0)), w: 2.5, yaw: 20, elev: 12, fov: 40 }, [{ T: T.ice2 - 0.03, f: 12, w: 2.1, tg: HOLE.clone().add(V(0, 0.35, 0)) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); const sk = sinkK(t), wig = Math.sin(t * 8) * 0.12 * (1 - sk);
    const C = HOLE.clone().add(V(0.05, 0.87 - 1.25 * sk, 0.02)); pl(SHE, C.clone(), RY(10), 'idle', [[0, 'pain'], [T.ice2, 'shock']], t, { still: true, k2cam: 0.85, hl: [-0.45, 1.25 + wig, 0.2], hr: [0.45, 1.25 - wig, 0.2], fl: [-0.18, 0.1 + wig, 0.05], fr: [0.16, 0.12 - wig, -0.05] }); dressSHE(t, 'ski');
    const th = rollSign(SHE, V(0, 0, 1)) * (Math.PI - 0.18); rollAbout(SHE, C, th, 1.0); skisOn(SHE, RY(10), { roll: th, pitch: 0.2, splay: 0.35, poles: false });
    runPal(FRIEND, t, 0.45, -1.6, [[0, 'shock']]); },
  S_('a_slope', { focusOn: SHE, dofType: 'ms', toneYaw: 80, sunEl: 34, hole: (t) => ({ crack: 0.25 + 0.75 * ease(T.The2, T.breaks + 0.05, t), open: ease(T.breaks - 0.05, T.breaks + 0.25, t), r: 0.55 }) }));
  fx(T.breaks + 0.08, 'dust', () => HOLE.clone().add(V(0, 0.15, 0.25)), 0.7); }

// ================= BEAT 3: "Her head and body slide under the ice into freezing water. Only her skis stick out." ====
// A7 (beat 3 - 'Only'): the under-ice cutaway: in the hole she hangs head-down in the blue rushing water, then the
// current drags her body sideways under the ice slab; her boots and skis stay up in the hole; bubbles stream away.
const UPK = UI.userData.marks.pocket;
// her pose under the ice: hips at local (hx, hy), body angle th (rad, pi = head down, pi/2 = head toward -x), feet up the hole
function underPose(c, t, hx, hy, th, expr, o = {}) { const hips = PU(hx, hy, 0.05), feetW = PU(0.02, o.feetY ?? 0.75, 0.05);
  pl(c, PU(0, 0, 0.05), 0, 'idle', expr, t, { still: true, k2cam: 1, hl: o.hl || [-0.42, 1.45, 0.15], hr: o.hr || [0.42, 1.45, 0.15] });
  c.root.rotation.z = th; c.root.position.set(0, 0, 0); c.root.updateMatrixWorld(true); const off = c.root.localToWorld(V(0, 0.79, 0)); c.root.position.copy(hips).sub(off); c.root.updateMatrixWorld(true);
  const fl = c.root.worldToLocal(feetW.clone()); c.pose('idle', t, { fl: [fl.x - 0.08, fl.y, 0], fr: [fl.x + 0.08, fl.y - 0.04, 0], hl: o.hl || [-0.42, 1.45, 0.15], hr: o.hr || [0.42, 1.45, 0.15] }); c.face(E(expr), t, 0, {});
  c.root.updateMatrixWorld(true); }
{ const t0 = T.b3, t1 = T.Only;
  shot(t0, 'in', hold(t0, { tg: PU(-0.4, -0.3, 0), w: 2.5, yaw: 0, elev: 6, fov: 40 }, [{ T: T.freezing - 0.03, f: 14, w: 2.15, tg: PU(-0.55, -0.32, 0) }], { push: 0.0016, type: 'fs' }),
  (u, t) => { props0(); const k = ease(T.slide - 0.1, T.ice3 + 0.2, t), sw = Math.sin(t * 3) * 0.05, fl = Math.sin(t * 9);
    underPose(SHE, t, lerp(0.0, -0.15, k) + sw * 0.3, lerp(-0.12, -0.42, k), lerp(Math.PI - 0.55, Math.PI / 2 + 0.2, k) + sw, [[0, 'shock'], [T.freezing, 'pain']], { hl: [-0.5, 1.35 + 0.25 * fl, 0.15], hr: [0.5, 1.35 - 0.25 * fl, 0.15], feetY: 0.8 });
    dressSHE(t, 'ski'); skisOn(SHE, RY(0), { roll: 0, pitch: -1.2, splay: 0.4, poles: false });
    UI.userData.mouth.copy(SHE.head.getWorldPosition(V(0, 0, 0)).add(V(0, -0.12, 0.1))); },
  S_('a_under', { xf: true, focusOn: SHE, dofType: 'fs', bubbles: 1, breath: (t) => (t > T.slide ? 1 : 0.5) }));
  }

// A8 ('Only' - beat 4): above the ice: only her boots and skis stick up out of the black hole, kicking feebly; her two
// friends skid to a stop on the bank behind it, spraying snow, frozen in shock.
const skid = (c, t, x0, z0, x1, z1, tStop, dur, expr, o = {}) => { const k = 1 - Math.pow(1 - clamp((t - (tStop - dur)) / dur), 2), x = lerp(x0, x1, k), z = lerp(z0, z1, k), yaw = yawOf(x1 - x0, z1 - z0);
  skier(c, PG(x, z), yaw, t, expr, { crouch: k < 1 ? 0.2 : 0.06, lean: k < 1 ? -0.15 : 0, tilt: (o.tilt || 0) * (1 - k), k2cam: 0.85, hl: o.hl, hr: o.hr }); skisOn(c, yaw + (o.sk || 1.3) * ease(tStop - dur, tStop, t), { pitch: 0 }); };
{ const t0 = T.Only, t1 = T.b4;
  shot(t0, 'snow', hold(t0, { tg: HOLE.clone().add(V(0.2, 1.1, -1.3)), w: 3.8, yaw: 20, elev: 12, fov: 40 }, [{ T: T.skis3 - 0.03, f: 12, w: 3.4, tg: HOLE.clone().add(V(0.2, 1.05, -1.2)) }], { push: 0.0012, type: 'ms' }),
  (u, t) => { props0(); LEGS.visible = true; LEGS.position.copy(HOLE); LEGS.rotation.set(0, 0.3, 0); LEGS.userData.set(t, 1);
    skid(FRIEND, t, -4.5, -9, -1.25, -2.0, T.Only + 0.45, 0.6, [[0, 'shock']], { tilt: -0.3, hl: [-0.08, 1.48, 0.3], hr: [0.08, 1.5, 0.3] });
    skid(HIM, t, 4.0, -10, 1.25, -2.1, T.skis3 + 0.1, 0.7, [[0, 'worried'], [T.skis3 + 0.15, 'shock']], { tilt: 0.3, sk: -1.3 }); },
  S_('a_slope', { focusOn: FRIEND, dofType: 'ms', toneYaw: 90, sunEl: 34, hole: { crack: 1, open: 1, r: 0.55 } }));
  fx(T.Only + 0.45, 'dust', () => PG(-1.25, -1.85, 0.2), 0.7); }

// ================= BEAT 4: "She finds a tiny pocket of air and fights for forty minutes." (MINUTE 40) ==============
// A9 (beat 4 - 'forty'): under the ice: her face pushed up into a little silver pocket of air, palms flat on the ice,
// eyes wide, little breaths of bubbles.
const pocketPose = (c, t, expr, o = {}) => { const pr = Math.sin(t * 2.2) * 0.02; underPose(c, t, UPK.x + 0.95, -0.72 + pr, Math.PI / 2 - 0.62, expr, { feetY: 0.45, hl: o.hl || [-0.5, 1.92, 0.1], hr: o.hr || [0.36, 2.0 + pr, 0.1] }); };
{ const t0 = T.b4, t1 = T.forty;
  shot(t0, 'in', hold(t0, { tg: PU(UPK.x + 0.35, -0.3, 0.05), w: 1.7, yaw: 4, elev: -6, fov: 40 }, [{ T: T.pocket - 0.03, f: 12, w: 1.4 }], { push: 0.0016, type: 'cu' }),
  (u, t) => { props0(); pocketPose(SHE, t, [[0, 'worried'], [T.air, 'shock'], [T.fights, 'angry']]); dressSHE(t, 'ski'); look(SHE, 0, -0.2);
    UI.userData.mouth.copy(SHE.head.getWorldPosition(V(0, 0, 0)).add(V(0.05, -0.1, 0.12))); },
  S_('a_under', { xf: true, focusOn: SHE, dofType: 'cu', flow: 0.6, breath: (t) => (Math.sin(t * 5) > 0.3 ? 1 : 0) }));
  fx(T.air + 0.05, 'sparkle', () => PU(UPK.x, -0.05, 0.2), 0.45); }
// A10 ('forty' - beat 6): tighter: she pushes at the ice, panting; on "Then" she goes still; on "stops" her eyes close,
// the bubbles stop and the heart line on the strip goes flat.
{ const t0 = T.forty, t1 = T.b6, tStop = T.stops + 0.05;
  shot(t0, 'in', hold(t0, { tg: PU(UPK.x + 0.4, -0.38, 0.05), w: 1.45, yaw: -4, elev: -6, fov: 40 }, [{ T: T.heart5 - 0.03, f: 16, w: 1.25 }], { push: 0.0014, type: 'cu' }),
  (u, t) => { props0(); const calm = ease(T.Then - 0.1, T.Then + 0.5, t), pu = Math.sin(t * 7) * 0.05 * (1 - calm);
    const who = t < tStop ? SHE : SHE_COLD; COLD.closed = who === SHE_COLD; pocketPose(who, t, [[0, 'angry'], [T.Then, 'sad'], [T.heart5, 'sleepy'], [tStop, 'neutral']], { hl: [-0.5, lerp(1.95, 1.55, calm) + pu, 0.1], hr: [0.36, lerp(2.02, 1.6, calm) - pu, 0.1] });
    if (who === SHE) dressSHE(t, 'ski'); else dressCOLD(t, 'ski', true); look(who, 0, -0.2);
    UI.userData.mouth.copy(who.head.getWorldPosition(V(0, 0, 0)).add(V(0.05, -0.1, 0.12))); ecgAt(t, { flatAt: tStop, bpm: 96 }, who); },
  S_('a_under', { focusOn: SHE, dofType: 'cu', flow: 0.4, bubbles: (t) => 1 - 0.85 * ease(tStop - 0.2, tStop + 0.4, t), breath: (t) => (t < tStop - 0.3 && Math.sin(t * 6) > 0.2 ? 1 - ease(T.Then, T.Then + 0.8, t) * 0.7 : 0) })); }

// ================= BEAT 6: "Rescuers smash through the ice with a garden shovel. She's been under for eighty minutes."
// A11 (beat 6 - 'shovel'): the mountain-rescue team in red jackets round the hole, her skis still sticking up: a
// rescuer brings a pointed garden shovel down on the ice again and again, chunks flying out sideways; a police officer
// and her friends crowd in behind.
const HITS = [T.smash + 0.05, T.ice6 + 0.02, T.garden + 0.05, T.shovel + 0.12];
const holeR = (t) => 0.55 + 0.12 * HITS.filter(h => t >= h).length;
{ const t0 = T.b6, t1 = T.shovel, R0p = HOLE.clone().add(V(-1.05, 0, 0.55));
  shot(t0, 'snow', hold(t0, { tg: HOLE.clone().add(V(-0.2, 1.0, -0.8)), w: 3.9, yaw: 18, elev: 22, fov: 40 }, [{ T: T.garden - 0.03, f: 12, w: 3.4, tg: HOLE.clone().add(V(-0.35, 0.95, -0.6)) }], { push: 0.0012, type: 'ms' }),
  (u, t) => { props0(); LEGS.visible = true; LEGS.position.copy(HOLE); LEGS.rotation.set(0, 0.3, 0); LEGS.userData.set(t, 0.15);
    // the swing: up over the shoulder, down onto the ice at each hit
    let nxt = HITS.find(h => h >= t) ?? HITS.at(-1) + 0.5, prv = [...HITS].reverse().find(h => h < t) ?? t0 - 0.3; const ph = clamp((t - prv) / Math.max(0.2, nxt - prv)), up = Math.sin(Math.PI * Math.min(1, ph * 1.25)), dn = 1 - up;
    pl(RESCUERS[0], R0p, RY(70), 'idle', [[0, 'angry']], t, { still: true, k2cam: 0.75, hl: [0.3, 0.95 + 0.6 * up, 0.3 - 0.1 * up], hr: [0.44, 0.78 + 0.75 * up, 0.36 - 0.1 * up] }); RESCUERS[0].body.rotation.x = 0.28 * dn; RESCUERS[0].root.updateMatrixWorld(true);
    { const a = RESCUERS[0].handWorld('l', V(0, 0, 0)), b = RESCUERS[0].handWorld('r', V(0, 0, 0)), dir = b.clone().sub(a).normalize(), aim = HOLE.clone().add(V(-0.45, 0.02, 0.3)), d2 = aim.clone().sub(a).normalize();
      const dd = dir.clone().lerp(d2, 0.7).normalize(); SHOVEL.visible = true; SHOVEL.position.copy(a).addScaledVector(dd, -0.12); SHOVEL.quaternion.setFromUnitVectors(DOWN, dd); SHOVEL.updateMatrixWorld(true); }
    pl(RESCUERS[1], HOLE.clone().add(V(1.05, GY(1.05, -1.9) - ICE, -1.9)), RY(-30), 'point', [[0, 'focus'], [T.ice6, 'angry']], t, { k2cam: 0.8 });
    pl(RESCUERS[2], HOLE.clone().add(V(2.3, GY(2.3, -2.9) - ICE, -2.9)), RY(-35), 'hips', [[0, 'worried']], t, { k2cam: 0.8 });
    pl(HIM, HOLE.clone().add(V(0.9, 0, 0.75)), RY(-70), 'kneel', [[0, 'worried'], [T.garden, 'shock']], t, { k2cam: 0.8, hl: [-0.3, 0.75, 0.42], hr: [-0.12, 0.7, 0.5] });
    pl(FRIEND, HOLE.clone().add(V(-0.7, GY(-0.7, -2.6) - ICE, -2.6)), RY(10), 'cover', [[0, 'shock']], t, { k2cam: 0.85 }); },
  S_('a_slope', { xf: true, focusOn: RESCUERS[0], dofType: 'ms', toneYaw: 120, sunEl: 26, smash: HITS, hole: (t) => ({ crack: 1, open: 1, r: holeR(t) }) }));
  fx(HITS[0], 'impact', () => HOLE.clone().add(V(-0.45, 0.15, 0.35)), 0.55); fx(HITS[2], 'dust', () => HOLE.clone().add(V(-0.45, 0.12, 0.35)), 0.6); }
// A12 ('shovel' - beat 7): they haul her out onto the ice: a rescuer drags her clear of the hole by the shoulders, head
// first; she lies limp on her side, pale blue, eyes closed; her friend kneels at her side; on "eighty" the camera eases in.
{ const t0 = T.shovel, t1 = T.b7, tOut = T.under6 + 0.1, Cf = HOLE.clone().add(V(0.55, 0.22, 0.45));
  shot(t0, 'snow', hold(t0, { tg: Cf.clone().add(V(0.1, 0.75, -0.6)), w: 3.2, yaw: 6, elev: 18, fov: 40 }, [{ T: T.eighty - 0.03, f: 18, w: 2.85, tg: Cf.clone().add(V(0.3, 0.6, -0.5)) }], { push: 0.0012, type: 'ms' }),
  (u, t) => { props0(); const k = ease(t0 + 0.05, tOut, t), C = HOLE.clone().add(V(0, 0.22, 0)).lerp(Cf, k);
    dressCOLD(t, 'ski', true); pl(SHE_COLD, C.clone(), 0, 'idle', 'neutral', t, { still: true, k2cam: 1, hl: [-0.42, 1.62, 0.05], hr: [0.5, 1.72, 0.05], fl: [-0.08, 0.05, 0], fr: [0.1, 0.12, 0] });
    rollAbout(SHE_COLD, C, rollSign(SHE_COLD, V(1, 0, 0)) * Math.PI / 2, 0.95);
    const pull = Math.sin(t * 6) * 0.04 * (1 - k), R0 = C.clone().add(V(1.15, 0, -0.55)).setY(ICE);
    pl(RESCUERS[0], R0, RY(-80), 'idle', [[0, 'angry'], [tOut, 'worried']], t, { still: true, k2cam: 0.8, hl: [-0.42 + pull, 0.85, 0.42], hr: [-0.2 + pull, 0.8, 0.5] }); RESCUERS[0].body.rotation.x = 0.35 - pull * 2; RESCUERS[0].body.position.y -= 0.18; RESCUERS[0].root.updateMatrixWorld(true);
    pl(HIM, Cf.clone().add(V(-0.35, 0, -0.95)).setY(ICE), RY(20), 'kneel', [[0, 'worried'], [T.eighty, 'sad']], t, { k2cam: 0.85, hl: [-0.05, 0.62, 0.55], hr: [0.2, 0.6, 0.55] });
    pl(FRIEND, HOLE.clone().add(V(-1.35, GY(-1.35, -2.1) - ICE, -2.1)), RY(15), 'cover', [[0, 'sad']], t, { k2cam: 0.85 });
    pl(RESCUERS[2], HOLE.clone().add(V(2.4, GY(2.4, -2.5) - ICE, -2.5)), RY(-25), 'telescope', [[0, 'focus']], t, { k2cam: 0.8 });
    pl(RESCUERS[1], HOLE.clone().add(V(-0.35, GY(-0.35, -2.9) - ICE, -2.9)), RY(-10), 'hips', [[0, 'worried']], t, { k2cam: 0.8 }); },
  S_('a_slope', { focusOn: SHE_COLD, dofType: 'ms', toneYaw: 120, sunEl: 26, hole: { crack: 1, open: 1, r: 1.03 } })); }
}
