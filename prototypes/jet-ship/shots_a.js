// TEST CLIP (29 Dec 2026): the Alraigo landing, 1983. One world: a container ship at sea (bow +x), the jet (nose +x) and a flower van on its boxes.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeExt } from '../ricks-look/extmodel.js';
import * as MOD from '../ricks-look/modern.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, shot, cam, DUR, fx, makeSticky, inkClass, K, A, CAM } = X; const PI = Math.PI, D2R = PI / 180;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* falls back */ }
const EXT = makeExt(THREE, GLTFLoader, inkClass);
const lin = (a, b, t) => clamp((t - a) / (b - a)), raw = (t0, fn, type = 'ws') => { const f = (s) => fn(t0 + s); f.sec = true; f.type = type; return f; };
// ---------- world ----------
const SEA = new THREE.Group(), water = K.makeSea(THREE, { size: 3200 }); SEA.add(water); inkClass(water, 'occluder');
const [SHIP, JET, VAN] = await Promise.all([EXT.load('v_ship', 260), EXT.load('v_seaharrier', 14.2, { ry: PI / 2, glass: 0.28 }), A.loadModel('van', { color: '#ff9ec4' })]);
SHIP.position.y = -8; SEA.add(SHIP); SEA.userData.skipTone = [water]; X.addSet('sea', SEA);
const RC = new THREE.Raycaster(), topY = (x, z) => { RC.set(V(x, 300, z), V(0, -1, 0)); const h = RC.intersectObject(SHIP, true)[0]; return h ? h.point.y : 0; };
const JX = 88, Y = topY(JX, 0);
X.addProp(JET); X.addProp(VAN);
// FLORES sign on both sides of the van, flowers on the roof
const sign = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 320; const x = c.getContext('2d'); x.fillStyle = '#fff6ee'; x.beginPath(); x.roundRect(8, 8, 1008, 304, 60); x.fill(); x.lineWidth = 14; x.strokeStyle = '#2f8f4a'; x.stroke(); x.fillStyle = '#d8264a'; x.font = '800 190px Poppins'; x.textAlign = 'center'; x.fillText('FLORES', 512, 228); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.66), new THREE.MeshStandardMaterial({ map: sign, roughness: 0.7 })); m.position.set(-0.85, 1.12, s * 0.985); m.rotation.y = s > 0 ? 0 : PI; m.userData.noCheck = true; VAN.add(m); }
// ---------- cast ----------
const mk = (spec, n) => { const c = X.addCast(makeSticky(THREE, spec)); c.qaName = n; return c; };
const PILOT = mk({ costume: { base: '#6d7d45', vest: '#8c9c5c' }, hat: 'none', hair: '#5a3a22', hairStyle: 'side', seed: 7 }, 'pilot');
const SAIL = mk({ costume: { base: '#ff8a2a', vest: '#ffd23a' }, hat: 'knit', seed: 21 }, 'sailor'), SAIL2 = mk({ costume: { base: '#2f7fd0', vest: '#f2ece0' }, hat: 'beanie', seed: 33 }, 'sailor2');
const ALL = [PILOT, SAIL, SAIL2];
const GAUGE = X.addProp(MOD.fuelGauge(THREE, { level: 0.3 }));
const RADIO = new THREE.Group(), RS = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; let last = -1;
  return { t, draw(on) { if (on === last) return; last = on; x.fillStyle = on ? '#123a22' : '#2a0d10'; x.fillRect(0, 0, 512, 256); x.fillStyle = on ? '#7dff9a' : '#ff4a4a'; x.font = '800 104px Poppins'; x.textAlign = 'center'; x.fillText(on ? 'RADIO' : 'DEAD', 256, on ? 118 : 165); if (on) for (let i = 0; i < 9; i++) x.fillRect(70 + i * 42, 200 - 8 * (i % 4), 24, 20 + 8 * (i % 4)); t.needsUpdate = true; } }; })();
{ const st = (c, e) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...(e || {}) }), add = (g, m, x, y, z, rx = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.x = rx; q.castShadow = true; RADIO.add(q); inkClass(q, 'world'); return q; };
  add(new THREE.BoxGeometry(0.62, 0.46, 0.24), st('#5b6350'), 0, 0.23, 0); add(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: RS.t, toneMapped: false }), -0.05, 0.31, 0.123);
  for (const x of [-0.19, -0.02, 0.15]) add(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 20), st('#1d2026'), x, 0.1, 0.14, PI / 2); add(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 8), st('#1d2026'), 0.25, 0.75, -0.04); add(new THREE.SphereGeometry(0.03, 12, 12), st('#ff4a4a'), 0.25, 1.07, -0.04); }
