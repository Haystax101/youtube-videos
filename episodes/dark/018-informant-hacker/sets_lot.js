// Set for dark story 018 "Informant hacker" (007/009/011/013-017 sticky family): a Miami strip-mall car park on US
// Route 1 (South Dixie Highway), 2005, blue hour going to night: deep blue-violet sky with a warm glow low behind the
// shops, neon and shop light, palms, humid haze. Everything generic: no real brands or logos.
// SHOP ROW: glass fronts face +z at z = -8.0 on a raised sidewalk (top y 0.15, z -8 .. -5.6) under a flat canopy
// (underside y 3.3, fascia sign band z -5.5, y 3.25 .. 4.55) with stucco columns at z -5.85. From left to right:
// NAILS (x -24..-15), PIZZA (-15..-5), the HERO store FASHION OUTLET (x -5..5), LAUNDROMAT (5..14), CELL PHONES (14..23).
// HERO STORE interior x -4.85..4.85, z -15..-8, floor y 0.15, ceiling 3.3: cream tile floor, coral back wall with
// cubbies of folded clothes and a NEW ARRIVALS light box, slatwall side walls with hanging garments, round and T racks,
// three window mannequins (x 0.3..2.5, z -8.75), double glass door x 2.95..4.55 (OPEN neon above), SALE decals.
// CHECKOUT counter along z at x -2.6 (z -9.6 .. -11.8, top y 1.15): the CARD TERMINAL on a stand near the shopper
// side (screen faces +x), a register monitor facing the cashier (who stands at -x, facing +x), bags, a gum rack.
// The WIFI ROUTER (antenna box, blinking LEDs, faces +z out of the window) sits on top of a glass accessories cabinet
// just inside the window at (-3.7, 2.25, -8.7).
// CAR PARK: asphalt (z -5.6 .. 22), a drive aisle, a row of painted bays (2.8 m wide, centres x = 2.8 * n, z -1.8..3.4)
// with wheel stops, planter islands with palms, two light poles, a cart, puddles. Parked cars at x -5.6, 5.6, 8.4, -11.2.
// HERO CAR: a red mid-2000s sedan (roof 1.68, raised for the big heads) in the bay at (0, 0, 1.0), ry = PI (nose z -1.4, 6.6 m
// from the glass). Car-local +x is the driver (left) side, which is world -x. Front side windows rolled down (no glass);
// windshield, rear and rear-side glass are clear (transparent, cams see through). Modelled interior: dashboard with lit
// gauges and radio, steering wheel, two front seats, console, rear bench, headliner, mirror with a palm air freshener,
// a home-made can antenna on the dash cabled to the HERO LAPTOP, which rests on the driver's lap, turned a little
// toward the open driver window.
// ROUTE 1 behind the car park: verge with palms z 22 .. 25.5, six lanes z 25.5 .. 45 with a palm median (z 34.5 .. 36),
// long-exposure light streaks (white one way, red the other) animated by tick(t), a mast-arm traffic light with a
// US 1 shield and S DIXIE HWY street sign, the plaza pylon sign, across the road a motel with a neon sign, a burger
// stand sign, and a painted skyline / palm backdrop all round.
// Builder adds one child Group to `set`; userData:
//   laptop = { canvas, ctx, tex, mesh, draw } (unlit, 1280 x 800, lid screen 0.34 x 0.2125 m): draw on ctx, then set
//     tex.needsUpdate = true. Draw helpers (exports): drawWifi(x, W, H, { k, pick }), drawConnect(x, W, H, { k }),
//     drawSniff(x, W, H, { k, count }). Default drawWifi.
//   terminal = liveScreen (256 x 128) on the card terminal; drawTerminal(x, W, H, { msg, sub, col }) export.
//   card: the shopper's card group (local); swipe(k): 0 card out of the slot, 1 swiped through.
//   tick(t): traffic streaks, router LEDs, palm sway (deterministic in t, stills stable).
//   carDoor(k): 0 shut .. 1 the driver's door open ~62 degrees.   heroCar: the car group.  cars: the other parked cars.
//   router: router group (LEDs in router.userData.leds).  streaks: [{ mesh, v, x0 }].  backdrop: the skyline liveScreen.
//   anchors, cams (set-local, cams[name] = { p, l, fov }).
// Exports: buildLot, drawWifi, drawConnect, drawSniff, drawTerminal, drawSkyline, LIGHTS, GLOWS.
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
// palm frond: leaflets combed off a spine (alpha), u across, v along the frond
function frondTex() { return canvasTex(256, 512, (c, W, H) => { c.clearRect(0, 0, W, H); const r = rng(44);
  for (let i = 0; i < 46; i++) { const v = 20 + i * (H - 40) / 46, len = W * 0.5 * Math.sin(Math.min(1, (i + 2) / 46) * P) ** 0.7; for (const s of [-1, 1]) { const g = c.createLinearGradient(W / 2, v, W / 2 + s * len, v + 40);
    g.addColorStop(0, '#2e8a3a'); g.addColorStop(1, r() < 0.3 ? '#7ac24a' : '#4aaa3e'); c.strokeStyle = g; c.lineWidth = 7 + r() * 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2, v); c.quadraticCurveTo(W / 2 + s * len * 0.5, v + 8, W / 2 + s * len, v + 38 + r() * 10); c.stroke(); } }
  c.strokeStyle = '#c8b468'; c.lineWidth = 7; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); }); }

// ---------------- the laptop screens (1280 x 800; everything scales with W) ----------------
// a 2000s desktop: teal-blue wallpaper, a taskbar with a clock, and one big window with a blue title bar
function desk(x, W, H, title, { icon = 'wifi' } = {}) { const s = W / 1280;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1e6ab8'); g.addColorStop(1, '#3aa0d8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(W * (0.2 + i * 0.15), H * 0.9, 300 * s, 90 * s, -0.3, 0, 7); x.fill(); }
  const tg = x.createLinearGradient(0, H - 56 * s, 0, H); tg.addColorStop(0, '#3a6ae0'); tg.addColorStop(1, '#1e48b8'); x.fillStyle = tg; x.fillRect(0, H - 56 * s, W, 56 * s);
  x.fillStyle = '#3aa83a'; rr(x, 0, H - 56 * s, 170 * s, 56 * s, [0, 22 * s, 22 * s, 0]); x.fill(); ctext(x, 'START', 85 * s, H - 28 * s, 140 * s, 30 * s, '#ffffff');
  x.fillStyle = '#1a8ae8'; x.fillRect(W - 170 * s, H - 56 * s, 170 * s, 56 * s); ctext(x, '9:42 PM', W - 85 * s, H - 28 * s, 150 * s, 28 * s, '#ffffff', 700);
  const X = 40 * s, Y = 30 * s, w = W - 80 * s, h = H - 110 * s; x.fillStyle = 'rgba(0,0,0,.3)'; rr(x, X + 8 * s, Y + 10 * s, w, h, 18 * s); x.fill();
  x.fillStyle = '#f2f0ea'; rr(x, X, Y, w, h, 18 * s); x.fill(); const bg = x.createLinearGradient(0, Y, 0, Y + 74 * s); bg.addColorStop(0, '#2a7ae8'); bg.addColorStop(1, '#0a4ac8'); x.fillStyle = bg; rr(x, X, Y, w, 74 * s, [18 * s, 18 * s, 0, 0]); x.fill();
  ltext(x, title, X + 30 * s, Y + 38 * s, w - 200 * s, 36 * s, '#ffffff'); x.fillStyle = '#e8442a'; rr(x, X + w - 66 * s, Y + 14 * s, 48 * s, 46 * s, 8 * s); x.fill(); ctext(x, 'X', X + w - 42 * s, Y + 38 * s, 40 * s, 30 * s, '#ffffff');
  return [X, Y + 74 * s, w, h - 74 * s]; }
function bars(x, X, Y, n, s, col = '#2aa84a') { for (let i = 0; i < 5; i++) { const bh = (10 + i * 9) * s; x.fillStyle = i < n ? col : '#cfccc4'; x.fillRect(X + i * 14 * s, Y - bh, 10 * s, bh); } }
function lock(x, cx, cy, s, open, col) { x.strokeStyle = col; x.lineWidth = 6 * s; x.beginPath(); if (open) x.arc(cx + 10 * s, cy - 12 * s, 12 * s, P, P * 1.95); else x.arc(cx, cy - 12 * s, 12 * s, P, 0); x.stroke(); x.fillStyle = col; rr(x, cx - 17 * s, cy - 10 * s, 34 * s, 28 * s, 5 * s); x.fill(); }
function wifiIcon(x, cx, cy, R, col, lw) { x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; for (let i = 1; i <= 3; i++) { x.beginPath(); x.arc(cx, cy, R * i / 3, -P * 0.78, -P * 0.22); x.stroke(); } x.fillStyle = col; x.beginPath(); x.arc(cx, cy, lw * 0.8, 0, 7); x.fill(); }
export const STORE_NET = 'FASHION-OUTLET-STORE';
const NETS = [['HOME-2201', 4, 0], ['PIZZA_GUEST', 3, 0], [STORE_NET, 5, 1], ['BAYVIEW_APT_3', 2, 0], ['NAILS-SALON', 3, 0], ['DENTIST_OFFICE', 1, 0]];
// wireless network list scanning: k 0..1 reveals rows; pick highlights the store's (weak) network
export function drawWifi(x, W, H, { k = 1, pick = false } = {}) { const s = W / 1280; const [X, Y, w, h] = desk(x, W, H, 'Wireless Network Connection');
  const scanning = k < 0.999; ltext(x, scanning ? 'Scanning for networks...' : 'Choose a network:', X + 30 * s, Y + 46 * s, 620 * s, 34 * s, '#1a2a4a');
  if (scanning) { const a = k * 18; wifiIcon(x, X + w - 70 * s, Y + 66 * s, 40 * s, '#2a7ae8', 7 * s); x.strokeStyle = 'rgba(42,122,232,.35)'; x.lineWidth = 6 * s; x.beginPath(); x.arc(X + w - 70 * s, Y + 46 * s, 44 * s, a, a + 1.2); x.stroke(); }
  const rh = 76 * s, ry0 = Y + 92 * s; const vis = Math.floor(Math.max(0, Math.min(1, k)) * NETS.length + 1e-6);
  NETS.forEach(([nm, sig, weak], i) => { const yy = ry0 + i * rh; if (i >= vis) { x.fillStyle = '#e4e1d8'; rr(x, X + 22 * s, yy + 6 * s, w - 44 * s, rh - 12 * s, 10 * s); x.fill(); return; }
    const hi = pick && weak; x.fillStyle = hi ? '#ffe45a' : i % 2 ? '#ffffff' : '#f7f5f0'; rr(x, X + 22 * s, yy + 6 * s, w - 44 * s, rh - 12 * s, 10 * s); x.fill();
    if (hi) { x.strokeStyle = '#e8442a'; x.lineWidth = 6 * s; x.stroke(); }
    wifiIcon(x, X + 66 * s, yy + rh * 0.74, 34 * s, weak ? '#e8442a' : '#2a7ae8', 6 * s);
    ltext(x, nm, X + 110 * s, yy + rh / 2, 520 * s, (weak ? 38 : 34) * s, '#1a2230', weak ? 800 : 700); bars(x, X + 650 * s, yy + rh * 0.78, sig, s, weak ? '#e8442a' : '#2aa84a');
    if (weak) { lock(x, X + 760 * s, yy + rh / 2 + 4 * s, s, true, '#e8442a'); x.fillStyle = '#e8442a'; rr(x, X + 800 * s, yy + 14 * s, 352 * s, rh - 28 * s, 10 * s); x.fill(); ctext(x, 'WEAK SECURITY', X + 976 * s, yy + rh / 2, 330 * s, 34 * s, '#ffffff'); }
    else { lock(x, X + 760 * s, yy + rh / 2 + 4 * s, s, false, '#2aa84a'); ltext(x, 'Secured', X + 800 * s, yy + rh / 2, 300 * s, 30 * s, '#2a7a3a', 700); } });
  if (pick) { const yy = ry0 + 2 * rh + rh * 0.55, cx = X + 560 * s; x.fillStyle = '#ffffff'; x.strokeStyle = '#000000'; x.lineWidth = 3 * s; x.beginPath(); x.moveTo(cx, yy); x.lineTo(cx, yy + 48 * s); x.lineTo(cx + 12 * s, yy + 37 * s); x.lineTo(cx + 22 * s, yy + 58 * s); x.lineTo(cx + 30 * s, yy + 54 * s); x.lineTo(cx + 20 * s, yy + 34 * s); x.lineTo(cx + 36 * s, yy + 34 * s); x.closePath(); x.fill(); x.stroke();
    const bx = X + w - 300 * s, by = Y + h - 76 * s; x.fillStyle = '#2aa84a'; rr(x, bx, by, 270 * s, 58 * s, 12 * s); x.fill(); ctext(x, 'CONNECT', bx + 135 * s, by + 30 * s, 240 * s, 34 * s, '#ffffff'); } }
