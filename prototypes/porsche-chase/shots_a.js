// TEST CLIP (29 Dec 2026): the Belgrade Phantom, 1979. One world: a big city roundabout at night (centre 0,0; road radius 12.5-23), a white Porsche with its
// roof panel off (the real one was a Targa) and all badges removed, small white police cars, two buses and a crowd.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeExt } from '../ricks-look/extmodel.js';
import * as CC from '../ricks-look/carchase.js';
import { heroCar, nightEnv } from '../ricks-look/herocar.js';
import { crowdCards } from '../ricks-look/ballpark1938.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, shot, cam, DUR, fx, makeSticky, inkClass, K, A } = X; const PI = Math.PI, TAU = PI * 2;
const EXT = makeExt(THREE, GLTFLoader, inkClass), std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const lin = (a, b, t) => clamp((t - a) / (b - a)), raw = (t0, fn, type = 'ws') => { const f = (s) => fn(t0 + s); f.sec = true; f.type = type; return f; };
// ---------- the square ----------
const SQ = new THREE.Group(), RI = 12.5, RO = 23, RP = 33, R0 = 17.6;
const ring = (a, b, mat, y, cls = 'silhouette') => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 128, 1).rotateX(-PI / 2), mat); m.position.y = y; m.receiveShadow = true; inkClass(m, cls); m.userData.noCheck = true; SQ.add(m); return m; };
const tex = (w, h, fn, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
const rnd = K.rng(11), setts = tex(512, 512, (x, w, h) => { x.fillStyle = '#6d6a78'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const q = 108 + rnd() * 34; x.fillStyle = `rgb(${q},${q - 3},${q + 12})`; x.beginPath(); x.roundRect(i * 32 + (j % 2) * 16 + 2, j * 32 + 2, 28, 28, 7); x.fill(); } }, 22, 22);
const pave = tex(256, 256, (x, w, h) => { x.fillStyle = '#cfc4b4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a89c8c'; x.lineWidth = 5; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.strokeRect(i * 64, j * 64, 64, 64); }, 18, 18);
ring(0, RI, std('#4f9a4a'), 0.14); ring(RI - 0.5, RI, std('#f2ece0'), 0.17); ring(RI, RO, std('#ffffff', { map: setts }), 0); ring(RO, RP + 30, std('#ffffff', { map: pave }), 0.15); ring(RO, RO + 0.35, std('#f2ece0'), 0.17);
for (const r of [RI, RO]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.17, 128, 1, true), std('#d8d0c2', { side: THREE.DoubleSide })); m.position.y = 0.085; inkClass(m, 'silhouette'); m.userData.noCheck = true; SQ.add(m); }
for (let i = 0; i < 44; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.16).rotateX(-PI / 2), std('#fbfaf4')); const a = i / 44 * TAU; m.position.set(Math.cos(a) * 17.6, 0.012, -Math.sin(a) * 17.6); m.rotation.y = a + PI / 2; inkClass(m, 'none'); m.userData.noCheck = true; SQ.add(m); }
const at = (r, a, y = 0) => V(Math.cos(a) * r, y, -Math.sin(a) * r);   // a grows anticlockwise from above, the way the cars go
const put = async (n, p, ry, o = {}) => { const m = await A.loadModel(n, o); if (!m) return null; m.position.copy(p); m.rotation.y = ry; m.traverse((q) => { q.userData.noCheck = true; }); SQ.add(m); return m; };
// buildings all round, fronts to the square
const BL = ['townhouse_grey_wide', 'corner_deco_white', 'townhouse_red', 'public_building', 'townhouse_slate', 'shops_arched', 'townhouse_grey_tall', 'apartments_stone', 'market_hall_brick', 'shops_white'];
{ let a = 0, i = 0; const box = new THREE.Box3(), sz = V(0, 0, 0); while (a < TAU - 0.12) { const g = await A.loadModel(BL[i % BL.length], {}); i++; if (!g) continue; g.traverse((q) => { q.userData.noCheck = true; }); box.setFromObject(g).getSize(sz); let k = 1; if (sz.y < 9) k = 9 / sz.y; if (sz.y > 24) k = 24 / sz.y; g.scale.multiplyScalar(k); const w = Math.min(sz.x, 26) * k, d = sz.z * k, R = 37, da = w / R + 0.02; if (a + da > TAU + 0.1) break; const h = new THREE.Group(); h.add(g); h.position.copy(at(R + d / 2, a + da / 2, 0.15)); h.rotation.y = a + da / 2 - PI / 2; SQ.add(h); a += da; } }
await put('horse_statue', V(0, 2.3, 0), 0.6, { height: 4.2 }); { const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 2.2, 8), std('#d8cdb8')); pl.position.y = 1.2; pl.castShadow = true; inkClass(pl, 'world'); SQ.add(pl); }
// glow helpers: soft additive discs and beams
const soft = tex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
const glowM = (c, op) => new THREE.MeshBasicMaterial({ map: soft, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const pool = (p, w, d, c, op, g = SQ) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), glowM(c, op)); m.position.copy(p); m.userData.noCheck = m.userData.noFit = true; inkClass(m, 'none'); g.add(m); return m; };
const orb = (p, s, c, op, g = SQ) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.copy(p); m.scale.setScalar(s); m.userData.noCheck = m.userData.noFit = true; inkClass(m, 'none'); g.add(m); return m; };
for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.13, p = at(RO + 0.9, a, 0.15); await put('street_lamp_old', p, a, { height: 5.4 }); pool(p.clone().setY(0.2), 13, 13, '#ffb050', 0.5); orb(p.clone().setY(5.1), 2.6, '#ffc870', 0.85); }
for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = at(8, a, 0.15); await put('CommonTree_1', p, i * 1.3, { height: 4.6 }); } pool(V(0, 0.2, 0), 22, 22, '#ffb050', 0.4);
// crowd: painted figures on the pavement, a gap where the camera needs the phone box
const list = []; { const r = K.rng(4); for (let i = 0; i < 520; i++) { const a = r() * TAU, rr = RO + 1.6 + r() * 7.5; if (Math.abs(a - 4.45) < 0.24 || (Math.abs(a - 5.63) < 0.16 && rr < RO + 3)) continue; list.push({ x: Math.cos(a) * rr, y: 0.15, z: -Math.sin(a) * rr, s: 0.92 + r() * 0.18, f: 0.8 + r() * 0.5, ph: r() * 6.28, c: r(), v: Math.floor(r() * 8), flip: false }); } }
const CROWD = crowdCards(THREE, list, { modern: true }); CROWD.material.color.set('#c9c4e6'); SQ.add(CROWD);
SQ.userData.skipTone = [CROWD]; let cheer = 0.6; SQ.userData.update = (t) => CROWD.userData.update(t, cam.position, { cheer }); X.addSet('square', SQ);
// ---------- cars ----------
const PAINT = { color: '#fffaf0', emissive: new THREE.Color('#fff2dc'), emissiveIntensity: 0.16, metalness: 0.0, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04, map: null };
const GL_ = { color: '#0c1220', metalness: 0, roughness: 0.03, transparent: true, opacity: 0.2, depthWrite: false, env: 1.3 }, TYRE = { color: '#17171b', metalness: 0, roughness: 0.85 }, CHR = { color: '#e6e8ee', metalness: 1, roughness: 0.12 };
const HEROES = {
  singer: { glb: '/assets/ext/p_singer/car.glb', len: 4.25, ry: PI, wheel: /wheel.?fr/i, hide: /roof/i, open: { re: /windows|rubber|cabin|body_CAR/i, planes: [[1, 0, 0, 0.5], [0, 1, 0, -0.875], [-1, -0.98, 0, 1.25]] }, seats: { driver: [-0.3, 0.42, -0.36], passenger: [-0.3, 0.42, 0.36], sc: 0.8 },
    mats: [[/CAR_PAINT$/, PAINT], [/CAR_PAINT\.001$/, { color: '#d8a24a', metalness: 1, roughness: 0.25 }], [/TIRES/, TYRE], [/\|GLASS$/, GL_], [/CHROME/, CHR], [/LEATHER/, { color: '#9a4f28', roughness: 0.6 }], [/BLACK|CARBON/, { color: '#1b1c22', metalness: 0.1, roughness: 0.45 }]] },
  papa: { glb: '/assets/ext/p_papa/car.glb', len: 4.16, ry: PI / 2, wheel: /Felge/i, hide: /Cube_5|Circle_7/, seats: { driver: [-0.3, 0.42, -0.36], passenger: [-0.3, 0.42, 0.36], sc: 0.8 },
    mats: [[/Lack/, PAINT], [/Gummi|Schwarz|006$/, TYRE], [/Glas$/, GL_], [/Chrome|\|material$/, CHR]] },
  leys: { glb: '/assets/ext/p_leys/car.glb', len: 4.29, ry: -PI / 2, wheel: /^(ruiten0|Cylinder00[1567]|Tube0(01|09|10|11))/i, seats: { driver: [-0.3, 0.42, -0.36], passenger: [-0.3, 0.42, 0.36], sc: 0.8 },
    mats: [[/CAR.*\|Default$/, PAINT], [/bandenmix/, TYRE], [/Material_101$/, GL_], [/dashbaord/, CHR]] },
};
const CARN = location.hash.slice(1) || 'singer', NENV = nightEnv(THREE, X.renderer), POR = await heroCar(X, GLTFLoader, { ...HEROES[CARN], env: NENV }); X.addProp(POR);
for (const m of POR.userData.body.children) if (/rear_lights_RED/.test(m.name)) { const P = m.geometry.attributes.position, c = m.material.color, am = new THREE.Color('#ff8a1e'), a = []; for (let i = 0; i < P.count; i++) { const q = P.getX(i) > 0 ? am : c; a.push(q.r, q.g, q.b); } m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); m.material.vertexColors = true; m.material.color = new THREE.Color('#ffffff'); }   // the model has red lamps at both ends: amber at the front
CC.SEATS.lhd = { ...CC.SEATS.sedan_green, driver: [-0.12, 0.43, -0.38], passenger: [-0.12, 0.43, 0.38] };
const COPS = []; for (let i = 0; i < 2; i++) { const c = await CC.carRig(X, 'lhd', { model: await A.loadModel('sedan_green', { color: '#f2f2f6' }), mirror: false, hide: /Numberplate|_np_/i }); X.addProp(c); COPS.push(c);
  const b = c.userData.body, bl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.2, 20), new THREE.MeshBasicMaterial({ color: '#4f8dff' })); const ty = c.userData.box.max.y; bl.position.set(-0.25, ty + 0.1, 0); inkClass(bl, 'world'); b.add(bl);
  const st = tex(1024, 128, (x) => { x.fillStyle = '#2458c8'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#ffffff'; x.font = '800 100px Poppins'; x.textAlign = 'center'; x.fillText('POLICE', 512, 100); }); for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.25), std('#fff', { map: st })); m.position.set(-0.3, 0.62, s * (c.userData.box.max.z + 0.004)); m.rotation.y = s > 0 ? 0 : PI; inkClass(m, 'none'); m.userData.noCheck = true; b.add(m); }
  c.userData.beacon = [bl, orb(V(-0.25, ty + 0.2, 0), 2.4, '#3f7dff', 1, b), pool(V(0, 0.03, 0), 9, 9, '#2f6bff', 0.7, c)]; }
const lights = (c, y, z, x0) => { c.userData.head = []; for (const s of [1, -1]) { c.userData.head.push(orb(V(x0, y, s * z), 0.42, '#fff2c8', 0.9, c.userData.body)); orb(V(-x0, y + 0.06, s * z), 0.45, '#ff3020', 0.9, c.userData.body); } pool(V(x0 + 4.4, 0.03, 0), 8, 4.4, '#ffe9b0', 0.75, c); };
lights(POR, 0.65, 0.61, 1.84); COPS.forEach((c) => lights(c, 0.66, 0.62, c.userData.box.max.x));
const BUS = []; for (let i = 0; i < 2; i++) { const b = await A.loadModel('city_bus_1940s', {}); const bx = new THREE.Box3().setFromObject(b), s = bx.getSize(V(0, 0, 0)), g = new THREE.Group(); if (s.z > s.x) b.rotation.y = PI / 2; g.add(b); X.addProp(g); g.traverse((q) => { q.userData.noCheck = true; }); BUS.push(g); g.userData.len = Math.max(s.x, s.z); } console.error('bus', BUS[0].userData.len);
const BOOTH = await A.loadModel('phone_booth', { height: 2.5 }); X.addProp(BOOTH);
const HS = new THREE.Group(); { const m = std('#1c1c24', { roughness: 0.4 }), a = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.24, 6, 14), m); HS.add(a); for (const s of [1, -1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 18).rotateZ(PI / 2), m); e.position.set(0.05, s * 0.13, 0); HS.add(e); } HS.traverse((q) => { inkClass(q, 'world'); q.userData.noCheck = true; }); } X.addProp(HS);
const CORD = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.92, 1.3, -0.38), V(-0.8, 0.98, -0.2), V(-0.52, 0.98, 0.0), V(-0.34, 1.46, 0.1)]), 40, 0.012, 8), std('#1c1c24')); CORD.userData.noCheck = true; inkClass(CORD, 'none'); X.addProp(CORD);
// ---------- cast ----------
const mk = (spec, n) => { const c = X.addCast(makeSticky(THREE, spec)); c.qaName = n; return c; };
const HERO = mk({ costume: { base: '#8a2a2a', vest: '#c8383a' }, hat: 'none', hair: '#2a1d18', hairStyle: 'side', seed: 41 }, 'driver');
const COPC = { costume: { base: '#2a4a9a', vest: '#2a4a9a' }, hat: 'kepi' }, COP = [51, 52].map((s) => mk({ ...COPC, seed: s }, 'cop' + s));
const FANS = [['#e8b23a', 'none', '#5a3a22', 'side'], ['#3f9a5a', 'beanie'], ['#d8568a', 'none', '#e0b050', 'side'], ['#3a7ad0', 'knit'], ['#f2ece0', 'none', '#2a2024', 'side'], ['#8a5ac0', 'beanie']].map(([c, hat, hair, hairStyle], i) => mk({ costume: { base: c, vest: K.shade(c, 1.12) }, hat, ...(hair ? { hair, hairStyle } : {}), seed: 60 + i }, 'fan' + i));
const ALL = [HERO, ...COP, ...FANS];
const reset = () => { for (const c of ALL) { CC.standUp(c); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.setTalk(null); } cheer = 0.6; };
// a car on the ring: angle a, radius r, slip = extra yaw into the bend (a drift)
const onRing = (c, a, r, t, o = {}) => { c.userData.set({ p: at(r, a, 0.02), ry: a + PI / 2 + (o.slip || 0), dist: a * r, steer: o.steer ?? 0.24, roll: o.roll ?? 0.03 * Math.sin(t * 7), pitch: 0.012 * Math.sin(t * 11), bounce: 0.012 * Math.sin(t * 23), dent: o.dent || 0 }); c.userData.head.forEach((h) => (h.visible = !o.dent)); };
const beacon = (t) => COPS.forEach((c, i) => { const k = Math.max(0, Math.sin(t * 15 + i * 2)); c.userData.beacon[0].material.color.set(k > 0.3 ? '#a8c8ff' : '#2a52b8'); c.userData.beacon[1].material.opacity = 0.15 + 0.85 * k; c.userData.beacon[2].material.opacity = 0.75 * k; });
const drive = (t, ex, o = {}) => POR.userData.sit(HERO, 'driver', ex, t, { dy: 0.29, pose: 'sitHold', ...o });
const cops = (t, a, r, gap = 0.36) => { beacon(t); COPS.forEach((c, i) => { onRing(c, a - gap - i * 0.36, r[i], t); c.userData.sit(COP[i], 'driver', 'angry', t, { pose: 'sitHold' }); }); };
const S_ = (o = {}) => ({ place: 'square', noFit: true, arc: 0, sunYaw: 1, ...o });
const face = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const cheerer = (c, p, t, i, ex = 'laugh') => { const a = Math.sin(t * 13 + i * 1.7); c.place(cam, V(p.x, p.y + 0.12 * Math.max(0, Math.sin(t * 8 + i * 2)), p.z), face(p), 'idle', ex, t, { still: true, hl: [-0.42 - 0.1 * a, 1.9, 0.1], hr: [0.42 - 0.1 * a, 1.9, 0.1] }); };
const T = { then: WT(0, 'then'), every: TB(1), and1: WT(1, 'and'), thou: TB(2), so: TB(3), bus: WT(3, 'buses'), um: TB(4), umE: WT(4, 'new'), cr: TB(5), and2: WT(5, 'But') };
const smokeR = (t0, t1, a0, w, r, sz = 1.7) => { for (let t = t0; t < t1; t += 0.13) { const a = a0 + w * (t - t0) - 0.13; fx(t, 'dust', at(r + 0.5, a, 0.3), sz); } };
// ---------- 0 "This man stole a Porsche": sliding round the square at the lens, grinning, a police car behind
const W0 = 0.95, A0 = 0.55, a0 = (t) => A0 + W0 * t;
shot(0, 'day', raw(0, (t) => { const a = a0(t); return { p: at(R0 + 1.5 - 0.35 * t, a + 0.31 - 0.012 * t, 1.55), l: at(R0 - 0.25, a - 0.02, 1.05), fov: 46, dof: 5 }; }),
  (u, t) => { reset(); const a = a0(t); onRing(POR, a, R0, t, { slip: 0.2 + 0.05 * Math.sin(t * 3), steer: -0.2 }); drive(t, [[0, 'grin'], [1.1, 'laugh']], { lean: 0.1 * Math.sin(t * 3.1) }); cops(t, a, [R0 + 1.6, R0 - 2.2], 0.42); }, S_({ focusOn: HERO }));
