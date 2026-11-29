// "Round look" characters (george, 29 Nov 2026: match the chalk-tyre reference Short). Unlike the flat sticky
// cut-outs these are real 3D bodies: a pure-white sphere head with the face painted on as a projected decal, a 3D
// hair shell with painted strands, a bean-shaped torso wrapped in a painted outfit texture (ink seams, pockets,
// folds), thin dark noodle limbs that bend smoothly, mitten hands and L-shaped feet. Every part gets a dark
// inverted-hull ink line, is lit by the scene sun and casts real shadows.
//
//   import { makeChar } from '../../prototypes/round-look/char3d.js';
//   const c = makeChar(THREE, { outfit: 'cop', hair: { style: 'short', color: '#5a3622' }, hat: 'cop' }); scene.add(c.root);
//   per frame: c.root.position/rotation, then c.set({ expr, talk, look:[yaw,pitch,roll], lean, rHand: V | null, ... }, t)
//   or c.walk(phase, { speed })  then c.set(...).  c.handWorld('r') gives the hand position for props.

const INK = '#241318', LIMB = '#3b1d27';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const shade = (c, k, add = 0) => { const [r, g, b] = hex(c); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k + add))); return `rgb(${f(r)},${f(g)},${f(b)})`; };

// ---------- ink: inverted hull sharing the mesh's geometry ----------
const hullCache = new Map();
export function inkMat(THREE, width = 0.012, color = INK, extra = {}) {
  const key = width + color + (extra.alphaMap ? extra.alphaMap.uuid : '');
  if (hullCache.has(key)) return hullCache.get(key);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, ...extra });
  m.onBeforeCompile = (s) => { s.uniforms.uInk = { value: width };
    s.vertexShader = 'uniform float uInk;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * uInk;'); };
  m.customProgramCacheKey = () => 'ink' + width;
  hullCache.set(key, m); return m;
}
export function withInk(THREE, mesh, width = 0.012, color = INK, extra = {}) {
  const h = new THREE.Mesh(mesh.geometry, inkMat(THREE, width, color, extra)); h.castShadow = false; h.receiveShadow = false; h.userData.ink = true; mesh.add(h); mesh.userData.hull = h; return mesh;
}

