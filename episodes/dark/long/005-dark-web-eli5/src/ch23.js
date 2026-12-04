// 005 chapters two ("So what's down those alleys?", beats 25-35) and three ("How do you pay?", beats 36-51).
// Markets, reviews, escrow (playground swap), the town-hall notebook (bitcoin ledger), James Zhong's popcorn tin,
// mixers (the cloakroom) and the Bitcoin Fog sentencing. Every cue comes from the narration (B / nth / end).
import { W, H, INK, YEL, RED, PAPER, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rr, fillStroke, shade, textOutlined } from '/prototypes/casefile2d/engine.js';
import { glowSpot } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, windowFrame, door, plant, bookshelf, tableSide, laptopSide, cabinet, frameArt, wallClock, courtroom } from '/prototypes/casefile2d/sets2.js';
import { bubble, calendarCard } from '/prototypes/casefile2d/sets3.js';
import { monitor } from '/prototypes/casefile2d/sets5.js';
import { suburbHouse, policeCar } from '/prototypes/casefile2d/sets6.js';
import { judge, cuffsHold, flash } from '/prototypes/casefile2d/sets7.js';
import { JONG, VENDOR, BUYER, GROWNUP, KID1, KID2, AGENT, AGENT2, COP, CROWD, T, bg, deskBg, walkTo, idle, btc, stamp, cross, tick, photo, onion, notebook, sweets, footballCard, parcel, popcornTin, chapterCard } from './common.js';

// ---------- small helpers ----------
const ap = (t, t0, d = 0.35) => easeOut(clamp((t - t0) / d));          // appear 0..1 from absolute time t0
const sm = (t, t0, d = 0.6) => easeInOut(clamp((t - t0) / d));
// hand centre of a drawChar arm (side -1 left arm, +1 right arm) at arm angle ang, in world coords
const hand = (ch, side, ang) => { const s = ch.s ?? 1, f = ch.face ?? 0, r = (f === 0 ? -side * ang : -f * ang) - side * 0.1; return [ch.x + (side * 38 - 76 * Math.sin(r)) * s, ch.y + (-160 + 76 * Math.cos(r)) * s]; };
// draw a character and return its hand positions
const P = (c, ch, t) => { drawChar(c, ch, t); const a = ch.arms || [0.06, 0.06]; return { l: hand(ch, -1, a[0]), r: hand(ch, 1, a[1]) }; };
const fc = (id, f) => (id.face === undefined ? f : id.face);
const arc = (a, b, k, hgt = 160) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(Math.PI * k) * hgt];
function star(c, x, y, r, fill = '#f4c542', lw = 3) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); fillStroke(c, fill, INK, lw); }
const stars = (c, x, y, r, n, gap = 2.3, k = 5) => { for (let i = 0; i < n; i++) star(c, x + i * r * gap, y, r * (i < k ? 1 : 0.9), i < k ? '#f4c542' : '#d9d2c0', Math.max(1.5, r / 7)); };
// typed text: shows chars of s from t0 at cps chars/s
const typed = (s, t, t0, cps = 28) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
function cursor(c, x, y, s = 1, down = 0) { c.save(); c.translate(x, y); c.scale(s * (1 - down * 0.12), s * (1 - down * 0.12)); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.lineTo(12, 35); c.lineTo(22, 56); c.lineTo(30, 52); c.lineTo(20, 32); c.lineTo(36, 32); c.closePath(); fillStroke(c, '#fff', INK, 3.5); c.restore(); }

// ---------- product icons (market listings) ----------
function trainer(c, x, y, s = 1, col = '#d9483b') { c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -90, 18, 186, 26, 12); fillStroke(c, '#f6f3ea', INK, 4);
  c.beginPath(); c.moveTo(-86, 22); c.lineTo(-80, -30); c.quadraticCurveTo(-70, -44, -46, -42); c.lineTo(-6, -20); c.quadraticCurveTo(40, -6, 78, 0); c.quadraticCurveTo(96, 6, 94, 22); c.closePath(); fillStroke(c, col, INK, 4);
  c.strokeStyle = '#fff'; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-40 + i * 12, -34 + i * 6); c.lineTo(-30 + i * 12, -24 + i * 6); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-60, 6); c.quadraticCurveTo(0, 0, 50, 6); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-80 + i * 22, 38); c.lineTo(-72 + i * 22, 44); c.stroke(); } c.restore(); }
function pills(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s);
  rr(c, -46, -56, 92, 104, 12); fillStroke(c, '#e98a2a', INK, 4); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-36, -48, 14, 88);
  rr(c, -52, -78, 104, 28, 6); fillStroke(c, '#f6f3ea', INK, 4); rr(c, -36, -24, 72, 44, 4); fillStroke(c, '#fbf7ec', INK, 2.5);
  c.fillStyle = '#7a8090'; c.fillRect(-26, -14, 52, 5); c.fillRect(-26, -2, 40, 5);
  const cap = (px, py, a, c1, c2) => { c.save(); c.translate(px, py); c.rotate(a); rr(c, -26, -11, 52, 22, 11); fillStroke(c, c1, INK, 3); c.save(); c.beginPath(); c.rect(0, -12, 30, 24); c.clip(); rr(c, -26, -11, 52, 22, 11); fillStroke(c, c2, INK, 3); c.restore(); c.restore(); };
  cap(70, 30, -0.4, '#4a8ad5', '#fbf7ec'); cap(78, -10, 0.3, '#d5485a', '#f4c542'); c.beginPath(); c.arc(-70, 36, 13, 0, 7); fillStroke(c, '#fbf7ec', INK, 3); c.beginPath(); c.moveTo(-80, 36); c.lineTo(-60, 36); c.stroke(); c.restore(); }
function creditCard(c, x, y, s = 1, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -96, -56, 200, 124, 12); c.fill();
  rr(c, -100, -62, 200, 124, 12); const g = c.createLinearGradient(-100, -62, 100, 62); g.addColorStop(0, o.c1 || '#3a6fd0'); g.addColorStop(1, o.c2 || '#1d3a7a'); fillStroke(c, g, INK, 4);
  c.save(); rr(c, -98, -60, 196, 120, 11); c.clip(); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(70, -70, 80, 0, 7); c.fill(); c.restore();
  rr(c, -78, -30, 38, 28, 5); fillStroke(c, '#e6c25a', INK, 2.5); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-78, -16); c.lineTo(-40, -16); c.moveTo(-59, -30); c.lineTo(-59, -2); c.stroke();
  T(c, o.num || '4417  ••••  ••••  0921', -80, 22, '900 16px "Nunito"', '#eef2fa', 'left');
  if (o.name) T(c, o.name, -80, 46, '900 15px "Nunito"', '#eef2fa', 'left');
  if (o.bank) T(c, o.bank, 88, -40, '900 15px "Nunito"', '#eef2fa', 'right');
  c.beginPath(); c.arc(60, 40, 14, 0, 7); c.fillStyle = '#e0503a'; c.fill(); c.beginPath(); c.arc(78, 40, 14, 0, 7); c.fillStyle = 'rgba(244,197,66,.9)'; c.fill(); c.restore(); }
function passport(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -60, -78, 128, 168, 8); c.fill();
  rr(c, -66, -86, 132, 172, 8); fillStroke(c, '#7a2033', INK, 4); rr(c, -58, -78, 116, 156, 5); c.strokeStyle = 'rgba(230,194,90,.5)'; c.lineWidth = 2; c.stroke();
  T(c, 'PASSPORT', 0, -50, '20px "Lilita One"', '#e6c25a'); c.beginPath(); c.arc(0, 6, 30, 0, 7); c.strokeStyle = '#e6c25a'; c.lineWidth = 4; c.stroke();
  star(c, 0, 6, 16, '#e6c25a', 0); rr(c, -16, 52, 32, 18, 3); c.strokeStyle = '#e6c25a'; c.lineWidth = 2.5; c.stroke(); c.restore(); }
// passport opened on its photo page (o.who = character for the photo, o.name)
function passportOpen(c, x, y, s = 1, o = {}) { c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, -164, -96, 340, 206, 10); c.fill();
  rr(c, -172, -104, 344, 208, 10); fillStroke(c, '#7a2033', INK, 4); rr(c, -162, -94, 324, 188, 6); fillStroke(c, '#eef0e6', INK, 3);
  c.strokeStyle = 'rgba(80,120,160,.22)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-160, -80 + i * 20); c.bezierCurveTo(-60, -95 + i * 20, 60, -65 + i * 20, 160, -80 + i * 20); c.stroke(); }
  rr(c, -146, -70, 104, 128, 4); fillStroke(c, '#a9c6d6', INK, 3);
  c.save(); c.beginPath(); c.rect(-146, -70, 104, 128); c.clip(); c.translate(-94, 26); c.scale(0.62, 0.62); drawChar(c, { ...(o.who || BUYER), x: 0, y: 0, headOnly: true, qaSkip: true, mood: 'neutral', face: 0 }, 0); c.restore();
  T(c, 'PASSPORT', -20, -66, '18px "Lilita One"', '#7a2033', 'left'); T(c, 'NAME', -24, -30, '900 14px "Nunito"', '#6b7280', 'left');
  T(c, o.name || 'DAVE SMITH', -24, -6, '900 26px "Nunito"', INK, 'left'); T(c, 'NATIONALITY', -24, 24, '900 14px "Nunito"', '#6b7280', 'left'); T(c, 'YOURS', -24, 44, '900 20px "Nunito"', INK, 'left');
  c.fillStyle = 'rgba(40,40,60,.55)'; c.font = '14px "Special Elite"'; c.textAlign = 'left'; c.fillText('P<YOU<<SMITH<<DAVE<<<<<<<<<<<<<<', -150, 80); c.restore(); }
// tiny single-board computer (Zhong's hiding place)
function circuitBoard(c, x, y, s = 1, glow = 1) { c.save(); c.translate(x, y); c.scale(s, s);
  if (glow > 0) glowSpot(c, 0, 0, 150, `rgba(120,255,170,${0.5 * glow})`);
  rr(c, -70, -44, 140, 88, 8); fillStroke(c, '#2f8a4a', INK, 4); c.strokeStyle = 'rgba(240,220,120,.7)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-60, -30 + i * 12); c.lineTo(-10 + (i % 3) * 10, -30 + i * 12); c.lineTo(0 + (i % 3) * 10, -20 + i * 10); c.stroke(); }
  rr(c, 0, -26, 44, 44, 4); fillStroke(c, '#22252b', INK, 3); T(c, '₿', 22, -3, '26px "Lilita One"', '#f2a13a');
  for (let i = 0; i < 9; i++) { c.fillStyle = '#e6c25a'; c.fillRect(-62 + i * 14, 36, 8, 6); }
  c.beginPath(); c.arc(56, 30, 5, 0, 7); c.fillStyle = glow > 0.3 ? '#7dffa0' : '#3a5a40'; c.fill(); c.restore(); }
// a coat (thrown in the cloakroom pile)
function coat(c, x, y, s, col, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-26, -50); c.lineTo(26, -50); c.lineTo(58, -30); c.lineTo(66, 40); c.lineTo(44, 44); c.lineTo(40, 0); c.lineTo(40, 60); c.lineTo(-40, 60); c.lineTo(-40, 0); c.lineTo(-44, 44); c.lineTo(-66, 40); c.lineTo(-58, -30); c.closePath(); fillStroke(c, col, INK, 3.5);
  c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -50); c.lineTo(0, 60); c.moveTo(-16, -50); c.lineTo(0, -24); c.lineTo(16, -50); c.stroke(); c.fillStyle = INK; [-6, 14, 34].forEach(yy => { c.beginPath(); c.arc(6, yy, 3, 0, 7); c.fill(); }); c.restore(); }

// ---------- sets ----------
// night alley of shop doors. o.shops 0..1 neon signs light up, o.priv 0..1 the privacy door glows
function alley(c, t, o = {}) {
  const g = c.createLinearGradient(0, -400, 0, FLOOR); g.addColorStop(0, '#0b0c1f'); g.addColorStop(1, '#2c2048'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 30; i++) c.fillRect(hash(i) * 2600 - 340, hash(i + 9) * 260 - 380, 2.5, 2.5);
  // far skyline
  c.fillStyle = '#1a1734'; for (let i = 0; i < 14; i++) { const x = -360 + i * 190, h = 260 + hash(i * 3) * 220; c.fillRect(x, 120 - h * 0.3, 150, 900); }
  c.fillStyle = 'rgba(255,205,120,.35)'; for (let i = 0; i < 80; i++) { const x = -340 + hash(i * 5) * 2600, y = 60 + hash(i * 7) * 120; c.fillRect(x, y, 10, 14); }
  // facades
  const F = [[-380, 520, '#4a3346'], [140, 520, '#3c3a52'], [660, 600, '#4b3a34'], [1260, 520, '#35404f'], [1780, 520, '#4a3346']];
  F.forEach(([x, w, col], i) => { const top = -60 + (i % 2) * 70; c.fillStyle = col; c.fillRect(x, top, w, FLOOR - top); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x, top, w, FLOOR - top);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = top + 30, r = 0; y < FLOOR; y += 30, r++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); for (let xx = x + (r % 2) * 30; xx < x + w; xx += 60) { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + 30); c.stroke(); } }
    rr(c, x - 10, top - 18, w + 20, 26, 3); fillStroke(c, shade(col, 0.7), INK, 3);
    for (let k = 0; k < 2; k++) { const wx = x + 70 + k * (w - 240), lit = hash(i * 4 + k) > 0.4; rr(c, wx, top + 70, 100, 130, 3); fillStroke(c, lit ? '#f2c77a' : '#20263a', INK, 3); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(wx + 50, top + 70); c.lineTo(wx + 50, top + 200); c.stroke(); if (lit) glowSpot(c, wx + 50, top + 140, 120, 'rgba(255,200,120,.25)'); rr(c, wx - 8, top + 198, 116, 12, 2); fillStroke(c, shade(col, 1.3), INK, 2); } });
  // fire escape on the middle facade
  c.strokeStyle = '#15161c'; c.lineWidth = 5; for (let k = 0; k < 2; k++) { const y = 260 + k * 150; c.strokeRect(700, y, 200, 8); for (let x = 700; x <= 900; x += 25) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 50); c.stroke(); } c.beginPath(); c.moveTo(700, y - 50); c.lineTo(900, y - 50); c.stroke(); }
  // string lights
  c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.moveTo(-300, 300); c.quadraticCurveTo(480, 420, 1200, 300); c.quadraticCurveTo(1800, 400, 2300, 290); c.stroke();
  for (let i = 0; i < 30; i++) { const k = i / 29, x = lerp(-300, 2300, k); const y = k < 0.58 ? 300 + Math.sin(k / 0.58 * Math.PI) * 60 : 300 + Math.sin((k - 0.58) / 0.42 * Math.PI) * 50; const on = 0.6 + 0.4 * Math.sin(t * 2 + i); c.fillStyle = ['#ffd27a', '#ff7aa8', '#8ad0ff'][i % 3]; c.globalAlpha = on; c.beginPath(); c.arc(x, y + 8, 7, 0, 7); c.fill(); c.globalAlpha = 1; }
  // doors: [x, door colour, awning colours, sign]
  const D = [[260, '#4a5a7a', ['#7d6ab8', '#efe6d2'], 'lock'], [760, '#7a3a2a', ['#d9483b', '#efe6d2'], 'pill'], [1220, '#2f5a4a', ['#3fae7e', '#efe6d2'], 'card'], [1660, '#5a2f4a', ['#e0a03a', '#efe6d2'], 'pass']];
  D.forEach(([x, col, aw, sign], i) => { const lit = i === 0 ? clamp(o.priv ?? 1) : clamp(((o.shops ?? 1) - (i - 1) * 0.18) / 0.4);
    rr(c, x - 90, FLOOR - 290, 180, 290, 4); fillStroke(c, '#1a1620', INK, 4);
    rr(c, x - 74, FLOOR - 276, 148, 276, 3); fillStroke(c, col, INK, 3); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; rr(c, x - 58, FLOOR - 256, 116, 90, 3); c.stroke(); rr(c, x - 58, FLOOR - 150, 116, 130, 3); c.stroke();
    rr(c, x - 44, FLOOR - 246, 88, 66, 3); fillStroke(c, lit > 0 ? `rgba(255,${200 + 30 * lit | 0},140,${0.4 + 0.5 * lit})` : '#2a2638', INK, 3);
    c.beginPath(); c.arc(x + 52, FLOOR - 130, 7, 0, 7); fillStroke(c, '#d4b45a', INK, 2);
    // striped awning
    for (let s = 0; s < 6; s++) { c.beginPath(); c.moveTo(x - 120 + s * 40, FLOOR - 320); c.lineTo(x - 80 + s * 40, FLOOR - 320); c.lineTo(x - 86 + s * 42, FLOOR - 288); c.lineTo(x - 128 + s * 42, FLOOR - 288); c.closePath(); fillStroke(c, aw[s % 2], INK, 2.5); }
    rr(c, x - 124, FLOOR - 330, 248, 14, 4); fillStroke(c, shade(aw[0], 0.7), INK, 3);
    // neon sign above
    const sy = FLOOR - 400; rr(c, x - 70, sy - 46, 140, 92, 12); fillStroke(c, '#17141f', INK, 4);
    if (lit > 0) glowSpot(c, x, sy, 170, i === 0 ? 'rgba(170,140,255,.5)' : ['', 'rgba(255,90,120,.55)', 'rgba(90,255,170,.5)', 'rgba(255,190,80,.55)'][i], lit);
    c.save(); c.globalAlpha = 0.25 + 0.75 * lit; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = i === 0 ? '#c9b8ff' : ['', '#ff7a9a', '#7dffc0', '#ffd27a'][i];
    if (sign === 'lock') { rr(c, x - 22, sy - 6, 44, 34, 5); c.stroke(); c.beginPath(); c.arc(x, sy - 6, 15, Math.PI, 0); c.stroke(); }
    if (sign === 'pill') { c.save(); c.translate(x, sy); c.rotate(-0.5); rr(c, -36, -14, 72, 28, 14); c.stroke(); c.beginPath(); c.moveTo(0, -14); c.lineTo(0, 14); c.stroke(); c.restore(); }
    if (sign === 'card') { rr(c, x - 38, sy - 24, 76, 48, 6); c.stroke(); c.beginPath(); c.moveTo(x - 38, sy - 8); c.lineTo(x + 38, sy - 8); c.stroke(); }
    if (sign === 'pass') { rr(c, x - 24, sy - 32, 48, 64, 5); c.stroke(); c.beginPath(); c.arc(x, sy - 4, 12, 0, 7); c.stroke(); }
    c.restore();
    if (i > 0 && lit > 0) { c.fillStyle = `rgba(255,200,120,${0.12 * lit})`; c.beginPath(); c.moveTo(x - 74, FLOOR); c.lineTo(x + 74, FLOOR); c.lineTo(x + 150, FLOOR + 160); c.lineTo(x - 150, FLOOR + 160); c.fill(); } });
  // drainpipes, bins, crates
  c.fillStyle = '#2a2a33'; [600, 1500].forEach(x => { c.fillRect(x - 8, -60, 16, FLOOR + 60); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - 8, -60, 16, FLOOR + 60); });
  rr(c, 470, FLOOR - 120, 100, 120, 6); fillStroke(c, '#3f5a4a', INK, 3.5); rr(c, 460, FLOOR - 134, 120, 22, 5); fillStroke(c, '#2f4a3a', INK, 3);
  rr(c, 1400, FLOOR - 90, 110, 90, 3); fillStroke(c, '#8a6a42', INK, 3.5); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(1400, FLOOR - 45); c.lineTo(1510, FLOOR - 45); c.stroke();
  // steam from a vent
  for (let i = 0; i < 5; i++) { const ph = (t * 0.35 + i / 5) % 1; c.fillStyle = `rgba(200,190,230,${0.13 * (1 - ph)})`; c.beginPath(); c.arc(1000 + Math.sin(ph * 6 + i) * 30, FLOOR - 20 - ph * 320, 40 + ph * 70, 0, 7); c.fill(); }
  // wet cobbles
  c.fillStyle = '#1d1a26'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 2;
  for (let r = 0; r < 8; r++) for (let i = 0; i < 40; i++) { const y = FLOOR + 14 + r * 32, x = -400 + i * 70 + (r % 2) * 35; rr(c, x, y, 60, 24, 10); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  [[520, 960, 160], [1380, 1000, 200]].forEach(([x, y, w]) => { c.fillStyle = 'rgba(120,110,200,.22)'; c.beginPath(); c.ellipse(x, y, w, 18, 0, 0, 7); c.fill(); });
}