// node icons for the network path
function nodeIcon(x, kind, cx, cy, s, col) { x.fillStyle = col; x.strokeStyle = col;
  if (kind === 'wifi') { wifiIcon(x, cx, cy + 34 * s, 62 * s, col, 11 * s); }
  if (kind === 'server') { for (let i = 0; i < 3; i++) { rr(x, cx - 46 * s, cy - 50 * s + i * 36 * s, 92 * s, 30 * s, 6 * s); x.fill(); } x.fillStyle = '#7ef06a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx + 30 * s, cy - 35 * s + i * 36 * s, 5 * s, 0, 7); x.fill(); } }
  if (kind === 'hq') { x.fillRect(cx - 30 * s, cy - 56 * s, 60 * s, 110 * s); x.fillRect(cx - 56 * s, cy - 10 * s, 26 * s, 64 * s); x.fillRect(cx + 30 * s, cy - 24 * s, 28 * s, 78 * s); x.fillStyle = '#ffe45a'; for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) x.fillRect(cx - 20 * s + i * 24 * s, cy - 46 * s + j * 20 * s, 14 * s, 10 * s); } }
// connecting... then CONNECTED, then STORE WIFI > STORE SERVER > HEAD OFFICE NETWORK appearing with k
export function drawConnect(x, W, H, { k = 1 } = {}) { const s = W / 1280; const [X, Y, w, h] = desk(x, W, H, 'Wireless Network Connection');
  const c = Math.min(1, k / 0.3), done = k >= 0.3;
  if (!done) { ctext(x, 'Connecting to', X + w / 2, Y + 110 * s, w - 100 * s, 40 * s, '#1a2a4a', 700); ctext(x, STORE_NET + '...', X + w / 2, Y + 170 * s, w - 100 * s, 50 * s, '#e8442a');
    x.fillStyle = '#d8d4ca'; rr(x, X + 160 * s, Y + 240 * s, w - 320 * s, 44 * s, 22 * s); x.fill(); x.fillStyle = '#2aa84a'; for (let i = 0; i < Math.floor(c * 16); i++) { rr(x, X + 170 * s + i * 54 * s, Y + 248 * s, 44 * s, 28 * s, 8 * s); x.fill(); }
    wifiIcon(x, X + w / 2, Y + 470 * s, 110 * s, '#2a7ae8', 16 * s); return; }
  x.fillStyle = '#2aa84a'; rr(x, X + 60 * s, Y + 34 * s, w - 120 * s, 120 * s, 20 * s); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 16 * s; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X + 120 * s, Y + 94 * s); x.lineTo(X + 148 * s, Y + 124 * s); x.lineTo(X + 200 * s, Y + 64 * s); x.stroke();
  ctext(x, 'CONNECTED', X + w / 2 + 50 * s, Y + 80 * s, w - 360 * s, 64 * s, '#ffffff'); ctext(x, STORE_NET, X + w / 2 + 50 * s, Y + 130 * s, w - 360 * s, 30 * s, '#e8ffe0', 700);
  const N = [['STORE WIFI', 'wifi', '#e8442a'], ['STORE SERVER', 'server', '#2a7ae8'], ['HEAD OFFICE', 'hq', '#8a3ad8']], pk = Math.max(0, (k - 0.35) / 0.65) * 3;
  const cy = Y + 330 * s, gap = (w - 120 * s) / 3;
  N.forEach(([lab, kind, col], i) => { const cx = X + 60 * s + gap * (i + 0.5), lit = pk >= i - 0.001 && pk > 0; x.globalAlpha = lit ? 1 : 0.22;
    x.fillStyle = lit ? '#ffffff' : '#e8e4dc'; rr(x, cx - 160 * s, cy - 120 * s, 320 * s, 290 * s, 24 * s); x.fill(); x.strokeStyle = col; x.lineWidth = 8 * s; x.stroke();
    nodeIcon(x, kind, cx, cy - 20 * s, s, col); ctext(x, lab, cx, cy + (i === 2 ? 82 : 100) * s, 290 * s, 40 * s, '#1a2230'); if (i === 2) ctext(x, 'NETWORK', cx, cy + 128 * s, 290 * s, 40 * s, '#1a2230'); x.globalAlpha = 1;
    if (i < 2) { const f = Math.max(0, Math.min(1, pk - i)); if (f > 0) { const ax = cx + 165 * s, bx2 = cx + gap - 165 * s; x.strokeStyle = '#e8442a'; x.lineWidth = 14 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(ax, cy + 10 * s); x.lineTo(ax + (bx2 - ax) * f, cy + 10 * s); x.stroke();
      if (f > 0.95) { x.fillStyle = '#e8442a'; x.beginPath(); x.moveTo(bx2 + 8 * s, cy + 10 * s); x.lineTo(bx2 - 18 * s, cy - 10 * s); x.lineTo(bx2 - 18 * s, cy + 30 * s); x.fill(); } } } }); }
// the sniffer: card numbers copied as shoppers pay, rows scroll in with k, a big counter (string)
export function drawSniff(x, W, H, { k = 1, count = '1,024' } = {}) { const s = W / 1280; x.fillStyle = '#0c1020'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#1a2240'; x.fillRect(0, 0, W, 70 * s); x.fillStyle = '#e8442a'; x.beginPath(); x.arc(40 * s, 35 * s, 13 * s, 0, 7); x.fill(); ltext(x, 'card_copier  -  listening on STORE SERVER', 70 * s, 36 * s, 900 * s, 30 * s, '#c8d4ff', 700);
  // counter panel
  x.fillStyle = '#ff2a4a'; rr(x, 30 * s, 92 * s, W - 60 * s, 210 * s, 24 * s); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; rr(x, 30 * s, 92 * s, W - 60 * s, 90 * s, [24 * s, 24 * s, 0, 0]); x.fill();
  ltext(x, 'CARDS COPIED', 66 * s, 140 * s, 460 * s, 40 * s, '#ffffff'); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W - 80 * s, 140 * s, 14 * s, 0, 7); x.fill(); ltext(x, 'LIVE', W - 190 * s, 140 * s, 100 * s, 30 * s, '#ffffff');
  otext(x, count, W / 2, 238 * s, W - 120 * s, 120 * s, '#ffffff', '#8a0a1a', 10 * s);
  // rows: newest on top; k scrolls new rows in
  const ROWS = 12, rh = 64 * s, y0 = 330 * s, r = rng(77), all = []; for (let i = 0; i < 40; i++) all.push([`${['4', '5', '4', '3', '5', '4'][i % 6]}XXX XXXX XXXX ${String(1000 + Math.floor(r() * 8999))}`, `STORE #${['0412', '0388', '1021', '0412', '0759'][i % 5]}`, `9:${String(10 + Math.floor(i * 0.8) % 50).padStart(2, '0')} PM`]);
  const shift = k * 18, base = Math.floor(shift), fr = shift - base; x.save(); x.beginPath(); x.rect(0, y0, W, H - y0); x.clip();
  for (let j = -1; j < ROWS; j++) { const idx = base - j + 20; if (idx < 0) continue; const [num, st, tm] = all[idx % 40], yy = y0 + (j + fr) * rh, fresh = j === -1 || (j === 0 && fr < 0.6);
    x.fillStyle = fresh ? 'rgba(126,240,106,.22)' : j % 2 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.08)'; x.fillRect(30 * s, yy + 4 * s, W - 60 * s, rh - 8 * s);
    x.font = `700 ${40 * s}px monospace`; x.textBaseline = 'middle'; x.fillStyle = fresh ? '#b8ffa8' : '#7ef06a'; x.fillText(num, 56 * s, yy + rh / 2); x.font = `700 ${28 * s}px Poppins`; x.fillStyle = '#8a9ad8'; x.fillText(st, 720 * s, yy + rh / 2); x.fillText(tm, 920 * s, yy + rh / 2);
    x.fillStyle = '#7ef06a'; x.fillText('COPIED', 1080 * s, yy + rh / 2); x.textBaseline = 'alphabetic'; }
  x.restore(); const fg = x.createLinearGradient(0, H - 90 * s, 0, H); fg.addColorStop(0, 'rgba(12,16,32,0)'); fg.addColorStop(1, 'rgba(12,16,32,1)'); x.fillStyle = fg; x.fillRect(0, H - 90 * s, W, 90 * s); }
// card terminal screen 256 x 128
export function drawTerminal(x, W, H, { msg = 'SWIPE CARD', sub = 'TOTAL  $34.99', col = '#1a3a1a' } = {}) { x.fillStyle = '#a8d88a'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 2);
  ctext(x, msg, W / 2, H * 0.38, W * 0.9, 40, col); ctext(x, sub, W / 2, H * 0.76, W * 0.9, 26, '#2a4a2a', 700); }
// painted backdrop: low Miami skyline (lit towers), palm silhouettes, transparent above (sky dome shows through)
export function drawSkyline(x, W, H, seed = 5) { const r = rng(seed); x.clearRect(0, 0, W, H); const hz = H * 0.62;
  // far towers
  for (let i = 0; i < 70; i++) { const cx = r() * W, tw = 30 + r() * 90, th = 40 + r() * r() * 260, tall = th > 180; x.fillStyle = shade('#4a3a8a', 0.8 + r() * 0.3); x.fillRect(cx, hz - th, tw, th + 40);
    x.fillStyle = 'rgba(255,214,140,.75)'; for (let yy = hz - th + 8; yy < hz; yy += 12) for (let xx = cx + 5; xx < cx + tw - 6; xx += 11) if (r() < 0.32) x.fillRect(xx, yy, 5, 6);
    if (tall && r() < 0.5) { x.fillStyle = '#ff4a5a'; x.beginPath(); x.arc(cx + tw / 2, hz - th - 6, 3, 0, 7); x.fill(); } }
  // nearer low buildings, darker
  for (let i = 0; i < 90; i++) { const cx = r() * W, tw = 50 + r() * 120, th = 18 + r() * 50; x.fillStyle = shade('#2e2458', 0.85 + r() * 0.25); x.fillRect(cx, hz - th + 20, tw, th + 40); if (r() < 0.5) { x.fillStyle = ['#ff5ab4', '#4ae8ff', '#ffd23a'][Math.floor(r() * 3)]; x.fillRect(cx + 6, hz - th + 26, tw * 0.5, 4); } }
  // palms
  for (let i = 0; i < 60; i++) { const cx = r() * W, th = 70 + r() * 110, lean = (r() - 0.5) * 30, base = hz + 40; x.strokeStyle = '#1e1640'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, base); x.quadraticCurveTo(cx + lean * 0.3, base - th * 0.6, cx + lean, base - th); x.stroke();
    x.fillStyle = '#1e1640'; for (let f = 0; f < 9; f++) { const a = -P / 2 + (f - 4) * 0.42 + (r() - 0.5) * 0.2, L = 34 + r() * 16; const tx = cx + lean, ty = base - th; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - 8, tx + Math.cos(a) * L, ty + Math.sin(a) * L + 14); x.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.5 + 4, tx, ty); x.fill(); } }
  x.fillStyle = '#241c4a'; x.fillRect(0, hz + 38, W, H - hz); }

