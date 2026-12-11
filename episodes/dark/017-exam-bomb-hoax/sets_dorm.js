// Set for dark story 017 "Exam bomb hoax" (007/009/011/013-016 sticky family): a sophomore's dorm room at an American
// college (generic, no real crests), Monday 16 December 2013, about 8:30 a.m., on a crisp sunny winter morning.
// Room x -2..2, z -2.25..2.25, ceiling 2.7 m (cream plaster, a flush dome light). Honey plank floor, a navy striped rug.
// Back wall z = -2.25 painted sky blue with a big double 6-over-6 white window (opening x -1.45..0.95, y 0.9..2.4) over
// a snowy campus three floors down: 3D red-brick halls with white trim, snowy slate roofs, dormers, chimneys and green
// cupolas, bare trees and a lamp post, then a painted backdrop (brick halls, white steeples, snowy quad, low sun).
// Crimson curtains, a white radiator (with drying socks) under the right half, frosted pane corners, sill props.
// HERO DESK centred (-0.5, 0, -1.75), maple top 1.45 x 0.7 at y 0.75, under the window: the HERO LAPTOP (lid faces +z
// toward the seated student, stickers on its back), an open FINAL EXAM STUDY GUIDE, a textbook stack, highlighters, a pen
// cup, an anglepoise lamp, a crimson mug, a VOLT energy drink (and an empty one tipped over), a phone, headphones.
// The student sits on a LOW-backed crimson task chair at (-0.5, 0, -0.97) facing -z (ry = PI). Backpack by the chair.
// Walls: wall calendar (DECEMBER 2013, red circle + FINAL on the 16th) on the back wall at x 1.48; +x wall: cork bulletin
// board over a mini fridge with a microwave, cereal and kettle, a dresser with a mirror, a GO CRIMSON pennant, a band
// poster; -x wall: the bed (teal-and-yellow rumpled duvet, pillows, teddy, under-bed bins), a lofted shelf over it with
// books, boxes, a globe and a plant, warm fairy lights in swags, two posters, a bookcase between bed and desk; front wall
// (z = +2.25): coat hooks with a puffer jacket and scarf, a long mirror, a laundry hamper, the DOOR (x 0.9..1.75) with
// a cinder-block corridor behind (neighbour's door B-32, cork board, EXIT sign). Window-shaped sun patch on the floor
// and two faint light shafts.
// Builder adds one child Group to `set`; userData: laptop, phone, windowBg, calendar, door, doorOpen, anchors, cams.
//   laptop / phone / windowBg = { canvas, ctx, tex, mesh, draw }: draw on ctx, then set tex.needsUpdate = true (unlit).
//   laptop: lid screen 0.33 x 0.206 m, canvas 1280 x 800, centre about (-0.5, 0.88, -1.76), tilted back 0.3 rad so its
//     normal is about (0, 0.30, 0.95) (anchors.laptopScreen / laptopNormal). Default drawExam. Draw helpers (exports):
//     drawExam(x, W, H, { time, mins }), drawTor(x, W, H, { k }) (k 0..1 animates the relay hops),
//     drawMail(x, W, H, { text, k, sent, to, subject }) (k reveals the text; sent turns SEND into SENT).
//   phone: 0.066 x 0.142 lock screen lying face up on the desk, canvas 264 x 568.
//   calendar: Group of the wall calendar (drawCalendar export redraws a 440 x 620 canvas).
//   door: Group hinged at (1.74, 0, 2.21), leaf toward -x; U.doorOpen(k): k 0 shut .. 1 = 89 degrees open, swinging out into the corridor (+z)
//     so it never blocks the room cams; the corridor floor runs x -1.8..3.8, z 2.45..4.45.
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 / 014) ----------------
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

// ---------------- painted textures ----------------
function plasterTex({ base = '#f6efe2', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(60,60,100)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// painted cinder block (corridor): 0.4 x 0.2 m blocks, 1.6 m repeat, soft mortar grooves
function blockTex({ base = '#f4ead2', seed = 12 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed), bw = W / 4, bh = H / 8; x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const X = i * bw + (j % 2 ? bw / 2 : 0), Y = j * bh; x.fillStyle = shade(base, 0.96 + r() * 0.06); x.fillRect(X + 3, Y + 3, bw - 6, bh - 6);
      x.fillStyle = 'rgba(150,120,80,.35)'; x.fillRect(X, Y, bw, 3); x.fillRect(X, Y, 3, bh); hx.fillStyle = '#3a3a3a'; hx.fillRect(X, Y, bw, 4); hx.fillRect(X, Y, 4, bh); }
    for (let i = 0; i < 2500; i++) { hx.fillStyle = r() < 0.5 ? '#9a9a9a' : '#6a6a6a'; hx.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 1.2 });
}
// red brick with white mortar (for the 3D college halls), 2 m repeat
function brickTex(seed = 5, base = '#b8462e') {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed), bw = W / 8, bh = H / 24; x.fillStyle = '#e8dcc8'; x.fillRect(0, 0, W, H);
    for (let j = 0; j < 24; j++) for (let i = -1; i < 9; i++) { const X = i * bw + (j % 2 ? bw / 2 : 0), Y = j * bh; x.fillStyle = shade(base, 0.82 + r() * 0.3); x.fillRect(X + 2, Y + 2, bw - 3, bh - 3); hx.fillStyle = '#a0a0a0'; hx.fillRect(X + 2, Y + 2, bw - 3, bh - 3); } }, { strength: 0.8 });
}
// a bright braided-stripe area rug: navy field, crimson / mustard / white stripes and a fringe
function drawRug(x, W, H) { x.fillStyle = '#1e3a7a'; x.fillRect(0, 0, W, H); const r = rng(9);
  const S = [['#c8282e', 0.08, 0.06], ['#ffc83a', 0.18, 0.03], ['#ffffff', 0.24, 0.015], ['#2aa8a0', 0.32, 0.05], ['#c8282e', 0.46, 0.08], ['#ffffff', 0.58, 0.015], ['#ffc83a', 0.64, 0.03], ['#2aa8a0', 0.72, 0.05], ['#c8282e', 0.86, 0.06]];
  for (const [c, v, w] of S) { x.fillStyle = c; x.fillRect(0, H * v, W, H * w); for (let i = 0; i < W; i += 18) { x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i, H * v, 8, H * w); } }
  for (let i = 0; i < 5000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.07)'; x.fillRect(r() * W, r() * H, 3, 3); }
  x.strokeStyle = '#f6efe0'; x.lineWidth = 6; x.strokeRect(10, 10, W - 20, H - 20); }

// ---------------- painted backdrop: a snowy colonial college campus on a crisp sunny morning ----------------
// Curved backdrop (radius 32, 34 m tall, centred y 3): eye level (y 1.4) at v = 0.547.
export function drawCampus(x, W, H, seed = 7) { const r = rng(seed), hz = H * 0.547;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#2f7fe0'); g.addColorStop(0.5, '#7cbcf4'); g.addColorStop(0.85, '#cbe6fa'); g.addColorStop(1, '#fdf0dc'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const sg = x.createRadialGradient(W * 0.3, hz * 0.62, 10, W * 0.3, hz * 0.62, W * 0.28); sg.addColorStop(0, 'rgba(255,244,206,.5)'); sg.addColorStop(1, 'rgba(255,244,206,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, hz + 60);
  x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(W * 0.3, hz * 0.62, 44, 0, 7); x.fill();
  for (let i = 0; i < 7; i++) { const cx = r() * W, cy = H * (0.06 + r() * 0.26), s = 36 + r() * 46; x.fillStyle = 'rgba(255,255,255,.92)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(cx + (k - 2.5) * s * 0.55, cy - (k % 2) * s * 0.32, s * 0.68, s * 0.38, 0, 0, 7); x.fill(); } x.fillStyle = 'rgba(160,190,230,.35)'; x.fillRect(cx - s * 1.9, cy + s * 0.12, s * 3.8, s * 0.2); }
  // far hazy brick skyline with white steeples and domes
  const steeple = (cx, b, s, col = '#fbf8f0') => { x.fillStyle = col; x.fillRect(cx - 18 * s, b - 90 * s, 36 * s, 90 * s); x.fillRect(cx - 13 * s, b - 140 * s, 26 * s, 50 * s); x.fillStyle = '#5a6a8a'; x.beginPath(); x.roundRect(cx - 6 * s, b - 130 * s, 12 * s, 26 * s, [6 * s, 6 * s, 0, 0]); x.fill();
    x.fillStyle = col; x.fillRect(cx - 9 * s, b - 170 * s, 18 * s, 30 * s); x.beginPath(); x.moveTo(cx - 10 * s, b - 170 * s); x.lineTo(cx, b - 250 * s); x.lineTo(cx + 10 * s, b - 170 * s); x.fill(); x.fillStyle = '#e8c04a'; x.fillRect(cx - 1.5 * s, b - 268 * s, 3 * s, 20 * s); };
  { const b = hz + 40; for (let i = 0; i < 26; i++) { const u = r() * W, w = 60 + r() * 120, h = 40 + r() * 60; x.fillStyle = r() < 0.5 ? '#d8a8a0' : '#e0b8b0'; x.fillRect(u, b - h, w, h); x.fillStyle = '#f6f8fc'; x.beginPath(); x.moveTo(u - 4, b - h); x.lineTo(u + w / 2, b - h - 22); x.lineTo(u + w + 4, b - h); x.fill(); }
    steeple(W * 0.12, b, 0.8, '#eef0f4'); steeple(W * 0.68, b - 10, 0.9, '#eef0f4'); x.fillStyle = '#c8b8a8'; x.beginPath(); x.ellipse(W * 0.86, b - 70, 40, 46, 0, Math.PI, 0); x.fill(); x.fillStyle = '#e4dcd4'; x.fillRect(W * 0.86 - 52, b - 70, 104, 70); }
  // snowy ground (the quad) with paths and tiny people
  x.fillStyle = '#f4f8fd'; x.fillRect(0, hz + 30, W, H); const sh = x.createLinearGradient(0, hz + 30, 0, H); sh.addColorStop(0, 'rgba(170,200,240,.5)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(0, hz + 30, W, H);
  x.strokeStyle = '#b8c4d4'; x.lineWidth = 16; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(r() * W, H); x.quadraticCurveTo(r() * W, hz + 200, r() * W, hz + 60); x.stroke(); }
  // rows of red-brick halls: white trim, many white-framed windows, slate roofs capped in snow, chimneys and cupolas
  for (let row = 0; row < 4; row++) { const y0 = hz + 70 + row * row * 30 + row * 50, sc = 0.6 + row * 0.35; let u = -r() * 120 * sc;
    while (u < W) { const w = (220 + r() * 260) * sc, fh = (110 + r() * 80) * sc, rh = (30 + r() * 26) * sc, top = y0 - fh, bc = ['#b8462e', '#c4502e', '#a83e2a', '#c85a3a'][Math.floor(r() * 4)];
      x.fillStyle = shade(bc, 0.85); x.fillRect(u, top, w + 2, H - top); x.fillStyle = bc; x.fillRect(u + 4 * sc, top, w - 4 * sc, H - top);
      for (let j = 0; j < 30; j++) { x.fillStyle = 'rgba(255,220,200,.08)'; x.fillRect(u, top + j * 6 * sc, w, 1.5 * sc); }
      const nw = Math.max(2, Math.floor(w / (34 * sc))); for (let k = 0; k < nw; k++) for (let j = 0; j < 4; j++) { const wx = u + (k + 0.28) * w / nw, wy = top + 16 * sc + j * 38 * sc; if (wy > H) break;
        x.fillStyle = '#fbf8f0'; x.fillRect(wx - 3 * sc, wy - 3 * sc, 18 * sc, 26 * sc); x.fillStyle = r() < 0.15 ? '#ffd88a' : '#4a6a9a'; x.fillRect(wx, wy, 12 * sc, 20 * sc); x.fillStyle = '#fbf8f0'; x.fillRect(wx + 5 * sc, wy, 2 * sc, 20 * sc); x.fillRect(wx, wy + 9 * sc, 12 * sc, 2 * sc); }
      x.fillStyle = '#fbf8f0'; x.fillRect(u - 4 * sc, top - 5 * sc, w + 8 * sc, 7 * sc);
      x.fillStyle = '#5a6272'; x.beginPath(); x.moveTo(u - 4 * sc, top - 4 * sc); x.lineTo(u + 20 * sc, top - rh); x.lineTo(u + w - 20 * sc, top - rh); x.lineTo(u + w + 4 * sc, top - 4 * sc); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(u + 14 * sc, top - rh * 0.75); x.lineTo(u + 20 * sc, top - rh - 3 * sc); x.lineTo(u + w - 20 * sc, top - rh - 3 * sc); x.lineTo(u + w - 14 * sc, top - rh * 0.75); for (let k = 0; k <= 12; k++) x.lineTo(u + w - 14 * sc - k * (w - 28 * sc) / 12, top - rh * (0.5 + 0.12 * Math.sin(k * 2.3 + u))); x.fill();
      for (let c = 0; c < 2; c++) { const cx = u + w * (0.2 + c * 0.6); x.fillStyle = shade(bc, 0.9); x.fillRect(cx, top - rh - 18 * sc, 14 * sc, 26 * sc); x.fillStyle = '#ffffff'; x.fillRect(cx - 2 * sc, top - rh - 21 * sc, 18 * sc, 5 * sc); }
      if (r() < 0.35) { const cx = u + w / 2; x.fillStyle = '#fbf8f0'; x.fillRect(cx - 12 * sc, top - rh - 34 * sc, 24 * sc, 34 * sc); x.fillStyle = '#4a6a9a'; x.fillRect(cx - 5 * sc, top - rh - 28 * sc, 10 * sc, 16 * sc); x.fillStyle = '#3a8a72'; x.beginPath(); x.ellipse(cx, top - rh - 34 * sc, 14 * sc, 14 * sc, 0, Math.PI, 0); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, top - rh - 40 * sc, 9 * sc, 5 * sc, 0, Math.PI, 0); x.fill(); x.fillStyle = '#e8c04a'; x.fillRect(cx - 1.5 * sc, top - rh - 62 * sc, 3 * sc, 16 * sc); }
      u += w + (20 + r() * 60) * sc; }
    // bare trees in front of this row: dark trunks, fine branch fans, snow on the forks
    for (let i = 0; i < 6 + row * 2; i++) { const tx = r() * W, tb = y0 + 30 * sc, th = (110 + r() * 80) * sc; x.strokeStyle = '#5a4436'; x.lineCap = 'round';
      const br = (bx, by, a, L, w, d) => { const ex = bx + Math.sin(a) * L, ey = by - Math.cos(a) * L; x.lineWidth = w; x.beginPath(); x.moveTo(bx, by); x.lineTo(ex, ey); x.stroke(); if (d > 0) { br(ex, ey, a - 0.45 - r() * 0.2, L * 0.72, w * 0.62, d - 1); br(ex, ey, a + 0.45 + r() * 0.2, L * 0.72, w * 0.62, d - 1); if (r() < 0.5) br(ex, ey, a + (r() - 0.5) * 0.3, L * 0.6, w * 0.5, d - 1); } else { x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(ex - 2, ey - 1, 4, 2); } };
      br(tx, tb, (r() - 0.5) * 0.1, th * 0.36, 7 * sc, 5); } }
}