// generic browser window frame; returns the content rect
function browser(c, x, y, w, h, url, o = {}) {
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 10, y + 14, w, h, 16); c.fill();
  rr(c, x, y, w, h, 16); fillStroke(c, o.chrome || '#e4e7ec', INK, 5);
  [[0, '#e0503a'], [1, '#f4c542'], [2, '#3fae5e']].forEach(([i, col]) => { c.beginPath(); c.arc(x + 32 + i * 30, y + 30, 10, 0, 7); fillStroke(c, col, INK, 2.5); });
  rr(c, x + 130, y + 10, 300, 40, 8); fillStroke(c, o.tab || '#fbfcfd', INK, 2.5); T(c, o.tabText || 'Shop', x + 150, y + 31, '800 20px "Nunito"', INK, 'left');
  rr(c, x + 20, y + 60, w - 40, 42, 21); fillStroke(c, '#fbfcfd', INK, 2.5);
  if (o.onion) onion(c, x + 50, y + 82, 0.22); else { c.strokeStyle = '#3fae5e'; c.lineWidth = 3; rr(c, x + 40, y + 76, 16, 14, 3); c.stroke(); c.beginPath(); c.arc(x + 48, y + 76, 6, Math.PI, 0); c.stroke(); }
  T(c, url, x + 76, y + 82, '800 22px "Nunito"', '#3a3f4a', 'left');
  const cx = x + 8, cy = y + 114, cw = w - 16, ch = h - 122;
  c.save(); c.beginPath(); rr(c, cx, cy, cw, ch, 8); c.clip(); return [cx, cy, cw, ch];
}

// the dim room where the vendor packs orders. o.screen draws on the desk monitor
function vendorRoom(c, t, o = {}) {
  room(c, t, { wall: '#3d3a55', wall2: '#2e2b42', wainscot: 600, floor: '#3a2f2c', dark: 0.05, lamps: [[620, 90]], items: cc => {
    windowFrame(cc, 1420, 150, 330, 260, t, { night: true, city: true, sky0: '#141b33', sky1: '#2a3150', cityCol: 'rgba(30,40,70,.9)' });
    // shelves of parcels
    rr(cc, 120, 160, 360, 16, 3); fillStroke(cc, '#6b4a32', INK, 3); rr(cc, 120, 330, 360, 16, 3); fillStroke(cc, '#6b4a32', INK, 3);
    [[180, 160], [290, 160], [400, 160], [200, 330], [330, 330]].forEach(([x, y], i) => parcel(cc, x, y - 42, 0.5 + (i % 2) * 0.1, { rot: (i % 3 - 1) * 0.04 }));
    // poster
    rr(cc, 960, 150, 220, 290, 4); fillStroke(cc, '#d9483b', INK, 3); onion(cc, 1070, 260, 0.8); T(cc, 'OPEN 24/7', 1070, 390, '34px "Lilita One"', '#fbf3e6');
  } });
}
function vendorDesk(c, t, o = {}) {   // drawn in front of the vendor: table, monitor, parcels, tape
  tableSide(c, 420, 1080, 700, '#6a4a36');
  rr(c, 440, 660, 140, 40, 4); fillStroke(c, '#c9c2b0', INK, 3); T(c, '0.25 kg', 510, 680, '900 18px "Nunito"', INK); // scale
  monitor(c, 1130, 418, 300, 190, ([x, y, w, h]) => { c.fillStyle = '#121624'; c.fillRect(x, y, w, h); if (o.screen) o.screen(c, x, y, w, h); });
  c.beginPath(); c.arc(1050, 680, 20, 0, 7); fillStroke(c, '#c9a85a', INK, 3); c.beginPath(); c.arc(1050, 680, 8, 0, 7); fillStroke(c, '#6a4a36', INK, 2); // tape roll
}

// playground (escrow analogy): sunny, or o.dusk for the ominous beat
function playground(c, t, o = {}) {
  const dk = o.dusk || 0, g = c.createLinearGradient(0, -400, 0, FLOOR);
  g.addColorStop(0, dk ? '#2a2550' : '#7fb8e0'); g.addColorStop(1, dk ? '#c2675a' : '#e6eed8'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  if (!dk) { c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(1660, 40, 70, 0, 7); c.fill(); glowSpot(c, 1660, 40, 260, 'rgba(255,240,190,.5)'); }
  [[-200, 0.7], [500, 0.9], [1250, 0.8]].forEach(([x, s], i) => { c.fillStyle = 'rgba(255,255,255,.85)'; [[0, 0, 60], [60, -14, 70], [120, 0, 56]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s + t * 6, 60 + i * 30 + dy, r * s, 0, 7); c.fill(); }); });
  // school building
  c.fillStyle = dk ? '#6a4a4a' : '#c8704a'; c.fillRect(-300, 300, 1100, 540); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-300, 300, 1100, 540);
  c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 2; for (let y = 320; y < 840; y += 26) { c.beginPath(); c.moveTo(-300, y); c.lineTo(800, y); c.stroke(); }
  rr(c, -320, 284, 1140, 24, 3); fillStroke(c, '#efe6d2', INK, 3);
  for (let i = 0; i < 5; i++) { rr(c, -240 + i * 210, 360, 140, 120, 3); fillStroke(c, dk ? '#f2c77a' : '#9fc8dc', INK, 3); c.strokeStyle = '#efe6d2'; c.lineWidth = 5; c.beginPath(); c.moveTo(-170 + i * 210, 360); c.lineTo(-170 + i * 210, 480); c.stroke();
    c.fillStyle = ['#e0503a', '#f4c542', '#3fae7e', '#4a8ad5', '#e85a9a'][i]; c.fillRect(-228 + i * 210, 372, 22, 22); }
  T(c, 'SCHOOL', 250, 330, '30px "Lilita One"', '#fbf3e6');
  // trees
  [[920, 1], [1820, 1.15]].forEach(([x, s]) => { c.fillStyle = '#5a3f2a'; rr(c, x - 16 * s, FLOOR - 300 * s, 32 * s, 300 * s, 6); fillStroke(c, '#6a4a32', INK, 3); [[0, -330, 120], [-90, -260, 90], [90, -260, 90], [0, -240, 100]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, FLOOR + dy * s, r * s, 0, 7); fillStroke(c, dk ? '#3a4a3a' : '#4f8f4a', INK, 3.5); }); });
  // fence
  c.strokeStyle = INK; c.lineWidth = 3; for (let x = -380; x < W + 400; x += 36) { rr(c, x, 610, 16, 200, 3); fillStroke(c, dk ? '#6a7a8a' : '#a9c3d6', INK, 2.5); } rr(c, -400, 640, W + 800, 14, 3); fillStroke(c, dk ? '#6a7a8a' : '#a9c3d6', INK, 2.5); rr(c, -400, 760, W + 800, 14, 3); fillStroke(c, dk ? '#6a7a8a' : '#a9c3d6', INK, 2.5);
  // climbing frame + slide (right)
  const cf = '#d9483b'; c.lineWidth = 12; c.strokeStyle = INK; [[1380, 520], [1560, 520]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, FLOOR); c.stroke(); });
  [[1380, 520], [1560, 520]].forEach(([x, y]) => { rr(c, x - 7, y, 14, FLOOR - y, 6); fillStroke(c, cf, INK, 3); }); rr(c, 1370, 580, 200, 26, 6); fillStroke(c, '#f4c542', INK, 3);
  c.beginPath(); c.moveTo(1560, 590); c.lineTo(1800, FLOOR - 20); c.lineTo(1830, FLOOR - 20); c.lineTo(1590, 590); c.closePath(); fillStroke(c, '#3fae7e', INK, 3.5);
  for (let i = 0; i < 4; i++) { rr(c, 1380, 620 + i * 54, 180, 10, 4); fillStroke(c, '#4a8ad5', INK, 2); }
  // swing set (left)
  c.strokeStyle = INK; c.lineWidth = 3; rr(c, 240, 560, 14, FLOOR - 560, 4); fillStroke(c, '#4a8ad5', INK, 3); rr(c, 560, 560, 14, FLOOR - 560, 4); fillStroke(c, '#4a8ad5', INK, 3); rr(c, 230, 548, 354, 18, 6); fillStroke(c, '#4a8ad5', INK, 3);
  [330, 470].forEach((x, i) => { const a = Math.sin(t * 1.4 + i * 2) * 0.12; c.save(); c.translate(x, 566); c.rotate(a); c.strokeStyle = '#3a3f46'; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, 0); c.lineTo(-24, 190); c.moveTo(24, 0); c.lineTo(24, 190); c.stroke(); rr(c, -34, 186, 68, 12, 4); fillStroke(c, '#e0a03a', INK, 2.5); c.restore(); });
  // tarmac + hopscotch
  c.fillStyle = dk ? '#3a3a48' : '#6c6f78'; c.fillRect(-400, FLOOR, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 4; [[700, 900], [800, 900], [900, 880], [900, 930], [1000, 900], [1100, 880], [1100, 930]].forEach(([x, y]) => { c.strokeRect(x, y, 96, 46); });
  c.fillStyle = 'rgba(255,255,255,.6)'; c.font = '30px "Caveat"'; c.textAlign = 'center'; ['1', '2', '3', '4', '5', '6', '7'].forEach((n, i) => { const p = [[700, 900], [800, 900], [900, 880], [900, 930], [1000, 900], [1100, 880], [1100, 930]][i]; c.fillText(n, p[0] + 48, p[1] + 32); });
  if (dk) { c.fillStyle = `rgba(30,16,50,${0.35 * dk})`; c.fillRect(-400, -400, W + 800, H + 800); }
}

// town hall interior with the giant notebook glued to the wall; o.rows, o.k rows written, o.glow
function townHall(c, t, o = {}) {
  room(c, t, { wall: '#d8c9a6', wall2: '#a8906a', trim: '#8a6a48', floor: '#6a4a36', wainscot: 640, tiles: true, items: cc => {
    // pilasters and arched windows
    [80, 1840].forEach(x => { rr(cc, x - 40, -100, 80, 760, 4); fillStroke(cc, '#e9dcbc', INK, 3); rr(cc, x - 54, 620, 108, 30, 3); fillStroke(cc, '#cdbb92', INK, 3); });
    [[280], [1640]].forEach(([x]) => { cc.save(); cc.beginPath(); cc.moveTo(x - 90, 520); cc.lineTo(x - 90, 220); cc.arc(x, 220, 90, Math.PI, 0); cc.lineTo(x + 90, 520); cc.closePath(); const gg = cc.createLinearGradient(0, 130, 0, 520); gg.addColorStop(0, '#a9d0e8'); gg.addColorStop(1, '#e8eed8'); fillStroke(cc, gg, INK, 4); cc.clip(); cc.strokeStyle = '#efe6d2'; cc.lineWidth = 8; cc.beginPath(); cc.moveTo(x, 120); cc.lineTo(x, 520); cc.moveTo(x - 90, 360); cc.lineTo(x + 90, 360); cc.stroke(); cc.restore(); rr(cc, x - 106, 516, 212, 16, 3); fillStroke(cc, '#efe6d2', INK, 3); glowSpot(cc, x, 380, 260, 'rgba(255,240,200,.35)'); });
    // banner sign
    rr(cc, 700, 6, 520, 72, 6); fillStroke(cc, '#2f4a6a', INK, 4); T(cc, 'TOWN HALL', 960, 43, '50px "Lilita One"', '#f3e6c8');
    if (o.calendar) o.calendar(cc);
  } });
  const k = o.k ?? 1; glowSpot(c, NB.x, NB.y, 700, `rgba(255,230,160,${0.25 + (o.glow || 0) * 0.5})`);
  notebook(c, NB.x, NB.y, NB.s, o.rows || [], k);
  // tape at the corners (glued to the wall)
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { c.save(); c.translate(NB.x + sx * 420 * NB.s, NB.y + sy * 266 * NB.s); c.rotate(sx * sy * 0.6); c.fillStyle = 'rgba(240,230,190,.85)'; c.fillRect(-40, -14, 80, 28); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.strokeRect(-40, -14, 80, 28); c.restore(); });
  // benches and plants
  rr(c, 1460, FLOOR - 90, 300, 22, 5); fillStroke(c, '#7a5638', INK, 3); [1480, 1720].forEach(x => { rr(c, x, FLOOR - 70, 18, 70, 3); fillStroke(c, '#5a3f2c', INK, 3); });
  plant(c, 520, FLOOR, 0.9); plant(c, 1400, FLOOR, 0.9);
}
const NB = { x: 960, y: 360, s: 0.95 };
const LEDGER = [['CODE 7', 'CODE 3', '0.5'], ['CODE 12', 'CODE 9', '2.0'], ['CODE 3', 'CODE 41', '0.1'], ['CODE 88', 'CODE 6', '7.25'], ['CODE 41', 'CODE 12', '0.3'], ['CODE 5', 'CODE 77', '1.6'], ['CODE 9', 'CODE 20', '0.05'],
  ['CODE 20', 'CODE 5', '3.1'], ['CODE 6', 'CODE 88', '0.9'], ['CODE 77', 'CODE 7', '0.4'], ['CODE 14', 'CODE 2', '1.2'], ['CODE 2', 'CODE 30', '0.6'], ['CODE 30', 'CODE 14', '2.4'], ['CODE 19', 'CODE 1', '0.7'], ['CODE 1', 'CODE 19', '5.0'],
  ['CODE 52', 'CODE 8', '0.2'], ['CODE 8', 'CODE 52', '1.1'], ['CODE 63', 'CODE 4', '0.8']];

// Jong's flat, 2012, night. Laptop at lapX on a table
function jongRoom(c, t, o = {}) {
  room(c, t, { wall: '#4f6070', wall2: '#3b4856', wainscot: 620, floor: '#4a3a30', dark: 0.12, lamps: [[1500, 110]], items: cc => {
    windowFrame(cc, 220, 170, 380, 300, t, { night: true, city: true, sky0: '#121a34', sky1: '#2a3358', cityCol: 'rgba(20,30,55,.9)' });
    bookshelf(cc, 1560, 230, 260, 400, 7);
    rr(cc, 760, 170, 200, 260, 3); fillStroke(cc, '#1d2a3a', INK, 3); T(cc, 'HACK', 860, 230, '40px "Lilita One"', '#7dffc0'); T(cc, 'THE', 860, 280, '40px "Lilita One"', '#7dffc0'); T(cc, 'PLANET', 860, 330, '40px "Lilita One"', '#7dffc0');
    wallClock(cc, 1240, 220, 50, t, 2);
  } });
  rr(c, 1700, FLOOR - 140, 170, 140, 6); fillStroke(c, '#3a3f4a', INK, 3); // mini fridge
  rr(c, 1700, FLOOR - 150, 170, 18, 4); fillStroke(c, '#4a505c', INK, 3);
}
function jongDesk(c, t) { tableSide(c, 990, 420, FLOOR - 150, '#6a4a38'); laptopSide(c, 1100, FLOOR - 150, t, { face: -1 }); rr(c, 1260, FLOOR - 196, 36, 46, 5); fillStroke(c, '#c94a3a', INK, 3); /* energy drink */ c.fillStyle = '#f4c542'; c.fillRect(1266, FLOOR - 184, 24, 8); }

