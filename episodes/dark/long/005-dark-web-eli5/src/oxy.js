// 005 Dark Web ELI5: the OxyMonster bookend. Cold open (beats 0-6), chapter seven (77-81), ending (82-91).
// Every time is cued from the narration (B / nth / end); shots hold 4-10 s with slow pushes and crossfades.
import { W, H, INK, YEL, RED, PAPER, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rng, rr, fillStroke, shade, textOutlined } from '/prototypes/casefile2d/engine.js';
import { mapInsert } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, windowFrame, plant, bookshelf, tableSide, laptopSide, cabinet, cell, wallClock, frameArt, bars, courtroom } from '/prototypes/casefile2d/sets2.js';
import { monitor, airliner } from '/prototypes/casefile2d/sets5.js';
import { judge, torchHold } from '/prototypes/casefile2d/sets7.js';
import { OXY, AGENT, AGENT2, VENDOR, CROWD, COP, T, bg, deskBg, idle, btc, stamp, cross, tick, onion, envelope, notebook, parcel, chapterCard, glowSpot } from './common.js';

// ======================================================================================
// cast helpers
// ======================================================================================
const bobOf = (o, t) => o.walk ? Math.abs(Math.sin(o.walk * Math.PI)) * 6 : Math.sin(t * 1.7 + (o.id || 0)) * 1.2;
// hand position in world space for side -1 (left) / +1 (right), matching engine.drawChar's arm rig
function handPos(o, t, side) {
  const s = o.s ?? 1, f = o.face ?? 0, a = o.arms ? o.arms[side < 0 ? 0 : 1] : 0.06, rot = (f === 0 ? -side * a : -f * a) - side * 0.1;
  return [o.x + s * (side * 38 - 76 * Math.sin(rot)), o.y + s * (-bobOf(o, t) - 160 + 76 * Math.cos(rot))];
}
// Oxy's championship beard: a full rounded beard and a curled moustache drawn over drawChar's face
function bigBeard(c, o, t) {
  const s = o.s ?? 1, f = o.face ?? 0, col = OXY.hairColor;
  c.save(); c.translate(o.x, o.y); c.scale(s, s); c.translate(f * 4, o.headOnly ? 0 : -bobOf(o, t) - 236); if (o.tilt) c.rotate(o.tilt); c.translate(f * 5, 0);
  c.beginPath(); c.moveTo(-56, 2); c.quadraticCurveTo(-62, 74, -22, 104); c.quadraticCurveTo(0, 120, 22, 104); c.quadraticCurveTo(62, 74, 56, 2);
  c.quadraticCurveTo(46, 40, 20, 44); c.quadraticCurveTo(0, 50, -20, 44); c.quadraticCurveTo(-46, 40, -56, 2); c.closePath(); fillStroke(c, col, INK, 3.5);
  c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const x = -36 + i * 12; c.beginPath(); c.moveTo(x, 54 + Math.abs(i - 3) * -3); c.quadraticCurveTo(x * 0.8, 80, x * 0.55, 100 - Math.abs(i - 3) * 4); c.stroke(); }
  // moustache with curled tips
  c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-14, 12, -34, 16, -44, 30); c.bezierCurveTo(-52, 40, -60, 30, -56, 20); c.bezierCurveTo(-54, 34, -46, 32, -40, 26);
  c.bezierCurveTo(-30, 36, -10, 36, 0, 30); c.bezierCurveTo(10, 36, 30, 36, 40, 26); c.bezierCurveTo(46, 32, 54, 34, 56, 20); c.bezierCurveTo(60, 30, 52, 40, 44, 30); c.bezierCurveTo(34, 16, 14, 12, 0, 22); c.closePath();
  fillStroke(c, shade(col, 0.85), INK, 3);
  c.restore();
}
const oxy = (c, t, o) => { const p = { ...OXY, ...o }; drawChar(c, p, t); bigBeard(c, p, t); return p; };

// rolling suitcase; handle runs up to (hx, hy)
function suitcase(c, x, y, s, col, hx, hy) {
  c.save();
  if (hx != null) { c.strokeStyle = INK; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 10 * s, y - 120 * s); c.lineTo(hx - 4 * s, hy); c.moveTo(x + 10 * s, y - 120 * s); c.lineTo(hx + 4 * s, hy); c.stroke();
    c.strokeStyle = '#9aa1aa'; c.lineWidth = 3.5 * s; c.stroke(); }
  c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 2, 46, 8, 0, 0, 7); c.fill();
  rr(c, -38, -124, 76, 112, 10); fillStroke(c, col, INK, 3.5);
  c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 3; [-16, 0, 16].forEach(dx => { c.beginPath(); c.moveTo(dx, -116); c.lineTo(dx, -20); c.stroke(); });
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-32, -118, 8, 98);
  [-24, 24].forEach(dx => { c.beginPath(); c.arc(dx, -6, 7, 0, 7); fillStroke(c, '#2a2a2e', INK, 2.5); });
  if (hx == null) { rr(c, -14, -136, 28, 14, 5); fillStroke(c, '#3a3d44', INK, 2.5); }
  c.restore();
}
// a walker pulling a suitcase: state from walkTo-like {x, walk, face}
function traveller(c, t, who, st, y, s, caseCol, extra = {}) {
  const f = st.face, sw = st.walk ? Math.sin(st.walk * Math.PI) * 0.3 : 0;
  const arms = f > 0 ? [-0.5, st.walk ? sw : 0.08] : [st.walk ? -sw : 0.08, -0.5];
  const o = { ...who, x: st.x, y, s, face: f, walk: st.walk, arms, ...extra };
  const [hx, hy] = handPos(o, t, f > 0 ? -1 : 1);
  if (caseCol) suitcase(c, st.x - f * 96 * s, y, s * 0.95, caseCol, hx, hy);
  if (who === OXY) oxy(c, t, o); else drawChar(c, o, t);
  return o;
}
// constant-pace stroll (for background crowds): walkers never catch each other
const stroll = (i, L, gap, speed, span, x0, dir = 1) => { const p = ((i * gap + L * speed) % span + span) % span; return { x: dir > 0 ? x0 + p : x0 + span - p, walk: L * speed / 34 + i * 0.37, face: dir }; };

// small held props (arm-local: the hand is at (0, 76))
const upright = (c) => { const m = c.getTransform(); c.rotate(-Math.atan2(m.b, m.a)); };
const badgeHold = (c) => { c.save(); c.translate(0, 80); upright(c); rr(c, -26, -18, 52, 36, 5); fillStroke(c, '#2a2420', INK, 3); c.beginPath(); c.moveTo(0, -12); c.lineTo(11, -4); c.lineTo(8, 10); c.lineTo(-8, 10); c.lineTo(-11, -4); c.closePath(); fillStroke(c, '#e8c45a', INK, 2); c.restore(); };
const passportHold = (c) => { c.save(); c.translate(0, 80); upright(c); rr(c, -20, -14, 40, 28, 3); fillStroke(c, '#7a1e2a', INK, 2.5); c.fillStyle = '#e8c45a'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.restore(); };
const combHold = (c) => { c.save(); c.translate(0, 84); c.rotate(0.3); rr(c, -6, -2, 12, 44, 3); fillStroke(c, '#d6a44a', INK, 2); c.strokeStyle = INK; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(6, 4 + i * 6); c.lineTo(12, 4 + i * 6); c.stroke(); } c.restore(); };
const padHold = (c) => { c.save(); c.translate(0, 86); c.rotate(-0.4); rr(c, -18, -24, 36, 48, 3); fillStroke(c, '#f6efdd', INK, 2.5); c.fillStyle = '#7a8090'; for (let i = 0; i < 4; i++) c.fillRect(-12, -14 + i * 9, 24, 3); c.restore(); };
const phoneHold = (c) => { c.save(); c.translate(0, 86); rr(c, -13, -22, 26, 44, 5); fillStroke(c, '#22252b', INK, 2.5); c.fillStyle = '#8fd0ff'; c.fillRect(-9, -17, 18, 32); c.restore(); };
const signHold = (txt) => (c) => { c.save(); c.translate(0, 76); upright(c); rr(c, -5, -150, 10, 166, 3); fillStroke(c, '#b5884a', INK, 2.5); rr(c, -110, -250, 220, 110, 6); fillStroke(c, '#fbf3dc', INK, 3.5);
  T(c, txt[0], 0, -218, '40px "Lilita One"', RED); T(c, txt[1], 0, -176, '40px "Lilita One"', '#24305e'); c.restore(); };

// ======================================================================================
// sets
// ======================================================================================
// --- Atlanta arrivals hall: glass wall with planes, hanging arrivals board and wayfinding sign, background walkers
function hall(c, t, L, o = {}) {
  bg(c, '#2a313c');
  // glass curtain wall
  const g = c.createLinearGradient(0, 70, 0, 430); g.addColorStop(0, '#6fa6d6'); g.addColorStop(0.7, '#b9d3e6'); g.addColorStop(1, '#f2dcae'); c.fillStyle = g; c.fillRect(-400, 70, W + 800, 360);
  c.fillStyle = 'rgba(255,255,255,.55)'; [[300, 140, 90], [380, 128, 70], [1400, 170, 110], [1500, 160, 70]].forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x + (t * 3) % 40, y, r, r * 0.32, 0, 0, 7); c.fill(); });
  // far tree line, runway, control tower
  c.fillStyle = '#6f8f74'; for (let x = -400; x < W + 400; x += 46) { c.beginPath(); c.arc(x, 364 + hash(x) * 6, 30 + hash(x * 3) * 12, Math.PI, 0); c.fill(); }
  c.fillStyle = '#8b9096'; c.fillRect(-400, 370, W + 800, 60); c.fillStyle = '#f3f0e6'; for (let x = -400; x < W + 400; x += 110) c.fillRect(x, 400, 60, 5);
  c.save(); c.translate(1740, 370); rr(c, -16, -150, 32, 150, 3); fillStroke(c, '#c9ccd2', INK, 3); c.beginPath(); c.moveTo(-50, -150); c.lineTo(50, -150); c.lineTo(38, -190); c.lineTo(-38, -190); c.closePath(); fillStroke(c, '#5d7590', INK, 3); rr(c, -54, -200, 108, 14, 3); fillStroke(c, '#c9ccd2', INK, 2.5); c.restore();
  airliner(c, 640 + ((L * 24) % 900), 392, 0.36, { face: 1, tilt: 0, tail: '#2f6fb3' });
  c.strokeStyle = INK; c.lineWidth = 6; [[1080, 340, 410], [1300, 345, 410]].forEach(([x, a, b]) => { c.beginPath(); c.moveTo(x, a); c.lineTo(x, b); c.stroke(); c.beginPath(); c.arc(x, b, 9, 0, 7); c.fillStyle = '#2a2a2e'; c.fill(); });
  airliner(c, 1180, 330, 0.8, { face: -1, tilt: 0, tail: '#c7342a' });

  // mullions
  c.fillStyle = '#26303c'; for (let x = -280; x < W + 400; x += 240) c.fillRect(x, 70, 14, 360); c.fillRect(-400, 242, W + 800, 10); c.fillRect(-400, 424, W + 800, 14);
  c.fillStyle = 'rgba(255,255,255,.08)'; for (let x = -280; x < W + 400; x += 240) { c.beginPath(); c.moveTo(x + 30, 80); c.lineTo(x + 90, 80); c.lineTo(x + 20, 422); c.lineTo(x - 40, 422); c.closePath(); c.fill(); }
  // ceiling with light strips
  c.fillStyle = '#d8dde3'; c.fillRect(-400, -400, W + 800, 470); c.fillStyle = '#c3c9d1'; c.fillRect(-400, 52, W + 800, 18);
  for (let x = -300; x < W + 300; x += 260) { rr(c, x, 16, 180, 16, 6); c.fillStyle = '#fffbe9'; c.fill(); glowSpot(c, x + 90, 30, 120, 'rgba(255,250,220,.35)'); }
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 70); c.lineTo(W + 400, 70); c.stroke();
  // lower wall band with lightboxes
  c.fillStyle = '#e4e7eb'; c.fillRect(-400, 438, W + 800, 212); c.fillStyle = '#cdd2d8'; for (let x = -400; x < W + 400; x += 180) c.fillRect(x, 438, 4, 212);
  c.fillStyle = '#c9ced6'; c.fillRect(-400, 560, W + 800, 90); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-400, 560); c.lineTo(W + 400, 560); c.stroke();
  rr(c, 700, 448, 460, 70, 8); fillStroke(c, '#1f4f8f', INK, 3.5); T(c, 'WELCOME TO ATLANTA', 930, 484, '40px "Lilita One"', '#fff');
  rr(c, 1230, 448, 250, 70, 6); fillStroke(c, '#f6f1e6', INK, 3); c.beginPath(); c.arc(1270, 483, 24, 0, 7); fillStroke(c, '#f0a05a', INK, 2.5); T(c, 'PEACHES', 1385, 470, '26px "Lilita One"', '#c25a2a'); T(c, '& PECANS', 1385, 498, '24px "Lilita One"', '#7a4a28');
  rr(c, 1560, 456, 150, 54, 6); fillStroke(c, '#2f8a4a', INK, 3); T(c, 'EXIT  →', 1635, 484, '30px "Lilita One"', '#fff');
  wallClock(c, 600, 484, 34, t, 3);
  rr(c, 120, 452, 380, 62, 6); fillStroke(c, '#f6f1e6', INK, 3); T(c, '☕ COFFEE · NEWS · GIFTS', 310, 484, '26px "Lilita One"', '#7a4a28');
  // background walkway and walkers (small, far)
  c.fillStyle = '#b9b2a6'; c.fillRect(-400, 640, W + 800, 12);
  if (o.walkers !== false) for (let i = 0; i < 7; i++) { const st = stroll(i, L + (o.offset || 0), 330, 46, 2310, -200, i % 2 ? -1 : -1); const who = CROWD(10 + i); traveller(c, t, { ...who, qaSkip: true }, st, 650, 0.4, ['#c7342a', '#2f6fb3', '#e0a03a', '#3f6f5a', '#7d6ab8', '#4a4f5a', '#c45a6a'][i]); }
  // polished floor
  const fg = c.createLinearGradient(0, 650, 0, H); fg.addColorStop(0, '#cfc8bb'); fg.addColorStop(1, '#a99f90'); c.fillStyle = fg; c.fillRect(-400, 652, W + 800, H + 400);
  c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let x = -800; x < W + 800; x += 150) { c.beginPath(); c.moveTo(960 + (x - 960) * 0.45, 652); c.lineTo(x, H + 300); c.stroke(); }
  [700, 770, 860, 980].forEach(y => { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); });
  c.fillStyle = 'rgba(255,255,255,.16)'; for (let x = -280; x < W + 400; x += 240) c.fillRect(x - 10, 660, 40, 200);
  // hanging arrivals board
  c.save(); c.translate(230, 0);
  c.strokeStyle = '#4a5260'; c.lineWidth = 6; [190, 560].forEach(x => { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, 120); c.stroke(); });
  rr(c, 110, 116, 530, 300, 10); fillStroke(c, '#1b1f27', INK, 5); c.fillStyle = '#ffd84a'; T(c, 'ARRIVALS', 140, 150, '36px "Lilita One"', '#ffd84a', 'left'); T(c, '✈', 600, 150, '34px "Nunito"', '#ffd84a');
  (o.rows || [['15:05', 'PARIS', 'LANDED'], ['15:20', 'LONDON', 'LANDED'], ['15:35', 'MEXICO CITY', 'ON TIME'], ['15:50', 'TORONTO', 'DELAYED'], ['16:10', 'AMSTERDAM', 'ON TIME']]).forEach((r, i) => {
    const y = 198 + i * 44; c.fillStyle = i % 2 ? '#222833' : '#1e232c'; c.fillRect(124, y - 19, 502, 38);
    T(c, r[0], 140, y, '26px "Lilita One"', '#f6f1e0', 'left'); T(c, r[1], 240, y, '26px "Lilita One"', '#f6f1e0', 'left');
    T(c, r[2], 612, y, '22px "Lilita One"', r[2] === 'LANDED' ? '#7fe08a' : r[2] === 'DELAYED' ? '#ff8a7a' : '#ffd84a', 'right'); });
  c.restore();
  // wayfinding sign
  c.strokeStyle = '#4a5260'; c.lineWidth = 6; [1180, 1760].forEach(x => { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, 110); c.stroke(); });
  rr(c, 1100, 106, 740, 70, 6); fillStroke(c, '#1b1f27', INK, 4);
  T(c, '← BAGGAGE CLAIM', 1126, 142, '32px "Lilita One"', '#ffd84a', 'left'); T(c, 'GROUND TRANSPORT →', 1814, 142, '32px "Lilita One"', '#ffd84a', 'right');
}
// roll-up banner for the championships
function beardBanner(c, x, t) {
  const y0 = 300, y1 = 820, w = 330;
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, 842, 200, 14, 0, 0, 7); c.fill();
  c.save(); c.translate(x, 0); c.rotate(Math.sin(t * 0.8) * 0.002);
  rr(c, -w / 2, y0, w, y1 - y0, 4); fillStroke(c, '#1d2a4a', INK, 4);
  c.fillStyle = '#c7342a'; c.fillRect(-w / 2 + 3, y0 + 3, w - 6, 18); c.fillRect(-w / 2 + 3, y1 - 70, w - 6, 66);
  T(c, 'WORLD BEARD', 0, y0 + 60, '44px "Lilita One"', '#f4c542'); T(c, '& MOUSTACHE', 0, y0 + 108, '40px "Lilita One"', '#f4c542'); T(c, 'CHAMPIONSHIPS', 0, y0 + 154, '36px "Lilita One"', '#fff');
  // the moustache emblem
  c.save(); c.translate(0, y0 + 270); c.scale(2.1, 2.1); c.beginPath(); c.moveTo(0, -6); c.bezierCurveTo(-18, -20, -44, -12, -54, 6); c.bezierCurveTo(-60, 18, -74, 10, -70, -4); c.bezierCurveTo(-68, 10, -58, 10, -50, 0);
  c.bezierCurveTo(-36, 16, -12, 14, 0, 6); c.bezierCurveTo(12, 14, 36, 16, 50, 0); c.bezierCurveTo(58, 10, 68, 10, 70, -4); c.bezierCurveTo(74, 10, 60, 18, 54, 6); c.bezierCurveTo(44, -12, 18, -20, 0, -6); c.closePath(); fillStroke(c, '#f6efdd', INK, 2); c.restore();
  ['★', '★', '★'].forEach((s, i) => T(c, s, -60 + i * 60, y0 + 352, '34px "Nunito"', '#f4c542'));
  T(c, 'AUSTIN · TEXAS', 0, y1 - 36, '38px "Lilita One"', '#fff');
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 3; rr(c, x - w / 2 - 10, y1, w + 20, 22, 6); c.fillStyle = '#8a9198'; c.fill(); c.stroke();
}

