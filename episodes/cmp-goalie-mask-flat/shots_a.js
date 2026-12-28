// Ep 045 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t.
// [0] A1  hook: a puck already flying at the bare-faced goalie (Plante, red sweater), the trapper snaps it out of the air
//         at 0.38 s, ice spray, a pad save on a second puck; A2 ('with'): push into his face, eyes wide, pucks whizz past.
// [1] A3  (xf) the 1950s arena in a game: a camera dolly along the boards with skaters racing past, a bare-faced goalie;
//     A3b ('that's'): a dolly along a line of bare-faced goalies in five invented sweaters; A4 ('A'): the dressing room:
//         teammates on the bench point and laugh at a mask on a hook, one flaps his arms like a chicken.
// [2] A5  (xf) Plante skates out of his net with the puck (he roamed), the camera tracking with him; A5b ('Montreal'):
//         teammates skate past cheering, one hoists a silver trophy on "best"; A6 ('He's', xf): the empty daylit practice
//         rink: Plante in the pale mask, pucks flying at him.
// [3] A7  (xf) New York: a crane down from the hanging clock (1ST PERIOD, counting 2:57 -> 3:00) to the ice; A7b ('Three'):
//         the NY shooter skates in along the boards and winds up a slap shot, the camera tracking; A8 ('smashes'): Plante's
//         head snaps back, the puck ricochets up and away (impact star, no gore), he drops to his knees.
// [4] A9  Plante on his knees on the ice, glove over his face, the referee skating in blowing his whistle, the crowd on its
//         feet; A10 ('rushed', xf): the corridor: the trainer helps him off toward the lens; a needle-and-thread icon pops and
//         a plaster appears on "stitched".
// [5] A11 (xf) the bench: a truck along the seated skaters to an empty stretch, a "?" on "backup"; A12 ('So', xf): the
//         dressing room: Plante (plaster) tells Blake; A12b ("he'll"): he lifts the pale mask off its hook and holds it up.
// [6] A13 Blake furious (red face, steam, arms waving); A13b ('But'): he looks round the empty room, sighs and waves "fine";
//     A14 ('Just'): he holds up one finger and points at the plaster; Plante grins and puts the mask on.
// Registered for shots_b.js on X.P045 (before any shot code; see the bottom of this header):
//   X.P045 = { RK, PL (Plante: PL.userData.mask(on), RK.wearPlaster(PL, PLASTER, on)), BL (Blake), SH (NY shooter), MATES [4],
//     GOALIES [5] (bare-faced, NY DET BOS CHI TOR), TR (trainer), REF, cast (all), sets { arena, practice, room },
//     names { arena: 'a_arena', practice: 'a_practice', room: 'a_room' }, props { PUCK, PUCK2, PUCKS [4], STICK (Plante's),
//     STICKS [4] (skaters), SPRAY, MASKH (the hook / hand mask), TROPHY, QM, NEEDLE, PLASTER },
//     helpers { props0() (call first in every act), skater(c, p, yaw, t, speed, ex, o), glide(a, b, t0, t1, t), look(c, yaw, pitch),
//       cf(t0, fn, type) (camera from fn(t) -> { tg, w, yaw, elev, fov }), P(set, x, y, z) },
//     hook: { cam(tl) (world framing for X.frame), act(tl) (stages Plante, pucks, spray, stick at hook time tl; tl = t - DUR for
//       the loop ending so the last frame runs into frame 1), shot(t0) (pushes the loop shot from t0 to the end: camera and act) } }
import * as RK from '../../prototypes/ricks-look/rink1959.js';
import * as A from '../../prototypes/ricks-look/assets.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, fx, cam, DUR } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P045 = X.P045 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };

// ---------------- sets ----------------
const add = (name, f) => X.SETS[name] || X.addSet(name, f());
const ARENA = add('a_arena', () => RK.rink(THREE, {})); ARENA.userData.cam = cam;
const PRAC = add('a_practice', () => RK.rink(THREE, { practice: true })); PRAC.userData.cam = cam;
const ROOM = add('a_room', () => RK.dressingRoom(THREE, {})); ROOM.userData.cam = cam;
const P = (g, x, y, z) => wp(g, V(x, y, z));
Object.assign(X.P045, { RK, sets: { arena: ARENA, practice: PRAC, room: ROOM }, names: { arena: 'a_arena', practice: 'a_practice', room: 'a_room' } });

// ---------------- cast ----------------
const mk = async (spec) => { const c = X.addCast(makeSticky(THREE, spec)); await RK.kitAsync(THREE, c); return c; };
const PL = await mk(RK.planteSpec({ mask: false }));
const BL = await mk(RK.blakeSpec());
const SH = await mk(RK.shooterSpec(0)), SH2 = await mk(RK.shooterSpec(1));
const MATES = []; for (let i = 0; i < 4; i++) MATES.push(await mk(RK.mateSpec(i)));
const GOALIES = []; for (const [i, tm] of ['NY', 'DET', 'BOS', 'CHI', 'TOR'].entries()) GOALIES.push(await mk(RK.goalieSpec(tm, i)));
const TR = await mk(RK.trainerSpec()), REF = await mk(RK.refSpec());
const ALL = [PL, BL, SH, SH2, ...MATES, ...GOALIES, TR, REF];
Object.assign(X.P045, { PL, BL, SH, SH2, MATES, GOALIES, TR, REF, cast: ALL });

// ---------------- props ----------------
const PUCK = X.addProp(RK.puck(THREE)), PUCK2 = X.addProp(RK.puck(THREE)), PUCKS = [0, 1, 2, 3].map(() => X.addProp(RK.puck(THREE)));
const STICK = X.addProp(RK.stick(THREE, { goalie: true, L: 1.15 })), STICKS = [0, 1, 2, 3, 4].map(() => X.addProp(RK.stick(THREE, { L: 1.3 })));
const SPRAY = X.addProp(RK.spray(THREE)), MASKH = X.addProp(await RK.mask(THREE)), TROPHY = X.addProp(RK.trophy(THREE));
const QM = X.addProp(RK.qmark(THREE, { h: 0.55 })), NEEDLE = X.addProp(RK.needle(THREE)), PLASTER = RK.plaster(THREE); RK.wearPlaster(PL, PLASTER, false);
const GSTICKS = GOALIES.map(() => X.addProp(RK.stick(THREE, { goalie: true, L: 1.15 })));
Object.assign(X.P045, { props: { PUCK, PUCK2, PUCKS, STICK, STICKS, SPRAY, MASKH, TROPHY, QM, NEEDLE, PLASTER } });

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const props0 = () => { for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); }
  PL.userData.mask(false); RK.wearPlaster(PL, PLASTER, false); SPRAY.userData.set(0, []); };
