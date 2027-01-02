// READY: marbles tyreLumps scales commDesk rubberCrumb
// rubber2024.js: ep 085 "Why The Winner Drives Through The Dirtiest Rubber" (a made-up race; the real 2024 weight case is the twist).
// Pieces for a modern race-track page built on pits1998.js / brawn2009.js melbourne(). 1 unit = 1 m, y up. Every setter is a pure function
// of its arguments (frames render out of order). No real team names, logos or liveries anywhere.
//
//   marbles(T, { x0, x1, z0, z1, seed, n })   the "marbles": lumps of old tyre rubber swept off the racing line, a dark speckled band on the
//       asphalt plus solid lumps (InstancedMesh). Lay it on the track edge. userData.gone(x, z, r): hide lumps inside a circle (where a car
//       has swept through; call with nothing to show all).
//   tyreLumps(T, car, { n, seed })            black rubber lumps stuck to every tyre of an f1car.js car (they roll with the wheel).
//       car.userData.lumps(k) 0 = clean tyres .. 1 = lumpy, coated all round. Lumps appear in a fixed random order, so k can ramp.
//   scales(T)                                 the weighbridge: four steel pads on a marked bay (wheel centres at x +-1.45, z +-0.72: an
//       f1car.js car with yaw 0 stands on it), a tall display on a post (marks.display, faces +z) and a PARC FERME / WEIGHBRIDGE board.
//       userData.show({ kg (number, 1 decimal), min, state: 'idle' | 'count' | 'ok' | 'light', label })   redraws the display only when it changes.
//   commDesk(T)                               the commentary desk: a long desk (top y 0.76, front toward +z) with two monitors (timing lines),
//       a desk microphone on a stand (marks.mic), a lamp and papers. marks.sit = where the commentator stands behind it (faces +z).
//   rubberCrumb                                colours for impact.js makeImpact({ soil, grass, dustC }) so the flicked bits are tyre rubber.
import { makeKit } from './interiors.js';
import * as K from './kit.js';

const INK = '#17121c', TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const canv = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t; };
const FONT = (s, w = 800) => `${w} ${s}px Poppins, "Arial Black", sans-serif`;
export const rubberCrumb = { soil: ['#141318', '#1f1d24', '#2a2830', '#0e0d12'], grass: ['#1a191e', '#25232b', '#121116', '#302d36'], dustC: '#8a8790' };

// a lumpy pebble geometry, shared
let LUMP = null;
const lumpGeo = (T) => { if (LUMP) return LUMP; const g = new T.DodecahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.32 * Math.sin(p.getX(i) * 7 + p.getY(i) * 5 + p.getZ(i) * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.7, p.getZ(i) * k); } g.computeVertexNormals(); return (LUMP = g); };

export function marbles(T, { x0 = -40, x1 = 40, z0 = -8.9, z1 = -7.4, seed = 85, n = 9000 } = {}) {
  const g = new T.Group(); g.name = 'marbles'; const r = K.rng(seed), W = x1 - x0, D = z1 - z0;
  // the band: dark rubber dust and streaks, densest at the middle of the band, thinning toward the clean line
  const PX = 64, tex = canv(T, Math.min(4096, Math.round(W * PX / 4)), Math.round(D * PX), (x, w, h) => { x.clearRect(0, 0, w, h);
    for (let i = 0; i < w * h / 7; i++) { const u = r(), v = clamp(0.5 + (r() + r() + r() - 1.5) * 0.45), a = 0.35 + 0.6 * (1 - Math.abs(v - 0.5) * 2); x.fillStyle = `rgba(${12 + r() * 20},${11 + r() * 18},${14 + r() * 20},${a})`; const s = 0.6 + r() * 2.2; x.fillRect(u * w, v * h, s, s); }
    for (let i = 0; i < w / 6; i++) { x.strokeStyle = `rgba(14,13,18,${0.08 + r() * 0.12})`; x.lineWidth = 1 + r() * 3; const y = h * (0.25 + r() * 0.5), xx = r() * w; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + 20 + r() * 80, y + (r() - 0.5) * 6); x.stroke(); } });
  tex.wrapS = T.RepeatWrapping; tex.repeat.set(4, 1);
  const band = new T.Mesh(new T.PlaneGeometry(W, D).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  band.position.set((x0 + x1) / 2, 0.006, (z0 + z1) / 2); band.receiveShadow = true; band.renderOrder = 2; mark(band, { noCheck: true, noFit: true, noContact: true, noInk: true, inkClass: 'hidden', keep: true }); g.add(band);
  // the lumps: 4-25 mm bits of old rubber, grey-black, some shiny
  const mat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62 }), m = new T.InstancedMesh(lumpGeo(T), mat, n), O = new T.Object3D(), c = new T.Color(), P = [];
  for (let i = 0; i < n; i++) { const v = clamp(0.5 + (r() + r() + r() - 1.5) * 0.5), x = x0 + r() * W, z = z0 + v * D, s = 0.006 + 0.026 * r() ** 2.0; P.push([x, z, s, r() * 6, r() * 6]); c.setRGB(0.028 + 0.03 * r(), 0.026 + 0.028 * r(), 0.032 + 0.03 * r()); m.setColorAt(i, c); }
  const lay = (hide) => { for (let i = 0; i < n; i++) { const [x, z, s, a, b] = P[i]; O.position.set(x, s * 0.45, z); O.rotation.set(a, b, a * 0.5); const gone = hide && hide(x, z); O.scale.setScalar(gone ? 0 : s); if (!gone) O.scale.y = s * 0.75; O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.instanceMatrix.needsUpdate = true; };
  lay(null); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; mark(m, { noCheck: true, noFit: true, noContact: true, inkClass: 'hidden', keep: true }); m.name = 'marble lumps'; g.add(m);
  let last = ''; g.userData.gone = (list = []) => { const key = JSON.stringify(list); if (key === last) return; last = key; lay(list.length ? (x, z) => list.some(([cx, cz, rr]) => (x - cx) ** 2 + (z - cz) ** 2 < rr * rr) : null); };
  g.userData.classes = { soil: [band.material], paper: [mat] }; return g; }

