// Modern cartoon set for the EP023 analogy insert ("like being fined for running out of fuel while chasing the car
// your boss told you to catch"): a stylised suburban road, a cartoon hatchback that can sputter to a stop, a boss's
// speech-bubble board and a fuel gauge. Same painted textures, bevelled shapes and baked ink normals as the period
// sets (interiors.js makeKit), MeshStandard materials for tone.js ('day' preset). 1 unit = 1 m, y up.
//
//   import * as MOD from '../../prototypes/ricks-look/modern.js';
//   const ROAD = await MOD.roadSet(THREE, { trees: 'quaternius' });  scene.add(ROAD);   // road along x, centre z = 0
//     ROAD.userData.marks: car (lane centre, +x lane), boss (pavement, z = -5.4), chaser (behind the car), sign
//     ROAD.userData.cams:  wide (car, chaser and boss), ms (the boss on the pavement), car (MS of the car from the
//                          pavement, boss can stand blurred in the foreground), side (tracking: move p.x / l.x with the car)
//     ROAD.userData.laneZ: z of the near lane (cars drive +x)
//   const CAR = MOD.car(THREE, { color: '#d8382c', open: false });  scene.add(CAR);   // front toward +x, origin on the ground
//     CAR.userData.update(t, { x, speed, sputter })  x = distance driven (spins the wheels), sputter 0..1 = jerky bucking
//                                                    and a tilt; call each frame after you set CAR.position
//     CAR.userData.exhaust  local Vector3 of the tail-pipe end (fx.js puff point: CAR.localToWorld(v.clone()))
//     CAR.userData.wheels, .body (the sprung part), .seat (driver seat, local), .open (no roof: big heads show)
//   const BOSS = MOD.speechBoard(THREE, { text: 'CATCH THAT CAR!', w: 2.2, h: 1.1, post: false, tail: 'left' });
//     a white bubble board with an ink outline and a pointer tail; origin at the tail tip (place it by the boss's head)
//   const G = MOD.fuelGauge(THREE); G.userData.setLevel(k 0..1);  a round dashboard gauge, face +z, with E / F and a needle
// Trees: 'quaternius' (CC0 models via assets.js, falls back to painted lollipop trees if they fail to load) or 'paint'.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const sh = K.shade;

// ---------------------------------------------------------------- textures -----------------------------------------
function asphaltTex(T) { return cache(T, 'asphalt', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(3), base = '#7c818c'; x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 80, [sh(base, 0.86), sh(base, 1.12)], 0.08, 0.16, 40, 200);
  for (let i = 0; i < 9; i++) { x.fillStyle = rgba(sh(base, 0.82), 0.5); x.beginPath(); const cx = r() * w, cy = r() * h; x.roundRect(cx, cy, 80 + r() * 200, 60 + r() * 120, 12); x.fill(); }   // patch repairs
  for (let i = 0; i < 6000; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(60,62,70,.35)' : 'rgba(210,210,215,.35)'; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = v < 0.5 ? '#606060' : '#a0a0a0'; hx.fillRect(r() * w, r() * h, 2, 2); }
  for (let i = 0; i < 7; i++) { let px = r() * w, py = r() * h; x.strokeStyle = 'rgba(50,52,60,.6)'; x.lineWidth = 2.5; hx.strokeStyle = '#303030'; hx.lineWidth = 3; x.beginPath(); hx.beginPath(); x.moveTo(px, py); hx.moveTo(px, py);
    for (let k = 0; k < 10; k++) { px += (r() - 0.5) * 60; py += (r() - 0.3) * 40; x.lineTo(px, py); hx.lineTo(px, py); } x.stroke(); hx.stroke(); } }, { strength: 1.6 })); }
function paverTex(T) { return cache(T, 'paver', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(5), base = '#d8cfc0', n = 4, s = w / n; x.fillStyle = sh(base, 0.62); x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = K.jitter(base, 0.93 + r() * 0.12, (r() - 0.5) * 8); x.fillStyle = c; x.fillRect(i * s + 4, j * s + 4, s - 8, s - 8); hx.fillStyle = '#b8b8b8'; hx.fillRect(i * s + 5, j * s + 5, s - 10, s - 10);
    x.fillStyle = rgba(sh(base, 1.15), 0.45); x.fillRect(i * s + 4, j * s + 4, s - 8, 3); K.blotch(x, w, h, r, 2, [sh(base, 0.85)], 0.05, 0.1, 10, 30); } }, { strength: 2 })); }
