// Sets for dark story 022 "Christmas hacker" (007 courthouse family, sticky look; reskinned from 021): Mitnick's Raleigh hideout flat, Christmas 1994 (buildRoom: hero CRT U.screen, laptop U.screen2, brick phone U.phone.userData.blink(t), tree U.tree.userData.twinkle(t)); buildHome below is the unused 021 living room.
// Both builders also export portrait cameras in U.cams ({ p, l, fov }, set-local).
// Each builder adds one child Group to `set`; anchors live in that group's userData. Units metres, y up, floor y = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007) ----------------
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
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }
const noInk = (o) => { o.traverse(m => (m.userData.noInk = true)); return o; };
// a live screen: CanvasTexture on an unlit plane (toneMapped off so it reads crisp and bright)
function liveScreen(w, h, cw, chh, draw) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); mesh.userData.noInk = true; mesh.userData.noCheck = true;
  return { canvas, ctx, tex, mesh }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };

// ---------------- painted textures ----------------
function plasterTex({ base = '#e8dcc2', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(60,50,80)', 'rgb(255,255,250)'], 0.01, 0.025, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.15)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.8 });
}
function carpetTex({ base = '#5a6a9a', seed = 11 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, ['rgb(30,30,50)', 'rgb(220,220,255)'], 0.03, 0.06, 20, 80);
    for (let i = 0; i < 14000; i++) { const lt = r() < 0.5; x.fillStyle = lt ? 'rgba(255,255,255,.07)' : 'rgba(0,0,20,.09)'; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = lt ? 'rgba(255,0,0,.25)' : 'rgba(0,0,0,.25)'; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.0 });
}
function rugTex(draw, seed = 1) { return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { draw(x, w, h, rng(seed)); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h); const r = rng(seed + 9);
  for (let i = 0; i < 20000; i++) { hx.fillStyle = r() < 0.5 ? 'rgba(255,0,0,.2)' : 'rgba(0,0,0,.2)'; hx.fillRect(r() * w, r() * h, 2, 2); }
  hx.strokeStyle = '#303030'; hx.lineWidth = 24; hx.strokeRect(0, 0, w, h); }, { strength: 1.2 }); }
function tileTex({ a = '#f4f4f0', grout = '#c8c8c8', n = 8, seed = 3, w = 512, brick = false } = {}) {
  return K.paint(THREE, w, w, (x, hx, W, H) => { const r = rng(seed), s = W / n, sh = brick ? s / 2 : s; x.fillStyle = grout; x.fillRect(0, 0, W, H); hx.fillStyle = '#303030'; hx.fillRect(0, 0, W, H);
    for (let j = 0; j < H / sh; j++) for (let i = -1; i <= n; i++) { const x0 = i * s + (brick && j % 2 ? s / 2 : 0); x.fillStyle = shade(a, 0.94 + r() * 0.08); x.fillRect(x0 + 3, j * sh + 3, s - 6, sh - 6);
      x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(x0 + 3, j * sh + 3, s - 6, 4); hx.fillStyle = '#c0c0c0'; hx.fillRect(x0 + 3, j * sh + 3, s - 6, sh - 6); } }, { strength: 1.4 });
}
function doorTex(base = '#f4f2ec') {   // four-panel door
  return K.paint(THREE, 512, 1024, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
    for (const [X, Y, Wd, Ht] of [[70, 80, 160, 380], [282, 80, 160, 380], [70, 540, 160, 400], [282, 540, 160, 400]]) {
      x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 10; x.strokeRect(X, Y, Wd, Ht); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 4; x.strokeRect(X + 9, Y + 9, Wd - 18, Ht - 18);
      hx.fillStyle = '#505050'; hx.fillRect(X, Y, Wd, Ht); hx.fillStyle = '#707070'; hx.fillRect(X + 14, Y + 14, Wd - 28, Ht - 28); } }, { strength: 2.4 });
}

// ---------------- screen art ----------------
export function drawCode(x, W, H) {   // default hero-monitor frame (1994): a green-on-black terminal session in a blue window frame, no brands
  x.fillStyle = '#1a3aa8'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8ccd8'; x.fillRect(0, 0, W, 44); x.fillStyle = '#16161e'; x.font = '800 24px "DejaVu Sans Mono", monospace'; x.textBaseline = 'middle'; x.fillText(' TERMINAL  -  REMOTE SESSION', 14, 23);
  for (let i = 0; i < 3; i++) { x.fillStyle = '#8a8ea0'; x.fillRect(W - 46 - i * 40, 9, 28, 26); }
  x.fillStyle = '#050a06'; x.fillRect(16, 56, W - 32, H - 72);
  const L = ['login: guest', 'password: ********', '', 'Last login: Sun Dec 25 14:09', '', '$ connect --via modem', 'dialing ......... CONNECT 14400', '$ ls /home', 'mail   notes   tools   src', '$ cat notes', 'merry christmas, nobody home', '$ _'];
  x.font = '700 38px "DejaVu Sans Mono", monospace'; L.forEach((t, i) => { x.fillStyle = i === 6 ? '#ffd23a' : '#4aff7a'; x.fillText(t, 40, 104 + i * 52); });
  x.fillStyle = 'rgba(80,255,120,.06)'; for (let y = 56; y < H - 16; y += 6) x.fillRect(16, y, W - 32, 2);
}
export const drawDesktop = drawCode;
export function drawSide(x, W, H) {   // default laptop frame (1994): a dial-up connection window with a progress bar
  x.fillStyle = '#108a8a'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8ccd8'; rr(x, 40, 40, W - 80, H - 80, 6); x.fill(); x.fillStyle = '#1a2a9a'; x.fillRect(40, 40, W - 80, 40);
  x.fillStyle = '#ffffff'; x.font = '800 22px "DejaVu Sans Mono", monospace'; x.textBaseline = 'middle'; x.fillText('DIAL-UP', 56, 60);
  x.fillStyle = '#16161e'; x.font = '700 24px "DejaVu Sans Mono", monospace'; x.fillText('Modem: CELL PHONE', 64, 120); x.fillText('Status: CONNECTED', 64, 160); x.fillText('Speed: 9600', 64, 200);
  x.fillStyle = '#ffffff'; x.fillRect(64, 250, W - 128, 40); x.fillStyle = '#1a2a9a'; for (let i = 0; i < 14; i++) x.fillRect(70 + i * 34, 256, 28, 28);
  x.fillStyle = '#16161e'; x.font = '700 20px "DejaVu Sans Mono", monospace'; x.fillText('bytes in 48,213   out 2,916', 64, 326);
}
function drawTVCartoon(x, W, H) {   // a bright kids' cartoon: sunny meadow, a smiling sun, a friendly dinosaur counting balloons
  const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#36a8ff'); sky.addColorStop(1, '#bfe8ff'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  // rainbow
  ['#ff4a4a', '#ff9a2a', '#ffe14a', '#5ad85a', '#3aa0ff', '#8a5aff'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 26; x.beginPath(); x.arc(W * 0.72, H * 0.86, 360 - i * 26, Math.PI, 0); x.stroke(); });
  // sun with a face
  x.fillStyle = '#ffd21a'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.save(); x.translate(170, 150); x.rotate(a); x.beginPath(); x.moveTo(90, -16); x.lineTo(140, 0); x.lineTo(90, 16); x.fill(); x.restore(); }
  x.beginPath(); x.arc(170, 150, 84, 0, 7); x.fill(); x.strokeStyle = '#e89a00'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#3a2410'; x.beginPath(); x.arc(142, 136, 9, 0, 7); x.arc(198, 136, 9, 0, 7); x.fill();
  x.lineWidth = 7; x.strokeStyle = '#3a2410'; x.beginPath(); x.arc(170, 160, 34, 0.2, Math.PI - 0.2); x.stroke(); x.fillStyle = '#ff8a6a'; x.beginPath(); x.arc(122, 168, 12, 0, 7); x.arc(218, 168, 12, 0, 7); x.fill();
  // clouds
  x.fillStyle = '#ffffff'; for (const [cx, cy] of [[520, 110], [980, 80]]) for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(cx + k * 46, cy + (k % 2) * 12, 44 + (k % 2) * 14, 0, 7); x.fill(); }
  // hills and flowers
  x.fillStyle = '#5ad84a'; x.beginPath(); x.ellipse(260, H + 120, 620, 330, 0, 0, 7); x.fill(); x.fillStyle = '#3cc23a'; x.beginPath(); x.ellipse(1050, H + 140, 640, 340, 0, 0, 7); x.fill();
  const r = rng(4); for (let i = 0; i < 26; i++) { const fx = r() * W, fy = H - 20 - r() * 150; x.fillStyle = ['#ff4a8a', '#ffe14a', '#ffffff', '#ff8a2a'][i % 4]; for (let k = 0; k < 5; k++) { const a = k / 5 * 7; x.beginPath(); x.arc(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 7, 0, 7); x.fill(); } x.fillStyle = '#ffcc00'; x.beginPath(); x.arc(fx, fy, 6, 0, 7); x.fill(); }
  // dinosaur
  const dx = 560, dy = 520; x.lineWidth = 8; x.strokeStyle = '#1e5a1e'; x.fillStyle = '#7ae05a';
  x.beginPath(); x.moveTo(dx - 110, dy + 40); x.quadraticCurveTo(dx - 260, dy + 30, dx - 300, dy - 30); x.quadraticCurveTo(dx - 220, dy + 80, dx - 90, dy + 100); x.fill(); x.stroke();   // tail
  x.beginPath(); x.ellipse(dx, dy + 40, 150, 120, 0, 0, 7); x.fill(); x.stroke();   // body
  x.fillStyle = '#ffe9a0'; x.beginPath(); x.ellipse(dx + 30, dy + 60, 85, 80, 0, 0, 7); x.fill();
  x.fillStyle = '#7ae05a'; x.beginPath(); x.ellipse(dx + 70, dy - 110, 90, 80, 0, 0, 7); x.fill(); x.stroke();   // head
  x.fillStyle = '#ff7a3a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(dx - 40 + i * 34, dy - 70 - i * 18); x.lineTo(dx - 20 + i * 34, dy - 110 - i * 18); x.lineTo(dx + i * 34, dy - 70 - i * 18); x.fill(); }
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(dx + 60, dy - 130, 26, 0, 7); x.arc(dx + 120, dy - 130, 26, 0, 7); x.fill(); x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(dx + 66, dy - 126, 12, 0, 7); x.arc(dx + 126, dy - 126, 12, 0, 7); x.fill();
  x.strokeStyle = '#1e5a1e'; x.beginPath(); x.arc(dx + 92, dy - 92, 36, 0.3, Math.PI - 0.3); x.stroke();
  x.fillStyle = '#7ae05a'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(dx + s * 70, dy + 150, 34, 40, 0, 0, 7); x.fill(); x.stroke(); }
  // balloons + counting banner
  [['#ff4a4a', 1], ['#3aa0ff', 2], ['#ffd21a', 3]].forEach(([c, n], i) => { const bx = 860 + i * 120, by = 250 + (i % 2) * 50; x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, by + 70); x.quadraticCurveTo(bx - 30, by + 200, dx + 140, dy - 20); x.stroke();
    x.fillStyle = c; x.beginPath(); x.ellipse(bx, by, 56, 68, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(bx - 20, by - 26, 12, 20, -0.4, 0, 7); x.fill();
    x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), bx, by + 4); });
  x.fillStyle = '#ff3a7a'; rr(x, W / 2 - 250, 22, 500, 86, 43); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.stroke(); x.fillStyle = '#ffffff'; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.fillText("LET'S COUNT!", W / 2, 68); x.textAlign = 'left';
}
function drawTabletGame(x, W, H, bg = '#ffcf2a') {   // a learning-tablet screen: letters to tap
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc((i * 97) % W, (i * 53) % H, 20 + i * 3, 0, 7); x.fill(); }
  [['A', '#ff4a4a'], ['B', '#3a8aff'], ['C', '#3cc23a']].forEach(([l, c], i) => { const bx = 30 + i * 150, by = 70; x.fillStyle = 'rgba(0,0,0,.18)'; rr(x, bx + 6, by + 8, 120, 130, 22); x.fill(); x.fillStyle = c; rr(x, bx, by, 120, 130, 22); x.fill();
    x.fillStyle = '#ffffff'; x.font = '800 96px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, bx + 60, by + 72); });
  x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 32; x.lineTo(W - 46 + Math.cos(a) * r, 40 + Math.sin(a) * r); } x.fill();
  x.fillStyle = '#7a3aff'; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.fillText('TAP THE LETTER!', W / 2, H - 34); x.textAlign = 'left';
}

// ---------------- reusable props ----------------
function books(p, x, y, z, ry, w, seed, cols = ['#e8453a', '#2a6ad8', '#3cb84a', '#f2b632', '#9a4ad8', '#f4ece0', '#ff7a2a', '#1aa8b8']) {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); let u = -w / 2;
  while (u < w / 2 - 0.05) { const bw = 0.03 + r() * 0.035, bh = 0.17 + r() * 0.09, c = cols[Math.floor(r() * cols.length)]; const b = box(bw, bh, 0.17, std(c, { roughness: 0.6 }), u + bw / 2, bh / 2, 0, g, 0.004);
    box(bw + 0.002, 0.012, 0.172, std(shade(c, 1.4), { roughness: 0.5 }), u + bw / 2, bh * 0.75, 0, g, 0); if (r() < 0.12) { b.rotation.z = 0.18; } u += bw + 0.003; } return g; }
function poster(p, x, y, z, ry, w, h, draw, frame = null) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  if (frame) box(w + 0.05, h + 0.05, 0.03, std(frame, { roughness: 0.4 }), 0, 0, 0, g, 0.008);
  const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { map: canvasTex(512, Math.round(512 * h / w), draw), roughness: 0.55 })), 0, 0, frame ? 0.017 : 0.004, g); m.castShadow = false;
  if (!frame) for (const [sx, sy] of [[-1, 1], [1, 1]]) box(0.04, 0.012, 0.006, std('#e8e0c8'), sx * (w / 2 - 0.03), sy * (h / 2 - 0.01), 0.006, g, 0);   // tape
  return g; }
function can(p, x, y, z, col = '#3aff6a', label = 'ZAP', ry = 0, lying = false) { const T = canvasTex(256, 256, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = '#16161e'; c.fillRect(0, H * 0.18, W, H * 0.64);
    c.fillStyle = col; c.font = '800 70px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(W / 2, H / 2); c.rotate(-0.12); c.fillText(label, 0, 0); c.restore(); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(20, H * 0.7); c.lineTo(W - 20, H * 0.66); c.stroke(); });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const al = std('#cfd4dc', { metalness: 0.8, roughness: 0.3 });
  const b = cyl(0.033, 0.033, 0.135, std('#ffffff', { map: T, metalness: 0.35, roughness: 0.35 }), 0, 0.0675, 0, g, 18); cyl(0.028, 0.033, 0.014, al, 0, 0.142, 0, g, 18); cyl(0.03, 0.028, 0.008, al, 0, 0.004, 0, g, 18);
  if (lying) { g.rotation.set(Math.PI / 2, 0, ry); g.position.y = y + 0.033; } return g; }
// flat-lay cloth (hoodie, jeans, socks) from a 2D outline, with gentle folds
function cloth(p, pts, col, x, z, ry, seed = 1, y = 0.012) { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6 }); geo.rotateX(-Math.PI / 2);
  const r = rng(seed), pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const px = pa.getX(i), pz = pa.getZ(i); pa.setY(i, pa.getY(i) + (Math.sin(px * 17 + seed) * Math.cos(pz * 13) * 0.5 + 0.5) * 0.03); } geo.computeVertexNormals();
  const m = add(new THREE.Mesh(geo, std(col, { roughness: 0.92 })), x, y, z, p); m.rotation.y = ry; return m; }
const HOODIE = [[-0.2, 0.25], [-0.08, 0.3], [0.08, 0.3], [0.2, 0.25], [0.46, 0.0], [0.4, -0.06], [0.2, 0.1], [0.2, -0.3], [-0.2, -0.3], [-0.2, 0.1], [-0.4, -0.06], [-0.46, 0.0]];
const JEANS = [[-0.17, 0.4], [0.17, 0.4], [0.2, -0.45], [0.04, -0.45], [0.0, 0.05], [-0.04, -0.45], [-0.2, -0.45]];
const SOCK = [[-0.03, 0.1], [0.03, 0.1], [0.035, -0.04], [0.1, -0.08], [0.09, -0.12], [-0.03, -0.1]];
function snakePlant(p, x, z, s = 1, pot = '#e8643a', seed = 3) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g); const r = rng(seed);
  cyl(0.15, 0.11, 0.3, std(pot, { roughness: 0.6 }), 0, 0.15, 0, g, 18); cyl(0.155, 0.155, 0.04, std(shade(pot, 0.85), { roughness: 0.6 }), 0, 0.29, 0, g, 18); cyl(0.135, 0.135, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.29, 0, g, 14);
  const leafT = canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#2f8a3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#1e6a2a' : '#5ab84a'; c.fillRect(0, i * 19, W, 7); } c.fillStyle = '#e8e070'; c.fillRect(0, 0, 5, H); c.fillRect(W - 5, 0, 5, H); });
  for (let i = 0; i < 9; i++) { const h = 0.45 + r() * 0.45, sh = new THREE.Shape(); sh.moveTo(-0.035, 0); sh.quadraticCurveTo(-0.05, h * 0.5, 0, h); sh.quadraticCurveTo(0.05, h * 0.5, 0.035, 0); sh.closePath();
    const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); const uv = lg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 8 + 0.5, uv.getY(k) / h);
    const a = i / 9 * Math.PI * 2 + r(); const l = add(new THREE.Mesh(lg, std('#ffffff', { map: leafT, roughness: 0.5, side: THREE.DoubleSide })), Math.cos(a) * 0.06, 0.28, Math.sin(a) * 0.06, g); l.rotation.set(Math.sin(a) * 0.25, -a, Math.cos(a) * 0.2 * (r() - 0.5)); }
  return g; }
