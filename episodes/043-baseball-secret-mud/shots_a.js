// Ep 043 shots, beats 0-6 (0 to TB(7)): the hook (an umpire rubs dark mud into a gleaming new ball; YOU, Lena Blackburne,
// at the creek with a jar, finger to lips), 1920 (the packed ballpark; a dark scuffed pitch hits the batter's cap; a
// hushed crowd, players and a doctor with a stretcher), new balls (the umpire tosses in a gleaming ball; it squirts out
// of the pitcher's hand), the mess (tobacco spit, shoe polish, field dirt in the umpires' room; a row of stained balls),
// 1938 (YOU the coach by the dugout; an umpire moans, holding up a slippery ball), the creek (young YOU wading by the
// farmhouse; the glossy chocolate-pudding mud) and the test (YOU scoops a jar, rubs a ball dull, holds it up: perfect).
// Owner: agent A. build(X) pushes this part's shots with X.shot() in time order. Every event is keyed to words (WT / TB)
// and every animated value is a pure function of t.
// Sets and props: prototypes/ricks-look/ballpark1938.js (BP). Registered for shots_b.js on X.P043 (before any shot code):
//   X.P043 = { BP, YOU (coach; YOU.userData.look('uniform' | 'shirt')), YOUNG, UMP (hook), UMP2 (1920), UMP3 (1938), PIT,
//     BAT, CAT, DOC, PL1, PL2, cast (all), sets { park, room, creek }, names { park: 'a_park', room: 'a_room', creek: 'a_creek' },
//     props { BALL, BALLW, ROW [5], JAR, POUCH, GLOB, BATP, STRETCH, DBAG },
//     helpers { P(set, x, y, z) set-local -> world, props0() (call first in every act), handTo(c, side, world), look(c, yaw, pitch), E(expr) } }
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, hold, fx, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P043 = X.P043 || {};

// ---------------- sets ----------------
const add = (name, f) => X.SETS[name] || X.addSet(name, f());
const PARK = add('a_park', () => BP.ballpark(THREE, {})); PARK.userData.cam = cam;
const ROOM = add('a_room', () => BP.umpRoom(THREE, {})); ROOM.userData.cam = cam;
const CREEK = add('a_creek', () => BP.creek(THREE, {})); CREEK.userData.cam = cam;
const P = (g, x, y, z) => wp(g, V(x, y, z));
Object.assign(X.P043, { BP, sets: { park: PARK, room: ROOM, creek: CREEK }, names: { park: 'a_park', room: 'a_room', creek: 'a_creek' } });

// ---------------- cast ----------------
const mk = (spec) => X.addCast(makeSticky(THREE, spec));
const YOU = mk(BP.coachSpec()); BP.uniform(THREE, YOU); BP.dressCoach(THREE, YOU);
const YOUNG = mk(BP.youngSpec());
const UMP = mk(BP.umpSpec(0)), UMP2 = mk(BP.umpSpec(1)), UMP3 = mk(BP.umpSpec(2));
const PIT = mk(BP.playerSpec(1)); BP.uniform(THREE, PIT, { text: 'GREYS', color: '#c8202c' });
const BAT = mk(BP.playerSpec(0)); BP.uniform(THREE, BAT);
const CAT = mk(BP.playerSpec(3)); BP.uniform(THREE, CAT, { text: 'GREYS', color: '#c8202c' });
const PL1 = mk(BP.playerSpec(2)); BP.uniform(THREE, PL1); const PL2 = mk(BP.playerSpec(4)); BP.uniform(THREE, PL2);
const DOC = mk(BP.docSpec());
{ const bag = BP.ballBag(THREE); bag.position.set(...BP.BAG_AT); UMP2.body.add(bag); const bag3 = BP.ballBag(THREE); bag3.position.set(...BP.BAG_AT); UMP3.body.add(bag3); }
for (const c of [YOU, PIT, BAT, CAT, PL1, PL2]) BP.capBill(THREE, c);
const ALL = [YOU, YOUNG, UMP, UMP2, UMP3, PIT, BAT, CAT, PL1, PL2, DOC];
Object.assign(X.P043, { YOU, YOUNG, UMP, UMP2, UMP3, PIT, BAT, CAT, DOC, PL1, PL2, cast: ALL });

// ---------------- props ----------------
const BALL = X.addProp(BP.baseball(THREE, {})), BALLW = X.addProp(BP.baseball(THREE, {}));
const ROW = [0, 1, 2, 3, 4].map(() => X.addProp(BP.baseball(THREE, { r: 0.066 })));
const JAR = X.addProp(BP.mudJar(THREE, {})), POUCH = X.addProp(BP.pouch(THREE)), GLOB = X.addProp(BP.mudGlob(THREE)), BATP = X.addProp(BP.bat(THREE));
const STRETCH = X.addProp(BP.stretcher(THREE)), DBAG = X.addProp(BP.docBag(THREE));
Object.assign(X.P043, { props: { BALL, BALLW, ROW, JAR, POUCH, GLOB, BATP, STRETCH, DBAG } });

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
const wk = (c, a, b, k, ry, pose, ex, t, o = {}) => X.walkTo(c, a, b, k, 0, 1, ry, pose, E(ex), t, o);
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const HAT0 = new Map(ALL.filter(c => c.hat).map(c => [c, { p: c.hat.position.clone(), r: c.hat.rotation.clone() }]));
const props0 = () => { for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null);
    const h = HAT0.get(c); if (h && c.hat) { c.hat.position.copy(h.p); c.hat.rotation.copy(h.r); c.hat.visible = true; } }
  YOU.userData.look('uniform'); JAR.userData.set({ lid: 1, fill: 1 }); BALL.userData.set({}); BALLW.userData.set({}); GLOB.scale.setScalar(1); };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
// hand target in c's body space for a world point (inverse of sticky's arm remap; call after one place() this frame)
const handTo = (c, side, w) => { c.root.updateMatrixWorld(true); const l = c.body.worldToLocal(w.clone()), sg = side === 'l' ? -1 : 1, BW = 0.184, armOut = BW - 0.135;
  const x = (l.x - sg * armOut) / 0.8, ly = l.y, y = ly < 0.92 ? ly - 0.02 : ly < 1.27 ? (ly - 0.29) / 0.7 : ly + 0.13; return [x, y, l.z / 0.55]; };
const hw = (c, s) => c.handWorld(s, V(0, 0, 0));
const putBall = (B, p, s = {}) => { B.visible = true; B.position.copy(p); B.userData.set(s); B.updateMatrixWorld(true); return B; };
const inHand = (c, s, d = V(0, 0, 0)) => hw(c, s).add(d);
Object.assign(X.P043, { helpers: { P, props0, handTo, look, E } });
const PM = PARK.userData.marks, RM = ROOM.userData.marks, CM = CREEK.userData.marks;
const par = (t, t0, dur, h) => { const k = clamp((t - t0) / dur); return { k, y: 4 * h * k * (1 - k) }; };   // parabola helper
const gY = (x, z) => wp(CREEK, V(x, CREEK.userData.groundY(x, z), z)).y;

