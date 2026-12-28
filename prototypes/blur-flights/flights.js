// Blurred camera flights test (28 Dec 2026): world, cast, action and the one continuous camera. See flights.html.
// WORLD (one scene, metres): the 043 ballpark at the origin (home plate 0,0,0; first-base dugout near 12,-4; the grandstand
// wraps to x 29), a lane with 1930s cars at x 34, and the creek behind it (its own origin at CX, turned so its far bank is +x).
// The camera always looks roughly along +x, so no flight ever spins: it goes up and over the stand, along the bank, into the
// ball, and pulls straight back out again.
// HOLDS (words of the timeline) and FLIGHTS F1..F5: H1 the umpire's ball squirts away, F1 chase it over the stand, H2 young YOU
// runs through the creek, F2 with his jump, H3 he lands in the pudding mud, F3 along the reeds, H4 YOU scoops a jar, F4 into the
// ball, H5 the rub, F5 back out over the stand with the thrown ball, H6 the umpire catches it: it doesn't slip.
// Every value is a pure function of t (sub-frames and split renders).
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, RY, makeSticky, frame, HEADUP, scene, cam, A, fx, K, std, CAM, inkClass } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const smoother = CAM.smoother, bell = (a, b, c, d, t) => ease(a, b, t) * (1 - ease(c, d, t));

// ---------------- one world ----------------
const CX = 54, CY = -0.47, CZ = -6, HOLE = { x0: 38, x1: 114, z0: -30, z1: 54 };
const PARK = BP.ballpark(THREE, { hole: HOLE }); PARK.userData.cam = cam; X.addSet('park', PARK);
const CREEK = BP.creek(THREE, { x0: -24, nearZ: 16, clearNear: 14, clearFar: [-3.4, 13], houseX: 1.6, bucket: false }); CREEK.userData.cam = cam; CREEK.position.set(CX, CY, CZ); CREEK.rotation.y = -Math.PI / 2; X.addSet('creek', CREEK);
const CR = (x, y, z) => CREEK.localToWorld(V(x, y, z)), gnd = (x, z) => CREEK.userData.groundY(x, z), CG = (x, z, dy = 0) => CR(x, gnd(x, z) + dy, z);
const DUG = (x, z) => PARK.localToWorld(PARK.userData.dugoutAt(x, z));
// the lane between the park and the creek, with cars from the model library
const laneT = K.paint(THREE, 256, 256, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#c9a877'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(214,184,136)', 'rgb(186,152,104)'], 0.1, 0.25, 8, 50); }, { strength: 0.6, blur: 2 });
laneT.map.wrapS = laneT.map.wrapT = THREE.RepeatWrapping; laneT.map.repeat.set(1, 30);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 150).rotateX(-Math.PI / 2), std('#ffffff', { map: laneT.map, roughness: 0.95 })); m.position.set(34, 0.02, 0); m.receiveShadow = true; m.userData.noCheck = true; inkClass(m, 'silhouette'); scene.add(m); }
const load = async (n, o) => { try { return await A.loadModel(n, o); } catch (e) { console.error('model', n, e.message); return null; } };
const [TRUCK, CAR1, CAR2, CAR3, BUS] = await Promise.all([load('pickup_1930s'), load('car_1938'), load('car_1936'), load('car_1938', { color: '#c8402e' }), load('city_bus_1940s')]);
const parked = (m, x, z, ry) => { if (!m) return; m.position.set(x, 0.02, z); m.rotation.y = ry; m.traverse(o => (o.userData.noCheck = true)); scene.add(m); };
parked(CAR1, 32.6, -11.5, -Math.PI / 2); parked(CAR2, 32.6, -1.5, -Math.PI / 2); parked(CAR3, 32.6, 5, -Math.PI / 2); parked(BUS, 32.8, -21, -Math.PI / 2); parked(TRUCK, 35.4, 0, Math.PI / 2);