smokeR(0.05, T.then, a0(0.05), W0, R0);
// ---------- 1 "then told the police where he'd be driving it": he rings up from a phone box, the car waiting
const S1 = T.then - 0.05, HP = at(RO + 1.3, 4.45, 0.15), PB = HP.clone().add(V(-1.5, 0, -0.55));
shot(S1, 'day', raw(S1, (t) => { const k = t - S1; return { p: HP.clone().add(V(0.75 - 0.25 * k, 1.75, 4.6 - 0.3 * k)), l: HP.clone().add(V(-0.1, 1.3, 0)), fov: 42, dof: 5 }; }, 'ms'),
  (u, t) => { reset(); cheer = 0.1; BOOTH.visible = true; BOOTH.position.copy(PB); BOOTH.rotation.set(0, 0.5, 0); POR.userData.set({ p: at(RO - 1.9, 4.6, 0.02), ry: 4.6 + PI / 2, dist: 0, steer: 0.2 });
    const g = Math.sin((t - S1) * 7), w = ease(S1 + 0.7, S1 + 0.95, t); HERO.place(cam, HP, face(HP, -0.12), 'idle', [[0, 'grin'], [S1 + 0.6, 'laugh'], [S1 + 1.6, 'grin']], t, { still: true, hl: [-0.3, 1.62, 0.16], hr: [lerp(0.36, 0.62, w), lerp(1.15 + 0.1 * g, 1.7 + 0.12 * g, w), 0.2] }); HERO.setTalk((tt) => (tt > S1 + 0.1 && tt < S2 - 0.25 ? 0.25 + 0.5 * Math.abs(Math.sin(tt * 13)) : 0)); HERO.head.rotation.z = 0.05 * Math.sin(t * 6); HERO.body.rotation.z = 0.03 * Math.sin(t * 4);
    HERO.root.updateMatrixWorld(true); HS.visible = CORD.visible = true; CORD.position.copy(HP); HS.position.copy(HERO.root.localToWorld(V(-0.33, 1.68, 0.12))); HS.rotation.set(0, HERO.root.rotation.y, 0.1); }, S_({ focusOn: HERO }));