// --- browser window chrome; returns the content rect
function browser(c, x, y, w, h, url, o = {}) {
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 10, y + 14, w, h, 14); c.fill();
  rr(c, x, y, w, h, 14); fillStroke(c, o.bg || '#f4f1ea', INK, 4);
  c.save(); rr(c, x, y, w, 52, 14); c.clip(); c.fillStyle = o.chrome || '#2a2d36'; c.fillRect(x, y, w, 52); c.restore();
  ['#e0603a', '#f4c542', '#3fae5e'].forEach((col, i) => { c.beginPath(); c.arc(x + 28 + i * 26, y + 26, 8, 0, 7); c.fillStyle = col; c.fill(); });
  rr(c, x + 110, y + 11, w - 140, 30, 15); c.fillStyle = '#ffffff'; c.fill();
  if (o.onion !== false) { c.beginPath(); c.arc(x + 130, y + 26, 9, 0, 7); c.fillStyle = '#7d4698'; c.fill(); }
  T(c, url, x + 150, y + 27, '800 20px "Nunito"', '#4a4f5a', 'left');
  return [x + 4, y + 52, w - 8, h - 56];
}
// little avatar used for OxyMonster on the forum (a friendly green monster, no face of his)
function monsterAvatar(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); rr(c, -40, -40, 80, 80, 14); fillStroke(c, '#3a2152', INK, 3);
  c.beginPath(); c.moveTo(-26, 34); c.quadraticCurveTo(-32, -24, 0, -26); c.quadraticCurveTo(32, -24, 26, 34); c.closePath(); fillStroke(c, '#5fbf6a', INK, 3);
  [[-14, -26, -22, -40], [14, -26, 22, -40]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a - 5, b + 2); c.lineTo(d, e); c.lineTo(a + 5, b + 2); c.closePath(); fillStroke(c, '#f4e3a1', INK, 2); });
  [-10, 10].forEach(dx => { c.beginPath(); c.arc(dx, -6, 7, 0, 7); fillStroke(c, '#fff', INK, 2); c.fillStyle = INK; c.beginPath(); c.arc(dx + 1, -5, 3, 0, 7); c.fill(); });
  c.beginPath(); c.moveTo(-12, 12); c.lineTo(12, 12); c.lineTo(8, 20); c.lineTo(4, 14); c.lineTo(0, 20); c.lineTo(-4, 14); c.lineTo(-8, 20); c.closePath(); fillStroke(c, '#fff', INK, 2);
  c.restore();
}
const pill = (c, x, y, col) => { c.save(); c.translate(x, y); c.rotate(-0.5); rr(c, -26, -11, 52, 22, 11); fillStroke(c, '#fff', INK, 2.5); c.save(); c.beginPath(); c.rect(0, -12, 28, 24); c.clip(); rr(c, -26, -11, 52, 22, 11); c.fillStyle = col; c.fill(); c.restore(); rr(c, -26, -11, 52, 22, 11); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.restore(); };
const stars = (c, x, y, n = 5, size = 18) => { for (let i = 0; i < 5; i++) T(c, '★', x + i * size * 1.05, y, `${size}px "Nunito"`, i < n ? '#f2a13a' : '#c9c2b4', 'left'); };
// Dream Market style forum page (invented UI): moderator card + threads + listings
function forumScreen(c, x, y, w, h, L, cu) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#f2eee6'; c.fillRect(x, y, w, h);
  const s = w / 960; c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#2a2d36'; c.fillRect(0, 0, 960, 44); c.beginPath(); c.arc(28, 22, 9, 0, 7); c.fillStyle = '#7d4698'; c.fill();
  rr(c, 50, 8, 600, 28, 14); c.fillStyle = '#fff'; c.fill(); T(c, 'forum · dreammarket…onion', 70, 23, '800 18px "Nunito"', '#4a4f5a', 'left');
  c.fillStyle = '#3a2152'; c.fillRect(0, 44, 960, 70); T(c, 'DREAM MARKET', 24, 80, '38px "Lilita One"', '#f4d98a', 'left');
  ['LISTINGS', 'VENDORS', 'FORUM', 'SUPPORT'].forEach((s2, i) => { if (i === 2) { rr(c, 470 + i * 118, 64, 104, 32, 6); c.fillStyle = '#7d4698'; c.fill(); } T(c, s2, 522 + i * 118, 81, '900 18px "Nunito"', '#f2eee6'); });
  // moderator card
  rr(c, 20, 132, 290, 300, 10); fillStroke(c, '#fff', '#c9c2b4', 2);
  monsterAvatar(c, 165, 210, 1.15);
  T(c, 'OxyMonster', 165, 290, '34px "Lilita One"', '#3a2152');
  const b = clamp((L - cu.badge) / 0.3); if (b > 0) { c.save(); c.translate(165, 336); c.scale(pop(b), pop(b)); rr(c, -120, -20, 240, 40, 20); fillStroke(c, RED, INK, 2.5); T(c, 'SENIOR MODERATOR', 0, 1, '900 19px "Nunito"', '#fff'); c.restore(); }
  stars(c, 112, 384, 5, 20); T(c, 'trusted · staff', 165, 414, '800 18px "Nunito"', '#8a8078');
  // thread list
  T(c, 'FORUM  ›  ANNOUNCEMENTS', 330, 146, '900 18px "Nunito"', '#8a8078', 'left');
  ['Read this before you buy', 'Stealth & shipping tips', 'Vendor reviews', 'Security: use PGP!!'].forEach((s2, i) => { const yy = 178 + i * 46; rr(c, 330, yy - 19, 610, 38, 6); c.fillStyle = i % 2 ? '#ebe5da' : '#f8f5ef'; c.fill();
    T(c, s2, 348, yy, '800 20px "Nunito"', '#2a2d36', 'left'); rr(c, 820, yy - 12, 108, 24, 12); c.fillStyle = '#3a2152'; c.fill(); T(c, 'MOD', 874, yy + 1, '900 14px "Nunito"', '#f4d98a'); });
  // listings
  const items = [['Pills ×100', '#e0603a', 0.12], ['Powder 5 g', '#4a8ad5', 0.31], ['Pills ×20', '#3fae5e', 0.04], ['Tabs ×50', '#d5485a', 0.09], ['Pills ×500', '#f4c542', 0.42], ['Powder 1 g', '#7d6ab8', 0.07]];
  items.forEach((it, i) => { const p = clamp((L - cu.list - i * 0.12) / 0.3); if (p <= 0) return; const cx = 20 + (i % 3) * 312, cy = 452 + Math.floor(i / 3) * 74;
    c.save(); c.globalAlpha = p; c.translate(0, (1 - p) * 20); rr(c, cx, cy, 296, 64, 8); fillStroke(c, '#fff', '#c9c2b4', 2); pill(c, cx + 38, cy + 32, it[1]);
    T(c, it[0], cx + 76, cy + 22, '900 19px "Nunito"', '#2a2d36', 'left'); stars(c, cx + 76, cy + 46, 5, 15); T(c, '₿ ' + it[2].toFixed(2), cx + 282, cy + 32, '22px "Lilita One"', '#c25a2a', 'right'); c.restore(); });
  c.restore();
}
// frontal laptop; returns screen rect
function laptopFront(c, cx, by, w, screen) {
  const h = w * 0.6, x = cx - w / 2, y = by - h - 20;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx, by + 30, w * 0.62, 26, 0, 0, 7); c.fill();
  rr(c, x - 18, y - 18, w + 36, h + 36, 18); fillStroke(c, '#3a3f48', INK, 5);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); screen([x, y, w, h]); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h);
  c.beginPath(); c.moveTo(x - 40, by - 2); c.lineTo(x + w + 40, by - 2); c.lineTo(x + w + 80, by + 34); c.lineTo(x - 80, by + 34); c.closePath(); fillStroke(c, '#b9bfc7', INK, 4);
  rr(c, cx - 70, by + 6, 140, 18, 6); c.fillStyle = '#9aa1aa'; c.fill();
  return [x, y, w, h];
}
// navy ship silhouette (stylised grey warship)
function navyShip(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-300, -40); c.lineTo(310, -40); c.lineTo(260, 30); c.lineTo(-270, 30); c.closePath(); fillStroke(c, '#5d6875', INK, 4);
  c.fillStyle = '#4a5460'; c.fillRect(-270, 0, 530, 10);
  rr(c, -150, -110, 200, 72, 4); fillStroke(c, '#6e7a87', INK, 3.5); rr(c, -100, -170, 110, 62, 4); fillStroke(c, '#7a8694', INK, 3.5);
  c.fillStyle = '#20262e'; for (let i = 0; i < 5; i++) c.fillRect(-138 + i * 36, -94, 22, 12);
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-46, -170); c.lineTo(-46, -260); c.moveTo(-80, -230); c.lineTo(-12, -230); c.stroke();
  rr(c, 90, -76, 80, 36, 4); fillStroke(c, '#6e7a87', INK, 3); c.lineWidth = 8; c.beginPath(); c.moveTo(170, -60); c.lineTo(250, -80); c.stroke();
  // little flag
  c.save(); c.translate(-46, -260); c.fillStyle = '#efe6d2'; c.fillRect(0, 0, 44, 28); for (let i = 0; i < 4; i++) { c.fillStyle = '#b3392e'; c.fillRect(0, i * 8, 44, 4); } c.fillStyle = '#2b3d6b'; c.fillRect(0, 0, 18, 14); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(0, 0, 44, 28); c.restore();
  c.restore();
}
// onion outline path (same silhouette as common.onion), centred, height ~136*s
function onionPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y - 70 * s); c.bezierCurveTo(x + 20 * s, y - 40 * s, x + 58 * s, y - 22 * s, x + 58 * s, y + 16 * s); c.bezierCurveTo(x + 58 * s, y + 52 * s, x + 30 * s, y + 66 * s, x, y + 66 * s);
  c.bezierCurveTo(x - 30 * s, y + 66 * s, x - 58 * s, y + 52 * s, x - 58 * s, y + 16 * s); c.bezierCurveTo(x - 58 * s, y - 22 * s, x - 20 * s, y - 40 * s, x, y - 70 * s); c.closePath(); }
// ID card / map pin icons
function idCard(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -90, -58, 180, 116, 10); fillStroke(c, '#f6efdd', INK, 4); c.fillStyle = '#3a6fae'; c.fillRect(-86, -54, 172, 24);
  rr(c, -74, -18, 54, 64, 4); fillStroke(c, '#c9d6e2', INK, 2.5); c.beginPath(); c.arc(-47, 2, 13, 0, 7); c.fillStyle = '#7a8090'; c.fill(); c.beginPath(); c.arc(-47, 40, 22, Math.PI, 0); c.fill();
  c.fillStyle = '#7a8090'; [[-6, -6, 80], [-6, 12, 64], [-6, 30, 72]].forEach(([a, b, w]) => c.fillRect(a, b, w, 8)); c.restore(); }
function mapPin(c, x, y, s = 1, col = RED) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 60); c.bezierCurveTo(-20, 20, -46, 0, -46, -26); c.arc(0, -26, 46, Math.PI, 0); c.bezierCurveTo(46, 0, 20, 20, 0, 60); c.closePath(); fillStroke(c, col, INK, 4); c.beginPath(); c.arc(0, -26, 17, 0, 7); fillStroke(c, '#fff', INK, 3); c.restore(); }
function magnifier(c, x, y, s = 1, rot = -0.6) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rr(c, -10, 40, 20, 90, 8); fillStroke(c, '#6b4226', INK, 3.5); c.beginPath(); c.arc(0, 0, 46, 0, 7); c.fillStyle = 'rgba(180,220,255,.35)'; c.fill(); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#c9ced6'; c.stroke(); c.restore(); }