// ---------------- laptop screens (1280 x 800; everything scales with W) ----------------
// a generic privacy-browser window frame: dark title bar with a tab, an address bar. Returns the content rect.
function browserFrame(x, W, H, { tab = 'Tor Browser', url = 'about:tor', icon = 'onion', accent = '#7d4698' } = {}) { const k = W / 1280;
  x.fillStyle = '#2a2a3c'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#1c1c2a'; x.fillRect(0, 0, W, 64 * k); for (let i = 0; i < 3; i++) { x.fillStyle = ['#ff5f57', '#ffbd2e', '#28c840'][i]; x.beginPath(); x.arc((28 + i * 30) * k, 32 * k, 10 * k, 0, 7); x.fill(); }
  x.fillStyle = '#3a3a52'; rr(x, 130 * k, 12 * k, 360 * k, 52 * k, [12 * k, 12 * k, 0, 0]); x.fill(); if (icon === 'onion') onion(x, 162 * k, 38 * k, 15 * k); else { x.fillStyle = accent; x.beginPath(); x.arc(162 * k, 38 * k, 14 * k, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; x.font = `700 ${26 * k}px Poppins`; x.textBaseline = 'middle'; x.fillText(tab, 188 * k, 40 * k); x.fillStyle = '#9a9ab4'; x.fillText('x', 460 * k, 38 * k); x.textBaseline = 'alphabetic';
  x.fillStyle = '#3a3a52'; x.fillRect(0, 64 * k, W, 66 * k); x.fillStyle = '#9a9ab4'; x.font = `800 ${34 * k}px Poppins`; x.fillText('<  >  C', 22 * k, 108 * k);
  x.fillStyle = '#20202e'; rr(x, 170 * k, 76 * k, W - 300 * k, 44 * k, 22 * k); x.fill(); x.fillStyle = accent; x.beginPath(); x.arc(198 * k, 98 * k, 9 * k, 0, 7); x.fill();
  x.fillStyle = '#d8d8ea'; x.font = `700 ${24 * k}px monospace`; x.fillText(url, 222 * k, 106 * k); onion(x, W - 90 * k, 98 * k, 16 * k); x.fillStyle = '#9a9ab4'; x.fillRect(W - 50 * k, 88 * k, 26 * k, 4 * k); x.fillRect(W - 50 * k, 97 * k, 26 * k, 4 * k); x.fillRect(W - 50 * k, 106 * k, 26 * k, 4 * k);
  return [0, 130 * k, W, H - 130 * k]; }
// onion-style globe icon: purple bulb, green rings, a small sprout
function onion(x, cx, cy, s) { x.fillStyle = '#7d4698'; x.beginPath(); x.moveTo(cx, cy - s * 1.25); x.bezierCurveTo(cx + s * 0.4, cy - s * 0.7, cx + s * 1.05, cy - s * 0.5, cx + s, cy + s * 0.1); x.bezierCurveTo(cx + s * 0.95, cy + s * 0.85, cx + s * 0.35, cy + s, cx, cy + s); x.bezierCurveTo(cx - s * 0.35, cy + s, cx - s * 0.95, cy + s * 0.85, cx - s, cy + s * 0.1); x.bezierCurveTo(cx - s * 1.05, cy - s * 0.5, cx - s * 0.4, cy - s * 0.7, cx, cy - s * 1.25); x.fill();
  x.strokeStyle = '#7ed957'; x.lineWidth = Math.max(1, s * 0.16); for (const q of [0.7, 0.42, 0.16]) { x.beginPath(); x.ellipse(cx, cy + s * 0.1, s * q, s * 0.82, 0, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(cx - s, cy + s * 0.1); x.lineTo(cx + s, cy + s * 0.1); x.stroke();
  x.fillStyle = '#7ed957'; x.beginPath(); x.ellipse(cx + s * 0.22, cy - s * 1.3, s * 0.3, s * 0.12, -0.5, 0, 7); x.fill(); }
// simple world map continents, (lon, lat) outlines
const CONT = [[[-165, 65], [-140, 70], [-100, 72], [-80, 68], [-60, 58], [-55, 48], [-70, 42], [-80, 30], [-82, 25], [-97, 20], [-90, 15], [-82, 8], [-105, 20], [-115, 30], [-125, 40], [-125, 50], [-140, 58], [-160, 58]],
  [[-50, 82], [-20, 80], [-20, 70], [-45, 60], [-55, 70]], [[-80, 10], [-60, 10], [-50, 0], [-35, -7], [-40, -22], [-55, -35], [-68, -55], [-75, -45], [-72, -20], [-80, -5]],
  [[-10, 36], [-10, 44], [0, 50], [5, 58], [10, 63], [25, 71], [40, 68], [45, 55], [40, 45], [28, 40], [15, 38], [5, 43]],
  [[-17, 15], [-15, 28], [-5, 35], [10, 37], [32, 31], [43, 12], [51, 11], [40, -5], [40, -15], [33, -26], [20, -35], [15, -25], [10, -5], [8, 4], [-8, 5]],
  [[40, 45], [45, 55], [40, 68], [70, 73], [110, 77], [140, 72], [180, 68], [160, 60], [140, 50], [130, 42], [122, 30], [110, 20], [105, 10], [100, 15], [92, 22], [80, 10], [72, 20], [60, 25], [50, 30], [35, 35]],
  [[114, -22], [122, -18], [132, -12], [142, -11], [150, -24], [150, -37], [140, -38], [130, -32], [115, -34]], [[-8, 50], [-3, 58], [2, 52]], [[130, 32], [142, 44], [140, 36]]];
// Tor connecting screen: k 0..1 draws the hops YOU > relay 1 > relay 2 > relay 3 > the mail site, with a packet travelling
export function drawTor(x, W, H, { k = 1 } = {}) { const s = W / 1280; const [cx0, cy0, cw, ch] = browserFrame(x, W, H, { tab: 'Tor Browser', url: 'Connecting to the Tor network...' });
  const g = x.createLinearGradient(0, cy0, 0, H); g.addColorStop(0, '#3a1e5a'); g.addColorStop(1, '#6a3a8e'); x.fillStyle = g; x.fillRect(cx0, cy0, cw, ch);
  onion(x, 86 * s, cy0 + 70 * s, 34 * s); x.fillStyle = '#ffffff'; x.font = `800 ${46 * s}px Poppins`; x.fillText('Tor Browser', 140 * s, cy0 + 86 * s);
  const done = k >= 0.999; x.fillStyle = done ? '#7ed957' : '#e8d8ff'; x.font = `700 ${28 * s}px Poppins`; x.fillText(done ? 'CONNECTED - your location is hidden' : 'Connecting... bouncing your connection', 440 * s, cy0 + 82 * s);
  // map panel
  const mx = 60 * s, my = cy0 + 130 * s, mw = W - 120 * s, mh = 420 * s; x.fillStyle = '#24123c'; rr(x, mx, my, mw, mh, 24 * s); x.fill();
  const P = (lon, lat) => [mx + 20 * s + (lon + 180) / 360 * (mw - 40 * s), my + 20 * s + (85 - lat) / 150 * (mh - 40 * s)];
  x.fillStyle = '#5a3a86'; for (const c of CONT) { x.beginPath(); c.forEach(([lo, la], i) => { const [px, py] = P(lo, la); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); }
  x.fillStyle = 'rgba(36,18,60,.55)'; for (let yy = my; yy < my + mh; yy += 9 * s) x.fillRect(mx, yy, mw, 3 * s);
  const N = [['YOU', -71, 42, '#ffd23a'], ['RELAY 1', 9, 50, '#7ed957'], ['RELAY 2', 138, 36, '#7ed957'], ['RELAY 3', -48, -16, '#7ed957'], ['MAIL SITE', 20, 2, '#5ac8ff']];
  const segs = N.length - 1, prog = Math.max(0, Math.min(1, k)) * segs;
  x.lineCap = 'round'; for (let i = 0; i < segs; i++) { const f = Math.max(0, Math.min(1, prog - i)); if (f <= 0) break; const [ax, ay] = P(N[i][1], N[i][2]), [bx, by] = P(N[i + 1][1], N[i + 1][2]);
    const mxp = (ax + bx) / 2, myp = Math.min(ay, by) - 90 * s; const q = (t) => [(1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mxp + t * t * bx, (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * myp + t * t * by];
    x.strokeStyle = 'rgba(255,210,58,.25)'; x.lineWidth = 16 * s; x.beginPath(); for (let t = 0; t <= f + 1e-6; t += 0.02) { const [px, py] = q(Math.min(t, f)); t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
    x.strokeStyle = '#ffd23a'; x.lineWidth = 6 * s; x.setLineDash([18 * s, 12 * s]); x.stroke(); x.setLineDash([]);
    if (f < 1) { const [px, py] = q(f); x.fillStyle = '#ffffff'; x.shadowColor = '#ffd23a'; x.shadowBlur = 20 * s; x.beginPath(); x.arc(px, py, 12 * s, 0, 7); x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent'; } }
  N.forEach(([lab, lo, la, col], i) => { const [px, py] = P(lo, la), lit = i === 0 || prog >= i - 0.02; x.fillStyle = lit ? col : 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(px, py, (i === 0 ? 18 : 14) * s, 0, 7); x.fill();
    x.strokeStyle = '#24123c'; x.lineWidth = 4 * s; x.stroke(); if (lit) { x.fillStyle = 'rgba(20,8,36,.8)'; const tw = (lab.length * 17 + 24) * s; rr(x, px - tw / 2, py + 22 * s, tw, 38 * s, 10 * s); x.fill(); ctext(x, lab, px, py + 42 * s, tw - 12 * s, 26 * s, col); } });
  // the hop chain spelled out + progress bar
  const chain = ['YOU', 'RELAY 1', 'RELAY 2', 'RELAY 3']; let ux = 70 * s; const yb = my + mh + 66 * s; x.font = `800 ${34 * s}px Poppins`; x.textBaseline = 'middle';
  chain.forEach((t, i) => { const lit = i === 0 || prog >= i - 0.02; x.fillStyle = lit ? (i ? '#7ed957' : '#ffd23a') : 'rgba(255,255,255,.3)'; x.fillText(t, ux, yb); ux += x.measureText(t).width + 18 * s; if (i < 3) { x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText('>', ux, yb); ux += 40 * s; } });
  x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(255,255,255,.18)'; rr(x, 760 * s, yb - 16 * s, 450 * s, 32 * s, 16 * s); x.fill(); x.fillStyle = done ? '#7ed957' : '#b98aff'; rr(x, 760 * s, yb - 16 * s, Math.max(32 * s, 450 * s * Math.min(1, k)), 32 * s, 16 * s); x.fill(); }

// throwaway inbox web page ("TempBox"): a message is typed (k reveals text), SEND turns into SENT
export function drawMail(x, W, H, { text = 'Bombs placed in four buildings. Two are real. Guess which. Be quick.', k = 1, sent = false, to = 'campus police; university officials; student newspaper', subject = 'WARNING' } = {}) { const s = W / 1280;
  const [, cy0, , ch] = browserFrame(x, W, H, { tab: 'TempBox - free disposable email', url: 'tempbox.mail/compose', icon: 'onion' });
  x.fillStyle = '#eef3f8'; x.fillRect(0, cy0, W, ch);
  x.fillStyle = '#ff7a2a'; x.fillRect(0, cy0, W, 84 * s); x.fillStyle = '#ffffff'; rr(x, 30 * s, cy0 + 16 * s, 52 * s, 52 * s, 12 * s); x.fill(); x.fillStyle = '#ff7a2a'; x.fillRect(42 * s, cy0 + 30 * s, 28 * s, 22 * s); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(42 * s, cy0 + 30 * s); x.lineTo(56 * s, cy0 + 44 * s); x.lineTo(70 * s, cy0 + 30 * s); x.strokeStyle = '#ffffff'; x.lineWidth = 3 * s; x.stroke();
  x.fillStyle = '#ffffff'; x.font = `800 ${40 * s}px Poppins`; x.fillText('TempBox', 98 * s, cy0 + 56 * s); x.font = `700 ${22 * s}px Poppins`; x.fillText('no sign-up  -  self-destructs in 60 min', 300 * s, cy0 + 54 * s);
  x.fillStyle = '#1c2a3a'; rr(x, W - 360 * s, cy0 + 18 * s, 330 * s, 48 * s, 24 * s); x.fill(); ctext(x, 'k7x9q2@tempbox.mail', W - 195 * s, cy0 + 43 * s, 300 * s, 24 * s, '#ffd23a', 700);
  // compose card
  const px = 60 * s, py = cy0 + 110 * s, pw = W - 120 * s, ph = ch - 140 * s; x.shadowColor = 'rgba(0,20,60,.25)'; x.shadowBlur = 24 * s; x.fillStyle = '#ffffff'; rr(x, px, py, pw, ph, 20 * s); x.fill(); x.shadowColor = 'transparent';
  x.fillStyle = '#ff7a2a'; rr(x, px, py, pw, 60 * s, [20 * s, 20 * s, 0, 0]); x.fill(); x.fillStyle = '#ffffff'; x.font = `800 ${30 * s}px Poppins`; x.fillText('NEW MESSAGE', px + 26 * s, py + 41 * s);
  const row = (lab, val, y) => { x.fillStyle = '#8a94a8'; x.font = `700 ${26 * s}px Poppins`; x.fillText(lab, px + 26 * s, y); x.fillStyle = '#1a2230'; fitText(x, val, pw - 170 * s, 28 * s, 700); x.fillText(val, px + 130 * s, y); x.fillStyle = '#dfe4ec'; x.fillRect(px + 20 * s, y + 18 * s, pw - 40 * s, 2 * s); };
  row('To:', to, py + 112 * s); row('Subject:', subject, py + 168 * s); x.fillStyle = '#8a94a8'; x.font = `700 ${26 * s}px Poppins`; x.fillText('Subject:', px + 26 * s, py + 168 * s);
  // body: typed text, word-wrapped, big
  const shown = text.slice(0, Math.round(text.length * Math.max(0, Math.min(1, k)))); x.font = `800 ${44 * s}px Poppins`; x.fillStyle = '#c4141c';
  const words = shown.split(' '); let line = '', ly = py + 250 * s; const maxW = pw - 60 * s, lines = [];
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } lines.push(line);
  lines.forEach((l, i) => x.fillText(l, px + 28 * s, ly + i * 58 * s)); if (!sent && k < 1) { const last = lines[lines.length - 1]; x.fillStyle = '#1a2230'; x.fillRect(px + 32 * s + x.measureText(last).width, ly + (lines.length - 1) * 58 * s - 40 * s, 5 * s, 48 * s); }
  // SEND / SENT button
  const bx = px + pw - 250 * s, by = py + ph - 86 * s; x.fillStyle = sent ? '#2aa84a' : '#1d6ad8'; x.shadowColor = sent ? 'rgba(42,168,74,.6)' : 'rgba(29,106,216,.5)'; x.shadowBlur = 18 * s; rr(x, bx, by, 224 * s, 64 * s, 32 * s); x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent';
  ctext(x, sent ? 'SENT' : 'SEND', bx + (sent ? 128 : 112) * s, by + 34 * s, 150 * s, 34 * s, '#ffffff');
  if (sent) { x.strokeStyle = '#ffffff'; x.lineWidth = 7 * s; x.beginPath(); x.moveTo(bx + 34 * s, by + 33 * s); x.lineTo(bx + 48 * s, by + 46 * s); x.lineTo(bx + 72 * s, by + 18 * s); x.stroke(); }
  else { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(bx + 176 * s, by + 20 * s); x.lineTo(bx + 206 * s, by + 32 * s); x.lineTo(bx + 176 * s, by + 44 * s); x.lineTo(bx + 182 * s, by + 32 * s); x.fill(); }
  x.fillStyle = '#8a94a8'; x.font = `700 ${22 * s}px Poppins`; x.fillText('Sent through 3 relays  -  sender hidden', px + 28 * s, by + 42 * s); }

// desktop with a calendar reminder: FINAL EXAM 9:00 AM - EMERSON HALL
export function drawExam(x, W, H, { time = '8:30 AM', mins = 30 } = {}) { const s = W / 1280;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#a8182a'); g.addColorStop(0.55, '#e0464a'); g.addColorStop(1, '#ff9a5a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(255,255,255,${0.04 + i * 0.01})`; x.beginPath(); x.arc(W * (0.1 + i * 0.2), H * (0.9 - (i % 2) * 0.5), (120 + i * 40) * s, 0, 7); x.fill(); }
  // menu bar with the clock
  x.fillStyle = 'rgba(20,10,20,.55)'; x.fillRect(0, 0, W, 44 * s); x.fillStyle = '#ffffff'; x.font = `700 ${24 * s}px Poppins`; x.fillText('File   Edit   View   Window', 30 * s, 30 * s); x.font = `800 ${26 * s}px Poppins`; x.textAlign = 'right'; x.fillText('Mon 16 Dec   ' + time, W - 26 * s, 31 * s); x.textAlign = 'left';
  // a study document window behind
  x.fillStyle = '#ffffff'; rr(x, 70 * s, 110 * s, 560 * s, 560 * s, 14 * s); x.fill(); x.fillStyle = '#e8ecf2'; rr(x, 70 * s, 110 * s, 560 * s, 46 * s, [14 * s, 14 * s, 0, 0]); x.fill(); ctext(x, 'study_guide_FINAL.doc', 350 * s, 134 * s, 400 * s, 22 * s, '#4a5266', 700);
  for (let i = 0; i < 13; i++) { x.fillStyle = i % 4 === 0 ? '#1a2230' : '#9aa2b4'; x.fillRect(100 * s, (190 + i * 34) * s, (200 + ((i * 53) % 260)) * s, (i % 4 === 0 ? 14 : 9) * s); if (i % 3 === 1) { x.fillStyle = 'rgba(255,230,0,.55)'; x.fillRect(96 * s, (184 + i * 34) * s, 220 * s, 20 * s); } }
  // the reminder card (big, centred right)
  const cx = 560 * s, cy = 170 * s, cw = 660 * s, chh = 470 * s; x.shadowColor = 'rgba(40,0,10,.45)'; x.shadowBlur = 40 * s; x.fillStyle = '#ffffff'; rr(x, cx, cy, cw, chh, 28 * s); x.fill(); x.shadowColor = 'transparent';
  x.fillStyle = '#c8141c'; rr(x, cx, cy, cw, 86 * s, [28 * s, 28 * s, 0, 0]); x.fill();
  // bell icon
  { const bx = cx + 52 * s, by = cy + 44 * s; x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(bx - 20 * s, by + 14 * s); x.quadraticCurveTo(bx - 20 * s, by - 24 * s, bx, by - 24 * s); x.quadraticCurveTo(bx + 20 * s, by - 24 * s, bx + 20 * s, by + 14 * s); x.lineTo(bx + 26 * s, by + 20 * s); x.lineTo(bx - 26 * s, by + 20 * s); x.fill(); x.beginPath(); x.arc(bx, by + 24 * s, 7 * s, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; x.font = `800 ${32 * s}px Poppins`; x.fillText('CALENDAR  -  REMINDER', cx + 96 * s, cy + 56 * s);
  ctext(x, 'FINAL EXAM', cx + cw / 2, cy + 170 * s, cw - 60 * s, 92 * s, '#c8141c'); ctext(x, '9:00 AM  -  EMERSON HALL', cx + cw / 2, cy + 262 * s, cw - 60 * s, 48 * s, '#1a2230');
  ctext(x, `Monday, December 16   -   in ${mins} minutes`, cx + cw / 2, cy + 322 * s, cw - 80 * s, 28 * s, '#6a7286', 700);
  for (const [i, t, c] of [[0, 'Snooze', '#e8ecf2'], [1, 'Dismiss', '#c8141c']]) { x.fillStyle = c; rr(x, cx + (60 + i * 290) * s, cy + 372 * s, 250 * s, 66 * s, 33 * s); x.fill(); ctext(x, t, cx + (185 + i * 290) * s, cy + 406 * s, 200 * s, 30 * s, i ? '#ffffff' : '#3a4256'); }
  // dock
  x.fillStyle = 'rgba(255,255,255,.3)'; rr(x, W / 2 - 330 * s, H - 92 * s, 660 * s, 80 * s, 22 * s); x.fill(); const DC = ['#1d6ad8', '#2aa84a', '#ffd23a', '#7d4698', '#ff7a2a', '#e8453a', '#2ab0e0', '#ffffff'];
  DC.forEach((c, i) => { x.fillStyle = c; rr(x, W / 2 - 310 * s + i * 80 * s, H - 80 * s, 60 * s, 58 * s, 14 * s); x.fill(); }); onion(x, W / 2 - 310 * s + 3 * 80 * s + 30 * s, H - 50 * s, 16 * s); }

// wall calendar: DECEMBER 2013 (1st = Sunday), days 1..15 crossed off, a red circle on the 16th labelled FINAL
export function drawCalendar(x, W, H) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  const ph = H * 0.42; const g = x.createLinearGradient(0, 0, 0, ph); g.addColorStop(0, '#3a8ae8'); g.addColorStop(1, '#cfe8fb'); x.fillStyle = g; x.fillRect(14, 26, W - 28, ph);
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(14, ph * 0.8); x.quadraticCurveTo(W * 0.5, ph * 0.62, W - 14, ph * 0.76); x.lineTo(W - 14, ph + 26); x.lineTo(14, ph + 26); x.fill();
  for (const [u, sc] of [[0.2, 1], [0.48, 1.3], [0.78, 0.9]]) { x.fillStyle = '#2e6a4a'; x.beginPath(); x.moveTo(W * u, ph * 0.3); x.lineTo(W * u + 34 * sc, ph * 0.82); x.lineTo(W * u - 34 * sc, ph * 0.82); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(W * u, ph * 0.3); x.lineTo(W * u + 13 * sc, ph * 0.45); x.lineTo(W * u - 13 * sc, ph * 0.45); x.fill(); }
  x.fillStyle = '#5a6272'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(30 + i * (W - 60) / 13, 14, 6, 0, 7); x.fill(); }
  ctext(x, 'DECEMBER 2013', W / 2, ph + 64, W * 0.86, 54, '#c8141c');
  const gx = 18, gy = ph + 104, cw = (W - 36) / 7, chh = (H - gy - 18) / 6; x.textAlign = 'left';
  ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d, i) => ctext(x, d, gx + i * cw + cw / 2, gy + chh * 0.32, cw, 26, i === 0 ? '#c8141c' : '#5a6272'));
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const X = gx + i * cw, Y = gy + chh * 0.62 + j * chh; x.strokeStyle = '#d0d4de'; x.lineWidth = 2; x.strokeRect(X, Y, cw, chh); const d = j * 7 + i + 1; if (d > 31) continue;
    x.fillStyle = i === 0 ? '#c8141c' : '#2a3040'; x.font = '800 24px Poppins'; x.fillText(String(d), X + 7, Y + 26);
    if (d < 16) { x.strokeStyle = 'rgba(30,60,160,.7)'; x.lineWidth = 4; x.beginPath(); x.moveTo(X + 10, Y + 10); x.lineTo(X + cw - 10, Y + chh - 10); x.moveTo(X + cw - 10, Y + 10); x.lineTo(X + 10, Y + chh - 10); x.stroke(); }
    if (d === 16) { x.fillStyle = 'rgba(255,40,40,.14)'; x.fillRect(X + 2, Y + 2, cw - 4, chh - 4); x.strokeStyle = '#e8141c'; x.lineWidth = 7; x.beginPath(); x.ellipse(X + cw / 2, Y + chh / 2, cw * 0.62, chh * 0.6, -0.1, 0, 7); x.stroke(); } }
  // FINAL label under the 16th with an arrow
  { const X = gx + 1 * cw, Y = gy + chh * 0.62 + 2 * chh; x.save(); x.translate(X + cw / 2, Y + chh * 1.55); x.rotate(-0.08); x.fillStyle = '#e8141c'; rr(x, -cw * 0.9, -26, cw * 1.8, 52, 10); x.fill(); ctext(x, 'FINAL!', 0, 2, cw * 1.6, 38, '#ffffff'); x.restore(); } }
// a small phone lock screen
function drawPhone(x, W, H) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2a8a'); g.addColorStop(1, '#e0466a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  ctext(x, '8:31', W / 2, H * 0.2, W * 0.8, W * 0.34, '#ffffff'); ctext(x, 'Monday, December 16', W / 2, H * 0.3, W * 0.8, W * 0.07, '#ffffff', 700);
  x.fillStyle = 'rgba(255,255,255,.85)'; rr(x, W * 0.07, H * 0.4, W * 0.86, H * 0.12, 16); x.fill(); ctext(x, 'FINAL EXAM in 29 min', W / 2, H * 0.46, W * 0.78, W * 0.075, '#c8141c'); }

// ---------------- reusable props (as 015) ----------------
// low-backed task chair (faces +z at ry 0; seat top 0.48; back top 0.86 so over-the-shoulder shots stay clear)
function lowChair(p, x, z, ry, col = '#e8453a') { const g = grp(p, x, 0, z, ry), m = std(col, { roughness: 0.6 }), blk = std('#22242c', { roughness: 0.4, metalness: 0.3 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, leg = box(0.3, 0.04, 0.05, blk, Math.cos(a) * 0.15, 0.09, Math.sin(a) * 0.15, g, 0.012); leg.rotation.y = -a; sph(0.03, blk, Math.cos(a) * 0.29, 0.035, Math.sin(a) * 0.29, g, 10, 8); }
  cyl(0.035, 0.035, 0.12, blk, 0, 0.14, 0, g, 12); cyl(0.025, 0.025, 0.22, chrome, 0, 0.3, 0, g, 12); box(0.24, 0.04, 0.24, blk, 0, 0.405, 0, g, 0.01);
  box(0.5, 0.075, 0.48, m, 0, 0.443, 0.02, g, 0.035); box(0.05, 0.2, 0.035, blk, 0, 0.56, -0.24, g, 0.01);
  const bk = box(0.46, 0.24, 0.07, m, 0, 0.74, -0.27, g, 0.04); bk.rotation.x = -0.12; box(0.36, 0.06, 0.02, std(shade(col, 0.78), { roughness: 0.7 }), 0, 0.7, -0.23, g, 0.008);
  for (const s of [-1, 1]) { box(0.04, 0.16, 0.04, blk, s * 0.24, 0.55, 0.02, g, 0.01); box(0.06, 0.03, 0.26, blk, s * 0.24, 0.64, 0.04, g, 0.012); }
  return g; }
function mug(p, x, y, z, col = '#ffffff', ry = 0) { const g = grp(p, x, y, z, ry), m = std(col, { roughness: 0.3 }); cyl(0.042, 0.038, 0.1, m, 0, 0.05, 0, g, 18); cyl(0.036, 0.036, 0.005, std('#4a2a14', { roughness: 0.2 }), 0, 0.092, 0, g, 16).userData.noInk = true;
  add(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 14), m), 0.045, 0.05, 0, g); return g; }
function keyboard(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry); box(0.44, 0.02, 0.14, std('#2a2c34', { roughness: 0.45 }), 0, 0.01, 0, g, 0.006);
  const t = canvasTex(440, 140, (c, W, H) => { c.fillStyle = '#2a2c34'; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { c.fillStyle = (j === 4 && i > 4 && i < 10) ? '#e8eaee' : '#d8dce4'; rr(c, 8 + i * 28.5, 10 + j * 25, 24, 21, 4); c.fill(); } });
  const k = plane(0.42, 0.13, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.0205, 0, g); k.rotation.x = -Math.PI / 2; k.userData.noInk = true; return g; }
function binders(p, x, y, z, ry, n = 5, seed = 2, h = 0.3) { const g = grp(p, x, y, z, ry), r = rng(seed); let u = 0; for (let i = 0; i < n; i++) { const w = 0.05 + r() * 0.03, c = ['#1e3a8a', '#e8453a', '#2ab0e0', '#ffd23a', '#3cb84a', '#ffffff', '#ff8a2a'][Math.floor(r() * 7)];
  const b = box(w, h, 0.26, std(c, { roughness: 0.45 }), u + w / 2, h / 2, 0, g, 0.006); b.rotation.z = (r() < 0.15 && i === n - 1) ? -0.2 : 0; noInk(box(w * 0.7, 0.08, 0.005, std('#ffffff'), u + w / 2, h * 0.66, 0.131, g, 0)); noInk(cyl(0.012, 0.012, 0.006, std('#2a2a30'), u + w / 2, h * 0.25, 0.131, g, 10)).rotation.x = Math.PI / 2; u += w + 0.004; } return g; }
function books(p, x, y, z, ry, n = 8, seed = 3, maxH = 0.28) { const g = grp(p, x, y, z, ry), r = rng(seed); let u = 0; for (let i = 0; i < n; i++) { const w = 0.03 + r() * 0.03, h = maxH * (0.7 + r() * 0.3), c = ['#c4282a', '#1e3a8a', '#e8b43a', '#3a8a5a', '#f4efe0', '#7a3a8a', '#ff8a2a'][Math.floor(r() * 7)];
  box(w, h, 0.2, std(c, { roughness: 0.6 }), u + w / 2, h / 2, 0, g, 0.004); noInk(box(w * 0.8, 0.012, 0.005, std('#e8c058', { metalness: 0.5, roughness: 0.4 }), u + w / 2, h * 0.8, 0.101, g, 0)); u += w + 0.002; } return g; }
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
// framed wall picture (faces +z at ry 0) with a canvas inside
function framed(p, x, y, z, ry, w, h, draw, frame = '#e0b04a', cw = 512) { const g = grp(p, x, y, z, ry); box(w + 0.08, h + 0.08, 0.04, std(frame, { roughness: 0.35, metalness: frame === '#e0b04a' ? 0.5 : 0 }), 0, 0, 0.02, g, 0.008);
  noInk(plane(w, h, std('#ffffff', { map: canvasTex(cw, Math.round(cw * h / w), draw), roughness: 0.6 }), 0, 0, 0.041, g)); return g; }

// ---------------- props for this room ----------------
// a red-brick college hall outside the window: brick body, white cornice and window frames, a slate roof capped in snow,
// chimneys and (optionally) a white cupola with a green dome. Facade faces +z.
function brickHall(p, x, z, w, d, top, rh, seed = 1, cupola = false) { const g = grp(p, x, 0, z), r = rng(seed), BT = brickTex(seed);
  const fT = canvasTex(512, 512, (c, W, H) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, W, H); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const X = 40 + i * 120, Y = 50 + j * 160;
    c.fillStyle = '#fbf8f0'; c.fillRect(X - 10, Y - 10, 70, 120); c.fillStyle = r() < 0.2 ? '#ffd88a' : '#4a6a9a'; c.fillRect(X, Y, 50, 100); c.fillStyle = '#fbf8f0'; c.fillRect(X + 22, Y, 6, 100); for (let q = 1; q < 3; q++) c.fillRect(X, Y + q * 33, 50, 5); c.fillStyle = '#e8e2d4'; c.fillRect(X - 14, Y + 108, 78, 10); } });
  fT.wrapS = fT.wrapT = THREE.RepeatWrapping; fT.repeat.set(w / 4.8, 1);
  const body = tbox(w, 16, d, BT, 2.0, 0, top - 8, 0, g, { roughness: 0.85 }); body.userData.noInk = true; body.castShadow = false;
  const fm = new THREE.MeshStandardMaterial({ map: fT, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let k = 0; k < 2; k++) noInk(plane(w - 0.4, 4.8, fm, 0, top - 2.7 - k * 4.8, d / 2 + 0.02, g));
  const white = std('#fbf8f0', { roughness: 0.5 }); box(w + 0.3, 0.3, d + 0.3, white, 0, top + 0.05, 0, g, 0.03); box(w + 0.1, 0.12, 0.1, white, 0, top - 5.3, d / 2 + 0.05, g, 0.02);
  const slate = std('#5a6478', { roughness: 0.6 }), snow = std('#f8fbff', { roughness: 0.9 }), ang = Math.atan2(rh, d / 2 + 0.2), sl = Math.hypot(rh, d / 2 + 0.2);
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.2, 0); sh.lineTo(0, rh); sh.lineTo(d / 2 + 0.2, 0); sh.closePath(); const L = w + 0.2, rg = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }); rg.translate(0, 0, -L / 2); rg.rotateY(Math.PI / 2);
  add(new THREE.Mesh(rg, slate), 0, top + 0.2, 0, g).castShadow = false;
  for (const s of [-1, 1]) { const k = 0.55 + r() * 0.25, sb = box(L + 0.06, 0.12, sl * k, snow, 0, top + 0.2 + rh * (1 - k / 2) + 0.06, s * (d / 2 + 0.2) * k / 2, g, 0.05); sb.rotation.x = s * ang; sb.castShadow = false; }
  // dormers on the front slope
  for (let i = 0; i < Math.floor(w / 3.2); i++) { const dx = -w / 2 + 1.6 + i * 3.2; const DG = grp(g, dx, top + 0.2 + rh * 0.3, d / 2 - (d / 2 + 0.2) * 0.3);
    box(0.9, 1.0, 0.9, white, 0, 0.5, 0, DG, 0.03); noInk(box(0.5, 0.6, 0.02, std('#4a6a9a', { roughness: 0.3 }), 0, 0.45, 0.46, DG, 0)); const rf = new THREE.Shape(); rf.moveTo(-0.6, 0); rf.lineTo(0, 0.5); rf.lineTo(0.6, 0); rf.closePath();
    const rgd = new THREE.ExtrudeGeometry(rf, { depth: 1.0, bevelEnabled: false }); rgd.translate(0, 0, -0.5); add(new THREE.Mesh(rgd, snow), 0, 1.0, 0, DG); }
  for (const cx of [-w * 0.36, w * 0.36]) { box(0.7, rh + 1.2, 0.5, std('#a8442c', { roughness: 0.8 }), cx, top + rh * 0.5 + 0.6, -d * 0.1, g, 0.02); box(0.82, 0.16, 0.62, snow, cx, top + rh + 1.25, -d * 0.1, g, 0.05); }
  if (cupola) { const CU = grp(g, 0, top + rh + 0.1, 0); box(1.4, 1.6, 1.4, white, 0, 0.8, 0, CU, 0.04); for (const s of [-1, 1]) for (const q of [0, 1]) { const o = noInk(box(0.36, 0.8, 0.02, std('#4a6a9a'), 0, 0.9, 0, CU, 0)); if (q) { o.rotation.y = Math.PI / 2; o.position.set(s * 0.71, 0.9, 0); } else o.position.set(0, 0.9, s * 0.71); }
    box(1.7, 0.16, 1.7, white, 0, 1.68, 0, CU, 0.03); const dm = sph(0.8, std('#3a9a7a', { roughness: 0.45 }), 0, 1.75, 0, CU, 20, 10); dm.scale.set(1, 0.9, 1); sph(0.55, snow, 0, 2.1, 0, CU, 16, 8).scale.set(1, 0.4, 1); cyl(0.03, 0.03, 1.2, std('#e8c04a', { metalness: 0.6, roughness: 0.3 }), 0, 2.9, 0, CU, 8); }
  return g; }