RADIO.traverse((m) => { m.userData.noCheck = true; }); X.addProp(RADIO);
// petals: burst of flat flowers, pure function of time
const NP = 320, petM = new THREE.InstancedMesh(new THREE.ShapeGeometry((() => { const f = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * PI, q = 0.115 + 0.03 * Math.cos(a * 5); i ? f.lineTo(Math.cos(a) * q, Math.sin(a) * q) : f.moveTo(q, 0); } return f; })()), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), NP); petM.frustumCulled = false; petM.userData.noCheck = petM.userData.noFit = true; inkClass(petM, 'world'); X.scene.add(petM);
{ const C = ['#ff4f7a', '#ffd23a', '#ffffff', '#ff8a2a', '#c04fd8', '#4fae4a'].map((c) => new THREE.Color(c)); for (let i = 0; i < NP; i++) petM.setColorAt(i, C[i % 6]); }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler();
const petals = (t, T0, at) => { const u = t - T0; petM.visible = u > 0; if (u <= 0) return; const r = K.rng(5);
  for (let i = 0; i < NP; i++) { const a = r() * 6.283, sp = 1 + r() * 4.2, up = 3 + r() * 5.5, d = 0.55 + r() * 0.35, k = (1 - Math.exp(-d * u * 1.6)) / (d * 1.6), g = 4.4, y = at.y + 1.6 + up * k - g * (u - k) * 0.75, fl = Y + 0.03, land = y <= fl;
    const sw = Math.sin(u * 3 + i) * 0.25 * Math.min(1, u); EU.set(land ? -PI / 2 : i + u * (3 + r() * 5), i * 2.1, land ? 0 : i + u * 4); M4.compose(V(at.x + Math.cos(a) * sp * k + sw, Math.max(fl + (i % 7) * 0.004, y), at.z + Math.sin(a) * sp * k * (Math.sin(a) > 0 ? 0.5 : 1)), Q.setFromEuler(EU), V(1, 1, 1).multiplyScalar(0.7 + r() * 0.7)); petM.setMatrixAt(i, M4); }
  petM.instanceMatrix.needsUpdate = true; };