const glide = (a, b, t0, t1, t) => a.clone().lerp(b, clamp((t - t0) / (t1 - t0)));
const hw = (c, s) => c.handWorld(s, V(0, 0, 0));
// a skater gliding: position p (on the ice, world y of the ice), facing yaw, a stride at speed m/s; o.stick: a stick in his hands
const skater = (c, p, yaw, t, speed, ex, o = {}) => { const so = RK.skatePose(t, speed, { stick: !!o.stickP, ph: o.ph || 0, k2cam: o.k2cam ?? 0.55, crouch: o.crouch, lean: o.lean });
  c.place(cam, RK.onIce(p), yaw, o.pose || 'idle', E(ex), t, { ...so, ...(o.extra || {}) });
  if (o.stickP) { const G = o.G || ARENA, heel = c.root.localToWorld(V(0.32, 0, 0.62)).setY(G.position.y + 0.004); RK.holdStick(o.stickP, hw(c, 'r'), heel, V(1, 0, 0.3).applyQuaternion(c.root.quaternion)); }
  return c; };
const yawOf = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
// a camera from fn(t) -> { tg, w, yaw, elev, fov } (seconds; the page passes seconds since the shot start)
const cf = (t0, fn, type = 'ms') => { const f = (sec) => { const b = fn(t0 + sec); return X.frame(b.tg, b.w, b.yaw, b.elev ?? 4, b.fov ?? 40); }; f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const AM = ARENA.userData.marks, PM = PRAC.userData.marks, RM = ROOM.userData.marks;
const AW = (x, z, y = 0) => P(ARENA, x, y, z), PW = (x, z, y = 0) => P(PRAC, x, y, z), RW = (x, z, y = 0) => P(ROOM, x, y, z);
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
// QA: everything put into something (the page's QA object is created after build; attach on set)
X.INSIDE = X.INSIDE || [];
if (!Object.getOwnPropertyDescriptor(window, 'QA') || Object.getOwnPropertyDescriptor(window, 'QA').configurable) {
  let qa = window.QA; Object.defineProperty(window, 'QA', { configurable: true, get: () => qa, set: (v) => { qa = v; if (v && !v.inside) v.inside = () => X.INSIDE.flatMap(f => f()); } }); }

// ---------------- the hook (A1; reused by B for the loop ending) ----------------
const hookCtx = { G: ARENA, goalie: PL, puck: PUCK, puck2: PUCK2, cam, spray: SPRAY, stick: STICK };
const hookAct = (tl) => { props0(); RK.hookStage(tl, hookCtx); };
const hookCamB = (tl) => RK.hookCam(ARENA, tl);
const HOOK_CROWD = { cheer: 0.35, stand: 0.2 };
X.P045.hook = { cam: hookCamB, act: hookAct, ctx: hookCtx, crowd: HOOK_CROWD,
  shot(t0) { const T1 = DUR; shot(t0, 'in', cf(t0, (t) => hookCamB(t - T1), 'ms'), (u, t) => hookAct(t - T1), S_('a_arena', { focusOn: PL, dofType: 'ms', crowd: HOOK_CROWD })); } };

// ---------------- key times ----------------
const T = { puck0: wt(0, 'puck', 0.55), with0: wt(0, 'with', 0.62), bare0: wt(0, 'bare', 0.8),
  b1: TB(1), thats: wt(1, "that's", 0.25), every1: wt(1, 'every', 0.42), goalie1: wt(1, 'goalie', 0.5), a1: wt(1, 'A', 0.7), mask1: wt(1, 'mask', 0.74), scared: wt(1, 'scared', 0.9),
  b2: TB(2), montreal: wt(2, 'Montreal', 0.24), best: wt(2, 'best', 0.37), hes: wt(2, "He's", 0.59), mask2: wt(2, 'mask', 0.74), practice: wt(2, 'practice', 0.9),
  b3: TB(3), newy: wt(3, 'New', 0.33), three: wt(3, 'Three', 0.43), slap: wt(3, 'slap', 0.67), shot3: wt(3, 'shot', 0.7), smashes: wt(3, 'smashes', 0.72), face3: wt(3, 'face', 0.94),
  b4: TB(4), breaks: wt(4, 'breaks', 0.15), rushed: wt(4, 'rushed', 0.4), stitched: wt(4, 'stitched', 0.73),
  b5: TB(5), backup: wt(5, 'backup', 0.12), so5: wt(5, 'So', 0.27), plante5: wt(5, 'Plante', 0.3), coach: wt(5, 'coach', 0.43), toe: wt(5, 'Toe', 0.48), hell: wt(5, "he'll", 0.58), only5: wt(5, 'only', 0.79), mask5: wt(5, 'mask', 0.93),
  b6: TB(6), furious: wt(6, 'furious', 0.12), but6: wt(6, 'But', 0.27), nobody: wt(6, 'nobody', 0.34), gives: wt(6, 'gives', 0.53), just: wt(6, 'Just', 0.66), cut: wt(6, 'cut', 0.85), heals: wt(6, 'heals', 0.9), b7: TB(7) };

// ================= BEAT 0: "Try stopping a rock hard hockey puck with your bare face." (NO *MASK*)
// A1 (0 - 'with'): the hook. Frame 1: the puck is already flying in from camera-left at the bare-faced goalie; the trapper
// snaps it out of the air at HOOK_SAVE, a spray of ice, then a pad save on a second puck. The camera pushes in and orbits.
{ const t0 = 0;
  shot(t0, 'in', cf(t0, (t) => hookCamB(t), 'ms'), (u, t) => hookAct(t), S_('a_arena', { focusOn: PL, dofType: 'ms', crowd: HOOK_CROWD }));
  fx(RK.HOOK_SAVE + 0.01, 'impact', () => hw(PL, 'l').add(V(0, 0.05, 0.05)), 0.32); fx(1.29, 'impact', () => PL.root.localToWorld(V(-0.25, 0.3, 0.3)), 0.28); }
// A2 ('with' - beat 1): push into his face: eyes wide, sweat; pucks whizz past his head in the background.
{ const t0 = T.puck0 + 0.05, t1 = T.b1;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1, t), h = PL.head.getWorldPosition(V(0, 0, 0));
      return { tg: AW(-25.68, 0.18, 1.2 + 0.03 * k), w: lerp(1.5, 1.1, k), yaw: lerp(64, 70, k), elev: 2, fov: 40 }; }, 'cu'),
  (u, t) => { props0(); const st = RK.goalieStance(t, { k: 0.4, crouch: 0.18, k2cam: 0 });
    PL.place(cam, RK.onIce(AW(AM.crease.x, AM.crease.z)), RK.HOOK_RY, 'idle', [[0, 'focus'], [T.bare0 - 0.05, 'shock']], t, st); look(PL, 0.12 * Math.sin(t * 2.4), -0.04);
    RK.holdStick(STICK, hw(PL, 'r'), PL.root.localToWorld(V(0.05, 0, 0.62)).setY(ARENA.position.y + 0.004), V(-1, 0, 0).applyQuaternion(PL.root.quaternion));
    // pucks ringing off the boards / posts behind him: two streaks crossing the frame behind his head
    for (const [i, pk] of [PUCK, PUCK2].entries()) { const ts = t0 + 0.15 + i * 0.5, k = (t - ts) / 0.32; if (k < 0 || k > 1) continue;
      const a = AW(-26.9, -1.6 + 3.2 * i, 1.75 - 0.3 * i), b = AW(-26.9, 1.8 - 3.6 * i, 1.2 + 0.2 * i); pk.userData.fly(a.clone().lerp(b, k), b.clone().sub(a).multiplyScalar(1 / 0.32), t * 30); } },
  S_('a_arena', { focusOn: PL, dofType: 'cu', crowd: { cheer: 0.5, stand: 0.3 } })); }