// ---------- 2 "Every night he raced around the same square": from the rooftops, one lap with two police cars after him
const S2 = T.every - 0.05, W2 = 1.15, S3 = T.and1 - 0.05, a2 = (t) => 4.0 + W2 * (t - S2);
shot(S2, 'day', raw(S2, (t) => { const k = t - S2; return { p: at(35.5 - 0.6 * k, 4.75 + 0.1 * k, 12.5 - 0.8 * k), l: at(12.5, 4.75 + 0.7 * (a2(t) - 5.0), 0), fov: 46, dof: 0, far: true }; }),
  (u, t) => { reset(); const a = a2(t); onRing(POR, a, R0 + 0.8, t, { slip: 0.22, steer: -0.15 }); drive(t, 'laugh', {}); cops(t, a, [R0 + 1.2, R0 - 1.6], 0.42); }, S_({}));
smokeR(S2, S3, a2(S2), W2, R0 + 0.8, 1.2);
// ---------- 3 "and their little cars couldn't catch him": in front of him, looking back; they shake, smoke and drop away
const S4 = T.thou - 0.05, W3 = 1.0, a3 = (t) => 0.9 + W3 * (t - S3);
shot(S3, 'day', raw(S3, (t) => { const k = t - S3, a = a3(t); return { p: at(R0 + 2.7 - 0.5 * k, a + 0.31, 1.5 + 0.1 * k), l: at(R0 - 0.1, a + 0.005, 1.0), fov: 48, dof: 4 }; }),
  (u, t) => { reset(); const a = a3(t), k = t - S3; onRing(POR, a, R0 - 0.7, t, { slip: 0.12, steer: 0.1 }); drive(t, [[0, 'grin'], [S3 + 1.2, 'laugh']], { lean: 0.08 * Math.sin(t * 5), head: 0 }); beacon(t); COPS.forEach((c, i) => { onRing(c, a - 0.33 - i * 0.2 - 0.13 * Math.max(0, k - 0.5), [R0 + 2.6, R0 + 0.2][i], t, { roll: 0.05 * Math.sin(t * 21 + i) }); c.userData.sit(COP[i], 'driver', [[0, 'angry'], [S3 + 1.3 + i * 0.3, 'shock']], t, { pose: 'sitHold' }); }); }, S_({ focusOn: HERO }));
