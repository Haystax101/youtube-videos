// Ep 044 shots: one New York block, one runner. Every value is a pure function of t; every event is keyed to a spoken word.
// The south sidewalk (z = 38) is the stage. Runners go toward +x until "turn", toward -x until the finish arch (x = -14).
// Footfalls land on k / 2.7 s, the beat of the score (162 BPM): 2.85 m/s through the run clip. See runAt().
import * as A from '../../prototypes/ricks-look/assets.js';
import { queensBlock } from '../../prototypes/ricks-look/queens.js';
import { inkShield } from '../../prototypes/ricks-look/piano.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, P3, shot, hold, fx, DUR, S, D2R, cam, frame, CAM, HEADUP } = X;
const PI = Math.PI, E = PI / 2, SW = 0.15, VEL = 2.85, PH = 0.82;   // PH: metres of phase that put the feet down on the beat
const Q = X.addSet('q', await queensBlock(THREE, { A })), U = Q.userData;
const pop = (T, t, d = 0.18) => ease(T - 0.04, T + d, t) * (1 + (t > T + d ? 0.2 * Math.exp(-(t - T - d) * 8) : 0));

// ---------- cast ----------
const NAMES = { YOU: 'Sports_Male_04', R2: 'Sports_Female_02', R3: 'Male_Adult_01', H1: 'Female_Adult_17', H2: 'Male_Adult_03', DR: 'Medical_Female_02' };
const KIDS = ['Male_Child_01', 'Female_Child_01', 'Male_Child_02', 'Female_Child_02'];
await P3.load(THREE, [...Object.values(NAMES), ...KIDS]);
const person = (n, o) => X.addCast(P3.person(THREE, makeSticky(THREE, {}), n, o));
const [YOU, R2, R3, H1, H2, DR] = Object.values(NAMES).map((n) => person(n));
const kids = [...Array(14)].map((_, i) => person(KIDS[(i * 3 + (i >> 2)) % 4], { tint: {} }));

// ---------- props ----------
const prop = (o) => { o.traverse((q) => (q.userData.noCheck = true)); return X.addProp(o); };
const donut = prop(U.make.donut()), cone = prop(U.make.cone()), takeout = prop(U.make.takeout()), bottle = prop(U.make.bottle());
const trophy = prop(await A.loadModel('trophy')), clock = prop(await A.loadModel('alarm_clock')), car = prop(await A.loadModel('muscle_car', { color: '#e0261c' }));
{ const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.fillStyle = '#17121c'; x.font = '800 150px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('44', 128, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, roughness: 0.6 })); m.position.set(0.05, 0.62, s * 1.055); if (s < 0) m.rotation.y = PI; m.userData.noInk = true; car.add(m); } }
const table = prop(new THREE.Group()); { const m = (g, c, y, x = 0, z = 0) => { const k = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 })); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; k.userData.noCheck = true; table.add(k); }; m(new THREE.BoxGeometry(0.7, 0.05, 0.6), '#ffd23a', 0.805); for (const x of [-0.3, 0.3]) for (const z of [-0.24, 0.24]) m(new THREE.BoxGeometry(0.05, 0.78, 0.05), '#8a8f9c', 0.39, x, z); }
const shoes = await Promise.all([...Array(40)].map(async (_, i) => prop(await A.loadModel('running_shoe', { color: ['#e8342c', '#2f7ae0', '#f6b820', '#35a85a', '#f4f0ea'][(i >> 1) % 5] }))));
// one shoe in two pieces: the heel and the toe cap the scissors take off
const heel = prop(await A.loadModel('running_shoe', { color: '#e8342c' })), toe = prop(await A.loadModel('running_shoe', { color: '#e8342c' }));
const cutPlane = (keepToe) => (o) => { const pl = new THREE.Plane(); o.traverse((m) => { if (!m.isMesh) return; m.material = m.material.clone(); m.material.side = THREE.DoubleSide; m.material.clippingPlanes = [pl]; }); return () => { o.updateMatrixWorld(true); const n = V(0, 0, keepToe ? 1 : -1).transformDirection(o.matrixWorld), p = o.localToWorld(V(0, 0, 0.062)); pl.setFromNormalAndCoplanarPoint(n, p); }; };
const cutHeel = cutPlane(false)(heel), cutToe = cutPlane(true)(toe);
const scissors = prop(new THREE.Group()), blades = [-1, 1].map((s) => { const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: '#cdd5e2', roughness: 0.35 }), pl = new THREE.MeshStandardMaterial({ color: '#ff8a1e', roughness: 0.6 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.006, 0.17), st); b.position.set(0, s * 0.004, 0.09); const h = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 8, 20), pl); h.rotation.x = E; h.position.set(s * 0.03, s * 0.004, -0.085); const a = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.075), pl); a.position.set(s * 0.012, s * 0.004, -0.035); a.rotation.y = -s * 0.3; g.add(b, h, a); g.traverse((q) => { q.castShadow = true; }); scissors.add(g); return g; });
blades.forEach((b) => b.traverse((q) => (q.userData.noCheck = true)));
// ---------- floating labels ----------
const label = (text, o = {}) => { const px = 200, c = document.createElement('canvas'), x = c.getContext('2d'), f = `800 ${px}px Poppins`; x.font = f; const w = Math.ceil(x.measureText(o.widest || text).width) + 120; c.width = w; c.height = 300;
  const draw = (s) => { x.clearRect(0, 0, w, 300); x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (o.bg) { x.fillStyle = o.bg; x.strokeStyle = '#17121c'; x.lineWidth = 18; x.beginPath(); x.roundRect(12, 12, w - 24, 276, 60); x.fill(); x.stroke(); } else { x.lineWidth = 44; x.strokeStyle = '#17121c'; x.strokeText(s, w / 2, 158); } x.fillStyle = o.fill || '#fff'; x.fillText(s, w / 2, 158); }; draw(text);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); s.renderOrder = 40; s.userData.noDepth = s.userData.noCheck = true; X.addProp(s); const sh = inkShield(THREE, s); X.addProp(sh);
  let cur = text; return { set(s2) { if (s2 !== cur) { cur = s2; draw(s2); t.needsUpdate = true; } }, show(p, h, k) { s.visible = k > 0.02; s.position.copy(p); s.scale.set(h * w / 300 * k, h * k, 1); sh.visible = s.visible; } }; };
