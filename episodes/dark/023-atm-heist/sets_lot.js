// Set for dark story 023 "ATM heist" (sticky family, rebuilt from the 022 lot module): a NEW YORK AVENUE at night (Broadway-like,
// February 2013), staged BRIGHT and saturated: neon shop signs, warm street lights, lit shop windows and lobbies, yellow cabs, steam
// from a striped chimney, a subway stair with green globes, trees in iron guards with fairy lights, tall buildings with lit windows
// layered to a painted skyline. Everything generic: no real brands (KESTREL BANK, ALDER SAVINGS, CASH POINT, VELVET LOUNGE).
// Layout and the full userData list: see the comment above buildStreet. Exports: buildStreet (alias buildLot), drawATM, makeCash,
// makeBackpack, ATM_X, ATM_THEMES, LIGHTS, GLOWS. Units metres, y up, road at y 0, sidewalk top y 0.15. Characters face +z at ry 0.
// userData (LG = STREET.children[0].userData):
//   atms[i] (i 0..3, x = ATM_X[i]): the ATM groups. atms[i].userData = { screen: liveScreen {canvas, ctx, tex, mesh} (640 x 480;
//     draw with drawATM(ctx, W, H, { mode, k, ...atms[i].userData.theme }) then tex.needsUpdate = true), cash(k) 0 hidden .. 1 bills
//     fully presented, cashStack (the stack group), cardLight (the card slot's glow material), theme, stand }.
//   atmCams(i) -> { atm, atmL, atmScreen, cash, cashHand, cctv, face } cams for ATM i.   cams: wide, front, avenue, walk, walkBack,
//   crewPhoto, corner + the ATM 1 cams.   anchors: see the end of buildStreet.   backpack: a cash-stuffed pack (hidden, visible = false).
//   steam: steam emitters.   tick(t): steam drift only (smooth, deterministic in t; no flicker anywhere).
// Suggested ENV preset 'street' (page side): sky top '#141e66', mid '#3446b0', horizon '#c070b0', glow '#ff9a70', fog ['#3a3488', 70, 520],
//   hemi ['#b4c4ff', '#7a5a7a', 2.1], sun (moon) ['#c8d4ff', 1.3], fill 0.55, exp 1.25, env 0.6, lamps 1, sunEl 38, bloom 0.42.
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

// ---------------- a 90s-2010s sedan (yellow cabs, parked cars) ----------------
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
  { const pl = noInk(plane(0.34, 0.17, std('#ffffff', { map: canvasTex(340, 170, (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a3a8a'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#d8e8f8'; c.fillRect(8, 8, W - 16, 40); ctext(c, 'NEW YORK', W / 2, 30, W * 0.7, 28, '#1a3a8a'); ctext(c, plate, W / 2, 104, W * 0.86, 76, '#1a2a6a'); ctext(c, 'EMPIRE STATE', W / 2, 150, W * 0.5, 18, '#e89a1a', 700); }), roughness: 0.4 }), 0, 0.62, ZR - 0.06, g, P)); pl.castShadow = false; }
  g.userData.doors = doors; g.userData.dims = { HW, ZF, ZR, BELT, ROOF, ZW, ZT, ZA, ZC };
  return g; }

// =====================================================================================================================
// 023 ATM HEIST: the avenue
// =====================================================================================================================
const SW = 0.15, ZF = -6.0, ZC = -1.4, ZS = 13.6, ZSF = 17.6, STORE = 4.6, XA0 = -230, XA1 = 230, XS0 = -27.5, XS1 = -20.5;
export const ATM_X = [-7.6, -5.0, 2.9, 7.4];
export const ATM_THEMES = [
  { bank: 'KESTREL BANK', col: '#1a5ad8', col2: '#0c2a7a', acc: '#ffd23a' },
  { bank: 'KESTREL BANK', col: '#1a5ad8', col2: '#0c2a7a', acc: '#ffd23a' },
  { bank: 'CASH POINT', col: '#8a2ad8', col2: '#3a0c7a', acc: '#7ef06a' },
  { bank: 'ALDER SAVINGS', col: '#e8462a', col2: '#8a1a0c', acc: '#ffe07a' },
];
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// ---------------- the ATM screen (640 x 480): chunky type for a phone screen ----------------
// modes: 'insert' (INSERT CARD, k slides the card in), 'pin' (ENTER PIN, k fills the 4 boxes), 'amount' (WITHDRAW $500,
// k pulses the selection), 'cash' (TAKE YOUR CASH, k = progress bar + counter), 'again' (ANOTHER WITHDRAWAL? YES / NO,
// k presses YES), 'done' (THANK YOU). Theme keys: bank, col, col2, acc (see ATM_THEMES), amount ('$500').
export function drawATM(x, W, H, { mode = 'insert', k = 0, bank = 'KESTREL BANK', col = '#1a5ad8', col2 = '#0c2a7a', acc = '#ffd23a', amount = '$500' } = {}) {
  const s = W / 640; k = clamp01(k); x.save();
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, col); g.addColorStop(1, col2); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.moveTo(W * 0.58, 0); x.lineTo(W, 0); x.lineTo(W * 0.78, H); x.lineTo(W * 0.36, H); x.fill();
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, 76 * s); ctext(x, bank, W / 2, 40 * s, W * 0.82, 50 * s, col); x.fillStyle = acc; x.fillRect(0, 76 * s, W, 9 * s);
  const big = (t, cy, fs, c = '#ffffff') => otext(x, t, W / 2, cy, W * 0.9, fs, c, col2, fs * 0.16);
  if (mode === 'insert') { big('INSERT', 150 * s, 104 * s); big('CARD', 248 * s, 104 * s, acc);
    const sy = 436 * s; x.save(); x.beginPath(); x.rect(0, 0, W, sy + 4 * s); x.clip(); const cy = sy - 130 * s + k * 128 * s;
    x.fillStyle = '#ffffff'; rr(x, W / 2 - 104 * s, cy, 208 * s, 132 * s, 14 * s); x.fill(); x.fillStyle = '#e8b83a'; rr(x, W / 2 - 78 * s, cy + 40 * s, 46 * s, 36 * s, 6 * s); x.fill();
    x.strokeStyle = '#a8801a'; x.lineWidth = 3 * s; x.stroke(); x.fillStyle = col; x.fillRect(W / 2 - 104 * s, cy + 92 * s, 208 * s, 14 * s); x.restore();
    x.fillStyle = '#05050c'; rr(x, W / 2 - 140 * s, sy, 280 * s, 22 * s, 11 * s); x.fill();
    for (const sx of [-1, 1]) { const ax = W / 2 + sx * 200 * s, ay = 340 * s + Math.sin(k * P * 2) * 6 * s; x.fillStyle = acc; x.beginPath(); x.moveTo(ax - 26 * s, ay); x.lineTo(ax + 26 * s, ay); x.lineTo(ax, ay + 34 * s); x.fill(); x.fillRect(ax - 10 * s, ay - 34 * s, 20 * s, 36 * s); } }
  else if (mode === 'pin') { big('ENTER PIN', 158 * s, 96 * s);
    const n = Math.min(4, Math.floor(k * 4.999));
    for (let i = 0; i < 4; i++) { const X = W / 2 - 234 * s + i * 120 * s; x.fillStyle = i < n ? '#ffffff' : 'rgba(255,255,255,.16)'; rr(x, X, 236 * s, 108 * s, 124 * s, 18 * s); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 6 * s; x.stroke();
      if (i < n) { x.fillStyle = col2; x.beginPath(); x.arc(X + 54 * s, 298 * s, 24 * s, 0, 7); x.fill(); } }
    ctext(x, n >= 4 ? 'PRESS ENTER' : 'KEEP IT SECRET', W / 2, 418 * s, W * 0.8, 46 * s, acc); }
  else if (mode === 'amount') { big('WITHDRAW', 142 * s, 88 * s);
    x.fillStyle = acc; rr(x, W / 2 - 210 * s, 196 * s, 420 * s, 170 * s, 28 * s); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = (6 + 6 * Math.sin(k * P)) * s; x.stroke();
    ctext(x, amount, W / 2, 284 * s, 380 * s, 150 * s, col2);
    ['$20', '$100', 'OTHER'].forEach((t, i) => { const X = 46 * s + i * 190 * s; x.fillStyle = 'rgba(255,255,255,.18)'; rr(x, X, 396 * s, 168 * s, 62 * s, 14 * s); x.fill(); ctext(x, t, X + 84 * s, 428 * s, 150 * s, 40 * s, '#ffffff'); }); }
  else if (mode === 'cash') { big('TAKE YOUR', 142 * s, 84 * s); big('CASH', 236 * s, 116 * s, acc);
    const by = 316 * s; x.fillStyle = 'rgba(0,0,0,.35)'; rr(x, 64 * s, by, W - 128 * s, 54 * s, 27 * s); x.fill(); x.fillStyle = '#7ef06a'; rr(x, 64 * s, by, Math.max(54 * s, (W - 128 * s) * k), 54 * s, 27 * s); x.fill();
    x.strokeStyle = '#ffffff'; x.lineWidth = 5 * s; rr(x, 64 * s, by, W - 128 * s, 54 * s, 27 * s); x.stroke();
    const tot = parseInt(String(amount).replace(/\D/g, '')) || 500; ctext(x, '$' + Math.round(k * tot), W / 2, 424 * s, W * 0.8, 72 * s, '#ffffff'); }
  else if (mode === 'again') { big('ANOTHER', 146 * s, 92 * s); big('WITHDRAWAL?', 238 * s, 80 * s, acc);
    const pr = k > 0.5; x.fillStyle = pr ? '#ffffff' : '#2ac85a'; rr(x, 56 * s, 312 * s, 250 * s, 124 * s, 24 * s); x.fill(); ctext(x, 'YES', 181 * s, 376 * s, 220 * s, 84 * s, pr ? '#1a9a3a' : '#ffffff');
    x.fillStyle = 'rgba(255,255,255,.18)'; rr(x, W - 306 * s, 312 * s, 250 * s, 124 * s, 24 * s); x.fill(); ctext(x, 'NO', W - 181 * s, 376 * s, 220 * s, 84 * s, 'rgba(255,255,255,.7)'); }
  else { big('THANK', 190 * s, 110 * s); big('YOU', 310 * s, 110 * s, acc); }
  x.restore(); }

