// Scene-light test clip: the ranger who was struck by lightning seven times. One mountain road, seven kinds of light.
// Every value is a pure function of t. X comes from scenelight.html.
import { sceneLight } from './scenelight.js';
export async function build(X) {
try { await document.fonts.load('800 84px Poppins'); } catch (e) { /* fallback */ }
const { THREE, V, clamp, lerp, ease, WT, RY, D2R, makeSticky, frame, scene, cam, A, FX, fx, K, std, inkClass, TB, DUR } = X;
const r0 = K.rng(11), add = (o) => (scene.add(o), o), nc = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
// ---------------- set: road, verge, rail, pines, ridges ----------------
const gT = K.paint(THREE, 512, 512, (x, h, w, hh) => { const r = K.rng(3); x.fillStyle = '#5f7d3c'; x.fillRect(0, 0, w, hh); h.fillStyle = '#808080'; h.fillRect(0, 0, w, hh);
  K.blotch(x, w, hh, r, 90, ['rgb(84,116,52)', 'rgb(120,142,70)', 'rgb(70,96,48)'], 0.15, 0.35, 10, 60);
  for (let i = 0; i < 1600; i++) { const a = r() * w, b = r() * hh, l = 5 + r() * 9; x.strokeStyle = r() < 0.5 ? 'rgba(150,176,84,.5)' : 'rgba(48,72,36,.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - 0.5) * 6, b - l); x.stroke(); } }, { strength: 0.8, blur: 1.5 });
for (const k of ['map', 'normalMap']) if (gT[k]) { gT[k].wrapS = gT[k].wrapT = THREE.RepeatWrapping; gT[k].repeat.set(60, 60); }
const flat = (w, d, m, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); p.position.set(x, y, z); p.receiveShadow = true; p.userData.noCheck = true; inkClass(p, 'silhouette'); return add(p); };
flat(240, 240, std('#ffffff', { map: gT.map, normalMap: gT.normalMap, roughness: 0.95 }), 0, 0, 0);
const aT = K.paint(THREE, 512, 512, (x, h, w, hh) => { const r = K.rng(8); x.fillStyle = '#5c5a62'; x.fillRect(0, 0, w, hh); h.fillStyle = '#808080'; h.fillRect(0, 0, w, hh); K.blotch(x, w, hh, r, 40, ['rgb(78,76,84)', 'rgb(110,106,112)'], 0.12, 0.25, 20, 80);
  for (let i = 0; i < 5000; i++) { const g = 60 + r() * 90; x.fillStyle = `rgba(${g},${g},${g + 6},.35)`; x.fillRect(r() * w, r() * hh, 2, 2); }
  x.strokeStyle = 'rgba(40,38,46,.8)'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { let a = r() * w, b = r() * hh; x.beginPath(); x.moveTo(a, b); for (let j = 0; j < 9; j++) { a += (r() - 0.5) * 50; b += r() * 26; x.lineTo(a, b); } x.stroke(); } }, { strength: 0.6, blur: 1 });
aT.map.wrapS = aT.map.wrapT = THREE.RepeatWrapping; aT.map.repeat.set(40, 1.4);
flat(240, 7, std('#ffffff', { map: aT.map, roughness: 0.55 }), 0, 0.015, -4);
const yel = std('#e2b93a', { roughness: 0.8 }), wht = std('#e8e4da', { roughness: 0.8 });
for (let x = -60; x < 60; x += 5) flat(2.6, 0.13, yel, x, 0.022, -4); flat(240, 0.12, wht, 0, 0.022, -0.85); flat(240, 0.12, wht, 0, 0.022, -7.15);
const box = (w, h, d, m, x, y, z, p) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; (p || scene).add(q); return q; };
{ const wood = std('#7a5a3c'), steel = std('#b9bdc4', { roughness: 0.4, metalness: 0.3 }); for (let x = -48; x <= 48; x += 2.4) box(0.18, 0.95, 0.18, wood, x, 0.47, -8.3); box(98, 0.32, 0.07, steel, 0, 0.72, -8.17); box(98, 0.05, 0.1, steel, 0, 0.72, -8.13); }
// pines: ragged drooping tiers, three seeds, instanced by cloning
const pineG = (seed) => { const g = new THREE.Group(), r = K.rng(seed), cols = ['#2f5a3a', '#376844', '#43784a', '#548a50']; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 2, 8), std('#5b4030')); tr.position.y = 1; tr.castShadow = true; g.add(tr);
  for (let i = 0; i < 13; i++) { const R = 1.8 * Math.pow(1 - i / 13.6, 0.9), H = 1.05, n = 34, c = new THREE.ConeGeometry(R, H, n, 2, true), p = c.attributes.position;
    for (let j = 0; j < p.count; j++) { const y = p.getY(j); if (y < -H / 2 + 0.01) { const z = j % 2 ? 1.12 : 0.74, q = z + (r() - 0.5) * 0.12; p.setXYZ(j, p.getX(j) * q, y - (j % 2 ? 0.26 : -0.06), p.getZ(j) * q); } }
    c.computeVertexNormals(); const m = new THREE.Mesh(c, std(cols[Math.min(3, Math.floor(i / 3.4 + r() * 0.9))], { side: THREE.DoubleSide, roughness: 0.9 })); m.rotation.z = (r() - 0.5) * 0.1; m.position.y = 1.35 + i * 0.47; m.rotation.y = r() * 6; m.castShadow = m.receiveShadow = true; g.add(m); }
  return g; };