// crayon helpers (child's drawing)
function crayonLine(c, pts, col, w, k = 1, seed = 1) {
  const n = Math.max(2, Math.floor(pts.length * clamp(k))); if (k <= 0) return;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let pass = 0; pass < 3; pass++) { c.strokeStyle = col; c.globalAlpha = [0.85, 0.5, 0.35][pass]; c.lineWidth = w * [1, 0.7, 0.5][pass]; c.beginPath();
    for (let i = 0; i < n; i++) { const [x, y] = pts[i], jx = (hash(i * 3.1 + pass * 17 + seed) - 0.5) * w * 0.5, jy = (hash(i * 7.3 + pass * 11 + seed) - 0.5) * w * 0.5; i ? c.lineTo(x + jx, y + jy) : c.moveTo(x + jx, y + jy); } c.stroke(); }
  c.restore();
}
const circlePts = (cx, cy, rx, ry, a0 = -1.6, turns = 1.08, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + i / n * Math.PI * 2 * turns; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
function onionPts(cx, cy, s, n = 64) { const segs = [[[0, -70], [20, -40], [58, -22], [58, 16]], [[58, 16], [58, 52], [30, 66], [0, 66]], [[0, 66], [-30, 66], [-58, 52], [-58, 16]], [[-58, 16], [-58, -22], [-20, -40], [0, -70]]]; const out = [];
  segs.forEach(([a, b, d, e]) => { for (let i = 0; i < n / 4; i++) { const u = i / (n / 4), v = 1 - u; out.push([cx + s * (v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * d[0] + u * u * u * e[0]), cy + s * (v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * d[1] + u * u * u * e[1])]); } }); out.push([cx, cy - 70 * s]); return out; }
function crayonText(c, s, x, y, size, col, k = 1, align = 'left', rot = 0) {
  if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.font = `700 ${size}px "Caveat"`; c.textAlign = align; c.textBaseline = 'middle'; const w = c.measureText(s).width, x0 = align === 'center' ? -w / 2 : 0;
  c.beginPath(); c.rect(x0 - 20, -size, (w + 40) * clamp(k), size * 2); c.clip(); c.fillStyle = col;
  c.globalAlpha = 0.9; c.fillText(s, 0, 0); c.globalAlpha = 0.35; c.fillText(s, 2, 1.5); c.globalAlpha = 0.25; c.fillText(s, -1.5, -1); c.restore(); }
// kid's desk with a sheet of drawing paper and crayons
function kidsDesk(c, t, o = {}) {
  bg(c, '#a8754a'); c.strokeStyle = 'rgba(60,30,10,.18)'; c.lineWidth = 3; for (let y = -200; y < H + 200; y += 46) { c.beginPath(); c.moveTo(-400, y); for (let x = -400; x < W + 400; x += 80) c.lineTo(x, y + Math.sin(x * 0.01 + y) * 6); c.stroke(); }
  glowSpot(c, 960, 480, 1000, 'rgba(255,236,190,.25)');
  c.save(); c.translate(960, 540); c.rotate(o.rot ?? -0.015);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-830, -440, 1680, 900); rr(c, -840, -450, 1680, 900, 4); fillStroke(c, '#fdfbf4', INK, 4);
  c.restore();
  // crayons lying around
  [[110, 1000, 0.5, '#d9483b'], [1820, 140, 2.2, '#3a7bd5'], [1790, 980, -0.4, '#3fae5e'], [140, 90, 1.2, '#f4c542']].forEach(([x, y, r, col]) => { c.save(); c.translate(x, y); c.rotate(r); rr(c, -70, -13, 140, 26, 6); fillStroke(c, col, INK, 3); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-40, -13, 50, 26); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-40, -13, 50, 26);
    c.beginPath(); c.moveTo(70, -13); c.lineTo(98, 0); c.lineTo(70, 13); c.closePath(); fillStroke(c, col, INK, 3); c.restore(); });
}
// crayon held while drawing (the tip at x, y)
function crayonInHand(c, x, y, col) { c.save(); c.translate(x, y); c.rotate(-2.3); c.beginPath(); c.moveTo(0, 0); c.lineTo(26, -12); c.lineTo(26, 12); c.closePath(); fillStroke(c, col, INK, 3); rr(c, 26, -13, 150, 26, 6); fillStroke(c, col, INK, 3); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(60, -13, 60, 26); c.restore(); }

// --- street backdrop (dusk or night): buildings, lit windows, shopfronts, lamps
function street(c, t, o = {}) {
  const night = o.night ? 1 : 0;
  const g = c.createLinearGradient(0, -200, 0, 700); g.addColorStop(0, night ? '#10142a' : '#3b3f7a'); g.addColorStop(0.6, night ? '#22264a' : '#c46a7a'); g.addColorStop(1, night ? '#3a3560' : '#f0a868'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, 1300);
  if (!night) { glowSpot(c, 1500, 560, 400, 'rgba(255,200,120,.5)'); c.beginPath(); c.arc(1500, 600, 70, 0, 7); c.fillStyle = '#ffd99a'; c.fill(); }
  else { c.beginPath(); c.arc(1620, 140, 46, 0, 7); c.fillStyle = '#f4ecd0'; c.fill(); glowSpot(c, 1620, 140, 160, 'rgba(240,230,200,.35)'); }
  const r = rng(o.seed || 7); let x = -380;
  const cols = night ? ['#1f2236', '#262a40', '#1c1f30'] : ['#4a3f66', '#5a4a6e', '#3f3a5c'];
  while (x < W + 380) { const w = 170 + r() * 150, h = 440 + r() * 380, col = cols[Math.floor(r() * 3)];
    c.fillStyle = col; c.fillRect(x, 600 - h, w, h + 10); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, 600 - h, w, h + 10);
    c.fillStyle = shade(col, 1.25); c.fillRect(x - 6, 600 - h - 14, w + 12, 16);
    for (let wy = 600 - h + 30; wy < 370; wy += 58) for (let wx = x + 22; wx < x + w - 40; wx += 52) { const on = hash(wx * 0.31 + wy * 0.77) > (night ? 0.55 : 0.4); rr(c, wx, wy, 30, 38, 3); c.fillStyle = on ? (night ? '#ffd27a' : '#ffe0a8') : shade(col, 0.75); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.stroke(); }
    x += w + 8; }
  // shopfront band
  c.fillStyle = night ? '#2a2638' : '#6a5050'; c.fillRect(-400, 380, W + 800, 470); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 380); c.lineTo(W + 400, 380); c.stroke();
  const shops = o.shops || [['CAFÉ', '#c25a2a'], ['BOOKS', '#3a6fae'], ['PHARMACY', '#2f8a4a'], ['NEWS', '#7a2f2a'], ['BAKERY', '#b5884a'], ['PHONES', '#5a4a8a']];
  shops.forEach(([name, col], i) => { const sx = -120 + i * 360; rr(c, sx, 400, 330, 430, 4); fillStroke(c, night ? '#1c1a26' : '#3a2f38', INK, 3);
    rr(c, sx + 10, 404, 310, 62, 4); fillStroke(c, shade(col, 0.7), INK, 3); T(c, name, sx + 165, 436, '40px "Lilita One"', name ? '#fff' : '#fff');
    c.fillStyle = night ? 'rgba(255,214,150,.5)' : 'rgba(255,230,180,.78)'; c.fillRect(sx + 18, 540, 190, 270); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(sx + 18, 540, 190, 270);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(sx + 113, 540); c.lineTo(sx + 113, 810); c.stroke();
    rr(c, sx + 224, 560, 90, 270, 3); fillStroke(c, shade(col, 0.55), INK, 3); c.beginPath(); c.arc(sx + 300, 700, 5, 0, 7); c.fillStyle = '#d4b45a'; c.fill();
    c.beginPath(); c.moveTo(sx - 6, 470); c.lineTo(sx + 336, 470); c.lineTo(sx + 350, 530); c.lineTo(sx - 20, 530); c.closePath(); fillStroke(c, col, INK, 3);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let j = 0; j < 9; j++) c.fillRect(sx - 2 + j * 39, 474, 18, 52);
    c.fillStyle = 'rgba(0,0,0,.25)'; [[40, 700], [100, 690], [160, 705]].forEach(([dx, dy], j) => { rr(c, sx + dx - 18, dy, 36, 110 - j * 14, 4); c.fill(); }); });
  // pavement
  c.fillStyle = night ? '#3a3a48' : '#8a8078'; c.fillRect(-400, 830, W + 800, 400); c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 2; for (let xx = -400; xx < W + 400; xx += 120) { c.beginPath(); c.moveTo(xx, 830); c.lineTo(xx - 40, H + 200); c.stroke(); }
  c.beginPath(); c.moveTo(-400, 930); c.lineTo(W + 400, 930); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, 830); c.lineTo(W + 400, 830); c.stroke();
  if (night) { c.fillStyle = 'rgba(8,10,24,.35)'; c.fillRect(-400, -400, W + 800, H + 800); }
}
function lamp(c, x, t, on = 1) {
  rr(c, x - 7, 260, 14, 580, 4); fillStroke(c, '#2b2d31', INK, 3); rr(c, x - 40, 236, 80, 30, 8); fillStroke(c, '#3a3c40', INK, 3);
  if (on) { glowSpot(c, x, 270, 260, 'rgba(255,214,150,.6)'); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 270, 0, 840); g.addColorStop(0, 'rgba(255,200,130,.32)'); g.addColorStop(1, 'rgba(255,200,130,.02)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 30, 266); c.lineTo(x + 30, 266); c.lineTo(x + 220, 840); c.lineTo(x - 220, 840); c.closePath(); c.fill(); c.restore(); }
}
// faceless silhouette with a purple rim light
function ghost(c, x, y, s, a, walk = 0) {
  if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); const sw = walk ? Math.sin(walk * Math.PI) * 0.35 : 0, bob = walk ? Math.abs(Math.sin(walk * Math.PI)) * 6 : 0;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 2, 58, 10, 0, 0, 7); c.fill();
  const body = '#0e1016', rim = 'rgba(190,140,255,.9)';
  [[-15, sw], [15, -sw]].forEach(([dx, an]) => { c.save(); c.translate(dx, -62); c.rotate(an); rr(c, -10, 0, 20, 62, 8); c.fillStyle = body; c.fill(); c.restore(); });
  c.translate(0, -bob);
  [[-1, -sw * 0.8], [1, sw * 0.8]].forEach(([sd, an]) => { c.save(); c.translate(sd * 38, -160); c.rotate(-an - sd * 0.1); rr(c, -11, -4, 22, 80, 10); c.fillStyle = body; c.fill(); c.restore(); });
  c.beginPath(); c.moveTo(-46, -58); c.lineTo(46, -58); c.lineTo(42, -170); c.quadraticCurveTo(38, -186, 20, -188); c.lineTo(-20, -188); c.quadraticCurveTo(-38, -186, -42, -170); c.closePath(); c.fillStyle = body; c.fill(); c.strokeStyle = rim; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.moveTo(-58, -230); c.quadraticCurveTo(-60, -300, 0, -302); c.quadraticCurveTo(60, -300, 58, -230); c.quadraticCurveTo(56, -180, 0, -176); c.quadraticCurveTo(-56, -180, -58, -230); c.closePath(); c.fillStyle = body; c.fill(); c.stroke();
  c.restore();
}
const qmark = (c, x, y, k, size = 200, col = RED) => { const p = clamp(k / 0.35); if (p <= 0) return; c.save(); c.translate(x, y); c.scale(pop(p), pop(p)); c.rotate(Math.sin(k * 2) * 0.05); textOutlined(c, '?', 0, 0, { size, fill: col, lw: 14 }); c.restore(); };
// map projection identical to sets.mapInsert
const proj = (v) => { const s = W / v.span, y0 = Math.log(Math.tan(Math.PI / 4 + v.lat * Math.PI / 360)); return ([lon, lat]) => { const y = Math.log(Math.tan(Math.PI / 4 + clamp(lat, -80, 84) * Math.PI / 360)); return [W / 2 + (lon - v.lon) * s, H / 2 - (y - y0) * 180 / Math.PI * s]; }; };
const planeIcon = (c, x, y, ang, s = 1) => { c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.beginPath(); c.moveTo(34, 0); c.quadraticCurveTo(30, -7, 10, -6); c.lineTo(-6, -30); c.lineTo(-16, -30); c.lineTo(-6, -6); c.lineTo(-24, -6); c.lineTo(-32, -16); c.lineTo(-38, -16); c.lineTo(-32, 0); c.lineTo(-38, 16); c.lineTo(-32, 16); c.lineTo(-24, 6); c.lineTo(-6, 6); c.lineTo(-16, 30); c.lineTo(-6, 30); c.lineTo(10, 6); c.quadraticCurveTo(30, 7, 34, 0); c.closePath(); fillStroke(c, '#fbf7ec', INK, 3); c.restore(); };
// news page on an onion address (no real branding, just NEWS)
function newsPage(c, x, y, w, h, L) {
  const r = browser(c, x, y, w, h, 'news…onion');
  const [cx, cy, cw] = r; c.save(); c.beginPath(); c.rect(...r); c.clip();
  c.fillStyle = '#b8231e'; c.fillRect(cx, cy, cw, 66); rr(c, cx + 18, cy + 12, 130, 42, 4); c.fillStyle = '#fff'; c.fill(); T(c, 'NEWS', cx + 83, cy + 34, '34px "Lilita One"', '#b8231e');
  ['Home', 'World', 'Business', 'Health'].forEach((s, i) => T(c, s, cx + 180 + i * 104, cy + 34, '900 20px "Nunito"', '#fff', 'left'));
  T(c, 'World', cx + 20, cy + 98, '900 20px "Nunito"', '#b8231e', 'left');
  c.fillStyle = '#9fc0cf'; c.fillRect(cx + 20, cy + 116, cw * 0.5, 170); c.fillStyle = '#6f93a6'; c.beginPath(); c.moveTo(cx + 20, cy + 286); c.lineTo(cx + 120, cy + 190); c.lineTo(cx + 200, cy + 250); c.lineTo(cx + 260, cy + 200); c.lineTo(cx + 20 + cw * 0.5, cy + 286); c.closePath(); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(cx + 20, cy + 116, cw * 0.5, 170);
  T(c, 'Headline story', cx + 40 + cw * 0.5, cy + 134, '30px "Lilita One"', INK, 'left');
  c.fillStyle = '#9a948a'; for (let i = 0; i < 5; i++) c.fillRect(cx + 40 + cw * 0.5, cy + 168 + i * 24, cw * 0.42 - (i === 4 ? 80 : 0), 9);
  for (let i = 0; i < 3; i++) { c.fillStyle = '#ddd6ca'; c.fillRect(cx + 20 + i * (cw - 40) / 3, cy + 306, (cw - 40) / 3 - 14, 70); c.fillStyle = '#9a948a'; c.fillRect(cx + 28 + i * (cw - 40) / 3, cy + 390, (cw - 40) / 3 - 40, 8); }
  c.restore();
}
function socialPage(c, x, y, w, h) {
  const r = browser(c, x, y, w, h, 'facebook…onion'); const [cx, cy, cw] = r; c.save(); c.beginPath(); c.rect(...r); c.clip();
  c.fillStyle = '#3b5aa0'; c.fillRect(cx, cy, cw, 58); T(c, 'social network', cx + 20, cy + 30, '30px "Lilita One"', '#fff', 'left');
  for (let i = 0; i < 3; i++) { rr(c, cx + 20, cy + 76 + i * 86, cw - 40, 74, 8); fillStroke(c, '#fff', '#c9c2b4', 2); c.beginPath(); c.arc(cx + 56, cy + 113 + i * 86, 22, 0, 7); c.fillStyle = ['#c45a6a', '#3f6f5a', '#e0a03a'][i]; c.fill();
    c.fillStyle = '#9a948a'; c.fillRect(cx + 92, cy + 100 + i * 86, cw * 0.5, 9); c.fillRect(cx + 92, cy + 120 + i * 86, cw * 0.35, 9); }
  c.restore();
}
// steel drop box with a newspaper masthead
function dropBox(c, x, y, glow = 0) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 330, 190, 18, 0, 0, 7); c.fill();
  rr(c, -170, -40, 340, 370, 14); fillStroke(c, '#6e7a87', INK, 5); rr(c, -150, -20, 300, 120, 8); fillStroke(c, '#f6efdd', INK, 3);
  T(c, 'THE DAILY RECORD', 0, 16, '30px "Special Elite"', INK); c.fillStyle = INK; c.fillRect(-120, 38, 240, 3); T(c, 'SECURE DROP', 0, 70, '34px "Lilita One"', RED);
  rr(c, -110, 130, 220, 26, 10); fillStroke(c, '#1b1f27', INK, 3); if (glow > 0) glowSpot(c, 0, 143, 140, `rgba(190,140,255,${0.7 * glow})`);
  c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-160, 180, 18, 140);
  onion(c, 100, 250, 0.5);
  c.beginPath(); c.arc(-80, 250, 26, 0, 7); fillStroke(c, '#c9b46a', INK, 3); c.fillStyle = INK; c.fillRect(-84, 250, 8, 22);
  c.restore();
}
// a looming eye (the government reading messages)
function eye(c, x, y, s, open = 1, look = 0) {
  c.save(); c.translate(x, y); c.scale(s, s * Math.max(0.05, open)); c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(0, -110, 120, 0); c.quadraticCurveTo(0, 110, -120, 0); c.closePath(); fillStroke(c, '#fbf7ec', INK, 6);
  c.beginPath(); c.arc(look * 30, 0, 46, 0, 7); fillStroke(c, '#7a2f2a', INK, 4); c.beginPath(); c.arc(look * 30, 0, 22, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(look * 30 + 10, -12, 8, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore();
}
// glass tip jar with coins
function tipJar(c, x, y, s, n, L, drops) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 6, 150, 18, 0, 0, 7); c.fill();
  // coins inside (stacked)
  for (let i = 0; i < n; i++) { const cx = -80 + (i * 53) % 160 + hash(i) * 12, cy = -30 - Math.floor(i * 53 / 160) * 34 - hash(i * 2) * 8; c.save(); c.translate(cx, cy); c.scale(1, 0.55); c.beginPath(); c.arc(0, 0, 34, 0, 7); fillStroke(c, '#f2a13a', INK, 4); c.restore(); }
  // falling coins
  drops.forEach(d => { const k = clamp((L - d) / 0.55); if (k <= 0 || k >= 1) return; btc(c, (hash(d) - 0.5) * 60, lerp(-520, -80, k * k), 30); });
  c.beginPath(); c.moveTo(-130, -300); c.lineTo(-140, -20); c.quadraticCurveTo(-140, 0, -110, 0); c.lineTo(110, 0); c.quadraticCurveTo(140, 0, 140, -20); c.lineTo(130, -300); c.closePath();
  c.fillStyle = 'rgba(200,230,255,.22)'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-112, -270, 16, 230); c.fillRect(96, -250, 8, 160);
  rr(c, -146, -322, 292, 32, 10); fillStroke(c, '#c9ced6', INK, 4);
  c.save(); c.rotate(-0.04); rr(c, -100, -200, 200, 92, 6); fillStroke(c, '#fbf3dc', INK, 3); T(c, 'TIPS', 0, -170, '44px "Lilita One"', RED); T(c, 'thank you!!', 0, -128, '700 32px "Caveat"', '#24305e'); c.restore();
  c.restore();
}
// photo of Oxy with the big beard (polaroid)
function oxyPhoto(c, x, y, s, rot = 0.03, t = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -104, -122, 220, 260, 6); c.fill(); rr(c, -110, -130, 220, 260, 6); fillStroke(c, '#fbf7ec', INK, 4);
  c.fillStyle = '#9fc0cf'; c.fillRect(-92, -112, 184, 184); c.save(); c.beginPath(); c.rect(-92, -112, 184, 184); c.clip(); c.translate(0, -12); c.scale(0.82, 0.82);
  const p = { ...OXY, x: 0, y: 0, headOnly: true, qaSkip: true, mood: 'neutral', face: 0 }; drawChar(c, p, t); bigBeard(c, p, t);
  c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-92, -112, 184, 184); c.restore();
}
// social post card / forum post card for the writing-habits comparison
function postCard(c, x, y, w, lines, o = {}) {
  const h = 40 + lines.length * 52 + 70; c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 8, y + 10, w, h, 14); c.fill(); rr(c, x, y, w, h, 14); fillStroke(c, o.bg || '#fff', INK, 3.5);
  if (o.avatar) o.avatar(c, x + 46, y + 44); T(c, o.user, x + 86, y + 34, '900 24px "Nunito"', o.userCol || '#2a2d36', 'left'); T(c, o.meta || '', x + 86, y + 60, '800 18px "Nunito"', '#8a8078', 'left');
  lines.forEach((ln, i) => T(c, ln, x + 26, y + 108 + i * 52, '700 40px "Caveat"', '#24305e', 'left'));
  return h;
}
// ring highlight around a text span; k = draw progress
function ringAround(c, x, y, w, h, k, col = RED) { if (k <= 0) return; const pts = circlePts(x, y, w / 2 + 14, h / 2 + 10, -2.6, 1.1, 40); crayonLine(c, pts, col, 7, k, x * 0.01); }
const measure = (c, s, font) => { c.save(); c.font = font; const w = c.measureText(s).width; c.restore(); return w; };