for (let t = S3 + 0.9; t < S4; t += 0.2) { const a = a3(t); fx(t, 'dust', at(R0 + 2.6, a - 0.3 - 0.13 * (t - S3 - 0.5), 1.0), 1.3); }
// ---------- 4 "Thousands came out to cheer": the front row goes wild as he tears past
const S5 = T.so - 0.06, CA = 5.63, PASS = S4 + 0.62;
shot(S4, 'day', raw(S4, (t) => { const k = t - S4; return { p: at(RO - 5.9 + 0.25 * k, CA + 0.05 - 0.03 * k, 1.75), l: at(RO + 1.2, CA + 0.005, 1.45), fov: 47, dof: 4 }; }),
  (u, t) => { reset(); cheer = 1; FANS.forEach((c, i) => { const row = i % 2, p = at(RO + 0.95 + row * 0.95, CA + (i - 2.5) * 0.031, 0.17); cheerer(c, p, t, i, i % 3 === 1 ? 'grin' : 'laugh'); }); const a = CA + 0.8 * (t - PASS); if (Math.abs(a - CA) < 0.7) { onRing(POR, a, RO - 1.75, t, { slip: 0.05 }); drive(t, 'laugh'); } }, S_({ focusOn: FANS[2] }));
for (let i = 0; i < 3; i++) fx(PASS + 0.1 + i * 0.1, 'dust', at(RO - 1.7, CA + 0.05 + i * 0.05, 0.25), 0.8);
// ---------- 5 "So the police blocked the road with buses": two buses roll across, a policeman holds up his hand
const BA = 2.6, BL_ = BUS[0].userData.len, S6 = T.um - 0.12;
const buses = (t, k0, k1) => BUS.forEach((b, i) => { b.visible = true; const k = [k0, k1][i], a = BA + i * 0.2, r = lerp(RO + 9 + i * 3, 17.9 + i * 0.3, k); b.position.copy(at(r, a, 0.03 + 0.01 * Math.sin(t * 19) * (1 - k))); b.rotation.set(0, a + PI, 0.006 * Math.sin(t * 9) * (k < 1 ? 1 : 0)); b.updateMatrixWorld(true); });
shot(S5, 'day', raw(S5, (t) => { const k = t - S5; return { p: at(17.2 + 0.1 * k, BA - 0.68 + 0.012 * k, 1.75), l: at(17.95, BA, 1.75), fov: 52, dof: 3 }; }),
  (u, t) => { reset(); cheer = 0.2; buses(t, ease(S5 - 1.4, T.bus - 0.35, t), ease(S5 - 0.8, T.bus + 0.35, t)); const p = at(16.5, BA - 0.42, 0.02), q = at(17.75, BA - 0.27, 0.02), h = Math.sin(t * 8) * 0.06; COP[0].place(cam, p, face(p), 'idle', 'angry', t, { still: true, hl: [-0.5, 1.75 + h, 0.25], hr: [0.5, 1.2 + 2 * h, 0.3] }); COP[1].place(cam, q, face(q, -0.3), 'idle', 'grin', t, { still: true, hl: [-0.45, 1.8 - 2 * h, 0.1], hr: [0.35, 1.6 + 2 * h, 0.3] }); COP[0].body.rotation.z = 0.04 * Math.sin(t * 5); }, S_({ focusOn: COP[0] }));