// ---------- helpers ----------
const T = { ship0: WT(0, 'ship'), because: WT(0, 'because'), radio: WT(1, 'radio'), dead: WT(1, 'dead'), and1: WT(1, 'and'), fuel: WT(1, 'fuel'), then: WT(2, 'Then'), ship2: WT(2, 'ship'), stacked: WT(2, 'stacked'), boxes: WT(2, 'boxes'), made: WT(3, 'made'), but: WT(3, 'But'), slid: WT(3, 'slid'), straight: WT(3, 'straight'), van: WT(3, 'van'), sorry: TB(4) };
const LAND0 = Math.min(T.ship0 + 0.12, T.because - 0.35), LAND1 = T.made + 0.02, SL0 = T.slid - 0.1, HIT = T.van - 0.02, S0X = JX + 3, S1X = JX - 6.5;
const jet = (x, y, z, o = {}) => { JET.visible = true; JET.position.set(x, y, z); JET.rotation.set(o.roll || 0, o.yaw || 0, o.pitch || 0, 'YXZ'); JET.updateMatrixWorld(true); };
// the pilot in his seat: legs inside the nose, turned toward the lens by k
const seat = (t, pose, ex, o = {}) => { const p = JET.localToWorld(V(3.98, 1.42, 0)); const toCam = Math.atan2(cam.position.x - p.x, cam.position.z - p.z), fwd = JET.rotation.y + PI / 2; let d = toCam - fwd; d = Math.atan2(Math.sin(d), Math.cos(d)); PILOT.place(cam, p, fwd + d * (o.k ?? 0.7) + (o.turn || 0), pose, ex, t, { still: true, scale: 1, ...o }); PILOT.seat = JET; PILOT.head.rotation.y += o.head || 0; };
const reset = () => { for (const c of ALL) { c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.setTalk(null); } petM.visible = false; RADIO.visible = false; if (water.userData.U?.uT) water.userData.U.uT.value = 0; };
const seaT = (t) => { if (water.userData.U?.uT) water.userData.U.uT.value = t * 2; };
const van = (hit = 0, t = 0) => { VAN.visible = true; const k = hit > 0 ? 1 - Math.exp(-hit * 9) : 0, wob = hit > 0 ? Math.sin(hit * 26) * Math.exp(-hit * 5) : 0; VAN.position.set(VX - 1.1 * k, Y, 0.2); VAN.rotation.set(0.05 * wob, 0.5 * 0 + 0.16 * k, 0.1 * k + 0.06 * wob); VAN.scale.set(1 - 0.2 * k, 1 + 0.03 * k, 1 + 0.05 * k); VAN.updateMatrixWorld(true); };
const VX = S1X - 7.1 - 2.35, S9 = T.sorry - 0.12;
const face = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const S_ = (o = {}) => ({ place: 'sea', noFit: true, arc: 0, sunYaw: 1, ...o });
const wave = (c, p, t, ex, o = {}) => { const a = Math.sin(t * 15); c.place(cam, p, face(p, o.off || 0), 'idle', ex, t, { still: true, hl: [-0.42 - 0.12 * a, 1.95, 0.1], hr: [0.42 - 0.12 * a, 1.95, 0.1] }); };
const run = (c, a, b, t, t0, t1, ex) => { const k = lin(t0, t1, t), p = a.clone().lerp(b, k), sw = Math.sin(t * 13) * 0.14; c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0); c.face2cam(cam, 0.6); c.pose('run', t, { dir: 1, dist: k * a.distanceTo(b), step: 0.6, hl: [-0.5, 1.5 + sw, 0.2], hr: [0.5, 1.5 - sw, 0.2] }); c.face([[-9, ex]], t, 0, {}); };
const dustRow = (t0, x, z, n = 4) => { for (let i = 0; i < n; i++) fx(t0 + i * 0.05, 'dust', V(x + (i % 2 ? 1.6 : -1.6) * (1 + i * 0.2), Y + 0.25, z + (i % 3 - 1) * 1.2), 2.2); };
// ---------- 0 "This pilot landed his fighter jet on a cargo ship": hovering down onto the boxes, a sailor flapping his arms in front
const hoverY = (t) => Y + 2.3 * Math.pow(1 - lin(0, LAND0, t), 1.6) + (t < LAND0 ? 0.05 * Math.sin(t * 9) : -0.1 * Math.exp(-(t - LAND0) * 7) * Math.cos((t - LAND0) * 20) * 0.6);
shot(0, 'day', raw(0, (t) => { const k = lin(0, T.because, t); return { p: V(JX + 12.3 - 0.7 * k, Y + 2.5 + 0.3 * k, 6.7 - 0.8 * k), l: V(JX + 4.6, Y + 2.55 - 0.35 * k, 0.5), fov: 47, dof: 4 }; }),
  (u, t) => { reset(); seaT(t); jet(JX, hoverY(t), 0, { roll: 0.035 * Math.sin(t * 5) * (t < LAND0 ? 1 : 0), pitch: 0.03 * Math.sin(t * 3.3) * (t < LAND0 ? 1 : 0) }); seat(t, 'idle', [[0, 'worried'], [LAND0, 'shock']], { hl: [-0.2, 1.15, 0.3], hr: [0.2, 1.15, 0.3], head: 0.15 * Math.sin(t * 6) });
    const p = V(JX + 7.9, Y, 3.6); t < LAND0 - 0.1 ? wave(SAIL, p, t, 'shock', { off: -0.5 }) : run(SAIL, p, V(JX + 8.4, Y, 7.4), t, LAND0 - 0.1, LAND0 + 1.0, 'shock'); }, S_({ focusOn: PILOT, kicks: [[LAND0, 9]] }));
