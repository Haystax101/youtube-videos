// 006 cold open (c1-c9) and closing (e1-e5).
// Cold open: Glen Park library, San Francisco, 1 Oct 2013: the staged lovers' quarrel, the laptop grab, the admin panel,
// the cuffs, the crown, the montage of the kings who came after, the hunters, the Wall of Kings, the Navy twist.
// Closing: back to the empty library, the pardon, the prison gate, the Wall of Kings stamped, Ross walking home.
// Opening rule: a new setup every 3-5 s with gentle moves. Everything is cued from narration words.
import { W, H, INK, YEL, RED, PAPER, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rng, rr, fillStroke, shade } from '/prototypes/casefile2d/engine.js';
import { glowSpot, car, corkboard, mapInsert } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, bookshelf, plant, wallClock, cityStreet, prisonGate, cell, serverRack, tableSide } from '/prototypes/casefile2d/sets2.js';
import { monitor } from '/prototypes/casefile2d/sets5.js';
import { policeCar } from '/prototypes/casefile2d/sets6.js';
import { cuffsHold, cellFront } from '/prototypes/casefile2d/sets7.js';
import { ROSS, BENTHALL, CAZES, XENNT, LIN, NAVY, AGENT, COP, CROWD, T, bg, walkTo, idle, stamp, onion, crown, wallOfKings, btc, envelope, parcel } from './common.js';

// ---------- extra cast (ids 680+) ----------
// the three plain-clothes agents in the library: casual clothes, no jackets
const MAN = { name: 'QuarrelMan', hair: 'short', hairColor: '#3a2a1e', outfit: 'shirt', color: '#6f8f5e', legs: '#3a4a63', stubble: true, id: 681 };
const WOMAN = { name: 'QuarrelWoman', hair: 'long', hairColor: '#8a5a32', outfit: 'tee', color: '#c45a6a', legs: '#2f3440', id: 682 };
const THIRD = { name: 'ThirdAgent', hair: 'side', hairColor: '#c9a24a', outfit: 'hoodie', color: '#4f7f9a', legs: '#2a2f3a', id: 683 };
const FBI = (i) => ({ ...AGENT(i), name: 'FBI' + i, id: 684 + i });
const ROSS_OLD = { ...ROSS, stubble: true, name: 'RossOld' };   // after eleven years inside
const PATRON = { ...CROWD(3), name: 'Patron' };
const LIBRARIAN = { name: 'Librarian', hair: 'long', hairColor: '#b0602a', outfit: 'shirt', color: '#d9a35a', legs: '#3a4a63', glasses: true, id: 690 };

// ---------- helpers ----------
const headY = (o, t) => -236 - (o.walk ? Math.abs(Math.sin(o.walk * Math.PI)) * 6 : Math.sin(t * 1.7 + (o.id || 0)) * 1.2);
const headPos = (o, t) => { const s = o.s ?? 1; return [o.x + (o.face ?? 0) * 4 * s, o.y + headY(o, t) * s]; };
const typing = (t, sp = 24) => [1.5 + Math.sin(t * sp) * 0.09, 1.58 + Math.sin(t * sp + 1.7) * 0.09];
const P = (who, o) => ({ ...who, ...o });
// the crown floating down onto (k 0..1) someone's head
function crownOn(c, o, t, k = 1, glow = 0.7) {
  if (k <= 0) return; const [hx, hy] = headPos(o, t), s = o.s ?? 1, e = easeOut(k);
  c.save(); c.globalAlpha = clamp(k * 2.5); crown(c, hx, hy - 90 * s - (1 - e) * 220 + Math.sin(t * 2.2) * 2, 0.55 * s, Math.sin(t * 1.3) * 0.04, glow); c.restore();
}
// a small held laptop (closed-ish, seen from the side) for hands
const laptopHold = (c) => { c.save(); c.translate(0, 80); c.rotate(-0.15); rr(c, -62, -8, 124, 14, 4); fillStroke(c, '#9aa1a8', INK, 3); rr(c, -58, -18, 116, 12, 4); fillStroke(c, '#7d848c', INK, 2.5); c.restore(); };
const markerHold = (c) => { c.save(); c.translate(0, 84); c.rotate(0.6); rr(c, -6, -26, 12, 40, 4); fillStroke(c, '#2a5ad5', INK, 2.5); c.restore(); };
const phoneHold = (c) => { c.save(); c.translate(0, 80); c.rotate(0.3); rr(c, -12, -38, 24, 72, 9); fillStroke(c, '#2a2e36', INK, 3); c.restore(); };
const glassHold = (c) => { c.save(); c.translate(0, 78); c.rotate(Math.PI - 1.6); c.translate(0, -14); c.beginPath(); c.moveTo(-20, -40); c.lineTo(20, -40); c.lineTo(0, -8); c.closePath(); fillStroke(c, 'rgba(255,190,120,.9)', INK, 3);
  c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 16); c.moveTo(-12, 16); c.lineTo(12, 16); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(9, -44, 6, 0, 7); fillStroke(c, '#e94a4a', INK, 2); c.restore(); };
const badgeHold = (c) => { c.save(); c.translate(0, 82); rr(c, -22, -16, 44, 32, 5); fillStroke(c, '#2a2a30', INK, 3); c.beginPath(); c.arc(0, 0, 10, 0, 7); fillStroke(c, '#e2b84a', INK, 2); c.restore(); };
// a label tag that pops in (montage captions sit on paper tags, bottom centre)
function tag(c, s, x, y, k, o = {}) {
  if (k <= 0) return; const p = pop(clamp(k / 0.35)), size = o.size || 46; c.save(); c.translate(x, y); c.scale(p, p); c.rotate(o.rot || -0.015); c.font = `${size}px "Lilita One"`;
  const w = c.measureText(s).width + 56, h = size + 32; c.fillStyle = 'rgba(0,0,0,.32)'; rr(c, -w / 2 + 6, -h / 2 + 7, w, h, 10); c.fill();
  rr(c, -w / 2, -h / 2, w, h, 10); fillStroke(c, o.bg || PAPER, INK, 4); c.fillStyle = RED; rr(c, -w / 2, -h / 2, 14, h, 6); c.fill(); T(c, s, 7, 3, `${size}px "Lilita One"`, o.color || INK); c.restore();
}
// dark figure with a rim light (the contenders queueing for the crown)
function shadowMan(c, x, y, s, t, o = {}) {
  const walk = o.walk || 0, bob = walk ? Math.abs(Math.sin(walk * Math.PI)) * 6 : Math.sin(t * 1.6 + x) * 1.2, sw = walk ? Math.sin(walk * Math.PI) * 0.38 : 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 2, 58, 10, 0, 0, 7); c.fill();
  [[-15, sw], [15, -sw]].forEach(([dx, a]) => { c.save(); c.translate(dx, -62); c.rotate(a); rr(c, -10, 0, 20, 62, 8); c.fillStyle = '#0f1117'; c.fill(); c.restore(); });
  c.translate(0, -bob);
  const rim = o.rim || 'rgba(255,205,120,.85)';
  const shape = () => { c.beginPath(); c.moveTo(-44, -58); c.lineTo(44, -58); c.lineTo(40, -166); c.quadraticCurveTo(38, -182, 22, -184); c.lineTo(-22, -184); c.quadraticCurveTo(-38, -182, -40, -166); c.closePath();
    c.moveTo(60, -236); c.arc(0, -236, 60, 0, 7); };
  if (o.hood) { c.beginPath(); c.moveTo(-72, -196); c.quadraticCurveTo(-80, -314, 0, -316); c.quadraticCurveTo(80, -314, 72, -196); c.closePath(); fillStroke(c, '#262b3a', INK, 3.5); }
  shape(); fillStroke(c, '#2a3044', INK, 3.5);
  if (o.hood) { c.beginPath(); c.arc(0, -236, 50, 0, 7); c.fillStyle = '#0c0e14'; c.fill(); }
  c.save(); c.beginPath(); shape(); c.clip(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(o.rimSide > 0 ? 70 : -70, 0, 0, 0); g.addColorStop(0, rim); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-80, -320, 160, 270); c.restore();
  if (o.q) T(c, '?', 0, -232, '70px "Lilita One"', 'rgba(255,214,150,.55)');
  c.restore();
}