const LK = label('KITCHEN', { bg: '#ff9a2e', fill: '#17121c' }), LB = label('BED', { bg: '#5ab0ff', fill: '#17121c' }), LD = label('DOCTOR', { bg: '#5fd68a', fill: '#17121c' }), LQ = label('?', { fill: '#ffd23a' }), LN = label('5,649', { widest: '0,000' }), LH = label('HALF A MILE', { fill: '#ffd23a' }), L0 = label('$0', { bg: '#ff3b30' }), ZZ = [0, 1, 2].map(() => label('Z', { fill: '#bfe0ff' }));

// ---------- running ----------
const POS = (x, z = 38, y = SW) => V(x, y, z);
// dir 1 runs toward +x, -1 toward -x. o as P3's run (hl, hr, look3d ...), ph shifts a rival's step
const runAt = (c, x, z, t, expr = 'focus', o = {}) => { const d = o.dir ?? 1; c.run(cam, POS(x, z), o.yaw ?? d * E, VEL * t + PH + (o.ph || 0), expr, t, { look3d: 0.55, k2cam: 0, ...o }); };
const stand = (c, x, z, yaw, pose, expr, t, o = {}) => c.place(cam, POS(x, z, o.y ?? SW), yaw, pose, expr, t, o);
// a camera that travels with a point: P(t) is added to a fixed framing (tg is the offset from it)
const track = (t0, P, base, bursts = [], o = {}) => { const type = o.type || CAM.autoType(base.w), f0 = CAM.camPath(THREE, frame, [{ oy: type === 'cu' || type === 'ms' ? HEADUP : 0, ...base }, ...bursts], { push: o.push ?? 0.0014, t0 });
  const f = (u) => { const c = f0(u), q = P(t0 + u); c.p.add(q); c.l.add(q); return c; }; f.sec = true; f.type = type; return f; };
const run = (x0, t0, d = 1) => (t) => x0 + d * VEL * (t - t0);
const on = (xf, z = 38) => (t) => V(xf(t), SW, z);
const dust = (t0, t1, xf, z, every = 4) => { for (let k = Math.ceil(t0 * 2.7); k / 2.7 < t1; k++) if (k % every === 0) fx(k / 2.7, 'dust', () => V(xf(k / 2.7), SW + 0.04, z), 0.22); };
const Q_ = (o) => ({ place: 'q', noFit: true, ...o });
const SKYFOG = ['#b4cbee', 420, 1500];
const cheerers = (t, list) => list.forEach(([c, x, z, yaw, clip], i) => stand(c, x, z, yaw, 'cheer', 'laugh', t, { clip: clip || (i % 2 ? 'clap' : 'cheer'), k2cam: 0.1 }));

// ================= 0 hook =================
{ const x = run(-15.6, 0);
  shot(0, 'day', track(0, on(x), { tg: V(-0.3, 1.05, 0), w: 3.1, yaw: 58, elev: 3, fov: 44 }, [{ T: 0.45, f: 22, w: 2.0, tg: V(0, 1.2, 0) }], { type: 'fs' }), (u, t) => { runAt(YOU, x(t), 38, t, 'grit'); runAt(R2, x(t) - 1.7, 37.05, t, 'focus', { ph: 0.8 }); runAt(R3, x(t) - 2.1, 38.95, t, 'focus', { ph: 1.5 }); cheerers(t, [[H1, -11.6, 36.35, 0.5], [H2, -9.6, 36.35, 0.2, 'cheer']]); }, Q_({ focusOn: YOU, q: { noRoadCars: true } }));
  dust(0.05, 1.9, x, 38);
  const T1 = WT(0, 'without') - 0.18, k = (t) => ease(T1 + 0.1, WT(0, 'block') + 0.15, t);
  shot(T1, 'day', hold(T1, { tg: V(0, 0, 4), w: 128, yaw: 90, elev: 50, fov: 45 }, [{ T: WT(0, 'one') - 0.1, f: 28, w: 104 }], { push: 0.001, type: 'ws' }), () => {}, Q_({ xf: true, fog: SKYFOG, shadowHalf: 90, q: { noRoadCars: true, route: k, pin: (t) => ({ p: U.routeAt(k(t) * 0.999), s: 1.15 }) } })); }
// ================= 1 start line =================
{ const T0 = TB(1), TJ = WT(1, 'join'), x = (t) => -14.5 + VEL * Math.max(0, t - TJ - 0.05), w = (t) => ease(TJ, TJ + 0.3, t);
  const line = (t, xx, ww) => { if (ww <= 0) { stand(YOU, -14.5, 38, E, 'idle', [[0, 'worried'], [WT(1, 'Queens'), 'focus']], t, { clip: 'nervous' }); stand(R2, -14.9, 36.95, E, 'idle', 'focus', t, { clip: 'look', k2cam: 0.2 }); stand(R3, -14.9, 39.05, E, 'idle', 'focus', t, { clip: 'breathe', k2cam: 0.2 }); }
    else { runAt(YOU, xx, 38, t, 'grin', { w: ww }); runAt(R2, xx - 0.4 - 0.5 * ease(0.3, 2, xx + 14.5), 36.95, t, 'focus', { ph: 0.8, w: ww }); runAt(R3, xx - 0.4 - 0.9 * ease(0.3, 2.5, xx + 14.5), 39.05, t, 'focus', { ph: 1.4, w: ww }); } };
  shot(T0, 'golden', hold(T0, { tg: V(-14.4, 1.5, 38), w: 1.3, yaw: 62, elev: 2, fov: 40, oy: -0.03 }, [{ T: WT(1, 'Queens') - 0.35, f: 30, w: 4.6, tg: V(-14.2, 2.2, 38), elev: -2 }], { type: 'ms' }), (u, t) => { line(t, 0, 0); cheerers(t, [[H1, -11.6, 36.35, 0.4], [H2, -9.8, 36.35, 0.2]]); }, Q_({ xf: true, focusOn: YOU, dofType: 'fs', q: { noRoadCars: true } }));
  const T1 = TJ - 0.12;
  shot(T1, 'golden', track(T1, (t) => V(x(t), SW, 38), { tg: V(-0.4, 1.0, 0), w: 4.0, yaw: 38, elev: 5, fov: 46 }, [{ T: WT(1, 'longest') - 0.1, f: 30, w: 2.2, yaw: 62, tg: V(-0.1, 1.15, 0) }], { type: 'fs' }), (u, t) => { line(t, x(t), w(t)); cheerers(t, [[H1, -11.6, 36.35, 0.4], [H2, -9.8, 36.35, 0.2]]); }, Q_({ focusOn: YOU, q: { noRoadCars: true } }));
  dust(TJ + 0.1, TB(2), x, 38); }