dustRow(LAND0, JX + 3, 1.6, 6); for (let i = 0; i < 5; i++) fx(0.05 + i * 0.28, 'dust', V(JX - 1 + (i % 3) * 1.7, Y + 0.3, 1.8 + (i % 2)), 1.7);
// ---------- 1 "because he couldn't find his own": high over an empty sea, he looks left, right, shrugs
const AIR = (t) => V(-300 + 24 * t, 70 + 0.5 * Math.sin(t * 1.7), 420), S1 = T.because - 0.05, S2 = TB(1) - 0.04;
const cockpit = (t, az, el, d, dy = 0) => { const c = AIR(t).add(V(3.95, 2.75 + dy, 0)); return { p: c.clone().add(V(Math.cos(az) * Math.cos(el) * d, Math.sin(el) * d, Math.sin(az) * Math.cos(el) * d)), l: c, fov: 40 }; };
const fly = (t) => { const a = AIR(t); jet(a.x, a.y, a.z, { roll: 0.06 * Math.sin(t * 2.1), pitch: 0.03 * Math.sin(t * 1.5) }); };
shot(S1, 'day', raw(S1, (t) => ({ ...cockpit(t, 0.95 - 0.12 * (t - S1), 0.16, 5.6 - 0.35 * (t - S1), 0.05), dof: 6 })),
  (u, t) => { reset(); seaT(t); fly(t); const q = t - S1, l = ease(0.05, 0.3, q) * (1 - ease(0.65, 0.95, q)), r = ease(0.65, 0.95, q) * (1 - ease(1.4, 1.65, q)); seat(t, 'idle', [[0, 'worried'], [S1 + 0.7, 'sceptical'], [S1 + 1.4, 'worried']], { head: 0.5 * (l - r), hr: [0.24, lerp(1.15, 1.72, Math.max(l, r)), 0.28], hl: [-0.22, 1.12, 0.3] }); }, S_({ focusOn: PILOT }));
// ---------- 2 "His radio was dead": he thumps the panel
shot(S2, 'day', raw(S2, (t) => ({ ...cockpit(t, 0.72 + 0.16 * (t - S2), 0.1, 3.9 - 0.4 * (t - S2), 0.12), dof: 10 })),
  (u, t) => { reset(); seaT(t); fly(t); const b = Math.abs(Math.sin((t - S2) * 9)); seat(t, 'idle', [[0, 'angry'], [T.dead, 'shock']], { hr: [0.26, 1.12 + 0.42 * b, 0.34], hl: [-0.34, 1.48, 0.12], head: 0.06 * Math.sin(t * 18) }); PILOT.body.rotation.x = 0.07 * (1 - b); RADIO.visible = true; const rp = JET.localToWorld(V(4.66, 1.8, 0.68)); RADIO.position.copy(rp); RADIO.position.y -= 0.02 * (1 - b); RADIO.rotation.set(0, Math.atan2(cam.position.x - rp.x, cam.position.z - rp.z), 0.05 * Math.sin(t * 40) * (1 - b)); RADIO.updateMatrixWorld(true); RS.draw(t < T.dead - 0.05 && Math.sin(t * 37) > -0.3); }, S_({ focusOn: PILOT }));
for (const d of [0.18, 0.52, 0.87]) fx(S2 + d, 'impact', () => JET.localToWorld(V(4.72, 2.62, 0.72)), 0.28);
fx(T.dead + 0.1, 'steam', () => JET.localToWorld(V(4.72, 2.6, 0.62)), 0.5);
// ---------- 2b "and he had minutes of fuel left": the needle drops to empty
const S3 = Math.max(S2 + 1.2, T.and1 - 0.05), GP = V(-260, 90, 520);
shot(S3, 'day', raw(S3, (t) => ({ p: GP.clone().add(V(0.22 * (t - S3) - 0.12, 0.05, 1.75 - 0.18 * (t - S3))), l: GP.clone().add(V(0, -0.04, 0)), fov: 40, dof: 0 }), 'insert'),
  (u, t) => { reset(); seaT(t); GAUGE.visible = true; const k = ease(S3 + 0.15, T.fuel + 0.15, t); GAUGE.userData.setLevel(lerp(0.36, 0.02, k) + 0.012 * Math.sin(t * 40)); GAUGE.position.copy(GP); GAUGE.rotation.set(0, 0, 0.015 * Math.sin(t * 31)); GAUGE.scale.setScalar(1.15); GAUGE.updateMatrixWorld(true); }, S_());