// ---------- painted textures ----------
function canvasTex(THREE, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// fabric: fine weave + soft painted folds, so flat colours read as cloth
function fabric(x, x0, y0, w, h, base, r, folds = 6) {
  x.fillStyle = base; x.fillRect(x0, y0, w, h);
  for (let i = 0; i < 2200 * w * h / (1024 * 1024); i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; x.fillRect(x0 + r() * w, y0 + r() * h, 2 + r() * 5, 1.5); }
  for (let i = 0; i < folds; i++) { const fx = x0 + r() * w, fy = y0 + r() * h, len = 40 + r() * 90; x.strokeStyle = `rgba(0,0,0,${0.08 + r() * 0.08})`; x.lineWidth = 3 + r() * 4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(fx, fy); x.quadraticCurveTo(fx + (r() - 0.5) * 30, fy + len * 0.5, fx + (r() - 0.5) * 40, fy + len); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 2; x.beginPath(); x.moveTo(fx + 6, fy); x.quadraticCurveTo(fx + 6 + (r() - 0.5) * 30, fy + len * 0.5, fx + 6 + (r() - 0.5) * 40, fy + len); x.stroke(); }
}
const inkLine = (x, w = 7) => { x.strokeStyle = INK; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; };
// Outfit textures wrap the bean torso: u = 0.5 is the chest centre, u = 0.25 / 0.75 the sides (0.25 = character's
// right), top row = shoulders, bottom row = crotch. 1024 x 1024.
export const OUTFITS = {
  // Canadian highway patrol: navy duty jacket, gold buttons and badge, shoulder flashes, duty belt, yellow-striped trousers
  cop(x, w, h, o = {}) { const r = rng(7), navy = o.color || '#23304f', belt = h * 0.70, pants = h * 0.76;
    fabric(x, 0, 0, w, pants, navy, r, 14);
    // collar + grey shirt V and dark tie
    x.fillStyle = '#9aa3b4'; x.beginPath(); x.moveTo(w / 2 - 70, 0); x.lineTo(w / 2, 150); x.lineTo(w / 2 + 70, 0); x.fill();
    x.fillStyle = '#16192a'; x.beginPath(); x.moveTo(w / 2 - 16, 20); x.lineTo(w / 2 + 16, 20); x.lineTo(w / 2 + 10, 140); x.lineTo(w / 2, 158); x.lineTo(w / 2 - 10, 140); x.fill();
    x.fillStyle = shade(navy, 0.8); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 70, 0); x.lineTo(w / 2 + s * 8, 170); x.lineTo(w / 2 + s * 125, 60); x.lineTo(w / 2 + s * 120, 0); x.fill(); }
    inkLine(x, 6); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 70, 0); x.lineTo(w / 2 + s * 8, 170); x.lineTo(w / 2 + s * 125, 60); x.lineTo(w / 2 + s * 120, 0); x.stroke(); }
    // placket + buttons
    inkLine(x, 5); x.beginPath(); x.moveTo(w / 2 + 6, 170); x.lineTo(w / 2 + 6, belt); x.stroke();
    for (let i = 0; i < 3; i++) { const by = 230 + i * 150; x.fillStyle = '#e2b53e'; x.beginPath(); x.arc(w / 2 + 22, by, 13, 0, 7); x.fill(); inkLine(x, 4); x.stroke(); }
    // chest pockets with flaps
    for (const s of [-1, 1]) { const px = w / 2 + s * 120 - 62, py = 230; x.fillStyle = shade(navy, 0.92); x.fillRect(px, py, 124, 120); inkLine(x, 5); x.strokeRect(px, py, 124, 120);
      x.fillStyle = shade(navy, 1.1); x.beginPath(); x.moveTo(px - 4, py - 4); x.lineTo(px + 128, py - 4); x.lineTo(px + 128, py + 34); x.lineTo(px + 62, py + 50); x.lineTo(px - 4, py + 34); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#e2b53e'; x.beginPath(); x.arc(px + 62, py + 36, 9, 0, 7); x.fill(); inkLine(x, 3); x.stroke(); }
    // badge on the left chest (character's left = u > 0.5)
    { const bx = w / 2 + 120, by = 170; x.fillStyle = '#e8c04a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 20 : 38; x.lineTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr); } x.closePath(); x.fill(); inkLine(x, 4); x.stroke();
      x.fillStyle = '#a3261f'; x.beginPath(); x.arc(bx, by, 10, 0, 7); x.fill(); }
    // name bar + shoulder flashes (on the sides, near the top)
    x.fillStyle = '#d9d2bf'; x.fillRect(w / 2 - 180, 200, 90, 22); inkLine(x, 3); x.strokeRect(w / 2 - 180, 200, 90, 22);
    for (const u of [0.25, 0.75]) { const fx = u * w; x.fillStyle = '#e2b53e'; x.beginPath(); x.ellipse(fx, 120, 54, 70, 0, 0, 7); x.fill(); inkLine(x, 4); x.stroke(); x.fillStyle = '#a3261f'; x.beginPath(); x.ellipse(fx, 122, 30, 42, 0, 0, 7); x.fill(); }
    // side seams + back seam
    inkLine(x, 4); for (const u of [0.25, 0.75]) { x.globalAlpha = 0.5; x.beginPath(); x.moveTo(u * w, 210); x.lineTo(u * w, belt); x.stroke(); x.globalAlpha = 1; }
    // trousers + yellow stripes
    fabric(x, 0, pants, w, h - pants, '#1a2238', r, 4);
    x.fillStyle = '#f0c232'; for (const u of [0.25, 0.75]) x.fillRect(u * w - 9, pants, 18, h - pants);
    inkLine(x, 4); x.beginPath(); x.moveTo(w / 2, pants + 10); x.lineTo(w / 2, h); x.stroke();
    // duty belt: black leather, buckle, pouches, holster on the right hip, radio on the left
    x.fillStyle = '#17161a'; x.fillRect(0, belt, w, 70); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, belt + 8, w, 6);
    inkLine(x, 5); x.beginPath(); x.moveTo(0, belt); x.lineTo(w, belt); x.moveTo(0, belt + 70); x.lineTo(w, belt + 70); x.stroke();
    x.fillStyle = '#c9a03a'; x.fillRect(w / 2 - 34, belt + 8, 68, 54); inkLine(x, 4); x.strokeRect(w / 2 - 34, belt + 8, 68, 54); x.fillStyle = '#17161a'; x.fillRect(w / 2 - 18, belt + 22, 36, 26);
    for (const [u, ww, hh] of [[0.38, 60, 80], [0.62, 60, 80], [0.27, 80, 150], [0.72, 70, 120], [0.88, 50, 70], [0.12, 50, 70]]) { x.fillStyle = '#222026'; x.fillRect(u * w - ww / 2, belt - 6, ww, hh); inkLine(x, 4); x.strokeRect(u * w - ww / 2, belt - 6, ww, hh); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(u * w - ww / 2 + 6, belt, ww - 12, 6); }
    x.fillStyle = '#9a1f1f'; x.fillRect(0.72 * w - 12, belt + 10, 24, 24);   // radio light
  },
  // the driver: coral quilted puffer jacket over a mustard knit, jeans
  puffer(x, w, h, o = {}) { const r = rng(11), base = o.color || '#e8574a', pants = h * 0.8;
    fabric(x, 0, 0, w, pants, base, r, 6);
    // quilt bands
    for (let i = 1; i < 7; i++) { const y = i * pants / 7; const g = x.createLinearGradient(0, y - 30, 0, y + 6); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.fillRect(0, y - 40, w, 46);
      inkLine(x, 4); x.globalAlpha = 0.65; x.beginPath(); x.moveTo(0, y); for (let u = 0; u <= w; u += 32) x.lineTo(u, y + Math.sin(u * 0.05 + i) * 3); x.stroke(); x.globalAlpha = 1; }
    // high collar + mustard knit at the neck
    x.fillStyle = '#e8b23a'; x.beginPath(); x.moveTo(w / 2 - 60, 0); x.lineTo(w / 2, 110); x.lineTo(w / 2 + 60, 0); x.fill();
    for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(120,70,10,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2 - 50 + i * 9, 0); x.lineTo(w / 2 - 40 + i * 7, 80); x.stroke(); }
    x.fillStyle = shade(base, 0.86); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 60, 0); x.lineTo(w / 2 + s * 6, 120); x.lineTo(w / 2 + s * 6, 160); x.lineTo(w / 2 + s * 150, 40); x.lineTo(w / 2 + s * 140, 0); x.fill(); inkLine(x, 5); x.stroke(); }
    // zip
    x.fillStyle = '#c8c8cc'; x.fillRect(w / 2 - 5, 120, 10, pants - 120); inkLine(x, 4); x.beginPath(); x.moveTo(w / 2 - 6, 120); x.lineTo(w / 2 - 6, pants); x.moveTo(w / 2 + 6, 120); x.lineTo(w / 2 + 6, pants); x.stroke();
    x.fillStyle = '#d8d8dc'; x.fillRect(w / 2 - 9, 150, 18, 34); inkLine(x, 3); x.strokeRect(w / 2 - 9, 150, 18, 34);
    // hand pockets
    for (const s of [-1, 1]) { inkLine(x, 5); x.beginPath(); x.moveTo(w / 2 + s * 70, pants * 0.62); x.lineTo(w / 2 + s * 150, pants * 0.82); x.stroke(); }
    // jeans
    fabric(x, 0, pants, w, h - pants, '#3d5a86', r, 3);
    x.fillStyle = '#c9a03a'; for (let i = 0; i < 40; i++) x.fillRect(i * w / 40, pants + 4, 10, 3);
    inkLine(x, 5); x.beginPath(); x.moveTo(0, pants); x.lineTo(w, pants); x.moveTo(w / 2, pants); x.lineTo(w / 2, h); x.stroke();
  },
  // office shirt + tie like the reference driver (for later episodes)
  shirt(x, w, h, o = {}) { const r = rng(3), pants = h * 0.74; fabric(x, 0, 0, w, pants, o.color || '#f4f1ea', r, 10);
    for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(0,0,0,.035)'; x.lineWidth = 2; x.beginPath(); x.moveTo(r() * w, 0); x.lineTo(r() * w, pants); x.stroke(); }
    x.fillStyle = o.tie || '#f0a41e'; x.beginPath(); x.moveTo(w / 2 - 22, 20); x.lineTo(w / 2 + 22, 20); x.lineTo(w / 2 + 34, pants - 60); x.lineTo(w / 2, pants - 20); x.lineTo(w / 2 - 34, pants - 60); x.closePath(); x.fill();
    x.strokeStyle = '#c0601a'; x.lineWidth = 10; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(w / 2 - 40, 60 + i * 70); x.lineTo(w / 2 + 40, 100 + i * 70); x.stroke(); }
    inkLine(x, 5); x.beginPath(); x.moveTo(w / 2 - 22, 20); x.lineTo(w / 2 + 22, 20); x.lineTo(w / 2 + 34, pants - 60); x.lineTo(w / 2, pants - 20); x.lineTo(w / 2 - 34, pants - 60); x.closePath(); x.stroke();
    fabric(x, 0, pants, w, h - pants, o.pants || '#6b4226', r, 3); x.fillStyle = '#3a2416'; x.fillRect(0, pants, w, 40); inkLine(x, 5); x.beginPath(); x.moveTo(0, pants); x.lineTo(w, pants); x.moveTo(0, pants + 40); x.lineTo(w, pants + 40); x.stroke();
  },
};

