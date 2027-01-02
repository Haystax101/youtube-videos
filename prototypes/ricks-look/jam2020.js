// Traffic-jam-wagon props and drawn screens (Berlin 2020: an artist pulls a red handcart of 99 phones over a bridge and the map shows a jam).
// First used by Sluth dark/033. Every app, company and sign here is invented: a generic map app with a pin icon, no real logo, name or colours.
// 3D props are Groups, chunky and saturated to sit with the sticky cast and the Blender-baked berlin_bridge2020 / office2020 / wagon2020 /
// cityflat2020 sets. Everything is a pure function of its arguments (nothing keeps time), so frames render in any order.
//   screenCanvas(T, w, h)          canvas + CanvasTexture (flipY false, for glTF UV atlases) -> { c, x, t }
//   drawMapCell(x, X0, Y0, w, h, o)   one small phone map: o { red 0..1, t, seed, on 0..1, dots }
//   drawPhones(x, W, H, o)         the 10 x 10 cell atlas of wagon2020 / cityflat2020 screens: o { on(i), red(i), t, n }
//   drawNav(x, w, h, o)            the car touchscreen: map with the bridge road and the dots; o { red, card 0..1, route 0..1, t, turn }
//   drawMapBig(x, w, h, o)         a big phone map (board inserts): o { red, t, dots }
//   drawDiagram(x, w, h, o)        "You see" board: o { t, cars 0..1 (crossed out), phones 0..1 (ticked), crawl 0..1, stuck 0..1, paint 0..1 }
//   drawTally(x, w, h, o)          chalkboard: o { n bags counted, kids 0..1, full 0..1, t }
//   drawPayoff(x, w, h, o)         the company's answer: o { bubble 0..1 (typed), car, cart, camel 0..1 (pop), t }
//   drawCard(x, w, h, word, bg)    a CTA card (GENIUS ART / DANGEROUS PRANK)
//   scarf(T, o)                    knitted scarf for a sticky body (ring at the neck + a hanging tail): userData.flap(t, k)
//   simCard(T)                     a SIM card (gold chip), 25 x 15 mm
//   bag(T, col, o)                 a school backpack, base on y 0, front +z (~0.32 w x 0.42 h x 0.18 d)
//   glass(T, w, h, o)              a faint live glass plane (office front)
//   litter(T, n, o)                leaves and paper scraps blown along +x: userData.set(t, box)
//   classroom(T, A)                a simple studio-finished classroom (open front +z): desks, chairs, bags, board, window; userData { marks, board, mats }
const INK = '#17121c', YEL = '#ffd23a', RED = '#e8261c', GREEN = '#2fc060', ORANGE = '#ff8a1e', BLUE = '#2f6fff', TEAL = '#1fb5a8', CORAL = '#ff6a5a', VIOLET = '#8a5ad8';
export const PAL = { INK, YEL, RED, GREEN, ORANGE, BLUE, TEAL, CORAL, VIOLET };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const font = (x, s, c = '#fff', wgt = 800) => { x.font = `${wgt} ${s}px Poppins`; x.fillStyle = c; };
const txt = (x, s, c, t, X0, Y0, al = 'center', wgt = 800) => { font(x, s, c, wgt); x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X0, Y0); };
const outl = (x, s, c, t, X0, Y0, al = 'center', lw = 0.16) => { font(x, s, c); x.textAlign = al; x.textBaseline = 'alphabetic'; x.lineWidth = s * lw; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };
const rr = (x, X0, Y0, w, h, r, fill, stroke, lw = 4) => { x.beginPath(); x.roundRect(X0, Y0, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(); } };
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
// road colour for a jam level 0..1: green, orange, red, dark red
export const jamCol = (k) => k < 0.45 ? mix(GREEN, ORANGE, cl(k / 0.45)) : k < 0.8 ? mix(ORANGE, RED, (k - 0.45) / 0.35) : mix(RED, '#a8101a', (k - 0.8) / 0.2);
const quiet = (g) => { g.traverse(q => { q.userData.noCheck = q.userData.noFit = true; }); return g; };

export function screenCanvas(T, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, x, t }; }

// ------------------------------------------------------------------ icons
export function pin(x, cx, cy, s, col = RED) { x.save(); x.translate(cx, cy); x.beginPath(); x.moveTo(0, s * 0.55); x.bezierCurveTo(-s * 0.55, -s * 0.05, -s * 0.42, -s * 0.55, 0, -s * 0.55); x.bezierCurveTo(s * 0.42, -s * 0.55, s * 0.55, -s * 0.05, 0, s * 0.55);
  x.fillStyle = col; x.fill(); x.lineWidth = s * 0.08; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(0, -s * 0.2, s * 0.15, 0, 7); x.fillStyle = '#fff'; x.fill(); x.restore(); }