// bathroom with a tall cupboard (Zhong's hiding place)
function bathroom(c, t) {
  room(c, t, { wall: '#bfe0da', wall2: '#8fbfb6', wainscot: 520, floor: '#5a6a72', tiles: true, items: cc => {
    cc.strokeStyle = 'rgba(0,0,0,.12)'; cc.lineWidth = 2; for (let x = -400; x < W + 400; x += 64) { cc.beginPath(); cc.moveTo(x, 520); cc.lineTo(x, FLOOR); cc.stroke(); } for (let y = 520; y < FLOOR; y += 64) { cc.beginPath(); cc.moveTo(-400, y); cc.lineTo(W + 400, y); cc.stroke(); }
    // mirror + sink
    rr(cc, 300, 180, 240, 280, 120); fillStroke(cc, '#d8ecf2', INK, 5); cc.strokeStyle = 'rgba(255,255,255,.7)'; cc.lineWidth = 8; cc.beginPath(); cc.moveTo(350, 260); cc.lineTo(400, 220); cc.stroke();
    rr(cc, 300, 520, 240, 50, 10); fillStroke(cc, '#f6f6f2', INK, 4); rr(cc, 390, 470, 16, 50, 5); fillStroke(cc, '#c9ced6', INK, 3); rr(cc, 390, 470, 50, 14, 5); fillStroke(cc, '#c9ced6', INK, 3);
    rr(cc, 390, 570, 60, FLOOR - 570, 6); fillStroke(cc, '#e9eae4', INK, 3);
    // towel rail
    rr(cc, 640, 360, 220, 12, 5); fillStroke(cc, '#c9ced6', INK, 3); rr(cc, 660, 368, 180, 170, 10); fillStroke(cc, '#e07a8a', INK, 3); cc.fillStyle = 'rgba(255,255,255,.4)'; cc.fillRect(660, 500, 180, 12);
    frameArt(cc, 960, 220, 150, 120, 'land');
  } });
}
// tall cupboard at x (left edge), open 0..1 (door swings), contents drawn by fn inside
function cupboard(c, x, open, inside) {
  const y0 = 220, w = 340, h = FLOOR - y0;
  rr(c, x, y0, w, h, 6); fillStroke(c, '#efe8da', INK, 4); rr(c, x + 14, y0 + 14, w - 28, h - 28, 4); fillStroke(c, '#6a5a4a', INK, 3);
  [y0 + 200, y0 + 400].forEach(y => { rr(c, x + 14, y, w - 28, 12, 2); fillStroke(c, '#d8cfbd', INK, 2.5); });
  if (inside) inside(c);
  // door swinging toward the viewer (squashes to the left edge)
  const dw = (w - 4) * (1 - easeInOut(open) * 0.86);
  rr(c, x + 2, y0 + 2, dw, h - 4, 5); fillStroke(c, open > 0.5 ? '#ddd5c4' : '#f4eee2', INK, 4);
  if (dw > 60) { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; rr(c, x + 22, y0 + 26, dw - 44, h * 0.42, 4); c.stroke(); rr(c, x + 22, y0 + h * 0.5, dw - 44, h * 0.44, 4); c.stroke(); c.beginPath(); c.arc(x + dw - 24, y0 + h * 0.48, 9, 0, 7); fillStroke(c, '#c9a85a', INK, 2); }
}
// cloakroom: counter with rack of coats behind; o.pile 0..1 size of the coat pile
function cloakroom(c, t, o = {}) {
  room(c, t, { wall: '#7a3a44', wall2: '#5a2a32', trim: '#c9a85a', wainscot: 600, floor: '#3a2a26', stripes: true, lamps: [[700, 60], [1300, 60]], items: cc => {
    rr(cc, 760, 70, 400, 78, 8); fillStroke(cc, '#1d1a1a', '#c9a85a', 5); T(cc, 'CLOAKROOM', 960, 112, '48px "Lilita One"', '#f3d27a');
    rr(cc, 640, 230, 900, 14, 5); fillStroke(cc, '#c9a85a', INK, 3);
    for (let i = 0; i < 9; i++) { const x = 700 + i * 96; cc.strokeStyle = INK; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(x, 236); cc.lineTo(x, 262); cc.stroke(); coat(cc, x, 320, 0.95, ['#5a6f86', '#a3313a', '#3f6f5a', '#c9783a', '#7d6ab8', '#4a4f5a', '#2f7a72', '#8a5a32', '#c45a6a'][i], Math.sin(t * 0.8 + i) * 0.03); rr(cc, x - 14, 380, 28, 30, 3); fillStroke(cc, '#f3e6c8', INK, 2); T(cc, String(i + 11), x, 396, '900 14px "Nunito"', INK); }
    frameArt(cc, 180, 200, 220, 160, 'land'); frameArt(cc, 1620, 200, 160, 200, 'land');
  } });
  // the pile behind the counter
  const pl = clamp(o.pile ?? 0); if (pl > 0) { const cols = ['#5a6f86', '#a3313a', '#3f6f5a', '#c9783a', '#7d6ab8', '#4a4f5a', '#2f7a72', '#c45a6a', '#8a5a32', '#3a7bd5'];
    for (let i = 0; i < Math.round(10 * pl); i++) coat(c, 1110 + ((i * 53) % 150), 620 - Math.floor(i / 3) * 30, 0.9, cols[i], (hash(i) - 0.5) * 1.2); }
}
function cloakCounter(c) { rr(c, 640, 660, 640, 26, 4); fillStroke(c, '#6a4a32', INK, 4); rr(c, 660, 686, 600, FLOOR - 686, 3); fillStroke(c, '#7a5638', INK, 4);
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { rr(c, 684 + i * 146, 704, 120, 116, 4); c.stroke(); }
  c.beginPath(); c.arc(1200, 650, 22, Math.PI, 0); fillStroke(c, '#d4b45a', INK, 3); rr(c, 1172, 648, 56, 10, 3); fillStroke(c, '#8a7a4a', INK, 2); }

// exchange office: counter with glass, rate board, photocopier
function exchange(c, t, o = {}) {
  room(c, t, { wall: '#3f7a78', wall2: '#2f5a5a', trim: '#d8cfbd', wainscot: 620, floor: '#4a4a52', tiles: true, lamps: [[1330, 30]], items: cc => {
    rr(cc, 760, 60, 520, 90, 8); fillStroke(cc, '#f3e6c8', INK, 4); btc(cc, 830, 105, 30); T(cc, '⇄', 900, 105, '44px "Lilita One"', INK); T(cc, 'COIN EXCHANGE', 1080, 106, '44px "Lilita One"', '#2f4a6a');
    // rate board
    rr(cc, 1400, 180, 360, 260, 8); fillStroke(cc, '#1c2028', INK, 4); T(cc, 'TODAY', 1580, 214, '900 24px "Nunito"', '#f4c542');
    [['₿ BUY', '£ 4,210'], ['₿ SELL', '£ 4,150'], ['ID REQUIRED', '✔']].forEach(([a, b], i) => { T(cc, a, 1430, 270 + i * 56, '900 26px "Nunito"', i === 2 ? '#ff8a7a' : '#d9e2ea', 'left'); T(cc, b, 1730, 270 + i * 56, '900 26px "Nunito"', i === 2 ? '#ff8a7a' : '#7dffc0', 'right'); });
    if (o.wall) o.wall(cc);
  } });
  // photocopier at the back right
  rr(c, 1520, FLOOR - 220, 230, 220, 6); fillStroke(c, '#d9dde2', INK, 4); rr(c, 1510, FLOOR - 250, 250, 36, 5); fillStroke(c, '#bfc5cc', INK, 3); rr(c, 1680, FLOOR - 200, 50, 26, 3); fillStroke(c, '#3a3f46', INK, 2);
  if (o.copy > 0) glowSpot(c, 1635, FLOOR - 240, 200, `rgba(160,255,200,${0.7 * o.copy})`);
}
function exchangeCounter(c) {
  c.fillStyle = 'rgba(190,230,245,.22)'; c.fillRect(700, 300, 820, 380); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(760, 330); c.lineTo(840, 600); c.moveTo(1360, 330); c.lineTo(1420, 470); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(700, 300, 820, 380); rr(c, 1020, 650, 180, 30, 6); fillStroke(c, '#20262e', INK, 3);
  rr(c, 680, 670, 860, 28, 4); fillStroke(c, '#d8cfbd', INK, 4); rr(c, 700, 698, 820, FLOOR - 698, 3); fillStroke(c, '#8a6a4a', INK, 4);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { rr(c, 724 + i * 200, 716, 170, 106, 4); c.stroke(); }
}
function cashStack(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 4; i++) { rr(c, -60, -i * 10 - 18, 120, 30, 4); fillStroke(c, '#7ab87a', INK, 3); } rr(c, -14, -50, 28, 46, 3); fillStroke(c, '#f3e6c8', INK, 2); T(c, '£', 0, -28, '26px "Lilita One"', '#2f5a3a'); c.restore(); }
// vault (escrow diagram)
function vault(c, x, y, s, shut, t) { c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -130, -110, 270, 236, 14); c.fill();
  rr(c, -140, -120, 280, 240, 14); fillStroke(c, '#7d8794', INK, 5); rr(c, -120, -100, 240, 200, 10); fillStroke(c, '#5f6975', INK, 3);
  [-1, 1].forEach(sd => { rr(c, sd * 140 - 10 - (sd < 0 ? 0 : 0), -80, 20, 40, 4); fillStroke(c, '#3a3f46', INK, 2.5); rr(c, sd * 140 - 10, 40, 20, 40, 4); fillStroke(c, '#3a3f46', INK, 2.5); });
  const a = shut * Math.PI * 1.5 + t * 0.2; c.beginPath(); c.arc(0, 0, 66, 0, 7); fillStroke(c, '#c9ced6', INK, 4); c.beginPath(); c.arc(0, 0, 50, 0, 7); fillStroke(c, '#9aa3ad', INK, 3);
  c.strokeStyle = INK; c.lineWidth = 10; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const an = a + i * Math.PI * 2 / 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * 48, Math.sin(an) * 48); c.stroke(); }
  c.beginPath(); c.arc(0, 0, 14, 0, 7); fillStroke(c, '#f4c542', INK, 3);
  rr(c, -70, -112, 140, 34, 6); fillStroke(c, '#2c2f3a', INK, 3); T(c, 'MARKET', 0, -94, '26px "Lilita One"', '#f4c542'); c.restore(); }

// ---------- chapter card doodles (crayon style, small) ----------
function doodleDoor(c) { c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = '#7a4a2a'; c.lineWidth = 9; c.beginPath(); c.moveTo(-50, 90); c.lineTo(-50, -40); c.lineTo(50, -40); c.lineTo(50, 90); c.stroke();
  c.fillStyle = 'rgba(122,74,42,.35)'; c.fillRect(-46, -36, 92, 124);
  ['#e0503a', '#f4f0e0', '#e0503a', '#f4f0e0', '#e0503a'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(-80 + i * 32, -60); c.lineTo(-48 + i * 32, -60); c.lineTo(-52 + i * 34, -90); c.lineTo(-84 + i * 34, -90); c.fill(); });
  c.strokeStyle = '#3a2a7a'; c.lineWidth = 5; c.strokeRect(-82, -90, 164, 30);
  c.fillStyle = '#f4c542'; c.beginPath(); c.arc(34, 30, 8, 0, 7); c.fill(); c.restore(); }
function doodleCoin(c) { c.save(); c.strokeStyle = '#d98a1a'; c.lineWidth = 10; c.fillStyle = 'rgba(242,161,58,.55)'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 80 + hash(i) * 6; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.stroke();
  T(c, '₿', 0, 6, '700 110px "Caveat"', '#8a4a10'); c.restore(); }

// ---------- local cast ----------
const WARY = (i) => ({ name: 'Wary' + i, hair: ['beanie', 'messy', 'beanie', 'side'][i], hairColor: ['#15171c', '#3a2a20', '#15171c', '#6b4a2a'][i], capColor: ['#2b2f36', '', '#5a2a3a', ''][i], outfit: 'hoodie', color: ['#2c2f3a', '#4a3a5a', '#3a4a3a', '#5a3a2c'][i], legs: '#1a1c22', id: 560 + i });
const RAID = (i) => ({ ...AGENT, name: 'Raid' + i, outfit: 'agent', color: ['#2a3344', '#33302c', '#2a3a3a'][i], legs: '#22252c', hair: ['side', 'long', 'buzz'][i], hairColor: ['#2a1c16', '#c9a24a', '#3a2a20'][i], tie: undefined, id: 570 + i });
const ATT = { ...CROWD(4), name: 'Attendant', outfit: 'suit', color: '#2a2224', tie: '#c9a85a', id: 580 };
const DEF = { name: 'Defendant', hair: 'short', hairColor: '#3a2a20', outfit: 'suit', color: '#5a5f6a', legs: '#2a2b33', tie: '#3a4a7a', stubble: true, id: 581 };
const COATS = ['#a3313a', '#3f6f5a', '#c9783a'];

// ---------- listing page (generic shopping site that becomes a dark web market) ----------
const LIGHT = [['Running trainers', '£45', 'kickz_dan', '#d9483b'], ['Retro trainers', '£60', 'soleman', '#3a7bd5'], ['High-tops', '£52', 'sneakerqueen', '#3fae7e'], ['Kids’ trainers', '£30', 'runfast', '#e0a03a']];
const DARKL = [['Pills · 100 pack', '₿ 0.04', 'GR8DEALS', 'pills'], ['Card details × 10', '₿ 0.02', 'n1ghtowl', 'card'], ['Passport · any name', '₿ 0.30', 'docs_r_us', 'pass'], ['Party pills', '₿ 0.01', 'x_candy', 'pills']];
function marketPage(c, t, o) {
  const dh = clamp((t - (o.dark ?? 1e9)) / 0.5);
  const [cx, cy, cw, ch] = browser(c, 150, 70, 1620, 940, dh > 0.5 ? 'http://alley7xq2m4kd…onion' : 'www.bazzaroo.com', { onion: dh > 0.5, tabText: dh > 0.5 ? 'Alley Market' : 'Bazzaroo', chrome: dh > 0.5 ? '#c9c6d6' : '#e4e7ec' });
  c.fillStyle = dh > 0.5 ? '#1c1628' : '#f6f7f9'; c.fillRect(cx, cy, cw, ch);
  // header
  c.fillStyle = dh > 0.5 ? '#2a1f3a' : '#ffffff'; c.fillRect(cx, cy, cw, 110); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(cx, cy + 108, cw, 3);
  if (dh > 0.5) { onion(c, cx + 70, cy + 58, 0.5); T(c, 'ALLEY MARKET', cx + 120, cy + 58, '56px "Lilita One"', '#b98ae0', 'left'); }
  else { T(c, 'baz', cx + 40, cy + 58, '64px "Lilita One"', '#f08a2a', 'left'); c.font = '64px "Lilita One"'; const w = c.measureText('baz').width; T(c, 'zaroo', cx + 40 + w, cy + 58, '64px "Lilita One"', '#2f6ad0', 'left'); }
  rr(c, cx + 520, cy + 30, 660, 52, 26); fillStroke(c, dh > 0.5 ? '#3a2f4a' : '#eef0f4', INK, 3); T(c, dh > 0.5 ? 'Search vendors…' : 'Search for anything…', cx + 556, cy + 57, '800 24px "Nunito"', dh > 0.5 ? '#9a8ab0' : '#8a909a', 'left');
  // basket
  const bt = o.tB ?? 1e9, bb = t > bt + 0.6 ? 1 : 0, bump = t > bt + 0.6 ? Math.max(0, 1 - (t - bt - 0.6) / 0.3) : 0, bx = cx + cw - 110, by = cy + 56;
  c.save(); c.translate(bx, by); c.scale(1 + bump * 0.25, 1 + bump * 0.25); c.beginPath(); c.moveTo(-34, -18); c.lineTo(34, -18); c.lineTo(26, 18); c.lineTo(-26, 18); c.closePath(); fillStroke(c, dh > 0.5 ? '#b98ae0' : '#f08a2a', INK, 3.5); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, -18, 20, Math.PI, 0); c.stroke();
  if (bb) { c.beginPath(); c.arc(30, -26, 16, 0, 7); fillStroke(c, RED, INK, 3); T(c, '1', 30, -25, '900 20px "Nunito"', '#fff'); } c.restore();
  // top sellers strip
  const sA = ap(t, o.tS ?? -1e9, 0.4);
  if (sA > 0) { c.save(); c.globalAlpha = sA; T(c, dh > 0.5 ? 'TOP VENDORS' : 'TOP SELLERS', cx + 40, cy + 160, '900 26px "Nunito"', dh > 0.5 ? '#c9b8e8' : '#3a3f4a', 'left');
    for (let i = 0; i < 4; i++) { const ax = cx + 300 + i * 300, d = dh > 0.5 ? DARKL[i] : LIGHT[i]; c.beginPath(); c.arc(ax, cy + 160, 30, 0, 7); fillStroke(c, ['#c9783a', '#5a6f86', '#7d6ab8', '#3f6f5a'][i], INK, 3);
      c.save(); c.beginPath(); c.arc(ax, cy + 160, 28, 0, 7); c.clip(); c.translate(ax, cy + 176); c.scale(0.36, 0.36); drawChar(c, { ...[BUYER, VENDOR, GROWNUP, JONG][i], hair: dh > 0.5 ? 'beanie' : [BUYER, VENDOR, GROWNUP, JONG][i].hair, glasses: false, x: 0, y: 0, headOnly: true, qaSkip: true, face: 0 }, t); c.restore();
      T(c, d[2], ax + 42, cy + 160, '800 22px "Nunito"', dh > 0.5 ? '#d9d2e8' : '#3a3f4a', 'left'); } c.restore(); }
  // listing cards
  for (let i = 0; i < 4; i++) {
    const a = ap(t, (o.tL ?? -1e9) + i * 0.12, 0.35); if (a <= 0) continue;
    const ft = o.flips ? o.flips[i] : 1e9, fk = clamp((t - ft) / 0.5), dark = fk >= 0.5, sx = Math.max(0.02, Math.abs(Math.cos(Math.PI * fk)));
    const x = cx + 40 + i * 386, y = cy + 220, w = 366, h = 570;
    c.save(); c.globalAlpha = a; c.translate(x + w / 2, y + h / 2 + (1 - a) * 40); c.scale(sx, 1); c.translate(-w / 2, -h / 2);
    c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, 6, 8, w, h, 14); c.fill(); rr(c, 0, 0, w, h, 14); fillStroke(c, dark ? '#2c2440' : '#ffffff', INK, 3.5);
    rr(c, 18, 18, w - 36, 260, 10); fillStroke(c, dark ? '#3a3050' : '#eef2f6', INK, 2.5);
    const ph = ap(t, (o.tP ?? -1e9) + i * 0.1, 0.3), d = dark ? DARKL[i] : LIGHT[i];
    if (ph > 0) { c.save(); c.translate(w / 2, 148); c.scale(ph, ph); if (!dark) trainer(c, 0, 0, 1.3, d[3]); else if (d[3] === 'pills') pills(c, -10, 10, 1.25); else if (d[3] === 'card') { creditCard(c, -18, -18, 0.95, { rot: -0.08 }); creditCard(c, 18, 22, 0.95, { rot: 0.06, c1: '#d04a6a', c2: '#7a1d3a' }); } else passport(c, 0, 0, 1.2, -0.06); c.restore(); }
    else { c.strokeStyle = '#b9c2cc'; c.lineWidth = 4; rr(c, w / 2 - 40, 118, 80, 60, 6); c.stroke(); c.beginPath(); c.moveTo(w / 2 - 30, 168); c.lineTo(w / 2 - 6, 140); c.lineTo(w / 2 + 30, 168); c.stroke(); }
    T(c, d[0], 22, 318, '900 30px "Nunito"', dark ? '#efe6f6' : INK, 'left'); T(c, d[1], 22, 364, '36px "Lilita One"', dark ? '#7dffc0' : '#2f6ad0', 'left');
    const sk = clamp((t - (o.tR ?? -1e9) - i * 0.08) / 0.5) * 5; stars(c, 34, 412, 15, 5, 2.4, sk);
    T(c, dark ? '(' + [312, 87, 41, 590][i] + ')' : '(' + [128, 64, 233, 19][i] + ')', 200, 413, '800 20px "Nunito"', dark ? '#9a8ab0' : '#8a909a', 'left');
    T(c, (dark ? 'vendor: ' : 'seller: ') + d[2], 22, 458, '800 22px "Nunito"', dark ? '#b9a8d0' : '#6b7280', 'left');
    const pressed = t > bt + 0.45 && t < bt + 0.6 && i === 0;
    rr(c, 22, 496, w - 44, 54, 27); fillStroke(c, dark ? '#7d4698' : (pressed ? '#c86a10' : '#f08a2a'), INK, 3); T(c, dark ? 'Add to basket' : 'Add to basket', w / 2, 524, '900 24px "Nunito"', '#fff');
    c.restore();
  }
  c.restore();   // browser clip
  if (t > bt - 0.2 && t < bt + 1.5) { const k = ap(t, bt - 0.2, 0.6); const b0 = [1500, 900], b1 = [cx + 40 + 183 + 40, cy + 220 + 530]; cursor(c, lerp(b0[0], b1[0], k), lerp(b0[1], b1[1], k), 1.1, t > bt + 0.45 && t < bt + 0.6 ? 1 : 0); }
}