// ---------- hair: painted onto a sphere shell (equirect: u = 0.25 is the front, top row = crown) ----------
function hairTex(THREE, { color = '#5a3622', style = 'short', seed = 4 } = {}) {
  const S = 1024;
  const front = (u) => { let a = Math.abs(((u - 0.25 + 1.5) % 1) - 0.5) * 2; return a; };   // 0 front .. 1 back
  const line = (u) => { const a = front(u); const sw = Math.exp(-Math.pow((u - 0.2) / 0.05, 2)) * 0.12;   // side-part swoop
    if (style === 'bob') return 0.74 + Math.pow(a, 0.8) * 1.85 - sw;
    if (style === 'bald') return 0.5;
    return 0.80 + Math.pow(a, 1.25) * 1.15 - sw; };
  const color0 = canvasTex(THREE, S, S, (x) => { const r = rng(seed); x.fillStyle = color; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) { const u = r() * S; x.strokeStyle = r() < 0.6 ? `rgba(0,0,0,${0.12 + r() * 0.18})` : `rgba(255,220,180,${0.06 + r() * 0.1})`; x.lineWidth = 2 + r() * 4; x.beginPath(); x.moveTo(u, 0); x.lineTo(u + (r() - 0.5) * 20, line(u / S) / Math.PI * S); x.stroke(); }
    // dark ink rim along the hairline
    x.strokeStyle = INK; x.lineWidth = 16; x.beginPath(); for (let u = 0; u <= S; u += 4) { const v = line(u / S) / Math.PI * S - 6; u ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke(); });
  const alpha = canvasTex(THREE, S, S, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, S, S); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, 0); for (let u = 0; u <= S; u += 4) x.lineTo(u, line(u / S) / Math.PI * S); x.lineTo(S, 0); x.fill(); });
  alpha.colorSpace = THREE.NoColorSpace;
  return { map: color0, alphaMap: alpha };
}