const P0 = [pineG(2), pineG(5), pineG(9)], pines = new THREE.Group();
const pine = (x, z, s) => { const g = P0[Math.floor(r0() * 3)].clone(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = r0() * 6; pines.add(g); };
for (let i = 0; i < 44; i++) pine(-46 + i * 2.15 + (r0() - 0.5) * 1.2, -14.5 - r0() * 9, 1.1 + r0() * 0.9);
for (let i = 0; i < 30; i++) { const a = -46 + i * 3.2; pine(a, 13 + r0() * 8, 0.9 + r0() * 0.6); }
nc(pines); inkClass(pines, 'silhouette'); add(pines);
for (const [z, h, c, s] of [[-60, 13, '#3f6a62', 3], [-110, 24, '#4c7488', 5], [-190, 42, '#6a8cae', 8], [70, 15, '#3f6a62', 4], [130, 30, '#5a80a0', 6]]) { const sh = new THREE.Shape(); sh.moveTo(-320, -4); const r = K.rng(s); for (let x = -320; x <= 320; x += 8) sh.lineTo(x, h * (0.62 + 0.24 * Math.sin(x / 37 + s) + 0.14 * Math.sin(x / 13 + s * 2)) + r() * 0.8); sh.lineTo(320, -4); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), std(c, { side: THREE.DoubleSide })); m.position.z = z; m.userData.noCheck = true; inkClass(m, 'silhouette'); add(m); }
const load = async (n, o) => { try { return await A.loadModel(n, o); } catch (e) { console.error('model', n, e.message); return null; } };
const [TREE, TRUCK, ROCK, FERN, BUSH] = await Promise.all([load('tree'), load('utility_pickup', { color: '#3f7f5a' }), load('rock'), load('fern'), load('bush')]);
for (let i = 0; i < 46; i++) { const src = [ROCK, FERN, BUSH, FERN][i % 4]; if (!src) continue; const g = src.clone(), far = i % 2; g.position.set(-22 + r0() * 44, 0, far ? -9.2 - r0() * 1.4 : 4.5 + r0() * 5); g.rotation.y = r0() * 6; g.scale.multiplyScalar(0.8 + r0() * 0.7); if (!far && Math.abs(g.position.x) < 6) continue; add(nc(g)); }
for (let i = 0; i < 15; i++) { const g = TREE.clone(); g.position.set(-34 + i * 4.9 + r0() * 2, 0, -11 - r0() * 1.6); g.rotation.y = r0() * 6; g.scale.multiplyScalar(0.75 + r0() * 0.4); add(nc(g)); }
TRUCK.position.set(1.2, 0.02, -2.2); nc(TRUCK); add(TRUCK);
// a brown ranger sign (blank of any real name)
{ const g = new THREE.Group(), w = std('#7a4e2c'); box(0.14, 2.3, 0.14, w, -0.8, 1.15, 0, g); box(0.14, 2.3, 0.14, w, 0.8, 1.15, 0, g); box(2.0, 1.0, 0.1, std('#8a5830'), 0, 1.75, 0.08, g);
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#7d4d28'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#f2e2b0'; x.textAlign = 'center'; x.font = '800 84px Poppins'; x.fillText('RANGER', 256, 118); x.fillText('STATION', 256, 206); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.92), std('#ffffff', { map: t })); f.position.set(0, 1.75, 0.135); g.add(f); g.position.set(-4.3, 0, -9.4); add(nc(g)); }
// ---------------- cast ----------------
const base = { seed: 4, costume: { base: '#8d9a5a', buttons: '#4a4a2a' }, limbC: '#86707a', brows: 'thick' };
const HAT = X.addCast(makeSticky(THREE, { ...base, hat: 'straw', hatK: [1.24, 1.14, 1.45], hatC: '#a8794a', trimC: '#4a3020', hair: '#5a3a28' }));
const BARE = X.addCast(makeSticky(THREE, { ...base, hat: 'none', hair: '#5a3a28', hairStyle: 'side' }));
const NEW = !window.OLDLIGHT, SL = new Map([HAT, BARE].map(c => [c, NEW ? sceneLight(THREE, c) : null]));
// badge on the shirt
// ---------------- props: water can, flames, water, bolt, rain, headlights ----------------
const CAN = new THREE.Group(); { const red = std('#d8362c', { roughness: 0.45 }), dk = std('#8f1f1c'); box(0.34, 0.4, 0.16, red, 0, 0.2, 0, CAN); box(0.05, 0.1, 0.05, dk, -0.1, 0.45, 0, CAN); box(0.05, 0.1, 0.05, dk, 0.1, 0.45, 0, CAN); box(0.25, 0.045, 0.05, dk, 0, 0.5, 0, CAN); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.12, 12), dk); sp.position.set(0.14, 0.44, 0); sp.rotation.z = -0.5; CAN.add(sp);
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff6e0'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2358b0'; x.font = '800 66px Poppins'; x.textAlign = 'center'; x.fillText('WATER', 128, 88); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.145), std('#ffffff', { map: t })); f.position.set(0, 0.2, 0.086); CAN.add(f); X.addProp(nc(CAN)); }
const flameShape = (k) => { const s = new THREE.Shape(); s.moveTo(0, -0.02); s.bezierCurveTo(0.13 * k, -0.01, 0.13 * k, 0.12, 0.05 * k, 0.2); s.bezierCurveTo(0.04 * k, 0.25, 0.03 * k, 0.29, 0.0, 0.36); s.bezierCurveTo(-0.01, 0.25, -0.13 * k, 0.17, -0.11 * k, 0.07); s.bezierCurveTo(-0.1 * k, 0, -0.05, -0.02, 0, -0.02); return new THREE.ShapeGeometry(s, 10); };
const mb = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, side: THREE.DoubleSide }), FM = [mb('#3a1410'), mb('#ff6a1c'), mb('#ffd23a')], FG = flameShape(1);
const FLAME = new THREE.Group(), tongues = []; [-0.2, -0.11, 0, 0.1, 0.19].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, -Math.abs(x) * 0.32, 0.001 * i); [[1.16, 0], [1, 1], [0.58, 2]].forEach(([s, m], j) => { const q = new THREE.Mesh(FG, FM[m]); q.scale.set(s, s * (j === 0 ? 1.02 : 1), 1); q.position.set(0, j === 0 ? -0.012 : j === 2 ? 0.005 : 0, 0.002 * j); g.add(q); }); g.traverse(o => { o.userData.noInk = o.userData.noCheck = true; }); FLAME.add(g); tongues.push([g, i]); });
FLAME.position.set(0, BARE.R * 0.74, 0.075); BARE.head.add(FLAME); FLAME.visible = false;
const flames = (t, k) => { FLAME.visible = k > 0.02; tongues.forEach(([g, i]) => { g.scale.set((0.85 + 0.15 * Math.sin(t * 17 + i * 2)) * (0.6 + 0.4 * k), k * (1.05 - 0.35 * Math.abs(i - 2) / 2 + 0.28 * Math.sin(t * 13 + i * 1.7) + 0.12 * Math.sin(t * 29 + i)), 1); g.rotation.z = 0.16 * Math.sin(t * 9 + i * 1.3) - (i - 2) * 0.07; }); };
const WATN = 90, WAT = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#a8dcff', toneMapped: false }), WATN); WAT.frustumCulled = false; WAT.userData.noCheck = true; inkClass(WAT, 'world'); add(WAT);
const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), P3 = V(0, 0, 0), S3 = V(0, 0, 0);
const water = (t, a, b, from, headTop) => { WAT.visible = t > a && t < b + 0.6; if (!WAT.visible) return; const r = K.rng(77); for (let i = 0; i < WATN; i++) { const T = a + (b - a) * (i / WATN), u = t - T, x0 = (r() - 0.5) * 0.09, vx = (r() - 0.5) * 1.5, vz = 0.25 + r() * 0.8, sz = 0.018 + r() * 0.022; let s = 0; const drop = 0.18;
    if (u > 0 && u < 0.62) { s = 1; if (u < drop) P3.set(from.x + x0, lerp(from.y, headTop.y, u / drop), from.z + 0.06); else { const w = u - drop; P3.set(headTop.x + x0 * 3 + vx * w, headTop.y + 0.9 * w - 6.2 * w * w, headTop.z + 0.12 + vz * w); } if (P3.y < 0.02) s = 0; }
    S3.set(sz * s, sz * s * 1.5, sz * s); WAT.setMatrixAt(i, M4.compose(P3, Q0, S3)); } WAT.instanceMatrix.needsUpdate = true; };