// ---------- 3 "Then he spotted a ship": over the jet's shoulder, the ship ahead; "stacked with flat metal boxes": over the containers as the jet comes in
const S4 = T.then - 0.06, S5 = T.stacked - 0.06, S6 = T.made - 0.4;
shot(S4, 'day', raw(S4, (t) => { const q = t - S4, x = -285 + 46 * q; const p = V(x - 17, 63 - 8 * q, 58 - 6 * q); return { p, l: p.clone().add(V(50, -18, -19)), fov: 50, dof: 0, far: true }; }),
  (u, t) => { reset(); seaT(t); const q = t - S4, x = -285 + 46 * q; jet(x, 53.5 - 8 * q, 50 - 7 * q, { yaw: 0.12, pitch: -0.1, roll: 0.22 * Math.sin(q * 3.2) }); seat(t, 'idle', 'surprised', {}); }, S_({}));
shot(S5, 'day', raw(S5, (t) => { const k = lin(S5, S6, t); return { p: V(JX + 24 - 5 * k, Y + 11 - 4 * k, 17 - 3 * k), l: V(JX - 1 + 3 * k, Y + 4.2 - 1.7 * k, -1 + k), fov: 46, dof: 0, far: true }; }),
  (u, t) => { reset(); seaT(t); van(); const k = lin(S5 - 0.3, LAND1, t), e = 1 - Math.pow(1 - k, 2); jet(lerp(S0X - 34, S0X, e), Y + 9 * Math.pow(1 - k, 1.3), lerp(-9, 0, e), { pitch: 0.12 * (1 - k), roll: 0.1 * Math.sin(t * 4) * (1 - k) }); seat(t, 'idle', 'focus', {}); wave(SAIL, V(JX + 11, Y, 3.4), t, 'shock'); wave(SAIL2, V(JX + 12.4, Y, -3), t + 0.3, 'shock'); }, S_({}));
// ---------- 4 "He made it.": touchdown, arms up
shot(S6, 'day', raw(S6, (t) => { const k = t - S6; return { p: V(S0X + 9.6 - 0.8 * k, Y + 3.1, 5.0 - 0.3 * k), l: V(S0X + 3.9, Y + 2.7, 0.1), fov: 40, dof: 7 }; }),
  (u, t) => { reset(); seaT(t); const b = t < LAND1 ? 0.35 * (1 - lin(S6, LAND1, t)) : -0.07 * Math.exp(-(t - LAND1) * 7) * Math.cos((t - LAND1) * 20); jet(S0X, Y + b, 0); van(); const a = ease(LAND1, LAND1 + 0.16, t), j = 0.06 * Math.sin(t * 20) * a; seat(t, 'idle', [[0, 'focus'], [LAND1, 'laugh']], { hl: [lerp(-0.2, -0.42, a), lerp(1.15, 1.78 + j, a), 0.2], hr: [lerp(0.2, 0.42, a), lerp(1.15, 1.78 - j, a), 0.2] }); wave(SAIL, V(S0X + 3.4, Y, -4.2), t, 'laugh'); }, S_({ focusOn: PILOT, kicks: [[LAND1, 8]] }));
dustRow(LAND1, S0X + 2.5, 1.4, 6);
// ---------- 5 "But the jet slid backwards, straight into a florist's van"
const S7 = T.slid - 0.3, slide = (t) => lerp(S0X, S1X, Math.pow(lin(SL0, HIT, t), 1.55)), S8 = Math.max(S7 + 1.2, T.straight + 0.05);
shot(S7, 'day', raw(S7, (t) => { const x = S0X + 0.8 * (slide(t) - S0X); return { p: V(x + 8.2, Y + 2.6, 9.0), l: V(x + 3.3, Y + 2.2, 0), fov: 46, dof: 4 }; }),
  (u, t) => { reset(); seaT(t); const sl = lin(SL0, SL0 + 0.2, t); jet(slide(t), Y, 0, { yaw: 0.03 * Math.sin(t * 9) * sl, pitch: 0.012 * Math.sin(t * 25) * sl }); van(); const a = Math.sin(t * 22) * sl; seat(t, 'idle', [[0, 'laugh'], [SL0 + 0.05, 'shock']], { hl: [-0.3, 1.3 + 0.2 * a, 0.3], hr: [0.3, 1.3 - 0.2 * a, 0.3], head: -0.45 * ease(SL0 + 0.35, SL0 + 0.6, t) });
    run(SAIL, V(S0X - 1, Y, 4.6), V(S0X + 6.5, Y, 6.4), t, S7, S7 + 1.9, 'shock'); }, S_({ focusOn: PILOT }));