// ---------- faces ----------
// expression: brows [inner raise, outer raise] per side (-1..1), lids 0..1 (top lid closed fraction), mouth kind, extras
export const EXPR = {
  neutral: { b: [0, 0, 0, 0], lid: [0, 0], mouth: 'flat' },
  smug: { b: [-0.2, 0.5, -0.5, -0.1], lid: [0.45, 0.45], mouth: 'smirk' },
  happy: { b: [0.3, 0.2, 0.3, 0.2], lid: [0, 0], mouth: 'smile' },
  grin: { b: [0.4, 0.3, 0.4, 0.3], lid: [0.1, 0.1], mouth: 'grin' },
  angry: { b: [-0.9, 0.3, -0.9, 0.3], lid: [0.2, 0.2], mouth: 'frown', blush: 0.55 },
  shock: { b: [0.8, 0.6, 0.8, 0.6], lid: [0, 0], mouth: 'o', eyes: 'ring' },
  worried: { b: [0.9, -0.3, 0.9, -0.3], lid: [0, 0], mouth: 'wavy', eyes: 'ring', sweat: 1 },
  bored: { b: [0, -0.1, 0, -0.1], lid: [0.55, 0.55], mouth: 'flat' },
  sceptical: { b: [-0.5, -0.2, 0.5, 0.6], lid: [0.4, 0.2], mouth: 'side' },
  sad: { b: [0.7, -0.4, 0.7, -0.4], lid: [0.35, 0.35], mouth: 'frown' },
  focus: { b: [-0.6, 0.1, -0.6, 0.1], lid: [0.35, 0.35], mouth: 'flat' },
};
// draws into a canvas mapped onto [-0.95R, 0.95R] of the head's front plane
export function drawFace(x, S, e, { talk = 0, blink = 0, look = [0, 0] } = {}) {
  const P = S / 1.9, X = (v) => S / 2 + v * P, Y = (v) => S / 2 - v * P;
  x.clearRect(0, 0, S, S); x.lineCap = 'round'; x.lineJoin = 'round';
  if (e.blush) { for (const s of [-1, 1]) { const g = x.createRadialGradient(X(s * 0.42), Y(-0.12), 5, X(s * 0.42), Y(-0.12), 0.32 * P); g.addColorStop(0, `rgba(240,90,110,${0.5 * e.blush})`); g.addColorStop(1, 'rgba(240,90,110,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); }
    const g = x.createLinearGradient(0, Y(0.9), 0, Y(0.1)); g.addColorStop(0, `rgba(220,60,80,${0.35 * e.blush})`); g.addColorStop(1, 'rgba(220,60,80,0)'); x.fillStyle = g; x.fillRect(0, Y(0.9), S, Y(0.1) - Y(0.9)); }
  const ex = 0.29, ey = 0.06, erx = 0.085, ery = 0.13;
  for (const s of [-1, 1]) {   // s = -1 is the character's right (screen left when facing us)
    const i = s < 0 ? 0 : 1, cx = X(s * ex + look[0] * 0.05), cy = Y(ey + look[1] * 0.04), lid = clamp(Math.max(e.lid[i], blink));
    x.save();
    if (e.eyes === 'ring' && blink < 0.5) { x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 0.035 * P; x.beginPath(); x.ellipse(cx, cy, erx * 1.55 * P, erx * 1.55 * P, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(cx + look[0] * 6, cy, erx * 0.6 * P, 0, 7); x.fill(); }
    else if (lid > 0.92) { x.strokeStyle = INK; x.lineWidth = 0.04 * P; x.beginPath(); x.moveTo(cx - erx * 1.2 * P, cy + 4); x.quadraticCurveTo(cx, cy + erx * 0.6 * P, cx + erx * 1.2 * P, cy + 4); x.stroke(); }
    else { x.fillStyle = INK; x.beginPath(); x.ellipse(cx, cy, erx * P, ery * P, 0, 0, 7); x.fill();
      if (lid > 0.02) { const ly = cy - ery * P + lid * 2 * ery * P; x.globalCompositeOperation = 'destination-out'; x.fillRect(cx - erx * 2 * P, cy - ery * 2 * P, erx * 4 * P, ly - (cy - ery * 2 * P)); x.globalCompositeOperation = 'source-over';
        x.strokeStyle = INK; x.lineWidth = 0.035 * P; x.beginPath(); x.moveTo(cx - erx * 1.5 * P, ly - s * (e.b[i * 2] < -0.3 ? -0.03 * P : 0)); x.lineTo(cx + erx * 1.5 * P, ly + s * (e.b[i * 2] < -0.3 ? -0.03 * P : 0)); x.stroke(); } }
    x.restore();
    // brow: inner end near the nose, outer end at the side
    const bi = e.b[i * 2], bo = e.b[i * 2 + 1], by = ey + 0.3;
    x.strokeStyle = INK; x.lineWidth = 0.075 * P; x.beginPath();
    const ix = X(s * 0.13), ox = X(s * 0.47), iy = Y(by + bi * 0.1), oy = Y(by + bo * 0.1);
    x.moveTo(ix, iy); x.quadraticCurveTo((ix + ox) / 2, Math.min(iy, oy) - 0.05 * P, ox, oy); x.stroke();
  }
  // mouth
  const my = -0.34, open = clamp(talk); x.strokeStyle = INK; x.lineWidth = 0.05 * P;
  if (open > 0.08 || e.mouth === 'o') { const w = e.mouth === 'o' ? 0.11 : 0.1 + open * 0.06, hgt = e.mouth === 'o' ? 0.13 : 0.03 + open * 0.12;
    x.fillStyle = '#3a1016'; x.beginPath(); x.ellipse(X(0.02), Y(my), w * P, hgt * P, 0, 0, 7); x.fill(); x.stroke();
    x.save(); x.clip(); x.fillStyle = '#d0505e'; x.beginPath(); x.ellipse(X(0.02), Y(my - hgt * 0.9), w * 0.7 * P, hgt * 0.6 * P, 0, 0, 7); x.fill(); x.restore(); return; }
  x.beginPath();
  switch (e.mouth) {
    case 'smirk': x.moveTo(X(-0.12), Y(my + 0.02)); x.quadraticCurveTo(X(0.04), Y(my - 0.06), X(0.17), Y(my + 0.07)); break;
    case 'smile': x.moveTo(X(-0.16), Y(my + 0.05)); x.quadraticCurveTo(X(0), Y(my - 0.12), X(0.16), Y(my + 0.05)); break;
    case 'grin': x.fillStyle = '#fff'; x.moveTo(X(-0.2), Y(my + 0.06)); x.quadraticCurveTo(X(0), Y(my - 0.2), X(0.2), Y(my + 0.06)); x.closePath(); x.fill(); break;
    case 'frown': x.moveTo(X(-0.13), Y(my - 0.05)); x.quadraticCurveTo(X(0), Y(my + 0.07), X(0.13), Y(my - 0.05)); break;
    case 'wavy': x.moveTo(X(-0.16), Y(my)); for (let k = 1; k <= 6; k++) x.lineTo(X(-0.16 + k * 0.053), Y(my + (k % 2 ? 0.035 : -0.035))); break;
    case 'side': x.moveTo(X(0.0), Y(my)); x.quadraticCurveTo(X(0.1), Y(my - 0.02), X(0.18), Y(my + 0.03)); break;
    default: x.moveTo(X(-0.09), Y(my)); x.lineTo(X(0.09), Y(my));
  }
  x.stroke();
  if (e.sweat) { const sx = X(0.6), sy = Y(0.48); x.fillStyle = '#7cc8f0'; x.strokeStyle = INK; x.lineWidth = 0.025 * P; x.beginPath(); x.moveTo(sx, sy - 0.12 * P); x.quadraticCurveTo(sx + 0.08 * P, sy + 0.01 * P, sx, sy + 0.05 * P); x.quadraticCurveTo(sx - 0.08 * P, sy + 0.01 * P, sx, sy - 0.12 * P); x.fill(); x.stroke(); }
}
const mixE = (a, b, k) => ({ ...(k < 0.5 ? a : b), b: a.b.map((v, i) => lerp(v, b.b[i], k)), lid: a.lid.map((v, i) => lerp(v, b.lid[i], k)), blush: lerp(a.blush || 0, b.blush || 0, k) });

// ---------- hats ----------
function makeHat(THREE, kind, R, M) {
  const g = new THREE.Group();
  if (kind === 'cop') {   // peaked forage cap: navy crown, gold band, black visor
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.12, R * 0.98, R * 0.42, 40), M('#1f2944', 0.7)); crown.position.y = R * 0.21; crown.scale.z = 1.05;
    const top = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 40, 10, 0, Math.PI * 2, 0, 0.35), M('#1f2944', 0.7)); top.scale.set(1, 0.6, 1.05); top.position.y = R * 0.42 - R * 1.12 * 0.6 * Math.cos(0.35);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.0, R * 0.99, R * 0.16, 40), M('#e2b53e', 0.5)); band.position.y = R * 0.08;
    const vs = new THREE.Shape(); vs.absarc(0, 0, R * 0.98, Math.PI * 0.08, Math.PI * 0.92, false); vs.absellipse(0, 0, R * 0.98, R * 0.62 * 0.98 + R * 0.5, Math.PI * 0.92, Math.PI * 0.08, true);
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.0, R * 1.0, R * 0.05, 40, 1, false, -Math.PI * 0.42, Math.PI * 0.84), M('#101014', 0.25, 0.3)); visor.scale.set(1, 1, 0.75); visor.position.set(0, -R * 0.02, R * 0.36); visor.rotation.x = 0.3;
    const badge = new THREE.Mesh(new THREE.SphereGeometry(R * 0.11, 16, 10), M('#e8c04a', 0.35, 0.5)); badge.scale.z = 0.4; badge.position.set(0, R * 0.26, R * 1.08);
    for (const m of [crown, top, band, visor, badge]) { withInk(THREE, m, R * 0.035); m.castShadow = true; g.add(m); }
    g.position.y = R * 0.62; g.rotation.x = -0.12;
  }
  return g;
}

