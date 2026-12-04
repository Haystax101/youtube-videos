// 006 PART IV "The bunker" (p4, k1-k7) and PART V "The empire nobody could touch" (p5, y1-y8).
// Every time is cued from the narration (B / nth / end), never absolute seconds. Calm grammar: held shots with slow
// push-ins, xf crossfades on place/time changes. Props and sets used only here are defined in this module.
import { W, H, INK, YEL, RED, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rng, rr, fillStroke, shade, textOutlined, cached } from '/prototypes/casefile2d/engine.js';
import { mapInsert, hackerRoom } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, tableSide, laptopSide, serverRack, plant, cabinet, frameArt, wallClock, windowFrame, seizedNotice } from '/prototypes/casefile2d/sets2.js';
import { policeVan, policeCar } from '/prototypes/casefile2d/sets6.js';
import { judge, cuffsHold, torchHold, flash } from '/prototypes/casefile2d/sets7.js';
import { XENNT, MOISEYEV, GERMAN, AGENT, CROWD, ROSS, BENTHALL, CAZES, T, bg, idle, btc, stamp, cross, photo, onion, partCard, crown, wallOfKings, glowSpot } from './common.js';

// ---------- local cast (ids 780+) ----------
const BKA = (i = 0) => ({ name: 'BKA' + i, hair: ['short', 'side', 'long'][i % 3], hairColor: ['#3a2a1e', '#8a5a32', '#c9a24a'][i % 3], outfit: 'agent', color: ['#2e3a4a', '#4a3434', '#34483e'][i % 3], legs: '#22262e', glasses: i === 1, id: 780 + i });
const SELLER = { name: 'Seller', hair: 'side', hairColor: '#8a8a8a', outfit: 'suit', color: '#5a5a4a', legs: '#3a3a32', tie: '#7a2a2a', id: 784 };
const CLIENT = { name: 'Client', hair: 'beanie', capColor: '#1a1c22', outfit: 'hoodie', color: '#3a3f4a', legs: '#22242a', id: 785 };
const PROSEC = { name: 'Prosecutor', hair: 'side', hairColor: '#4a3220', outfit: 'suit', color: '#2a3550', legs: '#22283a', tie: '#8c2f2a', glasses: true, id: 786 };
const HACK1 = { name: 'Hacker1', hair: 'beanie', capColor: '#5a1a1a', outfit: 'hoodie', color: '#26282e', legs: '#17181c', id: 787 };
const HACK2 = { name: 'Hacker2', hair: 'messy', hairColor: '#2a1c14', outfit: 'hoodie', color: '#3a2a4a', legs: '#1c1a22', id: 788 };
const STAFF1 = { name: 'Staff1', hair: 'short', hairColor: '#6a4a2a', outfit: 'tee', color: '#2a2c32', legs: '#22242a', beard: true, id: 789 };
const STAFF2 = { name: 'Staff2', hair: 'buzz', hairColor: '#3a2a1e', outfit: 'hoodie', color: '#3a4250', legs: '#22242a', id: 790 };
const COURIER = { name: 'Courier', hair: 'beanie', capColor: '#2a3a5a', outfit: 'hoodie', color: '#5a4a3a', legs: '#2a2b33', id: 791 };
const BUYER = { name: 'Buyer', hair: 'beanie', capColor: '#7a2a2a', outfit: 'hoodie', color: '#2f4a5a', legs: '#23262d', id: 792 };
const WALKER = { name: 'Walker', hair: 'beanie', capColor: '#c9483a', outfit: 'hoodie', color: '#3a4a6a', legs: '#2a2b33', id: 793 };
const CASHIER = { name: 'Cashier', hair: 'short', hairColor: '#2a1c16', outfit: 'shirt', color: '#d8c8a8', legs: '#2a2b33', glasses: true, id: 794 };
const ANALYST = { name: 'Analyst', hair: 'long', hairColor: '#8a5a32', outfit: 'shirt', color: '#f2f2ee', legs: '#2f3440', glasses: true, id: 795 };
const RUGUARD = { name: 'RuGuard', hair: 'buzz', hairColor: '#3a2a1e', outfit: 'police', color: '#4a5a3e', legs: '#3a4632', cap: true, capColor: '#3e4a34', id: 796 };
const RUJUDGE = { name: 'RuJudge', hair: 'long', hairColor: '#6a4a2a', outfit: 'suit', color: '#16171c', legs: '#16171c', tie: '#16171c', id: 797 };
const JOURN1 = { name: 'Journo1', hair: 'long', hairColor: '#2a1c16', outfit: 'shirt', color: '#7d6ab8', legs: '#2f3440', id: 798 };
const JOURN2 = { name: 'Journo2', hair: 'side', hairColor: '#c9a24a', outfit: 'shirt', color: '#3f6f5a', legs: '#2a2b33', glasses: true, id: 799 };

// ---------- helpers ----------
const P = (c, who, o, t) => drawChar(c, { ...who, ...o }, t);
const I = (t, id, f) => { const d = idle(t, id); return { arms: d.arms, face: d.face === 0 ? 0 : f }; };
const hand = (x, y, s, f, arms, side) => { const ang = arms[side < 0 ? 0 : 1], th = (f === 0 ? -side * ang : -f * ang) - side * 0.1; return [x + s * (side * 38 - 76 * Math.sin(th)), y + s * (-160 + 76 * Math.cos(th))]; };
const sky = (c, a, b, y0 = -400, y1 = FLOOR) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-400, -400, W + 800, y1 + 400); };
const lin = (L, a, d) => clamp((L - a) / d);
// linear walk (constant speed, so people in a line keep their spacing)
const march = (L, t0, x0, v) => { const d = L - t0; return d <= 0 ? { x: x0, walk: 0 } : { x: x0 + d * v, walk: d * 2.2 * Math.abs(v) / 260 }; };
const BX = 260, BY = 220;
const bgc = (key, draw) => cached('p45-' + key, W + 2 * BX, H + 2 * BY, (g) => { g.translate(BX, BY); draw(g); });
const put = (c, key, draw) => c.drawImage(bgc(key, draw), -BX, -BY);
// a paper tag that pops in; lt = seconds since it appeared
function tag(c, s, x, y, lt, col = '#f6efdd', size = 40, rot = -0.03, txt = INK) {
  if (lt <= 0) return; const p = pop(clamp(lt / 0.35)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(p, p);
  c.font = `${size}px "Lilita One"`; const w = c.measureText(s).width + 44, h = size * 1.5;
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -w / 2 + 5, -h / 2 + 6, w, h, 8); c.fill(); rr(c, -w / 2, -h / 2, w, h, 8); fillStroke(c, col, INK, 3.5);
  T(c, s, 0, 3, `${size}px "Lilita One"`, txt); c.restore();
}
function snow(c, t, n = 120, seed = 3, a = 0.9, sz = 1) {
  c.save(); c.fillStyle = `rgba(255,255,255,${a})`;
  for (let i = 0; i < n; i++) { const sp = 40 + hash(i * 3 + seed) * 60, x0 = hash(i * 7 + seed) * 2720 - 400, y = ((hash(i * 11 + seed) * 1880 + t * sp) % 1880) - 400, x = x0 + Math.sin(t * 0.8 + i) * 22, r = (2 + hash(i * 5 + seed) * 4) * sz; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.restore();
}
function stars(c, n, seed, ymax, t) { for (let i = 0; i < n; i++) { const a = 0.4 + 0.5 * Math.abs(Math.sin(t * (0.5 + hash(i + seed)) + i)); c.fillStyle = `rgba(255,250,230,${a})`; c.fillRect(hash(i * 3 + seed) * 2720 - 400, hash(i * 7 + seed) * (ymax + 400) - 400, 3, 3); } }
// a server rack that can be powered off (off 0..1) with an optional coloured glow
function rack(c, x, y, w, h, t, seed, o = {}) {
  serverRack(c, x, y, w, h, t, seed);
  if (o.off) { c.fillStyle = `rgba(8,10,14,${0.75 * o.off})`; rr(c, x, y - h, w, h, 6); c.fill(); }
  if (o.glow) glowSpot(c, x + w / 2, y - h / 2, w * 1.3, o.glow);
}
// a 1U-ish server unit carried in front of the chest
function serverBox(c, x, y, face, s = 1, seed = 1) {
  c.save(); c.translate(x + face * 40 * s, y - 120 * s); c.scale(s, s);
  rr(c, -66, -32, 132, 64, 5); fillStroke(c, '#2a3138', INK, 3.5); rr(c, -58, -24, 116, 20, 3); fillStroke(c, '#3a444c', INK, 2);
  for (let j = 0; j < 4; j++) { c.fillStyle = hash(seed + j) > 0.45 ? '#5fe08a' : '#ffb347'; c.fillRect(-50 + j * 12, -18, 7, 7); }
  c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(14 + k * 7, 6); c.lineTo(14 + k * 7, 24); c.stroke(); }
  c.restore();
}
// German flag stripes in a rect
function deFlag(c, x, y, w, h) { ['#1a1a1a', '#d0302a', '#f2c230'].forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 3, w, h / 3 + 0.5); }); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h); }
function ruFlag(c, x, y, w, h) { ['#f4f4f0', '#2a52be', '#d0302a'].forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 3, w, h / 3 + 0.5); }); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h); }
function nlFlag(c, x, y, w, h) { ['#b3392e', '#f4f4f0', '#2b4f8a'].forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + i * h / 3, w, h / 3 + 0.5); }); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h); }
// flag on a pole (pole foot at x, y), waving
function poleFlag(c, x, y, h, t, draw, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); rr(c, -5, -h, 10, h, 4); fillStroke(c, '#c9a65a', INK, 3);
  c.beginPath(); c.arc(0, -h - 6, 9, 0, 7); fillStroke(c, '#e8c46a', INK, 2.5);
  c.save(); c.translate(5, -h + 6); c.beginPath(); const fw = 150, fh = 96, wv = (u) => Math.sin(t * 3 + u * 5) * 6 * u;
  c.moveTo(0, 0); for (let u = 0; u <= 1.001; u += 0.1) c.lineTo(u * fw, wv(u)); for (let u = 1; u >= -0.001; u -= 0.1) c.lineTo(u * fw, fh + wv(u)); c.closePath(); c.save(); c.clip(); draw(c, 0, -10, fw + 4, fh + 20); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.restore();
  c.restore();
}
// browser window with an onion address bar
function browserWin(c, x, y, w, h, url, o = {}) {
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, x + 14, y + 18, w, h, 16); c.fill();
  rr(c, x, y, w, h, 16); fillStroke(c, o.bg || '#1e1a28', INK, 5);
  c.save(); rr(c, x, y, w, 66, 16); c.clip(); c.fillStyle = o.bar || '#3a3346'; c.fillRect(x, y, w, 66); c.restore();
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + 66); c.lineTo(x + w, y + 66); c.stroke();
  ['#e06a5a', '#e6c35a', '#7cc07a'].forEach((col, i) => { c.beginPath(); c.arc(x + 38 + i * 32, y + 33, 10, 0, 7); fillStroke(c, col, INK, 2); });
  rr(c, x + 150, y + 14, w - 190, 38, 19); fillStroke(c, '#221d2a', INK, 2); onion(c, x + 178, y + 35, 0.17);
  T(c, url, x + 202, y + 34, '900 24px "Nunito"', '#cfc6dc', 'left');
}
// a little product card on a market page
function product(c, x, y, w, h, i, accent = '#7d4698') {
  rr(c, x, y, w, h, 8); fillStroke(c, '#2a2338', INK, 2.5); c.fillStyle = '#3a3150'; c.fillRect(x + 10, y + 10, w - 20, h * 0.5);
  const cx = x + w / 2, cy = y + 10 + h * 0.25, ic = i % 4; c.save(); c.translate(cx, cy);
  if (ic === 0) { rr(c, -26, -16, 52, 32, 5); fillStroke(c, '#e8e2d4', INK, 2.5); c.fillStyle = accent; c.fillRect(-26, -4, 52, 8); }
  else if (ic === 1) { [-14, 0, 14].forEach((dx, j) => { c.save(); c.translate(dx, 0); c.rotate(0.5); rr(c, -7, -16, 14, 32, 7); fillStroke(c, ['#e8607a', '#f2c84a', '#7fc0e8'][j], INK, 2); c.restore(); }); }
  else if (ic === 2) { c.beginPath(); c.moveTo(-18, 18); c.lineTo(-14, -16); c.lineTo(14, -16); c.lineTo(18, 18); c.closePath(); fillStroke(c, '#d8d2c4', INK, 2.5); c.fillStyle = '#8fbf8a'; c.fillRect(-14, 0, 28, 14); }
  else { rr(c, -22, -20, 44, 40, 4); fillStroke(c, '#7a3a3a', INK, 2.5); T(c, 'ID', 0, 1, '18px "Lilita One"', '#f2e6c8'); }
  c.restore();
  c.fillStyle = '#f2a13a'; c.fillRect(x + 12, y + h * 0.66, (w - 24) * 0.45, 9); c.fillStyle = '#a99cc0'; c.fillRect(x + 12, y + h * 0.8, (w - 24) * 0.75, 7);
}
// map projection matching mapInsert
const proj = (v) => { const s = W / v.span, y0 = Math.log(Math.tan(Math.PI / 4 + v.lat * Math.PI / 360)); return ([lon, lat]) => { const y = Math.log(Math.tan(Math.PI / 4 + clamp(lat, -80, 84) * Math.PI / 360)); return [W / 2 + (lon - v.lon) * s, H / 2 - (y - y0) * 180 / Math.PI * s]; }; };
const GERMANY = [[9.5, 47.5], [8.6, 47.8], [8.4, 47.6], [7.6, 48], [8, 49.0], [7, 49.2], [6.4, 49.5], [6.2, 49.9], [6.2, 50.5], [5.9, 51.0], [6.2, 51.5], [6.3, 51.9], [6.8, 52.1], [6.7, 52.5], [7.2, 53], [8.1, 53.5], [8.6, 53.8], [9.0, 53.9], [9.0, 54.5], [9.7, 54.8], [10.2, 54.4], [11.5, 54.0], [13.4, 54.1], [14.4, 53.2], [14.6, 52.3], [14.6, 51.8], [14.8, 50.9], [14.4, 51.0], [13.7, 50.7], [13.0, 50.5], [12.3, 50.2], [12.4, 50], [12.6, 49.5], [13.4, 49.0], [13.5, 48.6], [12.8, 48.1], [13.0, 47.5], [12.4, 47.7], [11.3, 47.4], [10.5, 47.5], [10.1, 47.4]];
const inPoly = (pt, poly) => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) ins = !ins; } return ins; };
const ROUTERS = (() => { const r = rng(4545), out = []; let n = 0; while (out.length < 95 && n++ < 5000) { const p = [6.2 + r() * 8.4, 47.7 + r() * 6.7]; if (inPoly(p, GERMANY) && out.every(q => Math.hypot(q[0] - p[0], (q[1] - p[1]) * 1.5) > 0.55)) out.push(p); } return out; })();

