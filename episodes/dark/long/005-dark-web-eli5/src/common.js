// Shared cast, helpers and recurring motifs for 005 "The Dark Web Explained Like You're 5".
// Chapter modules import from here; keep motif props (envelope, onion, notebook, grown-up) identical everywhere.
import { W, H, INK, YEL, RED, PAPER, drawChar, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rr, fillStroke } from '/prototypes/casefile2d/engine.js';
import { glowSpot } from '/prototypes/casefile2d/sets.js';

// ---------- cast (ids 500+) ----------
export const OXY = { name: 'Oxy', hair: 'side', hairColor: '#3a2618', outfit: 'shirt', color: '#5a6f86', legs: '#2a2f3a', beard: true, glasses: true, id: 501 };
export const ELDO = { name: 'Eldo', hair: 'messy', hairColor: '#17130f', outfit: 'hoodie', color: '#a3313a', legs: '#2f3440', id: 502 };
export const JONG = { name: 'Jong', hair: 'short', hairColor: '#1a1410', outfit: 'tee', color: '#3f6f5a', legs: '#2f3440', glasses: true, id: 503 };
export const VENDOR = { name: 'Vendor', hair: 'beanie', hairColor: '#15171c', outfit: 'hoodie', color: '#2c2f3a', legs: '#1a1c22', mood: 'smug', id: 504 };
export const BUYER = { name: 'Buyer', hair: 'messy', hairColor: '#7a4a28', outfit: 'tee', color: '#c9783a', legs: '#2f3a52', id: 505 };
export const GROWNUP = { name: 'Grownup', hair: 'long', hairColor: '#8a5a32', outfit: 'shirt', color: '#6a8f5a', legs: '#3a3f4a', glasses: true, id: 506 };
export const KID1 = { name: 'Kid1', hair: 'messy', hairColor: '#e0b04a', outfit: 'tee', color: '#3a7bd5', legs: '#2f3a52', s: 0.72, id: 507 };
export const KID2 = { name: 'Kid2', hair: 'long', hairColor: '#5a3420', outfit: 'tee', color: '#d5485a', legs: '#3a3046', s: 0.72, id: 508 };
export const KID3 = { name: 'Kid3', hair: 'buzz', hairColor: '#2a1c14', outfit: 'tee', color: '#3fae7e', legs: '#2f3440', s: 0.72, id: 509 };
export const KID4 = { name: 'Kid4', hair: 'side', hairColor: '#b0602a', outfit: 'tee', color: '#e0a03a', legs: '#2f3440', s: 0.72, id: 510 };
export const TEACHER = { name: 'Teacher', hair: 'side', hairColor: '#6a6a6a', outfit: 'suit', color: '#6a5a4a', legs: '#33302c', glasses: true, id: 511 };
export const POSTIE = { name: 'Postie', hair: 'short', hairColor: '#4a3220', outfit: 'shirt', color: '#d44a3a', legs: '#2a3550', cap: true, capColor: '#d44a3a', id: 512 };
export const AGENT = { name: 'Agent', hair: 'side', hairColor: '#2a1c16', outfit: 'suit', color: '#2f3440', legs: '#24262c', tie: '#7a2f2a', id: 513 };
export const AGENT2 = { name: 'Agent2', hair: 'long', hairColor: '#c9a24a', outfit: 'suit', color: '#3a4150', legs: '#2a2b33', id: 514 };
export const COP = (i = 0) => ({ name: 'Cop' + i, hair: 'buzz', hairColor: '#1e1816', outfit: 'police', color: '#1d2a44', legs: '#1d2a44', cap: true, capColor: '#1d2a44', id: 520 + i });
export const DUTCH = (i = 0) => ({ name: 'Dutch' + i, hair: ['short', 'long', 'side'][i % 3], hairColor: ['#c9a24a', '#6b4a2a', '#2a1c16'][i % 3], outfit: 'police', color: '#26324a', legs: '#26324a', cap: true, capColor: '#c8a032', id: 530 + i });
export const CROWD = (i) => ({ name: 'Crowd' + i, hair: ['short', 'long', 'side', 'buzz', 'messy', 'long'][i % 6], hairColor: ['#2a1c16', '#8a5a32', '#c9a24a', '#4a3220', '#15171c', '#b0602a'][(i * 7) % 6],
  outfit: ['shirt', 'tee', 'hoodie', 'suit'][(i * 3) % 4], color: ['#5a6f86', '#c45a6a', '#3f6f5a', '#7d6ab8', '#c9783a', '#4a4f5a', '#2f7a72'][(i * 5) % 7], legs: ['#2f3440', '#3a4a63', '#2a2b33'][i % 3], id: 540 + i });

