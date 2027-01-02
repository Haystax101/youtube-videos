// Set for dark story 024 "Slot phone" (007/017 sticky family; reskinned from 017-exam-bomb-hoax/sets_net.js): the CASINO
// SURVEILLANCE ROOM in St. Louis where security spotted the tell on CCTV (buildCCTV = buildRoom). The video wall U.wall is drawn
// per frame with drawFeeds (a 6 x 4 grid of casino feeds; hero = true turns the middle panel column into THE TELL feed).
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 / 014 / 015 / 016) ----------------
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
function liveScreen(w, h, cw, chh, draw, lit = false) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mat = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.userData.noInk = true; mesh.userData.noCheck = true; mesh.receiveShadow = lit;
  return { canvas, ctx, tex, mesh, draw }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const fitText = (x, t, maxW, fs, wt = 800) => { x.font = `${wt} ${fs}px Poppins`; while (x.measureText(t).width > maxW && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px Poppins`; } return fs; };
const ctext = (x, t, cx, cy, maxW, fs, col, wt = 800) => { x.fillStyle = col; fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const star = (x, cx, cy, R, r0 = 0.45, col = '#ffc81e') => { x.fillStyle = col; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr2 = q % 2 ? R * r0 : R; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.closePath(); x.fill(); };

const CRIM = '#b81f3a', GOLD = '#f4b81e', NAVY = '#16264e', clamp01 = (v) => Math.max(0, Math.min(1, v));
const sstep = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------------- CCTV feed art (casino surveillance) ----------------
// The video wall is 3 x 2 physical panels (bezels at canvas x 640 / 1280 and y 540). The feed grid is 6 x 4 tiles of 320 x 270,
// so every bezel falls between tiles. With hero = true the middle panel column (x 640..1280, the full height) becomes ONE big
// feed (portrait 640 x 1080, so a portrait insert fills the frame with it); its text stays clear of the y 540 bezel.
const MONO = '"DejaVu Sans Mono", monospace';
const in1920 = (x, W, H, fn) => { x.save(); const k = W / 1920; x.scale(k, H / 1080); fn(); x.restore(); };
const tc = (s) => { const v = Math.floor(s); return `02:${String(14 + Math.floor(v / 60) % 60).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; };
const label = (x, s, X, Y, px = 22, bg = 'rgba(0,0,0,.62)', col = '#ffffff') => { x.font = `700 ${px}px ${MONO}`; const w = x.measureText(s).width; x.fillStyle = bg; x.fillRect(X, Y, w + px * 0.7, px * 1.35); x.fillStyle = col; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(s, X + px * 0.35, Y + px * 0.7); };
// a person seen from above: shoulders, head with hair (top-down CCTV)
function topPerson(x, cx, cy, s, coat, hair = '#3a2416', ang = 0) { x.save(); x.translate(cx, cy); x.rotate(ang); x.fillStyle = coat; x.beginPath(); x.ellipse(0, 0, 15 * s, 9 * s, 0, 0, 7); x.fill();
  x.fillStyle = '#f2d2b8'; x.beginPath(); x.arc(0, -1 * s, 6.5 * s, 0, 7); x.fill(); x.fillStyle = hair; x.beginPath(); x.arc(0, 1 * s, 6.5 * s, 0, Math.PI); x.fill(); x.restore(); }
const COATS = ['#e8302a', '#2a6ad8', '#f4f2ee', '#ffd23a', '#2ab84a', '#8a3ad8', '#1a1b22', '#ff7a2a'];
// one tile's scene in box X, Y, w, h. kind: 0 slot rows, 1 cashier cage, 2 table games, 3 entrance, 4 slot carousel
function feedScene(x, kind, X, Y, w, h, seed, t) { const r = rng(seed); x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X, Y); const s = w / 320;
  const carpet = (a, b) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let j = 0; j < 12; j++) for (let i = 0; i < 14; i++) if ((i + j) % 2) { x.beginPath(); x.arc(i * 26 * s + 13 * s, j * 26 * s + 13 * s, 6 * s, 0, 7); x.fill(); } };
  if (kind === 0 || kind === 4) { carpet(kind ? '#5a1a4a' : '#6a1a2a', kind ? '#7a2a6a' : '#8a2a3a');
    // rows of machines from above (cabinet tops lit), stools, players
    for (let row = 0; row < 2; row++) { const yy = (row ? 165 : 40) * s; x.fillStyle = '#1a1b22'; x.fillRect(14 * s, yy, 292 * s, 44 * s);
      for (let i = 0; i < 8; i++) { const mx = 18 * s + i * 36 * s; x.fillStyle = ['#ffd23a', '#3ad8ff', '#ff5ac8', '#4aff8a'][(i + row + seed) % 4]; x.fillRect(mx, yy + 4 * s, 30 * s, 16 * s); x.fillStyle = '#c8202a'; x.fillRect(mx, yy + 22 * s, 30 * s, 18 * s);
        const sy = yy + (row ? -18 : 62) * s; x.fillStyle = '#2a2a34'; x.beginPath(); x.arc(mx + 15 * s, sy, 9 * s, 0, 7); x.fill(); if (r() < 0.45) topPerson(x, mx + 15 * s, sy + (row ? -4 : 4) * s, s * 1.05, COATS[Math.floor(r() * COATS.length)], ['#3a2416', '#e8c070', '#1a1a1a'][Math.floor(r() * 3)], row ? Math.PI : 0); } }
    for (let i = 0; i < 2; i++) topPerson(x, (60 + ((t * 18 + i * 160 + seed * 40) % 260)) * s, 136 * s, s, COATS[(seed + i) % COATS.length], '#2a1a14', Math.PI / 2); }
  else if (kind === 1) { x.fillStyle = '#c8b898'; x.fillRect(0, 0, w, h); x.fillStyle = '#b8a888'; for (let i = 0; i < 10; i++) x.fillRect(0, i * 28 * s, w, 2 * s);
    // the cage: a counter, bars, a cashier with stacks of money, a queue
    x.fillStyle = '#3a2a1a'; x.fillRect(0, 0, w, 110 * s); x.fillStyle = '#2a8a4a'; for (let i = 0; i < 6; i++) x.fillRect(30 * s + i * 42 * s, 30 * s, 30 * s, 16 * s); x.fillStyle = '#ffd23a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(70 * s + i * 60 * s, 70 * s, 9 * s, 0, 7); x.fill(); }
    topPerson(x, 160 * s, 88 * s, s * 1.2, '#1a1b22', '#e8c070', Math.PI); x.fillStyle = '#e8e4d8'; x.fillRect(0, 110 * s, w, 22 * s); x.strokeStyle = '#d8b04a'; x.lineWidth = 4 * s; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * 28 * s, 0); x.lineTo(i * 28 * s, 110 * s); x.stroke(); }
    for (let i = 0; i < 3; i++) topPerson(x, 160 * s + (i - 1) * 8 * s, 160 * s + i * 34 * s, s * 1.1, COATS[(seed + i * 3) % COATS.length], '#3a2416', 0);
    x.fillStyle = '#c8202a'; x.fillRect(40 * s, 230 * s, 240 * s, 6 * s); }
  else if (kind === 2) { carpet('#1a2a5a', '#2a3a7a');
    for (let k = 0; k < 2; k++) { const cx = (k ? 230 : 90) * s, cy = 135 * s; x.fillStyle = '#6a3a1a'; x.beginPath(); x.ellipse(cx, cy, 70 * s, 92 * s, 0, 0, 7); x.fill(); x.fillStyle = '#1a8a4a'; x.beginPath(); x.ellipse(cx, cy, 60 * s, 82 * s, 0, 0, 7); x.fill();
      x.strokeStyle = '#ffd23a'; x.lineWidth = 2 * s; x.beginPath(); x.ellipse(cx, cy, 40 * s, 60 * s, 0, 0, 7); x.stroke();
      for (let i = 0; i < 6; i++) { x.fillStyle = ['#e8302a', '#2a6ad8', '#f4f2ee', '#1a1b22'][i % 4]; x.beginPath(); x.arc(cx + Math.cos(i) * 26 * s, cy + Math.sin(i * 1.7) * 40 * s, 6 * s, 0, 7); x.fill(); }
      topPerson(x, cx - 74 * s, cy, s * 1.1, '#f4f2ee', '#1a1a1a', -Math.PI / 2); for (let i = 0; i < 4; i++) { const a = -1.0 + i * 0.66; if (r() < 0.8) topPerson(x, cx + Math.cos(a) * 78 * s, cy + Math.sin(a) * 96 * s, s * 1.05, COATS[Math.floor(r() * 8)], '#3a2416', a + Math.PI / 2); } } }
  else { x.fillStyle = '#d8ccb8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8bca8'; for (let j = 0; j < 10; j++) for (let i = 0; i < 12; i++) if ((i + j) % 2) x.fillRect(i * 28 * s, j * 28 * s, 28 * s, 28 * s);
    x.fillStyle = '#c8202a'; x.fillRect(110 * s, 0, 100 * s, h); x.fillStyle = '#ffd23a'; x.fillRect(106 * s, 0, 4 * s, h); x.fillRect(210 * s, 0, 4 * s, h);
    x.fillStyle = '#7a8aa8'; x.fillRect(0, 0, w, 26 * s); x.fillStyle = '#cfe4ff'; for (let i = 0; i < 4; i++) x.fillRect(20 * s + i * 76 * s, 4 * s, 64 * s, 18 * s);
    for (let i = 0; i < 4; i++) topPerson(x, (130 + (i % 2) * 50) * s, ((40 + i * 60 + t * 22 + seed * 30) % 280) * s, s * 1.1, COATS[(seed + i * 2) % 8], '#3a2416', Math.PI);
    x.fillStyle = '#2a8a4a'; x.beginPath(); x.arc(40 * s, 220 * s, 22 * s, 0, 7); x.fill(); x.beginPath(); x.arc(280 * s, 220 * s, 22 * s, 0, 7); x.fill(); }
  // CCTV grade: cool cast, static scanlines, vignette
  x.fillStyle = 'rgba(40,90,140,.14)'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < h; i += 4 * s) x.fillRect(0, i, w, 1.5 * s);
  const vg = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = vg; x.fillRect(0, 0, w, h);
  x.restore(); }
