// Ep 038 shots, beats 0-6 (0 to TB(7)): the hook (the orange rocket plane streaking across a deep blue sky with a ripple
// cone; YOU wincing in the cockpit), 1947 (the dry-lake base; a silver plane rattling apart; the engineer at the SOUND
// BARRIER? chalkboard), the test pilot (YOU strides across the apron; the tiny orange rocket plane), two nights before (the
// moonlit ranch ride; the comic fall; YOU in the dust clutching his side, the WIFE leaning in), the secret (the officer
// stamps GROUNDED; the town doctor tapes YOU up, finger to lips), the hatch (the door fitted on the nose; YOU straining at
// the heavy lever, "You can't"), the broom (the FRIEND saws a broom handle; YOU shoves the lever shut with it). Owner:
// agent A. build(X) pushes this part's shots with X.shot() in time order. Every event is keyed to words (WT / TB) and every
// animated value is a pure function of t.
// Sets: prototypes/ricks-look/mojave1947.js (MJ). Registered for shots_b.js on X.P038 (before any shot code):
//   X.P038 = { MJ, YOU, WIFE, FRIEND, DOCTOR, OFFICER, ENGINEER, CREW [5], cast (all of them),
//     sets { base, sky, cockpit, ranch, doctor, hangar }, names { same keys -> X.SETS names },
//     props { X1, SILVER, LEVER (the cockpit lever Group), BROOM, SAW, CLIP, STAMP, BIGSTAMP, TAPE, HORSE_A (YOU's), HORSE_B (WIFE's) },
//     helpers { P(set, x, y, z) set-local -> world, props0() (resets heads / talk / body offsets / looks: call first in every act),
//       x1At(set, x, y, z, yaw, t, s) (show + place the X1: root at set-local (x, y, z), nose along yaw (0 = +x); s = X1 set()
//         args { rockets, gear, shake, hatch, art, cone, lever }), helmet(c, on), look(c, yaw, pitch),
//       cockShake(t, amp) (world offset Vector3 of the cockpit rattle at amp: add it to anyone seated in the cockpit),
//       seatPilot(t, expr, o) (YOU seated in the cockpit at marks.seat, helmet on, facing +z; o = place options + { shake }),
//       handTo(c, side, world) -> hand target in c's body space for o.hl / o.hr (call after one place() this frame),
//       leverTip(k) (world point of the cockpit lever grip at lever k 0 open .. 1 locked),
//       horseAt(horse, set, x, z, yaw, t, u) (show + place + update a horse), E(expr) } }
import * as MJ from '../../prototypes/ricks-look/mojave1947.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, hold, fx, cam } = X, S = X.S;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P038 = X.P038 || {};

// ---------------- sets ----------------
const add = (name, f) => X.SETS[name] || X.addSet(name, f());
const BASE = add('a_base', () => MJ.base(THREE, {})); BASE.userData.cam = cam;
const SKY = add('a_sky', () => MJ.sky(THREE, {})); SKY.userData.cam = cam;
const CK = add('a_cockpit', () => MJ.cockpit(THREE, {})); CK.userData.cam = cam;
const RANCH = add('a_ranch', () => MJ.ranch(THREE, {})); RANCH.userData.cam = cam;
const DOC = add('a_doctor', () => MJ.doctor(THREE, {})); DOC.userData.cam = cam;
const HANG = add('a_hangar', () => MJ.hangar(THREE, {})); HANG.userData.cam = cam;
const P = (g, x, y, z) => wp(g, V(x, y, z));
Object.assign(X.P038, { MJ, sets: { base: BASE, sky: SKY, cockpit: CK, ranch: RANCH, doctor: DOC, hangar: HANG },
  names: { base: 'a_base', sky: 'a_sky', cockpit: 'a_cockpit', ranch: 'a_ranch', doctor: 'a_doctor', hangar: 'a_hangar' } });

// ---------------- cast ----------------
const mk = (spec) => X.addCast(makeSticky(THREE, spec));
const YOU = mk(MJ.youSpec()), WIFE = mk(MJ.wifeSpec()), FRIEND = mk(MJ.friendSpec()), DOCTOR = mk(MJ.doctorSpec()), OFFICER = mk(MJ.officerSpec()), ENGINEER = mk(MJ.engineerSpec());
const CREW = [0, 1, 2, 3, 4].map(i => mk(MJ.crewSpec(i)));
MJ.dress(THREE, YOU); MJ.tape(THREE, YOU);
const ALL = [YOU, WIFE, FRIEND, DOCTOR, OFFICER, ENGINEER, ...CREW];
Object.assign(X.P038, { YOU, WIFE, FRIEND, DOCTOR, OFFICER, ENGINEER, CREW, cast: ALL });