// ======================================================================================
// shots
// ======================================================================================
export default function ({ add, B, nth, end, tl }) {
  const at = (t0) => (b, w) => B(b, w) - t0;   // cue as local seconds into a shot

  // ---------------- COLD OPEN ----------------
  // 1. Arrivals hall, wide: Oxy strolls in with his suitcase
  { const t0 = 0, c = at(t0), tOxy = c(0, 'frenchman') - 0.4;
    add(t0, 'cold arrivals', (ctx, t, k, L) => {
      camera(ctx, { x: 900, y: 540, z: 1.0 }, { x: 1010, y: 555, z: 1.07 }, k);
      hall(ctx, t, L);
      const ox = walkTo2(L, tOxy, 5.2, -160, 820);
      const lead = walkTo2(L, tOxy, 5.2, 260, 1240);
      traveller(ctx, t, CROWD(1), lead, FLOOR, 1, '#3f6f5a');
      // greeter with a name sign by the exit
      drawChar(ctx, { ...CROWD(4), x: 1640, y: FLOOR, face: -1, arms: [0.08 + Math.sin(t * 1.2) * 0.04, 2.6 + Math.sin(t * 2) * 0.08], hold: signHold(['WELCOME', 'HOME!']), id: 544 }, t);
      traveller(ctx, t, OXY, ox, FLOOR, 1, '#7a2f2a', { mood: ox.done ? 'smug' : 'neutral', face: ox.done ? (Math.sin(L * 0.8) > 0.6 ? 0 : 1) : 1 });
    }, (ctx, t, k, L) => { dateTag(ctx, '31 AUGUST 2017 · ATLANTA AIRPORT', L - 0.4); caption(ctx, 'FIRST TRIP TO AMERICA', 960, 960, L - c(0, 'first'), 2.6, { size: 60 }); }, 0.04, 0); }

  // 2. The championships banner: proud gesture, then he combs the beard
  { const t0 = B(1, 'the'), c = at(t0), tWorld = c(1, 'world'), tGrow = c(1, 'growing');
    add(t0, 'cold banner', (ctx, t, k, L) => {
      camera(ctx, { x: 1140, y: 560, z: 1.26 }, { x: 1170, y: 545, z: 1.36 }, k);
      hall(ctx, t, L + 8, {});
      beardBanner(ctx, 1460, t);
      suitcase(ctx, 820, FLOOR, 0.95, '#7a2f2a');
      const g = clamp((L - tWorld) / 0.4) * (1 - clamp((L - tGrow + 0.6) / 0.4)), cb = clamp((L - tGrow + 0.3) / 0.4);
      const comb = cb > 0 ? Math.sin((L - tGrow) * 7) * 0.12 : 0;
      oxy(ctx, t, { x: 1060, y: FLOOR, face: 1, mood: 'smug', arms: [0.1 + Math.sin(t * 1.2) * 0.04, lerp(lerp(0.08, 1.7, easeOut(g)), 2.15 + comb * 1.6, easeOut(cb))], hold: cb > 0 ? combHold : null, tilt: cb > 0 ? -0.08 : 0 });
    }, (ctx, t, k, L) => { caption(ctx, 'HE HAS BEEN GROWING FOR THIS', 960, 980, L - tGrow + 0.2, 2.4, { size: 56 }); }, 0.04, 0.5); }

  // 3. He never makes it: agents step in front of him
  { const t0 = B(2, 0), c = at(t0), tNever = c(2, 'never');
    add(t0, 'cold agents', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 560, z: 1.1 }, { x: 930, y: 555, z: 1.15 }, k);
      hall(ctx, t, L + 3);
      const ox = walkTo2(L, 0, 1.3, 560, 720);
      const a1 = walkTo2(L, tNever - 0.1, 1.2, 1500, 960), a2 = walkTo2(L, tNever + 0.1, 1.3, 1820, 1170);
      const shock = L > tNever + 0.9;
      drawChar(ctx, { ...AGENT2, x: a2.x, y: FLOOR, face: -1, walk: a2.walk, mood: 'angry' }, t);
      traveller(ctx, t, OXY, { ...ox, face: 1 }, FLOOR, 1, '#7a2f2a', { mood: shock ? 'shock' : 'smug' });
      drawChar(ctx, { ...AGENT, x: a1.x, y: FLOOR, face: -1, walk: a1.walk, mood: 'angry', arms: [0.06, a1.done ? 1.5 : 0.1], hold: badgeHold }, t);
    }, (ctx, t, k, L) => { caption(ctx, 'NEVER MAKES IT', 960, 960, L - tNever - 0.4, 2.6, { size: 72, fill: '#ff8a7a' }); }, 0.04, 0.4); }

  // 4. His secret online life: Oxy at the laptop at night, the forum on a big monitor
  { const t0 = B(3, 'this'), c = at(t0), cu = { badge: c(3, 'oxy') + 0.1, list: c(3, 'biggest') };
    add(t0, 'cold forum', (ctx, t, k, L) => {
      camera(ctx, { x: 920, y: 520, z: 1.0 }, { x: 990, y: 490, z: 1.07 }, k);
      room(ctx, t, { wall: '#2c3550', wall2: '#232a40', wainscot: 660, floor: '#3a2f2c', dark: 0.1, items: cc => {
        windowFrame(cc, 90, 160, 300, 260, t, { sky0: '#0f1630', sky1: '#2a2f55', city: true, cityCol: 'rgba(30,36,70,.9)', seed: 5 });
        cc.fillStyle = '#ffd27a'; for (let i = 0; i < 10; i++) cc.fillRect(110 + hash(i) * 260, 300 + hash(i * 3) * 100, 8, 10);
        frameArt(cc, 470, 200, 170, 130, 'land'); bookshelf(cc, 620, 420, 170, 240, 9); } });
      glowSpot(ctx, 1300, 420, 700, 'rgba(140,110,220,.18)');
      monitor(ctx, 850, 110, 960, 600, (r) => forumScreen(ctx, ...r, L, cu));
      plant(ctx, 120, FLOOR, 1.1);
      oxy(ctx, t, { x: 390, y: FLOOR - 4, face: 1, mood: 'smug', arms: [0.95 + Math.sin(t * 9) * 0.06, 1.05 + Math.sin(t * 11 + 1) * 0.06], glow: { color: 'rgba(140,200,255,.55)', side: 1 } });
      tableSide(ctx, 300, 440, FLOOR - 200, '#5a3d2c');
      laptopSide(ctx, 520, FLOOR - 200, t, { face: -1 });
      rr(ctx, 650, FLOOR - 226, 40, 26, 4); fillStroke(ctx, '#e8e2d4', INK, 3);
    }, (ctx, t, k, L) => { caption(ctx, 'OXYMONSTER', 1330, 1000, L - c(3, 'oxy'), 2.4, { size: 66, fill: '#c9a0ff' }); }, 0.06, 0.5); }

  // 5. Hidden behind the Navy's network: name, location and money drop into the laptop, onion layers wrap it
  { const t0 = B(4, 0), c = at(t0), tName = c(4, 'name'), tLoc = c(4, 'location'), tMon = c(4, 'money'), tHid = c(4, 'hidden'), tBeh = c(4, 'behind'), tNavy = c(4, 'navy'), tNob = c(4, 'nobody');
    add(t0, 'cold onion', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.06 }, k);
      deskBg(ctx, '#1b1d30');
      // sea horizon for the ship
      ctx.fillStyle = '#1f3550'; ctx.fillRect(-400, 860, W + 800, 400); ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-400, 890 + i * 26); ctx.lineTo(W + 400, 890 + i * 26 + Math.sin(t + i) * 4); ctx.stroke(); }
      const nv = easeOut(clamp((L - tNavy + 0.2) / 1.2)); if (nv > 0) { ctx.save(); ctx.globalAlpha = nv; navyShip(ctx, lerp(2300, 1560, nv), 880, 0.8); ctx.restore(); }
      // onion layers grow around the laptop
      const cx = 960, cy = 520;
      [7.2, 6.1, 5.0].forEach((s, i) => { const p = easeOut(clamp((L - tBeh - i * 0.35) / 0.6)); if (p <= 0) return; ctx.save(); ctx.globalAlpha = p; const ss = s * (0.85 + 0.15 * p) * (1 + Math.sin(t * 2 + i) * 0.006);
        onionPath(ctx, cx, cy - 20, ss); ctx.fillStyle = `rgba(125,70,152,${0.18 + i * 0.06})`; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(205,160,255,.9)'; ctx.stroke(); ctx.restore(); });
      if (L > tBeh) glowSpot(ctx, cx, cy, 520, 'rgba(170,110,255,.25)');
      laptopFront(ctx, cx, 720, 520, ([x, y, w, h]) => { ctx.fillStyle = '#141826'; ctx.fillRect(x, y, w, h); forumScreen(ctx, x + 14, y + 14, w - 28, h - 28, 99, { badge: 0, list: 0 }); });
      // the three secrets
      const icons = [[tName, 560, 230, 'NAME'], [tLoc, 960, 160, 'LOCATION'], [tMon, 1360, 230, 'MONEY']];
      icons.forEach(([ti, x, y, lab], i) => { const p = clamp((L - ti) / 0.35); if (p <= 0) return; const fly = easeInOut(clamp((L - tHid - i * 0.12) / 0.6)); if (fly >= 1) return;
        ctx.save(); ctx.translate(lerp(x, cx, fly), lerp(y, 520, fly)); const sc = pop(p) * (1 - fly * 0.85); ctx.scale(sc, sc);
        if (i === 0) idCard(ctx, 0, 0, 1); else if (i === 1) mapPin(ctx, 0, 10, 1.1); else btc(ctx, 0, 0, 62);
        textOutlined(ctx, lab, 0, 104, { size: 44, fill: '#f6efdd', lw: 8 }); ctx.restore(); });
      // a trace that bounces off
      const tr = clamp((L - tNob) / 0.8); if (tr > 0) { magnifier(ctx, 260, 820, 1.2, -0.5); ctx.save(); ctx.strokeStyle = '#ff6a5a'; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(310, 770); ctx.lineTo(lerp(310, 520, easeOut(tr)), lerp(770, 640, easeOut(tr))); ctx.stroke(); ctx.restore();
        qmark(ctx, 560, 600, L - tNob - 0.7, 150); }
    }, (ctx, t, k, L) => { caption(ctx, 'BUILT BY THE AMERICAN NAVY', 960, 1000, L - tNavy, 2.4, { size: 58 }); }, 0.05, 0.5); }

  // 6. How do you catch a man nobody can see? A faceless figure under a street lamp slips into an onion door
  { const t0 = B(5, 0), c = at(t0), tCatch = c(5, 'catch'), tWhat = c(5, 'what');
    add(t0, 'cold faceless', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.02 }, { x: 1040, y: 520, z: 1.1 }, k);
      street(ctx, t, { night: true, seed: 11, shops: [['LAUNDRY', '#3a4f6a'], ['24 HOURS', '#6a3a3a'], ['PAWN', '#4a5a3a'], ['KEBAB', '#6a4a2a'], ['', '#3a2f45'], ['TAXI', '#5a4a1a']] });
      // alley door with the onion sign
      const dg = easeOut(clamp((L - tWhat) / 0.6));
      ctx.save(); rr(ctx, 1540, 600, 200, 236, 6); fillStroke(ctx, '#15121e', INK, 4); if (dg > 0) { glowSpot(ctx, 1640, 720, 300, `rgba(170,110,255,${0.6 * dg})`); ctx.fillStyle = `rgba(190,140,255,${0.35 * dg})`; ctx.fillRect(1556, 616, 168, 220); }
      rr(ctx, 1550, 520, 180, 62, 8); fillStroke(ctx, '#241a33', INK, 3); onion(ctx, 1586, 552, 0.32); T(ctx, '.onion', 1666, 552, '34px "Lilita One"', dg > 0 ? '#e2c8ff' : '#8a7aa0'); ctx.restore();
      lamp(ctx, 1180, t, 1);
      // fog
      ctx.save(); for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(160,150,200,.08)'; ctx.beginPath(); ctx.ellipse(((i * 600 + t * 18) % 2600) - 300, 800 - i * 30, 520, 70, 0, 0, 7); ctx.fill(); } ctx.restore();
      // agents searching with torches
      [[AGENT, 300, 0], [AGENT2, 540, 1.7]].forEach(([who, x, ph]) => { const sweep = Math.sin(L * 0.9 + ph) * 0.12; drawChar(ctx, { ...who, x, y: 830, face: 1, mood: 'worried', arms: [0.08, 1.15 + sweep], hold: torchHold(1), lookX: 4 }, t); });
      const g = walkTo2(L, tWhat + 0.5, 1.8, 1260, 1640), fade = 1 - clamp((L - tWhat - 1.9) / 0.5);
      ghost(ctx, g.x, 830, 1, fade, g.walk);
    }, (ctx, t, k, L) => { const q = clamp((L - tCatch) / 0.3) * (1 - clamp((L - tWhat - 1.6) / 0.4)); if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.setTransform(1, 0, 0, 1, 0, 0); qmark(ctx, 1290, 250, L - tCatch, 220); ctx.restore(); }
      caption(ctx, 'NOBODY CAN SEE HIM', 960, 980, L - c(5, 'nobody'), 1.9, { size: 60 }); }, 0.1, 0.5); }

  // 7. Explain it like you're five: a crayon drawing on a kid's desk
  { const t0 = B(6, 0), c = at(t0), tU = c(6, 'understand'), tDark = c(6, 'dark'), tW = c(6, 'worry'), tEx = c(6, 'explain'), tFive = c(6, 'five');
    add(t0, 'cold crayon', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 530, z: 1.06 }, k);
      kidsDesk(ctx, t);
      ctx.save(); ctx.translate(960, 540); ctx.rotate(-0.015); ctx.translate(-960, -540);
      crayonText(ctx, 'THE DARK WEB', 260, 250, 150, '#3a2a7a', clamp((L - tU) / 1.0));
      crayonLine(ctx, onionPts(560, 600, 2.3), '#7d4698', 14, clamp((L - tDark) / 0.9), 3);
      crayonLine(ctx, [[560, 440], [540, 410], [520, 400]], '#3fae5e', 12, clamp((L - tDark - 0.8) / 0.3), 4); crayonLine(ctx, [[560, 440], [580, 412], [604, 404]], '#3fae5e', 12, clamp((L - tDark - 0.9) / 0.3), 5);
      [1.3, 0.9, 0.5].forEach((s, i) => crayonLine(ctx, onionPts(560, 620, s * 1.6), '#b07fd0', 8, clamp((L - tDark - 1.0 - i * 0.25) / 0.4), 6 + i));
      // sun with a smile
      const sw = clamp((L - tW) / 0.9); crayonLine(ctx, circlePts(1560, 270, 80, 80), '#f2a13a', 14, sw, 9);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; crayonLine(ctx, [[1560 + Math.cos(a) * 110, 270 + Math.sin(a) * 110], [1560 + Math.cos(a) * 150, 270 + Math.sin(a) * 150]], '#f2a13a', 10, clamp((L - tW - 0.5 - i * 0.04) / 0.2), 10 + i); }
      crayonLine(ctx, [[1525, 255], [1525, 262]], INK, 10, clamp((L - tW - 0.6) / 0.1), 30); crayonLine(ctx, [[1595, 255], [1595, 262]], INK, 10, clamp((L - tW - 0.6) / 0.1), 31);
      crayonLine(ctx, Array.from({ length: 12 }, (_, i) => [1525 + i * 6.4, 295 + Math.sin(i / 11 * Math.PI) * 16]), INK, 8, clamp((L - tW - 0.7) / 0.3), 32);
      // "like you're 5"
      crayonText(ctx, 'explained like you\'re', 760, 600, 110, '#d9483b', clamp((L - tEx) / 0.9));
      const fv = clamp((L - tEx - 0.9) / 0.4); if (fv > 0) { ctx.save(); ctx.translate(1500, 800); ctx.scale(pop(fv) * 1.6, pop(fv) * 1.6); crayonText(ctx, '5', 0, 0, 200, '#d9483b', 1, 'center', 0.08); ctx.restore(); crayonLine(ctx, circlePts(1505, 808, 130, 140), '#3a7bd5', 12, clamp((L - tFive + 0.3) / 0.6), 40); }
      ctx.restore();
      // crayon tip following the current stroke
      let tip = null; if (L > tU && L < tU + 1.0) tip = [260 + 940 * clamp((L - tU) / 1.0), 300, '#3a2a7a']; else if (L > tDark && L < tDark + 1.0) { const pts = onionPts(560, 600, 2.3), p = pts[Math.min(pts.length - 1, Math.floor(pts.length * (L - tDark) / 0.9))]; tip = [p[0], p[1], '#7d4698']; }
      else if (L > tW && L < tW + 1.0) tip = [1560 + Math.cos(-1.6 + (L - tW) / 0.9 * 6.8) * 80, 270 + Math.sin(-1.6 + (L - tW) / 0.9 * 6.8) * 80, '#f2a13a']; else if (L > tEx && L < tEx + 0.9) tip = [760 + 960 * clamp((L - tEx) / 0.9), 640, '#d9483b'];
      if (tip) crayonInHand(ctx, tip[0], tip[1], tip[2]);
    }, null, 0.02, 0.5); }

  // ---------------- CHAPTER SEVEN ----------------
  add(B(77, 0) - 0.1, 'ch7 card', (c, t, k, L) => chapterCard(c, t, L, 'SEVEN', 'So is the dark web evil?', (cc) => {
    onion(cc, 0, 10, 1.0); cc.strokeStyle = '#f2c84a'; cc.lineWidth = 9; cc.beginPath(); cc.ellipse(0, -112, 46, 12, 0, 0, 7); cc.stroke();
    [-1, 1].forEach(sd => { cc.beginPath(); cc.moveTo(sd * 34, -46); cc.quadraticCurveTo(sd * 58, -66, sd * 54, -90); cc.quadraticCurveTo(sd * 46, -66, sd * 20, -56); cc.closePath(); fillStroke(cc, '#d9483b', INK, 3); }); }), null, 0.02, 0.4);

  // 78. The crowd: criminals are only part of it
  { const t0 = B(78, 0), c = at(t0), tRem = c(78, 'remember'), tCrim = c(78, 'criminals');
    const cast = [CROWD(20), { ...VENDOR, id: 580 }, CROWD(21), CROWD(22), CROWD(23), { ...VENDOR, name: 'Hood2', color: '#3a2c2c', hairColor: '#1a1410', id: 581 }, CROWD(24), CROWD(25)];
    const crim = [1, 5];
    add(t0, 'good crowd', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.06 }, k);
      street(ctx, t, { seed: 21 }); lamp(ctx, 120, t, 1); lamp(ctx, 1800, t, 1);
      const mk = []; cast.forEach((who, i) => { const st = stroll(i, L, 300, 62, 2400, -240, 1); const isC = crim.includes(i);
        const lit = isC && L > tCrim; if (lit) glowSpot(ctx, st.x, FLOOR - 140, 200, 'rgba(255,70,60,.45)');
        drawChar(ctx, { ...who, x: st.x, y: FLOOR, face: 1, walk: st.walk, mood: lit ? 'worried' : (who.mood || 'neutral'), hold: !isC && i % 3 === 0 ? phoneHold : null, arms: !isC && i % 3 === 0 ? [st.walk ? -Math.sin(st.walk * Math.PI) * 0.3 : 0.06, 1.95] : undefined }, t); mk.push([st.x, isC]); });
      mk.forEach(([x, isC], i) => { const p = clamp((L - tRem - i * 0.08) / 0.3); if (p > 0 && x > 40 && x < 1880) { ctx.save(); ctx.globalAlpha = p; onion(ctx, x, FLOOR - 352 + Math.sin(t * 2 + i) * 4, 0.34); ctx.restore(); }
        const q = clamp((L - tCrim) / 0.3); if (isC && q > 0 && x > 40 && x < 1880) { ctx.save(); ctx.translate(x, FLOOR - 430); ctx.scale(pop(q), pop(q)); rr(ctx, -88, -24, 176, 48, 10); fillStroke(ctx, RED, INK, 3); T(ctx, 'CRIMINAL', 0, 2, '30px "Lilita One"', '#fff'); ctx.restore(); } });
    }, (ctx, t, k, L) => { caption(ctx, 'A CRIME SUPERMARKET?', 960, 120, L - 0.3, 2.8, { size: 64 }); caption(ctx, 'ONLY PART OF THE CROWD', 960, 990, L - c(78, 'only'), 2.0, { size: 60 }); }, 0.05, 0.5); }

  // 79. News on Tor for people in countries that block it
  { const t0 = B(79, 0), c = at(t0), tSite = c(79, 'website'), tBlock = c(79, 'block'), tRead = c(79, 'read'), tFb = c(79, 'facebook');
    const view = { lon: 80, lat: 34, span: 100 }, P = proj(view);
    const readers = [[[51.4, 35.7], 0], [[116.4, 39.9], 0.15], [[113.3, 23.1], 0.3], [[121.5, 31.2], 0.45], [[59.6, 36.3], 0.6], [[104.1, 30.6], 0.75], [[87.6, 43.8], 0.9], [[46.3, 38.1], 1.05]];
    add(t0, 'good news', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.05 }, k);
      const red = clamp((L - tBlock) / 0.5);
      mapInsert(ctx, t, { vivid: true, view, local: L, dimAll: true, highlight: red > 0 ? { China: '#e0503a', Iran: '#e0503a' } : {} });
      readers.forEach(([ll, d]) => { const p = clamp((L - tRead - d) / 0.3); if (p <= 0) return; const [x, y] = P(ll); ctx.save(); ctx.translate(x, y); ctx.scale(pop(p), pop(p));
        rr(ctx, -34, -26, 68, 46, 6); fillStroke(ctx, '#2b3038', INK, 3); ctx.fillStyle = '#fff'; ctx.fillRect(-28, -20, 56, 34); ctx.fillStyle = '#b8231e'; ctx.fillRect(-28, -20, 56, 9); ctx.fillStyle = '#9a948a'; ctx.fillRect(-22, -4, 44, 4); ctx.fillRect(-22, 4, 32, 4);
        ctx.beginPath(); ctx.moveTo(-44, 24); ctx.lineTo(44, 24); ctx.lineTo(50, 32); ctx.lineTo(-50, 32); ctx.closePath(); fillStroke(ctx, '#9aa1aa', INK, 2.5); onion(ctx, 30, -34, 0.18); ctx.restore(); });
      if (red > 0) [['BLOCKED', [100, 36]], ['BLOCKED', [54, 31]]].forEach(([s, ll], i) => { const [x, y] = P(ll); stamp(ctx, s, x, y + 80, L - tBlock - 0.2 - i * 0.2, -0.12, '#b3261e', 44); });
      const np = easeOut(clamp((L - tSite + 0.2) / 0.5)); if (np > 0) { ctx.save(); ctx.globalAlpha = np; ctx.translate((1 - np) * 120, 0); newsPage(ctx, 1220, 70, 620, 440, L); ctx.restore(); }
      const sp = easeOut(clamp((L - tFb) / 0.5)); if (sp > 0) { ctx.save(); ctx.globalAlpha = sp; socialPage(ctx, 1120 + (1 - sp) * 80, 300, 520, 330); ctx.restore(); }
    }, (ctx, t, k, L) => { caption(ctx, 'STILL READ THE NEWS', 620, 990, L - tRead, 2.0, { size: 58 }); }, 0.03, 0.5); }

  // 80a. Newspaper drop box: a whistleblower sends secrets through the onion
  { const t0 = B(80, 0), c = at(t0), tW = c(80, 'whistleblowers'), tSend = c(80, 'send'), tTr = c(80, 'without');
    add(t0, 'good dropbox', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 520, z: 1.04 }, { x: 960, y: 510, z: 1.1 }, k);
      // right: newsroom
      room(ctx, t, { wall: '#e4d9c2', wall2: '#b9a88a', wainscot: 640, floor: '#6b5a48', items: cc => {
        [[1120, 'NEW YORK', 9], [1300, 'LONDON', 2], [1480, 'TOKYO', 11]].forEach(([x, lab, h]) => { wallClock(cc, x, 150, 52, t, h); T(cc, lab, x, 226, '900 20px "Nunito"', '#5a4a3a'); });
        [[1640, 260], [1780, 300]].forEach(([x, y], i) => { rr(cc, x - 60, y, 120, 160, 3); fillStroke(cc, '#f6efdd', INK, 3); cc.fillStyle = INK; cc.fillRect(x - 44, y + 18, 88, 10); cc.fillStyle = '#9a948a'; for (let j = 0; j < 6; j++) cc.fillRect(x - 44, y + 44 + j * 16, 88 - (j % 3) * 14, 6); });
        plant(cc, 1080, FLOOR, 1); } });
      // left: whistleblower's dark flat (diagonal split)
      ctx.save(); ctx.beginPath(); ctx.moveTo(-400, -400); ctx.lineTo(1000, -400); ctx.lineTo(820, H + 400); ctx.lineTo(-400, H + 400); ctx.closePath(); ctx.clip();
      room(ctx, t, { wall: '#26304a', wall2: '#1e263c', wainscot: 660, floor: '#2e2a30', dark: 0.15, items: cc => { windowFrame(cc, 120, 170, 260, 240, t, { sky0: '#0f1630', sky1: '#232a50', night: true }); frameArt(cc, 470, 210, 150, 120, 'land'); } });
      drawChar(ctx, { name: 'Whistle', hair: 'long', hairColor: '#4a3220', outfit: 'shirt', color: '#7d9ab8', legs: '#2f3440', id: 571, x: 420, y: FLOOR - 4, face: 1, mood: 'worried', arms: [0.95 + Math.sin(t * 10) * 0.05, 1.0 + Math.sin(t * 12 + 1) * 0.05], glow: { color: 'rgba(140,200,255,.55)', side: 1 } }, t);
      tableSide(ctx, 330, 420, FLOOR - 200, '#4a3428');
      laptopSide(ctx, 550, FLOOR - 200, t, { face: -1 });
      [0, 1, 2].forEach(j => { rr(ctx, 650 - j * 4, FLOOR - 212 - j * 10, 90, 12, 2); fillStroke(ctx, ['#e8d9a8', '#d8c48a', '#f0e2b6'][j], INK, 2); });
      T(ctx, 'CONFIDENTIAL', 694, FLOOR - 232, '900 13px "Nunito"', RED);
      rr(ctx, 360, FLOOR - 226, 30, 26, 4); fillStroke(ctx, '#e8e2d4', INK, 2.5);
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(1000, -400); ctx.lineTo(820, H + 400); ctx.stroke();
      // the onion relay in the middle
      const tun = [[860, 380], [960, 330], [1060, 380]]; tun.forEach(([x, y], i) => { glowSpot(ctx, x, y, 110, 'rgba(170,110,255,.35)'); onion(ctx, x, y, 0.55 + Math.sin(t * 3 + i) * 0.02); });
      dropBox(ctx, 1380, 470, clamp((L - tSend - 1.2) / 0.3) * (1 - clamp((L - tSend - 2.4) / 0.6)));
      drawChar(ctx, { name: 'Editor', hair: 'short', hairColor: '#2a1c16', outfit: 'shirt', color: '#c9783a', legs: '#2f3440', glasses: true, id: 572, x: 1720, y: FLOOR, face: -1, mood: L > tSend + 1.4 ? 'smug' : 'neutral', ...idle(t, 3) }, t);
      // envelope flight: laptop -> onions -> slot
      const f = clamp((L - tSend) / 1.4); if (f > 0 && f < 1) { const pts = [[580, 600], [860, 380], [960, 330], [1060, 380], [1380, 610]], seg = f * 4, i = Math.min(3, Math.floor(seg)), u = easeInOut(seg - i);
        envelope(ctx, lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u) - Math.sin(u * Math.PI) * 30, 0.42, { label: 'SECRETS', sealed: true, rot: Math.sin(t * 4) * 0.08 }); }
      // the trace that finds nothing
      const tr = clamp((L - tTr) / 0.7); if (tr > 0) { magnifier(ctx, 1000, 900, 1.0, 0.2); qmark(ctx, 1110, 780, L - tTr - 0.4, 120); }
    }, (ctx, t, k, L) => { caption(ctx, 'WHISTLEBLOWERS', 960, 110, L - tW, 2.2, { size: 62 }); }, 0.06, 0.5); }

  // 80b. Who uses it: journalists, activists, ordinary people under governments that read messages
  { const t0 = B(80, 'journalists'), c = at(t0), tJ = 0, tA = c(80, 'activists'), tO = c(80, 'ordinary'), tG = c(80, 'governments');
    add(t0, 'good users', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 545, z: 1.04 }, k);
      deskBg(ctx, '#232838');
      const panels = [[tJ, 80, '#d9c7a4', 'JOURNALISTS'], [tA, 680, '#bcd3c4', 'ACTIVISTS'], [tO, 1280, '#c9c0dc', 'ORDINARY PEOPLE']];
      panels.forEach(([ti, x, col, lab], i) => { const p = easeOut(clamp((L - ti) / 0.5)); if (p <= 0) return; ctx.save(); ctx.globalAlpha = p; ctx.translate(0, (1 - p) * 60);
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 10, 130, 560, 840); ctx.save(); ctx.beginPath(); ctx.rect(x, 120, 560, 840); ctx.clip();
        ctx.fillStyle = col; ctx.fillRect(x, 120, 560, 840); ctx.fillStyle = shade(col, 0.8); ctx.fillRect(x, 780, 560, 200); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 780); ctx.lineTo(x + 560, 780); ctx.stroke();
        const cx = x + 280;
        if (i === 0) { bookshelf(ctx, x + 30, 330, 150, 300, 4); frameArt(ctx, x + 400, 300, 120, 90, 'land'); rr(ctx, x + 300, 640, 230, 18, 4); fillStroke(ctx, '#7a5638', INK, 3); rr(ctx, x + 320, 658, 18, 122, 3); fillStroke(ctx, '#5a3d2c', INK, 2.5); rr(ctx, x + 490, 658, 18, 122, 3); fillStroke(ctx, '#5a3d2c', INK, 2.5);
          laptopSide(ctx, x + 430, 640, t, { face: -1 }); onion(ctx, x + 470, 560, 0.22);
          drawChar(ctx, { name: 'Journo', hair: 'short', hairColor: '#6b4a2a', outfit: 'shirt', color: '#5a6f86', legs: '#2f3440', glasses: true, id: 573, x: cx - 40, y: 780, s: 0.9, face: 1, arms: [0.1, 1.0 + Math.sin(t * 6) * 0.05], hold: padHold, holdSide: -1, mood: 'neutral' }, t);
          rr(ctx, cx - 70, 664, 52, 22, 3); fillStroke(ctx, '#f6efdd', INK, 2); T(ctx, 'PRESS', cx - 44, 675, '900 14px "Nunito"', RED); }
        if (i === 1) { ctx.fillStyle = '#9fb7a8'; for (let j = 0; j < 4; j++) ctx.fillRect(x + 40 + j * 130, 200, 90, 300); windowFrame(ctx, x + 330, 200, 180, 160, t, { city: true });
          drawChar(ctx, { name: 'Activist', hair: 'long', hairColor: '#c9a24a', outfit: 'tee', color: '#d5485a', legs: '#3a3046', id: 574, x: cx, y: 780, s: 0.9, face: 0, arms: [0.1 + Math.sin(t * 1.3) * 0.05, 2.75 + Math.sin(t * 2.2) * 0.08], hold: signHold(['FREE', 'SPEECH']), mood: 'angry' }, t);
          rr(ctx, x + 60, 700, 120, 80, 6); fillStroke(ctx, '#3a3f48', INK, 3); ctx.fillStyle = '#8fd0ff'; ctx.fillRect(x + 70, 708, 100, 58); onion(ctx, x + 120, 737, 0.2); }
        if (i === 2) { windowFrame(ctx, x + 60, 190, 440, 300, t, { sky0: '#26304a', sky1: '#3a3f66' });
          const eo = easeOut(clamp((L - tG) / 0.5)); if (eo > 0) eye(ctx, x + 280, 340, 0.95, eo, Math.sin(t * 0.8) * 0.5);
          drawChar(ctx, { name: 'Ordinary', hair: 'side', hairColor: '#2a1c16', outfit: 'hoodie', color: '#3f6f5a', legs: '#2f3440', id: 575, x: cx - 30, y: 780, s: 0.9, face: 0, arms: [0.1, 2.2], hold: phoneHold, mood: L > tG ? 'worried' : 'neutral', lookY: L > tG ? -4 : 3 }, t);
          bubbleMsg(ctx, x + 440, 600, L > tG + 0.6); }
        ctx.restore();
        rr(ctx, x + 40, 140, 480, 64, 10); fillStroke(ctx, '#fbf7ec', INK, 3.5); T(ctx, lab, x + 280, 173, '40px "Lilita One"', '#24305e');
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(x, 120, 560, 840); ctx.restore(); });
    }, null, 0.04, 0.5); }

  // 81. Same tool: a drug dealer and a dissident under one onion; the Navy gave it away
  { const t0 = B(81, 0), c = at(t0), tD = c(81, 'dealer'), tDis = c(81, 'dissident'), tBuild = c(81, 'build'), tGave = c(81, 'gave');
    add(t0, 'good split', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.06 }, k);
      // left: dealer's den
      ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 1360, H + 800); ctx.clip();
      room(ctx, t, { wall: '#4a2430', wall2: '#3a1c26', wainscot: 660, floor: '#2e2226', dark: 0.12, items: cc => { windowFrame(cc, 120, 180, 240, 220, t, { sky0: '#1a1020', sky1: '#3a1c2a', night: true }); } });
      [[160, 800], [250, 760], [200, 720]].forEach(([x, y], i) => parcel(ctx, x, y, 0.55, { rot: (i - 1) * 0.05 }));
      drawChar(ctx, { ...VENDOR, x: 560, y: FLOOR - 4, face: 1, mood: 'smug', arms: [0.95 + Math.sin(t * 9) * 0.05, 1.05 + Math.sin(t * 11) * 0.05], glow: { color: 'rgba(200,140,255,.5)', side: 1 }, id: 582 }, t);
      tableSide(ctx, 470, 400, FLOOR - 200, '#3a2a26');
      laptopSide(ctx, 720, FLOOR - 200, t, { face: -1 });
      ctx.restore();
      // right: dissident's room
      ctx.save(); ctx.beginPath(); ctx.rect(960, -400, 1400, H + 800); ctx.clip();
      room(ctx, t, { wall: '#3f6f8f', wall2: '#2f5a76', wainscot: 660, floor: '#4a3a30', items: cc => { bookshelf(cc, 1640, 300, 200, 360, 6); rr(cc, 1500, 220, 120, 150, 3); fillStroke(cc, '#fbf3dc', INK, 3); T(cc, 'FREE', 1560, 270, '34px "Lilita One"', RED); T(cc, 'PRESS', 1560, 316, '34px "Lilita One"', '#24305e'); } });
      drawChar(ctx, { name: 'Dissident', hair: 'long', hairColor: '#2a1c16', outfit: 'shirt', color: '#e0a03a', legs: '#3a3046', glasses: true, id: 583, x: 1360, y: FLOOR - 4, face: -1, mood: 'worried', arms: [1.05 + Math.sin(t * 10) * 0.05, 0.95 + Math.sin(t * 12) * 0.05], glow: { color: 'rgba(200,140,255,.5)', side: -1 } }, t);
      tableSide(ctx, 1050, 400, FLOOR - 200, '#7a5638');
      laptopSide(ctx, 1200, FLOOR - 200, t, { face: 1 });
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(960, -400); ctx.lineTo(960, H + 400); ctx.stroke();
      // reveal masks (dark until named)
      const dl = clamp((L - tD + 0.3) / 0.5), ds = clamp((L - tDis + 0.3) / 0.5);
      ctx.fillStyle = `rgba(8,8,16,${0.85 * (1 - dl)})`; ctx.fillRect(-400, -400, 1360, H + 800); ctx.fillStyle = `rgba(8,8,16,${0.85 * (1 - ds)})`; ctx.fillRect(960, -400, 1400, H + 800);
      // the one onion, wired to both laptops
      const pul = 1 + Math.sin(t * 2.4) * 0.02 + (L > tBuild ? 0.08 * Math.max(0, Math.sin((L - tBuild) * 4)) * clamp(1 - (L - tBuild) / 1.5) : 0);
      ctx.save(); ctx.strokeStyle = 'rgba(205,160,255,.85)'; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 40;
      if (dl > 0) { ctx.globalAlpha = dl; ctx.beginPath(); ctx.moveTo(900, 330); ctx.quadraticCurveTo(780, 380, 760, FLOOR - 300); ctx.stroke(); }
      if (ds > 0) { ctx.globalAlpha = ds; ctx.beginPath(); ctx.moveTo(1020, 330); ctx.quadraticCurveTo(1140, 380, 1160, FLOOR - 300); ctx.stroke(); } ctx.restore();
      glowSpot(ctx, 960, 290, 260, 'rgba(170,110,255,.45)'); onion(ctx, 960, 300, 1.55 * pul);
      const gv = clamp((L - tGave) / 0.4); if (gv > 0) { ctx.save(); ctx.translate(960, 300); ctx.scale(pop(gv), pop(gv));
        ctx.save(); onionPath(ctx, 0, 0, 1.55); ctx.clip(); ctx.fillStyle = INK; ctx.fillRect(-12, -120, 24, 240); ctx.fillRect(-100, 12, 200, 24); ctx.fillStyle = '#e0503a'; ctx.fillRect(-8, -120, 16, 240); ctx.fillRect(-100, 16, 200, 16); ctx.restore();
        [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(0, -104); ctx.bezierCurveTo(sd * 20, -150, sd * 64, -140, sd * 44, -112); ctx.bezierCurveTo(sd * 34, -100, sd * 14, -102, 0, -104); ctx.closePath(); fillStroke(ctx, '#e0503a', INK, 4); });
        ctx.beginPath(); ctx.arc(0, -106, 11, 0, 7); fillStroke(ctx, '#b8322a', INK, 3);
        ctx.rotate(0.12); rr(ctx, 60, 60, 230, 70, 8); fillStroke(ctx, '#fbf3dc', INK, 3); T(ctx, 'FREE', 175, 82, '32px "Lilita One"', RED); T(ctx, 'from the U.S. Navy', 175, 112, '700 26px "Caveat"', '#24305e'); ctx.restore(); }
    }, (ctx, t, k, L) => { caption(ctx, 'SAME TOOL', 960, 990, L - c(81, 'same'), 2.6, { size: 70 }); }, 0.05, 0.5); }

  // ---------------- ENDING ----------------
  // 82. Back to Atlanta: the moment the agents stepped in
  { const t0 = B(82, 0), c = at(t0), tNot = c(82, 'not');
    add(t0, 'end atlanta', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 560, z: 1.06 }, { x: 930, y: 555, z: 1.14 }, k);
      hall(ctx, t, L + 20);
      drawChar(ctx, { ...AGENT2, x: 1170, y: FLOOR, face: -1, mood: 'angry', ...idle(t, 2) }, t);
      traveller(ctx, t, OXY, { x: 720, walk: 0, face: 1 }, FLOOR, 1, '#7a2f2a', { mood: 'shock' });
      drawChar(ctx, { ...AGENT, x: 960, y: FLOOR, face: -1, mood: 'angry', arms: [0.06, 1.5], hold: badgeHold }, t);
    }, (ctx, t, k, L) => { dateTag(ctx, '31 AUGUST 2017 · ATLANTA AIRPORT', L - 0.3); caption(ctx, 'NOT BY BREAKING TOR', 960, 960, L - tNot, 2.0, { size: 66 }); }, 0.04, 0.6); }

  // 83. The tip jar: his forum signature and coins dropping in
  { const t0 = B(83, 0), c = at(t0), tTip = c(83, 'tip'), tYes = c(83, 'yes'), tAddr = c(83, 'address'), tHappy = c(83, 'happy');
    const drops = [0, 0.35, 0.7, 1.1, 1.4, 1.8, 2.1, 2.5].map(d => tHappy - 0.6 + d);
    add(t0, 'end tipjar', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 990, y: 530, z: 1.06 }, k);
      deskBg(ctx, '#20243a');
      monitor(ctx, 110, 120, 1040, 640, ([x, y, w, h]) => {
        const r = browser(ctx, x, y, w, h, 'forum · dreammarket…onion'); const [cx, cy, cw] = r; ctx.save(); ctx.beginPath(); ctx.rect(...r); ctx.clip();
        ctx.fillStyle = '#3a2152'; ctx.fillRect(cx, cy, cw, 60); T(ctx, 'DREAM MARKET  ›  FORUM', cx + 24, cy + 31, '30px "Lilita One"', '#f4d98a', 'left');
        rr(ctx, cx + 24, cy + 84, cw - 48, 460, 10); fillStroke(ctx, '#fff', '#c9c2b4', 2); monsterAvatar(ctx, cx + 90, cy + 150, 1); T(ctx, 'OxyMonster', cx + 150, cy + 132, '34px "Lilita One"', '#3a2152', 'left');
        rr(ctx, cx + 150, cy + 156, 236, 34, 17); fillStroke(ctx, RED, INK, 2); T(ctx, 'SENIOR MODERATOR', cx + 268, cy + 174, '900 18px "Nunito"', '#fff');
        ctx.fillStyle = '#9a948a'; for (let i = 0; i < 4; i++) ctx.fillRect(cx + 60, cy + 230 + i * 28, cw - 200 - (i === 3 ? 260 : 0), 10);
        ctx.strokeStyle = '#c9c2b4'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(cx + 60, cy + 360); ctx.lineTo(cx + cw - 60, cy + 360); ctx.stroke(); ctx.setLineDash([]);
        const hp = clamp((L - tTip) / 0.4); if (hp > 0) { ctx.fillStyle = `rgba(244,197,66,${0.55 * hp})`; rr(ctx, cx + 50, cy + 378, cw - 100, 140, 10); ctx.fill(); }
        T(ctx, 'Like my work? Tip jar:', cx + 64, cy + 410, '700 40px "Caveat"', '#24305e', 'left');
        btc(ctx, cx + 92, cy + 474, 24); T(ctx, '1Fq7 · · · x9Kd', cx + 130, cy + 474, '900 32px "Nunito"', '#2a2d36', 'left');
        const ap = clamp((L - tAddr) / 0.4); if (ap > 0) ringAround(ctx, cx + 250, cy + 474, 380, 50, ap, RED);
        ctx.restore(); });
      tipJar(ctx, 1520, 900, 1.15, Math.max(0, drops.filter(d => L > d + 0.55).length + 3), L, drops);
      drops.forEach((d, i) => { if (i % 2) return; const q = clamp((L - d - 0.5) / 0.25) * (1 - clamp((L - d - 1.4) / 0.3)); if (q > 0) { ctx.save(); ctx.globalAlpha = q; T(ctx, ['thanks!!', 'great work', 'cheers m8'][i / 2 % 3 | 0], 1520 + [-190, 200, -170, 190][i / 2 | 0], 470 - (L - d) * 20, '700 40px "Caveat"', '#fbf3dc'); ctx.restore(); } });
    }, (ctx, t, k, L) => { caption(ctx, 'A TIP JAR', 1520, 230, L - tYes, 2.2, { size: 70 }); }, 0.04, 0.5); }

  // 84. The notebook: 15 of the 17 payments out of the tip jar lead to one man
  { const t0 = B(84, 0), c = at(t0), tFif = c(84, 'fifteen'), tMan = c(84, 'man'), tGal = c(84, 'gal');
    const accts = ['A7', 'B2', 'C9', 'D4', 'E1', 'F8', 'G3', 'H6', 'J5', 'K2', 'L9', 'M1', 'N7', 'P4', 'Q8', 'R3', 'S6'], other = [5, 12];
    const rows = accts.map((a, i) => ['TIP JAR', 'ACCT ' + a, (0.02 + hash(i * 5) * 0.4).toFixed(2), other.includes(i) ? '#8a8078' : '#2a3a7a']);
    const NB = { x: 640, y: 560, s: 0.84 };
    const rowXY = (i) => { const side = i < 10 ? -1 : 1, yy = -178 + (i % 10) * 44; return [NB.x + NB.s * (side < 0 ? -210 : 214), NB.y + NB.s * yy, side]; };
    add(t0, 'end notebook', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 530, z: 1.05 }, k);
      deskBg(ctx, '#2a2433');
      notebook(ctx, NB.x, NB.y, NB.s, rows, clamp((L - 0.2) / 1.4), { title: 'TIP JAR PAYMENTS OUT' });
      // highlighter over the 15
      let hl = 0; rows.forEach((r, i) => { if (other.includes(i)) return; const p = clamp((L - tFif - hl * 0.09) / 0.2); hl++; if (p <= 0) return; const [x, y] = rowXY(i);
        ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(250,220,60,.75)'; rr(ctx, x - 170 * NB.s, y - 17 * NB.s, 352 * NB.s * p, 34 * NB.s, 6); ctx.fill(); ctx.restore(); });
      // strings to the photo
      const sp = clamp((L - tMan + 0.6) / 0.8); if (sp > 0) { ctx.save(); ctx.strokeStyle = 'rgba(200,40,40,.8)'; ctx.lineWidth = 3; rows.forEach((r, i) => { if (other.includes(i)) return; const [x, y] = rowXY(i), sx = x + 180 * NB.s, ex = 1530, ey = 520; ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(lerp(sx, ex, easeOut(sp)), lerp(y, ey, easeOut(sp))); ctx.stroke(); }); ctx.restore(); }
      const ph = clamp((L - tMan + 0.3) / 0.5); if (ph > 0) { ctx.save(); ctx.globalAlpha = ph; oxyPhoto(ctx, 1560, 500, 1.35 * (0.8 + 0.2 * easeOut(ph)), 0.04, t); ctx.restore(); ctx.beginPath(); ctx.arc(1560, 330, 14, 0, 7); fillStroke(ctx, RED, INK, 3); }
      // counter
      const n = Math.min(15, Math.floor(clamp((L - tFif) / 1.4) * 15 + (L > tFif ? 1 : 0)));
      if (L > tFif) { ctx.save(); rr(ctx, 1330, 110, 460, 120, 14); fillStroke(ctx, '#fbf7ec', INK, 4); T(ctx, `${n} of 17`, 1560, 172, '80px "Lilita One"', n >= 15 ? RED : INK); ctx.restore(); }
    }, (ctx, t, k, L) => { nameCard(ctx, 'GAL VALLERIUS', 'AKA OXYMONSTER', L - tGal); }, 0.04, 0.5); }

  // 85. His posts vs his public posts: same habits
  { const t0a = B(85, 0), t0b = B(85, 'same'), cA = at(t0a);
    const tF = cA(85, 'oxy'), tG = cA(85, "gal's"), tDbl = cA(85, 'double'), tQ = cA(85, 'quotation'), tFr = cA(85, 'french'), tCh = B(86, 'cheers') - t0a, tSign = B(86, 'sign') - t0a;
    const forum = ['Thanks for the "feedback" guys!!', 'Stay safe and use PGP!!', 'Merci à tous !!', 'Cheers'];
    const social = ['Best "beard day" ever!!', 'Training hard for the contest!!', 'Bonne journée à tous !!', 'Cheers'];
    const FX = 120, SX = 1010, CW = 790, PY = 300;
    const marks = (ctx, La) => {
      const font = '700 40px "Caveat"';
      [[FX, forum], [SX, social]].forEach(([x, lines]) => {
        const ly = (i) => PY + 108 + i * 52;
        // "!!"
        lines.forEach((ln, i) => { const j = ln.indexOf('!!'); if (j < 0) return; const x0 = x + 26 + measure(ctx, ln.slice(0, j), font), w = measure(ctx, '!!', font); ringAround(ctx, x0 + w / 2, ly(i), w, 40, clamp((La - tDbl - i * 0.15) / 0.4), '#e0603a'); });
        // quotes
        lines.forEach((ln, i) => { const j = ln.indexOf('"'), j2 = ln.indexOf('"', j + 1); if (j < 0) return; const x0 = x + 26 + measure(ctx, ln.slice(0, j), font), w = measure(ctx, ln.slice(j, j2 + 1), font); ringAround(ctx, x0 + w / 2, ly(i), w, 40, clamp((La - tQ) / 0.5), '#3a7bd5'); });
        // French line
        const fr = clamp((La - tFr) / 0.4); if (fr > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(120,200,120,.6)'; rr(ctx, x + 18, ly(2) - 24, (measure(ctx, lines[2], font) + 20) * fr, 48, 6); ctx.fill(); ctx.restore(); }
        // Cheers
        const ch = clamp((La - tCh) / 0.5); if (ch > 0) ringAround(ctx, x + 26 + measure(ctx, 'Cheers', font) / 2, ly(3), measure(ctx, 'Cheers', font) + 10, 44, ch, RED);
      });
      const ch = clamp((La - tCh - 0.3) / 0.6); if (ch > 0) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(FX + 200, PY + 264); ctx.quadraticCurveTo(960, PY + 420, lerp(FX + 200, SX + 26, ch), PY + 264); ctx.stroke(); ctx.restore(); }
    };
    const scene = (ctx, t, La) => {
      deskBg(ctx, '#1f2433');
      // headers
      const a = easeOut(clamp((La - tF + 0.3) / 0.5)), b = easeOut(clamp((La - tG + 0.3) / 0.5));
      ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 40);
      rr(ctx, FX, 150, CW, 110, 12); fillStroke(ctx, '#3a2152', INK, 4); monsterAvatar(ctx, FX + 64, 205, 0.9); T(ctx, 'OXYMONSTER', FX + 130, 190, '42px "Lilita One"', '#f4d98a', 'left'); T(ctx, 'dark web forum · anonymous', FX + 130, 232, '800 22px "Nunito"', '#d8c8ee', 'left');
      postCard(ctx, FX, PY, CW, forum, { user: 'OxyMonster', meta: 'Senior Moderator', userCol: '#3a2152', avatar: (cc, x, y) => monsterAvatar(cc, x, y, 0.55) });
      ctx.restore();
      ctx.save(); ctx.globalAlpha = b; ctx.translate(0, (1 - b) * 40);
      rr(ctx, SX, 150, CW, 110, 12); fillStroke(ctx, '#e8eef6', INK, 4); ctx.save(); ctx.beginPath(); ctx.arc(SX + 64, 205, 40, 0, 7); ctx.clip(); ctx.fillStyle = '#9fc0cf'; ctx.fillRect(SX + 20, 160, 90, 90); ctx.translate(SX + 64, 238); ctx.scale(0.55, 0.55); oxyHead(ctx, t); ctx.restore(); ctx.beginPath(); ctx.arc(SX + 64, 205, 40, 0, 7); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      T(ctx, 'GAL', SX + 130, 190, '42px "Lilita One"', '#24305e', 'left'); T(ctx, 'public social media · real name', SX + 130, 232, '800 22px "Nunito"', '#5a6f86', 'left');
      postCard(ctx, SX, PY, CW, social, { user: 'Gal', meta: 'public post', userCol: '#24305e', avatar: (cc, x, y) => { cc.save(); cc.beginPath(); cc.arc(x, y, 24, 0, 7); cc.clip(); cc.fillStyle = '#9fc0cf'; cc.fillRect(x - 30, y - 30, 60, 60); cc.translate(x, y + 20); cc.scale(0.33, 0.33); oxyHead(cc, t); cc.restore(); } });
      ctx.restore();
      // same-habit chips
      [['!!', tDbl], ['" "', tQ], ['FRANÇAIS', tFr], ['CHEERS', tCh]].forEach(([s, ti], i) => { const p = clamp((La - ti) / 0.3); if (p <= 0) return; const x = 470 + i * 330; ctx.save(); ctx.translate(x, 900); ctx.scale(pop(p), pop(p)); rr(ctx, -140, -40, 280, 80, 40); fillStroke(ctx, i === 3 ? RED : '#fbf7ec', INK, 4); T(ctx, s, 0, 3, '44px "Lilita One"', i === 3 ? '#fff' : '#24305e'); ctx.restore(); });
      marks(ctx, La);
    };
    add(t0a, 'end posts', (ctx, t, k, L) => { camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 530, z: 1.03 }, k); scene(ctx, t, L); },
      null, 0.04, 0.5);
    add(t0b, 'end habits', (ctx, t, k, L) => { camera(ctx, { x: 960, y: 560, z: 1.03 }, { x: 960, y: 520, z: 1.1 }, k); scene(ctx, t, L + (t0b - t0a)); },
      (ctx, t, k, L) => { caption(ctx, 'SAME HABITS', 960, 1000, L, 1.6, { size: 64 }); caption(ctx, 'CHEERS.', 960, 100, L + (t0b - t0a) - tCh, 2.2, { size: 84, fill: '#ff8a7a' }); }, 0.04, 0); }

  // 87a. Wait for him to come to America: France -> Atlanta
  { const t0 = B(87, 0), c = at(t0), view = { lon: -40, lat: 40, span: 118 }, P = proj(view), A = P([3.0, 47.5]), Bp = P([-84.39, 33.75]);
    add(t0, 'end flight', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 900, y: 540, z: 1.05 }, k);
      mapInsert(ctx, t, { vivid: true, view, local: L, dimAll: true, highlight: { France: '#5a8ad5', 'United States of America': '#e0c27a' }, routes: [{ from: [3.0, 47.5], to: [-84.39, 33.75], at: 0.6, dur: 2.6, color: '#b3261e' }], pins: [{ at: [-84.39, 33.75], label: 'ATLANTA', t0: 0.3, dy: 52 }, { at: [3.0, 47.5], label: 'FRANCE', t0: 0.1 }] });
      const p = easeOut(clamp((L - 0.6) / 2.6)), mx = (A[0] + Bp[0]) / 2, my = Math.min(A[1], Bp[1]) - Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) * 0.25, q = p, x = (1 - q) * (1 - q) * A[0] + 2 * (1 - q) * q * mx + q * q * Bp[0], y = (1 - q) * (1 - q) * A[1] + 2 * (1 - q) * q * my + q * q * Bp[1];
      const dx = 2 * (1 - q) * (mx - A[0]) + 2 * q * (Bp[0] - mx), dy = 2 * (1 - q) * (my - A[1]) + 2 * q * (Bp[1] - my); if (L > 0.6) planeIcon(ctx, x, y, Math.atan2(dy, dx), 1.5);
    }, (ctx, t, k, L) => { caption(ctx, 'WAIT FOR HIM TO COME', 960, 990, L - c(87, 'wait'), 2.6, { size: 60 }); }, 0.03, 0.5); }

  // 87b. And he did: passport control, the agents walk up
  { const t0 = B(87, 'and'), c = at(t0), tB = c(87, 'beard');
    add(t0, 'end passport', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.04 }, { x: 980, y: 540, z: 1.1 }, k);
      room(ctx, t, { wall: '#cfd8df', wall2: '#9fb0bd', wainscot: 600, floor: '#a99f90', tiles: true, items: cc => {
        rr(cc, 640, 90, 820, 90, 8); fillStroke(cc, '#1b2a4a', INK, 4); T(cc, 'PASSPORT CONTROL', 1050, 136, '50px "Lilita One"', '#ffd84a');
        rr(cc, 1520, 100, 300, 70, 8); fillStroke(cc, '#1b1f27', INK, 3); T(cc, 'VISITORS →', 1670, 136, '36px "Lilita One"', '#fff');
        frameArt(cc, 1560, 220, 200, 150, 'seal'); wallClock(cc, 1400, 300, 44, t, 4);
        cc.fillStyle = '#b9c6d0'; for (let x = 120; x < 1900; x += 220) cc.fillRect(x, 200, 8, 400); } });
      // officer behind the booth
      drawChar(ctx, { ...COP(5), name: 'Officer', x: 360, y: FLOOR - 110, face: 1, mood: 'neutral', arms: [0.1, L > 0.6 ? 0.9 : 0.1], id: 590 }, t);
      rr(ctx, 170, 600, 420, 240, 6); fillStroke(ctx, '#3a4a5e', INK, 4); rr(ctx, 150, 580, 460, 30, 5); fillStroke(ctx, '#6e7a87', INK, 3.5); ctx.fillStyle = 'rgba(200,230,255,.25)'; ctx.fillRect(170, 470, 420, 110); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(170, 470, 420, 110);
      T(ctx, 'U.S.', 380, 680, '40px "Lilita One"', '#ffd84a'); T(ctx, 'CUSTOMS & BORDER', 380, 730, '900 22px "Nunito"', '#e8eef6');
      const ag = walkTo2(L, 1.9, 1.4, 1900, 1050), ag2 = walkTo2(L, 2.1, 1.5, 2150, 1290), seen = L > 2.9;
      const strok = L > tB - 0.2 && L < tB + 1.4;
      suitcase(ctx, 900, FLOOR, 0.95, '#7a2f2a');
      oxy(ctx, t, { x: 760, y: FLOOR, face: seen ? 1 : -1, mood: seen ? 'shock' : 'smug', arms: [strok ? 2.7 + Math.sin(L * 7) * 0.1 : 0.1, seen ? 0.3 : (L < 1.8 ? 1.25 : 0.1)], hold: !seen && L < 1.8 ? passportHold : null, holdSide: 1, ...(strok ? { hold: combHold, holdSide: -1 } : {}) });
      drawChar(ctx, { ...AGENT2, x: ag2.x, y: FLOOR, face: -1, walk: ag2.walk, mood: 'angry' }, t);
      drawChar(ctx, { ...AGENT, x: ag.x, y: FLOOR, face: -1, walk: ag.walk, mood: 'angry', arms: [0.06, ag.done ? 1.4 : 0.1], hold: badgeHold }, t);
      // queue posts
      [700, 1500].forEach(x => { rr(ctx, x - 8, FLOOR - 150, 16, 150, 4); fillStroke(ctx, '#c9ced6', INK, 3); }); ctx.strokeStyle = '#2f5f9a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(1500, FLOOR - 134); ctx.lineTo(1900, FLOOR - 134); ctx.stroke();
    }, (ctx, t, k, L) => { dateTag(ctx, '31 AUGUST 2017 · ATLANTA AIRPORT', L - 0.2); caption(ctx, 'FOR THE BEARD CONTEST', 960, 1000, L - tB + 0.2, 2.0, { size: 58 }); }, 0.04, 0.5); }

  // 88. The laptop at the airport: Tor, Dream Market login, bitcoin, and a key named OxyMonster
  { const t0 = B(88, 'agents'), c = at(t0), tTor = c(88, 'tor'), tLog = c(88, 'logins'), tBtc = c(88, 'half'), tKey = c(88, 'encryption'), tName = c(88, 'name'), tOxy = c(88, 'oxy');
    add(t0, 'end laptop', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.12 }, k);
      room(ctx, t, { wall: '#7d8a96', wall2: '#5d6874', wainscot: 640, floor: '#4a4d52', lamps: [[960, 40]], items: cc => {
        rr(cc, 1420, 160, 420, 220, 6); fillStroke(cc, '#1d2430', INK, 5); cc.fillStyle = 'rgba(160,190,220,.18)'; cc.fillRect(1430, 170, 400, 200); T(cc, 'INTERVIEW 2', 1630, 420, '900 24px "Nunito"', '#2a2f38');
        cabinet(cc, 90, FLOOR - 230); wallClock(cc, 420, 220, 44, t, 7); } });
      oxy(ctx, t, { x: 300, y: FLOOR, face: 1, mood: L > tOxy ? 'shock' : 'sad', ...idle(t, 4) });
      drawChar(ctx, { ...AGENT, x: 1620, y: FLOOR, face: -1, mood: 'neutral', arms: [L > tTor ? 1.25 + Math.sin(L * 1.5) * 0.06 : 0.1, 0.08] }, t);
      // table
      rr(ctx, 120, 770, 1680, 30, 5); fillStroke(ctx, '#8a9198', INK, 4); rr(ctx, 160, 800, 1600, 150, 4); fillStroke(ctx, '#6e757c', INK, 3.5);
      laptopFront(ctx, 960, 770, 720, ([x, y, w, h]) => {
        const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#1d3a6a'); g.addColorStop(1, '#2a1c4a'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x, y + h - 34, w, 34);
        const win = (ti, wx, wy, ww, wh, title, body) => { const p = clamp((L - ti) / 0.3); if (p <= 0) return; ctx.save(); ctx.translate(wx + ww / 2, wy + wh / 2); ctx.scale(0.85 + 0.15 * pop(p), 0.85 + 0.15 * pop(p)); ctx.globalAlpha = clamp(p * 2); ctx.translate(-ww / 2, -wh / 2);
          ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(ctx, 6, 8, ww, wh, 8); ctx.fill(); rr(ctx, 0, 0, ww, wh, 8); fillStroke(ctx, '#f4f1ea', INK, 3); ctx.save(); rr(ctx, 0, 0, ww, 30, 8); ctx.clip(); ctx.fillStyle = '#2a2d36'; ctx.fillRect(0, 0, ww, 30); ctx.restore();
          T(ctx, title, 12, 16, '900 16px "Nunito"', '#e8e2d4', 'left'); body(ww, wh); ctx.restore(); };
        win(tTor, x + 22, y + 22, 300, 170, 'Tor Browser', (ww) => { onion(ctx, 60, 100, 0.5); T(ctx, 'Connected', 120, 92, '30px "Lilita One"', '#3a2152', 'left'); T(ctx, 'to the Tor network', 120, 124, '800 18px "Nunito"', '#6a6a72', 'left'); });
        win(tLog, x + 340, y + 22, 356, 190, 'DREAM MARKET · LOG IN', (ww) => { ['user', 'pass'].forEach((s, i) => { T(ctx, s, 20, 66 + i * 50, '800 18px "Nunito"', '#6a6a72', 'left'); rr(ctx, 76, 50 + i * 50, 250, 34, 6); fillStroke(ctx, '#fff', '#a9a39a', 2); T(ctx, '••••••••', 90, 68 + i * 50, '900 22px "Nunito"', '#2a2d36', 'left'); });
          rr(ctx, 210, 150, 116, 30, 6); fillStroke(ctx, '#3a2152', INK, 2); T(ctx, 'LOG IN', 268, 166, '900 16px "Nunito"', '#fff'); });
        win(tBtc, x + 22, y + 214, 330, 170, 'Bitcoin wallet', (ww) => { btc(ctx, 56, 100, 32); T(ctx, '≈ $500,000', 100, 100, '42px "Lilita One"', '#c25a2a', 'left'); });
        const kp = clamp((L - tKey) / 0.3); if (kp > 0) { ctx.save(); ctx.globalAlpha = clamp(kp * 2); const fx = x + 470, fy = y + 250;
          rr(ctx, fx, fy, 96, 116, 6); fillStroke(ctx, '#fbf7ec', INK, 3); ctx.beginPath(); ctx.moveTo(fx + 66, fy); ctx.lineTo(fx + 96, fy + 30); ctx.lineTo(fx + 66, fy + 30); ctx.closePath(); fillStroke(ctx, '#d8d0bf', INK, 2);
          ctx.save(); ctx.translate(fx + 48, fy + 70); ctx.strokeStyle = '#c99a2a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-14, 0, 14, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 0); ctx.moveTo(22, 0); ctx.lineTo(22, 12); ctx.stroke(); ctx.restore();
          const nm = clamp((L - tName) / 0.4); T(ctx, nm > 0.5 ? 'OxyMonster.key' : 'encryption.key', fx + 48, fy + 140, '900 20px "Nunito"', '#fff'); ctx.restore();
          if (L > tOxy - 0.1) ringAround(ctx, fx + 48, fy + 80, 190, 160, clamp((L - tOxy + 0.1) / 0.5), '#ff5a4a'); }
      });
    }, (ctx, t, k, L) => { caption(ctx, 'OXYMONSTER', 960, 120, L - tOxy, 1.6, { size: 80, fill: '#ff8a7a' }); }, 0.05, 0.5); }

  // 89. Sentenced to twenty years
  { const t0 = B(89, 0), c = at(t0), tSent = c(89, 'sentenced'), tYrs = nth(89, 'twenty', 2) - t0;
    add(t0, 'end sentence', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 520, z: 1.08 }, k);
      courtroom(ctx, t); judge(ctx, t, L, [tSent + 0.1], { mood: L > tSent ? 'angry' : 'neutral' });
    }, (ctx, t, k, L) => { dateTag(ctx, '2018 · SENTENCING', L - 0.3); stamp(ctx, 'SENTENCED: 20 YEARS', 960, 720, L - tYrs + 0.1, -0.08, '#c7342a', 76); }, 0.06, 0.5); }

  // 90a. Recap on the crayon paper: Navy, free, envelopes, notebook, post
  { const t0 = B(90, 0), c = at(t0), cues = [c(90, 'navy'), c(90, 'given'), c(90, 'envelopes'), c(90, 'notebook'), c(90, 'delivers')];
    const xs = [300, 640, 970, 1300, 1630], labs = ['NAVY', 'FREE', 'ENVELOPES', 'NOTEBOOK', 'POST'];
    add(t0, 'end recap', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.05 }, k);
      kidsDesk(ctx, t, { rot: 0.01 });
      crayonText(ctx, 'THE DARK WEB', 960, 200, 130, '#3a2a7a', clamp(L / 1.0), 'center');
      cues.forEach((ti, i) => { const p = clamp((L - ti + 0.1) / 0.4); if (p <= 0) return; const x = xs[i], y = 560; ctx.save(); ctx.translate(x, y); ctx.scale(pop(p) * (i ? 1.35 : 1), pop(p) * (i ? 1.35 : 1));
        if (i === 0) navyShip(ctx, 0, 70, 0.5);
        if (i === 1) { rr(ctx, -80, -50, 160, 130, 6); fillStroke(ctx, '#3a7bd5', INK, 4); ctx.fillStyle = '#f4c542'; ctx.fillRect(-12, -50, 24, 130); rr(ctx, -92, -78, 184, 36, 6); fillStroke(ctx, '#4a8ae5', INK, 4); ctx.fillStyle = '#f4c542'; ctx.fillRect(-12, -78, 24, 36);
          [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(sd * 30, -92, 30, 16, sd * 0.5, 0, 7); fillStroke(ctx, '#f4c542', INK, 3.5); }); }
        if (i === 2) { const n = 1 + Math.floor(clamp((L - ti) / 0.9) * 2.99); for (let j = 0; j < n; j++) envelope(ctx, -16 + j * 16, 10 - j * 22, 0.62 - j * 0.1, { color: ['#f3e6c8', '#e8d4f0', '#d4e8f0'][j], sealed: true }); }
        if (i === 3) notebook(ctx, 0, 10, 0.25, [['CODE 1', 'CODE 2', '0.5'], ['CODE 2', 'CODE 7', '0.1'], ['CODE 7', 'CODE 3', '0.4'], ['CODE 3', 'CODE 9', '0.2']], 1);
        if (i === 4) parcel(ctx, 0, 20, 1.0);
        ctx.restore(); crayonText(ctx, labs[i], x, 780, 64, ['#3a3f48', '#3a7bd5', '#c25a2a', '#7a3a2a', '#2f8a4a'][i], clamp((L - ti) / 0.5), 'center'); });
    }, null, 0.02, 0.5); }

  // 90b. Technology almost perfect; the people aren't
  { const t0 = B(90, 'technology') - 0.15, c = at(t0), tPerf = c(90, 'perfect'), tPeople = c(90, 'people'), tAre = c(90, "aren't");
    add(t0, 'end verdict', (ctx, t, k, L) => {
      camera(ctx, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.05 }, k);
      kidsDesk(ctx, t, { rot: 0.01 });
      const card = (x, lab, p, rot) => { if (p <= 0) return; ctx.save(); ctx.translate(x, 540); ctx.rotate(rot); ctx.globalAlpha = clamp(p * 2); ctx.scale(0.9 + 0.1 * easeOut(p), 0.9 + 0.1 * easeOut(p));
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-300, -330, 620, 680); rr(ctx, -310, -340, 620, 680, 8); fillStroke(ctx, '#fbf7ea', INK, 4); crayonText(ctx, lab, 0, -270, 76, '#24305e', 1, 'center'); ctx.restore(); };
      card(560, 'THE TECHNOLOGY', clamp(L / 0.4), -0.02);
      if (L > 0) { ctx.save(); ctx.translate(560, 560); ctx.rotate(-0.02); glowSpot(ctx, 0, 0, 220, 'rgba(170,110,255,.35)'); onion(ctx, 0, 10, 2.0); ctx.restore(); }
      const tp = clamp((L - tPerf) / 0.4); if (tp > 0) { ctx.save(); ctx.translate(700, 700); ctx.scale(pop(tp), pop(tp)); tick(ctx, 0, 0, 1.4); ctx.restore(); }
      card(1360, 'THE PEOPLE', clamp((L - tPeople + 0.3) / 0.4), 0.025);
      if (L > tPeople - 0.3) { ctx.save(); ctx.globalAlpha = clamp((L - tPeople + 0.3) / 0.4); oxyPhoto(ctx, 1360, 580, 1.4, 0.04, t); ctx.restore(); }
      const cp = clamp((L - tAre) / 0.3); if (cp > 0) { ctx.save(); ctx.translate(1500, 720); ctx.scale(pop(cp), pop(cp)); cross(ctx, 0, 0, 1.4); ctx.restore(); }
    }, null, 0.02, 0.4); }

  // 91. Caught by the word "cheers": Oxy in a cell, then the word on paper
  { const t0 = B(91, 0), c = at(t0), tCaught = c(91, 'caught'), tCheers = c(91, 'cheers'), endL = tl.duration - t0;
    add(t0, 'end cell', (ctx, t, k, L) => {
      camera(ctx, { x: 1000, y: 540, z: 1.04 }, { x: 1080, y: 560, z: 1.22 }, k);
      cell(ctx, t);
      bars(ctx, 1500, 1820, 120, FLOOR);
      oxy(ctx, t, { x: 1120, y: FLOOR, face: -1, mood: 'sad', eyes: L > tCheers + 0.3 ? 'closed' : undefined, lookY: 3, arms: [0.12 + Math.sin(t * 0.9) * 0.04, 0.12 + Math.sin(t * 1.1) * 0.04] });
      // a scrap of paper on the cell floor
      ctx.save(); ctx.translate(820, 880); ctx.rotate(-0.08); rr(ctx, -70, -26, 140, 52, 3); fillStroke(ctx, '#f6efdd', INK, 2.5); T(ctx, 'Cheers', 0, 2, '700 32px "Caveat"', '#24305e'); ctx.restore();
    }, (ctx, t, k, L) => {
      const p = clamp((L - tCheers + 0.05) / 0.45); if (p > 0) { ctx.save(); ctx.translate(960, 250); ctx.rotate(-0.03); ctx.globalAlpha = clamp(p * 2); ctx.scale(0.9 + 0.1 * easeOut(p), 0.9 + 0.1 * easeOut(p));
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-330, -110, 680, 240); rr(ctx, -340, -120, 680, 240, 6); fillStroke(ctx, '#fbf7ea', INK, 4);
        ctx.strokeStyle = 'rgba(80,130,210,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-340, -60 + i * 52); ctx.lineTo(340, -60 + i * 52); ctx.stroke(); }
        crayonText(ctx, 'Cheers.', 0, 6, 170, '#24305e', clamp((L - tCheers) / 0.5), 'center'); ctx.restore(); }
      const f = clamp((L - (endL - 0.7)) / 0.7); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
    }, 0.1, 0.5); }
}