function grassTex(T) { return cache(T, 'grass', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7), base = '#73b23d'; x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 70, [sh(base, 0.82), sh(base, 1.15), 'rgb(140,190,70)'], 0.1, 0.2, 20, 90);
  for (let i = 0; i < 900; i++) { const u = r() * w, v = r() * h; x.strokeStyle = r() < 0.5 ? rgba(sh(base, 0.75), 0.5) : rgba(sh(base, 1.25), 0.5); x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 6, v - 6 - r() * 8); x.stroke(); }
  for (let i = 0; i < 40; i++) { x.fillStyle = ['#ffffff', '#ffe04a', '#ff8ab0'][i % 3]; x.beginPath(); x.arc(r() * w, r() * h, 3, 0, TAU); x.fill(); } }, { strength: 1.2 })); }
function wallTex(T, base) { return cache(T, 'wall' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(base.length * 3); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.88), sh(base, 1.08)], 0.06, 0.12, 20, 90);
  for (let y = 0; y < h; y += 32) { x.fillStyle = rgba(sh(base, 0.8), 0.35); x.fillRect(0, y, w, 3); hx.fillStyle = '#606060'; hx.fillRect(0, y, w, 3); for (let u = (y / 32) % 2 ? 0 : 32; u < w; u += 64) { x.fillRect(u, y, 3, 32); hx.fillRect(u, y, 3, 32); } } }, { strength: 1.4 })); }
function roofTex(T) { return cache(T, 'roof', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(11), base = '#d27a62'; x.fillStyle = sh(base, 0.6); x.fillRect(0, 0, w, h);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) { const u = i * 64 + (j % 2) * 32, v = j * 64; x.fillStyle = K.jitter(base, 0.9 + r() * 0.15, (r() - 0.5) * 8); x.beginPath(); x.roundRect(u + 2, v + 2, 60, 60, [0, 0, 22, 22]); x.fill();
    x.fillStyle = rgba(sh(base, 1.2), 0.4); x.fillRect(u + 4, v + 4, 56, 4); const g = hx.createLinearGradient(0, v, 0, v + 64); g.addColorStop(0, '#606060'); g.addColorStop(1, '#c0c0c0'); hx.fillStyle = g; hx.fillRect(u + 2, v + 2, 60, 60); } }, { strength: 2.2 })); }

function mats(T) { return cache(T, 'mats', () => { const S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS, ...o });
  return { asphalt: X(asphaltTex(T), { roughness: 0.9 }), paver: X(paverTex(T)), grass: X(grassTex(T), { roughness: 1 }), roof: X(roofTex(T)), kerb: S({ color: '#c8c4bc' }), paint: S({ color: '#f6f4ee', roughness: 0.6 }), yellow: S({ color: '#f4c63a', roughness: 0.6 }),
    wallA: X(wallTex(T, '#e8a878')), wallB: X(wallTex(T, '#f2e2b8')), wallC: X(wallTex(T, '#a8c8e0')), white: S({ color: '#f4f2ec', roughness: 0.6 }), glass: S({ color: '#6ab0e0', roughness: 0.1, metalness: 0.1, emissive: '#2a5a8a', emissiveIntensity: 0.25 }),
    door: S({ color: '#2f6a4a', roughness: 0.5 }), metal: S({ color: '#8e98a4', roughness: 0.4, metalness: 0.4 }), dark: S({ color: '#4a4e58', roughness: 0.6 }), bark: S({ color: '#8a5a32', roughness: 0.9 }),
    leaf: [S({ color: '#4f9a3a', roughness: 0.9 }), S({ color: '#7cc046', roughness: 0.9 }), S({ color: '#2f6a4a', roughness: 0.9 })], hedge: S({ color: '#3f8a3a', roughness: 0.95 }), red: S({ color: '#d8382c', roughness: 0.5 }), blue: S({ color: '#2f5fb0', roughness: 0.5 }) }; }); }