// ---------------- props ----------------
const X1 = X.addProp(MJ.x1(THREE, {})), SILVER = X.addProp(MJ.silverPlane(THREE, {})), BROOM = X.addProp(MJ.broom(THREE)), SAW = X.addProp(MJ.saw(THREE));
const CLIP = X.addProp(MJ.clipboard(THREE, {})), STAMP = X.addProp(MJ.rubberStamp(THREE)), BIGSTAMP = X.addProp(MJ.bigStamp(THREE, {})), TAPE = X.addProp(MJ.tapeRoll(THREE));
const HORSE_A = X.addBeast(MJ.horse(THREE, { seed: 3, coat: '#b5622c', mane: '#3a2214', blaze: true, blanket: '#2f6ad8' }));
const HORSE_B = X.addBeast(MJ.horse(THREE, { seed: 8, coat: '#e8d6b0', mane: '#f4ecd8', socks: true, blanket: '#d8402e' }));
[X1, SILVER, BROOM, SAW, CLIP, STAMP, BIGSTAMP, TAPE].forEach(o => o.traverse(q => { q.userData.noCheck = true; }));
const LEVER = CK.userData.lever;
Object.assign(X.P038, { props: { X1, SILVER, LEVER, BROOM, SAW, CLIP, STAMP, BIGSTAMP, TAPE, HORSE_A, HORSE_B } });

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
const wk = (c, a, b, u, u0, u1, ry, pose, ex, t, o = {}) => X.walkTo(c, a, b, u, u0, u1, ry, pose, E(ex), t, o);
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const props0 = () => { for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); }
  YOU.userData.look('jacket'); YOU.userData.tape(0); MJ.helmet(YOU, false); BROOM.userData.stub.position.set(0, 0, 0); BROOM.userData.rest.position.set(0, 0, 0); BROOM.userData.rest.rotation.set(0, 0, 0); BROOM.userData.rest.visible = true;
  CLIP.userData.setStamp(0); BIGSTAMP.userData.set(0); };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const camF = (fn, type) => { const f = (u) => fn(u); f.sec = true; f.type = type; return f; };
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));
const x1At = (G, x, y, z, yaw, t, s = {}) => { X1.visible = true; X1.position.copy(P(G, x, y, z)); X1.rotation.set(0, yaw, 0); X1.userData.set(t, s); X1.updateMatrixWorld(true); return X1; };
const cockShake = (t, a) => { const q = CK.userData.shakeOf(t, a); return V(q.dx, q.dy, q.dz); };
const leverTip = (k) => wp(CK, CK.userData.tipAt(k));
const SEAT = CK.userData.marks.seat;
const seatPilot = (t, ex, o = {}) => { const p = P(CK, SEAT.x, 0, SEAT.z).add(cockShake(t, o.shake ?? 0)); pl(YOU, p, 0, 'sit', ex, t, { seat: 0.55, still: true, k2cam: 0.5, ...o }); MJ.helmet(YOU, true); return p; };
// hand target in c's body space for a world point (inverse of sticky's arm remap; call after a place() this frame)
const handTo = (c, side, w) => { c.root.updateMatrixWorld(true); const l = c.body.worldToLocal(w.clone()), sg = side === 'l' ? -1 : 1, BW = 0.184, armOut = BW - 0.135;
  const x = (l.x - sg * armOut) / 0.8, ly = l.y, y = ly < 0.92 ? ly - 0.02 : ly < 1.27 ? (ly - 0.29) / 0.7 : ly + 0.13; return [x, y, l.z / 0.55]; };
const horseAt = (Hs, G, x, z, yaw, t, u = {}) => { Hs.visible = true; Hs.position.copy(P(G, x, 0, z)); Hs.rotation.set(0, yaw, 0); Hs.userData.update(t, u); Hs.updateMatrixWorld(true); return Hs; };
const seatOn = (Hs) => Hs.localToWorld(Hs.userData.marks.seat.clone());
Object.assign(X.P038, { helpers: { P, props0, x1At, helmet: MJ.helmet, look, cockShake, seatPilot, handTo, leverTip, horseAt, E } });

// ---------------- key times ----------------
const T = { fly: WT(0, 'fly'), faster: WT(0, 'faster'), sound0: WT(0, 'sound'), with0: WT(0, 'with'), two0: WT(0, 'two'), broken0: WT(0, 'broken'), ribs0: WT(0, 'ribs'),
  b1: TB(1), forty: WT(1, 'forty'), seven: WT(1, 'seven'), planes: WT(1, 'Planes'), speed1: WT(1, 'speed'), shake: WT(1, 'shake'), hard: WT(1, 'hard'), some: WT(1, 'some'), cant1: WT(1, "can't"), done: WT(1, 'done'),
  b2: TB(2), test: WT(2, 'test'), pilot: WT(2, 'pilot'), picked: WT(2, 'picked'), try_: WT(2, 'try'), tiny: WT(2, 'tiny'), orange: WT(2, 'orange'), rocket: WT(2, 'rocket'), plane2: WT(2, 'plane'),
  b3: TB(3), nights: WT(3, 'nights'), riding: WT(3, 'riding'), wife3: WT(3, 'wife'), fall: WT(3, 'fall'), off3: WT(3, 'off'), horse3: WT(3, 'horse'), break3: WT(3, 'break'), ribs3: WT(3, 'ribs'),
  b4: TB(4), force: WT(4, 'Force'), finds: WT(4, 'finds'), youre4: WT(4, "you're"), grounded: WT(4, 'grounded'), so4: WT(4, 'So'), doctor4: WT(4, 'doctor'), town: WT(4, 'town'), secretly: WT(4, 'secretly'), tapes: WT(4, 'tapes'), up4: WT(4, 'up'),
  b5: TB(5), locking: WT(5, 'locking'), door: WT(5, 'door'), slamming: WT(5, 'slamming'), heavy: WT(5, 'heavy'), lever: WT(5, 'lever'), right: WT(5, 'right'), arm: WT(5, 'arm'), you5: WT(5, 'You'), cant5: WT(5, "can't"),
  b6: TB(6), friend: WT(6, 'friend'), saws: WT(6, 'saws'), off6: WT(6, 'off'), broom: WT(6, 'broom'), handle: WT(6, 'handle'), for6: WT(6, 'for'), shove: WT(6, 'shove'), shut: WT(6, 'shut'), b7: TB(7) };

// ================= BEAT 0: "What if you had to fly faster than sound with two broken ribs?" (FASTER THAN *SOUND*) ======
// A1 (0 - 'with'): the orange rocket plane streaks across a deep blue sky, four blue-white rocket flames and a ripple cone
// round its nose, clouds rushing past below; a snap zoom on "faster".
{ const t0 = 0, t1 = T.with0 - 0.3, px = (t) => -7 + 3.2 * t;
  shot(t0, 'day', camF((u) => { const t = t0 + u, z = ease(T.faster - 0.05, T.faster + 0.25, t), tg = P(SKY, px(t) + 1.2 - 0.8 * z, 0.4, 0);
    return hold(t0, { tg, w: 12.5 - 2.5 * z, yaw: 36, elev: -13, fov: 40 }, [], { push: 0.0012, type: 'ws' })(u); }, 'ws'),
  (u, t) => { props0(); x1At(SKY, px(t), 0.15 * Math.sin(t * 1.3), 0, 0.06, t, { rockets: 1, gear: false, cone: 1, shake: 0.25 }); X1.rotation.z = 0.05 + 0.02 * Math.sin(t * 0.9); X1.rotation.x = 0.12; X1.updateMatrixWorld(true); },
  S_('a_sky', { dofType: 'ws', flow: 260, toneYaw: 120, sunEl: 45 })); }