// ================= BEAT 1: "In the nineteen fifties, that's exactly what every goalie in the league does. A mask, people say, means you're scared." (1950s)
// A3 (beat 1 - "that's"): the arena in a game: the camera dollies along the boards as skaters race past it toward a bare-
// faced goalie (NY) crouched in the far net; the crowd on its feet.
{ const t0 = T.b1, t1 = T.thats, gx = 26.6, G0 = GOALIES[0];
  shot(t0, 'in', cf(t0, (t) => { const p = glide(AW(9, 1.6), AW(22, -0.6), t0 - 0.4, t1 + 0.5, t); return { tg: p.add(V(0.5, 1.0, 0)), w: 2.7, yaw: 200, elev: 6, fov: 40 }; }, 'ws'),
  (u, t) => { props0();
    const g = RK.goalieStance(t, { k: 0.5, k2cam: 0.6 }); G0.place(cam, RK.onIce(AW(25.75, 0)), -Math.PI / 2, 'idle', 'focus', t, g);
    RK.holdStick(GSTICKS[0], hw(G0, 'r'), G0.root.localToWorld(V(0.05, 0, 0.62)).setY(ARENA.position.y + 0.004), V(-1, 0, 0).applyQuaternion(G0.root.quaternion));
    const lanes = [[MATES[0], AW(9, 1.6), AW(22, -0.6), 0], [SH, AW(7.5, -2.2), AW(20, -2.0), 1.3], [MATES[1], AW(6, 3.8), AW(19.5, 2.4), 2.1]];
    lanes.forEach(([c, a, b, ph], i) => { const p = glide(a, b, t0 - 0.4, t1 + 0.5, t); skater(c, p, yawOf(a, b), t, 9, i === 1 ? 'angry' : 'focus', { stickP: STICKS[i], ph, k2cam: 0.35 }); });
    const pp = glide(AW(9.6, 1.2), AW(22.5, -0.8), t0 - 0.4, t1 + 0.5, t); PUCK.userData.fly(pp.setY(ARENA.position.y + 0.02), V(9, 0, -1), t * 9);
    SPRAY.userData.set(t, [{ t0: t0 + 0.5, p: hw(MATES[1], 'r').setY(ARENA.position.y), d: V(-0.5, 0.3, 0.6), n: 30, s: 2.5 }], cam.position); },
  S_('a_arena', { xf: true, focusOn: MATES[0], dofType: 'ws', crowd: { cheer: 0.7, stand: 0.8 } })); }
// A3b ("that's" - 'A'): a dolly along a line of five bare-faced goalies in invented sweaters (NY, DET, BOS, CHI, TOR) at
// the boards, each in his crouch, bouncing and shuffling; the camera glides past at face height.
{ const t0 = T.thats - 0.05, t1 = T.a1 - 0.05, X0 = -6, DX = 2.1;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1, t) * 0.75 + (t - t0) / (t1 - t0) * 0.25; return { tg: AW(X0 - 0.4 + k * DX * 3.6, 9.8, 1.0), w: 3.4, yaw: 160, elev: 3, fov: 40 }; }, 'ms'),
  (u, t) => { props0();
    GOALIES.forEach((g, i) => { const st = RK.goalieStance(t, { k: 0.6, ph: i * 1.7, rate: 3 + i * 0.4, k2cam: 0.7 }); const p = AW(X0 + i * DX, 10.6);
      g.place(cam, RK.onIce(p), Math.PI + 0.2, 'idle', [[0, ['focus', 'sceptical', 'grin', 'focus', 'smug'][i]], [T.goalie1 + i * 0.1, ['grin', 'focus', 'smug', 'happy', 'grin'][i]]], t, st);
      g.body.position.y += 0.03 * Math.max(0, Math.sin(t * 7 + i)); g.root.updateMatrixWorld(true);
      RK.holdStick(GSTICKS[i], hw(g, 'r'), g.root.localToWorld(V(0.05, 0, 0.62)).setY(ARENA.position.y + 0.004), V(-1, 0, 0).applyQuaternion(g.root.quaternion)); }); },
  S_('a_arena', { focusOn: GOALIES[2], dofType: 'ms', crowd: { cheer: 0.4, stand: 0.3 } })); }
// A4 ('A' - beat 2): the dressing room: a pale mask hangs on its hook; three teammates on the bench point at it and laugh,
// rocking; one stands and flaps his arms like a chicken. A slow push toward the mask.
{ const t0 = T.a1 - 0.05, t1 = T.b2;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: RW(0.15, -1.75, 1.05), w: lerp(3.4, 2.8, k), yaw: lerp(-6, 4, k), elev: 5, fov: 40 }; }, 'ms'),
  (u, t) => { props0();
    MASKH.visible = true; MASKH.position.copy(wp(ROOM, RM.hook)).add(V(0, -0.02, 0.07)); MASKH.rotation.set(0.05, 0, 0); MASKH.scale.setScalar(0.4); MASKH.updateMatrixWorld(true);
    [[MATES[0], 0.95, 0], [MATES[2], 1.95, 1.3], [MATES[3], -1.5, 2.2]].forEach(([c, x, ph], i) => { const rk = Math.sin(t * 9 + ph), ptg = wp(ROOM, RM.hook);
      c.place(cam, RW(x, RM.bench[0].z - 0.05), 0, 'sit', [[0, 'grin'], [T.mask1 + i * 0.12, 'laugh']], t, { seat: 0.46, edge: 0.26, still: true, k2cam: 0.6, lean: 0.08 * rk, hr: [0.46, 1.34 + 0.05 * rk, 0.48], hl: [-0.3, 0.84 + 0.06 * rk, 0.3] });
      c.head.rotation.z = 0.08 * rk; look(c, Math.sign(-x) * 0.25, -0.05); });
    const fl = Math.sin(t * 17); MATES[1].place(cam, RW(-0.85, -1.2), RY(15), 'idle', [[0, 'grin'], [T.scared - 0.1, 'laugh']], t, { still: true, k2cam: 0.7, hl: [-0.36, 1.28 + 0.12 * fl, 0.05], hr: [0.36, 1.28 + 0.12 * fl, 0.05] });
    MATES[1].body.position.y += 0.04 * Math.abs(fl); MATES[1].head.rotation.z = 0.06 * fl; MATES[1].root.updateMatrixWorld(true); },
  S_('a_room', { xf: true, focusOn: MATES[1], dofType: 'ms' }));
  fx(T.scared + 0.05, 'sparkle', () => wp(ROOM, RM.hook).add(V(0.1, 0.1, 0.12)), 0.3); }