// ================= 2 3,100 miles, half a mile a lap =================
{ const T0 = TB(2) - 0.05, x = run(20.6, T0);
  shot(T0, 'day', hold(T0, { tg: V(23.8, 3.4, 36.4), w: 8.2, yaw: 12, elev: -4, fov: 58 }, [{ T: WT(2, 'thousand') - 0.05, f: 34, w: 7.4, tg: V(25.0, 3.5, 36.4), yaw: 4 }], { type: 'ws' }), (u, t) => { runAt(YOU, x(t), 38, t, 'grit'); runAt(R2, x(t) - 1.9, 37.2, t, 'focus', { ph: 0.7 }); }, Q_({ xf: true, q: { noRoadCars: true } }));
  dust(T0, T0 + 1.8, x, 38);
  const T1 = WT(2, 'each') - 0.12, k = (t) => ease(T1 + 0.05, WT(2, 'mile') + 0.05, t);
  shot(T1, 'day', hold(T1, { tg: V(0, 0, 2), w: 112, yaw: 62, elev: 42, fov: 45 }, [{ T: T1, dur: 1.4, yaw: 104, w: 100 }], { push: 0.0005, type: 'ws' }), (u, t) => LH.show(V(0, 26, 0), 15, pop(WT(2, 'half'), t)), Q_({ xf: true, fog: SKYFOG, shadowHalf: 90, q: { noRoadCars: true, route: k, pin: (t) => ({ p: U.routeAt(k(t) * 0.999), s: 1.15 }) } }));
  const T2 = WT(2, 'of') - 0.1, x2 = run(-34, T2);
  shot(T2, 'day', track(T2, on(x2), { tg: V(0.05, 0.3, 0), w: 0.95, yaw: 62, elev: 4, fov: 42 }, [], { type: 'insert' }), (u, t) => { runAt(YOU, x2(t), 38, t, 'grit'); runAt(R3, x2(t) - 2.4, 38.9, t, 'focus', { ph: 1.2 }); }, Q_({ q: { noRoadCars: true } }));
  dust(T2, TB(3), x2, 38, 3); }
// ================= 3 school, fence, highway, 5,649 times =================
{ const T0 = TB(3) - 0.05, x = run(-27, T0);
  shot(T0, 'day', track(T0, on(x), { tg: V(0.55, 1.45, 0), w: 3.3, yaw: -14, elev: -4, fov: 58 }, [], { type: 'fs' }), (u, t) => { runAt(YOU, x(t), 38, t, 'focus'); runAt(R2, x(t) - 1.5, 37.1, t, 'focus', { ph: 0.8 }); }, Q_({ xf: true, dofType: 'ws', q: { noRoadCars: true } }));
  dust(T0, T0 + 1.3, x, 38);
  const T1 = WT(3, 'same', 2) - 0.14, x1 = run(44, T1);
  shot(T1, 'day', track(T1, on(x1), { tg: V(0.25, 1.4, -0.3), w: 1.9, yaw: 28, elev: -3, fov: 44 }, [], { type: 'ms' }), (u, t) => { runAt(YOU, x1(t), 38, t, 'grit'); runAt(R2, x1(t) - 1.6, 38.9, t, 'focus', { ph: 0.8 }); }, Q_({ focusOn: YOU }));
  const T2 = WT(3, 'same', 3) - 0.14, x2 = run(20, T2, -1);
  shot(T2, 'day', track(T2, on(x2, -38), { tg: V(0.1, 1.6, 0), w: 2.2, yaw: -58, elev: 4, fov: 60 }, [], { type: 'fs' }), (u, t) => { runAt(YOU, x2(t), -38, t, 'worried', { dir: -1 }); runAt(R3, x2(t) + 1.6, -37.1, t, 'focus', { dir: -1, ph: 1.1 }); }, Q_({ dofType: 'ws' }));
  const T3 = WT(3, 'more') + 0.1, TE = WT(3, 'times') + 0.05, k = (t) => { const u = clamp((t - T3) / (TB(4) - T3)); return u * u * 7; };
  shot(T3, 'day', hold(T3, { tg: V(0, 0, 4), w: 118, yaw: 80, elev: 50, fov: 45 }, [{ T: T3, dur: 1.5, yaw: 104, w: 104 }], { push: 0.0005, type: 'ws' }), (u, t) => { const n = Math.round(lerp(1, 5649, ease(T3, TE, t))); LN.set(n.toLocaleString('en-US')); LN.show(V(0, 26, 0), 27, pop(T3 + 0.08, t)); }, Q_({ xf: true, fog: SKYFOG, shadowHalf: 90, q: { noRoadCars: true, route: () => 1, pin: (t) => ({ p: U.routeAt(k(t)), s: 1.15 }) } })); }
