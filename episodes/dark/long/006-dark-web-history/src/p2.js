// 006 PART II "The first king" (beats p2, s1-s16): Ross Ulbricht opens Silk Road, the Dread Pirate Roberts title,
// the alleged murder-for-hire plots (allegations only), the corrupt agents Force and Bridges, the forum post that
// gave him away, Gary Alford's search, the library arrest and the sentence. Every cue comes from the narration.
import { W, H, INK, YEL, RED, PAPER, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rr, fillStroke, shade, textOutlined } from '/prototypes/casefile2d/engine.js';
import { FLOOR, room, windowFrame, door, plant, bookshelf, tableSide, cabinet, frameArt, wallClock, flag, courtroom, cell } from '/prototypes/casefile2d/sets2.js';
import { moneyCounter } from '/prototypes/casefile2d/sets3.js';
import { monitor } from '/prototypes/casefile2d/sets5.js';
import { judge, cameraHold, torchHold, flash } from '/prototypes/casefile2d/sets7.js';
import { ROSS, FORCE, BRIDGES, ALFORD, AGENT, CROWD, T, bg, walkTo, idle, btc, stamp, cross, tick, onion, parcel, crown, partCard, wallOfKings, glowSpot } from './common.js';

// ---------- small helpers ----------
const ap = (t, t0, d = 0.35) => easeOut(clamp((t - t0) / d));
const sm = (t, t0, d = 0.6) => easeInOut(clamp((t - t0) / d));
const typing = (t, sp = 24) => [1.22 + Math.sin(t * sp) * 0.09, 1.3 + Math.sin(t * sp + 1.7) * 0.09];
const typeFront = (t, sp = 22) => [-0.26 + Math.sin(t * sp) * 0.07, -0.26 + Math.sin(t * sp + 1.9) * 0.07];
const typed = (s, t, t0, cps = 26) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
const hand = (ch, side, ang) => { const s = ch.s ?? 1, f = ch.face ?? 0, r = (f === 0 ? -side * ang : -f * ang) - side * 0.1; return [ch.x + (side * 38 - 76 * Math.sin(r)) * s, ch.y + (-160 + 76 * Math.cos(r)) * s]; };
const headY = (o, t) => -236 - (o.walk ? Math.abs(Math.sin(o.walk * Math.PI)) * 6 : Math.sin(t * 1.7 + (o.id || 0)) * 1.2);
function onHead(c, o, t, fn) { const s = o.s ?? 1, f = o.face ?? 0; c.save(); c.translate(o.x, o.y); c.scale(s, s); c.translate(f * 4, headY(o, t)); fn(c, f); c.restore(); }
const arcPt = (a, b, k, hgt = 160) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(Math.PI * k) * hgt];
const fadeNC = (c, name, role, t, t0, dur = 4.2) => { const L = t - t0; if (L <= 0 || L > dur) return; c.save(); c.globalAlpha = clamp((dur - L) / 0.4); nameCard(c, name, role, L); c.restore(); };
function star(c, x, y, r, fill = '#f4c542', lw = 2) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); fillStroke(c, fill, INK, lw); }
const stars = (c, x, y, r, n = 5, filled = 5) => { for (let i = 0; i < n; i++) star(c, x + i * r * 2.3, y, r, i < filled ? '#f4c542' : '#d6ccb4', Math.max(1.5, r / 8)); };
function cursor(c, x, y, s = 1, down = 0) { c.save(); c.translate(x, y); c.scale(s * (1 - down * 0.12), s * (1 - down * 0.12)); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.lineTo(12, 35); c.lineTo(22, 56); c.lineTo(30, 52); c.lineTo(20, 32); c.lineTo(36, 32); c.closePath(); fillStroke(c, '#fff', INK, 3.5); c.restore(); }
// a bordered label that pops in (used for ALLEGED, STAGED, LOGGED IN ...)
function tag(c, s, x, y, k, o = {}) { if (k <= 0) return; const p = pop(clamp(k / 0.35)); c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(p, p); c.font = `${o.size || 44}px "Lilita One"`; const w = c.measureText(s).width + 48, h = (o.size || 44) + 30;
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -w / 2 + 5, -h / 2 + 6, w, h, 10); c.fill(); rr(c, -w / 2, -h / 2, w, h, 10); fillStroke(c, o.bg || '#fbf7ea', o.line || INK, 4); T(c, s, 0, 3, `${o.size || 44}px "Lilita One"`, o.color || INK); c.restore(); }
// the red ALLEGED label that sits top-right on every murder-for-hire shot
const alleged = (c, L) => tag(c, 'ALLEGED', W - 200, 80, L - 0.2, { size: 46, bg: '#fbefe8', color: '#b3261e', line: '#b3261e', rot: 0.04 });

// ---------- props ----------
function leaf(c, x, y, s = 1, rot = -0.45, col = '#4caf5a') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -52); c.quadraticCurveTo(40, -18, 0, 50); c.quadraticCurveTo(-40, -18, 0, -52); fillStroke(c, col, INK, 3.5);
  c.strokeStyle = shade(col, 0.6); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -40); c.lineTo(0, 60);
  [-20, -2, 16].forEach(y => { c.moveTo(0, y); c.lineTo(-14, y - 12); c.moveTo(0, y); c.lineTo(14, y - 12); }); c.stroke(); c.restore(); }
// Silk Road wordmark: green leaf + text (no camel, no real logo)
function srLogo(c, x, y, s = 1, chars = 99, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); leaf(c, -10, 0, 0.9);
  T(c, 'Silk Road'.slice(0, chars), 34, 6, '76px "Lilita One"', o.col || '#2f6b3a', 'left'); if (o.sub) T(c, o.sub, 38, 62, '800 24px "Nunito"', '#6b5a3a', 'left'); c.restore(); }
// tricorn pirate hat (head-local coords: head radius 60, centre 0,0)
function tricorn(c, col = '#1f1b1e', trim = '#d9b44a') {
  c.beginPath(); c.ellipse(0, -52, 52, 40, 0, Math.PI, 0); c.closePath(); fillStroke(c, col, INK, 3.5);
  c.beginPath(); c.moveTo(-100, -80); c.quadraticCurveTo(-72, -26, 0, -32); c.quadraticCurveTo(72, -26, 100, -80); c.quadraticCurveTo(60, -50, 0, -54); c.quadraticCurveTo(-60, -50, -100, -80); c.closePath(); fillStroke(c, col, INK, 3.5);
  c.strokeStyle = trim; c.lineWidth = 4; c.beginPath(); c.moveTo(-90, -74); c.quadraticCurveTo(-66, -34, 0, -38); c.quadraticCurveTo(66, -34, 90, -74); c.stroke();
  c.beginPath(); c.arc(0, -66, 10, 0, 7); fillStroke(c, '#f4efe2', INK, 2); c.fillStyle = INK; c.beginPath(); c.arc(-4, -67, 2.6, 0, 7); c.arc(4, -67, 2.6, 0, 7); c.fill();
}
// zip bag of a labelled product (drugs only as generic labelled packets)
function packet(c, x, y, s, label, fill, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, -62, -66, 132, 150, 10); c.fill();
  rr(c, -68, -74, 136, 150, 10); fillStroke(c, 'rgba(236,242,248,.95)', INK, 3.5); c.fillStyle = '#c7342a'; c.fillRect(-66, -62, 132, 8); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-66, -62, 132, 8);
  c.beginPath(); c.moveTo(-56, 64); c.lineTo(-56, -30); c.quadraticCurveTo(0, -46, 56, -30); c.lineTo(56, 64); c.closePath(); c.fillStyle = fill; c.fill();
  if (o.leaf) leaf(c, 0, 14, 0.55, -0.3); else { c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) c.fillRect(-44 + hash(i + (o.seed || 0)) * 84, -20 + hash(i * 3 + 1) * 70, 6, 6); }
  rr(c, -50, 26, 100, 34, 5); fillStroke(c, '#fbf7ec', INK, 2.5); T(c, label, 0, 44, `${label.length > 8 ? 17 : 20}px "Lilita One"`, INK); c.restore(); }
function passport(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -60, -78, 128, 168, 8); c.fill(); rr(c, -66, -86, 132, 172, 8); fillStroke(c, '#7a2033', INK, 4);
  rr(c, -58, -78, 116, 156, 5); c.strokeStyle = 'rgba(230,194,90,.5)'; c.lineWidth = 2; c.stroke(); T(c, 'PASSPORT', 0, -50, '20px "Lilita One"', '#e6c25a');
  c.beginPath(); c.arc(0, 6, 30, 0, 7); c.strokeStyle = '#e6c25a'; c.lineWidth = 4; c.stroke(); star(c, 0, 6, 16, '#e6c25a', 0); c.restore(); }
// laptop seen from behind on a desk (lid back + glow)
function laptopBack(c, x, base, o = {}) { glowSpot(c, x, base - 100, 260, o.glow || 'rgba(140,210,255,.38)');
  c.beginPath(); c.moveTo(x - 160, base + 6); c.lineTo(x + 160, base + 6); c.lineTo(x + 150, base - 6); c.lineTo(x - 150, base - 6); c.closePath(); fillStroke(c, '#8b939b', INK, 3);
  rr(c, x - 140, base - 176, 280, 172, 12); fillStroke(c, o.lid || '#b4bcc4', INK, 3.5); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - 128, base - 166, 22, 150);
  c.beginPath(); c.arc(x, base - 92, 18, 0, 7); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
  c.strokeStyle = o.rim || 'rgba(160,230,255,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 136, base - 178); c.lineTo(x + 136, base - 178); c.stroke(); }
// desk seen from the front, drawn in front of a seated/standing character
function deskFront(c, x, top, o = {}) { const w = o.w || 1000, col = o.col || '#7a5638';
  c.beginPath(); c.moveTo(x - w / 2 + 34, top); c.lineTo(x + w / 2 - 34, top); c.lineTo(x + w / 2, top + 50); c.lineTo(x - w / 2, top + 50); c.closePath(); fillStroke(c, shade(col, 1.18), INK, 3.5);
  rr(c, x - w / 2, top + 50, w, 420, 4); fillStroke(c, col, INK, 3.5);
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; rr(c, x - w / 2 + 30, top + 80, w / 2 - 60, 110, 4); c.stroke(); rr(c, x + 30, top + 80, w / 2 - 60, 110, 4); c.stroke();
  [x - w / 4, x + w / 4].forEach(hx => { rr(c, hx - 30, top + 128, 60, 12, 5); fillStroke(c, '#d4b45a', INK, 2); });
  if (o.items) o.items(c);
}
function deskLamp(c, x, y, on = 1) { rr(c, x - 50, y - 12, 100, 14, 5); fillStroke(c, '#2f3640', INK, 3); c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + 30, y - 110); c.lineTo(x + 90, y - 140); c.stroke(); c.strokeStyle = '#3d4652'; c.lineWidth = 5; c.stroke();
  c.save(); c.translate(x + 96, y - 140); c.rotate(0.5); c.beginPath(); c.moveTo(-36, 30); c.lineTo(36, 30); c.lineTo(18, -16); c.lineTo(-18, -16); c.closePath(); fillStroke(c, '#c7342a', INK, 3); c.restore();
  if (on) glowSpot(c, x + 110, y - 80, 260, 'rgba(255,214,150,.45)'); }
function mug(c, x, y, col = '#e8e2d4') { rr(c, x - 22, y - 46, 44, 46, 6); fillStroke(c, col, INK, 3); c.beginPath(); c.arc(x + 24, y - 24, 12, -1.3, 1.3); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); }
function paperStack(c, x, y) { for (let i = 0; i < 4; i++) { c.save(); c.translate(x, y - i * 7); c.rotate((hash(i + x) - 0.5) * 0.12); rr(c, -60, -8, 120, 10, 2); fillStroke(c, '#f4efe2', INK, 2); c.restore(); } }
function poster(c, x, y, w, h, kind) { rr(c, x, y, w, h, 4); fillStroke(c, kind === 'physics' ? '#26345a' : '#f0e7d2', INK, 3);
  if (kind === 'physics') { c.strokeStyle = '#f4c542'; c.lineWidth = 4; [0, 1.05, 2.1].forEach(a => { c.beginPath(); c.ellipse(x + w / 2, y + h * 0.42, w * 0.36, w * 0.13, a, 0, 7); c.stroke(); }); c.beginPath(); c.arc(x + w / 2, y + h * 0.42, 12, 0, 7); fillStroke(c, '#d9483b', INK, 2); T(c, 'E = mc²', x + w / 2, y + h * 0.84, '36px "Lilita One"', '#f6efdd'); }
  else { T(c, 'B.Sc.', x + w / 2, y + h * 0.3, '900 24px "Nunito"', '#6b5a4a'); T(c, 'PHYSICS', x + w / 2, y + h * 0.55, '34px "Lilita One"', '#2a3a7a'); c.beginPath(); c.arc(x + w / 2, y + h * 0.8, 14, 0, 7); fillStroke(c, '#c7342a', INK, 2); } }

