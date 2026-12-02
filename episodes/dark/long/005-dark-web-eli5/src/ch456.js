// 005 chapters FOUR (52-58: the post), FIVE (59-66: exit scams and fake services) and SIX (67-76: how people get caught).
// Every time is cued from the narration (B / nth / end), never absolute seconds.
import { W, H, INK, YEL, RED, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rr, fillStroke, shade, textOutlined } from '/prototypes/casefile2d/engine.js';
import { mapInsert } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, windowFrame, plant, bookshelf, tableSide, laptopSide, cabinet, wallClock, frameArt, flag } from '/prototypes/casefile2d/sets2.js';
import { bubble } from '/prototypes/casefile2d/sets3.js';
import { monitor } from '/prototypes/casefile2d/sets5.js';
import { mugHold } from '/prototypes/casefile2d/sets7.js';
import { VENDOR, BUYER, GROWNUP, KID1, KID2, TEACHER, POSTIE, AGENT, COP, DUTCH, CROWD, T, deskBg, walkTo, idle, btc, stamp, tick, photo, onion, envelope, sweets, footballCard, parcel, chapterCard, glowSpot } from './common.js';

// ---------- local cast ----------
const CLERK = { name: 'Clerk', hair: 'long', hairColor: '#2a1c16', outfit: 'shirt', color: '#c9483a', legs: '#2f3440', glasses: true, id: 571 };
const VERTO = { name: 'Verto', hair: 'beanie', capColor: '#121318', outfit: 'hoodie', color: '#24222c', legs: '#15161b', mood: 'smug', id: 572 };
const KIMBLE = { name: 'Kimble', hair: 'beanie', capColor: '#3a1416', outfit: 'hoodie', color: '#2e2026', legs: '#17151a', mood: 'smug', glasses: true, id: 573 };
const SCAMMER = { name: 'Scammer', hair: 'messy', hairColor: '#2a1c14', outfit: 'hoodie', color: '#4a5a3a', legs: '#23262d', stubble: true, mood: 'smug', id: 574 };
const VIEWER = { name: 'Viewer', hair: 'side', hairColor: '#5a3a22', outfit: 'tee', color: '#5a4a8a', legs: '#2a2b33', id: 575 };
const THIEF = { name: 'Thief', hair: 'beanie', capColor: '#2a2a33', outfit: 'tee', color: '#3a3f4a', legs: '#22242a', mood: 'smug', id: 576 };

// ---------- helpers ----------
const P = (c, who, o, t) => drawChar(c, { ...who, ...o }, t);
// idle sway that keeps a facing direction (idle() can glance to the front)
const I = (t, id, f) => { const d = idle(t, id); return { arms: d.arms, face: d.face === 0 ? 0 : f }; };
// world position of a hand (feet at x,y; scale s; facing f; arms [l, r]; side -1 left / 1 right)
const hand = (x, y, s, f, arms, side) => { const ang = arms[side < 0 ? 0 : 1], th = (f === 0 ? -side * ang : -f * ang) - side * 0.1; return [x + s * (side * 38 - 76 * Math.sin(th)), y + s * (-160 + 76 * Math.cos(th))]; };
const sky = (c, a, b, y1 = FLOOR) => { const g = c.createLinearGradient(0, -300, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-400, -400, W + 800, y1 + 400); };
function cloud(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); [[0, 0, 50], [48, -20, 44], [96, 0, 46], [48, 14, 40]].forEach(([a, b, r]) => { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); }); c.fill(); c.restore(); }
function bricks(c, x, y, w, h, base, seed = 1, line = 'rgba(60,25,15,.22)') {
  c.fillStyle = base; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let yy = y, r = 0; yy < y + h; yy += 22, r++) for (let xx = x - (r % 2) * 24; xx < x + w; xx += 48) { const v = hash(seed * 13 + r * 31 + xx * 0.7); if (v > 0.78) { c.fillStyle = v > 0.9 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.09)'; c.fillRect(xx + 2, yy + 2, 44, 18); } }
  c.strokeStyle = line; c.lineWidth = 2; c.beginPath(); for (let yy = y, r = 0; yy < y + h; yy += 22, r++) { c.moveTo(x, yy); c.lineTo(x + w, yy); for (let xx = x - (r % 2) * 24; xx < x + w; xx += 48) { c.moveTo(xx, yy); c.lineTo(xx, yy + 22); } } c.stroke(); c.restore();
}
function sash(c, x, y, w, h, o = {}) {
  rr(c, x - 12, y - 18, w + 24, 16, 2); fillStroke(c, '#e8e0cc', INK, 2.5);
  rr(c, x, y, w, h, 2); fillStroke(c, '#f4f1ea', INK, 3);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.lit ? '#ffe0a0' : '#9cc4dc'); g.addColorStop(1, o.lit ? '#f0b060' : '#55788f'); c.fillStyle = g; c.fillRect(x + 8, y + 8, w - 16, h - 16);
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(x + 8, y + h * 0.55); c.lineTo(x + w * 0.5, y + 8); c.lineTo(x + w * 0.68, y + 8); c.lineTo(x + 8, y + h * 0.8); c.fill();
  if (o.curtain) { c.fillStyle = o.curtain; [-1, 1].forEach(sd => { const x0 = sd < 0 ? x + 8 : x + w - 8; c.beginPath(); c.moveTo(x0, y + 8); c.lineTo(x0 - sd * w * 0.24, y + 8); c.quadraticCurveTo(x0 - sd * w * 0.1, y + h * 0.5, x0 - sd * w * 0.2, y + h - 8); c.lineTo(x0, y + h - 8); c.closePath(); fillStroke(c, o.curtain, INK, 2); }); }
  c.strokeStyle = '#f4f1ea'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
  rr(c, x - 14, y + h, w + 28, 14, 2); fillStroke(c, '#e8e0cc', INK, 2.5);
}
function onionIcon(c, x, y, s = 0.16) { onion(c, x, y, s); }
// browser window chrome with an onion address bar
function browserWin(c, x, y, w, h, url, o = {}) {
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, x + 14, y + 18, w, h, 16); c.fill();
  rr(c, x, y, w, h, 16); fillStroke(c, o.bg || '#f4f1ea', INK, 5);
  c.save(); rr(c, x, y, w, 66, 16); c.clip(); c.fillStyle = o.bar || '#3a3346'; c.fillRect(x, y, w, 66); c.restore();
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + 66); c.lineTo(x + w, y + 66); c.stroke();
  ['#e06a5a', '#e6c35a', '#7cc07a'].forEach((col, i) => { c.beginPath(); c.arc(x + 38 + i * 32, y + 33, 10, 0, 7); fillStroke(c, col, INK, 2); });
  rr(c, x + 150, y + 14, w - 190, 38, 19); fillStroke(c, '#221d2a', INK, 2); onionIcon(c, x + 178, y + 35, 0.17);
  T(c, url, x + 202, y + 34, '900 24px "Nunito"', '#cfc6dc', 'left');
}
// crayon arrow drawn out with p 0..1
function crayonArrow(c, x0, y0, x1, y1, p, col = RED) {
  if (p <= 0) return; p = easeOut(clamp(p)); const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
  c.save(); c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0);
  for (let i = 1; i <= 12; i++) { const q = i / 12 * p; c.lineTo(lerp(x0, x1, q), lerp(y0, y1, q) + Math.sin(i * 2.1) * 3); } c.stroke();
  if (p > 0.85) { const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.moveTo(x - 26 * Math.cos(a - 0.55), y - 26 * Math.sin(a - 0.55)); c.lineTo(x, y); c.lineTo(x - 26 * Math.cos(a + 0.55), y - 26 * Math.sin(a + 0.55)); c.stroke(); }
  c.restore();
}
// a paper card taped to the board that pops in; lt = seconds since it appeared
function pinCard(c, x, y, w, h, rot, lt, label, content) {
  if (lt <= 0) return; const s = pop(clamp(lt / 0.4)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 + 9, -h / 2 + 11, w, h); rr(c, -w / 2, -h / 2, w, h, 6); fillStroke(c, '#fbf7ec', INK, 4);
  c.save(); c.rotate(-0.06); c.fillStyle = 'rgba(240,222,160,.9)'; c.fillRect(-42, -h / 2 - 16, 84, 30); c.restore();
  content(c); if (label) T(c, label, 0, h / 2 - 34, `${label.length > 14 ? 28 : 34}px "Lilita One"`, INK);
  c.restore();
}
// paper tag with a label (names on screen)
function tag(c, s, x, y, k = 1, col = '#f6efdd', size = 40) { if (k <= 0) return; c.save(); c.globalAlpha = clamp(k / 0.25); c.font = `${size}px "Lilita One"`; const w = c.measureText(s).width + 44; c.translate(x, y); c.rotate(-0.03); c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, -w / 2 + 5, -size * 0.75 + 6, w, size * 1.5, 8); c.fill(); rr(c, -w / 2, -size * 0.75, w, size * 1.5, 8); fillStroke(c, col, INK, 3.5); T(c, s, 0, 3, `${size}px "Lilita One"`, INK); c.restore(); }
// music note
function note(c, x, y, a, s = 1) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 10, 7, -0.4, 0, 7); c.fill(); c.fillRect(7, -36, 4, 36); c.beginPath(); c.moveTo(11, -36); c.quadraticCurveTo(24, -28, 20, -14); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.restore(); }
// candle box (the "something boring"); open 0..1 lid
function candleBox(c, x, y, s = 1, open = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-72, -2, 150, 10);
  rr(c, -75, -130, 150, 130, 4); fillStroke(c, '#f2e2c4', INK, 4);
  rr(c, -62, -112, 124, 70, 4); fillStroke(c, '#c9a2d8', INK, 3);
  rr(c, -14, -100, 28, 48, 4); fillStroke(c, '#fbf3e6', INK, 2.5); c.fillStyle = '#f2a13a'; c.beginPath(); c.ellipse(0, -108, 6, 10, 0, 0, 7); c.fill();
  T(c, 'VANILLA', 0, -30, '22px "Lilita One"', '#7a4a8a'); T(c, 'CANDLE', 0, -10, '900 15px "Nunito"', '#7a4a8a');
  c.save(); c.translate(-75, -130); c.rotate(-open * 1.9); rr(c, 0, -10, 150, 12, 3); fillStroke(c, '#e8d2ac', INK, 3); c.restore();
  c.restore();
}
// clear vacuum pouch; tight 0..1
function pouch(c, x, y, s = 1, tight = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); const p = 1 - tight * 0.32;
  c.beginPath(); c.moveTo(-52 * p, 0); c.quadraticCurveTo(-60 * p, -40 * p, -48 * p, -80 * p); c.lineTo(48 * p, -80 * p); c.quadraticCurveTo(60 * p, -40 * p, 52 * p, 0); c.closePath(); fillStroke(c, 'rgba(225,240,248,.75)', INK, 3);
  c.fillStyle = '#e9e4f2'; [[-18, -26], [8, -36], [22, -18], [-4, -14], [-24, -50], [14, -56]].forEach(([a, b]) => { c.beginPath(); c.arc(a * p, b * p, 9 * (0.8 + tight * 0.2), 0, 7); fillStroke(c, '#eeeaf6', '#8a8296', 1.5); });
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-36 * p, -64 * p); c.lineTo(-30 * p, -20 * p); c.stroke();
  if (tight > 0.2) { c.strokeStyle = 'rgba(80,90,110,.35)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-40 * p + i * 18 * p, -6); c.lineTo(-34 * p + i * 16 * p, -72 * p); c.stroke(); } }
  rr(c, -54 * p, -88 * p, 108 * p, 10, 3); fillStroke(c, '#cfd8de', INK, 2);
  c.restore();
}

// ---------- SETS ----------
// UK terraced street, daytime. o.open: { i, k } door i swings open by k
function terraceStreet(c, t, o = {}) {
  sky(c, '#6fa9d8', '#e4eef0', 600);
  [[0, 70, 0.9], [620, 40, 1.1], [1280, 90, 0.8], [1880, 50, 1]].forEach(([x, y, s]) => cloud(c, x + t * 7 % 2600 - 200, y, s));
  // far rooftops
  c.fillStyle = '#9aa8b4'; c.beginPath(); c.moveTo(-400, 260); for (let x = -400; x < W + 400; x += 120) { c.lineTo(x, 200 + hash(x) * 40); c.lineTo(x + 60, 170 + hash(x + 1) * 50); } c.lineTo(W + 400, 600); c.lineTo(-400, 600); c.fill();
  const doors = ['#2b4f8a', '#3f7a4a', '#c7342a', '#d9a032', '#6a3f7a', '#2f7a72', '#8a2f4a'], cur = ['#c9483a', '#e0b04a', '#7d6ab8', '#3fae7e', '#d97a3a', '#4a8ad5', '#e85a9a'];
  for (let i = 0; i < 7; i++) {
    const x = -320 + i * 380, w = 380, top = 240, brick = ['#b5523c', '#a65a44', '#c06a4c', '#9c4a38'][i % 4];
    // roof + chimney
    c.beginPath(); c.moveTo(x - 6, top); c.lineTo(x + 24, top - 74); c.lineTo(x + w - 24, top - 74); c.lineTo(x + w + 6, top); c.closePath(); fillStroke(c, '#525866', INK, 3);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); for (let yy = top - 60; yy < top; yy += 14) { c.moveTo(x + 10, yy); c.lineTo(x + w - 10, yy); } c.stroke();
    bricks(c, x + w - 80, top - 150, 64, 80, shade(brick, 0.9), i + 40); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x + w - 80, top - 150, 64, 80);
    [x + w - 70, x + w - 44].forEach(px => { rr(c, px, top - 176, 18, 28, 3); fillStroke(c, '#c96a3a', INK, 2.5); });
    rr(c, x + w - 88, top - 156, 80, 12, 2); fillStroke(c, '#d8cdb6', INK, 2.5);
    // wall
    bricks(c, x, top, w, FLOOR - top, brick, i + 1); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, top, w, FLOOR - top);
    rr(c, x - 4, top - 6, w + 8, 14, 2); fillStroke(c, '#e8e0cc', INK, 2.5);
    sash(c, x + 44, top + 50, 120, 150, { curtain: cur[i] }); sash(c, x + 220, top + 50, 120, 150, { curtain: cur[(i + 3) % 7] });
    // bay window
    c.beginPath(); c.moveTo(x + 26, FLOOR - 340); c.lineTo(x + 206, FLOOR - 340); c.lineTo(x + 222, FLOOR - 320); c.lineTo(x + 222, FLOOR - 60); c.lineTo(x + 10, FLOOR - 60); c.lineTo(x + 10, FLOOR - 320); c.closePath(); fillStroke(c, '#efe8d8', INK, 3);
    [[x + 22, 54], [x + 84, 64], [x + 156, 54]].forEach(([wx, ww]) => { const g = c.createLinearGradient(0, FLOOR - 320, 0, FLOOR - 120); g.addColorStop(0, '#9cc4dc'); g.addColorStop(1, '#4f7088'); c.fillStyle = g; c.fillRect(wx, FLOOR - 316, ww, 196); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(wx, FLOOR - 316, ww, 196); c.fillStyle = cur[i]; c.fillRect(wx + 2, FLOOR - 314, ww - 4, 24); });
    rr(c, x + 4, FLOOR - 124, 226, 14, 2); fillStroke(c, '#e8e0cc', INK, 2.5);
    // door with fanlight, number, letterbox, step
    const dx = x + 240, dy = FLOOR - 290, dw = 100, dh = 266, ok = o.open && o.open.i === i ? clamp(o.open.k) : 0;
    rr(c, dx - 12, dy - 66, dw + 24, dh + 66, 3); fillStroke(c, '#efe8d8', INK, 3);
    c.beginPath(); c.moveTo(dx, dy); c.arc(dx + dw / 2, dy, dw / 2, Math.PI, 0); c.closePath(); fillStroke(c, '#ffe6a8', INK, 2.5);
    c.strokeStyle = INK; c.lineWidth = 2; for (let a = 1; a < 4; a++) { c.beginPath(); c.moveTo(dx + dw / 2, dy); c.lineTo(dx + dw / 2 - Math.cos(a * Math.PI / 4) * dw / 2, dy - Math.sin(a * Math.PI / 4) * dw / 2); c.stroke(); }
    if (ok > 0) { const g = c.createLinearGradient(dx, 0, dx + dw, 0); g.addColorStop(0, '#5a3f2e'); g.addColorStop(1, '#2e2018'); c.fillStyle = g; c.fillRect(dx, dy, dw, dh); glowSpot(c, dx + dw / 2, dy + 60, 120, 'rgba(255,210,140,.45)'); }
    const lw = dw * (1 - 0.78 * ok);
    rr(c, dx, dy, lw, dh, 2); fillStroke(c, shade(doors[i], ok > 0 ? 0.8 : 1), INK, 3);
    if (ok < 0.4) {
      c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; [[14, 16, 30, 96], [56, 16, 30, 96], [14, 130, 30, 110], [56, 130, 30, 110]].forEach(([a, b, ww, hh]) => { rr(c, dx + a, dy + b, ww, hh, 2); c.stroke(); });
      rr(c, dx + 26, dy + 118, 48, 12, 2); fillStroke(c, '#d4b45a', INK, 2); c.beginPath(); c.arc(dx + 82, dy + 150, 6, 0, 7); fillStroke(c, '#d4b45a', INK, 2);
      c.beginPath(); c.arc(dx + 50, dy + 70, 9, 0, 7); fillStroke(c, '#d4b45a', INK, 2);
    }
    rr(c, dx + 30, dy - 50, 40, 26, 3); fillStroke(c, '#f6efdd', INK, 2); T(c, String(12 + i * 2), dx + 50, dy - 37, '900 20px "Nunito"', INK);
    rr(c, dx - 14, FLOOR - 24, dw + 28, 24, 2); fillStroke(c, '#cfc6b4', INK, 2.5);
    // front wall + hedge
    c.fillStyle = '#3f7a45'; c.beginPath(); for (let hx = x + 4; hx < x + 222; hx += 30) { c.moveTo(hx + 26, FLOOR - 84); c.arc(hx + 14, FLOOR - 84, 26, 0, 7); } c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    bricks(c, x, FLOOR - 64, 228, 64, shade(brick, 0.85), i + 20); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, FLOOR - 64, 228, 64); rr(c, x - 4, FLOOR - 72, 236, 12, 2); fillStroke(c, '#d8cdb6', INK, 2.5);
  }
  // pavement, kerb, road
  c.fillStyle = '#bdb8ae'; c.fillRect(-400, FLOOR, W + 800, 96); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; c.beginPath(); for (let x = -400; x < W + 400; x += 110) { c.moveTo(x, FLOOR); c.lineTo(x - 20, FLOOR + 96); } c.moveTo(-400, FLOOR + 48); c.lineTo(W + 400, FLOOR + 48); c.stroke();
  c.fillStyle = '#8f8a80'; c.fillRect(-400, FLOOR + 96, W + 800, 18); c.fillStyle = '#4b4d54'; c.fillRect(-400, FLOOR + 114, W + 800, 400);
  c.fillStyle = '#e8c44a'; c.fillRect(-400, FLOOR + 126, W + 800, 6); c.fillRect(-400, FLOOR + 138, W + 800, 6);
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.moveTo(-400, FLOOR + 96); c.lineTo(W + 400, FLOOR + 96); c.stroke();
  // lamp posts + post box
  [-140, 1760].forEach(lx => { rr(c, lx - 8, FLOOR - 520, 16, 560, 4); fillStroke(c, '#2f3a44', INK, 3); rr(c, lx - 30, FLOOR - 560, 60, 46, 8); fillStroke(c, '#f6e7b0', INK, 3); rr(c, lx - 36, FLOOR - 572, 72, 16, 5); fillStroke(c, '#2f3a44', INK, 3); });
  if (o.postbox !== false) { const px = o.postbox ?? 1440; rr(c, px - 40, FLOOR - 170, 80, 200, 30); fillStroke(c, '#d43a2e', INK, 4); rr(c, px - 46, FLOOR - 180, 92, 26, 12); fillStroke(c, '#b8302a', INK, 3); rr(c, px - 26, FLOOR - 120, 52, 10, 3); fillStroke(c, '#2a1a18', INK, 2); rr(c, px - 22, FLOOR - 90, 44, 28, 3); fillStroke(c, '#f6efdd', INK, 2); T(c, 'GR', px, FLOOR - 140, '18px "Lilita One"', '#f2d36a'); }
}

