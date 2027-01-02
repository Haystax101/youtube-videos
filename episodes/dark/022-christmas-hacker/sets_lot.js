// Set for dark story 022 "Christmas hacker" (007/009/011/013-018 sticky family; rebuilt from the 018 car park): a RALEIGH
// GARDEN-APARTMENT COMPLEX at night, February 1995. Moonlit blue sky, sodium lamps over the car park, white wall packs and
// warm porch lights on the block, lit windows: night, but staged bright and readable. Everything generic: no real brands.
// THE BLOCK: a two-storey red-brick garden-apartment block (x -16..16, front wall face z = -8.0, body to z -18) under a
// gabled shingle roof (eave y 5.9 over the walkway front at z -5.55, ridge y 8.7 at z -12.5). 8 units per floor, 4 m wide,
// unit centres x = -14 + 4 i; each has a steel six-panel door (x ux-1.5 .. ux-0.5, white casing, number plate, porch lamp)
// and a double-hung window with dark green shutters (centre ux + 0.75). Upstairs doors 206 207 208 201 202 203 204 205
// (left to right), downstairs 106 .. 105 the same way. Ground floor y 0.15 (a concrete sidewalk z -8 .. -5.6 under the
// gallery). WALKWAY (upper gallery): floor y 3.0 (U.anchors.walkway.y), z -8.0 .. -5.8 (2.2 m clear), x -16 .. 16, white
// posts every 4 m at z -5.95, a black picket railing (top y 4.0) along z -5.85. STAIR: straight, parallel to the facade,
// in front of the walkway (z -5.8 .. -4.6), foot at x -8.6 (y 0.15), top at x -4.0 onto a landing x -4.0 .. -2.8 that
// opens into the walkway. HERO DOOR 202 upstairs at x 0.5 .. 1.5 (centre x 1.0) with a real opening: U.aptDoor is the
// hinged door group (hinge x 1.5, opens inward); U.aptDoor.userData.open(k) / U.aptDoorOpen(k): 0 shut .. 1 open ~80
// degrees. Behind it a lit one-room flat (x -0.4 .. 3.6, z -12 .. -8.3): a desk with a beige PC, CRT and a phone/modem,
// a mattress, takeaway boxes, a warm lamp (U.flatLight).
// CAR PARK: asphalt from the curb (z -5.6) to z 14, a drive lane, painted bays (2.8 m wide, centres x = 2.8 n, z -1.8..3.4)
// with wheel stops, a second row (z 7 .. 12.2), sodium light poles at (+-9.8, 5.2), lawn beyond with bare oaks and tall
// loblolly pines, pines rising behind the roof, a painted tree-line backdrop with distant lit blocks and a big moon.
// HERO CAR: the engineers' red 90s sedan (roof 1.68, raised for the big heads) nose-in in the bay at (0, 0, 1.0), ry = PI
// (nose z -1.4, just below the hero door). Car-local +x is the driver (left) side, which is world -x. Front side windows
// rolled down (no glass); windshield, rear and rear-side glass clear. Modelled interior: dash with lit gauges and radio,
// steering wheel, seats, console, rear bench, headliner, mirror with a pine air freshener, a handheld SCANNER radio on the
// centre dash (U.scanLCD), a direction-finding YAGI antenna on the passenger dash pointing out of the windshield
// (U.dfAntenna), a magnetic whip on the roof (U.roofAntenna), and the HERO LAPTOP (the signal display) on the driver's lap.
// Builder adds one child Group to `set`; userData:
//   laptop = { canvas, ctx, tex, mesh, draw } (unlit, 1280 x 800, lid screen 0.34 x 0.2125 m): draw on ctx, then set
//     tex.needsUpdate = true. Default drawSignal (export): drawSignal(x, W, H, { k = 0.35, label = 'SIGNAL', sub })
//     draws a chunky signal meter: 10 bars fill with k (0..1, blue -> yellow -> red), a big label, a strength readout.
//   scanLCD = liveScreen (256 x 128, the scanner's LCD); drawScanLCD(x, W, H, { k, freq }) export.
//   dfAntenna (alias cantenna): the yagi group (boom along local +z, grip at local (0, -0.08, -0.19)); reparent it to a
//     hand to hold it.   roofAntenna: the roof whip group.   scanner: the scanner group.
//   aptDoor: hero door group (see above).   aptDoorOpen(k).   flatLight: the flat's lamp (PointLight).
//   tick(t): porch-lamp buzz, a TV flicker in two windows, tree sway (deterministic in t, stills stable).
//   carDoor(k): 0 shut .. 1 the driver's door open ~62 degrees.   heroCar: the car group.  cars: the other parked cars.
//   windows: [{ mesh, mat, lit }] facade window panes.   backdrop: the tree-line liveScreen.   moon: the moon sprite.
//   anchors, cams (set-local, cams[name] = { p, l, fov }); full list at the end of buildLot.
// Suggested ENV for this set (page side): sky top '#16246e', mid '#2e4aa8', horizon '#6a8ad8', glow '#ffc890', fog
//   ['#2a3a7a', 40, 300], hemi ['#a8bcff', '#5a4a6a', 1.9], moon/sun '#c8d4ff' 1.6 from dir (-0.35, 0.8, 0.5), fill 0.55,
//   exposure 1.2, env 0.6.
// Exports: buildLot, drawSignal, drawScanLCD, drawTreeline, LIGHTS, GLOWS.
// Units metres, y up, ground 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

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
// world-unit UV box (tile metres per texture repeat), as in sets_fbi.js
function tbox(w, h, d, T, tile, x, y, z, p, o = {}) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + x) / tile, (pz + z) / tile); else if (nx > 0.5) uv.setXY(i, (pz + z) / tile, (py + y) / tile); else uv.setXY(i, (px + x) / tile, (py + y) / tile); }
  return add(new THREE.Mesh(g, texM(T, o)), x, y, z, p); }
// chunky red brick, cream mortar: 4 bricks x 12 courses per 1 m tile, running bond, a few darker / lighter bricks
function brickTex(seed = 21) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#e2d4bc'; x.fillRect(0, 0, W, H); hx.fillStyle = '#202020'; hx.fillRect(0, 0, W, H);
    const ch = H / 12, bw = W / 4; for (let j = 0; j < 12; j++) for (let i = -1; i < 5; i++) { const X = i * bw + (j % 2 ? bw / 2 : 0) + 3, Y = j * ch + 3, w = bw - 6, h = ch - 6, v = r();
      x.fillStyle = v < 0.12 ? '#8a3424' : v < 0.24 ? '#c8644a' : shade('#b04a34', 0.9 + r() * 0.16); x.fillRect(X, Y, w, h);
      x.fillStyle = 'rgba(255,220,190,.18)'; x.fillRect(X, Y, w, 4); x.fillStyle = 'rgba(60,20,10,.22)'; x.fillRect(X, Y + h - 4, w, 4);
      for (let k = 0; k < 6; k++) { x.fillStyle = r() < 0.5 ? 'rgba(60,20,10,.25)' : 'rgba(255,200,170,.18)'; x.fillRect(X + r() * w, Y + r() * h, 3, 2); }
      hx.fillStyle = '#c8c8c8'; hx.fillRect(X, Y, w, h); } }, { strength: 1.4 }); }
// dark grey-brown three-tab shingles
function shingleTex(seed = 22) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#2a2a34'; x.fillRect(0, 0, W, H); hx.fillStyle = '#303030'; hx.fillRect(0, 0, W, H);
    const ch = H / 8, bw = W / 6; for (let j = 0; j < 8; j++) for (let i = -1; i < 7; i++) { const X = i * bw + (j % 2 ? bw / 2 : 0) + 2, Y = j * ch, v = r();
      x.fillStyle = shade(v < 0.3 ? '#4a4652' : v < 0.6 ? '#5a5462' : '#3e3c48', 0.92 + r() * 0.14); x.fillRect(X, Y, bw - 4, ch - 3); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X, Y + ch - 8, bw - 4, 5);
      hx.fillStyle = '#b0b0b0'; hx.fillRect(X, Y, bw - 4, ch - 8); } }, { strength: 1.3 }); }
// winter lawn: dull green with straw-coloured patches
function lawnTex(seed = 23) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#4a7a3a'; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 70, ['rgb(150,140,70)', 'rgb(60,110,50)', 'rgb(40,80,40)'], 0.15, 0.3, 20, 80);
    for (let i = 0; i < 7000; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(120,170,80,.4)' : 'rgba(170,150,80,.35)'; x.fillRect(r() * W, r() * H, 2, 4); hx.fillStyle = v < 0.5 ? '#ffffff' : '#000000'; hx.fillRect(r() * W, r() * H, 2, 3); } }, { strength: 0.8 }); }
// pine straw beds (orange-brown needles)
function strawTex(seed = 24) {
  return K.paint(THREE, 256, 256, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#9a5a2a'; x.fillRect(0, 0, W, H); x.lineWidth = 2;
    for (let i = 0; i < 900; i++) { const px = r() * W, py = r() * H, a = r() * 6.3, l = 8 + r() * 14; x.strokeStyle = r() < 0.5 ? '#c8783a' : '#6a3a1a'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } }, { strength: 0.8 }); }

// ---------------- painted screens (the signal meter, the scanner LCD) ----------------
const lerpC = (a, b, u) => { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, u).getHexString(); };
const sigCol = (u) => u < 0.5 ? lerpC('#2ad8ff', '#ffe02a', u * 2) : lerpC('#ffe02a', '#ff2a2a', (u - 0.5) * 2);
// chunky signal-strength meter (1280 x 800; scales with W): a big label, 10 rising bars that fill with k, a readout row
export function drawSignal(x, W, H, { k = 0.35, label = 'SIGNAL', sub = null } = {}) { const s = W / 1280; k = Math.max(0, Math.min(1, k));
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1a3a'); g.addColorStop(1, '#16285a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#3a5aa8'; x.lineWidth = 10 * s; rr(x, 16 * s, 16 * s, W - 32 * s, H - 32 * s, 30 * s); x.stroke();
  const col = sigCol(k), found = /FOUND/i.test(label);
  // label bar
  x.fillStyle = found ? '#ff2a2a' : 'rgba(255,255,255,.08)'; rr(x, 44 * s, 40 * s, W - 88 * s, 200 * s, 24 * s); x.fill();
  otext(x, label, W / 2, 142 * s, W - 140 * s, 168 * s, found ? '#ffffff' : col, '#06102a', 22 * s);
  // bars
  const N = 10, bx0 = 90 * s, bw = (W - 180 * s) / N, base = 640 * s, n = k * N;
  for (let i = 0; i < N; i++) { const hgt = (110 + i * 30) * s, X = bx0 + i * bw + 10 * s, w = bw - 20 * s, fillU = Math.max(0, Math.min(1, n - i));
    x.fillStyle = '#26325a'; rr(x, X, base - hgt, w, hgt, 10 * s); x.fill();
    if (fillU > 0) { x.fillStyle = sigCol(i / (N - 1)); x.save(); x.beginPath(); x.rect(X, base - hgt * fillU, w, hgt * fillU); x.clip(); rr(x, X, base - hgt, w, hgt, 10 * s); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(X + 8 * s, base - hgt, 10 * s, hgt); x.restore(); }
    x.strokeStyle = '#06102a'; x.lineWidth = 6 * s; rr(x, X, base - hgt, w, hgt, 10 * s); x.stroke(); }
  // readout row: an antenna icon, the strength, a percentage
  const ry = 724 * s; x.strokeStyle = '#ffffff'; x.lineWidth = 9 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(110 * s, ry + 34 * s); x.lineTo(110 * s, ry - 34 * s); x.moveTo(80 * s, ry - 34 * s); x.lineTo(110 * s, ry - 4 * s); x.lineTo(140 * s, ry - 34 * s); x.stroke();
  for (let i = 1; i <= 2; i++) { x.lineWidth = 7 * s; x.beginPath(); x.arc(110 * s, ry - 34 * s, (26 + i * 22) * s, -0.9, -0.15); x.stroke(); x.beginPath(); x.arc(110 * s, ry - 34 * s, (26 + i * 22) * s, P + 0.15, P + 0.9); x.stroke(); }
  ltext(x, sub || (k > 0.95 ? 'STRONGEST HERE' : k > 0.6 ? 'GETTING STRONGER' : k > 0.3 ? 'WEAK' : 'VERY WEAK'), 190 * s, ry, 680 * s, 58 * s, '#ffffff');
  x.fillStyle = col; rr(x, W - 330 * s, ry - 46 * s, 250 * s, 92 * s, 18 * s); x.fill(); ctext(x, Math.round(k * 100) + '%', W - 205 * s, ry, 220 * s, 72 * s, '#06102a'); }