// ---------------- cast ----------------
const mk = (spec) => X.addCast(makeSticky(THREE, spec)), mkCoach = () => { const c = mk(BP.coachSpec()); BP.uniform(THREE, c); BP.dressCoach(THREE, c); return c; };
const YOU = mkCoach(), YOUC = mkCoach(), YOUNG = mk(BP.youngSpec()), UMP = mk(BP.umpSpec(2)), PL1 = mk(BP.playerSpec(2)), PL2 = mk(BP.playerSpec(4));
for (const c of [PL1, PL2]) BP.uniform(THREE, c); for (const c of [YOU, YOUC, PL1, PL2]) BP.capBill(THREE, c);
{ const b = BP.ballBag(THREE); b.position.set(...BP.BAG_AT); UMP.body.add(b); }
const BALL = X.addProp(BP.baseball(THREE, {})), WARM = X.addProp(BP.baseball(THREE, {})), JAR = X.addProp(BP.mudJar(THREE, {})), GLOB = X.addProp(BP.mudGlob(THREE)), GLOB2 = X.addProp(BP.mudGlob(THREE)); for (const g of [GLOB, GLOB2]) g.traverse(o => (o.userData.wade = true));

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry - (c.inCreek ? Math.PI / 2 : 0), pose, E(ex), t, o);
YOUC.inCreek = YOUNG.inCreek = true;   // creek yaws are given in the creek's own frame
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const handTo = (c, side, w) => { c.root.updateMatrixWorld(true); const l = c.body.worldToLocal(w.clone()), sg = side === 'l' ? -1 : 1, armOut = 0.184 - 0.135;
  const x = (l.x - sg * armOut) / 0.8, ly = l.y, y = ly < 0.92 ? ly - 0.02 : ly < 1.27 ? (ly - 0.29) / 0.7 : ly + 0.13; return [x, y, l.z / 0.55]; };
const hw = (c, s) => c.handWorld(s, V(0, 0, 0)), RL = (c, x, y, z) => c.root.localToWorld(V(x, y, z)), mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const putBall = (B, p, s = {}, k = 1) => { B.visible = true; B.position.copy(p); B.scale.setScalar(k); B.userData.set(s); B.updateMatrixWorld(true); };

// ---------------- flying drops: water and mud (pure bursts, drops land and stay as flat splats) ----------------
const BURSTS = [];
const pool = (n, mat) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat, n); m.frustumCulled = false; m.castShadow = true; m.userData.noCheck = true; m.userData.noFit = m.userData.wade = true; inkClass(m, 'world'); scene.add(m); return m; };
const MUDP = pool(170, std('#4a2814', { roughness: 0.15 })), WATP = pool(700, std('#bfe6fa', { roughness: 0.1, emissive: '#5aa8d8', emissiveIntensity: 0.35 }));
const burst = (T, kind, at, n, o = {}) => BURSTS.push({ T, kind, at, n, v: 2.4, up: 3, s: 0.04, seed: BURSTS.length * 7 + 3, floor: at.y, dir: [0, 0], ...o });
const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), P3 = V(0, 0, 0), S3 = V(0, 0, 0);
function drops(t) { let im = 0, iw = 0;
  for (const b of BURSTS) { const u = t - b.T; if (u < 0 || u > (b.kind === 'mud' ? 2.2 : 0.9)) continue; const r = K.rng(b.seed + 11);
    for (let i = 0; i < b.n; i++) { const a = r() * 6.283, sp = b.v * (0.35 + 0.65 * r()), vy = b.up * (0.4 + 0.6 * r()), sz = b.s * (0.45 + 0.9 * r()), G = 9.5;
      const y0 = 0.03, tl = (vy + Math.sqrt(vy * vy + 2 * G * y0)) / G, k = Math.min(u, tl), land = u >= tl;
      P3.set(b.at.x + (Math.cos(a) * sp + b.dir[0]) * k, land ? b.floor + 0.012 : b.at.y + y0 + vy * k - G / 2 * k * k, b.at.z + (Math.sin(a) * sp + b.dir[1]) * k);
      if (land && b.kind !== 'mud') continue; const f = land ? 1 - ease(tl + 0.9, tl + 1.3, u) : 1; S3.set(sz * (land ? 1.5 : 1), sz * (land ? 0.25 : 1.25), sz * (land ? 1.5 : 1)).multiplyScalar(Math.max(0.001, f));
      M4.compose(P3, Q0, S3); if (b.kind === 'mud') { if (im < 170) MUDP.setMatrixAt(im++, M4); } else if (iw < 700) WATP.setMatrixAt(iw++, M4); } }
  MUDP.count = im; WATP.count = iw; MUDP.visible = im > 0; WATP.visible = iw > 0; MUDP.instanceMatrix.needsUpdate = WATP.instanceMatrix.needsUpdate = true; }