// walkTo with a `done` flag (common.walkTo has it too; kept local for clarity of the 0-walk when idle)
function walkTo2(L, t0, d, x0, x1) { const w = clamp((L - t0) / d); return { x: lerp(x0, x1, ease(w)), walk: w > 0 && w < 1 ? w * d * 2.2 : 0, face: x1 > x0 ? 1 : -1, moving: w > 0 && w < 1, done: w >= 1 }; }
// Oxy's head (for avatars), drawn at the head's base point
function oxyHead(c, t) { const p = { ...OXY, x: 0, y: 0, headOnly: true, qaSkip: true, face: 0, mood: 'smug' }; drawChar(c, p, t); bigBeard(c, p, t); }
// chat bubble with an onion lock (private message)
function bubbleMsg(c, x, y, watched) {
  c.save(); c.translate(x, y); rr(c, -90, -60, 180, 100, 20); fillStroke(c, '#fbf7ec', INK, 3.5); c.beginPath(); c.moveTo(-40, 38); c.lineTo(-70, 80); c.lineTo(-10, 38); c.closePath(); fillStroke(c, '#fbf7ec', INK, 3.5); c.fillStyle = '#fbf7ec'; c.fillRect(-44, 30, 40, 12);
  c.fillStyle = '#9a948a'; c.fillRect(-64, -30, 100, 10); c.fillRect(-64, -8, 70, 10); onion(c, 56, -10, 0.24);
  if (watched) { c.strokeStyle = '#3fae5e'; c.lineWidth = 6; c.beginPath(); c.arc(56, -10, 30, 0, 7); c.stroke(); }
  c.restore();
}