function dot(x, cx, cy, r, col = BLUE) { x.beginPath(); x.arc(cx, cy, r * 1.35, 0, 7); x.fillStyle = 'rgba(47,111,255,0.25)'; x.fill(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(cx, cy, r * 0.7, 0, 7); x.fillStyle = col; x.fill(); }
export function carIcon(x, cx, cy, s, col = '#4a8ad8') { x.save(); x.translate(cx, cy); x.lineJoin = 'round'; x.lineWidth = s * 0.07; x.strokeStyle = INK;
  x.beginPath(); x.moveTo(-s * 0.5, s * 0.1); x.lineTo(-s * 0.42, -s * 0.08); x.lineTo(-s * 0.22, -s * 0.12); x.lineTo(-s * 0.1, -s * 0.32); x.lineTo(s * 0.22, -s * 0.32); x.lineTo(s * 0.36, -s * 0.1); x.lineTo(s * 0.5, -s * 0.06); x.lineTo(s * 0.5, s * 0.12); x.closePath(); x.fillStyle = col; x.fill(); x.stroke();
  x.fillStyle = '#bfe4ff'; x.beginPath(); x.moveTo(-s * 0.06, -s * 0.27); x.lineTo(s * 0.03, -s * 0.27); x.lineTo(s * 0.03, -s * 0.12); x.lineTo(-s * 0.17, -s * 0.12); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(s * 0.09, -s * 0.27); x.lineTo(s * 0.19, -s * 0.27); x.lineTo(s * 0.29, -s * 0.1); x.lineTo(s * 0.09, -s * 0.1); x.closePath(); x.fill(); x.stroke();
  for (const w of [-0.28, 0.3]) { x.beginPath(); x.arc(s * w, s * 0.13, s * 0.11, 0, 7); x.fillStyle = '#2a2630'; x.fill(); x.stroke(); x.beginPath(); x.arc(s * w, s * 0.13, s * 0.04, 0, 7); x.fillStyle = '#c8ccd4'; x.fill(); } x.restore(); }
export function phoneIcon(x, cx, cy, s, col = '#2a2e3a', scr = '#8fd0ff') { x.save(); x.translate(cx, cy); rr(x, -s * 0.24, -s * 0.45, s * 0.48, s * 0.9, s * 0.08, col, INK, s * 0.06); rr(x, -s * 0.18, -s * 0.36, s * 0.36, s * 0.7, s * 0.03, scr, null); x.restore(); }
export function cartIcon(x, cx, cy, s, t = 0) { x.save(); x.translate(cx, cy); x.lineJoin = 'round'; x.lineWidth = s * 0.06; x.strokeStyle = INK;
  for (let i = 0; i < 7; i++) { const px = -s * 0.36 + i * s * 0.11; rr(x, px - s * 0.045, -s * 0.34 - 0.02 * s * Math.sin(t * 3 + i), s * 0.09, s * 0.16, s * 0.02, ['#ff3b30', '#2fc060', '#ffd23a', '#3a8aff', '#ff6ab0', '#1fb5a8', '#fff'][i], INK, s * 0.03); }
  x.beginPath(); x.moveTo(-s * 0.45, -s * 0.2); x.lineTo(s * 0.4, -s * 0.2); x.lineTo(s * 0.34, s * 0.08); x.lineTo(-s * 0.39, s * 0.08); x.closePath(); x.fillStyle = '#e02a22'; x.fill(); x.stroke();
  x.beginPath(); x.moveTo(s * 0.36, -s * 0.05); x.lineTo(s * 0.62, -s * 0.32); x.stroke(); x.beginPath(); x.moveTo(s * 0.56, -s * 0.38); x.lineTo(s * 0.68, -s * 0.26); x.stroke();
  for (const w of [-0.28, 0.24]) { x.beginPath(); x.arc(s * w, s * 0.16, s * 0.1, 0, 7); x.fillStyle = '#2a2630'; x.fill(); x.stroke(); } x.restore(); }
export function camelIcon(x, cx, cy, s, col = '#d8a25a') { x.save(); x.translate(cx, cy); x.lineJoin = 'round'; x.lineWidth = s * 0.06; x.strokeStyle = INK; x.fillStyle = col;
  x.beginPath(); x.moveTo(-s * 0.42, 0); x.quadraticCurveTo(-s * 0.36, -s * 0.2, -s * 0.2, -s * 0.18); x.quadraticCurveTo(-s * 0.12, -s * 0.42, s * 0.0, -s * 0.2); x.quadraticCurveTo(s * 0.1, -s * 0.38, s * 0.22, -s * 0.16);
  x.lineTo(s * 0.3, -s * 0.18); x.quadraticCurveTo(s * 0.36, -s * 0.45, s * 0.44, -s * 0.44); x.lineTo(s * 0.56, -s * 0.4); x.lineTo(s * 0.54, -s * 0.34); x.lineTo(s * 0.46, -s * 0.34); x.quadraticCurveTo(s * 0.4, -s * 0.05, s * 0.3, s * 0.04); x.lineTo(-s * 0.4, s * 0.06); x.closePath(); x.fill(); x.stroke();
  for (const [a, b] of [[-0.34, -0.3], [-0.2, -0.18], [0.14, 0.18], [0.26, 0.3]]) { x.beginPath(); x.moveTo(s * a, s * 0.04); x.lineTo(s * b, s * 0.42); x.stroke(); }
  x.beginPath(); x.arc(s * 0.47, -s * 0.4, s * 0.02, 0, 7); x.fillStyle = INK; x.fill(); x.restore(); }
function logo3(x, cx, cy, s) { [TEAL, CORAL, VIOLET].forEach((c, i) => { x.beginPath(); x.arc(cx + (i - 1) * s * 1.1, cy, s * 0.45, 0, 7); x.fillStyle = c; x.fill(); x.lineWidth = s * 0.1; x.strokeStyle = INK; x.stroke(); }); }

// ------------------------------------------------------------------ maps
// one small map: beige land, a blue river across, grey side streets, the bridge road running up the middle in its jam colour, the blue dots on it
export function drawMapCell(x, X0, Y0, w, h, o = {}) {
  const on = o.on ?? 1, red = cl(o.red ?? 0), t = o.t ?? 0, sd = o.seed ?? 0;
  x.save(); x.beginPath(); x.rect(X0, Y0, w, h); x.clip(); x.translate(X0, Y0);
  if (on <= 0) { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, w, h); x.restore(); return; }
  x.fillStyle = '#1c2640'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1f4a3a'; x.fillRect(w * (0.62 + 0.1 * hash(sd)), h * 0.12, w * 0.3, h * 0.16);   // a park
  x.fillStyle = '#1d5a9a'; x.beginPath(); x.moveTo(0, h * 0.5); x.bezierCurveTo(w * 0.3, h * 0.46, w * 0.7, h * 0.6, w, h * 0.55); x.lineTo(w, h * 0.66); x.bezierCurveTo(w * 0.7, h * 0.71, w * 0.3, h * 0.57, 0, h * 0.61); x.closePath(); x.fill();
  x.strokeStyle = '#4a5a7e'; x.lineWidth = w * 0.06; for (const yy of [0.2, 0.36, 0.78, 0.9]) { x.beginPath(); x.moveTo(0, h * yy); x.lineTo(w, h * (yy + 0.02)); x.stroke(); }
  for (const xx of [0.18, 0.82]) { x.beginPath(); x.moveTo(w * xx, 0); x.lineTo(w * xx, h); x.stroke(); }
  // the bridge road, in its jam colour, with a soft pulse of glow when red
  const rc = jamCol(red); if (red > 0.6) { x.strokeStyle = `rgba(255,40,30,${0.35 * (red - 0.6) / 0.4 * (0.7 + 0.3 * Math.sin(t * 6 + sd))})`; x.lineWidth = w * 0.3; x.beginPath(); x.moveTo(w * 0.5, 0); x.lineTo(w * 0.5, h); x.stroke(); }
  x.strokeStyle = '#0c1020'; x.lineWidth = w * 0.24; x.beginPath(); x.moveTo(w * 0.5, 0); x.lineTo(w * 0.5, h); x.stroke();
  x.strokeStyle = rc; x.lineWidth = w * 0.17; x.beginPath(); x.moveTo(w * 0.5, h * (0.05)); x.lineTo(w * 0.5, h * 0.95); x.stroke();
  // the dots crawl up the road together
  const n = o.dots ?? 5, yc = h * (0.72 - 0.25 * (((t * 0.05 + hash(sd + 3)) % 1))); for (let i = 0; i < n; i++) dot(x, w * (0.5 + 0.05 * Math.sin(i * 2.1 + sd)), yc + (i - n / 2) * h * 0.028, w * 0.055);
  pin(x, w * 0.5, h * 0.3, w * 0.22);
  // top bar
  rr(x, w * 0.06, h * 0.025, w * 0.88, h * 0.06, h * 0.03, '#2e3a5a', null); x.fillStyle = '#8a94b0'; x.fillRect(w * 0.2, h * 0.05, w * 0.5, h * 0.012);
  if (on < 1) { x.fillStyle = `rgba(12,14,20,${1 - on})`; x.fillRect(0, 0, w, h); }
  x.restore(); }