function figure(p, x, y, z, body, head = '#f6f2ec', hat = null, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);   // a little vinyl collectible
  cyl(0.035, 0.035, 0.01, std('#1a1a22'), 0, 0.005, 0, g, 16); box(0.05, 0.07, 0.035, std(body, { roughness: 0.4 }), 0, 0.045, 0, g, 0.015); const hd = sph(0.045, std(head, { roughness: 0.35 }), 0, 0.12, 0, g); hd.scale.set(1.15, 1, 1);
  for (const sx of [-1, 1]) sph(0.007, std('#14141a'), sx * 0.017, 0.125, 0.041, g, 8, 6); if (hat) { const ht = cyl(0.04, 0.052, 0.035, std(hat, { roughness: 0.4 }), 0, 0.16, 0, g, 16); }
  return g; }
function radiator(p, x, z, ry, w = 1.0, h = 0.55) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const m = std('#f6f4f0', { roughness: 0.35 });
  const n = Math.round(w / 0.06); for (let i = 0; i < n; i++) box(0.045, h, 0.07, m, -w / 2 + 0.03 + i * (w / n), 0.12 + h / 2, 0, g, 0.015);
  box(w, 0.03, 0.03, m, 0, 0.15, 0, g, 0.01); box(w, 0.03, 0.03, m, 0, 0.1 + h, 0, g, 0.01); cyl(0.02, 0.02, 0.06, std('#d8d8dc', { metalness: 0.7, roughness: 0.3 }), w / 2 + 0.04, 0.14, 0, g, 10); cyl(0.03, 0.03, 0.05, std('#f0f0f0'), w / 2 + 0.04, 0.19, 0, g, 12);
  return g; }
function curtain(p, x0, z0, ry, w, h, col, seed = 1) {   // a pleated drape hanging from y=top downwards (local +x across, faces +z)
  const geo = new THREE.PlaneGeometry(w, h, 28, 4); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const u = pa.getX(i), v = pa.getY(i); pa.setZ(i, Math.sin(u / w * Math.PI * 9 + seed) * 0.035 * (1 + (0.5 - v / h) * 0.4)); } geo.computeVertexNormals();
  const T = canvasTex(256, 256, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const g = c.createLinearGradient(i * W / 9, 0, (i + 1) * W / 9, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(i * W / 9, 0, W / 9, H); }
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, H - 14, W, 6); });
  const m = add(new THREE.Mesh(geo, std('#ffffff', { map: T, roughness: 0.85, side: THREE.DoubleSide })), x0, 0, z0, p); m.rotation.y = ry; return m; }
function mug(p, x, y, z, col, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const m = std(col, { roughness: 0.3 });
  cyl(0.04, 0.036, 0.095, m, 0, 0.0475, 0, g, 18); cyl(0.034, 0.034, 0.005, std('#6a3a1a', { roughness: 0.2 }), 0, 0.088, 0, g, 16); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 8, 14), m), 0.045, 0.05, 0, g); return g; }

// ===================================================================================================================
// SET 1: MITNICK'S HIDEOUT, a small rented apartment in Raleigh, North Carolina, Christmas 1994, at night but staged
// BRIGHT (warm paper-globe pendant, desk lamp, fills). Room x -2.5..2.5, z -2.5..+2 (open towards +z), ceiling 2.6.
// Desk on the back wall with a beige CRT (hero screen U.screen), a chunky 90s laptop (U.screen2) and the hero prop: a brick
// mobile phone in its charger, coiled modem cable to the laptop (U.phone, blink(t)). Bed on the left wall, a window with
// half-raised venetian blinds onto a night apartment complex on the right wall, the apartment door (chain, deadbolt) on
// the right wall towards the front, a sad little Christmas tree (U.tree, twinkle(t)) on the chest of drawers (front wall).
// ===================================================================================================================
// LED / small-light material that is NOT in GLOWS (so a page-level glow pass never overwrites its animated intensity)
const ledMat = (c, k = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.35 });
// a coiled cable (phone/modem cord) along a curve: helix wound round a CatmullRom spine
function coilCord(p, pts, turns, r, tube, mat) { const spine = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))); const N = turns * 10, out = [];
  for (let i = 0; i <= N; i++) { const u = i / N, c = spine.getPointAt(u), t = spine.getTangentAt(u), n = new THREE.Vector3(0, 1, 0).cross(t).normalize(); if (n.lengthSq() < 0.01) n.set(1, 0, 0); const b = t.clone().cross(n).normalize(); const a = u * turns * Math.PI * 2;
    out.push(c.clone().addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r)); }
  return add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out), N * 3, tube, 6, false), mat), 0, 0, 0, p); }
// 1990s brick mobile phone standing in its desk charger; group origin = charger base centre on the desk, phone faces +z
function brickPhone() {
  const g = new THREE.Group(), body = std('#2a2c34', { roughness: 0.42 }), dark = std('#16171c', { roughness: 0.5 }), key = std('#9aa0ac', { roughness: 0.45 }), keyTop = std('#d8dce4', { roughness: 0.4 });
  // charger cradle: a sloped dark-grey block with a green "charging" lamp
  const CR = new THREE.Group(); g.add(CR); box(0.11, 0.045, 0.1, std('#3a3d48', { roughness: 0.4 }), 0, 0.0225, 0, CR, 0.012); box(0.085, 0.02, 0.06, dark, 0, 0.05, -0.005, CR, 0.006);
  const chg = ledMat('#3aff6a', 1.4); noInk(box(0.016, 0.008, 0.004, chg, 0.03, 0.03, 0.051, CR, 0)).castShadow = false;
  // the handset, leaning back a little in the cradle
  const PH = new THREE.Group(); PH.position.set(0, 0.045, -0.005); PH.rotation.x = -0.14; g.add(PH);
  box(0.068, 0.215, 0.045, body, 0, 0.1075, 0, PH, 0.014);
  box(0.06, 0.05, 0.012, dark, 0, 0.17, 0.02, PH, 0.006);   // earpiece panel
  for (let i = 0; i < 4; i++) noInk(box(0.034, 0.003, 0.004, std('#0a0a0e'), 0, 0.158 + i * 0.008, 0.0265, PH, 0));
  // LCD: a little green-backlit display (canvas) above the keys
  const lcdT = canvasTex(128, 64, (c, W, H) => { c.fillStyle = '#a8ff6a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1e3a12'; c.font = '800 26px "DejaVu Sans Mono", monospace'; c.textBaseline = 'middle'; c.fillText('DATA', 8, 22);
    for (let i = 0; i < 4; i++) c.fillRect(84 + i * 9, 40 - i * 7, 6, 8 + i * 7); c.font = '700 16px "DejaVu Sans Mono", monospace'; c.fillText('ONLINE', 8, 50); });
  const lcdM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: lcdT, emissive: '#ffffff', emissiveMap: lcdT, emissiveIntensity: 0.55, roughness: 0.3 });
  box(0.052, 0.032, 0.01, dark, 0, 0.128, 0.022, PH, 0.004); noInk(plane(0.044, 0.024, lcdM, 0, 0.128, 0.0275, PH));
  // SEND (green) / END (red) and a 4x3 keypad
  box(0.018, 0.009, 0.008, std('#2ab84a', { roughness: 0.4 }), -0.017, 0.103, 0.024, PH, 0.003); box(0.018, 0.009, 0.008, std('#e8302a', { roughness: 0.4 }), 0.017, 0.103, 0.024, PH, 0.003);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { box(0.016, 0.011, 0.008, key, -0.019 + i * 0.019, 0.086 - j * 0.016, 0.0235, PH, 0.003); noInk(box(0.012, 0.004, 0.002, keyTop, -0.019 + i * 0.019, 0.088 - j * 0.016, 0.028, PH, 0)); }
  box(0.04, 0.008, 0.008, dark, 0, 0.014, 0.022, PH, 0.003);   // mouthpiece slot
  // antenna: thick stub plus a thin whip with a ball tip
  cyl(0.009, 0.009, 0.035, dark, 0.022, 0.23, -0.004, PH, 12); cyl(0.0035, 0.0035, 0.13, std('#3a3d48', { roughness: 0.3, metalness: 0.4 }), 0.022, 0.31, -0.004, PH, 8); sph(0.007, dark, 0.022, 0.377, -0.004, PH, 10, 8);
  // signal LED on the top-left (animated)
  const led = ledMat('#ff3a2a', 1.2); noInk(sph(0.0065, led, -0.022, 0.207, 0.012, PH, 10, 8)).castShadow = false;
  // data socket on the side where the modem cable plugs in
  box(0.008, 0.02, 0.016, dark, -0.036, 0.05, 0, PH, 0.002);
  ink(g, 0.004);
  g.userData.handset = PH; g.userData.led = led; g.userData.lcd = lcdM; g.userData.charge = chg;
  // smooth pulse: the signal LED breathes red -> bright at ~1.1 Hz, the LCD backlight swells gently with it (no on/off steps)
  g.userData.blink = (t) => { const k = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.1); led.emissiveIntensity = 0.5 + 3.0 * k * k; lcdM.emissiveIntensity = 0.45 + 0.35 * k; chg.emissiveIntensity = 1.0 + 0.6 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.4)); };
  g.userData.blink(0);
  return g; }
// a Chinese-takeaway pail (white card, red band, wire handle), origin on its base
function takeout(p, x, y, z, ry = 0, sticks = false, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g);
  const T = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8202a'; c.fillRect(0, H * 0.42, W, H * 0.3); c.fillStyle = '#fbf8ee'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(W * (0.125 + i * 0.25), H * 0.57, 14, 0, 7); c.fill(); } c.fillStyle = '#d8202a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(W * (0.125 + i * 0.25), H * 0.57, 7, 0, 7); c.fill(); } });
  const b = cyl(0.068, 0.048, 0.11, std('#ffffff', { map: T, roughness: 0.7 }), 0, 0.055, 0, g, 4); b.rotation.y = Math.PI / 4;
  for (const s2 of [-1, 1]) { const f = box(0.06, 0.035, 0.004, std('#f4f0e2', { roughness: 0.7 }), 0, 0.122, s2 * 0.034, g, 0.002); f.rotation.x = s2 * 0.6; }
  const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.002, 4, 16, Math.PI), std('#c8ccd4', { metalness: 0.8, roughness: 0.3 })), 0, 0.11, 0, g); h.rotation.y = Math.PI / 2;
  if (sticks) for (const s2 of [-1, 1]) { const c = cyl(0.003, 0.002, 0.2, std('#e8c890', { roughness: 0.6 }), s2 * 0.006, 0.17, 0.01, g, 6); c.rotation.set(0.25, 0, s2 * 0.08); }
  return g; }
// fake ID card / name badge, lying flat (origin on the desk)
function flatCard(p, x, y, z, ry, w, h, draw, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g);
  box(w, 0.0016, h, std('#f4f2ee', { roughness: 0.5 }), 0, 0.0008, 0, g, 0).userData.noInk = true;
  const m = plane(w, h, std('#ffffff', { map: canvasTex(Math.round(512 * w / h), 512, draw), roughness: 0.4 }), 0, 0.0018, 0, g); m.rotation.x = -Math.PI / 2; m.userData.noInk = true; return g; }
const idCard = (name, col, seed) => (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, 0, W, 86); c.fillStyle = '#16205a'; c.font = '800 54px Poppins'; c.textBaseline = 'middle'; c.fillText('IDENTIFICATION', 28, 46);
  c.fillStyle = '#f4f2ee'; c.fillRect(32, 120, 230, 290); c.fillStyle = '#8ab0d8'; c.fillRect(42, 130, 210, 270); c.fillStyle = '#f6f0e6'; c.beginPath(); c.arc(147, 230, 62, 0, 7); c.fill(); c.fillStyle = '#3a2a1e'; c.fillRect(85, 160, 124, 34); c.fillStyle = '#2a3a6a'; c.beginPath(); c.ellipse(147, 400, 92, 90, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#16205a'; c.font = '800 46px Poppins'; c.fillText(name, 290, 160); c.font = '700 30px Poppins'; c.fillStyle = 'rgba(22,32,90,.7)'; ['DOB  08 . 06 . 63', 'EXP  12 . 31 . 97', 'CLASS  C'].forEach((t, i) => c.fillText(t, 290, 230 + i * 50));
  c.fillStyle = '#16205a'; const r = rng(seed); for (let i = 0; i < 40; i++) { const w = 2 + r() * 8; c.fillRect(290 + i * 11, 400, w, 60); } };
const nameBadge = (name, col = '#e8202a') => (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = col; rr(c, 0, 0, W, H, 40); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(24, 190, W - 48, H - 232);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 84px Poppins'; c.fillText('HELLO', W / 2, 70); c.font = '700 40px Poppins'; c.fillText('MY NAME IS', W / 2, 146);
  c.fillStyle = '#16205a'; c.font = '800 110px "DejaVu Sans", sans-serif'; c.save(); c.translate(W / 2, 330); c.rotate(-0.05); c.fillText(name, 0, 0); c.restore(); c.textAlign = 'left'; };
// a taped cardboard moving box with a marker label on its front (+z), origin on its base
function movingBox(p, x, y, z, ry, w, h, d, label, seed = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const T = canvasTex(512, 512, (c, W, H) => { const r = rng(seed); c.fillStyle = '#c8945a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 1200; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,70,30,.12)' : 'rgba(255,230,190,.12)'; c.fillRect(r() * W, r() * H, 3, 3); }
    c.fillStyle = 'rgba(110,64,28,.25)'; c.fillRect(0, 0, W, 10); c.fillRect(0, H - 10, W, 10);
    if (label) { c.save(); c.translate(W / 2, H * 0.55); c.rotate((r() - 0.5) * 0.12); c.fillStyle = '#16161e'; c.font = '800 96px "DejaVu Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 0); c.restore(); } });
  const m = std('#ffffff', { map: T, roughness: 0.85 }), side = std('#c08a50', { roughness: 0.85 }), tape = std('#e8d8a8', { roughness: 0.35 });
  add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, m, side]), 0, h / 2, 0, g);
  box(0.07, 0.003, d + 0.004, tape, 0, h + 0.001, 0, g, 0).userData.noInk = true; box(0.07, 0.16, 0.003, tape, 0, h - 0.08, d / 2 + 0.002, g, 0).userData.noInk = true; box(0.07, 0.16, 0.003, tape, 0, h - 0.08, -d / 2 - 0.002, g, 0).userData.noInk = true;
  return g; }
// a sad little tabletop Christmas tree: foil-wrapped pot, three droopy cones, a crooked star, tinsel, coloured bulbs (twinkle(t))
function xmasTree(s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); const r = rng(25);
  cyl(0.11, 0.085, 0.14, std('#d8202a', { roughness: 0.35, metalness: 0.4 }), 0, 0.07, 0, g, 16); cyl(0.115, 0.115, 0.02, std('#ffd23a', { roughness: 0.3, metalness: 0.6 }), 0, 0.135, 0, g, 16);
  cyl(0.018, 0.022, 0.12, std('#6a3e22'), 0, 0.18, 0, g, 8);
  const TR = new THREE.Group(); TR.rotation.z = 0.06; g.add(TR); const gm = std('#2a9a4a', { roughness: 0.7 }), gm2 = std('#1e7a3a', { roughness: 0.7 });
  const tiers = [[0.24, 0.3, 0.36], [0.18, 0.26, 0.55], [0.12, 0.22, 0.72]];
  tiers.forEach(([rad, h, y], i) => { const geo = new THREE.ConeGeometry(rad, h, 9, 1); const pa = geo.attributes.position; for (let k = 0; k < pa.count; k++) { if (pa.getY(k) < -h * 0.45) { const a = Math.atan2(pa.getZ(k), pa.getX(k)); pa.setY(k, pa.getY(k) + Math.sin(a * 9) * 0.02 - 0.01); } } geo.computeVertexNormals();
    add(new THREE.Mesh(geo, i % 2 ? gm2 : gm), 0, y, 0, TR).rotation.y = i * 0.4; });
  const tip = cyl(0.004, 0.012, 0.08, gm, 0.012, 0.86, 0, TR, 6); tip.rotation.z = -0.35;   // the bent top
  const ST = new THREE.Group(); ST.position.set(0.035, 0.9, 0.0); ST.rotation.z = -0.45; TR.add(ST); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr2 = i % 2 ? 0.022 : 0.05; i ? sh.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : sh.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }); sg.translate(0, 0, -0.006); const starM = ledMat('#ffd23a', 0.6); add(new THREE.Mesh(sg, starM), 0, 0, 0, ST);
  // tinsel: a gold tube spiralling down the cones
  const tp = []; for (let i = 0; i <= 60; i++) { const u = i / 60, y = 0.82 - u * 0.62, rad = 0.05 + u * 0.21, a = u * Math.PI * 2 * 2.6; tp.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad)); }
  noInk(add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp), 120, 0.007, 5, false), std('#ffc21a', { metalness: 0.7, roughness: 0.25 })), 0, 0, 0, TR));
  // bulbs: four colours, each colour its own material with its own slow phase
  const COLS = ['#ff2a3a', '#2a8aff', '#ffd21a', '#3aff6a'], mats = COLS.map(c => ledMat(c, 1.4)); let n = 0;
  for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, y = 0.8 - u * 0.58, rad = 0.05 + u * 0.205, a = u * Math.PI * 2 * 3.1 + r() * 0.4 + 1.2; noInk(sph(0.013, mats[n++ % 4], Math.cos(a) * rad, y, Math.sin(a) * rad, TR, 10, 8)).castShadow = false; }
  for (let i = 0; i < 5; i++) { const a = r() * Math.PI * 2, u = 0.25 + r() * 0.6, y = 0.8 - u * 0.58, rad = 0.06 + u * 0.19; sph(0.022, std(['#e8202a', '#c8ccd8', '#2a6ad8'][i % 3], { metalness: 0.6, roughness: 0.2 }), Math.cos(a) * rad, y - 0.03, Math.sin(a) * rad, TR, 12, 10); }   // baubles
  g.userData.bulbs = mats; g.userData.star = starM;
  // smooth twinkle: each colour drifts on its own sine (0.55..1.35 Hz), never fully off; the star breathes slowly
  const F = [0.55, 0.85, 1.1, 1.35], PHI = [0, 1.9, 3.7, 5.1];
  g.userData.twinkle = (t) => { mats.forEach((m, i) => { const k = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * F[i] + PHI[i]); m.emissiveIntensity = 0.7 + 2.1 * k; }); starM.emissiveIntensity = 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.3)); };
  g.userData.twinkle(0); ink(g, 0.004);
  return g; }