// ================= 4 two marathons a day, midnight, sleep, go =================
{ const T0 = TB(4) - 0.05, x = run(38, T0);
  shot(T0, 'golden', track(T0, on(x), { tg: V(0, 1.5, 0), w: 1.5, yaw: 68, elev: 1, fov: 40 }, [{ T: WT(4, 'two') - 0.05, f: 22, w: 1.05 }], { type: 'ms' }), (u, t) => { runAt(YOU, x(t), 38, t, 'pain', { look3d: 0.7 }); runAt(R3, x(t) - 1.5, 38.8, t, 'focus', { ph: 1.1 }); runAt(R2, x(t) - 2.1, 37.1, t, 'focus', { ph: 0.5 }); }, Q_({ xf: true, focusOn: YOU, q: { noRoadCars: true } }));
  dust(T0, T0 + 1.8, x, 38);
  const T1 = WT(4, 'You', 2) - 0.1, TM = WT(4, 'midnight') + 0.02, x1 = (t) => 1.4 + VEL * (Math.min(t, TM) - T1) + 0.25 * ease(TM, TM + 0.3, t);
  shot(T1, 'night', track(T1, on(x1), { tg: V(0.1, 1.2, 0), w: 2.7, yaw: 28, elev: 4, fov: 46 }, [{ T: TM - 0.05, f: 14, w: 1.9, tg: V(0.05, 1.3, 0) }], { type: 'fs' }), (u, t) => runAt(YOU, x1(t), 38, t, t > TM ? 'sleepy' : 'pain', { w: 1 - ease(TM, TM + 0.22, t), look3d: 0.4 }), Q_({ xf: true, expMul: 1.75, q: { noRoadCars: true } }));
  const T2 = WT(4, 'sleep') - 0.12;
  shot(T2, 'night', hold(T2, { tg: V(3.55, 1.75, 33.1), w: 2.6, yaw: 14, elev: 3, fov: 44 }, [{ T: T2 + 0.2, f: 30, w: 2.0 }], { type: 'ms' }), (u, t) => { stand(YOU, 3.55, 33.42, 0.15, 'sit', 'asleep', t, { y: 0.74, seat: 0.43, k2cam: 0, look3d: 0 }); YOU.head.rotation.set(0.35 + 0.05 * Math.sin(t * 3), 0, 0.42); YOU.setLight();
    ZZ.forEach((z, i) => { const u2 = ((t - T2) * 0.9 + i / 3) % 1; z.show(V(3.85 + u2 * 0.35 + 0.06 * Math.sin(u2 * 9), 2.15 + u2 * 0.75, 33.5), 0.16 + 0.22 * u2, Math.min(1, u2 * 6) * (1 - ease(0.8, 1, u2))); }); }, Q_({ xf: true, expMul: 1.35, q: { noRoadCars: true } }));
  const T3 = WT(4, 'and') - 0.05, TG = WT(4, 'go'), x3 = (t) => 5.2 + VEL * Math.max(0, t - TG + 0.12);
  shot(T3, 'golden', hold(T3, { tg: V(6.2, 1.05, 37.4), w: 2.7, yaw: 32, elev: 4, fov: 48 }, [], { type: 'fs' }), (u, t) => { clock.visible = true; clock.scale.setScalar(3.4); const r = t > TG - 0.12 ? 1 : 0; clock.position.set(7.45, 0.98 + r * 0.05 * Math.abs(Math.sin((t - TG) * 9)), 39.3); clock.rotation.set(0, 0.5, r * 0.16 * Math.sin((t - TG) * 18)); table.visible = true; table.position.set(7.45, SW, 39.3); runAt(YOU, x3(t), 37.7, t, 'shock', { w: ease(TG - 0.12, TG + 0.1, t) }); }, Q_({ xf: true, dofType: 'ws', q: { noRoadCars: true } }));
  fx(TG, 'impact', () => V(8.0, 1.62, 39.3), 0.38); fx(TG + 0.3, 'impact', () => V(7.9, 1.72, 39.3), 0.36); }
// ================= 5 two thousand kids =================
{ const T0 = TB(5) - 0.05, x = run(-57.5, T0);
  shot(T0, 'day', track(T0, on(x), { tg: V(0, 1.25, 0), w: 2.3, yaw: 58, elev: 3, fov: 42 }, [{ T: WT(5, 'sidewalk') - 0.1, f: 24, w: 1.25, tg: V(0, 1.5, 0) }], { type: 'ms' }), (u, t) => { runAt(YOU, x(t), 38, t, [[0, 'happy'], [WT(5, 'sidewalk') + 0.1, 'worried']], { look3d: 0.4 }); runAt(H2, x(t) - 2.3, 38.9, t, 'happy', { ph: 0.9, walk: false }); }, Q_({ xf: true, focusOn: YOU, q: { noRoadCars: true } }));
  dust(T0, T0 + 1.6, x, 38);
  const T1 = WT(5, 'so') - 0.12, TP = WT(5, 'kids'), xy = (t) => -52.2 + VEL * (t - T1), SP = 3.3;
  // a kid leaves the yard, comes through the gate and swings along the sidewalk, ahead of the runner and round them
  const KP = kids.map((_, i) => { const h1 = (n) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); }, lane = -45.4 + (i % 4) * 1.9 + (h1(6474 + i * 7.3) - 0.5) * 1.1,   /* seed 6474: searched so that no two children cross closer than 45 cm */ tG = TP - 0.6 + i * 0.15 + h1(6474 * 1.7 + i * 3.1) * 0.14, zE = [36.6, 39.35, 37.35, 38.75][(i * 3) % 4], len = zE - 26; return { lane, tG, zE, len }; });
  const kidAt = (i, t) => { const K = KP[i], d = SP * (t - K.tG) + (35 - 26); if (d < 0) return { x: K.lane, z: 26, yaw: 0, d: 0, w: 0 }; const R = 1.1, a = K.len - R; if (d < a) return { x: K.lane, z: 26 + d, yaw: 0, d, w: 1 }; const q = (d - a) / R; if (q < E) return { x: K.lane + R * (1 - Math.cos(q)), z: 26 + a + R * Math.sin(q), yaw: q, d, w: 1 }; return { x: K.lane + R + (d - a - R * E), z: K.zE, yaw: E, d, w: 1 }; };
  X.kidAt = kidAt;
  const pour = (t) => kids.forEach((c, i) => { const k = kidAt(i, t); c.run(cam, V(k.x, k.z < 35.6 ? lerp(0.12, SW, ease(34.6, 35.6, k.z)) : SW, k.z), k.yaw, k.d + i * 0.37, i % 3 ? 'laugh' : 'grin', t, { w: k.w, look3d: 0.45, k2cam: 0 }); });
  shot(T1, 'day', hold(T1, { tg: V(-42.2, 1.9, 36.2), w: 8.2, yaw: 3, elev: 6, fov: 58 }, [{ T: TP - 0.7, f: 36, w: 6.8, tg: V(-42.3, 1.45, 36.8), elev: 11 }, { T: WT(5, 'your') - 0.1, f: 26, w: 4.4, tg: V(-42.9, 1.2, 37.6), yaw: 18 }], { type: 'ws' }), (u, t) => { pour(t); runAt(YOU, Math.min(xy(t), -44.4 + 0.55 * (t - T1)), 38.05, t, [[0, 'focus'], [TP - 0.2, 'shock']], { look3d: 0.5 }); }, Q_({ xf: true, q: { noRoadCars: true } }));
  for (let i = 0; i < 6; i++) fx(TP + 0.1 + i * 0.22, 'dust', () => { const k = kidAt(i, TP + 0.1 + i * 0.22); return V(k.x, SW + 0.05, k.z); }, 0.3); }