// the 10 x 10 atlas (row 0 at the top of the image, cells inset 4% / 3%, screen top = cell top)
export function drawPhones(x, W, H, o = {}) { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, W, H); const cw = W / 10, ch = H / 10, n = o.n ?? 99;
  for (let i = 0; i < n; i++) { const c = i % 10, r = Math.floor(i / 10), on = o.on ? o.on(i) : 1; if (on <= 0) continue;
    drawMapCell(x, c * cw + cw * 0.04, r * ch + ch * 0.03, cw * 0.92, ch * 0.94, { on, red: o.red ? o.red(i) : 0, t: (o.t ?? 0) + hash(i) * 7, seed: i, dots: 4 }); } }

// big map (touchscreen, board insert): a street grid around the river, the bridge road recolouring from the dots outward
function mapBase(x, w, h, o) { const t = o.t ?? 0, red = cl(o.red ?? 0);
  x.fillStyle = '#1c2640'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1f4a3a'; x.fillRect(w * 0.06, h * 0.08, w * 0.22, h * 0.18); x.fillRect(w * 0.7, h * 0.72, w * 0.24, h * 0.2);
  x.fillStyle = '#263252'; for (let i = 0; i < 18; i++) { const bx = hash(i) * w, by = hash(i + 40) * h; x.fillRect(bx, by, w * 0.08, h * 0.06); }
  x.fillStyle = '#1d5a9a'; x.beginPath(); x.moveTo(0, h * 0.44); x.bezierCurveTo(w * 0.35, h * 0.4, w * 0.6, h * 0.56, w, h * 0.5); x.lineTo(w, h * 0.62); x.bezierCurveTo(w * 0.6, h * 0.68, w * 0.35, h * 0.52, 0, h * 0.56); x.closePath(); x.fill();
  x.strokeStyle = '#4a5a7e'; x.lineCap = 'round'; x.lineWidth = Math.min(w, h) * 0.025; for (const yy of [0.15, 0.3, 0.75, 0.88]) { x.beginPath(); x.moveTo(0, h * yy); x.lineTo(w, h * (yy + 0.03)); x.stroke(); }
  for (const xx of [0.2, 0.78]) { x.beginPath(); x.moveTo(w * xx, 0); x.lineTo(w * xx + w * 0.03, h); x.stroke(); }
  // the bridge road: white casing, then the colour spreads from the cluster (y = cy) outward
  const RW = Math.min(w, h) * 0.055, cx = w * 0.5; x.strokeStyle = '#0c1020'; x.lineWidth = RW * 1.5; x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, h); x.stroke();
  x.strokeStyle = GREEN; x.lineWidth = RW; x.beginPath(); x.moveTo(cx, -4); x.lineTo(cx, h + 4); x.stroke();
  const cy = h * (0.56 - 0.08 * ((t * 0.04) % 1)), sp = h * 0.62 * red;
  if (red > 0) { if (red > 0.6) { x.strokeStyle = `rgba(255,40,30,${0.3 * (0.75 + 0.25 * Math.sin(t * 6))})`; x.lineWidth = RW * 3.2; x.beginPath(); x.moveTo(cx, cy - sp * 0.9); x.lineTo(cx, cy + sp * 0.9); x.stroke(); }
    x.strokeStyle = ORANGE; x.lineWidth = RW; x.beginPath(); x.moveTo(cx, cy - sp); x.lineTo(cx, cy + sp); x.stroke();
    x.strokeStyle = jamCol(0.55 + 0.45 * red); x.beginPath(); x.moveTo(cx, cy - sp * 0.75); x.lineTo(cx, cy + sp * 0.75); x.stroke(); }
  x.lineCap = 'butt'; const n = o.dots ?? 12; for (let i = 0; i < n; i++) dot(x, cx + RW * 0.35 * Math.sin(i * 2.3 + t * 0.6), cy + (i - n / 2) * RW * 0.55 + RW * 0.15 * Math.sin(t * 0.8 + i), RW * 0.42);
  return { cx, cy, RW }; }
export function drawMapBig(x, w, h, o = {}) { const m = mapBase(x, w, h, o); pin(x, m.cx + w * 0.2, h * 0.22, Math.min(w, h) * 0.09);
  rr(x, w * 0.05, h * 0.02, w * 0.9, h * 0.055, h * 0.027, '#2e3a5a', INK, 3); pin(x, w * 0.1, h * 0.048, h * 0.04); x.fillStyle = '#9aa0ac'; x.fillRect(w * 0.16, h * 0.042, w * 0.45, h * 0.012);
  if ((o.red ?? 0) > 0.7) { const k = sm(0.7, 0.9, o.red); rr(x, w * 0.08, h * (0.86 + 0.1 * (1 - k)), w * 0.84, h * 0.1, h * 0.02, '#fff', INK, 4); x.fillStyle = RED; x.beginPath(); x.arc(w * 0.18, h * (0.91 + 0.1 * (1 - k)), h * 0.025, 0, 7); x.fill();
    txt(x, h * 0.034, INK, 'Heavy traffic', w * 0.25, h * (0.925 + 0.1 * (1 - k)), 'left'); } }