function kitchen(c, t) {
  room(c, t, { wall: '#efe0bf', wall2: '#efe0bf', wainscot: 900, floor: '#8a6a4a', tiles: true, items: cc => {
    // wall cupboards
    for (let i = 0; i < 4; i++) { const x = 160 + i * 190; rr(cc, x, 110, 180, 210, 4); fillStroke(cc, '#5f8f86', INK, 3.5); rr(cc, x + 14, 124, 152, 182, 3); cc.strokeStyle = 'rgba(0,0,0,.25)'; cc.lineWidth = 3; cc.stroke(); rr(cc, x + (i % 2 ? 20 : 146), 270, 12, 34, 4); fillStroke(cc, '#d4b45a', INK, 2); }
    // splashback tiles
    cc.fillStyle = '#f7f3ea'; cc.fillRect(-400, 330, W + 800, 280); cc.strokeStyle = 'rgba(60,90,110,.25)'; cc.lineWidth = 2; cc.beginPath(); for (let x = -400; x < W + 400; x += 46) { cc.moveTo(x, 330); cc.lineTo(x, 610); } for (let y = 330; y < 610; y += 46) { cc.moveTo(-400, y); cc.lineTo(W + 400, y); } cc.stroke();
    for (let i = 0; i < 30; i++) { const x = -400 + Math.floor(hash(i * 3) * 50) * 46, y = 330 + Math.floor(hash(i * 7) * 6) * 46; cc.fillStyle = 'rgba(70,140,160,.28)'; cc.fillRect(x + 3, y + 3, 40, 40); }
    // window over the sink
    windowFrame(cc, 1180, 150, 360, 280, t, { sky0: '#7fb3d8', sky1: '#e9eed8', trees: true });
    cc.fillStyle = '#e0603a'; cc.beginPath(); cc.moveTo(1170, 140); cc.lineTo(1260, 140); cc.quadraticCurveTo(1220, 290, 1250, 440); cc.lineTo(1170, 440); cc.fill(); cc.beginPath(); cc.moveTo(1550, 140); cc.lineTo(1460, 140); cc.quadraticCurveTo(1500, 290, 1470, 440); cc.lineTo(1550, 440); cc.fill();
    rr(cc, 1150, 126, 420, 18, 6); fillStroke(cc, '#8a5a3a', INK, 3);
    wallClock(cc, 1730, 210, 56, t, 7);
    // worktop + base units
    rr(cc, -400, 600, W + 800, 24, 2); fillStroke(cc, '#c9a46a', INK, 3);
    for (let x = -360; x < W + 300; x += 200) { rr(cc, x, 624, 190, FLOOR - 630, 3); fillStroke(cc, '#5f8f86', INK, 3); rr(cc, x + 80, 650, 30, 10, 4); fillStroke(cc, '#d4b45a', INK, 2); }
    // kettle, jars, toaster on the worktop
    cc.beginPath(); cc.moveTo(1640, 600); cc.lineTo(1650, 520); cc.quadraticCurveTo(1690, 500, 1730, 520); cc.lineTo(1740, 600); cc.closePath(); fillStroke(cc, '#d9483b', INK, 3); rr(cc, 1670, 500, 40, 10, 4); fillStroke(cc, INK, INK, 2);
    [[200, '#f2a13a'], [250, '#7fbf6a'], [300, '#e9dcc0']].forEach(([x, col]) => { rr(cc, x, 540, 42, 60, 6); fillStroke(cc, 'rgba(230,240,245,.8)', INK, 2.5); cc.fillStyle = col; cc.fillRect(x + 4, 560, 34, 36); rr(cc, x - 2, 530, 46, 14, 4); fillStroke(cc, '#8a5a3a', INK, 2); });
    rr(cc, 1830, 548, 90, 52, 10); fillStroke(cc, '#c9ced6', INK, 3);
  } });
  glowSpot(c, 960, 520, 520, 'rgba(255,220,160,.28)');
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(960, -100); c.lineTo(960, 70); c.stroke(); c.beginPath(); c.moveTo(900, 110); c.quadraticCurveTo(960, 40, 1020, 110); c.closePath(); fillStroke(c, '#e0a03a', INK, 3);
}

function garage(c, t) {
  room(c, t, { wall: '#4a4f5a', wall2: '#3a3f48', wainscot: 640, floor: '#3a3a40', dark: 0.18, items: cc => {
    // pegboard with tools
    rr(cc, 1150, 120, 620, 380, 4); fillStroke(cc, '#b8915e', INK, 3); cc.fillStyle = 'rgba(60,40,20,.45)'; for (let x = 1170; x < 1760; x += 26) for (let y = 140; y < 490; y += 26) cc.fillRect(x, y, 4, 4);
    [[1220, 200, '#c9483a'], [1320, 220, '#e0a03a'], [1440, 190, '#4a8ad5'], [1560, 230, '#3fae7e'], [1680, 200, '#c9ced6']].forEach(([x, y, col], i) => { cc.save(); cc.translate(x, y); cc.rotate(i % 2 ? 0.2 : -0.15); rr(cc, -10, 0, 20, 110, 6); fillStroke(cc, col, INK, 2.5); rr(cc, -24, -24, 48, 30, 6); fillStroke(cc, '#9aa3ad', INK, 2.5); cc.restore(); });
    rr(cc, 1200, 380, 520, 16, 3); fillStroke(cc, '#6b4a34', INK, 2.5); [[1230, 70], [1330, 50], [1420, 80], [1540, 60], [1640, 70]].forEach(([x, h], i) => { rr(cc, x, 380 - h, 70, h, 3); fillStroke(cc, ['#c9955a', '#d9a86a', '#b8854a'][i % 3], INK, 2.5); });
    // shelves with stacked boxes (left)
    [200, 380].forEach(y => { rr(cc, 120, y, 440, 14, 3); fillStroke(cc, '#6b4a34', INK, 2.5); for (let i = 0; i < 4; i++) { rr(cc, 140 + i * 104, y - 90 + (i % 2) * 20, 92, 90 - (i % 2) * 20, 3); fillStroke(cc, ['#c9955a', '#b8854a', '#d9a86a', '#a87a4a'][(i + y) % 4], INK, 2.5); cc.fillStyle = '#e8d8a8'; cc.fillRect(140 + i * 104 + 38, y - 90 + (i % 2) * 20, 16, 90 - (i % 2) * 20); } });
    windowFrame(cc, 660, 160, 300, 220, t, { night: true, sky0: '#1a2240', sky1: '#2a3a60', city: true, cityCol: 'rgba(20,26,50,.9)' });
  } });
  glowSpot(c, 860, 620, 560, 'rgba(255,214,150,.32)');
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(860, -100); c.lineTo(860, 150); c.stroke(); c.beginPath(); c.arc(860, 168, 18, 0, 7); fillStroke(c, '#fff1c8', INK, 3); glowSpot(c, 860, 168, 120, 'rgba(255,230,170,.7)');
}

function postOffice(c, t, L, camAt = 0) {
  room(c, t, { wall: '#e8d9b8', wall2: '#c94a3a', wainscot: 600, floor: '#8a8478', tiles: true, items: cc => {
    rr(cc, 120, 80, 760, 96, 8); fillStroke(cc, '#c9302a', INK, 4); T(cc, 'POST OFFICE', 500, 130, '64px "Lilita One"', '#fbe9b0');
    // posters
    [[320, 260, '#f2c84a', 'SEND IT', 'TODAY'], [560, 260, '#4a8ad5', 'PARCELS', '& POST']].forEach(([x, y, col, a, b2]) => { rr(cc, x, y, 190, 250, 4); fillStroke(cc, '#fbf7ec', INK, 3); rr(cc, x + 14, y + 14, 162, 130, 3); fillStroke(cc, col, INK, 2.5); parcel(cc, x + 95, y + 84, 0.55, { rot: -0.1 }); T(cc, a, x + 95, y + 180, '34px "Lilita One"', INK); T(cc, b2, x + 95, y + 220, '28px "Lilita One"', RED); });
    wallClock(cc, 880, 340, 60, t, 11);
    // pigeonholes behind counter
    rr(cc, 1180, 160, 640, 300, 4); fillStroke(cc, '#8a6446', INK, 3); for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) { rr(cc, 1194 + q * 78, 174 + r * 70, 66, 58, 2); fillStroke(cc, '#5a3f2c', INK, 2); if (hash(r * 9 + q) > 0.35) { cc.fillStyle = ['#f6efdd', '#fbe1dc', '#dfe8f2'][(r + q) % 3]; cc.fillRect(1200 + q * 78, 196 + r * 70, 54, 30); } }
  } });
  // queue posts and belt
  [180, 560].forEach(x => { rr(c, x - 8, FLOOR - 150, 16, 150, 4); fillStroke(c, '#c9ced6', INK, 3); c.beginPath(); c.arc(x, FLOOR - 154, 12, 0, 7); fillStroke(c, '#c9ced6', INK, 3); });
  c.strokeStyle = '#2b4f8a'; c.lineWidth = 10; c.beginPath(); c.moveTo(180, FLOOR - 140); c.quadraticCurveTo(370, FLOOR - 110, 560, FLOOR - 140); c.stroke();
  // CCTV camera on a bracket, tracking camAt (world x)
  const cx = 150, cy = 240, a = Math.atan2(400, camAt - cx); rr(c, cx - 70, cy - 10, 60, 20, 4); fillStroke(c, '#c9ced6', INK, 3);
  c.save(); c.translate(cx, cy); c.rotate(clamp(a, 0.35, 1.3)); rr(c, -24, -26, 120, 52, 10); fillStroke(c, '#e9edf0', INK, 3.5); rr(c, 96, -20, 22, 40, 4); fillStroke(c, '#2a2f38', INK, 3); c.restore();
  const on = Math.floor(L * 2) % 2 === 0; const lx = cx + Math.cos(clamp(a, 0.35, 1.3)) * 30 - Math.sin(clamp(a, 0.35, 1.3)) * 30, ly = cy + Math.sin(clamp(a, 0.35, 1.3)) * 30 + Math.cos(clamp(a, 0.35, 1.3)) * 30; c.beginPath(); c.arc(lx, ly, 7, 0, 7); fillStroke(c, on ? '#ff3b30' : '#6a1a16', INK, 2); if (on) glowSpot(c, lx, ly, 30, 'rgba(255,60,40,.6)');
}
function postCounter(c, t) {
  const top = 700;
  rr(c, 1120, top, 860, 24, 4); fillStroke(c, '#c9a46a', INK, 4); rr(c, 1130, top + 24, 840, FLOOR - top - 24, 3); fillStroke(c, '#c94a3a', INK, 4);
  for (let x = 1150; x < 1960; x += 160) { rr(c, x, top + 40, 140, FLOOR - top - 60, 3); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.stroke(); }
  // glass screen
  c.fillStyle = 'rgba(200,230,245,.18)'; c.fillRect(1130, 380, 840, top - 380); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(1130, 380, 840, top - 380); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(1180, 660); c.lineTo(1300, 410); c.moveTo(1230, 660); c.lineTo(1330, 450); c.stroke();
  rr(c, 1660, 664, 140, 36, 4); fillStroke(c, '#c9ced6', INK, 3); rr(c, 1680, 674, 50, 14, 3); fillStroke(c, '#6aa06a', INK, 2); // scales
}

// playground (same look as the escrow shots in chapter two)
function playground(c, t, o = {}) {
  const g = c.createLinearGradient(0, -400, 0, FLOOR); g.addColorStop(0, '#7fb8e0'); g.addColorStop(1, '#e6eed8'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(1660, 40, 70, 0, 7); c.fill(); glowSpot(c, 1660, 40, 260, 'rgba(255,240,190,.5)');
  [[-200, 0.7], [500, 0.9], [1250, 0.8]].forEach(([x, s], i) => { c.fillStyle = 'rgba(255,255,255,.85)'; [[0, 0, 60], [60, -14, 70], [120, 0, 56]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s + t * 6, 60 + i * 30 + dy, r * s, 0, 7); c.fill(); }); });
  c.fillStyle = '#c8704a'; c.fillRect(-300, 300, 1100, 540); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-300, 300, 1100, 540);
  c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2; for (let y = 320; y < 840; y += 26) { c.beginPath(); c.moveTo(-300, y); c.lineTo(800, y); c.stroke(); }
  rr(c, -320, 284, 1140, 24, 3); fillStroke(c, '#efe6d2', INK, 3);
  for (let i = 0; i < 5; i++) { rr(c, -240 + i * 210, 360, 140, 120, 3); fillStroke(c, '#9fc8dc', INK, 3); c.strokeStyle = '#efe6d2'; c.lineWidth = 5; c.beginPath(); c.moveTo(-170 + i * 210, 360); c.lineTo(-170 + i * 210, 480); c.stroke(); c.fillStyle = ['#e0503a', '#f4c542', '#3fae7e', '#4a8ad5', '#e85a9a'][i]; c.fillRect(-228 + i * 210, 372, 22, 22); }
  T(c, 'SCHOOL', 250, 330, '30px "Lilita One"', '#fbf3e6');
  [[920, 1], [1820, 1.15]].forEach(([x, s]) => { rr(c, x - 16 * s, FLOOR - 300 * s, 32 * s, 300 * s, 6); fillStroke(c, '#6a4a32', INK, 3); [[0, -330, 120], [-90, -260, 90], [90, -260, 90], [0, -240, 100]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, FLOOR + dy * s, r * s, 0, 7); fillStroke(c, '#4f8f4a', INK, 3.5); }); });
  for (let x = -380; x < W + 400; x += 36) { rr(c, x, 610, 16, 200, 3); fillStroke(c, '#a9c3d6', INK, 2.5); } rr(c, -400, 640, W + 800, 14, 3); fillStroke(c, '#a9c3d6', INK, 2.5); rr(c, -400, 760, W + 800, 14, 3); fillStroke(c, '#a9c3d6', INK, 2.5);
  [[1380, 520], [1560, 520]].forEach(([x, y]) => { rr(c, x - 7, y, 14, FLOOR - y, 6); fillStroke(c, '#d9483b', INK, 3); }); rr(c, 1370, 580, 200, 26, 6); fillStroke(c, '#f4c542', INK, 3);
  c.beginPath(); c.moveTo(1560, 590); c.lineTo(1800, FLOOR - 20); c.lineTo(1830, FLOOR - 20); c.lineTo(1590, 590); c.closePath(); fillStroke(c, '#3fae7e', INK, 3.5);
  for (let i = 0; i < 4; i++) { rr(c, 1380, 620 + i * 54, 180, 10, 4); fillStroke(c, '#4a8ad5', INK, 2); }
  rr(c, 60, 560, 14, FLOOR - 560, 4); fillStroke(c, '#4a8ad5', INK, 3); rr(c, 380, 560, 14, FLOOR - 560, 4); fillStroke(c, '#4a8ad5', INK, 3); rr(c, 50, 548, 354, 18, 6); fillStroke(c, '#4a8ad5', INK, 3);
  [150, 290].forEach((x, i) => { const a = Math.sin(t * 1.4 + i * 2) * 0.12; c.save(); c.translate(x, 566); c.rotate(a); c.strokeStyle = '#3a3f46'; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, 0); c.lineTo(-24, 190); c.moveTo(24, 0); c.lineTo(24, 190); c.stroke(); rr(c, -34, 186, 68, 12, 4); fillStroke(c, '#e0a03a', INK, 2.5); c.restore(); });
  c.fillStyle = '#6c6f78'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 4; const hp = [[700, 900], [800, 900], [900, 880], [900, 930], [1000, 900], [1100, 880], [1100, 930]]; hp.forEach(([x, y]) => c.strokeRect(x, y, 96, 46));
  c.fillStyle = 'rgba(255,255,255,.6)'; c.font = '30px "Caveat"'; c.textAlign = 'center'; hp.forEach((p, i) => c.fillText(String(i + 1), p[0] + 48, p[1] + 32));
}