// the HERO feed (portrait, box X, Y, w, h, laid out in 640 x 1080): from high behind the player, a slot machine's front
// (topper, reels, the button deck), the player seated below with a phone low in the left hand and the right index finger
// frozen just above SPIN. The button and finger sit above the y 540 bezel; red highlight circle; THE TELL label at the top.
// k 0..1 zooms in on the finger.
function heroFeed(x, X, Y, w, h, t, k) { const s = w / 640; x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.translate(X, Y); x.scale(s, s);
  const FX = 392, FY = 432, zoom = 1 + k * 1.3, TX = FX + (320 - FX) * k, TY = FY + (470 - FY) * k; x.save(); x.translate(TX, TY); x.scale(zoom, zoom); x.translate(-FX, -FY);
  // bright casino carpet
  x.fillStyle = '#8a1e5a'; x.fillRect(-400, -400, 1440, 1880); for (let j = 0; j < 40; j++) for (let i = 0; i < 30; i++) { const cx = -400 + i * 44 + (j % 2) * 22, cy = -400 + j * 44; x.fillStyle = (i + j) % 3 ? '#b02a6a' : '#ffb21a'; x.beginPath(); x.arc(cx, cy, (i + j) % 3 ? 9 : 5, 0, 7); x.fill(); }
  // three machine fronts in a row (ours in the middle), seen from above and behind the player
  const cab = (cx, col, glow, title, main) => { const L = cx - 150, R = cx + 150;
    x.fillStyle = '#121218'; x.fillRect(L - 14, 170, 328, 420); x.fillStyle = col; x.fillRect(L, 180, 300, 400);
    const tg = x.createLinearGradient(0, 190, 0, 270); tg.addColorStop(0, '#fff6c0'); tg.addColorStop(1, glow); x.fillStyle = tg; x.fillRect(L + 16, 192, 268, 74);
    x.fillStyle = '#c8101e'; x.font = '800 50px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(title, cx, 232);
    x.fillStyle = '#1a1a22'; x.fillRect(L + 22, 282, 256, 124); x.fillStyle = '#fbf6e8'; x.fillRect(L + 30, 290, 240, 108);
    for (let i = 0; i < 3; i++) reelSym(x, ['7', 'BAR', 'cherry'][(i + (main ? 0 : 1)) % 3], L + 70 + i * 80, 344, 62); x.strokeStyle = '#ff2a2a'; x.lineWidth = 4; x.beginPath(); x.moveTo(L + 30, 344); x.lineTo(R - 30, 344); x.stroke();
    x.fillStyle = '#2a2a34'; x.fillRect(L - 6, 414, 312, 86); x.fillStyle = '#ffd23a'; x.fillRect(L - 6, 410, 312, 6);
    x.fillStyle = '#2a7aff'; x.fillRect(L + 26, 440, 60, 32); x.fillStyle = '#ffc21e'; x.fillRect(L + 98, 440, 60, 32);
    x.fillStyle = '#16a84a'; x.beginPath(); x.ellipse(cx + 76, 460, 50, 24, 0, 0, 7); x.fill(); x.fillStyle = '#6affa0'; x.beginPath(); x.ellipse(cx + 76, 454, 34, 13, 0, 0, 7); x.fill();
    x.fillStyle = '#c8ccd4'; x.fillRect(L + 60, 520, 180, 34); x.fillStyle = '#5a5e6a'; x.fillRect(L + 74, 528, 152, 18); };
  cab(-20, '#1e4ad0', '#5ac8ff', 'STAR 7', false); cab(636, '#d89a1a', '#ff6a8a', 'CHERRY', false); cab(316, '#d01a26', '#ffe27a', 'LUCKY 7', true);
  // a neighbour player (left, seen from above)
  topPerson(x, 0, 700, 4.2, '#2ab84a', '#e8c070', 0);
  // the stool and our seated player from behind and above
  x.fillStyle = '#1a1b22'; x.beginPath(); x.arc(330, 800, 96, 0, 7); x.fill(); x.fillStyle = '#d8b04a'; x.beginPath(); x.arc(330, 800, 80, 0, 7); x.fill();
  x.fillStyle = '#2a4a9a'; x.beginPath(); x.moveTo(215, 980); x.quadraticCurveTo(195, 740, 250, 690); x.lineTo(410, 690); x.quadraticCurveTo(470, 740, 450, 980); x.closePath(); x.fill();
  x.fillStyle = '#3a5ab0'; x.beginPath(); x.ellipse(330, 696, 128, 50, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(326, 700, 8, 270);
  x.fillStyle = '#f2c8a8'; x.beginPath(); x.ellipse(330, 664, 26, 18, 0, 0, 7); x.fill();   // neck
  x.fillStyle = '#4a2a16'; x.beginPath(); x.ellipse(330, 630, 58, 54, 0, 0, 7); x.fill(); x.fillStyle = '#6a3a1e'; x.beginPath(); x.ellipse(318, 612, 30, 22, -0.4, 0, 7); x.fill();   // the top of his head (hair)
  for (const sx of [-1, 1]) { x.fillStyle = '#f2c8a8'; x.beginPath(); x.ellipse(330 + sx * 58, 640, 9, 15, 0, 0, 7); x.fill(); }
  // left arm down to the phone held low (screen glowing: he is filming the reels)
  x.strokeStyle = '#2a4a9a'; x.lineCap = 'round'; x.lineWidth = 48; x.beginPath(); x.moveTo(230, 720); x.quadraticCurveTo(170, 690, 200, 610); x.stroke();
  x.save(); x.translate(214, 586); x.rotate(-0.35); x.fillStyle = '#0e0f14'; x.fillRect(-30, -52, 60, 104); x.fillStyle = '#7ad8ff'; x.fillRect(-24, -45, 48, 88); x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(14, -34, 5, 0, 7); x.fill(); x.restore();
  x.fillStyle = '#f2c8a8'; x.beginPath(); x.arc(232, 624, 20, 0, 7); x.fill();
  // right arm up to the deck; the index finger out and FROZEN just above SPIN (a gap of air, its shadow on the button)
  x.strokeStyle = '#2a4a9a'; x.lineWidth = 48; x.beginPath(); x.moveTo(430, 712); x.quadraticCurveTo(450, 580, FX + 26, 512); x.stroke();
  x.fillStyle = '#f2c8a8'; x.beginPath(); x.ellipse(FX + 20, 492, 34, 27, -0.4, 0, 7); x.fill(); x.strokeStyle = '#f2c8a8'; x.lineWidth = 17; x.beginPath(); x.moveTo(FX + 6, 476); x.lineTo(FX, FY + 2); x.stroke(); x.lineCap = 'butt';
  x.strokeStyle = '#c89a80'; x.lineWidth = 3; x.beginPath(); x.moveTo(FX + 20, 470); x.lineTo(FX + 34, 478); x.stroke();
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(FX - 6, 462, 13, 6, 0, 0, 7); x.fill();
  x.restore();
  // CCTV grade first, then the overlays on top of it
  x.fillStyle = 'rgba(40,90,140,.1)'; x.fillRect(0, 0, 640, 1080); x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 1080; i += 4) x.fillRect(0, i, 640, 1.5);
  // the red highlight circle on the finger + button (screen space so it stays crisp when zoomed) and a leader to the label
  const cx = TX - 2 * zoom, cy = TY + 14 * zoom, R = 62 * zoom; x.save(); x.shadowColor = 'rgba(255,30,30,.95)'; x.shadowBlur = 26; x.strokeStyle = '#ff2a2a'; x.lineWidth = 10; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.restore();
  x.strokeStyle = '#ff2a2a'; x.lineWidth = 7; x.beginPath(); x.moveTo(cx - R * 0.6, cy - R * 0.8); x.lineTo(320, 176); x.stroke();
  x.fillStyle = '#e8141e'; x.fillRect(130, 88, 380, 92); x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.strokeRect(130, 88, 380, 92); x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE TELL', 320, 136);
  label(x, 'CAM 14', 22, 20, 36); const a = 0.75 + 0.25 * Math.sin(t * 3); x.fillStyle = `rgba(255,40,50,${a})`; x.beginPath(); x.arc(600, 44, 16, 0, 7); x.fill(); label(x, 'REC', 512, 26, 30, 'rgba(0,0,0,0)');
  label(x, tc(t), 22, 1012, 38); label(x, 'ST. LOUIS', 410, 1012, 34);
  x.restore(); }