// the car's touchscreen (landscape): the map, then the reroute card; o.route draws the blue way round
export function drawNav(x, w, h, o = {}) { const t = o.t ?? 0; x.save(); const m = mapBase(x, w, h, { ...o, dots: 9 });
  // his own car: a navigation arrow coming up the road from the bottom
  const ay = h * 0.9; x.save(); x.translate(m.cx, ay); x.rotate((o.turn ?? 0) * -1.2); x.beginPath(); x.moveTo(0, -h * 0.07); x.lineTo(h * 0.045, h * 0.04); x.lineTo(0, h * 0.015); x.lineTo(-h * 0.045, h * 0.04); x.closePath(); x.fillStyle = BLUE; x.fill(); x.lineWidth = h * 0.012; x.strokeStyle = '#fff'; x.stroke(); x.restore();
  const rk = cl(o.route ?? 0); if (rk > 0) { x.strokeStyle = '#2a6aff'; x.lineWidth = m.RW * 0.9; x.lineCap = 'round'; x.setLineDash([]); x.beginPath(); x.moveTo(m.cx, ay - h * 0.04); const pts = [[m.cx, h * 0.78], [w * 0.2 + w * 0.0, h * 0.77], [w * 0.2, h * 0.3], [w * 0.2, h * 0.02]]; let L = 0; const seg = [];
    let px = m.cx, py = ay - h * 0.04; for (const [a, b] of pts) { const d = Math.hypot(a - px, b - py); seg.push([px, py, a, b, d]); L += d; px = a; py = b; } let left = L * rk; x.moveTo(seg[0][0], seg[0][1]);
    for (const [a0, b0, a1, b1, d] of seg) { const k = Math.min(1, left / d); x.lineTo(a0 + (a1 - a0) * k, b0 + (b1 - b0) * k); left -= d; if (left <= 0) break; } x.stroke(); x.lineCap = 'butt'; }
  // the reroute card slides in from the right
  const ck = cl(o.card ?? 0); if (ck > 0) { const s = Math.min(1, ck * 1.25), bx = w * (0.5 + 0.5 * (1 - sm(0, 1, s))), bw = w * 0.46, by = h * 0.1, bh = h * 0.78;
    x.fillStyle = 'rgba(0,0,0,0.25)'; rr(x, bx + 6, by + 8, bw, bh, h * 0.05, 'rgba(0,0,0,0.25)'); rr(x, bx, by, bw, bh, h * 0.05, '#ffffff', INK, h * 0.012);
    x.fillStyle = RED; rr(x, bx, by, bw, bh * 0.3, h * 0.05, RED); x.fillRect(bx, by + bh * 0.2, bw, bh * 0.1);
    const pulse = 1 + 0.06 * Math.sin(t * 9); x.save(); x.translate(bx + bw * 0.14, by + bh * 0.15); x.scale(pulse, pulse); x.beginPath(); x.moveTo(0, -h * 0.06); x.lineTo(h * 0.06, h * 0.045); x.lineTo(-h * 0.06, h * 0.045); x.closePath(); x.fillStyle = YEL; x.fill(); x.lineWidth = h * 0.01; x.strokeStyle = INK; x.stroke(); txt(x, h * 0.06, INK, '!', 0, h * 0.035); x.restore();
    txt(x, h * 0.075, '#fff', 'Heavy traffic', bx + bw * 0.27, by + bh * 0.19, 'left');
    txt(x, h * 0.062, INK, 'Faster route', bx + bw * 0.08, by + bh * 0.45, 'left'); txt(x, h * 0.062, INK, 'found', bx + bw * 0.08, by + bh * 0.55, 'left');
    txt(x, h * 0.05, '#5a6070', '+ 0 min  (jam ahead)', bx + bw * 0.08, by + bh * 0.66, 'left', 600);
    const go = o.go ?? 0; rr(x, bx + bw * 0.08, by + bh * 0.73, bw * 0.84, bh * 0.2, bh * 0.1, go > 0 ? '#1d4fd8' : BLUE, INK, h * 0.01); txt(x, h * 0.075, '#fff', 'GO ROUND', bx + bw * 0.5, by + bh * 0.87); }
  x.restore(); }