for (let k = 0; k < 9; k++) { const tt = SL0 + 0.12 + k * 0.13; if (tt < S8) { fx(tt, k % 2 ? 'dust' : 'sparkle', V(slide(tt) + 3.4, Y + 0.15, 0.6), k % 2 ? 1.5 : 1.1); fx(tt + 0.04, 'dust', V(slide(tt) - 1.6, Y + 0.2, 1.7), 1.7); } }
shot(S8, 'day', raw(S8, (t) => { const k = t - S8; return { p: V(VX - 5.6 + 0.5 * k, Y + 2.9 + 0.12 * k, 8.8 - 0.4 * k), l: V(VX + 2.2, Y + 1.9, 0), fov: 48, dof: 0 }; }),
  (u, t) => { reset(); seaT(t); const h = t - HIT; jet(slide(t) - 0.0, Y, 0, { pitch: h > 0 ? 0.05 * Math.sin(h * 20) * Math.exp(-h * 5) : 0.01 * Math.sin(t * 25) }); van(h, t); petals(t, HIT, V(VX + 1.0, Y, 0.4)); seat(t, 'idle', 'shock', { hl: [-0.4, 1.7, 0.2], hr: [0.4, 1.7, 0.2] });
    const p = V(VX - 0.6, Y, 3.1); h < -0.25 ? wave(SAIL2, p, t, 'shock', { off: 0.3 }) : run(SAIL2, p, V(VX - 2.6, Y, 5.2), t, HIT - 0.25, HIT + 0.9, 'shock'); }, S_({ focusOn: SAIL2, kicks: [[HIT, 16]] }));
for (let i = 0; i < 4; i++) fx(S9 + 0.1 + i * 0.4, 'steam', V(VX + 2.0, Y + 1.5, 0.9), 0.8);
fx(HIT, 'impact', V(VX + 2.2, Y + 1.7, 1.2), 3.2); for (let i = 0; i < 3; i++) fx(HIT + 0.03 * i, 'dust', V(VX + 1.2 + i, Y + 0.3, 1.4), 1.5);
// ---------- 6 the pilot, in front of the wreck: "Sorry about the van!"
const PP = V(VX + 1.0, Y, 3.4), SP = V(VX + 2.45, Y, 2.6);
shot(S9, 'day', raw(S9, (t) => { const k = t - S9; return { p: V(VX + 0.9 + 0.3 * k, Y + 1.9, 8.6 - 0.45 * k), l: V(VX + 1.45, Y + 1.62, 1.6), fov: 47, dof: 7 }; }, 'ms'),
  (u, t) => { reset(); seaT(t); jet(S1X, Y, 0); van(3, t); petals(t, HIT, V(VX + 1.4, Y, 0.8)); const g = ease(S9 + 0.1, S9 + 0.3, t); PILOT.setTalk((tt) => (tt > T.sorry && tt < DUR - 0.6 ? 0.35 + 0.45 * Math.abs(Math.sin(tt * 14)) : 0)); PILOT.place(cam, PP, face(PP, -0.25), 'idle', [[0, 'worried'], [DUR - 0.75, 'grin']], t, { still: true, hl: [-0.5, lerp(0.9, 1.32, g) + 0.04 * Math.sin(t * 8), 0.25], hr: [lerp(0.4, 0.12, g), lerp(0.9, 1.86, g), -0.08] }); PILOT.body.rotation.z = 0.04 * Math.sin(t * 5);
    SAIL2.place(cam, SP, face(SP, 0.35), 'idle', 'shock', t, { still: true, hl: [-0.22, 1.86, 0.1], hr: [0.22, 1.86, 0.1] }); SAIL2.head.rotation.z = 0.12 * Math.sin(t * 9); }, S_({ focusOn: PILOT }));
X.INSIDE = X.INSIDE || []; X.INSIDE.push(() => (PILOT.root.visible && PILOT.seat === JET ? [{ item: PILOT.root, container: JET }] : []));
}