// bolt: a jagged ribbon with branches, white core in a pale violet sleeve, facing the camera
const BOLT = add(new THREE.Mesh(new THREE.BufferGeometry(), mb('#fffdf4'))), BOLT2 = add(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#8fa4ff', toneMapped: false, transparent: true, opacity: 0.8, side: THREE.DoubleSide })));
for (const b of [BOLT, BOLT2]) { b.frustumCulled = false; b.userData.noCheck = b.userData.noInk = true; inkClass(b, 'occluder'); } BOLT.renderOrder = 7; BOLT2.renderOrder = 6;
const STAR = add(new THREE.Group()); { const star = (R0, R1, n, m, z) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, R = i % 2 ? R1 : R0 * (i % 4 ? 0.8 : 1); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * R, Math.cos(a) * R); } const q = new THREE.Mesh(new THREE.ShapeGeometry(s), m); q.position.z = z; STAR.add(q); };
  star(0.25, 0.115, 9, mb('#1c1420'), 0); star(0.215, 0.098, 9, mb('#ffc62e'), 0.004); star(0.13, 0.06, 9, mb('#fffbe6'), 0.008); STAR.traverse(o => { o.userData.noCheck = o.userData.noInk = true; }); inkClass(STAR, 'occluder'); }
function ribbon(paths, w) { const P = [], I = [], rt = V(1, 0, 0).applyQuaternion(cam.quaternion); for (const [pts, k] of paths) { const b = P.length / 3; pts.forEach((p, i) => { const ww = w * k * (1 - 0.55 * (i / pts.length) * (k < 1 ? 1.6 : 0)); P.push(p.x - rt.x * ww, p.y, p.z - rt.z * ww, p.x + rt.x * ww, p.y, p.z + rt.z * ww); if (i) I.push(b + 2 * i - 2, b + 2 * i - 1, b + 2 * i, b + 2 * i - 1, b + 2 * i + 1, b + 2 * i); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; }
function bolt(t, T, to, seed, life = 0.24) { const u = t - T, on = u >= 0 && u < life; BOLT.visible = BOLT2.visible = STAR.visible = on; if (!on) return; STAR.position.copy(cam.position).sub(to).normalize().multiplyScalar(0.34).add(to); STAR.quaternion.copy(cam.quaternion); STAR.rotateZ(seed); STAR.scale.setScalar(0.6 + 0.6 * ease(0, 0.08, u) - 0.9 * ease(0.12, life, u)); const r = K.rng(seed * 31 + 7), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), top = to.y + 9, main = [], paths = [[main, 1]]; let x = (r() - 0.5) * 2.4; const N = 15;
  for (let i = 0; i <= N; i++) { const k = i / N; x = lerp(x, 0, 0.16 + 0.5 * k * k) + (i === N ? 0 : (r() - 0.5) * 0.95 * (1 - k * 0.55)); if (i === N) x = 0; main.push(V(to.x + rt.x * x, lerp(top, to.y, k), to.z + rt.z * x)); if (i > 3 && i < N - 1 && r() < 0.42) { const br = [main.at(-1).clone()]; let bx = x, by = main.at(-1).y; const d = r() < 0.5 ? -1 : 1; for (let j = 0; j < 4; j++) { bx += d * (0.12 + r() * 0.3); by -= 0.16 + r() * 0.3; br.push(V(to.x + rt.x * bx, by, to.z + rt.z * bx)); } paths.push([br, 0.45]); } }
  const w = 1 - ease(0.1, life, u); BOLT.geometry.dispose(); BOLT2.geometry.dispose(); BOLT.position.copy(cam.position).sub(to).normalize().multiplyScalar(0.06); BOLT.geometry = ribbon(paths, 0.042 * w + 0.008); BOLT2.geometry = ribbon(paths, 0.085 * w + 0.012); }
const RN = 520, RAIN = new THREE.InstancedMesh(new THREE.BoxGeometry(0.005, 0.36, 0.005), new THREE.MeshBasicMaterial({ color: '#cfdcf4', transparent: true, opacity: 0.34, depthWrite: false }), RN); RAIN.frustumCulled = false; RAIN.userData.noCheck = RAIN.userData.noInk = RAIN.userData.noDepth = true; inkClass(RAIN, 'hidden'); add(RAIN);
const rainAt = (t, on, c) => { RAIN.visible = on; if (!on) return; const r = K.rng(19), fw = cam.getWorldDirection(V(0, 0, 0)).setY(0).normalize(), rt = V(-fw.z, 0, fw.x), q = new THREE.Quaternion().setFromAxisAngle(fw, 0.14); for (let i = 0; i < RN; i++) { const d = 3.0 + r() * 11, sx = (r() - 0.5) * d * 0.95, y = 5.2 - ((r() * 5.2 + t * 12) % 5.2); P3.copy(cam.position).addScaledVector(fw, d).addScaledVector(rt, sx + (5.2 - y) * 0.14).setY(y); S3.set(1, 1, 1); RAIN.setMatrixAt(i, M4.compose(P3, q, S3)); } RAIN.instanceMatrix.needsUpdate = true; };
// headlights: two warm cones and a pool on the road
const beamT = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,226,150,.75)'); g.addColorStop(1, 'rgba(255,226,150,0)'); x.fillStyle = g; x.filter = 'blur(5px)'; x.beginPath(); x.moveTo(4, 58); x.lineTo(256, 8); x.lineTo(256, 120); x.lineTo(4, 70); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const addM = (o) => new THREE.MeshBasicMaterial({ map: beamT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o, fog: false, side: THREE.DoubleSide, toneMapped: false });
const BEAMS = new THREE.Group(); for (const z of [-0.68, 0.68]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), addM(0.4)); b.position.set(2.62 + 3, 0.78, z); BEAMS.add(b); const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), mb('#fff3c8')); lamp.position.set(2.72, 0.8, z); lamp.rotation.y = Math.PI / 2; BEAMS.add(lamp); } { const p = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), addM(0.55)); p.rotation.x = -Math.PI / 2; p.position.set(2.7 + 3.4, 0.03, 0); BEAMS.add(p); }
BEAMS.traverse(o => { o.userData.noCheck = o.userData.noInk = o.userData.noDepth = true; }); inkClass(BEAMS, 'hidden'); TRUCK.updateMatrixWorld(true); BEAMS.position.copy(TRUCK.position); add(BEAMS);