// ================= 6 ten thousand calories =================
{ const T0 = TB(6) - 0.05, x = run(-34, T0);
  shot(T0, 'day', track(T0, on(x), { tg: V(0, 1.52, 0), w: 1.45, yaw: 74, elev: 0, fov: 40, oy: -0.05 }, [{ T: WT(6, 'ten') - 0.05, f: 22, w: 1.0 }], { type: 'ms' }), (u, t) => { runAt(YOU, x(t), 38, t, 'pain', { look3d: 0.8 }); runAt(R2, x(t) - 1.9, 37.1, t, 'focus', { ph: 0.6 }); }, Q_({ xf: true, focusOn: YOU, q: { noRoadCars: true } }));
  for (const w of ['ten', 'calories', 'day']) fx(WT(6, w), 'steam', () => V(x(WT(6, w)) - 0.15, 1.95, 38), 0.3);
  const T1 = WT(6, 'so') - 0.1, x1 = run(-7.4, T1), IT = [[donut, WT(6, 'donuts'), H1, 1.0], [cone, WT(6, 'ice'), H2, 1.25], [takeout, WT(6, 'takeout'), H1, 1.35]];
  const F = 'focus';
  shot(T1, 'day', track(T1, on(x1), { tg: V(0.1, 1.38, 0), w: 2.5, yaw: 86, elev: 3, fov: 42 }, [{ T: WT(6, 'donuts') - 0.35, f: 24, w: 1.75, tg: V(0.1, 1.42, 0) }], { type: 'ms' }), (u, t) => {
    // the food goes from a helper's hand to the runner's, then to the mouth, bite by bite
    const xx = x1(t), hold1 = V(xx + 0.33, SW + [1.4, 1.29, 1.18][Math.max(0, IT.findIndex(([, T], i) => t < (IT[i + 1] ? IT[i + 1][1] - 0.2 : 99)))], 38.04), o = {}; let ho = {}, face = 'worried';
    const nxt = IT.findIndex(([, T], i) => t < (IT[i + 1] ? IT[i + 1][1] - 0.2 : 99)), [it, T, who, sc] = IT[nxt], side = who === H1 ? -1 : 1, give = V(xx + 0.4, SW + 1.32, 38 + side * 0.46), k = ease(T - 0.2, T + 0.02, t), bite = nxt === 2 ? 0 : ease(T + 0.12, T + 0.32, t) * 0.3;
    IT.forEach(([p], i) => (p.visible = i === nxt)); it.position.copy(give).lerp(hold1, k); it.position.y += 0.05 * bite; it.scale.setScalar(sc * (1 - bite * 0.5)); it.rotation.set(0, E, 0);
    if (it === cone) it.rotation.set(0, E, 0);
    // world z = 38 + dz is local x = -dz when someone faces +x
    if (k > 0.05 || t > IT[0][1] - 0.25) { o.hl = [-0.07, it.position.y - SW - 0.01, it.position.x - xx]; face = t > IT[0][1] ? 'laugh' : 'surprised'; }
    runAt(YOU, xx, 38, t, face, { ...o, grip: 0.6, look3d: 0.7 });
    const hz = [37.08, 38.92];
    [H1, H2].forEach((h, i) => { const mine = h === who, z = hz[i], g = mine ? 1 - ease(T + 0.02, T + 0.2, t) : 0, oo = { ph: 0.5 + i * 0.7, look3d: 0.35 }; if (g > 0.02) oo[i ? 'hr' : 'hl'] = [(38 - z) * -1 * 0.52, 1.3, 0.38]; runAt(h, xx + 0.02, z, t, 'grin', oo); }); }, Q_({ xf: true, focusOn: YOU, dofType: 'fs', q: { noRoadCars: true } }));
  for (const [, T] of IT) fx(T, 'sparkle', () => V(x1(T) + 0.45, 1.75, 38.05), 0.22); }
