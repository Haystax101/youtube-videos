// Set for dark story 019 "Radio Porsche" (007/009/011/013-018 sticky family): a big, bright suburban supermarket in the
// Los Angeles suburbs (Van Nuys), April 1991, a sunny afternoon. Everything generic: made-up brands, no real logos.
// STORE "SUNSET FRESH MARKET": interior x -12..12, z -27..0, floor y 0, drop ceiling y 4.2 with rows of 2x4 fluorescent
// troffers. Polished cream speckled VCT floor (soft checker) with teal / red accent bands along the front and power aisles.
// FRONT (z = 0) is a full glass storefront (aluminium mullions, y 0..3.0, solid band above) facing +z, with AUTOMATIC
// SLIDING DOORS at x -9..-7 (two leaves slide apart; sensor box over them). Inside the glass: nested carts (x -11.5..-9.6),
// a red hand-basket stack and two gumball machines (x -6.6..-5.4), a soda-case SALE stack (x 3.0, z -1.2), window posters.
// CHECKOUTS (front end, conveyors along z, customers walk +z): lane counters x = -3.6 (LANE 1, open), 0 (LANE 2, HERO, open)
// and 3.6 (LANE 3, closed: chain + sign, light off). Counter from z -8.2 (back) to -3.8 (front): conveyor belt z -8.1..-5.65
// (top y 0.86), scanner bed z -5.6..-4.6 (red laser window, y 0.9), the REGISTER at (lane x + 0.12, 0.9, -4.85) facing the
// cashier (+x) with the CUSTOMER POLE DISPLAY on its back (liveScreen facing -x at y ~1.18, below the customer's face), the bag well z -4.6..-3.8
// (lower, paper bags). Cashier side = +x (cashier stands at lane x + 0.9 facing -x), customer side = -x (lane x - 0.9).
// Candy rack on the customer face of the counter (z -7.4..-6.3), a check-writing ledge at the register, a lane-number light
// on a pole at the back corner (lane x + 0.32, z -8.1), a magazine / tabloid rack between lanes (lane x - 1.75, z -8.2..-6.8).
// MANAGER'S BOOTH: raised platform (y 0.45) x 6.2..9.4, z -5.2..-2.2, counter walls on its -x and +z faces (top y 1.5),
// phone, PA mic, cigarette / service cubbies behind, SERVICE DESK sign overhead, steps at the back.
// AISLES: four gondolas along z (x -9.2, -6.0, -2.8, 0.4; z -23..-11; 1.95 tall, 1.0 deep, five shelves a side, endcaps)
// packed with instanced products; aisles 1..4 at x -7.6, -4.4, -1.2 (HERO aisle, cereal / snacks), 2.55 with hanging
// double-sided aisle signs. Back wall (z -27): DAIRY multi-deck coolers + MEAT & DELI case under big department signs;
// left wall (x -12): FROZEN FOODS glass-door freezers; PRODUCE x 4.2..11.6, z -24..-10: fruit-pyramid tables, banana
// stand, watermelon bin, misted greens wall rack, hanging scale.
// OUTSIDE: sidewalk under a canopy (z 0..3.6), car park (y -0.14) with painted bays, late-80s cars, a cart corral, tall
// skinny LA fan palms and light poles, a street, and a painted LA backdrop (blue sky, San Gabriel hills, low town, palms).
// Builder adds one child Group to `set`; userData:
//   register = liveScreen (256 x 128, unlit) on the HERO lane's customer pole display (faces -x); the cashier-side display
//     shares its texture. Draw: drawRegister(ctx, W, H, { total, label, item }) (export), then register.tex.needsUpdate = true.
//   registers: [lane1, lane2, lane3] liveScreens (lane 2 === register).
//   doors(k): 0 shut .. 1 the sliding leaves fully open.   beltItems: Group of groceries on the hero belt (hide / move).
//   bagItems: Group of the half-filled bag in the hero bag well.   laneLights: [mat1, mat2, mat3] lane-number glow materials.
//   tick(t): belt scroll on open lanes, door-sensor blink, palm sway, a slow drift of the parked-car shine (deterministic).
//   anchors, cams (set-local, cams[name] = { p, l, fov }).
// Exports: buildMarket, drawRegister, drawLA, makeBasket, LIGHTS, GLOWS.
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
// Suggested ENV preset (bright interior, sunny LA afternoon outside the glass):
//   market: { sky: 1, top: '#2a78e0', mid: '#7ab8f0', horizon: '#eaf2f6', glow: '#fff2cc', fog: ['#e4eef6', 60, 420],
//             hemi: ['#f6f8ff', '#c8b8a0', 1.55], sun: ['#fff0d4', 2.3], fill: 0.55, exp: 0.95, sunDir: V(0.35, 0.55, 1),
//             env: 0.8, lamps: 1, sunEl: 42, bloom: 0.3 }
//   (the sun is the page's camera-relative cheat: walls / ceiling are large and cast no shadow, so it lights the interior.)
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addInk, inkMaterial } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 - 018) ----------------
const P = Math.PI;
let M = null;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...o });
const texM = (T, o = {}) => std('#ffffff', { ...T, normalScale: new THREE.Vector2(0.9, 0.9), ...o });
function add(m, x = 0, y = 0, z = 0, p) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d, mat, x, y, z, p, r = 0.02) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat), x, y, z, p);
const cyl = (r1, r2, h, mat, x, y, z, p, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat), x, y, z, p);
const sph = (r, mat, x, y, z, p, ws = 18, hs = 12) => add(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat), x, y, z, p);
const plane = (w, h, mat, x, y, z, p, ry = 0) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), x, y, z, p); m.rotation.y = ry; m.castShadow = false; return m; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const ink = (g, w = 0.01) => { addInk(THREE, g, w); return g; };
const glowMat = (c, k = 1) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 }); m.userData.glowK = k; GLOWS.push(m); return m; };
const liveGlow = (c, k = 0.4, o = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.3, ...o });   // animated by U.* (not in GLOWS)
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }
const noInk = (o) => { o.traverse(m => (m.userData.noInk = true)); return o; };
const noShadow = (o) => { o.traverse(m => { m.castShadow = false; }); return o; };
const noCheck = (o) => { o.traverse(m => { m.userData.noCheck = true; m.userData.noInk = true; m.castShadow = false; }); return o; };
function liveScreen(w, h, cw, chh, draw, lit = false) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mat = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.userData.noInk = true; mesh.userData.noCheck = true; mesh.receiveShadow = lit;
  return { canvas, ctx, tex, mesh, draw }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const fitText = (x, t, maxW, fs, wt = 800, fam = 'Poppins') => { x.font = `${wt} ${fs}px ${fam}`; while (x.measureText(t).width > maxW && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px ${fam}`; } return fs; };
const ctext = (x, t, cx, cy, maxW, fs, col, wt = 800) => { x.fillStyle = col; fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const otext = (x, t, cx, cy, maxW, fs, col, oc, ow, wt = 800) => { fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = oc; x.lineWidth = ow; x.strokeText(t, cx, cy); x.fillStyle = col; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function segGeo(a, b, r0, r1 = r0, n = 6) { const d = b.clone().sub(a), L = Math.max(1e-4, d.length()); const g = new THREE.CylinderGeometry(r1, r0, L, n, 1); g.translate(0, L / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()); g.applyMatrix4(new THREE.Matrix4().compose(a, q, V3(1, 1, 1))); return g; }
function boxG(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z); return g; }
function merged(geos, mat, p, x = 0, y = 0, z = 0) { const m = add(new THREE.Mesh(mergeGeometries(geos), mat), x, y, z, p); geos.forEach(g => g.dispose()); return m; }
const rod = (a, b, r, mat, p, n = 8) => add(new THREE.Mesh(segGeo(V3(...a), V3(...b), r, r, n), mat), 0, 0, 0, p);
const tube = (pts, r, mat, p, n = 6) => add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, r, n), mat), 0, 0, 0, p);
// extrude a side profile (points [z, y]) across x from x0 to x0 + depth
function extrudeX(pts, x0, depth, mat, p, bevel = 0) { const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
  const b = Math.min(bevel, depth / 2.2); const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 2, curveSegments: 4 });
  g.rotateY(-P / 2); g.translate(x0 + depth - b, 0, 0); return add(new THREE.Mesh(g, mat), 0, 0, 0, p); }
const halo = (p, x, y, z, col, s, op = 0.5) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.haloTex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); sp.userData.noDepth = sp.userData.noCheck = true; p.add(sp); return sp; };
const glassMat = (op = 0.12, col = '#bfe0ff') => new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, roughness: 0.04, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
const texPlane = (w, h, cw, ch, draw, x, y, z, p, ry = 0, o = {}) => noInk(plane(w, h, std('#ffffff', { map: canvasTex(cw, ch, draw), roughness: 0.55, ...o }), x, y, z, p, ry));

// ---------------- instancing (products, fruit, troffers): one InstancedMesh per key + a thin instanced ink hull ----------------
let INST = null;
function inst(key, geo, mat, x, y, z, ry = 0, s = 1, o = {}) { const e = INST[key] || (INST[key] = { geo, mat, list: [], cols: null, ink: o.ink ?? 1.4, shadow: !!o.shadow });
  const m = new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, ry, o.rz || 0)), typeof s === 'number' ? V3(s, s, s) : V3(...s)); e.list.push(m);
  if (o.col) { (e.cols || (e.cols = [])).push(new THREE.Color(o.col)); } }
function flushInst(p) { for (const k in INST) { const e = INST[k]; const n = e.list.length; if (!n) continue;
    const im = new THREE.InstancedMesh(e.geo, e.mat, n); e.list.forEach((m, i) => im.setMatrixAt(i, m)); if (e.cols) e.cols.forEach((c, i) => im.setColorAt(i, c));
    im.instanceMatrix.needsUpdate = true; im.castShadow = e.shadow; im.receiveShadow = true; im.userData.noInk = true; im.userData.noCheck = true; im.computeBoundingSphere(); p.add(im);
    if (e.ink) { const ik = new THREE.InstancedMesh(e.geo, inkMaterial(THREE, 0.002, e.ink), n); ik.instanceMatrix = im.instanceMatrix; ik.userData.noInk = ik.userData.ink = ik.userData.noCheck = true; ik.castShadow = ik.receiveShadow = false; ik.computeBoundingSphere(); p.add(ik); } }
  INST = {}; }

// ---------------- painted textures ----------------
function floorTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(12), n = 4, s = W / n; hx.fillStyle = '#404040'; hx.fillRect(0, 0, W, H);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const alt = (i + j) % 2; x.fillStyle = shade(alt ? '#f2e8d4' : '#d6cbb8', 0.97 + r() * 0.05); x.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); hx.fillStyle = '#c4c4c4'; hx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    for (let k = 0; k < 160; k++) { const v = r(); x.fillStyle = v < 0.45 ? 'rgba(120,104,84,.45)' : v < 0.8 ? 'rgba(170,150,120,.4)' : 'rgba(90,120,140,.3)'; const sz = 2 + r() * 4; x.fillRect(i * s + r() * s, j * s + r() * s, sz, sz * (0.5 + r())); } }
  x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 4; i++) x.fillRect(r() * W, r() * H, 60 + r() * 90, 3); }, { strength: 0.6 }); }
function ceilTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(77), s = W / 2; x.fillStyle = '#e2e0da'; x.fillRect(0, 0, W, H); hx.fillStyle = '#808080'; hx.fillRect(0, 0, W, H);
  for (let k = 0; k < 4000; k++) { x.fillStyle = r() < 0.5 ? 'rgba(160,150,140,.35)' : 'rgba(255,255,255,.4)'; x.fillRect(r() * W, r() * H, 2, 2); hx.fillStyle = r() < 0.5 ? '#606060' : '#a0a0a0'; hx.fillRect(r() * W, r() * H, 2, 2); }
  x.fillStyle = '#b8b4ac'; hx.fillStyle = '#ffffff'; for (let i = 0; i <= 2; i++) { x.fillRect(i * s - 4, 0, 8, H); x.fillRect(0, i * s - 4, W, 8); hx.fillRect(i * s - 4, 0, 8, H); hx.fillRect(0, i * s - 4, W, 8); } }, { strength: 0.8 }); }
function blockTex(base, seed = 5) { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H); hx.fillStyle = '#808080'; hx.fillRect(0, 0, W, H);
  const bh = 64, bw = 128; for (let j = 0; j < H / bh; j++) for (let i = -1; i < W / bw + 1; i++) { const ox = (j % 2) * bw / 2; x.fillStyle = shade(base, 0.97 + r() * 0.05); x.fillRect(i * bw + ox + 3, j * bh + 3, bw - 6, bh - 6); hx.fillStyle = '#a8a8a8'; hx.fillRect(i * bw + ox + 3, j * bh + 3, bw - 6, bh - 6); } }, { strength: 0.7 }); }
function asphaltTex(seed = 3) { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#5a5c66'; x.fillRect(0, 0, W, H);
  K.blotch(x, W, H, r, 90, ['rgb(40,42,52)', 'rgb(130,130,140)', 'rgb(90,84,90)'], 0.05, 0.12, 20, 90);
  for (let i = 0; i < 5000; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(30,30,40,.3)' : 'rgba(210,205,200,.28)'; const s = 1 + r() * 2; x.fillRect(r() * W, r() * H, s, s); hx.fillStyle = v < 0.5 ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.3)'; hx.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 1.1 }); }
function concreteTex(seed = 33, base = '#d8d2c8') { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 80, ['rgb(140,135,128)', 'rgb(255,255,255)'], 0.04, 0.1, 20, 90);
  x.strokeStyle = 'rgba(110,105,100,.6)'; hx.strokeStyle = '#202020'; x.lineWidth = hx.lineWidth = 3; for (let i = 0; i <= 2; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, i * H / 2); c.lineTo(W, i * H / 2); c.stroke(); c.beginPath(); c.moveTo(i * W / 2, 0); c.lineTo(i * W / 2, H); c.stroke(); } }, { strength: 1.0 }); }
function haloTex() { return canvasTex(128, 128, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.55)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); }); }
function frondTex() { return canvasTex(256, 512, (c, W, H) => { c.clearRect(0, 0, W, H); const r = rng(44);
  for (let i = 0; i < 46; i++) { const v = 20 + i * (H - 40) / 46, len = W * 0.5 * Math.sin(Math.min(1, (i + 2) / 46) * P) ** 0.7; for (const s of [-1, 1]) { const g = c.createLinearGradient(W / 2, v, W / 2 + s * len, v + 40);
    g.addColorStop(0, '#2e8a3a'); g.addColorStop(1, r() < 0.3 ? '#8ad04a' : '#4aaa3e'); c.strokeStyle = g; c.lineWidth = 7 + r() * 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2, v); c.quadraticCurveTo(W / 2 + s * len * 0.5, v + 8, W / 2 + s * len, v + 38 + r() * 10); c.stroke(); } }
  c.strokeStyle = '#c8b468'; c.lineWidth = 7; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); }); }
// belt rubber: dark ribs, scrolls along v
function beltTex() { const t = canvasTex(64, 256, (x, W, H) => { x.fillStyle = '#26262c'; x.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 16) { x.fillStyle = '#3a3a44'; x.fillRect(0, y, W, 5); x.fillStyle = '#18181c'; x.fillRect(0, y + 5, W, 2); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

// ---------------- the register display (256 x 128): a 1991 blue-green vacuum-fluorescent pole display ----------------
export function drawRegister(x, W, H, { total = '$0.00', label = 'TOTAL', item = '' } = {}) { const k = W / 256;
  x.fillStyle = '#05100e'; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(40,255,210,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // faint dot-matrix cell grid
  x.fillStyle = 'rgba(60,255,200,.05)'; for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) x.fillRect(8 * k + i * 12 * k, (j ? 66 : 12) * k, 10 * k, (j ? 50 : 34) * k);
  const vfd = (t, X, Y, fs, al, col = '#5affd8') => { x.font = `700 ${fs}px "DejaVu Sans Mono", monospace`; x.textAlign = al; x.textBaseline = 'middle'; x.shadowColor = col; x.shadowBlur = 10 * k; x.fillStyle = col; x.fillText(t, X, Y); x.shadowBlur = 0; x.fillStyle = '#e8fff8'; x.globalAlpha = 0.35; x.fillText(t, X, Y); x.globalAlpha = 1; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
  vfd(item ? item.toUpperCase().slice(0, 16) : label, 10 * k, 30 * k, 26 * k, 'left'); if (item) vfd(label, W - 10 * k, 30 * k, 22 * k, 'right', '#3ad8b8');
  let fs = 56 * k; x.font = `700 ${fs}px "DejaVu Sans Mono", monospace`; while (x.measureText(total).width > W - 20 * k) { fs *= 0.92; x.font = `700 ${fs}px "DejaVu Sans Mono", monospace`; }
  vfd(total, W - 10 * k, 92 * k, fs, 'right', '#6affe0'); }

// ---------------- the painted LA backdrop (opaque: sky, San Gabriel hills, low town, tall fan palms) ----------------
export function drawLA(x, W, H, seed = 5) { const r = rng(seed); const hz = H * 0.86;   // ground line
  const sk = x.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, '#2a74dc'); sk.addColorStop(0.55, '#6ab0ee'); sk.addColorStop(0.85, '#bfe0f6'); sk.addColorStop(1, '#f2eee0'); x.fillStyle = sk; x.fillRect(0, 0, W, H);
  // soft cumulus
  for (let i = 0; i < 26; i++) { const cx = r() * W, cy = H * (0.12 + r() * 0.3), s = 40 + r() * 90; for (let j = 0; j < 7; j++) { x.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.35})`; x.beginPath(); x.ellipse(cx + (j - 3) * s * 0.45, cy - Math.sin(j / 6 * P) * s * 0.35, s * 0.55, s * 0.4, 0, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(180,200,230,.35)'; x.fillRect(cx - s * 1.6, cy + s * 0.12, s * 3.2, s * 0.12); }
  // far range (blue-violet), mid hills (sage / gold with chaparral dots), near hills
  const ridge = (base, amp, col, n, dots) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); let y = base; const pts = []; for (let i = 0; i <= n; i++) { y = base - amp * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.37 + r() * 0.8))) - r() * amp * 0.25; pts.push([i * W / n, y]); x.lineTo(i * W / n, y); } x.lineTo(W, H); x.fill();
    if (dots) for (let i = 0; i < n * 30; i++) { const u = r(), px = u * W, k = Math.floor(u * n), py = pts[k][1] + (pts[Math.min(n, k + 1)][1] - pts[k][1]) * (u * n - k) + r() * (base - pts[k][1] + 40); x.fillStyle = dots[Math.floor(r() * dots.length)]; x.beginPath(); x.ellipse(px, py, 3 + r() * 5, 2 + r() * 3, 0, 0, 7); x.fill(); }
    return pts; };
  ridge(hz - 190, 230, '#8a8cc8', 70, null); x.fillStyle = 'rgba(230,236,250,.35)'; x.fillRect(0, hz - 420, W, 420);
  ridge(hz - 110, 150, '#b8a878', 90, ['#7a8a4a', '#6a7a3e', '#9a9a5a', '#5a6a3a']);
  ridge(hz - 50, 80, '#a8a060', 120, ['#5a7a3a', '#4a6a2e', '#7a8a4a']);
  // low town: stucco boxes with flat roofs, a few signs
  for (let i = 0; i < 260; i++) { const w = 18 + r() * 60, h = 10 + r() * 34, bx = r() * W, by = hz - h; x.fillStyle = ['#f2e6d4', '#e8d8c0', '#f8f0e4', '#d8c8b0', '#f4dcc8', '#c8d8d8'][Math.floor(r() * 6)]; x.fillRect(bx, by, w, h + 4);
    x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(bx, by, w, 3); x.fillStyle = 'rgba(60,80,110,.45)'; for (let k = 0; k < w / 14; k++) x.fillRect(bx + 4 + k * 14, by + h * 0.4, 7, 6); }
  for (let i = 0; i < 70; i++) { const bx = r() * W, by = hz - 10 - r() * 20; x.fillStyle = ['#3a8a3a', '#2a7a3a', '#4a9a4a'][i % 3]; x.beginPath(); x.ellipse(bx, by, 14 + r() * 16, 10 + r() * 8, 0, 0, 7); x.fill(); }
  // billboards on poles
  for (let i = 0; i < 6; i++) { const bx = r() * W, by = hz - 90 - r() * 30; x.fillStyle = '#5a5a60'; x.fillRect(bx + 22, by + 30, 5, 70); x.fillRect(bx + 72, by + 30, 5, 70); x.fillStyle = ['#ffd23a', '#e8302a', '#2a6ad8', '#ff7ab8', '#2aa84a', '#ff8a2a'][i];
    x.fillRect(bx, by, 100, 36); x.fillStyle = '#ffffff'; x.fillRect(bx + 8, by + 8, 50, 8); x.fillRect(bx + 8, by + 21, 34, 6); }
  // tall skinny fan palms (LA): thin trunks, small shaggy crowns
  for (let i = 0; i < 90; i++) { const bx = r() * W, h = 90 + r() * 170, by = hz + 4; x.strokeStyle = '#6a5a4a'; x.lineWidth = 3 + r() * 2; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + (r() - 0.5) * 20, by - h * 0.5, bx + (r() - 0.5) * 14, by - h); x.stroke();
    const tx = bx + (r() - 0.5) * 14, ty = by - h; x.fillStyle = '#7a6a4a'; x.beginPath(); x.ellipse(tx, ty + 9, 6, 10, 0, 0, 7); x.fill();
    for (let k = 0; k < 11; k++) { const a = -P * 0.95 + k / 10 * P * 0.9 + (r() - 0.5) * 0.2, L = 14 + r() * 8; x.strokeStyle = k % 2 ? '#2e7a3a' : '#3e8a3e'; x.lineWidth = 4; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - 3, tx + Math.cos(a) * L, ty + Math.sin(a) * L + 6); x.stroke(); } }
  // power line along the street
  x.strokeStyle = 'rgba(40,40,50,.55)'; x.lineWidth = 2; for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i <= 40; i++) { const px = i * W / 40, py = hz - 120 - k * 8 + Math.sin(i * P) ** 2 * 0 + (i % 1) + 10 * Math.sin((i % 1) * P); if (i) x.lineTo(px, py + 14 * Math.sin(((i * W / 40) % (W / 40)) / (W / 40) * P)); else x.moveTo(px, py); } x.stroke(); }
  x.fillStyle = '#c8c0b0'; x.fillRect(0, hz, W, H - hz); }