// ---------- 6 "Um. That bus is new.": over the bonnet, his face drops
const S7 = Math.min(T.cr - 0.08, T.umE + 0.42), HITT = Math.max(S7 + 0.22, T.cr + 0.12), AH = BA - (1.45 + 2.1) / 17.9, a6 = (t) => AH - 0.055 - 0.75 * (HITT - t);
shot(S6, 'day', raw(S6, (t) => { const a = a6(t), k = t - S6; return { p: at(17.9 + 1.15, a + 0.185 - 0.012 * k, 1.72), l: at(17.9 - 0.2, a - 0.012, 1.3), fov: 40, dof: 8 }; }, 'ms'),
  (u, t) => { reset(); cheer = 0.3; const a = a6(t); onRing(POR, a, 17.9, t, { steer: 0.1 * Math.sin(t * 9) }); const w = ease(T.umE + 0.1, T.umE + 0.35, t); drive(t, [[0, 'worried'], [T.umE + 0.1, 'shock']], w > 0 ? { pose: 'idle', dy: 0.0 + 0.08 * Math.sin(w * PI), hl: [-0.42, lerp(1.2, 1.8, w), 0.15], hr: [0.42, lerp(1.2, 1.8, w), 0.15] } : {}); HERO.setTalk((tt) => (tt > T.um && tt < T.umE + 0.3 ? 0.2 + 0.5 * Math.abs(Math.sin(tt * 14)) : 0)); }, S_({ focusOn: HERO }));