// ================= 7 blisters, scissors, twenty pairs =================
{ const T0 = TB(7) - 0.05, x = (t) => 6 + 1.3 * (t - T0);
  shot(T0, 'day', track(T0, on(x), { tg: V(0.05, 0.3, 0), w: 1.1, yaw: 60, elev: 8, fov: 42 }, [{ T: WT(7, 'blistered') - 0.05, f: 20, w: 0.8 }], { type: 'insert' }), (u, t) => YOU.run(cam, POS(x(t)), E, 1.3 * t, 'pain', t, { walk: true, look3d: 0.3, k2cam: 0 }), Q_({ xf: true, q: { noRoadCars: true } }));
  for (const T of [T0 + 0.25, WT(7, 'blistered'), WT(7, 'blistered') + 0.4]) fx(T, 'impact', () => V(x(T) + 0.12, SW + 0.12, 38.12), 0.2);
  const T1 = WT(7, 'you') - 0.12, c = [WT(7, 'cut'), WT(7, 'toes'), WT(7, 'off')], sx = 11.75, sy = SW + 0.585, sz = 33.55;
  shot(T1, 'day', hold(T1, { tg: V(sx, 1.12, 33.3), w: 1.5, yaw: 8, elev: 8, fov: 42, oy: 0 }, [{ T: WT(7, 'toes') - 0.1, f: 22, w: 1.1, tg: V(sx, 0.98, 33.4) }], { type: 'ms' }), (u, t) => {
    const off = ease(c[2], c[2] + 0.34, t), g = Math.max(0, t - c[2]); heel.visible = toe.visible = scissors.visible = true; for (const s of [heel, toe]) { s.scale.setScalar(1.35); s.rotation.set(0, E, 0); s.position.set(sx, sy, sz); } toe.position.x += 0.17 * off; toe.position.y += off > 0 ? Math.max(0, 0.5 * g - 2.6 * g * g) : 0; toe.rotation.x = 0; toe.rotation.z = -Math.min(1, g * 3) * 0.5; cutHeel(); cutToe();
    const op = 0.42 * Math.min(1, Math.min(...c.map((T) => Math.abs(t - T - 0.02))) / 0.11); blades[0].rotation.y = op; blades[1].rotation.y = -op; const px = sx + 0.085, adv = 0.04 * ease(c[0], c[2], t); scissors.position.set(px, sy + 0.17 - adv, sz + 0.02); scissors.rotation.set(E, 0, 0); scissors.rotation.set(1.15, 0, 0, 'YXZ'); scissors.scale.setScalar(1.25);
    // both hands: one steadies the heel, the other holds the scissors' rings
    stand(YOU, sx, 32.95, 0, 'hold', t < c[2] ? 'grit' : 'grin', t, { k2cam: 0, look3d: 0.25, hl: [-0.17, sy + 0.1 - SW, 0.58], hr: [0.09, sy + 0.2 - SW, 0.59], grip: 0.6 }); }, Q_({ xf: true, dofType: 'fs', q: { noRoadCars: true } }));
  fx(c[2], 'sparkle', () => V(sx + 0.12, sy + 0.2, sz + 0.1), 0.2);
  const T2 = WT(7, 'You', 2) - 0.1, TW = WT(7, 'twenty'), r = X.K.rng(7), H = shoes.map((_, i) => { const l = i < 18 ? 0 : i < 31 ? 1 : 2, a = r() * 6.28, R = [0.62, 0.4, 0.18][l] * Math.sqrt(0.15 + 0.85 * r()); return { x: 9 + Math.cos(a) * R, z: 37.9 + Math.sin(a) * R * 0.75, y: SW + l * 0.115 + 0.01, ry: r() * 6.28, rz: l ? (r() - 0.5) * 0.7 : 0, T: TW - 0.5 + i * 0.019 }; });
  shot(T2, 'day', hold(T2, { tg: V(9.0, 1.05, 37.8), w: 3.0, yaw: 10, elev: 7, fov: 44 }, [{ T: TW - 0.05, f: 22, w: 2.55, tg: V(9.0, 1.0, 37.8) }], { type: 'fs' }), (u, t) => { shoes.forEach((s, i) => { const h = H[i], g = h.T - t; s.visible = g < 0.55; const f = Math.max(0, g), b = g < 0 ? 0.09 * Math.exp(g * 9) * Math.abs(Math.sin(g * 16)) : 0; s.position.set(h.x, h.y + 4.9 * 1.5 * (f * f + 2 * f * 0.35) + b, h.z); s.rotation.set(0, h.ry + f * 5, h.rz + f * 6, 'YXZ'); });
    stand(YOU, 9.8, 37.4, -0.35, 'idle', t > TW ? 'laugh' : 'surprised', t, { clip: t > TW ? 'shrug' : 'look', k2cam: 0.3 }); stand(DR, 8.1, 37.0, 0.5, 'idle', 'shock', t, { clip: 'think', k2cam: 0.3 }); }, Q_({ xf: true, q: { noRoadCars: true } }));
  fx(TW + 0.05, 'dust', () => V(8.3, SW + 0.08, 38.3), 0.3); }
// ================= 8 turn around =================
{ const T0 = TB(8) - 0.05, x = run(26, T0);
  shot(T0, 'day', track(T0, on(x), { tg: V(0, 1.45, 0), w: 1.7, yaw: 48, elev: 1, fov: 46 }, [], { type: 'ms' }), (u, t) => { runAt(YOU, x(t), 38, t, 'bored', { look3d: 0.6 }); runAt(R3, x(t) - 1.9, 37.1, t, 'focus', { ph: 1.1 }); }, Q_({ xf: true, focusOn: YOU, q: { noRoadCars: true } }));
  dust(T0, T0 + 1.8, x, 38);
  const T1 = WT(8, 'you') - 0.5, TT = WT(8, 'turn') - 0.02, a = TT + 0.05, b = TT + 0.6, xa = (t) => -42 + (t < a ? VEL * (t - a) : t < b ? 0.35 * Math.sin((t - a) / (b - a) * PI) : -VEL * (t - b)), yw = (t) => lerp(E, -E, ease(TT - 0.05, b, t)), dd = (t) => VEL * (t < a ? t : t < b ? a : t);
  shot(T1, 'day', track(T1, (t) => V(xa(t) * 0.72 - 42 * 0.28, SW, 38), { tg: V(0, 1.15, 0), w: 3.1, yaw: 6, elev: 4, fov: 46 }, [{ T: WT(8, 'other') - 0.15, f: 22, w: 2.5 }], { type: 'fs' }), (u, t) => { const w = 1 - ease(a - 0.12, a + 0.1, t) + ease(b - 0.12, b + 0.12, t); YOU.run(cam, POS(xa(t)), yw(t), dd(t) + PH, [[0, 'bored'], [TT, 'grin']], t, { w: clamp(w), look3d: 0.4, k2cam: 0 }); }, Q_({ q: { noRoadCars: true } }));
  fx(TT + 0.08, 'dust', () => V(-41.8, SW + 0.05, 38.1), 0.5); dust(b + 0.2, TB(9), xa, 38); }
// ================= 9 the question =================
{ const T0 = TB(9) - 0.05, x = run(52, T0, -1), TS = WT(9, 'survive');
  shot(T0, 'golden', track(T0, on(x), { tg: V(0, 1.55, 0), w: 1.5, yaw: -72, elev: 0, fov: 40 }, [{ T: WT(9, 'anybody') - 0.05, f: 26, w: 0.95 }], { type: 'ms' }), (u, t) => { runAt(YOU, x(t), 38, t, [[0, 'pain'], [TS, 'worried']], { dir: -1, look3d: 0.9 }); runAt(R2, x(t) + 1.8, 37.1, t, 'focus', { dir: -1, ph: 0.8 }); runAt(R3, x(t) + 2.5, 38.8, t, 'pain', { dir: -1, ph: 1.6 });
    const sc = 0.95; LQ.show(V(x(t) + 0.1, 1.98, 38.33), 0.24 * sc, pop(TS, t)); }, Q_({ xf: true, focusOn: YOU, sunYaw: -1, sunEl: 44, q: { noRoadCars: true } })); }