// ============ SETS ============
// view of San Francisco hills through a window
function sfView(c, x, y, w, h, t) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#7fbde6'); g.addColorStop(1, '#f6e4bf'); c.fillStyle = g; c.fillRect(x, y, w, h);
  glowSpot(c, x + w * 0.78, y + h * 0.2, 180, 'rgba(255,236,170,.7)');
  c.fillStyle = '#a7bfa2'; c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i <= 20; i++) { const xx = x + (w * i) / 20; c.lineTo(xx, y + h * 0.42 + Math.sin(i * 0.7) * 30 + Math.sin(i * 1.9) * 12); } c.lineTo(x + w, y + h); c.closePath(); c.fill();
  // Sutro-style radio mast on the far hill
  c.strokeStyle = '#c8473a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + w * 0.3, y + h * 0.4); c.lineTo(x + w * 0.3 + 10, y + h * 0.12); c.lineTo(x + w * 0.3 + 20, y + h * 0.4); c.moveTo(x + w * 0.3 - 6, y + h * 0.2); c.lineTo(x + w * 0.3 + 26, y + h * 0.2); c.stroke();
  const r = rng(41), cols = ['#f1d9a8', '#e8a98f', '#b9d3e3', '#f3efe4', '#d8c2e0', '#f4c98a'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) { const hx = x + i * (w / 15) + r() * 20 - 20, hy = y + h * (0.52 + row * 0.14) + Math.sin(i * 0.8 + row) * 14, hw = 26 + r() * 18, hh = 22 + r() * 14;
    c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fillRect(hx, hy - hh, hw, hh); c.strokeStyle = 'rgba(40,30,30,.5)'; c.lineWidth = 1.5; c.strokeRect(hx, hy - hh, hw, hh); c.fillStyle = 'rgba(60,80,110,.55)'; c.fillRect(hx + 5, hy - hh + 6, 7, 7); c.fillRect(hx + hw - 12, hy - hh + 6, 7, 7); }
  c.fillStyle = '#6f9a5e'; c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i <= 10; i++) c.lineTo(x + (w * i) / 10, y + h * 0.9 + Math.sin(i * 1.3) * 10); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  c.fillStyle = '#3f6b47'; [[0.08, 0.86, 34], [0.2, 0.9, 26], [0.9, 0.84, 40]].forEach(([a, b, rd]) => { c.beginPath(); c.arc(x + w * a, y + h * b, rd, 0, 7); c.fill(); });
  c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x, y + h * 0.38, w, 26);
  c.restore();
}
function hangingSign(c, x, y, w, text, col = '#2f5d50') {
  c.strokeStyle = INK; c.lineWidth = 3; [-w / 2 + 30, w / 2 - 30].forEach(dx => { c.beginPath(); c.moveTo(x + dx, -400); c.lineTo(x + dx, y - 32); c.stroke(); });
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x - w / 2 + 6, y - 30, w, 68, 8); c.fill();
  rr(c, x - w / 2, y - 36, w, 68, 8); fillStroke(c, col, INK, 4); c.strokeStyle = 'rgba(255,240,200,.5)'; c.lineWidth = 2; rr(c, x - w / 2 + 8, y - 28, w - 16, 52, 5); c.stroke();
  T(c, text, x, y + 1, '40px "Lilita One"', '#f6e9c6');
}
function rocketPoster(c, x, y, w, h, title = 'SCI-FI WEEK') {
  rr(c, x - 8, y - 8, w + 16, h + 16, 3); fillStroke(c, '#efe6d2', INK, 3);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2a5a'); g.addColorStop(1, '#6a3a7a'); c.fillStyle = g; c.fillRect(x, y, w, h);
  for (let i = 0; i < 20; i++) { c.fillStyle = 'rgba(255,255,230,.8)'; c.fillRect(x + hash(i * 3) * w, y + hash(i * 7) * h * 0.7, 2, 2); }
  c.beginPath(); c.arc(x + w * 0.78, y + h * 0.22, w * 0.16, 0, 7); fillStroke(c, '#e88a4a', INK, 2.5);
  c.save(); c.translate(x + w * 0.42, y + h * 0.5); c.rotate(0.35); c.beginPath(); c.moveTo(0, -h * 0.26); c.quadraticCurveTo(w * 0.14, -h * 0.1, w * 0.1, h * 0.14); c.lineTo(-w * 0.1, h * 0.14); c.quadraticCurveTo(-w * 0.14, -h * 0.1, 0, -h * 0.26); fillStroke(c, '#f3efe4', INK, 2.5);
  c.beginPath(); c.arc(0, -h * 0.06, w * 0.045, 0, 7); fillStroke(c, '#7fc0e8', INK, 2); c.beginPath(); c.moveTo(-w * 0.1, h * 0.06); c.lineTo(-w * 0.2, h * 0.18); c.lineTo(-w * 0.1, h * 0.14); fillStroke(c, '#d9483b', INK, 2); c.beginPath(); c.moveTo(w * 0.1, h * 0.06); c.lineTo(w * 0.2, h * 0.18); c.lineTo(w * 0.1, h * 0.14); fillStroke(c, '#d9483b', INK, 2);
  c.beginPath(); c.moveTo(-w * 0.07, h * 0.15); c.quadraticCurveTo(0, h * 0.34, w * 0.07, h * 0.15); fillStroke(c, '#f4c542', '#e8602a', 2); c.restore();
  c.restore(); T(c, title, x + w / 2, y + h - 22, `${Math.round(w * 0.15)}px "Lilita One"`, '#f4c542');
}
// interior: the science-fiction section (o.dim darkens it for the crown moment; o.people false = empty)
function library(c, t, o = {}) {
  room(c, t, { wall: '#ecd9b0', wall2: '#9b6f48', wainscot: 640, floor: '#8a5a3a', trim: '#c9a06a', items: (cc) => {
    cc.fillStyle = '#6b4a30'; cc.fillRect(-400, -400, W + 800, 418); cc.strokeStyle = INK; cc.lineWidth = 3; cc.strokeRect(-400, 18, W + 800, 0);
    for (let x = -360; x < W + 400; x += 240) { cc.fillStyle = '#5a3d27'; cc.fillRect(x, -400, 30, 418); }
    // big window onto the hills
    sfView(cc, 640, 140, 640, 400, t);
    cc.lineWidth = 14; cc.strokeStyle = '#f3ead6'; cc.strokeRect(640, 140, 640, 400); cc.lineWidth = 3; cc.strokeStyle = INK; cc.strokeRect(633, 133, 654, 414);
    cc.lineWidth = 8; cc.strokeStyle = '#f3ead6'; cc.beginPath(); [853, 1066].forEach(x => { cc.moveTo(x, 140); cc.lineTo(x, 540); }); cc.moveTo(640, 340); cc.lineTo(1280, 340); cc.stroke();
    rr(cc, 615, 546, 690, 18, 3); fillStroke(cc, '#f3ead6', INK, 2.5);
    glowSpot(cc, 960, 380, 520, 'rgba(255,236,190,.35)');
    plant(cc, 700, 546, 0.55); plant(cc, 1220, 546, 0.5);
    rr(cc, 880, 516, 150, 30, 2); fillStroke(cc, '#3e6b4a', INK, 2); rr(cc, 890, 494, 120, 22, 2); fillStroke(cc, '#c79a3c', INK, 2); rr(cc, 900, 474, 100, 20, 2); fillStroke(cc, '#8c3b2e', INK, 2);
    // shelves both sides, with section labels
    bookshelf(cc, 60, 222, 520, 618, 11); bookshelf(cc, 1340, 222, 520, 618, 12);
    [[320, 'SCI-FI  A - K'], [1600, 'SCI-FI  L - Z']].forEach(([x, s]) => { rr(cc, x - 90, 228, 180, 30, 3); fillStroke(cc, '#f6efdd', INK, 2); T(cc, s, x, 244, '900 20px "Nunito"', '#2f5d50'); });
    hangingSign(cc, 320, 150, 440, 'SCIENCE FICTION');
    hangingSign(cc, 1600, 150, 440, 'SCIENCE FICTION');
    wallClock(cc, 960, 74, 44, t, 2);
  } });
  // pendant lamps (warm) and a reading lamp glow
  [[330, 330], [1590, 330]].forEach(([x]) => glowSpot(c, x, 420, 380, 'rgba(255,214,150,.22)'));
  if (o.dim) { c.fillStyle = `rgba(14,16,30,${o.dim})`; c.fillRect(-400, -400, W + 800, H + 800); }
}
// the reading table drawn in front of whoever stands behind it; o.laptop: false hides it, o.lapX moves it
function readingTable(c, t, o = {}) {
  tableSide(c, 760, 600, 712, '#7a4e30');
  // banker's lamp
  const lx = 1300; rr(c, lx - 35, 690, 70, 22, 4); fillStroke(c, '#b8963a', INK, 3); rr(c, lx - 5, 610, 10, 82, 3); fillStroke(c, '#b8963a', INK, 2.5);
  c.beginPath(); c.moveTo(lx - 55, 630); c.quadraticCurveTo(lx, 580, lx + 55, 630); c.closePath(); fillStroke(c, '#2f7a4a', INK, 3);
  glowSpot(c, lx, 660, 200, 'rgba(255,220,150,.55)');
  // books
  rr(c, 790, 690, 90, 22, 2); fillStroke(c, '#2f4f6b', INK, 2.5); rr(c, 798, 670, 76, 20, 2); fillStroke(c, '#c79a3c', INK, 2.5);
  if (o.laptop !== false) {
    const x = o.lapX ?? 1010;
    rr(c, x - 70, 704, 140, 8, 3); fillStroke(c, '#8a9198', INK, 2.5);
    c.beginPath(); c.moveTo(x - 66, 706); c.lineTo(x - 50, 706); c.lineTo(x - 84, 584); c.lineTo(x - 98, 586); c.closePath(); fillStroke(c, '#9aa1a8', INK, 3);
    glowSpot(c, x - 10, 640, 170, 'rgba(110,220,255,.4)', 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 2.3));
  }
}
// a person sitting on a library chair (o.y = floor line): body clipped at the hip, thighs forward, shins down
function seated(c, o, t) {
  const s = o.s ?? 1, f = o.face === 1 ? 1 : -1, x = o.x, hipY = o.y - 50 * s, lc = o.legs || '#2c2b30';
  rr(c, x - f * 46 - 8, hipY - 150 * s, 16, 150 * s, 4); fillStroke(c, '#6a4228', INK, 3); rr(c, x - f * 46 - 14, hipY - 158 * s, 28, 16, 5); fillStroke(c, '#7a4e30', INK, 3);
  c.save(); c.beginPath(); c.rect(-400, -400, W + 800, hipY + 4 + 400); c.clip(); drawChar(c, { ...o, y: hipY + 62 * s }, t); c.restore();
  rr(c, x - 56, hipY - 2, 112, 14, 4); fillStroke(c, '#7a4e30', INK, 3); [x - 50, x + 38].forEach(lx => { rr(c, lx, hipY + 12, 12, o.y - hipY - 12, 3); fillStroke(c, '#5a3a22', INK, 2.5); });
  const kx = x + f * 66 * s; rr(c, f > 0 ? x : kx - 10, hipY - 20 * s, Math.abs(kx - x) + 10, 20 * s, 9); fillStroke(c, lc, INK, 3);
  rr(c, kx - 9, hipY - 14 * s, 18, o.y - hipY + 8, 8); fillStroke(c, lc, INK, 3);
  c.beginPath(); c.ellipse(kx + f * 6, o.y + 2, 16, 8, 0, 0, 7); fillStroke(c, o.shoes || '#1d1a19', INK, 3);
}
// hands cuffed in front of the waist (k 0..1 pops the cuffs on)
function cuffedHands(c, o, t, k) {
  if (k <= 0) return; const s = o.s ?? 1, x = o.x, y = o.y - 96 * s, p = pop(clamp(k));
  [-1, 1].forEach(sd => { c.beginPath(); c.arc(x + sd * 14 * s, y, 11 * s, 0, 7); fillStroke(c, '#f6f1e7', INK, 3); });
  c.save(); c.translate(x, y); c.scale(p * s, p * s); c.strokeStyle = INK; c.lineWidth = 8; [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(sd * 14, 6, 13, 9, 0, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(-2, 6); c.lineTo(2, 6); c.stroke();
  c.strokeStyle = '#d8dde4'; c.lineWidth = 4; [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(sd * 14, 6, 13, 9, 0, 0, 7); c.stroke(); }); c.restore();
}

// exterior: the branch library on a sunny San Francisco street
function libraryExt(c, t) {
  cityStreet(c, t, {});
  const x0 = 520, x1 = 1400, top = 300;
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x0 + 10, top + 14, x1 - x0, FLOOR - top);
  rr(c, x0, top, x1 - x0, FLOOR - top, 2); fillStroke(c, '#e9dcc0', INK, 4);
  c.beginPath(); c.moveTo(x0 - 40, top + 10); c.lineTo(x0 + 120, top - 70); c.lineTo(x1 - 120, top - 70); c.lineTo(x1 + 40, top + 10); c.closePath(); fillStroke(c, '#b5553a', INK, 4);
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let x = x0; x < x1; x += 34) { c.beginPath(); c.moveTo(x, top - 60); c.lineTo(x - 10, top + 6); c.stroke(); }
  // tall windows with shelves inside
  for (let i = 0; i < 4; i++) { const wx = x0 + 50 + i * 120 + (i > 1 ? 330 : 0); if (wx + 90 > x1) continue; rr(c, wx, top + 70, 90, 260, 3); fillStroke(c, '#f5d79a', INK, 3); c.fillStyle = 'rgba(120,70,40,.5)'; for (let s = 0; s < 4; s++) c.fillRect(wx + 6, top + 120 + s * 56, 78, 10); glowSpot(c, wx + 45, top + 200, 110, 'rgba(255,220,150,.3)'); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(wx + 45, top + 70); c.lineTo(wx + 45, top + 330); c.stroke(); }
  // sign and entrance
  rr(c, 760, top + 30, 400, 90, 6); fillStroke(c, '#2f5d50', INK, 4); T(c, 'PUBLIC LIBRARY', 960, top + 64, '50px "Lilita One"', '#f6e9c6'); T(c, 'GLEN PARK BRANCH', 960, top + 103, '900 22px "Nunito"', '#d8e6c8');
  rr(c, 840, FLOOR - 300, 240, 300, 3); fillStroke(c, '#8a6a48', INK, 4); rr(c, 856, FLOOR - 284, 100, 284, 2); fillStroke(c, '#9fc4dc', INK, 3); rr(c, 964, FLOOR - 284, 100, 284, 2); fillStroke(c, '#9fc4dc', INK, 3);
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 6; c.beginPath(); c.moveTo(880, FLOOR - 250); c.lineTo(920, FLOOR - 200); c.moveTo(990, FLOOR - 250); c.lineTo(1030, FLOOR - 200); c.stroke();
  T(c, 'OPEN', 960, FLOOR - 320, '900 22px "Nunito"', '#2f5d50');
  // book return and bike rack
  rr(c, 1230, FLOOR - 150, 90, 150, 8); fillStroke(c, '#3a6aa8', INK, 3); rr(c, 1244, FLOOR - 126, 62, 14, 3); fillStroke(c, '#22252b', INK, 2); T(c, 'BOOK', 1275, FLOOR - 84, '900 18px "Nunito"', '#fff'); T(c, 'RETURN', 1275, FLOOR - 62, '900 18px "Nunito"', '#fff');
  c.strokeStyle = INK; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(600 + i * 60, FLOOR - 40, 30, Math.PI, 0); c.stroke(); }
  plant(c, 1390, FLOOR, 0.9); plant(c, 540, FLOOR, 0.9);
}