// ------------------------------------------------------------------ boards
function board(x, w, h, bg = '#18224a', title, sub) { x.fillStyle = bg; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h * 0.4, w * 0.1, w / 2, h * 0.45, h * 0.7); g.addColorStop(0, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (title) outl(x, w * 0.075, YEL, title, w / 2, h * 0.1); if (sub) txt(x, w * 0.036, '#c8d4ff', sub, w / 2, h * 0.135, 'center', 600); }
// "You see": top panel the real street (cars zip past, crossed out; the phones in the cart ticked), bottom panel what the map sees
export function drawDiagram(x, w, h, o = {}) { const t = o.t ?? 0, cars = cl(o.cars ?? 0), phones = cl(o.phones ?? 0), crawl = cl(o.crawl ?? 0), stuck = cl(o.stuck ?? 0), paint = cl(o.paint ?? 0);
  board(x, w, h, '#16204a', 'WHAT THE MAP SEES');
  // panel 1: the street
  const P1 = [w * 0.05, h * 0.17, w * 0.9, h * 0.32]; rr(x, ...P1, w * 0.04, '#5a6478', INK, 8); x.save(); x.beginPath(); x.roundRect(...P1, w * 0.04); x.clip();
  x.fillStyle = '#8a94a8'; x.fillRect(P1[0], P1[1], P1[2], P1[3] * 0.25); x.fillStyle = '#3a4050'; x.fillRect(P1[0], P1[1] + P1[3] * 0.3, P1[2], P1[3] * 0.62);
  x.strokeStyle = '#f4f0e0'; x.lineWidth = 8; x.setLineDash([40, 36]); x.lineDashOffset = -t * 60; x.beginPath(); x.moveTo(P1[0], P1[1] + P1[3] * 0.61); x.lineTo(P1[0] + P1[2], P1[1] + P1[3] * 0.61); x.stroke(); x.setLineDash([]);
  txt(x, w * 0.04, '#fff', 'THE STREET', P1[0] + w * 0.03, P1[1] + w * 0.055, 'left');
  for (let i = 0; i < 2; i++) { const cx = P1[0] + ((t * 0.35 + i * 0.5) % 1.2 - 0.1) * P1[2]; carIcon(x, cx, P1[1] + P1[3] * (0.5 + 0.24 * i), w * 0.13, ['#4a8ad8', '#2fb0a0'][i]);
    if (cars > 0) { x.save(); x.globalAlpha = cars; x.strokeStyle = RED; x.lineWidth = 12; x.beginPath(); x.moveTo(cx - w * 0.06, P1[1] + P1[3] * (0.38 + 0.24 * i)); x.lineTo(cx + w * 0.06, P1[1] + P1[3] * (0.62 + 0.24 * i)); x.moveTo(cx + w * 0.06, P1[1] + P1[3] * (0.38 + 0.24 * i)); x.lineTo(cx - w * 0.06, P1[1] + P1[3] * (0.62 + 0.24 * i)); x.stroke(); x.restore(); } }
  const kx = P1[0] + P1[2] * (0.62 - 0.04 * Math.sin(t * 0.5)); cartIcon(x, kx, P1[1] + P1[3] * 0.5, w * 0.2, t);
  x.restore();
  if (cars > 0) { x.save(); x.globalAlpha = cars; rr(x, w * 0.08, h * 0.455, w * 0.4, h * 0.05, 16, '#fff', INK, 6); txt(x, w * 0.034, RED, 'CARS: NOT COUNTED', w * 0.28, h * 0.488); x.restore(); }
  if (phones > 0) { const s = 1 + 0.25 * Math.max(0, 1 - phones * 2) * 0 + 0.15 * (1 - sm(0, 1, phones)); x.save(); x.globalAlpha = Math.min(1, phones * 2); x.translate(w * 0.72, h * 0.48); x.scale(s, s); rr(x, -w * 0.2, -h * 0.025, w * 0.4, h * 0.05, 16, YEL, INK, 6); txt(x, w * 0.036, INK, 'PHONES: COUNTED', 0, h * 0.012); x.restore(); }
  // arrow down
  x.fillStyle = '#c8d4ff'; x.beginPath(); x.moveTo(w * 0.46, h * 0.515); x.lineTo(w * 0.54, h * 0.515); x.lineTo(w * 0.54, h * 0.535); x.lineTo(w * 0.58, h * 0.535); x.lineTo(w * 0.5, h * 0.565); x.lineTo(w * 0.42, h * 0.535); x.lineTo(w * 0.46, h * 0.535); x.closePath(); x.fill();
  // panel 2: the map
  const P2 = [w * 0.05, h * 0.575, w * 0.9, h * 0.38]; rr(x, ...P2, w * 0.04, '#ece6d8', INK, 8); x.save(); x.beginPath(); x.roundRect(...P2, w * 0.04); x.clip(); x.translate(P2[0], P2[1]); const W2 = P2[2], H2 = P2[3];
  x.fillStyle = '#c4e6ae'; x.fillRect(W2 * 0.05, H2 * 0.05, W2 * 0.2, H2 * 0.25); x.fillStyle = '#86c4ee'; x.fillRect(0, H2 * 0.7, W2, H2 * 0.14);
  const ry = H2 * 0.45, RW = H2 * 0.09; x.strokeStyle = '#fff'; x.lineWidth = RW * 1.5; x.beginPath(); x.moveTo(0, ry); x.lineTo(W2, ry); x.stroke();
  x.strokeStyle = GREEN; x.lineWidth = RW; x.beginPath(); x.moveTo(0, ry); x.lineTo(W2, ry); x.stroke();
  const cx2 = W2 * (0.3 + 0.1 * crawl + 0.02 * Math.sin(t * 0.4)); const sp = W2 * 0.5 * paint;
  if (paint > 0) { x.strokeStyle = `rgba(255,40,30,${0.35 * paint * (0.75 + 0.25 * Math.sin(t * 6))})`; x.lineWidth = RW * 3; x.beginPath(); x.moveTo(cx2 - sp, ry); x.lineTo(cx2 + sp, ry); x.stroke();
    x.strokeStyle = jamCol(0.6 + 0.4 * paint); x.lineWidth = RW; x.beginPath(); x.moveTo(cx2 - sp, ry); x.lineTo(cx2 + sp, ry); x.stroke(); }
  // a fast car-with-a-phone dot zips by (one dot, fast: nothing), and the cluster crawls
  const fx = ((t * 0.55) % 1.3 - 0.15) * W2; dot(x, fx, ry - RW * 0.2, RW * 0.35); x.strokeStyle = 'rgba(47,111,255,0.5)'; x.lineWidth = 4; x.beginPath(); x.moveTo(fx - W2 * 0.12, ry - RW * 0.2); x.lineTo(fx - RW * 0.4, ry - RW * 0.2); x.stroke();
  const n = 14, spread = W2 * (0.2 - 0.08 * crawl); for (let i = 0; i < n; i++) dot(x, cx2 + (i / (n - 1) - 0.5) * spread + W2 * 0.006 * Math.sin(t * 2 + i), ry + RW * 0.25 * Math.sin(i * 1.7 + t * 1.3), RW * 0.33);
  if (crawl > 0) { x.save(); x.globalAlpha = crawl; rr(x, W2 * 0.55, H2 * 0.06, W2 * 0.4, H2 * 0.2, 18, '#fff', INK, 5); x.beginPath(); x.arc(W2 * 0.64, H2 * 0.2, H2 * 0.07, Math.PI, 0); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    const na = Math.PI + 0.35 + 0.05 * Math.sin(t * 3); x.beginPath(); x.moveTo(W2 * 0.64, H2 * 0.2); x.lineTo(W2 * 0.64 + Math.cos(na) * H2 * 0.065, H2 * 0.2 + Math.sin(na) * H2 * 0.065); x.stroke(); txt(x, H2 * 0.08, INK, 'SLOW', W2 * 0.82, H2 * 0.19); x.restore(); }
  x.restore();
  if (stuck > 0) { const s = 0.6 + 0.4 * sm(0, 0.6, stuck) + 0.08 * Math.sin(t * 5) * stuck; x.save(); x.translate(w * 0.5, h * 0.62); x.scale(s, s); x.globalAlpha = Math.min(1, stuck * 2);
    rr(x, -w * 0.33, -h * 0.045, w * 0.66, h * 0.08, 30, '#fff', INK, 7); x.beginPath(); x.moveTo(-w * 0.05, h * 0.035); x.lineTo(0, h * 0.07); x.lineTo(w * 0.03, h * 0.035); x.fillStyle = '#fff'; x.fill(); txt(x, w * 0.055, RED, 'STUCK IN TRAFFIC?', 0, h * 0.012); x.restore(); }
  if (paint > 0.4) { x.save(); x.globalAlpha = sm(0.4, 0.7, paint); outl(x, w * 0.07, RED, 'JAM!', w * 0.5, h * 0.93); x.restore(); } }