// ---------------- key times ----------------
const T = { moans: WT(0, 'moans'), slip: WT(0, 'slippery'), balls: WT(0, 'balls'), you: WT(1, 'You'), creek: WT(1, 'creek'), jersey: WT(1, 'Jersey'), wit: WT(1, 'with'), mud: WT(1, 'mud'), choc: WT(1, 'chocolate'), pud: WT(1, 'pudding'),
  you2: WT(2, 'You'), scoop: WT(2, 'scoop'), jar: WT(2, 'jar'), rub: WT(2, 'rub'), on: WT(2, 'on'), ball: WT(2, 'ball'), shine: WT(2, 'shine'), gone: WT(2, 'gone'), but: WT(2, 'but'), leather: WT(2, 'leather'), stays: WT(2, 'stays'), perfect: WT(2, 'perfect') };
const F1 = [T.balls - 0.05, T.balls + 0.85], F2 = [T.mud - 0.62, T.mud + 0.02], F3 = [T.you2 - 0.25, T.you2 + 0.37], F4 = [T.rub - 0.02, T.rub + 0.5], F5 = [T.but - 0.06, T.but + 0.84];
const FL = [F1, F2, F3, F4, F5], CATCH = F5[1] - 0.02;

// ---------------- places ----------------
const YS = DUG(0.3, 3.1), UA = DUG(-2.6, 3.9), UB = DUG(-1.0, 3.3);
const WZ = -3.1, RUN0 = [-4.6, WZ], RUN1 = [0.5, WZ + 0.15], LAND = [1.7, -1.3], JUMP = [T.mud - 0.5, T.mud - 0.02], RUNT = [F1[0] + 0.3, JUMP[0]];
const runX = (t) => lerp(RUN0[0], RUN1[0], clamp((t - RUNT[0]) / (RUNT[1] - RUNT[0])));
const KQ = 0.85, crouch = (q) => [0.11, 0.05 + 0.36 * q, -0.38 * q];   // how deep they crouch, back foot on the ground (the stock kneel sinks it)
const KN = [8.2, -1.35];
{ const n = 13; for (let i = 0; i < n; i++) { const tt = lerp(RUNT[0], RUNT[1], (i + 0.5) / n), p = CR(runX(tt) + 0.05, BP.WATER_Y + 0.02, WZ + (i % 2 ? 0.12 : -0.08)); burst(tt, 'water', p, 34, { v: 1.4, up: 3.0, s: 0.024, dir: [0, 1.5] }); }
  burst(JUMP[0] + 0.02, 'water', CR(RUN1[0], BP.WATER_Y, RUN1[1]), 60, { v: 2, up: 4.2, s: 0.032 });
  burst(JUMP[1], 'mud', CG(LAND[0], LAND[1], 0.03), 90, { v: 2.0, up: 3.6, s: 0.05 });
  burst(T.scoop + 0.12, 'mud', CG(KN[0] + 0.35, KN[1] + 0.42, 0.03), 34, { v: 0.9, up: 2.0, s: 0.03 }); }

