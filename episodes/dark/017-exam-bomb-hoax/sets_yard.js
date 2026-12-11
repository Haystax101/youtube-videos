// Set for dark story 017 "Exam bomb hoax" (007/009/011/013/014/015/016 sticky family): a bright, crisp, sunny winter
// morning on a (generic, logo-free) college quad, 16 Dec 2013. Snow on the lawns and roofs, bare trees and a few
// evergreens, herringbone-ish brick paths with granite curbs, lamp posts, benches, a wrought-iron fence and gate.
// HERO: EMERSON HALL, a grand red-brick and white-stone classical lecture hall facing +z. Front wall face z = -5.0,
// x -9..9; stone plinth to y 1.02 (the ground floor level); a four-column portico (x -4.3..4.3, platform z -5..-2.75,
// top y 1.02) up six steps (z -2.75..-0.95); entablature with the carved name panel "EMERSON HALL" on the frieze
// (y ~7.85, z -2.74), pediment with an oculus, hipped snowy roof with a white cupola. Double doors x -0.9..0.9,
// y 1.02..3.72 (hinges at x = +-0.9, swing out) into a lit vestibule with a red EXIT sign. FIRE ALARM (bell + strobe)
// right of the door at (1.85, 3.3, -5.0), a pull station below it at y 2.2.
// Around the quad: SEVER HALL (left, facade x = -11 facing +x), THAYER HALL (right, facade x = +12.5 facing -x), the
// SCIENCE CENTER (modern stepped concrete and glass, back left, beyond Emerson's left corner), a white church steeple
// behind Emerson, a painted backdrop of more campus and sky clouds. The fence and gate run along z = 16.
// EMERGENCY SCENE: police car A (-5.0, 1.8) and B (5.4, 4.6) with light bars, a BOMB SQUAD truck along x at z -1.4
// (x 4.7..11.7, side facing +z), POLICE LINE tape at z ~1.9 between posts and the two path lamps (x -3.6..4.0), a
// sawhorse barricade, traffic cones, a sniffer dog (German shepherd, POLICE K9 vest) on dogPath, an assembly sign.
// Builder adds one child Group to `set`; userData:
//   hallDoors(k): 0 shut .. 1 both leaves open ~100 deg (outward).   doorL / doorR: the leaf groups.
//   alarm(on, t): flashes the strobe (1 Hz, soft decay), rattles the bell hammer and drives a red point light.
//   police: [carA, carB] groups (each .userData.bar = the light bar group); flash(t, on = true): alternating red / blue
//     light-bar glow + coloured point lights at 1.5 Hz (gentle sine, no hard strobe); also pulses the truck's beacons.
//   truck: the bomb squad truck group.  tape: group of the tape + posts.  cones: group of cones.  barricade: group.
//   dog: the dog group (faces +z at rotation.y 0, feet at y 0); dogPose(t, o): o.mode 'walk' | 'sniff' | 'stand',
//     o.u 0..1 places it along anchors.dogPath (turned to walk start -> end), o.speed (walk cycle rate, default 1).
//   crowdProps: backpacks and the assembly sign. bikes: the bike rack group. windowBg: the painted backdrop liveScreen.
//   names: { emerson, sever, thayer, science } carved/lettered panel meshes.  anchors, cams.
// Exports: buildYard, drawCampus, drawCarved, LIGHTS, GLOWS.
// Units metres, y up, ground 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 / 014 / 015 / 016) ----------------
const P = Math.PI;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...o });
const texM = (T, o = {}) => std('#ffffff', { ...T, normalScale: new THREE.Vector2(0.9, 0.9), ...o });
function add(m, x = 0, y = 0, z = 0, p) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d, mat, x, y, z, p, r = 0.02) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat), x, y, z, p);
const cyl = (r1, r2, h, mat, x, y, z, p, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat), x, y, z, p);
const sph = (r, mat, x, y, z, p, ws = 18, hs = 12) => add(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat), x, y, z, p);
const plane = (w, h, mat, x, y, z, p, ry = 0) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), x, y, z, p); m.rotation.y = ry; m.castShadow = false; return m; };
function tbox(w, h, d, T, tile, x, y, z, p, o = {}) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + x) / tile, (pz + z) / tile); else if (nx > 0.5) uv.setXY(i, (pz + z) / tile, (py + y) / tile); else uv.setXY(i, (px + x) / tile, (py + y) / tile); }
  return add(new THREE.Mesh(g, texM(T, o)), x, y, z, p); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const ink = (g, w = 0.01) => { addInk(THREE, g, w); return g; };
const glowMat = (c, k = 1) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 }); m.userData.glowK = k; GLOWS.push(m); return m; };
const liveGlow = (c, k = 0.4, o = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.3, ...o });   // animated by U.* (not in GLOWS)
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }
const noInk = (o) => { o.traverse(m => (m.userData.noInk = true)); return o; };
const noShadow = (o) => { o.traverse(m => { m.castShadow = false; }); return o; };
function liveScreen(w, h, cw, chh, draw, lit = false) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mat = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.userData.noInk = true; mesh.userData.noCheck = true; mesh.receiveShadow = lit;
  return { canvas, ctx, tex, mesh, draw }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const fitText = (x, t, maxW, fs, wt = 800) => { x.font = `${wt} ${fs}px Poppins`; while (x.measureText(t).width > maxW && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px Poppins`; } return fs; };
const ctext = (x, t, cx, cy, maxW, fs, col, wt = 800) => { x.fillStyle = col; fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const otext = (x, t, cx, cy, maxW, fs, col, oc, ow, wt = 800) => { fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = oc; x.lineWidth = ow; x.strokeText(t, cx, cy); x.fillStyle = col; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// a catenary between two points (sag metres), n+1 points
const cat = (a, b, sag, n = 16) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push(V3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); } return out; };
// geometry helpers for merged meshes (fences, trees, spokes)
function segGeo(a, b, r0, r1 = r0, n = 6) { const d = b.clone().sub(a), L = Math.max(1e-4, d.length()); const g = new THREE.CylinderGeometry(r1, r0, L, n, 1); g.translate(0, L / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()); g.applyMatrix4(new THREE.Matrix4().compose(a, q, V3(1, 1, 1))); return g; }
function boxG(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z); return g; }
function coneG(r, h, x, y, z, n = 6) { const g = new THREE.ConeGeometry(r, h, n); g.translate(x, y, z); return g; }
function merged(geos, mat, p, x = 0, y = 0, z = 0) { const m = add(new THREE.Mesh(mergeGeometries(geos), mat), x, y, z, p); geos.forEach(g => g.dispose()); return m; }
const rod = (a, b, r, mat, p, n = 8) => add(new THREE.Mesh(segGeo(V3(...a), V3(...b), r, r, n), mat), 0, 0, 0, p);
function tri(p, half, h, d, mat, x, y, z) { const sh = new THREE.Shape(); sh.moveTo(-half, 0); sh.lineTo(half, 0); sh.lineTo(0, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return add(new THREE.Mesh(g, mat), x, y, z, p); }

// ---------------- painted textures ----------------
function brickTex({ seed = 91, cols = ['#b4402c', '#c24e34', '#a03626', '#cc5a3c', '#ac4430', '#b84a2e'], mortar = '#e8e0d2' } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = mortar; x.fillRect(0, 0, W, H); hx.fillStyle = '#606060'; hx.fillRect(0, 0, W, H); const bw = 64, bh = 24;
    for (let j = 0; j < H / bh; j++) for (let i = -1; i < W / bw + 1; i++) { const X = i * bw + (j % 2) * bw / 2, Y = j * bh; const c = cols[Math.floor(r() * cols.length)];
      x.fillStyle = shade(c, 0.92 + r() * 0.16); x.fillRect(X + 2.5, Y + 2.5, bw - 5, bh - 5); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(X + 3, Y + 3, bw - 6, 4); x.fillStyle = 'rgba(40,10,0,.1)'; x.fillRect(X + 3, Y + bh - 7, bw - 6, 4);
      hx.fillStyle = `rgb(${180 + r() * 40},${180 + r() * 40},${180 + r() * 40})`; hx.fillRect(X + 2.5, Y + 2.5, bw - 5, bh - 5); }
    K.blotch(x, W, H, r, 40, ['rgb(60,20,10)', 'rgb(255,230,210)'], 0.03, 0.07, 20, 60); }, { strength: 1.5 }); }
function stoneTex({ base = '#efe8da', seed = 4 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 70, ['rgb(150,135,110)', 'rgb(255,255,255)'], 0.04, 0.09, 20, 80);
    for (let i = 0; i < 2500; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.15)`; hx.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 0.8 }); }
function snowTex(seed = 5) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#f6f9ff'; x.fillRect(0, 0, W, H);
    K.blotch(x, W, H, r, 70, ['rgb(176,196,236)', 'rgb(255,255,255)', 'rgb(214,226,250)'], 0.1, 0.24, 30, 120);
    for (let i = 0; i < 220; i++) { const cx = r() * W, cy = r() * H, rad = 10 + r() * 46, g = hx.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = g; hx.beginPath(); hx.arc(cx, cy, rad, 0, 7); hx.fill(); }
    for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(255,255,255,${0.6 + r() * 0.4})`; x.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 1.4 }); }
function pathTex(seed = 21) {   // running-bond brick paving with a dusting of snow in the joints and at the edges
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#8e8884'; x.fillRect(0, 0, W, H); hx.fillStyle = '#505050'; hx.fillRect(0, 0, W, H); const bw = 64, bh = 32;
    for (let j = 0; j < H / bh; j++) for (let i = -1; i < W / bw + 1; i++) { const X = i * bw + (j % 2) * bw / 2, Y = j * bh; const c = ['#a4503c', '#b45c44', '#94442e', '#bc6a4c', '#9c5038'][Math.floor(r() * 5)];
      x.fillStyle = shade(c, 0.94 + r() * 0.12); x.fillRect(X + 2, Y + 2, bw - 4, bh - 4); x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(X + 3, Y + 3, bw - 6, 5); hx.fillStyle = `rgb(${170 + r() * 50},0,0)`; hx.fillRect(X + 2, Y + 2, bw - 4, bh - 4);
      if (r() < 0.12) { x.fillStyle = 'rgba(244,248,255,.85)'; x.fillRect(X, Y + bh - 3, bw * (0.3 + r() * 0.6), 3); } }
    for (let i = 0; i < 14; i++) { const cx = r() * W, cy = r() * H; x.fillStyle = 'rgba(246,249,255,.55)'; x.beginPath(); for (let a = 0; a < 9; a++) { const an = a / 9 * P * 2, rad = (10 + r() * 22); x.lineTo(cx + Math.cos(an) * rad * 1.6, cy + Math.sin(an) * rad * 0.7); } x.fill(); }
    for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 1.2 }); }
function concreteTex(seed = 33) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#dcd8d0'; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 80, ['rgb(140,135,125)', 'rgb(255,255,255)'], 0.04, 0.1, 20, 90);
    x.strokeStyle = 'rgba(110,105,95,.5)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * H / 4); x.lineTo(W, i * H / 4); x.stroke(); x.beginPath(); x.moveTo(i * W / 4, 0); x.lineTo(i * W / 4, H); x.stroke(); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (const [u, v] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { x.fillStyle = 'rgba(90,85,80,.55)'; x.beginPath(); x.arc((i + u) * W / 4, (j + v) * H / 4, 4, 0, 7); x.fill(); hx.fillStyle = '#202020'; hx.beginPath(); hx.arc((i + u) * W / 4, (j + v) * H / 4, 4, 0, 7); hx.fill(); } }, { strength: 1.0 }); }
// snowy slate roof for the frustum roofs (u around the four faces, v eave -> ridge): slate rows at the eave, snow above
function roofTex(seed = 8, slate = '#4a5262') { return canvasTex(1024, 512, (x, W, H) => { const r = rng(seed);
  x.fillStyle = '#f4f8ff'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 80; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '190,205,240' : '255,255,255'},${0.2 + r() * 0.3})`; x.beginPath(); x.ellipse(r() * W, r() * H * 0.9, 20 + r() * 80, 6 + r() * 16, 0, 0, 7); x.fill(); }
  // slate showing along the eave (bottom of the canvas) and in a few melted patches
  const slateRows = (y0, y1, x0, x1) => { for (let y = y0; y < y1; y += 16) { for (let X = x0 + ((y / 16) % 2) * 12; X < x1; X += 24) { x.fillStyle = shade(slate, 0.85 + r() * 0.3); x.fillRect(X, y, 22, 14); } } };
  slateRows(H - 44, H, 0, W);
  for (let i = 0; i < 10; i++) { const cx = r() * W, cy = H * (0.35 + r() * 0.45), w = 30 + r() * 60; x.save(); x.beginPath(); x.ellipse(cx, cy, w, 12 + r() * 10, 0, 0, 7); x.clip(); slateRows(cy - 30, cy + 30, cx - w - 30, cx + w + 30); x.restore(); }
  // snow lip over the eave with drips
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, H - 48); for (let i = 0; i <= 64; i++) x.lineTo(i * W / 64, H - 46 + Math.sin(i * 1.7) * 6 + (i % 5 === 0 ? 10 : 0)); x.lineTo(W, H - 60); x.lineTo(0, H - 60); x.fill(); }); }
// a 6-over-6 sash window seen from outside: white frames, sky reflection, a glint, sometimes curtains or a warm lamp
function winTex(seed = 1, { frame = '#f6f4ee' } = {}) { return canvasTex(256, 448, (x, W, H) => { const r = rng(seed); x.fillStyle = frame; x.fillRect(0, 0, W, H);
  const fw = 14, mid = H / 2, warm = r() < 0.3;
  for (const [y0, y1] of [[fw, mid - 5], [mid + 5, H - fw]]) { const cols = 3, rows = 2, mw = 8, pw = (W - 2 * fw - (cols - 1) * mw) / cols, ph = (y1 - y0 - (rows - 1) * mw) / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const X = fw + i * (pw + mw), Y = y0 + j * (ph + mw);
      const g = x.createLinearGradient(X, Y, X + pw * 0.5, Y + ph); g.addColorStop(0, '#cfe8fc'); g.addColorStop(0.45, '#6c9ad2'); g.addColorStop(1, '#2c4c84'); x.fillStyle = g; x.fillRect(X, Y, pw, ph);
      if (warm) { x.fillStyle = 'rgba(255,206,120,.42)'; x.fillRect(X, Y, pw, ph); }
      x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.moveTo(X + pw * 0.1, Y + ph); x.lineTo(X + pw * 0.5, Y); x.lineTo(X + pw * 0.72, Y); x.lineTo(X + pw * 0.32, Y + ph); x.fill(); } }
  x.fillStyle = shade(frame, 0.85); x.fillRect(0, mid - 6, W, 12);
  if (r() < 0.45) { x.fillStyle = 'rgba(236,224,196,.9)'; x.fillRect(fw, fw, 22, H - 2 * fw); x.fillRect(W - fw - 22, fw, 22, H - 2 * fw); }
  x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 5; x.strokeRect(2.5, 2.5, W - 5, H - 5); }); }