export function tyreLumps(T, car, { n = 150, seed = 7 } = {}) {
  const W = car.userData.wheels, r0 = K.rng(seed), list = [];
  const mat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
  for (const w of W) { w.roll.updateMatrixWorld(true); const inv = new T.Matrix4().copy(w.roll.matrixWorld).invert(), bb = new T.Box3();
    w.roll.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); bb.union(b); });
    const za = bb.min.z + 0.02, zb = bb.max.z - 0.02, R = w.r, m = new T.InstancedMesh(lumpGeo(T), mat, n), O = new T.Object3D(), c = new T.Color();
    for (let i = 0; i < n; i++) { const a = r0() * TAU, z = za + r0() * (zb - za), s = 0.007 + 0.016 * r0() ** 1.6, out = R + s * 0.35; O.position.set(Math.cos(a) * out, Math.sin(a) * out, z); O.rotation.set(r0() * 6, r0() * 6, a); O.scale.set(s * 1.2, s * 0.6, s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); c.setRGB(0.03 + 0.03 * r0(), 0.028 + 0.025 * r0(), 0.034 + 0.03 * r0()); m.setColorAt(i, c); }
    m.count = 0; m.castShadow = true; mark(m, { noCheck: true, noFit: true, noContact: true, inkClass: 'hidden' }); m.name = 'tyre lumps'; w.roll.add(m); list.push(m); }
  car.userData.lumps = (k) => { const q = Math.round(clamp(k) * n); for (const m of list) { m.count = q; m.visible = q > 0; } };
  car.userData.lumps(0); car.userData.lumpMat = mat; return car; }