// a hanging winter jacket (navy parka) on a hook, local +z = its front, top at y
function jacket(p, x, y, z, ry, col = '#2a3a6a') { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const pts = [[-0.07, 0.0], [0.07, 0.0], [0.2, -0.05], [0.26, -0.12], [0.3, -0.6], [0.21, -0.62], [0.2, -0.24], [0.19, -0.72], [-0.19, -0.72], [-0.2, -0.24], [-0.21, -0.62], [-0.3, -0.6], [-0.26, -0.12], [-0.2, -0.05]];
  const sh = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
  const T = canvasTex(600, 720, (c, W, H) => { const X = (u) => (u + 0.3) / 0.6 * W, Y = (v) => -v / 0.72 * H; c.fillStyle = col; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 8; i++) c.fillRect(0, Y(-0.12 - i * 0.075), W, 10);   // quilting
    c.fillStyle = '#c8ccd4'; c.fillRect(X(-0.006), Y(-0.04), X(0.006) - X(-0.006), Y(-0.72) - Y(-0.04));   // zip
    c.fillStyle = '#e8a63a'; c.fillRect(X(-0.07), Y(0), X(0.07) - X(-0.07), Y(-0.06));   // collar lining
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(X(-0.16), Y(-0.48), X(-0.05) - X(-0.16), 10); c.fillRect(X(0.05), Y(-0.48), X(0.16) - X(0.05), 10); });
  T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(1 / 0.6, 1 / 0.72); T.offset.set(0.5, 1.0);
  add(new THREE.Mesh(geo, std('#ffffff', { map: T, roughness: 0.8 })), 0, 0, 0, g);
  const hood = sph(0.12, std(shade(col, 0.85), { roughness: 0.8 }), 0, -0.02, -0.03, g, 14, 10); hood.scale.set(1.1, 0.7, 0.6);
  return g; }