// ---------------- key times ----------------
const T = { rubbed0: WT(0, 'rubbed'), mud0: WT(0, 'mud'), and0: WT(0, 'And'), only0: WT(0, 'only'), you0: WT(0, 'you'), from0: WT(0, 'from'),
  b1: TB(1), batter: WT(1, 'batter'), is1: WT(1, 'is'), hit: WT(1, 'hit'), head: WT(1, 'head'), ball1: WT(1, 'ball'), dies: WT(1, 'dies'),
  b2: TB(2), throwing: WT(2, 'throwing'), new1: WT(2, 'new'), shiny: WT(2, 'shiny'), slippery: WT(2, 'slippery'), cant: WT(2, "can't"), grip: WT(2, 'grip'),
  b3: TB(3), everything: WT(3, 'everything'), tobacco: WT(3, 'Tobacco'), spit: WT(3, 'spit'), shoe: WT(3, 'shoe'), polish: WT(3, 'polish'), dirt: WT(3, 'dirt'), field: WT(3, 'field'), balls3: WT(3, 'balls'), stained: WT(3, 'stained'), scratched: WT(3, 'scratched'),
  b4: TB(4), youre: WT(4, "you're"), coach: WT(4, 'coach'), lena: WT(4, 'Lena'), blackburne: WT(4, 'Blackburne'), an4: WT(4, 'An'), moans: WT(4, 'moans'), slippery4: WT(4, 'slippery'),
  b5: TB(5), creek: WT(5, 'creek'), new5: WT(5, 'New'), mud5: WT(5, 'mud'), chocolate: WT(5, 'chocolate'),
  b6: TB(6), scoop: WT(6, 'scoop'), jar: WT(6, 'jar'), rub: WT(6, 'rub'), gone: WT(6, 'gone'), leather: WT(6, 'leather'), perfect: WT(6, 'perfect'), b7: TB(7) };

