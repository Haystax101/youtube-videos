// 053 shots: all 16 beats. Everything is a pure function of t; every timing hangs on a spoken word (T(beat, word, n)).
import { makeF1, makeHelmet, driverSpec } from '../../prototypes/ricks-look/f1car.js';
import * as R from '../../prototypes/ricks-look/race1998b.js';
import { makeSticky, wordsTrack } from '../../prototypes/ricks-look/sticky.js';
import * as A from '../../prototypes/ricks-look/assets.js';

export async function build(X) {
  const { THREE, V, clamp, lerp, ease, WT, TB, hold, shot, fx, cam, WORDS, DUR } = X;
  const T = (b, w, n) => WT(b, w, n);
  const [G, O, H] = [X.addSet('pits', await X.PITS.buildPits(X)), X.addSet('office', await R.officeSet(X)), X.addSet('stairs', await R.stairsSet(X))];
  const D = G.userData, W = (x, y, z) => X.wp(G, V(x, y, z)), WO = (x, y, z) => X.wp(O, V(x, y, z)), WH = (x, y, z) => X.wp(H, V(x, y, z));

  // ================= CARS AND DRIVERS =================
  const mkCar = async (body, trim, accent, number, seed, o = {}) => { const c = X.addCast(makeSticky(THREE, driverSpec({ color: body, trim, seed, ...o }))), h = X.addProp(makeHelmet(X, body, { trim })), g = X.addProp(await makeF1(X, { body, trim, accent, number })); c.name = 'driver' + number; return { c, h, g }; };
  const RED = await mkCar('#d3151b', '#ffffff', '#15151c', '3', 531), SIL = await mkCar('#97a3b6', '#17171f', '#17171f', '8', 532), BLU = await mkCar('#1f55d6', '#ffd23a', '#10204e', '21', 533), YEL = await mkCar('#f2b51c', '#1a7a4a', '#17171f', '14', 534), GRN = await mkCar('#1f9a58', '#ffffff', '#103a26', '17', 535);
  // o: v speed m/s, dist metres rolled, yaw, steer, brake, spray, ex expression, sit {...}
  function drive(C, t, x, z, o = {}) { C.g.visible = C.h.visible = true; C.g.position.copy(W(x, 0, z)); C.g.rotation.y = o.yaw || 0; C.g.userData.drive(t, { speed: o.v ?? 0, dist: o.dist ?? x, steer: o.steer || 0, brake: o.brake || 0, rain: o.lamp, spray: o.spray ?? ((o.v ?? 0) > 8 ? 0.8 : false), len: o.len }); C.g.userData.sitIn(C.c, t + (o.tf || 0), o.ex || 'focus', { helmet: C.h, ...(o.sit || {}) }); }
  const helmOn = (C) => { C.h.visible = true; };
  // the pit entry road leaves the track between x -68 and -44
  const inZ = (x) => 0.6 + 5.6 * ease(-70, -43, x), inYaw = (x) => -Math.atan2(inZ(x + 0.5) - inZ(x - 0.5), 1);

  // ================= PEOPLE =================
  const mk = (name, s) => { const c = X.addCast(makeSticky(THREE, { bean: true, hat: 'none', ...s, costume: { ...s.costume, seed: s.seed } })); c.name = name; return c; };
  const BOSS = mk('boss', { seed: 611, hair: '#b9bcc6', hairStyle: 'side', brows: 1.2, browC: '#8a8d98', costume: { base: '#d3202a', shirt: '#f2efe6', collar: '#f2efe6', belt: '#23222c', trousers: '#2c2c3a' }, sleeve: '#d3202a', legC: '#34344a' });
  const MATE = mk('mate', { seed: 612, hat: 'beanie', hatC: '#d3202a', hair: '#5a3418', glasses: true, costume: { base: '#e23a36', belt: '#23222c', trousers: '#2c2c3a' }, sleeve: '#e23a36', legC: '#34344a' });
  const CREW = [['#6a4020', 'none'], ['#1f1a1c', 'beanie'], ['#c08a3a', 'none'], ['#3a2416', 'beanie']].map(([h, hat], i) => mk('crew' + i, { seed: 620 + i, hat, hatC: '#f2efe6', hair: h, tache: i === 2, costume: { base: '#d3202a', belt: '#ffffff', trousers: '#d3202a' }, sleeve: '#d3202a', legC: '#a8161c' }));
  const RB = mk('rivalboss', { seed: 631, hair: '#2a1a14', hairStyle: 'side', tache: true, costume: { base: '#4d5a70', collar: '#e8eaf0', shirt: '#e8eaf0', belt: '#17171f', trousers: '#23232e' }, sleeve: '#4d5a70', legC: '#2c2c38' });
  const RC = [0, 1].map(i => mk('rivalcrew' + i, { seed: 640 + i, hat: i ? 'none' : 'beanie', hatC: '#23232e', hair: i ? '#8a4a22' : '#2a1a12', costume: { base: '#8a96aa', belt: '#17171f', trousers: '#23232e' }, sleeve: '#8a96aa', legC: '#2c2c38' }));
  const OFF = [['#d8d4ce', 'side', false, true], ['#7a4a24', 'bun', true, false], ['#2a2026', 'side', true, false]].map(([h, st, gl, ta], i) => mk('official' + i, { seed: 650 + i, hair: h, hairStyle: st, glasses: gl, tache: ta, costume: { base: '#24407c', shirt: '#f2efe6', collar: '#f2efe6', cravat: ['#d3202a', '#ffc83a', '#2fa06a'][i], belt: '#17171f', trousers: '#4a4a5c' }, sleeve: '#24407c', legC: '#4a4a5c' }));
  const RUN = mk('runner', { seed: 660, hat: 'flatcap', hatC: '#24407c', hair: '#8a4a22', costume: { base: '#ffc41e', belt: '#24407c', trousers: '#24407c' }, sleeve: '#ffc41e', legC: '#24407c' });
  const KID = mk('kid', { seed: 670, hair: '#a8642a', hairStyle: 'bowl', costume: { base: '#2f8fe0', stripes: '#ffffff', trousers: '#3a5a9a' }, sleeve: '#2f8fe0', legC: '#3a5a9a', shoe: '#e8402e' }); KID.root.scale.setScalar(0.7);
  const MUM = mk('mum', { seed: 671, hair: '#6a3418', hairStyle: 'bun', costume: { base: '#8a5ad8', trousers: '#3a3a5a', collar: '#f2efe6' }, sleeve: '#8a5ad8', legC: '#3a3a5a' });
  BOSS.setTalk(wordsTrack(WORDS, 'boss')); RB.setTalk(wordsTrack(WORDS, 'rivalboss'));

  // ================= PROPS =================
  const add = (g) => X.addProp(g);
  const LOLLI = add(R.board(X, { w: 0.95, h: 0.8, pole: 0.78 })), PB = add(R.board(X, { w: 0.95, h: 0.62, pole: 0.78 })), NOTE = add(R.note(X, { w: 0.46 })), LIC = [0, 1, 2].map(i => add(R.licence(X, i))), CUP = add(R.cup(X)), SIGN = add(R.pitsSign(X)), FY = add(R.flag(X, 'yellow', { w: 1.1, h: 0.85 })), FC = add(R.flag(X, 'chequered', { w: 1.1, h: 0.85 })), GLOW = add(R.lineGlow(X));
  const BOOK = add(R.ruleBook(X));
  const v3 = V(0, 0, 0);
  // hold a prop in a hand: after the person is posed. toward = metres pulled to the camera
  const grip = (o, c, s = 'r', dx = 0, dy = 0, toward = 0.05, yaw = null, tilt = 0) => { o.visible = true; c.handWorld(s, o.position); v3.copy(cam.position).sub(o.position).setY(0).normalize(); o.position.addScaledVector(v3, toward); o.position.y += dy; o.position.x += v3.z * dx; o.position.z -= v3.x * dx; o.rotation.set(0, yaw ?? Math.atan2(v3.x, v3.z), tilt); };

  // set state every shot (the set's switches are sticky)
  const base = (o = {}) => (t) => { D.gantry(o.gantry !== false); D.crowd(o.crowd ?? 0.45); D.marshalFlag(o.flag === undefined ? null : o.flag); D.setLights(o.lights ?? 0); D.extras({ crew: o.crew !== false, guests: true }); D.rain.visible = true; D.rain.userData.level(o.rain ?? 0.75); const ck = o.clock ? (typeof o.clock === 'function' ? o.clock(t) : o.clock) : null; D.setClock(ck || '1:47', 'both'); };
  const cf = (t0, type, fn) => { const f = (s) => { const q = fn(t0 + s, s); return { p: W(...q.p), l: W(...q.l), fov: q.fov ?? 42, roll: q.roll || 0 }; }; f.sec = true; f.type = type; return f; };
  const P = (t0, type, camf, act, o = {}) => shot(t0, 'rain', Array.isArray(camf) ? camf : cf(t0, type, camf), (u, t) => act(t, u), { place: 'pits', noFit: true, dofType: type, pre: base(o), ...o });
  // held framing on a pits point
  const PH = (t0, tg, w, yaw, elev, fov, bursts, act, o = {}) => shot(t0, 'rain', hold(t0, { tg: W(...tg), w, yaw, elev, fov }, bursts.map(b => ({ ...b, ...(b.tg ? { tg: W(...b.tg) } : {}) })), { push: o.push ?? 0.004 }), (u, t) => act(t, u), { place: 'pits', noFit: true, pre: base(o), ...o });
  const st = (c, x, z, ry, pose, ex, t, o = {}) => c.place(cam, W(x, o.y ?? 0, z), ry, pose, ex, t, o);
  const count = (t, a, b, n0, n1) => Math.round(lerp(n0, n1, clamp((t - a) / (b - a))));

  // ================= 0 HOOK =================
  { const w = T(0, 'won'), a = T(0, 'on') - 0.05;
    const rx = (t) => -63 + 21 * t; const sx = (t) => -73 + 33 * t;
    P(0, 'fs', (t) => ({ p: [rx(t) + 9, 2.1, inZ(rx(t)) + 0.1 + 0.5 * ease(0.3, 1.2, t)], l: [rx(t) + 0.4, 0.62, inZ(rx(t)) - 0.6], fov: 42 }), (t) => { const x = rx(t);
      drive(RED, t, x, inZ(x), { v: 24, yaw: inYaw(x) * 1.6, steer: -0.35, ex: 'grin', spray: 0.8, tf: 7.3 }); drive(SIL, t, sx(t), -3.4, { v: 40, ex: 'angry', spray: 0.9 }); SIGN.visible = true; SIGN.scale.setScalar(1.5); SIGN.position.copy(W(-84, 0, 3.4)); SIGN.rotation.y = Math.PI / 2; }, { focusOn: RED.c, crowd: 0.8 });
    const r2 = (t) => (t - w - 0.05) * 12 + 0.6, s2 = (t) => (t - w) * 20 - 24;
    P(a, 'fs', (t) => ({ p: [r2(t) + 10.2, 2.9, 6.7], l: [r2(t) + 0.2, 0.55, 5.2], fov: 46 }), (t) => { const x = r2(t);
      drive(RED, t, x, 6.3, { v: 17, ex: t > w - 0.1 ? 'laugh' : 'grin', spray: 0.4, sit: t > w - 0.1 ? { hl: 'fist' } : {} }); drive(SIL, t, s2(t), -3.0, { v: 34, ex: 'angry' }); }, { focusOn: RED.c, dofType: 'ws', crowd: (t) => 0.5 + 0.5 * ease(w - 0.3, w + 0.2, t), flag: 'chequered', xf: true });
    fx(w + 0.08, 'sparkle', () => W(r2(w) - 0.3, 2.1, 6.6), 1.0); }

  // the red car parked in its box, crew round it, the countdown board in front
  const crewBox = (t, ex = 'focus', o = {}) => { st(CREW[0], 9.3, 7.7, 0.9, 'hold', ex, t, { calm: true }); st(CREW[1], 9.2, 10.6, 1.4, 'hips', ex, t, { calm: true }); st(CREW[2], 14.9, 11.5, -2.2, 'chin', ex, t, { calm: true }); boardMan(t, ex); };
  const boardMan = (t, ex) => st(CREW[3], 10.7, 11.5, 1.1, 'raise', ex, t, { still: true, hr: [0.36, 1.35, 0.3] });
  const lolli = (t, s, sub = '', bg = '#15151c', fg = '#ffd23a') => { LOLLI.userData.setText(String(s), sub, bg, fg); grip(LOLLI, CREW[3], 'r', 0.0, -0.1, 0.06, null, Math.sin(t * 3) * 0.02); };

  // ================= 1 STAKES =================
  { const a = TB(1) - 0.05, b = T(1, 'to') - 0.05, c = T(1, 'while') - 0.05;
    PH(a, [11.9, 1.45, 5.3], 2.5, 24, 5, 36, [{ T: T(1, 'ordered') - a - 0.1, f: 20, w: 1.95 }], (t) => { const k = ease(T(1, 'ordered') - 0.15, T(1, 'ordered') + 0.15, t); st(BOSS, 11.6, 5.3, 0.3, k > 0.5 ? 'point' : 'hips', 'angry', t, {}); st(MATE, 13.0, 5.0, 0.0, 'hold', 'worried', t, {}); drive(SIL, t, (t - a) * 50 - 30, -4, { v: 50 }); }, { focusOn: BOSS, xf: true });
    P(b, 'fs', (t, s) => ({ p: [18.6 - s * 0.7, 2.0 - s * 0.1, 6.5 + s * 0.2], l: [12.2, 1.2, 9.8], fov: 40 }), (t) => { drive(RED, t, 12, 9.6, { v: 0, lamp: t, ex: [[0, 'bored'], [T(1, 'ten') - 0.1, 'angry']], sit: { look: Math.sin((t - b) * 2.2) * 0.35 } }); crewBox(t); lolli(t, count(t, T(1, 'still'), c + 0.3, 10, 6)); }, { focusOn: RED.c });
    P(c, 'fs', (t, s) => { const x = -34 + 30 * s; return { p: [x + 6.4 - s * 0.8, 1.5, -1.4], l: [x + 0.4, 0.95, -3.7], fov: 42 }; }, (t) => { const s = t - c; drive(SIL, t, -34 + 30 * s, -4, { v: 42, ex: 'focus', yaw: Math.sin(s * 2.4) * 0.03, steer: Math.sin(s * 2.4) * 0.12, sit: { lean: 0.03 } }); drive(GRN, t, -52 + 28 * s, -6.6, { v: 40 }); }, { focusOn: SIL.c, crowd: 0.8, xf: true }); }

  // ================= 2 CRIME =================
  { const a = TB(2) - 0.05, m = T(2, 'Michael') - 0.06, o = T(2, 'overtook') - 0.25, w = T(2, 'while') - 0.05, n = T(2, 'and') - 0.05;
    P(a, 'ws', (t, s) => { const x = -44 + 22 * s; return { p: [x + 14 - s * 1.6, 4.4 - s * 0.9, 0.3], l: [x + 1, 0.3, -3.5], fov: 44 }; }, (t) => { const x = -44 + 22 * (t - a); drive(BLU, t, x + 2.0, -4.3, { v: 36 }); drive(RED, t, x - 4.6, -2.0, { v: 36, spray: 0.7 }); drive(YEL, t, x - 12, -5.4, { v: 36 }); }, { crowd: 0.5, xf: true, rain: 1 });
    P(m, 'ms', (t, s) => { const x = -26 + 26 * s; return { p: [x + 4.3 - s * 0.35, 1.45, -0.5], l: [x + 0.1, 1.06, -2.1], fov: 36 }; }, (t) => { const s = t - m; drive(RED, t, -26 + 26 * s, -2.2, { v: 40, ex: [[0, 'focus'], [T(2, 'Schumacher') + 0.1, 'smug']] }); drive(YEL, t, -40 + 26 * s, -5.6, { v: 40 }); }, { focusOn: RED.c });
    const ox = (t) => -32 + 28 * (t - o), pass = (t) => lerp(-5.6, 3.6, ease(o + 0.05, w + 0.1, t));
    P(o, 'fs', (t, s) => ({ p: [ox(t) + 11.5, 2.7, -2.2], l: [ox(t) + 0.6, 0.7, -3.2], fov: 42 }), (t) => { drive(BLU, t, ox(t), -5.0, { v: 38, ex: pass(t) > 0 ? 'shock' : 'focus', sit: { look: pass(t) > 0 ? 0.4 : 0 } }); drive(RED, t, ox(t) + pass(t), -1.5, { v: 42, ex: 'grin', yaw: Math.sin((t - o) * 2.4) * 0.05 }); }, { flag: 'yellow', crowd: 0.7 });
    PH(w, [-22.2, 1.62, -9.6], 2.7, 34, 0, 40, [{ T: T(2, 'yellow') - w - 0.05, f: 16, w: 2.3 }], (t) => { drive(GRN, t, -40 + 40 * (t - w), -5.8 - 0.6, { v: 0.1 }); GRN.g.visible = GRN.h.visible = GRN.c.root.visible = false; st(RUN, -22.4, -9.6, 0.5, 'raise', 'shock', t, { still: true, hr: [0.42 + Math.sin(t * 10) * 0.12, 1.8, 0.2] }); FY.userData.update(t); grip(FY, RUN, 'r', 0, -0.05, 0.05, null, -0.25 + Math.sin(t * 10) * 0.3); }, { flag: 'yellow', crowd: 0.6, focusOn: RUN });
    P(n, 'ms', (t, s) => { const x = -30 + 24 * s; return { p: [x + 4.6 - s * 0.4, 1.6, -3.0], l: [x + 0.1, 1.14, -4.7], fov: 38 }; }, (t) => { const s = t - n; drive(BLU, t, -30 + 24 * s, -5, { v: 36, ex: t > T(2, 'not') - 0.1 ? 'angry' : 'shock', sit: { hr: 'fist' } }); drive(YEL, t, -45 + 24 * s, -2, { v: 36 }); }, { flag: 'yellow', focusOn: BLU.c }); }

  // ================= 3 RAIN =================
  { const a = TB(3) - 0.05, b = T(3, 'cars') - 0.1, e = T(3, 'everywhere') - 0.15, c = T(3, 'and') - 0.05, d = T(3, 'For') - 0.05;
    P(a, 'ws', (t, s) => ({ p: [-4 + s * 3, 1.6, 0.9], l: [-30, 0.5, -3.6], fov: 42 }), (t) => { const s = t - a; drive(RED, t, -30 + 17 * s, -3.9, { v: 38 }); drive(BLU, t, -41 + 18 * s, -1.4, { v: 38 }); drive(GRN, t, -50 + 20 * s, -5.6, { v: 38 }); }, { rain: 1, crowd: 0.5, xf: true, lights: 0 });
    const spin = (t0, t1, n) => (t) => { const k = clamp((t - t0) / (t1 - t0)); return n * Math.PI * 2 * (1 - (1 - k) ** 2); }, sl = (t0, x0, d, L) => (t) => { const k = clamp((t - t0) / d); return x0 + L * (1 - (1 - k) ** 2); };
    const s1 = spin(b - 0.15, e + 0.5, 1.75), x1 = sl(b - 0.15, -24, e + 0.65 - b, 26);
    P(b, 'fs', (t, s) => ({ p: [x1(t) + 8.2, 3.5, 1.6], l: [x1(t), 0.7, -3.9], fov: 44 }), (t) => { drive(YEL, t, x1(t), -3.6 - (t - b) * 0.9, { v: 14, yaw: s1(t), steer: 0.4, ex: 'shock', dist: 0, sit: { hl: 'up' } }); drive(BLU, t, -44 + 26 * (t - b), 0.6, { v: 34, ex: 'shock' }); }, { rain: 1, flag: 'yellow', crowd: 0.8 });
    fx(b + 0.12, 'smoke', () => W(x1(b + 0.12) - 1.5, 0.1, -2.2), 0.7); fx(b + 0.55, 'smoke', () => W(x1(b + 0.55) + 1.8, 0.1, -3.4), 0.7);
    const s2 = spin(e - 0.3, c + 0.2, 1.3), x2 = sl(e - 0.3, 6, c - e + 0.5, 17), s3 = spin(e - 0.1, c + 0.3, -1.1), x3 = sl(e - 0.1, -2, c - e + 0.4, 17);
    P(e, 'ws', (t, s) => ({ p: [36 - s * 1.5, 4.0, -2.0], l: [20, 0.3, -4.4], fov: 44 }), (t) => { drive(GRN, t, x2(t), -6.2, { v: 12, yaw: -s2(t), dist: 0, ex: 'shock', sit: { hl: 'up', hr: 'up' } }); drive(SIL, t, x3(t) - 4, -1.8, { v: 12, yaw: s3(t), dist: 0, ex: 'shock' }); drive(YEL, t, 25.5, -7.6, { v: 0, yaw: 2.4, ex: 'sad' }); }, { rain: 1, flag: 'yellow', crowd: 0.8 });
    fx(e + 0.2, 'smoke', () => W(x2(e + 0.2) + 1, 0.1, -4.6), 0.7); fx(e + 0.5, 'smoke', () => W(x3(e + 0.5) - 3, 0.1, -0.8), 0.7);
    PH(c, [12.1, 1.5, 5.3], 2.7, 14, 4, 38, [{ T: T(3, 'nobody') - c, f: 22, w: 2.25 }], (t) => { const k = t > T(3, 'nobody') - 0.05; st(BOSS, 11.5, 5.4, 0.25, k ? 'shrug' : 'chin', k ? 'worried' : 'sceptical', t, {}); st(MATE, 12.75, 5.2, -0.2, k ? 'shrug' : 'hold', 'surprised', t, {}); drive(RED, t, -36 + 48 * (t - c), -3.4, { v: 48 }); }, { focusOn: BOSS });
    P(d, 'ms', (t, s) => { const x = -34 + 27 * s; return { p: [x + 5.4 - s * 0.6, 1.6, -4.7 + s * 0.9], l: [x + 0.2, 1.0, -3.0], fov: 38 }; }, (t) => { const s = t - d; drive(RED, t, -34 + 27 * s, -3.0, { v: 40, ex: [[0, 'focus'], [T(3, 'just') - 0.1, 'happy']], yaw: Math.sin(s * 2) * 0.03, steer: Math.sin(s * 2) * 0.1 }); drive(BLU, t, -54 + 26 * s, -5.8, { v: 40 }); }, { rain: 1, crowd: 0.7, focusOn: RED.c, clock: (t) => `0:${String(count(t, d, T(3, 'racing'), 0, 30)).padStart(2, '0')}` }); }

  // ================= 4 THE NOTE =================
  { const a = TB(4) - 0.05, g = T(4, 'gets') - 0.1, n = T(4, 'Ten') - 0.08;
    P(a, 'fs', (t, s) => { const x = 2.2 + 3.4 * Math.min(s, 1.9); return { p: [x + 4.8, 1.75, 7.4], l: [x + 0.2, 1.3, 6.3], fov: 40 }; }, (t) => { const s = t - a, x = 2.2 + 3.4 * Math.min(s, 1.9); RUN.root.visible = true; st(RUN, x, 6.4, Math.PI / 2, 'run', 'shock', t, { dir: 0, hr: [0.42, 1.7, 0.3], still: true }); NOTE.userData.tear(0); NOTE.userData.stamp(false); grip(NOTE, RUN, 'r', 0, 0.2, 0.06, null, Math.sin(t * 12) * 0.08); st(CREW[1], 2.6, 9.4, 0.3, 'point', 'surprised', t, {}); st(CREW[0], 1.2, 9.2, 0.6, 'hips', 'surprised', t, {}); }, { focusOn: RUN, xf: true });
    PH(g, [12.0, 1.5, 5.5], 2.7, 16, 4, 38, [], (t) => { const k = ease(g, g + 0.45, t); st(BOSS, 11.3, 5.4, 0.7, 'hold', 'surprised', t, { hr: [0.36, 1.2, 0.36] }); st(RUN, lerp(13.3, 12.75, k), 5.7, -0.7, 'offer', 'worried', t, { still: true, hl: [-0.5, 1.3, 0.35] }); st(MATE, 14.1, 4.9, -0.4, 'hold', 'worried', t, {}); NOTE.userData.tear(0); NOTE.userData.stamp(false); grip(NOTE, RUN, 'l', 0, 0.16, 0.1); NOTE.scale.setScalar(0.85); }, { focusOn: BOSS });
    PH(n, [11.75, 1.42, 5.6], 2.0, 10, 3, 36, [{ T: T(4, 'penalty') - n - 0.05, f: 14, w: 1.6 }], (t) => { const p = t > T(4, 'penalty') - 0.05; st(BOSS, 11.3, 5.4, 0.35, 'offer', p ? 'shock' : 'surprised', t, { still: true, k: 0.2, hr: [0.42, 1.22, 0.36], hl: [-0.2, 1.1, 0.3] }); st(MATE, 12.55, 5.0, -0.2, 'hold', p ? 'shock' : 'worried', t, {}); NOTE.scale.setScalar(1.05); grip(NOTE, BOSS, 'r', 0.02, 0.02, 0.16, null, Math.sin(t * 5) * 0.02); }, { focusOn: BOSS, glide: true });
    fx(T(4, 'penalty') + 0.03, 'impact', () => W(12.6, 1.95, 6.0), 0.5); }

  // ================= 5 WHAT DOES IT MEAN =================
  { const a = TB(5) - 0.05, w = T(5, 'What') - 0.12, d = T(5, 'Do') - 0.06, o = T(5, 'or') - 0.05, s0 = T(5, 'sit') - 0.1;
    PH(a, [12.1, 1.45, 5.4], 2.4, -8, 4, 38, [], (t) => { st(BOSS, 11.5, 5.4, 0.1, 'offer', 'sceptical', t, { k: 0.15, still: true, hr: [0.32, 1.2, 0.36], hl: [-0.2, 1.08, 0.3] }); st(MATE, 12.75, 5.2, -0.4, 'lean', 'sceptical', t, {}); NOTE.scale.setScalar(0.85); const fl = ease(T(5, 'doesn\'t') - 0.1, T(5, 'doesn\'t') + 0.4, t); grip(NOTE, BOSS, 'r', 0, 0.02, 0.14); NOTE.rotation.z = Math.PI * 2 * 0 + Math.sin(fl * Math.PI) * 0.5; }, { focusOn: BOSS, glide: true });
    PH(w, [11.6, 1.56, 5.4], 1.65, 12, 3, 36, [], (t) => { st(BOSS, 11.5, 5.4, 0.1, 'shrug', 'angry', t, { still: false }); st(MATE, 12.75, 5.2, -0.4, 'hold', 'worried', t, {}); NOTE.scale.setScalar(0.7); grip(NOTE, BOSS, 'r', 0, 0.12, 0.05); }, { focusOn: BOSS, glide: true, dofType: 'cu' });
    PH(d, [12.4, 1.78, 5.5], 2.9, 4, 3, 38, [{ T: T(5, 'ten') - d - 0.1, f: 16, w: 2.45 }], (t) => { const k = ease(T(5, 'add') - 0.2, T(5, 'add') + 0.15, t); st(MATE, 12.9, 5.4, 0.0, 'raise', 'surprised', t, { still: true, hr: [0.36, 1.18 + 0.1 * k, 0.34], hl: [-0.34, 1.0, 0.1] }); st(BOSS, 11.75, 5.1, 0.4, 'chin', 'sceptical', t, {}); const tm = t > T(5, 'ten') - 0.03; PB.userData.setText(tm ? '1:47:12' : '1:47:02', tm ? '+10 SECONDS?' : 'HIS TIME', tm ? '#7a1016' : '#15151c'); grip(PB, MATE, 'r', -0.32, 0.0, -0.5); }, { focusOn: MATE });
    P(o, 'fs', (t, s) => ({ p: [17.6 - s * 0.35, 2.2, 6.6 + s * 0.15], l: [12.4, 1.0, 9.3], fov: 42 }), (t) => { const k = ease(o - 0.3, s0, t), x = lerp(4.5, 12, 1 - (1 - k) ** 2), z = lerp(6.8, 9.6, ease(4.5, 10, x)); drive(RED, t, x, z, { v: 6 * (1 - k), yaw: -0.3 * (1 - ease(6.5, 12, x)), steer: -0.25 * (1 - k), brake: k > 0.6 ? 1 : 0, ex: t > s0 ? 'bored' : 'sceptical', spray: 0.2, sit: t > s0 ? { look: 0.3 } : {} }); st(CREW[1], 9.9, 11.1, 1.2, 'shrug', 'worried', t, {}); st(CREW[2], 14.9, 11.5, -2.2, 'shrug', 'worried', t, {}); }, { focusOn: RED.c }); }

  // ================= 6 THE RISK =================
  { const a = TB(6) - 0.05, b = T(6, 'Pulling') - 0.06;
    P(a, 'ws', (t, s) => { const x = -30 + 26 * s; return { p: [x + 9.6, 3.1 + s * 0.2, 0.4], l: [x - 1.5, 0.75, -2.7], fov: 42 }; }, (t) => { const s = t - a; drive(RED, t, -30 + 26 * s, -2.4, { v: 38, ex: 'smug', spray: 0.5 }); drive(SIL, t, -56 + 26 * s, -5.0, { v: 38, ex: 'angry' }); PB.visible = false; st(MATE, 0, 0, 0, 'idle', 'neutral', t); MATE.root.visible = false; }, { crowd: 0.7, xf: true, clock: '+0:22', focusOn: RED.c });
    PH(b, [12.25, 1.78, 5.4], 2.95, 10, 3, 38, [{ T: T(6, 'nearly') - b, f: 18, w: 2.55 }], (t) => { const k = t > T(6, 'nearly') - 0.05; PB.userData.setText(k ? '-30' : '+22', k ? 'IF HE STOPS' : 'SECONDS AHEAD', k ? '#7a1016' : '#0e5a34'); st(MATE, 12.9, 5.4, -0.1, 'raise', k ? 'shock' : 'happy', t, { still: true, hr: [0.36, 1.26, 0.34], hl: [-0.34, 1.0, 0.1] }); grip(PB, MATE, 'r', -0.32, 0, -0.5); st(BOSS, 11.65, 5.25, 0.35, k ? 'head' : 'hips', k ? 'shock' : 'sceptical', t, {}); drive(RED, t, -20 + 46 * (t - b), -3.4, { v: 46 }); }, { focusOn: MATE }); }

  // ================= 7 THE WAIT AND THE CALL =================
  { const a = TB(7) - 0.05, b = T(7, 'One') - 0.06, c = T(7, 'Then') - 0.06, k0 = T(7, 'Come') - 0.18, dn = T(7, 'now') - 0.1;
    const tap = (t) => Math.max(0, Math.sin(t * 11)) * 0.05;
    PH(a, [12.2, 1.2, 5.3], 3.0, 6, 3, 40, [], (t) => { st(BOSS, 11.55, 5.4, 0.1, 'hips', 'bored', t, { fr: [0.13, 0.05 + tap(t), 0.08] }); st(MATE, 12.75, 5.3, -0.1, 'chin', 'worried', t, { fr: [0.13, 0.05 + tap(t + 0.2), 0.08] }); st(CREW[0], 13.9, 5.2, -0.3, 'hold', 'worried', t, {}); }, { xf: true, focusOn: BOSS });
    P(b, 'fs', (t, s) => ({ p: [6.1 + s * 0.25, 2.75 - s * 0.1, 9.6], l: [6.2, 0.95, -1.5], fov: 44 }), (t) => { const p = T(7, 'goes') + 0.12, x = 6 + 22 * (t - p); drive(RED, t, x, -1.9, { v: 46, ex: 'focus' }); drive(BLU, t, x + 15, -5.4, { v: 40 }); const lk = ease(-2, 14, x), ry = Math.PI + lerp(0.7, -0.7, lk); [[BOSS, 5.35, 'surprised'], [MATE, 7.15, 'shock']].forEach(([c, x, ex], i) => st(c, x, 4.9, ry, i ? 'head' : 'hips', ex, t, { still: true })); }, { crowd: 0.9, clock: '1:48', dofType: 'ws', crew: false });
    PH(c, [12.22, 1.78, 5.4], 2.9, 6, 4, 38, [{ T: T(7, 'last') - c - 0.1, f: 20, w: 2.6 }], (t) => { const l = t > T(7, 'last') - 0.1; PB.userData.setText('LAST', 'LAP', '#7a1016', '#dfe0e4'); st(MATE, 12.7, 5.3, -0.1, 'raise', l ? 'shock' : 'worried', t, { still: true, hr: [0.34, lerp(0.9, 1.26, ease(T(7, 'last') - 0.3, T(7, 'last') + 0.05, t)), 0.32] }); grip(PB, MATE, 'r', -0.42, 0, -0.5); st(BOSS, 11.4, 5.4, 0.25, t > T(7, 'call') - 0.1 ? 'cover' : 'chin', l ? 'angry' : 'worried', t, { hr: t > T(7, 'call') - 0.1 ? [0.27, 1.55, 0.2] : undefined, hl: t > T(7, 'call') - 0.1 ? [-0.25, 0.98, 0] : undefined }); }, { focusOn: BOSS, crowd: 0.8 });
    PH(k0, [11.5, 1.6, 5.4], 1.55, 14, 1, 36, [{ T: 0.7, f: 12, w: 1.25 }], (t) => { st(BOSS, 11.4, 5.4, 0.25, 'wave', 'angry', t, { still: true, hl: [-0.24, 1.5, 0.2], hr: [0.46 + Math.sin(t * 13) * 0.1, 1.62, 0.32] }); st(MATE, 12.75, 5.0, -0.1, 'cheer', 'shock', t, { still: true }); }, { focusOn: BOSS, glide: true, dofType: 'cu' });
    P(dn, 'ms', (t, s) => { const x = -84 + 24 * s; return { p: [x + 4.2 - s * 0.6, 1.5, 0.4], l: [x + 0.1, 1.08, -1.0], fov: 36 }; }, (t) => { const s = t - dn; drive(RED, t, -84 + 24 * s, -1.2, { v: 40, ex: 'shock', sit: { look: 0.15 } }); }, { focusOn: RED.c, crowd: 0.8 }); }

  // ================= 8 INTO THE PITS =================
  { const a = TB(8) - 0.05, b = T(8, 'He', 2) - 0.06, c = T(8, 'stops') - 0.35, d = T(8, 'sits') - 0.1;
    const x8 = (t) => -69 + 20 * (t - a);
    P(a, 'ws', (t, s) => { const x = x8(t); return { p: [x - 9.5 + s * 0.4, 3.9 + s * 0.2, inZ(x - 2) - 0.4], l: [x + 7, 0.6, inZ(x + 2) - 2.0], fov: 46 }; }, (t) => { const x = x8(t); drive(RED, t, x, inZ(x), { v: 22, yaw: inYaw(x) * 1.2, steer: -0.3, spray: 0.35, ex: 'focus' }); SIGN.visible = true; SIGN.position.copy(W(-34, 0, 3.3)); SIGN.rotation.y = -Math.PI / 2; SIGN.visible = false; }, { crowd: 0.8, flag: 'chequered', xf: true });
    const xc = (t) => -17 + 6.5 * (t - b);
    P(b, 'fs', (t, s) => ({ p: [xc(t) + 5.6 - s * 0.8, 1.55, 8.7 - s * 0.3], l: [xc(t) + 0.3, 1.0, 6.2], fov: 40 }), (t) => { drive(RED, t, xc(t), 6.2, { v: 7, ex: 'bored', spray: false, sit: { look: 0.2 + Math.sin((t - b) * 2.5) * 0.3 } }); drive(SIL, t, -70 + 40 * (t - b), -4, { v: 40 }); }, { focusOn: RED.c });
    const sx = (t) => { const k = clamp((t - c + 0.2) / (T(8, 'garage') - c + 0.15)); return lerp(3.5, 12, 1 - (1 - k) ** 2); };
    P(c, 'fs', (t, s) => ({ p: [18.4 - s * 0.9, 2.3 - s * 0.15, 6.4 + s * 0.2], l: [12.6, 1.05, 9.4], fov: 42 }), (t) => { const x = sx(t), z = lerp(6.6, 9.6, ease(3.5, 10, x)); drive(RED, t, x, z, { v: 5, yaw: -0.32 * (1 - ease(6, 11.6, x)), brake: 1, ex: 'worried', spray: false }); st(CREW[0], 9.5, 10.5, 1.2, 'wave', 'focus', t, {}); st(CREW[2], 15.2, 11.6, -2.0, 'wave', 'shock', t, {}); boardMan(t, 'focus'); lolli(t, 'STOP', '', '#b81f26', '#dfe0e4'); }, { crowd: 0.7 });
    fx(T(8, 'garage') + 0.1, 'steam', () => W(10.3, 0.8, 9.0), 1.0);
    P(d, 'ms', (t, s) => ({ p: [17.4 - s * 0.6, 1.85, 6.9 + s * 0.2], l: [12.2, 1.3, 9.85], fov: 38 }), (t) => { drive(RED, t, 12, 9.6, { v: 0, lamp: t, ex: t > T(8, 'seconds') - 0.1 ? 'pain' : 'bored', sit: { look: Math.sin((t - d) * 2.6) * 0.3, hl: [-0.3, 1.0 + Math.max(0, Math.sin(t * 12)) * 0.05, 0.5] } }); crewBox(t, 'worried'); lolli(t, count(t, T(8, 'ten') + 0.1, TB(9), 10, 6)); }, { focusOn: RED.c, glide: true }); }

  // ================= 9 THE RIVAL FINISHES =================
  { const a = TB(9) - 0.05, b = T(9, 'and') - 0.05, L = T(9, 'line'), c = T(9, 'But') - 0.05;
    P(a, 'fs', (t, s) => { const x = -84 + 27 * s; return { p: [x + 8.2 - s * 0.9, 1.9, -0.6], l: [x + 0.4, 0.9, -3.3], fov: 42 }; }, (t) => { const s = t - a; drive(SIL, t, -84 + 27 * s, -3.4 + 1.2 * (1 - ease(0, 1.2, s)), { v: 45, yaw: -0.05 + 0.22 * (1 - ease(0, 1.1, s)), steer: 0.2 * (1 - ease(0, 1, s)), ex: 'focus', sit: { lean: 0.04 } }); }, { focusOn: SIL.c, crowd: 0.9, flag: 'chequered', xf: true });
    const xl = (t) => (t - L) * 19 + 1;
    P(b, 'fs', (t, s) => ({ p: [Math.max(9.5, xl(t) + 8.5), 1.55, -5.8], l: [Math.max(0.5, xl(t) + 0.5), 1.0, -3.4], fov: 44 }), (t) => { drive(SIL, t, xl(t), -3.2, { v: 42, ex: t > L ? 'laugh' : 'focus', sit: t > L ? { hl: 'fist', hr: 'fist' } : {} }); }, { crowd: 1, flag: 'chequered' });
    fx(L + 0.05, 'smoke', () => W(1.6, 0.1, -1.8), 0.7);
    P(c, 'ms', (t, s) => { const x = 18 + 13 * s; return { p: [x + 4.3 - s * 0.4, 1.55, -1.6], l: [x + 0.1, 1.12, -3.0], fov: 36 }; }, (t) => { const s = t - c, k = T(9, 'second') - 0.15; PB.visible = false; drive(SIL, t, 18 + 13 * s, -3.2, { v: 18, ex: [[0, 'laugh'], [T(9, 'only') - 0.1, 'surprised'], [k, 'shock']], sit: t < T(9, 'only') ? { hl: 'fist', hr: 'fist' } : { hl: 'up', hr: 'up' } }); }, { crowd: 0.9, focusOn: SIL.c, clock: '1:49' }); }

  // ================= 10 MYSTERY + 11 YOU SEE =================
  const parked = (t, ex = 'smug', o = {}) => { drive(RED, t, 12, 9.6, { v: 0, lamp: t, ex, ...o }); };
  { const a = TB(10) - 0.05, y = TB(11) - 0.05, rb = T(11, 'The', 3) - 0.05, s1 = T(11, 'it\'s') - 0.06, an = T(11, 'And', 2) - 0.08;
    P(a, 'ms', (t, s) => { const k = ease(0.5, 2.6, s); return { p: [lerp(16.2, 18.2, k), lerp(1.75, 3.5, k), lerp(7.3, 5.6, k)], l: [lerp(12.6, 11.9, k), lerp(1.25, 0.95, k), lerp(9.7, 9.5, k)], fov: 40 }; }, (t) => { parked(t, [[0, 'sceptical'], [T(10, 'left') - 0.1, 'smug']], { sit: { hl: 'wheel', look: 0.2 } }); st(CREW[1], 9.9, 11.1, 1.2, 'shrug', 'sceptical', t, {}); st(CREW[2], 14.9, 11.5, -2.2, 'chin', 'sceptical', t, {}); st(CREW[0], 9.3, 7.6, 0.9, 'chin', 'sceptical', t, {}); }, { focusOn: RED.c, xf: true, crowd: 0.6 });
    // money shot: high oblique, the line lights up across the track
    const kt = (t) => ease(T(11, 'across') - 0.75, T(11, 'track') + 0.15, t), kp = (t) => ease(T(11, 'across', 2) + 0.35, T(11, 'pit') + 0.25, t), hi = (t, s) => ({ p: [lerp(-15, -12, ease(0, 5, s)), lerp(13.5, 12.5, ease(0, 5, s)), lerp(-12, -9, ease(0, 5, s))], l: [0.6, 0, lerp(0.0, 1.2, ease(0, 5, s))], fov: 39 });
    P(y, 'ews', (t, s) => { const q = hi(t, s); return q; }, (t) => { GLOW.visible = true; GLOW.position.copy(W(0, 0, 0)); GLOW.userData.set(kt(t), 0, 0.6 + 0.4 * ease(T(11, 'line') - 0.2, T(11, 'line'), t), t); parked(t); drive(SIL, t, -26 + 22 * (t - y), -4.6, { v: 30 }); drive(BLU, t, -48 + 22 * (t - y), -1.8, { v: 30 }); }, { crowd: 0.6, xf: true, gantry: false, rain: 0.3 });
    PH(rb, [11.6, 1.4, 5.7], 1.42, 6, 6, 36, [], (t) => { const k = ease(rb - 0.1, rb + 0.35, t), y = lerp(0.6, 0.92, k); OFF[0].place(cam, W(11.6, 0, 5.3), 0.1, 'offer', 'smug', t, { still: true, k: 0, hl: [-0.36, y, 0.4], hr: [0.36, y, 0.4] }); BOOK.visible = true; BOOK.position.copy(W(11.64, y - 0.02, 5.68)); BOOK.rotation.set(-0.12, 0.1, 0); BOOK.scale.setScalar(1.15); }, { focusOn: OFF[0], dofType: 'fs' });
    P(s1, 'ews', (t, s) => { const k = ease(0, 2.6, s); return { p: [lerp(-11.5, -9.5, k), lerp(9.5, 7.5, k), lerp(-8, 1.5, k)], l: [1.2, 0, lerp(0, 6.6, k)], fov: 46 }; }, (t) => { GLOW.visible = true; GLOW.position.copy(W(0, 0, 0)); GLOW.userData.set(1, kp(t), 1, t); parked(t); }, { crowd: 0.7, gantry: false, rain: 0.3 });
    fx(T(11, 'pit') + 0.1, 'sparkle', () => W(0, 0.6, 8), 2.2);
    const x4 = (t) => { const k = clamp((t - an) / (T(11, 'past') + 0.1 - an)); return lerp(-9, 12, 1 - (1 - k) ** 1.7); };
    P(an, 'ws', (t, s) => { const k = ease(0, 1.8, s); return { p: [lerp(18.5, 19.4, k), lerp(3.6, 3.0, k), lerp(5.4, 6.0, k)], l: [lerp(2.5, 10.6, k), lerp(0.4, 0.8, k), lerp(7.4, 9.0, k)], fov: 44 }; }, (t) => { const x = x4(t), z = lerp(6.4, 9.6, ease(2.5, 9.5, x)); GLOW.visible = true; GLOW.position.copy(W(0, 0, 0)); GLOW.userData.set(1, 1, 0.9, t); drive(RED, t, x, z, { v: 9, yaw: -0.36 * (ease(1.5, 4, x) - ease(7, 11.6, x)), ex: t > T(11, 'past') ? 'grin' : 'focus', spray: false }); st(CREW[2], 15.4, 11.7, -2.0, 'cheer', 'happy', t, {}); st(CREW[1], 9.9, 11.3, 1.4, 'cheer', 'happy', t, {}); }, { crowd: 0.7, focusOn: null });
    fx(T(11, 'past') + 0.05, 'sparkle', () => W(12, 1.9, 9.6), 1.2); }

  // ================= 12 SENT TO YOUR ROOM =================
  { const HU = H.userData, a = TB(12) - 0.05, b = T(12, 'and') - 0.06, land = T(12, 'line') + 0.02;
    const SH = (t0, base, bursts, act, o = {}) => shot(t0, 'in', hold(t0, { ...base, tg: WH(...base.tg) }, bursts, { push: o.push ?? 0.004 }), (u, t) => act(t, u), { place: 'stairs', noFit: true, ...o });
    const kid = (t, s, ex, pose = 'walk', o = {}) => { const p = X.wp(H, HU.climb(s)); KID.root.visible = true; KID.place(cam, p, 0, pose, ex, t, { still: true, dir: 0, dist: s * 0.42 / 0.7, ...o }); };
    SH(a, { tg: [0.1, 1.05, 0.0], w: 2.9, yaw: 52, elev: 10, fov: 40 }, [], (t) => { HU.lineLevel(0.3); kid(t, lerp(0.1, 2.9, clamp((t - a) / (b - a))), 'angry', 'walk', { hl: [-0.24, 0.72, 0.1], hr: [0.24, 0.72, 0.1] }); MUM.place(cam, WH(0.55, 0, -1.25), 0.4, 'pointup', 'angry', t, {}); }, { xf: true, focusOn: KID });
    SH(b, { tg: [0.1, 1.6, 1.25], w: 2.6, yaw: 56, elev: 9, fov: 40 }, [], (t) => { const s = 3 + 2 * ease(b, land, t); HU.lineLevel(0.3 + 0.7 * ease(land - 0.2, land + 0.1, t)); const on = t > land; kid(t, on ? 5 : s, on ? 'laugh' : 'surprised', on ? 'cheer' : 'walk', on ? {} : { hl: [-0.24, 0.72, 0.1], hr: [0.24, 0.72, 0.1] }); MUM.place(cam, WH(0.55, 0, -1.25), 0.4, 'hips', on ? 'shock' : 'angry', t, {}); }, { focusOn: KID, glide: true });
    fx(land + 0.06, 'sparkle', () => WH(0.45, 2.2, 1.35), 0.8); fx(land + 0.2, 'sparkle', () => WH(0.3, 2.4, 2.1), 0.7); }

  // ================= 13 THE PROTEST =================
  const OU = O.userData, OH = (t0, base, bursts, act, o = {}) => shot(t0, 'in', hold(t0, { ...base, tg: WO(...base.tg) }, bursts.map(b => ({ ...b, ...(b.tg ? { tg: WO(...b.tg) } : {}) })), { push: o.push ?? 0.004 }), (u, t) => act(t, u), { place: 'office', noFit: true, ...o });
  const off = (i, t, pose, ex, o = {}) => { const m = OU.marks[o.front ? 'front' : 'off'][i]; OFF[i].place(cam, WO(m.x + (o.dx || 0), 0, m.z + (o.dz || 0)), o.ry ?? 0, pose, ex, t, o); };
  { const a = TB(13) - 0.05, h = T(13, 'He') - 0.15, b = T(13, 'But') - 0.05, c = T(13, 'They') - 0.05;
    P(a, 'fs', (t, s) => { const x = -13 + 2.0 * s; return { p: [x + 5.0 - s * 0.5, 1.7, 7.8], l: [x, 1.3, 7.2], fov: 42 }; }, (t) => { const x = -13 + 2.0 * (t - a), d = 2 * (t - a); for (const [c, dx, dz, ex] of [[RB, 0, 0, 'angry'], [RC[0], -1.3, -1.15, 'angry'], [RC[1], -1.4, 1.1, 'angry']]) c.place(cam, W(x + dx, 0, 7.2 + dz), Math.PI / 2, 'walk', ex, t, { dir: 0, dist: d + dx * 0.2, still: true, hr: [0.42, 1.55 + Math.abs(Math.sin(t * 9 + dx)) * 0.15, 0.3] }); }, { focusOn: RB, xf: true });
    PH(h, [-9.6, 1.58, 7.4], 1.75, 82, 2, 36, [{ T: T(13, 'penalty') - h - 0.1, f: 12, w: 1.4 }], (t) => { const k = t - h; RB.place(cam, W(-9.7, 0, 7.4), Math.PI / 2, 'slam', 'angry', t, { still: false, k: clamp((t - T(13, 'never') + 0.3) / 0.6) * 0.99, hr: [0.42 + Math.sin(t * 12) * 0.06, 1.45, 0.4] }); RC[0].place(cam, W(-10.8, 0, 6.6), Math.PI / 2, 'cheer', 'angry', t, {}); RC[1].place(cam, W(-10.9, 0, 8.3), Math.PI / 2, 'hips', 'angry', t, {}); }, { focusOn: RB, dofType: 'cu', glide: false });
    const tm = (t) => { const s = t < T(13, 'had') ? 0 : lerp(0, 25 * 60, ease(T(13, 'had'), T(13, 'twenty') + 0.25, t)); const over = lerp(0, 6 * 60, clamp((t - c) / (T(13, 'one') + 0.05 - c))); return Math.min(31 * 60, t < c ? s : 25 * 60 + over); }, fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    OH(b, { tg: [0.12, 1.55, -1.7], w: 2.9, yaw: 5, elev: 4, fov: 40 }, [{ T: T(13, 'twenty') - b - 0.05, f: 22, w: 2.5, tg: [0.12, 1.7, -1.8] }], (t) => { OU.setClock(fmt(tm(t)), 0); off(0, t, 'chin', 'sceptical'); off(1, t, 'hold', 'focus'); off(2, t, 'offer', 'worried', { k: 0.3 }); NOTE.scale.setScalar(0.7); NOTE.userData.stamp(false); NOTE.userData.tear(0); grip(NOTE, OFF[1], 'r', -0.1, 0.05, 0.1); }, { xf: true });
    OH(c, { tg: [0.12, 1.75, -1.9], w: 2.7, yaw: -6, elev: 3, fov: 40 }, [{ T: T(13, 'thirty') - c - 0.05, f: 14, w: 2.4 }], (t) => { const k = t > T(13, 'thirty') - 0.05; OU.setClock(fmt(tm(t)), 1); off(0, t, k ? 'head' : 'chin', k ? 'shock' : 'surprised'); off(1, t, k ? 'cover' : 'hold', k ? 'shock' : 'surprised', { ry: k ? 0 : 0.3 }); off(2, t, k ? 'head' : 'offer', k ? 'shock' : 'worried', {}); }, { glide: true });
    fx(T(13, 'one') + 0.03, 'impact', () => WO(1.2, 2.75, -2.3), 0.6); }

  // ================= 14 PAYOFF =================
  { const a = TB(14) - 0.05, b = T(14, 'and') - 0.06, c = T(14, 'He\'d') - 0.06, n = T(14, 'never') - 0.06, tr = T(14, 'cancelled');
    OH(a, { tg: [0.15, 1.55, -1.3], w: 1.75, yaw: 4, elev: 3, fov: 38 }, [], (t) => { OU.setClock('31:00', 1); const k = clamp((t - tr - 0.02) / 0.55); off(1, t, 'hold', t > tr ? 'sad' : 'worried', { still: true, hl: [-0.2 - 0.14 * k, 1.1, 0.42], hr: [0.2 + 0.14 * k, 1.1, 0.42] }); off(0, t, 'slump', 'sad', { dx: 0.1 }); off(2, t, 'slump', 'worried', { dx: -0.1 }); NOTE.visible = true; NOTE.scale.setScalar(1.15); NOTE.userData.stamp(t > T(14, 'penalty') + 0.1); NOTE.userData.tear(k); const m = OU.marks.off[1]; NOTE.position.copy(WO(m.x + 0.02, 1.03, m.z + 0.5)); NOTE.rotation.set(0, 0.06, Math.sin(t * 6) * 0.015); }, { xf: true, focusOn: OFF[1], dofType: 'fs' });
    fx(T(14, 'penalty') + 0.12, 'impact', () => WO(0.5, 1.35, -1.0), 0.4);
    OH(b, { tg: [0.12, 1.2, -1.2], w: 2.6, yaw: -8, elev: 20, fov: 40 }, [{ T: T(14, 'licences') - b, f: 24, w: 2.35 }], (t) => { OU.setClock('31:00', 1); const hands = [T(14, 'hand') - 0.05, T(14, 'their') - 0.1, T(14, 'licences') + 0.05]; [0, 1, 2].forEach(i => { const k = ease(hands[i] - 0.3, hands[i] + 0.1, t); off(i, t, 'slump', 'sad', { still: true, hr: [0.24, lerp(1.12, 0.98, k), lerp(0.36, 0.62, k)], hl: [-0.24, 0.74, 0.08] }); const L = LIC[i]; L.visible = true; const m = OU.marks.off[i]; const d = WO(m.x + 0.12, OU.marks.desk.y + 0.03, -0.62); if (k < 1) { OFF[i].handWorld('r', L.position); L.position.lerp(d, k * k); L.position.z += 0.05; L.rotation.set(-1.45 * k * k, 0, 0); } else { L.position.copy(d); L.rotation.set(-1.45, 0, (i - 1) * 0.1); } L.scale.setScalar(1.25); }); }, { glide: true });
    P(c, 'fs', (t, s) => ({ p: [18.6 - s * 0.6, 2.0, 6.5 + s * 0.15], l: [12.2, 1.2, 9.8], fov: 40 }), (t) => { parked(t, [[0, 'bored'], [T(14, 'punishment') + 0.1, 'sceptical']], { sit: { look: 0.25 } }); crewBox(t, 'surprised'); lolli(t, count(t, c, T(14, 'punishment') + 0.3, 9, 0)); }, { focusOn: RED.c, xf: true });
    const win = winners(n);
    PH(n, [12.0, 1.62, 6.9], 3.0, 14, 3, 40, [{ T: T(14, 'counted') - n - 0.05, f: 18, w: 2.35 }], win, { crowd: 1, flag: 'chequered', focusOn: RED.c });
    fx(T(14, 'counted') + 0.02, 'sparkle', () => W(12.4, 2.4, 7.2), 1.2); }

  // the winner on his feet in the pit lane, cup up, crew cheering behind him
  function winners(t0) { return (t) => { const up = ease(t0, t0 + 0.4, t); helmOn(RED); st(RED.c, 11.9, 7.0, 0.2, 'raise', 'laugh', t, { still: true, hr: [0.42, 1.2 + 0.62 * up, 0.24], hl: [-0.5, 1.5 + Math.sin(t * 8) * 0.12, 0.15] }); grip(CUP, RED.c, 'r', 0, -0.02, 0.04); wearH(RED); CREW.forEach((c, i) => st(c, [10.75, 13.1, 9.8, 14.0][i], [5.9, 5.8, 4.9 + 0.3, 5.2][i], 0.1, 'cheer', i % 2 ? 'laugh' : 'happy', t, { ph: i * 1.7 })); }; }
  function wearH(C) { C.h.visible = true; WEAR(C.c, C.h); }

  // ================= 15 CTA =================
  { const a = TB(15) - 0.05, b = T(15, 'keep') - 0.05;
    PH(a, [12.25, 1.5, 7.0], 2.7, 10, 3, 40, [{ T: T(15, 'keep') - a - 0.05, f: 20, w: 2.35 }], (t) => { st(RED.c, 11.6, 7.0, 0.2, 'hold', t > b ? 'grin' : 'smug', t, { still: true, hr: [0.12, 1.0, 0.36], hl: [-0.12, 1.0, 0.36] }); CUP.visible = true; RED.c.handWorld('r', CUP.position); CUP.position.lerp(RED.c.handWorld('l', V(0, 0, 0)), 0.5); CUP.position.y -= 0.3; v3.copy(cam.position).sub(CUP.position).setY(0).normalize(); CUP.position.addScaledVector(v3, 0.16); CUP.rotation.set(0, 0.2, 0); wearH(RED); st(RB, 12.95, 7.0, -0.25, t > b ? 'point' : 'hips', 'angry', t, { hr: t > b ? [-0.45, 1.35, 0.35] : undefined }); CREW.slice(0, 2).forEach((c, i) => st(c, [10.4, 14.2][i], 5.6, 0.1, 'cheer', 'happy', t, { ph: i * 2 })); }, { crowd: 0.9, flag: 'chequered', focusOn: RED.c, glide: true }); }

  // contents that must stay inside their containers
  X.inside = () => [RED, SIL, BLU, YEL, GRN].filter(C => C.g.visible && C.c.root.visible && C.c.root.position.distanceTo(C.g.position) < 1.5).map(C => ({ item: C.c.body, container: C.g }));
  window.CREDITS = A.creditLines(); console.error('credits', window.CREDITS.join(' | ') || 'none');
}
import { wear as WEAR } from '../../prototypes/ricks-look/fit.js';