// ---------------- timing ----------------
const tHair = TB(1), tCan = TB(2), tFive = TB(3), n5 = WT(3, 'five'), N7 = 7, D7 = (tHair - 0.05) / N7, HIT = [...Array(N7)].map((_, i) => i * D7 + (i ? 0.03 : -0.03));
const T5 = n5 + 0.12, POUR = T5 + 0.62, OUT = POUR + 0.55, truckK = WT(2, 'truck');
// seven places round the same man: camera yaw, environment, pose. He stays put in frame, the world jumps round him.
const S7 = [ { e: 'night', yaw: 8, p: [-3.2, 0, 1.6], zap: 'cheer', w: 1.7 }, { e: 'storm', yaw: -24, p: [0.6, 0, 0.6], zap: 'shrug', w: 2.7 }, { e: 'golden', yaw: 34, p: [-1.8, 0, 2.2], zap: 'cover', w: 1.75 }, { e: 'dusk7', yaw: -52, p: [4.2, 0, 1.4], zap: 'pointup', w: 2.6 },
  { e: 'storm', yaw: 18, p: [-6.4, 0, 1.0], zap: 'head', w: 1.7 }, { e: 'night', yaw: -14, p: [2.2, 0, 1.2], zap: 'hips', w: 2.7 }, { e: 'golden', yaw: -30, p: [-2.6, 0, 1.8], zap: 'cheer', w: 1.5 } ];