// ---------- the character ----------
export function makeChar(THREE, spec = {}) {
  const R = spec.R || 0.27, ink = spec.ink || 0.011;
  const M = (color, rough = 0.62, metal = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
  const root = new THREE.Group(), pelvis = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group();
  const HIP = spec.hip || 0.80, TOR = spec.torsoH || 0.60, TW = spec.torsoW || 0.205;
  root.add(pelvis); pelvis.position.y = HIP; pelvis.add(neck); neck.position.y = TOR * 0.86; neck.add(head); head.position.y = R * 0.8;
  // torso: a bean lathed from a smooth profile sampled evenly along its length (so the outfit texture isn't stretched)
  const prof = []; { const raw = []; for (let i = 0; i <= 200; i++) { const t = i / 200, y = -0.1 + t * (TOR + 0.1);
      const k = (y + 0.1) / (TOR + 0.1); let r = TW * Math.pow(Math.sin(Math.PI * clamp(k * 0.98 + 0.01)), 0.62) * (1 - 0.22 * Math.pow(k, 2.4)) * (1 + 0.06 * Math.sin(k * Math.PI * 1.2));
      raw.push([Math.max(r, 0.0005), y]); }
    let len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const L = len[len.length - 1]; for (let j = 0; j <= 48; j++) { const s = j / 48 * L; let i = 1; while (i < len.length - 1 && len[i] < s) i++; const f = (s - len[i - 1]) / (len[i] - len[i - 1]); prof.push(new THREE.Vector2(lerp(raw[i - 1][0], raw[i][0], f), lerp(raw[i - 1][1], raw[i][1], f))); } }
  const outfitTex = canvasTex(THREE, 1024, 1024, (x, w, h) => (typeof spec.outfit === 'function' ? spec.outfit : OUTFITS[spec.outfit || 'shirt'])(x, w, h, spec.outfitOpts || {}));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(prof, 64, Math.PI, Math.PI * 2), M('#ffffff', 0.78, 0, { map: outfitTex }));
  torso.scale.z = spec.torsoD || 0.82; torso.castShadow = torso.receiveShadow = true; withInk(THREE, torso, ink); pelvis.add(torso);
  // head: white sphere lit softly (emissive lift keeps the shadow side pearly, like the reference)
  const headM = M(spec.skin || '#ffffff', 0.55, 0, { emissive: new THREE.Color('#fff6ee'), emissiveIntensity: 0.1, envMapIntensity: 0.25 }); headM.color.set(spec.skin || '#f3f0ec');
  const skull = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), headM); skull.scale.y = 1.02; skull.castShadow = true; skull.receiveShadow = true; withInk(THREE, skull, ink * 1.25); head.add(skull);
  // face decal: front cap of a slightly bigger sphere, UVs = planar projection of the head's front plane
  const FS = 1024; const fc = document.createElement('canvas'); fc.width = fc.height = FS; const fx = fc.getContext('2d');
  const faceTex = new THREE.CanvasTexture(fc); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8;
  const fg = new THREE.SphereGeometry(R * 1.004, 64, 48, Math.PI / 2 - 1.35, 2.7, 0.25, 2.5); { const p = fg.attributes.position, uv = fg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (1.9 * R), 0.5 + p.getY(i) / (1.9 * R)); }
  const faceM = new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, emissive: '#ffffff', emissiveMap: faceTex, emissiveIntensity: 0.0 });
  const face = new THREE.Mesh(fg, faceM); face.scale.y = 1.02; face.renderOrder = 2; head.add(face);
  // hair shell
  let hair = null; const hs = spec.hair || { style: 'short', color: '#5a3622' };
  if (hs.style !== 'none') { const HT = hairTex(THREE, hs); const hm = M('#ffffff', 0.7, 0, { map: HT.map, alphaMap: HT.alphaMap, alphaTest: 0.5 });
    hair = new THREE.Mesh(new THREE.SphereGeometry(R * 1.045, 64, 48), hm); hair.scale.y = 1.02; hair.castShadow = true; withInk(THREE, hair, ink * 1.15, INK, { alphaMap: HT.alphaMap, alphaTest: 0.5 }); head.add(hair);
    if (hs.style === 'bun' || hs.bun) { const bun = new THREE.Mesh(new THREE.SphereGeometry(R * 0.32, 32, 24), M(hs.color, 0.7, 0, { map: HT.map })); bun.position.set(0, R * 0.55, -R * 0.85); bun.castShadow = true; withInk(THREE, bun, ink); head.add(bun); } }
  let hat = null; if (spec.hat) { hat = makeHat(THREE, spec.hat, R, M); head.add(hat); }
  // limbs: noodle tubes rebuilt each frame; hull shares the geometry
  const limbM = M(spec.limb || LIMB, 0.55), limbR = spec.limbR || 0.021;
  const mkLimb = () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), limbM); m.castShadow = true; m.frustumCulled = false; withInk(THREE, m, ink * 0.9); m.userData.hull.frustumCulled = false; root.add(m); return m; };
  const mkBall = (r, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), limbM); m.scale.set(sx, sy, sz); m.castShadow = true; withInk(THREE, m, ink * 0.9); root.add(m); return m; };
  const L = { armL: mkLimb(), armR: mkLimb(), legL: mkLimb(), legR: mkLimb(), footL: mkLimb(), footR: mkLimb() };
  const handL = mkBall(0.036, 1, 1.15, 0.9), handR = mkBall(0.036, 1, 1.15, 0.9), toeL = mkBall(limbR * 1.45), toeR = mkBall(limbR * 1.45), heelL = mkBall(limbR * 1.25), heelR = mkBall(limbR * 1.25);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function tube(m, pts, r) { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const g = new THREE.TubeGeometry(c, 20, r, 8, false); m.geometry.dispose(); m.geometry = g; m.userData.hull.geometry = g; }
  function bend(A, B, len, hint) { const d = B.clone().sub(A), dl = d.length(); if (dl > len * 0.995) { B = A.clone().add(d.multiplyScalar(len * 0.995 / dl)); }
    const D = B.clone().sub(A), n = hint.clone().sub(D.clone().multiplyScalar(hint.dot(D) / D.lengthSq())).normalize(); const h = Math.sqrt(Math.max(0, (len / 2) ** 2 - (D.length() / 2) ** 2));
    return [A, A.clone().add(B).multiplyScalar(0.5).add(n.multiplyScalar(h)), B]; }
  const ARM = spec.arm || 0.56, LEG = spec.leg || 0.79;
  const st = { expr: null, prev: null, exprT: -9 };
  const api = { root, pelvis, neck, head, R, torso, hair, hat, face, skull, hands: { l: handL, r: handR },
    // standing-pose state; anything left out falls back to a relaxed idle
    set(o = {}, t = 0) {
      // expression blend (0.15 s)
      const e = o.expr || 'neutral'; if (e !== st.expr) { st.prev = st.expr || e; st.expr = e; st.exprT = o.exprT ?? t; }
      const k = clamp((t - st.exprT) / 0.15); const E = mixE(EXPR[st.prev] || EXPR.neutral, EXPR[e] || EXPR.neutral, k);
      const bl = o.blink ?? ((t * 1.0 + (spec.seed || 0) * 0.37) % 3.7 < 0.12 ? 1 : 0);
      drawFace(fx, FS, E, { talk: o.talk || 0, blink: bl, look: o.eyes || [0, 0] }); faceTex.needsUpdate = true;
      // body
      const breath = Math.sin(t * 2.2 + (spec.seed || 0)) * 0.012;
      pelvis.position.y = HIP + (o.bob || 0) + (o.crouch ? -o.crouch : 0);
      pelvis.rotation.set(o.lean || 0, o.twist || 0, o.sway || 0); pelvis.scale.set(1, 1 + breath, 1);
      const lk = o.look || [0, 0, 0]; head.rotation.set(lk[1] || 0, lk[0] || 0, lk[2] || 0, 'YXZ');
      root.updateMatrixWorld(true);
      const PM = pelvis.matrix; const toRoot = (v) => v.clone().applyMatrix4(PM);
      const sh = (s) => toRoot(V(s * TW * 0.78, TOR * 0.56, 0.0)), hip = (s) => toRoot(V(s * 0.075, 0.0, 0.0));
      const swing = (s) => Math.sin(t * 1.3 + s + (spec.seed || 0)) * 0.015;
      const relaxed = (s) => toRoot(V(s * (TW + 0.05), TOR * 0.56 - ARM * 0.93, 0.03 + swing(s)));
      for (const [s, key, hand] of [[-1, 'R', handR], [1, 'L', handL]]) {
        const A = sh(s), B = (o['hand' + key] ? o['hand' + key].clone() : relaxed(s));
        const pts = bend(A, B, ARM, toRoot(V(s * 0.6, -0.2, -0.9)).sub(toRoot(V(0, 0, 0))).normalize().add(o['elbow' + key] || V(0, 0, 0)));
        tube(L['arm' + key], pts, limbR); hand.position.copy(pts[2]);
        // feet
        const F = o['foot' + key] ? o['foot' + key].clone() : V(s * 0.1, 0, 0.02); const H0 = hip(s); const ank = F.clone(); ank.y += 0.03;
        const fwd = V(Math.sin(o['footYaw' + key] || 0), 0, Math.cos(o['footYaw' + key] || 0)); const kneeHint = fwd.clone().add(V(s * 0.05, 0, 0));
        const lp = bend(H0, ank, LEG, kneeHint); tube(L['leg' + key], lp, limbR);
        const toe = lp[2].clone().add(fwd.clone().multiplyScalar(0.11)).add(V(0, -0.01 + (o['toeLift' + key] || 0), 0)); const heel = lp[2].clone().add(fwd.clone().multiplyScalar(-0.02));
        tube(L['foot' + key], [heel, lp[2].clone().lerp(toe, 0.5).add(V(0, 0.004, 0)), toe], limbR * 1.3);
        (s < 0 ? toeR : toeL).position.copy(toe); (s < 0 ? heelR : heelL).position.copy(heel);
      }
    },
    // walk cycle: returns foot/hand/bob params to merge into set()
    walk(phase, { stride = 0.24, lift = 0.07, arms = 0.16 } = {}) {
      const p = phase * Math.PI * 2, o = {};
      for (const [s, key, ph] of [[-1, 'R', 0], [1, 'L', Math.PI]]) { const a = p + ph; o['foot' + key] = V(s * 0.09, Math.max(0, Math.sin(a)) * lift, Math.cos(a) * stride); o['toeLift' + key] = Math.max(0, Math.sin(a)) * 0.03; }
      o.bob = -Math.abs(Math.cos(p)) * 0.025 + 0.012; o.sway = Math.sin(p) * 0.03; o.lean = 0.06; o.armSwing = arms;
      // arms swing opposite the legs
      const PMs = (s, a) => V(s * (TW + 0.08), TOR * 0.56 - ARM * 0.84 + 0.0, -Math.cos(a) * arms);
      o._armsRel = [PMs(-1, p + Math.PI), PMs(1, p)];
      return o;
    },
    handWorld(side = 'r') { const v = new THREE.Vector3(); (side === 'r' ? handR : handL).getWorldPosition(v); return v; },
    // helper to express a hand target in body space (relative to the pelvis), e.g. bodyPoint(0.1, 0.4, 0.25)
    bodyPoint(x, y, z) { root.updateMatrixWorld(true); return V(x, y, z).applyMatrix4(pelvis.matrix); },
  };
  return api;
}