// ---------------- products (generic made-up brands; textures cached) ----------------
const CEREAL = [['#e8302a', '#ffd23a', "CRUNCH O'S"], ['#2a6ad8', '#ffffff', 'BRAN FLAKES'], ['#ffd23a', '#e8302a', 'SUGAR STARS'], ['#7a3a1e', '#ffd23a', 'CHOCO PUFFS'], ['#2aa84a', '#ffffff', 'OAT RINGS'], ['#ff7ab8', '#ffffff', 'BERRY BITS'], ['#ff8a2a', '#1a3a8a', 'HONEY NUTS'], ['#8a4ad8', '#ffd23a', 'RAINBOW RINGS']];
const BOXES = [['#e8302a', '#ffffff', 'COOKIES'], ['#ffd23a', '#2a4ab8', 'CRACKERS'], ['#2a8a4a', '#ffffff', 'PASTA'], ['#ff7aa8', '#ffffff', 'CAKE MIX'], ['#2a4ab8', '#ffd23a', 'RICE'], ['#ff8a2a', '#ffffff', 'MAC & CHEESE'], ['#6a3a1e', '#ffd23a', 'COFFEE']];
const BAGS = [['#e8302a', '#ffd23a', 'CRUNCH'], ['#2a6ad8', '#ffffff', 'ZESTY'], ['#ffd23a', '#e8302a', 'POP!'], ['#3cb84a', '#ffffff', 'SOUR'], ['#ff8a2a', '#1a1a22', 'NACHO'], ['#8a4ad8', '#ffd23a', 'CHEEZ'], ['#1a1a22', '#ff4a3a', 'HOT!'], ['#2ab0e0', '#ffffff', 'SALTY']];
const CANS = [['#e8302a', '#ffffff', 'SOUP'], ['#2a8a4a', '#ffd23a', 'PEAS'], ['#ffd23a', '#2a6a2a', 'CORN'], ['#ff8a2a', '#ffffff', 'BEANS'], ['#c81a2a', '#ffd23a', 'TOMATO'], ['#2a6ad8', '#ffffff', 'TUNA'], ['#f4f0e8', '#e8302a', 'CHILI'], ['#1a1a22', '#ff4a3a', 'COLA']];
const BOTTLES = [['#5a2a1a', '#e8302a', 'COLA'], ['#9ae86a', '#1a8a3a', 'LEMON LIME'], ['#ff9a2a', '#ffffff', 'ORANGE'], ['#7a3a1a', '#ffd23a', 'ROOT BEER'], ['#8a3ac8', '#ffffff', 'GRAPE'], ['#d8f0ff', '#2a6ad8', 'CLUB SODA']];
const JUGS = [['#ff8a2a', '#ffffff', 'SUDZ'], ['#2a6ad8', '#ffffff', 'BRITE'], ['#ffd23a', '#2a6ad8', 'LEMON'], ['#2aa84a', '#ffffff', 'FRESH'], ['#e83a8a', '#ffffff', 'SOFT'], ['#3ac8d8', '#ffffff', 'BLEACH']];
const JARS = [['#c8823a', '#e8302a', 'PEANUT'], ['#8a1a3a', '#ffffff', 'JAM'], ['#7a9a2a', '#ffffff', 'PICKLES'], ['#d8402a', '#ffd23a', 'SALSA'], ['#f4e0a8', '#2a6ad8', 'MAYO']];
let CACHE = {};
const cached = (k, f) => CACHE[k] || (CACHE[k] = f());
function cerealMats(i) { return cached('cer' + i, () => { const [c, t, w] = CEREAL[i];
  const front = canvasTex(128, 192, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = shade(c, 0.8); x.fillRect(0, H - 22, W, 22);
    x.fillStyle = t; x.beginPath(); x.moveTo(0, 10); x.lineTo(W, 4); x.lineTo(W, 56); x.lineTo(0, 62); x.fill(); ctext(x, w, W / 2, 33, W * 0.9, 30, c);
    x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(W * 0.5, H * 0.66, 46, 30, 0, 0, P); x.fill(); x.fillStyle = '#e8f4ff'; x.beginPath(); x.ellipse(W * 0.5, H * 0.66, 46, 9, 0, 0, 7); x.fill();
    const r = rng(i * 7 + 3); for (let k = 0; k < 16; k++) { x.fillStyle = ['#ffb23a', '#ff4a3a', '#ffd23a', '#c8823a', '#7ad84a'][Math.floor(r() * 5)]; x.beginPath(); x.arc(W * 0.5 + (r() - 0.5) * 80, H * 0.62 + (r() - 0.6) * 22, 6 + r() * 3, 0, 7); x.fill(); }
    x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(W * 0.8, H * 0.42, 15, 0, 7); x.fill(); ctext(x, 'NEW', W * 0.8, H * 0.42, 24, 12, '#e8302a'); });
  const side = std(shade(c, 0.85), { roughness: 0.6 }), top = std(shade(c, 0.95), { roughness: 0.6 }), f = std('#ffffff', { map: front, roughness: 0.5 });
  return [side, side, top, top, f, side]; }); }
function boxMats(i) { return cached('box' + i, () => { const [c, t, w] = BOXES[i];
  const front = canvasTex(128, 160, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = t; x.beginPath(); x.moveTo(0, H * 0.6); x.lineTo(W, H * 0.42); x.lineTo(W, H * 0.58); x.lineTo(0, H * 0.78); x.fill(); ctext(x, w, W / 2, H * 0.24, W * 0.9, 30, t);
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W * 0.72, H * 0.82, 16, 0, 7); x.fill(); x.fillStyle = '#c8823a'; x.beginPath(); x.arc(W * 0.72, H * 0.82, 11, 0, 7); x.fill(); });
  const side = std(shade(c, 0.85), { roughness: 0.6 }), f = std('#ffffff', { map: front, roughness: 0.5 }); return [side, side, side, side, f, side]; }); }
function bagMat(i) { return cached('bag' + i, () => { const [c, t, w] = BAGS[i];
  const tx = canvasTex(128, 192, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = shade(c, 0.78); x.fillRect(0, 0, W, 18); x.fillRect(0, H - 14, W, 14); x.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < W; k += 8) { x.fillRect(k, 2, 3, 12); x.fillRect(k, H - 12, 3, 9); }
    x.fillStyle = t; x.beginPath(); x.ellipse(W / 2, 74, 56, 32, -0.12, 0, 7); x.fill(); ctext(x, w, W / 2, 74, 100, 34, c);
    for (const [u, v, a] of [[0.3, 0.72, 0.3], [0.55, 0.76, -0.4], [0.72, 0.68, 0.8]]) { x.fillStyle = '#f2b13a'; x.beginPath(); x.ellipse(W * u, H * v, 22, 15, a, 0, 7); x.fill(); x.strokeStyle = '#b87a1a'; x.lineWidth = 2; x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(16, 20, 10, H - 36); });
  return std('#ffffff', { map: tx, roughness: 0.32, metalness: 0.15 }); }); }
function canMats(i) { return cached('can' + i, () => { const [c, t, w] = CANS[i];
  const tx = canvasTex(256, 128, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = '#c8ccd4'; x.fillRect(0, 0, W, 10); x.fillRect(0, H - 10, W, 10); x.fillStyle = t; x.fillRect(0, H * 0.66, W, 12);
    for (const u of [0.25, 0.75]) { ctext(x, w, W * u, H * 0.42, W * 0.42, 40, t); } x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(W * 0.1, 10, 8, H - 20); });
  const lid = std('#d8dce4', { metalness: 0.7, roughness: 0.3 }); return [std('#ffffff', { map: tx, roughness: 0.35, metalness: 0.25 }), lid, lid]; }); }
function bottleMat(i) { return cached('bot' + i, () => { const [c, t, w] = BOTTLES[i];
  const tx = canvasTex(256, 256, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(0, 0, W, H * 0.12);
    x.fillStyle = t; x.fillRect(0, H * 0.3, W, H * 0.3); x.fillStyle = '#ffffff'; x.fillRect(0, H * 0.3, W, 6); x.fillRect(0, H * 0.6 - 6, W, 6); ctext(x, w, W * 0.25, H * 0.45, W * 0.45, 34, '#ffffff'); ctext(x, w, W * 0.75, H * 0.45, W * 0.45, 34, '#ffffff');
    x.fillStyle = '#e8302a'; x.fillRect(0, H * 0.93, W, H * 0.07); });
  return std('#ffffff', { map: tx, roughness: 0.15, metalness: 0.05 }); }); }
function jugMat(i) { return cached('jug' + i, () => { const [c, t, w] = JUGS[i];
  const tx = canvasTex(128, 192, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; rr(x, 12, H * 0.3, W - 24, H * 0.4, 14); x.fill(); x.fillStyle = c; rr(x, 18, H * 0.33, W - 36, H * 0.34, 10); x.fill(); ctext(x, w, W / 2, H * 0.47, W * 0.7, 32, t);
    x.fillStyle = t; x.beginPath(); x.arc(W * 0.5, H * 0.78, 12, 0, 7); x.fill(); });
  return std('#ffffff', { map: tx, roughness: 0.4 }); }); }
function jarMats(i) { return cached('jar' + i, () => { const [c, t, w] = JARS[i];
  const tx = canvasTex(256, 128, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = '#fff8e8'; x.fillRect(0, H * 0.28, W, H * 0.46); for (const u of [0.25, 0.75]) ctext(x, w, W * u, H * 0.5, W * 0.42, 34, t); });
  const lid = std(['#e8302a', '#ffd23a', '#2aa84a', '#e8302a', '#2a6ad8'][i], { roughness: 0.4, metalness: 0.3 }); return [std('#ffffff', { map: tx, roughness: 0.25 }), lid, lid]; }); }