// ---------- small helpers ----------
export const T = (c, s, x, y, font, fill = INK, align = 'center') => { c.save(); c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore(); };
export const bg = (c, col) => { c.fillStyle = col; c.fillRect(-400, -400, W + 800, H + 800); };
export const deskBg = (c, col) => { bg(c, col); c.fillStyle = 'rgba(255,255,255,.035)'; for (let x = -400; x < W + 400; x += 80) c.fillRect(x, -400, 3, H + 800); glowSpot(c, W / 2, H / 2, 900, 'rgba(120,170,220,.12)'); };
// walk from x0 to x1 starting t0 seconds into the shot, taking d seconds
export const walkTo = (L, t0, d, x0, x1) => { const w = clamp((L - t0) / d); return { x: lerp(x0, x1, ease(w)), walk: w > 0 && w < 1 ? w * d * 2.2 : 0, face: x1 > x0 ? 1 : -1, moving: w > 0 && w < 1, done: w >= 1 }; };
// idle life for standing characters: a slow sway of the arms and an occasional glance
export const idle = (t, id = 0) => ({ arms: [0.08 + Math.sin(t * 1.3 + id) * 0.05, 0.08 + Math.sin(t * 1.1 + id * 2) * 0.05], face: Math.sin(t * 0.37 + id) > 0.85 ? 0 : undefined });
export const btc = (c, x, y, r = 40) => { c.beginPath(); c.arc(x, y, r, 0, 7); fillStroke(c, '#f2a13a', INK, Math.max(2, r / 12)); T(c, '₿', x, y + r * 0.06, `${Math.round(r * 1.3)}px "Lilita One"`, '#fff'); };
export const stamp = (c, text, x, y, k, rot = -0.12, col = '#c7342a', size = 72) => { const st = clamp(k / 0.25); if (st <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(2 - st, 2 - st); c.globalAlpha = st; c.font = `${size}px "Lilita One"`; const w = c.measureText(text).width + 70; rr(c, -w / 2, -size * 0.85, w, size * 1.7, 12); c.strokeStyle = col; c.lineWidth = 10; c.stroke(); T(c, text, 0, 4, `${size}px "Lilita One"`, col); c.restore(); };
export const cross = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(-40, -40); c.lineTo(40, 40); c.moveTo(40, -40); c.lineTo(-40, 40); c.stroke(); c.strokeStyle = RED; c.lineWidth = 16; c.stroke(); c.restore(); };
export const tick = (c, x, y, s = 1, col = '#3fae5e') => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 26; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-10, 30); c.lineTo(45, -35); c.stroke(); c.strokeStyle = col; c.lineWidth = 16; c.stroke(); c.restore(); };
export const photo = (c, x, y, s, who, rot = 0.03) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rr(c, -110, -130, 220, 260, 6); fillStroke(c, '#fbf7ec', INK, 4); c.fillStyle = '#9fc0cf'; c.fillRect(-92, -112, 184, 184); c.save(); c.beginPath(); c.rect(-92, -112, 184, 184); c.clip(); c.translate(0, 30); c.scale(0.95, 0.95); drawChar(c, { ...who, x: 0, y: 0, headOnly: true, qaSkip: true, mood: 'neutral' }, 0); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-92, -112, 184, 184); c.restore(); };

