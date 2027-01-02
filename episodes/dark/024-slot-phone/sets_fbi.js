// Set for dark story 023 "One-night heist" (reused from 014/018-022, 007 sticky family): the investigators' office, relabelled for the 2013 case
// investigations room in Los Angeles, daytime, dressed for the 1995 hunt (HUNT BOARD: US map, red string to the cities,
// WHERE IS HE?; a MOST WANTED poster; a February 1995 calendar). Room x -5..5, z -4..4, ceiling 3 m (acoustic tiles with LED panels); carpet tiles;
// a ribbon window along the x = -5 wall over a sunny LA view (palms, hills, towers); a glass partition with a door on the
// x = +5 wall (a corridor beyond); a royal-blue feature wall at z = -4 with the EVIDENCE WALL (hero), a generic navy-and-
// gold eagle-and-shield seal lettered FBI, two stand flags and a big wall TV over a walnut credenza.
// Two agent desks (x = +-2.0, z = -1.2) face the evidence wall; agents sit on their +z side facing -z (ry = PI).
// Front wall (z = +4): whiteboard, filing cabinets, a printer spitting pages, a water cooler; a round huddle table.
// Builder adds one child Group to `set`; userData: board, screen, screenB, tv, printerSheet, door, anchors, cams.
//   board / screen / screenB / tv = { canvas, ctx, tex, mesh, draw }: draw on ctx, then set tex.needsUpdate = true.
//   board: 2.6 x 1.5 m on the cork at z = -3.935 facing +z, canvas 2048 x 1182 (lit material, so it takes shadows).
//     Default drawBoard = the hunt board. Helpers (exports): usMap(x, X, Y, w, h, o) draws a stylised lower-48 map and
//     returns proj(lon, lat) -> [x, y]; CITIES {name: [lon, lat]}; corkBg, pin, string, card, photo(kind) (kinds: jet,
//     car, cake, watch, face, phone, laptop, wanted), lines.
//   screen: desk A (x = -2.0) main monitor, 0.6 x 0.35 facing +z (toward the seated agent), canvas 1280 x 746 (unlit).
//   tv: 1.6 x 0.9 at (3.2, 1.78, -3.925) facing +z, canvas 1600 x 900 (unlit).
//   door: Group hinged at (5, 0, 2.2); rotation.y = 0 shut .. U.doorOpen (swings into the corridor).
//   printerSheet: the page half out of the printer (a Group; move .position.z / .rotation.x to feed it out).
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013) ----------------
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

// ---------------- painted textures ----------------
function plasterTex({ base = '#eef2f6', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(60,60,100)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// carpet tiles: 4 x 4 tiles of 0.5 m per 2 m repeat, quarter-turned stripes (the classic office monolithic/quarter-turn
// pattern), slate blue with a few warm-grey tiles.
function carpetTileTex({ seed = 11 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, W, H) => { const r = rng(seed), s = W / 4;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * s, Y = j * s, warm = (i * 7 + j * 3) % 11 === 0; const base = warm ? '#8a7c70' : ['#4e5c7a', '#566484', '#485570'][(i + j * 2) % 3];
      x.fillStyle = base; x.fillRect(X, Y, s, s); const vert = (i + j) % 2;
      for (let k = 0; k < 64; k++) { const o = k * s / 64 + r() * 2; x.fillStyle = k % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,30,.09)'; hx.fillStyle = k % 2 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)';
        if (vert) { x.fillRect(X + o, Y, 2.2, s); hx.fillRect(X + o, Y, 2.2, s); } else { x.fillRect(X, Y + o, s, 2.2); hx.fillRect(X, Y + o, s, 2.2); } }
      for (let k = 0; k < 900; k++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,20,.1)'; x.fillRect(X + r() * s, Y + r() * s, 2, 2); }
      x.strokeStyle = 'rgba(10,15,40,.45)'; x.lineWidth = 2; x.strokeRect(X + 1, Y + 1, s - 2, s - 2); hx.fillStyle = '#303030'; hx.fillRect(X, Y, s, 2); hx.fillRect(X, Y, 2, s); } }, { strength: 1.1 });
}
// suspended ceiling: 0.6 m tiles (2 x 2 per 1.2 m repeat), fissured dots, white T-bar grid
function ceilTex() {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(77); x.fillStyle = '#d4d9e2'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { const a = r(); x.fillStyle = a < 0.6 ? 'rgba(120,130,150,.22)' : 'rgba(255,255,255,.5)'; const px = r() * W, py = r() * H; x.fillRect(px, py, 2 + r() * 3, 2); hx.fillStyle = 'rgba(0,0,0,.25)'; hx.fillRect(px, py, 3, 2); }
    x.fillStyle = '#d6dae2'; hx.fillStyle = '#e0e0e0'; for (const k of [0, 0.5]) { x.fillRect(k * W - 5, 0, 10, H); x.fillRect(0, k * H - 5, W, 10); x.fillRect(W - 5, 0, 10, H); x.fillRect(0, H - 5, W, 10); hx.fillRect(k * W - 5, 0, 10, H); hx.fillRect(0, k * H - 5, W, 10); } }, { strength: 1.2 });
}
function vinylTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(81); x.fillStyle = '#d8dce2'; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 50, ['rgb(150,160,180)', 'rgb(255,255,255)'], 0.05, 0.1, 10, 40);
  x.strokeStyle = 'rgba(90,100,120,.35)'; x.lineWidth = 3; for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * W / 2, 0); x.lineTo(i * W / 2, H); x.stroke(); x.beginPath(); x.moveTo(0, i * H / 2); x.lineTo(W, i * H / 2); x.stroke(); } }, { strength: 0.6 }); }