let GEO = null;
function geos() { if (GEO) return GEO;
  const bottle = new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.054, 0.015], [0.054, 0.2], [0.046, 0.24], [0.02, 0.29], [0.017, 0.315], [0.02, 0.318], [0.02, 0.335], [0, 0.337]].map(([a, b]) => new THREE.Vector2(a, b)), 12);
  const jugB = new RoundedBoxGeometry(0.15, 0.24, 0.1, 2, 0.03); jugB.translate(0, 0.12, 0); const cap = new THREE.CylinderGeometry(0.025, 0.025, 0.04, 10); cap.translate(-0.035, 0.255, 0);
  const hnd = new THREE.TorusGeometry(0.04, 0.013, 6, 12, P); hnd.translate(0.03, 0.235, 0); const jug = mergeGeometries([jugB.toNonIndexed(), cap.toNonIndexed(), hnd.toNonIndexed()]);
  const fruit = new THREE.IcosahedronGeometry(1, 1);
  const banana = (() => { const gs = []; for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.22; const pts = []; for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push(V3(Math.sin(a) * u * 0.06, 0.02 + Math.sin(u * P) * 0.03 + u * 0.01, -0.09 + u * 0.18 + Math.cos(a) * 0.0)); }
      const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.017, 6); tg.translate(Math.sin(a) * 0.035, 0, 0); gs.push(tg); } const st = new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6); st.rotateX(P / 2); st.translate(0, 0.025, -0.11); gs.push(st.toNonIndexed());
    return mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g)); })();
  return (GEO = { cereal: new RoundedBoxGeometry(0.2, 0.3, 0.07, 1, 0.006), box: new RoundedBoxGeometry(0.15, 0.2, 0.06, 1, 0.005), bag: new RoundedBoxGeometry(0.16, 0.24, 0.07, 2, 0.03),
    can: new THREE.CylinderGeometry(0.038, 0.038, 0.115, 14), jar: new THREE.CylinderGeometry(0.045, 0.045, 0.13, 14), bottle, jug, fruit, banana,
    troffer: new RoundedBoxGeometry(1.2, 0.04, 0.6, 1, 0.01), trofL: new THREE.PlaneGeometry(0.5, 1.1).rotateX(P / 2), candy: new THREE.BoxGeometry(0.03, 0.14, 0.075), carrot: new THREE.ConeGeometry(0.02, 0.2, 6) }); }
// shelf price strip: one shared repeating texture; u scaled by length (1 repeat per metre)
function stripMat() { return cached('strip', () => { const tx = canvasTex(512, 24, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8302a'; x.fillRect(0, 0, W, 4);
  for (let i = 0; i < 4; i++) { x.fillStyle = '#ffd23a'; x.fillRect(i * 128 + 14, 6, 52, H - 8); x.fillStyle = '#1a1a22'; x.font = '800 15px Poppins'; x.fillText(['89¢', '1.29', '2.19', '69¢'][i], i * 128 + 18, H - 6); x.fillStyle = '#9a9aa4'; x.fillRect(i * 128 + 74, 10, 40, 4); x.fillRect(i * 128 + 74, 16, 28, 3); } });
  tx.wrapS = THREE.RepeatWrapping; return std('#ffffff', { map: tx, roughness: 0.5 }); }); }
function stripGeo(L, h = 0.045) { const g = new THREE.PlaneGeometry(L, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L); return g; }

// place a row of products along z (from z0 to z1) on a shelf at (x, y), front facing side s (+1 = +x, -1 = -x)
function fillShelf(x, y, z0, z1, s, kind, r) { const G = geos(); let u = z0 + 0.04; const ry = s * P / 2, j = () => (r() - 0.5) * 0.06;
  while (u < z1 - 0.06) { const fac = 2 + Math.floor(r() * 4);
    if (kind === 'cereal') { const v = Math.floor(r() * CEREAL.length); for (let q = 0; q < fac && u < z1 - 0.21; q++) { inst('cer' + v, G.cereal, cerealMats(v), x - s * 0.08, y + 0.15, u + 0.1, ry + j()); u += 0.205; } }
    else if (kind === 'box') { const v = Math.floor(r() * BOXES.length); for (let q = 0; q < fac && u < z1 - 0.16; q++) { const n = 1 + (r() < 0.6 ? 1 : 0); for (let k = 0; k < n; k++) inst('box' + v, G.box, boxMats(v), x - s * 0.06, y + 0.1 + k * 0.2, u + 0.075, ry + j()); u += 0.155; } }
    else if (kind === 'bag') { const v = Math.floor(r() * BAGS.length); for (let q = 0; q < fac && u < z1 - 0.17; q++) { inst('bag' + v, G.bag, bagMat(v), x - s * 0.06, y + 0.12, u + 0.08, ry + j(), 1, { rx: 0, rz: -s * 0.1 }); u += 0.165; } }
    else if (kind === 'can') { const v = Math.floor(r() * CANS.length); for (let q = 0; q < fac + 2 && u < z1 - 0.08; q++) { for (let k = 0; k < 2; k++) for (let d = 0; d < 2; d++) inst('can' + v, G.can, canMats(v), x - s * (0.05 + d * 0.085), y + 0.058 + k * 0.116, u + 0.04, r() * 6); u += 0.08; } }
    else if (kind === 'jar') { const v = Math.floor(r() * JARS.length); for (let q = 0; q < fac + 1 && u < z1 - 0.1; q++) { for (let d = 0; d < 2; d++) inst('jar' + v, G.jar, jarMats(v), x - s * (0.06 + d * 0.1), y + 0.065, u + 0.048, r() * 6); u += 0.096; } }
    else if (kind === 'bottle') { const v = Math.floor(r() * BOTTLES.length); for (let q = 0; q < fac && u < z1 - 0.12; q++) { for (let d = 0; d < 2; d++) inst('bot' + v, G.bottle, bottleMat(v), x - s * (0.065 + d * 0.115), y, u + 0.056, r() * 6); u += 0.112; } }
    else if (kind === 'jug') { const v = Math.floor(r() * JUGS.length); for (let q = 0; q < fac && u < z1 - 0.17; q++) { inst('jug' + v, G.jug, jugMat(v), x - s * 0.07, y, u + 0.08, ry + j()); u += 0.165; } }
    u += 0.01; } }

// ---------------- reusable props ----------------
// gondola along z: kick plate, pegboard spine, uprights, five shelves per face with products, price strips, endcaps
function gondola(p, x, z0, z1, seed, kinds) { const g = grp(p), r = rng(seed), L = z1 - z0, zc = (z0 + z1) / 2, H = 1.95;
  const metal = std('#f2f0ea', { roughness: 0.45, metalness: 0.15 }), kick = std(['#e2463a', '#1a9a8a', '#2a6ad8', '#ff8a2a'][seed % 4], { roughness: 0.5 });
  box(1.0, 0.12, L, kick, x, 0.06, zc, g, 0.015); box(0.06, H, L, texM(cached('peg', () => K.paint(THREE, 256, 256, (c, hx, W) => { c.fillStyle = '#e8e2d4'; c.fillRect(0, 0, W, W); hx.fillStyle = '#ffffff'; hx.fillRect(0, 0, W, W); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = '#a8a090'; c.beginPath(); c.arc(16 + i * 32, 16 + j * 32, 4, 0, 7); c.fill(); hx.fillStyle = '#000000'; hx.beginPath(); hx.arc(16 + i * 32, 16 + j * 32, 4, 0, 7); hx.fill(); } }, { strength: 1.2 })), { roughness: 0.6 }), x, H / 2, zc, g, 0.005);
  const nU = Math.round(L / 1.2); for (let i = 0; i <= nU; i++) box(0.08, H + 0.02, 0.05, metal, x, (H + 0.02) / 2, z0 + 0.03 + i * (L - 0.06) / nU, g, 0.006);
  box(0.16, 0.07, L + 0.02, kick, x, H + 0.03, zc, g, 0.01);
  const SH = [0.12, 0.5, 0.88, 1.24, 1.6];
  for (const s of [-1, 1]) SH.forEach((y, si) => { box(0.44, 0.026, L - 0.04, metal, x + s * 0.27, y, zc, g, 0.004); const st = noInk(add(new THREE.Mesh(stripGeo(L - 0.06), stripMat()), x + s * 0.493, y - 0.006, zc, g)); st.rotation.y = s * P / 2; st.castShadow = false;
    fillShelf(x + s * 0.49, y + 0.013, z0 + 0.03, z1 - 0.03, s, kinds[s > 0 ? 1 : 0][si % kinds[s > 0 ? 1 : 0].length], r); });
  // endcaps (front at z1 facing +z, back at z0 facing -z): 4 shelves of one product + a SALE header
  for (const [ze, d] of [[z1, 1], [z0, -1]]) { const E = grp(g, x, 0, ze + d * 0.28, d > 0 ? 0 : P); box(1.0, 0.12, 0.56, kick, 0, 0.06, 0, E, 0.015); box(1.0, H, 0.05, metal, 0, H / 2, -0.25, E, 0.005); for (const sx of [-0.48, 0.48]) box(0.04, H, 0.56, metal, sx, H / 2, 0, E, 0.006);
    const kd = ['can', 'cereal', 'bottle', 'bag', 'box', 'jug'][(seed * 2 + (d > 0 ? 0 : 1)) % 6];
    for (const y of SH.slice(0, 4)) box(0.92, 0.026, 0.5, metal, 0, y, 0, E, 0.004);
    const ex = x, ez = ze + d * 0.28;   // endcap products go straight into g-local coords
    SH.slice(0, 4).forEach((y) => { const G = geos(), rot = d > 0 ? 0 : P; let u = -0.44; const v = Math.floor(r() * 6);
      while (u < 0.4) { const wx = ex + (d > 0 ? u : -u), fz = ez + d * 0.12;
        if (kd === 'can') { for (let k = 0; k < 2; k++) inst('can' + v % CANS.length, G.can, canMats(v % CANS.length), wx + d * 0.04, y + 0.071 + k * 0.116, fz, r() * 6); u += 0.08; }
        else if (kd === 'cereal') { inst('cer' + v % CEREAL.length, G.cereal, cerealMats(v % CEREAL.length), wx + d * 0.1, y + 0.163, fz, rot); u += 0.205; }
        else if (kd === 'bottle') { inst('bot' + v % BOTTLES.length, G.bottle, bottleMat(v % BOTTLES.length), wx + d * 0.056, y + 0.013, fz, r() * 6); u += 0.112; }
        else if (kd === 'bag') { inst('bag' + v % BAGS.length, G.bag, bagMat(v % BAGS.length), wx + d * 0.08, y + 0.133, fz, rot); u += 0.165; }
        else if (kd === 'box') { for (let k = 0; k < 2; k++) inst('box' + v % BOXES.length, G.box, boxMats(v % BOXES.length), wx + d * 0.075, y + 0.113 + k * 0.2, fz, rot); u += 0.155; }
        else { inst('jug' + v % JUGS.length, G.jug, jugMat(v % JUGS.length), wx + d * 0.08, y + 0.013, fz, rot); u += 0.165; } } });
    // SALE header card on top
    const hdr = noInk(plane(0.96, 0.42, std('#ffffff', { map: cached('hdr' + kd, () => canvasTex(480, 210, (c, W, H2) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H2); c.fillStyle = '#e8302a'; c.fillRect(0, 0, W, 64); ctext(c, 'SPECIAL', W / 2, 34, W * 0.8, 46, '#ffffff'); ctext(c, { can: '4 FOR $1', cereal: '$1.79', bottle: '99¢ 2 LITER', bag: '2 FOR $3', box: '3 FOR $2', jug: '$2.49' }[kd], W / 2, 140, W * 0.86, 100, '#e8302a'); })), roughness: 0.5 }), 0, H + 0.3, -0.22, E)); box(0.98, 0.44, 0.02, std('#e8302a'), 0, H + 0.3, -0.235, E, 0.006); }
  return g; }
// hanging aisle sign, double sided (faces +z and -z)
function aisleSign(p, x, y, z, num, lines, col = '#1a5ac8') { const S = grp(p, x, y, z); const t = canvasTex(640, 300, (c, W, H) => { c.fillStyle = col; rr(c, 0, 0, W, H, 26); c.fill(); c.fillStyle = '#ffd23a'; c.fillRect(0, H - 26, W, 26);
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(110, 128, 88, 0, 7); c.fill(); ctext(c, String(num), 110, 134, 140, 130, col); lines.forEach((l, i) => ctext(c, l, 410, 56 + i * 74, 380, 54, '#ffffff')); });
  const m = std('#ffffff', { map: t, roughness: 0.5 }); box(1.62, 0.78, 0.04, std(col), 0, 0, 0, S, 0.02); for (const s of [-1, 1]) noInk(plane(1.6, 0.75, m, 0, 0, s * 0.022, S, s > 0 ? 0 : P));
  for (const s of [-1, 1]) cyl(0.006, 0.006, 4.2 - y - 0.39, M.chrome, s * 0.6, 0.39 + (4.2 - y - 0.39) / 2, 0, S, 6); return S; }
// shopping cart (chrome wire basket, red handle)
function cart(p, x, z, ry, s = 1) { const g = grp(p, x, 0, z, ry), ch = M.chrome, geos2 = []; g.scale.setScalar(s);
  for (let i = 0; i <= 6; i++) { geos2.push(boxG(0.012, 0.42, 0.012, -0.28, 0.72, -0.4 + i * 0.13)); geos2.push(boxG(0.012, 0.42, 0.012, 0.28, 0.72, -0.4 + i * 0.13)); }
  for (let i = 0; i <= 5; i++) geos2.push(boxG(0.012, 0.42, 0.012, -0.28 + i * 0.112, 0.72, 0.4)); for (const yy of [0.52, 0.72, 0.93]) { geos2.push(boxG(0.58, 0.015, 0.015, 0, yy, 0.4)); geos2.push(boxG(0.015, 0.015, 0.82, -0.28, yy, 0)); geos2.push(boxG(0.015, 0.015, 0.82, 0.28, yy, 0)); geos2.push(boxG(0.58, 0.015, 0.015, 0, yy, -0.4)); }
  geos2.push(boxG(0.56, 0.012, 0.8, 0, 0.52, 0)); geos2.push(boxG(0.5, 0.01, 0.7, 0, 0.18, 0)); merged(geos2, ch, g); box(0.62, 0.045, 0.045, std('#e8302a', { roughness: 0.5 }), 0, 1.02, -0.48, g, 0.018); for (const s2 of [-1, 1]) rod([s2 * 0.28, 0.93, -0.4], [s2 * 0.3, 1.02, -0.48], 0.012, ch, g, 6);
  box(0.4, 0.02, 0.2, std('#e8302a', { roughness: 0.5 }), 0, 0.95, -0.32, g, 0.008);
  for (const [sx, sz] of [[-0.24, -0.35], [0.24, -0.35], [-0.24, 0.35], [0.24, 0.35]]) { rod([sx, 0.5, sz], [sx, 0.1, sz], 0.012, ch, g, 6); const w = cyl(0.06, 0.06, 0.04, M.black, sx, 0.06, sz, g, 12); w.rotation.z = P / 2; }
  return g; }
// red plastic hand basket with groceries (export so the page can put one in a hand)
export function makeBasket(THREE_, full = true, doInk = true) { if (THREE_) THREE = THREE_; const own = !M; if (own) M = { chrome: std('#d8dce4', { metalness: 0.85, roughness: 0.2 }) };
  const g = new THREE.Group(); g.userData.name = 'basket'; const red = std('#e8302a', { roughness: 0.45 }), G = geos();
  const sides = []; for (const [w, d, x, z] of [[0.46, 0.02, 0, 0.15], [0.46, 0.02, 0, -0.15], [0.02, 0.3, 0.23, 0], [0.02, 0.3, -0.23, 0]]) sides.push(boxG(w, 0.2, d, x, 0.1, z)); sides.push(boxG(0.44, 0.015, 0.28, 0, 0.008, 0)); merged(sides, red, g);
  for (const s of [-1, 1]) { const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 6, 16, P), M.chrome), 0, 0.2, s * 0.04, g); h.rotation.y = 0; h.rotation.x = s * 0.25; }
  if (full) { const a = add(new THREE.Mesh(G.cereal, cerealMats(0)), -0.1, 0.18, 0, g); a.rotation.set(0.25, 0.3, 0.1); const b = add(new THREE.Mesh(G.can, canMats(0)), 0.08, 0.1, 0.05, g); const c = add(new THREE.Mesh(G.bottle, bottleMat(0)), 0.15, 0.02, -0.04, g); c.rotation.z = -0.35; const d = add(new THREE.Mesh(G.banana, std('#ffd23a', { roughness: 0.6 })), 0.02, 0.16, -0.06, g); d.rotation.y = 0.8; }
  if (doInk) ink(g, 0.006); if (own) M = null; return g; }