function reelSym(x, kind, cx, cy, u) { x.save(); x.translate(cx, cy); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (kind === '7') { x.font = `800 ${u}px Poppins`; x.fillStyle = '#e8141e'; x.fillText('7', 0, 2); }
  else if (kind === 'BAR') { x.fillStyle = '#14141a'; x.fillRect(-u * 0.5, -u * 0.2, u, u * 0.4); x.fillStyle = '#ffffff'; x.font = `800 ${u * 0.3}px Poppins`; x.fillText('BAR', 0, 1); }
  else { x.fillStyle = '#c8101e'; x.beginPath(); x.arc(-u * 0.15, u * 0.12, u * 0.18, 0, 7); x.arc(u * 0.18, u * 0.16, u * 0.18, 0, 7); x.fill(); x.strokeStyle = '#2a8a2a'; x.lineWidth = u * 0.06; x.beginPath(); x.moveTo(-u * 0.15, 0); x.lineTo(u * 0.1, -u * 0.35); x.lineTo(u * 0.18, 0); x.stroke(); }
  x.restore(); }
// ---- VIDEO WALL: drawFeeds(x, W, H, { t, hero, k, focus })
//   t seconds (timecodes, walkers drift; no flicker), hero: the middle panel column becomes the big THE TELL feed (k 0..1 zooms in),
//   focus: index 0..23 of a tile ringed in red when hero is false (default 14 = CAM 14, the player's machine).
export function drawFeeds(x, W, H, o = {}) { const t = o.t ?? 0, hero = !!o.hero, k = Math.max(0, Math.min(1, o.k ?? 0)), focus = o.focus ?? 14;
  x.fillStyle = '#05070c'; x.fillRect(0, 0, W, H);
  in1920(x, W, H, () => {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const i = r * 6 + c; if (hero && (c === 2 || c === 3)) continue; const X = c * 320, Y = r * 270;
      feedScene(x, [0, 2, 1, 0, 3, 4, 2, 0][(i * 5 + 3) % 8], X + 3, Y + 3, 314, 264, 100 + i, t);
      label(x, `CAM ${String(i + 1).padStart(2, '0')}`, X + 12, Y + 14, 24); label(x, tc(t + i * 0.37), X + 150, Y + 228, 22);
      if (!hero && i === focus - 1) { x.strokeStyle = '#ff2a2a'; x.lineWidth = 8; x.strokeRect(X + 6, Y + 6, 308, 258); } }
    if (hero) heroFeed(x, 643, 3, 634, 1074, t, k);
  }); }
// ---- operator desk monitors (800 x 500): a 2 x 2 grid of feeds; i picks the cameras; hero = true shows the big feed instead
export function drawDesk(x, W, H, o = {}) { const t = o.t ?? 0, i0 = (o.i ?? 0) * 4; x.fillStyle = '#05070c'; x.fillRect(0, 0, W, H);
  if (o.hero) { heroFeed(x, (W - H * 0.593) / 2, 0, H * 0.593, H, t, o.k ?? 0); return; }
  const w = W / 2, h = H / 2; for (let j = 0; j < 4; j++) { const X = (j % 2) * w, Y = Math.floor(j / 2) * h; feedScene(x, (i0 + j * 3) % 5, X + 2, Y + 2, w - 4, h - 4, 200 + i0 + j, t);
    x.save(); x.scale(w / 320, h / 270); label(x, `CAM ${String(i0 + j + 1).padStart(2, '0')}`, (X + 8) * 320 / w, (Y + 8) * 270 / h, 24); x.restore(); } }
// ---------------- reusable props ----------------
// low-backed task chair (faces +z at ry 0; seat top 0.48; back top 0.86)
function lowChair(p, x, z, ry, col = '#e8453a') { const g = grp(p, x, 0, z, ry), m = std(col, { roughness: 0.6 }), blk = std('#22242c', { roughness: 0.4, metalness: 0.3 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, leg = box(0.3, 0.04, 0.05, blk, Math.cos(a) * 0.15, 0.09, Math.sin(a) * 0.15, g, 0.012); leg.rotation.y = -a; sph(0.03, blk, Math.cos(a) * 0.29, 0.035, Math.sin(a) * 0.29, g, 10, 8); }
  cyl(0.035, 0.035, 0.12, blk, 0, 0.14, 0, g, 12); cyl(0.025, 0.025, 0.22, chrome, 0, 0.3, 0, g, 12); box(0.24, 0.04, 0.24, blk, 0, 0.405, 0, g, 0.01);
  box(0.5, 0.075, 0.48, m, 0, 0.443, 0.02, g, 0.035); box(0.05, 0.2, 0.035, blk, 0, 0.56, -0.24, g, 0.01);
  const bk = box(0.46, 0.24, 0.07, m, 0, 0.74, -0.27, g, 0.04); bk.rotation.x = -0.12; box(0.36, 0.06, 0.02, std(shade(col, 0.78), { roughness: 0.7 }), 0, 0.7, -0.23, g, 0.008);
  for (const s of [-1, 1]) { box(0.04, 0.16, 0.04, blk, s * 0.24, 0.55, 0.02, g, 0.01); box(0.06, 0.03, 0.26, blk, s * 0.24, 0.64, 0.04, g, 0.012); }
  return g; }
function mug(p, x, y, z, col = '#ffffff', ry = 0) { const g = grp(p, x, y, z, ry), m = std(col, { roughness: 0.3 }); cyl(0.042, 0.038, 0.1, m, 0, 0.05, 0, g, 18); cyl(0.036, 0.036, 0.005, std('#4a2a14', { roughness: 0.2 }), 0, 0.092, 0, g, 16).userData.noInk = true;
  add(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 14), m), 0.045, 0.05, 0, g); return g; }