// ---------- recurring motifs ----------
// Tor's onion logo: purple bulb with layer lines. s = scale (1 = about 120 px tall)
export function onion(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(20, -40, 58, -22, 58, 16); c.bezierCurveTo(58, 52, 30, 66, 0, 66); c.bezierCurveTo(-30, 66, -58, 52, -58, 16); c.bezierCurveTo(-58, -22, -20, -40, 0, -70); c.closePath();
  fillStroke(c, '#7d4698', INK, 5);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; [[38, 0.8], [24, 0.6], [11, 0.4]].forEach(([r]) => { c.beginPath(); c.ellipse(0, 18, r, 44 * r / 38, 0, -Math.PI * 0.82, Math.PI * 0.82); c.stroke(); });
  c.strokeStyle = '#5a9a3a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -68); c.quadraticCurveTo(-6, -88, -20, -94); c.moveTo(0, -68); c.quadraticCurveTo(8, -86, 22, -90); c.stroke();
  c.restore();
}
// A paper envelope. o: { label (text written on it), open: 0..1 flap opening, color, sealed (red wax dot), rot }
export function envelope(c, x, y, s = 1, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  const w = 240, h = 150, col = o.color || '#f3e6c8';
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -w / 2 + 6, -h / 2 + 8, w, h, 8); c.fill();
  rr(c, -w / 2, -h / 2, w, h, 8); fillStroke(c, col, INK, 4);
  c.strokeStyle = 'rgba(60,40,20,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2 + 4, h / 2 - 4); c.lineTo(0, 6); c.lineTo(w / 2 - 4, h / 2 - 4); c.stroke();
  const op = clamp(o.open || 0);
  c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(0, -h / 2 + (h * 0.62) * (1 - 2 * op)); c.closePath(); fillStroke(c, op > 0.5 ? '#e6d4ae' : col, INK, 4);
  if (o.sealed && op < 0.5) { c.beginPath(); c.arc(0, -h / 2 + h * 0.6 * (1 - 2 * op), 16, 0, 7); fillStroke(c, '#b8322a', INK, 3); }
  if (o.label) T(c, o.label, 0, 34, `${o.label.length > 12 ? 30 : 38}px "Caveat"`, '#2a3a7a');
  c.restore();
}
// The town-hall notebook (Bitcoin ledger): a big open book; rows = [['CODE 1', 'CODE 2', '0.5'], ...]; k = 0..1 rows written so far
export function notebook(c, x, y, s = 1, rows = [], k = 1, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -430, -270, 880, 560, 14); c.fill();
  rr(c, -440, -280, 880, 560, 14); fillStroke(c, '#7a3a2a', INK, 5);
  [-1, 1].forEach(sd => { rr(c, sd < 0 ? -420 : 4, -262, 416, 524, 6); fillStroke(c, '#fbf5e6', INK, 3); c.strokeStyle = 'rgba(80,120,190,.35)'; c.lineWidth = 2; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(sd < 0 ? -404 : 20, -200 + i * 44); c.lineTo(sd < 0 ? -20 : 404, -200 + i * 44); c.stroke(); } });
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -262); c.lineTo(0, 262); c.stroke();
  T(c, o.title || 'EVERY PAYMENT, FOREVER', -212, -232, '30px "Lilita One"', '#7a3a2a');
  const n = rows.length * clamp(k);
  rows.forEach((r, i) => { if (i >= n) return; const a = clamp(n - i), col = r[3] || '#2a3a7a', side = i < 10 ? -1 : 1, yy = -178 + (i % 10) * 44;
    c.save(); c.globalAlpha = a; T(c, `${r[0]} → ${r[1]}`, side < 0 ? -390 : 34, yy, '32px "Caveat"', col, 'left'); if (r[2]) T(c, r[2], side < 0 ? -40 : 384, yy, '32px "Caveat"', col, 'right'); c.restore(); });
  c.restore();
}
// a bag of sweets and a football card (escrow swap props)
export function sweets(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-50, -60); c.lineTo(50, -60); c.lineTo(62, 60); c.lineTo(-62, 60); c.closePath(); fillStroke(c, '#e85a9a', INK, 4); rr(c, -56, -74, 112, 18, 4); fillStroke(c, '#f4c542', INK, 3);
  [[-24, -10, '#3fae5e'], [18, 4, '#f4c542'], [-10, 30, '#4a8ad5'], [26, 36, '#e0603a']].forEach(([a, b, col]) => { c.beginPath(); c.arc(a, b, 13, 0, 7); fillStroke(c, col, INK, 3); }); c.restore(); }
export function footballCard(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rr(c, -52, -74, 104, 148, 8); fillStroke(c, '#f6e7a8', INK, 4); rr(c, -42, -62, 84, 90, 4); fillStroke(c, '#7fc0e8', INK, 3);
  c.beginPath(); c.arc(0, -26, 20, 0, 7); fillStroke(c, '#fbf3e6', INK, 3); rr(c, -22, -4, 44, 32, 6); fillStroke(c, '#d5485a', INK, 3); T(c, '★ RARE ★', 0, 50, '20px "Lilita One"', RED); c.restore(); }