function darkHQ(c, t) {
  c.fillStyle = '#1b1824'; c.fillRect(-400, -400, W + 800, H + 800);
  bricks(c, -400, -400, W + 800, FLOOR + 400, '#262130', 9, 'rgba(0,0,0,.35)');
  // pipes + neon strip
  c.strokeStyle = INK; c.lineWidth = 4; rr(c, -400, 40, W + 800, 22, 8); fillStroke(c, '#3a3446', INK, 3); rr(c, 1700, -400, 26, 1300, 8); fillStroke(c, '#3a3446', INK, 3);
  c.fillStyle = '#c04ad8'; c.fillRect(-400, 74, W + 800, 6); glowSpot(c, 960, 80, 900, 'rgba(190,80,220,.14)');
  // server racks
  [[60, 640], [200, 640], [1740, 560]].forEach(([x, h], i) => { rr(c, x, FLOOR - h, 120, h, 6); fillStroke(c, '#16191e', INK, 3); for (let r = 0; r < Math.floor(h / 40) - 1; r++) { rr(c, x + 10, FLOOR - h + 12 + r * 40, 100, 30, 3); fillStroke(c, '#232830', INK, 2); for (let j = 0; j < 4; j++) { const on = hash(i * 50 + r * 9 + j + Math.floor(t * (2 + j))) > 0.45; c.fillStyle = on ? (j % 2 ? '#5fe08a' : '#ffb347') : '#38403f'; c.fillRect(x + 20 + j * 12, FLOOR - h + 24 + r * 40, 6, 6); } } });
  c.fillStyle = '#121016'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2; for (let y = FLOOR + 40; y < H + 60; y += 44) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
}
// Evolution market screen; gone 0..1 switches to the error page
function evoScreen(c, x, y, w, h, t, L, gone) {
  if (gone < 1) {
    c.fillStyle = '#f2efe8'; c.fillRect(x, y, w, h);
    c.fillStyle = '#2a6a5a'; c.fillRect(x, y, w, 76); T(c, 'EVOLUTION', x + 40, y + 40, '52px "Lilita One"', '#f6efdd', 'left'); onionIcon(c, x + w - 60, y + 38, 0.28);
    rr(c, x + 360, y + 18, 190, 40, 8); fillStroke(c, '#f2c84a', INK, 2.5); T(c, '#1 MARKET', x + 455, y + 39, '26px "Lilita One"', INK);
    const items = ['#c9483a', '#4a8ad5', '#3fae7e', '#e0a03a', '#7d6ab8', '#2f7a72'];
    for (let i = 0; i < 6; i++) { const ix = x + 30 + (i % 3) * 210, iy = y + 100 + Math.floor(i / 3) * 145; rr(c, ix, iy, 190, 130, 6); fillStroke(c, '#fff', INK, 2.5); rr(c, ix + 10, iy + 10, 170, 66, 4); fillStroke(c, items[i], INK, 2); c.fillStyle = '#c9c2b4'; c.fillRect(ix + 12, iy + 88, 110, 10); T(c, '★★★★★', ix + 12, iy + 114, '18px "Lilita One"', '#e0a03a', 'left'); btc(c, ix + 160, iy + 108, 14); }
    // live order feed
    const fx = x + 680, fw = w - 710; rr(c, fx, y + 100, fw, h - 120, 6); fillStroke(c, '#1f2a2a', INK, 2.5); T(c, 'LIVE ORDERS', fx + fw / 2, y + 128, '26px "Lilita One"', '#7fe0b0');
    c.save(); c.beginPath(); c.rect(fx, y + 148, fw, h - 172); c.clip(); const off = (L * 40) % 46;
    for (let i = -1; i < 7; i++) { const yy = y + 160 + i * 46 + off; rr(c, fx + 12, yy, fw - 24, 36, 5); fillStroke(c, '#2c3a3a', '#3e5050', 1.5); T(c, 'ORDER PAID', fx + 26, yy + 19, '900 18px "Nunito"', '#cfe8de', 'left'); btc(c, fx + fw - 34, yy + 18, 12); }
    c.restore();
  }
  if (gone > 0) { c.save(); c.globalAlpha = gone; c.fillStyle = '#f6f6f4'; c.fillRect(x, y, w, h); T(c, 'SITE NOT FOUND', x + w / 2, y + h / 2 - 30, '86px "Lilita One"', '#5a5f6a'); T(c, 'Unable to connect to this onion address.', x + w / 2, y + h / 2 + 50, '800 30px "Nunito"', '#8a8f9a');
    onion(c, x + w / 2, y + 80, 0.45, Math.sin(L * 2) * 0.05); c.restore(); }
}
// steel safe of coins; fill 0..1
function coinSafe(c, x, t, fill) {
  rr(c, x - 170, FLOOR - 290, 340, 290, 10); fillStroke(c, '#5a6068', INK, 5); rr(c, x - 150, FLOOR - 270, 300, 250, 6); fillStroke(c, '#22252b', INK, 3);
  const n = Math.round(fill * 34); for (let i = 0; i < n; i++) { const row = Math.floor(i / 7), col = i % 7; btc(c, x - 120 + col * 40 + (row % 2) * 18, FLOOR - 44 - row * 36, 19); }
  if (fill > 0.3) glowSpot(c, x, FLOOR - 120, 220, `rgba(255,190,80,${0.3 * fill})`);
  // open door on the right
  c.beginPath(); c.moveTo(x + 170, FLOOR - 290); c.lineTo(x + 250, FLOOR - 310); c.lineTo(x + 250, FLOOR + 10); c.lineTo(x + 170, FLOOR); c.closePath(); fillStroke(c, '#6a7078', INK, 4);
  c.beginPath(); c.arc(x + 212, FLOOR - 150, 22, 0, 7); fillStroke(c, '#c9ced6', INK, 3);
  rr(c, x - 130, FLOOR - 340, 260, 40, 6); fillStroke(c, '#f6efdd', INK, 3); T(c, "CUSTOMERS' BITCOIN", x, FLOOR - 319, '24px "Lilita One"', INK);
}
function sack(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-60, 70); c.quadraticCurveTo(-90, -10, -30, -60); c.lineTo(30, -60); c.quadraticCurveTo(90, -10, 60, 70); c.closePath(); fillStroke(c, '#b88a52', INK, 4); rr(c, -34, -76, 68, 20, 6); fillStroke(c, '#8a6440', INK, 3); btc(c, 0, 14, 30); c.restore(); }

function policeDesk(c, t) {
  room(c, t, { wall: '#c9d6e2', wall2: '#2e4a6e', wainscot: 600, floor: '#5a5f6a', tiles: true, items: cc => {
    rr(cc, 1180, 110, 560, 96, 8); fillStroke(cc, '#1f3a64', INK, 4); T(cc, 'POLICE', 1460, 160, '70px "Lilita One"', '#f6efdd');
    rr(cc, 1430, 20, 60, 70, 8); fillStroke(cc, '#2a5cc8', INK, 3); glowSpot(cc, 1460, 55, 90, 'rgba(90,140,255,.5)');
    // notice board
    rr(cc, 200, 170, 520, 330, 6); fillStroke(cc, '#b8854a', INK, 4); rr(cc, 216, 186, 488, 298, 3); fillStroke(cc, '#c9a070', INK, 2);
    [[260, 210, '#fbf7ec', 'MISSING CAT'], [430, 230, '#fbe1dc', 'LOST PROPERTY'], [600, 210, '#dfe8f2', 'BIKE SAFETY']].forEach(([x, y, col, s], i) => { cc.save(); cc.translate(x + 60, y + 90); cc.rotate((i - 1) * 0.05); rr(cc, -70, -90, 140, 190, 3); fillStroke(cc, col, INK, 2.5); T(cc, s, 0, -64, `${s.length > 10 ? 16 : 20}px "Lilita One"`, INK); cc.fillStyle = '#b9c2cc'; cc.fillRect(-50, -40, 100, 70); for (let j = 0; j < 3; j++) cc.fillRect(-50, 46 + j * 14, 100 - j * 20, 6); cc.restore(); cc.beginPath(); cc.arc(x + 60, y + 6, 6, 0, 7); fillStroke(cc, RED, INK, 2); });
    wallClock(cc, 900, 250, 60, t, 3);
    rr(cc, 850, 380, 120, 90, 4); fillStroke(cc, '#f6efdd', INK, 3); T(cc, 'PLEASE', 910, 408, '20px "Lilita One"', INK); T(cc, 'WAIT HERE', 910, 438, '20px "Lilita One"', RED);
  } });
}
function policeCounter(c) { const o = 70; c.save(); c.translate(0, o); rr(c, 1080, 620, 760, 26, 4); fillStroke(c, '#7a5638', INK, 4); rr(c, 1090, 646, 740, FLOOR - 646 - o, 3); fillStroke(c, '#5a6f86', INK, 4); for (let x = 1110; x < 1820; x += 180) { rr(c, x, 666, 160, FLOOR - 690 - o, 3); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.stroke(); }
  rr(c, 1200, 588, 120, 32, 4); fillStroke(c, '#f6efdd', INK, 2.5); c.fillStyle = '#b9c2cc'; c.fillRect(1212, 598, 90, 4); c.fillRect(1212, 608, 70, 4);
  rr(c, 1600, 584, 34, 36, 5); fillStroke(c, '#e8e2d4', INK, 3); rr(c, 1680, 596, 70, 24, 4); fillStroke(c, '#2b3038', INK, 2.5); c.beginPath(); c.arc(1715, 590, 12, Math.PI, 0); c.fill(); c.restore(); }

function classroom(c, t) {
  room(c, t, { wall: '#e9d9ae', wall2: '#a8c0a0', wainscot: 660, floor: '#8a6a48', items: cc => {
    // alphabet strip
    for (let i = 0; i < 13; i++) { rr(cc, 520 + i * 92, 40, 80, 60, 4); fillStroke(cc, ['#fbe1dc', '#dfe8f2', '#e8f2df', '#fbf0c8'][i % 4], INK, 2); T(cc, 'ABCDEFGHIJKLM'[i], 560 + i * 92, 72, '40px "Lilita One"', ['#d9483b', '#2b4f8a', '#3f7a4a', '#c79a2a'][i % 4]); }
    // chalkboard
    rr(cc, 500, 130, 1260, 500, 6); fillStroke(cc, '#8a6446', INK, 4); rr(cc, 520, 150, 1220, 460, 4); fillStroke(cc, '#2f4a3a', INK, 3);
    cc.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) { cc.beginPath(); cc.ellipse(600 + i * 130, 300 + hash(i) * 200, 110, 30, 0.2, 0, 7); cc.fill(); }
    rr(cc, 520, 612, 1220, 16, 3); fillStroke(cc, '#8a6446', INK, 3); [[640, '#fff'], [700, '#f2c84a'], [740, '#f2a0b0']].forEach(([x, col]) => { rr(cc, x, 600, 30, 10, 3); fillStroke(cc, col, INK, 1.5); });
    windowFrame(cc, 80, 180, 300, 260, t, { trees: true });
    [[200, 520, '#d9483b'], [300, 520, '#3a7bd5']].forEach(([x, y, col]) => { cc.fillStyle = col; });
  } });
}

function bedroomNight(c, t) {
  room(c, t, { wall: '#3d3858', wall2: '#2e2a44', wainscot: 700, floor: '#3a2e2a', dark: 0.1, items: cc => {
    windowFrame(cc, 1350, 140, 380, 300, t, { night: true, sky0: '#121a36', sky1: '#24305a', city: true, cityCol: 'rgba(15,20,40,.95)', light: 'rgba(120,150,255,.15)' });
    cc.fillStyle = '#ffd88a'; for (let i = 0; i < 14; i++) cc.fillRect(1370 + hash(i) * 340, 330 + hash(i + 4) * 100, 8, 10);
    [[1000, 150, '#c9483a', 'NO'], [1150, 220, '#2f7a72', '']].forEach(([x, y, col], i) => { cc.save(); cc.translate(x, y); cc.rotate(i ? 0.05 : -0.04); rr(cc, 0, 0, 120, 160, 3); fillStroke(cc, col, INK, 3); cc.fillStyle = 'rgba(255,255,255,.3)'; cc.beginPath(); cc.arc(60, 70, 34, 0, 7); cc.fill(); cc.restore(); });
    // fairy lights
    for (let i = 0; i < 18; i++) { const x = 960 + i * 50, y = 110 + Math.sin(i * 0.9) * 14; cc.fillStyle = ['#ffd06a', '#ff8aa0', '#8ad0ff'][i % 3]; cc.beginPath(); cc.arc(x, y, 6, 0, 7); cc.fill(); glowSpot(cc, x, y, 20, 'rgba(255,220,150,.4)'); }
    // pizza boxes stacked in the corner
    for (let i = 0; i < 4; i++) { rr(cc, 1640 + (i % 2) * 8, FLOOR - 30 - i * 28, 220, 26, 3); fillStroke(cc, '#d9b07a', INK, 2.5); }
  } });
}

function darkRoom(c, t) {
  room(c, t, { wall: '#23202c', wall2: '#1a1820', wainscot: 720, floor: '#18161c', items: cc => { frameArt(cc, 1500, 150, 220, 160, 'land'); bookshelf(cc, 1460, 420, 300, 280, 7); } });
  glowSpot(c, 730, 420, 900, 'rgba(220,40,40,.16)');
}