// a bare winter tree (recursive branches, snow on the upper sides)
function bareTree(p, x, y, z, s = 1, seed = 1) { const g = grp(p, x, y, z); g.scale.setScalar(s); const r = rng(seed), bark = std('#5a4436', { roughness: 0.9, flatShading: true }), snow = std('#f8fbff', { roughness: 0.9 });
  const branch = (par, len, rad, d) => { const B = new THREE.Group(); par.add(B); const geo = new THREE.CylinderGeometry(rad * 0.62, rad, len, 6); geo.translate(0, len / 2, 0); add(new THREE.Mesh(geo, bark), 0, 0, 0, B);
    if (d < 3) { const sg = new THREE.BoxGeometry(rad * 1.2, len * 0.7, rad * 0.5); sg.translate(0, len * 0.5, rad * 0.55); add(new THREE.Mesh(sg, snow), 0, 0, 0, B).castShadow = false; }
    if (d > 0) { const n = d > 2 ? 3 : 2 + (r() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) { const C = branch(B, len * (0.62 + r() * 0.15), rad * 0.62, d - 1); C.position.y = len * (0.55 + r() * 0.4); C.rotation.set(0.45 + r() * 0.35, i / n * Math.PI * 2 + r(), 0, 'YXZ'); } }
    return B; };
  branch(g, 3.0, 0.16, 4); return g; }