function papers(p, x, y, z, ry, n = 4, seed = 1, draw = null) { const g = grp(p, x, y, z, ry), r = rng(seed), pm = std('#fbfbf6', { roughness: 0.85 });
  for (let i = 0; i < n; i++) { const s = box(0.21, 0.003, 0.297, pm, (r() - 0.5) * 0.03, 0.002 + i * 0.004, (r() - 0.5) * 0.03, g, 0); s.rotation.y = (r() - 0.5) * 0.25; s.userData.noInk = true; }
  const top = plane(0.2, 0.28, std('#ffffff', { map: canvasTex(210, 297, draw || ((c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d4fc4'; c.fillRect(0, 0, W, 26); for (let i = 0; i < 12; i++) { c.fillStyle = i % 4 === 0 ? '#1a1a28' : '#9aa0b0'; c.fillRect(16, 46 + i * 19, 120 + ((i * 37 + seed * 11) % 60), 7); } })), roughness: 0.85 }), 0, 0.004 + n * 0.004, 0, g); top.rotation.x = -Math.PI / 2; top.userData.noInk = true; return g; }
function keyboard(p, x, y, z, ry = 0, beige = false) { const g = grp(p, x, y, z, ry), bc = beige ? '#e6dcc4' : '#2a2c34'; box(0.44, 0.02, 0.14, std(bc, { roughness: 0.45 }), 0, 0.01, 0, g, 0.006);
  const t = canvasTex(440, 140, (c, W, H) => { c.fillStyle = bc; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { c.fillStyle = beige ? ((j === 4 && i > 4 && i < 10) ? '#f6f0e0' : '#f2ead6') : ((j === 4 && i > 4 && i < 10) ? '#e8eaee' : '#d8dce4'); rr(c, 8 + i * 28.5, 10 + j * 25, 24, 21, 4); c.fill(); if (beige) { c.strokeStyle = '#b8ac90'; c.lineWidth = 1.5; c.stroke(); } } });
  const k = plane(0.42, 0.13, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.0205, 0, g); k.rotation.x = -Math.PI / 2; k.userData.noInk = true; return g; }
function mouse(p, x, y, z, col = '#2a2c34', pad = '#1d4fc4') { const MS = grp(p, x, y, z); sph(0.032, std(col, { roughness: 0.4 }), 0, 0.012, 0, MS, 14, 10).scale.set(0.9, 0.5, 1.4); box(0.2, 0.004, 0.17, std(pad, { roughness: 0.8 }), 0, 0.002, 0, MS, 0.004).userData.noInk = true; return MS; }
function binders(p, x, y, z, ry, n = 5, seed = 2, h = 0.3) { const g = grp(p, x, y, z, ry), r = rng(seed); let u = 0; for (let i = 0; i < n; i++) { const w = 0.05 + r() * 0.03, c = ['#1d4fc4', '#e8453a', '#2ab0e0', '#ffd23a', '#3cb84a', '#ffffff', '#ff8a2a'][Math.floor(r() * 7)];
  box(w, h, 0.26, std(c, { roughness: 0.45 }), u + w / 2, h / 2, 0, g, 0.006); noInk(box(w * 0.7, 0.08, 0.005, std('#ffffff'), u + w / 2, h * 0.66, 0.131, g, 0)); noInk(cyl(0.012, 0.012, 0.006, std('#2a2a30'), u + w / 2, h * 0.25, 0.131, g, 10)).rotation.x = Math.PI / 2; u += w + 0.004; } return g; }
function leafyPlant(p, x, z, s = 1, pot = '#e8643a', seed = 3, leafCol = '#3aa84a') { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.22, 0.16, 0.42, std(pot, { roughness: 0.55 }), 0, 0.21, 0, g, 20); cyl(0.225, 0.225, 0.05, std(shade(pot, 0.82), { roughness: 0.55 }), 0, 0.42, 0, g, 20); cyl(0.2, 0.2, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.41, 0, g, 16);
  const trunk = std('#7a5a3a', { roughness: 0.9 }); cyl(0.025, 0.035, 1.0, trunk, 0, 0.9, 0, g, 8);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.11, 0.06, 0.08, 0.2); sh.quadraticCurveTo(0.0, 0.3, -0.08, 0.2); sh.quadraticCurveTo(-0.11, 0.06, 0, 0);
  const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: false }); const lm = [std(leafCol, { roughness: 0.45, side: THREE.DoubleSide }), std(shade(leafCol, 0.75), { roughness: 0.45, side: THREE.DoubleSide })];
  for (let i = 0; i < 64; i++) { const a = r() * Math.PI * 2, hy = 0.95 + r() * 0.75, rad = 0.06 + r() * 0.3 * (1 - Math.abs(hy - 1.3) * 0.8); const l = add(new THREE.Mesh(lg, lm[i % 2]), Math.cos(a) * rad, hy, Math.sin(a) * rad, g); l.rotation.set(-0.6 - r() * 0.6, -a + Math.PI / 2, (r() - 0.5) * 0.5, 'YXZ'); }
  return g; }
function snakePlant(p, x, z, s = 1, pot = '#e8643a', seed = 3, y = 0) { const g = grp(p, x, y, z); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.15, 0.11, 0.3, std(pot, { roughness: 0.6 }), 0, 0.15, 0, g, 18); cyl(0.155, 0.155, 0.04, std(shade(pot, 0.85), { roughness: 0.6 }), 0, 0.29, 0, g, 18); cyl(0.135, 0.135, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.29, 0, g, 14);
  const leafT = canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#2f8a3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#1e6a2a' : '#5ab84a'; c.fillRect(0, i * 19, W, 7); } c.fillStyle = '#e8e070'; c.fillRect(0, 0, 5, H); c.fillRect(W - 5, 0, 5, H); });
  for (let i = 0; i < 9; i++) { const h = 0.45 + r() * 0.45, sh = new THREE.Shape(); sh.moveTo(-0.035, 0); sh.quadraticCurveTo(-0.05, h * 0.5, 0, h); sh.quadraticCurveTo(0.05, h * 0.5, 0.035, 0); sh.closePath();
    const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); const uv = lg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 8 + 0.5, uv.getY(k) / h);
    const a = i / 9 * Math.PI * 2 + r(); const l = add(new THREE.Mesh(lg, std('#ffffff', { map: leafT, roughness: 0.5, side: THREE.DoubleSide })), Math.cos(a) * 0.06, 0.28, Math.sin(a) * 0.06, g); l.rotation.set(Math.sin(a) * 0.25, -a, Math.cos(a) * 0.2 * (r() - 0.5)); }
  return g; }
function framed(p, x, y, z, ry, w, h, draw, frame = '#e0b04a', cw = 512) { const g = grp(p, x, y, z, ry); box(w + 0.08, h + 0.08, 0.04, std(frame, { roughness: 0.35, metalness: frame === '#e0b04a' ? 0.5 : 0 }), 0, 0, 0.02, g, 0.008);
  noInk(plane(w, h, std('#ffffff', { map: canvasTex(cw, Math.round(cw * h / w), draw), roughness: 0.6 }), 0, 0, 0.041, g)); return g; }
// a monitor on a stand (screen faces +z at ry 0), screen centre at y0 + sy
function monitor(p, x, y, z, ry, SW, SH, cw, ch, draw, o = {}) { const M = grp(p, x, y, z, ry), dgr = std(o.col || '#2a2e38', { roughness: 0.4, metalness: 0.3 }), blk = std('#16181e', { roughness: 0.4 });
  const sy = (o.lift ?? 0.17) + SH / 2; box(0.26, 0.015, 0.19, dgr, 0, 0.0075, 0, M, 0.006); box(0.055, sy - 0.02, 0.03, dgr, 0, (sy - 0.02) / 2, -0.05, M, 0.01);
  box(SW + 0.04, SH + 0.045, 0.035, blk, 0, sy, -0.02, M, 0.012); box(SW * 0.5, SH * 0.5, 0.04, blk, 0, sy, -0.05, M, 0.012);
  const s = liveScreen(SW, SH, cw, ch, draw); s.mesh.position.set(0, sy + 0.005, -0.0015); M.add(s.mesh); noInk(box(0.012, 0.006, 0.004, glowMat('#3aff8a', 1.6), SW / 2 - 0.02, sy - SH / 2 - 0.012, 0.0, M, 0)).castShadow = false; s.group = M; return s; }