// A2 ('with' - beat 1): YOU in the rattling cockpit, leather helmet on, grits his teeth and clutches his side on "broken ribs".
{ const t0 = T.with0 - 0.3, t1 = T.b1, H = CK.userData.marks.head;
  shot(t0, 'in', hold(t0, { tg: P(CK, 0.05, H.y - 0.05, H.z), w: 1.32, yaw: 14, elev: 4, fov: 40 }, [{ T: T.broken0 - 0.03, f: 10, w: 1.12, tg: P(CK, 0.05, H.y - 0.1, H.z) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const c = ease(T.two0 - 0.1, T.broken0 + 0.1, t), sk = 0.6;
    seatPilot(t, [[0, 'focus'], [T.broken0, 'pain']], { shake: sk });
    const side = YOU.root.localToWorld(V(0.17, 0.98, 0.12)), h0 = YOU.root.localToWorld(V(0.24, 0.75, 0.32));
    seatPilot(t, [[0, 'focus'], [T.broken0, 'pain']], { shake: sk, hr: handTo(YOU, 'r', h0.clone().lerp(side, c)), hl: [-0.12, 0.98, 0.42] });
    YOU.body.rotation.z = 0.06 * c; YOU.body.rotation.x = 0.05 * c; look(YOU, 0.12 * c, 0.05 * c); },
  S_('a_cockpit', { focusOn: YOU, dofType: 'ms', shake: 0.6, mach: (t) => 0.86 + 0.05 * Math.sin(t * 9) })); }

// ================= BEAT 1: "It's nineteen forty seven. Planes near the speed of sound shake so hard, some think it can't
// be done." (1947) ======================================================================================================
// A3 (beat 1 - 'Planes'): the desert base on the huge dry lake: the arched hangar, the tower, fuel trucks, the flag, Joshua
// trees and blue mountains; mechanics crossing the apron.
{ const t0 = T.b1, t1 = T.planes;
  shot(t0, 'dust', hold(t0, { tg: P(BASE, 6, 5.5, -14), w: 54, yaw: 16, elev: 5, fov: 40 }, [{ T: T.forty - 0.03, f: 18, w: 47 }], { push: 0.001, type: 'ws' }),
  (u, t) => { props0(); const k = (t - t0) / (t1 - t0 + 0.6);
    wk(CREW[0], P(BASE, -10, 0, 6), P(BASE, -3, 0, 7.5), k, 0, 1, RY(80), 'idle', 'happy', t, { step: 0.55 });
    wk(CREW[1], P(BASE, 12, 0, 3), P(BASE, 6, 0, 3.4), k, 0, 1, RY(-80), 'idle', 'grin', t, { step: 0.55 });
    wk(CREW[2], P(BASE, 2, 0, -12), P(BASE, 4, 0, -6), k, 0, 1, RY(10), 'idle', 'happy', t, { step: 0.5 });
    pl(CREW[3], P(BASE, -18, 0, 6.5), RY(30), 'wave', 'happy', t); pl(CREW[4], P(BASE, 21, 0, -12), RY(-20), 'hips', 'neutral', t); },
  S_('a_base', { xf: true, dofType: 'ws', toneYaw: 55, sunEl: 34 })); }
// A4 ('Planes' - 'some'): a silver propeller fighter in the blue sky starts to rattle; on "shake" it judders hard and rivets
// pop off the wings.
{ const t0 = T.planes, t1 = T.some, sk = (t) => 0.15 + 0.85 * ease(T.shake - 0.15, T.shake + 0.1, t);
  shot(t0, 'day', hold(t0, { tg: P(SKY, 2.2, 0.6, 0), w: 11, yaw: 40, elev: -9, fov: 40 }, [{ T: T.shake - 0.03, f: 10, w: 9.5 }], { push: 0.0014, type: 'ws' }),
  (u, t) => { props0(); SILVER.visible = true; SILVER.position.copy(P(SKY, 0.5 + 0.6 * (t - t0), 0.1 * Math.sin(t * 1.1), 0)); SILVER.rotation.set(0.05, 0.08, -0.05); SILVER.userData.set(t, { prop: 18, shake: sk(t), rivets: T.shake + 0.05 }); },
  S_('a_sky', { dofType: 'ws', flow: 140, toneYaw: 100, sunEl: 45 }));
  fx(T.shake + 0.05, 'impact', () => SILVER.localToWorld(V(0.6, -0.1, 1.6)), 0.9); }
// A5 ('some' - beat 2): the hangar: an engineer in shirt and tie at the SOUND BARRIER? chalkboard taps it, then shakes his
// head on "can't be done".
{ const t0 = T.some, t1 = T.b2, Mk = HANG.userData.marks, st = Mk.boardStand;
  shot(t0, 'in', hold(t0, { tg: P(HANG, st.x - 0.75, 1.62, st.z - 0.4), w: 4.5, yaw: -12, elev: 3, fov: 40 }, [{ T: T.cant1 - 0.03, f: 10, w: 3.7, tg: P(HANG, st.x - 0.5, 1.62, st.z - 0.35) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const no = t >= T.cant1 - 0.05;
    pl(ENGINEER, wp(HANG, st), RY(-30), no ? 'shake' : 'point', [[0, 'sceptical'], [T.cant1, 'sad']], t, { still: no, ph: 0.4, hr: no ? undefined : [0.5, 1.45, 0.42] });
    pl(CREW[1], P(HANG, st.x + 1.6, 0, st.z - 1.6), RY(-25), 'chin', 'worried', t, { calm: true }); },
  S_('a_hangar', { focusOn: ENGINEER, dofType: 'ms' })); }

// ================= BEAT 2: "You're the test pilot picked to try, in a tiny orange rocket plane." =========================
// A6 (beat 2 - 'tiny'): YOU strides across the sunny apron toward the lens in a leather flight jacket, grinning; a mechanic
// waves behind; snap zoom on "picked".
const PLANE = BASE.userData.marks.plane, x1Base = (t, s = {}) => x1At(BASE, PLANE.x, MJ.GEAR_Y, PLANE.z, 0, t, { gear: true, ...s });
{ const t0 = T.b2, t1 = T.tiny, A = V(-6.2, 0, 15.5), B = V(-4.4, 0, 18.6), at = (t) => A.clone().lerp(B, clamp((t - t0) / (t1 - t0 + 0.3)));
  shot(t0, 'dust', camF((u) => { const t = t0 + u, p = at(t), z = ease(T.picked - 0.05, T.picked + 0.2, t);
    return hold(t0, { tg: P(BASE, p.x + 0.15, 1.52 + 0.05 * z, p.z), w: 2.75 - 0.4 * z, yaw: 24, elev: 3, fov: 40 }, [], { push: 0.0012, type: 'ms' })(u); }, 'ms'),
  (u, t) => { props0(); x1Base(t); const k = clamp((t - t0) / (t1 - t0 + 0.3));
    wk(YOU, P(BASE, A.x, 0, A.z), P(BASE, B.x, 0, B.z), k, 0, 1, RY(25), 'idle', [[0, 'happy'], [T.picked, 'grin']], t, { step: 0.62 });
    pl(CREW[0], P(BASE, -9.5, 0, 9.5), RY(35), 'wave', 'happy', t);
    wk(CREW[2], P(BASE, -1, 0, 9), P(BASE, -4, 0, 8.5), k, 0, 1, RY(-90), 'idle', 'neutral', t, { step: 0.5 }); },
  S_('a_base', { focusOn: YOU, dofType: 'ms', toneYaw: 55, sunEl: 34 })); }
// A7 ('tiny' - beat 3): low by the nose of the stubby bright orange rocket plane on its gear: YOU pats its pointed nose and
// grins at the lens; a push in on "orange rocket plane".
{ const t0 = T.tiny, t1 = T.b3, YP = V(PLANE.x + 2.7, 0, PLANE.z + 1.75);
  shot(t0, 'dust', hold(t0, { tg: P(BASE, PLANE.x + 3.1, 1.4, PLANE.z + 1.3), w: 4.4, yaw: 52, elev: 4, fov: 40 }, [{ T: T.orange - 0.03, f: 10, w: 4.3, tg: P(BASE, PLANE.x + 3.2, 1.45, PLANE.z + 1.3) }, { T: T.rocket - 0.03, f: 10, w: 4.0 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); x1Base(t); const pat = ease(T.orange - 0.1, T.orange + 0.1, t);
    pl(YOU, P(BASE, YP.x, 0, YP.z), RY(30), 'idle', [[0, 'happy'], [T.orange, 'grin']], t, { still: true });
    const nose = P(BASE, PLANE.x + 2.3, MJ.GEAR_Y + 0.25, PLANE.z + 0.78); const tap = 0.03 * Math.abs(Math.sin((t - T.orange) * 9)) * (t > T.orange ? 1 : 0);
    pl(YOU, P(BASE, YP.x, 0, YP.z), RY(30), 'idle', [[0, 'happy'], [T.orange, 'grin']], t, { still: true, hr: [0.27, 0.98, 0.0], hl: pat > 0 ? handTo(YOU, 'l', nose.clone().add(V(0, tap, 0))) : undefined });
    look(YOU, 0.1, 0);
    pl(CREW[3], P(BASE, PLANE.x - 3.5, 0, PLANE.z + 2.6), RY(40), 'wave', 'happy', t); },
  S_('a_base', { focusOn: YOU, dofType: 'ms', toneYaw: 50, sunEl: 34 }));
  fx(T.rocket + 0.05, 'sparkle', () => P(BASE, PLANE.x + 3.2, MJ.GEAR_Y + 0.9, PLANE.z + 0.6), 0.6); }

// ================= BEAT 3: "Two nights before, you go riding with your wife, fall off your horse, and break two ribs."
// (2 NIGHTS TO GO) ======================================================================================================
// A8 (beat 3 - 'wife'): the moonlit desert ranch: YOU and the WIFE ride side by side along the fence under a huge moon,
// warm windows and a lantern glowing, both laughing.
const RIDE = (t) => -6 + 1.35 * (t - T.b3), RY_RIDE = RY(70);
const riders = (t, o = {}) => { const xa = o.xa ?? RIDE(t), xb = o.xb ?? RIDE(t) + 1.1;
  horseAt(HORSE_A, RANCH, xa, 1.3, RY_RIDE, t, o.ua || { pose: 'walk', dist: xa + 6 }); horseAt(HORSE_B, RANCH, xb, -0.35, RY_RIDE, t, o.ub || { pose: 'walk', dist: xb + 6 }); };
const rider = (c, Hs, ex, t, o = {}) => { const s = seatOn(Hs); pl(c, s.clone().add(V(0, -0.8, 0)), Hs.rotation.y, 'sit', ex, t, { seat: 0.77, still: true, k2cam: 0.55, fl: [-0.3, 0.12, 0.25], fr: [0.3, 0.12, 0.25], hl: [-0.14, 1.08, 0.52], hr: [0.14, 1.08, 0.52], ...o });
  c.body.position.y += 0.02 * Math.sin(t * 7.6 + (c === YOU ? 0 : 1)); c.root.updateMatrixWorld(true); };
{ const t0 = T.b3, t1 = T.wife3 - 0.08;
  shot(t0, 'in', camF((u) => { const t = t0 + u, x = RIDE(t); return hold(t0, { tg: P(RANCH, x + 0.2, 2.05, 0.55), w: 4.1, yaw: 30, elev: 4, fov: 40 }, [{ T: T.riding - 0.03, f: 12, w: 3.6, tg: P(RANCH, x + 0.25, 2.15, 0.55) }], { push: 0.0012, type: 'ms' })(u); }, 'ms'),
  (u, t) => { props0(); riders(t); rider(YOU, HORSE_A, [[0, 'happy'], [T.riding, 'laugh']], t); rider(WIFE, HORSE_B, [[0, 'laugh'], [T.riding, 'happy']], t); look(WIFE, 0.25, 0); },
  S_('a_ranch', { xf: true, dofType: 'ms', focusOn: YOU })); }
// A9 ('wife' - 'break'): YOU's horse stops short on "fall" and YOU tumbles off sideways, legs in the air, and lands on his
// backside in the dust; the WIFE gasps.
{ const t0 = T.wife3 - 0.08, t1 = T.break3 - 0.07, ts = T.fall - 0.12, tl = T.horse3 - 0.05, XA = RIDE(ts), XB = RIDE(ts) + 1.1;
  shot(t0, 'in', hold(t0, { tg: P(RANCH, XA + 0.5, 1.6, 1.9), w: 4.4, yaw: 24, elev: 4, fov: 40 }, [{ T: T.fall - 0.03, f: 10, w: 3.9, tg: P(RANCH, XA + 0.75, 1.3, 2.4) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); const xa = t < ts ? RIDE(t) : XA + 0.25 * ease(ts, ts + 0.4, t), xb = t < ts ? RIDE(t) + 1.1 : XB + 0.5 * ease(ts, ts + 0.6, t);
    riders(t, { xa, xb, ua: t < ts ? { pose: 'walk', dist: xa + 6 } : { pose: 'rear', k: Math.sin(Math.PI * clamp((t - ts) / 0.7)) * 0.55 }, ub: t < ts + 0.5 ? { pose: 'walk', dist: xb + 6 } : { pose: 'stand' } });
    rider(WIFE, HORSE_B, [[0, 'happy'], [T.fall + 0.1, 'shock']], t, t > T.fall + 0.1 ? { hl: [-0.08, 1.48, 0.36], hr: [0.08, 1.46, 0.36] } : {});
    if (t < ts) { rider(YOU, HORSE_A, 'happy', t); return; }
    // the tumble: off the saddle sideways toward the lens, a spin, a bump down on his backside, legs up, then sitting
    const k = clamp((t - ts) / (tl - ts)), s0 = seatOn(HORSE_A), land = P(RANCH, XA + 0.9, 0, 3.3), arc = Math.sin(Math.PI * Math.min(1, k)) * 0.55;
    const p = s0.clone().lerp(land, ease(0, 1, k)); p.y = lerp(s0.y - 0.35, 0.0, Math.pow(k, 1.6)) + arc * (1 - k);
    if (k < 1) { pl(YOU, p, RY(30), 'sit', 'shock', t, { seat: 0.3, still: true, k2cam: 0.7, fl: [-0.12, 0.5 + 0.3 * k, 0.5], fr: [0.12, 0.62 + 0.25 * k, 0.45], hl: [-0.55, 1.5, 0.2], hr: [0.55, 1.55, 0.2] });
      YOU.body.rotation.z = -1.1 * Math.sin(Math.PI * k) * 0.9; YOU.body.rotation.x = -0.5 * k; YOU.root.updateMatrixWorld(true); }
    else { const b = clamp((t - tl) / 0.35), up = Math.sin(Math.PI * b) * 0.12;
      pl(YOU, land.clone().add(V(0, up, 0)), RY(30), 'sit', [[0, 'shock'], [tl + 0.3, 'surprised']], t, { seat: 0.12, still: true, k2cam: 0.7, fl: [-0.13, lerp(1.0, 0.66, b), lerp(0.75, 0.45, b)], fr: [0.13, lerp(1.1, 0.66, b), lerp(0.7, 0.45, b)], hl: [-0.42, lerp(1.4, 0.6, b), 0.15], hr: [0.42, lerp(1.45, 0.6, b), 0.15] });
      YOU.body.rotation.x = -0.35 * (1 - b) - 0.12; YOU.root.updateMatrixWorld(true); } },
  S_('a_ranch', { dofType: 'ms', focusOn: YOU }));
  fx(T.horse3, 'dust', () => P(RANCH, XA + 0.9, 0.2, 3.45), 1.0); }
// A10 ('break' - 'Force'): YOU sits in the dust clutching his right side, wincing; the WIFE, off her horse, leans in
// worried; the horses stand behind; snap zoom on "ribs".
{ const t0 = T.break3 - 0.07, t1 = T.force, XA = RIDE(T.fall - 0.12), land = P(RANCH, XA + 0.9, 0, 3.3);
  shot(t0, 'in', hold(t0, { tg: land.clone().add(V(0.55, 0.95, 0)), w: 2.75, yaw: 22, elev: 6, fov: 40 }, [{ T: T.ribs3 - 0.03, f: 10, w: 2.3, tg: land.clone().add(V(0.45, 0.85, 0)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); riders(t, { xa: XA + 0.25, xb: XA + 1.6, ua: { pose: 'graze' }, ub: { pose: 'stand' } });
    pl(YOU, land, RY(30), 'sit', [[0, 'surprised'], [T.break3 + 0.05, 'pain']], t, { seat: 0.12, still: true, k2cam: 0.7, fl: [-0.13, 0.66, 0.45], fr: [0.13, 0.66, 0.45] });
    const side = YOU.root.localToWorld(V(0.17, 0.66, 0.1));
    pl(YOU, land, RY(30), 'sit', [[0, 'surprised'], [T.break3 + 0.05, 'pain']], t, { seat: 0.12, still: true, k2cam: 0.7, fl: [-0.13, 0.66, 0.45], fr: [0.13, 0.66, 0.45], hr: handTo(YOU, 'r', side), hl: [-0.3, 0.55, 0.35] });
    YOU.body.rotation.z = 0.12 + 0.03 * Math.sin(t * 3); YOU.body.rotation.x = 0.1; YOU.root.updateMatrixWorld(true); look(YOU, -0.1, 0.05);
    pl(WIFE, land.clone().add(V(1.15, 0, -0.35)), RY(-55), 'idle', [[0, 'worried']], t, { still: true, k2cam: 0.6, hl: [-0.3, 1.05, 0.45], hr: [0.15, 1.15, 0.45] }); WIFE.body.rotation.x = 0.22; WIFE.root.updateMatrixWorld(true); look(WIFE, 0.25, 0.1); },
  S_('a_ranch', { dofType: 'ms', focusOn: YOU })); }

// ================= BEAT 4: "If the Air Force finds out, you're grounded. So a doctor in town secretly tapes you up." (*SECRET*)
// A11 ('Force' - 'So'): on the apron a stern officer with a clipboard glares at the lens; on "grounded" he slams a rubber
// stamp down and a big red GROUNDED stamp bangs onto the frame.
{ const t0 = T.force, t1 = T.so4, OP = BASE.userData.marks.officer, sl = T.grounded - 0.05;
  shot(t0, 'dust', hold(t0, { tg: P(BASE, OP.x, 1.42, OP.z), w: 2.35, yaw: 18, elev: 2, fov: 40 }, [{ T: sl, f: 8, w: 2.05 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); x1Base(t); const up = ease(t0, T.finds, t), dn = ease(sl - 0.12, sl, t);
    pl(OFFICER, P(BASE, OP.x, 0, OP.z), RY(18), 'idle', [[0, 'sceptical'], [T.youre4, 'angry']], t, { still: true, hl: [-0.12, 1.12, 0.44], hr: [0.32, lerp(1.0, 1.62, up) - 0.48 * dn, lerp(0.3, 0.42, up)] });
    const lh = OFFICER.handWorld('l', V(0, 0, 0)), rh = OFFICER.handWorld('r', V(0, 0, 0)), fw = V(Math.sin(OFFICER.root.rotation.y), 0, Math.cos(OFFICER.root.rotation.y));
    CLIP.visible = true; CLIP.position.copy(lh).add(V(0.1, 0.12, 0.02)); CLIP.rotation.set(-0.5, OFFICER.root.rotation.y, 0.1); CLIP.userData.setStamp(clamp((t - sl) / 0.2)); CLIP.updateMatrixWorld(true);
    STAMP.visible = true; STAMP.position.copy(rh).add(V(0, -0.06, 0.02)); STAMP.rotation.set(0, 0.3, 0); STAMP.updateMatrixWorld(true);
    BIGSTAMP.visible = true; BIGSTAMP.position.copy(headW(OFFICER)).add(fw.clone().multiplyScalar(0.75)).add(V(0, -0.98, 0)); BIGSTAMP.quaternion.copy(cam.quaternion); BIGSTAMP.rotateZ(0.1); BIGSTAMP.scale.setScalar(0.72); BIGSTAMP.userData.set(clamp((t - sl) / 0.3)); BIGSTAMP.updateMatrixWorld(true);
    wk(CREW[4], P(BASE, OP.x - 5, 0, OP.z - 4), P(BASE, OP.x - 1.5, 0, OP.z - 5), clamp((t - t0) / (t1 - t0)), 0, 1, RY(80), 'idle', 'neutral', t, { step: 0.5 }); },
  S_('a_base', { focusOn: OFFICER, dofType: 'ms', toneYaw: 55, sunEl: 34 }));
  fx(T.grounded, 'impact', () => CLIP.localToWorld(V(0, -0.02, 0.05)), 0.6); }
// A12 ('So' - beat 5): a small-town doctor's office at night (CLOSED on the door, a green desk lamp): YOU sits in a white
// undershirt while the old doctor winds white tape round his ribs; on "secretly" the doctor turns to the lens, finger to lips.
{ const t0 = T.so4, t1 = T.b5, Mk = DOC.userData.marks, ST = Mk.stool, DP = Mk.doc;
  shot(t0, 'in', hold(t0, { tg: P(DOC, 0.12, 1.3, 0.15), w: 2.75, yaw: 6, elev: 3, fov: 40 }, [{ T: T.secretly - 0.03, f: 10, w: 2.35, tg: P(DOC, 0.3, 1.3, 0.15) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); YOU.userData.look('vest'); YOU.userData.tape(clamp(lerp(0.25, 0.65, ease(t0, T.secretly, t)) + 0.35 * ease(T.tapes - 0.1, T.up4 + 0.3, t)));
    pl(YOU, P(DOC, ST.x, 0, ST.z), RY(-10), 'sit', [[0, 'worried'], [T.tapes, 'grin']], t, { seat: ST.y, still: true, k2cam: 0.7, hl: [-0.36, 1.35, 0.1], hr: [0.36, 1.35, 0.1] }); look(YOU, 0.2, 0);
    const shh = t >= T.secretly - 0.08 && t < T.tapes - 0.05, a = t * 7;
    const ribs = YOU.root.localToWorld(V(0.05, 0.95, 0.0)), wrapL = ribs.clone().add(V(0.18 + 0.12 * Math.cos(a), 0.05 * Math.sin(a), 0.22 + 0.1 * Math.sin(a))), wrapR = ribs.clone().add(V(0.32 + 0.1 * Math.cos(a + 2), 0.04 * Math.sin(a + 2), 0.12 + 0.1 * Math.sin(a + 2)));
    pl(DOCTOR, P(DOC, DP.x, 0, DP.z), RY(-70), 'idle', [[0, 'focus'], [T.secretly, 'smug'], [T.tapes, 'kind']], t, { still: true, k2cam: shh ? 0.85 : 0.45 });
    pl(DOCTOR, P(DOC, DP.x, 0, DP.z), RY(-70), 'idle', [[0, 'focus'], [T.secretly, 'smug'], [T.tapes, 'kind']], t, { still: true, k2cam: shh ? 0.85 : 0.45,
      hl: shh ? [-0.25, 0.98, 0.1] : handTo(DOCTOR, 'l', wrapL), hr: shh ? [0.07, 1.47, 0.34] : handTo(DOCTOR, 'r', wrapR) });
    DOCTOR.body.rotation.x = shh ? 0 : 0.14; DOCTOR.root.updateMatrixWorld(true);
    if (!shh) { TAPE.visible = true; TAPE.position.copy(DOCTOR.handWorld('r', V(0, 0, 0))).add(V(0, 0, 0.03)); TAPE.rotation.set(0.3, 0.4, 0); TAPE.updateMatrixWorld(true); } },
  S_('a_doctor', { xf: true, focusOn: YOU, dofType: 'ms' })); }

// ================= BEAT 5: "But locking the door means slamming a heavy lever with your right arm. You can't." ===========
// A13 (beat 5 - 'heavy'): by the X1's nose, the FRIEND swings the heavy orange hatch door onto its right side and it seats
// on "door"; the lever on it reads clearly.
{ const t0 = T.b5, t1 = T.heavy, HM = X1.userData.marks.hatch, fit = (t) => ease(t0 - 0.05, T.door + 0.05, t);
  shot(t0, 'dust', hold(t0, { tg: P(BASE, PLANE.x + HM.x + 0.55, MJ.GEAR_Y + HM.y + 0.2, PLANE.z + HM.z + 0.45), w: 3.0, yaw: 26, elev: 4, fov: 40 }, [{ T: T.door - 0.03, f: 10, w: 2.6 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const k = fit(t); x1Base(t, { lever: 0 }); const hg = X1.userData.hatch; hg.position.set(MJ.X1_L * 0 + 1.75 + 0.15 * (1 - k), 0.12 * (1 - k), 0.55 * (1 - k)); hg.rotation.set(-0.25 * (1 - k), 0, 0); X1.updateMatrixWorld(true);
    const hp = X1.localToWorld(V(1.75, 0.12, 0.75)); const fp = P(BASE, PLANE.x + 2.85, 0, PLANE.z + 1.25);
    pl(FRIEND, fp, RY(-60), 'idle', [[0, 'focus'], [T.door + 0.1, 'happy']], t, { still: true, k2cam: 0.6 });
    const dl = X1.localToWorld(V(1.45, 0.28 + 0.12 * (1 - k), 0.74 + 0.55 * (1 - k))), dr = X1.localToWorld(V(2.15, 0.15 + 0.12 * (1 - k), 0.72 + 0.55 * (1 - k)));
    pl(FRIEND, fp, RY(-60), 'idle', [[0, 'focus'], [T.door + 0.1, 'happy']], t, { still: true, k2cam: 0.6, hl: handTo(FRIEND, 'l', dl), hr: handTo(FRIEND, 'r', dr) }); look(FRIEND, -0.2, 0.05); },
  S_('a_base', { focusOn: FRIEND, dofType: 'ms', toneYaw: 50, sunEl: 34 }));
  fx(T.door + 0.05, 'impact', () => X1.localToWorld(V(1.75, 0.2, 0.85)), 0.4); }
// A14 ('heavy' - beat 6): in the cockpit YOU reaches across with his right arm to the heavy lever, heaves (it barely moves),
// and on "You can't" crumples, clutching his ribs with a wince.
{ const t0 = T.heavy, t1 = T.b6, give = (t) => Math.max(0, Math.min(1, (t - T.lever) / 0.3)) * (1 - ease(T.you5 - 0.1, T.you5 + 0.15, t)) * (0.12 + 0.03 * Math.sin(t * 30));
  shot(t0, 'in', hold(t0, { tg: P(CK, -0.28, 1.28, -0.12), w: 1.85, yaw: 16, elev: 3, fov: 40 }, [{ T: T.cant5 - 0.03, f: 10, w: 1.5, tg: P(CK, -0.12, 1.3, -0.2) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const reach = ease(t0 - 0.05, T.lever - 0.05, t), quit = ease(T.you5 - 0.1, T.you5 + 0.15, t);
    seatPilot(t, [[0, 'focus'], [T.right, 'angry'], [T.cant5, 'pain']], {});
    const rest = YOU.root.localToWorld(V(0.24, 0.62, 0.3)), grip = leverTip(give(t)), side = YOU.root.localToWorld(V(0.17, 0.98, 0.12));
    const hr = handTo(YOU, 'r', rest.clone().lerp(grip, reach * (1 - quit)).lerp(side, quit)), hl = handTo(YOU, 'l', quit > 0 ? YOU.root.localToWorld(V(-0.12, 0.95, 0.15)) : YOU.root.localToWorld(V(-0.2, 0.62, 0.3)));
    seatPilot(t, [[0, 'focus'], [T.right, 'angry'], [T.cant5, 'pain']], { hr, hl });
    YOU.body.rotation.z = -0.1 * reach * (1 - quit) + 0.08 * quit; YOU.body.rotation.x = 0.1 * quit; YOU.root.updateMatrixWorld(true); look(YOU, lerp(-0.3 * reach, 0.1, quit), 0.04);
    CK.userData.lever.rotation.x = lerp(-0.35, 1.95, give(t)); },
  S_('a_cockpit', { focusOn: YOU, dofType: 'ms', lever: 0 }));
  fx(T.cant5 + 0.02, 'impact', () => YOU.root.localToWorld(V(0.3, 1.0, 0.25)), 0.35); }

// ================= BEAT 6: "So a friend saws off a broom handle for you to shove it shut." ==============================
// A15 (beat 6 - 'for'): the hangar workbench: the FRIEND saws through a broom handle clamped in the vise (sawdust on
// "saws"), the brush end drops off on "off", and he holds up the short handle with a grin on "broom handle".
{ const t0 = T.b6, t1 = T.for6, Mk = HANG.userData.marks, BN = Mk.bench, cut = T.off6 + 0.05, lift = (t) => ease(T.broom - 0.1, T.handle + 0.1, t);
  const CUT = V(BN.x + 0.55, BN.y + 0.08, BN.z + 0.22);
  shot(t0, 'in', hold(t0, { tg: P(HANG, BN.x + 0.5, 1.42, BN.z - 0.3), w: 2.15, yaw: 8, elev: 5, fov: 40 }, [{ T: T.saws - 0.03, f: 10, w: 1.85, tg: P(HANG, BN.x + 0.5, 1.38, BN.z - 0.2) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const lk = lift(t), sawing = t < cut, st = Math.sin((t - t0) * 15) * (sawing ? 1 : 0);
    // the broom: handle along x, the cut point at CUT, the stub (+x) through the vise, the rest (-x) over the bench
    BROOM.visible = true; BROOM.rotation.set(0, 0, -Math.PI / 2); BROOM.position.copy(P(HANG, CUT.x, CUT.y, CUT.z));
    const rest = BROOM.userData.rest, stub = BROOM.userData.stub, dk = ease(cut, cut + 0.35, t);
    rest.position.set(0, -0.06 * dk, 0); rest.rotation.set(0, 0, 0.08 * dk); rest.position.x = -0.02 * dk; rest.position.z = -0.08 * dk;
    const fp = P(HANG, Mk.friend.x, 0, Mk.friend.z);
    pl(FRIEND, fp, RY(8), 'idle', [[0, 'focus'], [cut + 0.1, 'grin']], t, { still: true, k2cam: 0.7 });
    const sawP = P(HANG, CUT.x - 0.02, CUT.y + 0.12, CUT.z - 0.05 + 0.13 * st);
    if (lk <= 0) { pl(FRIEND, fp, RY(8), 'idle', [[0, 'focus'], [cut + 0.1, 'grin']], t, { still: true, k2cam: 0.7, hr: handTo(FRIEND, 'r', sawP.clone().add(V(0.02, 0.06, 0.18))), hl: handTo(FRIEND, 'l', P(HANG, CUT.x - 0.45, CUT.y + 0.05, CUT.z)) });
      SAW.visible = true; SAW.position.copy(FRIEND.handWorld('r', V(0, 0, 0))); SAW.rotation.set(0, Math.PI / 2, -0.25); SAW.updateMatrixWorld(true); }
    else { pl(FRIEND, fp, RY(8), 'raise', [[0, 'focus'], [cut + 0.1, 'grin']], t, { still: true, k2cam: 0.7, hr: [0.36, lerp(1.1, 1.9, lk), 0.2], hl: [-0.25, 0.98, 0.05] });
      const h = FRIEND.handWorld('r', V(0, 0, 0)); BROOM.updateMatrixWorld(true); BROOM.rotation.set(0, 0, lerp(-Math.PI / 2, -0.25, lk)); BROOM.position.copy(h.clone().add(V(-0.05, -0.28 * (1 - lk) - 0.25 * lk, 0.05)));
      BROOM.userData.rest.visible = false;
      if (lk < 1) { /* the stub travels with the hand */ } }
    BROOM.updateMatrixWorld(true); look(FRIEND, 0.0, sawing ? 0.2 : 0); },
  S_('a_hangar', { focusOn: FRIEND, dofType: 'ms' }));
  fx(T.saws + 0.05, 'dust', () => P(HANG, CUT.x, CUT.y + 0.05, CUT.z + 0.1), 0.5); }
// A16 ('for' - beat 7): back in the cockpit YOU jams the sawn-off handle against the lever's grip and, on "shove it shut",
// rams it down: the lever slams home and YOU grins.
{ const t0 = T.for6, t1 = T.b7, k = (t) => ease(T.shove - 0.05, T.shut + 0.05, t), slam = T.shut + 0.05;
  shot(t0, 'in', hold(t0, { tg: P(CK, -0.25, 1.25, -0.1), w: 1.9, yaw: 16, elev: 3, fov: 40 }, [{ T: slam - 0.03, f: 8, w: 1.6, tg: P(CK, -0.18, 1.28, -0.15) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const kk = k(t), sk = 0.5 * Math.max(0, 1 - Math.abs(t - slam) / 0.15) * (t > slam - 0.02 ? 1 : 0);
    seatPilot(t, [[0, 'focus'], [T.shove, 'angry'], [slam + 0.05, 'grin']], { shake: sk });
    const grip = leverTip(kk), chest = YOU.root.localToWorld(V(-0.02, 1.0, 0.32)), dir = chest.clone().sub(grip).normalize(), hand = grip.clone().addScaledVector(dir, 0.56);
    const hand2 = grip.clone().addScaledVector(dir, 0.4);
    seatPilot(t, [[0, 'focus'], [T.shove, 'angry'], [slam + 0.05, 'grin']], { shake: sk, hr: handTo(YOU, 'r', hand), hl: handTo(YOU, 'l', hand2) });
    YOU.body.rotation.z = -0.08 * (1 - kk) + 0.02; YOU.root.updateMatrixWorld(true); look(YOU, lerp(-0.25, 0.05, ease(slam, slam + 0.3, t)), 0);
    BROOM.visible = true; BROOM.userData.rest.visible = false; BROOM.position.copy(hand.clone().addScaledVector(dir, 0.04)); BROOM.quaternion.setFromUnitVectors(V(0, 1, 0), grip.clone().sub(hand).normalize()); BROOM.updateMatrixWorld(true); },
  S_('a_cockpit', { focusOn: YOU, dofType: 'ms', lever: (t) => k(t), shake: (t) => 0.5 * Math.max(0, 1 - Math.abs(t - slam) / 0.15) * (t > slam - 0.02 ? 1 : 0) }));
  fx(slam, 'impact', () => leverTip(1).add(V(0.05, 0, 0.05)), 0.4); }
}