// ---------------- the camera: holds and flights ----------------
const DC = { ms: 24, ws: 5, in: 26 };
const hold = (tg, w0, yaw, elev, t0, o = {}) => (t) => { const w = w0 * Math.exp(-(o.push ?? 0.055) * (t - t0)), g = (typeof tg === 'function' ? tg(t) : tg).clone(); g.y += (o.oy ?? HEADUP) * w; return { ...frame(g, w, yaw + (o.dyaw || 0) * (t - t0), elev, 40), focus: o.focus, dof: o.dof ?? DC.ms }; };
const H = [
  hold(YS.clone().lerp(UB, 0.5).add(V(0, 1.4, 0)), 2.6, -80, 3, 0, { focus: UMP, dyaw: 5, push: 0.12 }),
  hold((t) => CR(runX(Math.min(t, JUMP[0])) + 0.25, 0.62, WZ), 2.7, -84, 6, F1[1], { oy: -0.08, focus: YOUNG, dof: DC.ws, dyaw: 2 }),
  hold(CG(LAND[0] + 0.05, LAND[1], 0.78), 1.75, -78, 9, F2[1], { focus: YOUNG, push: 0.1, dyaw: 3 }),
  hold(CG(KN[0] + 0.05, KN[1], 0.95), 1.75, -103, 6, F3[1], { focus: YOUC, push: 0.1, dyaw: -3 }),
  hold(CG(KN[0] + 0.06, KN[1] + 0.35, 1.28), 0.92, -97, 7, F4[1], { oy: -0.04, dof: DC.in, push: 0.12, dyaw: 4, focus: null }),
  hold(UB.clone().lerp(YS, 0.12).add(V(0, 1.68, 0)), 1.7, -74, 3, F5[1], { focus: UMP, push: 0.12, dyaw: 2 }) ];
const arc = (ed) => Math.pow(Math.sin(Math.PI * Math.pow(ed, 0.68)), lerp(0.9, 1.5, ed));   // ed = share of the way from the dugout: steep over the stand, gentle over the creek
const LIFT = [15.5, 0.9, 1.1, 0.0, 15.5];   // how high each flight arcs (m)
function camAt(t) { let i = 0; while (i < FL.length && t >= FL[i][1]) i++;
  const f = FL[i]; if (i >= FL.length || t <= f[0]) return { ...H[i](t), far: false, e: 0 };
  const e = smoother((t - f[0]) / (f[1] - f[0])), a = H[i](t), b = H[i + 1](t), p = a.p.clone().lerp(b.p, e), big = LIFT[i] > 5, s = big ? arc(i === 0 ? e : 1 - e) : Math.sin(Math.PI * e); p.y += LIFT[i] * s;
  const da = a.l.clone().sub(a.p), db = b.l.clone().sub(b.p), La = da.length(), Lb = db.length(), d = da.divideScalar(La).lerp(db.divideScalar(Lb), e); d.y += (big ? -0.42 : -0.05) * s * s; d.normalize();
  return { p, l: p.clone().addScaledVector(d, lerp(La, Lb, e)), fov: 40 + (big ? 14 : 4) * s, focus: e < 0.5 ? a.focus : b.focus, dof: lerp(a.dof, b.dof, e) * (1 - Math.min(1, 4 * s)), far: big && s > 0.25, e }; }

// ---------------- the ball in the air ----------------
// from P0 (hand) to P1 (hand or mud): leaves and lands on its own arc, and rides about 5 m ahead of the lens in between, so the eye
// always has one sharp thing to follow while the world streaks past
function airBall(t, a, b, P0, P1) { const k = clamp((t - a) / (b - a)), arc = P0.clone().lerp(P1, k * k * (3 - 2 * k)); arc.y += 16 * Math.sin(Math.PI * k);
  const c = camAt(t), d = c.l.clone().sub(c.p).normalize(), ride = c.p.clone().addScaledVector(d, 4.6).add(V(0, 0.28 * Math.cos(k * 5), 0.35 * Math.sin(k * 6 + 0.5))), w = ease(a, a + 0.24, t) * (1 - ease(b - 0.26, b, t));
  return { p: arc.lerp(ride, w), k: 1 + 0.9 * w }; }

