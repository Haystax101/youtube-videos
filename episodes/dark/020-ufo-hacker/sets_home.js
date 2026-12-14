// Set for dark story 020 "UFO hacker" (reskinned from 015's home office; 007 sticky family): Gary McKinnon's upstairs
// computer room in his girlfriend's aunt's terraced house in north London, 2001-2002, in the evening but staged BRIGHT
// (warm lamps, a purple-orange dusk sky). Room x -4..4, z -3.5..3.5, ceiling 2.9 m (white, a plaster rosette and an
// orange drum pendant); square-block honey parquet; a red Persian-style rug. A deep green feature wall at z = -3.5 with a
// big white window (x -1.5..1.5, y 0.85..2.5) over London terraced roofs (3D for parallax: slate roofs, brick fronts with
// lit windows, chimney stacks with orange pots) and a painted dusk skyline (a gothic clock tower, a big observation wheel,
// stars, a crescent moon); crimson velvet curtains, a ribbed radiator, a little brass telescope on the sill.
// HERO desk centred (0, 0, -1.6), top y 0.75: a chunky beige CRT monitor (hero screen) on a beige desktop PC case, a
// beige keyboard and mouse, a black laptop, an anglepoise lamp, mugs, a pen cup, piles of printouts (grainy saucer photos),
// a UFO magazine, a stack of floppy disks, a "UFO FILES" ring binder, and a toy flying saucer on top of the monitor.
// He sits on a LOW-backed task chair at (0, 0, -0.8) facing -z (ry = PI). A desktop LASER PRINTER on a cabinet at
// (1.3, 0.75, -1.62) faces +z and feeds a printed page into its front tray. Walls: duck-egg blue wallpaper on x = +-4 and
// z = +3.5; a bookcase of astronomy and space books with a toy saucer and a globe (-x wall) under an alien poster; a
// filing cabinet, a MARCH 2002 calendar and a "THE TRUTH IS HIDDEN" saucer poster (back wall); a conspiracy cork board
// with red string, a dial-up modem and CD-ROMs (+x wall); a sofa under a space print, a CRT TV, a floor lamp and a coat
// stand by the door (z = +3.5 wall, door x 2.45..3.35 with a small hallway behind).
// Builder adds one child Group to `set`; userData: screen, laptop, sheet, printerSheet, printOut, door, doorOpen,
//   windowBg, anchors, cams.
//   screen / laptop / sheet / windowBg = { canvas, ctx, tex, mesh, draw }: draw on ctx, then set tex.needsUpdate = true.
//   screen: hero monitor 0.62 x 0.38 m facing +z, centre about (0, 1.15, -1.8), canvas 1280 x 784 (unlit, toneMapped off).
//   laptop: 0.3 x 0.19 lid screen on the desk's left, canvas 600 x 380 (unlit).
//   sheet: the printer's page, A4 0.21 x 0.297, canvas 840 x 1188 (lit); default drawPrintout(x, W, H) (export, takes
//     { title, ring }). drawInvoice (015) and drawMagazine are exported too. windowBg default drawLondon (alias drawVilnius).
//   printerSheet: Group holding the sheet; U.printOut(k): k 0 = inside the printer (hidden) .. 1 = lying in the tray.
//   door: Group hinged at (2.45, 0, 3.5), leaf toward +x; U.doorOpen(k): k 0 shut .. 1 = 92 degrees open into the room.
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
function plasterTex({ base = '#eef2f6', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(60,60,100)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// duck-egg blue wallpaper: soft stripes and a small cream-and-teal diamond-and-dot motif (one 0.6 m repeat)
function wallpaperTex({ base = '#a6d2d4', seed = 31 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(240,255,250,.35)'; x.fillRect(i * 64 + 26, 0, 12, H); x.fillStyle = 'rgba(30,90,110,.12)'; x.fillRect(i * 64 + 2, 0, 3, H); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 128 + (j % 2 ? 64 : 0), cy = j * 128 + 64; x.fillStyle = '#2a8a9a'; x.beginPath(); x.moveTo(cx, cy - 22); x.lineTo(cx + 13, cy); x.lineTo(cx, cy + 22); x.lineTo(cx - 13, cy); x.closePath(); x.fill();
      x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill(); for (const [dx, dy] of [[0, -36], [0, 36], [-24, 0], [24, 0]]) { x.fillStyle = '#e8805a'; x.beginPath(); x.arc(cx + dx, cy + dy, 3.5, 0, 7); x.fill(); }
      hx.fillStyle = '#9a9a9a'; hx.beginPath(); hx.moveTo(cx, cy - 22); hx.lineTo(cx + 13, cy); hx.lineTo(cx, cy + 22); hx.lineTo(cx - 13, cy); hx.fill(); }
    K.blotch(x, W, H, r, 30, ['rgb(40,100,110)', 'rgb(255,255,255)'], 0.015, 0.035, 20, 70); }, { strength: 0.6 });
}
// square-block parquet: 4 x 4 blocks of 0.4 m per 1.6 m repeat, four honey-oak strips per block, alternate blocks turned
function parquetTex({ seed = 21 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, W, H) => { const r = rng(seed), s = W / 4, n = 4, sw = s / n;
    const C = ['#dc9c58', '#cf8c48', '#e6ae6c', '#c4803e', '#d89450', '#e8a660'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * s, Y = j * s, vert = (i + j) % 2;
      for (let k = 0; k < n; k++) { const rx = vert ? X + k * sw : X, ry = vert ? Y : Y + k * sw, rw = vert ? sw : s, rh = vert ? s : sw;
        x.fillStyle = C[Math.floor(r() * C.length)]; x.fillRect(rx, ry, rw, rh);
        for (let q = 0; q < 8; q++) { x.strokeStyle = `rgba(${r() < 0.55 ? '120,60,20' : '255,226,180'},${0.1 + r() * 0.14})`; x.lineWidth = 1 + r() * 1.6; x.beginPath();
          if (vert) { const gx = rx + 4 + r() * (sw - 8); x.moveTo(gx, ry); x.bezierCurveTo(gx + (r() - 0.5) * 9, ry + rh * 0.3, gx + (r() - 0.5) * 9, ry + rh * 0.7, gx + (r() - 0.5) * 6, ry + rh); }
          else { const gy = ry + 4 + r() * (sw - 8); x.moveTo(rx, gy); x.bezierCurveTo(rx + rw * 0.3, gy + (r() - 0.5) * 9, rx + rw * 0.7, gy + (r() - 0.5) * 9, rx + rw, gy + (r() - 0.5) * 6); } x.stroke(); }
        x.fillStyle = 'rgba(255,240,210,.16)'; if (vert) x.fillRect(rx + 3, ry, 4, rh); else x.fillRect(rx, ry + 3, rw, 4);
        x.strokeStyle = 'rgba(80,38,10,.6)'; x.lineWidth = 2.5; x.strokeRect(rx + 1, ry + 1, rw - 2, rh - 2);
        hx.fillStyle = '#303030'; if (vert) hx.fillRect(rx, ry, 3, rh); else hx.fillRect(rx, ry, rw, 3); }
      hx.fillStyle = '#101010'; hx.fillRect(X, Y, s, 4); hx.fillRect(X, Y, 4, s); } }, { strength: 1.0 });
}
function ceilTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(77); x.fillStyle = '#fbf6ec'; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 30, ['rgb(200,190,170)', 'rgb(255,255,255)'], 0.02, 0.05, 30, 80);
  for (let i = 0; i < 2000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.1)`; hx.fillRect(r() * W, r() * H, 3, 3); } }, { strength: 0.5 }); }

// ---------------- painted backdrop: London rooftops at dusk from an upstairs back window ----------------
// Curved backdrop (radius 32, 34 m tall, centred y 3, 160 degrees around -z): eye level (y 1.4) at v = 0.547; the window
// shows about v 0.17 .. 0.74 of the central third. Generic skyline: terraced roofs with chimney pots, a distant gothic
// clock tower and a big observation wheel, a purple-orange sky with a few stars (no logos, no text: the map is mirrored).
export function drawLondon(x, W, H, seed = 7) { const r = rng(seed), hz = H * 0.547;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#141a52'); g.addColorStop(0.2, '#2a2a78'); g.addColorStop(0.42, '#6a3c9e'); g.addColorStop(0.62, '#c8549a');
  g.addColorStop(0.8, '#ff7a5a'); g.addColorStop(0.93, '#ffa850'); g.addColorStop(1, '#ffd27a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // warm afterglow low in the sky, centred where the sun went down
  const sg = x.createRadialGradient(W * 0.46, hz, 10, W * 0.46, hz, W * 0.32); sg.addColorStop(0, 'rgba(255,226,150,.85)'); sg.addColorStop(0.35, 'rgba(255,160,90,.35)'); sg.addColorStop(1, 'rgba(255,140,90,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, hz + 40);
  // stars (upper sky) with a few bright ones, and a thin crescent moon
  for (let i = 0; i < 260; i++) { const sx = r() * W, sy = H * (0.03 + Math.pow(r(), 1.6) * 0.3), b = r(); x.fillStyle = `rgba(255,250,235,${0.45 + b * 0.55})`; x.beginPath(); x.arc(sx, sy, 1.4 + b * 2.4, 0, 7); x.fill();
    if (b > 0.93) { x.strokeStyle = 'rgba(255,250,235,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(sx - 9, sy); x.lineTo(sx + 9, sy); x.moveTo(sx, sy - 9); x.lineTo(sx, sy + 9); x.stroke(); } }
  { const mx = W * 0.58, my = H * 0.2, mr = 46; const mg = x.createRadialGradient(mx, my, 10, mx, my, mr * 3); mg.addColorStop(0, 'rgba(255,248,220,.35)'); mg.addColorStop(1, 'rgba(255,248,220,0)'); x.fillStyle = mg; x.beginPath(); x.arc(mx, my, mr * 3, 0, 7); x.fill();
    x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill(); x.fillStyle = '#3a2e88'; x.beginPath(); x.arc(mx + mr * 0.42, my - mr * 0.18, mr * 0.9, 0, 7); x.fill(); }
  // long thin dusk clouds lit pink and orange from below
  for (let i = 0; i < 12; i++) { const cx = r() * W, cy = H * (0.3 + r() * 0.17), s = 70 + r() * 110; for (let k = 0; k < 5; k++) { const yy = cy + (k % 2) * 6; x.fillStyle = k < 3 ? 'rgba(150,70,150,.55)' : 'rgba(255,150,120,.5)';
      x.beginPath(); x.ellipse(cx + (k - 2) * s * 0.9, yy, s * 1.3, s * 0.11, 0, 0, 7); x.fill(); } x.fillStyle = 'rgba(255,190,130,.55)'; x.beginPath(); x.ellipse(cx, cy + s * 0.12, s * 3.2, s * 0.05, 0, 0, 7); x.fill(); }
  // far city skyline in purple haze with tiny lit windows
  const far = (y0, col, lit, n, hmax) => { for (let i = 0; i < n; i++) { const u = r() * W, w = 40 + r() * 110, h = 20 + r() * hmax; x.fillStyle = col; x.fillRect(u, y0 - h, w, h + 200);
      if (r() < 0.3) { x.fillRect(u + w * 0.4, y0 - h - 30, 6, 30); } for (let k = 0; k < (w * h) / 900; k++) { if (r() < 0.55) continue; x.fillStyle = lit; x.fillRect(u + 4 + r() * (w - 10), y0 - h + 6 + r() * (h - 8), 5, 6); x.fillStyle = col; } } };
  far(hz - 6, '#8a5a9e', 'rgba(255,214,140,.7)', 70, 70); far(hz + 14, '#6a4a8e', 'rgba(255,214,140,.85)', 60, 50);
  // the observation wheel (right of centre in the painting): rim, spokes, a hub, little capsules, an A-frame leg
  { const cx = W * 0.64, cy = hz - 150, R = 170, ink = '#3a2a6a'; x.strokeStyle = ink; x.lineWidth = 10; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, R - 16, 0, 7); x.stroke();
    x.lineWidth = 2.5; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.stroke(); }
    for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2 + 0.05, px = cx + Math.cos(a) * (R + 12), py = cy + Math.sin(a) * (R + 12); x.fillStyle = ink; x.beginPath(); x.ellipse(px, py, 11, 8, a, 0, 7); x.fill(); x.fillStyle = 'rgba(255,230,170,.9)'; x.beginPath(); x.arc(px, py, 3.5, 0, 7); x.fill(); }
    x.fillStyle = ink; x.beginPath(); x.arc(cx, cy, 20, 0, 7); x.fill(); x.lineWidth = 12; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 110, hz + 20); x.moveTo(cx, cy); x.lineTo(cx + 40, hz + 20); x.stroke(); }
  // the gothic clock tower (left of centre): a tall shaft with panel lines, a glowing clock face, the belfry and a spire
  { const cx = W * 0.4, b = hz + 30, tw = 64, ink = '#3a2a62', lt = '#56407e';
    x.fillStyle = ink; x.fillRect(cx - tw / 2, b - 380, tw, 380); x.fillStyle = lt; x.fillRect(cx - tw / 2 + 6, b - 380, 14, 380);
    x.fillStyle = '#2a1e4a'; for (let k = 0; k < 9; k++) x.fillRect(cx - tw / 2 + 26 + (k % 3) * 12, b - 360 + Math.floor(k / 3) * 90, 5, 70);
    x.fillStyle = ink; x.fillRect(cx - tw / 2 - 10, b - 470, tw + 20, 96); x.fillStyle = lt; x.fillRect(cx - tw / 2 - 10, b - 470, 10, 96);
    const fg = x.createRadialGradient(cx, b - 422, 4, cx, b - 422, 80); fg.addColorStop(0, 'rgba(255,240,180,.8)'); fg.addColorStop(1, 'rgba(255,240,180,0)'); x.fillStyle = fg; x.beginPath(); x.arc(cx, b - 422, 80, 0, 7); x.fill();
    x.fillStyle = '#fff0b8'; x.beginPath(); x.arc(cx, b - 422, 32, 0, 7); x.fill(); x.strokeStyle = '#3a2a1a'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, b - 422); x.lineTo(cx, b - 446); x.moveTo(cx, b - 422); x.lineTo(cx + 16, b - 414); x.stroke();
    x.fillStyle = ink; x.fillRect(cx - tw / 2 - 4, b - 530, tw + 8, 60); x.fillStyle = 'rgba(255,214,140,.8)'; for (const dx of [-18, 0, 18]) x.fillRect(cx + dx - 4, b - 520, 8, 34);
    x.fillStyle = ink; x.beginPath(); x.moveTo(cx - tw / 2 - 8, b - 530); x.lineTo(cx, b - 680); x.lineTo(cx + tw / 2 + 8, b - 530); x.fill(); x.fillRect(cx - 3, b - 720, 6, 44);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * (tw / 2 + 4) - 7, b - 530); x.lineTo(cx + s * (tw / 2 + 4), b - 590); x.lineTo(cx + s * (tw / 2 + 4) + 7, b - 530); x.fill(); }
    // the long parliament-style roofline beside it (generic pinnacles)
    x.fillRect(cx + tw / 2, b - 150, 420, 200); for (let k = 0; k < 14; k++) { const px = cx + tw / 2 + 18 + k * 29; x.beginPath(); x.moveTo(px - 6, b - 150); x.lineTo(px, b - 186); x.lineTo(px + 6, b - 150); x.fill(); }
    x.fillStyle = 'rgba(255,214,140,.75)'; for (let k = 0; k < 26; k++) x.fillRect(cx + tw / 2 + 14 + k * 15.5, b - 120, 6, 20); }
  // rows of terraced houses: slate roofs catching the pink sky, brick fronts, chimney stacks with orange pots, aerials, lit windows
  const BR = ['#b8603e', '#c8784a', '#a85238', '#d0905a', '#b86a48'], SL = ['#4a4680', '#544c8a', '#3e3c74'];
  for (let row = 0; row < 6; row++) { const y0 = hz + 70 + row * row * 20 + row * 46, sc = 0.6 + row * 0.34; let u = -r() * 120 * sc; const dk = 1 - row * 0.05;
    while (u < W) { const n = 3 + Math.floor(r() * 4), hw = (54 + r() * 20) * sc, w = n * hw, fh = (70 + r() * 30) * sc, rh = (26 + r() * 16) * sc, top = y0 - fh, bc = BR[Math.floor(r() * BR.length)], sl = SL[Math.floor(r() * SL.length)];
      // brick front, white sills, lit or dark sash windows (two per house per floor)
      x.fillStyle = shade(bc, 0.82 * dk); x.fillRect(u, top, w + 2, H); x.fillStyle = shade(bc, dk); x.fillRect(u + 3 * sc, top, w - 3 * sc, H);
      for (let h = 0; h < n; h++) { const hx0 = u + h * hw; x.fillStyle = shade(bc, 0.7 * dk); x.fillRect(hx0, top, 2 * sc, H);
        for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) { const wx = hx0 + (0.18 + k * 0.42) * hw, wy = top + (14 + j * 36) * sc; if (wy > H) break; const on = r() < 0.42;
          x.fillStyle = on ? (r() < 0.5 ? '#ffd27a' : '#ffb85a') : '#3a3a6a'; x.fillRect(wx, wy, 13 * sc, 20 * sc); x.fillStyle = '#f4eee4'; x.fillRect(wx - 1.5 * sc, wy + 20 * sc, 16 * sc, 3 * sc); x.fillRect(wx + 5.5 * sc, wy, 2 * sc, 20 * sc); } }
      // slate roof (one long pitched run), a pink rim light on its ridge
      x.fillStyle = sl; x.beginPath(); x.moveTo(u - 4 * sc, top); x.lineTo(u + 10 * sc, top - rh); x.lineTo(u + w - 10 * sc, top - rh); x.lineTo(u + w + 4 * sc, top); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(30,26,70,.5)'; x.lineWidth = 1.5 * sc; for (let k = 1; k < 5; k++) { const yy = top - rh * k / 5; x.beginPath(); x.moveTo(u, yy); x.lineTo(u + w, yy); x.stroke(); }
      x.fillStyle = '#e88aa8'; x.fillRect(u + 10 * sc, top - rh - 2 * sc, w - 20 * sc, 3 * sc); x.fillStyle = '#f4eee4'; x.fillRect(u - 4 * sc, top - 2 * sc, w + 8 * sc, 4 * sc);
      // chimney stacks on the party walls, each with a row of orange pots
      for (let h = 1; h < n; h += 1 + Math.floor(r() * 2)) { const cx2 = u + h * hw - 9 * sc, ch = (22 + r() * 8) * sc, cw = 20 * sc; x.fillStyle = shade(bc, 0.88 * dk); x.fillRect(cx2, top - rh - ch, cw, ch + rh * 0.5);
        x.fillStyle = '#e8c0a8'; x.fillRect(cx2 - 2 * sc, top - rh - ch - 3 * sc, cw + 4 * sc, 4 * sc);
        for (let p = 0; p < 3; p++) { x.fillStyle = ['#e8743a', '#d8602a', '#f08a4a'][p]; x.fillRect(cx2 + (1.5 + p * 6) * sc, top - rh - ch - 10 * sc, 4.5 * sc, 8 * sc); }
        if (r() < 0.35) { x.strokeStyle = '#2a2650'; x.lineWidth = 1.6 * sc; x.beginPath(); x.moveTo(cx2 + cw / 2, top - rh - ch - 3 * sc); x.lineTo(cx2 + cw / 2, top - rh - ch - 26 * sc); for (let q = 0; q < 3; q++) { const yy = top - rh - ch - (12 + q * 5) * sc; x.moveTo(cx2 + cw / 2 - (8 - q * 2) * sc, yy); x.lineTo(cx2 + cw / 2 + (8 - q * 2) * sc, yy); } x.stroke(); } }
      u += w + (2 + r() * 10) * sc; } }
}
export const drawVilnius = drawLondon;   // old name kept so any page that imports it still works
// default hero monitor: an early-2000s desktop (teal wallpaper, grey taskbar, a bevelled grey window of UFO folders);
// the page redraws per frame
export function drawDesktop(x, W, H) { const k = W / 1280; x.fillStyle = '#1a8a8a'; x.fillRect(0, 0, W, H);
  const bevel = (X, Y, w, h, fill = '#c8c8c8') => { x.fillStyle = fill; x.fillRect(X, Y, w, h); x.fillStyle = '#ffffff'; x.fillRect(X, Y, w, 3 * k); x.fillRect(X, Y, 3 * k, h); x.fillStyle = '#5a5a5a'; x.fillRect(X, Y + h - 3 * k, w, 3 * k); x.fillRect(X + w - 3 * k, Y, 3 * k, h); };
  // desktop icons down the left
  for (let i = 0; i < 4; i++) { const y = (40 + i * 130) * k; x.fillStyle = ['#ffd23a', '#ffffff', '#ffd23a', '#7ad0ff'][i]; rr(x, 50 * k, y, 70 * k, 56 * k, 6 * k); x.fill(); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(50 * k, y + 50 * k, 70 * k, 6 * k);
    ctext(x, ['FILES', 'NOTES', 'PHOTOS', 'NET'][i], 85 * k, y + 82 * k, 120 * k, 22 * k, '#ffffff', 700); }
  // taskbar with a clock
  bevel(0, H - 56 * k, W, 56 * k); bevel(8 * k, H - 48 * k, 130 * k, 40 * k, '#d8d8d8'); ctext(x, 'MENU', 73 * k, H - 28 * k, 110 * k, 26 * k, '#1a1a1a');
  bevel(W - 150 * k, H - 48 * k, 142 * k, 40 * k, '#bcbcbc'); ctext(x, '23:14', W - 79 * k, H - 28 * k, 120 * k, 26 * k, '#1a1a1a', 700);
  bevel(160 * k, H - 48 * k, 300 * k, 40 * k, '#e4e4e4'); ctext(x, 'UFO FILES', 310 * k, H - 28 * k, 270 * k, 24 * k, '#1a1a1a', 700);
  // the window: navy title bar, a folder grid
  const X = 250 * k, Y = 60 * k, w = 900 * k, h = 600 * k; bevel(X, Y, w, h);
  const tg = x.createLinearGradient(X, 0, X + w, 0); tg.addColorStop(0, '#0a2a8a'); tg.addColorStop(1, '#3a7ae0'); x.fillStyle = tg; x.fillRect(X + 6 * k, Y + 6 * k, w - 12 * k, 46 * k);
  x.font = `800 ${28 * k}px Poppins`; x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.fillText('UFO FILES', X + 24 * k, Y + 30 * k); x.textBaseline = 'alphabetic';
  for (let i = 0; i < 3; i++) bevel(X + w - (50 + i * 42) * k, Y + 12 * k, 34 * k, 32 * k);
  x.fillStyle = '#ffffff'; x.fillRect(X + 12 * k, Y + 62 * k, w - 24 * k, h - 74 * k);
  const L = ['SIGHTINGS', 'PHOTOS', 'FREE ENERGY', 'NETWORKS', 'PASSWORDS', 'LEADS'];
  L.forEach((t, i) => { const cx = X + (150 + (i % 3) * 300) * k, cy = Y + (190 + Math.floor(i / 3) * 210) * k; x.fillStyle = '#e8b030'; rr(x, cx - 70 * k, cy - 46 * k, 60 * k, 20 * k, 4 * k); x.fill(); x.fillStyle = '#ffd23a'; rr(x, cx - 70 * k, cy - 34 * k, 140 * k, 96 * k, 6 * k); x.fill();
    ctext(x, t, cx, cy + 96 * k, 270 * k, 30 * k, '#1a1a28', 700); }); }
function drawMail(x, W, H) { x.fillStyle = '#f2f4f8'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a6ad8'; x.fillRect(0, 0, W, 46); ctext(x, 'INBOX', 70, 24, 120, 26, '#ffffff');
  x.fillStyle = '#dfe4ee'; x.fillRect(0, 46, W * 0.26, H); for (let i = 0; i < 7; i++) { x.fillStyle = i === 0 ? '#2a6ad8' : '#aab4c8'; rr(x, 12, 62 + i * 40, W * 0.26 - 24, 26, 6); x.fill(); }
  for (let i = 0; i < 7; i++) { const y = 60 + i * 44; x.fillStyle = i === 1 ? '#fff2a8' : '#ffffff'; x.fillRect(W * 0.28, y, W * 0.7, 38); x.fillStyle = '#1a1a28'; x.fillRect(W * 0.3, y + 8, 110, 10); x.fillStyle = '#8a92a4'; x.fillRect(W * 0.3, y + 24, 200 + (i * 53) % 120, 7); x.fillStyle = i < 3 ? '#e8453a' : '#c8ccd6'; x.beginPath(); x.arc(W * 0.95, y + 19, 6, 0, 7); x.fill(); } }
// a printed page from the web (A4 portrait): a header, lines of text and a grainy photo of a saucer-shaped light in a
// night sky with a red ring round it (used for the printer sheet and the printout piles); takes { title, ring }
export function drawPrintout(x, W, H, { title = 'SIGHTING REPORT', ring = true } = {}) { const k = W / 840, r = rng(17);
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a28'; fitText(x, title, W * 0.8, 64 * k); x.fillText(title, 70 * k, 130 * k); x.fillStyle = '#1a1a28'; x.fillRect(70 * k, 156 * k, W - 140 * k, 5 * k);
  x.fillStyle = '#8a8e9a'; for (let i = 0; i < 4; i++) x.fillRect(70 * k, (200 + i * 34) * k, (W - 140 * k) * (i === 3 ? 0.55 : 1), 12 * k);
  // the photo: dark blue night, trees, a glowing disc
  const PX = 70 * k, PY = 360 * k, PW = W - 140 * k, PH = 460 * k; const pg = x.createLinearGradient(0, PY, 0, PY + PH); pg.addColorStop(0, '#0e1838'); pg.addColorStop(1, '#2a3a6a'); x.fillStyle = pg; x.fillRect(PX, PY, PW, PH);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.12})`; x.fillRect(PX + r() * PW, PY + r() * PH, 3 * k, 3 * k); }
  x.fillStyle = '#0a0e1c'; for (let i = 0; i < 9; i++) { const tx = PX + (i + 0.5) * PW / 9, th = (60 + r() * 80) * k; x.beginPath(); x.moveTo(tx - 50 * k, PY + PH); x.lineTo(tx, PY + PH - th); x.lineTo(tx + 50 * k, PY + PH); x.fill(); }
  const cx = PX + PW * 0.58, cy = PY + PH * 0.36; const gl = x.createRadialGradient(cx, cy, 4, cx, cy, 120 * k); gl.addColorStop(0, 'rgba(220,255,230,.9)'); gl.addColorStop(1, 'rgba(160,255,200,0)'); x.fillStyle = gl; x.beginPath(); x.arc(cx, cy, 120 * k, 0, 7); x.fill();
  x.fillStyle = '#dff4e8'; x.beginPath(); x.ellipse(cx, cy, 70 * k, 18 * k, -0.08, 0, 7); x.fill(); x.fillStyle = '#bfe8d0'; x.beginPath(); x.ellipse(cx, cy - 12 * k, 30 * k, 16 * k, -0.08, Math.PI, 0); x.fill();
  if (ring) { x.strokeStyle = '#e8261c'; x.lineWidth = 9 * k; x.beginPath(); x.ellipse(cx, cy, 130 * k, 80 * k, -0.1, 0, 7); x.stroke(); x.font = `800 ${46 * k}px Poppins`; x.fillStyle = '#e8261c'; x.fillText('?!', cx + 120 * k, cy - 80 * k); }
  x.fillStyle = '#8a8e9a'; for (let i = 0; i < 8; i++) x.fillRect(70 * k, (880 + i * 34) * k, (W - 140 * k) * (i % 3 === 2 ? 0.6 : 1), 12 * k); }