// ---------------- painted backdrops, seal, boards and screens ----------------
// sunny west LA from an upper floor: deep blue sky, brown-green hills with houses, distant purple mountains, a cluster of
// towers, low stucco blocks, rows of palm silhouettes. Backdrop plane 60 x 26 m centred y = 4: eye level (y 1.5) at
// v = 0.6, ground (y -6) at v = 0.885.
export function drawLA(x, W, H, seed = 5) { const r = rng(seed), hz = H * 0.6, gy = H * 0.885;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#1866d8'); g.addColorStop(0.45, '#3f98ee'); g.addColorStop(0.8, '#9ed4fb'); g.addColorStop(1, '#f4e6c4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,248,214,.4)'; x.beginPath(); x.arc(W * 0.22, H * 0.12, 170, 0, 7); x.fill(); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(W * 0.22, H * 0.12, 70, 0, 7); x.fill();
  for (let i = 0; i < 7; i++) { const cx = r() * W, cy = H * (0.08 + r() * 0.2), s = 36 + r() * 44; x.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + (k - 2) * s * 0.6, cy - (k % 2) * s * 0.3, s * 0.7, s * 0.4, 0, 0, 7); x.fill(); } x.fillStyle = 'rgba(150,185,230,.35)'; x.fillRect(cx - s * 1.8, cy + s * 0.1, s * 3.6, s * 0.24); }
  // far mountains (hazy violet), mid ridge (sage), near hills (tan/green with white houses)
  const ridge = (y0, amp, f, ph) => (u) => y0 - amp * (0.55 + 0.45 * Math.sin(u * f + ph)) - amp * 0.3 * Math.sin(u * f * 2.7 + ph * 2);
  const layer = (fn, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, gy); for (let i = 0; i <= 80; i++) x.lineTo(i * W / 80, fn(i / 80)); x.lineTo(W, gy); x.fill(); };
  const far = ridge(hz - 30, 170, 5.1, 0.7), mid = ridge(hz + 10, 120, 7.3, 2.1), near = ridge(hz + 70, 110, 4.3, 4.0);
  layer(far, '#9a9ad8'); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, hz - 60, W, 80);
  layer(mid, '#8ab08a'); layer(near, '#c8a86a');
  for (let i = 0; i < 140; i++) { const u = r(), yy = near(u) + 14 + r() * (gy - near(u) - 60); if (yy > hz + 120) continue; x.fillStyle = r() < 0.5 ? '#4a8a3a' : '#6aa04a'; x.beginPath(); x.ellipse(u * W, yy, 14 + r() * 18, 9 + r() * 8, 0, 0, 7); x.fill();
    if (r() < 0.5) { x.fillStyle = ['#ffffff', '#f6e8d0', '#ffe0c8'][Math.floor(r() * 3)]; x.fillRect(u * W + 8, yy - 10, 22, 13); x.fillStyle = '#c8543a'; x.fillRect(u * W + 6, yy - 14, 26, 5); } }
  // towers (a downtown-ish cluster on the right) and low blocks across the plain
  const TC = ['#dfe8f2', '#9ac2e8', '#c8d6e4', '#f2ece0', '#7aa8d8', '#e8d8c0'];
  for (let i = 0; i < 16; i++) { const tx = W * (0.64 + i * 0.016 + r() * 0.01), th = 120 + r() * 260, tw = 34 + r() * 40, c = TC[i % 6]; x.fillStyle = shade(c, 0.8); x.fillRect(tx, hz + 120 - th, tw, th + 200); x.fillStyle = c; x.fillRect(tx + tw * 0.25, hz + 120 - th, tw * 0.75, th + 200);
    x.fillStyle = 'rgba(30,60,120,.28)'; for (let k = 0; k < th / 14; k++) x.fillRect(tx + 3, hz + 126 - th + k * 14, tw - 6, 4); }
  const LC = ['#f6efe2', '#ffd8b0', '#e8f2f8', '#ffe8a0', '#f4c8b8', '#d8ecd8', '#ffffff'];
  for (let row = 0; row < 6; row++) { const y0 = hz + 150 + row * 36, sc = 0.6 + row * 0.18; let u = -r() * 60;
    while (u < W) { const w = (40 + r() * 70) * sc, h = (22 + r() * 30) * sc, c = LC[Math.floor(r() * LC.length)]; x.fillStyle = shade(c, 0.82); x.fillRect(u, y0 - h, w + 3, h + 40); x.fillStyle = c; x.fillRect(u + 3, y0 - h, w - 3, h + 40);
      x.fillStyle = '#4a7ab8'; for (let k = 0; k < w / (18 * sc) - 1; k++) x.fillRect(u + 8 * sc + k * 18 * sc, y0 - h * 0.7, 9 * sc, 7 * sc); u += w + 4; } }
  x.fillStyle = '#a8a4a0'; x.fillRect(0, gy - 30, W, 34); x.fillStyle = '#8acb5a'; x.fillRect(0, gy + 4, W, H - gy);
  // rows of palm silhouettes (tall thin trunks, star crowns)
  for (let row = 0; row < 3; row++) { const base = hz + 200 + row * 60, s = 0.5 + row * 0.35; for (let i = 0; i < 30; i++) { const px = (i + r() * 0.6) * W / 30, ph = (160 + r() * 120) * s, lean = (r() - 0.5) * 20 * s;
    x.strokeStyle = '#6a5a4a'; x.lineWidth = 4 * s; x.beginPath(); x.moveTo(px, base); x.quadraticCurveTo(px + lean * 0.3, base - ph * 0.5, px + lean, base - ph); x.stroke();
    x.strokeStyle = ['#2a7a3a', '#3a8a3a', '#1e6a32'][row]; x.lineWidth = 5 * s; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, L = 34 * s; x.beginPath(); x.moveTo(px + lean, base - ph); x.quadraticCurveTo(px + lean + Math.cos(a) * L, base - ph - Math.abs(Math.sin(a)) * L * 0.4, px + lean + Math.cos(a) * L * 1.4, base - ph + L * 0.5); x.stroke(); } } }
}
// generic round seal: gold rim, navy ring of stars, sky-blue field, stylised eagle with a striped shield, "FBI" banner
export function drawSeal(x, W, H) { const cx = W / 2, cy = H / 2, R = W / 2 - 6;
  x.clearRect(0, 0, W, H); x.fillStyle = '#d8a83a'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.fillStyle = '#f2d27a'; x.beginPath(); x.arc(cx, cy, R - 8, 0, 7); x.fill();
  x.fillStyle = '#1c2e6a'; x.beginPath(); x.arc(cx, cy, R - 18, 0, 7); x.fill();
  x.fillStyle = '#f2d27a'; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, sx = cx + Math.cos(a) * (R - 52), sy = cy + Math.sin(a) * (R - 52); x.beginPath(); for (let k = 0; k < 10; k++) { const b = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 6 : 15; x.lineTo(sx + Math.cos(b) * q, sy + Math.sin(b) * q); } x.fill(); }
  x.strokeStyle = '#e8c058'; x.lineWidth = 8; x.beginPath(); x.arc(cx, cy, R - 86, 0, 7); x.stroke(); const fr = R - 92;
  const gr = x.createRadialGradient(cx, cy - 60, 10, cx, cy, fr); gr.addColorStop(0, '#bfe0ff'); gr.addColorStop(1, '#4a8ad8'); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, fr, 0, 7); x.fill();
  const k = fr / 200;   // eagle drawn for a 200 px field
  x.save(); x.translate(cx, cy - 10 * k); x.scale(k, k);
  x.fillStyle = '#6a3e1a'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, -10); for (let i = 0; i <= 6; i++) { const u = i / 6; x.lineTo(s * (30 + u * 130), -64 - Math.sin(u * Math.PI * 0.9) * 54 + u * 24); x.lineTo(s * (40 + u * 118), -30 + u * 44); } x.lineTo(s * 30, 30); x.closePath(); x.fill(); }
  x.fillStyle = '#8a5428'; for (const s of [-1, 1]) for (let i = 1; i < 6; i++) { const u = i / 6; x.beginPath(); x.moveTo(s * (36 + u * 120), -30 + u * 44); x.lineTo(s * (34 + u * 124), -52 - Math.sin(u * Math.PI * 0.9) * 40 + u * 24); x.lineTo(s * (44 + u * 120), -34 + u * 44); x.fill(); }
  x.fillStyle = '#5a3214'; x.beginPath(); x.ellipse(0, 14, 36, 66, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, -66, 24, 26, 0, 0, 7); x.fill();
  x.fillStyle = '#f2b81a'; x.beginPath(); x.moveTo(14, -70); x.lineTo(38, -60); x.lineTo(14, -56); x.fill(); x.fillStyle = '#1a1316'; x.beginPath(); x.arc(8, -72, 4, 0, 7); x.fill();
  x.fillStyle = '#f4f0e8'; x.beginPath(); x.moveTo(-34, -16); x.lineTo(34, -16); x.lineTo(34, 32); x.quadraticCurveTo(0, 70, -34, 32); x.closePath(); x.fill();
  x.fillStyle = '#c4282a'; for (let i = 0; i < 5; i++) x.fillRect(-30 + i * 13, 6, 7, 44 - Math.abs(i - 2) * 6); x.fillStyle = '#1c2e6a'; x.fillRect(-34, -16, 68, 22);
  x.fillStyle = '#f2d27a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(-24 + i * 12, -5, 3, 0, 7); x.fill(); }
  x.restore();
  // banner with the letters
  const by = cy + fr * 0.62, bw = fr * 1.15; x.fillStyle = '#b8862a'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * bw * 0.5, by - 26 * k); x.lineTo(cx + s * (bw * 0.5 + 40 * k), by - 10 * k); x.lineTo(cx + s * (bw * 0.5 + 26 * k), by + 4 * k); x.lineTo(cx + s * (bw * 0.5 + 40 * k), by + 26 * k); x.lineTo(cx + s * bw * 0.5, by + 30 * k); x.fill(); }
  x.fillStyle = '#f2d27a'; rr(x, cx - bw / 2, by - 36 * k, bw, 72 * k, 10 * k); x.fill(); x.strokeStyle = '#8a5a14'; x.lineWidth = 4 * k; x.stroke();
  x.fillStyle = '#1c2e6a'; x.font = `800 ${34 * k}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CASE', cx, by + 3 * k); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; }

// evidence-wall cork (the caller can paint this first, then its own printouts)
export function corkBg(x, W, H, seed = 3) { const r = rng(seed); x.fillStyle = '#c99556'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { const a = r(); x.fillStyle = a < 0.45 ? 'rgba(120,70,30,.35)' : a < 0.8 ? 'rgba(240,200,140,.35)' : 'rgba(90,50,20,.45)'; x.fillRect(r() * W, r() * H, 2 + r() * 4, 2 + r() * 3); }
  // old pin holes and a faded rectangle where a sheet hung
  x.fillStyle = 'rgba(230,190,130,.25)'; x.fillRect(W * 0.62, H * 0.08, W * 0.12, H * 0.2); x.fillStyle = 'rgba(60,30,10,.5)'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(r() * W, r() * H, 2.2, 0, 7); x.fill(); } }
export function pin(x, px, py, col = '#e8302a', s = 1) { x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(px + 6 * s, py + 8 * s, 13 * s, 9 * s, 0.5, 0, 7); x.fill();
  x.fillStyle = shade(col, 0.7); x.beginPath(); x.arc(px, py, 13 * s, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(px - 2 * s, py - 2 * s, 10.5 * s, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.arc(px - 5 * s, py - 5 * s, 3.5 * s, 0, 7); x.fill(); }
export function string(x, a, b, sag = 18) { x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 5; x.beginPath(); x.moveTo(a[0] + 4, a[1] + 6); x.quadraticCurveTo((a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2 + sag + 6, b[0] + 4, b[1] + 6); x.stroke();
  x.strokeStyle = '#d4141a'; x.lineWidth = 4.5; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1]); x.stroke(); }
// a pinned printout: white card (slightly rotated) with drop shadow; inner(x, w, h) draws the content in card space
export function card(x, cx, cy, w, h, rot, inner, { bg = '#fbfaf6', pinCol = '#e8302a' } = {}) { x.save(); x.translate(cx, cy); x.rotate(rot);
  x.shadowColor = 'rgba(40,20,0,.45)'; x.shadowBlur = 16; x.shadowOffsetX = 6; x.shadowOffsetY = 9; x.fillStyle = bg; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent';
  x.save(); x.translate(-w / 2, -h / 2); inner(x, w, h); x.restore(); pin(x, 0, -h / 2 + 18, pinCol); x.restore(); return [cx + Math.sin(rot) * (h / 2 - 18), cy - Math.cos(rot) * (h / 2 - 18)]; }
export const photo = (kind) => (x, w, h) => { const m = 14, pw = w - 2 * m, ph = h * 0.72; x.save(); x.beginPath(); x.rect(m, m, pw, ph); x.clip();
  if (kind === 'jet') { const g = x.createLinearGradient(0, m, 0, m + ph); g.addColorStop(0, '#2a8ae8'); g.addColorStop(1, '#bfe6ff'); x.fillStyle = g; x.fillRect(m, m, pw, ph); x.fillStyle = '#8a8a90'; x.fillRect(m, m + ph * 0.78, pw, ph); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(m + pw * 0.5, m + ph * 0.62, pw * 0.42, ph * 0.09, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(m + pw * 0.45, m + ph * 0.62); x.lineTo(m + pw * 0.3, m + ph * 0.86); x.lineTo(m + pw * 0.58, m + ph * 0.64); x.fill(); x.beginPath(); x.moveTo(m + pw * 0.82, m + ph * 0.58); x.lineTo(m + pw * 0.9, m + ph * 0.36); x.lineTo(m + pw * 0.93, m + ph * 0.6); x.fill(); x.fillStyle = '#1e3a8a'; for (let i = 0; i < 6; i++) x.fillRect(m + pw * (0.3 + i * 0.07), m + ph * 0.6, pw * 0.035, ph * 0.035); }
  else if (kind === 'car') { const g = x.createLinearGradient(0, m, 0, m + ph); g.addColorStop(0, '#ffb070'); g.addColorStop(1, '#ff6a8a'); x.fillStyle = g; x.fillRect(m, m, pw, ph); x.fillStyle = '#3a3a48'; x.fillRect(m, m + ph * 0.72, pw, ph); x.fillStyle = '#ff8a14'; x.beginPath(); x.moveTo(m + pw * 0.08, m + ph * 0.72); x.lineTo(m + pw * 0.2, m + ph * 0.56); x.lineTo(m + pw * 0.5, m + ph * 0.46); x.lineTo(m + pw * 0.92, m + ph * 0.6); x.lineTo(m + pw * 0.94, m + ph * 0.74); x.closePath(); x.fill(); x.fillStyle = '#20242e'; x.beginPath(); x.moveTo(m + pw * 0.34, m + ph * 0.53); x.lineTo(m + pw * 0.5, m + ph * 0.49); x.lineTo(m + pw * 0.66, m + ph * 0.55); x.fill(); for (const u of [0.26, 0.78]) { x.beginPath(); x.arc(m + pw * u, m + ph * 0.74, ph * 0.09, 0, 7); x.fill(); } }
  else if (kind === 'cake') { x.fillStyle = '#ffd2e4'; x.fillRect(m, m, pw, ph); for (let i = 0; i < 8; i++) { x.fillStyle = ['#ffd23a', '#7ad8ff', '#ff7aa8'][i % 3]; x.beginPath(); x.arc(m + pw * (0.1 + i * 0.12), m + ph * (0.15 + (i % 2) * 0.1), 10, 0, 7); x.fill(); } x.fillStyle = '#ffffff'; x.fillRect(m + pw * 0.2, m + ph * 0.5, pw * 0.6, ph * 0.4); x.fillStyle = '#ff5a8a'; x.fillRect(m + pw * 0.2, m + ph * 0.5, pw * 0.6, ph * 0.08); x.fillStyle = '#f6c24a'; x.fillRect(m + pw * 0.2, m + ph * 0.66, pw * 0.6, ph * 0.04); for (let i = 0; i < 5; i++) { x.fillStyle = '#3a8ad8'; x.fillRect(m + pw * (0.28 + i * 0.11), m + ph * 0.34, 7, ph * 0.16); x.fillStyle = '#ffb81a'; x.beginPath(); x.ellipse(m + pw * (0.28 + i * 0.11) + 3, m + ph * 0.3, 6, 11, 0, 0, 7); x.fill(); } }
  else if (kind === 'watch') { x.fillStyle = '#1a1a24'; x.fillRect(m, m, pw, ph); x.fillStyle = '#e8b43a'; x.beginPath(); x.arc(m + pw / 2, m + ph / 2, ph * 0.3, 0, 7); x.fill(); x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(m + pw / 2, m + ph / 2, ph * 0.23, 0, 7); x.fill(); x.strokeStyle = '#1a1a24'; x.lineWidth = 4; x.beginPath(); x.moveTo(m + pw / 2, m + ph / 2); x.lineTo(m + pw / 2 + ph * 0.13, m + ph * 0.42); x.moveTo(m + pw / 2, m + ph / 2); x.lineTo(m + pw / 2, m + ph * 0.32); x.stroke(); }
  else if (kind === 'phone') { x.fillStyle = '#7ac8ff'; x.fillRect(m, m, pw, ph); x.save(); x.translate(m + pw / 2, m + ph * 0.55); x.rotate(-0.2); x.fillStyle = '#24262e'; rr(x, -pw * 0.16, -ph * 0.36, pw * 0.32, ph * 0.72, 12); x.fill(); x.fillRect(pw * 0.06, -ph * 0.56, 10, ph * 0.22); x.fillStyle = '#a8e07a'; x.fillRect(-pw * 0.11, -ph * 0.28, pw * 0.22, ph * 0.13); x.fillStyle = '#8a8e9a'; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) x.fillRect(-pw * 0.11 + i * pw * 0.08, -ph * 0.08 + j * ph * 0.08, pw * 0.06, ph * 0.05); x.restore(); }
  else if (kind === 'laptop') { x.fillStyle = '#ffd07a'; x.fillRect(m, m, pw, ph); x.fillStyle = '#3a3c44'; x.fillRect(m + pw * 0.18, m + ph * 0.2, pw * 0.64, ph * 0.42); x.fillStyle = '#2a6ad8'; x.fillRect(m + pw * 0.22, m + ph * 0.24, pw * 0.56, ph * 0.34); x.fillStyle = '#24262e'; x.beginPath(); x.moveTo(m + pw * 0.12, m + ph * 0.78); x.lineTo(m + pw * 0.88, m + ph * 0.78); x.lineTo(m + pw * 0.82, m + ph * 0.62); x.lineTo(m + pw * 0.18, m + ph * 0.62); x.fill(); }
  else if (kind === 'wanted') { x.fillStyle = '#f4e8c8'; x.fillRect(m, m, pw, ph); x.fillStyle = '#2a2a3a'; x.beginPath(); x.ellipse(m + pw / 2, m + ph * 1.05, pw * 0.42, ph * 0.36, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(m + pw / 2, m + ph * 0.5, pw * 0.27, ph * 0.28, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = Math.max(3, pw * 0.02); x.stroke();
    x.fillStyle = '#2a1a14'; x.beginPath(); x.ellipse(m + pw / 2, m + ph * 0.3, pw * 0.27, ph * 0.13, 0, Math.PI, 0); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = Math.max(3, pw * 0.016); for (const sx of [-1, 1]) { x.beginPath(); x.arc(m + pw / 2 + sx * pw * 0.1, m + ph * 0.5, pw * 0.065, 0, 7); x.stroke(); }
    x.beginPath(); x.moveTo(m + pw * 0.465, m + ph * 0.5); x.lineTo(m + pw * 0.535, m + ph * 0.5); x.stroke(); x.fillStyle = '#1a1316'; for (const sx of [-1, 1]) { x.beginPath(); x.arc(m + pw / 2 + sx * pw * 0.1, m + ph * 0.505, pw * 0.018, 0, 7); x.fill(); } x.beginPath(); x.moveTo(m + pw * 0.44, m + ph * 0.66); x.lineTo(m + pw * 0.56, m + ph * 0.66); x.stroke(); }
  else if (kind === 'face') { x.fillStyle = '#8ab8e8'; x.fillRect(m, m, pw, ph); x.fillStyle = '#2a2a3a'; x.beginPath(); x.ellipse(m + pw / 2, m + ph * 1.02, pw * 0.42, ph * 0.38, 0, 0, 7); x.fill(); x.fillStyle = '#f4efe6'; x.beginPath(); x.ellipse(m + pw / 2, m + ph * 0.45, pw * 0.25, ph * 0.26, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#1a1316'; x.font = `800 ${ph * 0.3}px Poppins`; x.textAlign = 'center'; x.fillText('?', m + pw / 2, m + ph * 0.56); x.textAlign = 'left'; }
  x.restore(); x.fillStyle = '#2a2a34'; for (let i = 0; i < 2; i++) x.fillRect(m, m + ph + 14 + i * 16, pw * (0.8 - i * 0.3), 7); x.fillStyle = '#e8302a'; x.beginPath(); x.arc(w - m - 10, m + ph + 18, 7, 0, 7); x.fill(); };
export const lines = (n, col = '#3a3a48', title = '', tcol = '#1e3a8a') => (x, w, h) => { let y = 24; if (title) { x.fillStyle = tcol; fitText(x, title, w - 30, 30); x.fillText(title, 15, 44); y = 66; } x.fillStyle = col; for (let i = 0; i < n; i++) x.fillRect(15, y + i * 18, (w - 30) * (0.5 + ((i * 37) % 50) / 100), 6); };
// stylised lower-48 outline (lon, lat) and the hunt's cities
const US = [[-124.7, 48.4], [-124, 46], [-124.2, 42], [-122.4, 37.8], [-120.6, 34.6], [-117.1, 32.5], [-114.7, 32.7], [-111, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.5, 29.6], [-103, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.2, 25.9], [-97.4, 27.8], [-94.7, 29.4], [-90.5, 29.1], [-89.2, 30.3], [-85.3, 29.7], [-83, 29], [-82.6, 27.5], [-81.8, 26], [-80.4, 25.2], [-80.1, 26.7], [-81.4, 30.7], [-81, 32], [-79, 33.5], [-75.5, 35.2], [-76, 37], [-75.2, 38.5], [-74, 40.5], [-72, 41], [-70, 41.6], [-70.6, 42.6], [-70.2, 43.7], [-67, 44.8], [-67.8, 47.1], [-69.2, 47.4], [-71.5, 45], [-74.9, 45], [-76.8, 43.6], [-79, 43.3], [-79.2, 42.5], [-82.5, 41.7], [-83.5, 42.1], [-82.4, 43], [-82.5, 45.3], [-84.5, 46.5], [-88.4, 48.3], [-89.6, 48], [-95.2, 49], [-123.2, 49]];
export const CITIES = { SEATTLE: [-122.3, 47.6], 'SAN FRANCISCO': [-122.4, 37.8], 'LOS ANGELES': [-118.2, 34.0], 'SAN DIEGO': [-117.2, 32.7], DENVER: [-105, 39.7], RALEIGH: [-78.6, 35.8] };
// draws the map into (X, Y, w, h): sea, cream land with a few grid lines, returns proj(lon, lat) -> [x, y]
export function usMap(x, X, Y, w, h, { sea = '#9ad4f4', land = '#fbf2d8', edge = '#2a4a8a' } = {}) { const proj = (lo, la) => [X + w * 0.04 + (lo + 125) / 59 * w * 0.92, Y + h * 0.06 + (49.6 - la) / 25 * h * 0.88];
  const path = () => { x.beginPath(); US.forEach(([lo, la], i) => { const [px, py] = proj(lo, la); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); };
  x.fillStyle = sea; x.fillRect(X, Y, w, h); x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 1; i < 8; i++) { x.fillRect(X, Y + h * i / 8, w, 2); x.fillRect(X + w * i / 8, Y, 2, h); }
  path(); x.fillStyle = land; x.fill(); x.save(); path(); x.clip();
  x.strokeStyle = 'rgba(160,120,70,.45)'; x.lineWidth = Math.max(2, w * 0.002); for (const lo of [-117, -111, -104, -97, -90, -84]) { const a = proj(lo, 50), b = proj(lo, 24); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } for (const la of [45, 41, 37]) { const a = proj(-125, la), b = proj(-66, la); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } x.restore();
  path(); x.strokeStyle = edge; x.lineWidth = Math.max(3, w * 0.005); x.lineJoin = 'round'; x.stroke(); return proj; }
// default hunt board: a pinned US map, red string from the MOST WANTED card to the cities, "WHERE IS HE?"
export function drawBoard(x, W, H) { corkBg(x, W, H); const s = W / 2048;
  const MX = 70 * s, MY = 200 * s, MW = 1420 * s, MH = 930 * s; x.save(); x.shadowColor = 'rgba(40,20,0,.45)'; x.shadowBlur = 18 * s; x.shadowOffsetX = 7 * s; x.shadowOffsetY = 10 * s; x.fillStyle = '#fbfaf6'; x.fillRect(MX, MY, MW, MH); x.restore();
  const proj = usMap(x, MX + 16 * s, MY + 16 * s, MW - 32 * s, MH - 32 * s); for (const [px, py] of [[MX + 22 * s, MY + 22 * s], [MX + MW - 22 * s, MY + 22 * s], [MX + 22 * s, MY + MH - 22 * s], [MX + MW - 22 * s, MY + MH - 22 * s]]) pin(x, px, py, '#2a6ad8', s);
  // title strip
  x.save(); x.translate(MX + MW / 2, 105 * s); x.rotate(-0.015); x.fillStyle = '#ffffff'; x.shadowColor = 'rgba(40,20,0,.4)'; x.shadowBlur = 12 * s; x.shadowOffsetY = 6 * s; x.fillRect(-560 * s, -82 * s, 1120 * s, 164 * s); x.shadowColor = 'transparent'; x.fillStyle = '#d4141a'; fitText(x, 'WHERE IS HE?', 1040 * s, 140 * s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('WHERE IS HE?', 0, 6 * s); x.restore(); pin(x, MX + MW / 2 - 520 * s, 42 * s, '#ffd23a', s); pin(x, MX + MW / 2 + 520 * s, 34 * s, '#ffd23a', s);
  // the wanted card and notes on the right
  const face = card(x, 1770 * s, 420 * s, 400 * s, 540 * s, 0.03, (c, w, h) => { photo('wanted')(c, w, h * 0.9); c.fillStyle = '#d4141a'; c.fillRect(0, h * 0.8, w, h * 0.2); c.fillStyle = '#ffffff'; fitText(c, 'MOST WANTED', w * 0.88, h * 0.12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MOST WANTED', w / 2, h * 0.9); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }, { pinCol: '#2a6ad8' });
  for (const [cx, cy, t, bg, rot] of [[1660, 840, 'FAKE NAMES', '#fff59a', -0.06], [1890, 880, 'CELL PHONE?', '#ffb8d8', 0.07], [1770, 1075, 'ALWAYS MOVING', '#bfe8ff', -0.03]])
    card(x, cx * s, cy * s, 250 * s, 170 * s, rot, (c, w, h) => { c.fillStyle = '#1e2a6a'; fitText(c, t, w * 0.86, h * 0.22); c.textAlign = 'center'; c.fillText(t, w / 2, h * 0.52); c.textAlign = 'left'; c.fillStyle = '#3a3a48'; c.fillRect(w * 0.14, h * 0.68, w * 0.7, 6 * s); c.fillRect(w * 0.14, h * 0.8, w * 0.46, 6 * s); }, { bg, pinCol: '#e8302a' });
  // cities: string from the wanted card, pins, name tags; RALEIGH circled with a big question mark
  for (const [lo, la] of Object.values(CITIES)) string(x, face, proj(lo, la), 30 * s);
  for (const [nm, [lo, la]] of Object.entries(CITIES)) { const [px, py] = proj(lo, la), right = lo < -100, ty = py + (nm === 'SAN DIEGO' ? 46 : nm === 'LOS ANGELES' ? -6 : -42) * s;
    x.font = `800 ${40 * s}px Poppins`; const tw = x.measureText(nm).width + 28 * s, tx = right ? px + 28 * s : px - 28 * s - tw;
    x.fillStyle = '#1e2a6a'; rr(x, tx, ty - 26 * s, tw, 52 * s, 10 * s); x.fill(); x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.fillText(nm, tx + 14 * s, ty + 2 * s); x.textBaseline = 'alphabetic'; pin(x, px, py, '#e8302a', 1.25 * s); }
  { const [px, py] = proj(...CITIES.RALEIGH); x.lineWidth = 9 * s; x.strokeStyle = '#d4141a'; x.beginPath(); x.arc(px, py, 72 * s, 0, 7); x.stroke(); x.fillStyle = '#d4141a'; x.font = `800 ${160 * s}px Poppins`; x.textAlign = 'center'; x.fillText('?', px + 10 * s, py + 190 * s); x.textAlign = 'left'; } }
// default monitor: a records viewer (dark sidebar, white document, highlighted row)
export function drawRecords(x, W, H) { x.fillStyle = '#eaf0f8'; x.fillRect(0, 0, W, H); x.fillStyle = '#1c2e5a'; x.fillRect(0, 0, W * 0.2, H); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, 54); x.fillStyle = '#1c2e5a'; x.font = '800 30px Poppins'; x.fillText('CASE RECORDS', 24, 38);
  for (let i = 0; i < 9; i++) { x.fillStyle = i === 2 ? '#3a8ae8' : 'rgba(255,255,255,.25)'; rr(x, 18, 80 + i * 62, W * 0.2 - 36, 44, 8); x.fill(); }
  x.fillStyle = '#ffffff'; x.shadowColor = 'rgba(0,0,40,.2)'; x.shadowBlur = 20; x.fillRect(W * 0.25, 80, W * 0.7, H - 110); x.shadowColor = 'transparent';
  x.fillStyle = '#1c2e5a'; x.font = '800 34px Poppins'; x.fillText('PHONE COMPANY RECORDS', W * 0.28, 136);
  for (let i = 0; i < 9; i++) { const y = 176 + i * 56; if (i === 4) { x.fillStyle = '#fff07a'; x.fillRect(W * 0.27, y - 12, W * 0.66, 46); } x.fillStyle = '#6a7690'; x.fillRect(W * 0.28, y, 150, 14); x.fillStyle = '#1a1a28'; x.fillRect(W * 0.28 + 190, y, 160 + (i * 71) % 280, 14); } }
// default wall TV: a case briefing with a world route, a timeline and three tiles
export function drawTV(x, W, H) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0e2a6a'); g.addColorStop(1, '#1e5ab8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#f2d27a'; x.fillRect(0, 0, W, 90); x.fillStyle = '#0e2a6a'; x.font = '800 54px Poppins'; x.fillText('FUGITIVE BRIEFING', 40, 66);
  x.save(); rr(x, 40, 130, W * 0.58, H * 0.6, 20); x.clip(); const proj = usMap(x, 40, 130, W * 0.58, H * 0.6, { sea: '#2a6ad8', land: '#f4ecd0', edge: '#0e2a6a' }); x.restore();
  const pts = ['SEATTLE', 'DENVER', 'LOS ANGELES', 'RALEIGH'].map(n => proj(...CITIES[n])); x.strokeStyle = '#ff3a3a'; x.lineWidth = 8; x.setLineDash([22, 14]); x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); x.setLineDash([]);
  for (const [px, py] of pts) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(px, py, 16, 0, 7); x.fill(); x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(px, py, 9, 0, 7); x.fill(); }
  for (let i = 0; i < 3; i++) { x.fillStyle = ['#ff8a2a', '#3ad8c8', '#ffd23a'][i]; rr(x, W * 0.66, 130 + i * 175, W * 0.3, 150, 16); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(W * 0.68, 160 + i * 175, W * 0.18, 18); x.fillRect(W * 0.68, 194 + i * 175, W * 0.24, 12); x.fillRect(W * 0.68, 220 + i * 175, W * 0.14, 12); }
  x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(40, H - 100, W - 80, 8); for (let i = 0; i < 6; i++) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(60 + i * (W - 120) / 5, H - 96, 14, 0, 7); x.fill(); } }
function uiTex(kind, seed = 1) { return canvasTex(512, 300, (x, W, H) => { const r = rng(seed);
  if (kind === 'sheet') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#1e8a4a'; x.fillRect(0, 0, W, 26); for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) { x.strokeStyle = '#c8d0d8'; x.strokeRect(i * 86, 30 + j * 19, 86, 19); if (r() < 0.7) { x.fillStyle = i === 0 ? '#1a1a28' : '#5a6478'; x.fillRect(i * 86 + 6, 37 + j * 19, 30 + r() * 44, 5); } } x.fillStyle = 'rgba(255,230,80,.6)'; x.fillRect(0, 30 + 6 * 19, W, 19); }
  else if (kind === 'map') { x.fillStyle = '#bfe2f4'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8f0d8'; x.beginPath(); x.moveTo(0, 40); x.lineTo(W * 0.6, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W * 0.3, H); x.closePath(); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 6; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(W * 0.2 + i * 50, 0); x.lineTo(W * 0.1 + i * 60, H); x.stroke(); } x.strokeStyle = '#ffc83a'; x.lineWidth = 9; x.beginPath(); x.moveTo(W * 0.3, H); x.lineTo(W, H * 0.2); x.stroke(); x.fillStyle = '#e8302a'; x.beginPath(); x.arc(W * 0.6, H * 0.5, 14, 0, 7); x.fill(); }
  else if (kind === 'chat') { x.fillStyle = '#f2f4f8'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a6ad8'; x.fillRect(0, 0, W, 34); for (let i = 0; i < 6; i++) { const me = i % 2; x.fillStyle = me ? '#2a6ad8' : '#dde2ea'; rr(x, me ? W * 0.4 : 14, 46 + i * 42, W * 0.55, 32, 14); x.fill(); } }
  else { x.fillStyle = '#16203a'; x.fillRect(0, 0, W, H); x.fillStyle = '#3ad86a'; x.font = '700 20px monospace'; for (let i = 0; i < 12; i++) x.fillRect(14, 16 + i * 23, 60 + r() * 360, 9); x.fillStyle = '#ffd23a'; x.fillRect(14, 16 + 5 * 23, 120, 9); } }); }
function signTex(text, bg = '#1c2e6a', fg = '#ffffff', w = 1024, h = 256, sub = '') { return canvasTex(w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = fitText(x, text, W * 0.9, H * (sub ? 0.42 : 0.56)); x.fillText(text, W / 2, H * (sub ? 0.4 : 0.53)); if (sub) { fitText(x, sub, W * 0.9, H * 0.2, 700); x.fillText(sub, W / 2, H * 0.78); } }); }
const usFlag = () => canvasTex(512, 280, (x, W, H) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f4f0e8' : '#c4282a'; x.fillRect(0, i * H / 13, W, H / 13 + 1); } x.fillStyle = '#23356e'; x.fillRect(0, 0, W * 0.42, H * 7 / 13);
  x.fillStyle = '#f4f0e8'; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { x.beginPath(); x.arc(14 + i * 34 + (j % 2 ? 17 : 0), 10 + j * 15.5, 3.2, 0, 7); x.fill(); } });
const navyFlag = () => canvasTex(512, 280, (x, W, H) => { x.fillStyle = '#1c2e6a'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8c058'; x.fillRect(0, H - 16, W, 16); const s = document.createElement('canvas'); s.width = s.height = 512; drawSeal(s.getContext('2d'), 512, 512); x.drawImage(s, W / 2 - 105, H / 2 - 112, 210, 210); });

// ---------------- reusable props ----------------
function taskChair(p, x, z, ry, col = '#2a4ab0') { const g = grp(p, x, 0, z, ry), m = std(col, { roughness: 0.62 }), blk = std('#22242c', { roughness: 0.4, metalness: 0.3 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });   // faces +z at ry 0; seat top 0.48
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, leg = box(0.3, 0.04, 0.05, blk, Math.cos(a) * 0.15, 0.09, Math.sin(a) * 0.15, g, 0.012); leg.rotation.y = -a; sph(0.03, blk, Math.cos(a) * 0.29, 0.035, Math.sin(a) * 0.29, g, 10, 8); }
  cyl(0.035, 0.035, 0.12, blk, 0, 0.14, 0, g, 12); cyl(0.025, 0.025, 0.22, chrome, 0, 0.3, 0, g, 12); box(0.24, 0.04, 0.24, blk, 0, 0.405, 0, g, 0.01);
  box(0.5, 0.075, 0.48, m, 0, 0.443, 0.02, g, 0.035); box(0.06, 0.34, 0.04, blk, 0, 0.6, -0.24, g, 0.01);
  const bk = box(0.46, 0.5, 0.07, m, 0, 0.88, -0.27, g, 0.04); bk.rotation.x = -0.1; box(0.38, 0.12, 0.02, std(shade(col, 0.75), { roughness: 0.7 }), 0, 0.72, -0.23, g, 0.008);
  return g; }
function mug(p, x, y, z, col = '#ffffff', ry = 0) { const g = grp(p, x, y, z, ry), m = std(col, { roughness: 0.3 }); cyl(0.042, 0.038, 0.1, m, 0, 0.05, 0, g, 18); cyl(0.036, 0.036, 0.005, std('#4a2a14', { roughness: 0.2 }), 0, 0.092, 0, g, 16).userData.noInk = true;
  const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 14), m), 0.045, 0.05, 0, g); h.rotation.y = 0; return g; }
function paperCup(p, x, y, z, sleeve = '#b87a3a') { const g = grp(p, x, y, z); cyl(0.042, 0.032, 0.14, std('#fbfaf4', { roughness: 0.5 }), 0, 0.07, 0, g, 18); cyl(0.042, 0.038, 0.05, std(sleeve, { roughness: 0.8 }), 0, 0.075, 0, g, 18); cyl(0.046, 0.044, 0.016, std('#f4f2ec', { roughness: 0.4 }), 0, 0.148, 0, g, 18); return g; }
function papers(p, x, y, z, ry, n = 4, seed = 1) { const g = grp(p, x, y, z, ry), r = rng(seed), pm = std('#fbfbf6', { roughness: 0.85 });
  for (let i = 0; i < n; i++) { const s = box(0.21, 0.003, 0.297, pm, (r() - 0.5) * 0.03, 0.002 + i * 0.004, (r() - 0.5) * 0.03, g, 0); s.rotation.y = (r() - 0.5) * 0.25; s.userData.noInk = true; }
  const top = plane(0.2, 0.28, std('#ffffff', { map: canvasTex(200, 280, lines(10, '#3a3a48', ['REPORT', 'RECORDS', 'WARRANT', 'SUBPOENA'][seed % 4], '#1e3a8a')), roughness: 0.85 }), 0, 0.004 + n * 0.004, 0, g); top.rotation.x = -Math.PI / 2; top.userData.noInk = true; return g; }
function monitor(p, x, y, z, ry, w, h, tex) { const g = grp(p, x, y, z, ry), blk = std('#1e2028', { roughness: 0.38 }), gr = std('#3a3e48', { roughness: 0.4, metalness: 0.4 });
  box(0.24, 0.015, 0.17, gr, 0, 0.0075, 0, g, 0.006); box(0.05, 0.26, 0.03, gr, 0, 0.15, -0.04, g, 0.01); box(w + 0.04, h + 0.05, 0.03, blk, 0, 0.12 + h / 2 + 0.03, -0.02, g, 0.01);
  box(w * 0.5, h * 0.5, 0.03, blk, 0, 0.12 + h / 2 + 0.03, -0.045, g, 0.01);
  let scr = null; if (tex && tex.isTexture) noInk(plane(w, h, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.12 + h / 2 + 0.035, -0.0045, g)); else if (tex) { scr = tex; scr.mesh.position.set(0, 0.12 + h / 2 + 0.035, -0.0045); g.add(scr.mesh); }
  return g; }
function keyboard(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry); box(0.44, 0.02, 0.14, std('#e8eaee', { roughness: 0.45 }), 0, 0.01, 0, g, 0.006);
  const t = canvasTex(440, 140, (c, W, H) => { c.fillStyle = '#e8eaee'; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { c.fillStyle = '#b8bcc8'; rr(c, 8 + i * 28.5, 10 + j * 25, 24, 21, 4); c.fill(); } });
  const k = plane(0.42, 0.13, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.0205, 0, g); k.rotation.x = -Math.PI / 2; k.userData.noInk = true;
  box(0.06, 0.025, 0.1, std('#e8eaee', { roughness: 0.4 }), 0.32, 0.012, 0.01, g, 0.012); return g; }
function deskPhone(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), blk = std('#24262e', { roughness: 0.4 }); const b = box(0.2, 0.06, 0.18, blk, 0, 0.03, 0, g, 0.015); b.rotation.x = -0.15;
  box(0.06, 0.04, 0.2, blk, -0.07, 0.075, 0, g, 0.015); noInk(box(0.08, 0.002, 0.05, glowMat('#9ad8ff', 0.8), 0.04, 0.066, -0.02, g, 0)).castShadow = false; return g; }
function photoFrame(p, x, y, z, ry, col = '#e8b43a') { const g = grp(p, x, y, z, ry); box(0.14, 0.18, 0.015, std(col, { roughness: 0.4 }), 0, 0.09, 0, g, 0.004).rotation.x = -0.15;
  const ph = plane(0.11, 0.14, std('#ffffff', { map: canvasTex(110, 140, (c, W, H) => { c.fillStyle = '#7ac8ff'; c.fillRect(0, 0, W, H); c.fillStyle = '#5ab84a'; c.fillRect(0, H * 0.65, W, H); c.fillStyle = '#f4efe6'; for (const u of [0.35, 0.65]) { c.beginPath(); c.arc(W * u, H * 0.45, 14, 0, 7); c.fill(); } }), roughness: 0.4 }), 0, 0.09, 0.009, g); ph.rotation.x = -0.15; ph.userData.noInk = true; return g; }
function evidenceBox(p, x, y, z, ry, seed = 1, lid = true) { const g = grp(p, x, y, z, ry), cb = std('#d2a868', { roughness: 0.8 }); box(0.4, 0.28, 0.32, cb, 0, 0.14, 0, g, 0.008);
  if (lid) box(0.415, 0.06, 0.335, std('#c89a5a', { roughness: 0.8 }), 0, 0.27, 0, g, 0.008);
  const t = canvasTex(400, 280, (c, W, H) => { c.fillStyle = '#d2a868'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,80,30,.18)'; for (let i = 0; i < 300; i++) c.fillRect((i * 97) % W, (i * 53) % H, 3, 2);
    c.fillStyle = '#5a3a1a'; c.beginPath(); c.ellipse(W / 2, 44, 46, 14, 0, 0, 7); c.fill(); c.fillStyle = '#fbfaf4'; c.fillRect(44, 96, W - 88, 150); c.strokeStyle = '#c4282a'; c.lineWidth = 8; c.strokeRect(54, 106, W - 108, 76);
    c.fillStyle = '#c4282a'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, 'EVIDENCE', W - 140, 58); c.fillText('EVIDENCE', W / 2, 146); c.fillStyle = '#3a3a48'; c.fillRect(64, 198, 150 + (seed * 37) % 80, 8); c.fillRect(64, 218, 90 + (seed * 53) % 120, 8); });
  noInk(plane(0.38, 0.266, std('#ffffff', { map: t, roughness: 0.8 }), 0, 0.135, 0.161, g)); return g; }
function binders(p, x, y, z, ry, n = 5, seed = 2) { const g = grp(p, x, y, z, ry), r = rng(seed); let u = 0; for (let i = 0; i < n; i++) { const w = 0.05 + r() * 0.03, c = ['#1e3a8a', '#e8453a', '#2ab0e0', '#ffd23a', '#3cb84a', '#ffffff'][Math.floor(r() * 6)];
  box(w, 0.3, 0.26, std(c, { roughness: 0.45 }), u + w / 2, 0.15, 0, g, 0.006); noInk(box(w * 0.7, 0.08, 0.005, std('#ffffff'), u + w / 2, 0.2, 0.131, g, 0)); u += w + 0.004; } return g; }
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
function standFlag(p, x, z, tex, h = 2.3, ry = 0) { const g = grp(p, x, 0, z, ry); const brass = std('#d8a83a', { metalness: 0.7, roughness: 0.3 }); cyl(0.2, 0.25, 0.1, brass, 0, 0.05, 0, g); cyl(0.022, 0.022, h, brass, 0, h / 2, 0, g, 8);
  const ea = grp(g, 0, h + 0.1, 0); sph(0.05, brass, 0, -0.04, 0, ea, 10, 8); for (const s of [-1, 1]) { const w = box(0.14, 0.07, 0.02, brass, s * 0.07, 0.03, 0, ea, 0.01); w.rotation.z = s * 0.5; }
  const fg = new THREE.PlaneGeometry(0.95, 1.4, 12, 8); const pp = fg.attributes.position; for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) + 0.475, v = pp.getY(i); pp.setZ(i, Math.sin(u * 9) * 0.06 * u); pp.setX(i, pp.getX(i) * (0.55 + 0.45 * (v + 0.7) / 1.4)); } fg.computeVertexNormals();
  const f = add(new THREE.Mesh(fg, std('#ffffff', { map: tex, side: THREE.DoubleSide, roughness: 0.85 })), 0.3, h - 0.8, 0, g); f.rotation.z = -0.08;
  for (let i = 0; i < 12; i++) noInk(cyl(0.008, 0.008, 0.06, std('#e8c058', { metalness: 0.6, roughness: 0.3 }), 0.3 - 0.27 + i * 0.05, h - 1.53, 0.02, g, 4)); ink(g, 0.006); return g; }
// a tall LA palm: curved ringed trunk, a crown of drooping fronds (alpha-cut leaflets) and a few dead brown fronds
function palm(p, x, y0, z, ht = 8, seed = 1) { const g = grp(p, x, y0, z), r = rng(seed), lean = (r() - 0.5) * 1.2, leanZ = (r() - 0.5) * 0.8;
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(lean * t * t, ht * t, leanZ * t * t)); }
  const ringT = canvasTex(512, 64, (c, W, H) => { c.fillStyle = '#9a8068'; c.fillRect(0, 0, W, H); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? '#7a6250' : '#b09a82'; c.fillRect(i * 8, 0, 3, H); } }); ringT.wrapS = ringT.wrapT = THREE.RepeatWrapping;
  add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.17, 10), std('#ffffff', { map: ringT, roughness: 0.9 })), 0, 0, 0, g);
  const top = pts[8], C = grp(g, top.x, top.y, top.z); sph(0.2, std('#7a6a3a', { roughness: 0.9 }), 0, -0.2, 0, C, 10, 8).scale.set(1, 1.3, 1);
  const frondT = (col, dead) => { const t = canvasTex(512, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = shade(col, 0.7); c.lineWidth = 5; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke();
    for (let i = 0; i < 46; i++) { const u = i / 46, L = (H / 2 - 4) * Math.sin(Math.min(1, (u + 0.08)) * Math.PI) ** 0.6; c.strokeStyle = i % 3 ? col : shade(col, 1.15); c.lineWidth = 6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(u * W, H / 2); c.lineTo(u * W + 22, H / 2 + s * L); c.stroke(); } } }); return t; };
  const mats = ['#2f9a3e', '#3cae48', '#26843a'].map(c => new THREE.MeshStandardMaterial({ map: frondT(c), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 })), dead = new THREE.MeshStandardMaterial({ map: frondT('#b08a4a'), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
  const n = 15; for (let i = 0; i < n + 4; i++) { const isDead = i >= n, L = isDead ? 1.8 : 2.4 + r() * 0.7, geo = new THREE.PlaneGeometry(L, 0.75, 14, 1); geo.translate(L / 2, 0, 0); geo.rotateX(-Math.PI / 2);
    const pa = geo.attributes.position; for (let k = 0; k < pa.count; k++) { const u = pa.getX(k) / L; pa.setY(k, pa.getY(k) + (isDead ? -1.4 * u : 0.5 * u - 1.3 * u * u)); pa.setZ(k, pa.getZ(k) * (1 - 0.3 * u) + Math.abs(pa.getZ(k)) * 0.5 * (isDead ? 0 : 1)); } geo.computeVertexNormals();
    const f = new THREE.Mesh(geo, isDead ? dead : mats[i % 3]); f.userData.noInk = true; f.castShadow = false; const a = i / n * Math.PI * 2 + r() * 0.3; f.rotation.set(0, a, isDead ? -0.9 : (r() - 0.3) * 0.5); f.position.y = isDead ? -0.3 : 0; C.add(f); }
  return g; }

// ===================================================================================================================
// THE FBI ROOM. x -5..5, z -4..4, ceiling 3. Window wall x = -5, glass partition x = +5 (door z 2.2..3.2), hero z = -4.
// ===================================================================================================================
export function buildFBI(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'fbi'; const U = g.userData, Ht = 3.0;
  const T = { floor: carpetTileTex(), back: plasterTex({ base: '#2f63c4', seed: 702 }), side: plasterTex({ base: '#e0e7f0', seed: 703 }), ceil: ceilTex(), vinyl: vinylTex(), corr: plasterTex({ base: '#f6efe2', seed: 704 }) };
  const oak = texM(K.planks(THREE, { base: '#e0a868', n: 6, seed: 710, nails: false, butt: false }), { roughness: 0.42 }), walnut = texM(K.planks(THREE, { base: '#8a5432', n: 5, seed: 711, nails: false, butt: false }), { roughness: 0.45 });
  const white = std('#f6f7f9', { roughness: 0.4 }), alu = std('#c8ced8', { metalness: 0.7, roughness: 0.3 }), dalu = std('#4a5260', { metalness: 0.5, roughness: 0.35 }), blk = std('#1c1e26', { roughness: 0.45 }), navy = std('#1c2e6a', { roughness: 0.5 }), gold = std('#e0b04a', { metalness: 0.75, roughness: 0.28 });
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.12, depthWrite: false });

  // ---- shell (left wall has the window opening y 0.9..2.6, z -3.5..3.5)
  tbox(10.4, 0.2, 8.4, T.floor, 2, 0, -0.1, 0, g, { roughness: 0.95 });
  tbox(10.4, Ht + 0.2, 0.2, T.back, 2.4, 0, Ht / 2, -4.1, g); tbox(10.4, Ht + 0.2, 0.2, T.side, 2.4, 0, Ht / 2, 4.1, g);
  for (const [z0, z1, y0, y1] of [[-4.2, 4.2, -0.1, 0.9], [-4.2, 4.2, 2.6, Ht + 0.1], [-4.2, -3.5, 0.9, 2.6], [3.5, 4.2, 0.9, 2.6]]) tbox(0.2, y1 - y0, z1 - z0, T.side, 2.4, -5.1, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(10.4, 0.2, 8.4, T.ceil, 1.2, 0, Ht + 0.1, 0, g, { roughness: 1 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // rubber skirting
  const sk = std('#2a2e3a', { roughness: 0.6 }); box(10, 0.1, 0.02, sk, 0, 0.05, -3.99, g, 0.004); box(10, 0.1, 0.02, sk, 0, 0.05, 3.99, g, 0.004); box(0.02, 0.1, 8, sk, -4.99, 0.05, 0, g, 0.004);
  // ---- ceiling: LED panels on the 0.6 m grid, return-air vents, sprinkler heads, a smoke detector
  for (const x of [-3.3, -0.9, 0.9, 3.3]) for (const z of [-2.7, -0.3, 2.1]) { box(0.6, 0.03, 0.6, white, x, Ht - 0.015, z, g, 0.004).userData.noInk = true; noInk(box(0.56, 0.01, 0.56, glowMat('#f4f8ff', 1.15), x, Ht - 0.03, z, g, 0)).castShadow = false; }
  const ventT = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#e8ecf0'; c.fillRect(0, 0, W, H); c.fillStyle = '#9aa2b0'; for (let i = 0; i < 9; i++) c.fillRect(12, 12 + i * 12, W - 24, 6); });
  for (const [x, z] of [[-2.1, 0.9], [2.1, -1.5], [2.1, 3.3], [-3.3, -1.5]]) { const v = plane(0.58, 0.58, std('#ffffff', { map: ventT, roughness: 0.6 }), x, Ht - 0.004, z, g); v.rotation.x = Math.PI / 2; v.userData.noInk = true; }
  for (const [x, z] of [[-1.5, -1.5], [1.5, 0.9], [-1.5, 3.3], [4.2, -1.5], [-4.2, 0.9]]) { cyl(0.025, 0.025, 0.02, alu, x, Ht - 0.01, z, g, 10).userData.noInk = true; cyl(0.006, 0.006, 0.04, alu, x, Ht - 0.04, z, g, 6).userData.noInk = true; }
  cyl(0.07, 0.07, 0.04, white, 0, Ht - 0.02, 0.9, g, 18);

  // ---- RIBBON WINDOW (x = -5): dark aluminium mullions every 1.4 m, a sill, roller shades rolled near the top
  const WF = grp(g, -5, 0, 0); for (let i = 0; i <= 5; i++) box(0.12, 1.72, 0.08, dalu, 0, 1.75, -3.5 + i * 1.4, WF, 0.01);
  box(0.16, 0.08, 7.1, dalu, 0, 0.92, 0, WF, 0.01); box(0.16, 0.08, 7.1, dalu, 0, 2.58, 0, WF, 0.01); box(0.32, 0.04, 7.2, white, 0.12, 0.9, 0, WF, 0.01);
  plane(7, 1.7, glass, 0, 1.75, 0, WF, Math.PI / 2).castShadow = false;
  for (let i = 0; i < 5; i++) { const z = -2.8 + i * 1.4, d = [0.18, 0.12, 0.3, 0.16, 0.22][i]; box(0.04, d, 1.3, std('#f4f2ec', { roughness: 0.9 }), 0.1, 2.52 - d / 2, z, WF, 0.006); box(0.05, 0.025, 1.3, dalu, 0.1, 2.52 - d, z, WF, 0.006); }
  snakePlant(g, -4.88, -2.0, 0.7, '#ffffff', 721, 0.92); snakePlant(g, -4.88, 2.4, 0.6, '#e8643a', 722, 0.92);
  // outside: a terrace ledge, palms rising from the street 6 m below, then the painted LA view
  const OUT = grp(g); box(1.2, 0.2, 8.4, std('#d8d2c6', { roughness: 0.8 }), -5.8, -0.2, 0, OUT, 0.01);
  box(30, 0.2, 40, std('#9ac86a', { roughness: 1 }), -20, -6.1, 0, OUT, 0).userData.noInk = true;
  for (const [x, z, h, s] of [[-8.5, -2.6, 8.0, 1], [-10.5, 1.6, 8.9, 2], [-14, -0.6, 9.8, 3], [-9.2, 5.2, 7.6, 4], [-12.5, -5.5, 9.0, 5], [-17, 3.5, 10.5, 6]]) palm(OUT, x, -6, z, h, s);
  const la = liveScreen(60, 26, 3072, 1331, (x, W, H) => drawLA(x, W, H, 5)); la.mesh.material.toneMapped = true; la.mesh.position.set(-28, 4, 0); la.mesh.rotation.y = Math.PI / 2; g.add(la.mesh); U.windowBg = la;

  // ---- GLASS PARTITION (x = +5) with a door at z 2.2..3.2; corridor beyond (x 5..8)
  const PF = grp(g, 5, 0, 0); box(0.1, 0.06, 8, dalu, 0, 0.03, 0, PF, 0.008); box(0.1, 0.08, 8, dalu, 0, 2.68, 0, PF, 0.008); tbox(0.16, 0.3, 8.4, T.side, 2.4, 5, 2.87, 0, g).userData.noInk = true;
  for (const z of [-4, -2.8, -1.6, -0.4, 0.8, 2.0, 2.2, 3.2, 4]) box(0.08, 2.64, 0.05, dalu, 0, 1.36, z, PF, 0.006);
  for (const [z0, z1] of [[-4, 2.0], [3.2, 4]]) plane(z1 - z0, 2.6, glass, 0, 1.34, (z0 + z1) / 2, PF, Math.PI / 2).castShadow = false;
  const frost = canvasTex(1024, 64, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(245,250,255,.85)'; c.fillRect(0, 22, W, 22); c.fillStyle = 'rgba(245,250,255,.7)'; for (let i = 0; i < 128; i++) { c.beginPath(); c.arc(i * 8 + 4, 12, 2.6, 0, 7); c.arc(i * 8 + 4, 54, 2.6, 0, 7); c.fill(); } }); frost.wrapS = THREE.RepeatWrapping; frost.repeat.set(4, 1);
  const frostM = new THREE.MeshStandardMaterial({ map: frost, transparent: true, roughness: 0.6, depthWrite: false }); plane(6, 0.3, frostM, -0.006, 1.25, -1.0, PF, -Math.PI / 2).userData.noInk = true; plane(0.8, 0.3, frostM, -0.006, 1.25, 3.6, PF, -Math.PI / 2).userData.noInk = true;
  { const D = grp(g, 5, 0, 2.2); U.door = D; U.doorOpen = 1.35; box(0.05, 2.6, 0.06, dalu, 0, 1.34, 0.03, D, 0.006); box(0.05, 2.6, 0.06, dalu, 0, 1.34, 0.97, D, 0.006); box(0.05, 0.08, 1.0, dalu, 0, 0.06, 0.5, D, 0.006); box(0.05, 0.08, 1.0, dalu, 0, 2.6, 0.5, D, 0.006);
    plane(0.94, 2.5, glass, 0, 1.34, 0.5, D, Math.PI / 2).castShadow = false; plane(0.9, 0.3, frostM, -0.03, 1.25, 0.5, D, -Math.PI / 2).userData.noInk = true;
    for (const s of [-1, 1]) cyl(0.014, 0.014, 0.9, alu, s * 0.07, 1.1, 0.85, D, 8); for (const s of [-1, 1]) for (const y of [0.7, 1.5]) { const b = box(0.07, 0.02, 0.02, alu, s * 0.035, y, 0.85, D, 0.004); } }
  tbox(3.2, 0.2, 8.4, T.vinyl, 2, 6.6, -0.1, 0, g, { roughness: 0.3 }).userData.noInk = true; tbox(0.2, Ht + 0.2, 8.4, T.corr, 2.4, 8.3, Ht / 2, 0, g).userData.noInk = true;
  tbox(3.2, 0.2, 8.4, T.ceil, 1.2, 6.6, Ht + 0.1, 0, g, { roughness: 1 }).userData.noInk = true; box(0.02, 0.16, 8.4, std('#2f63c4', { roughness: 0.5 }), 8.19, 1.0, 0, g, 0).userData.noInk = true;
  for (const [z, c] of [[-2.6, '#ff8a2a'], [-0.2, '#2ab0e0'], [1.4, '#3cb84a']]) { const F = grp(g, 8.18, 1.65, z, -Math.PI / 2); box(0.9, 0.62, 0.03, blk, 0, 0, 0, F, 0.006); noInk(plane(0.82, 0.54, std('#ffffff', { map: canvasTex(328, 216, (c2, W, H) => { c2.fillStyle = c; c2.fillRect(0, 0, W, H); c2.fillStyle = '#ffffff'; c2.beginPath(); c2.arc(W * 0.3, H * 0.5, 50, 0, 7); c2.fill(); c2.fillRect(W * 0.52, H * 0.35, W * 0.36, 16); c2.fillRect(W * 0.52, H * 0.55, W * 0.26, 12); }), roughness: 0.5 }), 0, 0, 0.017, F)); }
  { const DD = grp(g, 8.18, 0, 3.3, -Math.PI / 2); box(1.0, 2.2, 0.06, std('#2f63c4', { roughness: 0.4 }), 0, 1.1, 0, DD, 0.01); cyl(0.025, 0.025, 0.14, alu, 0.38, 1.05, 0.06, DD, 8).rotation.x = Math.PI / 2; }
  leafyPlant(g, 7.6, -3.4, 0.95, '#ffffff', 731, '#3aa84a');
  for (const z of [-2.0, 1.0]) { noInk(box(0.6, 0.02, 0.6, glowMat('#f4f8ff', 1.4), 6.6, Ht - 0.02, z, g, 0)).castShadow = false; }

  // ---- HERO: THE EVIDENCE WALL (z = -4). Aluminium frame 3.4 x 1.95, cork 3.3 x 1.85, mappable board 2.6 x 1.5 centred.
  const BY = 1.55; const EW = grp(g, 0, BY, -4);
  box(3.4, 1.95, 0.05, alu, 0, 0, 0.025, EW, 0.012); const corkT = canvasTex(1024, 574, (x, W, H) => corkBg(x, W, H, 9));
  noInk(box(3.3, 1.85, 0.03, std('#ffffff', { map: corkT, roughness: 0.95 }), 0, 0, 0.045, EW, 0.004));
  const board = liveScreen(2.6, 1.5, 2048, 1182, drawBoard, true); board.mesh.position.set(0, 0, 0.0615); EW.add(board.mesh); U.board = board;
  // margins: pinned polaroids, sticky notes and index cards with red string from pin to pin, plus a marker ledge
  { const mk = (w, h, draw, x, y, rz, col) => { const c = grp(EW, x, y, 0.064); c.rotation.z = rz; noInk(plane(w, h, std('#ffffff', { map: canvasTex(Math.round(w * 600), Math.round(h * 600), draw), roughness: 0.85 }), 0, 0, 0.001, c)).receiveShadow = true;
      const pn = sph(0.016, std(col, { roughness: 0.3 }), 0, h / 2 - 0.03, 0.012, c, 10, 8); pn.userData.noInk = true; c.updateMatrix(); return new THREE.Vector3(0, h / 2 - 0.03, 0.02).applyMatrix4(c.matrix); };
    const pol = (kind) => (x, W, H) => { x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, H); photo(kind)(x, W, H); };
    const note = (bg, t) => (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(0, 0, W, H * 0.12); x.fillStyle = '#1e2a6a'; fitText(x, t, W * 0.86, H * 0.22); x.textAlign = 'center'; x.fillText(t, W / 2, H * 0.45); x.textAlign = 'left'; x.fillStyle = '#3a3a48'; x.fillRect(W * 0.12, H * 0.62, W * 0.7, H * 0.05); x.fillRect(W * 0.12, H * 0.76, W * 0.5, H * 0.05); };
    const P = [mk(0.24, 0.29, pol('phone'), -1.49, 0.55, 0.08, '#e8302a'), mk(0.22, 0.17, note('#fff59a', 'MODEM'), -1.5, 0.12, -0.06, '#2a6ad8'), mk(0.24, 0.29, pol('laptop'), -1.48, -0.4, -0.05, '#e8302a'),
      mk(0.24, 0.29, pol('face'), 1.49, 0.5, -0.07, '#e8302a'), mk(0.22, 0.17, note('#ffb8d8', 'ALIAS?'), 1.5, 0.08, 0.07, '#ffd23a'), mk(0.22, 0.17, note('#bfe8ff', 'TRACE'), 1.49, -0.42, -0.04, '#e8302a')];
    const strM = std('#d4141a', { roughness: 0.6 }); for (const [a, b] of [[0, 1], [1, 2], [3, 4], [4, 5]]) { const A = P[a], B = P[b], mid = A.clone().add(B).multiplyScalar(0.5); mid.y -= 0.04; mid.z += 0.004;
      const tb = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, mid, B), 12, 0.0035, 5), strM), 0, 0, 0, EW); tb.userData.noInk = true; tb.castShadow = false; }
    box(3.2, 0.04, 0.1, alu, 0, -1.0, 0.07, EW, 0.008); for (let i = 0; i < 5; i++) { const m = cyl(0.011, 0.011, 0.13, std(['#1a1a22', '#e8302a', '#2a6ad8', '#3cb84a', '#1a1a22'][i], { roughness: 0.4 }), -0.6 + i * 0.07, -0.965, 0.08, EW, 8); m.rotation.z = Math.PI / 2; }
    box(0.14, 0.04, 0.06, std('#2a3a6a'), 0.5, -0.96, 0.08, EW, 0.01); box(0.13, 0.012, 0.055, std('#e8e8e8'), 0.5, -0.986, 0.08, EW, 0.004);
    // header sign above the board
    noInk(plane(2.4, 0.3, std('#ffffff', { map: canvasTex(2048, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, 'SLOT MACHINE CHEATS  ·  CASE BOARD', W * 0.95, 150); x.fillText('SLOT MACHINE CHEATS  ·  CASE BOARD', W / 2, H / 2); }), transparent: true, roughness: 0.5 }), 0, 1.17, 0.01, EW));
    // ceiling track with three spotlights aimed at the board
    box(3.4, 0.04, 0.06, blk, 0, Ht - 0.03 - BY, 1.25, EW, 0.01); for (const sx of [-1.1, 0, 1.1]) { const sp = grp(EW, sx, Ht - 0.06 - BY, 1.25); cyl(0.012, 0.012, 0.1, blk, 0, -0.05, 0, sp, 6); const hd = cyl(0.05, 0.065, 0.16, blk, 0, -0.13, -0.03, sp, 14); hd.rotation.x = -0.7; noInk(cyl(0.045, 0.045, 0.005, glowMat('#fff2d8', 2.2), 0, -0.19, -0.09, sp, 14)).rotation.x = -0.7; } }

  // ---- seal, nameplate lettering and flags (left of the board)
  { const S = grp(g, -3.25, 1.95, -4); cyl(0.6, 0.6, 0.05, gold, 0, 0, 0.025, S, 40).rotation.x = Math.PI / 2; const st = document.createElement('canvas'); st.width = st.height = 1024; drawSeal(st.getContext('2d'), 1024, 1024);
    const sT = new THREE.CanvasTexture(st); sT.colorSpace = THREE.SRGBColorSpace; sT.anisotropy = 8; noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.575, 64), std('#ffffff', { map: sT, roughness: 0.45, metalness: 0.1 })), 0, 0, 0.0515, S));
    const rim = add(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.025, 8, 48), gold), 0, 0, 0.05, S); rim.userData.noInk = true;
    noInk(plane(1.8, 0.4, std('#ffffff', { map: canvasTex(1800, 400, (x, W, H) => { x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; fitText(x, 'ST. LOUIS', W * 0.9, 150); x.fillText('ST. LOUIS', W / 2, H * 0.32); x.fillStyle = '#f2d27a'; fitText(x, 'FIELD OFFICE', W * 0.6, 110, 700); x.fillText('FIELD OFFICE', W / 2, H * 0.76); }), transparent: true, roughness: 0.5 }), 0, -0.86, 0.01, S)); }
  standFlag(g, -4.4, -3.6, usFlag(), 2.3, -0.95); standFlag(g, -2.15, -3.6, navyFlag(), 2.3, -1.22);
  evidenceBox(g, -1.92, 0, -3.62, 0.1, 3); evidenceBox(g, -1.92, 0.33, -3.62, -0.05, 4, true);

  // ---- WALL TV over a walnut credenza (right of the board)
  { const TV = grp(g, 3.2, 1.78, -4); box(1.68, 0.98, 0.06, blk, 0, 0, 0.04, TV, 0.012); box(0.5, 0.3, 0.05, dalu, 0, 0, 0.01, TV, 0.01); const tv = liveScreen(1.6, 0.9, 1600, 900, drawTV); tv.mesh.position.set(0, 0, 0.0715); TV.add(tv.mesh); U.tv = tv;
    noInk(box(0.06, 0.012, 0.01, glowMat('#3aff8a', 1.2), 0.75, -0.475, 0.07, TV, 0)).castShadow = false; }
  { const CR = grp(g, 3.2, 0, -3.72); box(1.9, 0.68, 0.46, walnut, 0, 0.38, 0, CR, 0.015); box(1.94, 0.035, 0.5, walnut, 0, 0.735, 0, CR, 0.01); for (const s of [-1, 1]) box(0.04, 0.06, 0.4, blk, s * 0.85, 0.03, 0, CR, 0.006);
    for (let i = 0; i < 4; i++) { box(0.44, 0.6, 0.012, std(['#2f63c4', '#f4f2ec', '#f4f2ec', '#2f63c4'][i], { roughness: 0.45 }), -0.705 + i * 0.47, 0.39, 0.232, CR, 0.006); box(0.012, 0.16, 0.02, alu, -0.705 + i * 0.47 + (i % 2 ? -0.18 : 0.18), 0.5, 0.245, CR, 0.004); }
    evidenceBox(CR, -0.62, 0.753, 0.02, 0.05, 5); evidenceBox(CR, -0.6, 1.083, 0.0, -0.08, 6); binders(CR, -0.15, 0.753, -0.02, 0, 6, 7);
    // coffee station: a drip machine with a glass jug, mugs
    { const CM = grp(CR, 0.6, 0.753, -0.02); box(0.24, 0.34, 0.26, blk, 0, 0.17, 0, CM, 0.02); box(0.24, 0.05, 0.3, blk, 0, 0.36, 0.02, CM, 0.015); box(0.2, 0.02, 0.2, std('#2a2c34', { metalness: 0.5 }), 0, 0.01, 0.06, CM, 0.006);
      cyl(0.075, 0.065, 0.14, std('#6a3a1a', { roughness: 0.2 }), 0, 0.09, 0.07, CM, 16); cyl(0.08, 0.08, 0.03, blk, 0, 0.175, 0.07, CM, 16); noInk(box(0.02, 0.01, 0.005, glowMat('#ff4a2a', 1.6), 0.08, 0.28, 0.131, CM, 0)).castShadow = false; }
    mug(CR, 0.85, 0.753, 0.1, '#e8453a'); mug(CR, 0.88, 0.753, -0.08, '#ffffff', 1.2); }
  leafyPlant(g, 4.55, -3.55, 0.95, '#e8643a', 741, '#3aa84a');

  // ---- AGENT DESKS (x = +-2.0, z = -1.2): oak top 1.6 x 0.8 (top y 0.75), white panel legs, navy modesty panel,
  //      a drawer pedestal; main monitor + side monitor; agents sit at local z +0.7 facing -z
  const deskSet = (sx, main) => { const D = grp(g, sx * 2.0, 0, -1.2); box(1.6, 0.035, 0.8, oak, 0, 0.7325, 0, D, 0.01);
    for (const s of [-1, 1]) { box(0.05, 0.715, 0.7, white, s * 0.76, 0.3575, 0, D, 0.008); box(0.07, 0.03, 0.74, white, s * 0.76, 0.015, 0, D, 0.008); }
    box(1.45, 0.42, 0.02, navy, 0, 0.48, -0.36, D, 0.006);
    const pdx = -sx * 0.52; box(0.4, 0.6, 0.55, white, pdx, 0.3, -0.08, D, 0.012); for (let i = 0; i < 3; i++) { box(0.38, 0.17, 0.012, std(i === 0 ? '#2f63c4' : '#eef0f4', { roughness: 0.4 }), pdx, 0.48 - i * 0.19, 0.2, D, 0.006); box(0.14, 0.015, 0.02, alu, pdx, 0.53 - i * 0.19, 0.212, D, 0.004); }
    const m = -sx, scr = liveScreen(0.6, 0.35, 1280, 746, main ? drawRecords : (x, W, H) => { drawRecords(x, W, H); x.fillStyle = 'rgba(40,120,220,.12)'; x.fillRect(0, 0, W, H); });
    monitor(D, 0, 0.75, -0.22, 0, 0.6, 0.35, scr); monitor(D, -0.56 * m, 0.75, -0.12, 0.55 * m, 0.48, 0.28, uiTex(main ? 'sheet' : 'map', sx > 0 ? 3 : 4));
    keyboard(D, 0, 0.75, 0.14); papers(D, -0.5 * m, 0.75, 0.22, -0.2 * m, 5, main ? 1 : 2); deskPhone(D, 0.45 * m, 0.75, -0.28, -0.3 * m);
    mug(D, 0.64 * m, 0.75, 0.25, main ? '#2f63c4' : '#ffd23a', main ? 0 : 2.0); paperCup(D, -0.72 * m, 0.75, 0.26, main ? '#b87a3a' : '#2a6ad8');
    if (main) photoFrame(D, 0.72 * m, 0.75, -0.02, -0.4 * m); else papers(D, 0.3 * m, 0.75, -0.02, 0.5, 2, 3);
    // a desk lamp (warm accent) and a pen cup
    { const LA = grp(D, 0.7 * m, 0.75, -0.3); cyl(0.07, 0.08, 0.02, std('#ff8a2a', { roughness: 0.4 }), 0, 0.01, 0, LA, 16); const arm = cyl(0.01, 0.01, 0.42, std('#ff8a2a', { roughness: 0.4 }), 0.05 * m, 0.21, 0, LA, 8); arm.rotation.z = -m * 0.25;
      const hd = cyl(0.03, 0.075, 0.12, std('#ff8a2a', { roughness: 0.4 }), -m * 0.0, 0.43, 0.02, LA, 16); hd.rotation.z = m * 0.7; noInk(cyl(0.06, 0.06, 0.004, glowMat('#fff0c8', 2.0), -m * 0.035, 0.395, 0.02, LA, 14)).rotation.z = m * 0.7; }
    { const pc = cyl(0.035, 0.035, 0.1, std('#1c2e6a'), 0.48 * m, 0.8, 0.04, D, 14); for (let i = 0; i < 4; i++) { const pn = cyl(0.005, 0.005, 0.15, std(['#e8302a', '#2a6ad8', '#1a1a22', '#ffd23a'][i]), 0.48 * m + (i - 1.5) * 0.012, 0.88, 0.04 + (i % 2) * 0.01, D, 6); pn.rotation.z = (i - 1.5) * 0.12; } }
    taskChair(g, sx * 2.0, -0.42, Math.PI + sx * 0.08, main ? '#2a4ab0' : '#e8643a');
    return scr; };
  U.screen = deskSet(-1, true); U.screenB = deskSet(1, false);
  // monitor glow on the seated agents' faces
  pointLight(set, '#bfe0ff', 0.22, 1.1, -2.0, 1.1, -1.2, g, 'fixed'); pointLight(set, '#bfe0ff', 0.2, 1.1, 2.0, 1.1, -1.2, g, 'fixed');

  // ---- FRONT WALL (z = +4): whiteboard, filing cabinets, printer, water cooler, clock; huddle table
  { const WB = grp(g, -1.0, 1.5, 4, Math.PI); box(2.1, 1.15, 0.04, alu, 0, 0, 0.02, WB, 0.01);
    noInk(plane(2.02, 1.07, std('#ffffff', { map: canvasTex(2020, 1070, (x, W, H) => { x.fillStyle = '#fbfcfe'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(120,140,170,.08)'; x.fillRect(0, 0, W, H * 0.3);
      x.lineCap = 'round'; x.lineJoin = 'round'; const mk = (c, w) => { x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w; };
      mk('#1e3a8a', 10); x.font = '700 92px Poppins'; x.fillText('HOW DOES HE VANISH?', 70, 130); x.beginPath(); x.moveTo(70, 160); x.lineTo(1080, 156); x.stroke();
      const nodes = [[260, 400, 'CALL', '#e8302a'], [260, 700, 'TRACE', '#e8302a'], [800, 550, 'PHONE CO', '#1e3a8a'], [1350, 400, 'DENVER?', '#1e8a4a'], [1350, 760, 'SEATTLE?', '#1e8a4a'], [1760, 580, '???', '#e8302a']];
      for (const [px, py, t, c] of nodes) { mk(c, 9); x.font = '700 70px Poppins'; const w = x.measureText(t).width; x.beginPath(); x.ellipse(px, py, w / 2 + 50, 70, 0, 0, 7); x.stroke(); x.fillText(t, px - w / 2, py + 24); }
      mk('#2a2a34', 7); for (const [a, b] of [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [0, 5]]) { const A = nodes[a], B = nodes[b], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, sx0 = A[0] + ux * 190, sy0 = A[1] + uy * 90, ex = B[0] - ux * 190, ey = B[1] - uy * 90;
        x.beginPath(); x.moveTo(sx0, sy0); x.lineTo(ex, ey); x.stroke(); x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - ux * 34 - uy * 20, ey - uy * 34 + ux * 20); x.moveTo(ex, ey); x.lineTo(ex - ux * 34 + uy * 20, ey - uy * 34 - ux * 20); x.stroke(); }
      mk('#e8302a', 9); x.font = '700 64px Poppins'; x.fillText('REROUTES HIS CALLS', 1000, 990); x.beginPath(); x.moveTo(980, 1010); x.lineTo(1900, 1006); x.stroke(); }), roughness: 0.25 }), 0, 0, 0.042, WB));
    box(1.6, 0.03, 0.07, alu, 0, -0.6, 0.06, WB, 0.006); for (let i = 0; i < 3; i++) { const m = cyl(0.011, 0.011, 0.13, std(['#1e3a8a', '#e8302a', '#1e8a4a'][i], { roughness: 0.4 }), -0.4 + i * 0.08, -0.57, 0.07, WB, 8); m.rotation.z = Math.PI / 2; } box(0.14, 0.04, 0.06, std('#2a3a6a'), 0.4, -0.565, 0.07, WB, 0.01); }
  { const ck = grp(g, -1.0, 2.6, 3.985, Math.PI); cyl(0.17, 0.17, 0.04, std('#1c2e6a', { roughness: 0.4 }), 0, 0, 0, ck, 32).rotation.x = Math.PI / 2;
    noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.145, 32), std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a22'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(W / 2 + Math.sin(a) * 104 - 4, H / 2 - Math.cos(a) * 104 - 10, 8, 20); }
      x.lineCap = 'round'; x.strokeStyle = '#1a1a22'; x.lineWidth = 12; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 60 * Math.sin(2.3 / 12 * 6.283), H / 2 - 60 * Math.cos(2.3 / 12 * 6.283)); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 90 * Math.sin(0.45 * 6.283), H / 2 - 90 * Math.cos(0.45 * 6.283)); x.stroke(); }), roughness: 0.4 })), 0, 0, 0.021, ck)); }
  for (let i = 0; i < 3; i++) { const FC = grp(g, 1.05 + i * 0.5, 0, 3.68, Math.PI), c = ['#2f63c4', '#d6dae2', '#d6dae2'][i]; box(0.47, 1.32, 0.6, std(c, { roughness: 0.4, metalness: 0.2 }), 0, 0.66, 0, FC, 0.01);
    for (let k = 0; k < 4; k++) { box(0.43, 0.29, 0.012, std(shade(c, 1.06), { roughness: 0.35, metalness: 0.2 }), 0, 0.18 + k * 0.32, 0.302, FC, 0.006); box(0.14, 0.02, 0.025, alu, 0, 0.26 + k * 0.32, 0.31, FC, 0.006); noInk(box(0.08, 0.035, 0.004, std('#fbfaf4'), 0, 0.3 + k * 0.32, 0.31, FC, 0)); } }
  binders(g, 0.85, 1.32, 3.7, Math.PI, 5, 9); evidenceBox(g, 1.55, 1.32, 3.7, Math.PI + 0.06, 8); snakePlant(g, 2.08, 3.7, 0.75, '#ffd23a', 751, 1.32);
  // PRINTER on a low cabinet at (3.7, 3.55), feeding a page out of its front slot (faces -z)
  { const PC = grp(g, 3.7, 0, 3.55, Math.PI); box(0.66, 0.62, 0.5, std('#e8ecf2', { roughness: 0.45 }), 0, 0.31, 0, PC, 0.012); box(0.62, 0.012, 0.012, alu, 0, 0.45, 0.25, PC, 0);
    for (let i = 0; i < 3; i++) papers(PC, -0.16 + i * 0.05, 0.62 + i * 0.002, -0.02 - i * 0.03, 0.05, 1, i);
    const PR = grp(PC, 0.12, 0.62, 0.0), lg = std('#dfe3ea', { roughness: 0.4 }), dg = std('#4a4e5a', { roughness: 0.4 });
    box(0.46, 0.2, 0.42, lg, 0, 0.1, 0, PR, 0.02); box(0.44, 0.07, 0.2, lg, 0, 0.235, -0.1, PR, 0.015); box(0.46, 0.08, 0.42, std('#c8ccd6', { roughness: 0.4 }), 0, 0.31, 0, PR, 0.02); box(0.44, 0.03, 0.4, dg, 0, 0.365, 0, PR, 0.012);
    box(0.4, 0.06, 0.06, dg, 0, 0.23, 0.17, PR, 0.006); box(0.16, 0.05, 0.08, dg, 0.13, 0.34, 0.2, PR, 0.01); noInk(box(0.08, 0.004, 0.04, glowMat('#7ad0ff', 1.2), 0.1, 0.367, 0.215, PR, 0)).castShadow = false; noInk(box(0.012, 0.004, 0.012, glowMat('#3aff6a', 2.0), 0.19, 0.367, 0.215, PR, 0)).castShadow = false;
    box(0.4, 0.008, 0.012, std('#3a3e48'), 0, 0.06, 0.212, PR, 0); box(0.4, 0.008, 0.012, std('#3a3e48'), 0, 0.13, 0.212, PR, 0);
    for (let i = 0; i < 4; i++) { const s = box(0.21, 0.003, 0.29, std('#fbfbf6', { roughness: 0.85 }), 0, 0.205 + i * 0.004, 0.0 + i * 0.006, PR, 0); s.userData.noInk = true; }
    const PS = grp(PR, 0, 0.215, 0.2); PS.rotation.x = -0.18; U.printerSheet = PS; U.printerSheetLocal = { z0: 0.0, z1: 0.18 };
    const st = plane(0.21, 0.297, std('#ffffff', { map: canvasTex(210, 297, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.save(); x.translate(10, 10); photo('wanted')(x, W - 20, H * 0.75); x.restore(); }), roughness: 0.8, side: THREE.DoubleSide }), 0, 0.002, 0.14, PS); st.rotation.x = -Math.PI / 2; st.rotation.z = Math.PI; st.userData.noInk = true; st.castShadow = true; U.printerSheetMesh = st; }
  { const WC = grp(g, -3.35, 0, 3.66); box(0.34, 0.92, 0.34, white, 0, 0.46, 0, WC, 0.03); box(0.2, 0.08, 0.04, std('#2a2c34'), 0, 0.74, 0.175, WC, 0.01); for (const [s, c] of [[-1, '#3a8ae8'], [1, '#e8302a']]) box(0.04, 0.05, 0.04, std(c, { roughness: 0.3 }), s * 0.06, 0.8, 0.19, WC, 0.01);
    cyl(0.16, 0.16, 0.42, std('#7ac8ff', { roughness: 0.08, metalness: 0.1, emissive: '#2a6aa8', emissiveIntensity: 0.15 }), 0, 1.15, 0, WC, 24); cyl(0.06, 0.16, 0.08, std('#7ac8ff', { roughness: 0.08 }), 0, 0.96, 0, WC, 24); cyl(0.04, 0.04, 0.04, std('#2a6ad8'), 0, 1.38, 0, WC, 12);
    for (let i = 0; i < 3; i++) cyl(0.03, 0.022, 0.08, std('#fbfaf4', { roughness: 0.5 }), 0.24, 0.96 + i * 0.008, 0.0, WC, 12); }
  leafyPlant(g, -4.45, 3.45, 1.05, '#2f63c4', 761, '#3aa84a');
  // posters on the front wall either side of the whiteboard
  // front wall: a MOST WANTED poster (generic cartoon face) and a February 1995 calendar (days crossed off to the 15th)
  { const PO = grp(g, -3.2, 1.85, 3.985, Math.PI); box(0.66, 0.86, 0.03, blk, 0, 0, 0, PO, 0.008); U.wantedPoster = PO;
    noInk(plane(0.6, 0.8, std('#ffffff', { map: canvasTex(360, 480, (c, W, H) => { c.fillStyle = '#f4e8c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#d4141a'; c.fillRect(0, 0, W, 86); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, 'MOST WANTED', W * 0.9, 60); c.fillText('MOST WANTED', W / 2, 46);
      c.save(); c.translate(40, 100); photo('wanted')(c, W - 80, 300); c.restore(); c.fillStyle = '#1a1a22'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, 'SLOT MACHINE CHEAT', W * 0.86, 30); c.fillText('SLOT MACHINE CHEAT', W / 2, 336); c.fillStyle = '#5a5040'; for (let i = 0; i < 4; i++) c.fillRect(40, 372 + i * 22, (W - 80) * (0.9 - i * 0.15), 9); }), roughness: 0.5 }), 0, 0, 0.017, PO)); }
  { const PO = grp(g, 0.75, 1.85, 3.985, Math.PI); box(0.66, 0.86, 0.03, blk, 0, 0, 0, PO, 0.008); U.calendar = PO;
    noInk(plane(0.6, 0.8, std('#ffffff', { map: canvasTex(360, 480, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f63c4'; c.fillRect(0, 0, W, 150); c.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(50 + i * 65, 80 + (i % 2) * 20, 16 + (i % 3) * 6, 0, 7); c.fill(); }
      c.fillStyle = '#1e2a6a'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, 'DECEMBER 2014', W * 0.86, 40); c.fillText('DECEMBER 2014', W / 2, 186); const cw = (W - 30) / 7;
      'SMTWTFS'.split('').forEach((d, i) => { c.fillStyle = '#5a6478'; c.font = '700 20px Poppins'; c.fillText(d, 15 + cw * (i + 0.5), 222); });
      for (let d = 1; d <= 28; d++) { const k = d + 2, col = k % 7, row = Math.floor(k / 7), cx = 15 + cw * (col + 0.5), cy = 256 + row * 46; c.fillStyle = '#1a1a22'; c.font = '700 22px Poppins'; c.fillText(String(d), cx, cy);
        if (d < 15) { c.strokeStyle = '#d4141a'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx - 14, cy - 14); c.lineTo(cx + 14, cy + 14); c.moveTo(cx + 14, cy - 14); c.lineTo(cx - 14, cy + 14); c.stroke(); } if (d === 15) { c.strokeStyle = '#d4141a'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 20, 0, 7); c.stroke(); } } }), roughness: 0.5 }), 0, 0, 0.017, PO)); }
  // huddle table (round, white top) with two chairs, a laptop and coffee
  { const HT = grp(g, -2.0, 0, 1.7); cyl(0.55, 0.55, 0.035, oak, 0, 0.735, 0, HT, 40); cyl(0.05, 0.05, 0.7, white, 0, 0.37, 0, HT, 12); cyl(0.3, 0.32, 0.03, white, 0, 0.015, 0, HT, 24);
    papers(HT, 0.15, 0.753, -0.1, 0.6, 3, 2); paperCup(HT, -0.2, 0.753, 0.15); paperCup(HT, 0.3, 0.753, 0.22, '#3cb84a');
    { const LP = grp(HT, -0.15, 0.753, -0.12, 0.4), sil = std('#c8ccd6', { metalness: 0.7, roughness: 0.3 }); box(0.33, 0.015, 0.23, sil, 0, 0.0075, 0, LP, 0.005); const lid = grp(LP, 0, 0.015, -0.115); lid.rotation.x = -0.35; box(0.33, 0.23, 0.008, sil, 0, 0.115, 0, lid, 0.004); noInk(plane(0.3, 0.2, new THREE.MeshBasicMaterial({ map: uiTex('chat', 6), toneMapped: false }), 0, 0.115, 0.005, lid)); }
    taskChair(g, -2.75, 1.55, Math.PI / 2 + 0.2, '#3cb84a'); taskChair(g, -1.35, 2.35, Math.PI * 0.8, '#2a4ab0'); }

  // ---- lights: cool daylight fill from the panels, warm sun through the window, warm spot wash on the board
  pointLight(set, '#eef4ff', 1.3, 9, 0, 1.85, 0.4, g, 'fixed'); pointLight(set, '#e8f0ff', 0.9, 6, -2.6, 1.85, -2.0, g, 'fixed'); pointLight(set, '#e8f0ff', 0.9, 6, 2.6, 1.85, -2.0, g, 'fixed'); pointLight(set, '#eef4ff', 0.9, 6, 0, 1.85, 2.6, g, 'fixed');
  pointLight(set, '#ffe8c4', 1.1, 5, -4.2, 1.8, 0, g, 'fixed'); pointLight(set, '#ffe2b0', 0.75, 2.2, 0, 2.5, -3.45, g, 'lamp');
  pointLight(set, '#ffeccc', 0.45, 1.4, -2.7, 1.2, -1.45, g, 'lamp'); pointLight(set, '#ffeccc', 0.45, 1.4, 2.7, 1.2, -1.45, g, 'lamp');   // desk lamps
  pointLight(set, '#f4f8ff', 1.0, 6, 6.6, 2.1, 0, g, 'fixed');   // corridor
  ink(g, 0.009); la.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  const P = Math.PI;
  U.anchors = { seatH: 0.48, agentSeats: [[-2.0, 0.48, -0.42, P], [2.0, 0.48, -0.42, P]], agentFloors: [[-2.0, 0, -0.42, P], [2.0, 0, -0.42, P]], deskTops: [[-2.0, 0.75, -1.2], [2.0, 0.75, -1.2]],
    boardStand: [[-0.8, 0, -2.9, P], [0.8, 0, -2.9, P], [0, 0, -2.7, P]], boardStandCam: [[-0.8, 0, -2.95, 0], [0.8, 0, -2.95, 0], [0, 0, -2.75, 0]],
    boardCentre: [0, BY, -3.935], boardSize: [2.6, 1.5], screenPos: wp(U.screen.mesh), screenBPos: wp(U.screenB.mesh), tvPos: wp(U.tv.mesh),
    printer: [3.62, 0, 2.95, 0], printerSlot: wp(U.printerSheet), door: [4.4, 0, 2.7, -P / 2], doorOutside: [6.2, 0, 2.7, -P / 2], doorHinge: [5, 0, 2.2],
    window: [-4.6, 0, 0, -P / 2], whiteboard: [-1.0, 0, 3.3, 0], cooler: [-3.35, 0, 3.05, 0], huddleSeats: [[-2.75, 0.48, 1.55, P / 2 + 0.2], [-1.35, 0.48, 2.35, P * 0.8]],
    extras: [[-3.5, 0, 0.6, 2.2], [3.4, 0, 0.8, -1.9], [0.2, 0, 1.6, -2.8], [6.4, 0, -1.2, 0], [-3.9, 0, -2.4, -P / 2]] };
  U.cams = {
    wide: { p: [2.7, 1.85, 3.3], l: [-0.9, 1.05, -2.6], fov: 64 },
    board: { p: [0.0, 1.5, 0.35], l: [0.0, 1.38, -4.0], fov: 56 },
    boardClose: { p: [0.0, 1.58, -1.75], l: [0.0, 1.55, -3.94], fov: 50 },
    screen: { p: [-1.55, 1.36, 0.12], l: [-2.0, 1.06, -1.42], fov: 48 },
    agentFace: { p: [-1.6, 1.26, -1.5], l: [-2.0, 1.12, -0.42], fov: 62 },
    tv: { p: [3.2, 1.62, 0.3], l: [3.2, 1.72, -3.93], fov: 46 },
  };
  return g; }