// a simple office desk (top y 0.74), w x d, with panel legs and a modesty panel at -z; ry turns it
function desk(p, x, z, ry, w = 1.4, d = 0.72, top = '#f4efe4', leg = '#c8ccd6', ped = null) { const D = grp(p, x, 0, z, ry), tm = std(top, { roughness: 0.42 }), lm = std(leg, { roughness: 0.35, metalness: 0.4 });
  box(w, 0.035, d, tm, 0, 0.7225, 0, D, 0.01); box(w - 0.02, 0.012, d - 0.02, std(shade(top, 0.8)), 0, 0.7, 0, D, 0.004);
  for (const s of [-1, 1]) { box(0.05, 0.7, d - 0.08, lm, s * (w / 2 - 0.06), 0.35, 0, D, 0.01); box(0.08, 0.03, d - 0.02, lm, s * (w / 2 - 0.06), 0.015, 0, D, 0.008); }
  box(w - 0.2, 0.32, 0.02, lm, 0, 0.5, -d / 2 + 0.06, D, 0.006);
  if (ped) { box(0.4, 0.6, d - 0.1, std(ped, { roughness: 0.4 }), w / 2 - 0.32, 0.32, 0.02, D, 0.012); for (let i = 0; i < 3; i++) { box(0.36, 0.17, 0.012, std(shade(ped, 1.1), { roughness: 0.35 }), w / 2 - 0.32, 0.51 - i * 0.19, d / 2 - 0.03, D, 0.005); box(0.12, 0.016, 0.022, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), w / 2 - 0.32, 0.55 - i * 0.19, d / 2 - 0.02, D, 0.005); } }
  return D; }
function deskPhone(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), m = std('#2a2c34', { roughness: 0.4 }); const b = box(0.2, 0.05, 0.18, m, 0, 0.025, 0, g, 0.015); b.rotation.x = -0.15;
  box(0.06, 0.04, 0.2, m, -0.06, 0.07, 0, g, 0.018); noInk(box(0.08, 0.004, 0.05, glowMat('#9ad8ff', 1.0), 0.04, 0.062, -0.03, g, 0)).rotation.x = -0.15; for (let i = 0; i < 9; i++) noInk(box(0.016, 0.006, 0.014, std('#d8dce4'), 0.02 + (i % 3) * 0.024, 0.058, 0.02 + Math.floor(i / 3) * 0.022, g, 0)); return g; }

// painted textures
function plasterTex({ base = '#f6f1e8', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(40,40,80)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// carpet tiles (0.6 m tiles, alternating pile), 2.4 m repeat
function carpetTex(a = '#3462b0', b = '#2c58a2') { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(41), s = W / 4;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = (i + j) % 2; x.fillStyle = v ? a : b; x.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 14; k++) { x.fillStyle = v ? 'rgba(140,180,255,.2)' : 'rgba(10,30,90,.22)'; if (v) x.fillRect(i * s + k * s / 14, j * s, 3, s); else x.fillRect(i * s, j * s + k * s / 14, s, 3); }
    hx.fillStyle = '#5a5a5a'; hx.fillRect(i * s, j * s, s, 2); hx.fillRect(i * s, j * s, 2, s); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,40,.13)' : 'rgba(200,220,255,.12)'; x.fillRect(r() * W, r() * H, 2, 2); hx.fillStyle = r() < 0.5 ? '#9a9a9a' : '#6a6a6a'; hx.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 0.8 }); }
function raisedTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const s = W / 4;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? '#c8d0dc' : '#bcc6d4'; x.fillRect(i * s, j * s, s, s);
    if ((i === 1 && j === 2) || (i === 3 && j === 0)) { x.fillStyle = '#9aa6b8'; x.fillRect(i * s + 12, j * s + 12, s - 24, s - 24); for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) { x.fillStyle = '#4a5262'; x.beginPath(); x.arc(i * s + 20 + a * 9.6, j * s + 20 + b * 9.6, 2.6, 0, 7); x.fill(); } }
    x.strokeStyle = '#6a7282'; x.lineWidth = 3; x.strokeRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); hx.fillStyle = '#202020'; hx.fillRect(i * s, j * s, s, 3); hx.fillRect(i * s, j * s, 3, s); } }, { strength: 1.0 }); }
function ceilTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(77), s = W / 4; x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) { x.fillStyle = 'rgba(120,120,130,.15)'; x.fillRect(r() * W, r() * H, 2, 2); }
  x.fillStyle = '#c0c4cc'; for (let i = 0; i <= 4; i++) { x.fillRect(i * s - 4, 0, 8, H); x.fillRect(0, i * s - 4, W, 8); hx.fillStyle = '#ffffff'; hx.fillRect(i * s - 4, 0, 8, H); hx.fillRect(0, i * s - 4, W, 8); } }, { strength: 0.6 }); }
// red brick (for the rooftops outside), 1 m repeat
function brickTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(55); x.fillStyle = '#e8dccc'; x.fillRect(0, 0, W, H); hx.fillStyle = '#000'; hx.fillRect(0, 0, W, H);
  const bh = W / 14, bw = W / 4; for (let j = 0; j < 14; j++) for (let i = -1; i < 5; i++) { const xx = i * bw + (j % 2 ? bw / 2 : 0); x.fillStyle = ['#b84a32', '#c4573a', '#a8442e', '#cc6644'][Math.floor(r() * 4)]; x.fillRect(xx + 3, j * bh + 3, bw - 6, bh - 6); hx.fillStyle = '#c8c8c8'; hx.fillRect(xx + 3, j * bh + 3, bw - 6, bh - 6); } }, { strength: 1.2 }); }

// extra props
function takeawayCup(p, x, y, z, sleeve = '#b81f3a', ry = 0) { const g = grp(p, x, y, z, ry); cyl(0.042, 0.032, 0.14, std('#ffffff', { roughness: 0.5 }), 0, 0.07, 0, g, 18); cyl(0.044, 0.04, 0.05, std(sleeve, { roughness: 0.7 }), 0, 0.075, 0, g, 18);
  cyl(0.046, 0.046, 0.016, std('#2a2c34', { roughness: 0.4 }), 0, 0.148, 0, g, 18); cyl(0.03, 0.04, 0.012, std('#2a2c34', { roughness: 0.4 }), 0, 0.161, 0, g, 18); return g; }
function headset(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), m = std('#22242c', { roughness: 0.4 }); const band = add(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 6, 20, Math.PI), m), 0, 0.02, 0, g); band.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) cyl(0.035, 0.035, 0.025, m, s * 0.08, 0.015, 0, g, 14); return g; }
function stickyNote(p, x, y, z, ry, col = '#ffe14a', rz = 0) { const n = plane(0.07, 0.07, std(col, { roughness: 0.8, side: THREE.DoubleSide }), x, y, z, p, ry); n.rotation.z = rz; n.userData.noInk = true; return n; }

// a CCTV pan-tilt-zoom control keyboard with a joystick (faces +z = the operator), origin on the desk top
function ptzKeyboard(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), m = std('#2a2e38', { roughness: 0.4, metalness: 0.3 }); const b = box(0.42, 0.05, 0.2, m, 0, 0.025, 0, g, 0.012); b.rotation.x = 0.08;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) noInk(box(0.026, 0.01, 0.024, std(['#3a3e4a', '#3a3e4a', '#e8a632'][j === 0 && i < 2 ? 2 : 0], { roughness: 0.4 }), -0.18 + i * 0.034, 0.056, -0.05 + j * 0.034, g, 0.004));
  noInk(box(0.1, 0.035, 0.004, glowMat('#5ad0ff', 1.3), 0.04, 0.056, -0.075, g, 0)).castShadow = false;
  const J = grp(g, 0.13, 0.05, 0.02); cyl(0.04, 0.045, 0.015, std('#1a1b22', { roughness: 0.4 }), 0, 0.008, 0, J, 18); const st = cyl(0.01, 0.012, 0.1, std('#1a1b22', { roughness: 0.4 }), 0, 0.06, 0, J, 10); st.rotation.x = -0.15; sph(0.026, std('#d0182e', { roughness: 0.3 }), 0, 0.115, -0.008, J, 14, 10);
  return g; }
