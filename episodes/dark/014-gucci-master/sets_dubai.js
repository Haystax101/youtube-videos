// Set for dark story 014 "gucci master" (007/009/011/013 sticky family): Ray Hushpuppi's luxury penthouse in Dubai,
// 2019-2020, golden-hour daylight. One big open-plan room x -6..6, z -5..5, ceiling 3.6 m (white with a gold-lit cove);
// glossy cream marble floor; white panelled walls with gold mouldings. A full floor-to-ceiling glass wall at z = -5 (gold
// mullions, a sliding terrace door in the bay x 3..5) over a terrace (teak deck, loungers, hot tub, glass balustrade)
// and a generic glass-tower skyline: 3D towers for parallax in front of a painted desert-haze city with the sea on the left.
// HERO "posting spot" centred at (0, 0, 0): a big curved cream sofa wrapping a round gold-and-glass coffee table (table
// centre 0, 0, 0.25); the sofa faces +z. A phone on a tripod inside a ring light at (0, 1.5, 3.5) faces the sofa.
// Shopping bags and shoe boxes either side of the posing spot; a watch / chain / cash tray on the table; a big TV on the
// +x wall (dark green marble feature wall); a walk-in wardrobe through a gold arch in the -x wall (z 0.4..2.4); dining
// table with a crystal chandelier (-x, near the window); a marble bar island with stools and a lit back bar (+x, near the
// window); the front double door in the +z wall (x 2.6..4.4) with a lobby corridor and lift behind it.
// Builder adds one child Group to `set`; userData: phoneScreen, phone, tv, tvScreen, door, door2, doorOpen, windowBg,
// anchors, cams. Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
// DOOR: U.door (left leaf, hinge x 2.62) opens INWARD (into the room) with POSITIVE rotation.y; U.door2 (right leaf, hinge
// x 4.38) opens inward with NEGATIVE rotation.y. U.doorOpen(k) sets both (k 0 shut .. 1 = 95 degrees open).
// Screens: U.phoneScreen / U.tv are the screen meshes (PlaneGeometry 0.07 x 0.15 / 1.6 x 0.9, MeshBasicMaterial with a
// CanvasTexture map). U.phone / U.tvScreen = { canvas, ctx, tex, mesh } to redraw (set tex.needsUpdate = true).
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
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
function liveScreen(w, h, cw, chh, draw) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); mesh.userData.noInk = true; mesh.userData.noCheck = true;
  return { canvas, ctx, tex, mesh }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
// an annular sector (sofa parts): arc centre (cx, cz), radii r0..r1, angles a0..a1 where a = PI is straight behind (-z)
// and a point is (cx + r sin a, cz + r cos a); spans y0..y1 with rounded (bevelled) edges.
function arcSeg(p, cx, cz, r0, r1, a0, a1, y0, y1, mat, bev = 0.035) { if (a1 < a0) [a0, a1] = [a1, a0]; const t0 = a0 - Math.PI / 2, t1 = a1 - Math.PI / 2, sh = new THREE.Shape();
  sh.moveTo(r1 * Math.cos(t0), r1 * Math.sin(t0)); sh.absarc(0, 0, r1, t0, t1, false); sh.lineTo(r0 * Math.cos(t1), r0 * Math.sin(t1)); sh.absarc(0, 0, r0, t1, t0, true);
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.005, y1 - y0 - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 48 });
  const m = add(new THREE.Mesh(g, mat), cx, y0 + bev, cz, p); m.rotation.x = -Math.PI / 2; return m; }
// gold moulding rectangle on a wall (local frame: wall plane = xy, faces +z)
function mould(p, w, h, x, y, z, mat, t = 0.035) { box(w, t, t, mat, x, y + h / 2, z, p, 0.008); box(w, t, t, mat, x, y - h / 2, z, p, 0.008); box(t, h, t, mat, x - w / 2, y, z, p, 0.008); box(t, h, t, mat, x + w / 2, y, z, p, 0.008); }

// ---------------- painted textures ----------------
function plasterTex({ base = '#f6f0e4', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(120,100,80)', 'rgb(255,255,250)'], 0.01, 0.025, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.6 });
}
// polished marble: big square slabs (2 x 2 per repeat), soft cloudy base, wandering grey and gold veins, fine grout joints
function marbleTex({ base = '#f6f1e8', vein = 'rgba(140,128,120,', gold = 'rgba(210,165,80,', seed = 21, n = 2, grout = '#d6ccbc' } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H);
    K.blotch(x, W, H, r, 50, ['rgb(220,205,190)', 'rgb(255,255,255)'], 0.08, 0.18, 60, 220);
    const veins = (n0, col, a0, a1, lw) => { for (let i = 0; i < n0; i++) { let px = r() * W, py = r() * H, ang = r() * 6.28; x.strokeStyle = col + (a0 + r() * (a1 - a0)) + ')'; x.lineWidth = lw * (0.5 + r()); x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 40; k++) { ang += (r() - 0.5) * 0.7; px += Math.cos(ang) * 18; py += Math.sin(ang) * 18; x.lineTo(px, py); } x.stroke();
      if (r() < 0.5) { x.lineWidth *= 0.4; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 14; k++) { ang += (r() - 0.5) * 1.1; px += Math.cos(ang) * 14; py += Math.sin(ang) * 14; x.lineTo(px, py); } x.stroke(); } } };
    veins(6, vein, 0.07, 0.15, 1.6); veins(12, vein, 0.035, 0.07, 8); veins(4, gold, 0.12, 0.22, 1.6);
    const s = W / n; x.fillStyle = grout; hx.fillStyle = '#404040'; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 1.5, 0, 3, H); x.fillRect(0, i * s - 1.5, W, 3); hx.fillRect(i * s - 2, 0, 4, H); hx.fillRect(0, i * s - 2, W, 4); }
  }, { strength: 1.2 });
}
function deckTex() { return K.planks(THREE, { base: '#c8874a', n: 10, seed: 731, nails: false, butt: true }); }
function walnutTex(seed = 741) { return K.planks(THREE, { base: '#6a3e24', n: 6, seed, nails: false, butt: false, vary: 0.1 }); }