// the scanner's little LCD (256 x 128): amber backlight, a frequency and a strip of signal blocks
export function drawScanLCD(x, W, H, { k = 0.35, freq = '869.010' } = {}) { x.fillStyle = '#ffb83a'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(120,60,0,.08)'; for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 2);
  ltext(x, freq, 12, H * 0.32, W * 0.7, 46, '#2a1a08'); ltext(x, 'MHz', W * 0.76, H * 0.36, W * 0.22, 22, '#2a1a08', 700);
  for (let i = 0; i < 10; i++) { x.fillStyle = i < Math.round(k * 10) ? '#2a1a08' : 'rgba(42,26,8,.15)'; x.fillRect(12 + i * 23.4, H * 0.62, 18, H * 0.28); } }
// painted backdrop (8192 x 1024 round the set): night tree line of pine crowns and bare branches, a few distant lit blocks,
// a water tower; transparent above (the sky dome shows through)
export function drawTreeline(x, W, H, seed = 5) { const r = rng(seed); x.clearRect(0, 0, W, H); const hz = H * 0.66;
  // distant blocks with lit windows
  for (let i = 0; i < 46; i++) { const bx = r() * W, bw = 120 + r() * 200, bh = 40 + r() * 70; x.fillStyle = shade('#2a3466', 0.9 + r() * 0.2); x.fillRect(bx, hz - bh, bw, bh + 30);
    x.fillStyle = '#3a4478'; x.beginPath(); x.moveTo(bx - 8, hz - bh); x.lineTo(bx + bw / 2, hz - bh - 26); x.lineTo(bx + bw + 8, hz - bh); x.fill();
    for (let j = 0; j < bw / 26; j++) for (let k = 0; k < 2; k++) if (r() < 0.45) { x.fillStyle = r() < 0.7 ? '#ffd27a' : '#bfe0ff'; x.fillRect(bx + 8 + j * 26, hz - bh + 12 + k * 30, 12, 14); } }
  // a water tower
  { const tx = W * 0.62; x.fillStyle = '#34407a'; for (const s of [-1, 1]) x.fillRect(tx + s * 40 - 4, hz - 230, 8, 230); x.beginPath(); x.ellipse(tx, hz - 260, 80, 46, 0, 0, 7); x.fill(); x.fillRect(tx - 80, hz - 300, 160, 40); x.beginPath(); x.ellipse(tx, hz - 300, 80, 22, 0, 0, 7); x.fill(); x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(tx, hz - 328, 6, 0, 7); x.fill(); }
  // tree line: pine crowns (layered jagged blobs on thin trunks) and bare round crowns of fine branches
  const pine = (px, base, h, col) => { x.fillStyle = col; x.fillRect(px - 3, base - h, 6, h); for (let i = 0; i < 6; i++) { const yy = base - h * (0.62 + i * 0.07), w = 40 - i * 4; x.beginPath(); for (let a = 0; a <= 12; a++) { const ang = a / 12 * P * 2, rr2 = w * (0.75 + 0.25 * ((a % 2) ? 1 : 0.6)); x.lineTo(px + Math.cos(ang) * rr2, yy + Math.sin(ang) * rr2 * 0.45); } x.fill(); } };
  const bare = (px, base, h, col) => { x.strokeStyle = col; x.lineCap = 'round'; const br = (X, Y, a, l, w, d) => { const X2 = X + Math.sin(a) * l, Y2 = Y - Math.cos(a) * l; x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke(); if (d > 0) { br(X2, Y2, a - 0.45 - r() * 0.2, l * 0.72, w * 0.66, d - 1); br(X2, Y2, a + 0.45 + r() * 0.2, l * 0.72, w * 0.66, d - 1); } }; br(px, base, (r() - 0.5) * 0.2, h * 0.32, 10, 6); };
  for (let i = 0; i < 260; i++) { const px = r() * W, h = 150 + r() * 200; if (r() < 0.55) pine(px, hz + 30, h, r() < 0.5 ? '#16204a' : '#1a2656'); else bare(px, hz + 30, h, r() < 0.5 ? '#1e2a5a' : '#25306a'); }
  x.fillStyle = '#141c44'; x.fillRect(0, hz + 10, W, H - hz); }
// the moon: pale disc with soft craters (alpha)
function moonTex() { return canvasTex(256, 256, (c, W) => { c.clearRect(0, 0, W, W); const g = c.createRadialGradient(W / 2, W / 2, W * 0.28, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(220,230,255,.5)'); g.addColorStop(1, 'rgba(220,230,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W);
  c.fillStyle = '#f6f4e8'; c.beginPath(); c.arc(W / 2, W / 2, W * 0.3, 0, 7); c.fill(); c.fillStyle = 'rgba(170,170,190,.45)'; for (const [u, v, rr2] of [[0.42, 0.42, 0.07], [0.58, 0.5, 0.05], [0.47, 0.6, 0.045], [0.6, 0.36, 0.03], [0.38, 0.56, 0.03]]) { c.beginPath(); c.arc(W * u, W * v, W * rr2, 0, 7); c.fill(); } }); }
// a facade window texture: warm room behind curtains / blinds, a TV-blue room, or dark (moon reflection)
function windowTex(kind, seed) { return canvasTex(256, 320, (c, W, H) => { const r = rng(seed);
  if (kind === 'dark') { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a3a7a'); g.addColorStop(1, '#141c44'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(200,220,255,.25)'; c.beginPath(); c.moveTo(W * 0.15, 0); c.lineTo(W * 0.4, 0); c.lineTo(W * 0.1, H); c.lineTo(0, H); c.closePath(); c.fill(); return; }
  const warm = kind === 'tv' ? ['#5ab8ff', '#2a6ad8'] : kind === 'b' ? ['#ffd890', '#ff9a3a'] : ['#ffe6a8', '#ffb048'];
  const g = c.createRadialGradient(W * 0.5, H * 0.4, 10, W * 0.5, H * 0.5, H * 0.7); g.addColorStop(0, warm[0]); g.addColorStop(1, warm[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (kind === 'b') { c.fillStyle = 'rgba(160,90,30,.35)'; for (let y = 0; y < H * 0.55; y += 16) c.fillRect(0, y, W, 9); }
  else { const cc = ['#c4282a', '#2a6a4a', '#e8a83a', '#6a3a8a'][Math.floor(r() * 4)]; for (const s of [0, 1]) { c.fillStyle = cc; c.beginPath(); const x0 = s ? W : 0, x1 = s ? W * 0.72 : W * 0.28; c.moveTo(x0, 0); c.lineTo(x1, 0); c.quadraticCurveTo(x1 + (s ? 20 : -20), H * 0.5, s ? W * 0.82 : W * 0.18, H); c.lineTo(x0, H); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 4; i++) c.fillRect(s ? W - 12 - i * 16 : 6 + i * 16, 0, 4, H); } c.fillStyle = cc; c.fillRect(0, 0, W, 18); }
  // a lamp or a plant silhouette on the sill
  if (r() < 0.6) { c.fillStyle = 'rgba(60,30,20,.55)'; if (r() < 0.5) { c.fillRect(W * 0.46, H * 0.72, 10, H * 0.2); c.beginPath(); c.moveTo(W * 0.38, H * 0.72); c.lineTo(W * 0.6, H * 0.72); c.lineTo(W * 0.56, H * 0.6); c.lineTo(W * 0.42, H * 0.6); c.fill(); } else { c.fillRect(W * 0.6, H * 0.86, 40, 30); for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(W * 0.6 + 20 + Math.cos(i) * 18, H * 0.8, 8, 22, i, 0, 7); c.fill(); } } }
  if (kind === 'tv') { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(W * 0.3, H * 0.45, W * 0.4, H * 0.3); } }); }
// steel six-panel door, painted (front at +z)
function doorTex(col) { return canvasTex(200, 420, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); const pn = [[0.12, 0.06, 0.34, 0.16], [0.54, 0.06, 0.34, 0.16], [0.12, 0.28, 0.34, 0.3], [0.54, 0.28, 0.34, 0.3], [0.12, 0.66, 0.34, 0.28], [0.54, 0.66, 0.34, 0.28]];
  for (const [u, v, w, h] of pn) { c.fillStyle = shade(col, 0.78); c.fillRect(W * u, H * v, W * w, H * h); c.fillStyle = shade(col, 1.18); c.fillRect(W * u + 6, H * v + 6, W * w - 12, H * h - 12); c.fillStyle = col; c.fillRect(W * u + 12, H * v + 12, W * w - 24, H * h - 24); } }); }