// ================= BEAT 2: "Jacques Plante plays goal for Montreal, the best team in hockey. He's been wearing a mask, but only in practice."
// A5 (beat 2 - 'Montreal'): Plante skates out of his crease carrying the puck on his stick (he roamed), the camera tracking
// alongside him; a NY forward chasing.
{ const t0 = T.b2, t1 = T.montreal, a = AW(-25.2, -0.6), b = AW(-17.0, -4.6);
  const pos = (t) => glide(a, b, t0 - 0.2, t1 + 0.6, t);
  shot(t0, 'in', cf(t0, (t) => { const p = pos(t); return { tg: p.clone().add(V(0.4, 1.0, 0.2)), w: 2.5, yaw: 158, elev: 4, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); const p = pos(t), yw = yawOf(a, b);
    skater(PL, p, yw, t, 5.5, [[0, 'focus'], [t0 + 0.6, 'grin']], { stickP: STICK, k2cam: 0.55 });
    PUCK.userData.fly(PL.root.localToWorld(V(0.38, 0, 0.75)).setY(ARENA.position.y + 0.02), b.clone().sub(a).normalize().multiplyScalar(5), t * 6);
    const sp = glide(AW(-14.5, -7.5), AW(-19.5, -5.5), t0 - 0.2, t1 + 0.6, t); skater(SH2, sp, yawOf(AW(-14.5, -7.5), AW(-19.5, -5.5)), t, 4, 'angry', { stickP: STICKS[0], k2cam: 0.5, ph: 1 });
    SPRAY.userData.set(t, [{ t0: t0 + 0.05, p: a.clone().setY(ARENA.position.y), d: V(-0.6, 0.3, 0.6), n: 40, s: 2.6 }], cam.position); },
  S_('a_arena', { xf: true, focusOn: PL, dofType: 'ms', crowd: { cheer: 0.55, stand: 0.4 } })); }
// A5b ('Montreal' - "He's"): the crowd on its feet; red teammates skate past the lens cheering, sticks up, and one hoists a
// gleaming trophy over his head on "best"; Plante glides through behind, grinning.
{ const t0 = T.montreal - 0.04, t1 = T.hes - 0.05;
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: AW(-7.0 + 2.6 * k, 3.4, 1.35), w: 3.1, yaw: 195 - 8 * k, elev: 3, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); const hoist = ease(T.best - 0.35, T.best + 0.05, t);
    const lanes = [[MATES[0], AW(-10, 3.3), AW(-2.5, 3.6), 0, 'laugh'], [MATES[2], AW(-11.2, 4.6), AW(-4.2, 5.0), 1.2, 'happy'], [PL, AW(-12, 2.1), AW(-5, 2.2), 2.2, 'grin']];
    lanes.forEach(([c, a, b, ph, ex], i) => { const p = glide(a, b, t0 - 0.2, t1 + 0.4, t);
      const cheer = i === 2 ? {} : { hl: [-0.42, 1.7 + 0.08 * Math.sin(t * 8 + ph), 0.15], hr: [0.42, 1.74 - 0.08 * Math.sin(t * 8 + ph), 0.15] };
      if (i === 0) Object.assign(cheer, { hl: [-0.24, lerp(1.2, 1.95, hoist), 0.2], hr: [0.24, lerp(1.2, 1.95, hoist), 0.2] });
      skater(c, p, yawOf(a, b), t, 4.5, ex, { ph, k2cam: 0.6, extra: cheer, stickP: i === 2 ? STICK : null }); });
    const h = hw(MATES[0], 'l').lerp(hw(MATES[0], 'r'), 0.5); TROPHY.visible = true; TROPHY.position.copy(h).add(V(0, lerp(-0.2, 0.02, hoist), 0.05)); TROPHY.rotation.set(0, t * 0.8, 0); TROPHY.scale.setScalar(1.05); TROPHY.updateMatrixWorld(true);
    // two sticks held up by the second skater
    const s2 = STICKS[1]; RK.holdStick(s2, hw(MATES[2], 'r').add(V(0, 0.2, 0)), hw(MATES[2], 'r').add(V(0.1, -0.95, 0.1)), V(1, 0, 0)); },
  S_('a_arena', { focusOn: MATES[0], dofType: 'ms', crowd: { cheer: 0.95, stand: 1 } }));
  fx(T.best + 0.08, 'sparkle', () => TROPHY.position.clone().add(V(0.1, 0.5, 0.1)), 0.45); fx(T.best + 0.3, 'sparkle', () => TROPHY.position.clone().add(V(-0.12, 0.3, 0.1)), 0.35); }
// A6 ("He's" - beat 3): the empty daylit practice rink: Plante in the pale mask in his crease; a teammate fires pucks at him
// from the slot; he kicks and gloves them away; the camera orbits round him.
{ const t0 = T.hes - 0.05, t1 = T.b3, C = PW(PM.crease.x, PM.crease.z);
  const shots = [t0 + 0.35, t0 + 1.05, t0 + 1.75], SRC = PW(-18.5, 1.2);
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: C.clone().add(V(0.3, 1.0, 0.1)), w: 2.5, yaw: 105 - 40 * k, elev: 5, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); PL.userData.mask(true);
    let last = -9, li = -1; shots.forEach((s, i) => { if (t > s - 0.25) { last = s; li = i; } });
    const sv = t - last, glove = li === 1 && sv > -0.2 && sv < 0.6, kickL = li === 0 && sv > -0.1 && sv < 0.5, kickR = li === 2 && sv > -0.1 && sv < 0.5;
    const st = RK.goalieStance(t, { k: 0.4, k2cam: 0.5 }), kk = Math.sin(Math.PI * clamp((sv + 0.1) / 0.6));
    if (glove) st.hl = [-0.46, 0.98 + 0.55 * kk, 0.32 + 0.15 * kk]; if (kickL) st.fl = [-0.16 - 0.3 * kk, 0.05 + 0.05 * kk, 0.04 + 0.1 * kk]; if (kickR) st.fr = [0.16 + 0.3 * kk, 0.05 + 0.05 * kk, 0.04 + 0.1 * kk];
    PL.place(cam, RK.onIce(C), Math.PI / 2, 'idle', [[0, 'focus'], [shots[1], 'grin'], [shots[2] + 0.4, 'focus']], t, st);
    RK.holdStick(STICK, hw(PL, 'r'), PL.root.localToWorld(V(0.05, 0, 0.62)).setY(PRAC.position.y + 0.004), V(-1, 0, 0).applyQuaternion(PL.root.quaternion));
    skater(MATES[3], SRC, -Math.PI / 2, t, 0, 'grin', { stickP: STICKS[2], G: PRAC, k2cam: 0.4, extra: { hr: [0.3, 0.8 + 0.3 * Math.max(0, Math.sin((t - t0) * 9)), 0.4] } });
    shots.forEach((s, i) => { const pk = PUCKS[i], tgt = i === 1 ? hw(PL, 'l') : PL.root.localToWorld(V(i === 0 ? -0.3 : 0.3, 0.25, 0.25)), a = SRC.clone().add(V(0.6, 0.03, 0.3)), du = 0.4;
      if (t < s - du) return; if (t < s) { const k = 1 - (s - t) / du; pk.userData.fly(a.clone().lerp(tgt, k), tgt.clone().sub(a).multiplyScalar(1 / du), t * 20); return; }
      if (i === 1 && t < s + 1.0) { pk.userData.fly(hw(PL, 'l'), null); return; }
      const k = t - s, rv = V(-4 + 2 * i, 0, i === 0 ? 6 : -6); const p = tgt.clone().addScaledVector(rv, (1 - Math.exp(-k * 2.5)) / 2.5); p.y = Math.max(PRAC.position.y + 0.03, tgt.y + 2 * k - 6 * k * k); pk.userData.fly(p, rv.clone().multiplyScalar(Math.exp(-k * 2.5)), t * 20); });
    SPRAY.userData.set(t, shots.map((s, i) => ({ t0: s, p: C.clone().add(V(0.3, 0, i === 0 ? 0.4 : -0.4)), d: V(0.8, 0.3, i === 0 ? 0.6 : -0.6), n: 40, s: 2.8 })), cam.position); },
  S_('a_practice', { xf: true, focusOn: PL, dofType: 'ms' }));
  fx(T.hes + 1.0, 'impact', () => hw(PL, 'l').add(V(0, 0.04, 0.06)), 0.28); }