export function scales(T) {
  const g = new T.Group(); g.name = 'scales085'; const k = makeKit(T, g), steel = std(T, '#9aa0aa', { roughness: 0.38, metalness: 0.6 }), dk = std(T, '#24262e', { roughness: 0.55 }), yel = std(T, '#ffc71f', { roughness: 0.6 });
  const plate = canv(T, 256, 256, (x, w, h) => { x.fillStyle = '#a4aab4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(40,44,56,.55)'; x.lineWidth = 3; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 8, h); x.stroke(); } x.strokeStyle = INK; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); });
  const pm = new T.MeshStandardMaterial({ map: plate, roughness: 0.4, metalness: 0.45 });
  for (const [x, z] of [[1.45, 0.72], [1.45, -0.72], [-1.45, 0.72], [-1.45, -0.72]]) { k.box(0.62, 0.06, 0.52, dk, x, 0.03, z, { r: 0.01 }); const tp = k.box(0.56, 0.012, 0.46, pm, x, 0.066, z, { r: 0, cast: false }); tp.userData.noCheck = true; k.box(0.05, 0.02, 0.6, yel, x + 0.36, 0.01, z, { r: 0, cast: false }); }
  // the bay lines and cables to the display
  for (const s of [1, -1]) k.box(4.4, 0.004, 0.08, yel, 0, 0.004, s * 1.25, { r: 0, cast: false });
  for (const z of [-0.72, 0.72]) k.box(2.9, 0.025, 0.03, dk, 0, 0.015, z, { r: 0, cast: false });
  // the display: a tall post with a big LED panel facing its own +z (its own group, userData.dispG: move it where the camera needs it)
  const dg = new T.Group(); dg.name = 'weight display'; g.add(dg); dg.position.set(2.9, 0, -1.1); const kd = makeKit(T, dg);
  kd.box(0.14, 2.3, 0.14, dk, 0, 1.15, 0, { r: 0.02 }); kd.box(0.7, 0.06, 0.5, dk, 0, 0.03, 0, { r: 0.01 });
  const disp = canv(T, 768, 512, () => {}), dm = new T.MeshBasicMaterial({ map: disp, toneMapped: false }); kd.box(1.56, 1.06, 0.12, dk, 0, 2.55, 0, { r: 0.03 });
  const panel = kd.mesh(new T.PlaneGeometry(1.44, 0.96), dm, 0, 2.55, 0.065, { ink: 'none', cast: false }); mark(panel, { noTone: true, noCheck: true });
  // board on two legs: PARC FERME / WEIGHBRIDGE (userData.boardG)
  const bgp = new T.Group(); bgp.name = 'parc ferme board'; g.add(bgp); bgp.position.set(-2.6, 0, -1.35); const kb = makeKit(T, bgp);
  const bt = canv(T, 1024, 384, (x, w, h) => { x.fillStyle = '#1b2030'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffc71f'; x.lineWidth = 18; x.strokeRect(9, 9, w - 18, h - 18); x.fillStyle = '#ffc71f'; x.font = FONT(120); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PARC FERME', w / 2, 130); x.fillStyle = '#ffffff'; x.font = FONT(82); x.fillText('WEIGHBRIDGE', w / 2, 270); });
  kb.box(2.0, 0.8, 0.06, dk, 0, 2.6, 0, { r: 0.02 }); kb.mesh(new T.PlaneGeometry(1.92, 0.72), new T.MeshStandardMaterial({ map: bt, roughness: 0.6 }), 0, 2.6, 0.035, { ink: 'none', cast: false });
  for (const sx of [-0.9, 0.9]) kb.box(0.06, 2.6, 0.06, dk, sx, 1.3, -0.03, { r: 0.01 });
  let last = ''; const draw = (o) => { const key = JSON.stringify(o); if (key === last) return; last = key; const x = disp.userData.canvas.getContext('2d'), w = 768, h = 512;
    const col = o.state === 'ok' ? '#3cff6a' : o.state === 'light' ? '#ff4a3a' : '#ffb21f'; x.fillStyle = '#07080c'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 2, h); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#c8ccd8'; x.font = FONT(60); x.fillText(o.label || 'CAR WEIGHT', w / 2, 70);
    x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 24; x.font = FONT(168, 900); x.fillText(o.kg == null ? '---.-' : Number(o.kg).toFixed(1), w / 2 - 40, 240); x.font = FONT(70); x.fillText('KG', w / 2 + 270, 268); x.shadowBlur = 0;
    x.fillStyle = '#c8ccd8'; x.font = FONT(54); x.fillText(`MINIMUM ${Number(o.min ?? 798).toFixed(1)}`, w / 2, 380);
    if (o.state === 'ok' || o.state === 'light') { x.fillStyle = col; x.fillRect(120, 420, w - 240, 70); x.fillStyle = '#07080c'; x.font = FONT(56, 900); x.fillText(o.state === 'ok' ? 'LEGAL' : 'TOO LIGHT', w / 2, 457); }
    disp.needsUpdate = true; };
  draw({ kg: null, state: 'idle' });
  g.userData = { dispG: dg, boardG: bgp, marks: { display: new T.Vector3(0, 2.55, 0.07), pads: [[1.45, 0.72], [1.45, -0.72], [-1.45, 0.72], [-1.45, -0.72]].map(([x, z]) => new T.Vector3(x, 0.072, z)), official: new T.Vector3(2.3, 0, -0.35) }, show: draw, padY: 0.072, classes: { metal: [steel], paint: [dk, yel] } };
  return g; }