// a house front with a big maths padlock on its door; o.mat 0..1 mat corner lifted, o.key show key under mat
function lockHouse(c, t, o = {}) {
  sky(c, '#5f8fb8', '#e8d9bd', 600);
  bricks(c, -400, 60, W + 800, FLOOR - 60, '#9c5a44', 5); rr(c, -400, 40, W + 800, 26, 3); fillStroke(c, '#d8cdb6', INK, 3);
  sash(c, 200, 260, 220, 300, { curtain: '#5a6f86' }); sash(c, 1500, 260, 220, 300, { curtain: '#5a6f86' });
  plant(c, 560, FLOOR, 1.1); plant(c, 1360, FLOOR, 1.1);
  // door
  const dx = 830, dw = 260, dy = FLOOR - 470; rr(c, dx - 20, dy - 20, dw + 40, 490, 4); fillStroke(c, '#d8cdb6', INK, 4);
  rr(c, dx, dy, dw, 470, 3); fillStroke(c, '#5a6470', INK, 4);
  for (let r = 0; r < 6; r++) for (let q = 0; q < 2; q++) { c.beginPath(); c.arc(dx + 40 + q * 180, dy + 40 + r * 78, 6, 0, 7); fillStroke(c, '#9aa3ad', INK, 2); }
  // chains
  c.save(); c.strokeStyle = '#8a929c'; c.lineWidth = 10; [[dx - 10, dy + 60, dx + dw + 10, dy + 380], [dx + dw + 10, dy + 60, dx - 10, dy + 380]].forEach(([a, b, c2, d]) => { const n = 12; for (let i = 0; i < n; i++) { const x0 = lerp(a, c2, i / n), y0 = lerp(b, d, i / n); c.beginPath(); c.ellipse(x0, y0, 15, 9, Math.atan2(d - b, c2 - a) + (i % 2 ? 1.4 : 0), 0, 7); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#a9b1ba'; c.lineWidth = 5; c.stroke(); } }); c.restore();
  // giant padlock
  const lx = dx + dw / 2, ly = dy + 250, sh = o.shake ? Math.sin(t * 40) * o.shake * 4 : 0;
  c.save(); c.translate(lx + sh, ly); c.strokeStyle = INK; c.lineWidth = 34; c.beginPath(); c.arc(0, -60, 70, Math.PI, 0); c.stroke(); c.strokeStyle = '#b9c2cc'; c.lineWidth = 24; c.stroke();
  rr(c, -120, -70, 240, 190, 18); fillStroke(c, '#e0b84a', INK, 5); rr(c, -104, -54, 208, 158, 12); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.stroke();
  T(c, 'x² + 7y ≡ 3', 0, -24, '28px "Special Elite"', '#5a3a12'); T(c, '(mod p)', 0, 6, '24px "Special Elite"', '#5a3a12'); onion(c, -70, 66, 0.26); T(c, 'π · ∑ · ∞', 20, 66, '26px "Special Elite"', '#5a3a12');
  c.beginPath(); c.arc(76, 58, 12, 0, 7); fillStroke(c, INK, INK, 2); c.fillRect(72, 58, 8, 22);
  c.restore();
  // step + mat
  rr(c, dx - 60, FLOOR - 16, dw + 120, 18, 3); fillStroke(c, '#c9c0ae', INK, 3);
  c.fillStyle = '#7a7a72'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let x = -400; x < W + 400; x += 120) { c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x - 40, H + 100); c.stroke(); }
  const mx = dx + dw / 2, my = FLOOR + 40, lift = clamp(o.mat || 0);
  if (o.key) { c.save(); c.translate(mx + 90, my + 8); c.rotate(0.2); keyShape(c); c.restore(); if (lift > 0.5) { const sp = (t * 3) % 1; c.save(); c.translate(mx + 110, my - 10); c.rotate(sp * 3); c.fillStyle = `rgba(255,250,210,${1 - sp})`; c.beginPath(); for (let i = 0; i < 4; i++) { c.lineTo(Math.cos(i * Math.PI / 2) * 30, Math.sin(i * Math.PI / 2) * 30); c.lineTo(Math.cos(i * Math.PI / 2 + 0.78) * 8, Math.sin(i * Math.PI / 2 + 0.78) * 8); } c.fill(); c.restore(); } }
  c.save(); c.beginPath(); c.moveTo(mx - 170, my + 40); c.lineTo(mx - 140, my - 20); c.lineTo(mx + 140 - 60 * lift, my - 20 - 40 * lift); c.lineTo(mx + 170 - 40 * lift, my + 40 - 70 * lift); c.closePath(); fillStroke(c, '#9a6a3a', INK, 4);
  if (lift < 0.6) T(c, 'WELCOME', mx - 10, my + 12, '34px "Lilita One"', '#5a3a1a'); c.restore();
}
function keyShape(c) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fillStyle = '#f2c84a'; c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fillStyle = '#7a7a72'; c.fill(); c.stroke(); rr(c, 16, -5, 54, 10, 3); fillStroke(c, '#f2c84a', INK, 3); rr(c, 52, 4, 8, 12, 2); fillStroke(c, '#f2c84a', INK, 2); rr(c, 62, 4, 8, 9, 2); fillStroke(c, '#f2c84a', INK, 2); }

function shopInside(c, t) {
  room(c, t, { wall: '#f0d9a8', wall2: '#d98b4a', wainscot: 640, floor: '#8a6a48', tiles: true, items: cc => {
    for (let s = 0; s < 3; s++) { const y = 200 + s * 140; rr(cc, 760, y, 900, 14, 3); fillStroke(cc, '#8a5a3a', INK, 3); for (let i = 0; i < 12; i++) { const x = 776 + i * 73, h = 60 + hash(s * 20 + i) * 50; rr(cc, x, y - h, 62, h, 4); fillStroke(cc, ['#d9483b', '#4a8ad5', '#f2c84a', '#3fae7e', '#e85a9a', '#f4f1ea', '#7d6ab8'][(s * 5 + i) % 7], INK, 2.5); cc.fillStyle = 'rgba(255,255,255,.4)'; cc.fillRect(x + 8, y - h + 14, 46, 8); } }
    rr(cc, 120, 120, 420, 90, 8); fillStroke(cc, '#2f7a72', INK, 4); T(cc, 'CORNER SHOP', 330, 166, '50px "Lilita One"', '#fbf3e6');
    // door with OPEN sign
    rr(cc, 160, 260, 260, 380, 3); fillStroke(cc, '#d8cdb6', INK, 3); rr(cc, 180, 280, 220, 360, 2); fillStroke(cc, 'rgba(160,200,220,.85)', INK, 3); rr(cc, 220, 320, 140, 56, 6); fillStroke(cc, '#d9483b', INK, 3); T(cc, 'OPEN', 290, 349, '38px "Lilita One"', '#fff');
    cc.beginPath(); cc.arc(410, 250, 16, 0, Math.PI); fillStroke(cc, '#d4b45a', INK, 2.5);
  } });
}
function shopCounter(c) { rr(c, 800, 700, 820, 24, 4); fillStroke(c, '#7a5638', INK, 4); rr(c, 810, 724, 800, FLOOR - 724, 3); fillStroke(c, '#c9783a', INK, 4); for (let x = 830; x < 1600; x += 200) { rr(c, x, 740, 180, FLOOR - 760, 3); c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 3; c.stroke(); }
  rr(c, 1340, 630, 160, 70, 6); fillStroke(c, '#3a3f4a', INK, 3); rr(c, 1356, 600, 110, 40, 4); fillStroke(c, '#9fe0b0', INK, 2.5); T(c, '£ 0.00', 1411, 621, '900 18px "Nunito"', '#1a3a2a');
  [[830, '#f2a13a'], [886, '#e85a9a'], [942, '#4a8ad5']].forEach(([x, col]) => { rr(c, x, 656, 46, 44, 6); fillStroke(c, 'rgba(230,240,245,.85)', INK, 2.5); c.fillStyle = col; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + 12 + (i % 3) * 11, 686 - Math.floor(i / 3) * 12, 5, 0, 7); c.fill(); } }); }
function apron(c, x, y, s, p) { if (p <= 0) return; c.save(); c.translate(x, y); c.scale(s * pop(clamp(p)), s * pop(clamp(p))); c.beginPath(); c.moveTo(-30, -176); c.lineTo(30, -176); c.lineTo(34, -120); c.lineTo(46, -112); c.lineTo(44, -58); c.lineTo(-44, -58); c.lineTo(-46, -112); c.lineTo(-34, -120); c.closePath(); fillStroke(c, '#f2f0ea', INK, 3);
  rr(c, -24, -110, 48, 26, 4); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2.5; c.stroke(); rr(c, -36, -164, 72, 22, 4); fillStroke(c, '#f2c84a', INK, 2); T(c, 'SHOP', 0, -153, '900 15px "Nunito"', INK); c.restore(); }

function dutchOffice(c, t, screen) {
  room(c, t, { wall: '#dfe6ec', wall2: '#9fb3c6', wainscot: 640, floor: '#5a6270', tiles: true, items: cc => {
    // window with canal houses
    cc.save(); cc.beginPath(); cc.rect(80, 150, 300, 330); cc.clip(); const g = cc.createLinearGradient(0, 150, 0, 480); g.addColorStop(0, '#8fb8d8'); g.addColorStop(1, '#e8ecdc'); cc.fillStyle = g; cc.fillRect(80, 150, 300, 330);
    [[80, '#b5523c'], [150, '#3a3f4a'], [220, '#c9783a'], [290, '#6a4a3a']].forEach(([x, col], i) => { cc.beginPath(); cc.moveTo(x, 480); cc.lineTo(x, 300 - i % 2 * 30); cc.lineTo(x + 20, 300 - i % 2 * 30); cc.lineTo(x + 35, 270 - i % 2 * 30); cc.lineTo(x + 50, 300 - i % 2 * 30); cc.lineTo(x + 70, 300 - i % 2 * 30); cc.lineTo(x + 70, 480); cc.closePath(); fillStroke(cc, col, INK, 2); cc.fillStyle = '#f2e6c8'; for (let r = 0; r < 3; r++) { cc.fillRect(x + 12, 320 + r * 50 - i % 2 * 20, 16, 26); cc.fillRect(x + 42, 320 + r * 50 - i % 2 * 20, 16, 26); } });
    cc.fillStyle = '#3f6a8a'; cc.fillRect(80, 450, 300, 30); cc.restore();
    windowFrame(cc, 80, 150, 300, 330, t, { sky0: 'rgba(0,0,0,0)', sky1: 'rgba(0,0,0,0)' });
    rr(cc, 1500, 160, 240, 60, 6); fillStroke(cc, '#1f3a64', INK, 3); T(cc, 'POLITIE', 1620, 192, '40px "Lilita One"', '#f6efdd');
    plant(cc, 1820, FLOOR - 200, 1);
    // wall screen
    rr(cc, 520, 70, 900, 470, 10); fillStroke(cc, '#22262e', INK, 5); cc.fillStyle = '#0f1218'; cc.fillRect(540, 90, 860, 430); screen(cc, 540, 90, 860, 430); cc.strokeStyle = INK; cc.lineWidth = 3; cc.strokeRect(540, 90, 860, 430);
  } });
}
function desk(c, x, w) { tableSide(c, x, w, 700, '#8a6a48'); }

// two shop fronts on one street; o.left / o.right labels, o.closed 0..1 banner on the left, o.count text on the right sign
function storeFront(c, x, w, name, col, o = {}) {
  rr(c, x, 210, w, FLOOR - 210, 3); fillStroke(c, shade(col, 1.25), INK, 4);
  rr(c, x - 10, 200, w + 20, 120, 6); fillStroke(c, col, INK, 4); T(c, name, x + w / 2, 262, '74px "Lilita One"', '#fbf3e6'); onionIcon(c, x + 60, 262, 0.3); onionIcon(c, x + w - 60, 262, 0.3);
  // awning stripes
  for (let i = 0; i < Math.ceil(w / 60); i++) { c.beginPath(); c.moveTo(x + i * 60, 330); c.lineTo(x + i * 60 + 60, 330); c.lineTo(x + i * 60 + 56, 400); c.quadraticCurveTo(x + i * 60 + 30, 420, x + i * 60 + 4, 400); c.closePath(); fillStroke(c, i % 2 ? '#fbf3e6' : col, INK, 2.5); }
  // window with goods + door
  rr(c, x + 30, 440, w - 220, 300, 4); fillStroke(c, '#a9cbe0', INK, 3); for (let i = 0; i < 6; i++) { const gx = x + 60 + i * ((w - 280) / 6); parcel(c, gx + 30, 700 - (i % 2) * 40, 0.4, { rot: (i % 3 - 1) * 0.08 }); }
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(x + 50, 720); c.lineTo(x + 180, 460); c.lineTo(x + 230, 460); c.lineTo(x + 100, 720); c.fill();
  rr(c, x + w - 170, 470, 140, FLOOR - 470, 3); fillStroke(c, shade(col, 0.7), INK, 4); rr(c, x + w - 150, 490, 100, 160, 3); fillStroke(c, '#a9cbe0', INK, 2.5); c.beginPath(); c.arc(x + w - 50, 680, 8, 0, 7); fillStroke(c, '#d4b45a', INK, 2);
  if (o.sticker) { c.save(); c.translate(x + 140, 480); c.rotate(-0.08); rr(c, -100, -26, 200, 52, 8); fillStroke(c, '#f2c84a', INK, 3); T(c, o.sticker, 0, 2, '24px "Lilita One"', INK); c.restore(); }
}
function marketStreet(c, t, o = {}) {
  sky(c, '#3a4a7a', '#e0a07a', FLOOR); for (let i = 0; i < 4; i++) cloud(c, -200 + i * 600 + (t * 5) % 600, 70 + i % 2 * 50, 0.8);
  c.fillStyle = '#5a5f7a'; for (let x = -400; x < W + 400; x += 140) { const h = 200 + hash(x) * 200; c.fillRect(x, 500 - h + 100, 120, h + 300); }
  storeFront(c, 60, 820, 'ALPHABAY', '#c9483a'); storeFront(c, 1040, 820, 'HANSA', '#2f7a72');
  c.fillStyle = '#9a958a'; c.fillRect(-400, FLOOR, W + 800, 120); c.fillStyle = '#4a4b50'; c.fillRect(-400, FLOOR + 120, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.moveTo(-400, FLOOR + 120); c.lineTo(W + 400, FLOOR + 120); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let x = -400; x < W + 400; x += 120) { c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x - 20, FLOOR + 120); c.stroke(); }
}
function closedBanner(c, k) { if (k <= 0) return; const p = easeOut(clamp(k / 0.3)); c.save(); c.translate(530, 470); c.rotate(0.07); c.scale(0.82 * (1.6 - 0.6 * p), 0.82 * (1.6 - 0.6 * p)); c.globalAlpha = clamp(k / 0.15);
  rr(c, -430, -90, 860, 180, 10); fillStroke(c, '#f2c84a', INK, 6); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f2c84a' : INK; } T(c, 'CLOSED', 0, -6, '120px "Lilita One"', '#b3261e'); T(c, 'BY THE FBI', 0, 62, '36px "Lilita One"', INK); c.restore(); }

function highStreet(c, t, flip) {
  sky(c, '#7fbde8', '#f2ead0', FLOOR); [[100, 80], [800, 50], [1400, 100]].forEach(([x, y]) => cloud(c, x + t * 6, y, 1));
  // sweet shop (left)
  rr(c, 80, 220, 780, FLOOR - 220, 3); fillStroke(c, '#f6c6d6', INK, 4); for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fbf3e6' : '#e85a9a'; c.fillRect(80 + i * 60, 220, 60, 60); } c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(80, 220, 780, 60);
  rr(c, 160, 300, 620, 100, 8); fillStroke(c, '#e85a9a', INK, 4); T(c, 'SWEET SHOP', 470, 350, '68px "Lilita One"', '#fff6e0');
  rr(c, 120, 440, 420, 300, 4); fillStroke(c, '#b9dcef', INK, 3); for (let i = 0; i < 4; i++) { rr(c, 150 + i * 96, 600, 76, 120, 8); fillStroke(c, 'rgba(240,248,250,.85)', INK, 2.5); c.fillStyle = ['#f2a13a', '#3fae7e', '#e85a9a', '#4a8ad5'][i]; for (let j = 0; j < 7; j++) { c.beginPath(); c.arc(166 + i * 96 + (j % 3) * 22, 706 - Math.floor(j / 3) * 22, 9, 0, 7); c.fill(); } } sweets(c, 330, 520, 0.7);
  rr(c, 610, 460, 180, FLOOR - 460, 3); fillStroke(c, '#7a3a5a', INK, 4); rr(c, 630, 480, 140, 170, 3); fillStroke(c, '#b9dcef', INK, 2.5);
  // corner shop that turns out to be a police station (right)
  const pc = flip > 0.5; const fl = Math.abs(Math.cos(clamp(flip) * Math.PI));
  rr(c, 1000, 220, 820, FLOOR - 220, 3); fillStroke(c, pc ? '#d6dfea' : '#efe0bf', INK, 4); bricks(c, 1004, 420, 812, FLOOR - 424, pc ? '#8a98aa' : '#c9965a', 3); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(1000, 220, 820, FLOOR - 220);
  c.save(); c.translate(1410, 320); c.scale(1, Math.max(0.04, fl)); rr(c, -340, -60, 680, 120, 8); fillStroke(c, pc ? '#1f3a64' : '#2f7a72', INK, 4); T(c, pc ? 'POLICE STATION' : 'CORNER SHOP', 0, 4, '70px "Lilita One"', '#fbf3e6'); c.restore();
  if (pc) { rr(c, 1380, 140, 60, 70, 8); fillStroke(c, '#2a5cc8', INK, 3); T(c, 'POLICE', 1410, 176, '15px "Lilita One"', '#fff'); glowSpot(c, 1410, 175, 110, `rgba(90,140,255,${0.5 + 0.2 * Math.sin(t * 6)})`); }
  rr(c, 1060, 460, 360, 280, 4); fillStroke(c, '#b9dcef', INK, 3); if (pc) { c.fillStyle = 'rgba(30,50,90,.35)'; c.fillRect(1062, 462, 356, 276); bars(c, 1060, 460, 360, 280); }
  rr(c, 1500, 440, 200, FLOOR - 440, 3); fillStroke(c, pc ? '#1f3a64' : '#3f7a4a', INK, 4); rr(c, 1520, 460, 160, FLOOR - 470, 2); fillStroke(c, '#2a2218', INK, 2.5); glowSpot(c, 1600, 600, 140, 'rgba(255,214,150,.3)');
  c.fillStyle = '#b9b4aa'; c.fillRect(-400, FLOOR, W + 800, 100); c.fillStyle = '#4b4d54'; c.fillRect(-400, FLOOR + 100, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.moveTo(-400, FLOOR + 100); c.lineTo(W + 400, FLOOR + 100); c.stroke();
}
function bars(c, x, y, w, h) { c.strokeStyle = INK; c.lineWidth = 9; for (let bx = x + 40; bx < x + w; bx += 50) { c.beginPath(); c.moveTo(bx, y); c.lineTo(bx, y + h); c.stroke(); } c.strokeStyle = '#9aa3ad'; c.lineWidth = 5; for (let bx = x + 40; bx < x + w; bx += 50) { c.beginPath(); c.moveTo(bx, y); c.lineTo(bx, y + h); c.stroke(); } }

// ---------- doodles for the chapter cards ----------
const doodleKey = (c) => { c.save(); c.scale(1.6, 1.6); c.rotate(-0.3); c.translate(-36, 0); keyShape(c); c.restore(); };
const doodleRun = (c, t, L) => { sweets(c, 0, 10, 0.9); c.strokeStyle = '#e0503a'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-90 - i * 6, -30 + i * 30); c.lineTo(-140 - i * 6, -30 + i * 30); c.stroke(); } T(c, '?', 90, -60, '700 90px "Caveat"', '#24305e'); };