// ---------- icons for the part cards ----------
function blastDoorIcon(c, t, L) {
  c.save(); c.scale(0.95, 0.95);
  rr(c, -175, -175, 350, 340, 22); fillStroke(c, '#8d8f8a', INK, 6);
  c.save(); rr(c, -175, -175, 350, 44, 22); c.clip(); c.fillStyle = '#f2c230'; c.fillRect(-180, -180, 360, 60); c.fillStyle = '#1e1c1c'; for (let x = -220; x < 200; x += 48) { c.beginPath(); c.moveTo(x, -131); c.lineTo(x + 24, -131); c.lineTo(x + 54, -180); c.lineTo(x + 30, -180); c.closePath(); c.fill(); } c.restore();
  rr(c, -175, -175, 350, 340, 22); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  rr(c, -128, -112, 256, 252, 12); fillStroke(c, '#13161a', INK, 4);
  const op = easeInOut(clamp((L - 1.3) / 1.6)) * 0.62;
  if (op > 0) glowSpot(c, 0, 14, 150, `rgba(120,230,170,${0.6 * op})`);
  c.save(); c.translate(-124, 14); c.scale(1 - op, 1);
  c.beginPath(); c.arc(124, 0, 116, 0, 7); fillStroke(c, '#a4adb5', INK, 5);
  c.beginPath(); c.arc(124, 0, 92, 0, 7); fillStroke(c, '#8e979f', INK, 3);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.arc(124 + Math.cos(a) * 104, Math.sin(a) * 104, 6, 0, 7); fillStroke(c, '#6a737b', INK, 2); }
  c.save(); c.translate(124, 0); c.rotate(L * 1.4); c.strokeStyle = INK; c.lineWidth = 12; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); c.stroke(); }
  c.strokeStyle = '#d0302a'; c.lineWidth = 7; for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); c.stroke(); }
  c.beginPath(); c.arc(0, 0, 62, 0, 7); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#d0302a'; c.lineWidth = 6; c.stroke(); c.beginPath(); c.arc(0, 0, 14, 0, 7); fillStroke(c, '#5a6066', INK, 3); c.restore();
  c.restore(); c.restore();
}
// three-headed hydra silhouette; heads sway
function hydra(c, x, y, s, t, col = '#4a2366', eye = '#f2c84a') {
  c.save(); c.translate(x, y); c.scale(s, s);
  [-1, 0, 1].forEach(i => { const sw = Math.sin(t * 1.6 + i * 1.3) * 8, hx = i * 92 + sw, hy = -78 - (i === 0 ? 46 : 0);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 42; c.beginPath(); c.moveTo(i * 40, 40); c.quadraticCurveTo(i * 100, -10, hx, hy); c.stroke(); c.strokeStyle = col; c.lineWidth = 32; c.stroke(); });
  c.beginPath(); c.ellipse(0, 62, 96, 54, 0, 0, 7); fillStroke(c, col, INK, 5);
  c.beginPath(); c.moveTo(80, 70); c.quadraticCurveTo(150, 100, 170, 40); c.strokeStyle = INK; c.lineWidth = 20; c.stroke(); c.strokeStyle = col; c.lineWidth = 12; c.stroke();
  [-1, 0, 1].forEach(i => { const sw = Math.sin(t * 1.6 + i * 1.3) * 8, hx = i * 92 + sw, hy = -78 - (i === 0 ? 46 : 0);
    c.save(); c.translate(hx, hy); c.scale(i < 0 ? -1 : 1, 1); c.rotate(-0.25 + Math.sin(t * 2 + i) * 0.06);
    c.beginPath(); c.moveTo(-24, 14); c.quadraticCurveTo(-30, -26, 2, -30); c.quadraticCurveTo(38, -24, 50, 2); c.lineTo(36, 8); c.lineTo(44, 16); c.lineTo(8, 18); c.closePath(); fillStroke(c, col, INK, 4);
    c.fillStyle = eye; c.beginPath(); c.ellipse(10, -12, 7, 5, 0.3, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(11, -12, 2.4, 0, 7); c.fill();
    c.fillStyle = '#fbf3e6'; c.beginPath(); c.moveTo(40, 8); c.lineTo(36, 18); c.lineTo(32, 9); c.fill(); c.restore(); });
  c.restore();
}

// ---------- PART IV sets ----------
// k1: a dark web page high in "Tor space", its cable down to a real rack plugged into a real wall socket
function hiddenServer(c, t, k, L, o) {
  // Tor space (top)
  c.fillStyle = '#1b1530'; c.fillRect(-400, -1200, W + 800, 1400);
  const g = c.createLinearGradient(0, -900, 0, 200); g.addColorStop(0, 'rgba(125,70,152,.0)'); g.addColorStop(1, 'rgba(125,70,152,.35)'); c.fillStyle = g; c.fillRect(-400, -1200, W + 800, 1400);
  const nodes = []; const r = rng(91); for (let i = 0; i < 26; i++) nodes.push([r() * 2400 - 240, -900 + r() * 1000]);
  c.strokeStyle = 'rgba(190,150,230,.18)'; c.lineWidth = 2; nodes.forEach((a, i) => { const b = nodes[(i * 7 + 3) % nodes.length]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); });
  nodes.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, 7, 0, 7); fillStroke(c, '#9a6ac8', INK, 2); glowSpot(c, x, y, 30, `rgba(190,140,255,${0.3 + 0.2 * Math.sin(t * 2 + i)})`); });
  // onion layers around the page (how well hidden it is)
  [3, 2, 1].forEach(i => { c.fillStyle = `rgba(125,70,152,${0.16 + i * 0.03})`; rr(c, 520 - i * 46, -740 - i * 46, 880 + i * 92, 540 + i * 92, 30 + i * 16); c.fill(); c.strokeStyle = 'rgba(210,170,240,.45)'; c.lineWidth = 3; c.setLineDash([14, 10]); c.stroke(); c.setLineDash([]); });
  browserWin(c, 520, -740, 880, 540, 'qx7mw3fk2ld9...onion');
  c.fillStyle = '#5b2a86'; c.fillRect(522, -672, 876, 70); T(c, 'DARK MARKET', 560, -637, '44px "Lilita One"', '#f2e6ff', 'left'); T(c, 'LOGIN', 1340, -637, '900 26px "Nunito"', '#e8d8ff', 'right');
  for (let i = 0; i < 8; i++) product(c, 548 + (i % 4) * 210, -586 + Math.floor(i / 4) * 186, 190, 170, i);
  // the cable
  const cab = (x0, y0, x1, y1) => { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + 60, (y0 + y1) / 2, x1 - 60, (y0 + y1) / 2, x1, y1); c.stroke(); c.strokeStyle = '#2b2f36'; c.lineWidth = 14; c.stroke(); };
  cab(960, -196, 960, 436);
  for (let i = 0; i < 6; i++) { const q = ((t * 0.45 + i / 6) % 1), y = lerp(-190, 430, q); glowSpot(c, 960 + Math.sin(q * Math.PI) * 18, y, 34, 'rgba(190,140,255,.9)'); }
  // the real room (bottom)
  c.fillStyle = '#5e6a76'; c.fillRect(-400, 200, W + 800, FLOOR - 200);
  c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 3; for (let x = -380; x < W + 400; x += 240) { c.beginPath(); c.moveTo(x, 200); c.lineTo(x, FLOOR); c.stroke(); } for (let y = 320; y < FLOOR; y += 160) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
  rr(c, -400, 186, W + 800, 22, 2); fillStroke(c, '#3e464e', INK, 3);
  // conduit, a breaker box, a lamp
  rr(c, 1500, 330, 160, 220, 6); fillStroke(c, '#8a939c', INK, 3); rr(c, 1520, 350, 120, 40, 4); fillStroke(c, '#f2c230', INK, 2); T(c, '⚡', 1580, 370, '30px "Lilita One"', INK);
  c.strokeStyle = '#7a838c'; c.lineWidth = 12; c.beginPath(); c.moveTo(1580, 330); c.lineTo(1580, 208); c.stroke();
  rr(c, 200, 420, 260, 360, 6); fillStroke(c, '#4a535c', INK, 3); rr(c, 220, 440, 220, 150, 4); fillStroke(c, '#6a737c', INK, 2);
  c.fillStyle = '#2e3238'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  glowSpot(c, 960, 260, 420, 'rgba(255,220,160,.25)');
  // the rack (dark until plugged in)
  const on = clamp((L - o.plug - 0.5) / 0.5);
  rack(c, 840, FLOOR, 240, 410, t, 3, { off: 1 - on, glow: on > 0 ? `rgba(90,230,150,${0.25 * on})` : null });
  T(c, 'SERVER', 960, FLOOR - 430, '30px "Lilita One"', '#f2f2ee');
  // wall socket and the plug
  const sx = 1330, sy = 690; rr(c, sx - 46, sy - 46, 92, 92, 12); fillStroke(c, '#f4f4f0', INK, 4); c.beginPath(); c.arc(sx, sy, 32, 0, 7); fillStroke(c, '#dcdcd6', INK, 3);
  const pk = easeInOut(clamp((L - o.plug + 0.2) / 0.6)), px = lerp(sx + 150, sx + 20, pk), py = lerp(sy + 110, sy, pk);
  cab(1080, FLOOR - 40, px + 30, py + 10);
  c.save(); c.translate(px, py); rr(c, -6, -26, 56, 52, 10); fillStroke(c, '#1e2024', INK, 3); c.restore();
  if (pk >= 1 && L - o.plug < 1.1) { const q = (L - o.plug - 0.4) / 0.6; if (q > 0 && q < 1) { c.strokeStyle = `rgba(255,230,120,${1 - q})`; c.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = i * 1.05; c.beginPath(); c.moveTo(sx + Math.cos(a) * 50, sy + Math.sin(a) * 50); c.lineTo(sx + Math.cos(a) * (60 + q * 40), sy + Math.sin(a) * (60 + q * 40)); c.stroke(); } } }
  glowSpot(c, sx, sy, 120, `rgba(255,230,150,${0.25 * on})`);
}
// k1b: Europe, with one wall that looks safest
function safestWall(c, t, L, o) {
  const v = { lon: 10.5, lat: 50.6, span: 34 }, Pj = proj(v);
  mapInsert(c, t, { view: v, vivid: true, local: L, highlight: { Germany: '#e9604a' }, pins: [{ at: [10.3, 51.1], t0: o.ger, color: RED, label: 'GERMANY', dy: -50 }] });
  const p = easeOut(clamp((L - o.safe + 0.3) / 0.6)); if (p <= 0) return;
  const [x, y] = Pj([10.3, 50.0]);
  c.save(); c.translate(x, y + 150); c.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p); c.globalAlpha = p;
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -146, -96, 300, 196, 10); c.fill();
  for (let r0 = 0; r0 < 5; r0++) for (let q = 0; q < 6; q++) { const bx = -150 + q * 50 + (r0 % 2) * 25, by = -100 + r0 * 38; if (bx > 125) continue; rr(c, bx, by, 50, 38, 3); fillStroke(c, ['#b5523a', '#c4613f', '#a84a34'][(r0 + q) % 3], INK, 2.5); }
  for (let q = 0; q < 4; q++) { rr(c, -150 + q * 84, -140, 46, 42, 3); fillStroke(c, '#b5523a', INK, 2.5); }
  rr(c, -46, -60, 92, 120, 6); fillStroke(c, '#1c2328', INK, 3); for (let i = 0; i < 4; i++) { c.fillStyle = hash(i + Math.floor(t * 3)) > 0.4 ? '#5fe08a' : '#ffb347'; c.fillRect(-30, -44 + i * 26, 8, 8); }
  c.restore();
}
// k2: a no-questions hosting office
function hostingOffice(c, t, L, o) {
  room(c, t, { wall: '#2b3240', wall2: '#222833', floor: '#2b2623', trim: '#3a4252', wainscot: 640,
    items: (g) => {
      [80, 300, 1560, 1760].forEach((x, i) => rack(g, x, 640, 190, 470, t, 20 + i, { glow: 'rgba(90,200,255,.12)' }));
      // neon sign
      const on1 = L > o.host - 0.3 ? 1 : 0.15, on2 = L > o.quest - 0.2 ? (0.85 + 0.15 * Math.sin(t * 40) * (L - o.quest < 0.5 ? 1 : 0)) : 0.1;
      rr(g, 560, 70, 800, 250, 16); fillStroke(g, '#16181f', INK, 4);
      g.save(); g.globalAlpha = on1; glowSpot(g, 960, 140, 420, 'rgba(90,220,255,.35)'); g.font = '84px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = 'rgba(90,220,255,.5)'; g.strokeText('WEB HOSTING', 960, 140); g.fillStyle = '#c8f6ff'; g.fillText('WEB HOSTING', 960, 140); g.restore();
      g.save(); g.globalAlpha = Math.max(0.12, on2); glowSpot(g, 960, 250, 420, 'rgba(255,80,180,.35)'); g.font = '58px "Lilita One"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = 'rgba(255,80,180,.5)'; g.strokeText('NO QUESTIONS ASKED', 960, 252); g.fillStyle = '#ffd2f0'; g.fillText('NO QUESTIONS ASKED', 960, 252); g.restore();
      frameArt(g, 640, 380, 150, 110, 'land'); wallClock(g, 1260, 420, 44, t, 11);
    } });
  glowSpot(c, 960, 200, 700, 'rgba(120,160,255,.1)');
  // Xennt walks in to the counter
  const xw = clamp(L / 1.8), xx = lerp(-120, 700, ease(xw)), moving = xw < 1;
  const take = clamp((L - o.asked - 0.6) / 0.4) * (1 - clamp((L - o.asked - 2.2) / 0.5));
  const xa = moving ? undefined : [0.1 + Math.sin(t * 1.2) * 0.05, 0.12 + take * 1.05];
  P(c, XENNT, { x: xx, y: FLOOR, s: 1.35, face: moving ? 1 : (take > 0 ? 1 : 0), walk: moving ? xw * 4 : 0, arms: xa, mood: L > o.asked + 0.8 ? 'smug' : 'neutral' }, t);
  // client
  const cw = clamp((L - o.client) / 1.8), cx = lerp(2150, 1280, ease(cw)), cm = cw > 0 && cw < 1;
  const slide = clamp((L - o.asked + 0.2) / 0.7);
  if (cw > 0) P(c, CLIENT, { x: cx, y: FLOOR, s: 1.3, face: -1, walk: cm ? cw * 4 : 0, arms: [0.08, cm ? undefined : 0.1 + slide * 1.1 * (1 - clamp((L - o.asked - 1.2) / 0.5))].map(a => a ?? 0.08), mood: 'neutral' }, t);
  // counter in front
  rr(c, 380, 690, 1160, 34, 6); fillStroke(c, '#5a4636', INK, 3.5); rr(c, 400, 724, 1120, 140, 4); fillStroke(c, '#4a3a2e', INK, 3.5);
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; [540, 860, 1180].forEach(x => { rr(c, x, 744, 280, 100, 4); c.stroke(); });
  // desk props: monitor, Dutch desk flag, cash envelope
  rr(c, 410, 560, 190, 130, 8); fillStroke(c, '#2b3038', INK, 4); c.fillStyle = '#5fd0a0'; c.fillRect(424, 574, 162, 102); c.fillStyle = '#1d3a30'; for (let i = 0; i < 5; i++) c.fillRect(436, 588 + i * 18, 60 + hash(i) * 80, 8);
  const fl = pop(clamp((L - o.dutch) / 0.4)); if (fl > 0) { c.save(); c.translate(1020, 690); c.scale(fl, fl); rr(c, -3, -110, 6, 110, 3); fillStroke(c, '#c9a65a', INK, 2); nlFlag(c, 3, -108, 74, 48); c.restore(); }
  if (L > o.asked - 0.3) { const ex = L < o.asked + 0.5 ? lerp(1160, 880, ease(slide)) : (take > 0.5 ? null : 880); const env = (x) => { c.save(); c.translate(x, 676); c.rotate(-0.05); rr(c, -60, -18, 120, 36, 4); fillStroke(c, '#e8dcb8', INK, 3); c.fillStyle = '#5c8a4c'; c.fillRect(-48, -12, 40, 24); T(c, '€', -28, 1, '20px "Lilita One"', '#eaf4d8'); c.restore(); };
    if (ex != null) env(ex); else { const [hx, hy] = hand(xx, FLOOR, 1.35, 1, xa, 1); c.save(); c.translate(hx, hy); rr(c, -30, -14, 60, 28, 4); fillStroke(c, '#e8dcb8', INK, 3); c.restore(); } }
}
// k3a: the bunker gate on the hillside, a FOR SALE board
function bunkerGate(c, t, L, o) {
  put(c, 'gate', (g) => {
    sky(g, '#7fb6e0', '#e6efe6', -400, 700);
    g.fillStyle = 'rgba(255,255,255,.9)'; [[200, 120, 1], [1400, 90, 1.3], [900, 180, 0.8]].forEach(([x, y, s]) => { g.beginPath(); [[0, 0, 50], [48, -20, 44], [96, 0, 46], [48, 14, 40]].forEach(([a, b, r]) => { g.moveTo(x + a * s + r * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, 7); }); g.fill(); });
    // far vineyard hills
    g.beginPath(); g.moveTo(-400, 560); g.quadraticCurveTo(300, 300, 900, 470); g.quadraticCurveTo(1300, 560, 2400, 430); g.lineTo(2400, 900); g.lineTo(-400, 900); g.closePath(); fillStroke(g, '#86b06a', INK, 3);
    g.strokeStyle = 'rgba(40,80,30,.35)'; g.lineWidth = 4; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(-300 + i * 40, 560 - i * 5); g.lineTo(-300 + i * 40 + 90, 640 - i * 3); g.stroke(); }
    // the bunker hill
    g.beginPath(); g.moveTo(600, 900); g.quadraticCurveTo(900, 220, 1500, 200); g.quadraticCurveTo(2100, 210, 2400, 520); g.lineTo(2400, 900); g.closePath(); fillStroke(g, '#5e9a4a', INK, 4);
    g.fillStyle = 'rgba(30,60,20,.25)'; for (let i = 0; i < 140; i++) { const x = 700 + hash(i) * 1650, y = 300 + hash(i + 50) * 500; g.beginPath(); g.arc(x, y, 6 + hash(i + 9) * 10, 0, 7); g.fill(); }
    // vent shafts and a mast on top
    [[1350, 205], [1700, 214]].forEach(([x, y]) => { rr(g, x - 26, y - 70, 52, 74, 4); fillStroke(g, '#9a9c96', INK, 3); rr(g, x - 34, y - 80, 68, 14, 3); fillStroke(g, '#7a7c76', INK, 3); });
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(1540, 200); g.lineTo(1540, -60); g.stroke(); g.strokeStyle = '#c0c4c8'; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(1525, 180 - i * 40); g.lineTo(1555, 160 - i * 40); g.stroke(); }
    // concrete portal set into the hill
    g.beginPath(); g.moveTo(980, 840); g.lineTo(1010, 330); g.lineTo(1790, 330); g.lineTo(1820, 840); g.closePath(); fillStroke(g, '#a8a69e', INK, 5);
    g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 3; for (let y = 380; y < 840; y += 70) { g.beginPath(); g.moveTo(1000, y); g.lineTo(1800, y); g.stroke(); }
    g.fillStyle = 'rgba(90,60,30,.22)'; for (let i = 0; i < 9; i++) g.fillRect(1040 + i * 84, 340, 8, 120 + hash(i) * 200);
    g.save(); g.beginPath(); g.rect(1010, 330, 780, 40); g.clip(); g.fillStyle = '#f2c230'; g.fillRect(1000, 330, 800, 40); g.fillStyle = '#1e1c1c'; for (let x = 980; x < 1820; x += 56) { g.beginPath(); g.moveTo(x, 370); g.lineTo(x + 28, 370); g.lineTo(x + 58, 330); g.lineTo(x + 30, 330); g.closePath(); g.fill(); } g.restore(); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(1010, 330, 780, 40);
    // steel doors (closed)
    [[1080, 1390], [1410, 1720]].forEach(([a, b], i) => { rr(g, a, 420, b - a, 420, 4); fillStroke(g, '#6f7a80', INK, 4); for (let r0 = 0; r0 < 4; r0++) { rr(g, a + 24, 446 + r0 * 98, b - a - 48, 80, 3); fillStroke(g, '#7c878d', INK, 2); } for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(i ? a + 30 : b - 30, 520 + j * 110, 12, 0, 7); fillStroke(g, '#4a5258', INK, 2.5); } });
    g.fillStyle = 'rgba(120,60,30,.3)'; g.fillRect(1395, 420, 10, 420);
    rr(g, 1210, 380, 380, 34, 4); fillStroke(g, '#f4f0e4', INK, 3); g.fillStyle = '#c7342a'; g.font = '900 24px "Nunito"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SPERRGEBIET', 1400, 398);
    // road / gravel apron
    g.fillStyle = '#9a9488'; g.fillRect(-400, 840, W + 800, 500); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-400, 840); g.lineTo(W + 400, 840); g.stroke();
    g.fillStyle = 'rgba(60,50,40,.25)'; for (let i = 0; i < 260; i++) g.fillRect(hash(i * 3) * 2700 - 400, 850 + hash(i * 5) * 260, 4, 3);
    // fence
    g.strokeStyle = '#5a5e62'; g.lineWidth = 6; for (let x = -380; x < 940; x += 120) { g.beginPath(); g.moveTo(x, 840); g.lineTo(x, 640); g.stroke(); }
    g.strokeStyle = 'rgba(90,95,100,.6)'; g.lineWidth = 2; for (let y = 650; y < 840; y += 24) { g.beginPath(); g.moveTo(-400, y); g.lineTo(940, y); g.stroke(); }
  });
  // FOR SALE board -> SOLD
  c.save(); c.translate(170, 840); rr(c, -10, -320, 20, 320, 4); fillStroke(c, '#7a5638', INK, 3); rr(c, 150, -320, 20, 320, 4); fillStroke(c, '#7a5638', INK, 3);
  rr(c, -50, -400, 260, 150, 8); fillStroke(c, '#f4efe2', INK, 4); T(c, 'FOR SALE', 80, -355, '46px "Lilita One"', '#2b4f8a'); T(c, 'FORMER BUNKER', 80, -300, '900 22px "Nunito"', '#4a4038');
  c.restore();
  stamp(c, 'SOLD', 250, 510, L - o.bought - 0.9, -0.2, '#c7342a', 62);
  // Xennt and the seller shake hands
  const xw = clamp(L / 2.0), xx = lerp(-150, 470, ease(xw)), xm = xw < 1, shake = L > o.bought - 0.3 && L < o.bought + 2.2;
  const pump = shake ? 1.3 + Math.sin((L - o.bought) * 14) * 0.08 : null;
  P(c, XENNT, { x: xx, y: FLOOR, s: 1.25, face: xm ? 1 : 1, walk: xm ? xw * 4.4 : 0, arms: xm ? undefined : [0.1, pump ?? 0.12 + Math.sin(t * 1.2) * 0.05], mood: 'smug' }, t);
  P(c, SELLER, { x: 740, y: FLOOR, s: 1.25, face: -1, arms: [pump ?? 0.1 + Math.sin(t * 1.1) * 0.05, 0.1], mood: 'neutral', talk: false }, t);
}
// k3b: the quiet wine town on the Moselle, the bunker hill beside it
function timberHouse(g, x, y, w, h, wall, roof, seed) {
  rr(g, x, y - h, w, h, 2); fillStroke(g, wall, INK, 3);
  g.strokeStyle = '#4a2e1e'; g.lineWidth = 6; g.strokeRect(x + 3, y - h + 3, w - 6, h - 6);
  const fl = h > 150 ? 2 : 1; for (let f = 1; f < fl; f++) { g.beginPath(); g.moveTo(x, y - h * f / fl); g.lineTo(x + w, y - h * f / fl); g.stroke(); }
  const cols = Math.max(2, Math.round(w / 50)); for (let i = 1; i < cols; i++) { g.beginPath(); g.moveTo(x + w * i / cols, y - h); g.lineTo(x + w * i / cols, y); g.stroke(); }
  g.lineWidth = 4; for (let f = 0; f < fl; f++) { const y0 = y - h + f * h / fl, y1 = y0 + h / fl; g.beginPath(); g.moveTo(x, y1); g.lineTo(x + w / cols, y0); g.moveTo(x + w, y1); g.lineTo(x + w - w / cols, y0); g.stroke(); }
  for (let f = 0; f < fl; f++) for (let i = 1; i < cols - 1; i++) { const wx = x + w * i / cols + 8, wy = y - h + f * h / fl + 14; rr(g, wx, wy, w / cols - 16, h / fl - 30, 2); fillStroke(g, hash(seed + i + f * 7) > 0.6 ? '#ffe2a0' : '#8fb5c8', INK, 2); }
  g.beginPath(); g.moveTo(x - 14, y - h + 2); g.lineTo(x + w / 2, y - h - w * 0.62); g.lineTo(x + w + 14, y - h + 2); g.closePath(); fillStroke(g, roof, INK, 3);
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { const q = i / 5; g.beginPath(); g.moveTo(lerp(x - 14, x + w / 2, q), lerp(y - h, y - h - w * 0.62, q)); g.lineTo(lerp(x + w + 14, x + w / 2, q), lerp(y - h, y - h - w * 0.62, q)); g.stroke(); }
}
function wineTown(c, t, L) {
  put(c, 'town', (g) => {
    sky(g, '#6fa8dc', '#f4e2c4', -400, 600);
    g.fillStyle = 'rgba(255,240,200,.7)'; g.beginPath(); g.arc(1560, 110, 60, 0, 7); g.fill(); glowSpot(g, 1560, 110, 260, 'rgba(255,230,170,.5)');
    // far ridge
    g.beginPath(); g.moveTo(-400, 380); g.quadraticCurveTo(400, 250, 960, 340); g.quadraticCurveTo(1500, 420, 2400, 300); g.lineTo(2400, 900); g.lineTo(-400, 900); g.closePath(); fillStroke(g, '#8fb39a', 'rgba(38,33,31,.5)', 2);
    // left: steep vineyard terraces
    g.beginPath(); g.moveTo(-400, 160); g.quadraticCurveTo(200, 120, 640, 560); g.lineTo(-400, 760); g.closePath(); fillStroke(g, '#7aa84e', INK, 4);
    g.save(); g.beginPath(); g.moveTo(-400, 160); g.quadraticCurveTo(200, 120, 640, 560); g.lineTo(-400, 760); g.closePath(); g.clip();
    for (let i = 0; i < 22; i++) { const y = 150 + i * 30; g.strokeStyle = 'rgba(160,140,110,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-400, y + 40); g.lineTo(700, y - 60); g.stroke(); g.strokeStyle = '#4e7a2e'; g.lineWidth = 9; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(-400, y + 52); g.lineTo(700, y - 48); g.stroke(); g.setLineDash([]); }
    g.restore();
    // right: the bunker hill, vineyards and a wood on top
    g.beginPath(); g.moveTo(1150, 600); g.quadraticCurveTo(1500, 160, 2400, 140); g.lineTo(2400, 760); g.closePath(); fillStroke(g, '#6e9e48', INK, 4);
    g.save(); g.beginPath(); g.moveTo(1150, 600); g.quadraticCurveTo(1500, 160, 2400, 140); g.lineTo(2400, 760); g.closePath(); g.clip();
    for (let i = 0; i < 18; i++) { const y = 260 + i * 30; g.strokeStyle = '#4e7a2e'; g.lineWidth = 8; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(1150, y + 120); g.lineTo(2400, y - 80); g.stroke(); g.setLineDash([]); }
    for (let i = 0; i < 40; i++) { const x = 1500 + hash(i * 3) * 900, y = 160 + hash(i * 5) * 70; g.beginPath(); g.arc(x, y, 22 + hash(i) * 14, 0, 7); fillStroke(g, '#3f6a30', INK, 2); }
    g.restore();
    // bunker entrance in the hill
    g.beginPath(); g.moveTo(1520, 560); g.lineTo(1530, 470); g.lineTo(1650, 470); g.lineTo(1660, 560); g.closePath(); fillStroke(g, '#a8a69e', INK, 3); rr(g, 1546, 492, 88, 68, 2); fillStroke(g, '#5a646a', INK, 2.5);
    g.save(); g.beginPath(); g.rect(1530, 470, 120, 12); g.clip(); g.fillStyle = '#f2c230'; g.fillRect(1530, 470, 120, 12); g.fillStyle = INK; for (let x = 1520; x < 1660; x += 18) g.fillRect(x, 470, 8, 12); g.restore();
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(1760, 330); g.lineTo(1760, 180); g.stroke();
    // town on the riverbank
    const hs = [[120, 150, 210, '#f2e6cc', '#5a5e6a'], [300, 120, 170, '#e8d2b0', '#a8483a'], [440, 140, 200, '#f4ead6', '#4e525c'], [600, 110, 150, '#efd9b6', '#b4503e'],
      [880, 130, 190, '#f2e6cc', '#555a64'], [1030, 120, 160, '#ecd4b0', '#a8483a'], [1170, 140, 200, '#f4ead6', '#4e525c'], [1330, 120, 170, '#e8d2b0', '#b4503e'], [-80, 140, 190, '#efd9b6', '#4e525c']];
    // church
    rr(g, 730, 420, 120, 300, 2); fillStroke(g, '#efe2c6', INK, 3); g.beginPath(); g.moveTo(724, 422); g.lineTo(790, 180); g.lineTo(856, 422); g.closePath(); fillStroke(g, '#4a505a', INK, 3);
    g.beginPath(); g.arc(790, 470, 22, 0, 7); fillStroke(g, '#f4f0e4', INK, 2.5); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(790, 470); g.lineTo(790, 456); g.moveTo(790, 470); g.lineTo(800, 474); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(790, 180); g.lineTo(790, 140); g.moveTo(778, 156); g.lineTo(802, 156); g.stroke();
    hs.forEach(([x, w, h, wall, roof], i) => timberHouse(g, x, 720, w, h, wall, roof, i * 13));
    // quay wall and river
    g.fillStyle = '#b8a888'; g.fillRect(-400, 720, W + 800, 40); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(-400, 720, W + 800, 40);
    g.strokeStyle = 'rgba(0,0,0,.18)'; for (let x = -400; x < W + 400; x += 60) { g.beginPath(); g.moveTo(x, 720); g.lineTo(x, 760); g.stroke(); }
    const rg = g.createLinearGradient(0, 760, 0, 1100); rg.addColorStop(0, '#4f8fbf'); rg.addColorStop(1, '#2f5f8f'); g.fillStyle = rg; g.fillRect(-400, 760, W + 800, 600);
    g.fillStyle = 'rgba(240,230,200,.18)'; hs.forEach(([x, w]) => g.fillRect(x, 770, w, 60));
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = hash(i * 7) * 2700 - 400, y = 790 + hash(i * 3) * 280; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + hash(i) * 60, y); g.stroke(); }
    // far bank grass
    g.fillStyle = '#7aa84e'; g.fillRect(-400, 1040, W + 800, 300); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-400, 1040); g.lineTo(W + 400, 1040); g.stroke();
  });
  // river boat drifting
  const bx = 1700 - L * 60; c.save(); c.translate(bx, 900);
  c.beginPath(); c.moveTo(-200, -20); c.lineTo(200, -20); c.lineTo(170, 30); c.lineTo(-180, 30); c.closePath(); fillStroke(c, '#f4f4f0', INK, 4); c.fillStyle = '#2b4f8a'; c.fillRect(-190, 0, 375, 12);
  rr(c, -130, -80, 240, 60, 6); fillStroke(c, '#e8e2d4', INK, 3); for (let i = 0; i < 5; i++) { rr(c, -118 + i * 46, -70, 34, 30, 3); fillStroke(c, '#8fb5c8', INK, 2); }
  rr(c, 60, -120, 40, 40, 4); fillStroke(c, '#c7342a', INK, 3);
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(200, 30); c.quadraticCurveTo(260, 34, 320, 40); c.stroke(); c.restore();
  // birds
  c.strokeStyle = INK; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const x = 300 + i * 90 + L * 30, y = 200 + Math.sin(i * 2) * 30, f = Math.sin(t * 8 + i) * 8; c.beginPath(); c.moveTo(x - 16, y - f); c.quadraticCurveTo(x - 6, y - 8, x, y); c.quadraticCurveTo(x + 6, y - 8, x + 16, y - f); c.stroke(); }
  tag(c, 'THE BUNKER', 1590, 400, L - 0.6, '#f6efdd', 34, 0.03);
  if (L > 0.6) { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(1590, 430); c.lineTo(1590, 462); c.stroke(); }
}
// k3c: cutaway through the hill: blast doors, then floors of servers going deep
function cutaway(c, t, L, o) {
  sky(c, '#7fb6e0', '#dcecf0', -400, 300);
  // hill and earth
  c.beginPath(); c.moveTo(-400, 330); c.lineTo(520, 330); c.quadraticCurveTo(1000, 120, 1500, 200); c.quadraticCurveTo(2000, 260, 2400, 330); c.lineTo(2400, 1600); c.lineTo(-400, 1600); c.closePath();
  const eg = c.createLinearGradient(0, 200, 0, 1300); eg.addColorStop(0, '#8a6a48'); eg.addColorStop(1, '#4a3828'); c.fillStyle = eg; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.save(); c.clip(); c.fillStyle = 'rgba(30,20,10,.25)'; for (let i = 0; i < 120; i++) { const x = hash(i * 3) * 2800 - 400, y = 260 + hash(i * 7) * 1300; c.beginPath(); c.ellipse(x, y, 16 + hash(i) * 30, 9 + hash(i + 3) * 14, hash(i + 5), 0, 7); c.fill(); } c.restore();
  // grass and vines on the surface
  c.strokeStyle = '#5e9a4a'; c.lineWidth = 22; c.beginPath(); c.moveTo(-400, 334); c.lineTo(520, 334); c.quadraticCurveTo(1000, 124, 1500, 204); c.quadraticCurveTo(2000, 264, 2400, 334); c.stroke();
  for (let i = 0; i < 18; i++) { const x = 700 + i * 70, y = 330 - Math.sin(clamp((x - 520) / 1880) * Math.PI) * 170 - 60; c.strokeStyle = '#3f6a30'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 40); c.lineTo(x, y); c.stroke(); c.beginPath(); c.arc(x, y, 12, 0, 7); fillStroke(c, '#4e7a2e', INK, 2); }
  // concrete shell of the bunker
  const floors = [[330, 470], [560, 700], [790, 930], [1020, 1160]];
  rr(c, 400, 300, 1560, 900, 10); fillStroke(c, '#8f8d86', INK, 5);
  floors.forEach(([a, b], f) => {
    const x0 = f === 0 ? 300 : 460; rr(c, x0, a, 1460 - (x0 - 460), b - a, 4); fillStroke(c, '#e7e2d6', INK, 3);
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x0, b - 18, 1460 - (x0 - 460), 18);
    for (let x = 640; x < 1900; x += 300) { c.fillStyle = '#ffe9b8'; rr(c, x, a + 2, 70, 10, 3); c.fill(); glowSpot(c, x + 35, a + 30, 90, 'rgba(255,220,150,.35)'); }
  });
  // stairs/lift shaft linking floors
  rr(c, 470, 470, 110, 690, 4); fillStroke(c, '#cfc8b8', INK, 3); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; for (let y = 480; y < 1160; y += 26) { c.beginPath(); c.moveTo(478, y); c.lineTo(572, y + 14); c.stroke(); }
  // tunnel mouth on the surface (left)
  c.fillStyle = '#5a5e62'; c.fillRect(300, 330, 30, 140);
  // racks appear floor by floor
  const fillK = (L - o.filled + 0.3) / 1.6;
  floors.forEach(([a, b], f) => { for (let i = 0; i < 9; i++) { const x = 640 + i * 136; if (f === 0 && x < 760) continue; const ap = clamp(fillK * 3 - (f * 0.6 + i * 0.12)); if (ap <= 0) { rack(c, x, b - 18, 96, b - a - 40, 0, f * 10 + i, { off: 1 }); continue; }
    c.save(); c.globalAlpha = clamp(ap * 2); rack(c, x, b - 18, 96, b - a - 40, t, f * 10 + i); glowSpot(c, x + 48, (a + b) / 2, 90, 'rgba(90,230,150,.18)'); c.restore(); } });
  // the blast doors, sliding up into the ceiling
  const op = easeInOut(clamp((L - o.blast + 0.2) / 1.4));
  [560, 690].forEach((x, i) => { const up = op * 120 * (i ? 0.95 : 1); c.save(); c.beginPath(); c.rect(x - 10, 250, 90, 230); c.clip(); c.translate(0, -up);
    rr(c, x, 334, 62, 134, 4); fillStroke(c, '#6f7a80', INK, 4); c.save(); c.beginPath(); c.rect(x, 334, 62, 134); c.clip(); c.fillStyle = '#f2c230'; c.fillRect(x, 334, 14, 134); c.fillStyle = INK; for (let y = 330; y < 470; y += 20) c.fillRect(x, y, 14, 10); c.restore();
    for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x + 40, 360 + j * 40, 7, 0, 7); fillStroke(c, '#4a5258', INK, 2); } c.restore(); });
  if (op > 0) glowSpot(c, 760, 400, 220, `rgba(255,230,170,${0.35 * op})`);
  tag(c, 'BLAST DOORS', 640, 250, L - o.blast + 0.2, '#f2c230', 34, -0.04);
}
// k3d / k4a: the server corridor deep in the bunker
function corridor(c, t, L, o = {}) {
  c.fillStyle = '#2a3440'; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  // vaulted concrete ceiling
  c.beginPath(); c.moveTo(-400, 140); for (let x = -400; x <= W + 400; x += 40) c.lineTo(x, 140 - Math.sin(((x + 400) / 560) * Math.PI) ** 2 * 30); c.lineTo(W + 400, -400); c.lineTo(-400, -400); c.closePath(); fillStroke(c, '#4a5058', INK, 3);
  c.fillStyle = '#3a424c'; c.fillRect(-400, 140, W + 800, 40); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-400, 140, W + 800, 40);
  // cable tray
  rr(c, -400, 190, W + 800, 26, 3); fillStroke(c, '#5a626a', INK, 3); ['#d0302a', '#2a6ad0', '#f2c230', '#2aa060'].forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(-400, 198 + i * 5); for (let x = -400; x < W + 400; x += 120) c.lineTo(x + 60, 200 + i * 5 + Math.sin(x * 0.01 + i) * 2); c.stroke(); });
  // strip lights
  for (let x = 100; x < W; x += 420) { rr(c, x, 120, 200, 14, 4); fillStroke(c, '#eaf6ff', INK, 2); glowSpot(c, x + 100, 200, 260, 'rgba(200,230,255,.28)'); }
  // racks
  const xs = [-40, 210, 460, 710, 960, 1210, 1460, 1710];
  xs.forEach((x, i) => rack(c, x, FLOOR, 200, 560, t, 40 + i, { glow: 'rgba(90,230,170,.14)' }));
  c.fillStyle = 'rgba(30,60,90,.18)'; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  // raised floor
  c.fillStyle = '#3c444e'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 2; for (let x = -400; x < W + 400; x += 120) { c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x - 70, H + 200); c.stroke(); } for (let y = FLOOR + 50; y < H + 200; y += 60) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
  // RENTED tags
  if (o.rented != null) xs.forEach((x, i) => { if (i === 0) return; tag(c, 'RENTED', x + 100, 312, L - o.rented - (i - 1) * 0.28, '#f6efdd', 26, (i % 2 ? 0.05 : -0.05), '#c7342a'); });
  return xs;
}
// big market signboard hung on a rack
function marketSign(c, s, x, y, lt, col, icon) {
  if (lt <= 0) return; const p = pop(clamp(lt / 0.4)); c.save(); c.translate(x, y); c.rotate(Math.sin(lt * 3) * 0.02 * Math.exp(-lt)); c.scale(p, p);
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-120, -120); c.lineTo(-90, -50); c.moveTo(120, -120); c.lineTo(90, -50); c.stroke();
  c.font = '50px "Lilita One"'; const w = Math.max(360, c.measureText(s).width + 150); c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, -w / 2 + 8, -48, w, 110, 12); c.fill();
  rr(c, -w / 2, -56, w, 110, 12); fillStroke(c, col, INK, 5); c.beginPath(); c.arc(-w / 2 + 56, 0, 34, 0, 7); fillStroke(c, '#f6efdd', INK, 3); icon(c, -w / 2 + 56, 0);
  T(c, s, 30, 3, '50px "Lilita One"', '#fff'); c.restore();
}
// k4b: two shop windows inside the racks
function shopScreens(c, t, L, o) {
  corridor(c, t, L + 20, {}); c.fillStyle = 'rgba(10,14,20,.72)'; c.fillRect(-400, -400, W + 800, H + 800);
  const win = (x, y, w, h, title, col, lt, body) => { if (lt <= 0) return; const p = easeOut(clamp(lt / 0.45)); c.save(); c.translate(x + w / 2, y + h / 2 + (1 - p) * 50); c.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); c.globalAlpha = clamp(p * 1.6); c.translate(-w / 2, -h / 2);
    browserWin(c, 0, 0, w, h, 'm4rk8t...onion', { bg: '#efe8d8' }); c.fillStyle = col; c.fillRect(2, 68, w - 4, 76); T(c, title, w / 2, 106, '50px "Lilita One"', '#fff'); body(c, w, h); c.restore(); };
  win(110, 190, 820, 660, 'STOLEN DATA', '#b3392e', L - o.stolen + 0.3, (g, w) => {
    ['J. MILLER', 'A. SCHMIDT', 'K. TANAKA', 'M. DUBOIS', 'L. ROSSI'].forEach((nm, i) => { const y = 170 + i * 92; rr(g, 30, y, w - 60, 76, 8); fillStroke(g, '#fbf7ec', INK, 2.5);
      rr(g, 46, y + 14, 80, 50, 6); fillStroke(g, ['#2b4f8a', '#c9783a', '#3f6f5a', '#7d6ab8', '#c45a6a'][i], INK, 2); g.fillStyle = '#f2c84a'; g.fillRect(56, y + 30, 18, 14);
      T(g, '**** **** **** ' + (4821 + i * 1373) % 10000, 146, y + 28, '900 26px "Nunito"', INK, 'left'); T(g, nm, 146, y + 56, '900 20px "Nunito"', '#6b5a4a', 'left'); T(g, '₿ 0.00' + (2 + i), w - 50, y + 40, '900 26px "Nunito"', '#c7342a', 'right'); }); });
  win(990, 190, 820, 660, 'FORGED DOCUMENTS', '#2b4f8a', L - o.forged + 0.3, (g, w) => {
    g.save(); g.translate(230, 420); g.rotate(-0.06); rr(g, -130, -180, 260, 360, 12); fillStroke(g, '#7a2430', INK, 4); T(g, 'PASSPORT', 0, -110, '40px "Lilita One"', '#e8c46a'); g.beginPath(); g.arc(0, 10, 56, 0, 7); g.strokeStyle = '#e8c46a'; g.lineWidth = 5; g.stroke(); g.beginPath(); g.moveTo(-56, 10); g.lineTo(56, 10); g.moveTo(0, -46); g.lineTo(0, 66); g.stroke(); g.restore();
    g.save(); g.translate(580, 360); g.rotate(0.05); rr(g, -190, -120, 380, 240, 14); fillStroke(g, '#dfe9ef', INK, 4); g.fillStyle = '#2f5a7a'; g.fillRect(-188, -118, 376, 40); T(g, 'ID CARD', 0, -97, '28px "Lilita One"', '#fff');
    rr(g, -170, -60, 120, 150, 6); fillStroke(g, '#9fc0cf', INK, 3); g.beginPath(); g.arc(-110, -4, 32, 0, 7); fillStroke(g, '#f6f1e7', INK, 2.5); for (let i = 0; i < 4; i++) { g.fillStyle = '#5a6a7a'; g.fillRect(-30, -40 + i * 34, 180 - i * 30, 12); } g.restore();
    T(g, '₿ 0.09', 580, 560, '900 40px "Nunito"', '#c7342a'); stamp(g, 'FAKE', 580, 470, 1, -0.12, '#c7342a', 40); });
}
// k4c: the hackers behind the attack
function hackers(c, t, L) {
  hackerRoom(c, t);
  // wall screen with the attack spreading
  rr(c, 560, 120, 620, 360, 10); fillStroke(c, '#202428', INK, 5); c.save(); c.beginPath(); c.rect(574, 134, 592, 332); c.clip(); c.fillStyle = '#1a0c10'; c.fillRect(574, 134, 592, 332);
  for (let i = 0; i < 4; i++) { const r0 = ((L * 120 + i * 90) % 360); c.strokeStyle = `rgba(255,70,60,${1 - r0 / 360})`; c.lineWidth = 6; c.beginPath(); c.arc(870, 300, r0, 0, 7); c.stroke(); }
  T(c, 'ATTACK', 870, 300, '64px "Lilita One"', '#ff6a5a'); c.restore();
  const ty = (i) => [0.9 + Math.abs(Math.sin(t * 9 + i)) * 0.25, 0.9 + Math.abs(Math.sin(t * 9.7 + i + 1)) * 0.25];
  P(c, HACK1, { x: 620, y: FLOOR, s: 1.3, face: 0, arms: ty(0), mood: 'smug', glow: { color: 'rgba(255,90,80,.55)', side: 1 } }, t);
  P(c, HACK2, { x: 1240, y: FLOOR, s: 1.3, face: 0, arms: ty(2), mood: 'angry', glow: { color: 'rgba(255,90,80,.55)', side: -1 } }, t);
  tableSide(c, 380, 1160, 750, '#3a2e26');
  [620, 1240].forEach((x, i) => { rr(c, x - 90, 732, 180, 18, 4); fillStroke(c, '#5a6068', INK, 3); c.save(); c.translate(x, 732); rr(c, -84, -84, 168, 84, 6); fillStroke(c, '#2a2e34', INK, 3); c.fillStyle = '#3a1418'; c.fillRect(-74, -76, 148, 66); c.fillStyle = '#ff6a5a'; for (let j = 0; j < 3; j++) c.fillRect(-64, -68 + j * 18, 40 + hash(j + i * 5 + Math.floor(t * 4)) * 80, 8); c.restore(); glowSpot(c, x, 640, 180, 'rgba(255,90,80,.25)'); });
}
// k4d: around a million German routers knocked offline
function router(c, x, y, s, off) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -10); c.lineTo(-20, -34); c.moveTo(14, -10); c.lineTo(20, -34); c.stroke();
  rr(c, -26, -12, 52, 24, 6); fillStroke(c, off > 0.5 ? '#6a6e74' : '#f4f4f0', INK, 3);
  [-12, 0, 12].forEach((dx, i) => { c.fillStyle = off > 0.5 ? '#c7342a' : (hash(i + x) > 0.3 ? '#3fdc6e' : '#9af0b0'); c.beginPath(); c.arc(dx, 0, 4, 0, 7); c.fill(); });
  if (off > 0.5) { c.globalAlpha = clamp((off - 0.5) * 2); c.strokeStyle = '#c7342a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -14); c.lineTo(14, 14); c.moveTo(14, -14); c.lineTo(-14, 14); c.stroke(); }
  c.restore();
}
function routerMap(c, t, L, o) {
  const v = { lon: 10.4, lat: 51.2, span: 26 }, Pj = proj(v);
  mapInsert(c, t, { view: v, vivid: true, local: L, highlight: { Germany: '#f2c86b' } });
  c.fillStyle = 'rgba(10,20,40,.12)'; c.fillRect(-400, -400, W + 800, H + 800);
  ROUTERS.forEach((p, i) => { const [x, y] = Pj(p), at = o.knock + hash(i * 3.3) * (o.offline + 0.4 - o.knock), off = clamp((L - at) / 0.2); router(c, x, y, 0.9, off); if (off > 0 && off < 1) glowSpot(c, x, y, 50, 'rgba(255,80,60,.5)'); });
}
// k5: the surveillance van
function vanInterior(c, t, L, o) {
  c.fillStyle = '#3a4048'; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; for (let x = -300; x < W + 400; x += 220) { c.beginPath(); c.moveTo(x, -400); c.lineTo(x, FLOOR); c.stroke(); }
  rr(c, -400, 60, W + 800, 20, 3); fillStroke(c, '#4a525c', INK, 3);
  // rear window: the hill at night, the bunker lit up
  const wx = 1180, wy = 150, ww = 600, wh = 380; c.save(); rr(c, wx, wy, ww, wh, 30); c.clip();
  sky(c, '#0c1428', '#24304d', wy, wy + wh); stars(c, 40, 3, wy + 200, t);
  c.beginPath(); c.moveTo(wx, wy + wh); c.quadraticCurveTo(wx + 300, wy + 120, wx + ww, wy + 200); c.lineTo(wx + ww, wy + wh); c.closePath(); fillStroke(c, '#18241c', INK, 3);
  rr(c, wx + 340, wy + 190, 90, 60, 3); fillStroke(c, '#8a8880', INK, 2); c.fillStyle = '#ffe2a0'; c.fillRect(wx + 360, wy + 205, 50, 40); glowSpot(c, wx + 385, wy + 220, 120, 'rgba(255,210,140,.6)');
  c.restore(); rr(c, wx, wy, ww, wh, 30); c.strokeStyle = '#1e2228'; c.lineWidth = 16; c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  // monitors with gate cameras
  for (let i = 0; i < 4; i++) { const mx = 60 + (i % 2) * 230, my = 150 + Math.floor(i / 2) * 170; rr(c, mx, my, 210, 150, 6); fillStroke(c, '#1e2228', INK, 4); c.fillStyle = '#25303a'; c.fillRect(mx + 10, my + 10, 190, 130);
    c.fillStyle = '#7a8a90'; c.fillRect(mx + 50, my + 50, 110, 90); c.fillStyle = '#4a5a60'; c.fillRect(mx + 70, my + 70, 70, 70); c.fillStyle = 'rgba(160,255,190,.10)'; c.fillRect(mx + 10, my + 10, 190, 130);
    T(c, 'CAM ' + (i + 1), mx + 20, my + 26, '900 16px "Nunito"', '#9af0b0', 'left'); if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = '#ff4a3a'; c.beginPath(); c.arc(mx + 186, my + 24, 6, 0, 7); c.fill(); } }
  // corkboard of surveillance photos
  rr(c, 560, 110, 520, 300, 6); fillStroke(c, '#b08a5a', INK, 4);
  photo(c, 660, 250, 0.72, XENNT, -0.05); photo(c, 860, 240, 0.6, STAFF1, 0.06);
  c.save(); c.translate(1000, 300); c.rotate(0.04); rr(c, -60, -70, 120, 140, 4); fillStroke(c, '#fbf7ec', INK, 3); c.fillStyle = '#7a8a90'; c.fillRect(-48, -58, 96, 80); c.fillStyle = '#4a5a60'; c.fillRect(-28, -30, 56, 52); T(c, 'GATE', 0, 46, '26px "Lilita One"', INK); c.restore();
  c.strokeStyle = '#b3261e'; c.lineWidth = 3; c.beginPath(); c.moveTo(660, 150); c.lineTo(860, 150); c.lineTo(1000, 240); c.stroke();
  // calendar flipping through the years
  const yrs = ['2015', '2016', '2017', '2018', '2019'], yi = Math.min(4, Math.max(0, Math.floor((L - o.watch) / Math.max(0.35, (o.years - o.watch) / 4)))), flip = ((L - o.watch) / Math.max(0.35, (o.years - o.watch) / 4)) % 1;
  c.save(); c.translate(1000, 470); rr(c, -80, -60, 160, 150, 6); fillStroke(c, '#efe6d2', INK, 3); rr(c, -80, -60, 160, 40, 6); fillStroke(c, RED, INK, 3); T(c, 'YEAR', 0, -40, '26px "Lilita One"', '#fff'); T(c, L < o.watch ? '2015' : yrs[yi], 0, 30, '50px "Lilita One"', INK);
  if (L > o.watch && yi < 4 && flip < 0.35) { c.save(); c.globalAlpha = 1 - flip / 0.35; c.translate(0, -flip * 160); c.rotate(-flip); rr(c, -80, -20, 160, 110, 6); fillStroke(c, '#efe6d2', INK, 3); c.restore(); } c.restore();
  // the two watchers
  const bino = (g) => { g.save(); g.translate(0, 78); rr(g, -20, -12, 40, 24, 6); fillStroke(g, '#22252b', INK, 3); g.restore(); };
  P(c, BKA(0), { x: 1500, y: FLOOR - 20, s: 1.3, face: 1, arms: [2.3, 2.4 + Math.sin(t * 0.8) * 0.03], mood: 'neutral' }, t); c.save(); c.translate(1500 + 62, FLOOR - 20 - 1.3 * 238); c.scale(1.3, 1.3); [-14, 14].forEach(dy => { rr(c, -6, dy - 11, 46, 22, 7); fillStroke(c, '#22252b', INK, 3); }); rr(c, 8, -6, 16, 12, 3); fillStroke(c, '#3a3f48', INK, 2); c.restore();
  const hp = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(0, -236, 66, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.strokeStyle = '#3a3f48'; c.lineWidth = 7; c.stroke(); [-64, 64].forEach(dx => { rr(c, dx - 12, -258, 24, 44, 8); fillStroke(c, '#2a2e34', INK, 3); }); c.restore(); };
  P(c, BKA(1), { x: 520, y: FLOOR - 20, s: 1.3, face: -1, arms: [0.9 + Math.sin(t * 6) * 0.08, 0.95], mood: 'neutral', glow: { color: 'rgba(160,255,190,.35)', side: -1 } }, t); hp(520 - 5, FLOOR - 20, 1.3);
  rr(c, -400, 740, W + 800, 30, 4); fillStroke(c, '#5a6068', INK, 3); c.fillStyle = '#2a2e34'; c.fillRect(-400, 770, W + 800, 500);
  [200, 760].forEach(x => { rr(c, x, 700, 120, 40, 4); fillStroke(c, '#22262c', INK, 3); }); rr(c, 1150, 710, 70, 30, 6); fillStroke(c, '#e8e2d4', INK, 3); rr(c, 900, 724, 160, 16, 3); fillStroke(c, '#efe6d2', INK, 2);
}
// k6: the raid on the hill at night
function raidHill(c, t, L, o) {
  sky(c, '#0a1224', '#1e2a48', -400, 700); stars(c, 70, 9, 300, t);
  c.fillStyle = '#e8e4d0'; c.beginPath(); c.arc(260, 120, 46, 0, 7); c.fill(); glowSpot(c, 260, 120, 200, 'rgba(230,230,210,.25)');
  // hill
  const hy = (x) => x < 1500 ? lerp(900, 380, clamp((x + 400) / 1900)) : 380;
  c.beginPath(); c.moveTo(-400, 900); c.lineTo(1500, 380); c.quadraticCurveTo(1900, 340, 2400, 360); c.lineTo(2400, 1500); c.lineTo(-400, 1500); c.closePath(); fillStroke(c, '#1c2a20', INK, 4);
  c.fillStyle = 'rgba(80,110,70,.25)'; for (let i = 0; i < 90; i++) { const x = hash(i * 3) * 2600 - 300, y = hy(x) + 30 + hash(i * 5) * 400; c.beginPath(); c.arc(x, y, 8 + hash(i) * 12, 0, 7); c.fill(); }
  // bunker portal at the top, floodlit
  c.beginPath(); c.moveTo(1560, 400); c.lineTo(1580, 190); c.lineTo(1880, 190); c.lineTo(1900, 400); c.closePath(); fillStroke(c, '#8a8880', INK, 4);
  rr(c, 1620, 240, 220, 160, 3); fillStroke(c, '#ffe2a0', INK, 3); glowSpot(c, 1730, 300, 340, 'rgba(255,214,150,.55)');
  c.save(); c.beginPath(); c.rect(1580, 190, 300, 26); c.clip(); c.fillStyle = '#f2c230'; c.fillRect(1580, 190, 300, 26); c.fillStyle = INK; for (let x = 1570; x < 1900; x += 36) c.fillRect(x, 190, 16, 26); c.restore();
  // torch dots: hundreds of officers on the slope
  for (let i = 0; i < 70; i++) { const q = hash(i * 7.7), x = -200 + q * 1700 + ((L * 40 + i * 13) % 60), y = hy(x) + 20 + hash(i * 3.1) * 140; const a = 0.6 + 0.4 * Math.sin(t * 9 + i); glowSpot(c, x, y, 26, `rgba(255,240,190,${0.7 * a})`); c.fillStyle = '#fff6d8'; c.fillRect(x - 2, y - 2, 4, 4); }
  // vans at the foot of the hill with blue lights
  policeVan(c, 260, 1010, t, { s: 0.62, face: 1, label: 'POLIZEI', color: '#e6ecf2', stripe: '#1d4e89' });
  policeVan(c, 760, 1050, t + 0.17, { s: 0.62, face: 1, label: 'POLIZEI', color: '#e6ecf2', stripe: '#1d4e89' });
  const bl = Math.floor(t * 5) % 2; glowSpot(c, 500, 800, 700, bl ? 'rgba(60,90,255,.22)' : 'rgba(60,90,255,.08)');
  // a squad running up the slope (mid ground)
  for (let i = 0; i < 6; i++) { const m = march(L, 0.2 + i * 0.12, 160 + i * 150, 95), x = m.x, y = hy(x) + 40; P(c, GERMAN(i), { x, y, s: 0.62, face: 1, walk: m.walk * 1.6, arms: [0.6, 1.3], hold: torchHold(1), holdSide: 1, mood: 'angry' }, t); }
  // foreground officers running past
  for (let i = 0; i < 3; i++) { const m = march(L, 0.0 + i * 0.15, -260 + i * 330, 210), x = m.x; P(c, GERMAN(6 + i), { x, y: 1110, s: 0.95, face: 1, walk: m.walk * 1.6, arms: [0.6, 1.25], hold: torchHold(1), holdSide: 1, mood: 'angry' }, t); }
}
// k6b / k6c: at the bunker door, floodlit
function bunkerDoor(c, t, L) {
  sky(c, '#0a1224', '#1e2a48', -400, 300);
  c.fillStyle = '#1c2a20'; c.fillRect(-400, 120, W + 800, 1400);
  c.beginPath(); c.moveTo(560, FLOOR); c.lineTo(590, 120); c.lineTo(1330, 120); c.lineTo(1360, FLOOR); c.closePath(); fillStroke(c, '#9a988f', INK, 5);
  c.save(); c.beginPath(); c.rect(590, 120, 740, 40); c.clip(); c.fillStyle = '#f2c230'; c.fillRect(580, 120, 760, 40); c.fillStyle = INK; for (let x = 560; x < 1360; x += 54) { c.beginPath(); c.moveTo(x, 160); c.lineTo(x + 26, 160); c.lineTo(x + 56, 120); c.lineTo(x + 30, 120); c.closePath(); c.fill(); } c.restore();
  // open doorway: lit corridor with racks inside
  rr(c, 660, 220, 600, FLOOR - 220, 3); fillStroke(c, '#e8dcc0', INK, 4);
  for (let i = 0; i < 4; i++) rack(c, 690 + i * 140, FLOOR - 40, 110, 420, t, 70 + i, { off: 0.25 });
  glowSpot(c, 960, 500, 500, 'rgba(255,214,150,.35)');
  // the blast door slab swung open to the left
  c.save(); c.beginPath(); c.moveTo(360, FLOOR + 10); c.lineTo(370, 210); c.lineTo(640, 220); c.lineTo(640, FLOOR); c.closePath(); fillStroke(c, '#6f7a80', INK, 5);
  c.fillStyle = '#f2c230'; c.fillRect(600, 220, 38, FLOOR - 220); c.fillStyle = INK; for (let y = 230; y < FLOOR; y += 40) c.fillRect(600, y, 38, 20); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(600, 220, 38, FLOOR - 220); c.restore();
  // floodlights
  [[240, 140], [1680, 140]].forEach(([x, y]) => { c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y + 20); c.lineTo(x, FLOOR); c.stroke(); rr(c, x - 40, y - 26, 80, 52, 8); fillStroke(c, '#2a2e34', INK, 3); c.fillStyle = '#fff6d8'; c.fillRect(x - 30, y - 16, 60, 32); glowSpot(c, x, y, 260, 'rgba(255,246,216,.55)'); });
  c.fillStyle = '#6a6860'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  const bl = Math.floor(t * 5) % 2; glowSpot(c, 1900, 600, 800, bl ? 'rgba(60,90,255,.25)' : 'rgba(60,90,255,.08)');
}
function arrests(c, t, L, o) {
  bunkerDoor(c, t, L);
  const k = easeOut(clamp(L / 0.8));
  // officer 1 cuffs staff 1 (left of the doorway), officer 2 leads staff 2 out
  P(c, STAFF1, { x: 520, y: FLOOR, s: 1.3, face: 0, arms: [-0.35, -0.35], mood: 'worried', qaSkip: true }, t);
  P(c, GERMAN(1), { x: 340, y: FLOOR, s: 1.3, face: 1, arms: [0.9, 1.1 + Math.sin(t * 5) * 0.06], hold: cuffsHold, holdSide: 1, mood: 'angry', qaSkip: true }, t);
  const w = march(L, 0.1, 1080, 70);
  P(c, STAFF2, { x: w.x, y: FLOOR, s: 1.3, face: 0, walk: w.walk, arms: [-0.35, -0.35], mood: 'shock', qaSkip: true }, t);
  P(c, GERMAN(2), { x: w.x + 210, y: FLOOR, s: 1.3, face: -1, walk: w.walk, arms: [1.1, 0.9], mood: 'angry', qaSkip: true }, t);
  tag(c, 'ARRESTED', 520, 330, L - o.arrested + 0.2, '#c7342a', 40, -0.06, '#fff');
  tag(c, 'ARRESTED', w.x, 330, L - o.arrested - 0.2, '#c7342a', 40, 0.05, '#fff');
}
function serversOut(c, t, L, o) {
  bunkerDoor(c, t, L);
  // a stack of seized servers growing by the van
  const n = Math.floor(clamp((L - 0.2) / Math.max(1, o.servers - 0.2)) * 200);
  for (let i = 0; i < Math.min(10, Math.ceil(n / 20)); i++) { const x = 1560 - (i % 2) * 60, y = FLOOR - 26 - i * 48; rr(c, x - 70, y - 22, 140, 44, 4); fillStroke(c, '#2a3138', INK, 3); c.fillStyle = '#5fe08a'; c.fillRect(x - 56, y - 8, 7, 7); c.fillStyle = '#ffb347'; c.fillRect(x - 44, y - 8, 7, 7); }
  for (let i = 0; i < 6; i++) { const st = i * 1.05 - 1.8; if (L <= st) continue; const m = march(L, st, 900, 230); if (m.x > 2100) continue; P(c, GERMAN(3 + i), { x: m.x, y: FLOOR + 20, s: 1.2, face: 1, walk: m.walk, arms: [1.15, 1.15], mood: 'neutral' }, t); serverBox(c, m.x, FLOOR + 20, 1, 1.2, i); }
  policeVan(c, 1960, FLOOR + 30, t, { s: 0.95, face: -1, label: 'POLIZEI', color: '#e6ecf2', stripe: '#1d4e89' });
  c.save(); rr(c, 1540, 60, 340, 110, 10); fillStroke(c, '#f6efdd', INK, 4); T(c, 'SERVERS', 1600, 92, '900 26px "Nunito"', '#6b5a4a', 'left'); T(c, String(n), 1860, 128, '62px "Lilita One"', RED, 'right'); c.restore();
}
// k7a: a German courtroom
function germanCourt(c, t, L, o) {
  room(c, t, { wall: '#d9d3c4', wall2: '#8a6a48', trim: '#a8865e', floor: '#5a4632', wainscot: 520,
    items: (g) => { for (let i = 0; i < 4; i++) windowFrame(g, -260 + i * 140, 140, 90, 260, t, { day: true }); rr(g, 760, 110, 400, 70, 6); fillStroke(g, '#efe8d8', INK, 3); g.fillStyle = '#4a3a2a'; g.font = '900 30px "Nunito"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LANDGERICHT', 960, 146); wallClock(g, 1560, 220, 46, t, 10); } });
  rr(c, 560, 470, 800, 70, 4); fillStroke(c, '#5a3d29', INK, 3.5);
  c.save(); c.beginPath(); c.rect(-400, -400, 2720, 872); c.clip();
  [640, 1290].forEach((x, i) => P(c, { name: 'Lay' + i, hair: i ? 'long' : 'short', hairColor: i ? '#8a5a32' : '#5a5a5a', outfit: 'suit', color: '#1c1d24', legs: '#1c1d24', tie: '#1c1d24', glasses: !i, id: 860 + i }, { x, y: 612, s: 1.0, face: i ? -1 : 1, ...{ arms: [0.12, 0.12] }, mood: 'neutral', qaSkip: true }, t));
  c.restore();
  judge(c, t, L, [o.sent, o.sent + 1.4], { x: 960 });
  rr(c, 540, 540, 840, 300, 4); fillStroke(c, '#6b4a32', INK, 3.5); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; [580, 840, 1100].forEach(x => { rr(c, x, 570, 220, 240, 4); c.stroke(); });
  // dock with Xennt and a guard
  P(c, XENNT, { x: 1500, y: FLOOR + 30, s: 1.3, face: -1, arms: [0.08, 0.08], mood: L > o.five ? 'sad' : 'worried' }, t);
  P(c, GERMAN(9), { x: 1750, y: FLOOR + 30, s: 1.3, face: -1, ...I(t, 9, -1), mood: 'neutral' }, t);
  rr(c, 1340, 690, 620, 30, 4); fillStroke(c, '#7a5638', INK, 3); rr(c, 1360, 720, 580, 200, 4); fillStroke(c, '#6b4a32', INK, 3);
  // prosecution table
  P(c, PROSEC, { x: 240, y: FLOOR + 30, s: 1.3, face: 1, ...I(t, 4, 1), mood: 'neutral' }, t);
  tableSide(c, 60, 400, 700, '#6b4a32');
}
// k7c: layers around a server, but the server sits in a country
function lesson(c, t, L, o) {
  const fl = easeOut(clamp((L - o.servers + 0.2) / 0.8));
  bg(c, '#1d2236'); glowSpot(c, 960, 520, 800, 'rgba(120,90,200,.2)');
  // ground disc: the country it sits in
  c.save(); c.translate(960, 860); c.scale(1, 0.32); c.beginPath(); c.arc(0, 0, 560, 0, 7); fillStroke(c, '#3a4058', INK, 8); c.restore();
  if (fl > 0) { c.save(); c.globalAlpha = fl; c.translate(960, 860); c.scale(1, 0.32); c.beginPath(); c.arc(0, 0, 560, 0, 7); fillStroke(c, '#7aa84e', INK, 8);
    const Pj = proj({ lon: 10.4, lat: 51.2, span: 22 }); c.scale(0.95, 0.95); c.translate(-W / 2, -H / 2 + 100); c.beginPath(); GERMANY.forEach((p, i) => { const [x, y] = Pj(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); fillStroke(c, '#f2c86b', INK, 6); c.restore(); }
  rack(c, 830, 860, 260, 480, t, 90, { glow: 'rgba(90,230,150,.15)' });
  // onion layers wrapping it
  const nL = 4; for (let i = 0; i < nL; i++) { const at = o.hide + (o.like - o.hide) * i / (nL - 1), p = easeOut(clamp((L - at) / 0.4)); if (p <= 0) continue; const r = 1 + i * 0.16;
    c.save(); c.translate(960, 620); c.scale(p * r, p * r); c.globalAlpha = 0.85 * (1 - fl * 0.45); rr(c, -170, -270, 340, 520, 120); c.fillStyle = `rgba(125,70,152,${0.18})`; c.fill(); c.strokeStyle = 'rgba(210,170,240,.9)'; c.lineWidth = 5; c.stroke(); c.restore(); }
  const op = pop(clamp((L - o.layers) / 0.4)); if (op > 0) { c.save(); c.globalAlpha = 1 - fl * 0.6; onion(c, 1400, 260, 0.9 * op, 0.1); c.restore(); }
  // flag planted on top of the rack
  const fp = easeOut(clamp((L - o.country + 0.6) / 0.6)); if (fp > 0) { c.save(); c.translate(960, 380 - (1 - fp) * 120); c.globalAlpha = clamp(fp * 2); poleFlag(c, 0, 0, 220, t, (g, x, y, w, h) => deFlag(g, x, y, w, h)); c.restore(); }
}

// ---------- PART V sets ----------
// y1a: the West hunting kings, one after another
function westOffice(c, t, L, o) {
  room(c, t, { wall: '#c9d4de', wall2: '#5a6a7a', trim: '#7a8a9a', floor: '#4a4a52', wainscot: 600,
    items: (g) => { rr(g, 520, 120, 900, 420, 8); fillStroke(g, '#5b3f2b', INK, 4); rr(g, 540, 140, 860, 380, 4); fillStroke(g, '#b08a5a', INK, 3); g.fillStyle = 'rgba(90,60,30,.25)'; for (let i = 0; i < 400; i++) g.fillRect(540 + hash(i) * 860, 140 + hash(i + 7) * 380, 3, 3);
      cabinet(g, 1560, 840, 120, 240); plant(g, 1780, 840, 1.1); } });
  T(c, 'WANTED', 960, 180, '44px "Lilita One"', '#2a1c14');
  const who = [ROSS, BENTHALL, CAZES, XENNT];
  who.forEach((w, i) => { const x = 660 + i * 200, y = 340; photo(c, x, y, 0.72, w, (i % 2 ? 0.05 : -0.04)); c.beginPath(); c.arc(x, y - 92, 8, 0, 7); fillStroke(c, RED, INK, 2); const at = o.x[i]; if (L > at) cross(c, x, y - 10, 0.9 * easeOut(clamp((L - at) / 0.25))); });
  const mark = o.x.reduce((a, at) => (L > at - 0.3 && L < at + 0.3 ? 1 : a), 0);
  P(c, AGENT(0), { x: 420, y: FLOOR, s: 1.35, face: 1, arms: [0.1, 2.0 + mark * 0.35 + Math.sin(t * 1.4) * 0.05], mood: 'angry' }, t);
  P(c, AGENT(2), { x: 1620, y: FLOOR, s: 1.35, face: -1, ...I(t, 2, -1), mood: 'neutral' }, t);
  poleFlag(c, 1860, FLOOR, 380, t, (g, x, y, w, h) => { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#efe6d2' : '#b3392e'; g.fillRect(x, y + i * h / 7, w, h / 7 + 0.5); } g.fillStyle = '#2b3d6b'; g.fillRect(x, y, w * 0.42, h * 0.55); }, 0.9);
}
// y1b: a snowy Russian city at dusk
function dome(g, x, y, r, col, stripe) {
  g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.35, y - r * 0.9, x - r * 0.25, y - r * 1.3, x, y - r * 2.1); g.bezierCurveTo(x + r * 0.25, y - r * 1.3, x + r * 1.35, y - r * 0.9, x + r, y); g.closePath(); fillStroke(g, col, INK, 3);
  if (stripe) { g.save(); g.clip(); g.strokeStyle = stripe; g.lineWidth = r * 0.22; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(x + i * r * 0.5 - r, y); g.quadraticCurveTo(x + i * r * 0.4, y - r, x + i * r * 0.2 + r * 0.3, y - r * 2.1); g.stroke(); } g.restore(); g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.35, y - r * 0.9, x - r * 0.25, y - r * 1.3, x, y - r * 2.1); g.bezierCurveTo(x + r * 0.25, y - r * 1.3, x + r * 1.35, y - r * 0.9, x + r, y); g.closePath(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
  g.strokeStyle = '#e8c46a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - r * 2.1); g.lineTo(x, y - r * 2.1 - 34); g.moveTo(x - 10, y - r * 2.1 - 24); g.lineTo(x + 10, y - r * 2.1 - 24); g.stroke();
}
function panelBlock(g, x, w, h, col, seed, top = FLOOR) {
  rr(g, x, top - h, w, h, 2); fillStroke(g, col, INK, 3);
  g.fillStyle = '#f4f8fb'; g.fillRect(x - 4, top - h - 10, w + 8, 12);
  for (let r0 = 0; r0 < Math.floor((h - 30) / 52); r0++) for (let q = 0; q < Math.floor((w - 20) / 44); q++) { const hv = hash(seed * 31 + r0 * 7 + q); g.fillStyle = hv > 0.6 ? '#ffd88a' : hv > 0.45 ? '#ffb070' : '#3a4566'; g.fillRect(x + 16 + q * 44, top - h + 20 + r0 * 52, 26, 32); }
}
function russianCity(c, t) {
  put(c, 'rucity', (g) => {
    sky(g, '#2b2a5a', '#f0946a', -400, 640);
    // far blocks
    for (let i = 0; i < 9; i++) panelBlock(g, -380 + i * 300, 220, 300 + hash(i) * 200, '#5a5f80', i, 720);
    g.fillStyle = 'rgba(40,30,80,.35)'; g.fillRect(-400, 300, W + 800, 440);
    // cathedral with onion domes
    rr(g, 1180, 380, 460, 460, 2); fillStroke(g, '#e8d6c0', INK, 4); rr(g, 1180, 380, 460, 30, 2); fillStroke(g, '#c94a3a', INK, 3);
    [[1260, 380, 50, '#3a8a5a', '#e8c46a'], [1560, 380, 50, '#2a6ad0', '#f4f4f0'], [1410, 300, 76, '#e8c46a', null], [1330, 330, 40, '#c94a3a', '#f4f4f0'], [1490, 330, 40, '#7a3aa8', '#e8c46a']].forEach(([x, y, r, col, st]) => { rr(g, x - r * 0.8, y, r * 1.6, 380 - y + 380 > 0 ? 100 : 0, 2); fillStroke(g, '#e8d6c0', INK, 3); dome(g, x, y, r, col, st); });
    rr(g, 1366, 300, 88, 120, 2); fillStroke(g, '#e8d6c0', INK, 3); dome(g, 1410, 300, 76, '#e8c46a', null);
    for (let i = 0; i < 5; i++) { rr(g, 1212 + i * 86, 470, 46, 90, 22); fillStroke(g, '#ffd88a', INK, 3); }
    rr(g, 1350, 640, 120, 200, 50); fillStroke(g, '#6a3a2a', INK, 3);
    // near blocks left
    panelBlock(g, -200, 560, 700, '#c9b9a0', 3); panelBlock(g, 420, 420, 560, '#b8c2c8', 9);
    // shops at street level with neon pictograms
    rr(g, -220, 700, 1060, 140, 2); fillStroke(g, '#4a3a4a', INK, 3);
    [[-120, '#ff5ab4', 'cup'], [180, '#5adcff', 'cross'], [500, '#ffd24a', 'star']].forEach(([x, col, ic]) => { rr(g, x, 720, 240, 110, 4); fillStroke(g, '#ffe2a0', INK, 3); glowSpot(g, x + 120, 775, 160, 'rgba(255,220,150,.5)');
      g.save(); g.translate(x + 120, 690); g.strokeStyle = col; g.lineWidth = 8; g.shadowColor = col; g.shadowBlur = 20; g.beginPath(); if (ic === 'cup') { g.rect(-20, -16, 36, 30); g.moveTo(16, -8); g.arc(22, 0, 8, -1.5, 1.5); } else if (ic === 'cross') { g.moveTo(0, -22); g.lineTo(0, 22); g.moveTo(-22, 0); g.lineTo(22, 0); } else { for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 9 : 22; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); } g.stroke(); g.restore(); });
    // snow on roofs and street
    g.fillStyle = '#f4f8fb'; g.fillRect(-400, FLOOR, W + 800, 500); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-400, FLOOR); g.lineTo(W + 400, FLOOR); g.stroke();
    g.fillStyle = '#cdd8e4'; g.fillRect(-400, FLOOR + 90, W + 800, 140); g.fillStyle = 'rgba(80,90,120,.25)'; for (let i = 0; i < 40; i++) g.fillRect(hash(i) * 2700 - 400, FLOOR + 100 + hash(i + 3) * 120, 60, 4);
    // street lamps
    [880, 1760].forEach(x => { g.fillStyle = '#2b2d31'; g.fillRect(x - 6, 420, 12, FLOOR - 420); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x - 6, 420, 12, FLOOR - 420); rr(g, x - 30, 404, 60, 22, 6); fillStroke(g, '#3a3c40', INK, 2.5); glowSpot(g, x, 430, 160, 'rgba(255,210,140,.7)'); });
  });
  snow(c, t, 140, 5, 0.85);
}
function hydraUI(c, x, y, w, h, t, L) {
  c.fillStyle = '#17121f'; c.fillRect(x, y, w, h);
  c.fillStyle = '#5b2a86'; c.fillRect(x, y, w, 130); hydra(c, x + 70, y + 72, 0.27, t, '#2a1440', '#f2c84a'); crown(c, x + 70, y + 24, 0.28, -0.1);
  T(c, 'HYDRA', x + 130, y + 68, '58px "Lilita One"', '#f2e6ff', 'left');
  rr(c, x + 20, y + 150, w - 40, 54, 27); fillStroke(c, '#2a2338', INK, 2); T(c, 'Search shops', x + 50, y + 178, '900 22px "Nunito"', '#8a7aa8', 'left');
  T(c, 'TOP SHOPS', x + 24, y + 240, '30px "Lilita One"', '#f2c84a', 'left');
  for (let i = 0; i < 4; i++) product(c, x + 20 + (i % 2) * ((w - 50) / 2 + 10), y + 270 + Math.floor(i / 2) * 200, (w - 50) / 2, 180, i + 1);
  rr(c, x + 20, y + h - 100, w - 40, 76, 14); fillStroke(c, '#7d4698', INK, 3); T(c, 'ORDER NOW', x + w / 2, y + h - 62, '34px "Lilita One"', '#fff');
}
function phone(c, x, y, w, h, scr) {
  c.save(); c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, x + 14, y + 18, w, h, 44); c.fill(); rr(c, x, y, w, h, 44); fillStroke(c, '#1d1f25', INK, 5);
  c.save(); rr(c, x + 16, y + 44, w - 32, h - 90, 18); c.clip(); scr(x + 16, y + 44, w - 32, h - 90); c.restore();
  rr(c, x + w / 2 - 50, y + 18, 100, 12, 6); c.fillStyle = '#3a3d45'; c.fill(); rr(c, x + w / 2 - 60, y + h - 30, 120, 8, 4); c.fillStyle = '#4a4d55'; c.fill(); c.restore();
}
function cityPhone(c, t, L, o) {
  russianCity(c, t);
  const w = march(L, 0, -160, 340), x = Math.min(w.x, 560), stop = w.x >= 560, raise = clamp((L - o.hydra + 1.4) / 0.6);
  P(c, WALKER, { x, y: FLOOR + 40, s: 1.45, face: 1, walk: stop ? 0 : w.walk, arms: stop ? [0.1, 0.1 + raise * 1.3] : undefined, hold: raise > 0.3 ? (g) => { g.save(); g.translate(0, 84); rr(g, -16, -28, 32, 56, 6); fillStroke(g, '#1d1f25', INK, 3); g.fillStyle = '#b48ae8'; g.fillRect(-11, -22, 22, 42); g.restore(); } : null, holdSide: 1, mood: 'neutral', glow: raise > 0.5 ? { color: 'rgba(190,140,255,.45)', side: 1 } : null }, t);
  const pp = easeOut(clamp((L - o.hydra + 0.4) / 0.5)); if (pp > 0) { c.save(); c.translate(1340, 560 + (1 - pp) * 500); c.rotate(0.04); phone(c, -230, -470, 460, 920, (sx, sy, sw, sh) => hydraUI(c, sx, sy, sw, sh, t, L)); c.restore(); }
}
// y2: the dead drop in a snowy park
const treeSprite = (seed) => cached('p45tree' + seed, 520, 640, (g) => {
  g.translate(260, 630); const r = rng(seed * 17 + 3);
  const br = (x, y, len, ang, w, d) => { const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w + 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = '#4a3a34'; g.lineWidth = w; g.stroke();
    if (w > 4) { g.strokeStyle = '#f4f8fb'; g.lineWidth = w * 0.35; g.beginPath(); g.moveTo(x + 1, y - w * 0.3); g.lineTo(x2 + 1, y2 - w * 0.3); g.stroke(); }
    if (d > 0) { br(x2, y2, len * 0.72, ang - 0.32 - r() * 0.3, w * 0.66, d - 1); br(x2, y2, len * 0.72, ang + 0.3 + r() * 0.3, w * 0.66, d - 1); if (r() > 0.5) br(x2, y2, len * 0.55, ang + (r() - 0.5) * 0.4, w * 0.6, d - 1); } };
  br(0, 0, 200, (r() - 0.5) * 0.1, 26, 5);
});
function park(c, t, o = {}) {
  sky(c, '#5a6a9a', '#d8c8d8', -400, 600);
  // apartment blocks behind the trees
  for (let i = 0; i < 9; i++) panelBlock(c, -380 + i * 400, 300, 420 + hash(i + 4) * 160, ['#b8c2c8', '#c9b9a0', '#9aa8b8'][i % 3], i + 20, 640);
  c.fillStyle = 'rgba(190,200,230,.35)'; c.fillRect(-400, -400, 4400, 1040);
  c.fillStyle = '#eef3f8'; c.fillRect(-400, 600, 4400, 900); c.strokeStyle = 'rgba(38,33,31,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 600); c.lineTo(4000, 600); c.stroke();
  [[-200, 1], [380, 2], [1260, 3], [1880, 1], [2560, 2], [3150, 3]].forEach(([x, s]) => c.drawImage(treeSprite(s), x - 260, 640 - 640 + 10, 520, 640));
  // path
  c.fillStyle = '#d4dce6'; c.beginPath(); c.moveTo(-400, 760); c.quadraticCurveTo(1400, 700, 4000, 780); c.lineTo(4000, 860); c.quadraticCurveTo(1400, 780, -400, 850); c.closePath(); c.fill();
  // benches and lamps
  [[620, 0], [2300, 1]].forEach(([x]) => { rr(c, x - 110, 690, 220, 16, 4); fillStroke(c, '#7a5638', INK, 3); rr(c, x - 110, 650, 220, 14, 4); fillStroke(c, '#7a5638', INK, 3); c.fillStyle = '#f4f8fb'; c.fillRect(x - 110, 686, 220, 6); [x - 90, x + 80].forEach(lx => { rr(c, lx, 706, 10, 60, 2); fillStroke(c, '#2b2d31', INK, 2); }); });
  [1260, 2860].forEach(x => { c.fillStyle = '#2b2d31'; c.fillRect(x - 6, 300, 12, 460); rr(c, x - 28, 286, 56, 22, 6); fillStroke(c, '#3a3c40', INK, 2.5); glowSpot(c, x, 310, 150, 'rgba(255,210,140,.6)'); });
  // blue postbox
  c.save(); c.translate(200, 840); rr(c, -6, -170, 12, 170, 3); fillStroke(c, '#2b2d31', INK, 2); rr(c, -70, -320, 140, 160, 10); fillStroke(c, '#2a62b0', INK, 4); rr(c, -46, -280, 92, 14, 4); fillStroke(c, '#16305a', INK, 2); T(c, 'POST', 0, -220, '36px "Lilita One"', '#fff'); c.fillStyle = '#f4f8fb'; rr(c, -72, -326, 144, 16, 8); c.fill(); c.restore();
  // stones and a bin (dead-drop spots)
  const stone = (x, lift = 0) => { c.save(); c.translate(x, 840 - lift); c.beginPath(); c.moveTo(-80, 0); c.quadraticCurveTo(-86, -60, -20, -70); c.quadraticCurveTo(60, -78, 84, -20); c.quadraticCurveTo(90, 0, 80, 0); c.closePath(); fillStroke(c, '#8a8c90', INK, 4); c.fillStyle = '#f4f8fb'; c.beginPath(); c.ellipse(0, -64, 50, 12, -0.1, 0, 7); c.fill(); c.restore(); };
  stone(1700, o.lift || 0);
  c.save(); c.translate(2120, 840); rr(c, -60, -170, 120, 170, 8); fillStroke(c, '#3a6a4a', INK, 4); rr(c, -68, -186, 136, 22, 6); fillStroke(c, '#2a5a3a', INK, 3); c.fillStyle = '#f4f8fb'; rr(c, -66, -192, 132, 10, 5); c.fill(); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30 + i * 30, -150); c.lineTo(-30 + i * 30, -20); c.stroke(); } c.restore();
  // snow mound for the first drop
  c.fillStyle = '#e2eaf2'; c.beginPath(); c.ellipse(980, 860, 130, 36, 0, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(38,33,31,.5)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#eef3f8'; c.fillRect(-400, 860, 4400, 600);
  c.fillStyle = 'rgba(120,140,170,.25)'; for (let i = 0; i < 30; i++) { const x = 300 + i * 70, y = 880 + Math.sin(i) * 20; c.beginPath(); c.ellipse(x, y, 10, 5, 0.3, 0, 7); c.fill(); }
}
function bundle(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rr(c, -26, -18, 52, 36, 10); fillStroke(c, '#26282e', INK, 3); c.strokeStyle = '#d0302a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.moveTo(0, -18); c.lineTo(0, 18); c.stroke(); c.restore(); }
function deadDrop1(c, t, L, o) {
  park(c, t);
  const xp = clamp((L - o.post) / 0.3); if (xp > 0) cross(c, 200, 600, 1.2 * easeOut(xp));
  const w = clamp((L - 0.3) / 1.6), x = lerp(-150, 840, ease(w)), mv = w > 0 && w < 1;
  const crouch = easeInOut(clamp((L - o.buried + 0.5) / 0.4)), dig = L > o.buried - 0.1 ? Math.abs(Math.sin((L - o.buried) * 7)) * 0.3 : 0;
  P(c, COURIER, { x, y: FLOOR + 40 + crouch * 90, s: 1.35, face: mv ? 1 : 1, walk: mv ? w * 6 : 0, arms: mv ? undefined : [0.2 + crouch * 0.5 + dig, 0.2 + crouch * 0.6 + dig], mood: 'neutral' }, t);
  // the package going into the snow
  const pk = clamp((L - o.buried) / 0.7); if (crouch > 0.5) bundle(c, 990, lerp(790, 850, pk), 1.2, 0.2);
  c.fillStyle = '#e2eaf2'; c.beginPath(); c.ellipse(980, 870, 160, 50, 0, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(38,33,31,.45)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#eef3f8'; c.fillRect(-400, 870, W + 800, 400);
  snow(c, t, 110, 7, 0.9);
}
function deadDrop2(c, t, L, o) {
  // courier tucks one under a stone, another behind the bin, then photographs the spot
  const lift = L > o.stones - 0.6 && L < o.stones + 0.7 ? 14 : 0;
  park(c, t, { lift });
  const w1 = clamp(L / 1.0), wb0 = Math.max(o.stones + 0.3, 1.2), wb1 = Math.max(wb0 + 0.5, o.bins - 0.2), w2 = clamp((L - wb0) / (wb1 - wb0));
  let x = w2 > 0 ? lerp(1560, 1830, ease(w2)) : lerp(1360, 1560, ease(w1)); const mv = (w1 > 0 && w1 < 1) || (w2 > 0 && w2 < 1);
  const atStone = !mv && w2 <= 0 && L > 1.0, atBin = w2 >= 1 && L < o.bins + 0.1, snap = L > o.bins + 0.1;
  const arms = mv ? undefined : atStone ? [1.0 + Math.sin(L * 6) * 0.08, 1.05] : atBin ? [0.9, 1.0] : snap ? [0.1, 1.8] : [0.1, 0.1];
  P(c, COURIER, { x, y: FLOOR + 40 + (atStone ? 80 : 0), s: 1.35, face: 1, walk: mv ? L * 2.6 : 0, arms, hold: snap ? (g) => { g.save(); g.translate(0, 84); rr(g, -18, -30, 36, 60, 6); fillStroke(g, '#1d1f25', INK, 3); g.restore(); } : null, holdSide: 1, mood: 'neutral' }, t);
  if (atStone) bundle(c, 1700, 840, 1.1, 0.1);
  if (L > o.bins - 0.2) { c.save(); c.globalAlpha = snap ? 0.5 : 1; bundle(c, 2050, 820, 1.1, -0.1); c.restore(); }
  c.fillStyle = '#eef3f8'; c.fillRect(-400, 870, 4400, 400);
  snow(c, t, 110, 7, 0.9);
  flash(c, L - o.bins - 0.25, 0.7);
}
function gpsMessage(c, t, L, o) {
  park(c, t); c.fillStyle = 'rgba(20,24,40,.6)'; c.fillRect(-400, -400, 4400, 2000);
  // a gloved hand holding the phone
  c.save(); c.translate(960, 560); rr(c, -120, 330, 240, 400, 60); fillStroke(c, '#2f4a5a', INK, 4);
  phone(c, -260, -500, 520, 980, (x, y, w, h) => {
    c.fillStyle = '#eef0f4'; c.fillRect(x, y, w, h); c.fillStyle = '#5b2a86'; c.fillRect(x, y, w, 96); T(c, 'ORDER READY', x + w / 2, y + 50, '40px "Lilita One"', '#fff');
    const b1 = easeOut(clamp((L - o.photo + 0.3) / 0.4)); if (b1 > 0) { c.save(); c.globalAlpha = b1; c.translate(0, (1 - b1) * 40); rr(c, x + 30, y + 130, w - 100, 380, 18); fillStroke(c, '#ffffff', INK, 3);
      c.save(); rr(c, x + 46, y + 146, w - 132, 300, 10); c.clip(); c.fillStyle = '#cfd8e2'; c.fillRect(x + 46, y + 146, w - 132, 300); c.fillStyle = '#eef3f8'; c.fillRect(x + 46, y + 340, w - 132, 120);
        c.beginPath(); c.moveTo(x + 120, y + 380); c.quadraticCurveTo(x + 120, y + 300, x + 200, y + 296); c.quadraticCurveTo(x + 300, y + 290, x + 320, y + 370); c.lineTo(x + 320, y + 380); c.closePath(); fillStroke(c, '#8a8c90', INK, 3); c.restore();
      c.strokeStyle = '#d0302a'; c.lineWidth = 6; c.beginPath(); c.ellipse(x + 220, y + 386, 120, 44, 0, 0, 7); c.stroke(); T(c, 'photo', x + 60, y + 480, '900 22px "Nunito"', '#6a6a7a', 'left'); c.restore(); }
    const b2 = easeOut(clamp((L - o.gps + 0.2) / 0.4)); if (b2 > 0) { c.save(); c.globalAlpha = b2; c.translate(0, (1 - b2) * 40); rr(c, x + 30, y + 540, w - 60, 200, 18); fillStroke(c, '#ffffff', INK, 3);
      c.save(); rr(c, x + 46, y + 556, 160, 168, 10); c.clip(); c.fillStyle = '#d8e8c8'; c.fillRect(x + 46, y + 556, 160, 168); c.strokeStyle = '#f4f4f0'; c.lineWidth = 10; c.beginPath(); c.moveTo(x + 46, y + 610); c.lineTo(x + 206, y + 680); c.moveTo(x + 120, y + 556); c.lineTo(x + 100, y + 724); c.stroke(); c.restore();
      c.save(); c.translate(x + 126, y + 640); c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-30, -10, -24, -40, 0, -40); c.bezierCurveTo(24, -40, 30, -10, 0, 26); fillStroke(c, '#d0302a', INK, 3); c.beginPath(); c.arc(0, -18, 8, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore();
      T(c, 'GPS', x + 230, y + 590, '30px "Lilita One"', '#5b2a86', 'left'); T(c, '55.7512,', x + 230, y + 640, '900 34px "Nunito"', INK, 'left'); T(c, '37.6184', x + 230, y + 688, '900 34px "Nunito"', INK, 'left'); c.restore(); }
  }); c.restore();
  snow(c, t, 60, 9, 0.6);
}
function digUp(c, t, L, o) {
  park(c, t);
  const pull = easeOut(clamp((L - o.up + 0.5) / 0.6)), dig = pull > 0 ? 0 : Math.abs(Math.sin(L * 6)) * 0.35;
  P(c, BUYER, { x: 1560, y: FLOOR + 40 + 80 * (1 - pull), s: 1.4, face: 1, arms: pull > 0 ? [0.3, 0.6 + pull * 1.4] : [1.0 + dig, 1.0 + (0.35 - dig)], mood: pull > 0 ? 'smug' : 'neutral' }, t);
  if (pull > 0) { const [hx, hy] = hand(1560, FLOOR + 40 + 80 * (1 - pull), 1.4, 1, [0.3, 0.6 + pull * 1.4], 1); bundle(c, hx, hy, 1.2, 0.2); } else bundle(c, 1700, 846, 1.1, 0.1);
  c.fillStyle = '#eef3f8'; c.fillRect(-400, 870, 4400, 400);
  // snow kicked up
  if (pull <= 0) for (let i = 0; i < 6; i++) { const q = ((L * 1.6 + i / 6) % 1); c.fillStyle = `rgba(255,255,255,${1 - q})`; c.beginPath(); c.arc(1680 + Math.sin(i * 2) * 60 * q, 840 - q * 90 - Math.sin(q * 3) * 30, 6, 0, 7); c.fill(); }
  snow(c, t, 110, 11, 0.9);
}
// y3a: Hydra's economy as a busy little street
function stall(c, x, y, w, col, i, t) {
  rr(c, x, y - 230, w, 230, 4); fillStroke(c, '#3a2f4a', INK, 3);
  c.save(); c.beginPath(); c.moveTo(x - 10, y - 230); c.lineTo(x + w + 10, y - 230); c.lineTo(x + w + 4, y - 180); c.lineTo(x - 4, y - 180); c.closePath(); c.clip(); for (let j = 0; j < 10; j++) { c.fillStyle = j % 2 ? '#f4efe2' : col; c.fillRect(x - 10 + j * (w + 20) / 10, y - 240, (w + 20) / 10 + 1, 70); } c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 10, y - 230); c.lineTo(x + w + 10, y - 230); c.lineTo(x + w + 4, y - 180); c.lineTo(x - 4, y - 180); c.closePath(); c.stroke();
  rr(c, x + 14, y - 168, w - 28, 120, 4); fillStroke(c, '#ffe2a0', INK, 2.5); glowSpot(c, x + w / 2, y - 110, w * 0.7, 'rgba(255,214,150,.35)');
  product(c, x + 24, y - 160, w - 48, 104, i);
  T(c, 'SHOP ' + (100 + i * 37), x + w / 2, y - 24, '24px "Lilita One"', '#f2e6ff');
}
function economy(c, t, L, o) {
  sky(c, '#1d1430', '#4a2a6a', -400, 700);
  // a skyline of shops in the far distance (thousands)
  for (let r0 = 0; r0 < 3; r0++) for (let i = 0; i < 30; i++) { const x = -400 + i * 96 + r0 * 30, y = 360 + r0 * 70; rr(c, x, y - 60, 80, 60, 3); fillStroke(c, ['#5a3f7a', '#4a3a6a', '#6a4a8a'][(i + r0) % 3], 'rgba(38,33,31,.6)', 2); c.fillStyle = hash(i * 3 + r0) > 0.4 ? '#ffd88a' : '#8a6ab8'; c.fillRect(x + 14, y - 44, 52, 24); }
  c.fillStyle = 'rgba(40,20,70,.35)'; c.fillRect(-400, 260, W + 800, 300);
  const n = 8; for (let i = 0; i < n; i++) { const p = easeOut(clamp((L - o.sellers + 0.6 - i * 0.12) / 0.4)); if (p <= 0) continue; c.save(); c.translate(0, (1 - p) * 40); c.globalAlpha = clamp(p * 2); stall(c, -150 + i * 280, 740, 240, ['#c7342a', '#2a6ad0', '#3fae5e', '#f2a13a'][i % 4], i, t); c.restore(); }
  c.fillStyle = '#2a2236'; c.fillRect(-400, 740, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 740); c.lineTo(W + 400, 740); c.stroke();
  c.fillStyle = '#3a304a'; c.fillRect(-400, 860, W + 800, 30);
  // couriers on foot with parcels
  for (let i = 0; i < 3; i++) { const m = march(L, 0.5, -220 - i * 420, 300); const x = m.x; if (x < -300 || x > 2300) continue; P(c, { ...COURIER, id: 791 + i * 50, capColor: ['#2a3a5a', '#5a2a2a', '#2a5a3a'][i], name: 'Courier' + i }, { x, y: 1000, s: 1.15, face: 1, walk: m.walk, arms: [1.1, 1.1], mood: 'neutral' }, t); bundle(c, x + 50, 1000 - 132, 1.4, 0); }
  tag(c, 'THOUSANDS OF SELLERS', 960, 170, L - o.sellers, '#f2c84a', 50, -0.02);
}
// y3b: a cash-out booth: bitcoin in, roubles out
function cashBooth(c, t, L, o) {
  room(c, t, { wall: '#3a2f4a', wall2: '#2a2236', floor: '#2a2523', trim: '#4a3f5a', wainscot: 660 });
  // booth
  rr(c, 520, 160, 880, 700, 12); fillStroke(c, '#6a4a8a', INK, 5); rr(c, 560, 120, 800, 110, 12); fillStroke(c, '#f2c84a', INK, 4); T(c, 'EXCHANGE', 960, 176, '72px "Lilita One"', '#3a1f4a');
  rr(c, 600, 260, 720, 360, 10); fillStroke(c, '#ffe9c0', INK, 4); glowSpot(c, 960, 420, 420, 'rgba(255,220,150,.35)');
  P(c, CASHIER, { x: 860, y: 800, s: 1.3, face: 1, arms: [0.1, L > o.cash - 0.5 ? 1.3 : 0.2 + Math.sin(t) * 0.04], mood: 'smug' }, t);
  // rate board
  rr(c, 1090, 290, 200, 140, 8); fillStroke(c, '#1e1a28', INK, 3); btc(c, 1140, 340, 26); T(c, '→', 1190, 340, '40px "Lilita One"', '#f2e6ff'); T(c, 'RUB', 1250, 342, '32px "Lilita One"', '#7fe0a0'); T(c, 'CASH OUT', 1190, 398, '26px "Lilita One"', '#f2c84a');
  // counter in front
  rr(c, 560, 600, 800, 40, 6); fillStroke(c, '#4a3a5a', INK, 4); rr(c, 580, 640, 760, 220, 4); fillStroke(c, '#5a4a6a', INK, 4);
  // customer at the window
  const sl = clamp((L - o.btc + 0.6) / 0.5);
  P(c, BUYER, { x: 1600, y: FLOOR + 20, s: 1.35, face: -1, arms: [0.1 + sl * 1.3 * (1 - clamp((L - o.btc - 0.4) / 0.4)), L > o.cash ? 1.2 : 0.1], mood: L > o.cash ? 'smug' : 'neutral' }, t);
  const bp = clamp((L - o.btc) / 0.6); if (L > o.btc - 0.6) btc(c, lerp(1420, 1100, ease(bp)), 590 - Math.sin(bp * Math.PI) * 60, 34);
  // roubles slide out
  const cp = clamp((L - o.cash) / 0.6); if (cp > 0) for (let i = 0; i < 3; i++) { c.save(); c.translate(lerp(900, 1320, ease(cp)) - i * 18, 590 - i * 8); c.rotate(-0.06 + i * 0.04); rr(c, -70, -30, 140, 60, 4); fillStroke(c, ['#e8925a', '#7ac0a0', '#e8925a'][i], INK, 3); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-34, 0, 18, 0, 7); c.fill(); T(c, '5000', 26, 2, '24px "Lilita One"', INK); c.restore(); }
}
// y4a: an analyst shows the pie
function pieShot(c, t, L, o) {
  room(c, t, { wall: '#2b3240', wall2: '#222833', floor: '#2b2623', trim: '#3a4252', wainscot: 700 });
  rr(c, 600, 90, 1220, 680, 12); fillStroke(c, '#16181f', INK, 5); rr(c, 620, 110, 1180, 640, 6); fillStroke(c, '#f4f1ea', INK, 3);
  T(c, 'DARK WEB MARKET MONEY, 2021', 1210, 160, '44px "Lilita One"', INK);
  const cx = 1060, cy = 470, R = 230, p = easeInOut(clamp((L - o.took) / Math.max(0.6, o.percent - o.took))) * 0.8;
  c.beginPath(); c.arc(cx, cy, R, 0, 7); fillStroke(c, '#c9c4b8', INK, 5);
  if (p > 0) { c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R + 6, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); c.closePath(); fillStroke(c, '#7d4698', INK, 5); }
  hydra(c, cx - 40, cy + 20, 0.5, t, 'rgba(40,16,60,.55)', 'rgba(242,200,74,.8)');
  // legend
  rr(c, 1360, 330, 40, 40, 6); fillStroke(c, '#7d4698', INK, 3); T(c, 'HYDRA', 1420, 352, '48px "Lilita One"', '#5b2a86', 'left');
  rr(c, 1360, 420, 40, 40, 6); fillStroke(c, '#c9c4b8', INK, 3); T(c, 'REST OF WORLD', 1420, 442, '38px "Lilita One"', '#6a6460', 'left');
  if (L > o.eighty) textOutlined(c, Math.round(p / 0.8 * 80) + '%', 1560, 580, { size: 120, fill: '#c9a2ff', lw: 12 });
  const pt = L > o.eighty - 0.4;
  P(c, ANALYST, { x: 330, y: FLOOR + 20, s: 1.4, face: 1, arms: [0.1, pt ? 1.9 + Math.sin(t * 2) * 0.04 : 0.2], mood: 'neutral' }, t);
}
// y4b: Hydra's share on the world map
function worldShare(c, t, L, o) {
  const v = { lon: 20, lat: 30, span: 300 }, Pj = proj(v);
  mapInsert(c, t, { view: v, vivid: true, local: L, highlight: { Russia: '#a678c8' } });
  const others = [[-98, 39], [-3, 53], [10, 51], [5, 52], [2, 47], [-58, -23], [134, -25], [-75, 45], [15, 60], [-100, 20], [24, 38]];
  others.forEach((p, i) => { const q = pop(clamp((L - o.anywhere + 0.6 - i * 0.08) / 0.35)); if (q <= 0) return; const [x, y] = Pj(p); c.beginPath(); c.arc(x, y, 24 * q, 0, 7); fillStroke(c, '#f2a13a', INK, 3); });
  const hp = pop(clamp((L - 0.3) / 0.5)); const [hx, hy] = Pj([60, 58]);
  c.save(); c.translate(hx, hy); c.scale(hp, hp); c.beginPath(); c.arc(0, 0, 190, 0, 7); c.fillStyle = 'rgba(91,42,134,.9)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); hydra(c, 0, -10, 0.55, t, '#2a1440', '#f2c84a'); T(c, 'HYDRA', 0, 110, '58px "Lilita One"', '#fff'); c.restore();
  if (L > o.anywhere) textOutlined(c, 'EVERY OTHER MARKET', 560, 880, { size: 52, fill: '#f2a13a', lw: 9 });
}
// y4c: billions pouring into the Hydra vault
function vault(c, t, L, o) {
  bg(c, '#1d1430'); glowSpot(c, 960, 700, 800, 'rgba(160,100,230,.25)');
  const p = easeOut(clamp((L - o.five + 0.6) / Math.max(0.8, o.dollars - o.five + 0.6)));
  for (let i = 0; i < 26; i++) { const q = ((L * 0.7 + hash(i)) % 1), x = 700 + hash(i * 3) * 520, y = lerp(470, 770, q); c.save(); c.globalAlpha = clamp(q / 0.15); btc(c, x + Math.sin(q * 6 + i) * 20, y, 26 + hash(i * 5) * 10); c.restore(); }
  c.save(); c.translate(960, 900); rr(c, -340, -200, 680, 300, 20); fillStroke(c, '#5b2a86', INK, 6); rr(c, -300, -240, 600, 60, 14); fillStroke(c, '#7d4698', INK, 5); c.fillStyle = '#16101f'; rr(c, -280, -232, 560, 40, 10); c.fill();
  hydra(c, -170, -60, 0.45, t, '#2a1440', '#f2c84a'); T(c, 'HYDRA', 90, -80, '80px "Lilita One"', '#f2e6ff'); c.restore();
  const v = Math.round(5e9 * p / 1e7) * 1e7;
  textOutlined(c, '$' + v.toLocaleString('en-US'), 960, 360, { size: 132, fill: YEL, lw: 14 });
  textOutlined(c, 'IN CRYPTO, INTO HYDRA', 960, 210, { size: 54, fill: '#f6efdd', lw: 9 });
}
// y5: the wall the West could not cross
function border(c, t, L, o) {
  sky(c, '#8fa8c8', '#e8eef4', -400, FLOOR);
  // Russian side: onion domes and blocks far right
  panelBlock(c, 1300, 260, 380, '#b8c2c8', 41, 760); panelBlock(c, 1900, 260, 460, '#c9b9a0', 42, 760); rr(c, 1640, 520, 160, 240, 2); fillStroke(c, '#e8d6c0', INK, 3); dome(c, 1720, 520, 60, '#3a8a5a', '#e8c46a');
  // West side: offices far left
  for (let i = 0; i < 3; i++) { rr(c, -300 + i * 300, 360 + i * 40, 220, 400, 2); fillStroke(c, ['#a8b8c8', '#c8c0b0', '#98a8b8'][i], INK, 3); for (let r0 = 0; r0 < 6; r0++) for (let q = 0; q < 4; q++) { c.fillStyle = '#5a7a9a'; c.fillRect(-280 + i * 300 + q * 52, 380 + i * 40 + r0 * 60, 34, 40); } }
  c.fillStyle = '#eef3f8'; c.fillRect(-400, 760, W + 800, 600);
  c.fillStyle = '#e2eaf2'; c.fillRect(-400, FLOOR, W + 800, 600); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  // the wall
  rr(c, 1000, 160, 120, FLOOR - 160 + 10, 4); fillStroke(c, '#8a8c86', INK, 5); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 3; for (let y = 220; y < FLOOR; y += 80) { c.beginPath(); c.moveTo(1000, y); c.lineTo(1120, y); c.stroke(); }
  c.strokeStyle = '#4a4e52'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(1000 + i * 15, 150, 14, 0, 7); c.stroke(); }
  poleFlag(c, 1250, FLOOR, 440, t, (g, x, y, w, h) => ruFlag(g, x, y, w, h), 1);
  poleFlag(c, 200, FLOOR, 440, t, (g, x, y, w, h) => { g.fillStyle = '#2b3d8a'; g.fillRect(x, y, w, h); g.fillStyle = '#f2c230'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.arc(x + w / 2 + Math.cos(a) * 30, y + h / 2 + Math.sin(a) * 30, 5, 0, 7); g.fill(); } }, 0.9);
  // signs on the wall
  const s1 = clamp((L - o.russian + 0.3) / 0.3); if (s1 > 0) { c.save(); c.translate(1060, 320); c.scale(pop(s1), pop(s1)); rr(c, -190, -70, 380, 140, 10); fillStroke(c, '#f4efe2', INK, 4); T(c, 'HYDRA', 0, -32, '40px "Lilita One"', '#5b2a86'); T(c, 'RUSSIAN SPEAKERS ONLY', 0, 24, '30px "Lilita One"', INK); c.restore(); }
  stamp(c, 'NO EXTRADITION', 1170, 560, L - o.hand, -0.08, '#c7342a', 48);
  // Western agents at the wall
  const push = L > o.touch - 0.3 && L < o.touch + 1.6;
  const a1 = march(L, 0, 300, 240), x1 = Math.min(a1.x, 840);
  P(c, AGENT(1), { x: x1, y: FLOOR + 20, s: 1.35, face: L > o.west ? 0 : 1, walk: a1.x < 840 ? a1.walk : 0, arms: L > o.west ? [2.6, 2.6] : push ? [1.5, 1.6] : [0.1, 0.1], mood: L > o.west ? 'angry' : 'worried' }, t);
  const a2 = march(L, 0.3, 0, 220), x2 = Math.min(a2.x, 560);
  P(c, AGENT(3), { x: x2, y: FLOOR + 20, s: 1.35, face: L > o.hand ? 0 : 1, walk: a2.x < 560 ? a2.walk : 0, arms: [0.1, 0.12], mood: 'worried' }, t);
  // Russian guard on the other side, arms folded
  P(c, RUGUARD, { x: 1480, y: FLOOR + 20, s: 1.35, face: -1, ...I(t, 5, -1), mood: 'smug' }, t);
}
// y6a: German investigators, a map on a big screen
function bkaOffice(c, t, L, o) {
  room(c, t, { wall: '#d8dde2', wall2: '#7a8a9a', trim: '#9aa8b8', floor: '#4a4a52', wainscot: 640, tiles: true,
    items: (g) => { windowFrame(g, 80, 160, 300, 300, t, { day: true }); cabinet(g, 1680, 640, 130, 240); plant(g, 1600, 640, 0.9); } });
  // the big screen with a map
  rr(c, 520, 90, 1000, 560, 12); fillStroke(c, '#202428', INK, 6);
  c.save(); c.beginPath(); c.rect(536, 106, 968, 528); c.clip(); c.translate(536, 106); c.scale(968 / W, 528 / H);
  const v = { lon: 25, lat: 53, span: 50 }, Pj = proj(v);
  mapInsert(c, t, { view: v, vivid: true, local: L, highlight: { Russia: '#a678c8', Germany: L > o.russia ? '#f2c86b' : undefined } });
  const [mx, my] = Pj([37.6, 55.75]); c.beginPath(); c.arc(mx, my, 26, 0, 7); fillStroke(c, '#7d4698', INK, 5); textOutlined(c, 'HYDRA?', mx, my - 70, { size: 70, fill: '#f2e6ff', lw: 10 });
  if (L > o.werent) cross(c, mx, my, 1.6 * easeOut(clamp((L - o.werent) / 0.3)));
  if (L > o.russia + 0.2) { const [gx, gy] = Pj([10.3, 51]); const q = easeOut(clamp((L - o.russia - 0.2) / 0.8)); c.strokeStyle = '#d0302a'; c.lineWidth = 10; c.setLineDash([26, 16]); c.beginPath(); c.moveTo(mx, my); c.lineTo(lerp(mx, gx, q), lerp(my, gy, q)); c.stroke(); c.setLineDash([]); if (q >= 1) { c.beginPath(); c.arc(gx, gy, 28, 0, 7); fillStroke(c, RED, INK, 5); } }
  c.restore();
  const shock = L > o.disc - 0.1;
  P(c, BKA(0), { x: 330, y: FLOOR + 20, s: 1.4, face: 1, arms: shock ? [0.2, 1.9] : [0.1, 0.12], mood: shock ? 'shock' : 'neutral' }, t);
  P(c, BKA(2), { x: 1680, y: FLOOR + 20, s: 1.4, face: -1, arms: [0.9 + Math.sin(t * 7) * 0.05, 0.95], mood: 'neutral', glow: { color: 'rgba(150,210,255,.4)', side: -1 } }, t);
  tableSide(c, 1440, 460, 700, '#7a6a5a'); rr(c, 1500, 610, 150, 90, 6); fillStroke(c, '#2b3038', INK, 3); c.fillStyle = '#8fd6e8'; c.fillRect(1510, 620, 130, 70);
}
// y6b / y7a: a data centre in Germany, one rack is Hydra's
function dataCentre(c, t, L, o = {}) {
  c.fillStyle = '#e8eef4'; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  c.fillStyle = '#d0d8e2'; c.fillRect(-400, 80, W + 800, 30); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-400, 80, W + 800, 30);
  for (let x = -200; x < W + 400; x += 360) { rr(c, x, 60, 220, 16, 4); fillStroke(c, '#ffffff', INK, 2); glowSpot(c, x + 110, 140, 240, 'rgba(220,240,255,.5)'); }
  rr(c, -400, 128, W + 800, 22, 3); fillStroke(c, '#f2c230', INK, 3);
  const xs = [-120, 140, 400, 660, 1180, 1440, 1700, 1960];
  xs.forEach((x, i) => rack(c, x, FLOOR, 220, 620, t, 120 + i));
  // Hydra's rack in the middle
  const off = o.off || 0, hx = 920;
  rack(c, hx, FLOOR, 220, 620, t, 199, { off, glow: `rgba(170,90,255,${0.35 * (1 - off) * (o.reveal ?? 1)})` });
  c.save(); c.globalAlpha = o.reveal ?? 1; rr(c, hx + 20, FLOOR - 600, 180, 60, 6); fillStroke(c, '#5b2a86', INK, 3); T(c, 'HYDRA', hx + 110, FLOOR - 568, '40px "Lilita One"', off > 0.6 ? '#8a7aa8' : '#f2e6ff'); c.restore();
  c.fillStyle = '#c8d0d8'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let x = -400; x < W + 400; x += 100) { c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x - 60, H + 200); c.stroke(); } for (let y = FLOOR + 50; y < H + 200; y += 60) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
  if (off > 0) { c.fillStyle = `rgba(10,14,30,${0.25 * off})`; c.fillRect(-400, -400, W + 800, H + 800); }
  return hx;
}
function discovery(c, t, L, o) {
  const rv = clamp((L - o.germany + 0.4) / 0.4);
  dataCentre(c, t, L, { reveal: rv });
  const w = march(L, 0.1, 80, 160), x = Math.min(w.x, 560);
  P(c, BKA(0), { x, y: FLOOR + 30, s: 1.35, face: L > o.germany - 0.4 ? (rv > 0.5 ? 1 : 0) : 1, walk: w.x < 560 ? w.walk : 0, arms: w.x < 560 ? undefined : [0.1, rv > 0 ? 1.8 : 0.15], mood: rv > 0 ? 'shock' : 'neutral' }, t);
  P(c, BKA(1), { x: 1600, y: FLOOR + 30, s: 1.35, face: -1, ...I(t, 7, -1), mood: rv > 0 ? 'smug' : 'neutral' }, t);
  if (rv > 0) glowSpot(c, 1030, 500, 360, `rgba(190,120,255,${0.35 * rv})`);
}
function pullPlug(c, t, L, o) {
  const pk = clamp((L - o.sw + 0.1) / 0.35), off = clamp((L - o.sw - 0.1) / 1.6);
  dataCentre(c, t, L, { off });
  // cable from the rack to the officer's hand
  const sx = 1150, sy = 620; rr(c, sx - 10, sy - 30, 30, 60, 6); fillStroke(c, '#2a2e34', INK, 3);
  const arms = [0.1, 1.35 - pk * 0.25];
  const ox = 1330 + 110 * ease(pk); const [hx, hy] = hand(ox, FLOOR + 30, 1.35, -1, arms, 1);
  const px = lerp(sx + 30, hx, ease(pk)), py = lerp(sy, hy, ease(pk));
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.moveTo(1150, FLOOR); c.quadraticCurveTo(1190, 760, px, py); c.stroke(); c.strokeStyle = '#2b2f36'; c.lineWidth = 10; c.stroke();
  P(c, GERMAN(4), { x: ox, y: FLOOR + 30, s: 1.35, face: -1, arms, mood: pk > 0.5 ? 'smug' : 'angry' }, t);
  rr(c, px - 18, py - 16, 40, 32, 6); fillStroke(c, '#1e2024', INK, 3);
  if (pk > 0 && pk < 1) flash(c, L - o.sw, 0.4);
  if (L > o.sw && L < o.sw + 0.6) { const q = (L - o.sw) / 0.6; c.strokeStyle = `rgba(255,230,120,${1 - q})`; c.lineWidth = 5; for (let i = 0; i < 7; i++) { const a = i * 0.9; c.beginPath(); c.moveTo(sx + Math.cos(a) * 30, sy + Math.sin(a) * 30); c.lineTo(sx + Math.cos(a) * (40 + q * 60), sy + Math.sin(a) * (40 + q * 60)); c.stroke(); } }
  P(c, BKA(2), { x: 520, y: FLOOR + 30, s: 1.35, face: 1, ...I(t, 8, 1), mood: 'neutral' }, t);
}
// y7b: the seized bitcoin streams into a police wallet
function policeWallet(c, t, L, o) {
  room(c, t, { wall: '#2b3240', wall2: '#222833', floor: '#2b2623', trim: '#3a4252', wainscot: 700 });
  // Hydra's vault (left) and the police wallet (right)
  c.save(); c.translate(380, 620); rr(c, -200, -220, 400, 380, 16); fillStroke(c, '#5b2a86', INK, 5); c.beginPath(); c.arc(0, -40, 110, 0, 7); fillStroke(c, '#3a1f4a', INK, 4); hydra(c, 0, -30, 0.32, t, '#2a1440', '#f2c84a'); T(c, 'HYDRA', 0, 120, '50px "Lilita One"', '#f2e6ff'); c.restore();
  c.save(); c.translate(1540, 560); rr(c, -230, -300, 460, 480, 18); fillStroke(c, '#1d4e89', INK, 5); rr(c, -200, -270, 400, 120, 10); fillStroke(c, '#f4f4f0', INK, 3); T(c, 'POLICE WALLET', 0, -210, '42px "Lilita One"', '#1d4e89');
  const v = Math.round(23e6 * easeOut(clamp((L - o.seized + 0.4) / Math.max(1, o.euros - o.seized + 0.6))) / 1e4) * 1e4;
  T(c, '€' + v.toLocaleString('en-US'), 0, -40, '54px "Lilita One"', '#f2e6ff'); c.beginPath(); c.arc(0, 90, 50, 0, 7); fillStroke(c, '#2a62b0', INK, 4); T(c, '★', 0, 92, '56px "Lilita One"', '#f2c230'); c.restore();
  // stream of coins
  for (let i = 0; i < 14; i++) { const q = ((L * 0.9 + i / 14) % 1); if (L < o.seized - 0.6 + q * 0) continue; const x = lerp(520, 1330, q), y = 520 - Math.sin(q * Math.PI) * 300; btc(c, x, y, 30); }
  P(c, GERMAN(5), { x: 1100, y: FLOOR + 30, s: 1.3, face: 1, arms: [0.1, 0.2 + Math.sin(t) * 0.04], mood: 'smug' }, t);
}