// ================= 10 the block is the trick =================
{ const T0 = TB(10) - 0.05, k = (t) => ((t - T0) * 0.32) % 1;
  shot(T0, 'day', hold(T0, { tg: V(0, 0, 2), w: 150, yaw: 118, elev: 40, fov: 45 }, [{ T: T0, dur: 2.1, yaw: 84, w: 96, elev: 52 }], { push: 0.0003, type: 'ws' }), () => {}, Q_({ xf: true, fog: SKYFOG, shadowHalf: 90, q: { noRoadCars: true, route: () => 1, pin: (t) => ({ p: U.routeAt(1 - k(t)), s: 1.15 }) } }));
  const T1 = WT(10, 'Your') - 0.1, x1 = run(13, T1, -1), W3 = ['kitchen', 'bed', 'doctor'].map((w) => WT(10, w));
  shot(T1, 'day', hold(T1, { tg: V(3.1, 1.6, 35.4), w: 23.5, yaw: 1, elev: 43, fov: 72 }, [], { push: 0.0016, type: 'ws' }), (u, t) => { LK.show(V(-4.9, 5.0, 34.5), 1.1, pop(W3[0], t)); LB.show(V(3.4, 5.0, 34.5), 1.1, pop(W3[1], t)); LD.show(V(11.1, 5.0, 34.5), 1.1, pop(W3[2], t)); runAt(YOU, x1(t), 38, t, 'grin', { dir: -1 }); runAt(R2, x1(t) + 2.6, 37.2, t, 'focus', { dir: -1, ph: 0.8 });
    stand(H1, -6.4, 33.1, 0.1, 'wave', 'grin', t, { k2cam: 0.2 }); stand(DR, 13.5, 34.7, -0.3, 'wave', 'kind', t, { k2cam: 0.2 }); stand(H2, -3.4, 35.9, 0.4, 'cheer', 'laugh', t, { clip: 'clap', k2cam: 0.2 }); }, Q_({ xf: true, shadowHalf: 26, q: { noRoadCars: true } }));
  W3.forEach((T, i) => fx(T, 'sparkle', () => V([-6, 3.4, 12][i], 3.9, 35), 1.1));
  const T2 = WT(10, 'more') - 0.12, x2 = run(0.4, T2, -1);
  shot(T2, 'day', track(T2, on(x2), { tg: V(-0.1, 1.35, -0.2), w: 2.3, yaw: -48, elev: 3, fov: 46 }, [], { type: 'fs' }), (u, t) => { runAt(YOU, x2(t), 38, t, 'grin', { dir: -1, look3d: 0.5 }); stand(H1, -4.2, 36.3, 0.5, 'wave', 'laugh', t, { k2cam: 0.1 }); stand(H2, -6.6, 36.3, 0.6, 'cheer', 'laugh', t, { clip: 'cheer', k2cam: 0.1 }); }, Q_({ focusOn: YOU, q: { noRoadCars: true } })); dust(T2, TB(11), x2, 38); }
// ================= 11 like a race car =================
{ const T0 = TB(11) - 0.05, xc = (t) => -7 + 21 * (t - T0);
  shot(T0, 'day', track(T0, (t) => V(xc(t) - 1.6 + 2.6 * (t - T0), 0, 43), { tg: V(0, 1.0, 0), w: 4.3, yaw: 200, elev: 5, fov: 62 }, [], { type: 'fs', push: 0.001 }), (u, t) => { car.visible = true; car.position.set(xc(t), 0.01 * Math.sin(t * 15), 43); car.rotation.set(0, 0, 0.006 * Math.sin(t * 13)); }, Q_({ xf: true, dofType: 'ws', q: { noRoadCars: true } }));
  for (let i = 0; i < 4; i++) { const T = T0 + 0.15 + i * 0.3; fx(T, 'dust', () => V(xc(T) - 2.5, 0.15, 42.6), 0.7); }
  const T1 = WT(11, 'pit') - 0.12, TS = WT(11, 'stop'), TL = WT(11, 'lap') - 0.1, x = (t) => (t < TS ? 4 + VEL * (TS - t) : t < TL ? 4 : 4 - VEL * (t - TL)), w = (t) => 1 - ease(TS - 0.12, TS + 0.08, t) + ease(TL - 0.05, TL + 0.12, t);
  shot(T1, 'day', hold(T1, { tg: V(4.0, 1.15, 37.8), w: 3.2, yaw: -20, elev: 4, fov: 46 }, [{ T: TS - 0.05, f: 20, w: 2.7 }], { type: 'fs' }), (u, t) => { const g = ease(TS, TS + 0.2, t), run_ = clamp(w(t)), near = ease(TS - 0.25, TS + 0.1, t);
    YOU.run(cam, POS(x(t)), -E, VEL * (t < TL ? Math.min(t, TS) : t) + PH, 'laugh', t, { w: run_, look3d: 0.7, k2cam: 0, ...(g > 0.02 ? { hl: [-0.1, 1.38, 0.32], grip: 0.8 } : {}) });
    bottle.visible = true; bottle.scale.setScalar(1.3); bottle.position.copy(V(5.2 - 0.42, SW + 1.3, 38.6).lerp(V(x(t) - 0.32, SW + 1.42, 37.9), g)); bottle.rotation.set(0, 0, 0.5 * g);
    stand(H2, 4.85, 38.9, -2.3, 'idle', 'grin', t, { k2cam: 0, look3d: 0.3, ...(g < 0.6 ? { hl: [-0.25, 1.3, 0.38], grip: 0.8 } : {}) }); { const s = shoes[0], q = ease(TS, TS + 0.3, t); s.visible = true; s.scale.setScalar(1); s.position.set(3.28, SW + 0.02 + 0.3 * (1 - q), 38.2); s.rotation.set(0, -E, 0); } stand(H1, 2.8, 38.3, 1.75, 'kneel', 'grit', t, { k2cam: 0, look3d: 0.35 }); stand(DR, 5.45, 36.4, -0.25, 'idle', 'focus', t, { clip: 'think', k2cam: 0.1 }); }, Q_({ dofType: 'ws', q: { noRoadCars: true } }));
  fx(TS, 'impact', () => V(3.75, 0.45, 38.3), 0.35); fx(TS + 0.28, 'sparkle', () => V(3.7, 0.6, 38.4), 0.3); fx(TL + 0.05, 'dust', () => V(4.1, SW + 0.05, 38.1), 0.45); }