// ---------------- props ----------------
// a mid-2000s sedan, front toward +z at ry 0. Driver (left-hand drive) at local +x. o.interior builds the cabin and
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
  { const pl = noInk(plane(0.34, 0.17, std('#ffffff', { map: canvasTex(340, 170, (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a6a3a'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); ctext(c, 'FLORIDA', W / 2, 30, W * 0.6, 26, '#e8642a'); ctext(c, plate, W / 2, 104, W * 0.86, 76, '#1a6a3a'); ctext(c, 'Sunshine State', W / 2, 150, W * 0.5, 18, '#1a6a3a', 700); }), roughness: 0.4 }), 0, 0.62, ZR - 0.06, g, P)); pl.castShadow = false; }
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
  // rear-view mirror with a palm-tree air freshener
  { const RM = grp(g, 0, ROOF - 0.12, ZA - 0.08); rod([0, 0.05, 0.02], [0, -0.01, 0], 0.008, trim, RM, 5); box(0.24, 0.07, 0.03, trim, 0, -0.03, 0, RM, 0.02); noInk(box(0.22, 0.055, 0.005, std('#a8c8e8', { roughness: 0.05, metalness: 0.8 }), 0, -0.03, -0.017, RM, 0));
    rod([0, -0.06, 0], [0, -0.16, 0], 0.002, std('#e8e8e8'), RM, 3); noInk(plane(0.05, 0.07, new THREE.MeshStandardMaterial({ map: canvasTex(64, 90, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#2aa84a'; for (let f = 0; f < 6; f++) { c.beginPath(); c.ellipse(32 + Math.cos(f * 1.05) * 14, 24 + Math.sin(f * 1.05) * 8, 14, 5, f * 1.05, 0, 7); c.fill(); } c.fillStyle = '#a8743a'; c.fillRect(29, 26, 6, 60); }), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), 0, -0.2, 0, RM)).rotation.y = 0.4; }
  // home-made can antenna on the passenger side of the dash, pointing out through the windshield
  { const CA = grp(g, -0.62, 1.06, 0.7); const can = cyl(0.048, 0.048, 0.24, std('#d8dce4', { metalness: 0.8, roughness: 0.3 }), 0, 0.05, 0, CA, 18); can.rotation.x = P / 2 - 0.12;
    noInk(cyl(0.049, 0.049, 0.1, std('#e8302a', { roughness: 0.5 }), 0, 0.05, -0.02, CA, 18)).rotation.x = P / 2 - 0.12; cyl(0.012, 0.012, 0.04, M.brass, 0, 0.1, -0.06, CA, 8);
    for (const a of [-0.5, 0.5]) rod([0, 0.0, -0.04], [Math.sin(a) * 0.08, -0.04, -0.1], 0.006, trim, CA, 5); rod([0, 0.0, -0.04], [0, -0.04, 0.06], 0.006, trim, CA, 5);
    U.cantenna = CA; }
  // the HERO LAPTOP on the driver's lap (2005: chunky, graphite base, silver lid), turned 0.25 rad toward the open window
  const LSW = 0.34, LSH = 0.2125; { const LP = grp(g, 0.44, 0.665, 0.18, -0.25); U.laptopGroup = LP; const gr = std('#2a2c34', { roughness: 0.45, metalness: 0.3 }), sil = std('#b8bcc8', { metalness: 0.7, roughness: 0.3 });
    box(0.37, 0.03, 0.27, gr, 0, 0.015, 0, LP, 0.008);
    const kt = canvasTex(370, 270, (c, W, H) => { c.fillStyle = '#2a2c34'; c.fillRect(0, 0, W, H); c.fillStyle = '#121318'; rr(c, 14, 12, W - 28, 140, 8); c.fill(); for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { c.fillStyle = '#34363e'; rr(c, 20 + i * 24.4, 16 + j * 26.6, 21, 23, 3); c.fill(); c.fillStyle = '#c8ccd8'; c.fillRect(26 + i * 24.4, 22 + j * 26.6, 6, 3); } c.fillStyle = '#44464e'; rr(c, W * 0.33, 168, W * 0.34, 72, 8); c.fill(); c.fillStyle = '#e8302a'; c.beginPath(); c.arc(W / 2, 92, 6, 0, 7); c.fill(); });
    noInk(plane(0.36, 0.26, std('#ffffff', { map: kt, roughness: 0.55 }), 0, 0.031, 0, LP)).rotation.x = -P / 2;
    const lid = grp(LP, 0, 0.03, 0.13); lid.rotation.x = 0.32; box(0.37, 0.24, 0.014, sil, 0, 0.12, 0.006, lid, 0.006); noInk(box(LSW + 0.014, LSH + 0.016, 0.003, std('#0c0c10', { roughness: 0.3 }), 0, 0.122, -0.0015, lid, 0));
    const ls = liveScreen(LSW, LSH, 1280, 800, drawWifi); ls.mesh.position.set(0, 0.122, -0.0035); ls.mesh.rotation.y = P; lid.add(ls.mesh); U.laptop = ls; U.laptopLid = lid;
    // wifi card in the side slot, cable up to the can antenna
    box(0.05, 0.008, 0.04, std('#e8e8e8', { roughness: 0.4 }), -0.2, 0.016, 0.0, LP, 0.003); sph(0.008, glowMat('#7ef06a', 1.6), -0.218, 0.022, 0.0, LP, 8, 6);
    const glow = pointLight(g, '#bcd8ff', 0.5, 1.6, 0.44, 0.86, 0.02, g, 'fixed'); U.laptopLight = glow; }
  { const a = V3(0.24, 0.69, 0.2), b = V3(-0.62, 1.04, 0.64); tube([a, V3(0.1, 0.5, 0.3), V3(-0.25, 0.62, 0.5), V3(-0.55, 0.95, 0.58), b], 0.006, trim, g, 5).castShadow = false; }
  U.laptopSize = [LSW, LSH]; }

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
function lightPole(p, x, z, set, h = 8.5) { const g = grp(p, x, 0, z); cyl(0.32, 0.36, 0.6, M.concrete, 0, 0.3, 0, g, 14); cyl(0.09, 0.12, h, M.pole, 0, h / 2, 0, g, 12);
  for (const s of [-1, 1]) { rod([0, h - 0.2, 0], [s * 1.1, h - 0.05, 0], 0.05, M.pole, g, 8); const hd = box(0.8, 0.16, 0.45, M.pole, s * 1.4, h - 0.05, 0, g, 0.03); noShadow(noInk(box(0.7, 0.03, 0.36, glowMat('#fff0c8', 2.2), s * 1.4, h - 0.14, 0, g, 0.01)));
    halo(g, s * 1.4, h - 0.25, 0, '#ffe0a8', 3.2, 0.55); pointLight(set, '#ffe2b0', 9, 24, s * 1.4, h - 0.6, 0, g, 'lamp'); }
  return g; }
function wheelStop(p, x, z) { box(1.8, 0.12, 0.2, M.concrete, x, 0.06, z, p, 0.03); for (const s of [-1, 1]) noInk(box(0.25, 0.122, 0.205, std('#ffd21a', { roughness: 0.6 }), x + s * 0.6, 0.06, z, p, 0.01)); }
function cart(p, x, z, ry) { const g = grp(p, x, 0, z, ry), ch = M.chrome, geos = [];
  for (let i = 0; i <= 6; i++) { geos.push(boxG(0.012, 0.42, 0.012, -0.28, 0.72, -0.4 + i * 0.13)); geos.push(boxG(0.012, 0.42, 0.012, 0.28, 0.72, -0.4 + i * 0.13)); }
  for (let i = 0; i <= 5; i++) geos.push(boxG(0.012, 0.42, 0.012, -0.28 + i * 0.112, 0.72, 0.4)); for (const yy of [0.52, 0.93]) { geos.push(boxG(0.58, 0.015, 0.015, 0, yy, 0.4)); geos.push(boxG(0.015, 0.015, 0.82, -0.28, yy, 0)); geos.push(boxG(0.015, 0.015, 0.82, 0.28, yy, 0)); geos.push(boxG(0.58, 0.015, 0.015, 0, yy, -0.4)); }
  geos.push(boxG(0.56, 0.012, 0.8, 0, 0.52, 0)); merged(geos, ch, g); box(0.6, 0.04, 0.04, std('#e8302a', { roughness: 0.5 }), 0, 1.02, 0.46, g, 0.015); for (const s of [-1, 1]) rod([s * 0.28, 0.93, 0.4], [s * 0.3, 1.02, 0.46], 0.012, ch, g, 6);
  for (const [sx, sz] of [[-0.24, -0.35], [0.24, -0.35], [-0.24, 0.35], [0.24, 0.35]]) { rod([sx, 0.5, sz], [sx, 0.1, sz], 0.012, ch, g, 6); const w = cyl(0.06, 0.06, 0.04, M.black, sx, 0.06, sz, g, 12); w.rotation.z = P / 2; }
  return g; }
// generic clothes on a hanger: a flat shirt / dress silhouette with a coloured texture (front at +z)
function garment(p, x, y, z, ry, col, kind = 0, seed = 1) { const g = grp(p, x, y, z, ry); const W = kind === 2 ? 0.38 : 0.46, H = kind === 1 ? 0.95 : 0.66;
  const sh = new THREE.Shape(); if (kind === 1) { sh.moveTo(-0.1, 0); sh.lineTo(0.1, 0); sh.lineTo(0.14, -0.3); sh.lineTo(0.24, -H); sh.lineTo(-0.24, -H); sh.lineTo(-0.14, -0.3); sh.closePath(); }
  else { sh.moveTo(-0.08, 0); sh.lineTo(0.08, 0); sh.lineTo(W / 2, -0.06); sh.lineTo(W / 2 + 0.06, -0.3); sh.lineTo(W / 2 - 0.06, -0.33); sh.lineTo(W / 2 - 0.07, -H); sh.lineTo(-W / 2 + 0.07, -H); sh.lineTo(-W / 2 + 0.06, -0.33); sh.lineTo(-W / 2 - 0.06, -0.3); sh.lineTo(-W / 2, -0.06); sh.closePath(); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 1 }); geo.translate(0, -0.04, -0.015);
  const r = rng(seed); const pat = Math.floor(r() * 3); const mat = std(col, { roughness: 0.85 });
  if (pat === 1) mat.map = canvasTex(64, 64, (c, W2) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W2, W2); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 64; i += 16) c.fillRect(0, i, W2, 7); });
  add(new THREE.Mesh(geo, mat), 0, 0, 0, g); add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 4, 10, P * 1.3), M.chrome), 0, 0.02, 0, g).rotation.z = -0.3; return g; }
function mannequin(p, x, z, ry, col, kind, plinthY) { const g = grp(p, x, plinthY, z, ry), wm = std('#f4f2ee', { roughness: 0.35 }), cm = std(col, { roughness: 0.7 });
  cyl(0.18, 0.2, 0.03, M.chrome, 0, 0.015, 0, g, 18); rod([0, 0.03, 0], [0, 0.85, 0], 0.015, M.chrome, g, 6);
  const leg = (s) => rod([s * 0.07, 0.85, 0], [s * 0.08, 0.06, 0.02], 0.045, wm, g, 8); leg(-1); leg(1);
  if (kind === 1) { const sk = cyl(0.13, 0.3, 0.62, cm, 0, 0.74, 0, g, 18); sk.scale.z = 0.7; } else { const pt = cyl(0.15, 0.16, 0.3, cm, 0, 0.92, 0, g, 16); pt.scale.z = 0.72; for (const s of [-1, 1]) rod([s * 0.08, 0.85, 0], [s * 0.09, 0.1, 0.02], 0.058, cm, g, 8); }
  const tor = cyl(0.17, 0.14, 0.52, kind === 1 ? cm : std(shade(col, 1.0, 40), { roughness: 0.7 }), 0, 1.3, 0, g, 18); tor.scale.z = 0.62; sph(0.17, tor.material, 0, 1.55, 0, g, 16, 10).scale.set(1, 0.4, 0.62);
  for (const s of [-1, 1]) { rod([s * 0.19, 1.52, 0], [s * 0.25, 1.15, 0.04], 0.04, kind === 1 ? wm : tor.material, g, 8); rod([s * 0.25, 1.15, 0.04], [s * 0.22, 0.92, 0.12], 0.032, wm, g, 8); }
  cyl(0.04, 0.05, 0.1, wm, 0, 1.62, 0, g, 10); sph(0.11, wm, 0, 1.77, 0, g, 16, 12).scale.set(0.85, 1.1, 0.95); return g; }
// a simple lit shop interior + glass front for the neighbours: room box, a painted back wall, a few 3D bits
function neighbour(p, set, x0, x1, name, theme) { const g = grp(p), cx = (x0 + x1) / 2, w = x1 - x0 - 0.8, D = 5.5, FZ = -8.0, FL = 0.15;
  const wallM = std(theme.wall, { roughness: 0.8 }); box(w, 0.05, D, std(theme.floor, { roughness: 0.4 }), cx, FL, FZ - D / 2, g, 0).castShadow = false;
  const back = liveScreen(w, 3.1, 1024, 330, (x, W, H) => theme.paint(x, W, H), true); back.mesh.position.set(cx, FL + 1.55, FZ - D + 0.02); back.mesh.material.emissive = new THREE.Color('#ffffff'); back.mesh.material.emissiveMap = back.tex; back.mesh.material.emissiveIntensity = 0.35; back.mesh.material.userData.glowK = 0.35; GLOWS.push(back.mesh.material); g.add(back.mesh);
  for (const s of [-1, 1]) box(0.1, 3.2, D, wallM, cx + s * w / 2, FL + 1.6, FZ - D / 2, g, 0).castShadow = false; box(w, 0.08, D, std('#f4f0e8'), cx, 3.3, FZ - D / 2, g, 0).castShadow = false;
  for (let i = 0; i < 2; i++) noShadow(noInk(box(w * 0.3, 0.03, 0.5, glowMat('#ffffff', 1.4), cx + (i - 0.5) * w * 0.45, 3.24, FZ - 1.8 - i * 1.6, g, 0.01)));
  theme.props && theme.props(g, cx, FZ, FL, w);
  pointLight(set, theme.light, 5, 9, cx, 2.8, FZ - 2.2, g, 'fixed');
  storefront(g, x0 + 0.4, x1 - 0.4, theme.door);
  return g; }
// aluminium storefront: mullions, transom, kick plate, clear glass panes; door gap (x a..b) if given
function storefront(g, xa, xb, door) { const FZ = -8.0, FL = 0.15, TOP = 3.2, al = M.alu;
  box(xb - xa, 0.08, 0.12, al, (xa + xb) / 2, TOP, FZ, g, 0.01); box(xb - xa, 0.3, 0.1, al, (xa + xb) / 2, FL + 0.15, FZ, g, 0.01); box(xb - xa, 0.06, 0.12, al, (xa + xb) / 2, 2.6, FZ, g, 0.01);
  const n = Math.max(2, Math.round((xb - xa) / 1.7)); for (let i = 0; i <= n; i++) { const xx = xa + (xb - xa) * i / n; if (door && xx > door[0] + 0.05 && xx < door[1] - 0.05) continue; box(0.08, TOP - FL, 0.12, al, xx, (TOP + FL) / 2, FZ, g, 0.01); }
  if (door) { for (const xx of door) box(0.09, TOP - FL, 0.13, al, xx, (TOP + FL) / 2, FZ, g, 0.01); for (const s of [0, 1]) { const dx = door[0] + (door[1] - door[0]) * (s + 0.5) / 2; box(0.03, 0.03, 0.5, al, dx + (s ? -0.3 : 0.3), 1.1, FZ + 0.06, g, 0.01).rotation.y = P / 2; box(0.02, 2.4, 0.05, al, door[0] + (door[1] - door[0]) / 2, 1.35, FZ, g, 0.005); } }
  const gl = noCheck(plane(xb - xa, TOP - FL - 0.3, M.shopGlass, (xa + xb) / 2, (TOP + FL + 0.3) / 2, FZ + 0.005, g)); gl.renderOrder = 2; return gl; }

// ---------------- the builder ----------------
export function buildLot(THREE_, set) { THREE = THREE_; LIGHTS.length = 0; GLOWS.length = 0;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'lot'; const U = g.userData;
  const T = { asphalt: asphaltTex(3), conc: concreteTex(33), tile: tileTex() }; T.asphalt.map.repeat.set(60, 60); T.asphalt.normalMap.repeat.set(60, 60);
  M = { chrome: std('#d8dce4', { metalness: 0.85, roughness: 0.2 }), black: std('#141418', { roughness: 0.8 }), brass: std('#d8a83a', { metalness: 0.8, roughness: 0.3 }), alu: std('#5a5048', { metalness: 0.6, roughness: 0.35 }),
    concrete: texM(T.conc, { roughness: 0.8 }), pole: std('#7a8494', { metalness: 0.5, roughness: 0.4 }), trunk: std('#a08a6a', { roughness: 0.9 }), trunkD: std('#7a6448', { roughness: 0.9 }), coco: std('#6a4a2a', { roughness: 0.6 }),
    frond: new THREE.MeshStandardMaterial({ map: frondTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, emissive: '#0a3a1a', emissiveIntensity: 0.25 }),
    glass: glassMat(0.1), tint: glassMat(0.82, '#1a2440'), shopGlass: glassMat(0.07, '#d8f0ff'), haloTex: haloTex(), palms: [] };
  M.tint.depthWrite = true;
  const paint = std('#f4f4ee', { roughness: 0.5, emissive: '#f4f4ee', emissiveIntensity: 0.05 });

  // ================= ground: asphalt, sidewalk with curb, verge, road =================
  { const gr = add(new THREE.Mesh(new THREE.PlaneGeometry(240, 240), texM(T.asphalt, { roughness: 0.55, metalness: 0.08 })), 0, 0, 0, g); gr.rotation.x = -P / 2; gr.castShadow = false; noCheck(gr);
    const sw = add(new THREE.Mesh((() => { const gg = new THREE.BoxGeometry(60, 0.15, 2.45); const uv = gg.attributes.uv, pos = gg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 2.4, (pos.getZ(i) + pos.getY(i)) / 2.4); return gg; })(), texM(T.conc, { roughness: 0.75 })), 0, 0.075, -6.825, g); sw.castShadow = false; sw.userData.noInk = true;
    noInk(box(60, 0.152, 0.16, std('#d8d4c8', { roughness: 0.7 }), 0, 0.076, -5.6, g, 0.02)).castShadow = false; noInk(box(10, 0.155, 0.17, std('#ffd21a', { roughness: 0.6 }), -14, 0.077, -5.6, g, 0.02));
    // verge (grass + sidewalk) at the road edge and the median
    const grass = std('#3a7a3a', { roughness: 0.95 }), cv = std('#c8c4bc', { roughness: 0.8 });
    noInk(box(80, 0.14, 1.6, grass, 0, 0.07, 23.0, g, 0.02)).castShadow = false; noInk(box(80, 0.13, 1.8, texM(T.conc, { roughness: 0.8 }), 0, 0.065, 24.6, g, 0.02)).castShadow = false;
    noInk(box(120, 0.18, 1.5, grass, 0, 0.09, 35.25, g, 0.02)).castShadow = false; for (const s of [-1, 1]) noInk(box(120, 0.2, 0.12, cv, 0, 0.1, 35.25 + s * 0.78, g, 0.02)).castShadow = false;
    noInk(box(120, 0.14, 4, texM(T.conc, { roughness: 0.8 }), 0, 0.07, 47.0, g, 0.02)).castShadow = false;
    // lane markings: dashed white lanes, double yellow by the median, stop bar
    const dash = []; for (const lz of [28.5, 31.6, 38.9, 42.0]) for (let xx = -60; xx < 60; xx += 6) dash.push(boxG(3, 0.012, 0.14, xx, 0.006, lz)); merged(dash, paint, g).castShadow = false;
    const yel = std('#ffc81a', { roughness: 0.5, emissive: '#ffc81a', emissiveIntensity: 0.05 }); for (const lz of [34.2, 34.35, 36.15, 36.3]) noInk(box(120, 0.012, 0.1, yel, 0, 0.006, lz, g, 0)).castShadow = false;
    noInk(box(80, 0.012, 0.14, paint, 0, 0.006, 25.9, g, 0)).castShadow = false; }
  // painted bays: lines every 2.8 m, z -1.8 .. 3.4, wheel stops, an arrow in the aisle
  { const L = []; for (let i = -9; i <= 9; i++) L.push(boxG(0.12, 0.01, 5.2, 1.4 + 2.8 * i - 2.8, 0.006, 0.8)); L.push(boxG(51, 0.01, 0.12, -1.4, 0.006, 3.4)); merged(L, paint, g).castShadow = false;
    for (let i = -8; i <= 8; i++) if (i !== 0 || true) wheelStop(g, 2.8 * i, -1.15);
    const L2 = []; for (let i = -9; i <= 9; i++) L2.push(boxG(0.12, 0.01, 5.2, 1.4 + 2.8 * i - 2.8, 0.006, 9.6)); L2.push(boxG(51, 0.01, 0.12, -1.4, 0.006, 7.0)); L2.push(boxG(51, 0.01, 0.12, -1.4, 0.006, 12.2)); merged(L2, paint, g).castShadow = false;
    for (const ax of [-9, 9]) { const ar = new THREE.Shape(); ar.moveTo(-0.25, 0); ar.lineTo(0.25, 0); ar.lineTo(0.25, 1.4); ar.lineTo(0.6, 1.4); ar.lineTo(0, 2.3); ar.lineTo(-0.6, 1.4); ar.lineTo(-0.25, 1.4); ar.closePath(); const m = noInk(add(new THREE.Mesh(new THREE.ShapeGeometry(ar), paint), ax, 0.008, -3.2, g)); m.rotation.x = -P / 2; m.rotation.z = ax > 0 ? -P / 2 : P / 2; m.castShadow = false; }
    // puddles reflect the neon
    for (const [px, pz, sx, sz] of [[-3.2, 4.6, 2.2, 1.1], [4.4, -3.6, 1.8, 0.9], [-7.5, -4.4, 2.6, 1.0], [2.0, 13.5, 3.0, 1.4], [-12, 15, 2.4, 1.2]]) { const pm = noCheck(add(new THREE.Mesh(new THREE.CircleGeometry(1, 28), std('#3a3e64', { roughness: 0.05, metalness: 0.8, transparent: true, opacity: 0.45, depthWrite: false })), px, 0.009, pz, g)); pm.rotation.x = -P / 2; pm.scale.set(sx, sz, 1); } }
  // planter islands with palms at the bay row ends and the verge
  { const isl = (x, z, w, d) => { box(w, 0.18, d, M.concrete, x, 0.09, z, g, 0.05).castShadow = false; noInk(box(w - 0.25, 0.2, d - 0.25, std('#4a3a2a', { roughness: 1 }), x, 0.1, z, g, 0.04)); for (let i = 0; i < 6; i++) { const b = sph(0.32, std(['#2a8a3a', '#3a9a4a', '#2a7a3a'][i % 3], { roughness: 0.9, flatShading: true }), x + (i - 2.5) / 6 * (w - 0.6), 0.28, z + ((i * 37) % 10 - 5) / 10 * (d - 0.6) * 0.5, g, 8, 6); b.scale.y = 0.7; b.castShadow = false; } };
    isl(-16.8, 0.8, 2.4, 5.0); isl(16.8, 0.8, 2.4, 5.0); isl(-16.8, 9.6, 2.4, 5.0); isl(16.8, 9.6, 2.4, 5.0);
    palm(g, -16.8, 0.0, 7.6, 3); palm(g, 16.8, 1.4, 8.2, 4); palm(g, -16.8, 10.2, 7.0, 5); palm(g, 16.8, 9.0, 7.8, 6);
    for (const [px, h, sd] of [[-26, 8.4, 11], [-13, 7.4, 12], [-4.5, 8.0, 13], [6.5, 7.2, 14], [19, 8.6, 15], [30, 7.8, 16]]) palm(g, px, 23.0, h, sd);
    for (const [px, h, sd] of [[-30, 8, 21], [-16, 9, 22], [-2, 8.2, 23], [12, 8.8, 24], [26, 7.6, 25], [40, 8.4, 26]]) palm(g, px, 35.25, h, sd);
    // palms behind the shop row (tops over the roofline)
    for (const [px, pz, h, sd] of [[-19, -20, 11, 31], [-8, -19, 12.5, 32], [9, -21, 11.5, 33], [21, -19, 12, 34], [2, -24, 13, 35]]) palm(g, px, pz, h, sd); }
  lightPole(g, -9.8, 5.2, set); lightPole(g, 9.8, 5.2, set);
  cart(g, 5.2, 5.6, 0.7); cart(g, -14.5, -4.3, -0.4);

  // ================= SHOP ROW: walls, canopy, columns, sign band, parapet =================
  const FZ = -8.0, FL = 0.15, CAN = 3.3;
  { const SH = grp(g); const stA = stuccoTex('#f2e6d8', 7), stB = stuccoTex('#ffd0c0', 8), stC = stuccoTex('#c8f0e4', 9);
    const wall = texM(stA, { roughness: 0.85 }), accent = texM(stB, { roughness: 0.85 }), mint = texM(stC, { roughness: 0.85 });
    // piers between shops and at the ends (full height), the upper wall over the canopy, the back block
    for (const xx of [-24, -15, -5, 5, 14, 23]) box(0.8, 6.0, 0.6, wall, xx, 3.0, FZ - 0.1, SH, 0.03);
    box(48, 2.2, 0.5, wall, -0.5, 4.9, FZ - 0.1, SH, 0.02).castShadow = false; box(48, 0.3, 14.5, std('#d8ccc0', { roughness: 0.9 }), -0.5, 5.9, FZ - 7.3, SH, 0.02).castShadow = false; box(48, 6.0, 7.5, std('#d8ccc0', { roughness: 0.9 }), -0.5, 3.0, -19.0, SH, 0.02).castShadow = false;
    // parapet: stepped, a terracotta tile mansard accent over the hero store, cornice line
    box(48.6, 0.28, 0.8, std('#fff8f0', { roughness: 0.7 }), -0.5, 6.05, FZ - 0.05, SH, 0.04);
    { const R = grp(SH, 0, 6.0, FZ + 0.2); box(11.6, 1.3, 0.5, accent, 0, 0.75, -0.2, R, 0.03); const tile = std('#d0542a', { roughness: 0.6, flatShading: true }); const tg = []; for (let i = 0; i < 46; i++) { const c = new THREE.CylinderGeometry(0.13, 0.13, 1.0, 8, 1, false, 0, P); c.rotateX(P / 2 + 0.5); c.rotateY(0); c.translate(-5.6 + i * 0.245, 1.6, 0.25); tg.push(c); } merged(tg, tile, R).castShadow = false; box(11.8, 0.12, 0.3, std('#fff8f0'), 0, 2.05, 0.0, R, 0.03); }
    for (const [xx, w, m] of [[-19.5, 8.2, mint], [9.5, 8.2, mint]]) box(w, 0.8, 0.4, m, xx, 6.55, FZ - 0.1, SH, 0.03);
    // canopy slab, fascia (sign band) and soffit downlights
    box(48, 0.22, 2.6, std('#fbf4ec', { roughness: 0.8 }), -0.5, CAN + 0.11, FZ + 1.3, SH, 0.02).castShadow = false;
    box(48, 1.3, 0.22, wall, -0.5, CAN + 0.6, FZ + 2.5, SH, 0.03).castShadow = false; box(48.2, 0.12, 0.3, std('#2a9a8a', { roughness: 0.5 }), -0.5, CAN + 1.3, FZ + 2.5, SH, 0.02);
    box(48.2, 0.08, 0.26, std('#ff6a5a', { roughness: 0.5 }), -0.5, CAN + 0.02, FZ + 2.52, SH, 0.02);
    for (const xx of [-24, -15, -5, 5, 14, 23]) { box(0.42, CAN - FL, 0.42, wall, xx, (CAN + FL) / 2, FZ + 2.15, SH, 0.04); box(0.56, 0.2, 0.56, std('#fbf4ec'), xx, FL + 0.1, FZ + 2.15, SH, 0.03); }
    for (let xx = -22.5; xx <= 22; xx += 3.0) { noShadow(noInk(cyl(0.12, 0.12, 0.02, glowMat('#fff4dc', 2.4), xx, CAN - 0.005, FZ + 1.3, SH, 16))); halo(SH, xx, CAN - 0.15, FZ + 1.3, '#ffe8c0', 1.0, 0.35); }
    pointLight(set, '#ffe8c8', 4, 10, -1.5, CAN - 0.4, FZ + 1.4, SH, 'lamp'); pointLight(set, '#ffe8c8', 3, 10, 9, CAN - 0.4, FZ + 1.4, SH, 'lamp'); pointLight(set, '#ffe8c8', 3, 10, -11, CAN - 0.4, FZ + 1.4, SH, 'lamp');
    // sign band letters (lit), one per shop; the hero sign is big and neon pink
    const sign = (x0, x1, draw, k = 1.2) => { const w = x1 - x0 - 1.0, h = 1.05; const t = canvasTex(Math.round(w * 160), Math.round(h * 160), draw); const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.05, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: k, roughness: 0.4 }); m.userData.glowK = k; GLOWS.push(m);
      const pm = noCheck(plane(w, h, m, (x0 + x1) / 2, CAN + 0.62, FZ + 2.625, SH)); return pm; };
    sign(-5, 5, (c, W, H) => { c.clearRect(0, 0, W, H); ntext(c, 'FASHION OUTLET', W / 2, H * 0.44, W * 0.96, H * 0.66, '#ff2a9a', '#ffe8f6'); ntext(c, 'DISCOUNT  CLOTHING  &  SHOES', W / 2, H * 0.86, W * 0.6, H * 0.17, '#3ae8ff', '#e8ffff'); }, 1.5);
    sign(-15, -5, (c, W, H) => { c.clearRect(0, 0, W, H); otext(c, 'PIZZA  +  SUBS', W / 2, H * 0.52, W * 0.9, H * 0.6, '#ffd23a', '#c81a1a', H * 0.08); }, 0.9);
    sign(-24, -15, (c, W, H) => { c.clearRect(0, 0, W, H); ntext(c, 'NAILS & SPA', W / 2, H * 0.52, W * 0.9, H * 0.62, '#ff6ad8'); }, 1.2);
    sign(5, 14, (c, W, H) => { c.clearRect(0, 0, W, H); otext(c, 'COIN LAUNDRY', W / 2, H * 0.52, W * 0.92, H * 0.6, '#3ac8ff', '#0a3a6a', H * 0.08); }, 0.9);
    sign(14, 23, (c, W, H) => { c.clearRect(0, 0, W, H); otext(c, 'CELL PHONES', W / 2, H * 0.42, W * 0.9, H * 0.5, '#7ef06a', '#0a4a1a', H * 0.07); ctext(c, 'PREPAID  -  PAGERS  -  CARDS', W / 2, H * 0.84, W * 0.7, H * 0.17, '#ffffff'); }, 0.9);
    halo(SH, 0, CAN + 0.6, FZ + 3.0, '#ff4ab4', 9, 0.32); pointLight(set, '#ff4ab4', 3.5, 9, 0, CAN + 0.6, FZ + 3.6, SH, 'lamp'); }
  // neighbours
  neighbour(g, set, -24, -15, 'NAILS', { wall: '#ffd8ec', floor: '#f4e8f0', light: '#ffd0ec', door: [-17.6, -16.2], paint: (x, W, H) => { x.fillStyle = '#ffd8ec'; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { x.fillStyle = '#ffffff'; x.fillRect(60 + i * 160, 80, 120, 150); x.fillStyle = ['#ff3a8a', '#c83ad8', '#ff8a3a', '#3ac8d8', '#ff5a5a', '#8a3ad8'][i]; for (let j = 0; j < 8; j++) x.fillRect(70 + i * 160 + (j % 4) * 27, 95 + Math.floor(j / 4) * 60, 18, 44); } x.fillStyle = '#ff3a8a'; x.fillRect(0, H - 40, W, 40); },
    props: (G, cx, fz, fl) => { for (let i = 0; i < 3; i++) { const t = grp(G, cx - 2.4 + i * 2.4, fl, fz - 2.4); box(1.2, 0.08, 0.6, std('#ffffff', { roughness: 0.3 }), 0, 0.76, 0, t, 0.02); box(0.08, 0.74, 0.5, std('#c8c8d0'), 0, 0.37, 0, t, 0.01); noInk(box(0.3, 0.04, 0.2, glowMat('#fff4f8', 1), 0.3, 0.82, 0, t, 0.01)); cyl(0.28, 0.24, 0.5, std('#ff6ab4', { roughness: 0.5 }), 0, 0.25, 0.75, t, 14); } } });
  neighbour(g, set, -15, -5, 'PIZZA', { wall: '#ffe0b0', floor: '#c8a070', light: '#ffc880', door: [-7.6, -6.2], paint: (x, W, H) => { x.fillStyle = '#c8402a'; x.fillRect(0, 0, W, H); for (let j = 0; j < 6; j++) for (let i = 0; i < 24; i++) if ((i + j) % 2) { x.fillStyle = '#ffffff'; x.fillRect(i * 44, H - 120 + j * 20, 44, 20); }
      x.fillStyle = '#1a1a1a'; x.fillRect(80, 30, 860, 120); ctext(x, 'SLICE $1.99   CALZONE   SUBS', 510, 90, 820, 52, '#ffd23a'); x.fillStyle = '#d8d0c8'; x.fillRect(300, 170, 420, 60); x.fillStyle = '#ff8a2a'; x.fillRect(320, 180, 380, 40); },
    props: (G, cx, fz, fl) => { box(5, 1.05, 0.7, std('#c8402a', { roughness: 0.5 }), cx + 0.5, fl + 0.52, fz - 4.0, G, 0.03); noInk(box(4.6, 0.4, 0.5, glassMat(0.25), cx + 0.5, fl + 1.25, fz - 4.0, G, 0.01)); for (let i = 0; i < 4; i++) { const t = grp(G, cx - 3 + i * 1.8, fl, fz - 1.7); cyl(0.4, 0.4, 0.04, std('#ffffff', { roughness: 0.4 }), 0, 0.75, 0, t, 18); cyl(0.04, 0.04, 0.74, M.chrome, 0, 0.37, 0, t, 8); for (const s of [-1, 1]) cyl(0.16, 0.16, 0.08, std('#c8202a'), s * 0.55, 0.45, 0, t, 14); } } });
  neighbour(g, set, 5, 14, 'LAUNDRY', { wall: '#d8f4ff', floor: '#e8eef4', light: '#d8f0ff', door: [11.2, 12.6], paint: (x, W, H) => { x.fillStyle = '#d8f4ff'; x.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) { x.fillStyle = '#f4f8fc'; x.fillRect(40 + i * 140, 120, 120, 180); x.fillStyle = '#5a8ab8'; x.beginPath(); x.arc(100 + i * 140, 210, 42, 0, 7); x.fill(); x.fillStyle = '#a8e0ff'; x.beginPath(); x.arc(100 + i * 140, 210, 32, 0, 7); x.fill(); } x.fillStyle = '#3ac8ff'; x.fillRect(0, 30, W, 50); ctext(x, 'OPEN 24 HOURS  -  WASH  DRY  FOLD', W / 2, 56, W * 0.8, 36, '#ffffff'); },
    props: (G, cx, fz, fl) => { for (let i = 0; i < 4; i++) { const t = grp(G, cx - 3 + i * 1.3, fl, fz - 1.0); box(0.9, 1.0, 0.8, std('#f4f6fa', { roughness: 0.3 }), 0, 0.5, 0, t, 0.05); const d = cyl(0.27, 0.27, 0.05, M.chrome, 0, 0.55, 0.41, t, 22); d.rotation.x = P / 2; const gl = noInk(cyl(0.21, 0.21, 0.06, std('#5ab8e8', { roughness: 0.1, emissive: '#2a6ab8', emissiveIntensity: 0.4 }), 0, 0.55, 0.42, t, 22)); gl.rotation.x = P / 2; } } });
  neighbour(g, set, 14, 23, 'CELL', { wall: '#e0ffe0', floor: '#f0f0f0', light: '#e8fff0', door: [15.0, 16.4], paint: (x, W, H) => { x.fillStyle = '#1a8a3a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { x.fillStyle = '#ffffff'; rr(x, 40 + i * 80, 120, 56, 110, 10); x.fill(); x.fillStyle = ['#3a3a44', '#c8202a', '#2a6ad8', '#c8c8d0'][i % 4]; rr(x, 46 + i * 80, 128, 44, 94, 8); x.fill(); x.fillStyle = '#a8e8ff'; x.fillRect(52 + i * 80, 138, 32, 36); } ctext(x, 'NO CONTRACT  -  PHONE CARDS', W / 2, 60, W * 0.8, 44, '#ffffff'); },
    props: (G, cx, fz, fl) => { box(4.4, 1.0, 0.6, glassMat(0.3), cx + 0.5, fl + 0.5, fz - 2.2, G, 0.01); box(4.4, 0.1, 0.62, M.chrome, cx + 0.5, fl + 1.02, fz - 2.2, G, 0.01); noInk(box(4.2, 0.04, 0.5, glowMat('#e8fff4', 1), cx + 0.5, fl + 0.62, fz - 2.2, G, 0.01)); } });

  // ================= HERO STORE: FASHION OUTLET =================
  const HS = grp(g); U.store = HS;
  { const X0 = -4.85, X1 = 4.85, ZB = -15.0, CEIL = CAN;
    box(X1 - X0, 0.05, -ZB + FZ, texM(T.tile, { roughness: 0.3 }), 0, FL, (FZ + ZB) / 2, HS, 0).castShadow = false; HS.children[HS.children.length - 1].material.map.repeat.set(4, 3);
    box(X1 - X0, 0.08, -ZB + FZ, std('#fbf8f2', { roughness: 0.8 }), 0, CEIL, (FZ + ZB) / 2, HS, 0).castShadow = false;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) noShadow(noInk(box(1.2, 0.03, 0.6, glowMat('#ffffff', 1.8), -3 + i * 3, CEIL - 0.04, -9.8 - j * 2.8, HS, 0.01)));
    // back wall: coral with cubbies of folded clothes and a NEW ARRIVALS light box
    box(X1 - X0, CEIL - FL, 0.1, std('#ff7a6a', { roughness: 0.8 }), 0, (CEIL + FL) / 2, ZB, HS, 0).castShadow = false;
    { const lb = noInk(plane(4.2, 0.8, std('#ffffff', { map: canvasTex(840, 160, (c, W, H) => { const gg = c.createLinearGradient(0, 0, W, 0); gg.addColorStop(0, '#ff3a8a'); gg.addColorStop(1, '#ffb23a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); ctext(c, 'NEW ARRIVALS', W / 2, H / 2, W * 0.9, 100, '#ffffff'); }), emissive: '#ffffff', roughness: 0.4 }), 0, 2.75, ZB + 0.06, HS)); lb.material.emissiveMap = lb.material.map; lb.material.emissiveIntensity = 0.6; lb.material.userData.glowK = 0.6; GLOWS.push(lb.material); }
    { const cols = ['#e8302a', '#2a6ad8', '#ffd23a', '#2aa84a', '#ff7ab8', '#ffffff', '#1a1a2a', '#8a4ad8', '#ff8a2a', '#3ac8d8']; const r = rng(51);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const cx = -4.0 + i * 1.0, cy = FL + 0.35 + j * 0.5; box(0.92, 0.04, 0.4, std('#f8f4ec'), cx, cy - 0.2, ZB + 0.25, HS, 0.01).castShadow = false; for (let q = 0; q < 3; q++) box(0.7, 0.07, 0.3, std(cols[Math.floor(r() * cols.length)], { roughness: 0.9 }), cx + (r() - 0.5) * 0.05, cy - 0.15 + q * 0.075, ZB + 0.24, HS, 0.025).castShadow = false; }
      for (let i = 0; i <= 9; i++) box(0.04, 2.0, 0.4, std('#f8f4ec'), -4.5 + i * 1.0, FL + 1.0 + 0.0, ZB + 0.25, HS, 0.01).castShadow = false; }
    // side walls: mint slatwall with faced-out garments on bars
    for (const s of [-1, 1]) { const xw = s * 4.85; box(0.1, CEIL - FL, -ZB + FZ, std(s < 0 ? '#9af0d8' : '#ffe08a', { roughness: 0.8 }), xw, (CEIL + FL) / 2, (FZ + ZB) / 2, HS, 0).castShadow = false;
      for (let q = 0; q < 2; q++) { rod([xw - s * 0.05, 1.9, -10.6 - q * 2.3], [xw - s * 0.75, 1.9, -10.6 - q * 2.3], 0.015, M.chrome, HS, 6);
        for (let i = 0; i < 5; i++) garment(HS, xw - s * (0.36 + i * 0.075), 1.88, -10.6 - q * 2.3, -s * P / 2, ['#e8302a', '#2a6ad8', '#ffd23a', '#ff7ab8', '#2aa84a', '#8a4ad8'][(i + q * 2 + (s > 0 ? 3 : 0)) % 6], i % 3, i + q * 7); } }
    // racks: two round racks and a T rack with garments
    const rack = (x, z, n, round, seed) => { const R = grp(HS, x, FL, z), r = rng(seed); cyl(0.3, 0.32, 0.04, M.chrome, 0, 0.02, 0, R, 18); rod([0, 0, 0], [0, 1.5, 0], 0.02, M.chrome, R, 8);
      if (round) { const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.012, 6, 36), M.chrome), 0, 1.5, 0, R); ring.rotation.x = P / 2; for (let i = 0; i < n; i++) { const a = i / n * P * 2; garment(R, Math.cos(a) * 0.55, 1.5, Math.sin(a) * 0.55, -a + P / 2, ['#e8302a', '#2a6ad8', '#ffd23a', '#ff7ab8', '#2aa84a', '#ffffff', '#ff8a2a'][Math.floor(r() * 7)], Math.floor(r() * 3), seed * 10 + i).rotation.y = -a; } }
      else { rod([-0.8, 1.5, 0], [0.8, 1.5, 0], 0.015, M.chrome, R, 6); for (let i = 0; i < n; i++) garment(R, -0.7 + i * 1.4 / (n - 1), 1.5, 0, 0, ['#e8302a', '#2a6ad8', '#ffd23a', '#ff7ab8', '#2aa84a', '#ffffff'][Math.floor(r() * 6)], Math.floor(r() * 3), seed * 10 + i).rotation.y = P / 2; } return R; };
    rack(0.6, -11.3, 12, true, 1); rack(2.9, -12.4, 10, true, 2); rack(-0.4, -13.4, 7, false, 3); rack(1.8, -10.0, 6, false, 4);
    // window display: plinth, three mannequins, SALE decals
    box(2.8, 0.25, 0.9, std('#ffffff', { roughness: 0.4 }), 1.4, FL + 0.125, -8.75, HS, 0.03);
    mannequin(HS, 0.45, -8.75, 0.15, '#ff2a6a', 1, FL + 0.25); mannequin(HS, 1.45, -8.8, -0.05, '#2a6ad8', 0, FL + 0.25); mannequin(HS, 2.45, -8.75, -0.2, '#ffc81a', 1, FL + 0.25);
    { const dt = canvasTex(1024, 256, (c, W, H) => { c.clearRect(0, 0, W, H); otext(c, 'BIG SALE  50% OFF', W / 2, H / 2, W * 0.95, 150, '#ff2a4a', '#ffffff', 16); });
      noCheck(plane(3.6, 0.9, new THREE.MeshStandardMaterial({ map: dt, transparent: true, alphaTest: 0.1, roughness: 0.4, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: dt, emissiveIntensity: 0.25 }), -0.6, 2.9, FZ + 0.012, HS)); }
    // the door: double glass doors x 2.95 .. 4.55, OPEN neon above the transom
    { const ot = canvasTex(320, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = '#ff2a2a'; c.shadowColor = '#ff2a2a'; c.shadowBlur = 16; c.lineWidth = 8; rr(c, 10, 10, W - 20, H - 20, 30); c.stroke(); c.shadowBlur = 0; ntext(c, 'OPEN', W / 2, H / 2 + 2, W * 0.7, 80, '#3ae8ff'); });
      const om = new THREE.MeshBasicMaterial({ map: ot, transparent: true, alphaTest: 0.05, toneMapped: false, side: THREE.DoubleSide }); noCheck(plane(0.9, 0.36, om, 1.4, 2.25, FZ - 0.08, HS)); halo(HS, 1.4, 2.25, FZ + 0.1, '#ff6a9a', 1.6, 0.3); }
    // checkout counter along z at x -2.6 (cashier at -x, shopper at +x)
    { const C = grp(HS, -2.6, FL, -10.7); box(0.62, 1.0, 2.2, std('#ffffff', { roughness: 0.5 }), 0, 0.5, 0, C, 0.03); box(0.68, 0.05, 2.26, std('#2a2a34', { roughness: 0.3 }), 0, 1.025, 0, C, 0.015);
      noInk(box(0.01, 0.24, 2.0, std('#ff2a7a', { roughness: 0.5, emissive: '#ff2a7a', emissiveIntensity: 0.3 }), 0.315, 0.75, 0, C, 0));
      noInk(plane(1.6, 0.4, std('#ffffff', { map: canvasTex(640, 160, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); ctext(c, 'PAY HERE', W / 2, H / 2, W * 0.8, 96, '#ff2a7a'); }), roughness: 0.5 }), 0.316, 0.35, 0, C)).rotation.y = P / 2;
      // register monitor facing the cashier (-x), a bag stack, a gum rack, the card terminal near the shopper (+x) edge
      { const RG = grp(C, -0.05, 1.05, 0.55, -P / 2); box(0.3, 0.06, 0.24, std('#3a3a44'), 0, 0.03, 0, RG, 0.01); rod([0, 0.06, 0], [0, 0.2, 0], 0.02, std('#3a3a44'), RG, 6); box(0.34, 0.26, 0.05, std('#3a3a44'), 0, 0.33, 0, RG, 0.01);
        noInk(plane(0.3, 0.22, new THREE.MeshBasicMaterial({ map: canvasTex(300, 220, (c, W, H) => { c.fillStyle = '#1a3a8a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { c.fillStyle = '#ffffff'; c.fillRect(16, 20 + i * 26, 180, 10); c.fillRect(236, 20 + i * 26, 50, 10); } c.fillStyle = '#ffd23a'; c.fillRect(16, 180, 270, 26); }), toneMapped: false }), 0, 0.33, 0.026, RG)); }
      for (let i = 0; i < 6; i++) noInk(box(0.32, 0.01, 0.45, std(i % 2 ? '#ff2a7a' : '#ffffff', { roughness: 0.8 }), -0.08, 1.06 + i * 0.012, -0.55, C, 0.003));
      { const GR = grp(C, 0.42, 0, -0.95, P / 2); box(0.5, 1.2, 0.1, std('#c8ccd4', { metalness: 0.5, roughness: 0.4 }), 0, 0.6, 0, GR, 0.01); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) box(0.1, 0.16, 0.05, std(['#ff3a3a', '#3ac83a', '#3a8aff', '#ffd23a'][(i + j) % 4], { roughness: 0.5 }), -0.17 + i * 0.113, 0.35 + j * 0.24, 0.07, GR, 0.01); }
      const TM = grp(C, 0.23, 1.05, 0.5, P / 2); U.terminalGroup = TM; const tg = std('#3a3e48', { roughness: 0.4 });
      cyl(0.06, 0.07, 0.03, tg, 0, 0.015, 0, TM, 14); rod([0, 0.03, 0], [0, 0.12, -0.01], 0.015, tg, TM, 6);
      const TB = grp(TM, 0, 0.13, 0); TB.rotation.x = -0.55; box(0.12, 0.2, 0.05, tg, 0, 0.06, 0, TB, 0.012); box(0.13, 0.03, 0.06, std('#2a2e38'), 0, 0.165, 0, TB, 0.01);
      const kp = noInk(plane(0.1, 0.09, std('#ffffff', { map: canvasTex(100, 90, (c, W, H) => { c.fillStyle = '#3a3e48'; c.fillRect(0, 0, W, H); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { c.fillStyle = j === 3 ? ['#e8302a', '#ffd23a', '#2aa84a'][i] : '#e8e8ec'; rr(c, 10 + i * 28, 6 + j * 21, 22, 16, 4); c.fill(); } }), roughness: 0.5 }), 0, 0.02, 0.026, TB));
      const ts = liveScreen(0.09, 0.045, 256, 128, drawTerminal); ts.mesh.position.set(0, 0.105, 0.0265); TB.add(ts.mesh); U.terminal = ts;
      // the shopper's card in the side slot; swipe(k)
      const CD = grp(TB, 0.075, 0.12, 0.0); U.card = CD; noInk(box(0.003, 0.054, 0.086, std('#ffd23a', { roughness: 0.3, metalness: 0.4 }), 0, 0, 0.03, CD, 0.002)); noInk(plane(0.05, 0.03, std('#1a5ad8'), 0.002, 0.008, 0.03, CD, P / 2));
      U.swipe = (k) => { CD.position.y = 0.16 - k * 0.12; CD.visible = k < 0.999; };
      U.swipe(0.3); }
    // glass accessories cabinet inside the window (left), the WIFI ROUTER on top
    { const CB = grp(HS, -3.7, FL, -8.75); box(1.0, 0.06, 0.5, std('#ffffff'), 0, 0.03, 0, CB, 0.01); box(1.0, 0.06, 0.5, std('#ffffff'), 0, 2.0, 0, CB, 0.01);
      for (const s of [-1, 1]) for (const t of [-1, 1]) box(0.04, 2.0, 0.04, M.chrome, s * 0.48, 1.0, t * 0.23, CB, 0.01);
      noCheck(box(0.94, 1.94, 0.44, glassMat(0.12), 0, 1.0, 0, CB, 0)); for (let j = 0; j < 3; j++) { box(0.92, 0.02, 0.42, glassMat(0.3), 0, 0.5 + j * 0.5, 0, CB, 0).castShadow = false;
        for (let i = 0; i < 4; i++) { const sg = grp(CB, -0.33 + i * 0.22, 0.52 + j * 0.5, 0.05); const fc = std(['#e8302a', '#1a1a2a', '#ffd23a', '#2a6ad8'][(i + j) % 4], { roughness: 0.3 }); box(0.15, 0.04, 0.012, fc, 0, 0.04, 0, sg, 0.005); for (const s of [-1, 1]) noInk(cyl(0.032, 0.032, 0.012, std('#3a2a4a', { roughness: 0.1, metalness: 0.5 }), s * 0.04, 0.04, 0.006, sg, 12)).rotation.x = P / 2; } }
      noInk(box(0.6, 0.012, 0.3, std('#ffffff', { roughness: 0.6, emissive: '#fff4e8', emissiveIntensity: 0.2 }), 0, 2.035, 0, CB, 0));
      const RT = grp(CB, 0.0, 2.04, 0.04); U.router = RT; const rw = std('#f4f4f8', { roughness: 0.35 }), rd = std('#2a2c34', { roughness: 0.4 });
      box(0.27, 0.05, 0.17, rw, 0, 0.025, 0, RT, 0.012); box(0.27, 0.012, 0.17, rd, 0, 0.004, 0, RT, 0.004); box(0.24, 0.022, 0.006, std('#1a1c24', { roughness: 0.2 }), 0, 0.027, 0.086, RT, 0.003);
      for (const s of [-1, 1]) { const an = grp(RT, s * 0.11, 0.05, -0.07); an.rotation.z = -s * 0.18; cyl(0.012, 0.012, 0.02, rd, 0, 0.01, 0, an, 8); cyl(0.008, 0.006, 0.2, rd, 0, 0.12, 0, an, 8); sph(0.008, rd, 0, 0.22, 0, an, 8, 6); }
      const leds = []; const ledC = ['#7ef06a', '#7ef06a', '#ffb21a', '#7ef06a', '#3ac8ff'];
      for (let i = 0; i < 5; i++) { const lm = liveGlow(ledC[i], 1.2, { roughness: 0.2 }); const l = noInk(sph(0.0065, lm, -0.075 + i * 0.03, 0.027, 0.09, RT, 8, 6)); l.castShadow = false; leds.push({ m: lm, ph: i * 1.7, rate: [0, 6.3, 0, 9.1, 3.2][i] }); }
      noInk(plane(0.1, 0.014, std('#ffffff', { map: canvasTex(200, 28, (c, W, H) => { c.fillStyle = '#f4f4f8'; c.fillRect(0, 0, W, H); ctext(c, 'WIRELESS', W / 2, H / 2, W * 0.9, 20, '#5a5a6a', 700); }), roughness: 0.4 }), 0, 0.044, 0.0865, RT));
      RT.userData.leds = leds; const cbl = tube([V3(0.05, 0.02, -0.09), V3(0.1, -0.05, -0.15), V3(0.12, -1.0, -0.2), V3(0.14, -2.0, -0.22)], 0.005, rd, RT, 5); cbl.castShadow = false;
      halo(RT, 0, 0.03, 0.1, '#7ef0a0', 0.18, 0.4); }
    // interior lights, the light spilling out of the window onto the car park, the storefront
    pointLight(set, '#ffe8f0', 9, 16, 0.5, 2.6, -6.2, HS, 'fixed');
    pointLight(set, '#fff8f0', 7, 11, -1.5, 2.8, -10.0, HS, 'fixed'); pointLight(set, '#fff8f0', 6, 11, 2.0, 2.8, -12.5, HS, 'fixed');
    storefront(HS, -4.6, 4.6, [2.95, 4.55]);
    // door mat, a sandwich-board sign on the sidewalk
    noInk(box(1.5, 0.02, 0.9, std('#3a3a44', { roughness: 1 }), 3.75, FL + 0.01, -7.4, HS, 0.01)).castShadow = false;
    { const SB = grp(HS, 1.2, FL, -6.5, -0.25); for (const s of [-1, 1]) { const b = grp(SB, 0, 0, s * 0.18); b.rotation.x = -s * 0.2; box(0.62, 0.95, 0.03, std('#1a1a2a'), 0, 0.5, 0, b, 0.01); }
      noInk(plane(0.54, 0.82, std('#ffffff', { map: canvasTex(270, 410, (c, W, H) => { c.fillStyle = '#1a1a2a'; c.fillRect(0, 0, W, H); ctext(c, 'TODAY', W / 2, 60, W * 0.8, 46, '#ffd23a'); ctext(c, 'JEANS', W / 2, 150, W * 0.8, 52, '#ffffff'); ctext(c, '$9.99', W / 2, 230, W * 0.8, 70, '#ff4ab4'); ctext(c, 'TOPS $5', W / 2, 330, W * 0.8, 46, '#3ae8ff'); }), roughness: 0.6 }), 0, 0.5, 0.215, SB)).rotation.x = -0.2; } }

  // ================= HERO CAR + parked cars =================
  const CX = 0, CZ = 1.0; const CAR = sedan(g, CX, CZ, P, { color: '#c4202e', interior: true, plate: 'QRV 205' }); U.heroCar = CAR; for (const k of ['laptop', 'laptopSize', 'laptopLid', 'laptopGroup', 'laptopLight', 'cantenna']) U[k] = CAR.userData[k];
  const DOOR = CAR.userData.doors[1]; U.carDoor = (k) => { DOOR.rotation.y = -Math.max(0, Math.min(1, k)) * 1.08; };
  U.cars = [sedan(g, -5.6, 0.85, P, { color: '#f0f0ec', suv: true, plate: 'MIA 772' }), sedan(g, 5.6, 0.9, P, { color: '#1a8a8a', plate: 'BCH 119' }), sedan(g, 8.4, 0.75, P, { color: '#b8bcc4', plate: 'KEY 404' }), sedan(g, -11.2, 0.9, P, { color: '#e8b81a', plate: 'SUN 318' }), sedan(g, 11.2, 10.4, 0, { color: '#2a3a7a', suv: true, plate: 'DXE 551' }), sedan(g, -8.4, 9.9, 0, { color: '#c8c4bc', plate: 'GLD 090' })];

  // ================= ROUTE 1: streaks, traffic light, signs =================
  { const R = grp(g); U.streaks = [];
    const stT = canvasTex(8, 256, (c, W, H) => { const gg = c.createLinearGradient(0, H, 0, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.7, 'rgba(255,255,255,.7)'); gg.addColorStop(0.97, 'rgba(255,255,255,1)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H); });
    const mk = (col, k) => new THREE.MeshBasicMaterial({ map: stT, color: new THREE.Color(col).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    const W1 = mk('#fff4dc', 2.6), R1 = mk('#ff2a2a', 2.2), A1 = mk('#ffb24a', 1.6); const r = rng(81);
    // lanes: +x travel z 26.9, 30.0, 33.1 (we see headlights from the car park side, tails from the far side); -x travel z 37.4, 40.5, 43.6
    for (const [lz, dir] of [[27.0, 1], [30.1, 1], [33.2, 1], [37.4, -1], [40.5, -1], [43.6, -1]]) for (let i = 0; i < 5; i++) { const L = 9 + r() * 10, v = dir * (13 + r() * 4), x0 = r() * 160 - 80;
      for (const [dy, mat, rad] of [[0.62, dir > 0 ? W1 : R1, 0.06], [0.82, dir > 0 ? A1 : R1, 0.04]]) for (const ds of [-0.55, 0.55]) { if (mat === A1 && ds > 0) continue; const geo = new THREE.CylinderGeometry(rad, rad, L, 6, 1, true); geo.rotateZ(dir > 0 ? -P / 2 : P / 2); const m = new THREE.Mesh(geo, mat); m.position.set(x0, dy, lz + ds); m.userData.noDepth = m.userData.noCheck = m.userData.noInk = true; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; R.add(m); U.streaks.push({ mesh: m, v, x0, L }); } }
    // mast-arm traffic light at the plaza entrance (x 16), US 1 shield and street sign
    { const TL = grp(R, 6.0, 0, 25.2); cyl(0.16, 0.2, 7.2, M.pole, 0, 3.6, 0, TL, 12); rod([0, 6.8, 0], [0, 6.6, 9.5], 0.1, M.pole, TL, 10);
      for (const zz of [4.0, 8.2]) { const H = grp(TL, 0, 6.0, zz); box(0.38, 1.1, 0.3, std('#ffd21a', { roughness: 0.5 }), 0, 0, 0, H, 0.04); for (let i = 0; i < 3; i++) { const lit = i === 2; noInk(cyl(0.12, 0.12, 0.04, lit ? glowMat('#3aff8a', 3) : std(['#6a1a1a', '#6a5a1a', '#1a4a2a'][i]), -0.2, 0.34 - i * 0.34, 0, H, 16)).rotation.z = P / 2; box(0.1, 0.06, 0.28, std('#1a1a1a'), -0.25, 0.46 - i * 0.34, 0, H, 0.01); }
        halo(H, -0.35, -0.34, 0, '#3aff8a', 1.6, 0.5); H.rotation.y = 0; }
      const st = noInk(plane(2.6, 0.5, std('#ffffff', { map: canvasTex(520, 100, (c, W, H) => { c.fillStyle = '#1a6a3a'; rr(c, 0, 0, W, H, 14); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 5; rr(c, 6, 6, W - 12, H - 12, 10); c.stroke(); ctext(c, 'S DIXIE HWY', W / 2, H / 2 + 2, W * 0.86, 62, '#ffffff'); }), roughness: 0.4 }), -0.06, 6.95, 6.0, TL)); st.rotation.y = -P / 2; const st2 = noInk(st.clone()); st2.position.x = 0.06; st2.rotation.y = P / 2; TL.add(st2);
      const sh = noInk(plane(0.9, 0.9, std('#ffffff', { map: canvasTex(180, 180, (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(20, 20); c.lineTo(160, 20); c.quadraticCurveTo(170, 110, 90, 165); c.quadraticCurveTo(10, 110, 20, 20); c.fill(); ctext(c, 'US', W / 2, 50, 80, 30, '#1a1a1a'); ctext(c, '1', W / 2, 108, 80, 76, '#1a1a1a'); }), roughness: 0.4 }), -0.18, 3.0, 0, TL)); sh.rotation.y = -P / 2; }
    // plaza pylon sign by the entrance (x 19.5, z 22.6), facing the road diagonally
    { const PY = grp(R, 19.0, 0, 21.4, -0.5); const st = texM(stuccoTex('#f2e6d8', 17), { roughness: 0.8 });
      box(0.6, 7.2, 0.6, st, -1.4, 3.6, 0, PY, 0.04); box(0.6, 7.2, 0.6, st, 1.4, 3.6, 0, PY, 0.04); box(3.8, 0.4, 0.8, std('#2a9a8a'), 0, 7.4, 0, PY, 0.04);
      const pt = canvasTex(520, 800, (c, W, H) => { c.fillStyle = '#fff6ec'; c.fillRect(0, 0, W, H); const gg = c.createLinearGradient(0, 0, W, 0); gg.addColorStop(0, '#ff3a8a'); gg.addColorStop(1, '#ff9a3a'); c.fillStyle = gg; c.fillRect(0, 0, W, 190); ctext(c, 'DIXIE', W / 2, 70, W * 0.8, 80, '#ffffff'); ctext(c, 'PALMS PLAZA', W / 2, 150, W * 0.86, 56, '#ffffff');
        const T2 = [['FASHION OUTLET', '#ff2a9a'], ['PIZZA + SUBS', '#e8302a'], ['COIN LAUNDRY', '#1a8ad8'], ['NAILS & SPA', '#c83ad8'], ['CELL PHONES', '#1a9a3a']]; T2.forEach(([t, cc], i) => { c.fillStyle = i % 2 ? '#ffffff' : '#f4ece0'; c.fillRect(20, 210 + i * 116, W - 40, 104); ctext(c, t, W / 2, 262 + i * 116, W * 0.86, 56, cc); }); });
      for (const s of [1, -1]) { const m = new THREE.MeshStandardMaterial({ map: pt, emissive: '#ffffff', emissiveMap: pt, emissiveIntensity: 0.55, roughness: 0.5 }); m.userData.glowK = 0.55; GLOWS.push(m); noInk(plane(2.2, 3.4, m, 0, 5.0, s * 0.31, PY, s > 0 ? 0 : P)); }
      box(2.3, 3.5, 0.6, std('#e8e0d4'), 0, 5.0, 0, PY, 0.03); pointLight(set, '#fff0e0', 3, 7, 0, 4.4, 1.6, PY, 'lamp'); }
    // across the road: the motel (two floors, open walkways, turquoise doors), its neon sign; a burger stand sign
    { const MO = grp(R, -6, 0, 54); const st = texM(stuccoTex('#fff0d8', 19), { roughness: 0.85 }); box(34, 6.2, 8, st, 0, 3.1, -1, MO, 0.03).castShadow = false; box(34.4, 0.3, 2.4, std('#ffffff'), 0, 3.15, -5.0, MO, 0.02); box(34.6, 0.4, 2.6, std('#2aa8a0'), 0, 6.3, -4.8, MO, 0.03);
      for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) { const xx = -15.5 + i * 2.4, yy = 0.15 + j * 3.15; box(0.9, 2.1, 0.08, std('#2ac8c0', { roughness: 0.4 }), xx, yy + 1.05, -5.04, MO, 0.02); noShadow(noInk(box(0.9, 0.8, 0.06, (i * 3 + j) % 4 === 0 ? glowMat('#ffd08a', 1.2) : std('#3a4a6a', { roughness: 0.2 }), xx + 1.0, yy + 1.5, -5.03, MO, 0.01))); noShadow(noInk(sph(0.08, glowMat('#fff0c8', 2), xx - 0.7, yy + 2.5, -4.98, MO, 8, 6))); }
      for (let i = 0; i <= 14; i++) box(0.12, 3.0, 0.12, std('#ffffff'), -16.5 + i * 2.4, 4.7, -3.8, MO, 0.01); box(34, 0.08, 0.06, std('#ffffff'), 0, 4.1, -3.8, MO, 0.01);
      const MS = grp(R, 6.5, 0, 49.5, -0.2); cyl(0.2, 0.24, 9, M.pole, 0, 4.5, 0, MS, 12); const ms = canvasTex(600, 520, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#1a2a6a'; rr(c, 20, 20, W - 40, 340, 40); c.fill(); c.strokeStyle = '#ff4ab4'; c.lineWidth = 10; c.shadowColor = '#ff4ab4'; c.shadowBlur = 20; rr(c, 34, 34, W - 68, 312, 32); c.stroke(); c.shadowBlur = 0;
        ntext(c, 'SUNRISE', W / 2, 120, W * 0.8, 110, '#ffd23a'); ntext(c, 'MOTEL', W / 2, 250, W * 0.6, 110, '#3ae8ff'); c.fillStyle = '#ff2a4a'; rr(c, 100, 390, W - 200, 100, 20); c.fill(); ctext(c, 'VACANCY', W / 2, 442, W * 0.6, 64, '#ffffff'); });
      for (const s of [1, -1]) { const m = new THREE.MeshBasicMaterial({ map: ms, transparent: true, alphaTest: 0.05, toneMapped: false, side: THREE.FrontSide }); noCheck(plane(4.2, 3.64, m, 0, 9.8, s * 0.06, MS, s > 0 ? 0 : P)); } box(3.9, 2.4, 0.1, std('#1a2a6a'), 0, 10.4, 0, MS, 0.03); halo(MS, 0, 10.2, 0.6, '#ff5ab4', 9, 0.3); pointLight(set, '#ff7ac8', 5, 16, 0, 9.5, 2.0, MS, 'lamp');
      const BG = grp(R, -26, 0, 50, 0.25); cyl(0.2, 0.24, 8, M.pole, 0, 4, 0, BG, 12); const bt = canvasTex(400, 400, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(W / 2, H / 2, 190, 0, 7); c.fill(); c.fillStyle = '#e8302a'; c.beginPath(); c.arc(W / 2, H / 2, 160, 0, 7); c.fill(); ctext(c, 'BURGERS', W / 2, H * 0.42, W * 0.7, 76, '#ffffff'); ctext(c, 'OPEN LATE', W / 2, H * 0.62, W * 0.5, 40, '#ffd23a'); });
      const bm = new THREE.MeshStandardMaterial({ map: bt, transparent: true, alphaTest: 0.05, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: 0.9, side: THREE.DoubleSide }); bm.userData.glowK = 0.9; GLOWS.push(bm); noCheck(plane(3.4, 3.4, bm, 0, 9.2, 0, BG)); halo(BG, 0, 9.2, 0.5, '#ffb23a', 7, 0.28); }
    // street lights along the verge and median (cobra heads)
    for (const [sx, sz, dir] of [[-20, 24.2, 1], [4, 24.2, 1], [28, 24.2, 1], [-8, 35.25, -1], [16, 35.25, 1]]) { const SL = grp(R, sx, 0, sz); cyl(0.1, 0.14, 9.5, M.pole, 0, 4.75, 0, SL, 10); rod([0, 9.3, 0], [0, 9.6, dir * 2.4], 0.07, M.pole, SL, 8); box(0.4, 0.16, 0.8, M.pole, 0, 9.55, dir * 2.7, SL, 0.05); noShadow(noInk(box(0.3, 0.03, 0.6, glowMat('#ffc880', 2.4), 0, 9.46, dir * 2.7, SL, 0.01))); halo(SL, 0, 9.3, dir * 2.7, '#ffc070', 3.6, 0.5); }
    pointLight(set, '#ffc880', 6, 22, 4, 8.6, 26.9, R, 'lamp'); }

  // ================= painted skyline backdrop + a few warm clouds =================
  { const RAD = 150, HT = 60; const bd = liveScreen(1, 1, 8192, 1024, (x, W, H) => drawSkyline(x, W, H, 5)); const mat = new THREE.MeshBasicMaterial({ map: bd.tex, transparent: true, alphaTest: 0.5, side: THREE.BackSide, fog: false });
    bd.mesh.material = mat; bd.mesh.geometry.dispose(); bd.mesh.geometry = new THREE.CylinderGeometry(RAD, RAD, HT, 128, 1, true); bd.tex.wrapS = THREE.RepeatWrapping; bd.tex.repeat.x = -2; bd.tex.offset.x = 1;
    bd.mesh.position.set(0, HT * 0.38 - 2 - HT * 0.0, 10); bd.mesh.castShadow = false; bd.mesh.receiveShadow = false; g.add(bd.mesh); U.backdrop = bd;
    for (const [x, y, z, s, sd] of [[-120, 70, -300, 16, 1], [80, 85, -330, 20, 2], [260, 60, -200, 14, 3], [-280, 75, 100, 15, 4], [200, 90, 260, 16, 5]]) { const c = K.cloud(THREE, { seed: sd, n: 10, size: s, color: '#ffb8a8', shadow: '#6a4a9a' }); c.position.set(x, y, z); c.traverse(m => { m.userData.noInk = true; m.castShadow = false; m.receiveShadow = false; }); g.add(c); } }

  // ---- ink, big meshes cast no shadow
  ink(g, 0.009);
  g.traverse(m => { if (!m.isMesh || !m.geometry || m.userData.ink) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, sz = b.max.clone().sub(b.min).multiply(m.scale); if ([sz.x, sz.y, sz.z].filter(v => Math.abs(v) > 2.6).length >= 2) m.castShadow = false; });

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const loc = (o, v = V3(0, 0, 0)) => g.worldToLocal(o.localToWorld(v.clone()));
  const scW = loc(U.laptop.mesh), sn = loc(U.laptop.mesh, V3(0, 0, 1)).sub(scW).normalize(); const sc = [+scW.x.toFixed(3), +scW.y.toFixed(3), +scW.z.toFixed(3)], snA = [+sn.x.toFixed(3), +sn.y.toFixed(3), +sn.z.toFixed(3)];
  const rt = loc(U.router, V3(0, 0.03, 0.09)), tm = loc(U.terminal.mesh); const c2w = (x, y, z) => [CX - x, y, CZ - z];   // car-local -> set-local (car turned PI)
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  U.anchors = { seatH: 0.31, driverSeat: [...c2w(0.42, 0.24, -0.15), P], passengerSeat: [...c2w(-0.42, 0.24, -0.15), P], carFloorY: 0.24,
    laptopScreen: sc, laptopNormal: snA, laptopSize: U.laptopSize, hands: { hl: [-0.13, 0.86, 0.52], hr: [0.13, 0.86, 0.52] },
    byDriverDoor: [-1.75, 0, 1.6, face(-1.75, 1.6, -0.4, 1.2)], byCarFront: [1.3, 0, -2.3, face(1.3, -2.3, 0, 1)], byCarRear: [1.25, 0, 4.4, face(1.25, 4.4, -0.3, 1.2)], leanOnCar: [1.35, 0, 1.4, -P / 2],
    storeDoorOut: [3.75, FL, -6.7, P], storeDoorIn: [3.75, FL, -9.3, P], cashier: [-3.32, FL, -10.25, P / 2], shopper: [-1.95, FL, -10.45, -P / 2], shopperQueue: [-1.7, FL, -9.2, -2.4],
    browsing: [[1.3, FL, -11.6, 2.4], [-0.9, FL, -12.4, -0.6], [3.6, FL, -13.4, -2.2]],
    shopperPaths: [[[6.2, 0, 15.5], [3.75, FL, -6.6]], [[-7.0, 0, 13.0], [-1.6, FL, -6.3]], [[3.75, FL, -6.6], [9.5, 0, 14.0]]],
    walkers: [[-6.8, 0, -3.6, 1.4], [6.5, 0, -4.2, -1.9], [-2.6, FL, -6.5, 1.57]],
    router: [+rt.x.toFixed(3), +rt.y.toFixed(3), +rt.z.toFixed(3)], terminal: [+tm.x.toFixed(3), +tm.y.toFixed(3), +tm.z.toFixed(3)], carCentre: [CX, 0, CZ, P], doorHinge: c2w(0.91, 0, 0.95) };
  const at = (d) => [+(sc[0] + snA[0] * d).toFixed(3), +(sc[1] + snA[1] * d).toFixed(3), +(sc[2] + snA[2] * d).toFixed(3)];
  const scrFov = 56, scrD = (LSW_ => (LSW_ / 0.8 / 2) / Math.tan(Math.atan(Math.tan(scrFov / 2 * P / 180) * 1080 / 1920)))(U.laptopSize[0]);
  U.cams = {
    wide: { p: [3.2, 3.0, 13.0], l: [-0.4, 1.9, -6.0], fov: 52 },             // from the far side of the car park: the car in its bay, the lit store row
    carSide: { p: [-3.0, 1.78, -1.45], l: [-0.05, 1.2, 1.1], fov: 40 },      // front-left 3/4: driver in the open window, passenger through the windshield
    overShoulder: { p: [-1.7, 1.75, 1.2], l: [-0.42, 0.98, 0.92], fov: 50 },   // outside the open driver window, high: his head (3/4) and the laptop on his lap
    screen: { p: at(scrD), l: sc, fov: scrFov },                              // INSERT: laptop screen ~80% of frame width (hide the driver)
    crewFace: { p: [-0.3, 1.32, -0.35], l: [-0.42, 1.2, 1.15], fov: 50 },    // the driver's face lit by the laptop, through the windshield from over the hood
    store: { p: [-2.6, 1.78, -3.0], l: [-3.1, 1.86, -10.0], fov: 44 },         // through the glass: checkout, shopper paying, the router on the cabinet
    router: { p: [-3.48, 2.36, -7.55], l: [-3.7, 2.25, -8.7], fov: 40 },       // close on the router, LEDs blinking
    terminal: { p: [-2.0, 1.72, -9.55], l: [-2.37, 1.26, -10.2], fov: 36 },     // close on the card terminal at the checkout
    road: { p: [-10.0, 1.6, 24.0], l: [0.0, 4.5, 42.0], fov: 56 },           // Route 1: traffic streaks, a median palm, the motel and its neon sign
  };
  // tick: streaks drift along the road (wrapping), router LEDs blink, palms sway
  U.tick = (t = 0) => { for (const s of U.streaks) { let x = s.x0 + s.v * t; x = ((x + 90) % 180 + 180) % 180 - 90; s.mesh.position.x = x; }
    for (const l of U.router.userData.leds) l.m.emissiveIntensity = l.rate ? 0.35 + 1.5 * Math.max(0, Math.sin(t * l.rate + l.ph)) ** 0.5 : 1.3;
    for (const pm of M_PALMS) { pm.C.rotation.z = Math.sin(t * 0.6 + pm.ph) * 0.025; pm.C.rotation.x = Math.sin(t * 0.47 + pm.ph * 1.3) * 0.02; } };
  const M_PALMS = M.palms; U.palms = M_PALMS; U.tick(0); U.carDoor(0);
  M = null;
  return g; }