// ---------- sets ----------
// Ross's apartment at night (2011 Texas, later his San Francisco room): window city, bookshelf, physics poster, lamp
function rossRoom(c, t, o = {}) {
  room(c, t, { wall: '#35436e', wall2: '#283357', wainscot: 640, floor: '#3d302b', stripes: true, items: cc => {
    windowFrame(cc, 1530, 130, 320, 300, t, { night: true, city: true, sky0: '#0f1630', sky1: '#2c3866', cityCol: 'rgba(22,30,58,.96)', frame: '#cfc6b2', seed: 5 });
    cc.save(); cc.beginPath(); cc.rect(1530, 130, 320, 300); cc.clip(); for (let i = 0; i < 26; i++) { if (hash(i * 7.3) < 0.45) continue; cc.fillStyle = hash(i + Math.floor(t * 0.3)) > 0.15 ? '#f2c77a' : '#5a6a8a'; cc.fillRect(1540 + hash(i) * 300, 300 + hash(i * 3) * 120, 9, 12); }
    cc.fillStyle = '#f4efe2'; cc.beginPath(); cc.arc(1610, 190, 22, 0, 7); cc.fill(); cc.restore();
    bookshelf(cc, 60, 230, 300, 410, 7); poster(cc, 420, 150, 210, 280, 'physics'); poster(cc, 700, 190, 170, 140, 'diploma');
    rr(cc, 960, 160, 260, 170, 4); fillStroke(cc, '#d9cfb8', INK, 3); for (let i = 0; i < 5; i++) { rr(cc, 980 + (i % 3) * 78, 180 + Math.floor(i / 3) * 70, 64, 56, 3); fillStroke(cc, ['#e9c46a', '#8fb3c9', '#e07a5f', '#9fc0a0', '#c79bb0'][i], INK, 2); }
    plant(cc, 700, 640, 0.9);
  } });
  glowSpot(c, 1690, 300, 420, 'rgba(120,150,230,.18)');
  if (o.dark) { c.fillStyle = `rgba(60,8,12,${0.55 * o.dark})`; c.fillRect(-400, -400, W + 800, H + 800); }
}
// a brighter suburban bedroom (the buyer)
function buyerRoom(c, t) {
  room(c, t, { wall: '#e3c99a', wall2: '#b98f5e', wainscot: 640, floor: '#6b4a34', items: cc => {
    windowFrame(cc, 1580, 150, 280, 280, t, { trees: true, sky0: '#f0a86a', sky1: '#f6d9a8', frame: '#f2ead8' });
    frameArt(cc, 120, 180, 220, 160, 'land'); rr(cc, 400, 170, 160, 220, 4); fillStroke(cc, '#3a7bd5', INK, 3); T(cc, 'BAND', 480, 230, '40px "Lilita One"', '#f4c542'); T(cc, 'TOUR 2011', 480, 300, '900 22px "Nunito"', '#fbf3e6');
    plant(cc, 230, 640, 1);
  } });
  glowSpot(c, 1720, 290, 400, 'rgba(255,190,120,.25)');
}
// federal office (DEA / FBI): blinds, flag, seal, cabinets, case board
function fedOffice(c, t, o = {}) {
  room(c, t, { wall: '#9fb4c6', wall2: '#5d7390', wainscot: 640, floor: '#4a4e5a', tiles: true, lamps: o.lamps || [[960, 40]], items: cc => {
    for (let i = 0; i < 2; i++) { const x = 90 + i * 340; rr(cc, x, 120, 280, 300, 3); fillStroke(cc, '#dfe6ec', INK, 3); cc.strokeStyle = 'rgba(60,80,100,.45)'; cc.lineWidth = 3; for (let y = 136; y < 412; y += 18) { cc.beginPath(); cc.moveTo(x + 6, y); cc.lineTo(x + 274, y); cc.stroke(); } }
    frameArt(cc, 1560, 150, 150, 150, 'seal'); flag(cc, 1790, 260, 'us'); cabinet(cc, 1380, 640, 120, 250);
    if (o.board !== false) { rr(cc, 900, 130, 400, 300, 4); fillStroke(cc, '#b08a5a', INK, 3); T(cc, 'CASE: SILK ROAD', 1100, 165, '30px "Lilita One"', '#2a1c14');
      rr(cc, 960, 200, 120, 150, 3); fillStroke(cc, '#2a2f3d', INK, 2.5); T(cc, '?', 1020, 270, '70px "Lilita One"', '#5a6276'); T(cc, 'D.P.R.', 1020, 380, '700 28px "Caveat"', INK);
      [[1150, 220], [1230, 300]].forEach(([x, y], i) => { rr(cc, x - 40, y - 26, 80, 56, 2); fillStroke(cc, '#f4efe2', INK, 2); cc.fillStyle = '#7a8090'; cc.fillRect(x - 30, y - 12, 60, 4); cc.fillRect(x - 30, y, 46, 4); });
      cc.strokeStyle = '#b3261e'; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(1080, 260); cc.lineTo(1150, 220); cc.lineTo(1230, 300); cc.stroke(); }
  } });
  if (o.dim) { c.fillStyle = `rgba(8,12,24,${o.dim})`; c.fillRect(-400, -400, W + 800, H + 800); }
}
// warm library corner (s15 callback to the cold open; the open builder owns the detailed library)
function library(c, t) {
  room(c, t, { wall: '#d2b07a', wall2: '#7a5232', wainscot: 700, floor: '#5a3b28', lamps: [[560, 60], [1360, 60]], items: cc => {
    [[60, 1], [420, 2], [1180, 3], [1540, 4]].forEach(([x, s]) => bookshelf(cc, x, 200, 330, 500, s));
    rr(cc, 790, 130, 340, 64, 6); fillStroke(cc, '#2f4f6b', INK, 3); T(cc, 'SCIENCE FICTION', 960, 163, '34px "Lilita One"', '#f4e9cc');
    windowFrame(cc, 820, 250, 280, 330, t, { sky0: '#9fc3d6', sky1: '#e9e0c8', city: true, frame: '#efe2c4', seed: 9 });
  } });
}
// van interior (staging area)
function vanInside(c, t) { bg(c, '#3a414b');
  c.fillStyle = '#4a525e'; c.fillRect(-400, 120, W + 800, 640); for (let x = -200; x < W + 300; x += 260) { rr(c, x, 100, 40, 700, 6); fillStroke(c, '#5a636f', INK, 3); }
  [[260, 220], [1460, 220]].forEach(([x, y]) => { rr(c, x, y, 220, 140, 30); fillStroke(c, '#1d2a44', INK, 4); c.save(); rr(c, x + 8, y + 8, 204, 124, 26); c.clip(); const g = c.createLinearGradient(0, y, 0, y + 140); g.addColorStop(0, '#2c3d6a'); g.addColorStop(1, '#6a7aa6'); c.fillStyle = g; c.fillRect(x, y, 220, 140); c.fillStyle = 'rgba(20,28,50,.85)'; for (let i = 0; i < 6; i++) c.fillRect(x + i * 40, y + 70 - hash(i + x) * 50, 34, 120); c.restore(); });
  for (let i = 0; i < 3; i++) { monitor(c, 640 + i * 220, 200, 180, 110, ([x, y, w, h]) => { c.fillStyle = '#0f1a14'; c.fillRect(x, y, w, h); c.fillStyle = '#5fe08a'; for (let j = 0; j < 5; j++) c.fillRect(x + 12, y + 14 + j * 18, 40 + hash(i * 9 + j + Math.floor(t * 2)) * 110, 6); }); }
  c.fillStyle = '#2a2f36'; c.fillRect(-400, FLOOR, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  glowSpot(c, 960, 520, 700, 'rgba(120,255,170,.10)'); glowSpot(c, 960, 60, 400, 'rgba(255,230,180,.25)');
}
// pirate ship deck at dusk (the Princess Bride title)
function shipDeck(c, t) { const g = c.createLinearGradient(0, -300, 0, 720); g.addColorStop(0, '#3a2a6a'); g.addColorStop(0.55, '#e0704a'); g.addColorStop(1, '#f6c36a'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, 1120);
  c.beginPath(); c.arc(1500, 560, 110, 0, 7); c.fillStyle = '#ffe2a0'; c.fill(); glowSpot(c, 1500, 560, 420, 'rgba(255,220,150,.5)');
  c.fillStyle = '#2f4f7a'; c.fillRect(-400, 600, W + 800, 140); c.strokeStyle = 'rgba(255,220,160,.55)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = (hash(i) * 2400 + t * 20) % 2400 - 300, y = 620 + hash(i * 3) * 100; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70, y); c.stroke(); }
  // mast, sails, rigging
  rr(c, 940, -400, 40, 1100, 6); fillStroke(c, '#6b4226', INK, 3.5);
  c.beginPath(); c.moveTo(700, -120); c.quadraticCurveTo(960, -60, 1220, -120); c.lineTo(1240, 260); c.quadraticCurveTo(960, 330, 680, 260); c.closePath(); fillStroke(c, '#efe2c4', INK, 4);
  c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 3; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(690 + i * 4, -120 + i * 95); c.quadraticCurveTo(960, -40 + i * 95, 1230 - i * 4, -120 + i * 95); c.stroke(); }
  c.save(); c.translate(960, 90); c.strokeStyle = INK; c.lineCap = 'round'; [[-1], [1]].forEach(([d]) => { c.lineWidth = 22; c.strokeStyle = INK; c.beginPath(); c.moveTo(-70 * d, 20); c.lineTo(70 * d, 110); c.stroke(); c.lineWidth = 14; c.strokeStyle = '#26211f'; c.stroke(); }); c.beginPath(); c.arc(0, 0, 54, 0, 7); fillStroke(c, '#26211f', INK, 3); rr(c, -30, 36, 60, 34, 8); fillStroke(c, '#26211f', INK, 3); c.fillStyle = '#efe2c4'; c.beginPath(); c.ellipse(-20, -4, 13, 15, 0, 0, 7); c.ellipse(20, -4, 13, 15, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(0, 14); c.lineTo(-7, 28); c.lineTo(7, 28); c.closePath(); c.fill(); for (let i = -1; i <= 1; i++) c.fillRect(i * 14 - 3, 46, 6, 20); c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; [[980, -300, 1700, 640], [940, -300, 220, 640], [980, -100, 1860, 640], [940, -100, 60, 640]].forEach(([a, b, x, y]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); });
  // rail + deck
  c.fillStyle = '#7a4a2a'; c.fillRect(-400, 640, W + 800, 40); c.strokeStyle = INK; c.strokeRect(-400, 640, W + 800, 40);
  for (let x = -380; x < W + 400; x += 70) { rr(c, x, 680, 22, 120, 4); fillStroke(c, '#8a5a34', INK, 2.5); }
  c.fillStyle = '#6b4226'; c.fillRect(-400, 790, W + 800, 30); c.fillStyle = '#9a6a40'; c.fillRect(-400, FLOOR, W + 800, 400); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = FLOOR + 30; y < H + 100; y += 36) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  [[200, 560], [1720, 560]].forEach(([x, y]) => { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 440); c.lineTo(x, y - 40); c.stroke(); rr(c, x - 26, y - 44, 52, 70, 8); fillStroke(c, '#3a3028', INK, 3); c.fillStyle = '#ffd27a'; c.fillRect(x - 16, y - 32, 32, 46); glowSpot(c, x, y - 10, 200, 'rgba(255,200,110,.55)'); });
}
const PIRATES = [{ name: 'Pirate1', hair: 'long', hairColor: '#2a1c16', outfit: 'shirt', color: '#b3392e', legs: '#2a2b33', beard: true, id: 681 },
  { name: 'Pirate2', hair: 'side', hairColor: '#c9a24a', outfit: 'shirt', color: '#2f5a8a', legs: '#3a3028', id: 682 },
  { name: 'Pirate3', hair: 'short', hairColor: '#6b4a2a', outfit: 'shirt', color: '#3f6f4a', legs: '#2a2b33', id: 683 }];
// the "title" plaque: name + crown (the recurring symbol of the title)
function titlePlaque(c, x, y, s = 1, glow = 0) { c.save(); c.translate(x, y); c.scale(s, s); if (glow) glowSpot(c, 0, -30, 260, `rgba(255,210,90,${0.4 * glow})`);
  rr(c, -170, -36, 340, 76, 10); fillStroke(c, '#f3e2b4', INK, 4); T(c, 'DREAD PIRATE', 0, -12, '30px "Lilita One"', '#7a2a1e'); T(c, 'ROBERTS', 0, 20, '30px "Lilita One"', '#7a2a1e');
  crown(c, 0, -86, 0.62, 0, glow); c.restore(); }

// ---------- side desk: a character at a monitor whose screen faces the camera ----------
// side 1 = person on the left facing right, -1 = person on the right facing left. scr(c, x, y, w, h) draws the screen.
const SD = side => side > 0 ? { px: 470, mx: 820, tx: 580, cupX: 1600 } : { px: 1450, mx: 380, tx: 240, cupX: 330 };
const TT = 800;   // table top of the side desk (closer to camera than the room floor)
function sideTable(c, x, w, col) { rr(c, x + 40, TT + 24, w - 80, 60, 4); fillStroke(c, shade(col, 0.85), INK, 3); [x + 30, x + w - 60].forEach(lx => { rr(c, lx, TT + 20, 30, 1010 - TT - 20, 4); fillStroke(c, shade(col, 0.75), INK, 3); });
  rr(c, x, TT, w, 26, 5); fillStroke(c, col, INK, 3.5); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 8, TT + 4, w - 16, 5); }
function sideDesk(c, t, side, scr, o = {}) { const d = SD(side);
  monitor(c, d.mx, TT - 512, 720, 420, ([x, y, w, h]) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#111622'; c.fillRect(x, y, w, h); scr(c, x, y, w, h, t); c.restore(); });
  glowSpot(c, d.mx + 360, 400, 520, o.glow || 'rgba(120,190,255,.16)');
  sideTable(c, d.tx, 1100, o.table || '#6a4a36');
  mug(c, d.cupX, TT, '#d9483b'); paperStack(c, d.cupX + (side > 0 ? -150 : 150), TT);
  rr(c, d.mx + (side > 0 ? 40 : 440), TT - 16, 240, 16, 4); fillStroke(c, '#3a414b', INK, 2.5);   // keyboard
}
const sideChar = (side, who, t, o = {}) => ({ ...who, x: SD(side).px, y: 1000, s: 1.4, face: side, arms: typing(t), glow: { color: o.glowCol || 'rgba(120,200,255,.55)', side }, ...o });

// ---------- screens (drawn inside a rect) ----------
function chrome(c, x, y, w, url, o = {}) { c.fillStyle = '#d9dde3'; c.fillRect(x, y, w, 46); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x, y + 44, w, 2);
  rr(c, x + 46, y + 8, w - 60, 30, 15); fillStroke(c, '#fbfcfd', INK, 2); if (o.onion !== false) onion(c, x + 24, y + 25, 0.17); else { c.beginPath(); c.arc(x + 24, y + 23, 9, 0, 7); fillStroke(c, '#8a909a', INK, 2); }
  T(c, url, x + 62, y + 24, '800 19px "Nunito"', '#3a3f4a', 'left'); }
function srHeader(c, x, y, w, hgt = 74, o = {}) { c.fillStyle = '#e9dfc4'; c.fillRect(x, y, w, hgt); c.fillStyle = '#2f6b3a'; c.fillRect(x, y + hgt - 6, w, 6);
  leaf(c, x + 38, y + hgt / 2, 0.5); T(c, 'Silk Road', x + 66, y + hgt / 2 + 3, `${Math.round(hgt * 0.62)}px "Lilita One"`, '#2f6b3a', 'left');
  if (o.basket != null) { const bx = x + w - 60, by = y + hgt / 2; c.beginPath(); c.moveTo(bx - 26, by - 12); c.lineTo(bx + 26, by - 12); c.lineTo(bx + 20, by + 16); c.lineTo(bx - 20, by + 16); c.closePath(); fillStroke(c, '#c9783a', INK, 3); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(bx, by - 12, 15, Math.PI, 0); c.stroke();
    if (o.basket > 0) { c.beginPath(); c.arc(bx + 24, by - 18, 13, 0, 7); fillStroke(c, RED, INK, 2.5); T(c, String(o.basket), bx + 24, by - 17, '900 17px "Nunito"', '#fff'); } } }