// ---------- PART V: courts and the wall ----------
function moscowCourt(c, t, L, o) {
  room(c, t, { wall: '#b8ccc4', wall2: '#6b4a32', trim: '#8a6a48', floor: '#4a3426', wainscot: 520, stripes: true,
    items: (g) => { wallClock(g, 360, 220, 46, t, 3); frameArt(g, 900, 110, 120, 120, 'seal'); } });
  rr(c, 620, 470, 680, 70, 4); fillStroke(c, '#5a3d29', INK, 3.5);
  judge(c, t, L, [o.sent, o.sent + 1.4], { x: 960 });
  rr(c, 600, 540, 720, 300, 4); fillStroke(c, '#6b4a32', INK, 3.5); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; [640, 880, 1120].forEach(x => { rr(c, x, 570, 200, 240, 4); c.stroke(); });
  P(c, RUGUARD, { x: 260, y: FLOOR + 30, s: 1.3, face: 1, ...I(t, 6, 1), mood: 'neutral' }, t);
  cage(c, t, 1360, 1880, 230, { who: MOISEYEV, x: 1620, s: 1.3, mood: L > o.sent ? 'sad' : 'worried' });
}
function cage(c, t, x0, x1, top, o) {
  rr(c, x0, top, x1 - x0, FLOOR + 30 - top, 4); c.fillStyle = 'rgba(30,30,30,.08)'; c.fill();
  P(c, o.who, { x: o.x, y: FLOOR + 30, s: o.s, face: o.face ?? 0, arms: [0.06, 0.06], mood: o.mood }, t);
  const gap = (o.s || 1) * 150, hx = o.x;
  c.strokeStyle = INK; c.lineWidth = 3;
  for (let x = x0; x <= x1; x += 64) { if (Math.abs(x - hx) < gap * 0.62) continue; rr(c, x - 7, top, 14, FLOOR + 30 - top, 5); fillStroke(c, '#c8ccd2', INK, 2.5); }
  [top, top + 30, (top + FLOOR) / 2 + 160, FLOOR + 10].forEach(y => { rr(c, x0 - 10, y - 9, x1 - x0 + 20, 18, 4); fillStroke(c, '#b8bcc4', INK, 2.5); });
}
function cageClose(c, t, L, o) {
  room(c, t, { wall: '#b8ccc4', wall2: '#6b4a32', trim: '#8a6a48', floor: '#4a3426', wainscot: 600, stripes: true });
  glowSpot(c, 960, 400, 700, 'rgba(255,240,210,.2)');
  cage(c, t, 520, 1500, 100, { who: MOISEYEV, x: 960, s: 1.7, mood: L > o.life ? 'sad' : 'worried' });
  stamp(c, 'LIFE', 1480, 640, L - o.life + 0.1, -0.12, '#c7342a', 96);
}
function newsroom(c, t, L, o) {
  room(c, t, { wall: '#e6e0d4', wall2: '#9a8a76', trim: '#b8a890', floor: '#5a4a40', wainscot: 640,
    items: (g) => { bookshelfLite(g, 1560, 640); frameArt(g, 140, 160, 220, 150, 'land'); } });
  // wall screen with the story
  rr(c, 560, 90, 820, 500, 12); fillStroke(c, '#202428', INK, 6); c.save(); c.beginPath(); c.rect(576, 106, 788, 468); c.clip(); c.fillStyle = '#fbf7ec'; c.fillRect(576, 106, 788, 468);
  c.fillStyle = '#c7342a'; c.fillRect(576, 106, 788, 70); T(c, 'NEWS', 620, 141, '40px "Lilita One"', '#fff', 'left');
  T(c, 'WAS HE REALLY', 1120, 250, '50px "Lilita One"', INK); T(c, 'THE FOUNDER?', 1120, 310, '50px "Lilita One"', INK);
  for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(40,35,30,.4)'; c.fillRect(920, 370 + i * 34, 380 - (i === 4 ? 140 : 0), 12); }
  photo(c, 740, 360, 0.82, MOISEYEV, -0.03); textOutlined(c, '?', 790, 300, { size: 140, fill: YEL, lw: 12 }); c.restore();
  // journalists
  const ty = [0.9 + Math.abs(Math.sin(t * 9)) * 0.25, 0.9 + Math.abs(Math.sin(t * 9.7 + 1)) * 0.25];
  P(c, JOURN1, { x: 330, y: FLOOR + 20, s: 1.35, face: 1, arms: ty, mood: 'neutral', glow: { color: 'rgba(150,210,255,.4)', side: 1 } }, t);
  P(c, JOURN2, { x: 1620, y: FLOOR + 20, s: 1.35, face: -1, arms: [0.1, 2.5], hold: (g) => { g.save(); g.translate(0, 80); rr(g, -12, -26, 24, 52, 5); fillStroke(g, '#1d1f25', INK, 2.5); g.restore(); }, holdSide: 1, talk: true, mood: 'neutral' }, t);
  tableSide(c, 120, 440, 700, '#7a5638'); laptopSide(c, 430, 700, t, { face: -1 });
  tableSide(c, 1420, 420, 700, '#7a5638'); rr(c, 1480, 670, 70, 30, 6); fillStroke(c, '#e8e2d4', INK, 3);
}
function bookshelfLite(g, x, y) { rr(g, x, y - 400, 260, 400, 4); fillStroke(g, '#7a5638', INK, 3); for (let r0 = 0; r0 < 4; r0++) { g.fillStyle = '#5a3e28'; g.fillRect(x + 6, y - 400 + 96 + r0 * 98, 248, 8); for (let i = 0; i < 9; i++) { const h = 60 + hash(i + r0 * 9) * 26; rr(g, x + 12 + i * 26, y - 400 + 96 + r0 * 98 - h, 22, h, 2); fillStroke(g, ['#c7342a', '#2a62b0', '#3fae5e', '#f2a13a', '#7d4698'][(i + r0) % 5], INK, 1.5); } } }