export default function ({ add, B, nth, end }) {
  // ==================== CHAPTER FOUR: how does it get to you? ====================
  add(B(52, 0) - 0.1, 'ch4 card', (c, t, k, L) => chapterCard(c, t, L, 'FOUR', 'How does it get to you?', (cc) => parcel(cc, 0, 10, 1.0, { rot: -0.08 })), null, 0.02, 0.4);

  // 53 recap: drugs, a stranger, code money, three envelopes ... to your front door?
  { const t0 = B(53, 0) - 0.05, q = (w) => B(53, w) - t0, aD = q('drugs'), aS = q('stranger'), aC = q('code'), aE = q('envelopes'), aH = q('how');
    add(t0, 'recap chain', (c, t, k, L) => {
      camera(c, { x: 930, y: 540, z: 1.0 }, { x: 950, y: 540, z: 1.05 }, k); deskBg(c, '#232c3a');
      const Y = 520, X = [230, 590, 950, 1310];
      for (let i = 0; i < 3; i++) crayonArrow(c, X[i] + 140, Y, X[i + 1] - 140, Y, (L - [aS, aC, aE][i] + 0.1) / 0.35);
      crayonArrow(c, X[3] + 140, Y, 1515, Y + 10, (L - aH) / 0.4);
      pinCard(c, X[0], Y, 300, 380, -0.04, L - aD + 0.15, 'YOUR ORDER', cc => { rr(cc, -80, -110, 160, 120, 10); fillStroke(cc, '#f2c84a', INK, 3); cc.strokeStyle = INK; cc.lineWidth = 6; cc.beginPath(); cc.arc(0, -110, 50, Math.PI, 0); cc.stroke(); pouch(cc, 0, -14, 0.8, 1); });
      pinCard(c, X[1], Y, 300, 380, 0.04, L - aS + 0.1, 'A STRANGER', cc => { photo(cc, 0, -50, 0.68, VENDOR, -0.02); T(cc, '?', 70, -120, '700 70px "Caveat"', RED); });
      pinCard(c, X[2], Y, 300, 380, -0.03, L - aC + 0.1, 'CODE MONEY', cc => { btc(cc, 0, -60, 70); T(cc, '1A9x…f3Q', 0, 40, '900 24px "Nunito"', '#5a6f86'); });
      pinCard(c, X[3], Y, 300, 380, 0.05, L - aE + 0.1, '3 ENVELOPES', cc => { envelope(cc, 0, -40, 0.8, { color: '#f3e6c8' }); envelope(cc, 6, -34, 0.6, { color: '#e6d4f0' }); envelope(cc, 12, -28, 0.4, { color: '#d8ecd8', sealed: true }); });
      // the front door, with a question mark
      const dl = L - aH - 0.25; if (dl > 0) { const s = pop(clamp(dl / 0.45)); c.save(); c.translate(1665, 540); c.scale(s * 0.9, s * 0.9); c.rotate(-0.02);
        c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-150, -270, 310, 560); rr(c, -160, -280, 310, 560, 6); fillStroke(c, '#fbf7ec', INK, 4);
        bricks(c, -140, -260, 270, 440, '#b5523c', 3); rr(c, -80, -200, 150, 380, 3); fillStroke(c, '#2b4f8a', INK, 4); rr(c, -50, -10, 90, 14, 3); fillStroke(c, '#d4b45a', INK, 2); c.beginPath(); c.arc(48, 30, 7, 0, 7); fillStroke(c, '#d4b45a', INK, 2);
        c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; rr(c, -60, -180, 50, 140, 2); c.stroke(); rr(c, 0, -180, 50, 140, 2); c.stroke(); rr(c, -60, 40, 50, 120, 2); c.stroke(); rr(c, 0, 40, 50, 120, 2); c.stroke();
        T(c, 'TO YOU?', 0, 226, '38px "Lilita One"', INK);
        const qb = Math.sin(L * 3) * 6; textOutlined(c, '?', 120, -230 + qb, { size: 120, fill: '#f2c84a', lw: 10 }); c.restore(); }
    }, null, 0.04, 0.5); }

  // 54 the postie whistling down a street
  { const t0 = B(54, 0) - 0.05, aP = B(54, 'post') - t0, aB = B(54, 'birthday') - t0, DOORX = 1110, PX = DOORX - 114;
    add(t0, 'postie street', (c, t, k, L) => {
      camera(c, { x: 900, y: 560, z: 1.04 }, { x: 990, y: 560, z: 1.1 }, k); terraceStreet(c, t, { postbox: 1440 });
      const wk = walkTo(L, 0, Math.max(0.6, aB - 0.5), 380, PX), post = clamp((L - aB + 0.2) / 0.5), Y = FLOOR + 30;
      const arms = wk.done ? [0.55, lerp(0.1, 1.5, ease(clamp((L - aB + 0.5) / 0.35))) - (post >= 1 ? ease(clamp((L - aB - 0.5) / 0.4)) * 1.2 : 0)] : [0.55, wk.walk ? 0.1 + Math.sin(wk.walk * Math.PI) * 0.3 : 0.1];
      const f = 1;
      // mail bag strap behind
      P(c, POSTIE, { x: wk.x, y: Y, face: f, walk: wk.walk, arms, mood: 'smug', eyes: wk.moving ? undefined : undefined }, t);
      c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(wk.x + 24, Y - 180); c.lineTo(wk.x - 34, Y - 100); c.stroke(); c.strokeStyle = '#7a4a2a'; c.lineWidth = 5; c.stroke();
      rr(c, wk.x - 78, Y - 128, 70, 64, 8); fillStroke(c, '#c9483a', INK, 3); rr(c, wk.x - 78, Y - 128, 70, 24, 6); fillStroke(c, '#a8382c', INK, 2.5);
      // parcel under the left arm
      const hl = hand(wk.x, Y, 1, f, arms, -1); parcel(c, hl[0] + 10, hl[1] - 30, 0.42, { rot: 0.05 });
      // birthday card into the letterbox
      if (post < 1) { const hr = hand(wk.x, Y, 1, f, arms, 1), ex = lerp(hr[0], DOORX, post), ey = lerp(hr[1] - 6, FLOOR - 166, post);
        c.save(); c.translate(ex, ey); c.scale(1 - post * 0.6, 1 - post * 0.6); rr(c, -40, -26, 80, 52, 4); fillStroke(c, '#f6b4c8', INK, 3); c.strokeStyle = 'rgba(120,40,60,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-38, -24); c.lineTo(0, 4); c.lineTo(38, -24); c.stroke(); c.beginPath(); c.arc(16, 10, 8, 0, 7); fillStroke(c, '#f2c84a', INK, 2); c.restore(); }
      // whistling notes
      for (let i = 0; i < 3; i++) { const ph = (L * 0.8 + i / 3) % 1; note(c, wk.x + 40 + ph * 70, Y - 270 - ph * 110 + Math.sin(ph * 9) * 8, Math.sin(ph * Math.PI), 0.9); }
    }, (c, t, k, L) => { caption(c, 'THE POST', 960, 120, L - aP, 1.8, { size: 76 }); }, 0.04, 0.5); }

  // 55a kitchen table: vacuum seal, hide it in a candle box, send it like any parcel
  { const t0 = B(55, 0) - 0.05, q = (w) => B(55, w) - t0, aV = q('vacuum'), aH = q('hide'), aBo = q('boring'), aS = q('send'), aPa = q('parcel');
    add(t0, 'kitchen packing', (c, t, k, L) => {
      camera(c, { x: 1000, y: 560, z: 1.18 }, { x: 1040, y: 580, z: 1.28 }, k); kitchen(c, t);
      const f = 1, sealing = L < aH, sway = Math.sin(L * 1.7) * 14;
      const arms = sealing ? [0.9 + Math.sin(L * 5) * 0.08, 1.05 + Math.sin(L * 4 + 1) * 0.1] : [1.0 + Math.sin(L * 4) * 0.12, 1.15 + Math.sin(L * 5 + 2) * 0.12];
      P(c, VENDOR, { x: 740 + sway, y: FLOOR, face: f, arms, mood: L > aBo && L < aS ? 'smug' : 'neutral' }, t);
      desk(c, 520, 980);
      // vacuum sealer
      const sx = 945, sy = 700; rr(c, sx - 120, sy - 62, 240, 62, 10); fillStroke(c, '#c9ced6', INK, 4); rr(c, sx - 120, sy - 78, 240, 24, 8); fillStroke(c, '#9aa3ad', INK, 3);
      const tight = ease(clamp((L - aV - 0.2) / 1.2)); c.beginPath(); c.arc(sx + 90, sy - 34, 8, 0, 7); fillStroke(c, tight >= 1 ? '#3fae5e' : '#e05a3a', INK, 2);
      // the pouch travels: on the sealer -> into the candle box
      const into = ease(clamp((L - aH) / 0.9)), px = lerp(sx - 10, 1165, into), py = lerp(sy - 78, sy - 40, into);
      if (L < aBo + 0.2) pouch(c, px, py, 0.9 - into * 0.25, tight);
      if (tight > 0 && tight < 1) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = (L * 3 + i / 3) % 1; c.beginPath(); c.arc(sx - 10, sy - 120, 30 + a * 50, -2.4, -0.7); c.globalAlpha = 1 - a; c.stroke(); c.globalAlpha = 1; } }
      // candle box -> parcel
      const toParcel = ease(clamp((L - aS) / 0.6)), slide = ease(clamp((L - aPa + 0.3) / 0.8));
      if (toParcel < 1) { c.save(); c.globalAlpha = 1 - toParcel; candleBox(c, 1175, sy, 1.0, L < aH ? 1 : 1 - ease(clamp((L - aBo) / 0.4))); c.restore(); }
      if (toParcel > 0) { c.save(); c.globalAlpha = toParcel; parcel(c, lerp(1175, 1330, slide), sy - 58, 0.9 * pop(toParcel), { label: 'PARCEL', rot: 0 }); c.restore(); }
      
    }, (c, t, k, L) => { caption(c, 'VACUUM SEALED', 960, 110, L - aV, Math.max(1.2, aH - aV - 0.2), { size: 64 }); }, 0.06, 0.5); }

  // 55b the review: stealth 10/10, thought it was a candle
  { const t0 = B(55, 'they') - 0.05, q = (w) => B(55, w) - t0, aSt = q('stealth'), aTen = q('ten'), aTh = q('thought');
    add(t0, 'stealth review', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 560, z: 1.08 }, k); deskBg(c, '#1f1c28');
      const x = 170, y = 90, w = 1580, h = 900; browserWin(c, x, y, w, h, 'candlemarket…onion', { bg: '#f6f2ea' });
      // product panel
      rr(c, x + 50, y + 110, 520, 520, 10); fillStroke(c, '#efe6d8', INK, 3); candleBox(c, x + 310, y + 520, 2.2, 0); T(c, 'STEALTH SHIPPING', x + 310, y + 590, '36px "Lilita One"', '#7a4a8a');
      T(c, 'REVIEWS', x + 640, y + 140, '52px "Lilita One"', INK, 'left');
      const rows = [['★★★★★', 'Arrived in four days.', 0], ['★★★★★', 'Great packaging. Would buy again.', 0.3], ['★★★★★', 'Stealth 10/10. Thought it was a candle.', aTen - 0.2]];
      rows.forEach(([st, txt, at], i) => { const p = easeOut(clamp((L - at) / 0.4)); if (p <= 0) return; const yy = y + 250 + i * 200, hl = i === 2;
        c.save(); c.globalAlpha = p; c.translate((1 - p) * 40, 0); rr(c, x + 630, yy - 60, w - 690, 140, 12); fillStroke(c, hl ? '#fff4c4' : '#fff', hl ? RED : INK, hl ? 5 : 3);
        c.beginPath(); c.arc(x + 690, yy + 10, 34, 0, 7); fillStroke(c, ['#c9783a', '#4a8ad5', '#3fae7e'][i], INK, 3); T(c, '?', x + 690, yy + 12, '40px "Lilita One"', '#fff');
        T(c, st, x + 750, yy - 20, '36px "Lilita One"', '#e0a03a', 'left');
        const full = txt, n = hl ? Math.floor(clamp((L - at - 0.1) / Math.max(0.6, aTh + 1.4 - at)) * full.length + (L > aTh + 1.6 ? full.length : 0)) : full.length;
        T(c, full.slice(0, Math.min(n, full.length)), x + 750, yy + 30, `800 ${hl ? 38 : 36}px "Nunito"`, INK, 'left'); c.restore(); });
    }, (c, t, k, L) => { caption(c, 'STEALTH', 960, 1000, L - aSt, 1.6, { size: 80 }); }, 0.04, 0.5); }

  // 56a the real world: a real person packs the parcel
  { const t0 = B(56, 0) - 0.05, q = (w) => B(56, w) - t0, aI = q('invisible'), aR = nth(56, 'real', 1) - t0, aPk = q('pack');
    add(t0, 'packing garage', (c, t, k, L) => {
      camera(c, { x: 860, y: 560, z: 1.2 }, { x: 900, y: 590, z: 1.3 }, k); garage(c, t);
      // the invisible internet: a faint purple web around the laptop
      const net = 1 - 0.5 * ease(clamp((L - aR) / 1.0));
      c.save(); c.globalAlpha = 0.6 * net; c.strokeStyle = '#b07ae0'; c.lineWidth = 3; const N = [[300, 250], [480, 180], [560, 360], [380, 420], [240, 400], [650, 250]];
      N.forEach((a, i) => N.forEach((b2, j) => { if (j > i && (i + j) % 2) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke(); } })); N.forEach(([x, y], i) => { c.beginPath(); c.arc(x, y + Math.sin(t * 2 + i) * 6, 10, 0, 7); c.fillStyle = '#c99ae8'; c.fill(); });
      onion(c, 440, 300 + Math.sin(t * 1.5) * 8, 0.8); c.restore();
      const f = -1, tapeP = clamp((L - aPk) / 1.4), arms = [1.0 + Math.sin(L * 3) * 0.1, L > aPk ? 1.2 + Math.sin(L * 6) * 0.25 : 0.9 + Math.sin(L * 2) * 0.06];
      P(c, VENDOR, { x: 1200, y: FLOOR, face: f, arms, mood: 'neutral', glow: { color: 'rgba(200,150,255,.35)', side: -1 } }, t);
      desk(c, 420, 1000);
      laptopSide(c, 560, 700, t, { face: 1 }); glowSpot(c, 560, 620, 200, 'rgba(180,120,255,.35)');
      // parcel being taped
      parcel(c, 930, 642, 1.0, { tape: '#e8d8a8' }); c.fillStyle = 'rgba(240,230,200,.9)'; c.fillRect(840, 600, 180 * tapeP, 18); c.strokeStyle = INK; c.lineWidth = 2; if (tapeP > 0) c.strokeRect(840, 600, 180 * tapeP, 18);
      const tx = 840 + 180 * tapeP; c.beginPath(); c.arc(tx + 20, 600, 26, 0, 7); fillStroke(c, '#d9483b', INK, 3); c.beginPath(); c.arc(tx + 20, 600, 10, 0, 7); fillStroke(c, '#c9a85a', INK, 2);
      // address label pen
      rr(c, 1180, 680, 120, 20, 3); fillStroke(c, '#fbf7ec', INK, 2); rr(c, 1200, 670, 70, 8, 3); fillStroke(c, '#2b4f8a', INK, 2);
    }, (c, t, k, L) => { caption(c, 'THE REAL WORLD', 960, 110, L - aR, 2.0, { size: 70 }); }, 0.12, 0.5); }

  // 56b drop it at a real post office, in front of a real camera
  { const t0 = B(56, 'drop') - 0.35, q = (w) => B(56, w) - t0, aPo = q('post'), aCam = q('camera');
    add(t0, 'post office cctv', (c, t, k, L) => {
      camera(c, { x: 960, y: 520, z: 1.0 }, { x: 990, y: 530, z: 1.08 }, k);
      const wk = walkTo(L, 0, Math.max(0.8, aPo - 0.2), 200, 1000), put = clamp((L - aPo) / 0.5);
      postOffice(c, t, L, wk.x);
      P(c, CLERK, { x: 1500, y: FLOOR, face: -1, ...I(t, 3, -1), arms: L > aPo + 0.4 ? [0.2, 1.0] : I(t, 3, -1).arms, talk: L > aPo + 0.5 && L < aPo + 1.4 }, t);
      postCounter(c, t);
      const arms = wk.done ? [lerp(1.2, 0.3, put), lerp(1.2, 0.3, put)] : [1.2, 1.2];
      P(c, VENDOR, { x: wk.x, y: FLOOR, face: 1, walk: wk.walk, arms, mood: 'neutral' }, t);
      const hr = hand(wk.x, FLOOR, 1, 1, arms, 1); parcel(c, lerp(hr[0] + 10, 1240, ease(put)), lerp(hr[1] - 30, 666, ease(put)), 0.6, { label: 'PARCEL' });
    }, (c, t, k, L) => {
      const v = clamp((L - aCam + 0.3) / 0.25); if (v <= 0) return; c.save(); c.globalAlpha = v; c.strokeStyle = '#f6efdd'; c.lineWidth = 8; const m = 90, s = 80;
      [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, a, b2]) => { c.beginPath(); c.moveTo(x, y + b2 * s); c.lineTo(x, y); c.lineTo(x + a * s, y); c.stroke(); });
      if (Math.floor(L * 2) % 2 === 0) { c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(150, 150, 16, 0, 7); c.fill(); } textOutlined(c, 'REC', 180, 152, { size: 44, fill: '#f6efdd', lw: 6, align: 'left' }); textOutlined(c, 'CAM 02', W - 140, 152, { size: 40, fill: '#f6efdd', lw: 6, align: 'right' });
      c.fillStyle = 'rgba(200,230,255,.05)'; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); c.restore();
    }, 0.06, 0.5); }

  // 56c and it has to arrive at a real front door
  { const t0 = nth(56, 'and', 2) - 0.05, aD = B(56, 'door') - t0;
    add(t0, 'front door handover', (c, t, k, L) => {
      camera(c, { x: 700, y: 640, z: 1.5 }, { x: 720, y: 650, z: 1.6 }, k);
      const open = ease(clamp((L - 0.4) / 0.5)); terraceStreet(c, t, { open: { i: 2, k: open }, postbox: false });
      const give = ease(clamp((L - Math.max(0.9, aD - 0.4)) / 0.6));
      if (open > 0.3) { const ba = [0.1, lerp(0.1, 1.2, give)]; P(c, BUYER, { x: 745, y: FLOOR - 20, face: -1, arms: ba, mood: give > 0.5 ? 'smug' : 'neutral' }, t); }
      const wk = walkTo(L, 0, 0.7, 420, 545), pa = [0.2, wk.done ? lerp(1.2, 0.9, give) : 1.2];
      P(c, POSTIE, { x: wk.x, y: FLOOR + 30, face: 1, walk: wk.walk, arms: pa, mood: 'smug' }, t);
      const hp = hand(wk.x, FLOOR + 30, 1, 1, pa, 1); parcel(c, lerp(hp[0] + 6, 650, give), lerp(hp[1] - 28, FLOOR - 196, give), 0.5, { label: '' });
      if (L < 0.5) { const p = L / 0.5; T(c, 'KNOCK', 640, 450 - p * 20, '30px "Lilita One"', INK); }
    }, null, 0.04, 0.45); }

  // 57 nine countries, 288 arrests
  { const t0 = B(57, 0) - 0.05, q = (w) => B(57, w) - t0, aN = q('nine'), aA = q('arrested'), aE = B(57, 'eight') - t0 + 0.3;
    const C = [['United States of America', [-98, 39]], ['United Kingdom', [-1.8, 52.6]], ['Germany', [10.4, 51.1]], ['Netherlands', [5.4, 52.2]], ['Austria', [14.5, 47.5]], ['France', [2.4, 46.6]], ['Switzerland', [8.2, 46.8]], ['Poland', [19.4, 52.1]], ['Brazil', [-51.9, -10.5]]];
    add(t0, 'operation map', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 990, y: 540, z: 1.06 }, k);
      const hl = {}, pins = []; C.forEach(([n, at], i) => { const ti = aN + i * 0.22; if (L > ti) hl[n] = '#f2c84a'; pins.push({ at, t0: ti, color: '#2a5cc8' }); });
      mapInsert(c, t, { vivid: true, dimAll: true, view: { lon: -42, lat: 25, span: 180 }, local: L, highlight: hl, pins });
    }, (c, t, k, L) => {
      dateTag(c, '2023 · ONE POLICE OPERATION', L - 0.2);
      const p = easeOut(clamp((L - aA + 0.2) / 0.4)); if (p <= 0) return; c.save(); c.translate(1560, 900); c.scale(p, p); c.rotate(-0.02);
      c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, -236, -96, 480, 200, 12); c.fill(); rr(c, -244, -104, 480, 200, 12); fillStroke(c, '#f6efdd', INK, 5); rr(c, -244, -104, 480, 54, 12); fillStroke(c, '#1f3a64', INK, 5);
      T(c, 'ARRESTED', -4, -76, '36px "Lilita One"', '#f6efdd'); const n = Math.round(288 * easeInOut(clamp((L - aA) / Math.max(1, aE - aA)))); T(c, String(n), -4, 32, '110px "Lilita One"', '#b3261e'); c.restore();
      const nc = clamp((L - aN) / 0.3); if (nc > 0) { c.globalAlpha = 1; c.save(); c.translate(330, 960); c.scale(pop(nc), pop(nc)); textOutlined(c, '9 COUNTRIES', 0, 0, { size: 64, fill: '#f6efdd', lw: 10 }); c.restore(); }
    }, 0.03, 0.5); }

  // 58 the network hid their clicks; it couldn't hide their parcels
  { const t0 = B(58, 0) - 0.05, q = (w) => B(58, w) - t0, aC = q('clicks'), aN = q('couldn\'t');
    add(t0, 'evidence parcels', (c, t, k, L) => {
      camera(c, { x: 1000, y: 560, z: 1.14 }, { x: 1040, y: 580, z: 1.24 }, k);
      room(c, t, { wall: '#3a4a63', wall2: '#2a3448', wainscot: 640, floor: '#3a3a42', dark: 0.12, lamps: [[1180, 60]], items: cc => { rr(cc, 1500, 140, 300, 90, 6); fillStroke(cc, '#f2c84a', INK, 4); T(cc, 'EVIDENCE', 1650, 186, '54px "Lilita One"', INK); cabinet(cc, 140, FLOOR - 200, 130, 300); cabinet(cc, 280, FLOOR - 200, 130, 300); } });
      const put = ease(clamp((L - aN + 0.6) / 0.8)), arms = [0.2, lerp(1.1, 1.0, put)];
      P(c, COP(2), { x: 1640, y: FLOOR, face: -1, arms, mood: put > 0.8 ? 'smug' : 'neutral' }, t);
      desk(c, 360, 1160);
      // laptop + the onion "cloak" hiding the clicks
      laptopSide(c, 560, 700, t, { face: 1 }); glowSpot(c, 560, 620, 180, 'rgba(180,120,255,.3)');
      const oc = easeOut(clamp((L - aC + 0.6) / 0.5)); if (oc > 0) { c.save(); c.globalAlpha = oc; onion(c, 560, 470 + Math.sin(t * 1.8) * 6, 1.25); c.restore(); for (let i = 0; i < 3; i++) { const ph = (L * 0.9 + i / 3) % 1; c.save(); c.globalAlpha = (1 - ph) * oc * 0.8; T(c, 'click', 470 + i * 70, 640 - ph * 80, '28px "Caveat"', '#e0d0ff'); c.restore(); } }
      // stacks of parcels with evidence tags
      [[920, 0], [1100, 0], [1280, 0], [1010, 1], [1190, 1], [1100, 2]].forEach(([x, r], i) => { parcel(c, x, 640 - r * 110, 0.95, { rot: (hash(i) - 0.5) * 0.08 }); rr(c, x - 70, 640 - r * 110 - 30, 60, 34, 3); fillStroke(c, '#f2c84a', INK, 2); T(c, '#' + (100 + i * 7), x - 40, 640 - r * 110 - 13, '900 16px "Nunito"', INK); });
      const hp = hand(1640, FLOOR, 1, -1, arms, 1); parcel(c, lerp(hp[0] - 40, 1280, put), lerp(hp[1] + 10, 530, put), 0.95, { rot: 0.05 });
    }, (c, t, k, L) => { caption(c, "IT COULDN'T HIDE\nTHEIR PARCELS", 960, 930, L - aN, 3.0, { size: 74 }); }, 0.06, 0.5); }

  // ==================== CHAPTER FIVE: can't you just get scammed? ====================
  add(B(59, 0) - 0.1, 'ch5 card', (c, t, k, L) => chapterCard(c, t, L, 'FIVE', "Can't you just get scammed?", doodleRun), null, 0.02, 0.4);

  // 60 the grown-up holding everyone's sweets ... tiptoes off
  { const t0 = B(60, 0) - 0.05, q = (w) => B(60, w) - t0, aQ = q('question'), aR = q('runs');
    add(t0, 'grownup runs off', (c, t, k, L) => {
      camera(c, { x: 920, y: 620, z: 1.2 }, { x: 990, y: 620, z: 1.28 }, k); playground(c, t);
      const run = walkTo(L, aR - 0.1, 2.4, 960, 1900), gone = L > aR;
      const shock = L > aR + 0.3;
      P(c, KID1, { x: 470, y: FLOOR, face: 1, ...(shock ? { arms: [1.8, 1.8], face: 1 } : I(t, 7, 1)), mood: shock ? 'shock' : 'neutral' }, t);
      P(c, KID2, { x: 680, y: FLOOR, face: 1, ...(shock ? { arms: [2.2, 2.0], face: 1 } : I(t, 8, 1)), mood: shock ? 'shock' : 'neutral' }, t);
      const glance = L > aQ && L < aR ? (Math.sin((L - aQ) * 3) > 0 ? 1 : -1) : (gone ? 1 : -1);
      const arms = [1.1, 1.1], bob = gone ? Math.abs(Math.sin(L * 6)) * 10 : 0;
      P(c, GROWNUP, { x: run.x, y: FLOOR - bob, face: glance, walk: gone ? run.walk * 0.5 : 0, arms, mood: gone ? 'smug' : 'neutral', eyes: gone ? 'closed' : undefined }, t);
      const hl = hand(run.x, FLOOR - bob, 1, glance, arms, -1), hr = hand(run.x, FLOOR - bob, 1, glance, arms, 1);
      sweets(c, hl[0], hl[1] - 30, 0.6); footballCard(c, hr[0], hr[1] - 30, 0.6, 0.1);
      if (gone) { c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(run.x - 80 - i * 20, FLOOR - 260 + i * 60); c.lineTo(run.x - 130 - i * 20, FLOOR - 260 + i * 60); c.stroke(); } }
      if (L > aR - 0.6 && L < aR + 1.8) { const p = clamp((L - aR + 0.6) / 0.4); T(c, 'tiptoe', run.x - 10, FLOOR + 50, `700 ${Math.round(40 * p)}px "Caveat"`, '#fbf3e6'); }
    }, null, 0.04, 0.5); }

  // 61 + 62 Evolution, March 2015: the biggest market; then the site is gone with an estimated $12 million
  { const t0 = B(61, 0) - 0.05, q = (w) => B(61, w) - t0, aV = q('verto'), aK = q('kimble'), aHo = q('holding');
    const g0 = B(62, 0) - 0.05, aG = B(62, 'gone') - g0, aAl = B(62, 'along') - g0, aTw = B(62, 'twelve') - g0;
    const scene = (c, t, L, gone, run) => {
      darkHQ(c, t);
      monitor(c, 420, 110, 1080, 400, ([x, y, w, h]) => evoScreen(c, x, y, w, h, t, L, gone)); glowSpot(c, 960, 320, 700, gone > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(90,220,170,.16)');
    };
    add(t0, 'evolution hq', (c, t, k, L) => {
      camera(c, { x: 960, y: 480, z: 1.04 }, { x: 960, y: 500, z: 1.12 }, k); scene(c, t, L, 0);
      const fill = 0.35 + 0.65 * ease(clamp((L - 0.5) / Math.max(1, aHo + 1 - 0.5)));
      coinSafe(c, 960, t, fill);
      // coins streaming from the screen into the safe
      for (let i = 0; i < 4; i++) { const ph = (L * 0.7 + i / 4) % 1; btc(c, lerp(1200 - i * 90, 960, ph), lerp(480, FLOOR - 200, ph) - Math.sin(ph * Math.PI) * 80, 16); }
      P(c, VERTO, { x: 560, y: FLOOR, face: 1, ...I(t, 1, 1), glow: { color: 'rgba(120,255,200,.35)', side: 1 } }, t);
      P(c, KIMBLE, { x: 1360, y: FLOOR, face: -1, ...I(t, 2, -1), arms: L > aHo ? [0.2, 1.6 + Math.sin(L * 4) * 0.1] : I(t, 2, -1).arms, glow: { color: 'rgba(120,255,200,.35)', side: -1 } }, t);
    }, (c, t, k, L) => { dateTag(c, 'MARCH 2015 · EVOLUTION', L - 0.2); tag(c, 'VERTO', 330, 640, L - aV + 0.1); tag(c, 'KIMBLE', 1600, 640, L - aK + 0.1); }, 0.06, 0.5);
    add(g0, 'evolution gone', (c, t, k, L) => {
      camera(c, { x: 960, y: 500, z: 1.12 }, { x: 960, y: 500, z: 1.05 }, k);
      const gone = clamp((L - aG + 0.1) / 0.2); scene(c, t, L + 10, gone);
      const grab = clamp((L - aAl + 0.2) / 0.4), run = walkTo(L, aAl + 0.2, 1.6, 0, 1300);
      coinSafe(c, 960, t, grab > 0 ? 0 : 1);
      const shock = gone > 0 && L < aAl;
      if (grab > 0) sack(c, 560 + run.x - 70, FLOOR - 270, 1.0);
      P(c, VERTO, { x: 560 + run.x, y: FLOOR, face: run.moving || run.done ? 1 : 1, walk: run.walk * 1.3, arms: run.moving ? [2.6, 0.3] : shock ? [0.3, 0.3] : I(t, 1, 1).arms, mood: 'smug' }, t);
      P(c, KIMBLE, { x: 1360 + run.x, y: FLOOR, face: run.moving || run.done ? 1 : -1, walk: run.walk * 1.3, arms: run.moving ? [0.6, 0.6] : I(t, 2, -1).arms, mood: 'smug' }, t);
    }, (c, t, k, L) => {
      const p = clamp((L - aTw + 0.2) / 0.3); if (p <= 0) return; c.save(); c.translate(960, 930); c.scale(pop(p), pop(p));
      textOutlined(c, 'AN ESTIMATED', 0, -62, { size: 44, fill: '#f6efdd', lw: 8 }); textOutlined(c, '$12 MILLION', 0, 10, { size: 110, fill: YEL, lw: 12 }); c.restore();
    }, 0.06, 0); }

  // 63 exit scam: who do victims complain to? "Hello, officer..."
  { const t0 = B(63, 0) - 0.05, q = (w) => B(63, w) - t0, aE = q('exit'), aVi = q('victims'), aH = q('hello'), aM = B(63, 'money') - t0 + 0.45;
    add(t0, 'police front desk', (c, t, k, L) => {
      camera(c, { x: 940, y: 520, z: 1.02 }, { x: 1080, y: 540, z: 1.12 }, k); policeDesk(c, t);
      const slow = L > aM + 0.3 && L < aM + 1.1;
      P(c, COP(1), { x: 1450, y: FLOOR, face: -1, ...I(t, 4, -1), mood: 'neutral', eyes: slow ? 'closed' : undefined }, t);
      policeCounter(c);
      const wk = walkTo(L, Math.max(0.2, aVi - 1.6), 1.6, 300, 1180), talk = L > aH && L < aM;
      const arms = talk ? [0.4 + Math.abs(Math.sin(L * 3)) * 0.6, 0.9 + Math.sin(L * 4) * 0.3] : wk.moving ? undefined : I(t, 5, 1).arms;
      P(c, BUYER, { x: wk.x, y: FLOOR, face: 1, walk: wk.walk, arms, talk, mood: talk ? 'worried' : 'sad' }, t);
      if (L > aM + 1.1) bubble(c, 1560, 330, '...', L - aM - 1.1, { size: 48 });
    }, (c, t, k, L) => { caption(c, 'EXIT SCAM', 960, 110, L - aE, 2.2, { size: 84 }); }, 0.06, 0.5); }

  // 64 the open secret: a lot of it is scams, especially the famous stuff
  { const t0 = B(64, 0) - 0.05, q = (w) => B(64, w) - t0, aS = q('scams'), aF = q('famous');
    add(t0, 'scams chalkboard', (c, t, k, L) => {
      camera(c, { x: 960, y: 500, z: 1.0 }, { x: 1000, y: 470, z: 1.07 }, k); classroom(c, t);
      // chalk title
      const n = Math.floor(clamp((L - 0.1) / 1.2) * 27); c.save(); c.globalAlpha = 0.92; T(c, "The dark web's open secret:".slice(0, n), 1130, 220, '700 66px "Caveat"', '#f4f1ea'); c.restore();
      stamp(c, 'A LOT OF IT IS SCAMS', 1130, 350, L - aS, -0.05, '#e04a3a', 64);
      [[880, 'HITMEN FOR HIRE', '#d9483b'], [1380, 'RED ROOMS', '#7a1a2a']].forEach(([x, s, col], i) => { const lt = L - aF - i * 0.35; if (lt <= 0) return; const p = pop(clamp(lt / 0.4)); c.save(); c.translate(x, 510); c.rotate(i ? 0.04 : -0.04); c.scale(p, p); rr(c, -200, -60, 400, 120, 6); fillStroke(c, '#fbf3c4', INK, 3); T(c, s, 0, -8, '40px "Lilita One"', col); T(c, 'famous!', 0, 34, '700 30px "Caveat"', '#5a5f6a'); c.restore(); });
      const point = L > aS - 0.3 ? 1 : 0, arms = [0.2 + Math.sin(t) * 0.05, point ? 2.1 + Math.sin(L * 2) * 0.08 : 1.4];
      P(c, TEACHER, { x: 330, y: FLOOR, face: 1, arms, talk: false, mood: 'neutral', hold: (cc) => { cc.save(); cc.strokeStyle = INK; cc.lineWidth = 9; cc.lineCap = 'round'; cc.beginPath(); cc.moveTo(0, 70); cc.lineTo(0, 250); cc.stroke(); cc.strokeStyle = '#c9955a'; cc.lineWidth = 5; cc.stroke(); cc.restore(); }, holdSide: 1 }, t);
      // front row desk tops
      [[700, '#c9955a'], [1300, '#c9955a']].forEach(([x, col]) => { rr(c, x - 220, 930, 440, 30, 4); fillStroke(c, col, INK, 4); rr(c, x - 200, 960, 400, 200, 3); fillStroke(c, shade(col, 0.8), INK, 4); });
    }, null, 0.04, 0.5); }

  // 65 hitmen for hire: scammers who take the money and do nothing
  { const t0 = B(65, 0) - 0.05, q = (w) => B(65, w) - t0, aSc = q('scammers'), aM = q('money'), aN = q('nothing'), aWh = q('whole');
    add(t0, 'hitman scammer', (c, t, k, L) => {
      camera(c, { x: 950, y: 520, z: 1.18 }, { x: 990, y: 540, z: 1.26 }, k); bedroomNight(c, t);
      monitor(c, 200, 190, 700, 400, ([x, y, w, h]) => {
        c.fillStyle = '#16080a'; c.fillRect(x, y, w, h); c.fillStyle = '#5a1418'; c.fillRect(x, y, w, 70); T(c, 'HITMAN FOR HIRE', x + w / 2, y + 37, '46px "Lilita One"', '#f2e6d0');
        c.save(); c.translate(x + 140, y + 200); c.strokeStyle = '#d9483b'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 60, 0, 7); c.moveTo(-80, 0); c.lineTo(80, 0); c.moveTo(0, -80); c.lineTo(0, 80); c.stroke(); c.restore();
        T(c, 'Discreet.', x + 260, y + 160, '900 34px "Nunito"', '#e8d8c8', 'left'); T(c, 'Professional.', x + 260, y + 205, '900 34px "Nunito"', '#e8d8c8', 'left');
        rr(c, x + 260, y + 260, 360, 70, 12); fillStroke(c, L > aM ? '#2fb35e' : '#8a1c1c', INK, 3); T(c, L > aM ? 'PAID ✓' : 'PAY IN BITCOIN', x + 440, y + 296, '34px "Lilita One"', '#fff');
        if (L > aM) { const p = easeOut(clamp((L - aM) / 0.3)); c.save(); c.globalAlpha = p; rr(c, x + w - 300, y + h - 80 - p * 10, 280, 60, 8); fillStroke(c, '#f6efdd', INK, 3); T(c, 'NEW ORDER ₿', x + w - 160, y + h - 50 - p * 10, '28px "Lilita One"', INK); c.restore(); }
      });
      // sticky note on the bezel
      if (L > aN - 0.2) { const p = pop(clamp((L - aN + 0.2) / 0.4)); c.save(); c.translate(880, 210); c.rotate(0.08); c.scale(p, p); rr(c, -80, -60, 160, 130, 3); fillStroke(c, '#f6e27a', INK, 3); T(c, 'JOBS', 0, -26, '700 40px "Caveat"', INK); T(c, 'DONE: 0', 0, 22, '700 40px "Caveat"', RED); c.restore(); }
      const lean = L > aN, arms = lean ? [2.9, 2.9] : [0.9 + Math.abs(Math.sin(L * 4)) * 0.4, 0.9 + Math.abs(Math.sin(L * 4 + 1.5)) * 0.4];
      P(c, SCAMMER, { x: 1480, y: FLOOR, face: lean ? 0 : -1, arms, mood: 'smug', eyes: lean ? 'closed' : 'down' }, t);
      tableSide(c, 140, 1560, 682, '#5a4a3a');
      // coin piles growing
      const n = Math.floor(clamp((L - aSc + 0.5) / 3) * 9) + 2; for (let i = 0; i < n; i++) { const col = i % 3, h = Math.floor(i / 3); btc(c, 1110 + col * 86, 660 - h * 22, 22); }
    }, (c, t, k, L) => { if (L > aWh - 0.1) tag(c, 'WE MADE A VIDEO ON THIS', 1500, 110, L - aWh + 0.1, '#f6efdd', 36); }, 0.08, 0.5); }

  // 66 red rooms: nobody has ever found one; pay, then a loading screen forever
  { const t0 = B(66, 0) - 0.05, q = (w) => B(66, w) - t0, aNo = q('nobody'), aPg = q('pages'), aBt = q('bitcoin'), aLo = q('loading');
    add(t0, 'red room loading', (c, t, k, L) => {
      camera(c, { x: 960, y: 480, z: 1.12 }, { x: 920, y: 470, z: 1.2 }, k); darkRoom(c, t);
      const paid = L > aBt + 0.4, load = L > aLo - 0.2;
      monitor(c, 210, 110, 1040, 560, ([x, y, w, h]) => {
        c.fillStyle = '#1a0608'; c.fillRect(x, y, w, h); c.fillStyle = '#6a0c12'; c.fillRect(x, y, w, 76); T(c, 'RED ROOM', x + 40, y + 40, '54px "Lilita One"', '#f2e6d0', 'left');
        if (Math.floor(L * 1.5) % 2 === 0) { c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(x + w - 150, y + 38, 12, 0, 7); c.fill(); } T(c, 'LIVE', x + w - 70, y + 40, '40px "Lilita One"', '#ff8a80');
        c.fillStyle = '#000'; c.fillRect(x + 40, y + 100, w - 80, h - 230);
        if (load) { c.save(); c.translate(x + w / 2, y + 100 + (h - 230) / 2 - 20); c.rotate(L * 5); c.strokeStyle = '#3a3a3a'; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, 60, 0, 7); c.stroke(); c.strokeStyle = '#e8e2d4'; c.beginPath(); c.arc(0, 0, 60, 0, 1.6); c.stroke(); c.restore();
          T(c, 'LOADING' + '...'.slice(0, 1 + Math.floor(L * 2) % 3), x + w / 2, y + h - 190, '40px "Lilita One"', '#e8e2d4'); }
        else { onion(c, x + w / 2, y + 100 + (h - 230) / 2, 0.6); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x + w / 2 + 120, y + 230); c.lineTo(x + w / 2 + 180, y + 270); c.lineTo(x + w / 2 + 120, y + 310); c.fill(); }
        rr(c, x + w / 2 - 230, y + h - 110, 460, 80, 14); fillStroke(c, paid ? '#2fb35e' : '#c7342a', INK, 3); T(c, paid ? 'PAID ✓' : 'PAY ₿ TO WATCH', x + w / 2, y + h - 70, '40px "Lilita One"', '#fff');
      });
      tableSide(c, 120, 1300, 762, '#3a2e28');
      // coin flies into the button
      const fl = clamp((L - aBt + 0.1) / 0.5); if (fl > 0 && fl < 1) btc(c, lerp(1500, 730, ease(fl)), lerp(560, 600, ease(fl)) - Math.sin(fl * Math.PI) * 120, 28);
      const bored = clamp((L - aLo) / 2), arms = L > aBt - 0.4 && L < aBt + 0.2 ? [0.2, 1.4] : [0.15 + bored * 0, 0.15];
      P(c, VIEWER, { x: 1560, y: FLOOR, face: -1, arms, mood: bored > 0.2 ? 'sad' : 'neutral', glow: { color: 'rgba(255,80,80,.35)', side: -1 }, eyes: bored > 0.5 ? 'down' : undefined }, t);
      wallClock(c, 1640, 230, 70, t * 30, 9);
    }, (c, t, k, L) => { caption(c, 'NOBODY HAS EVER\nFOUND ONE', 960, 940, L - aNo, Math.max(1.5, aPg - aNo), { size: 70 }); }, 0.08, 0.5); }

  // ==================== CHAPTER SIX: so how does anyone get caught? ====================
  add(B(67, 0) - 0.1, 'ch6 card', (c, t, k, L) => chapterCard(c, t, L, 'SIX', 'So how does anyone get caught?', doodleKey), null, 0.02, 0.4);

  // 68 a door locked with maths; the owner hides the key under the mat
  { const t0 = B(68, 0) - 0.05, aHw = B(68, 'how') - t0;
    add(t0, 'maths lock', (c, t, k, L) => {
      camera(c, { x: 960, y: 520, z: 1.0 }, { x: 940, y: 540, z: 1.07 }, k);
      const drop = clamp((L - 1.0) / 0.6), leave = walkTo(L, 1.8, 1.6, 1240, 2200);
      lockHouse(c, t, { key: drop >= 1 });
      const arms = L < 1.6 ? [0.2, lerp(0.4, 0.9, clamp(L / 0.6))] : undefined;
      P(c, VENDOR, { x: leave.x, y: FLOOR, face: L < 0.5 ? -1 : L < 1.7 ? (Math.sin(L * 6) > 0 ? -1 : 1) : 1, walk: leave.walk, arms, mood: 'smug' }, t);
      if (drop < 1 && L < 1.7) { const hr = hand(1240, FLOOR, 1, -1, [0.2, 0.9], 1); c.save(); c.translate(lerp(hr[0], 1080, ease(drop)), lerp(hr[1], FLOOR + 48, ease(drop))); c.rotate(drop * 3); keyShape(c); c.restore(); }
      const ag = walkTo(L, 2.2, 1.6, -160, 520);
      P(c, AGENT, { x: ag.x, y: FLOOR, face: 1, walk: ag.walk, arms: ag.done ? [0.2, 2.6] : undefined, mood: 'worried' }, t);
      if (L > aHw) bubble(c, 640, 300, '?', L - aHw, { size: 70, think: true });
    }, null, 0.04, 0.5); }

  // 69 the maths almost never breaks; people do (the key under the mat)
  { const t0 = B(69, 0) - 0.05, q = (w) => B(69, w) - t0, aMa = q('maths'), aPe = q('people');
    add(t0, 'key under mat', (c, t, k, L) => {
      camera(c, { x: 880, y: 620, z: 1.24 }, { x: 900, y: 650, z: 1.32 }, k);
      const tug = L > aMa && L < aPe - 0.2, lift = ease(clamp((L - aPe) / 0.5));
      lockHouse(c, t, { key: true, mat: lift, shake: tug ? 1 : 0 });
      const arms = tug ? [1.4, 1.5 + Math.sin(L * 14) * 0.1] : lift > 0 ? [0.3, 0.3] : [0.2, 2.6];
      P(c, AGENT, { x: 690, y: FLOOR, face: 1, arms, mood: lift > 0.6 ? 'smug' : tug ? 'angry' : 'worried', lookY: lift > 0 ? 8 : 0 }, t);
    }, (c, t, k, L) => {
      const a = L - aMa, b2 = L - aPe; if (a > 0) { const p = clamp(a / 0.3); c.save(); c.globalAlpha = p; textOutlined(c, 'THE MATHS ALMOST NEVER BREAKS.', 960, 110, { size: 64, fill: '#f6efdd', lw: 10 }); c.restore(); }
      if (b2 > 0) { const s = pop(clamp(b2 / 0.35)); c.save(); c.translate(960, 205); c.scale(s, s); textOutlined(c, 'PEOPLE DO.', 0, 0, { size: 96, fill: YEL, lw: 12 }); c.restore(); }
    }, 0.04, 0); }

  // 70 Silk Road's boss: a coding question from his real email; AlphaBay's boss: his address in the welcome emails
  { const t0 = B(70, 0) - 0.05, q = (w) => B(70, w) - t0, aR = q('real'), aA = q('alphabay\'s'), aP = q('personal');
    const blur = (c, x, y, w) => { c.fillStyle = '#9aa3ad'; rr(c, x, y - 12, w, 24, 12); c.fill(); };
    const mark = (c, x, y, w, p) => { if (p <= 0) return; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#f6e04a'; c.fillRect(x - 10, y - 26, (w + 20) * easeOut(p), 52); c.restore(); };
    const ring = (c, x, y, w, p, label) => { if (p <= 0) return; c.save(); c.strokeStyle = '#d9302a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); const n = 40 * clamp(p); for (let i = 0; i <= n; i++) { const a = i / 40 * Math.PI * 2.1 - 1.2; const xx = x + w / 2 + Math.cos(a) * (w / 2 + 34), yy = y + Math.sin(a) * 46; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); if (p > 0.8) tag(c, label, x + w / 2, y + 96, (p - 0.8) * 2, '#fbe1dc', 32); };
    add(t0, 'boss emails', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 }, k); deskBg(c, '#2a2f3d');
      // forum post (left)
      const p1 = easeOut(clamp(L / 0.4)); c.save(); c.globalAlpha = p1; c.translate(0, (1 - p1) * 40);
      const x = 110, y = 190, w = 800, h = 700; c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, x + 12, y + 16, w, h, 14); c.fill(); rr(c, x, y, w, h, 14); fillStroke(c, '#f6f7f9', INK, 4);
      c.save(); rr(c, x, y, w, 70, 14); c.clip(); c.fillStyle = '#e8862a'; c.fillRect(x, y, w, 70); c.restore(); T(c, 'CODING HELP FORUM', x + 30, y + 36, '38px "Lilita One"', '#fff', 'left');
      T(c, 'Question about my code', x + 40, y + 130, '900 38px "Nunito"', '#2b4f8a', 'left');
      rr(c, x + 40, y + 180, w - 80, 220, 8); fillStroke(c, '#eef0f3', '#c9ced6', 2); ['#7d6ab8', '#3fae7e', '#d9483b', '#4a8ad5', '#7d6ab8'].forEach((col, i) => { c.fillStyle = col; c.fillRect(x + 70 + (i % 2) * 40, y + 210 + i * 38, 160 + hash(i) * 260, 14); });
      T(c, 'Posted from:', x + 40, y + 470, '800 32px "Nunito"', '#6b7480', 'left'); mark(c, x + 300, y + 470, 400, (L - aR) / 0.5); blur(c, x + 300, y + 470, 400);
      ring(c, x + 300, y + 470, 400, (L - aR - 0.3) / 0.6, 'HIS REAL EMAIL ADDRESS');
      c.restore(); tag(c, "SILK ROAD'S BOSS", 510, 130, L - 0.3, '#f6efdd', 40);
      // AlphaBay welcome email (right)
      const p2 = easeOut(clamp((L - aA + 0.2) / 0.4)); if (p2 > 0) { c.save(); c.globalAlpha = p2; c.translate(0, (1 - p2) * 40);
        const X = 1010, Y = 190, w2 = 800; c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, X + 12, Y + 16, w2, 700, 14); c.fill(); rr(c, X, Y, w2, 700, 14); fillStroke(c, '#f6f7f9', INK, 4);
        c.save(); rr(c, X, Y, w2, 70, 14); c.clip(); c.fillStyle = '#2b4f8a'; c.fillRect(X, Y, w2, 70); c.restore(); T(c, 'Inbox · 1 new message', X + 30, Y + 36, '800 30px "Nunito"', '#fff', 'left');
        T(c, 'From:', X + 40, Y + 130, '800 32px "Nunito"', '#6b7480', 'left'); mark(c, X + 200, Y + 130, 420, (L - aP) / 0.5); blur(c, X + 200, Y + 130, 420);
        T(c, 'Subject:', X + 40, Y + 290, '800 32px "Nunito"', '#6b7480', 'left'); T(c, 'Welcome to AlphaBay!', X + 180, Y + 290, '900 34px "Nunito"', INK, 'left');
        c.fillStyle = '#dfe4ea'; c.fillRect(X + 40, Y + 330, w2 - 80, 3);
        ['Welcome to the market!', 'Your account is ready.'].forEach((s, i) => T(c, s, X + 40, Y + 390 + i * 56, '700 32px "Nunito"', '#2b2f36', 'left'));
        for (let i = 0; i < 4; i++) { c.fillStyle = '#c9ced6'; c.fillRect(X + 40, Y + 520 + i * 40, 520 - i * 60, 14); }
        ring(c, X + 200, Y + 130, 420, (L - aP - 0.3) / 0.6, 'HIS PERSONAL EMAIL ADDRESS');
        c.restore(); tag(c, "ALPHABAY'S BOSS", 1410, 130, L - aA + 0.1, '#f6efdd', 40); }
    }, null, 0.04, 0.5); }

  // 71 the police become the shopkeeper
  { const t0 = B(71, 0) - 0.05, aBe = B(71, 'become') - t0;
    add(t0, 'cop shopkeeper', (c, t, k, L) => {
      camera(c, { x: 960, y: 520, z: 1.02 }, { x: 1040, y: 520, z: 1.1 }, k); shopInside(c, t);
      const wk = walkTo(L, 0.3, Math.max(1.2, aBe - 0.6), 300, 1130), ap = clamp((L - aBe) / 0.4), wave = L > aBe + 0.5;
      const cop = DUTCH(1), arms = wave ? [0.2, 2.4 + Math.sin(L * 8) * 0.3] : undefined;
      P(c, cop, { x: wk.x, y: FLOOR, face: wk.done ? 1 : 1, walk: wk.walk, arms, mood: ap > 0.5 ? 'smug' : 'neutral' }, t);
      apron(c, wk.x, FLOOR, 1, ap);
      P(c, CROWD(2), { x: 1720, y: FLOOR, face: -1, ...I(t, 6, -1), mood: wave ? 'smug' : 'neutral' }, t);
      shopCounter(c);
    }, null, 0.06, 0.5); }

  // 72 Hansa, June 2017: Dutch police quietly running the market
  { const t0 = B(72, 0) - 0.05, q = (w) => B(72, w) - t0, aRun = q('run'), aMo = q('month');
    const tickets = ['Where is my order?', 'Can I change my address?', 'Is the shop safe?', 'Refund please', 'Thanks for the fast reply!'];
    add(t0, 'hansa admin', (c, t, k, L) => {
      camera(c, { x: 960, y: 500, z: 1.02 }, { x: 980, y: 520, z: 1.1 }, k);
      dutchOffice(c, t, (cc, x, y, w, h) => {
        cc.fillStyle = '#eef3f0'; cc.fillRect(x, y, w, h); cc.fillStyle = '#2f7a72'; cc.fillRect(x, y, w, 64); T(cc, 'HANSA MARKET · ADMIN', x + 30, y + 33, '40px "Lilita One"', '#f6efdd', 'left'); onionIcon(cc, x + w - 50, y + 32, 0.25);
        T(cc, 'SUPPORT TICKETS', x + 30, y + 100, '30px "Lilita One"', '#2f7a72', 'left');
        tickets.forEach((s, i) => { const yy = y + 140 + i * 56, done = L > aRun - 0.4 + i * 0.7; rr(cc, x + 30, yy, w - 60, 46, 6); fillStroke(cc, done ? '#e2f4e8' : '#fff', '#9aa3ad', 2); T(cc, '#' + (4512 + i), x + 50, yy + 24, '900 22px "Nunito"', '#6b7480', 'left'); T(cc, s, x + 150, yy + 24, '800 26px "Nunito"', INK, 'left');
          if (done) { rr(cc, x + w - 230, yy + 8, 180, 30, 15); fillStroke(cc, '#3fae5e', INK, 2); T(cc, 'REPLIED ✓', x + w - 140, yy + 23, '20px "Lilita One"', '#fff'); } });
      });
      // calendar on the wall: days crossed off for a month
      const cx = 1530, cy = 300; rr(c, cx, cy, 250, 240, 6); fillStroke(c, '#fbf7ec', INK, 3); rr(c, cx, cy, 250, 54, 6); fillStroke(c, '#c9302a', INK, 3); T(c, 'JUNE · JULY', cx + 125, cy + 28, '30px "Lilita One"', '#fff');
      const days = Math.floor(clamp((L - 0.5) / Math.max(1, aMo + 1 - 0.5)) * 30); for (let i = 0; i < 30; i++) { const gx = cx + 18 + (i % 6) * 38, gy = cy + 72 + Math.floor(i / 6) * 32; c.strokeStyle = '#c9ced6'; c.lineWidth = 1.5; c.strokeRect(gx, gy, 32, 26); if (i < days) { c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.moveTo(gx + 5, gy + 4); c.lineTo(gx + 27, gy + 22); c.moveTo(gx + 27, gy + 4); c.lineTo(gx + 5, gy + 22); c.stroke(); } }
      // officer typing (left) and officer with coffee (right)
      const ty = [1.15 + Math.sin(L * 13) * 0.07, 1.25 + Math.sin(L * 11 + 1) * 0.07];
      P(c, DUTCH(0), { x: 430, y: FLOOR, face: 1, arms: ty, mood: 'neutral', glow: { color: 'rgba(120,220,200,.3)', side: 1 } }, t);
      const sip = Math.sin(L * 1.3) > 0.4, mugArm = sip ? 2.6 : 1.0;
      P(c, DUTCH(2), { x: 1500, y: FLOOR, face: -1, arms: [0.9, mugArm], hold: mugHold, holdSide: 1, mood: 'smug', eyes: sip ? 'closed' : undefined }, t);
      desk(c, 480, 960);
      laptopSide(c, 640, 700, t, { face: -1 }); laptopSide(c, 1310, 700, t, { face: 1 });
      rr(c, 900, 680, 120, 20, 3); fillStroke(c, '#f6efdd', INK, 2); rr(c, 1080, 660, 34, 40, 5); fillStroke(c, '#e8e2d4', INK, 3);
    }, (c, t, k, L) => { dateTag(c, 'JUNE 2017 · HANSA MARKET', L - 0.2); }, 0.05, 0.5); }

  // 73 FBI shuts AlphaBay; its customers move to Hansa; vendors 1,000 -> 8,000
  { const t0 = B(73, 0) - 0.05, q = (w) => B(73, w) - t0, aSh = q('shuts'), aMv = q('move'), aNum = B(73, 'number') - 0.3, aTh = B(73, 'thousand') - aNum, aE = B(73, 'eight') - aNum;
    const X0 = [470, 640, 810, 980], X1 = [1190, 1360, 1530, 1700];
    const crowd = (c, t, L, mv, extra) => {
      X0.forEach((x0, i) => { const w = walkTo(L, mv + i * 0.08, 2.0, x0, X1[i]); P(c, CROWD(i), { x: w.x, y: FLOOR + 60, s: 0.9, face: w.moving || w.done ? 1 : (i % 2 ? -1 : 1), walk: w.walk, ...(w.moving ? {} : { arms: I(t, i + 10, 1).arms }), mood: L < mv && L > aSh ? 'worried' : 'neutral' }, t); });
      if (extra) [[-400, 850], [-230, 1020]].forEach(([a, b2], i) => { const w = walkTo(extra, 0.6, 2.4, a, b2); P(c, CROWD(i + 4), { x: w.x, y: FLOOR + 60, s: 0.9, face: 1, walk: w.walk, mood: 'neutral' }, t); });
    };
    add(t0, 'alphabay closed', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.02 }, { x: 900, y: 540, z: 1.08 }, k); marketStreet(c, t);
      const slap = L > aSh - 0.2, arms = slap && L < aSh + 0.7 ? [0.2, 2.3] : undefined;
      P(c, AGENT, { x: 170, y: FLOOR, face: 1, ...(arms ? { arms } : I(t, 9, 1)), mood: slap ? 'smug' : 'neutral' }, t);
      closedBanner(c, L - aSh);
      crowd(c, t, L, aMv - 0.2, 0);
    }, (c, t, k, L) => { caption(c, 'THE BIGGEST MARKET\nIN THE WORLD', 960, 960, L - q('biggest'), 2.2, { size: 64 }); }, 0.05, 0.5);
    add(aNum, 'hansa vendors', (c, t, k, L) => {
      camera(c, { x: 1280, y: 540, z: 1.14 }, { x: 1320, y: 520, z: 1.2 }, k); marketStreet(c, t);
      closedBanner(c, 9);
      P(c, AGENT, { x: 170, y: FLOOR, face: 1, ...I(t, 9, 1), mood: 'smug' }, t);
      crowd(c, t, 99, 0, L);
      // vendor counter board on the Hansa sign
      const p = pop(clamp((L - aTh + 0.4) / 0.4)); if (p > 0) { c.save(); c.translate(1340, 530); c.scale(p, p); rr(c, -230, -70, 460, 140, 12); fillStroke(c, '#f6efdd', INK, 5); T(c, 'VENDORS', 0, -40, '30px "Lilita One"', '#2f7a72');
        const v = Math.round(lerp(1000, 8000, easeInOut(clamp((L - aE + 0.6) / 1.2))) / 100) * 100; T(c, 'about ' + v.toLocaleString('en-GB'), 0, 22, '64px "Lilita One"', v >= 8000 ? '#b3261e' : INK); c.restore(); }
    }, null, 0.05, 0); }

  // 74 the thief hides in the shop next door ... which is a police station
  { const t0 = B(74, 0) - 0.05, q = (w) => B(74, w) - t0, aRn = q('running'), aHd = q('hiding'), aPo = q('police');
    add(t0, 'shop next door', (c, t, k, L) => {
      camera(c, { x: 960, y: 520, z: 1.02 }, { x: 1080, y: 540, z: 1.1 }, k);
      const flip = clamp((L - aPo + 0.2) / 0.5); highStreet(c, t, flip);
      const run = walkTo(L, Math.max(0.2, aRn - 0.2), Math.max(1.2, aHd - aRn + 0.4), 700, 1600), inDoor = run.done;
      const shock = flip > 0.6;
      P(c, THIEF, { x: run.x, y: FLOOR, face: inDoor ? (shock ? 1 : -1) : 1, walk: run.walk * 1.4, arms: run.moving ? [1.2, -0.4] : shock ? [2.5, 2.5] : [0.3, 0.3], mood: shock ? 'shock' : 'smug' }, t);
      // bulging pockets and dropped sweets
      [[-26, '#f2a13a'], [26, '#e85a9a']].forEach(([dx, col]) => { c.beginPath(); c.ellipse(run.x + dx, FLOOR - 92, 22, 26, 0, 0, 7); fillStroke(c, shade('#3a3f4a', 1.2), INK, 3); c.fillStyle = col; c.beginPath(); c.arc(run.x + dx, FLOOR - 116, 9, 0, 7); c.fill(); });
      for (let i = 0; i < 6; i++) { const tt = aRn + i * 0.25; if (L > tt) { const x = 700 + (i + 0.5) * 140, fl = clamp((L - tt) / 0.4); c.beginPath(); c.arc(x, lerp(FLOOR - 100, FLOOR + 30, fl * fl), 9, 0, 7); fillStroke(c, ['#f2a13a', '#3fae7e', '#e85a9a', '#4a8ad5'][i % 4], INK, 2); } }
      if (shock) { const st = walkTo(L, aPo + 0.4, 0.8, 1880, 1800); P(c, COP(3), { x: Math.max(st.x, 1800), y: FLOOR, face: -1, arms: [0.2, 0.2], mood: 'smug' }, t); }
    }, null, 0.04, 0.5); }

  // 75 about 10,000 buyers' addresses collected
  { const t0 = B(75, 0) - 0.05, aCo = B(75, 'collected') - t0, aTe = B(75, 'ten') - t0;
    add(t0, 'ten thousand addresses', (c, t, k, L) => {
      camera(c, { x: 960, y: 520, z: 1.02 }, { x: 960, y: 500, z: 1.1 }, k);
      const fillN = clamp((L - 0.2) / Math.max(1, aTe + 0.8 - 0.2));
      dutchOffice(c, t, (cc, x, y, w, h) => { cc.fillStyle = '#eef3f0'; cc.fillRect(x, y, w, h); cc.fillStyle = '#1f3a64'; cc.fillRect(x, y, w, 60); T(cc, "BUYERS' ADDRESSES", x + 30, y + 31, '36px "Lilita One"', '#f6efdd', 'left');
        const n = Math.floor(fillN * 60); for (let i = 0; i < n; i++) { const gx = x + 24 + (i % 10) * 83, gy = y + 80 + Math.floor(i / 10) * 56; rr(cc, gx, gy, 74, 46, 4); fillStroke(cc, '#fbf3e6', '#8a8f9a', 1.5); cc.fillStyle = '#9aa3ad'; cc.fillRect(gx + 8, gy + 12, 50, 6); cc.fillRect(gx + 8, gy + 24, 36, 6); cc.fillStyle = RED; cc.fillRect(gx + 58, gy + 6, 10, 12); } });
      P(c, DUTCH(0), { x: 520, y: FLOOR, face: 1, ...I(t, 11, 1), mood: 'smug' }, t);
      P(c, DUTCH(2), { x: 1400, y: FLOOR, face: -1, arms: [0.3, Math.sin(L * 1.3) > 0.5 ? 2.6 : 1.0], hold: mugHold, holdSide: 1, mood: 'smug' }, t);
      desk(c, 620, 680); [[760, 0], [800, 1], [860, 0]].forEach(([x, r], i) => { for (let j = 0; j < 5; j++) envelope(c, x + j * 3 + i * 90, 680 - j * 12, 0.4, { color: ['#f3e6c8', '#e6d4f0', '#d8ecd8'][(i + j) % 3] }); });
    }, (c, t, k, L) => {
      const p = clamp((L - aTe + 0.2) / 0.3); if (p <= 0) return; c.save(); c.translate(960, 930); c.scale(pop(p), pop(p)); textOutlined(c, 'AROUND', 0, -70, { size: 44, fill: '#f6efdd', lw: 8 });
      const n = Math.round(10000 * easeOut(clamp((L - aTe) / 0.8))); textOutlined(c, n.toLocaleString('en-GB') + ' ADDRESSES', 0, 6, { size: 96, fill: YEL, lw: 12 }); c.restore();
    }, 0.05, 0.5); }

  // 76 plug card for the other video
  { const t0 = B(76, 0) - 0.05, aOt = B(76, 'other') - t0, aLi = B(76, 'linked') - t0;
    add(t0, 'plug other video', (c, t, k, L) => {
      camera(c, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 530, z: 1.06 }, k); deskBg(c, '#20232e');
      const p = easeOut(clamp(L / 0.5)); c.save(); c.globalAlpha = p; c.translate(960, 470 + (1 - p) * 40); c.rotate(-0.015);
      c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-660, -330, 1340, 640); rr(c, -680, -350, 1340, 640, 18); fillStroke(c, '#16101a', INK, 6);
      const g = c.createLinearGradient(0, -350, 0, 290); g.addColorStop(0, '#3a0d14'); g.addColorStop(1, '#120a10'); c.fillStyle = g; rr(c, -660, -330, 1300, 600, 12); c.fill();
      // height-chart lines behind the mugshots
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-640, -60 + i * 36); c.lineTo(620, -60 + i * 36); c.stroke(); }
      textOutlined(c, 'HOW EVERY DARK WEB BOSS', -10, -250, { size: 76, fill: '#f6efdd', lw: 10 }); textOutlined(c, 'GOT CAUGHT', -10, -170, { size: 96, fill: YEL, lw: 12 });
      [VENDOR, CROWD(5), CROWD(3), CROWD(1)].forEach((who, i) => { const x = -450 + i * 300, lt = L - 0.4 - i * 0.25; if (lt <= 0) return; const s = pop(clamp(lt / 0.4)); c.save(); c.translate(x, 80); c.scale(s, s); photo(c, 0, 0, 0.9, { ...who, mood: 'worried' }, (i % 2 ? 0.03 : -0.03)); stamp(c, 'CAUGHT', 0, 165, lt - 0.3, -0.08, '#e04a3a', 30); c.restore(); });
      c.restore();
    }, (c, t, k, L) => {
      tag(c, 'OUR OTHER VIDEO', 960, 70, L - aOt + 0.2, '#f6efdd', 40);
      const p = clamp((L - aLi + 0.2) / 0.35); if (p <= 0) return; c.save(); c.translate(1180, 940); c.scale(pop(p), pop(p)); rr(c, -390, -60, 780, 120, 14); fillStroke(c, RED, INK, 6); T(c, 'LINKED AT THE END', -30, 4, '64px "Lilita One"', '#fff');
      c.save(); c.translate(330, 0); c.rotate(Math.sin(L * 4) * 0.08); c.strokeStyle = '#fff'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, -24); c.lineTo(10, 6); c.lineTo(40, -24); c.stroke(); c.restore(); c.restore();
    }, 0.03, 0.5); }
}