const at7 = (t) => { let i = 0; HIT.forEach((h, k) => { if (t >= h - 0.0001) i = k; }); return i; };
const seg = (t) => t < tHair - 0.05 ? 0 : t < tCan - 0.04 ? 1 : t < tFive - 0.04 ? 2 : 3;
const HP = V(-3.0, 0, 1.4), CP0 = V(-2.6, 0, -1.0), CP1 = V(-0.75, 0, -0.62), NP = V(5.5, 0, -1.5);
fx(tHair + 0.02, 'dust', V(HP.x, 0.05, HP.z), 0.8); fx(truckK + 0.05, 'impact', V(-0.75, 1.5, -1.3), 0.5); fx(T5 + 0.02, 'dust', V(NP.x, 0.05, NP.z), 1);
for (let i = 0; i < 4; i++) fx(OUT + i * 0.12, 'steam', V(NP.x + (i % 2 ? 0.12 : -0.1), 2.05, NP.z + 0.15), 1.3);

const camAt = (t) => { const k = seg(t);
  if (k === 0) { const i = at7(t), s = S7[i], u = (t - Math.max(0, HIT[i])) / D7; return { ...frame(V(s.p[0], 1.62 - 0.12 * s.w, s.p[2]), s.w * (1 - 0.07 * u), s.yaw + 3 * u, 3, 34), focus: HAT, dof: 14 }; }
  if (k === 1) { const u = (t - tHair) / (tCan - tHair); return { ...frame(V(HP.x, 1.52, HP.z), lerp(1.75, 1.42, ease(0, 1, u)), lerp(-10, 9, u), 2, 34), focus: BARE, dof: 20 }; }
  if (k === 2) { const u = (t - tCan) / (tFive - tCan); return { ...frame(V(lerp(-2.05, -0.55, ease(0, 0.55, u)), 1.22, -0.5), lerp(2.45, 2.05, u), lerp(-20, 6, u), 1.5, 34), focus: HAT, dof: 12 }; }
  const u = clamp((t - tFive) / (DUR - tFive)); return { ...frame(V(NP.x - 0.1, 1.45, NP.z), lerp(2.35, 1.9, ease(0, 0.9, u)), lerp(16, -2, u), 2, 34), focus: BARE, dof: 14 }; };