// ================= 12 the finish =================
{ const T0 = TB(12) - 0.05, TF = WT(12, 'farther'), x = (t) => -13.72 - VEL * (t - TF), up = (t) => ease(TF - 0.35, TF - 0.05, t), tape = (t) => (t < TF ? 0 : Math.min(1.15, (t - TF) * 3.4));
  shot(T0, 'golden', track(T0, (t) => V(lerp(x(t), -14, 0.45), SW, 38), { tg: V(0, 1.35, 0), w: 3.5, yaw: -66, elev: 1, fov: 46 }, [{ T: TF - 0.3, f: 22, w: 2.5 }], { type: 'fs' }), (u, t) => { const k = up(t); runAt(YOU, x(t), 38, t, [[0, 'pain'], [TF - 0.3, 'laugh']], { dir: -1, look3d: 0.6, ...(k > 0.02 ? { hl: [-0.42, lerp(1.1, 1.92, k), 0.18], hr: [0.42, lerp(1.1, 1.92, k), 0.18], grip: 0.9 } : {}) }); cheerers(t, [[H1, -17.2, 36.35, 0.4], [H2, -15.6, 36.35, 0.5, 'cheer'], [DR, -10.6, 36.4, -0.6]]); }, Q_({ xf: true, dofType: 'ws', sunYaw: -1, sunEl: 44, q: { noRoadCars: true, tape } }));
  fx(TF, 'impact', () => V(-13.9, 1.6, 38.6), 0.5); fx(TF + 0.12, 'sparkle', () => V(-14.6, 2.3, 38.3), 0.6); fx(TF + 0.3, 'sparkle', () => V(-14.4, 2.5, 37.4), 0.5);
  const T1 = WT(12, 'New') - 0.16, us = (t) => ease(WT(12, 'New'), WT(12, 'Angeles') + 0.1, t);
  shot(T1, 'day', hold(T1, { tg: V(34.6, 3.6, 35.6), w: 8.8, yaw: 3, elev: -5, fov: 70 }, [{ T: WT(12, 'Angeles') - 0.1, f: 22, w: 7.8, tg: V(34.5, 3.9, 35.6) }], { type: 'ws' }), (u, t) => stand(YOU, 36.6, 38.2, -0.25, 'cheer', 'laugh', t, { clip: 'cheer', k2cam: 0.2 }), Q_({ xf: true, q: { noRoadCars: true, us } }));
  const T2 = WT(12, 'You') - 0.12, TN = WT(12, 'no'), TT = WT(12, 'trophy');
  shot(T2, 'golden', hold(T2, { tg: V(-15.4, 1.6, 38), w: 2.0, yaw: -58, elev: 2, fov: 42 }, [{ T: TT - 0.2, f: 22, w: 1.5 }], { type: 'ms' }), (u, t) => { const k = pop(TT - 0.2, t, 0.25); trophyIn(t, lerp(1.08, 1.86, Math.min(1.05, k)) - 0.76 * ease(TN - 0.05, TN + 0.25, t), V(-15.4, SW, 38), -E + 0.35, [[0, 'laugh'], [TN, 'sceptical']]); L0.show(V(-15.4 + 0.24, 1.72, 38.42), 0.24, pop(WT(12, 'money') - 0.05, t)); cheerers(t, [[H1, -13.2, 36.5, -0.9], [R2, -12.9, 38.9, -1.4]]); }, Q_({ xf: true, focusOn: YOU, sunYaw: -1, sunEl: 44, q: { noRoadCars: true } }));
  fx(TT, 'sparkle', () => V(-15.7, 1.95, 38.2), 0.3); fx(TT + 0.25, 'sparkle', () => V(-15.6, 1.75, 38.35), 0.25); }
function trophyIn(t, y, p, yaw, expr, o = {}) { const z = o.z ?? 0.34; YOU.place(cam, p, yaw, 'hold', expr, t, { k2cam: 0, look3d: 0.85, hl: [-0.13, y, z], hr: [0.13, y, z], grip: 0.7, ...o }); trophy.visible = true; const c = Math.cos(yaw), s = Math.sin(yaw); trophy.scale.setScalar(0.9); trophy.position.set(p.x + s * z, p.y + y - 0.14, p.z + c * z); trophy.rotation.set(0, yaw, 0); }
// ================= 13 where you started, 14 the question =================
{ const T0 = TB(13) - 0.05, TS = WT(13, 'started'), P = V(-13.4, SW, 38);
  shot(T0, 'day', hold(T0, { tg: V(-13.4, 1.45, 38), w: 1.9, yaw: 78, elev: 3, fov: 44 }, [{ T: WT(13, 'standing') - 0.1, f: 38, w: 13, elev: 38, yaw: 64, tg: V(-13.6, 1.2, 38) }], { push: 0.001, type: 'ws' }), (u, t) => { trophyIn(t, 1.1, P, E, [[0, 'happy'], [WT(13, 'exactly'), 'surprised']]); }, Q_({ xf: true, shadowHalf: 16, q: { noRoadCars: true, pin: (t) => { const k = clamp((t - TS + 0.3) / 0.3); return { p: V(-13.4, SW + 2.35 + 14 * (1 - k * k) + (k >= 1 ? 0.35 * Math.exp(-(t - TS) * 7) * Math.abs(Math.sin((t - TS) * 14)) : 0), 38), s: k > 0 ? 0.34 : 0.001 }; } } }));
  fx(TS, 'impact', () => V(-13.4, 2.6, 38.2), 0.9);
  const T1 = TB(14) - 0.06, TT = WT(14, 'trophy');
  shot(T1, 'day', hold(T1, { tg: V(-13.4, 1.5, 38), w: 1.55, yaw: 74, elev: 1, fov: 40 }, [{ T: WT(14, 'just') - 0.05, f: 24, w: 1.2 }], { type: 'ms' }), (u, t) => { const k = ease(WT(14, 'just'), TT, t); trophyIn(t, lerp(1.1, 1.16, k), P, E - 0.2, [[0, 'sceptical'], [WT(14, 'just'), 'grin']], { z: lerp(0.32, 0.5, k) }); cheerers(t, [[H1, -15.4, 36.5, 1.2], [R3, -15.8, 39.2, 1.4]]); }, Q_({ focusOn: YOU, q: { noRoadCars: true } }));
  fx(TT - 0.1, 'sparkle', () => V(-12.9, 1.75, 38), 0.24); }
}