// ---------- the laptop seen from the front, screen drawn by fn(c) in a 1100x680 local box ----------
function laptopFront(c, x, y, w, fn) {
  const h = w * 0.618, s = w / 1100;
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x - w / 2 - 14, y - h / 2 - 8, w + 44, h + 50, 20); c.fill();
  rr(c, x - w / 2 - 26, y - h / 2 - 26, w + 52, h + 52, 20); fillStroke(c, '#3a3f47', INK, 5);
  c.save(); c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.clip(); c.translate(x - w / 2, y - h / 2); c.scale(s, s); fn(c); c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - w / 2, y - h / 2, w, h);
  c.fillStyle = '#1d2026'; c.beginPath(); c.arc(x, y - h / 2 - 13, 4, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x - w / 2 - 30, y + h / 2 + 26); c.lineTo(x + w / 2 + 30, y + h / 2 + 26); c.lineTo(x + w / 2 + 110, y + h / 2 + 120); c.lineTo(x - w / 2 - 110, y + h / 2 + 120); c.closePath(); fillStroke(c, '#a3aab2', INK, 4);
  c.fillStyle = '#7d848c'; for (let r = 0; r < 3; r++) for (let k = 0; k < 14; k++) { const yy = y + h / 2 + 40 + r * 24, sp = (w + 60 + r * 50) / 14, xx = x - (w + 60 + r * 50) / 2 + k * sp + 4; c.fillRect(xx, yy, sp - 8, 16); }
  glowSpot(c, x, y, w * 0.8, 'rgba(120,200,255,.18)');
}
// "SILK ROAD - ADMIN" control panel (generic UI). L = seconds, o.logged = 0..1 highlight on the login line
function adminScreen(c, t, L, o = {}) {
  c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, 1100, 680);
  c.fillStyle = '#2f6b3a'; c.fillRect(0, 0, 1100, 84); T(c, 'Silk Road', 34, 38, '46px "Lilita One"', '#f6efdd', 'left'); T(c, 'anonymous market', 236, 46, '900 18px "Nunito"', '#bfe0b8', 'left');
  rr(c, 410, 22, 110, 38, 6); fillStroke(c, '#c7342a', null); T(c, 'ADMIN', 465, 42, '900 22px "Nunito"', '#fff');
  const lg = clamp(o.logged ?? 0); if (lg > 0) { c.save(); c.globalAlpha = lg; rr(c, 640, 16, 448, 52, 8); fillStroke(c, 'rgba(255,214,60,.9)', null); c.restore(); }
  c.fillStyle = Math.floor(t * 2) % 2 ? '#3fe06a' : '#2fb854'; c.beginPath(); c.arc(664, 42, 9, 0, 7); c.fill();
  T(c, 'Logged in as: Dread Pirate Roberts', 680, 43, '900 22px "Nunito"', lg > 0.5 ? '#26211f' : '#f6efdd', 'left');
  // side nav
  c.fillStyle = '#e4ddcc'; c.fillRect(0, 84, 210, 596);
  ['Dashboard', 'Orders', 'Listings', 'Vendors', 'Messages', 'Support', 'Payouts'].forEach((s, i) => { if (i === 0) { c.fillStyle = '#2f6b3a'; c.fillRect(0, 104 + i * 52, 210, 46); } T(c, s, 26, 127 + i * 52, '900 22px "Nunito"', i === 0 ? '#fff' : '#3a3530', 'left'); });
  // stat tiles with live counters
  const orders = 1180 + Math.floor((t * 3.1) % 400), btcv = (412 + ((t * 1.7) % 60)).toFixed(2), online = 3900 + Math.floor((t * 7) % 300);
  [['ORDERS TODAY', orders.toLocaleString('en-US')], ['SALES TODAY', '₿ ' + btcv], ['USERS ONLINE', online.toLocaleString('en-US')]].forEach(([a, b], i) => {
    const x = 236 + i * 286; rr(c, x, 108, 266, 120, 10); fillStroke(c, '#fff', '#c9c0aa', 2); T(c, a, x + 20, 138, '900 18px "Nunito"', '#7a6a58', 'left'); T(c, b, x + 20, 190, '44px "Lilita One"', '#2f6b3a', 'left'); });
  // listings table
  T(c, 'LATEST LISTINGS', 236, 266, '900 22px "Nunito"', '#3a3530', 'left');
  rr(c, 236, 286, 838, 370, 8); fillStroke(c, '#fff', '#c9c0aa', 2);
  ['ITEM', 'VENDOR', 'PRICE', 'STATUS'].forEach((s, i) => T(c, s, [256, 580, 790, 940][i], 312, '900 17px "Nunito"', '#9a8a78', 'left'));
  const rows = [['Listing #48213', 'greenleaf', '₿ 0.42'], ['Listing #48214', 'nightowl', '₿ 1.10'], ['Listing #48219', 'k_express', '₿ 0.08'], ['Listing #48222', 'docmaker', '₿ 3.75'], ['Listing #48230', 'sunrise77', '₿ 0.61'], ['Listing #48236', 'moonpost', '₿ 0.95']];
  rows.forEach((r, i) => { const y = 352 + i * 50; c.fillStyle = i % 2 ? '#faf7ef' : '#fff'; c.fillRect(240, y - 22, 830, 46); rr(c, 256, y - 16, 34, 32, 4); fillStroke(c, ['#c9955a', '#7fb0d8', '#9fcf7a', '#e0a3c7'][i % 4], INK, 1.5);
    T(c, r[0], 302, y, '900 20px "Nunito"', '#3a3530', 'left'); T(c, r[1], 580, y, '900 20px "Nunito"', '#3a3530', 'left'); T(c, r[2], 790, y, '900 20px "Nunito"', '#2f6b3a', 'left');
    rr(c, 940, y - 14, 92, 28, 14); fillStroke(c, '#d8f0d0', null); T(c, 'LIVE', 986, y + 1, '900 16px "Nunito"', '#2f6b3a'); });
  // mouse cursor
  const cx = 840 + Math.sin(L * 0.9) * 120, cy = 420 + Math.cos(L * 0.7) * 80; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + 34); c.lineTo(cx + 9, cy + 26); c.lineTo(cx + 18, cy + 40); c.lineTo(cx + 24, cy + 36); c.lineTo(cx + 15, cy + 23); c.lineTo(cx + 26, cy + 22); c.closePath(); fillStroke(c, '#fff', INK, 2.5);
}
// Incognito admin page on Lin's laptop
function incognitoScreen(c, t) {
  c.fillStyle = '#1c1830'; c.fillRect(0, 0, 1100, 680);
  c.fillStyle = '#3a2a6a'; c.fillRect(0, 0, 1100, 100); T(c, 'INCOGNITO MARKET', 40, 52, '58px "Lilita One"', '#e6dcff', 'left');
  rr(c, 820, 28, 240, 46, 8); fillStroke(c, '#c7342a', null); T(c, 'ADMIN PANEL', 940, 52, '900 24px "Nunito"', '#fff');
  const orders = 2040 + Math.floor((t * 4.3) % 500);
  [['ORDERS', orders.toLocaleString('en-US')], ['VENDORS', '1,028'], ['WALLET', '₿ ' + (1300 + ((t * 2.1) % 90)).toFixed(1)]].forEach(([a, b], i) => { const x = 40 + i * 350; rr(c, x, 140, 320, 150, 12); fillStroke(c, '#2a2448', '#5a4a9a', 3); T(c, a, x + 24, 180, '900 24px "Nunito"', '#a99ad8', 'left'); T(c, b, x + 24, 244, '56px "Lilita One"', '#fff', 'left'); });
  for (let i = 0; i < 5; i++) { const y = 340 + i * 64; rr(c, 40, y, 1020, 52, 8); fillStroke(c, i % 2 ? '#241f3c' : '#2a2448', null); T(c, `Order #${77410 + i * 13}`, 70, y + 27, '900 24px "Nunito"', '#e6dcff', 'left'); T(c, 'PAID', 980, y + 27, '900 22px "Nunito"', '#6fe08a'); }
}