const envOf = (t) => ['x', 'night', 'golden', 'night'][seg(t)] === 'x' ? S7[at7(t)].e : ['x', 'night', 'golden', 'night'][seg(t)];
const strike = (t) => { let a = 0; for (const T of [...HIT, T5]) { const u = t - T; if (u >= 0 && u < 0.3) a = Math.max(a, 1 - ease(0.05, 0.3, u)); } return a; };
// how each environment lights a character: tint of the whites, ambient colour on the shadow side, rim colour
const CH = { night: { tint: [0.70, 0.74, 0.98], amb: '#8d8fd0', rim: '#b4ccff', lit: [0.95, 1.0, 1.5], shade: [0.34, 0.33, 0.66], side: 0.3, form: 0.95 }, dusk7: { tint: [0.92, 0.74, 0.86], amb: '#9c84c0', rim: '#ffb48a', lit: [1.35, 1.0, 1.05], shade: [0.45, 0.36, 0.7], side: 0.28, form: 0.95 },
  golden: { tint: [1.0, 0.86, 0.66], amb: '#c092a8', rim: '#ffd890', lit: [1.5, 1.12, 0.78], shade: [0.6, 0.42, 0.66], side: 0.3, form: 0.95 }, storm: { tint: [0.84, 0.88, 0.95], amb: '#8088a4', rim: '#e8f2ff', lit: [1.15, 1.18, 1.22], shade: [0.55, 0.57, 0.72], side: 0.24, form: 0.9 } };