function plateTex(num) { return canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#f8f4e8'; rr(c, 4, 4, W - 8, H - 8, 18); c.fill(); c.strokeStyle = '#1a1a22'; c.lineWidth = 8; c.stroke(); ctext(c, num, W / 2, H / 2 + 4, W * 0.82, 96, '#1a1a22'); }); }

// ---------------- props ----------------
// ---------------- props ----------------
// a 90s sedan, front toward +z at ry 0. Driver (left-hand drive) at local +x. o.interior builds the cabin and
// leaves the front windows open; otherwise all windows are tinted glass. o.suv: taller roof, upright tail.
function sedan(p, x, z, ry, o = {}) {
  const { color = '#9a1c2a', interior = false, suv = false, plate = 'QWK 274' } = o;
  const g = grp(p, x, 0, z, ry), body = std(color, { roughness: 0.26, metalness: 0.5 }), trim = std('#1c1e26', { roughness: 0.6 }), chrome = M.chrome, tyre = std('#1a1a1e', { roughness: 0.85 });
  const HW = 0.91, ZF = 2.4, ZR = suv ? -2.25 : -2.4, BELT = suv ? 1.12 : 1.0, ROOF = suv ? 1.84 : interior ? 1.68 : 1.6, WF = 1.45, WR = suv ? -1.35 : -1.4, WRAD = 0.34, ZW = suv ? 1.25 : 0.95, ZT = suv ? -2.15 : -1.92, ZA = suv ? 0.75 : 0.1, ZC = suv ? -2.05 : -1.28;
  const bot = (zz) => { let b = 0.27; for (const wz of [WF, WR]) { const d = Math.abs(zz - wz); if (d < 0.44) b = Math.max(b, WRAD + Math.sqrt(0.44 * 0.44 - d * d)); } return b; };
  const top = (zz) => zz > ZW ? BELT - 0.03 - (zz - ZW) / (ZF - ZW) * 0.13 : zz < ZT ? BELT - (ZT - zz) / Math.max(0.1, ZT - ZR) * 0.05 : BELT;
  const prof = (z0, z1) => { const pts = []; for (let zz = z0; zz < z1 - 1e-6; zz += 0.08) pts.push([zz, top(zz)]); pts.push([z1, top(z1)]);
    if (z1 >= ZF - 1e-6) pts.push([ZF + 0.05, top(ZF) - 0.08], [ZF + 0.07, 0.56], [ZF + 0.04, 0.34], [ZF - 0.06, 0.27]);
    for (let zz = z1 - (z1 >= ZF - 1e-6 ? 0.08 : 0); zz > z0 + 1e-6; zz -= 0.04) pts.push([zz, bot(zz)]); pts.push([z0, bot(z0)]);
    if (z0 <= ZR + 1e-6) { pts.pop(); pts.push([ZR + 0.06, 0.27], [ZR - 0.03, 0.36], [ZR - 0.05, 0.62], [ZR - 0.02, top(ZR) - 0.04]); } return pts; };
  const solid = (z0, z1) => extrudeX(prof(z0, z1), -HW, 2 * HW, body, g, 0.05);
  solid(ZW - 0.02, ZF); solid(ZR, ZT + 0.02);
  // cabin sides: fixed rear piece, the front door as its own hinged group (driver door = U.carDoor)
  const doors = {};
  for (const s of [-1, 1]) { const x0 = s > 0 ? HW - 0.07 : -HW; extrudeX(prof(ZT, -0.41), x0, 0.07, body, g, 0.015);
    const D = grp(g, s * HW, 0, ZW); doors[s] = D; const pan = extrudeX(prof(-0.38, ZW - 0.03), x0, 0.07, body, D, 0.015); pan.position.set(-s * HW, 0, -ZW);
    if (interior) box(0.03, 0.5, ZW + 0.3, std('#6a6258', { roughness: 0.8 }), -s * 0.075, 0.72, -(ZW + 0.38) / 2 - 0.02, D, 0.01);
    box(0.02, 0.03, 0.16, chrome, s * 0.012, 0.86, -0.95, D, 0.008);   // handle
    box(0.12, 0.1, 0.16, body, s * 0.08, BELT + 0.04, -0.2, D, 0.03); noInk(box(0.01, 0.08, 0.13, std('#a8c8e8', { roughness: 0.05, metalness: 0.8 }), s * 0.14, BELT + 0.04, -0.2, D, 0));   // mirror
    if (interior) box(0.025, 0.02, ZW + 0.3, std('#28303a', { roughness: 0.2, metalness: 0.4 }), -s * 0.04, BELT + 0.012, -(ZW + 0.38) / 2 - 0.02, D, 0.008);   // lowered glass edge
    box(0.03, 0.02, 1.0, chrome, s * HW + s * 0.005, BELT - 0.03, -1.2, g, 0.008);   // rear belt chrome
    // greenhouse: A, B, C pillars and the roof rail
    rod([s * (HW - 0.1), BELT, ZW - 0.02], [s * 0.72, ROOF - 0.04, ZA], 0.035, body, g, 8); rod([s * (HW - 0.06), BELT, ZT + 0.1], [s * 0.72, ROOF - 0.04, ZC], 0.05, body, g, 8);
    rod([s * (HW - 0.04), BELT, -0.41], [s * 0.735, ROOF - 0.04, -0.47], 0.035, trim, g, 6); rod([s * 0.72, ROOF - 0.045, ZA], [s * 0.72, ROOF - 0.045, ZC], 0.03, body, g, 6);
    // rear side glass (closed, clear) between B and C
    const gx = (yy) => s * ((HW - 0.05) + (0.73 - (HW - 0.05)) * (yy - BELT) / (ROOF - 0.05 - BELT));
    noCheck(quad([gx(BELT + 0.01), BELT + 0.01, -0.45], [gx(BELT + 0.01), BELT + 0.01, ZT + 0.14], [gx(ROOF - 0.06), ROOF - 0.06, ZC + 0.05], [gx(ROOF - 0.06), ROOF - 0.06, -0.47], M.glass, g));
    if (!interior) noCheck(quad([gx(BELT + 0.01), BELT + 0.01, ZW - 0.05], [gx(BELT + 0.01), BELT + 0.01, -0.39], [gx(ROOF - 0.06), ROOF - 0.06, -0.45], [gx(ROOF - 0.06), ROOF - 0.06, ZA - 0.03], M.tint, g)); }
  box(1.5, 0.06, ZA - ZC, body, 0, ROOF - 0.03, (ZA + ZC) / 2, g, 0.03); if (!interior) box(1.4, 0.4, ZA - ZC, trim, 0, ROOF - 0.25, (ZA + ZC) / 2, g, 0.02).castShadow = false;
  noCheck(quad([-0.8, BELT + 0.02, ZW - 0.02], [0.8, BELT + 0.02, ZW - 0.02], [0.7, ROOF - 0.05, ZA], [-0.7, ROOF - 0.05, ZA], interior ? M.glass : M.tint, g));
  noCheck(quad([0.8, BELT + 0.02, ZT + 0.04], [-0.8, BELT + 0.02, ZT + 0.04], [-0.7, ROOF - 0.05, ZC], [0.7, ROOF - 0.05, ZC], interior ? M.glass : M.tint, g));
  if (!interior) box(1.56, 0.06, ZW - ZT, trim, 0, BELT - 0.04, (ZW + ZT) / 2, g, 0.02);   // dark cabin floor behind tinted glass
  // wheels: tyre, alloy with five spokes, wheel houses
  for (const s of [-1, 1]) for (const wz of [WF, WR]) { const W = grp(g, s * 0.79, WRAD, wz); const t = cyl(WRAD, WRAD, 0.23, tyre, 0, 0, 0, W, 24); t.rotation.z = P / 2;
    const rim = cyl(0.22, 0.22, 0.235, std('#c8ccd4', { metalness: 0.85, roughness: 0.25 }), 0, 0, 0, W, 20); rim.rotation.z = P / 2; noInk(rim);
    const dk = cyl(0.19, 0.19, 0.24, std('#3a3c44', { roughness: 0.5 }), 0, 0, 0, W, 16); dk.rotation.z = P / 2; dk.castShadow = false;
    for (let i = 0; i < 5; i++) { const sp = box(0.03, 0.2, 0.05, chrome, s * 0.122, 0, 0, W, 0.01); sp.rotation.x = i / 5 * P * 2; sp.position.set(s * 0.122, Math.cos(i / 5 * P * 2) * 0.09, Math.sin(i / 5 * P * 2) * 0.09); }
    cyl(0.05, 0.05, 0.25, chrome, 0, 0, 0, W, 10).rotation.z = P / 2;
    box(0.3, 0.46, 0.9, M.black, s * 0.7, 0.58, wz, g, 0.04).castShadow = false; }
  box(1.25, 0.42, 0.95, M.black, 0, 0.55, WF, g, 0.02).castShadow = false; box(1.6, 0.06, ZF - ZR - 0.2, M.black, 0, 0.16, (ZF + ZR) / 2, g, 0.02).castShadow = false;
  // nose: grille, headlights, bumper lip;  tail: lights, plate, bumper strip
  box(0.86, 0.15, 0.06, trim, 0, 0.66, ZF + 0.04, g, 0.03); for (let i = 0; i < 3; i++) noInk(box(0.8, 0.012, 0.02, chrome, 0, 0.62 + i * 0.04, ZF + 0.075, g, 0));
  box(1.7, 0.08, 0.1, trim, 0, 0.33, ZF + 0.0, g, 0.03);
  for (const s of [-1, 1]) { const hl = noInk(box(0.34, 0.12, 0.1, glowMat('#eef6ff', 0.55), s * 0.6, 0.72, ZF - 0.0, g, 0.04)); hl.rotation.y = s * 0.28; hl.castShadow = false;
    noInk(box(0.36, 0.14, 0.1, glowMat('#ff1a2a', 0.85), s * 0.6, 0.83, ZR - 0.015, g, 0.04)).castShadow = false; noInk(box(0.08, 0.1, 0.105, glowMat('#ff9a1a', 0.5), s * 0.38, 0.83, ZR - 0.012, g, 0.02)); }
  box(1.72, 0.12, 0.08, trim, 0, 0.44, ZR - 0.02, g, 0.03);
  { const pl = noInk(plane(0.34, 0.17, std('#ffffff', { map: canvasTex(340, 170, (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a3a8a'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#d8e8f8'; c.fillRect(8, 8, W - 16, 40); ctext(c, 'NORTH CAROLINA', W / 2, 30, W * 0.7, 26, '#1a3a8a'); ctext(c, plate, W / 2, 104, W * 0.86, 76, '#1a2a6a'); ctext(c, 'First in Flight', W / 2, 150, W * 0.5, 18, '#c4282a', 700); }), roughness: 0.4 }), 0, 0.62, ZR - 0.06, g, P)); pl.castShadow = false; }
  g.userData.doors = doors; g.userData.dims = { HW, ZF, ZR, BELT, ROOF, ZW, ZT, ZA, ZC };
  if (interior) carInterior(g, { HW, ZW, ZT, ZA, ZC, BELT, ROOF, body, trim, chrome });
  return g; }
function carInterior(g, { HW, ZW, ZT, ZA, ZC, BELT, ROOF, body, trim, chrome }) { const U = g.userData;
  const seatM = std('#c8946a', { roughness: 0.78 }), seatD = std('#9a6c4a', { roughness: 0.8 }), dash = std('#3a3a44', { roughness: 0.7 }), dashT = std('#2a2a32', { roughness: 0.75 }), carpet = std('#3a3640', { roughness: 0.95 });
  box(1.66, 0.06, ZW - ZT, carpet, 0, 0.21, (ZW + ZT) / 2, g, 0.01).castShadow = false; box(1.7, 0.5, 0.06, carpet, 0, 0.46, ZW - 0.02, g, 0.01);
  noInk(plane(1.4, ZA - ZC, std('#d8d0c0', { roughness: 0.9, side: THREE.DoubleSide }), 0, ROOF - 0.065, (ZA + ZC) / 2, g)).rotation.x = P / 2;
  // dashboard: a soft wedge across the car, instrument hood on the driver side, centre stack with a lit radio
  const DZ0 = 0.5; box(1.74, 0.3, ZW - DZ0 + 0.05, dash, 0, 0.86, (ZW + DZ0) / 2, g, 0.06); box(1.7, 0.06, 0.32, dashT, 0, 1.02, ZW - 0.2, g, 0.03);
  box(0.46, 0.12, 0.22, dashT, 0.42, 1.03, DZ0 + 0.12, g, 0.05);
  const gauges = noInk(plane(0.38, 0.1, new THREE.MeshBasicMaterial({ map: canvasTex(380, 100, (c, W, H) => { c.fillStyle = '#121218'; c.fillRect(0, 0, W, H); for (const [cx, r2] of [[110, 44], [270, 44], [190, 30]]) { c.strokeStyle = '#4ae8ff'; c.lineWidth = 5; c.beginPath(); c.arc(cx, 54, r2, P * 0.8, P * 2.2); c.stroke(); c.strokeStyle = '#ff6a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, 54); c.lineTo(cx + Math.cos(P * 1.3) * r2 * 0.8, 54 + Math.sin(P * 1.3) * r2 * 0.8); c.stroke(); } }), toneMapped: false }), 0.42, 0.94, DZ0 + 0.005, g, P));
  box(0.32, 0.36, 0.08, dashT, 0, 0.78, DZ0 + 0.02, g, 0.03); noInk(plane(0.22, 0.06, new THREE.MeshBasicMaterial({ map: canvasTex(220, 60, (c, W, H) => { c.fillStyle = '#061a20'; c.fillRect(0, 0, W, H); ctext(c, '97.3 FM', W / 2, H / 2, W * 0.8, 40, '#4ae8ff'); }), toneMapped: false }), 0, 0.88, DZ0 - 0.025, g, P));
  for (const yy of [0.74, 0.66]) for (const xx of [-0.08, 0, 0.08]) cyl(0.018, 0.018, 0.03, chrome, xx, yy, DZ0 - 0.03, g, 10).rotation.x = P / 2;
  for (const s of [-1, 1]) box(0.16, 0.05, 0.03, dashT, s * 0.68, 0.98, DZ0 - 0.01, g, 0.015);   // vents
  // steering wheel (driver side +x), column
  { const SW = grp(g, 0.42, 0.93, 0.42); SW.rotation.x = -0.95; const rim = add(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 10, 32), trim), 0, 0, 0, SW); rim.rotation.x = 0;
    cyl(0.06, 0.06, 0.05, trim, 0, 0, 0, SW, 16).rotation.x = P / 2; for (const a of [0, P * 0.8, P * 1.2]) { const sp = box(0.025, 0.16, 0.02, trim, Math.sin(a) * 0.08, -Math.cos(a) * 0.08, 0, SW, 0.008); sp.rotation.z = a; }
    rod([0.42, 0.93, 0.42], [0.42, 0.88, 0.62], 0.035, trim, g, 8); }
  // front seats (cushion top y 0.55; the sticky figure's root sits on the carpet at y 0.24 with seat 0.31)
  const seat = (sx) => { const S = grp(g, sx, 0, 0); box(0.52, 0.14, 0.54, seatM, 0, 0.48, -0.14, S, 0.06); box(0.42, 0.06, 0.46, seatD, 0, 0.56, -0.13, S, 0.03);
    const B = grp(S, 0, 0.52, -0.42); B.rotation.x = -0.2; box(0.5, 0.68, 0.14, seatM, 0, 0.36, -0.04, B, 0.07); box(0.38, 0.5, 0.04, seatD, 0, 0.36, 0.035, B, 0.02);
    box(0.3, 0.17, 0.1, seatM, 0, 0.84, -0.06, B, 0.05); rod([-0.08, 0.68, -0.06], [-0.08, 0.76, -0.06], 0.01, chrome, B, 6); rod([0.08, 0.68, -0.06], [0.08, 0.76, -0.06], 0.01, chrome, B, 6);
    box(0.4, 0.34, 0.3, std('#2a2a30', { roughness: 0.8 }), 0, 0.27, -0.14, S, 0.03); return S; };
  seat(0.42); seat(-0.42);
  // console, gear lever, a soda cup; rear bench and parcel shelf
  box(0.22, 0.24, 0.7, dash, 0, 0.36, 0.05, g, 0.04); box(0.2, 0.08, 0.36, dashT, 0, 0.5, -0.28, g, 0.03); rod([0, 0.48, 0.22], [0, 0.62, 0.18], 0.012, chrome, g, 6); sph(0.03, trim, 0, 0.63, 0.18, g, 10, 8);
  { const C = grp(g, -0.04, 0.48, -0.08); cyl(0.04, 0.032, 0.15, std('#e8302a', { roughness: 0.5 }), 0, 0.075, 0, C, 14); cyl(0.042, 0.042, 0.012, std('#ffffff', { roughness: 0.4 }), 0, 0.155, 0, C, 14); rod([0.01, 0.15, 0], [0.025, 0.25, 0.01], 0.005, std('#ffd23a'), C, 5); }
  box(1.6, 0.16, 0.5, seatM, 0, 0.47, -1.25, g, 0.06); { const B = grp(g, 0, 0.5, -1.52); B.rotation.x = -0.25; box(1.6, 0.6, 0.14, seatM, 0, 0.3, 0, B, 0.07); } box(1.5, 0.04, 0.34, dashT, 0, BELT + 0.02, ZT + 0.22, g, 0.01);
  // rear-view mirror with a pine-tree air freshener
  { const RM = grp(g, 0, ROOF - 0.12, ZA - 0.08); rod([0, 0.05, 0.02], [0, -0.01, 0], 0.008, trim, RM, 5); box(0.24, 0.07, 0.03, trim, 0, -0.03, 0, RM, 0.02); noInk(box(0.22, 0.055, 0.005, std('#a8c8e8', { roughness: 0.05, metalness: 0.8 }), 0, -0.03, -0.017, RM, 0));
    rod([0, -0.06, 0], [0, -0.16, 0], 0.002, std('#e8e8e8'), RM, 3); noInk(plane(0.05, 0.07, new THREE.MeshStandardMaterial({ map: canvasTex(64, 90, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#2aa84a'; c.beginPath(); c.moveTo(32, 4); c.lineTo(58, 74); c.lineTo(6, 74); c.closePath(); c.fill(); c.fillStyle = '#7ad84a'; c.beginPath(); c.moveTo(32, 4); c.lineTo(44, 40); c.lineTo(20, 40); c.closePath(); c.fill(); c.fillStyle = '#a8743a'; c.fillRect(28, 74, 8, 14); }), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), 0, -0.2, 0, RM)).rotation.y = 0.4; }
  // direction-finding YAGI on the passenger side of the dash, pointing out through the windshield (U.dfAntenna; alias
  // U.cantenna): a boom with five elements, a pistol grip with a trigger, a coax tail. Local: boom along +z (forward).
  { const CA = grp(g, -0.5, 1.07, 0.62); CA.rotation.x = -0.08; const al = std('#d8dce4', { metalness: 0.8, roughness: 0.3 }), yel = std('#ffc81a', { roughness: 0.45 });
    rod([0, 0, -0.18], [0, 0, 0.5], 0.012, al, CA, 8); for (let i = 0; i < 5; i++) { const L = 0.34 - i * 0.035, zz = -0.14 + i * 0.15; rod([-L / 2, 0, zz], [L / 2, 0, zz], 0.006, al, CA, 6); noInk(sph(0.011, std('#e8302a', { roughness: 0.4 }), -L / 2, 0, zz, CA, 8, 6)); noInk(sph(0.011, std('#e8302a', { roughness: 0.4 }), L / 2, 0, zz, CA, 8, 6)); }
    box(0.05, 0.05, 0.1, yel, 0, -0.012, -0.16, CA, 0.012); const gp = box(0.04, 0.13, 0.05, trim, 0, -0.08, -0.19, CA, 0.014); gp.rotation.x = 0.25; box(0.012, 0.03, 0.02, std('#e8302a'), 0, -0.05, -0.155, CA, 0.004);
    U.cantenna = CA; U.dfAntenna = CA; }
  // a 90s handheld SCANNER radio on the centre dash (rubber aerial, keypad, a small LCD = U.scanLCD, 256 x 128)
  { const SC = grp(g, 0.05, 1.05, 0.66); SC.rotation.x = -0.5; const bk = std('#24262e', { roughness: 0.5 });
    box(0.075, 0.17, 0.035, bk, 0, 0.085, 0, SC, 0.012); cyl(0.008, 0.01, 0.16, std('#1a1a1e', { roughness: 0.7 }), 0.022, 0.25, 0, SC, 8); cyl(0.012, 0.012, 0.02, M.brass, 0.022, 0.175, 0, SC, 8);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) noInk(box(0.016, 0.011, 0.006, std(j === 3 && i === 2 ? '#e8302a' : '#8a8e9a', { roughness: 0.5 }), -0.022 + i * 0.022, 0.03 + j * 0.017, -0.019, SC, 0.003));
    const lcd = liveScreen(0.062, 0.031, 256, 128, drawScanLCD); lcd.mesh.position.set(0, 0.135, -0.0185); lcd.mesh.rotation.y = P; SC.add(lcd.mesh); U.scanLCD = lcd; U.scanner = SC; }
  // the HERO LAPTOP (the scanner's signal display) on the driver's lap (1995: chunky, graphite base, silver lid), turned 0.25 rad toward the open window
  const LSW = 0.34, LSH = 0.2125; { const LP = grp(g, 0.44, 0.665, 0.18, -0.25); U.laptopGroup = LP; const gr = std('#2a2c34', { roughness: 0.45, metalness: 0.3 }), sil = std('#b8bcc8', { metalness: 0.7, roughness: 0.3 });
    box(0.37, 0.03, 0.27, gr, 0, 0.015, 0, LP, 0.008);
    const kt = canvasTex(370, 270, (c, W, H) => { c.fillStyle = '#2a2c34'; c.fillRect(0, 0, W, H); c.fillStyle = '#121318'; rr(c, 14, 12, W - 28, 140, 8); c.fill(); for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { c.fillStyle = '#34363e'; rr(c, 20 + i * 24.4, 16 + j * 26.6, 21, 23, 3); c.fill(); c.fillStyle = '#c8ccd8'; c.fillRect(26 + i * 24.4, 22 + j * 26.6, 6, 3); } c.fillStyle = '#44464e'; rr(c, W * 0.33, 168, W * 0.34, 72, 8); c.fill(); c.fillStyle = '#e8302a'; c.beginPath(); c.arc(W / 2, 92, 6, 0, 7); c.fill(); });
    noInk(plane(0.36, 0.26, std('#ffffff', { map: kt, roughness: 0.55 }), 0, 0.031, 0, LP)).rotation.x = -P / 2;
    const lid = grp(LP, 0, 0.03, 0.13); lid.rotation.x = 0.32; box(0.37, 0.24, 0.014, sil, 0, 0.12, 0.006, lid, 0.006); noInk(box(LSW + 0.014, LSH + 0.016, 0.003, std('#0c0c10', { roughness: 0.3 }), 0, 0.122, -0.0015, lid, 0));
    const ls = liveScreen(LSW, LSH, 1280, 800, drawSignal); ls.mesh.position.set(0, 0.122, -0.0035); ls.mesh.rotation.y = P; lid.add(ls.mesh); U.laptop = ls; U.laptopLid = lid;
    // PC-card modem in the side slot (green LED), cable up to the scanner
    box(0.05, 0.008, 0.04, std('#e8e8e8', { roughness: 0.4 }), -0.2, 0.016, 0.0, LP, 0.003); sph(0.008, glowMat('#7ef06a', 1.6), -0.218, 0.022, 0.0, LP, 8, 6);
    const glow = pointLight(g, '#bcffd8', 0.7, 1.6, 0.44, 0.86, 0.02, g, 'fixed'); U.laptopLight = glow; }
  { const a = V3(0.24, 0.69, 0.2), b = V3(0.05, 1.06, 0.66); tube([a, V3(0.12, 0.55, 0.3), V3(0.02, 0.7, 0.5), V3(0.04, 0.95, 0.62), b], 0.006, trim, g, 5).castShadow = false; }
  U.laptopSize = [LSW, LSH]; }

// a sodium car-park pole: concrete foot, grey pole, two shoebox heads with orange lamps
function lightPole(p, x, z, set, h = 8.0) { const g = grp(p, x, 0, z); cyl(0.32, 0.36, 0.6, M.concrete, 0, 0.3, 0, g, 14); cyl(0.09, 0.12, h, M.pole, 0, h / 2, 0, g, 12);
  for (const s of [-1, 1]) { rod([0, h - 0.2, 0], [s * 1.1, h - 0.05, 0], 0.05, M.pole, g, 8); box(0.8, 0.16, 0.45, M.pole, s * 1.4, h - 0.05, 0, g, 0.03); noShadow(noInk(box(0.7, 0.03, 0.36, glowMat('#ffc070', 2.4), s * 1.4, h - 0.14, 0, g, 0.01)));
    halo(g, s * 1.4, h - 0.25, 0, '#ffb050', 3.4, 0.6); pointLight(set, '#ffb060', 11, 26, s * 1.4, h - 0.6, 0, g, 'lamp'); }
  return g; }
function wheelStop(p, x, z) { box(1.8, 0.12, 0.2, M.concrete, x, 0.06, z, p, 0.03); for (const s of [-1, 1]) noInk(box(0.25, 0.122, 0.205, std('#ffd21a', { roughness: 0.6 }), x + s * 0.6, 0.06, z, p, 0.01)); }
// a bare winter oak: a forked trunk and four levels of branches (one merged mesh), ink outlined
function bareTree(p, x, z, h = 7, seed = 1) { const r = rng(seed), geos = [];
  const br = (a, dir, len, rad, d) => { const b = a.clone().addScaledVector(dir, len); geos.push(segGeo(a, b, rad, rad * 0.7, 6)); if (d <= 0) return;
    const n = d > 2 ? 3 : 2; for (let i = 0; i < n; i++) { const nd = dir.clone().add(V3((r() - 0.5) * 1.3, 0.35 + r() * 0.5, (r() - 0.5) * 1.3)).normalize(); br(b, nd, len * (0.62 + r() * 0.15), rad * 0.62, d - 1); } };
  br(V3(0, 0, 0), V3(0, 1, 0), h * 0.36, h * 0.028, 4); const m = merged(geos, M.bark, p, x, 0, z); m.rotation.y = r() * P * 2; return m; }
// a tall loblolly pine: long straight trunk, a crown of tiered flat-shaded needle cones near the top (reads as a pine)
function pine(p, x, z, h = 14, seed = 1) { const r = rng(seed), g = grp(p, x, 0, z, r() * P * 2); cyl(h * 0.012, h * 0.02, h * 0.9, M.pineBark, 0, h * 0.45, 0, g, 9);
  const n = 6; for (let i = 0; i < n; i++) { const u = i / (n - 1), yy = h * (0.5 + u * 0.42), rad = h * (0.2 - u * 0.15) * (0.9 + r() * 0.2), ch = h * 0.16;
    const c = add(new THREE.Mesh(new THREE.ConeGeometry(rad, ch, 9, 1), [M.needles, M.needles2][i % 2]), (r() - 0.5) * h * 0.03, yy, (r() - 0.5) * h * 0.03, g); c.rotation.y = r() * 3; }
  return g; }
// a round clipped shrub (flat-shaded)
function shrub(p, x, z, s = 0.6, seed = 1) { const r = rng(seed); const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), r() < 0.5 ? M.shrub : M.shrub2), x, s * 0.7, z, p); m.scale.set(1.2, 0.85, 1); m.rotation.y = r() * 3; return m; }
// a wall-mounted porch lamp (glass box, black cap) with a warm glow; light: add a PointLight
function porchLamp(p, x, y, z, set, light = false) { const g = grp(p, x, y, z); box(0.06, 0.14, 0.05, M.black, 0, 0, -0.03, g, 0.01);
  box(0.16, 0.04, 0.16, M.black, 0, 0.14, 0.08, g, 0.01); noInk(box(0.13, 0.2, 0.13, glowMat('#ffd890', 1.8), 0, 0.03, 0.08, g, 0.01)).castShadow = false; box(0.1, 0.03, 0.1, M.black, 0, -0.08, 0.08, g, 0.01);
  const h = halo(g, 0, 0.03, 0.12, '#ffc870', 1.1, 0.55); if (light) pointLight(set, '#ffcf88', 2.2, 5.5, 0, 0.0, 0.5, g, 'lamp'); return h; }
// a white wall-pack flood under the eave
function wallPack(p, x, y, z, set) { const g = grp(p, x, y, z); box(0.36, 0.26, 0.2, std('#5a5e68', { roughness: 0.5 }), 0, 0, 0.1, g, 0.02); const f = noInk(box(0.3, 0.04, 0.16, glowMat('#f4f8ff', 2.4), 0, -0.13, 0.12, g, 0.01)); f.castShadow = false;
  halo(g, 0, -0.18, 0.18, '#eaf2ff', 1.0, 0.45); pointLight(set, '#eef4ff', 4, 12, 0, -0.6, 1.0, g, 'lamp'); return g; }
// a double-hung window unit on the facade (front +z): white frame, sash bar, sill, dark green shutters; glowing pane
function windowUnit(p, x, y, z, kind, seed, U) { const g = grp(p, x, y, z), W = 1.2, H = 1.4;
  box(W + 0.16, H + 0.16, 0.08, M.trim, 0, 0, 0.0, g, 0.015); const tex = windowTex(kind, seed);
  const k = kind === 'dark' ? 0.25 : kind === 'tv' ? 1.0 : 0.95; const mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: k, roughness: 0.2, metalness: 0.1 }); mat.userData.glowK = k; GLOWS.push(mat);
  const pane = noInk(plane(W, H, mat, 0, 0, 0.045, g)); box(W, 0.06, 0.05, M.trim, 0, 0, 0.07, g, 0.01); box(0.05, H, 0.04, M.trim, 0, 0, 0.065, g, 0.01);
  box(W + 0.3, 0.07, 0.16, M.trim, 0, -H / 2 - 0.1, 0.07, g, 0.015);
  for (const s of [-1, 1]) { const sh = box(0.42, H + 0.1, 0.04, M.shutter, s * (W / 2 + 0.3), 0, 0.03, g, 0.01); for (let i = 0; i < 6; i++) noInk(box(0.34, 0.025, 0.012, M.shutterD, s * (W / 2 + 0.3), -H / 2 + 0.16 + i * 0.22, 0.055, g, 0.004)); }
  U.windows.push({ mesh: pane, mat, lit: kind !== 'dark', kind }); return g; }
// a door unit (front +z) with casing, number plate, mat; returns the door leaf group (hinge at its left edge, opens to -z)
function doorUnit(p, x0, y, z, num, col, set, U, { hero = false, light = false } = {}) { const g = grp(p, x0 + 0.5, y, z), dw = 1.0, dh = 2.1;
  for (const s of [-1, 1]) box(0.1, dh + 0.1, 0.1, M.trim, s * (dw / 2 + 0.05), dh / 2, 0.03, g, 0.01); box(dw + 0.3, 0.12, 0.12, M.trim, 0, dh + 0.06, 0.04, g, 0.015);
  // hero door: hinged on its RIGHT edge (x + dw/2) so it swings clear of the walkway cam; others hinge left
  const hs = hero ? -1 : 1, leaf = grp(g, -hs * dw / 2, 0, hero ? -0.02 : 0.0); const dm = std('#ffffff', { map: doorTex(col), roughness: 0.4, metalness: 0.15 });
  box(dw - 0.02, dh - 0.02, 0.05, dm, hs * dw / 2, dh / 2, 0, leaf, 0.008); noInk(plane(dw - 0.04, dh - 0.04, dm, hs * dw / 2, dh / 2, 0.026, leaf));
  if (hero) noInk(plane(dw - 0.04, dh - 0.04, dm, hs * dw / 2, dh / 2, -0.026, leaf)).rotation.y = P;
  for (const zz of hero ? [0.05, -0.05] : [0.05]) { sph(0.035, M.brass, hs * (dw - 0.12), 1.0, zz, leaf, 12, 10); box(0.05, 0.12, 0.012, M.brass, hs * (dw - 0.12), 1.07, zz * 0.7, leaf, 0.004); }
  box(0.05, 0.03, 0.02, M.brass, hs * dw / 2, 1.55, 0.035, leaf, 0.004);   // peephole
  const pl = noInk(plane(0.34, 0.17, std('#ffffff', { map: plateTex(num), roughness: 0.4 }), -dw / 2 - 0.34, 1.9, 0.065, g)); pl.castShadow = false;
  noInk(box(0.8, 0.012, 0.5, std(hero ? '#7a3a2a' : '#4a4038', { roughness: 0.95 }), 0, 0.006, 0.32, g, 0.004)).castShadow = false;   // doormat
  porchLamp(g, -dw / 2 - 0.34, 1.45, 0.05, set, light);
  return leaf; }
// ---------------- the builder ----------------
const FL = 0.15, F2 = 3.0, UX = (i) => -14 + 4 * i;
const LABEL = (fl, i) => String(fl * 100 + 1 + ((i + 5) % 8));   // 6 7 8 1 2 3 4 5 left to right
export function buildLot(THREE_, set) { THREE = THREE_; LIGHTS.length = 0; GLOWS.length = 0;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'lot'; const U = g.userData; U.windows = [];
  const T = { asphalt: asphaltTex(3), conc: concreteTex(33), brick: brickTex(21), shingle: shingleTex(22), lawn: lawnTex(23), straw: strawTex(24) };
  T.asphalt.map.repeat.set(16, 8); T.asphalt.normalMap.repeat.set(16, 8); T.lawn.map.repeat.set(60, 60); T.lawn.normalMap.repeat.set(60, 60);
  for (const k of ['map', 'normalMap']) { T.shingle[k].repeat.set(0.7, 0.7); }
  M = { chrome: std('#d8dce4', { metalness: 0.85, roughness: 0.2 }), black: std('#16161c', { roughness: 0.6 }), brass: std('#e0b040', { metalness: 0.8, roughness: 0.3 }),
    concrete: texM(T.conc, { roughness: 0.8 }), pole: std('#8a94a4', { metalness: 0.5, roughness: 0.4 }), trim: std('#f4f2ea', { roughness: 0.55 }),
    shutter: std('#1e5a3e', { roughness: 0.55 }), shutterD: std('#164430', { roughness: 0.6 }), bark: std('#6a5a50', { roughness: 0.9 }), pineBark: std('#7a5038', { roughness: 0.9 }),
    needles: std('#2a6a3a', { roughness: 0.85, flatShading: true }), needles2: std('#22583a', { roughness: 0.85, flatShading: true }), shrub: std('#2e7a3a', { roughness: 0.9, flatShading: true }), shrub2: std('#3a8a42', { roughness: 0.9, flatShading: true }),
    glass: glassMat(0.1), tint: glassMat(0.82, '#1a2440'), haloTex: haloTex() };
  M.tint.depthWrite = true;
  const paint = std('#f4f4ee', { roughness: 0.5, emissive: '#f4f4ee', emissiveIntensity: 0.05 }), brickM = texM(T.brick, { roughness: 0.85 });
  const bbox = (w, h, d, x, y, z) => { const m = tbox(w, h, d, T.brick, 1.0, x, y, z, g, { roughness: 0.85 }); m.userData.noInk = true; return m; };

  // ================= ground: winter lawn, the asphalt lot with curbs, the sidewalk under the gallery =================
  { const lawn = add(new THREE.Mesh(new THREE.PlaneGeometry(240, 240), texM(T.lawn, { roughness: 0.95 })), 0, 0, 0, g); lawn.rotation.x = -P / 2; lawn.castShadow = false; noCheck(lawn);
    const as = add(new THREE.Mesh(new THREE.PlaneGeometry(46, 20), texM(T.asphalt, { roughness: 0.55, metalness: 0.08 })), 0, 0.012, 4.4, g); as.rotation.x = -P / 2; as.castShadow = false; noCheck(as);
    const cv = std('#d0ccc0', { roughness: 0.75 }); for (const [w, d, x, z] of [[46, 0.16, 0, 14.4], [0.16, 20, -23, 4.4], [0.16, 20, 23, 4.4]]) noInk(box(w, 0.13, d, cv, x, 0.065, z, g, 0.02)).castShadow = false;
    const sw = tbox(36, FL, 2.4, T.conc, 2.4, 0, FL / 2, -6.8, g, { roughness: 0.75 }); sw.castShadow = false; sw.userData.noInk = true;
    noInk(box(36, FL + 0.002, 0.16, std('#dedad0', { roughness: 0.7 }), 0, FL / 2, -5.6, g, 0.02)).castShadow = false;
    // stair pad
    tbox(6.6, FL, 1.3, T.conc, 2.4, -5.9, FL / 2, -4.95, g, { roughness: 0.75 }).userData.noInk = true; }
  // painted bays: lines every 2.8 m, z -1.8 .. 3.4 and 7 .. 12.2, wheel stops, a fire lane stripe along the curb
  { const L = []; for (let i = -7; i <= 8; i++) L.push(boxG(0.12, 0.01, 5.2, 1.4 + 2.8 * i - 2.8, 0.018, 0.8)); L.push(boxG(42, 0.01, 0.12, -1.4, 0.018, 3.4)); merged(L, paint, g).castShadow = false;
    for (let i = -6; i <= 6; i++) wheelStop(g, 2.8 * i, -1.15);
    const L2 = []; for (let i = -7; i <= 8; i++) L2.push(boxG(0.12, 0.01, 5.2, 1.4 + 2.8 * i - 2.8, 0.018, 9.6)); L2.push(boxG(42, 0.01, 0.12, -1.4, 0.018, 7.0)); L2.push(boxG(42, 0.01, 0.12, -1.4, 0.018, 12.2)); merged(L2, paint, g).castShadow = false;
    noInk(box(34, 0.012, 0.14, std('#ffc81a', { roughness: 0.5, emissive: '#ffc81a', emissiveIntensity: 0.05 }), 0, 0.018, -5.4, g, 0)).castShadow = false;
    for (const [px, pz, sx, sz] of [[-3.2, 4.6, 2.2, 1.1], [4.4, -3.6, 1.8, 0.9], [-7.5, -3.9, 2.6, 1.0], [2.0, 13.0, 3.0, 1.0], [-12, 5.4, 2.4, 1.2]]) { const pm = noCheck(add(new THREE.Mesh(new THREE.CircleGeometry(1, 28), std('#3a4a84', { roughness: 0.05, metalness: 0.8, transparent: true, opacity: 0.45, depthWrite: false })), px, 0.02, pz, g)); pm.rotation.x = -P / 2; pm.scale.set(sx, sz, 1); } }
  // islands at the bay row ends: pine-straw beds, shrubs, a bare oak each
  { const isl = (x, z, w, d, sd) => { box(w, 0.18, d, M.concrete, x, 0.09, z, g, 0.05).castShadow = false; noInk(tbox(w - 0.25, 0.2, d - 0.25, T.straw, 1.5, x, 0.1, z, g, { roughness: 1 }));
      for (let i = 0; i < 3; i++) shrub(g, x + (i - 1) * 0.6, z + (i - 1) * (d * 0.28), 0.42, sd + i); bareTree(g, x, z, 7.5, sd); };
    isl(-19.6, 0.8, 2.4, 5.0, 61); isl(19.6, 0.8, 2.4, 5.0, 62); isl(-19.6, 9.6, 2.4, 5.0, 63); isl(19.6, 9.6, 2.4, 5.0, 64); }
  lightPole(g, -9.8, 5.2, set); lightPole(g, 9.8, 5.2, set);

  // ================= THE BLOCK =================
  // ground storey body (y 0 .. 3.0, the walkway floor level), upper storey around the hero flat (x -0.4 .. 3.6, z -12 .. -8.3)
  bbox(32.4, 3.0, 9.7, 0, 1.5, -13.15);
  bbox(15.8, 2.9, 9.7, -8.3, F2 + 1.45, -13.15); bbox(12.6, 2.9, 9.7, 9.9, F2 + 1.45, -13.15); bbox(4.0, 2.9, 6.0, 1.6, F2 + 1.45, -15.0);
  bbox(4.0, 0.3, 3.7, 1.6, F2 + 2.75, -10.15);   // over the flat (ceiling at 5.6)
  // facade skin with the hero door opening (x 0.5 .. 1.5, y 3.0 .. 5.1)
  bbox(32.4, 3.0, 0.3, 0, 1.5, -8.15); bbox(16.7, 2.9, 0.3, -7.85, F2 + 1.45, -8.15); bbox(14.7, 2.9, 0.3, 8.85, F2 + 1.45, -8.15); bbox(1.0, 0.8, 0.3, 1.0, F2 + 2.5, -8.15);
  // white band at the floor line, soffit and fascia, gable attic and roof
  box(16.75, 0.14, 0.06, M.trim, -7.875, F2 + 0.07, -7.98, g, 0.01); box(14.75, 0.14, 0.06, M.trim, 8.875, F2 + 0.07, -7.98, g, 0.01);   // split at the hero door
  box(33.0, 0.08, 3.0, M.trim, 0, 5.94, -6.85, g, 0.01).castShadow = false; box(33.0, 0.24, 0.1, M.trim, 0, 5.85, -5.38, g, 0.02); box(33.0, 0.1, 0.14, std('#e8e6de', { roughness: 0.4 }), 0, 5.95, -5.3, g, 0.03);
  { const attic = extrudeX([[-8.3, 5.85], [-8.3, 6.95], [-12.775, 8.74], [-18, 6.65], [-18, 5.85]], -16.2, 32.4, brickM, g, 0); attic.userData.noInk = true;
    const sh = texM(T.shingle, { roughness: 0.8 }); const roof = extrudeX([[-5.3, 5.78], [-12.775, 8.77], [-20.25, 5.78], [-20.25, 5.98], [-12.775, 8.97], [-5.3, 5.98]], -16.5, 33.0, sh, g, 0); roof.castShadow = false;
    box(33.1, 0.12, 0.3, std('#3a3844', { roughness: 0.8 }), 0, 9.0, -12.775, g, 0.03);
    for (const vx of [-10, -2, 7, 13]) { const v = box(0.3, 0.3, 0.3, std('#4a4a54', { roughness: 0.5, metalness: 0.4 }), vx, 7.9, -10.1, g, 0.02); v.rotation.x = -0.38; } }
  // gallery WALKWAY: slab, fascia, posts, picket railing (gap at the stair landing x -3.95 .. -2.85)
  { tbox(32.4, 0.2, 2.2, T.conc, 2.4, 0, F2 - 0.1, -6.9, g, { roughness: 0.75 }).userData.noInk = true; box(32.4, 0.3, 0.07, M.trim, 0, F2 - 0.12, -5.77, g, 0.01);
    for (let k = 0; k <= 8; k++) { const xp = -16 + 4 * k; box(0.17, 5.9 - FL, 0.17, M.trim, xp, (FL + 5.9) / 2, -5.95, g, 0.02); }
    const rail = std('#1c1c24', { roughness: 0.45, metalness: 0.3 }), pk = [];
    for (const [xa, xb] of [[-16.1, -3.95], [-2.85, 16.1]]) { pk.push(boxG(xb - xa, 0.06, 0.07, (xa + xb) / 2, F2 + 1.0, -5.86), boxG(xb - xa, 0.04, 0.04, (xa + xb) / 2, F2 + 0.12, -5.86)); for (let xx = xa + 0.06; xx < xb; xx += 0.13) pk.push(boxG(0.024, 0.88, 0.024, xx, F2 + 0.56, -5.86)); }
    merged(pk, rail, g);
    // under-gallery lights for the ground floor, white wall packs under the soffit
    for (const xx of [-8, 0, 8]) { const l = box(0.4, 0.05, 0.25, M.trim, xx, F2 - 0.23, -7.0, g, 0.01); noInk(box(0.3, 0.02, 0.18, glowMat('#fff4dc', 2.0), xx, F2 - 0.26, -7.0, g, 0.005)).castShadow = false; pointLight(set, '#fff0d4', 3.0, 7, xx, F2 - 0.5, -6.8, g, 'lamp'); }
    for (const xx of [-12, -4, 4, 12]) wallPack(g, xx, 5.7, -8.0, set); }
  // STAIR: foot x -8.6 (y FL) to top x -4.0 (y F2), z -5.8 .. -4.6; landing x -4.0 .. -2.8
  { const n = 15, run = 4.6 / n, rise = (F2 - FL) / n, stl = std('#1c1c24', { roughness: 0.45, metalness: 0.3 }), tr = [];
    for (let i = 0; i < n; i++) tr.push(boxG(run + 0.02, 0.06, 1.12, -8.6 + (i + 0.5) * run, FL + (i + 1) * rise - 0.03, -5.2));
    merged(tr, M.concrete, g); const ang = Math.atan2(F2 - FL, 4.6), Ls = Math.hypot(4.6, F2 - FL);
    for (const zz of [-5.78, -4.62]) { const s = box(Ls, 0.26, 0.05, stl, -6.3, (FL + F2) / 2 - 0.12, zz, g, 0.01); s.rotation.z = ang; }
    tbox(1.2, 0.2, 1.2, T.conc, 2.4, -3.4, F2 - 0.1, -5.2, g, { roughness: 0.75 }).userData.noInk = true;
    for (const [px, pz] of [[-2.88, -4.68], [-6.3, -4.68], [-6.3, -5.72]]) box(0.1, (px > -3 ? F2 : 1.5) - FL, 0.1, stl, px, FL + ((px > -3 ? F2 : 1.5) - FL) / 2 - 0.1, pz, g, 0.01);
    const pk = []; for (const zz of [-4.62]) { pk.push(segGeo(V3(-8.6, FL + 0.95, zz), V3(-4.0, F2 + 0.95, zz), 0.025, 0.025, 6)); for (let i = 0; i <= 14; i++) { const xx = -8.5 + i * 0.32, yb = FL + (xx + 8.6) / 4.6 * (F2 - FL); pk.push(boxG(0.022, 0.9, 0.022, xx, yb + 0.5, zz)); } }
    pk.push(segGeo(V3(-8.6, FL + 0.95, -5.78), V3(-4.0, F2 + 0.95, -5.78), 0.02, 0.02, 6));
    pk.push(boxG(1.2, 0.06, 0.06, -3.4, F2 + 1.0, -4.62), boxG(0.06, 0.06, 1.2, -2.82, F2 + 1.0, -5.2)); for (let i = 0; i < 9; i++) { pk.push(boxG(0.022, 0.88, 0.022, -3.95 + i * 0.13, F2 + 0.5, -4.62)); pk.push(boxG(0.022, 0.88, 0.022, -2.82, F2 + 0.5, -5.75 + i * 0.13)); }
    merged(pk, stl, g); }
  // UNITS: doors, windows, porch lamps (+ real lights at a few), a few odds and ends on the walkway
  const kinds = ['a', 'dark', 'b', 'a', 'tv', 'dark', 'a', 'b', 'dark', 'a', 'b', 'tv', 'a', 'dark', 'b', 'a'], doorCol = '#2e4a7a';
  for (let fl = 1; fl <= 2; fl++) for (let i = 0; i < 8; i++) { const ux = UX(i), y = fl === 1 ? FL : F2, hero = fl === 2 && i === 4;
    const leaf = doorUnit(g, ux - 1.5, y, -8.0, LABEL(fl, i), doorCol, set, U, { hero, light: hero || (fl === 2 && (i === 3 || i === 6)) || (fl === 1 && (i === 2 || i === 5)) });
    if (hero) U.aptDoor = leaf;
    windowUnit(g, ux + 0.9, y + 1.5, -8.0, hero ? 'b' : kinds[(fl - 1) * 8 + i], 300 + fl * 10 + i, U); }
  // walkway clutter: a hibachi grill, a potted plant, a folding chair, a bike downstairs; a mailbox kiosk + pay phone by the stair
  { const G1 = grp(g, -5.0, F2, -7.4); cyl(0.2, 0.16, 0.2, M.black, 0, 0.62, 0, G1, 16); for (const a of [0, 2.1, 4.2]) rod([Math.cos(a) * 0.12, 0.55, Math.sin(a) * 0.12], [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22], 0.012, M.black, G1, 5);
    const PT = grp(g, 7.1, F2, -7.55); cyl(0.17, 0.13, 0.32, std('#c8643a', { roughness: 0.7 }), 0, 0.16, 0, PT, 14); shrub(PT, 0, 0.1, 0.24, 7);
    const CH = grp(g, 10.6, F2, -7.3, 0.4), cm = std('#3a7ac8', { roughness: 0.5 }); box(0.42, 0.04, 0.4, cm, 0, 0.45, 0, CH, 0.01); box(0.42, 0.4, 0.04, cm, 0, 0.7, -0.2, CH, 0.01); for (const s of [-1, 1]) { rod([s * 0.2, 0, 0.18], [s * 0.2, 0.9, -0.2], 0.012, M.chrome, CH, 5); rod([s * 0.2, 0, -0.18], [s * 0.2, 0.45, 0.18], 0.012, M.chrome, CH, 5); }
    const BK = grp(g, 5.6, FL, -7.6), bm = std('#e8302a', { roughness: 0.4 }); for (const s of [-1, 1]) { const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 24), M.black), s * 0.5, 0.33, 0, BK); w.rotation.y = 0; } rod([-0.5, 0.33, 0], [0, 0.72, 0], 0.02, bm, BK, 6); rod([0, 0.72, 0], [0.5, 0.33, 0], 0.02, bm, BK, 6); rod([-0.15, 0.33, 0], [0, 0.72, 0], 0.02, bm, BK, 6); rod([0.4, 0.95, 0], [0.5, 0.33, 0], 0.02, bm, BK, 6); box(0.2, 0.05, 0.08, M.black, -0.05, 0.8, 0, BK, 0.02);
    const MB = grp(g, -10.6, FL, -4.9); box(1.3, 1.5, 0.5, std('#c8b890', { roughness: 0.5, metalness: 0.2 }), 0, 0.95, 0, MB, 0.02); box(1.4, 0.08, 0.6, std('#a89870', { roughness: 0.5 }), 0, 1.74, 0, MB, 0.02); box(0.15, 0.2, 0.3, std('#a89870'), 0, 0.1, 0, MB, 0.02);
    noInk(plane(1.2, 1.3, std('#ffffff', { map: canvasTex(240, 260, (c, W, H) => { c.fillStyle = '#c8b890'; c.fillRect(0, 0, W, H); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { c.fillStyle = '#b0a078'; c.fillRect(8 + i * 58, 8 + j * 42, 52, 36); c.fillStyle = '#5a5040'; c.fillRect(48 + i * 58, 22 + j * 42, 6, 8); } }), roughness: 0.5 }), 0, 0.95, 0.26, MB));
    const PH = grp(g, -12.2, FL, -4.9); U.payphone = PH; cyl(0.05, 0.05, 1.2, M.pole, 0, 0.6, 0, PH, 10); box(0.42, 0.66, 0.26, std('#8a94a8', { roughness: 0.4, metalness: 0.4 }), 0, 1.45, 0.02, PH, 0.03); box(0.5, 0.12, 0.32, std('#2a5ac8', { roughness: 0.4 }), 0, 1.86, 0.02, PH, 0.02);
    noInk(plane(0.44, 0.1, std('#ffffff', { map: canvasTex(256, 60, (c, W, H) => { c.fillStyle = '#2a5ac8'; c.fillRect(0, 0, W, H); ctext(c, 'PHONE', W / 2, H / 2 + 2, W * 0.8, 44, '#ffffff'); }), roughness: 0.4 }), 0, 1.86, 0.181, PH));
    box(0.08, 0.3, 0.07, M.black, -0.14, 1.48, 0.17, PH, 0.03); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) noInk(box(0.035, 0.03, 0.01, M.chrome, 0.02 + i * 0.05, 1.62 - j * 0.05, 0.155, PH, 0.005)); tube(cat([-0.14, 1.34, 0.17], [-0.05, 1.3, 0.16], 0.12, 8), 0.008, M.black, PH, 5); }
  // the HERO FLAT behind door 202: lining, carpet, desk with a beige PC + CRT + modem and phone, mattress, pizza boxes, lamp
  { const FLAT = grp(g, 0, F2, 0), wallM = std('#e8dcc0', { roughness: 0.9 }), carpetM = std('#8a7a6a', { roughness: 1 });
    noInk(box(4.0, 0.02, 3.7, carpetM, 1.6, 0.01, -10.15, FLAT, 0)); for (const [w, h, d, x, z, yy = 1.3] of [[0.04, 2.6, 3.7, -0.38, -10.15], [0.04, 2.6, 3.7, 3.58, -10.15], [4.0, 2.6, 0.04, 1.6, -11.98], [0.88, 2.6, 0.04, 0.06, -8.32], [2.08, 2.6, 0.04, 2.54, -8.32], [1.04, 0.5, 0.04, 1.0, -8.32, 2.35]]) noInk(box(w, h, d, wallM, x, yy, z, FLAT, 0)).castShadow = false;
    noInk(box(4.0, 0.03, 3.7, std('#f4efe4', { roughness: 0.9 }), 1.6, 2.6, -10.15, FLAT, 0)).castShadow = false;
    const beige = std('#e4dcc4', { roughness: 0.5 }), dk = std('#6a4a30', { roughness: 0.6 });
    box(1.5, 0.05, 0.7, dk, 0.75, 0.74, -11.55, FLAT, 0.01); for (const [lx, lz] of [[0.05, -11.85], [1.45, -11.85], [0.05, -11.25], [1.45, -11.25]]) box(0.05, 0.72, 0.05, dk, lx, 0.36, lz, FLAT, 0.01);
    box(0.46, 0.4, 0.42, beige, 0.6, 0.97, -11.62, FLAT, 0.04); box(0.4, 0.32, 0.25, beige, 0.6, 0.94, -11.85, FLAT, 0.04); const crt = liveScreen(0.34, 0.26, 256, 196, (c, W, H) => { c.fillStyle = '#062a12'; c.fillRect(0, 0, W, H); c.fillStyle = '#3aff6a'; for (let i = 0; i < 9; i++) c.fillRect(12, 14 + i * 20, 40 + ((i * 53) % 170), 9); c.fillRect(12, 14 + 9 * 20, 14, 12); });
    crt.mesh.position.set(0.6, 0.98, -11.405); FLAT.add(crt.mesh); U.flatCRT = crt;
    box(0.2, 0.46, 0.46, beige, 1.2, 0.97, -11.6, FLAT, 0.02); noInk(box(0.12, 0.05, 0.005, std('#3a3a3a'), 1.2, 1.1, -11.368, FLAT, 0)); box(0.42, 0.03, 0.15, beige, 0.6, 0.78, -11.3, FLAT, 0.01);
    box(0.22, 0.05, 0.16, std('#3a3a44', { roughness: 0.5 }), 1.05, 0.79, -11.35, FLAT, 0.01); for (let i = 0; i < 4; i++) noInk(sph(0.008, glowMat(i % 2 ? '#ff4a3a' : '#3aff6a', 1.6), 0.98 + i * 0.04, 0.8, -11.27, FLAT, 6, 4));
    { const ph = grp(FLAT, 0.15, 0.77, -11.35, 0.3); box(0.18, 0.06, 0.2, std('#24262e'), 0, 0.03, 0, ph, 0.02); box(0.2, 0.04, 0.06, std('#24262e'), 0, 0.08, -0.04, ph, 0.02); }
    const chair = grp(FLAT, 0.75, 0, -10.95); box(0.44, 0.06, 0.42, std('#3a5aa8', { roughness: 0.6 }), 0, 0.46, 0, chair, 0.02); box(0.44, 0.48, 0.05, std('#3a5aa8', { roughness: 0.6 }), 0, 0.74, 0.2, chair, 0.02); cyl(0.03, 0.03, 0.42, M.chrome, 0, 0.23, 0, chair, 8); cyl(0.24, 0.24, 0.03, M.black, 0, 0.02, 0, chair, 14);
    box(1.0, 0.2, 1.9, std('#f4f2ea', { roughness: 0.9 }), 2.9, 0.1, -10.85, FLAT, 0.06); box(1.0, 0.08, 1.3, std('#c4282a', { roughness: 0.9 }), 2.9, 0.24, -10.55, FLAT, 0.04); box(0.6, 0.12, 0.3, std('#ffffff', { roughness: 0.9 }), 2.9, 0.27, -11.6, FLAT, 0.05);
    for (let i = 0; i < 3; i++) { const pb = box(0.4, 0.05, 0.4, std('#e8d8b0', { roughness: 0.8 }), 1.9, 0.03 + i * 0.05, -9.3 + i * 0.02, FLAT, 0.005); pb.rotation.y = i * 0.3; }
    const LMP = grp(FLAT, 3.2, 0, -11.6); cyl(0.14, 0.16, 0.03, M.black, 0, 0.015, 0, LMP, 14); cyl(0.015, 0.015, 1.5, M.black, 0, 0.75, 0, LMP, 6); noInk(cyl(0.16, 0.22, 0.24, glowMat('#ffe8b0', 1.3), 0, 1.55, 0, LMP, 16));
    U.flatLight = pointLight(set, '#ffd898', 2.4, 6, 2.4, 1.9, -10.4, FLAT, 'fixed'); }

  // ================= HERO CAR + parked cars =================
  const CX = 0, CZ = 1.0; const CAR = sedan(g, CX, CZ, P, { color: '#c4202e', interior: true, plate: 'TRK 2B4' }); U.heroCar = CAR; for (const k of ['laptop', 'laptopSize', 'laptopLid', 'laptopGroup', 'laptopLight', 'cantenna', 'dfAntenna', 'scanLCD', 'scanner']) U[k] = CAR.userData[k];
  const DOOR = CAR.userData.doors[1]; U.carDoor = (k) => { DOOR.rotation.y = -Math.max(0, Math.min(1, k)) * 1.08; };
  { const RA = grp(CAR, 0.35, CAR.userData.dims.ROOF, -0.4); cyl(0.06, 0.07, 0.03, M.black, 0, 0.015, 0, RA, 14); const w = rod([0, 0.02, 0], [0, 0.85, -0.12], 0.006, M.black, RA, 5); cyl(0.012, 0.012, 0.04, M.chrome, 0, 0.3, -0.04, RA, 6); tube(cat([0, 0.02, 0.05], [0.55, -0.2, 0.1], 0.04, 6), 0.005, M.black, RA, 4); U.roofAntenna = RA; }
  U.cars = [sedan(g, -5.6, 0.85, P, { color: '#2a7a6a', plate: 'RLH 772' }), sedan(g, 5.6, 0.9, P, { color: '#e8e4d8', suv: true, plate: 'WKE 119' }), sedan(g, 8.4, 0.75, P, { color: '#6a2a5a', plate: 'DRM 404' }),
    sedan(g, -11.2, 0.9, P, { color: '#3a5ac8', plate: 'CRY 318' }), sedan(g, 11.2, 10.4, 0, { color: '#c8a85a', suv: true, plate: 'APX 551' }), sedan(g, -8.4, 9.9, 0, { color: '#b8bcc4', plate: 'GRN 090' }), sedan(g, 14.0, 0.9, P, { color: '#e8b81a', plate: 'CRB 627' })];

  // ================= trees: oaks in the lawn and by the block, pines behind and around, shrubs in straw beds =================
  { for (const [x, z, h, sd] of [[-9, 17.5, 9, 71], [3, 19, 10, 72], [14, 17, 8.5, 73], [-20, 16, 9.5, 74], [-21, -10, 9, 75], [21, -4, 9.5, 76], [24, 14, 9, 77]]) bareTree(g, x, z, h, sd);
    for (const [x, z, h, sd] of [[-14, -24, 19, 81], [-6, -26, 21, 82], [2, -23, 18, 83], [9, -27, 22, 84], [16, -24, 19, 85], [-22, -20, 17, 86], [24, -18, 18, 87], [-26, 6, 17, 88], [27, 8, 19, 89], [-16, 22, 18, 90], [10, 24, 20, 91], [26, 24, 17, 92], [-2, 27, 19, 93]]) pine(g, x, z, h, sd);
    for (const sx of [-1, 1]) { noInk(tbox(3.0, 0.12, 12, T.straw, 1.5, sx * 17.8, 0.06, -12.0, g, { roughness: 1 })).castShadow = false; for (let i = 0; i < 5; i++) shrub(g, sx * 17.2, -16.5 + i * 2.4, 0.55, 40 + i + (sx > 0 ? 9 : 0)); } }

  // ================= sky: painted tree-line backdrop, the moon, a few moonlit clouds =================
  { const RAD = 150, HT = 60; const bd = liveScreen(1, 1, 8192, 1024, (x, W, H) => drawTreeline(x, W, H, 5)); const mat = new THREE.MeshBasicMaterial({ map: bd.tex, transparent: true, alphaTest: 0.5, side: THREE.BackSide, fog: false });
    bd.mesh.material = mat; bd.mesh.geometry.dispose(); bd.mesh.geometry = new THREE.CylinderGeometry(RAD, RAD, HT, 128, 1, true); bd.tex.wrapS = THREE.RepeatWrapping; bd.tex.repeat.x = -2; bd.tex.offset.x = 1;
    bd.mesh.position.set(0, HT * 0.38 - 3, 0); bd.mesh.castShadow = false; bd.mesh.receiveShadow = false; g.add(bd.mesh); U.backdrop = bd;
    const mn = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex(), transparent: true, fog: false, depthWrite: false, toneMapped: false })); mn.position.set(-95, 118, -240); mn.scale.set(52, 52, 1); mn.userData.noCheck = true; g.add(mn); U.moon = mn;
    for (const [x, y, z, s, sd] of [[-150, 80, -300, 16, 1], [90, 95, -330, 20, 2], [260, 70, -200, 14, 3], [-280, 75, 100, 15, 4], [200, 90, 260, 16, 5]]) { const c = K.cloud(THREE, { seed: sd, n: 10, size: s, color: '#8aa0dc', shadow: '#3a4a8a' }); c.position.set(x, y, z); c.traverse(m => { m.userData.noInk = true; m.castShadow = false; m.receiveShadow = false; }); g.add(c); } }

  // ---- ink, big meshes cast no shadow
  ink(g, 0.009);
  g.traverse(m => { if (!m.isMesh || !m.geometry || m.userData.ink) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, sz = b.max.clone().sub(b.min).multiply(m.scale); if ([sz.x, sz.y, sz.z].filter(v => Math.abs(v) > 2.6).length >= 2) m.castShadow = false; });

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const loc = (o, v = V3(0, 0, 0)) => g.worldToLocal(o.localToWorld(v.clone()));
  const scW = loc(U.laptop.mesh), sn = loc(U.laptop.mesh, V3(0, 0, 1)).sub(scW).normalize(); const sc = [+scW.x.toFixed(3), +scW.y.toFixed(3), +scW.z.toFixed(3)], snA = [+sn.x.toFixed(3), +sn.y.toFixed(3), +sn.z.toFixed(3)];
  const c2w = (x, y, z) => [CX - x, y, CZ - z];   // car-local -> set-local (car turned PI)
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  U.anchors = { seatH: 0.31, driverSeat: [...c2w(0.42, 0.24, -0.15), P], passengerSeat: [...c2w(-0.42, 0.24, -0.15), P], carFloorY: 0.24,
    laptopScreen: sc, laptopNormal: snA, laptopSize: U.laptopSize, hands: { hl: [-0.13, 0.86, 0.52], hr: [0.13, 0.86, 0.52] },
    byDriverDoor: [-1.75, 0, 1.6, face(-1.75, 1.6, -0.4, 1.2)], byPassengerDoor: [1.75, 0, 1.6, face(1.75, 1.6, 0.4, 1.2)], byCarFront: [1.3, 0, -2.3, face(1.3, -2.3, 0, 1)], byCarRear: [1.25, 0, 4.4, face(1.25, 4.4, -0.3, 1.2)], leanOnCar: [1.35, 0, 1.4, -P / 2],
    carCentre: [CX, 0, CZ, P], doorHinge: c2w(0.91, 0, 0.95),
    walkway: { y: F2, z0: -8.0, z1: -5.8, x0: -16, x1: 16 }, groundWalk: { y: FL, z0: -8.0, z1: -5.6 },
    heroDoor: [1.0, F2, -8.0], aptDoorHinge: [1.5, F2, -8.02], doorStep: [1.0, F2, -7.15, P], outsideDoor: [[1.0, F2, -6.6, P], [2.2, F2, -7.25, -P / 2], [-0.2, F2, -7.25, P / 2]],
    stackUp: [[-0.25, F2, -7.5, P / 2], [-1.25, F2, -7.2, P / 2], [-2.25, F2, -7.0, P / 2]], insideDoor: [1.0, F2, -9.0, 0], flatChair: [0.75, F2, -10.95, P], flatBed: [2.9, F2 + 0.2, -10.85, 0],
    stairBottom: [-9.1, FL, -5.2, P / 2], stairTop: [-3.4, F2, -5.2, P / 2],
    walkPath: [[-1.9, 0, 1.6], [-5.6, 0, -3.4], [-9.3, FL, -5.2], [-8.6, FL, -5.2], [-4.0, F2, -5.2], [-3.4, F2, -5.2], [-3.4, F2, -6.9], [0.4, F2, -6.9]],
    lotStand: [[2.4, 0, -3.2, P], [3.5, 0, -3.6, P], [-2.4, 0, -3.0, P]], payphone: [-12.2, FL, -4.3, P], porchLamps: 'one per door, left of it at y +1.45',
    lamps: [[-11.2, 7.4, 5.2], [-8.4, 7.4, 5.2], [8.4, 7.4, 5.2], [11.2, 7.4, 5.2]] };
  const at = (d) => [+(sc[0] + snA[0] * d).toFixed(3), +(sc[1] + snA[1] * d).toFixed(3), +(sc[2] + snA[2] * d).toFixed(3)];
  const scrFov = 56, scrD = (LSW_ => (LSW_ / 0.8 / 2) / Math.tan(Math.atan(Math.tan(scrFov / 2 * P / 180) * 1080 / 1920)))(U.laptopSize[0]);
  U.cams = {
    wide: { p: [3.6, 2.6, 8.5], l: [0.4, 3.2, -7.5], fov: 54 },               // behind the car across the lot: car in its bay, the block, door 202 above
    block: { p: [1.0, 2.2, 7.0], l: [1.0, 3.9, -8.0], fov: 60 },              // the facade head-on: both floors, walkway, doors, roof
    door: { p: [5.9, 4.7, -6.05], l: [0.9, 4.2, -7.6], fov: 50 },            // on the walkway: door 202 with room for 2-3 agents (outsideDoor)
    doorway: { p: [1.0, 4.75, -4.6], l: [1.0, 4.0, -9.5], fov: 58 },           // straight at door 202 from the walkway rail (open it: the lit flat inside)
    stairs: { p: [-11.0, 1.7, -0.8], l: [-5.5, 2.6, -6.5], fov: 52 },         // the stair up to the walkway
    down: { p: [2.6, 4.75, -6.4], l: [-0.2, 0.9, 2.6], fov: 55 },             // from the walkway down onto the car in the lot
    carSide: { p: [-3.0, 1.78, -1.45], l: [-0.05, 1.2, 1.1], fov: 40 },       // front-left 3/4: driver in the open window, passenger through the windshield
    carInside: { p: [0.34, 1.54, 1.62], l: sc, fov: 42 },                       // over the driver's shoulder onto the signal screen on his lap
    screen: { p: at(scrD), l: sc, fov: scrFov },                               // INSERT: signal screen ~80% of frame width (hide the driver)
    crewFace: { p: [-0.3, 1.32, -0.35], l: [-0.42, 1.2, 1.15], fov: 50 },     // the driver's face lit by the screen, through the windshield
  };
  // tick: porch-lamp buzz, TV flicker in the 'tv' windows
  const tvs = U.windows.filter(w => w.kind === 'tv');
  U.tick = (t = 0) => { tvs.forEach((w, i) => { w.mat.emissiveIntensity = w.mat.userData.glowK * (0.75 + 0.25 * Math.abs(Math.sin(t * 7.3 + i * 2) * Math.sin(t * 3.1 + i))); }); };
  U.aptDoorOpen = (k) => { U.aptDoor.rotation.y = -Math.max(0, Math.min(1, k)) * 1.4; }; U.aptDoor.userData.open = U.aptDoorOpen;
  U.tick(0); U.carDoor(0); U.aptDoorOpen(0);
  M = null;
  return g; }