// ---------- montage sets ----------
function benthallRoom(c, t) {
  room(c, t, { wall: '#34405a', wall2: '#263048', wainscot: 700, floor: '#3a3230', items: (cc) => {
    // night city window
    cc.save(); cc.beginPath(); cc.rect(1180, 140, 560, 420); cc.clip(); const g = cc.createLinearGradient(0, 140, 0, 560); g.addColorStop(0, '#16224a'); g.addColorStop(1, '#5a4a7a'); cc.fillStyle = g; cc.fillRect(1180, 140, 560, 420);
    const r = rng(8); let x = 1170; while (x < 1750) { const bw = 40 + r() * 60, bh = 80 + r() * 260; cc.fillStyle = '#1b2240'; cc.fillRect(x, 560 - bh, bw, bh); for (let yy = 560 - bh + 10; yy < 550; yy += 20) for (let xx = x + 6; xx < x + bw - 8; xx += 14) if (hash(xx * 0.3 + yy) > 0.6) { cc.fillStyle = 'rgba(255,210,130,.8)'; cc.fillRect(xx, yy, 6, 8); } x += bw + 4; }
    cc.restore(); cc.lineWidth = 12; cc.strokeStyle = '#cfd6e0'; cc.strokeRect(1180, 140, 560, 420); cc.lineWidth = 3; cc.strokeStyle = INK; cc.strokeRect(1173, 133, 574, 434); cc.lineWidth = 7; cc.strokeStyle = '#cfd6e0'; cc.beginPath(); cc.moveTo(1460, 140); cc.lineTo(1460, 560); cc.stroke();
    rocketPoster(cc, 250, 150, 300, 400, 'LAUNCH DAY');
    rr(cc, 640, 210, 200, 140, 4); fillStroke(cc, '#efe6d2', INK, 3); T(cc, 'BUILD.', 740, 262, '40px "Lilita One"', '#2a3a7a'); T(cc, 'SHIP.', 740, 310, '40px "Lilita One"', '#c7342a');
  } });
  glowSpot(c, 860, 520, 420, 'rgba(110,200,255,.25)');
}
function deskWithMonitors(c, t, x, top, screens) {
  rr(c, x, top, 560, 24, 4); fillStroke(c, '#5a4334', INK, 3.5); rr(c, x + 20, top + 24, 22, FLOOR - top - 24, 3); fillStroke(c, '#4a372b', INK, 3); rr(c, x + 518, top + 24, 22, FLOOR - top - 24, 3); fillStroke(c, '#4a372b', INK, 3);
  screens.forEach(([sx, col], i) => { const w = 200, h = 130, y = top - 210; monitor(c, x + sx, y, w, h, ([a, b, ww, hh]) => { c.fillStyle = col; c.fillRect(a, b, ww, hh); c.fillStyle = 'rgba(255,255,255,.75)'; for (let l = 0; l < 6; l++) c.fillRect(a + 14, b + 14 + l * 18, 40 + hash(l * 7 + i + Math.floor(t * 3)) * 130, 7); }); glowSpot(c, x + sx + w / 2, y + h / 2, 200, 'rgba(110,200,255,.3)'); });
}
function palmTree(c, x, y, h, t, col = '#2f6b47') {
  c.save(); c.translate(x, y); const sw = Math.sin(t * 0.8 + x) * 6;
  c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-2, -h * 0.5, sw, -h); c.lineTo(sw + 14, -h); c.quadraticCurveTo(12, -h * 0.5, 10, 0); c.closePath(); fillStroke(c, '#8a6a48', INK, 3);
  c.translate(sw + 7, -h); for (let i = 0; i < 8; i++) { c.save(); c.rotate(-Math.PI / 2 + (i - 3.5) * 0.5 + Math.sin(t + i) * 0.03); const L = 130 + (i % 2) * 30; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.5, -28, L, 20); c.quadraticCurveTo(L * 0.5, 4, 0, 0); fillStroke(c, i % 2 ? col : shade(col, 1.2), INK, 2.5); c.restore(); }
  c.restore();
}
function villaDay(c, t) {
  const g = c.createLinearGradient(0, -200, 0, FLOOR); g.addColorStop(0, '#4fa8e0'); g.addColorStop(1, '#f3e6c4'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
  c.beginPath(); c.arc(1600, 150, 60, 0, 7); fillStroke(c, '#ffe08a', null); glowSpot(c, 1600, 150, 300, 'rgba(255,230,150,.6)');
  // far Bangkok towers
  const r = rng(5); let x = -300; while (x < W + 300) { const bw = 60 + r() * 90, bh = 120 + r() * 240; c.fillStyle = 'rgba(120,150,180,.55)'; c.fillRect(x, 560 - bh, bw, bh); x += bw + 10; }
  // white modern villa: two stacked boxes, glass, flat roofs
  rr(c, 520, 300, 920, 380, 2); fillStroke(c, '#f6f4ee', INK, 4); rr(c, 700, 150, 620, 160, 2); fillStroke(c, '#fbfaf6', INK, 4);
  rr(c, 500, 286, 960, 22, 3); fillStroke(c, '#d8d2c4', INK, 3); rr(c, 680, 136, 660, 22, 3); fillStroke(c, '#d8d2c4', INK, 3);
  [[740, 180, 260, 110], [1030, 180, 260, 110], [570, 350, 380, 230], [990, 350, 400, 230]].forEach(([a, b, w, h]) => { rr(c, a, b, w, h, 2); fillStroke(c, '#7fc6dc', INK, 3); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; c.beginPath(); c.moveTo(a + 30, b + h - 20); c.lineTo(a + 90, b + 20); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(a + w / 2, b); c.lineTo(a + w / 2, b + h); c.stroke(); });
  palmTree(c, 380, 700, 420, t); palmTree(c, 1560, 700, 460, t + 2); palmTree(c, 1720, 720, 360, t + 4, '#3a7a50');
  // terrace + pool
  c.fillStyle = '#e8dcc0'; c.fillRect(-400, 680, W + 800, 160); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-400, 680, W + 800, 160);
  c.strokeStyle = 'rgba(0,0,0,.12)'; for (let xx = -380; xx < W + 400; xx += 90) { c.beginPath(); c.moveTo(xx, 680); c.lineTo(xx - 30, 840); c.stroke(); }
  car(c, 40, 830, t, { sport: true, color: '#e9b23a' });
  c.fillStyle = '#2fa6d6'; c.fillRect(-400, 840, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, 840); c.lineTo(W + 400, 840); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4; for (let i = 0; i < 14; i++) { const y = 880 + (i % 4) * 40, x0 = ((i * 260 + t * 30) % 2400) - 300; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(x0 + 40, y - 10, x0 + 80, y); c.stroke(); }
}
function bunker(c, t, o = {}) {
  bg(c, '#4a4f55');
  // arched concrete ribs receding
  for (let i = 0; i < 5; i++) { const s = 1 - i * 0.16, cx = 960, w = 1700 * s, h = 980 * s, y0 = FLOOR - 40 * i; c.strokeStyle = `rgba(30,32,36,${0.5 - i * 0.07})`; c.lineWidth = 26 * s; c.beginPath(); c.moveTo(cx - w / 2, y0); c.lineTo(cx - w / 2, y0 - h * 0.5); c.quadraticCurveTo(cx - w / 2, y0 - h, cx, y0 - h); c.quadraticCurveTo(cx + w / 2, y0 - h, cx + w / 2, y0 - h * 0.5); c.lineTo(cx + w / 2, y0); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 60; i++) c.fillRect(hash(i) * W, hash(i * 3) * 800, 4 + hash(i * 5) * 30, 2);
  // fluorescent tubes
  [520, 960, 1400].forEach(x => { rr(c, x - 110, 70, 220, 18, 9); fillStroke(c, '#f2fbff', INK, 3); glowSpot(c, x, 100, 320, 'rgba(210,240,255,.35)'); });
  // server racks on the right
  serverRack(c, 1240, FLOOR, 150, 520, t, 3); serverRack(c, 1410, FLOOR, 150, 560, t, 4); serverRack(c, 1580, FLOOR, 150, 520, t, 5); serverRack(c, 1750, FLOOR, 150, 560, t, 6);
  glowSpot(c, 1500, 600, 420, 'rgba(90,230,140,.15)');
  // huge round blast door, swung open on the left
  c.save(); c.translate(390, 460); c.beginPath(); c.ellipse(0, 0, 250, 330, 0, 0, 7); fillStroke(c, '#2a2d32', INK, 5);
  c.translate(-70, 0); c.beginPath(); c.ellipse(0, 0, 150, 310, 0, 0, 7); fillStroke(c, '#8a9096', INK, 5); c.beginPath(); c.ellipse(0, 0, 110, 250, 0, 0, 7); fillStroke(c, '#9aa1a8', INK, 3);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * 130, Math.sin(a) * 285, 9, 0, 7); fillStroke(c, '#c9ced6', INK, 2); }
  c.beginPath(); c.arc(0, 0, 50, 0, 7); fillStroke(c, '#5a6066', INK, 4); for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * 2.1 + Math.sin(t * 0.3) * 0.1); rr(c, -6, -88, 12, 88, 5); fillStroke(c, '#c9a032', INK, 2.5); c.restore(); }
  c.restore();
  // hazard stripes at the floor edge
  c.fillStyle = '#3a3d42'; c.fillRect(-400, FLOOR, W + 800, 400); c.save(); c.beginPath(); c.rect(-400, FLOOR, W + 800, 34); c.clip(); for (let x = -400; x < W + 400; x += 60) { c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x + 30, FLOOR); c.lineTo(x, FLOOR + 34); c.lineTo(x - 30, FLOOR + 34); c.closePath(); c.fill(); } c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.moveTo(-400, FLOOR + 34); c.lineTo(W + 400, FLOOR + 34); c.stroke();
}
function onionDome(c, x, y, w, h, col, stripe) {
  rr(c, x - w * 0.42, y, w * 0.84, h * 1.4, 2); fillStroke(c, '#e9d8b4', INK, 3);
  c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + w * 0.7, y - h * 0.5, x + w * 0.5, y); c.lineTo(x - w * 0.5, y); c.quadraticCurveTo(x - w * 0.7, y - h * 0.5, x, y - h); c.closePath(); fillStroke(c, col, INK, 3);
  c.save(); c.clip(); c.strokeStyle = stripe; c.lineWidth = w * 0.12; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * w * 0.22, y + 4); c.quadraticCurveTo(x + i * w * 0.3, y - h * 0.5, x, y - h); c.stroke(); } c.restore();
  c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + w * 0.7, y - h * 0.5, x + w * 0.5, y); c.lineTo(x - w * 0.5, y); c.quadraticCurveTo(x - w * 0.7, y - h * 0.5, x, y - h); c.closePath(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  c.strokeStyle = '#e2b84a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - 40); c.moveTo(x - 12, y - h - 26); c.lineTo(x + 12, y - h - 26); c.stroke();
}
function snowfall(c, t, n = 90) { c.save(); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < n; i++) { const sp = 40 + hash(i * 3) * 50, y = ((hash(i) * 1200 + t * sp) % 1200) - 60, x = ((hash(i * 7) * 2100 + Math.sin(t * 0.8 + i) * 18) % 2100) - 90; c.beginPath(); c.arc(x, y, 2 + hash(i * 5) * 3, 0, 7); c.fill(); } c.restore(); }
function moscow(c, t, L) {
  const g = c.createLinearGradient(0, -200, 0, FLOOR); g.addColorStop(0, '#0f1a3e'); g.addColorStop(1, '#5a6a9a'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
  glowSpot(c, 700, 500, 700, 'rgba(255,190,120,.18)');
  const r = rng(12); let x = -300; while (x < W + 300) { const bw = 70 + r() * 110, bh = 140 + r() * 260; c.fillStyle = '#26305a'; c.fillRect(x, 640 - bh, bw, bh); for (let yy = 640 - bh + 14; yy < 630; yy += 24) for (let xx = x + 8; xx < x + bw - 10; xx += 18) if (hash(xx * 0.7 + yy * 1.3) > 0.62) { c.fillStyle = 'rgba(255,210,140,.75)'; c.fillRect(xx, yy, 8, 10); } x += bw + 8; }
  // the cathedral of coloured onion domes
  rr(c, 360, 470, 640, 200, 2); fillStroke(c, '#b8473a', INK, 4); for (let i = 0; i < 6; i++) { rr(c, 390 + i * 100, 520, 44, 80, 20); fillStroke(c, '#f6d48a', INK, 2.5); }
  onionDome(c, 680, 300, 120, 150, '#e2b84a', '#c7342a'); onionDome(c, 480, 380, 100, 120, '#3f9a5a', '#f3efe4'); onionDome(c, 880, 380, 100, 120, '#3a6fd5', '#f4c542'); onionDome(c, 400, 440, 70, 80, '#c7342a', '#3f9a5a'); onionDome(c, 960, 440, 70, 80, '#7d4698', '#f3efe4');
  glowSpot(c, 680, 400, 300, 'rgba(255,200,120,.2)');
  // snowy ground
  c.fillStyle = '#e6edf6'; c.fillRect(-400, 640, W + 800, 600); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 640); c.lineTo(W + 400, 640); c.stroke();
  c.fillStyle = '#c9d6e8'; for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(hash(i * 9) * W, 700 + hash(i) * 300, 160, 24, 0, 0, 7); c.fill(); }
}
function cashStack(c, x, y, n, k) {   // stacks of banknote bricks, n bricks, k = 0..1 built
  const m = Math.floor(n * clamp(k)); for (let i = 0; i < m; i++) { const yy = y - i * 30; rr(c, x - 70, yy - 30, 140, 30, 4); fillStroke(c, '#7fbf6a', INK, 3); c.fillStyle = '#e8f3d8'; c.fillRect(x - 14, yy - 30, 28, 30); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x - 14, yy - 30, 28, 30); T(c, '$', x - 44, yy - 14, '22px "Lilita One"', '#2f6b3a'); }
}
function classroom(c, t, o = {}) {
  room(c, t, { wall: '#f2e6c8', wall2: '#5a8a9a', wainscot: 680, floor: '#b08a5a', tiles: true, items: (cc) => {
    // window: Caribbean palms and sea
    cc.save(); cc.beginPath(); cc.rect(1500, 130, 340, 300); cc.clip(); const g = cc.createLinearGradient(0, 130, 0, 430); g.addColorStop(0, '#5fb6e8'); g.addColorStop(0.65, '#bfe8f2'); g.addColorStop(0.66, '#2fa6c6'); g.addColorStop(1, '#2a8ab0'); cc.fillStyle = g; cc.fillRect(1500, 130, 340, 300);
    cc.fillStyle = '#4a7a3a'; cc.beginPath(); cc.moveTo(1500, 330); cc.quadraticCurveTo(1580, 240, 1680, 330); cc.closePath(); cc.fill(); palmTree(cc, 1780, 440, 230, t, '#2f7a47'); cc.restore();
    cc.lineWidth = 12; cc.strokeStyle = '#fbf7ea'; cc.strokeRect(1500, 130, 340, 300); cc.lineWidth = 3; cc.strokeStyle = INK; cc.strokeRect(1493, 123, 354, 314);
    // whiteboard
    rr(cc, 110, 150, 760, 420, 6); fillStroke(cc, '#c9ced6', INK, 4); rr(cc, 126, 166, 728, 388, 3); fillStroke(cc, '#fbfdff', INK, 2.5);
    T(cc, 'CYBERCRIME', 490, 220, '62px "Lilita One"', '#c7342a'); T(cc, '& CRYPTOCURRENCY', 490, 282, '46px "Lilita One"', '#2a5ad5');
    btc(cc, 250, 420, 46); cc.strokeStyle = '#2a3a7a'; cc.lineWidth = 6; cc.beginPath(); cc.moveTo(310, 420); cc.lineTo(420, 420); cc.moveTo(400, 404); cc.lineTo(420, 420); cc.lineTo(400, 436); cc.stroke();
    rr(cc, 440, 380, 140, 80, 8); fillStroke(cc, '#f6e6b0', INK, 3); T(cc, 'WALLET', 510, 422, '28px "Lilita One"', INK);
    cc.beginPath(); cc.moveTo(600, 420); cc.lineTo(700, 420); cc.moveTo(680, 404); cc.lineTo(700, 420); cc.lineTo(680, 436); cc.stroke(); T(cc, '?', 760, 420, '90px "Lilita One"', '#c7342a');
    T(cc, 'DAY 2: FOLLOW THE MONEY', 490, 520, '700 40px "Caveat"', '#2a3a7a');
    rr(cc, 150, 572, 680, 12, 3); fillStroke(cc, '#9aa1a8', INK, 2);
    // flag-free notice board
    rr(cc, 1000, 180, 300, 220, 4); fillStroke(cc, '#b08a5a', INK, 3); [[1050, 220, '#fbf7ea'], [1160, 230, '#f6e6b0'], [1090, 300, '#cfe6f6'], [1210, 310, '#fbf7ea']].forEach(([a, b, col]) => { rr(cc, a, b, 80, 64, 2); fillStroke(cc, col, INK, 2); cc.fillStyle = '#c7342a'; cc.beginPath(); cc.arc(a + 40, b + 8, 5, 0, 7); cc.fill(); });
    T(cc, 'TRAINING COURSE', 1150, 160, '900 24px "Nunito"', '#3a5a6a');
  } });
}
function studentDesk(c, x) { rr(c, x - 90, 720, 180, 18, 4); fillStroke(c, '#c9a06a', INK, 3); rr(c, x - 80, 738, 160, 102, 3); fillStroke(c, '#a07850', INK, 3); rr(c, x - 40, 704, 70, 16, 2); fillStroke(c, '#fbf7ea', INK, 2); }
function warRoom(c, t, L, o = {}) {
  room(c, t, { wall: '#2c3a52', wall2: '#1f2a3d', wainscot: 700, floor: '#2a2a30', items: (cc) => {
    // big wall screen with a live map
    rr(cc, 560, 100, 800, 430, 10); fillStroke(cc, '#14181f', INK, 5);
    cc.save(); cc.beginPath(); cc.rect(580, 120, 760, 390); cc.clip(); cc.translate(580, 120); cc.scale(760 / W, 390 / H);
    mapInsert(cc, t, { view: { lon: 15, lat: 30, span: 300 }, vivid: true, local: L, pins: [[-122.4, 37.8], [100.5, 13.7], [7.1, 50.0], [37.6, 55.7], [-61, 14], [4.9, 52.4], [-74, 40.7], [-0.1, 51.5]].map((at, i) => ({ at, t0: 0.3 + i * 0.5 })) });
    cc.restore(); glowSpot(cc, 960, 320, 520, 'rgba(120,190,255,.2)');
    rr(cc, 900, 540, 120, 12, 3); fillStroke(cc, '#3a4250', INK, 2);
    // window with police lights outside
    cc.save(); cc.beginPath(); cc.rect(1480, 160, 340, 360); cc.clip(); cc.fillStyle = '#121a30'; cc.fillRect(1480, 160, 340, 360); policeCar(cc, 1650, 520, t, { s: 0.5, lights: true }); cc.restore();
    cc.lineWidth = 10; cc.strokeStyle = '#8a96a8'; cc.strokeRect(1480, 160, 340, 360); cc.lineWidth = 3; cc.strokeStyle = INK; cc.strokeRect(1475, 155, 350, 370);
    // small corkboard on the left wall
    rr(cc, 110, 170, 330, 260, 4); fillStroke(cc, '#b08a5a', INK, 3); for (let i = 0; i < 6; i++) { rr(cc, 130 + (i % 3) * 100, 190 + Math.floor(i / 3) * 120, 80, 100, 2); fillStroke(cc, i === 4 ? '#3f5878' : '#efe6d2', INK, 2); }
  } });
  const on = Math.floor(t * 3) % 2; glowSpot(c, 1650, 360, 520, on ? 'rgba(255,60,50,.2)' : 'rgba(60,90,255,.2)');
}
function navyHQ(c, t, L, o = {}) {
  const g = c.createLinearGradient(0, -200, 0, FLOOR); g.addColorStop(0, '#5aa0d6'); g.addColorStop(1, '#eaf0e6'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
  [[220, 140, 1], [1500, 90, 0.8]].forEach(([x, y, s], i) => { const xx = x + ((t * 10 * (i + 1)) % 200); c.fillStyle = '#fbfdff'; c.beginPath(); c.arc(xx, y, 40 * s, 0, 7); c.arc(xx + 50 * s, y - 14 * s, 50 * s, 0, 7); c.arc(xx + 100 * s, y, 38 * s, 0, 7); c.fill(); });
  c.fillStyle = '#6f9a5e'; c.fillRect(-400, 700, W + 800, 200);
  // the building: pale stone, columns, pediment
  const x0 = 420, x1 = 1500, top = 300;
  rr(c, x0, top, x1 - x0, FLOOR - top, 2); fillStroke(c, '#eee6d4', INK, 4);
  c.beginPath(); c.moveTo(x0 - 40, top); c.lineTo(960, top - 150); c.lineTo(x1 + 40, top); c.closePath(); fillStroke(c, '#f6f0e2', INK, 4);
  c.beginPath(); c.moveTo(x0 + 20, top - 14); c.lineTo(960, top - 128); c.lineTo(x1 - 20, top - 14); c.closePath(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; c.stroke();
  rr(c, x0 - 30, top - 4, x1 - x0 + 60, 50, 3); fillStroke(c, '#e2d8c2', INK, 3); T(c, 'UNITED STATES NAVY', 960, top + 22, '38px "Lilita One"', '#1d2a5a');
  // navy anchor emblem in the pediment
  c.save(); c.translate(960, top - 62); c.strokeStyle = '#1d2a5a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, 30); c.moveTo(-18, -22); c.lineTo(18, -22); c.moveTo(-30, 12); c.quadraticCurveTo(0, 50, 30, 12); c.stroke(); c.beginPath(); c.arc(0, -42, 8, 0, 7); c.stroke(); c.restore();
  for (let i = 0; i < 8; i++) { const cx = x0 + 70 + i * 134; rr(c, cx - 22, top + 50, 44, FLOOR - top - 90, 4); fillStroke(c, '#f9f5ea', INK, 3); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - 8, top + 60); c.lineTo(cx - 8, FLOOR - 50); c.moveTo(cx + 8, top + 60); c.lineTo(cx + 8, FLOOR - 50); c.stroke(); }
  for (let i = 0; i < 7; i++) { const wx = x0 + 104 + i * 134; rr(c, wx, top + 110, 66, 120, 3); fillStroke(c, '#3a5a7a', INK, 2.5); rr(c, wx, top + 290, 66, 120, 3); fillStroke(c, '#3a5a7a', INK, 2.5); }
  rr(c, x0 - 60, FLOOR - 40, x1 - x0 + 120, 40, 2); fillStroke(c, '#d8cdb6', INK, 3);
  // flag pole with a waving US flag
  const fx = 1660; c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#c9ced6'; c.fillRect(fx - 5, 80, 10, FLOOR - 80); c.strokeRect(fx - 5, 80, 10, FLOOR - 80);
  c.save(); c.translate(fx + 5, 96); const wv = (i) => Math.sin(t * 3 + i * 0.05) * 8; c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= 220; i += 10) c.lineTo(i, wv(i)); for (let i = 220; i >= 0; i -= 10) c.lineTo(i, 140 + wv(i)); c.closePath(); c.save(); c.clip();
  for (let s = 0; s < 7; s++) { c.fillStyle = s % 2 ? '#f6f1e6' : '#c7342a'; c.fillRect(0, -10 + s * 22, 240, 22); } c.fillStyle = '#26345a'; c.fillRect(0, -10, 96, 86); c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(12 + (i % 4) * 24, 6 + Math.floor(i / 4) * 24, 3.5, 0, 7); c.fill(); }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.restore();
  c.fillStyle = '#9a958a'; c.fillRect(-400, FLOOR, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
}
// the pardon document on a desk; sig = 0..1 signature drawn
function pardonDoc(c, t, L, o = {}) {
  c.fillStyle = '#4a3226'; c.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 24; i++) { c.strokeStyle = `rgba(0,0,0,${0.12 + hash(i) * 0.12})`; c.lineWidth = 2 + hash(i * 3) * 4; c.beginPath(); const y = i * 48 + hash(i) * 20; c.moveTo(-300, y); c.bezierCurveTo(500, y + 20, 1300, y - 25, 2220, y + 10); c.stroke(); }
  glowSpot(c, 960, 500, 900, 'rgba(255,220,160,.18)');
  c.save(); c.translate(960, 540); c.rotate(-0.012); c.scale(0.9, 0.9);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-470, -460, 960, 940); rr(c, -480, -470, 960, 940, 4); fillStroke(c, '#f6f0e0', INK, 3);
  c.strokeStyle = '#b89a5a'; c.lineWidth = 6; c.strokeRect(-450, -440, 900, 880); c.lineWidth = 2; c.strokeRect(-436, -426, 872, 852);
  // seal
  c.beginPath(); c.arc(0, -340, 62, 0, 7); fillStroke(c, '#26345a', INK, 3); c.beginPath(); c.arc(0, -340, 46, 0, 7); fillStroke(c, '#d8b65a', '#26345a', 3); T(c, '★', 0, -338, '50px "Lilita One"', '#26345a');
  T(c, 'THE PRESIDENT OF THE UNITED STATES', 0, -240, '900 34px "Nunito"', '#26345a');
  T(c, 'EXECUTIVE GRANT OF CLEMENCY', 0, -192, '30px "Special Elite"', '#4a3a2a');
  T(c, 'BE IT KNOWN THAT I HEREBY GRANT A', 0, -118, '28px "Special Elite"', '#2b2622');
  const hl = clamp(o.hl ?? 0); if (hl > 0) { c.fillStyle = 'rgba(255,214,60,.7)'; rr(c, -330, -84, 660 * easeOut(hl), 64, 6); c.fill(); }
  T(c, 'FULL AND UNCONDITIONAL PARDON', 0, -50, '50px "Lilita One"', '#7a1e18');
  T(c, 'TO', 0, 14, '28px "Special Elite"', '#2b2622');
  T(c, 'ROSS WILLIAM ULBRICHT', 0, 80, '58px "Lilita One"', '#26211f');
  T(c, '21 JANUARY 2025', 0, 156, '30px "Special Elite"', '#4a3a2a');
  c.strokeStyle = '#4a3a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-80, 330); c.lineTo(400, 330); c.stroke(); T(c, 'SIGNED', 160, 356, '22px "Special Elite"', '#7a6a58');
  // signature, drawn stroke by stroke
  const sg = clamp(o.sig ?? 0); if (sg > 0) { c.save(); c.strokeStyle = '#1d2a6a'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); const N = Math.floor(60 * sg);
    for (let i = 0; i <= N; i++) { const q = i / 60, x = -60 + q * 440, y = 300 + Math.sin(q * 26) * 26 * (1 - q * 0.4) - Math.sin(q * 5) * 10; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    if (sg < 1) { const q = N / 60, x = -60 + q * 440, y = 300 + Math.sin(q * 26) * 26 * (1 - q * 0.4) - Math.sin(q * 5) * 10; c.save(); c.translate(x, y); c.rotate(0.7); rr(c, -6, -150, 14, 150, 5); fillStroke(c, '#1d1f26', INK, 2.5); rr(c, -6, -150, 14, 30, 4); fillStroke(c, '#c9a032', INK, 2); c.restore(); }
    c.restore(); }
  c.restore();
}
// tally marks on a cell wall: n marks
function tally(c, x, y, n) { c.save(); c.strokeStyle = 'rgba(240,235,220,.85)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), j = i % 5, gx = x + (g % 8) * 64, gy = y + Math.floor(g / 8) * 70; c.beginPath(); if (j < 4) { c.moveTo(gx + j * 11, gy); c.lineTo(gx + j * 11 + 2, gy + 46); } else { c.moveTo(gx - 6, gy + 36); c.lineTo(gx + 44, gy + 8); } c.stroke(); } c.restore(); }
// a world-map position (same projection as sets.mapInsert)
function mapP(v, lon, lat) { const s = W / v.span, y = Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)), y0 = Math.log(Math.tan(Math.PI / 4 + v.lat * Math.PI / 360)); return [W / 2 + (lon - v.lon) * s, H / 2 - (y - y0) * 180 / Math.PI * s]; }