// ---------- shot list ----------
export default function ({ add, B, nth, end }) {
  const cam = (c, k, a, b) => camera(c, a, b, k);

  // ===== CHAPTER TWO =====
  add(B(25, 0) - 0.1, 'ch2 card', (c, t, k, L) => chapterCard(c, t, L, 'TWO', 'So what’s down those alleys?', doodleDoor), null, 0.02, 0.4);

  { // the alleys: one quiet private door, then the shopfronts light up
    const t0 = B(26, 0) - 0.1, tPriv = B(26, 'privacy'), tThem = B(26, 'them'), tBut = B(26, 'but'), tShops = B(26, 'shops');
    add(t0, 'alley of shops', (c, t, k, L) => {
      cam(c, k, { x: 940, y: 600, z: 1.12 }, { x: 990, y: 590, z: 1.2 });
      alley(c, t, { priv: ap(t, tPriv - 0.3, 0.8), shops: clamp((t - tShops + 0.2) / 1.0) });
      // someone who just wants privacy slips in at the first door
      const pw = walkTo(L, 0.2, 2.2, -160, 250), fade = 1 - clamp((t - tThem - 0.2) / 0.5);
      if (fade > 0) { c.save(); c.globalAlpha = fade; drawChar(c, { ...CROWD(1), x: pw.x, y: FLOOR + 30, s: 0.95, walk: pw.walk, face: pw.done ? 0 : 1, arms: pw.done ? [0.06, 0.5 + Math.sin(t * 9) * 0.3 * (t < tThem ? 1 : 0)] : undefined }, t); c.restore(); }
      // the vendor leaning by his shop, the buyer wandering in
      const id = idle(t, 3), gest = sm(t, tShops - 0.2, 0.5) * (1 - sm(t, tShops + 1.6, 0.5));
      drawChar(c, { ...VENDOR, x: 1440, y: FLOOR + 30, s: 0.95, face: fc(id, -1), arms: [id.arms[0], lerp(id.arms[1], 1.3, gest)], mood: 'smug' }, t);
      const bw = walkTo(t - tBut, 0, 2.6, -160, 720);
      if (t > tBut) drawChar(c, { ...BUYER, x: bw.x, y: FLOOR + 50, s: 0.95, walk: bw.walk, face: bw.moving ? 1 : (Math.sin(t * 0.8) > 0.3 ? 0 : 1), mood: 'neutral', lookY: bw.done ? -4 : 0 }, t);
    }, (c, t, k, L) => { caption(c, 'DARK WEB MARKETS', W / 2, 150, t - B(26, 'dark') + 0.1, 9, { size: 72 }); }, 0.12, 0.5);
  }

  { // a normal shopping site...
    const t0 = B(27, 0) - 0.1, o = { tS: B(27, 'sellers') - 0.1, tL: B(27, 'listings') - 0.1, tP: B(27, 'photos') - 0.1, tR: B(27, 'star') - 0.1, tB: B(27, 'basket') - 0.4 };
    add(t0, 'shopping site', (c, t, k, L) => { deskBg(c, '#20283a'); cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 550, z: 1.05 }); marketPage(c, t, o); }, null, 0.04, 0.5);
    // ...becomes a dark web market
    const o2 = { ...o, tB: -1e9, dark: B(27, 'swap') - 0.1, flips: [B(27, 'drugs') - 0.2, B(27, 'credit') - 0.2, B(27, 'fake') - 0.2, B(27, 'drugs') + 0.15] };
    add(B(27, 'now') - 0.1, 'dark market', (c, t, k, L) => { deskBg(c, '#1a1424'); cam(c, k, { x: 960, y: 550, z: 1.05 }, { x: 960, y: 540, z: 1.1 }); marketPage(c, t, o2); },
      (c, t, k, L) => { caption(c, 'A DARK WEB MARKET', W / 2, 990, t - B(27, "that's") + 0.1, 9, { size: 70 }); }, 0.06, 0);
  }

  { // vendors pack orders and answer customers
    const t0 = B(28, 0) - 0.1, tShop = B(28, 'shopfronts') - 0.2, tCS = B(28, 'customer') - 0.4;
    add(t0, 'vendor packing', (c, t, k, L) => {
      cam(c, k, { x: 930, y: 560, z: 1.2 }, { x: 980, y: 545, z: 1.28 });
      vendorRoom(c, t);
      const tape = Math.sin(t * 5.5), look = t > tCS && t < tCS + 2.2;
      const ch = { ...VENDOR, x: 760, y: 800, s: 1.1, face: look ? 1 : 1, mood: 'smug', arms: look ? [0.3, 1.9] : [1.75 + tape * 0.18, 1.95 - tape * 0.16], glow: { color: 'rgba(110,200,255,.35)', side: 1 } };
      drawChar(c, ch, t);
      vendorDesk(c, t, { screen: (cc, x, y, w, h) => { if (t < tShop) { T(cc, 'NEW ORDERS', x + w / 2, y + 40, '30px "Lilita One"', '#7dffc0'); for (let i = 0; i < 4; i++) { T(cc, '#' + (4471 + i) + '  ✔ paid', x + 30, y + 86 + i * 28, '800 20px "Nunito"', '#d9e2ea', 'left'); } return; }
        cc.fillStyle = '#2a1f3a'; cc.fillRect(x, y, w, 44); onion(cc, x + 24, y + 22, 0.2); T(cc, 'GR8DEALS', x + 44, y + 23, '26px "Lilita One"', '#d9c8f0', 'left'); stars(cc, x + 190, y + 22, 8, 5, 2.4);
        for (let i = 0; i < 3; i++) { rr(cc, x + 14 + i * 96, y + 58, 84, 120, 6); fillStroke(cc, '#3a3050', '#6a5a8a', 2); pills(cc, x + 56 + i * 96, y + 110, 0.4); } } });
      // a parcel being taped on the desk
      parcel(c, 900, 640, 0.7, { label: '' });
      c.save(); c.strokeStyle = '#e8d8a8'; c.lineWidth = 9; const tp = (t * 0.7) % 1; c.beginPath(); c.moveTo(840, 610 + tp * 30); c.lineTo(960, 610 + tp * 30); c.stroke(); c.restore();
      // customer service chat
      const ca = ap(t, tCS, 0.3);
      if (ca > 0) { c.save(); c.globalAlpha = ca; c.translate(1290, 250); rr(c, -180, -110, 360, 220, 14); fillStroke(c, '#fbf7ec', INK, 4); rr(c, -180, -110, 360, 44, 14); fillStroke(c, '#7d4698', INK, 4); T(c, 'MESSAGES', 0, -87, '26px "Lilita One"', '#fff');
        rr(c, -160, -50, 250, 46, 16); fillStroke(c, '#e4e7ec', INK, 2.5); T(c, 'Where’s my order?', -146, -26, '800 22px "Nunito"', INK, 'left');
        const r = typed('Posted today! ☺', t, tCS + 0.5, 24); if (r) { rr(c, -60, 14, 220, 46, 16); fillStroke(c, '#b9e8c8', INK, 2.5); T(c, r, -46, 38, '800 22px "Nunito"', INK, 'left'); } c.restore(); }
    }, (c, t, k, L) => { caption(c, 'VENDORS', 560, 150, t - B(28, 'vendors') + 0.1, 3.2, { size: 72 }); }, 0.08, 0.5);
  }

  { // reviews: the quoted review typed out, five stars
    const t0 = nth(28, 'they', 3) - 0.1, tA = B(28, 'arrived') - 0.05, tG = B(28, 'great') - 0.05, tW = B(28, 'would') - 0.05, tF = B(28, 'five') - 0.05;
    add(t0, 'reviews', (c, t, k, L) => {
      deskBg(c, '#232638'); cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 1000, y: 540, z: 1.06 });
      const p = easeOut(clamp(L / 0.4)); c.save(); c.translate(0, (1 - p) * 40); c.globalAlpha = p;
      c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 610, 120, 1150, 860, 18); c.fill(); rr(c, 600, 110, 1150, 860, 18); fillStroke(c, '#fbf8f0', INK, 5);
      rr(c, 600, 110, 1150, 120, 18); fillStroke(c, '#2a1f3a', INK, 5); c.fillStyle = '#2a1f3a'; c.fillRect(603, 180, 1144, 48);
      c.save(); c.beginPath(); c.arc(680, 170, 44, 0, 7); fillStroke(c, '#5a6f86', INK, 3); c.clip(); c.translate(680, 196); c.scale(0.55, 0.55); drawChar(c, { ...VENDOR, x: 0, y: 0, headOnly: true, qaSkip: true, face: 0 }, t); c.restore();
      T(c, 'GR8DEALS', 750, 150, '50px "Lilita One"', '#e9dcf6', 'left'); stars(c, 760, 200, 13, 5, 2.4); T(c, 'REVIEWS', 1690, 170, '40px "Lilita One"', '#b98ae0', 'right');
      // the new review
      rr(c, 640, 260, 1070, 360, 14); fillStroke(c, '#ffffff', INK, 3.5);
      c.save(); c.beginPath(); c.arc(710, 320, 36, 0, 7); fillStroke(c, '#c9783a', INK, 3); c.clip(); c.translate(710, 342); c.scale(0.45, 0.45); drawChar(c, { ...BUYER, x: 0, y: 0, headOnly: true, qaSkip: true, face: 0 }, t); c.restore();
      T(c, 'buyer_7731', 766, 312, '900 30px "Nunito"', '#3a3f4a', 'left'); T(c, 'just now', 766, 344, '800 20px "Nunito"', '#8a909a', 'left');
      const lines = [['Arrived in four days.', tA], ['Great packaging.', tG], ['Would buy again.', tW]];
      lines.forEach(([s, a], i) => { const tx = typed(s, t, a, 24); T(c, tx, 680, 410 + i * 60, '700 54px "Caveat"', '#24305e', 'left'); if (tx && tx.length < s.length && Math.floor(t * 4) % 2 === 0) { c.font = '700 54px "Caveat"'; c.fillStyle = INK; c.fillRect(682 + c.measureText(tx).width, 388 + i * 60, 4, 44); } });
      const sk = clamp((t - tF) / 0.6) * 5; for (let i = 0; i < 5; i++) { const sp = i < sk ? pop(clamp((sk - i) / 1)) : 1; c.save(); c.translate(1300 + i * 76, 330); c.scale(sp, sp); star(c, 0, 0, 30, i < sk ? '#f4c542' : '#e4e1d6', 3.5); c.restore(); }
      // older reviews
      [['fast and discreet', 'quiet_mouse'], ['A+++ as always', 'n0name']].forEach(([s, who], i) => { rr(c, 640, 650 + i * 150, 1070, 128, 14); fillStroke(c, '#f4f1e8', INK, 3); T(c, who, 680, 690 + i * 150, '900 24px "Nunito"', '#6b7280', 'left'); T(c, s, 680, 738 + i * 150, '700 44px "Caveat"', '#4a5070', 'left'); stars(c, 1480, 696 + i * 150, 12, 5, 2.4); });
      c.restore();
      // the vendor, pleased with himself
      const id = idle(t, 5); drawChar(c, { ...VENDOR, x: 330, y: 1010, s: 1.05, face: fc(id, 1), mood: 'smug', arms: [id.arms[0], t > tF ? lerp(0.1, 2.3, sm(t, tF, 0.4)) : 0.9 + Math.sin(t * 2) * 0.1] }, t);
    }, null, 0.05, 0.5);
  }

  { // Silk Road, 2011, kept short
    const t0 = B(29, 0) - 0.1, tV = B(29, 'video') - 0.3;
    add(t0, 'silk road 2011', (c, t, k, L) => {
      deskBg(c, '#1e2430'); cam(c, k, { x: 900, y: 520, z: 1.0 }, { x: 940, y: 520, z: 1.07 });
      // beige CRT on a desk
      c.fillStyle = '#5a4030'; c.fillRect(-400, 930, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, 930); c.lineTo(W + 400, 930); c.stroke();
      rr(c, 250, 70, 1300, 860, 40); fillStroke(c, '#d8cfb6', INK, 6); rr(c, 300, 110, 1200, 740, 22); fillStroke(c, '#3a3830', INK, 4);
      rr(c, 620, 900, 560, 40, 6); fillStroke(c, '#c9c0a6', INK, 4); c.beginPath(); c.arc(1440, 885, 10, 0, 7); c.fillStyle = '#7dffa0'; c.fill();
      const sx = 330, sy = 136, sw = 1140, sh = 690; c.save(); c.beginPath(); rr(c, sx, sy, sw, sh, 14); c.clip();
      c.fillStyle = '#f4f1e4'; c.fillRect(sx, sy, sw, sh); c.fillStyle = '#e4ddc6'; c.fillRect(sx, sy, sw, 40); T(c, 'http://silkroad…onion', sx + 20, sy + 21, '18px "Special Elite"', '#3a3a3a', 'left');
      c.fillStyle = '#efe8d0'; c.fillRect(sx, sy + 40, sw, 120); T(c, 'Silk Road', sx + 40, sy + 104, '64px "Special Elite"', '#2f6a3a', 'left'); T(c, 'anonymous marketplace', sx + 400, sy + 112, '26px "Special Elite"', '#6a6a5a', 'left');
      c.fillStyle = '#e8e2cc'; c.fillRect(sx, sy + 160, 260, sh - 160); T(c, 'Shop by category', sx + 20, sy + 196, '20px "Special Elite"', INK, 'left');
      ['Drugs', 'Books', 'Digital goods', 'Forgeries', 'Services', 'Money', 'Apparel'].forEach((s, i) => T(c, s, sx + 30, sy + 240 + i * 40, '19px "Special Elite"', '#2f4f8a', 'left'));
      for (let i = 0; i < 6; i++) { const gx = sx + 300 + (i % 3) * 270, gy = sy + 190 + Math.floor(i / 3) * 250; c.strokeStyle = '#b9b29a'; c.lineWidth = 2; c.strokeRect(gx, gy, 240, 220); c.fillStyle = ['#c9b8a0', '#a9c0b0', '#c0b0c9'][i % 3]; c.fillRect(gx + 20, gy + 16, 200, 120);
        if (i % 3 === 0) pills(c, gx + 120, gy + 80, 0.6); else if (i % 3 === 1) passport(c, gx + 120, gy + 76, 0.55); else creditCard(c, gx + 120, gy + 76, 0.6);
        T(c, ['item ' + (i + 1), '', ''][0], gx + 20, gy + 160, '18px "Special Elite"', '#3a3a3a', 'left'); T(c, '₿ ' + (0.5 + i * 0.75).toFixed(2), gx + 20, gy + 192, '20px "Special Elite"', '#2f6a3a', 'left'); }
      c.fillStyle = 'rgba(0,0,0,.06)'; for (let y = sy; y < sy + sh; y += 4) c.fillRect(sx, y, sw, 1.5); c.restore();
      glowSpot(c, 900, 480, 700, 'rgba(200,230,255,.10)');
      // the sticky note: we made a whole video on this
      const nk = easeOut(clamp((t - tV) / 0.5)); if (nk > 0) { c.save(); c.translate(lerp(2200, 1530, nk), 380); c.rotate(0.06); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-190, -170, 400, 400); rr(c, -200, -180, 400, 400, 4); fillStroke(c, '#f6dc6a', INK, 4);
        T(c, 'WE MADE A', 0, -120, '44px "Lilita One"', INK); T(c, 'WHOLE VIDEO', 0, -70, '44px "Lilita One"', INK); T(c, 'ON THIS', 0, -20, '44px "Lilita One"', RED);
        rr(c, -120, 30, 240, 136, 8); fillStroke(c, '#22252b', INK, 4); c.save(); c.translate(-60, 24); c.strokeStyle = '#c9ced6'; c.lineWidth = 7; c.beginPath(); c.arc(0, 74, 16, 0, 7); c.arc(56, 74, 16, 0, 7); c.stroke(); c.beginPath(); c.moveTo(16, 74); c.lineTo(40, 74); c.stroke(); c.restore();
        c.beginPath(); c.moveTo(70, 72); c.lineTo(70, 124); c.lineTo(108, 98); c.closePath(); fillStroke(c, '#fff', INK, 3); c.restore(); }
    }, (c, t, k, L) => { dateTag(c, '2011', L - 0.2); caption(c, 'SILK ROAD', 900, 990, t - B(29, 'silk') + 0.1, 2.4, { size: 72 }); }, 0.06, 0.5);
  }

  { // the trust problem: wary strangers in the alley, nobody's real name
    const t0 = B(30, 0) - 0.1, tTr = B(30, 'trust'), tNo = B(30, 'nobody') - 0.1;
    const tags = ['???', 'x_ghost', 'anon_77', 'N0BODY'];
    add(t0, 'trust', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 600, z: 1.08 }, { x: 960, y: 620, z: 1.15 }); alley(c, t, { priv: 1, shops: 1 });
      [420, 780, 1140, 1500].forEach((x, i) => { const sus = t > tTr - 0.2, look = Math.sin(t * 1.1 + i * 2.1);
        const ch = { ...WARY(i), x, y: FLOOR + 40, s: 0.95, face: look > 0 ? 1 : -1, lookX: look * 4, mood: sus ? (i % 2 ? 'angry' : 'worried') : 'neutral', arms: [0.35 + Math.sin(t * 1.3 + i) * 0.06, i === 2 ? 0.9 : 0.4 + Math.sin(t * 1.1 + i) * 0.06] };
        drawChar(c, ch, t);
        if (i === 2) parcel(c, ...hand(ch, 1, 0.9), 0.4);
        const tg = ap(t, tNo + i * 0.25, 0.3); if (tg > 0) { c.save(); c.translate(x + ch.face * 6, FLOOR + 40 - 130 * 0.95); c.rotate((i % 2 ? 0.08 : -0.07)); c.scale(tg * 0.95, tg * 0.95); rr(c, -62, -40, 124, 80, 8); fillStroke(c, '#fbf7ec', INK, 3); rr(c, -62, -40, 124, 26, 8); fillStroke(c, RED, INK, 3); T(c, 'HELLO', 0, -27, '900 16px "Nunito"', '#fff'); T(c, tags[i], 0, 14, `700 ${tags[i].length > 5 ? 28 : 34}px "Caveat"`, INK); c.restore(); } });
    }, (c, t, k, L) => { caption(c, 'TRUST?', W / 2, 150, t - B(30, 'trust') + 0.05, 9, { size: 96 }); }, 0.14, 0.5);
  }

  { // ripped off, and you can't call the police
    const t0 = B(30, 'and') - 0.1, tR = B(30, 'ripped') - 0.1, tC = B(30, 'call') - 0.2, tP = B(30, 'police');
    add(t0, 'ripped off', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 600, z: 1.14 }, { x: 940, y: 600, z: 1.2 });
      room(c, t, { wall: '#b8a9c4', wall2: '#9686a6', wainscot: 640, floor: '#6b5244', dark: 0.05, lamps: [[880, 120]], items: cc => { windowFrame(cc, 180, 190, 340, 280, t, { trees: true }); frameArt(cc, 650, 260, 160, 120, 'land'); bookshelf(cc, 1640, 260, 220, 380, 3); } });
      plant(c, 120, FLOOR, 1);
      const ch = { ...BUYER, x: 640, y: FLOOR + 30, face: 1, mood: t > tR ? 'shock' : 'neutral', arms: [1.2, 1.2] };
      drawChar(c, ch, t); const [hx, hy] = hand(ch, 1, 1.2);
      // an opened, empty parcel
      c.save(); c.translate(hx + 30, hy - 10); rr(c, -80, -40, 160, 90, 5); fillStroke(c, '#c9955a', INK, 4); c.fillStyle = '#4a3020'; c.fillRect(-72, -40, 144, 18);
      const op = ap(t, t0 + 0.3, 0.5); c.save(); c.translate(-80, -40); c.rotate(-0.4 - op * 0.9); rr(c, 0, -8, 80, 16, 3); fillStroke(c, '#b9854a', INK, 3); c.restore(); c.save(); c.translate(80, -40); c.rotate(0.4 + op * 0.9); rr(c, -80, -8, 80, 16, 3); fillStroke(c, '#b9854a', INK, 3); c.restore(); c.restore();
      if (t > tR + 0.3) T(c, 'EMPTY', hx + 30, hy - 160, '50px "Lilita One"', RED);
      // the phone you can't use
      const pk = easeOut(clamp((t - tC) / 0.4)); if (pk > 0) { c.save(); c.translate(1340, 520 + (1 - pk) * 80); c.globalAlpha = pk; c.rotate(0.04);
        rr(c, -170, -320, 340, 640, 44); fillStroke(c, '#1f2228', INK, 6); rr(c, -150, -284, 300, 568, 18); fillStroke(c, '#e8eef4', INK, 3);
        T(c, 'CALL THE', 0, -220, '44px "Lilita One"', INK); T(c, 'POLICE?', 0, -170, '56px "Lilita One"', '#2f4a8a');
        for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(-80 + q * 80, -70 + r * 76, 30, 0, 7); fillStroke(c, '#d9e2ea', INK, 2.5); T(c, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'][r * 3 + q], -80 + q * 80, -68 + r * 76, '900 26px "Nunito"', INK); }
        c.beginPath(); c.arc(0, 236, 34, 0, 7); fillStroke(c, '#3fae5e', INK, 3); c.restore();
        const xk = clamp((t - tP) / 0.25); if (xk > 0) { c.save(); c.globalAlpha = xk; cross(c, 1340, 470, 2.2 * (2 - xk)); c.restore(); } }
    }, null, 0.06, 0.5);
  }

  // ===== ESCROW: the playground =====
  const tHand = B(31, 'hand'), tChk1 = B(32, 'card') - 0.5, tChk2 = B(32, 'sweets') - 0.5, tSwap = B(32, 'swaps') - 0.1;
  // positions shared by the playground shots
  const kidsAt = (t) => { const w1 = walkTo(t - tHand, 0, 1.0, 430, 780), w2 = walkTo(t - tHand, 0, 1.0, 1500, 1140); return [w1, w2]; };
  const give = (t) => ease(clamp((t - tHand - 0.9) / 0.7));       // items travel kid -> grown-up
  const swap = (t) => ease(clamp((t - tSwap) / 0.9));             // grown-up -> other kid
  function playScene(c, t, o = {}) {
    playground(c, t, o);
    const [w1, w2] = kidsAt(t), g = give(t), sw = swap(t), id = idle(t, 7);
    const sus = t > B(31, 'neither') - 0.2 && t < tSwap + 0.8;
    // grown-up: checks the card (left hand up), then the sweets (right hand up)
    const up1 = sm(t, tChk1, 0.4) * (1 - sm(t, tChk1 + 1.2, 0.4)), up2 = sm(t, tChk2, 0.4) * (1 - sm(t, tChk2 + 1.2, 0.4));
    const gA = [lerp(id.arms[0], 1.05, g) + up1 * 1.1, lerp(id.arms[1], 1.05, g) + up2 * 1.1];
    if (o.cut) { gA[0] = o.cut.arms[0]; gA[1] = o.cut.arms[1]; }
    const G = { ...GROWNUP, x: 960, y: FLOOR + 10, face: o.cut ? o.cut.face : (g > 0 && sw < 1 ? 0 : fc(id, 0)), mood: o.cut ? o.cut.mood : (up1 + up2 > 0.3 ? 'neutral' : 'neutral'), lookY: up1 + up2 > 0.3 ? -6 : 0, lookX: up1 > 0.3 ? -8 : up2 > 0.3 ? 8 : 0, arms: gA };
    const gh = P(c, G, t);
    // kids
    const k1A = [0.1, g < 1 ? (w1.moving ? 0.6 : lerp(0.8, 1.25, clamp((t - tHand - 0.6) / 0.4))) : lerp(0.3, 1.2, sw)], k2A = [0.1, g < 1 ? (w2.moving ? 0.6 : lerp(0.8, 1.25, clamp((t - tHand - 0.6) / 0.4))) : lerp(0.3, 1.2, sw)];
    if (sus && g < 0.5 && !w1.moving) { k1A[1] = 1.6; k2A[1] = 1.6; }
    const happy = sw >= 1 && !o.cut;
    const K1 = { ...KID1, x: w1.x, y: FLOOR + 40, walk: w1.walk, face: 1, mood: o.cut ? o.cut.kid : (happy ? 'smug' : sus ? 'angry' : 'neutral'), arms: o.cut ? [0.1, 1.0] : k1A };
    const K2 = { ...KID2, x: w2.x, y: FLOOR + 40, walk: w2.walk, face: -1, mood: happy ? 'smug' : sus ? 'angry' : 'neutral', arms: k2A };
    const h1 = P(c, K1, t), h2 = P(c, K2, t);
    // the card and the sweets
    const card0 = h1.r, sw0 = h2.r, gl = gh.l, gr = gh.r;
    let cardP, sweetP;
    if (g < 1) { cardP = arc(card0, gl, g, 80); sweetP = arc(sw0, gr, g, 80); }
    else if (sw < 1 || o.cut) { cardP = sw > 0 ? arc(gl, h2.r, sw, 220) : gl; sweetP = sw > 0 ? arc(gr, h1.r, sw, 220) : gr; }
    if (o.cut) { cardP = null; sweetP = h1.r; }
    if (sw >= 1 && !o.cut) { cardP = h2.r; sweetP = h1.r; }
    if (cardP) footballCard(c, cardP[0], cardP[1] - 30, 0.55, -0.1 + up1 * 0.1);
    if (sweetP) sweets(c, sweetP[0], sweetP[1] - 30, 0.55);
    if (o.cut && o.cut.after) o.cut.after(c, gh, h1);
    // ticks as she checks
    const ck1 = clamp((t - B(32, 'card') - 0.1) / 0.25), ck2 = clamp((t - B(32, 'sweets') - 0.1) / 0.25);
    if (ck1 > 0 && sw < 0.2) { c.save(); c.globalAlpha = ck1; tick(c, gl[0] - 40, gl[1] - 130, 0.9); c.restore(); }
    if (ck2 > 0 && sw < 0.2) { c.save(); c.globalAlpha = ck2; tick(c, gr[0] + 40, gr[1] - 130, 0.9); c.restore(); }
    return { G, gh, K1, h1 };
  }
  add(B(31, 0) - 0.1, 'playground swap', (c, t, k, L) => { cam(c, k, { x: 960, y: 620, z: 1.38 }, { x: 960, y: 630, z: 1.48 }); playScene(c, t); },
    (c, t, k, L) => { caption(c, 'ESCROW', W / 2, 140, t - B(31, 'escrow') + 0.1, 2.6, { size: 90 }); }, 0.04, 0.5);
  add(B(32, 0) - 0.1, 'grown-up checks', (c, t, k, L) => { cam(c, k, { x: 960, y: 640, z: 1.5 }, { x: 960, y: 645, z: 1.58 }); playScene(c, t); }, null, 0.04, 0);

  { // the same thing on a dark web market: buyer -> market vault -> vendor
    const t0 = B(33, 0) - 0.1, tG = B(33, 'grown') - 0.2, tPay = B(33, 'pay') - 0.1, tHold = B(33, 'holds') - 0.1, tPost = B(33, 'posts') - 0.1, tRec = B(33, 'received') - 0.3, tRel = B(33, 'releases') - 0.1;
    add(t0, 'escrow diagram', (c, t, k, L) => {
      deskBg(c, '#22283a'); cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 545, z: 1.045 });
      c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, 128, 100, 1680, 900, 10); c.fill(); rr(c, 120, 90, 1680, 900, 10); fillStroke(c, '#f6f0e0', INK, 5);
      c.strokeStyle = 'rgba(80,130,210,.16)'; c.lineWidth = 2; for (let x = 160; x < 1800; x += 50) { c.beginPath(); c.moveTo(x, 92); c.lineTo(x, 988); c.stroke(); } for (let y = 130; y < 990; y += 50) { c.beginPath(); c.moveTo(122, y); c.lineTo(1798, y); c.stroke(); }
      T(c, 'Escrow', 180, 150, '700 72px "Caveat"', '#24305e', 'left');
      { const hk = ap(t, tG, 0.5); if (hk > 0) { c.save(); c.globalAlpha = hk; T(c, 'the market = the grown-up', 960, 200, '700 76px "Caveat"', '#24305e'); footballCard(c, 1450, 190, 0.45, 0.2); sweets(c, 1530, 200, 0.45); c.strokeStyle = '#c7342a'; c.lineWidth = 5; c.beginPath(); c.moveTo(590, 240); c.quadraticCurveTo(960, 262, 1330, 236); c.stroke(); c.restore(); } }
      // labels under each station
      T(c, 'YOU', 360, 950, '44px "Lilita One"', '#2f4a8a'); T(c, 'VENDOR', 1560, 950, '44px "Lilita One"', '#2f4a8a');
      // grown-up = the market, standing behind its vault
      const gk = ap(t, tG, 0.4); if (gk > 0) { c.save(); c.globalAlpha = gk; const id = idle(t, 9); drawChar(c, { ...GROWNUP, x: 960, y: 870, s: 1.05, face: 0, mood: t > tRel + 0.8 ? 'smug' : 'neutral', arms: id.arms }, t); c.restore(); }
      const shut = sm(t, tHold, 0.8); vault(c, 960, 820, 0.85, shut, t);
      if (shut > 0.6) { c.save(); c.translate(1040, 770); c.globalAlpha = clamp((shut - 0.6) / 0.4) * (1 - sm(t, tRel - 0.2, 0.2)); rr(c, -22, -10, 44, 34, 5); fillStroke(c, '#f4c542', INK, 3); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, -10, 14, Math.PI, 0); c.stroke(); c.restore(); }
      // buyer and vendor
      const recUp = sm(t, tRec - 0.1, 0.3) * (1 - sm(t, tRec + 0.9, 0.3));
      const bu = { ...BUYER, x: 360, y: 900, s: 1.1, face: 1, mood: 'neutral', arms: [0.1, t > tPay - 0.4 && t < tPay + 0.5 ? 1.3 : (t > tPost + 1 ? 1.1 : 0.2 + recUp * 1.6)] };
      const hb = P(c, bu, t);
      const rel = ease(clamp((t - tRel) / 0.9)), ve = { ...VENDOR, x: 1560, y: 900, s: 1.1, face: -1, mood: rel >= 1 ? 'smug' : 'neutral', arms: [0.1, (t > tPost - 0.3 && t < tPost + 0.7) || (t > tRel - 0.3) ? 1.3 : 0.2] };
      const hv = P(c, ve, t);
      // arrows
      const arrow = (x0, y0, x1, y1, a, col) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round'; c.setLineDash([22, 18]); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 120, x1, y1); c.stroke(); c.setLineDash([]); const an = Math.atan2(y1 - (Math.min(y0, y1) - 120), x1 - (x0 + x1) / 2); c.translate(x1, y1); c.rotate(an); c.beginPath(); c.moveTo(6, 0); c.lineTo(-26, -18); c.lineTo(-26, 18); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); };
      arrow(470, 560, 860, 660, ap(t, tPay - 0.2, 0.4), '#e0a03a'); arrow(1060, 660, 1450, 560, ap(t, tRel - 0.2, 0.4), '#e0a03a');
      const tag = (s, x, y, a, col = '#c7342a') => { if (a > 0) { c.save(); c.globalAlpha = a; T(c, s, x, y, '700 48px "Caveat"', col); c.restore(); } };
      tag('1. you pay', 640, 470, ap(t, tPay, 0.3)); tag('2. market holds it', 960, 330, ap(t, tHold, 0.3)); tag('3. vendor posts', 1200, 960, ap(t, tPost, 0.3), '#2f6a3a'); tag('5. money released', 1280, 470, ap(t, tRel, 0.3));
      // the coin: buyer -> vault, held, then vault -> vendor
      const pay = ease(clamp((t - tPay) / 0.9));
      if (t > tPay - 0.4) { let p; if (pay < 1) p = arc(hb.r, [960, 800], pay, 260); else if (rel <= 0) p = [960, 800]; else p = arc([960, 800], hv.r, rel, 260); if (!(pay >= 1 && rel <= 0 && shut > 0.8)) btc(c, p[0], p[1], 34); }
      // the parcel along the bottom
      const post = ease(clamp((t - tPost) / 1.4)); if (t > tPost - 0.3) { const p = post < 1 ? [lerp(hv.r[0], hb.r[0] + 40, post), lerp(hv.r[1], hb.r[1], post) - Math.sin(post * Math.PI) * 240] : [hb.r[0] + 30, hb.r[1]]; parcel(c, p[0], p[1], 0.5); }
      // the RECEIVED button above the buyer
      const rk = ap(t, tRec - 0.6, 0.3); if (rk > 0) { const done = t > tRec + 0.15; c.save(); c.translate(360, 420); c.scale(rk * (done && t < tRec + 0.35 ? 0.92 : 1), rk * (done && t < tRec + 0.35 ? 0.92 : 1)); rr(c, -150, -46, 300, 92, 46); fillStroke(c, done ? '#3fae5e' : '#3a7bd5', INK, 4); T(c, done ? 'RECEIVED ✔' : 'RECEIVED', 0, 2, '44px "Lilita One"', '#fff'); c.restore();
        T(c, '4.', 180, 420, '700 48px "Caveat"', '#c7342a'); if (t < tRec + 0.8) { const ck = ap(t, tRec - 0.5, 0.5); cursor(c, lerp(560, 400, ck), lerp(570, 430, ck), 1, done && t < tRec + 0.35 ? 1 : 0); } }
    }, null, 0.04, 0.5);
  }

  { // minus a little cut: the grown-up helps herself to a sweet
    const t0 = B(34, 0) - 0.1, tReach = B(34, 'minus') + 0.1, tUp = B(34, 'the') - 0.4, tEat = B(34, 'sweets') - 0.2;
    add(t0, 'a little cut', (c, t, k, L) => {
      cam(c, k, { x: 880, y: 600, z: 1.6 }, { x: 890, y: 590, z: 1.7 });
      const reach = sm(t, tReach, 0.5), lift = sm(t, tUp, 0.6), eat = t > tEat;
      const arm = lerp(lerp(0.2, 1.15, reach), 2.55, lift);
      const st = playScene(c, t + 40, { cut: { face: -1, mood: eat ? 'smug' : 'neutral', kid: t > tReach + 0.4 ? 'shock' : 'neutral', arms: [0.1, arm], after: (cc, gh) => { if (reach > 0.8 && !eat) { cc.beginPath(); cc.arc(gh.r[0], gh.r[1], 11, 0, 7); fillStroke(cc, '#3fae5e', INK, 3); } } } });
      if (eat) { const e = clamp((t - tEat) / 0.4); c.save(); c.globalAlpha = 1 - e; c.strokeStyle = INK; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(st.G.x - 70, st.G.y - 236 + 20, 20 + i * 12 + e * 20, -0.6, 0.6); c.stroke(); } c.restore(); T(c, 'munch', st.G.x - 160, st.G.y - 330, '700 48px "Caveat"', '#24305e'); }
    }, (c, t, k, L) => { caption(c, 'MINUS A LITTLE CUT', W / 2, 140, t - B(34, 'minus') + 0.05, 9, { size: 72 }); }, 0.05, 0.5);
  }

  { // remember the grown-up: dusk, she's holding everyone's sweets
    const t0 = B(35, 0) - 0.1;
    add(t0, 'remember the grown-up', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 620, z: 1.34 }, { x: 960, y: 590, z: 1.46 });
      playground(c, t, { dusk: 1 });
      // piles of everyone's swaps
      for (let i = 0; i < 7; i++) sweets(c, 700 + (i % 4) * 46 - (i > 3 ? -25 : 0), FLOOR + 10 - (i > 3 ? 70 : 0), 0.6);
      for (let i = 0; i < 6; i++) footballCard(c, 1110 + (i % 3) * 60, FLOOR - 20 - Math.floor(i / 3) * 60, 0.6, (hash(i) - 0.5) * 0.5);
      const id = idle(t, 11), G = { ...GROWNUP, x: 960, y: FLOOR + 10, face: 0, mood: 'smug', arms: [1.0 + id.arms[0] * 0.3, 1.0 + id.arms[1] * 0.3] };
      const gh = P(c, G, t); sweets(c, gh.l[0], gh.l[1] - 34, 0.6); sweets(c, gh.r[0], gh.r[1] - 34, 0.6); sweets(c, 960, gh.l[1] + 10, 0.6);
      glowSpot(c, 960, 380, 300, 'rgba(255,160,120,.25)');
      // kids queueing far left, uneasy
      [400, 580].forEach((x, i) => drawChar(c, { ...(i ? KID2 : KID1), name: 'Q' + i, id: 590 + i, x, y: FLOOR + 40, face: 1, mood: 'worried', arms: [0.1, 0.6] }, t));
    }, (c, t, k, L) => { caption(c, 'IT GOES HORRIBLY WRONG', W / 2, 990, t - B(35, 'horribly') + 0.1, 9, { size: 66, fill: '#ff9a7a' }); }, 0.3, 0.6);
  }

  // ===== CHAPTER THREE =====
  add(B(36, 0) - 0.1, 'ch3 card', (c, t, k, L) => chapterCard(c, t, L, 'THREE', 'How do you pay?', doodleCoin), null, 0.02, 0.4);

  { // not with a bank card: names on it. So, bitcoin.
    const t0 = B(37, 0) - 0.1, tX = B(37, 'card') - 0.1, tN = B(37, 'names') - 0.1, tSo = B(37, 'so') - 0.2, tB = B(37, 'bitcoin') - 0.1;
    add(t0, 'bank card', (c, t, k, L) => {
      deskBg(c, '#1e2a3a'); cam(c, k, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 520, z: 1.06 });
      const out = ease(clamp((t - tSo) / 0.6)), p = easeOut(clamp(L / 0.4));
      if (out < 1) { c.save(); c.globalAlpha = p * (1 - out); creditCard(c, 960 - out * 600, 520 + (1 - p) * 60, 3.2, { name: 'DAVE SMITH', bank: 'NORTHBANK', num: '4417  2290  8812  0921' }); c.restore();
        const nk = clamp((t - tN) / 0.5); if (nk > 0 && out < 0.3) { c.save(); c.globalAlpha = 1 - out * 3; c.strokeStyle = RED; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.ellipse(860, 667, 190, 44, -0.03, -0.3, -0.3 + nk * Math.PI * 2.1); c.stroke(); c.restore(); }
        const xk = clamp((t - tX) / 0.25); if (xk > 0) { c.save(); c.globalAlpha = xk * (1 - out); cross(c, 1300 - out * 600, 280, 1.6 * (2 - xk)); c.restore(); } }
      const id = idle(t, 41); drawChar(c, { ...BUYER, x: 300, y: 1060, s: 1.15, face: 1, mood: t > tN ? 'worried' : 'neutral', lookY: -6, arms: [id.arms[0], t > tB ? lerp(0.3, 2.3, sm(t, tB, 0.4)) : 0.9] }, t);
      const bk = clamp((t - tB) / 0.4); if (bk > 0) { c.save(); c.translate(960, 520); c.scale(pop(bk), pop(bk)); btc(c, 0, 0, 170); c.restore(); glowSpot(c, 960, 520, 420, 'rgba(255,190,90,.3)', bk); }
    }, (c, t, k, L) => { caption(c, 'NAMES ON THEM', W / 2, 960, t - B(37, 'names') + 0.05, B(37, 'so') - B(37, 'names'), { size: 70 }); caption(c, 'BITCOIN', W / 2, 960, t - B(37, 'bitcoin') + 0.05, 9, { size: 80, fill: '#f2a13a' }); }, 0.04, 0.4);
  }

  { // anonymous? almost the opposite
    const t0 = B(38, 0) - 0.1, tA = B(38, 'anonymous') - 0.1, tO = B(38, 'opposite') - 0.2;
    add(t0, 'anonymous?', (c, t, k, L) => {
      deskBg(c, '#1e2a3a'); cam(c, k, { x: 960, y: 520, z: 1.06 }, { x: 960, y: 520, z: 1.12 });
      const wob = Math.sin(t * 2.2) * 0.05; c.save(); c.translate(960, 500); c.rotate(wob); btc(c, 0, 0, 170);
      const fall = clamp((t - tO) / 0.7); c.translate(0, -40 + fall * fall * 700); c.rotate(fall * 1.2); c.globalAlpha = 1 - fall;
      c.beginPath(); c.moveTo(-200, -30); c.quadraticCurveTo(0, -60, 200, -30); c.lineTo(190, 40); c.quadraticCurveTo(0, 20, -190, 40); c.closePath(); fillStroke(c, '#1d1a26', INK, 4);
      [-70, 70].forEach(x => { c.beginPath(); c.ellipse(x, 4, 38, 22, 0, 0, 7); c.fillStyle = '#f2a13a'; c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, 4, 9, 0, 7); c.fill(); });
      c.strokeStyle = '#1d1a26'; c.lineWidth = 10; c.beginPath(); c.moveTo(-196, 0); c.quadraticCurveTo(-240, 30, -250, 80); c.moveTo(196, 0); c.quadraticCurveTo(240, 30, 250, 80); c.stroke(); c.restore();
      stamp(c, 'ALMOST THE OPPOSITE', 960, 840, (t - tO - 0.3), -0.06, '#c7342a', 64);
    }, (c, t, k, L) => { caption(c, 'ANONYMOUS?', W / 2, 140, t - tA, B(38, 'opposite') - tA, { size: 84 }); }, 0.04, 0);
  }

  // ===== the town-hall notebook =====
  const tRows = B(39, 'every') - 0.2, tRowsEnd = B(39, 'codes');
  const rowsK = (t) => 0.12 + 0.88 * clamp((t - tRows) / (tRowsEnd - tRows));
  function townsfolk(c, t, L, o = {}) {
    // two readers at the wall, two walkers crossing in front (same direction, well spaced)
    const id0 = idle(t, 13), id1 = idle(t, 17), point = o.point ? sm(t, o.point, 0.4) * (1 - sm(t, o.point + 1.8, 0.4)) : 0;
    drawChar(c, { ...CROWD(0), x: 700, y: FLOOR, s: 0.9, face: 0, lookY: -9, lookX: Math.sin(t * 0.7) * 6, mood: 'neutral', arms: id0.arms }, t);
    drawChar(c, { ...CROWD(3), x: 1220, y: FLOOR, s: 0.9, face: -1, lookY: -9, mood: 'neutral', arms: [id1.arms[0], lerp(id1.arms[1], 2.6, point)] }, t);
    if (o.walkers !== false) [[CROWD(1), 0.2, -220, 330], [CROWD(5), 1.4, 2140, 1600]].forEach(([who, st, x0, x1]) => { const w = walkTo(L, st, 2.6, x0, x1); drawChar(c, { ...who, x: w.x, y: FLOOR + 120, s: 1.05, walk: w.walk, face: w.moving ? w.face : (Math.sin(t * 0.5 + x1) > 0.6 ? 0 : (x1 < 960 ? 1 : -1)), lookY: w.done ? -9 : 0, mood: 'neutral', arms: w.done ? idle(t, x1).arms : undefined }, t); });
  }
  add(B(38, 'imagine') - 0.1, 'town hall notebook', (c, t, k, L) => {
    cam(c, k, { x: 960, y: 450, z: 1.0 }, { x: 960, y: 430, z: 1.08 }); townHall(c, t, { rows: LEDGER.slice(0, 14), k: rowsK(t) }); townsfolk(c, t, L, { point: nth(39, 'anyone', 2) - 0.3 });
  }, (c, t, k, L) => { caption(c, 'FOREVER', W / 2, 1010, t - B(39, 'forever') + 0.05, 1.6, { size: 72 }); }, 0.05, 0.5);

  { // close on the notebook: not "Dave paid Steve" but "code one paid code two"
    const t0 = B(39, 'the') - 0.1, tCodes = B(39, 'codes') - 0.1, tD = B(40, 'dave') - 0.15, tStrike = nth(40, 'it', 2) - 0.1, tC = B(40, 'code') - 0.15;
    add(t0, 'codes not names', (c, t, k, L) => {
      cam(c, k, { x: 1150, y: 380, z: 1.5 }, { x: 1170, y: 375, z: 1.6 });
      townHall(c, t, { rows: LEDGER.slice(0, 14), k: 1 });
      // highlight the codes
      const hk = clamp((t - tCodes) / 0.3) * (1 - clamp((t - tD + 0.3) / 0.4)); if (hk > 0) { c.save(); c.globalAlpha = hk * 0.45; c.fillStyle = '#f4e04a'; for (let i = 10; i < 14; i++) { rr(c, NB.x + 30 * NB.s, NB.y + (-178 + (i - 10) * 44 - 18) * NB.s, 300 * NB.s, 34 * NB.s, 6); c.fill(); } c.restore(); }
      const s = NB.s, rx = NB.x + 34 * s, ry = (i) => NB.y + (-178 + i * 44) * s;
      const d = typed('Dave → Steve', t, tD, 14), cc2 = typed('CODE 1 → CODE 2', t, tC, 16);
      let pen = null;
      if (d) { T(c, d, rx, ry(4), `${32 * s}px "Caveat"`, '#2a3a7a', 'left'); c.font = `${32 * s}px "Caveat"`; const w = c.measureText(d).width; if (t < tStrike) pen = [rx + w, ry(4)];
        const sk = clamp((t - tStrike) / 0.4); if (sk > 0) { c.strokeStyle = RED; c.lineWidth = 4; c.beginPath(); c.moveTo(rx - 4, ry(4)); c.lineTo(rx - 4 + (w + 8) * sk, ry(4) - 2); c.stroke(); if (sk < 1) pen = [rx - 4 + (w + 8) * sk, ry(4)]; } }
      if (cc2) { T(c, cc2, rx, ry(5), `${32 * s}px "Caveat"`, RED, 'left'); c.font = `${32 * s}px "Caveat"`; const w = c.measureText(cc2).width; if (cc2.length < 15) pen = [rx + w, ry(5)]; }
      // the pen
      const pp = pen || [rx + 230, ry(6) + 10]; c.save(); c.translate(pp[0] + 4, pp[1] - 4); c.rotate(-0.7); rr(c, 0, -7, 120, 14, 6); fillStroke(c, '#2f4a6a', INK, 2.5); c.beginPath(); c.moveTo(0, -7); c.lineTo(-18, 0); c.lineTo(0, 7); c.closePath(); fillStroke(c, '#d4b45a', INK, 2); c.restore();
    }, (c, t, k, L) => { caption(c, 'CODES, NOT NAMES', W / 2, 1000, t - B(39, 'codes') + 0.05, B(40, 'dave') - B(39, 'codes') + 0.2, { size: 70 }); }, 0.05, 0);
  }

  { // a code touches your real name at the exchange
    const t0 = B(41, 0) - 0.1, tCd = B(41, 'codes') - 0.1, tSw = B(41, 'swap') - 0.1, tM = B(41, 'money') - 0.1, tCo = B(41, 'company') - 0.1, tCp = B(41, 'copy') - 0.1, tPp = B(41, 'passport') - 0.1;
    add(t0, 'exchange counter', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 520, z: 1.0 }, { x: 980, y: 520, z: 1.07 });
      exchange(c, t, { copy: clamp((t - tCp) / 0.2) * (1 - clamp((t - tCp - 0.5) / 0.4)), wall: cc => {
        rr(cc, 150, 200, 420, 270, 6); fillStroke(cc, '#fbf5e6', INK, 4); cc.strokeStyle = 'rgba(80,120,190,.35)'; cc.lineWidth = 2; for (let i = 0; i < 5; i++) { cc.beginPath(); cc.moveTo(170, 270 + i * 40); cc.lineTo(550, 270 + i * 40); cc.stroke(); }
        T(cc, 'TOWN NOTEBOOK', 360, 232, '26px "Lilita One"', '#7a3a2a'); [['CODE 7 → CODE 3', 268], ['CODE 1 → CODE 2', 308], ['CODE 2 → COIN EXCHANGE', 348], ['CODE 9 → CODE 20', 388]].forEach(([s, y]) => T(cc, s, 180, y, '32px "Caveat"', '#2a3a7a', 'left'));
        const ck = clamp((t - tCd) / 0.5); if (ck > 0) { cc.strokeStyle = RED; cc.lineWidth = 5; cc.beginPath(); cc.ellipse(250, 348, 82, 22, 0, 0, ck * 6.3); cc.stroke(); } } });
      // the clerk behind the counter
      const coUp = sm(t, tCo, 0.5), id = idle(t, 19);
      const CL = { ...CROWD(2), name: 'Clerk', id: 585, x: 1240, y: FLOOR - 70, face: -1, mood: 'neutral', arms: [id.arms[0], t > tSw + 0.5 && t < tM + 0.6 ? 1.6 : lerp(id.arms[1], 2.4, coUp)] };
      const hc = P(c, CL, t);
      exchangeCounter(c);
      // you
      const swA = t > tSw - 0.3 && t < tM + 1.2 ? 1.5 : 0.2;
      const YOU = { ...BUYER, x: 760, y: FLOOR + 80, s: 1.05, face: 1, mood: t > tPp ? 'worried' : 'neutral', arms: [0.1, swA] };
      const hy = P(c, YOU, t);
      // coin across, cash back
      const cg = ease(clamp((t - tSw) / 0.8)); if (t > tSw - 0.3 && t < tM) btc(c, ...arc(hy.r, [1110, 660], cg, 40), 30);
      const mg = ease(clamp((t - tM) / 0.7)); if (t > tM) cashStack(c, ...arc([1110, 660], hy.r, mg, 40), 0.7);
      // the passport, held up and copied
      if (coUp > 0) { const pp = [hc.r[0] - 200, hc.r[1] + 10]; passportOpen(c, pp[0], pp[1], 0.55 + coUp * 0.15, { name: 'DAVE SMITH', who: BUYER, rot: -0.05 }); flash(c, t - tCp, 0.35); }
      // a red string: CODE 2 -> your passport
      const sk = clamp((t - tPp) / 0.6); if (sk > 0 && coUp > 0) { const a = [332, 348], b = [hc.r[0] - 300, hc.r[1] - 20]; c.save(); c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, 120, lerp(a[0], b[0], sk), lerp(a[1], b[1], sk) - Math.sin(sk * Math.PI) * 120 * (1 - sk)); c.stroke(); c.restore(); }
    }, (c, t, k, L) => { caption(c, 'YOUR REAL NAME', W / 2, 1000, t - B(41, 'real') + 0.05, 2.6, { size: 70 }); caption(c, 'CODE 2 = DAVE SMITH', W / 2, 1000, t - B(41, 'passport') - 0.2, 9, { size: 70, fill: '#ff9a7a' }); }, 0.05, 0.5);
  }

  // ===== JAMES ZHONG =====
  const tWd = B(43, 'if') - 0.1;
  { // Jong, 2012, finds a bug in the withdraw button
    const t0 = B(42, 0) - 0.1, tBug = B(43, 'bug') - 0.2;
    add(t0, 'jong 2012', (c, t, k, L) => {
      cam(c, k, { x: 1000, y: 580, z: 1.22 }, { x: 1040, y: 570, z: 1.3 });
      jongRoom(c, t);
      const ty = Math.sin(t * 16), ty2 = Math.sin(t * 13 + 1);
      drawChar(c, { ...JONG, x: 920, y: FLOOR, face: 1, mood: t > tBug + 0.3 ? 'smug' : 'neutral', arms: [1.5 + ty * 0.08, 1.6 + ty2 * 0.08], glow: { color: 'rgba(110,220,255,.45)', side: 1 } }, t);
      jongDesk(c, t);
      // callout: what's on his screen
      const ck = easeOut(clamp((t - tBug + 0.3) / 0.4)); if (ck > 0) { c.save(); c.translate(1290, 330); c.scale(ck, ck);
        c.beginPath(); c.moveTo(-120, 120); c.lineTo(-200, 230); c.lineTo(-40, 120); fillStroke(c, '#f4f1e4', INK, 4);
        rr(c, -240, -150, 480, 280, 14); fillStroke(c, '#f4f1e4', INK, 5); T(c, 'Silk Road · my account', -210, -110, '24px "Special Elite"', '#2f6a3a', 'left');
        rr(c, -150, -40, 300, 100, 14); fillStroke(c, '#3fae5e', INK, 4); T(c, 'WITHDRAW', 0, 12, '50px "Lilita One"', '#fff');
        const bk = ap(t, tBug, 0.3); if (bk > 0) { c.save(); c.translate(120 + Math.sin(t * 3) * 10, 50); c.scale(bk, bk); c.fillStyle = '#c7342a'; c.beginPath(); c.ellipse(0, 0, 22, 30, 0.3, 0, 7); fillStroke(c, '#c7342a', INK, 3); c.beginPath(); c.arc(-8, -28, 12, 0, 7); fillStroke(c, INK, INK, 2); c.strokeStyle = INK; c.lineWidth = 3; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-20, i * 14); c.lineTo(-38, i * 18); c.moveTo(20, i * 14); c.lineTo(38, i * 18); c.stroke(); } c.restore(); }
        c.restore(); }
    }, (c, t, k, L) => { nameCard(c, 'JAMES ZHONG', 'SILK ROAD 2012', t - B(42, 'james') + 0.1); dateTag(c, 'SEPTEMBER 2012', t - B(43, 0) + 0.1); caption(c, 'A BUG', 1240, 1000, t - B(43, 'bug'), B(43, 'if') - B(43, 'bug'), { size: 72, fill: '#ff8a7a' }); }, 0.1, 0.5);
  }

  { // hammering WITHDRAW: paid again, and again, and again
    const tPr = B(43, 'pressed') - 0.1, ag = [nth(43, 'again', 1), nth(43, 'again', 2), nth(43, 'again', 3)];
    const P = 0.3, clicks = (t) => Math.max(0, Math.floor((t - tPr) / P) + 1) * (t > tPr ? 1 : 0);   // calm steady clicking (QA flagged a per-frame list pop at 0.13 s)
    add(tWd, 'withdraw button', (c, t, k, L) => {
      deskBg(c, '#141a26'); cam(c, k, { x: 960, y: 500, z: 1.0 }, { x: 960, y: 500, z: 1.06 });
      monitor(c, 300, 90, 1320, 740, ([x, y, w, h]) => {
        c.fillStyle = '#f4f1e4'; c.fillRect(x, y, w, h); c.fillStyle = '#efe8d0'; c.fillRect(x, y, w, 100); T(c, 'Silk Road', x + 40, y + 52, '56px "Special Elite"', '#2f6a3a', 'left'); T(c, 'my account', x + 380, y + 60, '28px "Special Elite"', '#6a6a5a', 'left');
        T(c, 'Withdraw bitcoin', x + 80, y + 170, '34px "Special Elite"', INK, 'left'); rr(c, x + 80, y + 210, 560, 56, 6); fillStroke(c, '#fff', '#8a8470', 2.5); T(c, '1Jx7… (my address)', x + 100, y + 239, '26px "Special Elite"', '#6a6a5a', 'left');
        const n = clicks(t), down = t > tPr && ((t - tPr) % P) < 0.1;
        c.save(); c.translate(x + 360, y + 400); c.scale(down ? 0.94 : 1, down ? 0.94 : 1); rr(c, -230, -64, 460, 128, 20); fillStroke(c, down ? '#2f8a4a' : '#3fae5e', INK, 5); T(c, 'WITHDRAW', 0, 6, '72px "Lilita One"', '#fff'); c.restore();
        cursor(c, x + 470 + (down ? 4 : 0), y + 420 + (down ? 4 : 0), 1.6, down ? 1 : 0);
        // toasts stacking on the right
        T(c, 'Sent: ' + n, x + w - 60, y + 160, '900 40px "Nunito"', n ? '#c7342a' : '#6a6a5a', 'right');
        c.save(); c.beginPath(); c.rect(x + 760, y + 200, w - 790, h - 220); c.clip();
        const fr = t > tPr ? clamp((((t - tPr) % P)) / 0.2) : 1, sl = (1 - (1 - fr) * (1 - fr)) * 66 - 66;   // whole stack eases down one row per click
        for (let i = Math.max(0, n - 8); i < n; i++) { const yy = y + 230 + (n - 1 - i) * 66 + sl; c.globalAlpha = i === n - 1 ? fr : 1; rr(c, x + 780, yy, w - 830, 54, 10); fillStroke(c, '#dff3e2', INK, 2.5); T(c, '✔ withdrawal sent', x + 800, yy + 28, '800 26px "Nunito"', '#2f6a3a', 'left'); }
        c.globalAlpha = 1;
        c.restore();
        ag.forEach((a, i) => { const pk = clamp((t - a + 0.1) / 0.3); if (pk > 0) { c.save(); c.translate(x + 200 + i * 260, y + 600); c.rotate(-0.1 + i * 0.08); c.scale(pop(pk), pop(pk)); rr(c, -110, -42, 220, 84, 12); fillStroke(c, '#f4c542', INK, 4); T(c, 'PAID!', 0, 4, '54px "Lilita One"', INK); c.restore(); } });
      });
    }, null, 0.05, 0);
  }

  { // 140+ withdrawals, about fifty thousand bitcoin pour out
    const t0 = B(44, 0) - 0.1, tF = B(44, 'fired') - 0.1, t140 = B(44, 'forty') + 0.3, tWalk = B(44, 'walked') - 0.1;
    const N = 90, launch = (i) => tF + i * 0.065;
    add(t0, 'coins flood', (c, t, k, L) => {
      cam(c, k, { x: 1150, y: 600, z: 1.12 }, { x: 1170, y: 610, z: 1.2 });
      jongRoom(c, t);
      // the pile grows as coins land
      let landed = 0; for (let i = 0; i < N; i++) if (t > launch(i) + 0.9) landed++;
      const ph = landed / N; if (ph > 0) { c.beginPath(); c.ellipse(1450, FLOOR + 10, 60 + 260 * ph, 30 + 150 * ph, 0, Math.PI, 0); fillStroke(c, '#e0901a', INK, 4); for (let i = 0; i < landed; i++) { const a = hash(i * 3.3) * Math.PI, r = hash(i * 7.1) * 0.9; btc(c, 1450 + Math.cos(a) * (60 + 260 * ph) * r, FLOOR + 10 - Math.sin(a) * (30 + 150 * ph) * r, 18); } }
      const win = t > tWalk;
      drawChar(c, { ...JONG, x: 920, y: FLOOR, face: win ? 0 : 1, mood: win ? 'smug' : (t > tF + 1 ? 'shock' : 'neutral'), arms: win ? [2.5, 2.5] : [1.5 + Math.sin(t * 22) * 0.1, 1.6 + Math.sin(t * 19 + 1) * 0.1], glow: { color: 'rgba(110,220,255,.45)', side: 1 } }, t);
      jongDesk(c, t);
      for (let i = 0; i < N; i++) { const u = (t - launch(i)) / 0.9; if (u <= 0 || u >= 1) continue; const end = [1450 + (hash(i * 5) - 0.5) * 420, FLOOR - 10 - hash(i * 9) * 100]; const p = arc([1150, FLOOR - 250], end, u, 220 + hash(i) * 120); btc(c, p[0], p[1], 20); }
      glowSpot(c, 1150, FLOOR - 250, 220, 'rgba(255,200,90,.35)', clamp((t - tF) / 0.5));
    }, (c, t, k, L) => {
      const n = t < tF ? 0 : t < t140 ? Math.floor(140 * easeInOut(clamp((t - tF) / (t140 - tF)))) : 140, pk = ap(t, tF - 0.3, 0.3);
      if (pk > 0) { c.save(); c.globalAlpha = pk; rr(c, 1380, 60, 480, 170, 14); fillStroke(c, '#141a26', INK, 5); T(c, 'WITHDRAWALS', 1620, 104, '900 32px "Nunito"', '#9fb0c8'); T(c, t >= t140 ? '140+' : String(n), 1620, 172, '84px "Lilita One"', '#7dffc0'); c.restore(); }
      caption(c, '≈ 50,000 BITCOIN', W / 2, 990, t - B(44, 'fifty') + 0.05, 9, { size: 78, fill: '#f2a13a' });
    }, 0.1, 0);
  }

  { // yes: somebody robbed the drug market
    const t0 = B(45, 0) - 0.1;
    add(t0, 'robbed the drug market', (c, t, k, L) => {
      cam(c, k, { x: 980, y: 570, z: 1.38 }, { x: 960, y: 560, z: 1.48 });
      vendorRoom(c, t);
      drawChar(c, { ...VENDOR, x: 780, y: 800, s: 1.1, face: 0, mood: 'shock', arms: [2.7, 2.7], glow: { color: 'rgba(110,200,255,.35)', side: 1 } }, t);
      vendorDesk(c, t, { screen: (cc, x, y, w, h) => { cc.fillStyle = '#3a0f14'; cc.fillRect(x, y, w, h); const bl = Math.floor(t * 3) % 2; cc.beginPath(); cc.moveTo(x + w / 2, y + 30); cc.lineTo(x + w / 2 + 70, y + 150); cc.lineTo(x + w / 2 - 70, y + 150); cc.closePath(); fillStroke(cc, bl ? '#ff5a4a' : '#c7342a', INK, 4); T(cc, '!', x + w / 2, y + 112, '72px "Lilita One"', '#fff'); } });
    }, (c, t, k, L) => { caption(c, 'SOMEBODY ROBBED\nTHE DRUG MARKET', W / 2, 160, t - B(45, 'somebody') + 0.2, 9, { size: 70 }); }, 0.1, 0.4);
  }

  { // nine years: nothing. But the notebook never forgets.
    const t0 = B(46, 0) - 0.1, tY0 = B(46, 'nine'), tY1 = B(46, 'happened') + 0.5, tNb = B(46, 'notebook') - 0.2;
    add(t0, 'nine years', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 450, z: 1.04 }, { x: 960, y: 430, z: 1.12 });
      const yk = clamp((t - tY0) / (tY1 - tY0)), yr = 2012 + Math.floor(yk * 9.999), fl = (yk * 9.999) % 1;
      townHall(c, t, { rows: LEDGER.slice(0, 14), k: 1, glow: sm(t, tNb, 0.6), calendar: cc => {
        rr(cc, 388, 560, 144, 170, 6); fillStroke(cc, '#efe6d2', INK, 4); rr(cc, 388, 560, 144, 46, 6); fillStroke(cc, RED, INK, 4); T(cc, 'YEAR', 460, 584, '28px "Lilita One"', '#fff');
        T(cc, String(Math.min(2021, yr)), 460, 668, '48px "Lilita One"', INK);
        if (yk > 0 && yk < 1) { cc.save(); cc.translate(460, 606); cc.scale(1, 1 - fl); cc.globalAlpha = 1 - fl; rr(cc, -72, 0, 144, 124, 4); fillStroke(cc, '#f6efdd', INK, 3); T(cc, String(Math.max(2012, yr - 1 + 1)), 0, 62, '48px "Lilita One"', INK); cc.restore(); } } });
      if (t > tNb) { c.save(); c.globalAlpha = sm(t, tNb, 0.5); c.strokeStyle = '#f4c542'; c.lineWidth = 6; c.setLineDash([16, 12]); c.lineDashOffset = -t * 30; rr(c, NB.x - 430 * NB.s, NB.y - 290 * NB.s, 860 * NB.s, 580 * NB.s, 16); c.stroke(); c.restore(); }
      townsfolk(c, t, L, { walkers: false });
      // a cleaner sweeping through the years
      const sw = walkTo(L, 0.2, 5.5, 2050, 1560); drawChar(c, { ...CROWD(6), x: sw.x, y: FLOOR + 110, s: 0.95, walk: sw.walk, face: -1, mood: 'neutral', arms: [0.5 + Math.sin(t * 5) * 0.25, 0.7 + Math.sin(t * 5) * 0.25] }, t);
    }, (c, t, k, L) => { caption(c, 'NOTHING HAPPENED', W / 2, 1010, t - B(46, 'nothing') + 0.05, B(46, 'but') - B(46, 'nothing'), { size: 70 }); caption(c, 'IT NEVER FORGETS', W / 2, 1010, t - B(46, 'never') + 0.05, 9, { size: 70, fill: '#f4c542' }); }, 0.06, 0.5);
  }

  { // investigators follow the trail of notebook lines to Jong
    const t0 = B(46, 'investigators') - 0.1, tF = B(46, 'followed') - 0.2, tJ = B(46, 'jong') - 0.2;
    const NODES = [[280, 260, 'CODE 6 → CODE 88'], [620, 470, 'CODE 88 → CODE 14'], [960, 250, 'CODE 14 → CODE 61'], [1300, 480, 'CODE 61 → CODE 30'], [1640, 260, 'CODE 30 → CODE 72'], [1980, 470, 'small payment']];
    add(t0, 'following the coins', (c, t, k, L) => {
      cam(c, k, { x: 900, y: 540, z: 1.0 }, { x: 1700, y: 540, z: 1.02 });
      c.fillStyle = '#fbf5e6'; c.fillRect(-400, -400, 3200, H + 800); c.strokeStyle = 'rgba(80,120,190,.3)'; c.lineWidth = 2; for (let y = 60; y < 1100; y += 56) { c.beginPath(); c.moveTo(-400, y); c.lineTo(2800, y); c.stroke(); } c.strokeStyle = 'rgba(220,80,80,.45)'; c.beginPath(); c.moveTo(60, -400); c.lineTo(60, 1500); c.stroke();
      const pr = clamp((t - tF) / (tJ - tF)) * (NODES.length - 1);
      // red marker trail
      c.save(); c.strokeStyle = RED; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(NODES[0][0] - 30, NODES[0][1]);
      for (let i = 1; i < NODES.length; i++) { const f = clamp(pr - (i - 1)); if (f <= 0) break; const a = NODES[i - 1], b = NODES[i]; c.lineTo(lerp(a[0] - 30, b[0] - 30, f), lerp(a[1], b[1], f)); } c.stroke(); c.restore();
      NODES.forEach(([x, y, s], i) => { const on = pr >= i - 0.02; if (on) { rr(c, x - 12, y - 34, (i === NODES.length - 1 ? 250 : 400), 64, 10); c.fillStyle = 'rgba(244,224,74,.35)'; c.fill(); } T(c, s, x, y, '700 52px "Caveat"', i === NODES.length - 1 ? (on ? RED : '#2a3a7a') : '#2a3a7a', 'left'); c.beginPath(); c.arc(x - 30, y, 13, 0, 7); fillStroke(c, on ? RED : '#fbf5e6', INK, 3); });
      // the payment links to Jong
      const jk = clamp((t - tJ) / 0.4); if (jk > 0) { c.save(); c.strokeStyle = RED; c.lineWidth = 8; c.beginPath(); c.moveTo(2240, 470); c.lineTo(lerp(2240, 2330, jk), lerp(470, 360, jk)); c.stroke(); c.restore(); photo(c, 2380, 290, 0.85 * pop(jk), JONG, 0.05); if (jk >= 1) T(c, 'JONG', 2380, 432, '52px "Lilita One"', RED); stamp(c, 'MATCH', 2380, 540, t - tJ - 0.4, -0.12, '#c7342a', 50); }
      // two investigators walking along under the trail
      const cx = lerp(900, 1700, easeInOut(k)), wk = L * 2.2;
      [[AGENT, -170], [AGENT2, 120]].forEach(([who, dx], i) => { const ch = { ...who, x: cx + dx - 300, y: 1040, s: 0.85, walk: k < 0.98 ? wk + i : 0, face: 1, mood: 'neutral', lookY: -6, arms: i ? [0.1, 1.5] : undefined }; const hh = P(c, ch, t);
        if (i) { c.save(); c.translate(hh.r[0] + 26, hh.r[1] - 20); c.strokeStyle = '#5a3a24'; c.lineWidth = 10; c.beginPath(); c.moveTo(-26, 20); c.lineTo(-6, 0); c.stroke(); c.beginPath(); c.arc(12, -16, 26, 0, 7); c.fillStyle = 'rgba(200,230,255,.5)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.restore(); } });
    }, null, 0.03, 0.5);
  }

  { // November 2021: agents search his house in Georgia
    const t0 = B(47, 0) - 0.1, tK = B(47, 'searched') - 0.1;
    add(t0, 'search warrant', (c, t, k, L) => {
      cam(c, k, { x: 1000, y: 560, z: 1.06 }, { x: 980, y: 560, z: 1.12 });
      suburbHouse(c, t, { day: true });
      const open = clamp((t - tK - 0.8) / 0.4); if (open > 0) { c.save(); c.globalAlpha = open; rr(c, 830, FLOOR - 230, 140, 230, 4); fillStroke(c, '#3a2a20', INK, 4); c.restore(); rr(c, 830, FLOOR - 230, lerp(140, 26, open), 230, 4); fillStroke(c, '#7a2f2a', INK, 4); }
      [0, 1, 2].forEach(i => { const w = walkTo(L, 0.1 + i * 0.3, 1.8, 1500 + i * 190, 1020 + i * 190); const knock = i === 0 && w.done && t > tK && t < tK + 0.9;
        drawChar(c, { ...RAID(i), x: w.x, y: FLOOR + 30, s: 0.85, walk: w.walk, face: -1, mood: 'neutral', arms: knock ? [0.1, 1.6 + Math.sin(t * 18) * 0.2] : (w.done ? [0.1, 0.3] : undefined) }, t); });
      policeCar(c, 1700, FLOOR + 250, t, { lights: true, s: 0.95, face: -1 });
    }, (c, t, k, L) => { dateTag(c, 'NOVEMBER 2021 · GEORGIA', L - 0.2); }, 0.06, 0.5);
  }

  { // the bathroom cupboard: blankets, a popcorn tin, a tiny computer
    const t0 = B(47, 'they') - 0.1, tO = B(47, 'found') - 0.2, tT = B(47, 'tiny') - 0.1, tBl = B(47, 'blankets') - 0.3, tP = B(47, 'popcorn') - 0.2, tBa = B(47, 'bathroom') - 0.2;
    add(t0, 'popcorn tin', (c, t, k, L) => {
      cam(c, k, { x: 1100, y: 520, z: 1.08 }, { x: 1160, y: 520, z: 1.16 });
      bathroom(c, t);
      const open = sm(t, tO, 0.6), lift = sm(t, tBl, 0.7), take = sm(t, tBa, 0.7);
      // the agent opening the cupboard
      const reach = t < tO + 0.7 ? lerp(0.3, 1.5, sm(t, tO - 0.4, 0.4)) : (t > tBl - 0.3 && t < tBl + 0.8 ? 1.5 : (take > 0 ? lerp(1.5, 1.3, take) : 0.4));
      const A = { ...RAID(0), x: 1040 - take * 80, y: FLOOR + 20, face: 1, mood: t > tP + 0.2 ? 'shock' : 'neutral', arms: [0.1, reach] };
      cupboard(c, 1240, open, cc => {
        // top shelf: towels; middle: blankets hiding the tin
        ['#e9e2d4', '#9fc0cf', '#e07a8a'].forEach((col, i) => { rr(cc, 1270, 380 - i * 40, 280, 38, 10); fillStroke(cc, col, INK, 3); });
        if (take < 0.05) popcornTin(cc, 1410, 560, 0.5, 0);
        ['#c9783a', '#7d6ab8', '#3f6f5a'].forEach((col, i) => { const dx = lift * (380 + i * 6), dy = lift * (FLOOR - 50 - i * 38 - (580 - i * 42)); rr(cc, 1270 + dx, 580 - i * 42 + dy, 280, 40, 12); fillStroke(cc, col, INK, 3); cc.strokeStyle = 'rgba(255,255,255,.35)'; cc.lineWidth = 3; cc.beginPath(); cc.moveTo(1290 + dx, 592 - i * 42 + dy); cc.lineTo(1530 + dx, 592 - i * 42 + dy); cc.stroke(); });
        ['#d8cfbd', '#c9c2b0'].forEach((col, i) => { rr(cc, 1280 + i * 120, 740, 100, 80, 6); fillStroke(cc, col, INK, 3); });
      });
      const ha = P(c, A, t);
      if (take > 0) { const p = [lerp(1410, ha.r[0] + 20, take), lerp(560, ha.r[1] - 40, take)]; popcornTin(c, p[0], p[1], 0.5, sm(t, tBa + 0.6, 0.4)); if (t > tBa + 0.8) circuitBoard(c, p[0], p[1] - 90, 0.6, ap(t, tBa + 0.8, 0.4)); }
      if (t > tP && take < 0.05) glowSpot(c, 1410, 560, 160, 'rgba(255,230,150,.45)', ap(t, tP, 0.3));
      // callout: the tiny computer
      const tk = easeOut(clamp((t - tT) / 0.35)) * (1 - sm(t, tBl - 0.2, 0.3)); if (tk > 0) { c.save(); c.translate(660, 330); c.scale(tk, tk); c.beginPath(); c.arc(0, 0, 170, 0, 7); fillStroke(c, '#20262e', INK, 6); circuitBoard(c, 0, 0, 1.3, 1); c.restore(); }
    }, (c, t, k, L) => { caption(c, 'A TINY COMPUTER', 560, 140, t - B(47, 'tiny') + 0.05, B(47, 'blankets') - B(47, 'tiny'), { size: 60 }); caption(c, 'A POPCORN TIN', W / 2, 1000, t - B(47, 'popcorn') + 0.05, 9, { size: 70 }); }, 0.06, 0.5);
  }

  { // $3.36 billion
    const t0 = B(48, 0) - 0.1, tW = B(48, 'worth') - 0.1, tBn = B(48, 'billion') - 0.1;
    add(t0, '3.36 billion', (c, t, k, L) => {
      deskBg(c, '#141824'); cam(c, k, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 540, z: 1.08 });
      glowSpot(c, 960, 640, 520, 'rgba(255,220,140,.35)');
      c.fillStyle = 'rgba(255,240,200,.07)'; c.beginPath(); c.moveTo(860, -300); c.lineTo(1060, -300); c.lineTo(1260, 900); c.lineTo(660, 900); c.fill();
      rr(c, 780, 760, 360, 60, 6); fillStroke(c, '#d8cfbd', INK, 4); rr(c, 820, 820, 280, 220, 4); fillStroke(c, '#c9c0aa', INK, 4);
      popcornTin(c, 960, 640, 1.0, 1); circuitBoard(c, 960, 440, 1.0, 1);
      // evidence tag
      c.save(); c.translate(1080, 620); c.rotate(0.15); rr(c, 0, 0, 140, 64, 6); fillStroke(c, '#f3e6c8', INK, 3); T(c, 'EVIDENCE', 70, 33, '900 22px "Nunito"', RED); c.restore();
      for (let i = 0; i < 14; i++) { const ph = (t * 0.4 + hash(i)) % 1; c.save(); c.globalAlpha = Math.sin(ph * Math.PI); btc(c, 960 + Math.sin(i * 2.3 + t) * (120 + i * 18), 440 - ph * 260, 16 + hash(i * 3) * 10); c.restore(); }
      const id = idle(t, 23), sh = t > tBn;
      drawChar(c, { ...AGENT, x: 480, y: FLOOR + 60, face: 1, mood: sh ? 'shock' : 'neutral', arms: [id.arms[0], lerp(0.2, 1.3, sm(t, t0 + 0.4, 0.5))] }, t);
      drawChar(c, { ...AGENT2, x: 1440, y: FLOOR + 60, face: -1, mood: sh ? 'shock' : 'neutral', arms: sh ? [2.6, 2.6] : id.arms }, t);
    }, (c, t, k, L) => {
      const ck = clamp((t - tW) / (tBn - tW + 0.3)), v = Math.floor(3360000000 * easeOut(ck) / 1e6) * 1e6;
      if (t > tW && t < tBn + 0.3) textOutlined(c, '$' + v.toLocaleString('en-US'), W / 2, 170, { size: 110, fill: '#7dffa0' });
      if (t >= tBn + 0.3) { const p = pop(clamp((t - tBn - 0.3) / 0.35)); c.save(); c.translate(W / 2, 170); c.scale(p, p); textOutlined(c, '$3.36 BILLION', 0, 0, { size: 140, fill: '#7dffa0' }); c.restore(); }
    }, 0.06, 0.5);
  }

  // ===== MIXERS: the cloakroom =====
  { // criminals feed coins into a mixer to break the trail
    const t0 = B(49, 0) - 0.1;
    add(t0, 'mixer', (c, t, k, L) => {
      deskBg(c, '#1c2030'); cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.05 });
      // the machine
      rr(c, 760, 300, 400, 460, 30); fillStroke(c, '#5a6f86', INK, 5); c.beginPath(); c.moveTo(780, 200); c.lineTo(980, 200); c.lineTo(920, 310); c.lineTo(840, 310); c.closePath(); fillStroke(c, '#7d8794', INK, 4);
      c.save(); c.translate(960, 520); c.beginPath(); c.arc(0, 0, 150, 0, 7); fillStroke(c, '#20262e', INK, 5); c.clip(); c.rotate(t * 4); for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); btc(c, 80, 0, 26); } c.restore();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5; c.beginPath(); c.arc(960, 520, 120, t * 4, t * 4 + 1.6); c.stroke();
      rr(c, 820, 680, 280, 56, 8); fillStroke(c, '#f4c542', INK, 4); T(c, 'MIXER', 960, 710, '44px "Lilita One"', INK);
      // coins in (with their codes) and out (scattered)
      for (let i = 0; i < 6; i++) { const u = ((t - t0) * 0.6 + i / 6) % 1; const p = arc([420, 300], [880, 220], u, 120); btc(c, p[0], p[1], 22); }
      for (let i = 0; i < 10; i++) { const u = ((t - t0) * 0.7 + i / 10) % 1; const end = [1450 + (hash(i) - 0.5) * 500, 260 + hash(i * 5) * 560]; const p = arc([1160, 560], end, u, 100); c.save(); c.globalAlpha = 1 - u * 0.4; btc(c, p[0], p[1], 20); c.restore(); }
      ['CODE ?', 'CODE ?', 'CODE ?', 'CODE ?'].forEach((s, i) => T(c, s, 1560 + (i % 2) * 160, 300 + i * 140, '700 40px "Caveat"', '#9fb0c8'));
      const id = idle(t, 29); const V = { ...VENDOR, x: 330, y: 940, s: 1.0, face: 1, mood: 'smug', arms: [id.arms[0], 1.5 + Math.sin(t * 3) * 0.2] }; drawChar(c, V, t);
    }, (c, t, k, L) => { caption(c, 'MIXERS', W / 2, 980, t - B(49, 'mixers') + 0.05, 9, { size: 84 }); }, 0.05, 0.5);
  }

  { // the cloakroom: coats thrown on a pile, everyone leaves in a different coat of the same size
    const t0 = B(49, 'think') - 0.1, tTh = B(49, 'thrown') - 0.2, tBack = B(49, 'leave') - 0.4, tGo = B(49, 'same') - 0.1;
    const X = [300, 480, 660];
    add(t0, 'cloakroom', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 900, y: 540, z: 1.06 });
      const nThrown = [0, 1, 2].filter(i => t > tTh + i * 0.3 + 0.6).length;
      cloakroom(c, t, { pile: 0.3 + 0.7 * nThrown / 3 });
      const id = idle(t, 31), back = sm(t, tBack - 0.2, 0.4) * (1 - sm(t, tBack + 1.2, 0.3));
      drawChar(c, { ...ATT, x: 1000, y: FLOOR - 40, face: 0, mood: 'neutral', arms: [lerp(id.arms[0], 2.2, back), lerp(id.arms[1], 2.2, back * (Math.sin(t * 10) > 0 ? 1 : 0.6))] }, t);
      cloakCounter(c);
      X.forEach((x0, i) => {
        const thr = t - tTh - i * 0.3, threw = thr > 0.25, gets = t > tBack + i * 0.25 + 0.6;
        const w = walkTo(t - tGo, 0, 2.2, x0, x0 - 900);
        const col = gets ? COATS[(i + 1) % 3] : (threw ? '#e9e2d4' : COATS[i]);
        const ch = { ...CROWD(i + 7), name: 'Guest' + i, id: 600 + i, x: w.x, y: FLOOR + 70, s: 0.95, outfit: threw && !gets ? 'tee' : 'shirt', color: col, walk: w.walk, face: w.moving ? -1 : (gets ? 0 : 1), mood: gets ? 'smug' : 'neutral', arms: thr > -0.2 && thr < 0.4 ? [0.1, 2.4] : undefined };
        const hh = P(c, ch, t);
        if (thr > 0.25 && thr < 0.85) { const u = (thr - 0.25) / 0.6; coat(c, ...arc(hh.r, [1170, 590], u, 220), 0.8, COATS[i], u * 5); }
        const rb = t - (tBack + i * 0.25); if (rb > 0 && rb < 0.6) { coat(c, ...arc([1170, 560], [x0, FLOOR - 90], rb / 0.6, 240), 0.8, COATS[(i + 1) % 3], rb * 6); }
      });
    }, (c, t, k, L) => { caption(c, 'A DIFFERENT COAT, SAME SIZE', W / 2, 1000, t - B(49, 'different') + 0.05, 9, { size: 62 }); }, 0.06, 0.5);
  }

  { // so the police arrest the cloakroom
    const t0 = B(50, 0) - 0.1, tA = B(50, 'arrest') - 0.2, tC = B(50, 'cloakroom') - 0.1;
    add(t0, 'arrest the cloakroom', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 550, z: 1.05 }, { x: 960, y: 540, z: 1.12 });
      cloakroom(c, t, { pile: 1 });
      const up = sm(t, tA, 0.35);
      drawChar(c, { ...ATT, x: 1000, y: FLOOR - 40, face: 0, mood: t > tA ? 'shock' : 'worried', arms: [lerp(0.3, 2.3, up), lerp(0.3, 2.3, up)] }, t);
      cloakCounter(c);
      const ck = clamp((t - tC) / 0.35); if (ck > 0) { c.save(); c.translate(1130, 712); c.rotate(Math.sin((t - tC) * 7) * 0.12 * (1 - clamp((t - tC) / 1.2))); c.translate(0, (1 - easeOut(ck)) * -120); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-60, -40); c.lineTo(0, -64); c.lineTo(60, -40); c.stroke(); rr(c, -120, -40, 240, 80, 8); fillStroke(c, RED, INK, 4); T(c, 'CLOSED', 0, 2, '50px "Lilita One"', '#fff'); c.restore(); }
      [0, 1].forEach(i => { const w = walkTo(L, 0.1 + i * 0.35, 1.6, -250 - i * 200, 800 - i * 200); drawChar(c, { ...COP(i), x: w.x, y: FLOOR + 40, walk: w.walk, face: 1, mood: 'angry', arms: i === 0 && w.done && t > tA - 0.3 ? [0.1, 1.5] : undefined, hold: i === 0 && w.done && t > tA - 0.3 ? cuffsHold : undefined, holdSide: 1 }, t); });
    }, (c, t, k, L) => { caption(c, 'ARREST THE CLOAKROOM', W / 2, 1000, t - B(50, 'arrest') + 0.05, 9, { size: 70 }); }, 0.06, 0);
  }

  { // 2024: Bitcoin Fog, twelve and a half years; he says it wasn't him
    const t0 = B(51, 0) - 0.1, hits = [B(51, 'sentenced') - t0, B(51, 'years') - t0], tW = B(51, 'wasn\'t') - 0.4;
    add(t0, 'bitcoin fog sentence', (c, t, k, L) => {
      cam(c, k, { x: 960, y: 520, z: 1.0 }, { x: 1060, y: 530, z: 1.08 });
      courtroom(c, t); judge(c, t, L, hits, { mood: 'angry' });
      const shrug = sm(t, tW, 0.35);
      drawChar(c, { ...DEF, x: 1560, y: FLOOR + 40, face: shrug > 0.5 ? 0 : -1, mood: shrug > 0.5 ? 'smug' : 'worried', tilt: shrug * 0.12, arms: [lerp(0.1, 0.8, shrug), lerp(0.1, 0.8, shrug)] }, t);
      const id = idle(t, 37); drawChar(c, { ...COP(2), x: 1790, y: FLOOR + 40, face: -1, mood: 'neutral', arms: id.arms }, t);
      bubble(c, 1640, 470, 'IT WASN’T ME', t - tW - 0.2, { size: 44 });
    }, (c, t, k, L) => { dateTag(c, '2024 · WASHINGTON, D.C.', L - 0.2); nameCard(c, 'ROMAN STERLINGOV', 'CONVICTED \u00b7 BITCOIN FOG', t - B(51, 'man') + 0.1);
      caption(c, '12½ YEARS', W / 2, 990, t - B(51, 'twelve') + 0.05, 9, { size: 96 }); }, 0.06, 0.5);
  }
}