// ---------------- portable props (no module state; safe to call from the page) ----------------
const _cash = new WeakMap();
function cashMats(T3) { if (_cash.has(T3)) return _cash.get(T3);
  const ct = (w, h, d) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t; };
  const face = ct(512, 218, (x, W, H) => { x.fillStyle = '#d8e4c4'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3a6a3a'; x.lineWidth = 14; x.strokeRect(10, 10, W - 20, H - 20); x.lineWidth = 3; x.strokeRect(26, 26, W - 52, H - 52);
    for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(60,110,60,.25)'; x.beginPath(); x.arc(W / 2, H / 2, 20 + i * 6, 0, 7); x.stroke(); }
    x.fillStyle = '#e8eed8'; x.beginPath(); x.ellipse(W / 2, H / 2, 62, 80, 0, 0, 7); x.fill(); x.strokeStyle = '#2a5a2a'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#5a7a4a'; x.beginPath(); x.ellipse(W / 2, H / 2 - 12, 30, 36, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(W / 2, H / 2 + 52, 50, 28, 0, P, 0); x.fill();
    x.fillStyle = '#1e4a26'; x.font = '800 54px Poppins'; x.textBaseline = 'middle'; x.fillText('100', 40, 60); x.fillText('100', W - 140, H - 56); x.font = '800 30px Poppins'; x.fillText('ONE HUNDRED', W - 250, 52); });
  const edge = ct(256, 64, (x, W, H) => { for (let j = 0; j < H; j += 4) { x.fillStyle = j % 8 ? '#e4ecd4' : '#9ab88a'; x.fillRect(0, j, W, 4); } });
  const band = ct(128, 64, (x, W, H) => { x.fillStyle = '#e8b02a'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff4cc'; x.fillRect(0, H * 0.42, W, H * 0.16); });
  const m = { face: new T3.MeshStandardMaterial({ map: face, roughness: 0.8 }), edge: new T3.MeshStandardMaterial({ map: edge, roughness: 0.85 }), band: new T3.MeshStandardMaterial({ map: band, roughness: 0.7 }) };
  _cash.set(T3, m); return m; }
// a banded stack of $100 bills (156 x 66 mm, h thick), bottom at y 0, long side along x. o.band false = a loose stack
export function makeCash(T3, { h = 0.03, band = true } = {}) { const m = cashMats(T3), g = new T3.Group(); g.name = 'cash';
  const mats = [m.edge, m.edge, m.face, m.face, m.edge, m.edge]; const b = new T3.Mesh(new T3.BoxGeometry(0.156, h, 0.066), mats); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  if (band) { const bd = new T3.Mesh(new T3.BoxGeometry(0.038, h + 0.003, 0.0685), m.band); bd.position.y = h / 2; bd.castShadow = true; g.add(bd); }
  const top = new T3.Mesh(new T3.BoxGeometry(0.156, 0.0015, 0.066), mats); top.position.set(0.005, h + 0.0008, -0.002); top.rotation.y = 0.06; g.add(top);
  g.userData.size = [0.156, h, 0.066]; return g; }
// a backpack: back panel at z 0, front toward +z, bottom at y 0 (0.34 w x 0.46 h x 0.2 d). o.full (0..1) opens the top
// with stacks of cash poking out. userData.handle = top grab-loop point; userData.wear = a starting offset on a sticky
// character's root (character faces +z: the pack sits on its back, front facing -z).
export function makeBackpack(T3, { color = '#20222c', accent = '#e8302a', full = 0 } = {}) { const g = new T3.Group(); g.name = 'backpack';
  const mat = new T3.MeshStandardMaterial({ color, roughness: 0.8 }), dk = new T3.MeshStandardMaterial({ color: new T3.Color(color).multiplyScalar(0.6), roughness: 0.85 });
  const ac = new T3.MeshStandardMaterial({ color: accent, roughness: 0.55 }), zp = new T3.MeshStandardMaterial({ color: '#e8e8ee', metalness: 0.6, roughness: 0.3 });
  const RB = (w, h, d, r, m, x, y, z) => { const me = new T3.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; g.add(me); return me; };
  RB(0.34, 0.46, 0.18, 0.07, mat, 0, 0.23, 0.09); RB(0.26, 0.2, 0.07, 0.03, dk, 0, 0.14, 0.19); RB(0.27, 0.03, 0.03, 0.012, ac, 0, 0.255, 0.205);
  RB(0.3, 0.035, 0.03, 0.012, ac, 0, 0.445, 0.12); for (const s of [-1, 1]) { RB(0.05, 0.18, 0.12, 0.02, dk, s * 0.17, 0.12, 0.09); const zz = RB(0.02, 0.035, 0.012, 0.005, zp, s * 0.1, 0.24, 0.228); }
  for (const s of [-1, 1]) { const c = new T3.CatmullRomCurve3([new T3.Vector3(s * 0.08, 0.42, -0.01), new T3.Vector3(s * 0.1, 0.3, -0.07), new T3.Vector3(s * 0.11, 0.14, -0.06), new T3.Vector3(s * 0.12, 0.05, -0.01)]);
    const st = new T3.Mesh(new T3.TubeGeometry(c, 12, 0.02, 6), dk); st.scale.set(1, 1, 1); st.castShadow = true; g.add(st); }
  const loop = new T3.Mesh(new T3.TorusGeometry(0.04, 0.009, 6, 14, Math.PI), dk); loop.position.set(0, 0.455, 0.03); g.add(loop);
  if (full > 0) { const hole = new T3.Mesh(new T3.CylinderGeometry(0.13, 0.13, 0.01, 18), new T3.MeshStandardMaterial({ color: '#0a0a0e', roughness: 1 })); hole.scale.set(1, 1, 0.5); hole.position.set(0, 0.462, 0.09); g.add(hole);
    const n = Math.max(1, Math.round(full * 4)); for (let i = 0; i < n; i++) { const c = makeCash(T3, { h: 0.025 }); c.position.set(-0.07 + i * 0.05, 0.36 + (i % 2) * 0.03, 0.07 + (i % 2) * 0.03); c.rotation.set(-1.2 + i * 0.15, 0.3 - i * 0.25, 0.25 * (i - 1.5)); g.add(c); } }
  g.userData.handle = [0, 0.495, 0.03]; g.userData.wear = { p: [0, 0.74, -0.13], ry: Math.PI }; return g; }

// ---------------- street textures ----------------
function sidewalkTex(seed = 41) { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#d2ccc4'; x.fillRect(0, 0, W, H);
  K.blotch(x, W, H, r, 90, ['rgb(160,150,145)', 'rgb(255,250,245)', 'rgb(180,170,180)'], 0.05, 0.12, 20, 90);
  for (let i = 0; i < 2500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(70,60,60,.2)'; x.fillRect(r() * W, r() * H, 2, 2); }
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(70,64,70,${0.2 + r() * 0.3})`; x.beginPath(); x.ellipse(r() * W, r() * H, 2 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(80,72,70,.8)'; hx.strokeStyle = '#101010'; x.lineWidth = hx.lineWidth = 5;
  for (let i = 0; i <= 2; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, i * H / 2); c.lineTo(W, i * H / 2); c.stroke(); c.beginPath(); c.moveTo(i * W / 2, 0); c.lineTo(i * W / 2, H); c.stroke(); } }, { strength: 1.0 }); }
function graniteTex(base, seed = 42) { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H);
  K.blotch(x, W, H, r, 50, ['rgb(255,255,255)', 'rgb(120,110,120)'], 0.03, 0.07, 30, 120);
  for (let i = 0; i < 9000; i++) { const v = r(); x.fillStyle = v < 0.4 ? 'rgba(40,36,46,.35)' : v < 0.75 ? 'rgba(255,250,255,.35)' : 'rgba(200,140,130,.3)'; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3); }
  x.strokeStyle = 'rgba(40,36,44,.55)'; hx.strokeStyle = '#000'; x.lineWidth = hx.lineWidth = 3;
  for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.moveTo(0, 1.5); c.lineTo(W, 1.5); c.moveTo(W / 2, 0); c.lineTo(W / 2, H / 2); c.moveTo(1.5, H / 2); c.lineTo(1.5, H); c.stroke(); } }, { strength: 0.7 }); }
function haloSoft() { return canvasTex(128, 128, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.45, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); }); }
function puffTex() { return canvasTex(128, 128, (c, W) => { const r = rng(77); c.clearRect(0, 0, W, W); for (let i = 0; i < 14; i++) { const x = W / 2 + (r() - 0.5) * 50, y = W / 2 + (r() - 0.5) * 50, rad = 18 + r() * 26;
  const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); } }); }
// upper-floor facade (tile = 8 m x 12 m: 4 bays x 4 floors), map + emissive map (lit windows only)
const FSTY = {
  brick: { wall: '#a8432e', mortar: 1, trim: '#efe2c8', ww: 0.5, wh: 0.56, lit: 0.62 }, tan: { wall: '#d2a070', mortar: 1, trim: '#fff2dc', ww: 0.5, wh: 0.56, lit: 0.58 },
  stone: { wall: '#c4bcae', trim: '#f2ece0', ww: 0.56, wh: 0.6, lit: 0.66 }, brown: { wall: '#8a5038', mortar: 1, trim: '#e8d4b0', ww: 0.46, wh: 0.58, lit: 0.58 },
  glass: { wall: '#3a5088', trim: '#a8b8d8', ww: 0.92, wh: 0.72, lit: 0.72, band: 1 }, white: { wall: '#e8e2d6', trim: '#ffffff', ww: 0.5, wh: 0.56, lit: 0.6 },
  green: { wall: '#5a8a7a', trim: '#f2f0e4', ww: 0.5, wh: 0.56, lit: 0.6 } };
const _fac = {};
function facadeTex(sty, seed) { const key = sty + seed; if (_fac[key]) return _fac[key]; const S = FSTY[sty], r = rng(seed), W = 512, H = 768;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const e = document.createElement('canvas'); e.width = W; e.height = H; const ex = e.getContext('2d'); ex.fillStyle = '#000'; ex.fillRect(0, 0, W, H);
  x.fillStyle = S.wall; x.fillRect(0, 0, W, H);
  if (S.mortar) { for (let j = 0; j < H; j += 8) { x.fillStyle = 'rgba(255,240,220,.12)'; x.fillRect(0, j, W, 1.5); } for (let i = 0; i < 4000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,230,200,.09)'; x.fillRect(r() * W, r() * H, 7, 3); } }
  else for (let i = 0; i < 3000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.08)'; x.fillRect(r() * W, r() * H, 3, 3); }
  const cw = W / 4, fh = H / 4;
  for (let j = 0; j < 4; j++) { if (S.band) { x.fillStyle = S.trim; x.fillRect(0, j * fh + fh * 0.86, W, fh * 0.14); } else { x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, j * fh + fh - 5, W, 5); }
    for (let i = 0; i < 4; i++) { const ww = cw * S.ww, wh = fh * S.wh, X = i * cw + (cw - ww) / 2, Y = j * fh + fh * 0.16, lit = r() < S.lit, kind = r();
      if (!S.band) { x.fillStyle = S.trim; x.fillRect(X - 6, Y - 10, ww + 12, 10); x.fillRect(X - 8, Y + wh, ww + 16, 8); }
      x.fillStyle = shade(S.wall, 0.55); x.fillRect(X - 3, Y - 2, ww + 6, wh + 4);
      if (lit) { const cols = kind < 0.5 ? ['#ffe6a0', '#ffac48'] : kind < 0.72 ? ['#fff6e0', '#ffd690'] : kind < 0.88 ? ['#c8ecff', '#5aa0f0'] : ['#ffc8e8', '#ff6ab0'];
        const g = x.createLinearGradient(0, Y, 0, Y + wh); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); for (const cc of [x, ex]) { cc.fillStyle = g; cc.fillRect(X, Y, ww, wh); }
        const d = r(); if (d < 0.3) { for (const [cc, f] of [[x, 'rgba(150,80,30,.3)'], [ex, 'rgba(0,0,0,.3)']]) { cc.fillStyle = f; for (let yy = Y; yy < Y + wh * 0.45; yy += 7) cc.fillRect(X, yy, ww, 3); } }
        else if (d < 0.62) { const cc2 = ['#c4282a', '#2a7a4a', '#7a3a9a', '#e8a83a', '#2a5ac8'][Math.floor(r() * 5)]; for (const s2 of [0, 1]) { const xx = s2 ? X + ww * 0.76 : X; x.fillStyle = cc2; x.fillRect(xx, Y, ww * 0.24, wh); ex.fillStyle = 'rgba(0,0,0,.8)'; ex.fillRect(xx, Y, ww * 0.24, wh); } }
        else if (d < 0.78) { for (const [cc, f] of [[x, 'rgba(70,30,30,.55)'], [ex, 'rgba(0,0,0,.65)']]) { cc.fillStyle = f; cc.fillRect(X + ww * 0.32, Y + wh * 0.5, ww * 0.26, wh * 0.5); cc.beginPath(); cc.arc(X + ww * 0.45, Y + wh * 0.42, ww * 0.12, 0, 7); cc.fill(); } } }
      else { const g = x.createLinearGradient(X, Y, X + ww, Y + wh); g.addColorStop(0, '#4a5aa0'); g.addColorStop(1, '#1a2048'); x.fillStyle = g; x.fillRect(X, Y, ww, wh);
        x.fillStyle = 'rgba(190,210,255,.25)'; x.beginPath(); x.moveTo(X + ww * 0.15, Y); x.lineTo(X + ww * 0.45, Y); x.lineTo(X + ww * 0.1, Y + wh); x.lineTo(X, Y + wh); x.fill(); }
      for (const [cc, f] of [[x, S.trim], [ex, '#000']]) { cc.fillStyle = f; cc.fillRect(X + ww / 2 - 2.5, Y, 5, wh); cc.fillRect(X, Y + wh * 0.48, ww, 5); }
      if (!S.band && r() < 0.16) { x.fillStyle = '#d0d4dc'; x.fillRect(X + ww * 0.1, Y + wh * 0.6, ww * 0.8, wh * 0.32); x.fillStyle = '#8a8e98'; for (let q = 0; q < 4; q++) x.fillRect(X + ww * 0.15, Y + wh * 0.65 + q * wh * 0.065, ww * 0.7, 2); ex.fillStyle = '#000'; ex.fillRect(X + ww * 0.1, Y + wh * 0.6, ww * 0.8, wh * 0.32); } } }
  const mk = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  return (_fac[key] = { map: mk(c), emissiveMap: mk(e) }); }
// shop interiors (512 x 384, painted, used as map + emissive map so they glow)
const _int = {};
function interiorTex(kind, seed = 1) { const key = kind + seed; if (_int[key]) return _int[key]; const r = rng(seed * 31 + kind.length);
  return (_int[key] = canvasTex(512, 384, (x, W, H) => {
    const wall = { bank: '#f4ead8', bodega: '#fff4dc', shelves: '#f8f4ec', food: '#ffe0b0', wash: '#d8f0ff', racks: '#ffe8f0' }[kind] || '#fff0e0';
    x.fillStyle = wall; x.fillRect(0, 0, W, H); const fl = H * 0.8; x.fillStyle = shade(wall, 0.7); x.fillRect(0, fl, W, H - fl);
    x.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { x.fillRect(30 + i * 125, 8, 80, 14); } x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, 0, W, 4);
    const prod = () => ['#e8302a', '#2a6ae8', '#ffd21a', '#2ab84a', '#ff7a1a', '#e83a9a', '#ffffff', '#7a3ad8', '#1ac8c8'][Math.floor(r() * 9)];
    if (kind === 'bank') { x.fillStyle = '#1a5ad8'; x.fillRect(40, 60, 170, 110); ctext(x, 'OPEN AN', 125, 95, 150, 30, '#ffffff'); ctext(x, 'ACCOUNT', 125, 135, 150, 30, '#ffd23a');
      x.fillStyle = '#e8b83a'; x.fillRect(300, 70, 170, 90); ctext(x, 'HOME LOANS', 385, 115, 150, 26, '#0c2a7a');
      x.fillStyle = '#8a5a3a'; x.fillRect(0, H * 0.56, W, H * 0.24); x.fillStyle = '#a8704a'; x.fillRect(0, H * 0.56, W, 12); x.fillStyle = 'rgba(200,230,255,.35)'; for (let i = 0; i < 5; i++) x.fillRect(10 + i * 104, H * 0.3, 90, H * 0.26);
      x.fillStyle = '#2a7a3a'; x.beginPath(); x.ellipse(250, H * 0.5, 30, 50, 0, 0, 7); x.fill(); }
    else if (kind === 'bodega' || kind === 'shelves') { for (let j = 0; j < 4; j++) { const y = 40 + j * 72; x.fillStyle = '#c8c0b4'; x.fillRect(0, y + 58, W, 8); let X = 4; while (X < W) { const w = 14 + r() * 26, h = 30 + r() * 26; x.fillStyle = prod(); x.fillRect(X, y + 58 - h, w - 3, h); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(X + 2, y + 62 - h, 4, h - 10); X += w; } }
      if (kind === 'bodega') { const g = x.createLinearGradient(W * 0.72, 0, W, 0); g.addColorStop(0, '#d8f4ff'); g.addColorStop(1, '#8ad0ff'); x.fillStyle = g; x.fillRect(W * 0.74, 30, W * 0.26, fl - 30); for (let j = 0; j < 5; j++) { x.fillStyle = '#8a9aa8'; x.fillRect(W * 0.74, 60 + j * 52, W * 0.26, 5); for (let i = 0; i < 6; i++) { x.fillStyle = prod(); x.fillRect(W * 0.75 + i * 21, 30 + j * 52, 14, 28); } } } }
    else if (kind === 'food') { x.fillStyle = '#2a2a30'; for (let i = 0; i < 3; i++) { x.fillRect(30 + i * 160, 40, 140, 90); for (let j = 0; j < 5; j++) { x.fillStyle = j ? '#f4f0e8' : '#ffd23a'; x.fillRect(42 + i * 160, 52 + j * 15, 70 + r() * 50, 6); } x.fillStyle = '#2a2a30'; }
      x.fillStyle = '#c84a2a'; x.fillRect(0, H * 0.58, W, H * 0.22); x.fillStyle = '#ffd890'; x.fillRect(0, H * 0.58, W, 10); for (let i = 0; i < 6; i++) { x.fillStyle = '#ffb040'; x.beginPath(); x.arc(40 + i * 86, 170, 12, 0, 7); x.fill(); } }
    else if (kind === 'wash') { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const cx = 45 + i * 84, cy = 120 + j * 110; x.fillStyle = '#ffffff'; x.fillRect(cx - 38, cy - 48, 76, 96); x.fillStyle = '#3a4a5a'; x.beginPath(); x.arc(cx, cy, 28, 0, 7); x.fill(); x.fillStyle = '#8ad0ff'; x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.fill(); } }
    else { for (let j = 0; j < 3; j++) { const y = 50 + j * 90; x.fillStyle = '#ffffff'; x.fillRect(0, y + 60, W, 6); for (let i = 0; i < 12; i++) { x.fillStyle = prod(); x.beginPath(); x.ellipse(24 + i * 42, y + 48, 14, 12, 0, 0, 7); x.fill(); } }
      x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(W * 0.4, 30, W * 0.2, fl - 40); }
    x.fillStyle = 'rgba(255,240,210,.12)'; x.fillRect(0, 0, W, H); })); }
// a lit sign band (shop name) and neon (transparent canvases)
function signTex(text, bg, fg, w = 1024, h = 160) { return canvasTex(w, h, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(bg, 1.15)); g.addColorStop(1, bg); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 6; x.strokeRect(8, 8, W - 16, H - 16); otext(x, text, W / 2, H / 2 + 4, W * 0.86, H * 0.66, fg, shade(bg, 0.5), H * 0.08); }); }
function neonTex(lines, w = 1024, h = 512, frame = null) { return canvasTex(w, h, (x, W, H) => { x.clearRect(0, 0, W, H);
  if (frame) { x.lineJoin = 'round'; x.shadowColor = frame; x.shadowBlur = 24; x.strokeStyle = frame; x.lineWidth = 12; rr(x, 22, 22, W - 44, H - 44, 50); x.stroke(); x.shadowBlur = 0; x.strokeStyle = '#ffffff'; x.lineWidth = 4; rr(x, 22, 22, W - 44, H - 44, 50); x.stroke(); }
  for (const L of lines) { if (L.draw) { L.draw(x, W, H); continue; } ntext(x, L.t, W * (L.x ?? 0.5), H * L.y, W * (L.w ?? 0.86), H * L.s, L.c, L.core); } }); }
const neonMat = (tex, k = 1.6) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(k, k, k), side: THREE.DoubleSide });
function neonPlane(p, tex, w, h, x, y, z, k = 1.6, ry = 0) { const m = plane(w, h, neonMat(tex, k), x, y, z, p, ry); noCheck(m); m.renderOrder = 2; return m; }

// a soft additive pool of light on the ground (static: stylised spill from lamps, neon and shop windows)
function pool(p, x, z, rx, rz, col, op = 0.35, y = 0.016) { const m = noCheck(plane(1, 1, new THREE.MeshBasicMaterial({ map: M.haloTex, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), x, y, z, p));
  m.rotation.x = -P / 2; m.scale.set(rx * 2, rz * 2, 1); m.renderOrder = 1; return m; }
// ---------------- street furniture ----------------
// a street light (NYC style): fluted base, tapered pole, a mast arm out over the road (+z local), cobra head. light: PointLight
function streetLight(p, x, z, set, { dir = 1, light = true, h = 8.4, sign = null, k = 1 } = {}) { const g = grp(p, x, 0, z, dir > 0 ? 0 : P);
  cyl(0.24, 0.3, 0.9, M.poleD, 0, SW + 0.45, 0, g, 10); cyl(0.29, 0.31, 0.12, M.poleD, 0, SW + 0.06, 0, g, 10); cyl(0.08, 0.12, h, M.pole, 0, SW + h / 2, 0, g, 8);
  const arm = [V3(0, SW + h - 0.4, 0), V3(0, SW + h + 0.3, 0.5), V3(0, SW + h + 0.45, 1.6), V3(0, SW + h + 0.35, 2.6)]; tube(arm, 0.06, M.pole, g, 7);
  const hd = grp(g, 0, SW + h + 0.3, 2.95); const sh = sph(0.3, M.pole, 0, 0, 0, hd, 16, 10); sh.scale.set(0.75, 0.32, 1.15);
  noShadow(noInk(sph(0.24, glowMat('#fff0c8', 2.6 * k), 0, -0.05, 0.02, hd, 14, 8))).scale.set(0.6, 0.18, 0.95);
  halo(hd, 0, -0.2, 0, '#ffd8a0', 3.2, 0.42); if (k > 0) { const lz = z + (dir > 0 ? 1 : -1) * 2.35; pool(p, x, lz, 5.0, 6.5, '#ffb868', 0.55, 0.018); } if (light) pointLight(set, '#ffd8a8', 34 * k, 30, 0, -0.5, -0.6, hd, 'lamp');
  if (sign) for (const [t, ry, y] of sign) { const S = grp(g, 0, SW + 3.3 + y, 0, ry); box(1.34, 0.28, 0.02, std('#1a6a3e'), 0.75, 0, 0, S, 0.005); const tx = signTex(t, '#1a7a4a', '#ffffff', 512, 100);
    for (const s of [-1, 1]) noInk(plane(1.3, 0.26, std('#ffffff', { map: tx, roughness: 0.4 }), 0.75, 0, s * 0.012, S, s > 0 ? 0 : P)); }
  return g; }
function hydrant(p, x, z) { const g = grp(p, x, SW, z), red = std('#e0262a', { roughness: 0.45 }), sil = std('#d8dce4', { metalness: 0.6, roughness: 0.3 });
  cyl(0.17, 0.19, 0.08, red, 0, 0.04, 0, g, 14); cyl(0.13, 0.14, 0.52, red, 0, 0.34, 0, g, 14); cyl(0.16, 0.16, 0.06, red, 0, 0.62, 0, g, 14); const d = sph(0.13, sil, 0, 0.66, 0, g, 14, 10); d.scale.y = 0.75; cyl(0.03, 0.04, 0.06, sil, 0, 0.77, 0, g, 6);
  for (const a of [0, P / 2, -P / 2]) { const n = cyl(0.055, 0.055, 0.12, red, Math.sin(a) * 0.15, 0.46, Math.cos(a) * 0.15, g, 10); n.rotation.set(P / 2, 0, -a); n.rotation.order = 'YXZ'; n.rotation.y = a; n.rotation.x = P / 2; cyl(0.065, 0.065, 0.03, sil, Math.sin(a) * 0.22, 0.46, Math.cos(a) * 0.22, g, 10).rotation.set(P / 2, a, 0, 'YXZ'); }
  return g; }
function newsBox(p, x, z, ry, col, name) { const g = grp(p, x, SW, z, ry), m = std(col, { roughness: 0.45 }), blk = std('#1a1a20');
  for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(0.015, 0.015, 0.3, blk, s * 0.18, 0.15, t * 0.15, g, 6); box(0.48, 0.66, 0.42, m, 0, 0.62, 0, g, 0.03); box(0.5, 0.05, 0.44, m, 0, 0.97, 0, g, 0.02);
  noInk(plane(0.36, 0.26, std('#ffffff', { map: canvasTex(256, 190, (c, W, H) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, W, H); ctext(c, name, W / 2, 26, W * 0.9, 34, '#1a1a22'); c.fillStyle = '#1a1a22'; c.fillRect(10, 46, W - 20, 4);
    ctext(c, 'BIG STORM', W / 2, 82, W * 0.9, 40, '#c4282a'); c.fillStyle = '#9aa0a8'; c.fillRect(14, 108, 100, 70); for (let i = 0; i < 6; i++) { c.fillStyle = '#b8bcc4'; c.fillRect(126, 112 + i * 11, 116, 5); } }), roughness: 0.3 }), 0, 0.76, 0.212, g));
  box(0.4, 0.3, 0.02, glassMat(0.15), 0, 0.76, 0.222, g, 0.005); box(0.1, 0.06, 0.03, sil(), 0.14, 0.52, 0.215, g, 0.01); return g; }
const sil = () => M.chrome;
function trashCan(p, x, z) { const g = grp(p, x, SW, z); const t = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#2a5a3a'; c.fillRect(0, 0, W, H); c.fillStyle = '#163a24'; for (let i = 0; i < W; i += 12) c.fillRect(i, 0, 5, H); for (let j = 8; j < H; j += 24) c.fillRect(0, j, W, 4); });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); cyl(0.3, 0.25, 0.85, std('#ffffff', { map: t, roughness: 0.7 }), 0, 0.425, 0, g, 18); add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 18), std('#163a24')), 0, 0.85, 0, g).rotation.x = P / 2;
  sph(0.22, std('#e8e4d8', { roughness: 0.9 }), 0, 0.78, 0, g, 10, 6).scale.y = 0.4; return g; }
function treeGuard(p, x, z, set) { const g = grp(p, x, 0, z); const soil = noInk(box(1.3, 0.02, 1.3, std('#3a2a22', { roughness: 1 }), 0, SW + 0.005, 0, g, 0.002)); soil.castShadow = false;
  const geos = []; const R = 0.62; for (const [a, b] of [[[-R, -R], [R, -R]], [[R, -R], [R, R]], [[R, R], [-R, R]], [[-R, R], [-R, -R]]]) { geos.push(segGeo(V3(a[0], SW + 0.42, a[1]), V3(b[0], SW + 0.42, b[1]), 0.015, 0.015, 5));
    for (let i = 0; i <= 6; i++) { const u = i / 6, px = a[0] + (b[0] - a[0]) * u, pz = a[1] + (b[1] - a[1]) * u; geos.push(segGeo(V3(px, SW, pz), V3(px, SW + 0.44, pz), 0.012, 0.012, 4)); } }
  merged(geos, M.iron, g); return g; }
// a bare winter street tree (merged), tip points for fairy lights (set-local) pushed to tips
function bareTree(p, x, z, h, seed, tips, ofs) { const r = rng(seed), geos = [], local = [];
  const br = (a, dir, len, rad, d) => { const b = a.clone().addScaledVector(dir, len); geos.push(segGeo(a, b, rad, rad * 0.7, 6)); if (d <= 2) { local.push(a.clone().lerp(b, 0.5)); local.push(b.clone()); } if (d <= 0) return;
    const n = d > 3 ? 2 : 3; for (let i = 0; i < n; i++) { const a = r() * P * 2 + i * 2.1, out = d > 3 ? 0.9 : 1.6; const nd = dir.clone().multiplyScalar(0.8).add(V3(Math.cos(a) * out, 0.25 + r() * 0.45, Math.sin(a) * out)).normalize(); br(b, nd, len * (0.6 + r() * 0.16), rad * 0.6, d - 1); } };
  br(V3(0, 0, 0), V3(0, 1, 0), h * 0.36, h * 0.022, 5); const m = merged(geos, M.bark, p, x, SW, z); const ry = r() * P * 2; m.rotation.y = ry;
  if (tips) for (const v of local) tips.push(v.applyAxisAngle(V3(0, 1, 0), ry).add(V3(x + (ofs ? ofs[0] : 0), SW, z + (ofs ? ofs[2] : 0)))); return m; }
// a yellow cab (sedan + roof sign + checker band + medallion number)
function cab(p, x, z, ry, seed = 1) { const g = sedan(p, x, z, ry, { color: '#ffc414', plate: 'T' + (600000 + seed * 4137 % 99999) + 'C' }); const d = g.userData.dims;
  const RS = grp(g, 0, d.ROOF, -0.45); box(0.6, 0.06, 0.24, M.black, 0, 0.03, 0, RS, 0.02); noInk(box(0.58, 0.17, 0.2, glowMat('#fff4c0', 1.4), 0, 0.15, 0, RS, 0.04));
  const tt = canvasTex(256, 72, (c, W, H) => { c.fillStyle = '#fff6d0'; c.fillRect(0, 0, W, H); ctext(c, 'TAXI', W / 2, H / 2 + 2, W * 0.8, 58, '#1a1a1e'); });
  for (const s of [-1, 1]) noInk(plane(0.52, 0.14, new THREE.MeshBasicMaterial({ map: tt, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) }), 0, 0.15, s * 0.102, RS, s > 0 ? 0 : P));
  const ck = canvasTex(512, 32, (c, W, H) => { for (let i = 0; i < W / 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#1a1a1e' : '#f4f2ea'; c.fillRect(i * 16, j * 16, 16, 16); } });
  const num = canvasTex(256, 96, (c, W, H) => { c.clearRect(0, 0, W, H); ctext(c, (3 + seed) + 'K' + (10 + seed * 7 % 89), W / 2, H / 2, W * 0.9, 70, '#1a1a1e'); });
  for (const s of [-1, 1]) { noInk(plane(3.2, 0.07, std('#ffffff', { map: ck, roughness: 0.4 }), s * 0.918, 0.78, 0.0, g, s * P / 2)); noInk(plane(0.36, 0.13, new THREE.MeshStandardMaterial({ map: num, transparent: true, roughness: 0.4 }), s * 0.919, 0.62, -0.75, g, s * P / 2)); }
  return g; }
// steam: a striped chimney (or a bare manhole) and rising puffs (animated in tick)
function steamVent(p, x, z, U, { chimney = true, n = 9, rise = 5.5, spread = 1 } = {}) { const g = grp(p, x, 0, z);
  noInk(cyl(0.38, 0.38, 0.02, std('#3a3a42', { roughness: 0.5, metalness: 0.5 }), 0, 0.012, 0, g, 22)).castShadow = false;
  let y0 = 0.1; if (chimney) { const st = canvasTex(64, 256, (c, W, H) => { for (let j = 0; j < 8; j++) { c.fillStyle = j % 2 ? '#ffffff' : '#ff6a1a'; c.fillRect(0, j * H / 8, W, H / 8); } });
    cyl(0.26, 0.3, 1.7, std('#ffffff', { map: st, roughness: 0.5 }), 0, 0.85, 0, g, 20); cyl(0.3, 0.3, 0.06, std('#ff6a1a', { roughness: 0.5 }), 0, 1.72, 0, g, 20); y0 = 1.75; }
  const puffs = []; for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.puff, color: '#ece8fa', transparent: true, opacity: 0.6, depthWrite: false })); sp.userData.noCheck = sp.userData.noDepth = true; g.add(sp); puffs.push(sp); }
  U.steam.push({ puffs, y0, rise, spread, seed: x * 0.37 + z }); return g; }
function tickSteam(S, t) { const n = S.puffs.length; S.puffs.forEach((sp, i) => { const u = ((t * 0.16 + i / n + S.seed) % 1 + 1) % 1, w = S.spread;
  sp.position.set(Math.sin(u * 3 + i * 1.7) * 0.25 * w + u * 1.4 * w, S.y0 + u * S.rise, Math.cos(u * 2.3 + i) * 0.2 * w); const sc = (0.8 + u * 1.9) * w; sp.scale.set(sc, sc, 1);
  sp.material.opacity = 0.6 * Math.sin(Math.min(1, u * 1.25) * P) * (1 - u * 0.35); sp.material.rotation = i * 1.3 + u * 0.6; }); }
// a subway stair entrance in the sidewalk (x0..x1 along the avenue, z0..z1 across), two green globes
function subway(p, x0, x1, z0, z1, set) { const g = grp(p, 0, 0, 0), wallM = std('#f2ecd8', { roughness: 0.5 }), dk = std('#2a2a30');
  const n = 14, run = (x1 - x0 - 0.6) / n, rise = 3.2 / n;
  for (let i = 0; i < n; i++) { const X = x1 - 0.3 - (i + 0.5) * run, Y = SW - (i + 1) * rise; box(run + 0.01, 0.12, z1 - z0, std('#9a9ca4', { roughness: 0.6 }), X, Y + 0.06, (z0 + z1) / 2, g, 0.005); box(run, 0.02, 0.04, std('#ffd21a'), X, Y + 0.125, z0 + 0.06, g, 0.002); }
  for (const zz of [z0 - 0.1, z1 + 0.1]) box(x1 - x0, 3.78, 0.2, wallM, (x0 + x1) / 2, SW - 1.91, zz, g, 0.01);
  box(0.2, 3.78, z1 - z0 + 0.4, wallM, x0 - 0.1, SW - 1.91, (z0 + z1) / 2, g, 0.01); box(0.32, 0.12, z1 - z0, std('#9a9ca4', { roughness: 0.6 }), x1 - 0.16, SW - 0.06, (z0 + z1) / 2, g, 0.005); box(x1 - x0, 0.2, z1 - z0, dk, (x0 + x1) / 2, SW - 3.6, (z0 + z1) / 2, g, 0.01);
  pointLight(set, '#fff4dc', 2.0, 5, (x0 + x1) / 2, SW - 1.4, (z0 + z1) / 2, g, 'fixed');
  const geos = []; const rh = SW + 1.0; for (const zz of [z0 - 0.05, z1 + 0.05]) { geos.push(segGeo(V3(x0, rh, zz), V3(x1, rh, zz), 0.03, 0.03, 6)); for (let X = x0; X <= x1 + 1e-3; X += (x1 - x0) / 6) geos.push(segGeo(V3(X, SW, zz), V3(X, rh, zz), 0.025, 0.025, 5)); }
  geos.push(segGeo(V3(x0, rh, z0 - 0.05), V3(x0, rh, z1 + 0.05), 0.03, 0.03, 6)); for (let Z = z0; Z <= z1 + 1e-3; Z += (z1 - z0) / 3) geos.push(segGeo(V3(x0, SW, Z), V3(x0, rh, Z), 0.025, 0.025, 5));
  merged(geos, M.subG, g);
  for (const zz of [z0 - 0.05, z1 + 0.05]) { const X = x1 - 0.05; cyl(0.05, 0.06, 1.6, M.subG, X, SW + 1.0, zz, g, 10); noInk(sph(0.2, glowMat('#5aff8a', 1.8), X, SW + 1.95, zz, g, 18, 12)); halo(g, X, SW + 1.95, zz, '#5aff8a', 1.3, 0.5); }
  const sg = signTex('SUBWAY', '#1a1a20', '#ffffff', 512, 110); noInk(plane(1.1, 0.24, std('#ffffff', { map: sg, roughness: 0.4, side: THREE.DoubleSide }), x0 + 0.02, SW + 1.25, (z0 + z1) / 2, g, -P / 2)); return g; }
// a traffic signal on a pole: heads face +x and -x (avenue traffic), a walk signal toward the crosswalk
function signal(p, x, z, ry, set) { const g = grp(p, x, 0, z, ry), yel = std('#ffc81a', { roughness: 0.5 }), blk = std('#1a1a20', { roughness: 0.5 });
  cyl(0.09, 0.11, 6.2, M.pole, 0, SW + 3.1, 0, g, 10); cyl(0.22, 0.26, 0.6, M.poleD, 0, SW + 0.3, 0, g, 10);
  const head = (y, face) => { const H_ = grp(g, 0, y, 0, face); box(0.32, 0.92, 0.26, yel, 0, 0, 0.18, H_, 0.04); [['#ff2a2a', 0.28, 0.4], ['#ffb01a', 0, 0.25], ['#2aff6a', -0.28, 1.0]].forEach(([c, yy, k]) => { noInk(cyl(0.1, 0.1, 0.03, k > 0.5 ? glowMat(c, 2.2) : std(shade(c, 0.35), { roughness: 0.3 }), 0, yy, 0.32, H_, 16)).rotation.x = P / 2; box(0.24, 0.03, 0.12, blk, 0, yy + 0.12, 0.38, H_, 0.01); });
    if (true) halo(H_, 0, -0.28, 0.4, '#5aff8a', 0.9, 0.45); };
  head(SW + 4.6, P / 2); head(SW + 4.6, -P / 2);
  const ws = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#101014'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 26, 10, 0, 7); c.fill(); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.beginPath(); c.moveTo(64, 44); c.lineTo(60, 76); c.lineTo(44, 108); c.moveTo(60, 76); c.lineTo(80, 106); c.moveTo(62, 52); c.lineTo(42, 70); c.moveTo(62, 52); c.lineTo(84, 66); c.stroke(); });
  box(0.36, 0.36, 0.2, blk, 0, SW + 2.7, 0.2, g, 0.02); noInk(plane(0.3, 0.3, new THREE.MeshBasicMaterial({ map: ws, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) }), 0, SW + 2.7, 0.302, g)); return g; }

// ---------------- storefront kit (local frame: wall face z = 0, front +z, x along the street) ----------------
// solid wall from x0 to x1 (0 .. top) with rectangular openings ops [[a, b, y0, y1]] (sorted); wall 0.35 deep behind z 0
function openWall(p, x0, x1, top, ops, mat, T, tile = 1.2) { const d = 0.35; let cx = x0;
  const mk = (a, b, y0, y1) => { if (b - a < 0.005 || y1 - y0 < 0.005) return; const m = T ? tbox(b - a, y1 - y0, d, T, tile, (a + b) / 2, (y0 + y1) / 2, -d / 2, p, mat) : box(b - a, y1 - y0, d, mat, (a + b) / 2, (y0 + y1) / 2, -d / 2, p, 0.008); m.userData.noInk = true; return m; };
  for (const [a, b, y0, y1] of ops) { mk(cx, a, 0, top); mk(a, b, 0, y0); mk(a, b, y1, top); cx = b; } mk(cx, x1, 0, top); }
// a lit interior behind an opening: back wall (painted, glowing), a floor and a lit ceiling
function interior(p, a, b, y0, y1, tex, { depth = 1.7, k = 0.95, floorC = '#d8ccb8' } = {}) { const w = b - a + 0.9, h = y1 - y0 + 0.6, cx = (a + b) / 2;
  const back = noCheck(plane(w, h, std('#ffffff', { map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: k, roughness: 0.9 }), cx, (y0 + y1) / 2, -depth, p)); back.material.userData.glowK = k; GLOWS.push(back.material);
  const fl = noCheck(plane(w, depth, std(floorC, { roughness: 0.6, emissive: floorC, emissiveIntensity: 0.25 }), cx, y0 - 0.02, -depth / 2 - 0.1, p)); fl.rotation.x = -P / 2;
  const ce = noCheck(plane(w, depth, glowMat('#fff6e4', 0.9), cx, y1 + 0.04, -depth / 2 - 0.1, p)); ce.rotation.x = P / 2; return back; }
// glass + a slim metal frame in an opening (glass at z -0.16)
function glazing(p, a, b, y0, y1, frameM, { bars = 1, sill = true } = {}) { const cx = (a + b) / 2, w = b - a, h = y1 - y0, z = -0.16;
  noCheck(plane(w, h, M.glass, cx, (y0 + y1) / 2, z, p));
  for (const [ww, hh, x, y] of [[w, 0.06, cx, y1 - 0.03], [w, 0.07, cx, y0 + 0.035], [0.06, h, a + 0.03, (y0 + y1) / 2], [0.06, h, b - 0.03, (y0 + y1) / 2]]) box(ww, hh, 0.08, frameM, x, y, z, p, 0.008);
  for (let i = 1; i < bars + 1 && bars > 1; i++) box(0.05, h, 0.07, frameM, a + w * i / bars, (y0 + y1) / 2, z, p, 0.008);
  if (h > 1.8) box(w, 0.05, 0.07, frameM, cx, y0 + h * 0.78, z, p, 0.006);
  if (sill && y0 > 0.2) box(w + 0.1, 0.06, 0.16, M.sill, cx, y0 - 0.03, 0.0, p, 0.01); }
function glassDoor(p, a, b, y1, frameM, tex) { const w = b - a, cx = (a + b) / 2; interior(p, a, b, SW, y1, tex, { depth: 2.0 });
  noInk(box(w + 0.02, SW, 0.4, M.sill, cx, SW / 2, -0.15, p, 0.005));
  for (const s of [-1, 1]) { const L = grp(p, cx + s * w / 4, SW, -0.14); noCheck(plane(w / 2 - 0.08, y1 - SW - 0.1, M.glass, 0, (y1 - SW) / 2, 0, L));
    for (const [ww, hh, x, y] of [[w / 2, 0.1, 0, y1 - SW - 0.05], [w / 2, 0.16, 0, 0.08], [0.06, y1 - SW, -w / 4 + 0.03, (y1 - SW) / 2], [0.06, y1 - SW, w / 4 - 0.03, (y1 - SW) / 2]]) box(ww, hh, 0.06, frameM, x, y, 0, L, 0.006);
    rod([-s * (w / 4 - 0.12), 0.9, 0.06], [-s * (w / 4 - 0.12), 1.2, 0.06], 0.016, M.chrome, L, 8); } }
function awning(p, a, b, y, col, text, txtCol = '#ffffff', depth = 1.15) { const w = b - a, cx = (a + b) / 2, drop = 0.42;
  const tex = canvasTex(1024, 128, (x, W, H) => { x.fillStyle = col; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 6, W, 8); x.fillRect(0, H - 14, W, 8); if (text) ctext(x, text, W / 2, H / 2 + 3, W * 0.9, H * 0.58, txtCol); });
  const m = std('#ffffff', { map: tex, roughness: 0.6, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.22 }); m.userData.glowK = 0.22; GLOWS.push(m);
  const top = box(w, 0.04, Math.hypot(depth, drop), std(col, { roughness: 0.6 }), cx, y - drop / 2, depth / 2, p, 0.01); top.rotation.x = Math.atan2(drop, depth);
  const val = noInk(box(w, 0.36, 0.03, m, cx, y - drop - 0.17, depth, p, 0.005)); for (const s of [-1, 1]) box(0.03, 0.36, depth, std(col, { roughness: 0.6 }), cx + s * w / 2, y - drop - 0.1, depth / 2, p, 0.005);
  noShadow(noInk(plane(w - 0.2, 0.05, glowMat('#fff6dc', 1.8), cx, y - drop - 0.34, depth - 0.1, p))).rotation.x = P / 2; return val; }
function bladeSign(p, x, y, text, bg, neonC, { h = 1.6, d = 0.8, vertical = true } = {}) { const g = grp(p, x, y, 0); box(0.1, 0.1, 0.5, M.iron, 0, h / 2 - 0.1, 0.25, g, 0.01); box(0.14, h, d, std(bg, { roughness: 0.5 }), 0, 0, 0.45 + d / 2, g, 0.02);
  const T = vertical ? neonTex(text.split('').map((ch, i, a) => ({ t: ch, y: (i + 0.5) / a.length, s: 0.8 / a.length, w: 0.8, c: neonC })), 256, 512) : neonTex([{ t: text, y: 0.5, s: 0.5, c: neonC }], 512, 256);
  for (const s of [-1, 1]) neonPlane(g, T, d * 0.9, h * 0.92, s * 0.075, 0, 0.45 + d / 2, 1.5, s * P / 2); halo(g, 0, 0, 0.45 + d / 2, neonC, h * 1.3, 0.22); return g; }
function cornice(p, x0, x1, y, mat, dent = true) { const w = x1 - x0, cx = (x0 + x1) / 2; box(w + 0.4, 0.22, 0.65, mat, cx, y + 0.35, 0.18, p, 0.02); box(w + 0.2, 0.35, 0.4, mat, cx, y + 0.08, 0.1, p, 0.02);
  if (dent) { const geos = []; for (let X = x0 + 0.1; X < x1 - 0.05; X += 0.32) geos.push(boxG(0.14, 0.14, 0.12, X, y + 0.18, 0.36)); merged(geos, mat, p); } }
// generic upper building (x0..x1, height h) above a storefront: body back 14 m, world-tiled facade on front and sides
function building(p, x0, x1, h, sty, seed, { lit = 1, fire = false, tower = false, water = false } = {}) { const w = x1 - x0, cx = (x0 + x1) / 2, F = facadeTex(sty, seed % 3), D = 14;
  const key = sty + (seed % 3); if (!M.fac[key]) { M.fac[key] = std('#ffffff', { map: F.map, emissiveMap: F.emissiveMap, emissive: '#ffffff', emissiveIntensity: 1.0, roughness: 0.75 }); M.fac[key].userData.glowK = 1.0; GLOWS.push(M.fac[key]); }
  const fm = M.fac[key], roof = M.roof; const g = new THREE.BoxGeometry(w, h - STORE, D); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal; const uo = Math.floor(seed * 7.3 % 4) * 0.25;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i) + cx, py = pos.getY(i) + (h - STORE) / 2, pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, px / 8, pz / 8); else if (nx > 0.5) uv.setXY(i, pz / 8 + uo, py / 12); else uv.setXY(i, (px - x0) / 8 + uo, py / 12); }
  const m = add(new THREE.Mesh(g, [fm, fm, roof, roof, fm, fm]), cx, (STORE + h) / 2, -D / 2, p); m.userData.noInk = true; m.castShadow = false;
  box(w, STORE, D - 2.3, M.dark, cx, STORE / 2, -D / 2 - 1.15, p, 0).userData.noInk = true;
  const trim = M.trim[sty] || (M.trim[sty] = std(FSTY[sty].trim, { roughness: 0.6 })); const n0 = p.children.length; box(w, 0.28, 0.3, trim, cx, STORE + 0.06, 0.1, p, 0.01); cornice(p, x0, x1, h - 0.3, trim, Math.abs(cx) < 40); if (Math.abs(cx) > 40) for (let i = n0; i < p.children.length; i++) noInk(p.children[i]);
  if (fire) fireEscape(p, cx, Math.min(w - 1, 5.2), Math.floor((h - STORE - 1) / 3), uo);
  if (water) waterTower(p, cx + (seed % 2 ? 2 : -2), h + 0.4, -D * 0.5, seed);
  return m; }
// black iron fire escape: a landing per floor (floors from STORE), railings, zig-zag stairs, one merged mesh
function fireEscape(p, cx, w, floors, uo) { const geos = []; const z0 = 0.02, d = 0.95;
  for (let f = 0; f < floors; f++) { const y = STORE + 3 * f + 0.15; geos.push(boxG(w, 0.05, d, cx, y, z0 + d / 2)); geos.push(boxG(w, 0.04, 0.04, cx, y + 0.95, z0 + d)); geos.push(boxG(w, 0.03, 0.03, cx, y + 0.5, z0 + d));
    for (const s of [-1, 1]) { geos.push(boxG(0.04, 0.04, d, cx + s * w / 2, y + 0.95, z0 + d / 2)); }
    for (let X = cx - w / 2; X <= cx + w / 2 + 1e-3; X += w / 10) geos.push(boxG(0.025, 0.95, 0.025, X, y + 0.47, z0 + d));
    for (const s of [-1, 1]) geos.push(boxG(0.025, 0.95, 0.025, cx + s * w / 2, y + 0.47, z0 + 0.05));
    // brackets
    for (const s of [-1, 1]) geos.push(segGeo(V3(cx + s * (w / 2 - 0.2), y - 0.6, z0), V3(cx + s * (w / 2 - 0.2), y, z0 + d * 0.8), 0.025, 0.025, 4));
    if (f < floors - 1) { const dir = f % 2 ? 1 : -1, xa = cx + dir * w * 0.35, xb = cx - dir * w * 0.1, ya = y + 0.03, yb = y + 3.0, zz = z0 + d * 0.55;
      for (const dz of [-0.3, 0.3]) geos.push(segGeo(V3(xa, ya, zz + dz), V3(xb, yb, zz + dz), 0.03, 0.03, 4)); for (let i = 1; i < 12; i++) { const u = i / 12; geos.push(boxG(0.12, 0.02, 0.6, xa + (xb - xa) * u, ya + (yb - ya) * u, zz)); }
      geos.push(segGeo(V3(xa, ya + 0.9, zz + 0.32), V3(xb, yb + 0.9, zz + 0.32), 0.018, 0.018, 4)); } }
  const m = merged(geos, M.iron, p); m.userData.noInk = true; return m; }
function waterTower(p, x, y, z, seed) { const g = grp(p, x, y, z), wood = std('#9a6a44', { roughness: 0.85 });
  const tex = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#9a6a44'; c.fillRect(0, 0, W, H); for (let i = 0; i < W; i += 10) { c.fillStyle = shade('#9a6a44', 0.8 + ((i * 7) % 5) * 0.08); c.fillRect(i, 0, 8, H); } c.fillStyle = '#3a3a40'; for (const yy of [0.2, 0.5, 0.8]) c.fillRect(0, H * yy, W, 4); });
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(3, 1);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) cyl(0.07, 0.07, 2.4, M.iron, a * 1.1, 1.2, b * 1.1, g, 6);
  box(2.8, 0.12, 2.8, M.iron, 0, 2.4, 0, g, 0.01); cyl(1.4, 1.5, 3.0, std('#ffffff', { map: tex, roughness: 0.85 }), 0, 3.95, 0, g, 20); add(new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.1, 20), std('#4a4a52', { roughness: 0.7 })), 0, 6.0, 0, g); noInk(g); return g; }
// a generic shop (local x0..x1, wall face z 0)
const SHOPS = [['PIZZA', 'food'], ['NAILS', 'racks'], ['PHARMACY', 'shelves'], ['SHOES', 'racks'], ['CAFE', 'food'], ['DINER', 'food'], ['LAUNDROMAT', 'wash'], ['JEWELRY', 'racks'], ['BAGELS', 'food'],
  ['FLOWERS', 'racks'], ['OPTICAL', 'racks'], ['BARBER', 'racks'], ['SUSHI', 'food'], ['WINES', 'shelves'], ['BAKERY', 'food'], ['HARDWARE', 'shelves'], ['THAI FOOD', 'food'], ['DRY CLEANERS', 'racks'], ['DONUTS', 'food'], ['GIFTS', 'shelves']];
const PAINTS = ['#1e5a3a', '#3a1e5a', '#8a1a22', '#1a3a7a', '#24242c', '#8a5a1e', '#1e6a6a', '#5a1a4a'];
const NEONC = ['#ff3a8a', '#3ad8ff', '#ffd23a', '#7aff5a', '#ff7a2a', '#c86aff'];
function genericShop(p, x0, x1, seed, set) { const r = rng(seed), w = x1 - x0, [name, kind] = SHOPS[Math.floor(r() * SHOPS.length)], col = PAINTS[Math.floor(r() * PAINTS.length)], nc = NEONC[Math.floor(r() * NEONC.length)];
  const wall = M.paint[col] || (M.paint[col] = std(col, { roughness: 0.5 })); const dw = 1.1, left = r() < 0.5, dx = left ? x0 + 0.45 : x1 - 0.45 - dw;
  const wa = left ? dx + dw + 0.3 : x0 + 0.4, wb = left ? x1 - 0.4 : dx - 0.3; const ops = left ? [[dx, dx + dw, 0, 2.8], [wa, wb, 0.6, 3.1]] : [[wa, wb, 0.6, 3.1], [dx, dx + dw, 0, 2.8]];
  openWall(p, x0, x1, STORE, ops, wall); const tex = interiorTex(kind, seed % 3); interior(p, wa, wb, 0.6, 3.1, tex); glazing(p, wa, wb, 0.6, 3.1, M.frame, { bars: wb - wa > 3 ? 2 : 1 }); glassDoor(p, dx, dx + dw, 2.8, M.frame, tex);
  const sb = M.sign[name] || (M.sign[name] = std('#ffffff', { map: signTex(name, col, '#ffffff'), emissive: '#ffffff', emissiveMap: null, roughness: 0.5 }));
  if (!sb.userData.glowK) { sb.emissiveMap = sb.map; sb.emissiveIntensity = 0.55; sb.userData.glowK = 0.55; GLOWS.push(sb); }
  const aw = r() < 0.5; if (aw) awning(p, x0 + 0.15, x1 - 0.15, 3.55, shade(col, 1.3), name); else { box(w - 0.3, 0.85, 0.12, wall, (x0 + x1) / 2, 3.75, 0.06, p, 0.01); noInk(plane(w - 0.5, 0.7, sb, (x0 + x1) / 2, 3.75, 0.125, p)); }
  if (r() < 0.6) { const t = M.neon[name + nc] || (M.neon[name + nc] = neonTex([{ t: r() < 0.5 ? 'OPEN' : name, y: 0.5, s: 0.5, c: nc }], 512, 192)); neonPlane(p, t, Math.min(1.5, wb - wa - 0.2), 0.56, (wa + wb) / 2, 2.55, -0.25, 1.5); }
  if (r() < 0.35 && w > 4) bladeSign(p, x1 - 0.3, 3.6, name.length < 7 ? name : 'OPEN', '#1a1a22', nc, { h: 1.3, d: 0.65 }); }
// far storefront: one painted plane (lit sign + windows)
function farShop(p, x0, x1, seed) { const r = rng(seed), [name] = SHOPS[Math.floor(r() * SHOPS.length)], col = PAINTS[Math.floor(r() * PAINTS.length)], key = 'far' + (seed % 9);
  if (!M.far[key]) { const t = canvasTex(512, 320, (x, W, H) => { x.fillStyle = col; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff2d0'); g.addColorStop(1, '#ffc070'); x.fillStyle = g; x.fillRect(40, 120, W * 0.55, 170); x.fillRect(W * 0.7, 130, 90, 190);
    x.fillStyle = 'rgba(120,60,30,.4)'; for (let i = 0; i < 6; i++) x.fillRect(50 + i * 44, 200, 30, 60); x.fillStyle = shade(col, 1.4); x.fillRect(10, 20, W - 20, 80); ctext(x, name, W / 2, 62, W * 0.8, 56, '#ffffff'); });
    M.far[key] = std('#ffffff', { map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.85, roughness: 0.7 }); M.far[key].userData.glowK = 0.85; GLOWS.push(M.far[key]); }
  noCheck(plane(x1 - x0, STORE, M.far[key], (x0 + x1) / 2, STORE / 2, 0.0, p)); }
// one city block of buildings along a side (local x from a to b), seeded; near = detailed shops
function block(p, a, b, seed, set, { minH = 14, maxH = 46, allFar = false } = {}) { const r = rng(seed); let x = a; const styles = Object.keys(FSTY);
  while (x < b - 3) { let w = 6 + Math.floor(r() * 8); if (b - x - w < 5) w = b - x; const x1 = Math.min(b, x + w), sty = styles[Math.floor(r() * styles.length)], far = allFar || Math.min(Math.abs(x), Math.abs(x1)) > 72;
    let h = minH + r() * (maxH - minH); if (r() < 0.12 && Math.abs(x) > 40) h = 70 + r() * 60; h = STORE + Math.round((h - STORE) / 3) * 3;
    building(p, x, x1, h, sty, Math.floor(r() * 1000), { fire: !far && r() < 0.35 && sty !== 'glass', water: r() < 0.3 && h < 40 });
    if (far) farShop(p, x, x1, Math.floor(r() * 1000)); else genericShop(p, x, x1, Math.floor(r() * 1000), set); x = x1; } }
// painted skyline backdrop (transparent above)
function skylineTex(seed = 9) { return canvasTex(4096, 1024, (x, W, H) => { const r = rng(seed); x.clearRect(0, 0, W, H);
  const layer = (n, hmin, hmax, col, litP, wmin = 60, wmax = 180) => { for (let i = 0; i < n; i++) { const bw = wmin + r() * (wmax - wmin), bx = r() * W, bh = hmin + r() * (hmax - hmin); x.fillStyle = col; x.fillRect(bx, H - bh, bw, bh);
    if (r() < 0.25) { x.beginPath(); x.moveTo(bx, H - bh); x.lineTo(bx + bw / 2, H - bh - bw * 0.6); x.lineTo(bx + bw, H - bh); x.fill(); } else if (r() < 0.3) { x.fillRect(bx + bw * 0.2, H - bh - bw * 0.3, bw * 0.6, bw * 0.3); x.fillRect(bx + bw * 0.45, H - bh - bw * 0.9, bw * 0.1, bw * 0.6); x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(bx + bw / 2, H - bh - bw * 0.9, 3, 0, 7); x.fill(); x.fillStyle = col; }
    for (let yy = H - bh + 10; yy < H - 6; yy += 14) for (let xx = bx + 6; xx < bx + bw - 8; xx += 12) if (r() < litP) { x.fillStyle = r() < 0.7 ? '#ffd890' : '#bfe0ff'; x.fillRect(xx, yy, 6, 7); } x.fillStyle = col; } };
  layer(90, 200, 520, '#3a3a7a', 0.18); layer(110, 120, 380, '#2c2c66', 0.26); layer(140, 60, 240, '#23235a', 0.32);
  // a slender spire tower and a stepped crown tower (generic)
  for (const [tx, th, col] of [[W * 0.32, 900, '#41418a'], [W * 0.71, 760, '#3a3a80']]) { x.fillStyle = col; x.fillRect(tx - 60, H - th, 120, th); x.fillRect(tx - 40, H - th - 60, 80, 60); x.fillRect(tx - 22, H - th - 110, 44, 50); x.fillRect(tx - 4, H - th - 200, 8, 90);
    x.fillStyle = '#ffffff'; x.fillRect(tx - 40, H - th - 60, 80, 6); for (let yy = H - th + 10; yy < H; yy += 14) for (let xx = tx - 54; xx < tx + 54; xx += 12) if (r() < 0.4) { x.fillStyle = '#ffe0a0'; x.fillRect(xx, yy, 6, 7); } x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(tx, H - th - 200, 5, 0, 7); x.fill(); } }); }

// ---------------- the ATM unit (local frame: wall face z 0, front +z; opening x0 +- 0.55, y 0.5 .. 2.42) ----------------
function atmUnit(p, x0, theme, i, set) { const A = grp(p, x0, 0, 0); A.name = 'atm' + i; const ud = A.userData; ud.theme = theme; ud.index = i;
  const st = M.steel, brand = std(theme.col, { roughness: 0.45 }), brandD = std(theme.col2, { roughness: 0.5 }), dk = std('#262830', { roughness: 0.45 }), blk = std('#0c0c10', { roughness: 0.25, metalness: 0.3 });
  box(1.1, 1.92, 0.06, brandD, 0, 1.46, -0.31, A, 0.005); for (const s of [-1, 1]) box(0.08, 2.0, 0.37, st, s * 0.59, 1.45, -0.16, A, 0.012);
  box(1.26, 0.08, 0.37, st, 0, 2.46, -0.16, A, 0.012); box(1.26, 0.07, 0.42, st, 0, 0.47, -0.13, A, 0.012);
  const hdr = liveScreen(1.06, 0.26, 512, 128, (x, W, H) => { const g2 = x.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, theme.col); g2.addColorStop(1, theme.col2); x.fillStyle = g2; x.fillRect(0, 0, W, H); x.fillStyle = theme.acc; x.fillRect(0, H - 12, W, 12);
    ctext(x, 'ATM', W * 0.27, H * 0.46, W * 0.4, 100, '#ffffff'); ctext(x, '24 HOURS', W * 0.71, H * 0.46, W * 0.42, 50, theme.acc); }); hdr.mesh.position.set(0, 2.27, -0.14); A.add(hdr.mesh);
  // body
  box(0.86, 1.46, 0.26, st, 0, 1.25, -0.13, A, 0.02); box(0.86, 0.06, 0.012, brand, 0, 0.64, 0.002, A, 0.004); box(0.86, 0.03, 0.012, std(theme.acc, { roughness: 0.4 }), 0, 0.6, 0.002, A, 0.004);
  noInk(plane(0.5, 0.1, std('#ffffff', { map: canvasTex(512, 100, (x, W, H) => { x.fillStyle = theme.col; x.fillRect(0, 0, W, H); ctext(x, theme.bank, W / 2, H / 2, W * 0.9, 56, '#ffffff'); }), roughness: 0.4 }), 0, 0.73, 0.004, A));
  // screen hood + tilted screen with function keys
  box(0.52, 0.045, 0.12, st, 0, 1.73, 0.05, A, 0.012); for (const s of [-1, 1]) box(0.045, 0.42, 0.11, st, s * 0.255, 1.52, 0.045, A, 0.012);
  const SG = grp(A, 0, 1.5, 0.0); SG.rotation.x = -0.2; box(0.48, 0.36, 0.03, blk, 0, 0, 0.0, SG, 0.008);
  const scr = liveScreen(0.36, 0.27, 640, 480, (x, W, H) => drawATM(x, W, H, { mode: 'insert', k: 0.3, ...theme })); scr.mesh.position.set(0, 0, 0.017); SG.add(scr.mesh); ud.screen = scr;
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) box(0.028, 0.026, 0.016, std('#b8bcc4', { roughness: 0.4, metalness: 0.4 }), s * 0.205, -0.09 + j * 0.06, 0.02, SG, 0.005);
  // camera lens dome above the screen (+ tiny red LED)
  box(0.1, 0.06, 0.012, dk, 0, 1.8, 0.002, A, 0.006); const dome = sph(0.022, blk, 0, 1.8, 0.01, A, 14, 10); dome.scale.z = 0.7; noInk(sph(0.006, glowMat('#ff2a2a', 2.0), 0.038, 1.8, 0.01, A, 8, 6));
  // card reader (lit throat) and receipt slot
  box(0.11, 0.14, 0.06, dk, 0.31, 1.27, 0.03, A, 0.015); const cl = glowMat('#3aff8a', 1.8); noInk(box(0.08, 0.016, 0.014, cl, 0.31, 1.29, 0.062, A, 0.004)); box(0.07, 0.006, 0.01, blk, 0.31, 1.29, 0.07, A, 0.002); ud.cardLight = cl;
  noInk(plane(0.07, 0.045, std('#ffffff', { map: canvasTex(128, 80, (c, W, H) => { c.fillStyle = '#ffffff'; rr(c, 4, 4, W - 8, H - 8, 8); c.fill(); c.fillStyle = '#e8b83a'; c.fillRect(18, 22, 26, 20); c.fillStyle = theme.col; c.fillRect(4, 54, W - 8, 10); }), roughness: 0.4 }), 0.31, 1.2, 0.061, A));
  box(0.11, 0.025, 0.014, blk, -0.31, 1.28, 0.006, A, 0.004); noInk(plane(0.05, 0.04, std('#f8f6f0', { roughness: 0.8 }), -0.31, 1.255, 0.016, A));
  // keypad shelf (tilted toward the user), 12 number keys + CANCEL / CLEAR / ENTER
  const KP = grp(A, -0.02, 1.13, 0.0); KP.rotation.x = 0.42; box(0.66, 0.05, 0.3, st, 0.02, -0.025, 0.15, KP, 0.015); box(0.27, 0.012, 0.21, dk, -0.01, 0.003, 0.14, KP, 0.004);
  const keyM = std('#dcdfe6', { roughness: 0.35, metalness: 0.3 }), kc = ['#e8302a', '#ffd21a', '#2ab84a'].map(c => std(c, { roughness: 0.4 }));
  const KX = (c) => c < 3 ? -0.1 + c * 0.05 : 0.075, KZ = (r) => 0.065 + r * 0.045;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { if (c === 3 && r === 3) continue; box(c === 3 ? 0.06 : 0.04, 0.014, 0.034, c === 3 ? kc[r] : keyM, KX(c), 0.01, KZ(r), KP, 0.005); }
  const lab = canvasTex(256, 206, (x, W, H) => { x.clearRect(0, 0, W, H); const L = [['1', '2', '3', 'CANCEL'], ['4', '5', '6', 'CLEAR'], ['7', '8', '9', 'ENTER'], ['*', '0', '#', '']];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const u = (KX(c) + 0.125) / 0.25 * W, v = (KZ(r) - 0.035) / 0.2 * H; if (c < 3) ctext(x, L[r][c], u, v, 40, 34, '#1a1a22'); else if (L[r][c]) ctext(x, L[r][c], u, v, 56, 14, '#ffffff'); } });
  const lp = noCheck(plane(0.25, 0.2, new THREE.MeshStandardMaterial({ map: lab, transparent: true, roughness: 0.5 }), 0, 0.0175, 0.135, KP)); lp.rotation.x = -P / 2;
  // privacy wings
  for (const s of [-1, 1]) box(0.03, 0.62, 0.16, st, s * 0.42, 1.42, 0.08, A, 0.01);
  // the cash slot (lit bezel) with a dispensable stack: ud.cash(k) 0 hidden .. 1 fully presented
  const CY = 0.84; const bez = glowMat('#c8ffe8', 1.3); for (const [w, h, x, y] of [[0.32, 0.016, 0, CY + 0.032], [0.32, 0.016, 0, CY - 0.032], [0.016, 0.08, -0.152, CY], [0.016, 0.08, 0.152, CY]]) noInk(box(w, h, 0.018, bez, x, y, 0.012, A, 0.004));
  box(0.29, 0.05, 0.012, blk, 0, CY, 0.004, A, 0.003);
  const CS = grp(A, 0, CY - 0.012, 0); const stack = makeCash(THREE, { h: 0.022, band: false }); CS.add(stack); ud.cashStack = CS;
  ud.cash = (k) => { k = clamp01(k); CS.position.z = -0.04 + k * 0.095; CS.visible = k > 0.01; stack.children[stack.children.length - 1].rotation.y = 0.06 + k * 0.08; }; ud.cash(0);
  pointLight(set, '#eaf2ff', 1.6, 3.4, 0, 2.05, 0.55, A, 'fixed');
  // a CCTV camera on a bracket above, aimed down at the user
  const CC = grp(A, -0.74, 2.5, 0.0); box(0.06, 0.06, 0.12, dk, 0, 0, 0.06, CC, 0.01); const hous = grp(CC, 0, -0.04, 0.12); hous.rotation.set(0.6, 0.55, 0, 'YXZ');
  box(0.11, 0.1, 0.26, std('#f2f2f4', { roughness: 0.4 }), 0, 0, 0.06, hous, 0.02); box(0.13, 0.015, 0.3, std('#f2f2f4', { roughness: 0.4 }), 0, 0.06, 0.07, hous, 0.005); cyl(0.035, 0.035, 0.02, blk, 0, 0, 0.19, hous, 12).rotation.x = P / 2;
  noInk(sph(0.006, glowMat('#ff2a2a', 2.0), 0.035, -0.03, 0.19, hous, 8, 6));
  ud.stand = [x0, SW, ZF + 0.85, P]; return A; }

// ---------------- the builder ----------------
// SET LAYOUT (set-local, metres; avenue along x, the hero ATM side is north, -z):
//   north facade z -6.0 (ZF), north sidewalk z -6.0 .. -1.4 (top y 0.15), road z -1.4 .. 13.6 (4 lanes), south sidewalk 13.6 .. 17.6,
//   south facade z 17.6. Cross street (with crosswalks, signals) at x -27.5 .. -20.5. Hero block x -18 .. 22:
//   x -18 .. -10 VELVET LOUNGE bar (purple brick, big pink/cyan neon wall = the photo wall, red door, BAR blade sign)
//   x -10 .. -2.4 KESTREL BANK (pale granite, blue sign band): ATM 0 at x -7.6, ATM 1 at x -5.0, glass doors x -4.15 .. -2.85
//   x -2.4 .. 4.4 DELI GROCERY bodega (red front, yellow awning, lightbox sign, neon OPEN / COLD BEER / LOTTO / ATM, flowers): ATM 2 at x 2.9
//   x 4.4 .. 12 ALDER SAVINGS (cream limestone, orange-red band): ATM 3 at x 7.4, doors x 10.15 .. 11.45
//   x 12 .. 22 generic shops; subway stair in the sidewalk x 14.4 .. 17.6, z -3.6 .. -2.2
export function buildStreet(THREE_, set) { THREE = THREE_; LIGHTS.length = 0; GLOWS.length = 0;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'street'; const U = g.userData; U.steam = []; U.atms = [];
  const T = { asphalt: asphaltTex(3), walk: sidewalkTex(41), granA: graniteTex('#d4d0d8', 42), granB: graniteTex('#e8dcc4', 43), brick: brickTex(21) };
  M = { chrome: std('#d8dce4', { metalness: 0.85, roughness: 0.2 }), black: std('#16161c', { roughness: 0.6 }), brass: std('#e0b040', { metalness: 0.8, roughness: 0.3 }),
    steel: std('#c8ccd4', { metalness: 0.35, roughness: 0.32 }), pole: std('#7a8494', { metalness: 0.45, roughness: 0.42 }), poleD: std('#4a5260', { metalness: 0.4, roughness: 0.5 }),
    iron: std('#1c1c22', { roughness: 0.55, metalness: 0.3 }), subG: std('#2a6a3a', { roughness: 0.45 }), bark: std('#5a4a44', { roughness: 0.9 }), frame: std('#2a2c34', { roughness: 0.4, metalness: 0.4 }),
    bronze: std('#8a6a3a', { roughness: 0.35, metalness: 0.6 }), sill: std('#c8c4bc', { roughness: 0.6 }), dark: std('#2a2a34', { roughness: 0.8 }), roof: std('#4a4a56', { roughness: 0.9 }),
    glass: glassMat(0.12, '#cfe6ff'), tint: glassMat(0.82, '#1a2440'), haloTex: haloSoft(), puff: puffTex(), fac: {}, paint: {}, sign: {}, neon: {}, far: {}, trim: {} };
  M.tint.depthWrite = true;
  const tipsAll = [];

  // ================= ground =================
  { const base = noCheck(plane(1400, 1400, std('#2a2a36', { roughness: 0.9 }), 0, -0.03, 0, g)); base.rotation.x = -P / 2;
    for (const k of ['map', 'normalMap']) T.asphalt[k].repeat.set(460 / 7, 15 / 7);
    const road = noCheck(add(new THREE.Mesh(new THREE.PlaneGeometry(460, 15), texM(T.asphalt, { roughness: 0.38, metalness: 0.1, color: '#b4b4cc' })), 0, 0.0, (ZC + ZS) / 2, g)); road.rotation.x = -P / 2;
    const cross = noCheck(add(new THREE.Mesh(new THREE.PlaneGeometry(7, 400), texM(T.asphalt, { roughness: 0.38, metalness: 0.1, color: '#b4b4cc' })), (XS0 + XS1) / 2, 0.002, 0, g)); cross.rotation.x = -P / 2;
    const walk = (x0, x1, z0, z1) => { if (x1 - x0 < 0.01) return; const m = tbox(x1 - x0, SW, z1 - z0, T.walk, 3.0, (x0 + x1) / 2, SW / 2, (z0 + z1) / 2, g, { roughness: 0.72 }); m.userData.noInk = true; m.castShadow = false; return m; };
    const curb = (x0, x1, z) => noInk(box(x1 - x0, SW + 0.01, 0.24, M.sill, (x0 + x1) / 2, SW / 2, z, g, 0.02)).castShadow = false;
    // north sidewalk (subway hole), south sidewalk; cross-street sidewalks
    walk(XA0, XS0, ZF, ZC); walk(XS1, 14.4, ZF, ZC); walk(14.4, 17.6, ZF, -3.6); walk(14.4, 17.6, -2.2, ZC); walk(17.6, XA1, ZF, ZC);
    walk(XA0, XS0, ZS, ZSF); walk(XS1, XA1, ZS, ZSF); walk(-30, XS0, -200, ZF); walk(XS1, -18, -200, ZF); walk(-30, XS0, ZSF, 200); walk(XS1, -18, ZSF, 200);
    curb(XA0, XS0, ZC + 0.12); curb(XS1, XA1, ZC + 0.12); curb(XA0, XS0, ZS - 0.12); curb(XS1, XA1, ZS - 0.12);
    // lane dashes, crosswalks, stop bars, manholes
    const dash = []; for (const zz of [2.35, 6.1, 9.85]) for (let X = XA0; X < XA1; X += 12) { if (X > XS0 - 4 && X < XS1 + 1) continue; dash.push(boxG(3.0, 0.01, 0.14, X, 0.006, zz)); }
    for (let zz = ZC + 0.7; zz < ZS - 0.5; zz += 1.1) { dash.push(boxG(2.6, 0.012, 0.55, XS1 + 1.6, 0.007, zz)); dash.push(boxG(2.6, 0.012, 0.55, XS0 - 1.6, 0.007, zz)); }
    for (let X = XS0 + 0.6; X < XS1 - 0.4; X += 1.1) { dash.push(boxG(0.55, 0.012, 2.6, X, 0.007, ZC - 1.6 - 0.3)); dash.push(boxG(0.55, 0.012, 2.6, X, 0.007, ZS + 1.9)); }
    dash.push(boxG(0.35, 0.012, (ZS - ZC) / 2 - 0.3, XS1 + 3.4, 0.007, ZC + (ZS - ZC) / 4));
    noCheck(merged(dash, std('#f4f2ec', { roughness: 0.5, emissive: '#f4f2ec', emissiveIntensity: 0.08 }), g));
    const mh = canvasTex(256, 256, (c, W) => { c.fillStyle = '#4a4a52'; c.beginPath(); c.arc(W / 2, W / 2, W / 2 - 2, 0, 7); c.fill(); c.strokeStyle = '#2a2a30'; c.lineWidth = 6; for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(W / 2, W / 2, i * 26, 0, 7); c.stroke(); } for (let a = 0; a < 8; a++) { c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + Math.cos(a * P / 4) * 120, W / 2 + Math.sin(a * P / 4) * 120); c.stroke(); } });
    for (const [x, z] of [[-11, 4.5], [9, 8.6], [-40, 6.1]]) { const m = noCheck(plane(0.75, 0.75, new THREE.MeshStandardMaterial({ map: mh, transparent: true, roughness: 0.4, metalness: 0.4 }), x, 0.011, z, g)); m.rotation.x = -P / 2; } }

  // ================= hero block (north side, local frame at the facade) =================
  const HB = grp(g, 0, 0, ZF);
  // --- VELVET LOUNGE (x -18 .. -10): the photo wall
  { const bm = texM(T.brick, { roughness: 0.8, color: '#9a7ab8' }); const ops = [[-17.5, -15.3, 0.7, 2.9], [-11.25, -10.25, 0, 2.6]];
    let cx = -18; for (const [a, b, y0, y1] of ops) { for (const [p0, p1, q0, q1] of [[cx, a, 0, STORE], [a, b, 0, y0], [a, b, y1, STORE]]) if (p1 - p0 > 0.01 && q1 - q0 > 0.01) { const m = tbox(p1 - p0, q1 - q0, 0.35, T.brick, 1.0, (p0 + p1) / 2, (q0 + q1) / 2, -0.175, HB, { roughness: 0.8, color: '#a888c8' }); m.userData.noInk = true; } cx = b; }
    { const m = tbox(-10 - cx, STORE, 0.35, T.brick, 1.0, (cx - 10) / 2, STORE / 2, -0.175, HB, { roughness: 0.8, color: '#a888c8' }); m.userData.noInk = true; }
    const amber = canvasTex(256, 256, (x, W, H) => { const g2 = x.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, '#ffb060'); g2.addColorStop(1, '#c8403a'); x.fillStyle = g2; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(80,20,20,.35)'; for (let y = 0; y < H; y += 14) x.fillRect(0, y, W, 6); });
    interior(HB, -17.5, -15.3, 0.7, 2.9, amber, { k: 1.0, floorC: '#6a2a2a' }); glazing(HB, -17.5, -15.3, 0.7, 2.9, M.iron);
    neonPlane(HB, neonTex([{ t: 'COCKTAILS', y: 0.78, s: 0.2, c: '#3ad8ff' }, { draw: (x, W, H) => { x.lineJoin = 'round'; x.lineCap = 'round'; for (const [c, w, b] of [['#ff3a9a', 18, 22], ['#ffffff', 5, 0]]) { x.shadowColor = '#ff3a9a'; x.shadowBlur = b; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(W * 0.36, H * 0.2); x.lineTo(W * 0.64, H * 0.2); x.lineTo(W * 0.5, H * 0.44); x.closePath(); x.moveTo(W * 0.5, H * 0.44); x.lineTo(W * 0.5, H * 0.6); x.moveTo(W * 0.42, H * 0.62); x.lineTo(W * 0.58, H * 0.62); x.stroke(); }
      x.shadowBlur = 16; x.fillStyle = '#7aff5a'; x.beginPath(); x.arc(W * 0.56, H * 0.27, 12, 0, 7); x.fill(); x.shadowBlur = 0; } }], 512, 512), 1.9, 1.9, -16.4, 1.8, -0.22, 1.5);
    // the big neon wall (x -15 .. -11.5): VELVET (script-ish) / LOUNGE, a crown, stars, a frame
    const wallNeon = neonTex([{ t: 'Velvet', y: 0.3, s: 0.3, c: '#ff4ab8' }, { t: 'LOUNGE', y: 0.62, s: 0.3, c: '#3ae0ff', core: '#eaffff' }, { t: 'OPEN LATE', y: 0.86, s: 0.11, c: '#ffd23a', w: 0.5 },
      { draw: (x, W, H) => { x.lineJoin = 'round'; for (const [c, w, b] of [['#ffd23a', 14, 20], ['#fffbe0', 4, 0]]) { x.shadowColor = '#ffd23a'; x.shadowBlur = b; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); const cx2 = W * 0.5, y0 = H * 0.1; x.moveTo(cx2 - 70, y0 + 50); x.lineTo(cx2 - 70, y0); x.lineTo(cx2 - 35, y0 + 28); x.lineTo(cx2, y0 - 10); x.lineTo(cx2 + 35, y0 + 28); x.lineTo(cx2 + 70, y0); x.lineTo(cx2 + 70, y0 + 50); x.closePath(); x.stroke(); }
        for (const [sx, sy] of [[0.1, 0.25], [0.9, 0.3], [0.12, 0.8], [0.88, 0.78]]) { x.shadowColor = '#ff4ab8'; x.shadowBlur = 18; x.fillStyle = '#ffd0f0'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * P * 2 - P / 2, rr2 = i % 2 ? 10 : 24; x.lineTo(W * sx + Math.cos(a) * rr2, H * sy + Math.sin(a) * rr2); } x.fill(); } x.shadowBlur = 0; } }], 1024, 640, '#c86aff');
    neonPlane(HB, wallNeon, 3.4, 2.12, -13.25, 2.95, 0.03, 1.7); halo(HB, -13.25, 3.0, 0.2, '#ff5ac8', 5.2, 0.16);
    // red door + BAR neon + blade sign + a velvet rope stand
    box(0.92, 2.5, 0.06, std('#b8182a', { roughness: 0.4 }), -10.75, 1.25, -0.25, HB, 0.02); rod([-10.45, 1.1, -0.2], [-10.45, 1.4, -0.2], 0.016, M.brass, HB, 8);
    neonPlane(HB, neonTex([{ t: 'BAR', y: 0.5, s: 0.62, c: '#ff3a3a' }], 512, 256), 0.9, 0.45, -10.75, 3.0, 0.03, 1.8); bladeSign(HB, -10.15, 3.5, 'BAR', '#1a1022', '#ff4ab8', { h: 1.4, d: 0.7 });
    cornice(HB, -18, -10, STORE - 0.35, std('#3a2a4a', { roughness: 0.6 }), false);
    pointLight(set, '#ff6ac8', 4.0, 7, -13.3, 2.6, 1.1, HB, 'fixed'); }
  // --- banks
  const bank = (x0, x1, ops, T_, col, theme, name, doors, atms, interiorK) => { openWall(HB, x0, x1, STORE, ops, { roughness: 0.4, color: col }, T_, 1.6);
    for (const [a, b, y0, y1, kind] of ops) { if (kind === 'win') { interior(HB, a, b, y0, y1, interiorTex('bank', interiorK)); glazing(HB, a, b, y0, y1, M.bronze); } if (kind === 'door') { glassDoor(HB, a, b, y1, M.bronze, interiorTex('bank', interiorK + 1)); noInk(box(b - a + 0.1, 0.06, 0.08, M.bronze, (a + b) / 2, y1 + 0.03, -0.12, HB, 0.01)); } }
    const band = box(x1 - x0 - 0.2, 0.92, 0.16, std(theme.col, { roughness: 0.4 }), (x0 + x1) / 2, 3.83, 0.08, HB, 0.02); band.userData.noInk = true;
    const lt = canvasTex(1024, 160, (x, W, H) => { x.clearRect(0, 0, W, H); x.shadowColor = '#ffffff'; x.shadowBlur = 18; otext(x, name, W / 2, H / 2 + 6, W * 0.8, H * 0.62, '#ffffff', theme.col2, 6); x.shadowBlur = 0; x.fillStyle = theme.acc; x.beginPath(); x.arc(W * 0.06, H / 2, 26, 0, 7); x.fill(); x.beginPath(); x.arc(W * 0.94, H / 2, 26, 0, 7); x.fill(); });
    neonPlane(HB, lt, x1 - x0 - 0.5, 0.75, (x0 + x1) / 2, 3.83, 0.165, 1.25);
    bladeSign(HB, x1 - 0.35, 3.2, 'ATM', theme.col2, '#ffffff', { h: 0.7, d: 0.9, vertical: false });
    noInk(box(x1 - x0, 0.3, 0.3, std(col, { roughness: 0.5 }), (x0 + x1) / 2, STORE - 0.15, 0.08, HB, 0.01));
    for (const i of atms) { const A = atmUnit(HB, ATM_X[i], ATM_THEMES[i], i, set); U.atms[i] = A; } };
  bank(-10, -2.4, [[-9.6, -8.35, 0.65, 3.1, 'win'], [-8.15, -7.05, 0.5, 2.5, 'atm'], [-6.75, -5.75, 0.65, 3.1, 'win'], [-5.55, -4.45, 0.5, 2.5, 'atm'], [-4.15, -2.85, 0, 3.1, 'door']], T.granA, '#e4e2ea', ATM_THEMES[0], 'KESTREL BANK', 1, [0, 1], 1);
  bank(4.4, 12, [[4.8, 6.6, 0.65, 3.1, 'win'], [6.85, 7.95, 0.5, 2.5, 'atm'], [8.2, 9.85, 0.65, 3.1, 'win'], [10.15, 11.45, 0, 3.1, 'door']], T.granB, '#f2e8d4', ATM_THEMES[3], 'ALDER SAVINGS', 1, [3], 2);
  pointLight(set, '#dfe8ff', 5.0, 9, -6.3, 2.6, 1.6, HB, 'fixed'); pointLight(set, '#ffe8d8', 4.5, 9, 8.2, 2.6, 1.6, HB, 'fixed');
  // --- DELI GROCERY bodega (x -2.4 .. 4.4)
  { const red = std('#b01a22', { roughness: 0.45 }); const ops = [[-2.05, 0.55, 0.55, 3.0], [0.75, 1.85, 0, 2.85], [2.35, 3.45, 0.5, 2.5]]; openWall(HB, -2.4, 4.4, STORE, ops, red);
    const bt = interiorTex('bodega', 1); interior(HB, -2.05, 0.55, 0.55, 3.0, bt, { k: 1.05 }); glazing(HB, -2.05, 0.55, 0.55, 3.0, M.frame, { bars: 2 }); glassDoor(HB, 0.75, 1.85, 2.85, M.frame, interiorTex('bodega', 2));
    awning(HB, -2.35, 2.05, 3.55, '#ffd21a', 'DELI  &  GROCERY', '#c4141e', 1.2);
    const lb = canvasTex(1024, 160, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#c4141e'; x.fillRect(0, 0, W, 16); x.fillRect(0, H - 16, W, 16); ctext(x, '24 HRS', W * 0.14, H / 2, W * 0.22, 74, '#1a4ac8'); ctext(x, 'DELI  GROCERY', W * 0.55, H / 2, W * 0.5, 86, '#c4141e'); ctext(x, 'ATM', W * 0.9, H / 2, W * 0.14, 74, '#1a9a3a'); });
    const lbm = std('#ffffff', { map: lb, emissiveMap: lb, emissive: '#ffffff', emissiveIntensity: 0.85, roughness: 0.4 }); lbm.userData.glowK = 0.85; GLOWS.push(lbm); noInk(box(6.6, 0.8, 0.2, lbm, 1.0, 4.05, 0.1, HB, 0.02));
    neonPlane(HB, neonTex([{ t: 'OPEN', y: 0.5, s: 0.5, c: '#ff2a3a' }], 512, 256, '#2a6aff'), 0.95, 0.48, -0.15, 2.55, -0.24, 1.7);
    neonPlane(HB, neonTex([{ t: 'COLD', y: 0.3, s: 0.36, c: '#3ac8ff' }, { t: 'BEER', y: 0.72, s: 0.4, c: '#ffd23a' }], 512, 384), 0.9, 0.68, -1.45, 2.4, -0.24, 1.6);
    neonPlane(HB, neonTex([{ t: 'LOTTO', y: 0.5, s: 0.55, c: '#ff4ab8' }], 512, 192), 0.85, 0.32, -0.75, 1.0, -0.24, 1.6);
    neonPlane(HB, neonTex([{ t: 'ATM', y: 0.5, s: 0.62, c: '#5aff6a' }], 512, 256, '#5aff6a'), 0.8, 0.4, 2.9, 2.95, 0.03, 1.8);
    U.atms[2] = atmUnit(HB, ATM_X[2], ATM_THEMES[2], 2, set);
    // flower stand under the window
    const FS = grp(HB, -0.75, 0, 0.0); box(2.4, 0.36, 0.5, std('#3a2a20', { roughness: 0.8 }), 0, SW + 0.18, 0.3, FS, 0.01); box(2.4, 0.3, 0.3, std('#3a2a20', { roughness: 0.8 }), 0, SW + 0.5, 0.15, FS, 0.01);
    const fl = {}, fr = rng(55); const fcols = ['#ff3a6a', '#ffd21a', '#ff7a1a', '#ffffff', '#c83aff', '#ff2a2a'];
    for (let i = 0; i < 9; i++) { const bx = -1.05 + i * 0.26, row = i % 2, bz = row ? 0.15 : 0.42, by = SW + (row ? 0.65 : 0.36); cyl(0.1, 0.08, 0.2, std(['#2a6ae8', '#e8e8f0', '#2ab84a'][i % 3], { roughness: 0.4 }), bx, by + 0.1, bz, FS, 12);
      const c = fcols[i % fcols.length]; (fl[c] = fl[c] || []); for (let k = 0; k < 16; k++) { const a = fr() * P * 2, rr2 = fr() * 0.11; const s = new THREE.IcosahedronGeometry(0.035 + fr() * 0.015, 0); s.translate(bx + Math.cos(a) * rr2, by + 0.25 + fr() * 0.16, bz + Math.sin(a) * rr2); fl[c].push(s); }
      const lv = []; for (let k = 0; k < 6; k++) { const a = fr() * P * 2; const s = new THREE.ConeGeometry(0.03, 0.16, 4); s.rotateZ((fr() - 0.5) * 0.8); s.translate(bx + Math.cos(a) * 0.08, by + 0.24, bz + Math.sin(a) * 0.08); lv.push(s); } merged(lv, std('#2a8a3a', { roughness: 0.7, flatShading: true }), FS); }
    for (const c in fl) merged(fl[c], std(c, { roughness: 0.6, flatShading: true, emissive: c, emissiveIntensity: 0.12 }), FS);
    pointLight(set, '#ffdca0', 4.0, 8, 0.6, 2.4, 1.6, HB, 'fixed'); }
  // --- buildings above the hero block, then generic shops x 12 .. 22 and the rest of the avenue
  building(HB, -18, -10, STORE + 15, 'brick', 4, { fire: true }); building(HB, -10, -2.4, STORE + 36, 'stone', 7); building(HB, -2.4, 4.4, STORE + 18, 'tan', 11, { fire: true, water: true }); building(HB, 4.4, 12, STORE + 27, 'white', 5);
  genericShop(HB, 12, 17, 901, set); building(HB, 12, 17, STORE + 12, 'brown', 13, { fire: true, water: true }); genericShop(HB, 17, 22, 907, set); building(HB, 17, 22, STORE + 21, 'green', 17);
  block(HB, 22, XA1, 31, set); block(HB, XA0, -30, 37, set);
  // corner faces at x -18 and x -30 along the cross street: storefronts turned 90 degrees
  const cornerWall = (x, z0, z1, dir, seed) => { const m = tbox(0.3, STORE, z1 - z0, T.brick, 1.0, x - dir * 0.15, STORE / 2, (z0 + z1) / 2, g, { roughness: 0.8, color: '#d0a898' }); m.userData.noInk = true;
    const fp = grp(g, x + dir * 0.012, 0, (z0 + z1) / 2, dir > 0 ? P / 2 : -P / 2); farShop(fp, -(z1 - z0) / 2 + 0.8, (z1 - z0) / 2 - 0.8, seed); };
  cornerWall(-18, ZF - 14, ZF - 0.36, -1, 911); cornerWall(-30, ZF - 14, ZF - 0.36, 1, 913); cornerWall(-18, ZSF + 0.36, ZSF + 14, -1, 915); cornerWall(-30, ZSF + 0.36, ZSF + 14, 1, 917);
  { const a = grp(g, -18, 0, ZF - 14, -P / 2); block(a, -180, 0, 51, set, { allFar: true }); const b = grp(g, -30, 0, ZF - 14, P / 2); block(b, 0, 180, 53, set, { allFar: true });
    const c = grp(g, -18, 0, ZSF + 14, -P / 2); block(c, 0, 170, 55, set, { allFar: true }); const d = grp(g, -30, 0, ZSF + 14, P / 2); block(d, -170, 0, 57, set, { allFar: true }); }
  // south side (local frame turned PI: local x = -world x)
  { const SB = grp(g, 0, 0, ZSF, P); block(SB, -XA1, -XS1 - 2.5, 41, set); block(SB, -XS0 + 2.5, -XA0, 43, set); }
  // far skyline cards (x = -330 down the avenue, x = +330 behind, north and south)
  { const sk = skylineTex(9), skm = new THREE.MeshBasicMaterial({ map: sk, transparent: true, fog: false, depthWrite: false, color: '#ffffff' });
    for (const [x, z, ry, w] of [[-330, 6, P / 2, 760], [330, 6, -P / 2, 760], [0, -330, 0, 760], [0, 340, P, 760]]) { const m = noCheck(plane(w, w * 0.25, skm, x, w * 0.125 - 2, z, g, ry)); m.renderOrder = -5; } }

  // ================= street furniture =================
  streetLight(g, -16.2, -1.85, set, { sign: [['BROADWAY', 0, 0.3], ['W 47 ST', P / 2, 0]] }); streetLight(g, -3.6, -1.85, set); streetLight(g, 9.8, -1.85, set); streetLight(g, 22.0, -1.85, set, { k: 0.8 });
  for (let X = -44; X > XA0; X -= 26) streetLight(g, X, -1.85, set, { light: false }); for (let X = 46; X < XA1; X += 26) streetLight(g, X, -1.85, set, { light: false });
  for (let X = -36; X < XA1; X += 26) if (X < XS0 - 2 || X > XS1 + 2) streetLight(g, X, ZS + 0.45, set, { dir: -1, light: Math.abs(X) < 20, k: 0.8 });
  signal(g, -19.0, -1.9, 0, set); signal(g, -19.0, ZS + 0.5, P, set); signal(g, -29.0, -1.9, 0, set);
  hydrant(g, -11.6, -2.0); newsBox(g, 4.6, -2.05, P, '#d8262a', 'THE DAILY'); newsBox(g, 5.2, -2.05, P, '#2a5ad8', 'CITY WEEKLY'); newsBox(g, 5.8, -2.05, P, '#ffd21a', 'FREE JOBS');
  trashCan(g, -17.3, -2.1); trashCan(g, 12.6, -2.1);
  for (const [x, h, s] of [[-8.6, 6.4, 3], [0.6, 6.0, 5], [10.8, 6.6, 7]]) { treeGuard(g, x, -2.3, set); bareTree(g, x, -2.3, h, s, tipsAll); }
  for (let X = -44; X > XA0 + 10; X -= 17) bareTree(g, X, -2.3, 6 + (X % 3), Math.abs(X), tipsAll); for (let X = 30; X < XA1 - 10; X += 17) bareTree(g, X, -2.3, 6 + (X % 3), X, tipsAll);
  for (let X = -12; X < XA1 - 10; X += 19) if (X < XS0 - 2 || X > XS1 + 2) bareTree(g, X, ZS + 0.9, 6.2, X + 500, tipsAll);
  { const sg = canvasTex(256, 320, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c4141e'; c.lineWidth = 12; c.strokeRect(8, 8, W - 16, H - 16); ctext(c, 'NO', W / 2, 70, W * 0.7, 66, '#c4141e'); ctext(c, 'STANDING', W / 2, 140, W * 0.8, 44, '#c4141e'); ctext(c, 'ANYTIME', W / 2, 200, W * 0.8, 40, '#c4141e');
      c.fillStyle = '#c4141e'; c.beginPath(); c.moveTo(60, 270); c.lineTo(180, 270); c.lineTo(180, 252); c.lineTo(214, 280); c.lineTo(180, 308); c.lineTo(180, 290); c.lineTo(60, 290); c.fill(); });
    const SP = grp(g, -1.6, 0, -1.8); cyl(0.03, 0.03, 3.0, M.pole, 0, SW + 1.5, 0, SP, 8); noInk(plane(0.32, 0.4, std('#ffffff', { map: sg, roughness: 0.4, side: THREE.DoubleSide }), 0, SW + 2.6, 0.035, SP)); }
  subway(g, 14.4, 17.6, -3.6, -2.2, set);
  for (const [x, z, rx, rz, c, o] of [[-13.3, -4.6, 3.2, 1.6, '#ff4ac0', 0.32], [-6.3, -4.7, 3.6, 1.5, '#6a9aff', 0.28], [0.0, -4.6, 3.2, 1.6, '#ffc040', 0.3], [8.2, -4.7, 3.6, 1.5, '#ff8a6a', 0.26], [16.0, -4.7, 3.0, 1.4, '#ffd890', 0.22],
    [-13.3, -0.6, 3.0, 1.2, '#ff4ac0', 0.14], [0.0, -0.6, 3.0, 1.2, '#ffc040', 0.14], [-6.3, -0.6, 3.4, 1.2, '#6a9aff', 0.12]]) pool(g, x, z, rx, rz, c, o, z < ZC ? SW + 0.006 : 0.016);
  // fairy lights on the street trees (one instanced mesh)
  { const geo = new THREE.SphereGeometry(0.03, 6, 4), mat = glowMat('#ffe2a0', 2.4); const im = new THREE.InstancedMesh(geo, mat, tipsAll.length); const m4 = new THREE.Matrix4();
    tipsAll.forEach((v, i) => { m4.makeTranslation(v.x, v.y, v.z); im.setMatrixAt(i, m4); }); im.userData.noInk = im.userData.noCheck = true; g.add(im); }

  // ================= traffic: yellow cabs, a few parked cars, steam =================
  cab(g, -6.2, 3.7, -P / 2, 1); cab(g, 3.2, 7.9, -P / 2, 2); cab(g, -22.5, 4.0, -P / 2, 3); cab(g, -38, 7.9, -P / 2, 4); cab(g, 30, 4.0, -P / 2, 5); cab(g, -60, 4.0, -P / 2, 6); cab(g, 14, 11.6, -P / 2, 7);
  sedan(g, -14.5, 12.0, -P / 2, { color: '#e8e8ee', plate: 'HKD 4410' }); sedan(g, 19.5, 12.0, -P / 2, { color: '#1a2a5a', plate: 'GRX 9123' }); sedan(g, -52, 12.0, -P / 2, { color: '#8a1a22', plate: 'JLN 2208' });
  steamVent(g, -1.0, 6.1, U, { chimney: true, n: 12, rise: 4.6, spread: 1.1 }); steamVent(g, -24.0, 9.0, U, { chimney: false, n: 7, rise: 4.0, spread: 0.8 }); steamVent(g, 26, 2.6, U, { chimney: true, n: 8, rise: 5, spread: 1 });

  // ---- props for the page: a backpack stuffed with cash (hidden), loose bills
  { const bp = makeBackpack(THREE, { full: 1 }); bp.position.set(ATM_X[1] + 0.55, SW, ZF + 0.95); bp.rotation.y = -0.4; bp.visible = false; g.add(bp); U.backpack = bp; }

  // ---- ink, big meshes cast no shadow
  ink(g, 0.009);
  g.traverse(m => { if (!m.isMesh || !m.geometry || m.userData.ink) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, sz = b.max.clone().sub(b.min).multiply(m.scale); if ([sz.x, sz.y, sz.z].filter(v => Math.abs(v) > 2.6).length >= 2) m.castShadow = false; });

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const loc = (o, v = V3(0, 0, 0)) => g.worldToLocal(o.localToWorld(v.clone())); const r3 = (v) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
  const scrC = U.atms.map(A => r3(loc(A.userData.screen.mesh))), scrN = U.atms.map(A => r3(loc(A.userData.screen.mesh, V3(0, 0, 1)).sub(loc(A.userData.screen.mesh)).normalize()));
  const slot = U.atms.map(A => r3(loc(A, V3(0, 0.84, 0.02))));
  U.anchors = { sidewalkY: SW, facadeZ: ZF, curbZ: ZC, roadY: 0, atmX: ATM_X,
    atmStand: ATM_X.map(x => [x, SW, ZF + 0.85, P]),                        // where a person stands to use each ATM, facing it (ry PI)
    atmStandOpen: ATM_X.map(x => [x + 0.12, SW, ZF + 0.9, P - 0.55]),       // same spot, body opened 0.55 rad toward +x (reads better side-on)
    atmStandSide: ATM_X.map(x => [x + 0.45, SW, ZF + 0.72, -P / 2 + 0.1]), // to the RIGHT of the ATM facing it side-on (for cams atm / cctv): face + screen both read
    atmStandSideL: ATM_X.map(x => [x - 0.45, SW, ZF + 0.72, P / 2 - 0.1]),  // the mirror, to the LEFT (for cam atmR)
    handsSide: { hl: [-0.5, 1.16, 0.42], hr: [-0.32, 1.05, 0.46] }, handsSideL: { hl: [0.32, 1.05, 0.46], hr: [0.5, 1.16, 0.42] },   // reach the keypad from atmStandSide / SideL
    atmLookout: ATM_X.map(x => [x - 1.1, SW, ZF + 1.35, 2.3]),             // a lookout to the left of the user, watching the street
    atmScreen: scrC, atmScreenNormal: scrN, cashSlot: slot, keypad: ATM_X.map(x => [x - 0.02, 1.2, ZF + 0.12]), cardSlot: ATM_X.map(x => [x + 0.31, 1.29, ZF + 0.07]),
    hands: { hl: [-0.14, 1.12, 0.5], hr: [0.16, 1.2, 0.52] },             // character-local hand targets that reach the keypad from atmStand
    walkway: { y: SW, z: -4.3, x0: -16, x1: 20 },
    walkPath: [[-15.5, SW, -4.3], [-10.0, SW, -4.25], [-6.3, SW, -4.35], [-1.2, SW, -4.3], [5.2, SW, -4.3], [10.0, SW, -4.25], [13.6, SW, -4.6]],
    walkLanes: [-4.3, -3.3],                                                // two parallel walking lines (z) 1 m apart
    photoSpot: [-13.3, SW, -5.05, 0], photoLine: [[-14.4, SW, -5.0, 0.15], [-13.3, SW, -5.15, 0], [-12.2, SW, -5.0, -0.15]],
    curbStand: [[-6.2, SW, -2.0, P / 2], [2.0, SW, -2.0, P / 2]], cabDoor: [-6.2, 0, 2.6, P], steam: [-1.0, 0, 6.1],
    subwayTop: [16.0, SW, -2.9, -P / 2], corner: [-17.6, SW, -2.6, -P / 2] };
  const atmCams = (i) => { const x0 = ATM_X[i], s = scrC[i], cs = slot[i];
    return { atm: { p: [x0 - 1.7, 1.66, ZF + 3.4], l: [x0 + 0.2, 1.42, ZF + 0.5], fov: 40 },               // 3/4 from the front-left: screen on the left, user (atmStandSide) on the right, face to camera
      atmR: { p: [x0 + 1.7, 1.66, ZF + 3.4], l: [x0 - 0.2, 1.42, ZF + 0.5], fov: 40 },                      // mirror: user at atmStandSideL
      atmScreen: { p: [x0 + 0.1, 1.62, ZF + 1.22], l: [x0, 1.2, ZF + 0.02], fov: 40 },                      // INSERT: screen + keypad + cash slot (hide the user)
      cash: { p: [x0 + 0.1, 0.99, ZF + 0.46], l: [x0, 0.84, ZF + 0.05], fov: 34 },                          // tight on the cash slot (ud.cash(k))
      cashHand: { p: [x0 - 0.9, 1.25, ZF + 1.55], l: [x0 + 0.05, 0.98, ZF + 0.2], fov: 36 },                // the slot + a hand reaching (user at atmStandOpen)
      cctv: { p: [x0 - 0.7, 2.4, ZF + 0.42], l: [x0 + 0.42, 1.0, ZF + 0.85], fov: 74 },                   // the ATM's CCTV: high, wide, looking down on the user
      face: { p: [x0 + 0.12, 1.55, ZF + 0.17], l: [x0 + 0.2, 1.74, ZF + 1.0], fov: 58 } };                        // from the screen side: the user's face lit by the screen
  };
  U.atmCams = atmCams;
  const C1 = atmCams(1);
  U.cams = {
    wide: { p: [12.5, 2.2, 3.2], l: [-12.0, 7.0, -2.2], fov: 62 },            // down the avenue from the road: ATM row on the right, towers, cabs, steam
    front: { p: [-3.0, 1.75, 5.6], l: [-3.0, 2.6, -6.0], fov: 58 },          // head-on across the road: bank + ATMs + bodega
    avenue: { p: [8.0, 1.35, 5.2], l: [-24.0, 3.2, 6.0], fov: 52 },           // low in the road: cabs, steam chimney, the avenue to the skyline
    walk: { p: [12.6, 1.62, -3.6], l: [-0.5, 1.45, -4.6], fov: 40 },          // along the sidewalk: people walk toward camera (+x) past the ATM row
    walkBack: { p: [-15.0, 1.62, -3.4], l: [0.0, 1.45, -4.6], fov: 40 },      // the same looking the other way (people walk toward camera, -x)
    crewPhoto: { p: [-13.3, 1.5, 0.6], l: [-13.3, 2.0, -6.0], fov: 44 },   // the crew against the neon wall (photoLine)
    corner: { p: [-21.0, 1.7, 3.2], l: [-10.0, 2.6, -4.6], fov: 50 },         // from the crosswalk: the neon bar, the bank, the ATM signs
    ...Object.fromEntries(Object.entries(C1)),                                 // atm, atmR, atmScreen, cash, cashHand, cctv, face for ATM 1
  };
  // tick: steam only (smooth, deterministic in t)
  U.tick = (t = 0) => { U.steam.forEach(S => tickSteam(S, t)); };
  U.tick(0);
  M = null;
  return g; }
export const buildLot = buildStreet;