export function buildRoom(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData, Ht = 2.6;
  const T = { carpet: carpetTex({ base: '#c87a44', seed: 11 }), back: plasterTex({ base: '#2f9a8c', seed: 12 }), side: plasterTex({ base: '#f6dca2', seed: 13 }), ceil: plasterTex({ base: '#f6f0e2', seed: 14 }),
    hall: plasterTex({ base: '#e8d0a0', seed: 15 }), oak: K.planks(THREE, { base: '#c8945a', n: 6, seed: 16, nails: false, butt: false }), lam: K.planks(THREE, { base: '#b8834e', n: 5, seed: 18, nails: false, butt: false }) };
  // shell
  tbox(5.4, 0.2, 7.6, T.carpet, 1.4, 0, -0.1, 1.2, g, { roughness: 0.98 });
  tbox(5.4, 2.8, 0.2, T.back, 2, 0, 1.3, -2.6, g);
  tbox(0.2, 2.8, 4.6, T.side, 2, -2.6, 1.3, -0.3, g);
  for (const [z0, z1, y0, y1] of [[-2.6, -1.15, -0.1, 2.7], [-1.15, -0.05, -0.1, 0.9], [-1.15, -0.05, 2.0, 2.7], [-0.05, 0.77, -0.1, 2.7], [0.77, 1.63, 2.05, 2.7], [1.63, 2.0, -0.1, 2.7]])
    tbox(0.2, y1 - y0, z1 - z0, T.side, 2, 2.6, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(5.4, 0.2, 4.6, T.ceil, 2, 0, Ht + 0.1, -0.3, g, { roughness: 1 });
  tbox(5.4, 2.8, 0.2, T.side, 2, 0, 1.3, 2.1, g); tbox(5.4, 0.2, 0.4, T.ceil, 2, 0, Ht + 0.1, 1.95, g, { roughness: 1 });   // front wall (seen in reverse shots on the desk)
  g.children.forEach(m => (m.userData.noInk = true));   // no ink seams between wall pieces
  // skirting boards (white) and a thin crown moulding
  const white = std('#f4f2ee', { roughness: 0.45 }); box(5.0, 0.12, 0.02, white, 0, 0.06, -2.49, g, 0.005); box(0.02, 0.12, 4.5, white, -2.49, 0.06, -0.25, g, 0.005);
  for (const [z0, z1] of [[-2.5, -1.15], [-1.15, -0.05], [-0.05, 0.77], [1.63, 2.0]]) box(0.02, 0.12, z1 - z0, white, 2.49, 0.06, (z0 + z1) / 2, g, 0.005);
  box(4.96, 0.06, 0.03, white, 0, Ht - 0.03, -2.48, g, 0.008); box(0.03, 0.06, 4.45, white, -2.48, Ht - 0.03, -0.27, g, 0.008); box(0.03, 0.06, 4.45, white, 2.48, Ht - 0.03, -0.27, g, 0.008);
  // ceiling light: a cheap white paper-globe lantern on a cord (lit from inside)
  cyl(0.06, 0.06, 0.02, white, 0, Ht - 0.01, -0.5, g, 16); cyl(0.005, 0.005, 0.3, std('#f4f2ee'), 0, Ht - 0.16, -0.5, g, 6);
  { const globeT = canvasTex(256, 128, (x, W, H) => { x.fillStyle = '#fff8e8'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(200,160,100,.45)'; x.lineWidth = 3; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(0, i * H / 10); x.lineTo(W, i * H / 10); x.stroke(); } });
    const gl = new THREE.MeshStandardMaterial({ color: '#ffffff', map: globeT, emissive: '#ffe8c0', emissiveMap: globeT, emissiveIntensity: 0.75, roughness: 0.8 }); gl.userData.glowK = 0.75; GLOWS.push(gl);
    const pg = add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), gl), 0, Ht - 0.52, -0.5, g); pg.castShadow = false; pg.scale.set(1, 0.92, 1); }

  // ---- desk (front edge z = -1.5, top 0.76, x -0.85..0.85): a cheap wood-laminate desk with a drawer unit
  const blk = std('#1c1d26', { roughness: 0.45 }), metal = std('#2a2c36', { metalness: 0.6, roughness: 0.35 }), deskW = texM(T.lam, { roughness: 0.5 }), deskE = std('#8a5a32', { roughness: 0.45 });
  const beige = std('#e6dcc0', { roughness: 0.55 }), beige2 = std('#d4c8a8', { roughness: 0.55 }), beigeD = std('#b8ac8c', { roughness: 0.6 });
  box(1.7, 0.04, 0.75, deskW, 0, 0.74, -1.875, g, 0.012); box(1.7, 0.012, 0.012, deskE, 0, 0.72, -1.502, g, 0.003);
  box(0.04, 0.72, 0.72, deskW, -0.83, 0.36, -1.875, g, 0.008);   // left panel
  const DR = new THREE.Group(); DR.position.set(0.62, 0, -1.875); g.add(DR); box(0.42, 0.72, 0.72, deskW, 0, 0.36, 0, DR, 0.01);   // drawer unit on the right
  for (let k = 0; k < 3; k++) { box(0.38, 0.2, 0.012, std('#9a6a3e', { roughness: 0.45 }), 0, 0.14 + k * 0.23, 0.362, DR, 0.006); box(0.12, 0.02, 0.02, std('#e0b04a', { metalness: 0.8, roughness: 0.3 }), 0, 0.2 + k * 0.23, 0.375, DR, 0.006); }
  box(1.2, 0.3, 0.02, deskW, -0.2, 0.55, -2.22, g, 0.006);   // modesty panel
  // fanfold printout paper (green-bar, tractor holes) spilling at the back right
  { const ffT = canvasTex(256, 512, (c, W, H) => { c.fillStyle = '#fbfbf2'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8ecc8'; for (let i = 0; i < 16; i++) c.fillRect(22, i * 32, W - 44, 16); c.fillStyle = '#d8d8cc'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(10, 6 + i * 13, 4, 0, 7); c.arc(W - 10, 6 + i * 13, 4, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(30,40,60,.6)'; const r = rng(4); for (let i = 0; i < 32; i++) c.fillRect(30, 6 + i * 16, 40 + r() * 140, 4); });
    const FF = new THREE.Group(); FF.position.set(0.3, 0.76, -2.05); FF.rotation.y = -0.2; g.add(FF); box(0.24, 0.05, 0.3, std('#fbfbf2', { roughness: 0.85 }), 0, 0.025, 0, FF, 0.004);
    const top = plane(0.24, 0.3, std('#ffffff', { map: ffT, roughness: 0.8 }), 0, 0.051, 0, FF); top.rotation.x = -Math.PI / 2; top.userData.noInk = true; }
  // beige keyboard (dark legends) and beige mouse
  const KB = new THREE.Group(); KB.position.set(0, 0.765, -1.68); g.add(KB); U.keyboard = KB;
  box(0.46, 0.03, 0.16, beige, 0, 0.015, 0, KB, 0.008);
  const keyT = canvasTex(64, 64, (x, W, H) => { x.fillStyle = '#efe7d0'; x.fillRect(0, 0, W, H); x.fillStyle = '#4a4636'; x.fillRect(18, 18, 14, 5); });
  const keyG = new RoundedBoxGeometry(0.022, 0.016, 0.022, 2, 0.004), keyM = std('#ffffff', { map: keyT, roughness: 0.45 }); const KI = new THREE.InstancedMesh(keyG, keyM, 16 * 5 + 1); let ki = 0; const dm = new THREE.Object3D();
  for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) { dm.position.set(-0.2 + i * 0.0267, 0.035, -0.052 + j * 0.026); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); }
  dm.position.set(0, 0.035, 0.078); dm.scale.set(6, 1, 1); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); KI.castShadow = true; KI.userData.noInk = true; KB.add(KI);
  for (let k = 0; k < 3; k++) noInk(box(0.008, 0.004, 0.004, ledMat('#7dffa0', 1.2), 0.17 + k * 0.016, 0.031, -0.07, KB, 0)).castShadow = false;
  const MS = new THREE.Group(); MS.position.set(0.34, 0.765, -1.66); g.add(MS); const mb = sph(0.034, beige, 0, 0.012, 0, MS, 20, 12); mb.scale.set(0.9, 0.55, 1.5);
  noInk(box(0.03, 0.004, 0.012, beigeD, 0, 0.03, -0.025, MS, 0)); U.mouse = MS;
  const cord = new THREE.CatmullRomCurve3([new THREE.Vector3(0.34, 0.77, -1.71), new THREE.Vector3(0.36, 0.765, -1.85), new THREE.Vector3(0.3, 0.765, -2.0), new THREE.Vector3(0.2, 0.765, -2.18)]); add(new THREE.Mesh(new THREE.TubeGeometry(cord, 20, 0.003, 5, false), std('#8a8676')), 0, 0, 0, g);
  // HERO MONITOR: a beige CRT; screen centre (0, 1.13, -2.02), 0.66 x 0.38, facing +z
  const MON = new THREE.Group(); g.add(MON);
  box(0.78, 0.07, 0.06, beige, 0, 1.355, -2.05, MON, 0.015); box(0.78, 0.1, 0.06, beige, 0, 0.89, -2.05, MON, 0.015);   // bezel top / chin
  for (const s of [-1, 1]) box(0.06, 0.42, 0.06, beige, s * 0.36, 1.13, -2.05, MON, 0.012);
  noInk(box(0.67, 0.39, 0.01, std('#1a1c22', { roughness: 0.3 }), 0, 1.13, -2.03, MON, 0));
  box(0.72, 0.5, 0.14, beige, 0, 1.12, -2.14, MON, 0.025); box(0.56, 0.42, 0.2, beige2, 0, 1.11, -2.3, MON, 0.05); box(0.38, 0.28, 0.08, beige2, 0, 1.1, -2.42, MON, 0.04);
  for (let i = 0; i < 6; i++) noInk(box(0.006, 0.004, 0.16, beigeD, -0.15 + i * 0.06, 1.322, -2.3, MON, 0));   // top vents
  cyl(0.15, 0.17, 0.05, beige2, 0, 0.785, -2.17, MON, 24); box(0.2, 0.06, 0.14, beige2, 0, 0.83, -2.17, MON, 0.02);
  noInk(box(0.016, 0.008, 0.004, ledMat('#3aff8a', 1.6), 0.3, 0.885, -2.018, MON, 0)).castShadow = false; box(0.035, 0.018, 0.01, beige2, 0.25, 0.885, -2.018, MON, 0.004);
  for (let i = 0; i < 2; i++) cyl(0.009, 0.009, 0.01, beige2, -0.3 + i * 0.035, 0.885, -2.018, MON, 10).rotation.x = Math.PI / 2;
  const scr = liveScreen(0.66, 0.38, 1280, 736, drawCode); scr.mesh.position.set(0, 1.13, -2.02); MON.add(scr.mesh); U.screen = scr;
  const note = (txt, col, x, y, rz) => { const m = plane(0.075, 0.075, std('#ffffff', { map: canvasTex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, W, 18); c.fillStyle = '#1a1a3a'; c.font = '700 26px Poppins'; c.textAlign = 'center'; txt.split('|').forEach((t, i) => c.fillText(t, W / 2, 56 + i * 30)); }), roughness: 0.8 }), x, y, -2.017, MON); m.rotation.z = rz; return m; };
  note('NO|NAMES', '#ffe14a', -0.44, 1.3, 0.12); note('RENT|due 1st', '#ff8ac8', 0.44, 1.26, -0.1); note('DIAL|9 first', '#7dffa0', 0.43, 1.0, 0.08);
  // LAPTOP (left, angled to the chair): a chunky charcoal mid-90s notebook; its screen = U.screen2 (canvas 640 x 400)
  const M2 = new THREE.Group(); M2.position.set(-0.64, 0.76, -1.96); M2.rotation.y = 0.5; g.add(M2); const lapM = std('#30323a', { roughness: 0.45 }), lapD = std('#22242a', { roughness: 0.5 });
  box(0.36, 0.045, 0.27, lapM, 0, 0.0225, 0, M2, 0.012);
  const lkT = canvasTex(360, 270, (c, W, H) => { c.fillStyle = '#3a3c44'; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) { c.fillStyle = '#16181e'; rr(c, 14 + i * 26, 16 + j * 26, 22, 22, 3); c.fill(); c.fillStyle = '#c8ccd8'; c.fillRect(20 + i * 26, 22 + j * 26, 6, 3); } c.fillStyle = '#5a5c66'; c.beginPath(); c.arc(W / 2, H * 0.84, 22, 0, 7); c.fill(); c.fillStyle = '#8a8c96'; c.beginPath(); c.arc(W / 2, H * 0.84, 15, 0, 7); c.fill(); });
  const lk = plane(0.34, 0.25, std('#ffffff', { map: lkT, roughness: 0.5 }), 0, 0.0455, 0.005, M2); lk.rotation.x = -Math.PI / 2; lk.userData.noInk = true;
  const LID = new THREE.Group(); LID.position.set(0, 0.045, -0.13); LID.rotation.x = -0.22; M2.add(LID); box(0.36, 0.27, 0.025, lapM, 0, 0.135, -0.0125, LID, 0.01); box(0.33, 0.22, 0.004, lapD, 0, 0.14, 0.001, LID, 0.004);
  const scr2 = liveScreen(0.31, 0.194, 640, 400, drawSide); scr2.mesh.position.set(0, 0.14, 0.0035); LID.add(scr2.mesh); U.screen2 = scr2;
  box(0.02, 0.015, 0.01, lapD, 0.18, 0.02, 0.0, M2, 0.003);   // side port the modem cable plugs into
  // PC TOWER (beige) on the floor beside the drawers: floppy and CD drives, turbo and power lights
  const PC = new THREE.Group(); PC.position.set(1.06, 0, -2.0); g.add(PC);
  box(0.2, 0.46, 0.44, beige, 0, 0.24, 0, PC, 0.012); box(0.18, 0.42, 0.012, beige2, 0, 0.24, 0.222, PC, 0.006);
  box(0.15, 0.04, 0.008, beigeD, 0, 0.4, 0.23, PC, 0.003); noInk(box(0.11, 0.005, 0.004, std('#2a2a30'), 0, 0.4, 0.235, PC, 0)); box(0.1, 0.03, 0.008, beigeD, 0, 0.34, 0.23, PC, 0.003); noInk(box(0.07, 0.004, 0.004, std('#2a2a30'), 0, 0.34, 0.235, PC, 0));
  noInk(box(0.012, 0.006, 0.004, ledMat('#3aff6a', 2.0), -0.05, 0.27, 0.232, PC, 0)).castShadow = false; noInk(box(0.012, 0.006, 0.004, ledMat('#ffb21a', 1.8), -0.02, 0.27, 0.232, PC, 0)).castShadow = false; cyl(0.018, 0.018, 0.01, beigeD, 0.04, 0.26, 0.23, PC, 14).rotation.x = Math.PI / 2;
  for (let k = 0; k < 6; k++) box(0.13, 0.008, 0.004, beigeD, 0, 0.08 + k * 0.025, 0.23, PC, 0);
  // THE HERO PROP: brick mobile phone in its charger, left of the keyboard, coiled modem cable to the laptop's side port
  const PH = brickPhone(); PH.position.set(-0.31, 0.76, -1.66); PH.rotation.y = 0.35; PH.scale.setScalar(1.25); g.add(PH); U.phone = PH;
  coilCord(g, [[-0.355, 0.82, -1.66], [-0.42, 0.775, -1.75], [-0.47, 0.775, -1.9], [-0.48, 0.785, -2.03]], 14, 0.006, 0.0022, std('#2a2c34', { roughness: 0.5 }));
  // desk lamp (anglepoise, warm, a rust-red enamel)
  const LP = new THREE.Group(); LP.position.set(-0.8, 0.76, -2.2); LP.rotation.y = -0.5; LP.scale.setScalar(1.3); g.add(LP); const lampM = std('#c83a2a', { roughness: 0.35, metalness: 0.2 });
  cyl(0.07, 0.08, 0.025, lampM, 0, 0.012, 0, LP, 20); const la = cyl(0.01, 0.01, 0.4, metal, 0.04, 0.2, -0.04, LP, 8); la.rotation.set(0.25, 0, -0.2); const lb = cyl(0.01, 0.01, 0.34, metal, 0.14, 0.42, -0.02, LP, 8); lb.rotation.set(-0.5, 0, -1.1);
  sph(0.018, metal, 0.08, 0.39, -0.09, LP, 10, 8); const shadeG = new THREE.Group(); shadeG.position.set(0.27, 0.46, 0.04); shadeG.rotation.z = -0.6; LP.add(shadeG);
  cyl(0.035, 0.08, 0.11, lampM, 0, 0, 0, shadeG, 22); noInk(cyl(0.07, 0.07, 0.004, glowMat('#fff3c8', 3), 0, -0.056, 0, shadeG, 22)).castShadow = false;
  pointLight(set, '#ffc070', 2.4, 3.2, 0.3, 0.38, 0.06, LP, 'lamp');
  // takeaway pails, fake IDs and "HELLO MY NAME IS" badges, a mug
  takeout(g, 0.64, 0.76, -2.06, 0.3, true); takeout(g, 0.5, 0.76, -2.15, -0.4, false, 0.85);
  const IDS = new THREE.Group(); g.add(IDS); U.ids = IDS;
  flatCard(IDS, 0.46, 0.762, -1.83, 0.25, 0.086, 0.054, idCard('ERIC WEISS', '#bfe0ff', 1), 1.4); flatCard(IDS, 0.53, 0.765, -1.86, -0.15, 0.086, 0.054, idCard('BRIAN MERRILL', '#ffe0a8', 2), 1.4).position.y = 0.766;
  flatCard(IDS, 0.6, 0.768, -1.8, 0.5, 0.086, 0.054, idCard('MIKE TAYLOR', '#d0f0c0', 3), 1.4).position.y = 0.77;
  flatCard(IDS, 0.27, 0.762, -1.92, -0.25, 0.09, 0.065, nameBadge('Eric'), 1.25); flatCard(IDS, 0.17, 0.762, -1.99, 0.18, 0.09, 0.065, nameBadge('Glenn', '#2a6ad8'), 1.25);
  mug(g, -0.43, 0.76, -1.5 - 0.04, '#ffd21a', 1.2);
  // ---- swivel desk chair at (0, -0.95), sitter faces -z (backrest towards +z): black with rust panels
  const CH = new THREE.Group(); CH.position.set(0, 0, -0.95); g.add(CH); U.chair = CH; const chB = std('#1c1c24', { roughness: 0.5 }), chR = std('#b8442a', { roughness: 0.6 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = box(0.32, 0.03, 0.05, metal, Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15, CH, 0.01); leg.rotation.y = a + Math.PI / 2; sph(0.03, chB, Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3, CH, 10, 8); }
  cyl(0.028, 0.035, 0.32, metal, 0, 0.24, 0, CH, 10); box(0.54, 0.1, 0.52, chB, 0, 0.45, 0, CH, 0.04); box(0.32, 0.03, 0.48, chR, 0, 0.505, 0, CH, 0.012);
  const BK = new THREE.Group(); BK.position.set(0, 0.48, 0.25); BK.rotation.x = 0.12; CH.add(BK);
  box(0.54, 0.86, 0.1, chB, 0, 0.45, 0, BK, 0.05); box(0.2, 0.74, 0.02, chR, 0, 0.44, -0.05, BK, 0.008); for (const s of [-1, 1]) box(0.08, 0.6, 0.12, chB, s * 0.25, 0.4, -0.02, BK, 0.035);
  box(0.26, 0.12, 0.08, chR, 0, 0.78, -0.08, BK, 0.04);
  for (const s of [-1, 1]) { box(0.04, 0.2, 0.04, metal, s * 0.28, 0.58, 0.02, CH, 0.01); box(0.07, 0.03, 0.26, chB, s * 0.28, 0.69, 0.0, CH, 0.012); }
  // ---- oval braided rug under the chair (rings of red, mustard, green)
  { const rugT = rugTex((x, W, H) => { const c = ['#a8443a', '#c8944a', '#6a8a5a', '#d8c8a0', '#8a5a7a']; for (let i = 0; i < 12; i++) { x.fillStyle = c[i % 5]; x.beginPath(); x.ellipse(W / 2, H / 2, W / 2 - i * 40, H / 2 - i * 40, 0, 0, 7); x.fill(); } }, 21);
    const rg = add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.014, 48), [std('#a8443a', { roughness: 0.95 }), texM(rugT, { roughness: 0.95 }), std('#a8443a')]), 0.05, 0.007, -0.6, g); rg.scale.set(0.95, 1, 0.75); rg.userData.noInk = true; }
  // ---- single bed along the left wall (x -2.48..-1.5, z -1.0..1.0), head at the back; a plain mustard blanket, a hoodie
  const BD = new THREE.Group(); BD.position.set(-1.99, 0, 0.0); g.add(BD); const frameM = texM(T.oak, { roughness: 0.55 });
  box(0.98, 0.26, 2.02, std('#5a5e6a', { roughness: 0.4, metalness: 0.5 }), 0, 0.2, 0, BD, 0.02); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.05, 0.1, 0.05, std('#3a3d48', { metalness: 0.5, roughness: 0.4 }), sx * 0.45, 0.05, sz * 0.97, BD, 0.01);
  box(0.92, 0.18, 1.94, std('#f2f0f8', { roughness: 0.8 }), 0, 0.42, 0.0, BD, 0.05);
  const duvT = canvasTex(512, 1024, (x, W, H) => { x.fillStyle = '#e8a632'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(160,90,20,.25)'; for (let i = 0; i < 30; i++) x.fillRect(0, i * 34, W, 4); x.fillStyle = '#c8243a'; x.fillRect(0, H - 60, W, 20); x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, W, 90); });
  const duv = box(0.98, 0.12, 1.55, std('#ffffff', { map: duvT, roughness: 0.85 }), 0.0, 0.55, 0.22, BD, 0.06); duv.rotation.z = 0.02;
  box(0.6, 0.12, 0.34, std('#f6f4fa', { roughness: 0.8 }), 0, 0.57, -0.76, BD, 0.06);
  cloth(BD, HOODIE, '#5a6270', 0.1, 0.45, 0.6, 3, 0.62);
  // a black duffel bag on the end of the bed (packed, ready to run)
  { const DB = new THREE.Group(); DB.position.set(0.05, 0.61, 0.78); DB.rotation.y = 0.2; BD.add(DB); const dbm = std('#22242c', { roughness: 0.7 }); const b = cyl(0.13, 0.13, 0.55, dbm, 0, 0.12, 0, DB, 18); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.85);
    box(0.5, 0.012, 0.03, std('#c8ccd4', { metalness: 0.8, roughness: 0.3 }), 0, 0.245, 0.02, DB, 0.004); const hd = add(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 16, Math.PI), std('#c8243a', { roughness: 0.6 })), 0, 0.24, 0, DB); hd.rotation.y = 0.0; }
  // bedside table with an alarm clock, a mug and a takeaway pail
  const BT = new THREE.Group(); BT.position.set(-2.22, 0, -1.32); g.add(BT); box(0.42, 0.5, 0.4, frameM, 0, 0.25, 0, BT, 0.012); box(0.36, 0.16, 0.012, std('#d8a868', { roughness: 0.5 }), 0, 0.33, 0.2, BT, 0.004); box(0.08, 0.02, 0.02, std('#b8bec8', { metalness: 0.8 }), 0, 0.33, 0.21, BT, 0.004);
  box(0.13, 0.08, 0.06, std('#1a1a22', { roughness: 0.4 }), -0.06, 0.54, 0.02, BT, 0.012); noInk(plane(0.1, 0.045, std('#ffffff', { map: canvasTex(128, 64, (x, W, H) => { x.fillStyle = '#100a0a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ff3a2a'; x.font = '800 44px "DejaVu Sans Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('2:14', W / 2, H / 2 + 2); }), emissive: '#ffffff', roughness: 0.3 }), -0.06, 0.54, 0.0505, BT));
  mug(BT, 0.1, 0.5, 0.06, '#2a8a5a', 1.2); takeout(BT, 0.1, 0.5, -0.1, 0.6, true, 0.8);
  // ---- two plain shelves on the back wall (left of the desk): manuals and binders, a police radio scanner
  const SH = new THREE.Group(); SH.position.set(-1.72, 0, -2.38); g.add(SH); const shM = std('#f4f2ee', { roughness: 0.5 });
  for (const y of [1.3, 1.72]) { box(0.95, 0.025, 0.22, shM, 0, y, 0, SH, 0.005); for (const s of [-1, 1]) box(0.02, 0.06, 0.15, metal, s * 0.4, y - 0.04, -0.02, SH, 0.004); }
  books(SH, -0.18, 1.312, 0.01, 0, 0.5, 41, ['#1e3a8a', '#e8302a', '#2a8a5a', '#f2b632', '#f4ece0']); books(SH, 0.25, 1.732, 0.01, 0, 0.34, 42, ['#1e3a8a', '#e8302a', '#f4ece0']);
  { const SC = new THREE.Group(); SC.position.set(-0.22, 1.732, 0.01); SH.add(SC); box(0.24, 0.08, 0.15, std('#26282e', { roughness: 0.4 }), 0, 0.04, 0, SC, 0.012);
    noInk(plane(0.11, 0.035, new THREE.MeshBasicMaterial({ map: canvasTex(220, 70, (c, W, H) => { c.fillStyle = '#ffa82a'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a1400'; c.font = '800 40px "DejaVu Sans Mono", monospace'; c.textBaseline = 'middle'; c.fillText('154.785', 10, H / 2 + 2); }), toneMapped: false }), -0.04, 0.045, 0.076, SC));
    for (let i = 0; i < 6; i++) box(0.016, 0.012, 0.01, std('#9aa0ac'), 0.06 + (i % 3) * 0.022, 0.055 - Math.floor(i / 3) * 0.02, 0.076, SC, 0.003);
    cyl(0.004, 0.004, 0.32, std('#16161c'), 0.09, 0.24, -0.03, SC, 6); sph(0.008, std('#16161c'), 0.09, 0.4, -0.03, SC, 8, 6); }
  movingBox(SH, 0.25, 1.312, 0.0, 0, 0.3, 0.2, 0.2, 'MISC', 5);
  // ---- moving boxes stacked right of the desk (never unpacked)
  movingBox(g, 1.75, 0, -2.2, 0.05, 0.62, 0.46, 0.5, 'BOOKS', 1); movingBox(g, 1.72, 0.46, -2.22, -0.1, 0.52, 0.38, 0.44, 'KITCHEN', 2); movingBox(g, 1.8, 0.84, -2.2, 0.15, 0.4, 0.3, 0.36, 'MISC', 3);
  movingBox(g, 2.18, 0, -1.6, -0.5, 0.42, 0.34, 0.4, '', 4);
  // ---- left wall: a DECEMBER 1994 calendar (the 25th ringed in red) and a landlord's framed sailboat print over the bed
  { const CAL = new THREE.Group(); CAL.position.set(-2.49, 1.58, -1.72); CAL.rotation.y = Math.PI / 2; g.add(CAL);
    poster(CAL, 0, 0, 0, 0, 0.44, 0.62, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); const gr = x.createLinearGradient(0, 0, 0, H * 0.42); gr.addColorStop(0, '#2a7ad8'); gr.addColorStop(1, '#bfe8ff'); x.fillStyle = gr; x.fillRect(0, 0, W, H * 0.42);
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, H * 0.42); x.lineTo(W * 0.3, H * 0.2); x.lineTo(W * 0.5, H * 0.32); x.lineTo(W * 0.75, H * 0.14); x.lineTo(W, H * 0.42); x.fill(); x.fillStyle = '#1e6a3a'; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(30 + i * 75, H * 0.42); x.lineTo(60 + i * 75, H * 0.3); x.lineTo(90 + i * 75, H * 0.42); x.fill(); }
      x.fillStyle = '#c8243a'; x.fillRect(0, H * 0.42, W, 70); x.fillStyle = '#ffffff'; x.font = '800 46px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DECEMBER 1994', W / 2, H * 0.42 + 36);
      const gx = 22, gy = H * 0.42 + 84, cw = (W - 44) / 7, ch = (H - gy - 16) / 5; x.font = '700 26px Poppins';
      for (let d = 1; d <= 31; d++) { const k = d + 3, cx = gx + (k % 7) * cw + cw / 2, cy = gy + Math.floor(k / 7) * ch + ch / 2; x.fillStyle = d === 25 ? '#c8243a' : '#2a2a3a'; x.fillText(String(d), cx, cy); if (d === 25) { x.strokeStyle = '#e8101a'; x.lineWidth = 6; x.beginPath(); x.ellipse(cx, cy, cw * 0.48, ch * 0.42, 0.2, 0, 7); x.stroke(); } if (d < 21 && d > 0) { x.strokeStyle = 'rgba(30,30,60,.55)'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 18, cy - 14); x.lineTo(cx + 18, cy + 14); x.stroke(); } }
      x.textAlign = 'left'; });
    cyl(0.005, 0.005, 0.02, std('#c8ccd4'), 0, 0.33, 0.01, CAL, 6).rotation.x = Math.PI / 2; }
  poster(g, -2.49, 1.62, 0.1, Math.PI / 2, 0.62, 0.44, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff9a5a'); gr.addColorStop(0.55, '#ffd8a0'); gr.addColorStop(0.56, '#2a7ab8'); gr.addColorStop(1, '#1a4a8a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffe14a'; x.beginPath(); x.arc(W * 0.7, H * 0.5, 40, Math.PI, 0); x.fill(); x.fillStyle = '#f4f2ee'; x.beginPath(); x.moveTo(W * 0.3, H * 0.15); x.lineTo(W * 0.3, H * 0.6); x.lineTo(W * 0.48, H * 0.6); x.fill(); x.beginPath(); x.moveTo(W * 0.28, H * 0.2); x.lineTo(W * 0.28, H * 0.6); x.lineTo(W * 0.16, H * 0.6); x.fill();
    x.fillStyle = '#6a3a1e'; x.beginPath(); x.moveTo(W * 0.12, H * 0.62); x.lineTo(W * 0.52, H * 0.62); x.lineTo(W * 0.46, H * 0.7); x.lineTo(W * 0.17, H * 0.7); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 6; i++) x.fillRect(W * 0.05 + i * 80, H * 0.78 + (i % 2) * 20, 50, 4); }, '#c8a050');
  // ---- WINDOW (right wall, z -1.15..-0.05, y 0.9..2.0): aluminium frame, venetian blinds half up, night apartment complex
  const WN = new THREE.Group(); WN.position.set(2.6, 0, -0.6); g.add(WN); const alu = std('#e8eaee', { roughness: 0.35, metalness: 0.3 });
  box(0.2, 0.06, 1.14, alu, 0, 0.9, 0, WN, 0.01); box(0.2, 0.06, 1.14, alu, 0, 2.0, 0, WN, 0.01); for (const s of [-1, 1]) box(0.2, 1.14, 0.06, alu, 0, 1.45, s * 0.55, WN, 0.01);
  box(0.07, 1.1, 0.05, alu, 0, 1.45, 0, WN, 0.01);
  box(0.24, 0.035, 1.3, white, -0.2, 0.89, 0, WN, 0.01);   // sill
  const wglass = new THREE.MeshStandardMaterial({ color: '#8aa8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false }); const gp = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), wglass), 0.01, 1.45, 0, WN); gp.rotation.y = -Math.PI / 2; gp.castShadow = false; gp.userData.noCheck = true;
  // venetian blinds: head rail, slats over the top 40% (tilted open), bottom rail, pull cords and a tilt wand
  { const BL = new THREE.Group(); BL.position.set(-0.14, 0, 0); WN.add(BL); const slat = std('#fbf8ee', { roughness: 0.5 });
    box(0.06, 0.05, 1.12, slat, 0, 1.975, 0, BL, 0.008); for (let i = 0; i < 11; i++) { const s = box(0.05, 0.004, 1.08, slat, 0, 1.935 - i * 0.026, 0, BL, 0); s.rotation.z = 0.5; s.userData.noInk = true; }
    box(0.055, 0.02, 1.1, slat, 0, 1.65, 0, BL, 0.006); for (const z of [-0.3, 0.3]) noInk(cyl(0.002, 0.002, 0.32, std('#e8e4d8'), 0, 1.8, z, BL, 4));
    cyl(0.003, 0.003, 0.7, std('#e8e4d8'), 0.02, 1.6, 0.5, BL, 4); sph(0.012, slat, 0.02, 1.24, 0.5, BL, 8, 6); cyl(0.005, 0.005, 0.6, std('#e8e8ec', { roughness: 0.2 }), 0.02, 1.66, -0.5, BL, 6); }
  const nightT = canvasTex(2048, 1316, (x, W, H) => { const v = (y) => (3.55 - y) / 4.5 * H; const r = rng(77);   // backdrop y 3.55 (top) .. -0.95; the window sees about y 0.5..1.75
    const sky = x.createLinearGradient(0, 0, 0, v(1.15)); sky.addColorStop(0, '#16206a'); sky.addColorStop(0.55, '#2e3aa0'); sky.addColorStop(0.85, '#8a4aa8'); sky.addColorStop(1, '#ff8a6a'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) { x.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; x.beginPath(); x.arc(r() * W, r() * v(1.5), 1 + r() * 2.6, 0, 7); x.fill(); }
    x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(W * 0.72, v(1.68), 38, 0, 7); x.fill(); x.fillStyle = 'rgba(255,246,216,.2)'; x.beginPath(); x.arc(W * 0.72, v(1.68), 80, 0, 7); x.fill();
    // a small downtown skyline far off with lit windows and red beacons
    for (const [cx, w, h, c] of [[0.14, 80, 0.2, '#2a2e6a'], [0.2, 110, 0.32, '#323a7a'], [0.26, 70, 0.24, '#2a2e6a'], [0.31, 100, 0.42, '#3a3a82'], [0.37, 64, 0.22, '#2a2e6a'], [0.42, 92, 0.28, '#323a7a']]) {
      const X = cx * W, top = v(1.15 + h); x.fillStyle = c; x.fillRect(X, top, w, v(1.1) - top); x.fillStyle = 'rgba(255,214,120,.8)'; for (let j = 0; top + 12 + j * 16 < v(1.12); j++) for (let i = 0; i < Math.floor(w / 16); i++) if (r() < 0.45) x.fillRect(X + 5 + i * 16, top + 8 + j * 16, 7, 8);
      x.fillStyle = '#ff3a2a'; x.beginPath(); x.arc(X + w / 2, top - 5, 5, 0, 7); x.fill(); }
    // tall NC pine silhouettes in a ragged band behind the blocks
    x.fillStyle = '#16304a'; for (let i = 0; i < 46; i++) { const X = i * W / 44 + (r() - 0.5) * 30, h = 60 + r() * 120; if (X > W * 0.12 && X < W * 0.47 && r() < 0.7) continue; x.beginPath(); x.moveTo(X - 26, v(1.08)); x.lineTo(X, v(1.08) - h); x.lineTo(X + 26, v(1.08)); x.fill(); x.fillRect(X - 3, v(1.08), 6, 20); }
    // two-storey apartment blocks opposite: siding, balconies, lit windows, some balconies strung with coloured lights
    for (const [X0, w, c] of [[-40, 640, '#e0b888'], [700, 560, '#d0a078'], [1340, 740, '#e8c898']]) { const top = v(1.08), base = v(0.55); x.fillStyle = '#6a3a5a'; x.beginPath(); x.moveTo(X0 - 14, top); x.lineTo(X0 + w * 0.5, top - 54); x.lineTo(X0 + w + 14, top); x.fill();
      x.fillStyle = c; x.fillRect(X0, top, w, base - top); x.fillStyle = 'rgba(0,0,0,.07)'; for (let k = 0; k < 20; k++) x.fillRect(X0, top + k * 9, w, 2);
      const n = Math.round(w / 120); for (let fl = 0; fl < 2; fl++) for (let i = 0; i < n; i++) { const cw = (w - 30) / n, X = X0 + 22 + i * cw, Y = top + 16 + fl * (base - top) / 2, ww = cw - 34, wh = (base - top) / 2 - 42; const lit = r() < 0.62;
        x.fillStyle = '#f4f0e8'; x.fillRect(X - 4, Y - 4, ww + 8, wh + 8); x.fillStyle = lit ? '#ffc45a' : '#2a3a6a'; x.fillRect(X, Y, ww, wh); if (lit) { x.fillStyle = 'rgba(255,240,190,.55)'; x.fillRect(X + 4, Y + 4, ww * 0.35, wh - 8); }
        x.fillStyle = '#4a3a3a'; x.fillRect(X - 10, Y + wh + 6, ww + 20, 6); for (let k = 0; k < 5; k++) x.fillRect(X - 8 + k * (ww + 16) / 4, Y + wh - 16, 3, 22);
        if (r() < 0.4) { for (let k = 0; k < 8; k++) { x.fillStyle = ['#ff3a3a', '#3aff6a', '#3a8aff', '#ffd23a'][k % 4]; x.beginPath(); x.arc(X - 6 + k * (ww + 12) / 7, Y + wh - 18 + Math.sin(k * 1.3) * 3, 5, 0, 7); x.fill(); } } } }
    // parking lot with cars and two sodium lamps
    x.fillStyle = '#3a3a5a'; x.fillRect(0, v(0.55), W, H - v(0.55)); x.fillStyle = '#e8e4d8'; for (let i = 0; i < 16; i++) x.fillRect(i * 140, v(0.42), 6, 56);
    for (const [cx, col] of [[160, '#c8243a'], [470, '#2a6ad8'], [930, '#f4f2ee'], [1240, '#2a8a5a'], [1720, '#e8a632']]) { x.fillStyle = col; rr(x, cx, v(0.46), 180, 54, 14); x.fill(); rr(x, cx + 32, v(0.55), 110, 46, 14); x.fill(); x.fillStyle = '#9ad0ff'; rr(x, cx + 42, v(0.535), 40, 26, 5); x.fill(); rr(x, cx + 88, v(0.535), 44, 26, 5); x.fill(); x.fillStyle = '#16161e'; for (const wx of [cx + 36, cx + 146]) { x.beginPath(); x.arc(wx, v(0.34), 20, 0, 7); x.fill(); } }
    for (const lx of [W * 0.52, W * 0.94]) { x.fillStyle = '#20202e'; x.fillRect(lx - 6, v(1.45), 12, v(0.4) - v(1.45)); x.fillRect(lx - 6, v(1.45), 60, 10);
      const halo = x.createRadialGradient(lx + 50, v(1.42), 6, lx + 50, v(1.42), 220); halo.addColorStop(0, 'rgba(255,200,110,.95)'); halo.addColorStop(0.3, 'rgba(255,170,80,.35)'); halo.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = halo; x.fillRect(lx - 220, v(1.42) - 220, 540, 540);
      x.fillStyle = '#ffe2a0'; x.beginPath(); x.ellipse(lx + 50, v(1.42) + 8, 24, 10, 0, 0, 7); x.fill(); } });
  const bd = plane(7, 4.5, new THREE.MeshBasicMaterial({ map: nightT }), 4.0, 1.3, -0.6, g, -Math.PI / 2); bd.userData.noInk = true;
  pointLight(set, '#ffb060', 1.4, 4, 3.2, 2.0, -0.6, g, 'lamp');   // sodium lamp spill through the window
  pointLight(set, '#8aa0ff', 0.9, 3.5, 1.7, 1.7, -0.6, g, 'fixed');   // cool night light off the glass
  // baseboard heater under the window and a little cactus on the sill
  { const HB = new THREE.Group(); HB.position.set(2.45, 0, -0.6); g.add(HB); box(0.09, 0.2, 1.0, white, 0, 0.14, 0, HB, 0.015); for (let i = 0; i < 18; i++) noInk(box(0.004, 0.06, 0.03, std('#c8c8c8'), -0.046, 0.18, -0.45 + i * 0.053, HB, 0)); }
  { const CP = new THREE.Group(); CP.position.set(2.4, 0.907, -0.95); g.add(CP); cyl(0.05, 0.04, 0.08, std('#e8643a', { roughness: 0.55 }), 0, 0.04, 0, CP, 14); const cm = std('#3a9a4a', { roughness: 0.5 }); sph(0.04, cm, 0, 0.13, 0, CP, 12, 10).scale.set(1, 1.6, 1); sph(0.022, cm, 0.045, 0.14, 0, CP, 10, 8).scale.set(1, 1.5, 1); }
  // ---- DOOR (right wall, opening z 0.77..1.63): hinge at z = 1.62, swings into the room with rotation.y > 0
  const DP = new THREE.Group(); DP.position.set(2.53, 0, 1.62); g.add(DP); U.door = DP;
  box(0.045, 2.02, 0.84, texM(doorTex('#f2ece0'), { roughness: 0.45 }), 0, 1.01, -0.425, DP, 0.008);
  const brassM = std('#e0b04a', { metalness: 0.85, roughness: 0.25 }); for (const s of [-1, 1]) { cyl(0.028, 0.028, 0.012, brassM, s * 0.028, 1.0, -0.77, DP, 14).rotation.z = Math.PI / 2; sph(0.03, brassM, s * 0.05, 1.0, -0.77, DP, 12, 10); }
  cyl(0.022, 0.022, 0.012, brassM, -0.028, 1.2, -0.77, DP, 14).rotation.z = Math.PI / 2; box(0.012, 0.04, 0.012, brassM, -0.036, 1.2, -0.77, DP, 0.003);   // deadbolt
  cyl(0.008, 0.008, 0.06, brassM, 0, 1.55, -0.42, DP, 10).rotation.z = Math.PI / 2;   // peephole
  // security chain: a slide plate on the door, links hanging in a loop to the frame
  box(0.01, 0.025, 0.12, brassM, -0.028, 1.35, -0.72, DP, 0.003);
  { const ch = []; for (let i = 0; i <= 8; i++) { const u = i / 8; ch.push([-0.04, 1.35 - Math.sin(u * Math.PI) * 0.09, -0.68 - u * 0.2]); } ch.forEach(([x0, y0, z0], i) => { if (i % 1 === 0 && i < 8) { const l = add(new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0025, 5, 10), brassM), x0, y0, z0, DP); l.rotation.set(0, i % 2 ? Math.PI / 2 : 0, 0.3); l.userData.noInk = true; } }); }
  // over-door hook with a navy parka (U.coat; U.blazer kept as an alias) and a red cap
  box(0.03, 0.04, 0.05, brassM, -0.035, 1.84, -0.42, DP, 0.006); const hk = cyl(0.008, 0.008, 0.06, brassM, -0.06, 1.82, -0.42, DP, 8); hk.rotation.z = Math.PI / 2;
  U.coat = jacket(DP, -0.08, 1.84, -0.42, -Math.PI / 2, '#2a3a7a'); U.blazer = U.coat;
  { const cap = sph(0.09, std('#c8243a', { roughness: 0.7 }), -0.11, 1.86, -0.42, DP, 14, 8); cap.scale.set(0.6, 0.55, 1); }
  for (const [y, h, dz] of [[1.04, 2.08, -0.44], [1.04, 2.08, 0.44]]) box(0.03, h, 0.07, white, 2.49, y, 1.2 + dz, g, 0.008); box(0.03, 0.07, 0.95, white, 2.49, 2.08, 1.2, g, 0.008);
  box(0.03, 0.03, 0.05, brassM, 2.47, 1.35, 0.68, g, 0.004);   // chain keeper on the frame
  // the apartment corridor behind the door (seen when it opens): beige walls, a numbered door opposite, a ceiling light
  const LD = new THREE.Group(); LD.position.set(0, 0, 0); g.add(LD);
  tbox(1.4, 0.2, 1.6, carpetTex({ base: '#5a6a9a', seed: 19 }), 1.4, 3.4, -0.1, 1.2, LD); tbox(0.2, 2.8, 1.6, T.hall, 2, 4.0, 1.3, 1.2, LD); tbox(1.4, 2.8, 0.2, T.hall, 2, 3.4, 1.3, 0.4, LD); tbox(1.4, 2.8, 0.2, T.hall, 2, 3.4, 1.3, 2.0, LD); tbox(1.4, 0.2, 1.6, T.ceil, 2, 3.4, 2.7, 1.2, LD);
  box(0.04, 2.0, 0.84, std('#8a5432', { roughness: 0.5 }), 3.88, 1.0, 1.2, LD, 0.01); noInk(plane(0.12, 0.08, std('#ffffff', { map: canvasTex(128, 84, (x, W, H) => { x.fillStyle = '#e0b04a'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a1a0a'; x.font = '800 48px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('211', W / 2, H / 2 + 2); }), roughness: 0.3, metalness: 0.4 }), 3.855, 1.62, 1.2, LD, -Math.PI / 2));
  pointLight(set, '#ffd8a0', 1.8, 3, 3.4, 2.3, 1.2, LD, 'lamp');
  // ---- front wall (z 2.0, faces -z): wardrobe with boxes on top, chest of drawers with the sad little Christmas tree
  const WD = new THREE.Group(); WD.position.set(-1.55, 0, 1.72); g.add(WD); const wdM = texM(T.oak, { roughness: 0.5 });
  box(1.0, 2.0, 0.56, wdM, 0, 1.0, 0, WD, 0.015); for (const s of [-1, 1]) { box(0.47, 1.8, 0.02, std('#d8a868', { roughness: 0.45 }), s * 0.245, 1.05, -0.285, WD, 0.006); box(0.02, 0.16, 0.03, std('#b8bec8', { metalness: 0.8, roughness: 0.3 }), s * 0.04, 1.1, -0.3, WD, 0.006); }
  movingBox(WD, -0.2, 2.0, 0.02, Math.PI, 0.4, 0.3, 0.32, 'TAPES', 6); movingBox(WD, 0.22, 2.0, 0.02, Math.PI + 0.1, 0.36, 0.24, 0.3, '', 7);
  const CD = new THREE.Group(); CD.position.set(0.3, 0, 1.78); g.add(CD); box(0.9, 0.8, 0.44, deskW, 0, 0.4, 0, CD, 0.012); for (let k = 0; k < 3; k++) { box(0.84, 0.22, 0.012, std('#9a6a3e', { roughness: 0.4 }), 0, 0.15 + k * 0.25, -0.222, CD, 0.006); box(0.14, 0.02, 0.02, std('#e0b04a', { metalness: 0.8 }), 0, 0.2 + k * 0.25, -0.235, CD, 0.006); }
  const TREE = xmasTree(1.0); TREE.position.set(-0.18, 0.8, 0.0); CD.add(TREE); U.tree = TREE;
  { const pr = box(0.16, 0.12, 0.14, std('#c8243a', { roughness: 0.5 }), 0.18, 0.86, -0.02, CD, 0.008); box(0.164, 0.124, 0.03, std('#ffd23a', { roughness: 0.4 }), 0.18, 0.86, -0.02, CD, 0.004); }
  takeout(CD, 0.34, 0.8, 0.05, 0.4, false, 0.9);
  pointLight(set, '#ffc890', 0.45, 1.8, 0.15, 1.25, 1.45, g, 'lamp');   // tree-light glow on the front wall
  box(0.08, 0.12, 0.012, white, 2.2, 1.25, 1.994, g, 0.004);
  // ---- floor: a pizza box, an open box of cables, a bin with crumpled paper
  { const PZ = new THREE.Group(); PZ.position.set(-1.15, 0, 1.25); PZ.rotation.y = 0.4; g.add(PZ); box(0.4, 0.045, 0.4, std('#e8d8b0', { roughness: 0.8 }), 0, 0.0225, 0, PZ, 0.004);
    const pt = plane(0.38, 0.38, std('#ffffff', { map: canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#e8d8b0'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8243a'; c.beginPath(); c.arc(W / 2, H / 2, 70, 0, 7); c.fill(); c.fillStyle = '#e8d8b0'; c.beginPath(); c.arc(W / 2, H / 2, 54, 0, 7); c.fill(); c.fillStyle = '#c8243a'; c.font = '800 34px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOT', W / 2, H / 2 - 8); c.fillText('PIZZA', W / 2, H / 2 + 24); }), roughness: 0.8 }), 0, 0.046, 0, PZ); pt.rotation.x = -Math.PI / 2; pt.userData.noInk = true; }
  { const OB = movingBox(g, -0.75, 0, 1.45, 0.3, 0.42, 0.3, 0.36, 'CABLES', 8); const cm = std('#16161c', { roughness: 0.5 }); for (let i = 0; i < 3; i++) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 6, 20), cm), (i - 1) * 0.08, 0.31, 0.0, OB); t.rotation.set(Math.PI / 2 + (i - 1) * 0.3, 0, i); } }
  const BN = new THREE.Group(); BN.position.set(-0.6, 0, -1.3); g.add(BN); cyl(0.13, 0.11, 0.32, std('#2a6ad8', { roughness: 0.5 }), 0, 0.16, 0, BN, 20); for (let i = 0; i < 4; i++) { const p = sph(0.05, std('#f4f2ee', { roughness: 0.9 }), (i - 1.5) * 0.05, 0.33, (i % 2) * 0.04 - 0.02, BN, 8, 6); p.scale.set(1, 0.8, 1); }
  // ---- practical lights: a bright warm room (paper globe), the screen glow on his face, fills
  pointLight(set, '#fff0d8', 3.4, 6.0, 0, 2.0, -0.5, g, 'fixed');          // ceiling globe
  pointLight(set, '#bfe0ff', 1.2, 2.2, 0, 1.3, -1.35, g, 'fixed');           // monitor glow on the sitter's face
  pointLight(set, '#ffe6c8', 2.0, 6.0, 0, 1.7, 1.4, g, 'fixed');             // soft room fill from the front
  pointLight(set, '#ffd8b0', 1.4, 4.0, -1.8, 1.8, 0.2, g, 'fixed');          // fill over the bed
  ink(g, 0.009);
  U.anchors = { deskTop: [0, 0.76, -1.875], deskFront: -1.5, chair: [0, 0, -0.95], screen: [0, 1.13, -2.02], screen2: [-0.6, 0.95, -2.02], keyboard: [0, 0.765, -1.68], mouse: [0.34, 0.765, -1.66],
    doorHinge: [2.53, 0, 1.62], doorCentreClosed: [2.53, 1.01, 1.195], bed: [-1.99, 0.62, 0.0], window: [2.5, 1.45, -0.6], lamp: [-0.5, 1.22, -1.56],
    phone: [-0.31, 0.76, -1.66], phoneTop: [-0.29, 1.2, -1.69], ids: [0.5, 0.77, -1.84], tree: [0.12, 1.25, 1.78], blazer: [2.455, 1.5, 1.2], coat: [2.455, 1.5, 1.2], bedSit: [-1.6, 0, 0.2, Math.PI / 2], doorway: [2.0, 0, 1.2, -Math.PI / 2], windowStand: [1.9, 0, -0.6, Math.PI / 2] };
  U.cams = {
    wide: { p: [1.35, 1.85, 1.95], l: [-0.35, 1.0, -1.7], fov: 62 },
    desk: { p: [0.78, 1.42, -2.3], l: [-0.02, 1.02, -1.0], fov: 58 },
    face: { p: [0.3, 1.26, -1.9], l: [0.0, 1.2, -0.95], fov: 56 },
    screen: { p: [0, 1.13, -1.12], l: [0, 1.13, -2.02], fov: 66 },
    phone: { p: [-0.02, 1.08, -1.2], l: [-0.33, 0.9, -1.72], fov: 40 },
    window: { p: [0.35, 1.45, -0.6], l: [2.6, 1.42, -0.6], fov: 52 },
    door: { p: [0.15, 1.45, 0.75], l: [2.5, 1.25, 1.2], fov: 54 },
    tree: { p: [0.5, 1.4, 0.55], l: [0.12, 1.22, 1.78], fov: 52 },
  };
  return g; }
// ===================================================================================================================
// SET 2: AN AMERICAN FAMILY LIVING ROOM (Washington suburbs, evening, warm lamps). Room x -3..3, z -3..+2.5 (open towards
// +z), ceiling 2.6. Wall TV on the (navy) left wall, cognac sectional along the back wall with a return facing the TV, cable box
// and router in the media console, a window onto a dusk street of colonial houses.
// ===================================================================================================================
function kidsTablet(col = '#2a7ae8', bumper = '#ffd21a', screenBg = '#ffcf2a') {   // chunky learning tablet, upright, face +z, centred at origin (0.30 x 0.27 x 0.045)
  const g = new THREE.Group(); const w = 0.3, h = 0.27, rad = 0.05;
  const sh = new THREE.Shape(); sh.moveTo(-w / 2 + rad, -h / 2); sh.lineTo(w / 2 - rad, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rad); sh.lineTo(w / 2, h / 2 - rad); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - rad, h / 2);
  sh.lineTo(-w / 2 + rad, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rad); sh.lineTo(-w / 2, -h / 2 + rad); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rad, -h / 2);
  const hole = new THREE.Path(); const hw = 0.06, hy = h / 2 - 0.035, hr = 0.013; hole.moveTo(-hw + hr, hy - hr); hole.lineTo(hw - hr, hy - hr); hole.absarc(hw - hr, hy, hr, -Math.PI / 2, Math.PI / 2, false); hole.lineTo(-hw + hr, hy + hr); hole.absarc(-hw + hr, hy, hr, Math.PI / 2, Math.PI * 1.5, false); sh.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 10 }); geo.translate(0, 0, -0.015);
  add(new THREE.Mesh(geo, std(bumper, { roughness: 0.35 })), 0, 0, 0, g);
  box(w - 0.04, h - 0.1, 0.012, std(col, { roughness: 0.3 }), 0, -0.02, 0.022, g, 0.01);
  const T = canvasTex(400, 260, (x, W, H) => drawTabletGame(x, W, H, screenBg)); const scr = add(new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.123), new THREE.MeshStandardMaterial({ map: T, emissive: '#ffffff', emissiveMap: T, emissiveIntensity: 0.55, roughness: 0.2 })), -0.02, -0.005, 0.0295, g); scr.castShadow = false; scr.userData.noInk = true;
  box(0.2, 0.133, 0.004, std('#1a1a22', { roughness: 0.2 }), -0.02, -0.005, 0.027, g, 0.004);
  ['#ff3a3a', '#3aff6a', '#ffd21a'].forEach((c, i) => { const b = cyl(0.012, 0.012, 0.008, std(c, { roughness: 0.3 }), 0.108, 0.04 - i * 0.033, 0.03, g, 14); b.rotation.x = Math.PI / 2; });
  for (let i = 0; i < 3; i++) box(0.025, 0.004, 0.004, std('#1a1a22'), -0.06 + i * 0.04, -0.115, 0.031, g, 0);   // speaker slots
  const star = cyl(0.009, 0.009, 0.006, std('#ff8a2a'), -0.115, 0.085, 0.03, g, 5); star.rotation.x = Math.PI / 2;
  return g; }
