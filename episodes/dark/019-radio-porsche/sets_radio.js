// Set for dark story 019 "Radio Porsche" (007/009/011/013-018 sticky family): the HOME set. Los Angeles, Friday 1 June
// 1990, late afternoon: a pop radio station, "HIT 102 FM" (generic, no real logos), running a call-in contest: when the
// song plays, caller 102 wins the red sports car parked out front. Bright, saturated 1990 pop-radio colours.
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
// ON-AIR STUDIO x -3.5 .. 3.5, z -3 .. 3, ceiling 3.0: purple confetti carpet, royal-blue walls with a navy wainscot, hot
//   pink chair rail and a Memphis band, wedge-foam panels (teal, magenta, violet, yellow), white ceiling with light panels.
//   DJ CONSOLE (group centre (-1.0, 0, -1.15), the DJ sits at z -2.0 facing +z): wraparound desk, tilted 12-channel mixer
//   (chunky fader caps, knobs, lit buttons), meter bridge with two VU meters (needles move in tick) and LED ladders,
//   a turntable and two CD players on the left wing, a cart-machine stack and the CRT MONITOR (U.monitor) on the right
//   wing, headphones, a mug, the boom-arm MIC with a red windscreen and a "102" mic flag. Front fascia faces +z with the
//   HIT 102 FM logo. BACK WALL (z -3): the big ON AIR light box above the DJ (y 2.2), a broadcast clock, CD rack
//   (instanced spines), cart rack, hanging monitor speakers, gold records, foam. LEFT WALL (x -3.5): HIT 102 neon,
//   posters, a gold-record row. RIGHT WALL (x 3.5): the STUDIO WINDOW (z -2.5 .. 0.5, y 0.95 .. 2.2) into the producer room.
// PRODUCER ROOM x 3.5 .. 7.5, z -3 .. 1.0: tangerine walls. PRODUCER DESK along the back wall (top 0.76, x 3.9 .. 7.3, z
//   -2.9 .. -2.12) with the multi-line DESK PHONE (U.phone, handset U.handset on its cradle), rolodex, papers, a second
//   CRT. THE CALL BOARD on the back wall above the desk: a 24-line lamp panel (6 x 4, centre (5.6, 1.45, -2.86)), and
//   above it the big CALLER COUNTER screen (1.5 x 0.84 m, centre (5.6, 2.34), 1280 x 720 canvas). A punch-down block and
//   cable loom at the right of the board, contest poster, whiteboard, clock, filing cabinet.
// LOBBY z 3 .. 5.5 (terrazzo, reception desk, couch, plant) behind a glass storefront at z 5.5 with the LOBBY DOOR (x 0.6 .. 2.2).
// OUTSIDE (+z): pastel stucco facade (x -3.85 .. 7.85, parapet 4.8) with the HIT 102 FM sign box, teal awning, a lattice
//   radio mast with a red beacon on the roof; sidewalk z 5.6 .. 7.4 (top 0.15) with planters; car park; street at z 24;
//   palms; a painted LA hills backdrop. THE PRIZE CAR: a red 1990 wedge-nose sports coupe (raised pop-up headlights,
//   phone-dial wheels, no badges) on a red carpet at (1.0, 0, 10.6), ry -0.2 (nose toward +x, a little toward camera),
//   a giant gold bow on the roof, brass stanchions with velvet rope, and a WINNER! banner on two poles behind it with
//   balloon bunches.
// Builder adds one child Group to `set`; userData (U):
//   counter = liveScreen (1280 x 720, unlit, toneMapped false): draw with drawCounter(ctx, 1280, 720, {...}) then
//     tex.needsUpdate = true.  monitor = liveScreen (640 x 480) on the DJ's CRT: drawPlaylist(ctx, 640, 480, {...}).
//   lines(states, t): states = 24 values 0 dark, 1 ringing (blinking yellow), 2 taken (steady red); t for the blink
//     (defaults to the last tick time). lamps: the 24 lamp meshes (row-major, line 1 top-left).
//   onAir(k): 0 off .. 1 lit.  prizeCar, bow (on the car roof), banner, phone, handset, mic, console, board.
//   tick(t): VU needles, turntable, balloons, palms sway, mast beacon, ringing lamps blink (deterministic in t).
//   anchors, cams (set-local, cams[name] = { p, l, fov }).
// Exports: buildRadio, drawCounter, drawPlaylist, PLAYLIST, CONTEST_SONG, LIGHTS, GLOWS.
// Suggested ENV presets (page ENV objects, same shape as 018's):
//   studio: { sky: 0, hemi: ['#f4f0ff', '#8a6aa8', 1.7], sun: ['#fff2dc', 1.6], fill: 0.55, exp: 1.0, env: 0.8, lamps: 1, sunEl: 40, fog: ['#e8e0f0', 40, 300], bloom: 0.34 }
//   radioOut: { sky: 1, top: '#3a86e8', mid: '#8cc8f4', horizon: '#ffe0b4', glow: '#ffd090', fog: ['#f4dcc4', 80, 700], hemi: ['#e0ecff', '#b08a6a', 1.6], sun: ['#ffdcaa', 3.2], fill: 0.6, exp: 1.08, sunDir: V(0.55, 0.22, -0.8), env: 0.9, lamps: 0, sunEl: 28, sunYaw: 18, bloom: 0.3 }
//   (studio scenes keep the sky dome off. Outside: the facade faces +z, so keep the page's sun yaw small (~18 deg off the
//   camera azimuth, per-shot sunYaw) or the facade goes grazing-lit and dull.)
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addInk, inkMaterial } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 - 017) ----------------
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
const fitText = (x, t, maxW, fs, wt = 800) => { x.font = `${wt} ${fs}px Poppins`; while (x.measureText(t).width > maxW && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px Poppins`; } return fs; };
const ctext = (x, t, cx, cy, maxW, fs, col, wt = 800) => { x.fillStyle = col; fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const ltext = (x, t, X, cy, maxW, fs, col, wt = 800) => { x.fillStyle = col; fitText(x, t, maxW, fs, wt); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(t, X, cy); x.textBaseline = 'alphabetic'; };
const otext = (x, t, cx, cy, maxW, fs, col, oc, ow, wt = 800) => { fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = oc; x.lineWidth = ow; x.strokeText(t, cx, cy); x.fillStyle = col; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
// neon text: a soft coloured glow, a saturated tube, a pale core
const ntext = (x, t, cx, cy, maxW, fs, col, core = '#ffffff') => { fitText(x, t, maxW, fs); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.shadowColor = col; x.shadowBlur = fs * 0.35; x.strokeStyle = col; x.lineWidth = fs * 0.13; x.strokeText(t, cx, cy); x.shadowBlur = fs * 0.15; x.strokeText(t, cx, cy);
  x.shadowBlur = 0; x.strokeStyle = core; x.lineWidth = fs * 0.045; x.strokeText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const cat = (a, b, sag, n = 16) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push(V3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); } return out; };
function segGeo(a, b, r0, r1 = r0, n = 6) { const d = b.clone().sub(a), L = Math.max(1e-4, d.length()); const g = new THREE.CylinderGeometry(r1, r0, L, n, 1); g.translate(0, L / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()); g.applyMatrix4(new THREE.Matrix4().compose(a, q, V3(1, 1, 1))); return g; }
function boxG(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z); return g; }
function merged(geos, mat, p, x = 0, y = 0, z = 0) { const m = add(new THREE.Mesh(mergeGeometries(geos), mat), x, y, z, p); geos.forEach(g => g.dispose()); return m; }
const rod = (a, b, r, mat, p, n = 8) => add(new THREE.Mesh(segGeo(V3(...a), V3(...b), r, r, n), mat), 0, 0, 0, p);
const tube = (pts, r, mat, p, n = 6) => add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, r, n), mat), 0, 0, 0, p);
// a flat quad from 4 points (glass panes)
function quad(a, b, c, d, mat, p) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); const m = add(new THREE.Mesh(g, mat), 0, 0, 0, p); m.castShadow = false; return m; }
// extrude a side profile (points [z, y]) across x from x0 to x0 + depth
function extrudeX(pts, x0, depth, mat, p, bevel = 0) { const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
  const b = Math.min(bevel, depth / 2.2); const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 2, curveSegments: 4 });
  g.rotateY(-P / 2); g.translate(x0 + depth - b, 0, 0); return add(new THREE.Mesh(g, mat), 0, 0, 0, p); }
const halo = (p, x, y, z, col, s, op = 0.5) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.haloTex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); sp.userData.noDepth = sp.userData.noCheck = true; p.add(sp); return sp; };
const glassMat = (op = 0.12, col = '#bfe0ff') => { const m = new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, roughness: 0.04, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide }); return m; };

// ---------------- painted textures ----------------
function asphaltTex(seed = 3) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#4a4e62'; x.fillRect(0, 0, W, H);
    K.blotch(x, W, H, r, 90, ['rgb(30,32,48)', 'rgb(110,112,130)', 'rgb(70,60,90)'], 0.05, 0.12, 20, 90);
    for (let i = 0; i < 5000; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(20,20,30,.35)' : 'rgba(190,190,205,.28)'; const s = 1 + r() * 2; x.fillRect(r() * W, r() * H, s, s); hx.fillStyle = v < 0.5 ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.3)'; hx.fillRect(r() * W, r() * H, 2, 2); }
    x.strokeStyle = 'rgba(25,25,35,.55)'; hx.strokeStyle = '#303030'; x.lineWidth = hx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { let px = r() * W, py = r() * H; x.beginPath(); hx.beginPath(); x.moveTo(px, py); hx.moveTo(px, py); for (let j = 0; j < 9; j++) { px += (r() - 0.5) * 50; py += (r() - 0.3) * 40; x.lineTo(px, py); hx.lineTo(px, py); } x.stroke(); hx.stroke(); }
    for (let i = 0; i < 3; i++) { const cx = r() * W, cy = r() * H, g = x.createRadialGradient(cx, cy, 0, cx, cy, 40 + r() * 30); g.addColorStop(0, 'rgba(20,18,30,.35)'); g.addColorStop(1, 'rgba(20,18,30,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } }, { strength: 1.2 }); }
function concreteTex(seed = 33, base = '#c8c2ba') {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 80, ['rgb(120,115,110)', 'rgb(255,255,255)'], 0.04, 0.1, 20, 90);
    x.strokeStyle = 'rgba(90,85,80,.6)'; hx.strokeStyle = '#202020'; x.lineWidth = hx.lineWidth = 3; for (let i = 0; i <= 2; i++) { for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, i * H / 2); c.lineTo(W, i * H / 2); c.stroke(); c.beginPath(); c.moveTo(i * W / 2, 0); c.lineTo(i * W / 2, H); c.stroke(); } }
    for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,55,50'},.18)`; x.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 1.0 }); }
function stuccoTex(base, seed = 7) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 60, ['rgb(255,255,255)', 'rgb(120,100,110)'], 0.03, 0.07, 30, 110);
    for (let i = 0; i < 9000; i++) { const v = r(); hx.fillStyle = v < 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'; hx.fillRect(r() * W, r() * H, 2 + r() * 2, 2 + r() * 2); } }, { strength: 0.9 }); }
function tileTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(12); x.fillStyle = '#c8c0b4'; x.fillRect(0, 0, W, H); hx.fillStyle = '#404040'; hx.fillRect(0, 0, W, H);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = shade('#f4ece0', 0.95 + r() * 0.08); x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(i * 128 + 8, j * 128 + 8, 60, 6); hx.fillStyle = '#c0c0c0'; hx.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } }, { strength: 1.0 }); }
function haloTex() { return canvasTex(128, 128, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.55)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); }); }
// palm frond: leaflets combed off a spine (alpha), u across, v along the frond
function frondTex() { return canvasTex(256, 512, (c, W, H) => { c.clearRect(0, 0, W, H); const r = rng(44);
  for (let i = 0; i < 46; i++) { const v = 20 + i * (H - 40) / 46, len = W * 0.5 * Math.sin(Math.min(1, (i + 2) / 46) * P) ** 0.7; for (const s of [-1, 1]) { const g = c.createLinearGradient(W / 2, v, W / 2 + s * len, v + 40);
    g.addColorStop(0, '#2e8a3a'); g.addColorStop(1, r() < 0.3 ? '#7ac24a' : '#4aaa3e'); c.strokeStyle = g; c.lineWidth = 7 + r() * 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2, v); c.quadraticCurveTo(W / 2 + s * len * 0.5, v + 8, W / 2 + s * len, v + 38 + r() * 10); c.stroke(); } }
  c.strokeStyle = '#c8b468'; c.lineWidth = 7; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); }); }

// ---------------- radio helpers ----------------
// ink hull for an InstancedMesh (shares its instance matrices)
function inkInst(im, w = 0.006) { const k = new THREE.InstancedMesh(im.geometry, inkMaterial(THREE, w), im.count); k.instanceMatrix = im.instanceMatrix; k.userData.noInk = true; k.userData.ink = true; k.castShadow = false; k.frustumCulled = false; im.add(k); im.userData.noInk = true; return k; }
// a box whose UVs are in world metres / tile (textures tile evenly on any size)
function wbox(w, h, d, mat, x, y, z, p, tile = 1) { const gg = new THREE.BoxGeometry(w, h, d); const uv = gg.attributes.uv, pos = gg.attributes.position, nrm = gg.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const X = pos.getX(i) + x, Y = pos.getY(i) + y, Z = pos.getZ(i) + z;
    if (nx > 0.5) uv.setXY(i, Z / tile, Y / tile); else if (ny > 0.5) uv.setXY(i, X / tile, Z / tile); else uv.setXY(i, X / tile, Y / tile); }
  const m = add(new THREE.Mesh(gg, mat), x, y, z, p); return m; }
// an axis-aligned wall with rectangular holes: axis 'x' runs along x at z = c, 'z' runs along z at x = c; holes [a0, a1, y0, y1]
function wallSeg(p, axis, c, a0, a1, y0, y1, th, mat, holes = [], tile = 0) { const pcs = []; let cur = a0;
  for (const [h0, h1, hy0, hy1] of [...holes].sort((a, b) => a[0] - b[0])) { if (h0 > cur) pcs.push([cur, h0, y0, y1]); if (hy0 > y0) pcs.push([h0, h1, y0, Math.min(y1, hy0)]); if (hy1 < y1) pcs.push([h0, h1, Math.max(y0, hy1), y1]); cur = h1; }
  if (cur < a1) pcs.push([cur, a1, y0, y1]);
  return pcs.map(([b0, b1, z0, z1]) => { const L = b1 - b0, hg = z1 - z0; const m = axis === 'x' ? (tile ? wbox(L, hg, th, mat, (b0 + b1) / 2, (z0 + z1) / 2, c, p, tile) : box(L, hg, th, mat, (b0 + b1) / 2, (z0 + z1) / 2, c, p, 0)) : (tile ? wbox(th, hg, L, mat, c, (z0 + z1) / 2, (b0 + b1) / 2, p, tile) : box(th, hg, L, mat, c, (z0 + z1) / 2, (b0 + b1) / 2, p, 0)); m.castShadow = false; return m; }); }
// instanced boxes: items = [[x, y, z, ry, sx, sy, sz, colour?], ...] (unit box scaled)
function instBoxes(p, items, mat, r = 0, w = 0.005) { const geo = r ? new RoundedBoxGeometry(1, 1, 1, 2, r) : new THREE.BoxGeometry(1, 1, 1); const im = new THREE.InstancedMesh(geo, mat, items.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(); let hasCol = false;
  items.forEach(([x, y, z, ry, sx, sy, sz, c], i) => { e.set(0, ry || 0, 0); q.setFromEuler(e); m4.compose(V3(x, y, z), q, V3(sx, sy, sz)); im.setMatrixAt(i, m4); if (c) { im.setColorAt(i, col.set(c)); hasCol = true; } });
  if (hasCol && im.instanceColor) im.instanceColor.needsUpdate = true; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; p.add(im); if (w) inkInst(im, w); else im.userData.noInk = true; return im; }

// ---------------- radio textures ----------------
function foamTex() { return K.paint(THREE, 256, 256, (x, hx, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); const q = W / 2, n = 6;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const vert = (i + j) % 2 === 0;
    for (let k = 0; k < n; k++) { const a = k * q / n, X0 = i * q + (vert ? a : 0), Y0 = j * q + (vert ? 0 : a), w = vert ? q / n : q, h = vert ? q : q / n;
      const g = vert ? x.createLinearGradient(X0, 0, X0 + w, 0) : x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, '#7a7a7a'); g.addColorStop(0.42, '#ffffff'); g.addColorStop(0.58, '#ececec'); g.addColorStop(1, '#6a6a6a'); x.fillStyle = g; x.fillRect(X0, Y0, w, h);
      const gh = vert ? hx.createLinearGradient(X0, 0, X0 + w, 0) : hx.createLinearGradient(0, Y0, 0, Y0 + h); gh.addColorStop(0, '#202020'); gh.addColorStop(0.5, '#ffffff'); gh.addColorStop(1, '#202020'); hx.fillStyle = gh; hx.fillRect(X0, Y0, w, h); } }
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 4; x.strokeRect(2, 2, W - 4, H - 4); }, { strength: 1.4 }); }
function carpetTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(21); x.fillStyle = '#43307e'; x.fillRect(0, 0, W, H);
  K.blotch(x, W, H, r, 60, ['rgb(30,20,70)', 'rgb(100,80,170)'], 0.05, 0.1, 20, 80); const cols = ['#1ad8c8', '#ff3aa8', '#ffd21a', '#9a6aff'];
  for (let i = 0; i < 150; i++) { const c = cols[i % 4], X = r() * W, Y = r() * H, a = r() * 6.28, k = Math.floor(r() * 3); x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = c; x.strokeStyle = c; x.lineWidth = 4; x.lineCap = 'round';
    if (k === 0) { x.beginPath(); x.moveTo(-12, 0); x.quadraticCurveTo(-6, -10, 0, 0); x.quadraticCurveTo(6, 10, 12, 0); x.stroke(); } else if (k === 1) { x.beginPath(); x.moveTo(0, -7); x.lineTo(7, 6); x.lineTo(-7, 6); x.closePath(); x.fill(); } else { x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fill(); } x.restore(); }
  for (let i = 0; i < 9000; i++) { hx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.25)'; hx.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 0.8 }); }
function terrazzoTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(17); x.fillStyle = '#f2ece4'; x.fillRect(0, 0, W, H); const cols = ['#ff7aa8', '#2ac8c8', '#ffc83a', '#8a8a9a', '#3a3a4a'];
  for (let i = 0; i < 700; i++) { x.fillStyle = cols[Math.floor(r() * cols.length)]; x.beginPath(); const cx = r() * W, cy = r() * H, s = 2 + r() * 6; x.moveTo(cx, cy - s); x.lineTo(cx + s, cy + r() * s); x.lineTo(cx - s * r(), cy + s); x.fill(); }
  x.fillStyle = 'rgba(120,110,110,.5)'; x.fillRect(0, 0, W, 3); x.fillRect(0, 0, 3, H); hx.fillStyle = '#303030'; hx.fillRect(0, 0, W, 3); hx.fillRect(0, 0, 3, H); }, { strength: 0.6 }); }
function memphisTex() { return canvasTex(1024, 64, (x, W, H) => { x.fillStyle = '#141428'; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.beginPath(); for (let i = 0; i <= 64; i++) x.lineTo(i * 16, i % 2 ? 14 : 30); x.stroke();
  const cols = ['#ffd21a', '#1ad8c8', '#ff3aa8']; for (let i = 0; i < 40; i++) { x.fillStyle = cols[i % 3]; const cx = 12 + i * 25.4, cy = 46; if (i % 3 === 0) { x.beginPath(); x.arc(cx, cy, 6, 0, 7); x.fill(); } else if (i % 3 === 1) x.fillRect(cx - 5, cy - 5, 10, 10); else { x.beginPath(); x.moveTo(cx, cy - 7); x.lineTo(cx + 7, cy + 6); x.lineTo(cx - 7, cy + 6); x.fill(); } } }); }
function glassBlockTex() { return K.paint(THREE, 256, 256, (x, hx, W, H) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const g = x.createRadialGradient(i * 64 + 32, j * 64 + 32, 4, i * 64 + 32, j * 64 + 32, 40); g.addColorStop(0, '#e8fbff'); g.addColorStop(1, '#8ac8e0'); x.fillStyle = g; x.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2; x.strokeRect(i * 64 + 12, j * 64 + 12, 40, 40); hx.fillStyle = '#d0d0d0'; hx.fillRect(i * 64 + 3, j * 64 + 3, 58, 58); }
  x.fillStyle = '#e8e4dc'; for (let k = 0; k <= 4; k++) { x.fillRect(0, k * 64 - 3, W, 6); x.fillRect(k * 64 - 3, 0, 6, H); } }, { strength: 1.2 }); }

// a framed poster (canvas 512 x 720, front +z)
function posterTex(kind) { return canvasTex(512, 720, (x, W, H) => {
  if (kind === 'summer') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a8a'); g.addColorStop(0.45, '#ff3a8a'); g.addColorStop(0.7, '#ffb21a'); g.addColorStop(1, '#ff6a2a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffe24a'; x.beginPath(); x.arc(W / 2, H * 0.62, 120, P, 0); x.fill(); x.fillStyle = 'rgba(255,60,140,.9)'; for (let i = 0; i < 6; i++) x.fillRect(W / 2 - 130, H * 0.62 - 20 - i * 18, 260, 6);
    x.fillStyle = '#1a0a3a'; x.fillRect(0, H * 0.62, W, H); for (const [px, s] of [[90, 1], [420, 0.8]]) { x.fillRect(px - 6 * s, H * 0.62 - 260 * s, 12 * s, 260 * s); for (let f = 0; f < 7; f++) { const a = -P / 2 + (f - 3) * 0.5; x.beginPath(); x.moveTo(px, H * 0.62 - 260 * s); x.quadraticCurveTo(px + Math.cos(a) * 70 * s, H * 0.62 - 260 * s + Math.sin(a) * 70 * s - 10, px + Math.cos(a) * 110 * s, H * 0.62 - 260 * s + Math.sin(a) * 110 * s + 30); x.lineWidth = 12 * s; x.strokeStyle = '#1a0a3a'; x.stroke(); } }
    otext(x, 'SUMMER', W / 2, 110, W * 0.86, 110, '#ffe24a', '#1a0a3a', 14); otext(x, "HITS '90", W / 2, 215, W * 0.8, 90, '#2ae8e8', '#1a0a3a', 12); ctext(x, 'HIT 102 FM', W / 2, H - 70, W * 0.7, 54, '#ffffff'); }
  else if (kind === 'logo') { x.fillStyle = '#141432'; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, H * 0.42); for (let i = 0; i < 16; i++) { x.rotate(P / 8); x.fillStyle = i % 2 ? '#ff2a8a' : '#2ad8d8'; x.beginPath(); x.moveTo(0, 0); x.lineTo(380, -50); x.lineTo(380, 50); x.fill(); } x.restore();
    x.fillStyle = '#141432'; x.beginPath(); x.arc(W / 2, H * 0.42, 170, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#ffd21a'; x.stroke(); otext(x, 'HIT', W / 2, H * 0.36, 260, 120, '#ffd21a', '#141432', 6); otext(x, '102', W / 2, H * 0.49, 280, 120, '#ffffff', '#ff2a8a', 10);
    x.fillStyle = '#ff2a8a'; x.fillRect(0, H - 150, W, 150); ctext(x, 'THE HIT MUSIC', W / 2, H - 105, W * 0.85, 48, '#ffffff'); ctext(x, 'STATION', W / 2, H - 50, W * 0.6, 48, '#ffd21a'); }
  else if (kind === 'contest') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd21a'); g.addColorStop(1, '#ff8a1a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    otext(x, 'CALL TO WIN!', W / 2, 90, W * 0.9, 84, '#e8141e', '#ffffff', 12);
    x.save(); x.translate(W / 2, H * 0.47); x.fillStyle = '#e8141e'; x.strokeStyle = '#1a1a1a'; x.lineWidth = 8; x.beginPath(); x.moveTo(-210, 30); x.lineTo(-215, -20); x.lineTo(-150, -40); x.lineTo(-60, -95); x.lineTo(40, -98); x.lineTo(110, -45); x.lineTo(210, -30); x.lineTo(222, 15); x.lineTo(215, 40); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#2a3a5a'; x.beginPath(); x.moveTo(-120, -42); x.lineTo(-55, -82); x.lineTo(30, -84); x.lineTo(85, -44); x.closePath(); x.fill(); for (const wx of [-135, 140]) { x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(wx, 40, 44, 0, 7); x.fill(); x.fillStyle = '#d8dce4'; x.beginPath(); x.arc(wx, 40, 24, 0, 7); x.fill(); } x.restore();
    otext(x, 'CALLER', W / 2, H * 0.68, W * 0.6, 64, '#ffffff', '#1a1a1a', 10); otext(x, '#102', W / 2, H * 0.8, W * 0.7, 120, '#e8141e', '#ffffff', 14); ctext(x, 'WINS THE CAR', W / 2, H * 0.93, W * 0.8, 46, '#1a1a1a'); }
  else if (kind === 'concert') { x.fillStyle = '#0a2a5a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) { x.fillStyle = `rgba(${i % 2 ? '255,60,160' : '40,220,220'},.35)`; x.beginPath(); x.moveTo(W / 2 + (i - 3) * 40, 0); x.lineTo(W / 2 + (i - 3) * 160 - 60, H * 0.7); x.lineTo(W / 2 + (i - 3) * 160 + 60, H * 0.7); x.fill(); }
    x.fillStyle = '#05051a'; for (let i = 0; i < 4; i++) { const cx = 100 + i * 105; x.beginPath(); x.arc(cx, H * 0.58, 30, 0, 7); x.fill(); x.fillRect(cx - 34, H * 0.58 + 25, 68, 140); } x.fillRect(0, H * 0.78, W, H);
    otext(x, 'THE NEON', W / 2, 90, W * 0.86, 86, '#ff3aa8', '#05051a', 10); otext(x, 'PALMS', W / 2, 190, W * 0.7, 100, '#2ae8e8', '#05051a', 10); ctext(x, 'LIVE  -  SUMMER TOUR', W / 2, H * 0.86, W * 0.85, 40, '#ffd21a'); ctext(x, 'TICKETS ON HIT 102', W / 2, H * 0.93, W * 0.85, 30, '#ffffff', 700); }
  x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6); }); }
function poster(p, kind, x, y, z, ry, w = 0.62, frameC = '#1a1a1e') { const g = grp(p, x, y, z, ry); const h = w * 720 / 512; box(w + 0.05, h + 0.05, 0.025, std(frameC, { roughness: 0.4 }), 0, 0, 0, g, 0.008);
  noInk(plane(w, h, std('#ffffff', { map: posterTex(kind), roughness: 0.55 }), 0, 0, 0.014, g)); return g; }
function goldRecord(p, x, y, z, ry, s = 1) { const g = grp(p, x, y, z, ry); box(0.5 * s, 0.62 * s, 0.035, std('#1a1a1e', { roughness: 0.35 }), 0, 0, 0, g, 0.01); noInk(plane(0.44 * s, 0.56 * s, std('#f4f0e8', { roughness: 0.8 }), 0, 0, 0.019, g));
  const d = cyl(0.17 * s, 0.17 * s, 0.01, M.gold, 0, 0.05 * s, 0.03, g, 40); d.rotation.x = P / 2; const l = cyl(0.055 * s, 0.055 * s, 0.012, std('#e8141e', { roughness: 0.5 }), 0, 0.05 * s, 0.031, g, 24); l.rotation.x = P / 2;
  noInk(box(0.22 * s, 0.06 * s, 0.006, M.brass, 0, -0.21 * s, 0.022, g, 0.004)); noInk(glassPane(g, 0.44 * s, 0.56 * s, 0.04)); return g; }
function glassPane(p, w, h, z) { const m = plane(w, h, glassMat(0.12, '#e0f4ff'), 0, 0, z, p); m.userData.noCheck = true; m.renderOrder = 2; return m; }