// ---------------- the action ----------------
const DRY = { mud: 0, wet: 0, stain: 0 };
function act(t) {
  for (const c of X.CAST) { c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.turn = null; }
  JAR.userData.set({ lid: 0, fill: 0.85 }); drops(t);
  if (TRUCK) TRUCK.position.z = -30 + 7.5 * t;
  const early = t < F2[0], late = t > F4[1], creekOn = t > F1[0] && t < F5[1] + 0.05;
  // --- the ballpark ---
  { const s1 = T.slip + 0.06, s2 = F1[0] + 0.02;
    if (early) { const k = clamp(t / 0.62), jg = t > s1 && t < s2, up = ease(0.45, 0.85, t), gone = t >= s2;
      pl(YOU, YS, RY(-80), gone ? 'idle' : 'chin', [[0, 'neutral'], [T.moans, 'sceptical'], [s1, 'surprised'], [s2, 'shock']], t, { k2cam: 0.75, ...(gone ? { hl: [-0.4, 1.35, 0.35], hr: [0.4, 1.35, 0.35] } : {}) }); YOU.body.rotation.x = gone ? -0.08 : -0.07 * Math.abs(Math.sin(t * 4.5 - 0.4)) * ease(0.5, 0.8, t); YOU.root.updateMatrixWorld(true); look(YOU, -0.3, gone ? -0.25 : 0);
      if (k < 1) X.walkTo(UMP, UA, UB, k, 0, 1, RY(-40), 'idle', E('angry'), t, { step: 0.5, hr: [0.36, 1.6, 0.35] });
      else { const j = (t - s1) * 15, hl = jg ? [-0.2 + 0.1 * Math.sin(j), 1.5 + 0.16 * Math.sin(j), 0.42] : gone ? [-0.45, 1.7, 0.25] : [-0.42, 1.25 + 0.22 * Math.sin(t * 9 + 2.4) * up, 0.32], hr = jg ? [0.22 + 0.1 * Math.cos(j), 1.55 - 0.16 * Math.sin(j), 0.42] : gone ? [0.45, 1.8, 0.25] : [0.34 + 0.12 * Math.sin(t * 9) * up, 1.5 + 0.2 * Math.sin(t * 9 + 1) * up, 0.42];
        pl(UMP, UB, RY(-40), 'idle', [[0, 'angry'], [s1, 'shock'], [s2 + 0.1, 'shock']], t, { still: true, k2cam: 0.8, talk: t < s1 ? 0.7 * Math.abs(Math.sin(t * 13)) : 0, hl, hr }); UMP.body.rotation.z = jg ? 0.07 * Math.sin(j * 0.8) : gone ? 0 : 0.06 * Math.sin(t * 9); UMP.body.rotation.x = gone || jg ? 0 : 0.09 * Math.abs(Math.sin(t * 4.5)); UMP.root.updateMatrixWorld(true); look(UMP, 0.1, gone ? -0.3 : 0); } }
    if (late) { const g = t >= CATCH, dn = ease(CATCH + 0.16, CATCH + 0.42, t), hand = mix3([0.36, 1.86, 0.3], [0.2, 1.4, 0.5], dn);
      pl(UMP, UB, RY(-52), 'idle', [[0, 'worried'], [CATCH, 'surprised'], [CATCH + 0.3, 'grin']], t, { still: true, k2cam: 0.85, hr: hand, hl: g ? mix3([-0.35, 1.3, 0.25], [-0.42, 1.62, 0.3], dn) : [-0.35, 1.3, 0.25] });
      UMP.body.position.y -= 0.05 * bell(CATCH, CATCH + 0.06, CATCH + 0.08, CATCH + 0.25, t); look(UMP, 0.12 * dn, g ? -0.05 : -0.25);
      pl(PL1, UB.clone().lerp(YS, 1.75), RY(-86), g ? 'cheer' : 'brow', [[0, 'neutral'], [CATCH, 'laugh']], t, { still: true, k2cam: 0.7 }); }
    // two players keep playing catch in the background
    if (early || late) { const a = DUG(-4.6, 1.9), b = DUG(3.6, 2.1); pl(PL2, a, RY(-60), 'idle', 'happy', t, { still: true, k2cam: 0.6, hr: [0.3, 1.2 + 0.25 * Math.max(0, Math.sin(t * 6)), 0.35] }); }
    if (early) { const c0 = () => hw(UMP, 'r').add(V(0, 0.05, 0.04)), hot = () => hw(UMP, 'r').lerp(hw(UMP, 'l'), 0.5).add(V(0, 0.12, 0.03));
      if (t < s1) putBall(BALL, c0(), { ...DRY, spin: t * 3 }, 1.15);
      else if (t < s2) { const q = ((t - s1) / (s2 - s1)) * 2 % 1, side = Math.sin((t - s1) * 11); putBall(BALL, hot().add(V(0.03, 0.42 * 4 * q * (1 - q), 0.14 * side)), { ...DRY, spin: t * 16 }, 1.15); }
      else { const P1 = CR(runX(F1[1]) + 1.6, BP.WATER_Y, WZ - 0.9), q = airBall(t, s2, F1[1] + 0.02, hot(), P1); if (t < F1[1] + 0.02) putBall(BALL, q.p, { ...DRY, spin: t * 14 }, 1.15 * q.k); } } }
  // --- the creek: young YOU ---
  if (creekOn && t < F3[1]) { const ex = [[0, 'laugh'], [JUMP[0], 'laugh'], [JUMP[1], 'happy'], [T.choc, 'laugh']];
    const runTo = (t) => { const a = CR(RUN0[0], -0.62, RUN0[1]), b = CR(RUN1[0], -0.62, RUN1[1]), k = clamp((t - RUNT[0]) / (RUNT[1] - RUNT[0])), sw = Math.sin(t * 13) * 0.12;
      const p = a.clone().lerp(b, k), yaw = Math.atan2(b.x - a.x, b.z - a.z) - 0.35; YOUNG.root.visible = true; YOUNG.root.position.copy(p); YOUNG.root.rotation.set(0, yaw, 0); YOUNG.face2cam(cam, 0.45);
      YOUNG.pose('run', t, { dir: 0.9, dist: k * a.distanceTo(b), step: 0.62, hl: [-0.48, 1.35 + sw, 0.2], hr: [0.48, 1.35 - sw, 0.2] }); YOUNG.face(E(ex), t, 0, {}); };
    if (t < JUMP[0]) { if (t > RUNT[0]) runTo(t);
      else pl(YOUNG, CR(RUN0[0], -0.62, RUN0[1]), RY(30), 'idle', ex, t, {}); }
    else if (t < JUMP[1]) { const k = (t - JUMP[0]) / (JUMP[1] - JUMP[0]), p = CR(RUN1[0], -0.62, RUN1[1]).lerp(CG(...LAND), k); p.y += 0.95 * 4 * k * (1 - k); const tk = Math.sin(Math.PI * k);
      // take off from exactly where the last running step left him (head, turn), and ease into the leap, so no frame jumps
      const at = (p, tk) => pl(YOUNG, p, RY(20), 'idle', ex, t, { still: true, k2cam: 0.8, hl: [-0.5, 1.35 + 0.4 * tk, 0.15], hr: [0.5, 1.35 + 0.4 * tk, 0.15], fl: [-0.16, 0.05 + 0.3 * tk, 0.15], fr: [0.16, 0.05 + 0.2 * tk, -0.1] });
      const headAt = () => { YOUNG.root.updateMatrixWorld(true); return YOUNG.head.getWorldPosition(V(0, 0, 0)); }, u = 1 - ease(0, 0.2, t - JUMP[0]);
      if (u > 0) { runTo(JUMP[0]); const h0 = headAt(), y0 = YOUNG.root.rotation.y; at(CR(RUN1[0], -0.62, RUN1[1]), 0); const d = h0.sub(headAt()), dy = Math.atan2(Math.sin(y0 - YOUNG.root.rotation.y), Math.cos(y0 - YOUNG.root.rotation.y));
        at(p.add(d.multiplyScalar(u)), tk); YOUNG.root.rotation.y += dy * u; YOUNG.root.updateMatrixWorld(true); }
      else at(p, tk); }
    else { const q = ease(JUMP[1], JUMP[1] + 0.09, t), lift = ease(T.choc - 0.12, T.choc + 0.2, t), sq = Math.sin(t * 16) * 0.05 * lift * (1 - ease(T.pud, T.pud + 0.35, t)), p = CG(LAND[0], LAND[1], 0);
      const o = { still: true, k2cam: 0.8, q: q * KQ, fr: crouch(q * KQ) }; pl(YOUNG, p, RY(50), 'kneel', ex, t, o);
      const g0 = CG(LAND[0] + 0.02, LAND[1] + 0.42, 0.03), dig = bell(JUMP[1] + 0.02, JUMP[1] + 0.14, 98, 99, t), rest = [RL(YOUNG, -0.42, 1.1, 0.2), RL(YOUNG, 0.42, 1.1, 0.2)];
      const L_ = rest[0].lerp(g0.clone().add(V(0, 0, -0.13)), dig).lerp(RL(YOUNG, -0.3, 0.6 + sq, 0.46), lift), R_ = rest[1].lerp(g0.clone().add(V(0, 0, 0.13)), dig).lerp(RL(YOUNG, 0.3, 0.6 - sq, 0.46), lift);
      pl(YOUNG, p, RY(50), 'kneel', ex, t, { ...o, hl: handTo(YOUNG, 'l', L_), hr: handTo(YOUNG, 'r', R_) }); look(YOUNG, 0, 0.18 * (1 - lift));
      for (const [G, s] of [[GLOB, 'l'], [GLOB2, 'r']]) if (dig > 0.9) { G.visible = true; G.position.copy(hw(YOUNG, s)).add(V(0, 0.05, 0)); G.scale.set(1.5, 1.25 + 0.25 * Math.sin(t * 14 + (s === 'l' ? 0 : 2)), 1.5); G.updateMatrixWorld(true); } } }
  // --- the creek: YOU, 1938 ---
  if (t > F2[1] && t < F5[1]) { YOUC.userData.look('shirt'); const KP = CG(...KN), thr = T.but + 0.02, q = KQ * (1 - ease(T.rub + 0.08, T.rub + 0.4, t));
    const ex = [[0, 'focus'], [T.jar, 'grin'], [T.on, 'focus'], [T.gone - 0.1, 'grin']], o = { still: true, k2cam: 0.8, q, fr: crouch(q) };
    const wind = ease(thr - 0.3, thr - 0.05, t), fling = ease(thr - 0.05, thr + 0.1, t);
    pl(YOUC, KP, RY(-48), 'kneel', ex, t, o);
    const mudP = CG(KN[0] + 0.32, KN[1] + 0.45, 0.04), rest = CG(KN[0] - 0.36, KN[1] + 0.4, 0), upP = RL(YOUC, -0.46, 0.78, 0.34), raise = ease(T.jar - 0.2, T.jar + 0.08, t) * (1 - ease(T.rub - 0.2, T.rub + 0.07, t));
    const jp = rest.clone().lerp(upP, raise); jp.y += 0.12 * Math.sin(Math.PI * raise);
    const plunge = bell(T.scoop - 0.12, T.scoop + 0.1, T.scoop + 0.2, T.scoop + 0.42, t), tip = bell(T.scoop + 0.2, T.scoop + 0.4, T.jar + 0.05, T.jar + 0.3, t);
    const bp = RL(YOUC, 0.02, 1.2, 0.42); bp.y = KP.y + 1.24; const a = t * 17, rub = ease(T.rub + 0.1, T.rub + 0.38, t), rest2 = CG(KN[0] + 0.5, KN[1] + 0.3, 0.05), grab = T.rub + 0.02, reach = ease(T.rub - 0.22, grab, t);   // the left hand sets the jar down while the right picks the ball up
    let L_ = jp.clone().add(V(0, 0.08, 0.07)), R_ = RL(YOUC, 0.3, 0.75, 0.35).lerp(mudP, plunge).lerp(jp.clone().add(V(0, 0.27, 0.02)), tip).lerp(rest2.clone().add(V(0, 0.07, 0)), reach);
    L_ = L_.lerp(bp.clone().add(V(-0.02, -0.045, -0.06)), rub); R_ = R_.lerp(bp.clone().add(V(-0.05, 0.05 * Math.sin(a), 0.055 + 0.045 * Math.cos(a))), rub);
    const hrT = mix3(mix3(handTo(YOUC, 'r', R_), [0.32, 1.78, -0.2], wind), [0.24, 1.72, 0.55], fling), hlT = mix3(handTo(YOUC, 'l', L_), [-0.42, 1.3, 0.3], wind);
    // the lean turns the whole body, legs too, so the feet are turned back by the same amount: they stay planted on the bank
    const lx = -0.12 * wind + 0.3 * fling + 0.12 * plunge + 0.06 * reach * (1 - rub), lz = -0.24 * reach * (1 - rub), FZ = 0.55, feet = [[-0.11, 0.05 + 0.36 * q, 0.34 * q], crouch(q)], B_ = YOUC.body;   // FZ: the rig flattens foot depth by this
    B_.updateWorldMatrix(true, false); const flat = B_.matrixWorld.clone(); B_.rotation.x = lx; B_.rotation.z = lz; B_.updateWorldMatrix(true, false);
    const [fl, fr] = feet.map((f) => { const v = V(f[0], f[1], f[2] * FZ).applyMatrix4(flat).applyMatrix4(B_.matrixWorld.clone().invert()); return [v.x, v.y, v.z / FZ]; });
    pl(YOUC, KP, RY(-48), 'kneel', ex, t, { ...o, fl, fr, hl: hlT, hr: hrT }); YOUC.body.rotation.x = lx; YOUC.body.rotation.z = lz; YOUC.root.updateMatrixWorld(true); look(YOUC, 0.04, 0.16 * (1 - ease(T.jar - 0.2, T.jar, t)));
    JAR.visible = true; JAR.position.copy(jp); JAR.rotation.set(0, YOUC.root.rotation.y, 0); JAR.scale.setScalar(1.25); JAR.userData.set({ lid: 0, fill: lerp(0.12, 0.9, ease(T.scoop + 0.2, T.jar, t)) }); JAR.updateMatrixWorld(true);
    if (t < T.jar + 0.05 && t > T.scoop) { GLOB.visible = true; GLOB.position.copy(hw(YOUC, 'r')).add(V(0, 0.03, 0)); GLOB.scale.setScalar(1.2); GLOB.updateMatrixWorld(true); }
    const mud = ease(T.on, T.gone, t), wet = 0.9 * Math.sin(Math.PI * clamp((t - T.on + 0.1) / (T.gone + 0.15 - T.on))), st = { mud, wet, spin: Math.sin(a) * 0.5 + t * 1.5, spinY: 0.5 };
    if (t >= grab && t < thr) { const inH = hw(YOUC, 'r').add(V(0, 0.04, 0)); putBall(BALL, rest2.clone().lerp(inH, ease(grab, grab + 0.06, t)).lerp(bp, rub).lerp(inH, wind), st, 1.25); }
    else if (t < grab) putBall(BALL, rest2, DRY, 1.25);
    if (t >= thr && t < CATCH) { const q2 = airBall(t, thr, CATCH, hw(YOUC, 'r'), hw(UMP, 'r').add(V(0, 0.05, 0))); putBall(BALL, q2.p, { mud: 1, spin: t * 14 }, 1.2 * q2.k); } }
  if (t >= CATCH) putBall(BALL, hw(UMP, 'r').add(V(0, 0.06, 0.03)), { mud: 1, spin: 0.6 + 0.9 * ease(CATCH + 0.4, CATCH + 1.2, t), spinY: 0.7 }, 1.2);
  WARM.visible = false; }
