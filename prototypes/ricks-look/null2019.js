// NULL number plate props and drawn screens (2019: a security expert's vanity plate reads NULL; ticket systems that write "null" for an
// unreadable plate send strangers' tickets to him). First used by Sluth dark/035. Every plate, device, app and form here is invented: the
// plate is a plain generic plate (no real state design, slogan or colours), the ticket writer and the city form are made up.
// Everything is a pure function of its arguments (nothing keeps time), so frames render in any order.
//   numberPlate(T)                the NULL plate (0.305 x 0.152): userData { screws[4] (turn them), setWord(word) }
//   screwdriver(T)                tip at the local origin, handle along +y
//   envelopes(T, n)               instanced window envelopes (city fine notices): set(list [{ p, r, s }])
//   ticket(T, o)                  a citation card: userData.draw(key, { car, plate, amt, n })
//   handheld(T)                   the warden's ticket writer: userData { draw(key, fn), print(k) (paper strip out of the top), strip }
//   phone(T)                      his phone: userData.draw(key, fn)
//   mailTub(T)                    a postal tub heaped with envelopes
//   cakePlate(T)                  an empty cake plate: crumbs, a smear of icing, a fork
//   skyDome(T, o)                 a low-sun sky (gradient + soft clouds) on a big inside-out sphere: add it to an outdoor set
//   drawHand(x, w, h, st)         the handheld's screen. st.mode: 'scan' | 'blank' | 'match'
//   drawPhone(x, w, h, st)        the phone's screen. st.mode: 'pay' | 'link'
//   drawCode(x, w, h, st)         the laptop: a code editor, plate = null; and an EMPTY box
//   drawTicket(x, w, h, o)        a citation (car picture in o.car colour)
//   drawSign(x, w, h, word)       a little painted wooden name sign
import { screenCanvas } from './domain2015.js';
export { screenCanvas };
const INK = '#17121c', NAVY = '#1e2a5a', RED = '#d8302a', GREEN = '#25a05a', YEL = '#ffd23a', PAPER = '#f6f2e6', TEAL = '#17a39a';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const font = (x, s, c = '#fff', wgt = 800) => { x.font = `${wgt} ${s}px Poppins`; x.fillStyle = c; };
const txt = (x, s, c, t, X0, Y0, al = 'left', wgt = 800) => { font(x, s, c, wgt); x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X0, Y0); };
const fit = (x, s, t, maxW, wgt = 800) => { font(x, s, '#000', wgt); const m = x.measureText(t).width; return m > maxW ? s * maxW / m : s; };
const ftxt = (x, s, c, t, X0, Y0, maxW, al = 'left', wgt = 800) => txt(x, fit(x, s, t, maxW, wgt), c, t, X0, Y0, al, wgt);
const rr = (x, X0, Y0, w, h, r, fill, stroke, lw = 4) => { x.beginPath(); x.roundRect(X0, Y0, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(); } };
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.75, ...o });
const quiet = (g) => { g.traverse(q => { q.userData.noCheck = true; if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return g; };
function tick(x, cx, cy, s, col = '#fff') { x.save(); x.strokeStyle = col; x.lineWidth = s * 0.2; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx - s * 0.45, cy); x.lineTo(cx - s * 0.1, cy + s * 0.35); x.lineTo(cx + s * 0.5, cy - s * 0.4); x.stroke(); x.restore(); }
// a side-on car for pictures: body colour col
export function carIcon(x, cx, cy, s, col = '#4a8ad8') { x.save(); x.translate(cx, cy); x.lineJoin = 'round'; x.lineWidth = s * 0.05; x.strokeStyle = INK;
  x.fillStyle = col; x.beginPath(); x.moveTo(-0.5 * s, 0.12 * s); x.lineTo(-0.48 * s, -0.06 * s); x.lineTo(-0.3 * s, -0.1 * s); x.lineTo(-0.18 * s, -0.27 * s); x.lineTo(0.18 * s, -0.27 * s); x.lineTo(0.3 * s, -0.1 * s); x.lineTo(0.48 * s, -0.05 * s); x.lineTo(0.5 * s, 0.12 * s); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#bfe0ff'; x.beginPath(); x.moveTo(-0.15 * s, -0.22 * s); x.lineTo(-0.02 * s, -0.22 * s); x.lineTo(-0.02 * s, -0.11 * s); x.lineTo(-0.24 * s, -0.11 * s); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(0.03 * s, -0.22 * s); x.lineTo(0.15 * s, -0.22 * s); x.lineTo(0.24 * s, -0.11 * s); x.lineTo(0.03 * s, -0.11 * s); x.closePath(); x.fill(); x.stroke();
  for (const wx of [-0.29, 0.29]) { x.fillStyle = '#22222a'; x.beginPath(); x.arc(wx * s, 0.13 * s, 0.1 * s, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#c8ccd4'; x.beginPath(); x.arc(wx * s, 0.13 * s, 0.045 * s, 0, 7); x.fill(); }
  x.restore(); }
// ------------------------------------------------------------------ drawn faces
function plateFace(x, w, h, word = 'NULL') { x.fillStyle = '#f1efe6'; x.fillRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0.08)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  rr(x, w * 0.025, h * 0.05, w * 0.95, h * 0.9, h * 0.08, null, NAVY, h * 0.035);
  for (const [px, py] of [[0.11, 0.18], [0.89, 0.18], [0.11, 0.82], [0.89, 0.82]]) { x.fillStyle = '#c8c4b8'; x.beginPath(); x.arc(w * px, h * py, h * 0.05, 0, 7); x.fill(); }
  rr(x, w * 0.2, h * 0.1, w * 0.13, h * 0.13, 4, '#e0562a'); rr(x, w * 0.67, h * 0.1, w * 0.13, h * 0.13, 4, '#2a9a6a');   // two registration stickers (invented colours, no text)
  const s = fit(x, h * 0.62, word, w * 0.8); x.save(); x.font = `800 ${s}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = NAVY; x.fillText(word, w / 2, h * 0.5 + s * 0.36); x.restore();
  x.fillStyle = '#8a8478'; x.fillRect(w * 0.3, h * 0.86, w * 0.4, h * 0.025); }
export function drawTicket(x, w, h, o = {}) { const u = w / 512; x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
  x.fillStyle = '#e8e0c8'; for (let i = 0; i < 6; i++) x.fillRect(0, h * (0.2 + i * 0.13), w, 2 * u);
  x.fillStyle = RED; x.fillRect(0, 0, w, 86 * u); ftxt(x, 46 * u, '#fff', 'PARKING FINE', w / 2, 60 * u, w * 0.9, 'center');
  rr(x, 30 * u, 110 * u, w - 60 * u, 250 * u, 14 * u, '#cfd8e0', INK, 4 * u); x.fillStyle = '#8a8e96'; x.fillRect(30 * u, 300 * u, w - 60 * u, 60 * u);
  carIcon(x, w / 2, 260 * u, 340 * u, o.car || '#e0a830');
  txt(x, 34 * u, INK, 'PLATE:', 40 * u, 430 * u); ftxt(x, 60 * u, RED, o.plate || 'NULL', 190 * u, 436 * u, w - 220 * u);
  txt(x, 34 * u, INK, 'FINE:', 40 * u, 506 * u); txt(x, 52 * u, INK, '$' + (o.amt || 65), 190 * u, 510 * u);
  x.fillStyle = '#3a3a4a'; x.fillRect(40 * u, 548 * u, w * 0.6, 10 * u); x.fillRect(40 * u, 572 * u, w * 0.45, 10 * u); }
function envFace(x, w, h) { x.fillStyle = '#efe8d6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8bca0'; x.lineWidth = w * 0.02; x.strokeRect(w * 0.01, h * 0.01, w * 0.98, h * 0.98);
  rr(x, w * 0.08, h * 0.44, w * 0.56, h * 0.36, 4, '#f8f6f0', '#b8b0a0', 2); x.fillStyle = '#3a3a4a'; x.fillRect(w * 0.12, h * 0.52, w * 0.4, h * 0.06); x.fillRect(w * 0.12, h * 0.64, w * 0.3, h * 0.06);
  x.fillStyle = RED; x.fillRect(w * 0.08, h * 0.1, w * 0.5, h * 0.18); txt(x, h * 0.13, '#fff', 'FINE NOTICE', w * 0.1, h * 0.24, 'left', 800);
  rr(x, w * 0.74, h * 0.1, w * 0.18, h * 0.28, 2, '#2a6a9a'); }
export function drawSign(x, w, h, word) { x.fillStyle = '#b07848'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 5; i++) x.fillRect(0, h * (0.1 + i * 0.2), w, h * 0.03);
  rr(x, w * 0.03, h * 0.06, w * 0.94, h * 0.88, h * 0.12, null, '#5a3a22', h * 0.06); const s = fit(x, h * 0.6, word, w * 0.84); x.save(); x.font = `800 ${s}px Poppins`; x.textAlign = 'center'; x.fillStyle = '#fff6e0'; x.lineWidth = s * 0.14; x.strokeStyle = '#3a2414'; x.lineJoin = 'round'; x.strokeText(word, w / 2, h * 0.5 + s * 0.36); x.fillText(word, w / 2, h * 0.5 + s * 0.36); x.restore(); }
// the warden's screen: 'scan' { k 0..1: NULL read, then NO RECORD / SKIP } | 'blank' { fill 0..1 (empty box -> NULL), t (caret) } | 'match' { k 0..1 }
export function drawHand(x, w, h, st = {}) { const u = w / 512, t = st.t ?? 0; x.fillStyle = '#0e1a22'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1f6a8a'; x.fillRect(0, 0, w, 64 * u); txt(x, 30 * u, '#e8f4ff', 'CITATION', 24 * u, 44 * u); txt(x, 24 * u, '#9ad0e8', '4:12 PM', w - 24 * u, 42 * u, 'right', 600);
  const field = (y, label, val, col = '#fff', box = '#24404e') => { txt(x, 30 * u, '#8ab4c8', label, 24 * u, y - 14 * u, 'left', 700); rr(x, 24 * u, y, w - 48 * u, 92 * u, 10 * u, box, '#4a7a90', 3 * u); if (val) ftxt(x, 66 * u, col, val, w / 2, y + 70 * u, w - 90 * u, 'center'); };
  if (st.mode === 'scan') { const k = st.k ?? 0; field(140 * u, 'PLATE', k > 0.15 ? 'NULL' : '', '#ffffff');
    if (k > 0.45) { rr(x, 24 * u, 270 * u, w - 48 * u, 110 * u, 12 * u, '#3a2a1a', '#e8a21c', 4 * u); ftxt(x, 50 * u, '#ffd23a', 'NO RECORD', w / 2, 340 * u, w - 80 * u, 'center'); }
    if (k > 0.75) { rr(x, 60 * u, 400 * u, w - 120 * u, 76 * u, 38 * u, '#2a8a4a'); ftxt(x, 40 * u, '#fff', 'SKIP CAR', w / 2, 452 * u, w - 160 * u, 'center'); } return; }
  if (st.mode === 'blank') { const f = st.fill ?? 0; field(140 * u, 'PLATE', f > 0.5 ? 'NULL' : '', '#ffd23a', f > 0.5 ? '#3a3010' : '#24404e');
    if (f <= 0.5 && Math.floor(t * 3) % 2 === 0) { x.fillStyle = '#e8f4ff'; x.fillRect(w / 2 - 3 * u, 158 * u, 6 * u, 56 * u); }
    if (f <= 0.5) { txt(x, 28 * u, '#e86a5a', "CAN'T READ PLATE", w / 2, 290 * u, 'center', 700); } else { rr(x, 60 * u, 262 * u, w - 120 * u, 64 * u, 32 * u, '#8a6a10'); ftxt(x, 30 * u, '#fff', 'AUTO-FILLED', w / 2, 305 * u, w - 160 * u, 'center'); }
    txt(x, 30 * u, '#8ab4c8', 'FINE', 24 * u, 380 * u, 'left', 700); txt(x, 54 * u, '#fff', '$65', 24 * u, 440 * u); return; }
  if (st.mode === 'match') { const k = st.k ?? 0; field(110 * u, 'PLATE', 'NULL', '#ffd23a', '#3a3010');
    if (k > 0.2) { x.strokeStyle = '#ffd23a'; x.lineWidth = 8 * u; x.beginPath(); x.moveTo(w / 2, 206 * u); x.lineTo(w / 2, 206 * u + 60 * u * cl((k - 0.2) / 0.3)); x.stroke(); }
    if (k > 0.5) { rr(x, 24 * u, 270 * u, w - 48 * u, 150 * u, 12 * u, '#14402a', '#3ad07a', 4 * u); txt(x, 28 * u, '#8ae0b0', 'OWNER FOUND', w / 2, 312 * u, 'center', 700); ftxt(x, 44 * u, '#fff', '1428 PALM DRIVE', w / 2, 376 * u, w - 80 * u, 'center'); }
    if (k > 0.8) { rr(x, 60 * u, 440 * u, w - 120 * u, 60 * u, 30 * u, RED); ftxt(x, 30 * u, '#fff', 'SEND FINE', w / 2, 481 * u, w - 160 * u, 'center'); } return; } }
// the phone: 'pay' { k 0..1: PAY button pressed -> PAID } | 'link' { k 0..1: the plate links to his address }
export function drawPhone(x, w, h, st = {}) { const u = w / 360; x.fillStyle = '#f0f2f6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a3a6a'; x.fillRect(0, 0, w, 110 * u);
  ftxt(x, 30 * u, '#fff', 'CITY PARKING', w / 2, 72 * u, w - 40 * u, 'center');
  if (st.mode === 'pay') { const k = st.k ?? 0; rr(x, 20 * u, 140 * u, w - 40 * u, 190 * u, 16 * u, '#fff', '#c8ccd8', 3 * u); txt(x, 22 * u, '#6a7088', 'ONE PARKING FINE', 40 * u, 180 * u, 'left', 700);
    txt(x, 64 * u, '#20223a', '$35', 40 * u, 260 * u); txt(x, 24 * u, '#6a7088', 'PLATE: NULL', 40 * u, 306 * u, 'left', 700);
    if (k < 0.5) { const d = 6 * u * (k > 0.2 ? 0 : 1); rr(x, 40 * u, 380 * u + 6 * u, w - 80 * u, 90 * u, 45 * u, '#1e7a44'); rr(x, 40 * u, 380 * u + 6 * u - d, w - 80 * u, 90 * u, 45 * u, GREEN); ftxt(x, 40 * u, '#fff', 'PAY', w / 2, 440 * u + 6 * u - d, w, 'center'); }
    else { x.fillStyle = GREEN; x.beginPath(); x.arc(w / 2, 450 * u, 58 * u, 0, 7); x.fill(); tick(x, w / 2, 450 * u, 70 * u); txt(x, 40 * u, GREEN, 'PAID', w / 2, 560 * u, 'center'); } return; }
  if (st.mode === 'link') { const k = st.k ?? 0; rr(x, 20 * u, 150 * u, w - 40 * u, 110 * u, 16 * u, '#fff', '#c8ccd8', 3 * u); txt(x, 22 * u, '#6a7088', 'PLATE', 40 * u, 186 * u, 'left', 700); ftxt(x, 50 * u, NAVY, 'NULL', 40 * u, 242 * u, w - 80 * u);
    const L = cl(k / 0.5); x.strokeStyle = '#e8a21c'; x.lineWidth = 10 * u; x.setLineDash([18 * u, 10 * u]); x.beginPath(); x.moveTo(w / 2, 262 * u); x.lineTo(w / 2, 262 * u + 130 * u * L); x.stroke(); x.setLineDash([]);
    if (L > 0.3) { x.fillStyle = '#e8a21c'; x.beginPath(); x.arc(w / 2, 262 * u + 130 * u * L, 14 * u, 0, 7); x.fill(); }
    rr(x, 20 * u, 400 * u, w - 40 * u, 130 * u, 16 * u, k > 0.5 ? '#fff7e0' : '#fff', k > 0.5 ? '#e8a21c' : '#c8ccd8', (k > 0.5 ? 6 : 3) * u); txt(x, 22 * u, '#6a7088', 'ADDRESS', 40 * u, 436 * u, 'left', 700); ftxt(x, 36 * u, '#20223a', '1428 PALM DRIVE', 40 * u, 490 * u, w - 80 * u);
    if (k > 0.6) { rr(x, 70 * u, 560 * u, w - 140 * u, 60 * u, 30 * u, '#e8a21c'); ftxt(x, 30 * u, '#fff', 'LINKED', w / 2, 600 * u, w - 160 * u, 'center'); } return; } }
// the laptop: a dark code editor; st { n: characters typed of the code, box 0..1 (the EMPTY box empties), t }
const CODE = ['let plate = null;', '', '// null: empty.', '// nothing there', '// at all.'];
export function drawCode(x, w, h, st = {}) { const u = w / 1024, t = st.t ?? 0; x.fillStyle = '#1a1c28'; x.fillRect(0, 0, w, h); x.fillStyle = '#24263a'; x.fillRect(0, 0, w, 60 * u);
  ['#ff6a5a', '#ffc23a', '#4ad07a'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc((30 + i * 30) * u, 30 * u, 10 * u, 0, 7); x.fill(); }); txt(x, 26 * u, '#8a90b0', 'plate.js', 140 * u, 40 * u, 'left', 600);
  let n = Math.floor(st.n ?? 99); const y0 = 150 * u, lh = 86 * u;
  CODE.forEach((ln, i) => { if (n <= 0) return; const s = ln.slice(0, n); n -= ln.length + 1; txt(x, 30 * u, '#4a4e6a', String(i + 1), 40 * u, y0 + i * lh, 'left', 600);
    if (!s) return; if (s.startsWith('//')) { txt(x, 50 * u, '#6a9a6a', s, 110 * u, y0 + i * lh, 'left', 700); return; }
    font(x, 56 * u, '#c890ff'); x.textAlign = 'left'; const p = s.split(' '); let X0 = 110 * u; p.forEach((wd, j) => { const col = wd === 'let' ? '#c890ff' : wd.startsWith('null') ? '#ff8a5a' : wd === '=' ? '#e8eaf4' : '#8ad8ff'; txt(x, 56 * u, col, wd, X0, y0 + i * lh, 'left', 800); font(x, 56 * u); X0 += x.measureText(wd + ' ').width; }); });
  if (Math.floor(t * 2.5) % 2 === 0) { x.fillStyle = '#e8eaf4'; x.fillRect(110 * u + 0, y0 + 4 * u, 0, 0); }
  const bk = st.box ?? 0; if (bk > 0) { const bx = 640 * u, by = 330 * u, bw = 300 * u, bh = 230 * u; rr(x, bx, by, bw, bh, 18 * u, '#2a2e44', '#ff8a5a', 6 * u);
    const items = 4; for (let i = 0; i < items; i++) { const gone = cl((bk - 0.15 - i * 0.12) / 0.12); if (gone >= 1) continue; x.globalAlpha = 1 - gone; rr(x, bx + 30 * u + (i % 2) * 130 * u, by + 30 * u + Math.floor(i / 2) * 90 * u - gone * 60 * u, 110 * u, 70 * u, 10 * u, ['#ffd23a', '#4ad0a0', '#ff6a5a', '#6a9aff'][i]); x.globalAlpha = 1; }
    if (bk > 0.7) ftxt(x, 60 * u, '#ff8a5a', 'EMPTY', bx + bw / 2, by + bh / 2 + 22 * u, bw - 40 * u, 'center'); } }
// ------------------------------------------------------------------ 3D props
export function numberPlate(T, o = {}) { const g = new T.Group(); g.name = 'plate'; const W = 0.305, H = 0.152, s = screenCanvas(T, 768, 383, true); plateFace(s.x, 768, 383, o.word || 'NULL'); s.t.needsUpdate = true;
  const face = new T.MeshStandardMaterial({ map: s.t, roughness: 0.38, metalness: 0.15, emissive: '#ffffff', emissiveMap: s.t, emissiveIntensity: 0.08 }), edge = C(T, '#c8c8c0', { metalness: 0.6, roughness: 0.35 });
  const m = new T.Mesh(new T.BoxGeometry(W, H, 0.003), [edge, edge, edge, edge, face, edge]); m.userData.noInk = false; g.add(m);
  const screws = []; for (const [px, py] of [[-0.118, 0.045], [0.118, 0.045], [-0.118, -0.045], [0.118, -0.045]]) { const sc = new T.Group(); sc.position.set(px, py, 0.002); const hd = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.004, 14), C(T, '#d8dce2', { metalness: 0.8, roughness: 0.25 })); hd.rotation.x = Math.PI / 2; sc.add(hd);
    const sl = new T.Mesh(new T.BoxGeometry(0.013, 0.002, 0.002), C(T, '#3a3a40')); sl.position.z = 0.0022; sc.add(sl); g.add(sc); screws.push(sc); }
  g.userData = { screws, W, H, setWord(wd) { plateFace(s.x, 768, 383, wd); s.t.needsUpdate = true; } }; return quiet(g); }
export function screwdriver(T) { const g = new T.Group(); g.name = 'screwdriver'; const sh = new T.Mesh(new T.CylinderGeometry(0.0035, 0.0035, 0.11, 8), C(T, '#c8ccd4', { metalness: 0.8, roughness: 0.25 })); sh.position.y = 0.055; g.add(sh);
  const h1 = new T.Mesh(new T.CylinderGeometry(0.014, 0.016, 0.1, 12), C(T, '#e8b020', { roughness: 0.5 })); h1.position.y = 0.16; g.add(h1); const h2 = new T.Mesh(new T.CylinderGeometry(0.0145, 0.0145, 0.03, 12), C(T, '#1a1a20')); h2.position.y = 0.12; g.add(h2); return quiet(g); }
export function envelopes(T, n = 200) { const tex = screenCanvas(T, 256, 160, true); envFace(tex.x, 256, 160); tex.t.needsUpdate = true;
  const im = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.12, 0.003), [C(T, '#e8e0cc'), C(T, '#e8e0cc'), C(T, '#e8e0cc'), C(T, '#e8e0cc'), new T.MeshStandardMaterial({ map: tex.t, roughness: 0.8 }), C(T, '#e2d8c0')], n);
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.userData.noCheck = im.userData.noFit = true; const O = new T.Object3D();
  im.userData.set = (list) => { let k = 0; for (const e of list) { if (k >= n) break; O.position.copy(e.p); O.rotation.set(...e.r); O.scale.setScalar(e.s ?? 1); O.updateMatrix(); im.setMatrixAt(k++, O.matrix); } im.count = k; im.instanceMatrix.needsUpdate = true; im.visible = k > 0; };
  return im; }
export function ticket(T, o = {}) { const g = new T.Group(); g.name = 'ticket'; const w = o.w ?? 0.1, h = o.h ?? 0.13, px = 512, ph = Math.round(px * h / w); const s = screenCanvas(T, px, ph, true);
  const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: s.t, roughness: 0.9, emissive: '#ffffff', emissiveMap: s.t, emissiveIntensity: o.glow ?? 0.18 })); face.userData.noInk = true; g.add(face);
  const back = new T.Mesh(new T.BoxGeometry(w * 1.01, h * 1.01, 0.002), C(T, '#efe8d6')); back.position.z = -0.0015; g.add(back);
  let last = null; g.userData = { w, h, draw(key, oo) { if (key === last) return; last = key; drawTicket(s.x, px, ph, oo); s.t.needsUpdate = true; } }; g.userData.draw('d', o); return quiet(g); }
// the ticket writer: chunky dark body with yellow bumpers, screen (upper), keypad (lower), a printer slot at the top edge; held upright, screen toward local +z
export function handheld(T) { const g = new T.Group(); g.name = 'handheld'; const W = 0.11, H = 0.22, D = 0.04, body = C(T, '#2a2e36', { roughness: 0.5 }), bump = C(T, '#e8b020', { roughness: 0.6 });
  const b = new T.Mesh(new T.BoxGeometry(W, H, D), body); g.add(b);
  for (const sy of [-1, 1]) { const c = new T.Mesh(new T.BoxGeometry(W + 0.012, 0.03, D + 0.012), bump); c.position.y = sy * (H / 2 - 0.012); g.add(c); }
  const s = screenCanvas(T, 512, 540, true); const scr = new T.Mesh(new T.PlaneGeometry(0.088, 0.093), new T.MeshBasicMaterial({ map: s.t, toneMapped: false, color: new T.Color(0.92, 0.92, 0.92) })); scr.position.set(0, 0.036, D / 2 + 0.005); scr.userData.noInk = true; g.add(scr);
  const bez = new T.Mesh(new T.BoxGeometry(0.096, 0.1, 0.002), C(T, '#121418')); bez.position.set(0, 0.036, D / 2 + 0.0015); g.add(bez);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const k = new T.Mesh(new T.BoxGeometry(0.022, 0.012, 0.005), C(T, r === 3 && c === 2 ? '#2aa05a' : '#8a909c', { roughness: 0.4 })); k.position.set(-0.028 + c * 0.028, -0.036 - r * 0.018, D / 2 + 0.002); g.add(k); }
  const slot = new T.Mesh(new T.BoxGeometry(0.08, 0.006, 0.01), C(T, '#0a0a0c')); slot.position.set(0, H / 2 + 0.003, 0.004); g.add(slot);
  const ps = screenCanvas(T, 256, 512, true); ps.x.fillStyle = '#f6f3ea'; ps.x.fillRect(0, 0, 256, 512); ps.x.fillStyle = '#2a2a34'; txt(ps.x, 34, '#2a2a34', 'PARKING', 128, 60, 'center'); txt(ps.x, 34, '#2a2a34', 'FINE', 128, 100, 'center');
  ps.x.fillRect(30, 124, 196, 4); txt(ps.x, 28, '#2a2a34', 'PLATE', 128, 180, 'center', 700); txt(ps.x, 64, RED, 'NULL', 128, 250, 'center'); ps.x.fillRect(30, 280, 196, 4); txt(ps.x, 40, '#2a2a34', '$65', 128, 340, 'center'); for (let i = 0; i < 5; i++) ps.x.fillRect(40, 380 + i * 24, 120 + 60 * hash(i), 8); ps.t.needsUpdate = true;
  const strip = new T.Mesh(new T.PlaneGeometry(0.07, 0.14), new T.MeshStandardMaterial({ map: ps.t, roughness: 0.9, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: ps.t, emissiveIntensity: 0.15 })); strip.userData.noInk = true; g.add(strip); strip.visible = false;
  let last = null; g.userData = { s, scr, strip, H, draw(key, fn) { if (key === last) return; last = key; fn(s.x, 512, 540); s.t.needsUpdate = true; },
    print(k) { k = cl(k); strip.visible = k > 0.01; strip.scale.set(1, Math.max(0.01, k), 1); strip.position.set(0, H / 2 + 0.006 + 0.07 * k, 0.004); strip.rotation.x = -0.12 * k; } };
  return quiet(g); }
export function phone(T) { const g = new T.Group(); g.name = 'phone'; const b = new T.Mesh(new T.BoxGeometry(0.075, 0.155, 0.009), C(T, '#1a1c24', { roughness: 0.4 })); g.add(b);
  const s = screenCanvas(T, 360, 720, true); const scr = new T.Mesh(new T.PlaneGeometry(0.068, 0.142), new T.MeshBasicMaterial({ map: s.t, toneMapped: false, color: new T.Color(0.95, 0.95, 0.95) })); scr.position.z = 0.0075; scr.userData.noInk = true; g.add(scr);
  let last = null; g.userData = { s, draw(key, fn) { if (key === last) return; last = key; fn(s.x, 360, 720); s.t.needsUpdate = true; } }; return quiet(g); }
export function mailTub(T) { const g = new T.Group(); g.name = 'mailtub'; const m = C(T, '#5a6a8a', { roughness: 0.6 }), W = 0.5, H = 0.2, D = 0.32;
  const bot = new T.Mesh(new T.BoxGeometry(W, 0.01, D), m); bot.position.y = 0.005; g.add(bot);
  for (const [w, d, x, z] of [[W, 0.012, 0, D / 2], [W, 0.012, 0, -D / 2], [0.012, D, W / 2, 0], [0.012, D, -W / 2, 0]]) { const s = new T.Mesh(new T.BoxGeometry(w, H, d), m); s.position.set(x, H / 2, z); g.add(s); }
  const env = C(T, '#efe8d6'), env2 = C(T, '#f4f0e4'); for (let i = 0; i < 26; i++) { const e = new T.Mesh(new T.BoxGeometry(0.22, 0.12, 0.004), i % 3 ? env : env2); e.position.set(-0.15 + 0.3 * hash(i), H * 0.6 + 0.12 * hash(i + 3) + 0.012 * i * 0.3, -0.1 + 0.2 * hash(i + 7)); e.rotation.set(-Math.PI / 2 + (hash(i + 1) - 0.5) * 0.9, (hash(i + 2) - 0.5) * 2, (hash(i + 5) - 0.5) * 0.8); g.add(e); }
  return quiet(g); }
export function cakePlate(T) { const g = new T.Group(); g.name = 'cakeplate'; const p = new T.Mesh(new T.CylinderGeometry(0.15, 0.12, 0.016, 30), C(T, '#f0ece2', { roughness: 0.35 })); p.position.y = 0.008; g.add(p);
  const icing = new T.Mesh(new T.CircleGeometry(0.05, 18), C(T, '#f0a0b8', { roughness: 0.3 })); icing.rotation.x = -Math.PI / 2; icing.scale.set(1.6, 0.6, 1); icing.position.set(0.03, 0.0171, 0.02); g.add(icing);
  const cr = C(T, '#8a5a30'); for (let i = 0; i < 18; i++) { const c = new T.Mesh(new T.BoxGeometry(0.012, 0.008, 0.01), cr); const a = hash(i) * 6.28, r = 0.03 + 0.09 * hash(i + 4); c.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r); c.rotation.y = a; g.add(c); }
  const fork = new T.Mesh(new T.BoxGeometry(0.15, 0.004, 0.014), C(T, '#c8ccd4', { metalness: 0.8, roughness: 0.25 })); fork.position.set(-0.02, 0.019, -0.05); fork.rotation.y = 0.5; g.add(fork); return quiet(g); }
export function skyDome(T, o = {}) { const s = screenCanvas(T, 64, 1024, true); const x = s.x, g = x.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, o.top || '#2e5a9a'); g.addColorStop(0.32, o.mid || '#5a86c0'); g.addColorStop(0.47, o.hor || '#b8c4cc'); g.addColorStop(0.5, o.glow || '#e8c8a0'); g.addColorStop(1, o.low || '#a89a80'); x.fillStyle = g; x.fillRect(0, 0, 64, 1024); s.t.needsUpdate = true;
  const m = new T.MeshBasicMaterial({ map: s.t, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false, color: new T.Color(o.k ?? 0.82, o.k ?? 0.82, o.k ?? 0.82) });
  const dome = new T.Mesh(new T.SphereGeometry(o.r ?? 900, 32, 24), m); dome.renderOrder = -10; dome.userData.noInk = dome.userData.noCheck = dome.userData.noFit = dome.userData.noContact = true;
  // soft flat clouds: a few drawn cards low in the sky
  const cs = screenCanvas(T, 512, 256, true); const cx = cs.x; for (let i = 0; i < 9; i++) { const X0 = 60 + 390 * hash(i), Y0 = 90 + 80 * hash(i + 3), R = 40 + 50 * hash(i + 6); const gr = cx.createRadialGradient(X0, Y0, 0, X0, Y0, R); gr.addColorStop(0, 'rgba(255,240,224,0.95)'); gr.addColorStop(1, 'rgba(255,240,224,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 512, 256); } cs.t.needsUpdate = true;
  const G = new T.Group(); G.add(dome); const cm = new T.MeshBasicMaterial({ map: cs.t, transparent: true, fog: false, depthWrite: false, toneMapped: false, color: new T.Color(0.95, 0.9, 0.86), opacity: 0.8 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3, R = (o.r ?? 900) * 0.9; const c = new T.Mesh(new T.PlaneGeometry(520, 180), cm); c.position.set(Math.sin(a) * R, 90 + 90 * hash(i + 11), Math.cos(a) * R); c.lookAt(0, c.position.y, 0); c.renderOrder = -9; c.userData.noInk = c.userData.noCheck = c.userData.noFit = c.userData.noContact = true; G.add(c); }
  G.traverse(q => { q.userData.noCheck = true; q.userData.noFit = true; q.userData.noContact = true; }); return G; }