// rumpled duvet: a subdivided slab with soft bumps and a draped edge (top at y 0, centred, w along x, d along z)
function duvet(p, x, y, z, w, d, mat, seed = 3) { const r = rng(seed), geo = new THREE.BoxGeometry(w, 0.12, d, 28, 1, 28), pos = geo.attributes.position; const bumps = Array.from({ length: 9 }, () => [(r() - 0.5) * w, (r() - 0.5) * d, 0.04 + r() * 0.07, 0.15 + r() * 0.25]);
  for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i); let h = 0; for (const [bx, bz, a, s] of bumps) h += a * Math.exp(-((px - bx) ** 2 + (pz - bz) ** 2) / (s * s)); h += 0.015 * Math.sin(px * 9 + pz * 5);
    let ny = py + (py > 0 ? h : 0); if (Math.abs(px) > w / 2 - 0.01 && py < 0) ny -= 0.22; pos.setY(i, ny); }
  geo.computeVertexNormals(); const m = add(new THREE.Mesh(geo, mat), x, y, z, p); return m; }
// a fat pillow
function pillow(p, x, y, z, ry, mat) { const m = sph(0.3, mat, x, y, z, p, 18, 10); m.scale.set(1.0, 0.22, 0.6); m.rotation.y = ry; return m; }
// backpack (front faces +z)
function backpack(p, x, z, ry, col = '#1e4a9a', col2 = '#c8282e') { const g = grp(p, x, 0, z, ry), m = std(col, { roughness: 0.75 }), m2 = std(col2, { roughness: 0.7 }), blk = std('#1e2028', { roughness: 0.6 });
  box(0.32, 0.44, 0.18, m, 0, 0.23, 0, g, 0.08); box(0.24, 0.2, 0.08, m2, 0, 0.16, 0.1, g, 0.04); box(0.2, 0.02, 0.02, blk, 0, 0.27, 0.13, g, 0.006); box(0.3, 0.025, 0.02, blk, 0, 0.42, 0.08, g, 0.006);
  const hd = add(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), blk), 0, 0.46, -0.02, g); for (const s of [-1, 1]) { const st = box(0.05, 0.36, 0.025, blk, s * 0.09, 0.24, -0.1, g, 0.01); st.rotation.x = 0.1; }
  noInk(cyl(0.035, 0.035, 0.005, std('#ffd23a'), 0.08, 0.3, 0.095, g, 14)).rotation.x = Math.PI / 2; return g; }
// a can of energy drink (generic "VOLT")
function energyCan(p, x, y, z, ry = 0, tipped = false) { const t = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#16181e'; c.fillRect(0, 0, W, H); c.fillStyle = '#7eff3a'; c.beginPath(); c.moveTo(60, 10); c.lineTo(40, 66); c.lineTo(62, 66); c.lineTo(46, 118); c.lineTo(92, 50); c.lineTo(68, 50); c.lineTo(84, 10); c.fill();
    c.fillStyle = '#7eff3a'; c.font = '800 44px Poppins'; c.fillText('VOLT', 108, 80); c.fillStyle = '#ff3aa8'; c.fillRect(0, H - 14, W, 8); });
  const g = grp(p, x, y, z, ry); const body = cyl(0.033, 0.033, 0.155, std('#ffffff', { map: t, roughness: 0.3, metalness: 0.4 }), 0, 0.0775, 0, g, 22); cyl(0.028, 0.033, 0.012, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), 0, 0.161, 0, g, 22);
  if (tipped) { g.rotation.z = Math.PI / 2; g.position.y = y + 0.033; } return g; }
// anglepoise desk lamp (shade points toward +z at ry 0)
function deskLamp(p, x, y, z, ry, col = '#ffd23a') { const g = grp(p, x, y, z, ry), m = std(col, { roughness: 0.35, metalness: 0.2 }), ch = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  cyl(0.08, 0.09, 0.025, m, 0, 0.0125, 0, g, 20); const a1 = cyl(0.009, 0.009, 0.36, ch, 0, 0.19, -0.04, g, 8); a1.rotation.x = -0.25; sph(0.018, m, 0, 0.36, -0.085, g, 10, 8);
  const a2 = cyl(0.009, 0.009, 0.3, ch, 0, 0.42, 0.04, g, 8); a2.rotation.x = 1.15; const SH = grp(g, 0, 0.46, 0.18); SH.rotation.x = 0.9;
  const shg = new THREE.CylinderGeometry(0.035, 0.09, 0.13, 20, 1, true); add(new THREE.Mesh(shg, std(col, { roughness: 0.35, side: THREE.DoubleSide })), 0, 0, 0, SH); sph(0.04, m, 0, 0.065, 0, SH, 12, 8);
  noInk(cyl(0.075, 0.075, 0.004, glowMat('#fff2d0', 1.6), 0, -0.055, 0, SH, 18)).castShadow = false; return g; }
// a hardback book lying flat (spine along x), canvas cover title
function flatBook(p, x, y, z, ry, w, d, h, col, title, sub = '') { const g = grp(p, x, y, z, ry); box(w, h, d, std(col, { roughness: 0.55 }), 0, h / 2, 0, g, 0.004); noInk(box(w - 0.012, h - 0.008, d - 0.006, std('#fbf6e8', { roughness: 0.9 }), 0.006, h / 2, 0, g, 0));
  const t = canvasTex(256, Math.round(256 * d / w), (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, H * 0.62, W, H * 0.08); ctext(c, title, W / 2, H * 0.32, W * 0.86, H * 0.18, '#ffffff'); if (sub) ctext(c, sub, W / 2, H * 0.48, W * 0.8, H * 0.08, '#ffe8a8', 700); });
  const top = noInk(plane(w - 0.004, d - 0.004, std('#ffffff', { map: t, roughness: 0.55 }), 0, h + 0.0015, 0, g)); top.rotation.x = -Math.PI / 2; return g; }
// highlighter (lying along x)
function highlighter(p, x, y, z, ry, col) { const g = grp(p, x, y, z, ry); const b = cyl(0.011, 0.011, 0.11, std(col, { roughness: 0.4 }), 0, 0.011, 0, g, 10); b.rotation.z = Math.PI / 2; const c = cyl(0.012, 0.012, 0.035, std('#1e2028', { roughness: 0.4 }), 0.07, 0.011, 0, g, 10); c.rotation.z = Math.PI / 2; noInk(box(0.006, 0.014, 0.016, std(col, { emissive: col, emissiveIntensity: 0.3 }), -0.058, 0.011, 0, g, 0)); return g; }