// a UFO magazine cover (portrait): masthead, a big saucer over a dark field with a beam of light, cover lines
export function drawMagazine(x, W, H) { const k = W / 420; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a1a5a'); g.addColorStop(0.65, '#5a2a8a'); g.addColorStop(1, '#1a1030'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ffd21e'; x.fillRect(0, 0, W, 96 * k); ctext(x, 'SAUCER WATCH', W / 2, 52 * k, W * 0.9, 64 * k, '#c4101a');
  const r = rng(3); for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(r() * W, 110 * k + r() * H * 0.4, 1.2 + r() * 2, 0, 7); x.fill(); }
  const cx = W / 2, cy = 250 * k; x.fillStyle = 'rgba(160,255,190,.35)'; x.beginPath(); x.moveTo(cx - 40 * k, cy + 20 * k); x.lineTo(cx + 40 * k, cy + 20 * k); x.lineTo(cx + 150 * k, H - 90 * k); x.lineTo(cx - 150 * k, H - 90 * k); x.fill();
  x.fillStyle = '#c8ccd8'; x.beginPath(); x.ellipse(cx, cy, 150 * k, 36 * k, 0, 0, 7); x.fill(); x.fillStyle = '#e8ecf4'; x.beginPath(); x.ellipse(cx, cy - 6 * k, 150 * k, 18 * k, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#9ae8ff'; x.beginPath(); x.ellipse(cx, cy - 18 * k, 60 * k, 44 * k, 0, Math.PI, 0); x.fill(); for (let i = 0; i < 7; i++) { x.fillStyle = ['#ffd21e', '#3aff8a', '#ff4a6a'][i % 3]; x.beginPath(); x.arc(cx - 110 * k + i * 36 * k, cy + 14 * k, 7 * k, 0, 7); x.fill(); }
  x.fillStyle = '#0a1a0e'; x.fillRect(0, H - 110 * k, W, 110 * k); x.fillStyle = '#ffffff'; rr(x, 20 * k, H - 96 * k, W - 40 * k, 76 * k, 10 * k); x.fill(); ctext(x, 'THEY ARE HIDING IT', W / 2, H - 58 * k, W * 0.82, 40 * k, '#c4101a'); }
// a framed poster: a flying saucer beaming a cone of light down onto a field at night, big headline
function drawSaucerPoster(x, W, H, head = 'THE TRUTH IS HIDDEN', sub = 'KEEP WATCHING THE SKIES') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1450'); g.addColorStop(0.6, '#3a2a8a'); g.addColorStop(1, '#0a2a2a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = rng(9); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; x.beginPath(); x.arc(r() * W, r() * H * 0.6, 1 + r() * 2.2, 0, 7); x.fill(); }
  const cx = W * 0.5, cy = H * 0.36, s = W / 512; const bm = x.createLinearGradient(0, cy, 0, H * 0.86); bm.addColorStop(0, 'rgba(150,255,170,.75)'); bm.addColorStop(1, 'rgba(150,255,170,.15)'); x.fillStyle = bm; x.beginPath(); x.moveTo(cx - 40 * s, cy + 14 * s); x.lineTo(cx + 40 * s, cy + 14 * s); x.lineTo(cx + 150 * s, H * 0.86); x.lineTo(cx - 150 * s, H * 0.86); x.fill();
  x.fillStyle = '#1a6a2a'; x.fillRect(0, H * 0.82, W, H); x.fillStyle = '#2a8a3a'; x.beginPath(); x.moveTo(0, H * 0.84); x.quadraticCurveTo(W * 0.5, H * 0.79, W, H * 0.84); x.lineTo(W, H); x.lineTo(0, H); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx - 40 * s, H * 0.86, 8 * s, 14 * s, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + 30 * s, H * 0.87, 10 * s, 6 * s, 0, 0, 7); x.fill();   // a cow-ish dot and a hay bale glint
  x.fillStyle = '#b8c0d0'; x.beginPath(); x.ellipse(cx, cy, 130 * s, 30 * s, 0, 0, 7); x.fill(); x.fillStyle = '#e4e8f0'; x.beginPath(); x.ellipse(cx, cy - 6 * s, 130 * s, 14 * s, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#8ae8ff'; x.beginPath(); x.ellipse(cx, cy - 14 * s, 52 * s, 40 * s, 0, Math.PI, 0); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(cx - 18 * s, cy - 34 * s, 12 * s, 7 * s, -0.5, 0, 7); x.fill();
  for (let i = 0; i < 7; i++) { x.fillStyle = ['#ffd21e', '#3aff8a', '#ff4a6a'][i % 3]; x.beginPath(); x.arc(cx - 96 * s + i * 32 * s, cy + 12 * s, 6 * s, 0, 7); x.fill(); }
  ctext(x, head, W / 2, H * 0.09, W * 0.9, H * 0.1, '#ffd21e'); ctext(x, sub, W / 2, H * 0.94, W * 0.86, H * 0.05, '#ffffff', 700); }