export function drawTVShow(x, W, H) {   // default TV frame: an evening nature documentary (sunset canyon), generic lower third
  const sky = x.createLinearGradient(0, 0, 0, H * 0.7); sky.addColorStop(0, '#3a4ab8'); sky.addColorStop(0.5, '#e86a7a'); sky.addColorStop(1, '#ffc46a'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff2c0'; x.beginPath(); x.arc(W * 0.62, H * 0.55, 70, 0, 7); x.fill();
  const mesa = (col, pts) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); pts.forEach(([a, b]) => x.lineTo(a * W, b * H)); x.lineTo(W, H); x.fill(); };
  mesa('#b8503a', [[0, 0.62], [0.12, 0.62], [0.16, 0.5], [0.3, 0.5], [0.33, 0.64], [0.55, 0.66], [0.6, 0.56], [0.74, 0.56], [0.78, 0.66], [1, 0.64]]);
  mesa('#8a3a2a', [[0, 0.78], [0.2, 0.74], [0.26, 0.66], [0.4, 0.66], [0.46, 0.76], [0.7, 0.78], [0.86, 0.7], [1, 0.72]]);
  mesa('#5a2a22', [[0, 0.9], [0.35, 0.86], [0.6, 0.9], [1, 0.84]]);
  x.strokeStyle = '#1a1010'; x.lineWidth = 5; x.beginPath(); x.moveTo(W * 0.3, H * 0.3); x.quadraticCurveTo(W * 0.33, H * 0.27, W * 0.36, H * 0.3); x.quadraticCurveTo(W * 0.39, H * 0.27, W * 0.42, H * 0.3); x.stroke();   // a bird
  x.fillStyle = 'rgba(10,20,50,.85)'; x.fillRect(60, H - 130, 620, 74); x.fillStyle = '#ffc21a'; x.fillRect(60, H - 130, 12, 74);
  x.fillStyle = '#ffffff'; x.font = '800 36px Poppins'; x.textBaseline = 'middle'; x.fillText('CANYON COUNTRY', 92, H - 106); x.font = '600 24px Poppins'; x.fillStyle = '#c8d4f0'; x.fillText('Tonight at 8', 92, H - 74);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '800 30px Poppins'; x.textAlign = 'right'; x.fillText('HD', W - 50, 52); x.textAlign = 'left';
}
export function buildHome(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData, Ht = 2.6;
  const T = { floor: K.planks(THREE, { base: '#b8784a', n: 8, seed: 51, nails: false }), wall: plasterTex({ base: '#efd6a8', seed: 52 }), feat: plasterTex({ base: '#2c4a78', seed: 53 }), ceil: plasterTex({ base: '#f4ead8', seed: 54 }),
    ktile: tileTex({ a: '#f8f8f4', n: 6, seed: 55, brick: true }), kfloor: tileTex({ a: '#e8dccb', grout: '#a89880', n: 4, seed: 56 }), kwall: plasterTex({ base: '#f6e8c8', seed: 57 }) };
  // shell (back wall has a window hole x 1.75..2.85, y 0.75..2.3; right wall a kitchen doorway z 0.2..1.2). TV wall (left) navy.
  tbox(6.4, 0.2, 7.8, T.floor, 1.6, 0, -0.1, 0.6, g, { roughness: 0.45 });
  for (const [x0, x1, y0, y1] of [[-3.2, 1.75, -0.1, 2.7], [1.75, 2.85, -0.1, 0.75], [1.75, 2.85, 2.3, 2.7], [2.85, 3.2, -0.1, 2.7]]) tbox(x1 - x0, y1 - y0, 0.2, T.wall, 2, (x0 + x1) / 2, (y0 + y1) / 2, -3.1, g);
  tbox(0.2, 2.8, 5.7, T.feat, 2, -3.1, 1.3, -0.35, g);
  for (const [z0, z1, y0, y1] of [[-3.2, 0.2, -0.1, 2.7], [0.2, 1.2, 2.05, 2.7], [1.2, 2.5, -0.1, 2.7]]) tbox(0.2, y1 - y0, z1 - z0, T.wall, 2, 3.1, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(6.4, 0.2, 5.7, T.ceil, 2, 0, Ht + 0.1, -0.35, g, { roughness: 1 });
  g.children.forEach(m => (m.userData.noInk = true));
  const white = std('#fbfaf6', { roughness: 0.4 }); box(5.95, 0.14, 0.025, white, 0, 0.07, -2.99, g, 0.005); box(0.025, 0.14, 5.45, white, -2.99, 0.07, -0.25, g, 0.005); box(0.025, 0.14, 3.15, white, 2.99, 0.07, -1.4, g, 0.005); box(0.025, 0.14, 1.3, white, 2.99, 0.07, 1.85, g, 0.005);
  // crown moulding (stepped) all round
  for (const [dy, d] of [[0.04, 0.06], [0.11, 0.035]]) { box(5.95, 0.07, d, white, 0, Ht - dy, -3.0 + d / 2, g, 0.01); box(d, 0.07, 5.45, white, -3.0 + d / 2, Ht - dy, -0.25, g, 0.01); box(d, 0.07, 5.45, white, 3.0 - d / 2, Ht - dy, -0.25, g, 0.01); }
  // wainscoting on the back wall (white panels to a chair rail at 0.92)
  box(4.7, 0.05, 0.04, white, -0.6, 0.92, -2.98, g, 0.01); for (let i = 0; i < 9; i++) { const px = -2.75 + 0.07 + i * 0.5; if (px > 1.6) break; box(0.4, 0.62, 0.012, std('#f4f2ec', { roughness: 0.45 }), px + 0.2, 0.52, -2.993, g, 0.004); }
  // big traditional rug (medallion, red / navy / cream)
  const rugT = rugTex((x, W, H) => { x.fillStyle = '#9a1e2a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1e2a5a'; x.fillRect(50, 50, W - 100, H - 100); x.fillStyle = '#e8d6b0'; x.fillRect(80, 80, W - 160, H - 160); x.fillStyle = '#b8283a'; x.fillRect(120, 120, W - 240, H - 240);
    const r = rng(3); x.fillStyle = '#e8c070'; for (let i = 0; i < 60; i++) { const a = r() * 7, d = 180 + r() * 200; x.beginPath(); x.arc(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d * 0.8, 10 + r() * 8, 0, 7); x.fill(); }
    x.fillStyle = '#1e2a5a'; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 7, d = i % 2 ? 150 : 230; x.lineTo(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d * 0.8); } x.fill();
    x.fillStyle = '#e8d6b0'; x.beginPath(); x.ellipse(W / 2, H / 2, 90, 72, 0, 0, 7); x.fill(); x.fillStyle = '#9a1e2a'; x.beginPath(); x.ellipse(W / 2, H / 2, 46, 36, 0, 0, 7); x.fill();
    x.fillStyle = '#e8d6b0'; for (let i = 0; i < 40; i++) { x.fillRect(64, 70 + i * 22, 8, 8); x.fillRect(W - 72, 70 + i * 22, 8, 8); } }, 61);
  box(2.7, 0.014, 1.9, texM(rugT, { roughness: 0.95 }), -0.2, 0.007, -0.95, g, 0.006);
  // ---- SECTIONAL SOFA (cognac): back run along the back wall facing +z (seats at x -0.9, 0, 0.9; seat top 0.45; sitter z -1.85)
  // and a return along the right side facing -x towards the TV (U.anchors.sofaSeats). Corner seat at (1.92, -2.15).
  const SF = new THREE.Group(); g.add(SF); const sofaM = std('#c8743a', { roughness: 0.8 }), sofaD = std('#a85a28', { roughness: 0.8 }), legM = std('#3a2414', { roughness: 0.4 });
  box(4.3, 0.24, 1.06, sofaD, 0.57, 0.2, -2.22, SF, 0.04); box(4.18, 0.6, 0.26, sofaM, 0.63, 0.6, -2.8, SF, 0.06);   // back run base + back
  box(1.06, 0.24, 2.6, sofaD, 2.06, 0.2, -1.17, SF, 0.04); box(0.26, 0.6, 3.1, sofaM, 2.59, 0.6, -1.25, SF, 0.06);   // return base + back
  box(0.24, 0.62, 1.04, sofaM, -1.46, 0.35, -2.27, SF, 0.08); box(0.26, 0.1, 1.06, sofaM, -1.46, 0.66, -2.27, SF, 0.05);   // left arm
  box(1.3, 0.62, 0.24, sofaM, 2.07, 0.35, 0.42, SF, 0.08); box(1.32, 0.1, 0.26, sofaM, 2.07, 0.66, 0.42, SF, 0.05);   // return end arm
  for (const [lx, lz] of [[-1.46, -2.7], [-1.46, -1.82], [2.6, -2.7], [2.6, 0.45], [1.6, 0.45], [1.6, -1.7]]) cyl(0.03, 0.02, 0.08, legM, lx, 0.04, lz, SF, 10);
  for (const x of [-0.9, 0, 0.9]) { box(0.88, 0.15, 0.92, sofaM, x, 0.375, -2.15, SF, 0.06); const bc = box(0.86, 0.48, 0.2, sofaM, x, 0.72, -2.58, SF, 0.08); bc.rotation.x = -0.14; }
  box(0.92, 0.15, 0.92, sofaM, 1.92, 0.375, -2.15, SF, 0.06); const cb = box(0.86, 0.48, 0.2, sofaM, 1.92, 0.72, -2.58, SF, 0.08); cb.rotation.x = -0.14;
  for (const z of [-1.2, -0.3]) { box(0.92, 0.15, 0.88, sofaM, 2.0, 0.375, z, SF, 0.06); const bc = box(0.2, 0.48, 0.86, sofaM, 2.38, 0.72, z, SF, 0.08); bc.rotation.z = -0.14; }
  for (const x of [-0.45, 0.45, 1.45]) box(0.012, 0.13, 0.9, sofaD, x, 0.38, -2.15, SF, 0.004);   // cushion seams
  const pil = (col, pat, x, z, ry, rx = -0.25) => { const T2 = canvasTex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = pat; c.lineWidth = 10; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 16 + i * 32); c.lineTo(W, 16 + i * 32); c.moveTo(16 + i * 32, 0); c.lineTo(16 + i * 32, H); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 26 + i * 32); c.lineTo(W, 26 + i * 32); c.stroke(); } });
    const p = box(0.4, 0.38, 0.13, std('#ffffff', { map: T2, roughness: 0.85 }), x, 0.68, z, SF, 0.06); p.rotation.set(rx, ry, 0); return p; };
  pil('#9a1e2a', '#1e2a5a', -1.15, -2.38, 0.25); pil('#f2e6cc', '#9a1e2a', 0.62, -2.4, -0.1); pil('#1e2a5a', '#e8c070', 1.75, -2.38, -0.5);
  { const p = pil('#9a1e2a', '#1e2a5a', 2.26, 0.12, Math.PI / 2 + 0.3, 0); p.rotation.z = 0.25; }
  const thr = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#f2e6cc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9a1e2a'; c.lineWidth = 12; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, i * 28); c.lineTo(W, i * 28); c.stroke(); } c.strokeStyle = '#1e2a5a'; c.lineWidth = 5; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(i * 28, 0); c.lineTo(i * 28, H); c.stroke(); } });
  box(0.3, 0.04, 0.7, std('#ffffff', { map: thr, roughness: 0.9 }), -1.46, 0.72, -2.2, SF, 0.015); box(0.3, 0.45, 0.04, std('#ffffff', { map: thr, roughness: 0.9 }), -1.46, 0.5, -1.72, SF, 0.015);
  U.seats = [[-0.9, 0.45, -1.85], [0, 0.45, -1.85], [0.9, 0.45, -1.85]];
  const SOFA_SEATS = [[1.72, 0.45, -1.2, -Math.PI / 2], [1.72, 0.45, -0.3, -Math.PI / 2]];
  // ---- ARMCHAIR (front left) angled at the TV, a floor lamp beside it
  const AC = new THREE.Group(); AC.position.set(-1.55, 0, 1.25); AC.rotation.y = -2.42; g.add(AC); const acM = std('#2f5a8a', { roughness: 0.8 }), acD = std('#244870', { roughness: 0.8 });
  box(0.86, 0.26, 0.86, acD, 0, 0.21, 0, AC, 0.05); box(0.62, 0.14, 0.7, acM, 0, 0.4, 0.06, AC, 0.06); box(0.86, 0.66, 0.2, acM, 0, 0.62, -0.34, AC, 0.07);
  for (const s of [-1, 1]) { box(0.14, 0.42, 0.82, acM, s * 0.37, 0.45, 0.0, AC, 0.06); for (const z of [-0.36, 0.36]) cyl(0.025, 0.018, 0.08, legM, s * 0.36, 0.04, z, AC, 8); }
  { const T2 = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#e8c070'; c.fillRect(0, 0, W, H); c.fillStyle = '#9a1e2a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); });
    const p = box(0.4, 0.36, 0.12, std('#ffffff', { map: T2, roughness: 0.85 }), 0, 0.66, -0.2, AC, 0.06); p.rotation.x = -0.2; }
  const FL = new THREE.Group(); FL.position.set(-2.55, 0, 1.75); g.add(FL); cyl(0.15, 0.17, 0.03, std('#2a2a30', { metalness: 0.5, roughness: 0.3 }), 0, 0.015, 0, FL, 22); cyl(0.012, 0.012, 1.5, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 0, 0.75, 0, FL, 8);
  const lsT = canvasTex(256, 64, (x, W, H) => { x.fillStyle = '#fff4dc'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8c070'; x.fillRect(0, H - 8, W, 8); x.fillRect(0, 0, W, 6); });
  const lsh = new THREE.MeshStandardMaterial({ color: '#fff4dc', map: lsT, emissive: '#ffd890', emissiveIntensity: 1.0, roughness: 0.8, side: THREE.DoubleSide }); lsh.userData.glowK = 1.0; GLOWS.push(lsh);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.28, 28, 1, true), lsh), 0, 1.55, 0, FL).castShadow = false; noInk(sph(0.05, glowMat('#fff2d0', 2.2), 0, 1.5, 0, FL, 10, 8)); pointLight(set, '#ffc880', 2.2, 4.0, 0.2, 1.4, -0.2, FL, 'lamp');
  // ---- COFFEE TABLE at (0, -0.9), top 0.42 (walnut), magazines, mugs, fruit, remote, a candle
  const CT = new THREE.Group(); CT.position.set(0, 0, -0.9); g.add(CT); const oak = texM(K.planks(THREE, { base: '#7a4a2a', n: 4, seed: 58, nails: false, butt: false }), { roughness: 0.35 });
  box(1.1, 0.05, 0.6, oak, 0, 0.395, 0, CT, 0.02); box(0.98, 0.025, 0.48, oak, 0, 0.12, 0, CT, 0.01);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.05, 0.4, 0.05, legM, sx * 0.5, 0.2, sz * 0.25, CT, 0.01);
  for (let i = 0; i < 3; i++) { const mg = box(0.22, 0.008, 0.29, std(['#9a1e2a', '#2f5a8a', '#e8c070'][i], { roughness: 0.6 }), -0.2 + i * 0.04, 0.137 + i * 0.008, 0, CT, 0.002); mg.rotation.y = (i - 1) * 0.2; }
  mug(CT, 0.38, 0.42, -0.12, '#f4f2ee', 0.6); mug(CT, 0.44, 0.42, 0.06, '#2f5a8a', 2.4);
  const bowl = new THREE.Group(); bowl.position.set(-0.36, 0.42, -0.08); CT.add(bowl); cyl(0.13, 0.08, 0.07, std('#f4f2ee', { roughness: 0.3 }), 0, 0.035, 0, bowl, 24);
  for (const [c, x, z, s] of [['#d82a2a', -0.04, 0.02, 0.045], ['#7ad83a', 0.05, -0.02, 0.043], ['#ff9a1a', 0.0, -0.06, 0.045], ['#d82a2a', 0.05, 0.06, 0.04]]) sph(s, std(c, { roughness: 0.35 }), x, 0.085, z, bowl, 14, 10);
  box(0.05, 0.02, 0.17, std('#26262e', { roughness: 0.4 }), 0.16, 0.43, 0.16, CT, 0.008).rotation.y = 0.4;   // TV remote
  const mag = plane(0.21, 0.28, std('#ffffff', { map: canvasTex(210, 280, (x, W, H) => { x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, W, H); x.fillStyle = '#9a1e2a'; x.fillRect(0, 0, W, 56); x.fillStyle = '#ffffff'; x.font = '800 36px Poppins'; x.fillText('HOME', 18, 42);
    x.fillStyle = '#5ab84a'; x.fillRect(18, 80, W - 36, 120); x.fillStyle = '#f4e8c8'; x.fillRect(50, 130, 110, 70); x.fillStyle = '#1e2a5a'; x.beginPath(); x.moveTo(40, 132); x.lineTo(105, 92); x.lineTo(170, 132); x.fill(); x.fillStyle = '#1a1a22'; x.fillRect(18, 220, 150, 10); x.fillRect(18, 240, 110, 10); }), roughness: 0.6 }), -0.02, 0.422, 0.1, CT);
  mag.rotation.set(-Math.PI / 2, 0, 0.3);
  const CD = new THREE.Group(); CD.position.set(0.1, 0.42, -0.14); CT.add(CD); cyl(0.04, 0.04, 0.08, std('#f4ead8', { roughness: 0.6 }), 0, 0.04, 0, CD, 16); noInk(sph(0.012, glowMat('#ffb84a', 3), 0, 0.095, 0, CD, 8, 6)); pointLight(set, '#ffb060', 0.5, 1.2, 0, 0.15, 0, CD, 'lamp');
  // the kids' tablet stays defined (old API) but is hidden: this is an American family's room
  const TB = kidsTablet('#2a7ae8', '#ffd21a', '#ffcf2a'); TB.position.set(-0.08, 0.448, 0.16); TB.rotation.set(-Math.PI / 2 + 0.06, 0, 0.12); CT.add(TB); TB.visible = false; U.tablet = TB;
  // ---- TV on the left wall (facing +x), screen centre (-2.92, 1.35, -0.3), 1.25 x 0.7, over a walnut media console
  const TVG = new THREE.Group(); g.add(TVG);
  box(0.05, 0.76, 1.31, std('#16161c', { roughness: 0.35 }), -2.95, 1.35, -0.3, TVG, 0.012); box(0.04, 0.3, 0.4, std('#2a2a30'), -2.98, 1.35, -0.3, TVG, 0.01);
  noInk(box(0.006, 0.012, 0.03, glowMat('#ff3a2a', 1.4), -2.922, 0.985, 0.25, TVG, 0)).castShadow = false;   // standby LED
  const tv = liveScreen(1.25, 0.7, 1280, 720, drawTVShow); tv.mesh.position.set(-2.92, 1.35, -0.3); tv.mesh.rotation.y = Math.PI / 2; TVG.add(tv.mesh); U.tv = tv;
  pointLight(set, '#a8c0ff', 1.2, 3.2, -2.4, 1.35, -0.3, g, 'fixed');   // TV glow into the room
  const TU = new THREE.Group(); TU.position.set(-2.77, 0, -0.3); g.add(TU); const walnut = texM(K.planks(THREE, { base: '#6a3e22', n: 3, seed: 59, nails: false, butt: false }), { roughness: 0.4 }), unitM = std('#5a3420', { roughness: 0.45 });
  box(0.45, 0.05, 2.0, walnut, 0, 0.505, 0, TU, 0.015); box(0.43, 0.42, 1.96, unitM, 0, 0.27, 0, TU, 0.015); for (const s of [-1, 1]) for (const z of [-0.9, 0.9]) box(0.04, 0.06, 0.04, legM, s * 0.17, 0.03, z, TU, 0.006);
  for (const z of [-0.65, 0.65]) { box(0.012, 0.36, 0.6, std('#6a3e22', { roughness: 0.4 }), 0.22, 0.27, z, TU, 0.008); box(0.012, 0.3, 0.54, std('#7a4a2a', { roughness: 0.4 }), 0.228, 0.27, z, TU, 0.008); box(0.02, 0.1, 0.02, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 0.24, 0.33, z + (z < 0 ? 0.24 : -0.24), TU, 0.006); }
  box(0.38, 0.36, 0.012, std('#2a1a10', { roughness: 0.8 }), 0.0, 0.27, -0.35, TU, 0); box(0.38, 0.36, 0.012, std('#2a1a10', { roughness: 0.8 }), 0.0, 0.27, 0.35, TU, 0); box(0.01, 0.36, 0.7, std('#2a1a10', { roughness: 0.8 }), -0.17, 0.27, 0, TU, 0);
  box(0.36, 0.02, 0.68, unitM, 0.02, 0.27, 0, TU, 0.004);   // inner shelf
  // CABLE BOX + WI-FI ROUTER in the open middle of the console (U.router), blinking LEDs
  const RTG = new THREE.Group(); RTG.position.set(0.0, 0, 0); TU.add(RTG); U.router = RTG; const leds = [];
  const led = (col, x, y, z) => { const m = glowMat(col, 2.2); m.userData.base = 2.2; leds.push(m); noInk(box(0.004, 0.008, 0.014, m, x, y, z, RTG, 0)).castShadow = false; return m; };
  box(0.26, 0.065, 0.42, std('#18181e', { roughness: 0.3 }), 0.04, 0.315, 0, RTG, 0.01); box(0.004, 0.03, 0.16, std('#0a0a0e', { roughness: 0.15 }), 0.172, 0.318, 0.06, RTG, 0);
  noInk(plane(0.15, 0.026, std('#ffffff', { map: canvasTex(192, 36, (x, W, H) => { x.fillStyle = '#060806'; x.fillRect(0, 0, W, H); x.fillStyle = '#4aff6a'; x.font = '800 28px "DejaVu Sans Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('8:47', W / 2, H / 2 + 1); }), emissive: '#ffffff', emissiveIntensity: 0.0, roughness: 0.3 }), 0.175, 0.318, 0.06, RTG, Math.PI / 2));
  led('#4aff6a', 0.175, 0.318, -0.09); led('#3a9aff', 0.175, 0.318, -0.12);
  box(0.2, 0.045, 0.3, std('#f4f4f6', { roughness: 0.35 }), 0.04, 0.083, 0.0, RTG, 0.014);   // router (white) on the lower shelf
  for (let i = 0; i < 3; i++) { const ant = cyl(0.007, 0.007, 0.12, std('#f4f4f6', { roughness: 0.35 }), -0.05, 0.16, -0.1 + i * 0.1, RTG, 8); ant.rotation.x = (i - 1) * 0.25; }
  for (let i = 0; i < 6; i++) led(i < 4 ? '#4aff6a' : '#ffb21a', 0.142, 0.085, -0.1 + i * 0.04);
  RTG.userData.leds = leds; RTG.userData.blink = (t) => leds.forEach((m, i) => { const on = i < 2 ? 1 : (Math.sin(t * (9 + i * 3.7) + i * 2.1) > -0.2 ? 1 : 0.08); m.emissiveIntensity = m.userData.glowK * on; });
  pointLight(set, '#6aff9a', 0.25, 0.8, 0.3, 0.2, 0, TU, 'lamp');
  box(0.1, 0.07, 0.9, std('#22222a', { roughness: 0.5 }), 0.05, 0.565, 0, TU, 0.03); noInk(box(0.004, 0.04, 0.8, std('#3a3a44', { roughness: 0.9 }), 0.101, 0.565, 0, TU, 0));   // soundbar
  const ph = new THREE.Group(); ph.position.set(0.0, 0.53, -0.8); TU.add(ph); box(0.02, 0.22, 0.17, std('#c8a050', { metalness: 0.5, roughness: 0.3 }), 0, 0.11, 0, ph, 0.006);
  plane(0.13, 0.18, std('#ffffff', { map: canvasTex(130, 180, (x, W, H) => { x.fillStyle = '#8ad0ff'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8d6a0'; x.fillRect(0, H * 0.7, W, H); x.fillStyle = '#2f5a8a'; x.fillRect(20, 96, 40, 60); x.fillStyle = '#9a1e2a'; x.fillRect(70, 100, 40, 56); x.fillStyle = '#ffffff'; for (const cx of [40, 90]) { x.beginPath(); x.arc(cx, 80, 18, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 3; x.stroke(); } }), roughness: 0.5 }), 0.012, 0.11, 0, ph, Math.PI / 2);
  snakePlant(TU, 0.0, 0.82, 0.5, '#f4f2ee', 12).position.y = 0.53;
  // ---- BIG WINDOW (back wall, x 1.75..2.85, y 0.75..2.3): a dusk street of colonial houses
  const WN = new THREE.Group(); WN.position.set(2.3, 0, -3.1); g.add(WN); const upvc = std('#fbfbf8', { roughness: 0.35 });
  box(1.14, 0.06, 0.2, upvc, 0, 0.75, 0, WN, 0.01); box(1.14, 0.06, 0.2, upvc, 0, 2.3, 0, WN, 0.01); for (const s of [-1, 1]) box(0.06, 1.6, 0.2, upvc, s * 0.55, 1.525, 0, WN, 0.01);
  for (const u of [-0.18, 0.18]) box(0.025, 1.55, 0.05, upvc, u, 1.525, 0, WN, 0.004); for (const v of [1.13, 1.525, 1.92]) box(1.1, 0.025, 0.05, upvc, 0, v, 0, WN, 0.004);   // colonial grilles
  box(1.3, 0.04, 0.26, upvc, 0, 0.74, 0.2, WN, 0.01);
  const duskT = canvasTex(2048, 1316, (x, W, H) => { const v = (y) => (3.55 - y) / 4.5 * H;
    const sky = x.createLinearGradient(0, 0, 0, v(1.2)); sky.addColorStop(0, '#2a2a7a'); sky.addColorStop(0.45, '#8a4aa0'); sky.addColorStop(0.78, '#ff7a6a'); sky.addColorStop(1, '#ffc46a'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const r = rng(8); x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) x.fillRect(r() * W, r() * v(2.9), 2, 2);
    x.fillStyle = 'rgba(255,170,150,.35)'; for (const [cx, cy, s] of [[420, v(2.9), 160], [1300, v(3.1), 220], [1800, v(2.7), 140]]) { x.beginPath(); x.ellipse(cx, cy, s * 1.6, s * 0.22, 0, 0, 7); x.fill(); }
    // far tree line
    x.fillStyle = '#3a2a4a'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(i * 56, v(1.75) + Math.sin(i * 1.7) * 14, 60, 0, 7); x.fill(); }
    // colonial houses across the street: clapboard siding, black shutters, porch lights, gable roofs
    const house = (cx, w, h, wall, roof, seed) => { const top = v(0.95 + h), base = v(0.95), x0 = cx - w / 2;
      x.fillStyle = roof; x.beginPath(); x.moveTo(x0 - 30, top); x.lineTo(cx, top - w * 0.28); x.lineTo(x0 + w + 30, top); x.fill(); x.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 6; k++) x.fillRect(x0, top - k * 22, w, 3);
      x.fillStyle = '#7a3a2a'; x.fillRect(x0 + w * 0.78, top - w * 0.3, 42, w * 0.2); x.fillStyle = wall; x.fillRect(x0, top, w, base - top); x.fillStyle = 'rgba(0,0,0,.1)'; for (let k = 0; k < (base - top) / 16; k++) x.fillRect(x0, top + k * 16, w, 3);
      const rw = rng(seed); for (const [wx, wy] of [[0.15, 0.14], [0.42, 0.14], [0.7, 0.14], [0.15, 0.56], [0.7, 0.56]]) { const X = x0 + w * wx, Y = top + (base - top) * wy, ww = w * 0.15, wh = (base - top) * 0.26, lit = rw() < 0.6;
        x.fillStyle = '#1a1a22'; x.fillRect(X - 26, Y, 20, wh); x.fillRect(X + ww + 6, Y, 20, wh); x.fillStyle = '#f8f6f0'; x.fillRect(X - 5, Y - 5, ww + 10, wh + 10); x.fillStyle = lit ? '#ffc45a' : '#3a4a7a'; x.fillRect(X, Y, ww, wh);
        x.fillStyle = '#f8f6f0'; x.fillRect(X + ww / 2 - 2, Y, 4, wh); x.fillRect(X, Y + wh / 2 - 2, ww, 4); }
      const dx = x0 + w * 0.42, dy = top + (base - top) * 0.5; x.fillStyle = '#f8f6f0'; x.fillRect(dx - 40, dy - 30, w * 0.15 + 80, 22); for (const px of [dx - 34, dx + w * 0.15 + 26]) x.fillRect(px, dy - 10, 12, base - dy + 10);   // porch
      x.fillStyle = '#8a1e2a'; x.fillRect(dx + 10, dy + 4, w * 0.15 - 20, base - dy - 4); const pl = x.createRadialGradient(dx - 10, dy + 20, 2, dx - 10, dy + 20, 70); pl.addColorStop(0, 'rgba(255,220,140,.9)'); pl.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = pl; x.fillRect(dx - 90, dy - 50, 160, 150); };
    house(300, 560, 0.85, '#f4f0e6', '#3a3448', 1); house(1050, 640, 0.95, '#c8d8e8', '#2e2c40', 2); house(1780, 560, 0.8, '#b0503a', '#3a3448', 3);
    // autumn maples, lawns, a driveway with an SUV, a mailbox, sidewalk, street and a streetlight
    for (const [tx, s, c] of [[700, 190, '#e8642a'], [1450, 170, '#d83a2a'], [80, 150, '#ffb02a'], [2000, 160, '#e8642a']]) { x.fillStyle = '#4a3020'; x.fillRect(tx - 14, v(1.6), 28, v(0.55) - v(1.6)); x.fillStyle = c; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(tx + Math.cos(k * 0.9) * s * 0.55, v(1.85) + Math.sin(k * 1.7) * s * 0.35, s * 0.5, 0, 7); x.fill(); } x.fillStyle = 'rgba(255,230,140,.25)'; x.beginPath(); x.arc(tx - s * 0.2, v(1.95), s * 0.35, 0, 7); x.fill(); }
    const lawn = x.createLinearGradient(0, v(0.95), 0, v(0.55)); lawn.addColorStop(0, '#3a8a3a'); lawn.addColorStop(1, '#2a6a32'); x.fillStyle = lawn; x.fillRect(0, v(0.95), W, v(0.55) - v(0.95));
    x.fillStyle = '#8a8a98'; x.beginPath(); x.moveTo(1180, v(0.95)); x.lineTo(1320, v(0.95)); x.lineTo(1400, v(0.55)); x.lineTo(1120, v(0.55)); x.fill();   // driveway
    x.fillStyle = '#1a1a2a'; rr(x, 1140, v(0.8), 260, 120, 24); x.fill(); x.fillStyle = '#2a3a5a'; rr(x, 1160, v(0.9), 220, 60, 16); x.fill(); x.fillStyle = '#ffe8a0'; x.fillRect(1150, v(0.72), 30, 16); x.fillRect(1360, v(0.72), 30, 16);
    x.fillStyle = '#c8c4bc'; x.fillRect(0, v(0.55), W, v(0.45) - v(0.55)); x.fillStyle = '#3a3a4a'; x.fillRect(0, v(0.45), W, H - v(0.45)); x.fillStyle = '#ffd21a'; for (let i = 0; i < 12; i++) x.fillRect(i * 200, v(0.2), 110, 8);
    x.fillStyle = '#2a2a34'; x.fillRect(860, v(0.75), 10, v(0.5) - v(0.75)); x.fillStyle = '#1e2a5a'; rr(x, 838, v(0.85), 56, 34, [16, 16, 2, 2]); x.fill(); x.fillStyle = '#d82a2a'; x.fillRect(888, v(0.92), 6, 24);   // mailbox
    const lx = 560; x.fillStyle = '#20202e'; x.fillRect(lx - 7, v(2.3), 14, v(0.5) - v(2.3)); x.fillRect(lx - 7, v(2.3), 70, 10); const halo = x.createRadialGradient(lx + 60, v(2.26), 4, lx + 60, v(2.26), 240); halo.addColorStop(0, 'rgba(255,230,170,.95)'); halo.addColorStop(1, 'rgba(255,210,150,0)'); x.fillStyle = halo; x.fillRect(lx - 200, v(2.26) - 240, 520, 600); });
  const gd = plane(7, 4.5, new THREE.MeshBasicMaterial({ map: duskT }), 2.3, 1.3, -4.6, g); gd.userData.noInk = true;
  pointLight(set, '#b090ff', 1.6, 5.0, 2.3, 1.4, -2.4, g, 'fixed');   // dusk light through the window
  cyl(0.014, 0.014, 1.9, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 2.3, 2.42, -2.92, g, 8).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const c = curtain(g, 2.3 + s * 0.82, -2.9, 0, 0.42, 2.3, '#9a2a3a', s + 4); c.geometry.translate(0, -1.15, 0); c.position.y = 2.42; }
  box(0.4, 0.012, 0.12, std('#d8d4cc', { metalness: 0.6, roughness: 0.4 }), 0.6, 0.006, 0.9, g, 0.003);   // floor vent
  // ---- family photos above the sofa (cartoon portraits with pearly faces): beach, graduation, a dog
  const fam = (bg, people, ground = null) => (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); if (ground) { x.fillStyle = ground; x.fillRect(0, H * 0.7, W, H); } x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(W * 0.8, H * 0.2, W * 0.15, 0, 7); x.fill();
    people.forEach(([px, s, coat, hair, cap]) => { const cx = W * px, cy = H * (0.95 - s * 0.35); x.fillStyle = coat; x.beginPath(); x.ellipse(cx, H * 1.02, W * 0.13 * s, H * 0.32 * s, 0, 0, 7); x.fill();
      x.fillStyle = hair; x.beginPath(); x.ellipse(cx, cy - H * 0.04 * s, W * 0.1 * s, H * 0.09 * s, 0, 0, 7); x.fill(); x.fillStyle = '#fbf8f2'; x.beginPath(); x.ellipse(cx, cy, W * 0.095 * s, H * 0.085 * s, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 3; x.stroke();
      if (cap) { x.fillStyle = '#1a1a22'; x.fillRect(cx - W * 0.12 * s, cy - H * 0.13 * s, W * 0.24 * s, H * 0.03 * s); x.fillRect(cx - W * 0.06 * s, cy - H * 0.12 * s, W * 0.12 * s, H * 0.05 * s); x.fillStyle = '#ffc21a'; x.fillRect(cx + W * 0.1 * s, cy - H * 0.11 * s, 3, H * 0.1 * s); }
      x.fillStyle = '#1a1316'; for (const sx of [-1, 1]) { x.beginPath(); x.arc(cx + sx * W * 0.03 * s, cy, 3, 0, 7); x.fill(); } x.beginPath(); x.arc(cx, cy + H * 0.02 * s, W * 0.03 * s, 0.2, Math.PI - 0.2); x.stroke(); }); };
  const frames = [[-0.85, 1.55, 0.5, 0.38, '#c8a050', fam('#5ab8ff', [[0.3, 1, '#9a1e2a', '#6a4426'], [0.55, 1.05, '#2f5a8a', '#2a1a14'], [0.78, 0.7, '#ffd21a', '#c89a5a']], '#f0d8a0')],
    [-0.25, 1.75, 0.36, 0.46, '#1a1a22', fam('#9a1e2a', [[0.5, 1.5, '#1a1a22', '#2a1a14', true]])], [0.3, 1.55, 0.56, 0.4, '#f6f4ee', fam('#7ad86a', [[0.25, 0.9, '#ff8a2a', '#6a4426'], [0.5, 0.7, '#2f5a8a', '#c89a5a'], [0.75, 0.9, '#9a1e2a', '#2a1a14']])],
    [0.95, 1.72, 0.34, 0.34, '#c8a050', (x, W, H) => { x.fillStyle = '#ffc83a'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8803a'; x.beginPath(); x.ellipse(W / 2, H * 0.62, W * 0.26, H * 0.24, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(W / 2, H * 0.38, W * 0.2, H * 0.18, 0, 0, 7); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(W / 2 + s * W * 0.18, H * 0.4, W * 0.07, H * 0.14, s * 0.3, 0, 7); x.fill(); }
      x.fillStyle = '#1a1316'; for (const s of [-1, 1]) { x.beginPath(); x.arc(W / 2 + s * W * 0.07, H * 0.36, 7, 0, 7); x.fill(); } x.beginPath(); x.ellipse(W / 2, H * 0.46, 14, 10, 0, 0, 7); x.fill(); }],
    [0.3, 2.08, 0.42, 0.2, '#1a1a22', (x, W, H) => { x.fillStyle = '#f4ead8'; x.fillRect(0, 0, W, H); x.fillStyle = '#9a1e2a'; x.font = '800 44px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HOME SWEET HOME', W / 2, H / 2); }]];
  for (const [x, y, w, h, fc, d] of frames) poster(g, x, y, -2.985, 0, w, h, d, fc);
  // ---- bookcase (back-left corner, walnut) and an end table with a lamp at the sofa's left arm
  const BK = new THREE.Group(); BK.position.set(-2.55, 0, -2.82); g.add(BK); box(0.8, 1.9, 0.34, unitM, 0, 0.95, 0, BK, 0.012); box(0.74, 1.82, 0.02, std('#3a2416', { roughness: 0.6 }), 0, 0.95, -0.15, BK, 0);
  for (let k = 0; k < 5; k++) { box(0.74, 0.025, 0.3, unitM, 0, 0.06 + k * 0.42, 0.01, BK, 0.004); if (k < 4) books(BK, k % 2 ? -0.12 : 0.1, 0.075 + k * 0.42, 0.03, 0, k % 2 ? 0.45 : 0.5, 70 + k, ['#9a1e2a', '#1e2a5a', '#2f6a4a', '#e8c070', '#f4ece0', '#5a3a2a', '#2f5a8a']); }
  mug(BK, -0.28, 0.075 + 0.42 * 2, 0.03, '#e8c070'); snakePlant(BK, 0.15, 0.03, 0.45, '#f4f2ee', 14).position.y = 1.9;
  { const ph2 = new THREE.Group(); ph2.position.set(0.26, 0.075 + 0.42, 0.03); BK.add(ph2); box(0.16, 0.2, 0.02, std('#c8a050', { metalness: 0.5, roughness: 0.3 }), 0, 0.1, 0, ph2, 0.006); plane(0.12, 0.16, std('#ffffff', { map: canvasTex(120, 160, (x, W, H) => { x.fillStyle = '#5ab8ff'; x.fillRect(0, 0, W, H); x.fillStyle = '#f0d8a0'; x.fillRect(0, H * 0.65, W, H); x.fillStyle = '#fbf8f2'; x.beginPath(); x.arc(60, 70, 24, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#2f5a8a'; x.fillRect(36, 96, 48, 64); }), roughness: 0.5 }), 0, 0.1, 0.012, ph2); }
  const ET = new THREE.Group(); ET.position.set(-1.92, 0, -2.45); g.add(ET); box(0.5, 0.04, 0.5, walnut, 0, 0.58, 0, ET, 0.01); box(0.46, 0.03, 0.46, unitM, 0, 0.2, 0, ET, 0.006); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 0.58, 0.04, legM, sx * 0.21, 0.29, sz * 0.21, ET, 0.006);
  cyl(0.08, 0.1, 0.28, std('#2f5a8a', { roughness: 0.3 }), 0, 0.74, 0, ET, 20); cyl(0.008, 0.008, 0.12, std('#c8a050', { metalness: 0.7 }), 0, 0.92, 0, ET, 8);
  const tls = new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffd890', emissiveIntensity: 1.0, roughness: 0.8, side: THREE.DoubleSide }); tls.userData.glowK = 1.0; GLOWS.push(tls);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.22, 28, 1, true), tls), 0, 1.02, 0, ET).castShadow = false; pointLight(set, '#ffc880', 2.2, 4.0, 0, 1.0, 0.25, ET, 'lamp');
  books(ET, 0, 0.215, 0, 0.3, 0.3, 80);
  // ---- ceiling fan with a light kit over the coffee table
  const FN = new THREE.Group(); FN.position.set(0, Ht, -0.9); g.add(FN); const fanM = std('#f4f2ee', { roughness: 0.4 }), bladeM = texM(K.planks(THREE, { base: '#7a4a2a', n: 2, seed: 60, nails: false, butt: false }), { roughness: 0.4 });
  cyl(0.07, 0.07, 0.03, fanM, 0, -0.015, 0, FN, 16); cyl(0.012, 0.012, 0.18, fanM, 0, -0.11, 0, FN, 8); cyl(0.12, 0.1, 0.1, fanM, 0, -0.24, 0, FN, 22);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; const b = box(0.55, 0.012, 0.13, bladeM, Math.cos(a) * 0.38, -0.24, Math.sin(a) * 0.38, FN, 0.01); b.rotation.y = -a; }
  noInk(sph(0.08, glowMat('#fff2d8', 1.4), 0, -0.31, 0, FN, 16, 10)).scale.y = 0.6;
  pointLight(set, '#fff0d8', 1.6, 4.5, 0, 1.9, -0.9, g, 'lamp');
  // ---- right wall: a wall clock and a framed lighthouse painting; kitchen doorway with casing
  const CK = new THREE.Group(); CK.position.set(2.985, 1.95, -1.25); CK.rotation.y = -Math.PI / 2; g.add(CK); cyl(0.2, 0.2, 0.04, std('#5a3420', { roughness: 0.4 }), 0, 0, 0, CK, 32).rotation.x = Math.PI / 2;
  plane(0.34, 0.34, std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#fffdf6'; x.beginPath(); x.arc(W / 2, H / 2, W / 2, 0, 7); x.fill(); x.fillStyle = '#1a1a22'; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.fillText(String(i), W / 2 + Math.cos(a) * 100, H / 2 + Math.sin(a) * 100); }
    x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#1a1a22'; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 50, H / 2 + 20); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 40, H / 2 - 75); x.stroke(); }), transparent: true, roughness: 0.4 }), 0, 0, 0.022, CK).userData.noInk = true;
  poster(g, 2.985, 1.45, -2.25, -Math.PI / 2, 0.6, 0.8, (x, W, H) => { const sk = x.createLinearGradient(0, 0, 0, H * 0.6); sk.addColorStop(0, '#3a5ab8'); sk.addColorStop(1, '#ffb07a'); x.fillStyle = sk; x.fillRect(0, 0, W, H);
    x.fillStyle = '#2a4a8a'; x.fillRect(0, H * 0.62, W, H); x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 8; i++) x.fillRect(40 + i * 50, H * 0.66 + (i % 3) * 30, 60, 5);
    x.fillStyle = '#5a4a3a'; x.beginPath(); x.moveTo(W * 0.4, H * 0.64); x.lineTo(W, H * 0.5); x.lineTo(W, H * 0.68); x.fill();
    x.fillStyle = '#f4f2ee'; x.beginPath(); x.moveTo(W * 0.66, H * 0.56); x.lineTo(W * 0.7, H * 0.22); x.lineTo(W * 0.78, H * 0.22); x.lineTo(W * 0.82, H * 0.56); x.fill(); x.fillStyle = '#c8243a'; for (const yy of [0.3, 0.42]) x.fillRect(W * 0.68, H * yy, W * 0.12, H * 0.05);
    x.fillStyle = '#ffe48a'; x.fillRect(W * 0.7, H * 0.16, W * 0.08, H * 0.06); x.fillStyle = '#1a1a22'; x.beginPath(); x.moveTo(W * 0.68, H * 0.16); x.lineTo(W * 0.74, H * 0.11); x.lineTo(W * 0.8, H * 0.16); x.fill();
    x.fillStyle = 'rgba(255,240,180,.35)'; x.beginPath(); x.moveTo(W * 0.74, H * 0.19); x.lineTo(0, H * 0.08); x.lineTo(0, H * 0.28); x.fill(); }, '#c8a050');
  for (const z of [0.16, 1.24]) box(0.03, 2.1, 0.08, white, 2.985, 1.05, z, g, 0.008); box(0.03, 0.08, 1.16, white, 2.985, 2.09, 0.7, g, 0.008);
  // kitchen glimpse beyond the doorway (x 3.2..5.2, z -0.8..2.2): white shaker cabinets, dark counters, steel fridge
  const KT = new THREE.Group(); g.add(KT);
  tbox(2.0, 0.2, 3.0, T.kfloor, 0.6, 4.2, -0.1, 0.7, KT, { roughness: 0.4 }); tbox(0.2, 2.8, 3.0, T.kwall, 2, 5.3, 1.3, 0.7, KT); tbox(2.0, 2.8, 0.2, T.kwall, 2, 4.2, 1.3, -0.9, KT); tbox(2.0, 2.8, 0.2, T.kwall, 2, 4.2, 1.3, 2.3, KT); tbox(2.0, 0.2, 3.0, T.ceil, 2, 4.2, 2.7, 0.7, KT);
  const unitK = std('#f6f4ee', { roughness: 0.4 }), worktop = std('#2e2e36', { roughness: 0.2, metalness: 0.2 });
  box(0.6, 0.86, 2.6, unitK, 4.9, 0.43, 0.7, KT, 0.01); for (let i = 0; i < 4; i++) { box(0.012, 0.7, 0.6, std('#ecebe4', { roughness: 0.4 }), 4.595, 0.45, -0.25 + i * 0.64, KT, 0.006); box(0.016, 0.56, 0.46, std('#f8f6f2', { roughness: 0.4 }), 4.588, 0.45, -0.25 + i * 0.64, KT, 0.006); box(0.02, 0.02, 0.14, std('#2a2a30', { metalness: 0.7, roughness: 0.3 }), 4.575, 0.72, -0.25 + i * 0.64, KT, 0.006); }
  box(0.64, 0.04, 2.64, worktop, 4.88, 0.88, 0.7, KT, 0.008); tbox(0.02, 0.55, 2.6, T.ktile, 0.6, 5.19, 1.18, 0.7, KT, { roughness: 0.25 });
  box(0.35, 0.7, 2.6, unitK, 5.02, 1.85, 0.7, KT, 0.01); for (let i = 0; i < 4; i++) box(0.012, 0.62, 0.6, std('#ecebe4'), 4.84, 1.85, -0.25 + i * 0.64, KT, 0.006);
  const kettle = new THREE.Group(); kettle.position.set(4.8, 0.9, 0.3); KT.add(kettle); cyl(0.09, 0.08, 0.26, std('#c8ccd4', { roughness: 0.25, metalness: 0.7 }), 0, 0.13, 0, kettle, 18); box(0.06, 0.03, 0.06, std('#1a1a22'), -0.1, 0.1, 0, kettle, 0.01);   // coffee maker
  box(0.18, 0.16, 0.26, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 4.85, 0.98, 1.0, KT, 0.03); snakePlant(KT, 4.85, 1.5, 0.4, '#e8c070', 15).position.y = 0.9;
  box(0.7, 1.85, 0.66, std('#c8ccd4', { metalness: 0.55, roughness: 0.3 }), 4.9, 0.925, 2.1 - 0.35, KT, 0.03); box(0.02, 0.5, 0.03, std('#e8ecf0', { metalness: 0.8 }), 4.53, 1.2, 1.5, KT, 0.006); box(0.02, 0.5, 0.03, std('#e8ecf0', { metalness: 0.8 }), 4.53, 1.2, 1.62, KT, 0.006);
  for (const [c, y] of [['#9a1e2a', 1.5], ['#e8c070', 1.35], ['#2f5a8a', 1.62]]) box(0.01, 0.07, 0.07, std(c), 4.555, y, 1.95 + (y - 1.5), KT, 0.003);   // fridge magnets
  pointLight(set, '#fff0d8', 2.4, 5, 4.2, 2.3, 0.7, KT, 'lamp');
  // ---- general lighting: warm evening fill from the open front, cool bounce
  pointLight(set, '#ffe8cc', 2.0, 7.0, 0, 1.6, 1.6, g, 'fixed');
  pointLight(set, '#ffd8b0', 1.2, 4, -2.0, 1.8, 0.8, g, 'fixed');
  pointLight(set, '#ffd8b0', 1.4, 4, 1.6, 1.8, -0.8, g, 'fixed');   // on the sofa return
  ink(g, 0.009);
  U.anchors = { seats: U.seats, coffeeTableTop: [0, 0.42, -0.9], tvScreen: [-2.92, 1.35, -0.3], tablet: [-0.08, 0.448, -0.74], window: [2.3, 1.52, -3.0], kitchenDoor: [3.0, 0, 0.7], playMat: [1.45, 0.016, 0.4],
    sofaSeats: SOFA_SEATS, cornerSeat: [1.92, 0.45, -1.85, 0], armchair: [-1.48, 0.45, 1.17, -2.42], router: [-2.72, 0.1, -0.3], cableBox: [-2.73, 0.32, -0.3], tvStand: [-1.7, 0, -0.3, Math.PI / 2], tvGlow: [-2.4, 1.35, -0.3] };
  U.cams = {
    wide: { p: [2.5, 1.9, 1.9], l: [-1.6, 0.9, -0.95], fov: 64 },
    tv: { p: [0.3, 1.35, -0.3], l: [-2.92, 1.35, -0.3], fov: 40 },
    tvRoom: { p: [2.9, 2.05, -0.75], l: [-2.6, 0.95, -0.4], fov: 50 },
    sofa: { p: [-1.45, 1.2, -0.75], l: [1.72, 1.0, -0.75], fov: 48 },
    window: { p: [1.95, 1.6, -0.3], l: [2.3, 1.45, -3.1], fov: 48 },
  };
  return g; }