// ===================================================================================================================
// THE DORM ROOM. x -2..2, z -2.25..2.25, ceiling 2.7. Window wall z = -2.25 (opening x -1.45..0.95, y 0.9..2.4).
// ===================================================================================================================
export function buildDorm(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'dorm'; const U = g.userData, Ht = 2.7, P = Math.PI;
  const T = { wall: plasterTex({ base: '#fbefd6', seed: 901 }), accent: plasterTex({ base: '#5ab4e8', seed: 902 }), ceil: plasterTex({ base: '#fdf8ee', seed: 903 }), hall: blockTex(), floor: K.planks(THREE, { base: '#d8a066', n: 6, seed: 911, nails: false, butt: true }) };
  const oak = texM(K.planks(THREE, { base: '#d89a5a', n: 6, seed: 912, nails: false, butt: false }), { roughness: 0.45 }), maple = texM(K.planks(THREE, { base: '#e8b878', n: 5, seed: 913, nails: false, butt: false }), { roughness: 0.42 });
  const white = std('#fbf8f2', { roughness: 0.45 }), blk = std('#1e2028', { roughness: 0.4 }), dgr = std('#3a3e48', { roughness: 0.4, metalness: 0.4 }), brass = std('#e0b04a', { metalness: 0.75, roughness: 0.3 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  const crimson = std('#c8202e', { roughness: 0.6 }), glass = new THREE.MeshStandardMaterial({ color: '#d8eeff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false });

  // ---- shell: floor, walls (back wall 0.3 thick around the window, sky-blue accent), front wall with the door opening, ceiling
  tbox(4.4, 0.2, 4.9, T.floor, 1.6, 0, -0.1, 0, g, { roughness: 0.5 });
  const WX0 = -1.45, WX1 = 0.95, WY0 = 0.9, WY1 = 2.4, BZ = -2.4, DX0 = 0.9, DX1 = 1.75, DH = 2.12;
  for (const [x0, x1, y0, y1] of [[-2.2, 2.2, -0.1, WY0], [-2.2, 2.2, WY1, Ht + 0.1], [-2.2, WX0, WY0, WY1], [WX1, 2.2, WY0, WY1]]) tbox(x1 - x0, y1 - y0, 0.3, T.accent, 2.4, (x0 + x1) / 2, (y0 + y1) / 2, BZ, g);
  for (const [x0, x1, y0, y1] of [[-2.2, DX0, -0.1, Ht + 0.1], [DX1, 2.2, -0.1, Ht + 0.1], [DX0, DX1, DH, Ht + 0.1]]) tbox(x1 - x0, y1 - y0, 0.2, T.wall, 2.4, (x0 + x1) / 2, (y0 + y1) / 2, 2.35, g);
  for (const s of [-1, 1]) tbox(0.2, Ht + 0.2, 4.9, T.wall, 2.4, s * 2.1, Ht / 2, 0, g);
  tbox(4.4, 0.2, 4.9, T.ceil, 2, 0, Ht + 0.1, 0, g, { roughness: 1, emissive: '#fdf2de', emissiveIntensity: 0.3 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // skirting and crown moulding
  for (const [w, d, x, z] of [[4, 0.03, 0, -2.24], [0.03, 4.5, -1.99, 0], [0.03, 4.5, 1.99, 0]]) { box(w, 0.12, d, white, x, 0.06, z, g, 0.006); box(w, 0.08, d + 0.04, white, x, Ht - 0.04, z, g, 0.01); }
  for (const [x0, x1] of [[-2, DX0 - 0.06], [DX1 + 0.06, 2]]) box(x1 - x0, 0.12, 0.03, white, (x0 + x1) / 2, 0.06, 2.24, g, 0.006); box(4, 0.08, 0.06, white, 0, Ht - 0.04, 2.23, g, 0.01);
  // ceiling: a flush dome light and a smoke detector
  { const CL = grp(g, 0, Ht, 0.1); cyl(0.2, 0.2, 0.02, white, 0, -0.01, 0, CL, 28); const dm = sph(0.18, glowMat('#fff6e4', 1.1), 0, -0.02, 0, CL, 24, 8); dm.scale.set(1, 0.36, 1); dm.castShadow = false; noInk(dm);
    const SD = grp(g, -0.9, Ht, -1.0); cyl(0.07, 0.07, 0.03, white, 0, -0.015, 0, SD, 18); noInk(sph(0.006, glowMat('#ff2a2a', 1.2), 0.04, -0.032, 0, SD, 8, 6)); }
  // area rug
  { const rg2 = plane(1.9, 1.4, std('#ffffff', { map: canvasTex(760, 560, drawRug), roughness: 0.95 }), -0.15, 0.006, 0.35, g); rg2.rotation.x = -P / 2; rg2.userData.noInk = true; rg2.receiveShadow = true; }

  // ---- THE WINDOW (z = -2.25): two white double-hung 6-over-6 windows, deep sill, crimson curtains, radiator under the right one
  { const WG = grp(g, 0, 0, 0), fm = std('#ffffff', { roughness: 0.4 }), FZ = -2.42;
    box(WX1 - WX0, 0.04, 0.3, white, (WX0 + WX1) / 2, WY0 + 0.02, BZ, WG, 0); box(WX1 - WX0, 0.04, 0.3, white, (WX0 + WX1) / 2, WY1 - 0.02, BZ, WG, 0); box(0.04, WY1 - WY0, 0.3, white, WX0 + 0.02, (WY0 + WY1) / 2, BZ, WG, 0); box(0.04, WY1 - WY0, 0.3, white, WX1 - 0.02, (WY0 + WY1) / 2, BZ, WG, 0);
    // casing (trim) around the opening on the room side
    for (const [w, h, x, y] of [[WX1 - WX0 + 0.28, 0.12, (WX0 + WX1) / 2, WY1 + 0.06], [0.12, WY1 - WY0 + 0.12, WX0 - 0.06, (WY0 + WY1) / 2], [0.12, WY1 - WY0 + 0.12, WX1 + 0.06, (WY0 + WY1) / 2]]) box(w, h, 0.04, fm, x, y, -2.235, WG, 0.008);
    box(WX1 - WX0 + 0.34, 0.05, 0.3, white, (WX0 + WX1) / 2, WY0 - 0.02, -2.2, WG, 0.012); box(WX1 - WX0 + 0.2, 0.1, 0.03, fm, (WX0 + WX1) / 2, WY0 - 0.1, -2.235, WG, 0.006);
    const MX = (WX0 + WX1) / 2; box(0.14, WY1 - WY0, 0.12, fm, MX, (WY0 + WY1) / 2, FZ, WG, 0.01);
    for (const [x0, x1] of [[WX0 + 0.04, MX - 0.07], [MX + 0.07, WX1 - 0.04]]) { const cx = (x0 + x1) / 2, cw = x1 - x0;
      for (const [y0, y1, dz] of [[WY0 + 0.04, (WY0 + WY1) / 2 + 0.03, 0.05], [(WY0 + WY1) / 2 - 0.03, WY1 - 0.04, -0.02]]) { const cy = (y0 + y1) / 2, ch = y1 - y0, zz = FZ + dz;
        box(cw, 0.06, 0.05, fm, cx, y0 + 0.03, zz, WG, 0.006); box(cw, 0.06, 0.05, fm, cx, y1 - 0.03, zz, WG, 0.006); box(0.06, ch, 0.05, fm, x0 + 0.03, cy, zz, WG, 0.006); box(0.06, ch, 0.05, fm, x1 - 0.03, cy, zz, WG, 0.006);
        for (const u of [1 / 3, 2 / 3]) box(0.022, ch - 0.1, 0.03, fm, x0 + cw * u, cy, zz, WG, 0.004); box(cw - 0.1, 0.022, 0.03, fm, cx, cy, zz, WG, 0.004); }
      box(0.06, 0.02, 0.03, brass, cx, (WY0 + WY1) / 2 + 0.06, FZ + 0.08, WG, 0.004); }
    plane(WX1 - WX0, WY1 - WY0, glass, MX, (WY0 + WY1) / 2, FZ - 0.05, WG).castShadow = false;
    // frost in the lower pane corners
    const frost = canvasTex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); const gr = c.createRadialGradient(0, H, 10, 0, H, W * 0.9); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(0.5, 'rgba(240,248,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; const r = rng(3); for (let i = 0; i < 40; i++) { const a = -r() * 1.5, L = 20 + r() * 70, x0 = r() * 80, y0 = H - r() * 80; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); c.stroke(); } });
    const frM = new THREE.MeshBasicMaterial({ map: frost, transparent: true, depthWrite: false });
    for (const [x, fl] of [[WX0 + 0.25, 1], [MX - 0.25, -1], [MX + 0.25, 1], [WX1 - 0.25, -1]]) { const f = plane(0.36, 0.36, frM, x, WY0 + 0.25, FZ - 0.03, WG); f.scale.x = fl; f.userData.noInk = true; }
    // outside sill with snow
    box(WX1 - WX0 + 0.2, 0.05, 0.2, std('#d8d4cc', { roughness: 0.8 }), MX, WY0 - 0.04, -2.62, WG, 0.006); box(WX1 - WX0 + 0.1, 0.07, 0.17, std('#f8fbff', { roughness: 0.9 }), MX, WY0 + 0.01, -2.62, WG, 0.03);
    // sill props: a succulent, a snow globe, a stack of sticky notes
    { const CP = grp(WG, WX1 - 0.2, WY0 + 0.005, -2.15); cyl(0.06, 0.045, 0.09, std('#ff8a2a', { roughness: 0.5 }), 0, 0.045, 0, CP, 16); const cm = std('#3aa84a', { roughness: 0.5 }); for (let i = 0; i < 7; i++) { const a = i / 7 * P * 2, l = sph(0.025, cm, Math.cos(a) * 0.03, 0.11, Math.sin(a) * 0.03, CP, 8, 6); l.scale.set(0.7, 1.6, 0.7); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); } }
    { const SG2 = grp(WG, WX0 + 0.2, WY0 + 0.005, -2.15); cyl(0.05, 0.055, 0.04, std('#c8202e', { roughness: 0.4 }), 0, 0.02, 0, SG2, 16); const gl2 = sph(0.055, new THREE.MeshStandardMaterial({ color: '#e8f4ff', roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.09, 0, SG2, 18, 12); gl2.castShadow = false; noInk(gl2); cyl(0.04, 0.04, 0.008, std('#ffffff'), 0, 0.05, 0, SG2, 14); box(0.02, 0.035, 0.02, std('#b8462e'), 0, 0.07, 0, SG2, 0.003); }
    // curtain rod and two gathered crimson curtains with a white stripe
    cyl(0.016, 0.016, WX1 - WX0 + 0.6, brass, MX, 2.55, -2.14, WG, 10).rotation.z = P / 2; for (const s of [-1, 1]) { sph(0.035, brass, MX + s * (WX1 - WX0 + 0.6) / 2, 2.55, -2.14, WG, 12, 10); box(0.03, 0.08, 0.1, brass, MX + s * (WX1 - WX0 + 0.4) / 2, 2.55, -2.2, WG, 0.006); }
    const cT = canvasTex(256, 512, (c, W, H) => { c.fillStyle = '#c8202e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(255,170,150,.28)'; c.fillRect(i * 32 + 4, 0, 10, H); c.fillStyle = 'rgba(90,0,10,.2)'; c.fillRect(i * 32 + 20, 0, 6, H); } c.fillStyle = '#ffffff'; c.fillRect(0, H - 50, W, 14); c.fillRect(0, H - 28, W, 5); });
    for (const s of [-1, 1]) { const cg = new THREE.PlaneGeometry(0.4, 2.2, 22, 1), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const u = cp.getX(i) + 0.2, v = (cp.getY(i) + 1.1) / 2.2; cp.setZ(i, Math.sin(u * 42) * 0.04 + 0.045); cp.setX(i, cp.getX(i) * (0.62 + 0.38 * Math.abs(v - 0.42) / 0.58)); } cg.computeVertexNormals();
      const cu = add(new THREE.Mesh(cg, std('#ffffff', { map: cT, roughness: 0.85, side: THREE.DoubleSide })), MX + s * ((WX1 - WX0) / 2 + 0.17), 1.43, -2.21, WG); cu.userData.noInk = true;
      const tie = add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 16), std('#ffd23a', { roughness: 0.6 })), MX + s * ((WX1 - WX0) / 2 + 0.17), 1.35, -2.16, WG); tie.rotation.x = P / 2; tie.scale.set(1, 0.6, 1); }
    // white radiator under the right window
    const RG = grp(WG, 0.62, 0, -2.16), rm = std('#fbfbf8', { roughness: 0.35 });
    for (let i = 0; i < 10; i++) box(0.05, 0.56, 0.11, rm, -0.3 + i * 0.066, 0.41, 0, RG, 0.02);
    cyl(0.018, 0.018, 0.68, rm, 0, 0.18, 0, RG, 10).rotation.z = P / 2; cyl(0.018, 0.018, 0.68, rm, 0, 0.64, 0, RG, 10).rotation.z = P / 2;
    for (const s of [-1, 1]) box(0.04, 0.14, 0.09, rm, s * 0.25, 0.07, 0, RG, 0.01); cyl(0.014, 0.014, 0.16, chrome, 0.36, 0.09, 0, RG, 8); cyl(0.028, 0.028, 0.06, white, 0.37, 0.58, 0.02, RG, 12);
    // a pair of wool socks drying on the radiator
    for (const [dx, c] of [[-0.12, '#ffd23a'], [0.06, '#2aa8a0']]) { box(0.08, 0.16, 0.02, std(c, { roughness: 0.95 }), dx, 0.62, 0.065, RG, 0.01).rotation.z = 0.05; box(0.1, 0.05, 0.022, std(c, { roughness: 0.95 }), dx + 0.025, 0.535, 0.065, RG, 0.012); } }

  // ---- outside: snowy ground three floors down, red-brick halls, bare trees, a lamp post, then the painted campus
  const OUT = grp(g), GY = -7.5;
  { const gr = plane(80, 60, std('#f4f8fd', { roughness: 0.95 }), 0, GY, -30, OUT); gr.rotation.x = -P / 2; gr.userData.noInk = true;
    const pth = plane(2.2, 30, std('#c8ccd4', { roughness: 0.9 }), -1.5, GY + 0.02, -18, OUT); pth.rotation.x = -P / 2; pth.rotation.z = 0.35; pth.userData.noInk = true;
    for (const [x, z, w, d, top, rh, sd, cu] of [[-9.0, -16, 12, 8, 2.5, 2.4, 1, false], [6.5, -19, 13, 8, 3.2, 2.6, 2, true], [-2.0, -30, 16, 9, 5.5, 2.8, 3, false], [14, -28, 10, 8, 4.0, 2.4, 4, false], [-16, -26, 10, 8, 3.5, 2.4, 5, true]]) brickHall(OUT, x, z, w, d, top, rh, sd, cu);
    bareTree(OUT, -4.2, GY, -12.5, 1.35, 11); bareTree(OUT, 3.4, GY, -13.5, 1.25, 12); bareTree(OUT, -9.5, GY, -12.0, 1.3, 13); bareTree(OUT, 9.0, GY, -12.5, 1.2, 14);
    { const LP = grp(OUT, 0.8, GY, -8.5); cyl(0.06, 0.08, 3.6, std('#1e2a22', { roughness: 0.5, metalness: 0.4 }), 0, 1.8, 0, LP, 8); box(0.3, 0.4, 0.3, std('#1e2a22'), 0, 3.8, 0, LP, 0.02); box(0.34, 0.06, 0.34, std('#f8fbff'), 0, 4.03, 0, LP, 0.02); } }
  const ARC = 2.6, view = liveScreen(1, 1, 4096, 1565, (x, W, H) => drawCampus(x, W, H, 7)); view.mesh.material.toneMapped = true; view.mesh.material.side = THREE.BackSide;
  view.mesh.geometry.dispose(); view.mesh.geometry = new THREE.CylinderGeometry(32, 32, 34, 72, 1, true, Math.PI - ARC / 2, ARC);
  view.tex.wrapS = THREE.RepeatWrapping; view.tex.repeat.x = -1; view.tex.offset.x = 1; view.mesh.position.set(0, 3, 0); g.add(view.mesh); U.windowBg = view;

  // ---- HERO DESK centred (-0.5, 0, -1.75): maple top 1.45 x 0.7 (top y 0.75), drawer pedestal on the right
  const DKX = -0.5, DKZ = -1.75, D = grp(g, DKX, 0, DKZ);
  box(1.45, 0.04, 0.7, maple, 0, 0.73, 0, D, 0.012); box(1.4, 0.06, 0.64, std('#b8844a', { roughness: 0.5 }), 0, 0.68, 0, D, 0.008);
  box(0.42, 0.65, 0.62, maple, 0.48, 0.325, 0, D, 0.012); for (let i = 0; i < 3; i++) { box(0.38, 0.18, 0.015, std('#d8a868', { roughness: 0.45 }), 0.48, 0.53 - i * 0.2, 0.313, D, 0.006); box(0.12, 0.018, 0.025, chrome, 0.48, 0.56 - i * 0.2, 0.325, D, 0.006); }
  for (const z of [0.3, -0.3]) box(0.05, 0.66, 0.05, std('#b8844a'), -0.69, 0.33, z, D, 0.01); box(0.05, 0.05, 0.56, std('#b8844a'), -0.69, 0.12, 0, D, 0.01); box(0.9, 0.34, 0.02, std('#b8844a', { roughness: 0.5 }), -0.2, 0.47, -0.32, D, 0.006);
  // HERO LAPTOP: dark grey, base 0.36 x 0.25 at desk-local (0.0, 0.15); lid hinged at the back, tilted back 0.3 rad
  const LW = 0.36, LSW = 0.33, LSH = 0.206; let lid;
  { const LP = grp(D, 0.0, 0.75, 0.15), alu = std('#4a4e5a', { metalness: 0.6, roughness: 0.32 }); box(LW, 0.016, 0.25, alu, 0, 0.008, 0, LP, 0.006);
    const kt = canvasTex(360, 250, (c, W, H) => { c.fillStyle = '#4a4e5a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1c22'; rr(c, 16, 12, W - 32, 128, 8); c.fill(); for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { c.fillStyle = '#2a2c34'; rr(c, 22 + i * 23.5, 16 + j * 24.5, 20, 21, 3); c.fill(); c.fillStyle = '#d8dce8'; c.fillRect(28 + i * 23.5, 22 + j * 24.5, 6, 3); } c.fillStyle = '#5a5e6a'; rr(c, W * 0.3, 158, W * 0.4, 78, 8); c.fill(); });
    const kp = plane(LW - 0.01, 0.24, std('#ffffff', { map: kt, roughness: 0.5 }), 0, 0.0165, 0, LP); kp.rotation.x = -P / 2; kp.userData.noInk = true;
    lid = grp(LP, 0, 0.016, -0.122); lid.rotation.x = -0.3; box(LW, 0.24, 0.008, alu, 0, 0.12, -0.004, lid, 0.004);
    noInk(box(LSW + 0.012, LSH + 0.014, 0.002, std('#0c0c10', { roughness: 0.3 }), 0, 0.122, 0.0012, lid, 0));
    const ls = liveScreen(LSW, LSH, 1280, 800, drawExam); ls.mesh.position.set(0, 0.122, 0.0028); lid.add(ls.mesh); U.laptop = ls;
    // stickers on the back of the lid (seen from the window side)
    const stick = (cx, cy, r2, draw) => { const t = canvasTex(128, 128, draw); const m = noInk(add(new THREE.Mesh(new THREE.CircleGeometry(r2, 24), std('#ffffff', { map: t, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })), cx, cy, -0.0085, lid)); m.rotation.y = P; m.castShadow = false; };
    stick(-0.09, 0.16, 0.035, (c, W) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, W); c.fillStyle = '#1a1a28'; c.beginPath(); c.arc(44, 50, 9, 0, 7); c.arc(84, 50, 9, 0, 7); c.fill(); c.lineWidth = 9; c.strokeStyle = '#1a1a28'; c.beginPath(); c.arc(64, 64, 34, 0.3, P - 0.3); c.stroke(); });
    stick(0.08, 0.09, 0.04, (c, W) => { c.fillStyle = '#1d6ad8'; c.fillRect(0, 0, W, W); ctext(c, '</>', 64, 66, 100, 56, '#ffffff'); });
    stick(0.0, 0.18, 0.028, (c, W) => { c.fillStyle = '#c8202e'; c.fillRect(0, 0, W, W); c.fillStyle = '#ffffff'; star5(c, 64, 64, 46); });
    stick(-0.06, 0.06, 0.03, (c, W) => { c.fillStyle = '#7ed957'; c.fillRect(0, 0, W, W); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(20, 100); c.lineTo(60, 30); c.lineTo(80, 70); c.lineTo(92, 50); c.lineTo(112, 100); c.fill(); }); }
  // open STUDY GUIDE (left of the laptop): two pages in a shallow V, big title, highlighted lines
  { const SG = grp(D, -0.43, 0.752, 0.12, 0.12); const pg = (side) => canvasTex(300, 400, (c, W, H) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, W, H); if (side < 0) { c.fillStyle = '#c8202e'; c.fillRect(0, 0, W, 70); ctext(c, 'FINAL EXAM', W / 2, 26, W * 0.86, 30, '#ffffff'); ctext(c, 'STUDY GUIDE', W / 2, 54, W * 0.8, 22, '#ffe8a8'); }
      for (let i = 0; i < 15; i++) { const y = (side < 0 ? 96 : 30) + i * 24; if (y > H - 20) break; if ((i + side * 3) % 4 === 1) { c.fillStyle = ['rgba(255,230,0,.6)', 'rgba(255,90,170,.45)', 'rgba(90,230,120,.45)'][(i + (side > 0 ? 1 : 0)) % 3]; c.fillRect(18, y - 13, W * 0.75, 18); } c.fillStyle = i % 5 === 0 ? '#1a2230' : '#7a8294'; c.fillRect(22, y - 6, W * (0.45 + ((i * 37 + side * 11) % 40) / 100), i % 5 === 0 ? 8 : 5); }
      c.strokeStyle = '#e8141c'; c.lineWidth = 3; c.beginPath(); c.arc(W * 0.8, H * 0.8, 22, 0, 7); c.stroke(); });
    for (const s of [-1, 1]) { const m = noInk(plane(0.15, 0.21, std('#ffffff', { map: pg(s), roughness: 0.85, side: THREE.DoubleSide }), s * 0.077, 0.012, 0, SG)); m.rotation.set(-P / 2, s * 0.08, 0, 'YXZ'); m.position.y = 0.012 + 0.006; }
    box(0.31, 0.012, 0.215, std('#c8202e', { roughness: 0.5 }), 0, 0.006, 0, SG, 0.004); }
  // textbook stack (back left), highlighters, a pen cup, the desk lamp
  flatBook(D, -0.5, 0.75, -0.17, 0.1, 0.26, 0.2, 0.05, '#1d6ad8', 'STATISTICS', '5th edition'); flatBook(D, -0.49, 0.8, -0.17, -0.05, 0.24, 0.19, 0.045, '#2aa84a', 'INTRO PSYCH', 'mind & behaviour'); flatBook(D, -0.5, 0.845, -0.16, 0.18, 0.22, 0.17, 0.04, '#ff8a2a', 'SOCIOLOGY', 'reader');
  highlighter(D, -0.25, 0.75, 0.28, 0.4, '#ffe81a'); highlighter(D, -0.2, 0.75, 0.3, -0.2, '#ff5aa8'); highlighter(D, -0.6, 0.75, 0.29, 0.9, '#5ae86a'); highlighter(D, -0.66, 0.75, 0.22, 1.3, '#ff9a2a');
  { const PC = grp(D, -0.3, 0.75, -0.25); cyl(0.04, 0.036, 0.1, std('#2aa8a0', { roughness: 0.4 }), 0, 0.05, 0, PC, 16); for (let i = 0; i < 5; i++) { const pn = cyl(0.006, 0.006, 0.15, std(['#1d6ad8', '#e8141c', '#1a1a28', '#ffd23a', '#ff5aa8'][i], { roughness: 0.4 }), Math.cos(i * 1.3) * 0.018, 0.13, Math.sin(i * 1.3) * 0.018, PC, 6); pn.rotation.set(Math.sin(i * 1.3) * 0.18, 0, -Math.cos(i * 1.3) * 0.18); } }
  deskLamp(D, -0.62, 0.75, -0.24, 0.5);
  // right side: coffee mug, the energy drink (and an empty one tipped over), the phone, headphones
  mug(D, 0.26, 0.75, 0.16, '#c8202e', 2.4);
  energyCan(D, 0.36, 0.75, -0.02, 0.6); energyCan(D, 0.52, 0.75, 0.08, 0.3, true);
  { const PH = grp(D, 0.36, 0.75, 0.26, -0.35); box(0.075, 0.009, 0.155, std('#1a1c22', { roughness: 0.3 }), 0, 0.0045, 0, PH, 0.006); const ps = liveScreen(0.066, 0.142, 264, 568, drawPhone); ps.mesh.rotation.x = -P / 2; ps.mesh.position.set(0, 0.0095, 0); PH.add(ps.mesh); U.phone = ps; }
  { const HP = grp(D, 0.44, 0.75, -0.2, 0.5), hm = std('#1a1c22', { roughness: 0.4 }), hp2 = std('#ff5a3a', { roughness: 0.5 }); const band = add(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 20, P), hm), 0, 0.04, 0, HP); band.rotation.x = -P / 2;
    for (const s of [-1, 1]) { const cup = cyl(0.045, 0.045, 0.035, hp2, s * 0.085, 0.022, 0, HP, 18); noInk(cyl(0.035, 0.035, 0.004, hm, s * 0.085, 0.04, 0, HP, 16)); } }
  // sticky notes on the wall beside the window, a printed exam schedule taped up
  for (const [x, y, c, rz] of [[-1.65, 1.6, '#ffe85a', 0.05], [-1.62, 1.42, '#ff9ac8', -0.08], [-1.78, 1.5, '#8ae8ff', 0.1]]) { const n = noInk(plane(0.08, 0.08, std(c, { roughness: 0.9 }), x, y, -2.243, g)); n.rotation.z = rz; }
  { const n = noInk(plane(0.21, 0.28, std('#ffffff', { map: canvasTex(210, 280, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8202e'; c.fillRect(0, 0, W, 40); ctext(c, 'FINALS WEEK', W / 2, 21, W * 0.86, 24, '#ffffff'); for (let i = 0; i < 6; i++) { c.fillStyle = i === 0 ? '#ffe85a' : '#ffffff'; c.fillRect(10, 52 + i * 36, W - 20, 30); c.fillStyle = '#1a2230'; c.font = '700 14px Poppins'; c.fillText(['MON 9AM  EMERSON', 'TUE 2PM  SCIENCE CTR', 'WED 9AM  SEVER', 'THU 2PM  HALL B', 'FRI  --', 'FLY HOME!'][i], 16, 72 + i * 36); } }), roughness: 0.85 }), -1.72, 1.15, -2.244, g)); n.rotation.z = -0.04; }
  // the low-backed desk chair (crimson); student sits facing -z
  lowChair(g, DKX, -0.97, P, '#c8202e');
  backpack(g, 0.45, -0.95, -0.6, '#1e4a9a', '#ffd23a');

  // ---- WALL CALENDAR on the back wall right of the window (x 1.45, y 1.55)
  const CAL = framedCal(g, 1.64, 1.52, -2.25, 0.44, 0.62); U.calendar = CAL;
  function framedCal(p, x, y, z, w, h) { const G = grp(p, x, y, z); noInk(cyl(0.006, 0.006, 0.03, brass, 0, h / 2 + 0.06, 0.015, G, 6)).rotation.x = P / 2;
    const m = noInk(plane(w, h, std('#ffffff', { map: canvasTex(440, 620, drawCalendar), roughness: 0.8 }), 0, 0, 0.006, G)); m.receiveShadow = true; box(w, 0.02, 0.012, std('#5a6272', { metalness: 0.5 }), 0, h / 2, 0.01, G, 0.004);
    const hang = add(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.004, 6, 16, P), std('#5a6272', { metalness: 0.5 })), 0, h / 2 + 0.005, 0.012, G); return G; }

  // ---- +x wall: bulletin board over the mini fridge (with a microwave), a dresser with a mirror, a GO CRIMSON pennant, a poster
  { const BB = grp(g, 1.985, 1.5, -1.25, -P / 2), cork = canvasTex(900, 640, (c, W, H) => { const r = rng(5); c.fillStyle = '#c8955a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,70,20,.3)' : 'rgba(255,220,160,.25)'; c.fillRect(r() * W, r() * H, 3, 3); } });
    box(0.96, 0.7, 0.03, oak, 0, 0, 0.0, BB, 0.01); noInk(plane(0.9, 0.64, std('#ffffff', { map: cork, roughness: 0.95 }), 0, 0, 0.016, BB));
    const pins = ['#e8141c', '#1d6ad8', '#ffd23a', '#2aa84a', '#ff5aa8'], r = rng(17);
    const card = (cx, cy, w, h, rz, draw, pi) => { const m = noInk(plane(w, h, std('#ffffff', { map: canvasTex(Math.round(w * 800), Math.round(h * 800), draw), roughness: 0.8 }), cx, cy, 0.019 + pi * 0.0015, BB)); m.rotation.z = rz; noInk(sph(0.012, std(pins[pi % 5], { roughness: 0.3 }), cx + Math.sin(-rz) * h * 0.42, cy + Math.cos(rz) * h * 0.42, 0.03, BB, 8, 6)); };
    card(-0.3, 0.14, 0.22, 0.16, 0.06, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#7ac8ff'); gg.addColorStop(1, '#ffd88a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.fillStyle = '#fbf8f0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(W * (0.25 + i * 0.25), H * 0.6, H * 0.16, 0, 7); c.fill(); c.fillStyle = ['#2a6ad8', '#e8453a', '#2aa84a'][i]; c.fillRect(W * (0.25 + i * 0.25) - H * 0.12, H * 0.74, H * 0.24, H * 0.3); c.fillStyle = '#fbf8f0'; } c.strokeStyle = '#ffffff'; c.lineWidth = 12; c.strokeRect(0, 0, W, H); }, 0);
    card(0.0, 0.17, 0.18, 0.2, -0.05, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d6ad8'; c.fillRect(0, 0, W, 34); ctext(c, 'SCHEDULE', W / 2, 18, W * 0.8, 22, '#ffffff'); for (let i = 0; i < 6; i++) { c.fillStyle = ['#ffe85a', '#ff9ac8', '#8ae8ff'][i % 3]; c.fillRect(10, 46 + i * 22, W * (0.4 + (i % 3) * 0.15), 16); } }, 1);
    card(0.28, 0.12, 0.2, 0.15, 0.1, (c, W, H) => { c.fillStyle = '#ffe85a'; c.fillRect(0, 0, W, H); ctext(c, 'STUDY!!', W / 2, H * 0.4, W * 0.86, 40, '#c8141c'); c.fillStyle = '#1a1a28'; c.fillRect(20, H * 0.7, W * 0.6, 6); }, 2);
    card(-0.25, -0.15, 0.24, 0.12, -0.08, (c, W, H) => { c.fillStyle = '#ff5aa8'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.setLineDash([8, 6]); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(W * 0.72, 0); c.lineTo(W * 0.72, H); c.stroke(); ctext(c, 'ADMIT ONE', W * 0.36, H * 0.38, W * 0.6, 26, '#ffffff'); ctext(c, 'WINTER CONCERT', W * 0.36, H * 0.68, W * 0.6, 16, '#ffffff', 700); }, 3);
    card(0.05, -0.14, 0.16, 0.2, 0.04, (c, W, H) => { c.fillStyle = '#2aa8a0'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(W / 2, H * 0.4, W * 0.24, 0, 7); c.fill(); ctext(c, 'PIZZA 2-4-1', W / 2, H * 0.8, W * 0.86, 22, '#ffffff'); }, 4);
    card(0.3, -0.16, 0.18, 0.13, -0.12, (c, W, H) => { c.fillStyle = '#8ae8ff'; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { c.fillStyle = '#1a2230'; c.fillRect(12, 20 + i * 24, W * (0.5 + (i % 2) * 0.3), 6); } }, 0); }
  // mini fridge with a microwave and a cereal box on top
  { const MF = grp(g, 1.72, 0, -1.3, -P / 2), fm = std('#f4f6fa', { roughness: 0.35 }), gry = std('#c8ccd6', { roughness: 0.4 });
    box(0.5, 0.82, 0.5, fm, 0, 0.42, 0, MF, 0.03); box(0.48, 0.008, 0.01, gry, 0, 0.62, 0.252, MF, 0.002); box(0.03, 0.22, 0.03, chrome, 0.19, 0.44, 0.27, MF, 0.008); box(0.03, 0.08, 0.03, chrome, 0.19, 0.7, 0.27, MF, 0.008);
    for (const [x, y, c] of [[-0.12, 0.5, '#ff5aa8'], [0.0, 0.36, '#ffd23a'], [-0.08, 0.3, '#2aa84a'], [0.05, 0.52, '#1d6ad8']]) noInk(cyl(0.022, 0.022, 0.01, std(c, { roughness: 0.4 }), x, y, 0.255, MF, 14)).rotation.x = P / 2;
    noInk(plane(0.11, 0.15, std('#ffffff', { map: canvasTex(110, 150, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a2230'; c.font = '700 13px Poppins'; ['milk', 'eggs', 'NOODLES', 'coffee!!'].forEach((t, i) => c.fillText('- ' + t, 10, 26 + i * 28)); }), roughness: 0.8 }), -0.06, 0.66, 0.256, MF));
    const MW = grp(MF, 0, 0.84, 0); box(0.46, 0.26, 0.34, std('#2a2c34', { roughness: 0.4 }), 0, 0.13, 0, MW, 0.02); noInk(box(0.28, 0.18, 0.005, std('#14161c', { roughness: 0.1, metalness: 0.3 }), -0.06, 0.13, 0.171, MW, 0)); noInk(box(0.1, 0.2, 0.005, std('#4a4e5a'), 0.16, 0.13, 0.171, MW, 0)); noInk(box(0.06, 0.02, 0.006, glowMat('#3aff8a', 1.6), 0.16, 0.2, 0.174, MW, 0));
    const cb = canvasTex(200, 300, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); ctext(c, 'CRUNCHY', W / 2, 50, W * 0.86, 40, '#c8141c'); ctext(c, 'O\'s', W / 2, 100, W * 0.8, 44, '#1d6ad8'); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(W / 2, 200, 70, 50, 0, 0, 7); c.fill(); for (let i = 0; i < 9; i++) { c.strokeStyle = '#e8a03a'; c.lineWidth = 8; c.beginPath(); c.arc(W / 2 - 40 + (i % 3) * 40, 180 + Math.floor(i / 3) * 18, 10, 0, 7); c.stroke(); } });
    const CB = grp(MF, 0.1, 1.1, 0.02); box(0.18, 0.27, 0.07, std('#ffd23a', { roughness: 0.6 }), 0, 0.135, 0, CB, 0.004); noInk(plane(0.176, 0.266, std('#ffffff', { map: cb, roughness: 0.6 }), 0, 0.135, 0.036, CB));
    const KT = grp(MF, -0.12, 1.1, 0.0); cyl(0.06, 0.07, 0.17, std('#ff5a3a', { roughness: 0.3 }), 0, 0.085, 0, KT, 18); cyl(0.04, 0.05, 0.03, std('#1a1c22'), 0, 0.18, 0, KT, 14); }
  // dresser (3 drawers, maple) with a mirror above, a framed photo, a speaker, a plant and a lava lamp
  { const DR2 = grp(g, 1.74, 0, 0.32, -P / 2); box(0.95, 0.86, 0.48, maple, 0, 0.43, 0, DR2, 0.014); box(0.99, 0.035, 0.52, oak, 0, 0.875, 0, DR2, 0.008);
    for (let i = 0; i < 3; i++) { box(0.88, 0.24, 0.012, std('#e8b878', { roughness: 0.45 }), 0, 0.16 + i * 0.27, 0.243, DR2, 0.006); for (const s of [-1, 1]) noInk(box(0.1, 0.02, 0.02, chrome, s * 0.24, 0.2 + i * 0.27, 0.256, DR2, 0.006)); }
    box(0.6, 0.8, 0.03, white, 0, 1.55, -0.23, DR2, 0.01); noInk(plane(0.52, 0.72, std('#cfe6f8', { metalness: 0.6, roughness: 0.12 }), 0, 1.55, -0.21, DR2));
    framed(DR2, -0.32, 1.0, -0.12, 0, 0.14, 0.18, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#5ab4ff'); gg.addColorStop(1, '#e8f6ff'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.fillStyle = '#2a8a4a'; c.fillRect(0, H * 0.7, W, H); for (let i = 0; i < 3; i++) { c.fillStyle = '#fbf8f0'; c.beginPath(); c.arc(W * (0.3 + i * 0.2), H * 0.5, W * 0.08, 0, 7); c.fill(); c.fillStyle = ['#e8453a', '#ffd23a', '#1d6ad8'][i]; c.fillRect(W * (0.3 + i * 0.2) - W * 0.07, H * 0.58, W * 0.14, H * 0.2); } }, '#2a2c34', 256).rotation.x = -0.15;
    const SP = grp(DR2, 0.05, 0.895, 0.0); box(0.18, 0.1, 0.08, std('#2aa8a0', { roughness: 0.6 }), 0, 0.05, 0, SP, 0.04); noInk(box(0.16, 0.07, 0.005, std('#1a5a56', { roughness: 0.9 }), 0, 0.05, 0.041, SP, 0));
    snakePlant(DR2, 0.34, 0.0, 0.45, '#ff5aa8', 931, 0.895);
    { const LL = grp(DR2, -0.15, 0.895, 0.08); cyl(0.05, 0.06, 0.08, std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }), 0, 0.04, 0, LL, 16); const gl = cyl(0.03, 0.05, 0.2, glowMat('#ff4aa8', 0.6), 0, 0.18, 0, LL, 16); noInk(gl); for (const [y, s] of [[0.14, 0.022], [0.22, 0.016]]) noInk(sph(s, glowMat('#ffb23a', 1.0), 0.004, y, 0, LL, 10, 8)); cyl(0.022, 0.03, 0.05, std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }), 0, 0.305, 0, LL, 14); } }
  // GO CRIMSON pennant over the dresser (+x wall) and a bold generic poster to its right
  { const PN = grp(g, 1.985, 2.2, 0.35, -P / 2); const pt = canvasTex(1024, 300, (c, W, H) => { c.fillStyle = '#c8202e'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, H / 2); c.lineTo(0, H); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 70, H); ctext(c, 'GO CRIMSON', W * 0.42, H / 2 + 6, W * 0.56, 96, '#ffffff'); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.beginPath(); c.moveTo(70, 18); c.lineTo(W - 40, H / 2); c.lineTo(70, H - 18); c.stroke(); });
    const pm = noInk(plane(1.0, 0.3, new THREE.MeshStandardMaterial({ map: pt, transparent: true, alphaTest: 0.5, roughness: 0.85, side: THREE.DoubleSide }), 0, 0, 0.02, PN)); pm.rotation.z = -0.04; noInk(sph(0.012, std('#e0b04a', { metalness: 0.6 }), -0.46, 0.0, 0.03, PN, 8, 6)); }
  framed(g, 1.985, 1.55, 1.45, -P / 2, 0.5, 0.7, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#ff7a2a'); gg.addColorStop(1, '#ff2a6a'); c.fillStyle = gg; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(W / 2, H * 0.42, W * 0.3, 0, 7); c.fill(); c.fillStyle = '#3a1a5a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(W * (i / 5) - 40, H * 0.62); c.lineTo(W * (i / 5) + 30, H * 0.45 + (i % 2) * 40); c.lineTo(W * (i / 5) + 90, H * 0.62); c.fill(); } c.fillRect(0, H * 0.62, W, H);
    ctext(c, 'THE NIGHT', W / 2, H * 0.74, W * 0.86, 70, '#ffffff'); ctext(c, 'OWLS', W / 2, H * 0.84, W * 0.7, 72, '#ffd23a'); ctext(c, 'WINTER TOUR', W / 2, H * 0.93, W * 0.6, 28, '#ffffff', 700); }, '#1a1a28', 512);

  // ---- -x wall: the bed (head at the front wall), a lofted shelf over it with fairy lights, two posters, a bookcase near the desk
  { const BD = grp(g, -1.5, 0, 1.17), frame = std('#b8844a', { roughness: 0.5 });
    box(0.98, 0.3, 2.06, frame, 0, 0.2, 0, BD, 0.02); for (const [x, z] of [[-0.45, -1.0], [0.45, -1.0], [-0.45, 1.0], [0.45, 1.0]]) box(0.06, 0.4, 0.06, frame, x, 0.2, z, BD, 0.01);
    box(0.98, 0.7, 0.06, frame, 0, 0.55, 1.03, BD, 0.02); for (let i = 0; i < 4; i++) box(0.04, 0.4, 0.02, std('#d8a868'), -0.3 + i * 0.2, 0.65, 0.995, BD, 0.006);
    box(0.92, 0.18, 1.96, std('#ffffff', { roughness: 0.8 }), 0, 0.44, 0, BD, 0.06);
    const dv = std('#ffffff', { roughness: 0.85, map: canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#2aa8a0'; c.fillRect(0, 0, W, H); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { if ((i + j) % 2) { c.fillStyle = '#ffd23a'; c.fillRect(i * 64 + 8, j * 64 + 8, 48, 48); } } c.strokeStyle = '#ffffff'; c.lineWidth = 4; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); } }) });
    duvet(BD, 0.02, 0.5, -0.18, 1.0, 1.5, dv, 5);
    const pm = std('#ffffff', { roughness: 0.8 }), pm2 = std('#ff8a6a', { roughness: 0.8 }); pillow(BD, -0.18, 0.58, 0.78, 0.1, pm); pillow(BD, 0.2, 0.6, 0.72, -0.2, pm2);
    // a teddy bear sitting on the pillows
    { const TB = grp(BD, 0.18, 0.62, 0.55, P), bm = std('#c8843a', { roughness: 0.9 }); sph(0.09, bm, 0, 0.09, 0, TB, 14, 10).scale.set(1, 1.1, 0.85); sph(0.07, bm, 0, 0.22, 0, TB, 14, 10); for (const s of [-1, 1]) { sph(0.026, bm, s * 0.055, 0.28, 0, TB, 10, 8); sph(0.035, bm, s * 0.07, 0.02, 0.05, TB, 10, 8); }
      sph(0.028, std('#f4d8a8', { roughness: 0.9 }), 0, 0.205, 0.06, TB, 10, 8); noInk(sph(0.011, blk, 0, 0.215, 0.085, TB, 8, 6)); for (const s of [-1, 1]) noInk(sph(0.008, blk, s * 0.028, 0.24, 0.06, TB, 8, 6)); box(0.1, 0.03, 0.02, std('#c8202e'), 0, 0.15, 0.06, TB, 0.008); }
    // under-bed storage bins
    for (const [z, c] of [[-0.5, '#1d6ad8'], [0.35, '#ff5aa8']]) { box(0.55, 0.14, 0.6, std(c, { roughness: 0.3, transparent: true, opacity: 0.85 }), 0.1, 0.08, z, BD, 0.02); } }
  // lofted shelf above the bed (y 1.88) with brackets, books, storage boxes, a plant, a little globe
  { const SH2 = grp(g, -1.85, 1.88, 1.17, P / 2); box(1.9, 0.04, 0.3, oak, 0, 0, 0, SH2, 0.006); for (const s of [-1, 0, 1]) { box(0.03, 0.2, 0.03, dgr, s * 0.8, -0.1, -0.135, SH2, 0.006); const br = box(0.03, 0.03, 0.26, dgr, s * 0.8, -0.06, 0, SH2, 0.006); br.rotation.x = 0.6; }
    books(SH2, -0.88, 0.02, -0.02, 0, 7, 51, 0.26); books(SH2, 0.42, 0.02, -0.02, 0, 6, 52, 0.24);
    for (const [x, c] of [[-0.18, '#ffd23a'], [0.12, '#2aa8a0']]) { const bx = box(0.26, 0.18, 0.24, std(c, { roughness: 0.6 }), x, 0.11, 0, SH2, 0.01); noInk(box(0.08, 0.03, 0.005, std('#ffffff'), x, 0.14, 0.121, SH2, 0)); }
    snakePlant(SH2, 0.82, 0.0, 0.42, '#ff8a2a', 941, 0.02);
    { const GL = grp(SH2, -0.4, 0.02, 0.03); cyl(0.04, 0.05, 0.02, brass, 0, 0.01, 0, GL, 14); cyl(0.006, 0.006, 0.06, brass, 0, 0.05, 0, GL, 6); sph(0.065, std('#ffffff', { map: canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#3a8ae8'; c.fillRect(0, 0, W, H); c.fillStyle = '#7ed957'; for (const cc of CONT) { c.beginPath(); cc.forEach(([lo, la], i) => { const px = (lo + 180) / 360 * W, py = (90 - la) / 180 * H; i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.fill(); } }), roughness: 0.4 }), 0, 0.15, 0, GL, 20, 14); } }
  // fairy lights: three swags under the shelf, warm bulbs (steady, no twinkle)
  { const wire = std('#2a5a2a', { roughness: 0.6 }), bulbs = [glowMat('#ffd88a', 2.2), glowMat('#ffb86a', 2.0), glowMat('#fff2c8', 2.2)]; let bi = 0;
    const pts = [[0.25, 1.82], [0.85, 1.6], [1.45, 1.82], [1.95, 1.62], [2.15, 1.8]]; const xw = -1.965;
    for (let s = 0; s < pts.length - 1; s++) { const [z0, y0] = pts[s], [z1, y1] = pts[s + 1]; const N = 9; let prev = null;
      for (let i = 0; i <= N; i++) { const u = i / N, z = z0 + (z1 - z0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * P) * 0.14; const v = new THREE.Vector3(xw, y, z); if (prev) { const L = v.distanceTo(prev), c = cyl(0.003, 0.003, L, wire, xw, (y + prev.y) / 2, (z + prev.z) / 2, g, 4); c.rotation.set(Math.atan2(z - prev.z, y - prev.y), 0, 0); c.castShadow = false; noInk(c); }
        if (i > 0 && i < N || s === 0 && i === 0) { const b = sph(0.013, bulbs[bi++ % 3], xw + 0.012, y - 0.014, z, g, 8, 6); b.scale.set(1, 1.3, 1); b.castShadow = false; noInk(b); } prev = v; } } }
  // two posters above the bed (between the mattress and the shelf)
  framed(g, -1.985, 1.22, 0.75, P / 2, 0.42, 0.56, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#1a1a5a'); gg.addColorStop(1, '#5a2a9a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); const r = rng(3); for (let i = 0; i < 120; i++) { c.fillStyle = '#ffffff'; c.fillRect(r() * W, r() * H * 0.7, 2, 2); }
    c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(W * 0.65, H * 0.3, W * 0.16, 0, 7); c.fill(); c.fillStyle = '#ff7a2a'; c.beginPath(); c.ellipse(W * 0.65, H * 0.3, W * 0.28, W * 0.05, -0.3, 0, 7); c.fill(); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(W * 0.65, H * 0.3, W * 0.13, P, 0); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(W * 0.3, H * 0.75); c.lineTo(W * 0.36, H * 0.5); c.lineTo(W * 0.42, H * 0.75); c.fill(); ctext(c, 'SPACE', W / 2, H * 0.86, W * 0.8, 56, '#ffd23a'); ctext(c, 'IS CALLING', W / 2, H * 0.94, W * 0.7, 26, '#ffffff', 700); }, '#ffffff', 420);
  framed(g, -1.985, 1.25, 1.6, P / 2, 0.42, 0.56, (c, W, H) => { c.fillStyle = '#2aa84a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.strokeRect(20, 20, W - 40, H - 40); c.beginPath(); c.moveTo(20, H / 2); c.lineTo(W - 20, H / 2); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, 50, 0, 7); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(W * 0.6, H * 0.35, 26, 0, 7); c.fill(); c.fillStyle = '#1a1a28'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W * 0.6 + Math.cos(i * 1.256) * 14, H * 0.35 + Math.sin(i * 1.256) * 14, 6, 0, 7); c.fill(); }
    ctext(c, 'GAME DAY', W / 2, H * 0.78, W * 0.8, 52, '#ffd23a'); }, '#1a1a28', 420);
  // bookcase between the desk and the bed (-x wall), crimson-painted, with binders, books, a box of tissues and a trophy
  { const BC = grp(g, -1.82, 0, -0.55, P / 2), bm = std('#e8b878', { roughness: 0.45 });
    box(0.82, 1.2, 0.03, bm, 0, 0.6, -0.15, BC, 0.006); for (const s of [-1, 1]) box(0.03, 1.2, 0.32, bm, s * 0.395, 0.6, 0, BC, 0.006); for (const y of [0.02, 0.4, 0.8, 1.19]) box(0.82, 0.03, 0.32, bm, 0, y, 0, BC, 0.006);
    books(BC, -0.37, 0.035, 0.02, 0, 11, 61, 0.32); binders(BC, -0.37, 0.415, 0.0, 0, 5, 62, 0.3); books(BC, 0.0, 0.415, 0.02, 0, 6, 63, 0.28); books(BC, -0.37, 0.815, 0.02, 0, 5, 64, 0.3);
    { const TR = grp(BC, 0.2, 0.815, 0.0); box(0.1, 0.04, 0.08, std('#1a1a28'), 0, 0.02, 0, TR, 0.006); cyl(0.012, 0.012, 0.08, brass, 0, 0.08, 0, TR, 8); const cup = cyl(0.05, 0.025, 0.08, brass, 0, 0.16, 0, TR, 16); for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 12), brass), s * 0.055, 0.17, 0, TR).rotation.y = P / 2; }
    { const TS = grp(BC, 0.2, 1.205, 0.0); box(0.22, 0.1, 0.12, std('#8ae8ff', { roughness: 0.6 }), 0, 0.05, 0, TS, 0.01); sph(0.03, std('#ffffff', { roughness: 0.9 }), 0, 0.11, 0, TS, 8, 6).scale.set(1.4, 0.8, 1); }
    { const SPk = grp(BC, -0.18, 1.205, 0.0); cyl(0.07, 0.07, 0.16, std('#ff5a3a', { roughness: 0.5 }), 0, 0.08, 0, SPk, 18); } }

  // ---- front wall (z = +2.25): coat hooks with a puffer jacket and scarf, a laundry hamper, a mirror; the DOOR (x 0.9..1.75)
  { const CH = grp(g, 0.3, 1.62, 2.23, P); box(0.6, 0.08, 0.025, oak, 0, 0, 0, CH, 0.006); for (let i = 0; i < 3; i++) { const hk = cyl(0.01, 0.01, 0.08, brass, -0.2 + i * 0.2, 0.0, 0.04, CH, 6); hk.rotation.x = P / 2; }
    { const PJ = grp(CH, -0.1, -0.02, 0.1), pm = std('#1d4a9a', { roughness: 0.55 }); for (let i = 0; i < 5; i++) { const b = sph(0.17, pm, 0, -0.12 - i * 0.13, 0, PJ, 18, 10); b.scale.set(1.0 - i * 0.03, 0.42, 0.55); } for (const s of [-1, 1]) { const sl = cyl(0.055, 0.06, 0.55, pm, s * 0.17, -0.33, 0.0, PJ, 12); sl.rotation.z = s * 0.1; }
      const hood = sph(0.13, std('#16387a', { roughness: 0.55 }), 0, -0.02, -0.04, PJ, 14, 10); hood.scale.set(1, 0.8, 0.7); box(0.012, 0.6, 0.01, std('#c8ccd4', { metalness: 0.7 }), 0, -0.36, 0.09, PJ, 0.003); }
    { const SC = grp(CH, 0.2, -0.02, 0.06), sm = std('#c8202e', { roughness: 0.9 }); const s1 = box(0.12, 0.7, 0.035, sm, -0.05, -0.36, 0.0, SC, 0.015); s1.rotation.z = 0.06; const s2 = box(0.12, 0.6, 0.035, sm, 0.05, -0.31, 0.02, SC, 0.015); s2.rotation.z = -0.05; for (let i = 0; i < 3; i++) noInk(box(0.122, 0.025, 0.037, std('#ffffff'), -0.05 + (i % 2) * 0.1, -0.56 + i * 0.12, 0.002 + (i % 2) * 0.02, SC, 0.008)); } }
  { const HM = grp(g, -0.55, 0, 1.95), hm = std('#ffd23a', { roughness: 0.7 }); cyl(0.22, 0.19, 0.6, hm, 0, 0.3, 0, HM, 20); add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 6, 24), std('#e8a83a')), 0, 0.6, 0, HM).rotation.x = P / 2;
    const sh = box(0.3, 0.06, 0.25, std('#ff5aa8', { roughness: 0.9 }), 0.05, 0.62, 0.0, HM, 0.03); sh.rotation.set(0.2, 0.4, 0.15); const sh2 = box(0.25, 0.05, 0.3, std('#ffffff', { roughness: 0.9 }), -0.08, 0.6, 0.05, HM, 0.025); sh2.rotation.set(-0.15, -0.3, 0.1); }
  { const FM = grp(g, -0.25, 1.15, 2.23, P); box(0.4, 1.2, 0.03, std('#ff5aa8', { roughness: 0.4 }), 0, 0, 0, FM, 0.01); noInk(plane(0.34, 1.12, std('#cfe6f8', { metalness: 0.6, roughness: 0.12 }), 0, 0, 0.017, FM)); }
  // door: frame and trim, a heavy oak fire door with a peephole, a room number plate, paper name stars; hinge at (1.75, 0, 2.22)
  { const DF = grp(g, (DX0 + DX1) / 2, 0, 2.25); for (const s of [-1, 1]) box(0.08, DH + 0.06, 0.26, white, s * ((DX1 - DX0) / 2 + 0.02), (DH + 0.06) / 2, 0.08, DF, 0.01); box(DX1 - DX0 + 0.2, 0.09, 0.26, white, 0, DH + 0.04, 0.08, DF, 0.01);
    const DR = grp(g, DX1 - 0.01, 0, 2.21); U.door = DR; const dw = DX1 - DX0 - 0.04, leaf = texM(K.planks(THREE, { base: '#c88a4a', n: 3, seed: 951, nails: false, butt: false }), { roughness: 0.42 });
    box(dw, DH - 0.03, 0.05, leaf, -dw / 2, (DH - 0.03) / 2, 0.0, DR, 0.01);
    for (const s of [-1, 1]) { const hd = grp(DR, -dw + 0.09, 1.02, s * 0.03); box(0.06, 0.16, 0.012, chrome, 0, 0, 0, hd, 0.004); const lv = box(0.13, 0.022, 0.022, chrome, 0.05, 0.03, s * 0.022, hd, 0.008); }
    for (const s of [-1, 1]) { noInk(cyl(0.012, 0.012, 0.006, chrome, -dw / 2, 1.55, s * 0.028, DR, 12)).rotation.x = P / 2; box(0.03, 0.05, 0.03, chrome, -0.01, 0.35 + (s + 1) * 0.7, s * 0.0, DR, 0.004); }
    box(0.3, 0.05, 0.06, dgr, -0.18, 2.02, -0.03, DR, 0.01);   // closer
    const plate = canvasTex(240, 120, (c, W, H) => { c.fillStyle = '#1a2a5a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e0b04a'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); ctext(c, 'B-31', W / 2, H / 2 + 4, W * 0.8, 64, '#ffffff'); });
    noInk(plane(0.16, 0.08, std('#ffffff', { map: plate, roughness: 0.4 }), -dw / 2, 1.78, 0.027, DR)).rotation.y = 0; noInk(plane(0.16, 0.08, std('#ffffff', { map: plate, roughness: 0.4 }), -dw / 2, 1.78, -0.027, DR, P));
    // paper stars on the corridor side, a small whiteboard
    for (const [x, y, c] of [[-0.25, 1.42, '#ffd23a'], [-0.55, 1.4, '#ff5aa8']]) { const t = canvasTex(128, 128, (cc) => { cc.clearRect(0, 0, 128, 128); cc.fillStyle = c; star5(cc, 64, 64, 60); }); noInk(plane(0.16, 0.16, new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.5, roughness: 0.8 }), x, y, 0.028, DR)); }
    { const wb = noInk(plane(0.36, 0.26, std('#ffffff', { map: canvasTex(360, 260, (c, W, H) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9aa2b4'; c.lineWidth = 10; c.strokeRect(0, 0, W, H); c.fillStyle = '#1d6ad8'; c.font = '800 34px Poppins'; c.fillText('FINALS!', 30, 70); c.fillStyle = '#e8141c'; c.font = '700 28px Poppins'; c.fillText('good luck :)', 30, 130); c.strokeStyle = '#2aa84a'; c.lineWidth = 5; c.beginPath(); c.arc(270, 180, 34, 0.2, P - 0.2); c.stroke(); }), roughness: 0.3 }), -dw / 2, 1.12, 0.027, DR)); }
    U.doorOpen = (k) => { DR.rotation.y = Math.max(0, Math.min(1, k)) * 1.55; };   // swings out into the corridor
    box(0.08, 0.12, 0.015, white, DX0 - 0.18, 1.2, 2.24, g, 0.006);   // light switch
    // corridor beyond: cream cinder block, grey speckled linoleum, a ceiling panel, a neighbour's door with a whiteboard, an exit sign
    const lino = K.paint(THREE, 256, 256, (x, hx, W, H) => { const r = rng(4); x.fillStyle = '#c8ccd4'; x.fillRect(0, 0, W, H); for (let i = 0; i < 3000; i++) { x.fillStyle = ['#8a92a2', '#e8ecf2', '#5a6272'][i % 3]; x.fillRect(r() * W, r() * H, 3, 2); } x.fillStyle = '#9aa2b2'; x.fillRect(0, 0, W, 2); x.fillRect(0, 0, 2, H); }, { strength: 0.4 });
    const CZ0 = 2.45, CZ1 = 4.45, CX0 = -1.8, CX1 = 3.8;
    tbox(CX1 - CX0, 0.2, CZ1 - CZ0, lino, 1.2, (CX0 + CX1) / 2, -0.1, (CZ0 + CZ1) / 2, g, { roughness: 0.4 }).userData.noInk = true;
    tbox(CX1 - CX0, Ht, 0.2, T.hall, 1.6, (CX0 + CX1) / 2, Ht / 2, CZ1 + 0.1, g).userData.noInk = true; for (const x of [CX0 - 0.1, CX1 + 0.1]) tbox(0.2, Ht, CZ1 - CZ0, T.hall, 1.6, x, Ht / 2, (CZ0 + CZ1) / 2, g).userData.noInk = true;
    tbox(CX1 - CX0, 0.2, CZ1 - CZ0, T.ceil, 2, (CX0 + CX1) / 2, Ht + 0.1, (CZ0 + CZ1) / 2, g, { emissive: '#fdf2de', emissiveIntensity: 0.3 }).userData.noInk = true;
    // corridor face of the front wall in cinder block (overlays the room wall's outer face)
    for (const [x0, x1] of [[CX0, DX0 - 0.06], [DX1 + 0.06, CX1]]) { const m = tbox(x1 - x0, Ht, 0.02, T.hall, 1.6, (x0 + x1) / 2, Ht / 2, 2.455, g); m.userData.noInk = true; m.castShadow = false; }
    for (const [x0, x1] of [[CX0, CX1]]) box(x1 - x0, 0.1, 0.02, std('#5a6272', { roughness: 0.5 }), (x0 + x1) / 2, 0.05, CZ1 - 0.01, g, 0.004);
    noInk(box(0.6, 0.03, 1.2, glowMat('#fff8ea', 1.3), 1.3, Ht - 0.02, 3.4, g, 0)).castShadow = false;
    { const ND = grp(g, 1.0, 0, CZ1, P); box(0.92, 2.12, 0.05, leaf, 0, 1.06, 0.0, ND, 0.01); for (const s of [-1, 1]) box(0.07, 2.16, 0.06, white, s * 0.5, 1.08, 0.01, ND, 0.006); box(1.08, 0.07, 0.06, white, 0, 2.15, 0.01, ND, 0.006); box(0.13, 0.022, 0.03, chrome, 0.32, 1.02, 0.04, ND, 0.008);
      noInk(plane(0.16, 0.08, std('#ffffff', { map: canvasTex(240, 120, (c, W, H) => { c.fillStyle = '#1a2a5a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e0b04a'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); ctext(c, 'B-32', W / 2, H / 2 + 4, W * 0.8, 64, '#ffffff'); }), roughness: 0.4 }), 0, 1.78, 0.028, ND));
      noInk(plane(0.36, 0.26, std('#ffffff', { map: canvasTex(360, 260, (c, W, H) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9aa2b4'; c.lineWidth = 10; c.strokeRect(0, 0, W, H); c.fillStyle = '#e8453a'; c.font = '800 34px Poppins'; c.fillText('quiet hours', 26, 70); c.fillStyle = '#1a2230'; c.font = '700 28px Poppins'; c.fillText('10pm - 8am', 26, 130); }), roughness: 0.3 }), 0, 1.25, 0.028, ND)); }
    { const EX = grp(g, -0.9, 2.4, CZ1 - 0.02, P); box(0.36, 0.16, 0.05, white, 0, 0, 0, EX, 0.01); noInk(plane(0.32, 0.12, new THREE.MeshBasicMaterial({ map: canvasTex(320, 120, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); ctext(c, 'EXIT', W / 2, H / 2 + 4, W * 0.8, 90, '#e8141c'); }), toneMapped: false }), 0, 0, -0.026, EX)).rotation.y = P; }
    { const CB2 = grp(g, 2.9, 1.5, CZ1 - 0.01, P); box(0.9, 0.62, 0.03, oak, 0, 0, 0, CB2, 0.01); noInk(plane(0.84, 0.56, std('#ffffff', { map: canvasTex(840, 560, (c, W, H) => { c.fillStyle = '#c8955a'; c.fillRect(0, 0, W, H); const fl = [['#ffd23a', 'SNOW BALL'], ['#5ab4ff', 'FINALS'], ['#ff5aa8', 'OPEN MIC'], ['#7ed957', 'RECYCLE']];
      fl.forEach(([cc, t], i) => { c.save(); c.translate(120 + i * 200, 180 + (i % 2) * 180); c.rotate((i - 1.5) * 0.06); c.fillStyle = cc; c.fillRect(-80, -110, 160, 220); ctext(c, t, 0, -40, 140, 32, '#1a1a28'); c.fillStyle = 'rgba(0,0,0,.4)'; for (let k = 0; k < 4; k++) c.fillRect(-60, 10 + k * 22, 120 - k * 18, 8); c.restore(); }); }), roughness: 0.9 }), 0, 0, -0.016, CB2)).rotation.y = P; } }

  // ---- morning sun: a bright window-shaped patch on the floor and the desk front, and soft dusty light shafts
  { const patchT = canvasTex(512, 512, (c, W, H) => { c.clearRect(0, 0, W, H); const r2 = 24; for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const X = 30 + i * 155, Y = 30 + j * 230; const gr = c.createLinearGradient(0, Y, 0, Y + 210); gr.addColorStop(0, 'rgba(255,236,190,.85)'); gr.addColorStop(1, 'rgba(255,220,160,.55)'); c.fillStyle = gr; rr(c, X, Y, 140, 210, 6); c.fill(); }
      c.globalCompositeOperation = 'destination-in'; const fd = c.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.62); fd.addColorStop(0, 'rgba(0,0,0,1)'); fd.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = fd; c.fillRect(0, 0, W, H); });
    const pm = new THREE.MeshBasicMaterial({ map: patchT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.38, toneMapped: true, polygonOffset: true, polygonOffsetFactor: -4 });
    const fp = noInk(plane(1.1, 1.5, pm, 0.62, 0.012, -0.95, g)); fp.rotation.set(-P / 2, 0, 0.32); fp.userData.noCheck = true;
    const shT = canvasTex(64, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,240,200,.0)'); gr.addColorStop(0.15, 'rgba(255,240,200,.5)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); const gx = c.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, W, H); });
    const sm = new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.08, side: THREE.DoubleSide, toneMapped: true });
    for (const [x, w] of [[0.35, 0.45], [0.75, 0.32]]) { const s = noInk(plane(w, 2.2, sm, x, 1.15, -1.55, g)); s.rotation.set(-0.62, 0.32, 0, 'YXZ'); s.userData.noCheck = true; s.renderOrder = 3; } }

  // ---- lights: window daylight (warm sun + cool sky), the ceiling dome, desk lamp, laptop glow on the face, fairy lights, corridor
  pointLight(set, '#fff0d4', 1.6, 6, -0.25, 1.9, -1.9, g, 'fixed'); pointLight(set, '#e4f0ff', 0.8, 5, -1.3, 1.7, -1.6, g, 'fixed'); pointLight(set, '#e4f0ff', 0.7, 5, 0.9, 1.7, -1.6, g, 'fixed');
  pointLight(set, '#fff2dc', 1.0, 6, 0, 2.3, 0.2, g, 'lamp'); pointLight(set, '#f4f0ff', 0.7, 5, 0.3, 1.8, 1.6, g, 'fixed'); pointLight(set, '#fff0dc', 0.5, 4, 1.4, 1.8, -0.4, g, 'fixed');
  pointLight(set, '#ffeccc', 0.5, 1.4, -1.0, 1.1, -1.85, g, 'lamp');      // desk lamp pool
  pointLight(set, '#c8d4ff', 0.32, 1.25, -0.5, 1.0, -1.45, g, 'fixed');   // laptop glow on the student's face
  pointLight(set, '#ffc880', 0.45, 2.0, -1.75, 1.6, 1.2, g, 'lamp');      // fairy lights warm the bed corner
  pointLight(set, '#fff2d8', 0.9, 4, 1.3, 2.2, 3.4, g, 'fixed');          // corridor
  pointLight(set, '#d8ecff', 0.7, 34, 0, 3, -8, g, 'fixed');               // fill on the campus outside
  ink(g, 0.009); view.mesh.userData.noInk = true;
  g.traverse(m => { if (!m.isMesh || !m.geometry) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, sz = b.max.clone().sub(b.min).multiply(m.getWorldScale(new THREE.Vector3())); if ([sz.x, sz.y, sz.z].filter(v => v > 2.6).length >= 2) m.castShadow = false; });

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  const sc = wp(U.laptop.mesh), nq = new THREE.Vector3(0, 0, 1).applyQuaternion(U.laptop.mesh.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).invert()), sn = [+nq.x.toFixed(3), +nq.y.toFixed(3), +nq.z.toFixed(3)];
  const at = (d, dy = 0) => [+(sc[0] + sn[0] * d).toFixed(3), +(sc[1] + sn[1] * d + dy).toFixed(3), +(sc[2] + sn[2] * d).toFixed(3)];
  const AG = [1.2, 1.35], OF = [0.28, 1.68], ST = [-0.2, 0.25];
  U.anchors = { seatH: 0.48, seat: [DKX, 0.48, -0.97, P], seatFloor: [DKX, 0, -0.97, P], deskTop: [DKX, 0.75, DKZ], laptopScreen: sc, laptopNormal: sn, laptopSize: [LSW, LSH],
    standFromDesk: [0.12, 0, -0.62, face(0.12, -0.62, 1.0, 1.6)], standAtDesk: [0.1, 0, -1.2, face(0.1, -1.2, -0.5, -1.7)],
    doorIn: [1.32, 0, 1.62, P], doorOut: [1.32, 0, 3.2, P], doorHinge: [DX1, 0, 2.21], corridor: [0.2, 0, 3.4, P / 2],
    bedSit: [-1.42, 0.5, 0.95, P / 2], bedSitFloor: [-1.42, 0, 0.95, P / 2], window: [0.62, 0, -1.55, P], windowFacingIn: [0.62, 0, -1.55, 0.25],
    agent: [AG[0], 0, AG[1], face(AG[0], AG[1], ST[0], ST[1])], officer: [OF[0], 0, OF[1], face(OF[0], OF[1], ST[0], ST[1])], studentTalk: [ST[0], 0, ST[1], face(ST[0], ST[1], (AG[0] + OF[0]) / 2, (AG[1] + OF[1]) / 2)],
    calendar: wp(U.calendar), fridge: [1.72, 0, -1.3], dresser: [1.74, 0, 0.32], bulletin: [1.985, 1.5, -1.25], mid: [0.0, 0, 0.5, P], extras: [[-0.6, 0, 1.2, 2.6], [0.9, 0, 0.6, -2.2]] };
  U.cams = {
    wide: { p: [1.72, 2.05, 2.02], l: [-0.6, 0.95, -1.6], fov: 64 },          // from the door corner: student at the desk, the sunny window
    overShoulder: { p: [0.35, 1.9, 0.35], l: [-0.52, 0.9, -1.72], fov: 46 }, // behind the low-backed chair onto the laptop
    screen: { p: at(0.82), l: sc, fov: 40 },                                   // INSERT: laptop screen ~80% of frame width (hide the student)
    face: { p: [-0.88, 1.42, -2.12], l: [-0.5, 1.22, -0.97], fov: 54 },        // the student's face from the window side, laptop glow
    calendar: { p: [1.4, 1.48, -1.25], l: [1.64, 1.47, -2.24], fov: 44 },       // the wall calendar, red circle on the 16th
    door: { p: [-1.25, 1.75, -1.65], l: [1.25, 1.15, 2.1], fov: 54 },           // from the desk toward the door
    visitors: { p: [-0.6, 1.7, -1.4], l: [0.85, 1.3, 1.6], fov: 54 },     // student in the foreground, agent and officer at the door
    window: { p: [0.75, 1.45, -0.2], l: [-0.25, 1.55, -2.45], fov: 56 },        // out of the window over the snowy campus
    bed: { p: [0.35, 1.45, -0.2], l: [-1.6, 1.15, 1.3], fov: 56 },            // the bed corner with the fairy lights
  };
  return g; }
// five-point star on a 2D canvas
function star5(c, cx, cy, R) { c.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r2 = q % 2 ? R * 0.42 : R; c.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); } c.closePath(); c.fill(); }