// ---------- 7 "He crashed.": nose first into the side of the bus
const S8 = T.and2 - 0.04;
shot(S7, 'day', raw(S7, (t) => { const k = t - S7; return { p: at(RO + 1.0 - 0.35 * k, BA - 0.2, 2.0), l: at(17.9, BA - 0.155, 1.25), fov: 56, dof: 0 }; }),
  (u, t) => { reset(); cheer = 0.2; const h = t - HITT, hit = h > 0; buses(t, 1, 1); if (hit) { BUS[0].rotation.x = 0; BUS[0].rotation.z += 0; BUS[0].position.add(at(0.25 * (1 - Math.exp(-h * 9)), BA + PI / 2)); BUS[0].rotateX(-0.05 * Math.sin(h * 14) * Math.exp(-h * 4)); BUS[0].updateMatrixWorld(true); }
    const a = hit ? AH + 0.02 * (1 - Math.exp(-h * 12)) - 0.012 * ease(0.1, 0.5, h) : AH - 0.9 * (HITT - t); onRing(POR, a, 17.9, t, { dent: hit ? 0.5 * (1 - Math.exp(-h * 14)) : 0, slip: hit ? 0.1 * (1 - Math.exp(-h * 6)) : 0, roll: hit ? 0.09 * Math.sin(h * 16) * Math.exp(-h * 4) : 0 }); drive(t, 'shock', { pose: 'idle', dy: -0.12 + (hit ? 0.12 * Math.sin(Math.min(PI, h * 6)) : 0), hl: [-0.45, 1.85, 0.15], hr: [0.45, 1.85, 0.15] }); }, S_({ focusOn: HERO, kicks: [[HITT, 16]] }));