const OLDP = { night: 'night', dusk7: 'golden', golden: 'golden', storm: 'storm' };
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), cA = new THREE.Color(), cB = new THREE.Color(), hexMix = (a, b, k) => '#' + cA.set(a).lerp(cB.set(b), k).getHexString();
function light(t, sun) { const e = envOf(t), s = strike(t), k = seg(t); for (const [c, S] of SL) { if (!c.root.visible) continue; if (!NEW) { c.setLight(OLDP[e], { sun }); continue; } const L = { ...CH[e], dir: sun.clone(), rimK: 1 };
    const fire = c === BARE && FLAME.visible ? 0.75 + 0.25 * Math.sin(t * 19) : 0;
    if (k === 3) { L.dir.set(-0.8, 0.12, 0.42); L.rim = '#ffd890'; L.tint = [0.86, 0.78, 0.8]; L.lit = [1.5, 1.2, 0.85]; }       // headlights from his left, night on the other side
    if (fire) { L.tint = mix(L.tint, [1.0, 0.78, 0.56], 0.55 * fire); L.dir.lerp(V(0.1, 1, 0.35), 0.55); L.rim = '#ffa040'; L.lit = mix(L.lit, [1.5, 0.95, 0.6], 0.6); L.form = 0.8; }
    if (s) { L.tint = mix(L.tint, [1.0, 1.0, 1.08], s * 0.85); L.rim = hexMix(L.rim, '#ffffff', s); L.rimK = 1; L.lit = mix(L.lit, [1.6, 1.62, 1.8], s); L.dir.lerp(V(0, 1, 0.3), s * 0.7); }
    S.set(L); } }