// ---------------------------------------------------------------- road set -----------------------------------------
// Road along x (-L/2..L/2), 7 m asphalt (z -3.5..3.5), kerbs, 2.6 m pavements, grass verges, a row of houses with
// gardens and picket fences on the far side (z < 0), trees and lamp posts both sides, a FUEL sign, parked car.
export async function roadSet(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'road'; const k = makeKit(T, root), L = o.length ?? 140, RW = 7, PW = 2.6;
  const plane = (w, d, mat, x, y, z, tile) => { const g = new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2); k.mesh(g, mat, x, y, z, { uv: tile, cast: false, ink: 'none', cls: 'silhouette' }); };
  plane(L, RW, M.asphalt, 0, 0, 0, 4.5);
  // lines: centre dashes, edge lines, a zebra crossing and give-way marks
  for (let x = -L / 2; x < L / 2; x += 6) k.box(3, 0.01, 0.14, M.paint, x + 1.5, 0.006, 0, { r: 0, cast: false, ink: 'none' });
  for (const s of [-1, 1]) k.box(L, 0.01, 0.12, M.paint, 0, 0.006, s * (RW / 2 - 0.35), { r: 0, cast: false, ink: 'none' });
  for (let i = 0; i < 8; i++) k.box(0.5, 0.01, RW - 0.8, M.paint, -18 + i * 1.0, 0.007, 0, { r: 0, cast: false, ink: 'none' });
  for (const s of [-1, 1]) { k.box(L, 0.16, 0.26, M.kerb, 0, 0.08, s * (RW / 2 + 0.13), { r: 0.03 }); k.box(L, 0.16, PW, M.paver, 0, 0.08, s * (RW / 2 + 0.26 + PW / 2), { r: 0.01, uv: 1.2, cls: 'silhouette' });
    plane(L, 30, M.grass, 0, 0.02, s * (RW / 2 + 0.26 + PW + 15), 3); }
  // far side: houses with gardens, fences, hedges
  const zF = -(RW / 2 + 0.26 + PW), r = K.rng(o.seed ?? 4), houses = [];
  for (let i = 0; i < 7; i++) { const x = -48 + i * 15 + (r() - 0.5) * 3, w = 7 + r() * 2, d = 6, hgt = 5.5 + r(), z = zF - 6.5 - d / 2, g = k.group(x, 0, z, 0), wm = [M.wallA, M.wallB, M.wallC][i % 3]; houses.push(g);
    k.box(w, hgt, d, wm, 0, hgt / 2, 0, { p: g, r: 0.02, uv: 2 }); const pr = new T.Shape(); pr.moveTo(-d / 2 - 0.5, 0); pr.lineTo(d / 2 + 0.5, 0); pr.lineTo(0, 2.6); pr.closePath();
    const roof = k.ext(pr, w + 0.6, M.roof, 0, hgt, 0, { p: g, bevel: 0.05 }); roof.rotation.y = Math.PI / 2; const ru = roof.geometry.attributes.uv; for (let q = 0; q < ru.count; q++) ru.setXY(q, ru.getX(q) * 0.4, ru.getY(q) * 0.4);
    k.box(0.5, 1.4, 0.5, M.wallA, w * 0.25, hgt + 1.6, 0, { p: g, r: 0.02 });   // chimney
    for (const wx of [-w / 4, w / 4]) for (const wy of [1.6, 4.0]) { if (wy < 2 && wx > 0) continue; k.box(1.2, 1.1, 0.1, M.white, wx, wy, d / 2 + 0.03, { p: g, r: 0.02 }); k.box(1.0, 0.9, 0.06, M.glass, wx, wy, d / 2 + 0.06, { p: g, r: 0.01 }); k.box(0.06, 0.9, 0.08, M.white, wx, wy, d / 2 + 0.08, { p: g, r: 0 }); k.box(1.0, 0.06, 0.08, M.white, wx, wy, d / 2 + 0.08, { p: g, r: 0 }); k.box(1.4, 0.1, 0.25, M.white, wx, wy - 0.6, d / 2 + 0.1, { p: g, r: 0.02 }); }
    k.box(1.0, 2.1, 0.1, M.door, w / 4, 1.05, d / 2 + 0.04, { p: g, r: 0.02 }); k.sph(0.05, M.yellow, w / 4 + 0.35, 1.05, d / 2 + 0.12, { p: g });
    // garden fence (pickets) and path
    for (let px = -w / 2; px < w / 2; px += 0.32) { if (Math.abs(px - w / 4) < 0.6) continue; k.box(0.1, 0.9, 0.05, M.white, px, 0.45, 5.6, { p: g, r: 0.01 }); }
    k.box(w, 0.08, 0.05, M.white, 0, 0.65, 5.6, { p: g, r: 0 }); k.box(1.0, 0.03, 2.6, M.paver, w / 4, 0.02, d / 2 + 1.3, { p: g, r: 0, uv: 1.2 });
    for (let b = 0; b < 3; b++) k.mesh(new T.IcosahedronGeometry(0.5 + r() * 0.2, 1), M.hedge, -w / 2 + 0.8 + b * 1.0, 0.45, 4.8, { p: g, ink: 'none', cls: 'silhouette', s: [1, 0.8, 1] }); }
  // trees and lamp posts
  const tree = async (x, z, s) => { if (o.trees !== 'paint') { try { const A = await import('./assets.js'); const t = await A.loadModel('CommonTree_1', { height: 6 * s }); if (t) { t.position.set(x, 0, z); t.rotation.y = r() * TAU; t.userData.keep = true; root.add(t); return; } } catch (e) { /* fall through */ } }
    const g = k.group(x, 0, z, r() * TAU); k.cyl(0.14 * s, 0.2 * s, 3 * s, M.bark, 0, 1.5 * s, 0, { p: g, seg: 10 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, R = 0.9 * s; k.mesh(new T.IcosahedronGeometry((0.9 + r() * 0.4) * s, 1), M.leaf[i % 3], Math.cos(a) * R * 0.7, (3.6 + r() * 1.2) * s, Math.sin(a) * R * 0.7, { p: g, ink: 'none', cls: 'silhouette' }); }
    k.mesh(new T.IcosahedronGeometry(1.2 * s, 1), M.leaf[1], 0, 4.8 * s, 0, { p: g, ink: 'none', cls: 'silhouette' }); };
  const jobs = []; for (let x = -60; x <= 60; x += 11) { jobs.push(tree(x + (r() - 0.5) * 3, zF - 1.6, 0.9 + r() * 0.3)); const nx = x + 5 + (r() - 0.5) * 3, nz = -zF + 1.8 + r() * 2, ns = 0.9 + r() * 0.3; if (Math.abs(nx + 2) > 9) jobs.push(tree(nx, nz, ns)); }   // near side kept open round the stage (x -11..7)
  await Promise.all(jobs);
  for (let x = -55; x <= 55; x += 22) for (const s of [-1, 1]) { const g = k.group(x + (s > 0 ? 11 : 0), 0, s * (RW / 2 + 0.7), s > 0 ? Math.PI : 0); k.cyl(0.07, 0.1, 6, M.dark, 0, 3, 0, { p: g, seg: 10 });
    k.tube([[0, 5.9, 0], [0, 6.3, 0.4], [0, 6.2, 1.2]], 0.05, M.dark, { p: g, segs: 10 }); k.box(0.5, 0.18, 0.3, M.dark, 0, 6.1, 1.3, { p: g, r: 0.05 }); k.box(0.4, 0.04, 0.24, M.yellow, 0, 6.0, 1.3, { p: g, r: 0.01 }); }
  // FUEL sign on the near verge, a give-way triangle
  { const g = k.group(14, 0, RW / 2 + 0.26 + PW + 0.6, 0); for (const sx of [-0.8, 0.8]) k.cyl(0.05, 0.05, 2.6, M.metal, sx, 1.3, 0, { p: g, seg: 8 });
    const board = k.box(2.2, 1.1, 0.08, M.blue, 0, 2.3, 0.06, { p: g, r: 0.04 }); void board;
    const tx = cache(T, 'fuelSign', () => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#2f5fb0'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#fff'; x.lineWidth = 12; x.strokeRect(14, 14, 484, 228);
      x.fillStyle = '#fff'; x.font = '900 96px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FUEL', 300, 100); x.font = '800 60px Poppins, Arial Black, sans-serif'; x.fillText('40 MILES', 300, 190);
      x.fillRect(60, 60, 90, 140); x.fillStyle = '#2f5fb0'; x.fillRect(76, 76, 58, 44); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; });
    k.mesh(new T.PlaneGeometry(2.1, 1.0), cache(T, 'fuelM', () => new T.MeshStandardMaterial({ map: tx, roughness: 0.6 })), 0, 2.3, 0.105, { p: g, cast: false, ink: 'none' }); }
  { const g = k.group(-22, 0, -(RW / 2 + 0.7), 0); k.cyl(0.05, 0.05, 2.4, M.metal, 0, 1.2, 0, { p: g, seg: 8 }); const tr = new T.Shape(); tr.moveTo(-0.5, 0.45); tr.lineTo(0.5, 0.45); tr.lineTo(0, -0.42); tr.closePath();
    k.ext(tr, 0.05, M.red, 0, 2.2, 0.05, { p: g, bevel: 0.02 }); const ti = new T.Shape(); ti.moveTo(-0.33, 0.33); ti.lineTo(0.33, 0.33); ti.lineTo(0, -0.24); ti.closePath(); k.ext(ti, 0.02, M.white, 0, 2.2, 0.1, { p: g, bevel: 0 }); }
  // a parked car and a post box for density
  { const pc = car(T, { color: '#3f8ad0', seed: 2 }); pc.position.set(30, 0, -(RW / 2 - 1.1)); pc.rotation.y = Math.PI; pc.userData.keep = true; root.add(pc); }
  { const g = k.group(-6, 0, -(RW / 2 + 1.4), 0); k.cyl(0.28, 0.28, 1.2, M.red, 0, 0.6, 0, { p: g }); k.sph(0.28, M.red, 0, 1.2, 0, { p: g }); k.box(0.3, 0.05, 0.05, M.dark, 0, 1.0, 0.27, { p: g, r: 0 }); }
  if (o.merge !== false) mergeStatic(T, root);
  const V = (x, y, z) => new T.Vector3(x, y, z), laneZ = RW / 4;
  root.userData = { kind: 'road', laneZ, houses, marks: { car: V(0, 0, laneZ), chaser: V(-9, 0, laneZ), boss: V(-2.5, 0.16, -(RW / 2 + 0.26 + 1.2)), sign: V(14, 0, RW / 2 + 3.4) },
    cams: { wide: { p: V(-2.2, 6.5, 17), l: V(-1.8, 0.6, -1) }, ms: { p: V(0.6, 1.6, -0.6), l: V(-2.5, 1.45, -5.4) }, car: { p: V(1.2, 1.5, -4.6), l: V(0, 0.9, laneZ) }, side: { p: V(0, 1.3, 9), l: V(0, 0.9, laneZ) } } };
  return root;
}

