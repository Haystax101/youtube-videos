// Sets for dark story 009 "VTech" (007 courthouse family, sticky look): the hacker's bedroom at night (home set, hero
// monitor with a live CanvasTexture) and a British family living room by day (TV with a live CanvasTexture, kids' tablets).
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
const CODE = [
  [['import ', '#ff79c6'], ['requests', '#e6e9f5'], [', ', '#e6e9f5'], ['json', '#e6e9f5']],
  [['from ', '#ff79c6'], ['urllib.parse ', '#e6e9f5'], ['import ', '#ff79c6'], ['quote', '#e6e9f5']],
  [],
  [['# poke the login form and see what comes back', '#6b7aa8']],
  [['def ', '#ff79c6'], ['probe', '#50e3ff'], ['(url, field):', '#e6e9f5']],
  [['    payload ', '#e6e9f5'], ['= ', '#ff79c6'], ['"\' OR 1=1 --"', '#a6f26a']],
  [['    r ', '#e6e9f5'], ['= ', '#ff79c6'], ['requests', '#e6e9f5'], ['.post', '#50e3ff'], ['(url, data={field: payload})', '#e6e9f5']],
  [['    if ', '#ff79c6'], ['r.status_code ', '#e6e9f5'], ['== ', '#ff79c6'], ['200', '#ffb86c'], [':', '#e6e9f5']],
  [['        return ', '#ff79c6'], ['r.text', '#e6e9f5'], ['[:', '#e6e9f5'], ['400', '#ffb86c'], [']', '#e6e9f5']],
  [['    return ', '#ff79c6'], ['None', '#ffb86c']],
  [],
  [['for ', '#ff79c6'], ['page ', '#e6e9f5'], ['in ', '#ff79c6'], ['targets', '#e6e9f5'], [':', '#e6e9f5']],
  [['    out ', '#e6e9f5'], ['= ', '#ff79c6'], ['probe', '#50e3ff'], ['(page, ', '#e6e9f5'], ['"user"', '#a6f26a'], [')', '#e6e9f5']],
  [['    print', '#50e3ff'], ['(page, ', '#e6e9f5'], ['len', '#50e3ff'], ['(out ', '#e6e9f5'], ['or ', '#ff79c6'], ['""', '#a6f26a'], ['))', '#e6e9f5']],
];
export function drawCode(x, W, H) {   // default hero-monitor frame: a dark desktop with a code editor and a terminal
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1b1446'); g.addColorStop(1, '#0a2a4a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#0c0e18'; x.fillRect(0, 0, W, 40); x.fillStyle = '#e6e9f5'; x.font = '700 22px Poppins'; x.textBaseline = 'middle'; x.fillText('probe.py  -  editor', 22, 21); x.textAlign = 'right'; x.fillText('23:47', W - 22, 21); x.textAlign = 'left';
  // editor window
  const ex = 26, ey = 62, ew = 820, eh = 500; x.fillStyle = 'rgba(0,0,0,.4)'; rr(x, ex + 8, ey + 10, ew, eh, 14); x.fill(); x.fillStyle = '#141826'; rr(x, ex, ey, ew, eh, 14); x.fill();
  x.fillStyle = '#20263a'; rr(x, ex, ey, ew, 44, [14, 14, 0, 0]); x.fill(); for (const [i, c] of [['#ff5f56', 0], ['#ffbd2e', 1], ['#27c93f', 2]].map(a => [a[1], a[0]])) { x.fillStyle = c; x.beginPath(); x.arc(ex + 24 + i * 26, ey + 22, 8, 0, 7); x.fill(); }
  x.fillStyle = '#141826'; rr(x, ex + 110, ey + 6, 170, 38, [8, 8, 0, 0]); x.fill(); x.fillStyle = '#e6e9f5'; x.font = '700 20px Poppins'; x.fillText('probe.py', ex + 132, ey + 26);
  x.font = 'bold 23px "DejaVu Sans Mono", monospace'; CODE.forEach((ln, i) => { const y = ey + 76 + i * 30; x.fillStyle = '#4a5478'; x.textAlign = 'right'; x.fillText(String(i + 1), ex + 52, y); x.textAlign = 'left'; let cx = ex + 72; for (const [t, c] of ln) { x.fillStyle = c; x.fillText(t, cx, y); cx += x.measureText(t).width; } });
  x.fillStyle = '#ffd23a'; x.fillRect(ex + 72, ey + 76 + 13 * 30 + 16, 13, 4);
  // terminal
  const tx = 870, ty = 62, tw = 384, th = 640; x.fillStyle = 'rgba(0,0,0,.4)'; rr(x, tx + 8, ty + 10, tw, th, 14); x.fill(); x.fillStyle = '#05080c'; rr(x, tx, ty, tw, th, 14); x.fill();
  x.fillStyle = '#1a2a22'; rr(x, tx, ty, tw, 40, [14, 14, 0, 0]); x.fill(); x.fillStyle = '#7dffa0'; x.font = '700 20px Poppins'; x.fillText('terminal', tx + 18, ty + 21);
  x.font = 'bold 21px "DejaVu Sans Mono", monospace'; const T = ['$ python3 probe.py', 'login   200', 'search  200', 'signup  200', 'profile 500  !!', '', '$ _'];
  T.forEach((t, i) => { x.fillStyle = t.includes('!!') ? '#ff5a6a' : '#7dffa0'; x.fillText(t, tx + 18, ty + 76 + i * 34); });
  // a little stats strip and a dock
  const sy = 584; x.fillStyle = '#141826'; rr(x, ex, sy, ew, 118, 14); x.fill(); x.fillStyle = '#9aa6d0'; x.font = '700 19px Poppins'; x.fillText('NETWORK', ex + 20, sy + 26);
  x.strokeStyle = '#50e3ff'; x.lineWidth = 4; x.beginPath(); const r = rng(5); for (let i = 0; i <= 40; i++) { const px = ex + 20 + i * 19.5, py = sy + 96 - (Math.sin(i * 0.5) * 0.4 + 0.5 + r() * 0.3) * 50; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  x.fillStyle = 'rgba(12,14,24,.85)'; rr(x, W / 2 - 200, H - 26, 400, 26, [12, 12, 0, 0]); x.fill(); ['#ff5a6a', '#ffd23a', '#7dffa0', '#50e3ff', '#b46cff'].forEach((c, i) => { x.fillStyle = c; rr(x, W / 2 - 140 + i * 60, H - 21, 40, 18, 5); x.fill(); });
}
export function drawSide(x, W, H) {   // default second monitor: a chat window and a CPU graph
  x.fillStyle = '#10142a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1e2448'; x.fillRect(0, 0, W, 34); x.fillStyle = '#e6e9f5'; x.font = '700 18px Poppins'; x.textBaseline = 'middle'; x.fillText('#general', 14, 18);
  const msgs = [['nyx', '#ff79c6', 'anyone up?'], ['b0rk', '#7dffa0', 'always lol'], ['nyx', '#ff79c6', 'new game drops fri'], ['zed', '#ffd23a', 'tutorial on sql?'], ['b0rk', '#7dffa0', 'google it m8']];
  msgs.forEach(([n, c, t], i) => { const y = 62 + i * 40; x.fillStyle = c; x.beginPath(); x.arc(26, y, 13, 0, 7); x.fill(); x.font = '700 17px Poppins'; x.fillText(n, 48, y - 8); x.fillStyle = '#d0d6f0'; x.font = '600 17px Poppins'; x.fillText(t, 48, y + 11); });
  x.fillStyle = '#181e3a'; rr(x, 14, 270, W - 28, 116, 10); x.fill(); x.fillStyle = '#9aa6d0'; x.font = '700 15px Poppins'; x.fillText('CPU', 26, 288);
  const r = rng(3); for (let i = 0; i < 30; i++) { const hh = 16 + r() * 70; x.fillStyle = i > 24 ? '#ff79c6' : '#50e3ff'; x.fillRect(26 + i * 19.5, 378 - hh, 13, hh); }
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
// SET 1: THE HACKER'S BEDROOM (night). Room x -2.5..2.5, z -2.5..+2 (open towards +z), ceiling 2.6.
// ===================================================================================================================
export function buildRoom(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData, Ht = 2.6;
  const T = { carpet: carpetTex({ base: '#8a7c8a', seed: 11 }), back: plasterTex({ base: '#2a8aa8', seed: 12 }), side: plasterTex({ base: '#6a50b8', seed: 13 }), ceil: plasterTex({ base: '#8a7cb8', seed: 14 }),
    hall: plasterTex({ base: '#f0dcb0', seed: 15 }), oak: K.planks(THREE, { base: '#b07a48', n: 6, seed: 16, nails: false, butt: false }) };
  // shell
  tbox(5.4, 0.2, 7.6, T.carpet, 1.4, 0, -0.1, 1.2, g, { roughness: 0.98 });
  tbox(5.4, 2.8, 0.2, T.back, 2, 0, 1.3, -2.6, g);
  tbox(0.2, 2.8, 4.6, T.side, 2, -2.6, 1.3, -0.3, g);
  for (const [z0, z1, y0, y1] of [[-2.6, -1.15, -0.1, 2.7], [-1.15, -0.05, -0.1, 0.9], [-1.15, -0.05, 2.0, 2.7], [-0.05, 0.77, -0.1, 2.7], [0.77, 1.63, 2.05, 2.7], [1.63, 2.0, -0.1, 2.7]])
    tbox(0.2, y1 - y0, z1 - z0, T.side, 2, 2.6, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(5.4, 0.2, 4.6, T.ceil, 2, 0, Ht + 0.1, -0.3, g, { roughness: 1 });
  g.children.forEach(m => (m.userData.noInk = true));   // no ink seams between wall pieces
  // skirting boards and a coving line
  const white = std('#f4f2ee', { roughness: 0.45 }); box(5.0, 0.1, 0.02, white, 0, 0.05, -2.49, g, 0.005); box(0.02, 0.1, 4.5, white, -2.49, 0.05, -0.25, g, 0.005);
  for (const [z0, z1] of [[-2.5, -1.15], [-1.15, -0.05], [-0.05, 0.77], [1.63, 2.0]]) box(0.02, 0.1, z1 - z0, white, 2.49, 0.05, (z0 + z1) / 2, g, 0.005);
  // LED strips: purple round the ceiling, cyan along the desk
  const purple = glowMat('#c04cff', 2.2), cyan = glowMat('#22e8ff', 2.4), magenta = glowMat('#ff3ac8', 2.2);
  box(4.96, 0.025, 0.025, purple, 0, Ht - 0.05, -2.47, g, 0).castShadow = false; box(0.025, 0.025, 4.45, purple, -2.47, Ht - 0.05, -0.27, g, 0).castShadow = false; box(0.025, 0.025, 4.45, purple, 2.47, Ht - 0.05, -0.27, g, 0).castShadow = false;
  // ceiling light fitting (flush dome, soft glow)
  cyl(0.24, 0.24, 0.03, white, 0, Ht - 0.015, -0.3, g, 28); const dome = sph(0.2, glowMat('#fff2e0', 0.25), 0, Ht - 0.03, -0.3, g, 24, 10); dome.scale.y = 0.3; dome.castShadow = false;

  // ---- desk (front edge z = -1.5, top 0.76, x -0.85..0.85)
  const blk = std('#1c1d26', { roughness: 0.45 }), metal = std('#2a2c36', { metalness: 0.6, roughness: 0.35 });
  const deskTop = box(1.7, 0.04, 0.75, std('#26283a', { roughness: 0.35 }), 0, 0.74, -1.875, g, 0.012);
  box(1.7, 0.012, 0.012, cyan, 0, 0.716, -1.5, g, 0).castShadow = false;
  for (const s of [-1, 1]) { box(0.06, 0.72, 0.06, metal, s * 0.78, 0.36, -1.62, g, 0.01); box(0.06, 0.72, 0.06, metal, s * 0.78, 0.36, -2.15, g, 0.01); box(0.06, 0.04, 0.68, metal, s * 0.78, 0.68, -1.875, g, 0.01); box(0.07, 0.03, 0.7, metal, s * 0.78, 0.015, -1.875, g, 0.01); }
  box(1.5, 0.12, 0.03, metal, 0, 0.6, -2.2, g, 0.01);
  // desk mat with a neon edge
  const matT = canvasTex(1024, 410, (x, W, H) => { x.fillStyle = '#141422'; x.fillRect(0, 0, W, H); const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(180,70,255,.35)'); gr.addColorStop(1, 'rgba(30,220,255,.35)'); x.fillStyle = gr;
    x.beginPath(); x.moveTo(W * 0.55, H); x.lineTo(W, H * 0.1); x.lineTo(W, H); x.fill(); x.strokeStyle = '#22e8ff'; x.lineWidth = 8; x.strokeRect(6, 6, W - 12, H - 12); x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '800 44px Poppins'; x.fillText('GG', W - 120, H - 40); });
  plane(1.2, 0.48, std('#ffffff', { map: matT, roughness: 0.8 }), 0.05, 0.763, -1.71, g).rotation.x = -Math.PI / 2;
  // keyboard (RGB under-glow) and mouse
  const KB = new THREE.Group(); KB.position.set(0, 0.765, -1.68); g.add(KB); U.keyboard = KB;
  box(0.46, 0.028, 0.15, std('#18181f', { roughness: 0.4 }), 0, 0.014, 0, KB, 0.008);
  const rgbT = canvasTex(512, 64, (x, W, H) => { const gr = x.createLinearGradient(0, 0, W, 0); ['#ff3a3a', '#ffb02a', '#f2ff3a', '#3aff7a', '#22e8ff', '#3a6aff', '#c04cff', '#ff3ac8'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); x.fillStyle = gr; x.fillRect(0, 0, W, H); });
  const rgbM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: rgbT, emissive: '#ffffff', emissiveMap: rgbT, emissiveIntensity: 1.6 }); rgbM.userData.glowK = 1.6; GLOWS.push(rgbM);
  noInk(add(new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.13), rgbM), 0, 0.029, 0, KB)).rotation.x = -Math.PI / 2;
  const keyG = new RoundedBoxGeometry(0.022, 0.016, 0.022, 2, 0.004), keyM = std('#2a2a36', { roughness: 0.4 }); const KI = new THREE.InstancedMesh(keyG, keyM, 16 * 5 + 1); let ki = 0; const dm = new THREE.Object3D();
  for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) { dm.position.set(-0.2 + i * 0.0267, 0.038, -0.052 + j * 0.026); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); }
  dm.position.set(0, 0.038, 0.078); dm.scale.set(6, 1, 1); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); KI.castShadow = true; KI.userData.noInk = true; KB.add(KI);
  const MS = new THREE.Group(); MS.position.set(0.34, 0.765, -1.66); g.add(MS); const mb = sph(0.034, std('#18181f', { roughness: 0.35 }), 0, 0.012, 0, MS, 20, 12); mb.scale.set(0.9, 0.55, 1.5);
  noInk(box(0.006, 0.004, 0.03, magenta, 0, 0.032, -0.02, MS, 0)); U.mouse = MS;
  // HERO MONITOR: screen centre (0, 1.13, -2.02), 0.66 x 0.38, facing +z
  const MON = new THREE.Group(); g.add(MON);
  box(0.7, 0.42, 0.03, blk, 0, 1.13, -2.04, MON, 0.012); box(0.5, 0.3, 0.06, blk, 0, 1.13, -2.08, MON, 0.03);
  box(0.06, 0.26, 0.04, metal, 0, 0.9, -2.13, MON, 0.01); box(0.3, 0.014, 0.2, metal, 0, 0.767, -2.08, MON, 0.006);
  box(0.66, 0.012, 0.012, cyan, 0, 1.13, -2.115, MON, 0).castShadow = false;   // bias light behind
  const scr = liveScreen(0.66, 0.38, 1280, 736, drawCode); scr.mesh.position.set(0, 1.13, -2.02); MON.add(scr.mesh); U.screen = scr;
  // webcam on top + sticky notes on the bezel
  box(0.09, 0.03, 0.03, blk, 0, 1.36, -2.035, MON, 0.01); noInk(cyl(0.008, 0.008, 0.005, std('#3a5aff', { metalness: 0.8, roughness: 0.1 }), 0, 1.36, -2.019, MON, 12)).rotation.x = Math.PI / 2;
  const note = (txt, col, x, y, rz) => { const m = plane(0.075, 0.075, std('#ffffff', { map: canvasTex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, W, 18); c.fillStyle = '#1a1a3a'; c.font = '700 26px Poppins'; c.textAlign = 'center'; txt.split('|').forEach((t, i) => c.fillText(t, W / 2, 56 + i * 30)); }), roughness: 0.8 }), x, y, -2.017, MON); m.rotation.z = rz; return m; };
  note('TODO|sleep', '#ffe14a', -0.36, 1.31, 0.12); note('port|443?', '#ff8ac8', 0.37, 1.29, -0.1); note('mum|7pm', '#7dffa0', 0.375, 0.98, 0.08);
  // SECOND MONITOR (left, angled towards the chair)
  const M2 = new THREE.Group(); M2.position.set(-0.68, 0.76, -1.98); M2.rotation.y = 0.5; g.add(M2);
  box(0.51, 0.33, 0.028, blk, 0, 0.3, -0.016, M2, 0.01); box(0.36, 0.22, 0.05, blk, 0, 0.3, -0.05, M2, 0.025); box(0.05, 0.2, 0.035, metal, 0, 0.1, -0.08, M2, 0.01); box(0.22, 0.012, 0.16, metal, 0, 0.006, -0.06, M2, 0.005);
  const scr2 = liveScreen(0.48, 0.3, 640, 400, drawSide); scr2.mesh.position.set(0, 0.3, 0.0); M2.add(scr2.mesh); U.screen2 = scr2;
  // PC TOWER on the desk (right): RGB fans through the glass front
  const PC = new THREE.Group(); PC.position.set(0.67, 0.76, -1.98); g.add(PC);
  box(0.22, 0.47, 0.44, std('#14141c', { roughness: 0.35, metalness: 0.3 }), 0, 0.235, 0, PC, 0.012);
  const glass = new THREE.MeshStandardMaterial({ color: '#1a1030', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.45 }); add(new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.42), glass), -0.111, 0.235, 0, PC).rotation.y = -Math.PI / 2;
  for (let k = 0; k < 3; k++) { const fy = 0.1 + k * 0.135; const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 8, 28), k === 1 ? cyan : magenta), 0, fy, 0.222, PC); ring.castShadow = false; ring.userData.noInk = true;
    cyl(0.018, 0.018, 0.01, std('#2a2a34'), 0, fy, 0.222, PC, 12).rotation.x = Math.PI / 2; for (let b = 0; b < 5; b++) { const bl = box(0.04, 0.012, 0.004, std('#30303c', { roughness: 0.5 }), Math.cos(b * 1.26) * 0.03, fy + Math.sin(b * 1.26) * 0.03, 0.22, PC, 0); bl.rotation.z = b * 1.26 + 0.5; } }
  const gpu = box(0.012, 0.04, 0.3, magenta, -0.09, 0.2, 0.0, PC, 0); gpu.castShadow = false; box(0.01, 0.3, 0.012, cyan, -0.095, 0.25, 0.18, PC, 0).castShadow = false;
  box(0.02, 0.012, 0.02, cyan, 0.06, 0.455, 0.2, PC, 0).castShadow = false;
  // headphones on a stand (between monitor and tower)
  const HP = new THREE.Group(); HP.position.set(0.45, 0.76, -2.16); g.add(HP); box(0.08, 0.01, 0.08, metal, 0, 0.005, 0, HP, 0.004); cyl(0.008, 0.008, 0.3, metal, 0, 0.15, 0, HP, 8);
  const band = add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 8, 24, Math.PI), std('#e8304a', { roughness: 0.4 })), 0, 0.24, 0, HP); band.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) { const cup = cyl(0.04, 0.04, 0.035, std('#18181f', { roughness: 0.4 }), 0, 0.2, s * 0.08, HP, 20); cup.rotation.x = Math.PI / 2; noInk(cyl(0.03, 0.03, 0.037, cyan, 0, 0.2, s * 0.08, HP, 20)).rotation.x = Math.PI / 2; }
  // desk lamp (warm, front left), cans, a notebook
  const LP = new THREE.Group(); LP.position.set(-0.84, 0.76, -2.15); LP.rotation.y = -0.5; LP.scale.setScalar(1.3); g.add(LP); const lampM = std('#ffb21a', { roughness: 0.35, metalness: 0.2 });
  cyl(0.07, 0.08, 0.025, lampM, 0, 0.012, 0, LP, 20); const la = cyl(0.01, 0.01, 0.4, metal, 0.04, 0.2, -0.04, LP, 8); la.rotation.set(0.25, 0, -0.2); const lb = cyl(0.01, 0.01, 0.34, metal, 0.14, 0.42, -0.02, LP, 8); lb.rotation.set(-0.5, 0, -1.1);
  sph(0.018, metal, 0.08, 0.39, -0.09, LP, 10, 8); const shadeG = new THREE.Group(); shadeG.position.set(0.27, 0.46, 0.04); shadeG.rotation.z = -0.6; LP.add(shadeG);
  cyl(0.035, 0.08, 0.11, lampM, 0, 0, 0, shadeG, 22); noInk(cyl(0.07, 0.07, 0.004, glowMat('#fff3c8', 3), 0, -0.056, 0, shadeG, 22)).castShadow = false;
  pointLight(set, '#ffc070', 2.4, 3.2, 0.3, 0.38, 0.06, LP, 'lamp');
  can(g, -0.42, 0.76, -1.62, '#3aff6a', 'ZAP'); can(g, 0.56, 0.76, -1.62, '#ff3ac8', 'ZAP', 0.8); can(g, 0.64, 0.76, -1.58, '#22e8ff', 'ZAP', 2.1);
  const nb = box(0.17, 0.014, 0.23, std('#2a6ad8', { roughness: 0.6 }), -0.4, 0.767, -1.83, g, 0.004); nb.rotation.y = 0.3;
  // ---- gaming chair at (0, -0.95), sitter faces -z (backrest towards +z)
  const CH = new THREE.Group(); CH.position.set(0, 0, -0.95); g.add(CH); U.chair = CH; const chB = std('#1c1c24', { roughness: 0.5 }), chR = std('#ff2a4a', { roughness: 0.45 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = box(0.32, 0.03, 0.05, metal, Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15, CH, 0.01); leg.rotation.y = a + Math.PI / 2; const w = sph(0.03, chB, Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3, CH, 10, 8); }
  cyl(0.028, 0.035, 0.32, metal, 0, 0.24, 0, CH, 10); box(0.54, 0.1, 0.52, chB, 0, 0.45, 0, CH, 0.04); box(0.32, 0.03, 0.48, chR, 0, 0.505, 0, CH, 0.012);
  const BK = new THREE.Group(); BK.position.set(0, 0.48, 0.25); BK.rotation.x = 0.12; CH.add(BK);
  box(0.54, 0.86, 0.1, chB, 0, 0.45, 0, BK, 0.05); box(0.2, 0.74, 0.02, chR, 0, 0.44, -0.05, BK, 0.008); for (const s of [-1, 1]) box(0.08, 0.6, 0.12, chR, s * 0.25, 0.4, -0.02, BK, 0.035);
  box(0.26, 0.12, 0.08, chR, 0, 0.78, -0.08, BK, 0.04); box(0.3, 0.12, 0.07, std('#f4f2ee', { roughness: 0.5 }), 0, 0.22, -0.08, BK, 0.04);
  for (const s of [-1, 1]) { box(0.04, 0.2, 0.04, metal, s * 0.28, 0.58, 0.02, CH, 0.01); box(0.07, 0.03, 0.26, chB, s * 0.28, 0.69, 0.0, CH, 0.012); }
  // ---- rug under the chair
  const rugT = rugTex((x, W, H, r) => { x.fillStyle = '#7a3ad8'; x.fillRect(0, 0, W, H); x.lineWidth = 18; for (let i = -6; i < 14; i++) { x.strokeStyle = i % 3 === 0 ? '#22d8e8' : i % 3 === 1 ? '#ff5ab8' : '#5a2ab0'; x.beginPath(); x.moveTo(i * 90, 0); x.lineTo(i * 90 + 400, H); x.stroke(); }
    x.strokeStyle = '#f4f0ff'; x.lineWidth = 28; x.strokeRect(50, 50, W - 100, H - 100); }, 21);
  box(1.9, 0.014, 1.5, texM(rugT, { roughness: 0.95 }), 0.05, 0.007, -0.55, g, 0.006);
  // ---- bed along the left wall (x -2.48..-1.5, z -1.0..1.0), head at the back
  const BD = new THREE.Group(); BD.position.set(-1.99, 0, 0.0); g.add(BD); const frameM = texM(T.oak, { roughness: 0.55 });
  box(0.98, 0.26, 2.02, frameM, 0, 0.2, 0, BD, 0.02); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, 0.1, 0.06, frameM, sx * 0.45, 0.05, sz * 0.97, BD, 0.01);
  box(1.0, 0.9, 0.06, frameM, 0, 0.45, -1.02, BD, 0.02); box(1.0, 0.07, 0.08, std('#8a5a32', { roughness: 0.5 }), 0, 0.92, -1.02, BD, 0.02);
  box(0.92, 0.18, 1.94, std('#f2f0f8', { roughness: 0.8 }), 0, 0.42, 0.0, BD, 0.05);
  const duvT = canvasTex(512, 1024, (x, W, H) => { x.fillStyle = '#1e2a7a'; x.fillRect(0, 0, W, H); const r = rng(31); for (let i = 0; i < 60; i++) { x.fillStyle = ['#ff8a2a', '#22d8e8', '#ffe14a', '#ff5ab8'][i % 4]; const px = r() * W, py = r() * H, s = 14 + r() * 22; x.save(); x.translate(px, py); x.rotate(r() * 7); x.beginPath(); x.moveTo(0, -s); x.lineTo(s * 0.9, s * 0.6); x.lineTo(-s * 0.9, s * 0.6); x.fill(); x.restore(); }
    x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, W, 90); x.fillStyle = '#ff8a2a'; x.fillRect(0, 84, W, 14); });
  const duv = box(0.98, 0.12, 1.55, std('#ffffff', { map: duvT, roughness: 0.85 }), 0.0, 0.55, 0.22, BD, 0.06); duv.rotation.z = 0.02;
  box(0.6, 0.12, 0.34, std('#f6f4fa', { roughness: 0.8 }), 0, 0.57, -0.76, BD, 0.06); box(0.5, 0.1, 0.3, std('#22d8e8', { roughness: 0.8 }), 0.05, 0.64, -0.7, BD, 0.05).rotation.y = 0.2;
  cloth(BD, HOODIE, '#3a3a48', 0.1, 0.45, 0.6, 3, 0.62);   // hoodie thrown on the bed
  const PAD = new THREE.Group(); PAD.position.set(-0.15, 0.63, 0.95); PAD.rotation.y = 0.5; BD.add(PAD); const padM = std('#f4f2f8', { roughness: 0.35 });
  box(0.14, 0.03, 0.07, padM, 0, 0.015, 0, PAD, 0.015); for (const s of [-1, 1]) { const grip = sph(0.035, padM, s * 0.06, 0.015, 0.03, PAD, 12, 8); grip.scale.set(1, 0.6, 1.3); } for (const [c, dx, dz] of [['#ff3a3a', 0.04, -0.01], ['#3aff6a', 0.05, 0.005], ['#3a6aff', 0.03, 0.005]]) sph(0.007, std(c), dx, 0.033, dz, PAD, 8, 6); sph(0.012, std('#1a1a22'), -0.035, 0.032, 0, PAD, 10, 6);
  // ---- shelves on the back wall (left of the desk) with books, figures, a router, a trophy, a cube
  const SH = new THREE.Group(); SH.position.set(-1.72, 0, -2.38); g.add(SH); const shM = std('#f4f2ee', { roughness: 0.5 });
  for (const y of [1.2, 1.6, 2.0]) { box(0.95, 0.025, 0.22, shM, 0, y, 0, SH, 0.005); for (const s of [-1, 1]) box(0.02, 0.06, 0.15, metal, s * 0.4, y - 0.04, -0.02, SH, 0.004); }
  books(SH, -0.18, 1.212, 0.01, 0, 0.5, 41); books(SH, 0.2, 2.012, 0.01, 0, 0.42, 42);
  figure(SH, 0.18, 1.212, 0.02, '#ff3a3a', '#f6f2ec', '#2a2a36'); figure(SH, 0.32, 1.212, 0.02, '#22d8e8'); figure(SH, -0.32, 2.012, 0.02, '#ffd21a', '#f6f2ec', '#ff3a3a'); figure(SH, -0.18, 2.012, 0.02, '#7a3ad8');
  const RT = new THREE.Group(); RT.position.set(-0.2, 1.212, 0.0); SH.add(RT); box(0.24, 0.04, 0.15, std('#f4f4f6', { roughness: 0.4 }), 0, 0.02, 0, RT, 0.012);   // router, blinking LEDs
  for (let i = 0; i < 4; i++) { const ant = cyl(0.006, 0.006, 0.14, std('#f4f4f6'), -0.09 + i * 0.06, 0.1, -0.06, RT, 8); ant.rotation.z = (i - 1.5) * 0.15; } for (let i = 0; i < 5; i++) noInk(box(0.012, 0.006, 0.004, i < 3 ? glowMat('#3aff7a', 2) : glowMat('#22e8ff', 2), -0.07 + i * 0.035, 0.025, 0.076, RT, 0)).castShadow = false;
  const TR = new THREE.Group(); TR.position.set(0.0, 1.612, 0.0); SH.add(TR); const gold = std('#ffc21a', { metalness: 0.8, roughness: 0.25 }); box(0.08, 0.03, 0.08, std('#2a2a36'), 0, 0.015, 0, TR, 0.006); cyl(0.008, 0.008, 0.05, gold, 0, 0.055, 0, TR, 8); cyl(0.045, 0.02, 0.07, gold, 0, 0.11, 0, TR, 18);
  for (const s of [-1, 1]) { const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 12), gold), s * 0.05, 0.12, 0, TR); h.rotation.y = Math.PI / 2; }
  const CB = new THREE.Group(); CB.position.set(0.3, 1.612, 0.0); SH.add(CB); const cc = ['#ff3a3a', '#3aff6a', '#3a6aff', '#ffd21a', '#ffffff', '#ff8a2a']; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) box(0.018, 0.018, 0.004, std(cc[(i + j * 2) % 6], { roughness: 0.3 }), -0.02 + i * 0.02, 0.012 + j * 0.02, 0.032, CB, 0.002);
  box(0.062, 0.062, 0.062, std('#14141a', { roughness: 0.4 }), 0, 0.031, 0, CB, 0.006); books(SH, -0.3, 1.612, 0.01, 0, 0.3, 43);
  snakePlant(SH, -0.1, 0.01, 0.4, '#22d8e8', 7).position.y = 2.012;
  // ---- cube bookcase right of the desk (x 1.3..2.1)
  const KX = new THREE.Group(); KX.position.set(1.72, 0, -2.29); g.add(KX); const kxM = std('#f6f4f2', { roughness: 0.45 });
  for (const x of [-0.39, 0, 0.39]) box(0.025, 1.48, 0.39, kxM, x, 0.74, 0, KX, 0.006);   // open cube shelving from panels
  for (let j = 0; j <= 4; j++) box(0.8, 0.025, 0.39, kxM, 0, 0.03 + j * 0.355, 0, KX, 0.006);
  box(0.78, 1.46, 0.012, std('#d8d0ec', { roughness: 0.6 }), 0, 0.74, -0.19, KX, 0);
  books(KX, -0.19, 0.04 + 0.355 * 2, 0.05, 0, 0.3, 44); books(KX, 0.19, 0.04 + 0.355 * 3, 0.05, 0, 0.3, 45);
  for (const [i, j, c] of [[0, 0, '#ff5ab8'], [1, 0, '#22d8e8'], [1, 1, '#ffd21a']]) { const cx = -0.19 + i * 0.38, cy = 0.2 + j * 0.355; box(0.31, 0.28, 0.32, std(c, { roughness: 0.6 }), cx, cy - 0.015, 0.03, KX, 0.02); box(0.1, 0.03, 0.01, std(shade(c, 0.6)), cx, cy + 0.06, 0.195, KX, 0.008); }
  // games console in a cube
  box(0.26, 0.06, 0.2, std('#16161e', { roughness: 0.3 }), -0.19, 0.2 + 0.355 - 0.12, 0.05, KX, 0.015); noInk(box(0.2, 0.006, 0.004, cyan, -0.19, 0.2 + 0.355 - 0.1, 0.151, KX, 0)).castShadow = false;
  for (let k = 0; k < 4; k++) box(0.016, 0.16, 0.13, std(['#2a6ad8', '#e8453a', '#3cb84a', '#9a4ad8'][k], { roughness: 0.4 }), -0.27 + k * 0.022, 0.2 + 0.355 - 0.07 + 0.01, 0.05, KX, 0.003).position.x += 0.18;
  // on top: a lava lamp, a globe, a speaker
  const LV = new THREE.Group(); LV.position.set(-0.24, 1.48, 0.02); KX.add(LV); cyl(0.05, 0.065, 0.1, gold, 0, 0.05, 0, LV, 18); noInk(cyl(0.035, 0.05, 0.22, glowMat('#ff4ab8', 1.6), 0, 0.21, 0, LV, 18)); cyl(0.035, 0.03, 0.06, gold, 0, 0.35, 0, LV, 18);
  for (const [y, s] of [[0.16, 0.026], [0.25, 0.02]]) noInk(sph(s, glowMat('#ffb21a', 2.4), 0.005, y, 0, LV, 12, 8));
  pointLight(set, '#ff5ab8', 1.4, 2.2, 0, 0.3, 0.15, LV, 'lamp');
  const GL = new THREE.Group(); GL.position.set(0.05, 1.48, 0.0); KX.add(GL); cyl(0.05, 0.05, 0.015, std('#1a1a22'), 0, 0.008, 0, GL, 16); cyl(0.006, 0.006, 0.08, gold, 0, 0.05, 0, GL, 8);
  const globeT = canvasTex(256, 128, (x, W, H) => { x.fillStyle = '#2a8ae8'; x.fillRect(0, 0, W, H); x.fillStyle = '#4ac84a'; const r = rng(9); for (let i = 0; i < 12; i++) { x.beginPath(); x.ellipse(r() * W, 20 + r() * (H - 40), 10 + r() * 24, 8 + r() * 18, r() * 3, 0, 7); x.fill(); } });
  sph(0.085, std('#ffffff', { map: globeT, roughness: 0.4 }), 0, 0.17, 0, GL, 24, 16);
  box(0.12, 0.2, 0.12, std('#20202a', { roughness: 0.6 }), 0.27, 1.58, 0.02, KX, 0.02); noInk(cyl(0.04, 0.04, 0.01, std('#3a3a46'), 0.27, 1.61, 0.085, KX, 18)).rotation.x = Math.PI / 2; noInk(cyl(0.025, 0.025, 0.01, std('#3a3a46'), 0.27, 1.52, 0.085, KX, 14)).rotation.x = Math.PI / 2;
  // ---- posters
  poster(g, 0, 1.97, -2.49, 0, 0.88, 0.58, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a0a5a'); gr.addColorStop(0.6, '#c83a8a'); gr.addColorStop(1, '#ffb03a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffffff'; const r = rng(2); for (let i = 0; i < 60; i++) x.fillRect(r() * W, r() * H * 0.5, 2, 2);
    x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(W * 0.7, H * 0.42, 70, 0, 7); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.beginPath(); x.ellipse(W * 0.7, H * 0.42, 120, 26, -0.25, 0, 7); x.stroke();
    x.fillStyle = '#1a0a2a'; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 10; i++) x.lineTo(i * W / 10, H * 0.78 - (i % 2) * 30 - (i % 3) * 14); x.lineTo(W, H); x.fill();
    x.fillStyle = '#22e8ff'; x.beginPath(); x.moveTo(110, 150); x.lineTo(200, 120); x.lineTo(130, 180); x.fill();
    x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.fillText('NEON ORBIT', W / 2, 76); x.font = '700 22px Poppins'; x.fillText('THE GAME', W / 2, 104); });
  poster(g, -2.49, 1.62, -0.35, Math.PI / 2, 0.5, 0.7, (x, W, H) => { x.fillStyle = '#101018'; x.fillRect(0, 0, W, H); const inv = ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'];
    for (const [ox, oy, c, s] of [[60, 90, '#3aff6a', 14], [280, 190, '#ff3ac8', 12], [130, 330, '#22e8ff', 16]]) inv.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') { x.fillStyle = c; x.fillRect(ox + i * s, oy + j * s, s - 1, s - 1); } }));
    x.fillStyle = '#ffd23a'; x.font = '800 62px Poppins'; x.textAlign = 'center'; x.fillText('HIGH', W / 2, H - 120); x.fillText('SCORE', W / 2, H - 56); });
  poster(g, -2.49, 1.7, 0.5, Math.PI / 2, 0.5, 0.5, (x, W, H) => { x.fillStyle = '#ff8a2a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a3a'; rr(x, 90, 150, 330, 170, 80); x.fill(); x.fillStyle = '#ff8a2a'; x.fillRect(150, 215, 60, 18); x.fillRect(171, 194, 18, 60);
    for (const [c, a, b] of [['#3aff6a', 340, 200], ['#ff3a3a', 375, 235], ['#ffd23a', 305, 235], ['#22e8ff', 340, 270]]) { x.fillStyle = c; x.beginPath(); x.arc(a, b, 16, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; x.font = '800 70px Poppins'; x.textAlign = 'center'; x.fillText('LEVEL UP', W / 2, 100); x.fillStyle = '#1a1a3a'; x.font = '800 40px Poppins'; x.fillText('PRESS START', W / 2, 420); }, '#1a1a22');
  poster(g, 2.49, 1.55, 0.36, -Math.PI / 2, 0.42, 0.58, (x, W, H) => { x.fillStyle = '#ffe14a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a2a'; x.font = '800 84px Poppins'; x.textAlign = 'center'; ['CODE', 'SLEEP', 'REPEAT'].forEach((t, i) => x.fillText(t, W / 2, 180 + i * 150)); x.fillStyle = '#ff3a6a'; x.fillRect(80, 196, W - 160, 12); });
  // cork pinboard on the left wall near the desk
  const PB = new THREE.Group(); PB.position.set(-2.49, 1.55, -1.75); PB.rotation.y = Math.PI / 2; g.add(PB);
  const corkT = K.paint(THREE, 512, 384, (x, hx, w, h) => { const r = rng(17); x.fillStyle = '#c8945a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(90,50,20,.3)' : 'rgba(255,220,170,.25)'; x.fillRect(r() * w, r() * h, 2, 2); }
    const items = [['#ffffff', 30, 30, 150, 190], ['#ffe14a', 210, 40, 100, 100], ['#ff8ac8', 340, 60, 110, 110], ['#7dffa0', 220, 200, 120, 110], ['#f4f0e8', 360, 210, 120, 150]];
    for (const [c, X, Y, Wd, Hh] of items) { x.save(); x.translate(X + Wd / 2, Y + Hh / 2); x.rotate((r() - 0.5) * 0.2); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(-Wd / 2 + 4, -Hh / 2 + 6, Wd, Hh); x.fillStyle = c; x.fillRect(-Wd / 2, -Hh / 2, Wd, Hh);
      x.fillStyle = 'rgba(30,30,60,.55)'; for (let k = 0; k < 5; k++) x.fillRect(-Wd / 2 + 12, -Hh / 2 + 22 + k * 18, Wd - 24 - (k % 2) * 20, 5); x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(0, -Hh / 2 + 8, 7, 0, 7); x.fill(); x.restore(); }
    hx.fillStyle = '#a0a0a0'; for (const [, X, Y, Wd, Hh] of items) hx.fillRect(X, Y, Wd, Hh); }, { strength: 1.2 });
  box(0.74, 0.54, 0.03, std('#6a4a2a', { roughness: 0.5 }), 0, 0, 0, PB, 0.008); plane(0.7, 0.5, texM(corkT, { roughness: 0.9 }), 0, 0, 0.017, PB);
  // ---- WINDOW (right wall, z -1.15..-0.05, y 0.9..2.0), night street outside
  const WN = new THREE.Group(); WN.position.set(2.6, 0, -0.6); g.add(WN); const upvc = std('#f6f6f4', { roughness: 0.35 });
  box(0.2, 0.06, 1.14, upvc, 0, 0.9, 0, WN, 0.01); box(0.2, 0.06, 1.14, upvc, 0, 2.0, 0, WN, 0.01); for (const s of [-1, 1]) box(0.2, 1.14, 0.06, upvc, 0, 1.45, s * 0.55, WN, 0.01);
  box(0.07, 1.1, 0.06, upvc, 0, 1.45, 0, WN, 0.01); box(0.07, 0.05, 1.1, upvc, 0, 1.68, 0, WN, 0.01);
  box(0.24, 0.035, 1.3, upvc, -0.2, 0.89, 0, WN, 0.01);   // sill
  const wglass = new THREE.MeshStandardMaterial({ color: '#8aa8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.12, depthWrite: false }); const gp = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), wglass), 0.01, 1.45, 0, WN); gp.rotation.y = -Math.PI / 2; gp.castShadow = false;
  const nightT = canvasTex(2048, 1316, (x, W, H) => { const v = (y) => (3.55 - y) / 4.5 * H;
    const sky = x.createLinearGradient(0, 0, 0, v(1.2)); sky.addColorStop(0, '#0e1a5a'); sky.addColorStop(1, '#4a4ab0'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const r = rng(77); x.fillStyle = '#ffffff'; for (let i = 0; i < 160; i++) { const s = r() < 0.15 ? 3 : 2; x.fillRect(r() * W, r() * v(2.2), s, s); }
    x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(W * 0.56, v(2.45), 40, 0, 7); x.fill(); x.fillStyle = '#4a4ab0'; x.globalAlpha = 0.9; x.beginPath(); x.arc(W * 0.56 + 18, v(2.45) - 10, 36, 0, 7); x.fill(); x.globalAlpha = 1;
    // terraced houses opposite
    const houses = [...Array(12)].map((_, i) => [['#a8503a', '#c8a070', '#9a4a3a', '#d8c8a8', '#b86a4a'][i % 5], i]); const hw = W / 11.5;
    houses.forEach(([c, i]) => { const x0 = i * hw - 30, top = v(1.75), base = v(0.95);
      x.fillStyle = '#2a2244'; x.beginPath(); x.moveTo(x0 - 8, top); x.lineTo(x0 + hw / 2, top - 70); x.lineTo(x0 + hw + 8, top); x.fill();   // roof
      x.fillStyle = '#3a3258'; x.fillRect(x0 + hw * 0.7, top - 90, 24, 50); x.fillStyle = c; x.fillRect(x0, top, hw, base - top); x.fillStyle = 'rgba(255,255,255,.07)'; for (let k = 0; k < 14; k++) x.fillRect(x0, top + k * 22, hw, 3);
      for (const [wx, wy, lit] of [[0.18, 0.18, (i * 7) % 3 === 0], [0.6, 0.18, i % 2 === 0], [0.6, 0.6, (i * 5) % 4 === 1]]) { const X = x0 + hw * wx, Y = top + (base - top) * wy, ww = hw * 0.26, wh = (base - top) * 0.25;
        x.fillStyle = '#f4f0e8'; x.fillRect(X - 6, Y - 6, ww + 12, wh + 12); x.fillStyle = lit ? '#ffc45a' : '#2a3a6a'; x.fillRect(X, Y, ww, wh); if (lit) { x.fillStyle = 'rgba(255,230,160,.5)'; x.fillRect(X + 6, Y + 6, ww * 0.4, wh - 12); }
        x.fillStyle = '#f4f0e8'; x.fillRect(X + ww / 2 - 3, Y, 6, wh); }
      x.fillStyle = ['#c82a3a', '#2a5ac8', '#2a8a4a', '#1a1a2a'][i % 4]; x.fillRect(x0 + hw * 0.16, top + (base - top) * 0.55, hw * 0.24, (base - top) * 0.45); x.fillStyle = '#ffd25a'; x.fillRect(x0 + hw * 0.22, top + (base - top) * 0.58, hw * 0.12, 10); });
    // hedges, low walls, pavement, road
    x.fillStyle = '#1e5a3a'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(i * 72, v(0.95), 46, 0, 7); x.fill(); } x.fillStyle = '#8a4a3a'; x.fillRect(0, v(0.9), W, v(0.75) - v(0.9));
    x.fillStyle = '#8a8aa0'; x.fillRect(0, v(0.75), W, v(0.6) - v(0.75)); x.fillStyle = '#3a3a52'; x.fillRect(0, v(0.6), W, H - v(0.6)); x.fillStyle = '#e8e4d8'; for (let i = 0; i < 12; i++) x.fillRect(i * 200, v(0.3), 110, 10);
    // parked car
    x.fillStyle = '#d83a3a'; rr(x, 1100, v(0.7), 420, 90, 26); x.fill(); rr(x, 1190, v(0.85), 230, 80, 30); x.fill(); x.fillStyle = '#9ad0ff'; rr(x, 1215, v(0.82), 80, 46, 10); x.fill(); rr(x, 1310, v(0.82), 90, 46, 10); x.fill();
    x.fillStyle = '#1a1a22'; for (const wx of [1190, 1430]) { x.beginPath(); x.arc(wx, v(0.53), 36, 0, 7); x.fill(); } x.fillStyle = '#fff2c0'; x.fillRect(1500, v(0.66), 18, 20);
    // street lamp with a glow halo
    const lx = W * 0.47; x.fillStyle = '#20202e'; x.fillRect(lx - 7, v(2.4), 14, v(0.6) - v(2.4)); x.fillRect(lx - 7, v(2.4), 90, 12);
    const halo = x.createRadialGradient(lx + 80, v(2.35), 6, lx + 80, v(2.35), 300); halo.addColorStop(0, 'rgba(255,200,110,.95)'); halo.addColorStop(0.25, 'rgba(255,170,80,.35)'); halo.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = halo; x.fillRect(lx - 300, v(2.35) - 300, 760, 900);
    x.fillStyle = '#ffe2a0'; x.beginPath(); x.ellipse(lx + 80, v(2.35) + 12, 32, 14, 0, 0, 7); x.fill(); });
  const bd = plane(7, 4.5, new THREE.MeshBasicMaterial({ map: nightT }), 4.0, 1.3, -0.6, g, -Math.PI / 2); bd.userData.noInk = true;
  pointLight(set, '#ffb060', 1.6, 4, 3.2, 2.0, -0.6, g, 'lamp');   // street lamp spill through the window
  // curtains (mustard, open) on a rail, radiator under the window, a can and a plant on the sill
  cyl(0.012, 0.012, 1.7, metal, 2.43, 2.12, -0.6, g, 8).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const c = curtain(g, 2.42, -0.6 + s * 0.68, -Math.PI / 2, 0.36, 1.3, '#f2a81a', s + 2); c.geometry.translate(0, -0.65, 0); c.position.y = 2.12; }
  radiator(g, 2.44, -0.6, -Math.PI / 2, 0.9, 0.5);
  can(g, 2.4, 0.907, -0.25, '#ff3ac8', 'ZAP', 0.4); snakePlant(g, 2.4, -0.95, 0.35, '#ffffff', 9).position.y = 0.907;
  // ---- DOOR (right wall, opening z 0.77..1.63): hinge at z = 1.62, swings into the room with rotation.y > 0
  const DP = new THREE.Group(); DP.position.set(2.53, 0, 1.62); g.add(DP); U.door = DP;
  box(0.04, 2.02, 0.84, texM(doorTex(), { roughness: 0.45 }), 0, 1.01, -0.425, DP, 0.008);
  const chrome = std('#d8dce4', { metalness: 0.9, roughness: 0.2 }); for (const s of [-1, 1]) { cyl(0.025, 0.025, 0.01, chrome, s * 0.025, 1.0, -0.77, DP, 14).rotation.z = Math.PI / 2; box(0.03, 0.02, 0.11, chrome, s * 0.05, 1.0, -0.72, DP, 0.008); }
  const keep = plane(0.3, 0.22, std('#ffffff', { map: canvasTex(300, 220, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.strokeStyle = '#ff2a3a'; x.lineWidth = 12; x.strokeRect(8, 8, W - 16, H - 16); x.fillStyle = '#ff2a3a'; x.font = '800 62px Poppins'; x.textAlign = 'center'; x.fillText('KEEP', W / 2, 92); x.fillText('OUT!', W / 2, 160); x.fillStyle = '#1a1a3a'; x.font = '700 22px Poppins'; x.fillText('(this means you)', W / 2, 198); }), roughness: 0.7 }), -0.022, 1.5, -0.42, DP, -Math.PI / 2); keep.rotation.z = 0.05;
  for (const [y, h, dz] of [[1.04, 2.08, -0.44], [1.04, 2.08, 0.44]]) box(0.03, h, 0.07, white, 2.49, y, 1.2 + dz, g, 0.008); box(0.03, 0.07, 0.95, white, 2.49, 2.08, 1.2, g, 0.008);
  // the landing behind the door (seen when it opens): warm cream walls, a picture, a banister
  const LD = new THREE.Group(); LD.position.set(0, 0, 0); g.add(LD);
  tbox(1.4, 0.2, 1.6, T.carpet, 1.4, 3.4, -0.1, 1.2, LD); tbox(0.2, 2.8, 1.6, T.hall, 2, 4.0, 1.3, 1.2, LD); tbox(1.4, 2.8, 0.2, T.hall, 2, 3.4, 1.3, 0.4, LD); tbox(1.4, 2.8, 0.2, T.hall, 2, 3.4, 1.3, 2.0, LD); tbox(1.4, 0.2, 1.6, T.ceil, 2, 3.4, 2.7, 1.2, LD);
  poster(LD, 3.89, 1.5, 1.2, -Math.PI / 2, 0.5, 0.36, (x, W, H) => { x.fillStyle = '#8ad0ff'; x.fillRect(0, 0, W, H); x.fillStyle = '#4ac84a'; x.fillRect(0, H * 0.6, W, H); x.fillStyle = '#ffd21a'; x.beginPath(); x.arc(W * 0.8, H * 0.25, 30, 0, 7); x.fill(); }, '#c8a050');
  for (let k = 0; k < 6; k++) cyl(0.015, 0.015, 0.9, std('#ffffff'), 3.2, 0.45, 0.6 + k * 0.12, LD, 8); box(0.06, 0.05, 0.8, std('#8a5a32'), 3.2, 0.92, 0.9, LD, 0.01);
  pointLight(set, '#ffd8a0', 1.8, 3, 3.4, 2.3, 1.2, LD, 'lamp');
  // ---- floor clutter: hoodie, jeans, socks, trainers, a crushed can, a bin
  cloth(g, HOODIE, '#2a8a5a', -1.15, 0.9, -0.5, 5); cloth(g, JEANS, '#3a5a9a', 1.3, 0.55, 1.2, 6); cloth(g, SOCK, '#f4f2ee', -0.9, 1.35, 0.4, 7); cloth(g, SOCK, '#ff8a2a', -0.75, 1.45, 2.2, 8);
  for (const [x0, z0, ry] of [[1.42, 1.78, 0.3], [1.6, 1.9, -0.2]]) { const sh = new THREE.Group(); sh.position.set(x0, 0, z0); sh.rotation.y = ry; g.add(sh); box(0.11, 0.035, 0.28, std('#f6f6f4', { roughness: 0.6 }), 0, 0.018, 0, sh, 0.015);
    box(0.1, 0.07, 0.2, std('#ff3a4a', { roughness: 0.5 }), 0, 0.07, 0.03, sh, 0.035); box(0.08, 0.05, 0.08, std('#ff3a4a', { roughness: 0.5 }), 0, 0.06, -0.09, sh, 0.03); box(0.06, 0.02, 0.1, std('#f6f6f4'), 0, 0.105, 0.0, sh, 0.008); }
  can(g, 1.15, 0, 0.1, '#3aff6a', 'ZAP', 1.0, true);
  const BN = new THREE.Group(); BN.position.set(1.0, 0, -1.95); g.add(BN); cyl(0.13, 0.11, 0.32, std('#22a8d8', { roughness: 0.5 }), 0, 0.16, 0, BN, 20); for (let i = 0; i < 4; i++) { const p = sph(0.05, std('#f4f2ee', { roughness: 0.9 }), (i - 1.5) * 0.05, 0.33, (i % 2) * 0.04 - 0.02, BN, 8, 6); p.scale.set(1, 0.8, 1); }
  // ---- practical lights (bright, coloured)
  pointLight(set, '#30e8ff', 3.2, 2.6, 0, 1.15, -2.32, g, 'lamp');          // bias light washing the wall behind the monitor
  pointLight(set, '#bfe0ff', 2.2, 2.6, 0, 1.25, -1.75, g, 'fixed');          // monitor glow on the sitter's face
  pointLight(set, '#c04cff', 2.6, 4.0, -1.6, 1.9, -0.4, g, 'lamp'); pointLight(set, '#c04cff', 2.2, 4.0, 1.6, 1.9, -1.2, g, 'lamp');   // LED ceiling wash
  pointLight(set, '#ff3ac8', 1.4, 1.8, 0.67, 1.0, -1.7, g, 'lamp');          // PC tower RGB
  pointLight(set, '#ffe6c8', 2.0, 6.0, 0, 1.7, 1.4, g, 'fixed');             // soft room fill from the front
  ink(g, 0.009);
  U.anchors = { deskTop: [0, 0.76, -1.875], deskFront: -1.5, chair: [0, 0, -0.95], screen: [0, 1.13, -2.02], screen2: [-0.68, 1.06, -1.98], keyboard: [0, 0.765, -1.68], mouse: [0.34, 0.765, -1.66],
    doorHinge: [2.53, 0, 1.62], doorCentreClosed: [2.53, 1.01, 1.195], bed: [-1.99, 0.62, 0.0], window: [2.5, 1.45, -0.6], lamp: [-0.5, 1.22, -1.56] };
  return g; }