// ---------------- the screens ----------------
// CALLER COUNTER (1280 x 720): LED board, CALLER + a huge number, a row of 24 line lights; busy: red ALL LINES BUSY; winner: gold
export function drawCounter(x, W, H, { count = 0, lines = null, busy = false, winner = false, t = 0 } = {}) { const s = W / 1280; x.save();
  const L = lines || Array(24).fill(0);
  if (winner) { const g = x.createRadialGradient(W / 2, H * 0.45, 40 * s, W / 2, H * 0.45, W * 0.75); g.addColorStop(0, '#fff0a0'); g.addColorStop(0.45, '#ffc21a'); g.addColorStop(1, '#c85a00'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, H * 0.45); x.rotate(t * 0.3); for (let i = 0; i < 24; i++) { x.rotate(P * 2 / 24); x.fillStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(255,240,180,.06)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -90 * s); x.lineTo(W, 90 * s); x.fill(); } x.restore();
    const r = rng(9); for (let i = 0; i < 60; i++) { x.fillStyle = ['#e8141e', '#ffffff', '#2ad8d8', '#ff3aa8'][i % 4]; x.save(); x.translate(r() * W, (r() * H + t * 120 * (0.5 + r())) % H); x.rotate(r() * 6); x.fillRect(-9 * s, -4 * s, 18 * s, 8 * s); x.restore(); }
    otext(x, 'CALLER 102', W / 2, H * 0.24, W * 0.84, 150 * s, '#ffffff', '#8a2a00', 22 * s);
    otext(x, 'WINNER!', W / 2, H * 0.62, W * 0.92, 270 * s, '#e8141e', '#ffffff', 26 * s); }
  else { x.fillStyle = busy ? '#1c0608' : '#0a0c1e'; x.fillRect(0, 0, W, H);
    const bz = busy ? '#ff2a2a' : '#2ad8e8'; x.strokeStyle = bz; x.lineWidth = 10 * s; rr(x, 14 * s, 14 * s, W - 28 * s, H - 28 * s, 26 * s); x.stroke();
    ltext(x, 'HIT 102 FM', 50 * s, 64 * s, 420 * s, 46 * s, '#ff3aa8'); x.textAlign = 'right'; x.fillStyle = '#ffd21a'; fitText(x, 'CONTEST LINE', 420 * s, 40 * s); x.textBaseline = 'middle'; x.fillText('CONTEST LINE', W - 50 * s, 64 * s); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    ctext(x, 'CALLER', W / 2, 150 * s, W * 0.6, 92 * s, '#ffffff');
    const num = String(Math.max(0, Math.round(count))).padStart(3, '0');
    x.font = `800 ${330 * s}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,170,30,.09)'; x.fillText('888', W / 2, 378 * s);
    x.shadowColor = '#ff9a1a'; x.shadowBlur = 40 * s; x.fillStyle = busy ? '#ff5a3a' : '#ffb21a'; x.fillText(num, W / 2, 378 * s); x.shadowBlur = 0; x.fillStyle = 'rgba(255,240,200,.9)'; x.font = `800 ${330 * s}px Poppins`; x.globalAlpha = 0.25; x.fillText(num, W / 2, 372 * s); x.globalAlpha = 1; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    if (busy) { x.fillStyle = '#e8141e'; rr(x, 60 * s, 520 * s, W - 120 * s, 92 * s, 18 * s); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 5 * s; x.stroke(); ctext(x, 'ALL LINES BUSY', W / 2, 568 * s, W * 0.8, 70 * s, '#ffffff'); }
    else { ctext(x, 'LINES', 120 * s, 566 * s, 200 * s, 40 * s, '#8aa0d8'); x.fillStyle = 'rgba(42,216,232,.25)'; x.fillRect(220 * s, 562 * s, W - 290 * s, 6 * s); }
    // line indicators
    const n = 24, gx = 70 * s, gw = (W - 140 * s) / n; for (let i = 0; i < n; i++) { const st = L[i] | 0, cx = gx + gw * (i + 0.5), blink = st === 1 ? (Math.sin(t * 18 + i * 1.7) > -0.2) : true;
      x.fillStyle = st === 2 ? '#ff2a1a' : st === 1 ? (blink ? '#ffe02a' : '#5a4a10') : '#262a40'; rr(x, cx - gw * 0.36, 640 * s, gw * 0.72, 44 * s, 8 * s); x.fill();
      if (st) { x.shadowColor = x.fillStyle; x.shadowBlur = 16 * s; x.fill(); x.shadowBlur = 0; } }
  }
  // LED dot screen + slight glass sheen
  x.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 6 * s) x.fillRect(0, y, W, 2 * s);
  const sh = x.createLinearGradient(0, 0, W, H); sh.addColorStop(0, 'rgba(255,255,255,.08)'); sh.addColorStop(0.4, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(0, 0, W, H); x.restore(); }

export const PLAYLIST = [['4:58', 'SUMMER NIGHTS FOREVER', '3:41'], ['5:02', 'NEON HEARTBEAT', '4:05'], ['5:06', 'LOVE ON THE RADIO', '3:58'], ['5:10', 'DANCE FLOOR HEAT', '3:30'], ['5:14', 'CALL ME TONIGHT', '3:52'], ['5:18', 'PALM TREE PARADISE', '4:12']];
export const CONTEST_SONG = 3;
// DJ's CRT (640 x 480): blue playlist log; song = index into PLAYLIST (or a title string), k = track progress 0..1
export function drawPlaylist(x, W, H, { song = CONTEST_SONG, k = 0.3 } = {}) { const s = W / 640; x.save();
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a2a9a'); g.addColorStop(1, '#06166a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#2ad8e8'; x.fillRect(0, 0, W, 54 * s); ltext(x, 'HIT 102 FM  ON-AIR LOG', 16 * s, 28 * s, 430 * s, 30 * s, '#06166a'); x.textAlign = 'right'; x.fillStyle = '#06166a'; fitText(x, '06/01/90', 150 * s, 26 * s); x.textBaseline = 'middle'; x.fillText('06/01/90', W - 14 * s, 28 * s); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  const idx = typeof song === 'number' ? song : PLAYLIST.findIndex(r => r[1] === song);
  PLAYLIST.forEach(([tm, title, len], i) => { const y = 84 * s + i * 46 * s, cur = i === idx;
    if (cur) { x.fillStyle = '#ffd21a'; x.fillRect(8 * s, y - 20 * s, W - 16 * s, 40 * s); }
    const c = cur ? '#06166a' : i < idx ? '#7a8ad8' : '#ffffff'; ltext(x, (cur ? '> ' : '  ') + tm, 14 * s, y, 110 * s, 24 * s, c, 700); ltext(x, title, 124 * s, y, (i === CONTEST_SONG ? 300 : 410) * s, 26 * s, c); ltext(x, len, W - 76 * s, y, 70 * s, 24 * s, c, 700);
    if (i === CONTEST_SONG) { x.fillStyle = '#e8141e'; rr(x, 432 * s, y - 15 * s, 118 * s, 30 * s, 8 * s); x.fill(); ctext(x, 'CAR SONG', 491 * s, y, 108 * s, 20 * s, '#ffffff'); } });
  const ny = 370 * s; x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(8 * s, ny - 10 * s, W - 16 * s, 96 * s); ltext(x, 'NOW PLAYING', 20 * s, ny + 12 * s, 260 * s, 22 * s, '#2ad8e8');
  ltext(x, idx >= 0 ? PLAYLIST[idx][1] : String(song), 20 * s, ny + 44 * s, W - 40 * s, 30 * s, '#ffd21a');
  x.fillStyle = '#1a2a6a'; x.fillRect(20 * s, ny + 66 * s, W - 40 * s, 12 * s); x.fillStyle = '#ff3aa8'; x.fillRect(20 * s, ny + 66 * s, (W - 40 * s) * Math.max(0, Math.min(1, k)), 12 * s);
  x.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < H; y += 4 * s) x.fillRect(0, y, W, 1.6 * s);
  const v = x.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,20,.55)'); x.fillStyle = v; x.fillRect(0, 0, W, H); x.restore(); }

// the lamp panel face (1024 x 540): title strip, LINE labels under each lamp (layout matches the 3D lamps)
const BW = 1.48, BH = 0.78, BCOL = 6, BROW = 4, BPX = 0.235, BPY = 0.16, BV0 = 0.18;
const lampUV = (i) => { const c = i % BCOL, r = Math.floor(i / BCOL); return [(c - (BCOL - 1) / 2) * BPX, BV0 - r * BPY]; };
function drawBoardFace(x, W, H) { const sx = W / BW, sy = H / BH, X = (u) => (u + BW / 2) * sx, Y = (v) => (BH / 2 - v) * sy;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a3e4c'); g.addColorStop(1, '#262a36'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#e8141e'; x.fillRect(0, 0, W, 0.085 * sy); ctext(x, 'HIT 102  -  REQUEST & CONTEST LINES', W / 2, 0.0425 * sy, W * 0.9, 0.055 * sy, '#ffffff');
  for (let i = 0; i < 24; i++) { const [u, v] = lampUV(i); x.fillStyle = '#14161e'; rr(x, X(u) - 0.08 * sx, Y(v) - 0.05 * sy, 0.16 * sx, 0.1 * sy, 8); x.fill();
    x.fillStyle = '#f4f0e0'; rr(x, X(u) - 0.06 * sx, Y(v - 0.068) - 0.018 * sy, 0.12 * sx, 0.036 * sy, 4); x.fill(); ctext(x, 'LINE ' + (i + 1), X(u), Y(v - 0.068), 0.11 * sx, 0.028 * sy, '#1a1a1e'); }
  x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 3; for (let k = 1; k < BCOL; k++) { const xx = X((k - BCOL / 2) * BPX); x.beginPath(); x.moveTo(xx, 0.1 * sy); x.lineTo(xx, H - 8); x.stroke(); }
  for (const [cx, cy] of [[14, 0.11 * sy], [W - 14, 0.11 * sy], [14, H - 14], [W - 14, H - 14]]) { x.fillStyle = '#9aa0ae'; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); } }
function drawVU(x, W, H) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff4c8'); g.addColorStop(1, '#ffd88a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * 1.05, R = H * 0.82; x.lineWidth = 6; for (let i = 0; i <= 10; i++) { const a = -P / 2 - 0.75 + i * 0.15; x.strokeStyle = i >= 8 ? '#e8141e' : '#1a1a1a'; x.beginPath(); x.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineTo(cx + Math.cos(a) * (R - (i % 2 ? 14 : 24)), cy + Math.sin(a) * (R - (i % 2 ? 14 : 24))); x.stroke(); }
  x.lineWidth = 8; x.strokeStyle = '#e8141e'; x.beginPath(); x.arc(cx, cy, R + 6, -P / 2 + 0.45, -P / 2 + 0.75); x.stroke(); x.strokeStyle = '#1a1a1a'; x.beginPath(); x.arc(cx, cy, R + 6, -P / 2 - 0.75, -P / 2 + 0.45); x.stroke();
  ctext(x, 'VU', cx, H * 0.62, 80, 46, '#1a1a1a'); }
function drawFascia(x, W, H) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16b8c8'); g.addColorStop(1, '#0a8a9a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ff2a8a'; x.fillRect(0, H * 0.12, W, H * 0.06); x.fillStyle = '#ffd21a'; x.fillRect(0, H * 0.21, W, H * 0.03); x.fillStyle = '#ff2a8a'; x.fillRect(0, H * 0.82, W, H * 0.06); x.fillStyle = '#ffd21a'; x.fillRect(0, H * 0.76, W, H * 0.03);
  const cx = W / 2, cy = H * 0.5; x.fillStyle = '#141432'; rr(x, cx - 330, cy - 70, 660, 140, 70); x.fill(); x.lineWidth = 8; x.strokeStyle = '#ffd21a'; x.stroke();
  otext(x, 'HIT 102 FM', cx, cy + 4, 600, 104, '#ffffff', '#ff2a8a', 12);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { x.strokeStyle = ['#ffd21a', '#ff2a8a', '#ffffff'][i]; x.lineWidth = 10; x.beginPath(); x.arc(cx + sx * 380, cy, 30 + i * 26, sx > 0 ? -0.7 : P - 0.7, sx > 0 ? 0.7 : P + 0.7); x.stroke(); } }
// painted LA hills, low pastel buildings, distant towers and palm silhouettes (transparent sky)
function drawHills(x, W, H, seed = 8) { const r = rng(seed); x.clearRect(0, 0, W, H); const gy = H * 0.81;
  const ridge = (base, amp, col, n) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, gy + 4); for (let i = 0; i <= n; i++) { const u = i / n; x.lineTo(u * W, base - amp * (0.5 + 0.5 * Math.sin(u * 23 + seed) * Math.sin(u * 7.3 + 1)) - r() * amp * 0.15); } x.lineTo(W, gy + 4); x.fill(); };
  ridge(H * 0.62, H * 0.2, '#b8a0d0', 140); ridge(H * 0.7, H * 0.12, '#a88ab8', 160);
  for (let i = 0; i < 26; i++) { const bx = r() * W, bw = 30 + r() * 50, bh = 80 + r() * 170; x.fillStyle = r() < 0.5 ? '#c0b0d8' : '#b4a6cc'; x.fillRect(bx, gy - bh - 60, bw, bh + 70); x.fillStyle = 'rgba(255,240,220,.35)'; for (let k = 0; k < bh / 14; k++) x.fillRect(bx + 4, gy - bh - 52 + k * 14, bw - 8, 4); }
  ridge(H * 0.76, H * 0.06, '#9a8aa8', 200);
  for (let i = 0; i < 120; i++) { const bx = r() * W, bw = 40 + r() * 120, bh = 20 + r() * 50; x.fillStyle = ['#f0c8b8', '#e8d8b8', '#b8d8d0', '#f0b8c8', '#d8c8e8'][Math.floor(r() * 5)]; x.fillRect(bx, gy - bh, bw, bh + 4); x.fillStyle = 'rgba(60,40,80,.25)'; x.fillRect(bx, gy - bh, bw, 5); }
  x.fillStyle = '#6a5a7a'; for (let i = 0; i < 60; i++) { const px = r() * W, th = 60 + r() * 90, lean = (r() - 0.5) * 10; x.fillRect(px - 2, gy - th, 4, th); for (let f = 0; f < 8; f++) { const a = -P / 2 + (f - 3.5) * 0.45 + (r() - 0.5) * 0.2, L = 18 + r() * 10; x.beginPath(); x.moveTo(px + lean, gy - th); x.quadraticCurveTo(px + lean + Math.cos(a) * L * 0.6, gy - th + Math.sin(a) * L * 0.6 - 5, px + lean + Math.cos(a) * L, gy - th + Math.sin(a) * L + 9); x.quadraticCurveTo(px + lean + Math.cos(a) * L * 0.5, gy - th + Math.sin(a) * L * 0.5 + 3, px + lean, gy - th); x.fill(); } }
  x.fillStyle = '#8a7a8a'; x.fillRect(0, gy, W, H - gy); }

// ---------------- props ----------------
// office chair (seat top ~0.5), front +z
function officeChair(p, x, z, ry, col = '#e8141e') { const g = grp(p, x, 0, z, ry), blk = M.plasticD, seat = std(col, { roughness: 0.6 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * P * 2; rod([0, 0.08, 0], [Math.sin(a) * 0.3, 0.06, Math.cos(a) * 0.3], 0.022, blk, g, 6); sph(0.035, blk, Math.sin(a) * 0.3, 0.035, Math.cos(a) * 0.3, g, 8, 6); }
  cyl(0.03, 0.03, 0.34, M.chrome, 0, 0.25, 0, g, 10); cyl(0.05, 0.05, 0.1, blk, 0, 0.12, 0, g, 10);
  box(0.5, 0.08, 0.48, seat, 0, 0.46, 0, g, 0.04); box(0.46, 0.5, 0.07, seat, 0, 0.82, -0.24, g, 0.04).rotation.x = -0.12; rod([0, 0.44, -0.18], [0, 0.66, -0.27], 0.025, blk, g, 6);
  return g; }
// a seventies-ish broadcast mic on a two-section spring boom; from = desk mount (local), to = mic head position (local)
function boomMic(p, from, elbow, to) { const g = grp(p), blk = std('#26262c', { roughness: 0.45, metalness: 0.4 }), red = std('#e8141e', { roughness: 0.85 });
  cyl(0.05, 0.05, 0.06, blk, from[0], from[1] + 0.03, from[2], g, 14); rod(from, [from[0], from[1] + 0.32, from[2]], 0.018, blk, g, 8);
  const top = [from[0], from[1] + 0.32, from[2]]; rod(top, elbow, 0.016, blk, g, 8); rod(elbow, to, 0.014, blk, g, 8);
  for (const [a, b] of [[top, elbow], [elbow, to]]) { const pa = V3(...a), pb = V3(...b), mid = pa.clone().lerp(pb, 0.5); const off = V3(0, 0.05, 0); const pts = []; for (let i = 0; i <= 18; i++) { const u = 0.2 + i / 18 * 0.6, c = pa.clone().lerp(pb, u).add(off); const d = pb.clone().sub(pa).normalize(), n1 = V3(0, 1, 0).cross(d).normalize(); c.addScaledVector(n1, Math.sin(i * 2.4) * 0.012).y += Math.cos(i * 2.4) * 0.012; pts.push(c); } noInk(tube(pts, 0.005, M.chrome, g, 4)); }
  sph(0.03, blk, ...elbow, g, 10, 8);
  // mic: cylinder body hanging from the boom tip, pointing at the speaker (along -z of the hang group), red windscreen and flag
  const H_ = grp(g, to[0], to[1], to[2]); const body = cyl(0.04, 0.035, 0.2, std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }), 0, -0.1, 0, H_, 16); H_.userData.body = body;
  const ws = sph(0.075, red, 0, -0.24, 0, H_, 18, 14); ws.scale.set(1, 1.25, 1);
  const flag = box(0.12, 0.09, 0.12, std('#141432', { roughness: 0.4 }), 0, -0.05, 0, H_, 0.012); const ft = canvasTex(256, 192, (x, W, H) => { x.fillStyle = '#141432'; x.fillRect(0, 0, W, H); otext(x, '102', W / 2, H * 0.44, W * 0.86, 112, '#ffd21a', '#ff2a8a', 10); ctext(x, 'HIT FM', W / 2, H * 0.84, W * 0.7, 34, '#2ad8e8'); });
  for (let i = 0; i < 4; i++) { const pl = noInk(plane(0.112, 0.084, std('#ffffff', { map: ft, roughness: 0.5 }), Math.sin(i * P / 2) * 0.0605, -0.05, Math.cos(i * P / 2) * 0.0605, H_, i * P / 2)); }
  H_.rotation.x = 0.5; return { g, head: H_ }; }
function headphones(p, x, y, z, ry) { const g = grp(p, x, y, z, ry), blk = std('#1c1c22', { roughness: 0.5 }), pad = std('#2ad8e8', { roughness: 0.7 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 6, 20, P), blk); band.rotation.x = -P / 2; add(band, 0, 0.03, 0, g);
  for (const s of [-1, 1]) { const c = cyl(0.055, 0.055, 0.045, blk, s * 0.1, 0.03, 0.0, g, 18); c.rotation.z = P / 2; const pd = cyl(0.05, 0.05, 0.02, pad, s * 0.075, 0.03, 0, g, 18); pd.rotation.z = P / 2; }
  const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(V3(0.12 + u * 0.25, 0.02 + Math.sin(u * 9) * 0.008, 0.02 + u * 0.15 + Math.sin(u * 13) * 0.03)); } noInk(tube(pts, 0.005, blk, g, 4)); return g; }
function mug(p, x, y, z, col = '#ffd21a') { const g = grp(p, x, y, z); const m = std(col, { roughness: 0.4 }); cyl(0.04, 0.036, 0.1, m, 0, 0.05, 0, g, 16); const h = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 12), m); add(h, 0.045, 0.05, 0, g);
  noInk(cyl(0.035, 0.035, 0.005, std('#3a1a0a', { roughness: 0.2 }), 0, 0.092, 0, g, 14)); return g; }
// a stack of rack units (front +z): kind 'cd' (tray + green display), 'cart' (cart slot + lit START buttons), 'tape'
function rackUnit(p, x, y, z, ry, w, kind, seed = 1) { const g = grp(p, x, y, z, ry), h = kind === 'cart' ? 0.13 : 0.09, d = 0.32; box(w, h, d, M.plasticD, 0, h / 2, 0, g, 0.01);
  noInk(box(w - 0.02, h - 0.02, 0.006, std('#3a3e4a', { roughness: 0.35, metalness: 0.4 }), 0, h / 2, d / 2 + 0.001, g, 0.003));
  if (kind === 'cd') { noInk(box(w * 0.45, 0.012, 0.01, M.black, -w * 0.18, h * 0.62, d / 2 + 0.006, g, 0.003)); noInk(box(w * 0.26, 0.03, 0.008, glowMat('#3aff8a', 1.6), w * 0.26, h * 0.58, d / 2 + 0.005, g, 0.003));
    for (let i = 0; i < 4; i++) noInk(box(0.022, 0.016, 0.012, std(i === 0 ? '#3aff6a' : '#d8dce4', { roughness: 0.4 }), -w * 0.36 + i * 0.035, h * 0.28, d / 2 + 0.007, g, 0.004)); }
  else { noInk(box(w * 0.42, 0.04, 0.012, M.black, -w * 0.15, h * 0.58, d / 2 + 0.006, g, 0.004)); const lab = std(['#ffd21a', '#ff3aa8', '#2ad8e8'][seed % 3], { roughness: 0.6 }); noInk(box(w * 0.16, 0.02, 0.01, lab, -w * 0.15, h * 0.6, d / 2 + 0.012, g, 0.003));
    noInk(box(0.05, 0.035, 0.014, glowMat(seed % 2 ? '#3aff6a' : '#ff3a2a', 1.8), w * 0.24, h * 0.55, d / 2 + 0.007, g, 0.006)); noInk(box(0.05, 0.035, 0.014, std('#ffd21a', { roughness: 0.4 }), w * 0.36, h * 0.55, d / 2 + 0.007, g, 0.006)); }
  return g; }
function turntable(p, x, y, z, ry) { const g = grp(p, x, y, z, ry); box(0.46, 0.08, 0.38, std('#2a2c34', { roughness: 0.4, metalness: 0.4 }), 0, 0.04, 0, g, 0.015);
  const pl = grp(g, -0.04, 0.09, 0); cyl(0.15, 0.15, 0.015, std('#9aa0ae', { metalness: 0.8, roughness: 0.3 }), 0, 0, 0, pl, 32); const rec = cyl(0.148, 0.148, 0.006, std('#141418', { roughness: 0.25 }), 0, 0.01, 0, pl, 32);
  const lt = canvasTex(128, 128, (c, W) => { c.fillStyle = '#ff2a8a'; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill(); c.fillStyle = '#ffd21a'; c.fillRect(0, W * 0.42, W, W * 0.16); c.fillStyle = '#000'; c.beginPath(); c.arc(W / 2, W / 2, 5, 0, 7); c.fill(); });
  noInk(cyl(0.05, 0.05, 0.002, std('#ffffff', { map: lt }), 0, 0.0145, 0, pl, 24)); rod([0.17, 0.1, 0.13], [0.07, 0.11, -0.05], 0.007, M.chrome, g, 6); box(0.03, 0.015, 0.05, M.black, 0.065, 0.105, -0.07, g, 0.004); cyl(0.025, 0.025, 0.04, M.chrome, 0.17, 0.1, 0.13, g, 12);
  return { g, platter: pl }; }
function crt(p, x, y, z, ry, draw, beige = '#d8d0bc') { const g = grp(p, x, y, z, ry), bm = std(beige, { roughness: 0.55 }); box(0.42, 0.34, 0.36, bm, 0, 0.19, -0.02, g, 0.03); box(0.32, 0.26, 0.2, bm, 0, 0.19, -0.26, g, 0.05);
  box(0.26, 0.04, 0.24, bm, 0, 0.02, -0.05, g, 0.015); const bez = std('#c8c0ac', { roughness: 0.5 }); box(0.38, 0.3, 0.02, bez, 0, 0.19, 0.16, g, 0.02);
  const sc = liveScreen(0.32, 0.24, 640, 480, draw); sc.mesh.position.set(0, 0.19, 0.172); g.add(sc.mesh); noInk(box(0.03, 0.012, 0.01, glowMat('#3aff6a', 1.5), 0.15, 0.05, 0.172, g, 0.003)); return { g, scr: sc }; }
function vuMeter(p, x, y, z, tex) { const g = grp(p, x, y, z); box(0.2, 0.13, 0.02, M.black, 0, 0, -0.01, g, 0.008); const face = noInk(plane(0.18, 0.11, new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.5, roughness: 0.6 }), 0, 0, 0.002, g)); face.material.userData.glowK = 0.5; GLOWS.push(face.material);
  const nd = grp(g, 0, -0.06, 0.006); noInk(box(0.004, 0.105, 0.002, std('#1a1a1a'), 0, 0.052, 0, nd, 0)); return nd; }
// multi-line desk phone (front +z, toward the user): base, line keys with lamps, keypad, handset on the cradle (U.handset)
function deskPhone(p, x, y, z, ry) { const g = grp(p, x, y, z, ry), bm = std('#e8e0cc', { roughness: 0.45 }), dk = std('#2a2c34', { roughness: 0.5 });
  const sh = [[0.12, 0], [0.12, 0.03], [-0.1, 0.085], [-0.12, 0.08], [-0.12, 0]]; const base = extrudeX(sh.map(([a, b]) => [a, b]), -0.14, 0.28, bm, g, 0.006);
  const top = grp(g, 0, 0.058, 0.0); top.rotation.x = -0.25;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) noInk(box(0.022, 0.008, 0.018, std('#f8f6f0', { roughness: 0.4 }), 0.02 + c * 0.03, 0, -0.05 + r * 0.026, top, 0.004));
  for (let i = 0; i < 6; i++) { noInk(box(0.016, 0.008, 0.016, dk, -0.11 + 0, 0, -0.06 + i * 0.022, top, 0.003)); noInk(box(0.01, 0.009, 0.01, glowMat(i === 1 ? '#ff3a2a' : '#ffd21a', i < 3 ? 1.8 : 0.2), -0.085, 0, -0.06 + i * 0.022, top, 0.003)); }
  noInk(box(0.06, 0.006, 0.03, glowMat('#9aff8a', 0.9), 0.05, 0.004, -0.085, top, 0.003));
  const HS = grp(g, -0.16, 0.085, -0.005); const hm = std('#e8e0cc', { roughness: 0.45 });
  box(0.05, 0.035, 0.2, hm, 0, 0, 0, HS, 0.015); for (const s of [-1, 1]) box(0.065, 0.045, 0.055, hm, 0, -0.012, s * 0.095, HS, 0.02);
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = i * 1.5; pts.push(V3(-0.16 + Math.cos(a) * 0.012 - u * 0.04, 0.06 - Math.sin(u * P) * 0.04 + Math.sin(a) * 0.012, 0.12 + u * 0.03 - 0.0)); } noInk(tube(pts, 0.004, dk, g, 4));
  return { g, handset: HS }; }
function filingCabinet(p, x, z, ry, col = '#8a96a8') { const g = grp(p, x, 0, z, ry), m = std(col, { roughness: 0.45, metalness: 0.3 }); box(0.46, 1.32, 0.6, m, 0, 0.66, 0, g, 0.015);
  for (let i = 0; i < 4; i++) { noInk(box(0.42, 0.29, 0.01, std(shade(col, 1.06), { roughness: 0.4, metalness: 0.3 }), 0, 0.18 + i * 0.32, 0.302, g, 0.006)); box(0.14, 0.025, 0.03, M.chrome, 0, 0.28 + i * 0.32, 0.31, g, 0.008); noInk(box(0.07, 0.035, 0.004, std('#ffffff'), 0, 0.235 + i * 0.32, 0.308, g, 0.002)); }
  return g; }
function plant(p, x, y, z, s = 1, potC = '#ff6a2a') { const g = grp(p, x, y, z); cyl(0.17 * s, 0.13 * s, 0.32 * s, std(potC, { roughness: 0.6 }), 0, 0.16 * s, 0, g, 16); const lm = std('#2a9a4a', { roughness: 0.7 }); const r = rng(Math.round(x * 100 + z));
  for (let i = 0; i < 9; i++) { const a = i / 9 * P * 2 + r(), L = (0.45 + r() * 0.35) * s; const lf = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 8, 6), lm); lf.scale.set(0.5, 0.18, 1.8); lf.position.set(Math.sin(a) * L * 0.4, 0.32 * s + L * 0.5, Math.cos(a) * L * 0.4); lf.rotation.set(-0.7 * Math.cos(a), a, 0.7 * Math.sin(a)); lf.castShadow = true; g.add(lf);
    rod([0, 0.3 * s, 0], [Math.sin(a) * L * 0.3, 0.32 * s + L * 0.45, Math.cos(a) * L * 0.3], 0.008 * s, std('#3a6a2a'), g, 5); } return g; }
function speaker(p, x, y, z, ry, rx = 0.2) { const g = grp(p, x, y, z, ry); g.rotation.x = rx; const bm = std('#1c1c22', { roughness: 0.6 }); box(0.32, 0.5, 0.28, bm, 0, 0, 0, g, 0.02);
  const cone = std('#3a3e4a', { roughness: 0.7 }); for (const [cy, r] of [[-0.08, 0.11], [0.15, 0.045]]) { const c = cyl(r, r * 0.6, 0.03, cone, 0, cy, 0.14, g, 20); c.rotation.x = P / 2; const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.01, 6, 20), M.chrome); add(ring, 0, cy, 0.142, g); }
  box(0.08, 0.02, 0.01, std('#ff2a8a'), 0, -0.22, 0.142, g, 0.005); rod([0, 0.25, -0.05], [0, 0.4, -0.12], 0.015, M.chrome, g, 6); return g; }
function wallClock(p, x, y, z, ry, s = 0.36, broadcast = true) { const g = grp(p, x, y, z, ry); const r = s / 2;
  const t = canvasTex(256, 256, (c, W) => { c.fillStyle = broadcast ? '#141418' : '#ffffff'; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 7); c.fill();
    for (let i = 0; i < 60; i++) { const a = i / 60 * P * 2; c.fillStyle = broadcast ? (i <= 14 ? '#ff2a2a' : '#5a1a1a') : '#1a1a1a'; c.beginPath(); c.arc(W / 2 + Math.sin(a) * W * 0.43, W / 2 - Math.cos(a) * W * 0.43, i % 5 ? 3 : 6, 0, 7); c.fill(); }
    const hc = broadcast ? '#ffffff' : '#1a1a1a'; c.strokeStyle = hc; c.lineCap = 'round'; c.lineWidth = 10; const hA = (5 + 14 / 60) / 12 * P * 2, mA = 14 / 60 * P * 2; c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + Math.sin(hA) * W * 0.22, W / 2 - Math.cos(hA) * W * 0.22); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + Math.sin(mA) * W * 0.34, W / 2 - Math.cos(mA) * W * 0.34); c.stroke();
    if (broadcast) ctext(c, 'HIT 102', W / 2, W * 0.68, W * 0.4, 22, '#ff3aa8'); });
  const rim = cyl(r + 0.02, r + 0.02, 0.05, std(broadcast ? '#2a2c34' : '#ff3aa8', { roughness: 0.4 }), 0, 0, 0, g, 32); rim.rotation.x = P / 2;
  const f = noInk(new THREE.Mesh(new THREE.CircleGeometry(r, 32), broadcast ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : std('#ffffff', { map: t }))); add(f, 0, 0, 0.026, g); f.castShadow = false; return g; }

// ---------------- the prize car: a red 1990 wedge-nose sports coupe (front +x, ground 0), no badges ----------------
function coupe(p, x, z, ry, o = {}) { const g = grp(p, x, 0, z, ry); g.userData.name = 'prizeCar';
  const paint = new THREE.MeshPhysicalMaterial({ color: o.color || '#e0101c', roughness: 0.22, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.5 }); paint.userData.env = 1.5;
  const blk = std('#16171c', { roughness: 0.5 }), glass = std('#1a2a40', { roughness: 0.05, metalness: 0.7, envMapIntensity: 2.0 }); glass.userData.env = 2.0; const chrome = M.chrome;
  const Wd = 1.74, wr = 0.31, FW = 1.25, RW = -1.15, ra = 0.37;
  const ext = (pts, w, bev = 0.05) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.9, bevelSegments: 3, curveSegments: 6 }).translate(0, 0, -w / 2); };
  const arch = (wx) => { const out = [[wx + ra, 0.2]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * P; out.push([wx + Math.cos(a) * ra, 0.31 + Math.sin(a) * (ra - 0.02)]); } out.push([wx - ra, 0.2]); return out; };
  const prof = [[2.06, 0.22], ...arch(FW), ...arch(RW), [-2.02, 0.24], [-2.1, 0.44], [-2.09, 0.72], [-2.0, 0.84], [-1.55, 0.87], [0.45, 0.83], [1.2, 0.76], [1.95, 0.6], [2.12, 0.5], [2.15, 0.34]];
  add(new THREE.Mesh(ext(prof, Wd - 0.12), paint), 0, 0, 0, g);
  // glasshouse: dark glass block, painted roof, pillars
  const cab = [[0.52, 0.82], [-0.32, 1.22], [-0.95, 1.24], [-1.98, 0.86], [-1.5, 0.84]];
  add(new THREE.Mesh(ext(cab, Wd - 0.38, 0.04), glass), 0, 0, 0, g);
  box(0.66, 0.04, Wd - 0.42, paint, -0.63, 1.245, 0, g, 0.02);
  for (const s of [-1, 1]) { const zz = s * (Wd - 0.38) / 2; rod([0.53, 0.83, zz * 1.02], [-0.32, 1.235, zz * 1.0], 0.03, paint, g, 8); rod([-0.95, 1.245, zz], [-1.97, 0.87, zz * 1.02], 0.03, paint, g, 8); rod([-1.12, 1.2, zz * 1.02], [-1.25, 0.86, zz * 1.04], 0.035, paint, g, 8);
    box(1.5, 0.04, 0.02, blk, -0.6, 0.86, s * ((Wd - 0.38) / 2 + 0.06), g, 0.008); }
  // pop-up headlights (raised), amber corner lights, black bumper, intake, plate blank
  for (const s of [-1, 1]) { const zz = s * 0.55; const pod = grp(g, 1.66, 0.69, zz); box(0.22, 0.12, 0.3, paint, 0, 0.05, 0, pod, 0.03); box(0.02, 0.1, 0.27, blk, 0.112, 0.055, 0, pod, 0.008); noShadow(noInk(box(0.012, 0.07, 0.22, glowMat('#fff2c8', 0.55), 0.122, 0.055, 0, pod, 0.006)));
    noInk(box(0.04, 0.05, 0.24, glowMat('#ffa21a', 0.9), 2.12, 0.42, s * 0.55, g, 0.01)); noInk(box(0.04, 0.06, 0.3, glowMat('#ff1a14', 1.6), -2.1, 0.62, s * 0.52, g, 0.01)); noInk(box(0.04, 0.03, 0.3, glowMat('#ffa21a', 0.9), -2.105, 0.54, s * 0.52, g, 0.008));
    box(0.18, 0.08, 0.06, paint, 0.38, 0.95, s * (Wd / 2 - 0.03), g, 0.025); box(0.12, 0.02, 0.03, blk, -0.15, 0.74, s * (Wd / 2 - 0.0), g, 0.008); }
  box(0.14, 0.14, Wd - 0.12, blk, 2.08, 0.28, 0, g, 0.04); box(0.03, 0.06, 0.8, blk, 2.16, 0.33, 0, g, 0.01);
  box(0.03, 0.06, 0.8, blk, 2.16, 0.33, 0, g, 0.01); box(0.14, 0.14, Wd - 0.12, blk, -2.04, 0.3, 0, g, 0.04); noInk(box(0.035, 0.08, 1.0, blk, -2.105, 0.62, 0, g, 0.01)); box(0.3, 0.035, Wd - 0.4, blk, -1.88, 0.92, 0, g, 0.012);
  const plateT = canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#f8f8f4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1e3a8a'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); ctext(c, 'HIT 102', W / 2, H / 2 + 3, W * 0.8, 40, '#e8141e'); });
  for (const sx of [1, -1]) noInk(plane(0.36, 0.09, std('#ffffff', { map: plateT }), sx * 2.17, 0.4, 0, g, sx * P / 2));
  // side rub strip and sills
  for (const s of [-1, 1]) { box(3.4, 0.045, 0.03, blk, 0.05, 0.46, s * (Wd / 2 + 0.0), g, 0.01); box(1.3, 0.06, 0.03, blk, 0.05, 0.24, s * (Wd / 2 - 0.02), g, 0.01); noInk(box(0.01, 0.42, 0.01, blk, 0.55, 0.6, s * (Wd / 2 + 0.005), g, 0.002)); noInk(box(0.01, 0.42, 0.01, blk, -0.82, 0.62, s * (Wd / 2 + 0.005), g, 0.002)); }
  // phone-dial wheels: silver disc with round holes, black tyre
  const tyre = std('#141418', { roughness: 0.85 }), rim = std('#e4e8ee', { metalness: 0.85, roughness: 0.22 }), hole = std('#2a2c34', { roughness: 0.6 });
  for (const wx of [FW, RW]) for (const s of [-1, 1]) { const W = grp(g, wx, wr, s * (Wd / 2 - 0.12)); const ty = cyl(wr, wr, 0.22, tyre, 0, 0, 0, W, 28); ty.rotation.x = P / 2;
    const rm = cyl(wr * 0.72, wr * 0.72, 0.225, rim, 0, 0, 0, W, 28); rm.rotation.x = P / 2; const F = grp(W, 0, 0, s * 0.114);
    for (let k = 0; k < 7; k++) { const a = k / 7 * P * 2; const h = noInk(cyl(0.038, 0.038, 0.006, hole, Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0, F, 12)); h.rotation.x = P / 2; }
    const cap = cyl(0.05, 0.05, 0.01, std('#2a2c34', { metalness: 0.6, roughness: 0.3 }), 0, 0, s * 0.002, F, 16); cap.rotation.x = P / 2; }
  for (const wx of [FW, RW]) noShadow(noInk(box(0.8, 0.2, Wd - 0.3, blk, wx, 0.5, 0, g, 0.05)));
  // interior hints through the glass: seats, wheel
  for (const s of [-1, 1]) { box(0.36, 0.5, 0.42, std('#1c1c22', { roughness: 0.8 }), -0.55, 0.78, s * 0.38, g, 0.06).rotation.z = 0.25; }
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 20), blk); sw.rotation.y = P / 2; sw.rotation.x = 0.3; add(sw, 0.15, 0.92, 0.38, g);
  g.userData.dims = { L: 4.27, W: Wd, roof: 1.27 }; return g; }
// the giant gold bow (centred on its knot, ribbon bands across the roof); built in car-local frame
// a flat ribbon strip through points (V3[]) with its width along sides[i]; satin both sides
function ribbon(p, pts, sides, w, mat) { const pos = [], idx = []; pts.forEach((c, i) => { const d = sides[i]; pos.push(c.x - d.x * w / 2, c.y - d.y * w / 2, c.z - d.z * w / 2, c.x + d.x * w / 2, c.y + d.y * w / 2, c.z + d.z * w / 2); if (i < pts.length - 1) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return add(new THREE.Mesh(geo, mat), 0, 0, 0, p); }
// the giant gold bow (centred on its knot on the roof, car-local frame): 4 big + 4 small ribbon loops, a knot, two tails, roof bands
function bigBow(car, y, x0 = -0.63) { const B = grp(car, x0, y, 0), gold = M.ribbon, Wd = 1.74;
  box(0.2, 0.025, Wd - 0.36, gold, 0, 0.0, 0, B, 0.008); box(0.7, 0.025, 0.2, gold, 0, 0.0, 0, B, 0.008);
  const loop = (ang, L, Hh, lift, w) => { const G2 = grp(B, 0, 0.08, 0, ang); const pts = [], sides = []; const N = 30;
    for (let i = 0; i <= N; i++) { const a = i / N * P * 2, e = (1 - Math.cos(a)) / 2; pts.push(V3(L * e, Hh * Math.sin(a) * (0.3 + 0.7 * e), 0)); sides.push(V3(0, 0, 1)); }
    ribbon(G2, pts, sides, w, gold); G2.rotation.z = lift; return G2; };
  for (let i = 0; i < 4; i++) loop(i * P / 2 + 0.2, 0.62, 0.42, 0.55, 0.3);
  for (let i = 0; i < 4; i++) loop(i * P / 2 + P / 4 + 0.2, 0.44, 0.3, 1.0, 0.26);
  const k = box(0.24, 0.2, 0.24, gold, 0, 0.14, 0, B, 0.08); k.rotation.y = 0.2;
  for (const s of [-1, 1]) for (const dx of [0.08, -0.12]) { const pts = [V3(dx * 0.4, 0.06, s * 0.1), V3(dx, 0.02, s * 0.45), V3(dx * 1.4, -0.06, s * 0.74), V3(dx * 1.8, -0.3, s * 0.86), V3(dx * 2.2, -0.5, s * 0.9)];
    const c = new THREE.CatmullRomCurve3(pts), pp = c.getPoints(16); ribbon(B, pp, pp.map(() => V3(1, 0, 0)), 0.17, gold); }
  return B; }
function balloons(p, x, y, z, seed = 1) { const g = grp(p, x, y, z), r = rng(seed); const cols = ['#e8141e', '#ffd21a', '#ffffff', '#ff3aa8', '#2ad8e8']; const out = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * P * 2 + r(), bx = Math.cos(a) * 0.22, bz = Math.sin(a) * 0.22, by = 0.55 + r() * 0.35; const m = std(cols[(i + seed) % 5], { roughness: 0.25, metalness: 0.05 });
    const b = sph(0.17, m, bx, by, bz, g, 16, 12); b.scale.set(1, 1.18, 1); noInk(rod([0, 0, 0], [bx, by - 0.2, bz], 0.004, std('#f4f4f4'), g, 4)); out.push({ b, by, ph: r() * 6 }); }
  g.userData.balloons = out; return g; }
function stanchion(p, x, z) { const g = grp(p, x, 0, z); cyl(0.14, 0.16, 0.04, M.brass, 0, 0.02, 0, g, 18); cyl(0.03, 0.03, 0.9, M.brass, 0, 0.47, 0, g, 12); sph(0.05, M.brass, 0, 0.94, 0, g, 12, 10); return g; }
// lattice radio mast (triangular), red/white bands, beacon on top
function mast(p, x, z, h = 14, set) { const g = grp(p, x, 3.6, z), red = std('#e8141e', { roughness: 0.5 }), wht = std('#f4f4f4', { roughness: 0.5 }); const R = 0.32, geosR = [], geosW = [];
  const cn = (i, y) => { const a = i / 3 * P * 2; return V3(Math.cos(a) * R, y, Math.sin(a) * R); };
  for (let k = 0; k < 7; k++) { const y0 = k * h / 7, y1 = (k + 1) * h / 7, tgt = k % 2 ? geosW : geosR;
    for (let i = 0; i < 3; i++) { tgt.push(segGeo(cn(i, y0), cn(i, y1), 0.03, 0.03, 5)); tgt.push(segGeo(cn(i, y0), cn(i + 1, y1), 0.012, 0.012, 4)); tgt.push(segGeo(cn(i, y1), cn(i + 1, y1), 0.014, 0.014, 4)); } }
  merged(geosR, red, g); merged(geosW, wht, g);
  const bc = glowMat('#ff2a1a', 2.2); const b = noInk(sph(0.1, bc, 0, h + 0.1, 0, g, 12, 10)); halo(g, 0, h + 0.1, 0, '#ff3a2a', 1.4, 0.6);
  for (const s of [-1, 1]) { const d = cyl(0.22, 0.22, 0.08, std('#e4e4ea', { roughness: 0.4 }), s * 0.34, h * 0.72, 0, g, 18); d.rotation.z = P / 2; }
  return { g, beacon: bc }; }
function lampPost(p, x, z, h = 6) { const g = grp(p, x, 0, z); cyl(0.2, 0.24, 0.4, M.concrete, 0, 0.2, 0, g, 12); cyl(0.07, 0.09, h, M.pole, 0, h / 2, 0, g, 10); rod([0, h - 0.1, 0], [0.9, h + 0.1, 0], 0.04, M.pole, g, 6); box(0.55, 0.12, 0.3, M.pole, 1.05, h + 0.06, 0, g, 0.03); return g; }
// a palm tree: ringed trunk with a gentle lean, a crown of drooping fronds and coconuts; U.palms collects crowns for sway
function palm(p, x, z, h = 7, seed = 1) { const r = rng(seed), g = grp(p, x, 0, z, r() * P * 2), lean = 0.06 + r() * 0.1, bend = (r() - 0.3) * 0.6;
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(V3(Math.sin(u * 1.6) * lean * h * 0.6 + bend * u * u, u * h, 0)); }
  const geos = []; for (let i = 0; i < 10; i++) geos.push(segGeo(pts[i], pts[i + 1], 0.2 - i * 0.008, 0.19 - i * 0.008, 9)); merged(geos, M.trunk, g);
  const rings = []; for (let i = 1; i < 30; i++) { const u = i / 30, a = pts[Math.floor(u * 10)], b = pts[Math.min(10, Math.floor(u * 10) + 1)], f = u * 10 - Math.floor(u * 10); const c = a.clone().lerp(b, f); const t = new THREE.TorusGeometry(0.2 - u * 0.08 + 0.005, 0.016, 4, 14); t.rotateX(P / 2); t.translate(c.x, c.y, c.z); rings.push(t); }
  noInk(merged(rings, M.trunkD, g)).castShadow = false;
  const C = grp(g, pts[10].x, h, 0); for (let i = 0; i < 3; i++) sph(0.12, M.coco, Math.cos(i * 2.1) * 0.13, -0.15, Math.sin(i * 2.1) * 0.13, C, 10, 8);
  const n = 11 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const a = i / n * P * 2 + r() * 0.3, up = i % 3 === 0 ? 0.45 : 0.05 + r() * 0.25, L = 2.1 + r() * 0.8; const F = grp(C, 0, 0, 0, a); F.rotation.z = 0; frond(F, L, up, 0.42 + r() * 0.12); }
  M.palms.push({ C, ph: r() * 6 }); return g; }
function frond(F, L, up, wid) { const N = 12, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = i / N, sx = u * L, sy = up * L * u - 0.75 * L * u * u * 0.55, w = wid * Math.sin(Math.min(1, u * 1.15) * P) ** 0.6 * (1 - u * 0.3), fold = w * 0.35;
    pos.push(sx, sy - fold, -w, sx, sy + 0.02, 0, sx, sy - fold, w); uv.push(0, u, 0.5, u, 1, u); if (i < N) { const b = i * 3; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = add(new THREE.Mesh(g, M.frond), 0, 0, 0, F); m.rotation.y = 0; m.userData.noInk = true; return m; }

// ---------------- the builder ----------------
export function buildRadio(THREE_, set) { THREE = THREE_; LIGHTS.length = 0; GLOWS.length = 0;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'radio'; const U = g.userData;
  const T = { asphalt: asphaltTex(3), conc: concreteTex(33, '#d8d0c4'), carpet: carpetTex(), foam: foamTex(), stucco: stuccoTex('#f8e2d4', 7), terr: terrazzoTex(), gblock: glassBlockTex() };
  M = { chrome: std('#d8dce4', { metalness: 0.85, roughness: 0.2 }), black: std('#141418', { roughness: 0.8 }), brass: std('#d8a83a', { metalness: 0.8, roughness: 0.3 }), alu: std('#5a6070', { metalness: 0.6, roughness: 0.35 }),
    gold: std('#ffc21a', { metalness: 0.75, roughness: 0.25, emissive: '#6a4000', emissiveIntensity: 0.25 }), ribbon: std('#ffd83a', { metalness: 0.15, roughness: 0.35, emissive: '#e8a000', emissiveIntensity: 0.55, side: THREE.DoubleSide }),
    concrete: texM(T.conc, { roughness: 0.8 }), pole: std('#7a8494', { metalness: 0.5, roughness: 0.4 }), trunk: std('#a08a6a', { roughness: 0.9 }), trunkD: std('#7a6448', { roughness: 0.9 }), coco: std('#6a4a2a', { roughness: 0.6 }),
    frond: new THREE.MeshStandardMaterial({ map: frondTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, emissive: '#0a3a1a', emissiveIntensity: 0.25 }),
    plasticD: std('#2a2e38', { roughness: 0.45 }), haloTex: haloTex(), palms: [] };
  const C_ = { wall: std('#3250d0', { roughness: 0.85 }), wains: std('#1c2256', { roughness: 0.8 }), pink: std('#ff2a8a', { roughness: 0.45 }), ceil: std('#b4b0c8', { roughness: 1.0 }), prodWall: std('#ff9a2a', { roughness: 0.85 }), prodWains: std('#7a2a6a', { roughness: 0.8 }),
    lobbyWall: std('#2ac0c0', { roughness: 0.85 }), trimW: std('#f4f2ee', { roughness: 0.5 }), door: std('#e8e2d4', { roughness: 0.5 }) };
  const memM = new THREE.MeshStandardMaterial({ map: memphisTex(), roughness: 0.6 });
  const XL = -3.5, XR = 3.5, XP = 7.5, ZB = -3.0, ZF = 3.0, ZPF = 1.0, CEIL = 3.0, TH = 0.15;

  // ================= floors and ceilings =================
  { T.carpet.map.repeat.set(5.5, 3); T.carpet.normalMap.repeat.set(5.5, 3);
    const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(XP - XL, ZF - ZB), texM(T.carpet, { roughness: 0.95 })), (XL + XP) / 2, 0.002, (ZB + ZF) / 2, g); fl.rotation.x = -P / 2; fl.castShadow = false; noCheck(fl);
    T.terr.map.repeat.set(6, 1.4); T.terr.normalMap.repeat.set(6, 1.4); const lf = add(new THREE.Mesh(new THREE.PlaneGeometry(11.7, 2.5), texM(T.terr, { roughness: 0.5, color: '#d8ccc4' })), 2.0, 0.003, 4.25, g); lf.rotation.x = -P / 2; lf.castShadow = false; noCheck(lf);
    // ceilings face down (a top debug cam sees through)
    const cl = add(new THREE.Mesh(new THREE.PlaneGeometry(XP - XL + 0.6, 8.6), C_.ceil), 2.0, CEIL, 1.2, g); cl.rotation.x = P / 2; cl.castShadow = false; noCheck(cl);
    // light panels + grid
    for (const [x, z, w, d] of [[-2.0, -1.4, 1.2, 0.6], [0.6, -1.4, 1.2, 0.6], [-2.0, 1.4, 1.2, 0.6], [0.6, 1.4, 1.2, 0.6], [6.7, -0.3, 0.6, 1.2], [1.0, 4.2, 1.6, 0.6], [-2.2, 4.2, 1.2, 0.6], [5.2, 4.2, 1.2, 0.6]]) {
      noShadow(box(w + 0.08, 0.04, d + 0.08, C_.trimW, x, CEIL - 0.02, z, g, 0.01)); noShadow(noInk(box(w, 0.02, d, glowMat('#fff8ec', 0.6), x, CEIL - 0.045, z, g, 0.005))); }
    const grid = []; for (let x = XL + 0.6; x < XP; x += 0.6) grid.push(boxG(0.018, 0.01, 8.4, x, CEIL - 0.006, 1.2)); for (let z = ZB + 0.6; z < 5.5; z += 0.6) grid.push(boxG(XP - XL, 0.01, 0.018, (XL + XP) / 2, CEIL - 0.006, z)); noShadow(noInk(merged(grid, std('#d8d4cc', { roughness: 0.6 }), g))); }

  // ================= interior walls =================
  const WIN = [-2.5, 0.5, 0.95, 2.2], SDOOR = [2.3, 3.2, 0, 2.15], PDOOR = [4.0, 4.9, 0, 2.15];
  { // studio: back, left, right (with the window), front (door)
    wallSeg(g, 'x', ZB - TH / 2, XL - TH, XP + TH, 0, CEIL, TH, C_.wall); wallSeg(g, 'z', XL - TH / 2, ZB, ZF, 0, CEIL, TH, C_.wall);
    wallSeg(g, 'z', XR + TH / 2, ZB, ZF, 0, CEIL, TH, C_.wall, [[WIN[0], WIN[1], WIN[2], WIN[3]]]); wallSeg(g, 'x', ZF + TH / 2, XL - TH, XP + TH, 0, CEIL, TH, C_.wall, [[SDOOR[0], SDOOR[1], SDOOR[2], SDOOR[3]]]);
    // producer room: right wall, front wall (door), back wall painted tangerine on its own face
    wallSeg(g, 'z', XP + TH / 2, ZB, ZF, 0, CEIL, TH, C_.prodWall); wallSeg(g, 'x', ZPF + TH / 2, XR + TH, XP, 0, CEIL, TH, C_.prodWall, [[PDOOR[0], PDOOR[1], PDOOR[2], PDOOR[3]]]);
    noCheck(wbox(XP - XR - TH, CEIL, 0.01, C_.prodWall, (XR + TH + XP) / 2, CEIL / 2, ZB + 0.006, g)).castShadow = false; wallSeg(g, 'z', XR + TH + 0.006, ZB, ZPF, 0, CEIL, 0.01, C_.prodWall, [[WIN[0], WIN[1], WIN[2], WIN[3]]]).forEach(noCheck);
    // wainscot (y 0 .. 0.95), pink chair rail, Memphis band; studio and producer room
    const dress = (axis, c, a0, a1, side, holes, wm) => { const o = c + side * 0.012; wallSeg(g, axis, o, a0, a1, 0, 0.95, 0.02, wm, holes);
      for (const [b0, b1] of (() => { const out = []; let cur = a0; for (const h of [...holes].sort((a, b) => a[0] - b[0])) { if (h[0] > cur) out.push([cur, h[0]]); if (h[2] > 0.95) out.push([h[0], h[1]]); cur = h[1]; } if (cur < a1) out.push([cur, a1]); return out; })()) {
        const L = b1 - b0, mid = (b0 + b1) / 2; const rail = axis === 'x' ? box(L, 0.05, 0.05, C_.pink, mid, 0.97, c + side * 0.03, g, 0.015) : box(0.05, 0.05, L, C_.pink, c + side * 0.03, 0.97, mid, g, 0.015); rail.castShadow = false;
        const mm = memM.clone(); mm.map = memM.map.clone(); mm.map.wrapS = THREE.RepeatWrapping; mm.map.repeat.set(L / 3, 1); mm.map.needsUpdate = true;
        const band = noInk(plane(L, 0.09, mm, axis === 'x' ? mid : c + side * 0.025, 1.06, axis === 'x' ? c + side * 0.025 : mid, g, axis === 'x' ? (side > 0 ? 0 : P) : (side > 0 ? P / 2 : -P / 2))); band.castShadow = false;
        const base = axis === 'x' ? box(L, 0.1, 0.03, M.plasticD, mid, 0.05, c + side * 0.028, g, 0.01) : box(0.03, 0.1, L, M.plasticD, c + side * 0.028, 0.05, mid, g, 0.01); base.castShadow = false; } };
    dress('x', ZB, XL, XR, 1, [], C_.wains); dress('z', XL, ZB, ZF, 1, [], C_.wains); dress('z', XR, ZB, ZF, -1, [[WIN[0], WIN[1], WIN[2], WIN[3]]], C_.wains); dress('x', ZF, XL, XR, -1, [[SDOOR[0], SDOOR[1], SDOOR[2], SDOOR[3]]], C_.wains);
    dress('x', ZB, XR + TH, XP, 1, [], C_.prodWains); dress('z', XP, ZB, ZPF, -1, [], C_.prodWains);
    // studio window: deep frame, two glass panes (studio-angled), sill
    { const zc = (WIN[0] + WIN[1]) / 2, wl = WIN[1] - WIN[0], hh = WIN[3] - WIN[2], yc = (WIN[2] + WIN[3]) / 2, fm = std('#1c1c24', { roughness: 0.4 });
      for (const s of [-1, 1]) { box(0.3, 0.08, wl + 0.16, fm, XR + TH / 2, yc + s * (hh / 2 + 0.04), zc, g, 0.01); box(0.3, hh + 0.16, 0.08, fm, XR + TH / 2, yc, zc + s * (wl / 2 + 0.04), g, 0.01); }
      box(0.36, 0.05, wl + 0.2, C_.pink, XR - 0.03, WIN[2] - 0.02, zc, g, 0.015);
      for (const dx of [-0.04, 0.1]) { const gp = noCheck(plane(wl, hh, glassMat(0.08, '#d8f0ff'), XR + dx, yc, zc, g, P / 2)); gp.renderOrder = 2; gp.rotation.x = dx > 0 ? 0.05 : -0.05; } }
    // doors (closed): studio door with a small window, producer door
    for (const [d, axisZ, col] of [[SDOOR, ZF, '#ffd21a'], [PDOOR, ZPF, '#2ac0c0']]) { const cx = (d[0] + d[1]) / 2, w = d[1] - d[0]; const dm = std(col, { roughness: 0.5 });
      box(w - 0.04, 2.1, 0.05, dm, cx, 1.05, axisZ, g, 0.02); for (const s of [-1, 1]) box(0.06, 2.18, 0.2, C_.trimW, cx + s * (w / 2 + 0.0), 1.09, axisZ, g, 0.01); box(w + 0.12, 0.06, 0.2, C_.trimW, cx, 2.18, axisZ, g, 0.01);
      noInk(box(0.3, 0.4, 0.06, std('#9ac8e0', { roughness: 0.1, metalness: 0.5 }), cx, 1.5, axisZ, g, 0.01)); for (const s of [-1, 1]) cyl(0.03, 0.03, 0.14, M.chrome, cx + w / 2 - 0.12, 1.0, axisZ + s * 0.07, g, 8).rotation.x = P / 2; } }

  // ================= studio dressing =================
  const FOAM = [], foamCols = ['#14c8c8', '#ff2a9a', '#8a3ae8', '#ffc21a'];
  const foamWall = (axis, c, side, a0, cols, y0, rows, start = 0) => { for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = a0 + i * 0.62 + 0.31, y = y0 + j * 0.62 + 0.31, col = foamCols[(i + j * 3 + start) % 4];
    if (axis === 'x') FOAM.push([a, y, c + side * 0.04, 0, 0.58, 0.58, 0.07, col]); else FOAM.push([c + side * 0.04, y, a, P / 2, 0.58, 0.58, 0.07, col]); } };
  // back wall: foam behind the DJ (under the ON AIR), foam strips high on both sides
  foamWall('x', ZB, 1, -1.93, 3, 1.15, 2, 0); foamWall('x', ZB, 1, -1.93, 3, 2.55, 0, 0);
  foamWall('x', ZB, 1, 1.75, 3, 2.33, 1, 1);
  // left wall: two foam blocks around the posters
  foamWall('z', XL, 1, -2.9, 2, 1.2, 3, 2); foamWall('z', XL, 1, 1.7, 2, 1.2, 3, 1);
  // front wall
  foamWall('x', ZF, -1, -3.3, 3, 1.25, 3, 3);
  { const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.08); const fm = texM(T.foam, { roughness: 0.95 }); const im = new THREE.InstancedMesh(geo, fm, FOAM.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
    FOAM.forEach(([x, y, z, ry, sx, sy, sz, c], i) => { q.setFromEuler(new THREE.Euler(0, ry, 0)); m4.compose(V3(x, y, z), q, V3(sx, sy, sz)); im.setMatrixAt(i, m4); im.setColorAt(i, col.set(c)); });
    im.instanceColor.needsUpdate = true; im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; g.add(im); inkInst(im, 0.005); U.foam = im; }

  // ON AIR light box above the DJ
  { const OA = grp(g, -1.0, 2.2, ZB + 0.02); box(0.98, 0.36, 0.14, std('#1a1a20', { roughness: 0.35, metalness: 0.3 }), 0, 0, 0.07, OA, 0.03);
    const ot = canvasTex(512, 160, (x, W, H) => { const gg = x.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#ff3a2a'); gg.addColorStop(1, '#d80a10'); x.fillStyle = gg; x.fillRect(0, 0, W, H); ctext(x, 'ON AIR', W / 2, H / 2 + 4, W * 0.86, 120, '#fff4f0'); });
    const om = new THREE.MeshStandardMaterial({ color: '#ffffff', map: ot, emissive: '#ffffff', emissiveMap: ot, emissiveIntensity: 1.6, roughness: 0.4 }); om.userData.glowK = 1.6; GLOWS.push(om);
    const face = noInk(plane(0.88, 0.27, om, 0, 0, 0.145, OA)); U.onAirMat = om; const hl = halo(OA, 0, 0, 0.3, '#ff2a1a', 2.4, 0.45); const pl = pointLight(set, '#ff3a2a', 2.2, 4, 0, 0, 0.6, OA, 'fixed');
    U.onAir = (k) => { const v = Math.max(0, Math.min(1, k)); om.emissiveIntensity = om.userData.glowK * (0.08 + 0.92 * v); hl.material.opacity = 0.45 * v; pl.intensity = 2.2 * v; }; }
  // broadcast clock, speakers, gold records, cart rack, CD rack (back wall)
  wallClock(g, 0.35, 2.3, ZB + 0.03, 0, 0.42, true);
  speaker(g, -2.45, 2.55, ZB + 0.25, 0.35, 0.25); speaker(g, 0.95, 2.55, ZB + 0.25, -0.35, 0.25);
  goldRecord(g, 2.25, 1.65, ZB + 0.02, 0, 1); goldRecord(g, 2.95, 1.65, ZB + 0.02, 0, 1);
  { // CD rack (floor-standing, x -3.35 .. -2.05), instanced CD spines
    const R = grp(g, -2.7, 0, ZB + 0.17), wd = std('#e8e4dc', { roughness: 0.5 }), Wr = 1.3, Hr = 2.0, Dr = 0.3; for (const s of [-1, 1]) box(0.04, Hr, Dr, wd, s * Wr / 2, Hr / 2, 0, R, 0.01); box(Wr, 0.04, Dr, wd, 0, Hr, 0, R, 0.01); box(Wr, 0.06, Dr, wd, 0, 0.03, 0, R, 0.01); box(Wr, Hr, 0.02, wd, 0, Hr / 2, -Dr / 2, R, 0);
    const r = rng(5), items = [], cols = ['#e8141e', '#ffd21a', '#2ad8e8', '#ff3aa8', '#ffffff', '#1a1a2a', '#3a6ae8', '#2ac85a', '#ff8a1a', '#9a5ae8'];
    for (let sh = 0; sh < 7; sh++) { const y = 0.1 + sh * 0.27; box(Wr - 0.04, 0.025, Dr - 0.02, wd, 0, y - 0.0125, 0, R, 0.006); let x = -Wr / 2 + 0.05; while (x < Wr / 2 - 0.05) { const t = r() < 0.12 ? 0.024 : 0.011; if (r() < 0.04) { x += 0.05; continue; } items.push([x, y + 0.064, 0.01, 0, t, 0.125, 0.142, cols[Math.floor(r() * cols.length)]]); x += t + 0.002; } }
    instBoxes(R, items, std('#ffffff', { roughness: 0.4 }), 0, 0); }
  { // cart rack: wall shelves of broadcast carts with coloured labels (x 0.0 .. 1.4 under the clock? -> right of DJ, y 0.95 .. 1.95)
    const R = grp(g, 1.3, 0, ZB + 0.13), fr = std('#2a2c34', { roughness: 0.4, metalness: 0.4 }), Wr = 1.1; for (const s of [-1, 1]) box(0.03, 1.0, 0.24, fr, s * Wr / 2, 1.45, 0, R, 0.008);
    const items = [], labs = [], r = rng(8), lc = ['#ffd21a', '#ff3aa8', '#2ad8e8', '#ffffff', '#3aff8a'];
    for (let sh = 0; sh < 6; sh++) { const y = 0.99 + sh * 0.165; box(Wr, 0.015, 0.24, fr, 0, y, 0, R, 0.004); for (let i = 0; i < 9; i++) { if (r() < 0.1) continue; const x = -Wr / 2 + 0.07 + i * 0.12; items.push([x, y + 0.075, 0.0, 0, 0.1, 0.13, 0.2, '#2a2a30']); labs.push([x, y + 0.11, 0.101, 0, 0.08, 0.04, 0.004, lc[Math.floor(r() * lc.length)]]); } }
    instBoxes(R, items, std('#ffffff', { roughness: 0.5 }), 0.008, 0.004); instBoxes(R, labs, std('#ffffff', { roughness: 0.6 }), 0, 0); }
  // left wall: neon sign, posters, gold records; front wall: concert poster
  { const nt = canvasTex(1024, 360, (x, W, H) => { x.clearRect(0, 0, W, H); ntext(x, 'HIT 102', W / 2, H * 0.42, W * 0.9, 210, '#ff2a9a'); ntext(x, 'FM', W * 0.82, H * 0.84, W * 0.2, 90, '#2ae8ff'); x.lineWidth = 12; x.strokeStyle = '#ffd21a'; x.shadowColor = '#ffd21a'; x.shadowBlur = 20; x.beginPath(); x.moveTo(W * 0.1, H * 0.84); x.lineTo(W * 0.66, H * 0.84); x.stroke(); });
    const nm = new THREE.MeshBasicMaterial({ map: nt, transparent: true, alphaTest: 0.04, toneMapped: false }); const ns = noCheck(plane(1.5, 0.53, nm, XL + 0.05, 2.35, -0.05, g, P / 2)); halo(g, XL + 0.3, 2.35, -0.05, '#ff3aa8', 2.6, 0.22); pointLight(set, '#ff5ab4', 1.6, 4, XL + 0.5, 2.3, -0.05, g, 'fixed');
    noInk(box(0.02, 0.6, 1.6, std('#141428', { roughness: 0.4 }), XL + 0.02, 2.35, -0.05, g, 0)).castShadow = false; }
  poster(g, 'summer', XL + 0.02, 1.62, -0.6, P / 2, 0.52); poster(g, 'logo', XL + 0.02, 1.62, 0.5, P / 2, 0.52);
  poster(g, 'concert', 1.6, 1.68, ZF - 0.02, P, 0.56); poster(g, 'contest', -0.15, 1.68, ZF - 0.02, P, 0.56);
  for (const [z] of [[2.6]]) goldRecord(g, XL + 0.02, 2.45, z, P / 2, 0.8);
  plant(g, 3.05, 0, 2.55, 1.1, '#ff2a8a'); plant(g, -3.1, 0, 2.6, 1.0, '#ffd21a');
  // studio lights: bright key over the console, warm fills, pink + cyan accents
  pointLight(set, '#fff4e4', 3.6, 9, -1.0, 2.0, -0.3, g, 'fixed'); pointLight(set, '#fff0dc', 2.8, 8, 1.6, 2.0, 1.2, g, 'fixed'); pointLight(set, '#ff7ac8', 2.4, 7, -3.0, 2.2, 2.4, g, 'fixed'); pointLight(set, '#6ae8ff', 2.4, 7, 3.0, 2.2, -2.4, g, 'fixed');

  // ================= the DJ console =================
  const CG = grp(g, -1.0, 0, -1.15); U.console = CG;
  { const lam = std('#3a3e4c', { roughness: 0.45 }), side = std('#22242e', { roughness: 0.5 }), pad = std('#141418', { roughness: 0.7 });
    // main desk: top slab, armrest pad on the DJ edge, fascia (faces +z), side panels
    box(2.4, 0.05, 0.9, lam, 0, 0.75, 0, CG, 0.015); box(2.42, 0.06, 0.1, pad, 0, 0.785, -0.44, CG, 0.03); box(2.4, 0.72, 0.05, side, 0, 0.37, 0.43, CG, 0.01); for (const s of [-1, 1]) box(0.05, 0.72, 0.9, side, s * 1.2, 0.37, 0, CG, 0.01);
    const ft = canvasTex(1600, 480, drawFascia); noInk(plane(2.3, 0.62, std('#ffffff', { map: ft, roughness: 0.5 }), 0, 0.4, 0.457, CG)); box(2.44, 0.04, 0.06, std('#ff2a8a', { roughness: 0.45 }), 0, 0.74, 0.455, CG, 0.015);
    // wings: angled desks either side, wrapping toward the DJ
    for (const s of [-1, 1]) { const Wg = grp(CG, s * 1.62, 0, -0.32, -s * 0.62); box(0.85, 0.05, 0.8, lam, 0, 0.75, 0, Wg, 0.015); box(0.85, 0.72, 0.05, side, 0, 0.37, 0.38, Wg, 0.01); box(0.05, 0.72, 0.8, side, s * 0.42, 0.37, 0, Wg, 0.01); box(0.87, 0.06, 0.08, pad, 0, 0.785, -0.39, Wg, 0.03);
      noInk(plane(0.8, 0.5, std('#ffffff', { map: ft, roughness: 0.5 }), 0, 0.4, 0.407, Wg)).material.map = (() => { const t = ft.clone(); t.repeat.set(0.3, 1); t.offset.set(s > 0 ? 0.7 : 0, 0); t.needsUpdate = true; return t; })();
      if (s < 0) { const TT = turntable(Wg, -0.12, 0.775, 0.06, 0.2); U.platter = TT.platter; rackUnit(Wg, 0.24, 0.775, 0.1, 0, 0.3, 'cd', 1); rackUnit(Wg, 0.24, 0.865, 0.1, 0, 0.3, 'cd', 2); }
      else { for (let i = 0; i < 3; i++) rackUnit(Wg, 0.22, 0.775 + i * 0.13, 0.14, 0, 0.36, 'cart', i + 3);
        const cr = crt(Wg, -0.16, 0.775, 0.06, P + 0.25 - 0.62, (x, W, H) => drawPlaylist(x, W, H, {})); U.monitor = cr.scr; U.monitorGroup = cr.g; } }
    // the mixer: tilted panel with 12 channel strips
    const MX = grp(CG, 0, 0.78, -0.02); MX.rotation.x = -0.2; box(1.6, 0.07, 0.66, std('#2a2e3a', { roughness: 0.4, metalness: 0.3 }), 0, 0.035, 0, MX, 0.02); noInk(box(1.54, 0.004, 0.6, std('#4a4e5c', { roughness: 0.35, metalness: 0.5 }), 0, 0.072, 0, MX, 0));
    const slots = [], caps = { r: [], y: [], b: [], w: [] }, knobs = [], kcap = { r: [], y: [], b: [] }, btn = [], btnOff = []; const r = rng(4);
    for (let i = 0; i < 12; i++) { const x = -0.66 + i * 0.12, grp_ = i < 2 ? 'r' : i < 6 ? 'y' : i < 10 ? 'b' : 'w', fz = -0.13 - (r() * 0.12) * (i === 3 ? 0 : 1);
      slots.push(boxG(0.012, 0.006, 0.22, x, 0.076, -0.15)); caps[grp_].push(boxG(0.055, 0.04, 0.032, x, 0.094, fz));
      for (let k = 0; k < 3; k++) { const kg = new THREE.CylinderGeometry(0.016, 0.019, 0.03, 12); kg.translate(x, 0.09, 0.2 - k * 0.07); knobs.push(kg); const cg = new THREE.CylinderGeometry(0.0165, 0.0165, 0.004, 12); cg.translate(x, 0.106, 0.2 - k * 0.07); kcap[['r', 'y', 'b'][k]].push(cg); }
      (i % 3 === 1 || i === 3 ? btn : btnOff).push(boxG(0.04, 0.016, 0.028, x, 0.082, 0.0)); }
    noInk(merged(slots, M.black, MX)); merged(caps.r, std('#e8141e', { roughness: 0.4 }), MX); merged(caps.y, std('#ffd21a', { roughness: 0.4 }), MX); merged(caps.b, std('#2a8ae8', { roughness: 0.4 }), MX); merged(caps.w, std('#f4f4f4', { roughness: 0.4 }), MX);
    merged(knobs, std('#1c1c22', { roughness: 0.4 }), MX); noInk(merged(kcap.r, std('#ff3a2a'), MX)); noInk(merged(kcap.y, std('#ffd21a'), MX)); noInk(merged(kcap.b, std('#2ad8e8'), MX));
    noInk(merged(btn, glowMat('#3aff6a', 1.6), MX)); noInk(merged(btnOff, std('#d8d4cc', { roughness: 0.4 }), MX));
    // meter bridge with two VU meters and LED ladders (faces the DJ, -z)
    const MB = grp(CG, 0, 0.775, 0.33, P); box(1.3, 0.22, 0.1, std('#22242e', { roughness: 0.4 }), 0, 0.11, 0, MB, 0.02); MB.rotation.x = 0;
    const vt = canvasTex(256, 160, drawVU); U.needles = [vuMeter(MB, -0.4, 0.12, 0.051, vt), vuMeter(MB, 0.4, 0.12, 0.051, vt)];
    const ledG = [], ledY = [], ledR = []; for (let c = 0; c < 4; c++) for (let k = 0; k < 9; k++) { const gg = boxG(0.035, 0.012, 0.006, -0.18 + c * 0.12, 0.04 + k * 0.018, 0.052); (k < 6 ? ledG : k < 8 ? ledY : ledR).push(gg); }
    U.leds = [noInk(merged(ledG, glowMat('#3aff6a', 1.6), MB)), noInk(merged(ledY, glowMat('#ffd21a', 1.4), MB)), noInk(merged(ledR, glowMat('#ff2a1a', 0.5), MB))];
    // mic on its boom (mount at the console's right-rear, the head in front of the DJ's mouth)
    const mic = boomMic(CG, [0.72, 0.775, 0.2], [0.58, 1.5, -0.22], [0.26, 1.34, -0.6]); U.mic = mic.head; mic.head.rotation.set(0.9, 0, 0.45);
    headphones(CG, -0.78, 0.785, -0.2, 0.3); mug(CG, 0.92, 0.775, -0.2, '#ff2a8a');
    noInk(box(0.21, 0.004, 0.29, std('#fffdf4', { roughness: 0.8 }), -0.55, 0.78, -0.3, CG, 0)).rotation.y = 0.15; noInk(box(0.21, 0.004, 0.29, std('#ffe8a8', { roughness: 0.8 }), -0.5, 0.781, -0.28, CG, 0)).rotation.y = -0.1; }
  officeChair(g, -1.0, -2.05, 0, '#e8141e');

  // ================= the producer room =================
  const PB = { x: 5.6, y: 1.45, z: ZB + 0.06 };
  { // desk along the back wall
    const D = grp(g, 5.6, 0, -2.51), top = std('#e8e4dc', { roughness: 0.45 }), body = std('#7a2a6a', { roughness: 0.5 });
    box(3.4, 0.05, 0.78, top, 0, 0.755, 0, D, 0.015); box(3.42, 0.035, 0.05, std('#2ac0c0', { roughness: 0.4 }), 0, 0.735, 0.39, D, 0.012);
    for (const s of [-1, 1]) { box(0.5, 0.72, 0.72, body, s * 1.4, 0.36, 0, D, 0.012); for (let k = 0; k < 3; k++) { noInk(box(0.46, 0.2, 0.01, std('#8a3a7a', { roughness: 0.45 }), s * 1.4, 0.13 + k * 0.23, 0.362, D, 0.006)); box(0.12, 0.02, 0.025, M.chrome, s * 1.4, 0.2 + k * 0.23, 0.37, D, 0.006); } }
    box(2.3, 0.5, 0.03, body, 0, 0.45, -0.3, D, 0.01);
    const ph = deskPhone(g, 4.42, 0.78, -2.42, 0.25); U.phone = ph.g; U.handset = ph.handset;
    // rolodex, papers, clipboard, mug, a second CRT with green text
    { const RX = grp(g, 4.0, 0.78, -2.55, 0.3); box(0.18, 0.03, 0.12, M.plasticD, 0, 0.015, 0, RX, 0.008); for (let i = 0; i < 14; i++) { const c = noInk(box(0.11, 0.07, 0.002, std(i % 3 ? '#fffdf4' : '#ffe8a8'), 0, 0.075, -0.04 + i * 0.006, RX, 0)); c.rotation.x = (i - 7) * 0.08; } rod([-0.08, 0.075, -0.05], [-0.08, 0.075, 0.05], 0.006, M.chrome, RX, 6); rod([0.08, 0.075, -0.05], [0.08, 0.075, 0.05], 0.006, M.chrome, RX, 6); }
    const CB = grp(g, 5.0, 0.785, -2.35, -0.1); box(0.24, 0.008, 0.32, std('#8a5a3a', { roughness: 0.6 }), 0, 0, 0, CB, 0.004); noInk(box(0.21, 0.003, 0.27, std('#fffdf4'), 0, 0.006, 0.015, CB, 0)); box(0.1, 0.02, 0.03, M.chrome, 0, 0.012, -0.14, CB, 0.006);
    const lt = canvasTex(256, 320, (x, W, H) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, W, H); ctext(x, 'CONTEST LOG', W / 2, 26, W * 0.8, 24, '#e8141e'); x.strokeStyle = '#8ab0e8'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(14, 60 + i * 28); x.lineTo(W - 14, 60 + i * 28); x.stroke(); } x.fillStyle = '#1a2a6a'; x.font = '700 18px Poppins'; ['CAR SONG 5:10', 'CALLER 102', 'LINES 1-24', 'PRIZE: SPORTS CAR'].forEach((t, i) => x.fillText(t, 18, 54 + i * 28)); });
    noInk(plane(0.21, 0.27, std('#ffffff', { map: lt }), 0, 0.009, 0.015, CB)).rotation.x = -P / 2;
    mug(g, 6.5, 0.78, -2.3, '#2ad8e8');
    const cr2 = crt(g, 6.9, 0.78, -2.55, -0.35, (x, W, H) => { x.fillStyle = '#04140a'; x.fillRect(0, 0, W, H); x.fillStyle = '#3aff6a'; x.font = '700 34px monospace'; ['LINE STATUS', '------------', 'TRUNKS 24', 'IN USE  00', 'HOLD    00', 'READY_'].forEach((t, i) => x.fillText(t, 30, 60 + i * 56)); x.fillStyle = 'rgba(0,0,0,.3)'; for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 1.5); }, '#d8d0bc');
    U.crt2 = cr2.scr;
    officeChair(g, 4.45, -1.8, P, '#2ac0c0'); }
  { // THE CALL BOARD: housing, painted face with LINE labels, 24 lamps; the CALLER COUNTER screen above
    const B = grp(g, PB.x, PB.y, PB.z); U.board = B; box(BW + 0.1, BH + 0.1, 0.1, std('#d8d0bc', { roughness: 0.5 }), 0, 0, 0.05, B, 0.02);
    const ft = canvasTex(1024, 540, drawBoardFace); noInk(plane(BW, BH, new THREE.MeshStandardMaterial({ map: ft, roughness: 0.6, emissive: '#ffffff', emissiveMap: ft, emissiveIntensity: 0.18 }), 0, 0, 0.101, B));
    const bez = [], lamps = []; for (let i = 0; i < 24; i++) { const [u, v] = lampUV(i); bez.push(boxG(0.15, 0.09, 0.02, u, v, 0.11));
      const m = liveGlow('#5a4a30', 0.05); const l = noInk(box(0.13, 0.07, 0.035, m, u, v, 0.125, B, 0.012)); l.castShadow = false; lamps.push(l); }
    noInk(merged(bez, std('#14161e', { roughness: 0.5 }), B)); U.lamps = lamps;
    // counter screen: black housing, mount arms, the live 1280 x 720 screen
    const CS = grp(g, PB.x, 2.36, ZB + 0.08); box(1.64, 0.96, 0.12, std('#1a1a20', { roughness: 0.35, metalness: 0.3 }), 0, 0, 0.0, CS, 0.03); for (const s of [-1, 1]) box(0.06, 0.06, 0.1, M.alu, s * 0.6, 0.5, -0.04, CS, 0.01);
    const cnt = liveScreen(1.5, 0.84375, 1280, 720, (x, W, H) => drawCounter(x, W, H, { count: 0 })); cnt.mesh.position.set(0, 0, 0.062); CS.add(cnt.mesh); U.counter = cnt; U.counterGroup = CS;
    noInk(box(0.36, 0.05, 0.02, std('#e8141e', { roughness: 0.5 }), 0, -0.5, 0.06, CS, 0.01));
    pointLight(set, '#ffc27a', 1.0, 3.0, 0, -0.55, 0.9, CS, 'fixed');
    // punch-down block + cable loom (right of the board), conduit to the ceiling
    const PD = grp(g, 6.85, 1.55, ZB + 0.03); box(0.42, 0.75, 0.04, std('#f4f2ec', { roughness: 0.5 }), 0, 0, 0.02, PD, 0.01); const clips = []; for (let r = 0; r < 14; r++) for (let c = 0; c < 2; c++) clips.push(boxG(0.14, 0.018, 0.02, -0.09 + c * 0.18, -0.32 + r * 0.05, 0.05)); merged(clips, std('#d8d8d8', { roughness: 0.4, metalness: 0.4 }), PD);
    const wires = [['#2a8ae8', 0], ['#ff8a1a', 1], ['#2ac85a', 2], ['#8a5a3a', 3], ['#9aa0ae', 4]]; for (const [c, i] of wires) { const pts = [V3(6.65 + i * 0.015, 1.8 - i * 0.05, ZB + 0.08), V3(6.45, 1.5 - i * 0.04, ZB + 0.09), V3(6.42, 1.2, ZB + 0.08), V3(6.4 + i * 0.01, 0.9, ZB + 0.06)]; noInk(tube(pts, 0.012, std(c, { roughness: 0.5 }), g, 5)); }
    box(0.08, 1.05, 0.08, std('#c8c4bc', { roughness: 0.6 }), 6.85, 2.45, ZB + 0.06, g, 0.01); }
  poster(g, 'contest', XP - 0.03, 1.75, -1.6, -P / 2, 0.6, '#ffd21a');
  { // whiteboard on the right wall
    const WB = grp(g, XP - 0.03, 1.6, -0.25, -P / 2); box(1.2, 0.8, 0.03, std('#c8ccd4', { metalness: 0.4, roughness: 0.3 }), 0, 0, 0, WB, 0.01);
    const wt = canvasTex(600, 400, (x, W, H) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8141e'; x.font = '800 44px Poppins'; x.fillText('CAR CONTEST!', 30, 64); x.fillStyle = '#1a3ab8'; x.font = '700 34px Poppins'; x.fillText('FRI 6/1  - 5:10 PM', 30, 130); x.fillText('CALLER #102 WINS', 30, 186); x.fillStyle = '#1a8a3a'; x.fillText('WINNER ON AIR LIVE', 30, 242); x.strokeStyle = '#e8141e'; x.lineWidth = 6; x.beginPath(); x.arc(470, 300, 60, 0, 7); x.stroke(); x.fillStyle = '#e8141e'; x.fillText('102', 438, 312); });
    noInk(plane(1.14, 0.74, std('#ffffff', { map: wt, roughness: 0.3 }), 0, 0, 0.017, WB)); box(1.0, 0.03, 0.06, std('#9aa0ae'), 0, -0.42, 0.03, WB, 0.01); }
  wallClock(g, 4.25, 2.35, ZB + 0.03, 0, 0.34, false);
  filingCabinet(g, XP - 0.35, 0.55, -P / 2, '#2ac0c0');
  plant(g, 7.1, 0, -2.1 + 1.0, 0.9, '#ffd21a');
  pointLight(set, '#fff4e4', 2.6, 7, 6.4, 1.9, -1.0, g, 'fixed');

  // ================= lobby =================
  { // walls: the studio front wall's lobby face (teal), reception desk, couch, gold-record wall, plant
    noCheck(wbox(XP - XL + 0.3, CEIL, 0.01, C_.lobbyWall, 2.0, CEIL / 2, ZF + TH + 0.006, g)).castShadow = false;
    const RD = grp(g, -1.6, 0, 4.15); box(2.0, 1.05, 0.6, std('#ff2a8a', { roughness: 0.5 }), 0, 0.525, 0, RD, 0.03); box(2.1, 0.05, 0.7, std('#f4f2ee', { roughness: 0.35 }), 0, 1.07, 0, RD, 0.015);
    const lt = canvasTex(1024, 256, (x, W, H) => { x.fillStyle = '#ff2a8a'; x.fillRect(0, 0, W, H); otext(x, 'HIT 102 FM', W / 2, H / 2, W * 0.8, 150, '#ffffff', '#141432', 12); }); noInk(plane(1.6, 0.4, std('#ffffff', { map: lt, roughness: 0.5 }), 0, 0.6, 0.305, RD));
    const LG = grp(g, -1.6, 2.25, ZF + TH + 0.02); const lg = canvasTex(1024, 300, (x, W, H) => { x.clearRect(0, 0, W, H); otext(x, 'HIT 102', W / 2, H * 0.45, W * 0.9, 200, '#ffd21a', '#141432', 16); }); noInk(plane(1.9, 0.56, new THREE.MeshStandardMaterial({ map: lg, transparent: true, alphaTest: 0.1, roughness: 0.4 }), 0, 0, 0.0, LG));
    for (let i = 0; i < 4; i++) goldRecord(g, 1.2 + i * 0.6, 1.75, ZF + TH + 0.02, 0, 0.85);
    const CO = grp(g, 5.6, 0, 4.0, 0); const cm = std('#7a3ae8', { roughness: 0.75 }); box(1.9, 0.42, 0.8, cm, 0, 0.25, 0, CO, 0.06); box(1.9, 0.5, 0.2, cm, 0, 0.6, -0.32, CO, 0.06); for (const s of [-1, 1]) box(0.2, 0.55, 0.8, cm, s * 0.95, 0.32, 0, CO, 0.06); for (const s of [-1, 1]) box(0.4, 0.4, 0.12, std('#ffd21a', { roughness: 0.8 }), s * 0.45, 0.62, -0.2, CO, 0.06).rotation.z = s * 0.2;
    plant(g, 7.35, 0, 3.35, 1.2, '#2ac0c0'); plant(g, -3.35, 0, 3.4, 1.1, '#ffd21a');
    pointLight(set, '#fff0dc', 1.8, 6, 1.0, 2.3, 4.3, g, 'fixed'); }

  // ================= exterior: shell, facade, sign, awning, mast =================
  const FZ = 5.5, FH = 4.8, SH = 4.2;
  { T.stucco.map.repeat.set(1, 1); const st = texM(T.stucco, { roughness: 0.85 }); st.map.wrapS = st.map.wrapT = THREE.RepeatWrapping;
    const teal = std('#18b0b8', { roughness: 0.6 }), pink = std('#ff5a9a', { roughness: 0.6 }), purple = std('#6a3ac8', { roughness: 0.6 });
    // shell: sides, back, roof (stucco tiles by world UVs)
    wallSeg(g, 'z', -3.75, -3.35, FZ, 0, SH, 0.2, st, [], 2.5); wallSeg(g, 'z', 7.75, -3.35, FZ, 0, SH, 0.2, st, [], 2.5); wallSeg(g, 'x', -3.25, -3.85, 7.85, 0, SH, 0.2, st, [], 2.5);
    const rf = box(11.7, 0.2, 9.0, std('#b8b0a8', { roughness: 0.9 }), 2.0, 3.5, 1.1, g, 0); rf.castShadow = false;
    // facade with the lobby storefront hole (x -2.6 .. 3.6, y 0 .. 2.9)
    wallSeg(g, 'x', FZ, -3.85, 7.85, 0, FH, 0.2, st, [[-2.6, 3.6, 0, 2.9]], 2.5);
    // colour bands: teal base, pink + purple stripes, cornice
    for (const [y, h, m] of [[0.25, 0.5, teal], [3.25, 0.12, pink], [3.42, 0.08, purple], [FH - 0.06, 0.12, teal]]) { const b = wbox(11.8, h, 0.24, m, 2.0, y, FZ + 0.03, g, 1); b.castShadow = false; }
    for (const x of [-3.75, 7.75]) for (const [y, h, m] of [[0.25, 0.5, teal], [SH - 0.06, 0.12, teal]]) { const b = box(0.24, h, 8.9, m, x, y, 1.1, g, 0); b.castShadow = false; }
    // glass-block window on the right of the facade
    { const gb = texM(T.gblock, { roughness: 0.15, metalness: 0.1, emissive: '#bfe8ff', emissiveIntensity: 0.12 }); T.gblock.map.repeat.set(5, 3); T.gblock.normalMap.repeat.set(5, 3); noInk(box(2.6, 1.6, 0.06, gb, 5.6, 1.7, FZ + 0.11, g, 0)).castShadow = false; box(2.75, 0.08, 0.22, pink, 5.6, 0.86, FZ + 0.12, g, 0.02); }
    // storefront: mullions, transom, kick plate, glass, double door
    { const al = std('#2a2c34', { metalness: 0.5, roughness: 0.35 }), xa = -2.6, xb = 3.6, top = 2.9;
      box(xb - xa, 0.1, 0.14, al, (xa + xb) / 2, top - 0.05, FZ, g, 0.01); box(xb - xa, 0.3, 0.12, al, (xa + xb) / 2, 0.15, FZ, g, 0.01); box(xb - xa, 0.06, 0.14, al, (xa + xb) / 2, 2.3, FZ, g, 0.01);
      for (const xx of [xa, -1.0, 0.6, 1.4, 2.2, xb]) box(0.08, top, 0.14, al, xx, top / 2, FZ, g, 0.01);
      const gl = noCheck(plane(xb - xa, top - 0.3, glassMat(0.08, '#d8f0ff'), (xa + xb) / 2, (top + 0.3) / 2, FZ + 0.01, g)); gl.renderOrder = 2;
      for (const xx of [1.0, 1.8]) box(0.03, 0.5, 0.04, M.chrome, xx, 1.1, FZ + 0.09, g, 0.01);
      const dt = canvasTex(256, 128, (x, W, H) => { x.clearRect(0, 0, W, H); ctext(x, 'HIT 102 FM', W / 2, H * 0.35, W * 0.9, 40, '#ff2a8a'); ctext(x, 'ON AIR 24 HOURS', W / 2, H * 0.72, W * 0.9, 22, '#ffffff'); });
      noInk(plane(0.7, 0.35, new THREE.MeshBasicMaterial({ map: dt, transparent: true, alphaTest: 0.1 }), 1.4, 1.55, FZ + 0.02, g)); }
    // awning over the door (teal, slanted)
    { const AW = grp(g, 1.4, 3.0, FZ + 0.65); const am = std('#18b0b8', { roughness: 0.6 }); const aw = box(2.6, 0.06, 1.3, am, 0, 0, 0, AW, 0.02); aw.rotation.x = 0.22; box(2.6, 0.2, 0.05, std('#ff2a8a', { roughness: 0.5 }), 0, -0.18, 0.64, AW, 0.015);
      for (const s of [-1, 1]) rod([s * 1.2, 0.15, -0.6], [s * 1.2, -0.12, 0.6], 0.02, M.chrome, AW, 6); }
    // THE SIGN: a big box sign on the parapet, front face lit
    { const SG = grp(g, 1.4, 4.05, FZ + 0.32); box(5.2, 1.25, 0.32, std('#141432', { roughness: 0.4 }), 0, 0, 0, SG, 0.05); box(5.3, 0.08, 0.34, std('#ffd21a', { roughness: 0.4 }), 0, -0.64, 0, SG, 0.02);
      const stx = canvasTex(2048, 512, (x, W, H) => { const gg = x.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#1a1a52'); gg.addColorStop(1, '#0a0a2a'); x.fillStyle = gg; x.fillRect(0, 0, W, H);
        otext(x, 'HIT 102', W * 0.42, H * 0.52, W * 0.62, 330, '#ffffff', '#ff2a8a', 26); x.fillStyle = '#ffd21a'; rr(x, W * 0.76, H * 0.2, W * 0.19, H * 0.6, 40); x.fill(); ctext(x, 'FM', W * 0.855, H * 0.52, W * 0.15, 220, '#141432');
        for (let i = 0; i < 3; i++) { x.strokeStyle = ['#2ae8ff', '#ff2a8a', '#ffd21a'][i]; x.lineWidth = 18; x.beginPath(); x.arc(W * 0.07, H * 0.5, 40 + i * 50, -0.8, 0.8); x.stroke(); } });
      const sm = new THREE.MeshStandardMaterial({ map: stx, emissive: '#ffffff', emissiveMap: stx, emissiveIntensity: 0.45, roughness: 0.4 }); sm.userData.glowK = 0.45; GLOWS.push(sm); noInk(plane(5.0, 1.1, sm, 0, 0, 0.165, SG));
      for (const s of [-1, 1]) rod([s * 2.0, -0.62, -0.1], [s * 2.0, -0.95, -0.3], 0.03, M.pole, SG, 6); }
    // roof clutter: AC unit, satellite dish, the mast
    { box(1.4, 0.8, 1.0, std('#c8ccd4', { roughness: 0.5, metalness: 0.3 }), -1.8, 4.0, -1.0, g, 0.03); const d = sph(0.7, std('#f4f4f4', { roughness: 0.5 }), 2.4, 4.3, -2.0, g, 20, 10); d.scale.set(1, 1, 0.3); d.rotation.x = -0.6; rod([2.4, 3.6, -2.0], [2.4, 4.1, -1.9], 0.05, M.pole, g, 6);
      const MS = mast(g, 5.8, -1.6, 13); U.beacon = MS.beacon; } }

  // ================= sidewalk, car park, street =================
  { T.asphalt.map.repeat.set(40, 40); T.asphalt.normalMap.repeat.set(40, 40);
    const gr = add(new THREE.Mesh(new THREE.PlaneGeometry(240, 240), texM(T.asphalt, { roughness: 0.6, metalness: 0.05 })), 0, -0.002, 0, g); gr.rotation.x = -P / 2; gr.castShadow = false; noCheck(gr);
    const sw = wbox(40, 0.15, 1.9, texM(T.conc, { roughness: 0.75 }), 2.0, 0.075, 6.55, g, 2.0); sw.castShadow = false; sw.userData.noInk = true; T.conc.map.wrapS = T.conc.map.wrapT = THREE.RepeatWrapping; T.conc.normalMap.wrapS = T.conc.normalMap.wrapT = THREE.RepeatWrapping;
    noInk(box(40, 0.152, 0.16, std('#e8e4d8', { roughness: 0.7 }), 2.0, 0.076, 7.5, g, 0.02)).castShadow = false;
    // planters with hedges and flowers along the facade
    for (const [x0, x1] of [[-3.6, -2.75], [3.8, 7.6]]) { const cx = (x0 + x1) / 2, w = x1 - x0; box(w, 0.4, 0.7, std('#ff5a9a', { roughness: 0.6 }), cx, 0.35, FZ + 0.5, g, 0.03); const hm = std('#2a8a3a', { roughness: 0.8 }); const r = rng(Math.round(cx * 10));
      for (let x = x0 + 0.2; x < x1 - 0.1; x += 0.36) { const b = sph(0.24, hm, x, 0.66, FZ + 0.5, g, 10, 8); b.scale.set(1, 0.8, 1); if (r() < 0.6) noInk(sph(0.05, std(['#ff2a8a', '#ffd21a', '#ffffff'][Math.floor(r() * 3)]), x + 0.1, 0.82, FZ + 0.68, g, 8, 6)); } }
    // parking lines and a disabled bay, red carpet under the car
    const lm = std('#f4f4ee', { roughness: 0.6 }); const ln = []; for (let i = -3; i <= 4; i++) { const x = -1.6 + i * 2.8; if (x > -1.5 && x < 5) continue; ln.push(boxG(0.12, 0.006, 5.0, x, 0.003, 10.2)); } ln.push(boxG(22, 0.006, 0.12, 2.0, 0.003, 12.8)); noInk(merged(ln, lm, g)).castShadow = false;
    const rc = noInk(box(7.0, 0.02, 4.4, std('#d80a20', { roughness: 0.9 }), 1.0, 0.01, 10.6, g, 0.005)); rc.rotation.y = -0.55; rc.castShadow = false;
    // street
    noInk(box(80, 0.15, 3.0, texM(T.conc, { roughness: 0.75 }), 2.0, 0.075, 19.5, g, 0)).castShadow = false; noInk(box(80, 0.152, 0.16, std('#ffd21a', { roughness: 0.6 }), 2.0, 0.076, 21.0, g, 0.02)).castShadow = false;
    const dash = []; for (let x = -40; x < 44; x += 4) dash.push(boxG(2.0, 0.006, 0.14, x, 0.003, 26.5)); dash.push(boxG(84, 0.006, 0.1, 2, 0.003, 26.35)); noInk(merged(dash, std('#ffd21a', { roughness: 0.6 }), g)).castShadow = false;
    noInk(box(80, 0.15, 3.0, texM(T.conc, { roughness: 0.75 }), 2.0, 0.075, 33.0, g, 0)).castShadow = false;
    // palms + a lamp post
    for (const [x, z, h, sd] of [[-5.6, 7.0, 7.5, 3], [9.8, 7.2, 8.2, 5], [-9.5, 19.6, 9.0, 7], [13.5, 19.6, 8.5, 9], [5.0, 19.6, 9.5, 11], [-3.0, 33.0, 9.0, 13], [10.0, 33.5, 10, 15]]) palm(g, x, z, h, sd);
    lampPost(g, -4.6, 12.5, 6); }
  // painted hills backdrop and a few warm clouds
  { const RAD = 150, HT = 60; const bd = liveScreen(1, 1, 8192, 1024, (x, W, H) => drawHills(x, W, H, 8)); const mat = new THREE.MeshBasicMaterial({ map: bd.tex, transparent: true, alphaTest: 0.5, side: THREE.BackSide, fog: false });
    bd.mesh.material = mat; bd.mesh.geometry.dispose(); bd.mesh.geometry = new THREE.CylinderGeometry(RAD, RAD, HT, 128, 1, true); bd.tex.wrapS = THREE.RepeatWrapping; bd.tex.repeat.x = -2; bd.tex.offset.x = 1;
    bd.mesh.position.set(0, HT * 0.38 - 2, 10); bd.mesh.castShadow = false; bd.mesh.receiveShadow = false; g.add(bd.mesh); U.backdrop = bd;
    for (const [x, y, z, s, sd] of [[-120, 70, -300, 16, 1], [80, 85, -330, 20, 2], [260, 60, -200, 14, 3], [-280, 75, 100, 15, 4], [200, 90, 260, 16, 5]]) { const c = K.cloud(THREE, { seed: sd, n: 10, size: s, color: '#fff4ec', shadow: '#d8b8c8' }); c.position.set(x, y, z); c.traverse(m => { m.userData.noInk = true; m.castShadow = false; m.receiveShadow = false; }); g.add(c); } }

  // ================= THE PRIZE CAR, bow, stanchions, banner, balloons =================
  const CX = 1.0, CZ = 10.6, CRY = -0.55;
  { const CAR = coupe(g, CX, CZ, CRY, {}); U.prizeCar = CAR; const BOW = bigBow(CAR, 1.27); U.bow = BOW;
    const r2 = (lx, lz) => [CX + lx * Math.cos(CRY) + lz * Math.sin(CRY), CZ - lx * Math.sin(CRY) + lz * Math.cos(CRY)];
    const posts = [r2(-3.1, -1.95), r2(-3.1, 1.95), r2(3.1, -1.95), r2(3.1, 1.95), r2(0, 1.95)]; for (const [x, z] of posts) stanchion(g, x, z);
    const rope = std('#a8081e', { roughness: 0.8 }); for (const [a, b] of [[1, 4], [4, 3], [0, 1], [2, 3]]) noInk(tube(cat([posts[a][0], 0.9, posts[a][1]], [posts[b][0], 0.9, posts[b][1]], 0.22, 14), 0.022, rope, g, 6));
    // banner on two poles behind the car
    const BN = grp(g, 0.5, 0, 7.85, 0); U.banner = BN; for (const s of [-1, 1]) { cyl(0.04, 0.04, 3.25, M.chrome, s * 1.45, 1.625, 0, BN, 10); cyl(0.2, 0.22, 0.06, M.plasticD, s * 1.45, 0.03, 0, BN, 14); sph(0.06, M.gold, s * 1.45, 3.29, 0, BN, 10, 8); }
    const bt = canvasTex(1400, 420, (x, W, H) => { const gg = x.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#ff2a2a'); gg.addColorStop(1, '#c80a14'); x.fillStyle = gg; x.fillRect(0, 0, W, H);
      x.fillStyle = '#ffd21a'; x.fillRect(0, 0, W, 26); x.fillRect(0, H - 26, W, 26); for (const sx of [110, W - 110]) { x.save(); x.translate(sx, H / 2); x.fillStyle = '#ffd21a'; x.beginPath(); for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? 34 : 80, a = i / 10 * P * 2 - P / 2; x.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); } x.fill(); x.restore(); }
      otext(x, 'WINNER!', W / 2, H * 0.44, W * 0.7, 230, '#ffffff', '#7a0008', 18); ctext(x, 'CALLER 102  -  HIT 102 FM', W / 2, H * 0.82, W * 0.66, 56, '#ffd21a'); });
    const bm = std('#ffffff', { map: bt, roughness: 0.75, side: THREE.DoubleSide }); const bn = noInk(plane(2.8, 0.84, bm, 0, 2.76, 0.0, BN)); bn.castShadow = true;
    for (const s of [-1, 1]) noInk(box(0.04, 0.84, 0.02, std('#ffd21a'), s * 1.41, 2.76, 0.0, BN, 0.005));
    U.balloons = [balloons(g, posts[0][0], 0.95, posts[0][1], 1), balloons(g, posts[2][0], 0.95, posts[2][1], 2)]; }

  // ---- ink, big meshes cast no shadow
  ink(g, 0.009);
  g.traverse(m => { if (!m.isMesh || !m.geometry || m.userData.ink) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, sz = b.max.clone().sub(b.min).multiply(m.scale); if ([sz.x, sz.y, sz.z].filter(v => Math.abs(v) > 2.6).length >= 2) m.castShadow = false; });

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const loc = (o, v = V3(0, 0, 0)) => g.worldToLocal(o.localToWorld(v.clone()));
  const r3 = (v) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  const cnt = loc(U.counter.mesh), mon = loc(U.monitor.mesh), monN = loc(U.monitor.mesh, V3(0, 0, 1)).sub(mon).normalize();
  U.anchors = { seatH: 0.5, djSeat: [-1.0, 0, -2.05, 0], djHands: { hl: [-0.18, 1.22, 0.6], hr: [0.18, 1.22, 0.6] }, djStand: [-2.55, 0, -1.25, 0.9],
    producerSeat: [4.45, 0, -1.8, P], producerHands: { hl: [-0.15, 1.08, 0.56], hr: [0.17, 1.1, 0.52] }, producerStand: [6.95, 0, -0.75, P + 0.6], callBoardFront: [6.5, 0, -1.55, P - 0.35],
    studioWalkers: [[0.9, 0, -0.3, -1.9], [-2.6, 0, -0.4, 1.6], [2.55, 0, -2.3, -0.6]], lobbyDoor: [1.4, 0.15, 6.3, 0], lobbyInside: [1.4, 0, 4.6, P], receptionist: [-1.6, 0, 3.6, 0],
    carSide: [3.45, 0, 12.45, -0.3], carCrowd: [[-2.35, 0, 9.7, 0.45], [-1.15, 0, 8.3, 0.2], [1.75, 0, 8.45, -0.1], [3.5, 0, 9.5, -0.4]],
    carCentre: [CX, 0, CZ, CRY], counter: r3(cnt), monitor: r3(mon), board: [PB.x, PB.y, PB.z + 0.12], phone: r3(loc(U.phone)), mic: r3(loc(U.mic)) };
  const scrD = (w, fov) => (w / 0.8 / 2) / Math.tan(Math.atan(Math.tan(fov / 2 * P / 180) * 1080 / 1920));
  const mf = 50, md = scrD(0.32, mf);
  U.cams = {
    wide: { p: [-2.9, 1.65, 2.65], l: [0.5, 1.0, -2.1], fov: 58 },                                  // studio: DJ at the console, ON AIR, foam, posters
    board: { p: [5.3, 2.0, 0.75], l: [5.6, 1.9, -2.9], fov: 52 },                               // the call board + counter screen, producer at the desk
    counterClose: { p: [cnt.x, cnt.y - 0.05, cnt.z + scrD(1.5, 58)], l: [cnt.x, cnt.y - 0.05, cnt.z], fov: 58 },   // counter fills ~80% of width
    djFace: { p: [-0.74, 1.3, -0.35], l: [-1.0, 1.36, -2.05], fov: 46 },                          // DJ's face at the mic, ON AIR behind
    console: { p: [-0.6, 1.5, -0.55], l: [-1.0, 0.85, -1.6], fov: 50 },                          // hands on the faders
    monitor: { p: [mon.x + monN.x * md, mon.y + monN.y * md, mon.z + monN.z * md], l: [mon.x, mon.y, mon.z], fov: mf },   // INSERT: the playlist CRT
    carReveal: { p: [3.0, 1.3, 18.4], l: [0.55, 2.2, 8.6], fov: 50 },
    window: { p: [1.3, 1.7, 2.2], l: [5.4, 1.55, -2.2], fov: 50 },                                  // through the studio window: producer at the call board                             // the car + bow, banner, building and sign behind
    carWinner: { p: [4.0, 1.5, 16.9], l: [2.25, 1.25, 11.5], fov: 46 },                           // the winner beside the car
  };
  // tick
  U.t = 0; U._states = Array(24).fill(0);
  U.lines = (states, t = U.t) => { U._states = states; for (let i = 0; i < 24; i++) { const s = states[i] | 0, m = U.lamps[i].material;
    if (s === 2) { m.color.set('#ff2a1a'); m.emissive.set('#ff2a1a'); m.emissiveIntensity = 2.2; } else if (s === 1) { const on = Math.sin(t * 18 + i * 1.7) > -0.2; m.color.set(on ? '#ffe02a' : '#7a6a30'); m.emissive.set('#ffd21a'); m.emissiveIntensity = on ? 2.4 : 0.08; } else { m.color.set('#6a5a40'); m.emissive.set('#3a2a10'); m.emissiveIntensity = 0.05; } } };
  U.tick = (t = 0) => { U.t = t; U.needles.forEach((n, i) => { n.rotation.z = 0.55 - 0.9 * (0.5 + 0.35 * Math.sin(t * 7.3 + i) * Math.sin(t * 3.1 + i * 2) + 0.15 * Math.sin(t * 17 + i)); });
    if (U.platter) U.platter.rotation.y = -t * 3.5; U.beacon.emissiveIntensity = (Math.sin(t * 3) > 0 ? 2.4 : 0.4);
    for (const B of U.balloons) for (const b of B.userData.balloons) { b.b.position.y = b.by + Math.sin(t * 1.3 + b.ph) * 0.03; }
    for (const pm of M_PALMS) { pm.C.rotation.z = Math.sin(t * 0.6 + pm.ph) * 0.025; pm.C.rotation.x = Math.sin(t * 0.47 + pm.ph * 1.3) * 0.02; }
    U.lines(U._states, t); };
  const M_PALMS = M.palms; U.palms = M_PALMS; U.tick(0); U.onAir(1);
  M = null;
  return g; }