// ---------------------------------------------------------------- car ----------------------------------------------
// cartoon hatchback ~3.7 m: one extruded side profile (chunky bevel: the ink finds every edge), glass inset on the sides,
// big wheels, round headlights, a tail pipe. opts: { color, open (cabriolet: no roof, windscreen only), seed }
export function car(T, o = {}) {
  const root = new T.Group(); root.name = 'car'; const body = new T.Group(); root.add(body); const k = makeKit(T, body), M = mats(T);
  const paint = new T.MeshStandardMaterial({ color: o.color || '#d8382c', roughness: 0.35, metalness: 0.05 }), trim = new T.MeshStandardMaterial({ color: '#3c3e48', roughness: 0.6 });
  const tyre = new T.MeshStandardMaterial({ color: '#3e3e46', roughness: 0.85 }), chrome = new T.MeshStandardMaterial({ color: '#d4dae2', roughness: 0.25, metalness: 0.6 }), lamp = new T.MeshStandardMaterial({ color: '#fff6d0', emissive: '#ffe8a0', emissiveIntensity: 0.4, roughness: 0.2 });
  const tail = new T.MeshStandardMaterial({ color: '#e02020', emissive: '#a00000', emissiveIntensity: 0.4, roughness: 0.3 }), glass = new T.MeshStandardMaterial({ color: '#8ac4ec', roughness: 0.08, metalness: 0.1, emissive: '#2a5a8a', emissiveIntensity: 0.3 });
  const Wd = 1.62, WR = 0.36, open = !!o.open;
  // side profile (x forward, y up): hood, windscreen, roof, steep hatch
  const p = new T.Shape(); p.moveTo(-1.85, 0.3); p.lineTo(1.75, 0.3); p.quadraticCurveTo(1.92, 0.32, 1.9, 0.62); p.quadraticCurveTo(1.88, 0.82, 1.6, 0.86); p.lineTo(0.8, 0.94);
  if (!open) { p.quadraticCurveTo(0.55, 0.98, 0.35, 1.38); p.quadraticCurveTo(0.2, 1.5, 0.0, 1.5); p.lineTo(-1.25, 1.48); p.quadraticCurveTo(-1.55, 1.46, -1.72, 1.15); }
  else { p.lineTo(0.55, 0.98); p.lineTo(-1.4, 0.98); p.quadraticCurveTo(-1.7, 0.98, -1.78, 0.9); }
  p.lineTo(-1.86, 0.7); p.quadraticCurveTo(-1.9, 0.32, -1.85, 0.3);
  // wheel arches cut as holes are fiddly: the body sits above the wheels and dark arch discs cover the overlap
  k.ext(p, Wd, paint, 0, 0, 0, { bevel: 0.08, curve: 16 });
  // windows: side glass panels inset on both sides (shape follows the cabin)
  if (!open) { const wsh = new T.Shape(); wsh.moveTo(0.62, 1.0); wsh.quadraticCurveTo(0.45, 1.05, 0.3, 1.34); wsh.quadraticCurveTo(0.18, 1.42, 0.0, 1.42); wsh.lineTo(-1.2, 1.4); wsh.quadraticCurveTo(-1.45, 1.38, -1.58, 1.1); wsh.lineTo(-1.6, 1.0); wsh.closePath();
    for (const s of [-1, 1]) { const m = k.ext(wsh, 0.02, glass, 0, 0, s * (Wd / 2 + 0.075), { bevel: 0.01 }); void m; }
    for (const s of [-1, 1]) k.box(0.07, 0.48, 0.03, paint, -0.38, 1.18, s * (Wd / 2 + 0.09), { r: 0.01 });   // B pillar
    // windscreen and rear window
    const ws = k.box(0.05, 0.56, Wd - 0.14, glass, 0.52, 1.17, 0, { r: 0.02 }); ws.rotation.z = 0.98; const rw = k.box(0.05, 0.38, Wd - 0.2, glass, -1.69, 1.2, 0, { r: 0.02 }); rw.rotation.z = -0.32; }
  else { const ws = k.box(0.04, 0.5, Wd - 0.1, glass, 0.62, 1.18, 0, { r: 0.02 }); ws.rotation.z = 0.7; k.box(0.06, 0.06, Wd - 0.06, trim, 0.46, 1.38, 0, { r: 0.02 }).rotation.z = 0.7;
    k.box(1.7, 0.12, Wd - 0.3, trim, -0.5, 0.93, 0, { r: 0.04 }); for (const x of [0.0, -0.9]) { k.box(0.5, 0.12, 0.55, trim, x, 0.98, -0.32, { r: 0.05 }); k.box(0.14, 0.55, 0.55, trim, x - 0.26, 1.2, -0.32, { r: 0.05 }); k.box(0.5, 0.12, 0.55, trim, x, 0.98, 0.32, { r: 0.05 }); k.box(0.14, 0.55, 0.55, trim, x - 0.26, 1.2, 0.32, { r: 0.05 }); }
    const sw = k.mesh(new T.TorusGeometry(0.17, 0.03, 8, 20), trim, 0.22, 1.22, 0.32, { ink: 'none' }); sw.rotation.y = Math.PI / 2; sw.rotation.x = 0.5; }
  // bumpers, grille, lights, plate, mirrors, handles, door seam
  k.box(0.22, 0.2, Wd + 0.06, trim, 1.86, 0.4, 0, { r: 0.08 }); k.box(0.22, 0.2, Wd + 0.06, trim, -1.9, 0.42, 0, { r: 0.08 });
  k.box(0.06, 0.18, 0.7, trim, 1.95, 0.62, 0, { r: 0.03 }); for (let i = 0; i < 4; i++) k.box(0.02, 0.02, 0.62, chrome, 1.985, 0.56 + i * 0.04, 0, { r: 0 });
  for (const s of [-1, 1]) { k.cyl(0.12, 0.12, 0.08, lamp, 1.9, 0.72, s * 0.58, { rot: [0, 0, Math.PI / 2] }); k.mesh(new T.TorusGeometry(0.12, 0.02, 6, 18), chrome, 1.94, 0.72, s * 0.58, { rot: [0, Math.PI / 2, 0], ink: 'none' });
    k.box(0.06, 0.22, 0.16, tail, -1.9, 0.82, s * 0.66, { r: 0.03 }); k.box(0.12, 0.1, 0.14, paint, 0.62, 1.05, s * (Wd / 2 + 0.12), { r: 0.03 }); k.box(0.12, 0.03, 0.02, chrome, -0.1, 0.86, s * (Wd / 2 + 0.085), { r: 0 });
    k.box(0.015, 0.5, 0.01, trim, -0.4, 0.62, s * (Wd / 2 + 0.082), { r: 0, ink: 'none' }); }
  k.box(0.03, 0.14, 0.42, M.white, -2.0, 0.5, 0, { r: 0.01 });
  // tail pipe (left rear, under the bumper)
  k.cyl(0.045, 0.045, 0.3, chrome, -1.95, 0.24, -0.45, { rot: [0, 0, Math.PI / 2], seg: 10 });
  // wheels: tyre, white wall, hub, arches
  const wheels = [];
  for (const x of [1.18, -1.2]) for (const s of [-1, 1]) { const wg = new T.Group(); wg.position.set(x, WR, s * (Wd / 2 - 0.01)); root.add(wg); const kk = makeKit(T, wg);
    kk.cyl(WR, WR, 0.26, tyre, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 24 }); kk.cyl(WR * 0.62, WR * 0.62, 0.28, M.white, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 20 }); kk.cyl(WR * 0.42, WR * 0.42, 0.3, chrome, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 16 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; kk.sph(0.025, trim, Math.cos(a) * WR * 0.25, Math.sin(a) * WR * 0.25, s * 0.15, { seg: 6, seg2: 4 }); } wheels.push(wg);
    k.mesh(new T.CircleGeometry(WR + 0.07, 20, 0, Math.PI), trim, x, WR, s * (Wd / 2 + 0.082), { rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false, ink: 'none' }); }
  const V = (x, y, z) => new T.Vector3(x, y, z);
  root.userData = { wheels, body, open, exhaust: V(-2.12, 0.24, -0.45), seat: V(-0.1, 0.62, -0.32), length: 3.9,
    update(t, { x = 0, speed = 0, sputter = 0 } = {}) { for (const w of wheels) w.rotation.z = -x / WR;
      const buck = sputter * (Math.max(0, Math.sin(t * 9)) ** 6 * 0.08 + Math.sin(t * 23) * 0.01); body.position.y = buck + Math.sin(t * 30) * 0.004 * Math.min(1, speed);
      body.rotation.z = sputter * (Math.max(0, Math.sin(t * 9 + 0.6)) ** 6) * 0.06; } };
  return root;
}