// a recorder rack (DVRs with slow LEDs), faces +z
function dvrRack(p, x, z, ry, n = 9, LEDS = []) { const g = grp(p, x, 0, z, ry), rm = std('#20232c', { roughness: 0.4, metalness: 0.3 }); box(0.62, 2.0, 0.7, rm, 0, 1.0, 0, g, 0.015);
  for (let i = 0; i < n; i++) { const y = 0.25 + i * 0.19; box(0.54, 0.13, 0.02, std(i % 3 ? '#2c303a' : '#3a3e4a', { roughness: 0.4, metalness: 0.4 }), 0, y, 0.355, g, 0.006); noInk(box(0.12, 0.04, 0.004, std('#0a0c12'), -0.15, y, 0.367, g, 0));
    for (let j = 0; j < 4; j++) { const m = glowMat(['#3aff6a', '#3ab0ff', '#3aff6a', '#ffb21a'][(i + j) % 4], 1.6); LEDS.push({ m, ph: i * 0.7 + j, sp: 0.6 + j * 0.2 }); noInk(box(0.014, 0.01, 0.004, m, 0.08 + j * 0.03, y, 0.368, g, 0)).castShadow = false; } }
  for (const s of [-1, 1]) box(0.025, 1.9, 0.03, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), s * 0.28, 1.0, 0.36, g, 0.006); return g; }
// the casino floor plan board with camera markers, faces +z
function drawFloorPlan(x, W, H) { x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1a2a5a'; x.lineWidth = 8; x.strokeRect(20, 20, W - 40, H - 40);
  x.fillStyle = '#1a2a5a'; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GAMING FLOOR', W / 2, 70);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { x.fillStyle = r === 2 && i === 5 ? '#e8141e' : '#c83a4a'; x.fillRect(80 + i * 80, 140 + r * 90, 60, 34); }
  for (let i = 0; i < 3; i++) { x.fillStyle = '#2a8a4a'; x.beginPath(); x.ellipse(170 + i * 230, 560, 80, 46, 0, 0, 7); x.fill(); } x.fillStyle = '#d8b04a'; x.fillRect(W - 220, 120, 160, 120); x.fillStyle = '#1a1a22'; x.font = '700 30px Poppins'; x.fillText('CAGE', W - 140, 180);
  for (let i = 0; i < 14; i++) { const cx = 70 + (i * 137) % (W - 140), cy = 120 + (i * 211) % (H - 200); x.fillStyle = '#1a6ad8'; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 26, -0.4, 0.4); x.closePath(); x.fill(); x.fillStyle = '#ffffff'; x.font = '700 18px Poppins'; x.fillText(String(i + 1), cx - 2, cy + 2); }
  x.strokeStyle = '#e8141e'; x.lineWidth = 7; x.beginPath(); x.arc(80 + 5 * 80 + 30, 140 + 2 * 90 + 17, 52, 0, 7); x.stroke(); }