// ---------------- carved name panel and the painted backdrop ----------------
// carved stone letters with wide spacing (engraved: a dark shadow top-left, a light edge bottom-right)
export function drawCarved(x, W, H, text, { bg = '#efe7d6', ink: inkC = '#2e261e', spacing = 0.22, border = true, wt = 800, size = 0.52 } = {}) { const r = rng(text.length * 7);
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '130,115,90' : '255,255,255'},${0.05 + r() * 0.08})`; x.beginPath(); x.ellipse(r() * W, r() * H, 6 + r() * 30, 3 + r() * 10, r() * 3, 0, 7); x.fill(); }
  if (border) { x.strokeStyle = 'rgba(90,78,58,.55)'; x.lineWidth = H * 0.05; x.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = H * 0.018; x.strokeRect(H * 0.12, H * 0.12, W - H * 0.24, H - H * 0.24); }
  let fs = H * size; const ch = text.split(''); const meas = () => { x.font = `${wt} ${fs}px Poppins`; return ch.reduce((a, c) => a + x.measureText(c).width, 0) + fs * spacing * (ch.length - 1); };
  let tw = meas(); const maxW = W * 0.86; if (tw > maxW) { fs *= maxW / tw; tw = meas(); }
  let cx = (W - tw) / 2; const cy = H / 2 + fs * 0.36, o = Math.max(1.5, fs * 0.045);
  for (const c of ch) { const w = x.measureText(c).width; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(c, cx + o, cy + o); x.fillStyle = 'rgba(40,30,20,.6)'; x.fillText(c, cx - o, cy - o); x.fillStyle = inkC; x.fillText(c, cx, cy); cx += w + fs * spacing; } }
// Curved backdrop (radius 92, 44 m tall, base y -2, ~3.6 rad around -z): distant campus (brick halls, white cupolas,
// a bell tower, bare tree lines, pines, snowy roofs) under a transparent sky (the sky dome and clouds show through).
export function drawCampus(x, W, H, seed = 7) { const r = rng(seed); x.clearRect(0, 0, W, H); const gy = H * (1 - 2 / 44);   // ground line (y = 0)
  const m = H / 44;   // px per metre (vertical)
  const haze = (c, k) => { const n = parseInt(c.slice(1), 16), R = n >> 16 & 255, G = n >> 8 & 255, B = n & 255; return `rgb(${R * (1 - k) + 222 * k | 0},${G * (1 - k) + 234 * k | 0},${B * (1 - k) + 248 * k | 0})`; };
  // far bare tree line (lavender grey)
  const treeLine = (y, hgt, col, dens) => { x.strokeStyle = col; x.fillStyle = col; for (let i = 0; i < dens; i++) { const tx = r() * W, th = hgt * (0.6 + r() * 0.6); x.lineWidth = 3; x.beginPath(); x.moveTo(tx, y); x.lineTo(tx, y - th); x.stroke();
      for (let b = 0; b < 7; b++) { const by = y - th * (0.35 + b * 0.09), bl = th * (0.25 - b * 0.02); x.lineWidth = 1.6; x.beginPath(); x.moveTo(tx, by); x.lineTo(tx + (b % 2 ? 1 : -1) * bl * 0.7, by - bl); x.stroke(); }
      x.globalAlpha = 0.35; x.beginPath(); x.ellipse(tx, y - th * 0.72, th * 0.28, th * 0.32, 0, 0, 7); x.fill(); x.globalAlpha = 1; } };
  treeLine(gy - 2 * m, 13 * m, '#a8a4c8', 90);
  // buildings: brick halls with white trim and snowy roofs, cupolas
  const hall = (X, w, hgt, k, cup) => { const top = gy - hgt * m, wc = haze('#b4503a', k), tr = haze('#f4efe6', k), rf = haze('#f8fbff', k * 0.5), win = haze('#5a78b0', k);
    x.fillStyle = wc; x.fillRect(X, top, w, hgt * m); x.fillStyle = tr; x.fillRect(X - 4, top - 6, w + 8, 10); x.fillRect(X, gy - 1.1 * m, w, 1.1 * m);
    for (let fy = 0; fy < Math.floor(hgt / 3.4); fy++) for (let wx = X + 18; wx < X + w - 28; wx += 46) { x.fillStyle = tr; x.fillRect(wx - 3, top + 22 + fy * 3.4 * m - 3, 22, 34); x.fillStyle = win; x.fillRect(wx, top + 22 + fy * 3.4 * m, 16, 28); }
    x.fillStyle = rf; x.beginPath(); x.moveTo(X - 10, top - 4); x.lineTo(X + w * 0.18, top - 3.2 * m); x.lineTo(X + w * 0.82, top - 3.2 * m); x.lineTo(X + w + 10, top - 4); x.fill();
    x.fillStyle = haze('#8090a8', k); x.fillRect(X - 10, top - 8, w + 20, 5);
    if (cup) { const cx = X + w / 2, cb = top - 3.2 * m; x.fillStyle = tr; x.fillRect(cx - 14, cb - 40, 28, 40); x.fillStyle = haze('#4a8a7a', k); x.beginPath(); x.arc(cx, cb - 40, 16, P, 0); x.fill(); x.fillStyle = rf; x.beginPath(); x.arc(cx, cb - 44, 12, P, 0); x.fill(); x.strokeStyle = haze('#3a3a3a', k); x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cb - 56); x.lineTo(cx, cb - 80); x.stroke(); } };
  let X = -60; while (X < W) { const w = 300 + r() * 420, hgt = 9 + r() * 9, k = 0.42 + r() * 0.2; if (r() < 0.82) hall(X, w, hgt, k, r() < 0.4); X += w + 30 + r() * 160; }
  // a bell tower with a slim white spire (a second church across the river)
  { const cx = W * 0.71, b = gy; x.fillStyle = haze('#b4503a', 0.45); x.fillRect(cx - 40, b - 22 * m, 80, 22 * m); x.fillStyle = haze('#f4efe6', 0.4); x.fillRect(cx - 46, b - 22 * m - 10, 92, 12); x.fillRect(cx - 32, b - 29 * m, 64, 7 * m);
    x.fillStyle = haze('#6a7a9a', 0.4); for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 14, b - 25 * m, 9, P, 0); x.rect(cx + s * 14 - 9, b - 25 * m, 18, 2 * m); x.fill(); }
    x.fillStyle = haze('#f4efe6', 0.35); x.beginPath(); x.moveTo(cx - 30, b - 29 * m); x.lineTo(cx, b - 40 * m); x.lineTo(cx + 30, b - 29 * m); x.fill(); x.fillStyle = haze('#e8b84a', 0.3); x.beginPath(); x.arc(cx, b - 40 * m - 6, 5, 0, 7); x.fill(); }
  // near pines and bare trees in front of the halls
  const pine = (px, py, s, col) => { for (let t = 0; t < 4; t++) { const w = (40 - t * 8) * s, y = py - t * 22 * s; x.fillStyle = col; x.beginPath(); x.moveTo(px - w, y); x.lineTo(px, y - 40 * s); x.lineTo(px + w, y); x.fill(); x.fillStyle = '#f4f8ff'; x.beginPath(); x.moveTo(px - w * 0.5, y - 20 * s); x.lineTo(px, y - 40 * s); x.lineTo(px + w * 0.5, y - 20 * s); x.fill(); } };
  for (let i = 0; i < 40; i++) pine(r() * W, gy, 0.9 + r() * 0.9, r() < 0.5 ? '#3a6a6a' : '#4a7a72');
  treeLine(gy, 9 * m, '#8a84a8', 60);
  // snow ground strip
  const sg = x.createLinearGradient(0, gy - 6, 0, H); sg.addColorStop(0, '#e8eefa'); sg.addColorStop(1, '#f6f9ff'); x.fillStyle = sg; x.fillRect(0, gy - 4, W, H - gy + 4); }

// ---------------- props ----------------
let M = null;   // shared materials (rebuilt each build)
function lampPost(p, x, z, seed = 0) { const g = grp(p, x, 0, z), ir = M.iron;
  cyl(0.2, 0.24, 0.32, ir, 0, 0.16, 0, g, 8); cyl(0.14, 0.18, 0.18, ir, 0, 0.41, 0, g, 8); cyl(0.065, 0.085, 2.9, ir, 0, 1.95, 0, g, 8); cyl(0.1, 0.1, 0.08, ir, 0, 0.6, 0, g, 8);
  cyl(0.095, 0.075, 0.1, ir, 0, 3.4, 0, g, 8); for (const s of [-1, 1]) { const a = add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 5, 10, P), ir), s * 0.12, 3.12, 0, g); a.rotation.z = s > 0 ? P / 2 : P / 2; a.rotation.y = s > 0 ? 0 : P; }
  // lantern head: tapered glass panes in an iron frame, a pyramid cap, a finial, snow on the cap
  const L = grp(g, 0, 3.45, 0); box(0.3, 0.05, 0.3, ir, 0, 0.02, 0, L, 0.008);
  const glass = liveGlow('#fff2c8', 0.35, { roughness: 0.15 }); M.lampGlass.push(glass); const gl = add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.46, 4, 1), glass), 0, 0.28, 0, L); gl.rotation.y = P / 4; gl.userData.noInk = true; gl.castShadow = false;
  for (let i = 0; i < 4; i++) { const a = P / 4 + i * P / 2; rod([Math.cos(a) * 0.13, 0.05, Math.sin(a) * 0.13], [Math.cos(a) * 0.205, 0.52, Math.sin(a) * 0.205], 0.012, ir, L, 5); }
  const cap = add(new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.2, 4), ir), 0, 0.62, 0, L); cap.rotation.y = P / 4; const sc = add(new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.13, 4), M.snow), 0, 0.69, 0, L); sc.rotation.y = P / 4;
  sph(0.03, ir, 0, 0.78, 0, L, 8, 6); cyl(0.008, 0.008, 0.12, ir, 0, 0.84, 0, L, 5);
  return g; }
function bench(p, x, z, ry) { const g = grp(p, x, 0, z, ry), ir = M.iron, wd = std('#8a5a32', { roughness: 0.6 });
  for (const s of [-1, 1]) { const E = grp(g, s * 0.75, 0, 0); box(0.06, 0.45, 0.5, ir, 0, 0.225, 0.02, E, 0.01); box(0.06, 0.06, 0.62, ir, 0, 0.44, 0.0, E, 0.01); const bk = box(0.06, 0.5, 0.06, ir, 0, 0.7, -0.24, E, 0.01); bk.rotation.x = -0.18; box(0.06, 0.05, 0.3, ir, 0, 0.66, 0.1, E, 0.01); }
  for (let i = 0; i < 4; i++) box(1.7, 0.035, 0.1, wd, 0, 0.47, 0.2 - i * 0.125, g, 0.008);
  for (let i = 0; i < 3; i++) { const sl = box(1.7, 0.1, 0.03, wd, 0, 0.62 + i * 0.13, -0.24 - i * 0.025, g, 0.008); sl.rotation.x = -0.18; }
  box(1.5, 0.05, 0.38, M.snow, -0.02, 0.51, 0.02, g, 0.025); const sb = box(1.6, 0.05, 0.05, M.snow, 0, 0.9, -0.3, g, 0.02); sb.rotation.x = -0.18;
  return g; }
// a bare deciduous tree: recursive limbs merged per first-level limb, snow riding on the thicker near-horizontal limbs
function bareTree(p, x, z, s = 1, seed = 1) { const g = grp(p, x, 0, z, seed); g.scale.setScalar(s); const r = rng(seed); const parts = [];
  const grow = (a, dir, len, rad, depth, bk) => { const b = a.clone().addScaledVector(dir, len); bk.bark.push(segGeo(a, b, rad, rad * 0.7, depth > 2 ? 7 : 5));
    if (rad > 0.03 && dir.y < 0.8) bk.snow.push(segGeo(a.clone().add(V3(0, rad * 0.62, 0)), b.clone().add(V3(0, rad * 0.45, 0)), rad * 0.55, rad * 0.38, 5));
    if (depth <= 0) return; const n = r() < 0.55 ? 2 : 3;
    for (let i = 0; i < n; i++) { const d2 = dir.clone(); const az = (i / n) * P * 2 + r() * 1.2; d2.applyAxisAngle(V3(Math.cos(az), 0, Math.sin(az)), 0.42 + r() * 0.42); d2.y = Math.max(d2.y, 0.12); d2.normalize();
      grow(b, d2, len * (0.6 + r() * 0.2), rad * 0.64, depth - 1, bk); } };
  const top = V3(0, 2.3, 0); parts.push({ bark: [segGeo(V3(0, 0, 0), top, 0.24, 0.17, 8)], snow: [] });
  for (let i = 0; i < 3; i++) { const az = i / 3 * P * 2 + r(); const d2 = V3(Math.cos(az) * 0.55, 1, Math.sin(az) * 0.55).normalize(); const bk = { bark: [], snow: [] }; parts.push(bk); grow(top, d2, 1.9 + r() * 0.5, 0.15, 4, bk); }
  for (const pt of parts) { if (pt.bark.length) merged(pt.bark, M.bark, g); if (pt.snow.length) merged(pt.snow, M.snow, g); }
  const fl = cyl(0.36, 0.5, 0.25, M.bark, 0, 0.1, 0, g, 8); fl.scale.z = 0.9;
  const sm = sph(0.75, M.snow, 0, 0, 0, g, 10, 5); sm.scale.set(1, 0.18, 1); sm.castShadow = false;
  return g; }
// a stylised evergreen: stacked faceted tiers with snow caps
function pine(p, x, z, s = 1, seed = 2) { const g = grp(p, x, 0, z, seed); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.12, 0.16, 0.6, M.bark, 0, 0.3, 0, g, 7);
  const T = [[1.15, 1.3, 1.05], [0.95, 1.2, 1.75], [0.74, 1.1, 2.4], [0.52, 1.0, 3.0], [0.3, 0.85, 3.55]];
  T.forEach(([rad, h, y], i) => { const c = add(new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), i % 2 ? M.pine2 : M.pine), 0, y, 0, g); c.rotation.y = i * 0.4 + r();
    const sc = add(new THREE.Mesh(new THREE.ConeGeometry(rad * 0.62, h * 0.5, 8), M.snow), 0, y + h * 0.26 + 0.02, 0, g); sc.rotation.y = i * 0.4 + 0.2; sc.castShadow = false;
    for (let q = 0; q < 4; q++) { const a = q / 4 * P * 2 + r() * 0.8 + i; const sb = add(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.08, 5), M.snow), Math.cos(a) * rad * 0.8, y - h * 0.38, Math.sin(a) * rad * 0.8, g); sb.castShadow = false; } });
  const sm = sph(1.05, M.snow, 0, 0, 0, g, 10, 5); sm.scale.set(1, 0.16, 1); sm.castShadow = false;
  return g; }
function snowbank(p, x, z, l, w = 0.7, h = 0.45, ry = 0, seed = 1) { const g = grp(p, x, 0, z, ry), r = rng(seed); const n = Math.max(1, Math.round(l / 0.9));
  for (let i = 0; i < n; i++) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), M.snowBank), (i + 0.5) * l / n - l / 2, 0, (r() - 0.5) * 0.12, g); m.scale.set(l / n * 0.75 + r() * 0.15, h * (0.7 + r() * 0.5), w * (0.8 + r() * 0.3)); m.rotation.y = r() * 0.6; m.castShadow = false; }
  return g; }
function cone(p, x, z, ry = 0) { const g = grp(p, x, 0, z, ry); box(0.4, 0.04, 0.4, std('#1e2028', { roughness: 0.6 }), 0, 0.02, 0, g, 0.01);
  cyl(0.035, 0.15, 0.68, M.orange, 0, 0.38, 0, g, 14); for (const [y, r1, r2] of [[0.5, 0.075, 0.095], [0.33, 0.105, 0.12]]) noInk(cyl(r1 + 0.004, r2 + 0.004, 0.07, M.reflect, 0, y, 0, g, 14));
  return g; }
function bike(p, x, z, ry, col = '#2a6ad8', seed = 1) { const g = grp(p, x, 0, z, ry), fr = std(col, { roughness: 0.3, metalness: 0.4 }), dk = std('#1e2028', { roughness: 0.5 }), chrome = M.chrome;
  const R = 0.33, wz = 0.52; const spokes = [];
  for (const zz of [-wz, wz]) { const w = add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.024, 6, 26), dk), 0, R + 0.02, zz, g); w.rotation.y = P / 2; const rim = add(new THREE.Mesh(new THREE.TorusGeometry(R - 0.03, 0.008, 4, 26), chrome), 0, R + 0.02, zz, g); rim.rotation.y = P / 2;
    for (let i = 0; i < 8; i++) { const a = i / 8 * P * 2; spokes.push(segGeo(V3(0, R + 0.02, zz), V3(0, R + 0.02 + Math.sin(a) * (R - 0.03), zz + Math.cos(a) * (R - 0.03)), 0.004, 0.004, 3)); }
    cyl(0.03, 0.03, 0.08, chrome, 0, R + 0.02, zz, g, 8).rotation.z = P / 2; }
  merged(spokes, chrome, g).castShadow = false;
  const hub = (y, zz) => [0, y, zz], BB = hub(0.32, -0.02), ST = hub(0.86, -0.2), HT = hub(0.86, 0.36), RA = hub(R + 0.02, -wz), FA = hub(R + 0.02, wz);
  for (const [a, b] of [[BB, ST], [BB, HT], [ST, HT], [BB, RA], [ST, RA]]) rod(a, b, 0.02, fr, g, 7);
  rod([0, 0.96, 0.38], FA, 0.018, fr, g, 7); rod(ST, [0, 1.0, -0.24], 0.014, chrome, g, 6);
  const seat = box(0.12, 0.05, 0.26, dk, 0, 1.02, -0.26, g, 0.02); rod([-0.24, 1.02, 0.4], [0.24, 1.02, 0.4], 0.013, chrome, g, 6); rod([0, 0.96, 0.38], [0, 1.02, 0.4], 0.016, chrome, g, 6);
  for (const s of [-1, 1]) cyl(0.02, 0.02, 0.1, dk, s * 0.25, 1.02, 0.4, g, 6).rotation.z = P / 2;
  box(0.1, 0.03, 0.32, M.snow, 0, 1.06, -0.26, g, 0.012);
  return g; }
// stylised police sedan, front toward +z at ry 0; light bar with red (left) and blue (right) halves
function policeCar(p, x, z, ry, num = '12') { const g = grp(p, x, 0, z, ry), body = std('#f6f6f2', { roughness: 0.22, metalness: 0.3 }), navy = std('#1a2440', { roughness: 0.3, metalness: 0.3 }), dk = std('#1a1c24', { roughness: 0.5 }), chrome = M.chrome,
    glass = std('#1e2c4c', { roughness: 0.06, metalness: 0.7 });
  box(1.8, 0.5, 4.6, body, 0, 0.6, 0, g, 0.16); box(1.82, 0.16, 4.66, dk, 0, 0.38, 0, g, 0.06);
  noInk(box(1.83, 0.2, 2.4, navy, 0, 0.6, -0.15, g, 0.05));                    // navy door panels
  box(1.58, 0.48, 2.2, glass, 0, 1.08, -0.25, g, 0.12); box(1.62, 0.07, 1.9, body, 0, 1.33, -0.3, g, 0.04);
  for (const s of [-1, 1]) for (const zz of [0.84, -1.34]) box(0.08, 0.5, 0.1, body, s * 0.77, 1.08, zz, g, 0.02);
  for (const s of [-1, 1]) noInk(box(0.012, 0.42, 0.03, body, s * 0.79, 1.08, -0.2, g, 0));      // B-pillars
  for (const s of [-1, 1]) for (const zz of [1.45, -1.5]) { const w = cyl(0.34, 0.34, 0.25, dk, s * 0.84, 0.34, zz, g, 18); w.rotation.z = P / 2; const hc = cyl(0.18, 0.18, 0.26, chrome, s * 0.85, 0.34, zz, g, 12); hc.rotation.z = P / 2; }
  box(1.0, 0.2, 0.06, dk, 0, 0.64, 2.3, g, 0.02); for (let i = 0; i < 3; i++) noInk(box(0.9, 0.02, 0.02, chrome, 0, 0.58 + i * 0.06, 2.33, g, 0));
  // push bumper
  for (const s of [-1, 1]) rod([s * 0.45, 0.3, 2.42], [s * 0.45, 0.85, 2.42], 0.035, dk, g, 6); rod([-0.55, 0.78, 2.45], [0.55, 0.78, 2.45], 0.035, dk, g, 6); rod([-0.55, 0.45, 2.45], [0.55, 0.45, 2.45], 0.035, dk, g, 6);
  for (const s of [-1, 1]) { noShadow(noInk(box(0.32, 0.13, 0.05, glowMat('#fff6d0', 2.0), s * 0.66, 0.68, 2.3, g, 0.02))); noShadow(noInk(box(0.3, 0.12, 0.05, glowMat('#ff2a1a', 1.2), s * 0.68, 0.68, -2.31, g, 0.02)));
    box(0.06, 0.1, 0.18, body, s * 0.95, 1.0, 0.82, g, 0.02); }
  box(1.86, 0.14, 0.12, std('#b8bcc8', { metalness: 0.6, roughness: 0.3 }), 0, 0.44, -2.32, g, 0.04);
  // door lettering both sides, a stripe, the roof number
  const side = canvasTex(1024, 200, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#2a5ad8'; c.fillRect(0, H * 0.74, W, H * 0.12); c.fillStyle = '#e8222a'; c.fillRect(0, H * 0.88, W, H * 0.05);
    otext(c, 'POLICE', W * 0.45, H * 0.38, W * 0.62, 150, '#1a2440', '#ffffff', 10); ctext(c, num, W * 0.88, H * 0.4, W * 0.16, 90, '#1a2440'); });
  const sm = new THREE.MeshStandardMaterial({ map: side, transparent: true, roughness: 0.3, alphaTest: 0.05 });
  for (const s of [-1, 1]) { const m = noInk(plane(2.3, 0.36, sm, s * 0.93, 0.62, 0.05, g, s * P / 2)); m.renderOrder = 1; }
  noInk(plane(0.5, 0.36, std('#ffffff', { map: canvasTex(200, 144, (c, W, H) => { c.fillStyle = '#f6f6f2'; c.fillRect(0, 0, W, H); ctext(c, num, W / 2, H / 2, W * 0.9, 120, '#1a2440'); }), roughness: 0.3 }), 0, 1.368, -0.6, g)).rotation.x = -P / 2;
  // light bar
  const LB = grp(g, 0, 1.37, -0.1); box(1.3, 0.05, 0.3, dk, 0, 0.025, 0, LB, 0.01); for (const s of [-1, 1]) box(0.06, 0.06, 0.2, chrome, s * 0.62, 0.0, 0, LB, 0.01);
  const red = liveGlow('#ff1a1a', 0.5, { roughness: 0.25 }), blue = liveGlow('#1a5aff', 0.5, { roughness: 0.25 });
  noShadow(box(0.56, 0.12, 0.26, red, -0.33, 0.11, 0, LB, 0.04)); noShadow(box(0.56, 0.12, 0.26, blue, 0.33, 0.11, 0, LB, 0.04)); noShadow(box(0.08, 0.13, 0.27, std('#f4f4f4', { roughness: 0.3 }), 0, 0.11, 0, LB, 0.02));
  for (const s of [-1, 1]) noInk(box(0.008, 0.1, 0.27, dk, s * 0.2, 0.11, 0, LB, 0));
  const lr = new THREE.PointLight('#ff2a1a', 0, 7, 1.6); lr.position.set(-0.6, 0.5, 0); LB.add(lr); const lb = new THREE.PointLight('#2a6aff', 0, 7, 1.6); lb.position.set(0.6, 0.5, 0); LB.add(lb);
  // spotlight by the A-pillar and an antenna
  { const SP = grp(g, -0.86, 1.2, 0.75); cyl(0.012, 0.012, 0.14, chrome, 0, -0.05, 0, SP, 6); const hd = cyl(0.06, 0.05, 0.12, chrome, 0, 0.04, 0.02, SP, 12); hd.rotation.x = P / 2; }
  rod([0.5, 1.37, -1.2], [0.55, 2.0, -1.35], 0.005, dk, g, 4);
  g.userData.bar = LB; g.userData.red = red; g.userData.blue = blue; g.userData.lr = lr; g.userData.lb = lb;
  return g; }
// the bomb squad truck: front toward +z at ry 0, 7.6 m long, a navy box body lettered BOMB SQUAD on both sides and the back
function bombTruck(p, x, z, ry) { const g = grp(p, x, 0, z, ry), navy = std('#1c2c5c', { roughness: 0.32, metalness: 0.25 }), white = std('#f4f4f0', { roughness: 0.3, metalness: 0.2 }), dk = std('#1a1c24', { roughness: 0.5 }), chrome = M.chrome,
    glass = std('#1e2c4c', { roughness: 0.06, metalness: 0.7 });
  box(1.9, 0.3, 7.2, dk, 0, 0.7, -0.1, g, 0.04);
  const wheel = (s, zz) => { const w = cyl(0.5, 0.5, 0.36, dk, s * 1.04, 0.5, zz, g, 20); w.rotation.z = P / 2; const hc = cyl(0.25, 0.25, 0.37, chrome, s * 1.05, 0.5, zz, g, 10); hc.rotation.z = P / 2; for (let i = 0; i < 6; i++) { const a = i / 6 * P * 2; noInk(cyl(0.03, 0.03, 0.38, dk, s * 1.05, 0.5 + Math.sin(a) * 0.15, zz + Math.cos(a) * 0.15, g, 6)).rotation.z = P / 2; } };
  for (const s of [-1, 1]) for (const zz of [2.7, -1.9, -2.95]) wheel(s, zz);
  // cab
  box(2.36, 1.9, 1.8, white, 0, 1.8, 2.85, g, 0.12); box(2.38, 0.5, 1.82, navy, 0, 1.12, 2.85, g, 0.08);
  const ws = plane(2.1, 0.86, glass, 0, 2.2, 3.76, g); ws.userData.noInk = true;
  for (const s of [-1, 1]) { noInk(plane(1.1, 0.7, glass, s * 1.185, 2.2, 3.0, g, s * P / 2)); box(0.08, 0.3, 0.06, dk, s * 1.35, 2.1, 3.55, g, 0.01); box(0.04, 0.36, 0.2, dk, s * 1.42, 2.1, 3.5, g, 0.01); }
  box(1.6, 0.5, 0.06, dk, 0, 1.22, 3.76, g, 0.02); for (let i = 0; i < 4; i++) noInk(box(1.5, 0.025, 0.02, chrome, 0, 1.06 + i * 0.1, 3.795, g, 0));
  for (const s of [-1, 1]) noShadow(noInk(box(0.32, 0.2, 0.05, glowMat('#fff6d0', 2.0), s * 0.92, 1.22, 3.76, g, 0.02)));
  box(2.44, 0.26, 0.2, chrome, 0, 0.72, 3.82, g, 0.04);
  // the box body (z -3.45 .. 1.85, y 0.86 .. 3.66)
  const BL = 5.3, BZ = -0.8, BH = 2.8, BY = 0.86 + BH / 2; box(2.5, BH, BL, navy, 0, BY, BZ, g, 0.06);
  const sideT = canvasTex(1060, 560, (c, W, H) => { c.clearRect(0, 0, W, H);
    c.fillStyle = '#f4f4f0'; c.fillRect(0, H * 0.06, W, H * 0.34); c.fillStyle = '#e2282a'; c.fillRect(0, H * 0.06, W, H * 0.035); c.fillRect(0, H * 0.365, W, H * 0.035);
    otext(c, 'BOMB SQUAD', W / 2, H * 0.235, W * 0.9, 150, '#1c2c5c', '#ffffff', 6);
    // roll-up compartment shutters along the bottom
    for (let i = 0; i < 4; i++) { const X = 24 + i * (W - 48) / 4, w = (W - 48) / 4 - 16, Y = H * 0.48, h = H * 0.46; const gg = c.createLinearGradient(0, Y, 0, Y + h); gg.addColorStop(0, '#d8dce4'); gg.addColorStop(1, '#a8aeb8'); c.fillStyle = gg; rr(c, X, Y, w, h, 8); c.fill();
      c.strokeStyle = 'rgba(60,64,72,.45)'; c.lineWidth = 2; for (let y = Y + 10; y < Y + h; y += 12) { c.beginPath(); c.moveTo(X + 4, y); c.lineTo(X + w - 4, y); c.stroke(); } c.fillStyle = '#3a3e48'; c.fillRect(X + w / 2 - 30, Y + h - 22, 60, 12); }
    ctext(c, 'EXPLOSIVE ORDNANCE DISPOSAL', W / 2, H * 0.445, W * 0.7, 26, '#f4f4f0', 700); });
  const sMat = new THREE.MeshStandardMaterial({ map: sideT, transparent: true, alphaTest: 0.05, roughness: 0.35 });
  for (const s of [-1, 1]) { const m = noInk(plane(BL - 0.2, BH - 0.1, sMat, s * 1.256, BY, BZ, g, s * P / 2)); m.renderOrder = 1; }
  // back doors with lettering, tail lights, ladder, step
  const backT = canvasTex(500, 560, (c, W, H) => { c.fillStyle = '#1c2c5c'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f4f0'; c.fillRect(0, H * 0.06, W, H * 0.26); c.fillStyle = '#e2282a'; c.fillRect(0, H * 0.06, W, H * 0.03); c.fillRect(0, H * 0.29, W, H * 0.03);
    otext(c, 'BOMB', W / 2, H * 0.135, W * 0.8, 64, '#1c2c5c', '#ffffff', 4); otext(c, 'SQUAD', W / 2, H * 0.235, W * 0.8, 64, '#1c2c5c', '#ffffff', 4); c.strokeStyle = '#0e1630'; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, H * 0.34); c.lineTo(W / 2, H); c.stroke();
    for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#e2282a' : '#f4f4f0'; c.beginPath(); c.moveTo(i * 50, H); c.lineTo(i * 50 + 50, H * 0.84); c.lineTo(i * 50 + 80, H * 0.84); c.lineTo(i * 50 + 30, H); c.fill(); } });
  noInk(plane(2.4, BH - 0.1, std('#ffffff', { map: backT, roughness: 0.35 }), 0, BY, BZ - BL / 2 - 0.006, g, P));
  for (const s of [-1, 1]) { noShadow(noInk(box(0.16, 0.3, 0.05, glowMat('#ff2a1a', 1.4), s * 1.05, 1.15, BZ - BL / 2 - 0.02, g, 0.02))); cyl(0.02, 0.02, 1.2, chrome, s * 0.95, 2.1, BZ - BL / 2 - 0.04, g, 6); }
  for (let i = 0; i < 6; i++) noInk(cyl(0.015, 0.015, 0.42, chrome, 0.95 - 0.21, 1.2 + i * 0.32, BZ - BL / 2 - 0.08, g, 6)).rotation.z = P / 2;
  rod([0.95 - 0.42, 1.0, BZ - BL / 2 - 0.08], [0.95 - 0.42, 3.5, BZ - BL / 2 - 0.08], 0.02, chrome, g, 6);
  rod([0.95, 1.0, BZ - BL / 2 - 0.08], [0.95, 3.5, BZ - BL / 2 - 0.08], 0.02, chrome, g, 6);
  box(2.3, 0.08, 0.35, std('#9aa0ac', { metalness: 0.6, roughness: 0.35 }), 0, 0.62, BZ - BL / 2 - 0.15, g, 0.01);
  // roof: AC unit, beacons, scene lights; side marker lights
  box(1.0, 0.3, 1.0, white, 0, 0.86 + BH + 0.15, -0.8, g, 0.04); for (let i = 0; i < 5; i++) noInk(box(0.9, 0.02, 0.02, std('#8a8e98'), 0, 0.86 + BH + 0.31, -1.2 + i * 0.2, g, 0));
  const amber = liveGlow('#ffa21a', 0.6), red2 = liveGlow('#ff1a1a', 0.6);
  for (const [s, m] of [[-1, red2], [1, amber]]) { const b = noShadow(cyl(0.12, 0.12, 0.2, m, s * 0.95, 0.86 + BH + 0.1, BZ + BL / 2 - 0.2, g, 12)); noShadow(cyl(0.12, 0.12, 0.2, s < 0 ? amber : red2, s * 0.95, 0.86 + BH + 0.1, BZ - BL / 2 + 0.2, g, 12)); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) noShadow(noInk(box(0.04, 0.08, 0.12, glowMat('#ffb21a', 1.4), s * 1.26, 1.1, BZ - BL / 2 + 0.4 + i * 1.5, g, 0.01)));
  rod([-0.7, 3.66, 1.4], [-0.7, 4.4, 1.4], 0.008, dk, g, 4);
  g.userData.beacons = [amber, red2];
  return g; }
// a yellow POLICE LINE ribbon through points (sagging), reading correctly from +z when the points run toward +x
let TAPE_T = null;
function tapeRibbon(p, pts, w = 0.075) { if (!TAPE_T) { TAPE_T = canvasTex(1024, 64, (c, W, H) => { c.fillStyle = '#ffd21a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.fillRect(0, 2, W, 3); c.fillRect(0, H - 5, W, 3);
    ctext(c, 'POLICE LINE   DO NOT CROSS', W / 2, H / 2 + 2, W * 0.86, 40, '#1a1a1a'); for (const x of [8, W - 8]) { c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(x, H / 2, 5, 0, 7); c.fill(); } }); TAPE_T.wrapS = THREE.RepeatWrapping; }
  const curve = new THREE.CatmullRomCurve3(pts), n = 60, L = curve.getLength(), pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) { const u = i / n, q = curve.getPointAt(u), t = curve.getTangentAt(u); const tw = Math.sin(u * 9 + pts.length) * 0.35;
    const up = V3(0, 1, 0).applyAxisAngle(t, tw); for (const s of [-1, 1]) { const v = q.clone().addScaledVector(up, s * w / 2); pos.push(v.x, v.y, v.z); uv.push(u * L / 1.2, s > 0 ? 1 : 0); }
    if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
  const m = add(new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: TAPE_T, roughness: 0.4, side: THREE.DoubleSide })), 0, 0, 0, p); m.castShadow = true; m.userData.noInk = true; return m; }
// German shepherd sniffer dog in a POLICE K9 vest, faces +z, feet at y 0; returns group with parts for dogPose
function shepherd(p) { const D = grp(p, 0, 0, 0), B = grp(D, 0, 0, 0); D.userData.body = B;
  const tan = std('#a86e3a', { roughness: 0.65, flatShading: true }), tan2 = std('#d2a066', { roughness: 0.65, flatShading: true }), blk = std('#2a221e', { roughness: 0.55, flatShading: true }), nose = std('#141012', { roughness: 0.25 }),
    vest = std('#1c2a52', { roughness: 0.55 }), patch = new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(256, 112, (c, W, H) => { c.fillStyle = '#1c2a52'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd21a'; rr(c, 8, 8, W - 16, H - 16, 12); c.fill(); ctext(c, 'POLICE', W / 2, H * 0.36, W * 0.8, 40, '#1c2a52'); ctext(c, 'K9', W / 2, H * 0.74, W * 0.5, 36, '#1c2a52'); }) });
  // torso: chest (front) + barrel + haunch, a black saddle
  const torso = (w, h, d, mat, x, y, z) => { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat), x, y, z, B); m.scale.set(w, h, d); return m; };
  torso(0.16, 0.18, 0.2, tan, 0, 0.56, 0.24); torso(0.15, 0.15, 0.3, tan, 0, 0.56, 0.0); torso(0.16, 0.17, 0.18, tan, 0, 0.55, -0.24);
  torso(0.145, 0.1, 0.36, blk, 0, 0.64, -0.06); torso(0.12, 0.1, 0.12, blk, 0, 0.62, -0.3);
  torso(0.1, 0.12, 0.1, tan2, 0, 0.47, 0.32);   // light chest
  // vest over the barrel with patches on both sides, a grab handle on top
  box(0.33, 0.2, 0.36, vest, 0, 0.6, 0.02, B, 0.06); box(0.34, 0.05, 0.38, std('#2a3a6a', { roughness: 0.5 }), 0, 0.5, 0.02, B, 0.02);
  for (const s of [-1, 1]) noInk(plane(0.26, 0.11, patch, s * 0.168, 0.61, 0.02, B, s * P / 2));
  const hd = add(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 12, P), std('#1a1a1e')), 0, 0.7, 0.02, B); hd.rotation.y = P / 2;
  // neck + head group (pivot at the shoulders)
  const N = grp(B, 0, 0.62, 0.3); D.userData.neck = N; const nk = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), tan), 0, 0.1, 0.05, N); nk.scale.set(0.085, 0.16, 0.09); nk.rotation.x = 0.4;
  const collar = add(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 14), std('#c4282a', { roughness: 0.4 })), 0, 0.1, 0.08, N); collar.rotation.x = P / 2 - 0.5;
  const H = grp(N, 0, 0.26, 0.1); D.userData.head = H;
  { const ico = (mat, sx, sy, sz, x, y, z) => { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat), x, y, z, H); m.scale.set(sx, sy, sz); return m; };
    ico(tan, 0.095, 0.085, 0.105, 0, 0, 0); ico(blk, 0.07, 0.05, 0.08, 0, 0.035, 0.035);
    box(0.085, 0.062, 0.17, tan2, 0, -0.035, 0.13, H, 0.022); box(0.072, 0.034, 0.15, blk, 0, -0.008, 0.14, H, 0.014);
    sph(0.024, nose, 0, -0.008, 0.215, H, 10, 8).scale.set(1.25, 0.85, 0.8);
    for (const s of [-1, 1]) { const ear = add(new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.17, 4), blk), s * 0.056, 0.12, -0.025, H); ear.rotation.set(-0.12, P / 4, s * -0.26); ear.scale.set(1, 1, 0.45);
      sph(0.016, nose, s * 0.05, 0.03, 0.078, H, 10, 8); noInk(sph(0.006, std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), s * 0.05 + 0.006, 0.037, 0.091, H, 6, 4)); }
    const tg = box(0.04, 0.008, 0.05, std('#e85a7a', { roughness: 0.4 }), 0, -0.07, 0.18, H, 0.004); tg.visible = false; D.userData.tongue = tg; }
  // legs: upper pivot at the body, a lower pivot at the knee / hock; paws
  const legs = []; for (const [sx, sz, front] of [[-1, 1, 1], [1, 1, 1], [-1, -1, 0], [1, -1, 0]]) {
    const up = grp(B, sx * 0.09, 0.5, sz * (front ? 0.22 : 0.25)); const t = add(new THREE.Mesh(new THREE.CylinderGeometry(front ? 0.042 : 0.06, 0.034, 0.26, 6), front ? tan : tan), 0, -0.12, front ? 0 : -0.03, up); if (!front) t.rotation.x = 0.35;
    const lo = grp(up, 0, -0.24, front ? 0 : -0.07); add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.24, 6), tan2), 0, -0.11, front ? 0 : 0.03, lo).rotation.x = front ? 0 : -0.3;
    const paw = box(0.06, 0.04, 0.09, tan2, 0, -0.235, 0.03, lo, 0.015); legs.push({ up, lo, sx, sz, front, ph: (sx > 0) === (sz > 0) ? 0 : P }); }
  D.userData.legs = legs;
  // bushy tail: a chain of three tapered pieces, pivot at the rump
  const T = grp(B, 0, 0.6, -0.38); D.userData.tail = T; { let par = T; for (let i = 0; i < 3; i++) { const sgm = grp(par, 0, 0, 0); sgm.rotation.x = i ? -0.35 : 0.9; const m = add(new THREE.Mesh(new THREE.CylinderGeometry(0.035 - i * 0.006, 0.045 - i * 0.008, 0.16, 6), i === 2 ? blk : tan), 0, -0.07, 0, sgm); m.rotation.x = 0; sgm.position.y = i ? -0.15 : 0; par = sgm; } }
  return D; }

// ---------------- buildings ----------------
// a stone-surround sash window on a wall facing +z (group at the window centre on the wall face)
function win(p, x, y, z, w, h, o = {}) { const G = grp(p, x, y, z, o.ry || 0), st = o.stone || M.stone;
  noInk(plane(w, h, M.win[(o.v ?? 0) % M.win.length], 0, 0, 0.012, G)).receiveShadow = true;
  box(0.12, h + 0.12, 0.12, st, -w / 2 - 0.06, 0, 0.06, G, 0.01); box(0.12, h + 0.12, 0.12, st, w / 2 + 0.06, 0, 0.06, G, 0.01);
  if (o.arch) { const a = add(new THREE.Mesh(new THREE.TorusGeometry(w / 2 + 0.06, 0.08, 6, 16, P), st), 0, h / 2, 0.06, G); }
  else { box(w + 0.46, 0.22, 0.16, st, 0, h / 2 + 0.12, 0.08, G, 0.01); box(0.22, 0.32, 0.2, st, 0, h / 2 + 0.14, 0.11, G, 0.01); box(w + 0.5, 0.05, 0.18, M.snow, 0, h / 2 + 0.255, 0.1, G, 0.02); }
  box(w + 0.36, 0.09, 0.24, st, 0, -h / 2 - 0.045, 0.12, G, 0.01); box(w + 0.28, 0.05, 0.2, M.snow, 0, -h / 2 + 0.02, 0.13, G, 0.02);
  box(w + 0.02, 0.05, 0.05, M.white, 0, 0, 0.03, G, 0.006);   // meeting rail in 3D
  return G; }
// frustum (hipped) roof W x D at base, height H, top fraction tk, snowy slate texture
function roof(p, W, D, H, tk, x, y, z, mat) { const g = new THREE.CylinderGeometry(tk * Math.SQRT1_2, Math.SQRT1_2, 1, 4, 1); g.rotateY(P / 4); g.translate(0, 0.5, 0); const m = add(new THREE.Mesh(g, mat), x, y, z, p); m.scale.set(W, H, D); m.castShadow = false; return m; }
function chimney(p, x, y, z, T) { const g = grp(p, x, y, z); tbox(0.9, 2.2, 0.6, T.brick, 1.6, 0, 1.1, 0, g); box(1.04, 0.14, 0.74, M.stone, 0, 2.25, 0, g, 0.02); box(0.96, 0.08, 0.66, M.snow, 0, 2.36, 0, g, 0.03); for (const s of [-1, 1]) cyl(0.09, 0.09, 0.3, std('#b86a4a'), s * 0.2, 2.46, 0, g, 8); return g; }
// a cupola: octagonal base, arched openings, copper dome with snow, finial and a weathervane
function cupola(p, x, y, z, s = 1) { const g = grp(p, x, y, z); g.scale.setScalar(s); const wh = M.white, cu = std('#5aa894', { roughness: 0.45, metalness: 0.3, flatShading: true });
  cyl(1.0, 1.1, 1.0, wh, 0, 0.5, 0, g, 8); box(2.3, 0.12, 2.3, M.stone, 0, 0.02, 0, g, 0.02).scale.set(1, 1, 1);
  cyl(0.8, 0.8, 1.5, wh, 0, 1.75, 0, g, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * P * 2 + P / 8; const o = grp(g, Math.sin(a) * 0.73, 1.75, Math.cos(a) * 0.73, a); box(0.36, 1.0, 0.06, std('#2a3448', { roughness: 0.5 }), 0, -0.1, 0.02, o, 0.01); add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 4, 10, P), wh), 0, 0.38, 0.05, o); }
  cyl(0.92, 0.92, 0.14, wh, 0, 2.55, 0, g, 8); cyl(0.95, 0.95, 0.06, M.snow, 0, 2.65, 0, g, 8);
  const dm = add(new THREE.Mesh(new THREE.SphereGeometry(0.78, 8, 6, 0, P * 2, 0, P / 2), cu), 0, 2.62, 0, g); const sc = add(new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 5, 0, P * 2, 0, P / 3), M.snow), 0, 2.9, 0, g); sc.castShadow = false;
  cyl(0.03, 0.03, 1.0, std('#c89a3a', { metalness: 0.7, roughness: 0.3 }), 0, 3.85, 0, g, 6); sph(0.08, std('#e0b04a', { metalness: 0.7, roughness: 0.3 }), 0, 3.5, 0, g, 10, 8);
  { const vane = grp(g, 0, 4.15, 0, 0.5); box(0.7, 0.04, 0.02, std('#2a2c34'), 0, 0, 0, vane, 0.005); const ar = add(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), std('#2a2c34')), 0.38, 0, 0, vane); ar.rotation.z = -P / 2; box(0.18, 0.14, 0.01, std('#2a2c34'), -0.3, 0.05, 0, vane, 0.004); }
  return g; }
// a generic brick hall facing +z: front face at local z = 0, x -W/2..W/2, depth D; arched or pedimented entry at x = 0
function brickHall(p, x, z, ry, o, T) { const g = grp(p, x, 0, z, ry); const { W, D, floors = 3, fh = 3.3, name = 'HALL', entry = 'arch', brick = T.brick, seed = 3 } = o; const r = rng(seed);
  const base = 0.9, top = base + floors * fh, st = M.stone;
  tbox(W, base, D, T.stone, 2, 0, base / 2, -D / 2, g);                                     // stone plinth
  const body = tbox(W - 0.1, top - base, D - 0.1, brick, 1.6, 0, (top + base) / 2, -D / 2, g); body.castShadow = false;
  // quoins + string courses + cornice with dentils + snow on the cornice
  { const q = []; for (const s of [-1, 1]) for (let i = 0; base + i * 0.42 < top - 0.2; i++) { const L = i % 2 ? 0.34 : 0.56; q.push(boxG(L, 0.38, 0.06, s * (W / 2 - L / 2 + 0.02), base + 0.21 + i * 0.42, 0.03)); q.push(boxG(0.06, 0.38, L, s * (W / 2 + 0.03), base + 0.21 + i * 0.42, -L / 2 + 0.02)); } merged(q, st, g); }
  for (let f = 1; f < floors; f++) box(W + 0.1, 0.16, 0.1, st, 0, base + f * fh, 0.04, g, 0.01);
  box(W + 0.5, 0.36, 0.5, st, 0, top + 0.12, 0.05, g, 0.03); { const d = []; for (let u = -W / 2 + 0.2; u < W / 2 - 0.1; u += 0.28) d.push(boxG(0.12, 0.14, 0.12, u, top - 0.13, 0.06)); merged(d, st, g); }
  box(W + 0.45, 0.08, 0.5, M.snow, 0, top + 0.33, 0.06, g, 0.03);
  roof(g, W + 0.3, D + 0.3, 2.6, 0.35, 0, top + 0.3, -D / 2, M.roof);
  for (const s of [-1, 1]) chimney(g, s * W * 0.3, top + 1.0, -D * 0.6, T);
  // dormers on the roof front
  for (let u = -W / 2 + 2.6; u < W / 2 - 2; u += 3.4) { if (Math.abs(u) < 1.2) continue; const Dm = grp(g, u, top + 0.6, -0.9); box(1.1, 1.0, 1.0, M.white, 0, 0.5, 0, Dm, 0.02); noInk(plane(0.7, 0.6, M.win[1], 0, 0.5, 0.505, Dm)); const rf = add(new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.6, 4), M.roofDark), 0, 1.3, 0, Dm); rf.rotation.y = P / 4; rf.scale.z = 0.8; const sn = add(new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.5, 4), M.snow), 0, 1.38, 0, Dm); sn.rotation.y = P / 4; sn.scale.z = 0.8; }
  // windows
  const nc = Math.max(3, Math.round(W / 2.4)); const step = (W - 2.0) / (nc - 1);
  for (let f = 0; f < floors; f++) for (let i = 0; i < nc; i++) { const u = -W / 2 + 1.0 + i * step; if (f < 2 && Math.abs(u) < 2.4) continue; win(g, u, base + f * fh + fh * 0.5, 0.0, 1.0, f === 0 ? 1.9 : 1.8, { v: (i + f * 3 + seed) % 3, arch: entry === 'arch' && f === floors - 1 }); }
  // entry: steps, door surround, doors, name panel above
  const E = grp(g, 0, 0, 0); for (let i = 0; i < 3; i++) box(3.2 - i * 0.2, 0.3, 0.9 - i * 0.3, st, 0, 0.15 + i * 0.3, (0.9 - i * 0.3) / 2, E, 0.01);
  box(3.1, 0.04, 0.3, M.snow, 0, 0.32, 0.86, E, 0.015);
  const dk = std('#1f4a3a', { roughness: 0.45 }); box(1.6, 2.5, 0.08, dk, 0, base + 1.25, 0.02, E, 0.01); noInk(box(0.02, 2.4, 0.1, std('#16342a'), 0, base + 1.25, 0.03, E, 0));
  for (const s of [-1, 1]) { box(0.5, 1.0, 0.03, std('#2a5a48', { roughness: 0.45 }), s * 0.4, base + 0.7, 0.07, E, 0.008); box(0.5, 1.0, 0.03, std('#2a5a48', { roughness: 0.45 }), s * 0.4, base + 1.85, 0.07, E, 0.008); cyl(0.025, 0.025, 0.25, M.brass, s * 0.1, base + 1.25, 0.1, E, 8); }
  if (entry === 'arch') { box(0.36, 2.9, 0.3, st, -1.0, base + 1.45, 0.12, E, 0.02); box(0.36, 2.9, 0.3, st, 1.0, base + 1.45, 0.12, E, 0.02); const ar = add(new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.2, 6, 16, P), st), 0, base + 2.9, 0.12, E); ar.scale.z = 1.5;
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.8, 16, 0, P), M.fan); add(fan, 0, base + 2.9, 0.02, E).userData.noInk = true; fan.castShadow = false; }
  else { for (const s of [-1, 1]) box(0.3, 2.9, 0.26, st, s * 0.98, base + 1.45, 0.1, E, 0.02); box(2.6, 0.3, 0.4, st, 0, base + 3.05, 0.14, E, 0.02); tri(E, 1.45, 0.62, 0.3, st, 0, base + 3.2, 0.14); box(2.5, 0.04, 0.36, M.snow, 0, base + 3.22, 0.16, E, 0.01); }
  // name panel between the ground and first floor windows above the entry
  const npw = 3.2, ny = base + fh + 1.2, np = noInk(plane(npw, 0.5, std('#ffffff', { map: canvasTex(1024, 160, (c, Wc, Hc) => drawCarved(c, Wc, Hc, name)), roughness: 0.6 }), 0, ny, 0.09, g)); np.receiveShadow = true;
  box(npw + 0.16, 0.62, 0.08, st, 0, ny, 0.04, g, 0.01); box(npw + 0.1, 0.05, 0.12, M.snow, 0, ny + 0.33, 0.07, g, 0.015);
  // two wall lanterns by the door
  for (const s of [-1, 1]) { const L = grp(g, s * 1.5, base + 2.2, 0.15); box(0.18, 0.3, 0.18, M.iron, 0, 0, 0.05, L, 0.01); const gl = noInk(box(0.13, 0.22, 0.13, glowMat('#ffe0a0', 0.9), 0, 0, 0.05, L, 0.01)); gl.castShadow = false; box(0.22, 0.04, 0.22, M.iron, 0, 0.17, 0.05, L, 0.005); }
  g.userData.name = np;
  return g; }

// ===================================================================================================================
// THE YARD. Emerson Hall front wall z = -5, portico x -4.3..4.3 / z -5..-2.75 / top 1.02, steps to z -0.95.
// ===================================================================================================================
export function buildYard(THREE_, set) { THREE = THREE_; TAPE_T = null;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'yard'; const U = g.userData; U.names = {};
  const T = { brick: brickTex({ seed: 91 }), brick2: brickTex({ seed: 92, cols: ['#9a3a2a', '#a8442e', '#8a3222', '#b04c34'], mortar: '#d8d0c4' }), brick3: brickTex({ seed: 93, cols: ['#c25a3c', '#cc6644', '#b8503a', '#d4704c'], mortar: '#efe6d8' }),
    stone: stoneTex({ base: '#ddceb4', seed: 4 }), snow: snowTex(5), path: pathTex(21), conc: concreteTex(33) };
  T.snow.map.repeat.set(70, 70); T.snow.normalMap.repeat.set(70, 70);
  M = { stone: texM(T.stone, { roughness: 0.75 }), white: std('#f8f6f0', { roughness: 0.5 }), snow: std('#f8fbff', { roughness: 0.85 }), snowBank: std('#f2f6ff', { roughness: 0.9, flatShading: true }),
    iron: std('#1c1e24', { roughness: 0.45, metalness: 0.5 }), bark: std('#5e5048', { roughness: 0.9, flatShading: true }), pine: std('#1e6a4a', { roughness: 0.7, flatShading: true }), pine2: std('#2a7a52', { roughness: 0.7, flatShading: true }),
    chrome: std('#d0d4dc', { metalness: 0.85, roughness: 0.22 }), brass: std('#d8a83a', { metalness: 0.8, roughness: 0.28 }), orange: std('#ff6a1a', { roughness: 0.45 }), reflect: std('#ffffff', { roughness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.15 }),
    roof: std('#ffffff', { map: roofTex(8), roughness: 0.85, flatShading: true }), roofDark: std('#4a5262', { roughness: 0.6, flatShading: true }), lampGlass: [],
    fan: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2, map: canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#3a5a8a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,220,150,.45)'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f6f4ee'; c.lineWidth = 8; for (let i = 0; i <= 6; i++) { const a = P + i / 6 * P; c.beginPath(); c.moveTo(W / 2, H); c.lineTo(W / 2 + Math.cos(a) * W, H + Math.sin(a) * W); c.stroke(); } c.beginPath(); c.arc(W / 2, H, 40, P, 0); c.stroke(); }) }) };
  M.win = [winTex(1), winTex(2), winTex(3), winTex(4)];
  M.innerGlass = new THREE.MeshStandardMaterial({ roughness: 0.1, metalness: 0.3, map: canvasTex(128, 400, (c, W, H) => { const gg = c.createLinearGradient(0, 0, W * 0.4, H); gg.addColorStop(0, '#b8d4ec'); gg.addColorStop(0.5, '#5a7aa0'); gg.addColorStop(1, '#3a4a6a'); c.fillStyle = gg; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,230,190,.35)'; c.fillRect(0, H * 0.55, W, H * 0.45); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(W * 0.1, H); c.lineTo(W * 0.6, 0); c.lineTo(W * 0.85, 0); c.lineTo(W * 0.35, H); c.fill(); c.fillStyle = '#e8eaee'; c.fillRect(W * 0.2, H * 0.12, W * 0.6, 30); c.fillStyle = '#c41a1a'; c.font = '800 20px Poppins'; c.fillText('NO ENTRY', W * 0.24, H * 0.12 + 22); }) });

  // ---- ground: snowy lawn, brick paths with granite curbs, a plaza before the steps
  { const gr = add(new THREE.Mesh(new THREE.PlaneGeometry(320, 320), texM(T.snow, { roughness: 0.9 })), 0, 0, 0, g); gr.rotation.x = -P / 2; gr.castShadow = false; gr.userData.noInk = true;
    const pm = texM(T.path, { roughness: 0.8 }), curb = std('#a8acb4', { roughness: 0.7 });
    const path = (x0, x1, z0, z1) => { const m = add(new THREE.Mesh((() => { const w = x1 - x0, d = z1 - z0, gg = new THREE.BoxGeometry(w, 0.04, d); const uv = gg.attributes.uv, pos = gg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + (x0 + x1) / 2) / 1.6, (pos.getZ(i) + (z0 + z1) / 2) / 1.6); return gg; })(), pm), (x0 + x1) / 2, 0.02, (z0 + z1) / 2, g); m.castShadow = false; m.userData.noInk = true; return m; };
    path(-1.7, 1.7, -1.0, 16.6); path(-11, 12.5, 7.0, 9.2); path(-4.6, 4.6, -1.0, 2.6); path(-9, 9, -5.0, -1.0);
    const kerb = (x0, x1, z0, z1) => noInk(box(x1 - x0, 0.07, z1 - z0, curb, (x0 + x1) / 2, 0.035, (z0 + z1) / 2, g, 0.01));
    for (const s of [-1, 1]) { kerb(s > 0 ? 1.7 : -1.82, s > 0 ? 1.82 : -1.7, 2.6, 7.0); kerb(s > 0 ? 1.7 : -1.82, s > 0 ? 1.82 : -1.7, 9.2, 16.6); kerb(s > 0 ? 4.6 : -4.72, s > 0 ? 4.72 : -4.6, -1.0, 2.6); }
    kerb(-4.72, -1.7, 2.6, 2.72); kerb(1.7, 4.72, 2.6, 2.72); kerb(-11, -1.82, 6.88, 7.0); kerb(1.82, 12.5, 6.88, 7.0); kerb(-11, -1.82, 9.2, 9.32); kerb(1.82, 12.5, 9.2, 9.32);
    // shovelled snowbanks along the paths
    snowbank(g, -2.35, 4.8, 3.4, 0.5, 0.4, P / 2, 3); snowbank(g, 2.35, 4.8, 3.4, 0.5, 0.4, P / 2, 4); snowbank(g, -2.35, 12.9, 6.4, 0.55, 0.45, P / 2, 5); snowbank(g, 2.35, 12.9, 6.4, 0.55, 0.45, P / 2, 6);
    snowbank(g, -6.3, 9.85, 8.4, 0.55, 0.4, 0, 7); snowbank(g, 7.2, 9.85, 9.4, 0.55, 0.4, 0, 8); snowbank(g, -6.4, 6.35, 8.6, 0.55, 0.4, 0, 9); snowbank(g, 7.6, 6.35, 9.4, 0.55, 0.4, 0, 10);
    snowbank(g, -5.2, 1.0, 2.6, 0.5, 0.35, P / 2, 11); snowbank(g, 5.2, 0.4, 2.2, 0.5, 0.35, P / 2, 12); }

  // ================= EMERSON HALL =================
  const HZ = -5.0, PL = 1.02, X9 = 9, TOPW = 7.54, CORN = 8.2, st = M.stone, wh = M.white;
  { const H = grp(g);
    // plinth, brick walls (front in pieces round the door opening), side walls
    tbox(18.2, PL, 12.2, T.stone, 2, 0, PL / 2, HZ - 6.05, H);
    const bw = (w, h, x, y) => tbox(w, h, 0.4, T.brick, 1.6, x, y, HZ - 0.2, H);
    bw(X9 - 0.9, TOPW - PL, -(X9 + 0.9) / 2, (TOPW + PL) / 2).castShadow = false; bw(X9 - 0.9, TOPW - PL, (X9 + 0.9) / 2, (TOPW + PL) / 2).castShadow = false; bw(1.8, TOPW - 4.32, 0, (TOPW + 4.32) / 2);
    for (const s of [-1, 1]) tbox(0.4, TOPW - PL, 11.6, T.brick, 1.6, s * (X9 - 0.2), (TOPW + PL) / 2, HZ - 6.2, H).castShadow = false;
    tbox(18, TOPW - PL, 0.4, T.brick, 1.6, 0, (TOPW + PL) / 2, HZ - 11.8, H).castShadow = false;
    // quoins on the four front-ish corners (front face and the sides)
    { const q = []; for (const s of [-1, 1]) for (let i = 0; PL + i * 0.42 < TOPW - 0.2; i++) { const L = i % 2 ? 0.36 : 0.6; q.push(boxG(L, 0.38, 0.06, s * (X9 - L / 2 + 0.02), PL + 0.21 + i * 0.42, HZ + 0.03)); q.push(boxG(0.06, 0.38, L, s * (X9 + 0.03), PL + 0.21 + i * 0.42, HZ - L / 2 + 0.02)); } merged(q, st, H); }
    // plinth top moulding, string course between the floors, the frieze band and the main cornice with dentils
    box(18.3, 0.12, 0.16, st, 0, PL + 0.02, HZ + 0.06, H, 0.01); box(18.3, 0.18, 0.1, st, 0, 4.62, HZ + 0.05, H, 0.01);
    for (const s of [-1, 1]) { box(0.1, 0.18, 12.2, st, s * (X9 + 0.05), 4.62, HZ - 6.1, H, 0.01); box(0.16, 0.12, 12.2, st, s * (X9 + 0.06), PL + 0.02, HZ - 6.1, H, 0.01); }
    tbox(18.4, CORN - TOPW, 0.3, T.stone, 2, 0, (CORN + TOPW) / 2, HZ - 0.05, H); for (const s of [-1, 1]) tbox(0.3, CORN - TOPW, 12.4, T.stone, 2, s * (X9 + 0.05), (CORN + TOPW) / 2, HZ - 6.2, H);
    box(18.9, 0.34, 12.9, st, 0, CORN + 0.17, HZ - 6.1, H, 0.03).castShadow = false; box(18.8, 0.07, 12.8, M.snow, 0, CORN + 0.37, HZ - 6.1, H, 0.03).castShadow = false;
    { const d = []; for (let u = -9.25; u <= 9.25; u += 0.3) d.push(boxG(0.13, 0.14, 0.14, u, CORN - 0.05, HZ + 0.32)); for (const s of [-1, 1]) for (let w = HZ - 0.2; w > HZ - 12.3; w -= 0.3) d.push(boxG(0.14, 0.14, 0.13, s * (X9 + 0.32), CORN - 0.05, w)); merged(d, st, H); }
    // the roof (hipped, snowy slate), two chimneys, the cupola
    roof(H, 18.8, 12.8, 3.2, 0.36, 0, CORN + 0.33, HZ - 6.1, M.roof); for (const s of [-1, 1]) chimney(H, s * 6.6, CORN + 0.8, HZ - 8.5, T);
    cupola(H, 0, CORN + 3.5, HZ - 6.1, 1.0);
    // windows: ground floor (y 2.9) and upper floor (y 6.0) on the wings; upper ones behind the portico; side walls
    let v = 0; for (const s of [-1, 1]) for (const u of [5.3, 7.6]) { win(H, s * u, 2.95, HZ, 1.1, 2.0, { v: v++ }); win(H, s * u, 6.05, HZ, 1.1, 1.9, { v: v++ });
      // basement grilles in the plinth
      const bg = grp(H, s * u, 0.52, HZ + 0.01); box(1.0, 0.5, 0.06, std('#2a2c34'), 0, 0, 0.02, bg, 0.01); for (let i = 0; i < 6; i++) noInk(cyl(0.012, 0.012, 0.5, M.iron, -0.42 + i * 0.17, 0, 0.07, bg, 5)); box(1.2, 0.08, 0.16, st, 0, -0.29, 0.06, bg, 0.01); }
    for (const u of [-2.4, 0, 2.4]) win(H, u, 5.95, HZ, 1.0, 1.7, { v: v++ });
    for (const s of [-1, 1]) for (const zz of [-7.2, -9.8, -12.4]) { win(H, s * X9, 2.95, zz, 1.1, 2.0, { v: v++, ry: s * P / 2 }).position.x = s * (X9 + 0.0); win(H, s * X9, 6.05, zz, 1.1, 1.9, { v: v++, ry: s * P / 2 }); }

    // ---- DOOR: stone surround, transom fanlight, two panelled leaves hinged at x = +-0.9; vestibule behind
    for (const s of [-1, 1]) box(0.3, 3.3, 0.16, st, s * 1.05, PL + 1.65, HZ + 0.08, H, 0.01);
    box(2.5, 0.28, 0.28, st, 0, 4.47, HZ + 0.14, H, 0.02); box(2.7, 0.12, 0.36, st, 0, 4.66, HZ + 0.18, H, 0.02); box(2.6, 0.05, 0.3, M.snow, 0, 4.745, HZ + 0.19, H, 0.015);
    box(1.8, 0.07, 0.12, st, 0, PL + 2.73, HZ - 0.02, H, 0.006);   // transom bar
    { const tr = noInk(plane(1.8, 0.56, std('#ffffff', { map: canvasTex(360, 112, (c, W, Hc) => { c.fillStyle = '#3a5a8a'; c.fillRect(0, 0, W, Hc); c.fillStyle = 'rgba(255,214,150,.5)'; c.fillRect(0, 0, W, Hc); c.strokeStyle = '#f6f4ee'; c.lineWidth = 6; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(i * W / 6, 0); c.lineTo(i * W / 6, Hc); c.stroke(); } c.strokeRect(3, 3, W - 6, Hc - 6); }), roughness: 0.2, emissive: '#ffd8a0', emissiveIntensity: 0.25 }), 0, PL + 3.04, HZ - 0.1, H)); }
    const DH = 2.7, leafMat = std('#1f4a3a', { roughness: 0.42 }), panelMat = std('#2a5a48', { roughness: 0.42 }), dglass = std('#2a3c5a', { roughness: 0.08, metalness: 0.5, emissive: '#ffd8a0', emissiveIntensity: 0.12 });
    const leaf = (s) => { const L = grp(H, s * 0.9, PL, HZ - 0.12); const d = -s;   // leaf extends toward the centre (d = +x for the left leaf)
      box(0.88, DH, 0.07, leafMat, d * 0.45, DH / 2, 0, L, 0.01);
      for (const zz of [-1, 1]) { box(0.6, 0.7, 0.025, panelMat, d * 0.45, 0.55, zz * 0.045, L, 0.008); noInk(plane(0.56, 0.86, dglass, d * 0.45, 1.75, zz * 0.04, L, zz > 0 ? 0 : P)); for (const yy of [1.75]) noInk(box(0.56, 0.035, 0.02, leafMat, d * 0.45, yy, zz * 0.045, L, 0)); noInk(box(0.035, 0.86, 0.02, leafMat, d * 0.45, 1.75, zz * 0.045, L, 0)); }
      for (const zz of [-1, 1]) { box(0.3, 0.05, 0.05, M.brass, d * 0.68, 1.12, zz * 0.08, L, 0.012); for (const q of [0.56, 0.8]) noInk(cyl(0.014, 0.014, 0.05, M.brass, d * q, 1.12, zz * 0.055, L, 6)).rotation.x = P / 2; }
      box(0.04, 0.12, 0.09, M.brass, d * 0.02, 0.5, 0, L, 0.005); box(0.04, 0.12, 0.09, M.brass, d * 0.02, 2.2, 0, L, 0.005);
      return L; };
    const DLe = leaf(-1), DRi = leaf(1); U.doorL = DLe; U.doorR = DRi;
    U.hallDoors = (k) => { k = Math.max(0, Math.min(1, k)); DLe.rotation.y = -k * 1.5; DRi.rotation.y = k * 1.5; };
    // vestibule: marble floor, cream walls, inner glass doors with a glowing EXIT sign, a pendant
    { const VZ0 = HZ - 0.4, VZ1 = HZ - 3.2, cream = std('#f2e8d4', { roughness: 0.7 });
      const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.8), std('#ffffff', { map: canvasTex(256, 320, (c, W, Hc) => { for (let j = 0; j < 10; j++) for (let i = 0; i < 8; i++) { c.fillStyle = (i + j) % 2 ? '#2a2c34' : '#f4f0e8'; c.fillRect(i * 32, j * 32, 32, 32); } }), roughness: 0.3 })), 0, PL + 0.012, (VZ0 + VZ1) / 2, H); fl.rotation.x = -P / 2; fl.castShadow = false; fl.userData.noInk = true;
      for (const s of [-1, 1]) noInk(box(0.1, 3.3, 2.8, cream, s * 1.15, PL + 1.65, (VZ0 + VZ1) / 2, H, 0)); noInk(box(2.4, 0.1, 2.8, cream, 0, PL + 3.3, (VZ0 + VZ1) / 2, H, 0)); noInk(box(2.4, 3.3, 0.1, cream, 0, PL + 1.65, VZ1, H, 0));
      for (const s of [-1, 1]) { box(0.9, 2.5, 0.05, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), s * 0.48, PL + 1.25, VZ1 + 0.08, H, 0.01); noInk(plane(0.74, 2.3, M.innerGlass, s * 0.48, PL + 1.25, VZ1 + 0.11, H)); box(0.05, 0.4, 0.05, M.chrome, s * 0.12, PL + 1.1, VZ1 + 0.14, H, 0.01); }
      const ex = noInk(box(0.46, 0.2, 0.06, glowMat('#ff2a2a', 1.6), 0, PL + 2.85, VZ1 + 0.12, H, 0.01)); ex.castShadow = false;
      noInk(plane(0.42, 0.16, new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (c, W, Hc) => { c.fillStyle = '#c4121a'; c.fillRect(0, 0, W, Hc); ctext(c, 'EXIT', W / 2, Hc / 2 + 2, W * 0.8, 76, '#ffffff'); }), toneMapped: false }), 0, PL + 2.85, VZ1 + 0.152, H));
      cyl(0.01, 0.01, 0.6, M.iron, 0, PL + 3.0, (VZ0 + VZ1) / 2, H, 4); noShadow(noInk(sph(0.16, glowMat('#fff0d0', 1.2), 0, PL + 2.62, (VZ0 + VZ1) / 2, H, 12, 8)));
      { const nb = noInk(plane(0.6, 0.8, std('#ffffff', { map: canvasTex(240, 320, (c, W, Hc) => { c.fillStyle = '#b8864a'; c.fillRect(0, 0, W, Hc); const PC = ['#fff', '#ffe46a', '#9ad8ff', '#ff9ab8', '#fff']; for (let i = 0; i < 7; i++) { c.fillStyle = PC[i % 5]; c.save(); c.translate(30 + (i % 3) * 70, 40 + Math.floor(i / 3) * 100); c.rotate((i % 2 - 0.5) * 0.12); c.fillRect(0, 0, 60, 80); c.fillStyle = '#4a4a5a'; for (let q = 0; q < 5; q++) c.fillRect(6, 10 + q * 12, 40, 4); c.restore(); } }), roughness: 0.8 }), -1.095, PL + 1.6, HZ - 1.6, H, P / 2)); }
      pointLight(set, '#ffe8c8', 0.9, 4, 0, PL + 2.5, HZ - 1.8, H, 'fixed'); }
    // bronze plaque left of the door
    { const pq = grp(H, -2.0, PL + 1.75, HZ); box(0.66, 0.46, 0.04, std('#8a6a2a', { metalness: 0.7, roughness: 0.35 }), 0, 0, 0.02, pq, 0.01);
      noInk(plane(0.6, 0.4, std('#ffffff', { map: canvasTex(300, 200, (c, W, Hc) => { c.fillStyle = '#a07a32'; c.fillRect(0, 0, W, Hc); c.strokeStyle = '#e8c870'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, Hc - 16); ctext(c, 'EMERSON HALL', W / 2, Hc * 0.36, W * 0.8, 34, '#fff0c0'); ctext(c, 'DEPARTMENT OF', W / 2, Hc * 0.6, W * 0.8, 20, '#f4e0a0', 700); ctext(c, 'PHILOSOPHY', W / 2, Hc * 0.76, W * 0.8, 22, '#f4e0a0', 700); }), roughness: 0.3, metalness: 0.6 }), 0, 0, 0.042, pq)); }

    // ---- FIRE ALARM: bell + strobe at (1.85, 3.3), pull station at y 2.25
    { const AX = 1.85, red = std('#d41a1a', { roughness: 0.3, metalness: 0.25 }); const AL = grp(H, AX, 3.3, HZ);
      box(0.36, 0.36, 0.06, red, 0, 0, 0.03, AL, 0.012); box(0.26, 0.26, 0.04, std('#a81212', { roughness: 0.4 }), 0, 0, 0.07, AL, 0.01);
      const bell = add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 22, 10, 0, P * 2, 0, P / 2), std('#e41e1e', { roughness: 0.18, metalness: 0.45 })), 0, 0, 0.1, AL); bell.rotation.x = P / 2;
      cyl(0.03, 0.03, 0.04, std('#c8ccd4', { metalness: 0.8, roughness: 0.2 }), 0, 0, 0.29, AL, 10).rotation.x = P / 2;
      box(0.1, 0.07, 0.08, std('#a81212', { roughness: 0.4 }), 0, -0.2, 0.1, AL, 0.012); const ham = grp(AL, 0, -0.2, 0.15); sph(0.022, M.iron, 0, 0.03, 0.03, ham, 8, 6); U.alarmHammer = ham;
      const SB = grp(H, AX, 3.66, HZ); box(0.26, 0.24, 0.1, red, 0, 0, 0.05, SB, 0.015);
      const strobe = liveGlow('#fff4f0', 0.3, { roughness: 0.1 }); const lens = box(0.17, 0.09, 0.06, strobe, 0, 0.04, 0.11, SB, 0.02); lens.castShadow = false; lens.userData.noInk = true; U.alarmStrobe = strobe;
      noInk(plane(0.18, 0.06, new THREE.MeshBasicMaterial({ map: canvasTex(180, 60, (c, W, Hc) => { c.fillStyle = '#d41a1a'; c.fillRect(0, 0, W, Hc); ctext(c, 'FIRE', W / 2, Hc / 2 + 2, W * 0.8, 46, '#ffffff'); }) }), 0, -0.065, 0.1005, SB));
      const halo = noInk(sph(0.11, new THREE.MeshBasicMaterial({ color: '#ffe8e0', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), 0, 0.04, 0.13, SB, 12, 8)); halo.castShadow = false; halo.scale.set(1.6, 0.9, 0.6); U.alarmHalo = halo;
      const PSN = grp(H, AX, PL + 1.2, HZ); box(0.17, 0.24, 0.07, red, 0, 0, 0.035, PSN, 0.015); box(0.1, 0.04, 0.04, std('#f4f4f4'), 0, 0.02, 0.085, PSN, 0.008);
      noInk(plane(0.15, 0.06, new THREE.MeshBasicMaterial({ map: canvasTex(150, 60, (c, W, Hc) => { c.fillStyle = '#d41a1a'; c.fillRect(0, 0, W, Hc); ctext(c, 'FIRE', W / 2, Hc / 2 + 2, W * 0.8, 46, '#ffffff'); }) }), 0, 0.085, 0.0705, PSN));
      noInk(plane(0.15, 0.04, new THREE.MeshBasicMaterial({ map: canvasTex(150, 40, (c, W, Hc) => { c.fillStyle = '#d41a1a'; c.fillRect(0, 0, W, Hc); ctext(c, 'PULL DOWN', W / 2, Hc / 2 + 1, W * 0.86, 26, '#ffffff', 700); }) }), 0, -0.07, 0.0705, PSN));
      { const cm = std('#9a9ea8', { metalness: 0.5 }); rod([AX + 0.085, PL + 1.32, HZ + 0.02], [AX + 0.24, PL + 1.45, HZ + 0.02], 0.012, cm, H, 6); rod([AX + 0.24, PL + 1.45, HZ + 0.02], [AX + 0.24, 3.25, HZ + 0.02], 0.012, cm, H, 6); rod([AX + 0.24, 3.25, HZ + 0.02], [AX + 0.18, 3.3, HZ + 0.02], 0.012, cm, H, 6); }   // conduit
      const al = new THREE.PointLight('#ff6a5a', 0, 5, 1.4); al.position.set(AX, 3.5, HZ + 0.6); H.add(al); U.alarmLight = al; }
    U.alarm = (on, t = 0) => { const ph = ((t % 1) + 1) % 1, pulse = on ? (ph < 0.05 ? ph / 0.05 : Math.exp(-(ph - 0.05) * 7)) : 0;
      U.alarmStrobe.emissiveIntensity = 0.3 + pulse * 6; U.alarmLight.intensity = pulse * 3.0; U.alarmHalo.material.opacity = pulse * 0.55;
      U.alarmHammer.position.y = -0.2 + (on ? Math.max(0, Math.sin(t * 2 * P * 18)) * 0.012 : 0); };

    // ---- PORTICO: platform, steps with cheek walls, four Ionic columns, pilasters, ceiling, entablature, pediment
    tbox(8.6, PL, 2.25, T.stone, 2, 0, PL / 2, -3.875, H);
    box(8.7, 0.1, 2.35, st, 0, PL - 0.05, -3.875, H, 0.02);
    for (let i = 0; i < 5; i++) { const top = PL - (i + 1) * 0.17, z0 = -2.75 + i * 0.3; const s = tbox(6.8, top + 0.0001, 0.3 + 0.02, T.stone, 2, 0, top / 2, z0 + 0.15, H); s.userData.noInk = false;
      box(6.82, 0.035, 0.05, st, 0, top - 0.005, z0 + 0.3, H, 0.01);
      for (const sx of [-1, 1]) { const dr = box(0.5 - i * 0.03, 0.05, 0.28, M.snow, sx * (3.15 + i * 0.01), top + 0.02, z0 + 0.15, H, 0.02); dr.castShadow = false; } }
    // cheek walls stepping down either side of the steps, with stone urns on the bottom blocks
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const h = PL + 0.25 - i * 0.36, z0 = -2.75 + i * 0.6; tbox(0.9, h, 0.6, T.stone, 2, s * 3.85, h / 2, z0 + 0.3, H); box(1.0, 0.1, 0.7, st, s * 3.85, h + 0.03, z0 + 0.3, H, 0.02); box(0.92, 0.07, 0.62, M.snow, s * 3.85, h + 0.1, z0 + 0.3, H, 0.03); }
      const ur = grp(H, s * 3.85, 0.62, -0.95 - 0.3 + 0.0); cyl(0.16, 0.22, 0.12, st, 0, 0.06, 0, ur, 10); cyl(0.3, 0.14, 0.4, st, 0, 0.32, 0, ur, 10); cyl(0.34, 0.34, 0.06, st, 0, 0.55, 0, ur, 10); const sn = sph(0.3, M.snow, 0, 0.57, 0, ur, 10, 6); sn.scale.y = 0.35; }
    for (const s of [-1, 1]) { rod([s * 2.0, 0.17 + 0.9, -1.4], [s * 2.0, PL + 0.9, -2.85], 0.025, M.iron, H, 8); for (const zz of [-1.4, -2.1, -2.8]) { const yy = zz < -2.7 ? PL : 0.17 + (PL - 0.17) * (-1.4 - zz) / 1.45; rod([s * 2.0, yy, zz], [s * 2.0, yy + 0.9, zz], 0.02, M.iron, H, 6); } }
    const CX = [-3.5, -1.2, 1.2, 3.5], CZ = -3.2, SH = 5.5;
    for (const cx of CX) { const C = grp(H, cx, PL, CZ); box(0.82, 0.16, 0.82, st, 0, 0.08, 0, C, 0.02); cyl(0.38, 0.4, 0.1, st, 0, 0.2, 0, C, 16); cyl(0.34, 0.37, 0.08, st, 0, 0.29, 0, C, 16);
      const sh = cyl(0.29, 0.33, SH, std('#e8dcc4', { roughness: 0.55, flatShading: true }), 0, 0.33 + SH / 2, 0, C, 20); sh.castShadow = true;
      cyl(0.33, 0.29, 0.1, st, 0, 0.38 + SH, 0, C, 16); box(0.84, 0.12, 0.84, st, 0, 0.49 + SH + 0.1, 0, C, 0.02);
      for (const s of [-1, 1]) { const vo = cyl(0.13, 0.13, 0.76, st, s * 0.36, 0.44 + SH, 0, C, 14); vo.rotation.x = P / 2; noInk(cyl(0.06, 0.06, 0.78, std('#d8d0c0'), s * 0.36, 0.44 + SH, 0, C, 10)).rotation.x = P / 2; }
      box(0.82, 0.05, 0.82, M.snow, 0, 0.1 + 0.16 + 0.01, 0, C, 0.02).scale.set(0.6, 1, 0.6); }
    for (const cx of [-3.5, 3.5]) { box(0.66, TOPW - PL - 0.1, 0.12, st, cx, (TOPW + PL) / 2, HZ + 0.06, H, 0.01); }
    const ENT = PL + 0.6 + SH;   // underside of the architrave (~7.12)
    box(8.9, TOPW - ENT, 2.4, st, 0, (TOPW + ENT) / 2, -3.9, H, 0.02);                // architrave + portico ceiling block
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) noInk(box(2.4, 0.06, 0.7, std('#e8e0ce', { roughness: 0.7 }), -2.75 + i * 2.75, ENT - 0.03, -4.55 + j * 0.9, H, 0.01));
    noInk(box(8.92, 0.05, 0.05, st, 0, ENT + 0.14, -2.69, H, 0.01)); noInk(box(8.92, 0.05, 0.05, st, 0, ENT + 0.27, -2.69, H, 0.01));
    tbox(9.0, CORN - TOPW, 2.5, T.stone, 2, 0, (CORN + TOPW) / 2, -3.92, H);           // frieze block
    const nameP = noInk(plane(5.6, 0.5, std('#ffffff', { map: canvasTex(1600, 144, (c, W, Hc) => drawCarved(c, W, Hc, 'EMERSON HALL', { spacing: 0.3, border: false, bg: '#ece2cc', ink: '#2a221a', wt: 800, size: 0.66 })), roughness: 0.65 }), 0, (CORN + TOPW) / 2, -2.665, H)); nameP.receiveShadow = true; U.names.emerson = nameP;
    for (const s of [-1, 1]) { const ro = add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 6, 14), st), s * 3.6, (CORN + TOPW) / 2, -2.65, H); }
    box(9.5, 0.34, 2.85, st, 0, CORN + 0.17, -3.82, H, 0.03); box(9.4, 0.07, 2.75, M.snow, 0, CORN + 0.37, -3.82, H, 0.03);
    { const d = []; for (let u = -4.5; u <= 4.5; u += 0.3) d.push(boxG(0.13, 0.14, 0.14, u, CORN - 0.05, -2.62)); merged(d, st, H); }
    // pediment with raking cornices, snow, an oculus and a carved wreath
    { const PB = CORN + 0.34, PHt = 2.1, half = 4.55; const sh = new THREE.Shape(); sh.moveTo(-half, 0); sh.lineTo(half, 0); sh.lineTo(0, PHt); sh.closePath();
      const pg = new THREE.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false }); pg.translate(0, 0, -2.6); const pe = add(new THREE.Mesh(pg, texM(T.stone, { roughness: 0.75 })), 0, PB, -2.76, H); pe.castShadow = false;
      const ang = Math.atan2(PHt, half), L = Math.hypot(half, PHt) + 0.35;
      for (const s of [-1, 1]) { const rk = grp(H, s * half / 2, PB + PHt / 2, -2.6, 0); rk.rotation.z = -s * ang; box(L, 0.3, 0.42, st, 0, 0.06, 0, rk, 0.02); box(L, 0.08, 0.38, M.snow, 0, 0.25, 0.0, rk, 0.03);
        const d = []; for (let u = -L / 2 + 0.2; u < L / 2 - 0.1; u += 0.3) d.push(boxG(0.13, 0.13, 0.12, u, -0.15, 0.16)); merged(d, st, rk); }
      const oc = add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 8, 24), st), 0, PB + 0.8, -2.72, H); noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), M.fan), 0, PB + 0.8, -2.745, H)).castShadow = false;
      for (const s of [-1, 1]) { const sw = add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 6, 14, P), st), s * 1.05, PB + 0.95, -2.72, H); sw.rotation.z = P; sw.scale.y = 0.55; sph(0.09, st, s * 0.63, PB + 0.95, -2.72, H, 10, 8); sph(0.09, st, s * 1.47, PB + 0.95, -2.72, H, 10, 8); }
      box(1.2, 0.06, 0.2, M.snow, 0, PB + 0.04, -2.66, H, 0.02); }
    // hanging lantern under the portico
    { const LN = grp(H, 0, ENT - 0.05, -4.1); rod([0, 0, 0], [0, -0.7, 0], 0.012, M.iron, LN, 4); const lb = grp(LN, 0, -1.0, 0); box(0.4, 0.06, 0.4, M.iron, 0, 0.28, 0, lb, 0.01); const lg = noInk(box(0.3, 0.46, 0.3, glowMat('#ffe2a8', 1.1), 0, 0.02, 0, lb, 0.02)); lg.castShadow = false;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.012, 0.012, 0.52, M.iron, sx * 0.16, 0.02, sz * 0.16, lb, 4); box(0.4, 0.05, 0.4, M.iron, 0, -0.24, 0, lb, 0.01); const cp = add(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.2, 4), M.iron), 0, 0.4, 0, lb); cp.rotation.y = P / 4; }
    pointLight(set, '#ffe6c0', 1.1, 7, 0, ENT - 1.4, -3.9, H, 'fixed'); pointLight(set, '#fff0dc', 0.7, 6, 2.6, 4.0, -3.4, H, 'fixed'); pointLight(set, '#fff0dc', 0.6, 6, -2.6, 4.0, -3.4, H, 'fixed');
    // snow drifts banked against the plinth along both wings
    for (const s of [-1, 1]) snowbank(H, s * 6.6, HZ + 0.25, 4.6, 0.45, 0.55, 0, 20 + s);
  }

  // ================= other buildings, the steeple, the fence =================
  { const sev = brickHall(g, -11, 8.1, P / 2, { W: 18, D: 12, floors: 3, fh: 3.2, name: 'SEVER HALL', entry: 'arch', seed: 4 }, { ...T, brick: T.brick2 });
    const tha = brickHall(g, 12.5, 8.1, -P / 2, { W: 17, D: 11, floors: 3, fh: 3.1, name: 'THAYER HALL', entry: 'portal', seed: 7 }, { ...T, brick: T.brick3 });
    U.names.sever = sev.userData.name; U.names.thayer = tha.userData.name; }
  // SCIENCE CENTER: stepped concrete masses with dark glass ribbon windows (back left)
  { const SC = grp(g, -23, 0, -15, 0.62), cm = texM(T.conc, { roughness: 0.85 }), gl = std('#2a4a6a', { roughness: 0.08, metalness: 0.6, emissive: '#6a9ad8', emissiveIntensity: 0.12 });
    const tier = (w, h, d, x, y, z) => { tbox(w, h, d, T.conc, 3, x, y + h / 2, z, SC).castShadow = false; box(w + 0.3, 0.3, d + 0.3, cm, x, y + h + 0.15, z, SC, 0.02).castShadow = false; box(w + 0.2, 0.12, d + 0.2, M.snow, x, y + h + 0.36, z, SC, 0.04).castShadow = false;
      for (let f = 0; f < Math.floor(h / 3.2); f++) { const gy = y + 1.6 + f * 3.2; noInk(plane(w - 0.6, 1.3, gl, x, gy, z + d / 2 + 0.02, SC)); noInk(box(w - 0.4, 0.14, 0.3, cm, x, gy - 0.72, z + d / 2 + 0.12, SC, 0.01)); for (let u = -w / 2 + 0.6; u < w / 2 - 0.4; u += 1.5) noInk(box(0.06, 1.3, 0.08, std('#8a9098', { metalness: 0.5 }), x + u, gy, z + d / 2 + 0.05, SC, 0)); } };
    tier(22, 13, 12, 0, 0, -6); tier(18, 9.6, 6, -2, 0, 3); tier(12, 6.4, 5, 3, 0, 8.5);
    box(5, 3.2, 0.2, std('#1e2c40', { roughness: 0.1, metalness: 0.5 }), 3, 1.6, 11.05, SC, 0.02); box(5.6, 0.4, 1.6, cm, 3, 3.4, 11.6, SC, 0.02); box(5.5, 0.1, 1.5, M.snow, 3, 3.65, 11.6, SC, 0.03);
    const sn = noInk(plane(5.6, 0.7, new THREE.MeshStandardMaterial({ map: canvasTex(1024, 128, (c, W, Hc) => { c.clearRect(0, 0, W, Hc); c.font = '700 84px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText('SCIENCE CENTER', W / 2 + 4, Hc / 2 + 6); c.fillStyle = '#2a2e36'; c.fillText('SCIENCE CENTER', W / 2, Hc / 2 + 2); }), transparent: true, alphaTest: 0.1, roughness: 0.5 }), 3, 5.2, 11.02, SC));
    U.names.science = sn; }
  // a white church steeple behind Emerson
  { const S = grp(g, -16, 0, -48), red = brickTex({ seed: 95 }); tbox(5, 12, 5, red, 1.6, 0, 6, 0, S).castShadow = false; box(5.4, 0.4, 5.4, M.stone, 0, 12.2, 0, S, 0.03); box(5.3, 0.12, 5.3, M.snow, 0, 12.46, 0, S, 0.04);
    box(4, 4.5, 4, M.white, 0, 14.65, 0, S, 0.03).castShadow = false; for (let i = 0; i < 4; i++) { const o = grp(S, 0, 14.6, 0, i * P / 2); box(1.2, 2.6, 0.1, std('#2a3448'), 0, -0.2, 2.0, o, 0.02); add(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.12, 4, 12, P), M.white), 0, 1.1, 2.03, o); }
    box(4.4, 0.4, 4.4, M.white, 0, 17.05, 0, S, 0.03); box(4.3, 0.12, 4.3, M.snow, 0, 17.3, 0, S, 0.04);
    cyl(1.5, 1.6, 3.4, M.white, 0, 19.0, 0, S, 8); cyl(1.75, 1.75, 0.3, M.white, 0, 20.8, 0, S, 8); cyl(1.75, 1.75, 0.1, M.snow, 0, 21.0, 0, S, 8);
    add(new THREE.Mesh(new THREE.ConeGeometry(1.4, 9, 8), M.white), 0, 25.5, 0, S); sph(0.2, M.brass, 0, 30.1, 0, S, 10, 8); cyl(0.05, 0.05, 1.6, M.brass, 0, 30.8, 0, S, 6);
    for (let i = 0; i < 4; i++) { const o = grp(S, 0, 10, 0, i * P / 2); cyl(1.0, 1.0, 0.12, M.white, 0, 0, 2.53, o, 24).rotation.x = P / 2; noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), std('#ffffff', { map: canvasTex(128, 128, (c, W, Hc) => { c.fillStyle = '#1a2440'; c.fillRect(0, 0, W, Hc); c.strokeStyle = '#e0b04a'; c.lineWidth = 4; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.stroke(); c.lineCap = 'round'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 24); c.moveTo(64, 64); c.lineTo(94, 70); c.stroke(); }) })), 0, 0, 2.6, o)); } }
  // wrought-iron fence along z = 16 with brick piers and an iron gate (open) at the main path
  { const FZ = 16.4, F = grp(g), bars = [], tips = []; const pier = (x, h = 2.8) => { tbox(0.7, h, 0.7, T.brick, 1.6, x, h / 2, FZ, F); box(0.86, 0.16, 0.86, M.stone, x, h + 0.08, FZ, F, 0.02); const fin = sph(0.2, M.stone, x, h + 0.36, FZ, F, 10, 8); box(0.8, 0.07, 0.8, M.snow, x, h + 0.19, FZ, F, 0.03); const sc = sph(0.17, M.snow, x, h + 0.44, FZ, F, 10, 6); sc.scale.y = 0.5; };
    const run = (x0, x1) => { for (let x = x0 + 0.12; x < x1 - 0.05; x += 0.14) { bars.push(segGeo(V3(x, 0.15, FZ), V3(x, 1.75, FZ), 0.012, 0.012, 4)); tips.push(coneG(0.03, 0.12, x, 1.8, FZ, 4)); }
      bars.push(boxG(x1 - x0, 0.04, 0.03, (x0 + x1) / 2, 0.3, FZ)); bars.push(boxG(x1 - x0, 0.04, 0.03, (x0 + x1) / 2, 1.55, FZ)); bars.push(boxG(x1 - x0, 0.03, 0.03, (x0 + x1) / 2, 1.42, FZ)); };
    const xs = [-11, -8.2, -5.4, -2.2]; for (let i = 0; i < xs.length - 1; i++) run(xs[i] + 0.35, xs[i + 1] - 0.35); const xs2 = [2.2, 5.4, 8.4, 11.5]; for (let i = 0; i < xs2.length - 1; i++) run(xs2[i] + 0.35, xs2[i + 1] - 0.35);
    merged(bars, M.iron, F); merged(tips, M.iron, F); for (const x of [...xs, ...xs2]) pier(x, Math.abs(x) < 3 ? 3.4 : 2.6);
    snowbank(F, -6.6, FZ + 0.1, 8.6, 0.4, 0.3, 0, 31); snowbank(F, 6.9, FZ + 0.1, 8.8, 0.4, 0.3, 0, 32);
    // the gate leaves swung open inward, and an iron overthrow arch with a lantern
    for (const s of [-1, 1]) { const Gt = grp(F, s * 1.85, 0, FZ, s * 1.35), gb = []; for (let u = 0.08; u < 1.75; u += 0.13) { gb.push(segGeo(V3(-s * u, 0.1, 0), V3(-s * u, 2.1 + Math.sin(u / 1.8 * P) * 0.15, 0), 0.013, 0.013, 4)); gb.push(coneG(0.03, 0.12, -s * u, 2.17 + Math.sin(u / 1.8 * P) * 0.15, 0, 4)); }
      gb.push(boxG(1.75, 0.05, 0.04, -s * 0.9, 0.25, 0)); gb.push(boxG(1.75, 0.05, 0.04, -s * 0.9, 1.9, 0)); gb.push(boxG(1.75, 0.04, 0.04, -s * 0.9, 1.0, 0)); merged(gb, M.iron, Gt); }
    { const arc = add(new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.04, 5, 30, P), M.iron), 0, 3.3, FZ, F); const arc2 = add(new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.03, 5, 30, P), M.iron), 0, 3.3, FZ, F);
      const sc = []; for (let i = 0; i < 9; i++) { const a = i / 8 * P; sc.push(segGeo(V3(Math.cos(a) * 1.55, 3.3 + Math.sin(a) * 1.55, FZ), V3(Math.cos(a) * 1.85, 3.3 + Math.sin(a) * 1.85, FZ), 0.015, 0.015, 4)); } merged(sc, M.iron, F);
      const lan = grp(F, 0, 4.7, FZ); box(0.32, 0.4, 0.32, M.iron, 0, 0, 0, lan, 0.01); noShadow(noInk(box(0.24, 0.3, 0.24, glowMat('#ffe2a8', 0.8), 0, 0, 0, lan, 0.01))); const cp = add(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.2, 4), M.iron), 0, 0.3, 0, lan); cp.rotation.y = P / 4; } }

  // ================= trees, lamps, benches, bikes =================
  bareTree(g, -6.2, 5.0, 1.15, 3); bareTree(g, 7.6, 7.6, 1.25, 5); bareTree(g, -7.0, 13.0, 1.1, 7); bareTree(g, 6.8, 13.4, 1.05, 9); bareTree(g, -4.4, 13.6, 0.85, 11); bareTree(g, 10.2, 2.6, 0.9, 13); bareTree(g, -8.6, -1.2, 1.0, 15);
  pine(g, -8.3, -2.3, 1.0, 2); pine(g, 8.9, -4.0, 0.85, 4); pine(g, -9.7, 4.6, 0.75, 6); pine(g, 10.8, 11.5, 0.9, 8); pine(g, -16, -5, 1.6, 10); pine(g, 15, -6, 1.5, 12); pine(g, 4.6, -40, 3.0, 14); pine(g, -16, -38, 3.2, 16);
  for (const [x, z] of [[-2.2, 1.9], [2.2, 1.9], [-2.3, 10.6], [2.3, 10.6], [-6.2, 9.8], [6.6, 9.8]]) lampPost(g, x, z);
  bench(g, -2.75, 12.3, P / 2); bench(g, 2.75, 12.8, -P / 2); bench(g, -6.5, 6.6, 0); bench(g, 9.4, 6.6, 0);
  { const BR = grp(g, -6.2, 0, -3.7); U.bikes = BR; const ir = std('#3a3e48', { metalness: 0.6, roughness: 0.35 });
    for (let i = 0; i < 4; i++) { const x = -0.9 + i * 0.6; rod([x, 0, -0.35], [x, 0.6, -0.35], 0.022, ir, BR, 8); rod([x, 0, 0.15], [x, 0.6, 0.15], 0.022, ir, BR, 8); const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 6, 12, P), ir), x, 0.6, -0.1, BR); t.rotation.y = P / 2; }
    bike(BR, -0.6, 0.15, 0, '#2a6ad8', 1); bike(BR, 0.0, 0.2, 0, '#e8302a', 2); bike(BR, 0.6, 0.1, 0, '#2aa84a', 3); bike(BR, 1.25, 0.6, 0.3, '#ffd23a', 4);
    snowbank(BR, 0, -0.9, 3.0, 0.4, 0.3, 0, 41); }

  // ================= EMERGENCY SCENE =================
  { const A = policeCar(g, -5.0, 1.8, P - 0.5, '12'), B = policeCar(g, 5.4, 4.6, -2.6, '27'); U.police = [A, B];
    U.truck = bombTruck(g, 8.2, -1.4, P / 2);
    U.flash = (t, on = true) => { U.police.forEach((c, i) => { const a = Math.sin((t * 1.5 + i * 0.37) * 2 * P), kr = on ? Math.pow(Math.max(0, a), 0.7) : 0, kb = on ? Math.pow(Math.max(0, -a), 0.7) : 0; const d = c.userData;
        d.red.emissiveIntensity = 0.5 + kr * 4.5; d.blue.emissiveIntensity = 0.5 + kb * 5.5; d.lr.intensity = kr * 3.5; d.lb.intensity = kb * 4.5; });
      const b = Math.sin(t * 1.2 * 2 * P); U.truck.userData.beacons[0].emissiveIntensity = 0.6 + (on ? Math.max(0, b) * 4 : 0); U.truck.userData.beacons[1].emissiveIntensity = 0.6 + (on ? Math.max(0, -b) * 4 : 0); };
    // tape: posts + the two path lamps; sawhorse barricade; cones
    const TP = grp(g); U.tape = TP; const postM = std('#2a2c34', { roughness: 0.4, metalness: 0.3 });
    const post = (x, z) => { const p = grp(TP, x, 0, z); cyl(0.2, 0.22, 0.06, postM, 0, 0.03, 0, p, 10); cyl(0.025, 0.025, 1.0, std('#f4f4f4', { roughness: 0.4 }), 0, 0.53, 0, p, 8); for (let i = 0; i < 3; i++) noInk(cyl(0.027, 0.027, 0.12, std('#ff5a1a', { roughness: 0.4 }), 0, 0.3 + i * 0.28, 0, p, 8)); sph(0.035, postM, 0, 1.05, 0, p, 8, 6); };
    post(-3.6, 2.3); post(4.0, 1.5);
    const tp = [[-3.6, 0.98, 2.3], [-2.2, 1.02, 1.9], [2.2, 1.02, 1.9], [4.0, 0.98, 1.5]];
    for (let i = 0; i < tp.length - 1; i++) { const a = tp[i], b = tp[i + 1]; tapeRibbon(TP, cat(a, b, i === 1 ? 0.14 : 0.08, 12)); }
    for (const [x, z] of [[-2.2, 1.9], [2.2, 1.9]]) { const knot = noInk(add(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 4, 12), new THREE.MeshStandardMaterial({ color: '#ffd21a', roughness: 0.4 })), x, 1.02, z, TP)); knot.rotation.x = P / 2; }
    { const BA = grp(g, 3.3, 2.75, -0.25); U.barricade = BA; const wd = std('#f4f4f0', { roughness: 0.5 });
      for (const s of [-1, 1]) { const lg = grp(BA, s * 0.62, 0, 0); for (const t of [-1, 1]) { const l = box(0.06, 1.1, 0.06, std('#c8ccd4', { metalness: 0.5, roughness: 0.4 }), 0, 0.52, t * 0.16, lg, 0.01); l.rotation.x = t * 0.28; } }
      box(1.5, 0.24, 0.04, wd, 0, 0.92, 0, BA, 0.01); noInk(plane(1.46, 0.2, std('#ffffff', { map: canvasTex(730, 100, (c, W, H) => { for (let i = -2; i < 16; i++) { c.fillStyle = i % 2 ? '#ff6a1a' : '#ffffff'; c.beginPath(); c.moveTo(i * 50, H); c.lineTo(i * 50 + 50, 0); c.lineTo(i * 50 + 100, 0); c.lineTo(i * 50 + 50, H); c.fill(); } }), roughness: 0.4 }), 0, 0.92, 0.021, BA));
      box(1.5, 0.24, 0.04, wd, 0, 0.62, 0, BA, 0.01); noInk(plane(1.46, 0.2, std('#ffffff', { map: canvasTex(730, 100, (c, W, H) => { c.fillStyle = '#ffd21a'; c.fillRect(0, 0, W, H); ctext(c, 'POLICE LINE  DO NOT CROSS', W / 2, H / 2 + 2, W * 0.92, 56, '#1a1a1a'); }), roughness: 0.4 }), 0, 0.62, 0.021, BA)); }
    const CN = grp(g); U.cones = CN; for (const [x, z] of [[-0.9, 2.5], [-1.5, 2.3], [4.75, 2.25], [4.6, 6.9], [6.2, 5.4], [5.0, 0.6], [3.9, -0.4], [-3.4, -0.4]]) cone(CN, x, z);
    // the sniffer dog
    const DOG = shepherd(g); U.dog = DOG; }

  // ================= crowd props: backpacks, an assembly sign =================
  { const CP = grp(g); U.crowdProps = CP;
    const pack = (x, z, ry, col) => { const b = grp(CP, x, 0, z, ry); box(0.34, 0.44, 0.2, std(col, { roughness: 0.6 }), 0, 0.22, 0, b, 0.06); box(0.26, 0.18, 0.08, std(shade(col, 0.8), { roughness: 0.6 }), 0, 0.16, 0.12, b, 0.03); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 4, 10, P), std('#2a2c34')), 0, 0.45, 0, b); h.rotation.y = P / 2; return b; };
    pack(-2.75, 5.7, 0.4, '#e8302a'); pack(2.6, 5.9, -0.6, '#2a6ad8'); pack(-3.9, 6.1, 1.2, '#2aa84a');
    { const S = grp(CP, -1.9, 0, 3.1, 0.35); cyl(0.04, 0.04, 2.2, M.iron, 0, 1.1, 0, S, 8); box(0.8, 0.56, 0.04, std('#1a8a4a', { roughness: 0.4 }), 0, 1.95, 0.05, S, 0.02);
      noInk(plane(0.76, 0.52, std('#ffffff', { map: canvasTex(380, 260, (c, W, H) => { c.fillStyle = '#1a8a4a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
        c.fillStyle = '#ffffff'; for (const [x, s] of [[W * 0.3, 1], [W * 0.5, 1.15], [W * 0.7, 1]]) { c.beginPath(); c.arc(x, 70 * s, 16 * s, 0, 7); c.fill(); rr(c, x - 18 * s, 92 * s, 36 * s, 52 * s, 10); c.fill(); }
        ctext(c, 'ASSEMBLY', W / 2, H * 0.68, W * 0.8, 46, '#ffffff'); ctext(c, 'POINT', W / 2, H * 0.84, W * 0.6, 40, '#ffffff'); }), roughness: 0.4 }), 0, 1.95, 0.072, S)); box(0.84, 0.04, 0.08, M.snow, 0, 2.25, 0.05, S, 0.015); } }

  // ================= painted backdrop + clouds =================
  { const R = 92, HT = 44, ARC = 3.6; const bd = liveScreen(1, 1, 6144, 1024, (x, W, H) => drawCampus(x, W, H, 7)); const mat = new THREE.MeshBasicMaterial({ map: bd.tex, transparent: false, alphaTest: 0.5, side: THREE.BackSide, fog: false });
    bd.mesh.material = mat; bd.mesh.geometry.dispose(); bd.mesh.geometry = new THREE.CylinderGeometry(R, R, HT, 96, 1, true, P - ARC / 2, ARC);
    bd.tex.wrapS = THREE.RepeatWrapping; bd.tex.repeat.x = -1; bd.tex.offset.x = 1; bd.mesh.position.set(0, HT / 2 - 2, -4); bd.mesh.castShadow = false; bd.mesh.receiveShadow = false; g.add(bd.mesh); U.windowBg = bd;
    for (const [x, y, z, s, sd] of [[-150, 80, -330, 14, 1], [60, 95, -360, 18, 2], [230, 70, -300, 13, 3], [-300, 75, -220, 15, 4], [330, 90, -160, 14, 5], [-40, 120, -420, 20, 6]]) { const c = K.cloud(THREE, { seed: sd, n: 10, size: s }); c.position.set(x, y, z); c.traverse(m => { m.userData.noInk = true; m.castShadow = false; m.receiveShadow = false; }); g.add(c); } }

  // ---- fill lights on the facade area (soft), ink, big meshes cast no shadow
  pointLight(set, '#fff4e8', 0.5, 14, 0, 3.5, 2.0, g, 'fixed');
  ink(g, 0.009);
  g.traverse(m => { if (!m.isMesh || !m.geometry || m.userData.ink) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, sz = b.max.clone().sub(b.min).multiply(m.scale); if ([sz.x, sz.y, sz.z].filter(v => Math.abs(v) > 2.6).length >= 2) m.castShadow = false; });

  // ---- anchors (set-local) and cams
  const dogPath = [[2.9, 0, -0.72], [0.7, 0, -0.72]];
  U.anchors = {
    hallDoor: [0, PL, -4.35, 0], stepsTop: [0, PL, -2.95, 0], stepsBottom: [0, 0, -0.7, 0],
    crowd: [[-3.3, 0, 4.4, P + 0.25], [-2.1, 0, 4.8, P + 0.12], [-0.8, 0, 4.5, P + 0.05], [0.6, 0, 5.0, P - 0.06], [1.9, 0, 4.6, P - 0.15], [3.2, 0, 4.9, P - 0.3], [-1.5, 0, 5.9, P + 0.1], [1.3, 0, 6.1, P - 0.1]],
    officer: [[-0.6, 0, 0.9, 0.2], [2.95, 0, 0.55, -2.3], [-2.7, 0, 3.0, 0.5]],
    bombTech: [-1.3, PL, -4.0, 2.6], dogPath, dogHandler: [2.95, 0, 0.55, -2.3], studentSolo: [0.35, 0, 2.8, 0.06],
    alarm: [1.85, 3.3, HZ + 0.25], alarmPull: [1.85, PL + 1.2, HZ + 0.1], nameEmerson: [0, (CORN + TOPW) / 2, -2.66], carA: [-5.0, 0, 1.8, P - 0.5], carB: [5.4, 0, 4.6, -2.6], truck: [8.2, 0, -1.4, P / 2],
    extras: [[-4.4, 0, 6.6, P + 0.3], [4.4, 0, 7.6, P - 0.4], [-0.3, 0, 8.3, P], [6.6, 0, 2.6, -2.2]],
  };
  // crowdFace: the same spots turned toward the crowd cam (the students looking back at the arriving trucks / camera)
  { const cp = [0.9, 10.6]; U.anchors.crowdFace = U.anchors.crowd.map(([x, y, z]) => [x, y, z, +Math.atan2(cp[0] - x, cp[1] - z).toFixed(3)]); }
  U.cams = {
    wide: { p: [-1.2, 8.4, 19.8], l: [0.4, 3.3, -2.5], fov: 54 },
    hall: { p: [1.3, 1.7, 3.8], l: [0.9, 4.2, -4.8], fov: 56 },
    alarm: { p: [2.35, 2.8, -2.75], l: [1.85, 2.98, -5.0], fov: 44 },
    crowd: { p: [0.9, 1.45, 10.8], l: [-0.1, 1.95, 3.4], fov: 44 },
    tape: { p: [-0.5, 1.12, 3.25], l: [0.35, 1.5, -3.5], fov: 50 },
    dog: { p: [-0.85, 0.5, 0.55], l: [0.35, 0.36, -0.72], fov: 44 },
    soloFace: { p: [0.52, 1.52, 4.35], l: [0.32, 1.72, 2.8], fov: 40 },
  };
  // dog pose: o.mode walk / sniff / stand, o.u along dogPath
  { const D = U.dog, ud = D.userData; const a = V3(...dogPath[0]), b = V3(...dogPath[1]), dir = b.clone().sub(a); const ry = Math.atan2(dir.x, dir.z);
    U.dogPose = (t = 0, o = {}) => { const mode = o.mode || 'walk', sp = o.speed ?? 1; if (o.u !== undefined) { D.position.copy(a).lerp(b, Math.max(0, Math.min(1, o.u))); D.rotation.y = ry; }
      const moving = mode === 'walk' || (mode === 'sniff' && o.moving !== false), f = (mode === 'sniff' ? 1.1 : 1.8) * sp, ph = t * f * 2 * P;
      ud.legs.forEach(L => { const s = moving ? Math.sin(ph + L.ph) : 0; L.up.rotation.x = s * (L.front ? 0.42 : 0.38); L.lo.rotation.x = moving ? (L.front ? Math.max(0, -Math.cos(ph + L.ph)) * -0.6 : Math.max(0, Math.cos(ph + L.ph)) * 0.55) : 0; });
      ud.body.position.y = moving ? Math.abs(Math.sin(ph)) * 0.02 : 0;
      ud.body.rotation.x = mode === 'sniff' ? 0.08 : 0;
      if (mode === 'sniff') { ud.neck.rotation.x = 1.12 + Math.sin(t * 5.5) * 0.05; ud.neck.rotation.y = Math.sin(t * 1.7) * 0.3; ud.head.rotation.x = 0.3; }
      else { ud.neck.rotation.x = moving ? Math.sin(ph * 2) * 0.05 : -0.05; ud.neck.rotation.y = mode === 'stand' ? Math.sin(t * 0.8) * 0.25 : 0; ud.head.rotation.x = 0; }
      ud.tail.rotation.y = Math.sin(t * 2 * P * 1.6) * 0.35; ud.tail.rotation.x = mode === 'sniff' ? 0.15 : 0; };
    U.dogPose(0, { mode: 'sniff', u: 1 }); }
  U.hallDoors(0); U.alarm(false, 0); U.flash(0, true);
  M = null;
  return g; }