// ---------------- painted backdrop: generic glass-tower city at golden hour, desert haze, sea on the left ----------------
// plane 300 x 130 m scaled x2 at z -220 (so 600 x 260, horizon v = H * 0.527 stays at eye level y 1.5); u 0..W spans world x -340..260.
export function drawDubai(x, W, H, seed = 14) { const r = rng(seed), hy = H * 0.527, ux = (wx) => (wx + 170) / 300 * W;
  const g = x.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, '#2a6ad0'); g.addColorStop(0.35, '#5aa0ea'); g.addColorStop(0.68, '#a8d4f4'); g.addColorStop(0.86, '#ffe2b0'); g.addColorStop(1, '#ffc888'); x.fillStyle = g; x.fillRect(0, 0, W, hy + 2);
  // low golden sun, big soft glow
  const sx = ux(25), sy = hy - H * 0.12; const sg = x.createRadialGradient(sx, sy, 10, sx, sy, H * 0.45); sg.addColorStop(0, 'rgba(255,236,180,.95)'); sg.addColorStop(0.15, 'rgba(255,214,140,.55)'); sg.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = sg; x.fillRect(0, 0, W, hy); x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(sx, sy, H * 0.035, 0, 7); x.fill();
  // wispy peach clouds
  for (let i = 0; i < 14; i++) { const cx = r() * W, cy = H * (0.06 + r() * 0.3), s = 40 + r() * 90; x.fillStyle = `rgba(255,${235 + Math.floor(r() * 20)},${225 + Math.floor(r() * 25)},.8)`; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + (k - 2) * s * 0.7, cy - (k % 2) * s * 0.18, s * 0.9, s * 0.2, 0, 0, 7); x.fill(); } }
  // ground below the horizon: sandy city floor seen from high up
  const gg = x.createLinearGradient(0, hy, 0, H); gg.addColorStop(0, '#f0d8b0'); gg.addColorStop(0.3, '#e8cfa0'); gg.addColorStop(1, '#dcc49a'); x.fillStyle = gg; x.fillRect(0, hy, W, H - hy);
  // the sea on the left: coastline running from the horizon down-left
  const coast = (v) => ux(-10) - (v - hy) * 1.25;   // u of the shore at row v
  const sea = x.createLinearGradient(0, hy, 0, H); sea.addColorStop(0, '#7ac8e0'); sea.addColorStop(0.15, '#2ab4c8'); sea.addColorStop(1, '#1a84c0'); x.fillStyle = sea;
  x.beginPath(); x.moveTo(0, hy); x.lineTo(coast(hy), hy); for (let v = hy; v <= H; v += 20) x.lineTo(coast(v) + Math.sin(v * 0.05) * 14, v); x.lineTo(0, H); x.fill();
  x.strokeStyle = '#fff2d0'; x.lineWidth = 10; x.beginPath(); for (let v = hy; v <= H; v += 20) x.lineTo(coast(v) + Math.sin(v * 0.05) * 14 + 6, v); x.stroke();   // beach
  x.fillStyle = 'rgba(255,250,220,.55)'; for (let i = 0; i < 260; i++) { const v = hy + Math.pow(r(), 1.5) * (H - hy), u = r() * coast(v); x.fillRect(u, v, 6 + r() * 30 * (v - hy) / (H - hy), 2 + (v - hy) / H * 4); }   // glitter
  // marina boats and a breakwater
  for (let i = 0; i < 18; i++) { const v = hy + 30 + r() * (H - hy) * 0.6, u = coast(v) - 30 - r() * 260; x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(u, v, 6 + v / H * 10, 2 + v / H * 3, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(u + 6, v, 30, 1.5); }
  // city blocks on land: rows of roofs, roads, green strips, pools (perspective: rows grow toward the bottom)
  const HC = ['#f4e6cc', '#e8d6b8', '#ffffff', '#f6dcb8', '#d8c8b0', '#ecd0a8', '#f8eedc'];
  for (let row = 0; row < 26; row++) { const k = row / 25, v = hy + 6 + Math.pow(k, 1.6) * (H - hy - 6), bh = 6 + k * 46; let u = coast(v) + 20;
    x.fillStyle = 'rgba(120,110,100,.55)'; x.fillRect(coast(v) + 10, v - 2, W, 2 + k * 5);   // road
    if (row % 5 === 2) { x.fillStyle = '#5ab84a'; x.fillRect(coast(v) + 10, v + 2, W, 2 + k * 6); }
    while (u < W) { const bw = (14 + r() * 40) * (0.4 + k * 1.6); const c = HC[Math.floor(r() * HC.length)]; x.fillStyle = shade(c, 0.82); x.fillRect(u, v, bw, bh); x.fillStyle = c; x.fillRect(u + 2, v, bw - 4, bh * 0.62);
      if (r() < 0.12) { x.fillStyle = '#3ad0e0'; x.fillRect(u + bw * 0.2, v + bh * 0.15, bw * 0.4, bh * 0.25); }
      if (r() < 0.2) { x.fillStyle = '#3aa84a'; x.beginPath(); x.arc(u + bw * 0.8, v + bh * 0.3, 3 + k * 6, 0, 7); x.fill(); }
      u += bw + 3 + k * 6; } }
  // a highway sweeping across the land, lined with palms
  x.strokeStyle = '#8a8478'; x.lineWidth = 26; x.beginPath(); x.moveTo(ux(-6), hy + 4); x.bezierCurveTo(ux(20), hy + 120, ux(60), H * 0.75, ux(130), H * 0.82); x.stroke();
  x.strokeStyle = '#ffffff'; x.lineWidth = 2; x.setLineDash([16, 14]); x.stroke(); x.setLineDash([]);
  // far towers across the horizon (hazy blue), then mid towers (teal / blue / gold glass with window grids and crowns)
  const tower = (u, w, h, col, hz) => { const v = hy - h; x.fillStyle = col; x.fillRect(u, v, w, h + 4);
    x.fillStyle = shade(col, 0.82); x.fillRect(u + w * 0.62, v, w * 0.38, h + 4);
    if (w > 14) { x.fillStyle = 'rgba(255,255,255,.28)'; for (let fy = v + 8; fy < hy; fy += 9) x.fillRect(u + 2, fy, w - 4, 2); x.fillStyle = 'rgba(255,240,200,.35)'; x.fillRect(u + 3, v + 4, w * 0.18, h); }
    const cr = r(); x.fillStyle = shade(col, 1.1); if (cr < 0.3) { x.beginPath(); x.moveTo(u, v); x.lineTo(u + w / 2, v - w * 0.7); x.lineTo(u + w, v); x.fill(); }
    else if (cr < 0.55) { x.fillRect(u + w * 0.2, v - h * 0.06, w * 0.6, h * 0.06); x.fillRect(u + w * 0.38, v - h * 0.12, w * 0.24, h * 0.06); }
    else if (cr < 0.7) { x.fillStyle = '#e8c070'; x.fillRect(u + w * 0.47, v - h * 0.16, Math.max(2, w * 0.06), h * 0.16); }
    if (hz) { x.fillStyle = `rgba(255,226,180,${hz})`; x.fillRect(u, v - h * 0.2, w, h * 1.3); } };
  for (let i = 0; i < 70; i++) { const u = ux(-12) + r() * (W - ux(-25)), w = 10 + r() * 26; tower(u, w, H * (0.03 + r() * 0.1), ['#9ab8d8', '#a8c4dc', '#b8c8d8', '#c8c0b8'][i % 4], 0.35); }
  const TC = ['#2aa8c0', '#3a8ad8', '#e8b84a', '#5ac8d8', '#f4f0e8', '#2a6ab8', '#d8a050', '#7ad0e0'];
  for (let i = 0; i < 46; i++) { const u = ux(-8) + r() * (W - ux(-20)), w = 22 + r() * 50; tower(u, w, H * (0.06 + Math.pow(r(), 1.6) * 0.32), TC[i % TC.length], 0.12); }
  // a far shore across the bay with a few small towers
  for (let i = 0; i < 16; i++) { const u = r() * ux(-16), w = 6 + r() * 12; tower(u, w, H * (0.01 + r() * 0.04), '#b0c4d8', 0.4); }
  // horizon haze
  const hz = x.createLinearGradient(0, hy - H * 0.08, 0, hy + H * 0.06); hz.addColorStop(0, 'rgba(255,224,176,0)'); hz.addColorStop(0.55, 'rgba(255,224,176,.55)'); hz.addColorStop(1, 'rgba(255,224,176,0)'); x.fillStyle = hz; x.fillRect(0, hy - H * 0.08, W, H * 0.14);
}
// default TV picture: a bright synthwave beach sunset (music channel), with a LIVE bug
export function drawTV(x, W, H) { const g = x.createLinearGradient(0, 0, 0, H * 0.62); g.addColorStop(0, '#3a1a8a'); g.addColorStop(0.5, '#d83a9a'); g.addColorStop(1, '#ffb04a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ffe060'; x.beginPath(); x.arc(W / 2, H * 0.6, H * 0.26, Math.PI, 0); x.fill(); x.fillStyle = '#d83a9a'; for (let i = 0; i < 6; i++) x.fillRect(0, H * (0.42 + i * 0.03), W, 4 + i * 2);
  const s = x.createLinearGradient(0, H * 0.6, 0, H); s.addColorStop(0, '#2a3ab8'); s.addColorStop(1, '#1a1a5a'); x.fillStyle = s; x.fillRect(0, H * 0.6, W, H * 0.4);
  x.strokeStyle = '#ff5ad8'; x.lineWidth = 3; for (let i = -10; i <= 10; i++) { x.beginPath(); x.moveTo(W / 2 + i * 20, H * 0.6); x.lineTo(W / 2 + i * 160, H); x.stroke(); } for (let i = 0; i < 6; i++) { const y = H * 0.6 + Math.pow(i / 6, 1.8) * H * 0.4; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  for (const [px, s2] of [[W * 0.1, 1], [W * 0.88, 1.2], [W * 0.2, 0.7]]) { x.strokeStyle = '#1a0a2a'; x.lineWidth = 12 * s2; x.beginPath(); x.moveTo(px, H * 0.95); x.quadraticCurveTo(px + 20 * s2, H * 0.6, px + 40 * s2, H * 0.32); x.stroke(); x.fillStyle = '#1a0a2a';
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; x.beginPath(); x.ellipse(px + 40 * s2 + Math.cos(a) * 60 * s2, H * 0.32 + Math.sin(a) * 20 * s2, 70 * s2, 10 * s2, a, 0, 7); x.fill(); } }
  rr(x, W - 150, 26, 120, 50, 10); x.fillStyle = '#e8262a'; x.fill(); x.fillStyle = '#fff'; x.font = '800 34px Poppins'; x.fillText('LIVE', W - 128, 63); }
// default phone screen: a front-camera posting UI (warm feed, red LIVE badge, hearts, follower count). Generic, no logos.
export function drawPhone(x, W, H) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffcf8a'); g.addColorStop(0.5, '#f6a86a'); g.addColorStop(1, '#c86a8a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(W / 2, H * 0.42, W * 0.22, 0, 7); x.fill(); x.fillStyle = '#1a1a22'; x.fillRect(W * 0.32, H * 0.6, W * 0.36, H * 0.25);
  rr(x, 20, 30, 92, 40, 8); x.fillStyle = '#e8262a'; x.fill(); x.fillStyle = '#fff'; x.font = '800 26px Poppins'; x.fillText('LIVE', 34, 60); x.font = '700 22px Poppins'; x.fillText('2.4M', W - 86, 60);
  for (let i = 0; i < 5; i++) { x.fillStyle = ['#ff3a6a', '#ff6a8a', '#ffffff', '#ff3a6a', '#ffd23a'][i]; const hx = W - 50 + Math.sin(i * 2) * 14, hy = H * (0.82 - i * 0.08), s = 12; x.beginPath(); x.arc(hx - s / 2, hy, s / 2, Math.PI, 0); x.arc(hx + s / 2, hy, s / 2, Math.PI, 0); x.lineTo(hx, hy + s); x.fill(); }
  x.fillStyle = 'rgba(0,0,0,.35)'; rr(x, 16, H - 70, W - 32, 48, 24); x.fill(); x.fillStyle = '#fff'; x.font = '600 20px Poppins'; x.fillText('Add a comment...', 34, H - 38); }
function artTex(i) { return canvasTex(640, 800, (x, W, H) => { const r = rng(900 + i), P = [['#ff5a3a', '#ffd23a', '#1aa8c0', '#f8f0e0'], ['#2a4ad8', '#ff8ab8', '#ffd23a', '#ffffff'], ['#1a8a6a', '#e8b84a', '#ff6a3a', '#f4ece0'], ['#e83a6a', '#3ad0c0', '#1a1a3a', '#ffe8c8']][i % 4];
  x.fillStyle = P[3]; x.fillRect(0, 0, W, H); for (let k = 0; k < 7; k++) { x.fillStyle = P[k % 3]; x.globalAlpha = 0.9; if (k % 2) { x.beginPath(); x.arc(r() * W, r() * H, 60 + r() * 160, 0, 7); x.fill(); } else { x.save(); x.translate(r() * W, r() * H); x.rotate(r() * 3); x.fillRect(-120, -40, 240 + r() * 200, 60 + r() * 100); x.restore(); } }
  x.globalAlpha = 1; x.strokeStyle = '#e8b84a'; x.lineWidth = 14; x.beginPath(); x.moveTo(W * 0.1, H * 0.7); x.bezierCurveTo(W * 0.4, H * 0.2, W * 0.6, H * 0.9, W * 0.9, H * 0.3); x.stroke(); x.strokeStyle = '#1a1a22'; x.lineWidth = 5; x.stroke(); }); }