// ============ SHOTS ============
export default function ({ add, B, nth, end }) {
  const cut = (b, w, n = 1) => (n > 1 ? nth(b, w, n) : B(b, w)) - 0.3;

  // ---------------- c1: the library ----------------
  const tA = B('c1', 'a'), tSci = B('c1', 'science'), tType = B('c1', 'typing');
  const rossSeat = (t, o = {}) => P(ROSS, { x: 1150, y: 840, face: -1, arms: typing(t), glow: { color: 'rgba(110,220,255,.6)', side: -1 }, ...o });
  const patron = (t, L) => P(PATRON, { x: 380, y: 830, s: 0.95, face: -1, arms: [1.9 + Math.sin(L * 1.3) * 0.2, 0.08] });
  const couple = (t, L, loud = 0) => {   // the staged quarrel; loud 0..1 makes it bigger
    const a = Math.sin(t * 5), b = Math.sin(t * 4.3 + 1);
    return [P(MAN, { x: 1470, y: 832, s: 0.96, face: 1, mood: loud > 0.3 ? 'angry' : 'worried', talk: Math.sin(t * 1.6) > 0, arms: [0.3 + loud * 0.4 + a * 0.2, loud > 0.3 ? 2.3 + b * 0.35 : 0.5 + b * 0.25] }),
            P(WOMAN, { x: 1700, y: 832, s: 0.96, face: -1, mood: 'angry', talk: Math.sin(t * 1.6) <= 0, arms: [loud > 0.3 ? 2.2 + a * 0.4 : 0.5 + a * 0.25, 0.3 + loud * 0.5 + b * 0.2] })];
  };
  add(0, 'library outside', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 540, z: 1.1 }, k); libraryExt(c, t);
    const p1 = walkTo(L, 0.2, 4.5, 180, 760), p2 = walkTo(L, 0.6, 4.2, 1760, 1280);
    drawChar(c, P(CROWD(1), { x: p1.x, y: FLOOR + 30, walk: p1.walk, face: 1 }), t); drawChar(c, P(CROWD(4), { x: p2.x, y: FLOOR + 30, walk: p2.walk, face: -1 }), t);
  }, (c, t, k, L) => { dateTag(c, '1 OCTOBER 2013 · SAN FRANCISCO', L - 0.3); }, 0.04);
  add(tA - 0.25, 'ross at table', (c, t, k, L) => { camera(c, { x: 1060, y: 520, z: 1.42 }, { x: 1090, y: 530, z: 1.5 }, k); library(c, t);
    seated(c, rossSeat(t), t); readingTable(c, t);
  }, (c, t, k, L) => { caption(c, '29 YEARS OLD', 1500, 980, t - nth('c1', 'twenty', 2), 2.2, { size: 60 }); }, 0.04, 0.5);
  add(tSci - 0.25, 'sci-fi section wide', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 980, y: 530, z: 1.06 }, k); library(c, t);
    drawChar(c, patron(t, L), t); drawChar(c, P(LIBRARIAN, { x: 1700, y: 832, s: 0.96, face: -1, arms: [1.7 + Math.sin(L * 1.1) * 0.15, 0.1] }), t);
    seated(c, rossSeat(t), t); readingTable(c, t);
  }, null, 0.04);
  add(tType - 0.25, 'typing close', (c, t, k, L) => { camera(c, { x: 1090, y: 600, z: 2.0 }, { x: 1080, y: 590, z: 2.1 }, k); library(c, t);
    seated(c, rossSeat(t, { arms: typing(t, 30) }), t); readingTable(c, t);
  }, null, 0.05);

  // ---------------- c2: the quarrel ----------------
  const tIt = B('c2', 'it'), tTurn = B('c2', 'turns');
  add(B('c2') - 0.2, 'quarrel starts', (c, t, k, L) => { camera(c, { x: 1480, y: 520, z: 1.4 }, { x: 1520, y: 520, z: 1.48 }, k); library(c, t);
    couple(t, L, 0.2 * clamp(L / 2)).forEach(p => drawChar(c, p, t));
    seated(c, rossSeat(t), t); readingTable(c, t);
  }, null, 0.05);
  add(tIt - 0.25, 'quarrel loud', (c, t, k, L) => { camera(c, { x: 1360, y: 540, z: 1.16 }, { x: 1380, y: 545, z: 1.22 }, k); library(c, t);
    const loud = 0.4 + 0.6 * clamp(L / 1.2); couple(t, L, loud).forEach(p => drawChar(c, p, t));
    const turned = t >= tTurn;
    seated(c, rossSeat(t, turned ? { face: 1, arms: [0.15, 0.3], mood: 'worried', glow: null } : {}), t); readingTable(c, t);
  }, (c, t, k, L) => { caption(c, 'LOUD', 1560, 160, t - B('c2', 'loud'), 1.6, { size: 84 }); }, 0.05);

  // ---------------- c3: the grab ----------------
  const tSlide = B('c3', 'slides'), tHand = B('c3', 'hands'), tF = B('c3', 'f');
  add(B('c3') - 0.2, 'laptop slides', (c, t, k, L) => { camera(c, { x: 1120, y: 540, z: 1.12 }, { x: 1100, y: 540, z: 1.18 }, k); library(c, t);
    couple(t, L, 0.9).forEach(p => drawChar(c, p, t));
    // the third person walks up to the table, slides the laptop to herself and lifts it
    const w = walkTo(L, 0.1, Math.max(0.8, tSlide - (B('c3') - 0.2) - 0.2), 320, 790), sl = clamp((t - tSlide) / 0.9), lift = t > tSlide + 0.9;
    seated(c, rossSeat(t, { face: 1, arms: [0.15, 0.3], mood: 'worried', glow: null }), t);
    drawChar(c, P(THIRD, { x: w.x, y: 840, walk: w.walk, face: 1, arms: w.done ? (lift ? [0.1, 0.9] : [0.1, 1.3]) : undefined, hold: lift ? laptopHold : null }), t);
    readingTable(c, t, { lapX: lerp(1010, 900, easeInOut(sl)), laptop: !lift });
  }, (c, t, k, L) => { caption(c, 'A THIRD PERSON', 960, 980, t - B('c3', 'third') + 0.2, 2.2, { size: 62 }); }, 0.05);
  add(tHand - 0.3, 'hand off', (c, t, k, L) => { camera(c, { x: 620, y: 540, z: 1.3 }, { x: 600, y: 545, z: 1.36 }, k); library(c, t);
    const give = clamp((t - tHand - 0.3) / 0.6), w = walkTo(L, 0, 1.0, 120, 380);
    drawChar(c, P(FBI(0), { x: w.x, y: 840, walk: w.walk, face: 1, arms: w.done ? [0.1, 1.1] : undefined, hold: give >= 1 ? laptopHold : null }), t);
    drawChar(c, P(THIRD, { x: 640, y: 840, face: -1, arms: [give < 1 ? 1.1 : 0.2, 0.1], hold: give < 1 ? laptopHold : null, holdSide: -1 }), t);
    const w2 = walkTo(L, 1.2, 2.2, -300, 60); drawChar(c, P(FBI(1), { x: w2.x, y: 840, walk: w2.walk, face: 1 }), t);
    seated(c, P(ROSS, { x: 1150, y: 840, face: 1, arms: [0.15, 0.3], mood: 'worried' }), t); readingTable(c, t, { laptop: false });
  }, (c, t, k, L) => { caption(c, 'FBI', 600, 160, t - tF, 2.4, { size: 110 }); }, 0.05);

  // ---------------- c4: the screen, the cuffs, the name ----------------
  const tSilk = B('c4', 'silk'), tLog = B('c4', 'logged'), tQuiet = B('c4', 'quiet'), tDread = B('c4', 'dread');
  const hands = (c) => { [[-1, 340], [1, 1580]].forEach(([sd, x]) => { c.save(); c.translate(x, 900); c.rotate(sd * -0.5); rr(c, -46, 0, 92, 300, 30); fillStroke(c, '#1f2a3d', INK, 4); c.beginPath(); c.arc(0, -6, 44, 0, 7); fillStroke(c, '#f6f1e7', INK, 4); c.restore(); }); };
  add(B('c4') - 0.2, 'screen in hands', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 520, z: 1.06 }, k); library(c, t, { dim: 0.35 });
    laptopFront(c, 960, 470, 1000, (cc) => adminScreen(cc, t, L, { logged: (t - tLog) / 0.5 })); hands(c);
  }, (c, t, k, L) => { caption(c, 'STILL LOGGED IN', 960, 990, t - tLog, tSilk - tLog + 0.1, { size: 66 }); }, 0.06, 0.3);
  add(tSilk - 0.25, 'admin panel', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 520, z: 1.08 }, k); bg(c, '#20242c');
    const s = 1.4; c.save(); c.translate(960 - 550 * s, 520 - 340 * s); c.scale(s, s); adminScreen(c, t, L + 9, { logged: 1 }); c.restore(); c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(960 - 550 * s, 520 - 340 * s, 1100 * s, 680 * s);
  }, (c, t, k, L) => { caption(c, 'SILK ROAD', 960, 990, t - tSilk, 2.6, { size: 100, fill: '#9fe08a' }); caption(c, 'THE BIGGEST DRUG MARKET EVER', 960, 990, t - B('c4', 'biggest'), tQuiet - B('c4', 'biggest') - 0.3, { size: 70 }); }, 0.04);
  add(tQuiet - 0.3, 'cuffs', (c, t, k, L) => { camera(c, { x: 1080, y: 520, z: 1.4 }, { x: 1100, y: 525, z: 1.48 }, k); library(c, t);
    const cuffK = clamp((L - 0.6) / 0.6);
    drawChar(c, P(FBI(1), { x: 820, y: 840, face: 1, arms: [0.1, 0.9], hold: badgeHold, mood: 'angry' }), t);
    drawChar(c, P(FBI(0), { x: 1240, y: 840, face: -1, arms: [0.9, 1.1], hold: cuffsHold, holdSide: 1, qaSkip: true }), t);
    const r = P(ROSS, { x: 1110, y: 840, face: 0, mood: 'shock', arms: [-0.5 * cuffK, -0.5 * cuffK] }); drawChar(c, r, t); cuffedHands(c, r, t, cuffK);
    tableSide(c, 560, 260, 712, '#7a4e30');
  }, null, 0.05);
  add(tDread - 0.3, 'ross face', (c, t, k, L) => { camera(c, { x: 1110, y: 560, z: 2.2 }, { x: 1110, y: 570, z: 2.32 }, k); library(c, t);
    drawChar(c, P(FBI(0), { x: 1240, y: 840, face: -1, arms: [0.9, 1.1], qaSkip: true }), t);
    const r = P(ROSS, { x: 1110, y: 840, face: 0, mood: L < 1.5 ? 'shock' : 'worried', arms: [-0.5, -0.5] }); drawChar(c, r, t); cuffedHands(c, r, t, 1);
  }, (c, t, k, L) => { nameCard(c, 'ROSS ULBRICHT', 'Silk Road founder', L - 0.3); caption(c, 'THE DREAD PIRATE ROBERTS', 1300, 150, L - 0.1, 9, { size: 66 }); }, 0.05);

  // ---------------- c5: the first king ----------------
  const tKing = B('c5', 'king'), tNot = nth('c5', 'he', 2);
  add(B('c5') - 0.2, 'first king', (c, t, k, L) => { camera(c, { x: 1110, y: 540, z: 1.6 }, { x: 1110, y: 520, z: 1.7 }, k); library(c, t, { dim: 0.62 });
    glowSpot(c, 1110, 520, 420, 'rgba(255,220,150,.35)');
    const r = P(ROSS, { x: 1110, y: 840, face: 0, mood: 'neutral', arms: [0.1, 0.1] }); drawChar(c, r, t);
    const on = clamp((t - tKing + 0.2) / 0.9), off = clamp((t - tNot) / 2.2);
    if (off <= 0) crownOn(c, r, t, on, 1); else { const [hx, hy] = headPos(r, t), e = easeInOut(off); crown(c, hx + e * 520, hy - 90 - e * 300, 0.55 + e * 0.15, e * 0.4, 1); }
  }, (c, t, k, L) => { caption(c, 'THE FIRST KING', 960, 980, t - B('c5', 'first'), tNot - B('c5', 'first'), { size: 80 }); }, 0.1, 0.4);

  // ---------------- c6: the kings who came after ----------------
  const tFormer = B('c6', 'former') - 0.45, tCan = cut('c6', 'young'), tDutch = cut('c6', 'dutchman'), tRus = cut('c6', 'russian'), tLin = cut('c6', 'young', 2), tWhile = B('c6', 'while') - 0.2;
  add(B('c6') - 0.2, 'queue for the crown', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 980, y: 520, z: 1.07 }, k);
    bg(c, '#222a42'); c.fillStyle = 'rgba(255,255,255,.03)'; for (let x = -400; x < W + 400; x += 90) c.fillRect(x, -400, 4, FLOOR + 400);
    c.fillStyle = '#2e3552'; c.fillRect(-400, FLOOR, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
    c.save(); c.globalCompositeOperation = 'screen'; const cg = c.createLinearGradient(0, -100, 0, FLOOR); cg.addColorStop(0, 'rgba(255,214,140,.05)'); cg.addColorStop(1, 'rgba(255,214,140,.28)'); c.fillStyle = cg; c.beginPath(); c.moveTo(1440, -100); c.lineTo(1580, -100); c.lineTo(1760, FLOOR); c.lineTo(1260, FLOOR); c.closePath(); c.fill(); c.restore();
    glowSpot(c, 1510, 560, 520, 'rgba(255,200,110,.35)'); c.fillStyle = 'rgba(255,214,140,.18)'; c.beginPath(); c.ellipse(1510, FLOOR + 30, 260, 40, 0, 0, 7); c.fill();
    // pedestal with the crown
    rr(c, 1420, 620, 180, 220, 4); fillStroke(c, '#3a3f52', INK, 4); rr(c, 1400, 606, 220, 26, 4); fillStroke(c, '#4a5066', INK, 3);
    crown(c, 1510, 540 + Math.sin(t * 2) * 6, 0.9, Math.sin(t) * 0.05, 1);
    for (let i = 4; i >= 0; i--) { const w = walkTo(L, 0.1 + i * 0.25, 3.2, -260 - i * 260, 1180 - i * 240); shadowMan(c, w.x, FLOOR, 1.05, t, { walk: w.walk, hood: i % 2 === 1, rimSide: 1, q: i % 2 === 0 }); }
  }, (c, t, k, L) => { caption(c, 'TEN YEARS', 520, 150, t - B('c6', 'ten'), 2.2, { size: 70 }); }, 0.06, 0.4);
  add(tFormer, 'benthall', (c, t, k, L) => { camera(c, { x: 900, y: 520, z: 1.12 }, { x: 920, y: 525, z: 1.18 }, k); benthallRoom(c, t);
    const b = P(BENTHALL, { x: 1060, y: 840, face: -1, arms: typing(t), glow: { color: 'rgba(110,220,255,.6)', side: -1 } }); drawChar(c, b, t);
    deskWithMonitors(c, t, 560, 700, [[40, '#1f3a5a'], [260, '#24304a']]); crownOn(c, b, t, L / 0.8);
  }, (c, t, k, L) => { tag(c, 'FORMER SPACEX ENGINEER', 960, 990, L - 0.2); }, 0.06, 0.4);
  add(tCan, 'cazes villa', (c, t, k, L) => { camera(c, { x: 1000, y: 560, z: 1.3 }, { x: 1030, y: 565, z: 1.38 }, k); villaDay(c, t);
    const z = P(CAZES, { x: 1120, y: 830, face: 0, mood: 'smug', arms: [0.1, 1.2], hold: glassHold }); drawChar(c, z, t); crownOn(c, z, t, L / 0.8);
  }, (c, t, k, L) => { tag(c, 'A VILLA IN BANGKOK', 960, 990, L - 0.2); }, 0.04, 0.4);
  add(tDutch, 'xennt bunker', (c, t, k, L) => { camera(c, { x: 800, y: 560, z: 1.3 }, { x: 830, y: 570, z: 1.38 }, k); bunker(c, t);
    const x = P(XENNT, { x: 900, y: 840, face: 0, mood: 'smug', ...idle(t, 7) }); drawChar(c, x, t); crownOn(c, x, t, L / 0.8);
  }, (c, t, k, L) => { tag(c, 'A MILITARY BUNKER', 960, 990, L - 0.2); }, 0.08, 0.4);
  add(tRus, 'russian money', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.04 }, { x: 960, y: 530, z: 1.1 }, k); moscow(c, t, L);
    [[1180, 7, 0], [1360, 9, 0.2], [1540, 6, 0.4], [1700, 8, 0.6]].forEach(([x, n, d]) => cashStack(c, x, 880, n, (L - d) / 1.4));
    shadowMan(c, 960, 880, 1.05, t, { hood: true, rim: 'rgba(150,200,255,.9)', rimSide: 1 }); crown(c, 960, 880 - 236 * 1.05 - 120 + Math.sin(t * 2) * 3 - (1 - easeOut(clamp(L / 0.8))) * 220, 0.6, 0, 0.9);
    btc(c, 1260, 640 + Math.sin(t * 2) * 8, 44); btc(c, 1620, 600 + Math.sin(t * 2 + 1) * 8, 38); snowfall(c, t);
  }, (c, t, k, L) => { caption(c, '$5,000,000,000', 960, 170, t - B('c6', 'five'), 2.6, { size: 96, fill: '#9fe08a' }); }, 0.1, 0.4);
  const lin = (t, o = {}) => P(LIN, { x: 960, y: 840, face: -1, arms: [1.8 + Math.sin(t * 2.2) * 0.2, 0.15], hold: markerHold, holdSide: -1, talk: true, ...o });
  const cops = (t) => [1320, 1500, 1680].map((x, i) => P(COP(i), { x, y: 870, face: -1, s: 0.95, ...idle(t, i * 3) }));
  const linDesk = (c, t) => { tableSide(c, 1040, 200, 712, '#8a6a48'); c.save(); c.translate(1140, 652); c.scale(0.16, 0.16); laptopFront(c, 0, 0, 500, (cc) => incognitoScreen(cc, t)); c.restore(); glowSpot(c, 1140, 640, 120, 'rgba(170,120,255,.4)'); };
  add(tLin, 'lin teaching', (c, t, k, L) => { camera(c, { x: 900, y: 540, z: 1.04 }, { x: 920, y: 548, z: 1.1 }, k); classroom(c, t);
    const l = lin(t); drawChar(c, l, t); linDesk(c, t); cops(t).forEach(p => { drawChar(c, p, t); studentDesk(c, p.x - 20); }); crownOn(c, l, t, L / 0.8);
  }, (c, t, k, L) => { tag(c, 'TEACHING POLICE ABOUT CYBERCRIME', 960, 1000, t - B('c6', 'taught')); }, 0.04, 0.4);
  add(tWhile, 'lin laptop', (c, t, k, L) => { camera(c, { x: 1060, y: 590, z: 1.9 }, { x: 1080, y: 595, z: 2.0 }, k); classroom(c, t);
    const l = lin(t, { face: 1, mood: 'smug', talk: false, arms: [0.1, 0.3], hold: null }); drawChar(c, l, t); crownOn(c, l, t, 1);
    tableSide(c, 1040, 200, 712, '#8a6a48'); c.save(); c.translate(1160, 600); c.scale(0.4, 0.4); laptopFront(c, 0, 0, 500, (cc) => incognitoScreen(cc, t)); c.restore(); glowSpot(c, 1160, 600, 200, 'rgba(170,120,255,.45)');
  }, (c, t, k, L) => { caption(c, 'SECRETLY', 960, 160, t - B('c6', 'secretly'), 2.4, { size: 84 }); }, 0.05);

  // ---------------- c7: the hunters ----------------
  const tGet = B('c7', 'getting') - 0.2;
  add(B('c7') - 0.2, 'war room', (c, t, k, L) => { camera(c, { x: 950, y: 530, z: 1.04 }, { x: 960, y: 540, z: 1.1 }, k); warRoom(c, t, L);
    drawChar(c, P(FBI(2), { x: 360, y: 840, face: 1, arms: typing(t, 22), glow: { color: 'rgba(110,200,255,.5)', side: 1 } }), t);
    rr(c, 440, 700, 300, 22, 4); fillStroke(c, '#4a372b', INK, 3); monitor(c, 520, 560, 170, 110, ([a, b, w, h]) => { c.fillStyle = '#1f3a5a'; c.fillRect(a, b, w, h); c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 5; i++) c.fillRect(a + 12, b + 12 + i * 18, 30 + hash(i + Math.floor(t * 3)) * 110, 7); });
    drawChar(c, P(FBI(3), { x: 1010, y: 840, face: -1, arms: [2.3 + Math.sin(t * 2) * 0.1, 0.1], talk: false }), t);
    drawChar(c, P(COP(4), { x: 1300, y: 840, face: -1, arms: [1.5, 0.1], hold: phoneHold, holdSide: -1 }), t);
  }, (c, t, k, L) => { caption(c, 'THE HUNTERS', 960, 990, L - 0.3, 3, { size: 80 }); }, 0.06, 0.4);
  add(tGet, 'corkboard fills', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.08 }, k);
    const ic = (fn) => (cc, x, y, tt) => fn(cc, x, y, tt);
    corkboard(c, t, { local: L, title: 'THE HUNT', cards: [
      { x: 360, y: 420, w: 260, h: 260, title: 'SERVER', icon: ic((cc, x, y) => { cc.save(); cc.translate(-60, y + 70); cc.scale(0.8, 0.8); serverRack(cc, 0, 0, 150, 160, t, 2); cc.restore(); }), at: 0.2, rot: -0.03 },
      { x: 760, y: 440, w: 260, h: 260, title: 'BITCOIN', icon: ic((cc, x, y) => btc(cc, x, y, 56)), at: 0.7, rot: 0.03 },
      { x: 1160, y: 420, w: 260, h: 260, title: 'EMAIL', icon: ic((cc, x, y) => envelope(cc, x, y, 0.6)), at: 1.2, rot: -0.02 },
      { x: 1560, y: 440, w: 260, h: 260, title: 'PARCEL', icon: ic((cc, x, y) => parcel(cc, x, y, 0.75)), at: 1.7, rot: 0.04 },
      { x: 560, y: 780, w: 260, h: 240, title: 'TOR', icon: ic((cc, x, y) => onion(cc, x, y + 6, 0.7)), at: 2.2, rot: 0.02 },
      { x: 1360, y: 780, w: 260, h: 240, kind: 'q', at: 2.7, rot: -0.03 },
    ], strings: [[0, 1, 0.9], [1, 2, 1.4], [2, 3, 1.9], [1, 4, 2.4], [3, 5, 2.9]] });
  }, null, 0.04, 0.4);

  // ---------------- c8: the Wall of Kings (title) ----------------
  const tEvery = B('c8', 'every');
  add(B('c8') - 0.2, 'wall of kings pins', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.05 }, k);
    wallOfKings(c, t, L, { upTo: 7, pinAt: { 0: 0.3, 1: 0.75, 2: 1.2, 3: 1.65, 4: 2.1, 5: 2.55, 6: 3.0 }, silhouette: { 5: 1 } });
  }, (c, t, k, L) => { caption(c, 'THE ENTIRE HISTORY OF THE DARK WEB', 960, 990, t - B('c8', 'entire') + 0.2, tEvery - B('c8', 'entire') - 0.1, { size: 64 }); }, 0.04, 0.4);
  add(tEvery - 0.2, 'every king', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 0.9 }, { x: 960, y: 520, z: 0.98 }, k);
    wallOfKings(c, t, L, { upTo: 7, silhouette: { 5: 1 } });
    const f = clamp((t - B('c8', 'fell')) / 0.8); if (f > 0) { c.fillStyle = `rgba(120,10,10,${0.25 * f})`; c.fillRect(-400, -400, W + 800, H + 800); }
  }, (c, t, k, L) => { caption(c, 'EVERY KING. EVERY EMPIRE.', 960, 1005, t - tEvery, 9, { size: 70 }); }, 0.04);

  // ---------------- c9: the twist ----------------
  const tThe = nth('c9', 'the', 2) - 0.2, tBuilt = B('c9', 'built');
  add(B('c9') - 0.2, 'onion twist', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 530, z: 1.1 }, k); bg(c, '#221a36'); glowSpot(c, 960, 520, 700, 'rgba(170,90,255,.3)');
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + t * 0.25, x = 960 + Math.cos(a) * 560, y = 520 + Math.sin(a) * 300; c.save(); c.globalAlpha = 0.85; rr(c, x - 150, y - 26, 300, 52, 10); fillStroke(c, '#2e2650', '#7d6ab8', 3); T(c, ['x7f2kq9vbn3ltw8a', 'kbvbh4kdzr1ha2ht', 'qzbkwswfv5k2oj5d', 'pwoah7foa6au2pul', 'dumlq77fgflduiud', 'm3rt9cx0p2ys7ewn', 'j8vn2rq5te4lkb1z', 'h6ca1ofy9wz3ud7m'][i] + '.onion', x, y + 2, '900 19px "Nunito"', '#d8ccff'); c.restore(); }
    onion(c, 960, 540, 2.6 + Math.sin(t * 1.5) * 0.05, Math.sin(t * 0.8) * 0.06);
  }, (c, t, k, L) => { caption(c, 'THE STRANGEST TWIST', 960, 1000, t - B('c9', 'strangest') + 0.2, tThe - B('c9', 'strangest'), { size: 72 }); }, 0.05, 0.4);
  add(tThe, 'built by the navy', (c, t, k, L) => { camera(c, { x: 960, y: 500, z: 1.0 }, { x: 960, y: 510, z: 1.07 }, k); navyHQ(c, t, L);
    [0, 1, 2].forEach(i => { const w = walkTo(L, 0.2, 4.2, -140 - i * 250, 700 - i * 250); drawChar(c, P(NAVY(i), { x: w.x, y: FLOOR + 40, walk: w.walk, face: 1, s: 0.95 }), t); });
    const op = clamp((t - tBuilt) / 0.5); if (op > 0) { c.save(); c.translate(960, 90); c.scale(pop(op), pop(op)); glowSpot(c, 0, 0, 200, 'rgba(170,90,255,.5)'); onion(c, 0, 0, 0.8); c.restore(); }
  }, (c, t, k, L) => { caption(c, 'BUILT BY THE AMERICAN GOVERNMENT', 960, 1000, t - tBuilt, 9, { size: 70 }); }, 0.03, 0.4);

  // ================= CLOSING =================
  // e1: back to the library, the table empty
  add(B('e1') - 0.1, 'empty library', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.0 }, { x: 1040, y: 540, z: 1.1 }, k); library(c, t);
    const w = walkTo(L, 0.5, 5, 1560, 1700); drawChar(c, P(LIBRARIAN, { x: w.x, y: 832, s: 0.96, walk: w.walk, face: w.moving ? 1 : -1, arms: w.done ? [1.7 + Math.sin(L * 1.1) * 0.15, 0.1] : undefined }), t);
    rr(c, 1124, 790, 112, 14, 4); fillStroke(c, '#7a4e30', INK, 3); rr(c, 1188, 640, 16, 150, 4); fillStroke(c, '#6a4228', INK, 3); [1130, 1218].forEach(lx => { rr(c, lx, 804, 12, 36, 3); fillStroke(c, '#5a3a22', INK, 2.5); }); readingTable(c, t, { laptop: false });
  }, null, 0.04, 0.6);
  // e2: eleven years, the pardon, the gate
  const tThen = B('e2', 'then') - 0.2, tPardon = B('e2', 'pardon'), tWalk = B('e2', 'walked') - 0.8;
  add(B('e2') - 0.2, 'eleven years inside', (c, t, k, L) => { camera(c, { x: 900, y: 520, z: 1.12 }, { x: 920, y: 520, z: 1.18 }, k); cell(c, t);
    tally(c, 160, 300, Math.min(80, Math.floor(L * 18))); drawChar(c, P(ROSS_OLD, { x: 1150, y: 840, face: 0, mood: 'sad', ...idle(t, 2), color: '#c9772f' }), t);
  }, (c, t, k, L) => { caption(c, '11 YEARS', 1500, 170, t - B('e2', 'eleven'), 3, { size: 90 }); }, 0.06, 0.5);
  add(tThen, 'pardon', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.08 }, k);
    pardonDoc(c, t, L, { hl: (t - B('e2', 'full')) / 0.8, sig: (t - tPardon) / 1.4 });
  }, (c, t, k, L) => { dateTag(c, '21 JANUARY 2025', L - 0.3); }, 0.04, 0.5);
  add(tWalk, 'walks out free', (c, t, k, L) => { camera(c, { x: 1000, y: 520, z: 1.12 }, { x: 1060, y: 530, z: 1.18 }, k); prisonGate(c, t, { open: easeInOut(clamp(L / 0.8)) });
    glowSpot(c, 1200, 200, 700, 'rgba(255,236,180,.35)');
    const w = walkTo(L, 0.5, 4.5, 960, 1500); drawChar(c, P(ROSS_OLD, { x: w.x, y: FLOOR + 30, walk: w.walk, face: w.moving ? 1 : 0, mood: 'smug', color: '#5d7f9e' }), t);
  }, (c, t, k, L) => { caption(c, 'FREE', 1500, 170, t - B('e2', 'free'), 2.5, { size: 110, fill: '#9fe08a' }); }, 0.03, 0.5);
  // e3: the fates of the kings who came after
  const tAlex = B('e3', 'alexandre') - 0.3, tPh = B('e3', 'pharaoh') - 0.3;
  const fates = (t) => ({ 0: 0, 2: (t - B('e3', 'died')) / 0.6, 4: (t - B('e3', 'life')) / 0.6, 6: (t - B('e3', 'thirty')) / 0.6, 3: (t - B('e3', 'almost')) / 0.6 });
  const pardoned = (c, k) => stamp(c, 'PARDONED', 420, 446, k, -0.14, '#2f8f4e', 34);
  add(B('e3') - 0.2, 'wall after him', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 900, y: 520, z: 1.06 }, k);
    wallOfKings(c, t, L, { upTo: 7, fates: fates(t) }); pardoned(c, (L - 0.4) / 0.6);
  }, null, 0.04, 0.5);
  add(tAlex, 'cazes and hydra', (c, t, k, L) => { camera(c, { x: 1230, y: 630, z: 1.5 }, { x: 1240, y: 640, z: 1.58 }, k);
    wallOfKings(c, t, L, { upTo: 7, fates: fates(t) }); pardoned(c, 1);
  }, null, 0.04);
  add(tPh, 'pharaoh and xennt', (c, t, k, L) => { camera(c, { x: 960, y: 560, z: 1.06 }, { x: 960, y: 550, z: 1.0 }, k);
    wallOfKings(c, t, L, { upTo: 7, fates: fates(t) }); pardoned(c, 1);
  }, null, 0.04);
  // e4: the navy built it; the government kept him eleven years
  const tGave = B('e4', 'gave') - 0.25, tGov = B('e4', 'government') - 0.35;
  add(B('e4') - 0.2, 'navy again', (c, t, k, L) => { camera(c, { x: 960, y: 500, z: 1.06 }, { x: 960, y: 500, z: 1.0 }, k); navyHQ(c, t, L);
    [0, 1].forEach(i => { const w = walkTo(L, 0.2 + i * 0.6, 3.2, 1900 + i * 200, 1150 + i * 230); drawChar(c, P(NAVY(i + 3), { x: w.x, y: FLOOR + 40, walk: w.walk, face: -1, s: 0.95 }), t); });
    c.save(); c.translate(960, 90); glowSpot(c, 0, 0, 200, 'rgba(170,90,255,.5)'); onion(c, 0, 0, 0.8 * pop(clamp(L / 0.5))); c.restore();
  }, (c, t, k, L) => { caption(c, 'A HIDING PLACE FOR SPIES', 960, 1000, t - B('e4', 'hiding'), tGave - B('e4', 'hiding'), { size: 66 }); }, 0.03, 0.5);
  const V = { lon: 15, lat: 25, span: 330 }, cities = [[-77, 38.9], [-122.4, 37.8], [-0.1, 51.5], [2.3, 48.9], [13.4, 52.5], [37.6, 55.7], [139.7, 35.7], [-46.6, -23.5], [28, -26.2], [77.2, 28.6], [151.2, -33.9], [-99.1, 19.4], [100.5, 13.7], [31.2, 30], [-58.4, -34.6], [116.4, 39.9]];
  add(tGave, 'given to the world', (c, t, k, L) => { camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 }, k); mapInsert(c, t, { view: V, vivid: true, local: L });
    cities.forEach(([lon, lat], i) => { const p = clamp((L - 0.2 - i * 0.14) / 0.35); if (p <= 0) return; const [x, y] = mapP(V, lon, lat); c.save(); c.translate(x, y); glowSpot(c, 0, 0, 70, 'rgba(170,90,255,.45)'); onion(c, 0, 0, 0.34 * pop(p)); c.restore(); });
  }, (c, t, k, L) => { caption(c, 'THE WHOLE WORLD', 960, 1000, t - B('e4', 'whole'), tGov - B('e4', 'whole'), { size: 76 }); }, 0.04, 0.5);
  add(tGov, 'eleven years behind bars', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 1.06 }, { x: 960, y: 520, z: 1.12 }, k); cell(c, t);
    const yr = Math.min(2025, 2013 + Math.floor(clamp((L - 0.5) / Math.max(1, B('e4', 'bars') - tGov - 0.6)) * 12));
    rr(c, 160, 240, 300, 250, 6); fillStroke(c, '#fbf7ea', INK, 4); rr(c, 160, 240, 300, 70, 6); fillStroke(c, '#c7342a', INK, 4); T(c, 'YEAR', 310, 276, '40px "Lilita One"', '#fff'); T(c, String(yr), 310, 400, '110px "Lilita One"', INK);
    drawChar(c, P(ROSS_OLD, { x: 760, y: 840, face: 0, mood: 'sad', ...idle(t, 4), color: '#c9772f' }), t);
    cellFront(c, clamp((t - B('e4', 'bars') + 0.3) / 0.8), { x0: 500, door0: 500, doorW: 900, x1: 1400 });
  }, (c, t, k, L) => { caption(c, '11 YEARS', 1500, 170, t - B('e4', 'eleven'), 3, { size: 90 }); }, 0.08, 0.5);
  // e5: the full wall; then he just goes home
  const tHome = B('e5', 'the') - 0.3;
  add(B('e5') - 0.2, 'every fate', (c, t, k, L) => { camera(c, { x: 960, y: 520, z: 0.88 }, { x: 960, y: 520, z: 0.94 }, k);
    wallOfKings(c, t, L, { upTo: 7, showFates: true, fates: { 0: 0 } }); pardoned(c, 1);
    crown(c, 420, 240 + Math.sin(t * 1.5) * 2, 0.6, -0.1, 0.5);
  }, (c, t, k, L) => { [['CAUGHT', 'caught', 560], ['DEAD', 'dead', 960], ['LOCKED AWAY', 'locked', 1360]].forEach(([s, w, x]) => caption(c, s, x, 1015, t - B('e5', w), 9, { size: 62, fill: '#ff8a7a' })); }, 0.04, 0.5);
  add(tHome, 'just went home', (c, t, k, L) => { camera(c, { x: 860, y: 520, z: 1.2 }, { x: 1040, y: 530, z: 1.16 }, k); cityStreet(c, t, { sky0: '#f0b27a', sky1: '#f8e4c2' });
    glowSpot(c, 1500, 180, 700, 'rgba(255,200,120,.35)'); glowSpot(c, 1109, 740, 160, 'rgba(255,214,150,.35)');
    car(c, 1420, FLOOR + 120, t, { color: '#7f9db0', lights: false });
    const w = walkTo(L, 0.2, 4.2, 380, 1108), wave = clamp((L - 4.6) / 0.4);
    drawChar(c, P(ROSS_OLD, { x: w.x, y: FLOOR + 30, walk: w.walk, face: w.moving ? 1 : 0, mood: w.done ? 'smug' : 'neutral', color: '#5d7f9e', arms: w.done ? [0.1, 0.1 + wave * (2.3 + Math.sin(t * 5) * 0.25 * wave)] : undefined }), t);
  }, null, 0.03, 0.6);
}