// brown paper grocery bag (open top, folded rim, printed logo) with groceries sticking out
function paperBagMat() { return cached('pbag', () => std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#c8955a'; x.fillRect(0, 0, W, H); const r = rng(8); for (let i = 0; i < 1600; i++) { x.fillStyle = r() < 0.5 ? 'rgba(120,80,40,.15)' : 'rgba(255,230,190,.18)'; x.fillRect(r() * W, r() * H, 3, 1); }
  x.fillStyle = 'rgba(90,60,30,.25)'; x.fillRect(0, 22, W, 3); x.fillStyle = '#2a7a3a'; x.beginPath(); x.arc(W / 2, H * 0.5, 44, P, 0); x.fill(); x.fillStyle = '#ff8a2a'; x.beginPath(); x.arc(W / 2, H * 0.5, 26, P, 0); x.fill(); ctext(x, 'SUNSET FRESH', W / 2, H * 0.62, W * 0.8, 24, '#2a7a3a'); ctext(x, 'MARKET', W / 2, H * 0.72, W * 0.5, 18, '#2a7a3a'); }), roughness: 0.92 })); }
function paperBag(p, x, y, z, ry, seed = 1, full = true, h = 0.42) { const g = grp(p, x, y, z, ry), m = paperBagMat(), G = geos(), r = rng(seed), W = 0.3, D = 0.18;
  for (const [w, d, px, pz, rot] of [[W, 0.006, 0, D / 2, 0], [W, 0.006, 0, -D / 2, 0], [D, 0.006, W / 2, 0, P / 2], [D, 0.006, -W / 2, 0, P / 2]]) { const pn = box(w, h, d, m, px, h / 2, pz, g, 0.002); pn.rotation.y = rot; }
  box(W, 0.008, D, m, 0, 0.004, 0, g, 0.002); box(W + 0.012, 0.03, D + 0.012, std('#b8824a', { roughness: 0.9 }), 0, h - 0.015, 0, g, 0.004);
  if (full) { const c = add(new THREE.Mesh(G.cereal, cerealMats(Math.floor(r() * 8))), -0.06, h - 0.06, 0.0, g); c.rotation.set(0, 0, 0.12);
    for (let i = 0; i < 4; i++) rod([0.06 + i * 0.015, h - 0.2, -0.04 + i * 0.01], [0.08 + i * 0.02, h + 0.14, -0.02 + i * 0.015], 0.012, std('#6ac84a', { roughness: 0.7 }), g, 6);
    for (let i = 0; i < 4; i++) sph(0.03, std('#3a9a3a', { roughness: 0.8, flatShading: true }), 0.08 + (i % 2) * 0.03, h + 0.15, -0.02 + i * 0.012, g, 7, 5);
    const bg = cyl(0.04, 0.04, 0.38, std('#e8b46a', { roughness: 0.8 }), 0.1, h + 0.02, 0.05, g, 10); bg.rotation.z = 0.35; bg.rotation.x = -0.2; }
  return g; }
// late-80s boxy sedan / wagon (body along z), simple but crisp
function car(p, x, z, ry, col, o = {}) { const g = grp(p, x, -0.14, z, ry), body = std(col, { roughness: 0.28, metalness: 0.35 }), dk = std('#1a1c24', { roughness: 0.5 }), tint = std('#2a3a52', { roughness: 0.08, metalness: 0.5 }), ch = M.chrome;
  const L = o.wagon ? 4.7 : 4.5, Wd = 1.74; box(Wd, 0.5, L, body, 0, 0.62, 0, g, 0.06);
  const rb = o.wagon ? -L / 2 + 0.15 : -L / 2 + 0.95; extrudeX([[rb, 0.86], [1.15, 0.86], [0.55, 1.36], [rb + (o.wagon ? 0.05 : 0.35), 1.38]], -Wd / 2 + 0.07, Wd - 0.14, body, g, 0.03);
  // glass: side windows + windscreen + rear
  for (const s of [-1, 1]) { const gm = extrudeX([[rb + (o.wagon ? 0.12 : 0.42), 0.92], [1.03, 0.92], [0.53, 1.31], [rb + (o.wagon ? 0.15 : 0.4), 1.32]], s * (Wd / 2 - 0.06) - 0.005, 0.01, tint, g); gm.userData.noInk = true; box(0.02, 0.42, 0.06, body, s * (Wd / 2 - 0.06), 1.12, -0.05, g, 0.005); }
  { const ws = box(Wd - 0.2, 0.62, 0.02, tint, 0, 1.11, 0.86, g, 0.005); ws.rotation.x = -0.88; ws.userData.noInk = true; }
  if (!o.wagon) { const rw = box(Wd - 0.24, 0.5, 0.02, tint, 0, 1.12, rb + 0.17, g, 0.005); rw.rotation.x = 0.9; rw.userData.noInk = true; }
  for (const zz of [L / 2 + 0.02, -L / 2 - 0.02]) { box(Wd + 0.04, 0.14, 0.1, std('#8a8e96', { metalness: 0.6, roughness: 0.3 }), 0, 0.45, zz, g, 0.03); }
  for (const s of [-1, 1]) { box(0.36, 0.12, 0.03, std('#f8f6e8', { roughness: 0.2 }), s * 0.6, 0.72, L / 2 + 0.005, g, 0.01); box(0.34, 0.12, 0.03, std('#d82a2a', { roughness: 0.3, emissive: '#6a0a0a' }), s * 0.62, 0.72, -L / 2 - 0.005, g, 0.01); }
  box(0.6, 0.14, 0.03, dk, 0, 0.72, L / 2 + 0.005, g, 0.01); box(0.36, 0.1, 0.02, std('#f4f4ec'), 0, 0.48, -L / 2 - 0.08, g, 0.005);
  for (const [sx, sz] of [[-1, 1.42], [1, 1.42], [-1, -1.42], [1, -1.42]]) { const w = cyl(0.32, 0.32, 0.22, dk, sx * (Wd / 2 - 0.08), 0.32, sz, g, 18); w.rotation.z = P / 2; const hc = cyl(0.17, 0.17, 0.02, ch, sx * (Wd / 2 + 0.035), 0.32, sz, g, 14); hc.rotation.z = P / 2; }
  return g; }
// palm (coconut-style crown; `skinny` = tall LA fan palm: thin trunk, small shaggy crown)
function palm(p, x, z, h = 7, seed = 1, skinny = false) { const r = rng(seed), g = grp(p, x, -0.14, z, r() * P * 2), lean = 0.03 + r() * 0.06, bend = (r() - 0.3) * 0.4;
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(V3(Math.sin(u * 1.6) * lean * h * 0.6 + bend * u * u, u * h, 0)); }
  const R0 = skinny ? 0.17 : 0.22, geos2 = []; for (let i = 0; i < 10; i++) geos2.push(segGeo(pts[i], pts[i + 1], R0 - i * (skinny ? 0.006 : 0.008), R0 - 0.01 - i * (skinny ? 0.006 : 0.008), 9)); merged(geos2, M.trunk, g);
  const C = grp(g, pts[10].x, h, 0); if (skinny) { const sk = cyl(0.28, 0.16, 0.9, std('#9a7a4a', { roughness: 1, flatShading: true }), 0, -0.45, 0, C, 9); sk.castShadow = false; }
  else for (let i = 0; i < 3; i++) sph(0.12, M.coco, Math.cos(i * 2.1) * 0.13, -0.15, Math.sin(i * 2.1) * 0.13, C, 10, 8);
  const n = 11 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const a = i / n * P * 2 + r() * 0.3, up = i % 3 === 0 ? 0.45 : 0.05 + r() * 0.25, L = (skinny ? 1.5 : 2.1) + r() * 0.7; const F = grp(C, 0, 0, 0, a); frond(F, L, up, (skinny ? 0.5 : 0.42) + r() * 0.12); }
  M.palms.push({ C, ph: r() * 6 }); return g; }