// ================= BEAT 3: "November nineteen fifty nine, New York. Three minutes in, a slap shot smashes straight into his face." (1959)
// A7 (beat 3 - 'Three'): New York: a crane down from the hanging four-sided clock (1ST PERIOD, the clock ticking 2:57 ->
// 3:00, MONTREAL 0 NEW YORK 0) to the ice, where the NY shooter skates in along the boards.
const SHOOTER_PATH = [AW(-9, 7.8), AW(-15.8, 4.6)];
{ const t0 = T.b3, t1 = T.three - 0.05;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0 - 0.2, t1 + 0.1, t); return { tg: AW(lerp(0, -9, k), lerp(10.4, 1.6, k), lerp(0, 6.0, k)), w: lerp(5.0, 9.0, k), yaw: lerp(150, 168, k), elev: lerp(-8, 9, k), fov: 40 }; }, 'ws'),
  (u, t) => { props0(); ARENA.userData.names('MONTREAL', 'NEW YORK'); const sec = 177 + Math.floor(clamp((t - t0) / (t1 - t0)) * 3.99); ARENA.userData.clock(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`);
    const k = (t - t0) / (T.smashes - t0), p = SHOOTER_PATH[0].clone().lerp(SHOOTER_PATH[1], clamp(k)); skater(SH, p, yawOf(...SHOOTER_PATH), t, 6, 'focus', { stickP: STICKS[0] });
    PUCK.userData.fly(SH.root.localToWorld(V(0.4, 0, 0.8)).setY(ARENA.position.y + 0.02), V(-6, 0, -3), t * 7);
    skater(MATES[1], glide(AW(-4, 3), AW(-12, 2.0), t0, T.smashes, t), yawOf(AW(-4, 3), AW(-12, 2)), t, 6, 'focus', { stickP: STICKS[1], ph: 1.5 });
    PL.place(cam, RK.onIce(AW(AM.crease.x, AM.crease.z)), RK.HOOK_RY, 'idle', 'focus', t, RK.goalieStance(t, { k2cam: 0.6 })); },
  S_('a_arena', { xf: true, dofType: 'ws', crowd: { cheer: 0.45, stand: 0.2 } })); }
// A7b ('Three' - 'smashes'): the camera tracks alongside the NY shooter as he cuts in, lifts his stick high on "slap" and
// swings through on "shot": the puck streaks off toward the net.
{ const t0 = T.three - 0.05, t1 = T.smashes - 0.04, sw = T.shot3 - 0.02;
  const pos = (t) => SHOOTER_PATH[0].clone().lerp(SHOOTER_PATH[1], clamp((t - T.b3) / (T.smashes - T.b3)));
  shot(t0, 'in', cf(t0, (t) => { const p = pos(t); return { tg: p.clone().add(V(0.2, 1.05, 0)), w: 2.4, yaw: 150 + 12 * (t - t0), elev: 3, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); ARENA.userData.clock('3:00');
    const wind = ease(T.slap - 0.25, T.slap + 0.12, t) * (1 - ease(sw - 0.06, sw + 0.05, t)), thru = ease(sw - 0.06, sw + 0.08, t);
    const p = pos(t); SH.place(cam, RK.onIce(p), yawOf(...SHOOTER_PATH), 'idle', [[0, 'focus'], [T.slap, 'angry']], t, { ...RK.skatePose(t, 4, { stick: true }), k2cam: 0.6,
      hr: [lerp(0.24, 0.52, wind) - 0.3 * thru, lerp(0.86, 1.85, wind) - 0.6 * thru, lerp(0.4, 0.1, wind) + 0.35 * thru], hl: [lerp(0.02, 0.32, wind) - 0.2 * thru, lerp(1.08, 1.6, wind) - 0.3 * thru, 0.35] });
    SH.body.rotation.y = 0.5 * wind - 0.4 * thru; SH.root.updateMatrixWorld(true);
    const blade = SH.root.localToWorld(V(lerp(0.32, 0.9, wind) - 0.9 * thru, lerp(0, 1.2, wind) * (1 - thru), lerp(0.62, 0.1, wind) + 0.5 * thru)); blade.y = Math.max(ARENA.position.y + 0.004, blade.y);
    RK.holdStick(STICKS[0], hw(SH, 'r'), blade, V(1, 0, 0.3).applyQuaternion(SH.root.quaternion));
    const pk0 = SH.root.localToWorld(V(0.3, 0, 0.75)).setY(ARENA.position.y + 0.02);
    if (t < sw) PUCK.userData.fly(pk0, V(-5, 0, -2), t * 6); else { const k = t - sw, d = AW(-25.4, 0.2, 1.5).sub(pk0).normalize(); PUCK.userData.fly(pk0.clone().addScaledVector(d, 26 * k).add(V(0, 1.2 * k, 0)), d.multiplyScalar(26), t * 30); } },
  S_('a_arena', { focusOn: SH, dofType: 'ms', crowd: { cheer: 0.5, stand: 0.5 } }));
  fx(T.shot3 + 0.02, 'impact', () => SH.root.localToWorld(V(0.3, 0.1, 0.75)), 0.3); }
// A8 ('smashes' - beat 4): Plante in his crease: his head snaps back (the puck already ricocheting up and away, an impact
// star by his cheek, no blood), his stick flies, he staggers and drops to his knees. The camera eases back.
{ const t0 = T.smashes - 0.04, t1 = T.face3 - 0.05, C = AW(AM.crease.x, AM.crease.z);
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: C.clone().add(V(0.25, lerp(1.25, 0.95, k), 0.15)), w: lerp(2.2, 2.9, k), yaw: lerp(70, 60, k), elev: 4, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); ARENA.userData.clock('3:00'); const a = t - t0, snap = ease(0, 0.1, a) * (1 - ease(0.35, 0.8, a)), drop = ease(0.45, 0.85, a);
    if (drop < 0.5) { PL.place(cam, RK.onIce(C), RK.HOOK_RY, 'idle', [[0, 'pain']], t, { ...RK.goalieStance(t, { k: 0, crouch: lerp(0.12, 0.25, drop * 2), k2cam: 0.3 }), lean: -0.3 * snap + 0.2 * drop, hl: [-0.5, 1.2 + 0.4 * snap, 0.2], hr: [0.45, 1.1 + 0.3 * snap, 0.2] });
      PL.head.rotation.x = -0.35 * snap; PL.head.rotation.z = 0.2 * snap; PL.root.updateMatrixWorld(true); }
    else { PL.place(cam, RK.onIce(C), RK.HOOK_RY, 'kneel', 'pain', t, { still: true, fr: [0.11, 0.41, -1.0], k2cam: 0.3, hl: [-0.08, 1.5 - 0.36, 0.34], hr: [0.3, 0.9 - 0.36, 0.2] }); PL.head.rotation.x = 0.15; PL.root.updateMatrixWorld(true); }
    // the puck glances off and loops up and away over the net
    const k = a, hit = PL.head.getWorldPosition(V(0, 0, 0)).add(V(0.15, 0, 0.1)); PUCK.userData.fly(hit.clone().add(V(-1.6 * k, 3.2 * k - 5 * k * k, 1.8 * k)), V(-1.6, 3.2 - 10 * k, 1.8), t * 30);
    if (a > 0.95) PUCK.visible = false;
    // the stick spins away across the ice
    const sk = clamp(a / 0.9), sp = C.clone().add(V(0.9 + 1.2 * sk, 0, -0.6 - 0.9 * sk).applyQuaternion(ARENA.quaternion)); STICK.visible = true; STICK.position.copy(sp.setY(ARENA.position.y + 0.02)); STICK.rotation.set(-Math.PI / 2, 0, sk * 3.5); STICK.updateMatrixWorld(true);
    SPRAY.userData.set(t, [{ t0: t0 + 0.5, p: C.clone().setY(ARENA.position.y), d: V(0.8, 0.3, 0.4), n: 60, s: 2.6 }], cam.position); },
  S_('a_arena', { focusOn: PL, dofType: 'ms', crowd: { hush: 0.6, stand: 0.8, cheer: 0 } }));
  fx(T.smashes + 0.02, 'impact', () => PL.head.getWorldPosition(V(0, 0, 0)).add(V(0.2, 0.05, 0.15)), 0.5); }

// ================= BEAT 4: "His nose breaks, and he's rushed off to get stitched up."
// A9 (beat 4 - 'rushed'): Plante on his knees on the ice, glove over his face; the referee skates in blowing his whistle,
// a teammate kneels by him; the crowd stands, hands to mouths.
{ const t0 = T.face3 - 0.05, t1 = T.rushed - 0.05, C = AW(AM.crease.x + 0.4, AM.crease.z + 0.2);
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: C.clone().add(V(0.8, 0.75, 0.2)), w: lerp(3.2, 2.9, k), yaw: lerp(70, 82, k), elev: 6, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); const rk = Math.sin(t * 5) * 0.06;
    PL.place(cam, RK.onIce(C), RK.HOOK_RY, 'kneel', 'pain', t, { still: true, fr: [0.11, 0.41, -1.0], k2cam: 0.5, lean: 0.12 + rk, hl: [-0.08, 1.5 - 0.36, 0.34], hr: [0.3, 0.9 - 0.36, 0.2] }); PL.head.rotation.x = 0.12;
    const ra = AW(-17.5, -3.5), rb = AW(-23.2, -0.9), rp = glide(ra, rb, t0 - 0.4, t1, t); skater(REF, rp, yawOf(ra, rb), t, 5, 'worried', { k2cam: 0.55, extra: { hr: [0.12, 1.5, 0.34], hl: [-0.5, 1.75 + 0.06 * Math.sin(t * 12), 0.2] } });
    MATES[0].place(cam, RK.onIce(C.clone().add(V(0.9, 0, -0.7))), -Math.PI / 2 - 0.5, 'kneel', 'worried', t, { still: true, fr: [0.11, 0.41, -1.0], k2cam: 0.6, hl: [-0.3, 0.7, 0.4], hr: [0.2, 0.7, 0.45] });
    skater(SH, glide(AW(-19, 3.5), AW(-21.5, 2.4), t0 - 0.2, t1, t), yawOf(AW(-19, 3.5), AW(-21.5, 2.4)), t, 3, 'shock', { k2cam: 0.6 }); },
  S_('a_arena', { focusOn: PL, dofType: 'ms', crowd: { hush: 0.75, stand: 1, cheer: 0 } }));
  fx(T.breaks + 0.05, 'impact', () => PL.head.getWorldPosition(V(0, 0, 0)).add(V(0.15, 0.0, 0.2)), 0.3); }
// A10 ('rushed' - beat 5): the corridor under the stands: the trainer in white walks Plante (arm over his shoulder, glove
// at his nose) toward the lens, the camera backing up ahead of them; a needle-and-thread icon pops and a plaster appears
// across his nose on "stitched".
{ const t0 = T.rushed - 0.05, t1 = T.b5, a = RW(RM.corridor0.x + 0.5, RM.corridor0.z - 0.28), b = RW(RM.corridor1.x + 3.0, RM.corridor1.z - 0.28);
  const pos = (t) => glide(a, b, t0 - 0.3, t1 + 0.4, t);
  shot(t0, 'in', cf(t0, (t) => { const p = pos(t); return { tg: p.clone().add(V(-0.1, 1.05, 0.3)), w: 2.3, yaw: -97, elev: 3, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); const p = pos(t), k = clamp((t - (t0 - 0.3)) / (t1 + 0.7 - t0)), yw = yawOf(a, b), pl = ease(T.stitched + 0.1, T.stitched + 0.3, t);
    RK.wearPlaster(PL, PLASTER, pl > 0.5);
    PL.walkTo(cam, a, b, k, 0, 1, yw, 'idle', [[0, 'pain'], [T.stitched + 0.3, 'sad']], t, { step: 0.55, k2cam: 0.8, ...(pl < 0.5 ? { hl: [-0.08, 1.48, 0.34] } : {}), hr: [0.42, 1.55, 0.1] });
    TR.walkTo(cam, a.clone().add(V(0, 0, 0.72)), b.clone().add(V(0, 0, 0.72)), k, 0, 1, yw, 'idle', [[0, 'worried'], [T.stitched + 0.3, 'kind']], t, { step: 0.55, k2cam: 0.8, hl: [-0.42, 1.25, 0.05], ph: 1.2 });
    const np = pop(T.stitched - 0.05, t); if (np > 0.01 && t < T.stitched + 0.6) { NEEDLE.visible = true; NEEDLE.position.copy(PL.head.getWorldPosition(V(0, 0, 0))).add(V(0, 0.45, -0.1)); NEEDLE.scale.setScalar(0.42 * np); NEEDLE.material.rotation = Math.sin(t * 14) * 0.25; } },
  S_('a_room', { xf: true, focusOn: PL, dofType: 'ms' }));
  fx(T.stitched + 0.2, 'sparkle', () => PL.head.getWorldPosition(V(0, 0, 0)).add(V(0.08, -0.02, 0.2)), 0.3); }

// ================= BEAT 5: "There's no backup goalie. So Plante tells his coach, Toe Blake, he'll go back out, but only in his mask." (*NO BACKUP*)
// A11 (beat 5 - 'So'): the Montreal bench from the ice: the camera trucks along the seated skaters (sticks up, looking
// worried) to an empty stretch of bench with nobody in goalie pads; a big "?" pops over it on "backup".
{ const t0 = T.b5, t1 = T.plante5 - 0.05, B = AM.bench;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0 - 0.1, T.backup + 0.2, t) * 0.85 + 0.15 * (t - t0) / (t1 - t0); return { tg: AW(lerp(-9.0, -5.2, k), B[0].z, 0.95), w: 2.7, yaw: 176, elev: 10, fov: 40 }; }, 'ms'),
  (u, t) => { props0();
    [[MATES[0], 0], [MATES[1], 1], [MATES[2], 2], [MATES[3], 3]].forEach(([c, i]) => { const s = wp(ARENA, B[i]);
      c.place(cam, s.clone().setY(ARENA.position.y + AM.benchFloor).add(V(0, 0, 0.05)), Math.PI, 'sit', [[0, 'worried'], [T.backup + i * 0.1, ['sad', 'worried', 'shock', 'sad'][i]]], t, { seat: B[0].y - AM.benchFloor + 0.0, edge: 0.26, still: true, k2cam: 0.7, hl: [-0.2, 0.9, 0.34], hr: [0.2, 0.92, 0.34] });
      look(c, 0.3 * Math.sin(t * 1.5 + i * 2), -0.05);
      const st = STICKS[i]; RK.holdStick(st, hw(c, 'r').add(V(0, 0.15, 0)), hw(c, 'r').add(V(0.08, -0.9, -0.15)), V(1, 0, 0)); });
    const qp = pop(T.backup + 0.05, t); if (qp > 0.01) { QM.visible = true; QM.position.copy(wp(ARENA, B[4])).add(V(0, 0.95 + 0.04 * Math.sin(t * 5), 0)); const s0 = QM.userData.base; QM.scale.set(s0.x * qp, s0.y * qp, 1); } },
  S_('a_arena', { xf: true, focusOn: MATES[1], dofType: 'ms', crowd: { hush: 0.4, stand: 0.6, cheer: 0 } })); }
// A12 ('So' - "he'll"): the dressing room: Plante, plaster on his nose, strides in to Blake (fedora, overcoat) and talks,
// pointing back toward the ice; Blake listens, arms folded.
{ const t0 = T.plante5 - 0.05, t1 = T.hell - 0.05, PA = RW(RM.plante.x - 0.9, RM.plante.z + 0.4), PB = RW(RM.plante.x, RM.plante.z);
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.4, t); return { tg: RW(lerp(-0.4, 0.05, k), 0.75, 1.25), w: lerp(2.9, 2.5, k), yaw: lerp(-8, 4, k), elev: 3, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); RK.wearPlaster(PL, PLASTER, true); const k = clamp((t - t0) / 0.7);
    if (k < 1) PL.walkTo(cam, PA, PB, k, 0, 1, RY(40), 'idle', 'focus', t, { step: 0.5, k2cam: 0.7 });
    else PL.place(cam, PB, RY(40), 'idle', [[0, 'focus'], [T.coach, 'sceptical'], [T.toe + 0.1, 'focus']], t, { k2cam: 0.7, talk: 0.5 * Math.max(0, Math.sin(t * 13)), hr: [0.46, 1.34 + 0.03 * Math.sin(t * 6), 0.48] });
    look(PL, 0.3, 0);
    BL.place(cam, RW(RM.blake.x, RM.blake.z), RY(-35), 'idle', [[0, 'sceptical'], [T.toe, 'bored']], t, { k2cam: 0.7, hl: [0.12, 1.12, 0.36], hr: [-0.05, 1.08, 0.38] }); look(BL, -0.3, 0);
    MASKH.visible = true; MASKH.position.copy(wp(ROOM, RM.hook)).add(V(0, -0.02, 0.07)); MASKH.rotation.set(0.05, 0, 0); MASKH.scale.setScalar(0.4); MASKH.updateMatrixWorld(true); },
  S_('a_room', { xf: true, focusOn: PL, dofType: 'ms' })); }
// A12b ("he'll" - beat 6): Plante lifts the pale mask off its hook and holds it up beside his face to Blake (big,
// readable), a push in on "mask"; Blake's eyebrows go up.
{ const t0 = T.hell - 0.05, t1 = T.b6, PB = RW(RM.plante.x, RM.plante.z);
  shot(t0, 'in', cf(t0, (t) => { const k = ease(T.only5 - 0.2, T.mask5 + 0.1, t); return { tg: RW(lerp(-0.25, -0.45, k), RM.plante.z + 0.15, lerp(1.35, 1.5, k)), w: lerp(2.5, 1.7, k), yaw: lerp(12, 18, k), elev: 3, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); RK.wearPlaster(PL, PLASTER, true); const lift = ease(t0 + 0.1, t0 + 0.65, t), up = ease(T.only5 - 0.3, T.only5 + 0.1, t);
    const hk = wp(ROOM, RM.hook).add(V(0, -0.02, 0.07));
    PL.place(cam, PB, RY(30), 'idle', [[0, 'focus'], [T.only5, 'grin']], t, { still: true, k2cam: 0.75, hr: [lerp(0.3, 0.5, up), lerp(1.3, 1.82, up), lerp(0.25, 0.42, up)] });
    const hand = hw(PL, 'r'), mp = lift < 1 ? hk.clone().lerp(hand.clone().add(V(0, 0.1, 0.05)), lift) : hand.clone().add(V(0, 0.1, 0.05));
    look(PL, 0.25, 0);
    MASKH.visible = true; MASKH.position.copy(mp); MASKH.rotation.set(0.05, -0.3 * up, 0.1 * up); MASKH.scale.setScalar(lerp(0.3, 0.42, up)); MASKH.updateMatrixWorld(true);
    BL.place(cam, RW(RM.blake.x, RM.blake.z), RY(-35), 'idle', [[0, 'sceptical'], [T.mask5 - 0.1, 'surprised']], t, { k2cam: 0.7, hl: [0.12, 1.12, 0.36], hr: [-0.05, 1.08, 0.38] }); look(BL, -0.3, 0); },
  S_('a_room', { focusOn: PL, dofType: 'ms' }));
  fx(T.mask5 + 0.02, 'sparkle', () => MASKH.position.clone().add(V(0.08, 0.1, 0.1)), 0.35); }

// ================= BEAT 6: "Blake is furious. But with nobody else, he gives in. Just until the cut heals."
// A13 (beat 6 - 'But'): Blake furious: red-faced, steam puffing, arms waving, stamping; push in.
{ const t0 = T.b6, t1 = T.but6 - 0.05, BP = RW(RM.blake.x, RM.blake.z);
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: BP.clone().add(V(-0.1, 1.35, 0.15)), w: lerp(2.2, 1.7, k), yaw: lerp(-22, -14, k), elev: 3, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); RK.wearPlaster(PL, PLASTER, true); const a = Math.sin(t * 11);
    BL.place(cam, BP, RY(-30), 'idle', [[0, 'angry']], t, { still: true, k2cam: 0.75, hl: [-0.5, 1.6 + 0.2 * a, 0.25], hr: [0.5, 1.6 - 0.2 * a, 0.25], talk: 0.7 * Math.max(0, Math.sin(t * 15)) });
    BL.body.position.y += 0.03 * Math.abs(a); BL.body.rotation.z = 0.06 * a; BL.root.updateMatrixWorld(true); look(BL, -0.2 + 0.1 * a, 0);
    PL.place(cam, RW(RM.plante.x, RM.plante.z), RY(30), 'idle', 'worried', t, { still: true, k2cam: 0.6 });
    MASKH.visible = true; MASKH.position.copy(hw(PL, 'l')).add(V(0, 0.08, 0.06)); MASKH.rotation.set(0, 0.4, 0); MASKH.scale.setScalar(0.38); MASKH.updateMatrixWorld(true); },
  S_('a_room', { focusOn: BL, dofType: 'ms' })); }
// A13b ('But' - 'Just'): Blake glances round the empty room (nobody else: the bench empty, sweaters on their hooks), drops
// his shoulders with a sigh and waves a hand: fine.
{ const t0 = T.but6 - 0.05, t1 = T.just - 0.05, BP = RW(RM.blake.x, RM.blake.z);
  shot(t0, 'in', cf(t0, (t) => { const k = (t - t0) / (t1 - t0); return { tg: RW(lerp(0.4, 0.0, k), 0.55, 1.2), w: 2.8, yaw: lerp(-8, 6, k), elev: 4, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); RK.wearPlaster(PL, PLASTER, true); const lookR = ease(T.nobody - 0.2, T.nobody + 0.1, t) * (1 - ease(T.nobody + 0.35, T.nobody + 0.6, t)), sigh = ease(T.gives - 0.25, T.gives + 0.1, t), wave = Math.sin(Math.PI * clamp((t - T.gives) / 0.5));
    BL.place(cam, BP, RY(-25), 'idle', [[0, 'angry'], [T.nobody + 0.05, 'worried'], [T.gives, 'sad'], [T.gives + 0.45, 'bored']], t, { still: true, k2cam: 0.75, lean: 0.1 * sigh,
      hl: sigh > 0 ? [-0.25, 0.98, 0.05] : [-0.28, 1.05, 0.2], hr: wave > 0.01 ? [0.4, 1.25 + 0.25 * wave, 0.4] : [0.28, 1.0, 0.2] });
    look(BL, lerp(-0.2, 0.5, lookR), 0.08 * sigh); BL.head.position.y -= 0.03 * sigh;
    PL.place(cam, RW(RM.plante.x, RM.plante.z), RY(30), 'idle', [[0, 'worried'], [T.gives + 0.2, 'happy']], t, { still: true, k2cam: 0.6, hl: [-0.12, 1.12, 0.36], hr: [0.12, 1.12, 0.36] });
    MASKH.visible = true; MASKH.position.copy(hw(PL, 'l').lerp(hw(PL, 'r'), 0.5)).add(V(0, 0.06, 0.08)); MASKH.rotation.set(-0.2, 0, 0); MASKH.scale.setScalar(0.36); MASKH.updateMatrixWorld(true); },
  S_('a_room', { focusOn: BL, dofType: 'ms' }));
  fx(T.gives + 0.05, 'steam', () => BL.head.getWorldPosition(V(0, 0, 0)).add(V(0.25, -0.1, 0.2)), 0.25); }
// A14 ('Just' - beat 7): Blake holds up one finger ("just until") then points at the plaster on Plante's nose; on "heals"
// Plante grins and pulls the pale mask on.
{ const t0 = T.just - 0.05, t1 = T.b7, BP = RW(RM.blake.x - 0.15, RM.blake.z), PP = RW(RM.plante.x + 0.1, RM.plante.z);
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: RW(lerp(0.15, -0.2, k), 0.7, 1.35), w: lerp(2.6, 2.2, k), yaw: lerp(4, -4, k), elev: 3, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); const on = ease(T.heals - 0.15, T.heals + 0.2, t), pt = ease(T.cut - 0.25, T.cut, t);
    RK.wearPlaster(PL, PLASTER, true);
    BL.place(cam, BP, RY(-40), 'idle', [[0, 'sceptical'], [T.cut, 'smug']], t, { still: true, k2cam: 0.7, hr: pt > 0 ? [lerp(0.3, 0.46, pt), lerp(1.7, 1.42, pt), lerp(0.25, 0.48, pt)] : [0.3, 1.7 + 0.03 * Math.sin(t * 9), 0.25], hl: [-0.25, 0.98, 0.02] }); look(BL, -0.35, 0);
    const mh = [lerp(0.12, 0.08, on), lerp(1.12, 1.62, on), lerp(0.36, 0.42, on)];
    PL.place(cam, PP, RY(35), 'idle', [[0, 'focus'], [T.cut, 'grin'], [T.heals, 'happy']], t, { still: true, k2cam: 0.7, hl: [-mh[0], mh[1], mh[2]], hr: mh }); look(PL, 0.3, 0);
    if (on < 0.95) { MASKH.visible = true; MASKH.position.copy(hw(PL, 'l').lerp(hw(PL, 'r'), 0.5)).add(V(0, 0.06, 0.08)); MASKH.rotation.set(lerp(-0.2, 0, on), 0, 0); MASKH.scale.setScalar(0.36); MASKH.updateMatrixWorld(true); }
    else PL.userData.mask(true); },
  S_('a_room', { focusOn: PL, dofType: 'ms' })); }

X.P045.helpers = { props0, skater, glide, look, cf, P, E, pop, wt };
A.creditLines().forEach(l => console.error('credit', l));
}