// chalkboard tally: BAGS counted, CHILDREN 0, = FULL CLASS
export function drawTally(x, w, h, o = {}) { const n = Math.round(o.n ?? 0), t = o.t ?? 0;
  x.fillStyle = '#2f5a44'; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + 0.03 * hash(i)})`; x.fillRect(hash(i * 3) * w, hash(i * 7) * h, w * 0.15 * hash(i + 9), 3); }
  const chalk = (s, c, tx, X0, Y0, al = 'left') => { x.save(); x.globalAlpha = 0.92; txt(x, s, c, tx, X0, Y0, al, 800); x.restore(); };
  chalk(h * 0.13, '#f4f0e6', 'BAGS', w * 0.05, h * 0.2);
  // tally groups of five: 20 groups max shown, then the number
  const groups = Math.floor(Math.min(n, 60) / 5), rest = Math.min(n, 60) % 5; x.strokeStyle = '#f4f0e6'; x.lineWidth = h * 0.012; x.lineCap = 'round';
  const gx = (g) => w * 0.3 + (g % 12) * w * 0.055, gy = (g) => h * (0.1 + Math.floor(g / 12) * 0.16);
  for (let g = 0; g <= groups; g++) { const m = g < groups ? 5 : rest; for (let k = 0; k < Math.min(m, 4); k++) { x.beginPath(); x.moveTo(gx(g) + k * w * 0.01, gy(g)); x.lineTo(gx(g) + k * w * 0.01 + 2, gy(g) + h * 0.11); x.stroke(); }
    if (m === 5) { x.beginPath(); x.moveTo(gx(g) - w * 0.008, gy(g) + h * 0.08); x.lineTo(gx(g) + w * 0.042, gy(g) + h * 0.02); x.stroke(); } }
  chalk(h * 0.16, YEL, String(n), w * 0.95, h * 0.52, 'right');
  const kk = cl(o.kids ?? 0); if (kk > 0) { x.save(); x.globalAlpha = kk; chalk(h * 0.09, '#f4f0e6', 'CHILDREN:', w * 0.05, h * 0.7); chalk(h * 0.11, '#ff8a7a', '0', w * 0.42, h * 0.705); x.restore(); }
  const fk = cl(o.full ?? 0); if (fk > 0) { x.save(); const s = 0.7 + 0.3 * sm(0, 0.5, fk); x.translate(w * 0.5, h * 0.88); x.scale(s, s); x.globalAlpha = Math.min(1, fk * 2); x.rotate(-0.04);
    x.strokeStyle = YEL; x.lineWidth = h * 0.014; x.beginPath(); x.roundRect(-w * 0.42, -h * 0.09, w * 0.84, h * 0.14, 30); x.stroke(); chalk(h * 0.1, YEL, '= FULL CLASS', 0, h * 0.02, 'center'); x.restore(); } }

// the company's answer: an invented three-dot mark, a speech bubble typed in, then car, cart, camel popping up
export function drawPayoff(x, w, h, o = {}) { const t = o.t ?? 0; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#18305a'); g.addColorStop(1, '#0e1a36'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { const a = t * 0.05 + i / 12 * Math.PI * 2; x.fillStyle = 'rgba(255,255,255,0.04)'; x.beginPath(); x.moveTo(w / 2, h * 0.5); x.arc(w / 2, h * 0.5, h, a, a + 0.18); x.fill(); }
  rr(x, w * 0.3, h * 0.08, w * 0.4, h * 0.07, 24, '#22283a', INK, 6); logo3(x, w * 0.5, h * 0.115, w * 0.04);
  const bk = cl(o.bubble ?? 0); if (bk > 0) { const s = 0.5 + 0.5 * sm(0, 0.25, bk); x.save(); x.translate(w * 0.5, h * 0.4); x.scale(s, s);
    rr(x, -w * 0.42, -h * 0.11, w * 0.84, h * 0.2, 50, '#ffffff', INK, 9); x.beginPath(); x.moveTo(-w * 0.06, -h * 0.112); x.lineTo(0, -h * 0.16); x.lineTo(w * 0.05, -h * 0.112); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.fillRect(-w * 0.055, -h * 0.118, w * 0.1, 14);
    const L1 = 'We love creative', L2 = 'uses of our maps!', tot = L1.length + L2.length, nch = Math.floor(tot * sm(0.1, 0.9, bk));
    txt(x, w * 0.078, INK, L1.slice(0, Math.min(nch, L1.length)), 0, -h * 0.025); txt(x, w * 0.078, BLUE, L2.slice(0, Math.max(0, nch - L1.length)), 0, h * 0.045); x.restore(); }
  const tiles = [['car', o.car], ['cart', o.cart], ['camel', o.camel]];
  tiles.forEach(([k, v], i) => { v = cl(v ?? 0); if (v <= 0) return; const cx = w * (0.2 + 0.3 * i), cy = h * (0.66 + 0.012 * Math.sin(t * 3 + i)), pop = v < 0.4 ? 1.35 * sm(0, 0.4, v) : 1.35 - 0.35 * sm(0.4, 1, v);
    x.save(); x.translate(cx, cy); x.scale(pop, pop); x.rotate(0.04 * Math.sin(t * 2.5 + i * 2)); rr(x, -w * 0.13, -w * 0.13, w * 0.26, w * 0.3, 30, ['#ffd23a', '#ff8a6a', '#8ae0c8'][i], INK, 8);
    if (k === 'car') carIcon(x, 0, -w * 0.01, w * 0.2, '#4a8ad8'); else if (k === 'cart') cartIcon(x, 0, 0, w * 0.18, t); else camelIcon(x, -w * 0.01, 0, w * 0.2);
    txt(x, w * 0.045, INK, k.toUpperCase(), 0, w * 0.14); pin(x, w * 0.09, -w * 0.1, w * 0.06); x.restore(); }); }
export function drawCard(x, w, h, word, bg = GREEN) { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.lineWidth = w * 0.035; x.strokeStyle = INK; x.strokeRect(w * 0.03, h * 0.045, w * 0.94, h * 0.91);
  const parts = word.split(' '); const L = Math.max(...parts.map((q) => q.length)); const s = Math.min(h * 0.3, w * 1.45 / Math.max(1, L)); parts.forEach((p, i) => outl(x, s, '#ffffff', p, w / 2, h * (0.44 + (i - (parts.length - 1) / 2) * 0.34) + s * 0.35, 'center', 0.14)); }

// ------------------------------------------------------------------ 3D props
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.75, ...o });
// a knitted scarf for a sticky body: ring round the neck (body coords: neck about y 1.3) and a tail down the chest
export function scarf(T, o = {}) { const g = new T.Group(); g.name = 'scarf'; const a = C(T, o.color || '#e8402a'), b = C(T, o.stripe || '#ffd23a');
  const ring = new T.Mesh(new T.TorusGeometry(0.2, 0.055, 10, 28), a); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 0.9, 1); g.add(ring);
  const tail = new T.Group(); tail.position.set(0.07, -0.02, 0.15); g.add(tail);
  for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.BoxGeometry(0.12, 0.07, 0.035), i % 2 ? b : a); m.position.y = -0.04 - i * 0.07; tail.add(m); }
  const fr = new T.Mesh(new T.BoxGeometry(0.12, 0.04, 0.02), b); fr.position.y = -0.4; tail.add(fr);
  g.userData.flap = (t, k = 0.3) => { tail.rotation.x = -0.08 - 0.1 * k * (0.6 + 0.4 * Math.sin(t * 3.1)); tail.rotation.z = 0.12 * k * Math.sin(t * 2.3 + 1); };
  g.traverse(q => { q.userData.noCheck = true; q.castShadow = true; }); return g; }
export function simCard(T) { const g = new T.Group(); g.name = 'sim'; const c = new T.Mesh(new T.BoxGeometry(0.025, 0.0012, 0.015), C(T, '#f4f4f0', { roughness: 0.5 })); g.add(c);
  const chip = new T.Mesh(new T.BoxGeometry(0.009, 0.0014, 0.008), C(T, '#e0b040', { metalness: 0.7, roughness: 0.3 })); chip.position.set(-0.004, 0.0002, 0); g.add(chip); return quiet(g); }
export function bag(T, col = '#e8402a', o = {}) { const g = new T.Group(); g.name = 'bag'; const m = C(T, col), d = C(T, o.trim || '#2a2630'), W = 0.32, H = 0.4, D = 0.17;
  const body = new T.Mesh(new T.CapsuleGeometry(D / 2, H - D, 6, 14), m); body.scale.set(W / D, 1, 1); body.position.y = H / 2; g.add(body);
  const pk = new T.Mesh(new T.CapsuleGeometry(0.045, 0.08, 4, 10), C(T, o.pocket || '#ffd23a')); pk.rotation.z = Math.PI / 2; pk.scale.set(1, 1.6, 0.8); pk.position.set(0, H * 0.32, D * 0.5); g.add(pk);
  const fl = new T.Mesh(new T.BoxGeometry(W * 0.86, 0.02, D * 0.9), d); fl.position.set(0, H * 0.98, 0.0); fl.rotation.x = 0.15; g.add(fl);
  const hd = new T.Mesh(new T.TorusGeometry(0.05, 0.01, 6, 14, Math.PI), d); hd.position.set(0, H + 0.005, 0); g.add(hd);
  for (const s of [-1, 1]) { const st = new T.Mesh(new T.BoxGeometry(0.035, H * 0.8, 0.012), d); st.position.set(s * W * 0.25, H * 0.5, -D * 0.52); g.add(st); }
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return g; }
export function glass(T, w, h, o = {}) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ color: o.color || '#2a4a66', transparent: true, opacity: o.opacity ?? 0.32, roughness: 0.08, metalness: 0.3, depthWrite: false, envMapIntensity: 1.2 }));
  m.name = 'glass'; Object.assign(m.userData, { noCheck: true, noFit: true, noInk: true, noDepth: true, noTone: true }); m.renderOrder = 2; return m; }
// leaves and paper scraps skittering along +x in the wind: each a small flat card, tumbling, lifting a little, pure function of t
export function litter(T, n = 24, o = {}) { const g = new T.Group(); g.name = 'litter'; const cols = ['#c8782a', '#a85a20', '#e0a040', '#f4f0e4', '#d8d0c0', '#8a5a2a']; const L = [];
  for (let i = 0; i < n; i++) { const w = i % 4 === 3 ? 0.09 : 0.05, m = new T.Mesh(new T.PlaneGeometry(w, w * (i % 4 === 3 ? 0.7 : 0.55)), new T.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.9, side: T.DoubleSide }));
    m.castShadow = true; m.userData.noCheck = m.userData.noFit = true; g.add(m); L.push(m); }
  g.userData.set = (t, box) => { const [x0, x1, z0, z1, y] = box; L.forEach((m, i) => { const sp = 0.7 + 1.1 * hash(i + 5), len = x1 - x0, f = (hash(i) * len + t * sp) % len, gust = Math.max(0, Math.sin(t * 0.9 + i)) ** 3;
      m.position.set(x0 + f, y + 0.01 + 0.04 * gust * Math.abs(Math.sin(t * 3 + i)), z0 + (z1 - z0) * hash(i + 11) + 0.2 * Math.sin(t * 0.7 + i)); m.rotation.set(-Math.PI / 2 + 0.6 * gust * Math.sin(t * 7 + i), t * (1 + hash(i)) * 2, 0.4 * Math.sin(t * 5 + i)); }); };
  return g; }
// a simple classroom, open at the front (+z): x -4..4, z -6..0, floor y 0, ceiling y 3.1; 3 x 3 desks with chairs, school bags on every desk and chair,
// a green board on the back wall (a live plate: userData.board), a window in the left wall (userData.win), posters, a clock, shelves, a plant
export async function classroom(T, A) { const g = new T.Group(); g.name = 'classroom'; const mats = { wood: [], wall: [], cloth: [], paper: [], metal: [], paint: [] };
  const M = (cls, col, o) => { const m = C(T, col, o); mats[cls].push(m); return m; };
  const box = (w, h, d, m, x, y, z, nc = true) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = false; b.receiveShadow = true; if (nc) b.userData.noCheck = true; g.add(b); return b; };
  const floor = M('wood', '#b8885a'), wallM = M('wall', '#e8d8b0'), wall2 = M('wall', '#8ab8a8'), ceil = M('wall', '#f0ead8'), skirt = M('paint', '#5a6a7a');
  box(8.4, 0.1, 6.6, floor, 0, -0.05, -3.0);
  box(8.4, 3.2, 0.2, wallM, 0, 1.6, -6.1); box(0.2, 3.2, 6.4, wall2, -4.1, 1.6, -3.0); box(0.2, 3.2, 6.4, wallM, 4.1, 1.6, -3.0); box(8.4, 0.1, 6.6, ceil, 0, 3.15, -3.0);
  box(8.2, 0.14, 0.04, skirt, 0, 0.07, -5.99); box(0.04, 0.14, 6.2, skirt, -3.99, 0.07, -3.0); box(0.04, 0.14, 6.2, skirt, 3.99, 0.07, -3.0);
  box(8.2, 0.9, 0.03, M('paint', '#6a8ab0'), 0, 0.45, -5.985);   // dado
  // window on the left wall (the sun comes in here): frame + bars
  const fr = M('paint', '#f4f4ee'); const WIN = { c: [-3.99, 1.85, -2.6], w: 2.4, h: 1.6 };
  for (const dz of [-1.2, 0, 1.2]) box(0.08, 1.7, 0.07, fr, -3.98, 1.85, -2.6 + dz); for (const dy of [-0.8, 0, 0.8]) box(0.08, 0.07, 2.5, fr, -3.98, 1.85 + dy, -2.6);
  const sky = new T.Mesh(new T.PlaneGeometry(2.4, 1.6), new T.MeshBasicMaterial({ color: new T.Color('#cfe4f8').multiplyScalar(1.05) })); sky.position.set(-4.0, 1.85, -2.6); sky.rotation.y = Math.PI / 2; sky.userData.noCheck = true; sky.userData.noTone = true; g.add(sky);
  box(0.3, 0.06, 2.6, M('paint', '#f4f4ee'), -3.85, 1.02, -2.6);   // sill
  // the board (live plate in front)
  box(3.4, 1.5, 0.06, M('wood', '#6a4a2a'), 0.4, 1.75, -5.97);
  const bp = new T.Mesh(new T.PlaneGeometry(3.2, 1.3), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: true })); bp.position.set(0.4, 1.75, -5.935); bp.userData.noCheck = bp.userData.noFit = true; bp.userData.noTone = true; g.add(bp);
  box(3.4, 0.05, 0.12, M('wood', '#7a5a3a'), 0.4, 0.98, -5.9);
  // posters, clock, shelf with books
  const posters = [['#ffd23a', -2.6, 2.0], ['#ff8a6a', 2.9, 2.05], ['#8ad0ff', -1.55, 2.1]]; for (const [c, px, py] of posters) { const p = box(0.7, 0.9, 0.02, M('paper', c), px, py, -5.98); }
  const clk = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.05, 28), M('paint', '#f4f4ee')); clk.rotation.x = Math.PI / 2; clk.position.set(2.9, 2.75, -5.96); g.add(clk);
  const hand = new T.Mesh(new T.BoxGeometry(0.02, 0.15, 0.01), C(T, '#17121c')); hand.position.set(2.9, 2.8, -5.93); g.add(hand);
  box(1.6, 0.04, 0.35, M('wood', '#8a6a4a'), 3.2, 1.3, -1.6 - 0.2).rotation.y = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const bk = new T.Mesh(new T.BoxGeometry(0.05 + 0.03 * hash(i), 0.24 + 0.06 * hash(i + 2), 0.2), M('paper', ['#e8402a', '#2f6fff', '#2fc060', '#ffd23a', '#8a5ad8', '#ff8a1e'][i % 6])); bk.position.set(3.82, 1.44, -2.35 + i * 0.12); bk.userData.noCheck = true; g.add(bk); }
  const marks = { desks: [], teacher: [0.4, 0, -5.2] };
  const D = A && await A.loadModel('school_desk', { fallback: false }).catch(() => null), Ch = A && await A.loadModel('school_chair', { fallback: false }).catch(() => null);
  const cols = ['#e8402a', '#2f6fff', '#2fc060', '#ffd23a', '#8a5ad8', '#ff8a1e', '#1fb5a8', '#ff6ab0', '#3a3a4a'];
  let k = 0; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = -2.0 + c * 1.9, z = -3.9 + r * 1.35; marks.desks.push([x, 0.78, z]);
    if (D) { const d = D.clone(true); d.position.set(x, 0, z); d.rotation.y = Math.PI; g.add(d); } else { box(0.7, 0.04, 0.5, M('wood', '#c89a5a'), x, 0.76, z, false); for (const sx of [-0.3, 0.3]) for (const sz of [-0.2, 0.2]) box(0.03, 0.74, 0.03, M('metal', '#5a6070'), x + sx, 0.37, z + sz, false); }
    if (Ch) { const ch = Ch.clone(true); ch.position.set(x, 0, z + 0.5); ch.rotation.y = Math.PI; g.add(ch); }
    const b1 = bag(T, cols[k % 9], { pocket: cols[(k + 3) % 9] }); b1.position.set(x - 0.08, 0.8, z + 0.02); b1.rotation.y = (hash(k) - 0.5) * 0.6; b1.scale.setScalar(0.9); g.add(b1);
    if (k % 2 === 0) { const b2 = bag(T, cols[(k + 4) % 9], { pocket: cols[(k + 1) % 9] }); b2.position.set(x + 0.2, 0.8, z - 0.05); b2.rotation.y = (hash(k + 5) - 0.5) * 0.8; b2.rotation.z = 0.15; b2.scale.setScalar(0.8); g.add(b2); }
    k++; }
  // bags piled by the wall too (ninety-nine of them, roughly)
  for (let i = 0; i < 14; i++) { const b = bag(T, cols[(i * 5) % 9], { pocket: cols[(i * 2 + 1) % 9] }); b.position.set(-3.6 + (i % 7) * 0.3, 0, -5.6 + Math.floor(i / 7) * 0.35); b.rotation.y = (hash(i + 30) - 0.5) * 0.9; b.scale.setScalar(0.85); g.add(b); }
  g.traverse(q => { if (q.isMesh && !q.userData.noCheck) { q.castShadow = true; q.receiveShadow = true; } });
  Object.assign(g.userData, { marks, board: bp, win: WIN, mats, clockHand: hand }); return g; }

// ---------------------------------------------------------------- a big bushy moustache over face2's rich face (it has no tache of its own)
// usage: makeSticky(THREE, { rich: withTache(X.RICH, { color: '#c8c2b8' }), ... }). Drawn in face2's units (0,0 = face centre, mouth at y 0.38).
export function withTache(rich, o = {}) { const col = o.color || '#c8c2b8', dark = o.dark || '#8a847c', SPAN = 0.76 * Math.PI;
  return (x, S, spec, expr, t = 0, talk = 0, lv = {}) => { rich(x, S, spec, expr, t, talk, lv); const u = S / SPAN; x.save(); x.setTransform(u, 0, 0, u, S / 2, S / 2); x.lineJoin = 'round'; x.lineCap = 'round';
    const dy = -0.012 * (talk || 0), tip = 0.02 * Math.sin(t * 3.1), y0 = 0.222 + dy;
    const shape = () => { x.beginPath(); x.moveTo(0, y0 + 0.02); x.bezierCurveTo(-0.1, y0 - 0.02, -0.25, y0 - 0.005, -0.31, y0 + 0.07);   // top edge, left half
      x.bezierCurveTo(-0.36, y0 + 0.13, -0.35, y0 + 0.19 + tip, -0.33, y0 + 0.21 + tip);                                                   // droopy left tip
      x.quadraticCurveTo(-0.29, y0 + 0.15, -0.24, y0 + 0.135); x.quadraticCurveTo(-0.2, y0 + 0.15, -0.16, y0 + 0.125); x.quadraticCurveTo(-0.11, y0 + 0.14, -0.07, y0 + 0.115); x.quadraticCurveTo(-0.03, y0 + 0.125, 0, y0 + 0.1);   // scalloped lower edge
      x.quadraticCurveTo(0.03, y0 + 0.125, 0.07, y0 + 0.115); x.quadraticCurveTo(0.11, y0 + 0.14, 0.16, y0 + 0.125); x.quadraticCurveTo(0.2, y0 + 0.15, 0.24, y0 + 0.135); x.quadraticCurveTo(0.29, y0 + 0.15, 0.33, y0 + 0.21 - tip);
      x.bezierCurveTo(0.35, y0 + 0.19 - tip, 0.36, y0 + 0.13, 0.31, y0 + 0.07); x.bezierCurveTo(0.25, y0 - 0.005, 0.1, y0 - 0.02, 0, y0 + 0.02); x.closePath(); };
    shape(); x.fillStyle = col; x.fill();
    x.save(); shape(); x.clip(); x.strokeStyle = dark; x.lineWidth = 0.012; x.beginPath();   // hair strokes
    for (let i = -7; i <= 7; i++) { if (!i) continue; const sx = i * 0.042, sy = y0 + 0.04 + Math.abs(i) * 0.004; x.moveTo(sx, sy); x.quadraticCurveTo(sx + Math.sign(i) * 0.03, sy + 0.05, sx + Math.sign(i) * 0.045, sy + 0.1); } x.stroke();
    x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(-0.14, y0 + 0.04, 0.07, 0.018, -0.2, 0, 7); x.ellipse(0.14, y0 + 0.04, 0.07, 0.018, 0.2, 0, 7); x.fill(); x.restore();
    shape(); x.strokeStyle = '#17131a'; x.lineWidth = 0.022; x.stroke(); x.restore(); };
}