fx(HITT, 'impact', at(18.2, BA - 0.08, 1.1), 3.0); for (let i = 0; i < 6; i++) fx(HITT + 0.05 + i * 0.12, i % 2 ? 'steam' : 'dust', at(17.6 + (i % 3) * 0.5, BA - 0.1, 0.9), i % 2 ? 1.6 : 1.5);
// ---------- 8 "And the crowd hid him.": he ducks in the front row while a policeman runs by, then pops up grinning
shot(S8, 'day', raw(S8, (t) => { const k = t - S8; return { p: at(RO - 4.7 + 0.35 * k, CA + 0.02 - 0.015 * k, 1.7), l: at(RO + 1.3, CA, 1.35), fov: 44, dof: 4 }; }, 'ms'),
  (u, t) => { reset(); cheer = 0.25; const SL = [-2.8, -1.75, 1.75, 2.8, -0.95, 0.95]; FANS.forEach((c, i) => { const back = i > 3, p = at(RO + (back ? 1.9 : 1.0), CA + SL[i] * 0.031, 0.17); if (i % 2) cheerer(c, p, t, i, 'grin'); else c.place(cam, p, face(p), 'idle', [[0, 'sceptical'], [S8 + 0.9, 'grin']], t, { still: true, hl: [-0.32, 1.15 + 0.05 * Math.sin(t * 7), 0.25], hr: [0.45, 1.5 + 0.12 * Math.sin(t * 9 + i), 0.2] }); });
    const up = ease(S8 + 0.75, S8 + 1.05, t), hp = at(RO + 0.95, CA, 0.17); HERO.place(cam, hp, face(hp), up < 0.98 ? 'sitHold' : 'idle', [[0, 'worried'], [S8 + 0.95, 'grin']], t, { still: true, seat: lerp(0.3, 0.73, up), hl: [-0.2, lerp(1.5, 1.05, up), 0.3], hr: [lerp(0.2, 0.42, up), lerp(1.5, 1.75 + 0.1 * Math.sin(t * 14), up), 0.25] }); HERO.head.rotation.y = 0.35 * Math.sin(t * 5) * (1 - up);
    const k = lin(S8, S8 + 1.0, t); if (k < 1) { const p0 = at(RO - 1.0, CA - 0.17, 0.02), p1 = at(RO - 1.0, CA + 0.19, 0.02), p = p0.clone().lerp(p1, k); COP[0].root.visible = true; COP[0].root.position.copy(p); COP[0].root.rotation.set(0, Math.atan2(p1.x - p0.x, p1.z - p0.z), 0); COP[0].face2cam(cam, 1); COP[0].pose('run', t, { dir: 1, dist: k * p0.distanceTo(p1), step: 0.6, hl: [-0.5, 1.5, 0.2], hr: [0.5, 1.3, 0.2] }); COP[0].face([[-9, 'angry']], t, 0, {}); } }, S_({ focusOn: HERO }));
X.INSIDE = X.INSIDE || []; X.INSIDE.push(() => [[HERO, POR], [COP[0], COPS[0]], [COP[1], COPS[1]]].filter(([c, k]) => c.root.visible && c.seat === k).map(([c, k]) => ({ item: c.root, container: k })));
}