// =====================================================================================
export default function ({ add, B, nth, end }) {
  // ---------------- PART IV: The bunker ----------------
  add(B('p4'), 'p4 part card', (c, t, k, L) => partCard(c, t, L, 'IV', 'The bunker', blastDoorIcon), null, 0.05, 0.5);

  const K1 = B('k1'), K1b = B('k1', 'and');
  add(K1, 'k1 hidden server', (c, t, k, L) => { camera(c, { x: 960, y: -300, z: 1.0 }, { x: 960, y: 520, z: 1.06 }, k); hiddenServer(c, t, k, L, { plug: B('k1', 'plugged') - K1 }); }, null, 0.08, 0.5);
  add(K1b, 'k1 safest wall in Europe', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 560, z: 1.08 }, k); safestWall(c, t, L, { ger: B('k1', 'germany') - K1b, safe: B('k1', 'safest') - K1b }); },
    (c, t, k, L) => caption(c, 'THE SAFEST WALL IN EUROPE', W / 2, 960, L - (B('k1', 'safest') - K1b), 9, { size: 62 }), 0.06, 0.5);

  const K2 = B('k2');
  add(K2, 'k2 Xennt, no questions asked', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 900, y: 560, z: 1.06 }, k);
    hostingOffice(c, t, L, { host: B('k2', 'hosting') - K2, quest: B('k2', 'questions') - K2, asked: B('k2', 'asked') - K2, dutch: B('k2', 'dutchman') - K2, client: B('k2', 'running') - K2 }); },
    (c, t, k, L) => nameCard(c, 'HERMAN-JOHAN XENNT', 'Dutch hosting boss', L - (B('k2', 'herman') - K2)), 0.08, 0.5);

  const K3 = B('k3'), K3b = B('k3', 'under'), K3c = B('k3', 'deep'), K3d = B('k3', 'and');
  add(K3, 'k3 buys the bunker', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 900, y: 560, z: 1.07 }, k); bunkerGate(c, t, L, { bought: B('k3', 'bought') - K3 }); },
    (c, t, k, L) => { dateTag(c, '2013 · MOSELLE, GERMANY', L); caption(c, 'COLD WAR BUNKER', 1400, 250, L - (B('k3', 'military') - K3), 2.6, { size: 60 }); }, 0.05, 0.5);
  add(K3b, 'k3 wine town on the Moselle', (c, t, k, L) => { camera(c, { x: 900, y: 540, z: 1.02 }, { x: 1020, y: 520, z: 1.1 }, k); wineTown(c, t, L); },
    (c, t, k, L) => dateTag(c, 'MOSELLE, GERMANY', 1), 0.04, 0.5);
  add(K3c, 'k3 cutaway: blast doors and floors of servers', (c, t, k, L) => { camera(c, { x: 900, y: 470, z: 1.12 }, { x: 1080, y: 680, z: 1.0 }, k); cutaway(c, t, L, { blast: B('k3', 'blast') - K3c, filled: B('k3', 'filled') - K3c }); }, null, 0.06, 0.5);
  add(K3d, 'k3 Xennt in the server corridor', (c, t, k, L) => { camera(c, { x: 900, y: 560, z: 1.06 }, { x: 1000, y: 560, z: 1.0 }, k); corridor(c, t, L, { rented: B('k3', 'rented') - K3d });
    const w = march(L, 0, 200, 160); P(c, XENNT, { x: w.x, y: FLOOR + 30, s: 1.35, face: 1, walk: w.walk, mood: 'smug' }, t); }, null, 0.1, 0.5);

  const K4 = B('k4'), K4b = B('k4', 'shops'), K4c = nth('k4', 'and', 3), K4d = B('k4', 'knocked');
  add(K4, 'k4 prosecutors: market tags on the racks', (c, t, k, L) => { camera(c, { x: 1000, y: 540, z: 1.0 }, { x: 1060, y: 520, z: 1.06 }, k); corridor(c, t, L + 30, { rented: -30 });
    P(c, PROSEC, { x: 430, y: FLOOR + 30, s: 1.4, face: 1, arms: [0.1, 1.5 + Math.sin(t * 1.3) * 0.08], talk: L < 1.3, mood: 'neutral' }, t);
    marketSign(c, 'WALL STREET MARKET', 900, 400, L - (B('k4', 'wall') - K4), '#2a4a8a', (g, x, y) => { g.fillStyle = '#2a4a8a'; [[-14, 10, 8], [0, 0, 18], [14, -10, 28]].forEach(([dx, , h]) => g.fillRect(x + dx - 5, y + 14 - h, 10, h)); });
    marketSign(c, 'CANNABIS ROAD', 1440, 600, L - (B('k4', 'cannabis') - K4), '#2f7a3a', (g, x, y) => { g.fillStyle = '#2f7a3a'; for (let i = 0; i < 5; i++) { g.save(); g.translate(x, y + 10); g.rotate(-1.1 + i * 0.55); g.beginPath(); g.ellipse(0, -14, 5, 16, 0, 0, 7); g.fill(); g.restore(); } }); },
    (c, t, k, L) => caption(c, 'PROSECUTORS SAID', W / 2, 90, L, 2.8, { size: 60, fill: '#f6efdd' }), 0.1, 0.4);
  add(K4b, 'k4 stolen data, forged documents', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.04 }, k); shopScreens(c, t, L, { stolen: B('k4', 'stolen') - K4b, forged: B('k4', 'forged') - K4b }); }, null, 0.1, 0.4);
  add(K4c, 'k4 the hackers', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 940, y: 520, z: 1.07 }, k); hackers(c, t, L); }, null, 0.1, 0.4);
  add(K4d, 'k4 a million routers offline', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.08 }, k); routerMap(c, t, L, { knock: 0.1, offline: B('k4', 'offline') - K4d }); },
    (c, t, k, L) => caption(c, '~1 MILLION ROUTERS OFFLINE', W / 2, 980, L - (B('k4', 'million') - K4d), 9, { size: 62 }), 0.06, 0.4);

  const K5 = B('k5');
  add(K5, 'k5 watching the bunker for years', (c, t, k, L) => { camera(c, { x: 960, y: 400, z: 1.05 }, { x: 1000, y: 390, z: 1.12 }, k); vanInterior(c, t, L, { watch: B('k5', 'watching') - K5, years: B('k5', 'years') - K5 }); }, null, 0.14, 0.5);

  const K6 = B('k6'), K6b = B('k6', 'hill') - 0.1, K6c = B('k6', 'carried');
  add(K6, 'k6 600 officers storm the hill', (c, t, k, L) => { camera(c, { x: 960, y: 560, z: 1.0 }, { x: 1040, y: 520, z: 1.07 }, k); raidHill(c, t, L, {}); },
    (c, t, k, L) => { dateTag(c, '26 SEPTEMBER 2019 · MOSELLE', L); caption(c, '~600 OFFICERS', 1380, 620, L - (B('k6', 'six') - K6), 9, { size: 76 }); }, 0.18, 0.5);
  add(K6b, 'k6 arrests at the bunker door', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.04 }, { x: 960, y: 540, z: 1.0 }, k); arrests(c, t, L, { arrested: B('k6', 'arrested') - K6b }); }, null, 0.16, 0.4);
  add(K6c, 'k6 200 servers carried out', (c, t, k, L) => { camera(c, { x: 1000, y: 540, z: 1.0 }, { x: 1060, y: 540, z: 1.05 }, k); serversOut(c, t, L, { servers: B('k6', 'servers') - K6c }); },
    (c, t, k, L) => caption(c, '~200 SERVERS', 330, 420, L - (B('k6', 'servers') - K6c), 9, { size: 72 }), 0.16, 0);

  const K7 = B('k7'), K7b = B('k7', 'prison'), K7c = B('k7', 'you');
  add(K7, 'k7 German court sentences Xennt', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1000, y: 540, z: 1.06 }, k); germanCourt(c, t, L, { sent: B('k7', 'sentenced') - K7, five: B('k7', 'five') - K7 }); },
    (c, t, k, L) => { dateTag(c, '2021 · GERMANY', L); caption(c, '5 YEARS 9 MONTHS', W / 2, 960, L - (B('k7', 'five') - K7), 9, { size: 84 }); }, 0.05, 0.5);
  add(K7b, 'k7 wall of kings: Cyberbunker', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1180, y: 500, z: 1.1 }, k); wallOfKings(c, t, L, { upTo: 4, pinAt: { 3: 0.15 }, fates: { 0: 1, 1: 1, 2: 1, 3: clamp((L - 0.9) / 0.5) } }); }, null, 0.05, 0.5);
  const lessonO = () => ({ hide: B('k7', 'hide') - K7c, layers: B('k7', 'layers') - K7c, like: B('k7', 'like') - K7c, servers: B('k7', 'servers') - K7c, country: B('k7', 'country') - K7c });
  add(K7c, 'k7 lesson: servers live in a country', (c, t, k, L) => { camera(c, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 600, z: 0.94 }, k); lesson(c, t, L, lessonO()); }, null, 0.05, 0.5);

  // ---------------- PART V: The empire nobody could touch ----------------
  add(B('p5'), 'p5 part card', (c, t, k, L) => partCard(c, t, L, 'V', 'The empire nobody could touch', (g, tt) => { g.save(); g.scale(1.1, 1.1); hydra(g, 0, 0, 1, tt); g.restore(); }), null, 0.05, 0.5);

  const Y1 = B('y1'), Y1b = B('y1', 'biggest') - 0.3;
  add(Y1, 'y1 the West hunts king after king', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 900, y: 520, z: 1.06 }, k);
    westOffice(c, t, L, { x: ['hunted', 'one', 'king', 'another'].map(w => B('y1', w) - Y1) }); }, null, 0.05, 0.5);
  add(Y1b, 'y1 a snowy Russian city, Hydra on a phone', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1000, y: 540, z: 1.07 }, k); cityPhone(c, t, L, { hydra: B('y1', 'hydra') - Y1b }); },
    (c, t, k, L) => dateTag(c, 'RUSSIA', L), 0.08, 0.5);

  const Y2 = B('y2'), Y2b = B('y2', 'couriers'), Y2c = nth('y2', 'and', 2), Y2d = B('y2', 'coordinates') + 0.3;
  add(Y2, 'y2 not posted: buried', (c, t, k, L) => { camera(c, { x: 640, y: 560, z: 1.0 }, { x: 760, y: 580, z: 1.06 }, k); deadDrop1(c, t, L, { post: B('y2', 'post') - Y2, buried: B('y2', 'buried') - Y2 }); }, null, 0.06, 0.5);
  add(Y2b, 'y2 under stones, behind bins, a photo', (c, t, k, L) => { camera(c, { x: 1720, y: 560, z: 1.0 }, { x: 1800, y: 560, z: 1.05 }, k); deadDrop2(c, t, L, { stones: B('y2', 'stones') - Y2b, bins: B('y2', 'bins') - Y2b }); }, null, 0.06, 0);
  add(Y2c, 'y2 the buyer gets a photo and GPS', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.05 }, k); gpsMessage(c, t, L, { photo: B('y2', 'photo') - Y2c, gps: B('y2', 'set') - Y2c }); }, null, 0.06, 0.4);
  add(Y2d, 'y2 digging it up', (c, t, k, L) => { camera(c, { x: 1640, y: 600, z: 1.1 }, { x: 1660, y: 600, z: 1.16 }, k); digUp(c, t, L, { up: B('y2', 'up') - Y2d }); }, null, 0.06, 0.4);

  const Y3 = B('y3'), Y3b = B('y3', 'and');
  add(Y3, 'y3 sellers and couriers', (c, t, k, L) => { camera(c, { x: 900, y: 560, z: 1.0 }, { x: 1020, y: 560, z: 1.05 }, k); economy(c, t, L, { sellers: B('y3', 'thousands') - Y3, couriers: B('y3', 'couriers') - Y3 }); }, null, 0.06, 0.5);
  add(Y3b, 'y3 cash-out booth', (c, t, k, L) => { camera(c, { x: 1000, y: 540, z: 1.0 }, { x: 1060, y: 520, z: 1.06 }, k); cashBooth(c, t, L, { btc: B('y3', 'bitcoin') - Y3b, cash: B('y3', 'cash') - Y3b }); }, null, 0.06, 0.4);

  const Y4 = B('y4'), Y4b = B('y4', 'of'), Y4c = B('y4', 'since');
  add(Y4, 'y4 80 percent', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1040, y: 500, z: 1.06 }, k); pieShot(c, t, L, { took: B('y4', 'took') - Y4, eighty: B('y4', 'eighty') - Y4, percent: B('y4', 'percent') - Y4 }); },
    (c, t, k, L) => dateTag(c, '2021', L), 0.05, 0.5);
  add(Y4b, 'y4 Hydra vs every other market', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1040, y: 500, z: 1.07 }, k); worldShare(c, t, L, { anywhere: B('y4', 'anywhere') - Y4b }); }, null, 0.05, 0.5);
  add(Y4c, 'y4 five billion dollars in crypto', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 560, z: 1.06 }, k); vault(c, t, L, { five: B('y4', 'five') - Y4c, dollars: B('y4', 'dollars') - Y4c }); },
    (c, t, k, L) => caption(c, '$5 BILLION', W / 2, 560, L - (B('y4', 'dollars') - Y4c) - 0.4, 9, { size: 90, fill: '#c9a2ff' }), 0.05, 0.5);

  const Y5 = B('y5'), Y5b = nth('y5', 'and', 2);
  const bo = () => ({ touch: B('y5', 'touch') - Y5, russian: B('y5', 'russian') - Y5, hand: B('y5', 'hand') - Y5, west: B('y5', 'west') - Y5 });
  add(Y5, 'y5 nobody could touch it', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.04 }, k); border(c, t, L, bo()); }, null, 0.05, 0.5);
  add(Y5b, 'y5 no extradition', (c, t, k, L) => { const L0 = L + (Y5b - Y5); camera(c, { x: 1000, y: 560, z: 1.1 }, { x: 1000, y: 560, z: 1.16 }, k); border(c, t, L0, bo()); }, null, 0.05, 0);

  const Y6 = B('y6'), Y6b = B('y6', 'they');
  add(Y6, 'y6 German investigators find the servers', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1000, y: 480, z: 1.07 }, k); bkaOffice(c, t, L, { disc: B('y6', 'discovery') - Y6, werent: B('y6', "weren't") - Y6, russia: B('y6', 'russia') - Y6 }); },
    (c, t, k, L) => dateTag(c, 'GERMANY', L), 0.05, 0.5);
  add(Y6b, 'y6 a data centre in Germany', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1000, y: 540, z: 1.06 }, k); discovery(c, t, L, { germany: B('y6', 'germany') - Y6b }); },
    (c, t, k, L) => dateTag(c, 'DATA CENTRE · GERMANY', L), 0.05, 0.5);

  const Y7 = B('y7'), Y7b = B('y7', 'and'), Y7c = B('y7', 'overnight');
  add(Y7, 'y7 switched off', (c, t, k, L) => { camera(c, { x: 1060, y: 520, z: 1.08 }, { x: 1100, y: 540, z: 1.16 }, k); pullPlug(c, t, L, { sw: B('y7', 'switched') - Y7 }); },
    (c, t, k, L) => dateTag(c, '5 APRIL 2022 · GERMANY', L), 0.06, 0.5);
  add(Y7b, 'y7 23 million euros seized', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 540, z: 1.05 }, k); policeWallet(c, t, L, { seized: B('y7', 'seized') - Y7b, euros: B('y7', 'euros') - Y7b }); },
    (c, t, k, L) => caption(c, '€23 MILLION SEIZED', W / 2, 960, L - (B('y7', 'around') - Y7b), 9, { size: 78 }), 0.06, 0.4);
  add(Y7c, 'y7 Hydra seized', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 }, k); seizedNotice(c, t, { local: L, site: 'HYDRA', barColor: '#5b2a86', logo: 'H', head: 'THIS SITE', head2: 'HAS BEEN SEIZED', sub: 'by the German police\n5 April 2022' }); },
    (c, t, k, L) => caption(c, 'GONE OVERNIGHT', W / 2, 960, L - (B('y7', 'gone') - Y7c) + 0.2, 9, { size: 70 }), 0.06, 0.4);

  const Y8 = B('y8'), Y8b = B('y8', 'founder'), Y8c = B('y8', 'some'), Y8d = B('y8', 'but');
  add(Y8, 'y8 Moscow court', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1060, y: 540, z: 1.06 }, k); moscowCourt(c, t, L, { sent: B('y8', 'sentenced') - Y8 }); },
    (c, t, k, L) => { dateTag(c, '2024 · MOSCOW, RUSSIA', L); caption(c, "THE MAN THE COURT CALLED\nHYDRA'S FOUNDER", 760, 930, L - (B('y8', 'man') - Y8), 9, { size: 54 }); }, 0.05, 0.5);
  add(Y8b, 'y8 Moiseyev: life', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.05 }, k); cageClose(c, t, L, { life: B('y8', 'life') - Y8b }); },
    (c, t, k, L) => nameCard(c, 'STANISLAV MOISEYEV', "the man the court called Hydra's founder", L + 0.0), 0.05, 0);
  add(Y8c, 'y8 journalists doubt it', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 500, z: 1.06 }, k); newsroom(c, t, L, {}); }, null, 0.05, 0.5);
  add(Y8d, 'y8 wall of kings: Hydra, life', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 1180, y: 700, z: 1.1 }, k);
    wallOfKings(c, t, L, { upTo: 5, pinAt: { 4: 0.3 }, fates: { 0: 1, 1: 1, 2: 1, 3: 1, 4: clamp((L - (nth('y8', 'life', 2) - Y8d)) / 0.5) } }); }, null, 0.05, 0.5);
}