// a big chat window (Silk Road private messages / secret chat)
function chatWin(c, x, y, w, h, title, msgs, L, o = {}) { c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 10, y + 14, w, h, 18); c.fill(); rr(c, x, y, w, h, 18); fillStroke(c, o.bg || '#efe9e0', INK, 5);
  c.save(); rr(c, x, y, w, 86, 18); c.clip(); c.fillStyle = o.head || '#2f3a4a'; c.fillRect(x, y, w, 86); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + 86); c.lineTo(x + w, y + 86); c.stroke();
  if (o.icon) o.icon(c, x + 52, y + 43); T(c, title, x + (o.icon ? 96 : 40), y + 45, '40px "Lilita One"', '#f6efdd', 'left');
  const shown = msgs.filter(m => L > m.at).slice(-(o.max || 5));
  shown.forEach((m, i) => { const p = easeOut(clamp((L - m.at) / 0.3)), yy = y + 160 + i * (o.gap || 120) + (1 - p) * 24; c.save(); c.globalAlpha = p; const fs = o.fs || 34; c.font = `900 ${fs}px "Nunito"`;
    const txt = m.type ? typed(m.text, L, m.at, m.cps || 24) : m.text, mw = m.w || Math.min(w - 120, c.measureText(m.text).width + 70), mx = m.me ? x + w - 40 - mw : x + 40;
    rr(c, mx, yy - 42, mw, 84, 24); fillStroke(c, m.redact ? '#2a2a2e' : m.me ? '#3b6fb6' : '#ffffff', INK, 3);
    if (m.redact) { for (let j = 0; j < 3; j++) { c.fillStyle = '#0c0c0e'; c.fillRect(mx + 30 + j * (mw - 60) / 3, yy - 10, (mw - 60) / 3 - 14, 22); } T(c, 'REDACTED', mx + mw / 2, yy + 1, '24px "Lilita One"', '#e0d8c8'); }
    else T(c, txt, mx + 34, yy + 1, `900 ${fs}px "Nunito"`, m.me ? '#fff' : INK, 'left');
    if (m.who) T(c, m.who, m.me ? mx + mw : mx, yy + 58, '900 20px "Nunito"', '#8a8078', m.me ? 'right' : 'left'); c.restore(); }); }
// old-school forum post
function forumPost(c, x, y, w, h, o) { rr(c, x, y, w, h, 6); fillStroke(c, '#f4f1e8', INK, 3);
  c.fillStyle = '#d7dde8'; c.fillRect(x + 2, y + 2, 230, h - 4); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 232, y); c.lineTo(x + 232, y + h); c.stroke();
  const hl = o.hlUser || 0; if (hl > 0) { c.save(); c.globalAlpha = hl; rr(c, x + 16, y + 22, 200, 52, 8); fillStroke(c, '#ffe56a', '#c79a1a', 3); c.restore(); }
  T(c, o.user, x + 116, y + 48, '900 34px "Nunito"', '#2a4a8a'); T(c, 'Newbie', x + 116, y + 88, '800 20px "Nunito"', '#6b7280');
  c.beginPath(); c.arc(x + 116, y + 150, 40, 0, 7); fillStroke(c, '#9aa6b8', INK, 2.5); c.fillStyle = '#e8ecf2'; c.beginPath(); c.arc(x + 116, y + 140, 15, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 116, y + 178, 26, 16, 0, Math.PI, 0); c.fill();
  T(c, o.subject, x + 262, y + 40, '900 30px "Nunito"', '#1d3a7a', 'left'); T(c, o.date, x + 262, y + 76, '800 20px "Nunito"', '#8a909a', 'left');
  c.strokeStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.moveTo(x + 250, y + 96); c.lineTo(x + w - 20, y + 96); c.stroke();
  o.lines.forEach((ln, i) => { const yy = y + 138 + i * 46; if (o.hlLine === i && o.hl > 0) { c.save(); c.globalAlpha = o.hl; c.font = '800 30px "Nunito"'; const lw = c.measureText(ln).width; rr(c, x + 252, yy - 22, (lw + 20) * clamp(o.hl * 1.5), 44, 6); c.fillStyle = '#ffe56a'; c.fill(); c.restore(); }
    T(c, ln, x + 262, yy, '800 30px "Nunito"', '#2a2f3a', 'left'); }); }

// a hooded silhouette (the blackmailer), lit red from a screen
function hooded(c, x, y, s, t) { c.save(); c.translate(x, y + Math.sin(t * 1.4) * 2); c.scale(s, s);
  c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(-120, -190, -64, -210); c.quadraticCurveTo(-96, -300, -40, -350); c.quadraticCurveTo(0, -380, 40, -350); c.quadraticCurveTo(96, -300, 64, -210); c.quadraticCurveTo(120, -190, 120, 0); c.closePath(); fillStroke(c, '#16171d', INK, 4);
  c.beginPath(); c.ellipse(0, -282, 44, 54, 0, 0, 7); c.fillStyle = '#050608'; c.fill();
  c.strokeStyle = 'rgba(255,70,60,.75)'; c.lineWidth = 5; c.beginPath(); c.moveTo(66, -212); c.quadraticCurveTo(110, -190, 116, -10); c.moveTo(36, -348); c.quadraticCurveTo(90, -300, 62, -214); c.stroke();
  c.fillStyle = 'rgba(255,90,80,.85)'; [-14, 14].forEach(ex => { c.beginPath(); c.ellipse(ex + 8, -286, 5, 3, 0, 0, 7); c.fill(); }); c.restore(); }
// a gold badge (held up, world coords)
function badge(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -60, -10, 120, 140, 10); fillStroke(c, '#3a2e24', INK, 3);
  c.beginPath(); c.moveTo(0, -60); c.lineTo(42, -40); c.lineTo(40, 10); c.quadraticCurveTo(30, 44, 0, 60); c.quadraticCurveTo(-30, 44, -40, 10); c.lineTo(-42, -40); c.closePath(); fillStroke(c, '#e6c25a', INK, 3.5);
  star(c, 0, 0, 20, '#c9a032', 2); T(c, 'AGENT', 0, 92, '22px "Lilita One"', '#e6c25a'); c.restore(); }
function wallet(c, x, y, s = 1, label = 'MY WALLET', bump = 0) { c.save(); c.translate(x, y); c.scale(s * (1 + bump * 0.15), s * (1 + bump * 0.15)); rr(c, -90, -60, 180, 120, 16); fillStroke(c, '#6b4226', INK, 4); rr(c, 20, -26, 80, 52, 12); fillStroke(c, '#8a5a34', INK, 3); c.beginPath(); c.arc(56, 0, 9, 0, 7); fillStroke(c, '#e6c25a', INK, 2); T(c, label, -10, 86, '26px "Lilita One"', '#f6efdd'); c.restore(); }
function sack(c, x, y, s = 1, fill = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-60, 0); c.quadraticCurveTo(-84, -70, -34, -110); c.lineTo(34, -110); c.quadraticCurveTo(84, -70, 60, 0); c.closePath(); fillStroke(c, '#c9a46a', INK, 4);
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-34, -110); c.quadraticCurveTo(0, -96, 34, -110); c.stroke(); T(c, '₿', 0, -48, '56px "Lilita One"', '#8a5a1a');
  for (let i = 0; i < Math.round(fill * 5); i++) btc(c, -40 + i * 20, -118 - (i % 2) * 14, 16); c.restore(); }
// a man lying still on the floor for the staged photo (no injuries; eyes closed)
function lying(c, x, y, t) { c.save(); c.translate(x, y); c.rotate(-Math.PI / 2); drawChar(c, { name: 'Staged', hair: 'short', hairColor: '#4a3220', outfit: 'tee', color: '#7a8a9a', legs: '#3a4050', x: 0, y: 0, face: 0, eyes: 'closed', arms: [0.3, 0.5], id: 699, qaSkip: true }, 0); c.restore(); }