const toHand = (c, side, w) => { c.root.updateMatrixWorld(true); const l = c.body.worldToLocal(w.clone()), sg = side === 'l' ? -1 : 1, ao = 0.184 - 0.135, ly = l.y; return [(l.x - sg * ao) / 0.8, ly < 0.92 ? ly - 0.02 : ly < 1.27 ? (ly - 0.29) / 0.7 : ly + 0.13, l.z / 0.55]; };
function act(t) { const k = seg(t); BOLT.visible = BOLT2.visible = STAR.visible = false; WAT.visible = false; FLAME.visible = false; BEAMS.visible = k === 3; rainAt(t, ['night', 'storm'].includes(envOf(t)), 0);
  TRUCK.visible = true;
  if (k === 0) { const i = at7(t), s = S7[i], u = t - HIT[i], zap = u < 0.2, p = V(...s.p); HAT.turn = null; X.place(HAT, p.clone().add(V(zap ? 0.02 * Math.sin(t * 90) : 0, zap ? 0.05 : 0, 0)), s.yaw * D2R + (i % 2 ? 0.5 : -0.5), s.zap, ['shock', 'pain', 'worried', 'shock', 'pain', 'sleepy', 'focus'][i], t + 0.2, { still: true, since: -9 }); bolt(t, HIT[i], V(p.x, 2.02, p.z - 0.05), i + 3); }
  if (k === 1) { const u = (t - tHair) / (tCan - tHair), a = t * 15, run = 0.16 * Math.sin((t - tHair) * 5); X.place(BARE, V(HP.x + run, Math.abs(Math.sin(t * 9)) * 0.05, HP.z), 0.7 * Math.sin((t - tHair) * 5), 'head', u < 0.16 ? 'shock' : 'pain', t + 0.2, { still: true, hl: [-0.3, 1.86 + 0.14 * Math.sin(a), 0.2], hr: [0.3, 1.86 - 0.14 * Math.sin(a), 0.2], fl: [-0.12, 0.05 + 0.12 * Math.max(0, Math.sin(t * 9)), 0], fr: [0.12, 0.05 + 0.12 * Math.max(0, -Math.sin(t * 9)), 0] }); flames(t, 0.35 + 0.75 * ease(0, 0.3, t - tHair)); }
  if (k === 2) { const u = (t - tCan) / (tFive - tCan), a = 0.42, b = clamp((truckK - tCan) / (tFive - tCan)); CAN.visible = true;
    const lift = ease(a, b, u); if (u < a) { X.walkTo(HAT, CP0, CP1, u, -0.05, a, 0.6, 'hold', 'neutral', t, { hr: [0.5, 0.86, 0.26] }); } else X.place(HAT, CP1, 0.75, 'hold', u < b ? 'focus' : 'smug', t, { still: true, hr: u < b + 0.06 ? [lerp(0.5, 0.42, lift), lerp(0.86, 1.86, Math.sin(lift * Math.PI * 0.62)), 0.26 - 0.35 * lift] : [0.25, 0.98, 0], hl: [-0.25, 0.98, 0] });
    const bed = V(-0.2, 1.2, -1.62), h = HAT.handWorld('r').add(V(0, -0.5, 0.06)); CAN.position.copy(h).lerp(bed, ease(b - 0.12, b, u)); CAN.rotation.set(0, lerp(0.1, 0.05, u), u < a ? 0.07 * Math.sin(t * 9) : 0); }
  if (k === 3) { const hit = t >= T5, sway = 0.0; CAN.visible = true; const pr = t >= POUR - 0.25, p = V(NP.x + (hit && t < T5 + 0.24 ? 0.025 * Math.sin(t * 90) : 0), hit && t < T5 + 0.24 ? 0.06 : 0, NP.z), lk = ease(POUR - 0.3, POUR, t), dn = ease(OUT + 0.3, OUT + 0.55, t);
    const ex = !hit ? 'worried' : t < POUR - 0.12 ? 'shock' : t < OUT + 0.1 ? 'pain' : 'sleepy';
    X.place(BARE, p, 0.15, 'hold', ex, t, { still: true, hr: [lerp(0.3, 0.24, lk) + 0.42 * Math.sin(Math.PI * lk) + 0.4 * dn, lerp(0.8, 2.36, lk) - 1.35 * dn, 0.22], hl: hit && t < POUR ? [-0.5, 1.75, 0.1] : [lerp(-0.28, 0.02, lk) - 0.34 * dn, lerp(0.75, 2.3, lk) - 1.5 * dn, 0.24] });
    BARE.head.rotation.x = !hit ? -0.12 * ease(tFive, tFive + 0.3, t) : 0; bolt(t, T5, V(p.x, 1.98, p.z - 0.05), 21, 0.28); flames(t, hit ? (0.4 + 0.7 * ease(T5, T5 + 0.25, t)) * (1 - ease(OUT - 0.25, OUT + 0.02, t)) : 0);
    const hw = BARE.handWorld('r'), tip = lk * (1 - dn); CAN.position.set(hw.x + lerp(0.02, 0.0, tip), hw.y - 0.5 * (1 - tip) + 0.06 * tip, hw.z + 0.07); CAN.rotation.set(0, 0, tip * 2.55); if (tip > 0.05) CAN.position.add(V(0.14 * tip, 0.34 * tip, 0));
    CAN.updateMatrixWorld(true); const sp = CAN.localToWorld(V(0.17, 0.5, 0.02)), ht = BARE.head.getWorldPosition(V(0, 0, 0)).add(V(0, BARE.R * 0.95, 0.05)); water(t, POUR, OUT + 0.15, V(ht.x, sp.y, sp.z), ht); } }
// the sun (or moon) of each shot
const sunOf = (t, P, dirFn) => { const k = seg(t), s = k === 0 ? S7[at7(t)] : null; return s ? { side: s.yaw > 0 ? -1 : 1, yaw: s.e === 'golden' ? 128 : 100, el: s.e === 'golden' ? 20 : 42 } : [0, { side: 1, yaw: 95, el: 40 }, { side: -1, yaw: 62, el: 24 }, { side: 1, yaw: 120, el: 44 }][k]; };
const label = (t) => { if (seg(t) === 0) { const i = at7(t), u = clamp((t - Math.max(0, HIT[i])) / 0.1); return [`STRIKE <b>${i + 1}</b>`, 1.18 - 0.18 * u]; } if (seg(t) === 3 && t >= T5) return [`STRIKE <b>5</b>`, 1.25 - 0.25 * clamp((t - T5) / 0.12)]; if (seg(t) === 1) return ['STRIKE <b>4</b>', 1]; return ['', 1]; };
return { camAt, act, light, envOf, strike, sunOf, label, sets() {}, shots: [...HIT.map(h => Math.max(0, h)), tHair - 0.05, tCan - 0.04, tFive - 0.04], skip: [BEAMS, RAIN, BOLT, BOLT2, STAR, WAT], T5, POUR, OUT, HIT };
}