// an alien-head poster: a big green head with huge black eyes on a purple starburst
function drawAlienPoster(x, W, H) { const cx = W / 2, cy = H * 0.5, s = Math.min(W, H) / 512; const g = x.createRadialGradient(cx, cy, 10, cx, cy, W * 0.7); g.addColorStop(0, '#c85af0'); g.addColorStop(1, '#2a1260'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * W, cy + Math.sin(a) * W); x.lineTo(cx + Math.cos(a + 0.12) * W, cy + Math.sin(a + 0.12) * W); x.fill(); }
  x.fillStyle = '#5ae86a'; x.beginPath(); x.moveTo(cx, cy - 150 * s); x.bezierCurveTo(cx + 150 * s, cy - 150 * s, cx + 130 * s, cy + 40 * s, cx, cy + 150 * s); x.bezierCurveTo(cx - 130 * s, cy + 40 * s, cx - 150 * s, cy - 150 * s, cx, cy - 150 * s); x.fill();
  x.fillStyle = '#3ab84a'; x.beginPath(); x.ellipse(cx + 30 * s, cy + 40 * s, 50 * s, 80 * s, 0.3, 0, 7); x.globalAlpha = 0.4; x.fill(); x.globalAlpha = 1;
  for (const sx of [-1, 1]) { x.save(); x.translate(cx + sx * 52 * s, cy - 10 * s); x.rotate(sx * 0.55); x.fillStyle = '#0a0a14'; x.beginPath(); x.ellipse(0, 0, 44 * s, 22 * s, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.ellipse(-12 * s, -6 * s, 10 * s, 5 * s, 0, 0, 7); x.fill(); x.restore(); }
  x.strokeStyle = '#1a6a2a'; x.lineWidth = 5 * s; x.beginPath(); x.moveTo(cx - 14 * s, cy + 92 * s); x.quadraticCurveTo(cx, cy + 98 * s, cx + 14 * s, cy + 92 * s); x.stroke();
  ctext(x, 'LOOK UP', W / 2, H * 0.1, W * 0.8, H * 0.12, '#ffd21e'); ctext(x, 'THEY ARE ALREADY HERE', W / 2, H * 0.92, W * 0.86, H * 0.06, '#ffffff', 700); }
// the forged invoice (A4 portrait): logo block, INVOICE, a line-item table, a total box and a red round company stamp
export function drawInvoice(x, W, H, { company = 'QUANTA COMPUTER INC.', amount = '', no = 'No. 2015-0417', stamp = true } = {}) { const k = W / 840;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#1e3a8a'; x.fillRect(0, 0, W, 22 * k);
  x.fillStyle = '#1e3a8a'; rr(x, 56 * k, 70 * k, 120 * k, 120 * k, 18 * k); x.fill(); ctext(x, company.trim()[0] || 'Q', 116 * k, 132 * k, 100 * k, 92 * k, '#ffffff');
  x.fillStyle = '#1e3a8a'; fitText(x, company, 560 * k, 46 * k); x.fillText(company, 200 * k, 118 * k); x.fillStyle = '#8a92a4'; for (let i = 0; i < 2; i++) x.fillRect(200 * k, (140 + i * 22) * k, (300 - i * 80) * k, 10 * k);
  ctext(x, 'INVOICE', W / 2, 290 * k, W * 0.8, 120 * k, '#d8261c'); ctext(x, no, W / 2, 370 * k, W * 0.6, 34 * k, '#3a3a48', 700);
  x.fillStyle = '#e8ecf4'; x.fillRect(56 * k, 430 * k, W - 112 * k, 52 * k); x.fillStyle = '#1e3a8a'; for (const [u, w] of [[0.1, 160], [0.6, 80], [0.8, 90]]) x.fillRect(W * u, 450 * k, w * k, 14 * k);
  for (let i = 0; i < 6; i++) { const y = (510 + i * 58) * k; x.fillStyle = '#3a3a48'; x.fillRect(W * 0.1, y, (220 + (i * 61) % 140) * k, 12 * k); x.fillRect(W * 0.6, y, 50 * k, 12 * k); x.fillRect(W * 0.8, y, 90 * k, 12 * k); x.fillStyle = '#d8dce4'; x.fillRect(56 * k, y + 30 * k, W - 112 * k, 2 * k); }
  x.strokeStyle = '#1e3a8a'; x.lineWidth = 6 * k; x.strokeRect(W * 0.46, 880 * k, W * 0.46, 120 * k); ctext(x, 'TOTAL DUE', W * 0.69, 912 * k, W * 0.4, 30 * k, '#1e3a8a');
  if (amount) ctext(x, amount, W * 0.69, 962 * k, W * 0.42, 56 * k, '#1a1a28'); else { x.fillStyle = '#1a1a28'; x.fillRect(W * 0.53, 948 * k, W * 0.32, 26 * k); }
  x.fillStyle = '#3a3a48'; for (let i = 0; i < 3; i++) x.fillRect(W * 0.08, (900 + i * 30) * k, (180 - i * 40) * k, 10 * k);
  if (stamp) { x.save(); x.translate(W * 0.25, 1060 * k); x.rotate(-0.2); x.globalAlpha = 0.85; x.strokeStyle = '#d8261c'; x.lineWidth = 8 * k; x.beginPath(); x.arc(0, 0, 80 * k, 0, 7); x.stroke(); x.lineWidth = 4 * k; x.beginPath(); x.arc(0, 0, 60 * k, 0, 7); x.stroke();
    x.fillStyle = '#d8261c'; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr2 = q % 2 ? 12 * k : 28 * k; x.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } x.fill(); ctext(x, 'PAID', 0, 42 * k, 80 * k, 22 * k, '#d8261c'); x.restore(); }
  x.fillStyle = '#1e3a8a'; x.fillRect(0, H - 14 * k, W, 14 * k); }