function monoTex(bg, fg, letter) { return canvasTex(256, 256, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = fg; x.lineWidth = 10; x.beginPath(); x.arc(W / 2, H / 2, W * 0.34, 0, 7); x.stroke(); x.fillStyle = fg; x.font = `800 ${W * 0.36}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(letter, W / 2, H / 2 + 6); }); }

// ---------------- reusable props ----------------
function leafyPlant(p, x, z, s = 1, pot = '#e8643a', seed = 3, leafCol = '#3aa84a', potMat = null) { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.22, 0.16, 0.42, potMat || std(pot, { roughness: 0.55 }), 0, 0.21, 0, g, 20); cyl(0.225, 0.225, 0.05, std(shade(pot, 0.82), { roughness: 0.4, metalness: potMat ? 0.8 : 0 }), 0, 0.42, 0, g, 20); cyl(0.2, 0.2, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.41, 0, g, 16);
  const trunk = std('#7a5a3a', { roughness: 0.9 }); cyl(0.025, 0.035, 1.0, trunk, 0, 0.9, 0, g, 8);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.11, 0.06, 0.08, 0.2); sh.quadraticCurveTo(0.0, 0.3, -0.08, 0.2); sh.quadraticCurveTo(-0.11, 0.06, 0, 0);
  const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: false }); const lm = [std(leafCol, { roughness: 0.45, side: THREE.DoubleSide }), std(shade(leafCol, 0.75), { roughness: 0.45, side: THREE.DoubleSide })];
  for (let i = 0; i < 64; i++) { const a = r() * Math.PI * 2, hy = 0.95 + r() * 0.75, rad = 0.06 + r() * 0.3 * (1 - Math.abs(hy - 1.3) * 0.8); const l = add(new THREE.Mesh(lg, lm[i % 2]), Math.cos(a) * rad, hy, Math.sin(a) * rad, g); l.rotation.set(-0.6 - r() * 0.6, -a + Math.PI / 2, (r() - 0.5) * 0.5, 'YXZ'); }
  return g; }
// a potted palm: ringed curving trunk, arching fronds of paired leaflets (each frond one merged mesh)
function palm(p, x, z, s = 1, seed = 5, potMat, h = 1.9) { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.3, 0.22, 0.55, potMat, 0, 0.275, 0, g, 24); cyl(0.31, 0.31, 0.05, potMat, 0, 0.55, 0, g, 24); cyl(0.28, 0.28, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.555, 0, g, 16);
  const tk = [std('#a8835a', { roughness: 0.9 }), std('#8a6844', { roughness: 0.9 })]; const lean = (r() - 0.5) * 0.16; let top = new THREE.Vector3(0, 0.56, 0);
  for (let i = 0; i < 10; i++) { const k = i / 10, seg = cyl(0.075 - k * 0.025, 0.085 - k * 0.025, h / 10 + 0.01, tk[i % 2], top.x + lean * h / 20, top.y + h / 20, 0, g, 10); seg.rotation.z = -lean; top = new THREE.Vector3(top.x + lean * h / 10, top.y + h / 10, 0); }
  const lc = ['#3aa84a', '#2a8a3a', '#4ab85a'];
  for (let f = 0; f < 11; f++) { const L = 1.0 + r() * 0.4, geos = [], up = 0.5 + r() * 0.5; const sp = (t) => new THREE.Vector3(t * L, up * t * L - 0.95 * t * t * L, 0);
    const curve = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(sp)); geos.push(new THREE.TubeGeometry(curve, 12, 0.012, 5).toNonIndexed());
    for (let i = 1; i < 16; i++) { const t = i / 16, q = sp(t), ll = 0.36 * Math.sin(Math.PI * (0.15 + t * 0.85)) + 0.06; for (const sd of [-1, 1]) { const pg = new THREE.PlaneGeometry(ll, 0.055).toNonIndexed(); pg.translate(ll / 2, 0, 0);
      pg.rotateX(Math.PI / 2 + sd * 0.35); pg.rotateY(sd * 1.05); pg.rotateZ(-0.25 - t * 0.6); pg.translate(q.x, q.y, q.z); pg.deleteAttribute('uv'); geos.push(pg); } }
    geos.forEach(G => { if (G.attributes.uv) G.deleteAttribute('uv'); });
    const fm = add(new THREE.Mesh(mergeGeometries(geos), std(lc[f % 3], { roughness: 0.5, side: THREE.DoubleSide })), top.x, top.y, 0, g); fm.rotation.set(0, f / 11 * Math.PI * 2 + r() * 0.4, (r() - 0.5) * 0.3); }
  return g; }
// a designer shopping bag (faces +z at ry 0): coloured body, folded top band, rope handles, a round monogram badge
function shopBag(p, x, z, ry, col, s = 1, letter = 'M', fg = '#ffffff') { const g = grp(p, x, 0, z, ry); g.scale.setScalar(s); const m = std(col, { roughness: 0.5 });
  box(0.36, 0.42, 0.14, m, 0, 0.21, 0, g, 0.008); box(0.362, 0.05, 0.142, std(shade(col, 0.85), { roughness: 0.5 }), 0, 0.395, 0, g, 0.004);
  for (const sd of [-1, 1]) { const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.007, 6, 16, Math.PI), std(fg === '#ffffff' ? '#2a1e16' : fg, { roughness: 0.6 })), 0, 0.42, sd * 0.045, g); }
  noInk(plane(0.12, 0.12, std('#ffffff', { map: monoTex(col, fg, letter), roughness: 0.5 }), 0, 0.24, 0.0715, g)); return g; }
function shoeBox(p, x, y, z, ry, col = '#f27a1a', band = '#5a2e16') { const g = grp(p, x, y, z, ry); box(0.34, 0.12, 0.22, std(col, { roughness: 0.5 }), 0, 0.06, 0, g, 0.006); box(0.352, 0.04, 0.232, std(shade(col, 1.05), { roughness: 0.45 }), 0, 0.122, 0, g, 0.006);
  box(0.354, 0.042, 0.03, std(band, { roughness: 0.5 }), 0, 0.122, 0, g, 0.002); return g; }
function handbag(p, x, y, z, ry, col, gold) { const g = grp(p, x, y, z, ry); box(0.26, 0.18, 0.11, std(col, { roughness: 0.4 }), 0, 0.09, 0, g, 0.03); box(0.262, 0.07, 0.112, std(shade(col, 0.8), { roughness: 0.4 }), 0, 0.15, 0.0, g, 0.02);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.009, 6, 18, Math.PI), std(shade(col, 0.7), { roughness: 0.4 })), 0, 0.18, 0, g); box(0.04, 0.025, 0.01, gold, 0, 0.13, 0.057, g, 0.004); return g; }
function bottle(p, x, y, z, col, h = 0.3) { const g = grp(p, x, y, z), m = std(col, { roughness: 0.15, metalness: 0.1 }); cyl(0.04, 0.04, h * 0.6, m, 0, h * 0.3, 0, g, 12); cyl(0.014, 0.04, h * 0.15, m, 0, h * 0.67, 0, g, 12); cyl(0.014, 0.014, h * 0.2, m, 0, h * 0.84, 0, g, 8);
  cyl(0.041, 0.041, h * 0.22, std('#f8f0dc', { roughness: 0.6 }), 0, h * 0.3, 0, g, 12); return g; }

// ===================================================================================================================
// THE PENTHOUSE. Room x -6..6, z -5..5, ceiling 3.6. Glass wall at z = -5; door in +z wall (x 2.6..4.4); wardrobe arch in
// -x wall (z 0.4..2.4).
// ===================================================================================================================
export function buildPenthouse(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'penthouse'; const U = g.userData, Ht = 3.6;
  const T = { floor: marbleTex({ seed: 21 }), wall: plasterTex({ base: '#fbf6ec', seed: 22 }), ceil: plasterTex({ base: '#fffaf2', seed: 23 }), green: marbleTex({ base: '#1f8a68', vein: 'rgba(230,240,230,', gold: 'rgba(240,200,110,', seed: 24, n: 1, grout: '#1f8a68' }),
    top: marbleTex({ base: '#fbf8f2', seed: 25, n: 1, grout: '#fbf8f2' }), deck: deckTex(), walnut: walnutTex(), lobby: marbleTex({ base: '#e8dccc', seed: 26, n: 2, grout: '#b8a890' }) };
  const gold = std('#f0c050', { metalness: 0.85, roughness: 0.26 }), goldD = std('#c8902a', { metalness: 0.8, roughness: 0.32 }), white = std('#fbf8f2', { roughness: 0.4 }), cream = std('#f4e8d4', { roughness: 0.88 });
  const blk = std('#1a1a22', { roughness: 0.4 }), walnut = texM(T.walnut, { roughness: 0.42 }), marbleTop = texM(T.top, { roughness: 0.14 }), velvetG = std('#1a8a5a', { roughness: 0.9 }), velvetP = std('#f4a0b0', { roughness: 0.9 });
  const glass = new THREE.MeshStandardMaterial({ color: '#d8f0ff', roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.12, depthWrite: false });

  // ---- shell
  tbox(12.4, 0.2, 10.4, T.floor, 2.4, 0, -0.1, 0, g, { roughness: 0.12, envMapIntensity: 1.2 });
  for (const [z0, z1, y0, y1] of [[-5.2, 0.4, -0.1, Ht + 0.1], [0.4, 2.4, 2.9, Ht + 0.1], [2.4, 5.2, -0.1, Ht + 0.1]]) tbox(0.2, y1 - y0, z1 - z0, T.wall, 2.4, -6.1, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(0.2, Ht + 0.2, 10.4, T.wall, 2.4, 6.1, Ht / 2, 0, g);
  for (const [x0, x1, y0, y1] of [[-6.2, 2.6, -0.1, Ht + 0.1], [2.6, 4.4, 2.92, Ht + 0.1], [4.4, 6.2, -0.1, Ht + 0.1]]) tbox(x1 - x0, y1 - y0, 0.2, T.wall, 2.4, (x0 + x1) / 2, (y0 + y1) / 2, 5.1, g);
  tbox(12.4, 0.2, 10.4, T.ceil, 2, 0, Ht + 0.1, 0, g, { roughness: 1, emissive: '#fff2e2', emissiveIntensity: 0.32 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // skirting: white with a gold line; a gold picture rail at 2.95
  const sk = (w, d, x, z) => { box(w, 0.14, d, white, x, 0.07, z, g, 0.006); box(w + 0.004, 0.014, d + 0.004, gold, x, 0.145, z, g, 0); };
  sk(0.03, 4.6, -5.985, -2.3); sk(0.03, 2.6, -5.985, 3.7); sk(0.03, 10, 5.985, 0); sk(8.6, 0.03, -1.7, 4.985); sk(1.6, 0.03, 5.2, 4.985);
  box(0.02, 0.04, 10, gold, -5.99, 2.98, 0, g, 0); box(0.02, 0.04, 10, gold, 5.99, 2.98, 0, g, 0); box(12, 0.04, 0.02, gold, 0, 2.98, 4.99, g, 0);
  // wall panel mouldings (gold), +z wall left of the door and the -x wall
  { const WZ = grp(g, 0, 0, 4.985, Math.PI); for (const x of [-1.6, 0.4, 2.4, 4.4, 5.55]) { if (x === 4.4) continue; mould(WZ, x === 5.55 ? 0.6 : 1.6, 2.2, x, 1.5, 0, gold, 0.03); }
    const WX = grp(g, -5.985, 0, 0, Math.PI / 2); for (const z of [-3.5, -1.5, 3.7]) mould(WX, z === 3.7 ? 1.9 : 1.6, 2.2, -z, 1.5, 0, gold, 0.03); }
  // ---- ceiling: dropped perimeter soffit with a warm cove glow, gold-ringed downlights, a big gold ring pendant over the sofa
  const sof = std('#fffaf2', { roughness: 0.9, emissive: '#fff2e2', emissiveIntensity: 0.3 }), cove = glowMat('#ffe4b8', 1.3);
  for (const [w, d, x, z] of [[12, 0.7, 0, -4.6], [12, 0.7, 0, 4.65], [0.7, 8.6, -5.65, 0], [0.7, 8.6, 5.65, 0]]) { const s = box(w, 0.28, d, sof, x, Ht - 0.14, z, g, 0.01); s.castShadow = false; s.userData.noInk = true; }
  for (const [w, d, x, z] of [[10.6, 0.04, 0, -4.24], [10.6, 0.04, 0, 4.29], [0.04, 8.5, -5.29, 0], [0.04, 8.5, 5.29, 0]]) noInk(box(w, 0.05, d, cove, x, Ht - 0.3, z, g, 0)).castShadow = false;
  const dl = glowMat('#fff4dc', 2.2); for (const [x, z] of [[-4.5, -4.6], [-1.5, -4.6], [1.5, -4.6], [4.5, -4.6], [-4.5, 4.65], [-1.5, 4.65], [1.0, 4.65], [5.0, 4.65], [-5.65, -2.5], [-5.65, 3.5], [5.65, -2.8], [5.65, 3.3]]) {
    noInk(cyl(0.07, 0.07, 0.012, dl, x, Ht - 0.285, z, g, 18)).castShadow = false; noInk(cyl(0.085, 0.085, 0.008, gold, x, Ht - 0.282, z, g, 18)).castShadow = false; }
  { const RP = grp(g, 0, 3.05, 0.25); const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.045, 12, 64), gold), 0, 0, 0, RP); t.rotation.x = Math.PI / 2;
    const t2 = noInk(add(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.022, 8, 64), glowMat('#fff0c8', 2.4)), 0, -0.04, 0, RP)); t2.rotation.x = Math.PI / 2; t2.castShadow = false;
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; cyl(0.004, 0.004, 0.55, blk, Math.cos(a) * 0.85, 0.27, Math.sin(a) * 0.85, RP, 4).userData.noInk = true; } }

  // ---- GLASS WALL (z = -5): slim gold mullions at x -5, -3, -1, 1, 3, 5 (none on the centre line), a sliding terrace door in the bay x 3..5, sheer curtains
  const WF = grp(g, 0, 0, -5); for (const x of [-6, -5, -3, -1, 1, 3, 5, 6]) box(0.07, Ht, 0.12, gold, x, Ht / 2, 0, WF, 0.008);
  for (const y of [0.03, Ht - 0.03]) box(12, 0.07, 0.12, gold, 0, y, 0, WF, 0.008);
  plane(12, Ht, glass, 0, Ht / 2, -0.02, WF).castShadow = false;
  box(0.05, Ht - 0.1, 0.06, gold, 4.0, Ht / 2, 0.08, WF, 0.006); box(0.025, 0.9, 0.05, goldD, 3.92, 1.1, 0.13, WF, 0.006);   // slider stile and pull
  box(2.0, 0.03, 0.06, goldD, 4.0, 0.03, 0.12, WF, 0.004);
  { const cm = std('#fff8ee', { roughness: 0.95, side: THREE.DoubleSide }); for (const [cx, w] of [[-5.55, 0.8], [5.72, 0.5]]) { const pg = new THREE.PlaneGeometry(w, Ht - 0.35, 24, 1), pp = pg.attributes.position;
    for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) / w * Math.PI * 9) * 0.05); pg.computeVertexNormals(); const c = add(new THREE.Mesh(pg, cm), cx, (Ht - 0.35) / 2, -4.82, g); c.userData.noInk = true;
    box(w + 0.2, 0.04, 0.04, gold, cx, Ht - 0.33, -4.82, g, 0.01); } }
  // ---- TERRACE outside: teak deck, glass balustrade with a gold rail, loungers, a round hot tub, potted palms
  const OUT = grp(g); { const d = tbox(13, 0.2, 3.6, T.deck, 1.6, 0, -0.1, -7.0, OUT, { roughness: 0.6 }); d.userData.noInk = true; d.castShadow = false; }
  box(13, 0.12, 0.2, white, 0, 0.06, -8.75, OUT, 0.01); const bal = plane(13, 1.05, std('#c8ecff', { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false }), 0, 0.64, -8.75, OUT); bal.castShadow = false;
  box(13, 0.05, 0.08, gold, 0, 1.17, -8.75, OUT, 0.01); for (let i = 0; i <= 13; i++) box(0.03, 1.1, 0.04, goldD, -6.5 + i, 0.6, -8.75, OUT, 0.004);
  for (const x of [-3.4, -1.9]) { const LG = grp(OUT, x, 0, -7.2, 0.15); box(0.66, 0.08, 1.9, white, 0, 0.32, 0, LG, 0.02); box(0.62, 0.1, 1.86, std('#fffdf6', { roughness: 0.9 }), 0, 0.4, 0, LG, 0.04); const bk = box(0.62, 0.1, 0.7, std('#fffdf6', { roughness: 0.9 }), 0, 0.62, -0.75, LG, 0.04); bk.rotation.x = -0.9;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 0.3, 0.04, gold, sx * 0.28, 0.15, sz * 0.85, LG, 0.008); box(0.3, 0.05, 0.36, std('#ff8a3a', { roughness: 0.7 }), 0, 0.48, 0.55, LG, 0.02); }
  { const HT = grp(OUT, 2.6, 0, -7.0); cyl(0.95, 0.95, 0.55, white, 0, 0.275, 0, HT, 40); cyl(1.0, 1.0, 0.06, goldD, 0, 0.56, 0, HT, 40); noInk(cyl(0.86, 0.86, 0.02, glowMat('#3ad8e8', 0.9), 0, 0.52, 0, HT, 40)).castShadow = false; }
  palm(OUT, -5.6, -7.9, 1.05, 61, std('#fbf8f2', { roughness: 0.4 }), 2.2); palm(OUT, 4.9, -8.0, 0.95, 62, std('#fbf8f2', { roughness: 0.4 }), 1.9);
  // ---- 3D towers for parallax (tops above and below eye level), then the painted city
  { const TW = noInk(grp(g)); const r = rng(77); const winT = (c1, c2, seed) => canvasTex(256, 512, (x, W, H) => { const q = rng(seed); x.fillStyle = c1; x.fillRect(0, 0, W, H);
      for (let j = 0; j < 32; j++) for (let i = 0; i < 8; i++) { x.fillStyle = q() < 0.15 ? 'rgba(255,240,200,.85)' : (q() < 0.5 ? shade(c1, 1.18) : shade(c1, 0.9)); x.fillRect(i * 32 + 3, j * 16 + 3, 26, 11); }
      x.fillStyle = c2; for (let i = 0; i <= 8; i++) x.fillRect(i * 32 - 2, 0, 4, H); for (let j = 0; j <= 32; j += 4) x.fillRect(0, j * 16 - 2, W, 4); });
    const TM = [['#2aa8c0', '#f4f0e8'], ['#3a8ad8', '#e8b84a'], ['#d8a050', '#fff2d8'], ['#5ac8d8', '#2a5a7a'], ['#2a6ab8', '#ffffff'], ['#f0e8dc', '#3a8ad8']].map(([a, b], i) => { const t = winT(a, b, 80 + i); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
    const TP = [[-70, -150, 20, 12, 3, 'c'], [-46, -120, 10, 10, 5, 'b'], [-28, -95, 22, 11, 0, 's'], [-14, -135, 30, 12, 1, 'b'], [8, -112, 16, 10, 2, 'c'], [22, -88, 26, 9, 4, 's'],
      [36, -142, 36, 14, 3, 'b'], [52, -100, 20, 11, 0, 'c'], [70, -130, 30, 12, 1, 's'], [96, -165, 42, 14, 4, 's'], [-95, -170, 28, 12, 2, 's'],
      [-8, -62, -4, 14, 3, 'r'], [16, -56, -6, 12, 2, 'r'], [37, -72, -2, 13, 5, 'r'], [-34, -66, -6, 12, 0, 'r'], [60, -64, -5, 12, 4, 'r']];
    for (const [x, z, top, w, ti, kind] of TP) { const hgt = top + 160, tex = TM[ti].clone ? TM[ti] : TM[ti]; const m = std('#ffffff', { map: tex, roughness: 0.25, metalness: 0.3, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 });
      m.userData.env = 1.4; let mesh; if (kind === 'c') mesh = cyl(w / 2, w / 2, hgt, m, x, top - hgt / 2, z, TW, 8); else mesh = box(w, hgt, w * (0.7 + r() * 0.4), m, x, top - hgt / 2, z, TW, 0);
      mesh.castShadow = false; mesh.receiveShadow = false; const uv = mesh.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 6, uv.getY(i) * hgt / 12);
      if (kind === 's') { for (let k = 1; k <= 3; k++) { const b = box(w * (1 - k * 0.22), 3.5, w * (0.9 - k * 0.2), std(TM[ti] ? shade(['#2aa8c0', '#3a8ad8', '#d8a050', '#5ac8d8', '#2a6ab8', '#f0e8dc'][ti], 1.1) : '#ffffff', { roughness: 0.3, metalness: 0.3 }), x, top + k * 3.5 - 1.75, z, TW, 0); b.castShadow = false; }
        const sp = cyl(0.25, 0.5, 14, gold, x, top + 10.5 + 7, z, TW, 8); sp.castShadow = false; }
      if (kind === 'b') { const c = box(w * 1.04, 1.2, w * 1.04, gold, x, top + 0.6, z, TW, 0); c.castShadow = false; }
      if (kind === 'r') { const rf = box(w * 0.98, 0.6, w * 0.8, std('#f4ece0', { roughness: 0.8 }), x, top + 0.3, z, TW, 0); rf.castShadow = false; const pl = box(w * 0.4, 0.62, w * 0.3, std('#3ad0e0', { roughness: 0.1, emissive: '#3ad0e0', emissiveIntensity: 0.3 }), x - w * 0.2, top + 0.32, z, TW, 0); pl.castShadow = false;
        const hv = box(w * 0.25, 1.6, w * 0.25, std('#e8e0d4'), x + w * 0.28, top + 0.9, z - w * 0.15, TW, 0); hv.castShadow = false; } }
    U.towers = TW; }
  const wb = liveScreen(300, 130, 4096, 1776, (x, W, H) => drawDubai(x, W, H, 14)); wb.mesh.material.toneMapped = true; wb.mesh.material.fog = false; wb.mesh.scale.set(2, 2, 1); wb.mesh.position.set(-40, 1.5 + (5 - 1.5) * 2, -220); g.add(wb.mesh);
  U.windowBg = { canvas: wb.canvas, ctx: wb.ctx, tex: wb.tex, mesh: wb.mesh, draw: () => {} };

  // ---- big oval rug under the sofa group
  { const rug = add(new THREE.Mesh(new THREE.CircleGeometry(1, 64), std('#ffffff', { map: canvasTex(1024, 1024, (x, W, H) => { x.fillStyle = '#f8f0e0'; x.fillRect(0, 0, W, H); const c = W / 2;
    for (const [rad, col, lw] of [[500, '#e8b84a', 18], [470, '#f4c8b8', 30], [430, '#e8b84a', 6], [250, '#e8b84a', 6]]) { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.arc(c, c, rad, 0, 7); x.stroke(); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; x.fillStyle = i % 2 ? '#e8b84a' : '#f4a0a0'; x.beginPath(); x.ellipse(c + Math.cos(a) * 345, c + Math.sin(a) * 345, 40, 14, a, 0, 7); x.fill(); } }), roughness: 0.95 })), 0, 0.006, 0.2, g);
    rug.rotation.x = -Math.PI / 2; rug.scale.set(2.9, 2.5, 1); rug.castShadow = false; rug.userData.noInk = true; }

  // ---- HERO SOFA: a curved cream sofa around the table centre (0, 0.25); seat top 0.46, back to 0.88; faces +z
  const SC = [0, 0.25], A = 1.12, P = Math.PI;
  arcSeg(g, SC[0], SC[1], 1.12, 1.85, P - A + 0.02, P + A - 0.02, 0.0, 0.08, goldD, 0.01);   // gold plinth
  arcSeg(g, SC[0], SC[1], 1.05, 1.92, P - A, P + A, 0.07, 0.32, cream, 0.04);
  for (const [a0, a1] of [[P - A + 0.08, P - 0.36], [P - 0.34, P + 0.34], [P + 0.36, P + A - 0.08]]) arcSeg(g, SC[0], SC[1], 1.06, 1.66, a0, a1, 0.3, 0.46, cream, 0.05);
  arcSeg(g, SC[0], SC[1], 1.66, 1.96, P - A, P + A, 0.3, 0.9, cream, 0.06);
  for (const [a0, a1] of [[P - A, P - A + 0.16], [P + A - 0.16, P + A]]) arcSeg(g, SC[0], SC[1], 1.04, 1.94, a0, a1, 0.3, 0.64, cream, 0.06);   // arms
  // throw pillows (leaning on the back, facing the table centre)
  { const pt = [canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#1a8a5a'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8262a'; x.fillRect(W * 0.38, 0, W * 0.24, H); x.fillStyle = '#f4e8d4'; x.fillRect(W * 0.32, 0, W * 0.05, H); x.fillRect(W * 0.63, 0, W * 0.05, H); }),
      canvasTex(256, 256, (x, W, H) => { const r = rng(5); x.fillStyle = '#f0c060'; x.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { x.fillStyle = '#5a3418'; const px = r() * W, py = r() * H; x.beginPath(); x.ellipse(px, py, 12, 9, r() * 3, 0, 7); x.fill(); x.fillStyle = '#c8863a'; x.beginPath(); x.ellipse(px, py, 6, 4, 0, 0, 7); x.fill(); } }),
      canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#fbf2e2'; x.fillRect(0, 0, W, H); x.strokeStyle = '#e8b84a'; x.lineWidth = 8; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(W / 2, H / 2, 20 + i * 24, 0, 7); x.stroke(); } })];
    for (const [d, ti, s] of [[-0.85, 0, 1], [-0.52, 1, 0.9], [-0.12, 2, 1.05], [0.18, 0, 1], [0.55, 1, 0.9], [0.86, 2, 1]]) { const a = P + d, R = 1.58, pw = box(0.46 * s, 0.42 * s, 0.14, std('#ffffff', { map: pt[ti], roughness: 0.85 }), SC[0] + R * Math.sin(a), 0.66, SC[1] + R * Math.cos(a), g, 0.06);
      pw.rotation.set(-0.28, d, (d * 7 % 1 - 0.5) * 0.15, 'YXZ'); } }
  // ---- COFFEE TABLE: round, gold frame, glass top (top y 0.42), white marble lower shelf
  { const CT = grp(g, SC[0], 0, SC[1]); const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.022, 10, 48), gold), 0, 0.4, 0, CT); t.rotation.x = Math.PI / 2;
    const gt = cyl(0.555, 0.555, 0.02, std('#d8f4ff', { roughness: 0.03, metalness: 0.2, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.41, 0, CT, 48); gt.castShadow = false;
    const sh = cyl(0.5, 0.5, 0.04, marbleTop, 0, 0.12, 0, CT, 48); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; const l = cyl(0.016, 0.016, 0.4, gold, Math.cos(a) * 0.52, 0.2, Math.sin(a) * 0.52, CT, 8); }
    add(new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.014, 8, 48), gold), 0, 0.03, 0, CT).rotation.x = Math.PI / 2;
    // books + vase on the lower shelf
    for (let k = 0; k < 3; k++) box(0.3 - k * 0.03, 0.04, 0.22, std(['#e8262a', '#1a1a22', '#f4e8d4'][k], { roughness: 0.6 }), -0.18, 0.16 + k * 0.04, 0.12, CT, 0.006).rotation.y = k * 0.2;
    // watch / chain / cash tray on the glass
    const TR = grp(CT, 0.12, 0.42, 0.18, -0.3); box(0.4, 0.03, 0.26, std('#1a1a22', { roughness: 0.9 }), 0, 0.015, 0, TR, 0.01); box(0.41, 0.012, 0.27, gold, 0, 0.004, 0, TR, 0.004);
    const face = (c) => canvasTex(128, 128, (x, W, H) => { x.fillStyle = c; x.beginPath(); x.arc(W / 2, H / 2, W / 2, 0, 7); x.fill(); x.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.fillRect(W / 2 + Math.sin(a) * 50 - 3, H / 2 - Math.cos(a) * 50 - 6, 6, 12); } x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 20, H / 2 - 30); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 34, H / 2 + 8); x.stroke(); });
    for (const [wx, wc, sc] of [[-0.12, '#1a4ab8', '#f0c050'], [0.0, '#1a7a4a', '#e8e8f0'], [0.12, '#1a1a22', '#f0c050']]) { const st = std(sc, { metalness: 0.85, roughness: 0.25 }); box(0.04, 0.012, 0.2, st, wx, 0.036, 0, TR, 0.004);
      cyl(0.032, 0.032, 0.018, st, wx, 0.045, 0, TR, 24); const fc = add(new THREE.Mesh(new THREE.CircleGeometry(0.026, 24), std('#ffffff', { map: face(wc), roughness: 0.2 })), wx, 0.0545, 0, TR); fc.rotation.x = -Math.PI / 2; fc.userData.noInk = true; }
    { const pts = []; for (let i = 0; i < 34; i++) { const t2 = i / 33; pts.push([-0.42 + t2 * 0.32, 0.012, 0.06 + Math.sin(t2 * Math.PI * 1.5) * 0.09]); } pts.forEach(([px, py, pz], i) => { const l = add(new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.003, 5, 10), gold), px, py + 0.42 + 0.003, pz, CT); l.rotation.set(Math.PI / 2 + (i % 2) * 1.2, 0, i * 0.4); l.userData.noInk = true; }); }
    // cash bundles
    const cash = std('#8ad08a', { roughness: 0.7 }), band = std('#f4e8c8', { roughness: 0.6 }); for (let k = 0; k < 5; k++) { const bx = -0.28 + (k % 2) * 0.02, bz = -0.22 + (k > 2 ? 0.08 : 0), by = 0.428 + (k % 3) * 0.024; const b = box(0.16, 0.022, 0.07, cash, bx, by, bz, CT, 0.003); b.rotation.y = 0.3 + k * 0.1; const bb = box(0.03, 0.024, 0.072, band, bx, by, bz, CT, 0.002); bb.rotation.y = 0.3 + k * 0.1; }
    // champagne in a gold bucket
    const BK = grp(CT, 0.28, 0.42, -0.18); cyl(0.09, 0.07, 0.2, gold, 0, 0.1, 0, BK, 24); const bt = bottle(BK, 0.0, 0.06, 0.0, '#1a4a2a', 0.34); bt.rotation.z = 0.25; cyl(0.016, 0.016, 0.06, gold, 0.06, 0.36, 0, BK, 8).rotation.z = 0.25;
    for (const [fx, fz] of [[0.14, 0.02], [0.17, -0.07]]) { const FL = grp(BK, fx, 0, fz); cyl(0.035, 0.03, 0.005, glass, 0, 0.003, 0, FL, 12); cyl(0.004, 0.004, 0.1, std('#e8f4ff', { roughness: 0.05 }), 0, 0.055, 0, FL, 6); cyl(0.03, 0.022, 0.09, std('#ffe8a0', { roughness: 0.1, transparent: true, opacity: 0.7 }), 0, 0.15, 0, FL, 12); } }
  // ---- shopping bags and shoe boxes either side of the posing spot (in the phone frame) and by the sofa ends
  shopBag(g, -0.72, 1.05, 0.25, '#f27a1a', 1.1, 'H', '#5a2e16'); shopBag(g, -0.98, 0.85, -0.2, '#1a1a22', 1.0, 'L', '#f0c050'); shopBag(g, -0.62, 0.8, 0.6, '#fbf8f2', 0.85, 'C', '#1a1a22');
  shoeBox(g, 0.78, 0, 1.0, -0.15); shoeBox(g, 0.8, 0.164, 0.99, 0.1, '#f27a1a'); shoeBox(g, 0.76, 0.328, 1.01, -0.05, '#1a1a22', '#f0c050'); shopBag(g, 1.08, 0.78, -0.4, '#2ab8b0', 0.95, 'T', '#ffffff');
  shopBag(g, 1.95, -0.2, -0.6, '#ff8ab8', 1.0, 'D', '#ffffff'); shoeBox(g, -2.0, 0, -0.1, 0.4, '#f27a1a'); shoeBox(g, -2.02, 0.164, -0.12, 0.6); shopBag(g, -2.1, 0.45, 0.3, '#f27a1a', 1.05, 'H', '#5a2e16');

  // ---- PHONE ON A TRIPOD inside a ring light at (0, 1.5, 3.5), screen facing the sofa (-z)
  { const PT = grp(g, 0, 0, 3.5); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; const l = cyl(0.012, 0.012, 0.8, blk, Math.cos(a) * 0.17, 0.37, Math.sin(a) * 0.17, PT, 6); l.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45, 'XYZ'); }
    cyl(0.03, 0.03, 0.1, blk, 0, 0.75, 0, PT, 10); cyl(0.014, 0.014, 0.62, std('#2a2a32', { metalness: 0.6, roughness: 0.3 }), 0, 1.07, 0.02, PT, 8);
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 10, 48), std('#2a2a32', { roughness: 0.4 })), 0, 1.5, 0.01, PT); const rg = noInk(add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 48), glowMat('#fff8ee', 2.8)), 0, 1.5, -0.012, PT)); rg.castShadow = false;
    for (const s of [-1, 1]) { const arm = box(0.012, 0.012, 0.03, blk, s * 0.24, 1.5, 0.02, PT, 0); }
    box(0.016, 0.26, 0.012, blk, 0, 1.37, 0.015, PT, 0.004); box(0.1, 0.02, 0.02, blk, 0, 1.415, 0.01, PT, 0.004);   // phone clamp
    box(0.082, 0.162, 0.009, std('#2a2a34', { metalness: 0.6, roughness: 0.25 }), 0, 1.5, 0.0, PT, 0.008);
    const lens = cyl(0.007, 0.007, 0.004, blk, 0.022, 1.565, 0.006, PT, 12); lens.rotation.x = Math.PI / 2;
    const ph = liveScreen(0.07, 0.15, 360, 772, drawPhone); ph.mesh.position.set(0, 1.5, -0.0048); ph.mesh.rotation.y = Math.PI; PT.add(ph.mesh); U.phoneScreen = ph.mesh; U.phone = ph; U.drawPhone = drawPhone; U.tripod = PT; }

  // ---- TV WALL (+x): dark green marble feature panel, the TV, a floating white console with gold edging
  { const TW = grp(g, 5.99, 0, 1.4, -Math.PI / 2); const fp = tbox(3.4, Ht - 0.3, 0.06, T.green, 1.7, 0, (Ht - 0.3) / 2, 0.03, TW, { roughness: 0.18 }); fp.userData.noInk = true;
    for (const s of [-1, 1]) box(0.04, Ht - 0.3, 0.07, gold, s * 1.72, (Ht - 0.3) / 2, 0.04, TW, 0.006);
    box(1.72, 1.0, 0.05, blk, 0, 1.68, 0.09, TW, 0.012); const tv = liveScreen(1.6, 0.9, 1280, 720, drawTV); tv.mesh.position.set(0, 1.68, 0.117); TW.add(tv.mesh); U.tv = tv.mesh; U.tvScreen = tv; U.drawTV = drawTV;
    noInk(box(1.9, 0.04, 0.02, glowMat('#ffd89a', 1.2), 0, 1.13, 0.07, TW, 0)).castShadow = false;
    box(2.6, 0.36, 0.46, white, 0, 0.5, 0.26, TW, 0.02); box(2.62, 0.02, 0.48, gold, 0, 0.69, 0.26, TW, 0.004); for (let i = 0; i < 4; i++) box(0.4, 0.012, 0.01, gold, -0.96 + i * 0.64, 0.5, 0.495, TW, 0.003);
    const vs = cyl(0.08, 0.05, 0.34, gold, -0.95, 0.87, 0.28, TW, 18); for (let k = 0; k < 5; k++) sph(0.06, std(['#ffffff', '#ffb0c0', '#ff8aa0'][k % 3], { roughness: 0.6 }), -0.95 + (k - 2) * 0.05, 1.07 + (k % 2) * 0.04, 0.28 + (k % 3 - 1) * 0.04, TW, 12, 8);
    for (let k = 0; k < 3; k++) box(0.32, 0.05, 0.24, std(['#1a1a22', '#e8262a', '#f4e8d4'][k], { roughness: 0.6 }), 0.8, 0.72 + k * 0.05, 0.26, TW, 0.006).rotation.y = k * 0.15;
    sph(0.07, gold, 0.8, 0.9, 0.26, TW, 16, 10); }

  // ---- DINING (-x, by the window): marble table on gold pedestals, velvet chairs, crystal chandelier
  { const DT = grp(g, -3.3, 0, -2.9); box(2.4, 0.05, 1.05, marbleTop, 0, 0.75, 0, DT, 0.012); box(2.42, 0.02, 1.07, gold, 0, 0.722, 0, DT, 0.004);
    for (const s of [-1, 1]) { cyl(0.07, 0.12, 0.7, gold, s * 0.75, 0.37, 0, DT, 16); cyl(0.32, 0.34, 0.04, gold, s * 0.75, 0.02, 0, DT, 24); }
    for (const sx of [-0.75, 0, 0.75]) for (const sz of [-1, 1]) { const CH = grp(DT, sx, 0, sz * 0.75, sz > 0 ? Math.PI : 0); const vm = sx === 0 ? velvetP : velvetG;
      box(0.46, 0.1, 0.46, vm, 0, 0.47, 0, CH, 0.04); const bk = box(0.46, 0.5, 0.08, vm, 0, 0.78, -0.21, CH, 0.04); bk.rotation.x = -0.1; for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.03, 0.42, 0.03, gold, lx * 0.19, 0.21, lz * 0.19, CH, 0.008); }
    for (const sx of [-0.7, 0.7]) for (const sz of [-0.26, 0.26]) { cyl(0.12, 0.12, 0.012, white, sx, 0.782, sz, DT, 24); cyl(0.05, 0.05, 0.01, gold, sx, 0.79, sz, DT, 16); }
    const vs = cyl(0.1, 0.07, 0.3, gold, 0, 0.93, 0, DT, 20); for (let k = 0; k < 9; k++) sph(0.06, std(['#ffffff', '#ffb0c0', '#f4e0a0'][k % 3], { roughness: 0.6 }), Math.cos(k) * 0.09, 1.12 + (k % 3) * 0.04, Math.sin(k) * 0.09, DT, 12, 8);
    // crystal chandelier: three tiers of gold rings, candle bulbs, drops
    const CD = grp(g, -3.3, 2.55, -2.9); cyl(0.006, 0.006, 0.8, gold, 0, 0.65, 0, CD, 6).userData.noInk = true; const crys = std('#eaf6ff', { roughness: 0.05, metalness: 0.5, emissive: '#cfe8ff', emissiveIntensity: 0.25 }), bulb = glowMat('#fff2c8', 2.4);
    for (const [y, R, n] of [[0, 0.62, 12], [0.22, 0.44, 9], [0.42, 0.24, 6]]) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.018, 8, 40), gold), 0, y, 0, CD); t.rotation.x = Math.PI / 2;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; cyl(0.016, 0.02, 0.08, white, Math.cos(a) * R, y + 0.05, Math.sin(a) * R, CD, 8); noInk(sph(0.03, bulb, Math.cos(a) * R, y + 0.12, Math.sin(a) * R, CD, 10, 8)).castShadow = false;
        for (let k = 0; k < 2; k++) { const d = noInk(add(new THREE.Mesh(new THREE.OctahedronGeometry(0.03 - k * 0.008), crys), Math.cos(a + 0.2) * R, y - 0.08 - k * 0.07, Math.sin(a + 0.2) * R, CD)); d.scale.y = 1.6; d.castShadow = false; } } }
    noInk(sph(0.09, crys, 0, -0.18, 0, CD, 12, 8)); pointLight(set, '#ffe2a8', 1.8, 5.0, -3.3, 2.4, -2.9, g, 'lamp'); }

  // ---- BAR (+x, by the window): marble island along z with velvet stools, globe pendants; lit back bar on the wall
  { const IS = grp(g, 3.55, 0, -2.6); box(0.95, 0.06, 2.3, marbleTop, 0, 1.03, 0, IS, 0.015); box(0.8, 0.98, 2.1, std('#1a2a4a', { roughness: 0.35 }), 0, 0.5, 0, IS, 0.02);
    for (let i = 0; i < 13; i++) box(0.012, 0.86, 0.02, gold, -0.405, 0.5, -0.96 + i * 0.16, IS, 0.003); box(0.82, 0.03, 2.12, gold, 0, 0.06, 0, IS, 0.004);
    for (const z of [-0.7, 0.0, 0.7]) { const ST = grp(g, 2.72, 0, -2.6 + z, Math.PI / 2); cyl(0.2, 0.2, 0.1, velvetG, 0, 0.76, 0, ST, 24); cyl(0.205, 0.205, 0.02, gold, 0, 0.71, 0, ST, 24);
      cyl(0.03, 0.03, 0.7, gold, 0, 0.36, 0, ST, 10); cyl(0.2, 0.22, 0.03, gold, 0, 0.015, 0, ST, 24); add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.01, 6, 24), gold), 0, 0.3, 0, ST).rotation.x = Math.PI / 2;
      box(0.36, 0.22, 0.06, velvetG, 0, 0.95, -0.18, ST, 0.03); }
    // on the island: a fruit bowl, glasses, a bottle
    cyl(0.16, 0.08, 0.09, gold, 3.55, 1.1, -3.1, g, 24); for (let k = 0; k < 6; k++) sph(0.045, std(['#ffb020', '#e8302a', '#7ac83a'][k % 3], { roughness: 0.5 }), 3.55 + Math.cos(k) * 0.07, 1.16 + (k % 2) * 0.03, -3.1 + Math.sin(k) * 0.07, g, 12, 8);
    bottle(g, 3.6, 1.06, -2.1, '#c8302a', 0.32); for (const dz of [-1.8, -1.68]) { cyl(0.03, 0.025, 0.1, std('#e8f4ff', { roughness: 0.05, transparent: true, opacity: 0.6 }), 3.45, 1.11, dz, g, 12); }
    for (const z of [-3.3, -2.6, -1.9]) { cyl(0.004, 0.004, 1.1, blk, 3.55, Ht - 0.55, z, g, 4).userData.noInk = true; const gl = noInk(sph(0.13, glowMat('#fff0d0', 1.8), 3.55, Ht - 1.18, z, g, 20, 14)); gl.castShadow = false; cyl(0.04, 0.04, 0.05, gold, 3.55, Ht - 1.04, z, g, 12); }
    pointLight(set, '#ffe8c0', 1.5, 4.0, 3.55, 2.2, -2.6, g, 'lamp');
    const BB = grp(g, 5.99, 0, -2.6, -Math.PI / 2); box(2.6, 0.9, 0.5, std('#1a2a4a', { roughness: 0.35 }), 0, 0.45, 0.25, BB, 0.02); box(2.62, 0.04, 0.54, marbleTop, 0, 0.92, 0.27, BB, 0.008);
    for (let i = 0; i < 4; i++) box(0.6, 0.8, 0.01, std('#24365a', { roughness: 0.3 }), -0.96 + i * 0.64, 0.45, 0.505, BB, 0.01);
    noInk(box(2.4, 1.6, 0.02, std('#c8d8e8', { metalness: 0.9, roughness: 0.08 }), 0, 1.9, 0.02, BB, 0)); mould(BB, 2.44, 1.64, 0, 1.9, 0.04, gold, 0.04);
    for (let k = 0; k < 3; k++) { const y = 1.32 + k * 0.48; box(2.3, 0.03, 0.26, std('#e8f4ff', { roughness: 0.05, metalness: 0.2 }), 0, y, 0.14, BB, 0.004); noInk(box(2.3, 0.01, 0.02, glowMat('#ffd89a', 2.0), 0, y - 0.02, 0.26, BB, 0)).castShadow = false;
      for (let i = 0; i < 11; i++) bottle(BB, -1.05 + i * 0.21, y + 0.015, 0.14, ['#e8a030', '#2a8a4a', '#c8302a', '#8ad0f0', '#f4e8c8', '#6a2a8a', '#ffd23a'][(i + k * 3) % 7], 0.24 + ((i * 7 + k) % 3) * 0.04); } }

  // ---- WALK-IN WARDROBE through a gold arch in the -x wall (opening z 0.4..2.4, h 2.9): room x -9.4..-6.2, z -0.4..3.2
  { const WD = grp(g); const ww = std('#fbf4ea', { roughness: 0.6 }); tbox(3.4, 0.2, 3.8, T.floor, 2.4, -7.8, -0.1, 1.4, WD, { roughness: 0.15 });
    for (const [w, h, d, x, y, z] of [[0.2, Ht, 3.8, -9.5, Ht / 2, 1.4], [3.4, Ht, 0.2, -7.8, Ht / 2, -0.5], [3.4, Ht, 0.2, -7.8, Ht / 2, 3.3], [3.4, 0.2, 3.8, -7.8, Ht + 0.1, 1.4]]) { const m = box(w, h, d, ww, x, y, z, WD, 0); m.userData.noInk = true; m.castShadow = false; }
    // arch: gold architrave
    for (const z of [0.38, 2.42]) box(0.26, 2.94, 0.06, gold, -6.0, 1.47, z, g, 0.01); box(0.26, 0.08, 2.1, gold, -6.0, 2.94, 1.4, g, 0.01);
    // back wall: two hanging rails of colourful garments, lit from a cove above each
    const GC = ['#e8262a', '#1a8a5a', '#f4e8d4', '#1a1a22', '#f0c050', '#ff8ab8', '#2a6ad8', '#ffffff', '#8a4ad8', '#ff7a2a', '#3ad0c0', '#c8a078'];
    const r = rng(44);
    for (const [y0, y1, z0, z1] of [[2.45, 1.45, -0.2, 3.0], [1.25, 0.35, -0.2, 3.0]]) { cyl(0.012, 0.012, z1 - z0, gold, -9.1, y0, (z0 + z1) / 2, WD, 8).rotation.x = Math.PI / 2; noInk(box(0.04, 0.02, z1 - z0, glowMat('#fff0d8', 2.0), -9.2, y0 + 0.16, (z0 + z1) / 2, WD, 0)).castShadow = false;
      let z = z0 + 0.08; while (z < z1 - 0.06) { const c = GC[Math.floor(r() * GC.length)], len = (y0 - y1) * (0.7 + r() * 0.3); const gm = std(c, { roughness: 0.8 }); const gb = box(0.46, len, 0.05, gm, -9.1, y0 - 0.06 - len / 2, z, WD, 0.02); gb.rotation.y = (r() - 0.5) * 0.15;
        box(0.18, 0.05, 0.055, gm, -9.1, y0 - 0.04, z, WD, 0.02); if (r() < 0.3) box(0.3, 0.03, 0.056, std(r() < 0.5 ? '#e8262a' : '#1a8a5a', { roughness: 0.8 }), -9.1, y0 - 0.06 - len * 0.4, z, WD, 0.004);
        const hk = add(new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.003, 4, 10, Math.PI * 1.3), gold), -9.1, y0 + 0.01, z, WD); hk.rotation.y = Math.PI / 2; hk.userData.noInk = true; z += 0.07 + r() * 0.05; } }
    // side wall (z = 3.2): lit handbag shelves; side wall (z = -0.4): lit shoe cubbies
    for (const [zw, ry, items] of [[3.18, Math.PI, 'bags'], [-0.38, 0, 'shoes']]) { const SH = grp(WD, -7.85, 0, zw, ry); box(2.8, 2.6, 0.4, std('#f4ece0', { roughness: 0.5 }), 0, 1.3, -0.2 * Math.sign(1), SH, 0.01).userData.noInk = true;
      for (let k = 0; k < 5; k++) { const y = 0.25 + k * 0.5; box(2.7, 0.03, 0.36, white, 0, y, 0.02, SH, 0.004); noInk(box(2.7, 0.012, 0.02, glowMat('#fff2dc', 2.2), 0, y + 0.47, 0.18, SH, 0)).castShadow = false;
        for (let i = 0; i < (items === 'bags' ? 5 : 7); i++) { const x = -1.1 + i * (items === 'bags' ? 0.55 : 0.37); if (items === 'bags') handbag(SH, x, y + 0.015, 0.0, 0.0, ['#e8262a', '#f0c050', '#1a1a22', '#ff8ab8', '#f4e8d4', '#1a8a5a', '#2a6ad8'][(i + k * 2) % 7], gold);
          else { const sc = ['#e8262a', '#1a1a22', '#f4e8d4', '#f0c050', '#ff7a2a', '#2a6ad8', '#ffffff'][(i * 3 + k) % 7]; for (const sd of [-0.045, 0.045]) { const sh2 = box(0.08, 0.07, 0.24, std(sc, { roughness: 0.35 }), x + sd, y + 0.05, 0.02, SH, 0.03); box(0.07, 0.04, 0.08, std(sc, { roughness: 0.35 }), x + sd, y + 0.1, -0.07, SH, 0.02); } } } } }
    // display island with a glass top (watches and sunglasses) and a round velvet pouf
    { const DI = grp(WD, -8.2, 0, 1.4); box(0.7, 0.9, 1.3, white, 0, 0.45, 0, DI, 0.02); box(0.72, 0.02, 1.32, gold, 0, 0.91, 0, DI, 0.004); const gt = box(0.66, 0.12, 1.26, glass, 0, 0.98, 0, DI, 0); gt.castShadow = false;
      noInk(box(0.6, 0.01, 1.2, glowMat('#fff6e0', 1.2), 0, 0.925, 0, DI, 0)).castShadow = false; for (let i = 0; i < 5; i++) { cyl(0.03, 0.03, 0.015, gold, (i % 2 - 0.5) * 0.25, 0.94, -0.45 + i * 0.22, DI, 18); } }
    cyl(0.32, 0.3, 0.42, velvetP, -7.0, 0.21, 2.6, WD, 28);
    // a tall gilt mirror on the -z wall and wardrobe lights
    pointLight(set, '#fff0d8', 1.8, 4.5, -7.8, 2.6, 1.4, g, 'fixed'); pointLight(set, '#fff0d8', 0.8, 3.0, -8.6, 1.4, 1.4, g, 'fixed'); }

  // ---- FRONT DOOR: tall walnut double doors with long brass bar pulls in the +z wall (x 2.6..4.4, h 2.9)
  { const brass = std('#e8b84a', { metalness: 0.85, roughness: 0.25 });
    for (const x of [2.55, 4.45]) box(0.1, 3.0, 0.26, brass, x, 1.5, 5.0, g, 0.01); box(1.98, 0.1, 0.26, brass, 3.5, 2.97, 5.0, g, 0.01);
    const leaf = (hx, sgn) => { const D = grp(g, hx, 0, 4.98); const L = grp(D, sgn * 0.45, 0, 0.04); const w = 0.88;
      const pn = tbox(w, 2.88, 0.07, T.walnut, 1.2, 0, 1.45, 0, L, { roughness: 0.42 }); pn.userData.noInk = false;
      for (const [y, h] of [[0.75, 1.0], [2.05, 1.3]]) mould(L, w - 0.24, h, 0, y, -0.04, brass, 0.022);
      const bar = cyl(0.016, 0.016, 1.3, brass, -sgn * 0.33, 1.25, -0.09, L, 10); for (const y of [0.7, 1.8]) box(0.02, 0.02, 0.06, brass, -sgn * 0.33, y, -0.06, L, 0.004);
      const bar2 = cyl(0.016, 0.016, 1.3, brass, -sgn * 0.33, 1.25, 0.09, L, 10); return D; };
    U.door = leaf(2.62, 1); U.door2 = leaf(4.38, -1); U.doorOpen = (k) => { const a = k * 1.66; U.door.rotation.y = a; U.door2.rotation.y = -a; };
    // entry mat and a console with a big vase by the door
    const em = plane(1.8, 1.1, std('#ffffff', { map: canvasTex(512, 320, (x, W, H) => { x.fillStyle = '#1a1a22'; x.fillRect(0, 0, W, H); x.strokeStyle = '#f0c050'; x.lineWidth = 10; x.strokeRect(20, 20, W - 40, H - 40); x.lineWidth = 4; x.strokeRect(40, 40, W - 80, H - 80); }), roughness: 0.95 }), 3.5, 0.007, 4.25, g); em.rotation.x = -Math.PI / 2; em.userData.noInk = true;
    // the lobby corridor behind it (z 5.2..9.0, x 2.2..4.8): marble floor, charcoal walls, gold sconces, a brass lift at the end
    const CO = grp(g); const cw = std('#6a5446', { roughness: 0.5 }); tbox(2.6, 0.2, 3.8, T.lobby, 2.4, 3.5, -0.1, 7.1, CO, { roughness: 0.15 });
    for (const [w, h, d, x, y, z] of [[0.2, Ht, 3.8, 2.1, Ht / 2, 7.1], [0.2, Ht, 3.8, 4.9, Ht / 2, 7.1], [2.6, 0.2, 3.8, 3.5, Ht + 0.1, 7.1], [2.6, Ht, 0.2, 3.5, Ht / 2, 9.1]]) { const m = box(w, h, d, cw, x, y, z, CO, 0); m.userData.noInk = true; m.castShadow = false; }
    for (const z of [6.2, 8.0]) for (const x of [2.21, 4.79]) { const s = box(0.06, 0.4, 0.14, gold, x, 1.9, z, CO, 0.01); noInk(box(0.065, 0.3, 0.06, glowMat('#ffe0a8', 2.2), x, 1.9, z, CO, 0)).castShadow = false; }
    box(1.4, 2.4, 0.04, std('#d8a848', { metalness: 0.85, roughness: 0.25 }), 3.5, 1.2, 8.98, CO, 0.01); box(0.01, 2.4, 0.045, blk, 3.5, 1.2, 8.975, CO, 0); mould(grp(CO, 3.5, 0, 8.96, Math.PI), 1.5, 2.5, 0, 1.25, 0, gold, 0.05);
    noInk(box(0.36, 0.1, 0.02, glowMat('#ff6a3a', 1.6), 3.5, 2.7, 8.97, CO, 0)).castShadow = false; noInk(box(0.06, 0.12, 0.02, glowMat('#ffffff', 1.4), 4.4, 1.2, 8.97, CO, 0)).castShadow = false;
    const runner = plane(1.2, 3.4, std('#ffffff', { map: canvasTex(256, 512, (x, W, H) => { x.fillStyle = '#8a1a2a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#f0c050'; x.lineWidth = 8; x.strokeRect(14, 14, W - 28, H - 28); }), roughness: 0.95 }), 3.5, 0.006, 7.1, CO); runner.rotation.x = -Math.PI / 2; runner.userData.noInk = true;
    pointLight(set, '#ffe2b0', 2.6, 6.0, 3.5, 2.6, 6.4, g, 'fixed'); pointLight(set, '#ffe2b0', 1.6, 4.0, 3.5, 2.4, 8.4, g, 'fixed'); }

  // ---- +z wall decor: gilt mirror over a console with flowers, two big bright abstract canvases, plants
  { const MR = grp(g, -3.8, 0, 4.985, Math.PI); box(1.3, 2.0, 0.05, gold, 0, 1.85, 0.0, MR, 0.03); noInk(box(1.14, 1.84, 0.02, std('#d8e6f0', { metalness: 1, roughness: 0.05 }), 0, 1.85, 0.03, MR, 0));
    box(1.6, 0.06, 0.42, marbleTop, 0, 0.85, 0.22, MR, 0.01); for (const s of [-1, 1]) box(0.05, 0.82, 0.05, gold, s * 0.72, 0.41, 0.36, MR, 0.008); box(1.5, 0.04, 0.04, gold, 0, 0.12, 0.36, MR, 0.004);
    cyl(0.1, 0.13, 0.36, std('#fbf8f2', { roughness: 0.3 }), -0.4, 1.06, 0.22, MR, 20); for (let k = 0; k < 9; k++) sph(0.07, std(['#ff8aa0', '#ffffff', '#ffd0d8'][k % 3], { roughness: 0.6 }), -0.4 + Math.cos(k * 2.4) * 0.12, 1.32 + (k % 3) * 0.06, 0.22 + Math.sin(k * 2.4) * 0.1, MR, 12, 8);
    for (let k = 0; k < 3; k++) box(0.26, 0.04, 0.2, std(['#f0c050', '#1a1a22', '#e8262a'][k], { roughness: 0.6 }), 0.35, 0.9 + k * 0.04, 0.22, MR, 0.006); sph(0.06, gold, 0.35, 1.08, 0.22, MR, 12, 8); }
  for (const [x, i, w, h] of [[-1.3, 0, 1.5, 1.8], [0.7, 1, 1.1, 1.4]]) { const AR = grp(g, x, 1.75, 4.985, Math.PI); box(w + 0.1, h + 0.1, 0.05, gold, 0, 0, 0, AR, 0.01); plane(w, h, std('#ffffff', { map: artTex(i), roughness: 0.6 }), 0, 0, 0.027, AR).userData.noInk = true; }
  { const AR = grp(g, -5.985, 1.75, -3.6, Math.PI / 2); box(1.4, 1.1, 0.05, gold, 0, 0, 0, AR, 0.01); plane(1.3, 1.0, std('#ffffff', { map: artTex(2), roughness: 0.6 }), 0, 0, 0.027, AR).userData.noInk = true; }
  const potG = std('#f0c050', { metalness: 0.8, roughness: 0.3 }), potW = std('#fbf8f2', { roughness: 0.35 });
  palm(g, -5.35, 4.35, 1.0, 71, potG, 1.7); palm(g, 1.85, 4.45, 0.9, 72, potW, 1.6); palm(g, -5.3, -1.55, 0.85, 73, potW, 1.5);
  leafyPlant(g, 5.45, 4.45, 1.0, '#fbf8f2', 74, '#3aa84a'); leafyPlant(g, 1.75, -4.45, 0.95, '#f0c050', 75, '#4ab85a', potG); leafyPlant(g, -1.75, -4.5, 0.9, '#fbf8f2', 76, '#3aa84a');
  // side tables at the sofa ends with gold lamps
  for (const s of [-1, 1]) { const ST = grp(g, s * 2.25, 0, -0.9); cyl(0.26, 0.26, 0.04, marbleTop, 0, 0.55, 0, ST, 28); cyl(0.05, 0.05, 0.52, gold, 0, 0.27, 0, ST, 12); cyl(0.2, 0.22, 0.03, gold, 0, 0.015, 0, ST, 24);
    cyl(0.07, 0.1, 0.3, gold, 0, 0.72, 0, ST, 16); cyl(0.17, 0.22, 0.24, std('#fff4e0', { roughness: 0.6, emissive: '#ffe8b8', emissiveIntensity: 0.5 }), 0, 1.0, 0, ST, 24); pointLight(set, '#ffe2a8', 0.6, 2.2, s * 2.25, 1.0, -0.9, g, 'lamp'); }

  // ---- practical lights (bright golden-hour fill, cove glow, ring light on the posing spot)
  pointLight(set, '#fff6ec', 2.6, 9.0, 0, 2.3, 1.2, g, 'fixed'); pointLight(set, '#fff0dc', 2.2, 9.0, 0, 2.2, -3.6, g, 'fixed');
  pointLight(set, '#fff6ec', 1.8, 7.0, -3.8, 2.3, 2.2, g, 'fixed'); pointLight(set, '#fff6ec', 1.8, 7.0, 3.8, 2.3, 2.0, g, 'fixed'); pointLight(set, '#fff0dc', 1.2, 6.0, 3.8, 2.2, -3.4, g, 'fixed');
  pointLight(set, '#fff8f0', 1.3, 4.5, 0, 1.55, 3.3, g, 'fixed');   // ring light onto the posing spot and sofa
  pointLight(set, '#ffd8a0', 1.6, 12, 0, 1.6, -6.5, g, 'fixed');   // terrace bounce

  ink(g, 0.009); wb.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  const seat = (d, R = 1.42) => [+(SC[0] - R * Math.sin(d)).toFixed(3), 0.46, +(SC[1] - R * Math.cos(d)).toFixed(3), d];
  const aim = (x, z, tx = 0, tz = -0.6) => [x, 0, z, +Math.atan2(tx - x, tz - z).toFixed(3)];
  U.anchors = { tableCentre: [0, 0.42, 0.25], tableTop: 0.42, seatH: 0.46,
    // seated root spots [x, seatY, z, ry] along the sofa (centre seat first, then inner left/right, then outer); ry faces the table
    sofaSeats: [seat(0), seat(0.42), seat(-0.42), seat(0.8), seat(-0.8)],
    posingSpot: [0, 0, 1.55, 0], posingSofa: seat(0),
    phoneTripod: [0, 0, 3.5], phone: [0, 1.5, 3.5], phoneLook: [0, 1.5, 3.44],
    tv: [5.87, 1.68, 1.4], tvWatch: [3.4, 0, 1.4, Math.PI / 2],
    door: { hinge: [2.62, 0, 4.98], hinge2: [4.38, 0, 4.98], centreClosed: [3.5, 1.45, 5.0], inside: [3.5, 0, 4.1, Math.PI], outside: [3.5, 0, 6.3, Math.PI], lobby: [3.5, 0, 7.6, Math.PI] },
    islandBack: [[4.35, 0, -3.1, -Math.PI / 2], [4.35, 0, -2.1, -Math.PI / 2]], islandFront: [[2.35, 0, -2.25, Math.PI / 2], [2.35, 0, -3.0, Math.PI / 2]], barStools: [[2.72, 0.81, -3.3, Math.PI / 2], [2.72, 0.81, -2.6, Math.PI / 2], [2.72, 0.81, -1.9, Math.PI / 2]],
    wardrobe: [-7.0, 0, 1.4, Math.PI / 2], wardrobeIn: [-7.6, 0, 0.5, -Math.PI / 2], wardrobeArch: [-5.4, 0, 1.4, -Math.PI / 2],
    windowSpot: [0.6, 0, -4.3, Math.PI], windowFacing: [0.6, 0, -4.3, 0], terrace: [-0.5, 0, -6.6, 0],
    dining: [[-3.3, 0.47, -2.15, Math.PI], [-4.05, 0.47, -2.15, Math.PI], [-2.55, 0.47, -2.15, Math.PI]],
    raid: [aim(3.5, 3.9), aim(2.55, 3.2), aim(4.45, 3.1), aim(1.6, 2.2), aim(2.9, 1.6), aim(-1.4, 2.3)] };
  U.cams = {
    wide: { p: [5.0, 2.3, 4.35], l: [-1.3, 0.6, -2.6], fov: 64 },
    posing: { p: [0, 1.5, 3.44], l: [0, 1.15, -0.6], fov: 52 },
    sofa: { p: [1.05, 1.3, 1.55], l: [-0.1, 0.85, -0.95], fov: 44 },
    door: { p: [0.9, 1.55, 0.5], l: [3.5, 1.4, 5.0], fov: 52 },
    window: { p: [1.1, 1.3, -2.0], l: [0.4, 1.55, -4.6], fov: 52 },
    tv: { p: [2.1, 1.45, 1.25], l: [5.9, 1.5, 1.4], fov: 50 },
    wardrobe: { p: [-3.0, 1.55, 0.9], l: [-8.6, 1.3, 1.5], fov: 50 },
  };
  return g; }