// ---------------------------------------------------------------- boss board / gauge ---------------------------------
// speech-bubble board: rounded white panel, thick ink outline, a pointer tail, bold text (2 lines max, auto-sized).
// Origin at the tail tip. opts: { text, w 2.2, h 1.1, tail 'left'|'right'|'down', color '#17121c', accent '#e0261c', post }
export function speechBoard(T, o = {}) {
  const text = o.text || 'CATCH THAT CAR!', w = o.w ?? 2.2, h = o.h ?? 1.1, side = o.tail || 'left', root = new T.Group(); root.name = 'speechBoard';
  const c = document.createElement('canvas'); const S = 512 / w; c.width = 512; c.height = Math.round(h * S + 0.5 * S); const x = c.getContext('2d');
  const bw = w * S, bh = h * S, ink = o.color || '#17121c', lw = 18;
  x.lineJoin = 'round'; x.fillStyle = '#ffffff'; x.strokeStyle = ink; x.lineWidth = lw;
  const tx = side === 'left' ? bw * 0.18 : side === 'right' ? bw * 0.82 : bw * 0.5, tipX = side === 'left' ? 6 : side === 'right' ? bw - 6 : bw * 0.5, tipY = c.height - 6;
  const path = () => { x.beginPath(); x.roundRect(lw, lw, bw - 2 * lw, bh - 2 * lw, 60); x.moveTo(tx - 40, bh - lw - 2); x.lineTo(tipX, tipY); x.lineTo(tx + 40, bh - lw - 2); };
  path(); x.stroke(); x.beginPath(); x.roundRect(lw, lw, bw - 2 * lw, bh - 2 * lw, 60); x.fill(); x.beginPath(); x.moveTo(tx - 40, bh - lw - 6); x.lineTo(tipX, tipY - 14); x.lineTo(tx + 40, bh - lw - 6); x.closePath(); x.fill();
  const words = text.split(' '), lines = []; let cur = ''; x.font = `900 ${Math.round(bh * 0.34)}px Poppins, Arial Black, sans-serif`;
  for (const wd of words) { const t2 = cur ? cur + ' ' + wd : wd; if (x.measureText(t2).width > bw * 0.82 && cur) { lines.push(cur); cur = wd; } else cur = t2; } lines.push(cur);
  let fs = Math.round(bh * (lines.length > 1 ? 0.3 : 0.42)); x.font = `900 ${fs}px Poppins, Arial Black, sans-serif`; while (Math.max(...lines.map(l => x.measureText(l).width)) > bw * 0.84) { fs -= 4; x.font = `900 ${fs}px Poppins, Arial Black, sans-serif`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => { const y = bh / 2 + (i - (lines.length - 1) / 2) * fs * 1.1; x.lineWidth = 10; x.strokeStyle = ink; x.strokeText(l, bw / 2, y); x.fillStyle = i === lines.length - 1 ? (o.accent || '#e0261c') : ink; x.fillText(l, bw / 2, y); });
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const H2 = c.height / S, m = new T.Mesh(new T.PlaneGeometry(w, H2), new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: T.DoubleSide }));
  m.position.set(w / 2 - tipX / S, H2 / 2 - (c.height - tipY) / S, 0); m.userData.inkClass = 'hidden'; m.userData.noDepth = true; root.add(m);
  if (o.post) { const pm = new T.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.8 }), pst = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.0, 8), pm); pst.position.set(w / 2 - tipX / S, -1.0, -0.03); pst.castShadow = true; root.add(pst); }
  root.userData = { mesh: m, texture: tex }; return root;
}
// round dashboard fuel gauge (0.5 m dial x opts.scale), face +z; userData.setLevel(k) 0 = E (needle hard left), 1 = F
export function fuelGauge(T, o = {}) {
  const root = new T.Group(); root.name = 'fuelGauge'; const k = makeKit(T, root);
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#f6f2e8'; x.beginPath(); x.arc(256, 256, 250, 0, TAU); x.fill();
  const a0 = Math.PI * 1.2, a1 = Math.PI * 1.8; x.lineWidth = 34; x.strokeStyle = '#e0261c'; x.beginPath(); x.arc(256, 300, 190, a0, a0 + 0.12 * (a1 - a0)); x.stroke(); x.strokeStyle = '#2a2a30'; x.beginPath(); x.arc(256, 300, 190, a0 + 0.12 * (a1 - a0), a1); x.stroke();
  for (let i = 0; i <= 8; i++) { const a = a0 + i / 8 * (a1 - a0); x.strokeStyle = '#17121c'; x.lineWidth = i % 4 ? 6 : 12; x.beginPath(); x.moveTo(256 + Math.cos(a) * 150, 300 + Math.sin(a) * 150); x.lineTo(256 + Math.cos(a) * 120, 300 + Math.sin(a) * 120); x.stroke(); }
  x.fillStyle = '#e0261c'; x.font = '900 90px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('E', 256 + Math.cos(a0) * 95, 300 + Math.sin(a0) * 95 + 10); x.fillStyle = '#17121c'; x.fillText('F', 256 + Math.cos(a1) * 95, 300 + Math.sin(a1) * 95 + 10);
  x.fillRect(226, 380, 60, 70); x.fillRect(286, 400, 22, 10); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  k.cyl(0.29, 0.3, 0.08, new T.MeshStandardMaterial({ color: '#3c3e48', roughness: 0.5 }), 0, 0, -0.04, { rot: [Math.PI / 2, 0, 0], seg: 40 });
  k.mesh(new T.CircleGeometry(0.25, 48), new T.MeshStandardMaterial({ map: tex, roughness: 0.5 }), 0, 0, 0.002, { cast: false, ink: 'none' });
  k.mesh(new T.TorusGeometry(0.255, 0.025, 8, 48), new T.MeshStandardMaterial({ color: '#d4dae2', roughness: 0.25, metalness: 0.6 }), 0, 0, 0.01, { ink: 'none' });
  const nd = new T.Group(); nd.position.set(0, -0.043, 0.02); root.add(nd); const nk = makeKit(T, nd); nk.box(0.018, 0.2, 0.01, new T.MeshStandardMaterial({ color: '#e0261c', roughness: 0.4 }), 0, 0.1, 0, { r: 0.004 }); nk.cyl(0.03, 0.03, 0.02, new T.MeshStandardMaterial({ color: '#17121c' }), 0, 0, 0.005, { rot: [Math.PI / 2, 0, 0] });
  root.userData = { needle: nd, setLevel(kk) { nd.rotation.z = (0.3 - 0.6 * Math.max(0, Math.min(1, kk))) * Math.PI; } };
  root.userData.setLevel(o.level ?? 0.05); root.scale.setScalar(o.scale ?? 1); return root;
}