// ---------- shots ----------
export default function ({ add, B, nth, end }) {
  const cam = (c, k, a, b) => camera(c, a, b, k);

  // ===== p2: part card =====
  add(B('p2', 0) - 0.1, 'p2 card', (c, t, k, L) => partCard(c, t, L, 'II', 'The first king', (cc, tt, LL) => crown(cc, 0, 0, 1.15, Math.sin(LL * 1.4) * 0.05, 0.7 + 0.3 * Math.sin(LL * 2.2))), null, 0.02, 0.5);

  // ===== s1: Ross opens Silk Road =====
  { const t0 = B('s1', 0) - 0.1, tRoss = B('s1', 'ross'), tPhys = B('s1', 'physics');
    add(t0, 's1 ross at night', (c, t, k, L) => {
      cam(c, k, { x: 930, y: 600, z: 1.1 }, { x: 920, y: 580, z: 1.2 });
      rossRoom(c, t);
      const ross = { ...ROSS, x: 880, y: 940, s: 1.25, face: 0, arms: typeFront(t), lookX: 9, lookY: 6, glow: { color: 'rgba(130,210,255,.5)', side: 1 }, mood: t > tRoss ? 'smug' : 'neutral' };
      drawChar(c, ross, t);
      deskFront(c, 940, 800, { items: cc => { deskLamp(cc, 560, 820); mug(cc, 1330, 826, '#3a7bd5'); paperStack(cc, 720, 830); laptopBack(cc, 1140, 826); } });
      // the diploma glints on "physics"
      const g = ap(t, tPhys - 0.1, 0.3) * (1 - ap(t, tPhys + 1.2, 0.5)); if (g > 0) glowSpot(c, 785, 260, 160, `rgba(255,236,160,${0.7 * g})`);
    }, (c, t, k, L) => { dateTag(c, 'EARLY 2011 · TEXAS', L - 0.3); fadeNC(c, 'ROSS ULBRICHT', '26, physics graduate', t, tRoss - 0.2, 4.4); }, 0.1, 0.5);

    const t1 = B('s1', 'opened') - 0.15, tSilk = B('s1', 'silk'), tTor = B('s1', 'tor');
    add(t1, 's1 site goes live', (c, t, k, L) => {
      cam(c, k, { x: 980, y: 560, z: 1.04 }, { x: 1040, y: 540, z: 1.12 });
      rossRoom(c, t);
      drawChar(c, sideChar(1, ROSS, t, { mood: t > tSilk ? 'smug' : 'neutral', arms: t > tSilk + 0.6 ? [0.2, 0.5 + Math.sin(t * 2) * 0.05] : typing(t) }), t);
      sideDesk(c, t, 1, (cc, x, y, w, h) => {
        chrome(cc, x, y, w, 'http://silkroad…onion'); cc.fillStyle = '#efe6cf'; cc.fillRect(x, y + 46, w, h - 46);
        if (t < tSilk - 0.1) { const n = Math.floor(t * 4) % 4; T(cc, 'Connecting through Tor' + '.'.repeat(n), x + w / 2, y + 200, '800 32px "Nunito"', '#6b5a3a'); onion(cc, x + w / 2, y + 300, 0.55, Math.sin(t * 3) * 0.2);
          const pr = clamp((t - tTor + 0.6) / 0.8); rr(cc, x + 160, y + 380, 400, 16, 8); fillStroke(cc, '#d9cfb8', INK, 2); if (pr > 0) { rr(cc, x + 160, y + 380, 400 * pr, 16, 8); fillStroke(cc, '#3fae5e', INK, 2); } }
        else { const ch = Math.floor(clamp((t - tSilk) / 0.7) * 9 + 0.999); srLogo(cc, x + 150, y + 160, 1.15, ch, { sub: ch >= 9 ? 'anonymous marketplace' : '' });
          for (let i = 0; i < 3; i++) { const a = ap(t, tSilk + 0.9 + i * 0.18); if (a <= 0) continue; cc.save(); cc.globalAlpha = a; rr(cc, x + 60 + i * 210, y + 290, 180, 110, 8); fillStroke(cc, '#fbf7ec', INK, 2.5); parcel(cc, x + 150 + i * 210, y + 336, 0.42); stars(cc, x + 90 + i * 210, y + 386, 8, 5, 4 + (i % 2)); cc.restore(); } }
      });
    }, null, 0.06, 0);
  }

  // ===== s2: like an online shop... except the products =====
  { const t0 = B('s2', 0) - 0.1, tSel = B('s2', 'sellers'), tLis = B('s2', 'listings'), tPho = B('s2', 'photos'), tStar = B('s2', 'star');
    add(t0, 's2 buyer browsing', (c, t, k, L) => {
      cam(c, k, { x: 1000, y: 540, z: 1.06 }, { x: 1080, y: 520, z: 1.15 });
      buyerRoom(c, t);
      const buyer = CROWD(2), click = Math.sin(t * 3) > 0.7;
      drawChar(c, sideChar(1, buyer, t, { arms: t > tStar ? [0.3, 1.3 + (click ? 0.08 : 0)] : typing(t, 18), mood: t > tStar ? 'smug' : 'neutral', glowCol: 'rgba(255,240,200,.45)' }), t);
      sideDesk(c, t, 1, (cc, x, y, w, h) => {
        chrome(cc, x, y, w, 'http://silkroad…onion'); cc.fillStyle = '#f4eedd'; cc.fillRect(x, y + 46, w, h - 46); srHeader(cc, x, y + 46, w, 60, { basket: 0 });
        // sellers' shopfronts
        const sa = ap(t, tSel - 0.1); if (sa > 0) { cc.save(); cc.globalAlpha = sa; T(cc, 'SHOPS', x + 16, y + 132, '900 22px "Nunito"', '#6b5a3a', 'left');
          ['GreenTree', 'NorthStar', 'Mr. Nice'].forEach((n, i) => { const ax = x + 120 + i * 200; cc.beginPath(); cc.arc(ax, y + 132, 18, 0, 7); fillStroke(cc, ['#c9783a', '#5a6f86', '#7d6ab8'][i], INK, 2); T(cc, n, ax + 24, y + 133, '900 22px "Nunito"', INK, 'left'); }); cc.restore(); }
        for (let i = 0; i < 3; i++) { const a = ap(t, tLis - 0.1 + i * 0.15); if (a <= 0) continue; const cx = x + 22 + i * 232, cy = y + 162 + (1 - a) * 20; cc.save(); cc.globalAlpha = a;
          rr(cc, cx, cy, 214, 246, 10); fillStroke(cc, '#ffffff', INK, 2.5); rr(cc, cx + 12, cy + 12, 190, 116, 6); fillStroke(cc, '#e9e2cf', INK, 2);
          const ph = ap(t, tPho - 0.1 + i * 0.12); if (ph > 0) { cc.save(); cc.globalAlpha = a * ph; parcel(cc, cx + 107, cy + 72, 0.62 * (0.7 + 0.3 * ph), { rot: (i - 1) * 0.06 }); cc.restore(); }
          else T(cc, 'no photo', cx + 107, cy + 72, '800 18px "Nunito"', '#a8a090');
          T(cc, ['Listing #' + (2041 + i)][0], cx + 14, cy + 152, '900 22px "Nunito"', INK, 'left'); T(cc, '₿ ' + ['0.42', '1.10', '0.75'][i], cx + 14, cy + 184, '26px "Lilita One"', '#2f6b3a', 'left');
          const sk = clamp((t - tStar - i * 0.12) / 0.5) * 5; stars(cc, cx + 26, cy + 220, 11, 5, sk); cc.restore(); }
      });
    }, null, 0.05, 0.5);

    const t1 = B('s2', 'except') - 0.15, items = [['cannabis', 'Cannabis'], ['cocaine', 'Cocaine'], ['heroin', 'Heroin'], ['passports', 'Fake passport']].map(([w, n]) => [B('s2', w) - 0.12, n]);
    add(t1, 's2 the products', (c, t, k, L) => {
      bg(c, '#20283a'); c.fillStyle = 'rgba(255,255,255,.035)'; for (let x = -400; x < W + 400; x += 80) c.fillRect(x, -400, 3, H + 800);
      cam(c, k, { x: 960, y: 545, z: 1.0 }, { x: 960, y: 540, z: 1.05 });
      const x = 140, y = 70, w = 1640, h = 920; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 12, y + 16, w, h, 16); c.fill(); rr(c, x, y, w, h, 16); fillStroke(c, '#dfe3ea', INK, 5);
      c.save(); rr(c, x + 6, y + 6, w - 12, h - 12, 12); c.clip(); chrome(c, x + 6, y + 6, w - 12, 'http://silkroad…onion / drugs');
      c.fillStyle = '#f4eedd'; c.fillRect(x, y + 52, w, h); const nIn = items.filter(([a]) => t > a + 0.45).length;
      srHeader(c, x + 6, y + 52, w - 12, 96, { basket: nIn }); T(c, 'Browse › Everything', x + 40, y + 190, '900 28px "Nunito"', '#6b5a3a', 'left');
      items.forEach(([at, name], i) => { const a = clamp((t - at) / 0.4); if (a <= 0) return; const p = pop(a), cx = x + 50 + i * 392, cy = y + 230, cw = 360, ch = 640;
        c.save(); c.translate(cx + cw / 2, cy + ch / 2); c.scale(p, p); c.translate(-cw / 2, -ch / 2); c.globalAlpha = clamp(a * 3);
        c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, 6, 8, cw, ch, 14); c.fill(); rr(c, 0, 0, cw, ch, 14); fillStroke(c, '#ffffff', INK, 3.5);
        rr(c, 18, 18, cw - 36, 290, 10); fillStroke(c, ['#dfeed6', '#eef0f4', '#efe4d6', '#efe0e4'][i], INK, 2.5);
        if (i === 0) packet(c, cw / 2, 168, 1.3, 'CANNABIS', '#7fbf6a', { leaf: true, rot: -0.05 });
        else if (i === 1) packet(c, cw / 2, 168, 1.3, 'COCAINE', '#f4f4f2', { rot: 0.04, seed: 3 });
        else if (i === 2) packet(c, cw / 2, 168, 1.3, 'HEROIN', '#b08a5e', { rot: -0.04, seed: 7 });
        else { passport(c, cw / 2 - 40, 168, 1.15, -0.12); passport(c, cw / 2 + 50, 178, 1.15, 0.1); }
        T(c, name, 24, 350, `900 ${name.length > 10 ? 32 : 38}px "Nunito"`, INK, 'left'); T(c, '₿ ' + ['0.31', '1.85', '2.40', '3.00'][i], 24, 404, '44px "Lilita One"', '#2f6b3a', 'left');
        stars(c, 34, 458, 15, 5, 5 - (i === 2 ? 1 : 0)); T(c, '(' + [412, 233, 97, 58][i] + ')', 200, 459, '800 22px "Nunito"', '#8a909a', 'left');
        T(c, 'vendor: ' + ['GreenTree', 'NorthStar', 'Mr. Nice', 'PaperMill'][i], 24, 506, '800 24px "Nunito"', '#6b7280', 'left');
        const pressed = t > at + 0.35 && t < at + 0.5; rr(c, 24, 554, cw - 48, 60, 30); fillStroke(c, pressed ? '#1f4a28' : '#2f6b3a', INK, 3); T(c, 'Add to basket', cw / 2, 585, '900 26px "Nunito"', '#fff'); c.restore(); });
      c.restore();
      // the buyer's cursor clicks each one as it lands
      const cur = items.filter(([a]) => t > a).pop(); if (cur) { const i = items.indexOf(cur), at = cur[0], tx = x + 50 + i * 392 + 180, ty = y + 230 + 584, px = i ? x + 50 + (i - 1) * 392 + 180 : 1500, py = i ? ty : 1000, q = easeInOut(clamp((t - at) / 0.35));
        cursor(c, lerp(px, tx, q), lerp(py, ty, q), 1.2, t > at + 0.35 && t < at + 0.5 ? 1 : 0); }
    }, null, 0.04, 0);
  }

  // ===== s3: escrow (the site holds the money in the middle) =====
  { const tPay = B('s3', 'bitcoin'), tHeld = B('s3', 'held'), tUntil = B('s3', 'until'), tOrder = B('s3', 'order'), tArr = B('s3', 'arrived'), tTrust = B('s3', 'trust');
    const BUY = CROWD(2), SELL = CROWD(10);
    const scene = (c, t) => {
      c.save(); c.beginPath(); c.rect(-400, -400, 1360 + 400, H + 800); c.clip(); buyerRoom(c, t); c.restore();
      c.save(); c.beginPath(); c.rect(960, -400, 1400, H + 800); c.clip(); room(c, t, { wall: '#4a3f63', wall2: '#352d4a', wainscot: 640, floor: '#3a2f2c', items: cc => { rr(cc, 1500, 160, 360, 16, 3); fillStroke(cc, '#6b4a32', INK, 3); [[1560, 160], [1680, 160], [1800, 160]].forEach(([x, y], i) => parcel(cc, x, y - 40, 0.5, { rot: (i - 1) * 0.05 })); windowFrame(cc, 1080, 160, 240, 220, t, { night: true, sky0: '#141b33', sky1: '#2a3150', city: true, cityCol: 'rgba(30,40,70,.9)' }); } }); glowSpot(c, 1600, 300, 380, 'rgba(255,200,140,.2)'); c.restore();
      rr(c, 948, -400, 24, FLOOR + 400, 2); fillStroke(c, '#2a2422', INK, 3);
      // the box in the middle: Silk Road holds the money
      const hold = t > tPay + 0.5 && t < tTrust + 0.2, rel = clamp((t - tTrust) / 0.5);
      glowSpot(c, 960, 470, 340, `rgba(120,255,160,${hold ? 0.35 : 0.15})`);
      rr(c, 770, 330, 380, 300, 18); fillStroke(c, '#2f3a33', INK, 5); rr(c, 790, 350, 340, 260, 12); fillStroke(c, '#3f5a46', INK, 3);
      c.fillStyle = '#e9dfc4'; rr(c, 790, 350, 340, 66, 12); c.fill(); leaf(c, 830, 383, 0.36); T(c, 'Silk Road', 860, 386, '36px "Lilita One"', '#2f6b3a', 'left');
      T(c, hold ? 'HOLDING' : rel > 0.5 ? 'RELEASED' : 'WAITING', 960, 580, '36px "Lilita One"', hold ? '#ffe56a' : '#cfe8d4');
      const lk = clamp((t - tHeld) / 0.3) * (1 - rel); if (lk > 0) { c.save(); c.globalAlpha = lk; rr(c, 1080, 300, 70, 56, 8); fillStroke(c, '#e6c25a', INK, 3); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(1115, 300, 22, Math.PI, 0); c.stroke(); c.strokeStyle = '#e6c25a'; c.lineWidth = 4; c.stroke(); c.restore(); }
      if (hold) btc(c, 960, 490, 56 + Math.sin(t * 4) * 3);
    };
    const people = (c, t, o) => {
      const send = clamp((t - tPay + 0.4) / 0.4) * (1 - clamp((t - tPay - 0.6) / 0.4)), catchP = clamp((t - tArr + 0.2) / 0.4);
      const b = { ...BUY, x: 380, y: FLOOR + 160, s: 1.35, face: 1, arms: [0.1 + catchP * 1.2, 0.08 + send * 1.6 + catchP * 1.2], mood: t > tArr ? 'smug' : 'neutral' };
      const pack = t > tUntil - 0.3 && t < tOrder + 0.4, pay = clamp((t - tTrust - 0.4) / 0.4), id = idle(t, 5);
      const s = { ...SELL, x: 1540, y: FLOOR + 160, s: 1.35, face: -1, arms: pack ? [1.5 + Math.sin(t * 9) * 0.25, 1.6 - Math.sin(t * 9) * 0.25] : [id.arms[0] + pay * 1.8, id.arms[1] + pay * 1.8], mood: pay > 0.5 ? 'smug' : 'neutral' };
      drawChar(c, b, t); drawChar(c, s, t);
      // coin: buyer -> box
      const cf = clamp((t - tPay) / 0.6); if (cf > 0 && cf < 1) { const [px, py] = arcPt(hand(b, 1, 1.6), [960, 490], ease(cf), 200); btc(c, px, py, 40); }
      // parcel: seller -> buyer
      const pf = clamp((t - tOrder) / Math.max(0.6, tArr - tOrder)); if (t > tUntil - 0.3) { if (pf <= 0) parcel(c, 1400, 830, 0.8); else if (pf < 1) { const [px, py] = arcPt([1400, 830], [530, 830], ease(pf), 300); parcel(c, px, py, 0.8, { rot: pf * 0.5 }); } else { parcel(c, 530, 830, 0.8); tick(c, 560, 700, 0.9 * pop(clamp((t - tArr) / 0.35))); } }
      // coin: box -> seller
      const rf = clamp((t - tTrust) / 0.7); if (rf > 0 && rf < 1) { const [px, py] = arcPt([960, 490], [1420, 760], ease(rf), 160); btc(c, px, py, 46); } else if (rf >= 1) btc(c, 1420, 760, 42);
    };
    add(B('s3', 0) - 0.1, 's3 escrow pay', (c, t, k, L) => { cam(c, k, { x: 960, y: 520, z: 1.0 }, { x: 900, y: 520, z: 1.06 }); scene(c, t); people(c, t); },
      (c, t, k, L) => caption(c, 'HELD IN THE MIDDLE', W / 2, 960, t - tHeld, 4.5, { size: 64 }), 0.05, 0.5);
    add(tUntil - 0.15, 's3 escrow release', (c, t, k, L) => { cam(c, k, { x: 1000, y: 520, z: 1.06 }, { x: 1040, y: 530, z: 1.1 }); scene(c, t); people(c, t); },
      (c, t, k, L) => caption(c, 'TRUST', W / 2, 960, t - tTrust + 0.1, 3, { size: 72 }), 0.05, 0);
  }

  // ===== s4: the Dread Pirate Roberts =====
  { const t0 = B('s4', 0) - 0.1, tDread = B('s4', 'dread'), tRob = B('s4', 'roberts'), tPrin = B('s4', 'princess');
    add(t0, 's4 username', (c, t, k, L) => {
      cam(c, k, { x: 940, y: 560, z: 1.04 }, { x: 900, y: 540, z: 1.12 });
      rossRoom(c, t);
      const ross = sideChar(-1, ROSS, t, { mood: t > tRob + 0.3 ? 'smug' : 'neutral' }); drawChar(c, ross, t);
      const hd = clamp((t - tRob) / 0.45); if (hd > 0) onHead(c, ross, t, cc => { cc.translate(0, -(1 - easeOut(hd)) * 260 + Math.sin(clamp(hd * 1.4) * Math.PI) * -10); cc.globalAlpha = clamp(hd * 3); tricorn(cc); });
      sideDesk(c, t, -1, (cc, x, y, w, h) => {
        chrome(cc, x, y, w, 'http://silkroad…onion / admin'); cc.fillStyle = '#efe6cf'; cc.fillRect(x, y + 46, w, h - 46); srHeader(cc, x, y + 46, w, 60);
        T(cc, 'CHOOSE YOUR USERNAME', x + w / 2, y + 160, '34px "Lilita One"', '#6b5a3a');
        rr(cc, x + 60, y + 200, w - 120, 76, 12); fillStroke(cc, '#ffffff', INK, 3); const s = typed('Dread Pirate Roberts', t, tDread - 0.1, 14);
        T(cc, s + (Math.floor(t * 2.5) % 2 ? '|' : ''), x + 84, y + 240, '900 40px "Nunito"', '#7a2a1e', 'left');
        if (t > tRob + 0.4) { rr(cc, x + w / 2 - 120, y + 310, 240, 62, 31); fillStroke(cc, '#2f6b3a', INK, 3); T(cc, 'SAVE ✔', x + w / 2, y + 342, '900 28px "Nunito"', '#fff'); }
      });
      // a little film-strip card: the name comes from a film
      const fa = ap(t, tPrin - 0.2, 0.4); if (fa > 0) { c.save(); c.translate(1320, 130); c.rotate(0.05); c.scale(pop(clamp((t - tPrin + 0.2) / 0.4)), pop(clamp((t - tPrin + 0.2) / 0.4))); rr(c, -230, -60, 460, 120, 8); fillStroke(c, '#1d1a1c', INK, 3);
        for (let i = 0; i < 12; i++) { c.fillStyle = '#efe6d2'; c.fillRect(-220 + i * 38, -54, 18, 12); c.fillRect(-220 + i * 38, 42, 18, 12); }
        T(c, 'THE PRINCESS BRIDE', 0, 2, '40px "Lilita One"', '#f4c542'); c.restore(); }
    }, null, 0.08, 0.5);

    const t1 = B('s4', 'in') - 0.1, tOne = B('s4', 'one'), tIts = B('s4', "it's") - 0.15, tHand = B('s4', 'handed'), tNext = B('s4', 'next'), tLeg = B('s4', 'legend');
    // pirate positions + who holds the title
    const PX = [460, 960, 1460];
    const pirates = (c, t, L, phase) => {
      const id = [idle(t, 1), idle(t, 2), idle(t, 3)], holder = phase === 'b' ? 0 : t < tHand + 0.4 ? 0 : t < tNext + 0.2 ? 1 : 2;
      const pass = phase === 'b' ? -1 : t < tNext - 0.6 ? 0 : 1, passK = phase === 'b' ? 0 : clamp((t - (pass ? tNext - 0.5 : tHand - 0.2)) / 0.7);
      const P = PIRATES.map((p, i) => { let x = PX[i], walk = 0, face = 0;
        if (phase === 'b' && i > 0) { const w = walkTo(t - tOne, i === 1 ? -0.2 : 0.2, i === 1 ? 1.4 : 1.0, 2120, PX[i]); x = w.x; walk = w.walk; face = w.moving ? w.face : 0; if (t < tOne - 0.2 + (i === 2 ? 0.4 : 0)) return null; }
        const give = (holder === i || (passK > 0 && passK < 1 && (i === pass || i === pass + 1)));
        return { ...p, x, y: FLOOR + 60, s: 1.12, face: face || (i === 0 ? 1 : i === 2 ? -1 : 0), walk, arms: give ? [id[i].arms[0], 1.6] : id[i].arms, mood: holder === i ? 'smug' : 'neutral' }; });
      P.forEach(p => { if (!p) return; drawChar(c, p, t); onHead(c, p, t, cc => tricorn(cc, ['#1f1b1e', '#3a2418', '#1d2433'][PIRATES.indexOf(PIRATES.find(q => q.name === p.name))])); });
      // the plaque (title + crown) moves hand to hand
      const hp = i => { const p = P[i]; return p ? [p.x, p.y - 300] : [PX[i], FLOOR - 240]; };
      let pos; if (passK > 0 && passK < 1) { pos = arcPt(hp(pass), hp(pass + 1), ease(passK), 120); } else pos = hp(holder);
      titlePlaque(c, pos[0], pos[1] - 70, 0.95, phase === 'c' ? clamp((t - tLeg) / 0.5) : 0.3);
    };
    add(t1, 's4 not one man', (c, t, k, L) => { cam(c, k, { x: 760, y: 520, z: 1.06 }, { x: 960, y: 520, z: 1.0 }); shipDeck(c, t); pirates(c, t, L, 'b'); },
      (c, t, k, L) => caption(c, 'NOT ONE MAN', W / 2, 980, t - tOne, 3, { size: 64 }), 0.05, 0.5);
    add(tIts, 's4 a title', (c, t, k, L) => { cam(c, k, { x: 960, y: 520, z: 1.0 }, { x: 1080, y: 500, z: 1.07 }); shipDeck(c, t); pirates(c, t, L, 'c'); },
      (c, t, k, L) => caption(c, 'A TITLE', W / 2, 980, t - B('s4', 'title') + 0.1, 3.2, { size: 72 }), 0.05, 0);
  }

  // ===== s5: the news story, the crowd, a billion dollars =====
  { const t0 = B('s5', 0) - 0.1, tWrote = B('s5', 'wrote');
    add(t0, 's5 news article', (c, t, k, L) => {
      bg(c, '#2a2f3d'); cam(c, k, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 520, z: 1.08 });
      const x = 210, y = 70, w = 1500, h = 980; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 12, y + 16, w, h, 16); c.fill(); rr(c, x, y, w, h, 16); fillStroke(c, '#dfe3ea', INK, 5);
      c.save(); rr(c, x + 6, y + 6, w - 12, h - 12, 12); c.clip(); chrome(c, x + 6, y + 6, w - 12, 'www.morningscroll-news.com/tech', { onion: false });
      c.fillStyle = '#fbfaf6'; c.fillRect(x, y + 52, w, h); c.fillStyle = '#1d2a44'; c.fillRect(x, y + 52, w, 90); T(c, 'THE MORNING SCROLL', x + 50, y + 98, '52px "Lilita One"', '#f6efdd', 'left'); T(c, 'TECH', x + w - 60, y + 98, '900 28px "Nunito"', '#f4c542', 'right');
      const sc = -easeInOut(clamp((t - tWrote - 0.8) / 2.5)) * 80; c.translate(0, sc);
      T(c, 'JUNE 2011', x + 60, y + 190, '900 24px "Nunito"', '#c7342a', 'left');
      const hd = ['THE SECRET WEBSITE WHERE', 'YOU CAN BUY ANY DRUG']; hd.forEach((l, i) => { const a = ap(t, tWrote - 0.3 + i * 0.25, 0.3); c.save(); c.globalAlpha = a; T(c, l, x + 60, y + 260 + i * 80, '72px "Lilita One"', INK, 'left'); c.restore(); });
      rr(c, x + 60, y + 430, 760, 440, 6); fillStroke(c, '#efe6cf', INK, 3); srLogo(c, x + 200, y + 600, 1.2, 99, { sub: 'anonymous marketplace' }); onion(c, x + 700, y + 790, 0.6);
      c.fillStyle = 'rgba(40,45,55,.55)'; for (let i = 0; i < 12; i++) c.fillRect(x + 860, y + 440 + i * 36, 560 - (i % 4 === 3 ? 200 : 0), 12);
      const tr = ap(t, tWrote + 0.6); if (tr > 0) tag(c, 'TRENDING', x + 1290, y + 190, t - tWrote - 0.6, { size: 34, bg: '#c7342a', color: '#fff' });
      c.restore();
    }, (c, t, k, L) => dateTag(c, 'JUNE 2011', L - 0.3), 0.04, 0.5);

    const t1 = B('s5', 'overnight') - 0.15, tEvery = B('s5', 'everyone');
    add(t1, 's5 everyone arrives', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 1010, y: 530, z: 1.06 });
      const g = c.createLinearGradient(0, -300, 0, FLOOR); g.addColorStop(0, '#141b3a'); g.addColorStop(1, '#3a3570'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
      for (let i = 0; i < 9; i++) { const bx = -300 + i * 270, bh = 300 + hash(i) * 300; c.fillStyle = '#232a4a'; c.fillRect(bx, FLOOR - 200 - bh, 230, bh + 200); for (let j = 0; j < 12; j++) { if (hash(i * 13 + j) < 0.4) continue; c.fillStyle = '#f2c77a'; c.fillRect(bx + 20 + (j % 4) * 52, FLOOR - 180 - bh + Math.floor(j / 4) * 70, 26, 34); } }
      // the shop: Silk Road front with a glowing door
      rr(c, 1260, 260, 600, 580, 6); fillStroke(c, '#3a2f4a', INK, 4); rr(c, 1270, 270, 580, 120, 6); fillStroke(c, '#e9dfc4', INK, 3); leaf(c, 1330, 330, 0.7); T(c, 'Silk Road', 1380, 336, '64px "Lilita One"', '#2f6b3a', 'left');
      glowSpot(c, 1560, 640, 380, 'rgba(140,255,170,.45)'); rr(c, 1460, 460, 200, 380, 8); fillStroke(c, '#bff5c8', INK, 4); onion(c, 1560, 560, 0.5);
      [[1300, 440], [1700, 440]].forEach(([x, y]) => { rr(c, x, y, 120, 150, 4); fillStroke(c, '#f2c77a', INK, 3); });
      c.fillStyle = '#2a2b33'; c.fillRect(-400, FLOOR, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
      // a queue of people walking in (spaced, big)
      for (let i = 0; i < 7; i++) { const start = (i - 1) * 0.6, w = walkTo(L, start, 3.4, -260 - i * 30, 1520); if (L < start) continue; const fade = 1 - clamp((w.x - 1420) / 100);
        if (fade <= 0) continue; c.save(); c.globalAlpha = fade; drawChar(c, { ...CROWD(i + 3), x: w.x, y: FLOOR + 120, s: 1.2, walk: w.walk || L * 2.2, face: 1 }, t); c.restore(); }
      // visitor counter
      const v = Math.floor(easeInOut(clamp((t - tEvery + 0.3) / 2.2)) * 9999); rr(c, 1320, 160, 480, 80, 10); fillStroke(c, '#1d2a44', INK, 3); T(c, 'VISITORS ' + v.toLocaleString('en-US') + (v > 9990 ? '+' : ''), 1560, 202, '42px "Lilita One"', '#7dffc0');
    }, null, 0.05, 0.5);

    const t2 = nth('s5', 'in', 2) - 0.15, tSold = B('s5', 'sold'), tBil = B('s5', 'billion');
    add(t2, 's5 a billion', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 530, z: 1.05 });
      moneyCounter(c, t, L, { bg: '#24302a', at: tSold - t2 - 0.4, dur: tBil - tSold + 0.6, to: 1e9, label: 'SOLD ON SILK ROAD' });
      leaf(c, 300, 240, 1.1); const id = idle(t, 4); drawChar(c, { ...ROSS, x: 1620, y: 1010, s: 1.15, face: -1, mood: t > tBil ? 'smug' : 'neutral', arms: t > tBil + 0.2 ? [0.2, 2.5 + Math.sin(t * 3) * 0.1] : id.arms }, t);
    }, (c, t, k, L) => caption(c, 'IN UNDER 3 YEARS', W / 2, 620, t - B('s5', 'three') + 0.1, 6, { size: 66, fill: '#f6efdd' }), 0.04, 0.5);
  }

  // ===== s6: "freedom fighter" ... prosecutors say =====
  { const t0 = B('s6', 0) - 0.1, tFree = B('s6', 'freedom'), tMkt = B('s6', 'free'), tBut = B('s6', 'but'), tPros = B('s6', 'prosecutors'), tDark = B('s6', 'darker');
    const bannerRoom = (c, t, dark) => { rossRoom(c, t, { dark });
      const u = clamp((t - tMkt + 0.3) / 0.6); if (u > 0) { c.save(); c.beginPath(); c.rect(500, 90, 920, 40 + 240 * easeOut(u)); c.clip(); rr(c, 520, 110, 880, 250, 6); fillStroke(c, '#2f6b3a', INK, 5); rr(c, 540, 130, 840, 210, 4); c.strokeStyle = '#e6c25a'; c.lineWidth = 4; c.stroke();
        T(c, 'FREE MARKET', 960, 228, '110px "Lilita One"', '#f6efdd'); leaf(c, 600, 230, 0.7); leaf(c, 1320, 230, 0.7, 0.45); c.restore(); rr(c, 500, 96, 920, 22, 8); fillStroke(c, '#6b4226', INK, 3); }
      if (dark > 0) { c.save(); c.globalAlpha = dark; c.fillStyle = 'rgba(10,0,4,.55)'; c.fillRect(-400, -400, W + 800, H + 800); glowSpot(c, 960, 640, 520, 'rgba(255,60,50,.35)'); c.restore(); } };
    add(t0, 's6 freedom fighter', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 580, z: 1.04 }, { x: 960, y: 560, z: 1.12 });
      bannerRoom(c, t, 0);
      const stand = clamp((t - tFree + 0.4) / 0.5), fist = clamp((t - tFree) / 0.4) * (1 - clamp((t - B('s6', 'where')) / 0.6) * 0.4);
      drawChar(c, { ...ROSS, x: 960, y: 1050, s: 1.5, face: 0, mood: 'smug', arms: [0.12 + Math.sin(t * 1.3) * 0.04, lerp(0.1, 2.75, fist)] }, t);
    }, null, 0.05, 0.5);
    const tW = B('s6', 'where') - 0.15;
    add(tW, 's6 posting', (c, t, k, L) => {
      cam(c, k, { x: 1000, y: 540, z: 1.08 }, { x: 1060, y: 520, z: 1.16 });
      rossRoom(c, t); drawChar(c, sideChar(1, ROSS, t, { mood: 'smug' }), t);
      sideDesk(c, t, 1, (cc, x, y, w, h) => { chrome(cc, x, y, w, 'http://silkroad…onion / forum'); cc.fillStyle = '#efe6cf'; cc.fillRect(x, y + 46, w, h - 46); srHeader(cc, x, y + 46, w, 56);
        T(cc, 'FORUM › Announcements', x + 30, y + 132, '900 22px "Nunito"', '#6b5a3a', 'left'); rr(cc, x + 24, y + 156, w - 48, 240, 10); fillStroke(cc, '#fbf7ec', INK, 2.5);
        T(cc, 'A FREE MARKET', x + 50, y + 196, '40px "Lilita One"', '#2f6b3a', 'left'); T(cc, 'posted by Dread Pirate Roberts', x + 52, y + 236, '800 22px "Nunito"', '#8a7a5a', 'left');
        const n = clamp((t - tW - 0.4) / 3) * 5; for (let i = 0; i < 5; i++) { const f = clamp(n - i); if (f <= 0) break; cc.fillStyle = 'rgba(60,55,45,.5)'; cc.fillRect(x + 52, y + 272 + i * 24, (w - 110 - (i === 4 ? 200 : 0)) * f, 10); } });
    }, null, 0.05, 0);
    add(tBut - 0.15, 's6 prosecutors say', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.06 }, { x: 960, y: 560, z: 1.14 });
      const d = clamp((t - tBut) / 1.6); bannerRoom(c, t, d);
      // his shadow looms on the wall behind him
      drawChar(c, { ...ROSS, x: 960, y: 1050, s: 1.5, face: 0, mood: t > tDark ? 'smug' : 'neutral', lookX: t > tPros ? -6 : 0, arms: idle(t, 6).arms, glow: { color: `rgba(255,70,60,${0.5 * d})`, side: -1 } }, t);
    }, (c, t, k, L) => { dateTag(c, '2013', t - B('s6', 'twenty')); caption(c, 'PROSECUTORS SAY', W / 2, 980, t - tPros, 6, { size: 70, fill: '#ff6a5a' }); }, 0.05, 0.5);
  }

  // ===== s7: the alleged murder-for-hire payments (allegations only, nobody shown hurt) =====
  { const t0 = B('s7', 0) - 0.1, tStole = B('s7', 'stole'), tRoss = B('s7', 'ross'), tEighty = B('s7', 'eighty'), tAnd = B('s7', 'and'), tThr = B('s7', 'threatened'), tThey2 = nth('s7', 'they', 2), tHund = B('s7', 'hundreds'), tFive = B('s7', 'five');
    add(t0, 's7 staff steals', (c, t, k, L) => {
      cam(c, k, { x: 1000, y: 550, z: 1.06 }, { x: 1040, y: 530, z: 1.13 });
      room(c, t, { wall: '#3d3a55', wall2: '#2e2b42', wainscot: 640, floor: '#3a2f2c', items: cc => { windowFrame(cc, 1580, 150, 280, 260, t, { night: true, city: true, sky0: '#141b33', sky1: '#2a3150', cityCol: 'rgba(30,40,70,.9)' }); poster(cc, 120, 170, 200, 260, 'physics'); } });
      const look = Math.sin(t * 1.6) > 0.55; const staff = { ...CROWD(4), outfit: 'hoodie', color: '#5a3f7a' };
      drawChar(c, sideChar(1, staff, t, { face: look ? -1 : 1, mood: t > tStole ? 'smug' : 'worried', arms: look ? [0.1, 0.3] : typing(t) }), t);
      const moved = clamp((t - tStole) / 1.6);
      sideDesk(c, t, 1, (cc, x, y, w, h) => { chrome(cc, x, y, w, 'http://silkroad…onion / staff'); cc.fillStyle = '#efe6cf'; cc.fillRect(x, y + 46, w, h - 46); srHeader(cc, x, y + 46, w, 56);
        T(cc, 'SITE FUNDS', x + 150, y + 150, '34px "Lilita One"', '#6b5a3a'); rr(cc, x + 30, y + 180, 240, 200, 12); fillStroke(cc, '#3f5a46', INK, 3); T(cc, '₿ ' + Math.round(lerp(1200, 850, moved)), x + 150, y + 280, '44px "Lilita One"', '#ffe56a');
        T(cc, 'MY WALLET', x + 570, y + 150, '34px "Lilita One"', '#6b5a3a'); rr(cc, x + 450, y + 180, 240, 200, 12); fillStroke(cc, '#5a3f7a', INK, 3); T(cc, '₿ ' + Math.round(lerp(0, 350, moved)), x + 570, y + 280, '44px "Lilita One"', '#ffe56a');
        if (moved > 0 && moved < 1) for (let i = 0; i < 4; i++) { const f = (moved * 3 + i * 0.25) % 1; const [px, py] = arcPt([x + 270, y + 280], [x + 450, y + 280], f, 90); btc(cc, px, py, 18); } });
    }, (c, t, k, L) => { alleged(c, L); caption(c, 'STOLE FROM THE SITE', W / 2, 980, t - tStole, 3.5, { size: 60 }); }, 0.05, 0.5);

    const payScreen = (o) => (cc, x, y, w, h, t) => { cc.fillStyle = '#e9e4da'; cc.fillRect(x, y, w, h); cc.fillStyle = '#2f3a4a'; cc.fillRect(x, y, w, 58); T(cc, 'PRIVATE MESSAGES', x + 24, y + 30, '30px "Lilita One"', '#f6efdd', 'left');
      [0, 1].forEach(i => { const yy = y + 90 + i * 66; rr(cc, x + (i ? 300 : 24), yy, 390, 50, 18); fillStroke(cc, '#2a2a2e', INK, 2.5); for (let j = 0; j < 3; j++) { cc.fillStyle = '#0c0c0e'; cc.fillRect(x + (i ? 320 : 44) + j * 118, yy + 16, 100, 18); } });
      rr(cc, x + 24, y + 230, w - 48, 170, 14); fillStroke(cc, '#fbf7ec', INK, 3); o(cc, x, y, w, h, t); };
    const rossPays = (name, scr, extra) => (c, t, k, L) => {
      cam(c, k, { x: 920, y: 550, z: 1.06 }, { x: 880, y: 530, z: 1.13 });
      rossRoom(c, t, { dark: 0.35 }); const ross = sideChar(-1, ROSS, t, { mood: 'neutral' }); drawChar(c, ross, t);
      sideDesk(c, t, -1, (cc, x, y, w, h) => scr(cc, x, y, w, h, t), { glow: 'rgba(255,120,110,.16)' }); if (extra) extra(c, t, L);
    };
    add(tRoss - 0.15, 's7 pays 80k', rossPays('pay', payScreen((cc, x, y, w, h, t) => {
      const a = ap(t, tEighty - 0.3); T(cc, 'SEND PAYMENT', x + 50, y + 270, '34px "Lilita One"', '#6b5a3a', 'left'); cc.save(); cc.globalAlpha = a; T(cc, '$80,000 in bitcoin', x + 50, y + 330, '900 40px "Nunito"', INK, 'left');
      rr(cc, x + w - 230, y + 290, 170, 64, 32); fillStroke(cc, t > tEighty + 0.9 ? '#3fae5e' : '#c7342a', INK, 3); T(cc, t > tEighty + 0.9 ? 'SENT' : 'SEND', x + w - 145, y + 323, '900 28px "Nunito"', '#fff'); cc.restore(); }),
      (c, t, L) => { const f = clamp((t - tEighty - 0.9) / 1.6); if (f > 0 && f < 1) for (let i = 0; i < 6; i++) { const q = clamp(f * 1.6 - i * 0.1); if (q <= 0 || q >= 1) continue; const [px, py] = arcPt([900, 500], [-120, 380 + i * 40], ease(q), 160); btc(c, px, py, 34); } }),
      (c, t, k, L) => { alleged(c, L); caption(c, '$80,000', 760, 120, t - tEighty, 4, { size: 84 }); }, 0.05, 0.5);

    add(tAnd - 0.15, 's7 the blackmailer', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 560, z: 1.02 }, { x: 960, y: 540, z: 1.09 });
      bg(c, '#140d12'); c.fillStyle = '#21151c'; c.fillRect(-400, FLOOR, W + 800, 400); glowSpot(c, 1260, 520, 640, 'rgba(255,50,40,.28)');
      hooded(c, 760, FLOOR + 60, 1.3, t);
      monitor(c, 1000, 260, 640, 380, ([x, y, w, h]) => { c.fillStyle = '#2a0c0e'; c.fillRect(x, y, w, h); T(c, 'TO: Dread Pirate Roberts', x + 30, y + 46, '900 26px "Nunito"', '#ff9a8a', 'left');
        const s1 = typed('PAY ME, OR I PUBLISH', t, tThr - 0.4, 22), s2 = typed('THE NAMES OF YOUR USERS.', t, tThr + 0.5, 22); T(c, s1, x + 30, y + 160, '46px "Lilita One"', '#fff1e8', 'left'); T(c, s2, x + 30, y + 222, '46px "Lilita One"', '#fff1e8', 'left');
        if (t > tThr + 1.8) { rr(c, x + 30, y + 290, 220, 56, 10); fillStroke(c, '#c7342a', INK, 3); T(c, 'SEND ▸', x + 140, y + 318, '900 26px "Nunito"', '#fff'); } });
      rr(c, 920, 700, 820, 26, 4); fillStroke(c, '#3a2a30', INK, 3);
    }, (c, t, k, L) => { alleged(c, L); caption(c, 'A BLACKMAILER', W / 2, 980, t - B('s7', 'blackmailer'), 3, { size: 64, fill: '#ff8a7a' }); }, 0.1, 0.5);

    add(tThey2 - 0.15, 's7 five more', rossPays('five', payScreen((cc, x, y, w, h, t) => {
      T(cc, 'PAYMENTS', x + 50, y + 262, '30px "Lilita One"', '#6b5a3a', 'left');
      for (let i = 0; i < 5; i++) { const a = clamp((t - tFive + 0.1 - i * 0.14) / 0.3); if (a <= 0) continue; const px = x + 60 + i * 124, py = y + 300; cc.save(); cc.globalAlpha = a; cc.translate(px + 50, py + 40); cc.scale(pop(a), pop(a));
        rr(cc, -50, -40, 100, 84, 8); fillStroke(cc, '#2a2f3d', INK, 2.5); T(cc, '?', 0, -6, '48px "Lilita One"', '#7a8296'); T(cc, 'PAID', 0, 30, '900 18px "Nunito"', '#ffe56a'); cc.restore(); } }),
      (c, t, L) => { const f = clamp((t - B('s7', 'paid')) / 3.4); if (f > 0 && f < 1) for (let i = 0; i < 12; i++) { const q = clamp(f * 2 - i * 0.08); if (q <= 0 || q >= 1) continue; const [px, py] = arcPt([900, 500], [-140, 340 + (i % 5) * 60], ease(q), 180); btc(c, px, py, 30); } }),
      (c, t, k, L) => { alleged(c, L); caption(c, 'HUNDREDS OF THOUSANDS MORE', 760, 110, t - tHund, 5, { size: 58 }); caption(c, 'FOR 5 MORE', 760, 980, t - tFive, 3, { size: 64, fill: '#ff8a7a' }); }, 0.05, 0.5);
  }

  // ===== s8: none of it happened; the "hitmen" were police =====
  { const t0 = B('s8', 0) - 0.1, tHap = B('s8', 'happened'), tNever = B('s8', 'never'), tThe = B('s8', 'the') - 0.15, tWer = B('s8', "weren't");
    add(t0, 's8 none happened', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 });
      bg(c, '#2a2220'); rr(c, 120, 90, 1680, 900, 10); fillStroke(c, '#5b3f2b', INK, 4); rr(c, 150, 120, 1620, 840, 6); fillStroke(c, '#b08a5a', INK, 3);
      T(c, 'THE ALLEGED PLOTS', W / 2, 200, '64px "Lilita One"', '#2a1c14');
      for (let i = 0; i < 6; i++) { const x = 330 + i * 252, y = 470, rot = (hash(i) - 0.5) * 0.08; c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-92, -116, 196, 250); rr(c, -100, -124, 200, 250, 6); fillStroke(c, PAPER, INK, 3);
        c.fillStyle = '#2a2f3d'; c.fillRect(-84, -108, 168, 150); T(c, '?', 0, -34, '90px "Lilita One"', '#5a6276'); T(c, i ? 'PLOT ' + (i + 1) : 'PLOT 1', 0, 84, '34px "Lilita One"', INK); c.beginPath(); c.arc(0, -114, 10, 0, 7); fillStroke(c, '#c7342a', INK, 2.5); c.restore(); }
      stamp(c, 'NONE OF THEM HAPPENED', W / 2, 520, t - tHap, -0.08, '#c7342a', 92);
      stamp(c, 'NEVER CONVICTED', W / 2, 800, t - tNever - 0.3, 0.05, '#1d4a8a', 84);
    }, null, 0.04, 0.5);
    add(tThe, 's8 not real hitmen', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 520, z: 1.04 }, { x: 960, y: 500, z: 1.12 });
      const on = clamp((t - tWer) / 0.25); fedOffice(c, t, { dim: lerp(0.82, 0, on), board: true });
      const up = clamp((t - tWer - 0.3) / 0.4), f = { ...FORCE, x: 960, y: FLOOR + 110, s: 1.3, face: 0, mood: on > 0.5 ? 'smug' : 'neutral', arms: [0.12, lerp(0.15, 2.2, up)] };
      if (on < 1) { c.save(); c.globalAlpha = 1 - on; hooded(c, 960, FLOOR + 110, 1.2, t); c.restore(); }
      if (on > 0) { c.save(); c.globalAlpha = on; drawChar(c, f, t); c.restore(); if (up > 0) { const [hx, hy] = hand(f, 1, f.arms[1]); badge(c, hx + 60, hy - 10, 0.9 * easeOut(up)); } }
      deskFront(c, 960, 840, { col: '#5a4a3a', items: cc => { laptopBack(cc, 680, 866, { glow: 'rgba(255,120,110,.3)' }); paperStack(cc, 1260, 868); } });
    }, (c, t, k, L) => caption(c, 'NOT REAL HITMEN', W / 2, 990, t - tWer - 0.3, 4, { size: 70 }), 0.06, 0.5);
  }

  // ===== s9: Carl Force, the staged photo =====
  { const t0 = B('s9', 0) - 0.1, tCarl = B('s9', 'carl'), tF2 = nth('s9', 'force', 2) - 0.15, tFaked = B('s9', 'faked'), tSent = B('s9', 'sent') - 0.15, tPhoto = B('s9', 'photo'), tStaged = B('s9', 'staged');
    add(t0, 's9 force undercover', (c, t, k, L) => {
      cam(c, k, { x: 980, y: 560, z: 1.04 }, { x: 1020, y: 540, z: 1.11 });
      fedOffice(c, t, { board: false });
      drawChar(c, sideChar(1, FORCE, t, { mood: 'smug' }), t);
      sideDesk(c, t, 1, (cc, x, y, w, h) => { chrome(cc, x, y, w, 'http://silkroad…onion / messages'); cc.fillStyle = '#efe6cf'; cc.fillRect(x, y + 46, w, h - 46); srHeader(cc, x, y + 46, w, 56);
        rr(cc, x + 24, y + 124, 300, 46, 23); fillStroke(cc, '#c7342a', INK, 2.5); T(cc, 'UNDERCOVER ACCOUNT', x + 174, y + 148, '900 20px "Nunito"', '#fff');
        T(cc, 'To: Dread Pirate Roberts', x + 30, y + 206, '900 26px "Nunito"', '#6b5a3a', 'left'); rr(cc, x + 24, y + 236, w - 48, 150, 12); fillStroke(cc, '#fbf7ec', INK, 2.5);
        const n = clamp((t - t0 - 0.5) / 4) * 4; for (let i = 0; i < 4; i++) { const f = clamp(n - i); if (f <= 0) break; cc.fillStyle = 'rgba(60,55,45,.5)'; cc.fillRect(x + 48, y + 262 + i * 30, (w - 120 - (i === 3 ? 220 : 0)) * f, 11); } });
    }, (c, t, k, L) => { dateTag(c, '2013', L - 0.3); fadeNC(c, 'CARL FORCE', 'DEA agent, working undercover', t, tCarl - 0.2, 4.6); }, 0.05, 0.5);

    add(tF2, 's9 staging the photo', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 560, z: 1.02 }, { x: 960, y: 560, z: 1.08 });
      room(c, t, { wall: '#c9b48c', wall2: '#8a6a48', wainscot: 640, floor: '#5a4a3a', items: cc => { frameArt(cc, 860, 180, 220, 150, 'land'); door(cc, 120, 440, 170, 400, {}); windowFrame(cc, 1500, 160, 260, 240, t, { night: true, sky0: '#141b33', sky1: '#2a3150' }); } });
      lying(c, 820, FLOOR + 20, t);
      const shot = t > tFaked - 0.2, f = { ...FORCE, x: 1420, y: FLOOR + 40, s: 1.12, face: -1, arms: shot ? [0.3, 1.45] : idle(t, 2).arms, hold: shot ? cameraHold : null, holdSide: 1, mood: 'smug' };
      drawChar(c, f, t);
      const a2 = { ...AGENT(1), x: 360, y: FLOOR + 40, s: 1.12, face: 1, arms: [0.2, 1.05], hold: torchHold(1), holdSide: 1 }; drawChar(c, a2, t);
      flash(c, t - B('s9', 'death'), 0.7); flash(c, t - tFaked - 0.2, 0.4);
      tag(c, 'STAGED', 820, 560, t - tFaked, { size: 64, color: '#c7342a', bg: '#fbefe8', line: '#c7342a', rot: -0.06 });
    }, (c, t, k, L) => caption(c, 'FAKED', W / 2, 140, t - tFaked, 3, { size: 70 }), 0.05, 0.5);

    add(tSent, 's9 photo sent to ross', (c, t, k, L) => {
      cam(c, k, { x: 940, y: 550, z: 1.06 }, { x: 900, y: 530, z: 1.14 });
      rossRoom(c, t, { dark: 0.25 }); const look = t > tPhoto + 0.2; drawChar(c, sideChar(-1, ROSS, t, { mood: look ? 'worried' : 'neutral', arms: look ? [0.2, 0.9] : typing(t), lookY: look ? 4 : 0 }), t);
      sideDesk(c, t, -1, (cc, x, y, w, h) => { cc.fillStyle = '#e9e4da'; cc.fillRect(x, y, w, h); cc.fillStyle = '#2f3a4a'; cc.fillRect(x, y, w, 58); T(cc, 'NEW MESSAGE · 1 ATTACHMENT', x + 24, y + 30, '28px "Lilita One"', '#f6efdd', 'left');
        const a = ap(t, tPhoto - 0.3, 0.4); if (a <= 0) return; cc.save(); cc.translate(x + w / 2, y + 236); cc.rotate(-0.04); cc.scale(0.6 + 0.4 * a, 0.6 + 0.4 * a); cc.globalAlpha = a;
        rr(cc, -170, -150, 340, 300, 6); fillStroke(cc, '#fbf7ec', INK, 3); cc.fillStyle = '#8a7a5a'; cc.fillRect(-150, -130, 300, 220); cc.save(); cc.beginPath(); cc.rect(-150, -130, 300, 220); cc.clip(); cc.filter = 'blur(3px)'; cc.scale(0.5, 0.5); lying(cc, -40, 100, t); cc.restore(); cc.filter = 'none';
        T(cc, 'PROOF?', 0, 122, '700 34px "Caveat"', INK); cc.restore(); tag(cc, 'STAGED', x + w / 2 + 150, y + 120, t - tPhoto - 0.6, { size: 34, color: '#c7342a', bg: '#fbefe8', line: '#c7342a', rot: 0.1 }); });
    }, null, 0.05, 0.5);
  }

  // ===== s10: Force's secrets, Bridges drains the site =====
  { const t0 = B('s10', 0) - 0.1, tHe = B('s10', 'he') - 0.15, tSell = B('s10', 'sell'), tAnd = B('s10', 'and') - 0.15, tStash = B('s10', 'stashed'), tA = B('s10', 'a') - 0.15, tShaun = B('s10', 'shaun'), tQ = B('s10', 'quietly') - 0.15, tDrain = B('s10', 'drained'), tBtc = nth('s10', 'bitcoin', 2);
    const glass = (c, t, L) => { // glass partition with his bosses walking past behind it
      rr(c, 80, 150, 760, 520, 4); fillStroke(c, 'rgba(200,225,240,.35)', INK, 4); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 6; c.beginPath(); c.moveTo(140, 600); c.lineTo(300, 200); c.moveTo(220, 620); c.lineTo(380, 220); c.stroke();
      c.save(); c.beginPath(); c.rect(80, 150, 760, 520); c.clip();
      [[0.9, 1, 2.0], [0, 3, 2.6]].forEach(([d, i, dur], j) => { const w = walkTo(L, d, dur, -120, 260 + j * 300); drawChar(c, { ...AGENT(i), name: 'Boss' + j, x: w.x, y: 700, s: 0.78, walk: w.walk, face: w.moving ? 1 : (j ? -1 : 1), talk: w.done && Math.sin(t * 0.9 + j) > 0 }, t); });
      c.restore(); };
    add(t0, 's10 behind his bosses backs', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.02 }, { x: 1000, y: 530, z: 1.08 });
      fedOffice(c, t, { board: false }); glass(c, t, L);
      const look = Math.sin(t * 1.5) > 0.2; drawChar(c, { ...FORCE, x: 1260, y: FLOOR + 110, s: 1.3, face: look ? -1 : 0, lookX: look ? -6 : 4, mood: 'worried', arms: look ? [0.1, 0.1] : typeFront(t) }, t);
      deskFront(c, 1260, 840, { w: 900, col: '#5a4a3a', items: cc => { laptopBack(cc, 1500, 866); mug(cc, 1020, 872); } });
    }, (c, t, k, L) => caption(c, 'SECRETS OF HIS OWN', 1260, 140, t - B('s10', 'secrets'), 3.4, { size: 62 }), 0.05, 0.5);

    add(tHe, 's10 selling inside info', (c, t, k, L) => {
      bg(c, '#1d2433'); cam(c, k, { x: 960, y: 545, z: 1.0 }, { x: 960, y: 535, z: 1.05 });
      chatWin(c, 260, 90, 1400, 900, 'PRIVATE MESSAGE  →  Dread Pirate Roberts', [
        { at: tSell - tHe - 0.5, me: true, type: true, text: 'I have inside information', cps: 26, w: 760 },
        { at: tSell - tHe + 0.6, me: true, type: true, text: 'about the investigation.', cps: 26, w: 760 }], L, { icon: (cc, x, y) => onion(cc, x, y, 0.3) });
      const fa = clamp((t - B('s10', 'investigation') + 0.1) / 0.4); if (fa > 0) { c.save(); c.translate(780, 720); c.rotate(-0.05); c.scale(pop(fa), pop(fa));
        rr(c, -230, -130, 460, 260, 10); fillStroke(c, '#d8b67a', INK, 4); rr(c, -230, -160, 170, 40, 8); fillStroke(c, '#c9a46a', INK, 3); T(c, 'CASE FILE', 0, -40, '56px "Lilita One"', '#5a3e1c'); T(c, 'SILK ROAD INVESTIGATION', 0, 30, '900 26px "Nunito"', '#5a3e1c'); c.restore();
        tag(c, 'FOR SALE', 1180, 740, t - B('s10', 'investigation') - 0.4, { size: 60, bg: '#f4c542', rot: 0.08 }); }
      cursor(c, 1500 + Math.sin(t * 1.3) * 30, 880 + Math.cos(t) * 20, 1.1);
    }, null, 0.04, 0.5);

    add(tAnd, 's10 stashing bitcoin', (c, t, k, L) => {
      cam(c, k, { x: 1060, y: 540, z: 1.06 }, { x: 1100, y: 540, z: 1.12 });
      fedOffice(c, t, { board: false }); glass(c, t, L + 6);
      const grab = Math.sin(t * 5) * 0.15; const f = { ...FORCE, x: 1080, y: FLOOR + 110, s: 1.3, face: 0, lookX: 8, mood: 'smug', arms: [0.12, 0.7 + grab] }; drawChar(c, f, t);
      const fl = clamp((t - tStash) / 3.2), bump = t > tStash ? Math.max(0, 1 - ((t - tStash) % 0.45) / 0.3) * (fl < 1 ? 1 : 0) : 0;
      deskFront(c, 1080, 840, { w: 1300, col: '#5a4a3a', items: cc => { laptopBack(cc, 1350, 866, { glow: 'rgba(255,200,90,.35)' }); mug(cc, 760, 872); } });
      wallet(c, 1640, 830, 1.0, 'HIS OWN WALLET', bump);
      if (fl > 0 && fl < 1) for (let i = 0; i < 8; i++) { const q = (fl * 4 + i / 8) % 1; const [px, py] = arcPt([1350, 700], [1640, 810], q, 110); btc(c, px, py, 30); }
    }, (c, t, k, L) => caption(c, 'FOR HIMSELF', 1080, 140, t - B('s10', 'himself') + 0.1, 3, { size: 66 }), 0.05, 0);

    const adminScr = (cc, x, y, w, h, t) => { chrome(cc, x, y, w, 'http://silkroad…onion / admin'); cc.fillStyle = '#efe6cf'; cc.fillRect(x, y + 46, w, h - 46); srHeader(cc, x, y + 46, w, 56);
      rr(cc, x + w - 230, y + 58, 200, 34, 17); fillStroke(cc, '#c7342a', INK, 2); T(cc, 'ADMIN PANEL', x + w - 130, y + 75, '900 18px "Nunito"', '#fff');
      const dr = clamp((t - tDrain + 0.3) / Math.max(1, tBtc - tDrain + 0.6)); T(cc, 'SITE BALANCE', x + 40, y + 150, '30px "Lilita One"', '#6b5a3a', 'left');
      T(cc, '₿ ' + Math.round(lerp(26000, 6000, dr)).toLocaleString('en-US'), x + 40, y + 210, '60px "Lilita One"', '#2f6b3a', 'left');
      T(cc, 'TRANSFER OUT', x + 40, y + 290, '30px "Lilita One"', '#6b5a3a', 'left'); rr(cc, x + 40, y + 320, w - 80, 40, 20); fillStroke(cc, '#d9cfb8', INK, 2.5); if (dr > 0) { rr(cc, x + 40, y + 320, (w - 80) * dr, 40, 20); fillStroke(cc, '#c7342a', INK, 2.5); }
      T(cc, '₿ ' + Math.round(20000 * dr).toLocaleString('en-US'), x + w / 2, y + 341, '900 24px "Nunito"', dr > 0.5 ? '#fff' : INK); };
    add(tA, 's10 bridges', (c, t, k, L) => {
      cam(c, k, { x: 940, y: 560, z: 1.04 }, { x: 900, y: 540, z: 1.1 });
      fedOffice(c, t, { board: false, lamps: [[300, 40]] }); drawChar(c, sideChar(-1, BRIDGES, t, { mood: 'neutral' }), t); sideDesk(c, t, -1, adminScr);
    }, (c, t, k, L) => fadeNC(c, 'SHAUN BRIDGES', 'Secret Service agent', t, tShaun - 0.2, 4.4), 0.05, 0.5);
    add(tQ, 's10 draining', (c, t, k, L) => {
      cam(c, k, { x: 880, y: 520, z: 1.12 }, { x: 900, y: 500, z: 1.2 });
      fedOffice(c, t, { board: false, lamps: [[300, 40]] }); drawChar(c, sideChar(-1, BRIDGES, t, { mood: 'smug', arms: [0.3, 1.2 + Math.sin(t * 2) * 0.05] }), t); sideDesk(c, t, -1, adminScr);
      const dr = clamp((t - tDrain + 0.3) / Math.max(1, tBtc - tDrain + 0.6)); sack(c, 1200, TT, 1.1, dr);
      if (dr > 0 && dr < 1) for (let i = 0; i < 7; i++) { const q = (t * 0.9 + i / 7) % 1; const [px, py] = arcPt([1000, 560], [1200, 680], q, 140); btc(c, px, py, 26); }
    }, (c, t, k, L) => caption(c, '~20,000 BITCOIN', 760, 110, t - tBtc + 0.3, 4, { size: 70 }), 0.05, 0);
  }

  // ===== s11: both agents in prison =====
  { const t0 = B('s11', 0) - 0.1, tPri = B('s11', 'prison'), tPol = B('s11', 'police'), tRob = B('s11', 'robbing');
    add(t0, 's11 agents in prison', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 560, z: 1.05 });
      [[0, FORCE, 480], [1, BRIDGES, 1440]].forEach(([i, who, px]) => {
        c.save(); c.beginPath(); c.rect(i ? 960 : -400, -400, 1360, H + 800); c.clip(); c.translate(px - 970, 0); cell(c, t); c.translate(970 - px, 0);
        drawChar(c, { ...who, x: px, y: 1010, s: 1.4, face: i ? -1 : 1, mood: 'sad', arms: idle(t, i + 7).arms, lookY: 4 }, t);
        // the barred door slides shut on "prison"; the bars leave a gap at his face
        const close = easeInOut(clamp((t - B('s11', 'prison') + 0.4 - i * 0.3) / 0.8)), off = (1 - close) * (i ? 520 : -520);
        c.save(); c.translate(off, 0); [-330, -230, -130, 130, 230, 330].forEach(dx => { const x = px + dx; rr(c, x - 10, 60, 20, 1000, 8); fillStroke(c, '#3a4046', INK, 3); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x - 5, 66, 4, 990); });
        [110, 1000].forEach(y => { rr(c, px - 360, y - 14, 720, 28, 5); fillStroke(c, '#30363c', INK, 3); }); c.restore();
        c.restore(); });
      rr(c, 946, -400, 28, H + 800, 2); fillStroke(c, '#262b30', INK, 3);
    }, (c, t, k, L) => { caption(c, 'COPS', W / 2, 360, t - tPol + 0.1, 9, { size: 76, fill: '#f6efdd' }); caption(c, 'ROBBING THE DRUG LORD', W / 2, 450, t - tRob, 9, { size: 70 }); }, 0.06, 0.5);
  }

  // ===== s12-s13: not by breaking Tor; the forum posts =====
  { const t0 = B('s12', 0) - 0.1, tBreak = B('s12', 'breaking'), tFound = nth('s12', 'they', 2) - 0.15, tForum = B('s12', 'forum');
    add(t0, 's12 how did they find him', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.02 }, { x: 1020, y: 520, z: 1.08 });
      fedOffice(c, t, { board: false, lamps: [[700, 40]] });
      // a wall screen: Tor, unbroken
      monitor(c, 1040, 150, 760, 440, ([x, y, w, h]) => { c.fillStyle = '#141a2a'; c.fillRect(x, y, w, h);
        if (t < tFound) { onion(c, x + w / 2 - 120, y + 210, 1.3, Math.sin(t) * 0.05); T(c, 'TOR', x + w / 2 - 120, y + 380, '48px "Lilita One"', '#d9c8f0');
          const hm = clamp((t - tBreak + 0.6) / 0.6); c.save(); c.translate(x + w / 2 + 170, y + 190); c.rotate(-0.6 + Math.sin(clamp(hm) * Math.PI * 2) * 0.4); rr(c, -10, -10, 20, 150, 6); fillStroke(c, '#8a5a34', INK, 3); rr(c, -50, -40, 100, 46, 8); fillStroke(c, '#9aa1a8', INK, 3); c.restore();
          if (t > tBreak + 0.2) cross(c, x + w / 2 + 170, y + 240, 1.3); }
        else { c.fillStyle = '#dfe6f2'; c.fillRect(x, y, w, h); c.fillStyle = '#3a5a8a'; c.fillRect(x, y, w, 60); T(c, 'BITCOIN FORUM', x + 24, y + 32, '32px "Lilita One"', '#fff', 'left');
          for (let i = 0; i < 5; i++) { rr(c, x + 20, y + 80 + i * 70, w - 40, 58, 6); fillStroke(c, i === 2 ? '#ffe56a' : '#f4f1e8', INK, 2); T(c, ['Mining hardware?', 'Exchange rates today', 'Anonymous market?', 'New wallet release', 'Help: lost coins'][i], x + 40, y + 110 + i * 70, '900 26px "Nunito"', '#1d3a7a', 'left'); } } });
      const ag = AGENT(0), ag2 = AGENT(2), scr = t > tBreak + 0.3 && t < tFound, id = idle(t, 3);
      drawChar(c, { ...ag, x: 380, y: FLOOR + 150, s: 1.38, face: 1, mood: t > tFound ? 'shock' : 'worried', arms: scr ? [0.1, 2.9] : id.arms }, t);
      drawChar(c, { ...ag2, x: 760, y: FLOOR + 150, s: 1.38, face: 1, mood: t > tFound + 0.3 ? 'smug' : 'neutral', arms: t > tFound - 0.4 && t < tFound + 0.6 ? [0.1, 1.5] : idle(t, 9).arms }, t);
    }, (c, t, k, L) => { caption(c, 'NOT BY BREAKING TOR', 1420, 770, t - tBreak + 0.3, Math.max(0.5, tFound - tBreak - 0.2), { size: 56 }); caption(c, 'AN OLD FORUM POST', 1420, 770, t - tForum + 0.3, 3, { size: 56 }); }, 0.05, 0.5);

    const forumFrame = (c, L, url) => { bg(c, '#263042'); const x = 140, y = 60, w = 1640, h = 960; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 12, y + 16, w, h, 16); c.fill(); rr(c, x, y, w, h, 16); fillStroke(c, '#dfe3ea', INK, 5);
      c.save(); rr(c, x + 6, y + 6, w - 12, h - 12, 12); c.clip(); chrome(c, x + 6, y + 6, w - 12, url, { onion: false }); c.fillStyle = '#e8ecf4'; c.fillRect(x, y + 52, w, h); c.fillStyle = '#3a5a8a'; c.fillRect(x, y + 52, w, 84); T(c, 'BITCOIN FORUM', x + 40, y + 96, '48px "Lilita One"', '#fff', 'left'); T(c, 'Discussion › Marketplace', x + w - 40, y + 96, '800 24px "Nunito"', '#dfe6f2', 'right'); return [x, y, w, h]; };
    const t13 = B('s13', 0) - 0.1, tAdv = B('s13', 'advertised'), tMonths = B('s13', 'months') - 0.15, tUser = B('s13', 'username'), tJob = B('s13', 'job'), tEmail = B('s13', 'email'), tR = B('s13', 'ross') - 0.15, tGmail = B('s13', 'gmail');
    add(t13, 's13 altoid advertises', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 540, z: 1.06 });
      const [x, y, w] = forumFrame(c, L, 'bitcoinforum.example / marketplace');
      forumPost(c, x + 60, y + 180, w - 120, 280, { user: 'someone', subject: 'Re: buying things with bitcoin?', date: 'Posted 2011', lines: ['Does anyone know a shop that takes bitcoin?', 'Would love to spend mine on something.'] });
      const a = ap(t, tAdv - 0.5, 0.5); c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 40);
      forumPost(c, x + 60, y + 500, w - 120, 330, { user: 'altoid', subject: 'Re: an anonymous market?', date: 'Posted 2011', hlUser: ap(t, tAdv + 0.6), hlLine: 0, hl: ap(t, tAdv), lines: ['Has anyone seen Silk Road yet?', 'It is like an anonymous online shop.', 'You reach it through Tor.'] }); c.restore();
      c.restore(); cursor(c, 1320 + Math.sin(t * 0.9) * 40, 920 - ap(t, tAdv) * 120, 1.1);
    }, (c, t, k, L) => dateTag(c, '2011 · A BITCOIN FORUM', L - 0.3), 0.04, 0.5);
    add(tMonths, 's13 the job advert', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 600, z: 1.08 });
      const [x, y, w] = forumFrame(c, L, 'bitcoinforum.example / jobs');
      T(c, 'MONTHS LATER', x + 60, y + 180, '40px "Lilita One"', '#c7342a', 'left');
      forumPost(c, x + 60, y + 220, w - 120, 520, { user: 'altoid', subject: 'IT pro wanted for a bitcoin startup', date: 'Posted 2011', hlUser: ap(t, tUser - 0.1), hlLine: 4, hl: ap(t, tEmail - 0.1),
        lines: ['Looking for an expert programmer', 'to join a new venture in the bitcoin world.', 'Good pay, interesting work.', 'If interested, reply by email to:', 'rossulbricht at gmail dot com'] });
      tag(c, 'SAME USERNAME', x + w - 300, y + 300, t - tUser - 0.3, { size: 40, bg: '#ffe56a', rot: -0.05 });
      c.restore(); cursor(c, lerp(1500, 900, ap(t, tEmail - 0.4, 0.8)), lerp(980, 900, ap(t, tEmail - 0.4, 0.8)), 1.1);
    }, null, 0.04, 0);
    add(tR, 's13 the email', (c, t, k, L) => {
      bg(c, '#e8ecf4'); cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 });
      c.strokeStyle = 'rgba(58,90,138,.15)'; c.lineWidth = 2; for (let y = 60; y < H; y += 70) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      T(c, 'reply by email to:', W / 2, 360, '800 54px "Nunito"', '#6b7280');
      const hl = ap(t, tR + 0.1, 0.5); c.save(); c.globalAlpha = hl; rr(c, 230, 470, 1460 * hl, 140, 16); c.fillStyle = '#ffe56a'; c.fill(); c.restore();
      T(c, 'rossulbricht at gmail dot com', W / 2, 540, '900 92px "Nunito"', '#1d3a7a');
      // red marker circle drawn round his name
      const ck = clamp((t - tR - 0.2) / 0.8); if (ck > 0) { c.save(); c.strokeStyle = '#c7342a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.ellipse(700, 540, 480, 120, -0.03, -Math.PI * 0.9, -Math.PI * 0.9 + Math.PI * 2.1 * ck); c.stroke(); c.restore(); }
      tag(c, 'HIS REAL NAME', 700, 760, t - tGmail, { size: 58, bg: '#c7342a', color: '#fff', rot: -0.04 });
    }, null, 0.03, 0.4);
  }

  // ===== s14: Gary Alford's search =====
  { const t0 = B('s14', 0) - 0.1, tGary = B('s14', 'gary'), tFound = B('s14', 'found') - 0.15, tPost = B('s14', 'post'), tSearch = B('s14', 'searching'), tSimply = B('s14', 'simply');
    const alfRoom = (c, t) => room(c, t, { wall: '#3b4a66', wall2: '#2c3850', wainscot: 640, floor: '#3a3a44', tiles: true, items: cc => {
      windowFrame(cc, 90, 150, 300, 280, t, { night: true, city: true, sky0: '#0f1630', sky1: '#2c3866', cityCol: 'rgba(22,30,58,.96)', seed: 11 }); frameArt(cc, 1620, 170, 160, 160, 'seal'); cabinet(cc, 1720, 640, 120, 260); wallClock(cc, 520, 200, 50, t, 11);
      rr(cc, 1560, 380, 220, 50, 4); fillStroke(cc, '#d8cdb6', INK, 2.5); T(cc, 'TAX INVESTIGATIONS', 1670, 405, '900 18px "Nunito"', INK); } });
    const search = (cc, x, y, w, h, t) => { cc.fillStyle = '#fbfcfd'; cc.fillRect(x, y, w, h); T(cc, 'SEARCH', x + w / 2, y + 60, '50px "Lilita One"', '#3a7bd5');
      rr(cc, x + 50, y + 100, w - 100, 54, 27); fillStroke(cc, '#ffffff', INK, 3); T(cc, typed('silk road .onion', t, t0 + 0.6, 9) + (Math.floor(t * 2.5) % 2 ? '|' : ''), x + 80, y + 128, '900 28px "Nunito"', INK, 'left');
      const r = ap(t, tSearch - 1.4); if (r <= 0) return; cc.save(); cc.globalAlpha = r;
      [['Silk Road (trade route) - history', '#1d3a7a', 0], ['Re: an anonymous market? - Bitcoin Forum', '#1d3a7a', 1], ['Silk Road spices and textiles', '#1d3a7a', 0]].forEach(([s, col, hot], i) => { const yy = y + 196 + i * 72;
        if (hot && t > tPost - 0.2) { rr(cc, x + 34, yy - 26, w - 68, 64, 8); cc.fillStyle = 'rgba(255,229,106,' + ap(t, tPost - 0.2) + ')'; cc.fill(); }
        T(cc, s, x + 50, yy, '900 24px "Nunito"', col, 'left'); T(cc, hot ? 'altoid · 2011 · "Has anyone seen Silk Road yet?"' : 'www.example-history.org', x + 50, yy + 26, '800 18px "Nunito"', '#3a8a4a', 'left'); }); cc.restore(); };
    add(t0, 's14 alford searching', (c, t, k, L) => {
      cam(c, k, { x: 980, y: 560, z: 1.04 }, { x: 1020, y: 540, z: 1.1 });
      alfRoom(c, t); drawChar(c, sideChar(1, ALFORD, t, { mood: 'neutral', arms: typing(t, 20) }), t); sideDesk(c, t, 1, search);
      deskLamp(c, 1560, TT);
    }, (c, t, k, L) => { dateTag(c, '2013', L - 0.3); fadeNC(c, 'GARY ALFORD', 'IRS tax investigator', t, tGary - 0.2, 4.2); }, 0.05, 0.5);
    add(tFound, 's14 found it', (c, t, k, L) => {
      cam(c, k, { x: 1020, y: 530, z: 1.1 }, { x: 1000, y: 500, z: 1.18 });
      alfRoom(c, t); const back = ap(t, tSimply - 0.2, 0.5);
      const al = sideChar(1, ALFORD, t, { x: SD(1).px - back * 40, mood: back > 0.2 ? 'shock' : 'neutral', arms: back > 0.2 ? [0.15, 0.35] : typing(t, 20), tilt: -0.08 * back });
      drawChar(c, al, t); sideDesk(c, t, 1, search); deskLamp(c, 1560, TT);
    }, (c, t, k, L) => caption(c, 'FOUND IT', 1180, 120, t - tPost, 3.5, { size: 70 }), 0.05, 0);
  }

  // ===== s15: the secret chat, the library =====
  { const t0 = B('s15', 0) - 0.1, tChat = B('s15', 'chat'), tAnd = B('s15', 'and') - 0.15, tAsk = B('s15', 'asked'), tMom = B('s15', 'moment') - 0.35, tLog = B('s15', 'logged'), tMoved = B('s15', 'moved');
    add(t0, 's15 agents in the van', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 560, z: 1.04 }, { x: 960, y: 540, z: 1.1 });
      vanInside(c, t);
      const a0 = { ...AGENT(0), x: 760, y: FLOOR + 110, s: 1.25, face: 0, lookX: 8, arms: typeFront(t), mood: t > tChat ? 'smug' : 'neutral' }; drawChar(c, a0, t);
      const a2 = { ...AGENT(2), x: 1220, y: FLOOR + 110, s: 1.25, face: -1, lookY: 6, arms: idle(t, 4).arms, mood: 'neutral' }; drawChar(c, a2, t);
      deskFront(c, 960, 860, { w: 1100, col: '#4a4f58', items: cc => laptopBack(cc, 980, 886, { glow: 'rgba(120,255,170,.35)' }) });
    }, (c, t, k, L) => { caption(c, 'A SECRET CHAT', W / 2, 140, t - tChat, 3.5, { size: 66 }); }, 0.05, 0.5);
    add(tAnd, 's15 can you check', (c, t, k, L) => {
      bg(c, '#18202a'); cam(c, k, { x: 960, y: 545, z: 1.0 }, { x: 960, y: 535, z: 1.05 });
      chatWin(c, 260, 90, 1400, 900, 'SECRET CHAT  ·  Dread Pirate Roberts', [
        { at: tAsk - tAnd - 0.2, me: true, type: true, text: 'Can you take a look at', cps: 22, w: 900 },
        { at: tAsk - tAnd + 1.0, me: true, type: true, text: 'a problem on the site?', cps: 22, w: 900 }], L, { icon: (cc, x, y) => crown(cc, x, y, 0.38), head: '#3a2a4a', fs: 50, gap: 150 });
      const hd = ap(t, tAnd + 0.2); c.save(); c.globalAlpha = hd; drawChar(c, { ...AGENT(0), x: 560, y: 1060, s: 1.5, face: 1, arms: typing(t), qaSkip: false }, t); c.restore();
      const on = ap(t, B('s15', 'site') + 0.3); if (on > 0) { c.save(); c.globalAlpha = on; c.beginPath(); c.arc(900, 880, 18, 0, 7); fillStroke(c, '#3fae5e', INK, 3); T(c, 'Dread Pirate Roberts is online', 932, 881, '900 40px "Nunito"', '#3a3f4a', 'left'); c.restore(); }
    }, null, 0.04, 0.5);
    add(tMom, 's15 library logs in', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 560, z: 1.02 }, { x: 960, y: 540, z: 1.08 });
      library(c, t);
      const ross = { ...ROSS, x: 960, y: FLOOR + 110, s: 1.25, face: 0, lookX: 9, lookY: 6, arms: typeFront(t), mood: 'neutral', glow: { color: 'rgba(130,210,255,.45)', side: 1 } }; drawChar(c, ross, t);
      [[0, -260, 560, 1], [2, 2180, 1360, -1]].forEach(([i, x0, x1, f], j) => { const w = walkTo(t - tMoved, j * 0.15, 1.6, x0, x1); if (t < tMoved - 0.2) return; drawChar(c, { ...AGENT(i), x: w.x, y: FLOOR + 90, s: 1.2, walk: w.walk ? w.walk * 1.4 : 0, face: w.moving ? w.face : f, mood: 'angry', arms: w.done ? [0.2, 1.3] : undefined }, t); });
      deskFront(c, 960, 840, { w: 1100, col: '#8a5a34', items: cc => { laptopBack(cc, 1200, 866); [[640, 870], [700, 860]].forEach(([x, y], i) => { rr(cc, x - 60, y - 20 - i * 18, 120, 20, 3); fillStroke(cc, ['#2f4f6b', '#8c3b2e'][i], INK, 2.5); }); } });
      tag(c, 'LOGGED IN', 1200, 600, t - tLog - 0.2, { size: 40, bg: '#3fae5e', color: '#fff', rot: 0.05 });
    }, (c, t, k, L) => dateTag(c, '1 OCTOBER 2013 · SAN FRANCISCO', L - 0.3), 0.05, 0.5);
  }

  // ===== s16: the sentence, the Wall of Kings, "it was a title" =====
  { const t0 = B('s16', 0) - 0.1, tLife = B('s16', 'life'), tForty = B('s16', 'forty'), tThe = B('s16', 'the') - 0.15, tKing = B('s16', 'king'), tFallen = B('s16', 'fallen'), tRem = B('s16', 'remember'), tDread = nth('s16', 'the', 2) - 0.15, tTitle = B('s16', 'title'), tNever = B('s16', 'never');
    add(t0, 's16 sentence', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 560, z: 1.0 }, { x: 900, y: 560, z: 1.06 });
      courtroom(c, t); judge(c, t, L, [tLife - t0, tForty - t0 + 0.1]);
      drawChar(c, { ...ROSS, x: 330, y: FLOOR + 140, s: 1.3, face: 1, mood: t > tLife + 0.2 ? 'sad' : 'worried', arms: [0.08, 0.08] }, t);
      rr(c, 120, 820, 520, 30, 4); fillStroke(c, '#5a3d29', INK, 3.5); rr(c, 140, 850, 480, 300, 4); fillStroke(c, '#6b4a32', INK, 3.5);
    }, (c, t, k, L) => { caption(c, '2 LIFE SENTENCES', 1480, 150, t - tLife, 9, { size: 70 }); caption(c, '+ 40 YEARS', 1480, 235, t - tForty, 9, { size: 70, fill: '#ff8a7a' }); }, 0.05, 0.5);
    const crownAt = (t) => { const f = clamp((t - tNever) / Math.max(1, tTitle - tNever + 0.3)); const a = [420, 236], b = [780, 236]; return f <= 0 ? a : arcPt(a, b, easeInOut(f), 120); };
    add(tThe, 's16 first king fallen', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 860, y: 520, z: 1.06 });
      wallOfKings(c, t, L, { upTo: 1, pinAt: { 0: tKing - tThe - 0.2 }, fates: { 0: clamp((t - tFallen) / 1) } });
      const ca = clamp((t - tKing) / 0.4); if (ca > 0) { c.save(); c.globalAlpha = ca; crown(c, 420, 236 - (1 - easeOut(ca)) * 40, 0.85, -0.05, 0.6); c.restore(); }
    }, (c, t, k, L) => caption(c, 'THE FIRST KING HAD FALLEN', W / 2, 1000, t - tThe - 0.2, 4, { size: 58 }), 0.04, 0.5);
    add(tDread, 's16 it was a title', (c, t, k, L) => {
      cam(c, k, { x: 860, y: 520, z: 1.06 }, { x: 680, y: 450, z: 1.16 });
      wallOfKings(c, t, L, { upTo: 1, fates: { 0: 1 }, nextBlank: true });
      const [cx, cy] = crownAt(t), gl = 0.6 + 0.4 * clamp((t - tTitle) / 0.4); crown(c, cx, cy, 0.85 + 0.1 * clamp((t - tTitle) / 1), lerp(-0.05, 0.05, clamp((t - tTitle) / 1.2)), gl);
    }, (c, t, k, L) => caption(c, 'A TITLE', W / 2, 1000, t - tTitle, 4, { size: 76 }), 0.04, 0);
  }
}