// ===================================================================================================================
// CASINO SURVEILLANCE ROOM (St. Louis, 2014). Room x -3..3, z -2.5..2.9, ceiling 3.0. Dim blue but readable: deep navy walls,
// a teal accent wall around the video wall, navy carpet tiles, dark ceiling with warm downlights over the desks, a blue LED
// cove. HERO: the VIDEO WALL on the back wall (U.wall, 3.2 x 1.8 m, ONE canvas 1920 x 1080 drawn per frame with drawFeeds;
// 3 x 2 panels with bezels at canvas x 640 / 1280 and y 540), centre (0, 1.85, -2.385) facing +z.
// Two operator desks (one long console, z -0.75..-0.05) with low monitors U.desk[i] = [left, right] (800 x 500, drawDesk),
// PTZ joystick keyboards, phones, coffee, warm desk lamps; operators sit at z 0.55 facing the wall. A guard stands by the
// wall's right end. Left wall: recorder racks and a floor-plan board; right wall: the door with a keypad, a coat stand.
// Builder `buildCCTV(THREE, set)` adds one child Group to `set`; userData: wall, desk, plan, tick(t), wallPt(px, py), anchors, cams.
// ===================================================================================================================
export function buildCCTV(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'cctv'; const U = g.userData, Ht = 3.0, P = Math.PI;
  const X0 = -3, X1 = 3, Z0 = -2.5, Z1 = 2.9;
  const T = { navy: plasterTex({ base: '#2e56a8', seed: 931 }), teal: plasterTex({ base: '#1a8496', seed: 932 }), carpet: carpetTex('#2e44a0', '#263a8e'), ceil: plasterTex({ base: '#58648a', seed: 933 }) };
  const white = std('#e8ecf2', { roughness: 0.45 }), blk = std('#16181e', { roughness: 0.4 }), alu = std('#3a4456', { roughness: 0.35, metalness: 0.5 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  // ---- shell
  tbox(6.4, 0.2, 5.8, T.carpet, 2.4, 0, -0.1, 0.2, g, { roughness: 0.95 });
  tbox(6.4, Ht + 0.2, 0.2, T.teal, 2.4, 0, Ht / 2, Z0 - 0.1, g, { roughness: 0.6 });
  tbox(0.2, Ht + 0.2, 5.8, T.navy, 2.4, X0 - 0.1, Ht / 2, 0.2, g, { roughness: 0.6 });
  const DZ0 = 1.2, DZ1 = 2.1, DH = 2.2;   // door opening on the right wall
  for (const [z0, z1, y0, y1] of [[Z0 - 0.2, DZ0, -0.1, Ht + 0.1], [DZ1, Z1 + 0.2, -0.1, Ht + 0.1], [DZ0, DZ1, DH, Ht + 0.1]]) tbox(0.2, y1 - y0, z1 - z0, T.navy, 2.4, X1 + 0.1, (y0 + y1) / 2, (z0 + z1) / 2, g, { roughness: 0.6 });
  tbox(6.4, Ht + 0.2, 0.2, T.navy, 2.4, 0, Ht / 2, Z1 + 0.1, g, { roughness: 0.6 });
  tbox(6.4, 0.2, 5.8, T.ceil, 2.4, 0, Ht + 0.1, 0.2, g, { roughness: 0.9 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  for (const [w, d, x, z] of [[6, 0.03, 0, Z0 + 0.015], [0.03, 5.4, X0 + 0.015, 0.2], [6, 0.03, 0, Z1 - 0.015]]) box(w, 0.1, d, std('#0e1630', { roughness: 0.5 }), x, 0.05, z, g, 0.006);
  // ceiling: dark acoustic grid, warm downlights, blue LED cove along the wall top, an air vent
  { const gr = std('#2a3044', { roughness: 0.6 }); for (let i = -2; i <= 2; i++) noInk(box(0.025, 0.01, 5.4, gr, i * 1.2, Ht - 0.005, 0.2, g, 0)).castShadow = false; for (let j = -2; j <= 2; j++) noInk(box(6, 0.01, 0.025, gr, 0, Ht - 0.005, j * 1.2 + 0.2, g, 0)).castShadow = false;
    for (const [x, z] of [[-0.8, -0.3], [0.8, -0.3], [-0.8, 1.4], [0.8, 1.4], [-2.2, 0.5], [2.2, 0.5], [0, -1.8]]) { cyl(0.08, 0.08, 0.02, chrome, x, Ht - 0.01, z, g, 18).castShadow = false; noInk(cyl(0.065, 0.065, 0.01, glowMat('#ffe8c0', 2.2), x, Ht - 0.022, z, g, 18)).castShadow = false; }
    noInk(box(6.0, 0.03, 0.03, glowMat('#3a8aff', 2.4), 0, Ht - 0.06, Z0 + 0.06, g, 0)).castShadow = false; noInk(box(0.03, 0.03, 5.3, glowMat('#3a8aff', 2.0), X0 + 0.06, Ht - 0.06, 0.2, g, 0)).castShadow = false; }

  // =============================== THE VIDEO WALL (hero) ===============================
  const VW = 3.2, VH = 1.8, VY = 1.85, VZ = Z0 + 0.115;
  { const VG = grp(g, 0, VY, Z0); box(VW + 0.14, VH + 0.14, 0.1, blk, 0, 0, 0.05, VG, 0.015);
    box(VW + 0.18, 0.04, 0.12, alu, 0, VH / 2 + 0.085, 0.05, VG, 0.008); box(VW + 0.18, 0.04, 0.12, alu, 0, -VH / 2 - 0.085, 0.05, VG, 0.008);
    const wall = liveScreen(VW, VH, 1920, 1080, (x, W, H) => drawFeeds(x, W, H, { t: 0 })); wall.mesh.position.set(0, 0, 0.115); VG.add(wall.mesh); U.wall = wall;
    const bz = std('#0a0c12', { roughness: 0.5 }); for (const u of [-VW / 6, VW / 6]) noInk(box(0.012, VH, 0.004, bz, u, 0, 0.118, VG, 0)).castShadow = false; noInk(box(VW, 0.012, 0.004, bz, 0, 0, 0.118, VG, 0)).castShadow = false;
    noInk(box(0.03, 0.008, 0.004, glowMat('#3aff8a', 1.4), VW / 2 - 0.05, -VH / 2 - 0.04, 0.105, VG, 0)).castShadow = false; }
  U.wallPt = (px, py) => [+((px / 1920 - 0.5) * VW).toFixed(3), +(VY + (0.5 - py / 1080) * VH).toFixed(3), +VZ.toFixed(3)];
  // LED clock and a SURVEILLANCE sign above the wall
  { const SG = grp(g, -0.75, 2.88, Z0 + 0.02); box(1.5, 0.16, 0.04, std('#0e1630', { roughness: 0.4 }), 0, 0, 0.02, SG, 0.01);
    noInk(plane(1.46, 0.13, new THREE.MeshBasicMaterial({ map: canvasTex(1460, 130, (x, W, H) => { x.fillStyle = '#0e1630'; x.fillRect(0, 0, W, H); ctext(x, 'SURVEILLANCE  -  MONITORING ROOM', W / 2, H / 2 + 2, W * 0.94, 76, '#8ac8ff'); }), toneMapped: false }), 0, 0, 0.041, SG)); }
  { const CK = grp(g, 0.95, 2.88, Z0 + 0.02); box(0.7, 0.16, 0.05, blk, 0, 0, 0.025, CK, 0.01);
    U.clock = liveScreen(0.66, 0.13, 660, 130, (x, W, H) => { x.fillStyle = '#100404'; x.fillRect(0, 0, W, H); x.font = `800 104px ${MONO}`; x.fillStyle = '#ff3a2a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('02:14:07', W / 2, H / 2 + 4); }); U.clock.mesh.position.set(0, 0, 0.052); CK.add(U.clock.mesh); }
  // a low credenza under the wall with a recorder, radios on chargers, a binder row
  { const CR = grp(g, 0, 0, Z0 + 0.25); box(3.4, 0.62, 0.42, std('#2a3450', { roughness: 0.45 }), 0, 0.31, 0, CR, 0.012); box(3.44, 0.03, 0.46, std('#4a5878', { roughness: 0.4, metalness: 0.3 }), 0, 0.635, 0, CR, 0.006);
    for (let i = 0; i < 6; i++) box(0.54, 0.5, 0.012, std('#34405e', { roughness: 0.4 }), -1.4 + i * 0.56, 0.31, 0.214, CR, 0.004);
    for (let i = 0; i < 4; i++) { const RD = grp(CR, 0.9 + i * 0.14, 0.65, 0); box(0.1, 0.04, 0.09, blk, 0, 0.02, 0, RD, 0.008); box(0.055, 0.17, 0.035, std('#22242c'), 0, 0.12, 0, RD, 0.01); cyl(0.006, 0.006, 0.1, blk, 0.015, 0.25, 0, RD, 6); noInk(box(0.012, 0.008, 0.004, glowMat(i % 2 ? '#3aff6a' : '#ff3a2a', 1.6), 0.03, 0.03, 0.046, RD, 0)); }
    binders(CR, -1.2, 0.65, -0.05, 0, 6, 941, 0.26); }

  // =============================== OPERATOR CONSOLE ===============================
  U.desk = []; const CX = [-0.58, 0.58], CZ = -0.4, CW = 3.4, CD = 0.7, top = 0.74;
  { const CN = grp(g, 0, 0, CZ), wd = texM(K.planks(THREE, { base: '#8a5a3a', n: 6, seed: 951, nails: false, butt: false }), { roughness: 0.42 });
    box(CW, 0.045, CD, wd, 0, top - 0.0225, 0, CN, 0.012); box(CW + 0.02, 0.03, 0.04, std('#3a8aff', { roughness: 0.3 }), 0, top - 0.06, CD / 2 - 0.02, CN, 0.004);
    box(CW - 0.1, 0.62, 0.04, std('#22305a', { roughness: 0.45 }), 0, 0.36, -CD / 2 + 0.06, CN, 0.008); for (const s of [-1, 0, 1]) box(0.06, 0.7, CD - 0.1, std('#22305a', { roughness: 0.45 }), s * (CW / 2 - 0.05), 0.35, 0, CN, 0.008);
    noInk(box(CW - 0.2, 0.02, 0.02, glowMat('#3a8aff', 1.6), 0, 0.08, -CD / 2 + 0.09, CN, 0)).castShadow = false; }
  CX.forEach((cx, i) => { const z = CZ;
    const pair = [-1, 1].map((s) => monitor(g, cx + s * 0.29, top, z - 0.18, -s * 0.16, 0.5, 0.31, 800, 500, (x, W, H) => drawDesk(x, W, H, { i: i * 2 + (s > 0 ? 1 : 0), t: 1 }), { lift: 0.05, col: '#1e222c' }));
    U.desk.push(pair);
    ptzKeyboard(g, cx + 0.14, top, z + 0.25, 0); keyboard(g, cx - 0.22, top, z + 0.27, 0.1);
    deskPhone(g, cx + (i ? 0.66 : -0.66), top, z + 0.05, i ? -0.3 : 0.3); takeawayCup(g, cx + (i ? -0.55 : 0.5), top, z + 0.22, i ? '#e8302a' : '#ffd23a', i);
    papers(g, cx + (i ? 0.42 : -0.42), top, z + 0.2, 0.2 - i * 0.4, 3, 960 + i); headset(g, cx + (i ? 0.62 : -0.64), top, z - 0.18, i ? -0.5 : 0.5);
    stickyNote(g, cx - 0.29 - 0.27, top + 0.27, z - 0.175, 0.16, ['#ffe14a', '#ff8ab0'][i], 0.1);
    // warm desk lamp (bankers' style, green shade) at the console's outer ends
    { const LP = grp(g, cx + (i ? 1.0 : -1.0), top, z - 0.1, i ? -0.4 : 0.4); const brass = std('#e0a83a', { metalness: 0.8, roughness: 0.3 }); cyl(0.07, 0.08, 0.02, brass, 0, 0.01, 0, LP, 18); cyl(0.01, 0.01, 0.34, brass, 0, 0.18, 0, LP, 8);
      const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 0.11, 22, 1, true), std('#1a7a4a', { roughness: 0.3, side: THREE.DoubleSide })), 0, 0.36, 0.05, LP); sh.rotation.x = 0.35; sh.castShadow = false;
      noInk(sph(0.03, glowMat('#fff0c8', 2.4), 0, 0.33, 0.06, LP, 10, 8)).castShadow = false; pointLight(set, '#ffc47a', 1.6, 2.6, 0, 0.3, 0.15, LP, 'lamp'); }
    lowChair(g, cx, 0.6, P, i ? '#e8302a' : '#2ab0a0'); });
  pointLight(set, '#ffe6c8', 2.0, 6.0, 0, 2.3, 1.8, g, 'fixed'); pointLight(set, '#8ab8ff', 1.2, 5.0, -2.2, 2.0, 0.0, g, 'fixed'); pointLight(set, '#8ab8ff', 1.0, 5.0, 2.3, 2.0, -0.5, g, 'fixed');
  // the wall's glow on the operators, warm downlight fill
  pointLight(set, '#7ab8ff', 2.6, 5.0, 0, 1.8, -1.6, g, 'fixed'); pointLight(set, '#5a9aff', 1.4, 3.2, 0, 1.3, -1.0, g, 'fixed');
  for (const [x, z, k] of [[-0.8, -0.3, 1.1], [0.8, -0.3, 1.1], [-0.8, 1.4, 0.9], [0.8, 1.4, 0.9], [0, -1.8, 0.7], [-2.2, 0.5, 0.6], [2.2, 0.5, 0.6]]) pointLight(set, '#ffe0b8', k, 3.4, x, 2.6, z, g, 'fixed');

  // =============================== LEFT WALL: recorder racks, the floor plan ===============================
  const LEDS = []; dvrRack(g, -2.62, -1.6, P / 2, 9, LEDS); dvrRack(g, -2.62, -0.95, P / 2, 9, LEDS);
  { const FP = grp(g, X0 + 0.01, 1.65, 0.6, P / 2); box(1.36, 0.96, 0.03, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0.015, FP, 0.01);
    const pl = liveScreen(1.3, 0.9, 1040, 720, drawFloorPlan, true); pl.mesh.position.set(0, 0, 0.032); FP.add(pl.mesh); U.plan = pl; }
  { const WC = grp(g, -2.7, 0, 1.9, P / 2); box(0.32, 0.95, 0.32, std('#e8ecf2', { roughness: 0.4 }), 0, 0.475, 0, WC, 0.02); const bt = cyl(0.13, 0.13, 0.42, std('#7ac0ff', { transparent: true, opacity: 0.7, roughness: 0.05 }), 0, 1.16, 0, WC, 20); bt.userData.noInk = true; noInk(box(0.04, 0.03, 0.02, std('#2a6ad8'), -0.06, 0.8, 0.17, WC, 0.004)); noInk(box(0.04, 0.03, 0.02, std('#e8302a'), 0.06, 0.8, 0.17, WC, 0.004)); }
  leafyPlant(g, -2.65, 2.55, 0.8, '#e8302a', 971, '#3aa84a');
  U.tick = (t) => LEDS.forEach(({ m, ph, sp }) => { m.emissiveIntensity = m.userData.glowK * (0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * sp + ph))); });   // slow breathing, no flicker

  // =============================== RIGHT WALL: door with keypad, coat stand, notice board ===============================
  { const DR = grp(g, X1 - 0.04, 0, DZ0); const dw = DZ1 - DZ0 - 0.04; const dm = std('#4a5878', { roughness: 0.4, metalness: 0.3 }); const leaf = box(0.05, DH - 0.02, dw, dm, 0, (DH - 0.02) / 2, dw / 2 + 0.02, DR, 0.01);
    const lever = grp(DR, -0.05, 1.02, dw - 0.06); box(0.022, 0.022, 0.13, chrome, 0, 0, -0.06, lever, 0.008);
    noInk(plane(0.32, 0.14, std('#ffffff', { map: canvasTex(320, 140, (x, W, H) => { x.fillStyle = '#e8141e'; x.fillRect(0, 0, W, H); ctext(x, 'RESTRICTED', W / 2, H / 2 + 2, W * 0.9, 56, '#ffffff'); }), roughness: 0.45 }), -0.027, 1.5, dw / 2 + 0.02, DR, -P / 2));
    for (const z of [DZ0 - 0.03, DZ1 + 0.03]) box(0.24, DH + 0.06, 0.06, std('#2a3450'), X1, DH / 2, z, g, 0.008); box(0.24, 0.06, DZ1 - DZ0 + 0.12, std('#2a3450'), X1, DH + 0.03, (DZ0 + DZ1) / 2, g, 0.008);
    const KP = grp(g, X1 - 0.02, 1.25, DZ0 - 0.18, -P / 2); box(0.1, 0.15, 0.03, blk, 0, 0, 0, KP, 0.01); noInk(box(0.06, 0.03, 0.004, glowMat('#3aff6a', 1.6), 0, 0.045, 0.016, KP, 0)); for (let i = 0; i < 9; i++) noInk(box(0.016, 0.014, 0.004, std('#8a92a2'), -0.022 + (i % 3) * 0.022, 0.005 - Math.floor(i / 3) * 0.02, 0.016, KP, 0)); }
  { const NB = grp(g, X1 - 0.01, 1.6, -0.6, -P / 2); box(1.2, 0.8, 0.03, std('#c89a62', { roughness: 0.8 }), 0, 0, 0.015, NB, 0.01);
    const r = rng(981); for (let i = 0; i < 9; i++) { const c = ['#fbfbf4', '#ffe14a', '#8ae0ff', '#ff8ab0'][i % 4]; const n = plane(0.18 + r() * 0.06, 0.22 + r() * 0.06, std('#ffffff', { map: canvasTex(128, 160, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a22'; for (let j = 0; j < 7; j++) x.fillRect(12, 20 + j * 18, 60 + (j * 41 + i * 13) % 50, 5); if (i === 4) { x.fillStyle = '#e8141e'; x.font = '800 26px Poppins'; x.fillText('WATCH', 14, 150); } }), roughness: 0.8 }), -0.45 + (i % 4) * 0.3, 0.22 - Math.floor(i / 4) * 0.28, 0.032, NB); n.rotation.z = (r() - 0.5) * 0.15; n.userData.noInk = true; } }
  { const CS = grp(g, 2.6, 0, 2.55), cm = std('#3a2a1e', { roughness: 0.5 }); cyl(0.2, 0.22, 0.03, cm, 0, 0.015, 0, CS, 20); cyl(0.02, 0.02, 1.8, cm, 0, 0.9, 0, CS, 10); const jk = box(0.42, 0.62, 0.16, std('#1a1b22', { roughness: 0.8 }), 0.0, 1.3, 0.12, CS, 0.06); jk.rotation.x = 0.05; noInk(box(0.1, 0.04, 0.005, std('#ffd23a'), 0.08, 1.5, 0.205, CS, 0.004)); }
  // the front wall (behind the camera): a second small wall monitor bank and a water heater; a lamp over the door
  { const FM = grp(g, -1.2, 1.9, Z1 - 0.03, P); box(1.3, 0.5, 0.06, blk, 0, 0, 0.03, FM, 0.01); for (let i = 0; i < 3; i++) { const s = liveScreen(0.4, 0.225, 400, 225, (x, W, H) => drawDesk(x, W, H, { i: 3 + i, t: 2 })); s.mesh.position.set(-0.42 + i * 0.42, 0, 0.062); FM.add(s.mesh); } }
  ink(g, 0.009);

  // ---- anchors (set-local) and cams
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  U.anchors = { seatH: 0.48,
    seats: [[-0.58, 0, 0.55, P], [0.58, 0, 0.55, P]], operatorSeat: [-0.58, 0, 0.55, P], hands: { hl: [-0.14, 1.07, 0.68], hr: [0.14, 1.07, 0.68] },   // character-local, pose 'sit' seat 0.48
    guardStand: [1.3, 0, -1.5, face(1.3, -1.5, 0.0, 0.55)], guardBehind: [0.0, 0, 1.55, P], guardAtWall: [1.85, 0, -1.9, face(1.85, -1.9, 0.6, VZ)], door: [2.4, 0, 1.65, -P / 2], doorOut: [3.6, 0, 1.65, -P / 2],
    wallCentre: [0, VY, VZ], wallSize: [VW, VH], heroFeed: U.wallPt(960, 540), heroFinger: U.wallPt(640 + 392 * 634 / 640 + 3, 432 * 1074 / 1080 + 3), deskScreens: U.desk.map(p => p.map(s => { const v = new THREE.Vector3(); s.mesh.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; })) };
  U.cams = {
    wall: { p: [0, 1.98, 2.7], l: [0, 1.8, -2.4], fov: 58 },             // the video wall readable, operators' heads low in frame
    operatorFace: { p: [-0.2, 1.36, -0.3], l: [-0.58, 1.32, 0.55], fov: 60 },   // operator 0's face lit by the wall, from the wall side (over the console)
    operatorFace2: { p: [0.2, 1.36, -0.3], l: [0.58, 1.32, 0.55], fov: 60 },    // operator 1's face
    wide: { p: [2.45, 2.25, 2.65], l: [0.15, 1.2, -1.6], fov: 74 },        // back corner: the wall, both operators, the guard
    wallClose: { p: [0, 1.85, -0.3], l: [0, 1.85, -2.385], fov: 50 },      // INSERT: the hero feed (middle panel column) fills the frame
  };
  return g; }
export const buildRoom = buildCCTV;