// ================= BEAT 0: "Every ball in the major leagues gets rubbed in mud. And only you know where it comes from." (SECRET *MUD*)
// A1 (0 - 'And'): the umpires' room: an umpire holds a gleaming new ball up in both hands (sparkle); on "rubbed" he dips
// his fingers into the open jar of mud and rubs: the ball goes dull cream.
{ const t0 = 0, U = RM.ump, dip = (t) => Math.sin(Math.PI * clamp((t - (T.rubbed0 - 0.12)) / 0.42)), rub = (t) => ease(T.rubbed0 + 0.25, T.rubbed0 + 0.45, t);
  const JP = P(ROOM, 0.32, RM.table.y, -0.78);
  shot(t0, 'in', hold(t0, { tg: P(ROOM, 0.05, 1.56, U.z + 0.3), w: 1.3, yaw: 8, elev: 4, fov: 40 }, [{ T: T.rubbed0 - 0.03, f: 8, w: 1.1, tg: P(ROOM, 0.06, 1.5, U.z + 0.32) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); const d = dip(t), rb = rub(t), a = t * 13, ex = [[0, 'smug'], [T.rubbed0, 'focus'], [T.mud0 + 0.05, 'grin']];
    JAR.visible = true; JAR.position.copy(JP); JAR.rotation.set(0, -0.3, 0); JAR.userData.set({ lid: 0, fill: 0.85 }); JAR.updateMatrixWorld(true);
    pl(UMP, wp(ROOM, U), 0, 'idle', ex, t, { still: true, k2cam: 0.7 });
    const bp = UMP.root.localToWorld(V(-0.02, 1.3, 0.42)), jt = JAR.localToWorld(V(0, 0.2, 0));
    const hr = rb > 0 ? bp.clone().add(V(0.07 + 0.04 * Math.cos(a), 0.05 * Math.sin(a), 0.04)) : UMP.root.localToWorld(V(0.11, 1.12, 0.38)).lerp(jt, d);
    pl(UMP, wp(ROOM, U), 0, 'idle', ex, t, { still: true, k2cam: 0.7, hl: handTo(UMP, 'l', bp.clone().add(V(-0.07, -0.02, 0))), hr: handTo(UMP, 'r', hr) });
    look(UMP, 0.05, rb > 0 ? 0.15 : 0.05);
    putBall(BALL, bp, { mud: ease(T.rubbed0 + 0.3, T.and0, t), wet: Math.sin(Math.PI * clamp((t - T.rubbed0 - 0.25) / 0.7)) * 0.85, spin: t * 1.2 + rb * Math.sin(a) * 0.4, spinY: 0.4 }); },
  S_('a_room', { focusOn: UMP, dofType: 'ms' }));
  fx(0.35, 'sparkle', () => BALL.position.clone().add(V(0.03, 0.04, 0.05)), 0.32); }
// A2 ('And' - beat 1): the sunny creek: YOU (Lena Blackburne, coach's uniform and cap) on the mud bank with a jar of
// mud, leans to the lens, lifts the jar beside his face and cups a hand to whisper on "only you know", then a sly grin.
{ const t0 = T.and0 - 0.03, B = CM.bank, shh = (t) => ease(T.only0 - 0.15, T.only0 + 0.1, t) * (1 - ease(T.from0 - 0.05, T.from0 + 0.2, t));
  shot(t0, 'day', hold(t0, { tg: P(CREEK, B.x + 0.05, B.y + 1.62, B.z), w: 1.75, yaw: 12, elev: 3, fov: 40 }, [{ T: T.you0 - 0.03, f: 8, w: 1.5, tg: P(CREEK, B.x + 0.05, B.y + 1.68, B.z) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const k = shh(t);
    pl(YOU, wp(CREEK, B), RY(10), 'idle', [[0, 'smug'], [T.you0, 'sceptical'], [T.from0, 'grin']], t, { still: true, k2cam: 0.8,
      hr: [lerp(0.27, 0.33, k), lerp(0.98, 1.74, k), lerp(0.1, 0.32, k)], hl: [lerp(-0.2, -0.4, k), lerp(1.16, 1.66, k), lerp(0.36, 0.4, k)] });
    YOU.body.rotation.x = 0.06 * k; YOU.root.updateMatrixWorld(true); look(YOU, 0.08, 0.04 * k);
    JAR.visible = true; JAR.position.copy(hw(YOU, 'l')).add(V(0.02, -0.08, 0.04)); JAR.rotation.set(0, YOU.root.rotation.y, 0); JAR.userData.set({ lid: 1, fill: 1 }); JAR.updateMatrixWorld(true); },
  S_('a_creek', { xf: true, focusOn: YOU, dofType: 'ms' })); }

// ================= BEAT 1: "It's nineteen twenty. A batter is hit in the head by a dark, scuffed ball he could barely see, and dies." (1920)
const BATTER = wp(PARK, PM.batter), HOME = wp(PARK, PM.home);
const batStance = (t, ex, o = {}) => { pl(BAT, BATTER, RY(140), 'idle', ex, t, { still: true, k2cam: 0.75, hl: [0.02, 1.26, 0.3], hr: [0.12, 1.32, 0.26], ...o });
  const h = hw(BAT, 'r').lerp(hw(BAT, 'l'), 0.5), dir = V(0.25, 0.85, -0.5).applyQuaternion(BAT.root.quaternion).normalize();
  BATP.visible = true; BATP.position.copy(h).addScaledVector(dir, -0.08); BATP.quaternion.setFromUnitVectors(V(0, 1, 0), dir); BATP.updateMatrixWorld(true); };
const catcher = (t) => pl(CAT, wp(PARK, PM.catcher), Math.PI, 'kneel', 'focus', t, { still: true, k2cam: 0.6, hl: [-0.3, 0.9, 0.35], hr: [0.25, 0.75, 0.3] });
// A3 (beat 1 - 'is'): the packed 1920 ballpark in bright sun: the batter waggles in his stance at home plate, the
// catcher crouched, the umpire behind, the wooden grandstand full of hats and pennants; a snap in on "batter".
{ const t0 = T.b1;
  shot(t0, 'day', hold(t0, { tg: HOME.clone().add(V(-0.4, 1.9, 0.9)), w: 9.5, yaw: 196, elev: 7, fov: 40 }, [{ T: T.batter - 0.03, f: 10, w: 5.2, tg: HOME.clone().add(V(-0.6, 1.5, 0.6)) }], { push: 0.001, type: 'ws' }),
  (u, t) => { props0(); batStance(t, 'focus', { hr: [0.12, 1.32 + 0.03 * Math.sin(t * 6), 0.26] }); catcher(t);
    pl(UMP2, wp(PARK, PM.ump), Math.PI, 'hips', 'neutral', t, { k2cam: 0.6 }); },
  S_('a_park', { xf: true, dofType: 'ws', crowd: { cheer: 0.2 }, toneYaw: 60, sunEl: 40 })); }
// A4 ('is' - 'ball'): close on the batter, squinting: a dark, scuffed ball streaks in from the left and knocks his cap
// off on "head"; it bounces away onto the dirt (dark, scuffed, readable), he staggers and sinks to the ground.
{ const t0 = T.is1 - 0.05, th = T.head, td = th + 0.45;
  const ballAt = (t) => { const hp = BATTER.clone().add(V(-0.08, 1.78, 0.1)); if (t < th) { const k = clamp((t - (th - 0.42)) / 0.42); return hp.clone().add(V(-3.2 * (1 - k), 0.4 * (1 - k), -2.4 * (1 - k))); }
    const k = clamp((t - th) / 0.55), g = hp.clone().add(V(1.1 * k, 0, 0.9 * k)); g.y = lerp(hp.y, BATTER.y + 0.06, k) + 0.5 * Math.sin(Math.PI * k) * (1 - k);
    if (t > th + 0.55) { const r = clamp((t - th - 0.55) / 0.8), e = 1 - (1 - r) * (1 - r); g.add(V(0.45 * e, 0, 0.25 * e)); g.y = BATTER.y + 0.06; } return g; };
  shot(t0, 'day', hold(t0, { tg: BATTER.clone().add(V(-0.05, 1.5, 0.2)), w: 2.5, yaw: 168, elev: 3, fov: 40 }, [{ T: th - 0.03, f: 6, w: 2.25 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const hit = t >= th, sink = ease(td, td + 0.45, t), wob = hit ? Math.sin((t - th) * 14) * 0.08 * (1 - sink) : 0;
    if (!hit) batStance(t, [[0, 'focus'], [T.hit, 'surprised']]);
    else { pl(BAT, BATTER, RY(140), sink > 0 ? 'sit' : 'idle', [[0, 'shock'], [th + 0.35, 'sad']], t, { still: true, k2cam: 0.75, seat: lerp(0.9, 0.14, sink), hl: [-0.35, lerp(1.2, 0.6, sink), 0.3], hr: [0.35, lerp(1.25, 0.6, sink), 0.3] });
      BAT.body.rotation.z = wob; BAT.body.rotation.x = -0.1 * ease(td + 0.3, td + 0.8, t); BAT.root.updateMatrixWorld(true);
      const kh = clamp((t - th) / 0.6); if (BAT.hat) { const h0 = HAT0.get(BAT); BAT.hat.position.set(h0.p.x + 0.25 * kh, h0.p.y + 0.5 * Math.sin(Math.PI * kh) + 0.2 * kh, h0.p.z - 0.15 * kh); BAT.hat.rotation.set(-1.2 * kh, 0, 1.6 * kh); BAT.hat.visible = kh < 1; }
      const kb = clamp((t - th) / 0.6); BATP.visible = true; BATP.position.copy(BATTER).add(V(0.45 + 0.3 * kb, 0.03, 0.5)); BATP.rotation.set(Math.PI / 2 * kb, 0.4, Math.PI / 2 * (1 - kb) * 0.3 + 0.1); BATP.updateMatrixWorld(true); }
    look(BAT, -0.2, 0); catcher(t);
    if (t > th - 0.44) putBall(BALL, ballAt(t), { mud: 0.75, stain: 1, spin: t * 9 }); },
  S_('a_park', { focusOn: BAT, dofType: 'ms', crowd: { cheer: 0.15 }, toneYaw: 60, sunEl: 40 }));
  fx(T.head + 0.02, 'impact', () => BAT.root.localToWorld(V(-0.15, 1.9, 0.1)), 0.45); }
// A5 ('ball' - beat 2): the crowd on its feet, hushed, hands to mouths; the batter lies still by home plate, the umpire
// waves for help, the catcher kneels, a doctor with a black bag kneels beside him and two players run in with a stretcher.
{ const t0 = T.ball1 - 0.1, t1 = T.b2, H = HOME;
  shot(t0, 'day', hold(t0, { tg: H.clone().add(V(-0.4, 0.65, 0.6)), w: 4.4, yaw: 196, elev: 13, fov: 40 }, [{ T: T.dies - 0.03, f: 14, w: 3.9 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); const L = H.clone().add(V(-0.9, 0.03, 0.5));
    pl(BAT, L, RY(90), 'lie', 'sleepy', t, { still: true, seat: 0.12, lie: 1.45, chin: 0.2 }); if (BAT.hat) BAT.hat.visible = false;
    pl(DOC, L.clone().add(V(0.05, 0, -0.75)), Math.PI, 'kneel', 'worried', t, { still: true, k2cam: 0.6, hl: [-0.2, 0.62, 0.35], hr: [0.12, 0.6, 0.42] });
    DBAG.visible = true; DBAG.position.copy(L.clone().add(V(0.6, 0, -0.7))); DBAG.rotation.set(0, 0.3, 0); DBAG.updateMatrixWorld(true);
    pl(CAT, L.clone().add(V(1.3, 0, 0.2)), RY(200), 'kneel', 'sad', t, { still: true, k2cam: 0.6 }); if (CAT.hat) CAT.hat.visible = false;
    pl(UMP2, H.clone().add(V(1.9, 0, 1.4)), RY(200), 'wave', 'worried', t, { k2cam: 0.7 });
    const k = clamp((t - t0) / (t1 - t0 + 0.3)), a = H.clone().add(V(-4.6, 0, 1.7)), b = H.clone().add(V(-2.1, 0, 1.6)), off = V(-2.3, 0, 0);
    wk(PL1, a, b, k, RY(100), 'idle', 'worried', t, { run: true, step: 0.7, hl: [-0.2, 0.82, -0.28], hr: [0.2, 0.82, -0.28] });
    wk(PL2, a.clone().add(off), b.clone().add(off), k, RY(100), 'idle', 'worried', t, { run: true, step: 0.7, hl: [-0.2, 0.82, 0.28], hr: [0.2, 0.82, 0.28] });
    const s1 = hw(PL1, 'l').lerp(hw(PL1, 'r'), 0.5), s2 = hw(PL2, 'l').lerp(hw(PL2, 'r'), 0.5), mid = s1.clone().lerp(s2, 0.5);
    STRETCH.visible = true; STRETCH.position.copy(mid).add(V(0, -0.12, 0)); STRETCH.rotation.set(0, -Math.atan2(s1.z - s2.z, s1.x - s2.x), 0); STRETCH.updateMatrixWorld(true); },
  S_('a_park', { dofType: 'ws', crowd: { hush: 0.75, cheer: 0, stand: 1 }, toneYaw: 60, sunEl: 40 })); }

// ================= BEAT 2: "So umpires start throwing in brand new balls. But new balls are so shiny and slippery, pitchers can't grip them."
// A6 (beat 2 - 'new'): the umpire behind home plate pulls a brand new white ball out of his bag and lobs it out to the
// mound on "throwing"; the crowd is back in its seats.
{ const t0 = T.b2, U = wp(PARK, PM.ump), tr = T.throwing - 0.05;
  shot(t0, 'day', hold(t0, { tg: U.clone().add(V(0, 1.45, 0)), w: 2.2, yaw: 150, elev: 3, fov: 40 }, [{ T: tr - 0.03, f: 10, w: 2.6, tg: U.clone().add(V(-0.2, 1.6, 0)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const kk = clamp((t - (tr - 0.5)) / 0.75), reach = ease(t0, t0 + 0.4, t) * (1 - ease(t0 + 0.55, t0 + 0.85, t));
    pl(UMP2, U, RY(160), kk > 0 ? 'throw' : 'idle', [[0, 'neutral'], [tr, 'grin']], t, { still: true, k2cam: 0.7, k: kk, hr: kk > 0 ? undefined : [lerp(0.3, 0.32, reach), lerp(1.2, 0.92, reach), lerp(0.25, 0.1, reach)] });
    if (t < tr + 0.08) putBall(BALL, inHand(UMP2, 'r', V(0, 0.02, 0.03)), { mud: 0, spin: 0.3 });
    else { const q = par(t, tr + 0.08, 0.9, 2.2), s0 = inHand(UMP2, 'r'); putBall(BALL, s0.clone().add(V(-1.2 * q.k, 0.5 * q.k + q.y, -2.4 * q.k)), { mud: 0, spin: t * 8 }); } },
  S_('a_park', { focusOn: UMP2, dofType: 'ms', crowd: { cheer: 0.1 }, toneYaw: 70, sunEl: 40 })); }
// A7 ('new' - 'slippery'): on the mound the pitcher catches the gleaming brand new ball and holds it up to admire it:
// it shines (sparkles on "new balls" and "shiny").
const MOUND = wp(PARK, PM.mound);
{ const t0 = T.new1 - 0.05;
  shot(t0, 'day', hold(t0, { tg: MOUND.clone().add(V(0.15, 1.5, 0)), w: 1.6, yaw: 18, elev: 4, fov: 40 }, [{ T: T.shiny - 0.03, f: 8, w: 1.35, tg: MOUND.clone().add(V(0.2, 1.6, 0)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const up = ease(t0 + 0.3, t0 + 0.8, t);
    pl(PIT, MOUND, RY(12), 'idle', [[0, 'surprised'], [t0 + 0.6, 'happy']], t, { still: true, k2cam: 0.8, hr: [lerp(0.24, 0.3, up), lerp(1.12, 1.62, up), lerp(0.36, 0.42, up)], hl: [-0.25, 0.98, 0.05] }); look(PIT, 0.25 * up, -0.08 * up);
    const hp = inHand(PIT, 'r', V(0, 0.045, 0.03)), cq = clamp((t - t0) / 0.3); putBall(BALL, hp.clone().add(V(0, 1.2 * (1 - cq) * (1 - cq), 0)), { mud: 0, spin: 0.6 + 0.3 * Math.sin(t * 2), spinY: t * 0.8 }); },
  S_('a_park', { focusOn: PIT, dofType: 'ms', crowd: { cheer: 0.1 }, toneYaw: 40, sunEl: 40 }));
  fx(T.new1 + 0.3, 'sparkle', () => BALL.position.clone().add(V(0.04, 0.05, 0.05)), 0.35); fx(T.shiny + 0.05, 'sparkle', () => BALL.position.clone().add(V(-0.04, 0.03, 0.05)), 0.4); }
// A8 ('slippery' - beat 3): wider on the pitcher: he squeezes the shiny ball, it squirts up out of his fingers on
// "slippery", he juggles it back, and on "can't grip" it shoots out again and drops in the dirt; he scowls.
{ const t0 = T.slippery - 0.25, s1 = T.slippery + 0.05, s2 = T.cant - 0.02;
  shot(t0, 'day', hold(t0, { tg: MOUND.clone().add(V(0.05, 1.25, 0)), w: 2.7, yaw: -16, elev: 4, fov: 40 }, [{ T: s2 - 0.03, f: 10, w: 2.4 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); const j1 = clamp((t - s1) / 0.5), juggle = t > s1 && t < s1 + 0.5;
    const hands = juggle ? [[-0.3, 1.45 + 0.2 * Math.sin(j1 * 9), 0.4], [0.3, 1.5 - 0.2 * Math.sin(j1 * 9), 0.4]] : t > s2 ? [[-0.4, 1.25, 0.45], [0.42, 1.3, 0.45]] : [[-0.08, 1.12, 0.36], [0.08, 1.14, 0.38]];
    pl(PIT, MOUND, RY(-10), 'idle', [[0, 'focus'], [s1, 'shock'], [s1 + 0.55, 'worried'], [s2, 'shock'], [T.grip + 0.15, 'angry']], t, { still: true, k2cam: 0.8, hl: hands[0], hr: hands[1] });
    look(PIT, 0, t > s2 + 0.3 ? 0.25 : 0);
    const c0 = hw(PIT, 'r').lerp(hw(PIT, 'l'), 0.5).add(V(0, 0.04, 0.03));
    let bp; if (t < s1) bp = c0; else if (t < s1 + 0.5) { const q = par(t, s1, 0.5, 0.7); bp = c0.clone().add(V(0.12 * Math.sin(q.k * 6), q.y, 0.05)); }
    else if (t < s2) bp = c0;
    else { const q = clamp((t - s2) / 0.6), fy = MOUND.y + 0.05; bp = c0.clone().add(V(0.9 * q, 0, 0.6 * q)); bp.y = q < 0.35 ? c0.y + 0.5 * Math.sin(Math.PI * q / 0.35) * 0.5 : lerp(c0.y, fy, (q - 0.35) / 0.65 * ((q - 0.35) / 0.65)); }
    putBall(BALL, bp, { mud: 0, spin: t * 6 }); },
  S_('a_park', { focusOn: PIT, dofType: 'ms', crowd: { cheer: 0.1 }, toneYaw: 40, sunEl: 40 }));
  fx(T.cant + 0.6, 'dust', () => MOUND.clone().add(V(0.9, 0.08, 0.6)), 0.5); }

// ================= BEAT 3: "Umpires try everything. Tobacco spit, shoe polish, dirt from the field. The balls come out stained and scratched." (*SHOE POLISH?*)
const ROOMU = wp(ROOM, RM.ump);
const umpBall = (t, ex, o = {}) => pl(UMP2, ROOMU, 0, 'idle', ex, t, { still: true, k2cam: 0.75, ...o });
// A9 (beat 3 - 'Tobacco'): the umpires' room under the stands (1920 calendar): the umpire turns a new ball over,
// baffled, and shrugs on "everything"; the crate of new balls, polish tins and a pail of dirt on the table.
{ const t0 = T.b3;
  shot(t0, 'in', hold(t0, { tg: P(ROOM, 0.05, 1.22, -0.85), w: 2.6, yaw: 10, elev: 5, fov: 40 }, [{ T: T.everything - 0.03, f: 10, w: 2.3 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const sh = ease(T.everything - 0.1, T.everything + 0.15, t);
    umpBall(t, [[0, 'sceptical'], [T.everything, 'worried']], { hr: [lerp(0.12, 0.5, sh), lerp(1.22, 1.3, sh), lerp(0.4, 0.2, sh)], hl: [lerp(-0.06, -0.5, sh), lerp(1.2, 1.3, sh), lerp(0.4, 0.2, sh)] });
    UMP2.head.rotation.z = 0.12 * sh; look(UMP2, 0.1 * Math.sin(t * 2.5) * (1 - sh), 0.12 * (1 - sh));
    putBall(BALL, inHand(UMP2, 'r', V(0, 0.04, 0.04)), { mud: 0, spin: t * 2.2 }); },
  S_('a_room', { xf: true, focusOn: UMP2, dofType: 'ms' })); }
// A10 ('Tobacco' - 'dirt'): closer: he pops a pinch from the tobacco pouch, chews, spits on the ball on "spit" (it goes
// brown), pulls a face, then on "shoe polish" mashes it into the open black polish tin.
{ const t0 = T.tobacco - 0.06, PT = wp(ROOM, RM.polish).add(V(0, 0.06, 0));
  shot(t0, 'in', hold(t0, { tg: P(ROOM, 0.12, 1.22, -1.0), w: 1.45, yaw: 14, elev: 4, fov: 40 }, [{ T: T.spit - 0.03, f: 8, w: 1.3 }, { T: T.shoe - 0.03, f: 10, w: 1.5, tg: P(ROOM, 0.2, 1.12, -0.95) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const mouth = ease(t0, t0 + 0.25, t) * (1 - ease(T.tobacco + 0.4, T.tobacco + 0.6, t)), spit = Math.sin(Math.PI * clamp((t - (T.spit - 0.1)) / 0.4)), dab = Math.sin(Math.PI * clamp((t - (T.shoe - 0.08)) / 0.55));
    const ex = [[0, 'neutral'], [T.tobacco + 0.3, 'smug'], [T.spit, 'pain'], [T.shoe, 'focus'], [T.polish + 0.2, 'sceptical']], hl = [lerp(-0.25, 0.02, mouth), lerp(0.98, 1.48, mouth), lerp(0.1, 0.36, mouth)];
    umpBall(t, ex, { hl, hr: [0.15, 1.12, 0.42] });
    const hr = hw(UMP2, 'r').lerp(PT, dab);
    umpBall(t, ex, { hl, hr: handTo(UMP2, 'r', hr) });
    UMP2.body.rotation.x = 0.12 * spit + 0.1 * dab; UMP2.root.updateMatrixWorld(true); look(UMP2, 0.12 * dab, 0.2 * spit + 0.2 * dab);
    if (t < T.tobacco + 0.6) { POUCH.visible = true; POUCH.position.copy(hw(UMP2, 'l')).add(V(0, -0.03, 0.03)); POUCH.rotation.set(0.5, 0, 0.3); POUCH.updateMatrixWorld(true); }
    putBall(BALL, inHand(UMP2, 'r', V(0, 0.03, 0.04)), { mud: 0.05, stain: 0.4 * ease(T.spit, T.spit + 0.15, t) + 0.35 * ease(T.polish - 0.1, T.polish + 0.2, t), spin: 0.5 + t * 0.6 }); },
  S_('a_room', { focusOn: UMP2, dofType: 'ms' })); }
// A11 ('dirt' - 'balls'): he grabs a fistful of field dirt from the pail and grinds it into the ball (dust on "dirt").
{ const t0 = T.dirt - 0.2, PD = wp(ROOM, RM.dirtPail);
  shot(t0, 'in', hold(t0, { tg: P(ROOM, 0.3, 1.2, -1.0), w: 1.75, yaw: -18, elev: 5, fov: 40 }, [{ T: T.field - 0.03, f: 10, w: 1.5 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const dip = Math.sin(Math.PI * clamp((t - t0) / 0.6)), grind = ease(T.dirt + 0.3, T.dirt + 0.45, t), a = t * 12, ex = [[0, 'focus'], [T.dirt + 0.3, 'angry'], [T.field + 0.2, 'sceptical']];
    umpBall(t, ex, { hl: [-0.08, 1.12, 0.42], hr: [0.2, 1.1, 0.4] });
    const bp = hw(UMP2, 'l').add(V(0.04, 0.05, 0.04)), hr = grind > 0 ? bp.clone().add(V(0.06 + 0.04 * Math.cos(a), 0.04 + 0.04 * Math.sin(a), 0.03)) : hw(UMP2, 'r').lerp(PD, dip);
    umpBall(t, ex, { hl: [-0.08, 1.12, 0.42], hr: handTo(UMP2, 'r', hr) });
    UMP2.body.rotation.x = 0.1 * dip; UMP2.root.updateMatrixWorld(true); look(UMP2, 0.2 * dip, 0.15);
    putBall(BALL, hw(UMP2, 'l').add(V(0.04, 0.05, 0.04)), { mud: 0.3 * grind, stain: 0.75 + 0.25 * grind, spin: 0.5 + grind * Math.sin(a) * 0.3 }); },
  S_('a_room', { focusOn: UMP2, dofType: 'ms' }));
  fx(T.dirt + 0.35, 'dust', () => BALL.position.clone().add(V(0.05, -0.04, 0.08)), 0.14); }
// A12 ('balls' - beat 4): the result: a row of stained, scratched, blotchy balls on the table edge; the umpire leans in
// behind them and grimaces; a push in on "scratched".
{ const t0 = T.balls3 + 0.14;
  shot(t0, 'in', hold(t0, { tg: P(ROOM, 0, 1.12, -0.5), w: 1.6, yaw: 4, elev: 6, fov: 40 }, [{ T: T.scratched - 0.03, f: 12, w: 1.25, tg: P(ROOM, 0, 1.05, -0.45) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0();
    pl(UMP2, ROOMU.clone().add(V(0, 0, 0.12)), 0, 'idle', [[0, 'sceptical'], [T.stained, 'sad'], [T.scratched, 'pain']], t, { still: true, k2cam: 0.8, hl: [-0.42, 0.98, 0.42], hr: [0.42, 0.98, 0.42] });
    UMP2.body.rotation.x = 0.22; UMP2.root.updateMatrixWorld(true); look(UMP2, 0.1 * Math.sin(t * 1.5), 0.22);
    ROW.forEach((B, i) => putBall(B, wp(ROOM, RM.row[i]).add(V(0, 0.016, 0)), { mud: [0.5, 0.2, 0.6, 0.35, 0.45][i], stain: [1, 0.85, 1, 0.9, 0.95][i], spin: i * 1.7 + 0.3, spinY: i * 2.1 })); },
  S_('a_room', { focusOn: UMP2, dofType: 'ms' })); }

// ================= BEAT 4: "It's nineteen thirty eight, and you're a coach called Lena Blackburne. An umpire moans to you about the slippery balls." (1938)
const DUG = (x, z) => wp(PARK, PARK.userData.dugoutAt(x, z));
const YOUSPOT = DUG(0.3, 3.1);
const warmups = (t) => { const a = DUG(-3, 9), b = DUG(4.5, 11.5), d = b.clone().sub(a), yaw = Math.atan2(d.x, d.z);
  pl(PL1, a, yaw, 'idle', 'happy', t, { still: true, k2cam: 0.4, hr: [0.3, 1.2 + 0.25 * Math.max(0, Math.sin(t * 5.2)), 0.35] }); pl(PL2, b, yaw + Math.PI, 'idle', 'grin', t, { still: true, k2cam: 0.4, hr: [0.3, 1.2 + 0.25 * Math.max(0, Math.sin(t * 5.2 + Math.PI)), 0.35] });
  const ph = (t * 5.2 / Math.PI) % 2, k = ph % 1, from = ph < 1 ? hw(PL1, 'r') : hw(PL2, 'r'), to = ph < 1 ? hw(PL2, 'r') : hw(PL1, 'r'), p = from.clone().lerp(to, k); p.y += 2.0 * 4 * k * (1 - k);
  putBall(BALLW, p, { mud: 0.8, spin: t * 7 }); };
// A13 (beat 4 - 'coach'): 1938, the same ballpark: YOU in the grey PHILLY coach's uniform strolls out past the dugout
// toward the lens, two players playing catch behind; a snap in on "you're".
{ const t0 = T.b4, A = DUG(-3.2, 2.3);
  shot(t0, 'day', hold(t0, { tg: YOUSPOT.clone().add(V(0, 1.35, 0)), w: 3.5, yaw: -96, elev: 5, fov: 40 }, [{ T: T.youre - 0.03, f: 10, w: 2.4 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); const k = clamp((t - t0) / (T.youre + 0.25 - t0)); wk(YOU, A, YOUSPOT, k, RY(-70), 'idle', [[0, 'happy'], [T.youre, 'grin']], t, { step: 0.6 }); warmups(t); },
  S_('a_park', { xf: true, focusOn: YOU, dofType: 'ws', crowd: { cheer: 0.25 }, toneYaw: 80, sunEl: 40 })); }
// A14 ('coach' - 'An'): MS of YOU by the PHILLY dugout, grinning; he tips his cap on "Blackburne".
{ const t0 = T.coach - 0.05, tip = (t) => Math.sin(Math.PI * clamp((t - (T.blackburne - 0.15)) / 0.6));
  shot(t0, 'day', hold(t0, { tg: YOUSPOT.clone().add(V(0, 1.5, 0)), w: 1.6, yaw: -62, elev: 3, fov: 40 }, [{ T: T.lena - 0.03, f: 8, w: 1.4 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const k = tip(t); pl(YOU, YOUSPOT, RY(-66), 'idle', [[0, 'happy'], [T.blackburne, 'grin']], t, { k2cam: 0.8, hr: k > 0 ? [lerp(0.27, 0.2, k), lerp(0.98, 1.86, k), lerp(0.1, 0.22, k)] : undefined, hl: [-0.25, 0.98, 0.02] });
    if (YOU.hat && k > 0) { const h0 = HAT0.get(YOU); YOU.hat.position.set(h0.p.x, h0.p.y + 0.07 * k, h0.p.z); YOU.hat.rotation.set(-0.25 * k, 0, 0); } warmups(t); },
  S_('a_park', { focusOn: YOU, dofType: 'ms', crowd: { cheer: 0.25 }, toneYaw: 80, sunEl: 40 })); }
// A15 ('An' - beat 5): an umpire stomps up beside YOU, moaning, holding a new ball up; on "slippery" it squirts up out of
// his fingers and he snatches it back; YOU listens, hand on chin.
{ const t0 = T.an4 - 0.04, UA = DUG(-2.6, 3.9), UB = DUG(-1.0, 3.3), s1 = T.slippery4 + 0.05;
  shot(t0, 'day', hold(t0, { tg: YOUSPOT.clone().lerp(UB, 0.5).add(V(0, 1.45, 0)), w: 3.0, yaw: -76, elev: 3, fov: 40 }, [{ T: T.moans - 0.03, f: 10, w: 2.7 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); const k = clamp((t - t0) / 0.9), up = ease(t0 + 0.6, t0 + 1.0, t), jg = t > s1 && t < s1 + 0.55;
    pl(YOU, YOUSPOT, RY(-80), 'chin', [[0, 'neutral'], [T.moans, 'sceptical'], [s1, 'surprised'], [s1 + 0.6, 'sceptical']], t, { k2cam: 0.75 }); look(YOU, -0.3, 0);
    if (k < 1) wk(UMP3, UA, UB, k, RY(-40), 'idle', 'angry', t, { step: 0.55 });
    else pl(UMP3, UB, RY(-40), 'idle', [[0, 'angry'], [s1, 'shock'], [s1 + 0.6, 'angry']], t, { k2cam: 0.75, talk: 0.6 * Math.max(0, Math.sin(t * 14)) * (t < s1 ? 1 : 0), hr: jg ? [0.35, 1.75, 0.35] : [lerp(0.27, 0.36, up), lerp(0.98, 1.7, up), lerp(0.1, 0.35, up)], hl: [-0.25, 0.98, 0.02] });
    if (k >= 1) { const c0 = inHand(UMP3, 'r', V(0, 0.05, 0.04)); let bp = c0; if (t > s1) { const q = par(t, s1, 0.55, 0.55); bp = c0.clone().add(V(0.15 * Math.sin(q.k * 7), q.y, 0.06)); } putBall(BALL, bp, { mud: 0, spin: t * (jg ? 9 : 0.8) }); }
    warmups(t); },
  S_('a_park', { focusOn: UMP3, dofType: 'ms', crowd: { cheer: 0.25 }, toneYaw: 80, sunEl: 40 }));
  fx(T.slippery4 + 0.1, 'sparkle', () => BALL.position.clone().add(V(0.04, 0.05, 0.05)), 0.4); }

// ================= BEAT 5: "You remember a creek near your childhood home in New Jersey, with mud like chocolate pudding."
// A16 (beat 5 - 'New'): a golden memory: the sunny creek near the white farmhouse; young YOU, a boy in braces and rolled
// trousers, wades through the shallows laughing, dragonflies over the water.
{ const t0 = T.b5, t1 = T.new5 - 0.05, W0 = wp(CREEK, CM.wade), A = W0.clone().add(V(-1.1, 0, 0.1)), B = W0.clone().add(V(0.9, 0, 0.5));
  shot(t0, 'day', hold(t0, { tg: W0.clone().add(V(0.3, 1.35, -0.3)), w: 3.6, yaw: 8, elev: 5, fov: 40 }, [{ T: T.creek - 0.03, f: 12, w: 3.0, tg: W0.clone().add(V(0.3, 1.2, 0)) }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); const k = clamp((t - t0) / (t1 - t0 + 0.4)); wk(YOUNG, A, B, k, RY(20), 'idle', [[0, 'happy'], [T.creek, 'laugh']], t, { step: 0.45, hl: [-0.42, 1.2, 0.2], hr: [0.42, 1.22, 0.2] }); },
  S_('a_creek', { xf: true, focusOn: YOUNG, dofType: 'ws' })); }
// A17 ('New' - beat 6): close: the boy kneels on the glossy chocolate-brown mud bank, sinks both hands in and lifts a
// gleaming glob like pudding on "chocolate pudding", grinning (a glint on "mud").
{ const t0 = T.new5 - 0.05, D = wp(CREEK, CM.dig).add(V(0, 0, 0.1)).setY(gY(CM.dig.x, CM.dig.z + 0.1) + 0.03), lift = (t) => ease(T.chocolate - 0.2, T.chocolate + 0.25, t);
  shot(t0, 'day', hold(t0, { tg: D.clone().add(V(0.05, 0.42, 0.35)), w: 1.5, yaw: 14, elev: 14, fov: 40 }, [{ T: T.mud5 - 0.03, f: 8, w: 1.3 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const lk = lift(t), sq = Math.sin(t * 6) * 0.015 * (1 - lk), ex = [[0, 'focus'], [T.mud5, 'happy'], [T.chocolate, 'laugh']];
    pl(YOUNG, D, RY(52), 'kneel', ex, t, { lean: 0.25 * (1 - lk), rise: 0.06 + 0.07 * (1 - lk), still: true, k2cam: 0.8 });
    const g0 = YOUNG.root.localToWorld(V(0, 0, 0.42)); g0.y = gY(CM.dig.x, CM.dig.z + 0.5) + 0.03;
    const handR = g0.clone().add(V(0.08, sq, 0)).lerp(YOUNG.root.localToWorld(V(0.12, 0.72, 0.36)), lk), handL = g0.clone().add(V(-0.08, -sq, 0)).lerp(YOUNG.root.localToWorld(V(0.0, 0.66, 0.36)), lk);
    pl(YOUNG, D, RY(52), 'kneel', ex, t, { lean: 0.25 * (1 - lk), rise: 0.06 + 0.07 * (1 - lk), still: true, k2cam: 0.8, hr: handTo(YOUNG, 'r', handR), hl: handTo(YOUNG, 'l', handL) });
    YOUNG.root.updateMatrixWorld(true); look(YOUNG, 0, 0.2 * (1 - lk));
    GLOB.visible = true; GLOB.position.copy(hw(YOUNG, 'r').lerp(hw(YOUNG, 'l'), 0.5)).add(V(0, 0.03 + 0.02 * lk, 0.04)); GLOB.scale.setScalar(lerp(0.6, 1.5, lk)); GLOB.updateMatrixWorld(true); },
  S_('a_creek', { focusOn: YOUNG, dofType: 'ms' }));
  fx(T.mud5 + 0.05, 'sparkle', () => wp(CREEK, CM.dig).add(V(0.18, 0.06, 0.45)), 0.35); }

// ================= BEAT 6: "You scoop up a jar and rub it on a ball. The shine is gone, but the leather stays perfect."
const KN = wp(CREEK, CM.dig).add(V(-0.05, 0, 0.12)).setY(gY(CM.dig.x - 0.05, CM.dig.z + 0.12) + 0.03);
// A18 (beat 6 - 'rub'): back to 1938, the same bank: grown-up YOU in shirtsleeves and braces kneels and scoops a
// handful of mud into a glass jar on "scoop", holds the jar up on "jar", and picks up a new ball on "rub".
{ const t0 = T.b6, sc = (t) => Math.sin(Math.PI * clamp((t - (T.scoop - 0.1)) / 0.55)), raise = (t) => ease(T.jar - 0.15, T.jar + 0.15, t) * (1 - ease(T.rub - 0.1, T.rub + 0.15, t));
  shot(t0, 'day', hold(t0, { tg: KN.clone().add(V(0.05, 0.72, 0.3)), w: 1.7, yaw: -14, elev: 6, fov: 40 }, [{ T: T.jar - 0.03, f: 8, w: 1.5, tg: KN.clone().add(V(0.05, 0.82, 0.3)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); YOU.userData.look('shirt'); const s = sc(t), r = raise(t), pick = ease(T.rub - 0.1, T.rub + 0.25, t), ex = [[0, 'focus'], [T.jar, 'grin'], [T.rub, 'happy']];
    pl(YOU, KN, RY(-58), 'kneel', ex, t, { lean: 0.18 * (1 - r), rise: 0.06 * (1 - r), still: true, k2cam: 0.8 });
    const gy = gY(CM.dig.x, CM.dig.z + 0.6), mudP = YOU.root.localToWorld(V(0.2, 0, 0.5)); mudP.y = gy + 0.03;
    const jarRest = YOU.root.localToWorld(V(-0.44, 0, 0.4)); jarRest.y = gY(jarRest.x - CREEK.position.x, jarRest.z - CREEK.position.z); const jarUp = YOU.root.localToWorld(V(-0.18, 0.95, 0.4)), jarP = jarRest.clone().lerp(jarUp, r);
    const mouthJ = jarP.clone().add(V(0, 0.2, 0)), hr0 = YOU.root.localToWorld(V(0.24, 0.55, 0.35)), ballRest = YOU.root.localToWorld(V(0.32, 0, 0.3)); ballRest.y = gy + 0.05;
    let hr = s > 0 && t < T.jar ? (t < T.scoop + 0.15 ? hr0.clone().lerp(mudP, s) : mudP.clone().lerp(mouthJ, clamp((t - T.scoop - 0.15) / 0.25))) : hr0;
    if (pick > 0) hr = hr0.clone().lerp(ballRest, Math.sin(Math.PI * pick * 0.5)).lerp(YOU.root.localToWorld(V(0.12, 0.7, 0.42)), pick > 0.5 ? (pick - 0.5) * 2 : 0);
    pl(YOU, KN, RY(-58), 'kneel', ex, t, { lean: 0.18 * (1 - r), rise: 0.06 * (1 - r), still: true, k2cam: 0.8, hr: handTo(YOU, 'r', hr), hl: handTo(YOU, 'l', jarP.clone().add(V(0.06, 0.08, 0.03))) });
    YOU.root.updateMatrixWorld(true); look(YOU, 0.05, 0.15 * (1 - r));
    JAR.visible = true; JAR.position.copy(jarP); JAR.rotation.set(0, YOU.root.rotation.y, 0); JAR.userData.set({ lid: 0, fill: lerp(0.15, 0.85, ease(T.scoop, T.jar, t)) }); JAR.updateMatrixWorld(true);
    if (s > 0.2 && t < T.jar) { GLOB.visible = true; GLOB.position.copy(hw(YOU, 'r')).add(V(0, 0.03, 0.03)); GLOB.scale.setScalar(0.8); GLOB.updateMatrixWorld(true); }
    putBall(BALL, pick > 0.5 ? inHand(YOU, 'r', V(0, 0.04, 0.03)) : ballRest, { mud: 0, spin: 0.4 }); },
  S_('a_creek', { xf: true, focusOn: YOU, dofType: 'ms' })); }
// A19 ('rub' - 'leather'): insert: YOU's hands rub the dark mud over the gleaming white ball; the shine goes dull cream
// by "gone".
{ const t0 = T.rub + 0.4;
  shot(t0, 'day', hold(t0, { tg: KN.clone().add(V(0.04, 0.82, 0.35)), w: 0.95, yaw: -14, elev: 8, fov: 40 }, [{ T: T.gone - 0.03, f: 10, w: 0.82 }], { push: 0.0018, type: 'insert' }),
  (u, t) => { props0(); YOU.userData.look('shirt'); const a = t * 11, ex = [[0, 'focus'], [T.gone, 'happy']];
    pl(YOU, KN, RY(-58), 'kneel', ex, t, { still: true, k2cam: 0.8 });
    const bp = YOU.root.localToWorld(V(0.02, 0.86, 0.4));
    pl(YOU, KN, RY(-58), 'kneel', ex, t, { still: true, k2cam: 0.8, hl: handTo(YOU, 'l', bp.clone().add(V(-0.06, -0.035, 0))), hr: handTo(YOU, 'r', bp.clone().add(V(0.06 + 0.035 * Math.cos(a), 0.04 * Math.sin(a), 0.035))) });
    look(YOU, 0, 0.25);
    putBall(BALL, bp, { mud: ease(t0 + 0.1, T.gone, t), wet: 0.8 * Math.sin(Math.PI * clamp((t - t0) / (T.gone + 0.2 - t0))), spin: t * 1.5, spinY: 0.5 }); },
  S_('a_creek', { focusOn: YOU, dofType: 'insert' })); }
// A20 ('leather' - beat 7): YOU stands on the bank and holds the dull, clean cream ball up to the sun, turning it: the
// leather is perfect; a big grin and a sparkle on "perfect".
{ const t0 = T.leather - 0.4, B = wp(CREEK, CM.bank);
  shot(t0, 'day', hold(t0, { tg: B.clone().add(V(0.1, 1.55, 0)), w: 1.7, yaw: 14, elev: 3, fov: 40 }, [{ T: T.perfect - 0.03, f: 8, w: 1.45, tg: B.clone().add(V(0.15, 1.62, 0)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); YOU.userData.look('shirt'); const up = ease(t0, t0 + 0.4, t);
    pl(YOU, B, RY(12), 'idle', [[0, 'happy'], [T.perfect, 'grin']], t, { still: true, k2cam: 0.8, hr: [lerp(0.27, 0.34, up), lerp(1.1, 1.72, up), lerp(0.3, 0.4, up)], hl: [-0.22, 1.0, 0.25] }); look(YOU, 0.28 * up, -0.1 * up);
    putBall(BALL, inHand(YOU, 'r', V(0, 0.05, 0.03)), { mud: 1, spin: t * 0.9, spinY: t * 0.6 });
    JAR.visible = true; JAR.position.copy(hw(YOU, 'l')).add(V(0.02, -0.08, 0.04)); JAR.rotation.set(0, YOU.root.rotation.y, 0); JAR.userData.set({ lid: 1, fill: 0.85 }); JAR.updateMatrixWorld(true); },
  S_('a_creek', { focusOn: YOU, dofType: 'ms' }));
  fx(T.perfect + 0.05, 'sparkle', () => BALL.position.clone().add(V(0.05, 0.05, 0.05)), 0.4); }
}