const crowd = (t) => ({ cheer: Math.max(0.3, t > CATCH ? 0.95 : 0), hush: 0, stand: t > CATCH ? ease(CATCH, CATCH + 0.4, t) : ease(F1[0] - 0.3, F1[0] + 0.1, t) * 0.5 });
const sets = (t) => { PARK.userData.update(t, { crowd }); CREEK.userData.update(t, {}); };

fx(T.moans + 0.2, 'sparkle', () => BALL.position.clone().add(V(-0.1, 0.05, 0.04)), 0.32);
fx(T.slip + 0.08, 'sparkle', () => BALL.position.clone().add(V(-0.1, 0.05, 0.04)), 0.4);
fx(T.jar + 0.05, 'sparkle', () => JAR.position.clone().add(V(-0.12, 0.2, 0.06)), 0.32);
fx(CATCH, 'impact', () => BALL.position.clone().add(V(0.1, 0.0, 0)), 0.5);
fx(T.perfect + 0.05, 'sparkle', () => BALL.position.clone().add(V(-0.12, 0.06, 0.05)), 0.42);
const blur = (t) => { const c = camAt(t); return c.e <= 0 ? 0 : (t > F1[0] && t < F1[1]) || t > F5[0] ? 0.6 : 0.45; };   // shutter in frames
return { camAt, act, sets, blur, shots: [0, ...FL.flatMap(f => f)], skip: [], T, FLIGHTS: FL };
}