// cardboard parcel; o.label text, o.tape colour
export function parcel(c, x, y, s = 1, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -84, -54, 176, 116, 6); c.fill(); rr(c, -90, -60, 180, 116, 6); fillStroke(c, '#c9955a', INK, 4);
  c.fillStyle = o.tape || '#e8d8a8'; c.fillRect(-12, -60, 24, 116); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-12, -60, 24, 116);
  rr(c, 20, -40, 60, 38, 3); fillStroke(c, '#fbf7ec', INK, 2); c.fillStyle = '#7a8090'; for (let i = 0; i < 3; i++) c.fillRect(26, -32 + i * 10, 46, 4); if (o.label) T(c, o.label, -50, 26, '22px "Lilita One"', INK); c.restore(); }
// a popcorn tin (Jong's hiding place)
export function popcornTin(c, x, y, s = 1, lidOpen = 0) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -90, -120, 180, 220, 10); fillStroke(c, '#d43a3a', INK, 5);
  for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fbf3e6' : '#d43a3a'; c.fillRect(-86 + i * 34.4, -116, 34.4, 212); } c.strokeStyle = INK; c.lineWidth = 5; rr(c, -90, -120, 180, 220, 10); c.stroke();
  rr(c, -70, -40, 140, 64, 8); fillStroke(c, '#f4c542', INK, 4); T(c, 'POPCORN', 0, -8, '30px "Lilita One"', RED);
  c.save(); c.translate(-96, -124); c.rotate(-lidOpen * 0.9); rr(c, 0, -14, 192, 22, 8); fillStroke(c, '#b02a2a', INK, 4); c.restore(); c.restore(); }

// ---------- ELI5 chapter card: a child's drawing on lined paper ----------
// n = 'ONE'..'SEVEN', q = the five-year-old's question, L = local seconds
export function chapterCard(c, t, L, n, q, doodle) {
  bg(c, '#2a2f3d'); c.fillStyle = 'rgba(255,255,255,.035)'; for (let x = -400; x < W + 400; x += 80) c.fillRect(x, -400, 3, H + 800);
  const p = easeOut(clamp(L / 0.5)); c.save(); c.translate(W / 2, H / 2 + (1 - p) * 50); c.rotate(-0.02 + Math.sin(L * 0.6) * 0.003); c.globalAlpha = p;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-640, -330, 1300, 680);
  rr(c, -660, -350, 1300, 680, 6); fillStroke(c, '#fbf7ea', INK, 5);
  c.strokeStyle = 'rgba(80,130,210,.35)'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-660, -260 + i * 52); c.lineTo(640, -260 + i * 52); c.stroke(); }
  c.strokeStyle = 'rgba(220,80,80,.5)'; c.beginPath(); c.moveTo(-540, -350); c.lineTo(-540, 330); c.stroke();
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-610, -200 + i * 200, 18, 0, 7); c.fillStyle = '#2a2f3d'; c.fill(); }
  T(c, 'CHAPTER ' + n, -470, -250, '64px "Lilita One"', RED, 'left');
  // the question, "written" word by word in crayon handwriting
  const words = q.split(' '), shown = Math.floor(clamp((L - 0.35) / 1.2) * words.length + 0.999);
  const lines = []; let cur = ''; words.slice(0, shown).forEach(w => { const nx = cur ? cur + ' ' + w : w; c.font = '700 112px "Caveat"'; if (c.measureText(nx).width > 1000 && cur) { lines.push(cur); cur = w; } else cur = nx; }); if (cur) lines.push(cur);
  lines.forEach((ln, i) => T(c, ln, -470, -90 + i * 124, '700 112px "Caveat"', '#24305e', 'left'));
  // crayon scribble underline
  const u = easeOut(clamp((L - 1.4) / 0.6)); if (u > 0) { c.save(); c.strokeStyle = '#e0503a'; c.lineWidth = 10; c.lineCap = 'round'; c.globalAlpha = 0.85; c.beginPath(); const y0 = -40 + lines.length * 124; for (let i = 0; i <= 40 * u; i++) { const xx = -470 + i * 24, yy = y0 + Math.sin(i * 1.7) * 6 + hash(i) * 4; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); }
  if (doodle) { c.save(); c.translate(470, -210); c.rotate(0.12); doodle(c, t, L); c.restore(); }
  c.restore();
}
export { glowSpot };