function frond(F, L, up, wid) { const N = 12, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = i / N, sx = u * L, sy = up * L * u - 0.75 * L * u * u * 0.55, w = wid * Math.sin(Math.min(1, u * 1.15) * P) ** 0.6 * (1 - u * 0.3), fold = w * 0.35;
    pos.push(sx, sy - fold, -w, sx, sy + 0.02, 0, sx, sy - fold, w); uv.push(0, u, 0.5, u, 1, u); if (i < N) { const b = i * 3; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = add(new THREE.Mesh(g, M.frond), 0, 0, 0, F); m.userData.noInk = true; return m; }
// gumball machine: red stand, glass globe of instanced gumballs, coin mechanism
function gumball(p, x, z, seed) { const g = grp(p, x, 0, z), red = std('#e2202a', { roughness: 0.3, metalness: 0.3 }), r = rng(seed), G = geos();
  cyl(0.16, 0.2, 0.05, red, 0, 0.025, 0, g, 16); cyl(0.035, 0.035, 0.75, M.chrome, 0, 0.42, 0, g, 10); cyl(0.13, 0.15, 0.22, red, 0, 0.88, 0, g, 16); box(0.1, 0.08, 0.04, M.chrome, 0, 0.9, 0.14, g, 0.01); cyl(0.03, 0.03, 0.03, M.chrome, 0, 0.82, 0.15, g, 10).rotation.x = P / 2;
  noCheck(sph(0.19, glassMat(0.18, '#e8f4ff'), 0, 1.17, 0, g, 20, 14)); cyl(0.07, 0.09, 0.06, red, 0, 1.38, 0, g, 14);
  for (let i = 0; i < 70; i++) { const a = r() * P * 2, rad = Math.sqrt(r()) * 0.15, yy = 1.02 + r() * 0.2 - rad * 0.2; inst('gum', G.fruit, std('#ffffff', { roughness: 0.25 }), Math.cos(a) * rad + x, yy, Math.sin(a) * rad + z, 0, 0.026, { col: ['#ff2a4a', '#ffd23a', '#2a8aff', '#3ad84a', '#ff8a2a', '#ffffff', '#c84ae8'][Math.floor(r() * 7)], ink: 0 }); }
  return g; }
// fruit pyramid on a flat tray: nx x nz base, each layer one smaller, offset by half a fruit
function pyramid(x, y, z, nx, nz, rad, key, cols, r, sq = [1, 1, 1]) { const G = geos();
  for (let L = 0; L < Math.min(nx, nz); L++) for (let i = 0; i < nx - L; i++) for (let j = 0; j < nz - L; j++) { const px = x + (i - (nx - L - 1) / 2) * rad * 2.02, pz = z + (j - (nz - L - 1) / 2) * rad * 2.02, py = y + rad + L * rad * 1.45;
    inst(key, G.fruit, cached('fm' + key, () => std('#ffffff', { roughness: 0.45, flatShading: true })), px + (r() - 0.5) * 0.01, py, pz, r() * 6, [rad * sq[0], rad * sq[1], rad * sq[2]], { col: cols[Math.floor(r() * cols.length)], rx: r(), ink: 1.2 }); } }

// ---------------- the builder ----------------
export function buildMarket(THREE_, set) { THREE = THREE_; LIGHTS.length = 0; GLOWS.length = 0; INST = {}; CACHE = {}; GEO = null;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'market'; const U = g.userData;
  M = { chrome: std('#d8dce4', { metalness: 0.85, roughness: 0.2 }), black: std('#141418', { roughness: 0.8 }), alu: std('#b8bcc4', { metalness: 0.6, roughness: 0.32 }), beige: std('#e8dcc4', { roughness: 0.55 }),
    trunk: std('#a08a6a', { roughness: 0.9 }), coco: std('#6a4a2a', { roughness: 0.6 }), haloTex: haloTex(), palms: [],
    frond: new THREE.MeshStandardMaterial({ map: frondTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, emissive: '#0a3a1a', emissiveIntensity: 0.2 }) };
  const X0 = -12, X1 = 12, ZF = 0, ZB = -27, CEIL = 4.2, G = geos();
  const T = { floor: floorTex(), ceil: ceilTex(), wall: blockTex('#f6efe2', 5), asph: asphaltTex(3), conc: concreteTex(33) };
  T.floor.map.repeat.set(20, 22.5); T.floor.normalMap.repeat.set(20, 22.5); T.ceil.map.repeat.set(20, 22.5); T.ceil.normalMap.repeat.set(20, 22.5); T.wall.map.repeat.set(8, 2); T.wall.normalMap.repeat.set(8, 2);
  T.asph.map.repeat.set(60, 60); T.asph.normalMap.repeat.set(60, 60); T.conc.map.repeat.set(12, 2); T.conc.normalMap.repeat.set(12, 2);

  // ================= shell: floor, ceiling, walls =================
  { const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, -ZB), texM(T.floor, { roughness: 0.3, metalness: 0.0 })), 0, 0, ZB / 2, g); fl.rotation.x = -P / 2; fl.castShadow = false; noCheck(fl); fl.material.userData.env = 0.35;
    // accent bands: teal + red along the front aisle and the power aisle
    for (const [zz, c] of [[-2.0, '#1a9a8a'], [-2.25, '#e8463a'], [-9.6, '#1a9a8a'], [-9.85, '#e8463a']]) { const b = noInk(add(new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 - 0.4, 0.22), std(c, { roughness: 0.25 })), 0, 0.003, zz, g)); b.rotation.x = -P / 2; b.castShadow = false; }
    const ce = add(new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, -ZB), texM(T.ceil, { roughness: 0.85 })), 0, CEIL, ZB / 2, g); ce.rotation.x = P / 2; ce.castShadow = false; noCheck(ce);
    const wall = texM(T.wall, { roughness: 0.85 });
    box(0.2, CEIL, -ZB, wall, X0 - 0.1, CEIL / 2, ZB / 2, g, 0).castShadow = false; box(0.2, CEIL, -ZB, wall, X1 + 0.1, CEIL / 2, ZB / 2, g, 0).castShadow = false; box(X1 - X0, CEIL, 0.2, wall, 0, CEIL / 2, ZB - 0.1, g, 0).castShadow = false;
    // front wall band over the glass (inside face), with a THANK YOU banner
    box(X1 - X0, CEIL - 3.05, 0.25, wall, 0, (CEIL + 3.05) / 2, ZF + 0.02, g, 0).castShadow = false;
    texPlane(9.0, 0.62, 1800, 124, (c, W, H) => { const gg = c.createLinearGradient(0, 0, W, 0); gg.addColorStop(0, '#ff7a1a'); gg.addColorStop(0.5, '#ffb21a'); gg.addColorStop(1, '#ff4a6a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.fillRect(0, 6, W, 4); c.fillRect(0, H - 10, W, 4); ctext(c, 'THANK YOU FOR SHOPPING SUNSET FRESH MARKET', W / 2, H / 2 + 2, W * 0.94, 72, '#ffffff'); }, -0.5, 3.62, ZF - 0.11, g, P);
    // baseboard (cove base) all round
    for (const [w, d, x, z] of [[0.04, -ZB, X0 + 0.02, ZB / 2], [0.04, -ZB, X1 - 0.02, ZB / 2], [X1 - X0, 0.04, 0, ZB + 0.02]]) noInk(box(w, 0.12, d, std('#4a3a34', { roughness: 0.5 }), x, 0.06, z, g, 0)).castShadow = false; }

  // ================= ceiling: troffers, diffusers, signs, convex mirrors =================
  { const frame = std('#e8e6e0', { roughness: 0.5 }), lit = glowMat('#ffffff', 1.6); const rowsX = [-10.4, -7.6, -4.4, -1.2, 2.55, 5.6, 8.4, 10.8];
    for (const xx of rowsX) for (let zz = -25.5; zz <= -0.8; zz += 2.4) { inst('trof', G.troffer, frame, xx, CEIL - 0.02, zz, P / 2, [1, 1, 1], { ink: 0 }); inst('trofL', G.trofL, lit, xx, CEIL - 0.045, zz, 0, 1, { ink: 0 }); }
    for (let i = 0; i < 6; i++) { const d = box(0.6, 0.04, 0.6, std('#d8d6d0', { roughness: 0.5 }), -9 + i * 3.6, CEIL - 0.02, -13 + (i % 2) * 5, g, 0.01); d.castShadow = false; for (let k = 1; k < 4; k++) noInk(box(0.6 - k * 0.12, 0.012, 0.6 - k * 0.12, std('#bcbab4'), d.position.x, CEIL - 0.045 - k * 0.006, d.position.z, g, 0.004)); }
    // convex security mirrors in the front corners
    for (const [mx, mz, ry] of [[X0 + 0.5, -0.6, P * 0.75], [X1 - 0.5, -8.6, -P * 0.6]]) { const Mg = grp(g, mx, 3.2, mz, ry); const mm = sph(0.32, std('#e8f0f8', { metalness: 1.0, roughness: 0.06 }), 0, 0, 0, Mg, 22, 14); mm.scale.z = 0.35; const rim = add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 24), std('#ff8a1a', { roughness: 0.4 })), 0, 0, 0, Mg); rod([0, 0, -0.1], [0, 0, -0.5], 0.015, M.chrome, Mg, 6); } }

  // ================= aisles: four gondolas + hanging signs =================
  { const GZ0 = -23, GZ1 = -11; const KINDS = [[['can', 'jar', 'can', 'can', 'jar'], ['can', 'can', 'jar', 'can', 'can']], [['jug', 'jug', 'bottle', 'bottle', 'jug'], ['bottle', 'bottle', 'bottle', 'can', 'bottle']], [['bag', 'bag', 'box', 'bag', 'bag'], ['box', 'cereal', 'cereal', 'cereal', 'cereal']], [['box', 'bag', 'bag', 'box', 'bag'], ['can', 'bottle', 'box', 'jar', 'can']]];
    [-9.2, -6.0, -2.8, 0.4].forEach((gx, i) => gondola(g, gx, GZ0, GZ1, i + 1, KINDS[i]));
    const SIGNS = [[1, ['CANNED FOODS', 'SOUP  BEANS', 'JAMS  PICKLES'], '#1a5ac8'], [2, ['SODA  JUICE', 'LAUNDRY', 'CLEANING'], '#c8282a'], [3, ['CEREAL', 'BREAKFAST', 'CHIPS  SNACKS'], '#1a8a5a'], [4, ['COOKIES', 'CRACKERS', 'COFFEE  RICE'], '#7a3ac8']];
    [-7.6, -4.4, -1.2, 2.55].forEach((ax, i) => { aisleSign(g, ax, 3.15, -10.7, ...SIGNS[i]); aisleSign(g, ax, 3.15, -17.5, ...SIGNS[i]); }); }

  // ================= back wall: DAIRY multi-deck coolers + MEAT & DELI; department signs =================
  { const cool = std('#f4f6fa', { roughness: 0.35 }), inner = glowMat('#eaf6ff', 0.55), r = rng(61);
    const C = grp(g, -3.7, 0, ZB + 0.55); box(15.4, 0.3, 1.0, std('#2a6ad8', { roughness: 0.4 }), 0, 0.15, 0, C, 0.02); box(15.4, 2.3, 0.1, inner, 0, 1.45, -0.42, C, 0.01); box(15.4, 0.35, 1.0, cool, 0, 2.62, -0.05, C, 0.02);
    noInk(box(15.2, 0.04, 0.08, glowMat('#ffffff', 2.0), 0, 2.42, 0.36, C, 0.01)); for (let i = 0; i <= 10; i++) box(0.06, 2.3, 0.9, cool, -7.6 + i * 1.52, 1.45, 0, C, 0.01);
    const milk = cached('milk', () => std('#ffffff', { map: canvasTex(128, 192, (x, W, H) => { x.fillStyle = '#f8f8f4'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a6ad8'; x.fillRect(0, H * 0.35, W, H * 0.3); ctext(x, 'MILK', W / 2, H * 0.5, W * 0.8, 36, '#ffffff'); x.fillStyle = '#e8302a'; x.fillRect(0, 0, W, 22); }), roughness: 0.4 }));
    const ojug = cached('oj', () => std('#ffffff', { map: canvasTex(128, 192, (x, W, H) => { x.fillStyle = '#ff9a1a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.fillRect(0, H * 0.35, W, H * 0.3); ctext(x, 'O.J.', W / 2, H * 0.5, W * 0.8, 40, '#ff7a1a'); x.fillStyle = '#2aa84a'; x.fillRect(0, 0, W, 22); }), roughness: 0.4 }));
    for (const y of [0.32, 0.82, 1.32, 1.82]) { box(15.2, 0.03, 0.8, cool, 0, y, 0.0, C, 0.005).castShadow = false;
      for (let xx = -7.5; xx < 7.5; xx += 0.17) { const k = r(); if (k < 0.5) inst('milk', G.jug, milk, -3.7 + xx, y + 0.015, ZB + 0.55 + 0.3, 0); else if (k < 0.75) inst('oj', G.jug, ojug, -3.7 + xx, y + 0.015, ZB + 0.55 + 0.3, 0); else { inst('yog' + (k < 0.87 ? 0 : 1), G.jar, cached('yog' + (k < 0.87 ? 0 : 1), () => [std(k < 0.87 ? '#ff7ab8' : '#ffd23a', { roughness: 0.4 }), std('#ffffff'), std('#ffffff')]), -3.7 + xx, y + 0.08, ZB + 0.55 + 0.32, 0, [0.9, 1, 0.9]); } } }
    // meat & deli case: low, angled glass, red trays
    const Mc = grp(g, 7.8, 0, ZB + 0.7); box(7.4, 0.85, 1.2, std('#c8282a', { roughness: 0.4 }), 0, 0.425, 0, Mc, 0.02); box(7.4, 0.05, 1.1, std('#f4f4f0'), 0, 0.88, 0, Mc, 0.01); box(7.4, 1.5, 0.12, cool, 0, 1.6, -0.55, Mc, 0.01);
    noCheck(box(7.3, 0.04, 0.9, glassMat(0.25), 0, 1.4, 0.1, Mc, 0)).rotation.x = 0.5; for (let i = 0; i < 30; i++) { box(0.22, 0.04, 0.32, std('#ffffff', { roughness: 0.3 }), -3.4 + i * 0.235, 0.92, -0.05 + (i % 2) * 0.35, Mc, 0.008); noInk(box(0.17, 0.04, 0.24, std(['#d83a4a', '#e8586a', '#c8283a', '#f4a8a0'][i % 4], { roughness: 0.6 }), -3.4 + i * 0.235, 0.95, -0.05 + (i % 2) * 0.35, Mc, 0.015)); }
    // department signs over the back wall and the left wall
    const dept = (w, txt, sub, bg, fg, x, z, ry) => { const S = grp(g, x, 3.35, z, ry); box(w + 0.1, 0.9, 0.08, std(shade(bg, 0.7)), 0, 0, -0.05, S, 0.02); texPlane(w, 0.8, Math.round(w * 200), 160, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < W; i += 40) c.fillRect(i, 0, 18, H); otext(c, txt, W / 2, H * 0.44, W * 0.9, 104, fg, shade(bg, 0.5), 10); if (sub) ctext(c, sub, W / 2, H * 0.86, W * 0.8, 24, '#ffffff', 700); }, 0, 0, 0.0, S); return S; };
    dept(6.6, 'DAIRY', 'MILK  EGGS  CHEESE  BUTTER', '#2a6ad8', '#ffffff', -6.5, ZB + 0.1, 0); dept(4.2, 'BAKERY', 'FRESH DAILY', '#ff8a1a', '#fff4d8', 1.6, ZB + 0.1, 0); dept(6.4, 'MEAT & DELI', 'CUT FRESH TODAY', '#c8282a', '#ffffff', 7.8, ZB + 0.1, 0);
    dept(7.4, 'FROZEN FOODS', 'ICE CREAM  DINNERS  PIZZA', '#1ab0c8', '#ffffff', X0 + 0.1, -17, P / 2); dept(8.0, 'FRESH PRODUCE', 'CALIFORNIA GROWN', '#2aa84a', '#ffffff', X1 - 0.1, -17, -P / 2);
    // bakery rack below its sign: bread loaves on a wooden rack against the back wall between dairy and meat
    // (dairy runs x -11.4..4.0, so bakery sits in front of the cooler end; cheap: a few bread trays on the cooler top)
    for (let i = 0; i < 14; i++) { const b = sph(0.12, std(['#d8964a', '#c8823a', '#e8b46a'][i % 3], { roughness: 0.75, flatShading: true }), -0.6 + (i % 7) * 0.34, 2.9, ZB + 0.45 + Math.floor(i / 7) * 0.2, g, 10, 7); b.scale.set(1.5, 0.75, 0.85); } }

  // ================= left wall: glass-door freezers =================
  { const F = grp(g, X0 + 0.45, 0, -17); const fr = std('#f4f6fa', { roughness: 0.35 }); box(0.9, 2.55, 13.6, fr, 0, 1.275, 0, F, 0.02); const pane = cached('frz', () => std('#ffffff', { map: canvasTex(256, 512, (x, W, H) => { const gg = x.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#dff4ff'); gg.addColorStop(1, '#a8d8f0'); x.fillStyle = gg; x.fillRect(0, 0, W, H); const r = rng(9);
      for (let j = 0; j < 5; j++) { x.fillStyle = '#c8d0d8'; x.fillRect(0, 90 + j * 90, W, 6); for (let i = 0; i < 5; i++) { x.fillStyle = ['#e8302a', '#2a6ad8', '#ffd23a', '#2aa84a', '#ff7ab8', '#ff8a2a', '#8a4ad8'][Math.floor(r() * 7)]; x.fillRect(10 + i * 48, 90 + j * 90 - 62, 40, 60); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(14 + i * 48, 90 + j * 90 - 52, 30, 10); } }
      x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(30, 0); x.lineTo(90, 0); x.lineTo(20, H); x.lineTo(0, H); x.fill(); }), emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.1 }));
    pane.userData.glowK = 0.35; GLOWS.push(pane); for (let i = 0; i < 16; i++) { const zz = -6.4 + i * 0.85; noInk(plane(0.78, 2.0, pane, 0.46, 1.3, zz, F, P / 2)); box(0.04, 2.08, 0.05, M.alu, 0.47, 1.3, zz - 0.41, F, 0.01); box(0.05, 0.7, 0.03, M.chrome, 0.5, 1.3, zz + 0.3, F, 0.01); } }

  // ================= produce: tables with fruit pyramids, bananas, watermelons, wall rack, scale =================
  { const P0 = grp(g), r = rng(71), wood = std('#a8743a', { roughness: 0.7 }), green = std('#2a8a4a', { roughness: 0.5 });
    const table = (x, z, w, d, items) => { const T2 = grp(P0, x, 0, z); box(w, 0.75, d, wood, 0, 0.375, 0, T2, 0.03); box(w + 0.08, 0.06, d + 0.08, green, 0, 0.78, 0, T2, 0.02); box(w + 0.1, 0.12, 0.05, green, 0, 0.12, d / 2 + 0.02, T2, 0.02);
      items.forEach(([dx, dz, nx, nz, rad, key, cols, sq], k) => { pyramid(x + dx, 0.81, z + dz, nx, nz, rad, key, cols, r, sq);
        const cardT = cached('pc' + key, () => canvasTex(200, 120, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#2aa84a'; c.fillRect(0, 0, W, 30); ctext(c, key.toUpperCase(), W / 2, 16, W * 0.9, 22, '#ffffff'); ctext(c, { apples: '59¢ LB', oranges: '3 LB $1', lemons: '4 FOR $1', tomatoes: '79¢ LB', peaches: '89¢ LB', limes: '6 FOR $1' }[key] || '49¢', W / 2, 76, W * 0.9, 50, '#e8302a'); }));
        const Cd = grp(P0, x + dx, 0, z + dz + (nz * rad + 0.08)); rod([0, 0.8, 0], [0, 1.25, 0], 0.006, M.chrome, Cd, 5); texPlane(0.2, 0.12, 200, 120, (c, W, H) => {}, 0, 1.3, 0.003, Cd).material.map = cardT; box(0.21, 0.13, 0.005, std('#2aa84a'), 0, 1.3, -0.001, Cd, 0.002); }); };
    table(6.0, -12.6, 2.4, 1.2, [[-0.6, 0, 6, 5, 0.05, 'apples', ['#d81a1a', '#e82a2a', '#b81a2a', '#e8402a']], [0.6, 0, 6, 5, 0.052, 'oranges', ['#ff8a1a', '#ff9a2a', '#f8801a']]]);
    table(6.0, -15.4, 2.4, 1.2, [[-0.6, 0, 6, 5, 0.04, 'lemons', ['#ffe02a', '#ffd21a'], [1, 0.85, 1.25]], [0.6, 0, 6, 5, 0.048, 'tomatoes', ['#e8301a', '#d8281a', '#ff4a2a']]]);
    table(9.0, -12.6, 2.4, 1.2, [[-0.6, 0, 6, 5, 0.05, 'peaches', ['#ffa86a', '#ff8a5a', '#ffb87a']], [0.6, 0, 6, 5, 0.04, 'limes', ['#5ac83a', '#4ab82a']]]);
    // banana stand
    { const B = grp(P0, 9.0, 0, -15.4); box(2.2, 0.8, 1.0, wood, 0, 0.4, 0, B, 0.03); for (let i = 0; i < 2; i++) { const t2 = box(2.2, 0.05, 0.5, green, 0, 0.9 + i * 0.25, -0.2 + i * 0.25, B, 0.01); t2.rotation.x = 0.3; }
      for (let i = 0; i < 26; i++) inst('banana', G.banana, cached('ban', () => std('#ffd83a', { roughness: 0.55 })), 9.0 - 1.0 + (i % 13) * 0.16, 0.98 + Math.floor(i / 13) * 0.25, -15.4 - 0.15 + Math.floor(i / 13) * 0.25, (r() - 0.5) * 0.6, 1.4, { rx: -0.3 + r() * 0.2, rz: (r() - 0.5) * 0.3 });
      const sg = texPlane(1.0, 0.32, 300, 96, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); ctext(c, 'BANANAS 39¢ LB', W / 2, H / 2, W * 0.9, 40, '#1a5a2a'); }, 0, 1.55, 0.2, B); }
    // watermelon bin (cardboard)
    { const Wb = grp(P0, 7.5, 0, -18.4); const card = std('#c89a5a', { roughness: 0.9 }); box(1.2, 0.75, 1.2, card, 0, 0.375, 0, Wb, 0.03); texPlane(1.0, 0.4, 300, 120, (c, W, H) => { c.fillStyle = '#c89a5a'; c.fillRect(0, 0, W, H); ctext(c, 'WATERMELON', W / 2, H * 0.4, W * 0.9, 40, '#2a7a3a'); ctext(c, '$1.99 EACH', W / 2, H * 0.78, W * 0.7, 30, '#e8302a'); }, 0, 0.45, 0.605, Wb);
      const wm = cached('wmel', () => std('#ffffff', { map: canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#3a9a3a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a5a2a'; for (let i = 0; i < 16; i++) { c.beginPath(); for (let y = 0; y <= H; y += 8) c.lineTo(i * 16 + Math.sin(y * 0.2 + i) * 4, y); c.lineTo(i * 16 + 8, H); c.lineTo(i * 16 + 8, 0); c.fill(); } }), roughness: 0.45 }));
      for (let i = 0; i < 9; i++) { const m = sph(0.24, wm, 7.5 - 0.34 + (i % 3) * 0.34, 0.86 + Math.floor(i / 3) * 0.06, -18.4 - 0.34 + Math.floor(i / 3) * 0.34, P0, 16, 10); m.scale.set(1, 0.8, 1.4); m.rotation.y = r() * 3; } }
    // wall rack of greens along the right wall, angled, with a mirror strip and a misting bar
    { const R = grp(g, X1 - 0.6, 0, -17); box(1.1, 0.8, 12, std('#2a8a4a', { roughness: 0.5 }), 0, 0.4, 0, R, 0.02); const tray = box(1.0, 0.06, 11.9, std('#e8e8e0'), -0.02, 0.98, 0, R, 0.01); tray.rotation.z = 0.35;
      noCheck(box(0.04, 0.9, 11.8, std('#e0f0ff', { metalness: 1.0, roughness: 0.08 }), 0.5, 1.9, 0, R, 0)); box(0.3, 0.3, 12.0, std('#2a8a4a'), 0.38, 2.5, 0, R, 0.02); rod([0.2, 2.35, -6], [0.2, 2.35, 6], 0.012, M.chrome, R, 6);
      for (let i = 0; i < 70; i++) { const zz = -5.8 + (i % 35) * 0.335, row = Math.floor(i / 35); inst('greens' + (i % 3), G.fruit, cached('gm' + (i % 3), () => std(['#4ab83a', '#2a8a2a', '#8ad84a'][i % 3], { roughness: 0.7, flatShading: true })), X1 - 0.6 - 0.2 + row * 0.26, 1.04 + row * 0.1, -17 + zz, r() * 6, [0.13, 0.1, 0.13], { ink: 1.2 }); }
      for (let i = 0; i < 40; i++) { const zz = -5.8 + i * 0.29; inst('carrot', G.carrot, cached('car', () => std('#ff7a1a', { roughness: 0.6 })), X1 - 0.6 - 0.36, 1.0, -17 + zz + (r() - 0.5) * 0.05, 0, 1, { rz: P / 2 + 0.3, ink: 1 }); } }
    // hanging produce scale
    { const Sc = grp(g, 7.5, 0, -14.0); rod([0, CEIL, 0], [0, 2.1, 0], 0.008, M.chrome, Sc, 5); cyl(0.13, 0.13, 0.06, std('#f4f4f0'), 0, 2.02, 0, Sc, 18).rotation.x = P / 2; noInk(cyl(0.11, 0.11, 0.01, std('#fffbe8'), 0, 2.02, 0.03, Sc, 18)).rotation.x = P / 2;
      for (let k = 0; k < 3; k++) { const a = k / 3 * P * 2; rod([0, 1.95, 0], [Math.cos(a) * 0.18, 1.62, Math.sin(a) * 0.18], 0.003, M.chrome, Sc, 4); } const bowl = sph(0.2, M.chrome, 0, 1.62, 0, Sc, 18, 8); bowl.scale.y = 0.3; } }

  // ================= checkout lanes =================
  U.registers = []; U.laneLights = []; U.belts = [];
  const LANES = [{ x: -3.6, n: 1, open: true }, { x: 0, n: 2, open: true, hero: true }, { x: 3.6, n: 3, open: false }];
  const lam = std('#1a8a8a', { roughness: 0.4 }), lamB = std('#f2efe6', { roughness: 0.45 }), steel = std('#c8ccd4', { metalness: 0.7, roughness: 0.28 }), rubber = std('#2a2a30', { roughness: 0.9 });
  const btex = beltTex(); btex.repeat.set(1, 10);
  for (const LN of LANES) { const Lg = grp(g, LN.x, 0, 0), lx = LN.x;
    // conveyor cabinet z -8.2..-5.6, scanner z -5.6..-4.6, bag well z -4.6..-3.8
    box(0.8, 0.8, 2.6, lamB, 0, 0.4, -6.9, Lg, 0.02); box(0.82, 0.12, 2.62, lam, 0, 0.06, -6.9, Lg, 0.015); noInk(box(0.01, 0.1, 2.5, std('#e8463a', { roughness: 0.4 }), -0.405, 0.62, -6.9, Lg, 0));
    const bm = std('#ffffff', { map: btex.clone(), roughness: 0.75 }); bm.map.needsUpdate = true; bm.map.repeat.set(1, 10); const belt = box(0.58, 0.04, 2.45, bm, -0.02, 0.84, -6.88, Lg, 0.01); U.belts.push({ map: bm.map, on: LN.open });
    for (const s of [-1, 1]) box(0.06, 0.07, 2.6, steel, s * 0.36, 0.855, -6.9, Lg, 0.012);
    box(0.8, 0.88, 1.0, lamB, 0, 0.44, -5.1, Lg, 0.02); box(0.82, 0.12, 1.02, lam, 0, 0.06, -5.1, Lg, 0.015); box(0.82, 0.03, 1.02, steel, 0, 0.895, -5.1, Lg, 0.006);
    { const sc = noInk(box(0.36, 0.006, 0.3, std('#1a1a22', { roughness: 0.05, metalness: 0.4 }), -0.05, 0.912, -5.2, Lg, 0)); const laser = noInk(box(0.3, 0.004, 0.012, LN.open ? glowMat('#ff2a2a', 2.4) : std('#5a1a1a'), -0.05, 0.917, -5.2, Lg, 0)); const l2 = laser.clone(); l2.rotation.y = 0.7; Lg.add(l2); const l3 = laser.clone(); l3.rotation.y = -0.7; Lg.add(l3); }
    box(0.8, 0.74, 0.8, lamB, 0, 0.37, -4.2, Lg, 0.02); box(0.82, 0.12, 0.82, lam, 0, 0.06, -4.2, Lg, 0.015); box(0.82, 0.03, 0.82, steel, 0, 0.755, -4.2, Lg, 0.006);
    // lane colour panel + number on the customer face
    texPlane(0.9, 0.36, 270, 108, (c, W, H) => { c.fillStyle = '#1a8a8a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd23a'; c.fillRect(0, H - 10, W, 10); ctext(c, 'LANE ' + LN.n, W / 2, H / 2 - 4, W * 0.8, 60, '#ffffff'); }, -0.405, 0.38, -5.1, Lg, -P / 2);
    // check-writing ledge on the customer side of the register
    box(0.18, 0.03, 0.7, steel, -0.5, 0.96, -5.05, Lg, 0.008); rod([-0.42, 0.9, -5.3], [-0.55, 0.95, -5.3], 0.01, steel, Lg, 5);
    // candy rack on the customer face (z -7.4..-6.3): three slanted tiers of candy bars + gum
    { const CR = grp(Lg, -0.5, 0, -6.85); box(0.2, 0.86, 1.1, std('#e8302a', { roughness: 0.45 }), 0, 0.43, 0, CR, 0.015); for (let t = 0; t < 4; t++) { const tr = box(0.16, 0.02, 1.06, steel, -0.04, 0.24 + t * 0.18, 0, CR, 0.004); tr.rotation.z = 0.35;
        for (let i = 0; i < 12; i++) inst('candy' + ((i + t + LN.n) % 6), G.candy, cached('cnd' + ((i + t + LN.n) % 6), () => std(['#e8302a', '#ffd23a', '#7a3a1e', '#2a6ad8', '#2aa84a', '#ff7ab8'][(i + t + LN.n) % 6], { roughness: 0.4 })), lx - 0.6, 0.31 + t * 0.18, -6.85 - 0.48 + i * 0.087, 0, 1, { rz: -0.55, ink: 1 }); } }
    // register: beige ECR facing the cashier (+x), cash drawer below, receipt printer, keyboard, customer pole display (-x)
    { const R = grp(Lg, 0.12, 0.91, -4.85); const beige = M.beige, dkb = std('#4a4a52', { roughness: 0.5 });
      box(0.42, 0.12, 0.44, beige, 0, 0.06, 0, R, 0.02); const kb = box(0.3, 0.06, 0.36, beige, 0.06, 0.16, 0, R, 0.015); kb.rotation.z = 0.32;
      const keys = texPlane(0.26, 0.3, 260, 300, (c, W, H) => { c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, W, H); for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const col = i >= 4 ? (j < 2 ? '#e8302a' : j < 4 ? '#2a6ad8' : '#2aa84a') : '#f8f4ea'; c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, 8 + i * 42, 10 + j * 41 + 3, 36, 34, 5); c.fill(); c.fillStyle = col; rr(c, 8 + i * 42, 10 + j * 41, 36, 34, 5); c.fill(); if (i < 3 && j > 0 && j < 4) ctext(c, String(1 + i + (3 - j) * 3), 26 + i * 42, 27 + j * 41, 30, 20, '#2a2a34'); } }, 0.085, 0.193, 0, R, P / 2);
      { const KQ = grp(R, 0.06, 0.16, 0); KQ.rotation.z = 0.32; KQ.add(keys); keys.position.set(0, 0.031, 0); keys.rotation.set(-P / 2, 0, -P / 2); }
      box(0.16, 0.14, 0.2, beige, -0.12, 0.19, 0.1, R, 0.02); { const pr = cyl(0.04, 0.04, 0.1, std('#ffffff', { roughness: 0.6 }), -0.12, 0.28, 0.1, R, 12); pr.rotation.x = P / 2; } noInk(box(0.005, 0.12, 0.06, std('#ffffff'), -0.06, 0.32, 0.1, R, 0)).rotation.z = 0.2;
      // operator display (faces +x) + customer pole display (faces -x)
      box(0.08, 0.09, 0.22, beige, -0.04, 0.2, -0.12, R, 0.01); rod([-0.14, 0.12, -0.08], [-0.14, 0.22, -0.08], 0.018, dkb, R, 8);
      const PD = grp(R, -0.14, 0.27, -0.08); box(0.08, 0.13, 0.27, beige, 0, 0, 0, PD, 0.015); noInk(box(0.006, 0.09, 0.23, std('#0a0e0e', { roughness: 0.1 }), -0.041, 0, 0, PD, 0.003));
      const scr = liveScreen(0.2, 0.1, 256, 128, (x, W, H) => drawRegister(x, W, H, { total: LN.hero ? '$0.00' : LN.open ? '$12.37' : '' , label: LN.open ? 'TOTAL' : 'CLOSED' })); scr.mesh.position.set(-0.0455, 0, 0); scr.mesh.rotation.y = -P / 2; PD.add(scr.mesh); U.registers.push(scr);
      const op = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.065), scr.mesh.material); op.userData.noInk = op.userData.noCheck = true; op.position.set(0.0, 0.25, -0.12); op.rotation.set(0, P / 2, 0); op.rotateX(-0.3); R.add(op);
      if (LN.hero) { U.register = scr; U.registerGroup = R; U.poleDisplay = PD; }
      // cash drawer under the counter lip on the cashier side
      const DR = grp(Lg, 0.38, 0.62, -4.85); box(0.06, 0.16, 0.46, beige, 0, 0, 0, DR, 0.01); box(0.02, 0.04, 0.14, dkb, 0.035, 0, 0, DR, 0.005); }
    // bag well: bag rack holding an open bag, folded stack below; hero lane gets groceries
    { const BW = grp(Lg, 0.05, 0.77, -4.2); for (const s of [-1, 1]) rod([s * 0.16, 0, -0.1], [s * 0.16, 0.44, -0.1], 0.008, steel, BW, 5); rod([-0.16, 0.44, -0.1], [0.16, 0.44, -0.1], 0.008, steel, BW, 5);
      for (let i = 0; i < 8; i++) noInk(box(0.32, 0.008, 0.2, paperBagMat(), 0, 0.006 + i * 0.009, 0.22, BW, 0.002));
      const pb = paperBag(BW, 0, 0, -0.08, 0, LN.n * 5, !!LN.hero, 0.42); if (LN.hero) U.bagItems = pb; }
    // lane light on a pole at the back corner (cashier side): number box, lit when open
    { const LP = grp(Lg, 0.32, 0, -8.1); cyl(0.03, 0.03, 2.35, steel, 0, 1.6, 0, LP, 10); const lm = LN.open ? glowMat('#ffffff', 1.0) : std('#d8d8d0'); lm.map = canvasTex(160, 160, (c, W, H) => { c.fillStyle = LN.open ? '#ffe8a0' : '#9a9a94'; c.fillRect(0, 0, W, H); c.fillStyle = LN.open ? '#e8302a' : '#5a5a5a'; c.beginPath(); c.arc(W / 2, H / 2, 64, 0, 7); c.fill(); ctext(c, String(LN.n), W / 2, H / 2 + 4, W * 0.6, 100, '#ffffff'); });
      if (LN.open) { lm.emissiveMap = lm.map; lm.emissive.set('#ffffff'); } U.laneLights.push(lm); box(0.36, 0.36, 0.36, lm, 0, 2.95, 0, LP, 0.04); box(0.4, 0.05, 0.4, std('#1a8a8a'), 0, 3.15, 0, LP, 0.02); box(0.4, 0.05, 0.4, std('#1a8a8a'), 0, 2.75, 0, LP, 0.02);
      if (LN.open) halo(LP, 0, 2.95, 0, '#fff0b0', 1.1, 0.3);
      if (LN.n === 1) texPlane(0.6, 0.2, 300, 100, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); ctext(c, 'EXPRESS 10 ITEMS', W / 2, H / 2, W * 0.92, 34, '#c8282a'); }, 0, 2.45, 0.02, LP, 0).material.side = THREE.DoubleSide; }
    if (!LN.open) { const CH = grp(Lg, 0, 0, -8.25); rod([-0.4, 0.85, 0], [-1.3, 0.85, 0], 0.005, steel, CH, 4); for (let i = 0; i < 9; i++) noInk(add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 4, 8), M.chrome), -0.45 - i * 0.1, 0.83 - Math.sin(i / 8 * P) * 0.06, 0, CH)).rotation.y = (i % 2) * P / 2;
      texPlane(0.4, 0.2, 200, 100, (c, W, H) => { c.fillStyle = '#e8302a'; c.fillRect(0, 0, W, H); ctext(c, 'LANE CLOSED', W / 2, H / 2, W * 0.9, 36, '#ffffff'); }, -0.85, 0.7, 0.01, CH).material.side = THREE.DoubleSide; }
    // anti-fatigue mat on the cashier side
    noInk(box(0.7, 0.02, 1.6, rubber, 0.85, 0.01, -5.0, Lg, 0.01)).castShadow = false;
    // magazine / tabloid rack between lanes at x lane - 1.75, z -8.2 .. -6.8 (double sided)
    { const MR = grp(Lg, -1.75, 0, -7.5); box(0.42, 0.15, 1.4, std('#1a8a8a'), 0, 0.075, 0, MR, 0.015); box(0.04, 1.45, 1.4, lamB, 0, 0.8, 0, MR, 0.006); const magT = cached('mag', () => canvasTex(512, 128, (c, W, H) => { const r = rng(17); for (let i = 0; i < 8; i++) { const col = ['#e8302a', '#ffd23a', '#2a6ad8', '#ff7ab8', '#ffffff', '#2aa84a', '#ff8a2a', '#8a4ad8'][i];
        c.fillStyle = col; c.fillRect(i * 64 + 2, 0, 60, H); c.fillStyle = col === '#ffffff' ? '#e8302a' : '#ffffff'; c.fillRect(i * 64 + 6, 6, 52, 18); c.fillStyle = 'rgba(255,240,220,.9)'; c.beginPath(); c.ellipse(i * 64 + 32, 78, 18, 22, 0, 0, 7); c.fill(); c.fillStyle = '#3a2416'; c.beginPath(); c.ellipse(i * 64 + 32, 62, 18, 10, 0, P, 0); c.fill(); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(i * 64 + 6, 108, 40, 5); c.fillRect(i * 64 + 6, 116, 28, 4); } c.font = '800 13px Poppins'; ['STAR', 'TV WEEK', 'GOSSIP', 'HOME', 'NEWS', 'STYLE', 'WOW!', 'CARS'].forEach((t, i) => { c.fillStyle = '#1a1a22'; c.fillText(t, i * 64 + 8, 20); }); }));
      for (const s of [-1, 1]) for (let t = 0; t < 4; t++) { const sh = box(0.16, 0.02, 1.36, steel, s * 0.1, 0.35 + t * 0.33, 0, MR, 0.004); const mg = noInk(plane(1.3, 0.28, std('#ffffff', { map: magT, roughness: 0.4 }), s * 0.12, 0.5 + t * 0.33, 0, MR, s * P / 2)); mg.rotation.x = 0; mg.rotateX(-0.25); }
      texPlane(1.3, 0.3, 390, 90, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); ctext(c, 'MAGAZINES', W / 2, H / 2, W * 0.86, 56, '#1a5ac8'); }, 0.025, 1.68, 0, MR, P / 2); texPlane(1.3, 0.3, 390, 90, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); ctext(c, 'MAGAZINES', W / 2, H / 2, W * 0.86, 56, '#1a5ac8'); }, -0.025, 1.68, 0, MR, -P / 2); }
  }
  // hero belt groceries (U.beltItems) + a NEXT CUSTOMER divider
  { const BI = grp(g, 0, 0.86, 0); U.beltItems = BI; const c1 = add(new THREE.Mesh(G.cereal, cerealMats(2)), -0.05, 0.15, -6.0, BI); c1.rotation.set(0, 0.2, 0); add(new THREE.Mesh(G.jug, cached('milk', () => std('#ffffff')) ), 0.1, 0, -6.35, BI);
    for (let i = 0; i < 3; i++) add(new THREE.Mesh(G.can, canMats(i)), -0.12 + i * 0.09, 0.058, -6.7, BI); const bn = add(new THREE.Mesh(G.banana, cached('ban', () => std('#ffd83a', { roughness: 0.55 }))), 0.05, 0, -7.05, BI); bn.scale.setScalar(1.4); bn.rotation.y = 0.5;
    const br = box(0.28, 0.12, 0.12, std('#e8b46a', { roughness: 0.8 }), -0.05, 0.06, -7.4, BI, 0.05); br.rotation.y = 1.3; add(new THREE.Mesh(G.bottle, bottleMat(0)), 0.12, 0, -5.75, BI);
    const dv = box(0.04, 0.04, 0.46, std('#e8302a', { roughness: 0.4 }), 0.0, 0.02, -7.75, BI, 0.01); dv.rotation.y = P / 2; }

  // ================= manager's booth / service desk =================
  { const B = grp(g, 7.8, 0, -3.7); const pan = std('#f2efe6', { roughness: 0.45 }), wood = std('#b07a42', { roughness: 0.6 }), teal = std('#1a8a8a', { roughness: 0.4 });
    box(3.2, 0.45, 3.0, std('#8a6a4a', { roughness: 0.7 }), 0, 0.225, 0, B, 0.02);
    // counter walls: -x face (toward the checkouts) and +z face (toward the front), top y 1.5
    box(0.2, 1.4, 3.0, pan, -1.5, 0.7, 0, B, 0.02); box(3.2, 1.4, 0.2, pan, 0, 0.7, 1.4, B, 0.02);
    box(0.36, 0.05, 3.1, wood, -1.52, 1.43, 0, B, 0.015); box(3.3, 0.05, 0.36, wood, 0, 1.43, 1.42, B, 0.015);
    for (const [w, d, x, z, ry] of [[3.0, 0, -1.605, 0, -P / 2], [3.2, 0, 0, 1.505, 0]]) texPlane(w, 0.3, Math.round(w * 160), 48, (c, W, H) => { c.fillStyle = '#1a8a8a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, 6); c.fillStyle = '#e8463a'; c.fillRect(0, H - 6, W, 6); }, x, 0.95, z, B, ry);
    // glass guard on the -x side, phone, PA mic, a ledger, a cash-office window
    noCheck(box(0.02, 0.5, 2.0, glassMat(0.15), -1.5, 1.72, -0.3, B, 0)); box(0.03, 0.52, 0.03, M.alu, -1.5, 1.72, 0.7, B, 0.005); box(0.03, 0.52, 0.03, M.alu, -1.5, 1.72, -1.3, B, 0.005);
    { const PH = grp(B, -1.42, 1.455, 0.95, -P / 2 - 0.4); const pb = std('#e8e0cc', { roughness: 0.45 }); box(0.2, 0.06, 0.22, pb, 0, 0.03, 0, PH, 0.02); const hs = grp(PH, 0, 0.08, -0.02); hs.rotation.x = 0.1;
      cyl(0.02, 0.02, 0.2, pb, 0, 0, 0, hs, 8).rotation.x = P / 2; for (const s of [-1, 1]) { const ec = cyl(0.033, 0.03, 0.045, pb, 0, -0.01, s * 0.09, hs, 10); }
      noInk(box(0.12, 0.004, 0.1, std('#d8d0bc'), 0, 0.062, 0.05, PH, 0.002)); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) noInk(box(0.025, 0.006, 0.018, std('#f8f4ea'), -0.03 + i * 0.03, 0.065, 0.02 + j * 0.022, PH, 0.003));
      const cord = []; for (let i = 0; i <= 24; i++) { const u = i / 24; cord.push(V3(0.08 + Math.cos(u * 40) * 0.012, 0.03 - Math.sin(u * P) * 0.05, -0.06 - u * 0.05 + Math.sin(u * 40) * 0.012)); } tube(cord, 0.004, pb, PH, 4); }
    { const MIC = grp(B, -1.38, 1.455, -0.6); cyl(0.04, 0.05, 0.02, M.black, 0, 0.01, 0, MIC, 12); tube([V3(0, 0.02, 0), V3(0.02, 0.15, -0.02), V3(-0.04, 0.26, 0.0)], 0.006, M.chrome, MIC, 5); sph(0.022, M.black, -0.05, 0.27, 0, MIC, 10, 8); }
    { const lg = box(0.24, 0.02, 0.32, std('#1a4a8a', { roughness: 0.7 }), -1.4, 1.465, 0.3, B, 0.004); lg.rotation.y = 0.2; }
    // back: cubbies (cigarettes, film, stamps) and a SERVICE DESK sign; steps at the back (-z side)
    { const CB = grp(B, 1.45, 0.45, 0); box(0.36, 2.3, 2.9, wood, 0, 1.15, 0, CB, 0.02); const rc = rng(93);
      for (let j = 0; j < 6; j++) { box(0.3, 0.025, 2.8, std('#8a5a2a'), -0.05, 0.3 + j * 0.34, 0, CB, 0.004); for (let i = 0; i < 24; i++) inst('pack' + (i + j) % 6, G.candy, cached('pk' + (i + j) % 6, () => std(['#e8302a', '#ffffff', '#2a6ad8', '#ffd23a', '#2aa84a', '#c8a050'][(i + j) % 6], { roughness: 0.45 })), 7.8 + 1.45 - 0.17, 0.45 + 0.3 + j * 0.34 + 0.085, -3.7 - 1.3 + i * 0.113, 0, [1.4, 1.1, 1.3], { ink: 1 }); }
      texPlane(1.6, 0.34, 480, 102, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); ctext(c, 'FILM  -  STAMPS  -  BUS PASS', W / 2, H / 2, W * 0.92, 40, '#c8282a'); }, -0.185, 2.2, 0, CB, -P / 2); }
    // counter faces: teal + wood slat panels, placards, a bell
    for (const [w, x, z, ry] of [[2.9, -1.605, 0, -P / 2], [3.1, 0, 1.505, 0]]) texPlane(w, 0.62, Math.round(w * 200), 124, (c, W, H) => { c.fillStyle = '#c89058'; c.fillRect(0, 0, W, H); for (let i = 0; i < W; i += 26) { c.fillStyle = 'rgba(90,50,20,.35)'; c.fillRect(i, 0, 3, H); c.fillStyle = 'rgba(255,230,190,.18)'; c.fillRect(i + 5, 0, 6, H); } }, x, 0.42, z, B, ry);
    texPlane(0.7, 0.45, 280, 180, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a6ad8'; c.fillRect(0, 0, W, 50); ctext(c, 'MONEY ORDERS', W / 2, 26, W * 0.9, 34, '#ffffff'); ctext(c, '49¢', W / 2, 115, W * 0.6, 90, '#e8302a'); }, -1.612, 1.05, -0.5, B, -P / 2);
    texPlane(0.6, 0.42, 240, 168, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); ctext(c, 'PLEASE', W / 2, 40, W * 0.8, 34, '#1a1a22'); ctext(c, 'RING FOR', W / 2, 88, W * 0.8, 34, '#1a1a22'); ctext(c, 'SERVICE', W / 2, 134, W * 0.8, 38, '#c8282a'); }, 0.6, 1.05, 1.512, B, 0);
    { const bell = sph(0.045, std('#d8a83a', { metalness: 0.85, roughness: 0.25 }), 0.6, 1.47, 1.44, B, 14, 8); bell.scale.y = 0.7; cyl(0.05, 0.05, 0.01, M.black, 0.6, 1.455, 1.44, B, 14); }
    for (let i = 0; i < 2; i++) box(0.9, 0.15 * (i + 1), 0.3, std('#8a6a4a'), 0.6, 0.075 * (i + 1), -1.65 + i * 0.0 - 0.3 * (1 - i), B, 0.01);
    { const SG = grp(B, -0.6, 3.25, 0.6, -P / 4); box(2.8, 0.6, 0.08, teal, 0, 0, 0, SG, 0.02); texPlane(2.7, 0.52, 1080, 208, (c, W, H) => { c.fillStyle = '#1a8a8a'; c.fillRect(0, 0, W, H); otext(c, 'SERVICE DESK', W / 2, H * 0.42, W * 0.9, 112, '#ffffff', '#0a4a4a', 10); ctext(c, 'CHECK CASHING  -  MONEY ORDERS  -  STAMPS', W / 2, H * 0.84, W * 0.86, 30, '#ffd23a', 700); }, 0, 0, 0.045, SG, 0);
      for (const s of [-1, 1]) cyl(0.006, 0.006, CEIL - 3.55, M.chrome, s * 1.2, 0.3 + (CEIL - 3.55) / 2, 0, SG, 6); } }

  // ================= front of store (inside): carts, baskets, gumball machines, SALE stack =================
  for (let i = 0; i < 6; i++) cart(g, -10.6, -0.9 - i * 0.36, P, 1);
  for (let i = 0; i < 4; i++) cart(g, -11.4, -1.2 - i * 0.36, P, 1);
  { const BS = grp(g, -6.4, 0, -0.75); for (let i = 0; i < 6; i++) { const b = makeBasket(null, false, false); b.position.set(0, i * 0.05, 0); b.rotation.y = (i % 2) * 0.05; BS.add(b); } texPlane(0.45, 0.2, 225, 100, (c, W, H) => { c.fillStyle = '#e8302a'; c.fillRect(0, 0, W, H); ctext(c, 'BASKETS', W / 2, H / 2, W * 0.86, 46, '#ffffff'); }, 0, 0.62, 0.17, BS); }
  gumball(g, -5.6, -0.55, 3); gumball(g, -5.15, -0.55, 4);
  { const SS = grp(g, -4.6, 0, -1.3); const cs = cached('case', () => std('#ffffff', { map: canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#e8302a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.fillRect(0, H * 0.62, W, 12); ctext(c, 'COLA', W / 2, H * 0.36, W * 0.7, 56, '#ffffff'); ctext(c, '24 CANS', W / 2, H * 0.84, W * 0.5, 24, '#ffd23a'); }), roughness: 0.5 }));
    const cs2 = cached('case2', () => std('#ffffff', { map: canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#2aa84a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.fillRect(0, H * 0.62, W, 12); ctext(c, 'LEMON LIME', W / 2, H * 0.36, W * 0.8, 50, '#ffffff'); ctext(c, '24 CANS', W / 2, H * 0.84, W * 0.5, 24, '#ffd23a'); }), roughness: 0.5 }));
    const cg = new RoundedBoxGeometry(0.42, 0.13, 0.28, 1, 0.01); for (let L = 0; L < 6; L++) for (let i = 0; i < 4 - Math.floor(L / 2); i++) for (let j = 0; j < 3; j++) inst('case' + ((L + j) % 2), cg, (L + j) % 2 ? cs2 : cs, -4.6 + (i - (3 - Math.floor(L / 2)) / 2) * 0.43, 0.065 + L * 0.13, -1.3 + (j - 1) * 0.29, 0, 1, { ink: 1.6, shadow: true });
    { const Sg = grp(SS, 0, 1.1, 0); rod([0, -0.3, -0.3], [0, 0.6, -0.3], 0.01, M.chrome, Sg, 5); texPlane(0.9, 0.5, 360, 200, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8302a'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * P * 2, rad = i % 2 ? 96 : 112; c.lineTo(W / 2 + Math.cos(a) * rad * 1.6, H / 2 + Math.sin(a) * rad * 0.85); } c.fill(); ctext(c, 'SALE!', W / 2, H * 0.4, W * 0.6, 80, '#ffffff'); ctext(c, '$3.99', W / 2, H * 0.72, W * 0.5, 50, '#ffd23a'); }, 0, 0.75, -0.28, Sg); } }

  // ================= storefront: glass, mullions, automatic doors, posters =================
  { const al = M.alu, TOP = 3.05, DX0 = -9, DX1 = -7;
    box(X1 - X0, 0.08, 0.14, al, 0, TOP, ZF, g, 0.01); box(X1 - X0, 0.32, 0.12, al, 0, 0.16, ZF, g, 0.01); box(X1 - X0, 0.06, 0.12, al, 0, 2.4, ZF, g, 0.01);
    for (let xx = X0; xx <= X1 + 0.01; xx += 2.0) { if (xx > DX0 - 0.05 && xx < DX1 + 0.05) continue; box(0.1, TOP, 0.14, al, xx, TOP / 2, ZF, g, 0.01); }
    const gm = glassMat(0.06, '#d8f0ff'); for (const [a, b] of [[X0, DX0], [DX1, X1]]) noCheck(plane(b - a, TOP - 0.32, gm, (a + b) / 2, (TOP + 0.32) / 2, ZF + 0.01, g)).renderOrder = 2;
    noCheck(plane(DX1 - DX0, TOP - 2.4, gm, (DX0 + DX1) / 2, (TOP + 2.4) / 2, ZF + 0.01, g)).renderOrder = 2;
    // automatic sliding doors: header with the sensor, two leaves that slide behind fixed side panes
    box(2.4, 0.36, 0.3, al, -8, 2.55, ZF + 0.02, g, 0.02); for (const xx of [DX0, DX1]) box(0.12, 2.4, 0.18, al, xx, 1.2, ZF, g, 0.01);
    { const sen = box(0.36, 0.1, 0.12, std('#2a2a30', { roughness: 0.4 }), -8, 2.33, ZF - 0.14, g, 0.02); const led = liveGlow('#ff3a2a', 1.6); U.sensorLed = led; noInk(sph(0.018, led, -7.88, 2.3, ZF - 0.205, g, 8, 6)); }
    U.doorLeaves = []; for (const s of [-1, 1]) { const Lf = grp(g, -8 + s * 0.5, 0, ZF - 0.04); 
      for (const [w, h, x, y] of [[1.0, 0.07, 0, 0.06], [1.0, 0.07, 0, 2.28], [0.07, 2.3, -0.465, 1.17], [0.07, 2.3, 0.465, 1.17], [0.94, 0.18, 0, 0.2]]) box(w, h, 0.06, al, x, y, 0, Lf, 0.01);
      noCheck(plane(0.9, 2.1, glassMat(0.1, '#d8f0ff'), 0, 1.2, 0.0, Lf)); noCheck(plane(0.9, 2.1, glassMat(0.0, '#d8f0ff'), 0, 1.2, 0.0, Lf));
      texPlane(0.4, 0.4, 200, 200, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(W / 2, H / 2, 96, 0, 7); c.fill(); c.fillStyle = '#1a1a22'; c.font = '800 34px Poppins'; ctext(c, 'AUTOMATIC', W / 2, H * 0.42, W * 0.8, 30, '#1a1a22'); ctext(c, 'DOOR', W / 2, H * 0.6, W * 0.6, 34, '#1a1a22'); }, 0, 1.35, -0.035, Lf, P).material.transparent = true;
      Lf.children[Lf.children.length - 1].material.alphaTest = 0.1; U.doorLeaves.push({ g: Lf, s, x0: -8 + s * 0.5 }); }
    U.doors = (k) => { k = Math.max(0, Math.min(1, k)); for (const d of U.doorLeaves) d.g.position.x = d.x0 + d.s * k * 0.95; };
    // mats (inside + outside)
    noInk(box(2.2, 0.02, 1.4, std('#3a3a44', { roughness: 1 }), -8, 0.01, -0.8, g, 0.01)).castShadow = false; noInk(box(2.2, 0.02, 1.2, std('#3a3a44', { roughness: 1 }), -8, 0.01, 0.8, g, 0.01)).castShadow = false;
    texPlane(1.6, 0.5, 400, 125, (c, W, H) => { c.fillStyle = '#3a3a44'; c.fillRect(0, 0, W, H); ctext(c, 'WELCOME', W / 2, H / 2, W * 0.8, 70, '#ffd23a'); }, -8, 0.022, -0.8, g, 0).rotation.x = -P / 2;
    // window posters high on the glass, double sided (inside text reads correctly)
    const POST = [[-11.0, ['DOUBLE', 'COUPONS', 'EVERY WED'], '#e8302a', '#ffffff'], [-4.6, ['CHICKEN', '79¢', 'LB'], '#ffd23a', '#e8302a'], [-1.4, ['FRESH', 'STRAWBERRIES', '99¢ BASKET'], '#ffffff', '#e8302a'], [4.2, ['WE ACCEPT', 'FOOD', 'COUPONS'], '#2a6ad8', '#ffffff'], [10.2, ['GRAND', 'SALE', 'THIS WEEK'], '#2aa84a', '#ffffff']];
    for (const [px, L, bg, fg] of POST) { const t = canvasTex(400, 300, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(12, 12, W - 24, H - 24); L.forEach((s, i) => ctext(c, s, W / 2, 70 + i * 82, W * 0.84, i === 1 ? 86 : 50, fg)); });
      for (const s of [-1, 1]) noCheck(plane(1.2, 0.9, std('#ffffff', { map: t, roughness: 0.6 }), px, 2.0, ZF + s * 0.03, g, s > 0 ? 0 : P)); } }

  // ================= outside: sidewalk, canopy, car park, cars, palms, poles, street =================
  { const O = grp(g); const conc = texM(T.conc, { roughness: 0.8 }), paint = std('#f4f4ee', { roughness: 0.5 }), stucco = std('#f4e8d8', { roughness: 0.85 });
    const asp = add(new THREE.Mesh(new THREE.PlaneGeometry(320, 320), texM(T.asph, { roughness: 0.8 })), 0, -0.14, 100, O); asp.rotation.x = -P / 2; asp.castShadow = false; noCheck(asp);
    const sw = box(40, 0.14, 4.0, conc, 0, -0.07, 2.0, O, 0); sw.castShadow = false; sw.userData.noInk = true; noInk(box(40, 0.15, 0.18, std('#e8e4dc'), 0, -0.068, 4.0, O, 0.02)).castShadow = false;
    // exterior wall band and canopy (underside y 3.6), columns at z 3.4
    box(40, 2.2, 0.3, stucco, 0, 4.3, ZF + 0.2, O, 0.02).castShadow = false; box(40, 0.24, 3.8, std('#fbf4ec', { roughness: 0.8 }), 0, 3.68, 1.9, O, 0.02).castShadow = false; box(40, 0.8, 0.25, std('#ff8a3a', { roughness: 0.6 }), 0, 3.95, 3.8, O, 0.02).castShadow = false;
    box(40.2, 0.1, 0.3, std('#1a8a8a', { roughness: 0.5 }), 0, 3.6, 3.82, O, 0.02);
    for (let xx = -18; xx <= 18; xx += 4) { if (Math.abs(xx + 8) < 1.5) continue; box(0.4, 3.6, 0.4, stucco, xx, 1.8, 3.4, O, 0.04); box(0.52, 0.18, 0.52, std('#1a8a8a'), xx, 0.09, 3.4, O, 0.03); }
    for (let xx = -16; xx <= 16; xx += 4) noShadow(noInk(cyl(0.14, 0.14, 0.02, glowMat('#fff4dc', 1.4), xx, 3.555, 1.8, O, 14)));
    // cart corral, ice chest, newspaper boxes by the door
    { const CC = grp(O, -3.5, -0.14, 9.0); for (const s of [-1, 1]) rod([s * 0.5, 0.9, -1.6], [s * 0.5, 0.9, 1.6], 0.03, M.chrome, CC, 8); for (const [x, z] of [[-0.5, -1.6], [0.5, -1.6], [-0.5, 1.6], [0.5, 1.6], [-0.5, 0], [0.5, 0]]) rod([x, 0, z], [x, 0.9, z], 0.03, M.chrome, CC, 8); texPlane(0.9, 0.3, 270, 90, (c, W, H) => { c.fillStyle = '#1a8a8a'; c.fillRect(0, 0, W, H); ctext(c, 'CART RETURN', W / 2, H / 2, W * 0.9, 44, '#ffffff'); }, 0, 1.15, -1.62, CC, P);
      for (let i = 0; i < 3; i++) cart(CC, 0, 0.6 - i * 0.36, P).position.y = 0; }
    { const IC = grp(O, -11.5, 0, 1.4); box(1.6, 1.1, 0.8, std('#f8f8f4', { roughness: 0.3 }), 0, 0.55, 0, IC, 0.04); texPlane(1.4, 0.5, 420, 150, (c, W, H) => { c.fillStyle = '#2a8ad8'; c.fillRect(0, 0, W, H); otext(c, 'ICE', W / 2, H / 2, W * 0.5, 110, '#ffffff', '#0a4a8a', 10); }, 0, 0.62, 0.405, IC); }
    for (const [nx, col] of [[-5.6, '#2a6ad8'], [-5.0, '#e8302a'], [-4.4, '#ffd23a']]) { const NB = grp(O, nx, 0, 1.0); box(0.48, 0.9, 0.42, std(col, { roughness: 0.4 }), 0, 0.55, 0, NB, 0.03); for (const s of [-1, 1]) rod([s * 0.18, 0, 0], [s * 0.18, 0.1, 0], 0.02, M.black, NB, 5); noInk(box(0.36, 0.26, 0.01, glassMat(0.3), 0, 0.72, 0.215, NB, 0)); }
    // painted bays, two rows of parked cars, cart, light poles
    { const L = []; for (let i = -10; i <= 10; i++) { L.push(boxG(0.12, 0.01, 5.0, 1.35 + i * 2.7, -0.135, 9.5)); L.push(boxG(0.12, 0.01, 5.0, 1.35 + i * 2.7, -0.135, 15.5)); } L.push(boxG(56, 0.01, 0.12, 0, -0.135, 12.5)); merged(L, paint, O).castShadow = false;
      const fire = noInk(box(12, 0.012, 0.18, std('#e8302a', { roughness: 0.5 }), 0, -0.134, 4.3, O, 0)); fire.castShadow = false; }
    const CARS = [[-9.45, 9.5, P, '#c8202a'], [-6.75, 9.5, P, '#f0ece0', { wagon: true }], [-1.35, 9.5, P, '#1a8aa8'], [1.35, 9.5, P, '#e8c88a'], [6.75, 9.5, P, '#2a3a8a'], [9.45, 9.5, P, '#f4f4f0'], [12.15, 9.5, P, '#8a1a2a'],
      [-12.15, 15.5, 0, '#e8e0cc', { wagon: true }], [-4.05, 15.5, 0, '#3a8a3a'], [-1.35, 15.5, 0, '#ff8a2a'], [4.05, 15.5, 0, '#a8b0bc'], [9.45, 15.5, 0, '#1a1a2a'], [14.85, 15.5, 0, '#e83a6a']];
    U.cars = CARS.map(([x, z, ry, c, o]) => car(O, x, z, ry, c, o || {}));
    cart(O, 4.6, 7.0, 0.6);
    for (const px of [-14, 0, 14]) { const LP = grp(O, px, -0.14, 12.5); cyl(0.3, 0.34, 0.6, M.alu, 0, 0.3, 0, LP, 12); cyl(0.09, 0.12, 9, std('#8a92a0', { metalness: 0.5, roughness: 0.4 }), 0, 4.5, 0, LP, 10); for (const s of [-1, 1]) { rod([0, 8.8, 0], [s * 1.2, 8.95, 0], 0.05, M.alu, LP, 6); box(0.7, 0.16, 0.4, M.alu, s * 1.45, 8.95, 0, LP, 0.03); } }
    // planter islands with LA palms; the tall skinny fan palms line the street
    for (const [px, pz] of [[-17.5, 12.5], [17.5, 12.5]]) { box(2.0, 0.3, 6.0, conc, px, 0.01, pz, O, 0.05).castShadow = false; noInk(box(1.8, 0.32, 5.8, std('#5a4a3a', { roughness: 1 }), px, 0.02, pz, O, 0.04)); for (let i = 0; i < 6; i++) sph(0.35, std(['#2a8a3a', '#3a9a4a', '#5aa83a'][i % 3], { roughness: 0.9, flatShading: true }), px + ((i * 37) % 10 - 5) / 10, 0.3, pz - 2.2 + i * 0.9, O, 8, 6); palm(O, px, pz - 1.2, 6.5, 10 + px); palm(O, px, pz + 1.6, 7.5, 20 + px); }
    { const st = box(120, 0.01, 12, std('#4a4c56', { roughness: 0.85 }), 0, -0.135, 26, O, 0); st.castShadow = false; st.userData.noInk = true; for (let xx = -60; xx < 60; xx += 6) noInk(box(3, 0.012, 0.14, paint, xx, -0.13, 26, O, 0)).castShadow = false; noInk(box(120, 0.15, 3, conc, 0, -0.07, 20.5, O, 0.02)).castShadow = false; noInk(box(120, 0.15, 3, conc, 0, -0.07, 33.5, O, 0.02)).castShadow = false; }
    for (let i = 0; i < 9; i++) palm(O, -40 + i * 10 + (i % 2) * 3, 20.6, 15 + (i * 7) % 5, 40 + i, true);
    for (let i = 0; i < 9; i++) palm(O, -36 + i * 9.5, 34, 16 + (i * 5) % 6, 60 + i, true);
    // across the street: a strip of low shops (pastel stucco) with flat signs
    for (let i = 0; i < 6; i++) { const sx = -30 + i * 12; const S = grp(O, sx, 0, 44); box(11.6, 4.2, 6, std(['#f8d8c0', '#d8f0e8', '#fff0c8', '#e8d8f8', '#f8e0e0', '#d8e8f8'][i], { roughness: 0.85 }), 0, 2.1, 0, S, 0.03).castShadow = false; box(11.6, 0.9, 0.2, std(['#e8302a', '#1a8a8a', '#2a6ad8', '#ff8a2a', '#8a4ad8', '#2aa84a'][i]), 0, 3.7, -3.1, S, 0.02);
      noInk(box(9, 2.0, 0.1, std('#3a5a7a', { roughness: 0.1, metalness: 0.4 }), 0, 1.3, -3.05, S, 0)); texPlane(8, 0.7, 640, 56, (c, W, H) => { c.fillStyle = ['#e8302a', '#1a8a8a', '#2a6ad8', '#ff8a2a', '#8a4ad8', '#2aa84a'][i]; c.fillRect(0, 0, W, H); ctext(c, ['DONUTS', 'DRY CLEAN', 'VIDEO RENTAL', 'TACOS', 'PHOTO 1 HOUR', 'PHARMACY'][i], W / 2, H / 2, W * 0.8, 44, '#ffffff'); }, 0, 3.7, -3.21, S, P); } }

  // ================= painted LA backdrop =================
  { const RAD = 140, HT = 80; const bd = liveScreen(1, 1, 8192, 1024, (x, W, H) => drawLA(x, W, H, 5)); const mat = new THREE.MeshBasicMaterial({ map: bd.tex, side: THREE.BackSide, fog: false });
    bd.mesh.material = mat; bd.mesh.geometry.dispose(); bd.mesh.geometry = new THREE.CylinderGeometry(RAD, RAD, HT, 128, 1, true); bd.tex.wrapS = THREE.RepeatWrapping; bd.tex.repeat.x = -2; bd.tex.offset.x = 1;
    bd.mesh.position.set(0, HT / 2 - 0.86 * 0 - 11, 20); bd.mesh.castShadow = false; bd.mesh.receiveShadow = false; g.add(bd.mesh); U.backdrop = bd; }

  // ================= lights (interior fluorescent fill) =================
  for (const [lx, lz, k] of [[-1.8, -4.6, 7], [2.2, -4.0, 5], [-6.5, -3.0, 6], [7.6, -3.0, 6], [-4.4, -14, 6], [-1.2, -19, 5], [7.5, -15, 6], [-8.5, -21, 5]]) pointLight(set, '#fff8ec', k, 13, lx, 3.7, lz, g, 'fixed');

  // ---- instanced meshes, ink, big meshes cast no shadow
  flushInst(g);
  ink(g, 0.008);
  g.traverse(m => { if (!m.isMesh || !m.geometry || m.userData.ink || m.isInstancedMesh) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, sz = b.max.clone().sub(b.min).multiply(m.scale); if ([sz.x, sz.y, sz.z].filter(v => Math.abs(v) > 2.6).length >= 2) m.castShadow = false; });

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const loc = (o, v = V3(0, 0, 0)) => g.worldToLocal(o.localToWorld(v.clone()));
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  const rd = loc(U.register.mesh), rn = loc(U.register.mesh, V3(0, 0, 1)).sub(rd).normalize();
  U.anchors = {
    cashier: [0.88, 0, -4.95, -P / 2], customer: [-0.92, 0, -5.1, P / 2], bagger: [-0.6, 0, -3.25, P + 0.3],
    tacklers: [[-1.25, 0, -5.85, 0.4], [-0.78, 0, -4.3, P - 0.3]], tackleFloor: [-0.9, 0, -5.1, P / 2],
    agentsEnter: [[-8.35, 0, 1.4, P], [-7.65, 0, 2.3, P]], doorIn: [-8.0, 0, -1.2, P],
    agentStops: [[1.9, 0, -2.0, face(1.9, -2.0, -0.92, -5.1)], [3.0, 0, -2.75, face(3.0, -2.75, -0.92, -5.1)]],
    aisleWalk: [[-1.2, 0, -21.5, 0], [-1.2, 0, -11.6, 0]],
    shoppers: [[-4.52, 0, -5.4, P / 2], [6.1, 0, -14.0, -P / 2 + 0.3], [8.7, 0, -11.2, P], [2.55, 0, -14.5, P * 0.9], [-4.4, 0, -12.6, 0.2]],
    cashier1: [-2.72, 0, -4.95, -P / 2], managerBooth: [7.3, 0.45, -3.4, -P / 4],
    register: [+rd.x.toFixed(3), +rd.y.toFixed(3), +rd.z.toFixed(3)], registerNormal: [+rn.x.toFixed(3), +rn.y.toFixed(3), +rn.z.toFixed(3)],
    counterTop: 0.9, beltTop: 0.86, boothFloor: 0.45 };
  const at = (d) => [+(rd.x + rn.x * d).toFixed(3), +(rd.y + rn.y * d + 0.02).toFixed(3), +(rd.z + rn.z * d).toFixed(3)];
  U.cams = {
    wide: { p: [-2.0, 2.6, -0.45], l: [-0.2, 1.0, -5.6], fov: 50 },           // the hero checkout from the front (high): customer, cashier, tackle spots, register, lane lights, aisles beyond
    aisle: { p: [-1.2, 1.55, -9.6], l: [-1.2, 1.3, -21], fov: 48 },           // down aisle 3 (cereal / snacks): a walker coming toward camera
    checkout: { p: [2.7, 1.85, -3.6], l: [-0.1, 1.3, -5.0], fov: 44 },     // from behind the cashier's right: the customer's face, the cashier, register, belt
    register: { p: [+(rd.x + rn.x * 0.62).toFixed(3), +(rd.y + 0.1).toFixed(3), +(rd.z + rn.z * 0.62 + 0.24).toFixed(3)], l: [+rd.x.toFixed(3), +(rd.y - 0.01).toFixed(3), +rd.z.toFixed(3)], fov: 32 },   // INSERT: the customer display
    tackle: { p: [-3.0, 1.55, -2.0], l: [-0.95, 1.0, -5.1], fov: 46 },       // 3/4 side from the front-left: the customer with a tackler either side (faces via face2cam)
    door: { p: [-5.6, 1.7, -5.0], l: [-8.0, 1.35, 0.6], fov: 46 },            // the automatic doors and the sunny car park, agents walking in
    manager: { p: [4.6, 1.75, -0.45], l: [7.3, 1.85, -3.4], fov: 46 },         // the raised booth, manager by the phone
  };
  // tick: belts scroll on open lanes, door sensor blinks, palms sway
  U.beltSpeed = 0.35;
  U.tick = (t = 0) => { for (const b of U.belts) if (b.on) b.map.offset.y = -(t * U.beltSpeed) % 1;
    U.sensorLed.emissiveIntensity = 0.6 + 1.4 * (Math.sin(t * 5) > 0 ? 1 : 0);
    for (const pm of M_PALMS) { pm.C.rotation.z = Math.sin(t * 0.6 + pm.ph) * 0.025; pm.C.rotation.x = Math.sin(t * 0.47 + pm.ph * 1.3) * 0.02; } };
  const M_PALMS = M.palms; U.palms = M_PALMS; U.tick(0); U.doors(0);
  M = null;
  return g; }