export function commDesk(T) {
  const g = new T.Group(); g.name = 'commDesk085'; const k = makeKit(T, g), wood = std(T, '#3a3038', { roughness: 0.55 }), dk = std(T, '#1c1e26', { roughness: 0.5 }), met = std(T, '#8c909a', { roughness: 0.35, metalness: 0.6 });
  k.box(2.2, 0.05, 0.7, wood, 0, 0.76, 0, { r: 0.015 }); k.box(2.2, 0.72, 0.04, dk, 0, 0.38, 0.33, { r: 0.01 }); for (const sx of [-1.05, 1.05]) k.box(0.05, 0.74, 0.66, dk, sx, 0.37, 0, { r: 0.01 });
  const scr = (seed, kind) => canv(T, 512, 320, (x, w, h) => { const r = K.rng(seed); x.fillStyle = '#0c1020'; x.fillRect(0, 0, w, h); x.font = FONT(26); x.textBaseline = 'middle';
    if (kind === 'timing') { x.fillStyle = '#ffc71f'; x.fillText('LAP  58 / 58', 20, 26); for (let i = 0; i < 9; i++) { const y = 66 + i * 28; x.fillStyle = i % 2 ? '#141a30' : '#10152a'; x.fillRect(10, y - 13, w - 20, 26); x.fillStyle = ['#a070ff', '#2ad0c8', '#ff8a3a', '#f4f1ea', '#ffd23a'][i % 5]; x.fillRect(16, y - 9, 8, 18); x.fillStyle = '#e8eaf2'; x.fillText(`${i + 1}  CAR ${[7, 12, 3, 22, 9, 15, 4, 31, 18][i]}`, 34, y); x.fillStyle = '#9aa4c0'; x.fillText(i ? `+${(i * 3.1 + r() * 2).toFixed(1)}` : 'LEADER', 330, y); } }
    else { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a8ad8'); gr.addColorStop(0.55, '#a8c8ee'); gr.addColorStop(0.56, '#4a4c58'); gr.addColorStop(1, '#2a2c36'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#6a2fa0'; x.fillRect(200, 190, 120, 34); x.fillStyle = '#17121c'; x.beginPath(); x.arc(215, 228, 16, 0, 7); x.arc(305, 228, 16, 0, 7); x.fill(); x.fillStyle = '#ff3a2e'; x.fillRect(16, 16, 64, 26); x.fillStyle = '#fff'; x.fillText('LIVE', 22, 30); } });
  const mon = (x, ry, tex) => { const q = k.group(x, 0.79, -0.12, ry); k.box(0.62, 0.4, 0.04, dk, 0, 0.28, 0, { p: q, r: 0.01 }); k.box(0.06, 0.1, 0.06, dk, 0, 0.05, 0.02, { p: q, r: 0.01 }); const s = k.mesh(new T.PlaneGeometry(0.58, 0.36), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.28, 0.022, { p: q, ink: 'none', cast: false }); mark(s, { noTone: true }); };
  mon(-0.6, 0.18, scr(3, 'timing')); mon(0.62, -0.18, scr(4, 'tv'));
  // desk mic on a stand, lamp, papers, a coffee cup
  const mic = k.group(0.08, 0.785, 0.12); k.cyl(0.05, 0.06, 0.015, dk, 0, 0.008, 0, { p: mic }); k.cyl(0.008, 0.008, 0.26, met, 0, 0.14, 0, { p: mic }); const head = k.group(0, 0.28, 0.03, 0, mic); head.rotation.x = 0.6; k.cyl(0.028, 0.024, 0.11, dk, 0, 0.05, 0, { p: head }); k.mesh(new T.SphereGeometry(0.032, 14, 10), std(T, '#2a2c34', { roughness: 0.9 }), 0, 0.11, 0, { p: head });
  const paper = std(T, '#f2efe6', { roughness: 0.9 }); k.box(0.3, 0.006, 0.42, paper, -0.35, 0.788, 0.14, { r: 0, rot: [0, 0.2, 0] }); k.box(0.3, 0.006, 0.42, paper, 0.55, 0.788, 0.12, { r: 0, rot: [0, -0.15, 0] });
  k.cyl(0.04, 0.035, 0.1, std(T, '#e8e2d6', { roughness: 0.5 }), -0.85, 0.835, 0.15);
  g.traverse(o => { if (o.isMesh) o.userData.noCheck = o.userData.noCheck ?? false; });
  g.userData = { marks: { sit: new T.Vector3(0, 0, -0.6), mic: new T.Vector3(0.08, 1.07, 0.15) }, classes: { wood: [wood], metal: [met], paper: [paper], paint: [dk] } };
  return g; }

//   booth(T)   a small commentary box (3.2 wide, 2.6 high, 2.2 deep) open at its +z front, with the commDesk inside. Back wall: acoustic panels,
//       a circuit map, a clock and an ON AIR light (userData.onAir(k)). marks.sit (commentator, faces +z), marks.desk. Sign "RACE RADIO" over the front.
export function booth(T) {
  const g = new T.Group(); g.name = 'booth085'; const k = makeKit(T, g), wall = std(T, '#56678a', { roughness: 0.85 }), pan = std(T, '#8d9cba', { roughness: 0.95 }), trim = std(T, '#ffc71f', { roughness: 0.5 }), fl = std(T, '#2a2a30', { roughness: 0.8 });
  const Wd = 3.2, Hh = 2.6, Dp = 2.2; k.box(Wd, 0.06, Dp, fl, 0, 0.03, 0, { r: 0 }); k.box(Wd, 2.6, 0.08, wall, 0, Hh / 2, -Dp / 2, { r: 0 });
  for (const sx of [-1, 1]) k.box(0.08, Hh, Dp, wall, sx * Wd / 2, Hh / 2, 0, { r: 0 }); k.box(Wd + 0.2, 0.12, Dp + 0.3, wall, 0, Hh + 0.06, 0.1, { r: 0.01 });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) k.box(0.52, 0.52, 0.05, pan, -1.2 + i * 0.6, 1.55 + j * 0.6, -Dp / 2 + 0.06, { r: 0.02 });
  const map = canv(T, 512, 320, (x, w, h) => { x.fillStyle = '#10141f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 14; x.beginPath(); x.moveTo(60, 240); x.bezierCurveTo(40, 80, 200, 40, 260, 120); x.bezierCurveTo(300, 180, 420, 60, 460, 150); x.bezierCurveTo(480, 240, 300, 280, 60, 240); x.stroke(); x.strokeStyle = '#ffc71f'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#ff3a2e'; x.beginPath(); x.arc(60, 240, 14, 0, 7); x.fill(); });
  k.mesh(new T.PlaneGeometry(1.1, 0.69), new T.MeshStandardMaterial({ map: map, roughness: 0.6 }), -0.9, 1.0, -Dp / 2 + 0.05, { ink: 'none', cast: false });
  const air = new T.MeshBasicMaterial({ color: '#5a1410', toneMapped: false }), airT = canv(T, 256, 96, (x, w, h) => { x.fillStyle = '#ffffff'; x.font = FONT(58, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ON AIR', w / 2, h / 2 + 2); });
  k.box(0.6, 0.24, 0.06, std(T, '#17121c'), 1.0, 2.25, -Dp / 2 + 0.06, { r: 0.02 }); const ap = k.mesh(new T.PlaneGeometry(0.54, 0.2), air, 1.0, 2.25, -Dp / 2 + 0.095, { ink: 'none', cast: false }); const at = k.mesh(new T.PlaneGeometry(0.5, 0.18), new T.MeshBasicMaterial({ map: airT, transparent: true, toneMapped: false }), 1.0, 2.25, -Dp / 2 + 0.1, { ink: 'none', cast: false }); mark(ap, { noTone: true }); mark(at, { noTone: true });
  k.cyl(0.16, 0.16, 0.04, std(T, '#f4f1ea', { roughness: 0.5 }), 0.75, 1.0, -Dp / 2 + 0.07, { rot: [Math.PI / 2, 0, 0] });
  const sign = canv(T, 1024, 192, (x, w, h) => { x.fillStyle = '#ffc71f'; x.fillRect(0, 0, w, h); x.fillStyle = '#17121c'; x.font = FONT(120, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RACE RADIO', w / 2, h / 2 + 6); });
  k.mesh(new T.PlaneGeometry(Wd, 0.5), new T.MeshStandardMaterial({ map: sign, roughness: 0.5 }), 0, Hh - 0.15, Dp / 2 + 0.26, { ink: 'none', cast: false });
  const d = commDesk(T); d.position.set(0, 0.06, 0.35); g.add(d); k.box(Wd, 0.04, 0.05, trim, 0, 0.06, Dp / 2, { r: 0 });
  const L = new T.PointLight('#ffe2b8', 2.6, 6, 1.5); L.position.set(0, Hh - 0.35, 0.9); g.add(L); const L2 = new T.PointLight('#cfe0ff', 1.2, 5, 1.5); L2.position.set(0.9, 1.6, -0.5); g.add(L2);   // the booth's ceiling light + a monitor glow
  g.traverse(o => { if (o.isMesh) o.userData.noCheck = o.userData.noCheck ?? false; });
  g.userData = { marks: { sit: new T.Vector3(0, 0.06, -0.35), desk: new T.Vector3(0, 0.82, 0.35), mic: new T.Vector3(0.08, 1.13, 0.5) }, onAir: (kk) => air.color.set(kk > 0.5 ? '#ff2a1e' : '#5a1410'), classes: { paint: [wall, pan, trim, fl], ...d.userData.classes } };
  return g; }