// ===================================================================================================================
// SET 2: THE FAMILY LIVING ROOM (day). Room x -3..3, z -3..+2.5 (open towards +z), ceiling 2.6.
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
export function buildHome(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData, Ht = 2.6;
  const T = { floor: K.planks(THREE, { base: '#d6a468', n: 8, seed: 51, nails: false }), wall: plasterTex({ base: '#f4c870', seed: 52 }), feat: plasterTex({ base: '#3cb0a4', seed: 53 }), ceil: plasterTex({ base: '#e2d6c4', seed: 54 }),
    ktile: tileTex({ a: '#f4f4f0', n: 6, seed: 55, brick: true }), kfloor: tileTex({ a: '#e8dccb', grout: '#a89880', n: 4, seed: 56 }), kwall: plasterTex({ base: '#ffd8c8', seed: 57 }) };
  // shell (back wall has a window hole x 1.75..2.85, y 0.75..2.3; right wall a kitchen doorway z 0.2..1.2)
  tbox(6.4, 0.2, 7.8, T.floor, 1.6, 0, -0.1, 0.6, g, { roughness: 0.55 });
  for (const [x0, x1, y0, y1] of [[-3.2, 1.75, -0.1, 2.7], [1.75, 2.85, -0.1, 0.75], [1.75, 2.85, 2.3, 2.7], [2.85, 3.2, -0.1, 2.7]]) tbox(x1 - x0, y1 - y0, 0.2, T.feat, 2, (x0 + x1) / 2, (y0 + y1) / 2, -3.1, g);
  tbox(0.2, 2.8, 5.7, T.wall, 2, -3.1, 1.3, -0.35, g);
  for (const [z0, z1, y0, y1] of [[-3.2, 0.2, -0.1, 2.7], [0.2, 1.2, 2.05, 2.7], [1.2, 2.5, -0.1, 2.7]]) tbox(0.2, y1 - y0, z1 - z0, T.wall, 2, 3.1, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(6.4, 0.2, 5.7, T.ceil, 2, 0, Ht + 0.1, -0.35, g, { roughness: 1 });
  g.children.forEach(m => (m.userData.noInk = true));
  const white = std('#fbfaf6', { roughness: 0.4 }); box(5.95, 0.12, 0.025, white, 0, 0.06, -2.99, g, 0.005); box(0.025, 0.12, 5.45, white, -2.99, 0.06, -0.25, g, 0.005); box(0.025, 0.12, 3.15, white, 2.99, 0.06, -1.4, g, 0.005); box(0.025, 0.12, 1.3, white, 2.99, 0.06, 1.85, g, 0.005);
  box(5.95, 0.08, 0.06, white, 0, Ht - 0.04, -2.97, g, 0.01); box(0.06, 0.08, 5.45, white, -2.97, Ht - 0.04, -0.25, g, 0.01); box(0.06, 0.08, 5.45, white, 2.97, Ht - 0.04, -0.25, g, 0.01);
  // big rug
  const rugT = rugTex((x, W, H) => { x.fillStyle = '#ff7a5a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffd25a'; x.fillRect(60, 60, W - 120, H - 120); x.fillStyle = '#3ab8c8'; x.fillRect(110, 110, W - 220, H - 220);
    x.fillStyle = '#fff4e0'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { x.save(); x.translate(180 + i * 132, 180 + j * 132); x.rotate(Math.PI / 4); x.fillRect(-30, -30, 60, 60); x.restore(); }
    x.fillStyle = '#ff7a5a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(180 + i * 132, 180 + j * 132, 14, 0, 7); x.fill(); } }, 61);
  box(2.5, 0.014, 1.7, texM(rugT, { roughness: 0.95 }), -0.15, 0.007, -1.0, g, 0.006);
  // ---- SOFA (back wall, facing +z, seats at x -0.9, 0, 0.9; seat top 0.45; sitter z -1.85)
  const SF = new THREE.Group(); g.add(SF); const sofaM = std('#f2a81a', { roughness: 0.85 }), sofaD = std('#d88a10', { roughness: 0.85 }), legM = std('#7a4a22', { roughness: 0.4 });
  box(2.72, 0.24, 1.0, sofaD, 0, 0.2, -2.25, SF, 0.04); box(2.72, 0.6, 0.26, sofaM, 0, 0.6, -2.8, SF, 0.06);
  for (const s of [-1, 1]) { box(0.24, 0.62, 1.04, sofaM, s * 1.46, 0.35, -2.27, SF, 0.08); box(0.26, 0.1, 1.06, sofaM, s * 1.46, 0.66, -2.27, SF, 0.05); for (const z of [-2.7, -1.82]) cyl(0.03, 0.02, 0.08, legM, s * 1.46, 0.04, z, SF, 10); }
  for (const x of [-0.9, 0, 0.9]) { box(0.88, 0.15, 0.92, sofaM, x, 0.375, -2.15, SF, 0.06); const bc = box(0.86, 0.48, 0.2, sofaM, x, 0.72, -2.58, SF, 0.08); bc.rotation.x = -0.14; }
  const pil = (col, pat, x, ry) => { const T2 = canvasTex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = pat; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { c.beginPath(); c.arc(16 + i * 32, 16 + j * 32, 9, 0, 7); c.fill(); } });
    const p = box(0.4, 0.38, 0.13, std('#ffffff', { map: T2, roughness: 0.85 }), x, 0.68, -2.38, SF, 0.06); p.rotation.set(-0.25, ry, 0); };
  pil('#3ab8c8', '#ffffff', -1.15, 0.25); pil('#ff5a7a', '#ffd25a', 1.15, -0.25); pil('#7a5ad8', '#ffffff', 0.62, -0.1);
  const thr = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#e8f4f0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ff7a5a'; c.lineWidth = 10; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, i * 28); c.lineTo(W, i * 28); c.stroke(); } });
  box(0.3, 0.04, 0.7, std('#ffffff', { map: thr, roughness: 0.9 }), -1.46, 0.72, -2.2, SF, 0.015); box(0.3, 0.45, 0.04, std('#ffffff', { map: thr, roughness: 0.9 }), -1.46, 0.5, -1.72, SF, 0.015);
  U.seats = [[-0.9, 0.45, -1.85], [0, 0.45, -1.85], [0.9, 0.45, -1.85]];
  // ---- COFFEE TABLE at (0, -0.9), top 0.42
  const CT = new THREE.Group(); CT.position.set(0, 0, -0.9); g.add(CT); const oak = texM(K.planks(THREE, { base: '#c88a4a', n: 4, seed: 58, nails: false, butt: false }), { roughness: 0.4 });
  box(1.1, 0.05, 0.6, oak, 0, 0.395, 0, CT, 0.02); box(0.98, 0.025, 0.48, oak, 0, 0.12, 0, CT, 0.01);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = cyl(0.025, 0.018, 0.4, legM, sx * 0.48, 0.2, sz * 0.24, CT, 10); l.rotation.set(sz * 0.08, 0, -sx * 0.08); }
  for (let i = 0; i < 3; i++) { const mg = box(0.22, 0.008, 0.29, std(['#ff5a7a', '#3ab8c8', '#ffd25a'][i], { roughness: 0.6 }), -0.2 + i * 0.04, 0.137 + i * 0.008, 0, CT, 0.002); mg.rotation.y = (i - 1) * 0.2; }
  mug(CT, 0.38, 0.42, -0.12, '#ff5a7a', 0.6); mug(CT, 0.44, 0.42, 0.06, '#3ab8c8', 2.4);
  const bowl = new THREE.Group(); bowl.position.set(-0.36, 0.42, -0.08); CT.add(bowl); const bw = cyl(0.13, 0.08, 0.07, std('#f4f2ee', { roughness: 0.3 }), 0, 0.035, 0, bowl, 24);
  for (const [c, x, z, s] of [['#ff3a2a', -0.04, 0.02, 0.045], ['#7ad83a', 0.05, -0.02, 0.043], ['#ff9a1a', 0.0, -0.06, 0.045], ['#ff3a2a', 0.05, 0.06, 0.04]]) sph(s, std(c, { roughness: 0.35 }), x, 0.085, z, bowl, 14, 10);
  const banana = add(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 14, 2.2), std('#ffd21a', { roughness: 0.45 })), -0.02, 0.12, 0.0, bowl); banana.rotation.set(-1.2, 0, 0.6);
  box(0.05, 0.02, 0.16, std('#26262e', { roughness: 0.4 }), 0.16, 0.43, 0.16, CT, 0.008).rotation.y = 0.4;   // remote
  const draw = plane(0.21, 0.29, std('#ffffff', { map: canvasTex(256, 352, (x, W, H) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); x.lineWidth = 7; x.strokeStyle = '#ff3a3a'; x.strokeRect(60, 170, 130, 110); x.beginPath(); x.moveTo(50, 172); x.lineTo(125, 100); x.lineTo(200, 172); x.stroke();
    x.strokeStyle = '#ffc21a'; x.beginPath(); x.arc(200, 60, 30, 0, 7); x.stroke(); x.strokeStyle = '#3aa03a'; x.beginPath(); x.moveTo(0, 300); x.lineTo(W, 300); x.stroke(); x.strokeStyle = '#3a6aff'; x.strokeRect(105, 220, 40, 60); }), roughness: 0.9 }), 0.05, 0.424, -0.12, CT);
  draw.rotation.set(-Math.PI / 2, 0, 0.3);
  for (let i = 0; i < 4; i++) { const cr = cyl(0.006, 0.006, 0.09, std(['#ff3a3a', '#3a6aff', '#3aa03a', '#ffc21a'][i], { roughness: 0.5 }), 0.15 + i * 0.016, 0.427, -0.0 + i * 0.01, CT, 8); cr.rotation.set(Math.PI / 2, 0, 0.5 + i * 0.1); }
  // the hero kids' tablet: lying on the coffee table, tilted to the viewer
  const TB = kidsTablet('#2a7ae8', '#ffd21a', '#ffcf2a'); TB.position.set(-0.08, 0.448, 0.16); TB.rotation.set(-Math.PI / 2 + 0.06, 0, 0.12); CT.add(TB); U.tablet = TB;
  // ---- TV on the left wall (facing +x), screen centre (-2.92, 1.35, -0.3), 1.25 x 0.7, on a TV unit
  const TVG = new THREE.Group(); g.add(TVG);
  box(0.05, 0.76, 1.31, std('#16161c', { roughness: 0.35 }), -2.95, 1.35, -0.3, TVG, 0.012); box(0.04, 0.3, 0.4, std('#2a2a30'), -2.98, 1.35, -0.3, TVG, 0.01);
  const tv = liveScreen(1.25, 0.7, 1280, 720, drawTVCartoon); tv.mesh.position.set(-2.92, 1.35, -0.3); tv.mesh.rotation.y = Math.PI / 2; TVG.add(tv.mesh); U.tv = tv;
  const TU = new THREE.Group(); TU.position.set(-2.77, 0, -0.3); g.add(TU); const unitM = std('#fbfaf6', { roughness: 0.4 }), unitW = texM(K.planks(THREE, { base: '#c88a4a', n: 3, seed: 59, nails: false, butt: false }), { roughness: 0.45 });
  box(0.45, 0.06, 2.0, unitW, 0, 0.5, 0, TU, 0.015); box(0.43, 0.42, 1.96, unitM, 0, 0.27, 0, TU, 0.015); for (const s of [-1, 1]) cyl(0.02, 0.015, 0.06, legM, 0, 0.03, s * 0.9, TU, 8);
  for (const z of [-0.65, 0.65]) { box(0.012, 0.36, 0.6, std('#5cc4b4', { roughness: 0.4 }), 0.22, 0.27, z, TU, 0.008); box(0.02, 0.1, 0.02, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 0.235, 0.33, z + (z < 0 ? 0.24 : -0.24), TU, 0.006); }
  box(0.01, 0.36, 0.66, std('#3a3440', { roughness: 0.8 }), -0.17, 0.27, 0, TU, 0); box(0.3, 0.06, 0.24, std('#f4f4f6', { roughness: 0.3 }), 0.02, 0.1, 0, TU, 0.015); noInk(box(0.004, 0.006, 0.12, glowMat('#3a8aff', 1.6), 0.172, 0.1, 0, TU, 0)).castShadow = false;
  for (let k = 0; k < 7; k++) box(0.13, 0.17, 0.016, std(['#ff3a6a', '#3a8aff', '#ffc21a', '#3cc23a', '#ff8a2a', '#9a4ad8', '#22c8d8'][k], { roughness: 0.4 }), 0.05, 0.37, -0.2 + k * 0.02, TU, 0.003);
  box(0.1, 0.07, 0.9, std('#22222a', { roughness: 0.5 }), 0.05, 0.565, 0, TU, 0.03);
  const ph = new THREE.Group(); ph.position.set(0.0, 0.53, -0.8); TU.add(ph); box(0.02, 0.22, 0.17, std('#f2d27a', { metalness: 0.5, roughness: 0.3 }), 0, 0.11, 0, ph, 0.006);
  plane(0.13, 0.18, std('#ffffff', { map: canvasTex(130, 180, (x, W, H) => { x.fillStyle = '#8ad0ff'; x.fillRect(0, 0, W, H); x.fillStyle = '#4ac84a'; x.fillRect(0, H * 0.7, W, H); x.fillStyle = '#ff5a7a'; x.fillRect(40, 90, 50, 70); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(65, 70, 26, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 3; x.stroke(); }), roughness: 0.5 }), 0.012, 0.11, 0, ph, Math.PI / 2);
  snakePlant(TU, 0.0, 0.8, 0.55, '#ff7a5a', 12).position.y = 0.53;
  // toy basket at the end of the unit
  const BS = new THREE.Group(); BS.position.set(-2.65, 0, 1.15); g.add(BS); cyl(0.22, 0.19, 0.3, std('#e8c890', { roughness: 0.9 }), 0, 0.15, 0, BS, 22); add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 6, 24), std('#d8b070')), 0, 0.3, 0, BS).rotation.x = Math.PI / 2;
  sph(0.09, std('#ff3a3a', { roughness: 0.4 }), -0.06, 0.33, 0.04, BS); box(0.1, 0.1, 0.1, std('#3a8aff', { roughness: 0.4 }), 0.08, 0.33, -0.03, BS, 0.02).rotation.set(0.3, 0.5, 0.2); cyl(0.03, 0.03, 0.18, std('#3cc23a'), 0.0, 0.35, -0.1, BS, 12).rotation.z = 0.5;
  // ---- PLAY MAT with toys (x 0.65..2.25, z -0.4..1.2)
  const PM = new THREE.Group(); PM.position.set(1.45, 0.016, 0.4); g.add(PM); const tc = ['#ff4a4a', '#3a8aff', '#ffd21a', '#3cc23a', '#ff8a2a', '#9a5ad8'];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const c = tc[(i + j * 3) % 6], L = 'ABCDEFGHIJKLMNOP'[i + j * 4];
    const tt = canvasTex(128, 128, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '800 84px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L, W / 2, H / 2 + 4); x.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 5; k++) { x.fillRect(k * 26, 0, 12, 6); x.fillRect(0, k * 26, 6, 12); } });
    box(0.395, 0.016, 0.395, std('#ffffff', { map: tt, roughness: 0.7 }), -0.6 + i * 0.4, 0, -0.6 + j * 0.4, PM, 0.004); }
  // building-block tower and scattered blocks
  const blockM = (c, L) => std('#ffffff', { roughness: 0.45, map: canvasTex(96, 96, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 6; x.strokeRect(6, 6, W - 12, H - 12); x.fillStyle = '#ffffff'; x.font = '800 60px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(L, W / 2, H / 2 + 3); }) });
  [['#ff4a4a', 'A', -0.5, 0, -0.45, 0.1], ['#3a8aff', 'B', -0.5, 1, -0.45, -0.2], ['#ffd21a', 'C', -0.5, 2, -0.45, 0.3], ['#3cc23a', 'D', -0.35, 0, -0.3, 0.6], ['#ff8a2a', 'E', -0.2, 0, -0.55, 0.9]].forEach(([c, L, x, k, z, ry]) => { const b = box(0.09, 0.09, 0.09, blockM(c, L), x, 0.053 + k * 0.09, z, PM, 0.01); b.rotation.y = ry; });
  // stacking rings
  const SR = new THREE.Group(); SR.position.set(0.45, 0, -0.45); PM.add(SR); cyl(0.1, 0.11, 0.04, std('#ff4a4a', { roughness: 0.4 }), 0, 0.028, 0, SR, 22); cyl(0.018, 0.022, 0.3, std('#ffd21a', { roughness: 0.4 }), 0, 0.18, 0, SR, 12);
  tc.slice(0, 5).forEach((c, i) => { const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.085 - i * 0.012, 0.025 - i * 0.002, 10, 24), std(c, { roughness: 0.35 })), 0, 0.07 + i * 0.045, 0, SR); r.rotation.x = Math.PI / 2; });
  sph(0.03, std('#3a8aff', { roughness: 0.35 }), 0, 0.34, 0, SR, 12, 8);
  // toy train on a wooden track
  const TRK = new THREE.Group(); TRK.position.set(0.0, 0.008, 0.5); PM.add(TRK); const tw = std('#e8c080', { roughness: 0.6 });
  box(1.3, 0.025, 0.09, tw, 0, 0.012, 0, TRK, 0.006); for (const s of [-1, 1]) box(1.3, 0.004, 0.012, std('#b08848'), 0, 0.026, s * 0.022, TRK, 0);
  const car = (x, col, eng) => { const c = new THREE.Group(); c.position.set(x, 0.026, 0); TRK.add(c); box(eng ? 0.2 : 0.16, 0.035, 0.08, std('#1a1a22', { roughness: 0.4 }), 0, 0.03, 0, c, 0.01);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.022, 0.022, 0.012, std('#ff3a3a', { roughness: 0.4 }), sx * 0.055, 0.022, sz * 0.045, c, 14); w.rotation.x = Math.PI / 2; }
    if (eng) { const b = cyl(0.038, 0.038, 0.12, std(col, { roughness: 0.35 }), 0.03, 0.085, 0, c, 18); b.rotation.z = Math.PI / 2; box(0.075, 0.1, 0.085, std(col, { roughness: 0.35 }), -0.06, 0.1, 0, c, 0.012); box(0.09, 0.015, 0.1, std('#ffd21a'), -0.06, 0.155, 0, c, 0.005);
      cyl(0.016, 0.022, 0.06, std('#1a1a22'), 0.07, 0.14, 0, c, 12); sph(0.018, std('#ffd21a'), 0.095, 0.085, 0, c, 10, 8); }
    else box(0.15, 0.06, 0.075, std(col, { roughness: 0.4 }), 0, 0.075, 0, c, 0.01), box(0.05, 0.05, 0.05, std('#ffd21a'), 0.02, 0.13, 0, c, 0.008); return c; };
  car(0.35, '#3a8aff', true); car(0.15, '#3cc23a', false); car(-0.03, '#ff8a2a', false);
  // beach ball and a second tablet on the mat
  const ballT = canvasTex(256, 128, (x, W, H) => { tc.forEach((c, i) => { x.fillStyle = c; x.fillRect(i * W / 6, 0, W / 6 + 1, H); }); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, 10); x.fillRect(0, H - 10, W, 10); });
  sph(0.13, std('#ffffff', { map: ballT, roughness: 0.3 }), -0.55, 0.13, 0.55, PM, 24, 16).rotation.set(0.4, 0.3, 0.6);
  const TB2 = kidsTablet('#ff4a6a', '#3ad8c8', '#8ad0ff'); TB2.position.set(0.15, 0.035, -0.1); TB2.rotation.set(-Math.PI / 2, 0, -0.5); PM.add(TB2);
  // a third tablet propped on the sofa
  const TB3 = kidsTablet('#3cc23a', '#ff8a2a', '#ffd2f0'); TB3.position.set(0.95, 0.6, -2.3); TB3.rotation.set(-0.35, -0.15, 0.05); SF.add(TB3);
  // ---- BIG WINDOW (back wall, x 1.75..2.85, y 0.75..2.3) with a sunny garden
  const WN = new THREE.Group(); WN.position.set(2.3, 0, -3.1); g.add(WN); const upvc = std('#fbfbf8', { roughness: 0.35 });
  box(1.14, 0.06, 0.2, upvc, 0, 0.75, 0, WN, 0.01); box(1.14, 0.06, 0.2, upvc, 0, 2.3, 0, WN, 0.01); for (const s of [-1, 1]) box(0.06, 1.6, 0.2, upvc, s * 0.55, 1.525, 0, WN, 0.01);
  box(0.06, 1.55, 0.07, upvc, 0, 1.525, 0, WN, 0.01); box(1.1, 0.05, 0.07, upvc, 0, 1.95, 0, WN, 0.01); box(1.3, 0.04, 0.26, upvc, 0, 0.74, 0.2, WN, 0.01);
  const gardenT = canvasTex(2048, 1316, (x, W, H) => { const v = (y) => (3.55 - y) / 4.5 * H;
    const sky = x.createLinearGradient(0, 0, 0, v(1.4)); sky.addColorStop(0, '#2a8af0'); sky.addColorStop(1, '#bfe6ff'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffffff'; for (const [cx, cy, s] of [[420, 180, 60], [1200, 140, 80], [1700, 260, 55]]) for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + k * s * 0.7, cy + Math.sin(k * 2) * 14, s * (0.7 + (k % 2) * 0.35), 0, 7); x.fill(); }
    // neighbour roofs and trees
    x.fillStyle = '#c8604a'; x.beginPath(); x.moveTo(300, v(1.75)); x.lineTo(560, v(2.2)); x.lineTo(820, v(1.75)); x.fill(); x.fillStyle = '#f4e4c8'; x.fillRect(340, v(1.75), 440, 120);
    for (const [tx, ty, s, c] of [[1100, v(1.9), 170, '#3aa84a'], [1300, v(1.8), 130, '#4ac85a'], [1800, v(2.0), 190, '#2f9a40'], [140, v(1.8), 140, '#4ac85a']]) { x.fillStyle = '#7a5a3a'; x.fillRect(tx - 16, ty, 32, v(1.0) - ty); x.fillStyle = c; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(tx + Math.cos(k) * s * 0.5, ty - s * 0.4 + Math.sin(k * 1.7) * s * 0.3, s * 0.55, 0, 7); x.fill(); } }
    // fence
    for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? '#c8905a' : '#b88050'; x.fillRect(i * 54, v(1.45), 52, v(0.95) - v(1.45)); } x.fillStyle = '#9a6a3a'; x.fillRect(0, v(1.3), W, 12); x.fillRect(0, v(1.05), W, 12);
    // lawn, flower bed, swing
    const lawn = x.createLinearGradient(0, v(1.0), 0, H); lawn.addColorStop(0, '#5ad84a'); lawn.addColorStop(1, '#3aa83a'); x.fillStyle = lawn; x.fillRect(0, v(1.0), W, H); x.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 12; i++) x.fillRect(i * 180, v(1.0), 90, H);
    const r = rng(8); for (let i = 0; i < 90; i++) { const fx = r() * W, fy = v(1.0) + r() * 60; x.fillStyle = ['#ff4a8a', '#ffe14a', '#ffffff', '#ff8a2a', '#b46cff'][i % 5]; x.beginPath(); x.arc(fx, fy, 9 + r() * 6, 0, 7); x.fill(); }
    x.strokeStyle = '#ff4a4a'; x.lineWidth = 16; x.beginPath(); x.moveTo(900, v(0.6)); x.lineTo(1000, v(1.7)); x.lineTo(1100, v(0.6)); x.moveTo(1300, v(0.6)); x.lineTo(1200, v(1.7)); x.lineTo(1100, v(0.6)); x.stroke(); x.beginPath(); x.moveTo(990, v(1.7)); x.lineTo(1210, v(1.7)); x.stroke();
    x.strokeStyle = '#3a3a3a'; x.lineWidth = 5; x.beginPath(); x.moveTo(1060, v(1.7)); x.lineTo(1060, v(0.95)); x.moveTo(1140, v(1.7)); x.lineTo(1140, v(0.95)); x.stroke(); x.fillStyle = '#3a8aff'; x.fillRect(1050, v(0.95), 100, 18);
    const sun = x.createRadialGradient(W * 0.85, 80, 10, W * 0.85, 80, 300); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(1, 'rgba(255,250,220,0)'); x.fillStyle = sun; x.fillRect(0, 0, W, 600); });
  const gd = plane(7, 4.5, new THREE.MeshBasicMaterial({ map: gardenT }), 2.3, 1.3, -4.6, g); gd.userData.noInk = true;
  pointLight(set, '#fff2d8', 2.6, 5.0, 2.3, 1.4, -2.4, g, 'fixed');   // sunlight pouring in through the window
  cyl(0.012, 0.012, 1.9, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 2.3, 2.42, -2.92, g, 8).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const c = curtain(g, 2.3 + s * 0.82, -2.9, 0, 0.42, 2.3, '#ff7a6a', s + 4); c.geometry.translate(0, -1.15, 0); c.position.y = 2.42; }
  radiator(g, 2.3, -2.93, 0, 1.0, 0.45);
  snakePlant(g, 2.75, -2.15, 1.0, '#3ab8c8', 13);
  // ---- family photos above the sofa (cartoon portraits with pearly faces)
  const fam = (bg, people) => (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(W * 0.8, H * 0.2, W * 0.15, 0, 7); x.fill();
    people.forEach(([px, s, coat, hair], i) => { const cx = W * px, cy = H * (0.95 - s * 0.35); x.fillStyle = coat; x.beginPath(); x.ellipse(cx, H * 1.02, W * 0.13 * s, H * 0.32 * s, 0, 0, 7); x.fill();
      x.fillStyle = hair; x.beginPath(); x.ellipse(cx, cy - H * 0.04 * s, W * 0.1 * s, H * 0.09 * s, 0, 0, 7); x.fill(); x.fillStyle = '#fbf8f2'; x.beginPath(); x.ellipse(cx, cy, W * 0.095 * s, H * 0.085 * s, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 3; x.stroke();
      x.fillStyle = '#1a1316'; for (const sx of [-1, 1]) { x.beginPath(); x.arc(cx + sx * W * 0.03 * s, cy, 3, 0, 7); x.fill(); } x.beginPath(); x.arc(cx, cy + H * 0.02 * s, W * 0.03 * s, 0.2, Math.PI - 0.2); x.stroke(); }); };
  const frames = [[-0.85, 1.55, 0.5, 0.38, '#f2d27a', fam('#5ab8ff', [[0.3, 1, '#ff5a7a', '#6a4426'], [0.55, 1.05, '#3a6ad8', '#2a1a14'], [0.78, 0.7, '#ffd21a', '#c89a5a']])],
    [-0.25, 1.75, 0.36, 0.46, '#1a1a22', fam('#ff8ab0', [[0.5, 1.5, '#3cc23a', '#c89a5a']])], [0.3, 1.55, 0.56, 0.4, '#f6f4ee', fam('#7ad86a', [[0.25, 0.9, '#ff8a2a', '#6a4426'], [0.5, 0.7, '#9a5ad8', '#c89a5a'], [0.75, 0.9, '#3ab8c8', '#2a1a14']])],
    [0.95, 1.72, 0.34, 0.34, '#f2d27a', fam('#ffc83a', [[0.5, 1.4, '#ff4a4a', '#6a4426']])], [0.3, 2.08, 0.3, 0.22, '#1a1a22', (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#ff5a7a'; x.font = '800 60px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HOME', W / 2, H / 2); }]];
  for (const [x, y, w, h, fc, d] of frames) poster(g, x, y, -2.985, 0, w, h, d, fc);
  // ---- bookshelf (back-left corner) and a floor lamp
  const BK = new THREE.Group(); BK.position.set(-2.55, 0, -2.82); g.add(BK); box(0.8, 1.9, 0.34, unitM, 0, 0.95, 0, BK, 0.012); box(0.74, 1.82, 0.02, std('#5cc4b4', { roughness: 0.6 }), 0, 0.95, -0.15, BK, 0);
  for (let k = 0; k < 5; k++) { box(0.74, 0.025, 0.3, unitM, 0, 0.06 + k * 0.42, 0.01, BK, 0.004); if (k < 4) books(BK, k % 2 ? -0.12 : 0.1, 0.075 + k * 0.42, 0.03, 0, k % 2 ? 0.45 : 0.5, 70 + k); }
  figure(BK, 0.26, 0.075 + 0.42, 0.03, '#ff8a2a', '#f6f2ec', null, 1.3); mug(BK, -0.28, 0.075 + 0.42 * 2, 0.03, '#ffd21a'); snakePlant(BK, 0.15, 0.03, 0.45, '#ff7a5a', 14).position.y = 1.9;
  const FL = new THREE.Group(); FL.position.set(-1.95, 0, -2.62); g.add(FL); cyl(0.15, 0.17, 0.03, std('#2a2a30', { metalness: 0.5, roughness: 0.3 }), 0, 0.015, 0, FL, 22); cyl(0.012, 0.012, 1.5, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 0, 0.75, 0, FL, 8);
  const lsT = canvasTex(256, 64, (x, W, H) => { x.fillStyle = '#fff4dc'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffd25a'; x.fillRect(0, H - 8, W, 8); x.fillRect(0, 0, W, 6); });
  const lsh = new THREE.MeshStandardMaterial({ color: '#fff4dc', map: lsT, emissive: '#ffe8b0', emissiveIntensity: 0.9, roughness: 0.8, side: THREE.DoubleSide }); lsh.userData.glowK = 0.9; GLOWS.push(lsh);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.28, 28, 1, true), lsh), 0, 1.55, 0, FL).castShadow = false; pointLight(set, '#ffd8a0', 1.0, 2.5, 0.3, 1.2, 0.3, FL, 'lamp');
  // ---- ceiling pendant over the coffee table
  cyl(0.006, 0.006, 0.45, std('#2a2a30'), 0, Ht - 0.225, -0.9, g, 6); const pend = new THREE.MeshStandardMaterial({ color: '#3ab8c8', roughness: 0.4, side: THREE.DoubleSide });
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.24, 28, 1, true), pend), 0, Ht - 0.55, -0.9, g); noInk(sph(0.06, glowMat('#fff6e0', 2), 0, Ht - 0.62, -0.9, g, 14, 10)).castShadow = false;
  pointLight(set, '#fff0d8', 1.2, 3.5, 0, 1.55, -0.9, g, 'lamp');
  // ---- right wall: clock and a big print; kitchen doorway with architrave
  const CK = new THREE.Group(); CK.position.set(2.985, 1.95, -1.25); CK.rotation.y = -Math.PI / 2; g.add(CK); cyl(0.2, 0.2, 0.04, std('#ff7a5a', { roughness: 0.4 }), 0, 0, 0, CK, 32).rotation.x = Math.PI / 2;
  plane(0.34, 0.34, std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#fffdf6'; x.beginPath(); x.arc(W / 2, H / 2, W / 2, 0, 7); x.fill(); x.fillStyle = '#1a1a22'; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.fillText(String(i), W / 2 + Math.cos(a) * 100, H / 2 + Math.sin(a) * 100); }
    x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#1a1a22'; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 40, H / 2 - 40); x.moveTo(W / 2, H / 2); x.lineTo(W / 2, H / 2 - 85); x.stroke(); }), transparent: true, roughness: 0.4 }), 0, 0, 0.022, CK).userData.noInk = true;
  poster(g, 2.985, 1.45, -2.25, -Math.PI / 2, 0.6, 0.8, (x, W, H) => { x.fillStyle = '#fff2d0'; x.fillRect(0, 0, W, H); const c = ['#ff7a5a', '#ffd25a', '#3ab8c8', '#5cc48a']; for (let i = 0; i < 4; i++) { x.fillStyle = c[i]; x.beginPath(); x.arc(W / 2, H * 0.55, 200 - i * 45, Math.PI, 0); x.fill(); } x.fillStyle = '#3a2a22'; x.font = '800 44px Poppins'; x.textAlign = 'center'; x.fillText('HELLO SUNSHINE', W / 2, H - 70); }, '#fbfaf6');
  for (const z of [0.16, 1.24]) box(0.03, 2.1, 0.08, white, 2.985, 1.05, z, g, 0.008); box(0.03, 0.08, 1.16, white, 2.985, 2.09, 0.7, g, 0.008);
  // kitchen glimpse beyond the doorway (x 3.2..5.2, z -0.8..2.2)
  const KT = new THREE.Group(); g.add(KT);
  tbox(2.0, 0.2, 3.0, T.kfloor, 0.6, 4.2, -0.1, 0.7, KT, { roughness: 0.4 }); tbox(0.2, 2.8, 3.0, T.kwall, 2, 5.3, 1.3, 0.7, KT); tbox(2.0, 2.8, 0.2, T.kwall, 2, 4.2, 1.3, -0.9, KT); tbox(2.0, 2.8, 0.2, T.kwall, 2, 4.2, 1.3, 2.3, KT); tbox(2.0, 0.2, 3.0, T.ceil, 2, 4.2, 2.7, 0.7, KT);
  const unitK = std('#8ad0c8', { roughness: 0.4 }), worktop = std('#f6f2ea', { roughness: 0.3 });
  box(0.6, 0.86, 2.6, unitK, 4.9, 0.43, 0.7, KT, 0.01); for (let i = 0; i < 4; i++) { box(0.012, 0.7, 0.6, std(shade('#8ad0c8', 0.92), { roughness: 0.4 }), 4.595, 0.45, -0.25 + i * 0.64, KT, 0.006); box(0.02, 0.02, 0.14, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 4.58, 0.72, -0.25 + i * 0.64, KT, 0.006); }
  box(0.64, 0.04, 2.64, worktop, 4.88, 0.88, 0.7, KT, 0.008); tbox(0.02, 0.55, 2.6, T.ktile, 0.6, 5.19, 1.18, 0.7, KT, { roughness: 0.25 });
  box(0.35, 0.7, 2.6, unitK, 5.02, 1.85, 0.7, KT, 0.01); for (let i = 0; i < 4; i++) box(0.012, 0.62, 0.6, std(shade('#8ad0c8', 0.92)), 4.84, 1.85, -0.25 + i * 0.64, KT, 0.006);
  const kettle = new THREE.Group(); kettle.position.set(4.8, 0.9, 0.3); KT.add(kettle); cyl(0.08, 0.09, 0.2, std('#ff5a5a', { roughness: 0.3, metalness: 0.2 }), 0, 0.1, 0, kettle, 18); add(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), std('#2a2a30')), 0, 0.2, 0, kettle).rotation.y = Math.PI / 2;
  box(0.18, 0.16, 0.26, std('#f4f4f6', { metalness: 0.4, roughness: 0.3 }), 4.85, 0.98, 1.0, KT, 0.03); snakePlant(KT, 4.85, 1.5, 0.4, '#ffd25a', 15).position.y = 0.9;
  box(0.7, 1.85, 0.66, std('#f4f4f6', { roughness: 0.3 }), 4.9, 0.925, 2.1 - 0.35, KT, 0.03); box(0.02, 0.5, 0.03, std('#c8ccd4', { metalness: 0.8 }), 4.53, 1.2, 1.5, KT, 0.006);
  for (const [c, y] of [['#ff5a7a', 1.5], ['#ffd25a', 1.35], ['#3a8aff', 1.62]]) box(0.01, 0.07, 0.07, std(c), 4.555, y, 1.75 + (y - 1.5), KT, 0.003);   // fridge magnets
  pointLight(set, '#fff0d8', 2.4, 5, 4.2, 2.3, 0.7, KT, 'lamp');
  // ---- general lighting: warm fill from the open front, cool bounce
  pointLight(set, '#fff4e4', 1.8, 7.0, 0, 1.6, 1.6, g, 'fixed');
  pointLight(set, '#ffe8d0', 1.2, 4, -2.3, 1.8, 0.8, g, 'fixed');
  ink(g, 0.009);
  U.anchors = { seats: U.seats, coffeeTableTop: [0, 0.42, -0.9], tvScreen: [-2.92, 1.35, -0.3], tablet: [-0.08, 0.448, -0.74], window: [2.3, 1.52, -3.0], kitchenDoor: [3.0, 0, 0.7], playMat: [1.45, 0.016, 0.4] };
  return g; }