// a wall calendar month grid (MARCH 2002 under a ringed planet), days crossed off in red
function drawCalendar(x, W, H) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H * 0.45); g.addColorStop(0, '#141a5a'); g.addColorStop(1, '#6a3aa8'); x.fillStyle = g; x.fillRect(12, 12, W - 24, H * 0.45);
  { const r = rng(12); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,240,${0.5 + r() * 0.5})`; x.beginPath(); x.arc(14 + r() * (W - 28), 14 + r() * H * 0.43, 1 + r() * 1.8, 0, 7); x.fill(); } }
  { const cx = W * 0.6, cy = H * 0.22, R = 52; x.fillStyle = '#f2c07a'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.fillStyle = '#e0a058'; for (let k = 0; k < 3; k++) x.fillRect(cx - R, cy - 24 + k * 18, R * 2, 7);
    x.save(); x.beginPath(); x.rect(0, 0, W, H * 0.47); x.clip(); x.strokeStyle = '#fff0d0'; x.lineWidth = 8; x.beginPath(); x.ellipse(cx, cy, R * 1.8, R * 0.42, -0.25, 0, 7); x.stroke(); x.restore(); x.fillStyle = '#f2c07a'; x.beginPath(); x.arc(cx, cy, R, Math.PI * 1.05, Math.PI * 1.95); x.fill(); }
  ctext(x, 'MARCH 2002', W / 2, H * 0.52, W * 0.8, 40, '#c4282a');
  const gx = 18, gy = H * 0.58, cw = (W - 36) / 7, chh = (H * 0.4) / 5; x.strokeStyle = '#c8ccd6'; x.lineWidth = 2;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { x.strokeRect(gx + i * cw, gy + j * chh, cw, chh); const d = j * 7 + i - 3; if (d < 1 || d > 31) continue; x.fillStyle = i > 4 ? '#c4282a' : '#3a3a48'; x.font = '700 20px Poppins'; x.fillText(String(d), gx + i * cw + 6, gy + j * chh + 22);
    if (d < 17) { x.strokeStyle = '#d8261c'; x.lineWidth = 4; x.beginPath(); x.moveTo(gx + i * cw + 8, gy + j * chh + 8); x.lineTo(gx + (i + 1) * cw - 8, gy + (j + 1) * chh - 8); x.moveTo(gx + (i + 1) * cw - 8, gy + j * chh + 8); x.lineTo(gx + i * cw + 8, gy + (j + 1) * chh - 8); x.stroke(); x.strokeStyle = '#c8ccd6'; x.lineWidth = 2; }
    if (d === 19) { x.strokeStyle = '#2a6ad8'; x.lineWidth = 5; x.beginPath(); x.ellipse(gx + i * cw + cw / 2, gy + j * chh + chh / 2, cw * 0.45, chh * 0.42, 0, 0, 7); x.stroke(); x.strokeStyle = '#c8ccd6'; x.lineWidth = 2; } } }
// Persian-style rug: red field, navy border with a gold zigzag, a central medallion and corner medallions
function drawRug(x, W, H) { x.fillStyle = '#b8202e'; x.fillRect(0, 0, W, H); const b = 70;
  x.fillStyle = '#1e2e6a'; x.fillRect(0, 0, W, b); x.fillRect(0, H - b, W, b); x.fillRect(0, 0, b, H); x.fillRect(W - b, 0, b, H);
  x.strokeStyle = '#e8b04a'; x.lineWidth = 10; const zig = (x0, y0, x1, y1, n, a) => { x.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u, o = (i % 2 ? a : -a); x.lineTo(px + (y1 !== y0 ? o : 0), py + (y1 === y0 ? o : 0)); } x.stroke(); };
  zig(b, b / 2, W - b, b / 2, 40, 16); zig(b, H - b / 2, W - b, H - b / 2, 40, 16); zig(b / 2, b, b / 2, H - b, 28, 16); zig(W - b / 2, b, W - b / 2, H - b, 28, 16);
  x.strokeStyle = '#f6efe0'; x.lineWidth = 8; x.strokeRect(b + 16, b + 16, W - 2 * b - 32, H - 2 * b - 32);
  const star = (cx, cy, R, c1, c2) => { x.fillStyle = c1; x.beginPath(); for (let q = 0; q < 16; q++) { const a = q * Math.PI / 8, rr2 = q % 2 ? R * 0.55 : R; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.fill(); x.fillStyle = c2; x.beginPath(); for (let q = 0; q < 16; q++) { const a = q * Math.PI / 8 + Math.PI / 8, rr2 = q % 2 ? R * 0.3 : R * 0.55; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.fill(); };
  x.fillStyle = '#1e2e6a'; x.beginPath(); x.moveTo(W / 2, H / 2 - 220); x.lineTo(W / 2 + 300, H / 2); x.lineTo(W / 2, H / 2 + 220); x.lineTo(W / 2 - 300, H / 2); x.fill();
  const med = (cx, cy, R, cols) => cols.forEach((c, i) => { const rr2 = R * (1 - i / cols.length); x.fillStyle = c; x.beginPath(); for (let q = 0; q < 32; q++) { const a = q * Math.PI / 16, w = rr2 * (q % 2 ? 0.86 : 1); x.lineTo(cx + Math.cos(a) * w * 1.25, cy + Math.sin(a) * w); } x.fill(); });
  med(W / 2, H / 2, 170, ['#e8b04a', '#b8202e', '#f6efe0', '#1e2e6a', '#e8b04a']);
  for (const [u, v] of [[0.2, 0.25], [0.8, 0.25], [0.2, 0.75], [0.8, 0.75]]) med(W * u, H * v, 66, ['#f6efe0', '#1e8a8a', '#e8b04a']);
  const r = rng(4); for (let i = 0; i < 4000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.06)'; x.fillRect(r() * W, r() * H, 3, 3); } }

// ---------------- reusable props ----------------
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
function papers(p, x, y, z, ry, n = 4, seed = 1, topTex = null) { const g = grp(p, x, y, z, ry), r = rng(seed), pm = std('#fbfbf6', { roughness: 0.85 });
  for (let i = 0; i < n; i++) { const s = box(0.21, 0.003, 0.297, pm, (r() - 0.5) * 0.03, 0.002 + i * 0.004, (r() - 0.5) * 0.03, g, 0); s.rotation.y = (r() - 0.5) * 0.25; s.userData.noInk = true; }
  const top = plane(0.2, 0.28, std('#ffffff', { map: topTex || canvasTex(420, 594, (x2, W, H) => drawPrintout(x2, W, H, { title: ['SIGHTING REPORT', 'FREE ENERGY', 'ADMIN LOGIN', 'PHOTO ARCHIVE'][seed % 4], ring: seed % 2 === 1 })), roughness: 0.85 }), 0, 0.004 + n * 0.004, 0, g); top.rotation.x = -Math.PI / 2; top.userData.noInk = true; return g; }
function keyboard(p, x, y, z, ry = 0, beige = true) { const g = grp(p, x, y, z, ry), bc = beige ? '#e2d8bc' : '#2a2c34'; box(0.44, 0.03, 0.15, std(bc, { roughness: 0.5 }), 0, 0.015, 0, g, 0.008);
  const t = canvasTex(440, 140, (c, W, H) => { c.fillStyle = bc; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { c.fillStyle = beige ? ((i > 12 || (j === 0 && i < 1)) ? '#a8a08a' : '#f2ead4') : '#d8dce4'; rr(c, 8 + i * 28.5, 10 + j * 25, 24, 21, 4); c.fill(); if (beige) { c.fillStyle = 'rgba(80,70,50,.35)'; c.fillRect(8 + i * 28.5, 28 + j * 25, 24, 3); } } });
  const k = plane(0.42, 0.13, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.0305, 0, g); k.rotation.x = -Math.PI / 2; k.userData.noInk = true; return g; }
function binders(p, x, y, z, ry, n = 5, seed = 2, h = 0.3) { const g = grp(p, x, y, z, ry), r = rng(seed); let u = 0; for (let i = 0; i < n; i++) { const w = 0.05 + r() * 0.03, c = ['#1e3a8a', '#e8453a', '#2ab0e0', '#ffd23a', '#3cb84a', '#ffffff', '#ff8a2a'][Math.floor(r() * 7)];
  const b = box(w, h, 0.26, std(c, { roughness: 0.45 }), u + w / 2, h / 2, 0, g, 0.006); b.rotation.z = (r() < 0.15 && i === n - 1) ? -0.2 : 0; noInk(box(w * 0.7, 0.08, 0.005, std('#ffffff'), u + w / 2, h * 0.66, 0.131, g, 0)); noInk(cyl(0.012, 0.012, 0.006, std('#2a2a30'), u + w / 2, h * 0.25, 0.131, g, 10)).rotation.x = Math.PI / 2; u += w + 0.004; } return g; }
function books(p, x, y, z, ry, n = 8, seed = 3, maxH = 0.28) { const g = grp(p, x, y, z, ry), r = rng(seed); let u = 0; for (let i = 0; i < n; i++) { const w = 0.03 + r() * 0.03, h = maxH * (0.7 + r() * 0.3), c = ['#c4282a', '#1e3a8a', '#e8b43a', '#3a8a5a', '#f4efe0', '#7a3a8a', '#ff8a2a'][Math.floor(r() * 7)];
  box(w, h, 0.2, std(c, { roughness: 0.6 }), u + w / 2, h / 2, 0, g, 0.004); noInk(box(w * 0.8, 0.012, 0.005, std('#e8c058', { metalness: 0.5, roughness: 0.4 }), u + w / 2, h * 0.8, 0.101, g, 0)); u += w + 0.002; } return g; }
// astronomy / space books: dark spines with a gold band and a small star, planet or saucer mark, some titled
function spaceBooks(p, x, y, z, ry, n = 8, seed = 3, maxH = 0.28) { const g = grp(p, x, y, z, ry), r = rng(seed); let u = 0;
  const T = ['STARS', 'COSMOS', 'MARS', 'UFOs', 'PLANETS', 'THE MOON', 'GALAXY', 'SKY ATLAS', 'ROSWELL', 'ORBITS', 'COMETS', 'SPACE'];
  const C = ['#1a2a6a', '#2a1a5a', '#0e3a4a', '#5a1a3a', '#1a4a2a', '#e8b43a', '#c4282a', '#3a2a8a'];
  for (let i = 0; i < n; i++) { const w = 0.035 + r() * 0.03, h = maxH * (0.72 + r() * 0.28), c = C[Math.floor(r() * C.length)], t = T[Math.floor(r() * T.length)], light = c === '#e8b43a';
    const tex = canvasTex(64, 320, (cx, W, H) => { cx.fillStyle = c; cx.fillRect(0, 0, W, H); cx.fillStyle = light ? '#1a2a6a' : '#e8c058'; cx.fillRect(0, 18, W, 8); cx.fillRect(0, H - 30, W, 8);
      const m = Math.floor(r() * 3); cx.fillStyle = light ? '#1a2a6a' : '#ffe08a'; if (m === 0) { cx.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr2 = q % 2 ? 6 : 14; cx.lineTo(W / 2 + Math.cos(a) * rr2, 52 + Math.sin(a) * rr2); } cx.fill(); }
      else if (m === 1) { cx.beginPath(); cx.arc(W / 2, 52, 11, 0, 7); cx.fill(); cx.strokeStyle = cx.fillStyle; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(W / 2, 52, 22, 6, -0.3, 0, 7); cx.stroke(); }
      else { cx.beginPath(); cx.ellipse(W / 2, 54, 22, 6, 0, 0, 7); cx.fill(); cx.beginPath(); cx.ellipse(W / 2, 48, 10, 8, 0, Math.PI, 0); cx.fill(); }
      cx.save(); cx.translate(W / 2 + 2, H * 0.58); cx.rotate(Math.PI / 2); cx.fillStyle = light ? '#1a1a28' : '#ffffff'; fitText(cx, t, H * 0.6, 30, 800); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, 0, 0); cx.restore(); });
    const b = box(w, h, 0.2, [std(c, { roughness: 0.6 }), std(c, { roughness: 0.6 }), std('#f4efe0', { roughness: 0.8 }), std('#f4efe0', { roughness: 0.8 }), std('#ffffff', { map: tex, roughness: 0.55 }), std(c, { roughness: 0.6 })], u + w / 2, h / 2, 0, g, 0);
    u += w + 0.003; } return g; }
// a toy flying saucer (silver disc, cyan dome, coloured lights) on a little clear stand
function toySaucer(p, x, y, z, s = 1, ry = 0) { const g = grp(p, x, y, z, ry); g.scale.setScalar(s); const sil = std('#d8dce8', { metalness: 0.75, roughness: 0.22 });
  cyl(0.03, 0.04, 0.008, std('#2a2c34', { roughness: 0.4 }), 0, 0.004, 0, g, 16); cyl(0.005, 0.005, 0.05, std('#cfe8ff', { roughness: 0.1, transparent: true, opacity: 0.6 }), 0, 0.033, 0, g, 6);
  const d = sph(0.11, sil, 0, 0.075, 0, g, 28, 10); d.scale.set(1, 0.22, 1); cyl(0.07, 0.11, 0.012, std('#9aa2b8', { metalness: 0.6, roughness: 0.3 }), 0, 0.06, 0, g, 28);
  const dm = sph(0.045, new THREE.MeshStandardMaterial({ color: '#6ae0ff', roughness: 0.08, metalness: 0.1, emissive: '#2a9ad8', emissiveIntensity: 0.35 }), 0, 0.092, 0, g, 18, 10); dm.scale.set(1, 0.8, 1);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; noInk(sph(0.009, glowMat(['#ffd21e', '#3aff8a', '#ff4a6a'][i % 3], 1.6), Math.cos(a) * 0.095, 0.072, Math.sin(a) * 0.095, g, 8, 6)).castShadow = false; }
  return g; }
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
// a London terrace beyond the window: a brick front (sash windows, some lit warm for the evening) under a pitched slate
// roof running along x, a chimney stack with a row of orange pots
function roofHouse(p, x, z, w, d, top, rh, fcol, seed = 1, chimney = true) { const g = grp(p, x, 0, z), r = rng(seed);
  const lit = []; const fT = canvasTex(256, 512, (c, W, H) => { c.fillStyle = fcol; c.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,230,200,.08)'; c.fillRect(r() * W, r() * H, 14, 6); }
    c.fillStyle = shade(fcol, 0.85); c.fillRect(0, 0, W, 14); for (let j = 0; j < 4; j++) { c.fillStyle = '#f4eee4'; c.fillRect(0, 40 + j * 120 - 8, W, 5); for (let i = 0; i < 4; i++) { const on = r() < 0.45; lit.push([18 + i * 60, 40 + j * 120, on]);
      c.fillStyle = '#f4eee4'; c.fillRect(18 + i * 60, 40 + j * 120, 40, 70); c.fillStyle = on ? '#ffd27a' : '#4a4a7a'; c.fillRect(22 + i * 60, 44 + j * 120, 32, 62); c.fillStyle = '#f4eee4'; c.fillRect(22 + i * 60, 72 + j * 120, 32, 4); c.fillRect(36 + i * 60, 44 + j * 120, 3, 62); } } });
  const eT = canvasTex(256, 512, (c, W, H) => { c.fillStyle = '#000000'; c.fillRect(0, 0, W, H); for (const [lx, ly, on] of lit) if (on) { c.fillStyle = '#ffc870'; c.fillRect(lx + 4, ly + 4, 32, 62); } });
  const fm = std('#ffffff', { map: fT, roughness: 0.8, emissive: '#ffffff', emissiveMap: eT, emissiveIntensity: 0.9 }), fm2 = std(shade(fcol, 0.92), { roughness: 0.8 });
  const body = box(w, 16, d, fm2, 0, top - 8, 0, g, 0); body.userData.noInk = true; noInk(plane(w, 6, fm, 0, top - 3, d / 2 + 0.01, g));
  const roofT = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#4e4c82'; c.fillRect(0, 0, W, H); for (let j = 0; j < 8; j++) { c.fillStyle = 'rgba(20,18,50,.5)'; c.fillRect(0, j * 16, W, 2); for (let i = 0; i < 6; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,170,200,.12)' : 'rgba(10,10,40,.12)'; c.fillRect(i * 22 + (j % 2) * 11, j * 16 + 2, 20, 14); } } });
  roofT.wrapS = roofT.wrapT = THREE.RepeatWrapping; roofT.repeat.set(3, 3);
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.3, 0); sh.lineTo(0, rh); sh.lineTo(d / 2 + 0.3, 0); sh.closePath();
  const L = w + 0.3, rg = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }); rg.translate(0, 0, -L / 2); rg.rotateY(Math.PI / 2);
  add(new THREE.Mesh(rg, [std(shade(fcol, 0.95), { roughness: 0.8 }), std('#ffffff', { map: roofT, roughness: 0.6 })]), 0, top, 0, g);
  box(L + 0.06, 0.12, 0.16, std('#8a6a8a', { roughness: 0.7 }), 0, top + rh + 0.02, 0, g, 0.03);   // ridge tiles
  if (chimney) { const cx = (r() - 0.5) * w * 0.6, cz = -d * 0.15, cm = std(shade(fcol, 0.88), { roughness: 0.85 }); box(1.1, rh + 1.0, 0.5, cm, cx, top + rh * 0.5 + 0.3, cz, g, 0.02); box(1.2, 0.14, 0.6, std('#e8d8c8', { roughness: 0.8 }), cx, top + rh + 0.82, cz, g, 0.03);
    for (let k = 0; k < 4; k++) cyl(0.09, 0.11, 0.42, std(['#e8743a', '#d8602a', '#f08a4a', '#e8743a'][k], { roughness: 0.7 }), cx - 0.4 + k * 0.27, top + rh + 1.1, cz, g, 10);
    if (r() < 0.6) { const am = std('#3a3a50', { metalness: 0.6, roughness: 0.4 }); cyl(0.02, 0.02, 1.0, am, cx + 0.4, top + rh + 1.4, cz, g, 6); for (let q = 0; q < 4; q++) { const bb = cyl(0.012, 0.012, 0.6 - q * 0.08, am, cx + 0.4, top + rh + 1.3 + q * 0.14, cz, g, 6); bb.rotation.z = Math.PI / 2; } } }
  box(w + 0.1, 0.12, 0.3, std('#6a6890', { roughness: 0.6 }), 0, top - 0.02, d / 2 + 0.2, g, 0.04);   // gutter line
  return g; }

// ===================================================================================================================
// THE HOME OFFICE. x -4..4, z -3.5..3.5, ceiling 2.9. Window wall z = -3.5 (opening x -1.5..1.5, y 0.85..2.5).
// ===================================================================================================================
export function buildHome(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'home'; const U = g.userData, Ht = 2.9, P = Math.PI;
  const T = { floor: parquetTex(), back: plasterTex({ base: '#2a7c5e', seed: 801 }), paper: wallpaperTex(), ceil: ceilTex(), hall: plasterTex({ base: '#f2e8d8', seed: 802 }) };
  const walnut = texM(K.planks(THREE, { base: '#8a5432', n: 5, seed: 811, nails: false, butt: false }), { roughness: 0.42 }), oak = texM(K.planks(THREE, { base: '#d89a5a', n: 6, seed: 812, nails: false, butt: false }), { roughness: 0.45 });
  const white = std('#fbf8f2', { roughness: 0.45 }), blk = std('#1e2028', { roughness: 0.4 }), dgr = std('#3a3e48', { roughness: 0.4, metalness: 0.4 }), brass = std('#e0b04a', { metalness: 0.75, roughness: 0.3 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  const glass = new THREE.MeshStandardMaterial({ color: '#d8eeff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false });

  // ---- shell: floor, walls (back wall 0.3 thick around the window opening), ceiling
  tbox(8.4, 0.2, 7.4, T.floor, 1.6, 0, -0.1, 0, g, { roughness: 0.55 });
  const WX0 = -1.5, WX1 = 1.5, WY0 = 0.85, WY1 = 2.5, BZ = -3.65;
  for (const [x0, x1, y0, y1] of [[-4.2, 4.2, -0.1, WY0], [-4.2, 4.2, WY1, Ht + 0.1], [-4.2, WX0, WY0, WY1], [WX1, 4.2, WY0, WY1]]) tbox(x1 - x0, y1 - y0, 0.3, T.back, 2.4, (x0 + x1) / 2, (y0 + y1) / 2, BZ, g);
  tbox(8.4, Ht + 0.2, 0.2, T.paper, 0.6, 0, Ht / 2, 3.6, g, { roughness: 0.8 });
  // front wall has the door opening x 2.45..3.35, y 0..2.1: build it in pieces instead
  g.children[g.children.length - 1].removeFromParent();
  for (const [x0, x1, y0, y1] of [[-4.2, 2.45, -0.1, Ht + 0.1], [3.35, 4.2, -0.1, Ht + 0.1], [2.45, 3.35, 2.1, Ht + 0.1]]) tbox(x1 - x0, y1 - y0, 0.2, T.paper, 0.6, (x0 + x1) / 2, (y0 + y1) / 2, 3.6, g, { roughness: 0.8 });
  for (const s of [-1, 1]) tbox(0.2, Ht + 0.2, 7.4, T.paper, 0.6, s * 4.1, Ht / 2, 0, g, { roughness: 0.8 });
  tbox(8.4, 0.2, 7.4, T.ceil, 2, 0, Ht + 0.1, 0, g, { roughness: 1, emissive: '#fbecd8', emissiveIntensity: 0.34 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // skirting, dado rail and cornice (white) on all walls
  for (const [w, d, x, z] of [[8, 0.03, 0, -3.49], [0.03, 7, -3.99, 0], [0.03, 7, 3.99, 0]]) { box(w, 0.13, d, white, x, 0.065, z, g, 0.006); box(w, 0.1, d + 0.04, white, x, Ht - 0.05, z, g, 0.01); box(w, 0.04, d + 0.03, white, x, Ht - 0.14, z, g, 0.006); }
  for (const [x0, x1] of [[-4, 2.45], [3.35, 4]]) { box(x1 - x0, 0.13, 0.03, white, (x0 + x1) / 2, 0.065, 3.49, g, 0.006); box(x1 - x0, 0.04, 0.03, white, (x0 + x1) / 2, 0.92, 3.49, g, 0.006); }
  box(8, 0.1, 0.07, white, 0, Ht - 0.05, 3.48, g, 0.01); box(8, 0.04, 0.06, white, 0, Ht - 0.14, 3.48, g, 0.006);
  for (const s of [-1, 1]) box(0.03, 0.04, 7, white, s * 3.99, 0.92, 0, g, 0.006);
  // ceiling rosette and the fabric drum pendant over the room centre
  { const PD = grp(g, 0.2, Ht, 0.5); cyl(0.26, 0.26, 0.03, white, 0, -0.015, 0, PD, 32); add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 32), white), 0, -0.035, 0, PD).rotation.x = P / 2;
    cyl(0.006, 0.006, 0.5, blk, 0, -0.28, 0, PD, 6); cyl(0.05, 0.05, 0.05, brass, 0, -0.06, 0, PD, 14);
    cyl(0.28, 0.28, 0.26, std('#ff8a2a', { roughness: 0.8, side: THREE.DoubleSide, emissive: '#ff8a2a', emissiveIntensity: 0.25 }), 0, -0.66, 0, PD, 32);
    noInk(cyl(0.27, 0.27, 0.005, glowMat('#fff4dc', 1.6), 0, -0.785, 0, PD, 32)).castShadow = false; }

  // ---- THE WINDOW (z = -3.5): white reveal, white casement frames, deep sill, mustard curtains, radiator
  { const WG = grp(g, 0, 0, 0);
    box(3.0, 0.04, 0.3, white, 0, WY0 + 0.02, BZ, WG, 0); box(3.0, 0.04, 0.3, white, 0, WY1 - 0.02, BZ, WG, 0); box(0.04, WY1 - WY0, 0.3, white, WX0 + 0.02, (WY0 + WY1) / 2, BZ, WG, 0); box(0.04, WY1 - WY0, 0.3, white, WX1 - 0.02, (WY0 + WY1) / 2, BZ, WG, 0);
    const FZ = -3.66, fm = std('#ffffff', { roughness: 0.4 }), TY = 2.05;
    box(3.0, 0.08, 0.08, fm, 0, WY0 + 0.08, FZ, WG, 0.01); box(3.0, 0.08, 0.08, fm, 0, WY1 - 0.06, FZ, WG, 0.01); box(0.08, WY1 - WY0, 0.08, fm, WX0 + 0.08, (WY0 + WY1) / 2, FZ, WG, 0.01); box(0.08, WY1 - WY0, 0.08, fm, WX1 - 0.08, (WY0 + WY1) / 2, FZ, WG, 0.01);
    box(0.1, WY1 - WY0, 0.09, fm, 0, (WY0 + WY1) / 2, FZ, WG, 0.01); box(3.0, 0.08, 0.09, fm, 0, TY, FZ, WG, 0.01);
    // casement sashes (inner frames) and a cross bar in each lower casement
    for (const s of [-1, 1]) { const cx = s * 0.73, cw = 1.3; for (const [y0, y1] of [[WY0 + 0.12, TY - 0.04], [TY + 0.04, WY1 - 0.1]]) { const cy = (y0 + y1) / 2, ch = y1 - y0;
        box(cw, 0.05, 0.05, fm, cx, y0 + 0.025, FZ + 0.04, WG, 0.006); box(cw, 0.05, 0.05, fm, cx, y1 - 0.025, FZ + 0.04, WG, 0.006); box(0.05, ch, 0.05, fm, cx - cw / 2 + 0.025, cy, FZ + 0.04, WG, 0.006); box(0.05, ch, 0.05, fm, cx + cw / 2 - 0.025, cy, FZ + 0.04, WG, 0.006); }
      box(0.035, TY - WY0 - 0.2, 0.035, fm, cx, (WY0 + TY) / 2 + 0.04, FZ + 0.045, WG, 0.004); box(cw - 0.06, 0.035, 0.035, fm, cx, (WY0 + TY) / 2 + 0.25, FZ + 0.045, WG, 0.004);
      const hd = box(0.02, 0.12, 0.03, brass, s * 0.12, 1.45, FZ + 0.08, WG, 0.006); }
    plane(3.0, WY1 - WY0, glass, 0, (WY0 + WY1) / 2, FZ - 0.01, WG).castShadow = false;
    // deep painted sill inside, outer tin sill with snow outside
    box(3.25, 0.045, 0.34, white, 0, WY0 - 0.0, -3.42, WG, 0.012); box(3.2, 0.04, 0.2, std('#a8b0bc', { metalness: 0.5, roughness: 0.4 }), 0, WY0 - 0.04, -3.88, WG, 0.006); box(3.1, 0.07, 0.18, std('#d8ccb8', { roughness: 0.85 }), 0, WY0 + 0.01, -3.9, WG, 0.02);
    snakePlant(WG, -1.25, -3.4, 0.5, '#2a8ae8', 821, WY0 + 0.02); { const CP = grp(WG, 1.22, WY0 + 0.022, -3.4); cyl(0.07, 0.055, 0.11, std('#ffd23a', { roughness: 0.5 }), 0, 0.055, 0, CP, 16); const cm = std('#3a9a4a', { roughness: 0.5 }); sph(0.06, cm, 0, 0.16, 0, CP, 12, 10).scale.set(1, 1.5, 1); sph(0.035, cm, 0.06, 0.18, 0, CP, 10, 8).scale.set(1, 1.4, 1); sph(0.02, std('#ff4a8a'), 0, 0.255, 0, CP, 8, 6); }
    // a little brass telescope on a tabletop tripod on the sill, pointing up out of the window
    { const TS = grp(WG, -0.7, WY0 + 0.022, -3.42, 0.5), tb = std('#e0b04a', { metalness: 0.75, roughness: 0.28 }), tk = std('#1e2a5a', { roughness: 0.4 });
      for (let i = 0; i < 3; i++) { const a = i / 3 * P * 2, lg = cyl(0.006, 0.006, 0.2, std('#2a2c34', { roughness: 0.4 }), Math.cos(a) * 0.045, 0.09, Math.sin(a) * 0.045, TS, 6); lg.rotation.set(-Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45); }
      sph(0.016, tb, 0, 0.19, 0, TS, 10, 8); const TU = grp(TS, 0, 0.2, 0); TU.rotation.x = -0.55; cyl(0.03, 0.024, 0.36, tk, 0, 0, 0, TU, 16).rotation.x = P / 2; cyl(0.034, 0.034, 0.05, tb, 0, 0, -0.17, TU, 16).rotation.x = P / 2; cyl(0.012, 0.012, 0.06, tb, 0, 0, 0.2, TU, 10).rotation.x = P / 2;
      cyl(0.008, 0.008, 0.12, tk, 0, 0.04, 0.02, TU, 6).rotation.x = P / 2; }
    // curtain rod and two gathered crimson velvet curtains beside the opening
    cyl(0.018, 0.018, 4.0, brass, 0, 2.7, -3.36, WG, 10).rotation.z = P / 2; for (const s of [-1, 1]) { sph(0.04, brass, s * 2.02, 2.7, -3.36, WG, 12, 10); box(0.03, 0.08, 0.12, brass, s * 1.85, 2.7, -3.43, WG, 0.006); }
    const cT = canvasTex(256, 512, (c, W, H) => { c.fillStyle = '#b81a34'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(255,120,140,.28)'; c.fillRect(i * 32 + 4, 0, 10, H); c.fillStyle = 'rgba(60,0,20,.25)'; c.fillRect(i * 32 + 20, 0, 6, H); } c.fillStyle = '#f0b440'; c.fillRect(0, H - 34, W, 12); c.fillRect(0, H - 14, W, 4); });
    for (const s of [-1, 1]) { const cg = new THREE.PlaneGeometry(0.62, 2.3, 30, 1), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const u = cp.getX(i) + 0.31, v = (cp.getY(i) + 1.15) / 2.3; cp.setZ(i, Math.sin(u * 42) * 0.045 + 0.05); cp.setX(i, cp.getX(i) * (0.75 + 0.25 * v)); } cg.computeVertexNormals();
      const cu = add(new THREE.Mesh(cg, std('#ffffff', { map: cT, roughness: 0.85, side: THREE.DoubleSide })), s * 1.82, 1.52, -3.47, WG); cu.userData.noInk = true; }
    // cast-iron radiator under the window with a thermostat valve and its pipes
    const RG = grp(WG, 0, 0, -3.36), rm = std('#fbfbf8', { roughness: 0.35 });
    for (let i = 0; i < 18; i++) box(0.055, 0.55, 0.12, rm, -0.64 + i * 0.075, 0.43, 0, RG, 0.022);
    cyl(0.02, 0.02, 1.36, rm, 0, 0.2, 0, RG, 10).rotation.z = P / 2; cyl(0.02, 0.02, 1.36, rm, 0, 0.67, 0, RG, 10).rotation.z = P / 2;
    for (const s of [-1, 1]) { box(0.04, 0.16, 0.1, rm, s * 0.5, 0.08, 0, RG, 0.01); cyl(0.014, 0.014, 0.18, chrome, s * 0.76, 0.1, 0.0, RG, 8); }
    cyl(0.03, 0.03, 0.06, chrome, -0.74, 0.62, 0.02, RG, 12).rotation.z = P / 2; cyl(0.032, 0.032, 0.07, white, -0.8, 0.66, 0.02, RG, 12); }

  // ---- outside: 3D London terraces below the window for parallax, then the painted dusk skyline
  const OUT = grp(g);
  for (const [x, z, w, d, top, rh, c, sd] of [[-3.6, -8.2, 5.0, 3.4, -4.4, 1.8, '#c8784a', 1], [1.6, -9.0, 5.2, 4.0, -4.0, 2.1, '#d0905a', 2], [6.4, -7.8, 4.2, 3.0, -4.6, 1.7, '#b8603e', 3],
    [-7.0, -13.5, 5.4, 4.0, -3.0, 2.2, '#d8a868', 4], [-1.4, -14.6, 5.6, 4.0, -3.2, 2.4, '#b86a48', 5], [4.2, -15.0, 5.0, 4.2, -2.8, 2.3, '#c8784a', 6], [9.0, -13.8, 4.0, 3.6, -3.4, 2.0, '#a85238', 7], [-11, -9.4, 4.6, 3.4, -4.0, 1.9, '#d0905a', 8]]) roofHouse(OUT, x, z, w, d, top, rh, c, sd);
  // a 160-degree curved backdrop (radius 32 m, 34 m tall, centred y 3) around the window so oblique views stay covered
  const ARC = 2.8, vil = liveScreen(1, 1, 4096, 1565, (x, W, H) => drawLondon(x, W, H, 7)); vil.mesh.material.toneMapped = true; vil.mesh.material.side = THREE.BackSide;
  vil.mesh.geometry.dispose(); vil.mesh.geometry = new THREE.CylinderGeometry(32, 32, 34, 72, 1, true, Math.PI - ARC / 2, ARC);
  vil.tex.wrapS = THREE.RepeatWrapping; vil.tex.repeat.x = -1; vil.tex.offset.x = 1; vil.mesh.position.set(0, 3, 0); g.add(vil.mesh); U.windowBg = vil;

  // ---- HERO DESK centred (0, 0, -1.6): walnut top 1.5 x 0.75 (top y 0.75), a drawer pedestal (left), brass pulls
  const DZ = -1.6, D = grp(g, 0, 0, DZ);
  box(1.5, 0.04, 0.75, walnut, 0, 0.73, 0, D, 0.012); box(1.44, 0.06, 0.7, std('#6a3e22', { roughness: 0.5 }), 0, 0.68, 0, D, 0.008);
  box(0.42, 0.65, 0.66, walnut, -0.52, 0.325, 0, D, 0.012); for (let i = 0; i < 3; i++) { box(0.38, 0.18, 0.015, std('#9a6038', { roughness: 0.45 }), -0.52, 0.53 - i * 0.2, 0.333, D, 0.006); box(0.12, 0.018, 0.025, brass, -0.52, 0.56 - i * 0.2, 0.345, D, 0.006); }
  for (const [x, z] of [[0.7, 0.32], [0.7, -0.32]]) box(0.05, 0.66, 0.05, std('#6a3e22'), x, 0.33, z, D, 0.01); box(0.05, 0.05, 0.6, std('#6a3e22'), 0.7, 0.12, 0, D, 0.01);
  box(1.0, 0.36, 0.02, std('#6a3e22', { roughness: 0.5 }), 0.18, 0.47, -0.34, D, 0.006);
  // hero monitor: 0.62 x 0.38 screen facing +z, centre about y 1.15
  const SW = 0.62, SH = 0.38, scr = liveScreen(SW, SH, 1280, 784, drawDesktop); U.screen = scr;
  // (the screen plane keeps its 015 place; a beige bezel stands 2.5 cm proud of it and the deep tube runs back behind)
  { const M = grp(D, 0, 0.75, -0.22), bg = std('#e6dcc0', { roughness: 0.55 }), bg2 = std('#d4c8a8', { roughness: 0.55 }), sy = 0.21 + SH / 2;
    // the desktop PC case under the monitor: drive bays, a floppy slot, a power button and LEDs
    { const PCB = grp(M, 0, 0, -0.03); box(0.58, 0.13, 0.4, bg, 0, 0.065, 0, PCB, 0.012); box(0.56, 0.008, 0.38, bg2, 0, 0.128, 0, PCB, 0.003);
      box(0.2, 0.04, 0.006, bg2, -0.15, 0.09, 0.201, PCB, 0.004); noInk(box(0.16, 0.006, 0.004, std('#2a2a30'), -0.15, 0.09, 0.206, PCB, 0)); box(0.2, 0.04, 0.006, bg2, -0.15, 0.04, 0.201, PCB, 0.004); noInk(box(0.09, 0.005, 0.004, std('#2a2a30'), -0.15, 0.04, 0.206, PCB, 0));
      cyl(0.016, 0.016, 0.01, bg2, 0.2, 0.07, 0.203, PCB, 14).rotation.x = P / 2; noInk(box(0.01, 0.005, 0.004, glowMat('#3aff6a', 2.0), 0.15, 0.09, 0.205, PCB, 0)).castShadow = false; noInk(box(0.01, 0.005, 0.004, glowMat('#ffb21a', 1.8), 0.15, 0.07, 0.205, PCB, 0)).castShadow = false;
      for (let i = 0; i < 6; i++) noInk(box(0.004, 0.05, 0.004, std('#b8ac8c'), 0.05 + i * 0.014, 0.065, 0.203, PCB, 0)); }
    // swivel foot, then the CRT: bezel bars round the glass, a deep tapering case behind
    cyl(0.1, 0.12, 0.03, bg2, 0, 0.145, -0.08, M, 24);
    const BZ = 0.0, bw = 0.055;
    box(SW + 2 * bw, bw, 0.06, bg, 0, sy + SH / 2 + bw / 2, BZ - 0.005, M, 0.01); box(SW + 2 * bw, bw + 0.03, 0.06, bg, 0, sy - SH / 2 - (bw + 0.03) / 2, BZ - 0.005, M, 0.01);
    box(bw, SH, 0.06, bg, -SW / 2 - bw / 2, sy, BZ - 0.005, M, 0.008); box(bw, SH, 0.06, bg, SW / 2 + bw / 2, sy, BZ - 0.005, M, 0.008);
    noInk(box(SW + 0.01, SH + 0.01, 0.01, std('#1a1c22', { roughness: 0.3 }), 0, sy, -0.008, M, 0));   // dark glass edge behind the picture
    box(SW + 2 * bw, SH + bw * 2 + 0.03, 0.14, bg, 0, sy - 0.015, -0.1, M, 0.02);
    box(0.5, 0.36, 0.26, bg2, 0, sy - 0.01, -0.3, M, 0.05); for (let i = 0; i < 6; i++) noInk(box(0.006, 0.2, 0.18, std('#b8ac8c'), -0.16 + i * 0.064, sy + 0.17, -0.31, M, 0));   // tube and its top vents
    box(0.36, 0.26, 0.08, bg2, 0, sy - 0.02, -0.46, M, 0.04);
    // front controls on the chin: power button, green LED, two little knobs, and a stuck yellow note
    box(0.03, 0.015, 0.012, bg2, SW / 2 - 0.02, sy - SH / 2 - 0.045, BZ + 0.03, M, 0.004); noInk(box(0.012, 0.006, 0.004, glowMat('#3aff8a', 1.8), SW / 2 - 0.06, sy - SH / 2 - 0.045, BZ + 0.027, M, 0)).castShadow = false;
    for (let i = 0; i < 2; i++) cyl(0.008, 0.008, 0.01, bg2, -SW / 2 + 0.04 + i * 0.03, sy - SH / 2 - 0.045, BZ + 0.028, M, 10).rotation.x = P / 2;
    { const nt = plane(0.07, 0.07, std('#ffe14a', { roughness: 0.8, side: THREE.DoubleSide }), SW / 2 + bw / 2 + 0.005, sy + SH / 2 - 0.02, BZ + 0.0265, M); nt.rotation.z = -0.15; nt.userData.noInk = true; }
    scr.mesh.position.set(0, sy + 0.005, -0.0015); M.add(scr.mesh);
    // the toy flying saucer on top of the monitor
    toySaucer(M, 0.04, sy + SH / 2 + bw + 0.0, -0.12, 0.9, 0.3); }
  keyboard(D, 0, 0.75, 0.18); { const MS = grp(D, 0.31, 0.75, 0.18); sph(0.032, std('#e6dcc0', { roughness: 0.45 }), 0, 0.012, 0, MS, 14, 10).scale.set(0.9, 0.5, 1.4); box(0.2, 0.004, 0.17, std('#2a6ad8', { roughness: 0.8 }), 0, 0.002, 0, MS, 0.004).userData.noInk = true; }
  // laptop (left), lid toward -z, its screen a live canvas (email inbox)
  { const LP = grp(D, -0.44, 0.75, -0.05, 0.38), sil = std('#2e3038', { metalness: 0.3, roughness: 0.4 }); box(0.33, 0.015, 0.23, sil, 0, 0.0075, 0, LP, 0.005);
    const kt = canvasTex(330, 230, (c, W, H) => { c.fillStyle = '#3a3c44'; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) { c.fillStyle = '#16181e'; rr(c, 10 + i * 24, 12 + j * 24, 20, 20, 3); c.fill(); } c.fillStyle = '#e8302a'; c.beginPath(); c.arc(W / 2, 12 + 2.6 * 24, 5, 0, 7); c.fill(); c.fillStyle = '#4a4c56'; rr(c, W * 0.33, H * 0.66, W * 0.34, H * 0.28, 8); c.fill(); });
    const kp = plane(0.32, 0.22, std('#ffffff', { map: kt, roughness: 0.5 }), 0, 0.0155, 0, LP); kp.rotation.x = -P / 2; kp.userData.noInk = true;
    const lid = grp(LP, 0, 0.015, -0.115); lid.rotation.x = -0.32; box(0.33, 0.23, 0.008, sil, 0, 0.115, 0, lid, 0.004);
    const ls = liveScreen(0.3, 0.19, 600, 380, drawMail); ls.mesh.position.set(0, 0.118, 0.0045); lid.add(ls.mesh); U.laptop = ls; }
  // printout piles (front left), a UFO magazine and a stack of floppy disks, the UFO FILES binder (back right), mugs, pen cup
  papers(D, -0.62, 0.75, 0.24, 0.12, 6, 1); papers(D, -0.6, 0.75 + 0.03, 0.2, -0.2, 3, 2);
  { const IP = grp(D, -0.33, 0.75, 0.3, -0.15); const mg = plane(0.21, 0.28, std('#ffffff', { map: canvasTex(420, 560, drawMagazine), roughness: 0.45 }), 0, 0.006, 0, IP); mg.rotation.x = -P / 2; mg.userData.noInk = true;
    noInk(box(0.212, 0.005, 0.282, std('#f4efe0', { roughness: 0.8 }), 0, 0.0025, 0, IP, 0)); }
  { const ST = grp(D, -0.22, 0.75, 0.25, 0.3); ['#2a6ad8', '#e8302a', '#ffd23a', '#1e2028', '#3cb84a'].forEach((c, i) => { const f = box(0.09, 0.0034, 0.094, std(c, { roughness: 0.45 }), (i % 2) * 0.006, 0.002 + i * 0.0036, (i % 3) * 0.004, ST, 0.002); f.rotation.y = (i - 2) * 0.12;
      noInk(box(0.05, 0.0006, 0.022, std('#c8ccd4', { metalness: 0.8, roughness: 0.3 }), (i % 2) * 0.006, 0.004 + i * 0.0036, -0.034 + (i % 3) * 0.004, ST, 0)).rotation.y = (i - 2) * 0.12;
      noInk(box(0.07, 0.0006, 0.05, std('#fbfaf2', { roughness: 0.8 }), (i % 2) * 0.006, 0.004 + i * 0.0036, 0.018 + (i % 3) * 0.004, ST, 0)).rotation.y = (i - 2) * 0.12; }); }
  { const BN = grp(D, 0.5, 0.75, -0.2, -0.2); box(0.3, 0.06, 0.28, std('#2a6ad8', { roughness: 0.45 }), 0, 0.03, 0, BN, 0.008); noInk(box(0.24, 0.052, 0.27, std('#fbfbf6', { roughness: 0.85 }), 0.01, 0.03, 0, BN, 0)); box(0.3, 0.008, 0.28, std('#2a6ad8', { roughness: 0.45 }), 0, 0.064, 0, BN, 0.003);
    noInk(plane(0.18, 0.08, std('#ffffff', { map: canvasTex(180, 80, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); ctext(c, 'UFO FILES', W / 2, H / 2, W * 0.86, 30, '#c4101a'); }) }), 0, 0.069, 0.03, BN)).rotation.x = -P / 2; }
  mug(D, 0.5, 0.75, 0.24, '#ffd23a', 2.2); mug(D, 0.62, 0.75, 0.05, '#e8453a', 0.4);
  { const pc = cyl(0.035, 0.035, 0.1, std('#2a8a5a'), 0.66, 0.8, -0.12, D, 14); for (let i = 0; i < 4; i++) { const pn = cyl(0.005, 0.005, 0.15, std(['#e8302a', '#2a6ad8', '#1a1a22', '#ffd23a'][i]), 0.66 + (i - 1.5) * 0.012, 0.88, -0.12 + (i % 2) * 0.01, D, 6); pn.rotation.z = (i - 1.5) * 0.12; } }
  // anglepoise desk lamp (red), back left, head over the desk
  { const LA = grp(D, -0.62, 0.75, -0.26), lm = std('#e8302a', { roughness: 0.35 }); cyl(0.075, 0.085, 0.025, lm, 0, 0.0125, 0, LA, 18); sph(0.02, chrome, 0, 0.035, 0, LA, 10, 8);
    const a1 = cyl(0.011, 0.011, 0.38, lm, 0.03, 0.2, 0.05, LA, 8); a1.rotation.set(0.25, 0, -0.18); sph(0.018, chrome, 0.065, 0.375, 0.095, LA, 10, 8);
    const a2 = cyl(0.011, 0.011, 0.34, lm, 0.18, 0.43, 0.12, LA, 8); a2.rotation.set(0.1, 0, -1.15); const hd = grp(LA, 0.33, 0.48, 0.14); hd.rotation.z = -0.5;
    cyl(0.035, 0.085, 0.13, lm, 0, -0.05, 0, hd, 18); noInk(cyl(0.078, 0.078, 0.004, glowMat('#fff0c8', 2.2), 0, -0.118, 0, hd, 16)).castShadow = false; }
  // chair: low back, seat centred (0, -0.8), facing -z
  U.chair = lowChair(g, 0, -0.78, P, '#e8453a');
  // rug under desk and chair
  { const rug = plane(2.7, 2.0, std('#ffffff', { map: canvasTex(1080, 800, drawRug), roughness: 0.95 }), 0, 0.006, -1.15, g); rug.rotation.x = -P / 2; rug.receiveShadow = true; rug.userData.noInk = true; box(2.72, 0.004, 2.02, std('#8a1e1a', { roughness: 1 }), 0, 0.001, -1.15, g, 0).userData.noInk = true; }

  // ---- LASER PRINTER on a white cabinet at (1.3, -1.6), facing +z; sheet slides out of the front slot into the tray
  { const PC = grp(g, 1.3, 0, -1.6); box(0.62, 0.73, 0.52, white, 0, 0.365, 0, PC, 0.012); box(0.64, 0.025, 0.54, oak, 0, 0.7375, 0, PC, 0.006);
    for (const s of [-1, 1]) { box(0.29, 0.62, 0.012, std('#f2eee6', { roughness: 0.4 }), s * 0.152, 0.36, 0.262, PC, 0.006); box(0.012, 0.12, 0.02, brass, s * 0.03, 0.46, 0.272, PC, 0.004); }
    const PR = grp(PC, 0, 0.75, -0.02), lg = std('#e6e9ef', { roughness: 0.4 }), mg = std('#c8ccd6', { roughness: 0.4 }), dg = std('#3a3e4a', { roughness: 0.4 });
    box(0.42, 0.1, 0.38, mg, 0, 0.05, 0, PR, 0.015);                         // paper cassette base
    box(0.38, 0.07, 0.012, lg, 0, 0.05, 0.19, PR, 0.006); box(0.12, 0.015, 0.015, dg, 0, 0.06, 0.198, PR, 0.004);
    box(0.42, 0.16, 0.38, lg, 0, 0.18, 0, PR, 0.02);                          // body
    box(0.42, 0.05, 0.34, mg, 0, 0.285, -0.02, PR, 0.02); box(0.3, 0.012, 0.2, dg, 0, 0.311, -0.04, PR, 0.004);   // top and recessed top tray
    box(0.36, 0.022, 0.03, dg, 0, 0.2, 0.19, PR, 0.006);                      // front output slot
    box(0.11, 0.05, 0.05, dg, 0.13, 0.3, 0.16, PR, 0.01); noInk(box(0.055, 0.004, 0.03, glowMat('#7ad0ff', 1.3), 0.12, 0.327, 0.165, PR, 0)).castShadow = false;
    noInk(box(0.012, 0.004, 0.012, glowMat('#3aff6a', 2.2), 0.172, 0.327, 0.17, PR, 0)).castShadow = false; noInk(box(0.012, 0.004, 0.012, glowMat('#ffb21a', 2.0), 0.172, 0.327, 0.15, PR, 0)).castShadow = false;
    noInk(plane(0.1, 0.022, std('#ffffff', { map: canvasTex(200, 44, (c, W, H) => { c.fillStyle = '#e6e9ef'; c.fillRect(0, 0, W, H); ctext(c, 'LASER', W / 2, H / 2 + 2, W * 0.9, 30, '#c4101a'); }) }), -0.12, 0.14, 0.191, PR));
    const tray = box(0.3, 0.008, 0.3, std('#b8bcc8', { roughness: 0.4 }), 0, 0.165, 0.33, PR, 0.003); tray.rotation.x = -0.08; box(0.3, 0.03, 0.008, std('#b8bcc8', { roughness: 0.4 }), 0, 0.185, 0.48, PR, 0.003);
    for (const s of [-1, 1]) { const arm = box(0.008, 0.008, 0.3, dg, s * 0.15, 0.17, 0.33, PR, 0.002); arm.rotation.x = -0.08; }
    // the sheet: a Group at the slot; the A4 page lies along +z inside it (k 0 hidden inside .. 1 in the tray)
    const PS = grp(PR, 0, 0.198, 0.0); U.printerSheet = PS;
    const sheet = liveScreen(0.21, 0.297, 840, 1188, drawPrintout, true); sheet.mesh.material.side = THREE.DoubleSide; sheet.mesh.rotation.x = -P / 2; sheet.mesh.position.z = 0.1485; sheet.mesh.castShadow = true; PS.add(sheet.mesh); U.sheet = sheet;
    U.printOut = (k) => { k = Math.max(0, Math.min(1, k)); PS.visible = k > 0.01; PS.position.z = -0.12 + k * 0.32; PS.position.y = 0.198 - Math.max(0, k - 0.55) * 0.045; PS.rotation.x = -0.08 * Math.min(1, k * 1.5) + Math.sin(k * P) * 0.05; };
    U.printOut(0); }

  // ---- back wall extras: framed certificate (left), corner plant, filing cabinet with a wall calendar (right)
  framed(g, -2.6, 1.72, -3.5, 0, 0.62, 0.46, (x, W, H) => drawSaucerPoster(x, W, H), '#1a1a22', 768);
  framed(g, -3.15, 1.25, -3.5, 0, 0.26, 0.32, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e1648'); gr.addColorStop(1, '#4a2a8a'); x.fillStyle = gr; x.fillRect(0, 0, W, H); const r = rng(21);
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; x.beginPath(); x.arc(r() * W, r() * H, 0.8 + r() * 1.8, 0, 7); x.fill(); }
    x.fillStyle = '#f4f0e0'; x.beginPath(); x.arc(W * 0.55, H * 0.4, 52, 0, 7); x.fill(); x.fillStyle = 'rgba(150,150,170,.5)'; for (const [u, v, rr2] of [[0.48, 0.33, 12], [0.62, 0.45, 9], [0.52, 0.5, 7]]) { x.beginPath(); x.arc(W * u, H * v, rr2, 0, 7); x.fill(); }
    x.fillStyle = '#0a0e1c'; x.fillRect(0, H * 0.82, W, H); }, '#e0b04a', 256);
  leafyPlant(g, -3.5, -3.05, 0.95, '#2a8ae8', 831, '#3aa84a');
  { const FC = grp(g, 2.55, 0, -3.18), c = '#5ab89a'; box(0.5, 1.32, 0.6, std(c, { roughness: 0.4, metalness: 0.2 }), 0, 0.66, 0, FC, 0.012);
    for (let k = 0; k < 4; k++) { box(0.46, 0.29, 0.012, std(shade(c, 1.07), { roughness: 0.35, metalness: 0.2 }), 0, 0.18 + k * 0.32, 0.302, FC, 0.006); box(0.14, 0.02, 0.025, chrome, 0, 0.26 + k * 0.32, 0.31, FC, 0.006); noInk(box(0.08, 0.035, 0.004, std('#fbfaf4'), 0, 0.3 + k * 0.32, 0.31, FC, 0)); }
    binders(FC, -0.22, 1.32, 0.02, 0, 4, 9, 0.28); { const TB = grp(FC, 0.12, 1.32, 0.03); box(0.24, 0.05, 0.3, std('#2a2c34'), 0, 0.025, 0, TB, 0.006); papers(TB, 0, 0.04, 0, 0.05, 3, 3); } }
  { const CAL = grp(g, 2.55, 1.95, -3.49); cyl(0.004, 0.004, 0.06, brass, 0, 0.36, 0.01, CAL, 6); box(0.42, 0.6, 0.006, std('#ffffff'), 0, 0, 0.005, CAL, 0.002); noInk(plane(0.4, 0.58, std('#ffffff', { map: canvasTex(400, 580, drawCalendar), roughness: 0.7 }), 0, 0, 0.0095, CAL));
    for (let i = 0; i < 9; i++) noInk(add(new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.002, 4, 8), chrome), -0.16 + i * 0.04, 0.3, 0.012, CAL)); }
  // wall clock on the green wall above the window's right
  { const ck = grp(g, 2.3, 2.45, -3.49); cyl(0.15, 0.15, 0.04, std('#ffd23a', { roughness: 0.4 }), 0, 0, 0.02, ck, 32).rotation.x = P / 2;
    noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.125, 32), std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a22'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(W / 2 + Math.sin(a) * 104 - 4, H / 2 - Math.cos(a) * 104 - 10, 8, 20); }
      x.lineCap = 'round'; x.strokeStyle = '#1a1a22'; x.lineWidth = 12; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 60 * Math.sin(10.4 / 12 * 6.283), H / 2 - 60 * Math.cos(10.4 / 12 * 6.283)); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 90 * Math.sin(0.4 * 6.283), H / 2 - 90 * Math.cos(0.4 * 6.283)); x.stroke(); }), roughness: 0.4 })), 0, 0, 0.041, ck)); }

  // ---- -x wall: oak bookcase of astronomy and space books, a toy flying saucer, a globe; an armchair and a lamp
  { const BC = grp(g, -3.8, 0, -1.4, P / 2), bw = 1.6, bh = 2.1, bd = 0.36;
    box(bw, 0.04, bd, oak, 0, bh, 0, BC, 0.006); box(bw, 0.08, bd, oak, 0, 0.04, 0, BC, 0.006); for (const s of [-1, 1]) box(0.04, bh, bd, oak, s * (bw / 2 - 0.02), bh / 2, 0, BC, 0.006); box(bw, bh, 0.02, std('#f2e2c0', { roughness: 0.8 }), 0, bh / 2, -bd / 2 + 0.01, BC, 0);
    const SY = [0.08, 0.5, 0.92, 1.34, 1.72]; for (const y of SY.slice(1)) box(bw - 0.06, 0.03, bd - 0.02, oak, 0, y, 0, BC, 0.004); box(0.02, bh - 0.1, bd - 0.02, oak, 0.1, bh / 2, 0, BC, 0.004);
    binders(BC, -0.76, 0.1, 0.02, 0, 9, 21, 0.32); spaceBooks(BC, 0.14, 0.1, 0.04, 0, 12, 22, 0.32);
    spaceBooks(BC, -0.76, 0.515, 0.04, 0, 9, 23, 0.32); books(BC, -0.3 + 0.12, 0.515, 0.04, 0, 5, 24, 0.3); { const bx = box(0.3, 0.22, 0.26, std('#d2a868', { roughness: 0.8 }), 0.4, 0.625, 0.03, BC, 0.008); noInk(plane(0.18, 0.08, std('#fbfaf4'), 0.4, 0.64, 0.161, BC)); }
    spaceBooks(BC, -0.76, 0.935, 0.04, 0, 13, 25, 0.32); spaceBooks(BC, 0.14, 0.935, 0.04, 0, 12, 26, 0.32);
    // shelf 4: a toy flying saucer on its stand, a globe, space books, a framed photo
    toySaucer(BC, -0.5, 1.355, 0.04, 1.1, 0.2);
    { const GL = grp(BC, -0.1, 1.355, 0.02); cyl(0.06, 0.07, 0.02, brass, 0, 0.01, 0, GL, 16); cyl(0.008, 0.008, 0.08, brass, 0, 0.05, 0, GL, 6);
      const gt = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#3a8ae8'; c.fillRect(0, 0, W, H); c.fillStyle = '#5ac07a'; for (const [u, v, a, b] of [[0.12, 0.35, 26, 18], [0.22, 0.65, 14, 24], [0.5, 0.3, 34, 14], [0.52, 0.6, 16, 20], [0.75, 0.32, 40, 16], [0.82, 0.7, 14, 10]]) { c.beginPath(); c.ellipse(u * W, v * H, a, b, 0.3, 0, 7); c.fill(); } c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, 8); c.fillRect(0, H - 8, W, 8); });
      const gs = sph(0.11, std('#ffffff', { map: gt, roughness: 0.45 }), 0, 0.2, 0, GL, 24, 16); gs.rotation.z = 0.4; const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.006, 6, 32, P), brass), 0, 0.2, 0, GL); ring.rotation.set(0, P / 2, 0.4); }
    spaceBooks(BC, 0.16, 1.355, 0.04, 0, 7, 27, 0.28); { const f = grp(BC, 0.6, 1.355, 0.05); box(0.14, 0.18, 0.015, std('#e8b43a', { roughness: 0.4 }), 0, 0.09, 0, f, 0.004).rotation.x = -0.12; }
    spaceBooks(BC, -0.76, 1.735, 0.04, 0, 9, 28, 0.3); { const bx2 = box(0.34, 0.2, 0.28, std('#e8453a', { roughness: 0.6 }), 0.0, 1.835, 0.02, BC, 0.008); } spaceBooks(BC, 0.25, 1.735, 0.04, 0, 8, 29, 0.28); }
  { const AC = grp(g, -3.3, 0, 1.2, P / 2 - 0.35), am = std('#2a8a8e', { roughness: 0.75 }); for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) cyl(0.022, 0.015, 0.16, std('#6a3e22'), x, 0.08, z, AC, 8);
    box(0.78, 0.22, 0.74, am, 0, 0.27, 0, AC, 0.06); box(0.62, 0.12, 0.6, std(shade('#2a8a8e', 1.12), { roughness: 0.75 }), 0, 0.42, 0.06, AC, 0.06); box(0.78, 0.5, 0.16, am, 0, 0.62, -0.31, AC, 0.07); for (const s of [-1, 1]) box(0.13, 0.32, 0.72, am, s * 0.33, 0.48, 0, AC, 0.06);
    const cs = box(0.34, 0.3, 0.1, std('#ffd23a', { roughness: 0.8 }), 0.05, 0.62, -0.2, AC, 0.05); cs.rotation.set(-0.2, 0, 0.1); }
  { const FL = grp(g, -3.55, 0, 2.2); cyl(0.14, 0.16, 0.03, brass, 0, 0.015, 0, FL, 18); cyl(0.012, 0.012, 1.55, brass, 0, 0.8, 0, FL, 8);
    cyl(0.16, 0.24, 0.3, std('#fbf0d8', { roughness: 0.85, emissive: '#ffd890', emissiveIntensity: 0.25 }), 0, 1.66, 0, FL, 24); noInk(cyl(0.2, 0.2, 0.004, glowMat('#fff2d0', 1.4), 0, 1.51, 0, FL, 16)).castShadow = false; }
  framed(g, -3.98, 1.75, 1.2, P / 2, 0.56, 0.76, (x, W, H) => drawAlienPoster(x, W, H), '#1a1a22', 512);

  // ---- +x wall: a conspiracy cork board (notes, photos, red string) over a sideboard with paper, a modem and CD-ROMs
  { const CB = grp(g, 3.99, 1.62, -1.2, -P / 2); box(1.24, 0.9, 0.03, std('#6a3e22', { roughness: 0.5 }), 0, 0, 0.015, CB, 0.008);
    noInk(plane(1.16, 0.82, std('#ffffff', { map: canvasTex(1160, 820, (x, W, H) => { const r = rng(5); x.fillStyle = '#c99556'; x.fillRect(0, 0, W, H); for (let i = 0; i < 6000; i++) { const a = r(); x.fillStyle = a < 0.45 ? 'rgba(120,70,30,.35)' : 'rgba(240,200,140,.35)'; x.fillRect(r() * W, r() * H, 2 + r() * 4, 2 + r() * 3); }
      const note = (cx, cy, w, h, rot, bg, t, pc) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.shadowColor = 'rgba(40,20,0,.4)'; x.shadowBlur = 12; x.shadowOffsetX = 5; x.shadowOffsetY = 7; x.fillStyle = bg; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent';
        if (t) ctext(x, t, 0, -h * 0.22, w * 0.86, h * 0.18, '#1e2a6a'); x.fillStyle = '#5a5a68'; for (let i = 0; i < 4; i++) x.fillRect(-w * 0.38, -h * 0.02 + i * h * 0.12, w * (0.7 - (i % 2) * 0.2), 6);
        x.fillStyle = pc; x.beginPath(); x.arc(0, -h / 2 + 16, 12, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(-4, -h / 2 + 12, 4, 0, 7); x.fill(); x.restore(); };
      const photo = (cx, cy, w, h, rot, pc) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.shadowColor = 'rgba(40,20,0,.4)'; x.shadowBlur = 12; x.shadowOffsetX = 5; x.shadowOffsetY = 7; x.fillStyle = '#ffffff'; x.fillRect(-w / 2, -h / 2, w, h); x.shadowColor = 'transparent';
        const gr = x.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#101a40'); gr.addColorStop(1, '#3a4a7a'); x.fillStyle = gr; x.fillRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 50);
        x.fillStyle = '#e8f8ee'; x.beginPath(); x.ellipse(0, -h * 0.12, w * 0.24, h * 0.06, -0.1, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, -h * 0.16, w * 0.1, h * 0.06, -0.1, Math.PI, 0); x.fill();
        x.fillStyle = pc; x.beginPath(); x.arc(0, -h / 2 + 14, 12, 0, 7); x.fill(); x.restore(); };
      const P5 = [[W * 0.2, H * 0.28], [W * 0.5, H * 0.24], [W * 0.82, H * 0.3], [W * 0.3, H * 0.74], [W * 0.68, H * 0.74]];
      note(P5[0][0], P5[0][1], 240, 220, -0.06, '#ffffff', 'NASA', '#e8302a'); note(P5[2][0], P5[2][1], 240, 220, 0.07, '#fff59a', 'ARMY', '#2a6ad8');
      photo(P5[1][0], P5[1][1] + 30, 230, 220, 0.05, '#3cb84a'); note(P5[3][0], P5[3][1], 260, 200, 0.08, '#ffb8d8', 'FREE ENERGY', '#ffd23a'); note(P5[4][0], P5[4][1], 280, 200, -0.05, '#bfe8ff', 'PASSWORD?', '#e8302a');
      // red string from pin to pin
      x.strokeStyle = '#e8101a'; x.lineWidth = 5; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 5; x.shadowOffsetY = 4; const pin = (i) => [P5[i][0], P5[i][1] - (i === 1 ? 70 : (i === 0 || i === 2 ? 94 : 84))];
      for (const [a2, b2] of [[0, 1], [1, 2], [1, 3], [1, 4], [3, 4], [0, 3], [2, 4]]) { const [ax, ay] = pin(a2), [bx, by] = pin(b2); x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 26, bx, by); x.stroke(); } x.shadowColor = 'transparent';
      ctext(x, 'UFO ?', W * 0.5, H * 0.52, 260, 66, '#c4101a'); }), roughness: 0.9 }), 0, 0, 0.032, CB)); }
  { const SB = grp(g, 3.72, 0, -1.2, -P / 2); box(1.3, 0.72, 0.48, std('#2a6ad8', { roughness: 0.45 }), 0, 0.38, 0, SB, 0.014); box(1.34, 0.03, 0.5, oak, 0, 0.755, 0, SB, 0.008); for (const s of [-1, 1]) box(0.04, 0.04, 0.4, blk, s * 0.6, 0.02, 0, SB, 0.006);
    for (let i = 0; i < 3; i++) { box(0.4, 0.6, 0.012, std(shade('#2a6ad8', 1.12), { roughness: 0.4 }), -0.43 + i * 0.43, 0.39, 0.242, SB, 0.006); cyl(0.018, 0.018, 0.02, brass, -0.43 + i * 0.43, 0.6, 0.255, SB, 10).rotation.x = P / 2; }
    for (let i = 0; i < 3; i++) { const rm = box(0.3, 0.06, 0.22, std(['#ffffff', '#ffd23a', '#ffffff'][i], { roughness: 0.6 }), -0.38, 0.8 + i * 0.062, 0.0 + (i % 2) * 0.01, SB, 0.006); rm.rotation.y = (i - 1) * 0.06; noInk(plane(0.16, 0.04, std('#2a6ad8'), -0.38, 0.8 + i * 0.062, 0.111 + (i % 2) * 0.01, SB)); }
    // an external dial-up modem with a row of status lights, and a spindle of CD-ROMs
    { const MD = grp(SB, 0.32, 0.77, 0.02); box(0.26, 0.045, 0.17, std('#e6dcc0', { roughness: 0.5 }), 0, 0.0225, 0, MD, 0.012); box(0.24, 0.006, 0.02, std('#2a2c34'), 0, 0.03, 0.085, MD, 0.002);
      for (let i = 0; i < 7; i++) noInk(box(0.012, 0.007, 0.004, glowMat(i % 3 === 1 ? '#ffb21a' : (i === 6 ? '#ff3a2a' : '#3aff6a'), 2.0), -0.09 + i * 0.028, 0.03, 0.088, MD, 0)).castShadow = false;
      cyl(0.004, 0.004, 0.12, std('#2a2c34'), 0.1, 0.1, -0.05, MD, 6); }
    { const CD = grp(SB, 0.08, 0.77, -0.08); cyl(0.065, 0.065, 0.012, std('#2a2c34', { roughness: 0.4 }), 0, 0.006, 0, CD, 24); cyl(0.006, 0.006, 0.12, std('#2a2c34'), 0, 0.07, 0, CD, 6);
      for (let i = 0; i < 9; i++) noInk(cyl(0.06, 0.06, 0.0035, std(i % 2 ? '#e8ecf4' : '#c8e8ff', { metalness: 0.7, roughness: 0.15 }), 0, 0.016 + i * 0.004, 0, CD, 24));
      const lid = cyl(0.068, 0.068, 0.08, new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }), 0, 0.055, 0, CD, 24); lid.castShadow = false; lid.userData.noInk = true; }
    mug(SB, -0.02, 0.77, 0.06, '#2a8a5a', 1); }

  // ---- +z wall: sofa under a big painting, a coat stand, the door (x 2.45..3.35) with a hallway behind
  { const SF = grp(g, -0.6, 0, 3.05, P), sm = std('#e8a632', { roughness: 0.75 }), sm2 = std(shade('#e8a632', 0.88), { roughness: 0.75 });
    for (const [x, z] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]]) cyl(0.025, 0.018, 0.14, std('#6a3e22'), x, 0.07, z, SF, 8);
    box(1.9, 0.24, 0.78, sm2, 0, 0.26, 0, SF, 0.06); for (const s of [-1, 1]) box(0.86, 0.13, 0.66, sm, s * 0.44, 0.44, 0.06, SF, 0.06); box(1.9, 0.48, 0.18, sm2, 0, 0.62, -0.32, SF, 0.07); for (const s of [-1, 1]) box(0.16, 0.36, 0.78, sm2, s * 0.92, 0.5, 0, SF, 0.07);
    for (const [x, c, rz] of [[-0.6, '#c4282a', 0.15], [0.62, '#2a8a8e', -0.12], [0.2, '#fbf4e4', 0.05]]) { const cs = box(0.36, 0.34, 0.11, std(c, { roughness: 0.8 }), x, 0.66, -0.17, SF, 0.05); cs.rotation.set(-0.22, 0, rz); }
    const th = box(0.5, 0.03, 0.5, std('#3a6ad8', { roughness: 0.9 }), 0.55, 0.52, 0.12, SF, 0.01); th.rotation.y = 0.3; }
  framed(g, -0.6, 1.75, 3.5, P, 1.3, 0.8, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e1450'); gr.addColorStop(0.7, '#5a2a9a'); gr.addColorStop(1, '#e8608a'); x.fillStyle = gr; x.fillRect(0, 0, W, H); const r = rng(33);
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; x.beginPath(); x.arc(r() * W, r() * H * 0.7, 0.8 + r() * 2.2, 0, 7); x.fill(); }
    const cx = W * 0.66, cy = H * 0.36, R = H * 0.2; x.save(); x.translate(cx, cy); x.rotate(-0.3); x.strokeStyle = '#f8e0b0'; x.lineWidth = 14; x.beginPath(); x.ellipse(0, 0, R * 2.1, R * 0.5, 0, Math.PI, Math.PI * 2); x.stroke(); x.restore();
    const pg = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R); pg.addColorStop(0, '#ffe0a0'); pg.addColorStop(1, '#d8803a'); x.fillStyle = pg; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
    x.fillStyle = 'rgba(160,80,30,.35)'; for (let k = 0; k < 4; k++) x.fillRect(cx - R, cy - R * 0.5 + k * R * 0.3, R * 2, R * 0.1);
    x.save(); x.translate(cx, cy); x.rotate(-0.3); x.strokeStyle = '#fff0c8'; x.lineWidth = 14; x.beginPath(); x.ellipse(0, 0, R * 2.1, R * 0.5, 0, 0, Math.PI); x.stroke(); x.restore();
    x.fillStyle = '#c8b8d8'; x.beginPath(); x.arc(W * 0.2, H * 0.24, 30, 0, 7); x.fill();
    x.fillStyle = '#3a2a5a'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * 0.8); for (let i = 0; i <= 12; i++) x.lineTo(i * W / 12, H * (0.8 + 0.06 * Math.sin(i * 1.7))); x.lineTo(W, H); x.fill(); }, '#e0b04a', 768);
  // side table with a table lamp and books beside the sofa; a wall shelf above with a trailing plant and photos
  { const STb = grp(g, 0.75, 0, 3.15), wd = std('#6a3e22', { roughness: 0.5 }); cyl(0.24, 0.24, 0.03, oak, 0, 0.56, 0, STb, 28); cyl(0.03, 0.03, 0.54, wd, 0, 0.28, 0, STb, 10); cyl(0.17, 0.19, 0.03, wd, 0, 0.015, 0, STb, 20);
    books(STb, -0.16, 0.575, -0.02, 0.3, 3, 41, 0.06).rotation.set(0, 0.3, P / 2); cyl(0.08, 0.1, 0.03, std('#2a8a8e', { roughness: 0.4 }), 0.08, 0.59, -0.04, STb, 18); cyl(0.014, 0.014, 0.28, brass, 0.08, 0.73, -0.04, STb, 8);
    cyl(0.1, 0.15, 0.18, std('#fbf0d8', { roughness: 0.85, emissive: '#ffd890', emissiveIntensity: 0.3 }), 0.08, 0.92, -0.04, STb, 22); noInk(cyl(0.13, 0.13, 0.004, glowMat('#fff2d0', 1.3), 0.08, 0.828, -0.04, STb, 16)).castShadow = false;
    mug(STb, -0.08, 0.575, 0.1, '#ffffff', 0.5); }
  pointLight(set, '#ffe2b0', 0.4, 2.2, 0.83, 0.95, 3.0, g, 'lamp');
  { const WS = grp(g, 1.05, 1.62, 3.37, P), wd = std('#6a3e22', { roughness: 0.5 }); box(0.9, 0.035, 0.24, oak, 0, 0, 0, WS, 0.006); for (const s2 of [-1, 1]) box(0.03, 0.12, 0.2, brass, s2 * 0.36, -0.07, -0.02, WS, 0.004);
    { const pot = cyl(0.07, 0.055, 0.12, std('#e8643a', { roughness: 0.55 }), -0.26, 0.078, 0, WS, 16); const lm = std('#3aa84a', { roughness: 0.5 }), lm2 = std('#2a8a3a', { roughness: 0.5 }); const r = rng(55);
      for (let i = 0; i < 26; i++) { const hang = r() * 0.55, a = r() * P * 2, lf = sph(0.03, i % 2 ? lm : lm2, -0.26 + Math.cos(a) * 0.08 + (r() - 0.5) * 0.06, 0.14 - hang, 0.06 + Math.sin(a) * 0.05 + hang * 0.05, WS, 8, 6); lf.scale.set(1.2, 0.5, 1); } }
    for (const [x, c, h] of [[0.02, '#e0b04a', 0.2], [0.2, '#2a2a30', 0.16]]) { const f = grp(WS, x, 0.018, 0.02); box(0.15, h, 0.015, std(c, { roughness: 0.4, metalness: c === '#e0b04a' ? 0.5 : 0 }), 0, h / 2, 0, f, 0.004).rotation.x = -0.1;
      noInk(plane(0.11, h - 0.04, std('#ffffff', { map: canvasTex(110, 150, (c2, W, H) => { c2.fillStyle = x > 0.1 ? '#ffb070' : '#7ac8ff'; c2.fillRect(0, 0, W, H); c2.fillStyle = '#f4efe6'; c2.beginPath(); c2.arc(W / 2, H * 0.45, 22, 0, 7); c2.fill(); c2.fillStyle = '#2a4a8a'; c2.fillRect(W * 0.25, H * 0.65, W * 0.5, H); }), roughness: 0.4 }), 0, h / 2, 0.009, f)).rotation.x = -0.1; }
    books(WS, 0.29, 0.018, 0, 0, 3, 42, 0.18); }
  // chest of drawers with a small CRT TV, a vase of tulips and a round mirror (+z wall, left of the sofa)
  { const DR2 = grp(g, -2.35, 0, 3.22, P), dm = std('#2a8a8e', { roughness: 0.45 }); box(1.1, 0.8, 0.46, dm, 0, 0.42, 0, DR2, 0.014); box(1.14, 0.035, 0.5, oak, 0, 0.835, 0, DR2, 0.008);
    for (const s2 of [-1, 1]) for (const z2 of [-1, 1]) cyl(0.025, 0.018, 0.04, std('#6a3e22'), s2 * 0.5, 0.02, z2 * 0.18, DR2, 8);
    for (let i = 0; i < 3; i++) { box(1.02, 0.22, 0.012, std(shade('#2a8a8e', 1.12), { roughness: 0.4 }), 0, 0.17 + i * 0.245, 0.232, DR2, 0.006); for (const s2 of [-1, 1]) noInk(sph(0.022, brass, s2 * 0.28, 0.17 + i * 0.245, 0.25, DR2, 10, 8)); }
    { const TV = grp(DR2, -0.15, 0.852, -0.05); box(0.62, 0.42, 0.12, std('#2a2c34', { roughness: 0.4 }), 0, 0.26, 0, TV, 0.03); box(0.46, 0.32, 0.26, std('#22242a', { roughness: 0.4 }), 0, 0.24, -0.17, TV, 0.06); noInk(box(0.04, 0.012, 0.004, glowMat('#ff3a2a', 1.6), 0.24, 0.07, 0.062, TV, 0)).castShadow = false;
      noInk(plane(0.5, 0.3, new THREE.MeshBasicMaterial({ map: canvasTex(580, 340, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a8ae8'); gr.addColorStop(1, '#8ad0f4'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.fillRect(0, H * 0.7, W, H); c.fillStyle = '#c4282a'; c.fillRect(0, H * 0.78, W, H * 0.12); ctext(c, 'NEWS', W * 0.2, H * 0.84, W * 0.3, 30, '#ffffff'); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(W * 0.7, H * 0.35, 50, 0, 7); c.fill(); }), toneMapped: false }), 0, 0.28, 0.061, TV)); }
    { const VS = grp(DR2, 0.36, 0.852, 0.0); cyl(0.06, 0.045, 0.22, std('#ffffff', { roughness: 0.2 }), 0, 0.11, 0, VS, 16); const r = rng(61);
      for (let i = 0; i < 6; i++) { const a = i / 6 * P * 2, st = cyl(0.005, 0.005, 0.26, std('#3a8a3a'), Math.cos(a) * 0.03, 0.32, Math.sin(a) * 0.03, VS, 5); st.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
        const fl = sph(0.032, std(['#e8302a', '#ffd23a', '#ff7aa8'][i % 3], { roughness: 0.5 }), Math.cos(a) * 0.065, 0.46, Math.sin(a) * 0.065, VS, 10, 8); fl.scale.set(0.85, 1.25, 0.85); } }
    { const MR = grp(g, -2.35, 1.72, 3.48, P); add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 40), brass), 0, 0, 0.02, MR); noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.29, 40), std('#cfe6f8', { metalness: 0.6, roughness: 0.12 })), 0, 0, 0.015, MR)); } }
  // coat stand with a navy coat, a red scarf and a grey cap
  { const CS = grp(g, 1.75, 0, 3.15), wd = std('#6a3e22', { roughness: 0.5 }); for (let i = 0; i < 3; i++) { const a = i / 3 * P * 2, l = box(0.32, 0.03, 0.04, wd, Math.cos(a) * 0.13, 0.03, Math.sin(a) * 0.13, CS, 0.01); l.rotation.y = -a; }
    cyl(0.022, 0.026, 1.8, wd, 0, 0.9, 0, CS, 10); sph(0.04, wd, 0, 1.82, 0, CS, 12, 10); for (let i = 0; i < 4; i++) { const a = i / 4 * P * 2 + 0.4, h = cyl(0.01, 0.01, 0.16, wd, Math.cos(a) * 0.06, 1.68, Math.sin(a) * 0.06, CS, 6); h.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); }
    { const cm = std('#c8843a', { roughness: 0.85 }), cm2 = std('#a86a2a', { roughness: 0.85 }), CO = grp(CS, 0, 0, -0.06);   // camel winter coat on a hook, facing +z... toward the room (-z)
      const bd = new THREE.CylinderGeometry(0.15, 0.24, 0.95, 16, 1); bd.scale(1, 1, 0.55); add(new THREE.Mesh(bd, cm), 0, 1.2, 0, CO);
      for (const s of [-1, 1]) { const sl = cyl(0.05, 0.065, 0.62, cm2, s * 0.17, 1.33, 0.0, CO, 10); sl.rotation.z = s * 0.12; }
      const col = add(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 8, 16), cm2), 0, 1.66, 0, CO); col.rotation.x = P / 2; col.scale.set(1, 0.7, 1);
      box(0.012, 0.8, 0.02, cm2, 0.0, 1.2, -0.135, CO, 0.004); for (let i = 0; i < 4; i++) noInk(sph(0.016, std('#3a2414'), 0.03, 0.92 + i * 0.16, -0.14, CO, 8, 6));
      for (const s of [-1, 1]) box(0.11, 0.012, 0.05, cm2, s * 0.1, 1.0, -0.12, CO, 0.004); }
    const sc = box(0.09, 0.8, 0.04, std('#c4282a', { roughness: 0.85 }), 0.16, 1.3, 0.04, CS, 0.03); sc.rotation.z = 0.05; for (let i = 0; i < 4; i++) noInk(box(0.092, 0.03, 0.042, std('#fdb913'), 0.16, 0.98 + i * 0.07, 0.04, CS, 0.01)).rotation.z = 0.05;
    const cap = sph(0.12, std('#5a5e6a', { roughness: 0.9 }), -0.05, 1.86, 0.06, CS, 14, 8); cap.scale.set(1, 0.45, 1.1); }
  // the door: white panelled leaf, brass handle; hinge at (2.45, 0, 3.5), leaf toward +x, opens into the room
  { const DF = grp(g, 2.9, 0, 3.5); for (const s of [-1, 1]) box(0.08, 2.16, 0.24, white, s * 0.49, 1.08, 0, DF, 0.01); box(1.06, 0.08, 0.24, white, 0, 2.14, 0, DF, 0.01);
    const DR = grp(g, 2.45, 0, 3.47); U.door = DR; const leaf = std('#fbf8f2', { roughness: 0.4 }), pnl = std('#f0ebe0', { roughness: 0.4 });
    box(0.9, 2.08, 0.045, leaf, 0.45, 1.04, 0.0, DR, 0.01); for (const [y, h] of [[0.5, 0.7], [1.5, 0.9]]) { box(0.66, h, 0.012, pnl, 0.45, y, -0.026, DR, 0.006); box(0.66, h, 0.012, pnl, 0.45, y, 0.026, DR, 0.006); }
    for (const s of [-1, 1]) { const hd = grp(DR, 0.8, 1.02, s * 0.03); box(0.04, 0.14, 0.01, brass, 0, 0, 0, hd, 0.004); const lv = box(0.12, 0.02, 0.02, brass, -0.05, 0.03, s * 0.02, hd, 0.006); }
    U.doorOpen = (k) => { DR.rotation.y = Math.max(0, Math.min(1, k)) * 1.6; };
    // light switch and a small hallway beyond the door (warm light, a coat hook rail, a runner)
    box(0.08, 0.12, 0.015, white, 2.2, 1.2, 3.49, g, 0.006);
    tbox(1.6, 0.2, 2.0, T.floor, 1.6, 2.9, -0.1, 4.6, g, { roughness: 0.55 }).userData.noInk = true; tbox(0.2, Ht, 2.0, T.hall, 2.4, 2.0, Ht / 2, 4.6, g).userData.noInk = true; tbox(0.2, Ht, 2.0, T.hall, 2.4, 3.8, Ht / 2, 4.6, g).userData.noInk = true;
    tbox(1.6, Ht, 0.2, T.hall, 2.4, 2.9, Ht / 2, 5.6, g).userData.noInk = true; tbox(1.6, 0.2, 2.0, T.ceil, 2, 2.9, Ht + 0.1, 4.6, g).userData.noInk = true;
    { const rn = plane(0.7, 1.6, std('#2a6a4a', { roughness: 0.95 }), 2.9, 0.005, 4.6, g); rn.rotation.x = -P / 2; rn.userData.noInk = true; }
    framed(g, 2.9, 1.6, 5.5, P, 0.5, 0.36, (x, W, H) => { x.fillStyle = '#ff8a2a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(W / 2, H / 2, H * 0.3, 0, 7); x.fill(); }, '#2a2a30', 256);
    noInk(box(0.3, 0.02, 0.3, glowMat('#fff2d8', 1.4), 2.9, Ht - 0.02, 4.6, g, 0)).castShadow = false; }

  // ---- lights: dusk glow through the window (rose and lilac), the pendant, the desk lamp, monitor glow on the face, floor lamp
  pointLight(set, '#ffd8c0', 1.4, 7, 0, 1.9, -2.9, g, 'fixed'); pointLight(set, '#e8d0ff', 0.8, 6, -1.6, 1.7, -2.6, g, 'fixed'); pointLight(set, '#ffd0d8', 0.8, 6, 1.6, 1.7, -2.6, g, 'fixed');
  pointLight(set, '#ffdcb0', 1.3, 7, 0.2, 2.0, 0.5, g, 'lamp'); pointLight(set, '#f4f0ff', 0.8, 7, 0, 1.8, 2.4, g, 'fixed'); pointLight(set, '#fff0dc', 0.6, 5, -2.8, 1.8, 0, g, 'fixed'); pointLight(set, '#fff0dc', 0.6, 5, 2.9, 1.8, -0.5, g, 'fixed');
  pointLight(set, '#ffe2b8', 0.65, 1.6, -0.3, 1.15, -1.45, g, 'lamp');   // desk lamp pool
  pointLight(set, '#bfe0ff', 0.28, 1.2, 0, 1.15, -1.45, g, 'fixed');     // monitor glow on his face
  pointLight(set, '#ffe2b0', 0.5, 3, -3.55, 1.5, 2.2, g, 'lamp'); pointLight(set, '#fff2d8', 0.8, 3.5, 2.9, 2.2, 4.6, g, 'fixed');
  pointLight(set, '#ffb0a0', 0.9, 30, 0, 3, -6, g, 'fixed');             // pink dusk fill on the roofs outside
  pointLight(set, '#c8a0ff', 0.6, 30, -6, 6, -10, g, 'fixed');            // lilac sky light on the far roofs
  ink(g, 0.009); vil.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  U.printOut(1); g.updateMatrixWorld(true); const slot = wp(U.printerSheet), tray = wp(U.sheet.mesh); U.printOut(0);
  U.anchors = { seatH: 0.48, seat: [0, 0.48, -0.8, P], seatFloor: [0, 0, -0.8, P], deskTop: [0, 0.75, -1.6], keyboard: [0, 0.75, -1.42],
    screenCentre: wp(U.screen.mesh), screenSize: [SW, SH], laptopScreen: wp(U.laptop.mesh), stamp: [-0.24, 0.75, -1.35], inkPad: [-0.33, 0.75, -1.3], invoices: [-0.62, 0.75, -1.36],
    printer: [1.3, 0.75, -1.62], printerSlot: slot, printerTray: tray, printerStand: [1.3, 0, -0.78, P], printerStandSide: [0.85, 0, -1.05, -P / 2 - 0.5],
    window: [-1.0, 0, -2.85, P], windowFacingIn: [-1.0, 0, -2.85, 0.3], windowR: [1.05, 0, -2.85, P],
    door: [2.9, 0, 2.85, P], doorOutside: [2.9, 0, 4.5, P], doorHinge: [2.45, 0, 3.5], sofa: [-0.6, 0.48, 2.85, P], coatStand: [1.75, 0, 2.75, 0],
    bookcase: [-3.15, 0, -1.4, -P / 2], corkBoard: [3.3, 0, -1.2, P / 2], filing: [2.55, 0, -2.5, P], mid: [0.9, 0, 0.6, P], extras: [[-1.6, 0, 0.8, 2.4], [1.8, 0, 1.4, -2.2], [-2.6, 0, -2.4, 0.4]] };
  U.cams = {
    wide: { p: [2.45, 1.95, 1.75], l: [-0.2, 0.98, -2.3], fov: 62 },
    desk: { p: [0.85, 1.58, -0.05], l: [0.02, 1.1, -1.82], fov: 46 },
    face: { p: [0.58, 1.32, -1.98], l: [0.0, 1.2, -0.8], fov: 52 },
    printer: { p: [0.62, 1.32, -0.5], l: [1.3, 0.92, -1.48], fov: 44 },
    screen: { p: [0.0, 1.2, -0.3], l: [0.0, 1.15, -1.82], fov: 40 },
    window: { p: [1.15, 1.55, -2.25], l: [-0.9, 1.45, -3.2], fov: 56 },
    stamp: { p: [-0.05, 1.12, -0.95], l: [-0.32, 0.78, -1.34], fov: 36 },
    door: { p: [0.4, 1.55, -1.3], l: [2.7, 1.2, 3.3], fov: 50 },
  };
  return g; }
