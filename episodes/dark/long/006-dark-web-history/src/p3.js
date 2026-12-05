// 006 PART III "Cut off one head" (beats p3, h1-h15): Silk Road 2.0 and its undercover moderator, Benthall's arrest,
// Operation Onymous, the hydra of markets, the Evolution exit scam, Alphabay and Cazes (with the mid-video call to
// action), and the Dutch Hansa trap. Every cue comes from the narration (B / nth / end), through the safe Q / N wrappers.
import { W, H, INK, YEL, RED, PAPER, drawChar, camera, caption, dateTag, nameCard, clamp, lerp, ease, easeOut, easeInOut, pop, hash, rng, rr, fillStroke, shade, mix, textOutlined, cached } from '/prototypes/casefile2d/engine.js';
import { glowSpot, villaNight, car, mapInsert, hackerRoom, desk } from '/prototypes/casefile2d/sets.js';
import { FLOOR, room, windowFrame, door, plant, bookshelf, cabinet, frameArt, wallClock, seizedNotice, cell, flag } from '/prototypes/casefile2d/sets2.js';
import { bubble } from '/prototypes/casefile2d/sets3.js';
import { cuffsHold, cameraHold, flash, walkPath } from '/prototypes/casefile2d/sets7.js';
import { BENTHALL, CAZES, AGENT, DUTCH, THAI, CROWD, COP, T, bg, deskBg, walkTo, idle, btc, stamp, cross, tick, onion, parcel, crown, partCard, wallOfKings } from './common.js';

// ---------- small helpers ----------
const ap = (t, t0, d = 0.35) => easeOut(clamp((t - t0) / d));          // appear 0..1 from absolute time t0
const sm = (t, t0, d = 0.6) => easeInOut(clamp((t - t0) / d));
const march = (L, t0, v, x0, x1) => { const d = Math.abs(x1 - x0) / v, w = clamp((L - t0) / d); return { x: lerp(x0, x1, w), walk: w > 0 && w < 1 ? (L - t0) * 2.2 * Math.max(1, v / 200) : 0, moving: w > 0 && w < 1, done: w >= 1, face: x1 > x0 ? 1 : -1 }; };
const typed = (s, t, t0, cps = 28) => s.slice(0, Math.max(0, Math.floor((t - t0) * cps)));
const typing = (t, id = 0, base = 1.3) => [base + Math.sin(t * 11 + id) * 0.12, base - 0.1 + Math.sin(t * 13 + id * 2) * 0.12];
function cursor(c, x, y, s = 1, down = 0) { c.save(); c.translate(x, y); c.scale(s * (1 - down * 0.12), s * (1 - down * 0.12)); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.lineTo(12, 35); c.lineTo(22, 56); c.lineTo(30, 52); c.lineTo(20, 32); c.lineTo(36, 32); c.closePath(); fillStroke(c, '#fff', INK, 3.5); c.restore(); }
const fit = (c, s, font, maxW, size) => { let z = size; c.font = `${z}px ${font}`; while (c.measureText(s).width > maxW && z > 14) { z -= 2; c.font = `${z}px ${font}`; } return z; };
function star(c, x, y, r, fill = '#f4c542', lw = 3) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); fillStroke(c, fill, INK, lw); }
// police badge (star in a shield); a = alpha
function badge(c, x, y, s = 1, a = 1, col = '#d8b65a') { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -110); c.quadraticCurveTo(60, -80, 96, -88); c.quadraticCurveTo(104, 30, 0, 112); c.quadraticCurveTo(-104, 30, -96, -88); c.quadraticCurveTo(-60, -80, 0, -110); c.closePath(); fillStroke(c, '#2b4f8a', INK, 5);
  c.beginPath(); c.arc(0, -4, 64, 0, 7); fillStroke(c, col, INK, 4); star(c, 0, -4, 46, '#2b4f8a', 3); T(c, 'POLICE', 0, 84, '28px "Lilita One"', '#f4ecd8'); c.restore(); }
// a hand-drawn red circle (marker) around a box, drawn progressively p 0..1
function redCircle(c, x, y, w, h, p) { if (p <= 0) return; c.save(); c.strokeStyle = RED; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
  const N = 60, n = Math.floor(N * 1.12 * clamp(p)); for (let i = 0; i <= n; i++) { const a = -2.6 + (i / N) * Math.PI * 2, wob = 1 + Math.sin(i * 0.7) * 0.02; const px = x + Math.cos(a) * w / 2 * wob, py = y + Math.sin(a) * h / 2 * wob; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); }

// ---------- hooded figure: drawChar plus a hood and a face in shadow ----------
function hooded(c, ch, t) {
  drawChar(c, ch, t);
  const s = ch.s ?? 1, f = ch.face ?? 0, col = ch.hood || shade(ch.color || '#2a2c36', 0.9);
  c.save(); c.translate(ch.x, ch.y); c.scale(s, s); c.translate(f * 4, -236);
  c.beginPath(); c.moveTo(-70, 64); c.quadraticCurveTo(-84, -40, -30, -76); c.quadraticCurveTo(0, -92, 30, -76); c.quadraticCurveTo(84, -40, 70, 64); c.quadraticCurveTo(0, 86, -70, 64); c.closePath();
  c.ellipse(f * 8, 10, 46, 52, 0, 0, 7); c.fillStyle = col; c.fill('evenodd'); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
  c.beginPath(); c.ellipse(f * 8, 10, 46, 52, 0, 0, 7); const g = c.createRadialGradient(f * 8, 20, 4, f * 8, 10, 54); g.addColorStop(0, 'rgba(30,34,48,.92)'); g.addColorStop(1, 'rgba(8,9,14,.96)'); c.fillStyle = g; c.fill();
  c.fillStyle = ch.eyeGlow || 'rgba(190,225,255,.9)'; [-15, 15].forEach(dx => { c.beginPath(); c.ellipse(f * 14 + dx, 6, 6, 3.2, 0, 0, 7); c.fill(); });
  c.restore();
}
// a sack of bitcoin held in the hand (drawChar hold: arm-local coords, hand at (0, 76))
const sackHold = (c) => { c.save(); c.translate(0, 82); c.beginPath(); c.moveTo(-10, -4); c.quadraticCurveTo(-58, 34, -48, 84); c.quadraticCurveTo(0, 112, 48, 84); c.quadraticCurveTo(58, 34, 10, -4); c.closePath(); fillStroke(c, '#c39a62', INK, 3.5);
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-12, 2); c.lineTo(12, 2); c.stroke(); c.beginPath(); c.arc(0, 56, 22, 0, 7); fillStroke(c, '#f2a13a', INK, 3); T(c, '₿', 0, 58, '30px "Lilita One"', '#fff'); c.restore(); };
const folderHold = (c) => { c.save(); c.translate(0, 84); c.rotate(-0.2); rr(c, -36, -26, 72, 52, 4); fillStroke(c, '#e2c27a', INK, 3); T(c, 'REPORT', 0, 2, '900 13px "Nunito"', '#6a4a1c'); c.restore(); };

// ---------- the dark web as a night street of shops ----------
function skyline(c) {
  return cached('p3-skyline', 2720, 1240, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 1240); gr.addColorStop(0, '#0c1030'); gr.addColorStop(0.55, '#2a2150'); gr.addColorStop(1, '#4a2f5e'); g.fillStyle = gr; g.fillRect(0, 0, 2720, 1240);
    const r = rng(331); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,250,235,${0.25 + r() * 0.6})`; g.fillRect(r() * 2720, r() * 640, 2, 2); }
    g.fillStyle = 'rgba(255,240,210,.95)'; g.beginPath(); g.arc(2050, 260, 70, 0, 7); g.fill(); g.fillStyle = '#2a2150'; g.beginPath(); g.arc(2080, 245, 62, 0, 7); g.fill();
    [[1040, '#1c1a3c', 0.5, 11], [1120, '#251f46', 0.35, 23]].forEach(([base, col, lit, seed]) => { const q = rng(seed); let x = -20; while (x < 2740) { const w = 90 + q() * 150, h = 160 + q() * 380; g.fillStyle = col; g.fillRect(x, base - h, w, h + 200);
      for (let wy = base - h + 16; wy < base - 12; wy += 24) for (let wx = x + 10; wx < x + w - 14; wx += 22) { const hv = q(); if (hv < lit * 0.5) { g.fillStyle = hv < 0.05 ? 'rgba(170,140,255,.7)' : 'rgba(255,200,120,.65)'; g.fillRect(wx, wy, 9, 11); } }
      if (q() > 0.6) { g.fillStyle = col; g.fillRect(x + w * 0.45, base - h - 40, 5, 40); } x += w + 8 + q() * 20; } });
  });
}
function lamp(c, x, t, h = 470, on = 1) {
  const y = FLOOR + 20; rr(c, x - 8, y - h, 16, h, 4); fillStroke(c, '#22242c', INK, 3); rr(c, x - 18, y - 30, 36, 30, 4); fillStroke(c, '#2c2f38', INK, 3);
  c.beginPath(); c.moveTo(x - 26, y - h - 6); c.lineTo(x + 26, y - h - 6); c.lineTo(x + 18, y - h - 70); c.lineTo(x - 18, y - h - 70); c.closePath(); fillStroke(c, on ? '#ffe0a0' : '#4a4a50', INK, 3);
  c.beginPath(); c.moveTo(x - 30, y - h - 70); c.lineTo(x + 30, y - h - 70); c.lineTo(x, y - h - 96); c.closePath(); fillStroke(c, '#22242c', INK, 3);
  if (on) { const fl = 0.94 + 0.06 * Math.sin(t * 17 + x); glowSpot(c, x, y - h - 40, 200, `rgba(255,200,120,${0.55 * fl})`); glowSpot(c, x, y, 260, 'rgba(255,190,110,.18)'); }
}
// o.shops: [{x, w, h, name, col, wall, lit 0..1, shutter 0..1, seized 0..1, fall 0..1, crown {k, tilt}, items 0..1, open 0..1, inside(c, box), police 0..1}]
function darkStreet(c, t, o = {}) {
  c.drawImage(skyline(c), -400, -400);
  // pavement and road
  c.fillStyle = '#3b3644'; c.fillRect(-400, FLOOR, W + 800, 80); c.fillStyle = '#24222c'; c.fillRect(-400, FLOOR + 80, W + 800, 600);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let x = -400; x < W + 400; x += 70) { c.beginPath(); c.moveTo(x, FLOOR); c.lineTo(x - 20, FLOOR + 80); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.moveTo(-400, FLOOR + 80); c.lineTo(W + 400, FLOOR + 80); c.stroke();
  c.fillStyle = 'rgba(240,220,160,.35)'; for (let x = -360; x < W + 400; x += 260) c.fillRect(x, FLOOR + 170, 130, 10);
  (o.back || []).forEach(fn => fn(c, t));
  (o.shops || []).forEach(s => shopfront(c, t, s));
  (o.lamps || []).forEach(x => lamp(c, x, t));
}
function shopfront(c, t, s) {
  const x = s.x, w = s.w || 460, h = s.h || 540, top = FLOOR - h, col = s.col || '#3fae5e', lit = s.lit ?? 1, wall = s.wall || '#4b4058';
  c.save();
  rr(c, x, top, w, h, 4); fillStroke(c, wall, INK, 4);
  c.save(); c.beginPath(); c.rect(x, top, w, h); c.clip(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2;
  for (let y = top + 22, r = 0; y < FLOOR; y += 30, r++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); for (let xx = x + (r % 2) * 35; xx < x + w; xx += 70) { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + 30); c.stroke(); } }
  const sh = c.createLinearGradient(x, 0, x + w, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = sh; c.fillRect(x, top, w, h); c.restore();
  rr(c, x - 14, top - 20, w + 28, 28, 4); fillStroke(c, shade(wall, 0.72), INK, 3);
  // upstairs windows
  if (h > 600) for (let r = 0; r < Math.floor((h - 560) / 150); r++) for (let i = 0; i < Math.floor(w / 130); i++) { const wx = x + 40 + i * ((w - 80) / Math.floor(w / 130)), wy = top + 40 + r * 150; const on = hash(x + r * 7 + i * 13) > 0.45 && lit > 0.5;
    rr(c, wx, wy, 80, 100, 3); fillStroke(c, on ? '#f6c77a' : '#262838', INK, 3); if (on) glowSpot(c, wx + 40, wy + 50, 70, 'rgba(255,200,120,.3)'); }
  // sign board (it can fall off: s.fall 0..1)
  const sy = FLOOR - 520, sbh = 100, neon = mix('#3a3640', col, lit);
  c.save();
  if (s.fall) { const f = clamp(s.fall), a = easeInOut(clamp(f / 0.3)) * 0.22, d = Math.pow(clamp((f - 0.25) / 0.75), 2), bounce = f > 0.95 ? Math.sin((f - 0.95) * 60) * 4 : 0; c.translate(x + 28, sy + sbh / 2); c.rotate(a * (1 - d) + d * 0.06); c.translate(d * 10, d * (FLOOR - sy - sbh - 6) + bounce); c.translate(-(x + 28), -(sy + sbh / 2)); }
  if (!s.fall || s.fall < 0.15) [x + 70, x + w - 70].forEach(px => { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(px, sy - 40); c.lineTo(px, sy); c.stroke(); });
  rr(c, x + 24, sy, w - 48, sbh, 12); fillStroke(c, '#17161e', INK, 4);
  if (lit > 0.05) glowSpot(c, x + w / 2, sy + sbh / 2, w * 0.55, `rgba(${col === '#3fae5e' ? '80,220,120' : '255,190,120'},${0.25 * lit})`);
  if (s.glowCol && lit > 0.05) glowSpot(c, x + w / 2, sy + sbh / 2, w * 0.6, s.glowCol, lit);
  const z = fit(c, s.name, '"Lilita One"', w - 90, s.signSize || 62);
  c.save(); c.font = `${z}px "Lilita One"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 6; c.strokeText(s.name, x + w / 2, sy + sbh / 2 + 3);
  c.fillStyle = neon; c.fillText(s.name, x + w / 2, sy + sbh / 2 + 3); if (lit > 0.5) { c.globalAlpha = 0.5 * lit; c.fillStyle = '#fff'; c.font = `${z}px "Lilita One"`; c.fillText(s.name, x + w / 2, sy + sbh / 2 + 1); } c.restore();
  if (s.crown) crown(c, x + w / 2 + (s.crown.dx || 0), sy - 34 - (s.crown.lift || 0), s.crown.s || 0.55, s.crown.tilt || 0, s.crown.glow ?? lit);
  c.restore();
  // awning
  const ay = sy + sbh + 18, ah = 62;
  c.save(); c.beginPath(); c.moveTo(x + 6, ay); c.lineTo(x + w - 6, ay); c.lineTo(x + w + 16, ay + ah); c.lineTo(x - 16, ay + ah); c.closePath(); c.clip();
  const n = Math.max(6, Math.round(w / 52)); for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#efe6d2' : shade(col, lit > 0.3 ? 1 : 0.6); c.fillRect(x - 16 + i * (w + 32) / n, ay, (w + 32) / n + 1, ah); }
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 20, ay + ah - 14, w + 40, 14); c.restore();
  c.beginPath(); c.moveTo(x + 6, ay); c.lineTo(x + w - 6, ay); c.lineTo(x + w + 16, ay + ah); c.lineTo(x - 16, ay + ah); c.closePath(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
  for (let i = 0; i < n; i++) { const sx = x - 16 + (i + 0.5) * (w + 32) / n; c.beginPath(); c.arc(sx, ay + ah, (w + 32) / n / 2, 0, Math.PI); fillStroke(c, i % 2 ? '#efe6d2' : shade(col, lit > 0.3 ? 1 : 0.6), INK, 2.5); }
  // display window
  const wx = x + 30, wy = FLOOR - 300, ww = Math.round(w * 0.5), wh = 220;
  const ins = c.createLinearGradient(0, wy, 0, wy + wh); ins.addColorStop(0, mix('#232230', '#ffe2a8', lit)); ins.addColorStop(1, mix('#1a1a24', '#e89a58', lit));
  rr(c, wx, wy, ww, wh, 4); fillStroke(c, ins, INK, 4);
  if (s.police) { c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.fillStyle = `rgba(60,100,230,${0.35 * s.police})`; c.fillRect(wx, wy, ww, wh); badge(c, wx + ww / 2, wy + wh / 2 + 6, 0.62, s.police * 0.9); c.restore(); }
  else {
    c.fillStyle = 'rgba(60,40,30,.55)'; c.fillRect(wx + 10, wy + 92, ww - 20, 8); c.fillRect(wx + 10, wy + 180, ww - 20, 8);
    const items = s.items ?? 1, nIt = Math.floor((ww - 30) / 52);
    for (let r = 0; r < 2; r++) for (let i = 0; i < nIt; i++) { const p = clamp(items * nIt * 2 - (r * nIt + i)); if (p <= 0) continue; const ix = wx + 34 + i * 52, iy = wy + 90 + r * 88, kind = (i + r * 2 + (s.seed || 0)) % 3;
      c.save(); c.translate(ix, iy); c.scale(pop(p), pop(p));
      if (kind === 0) { rr(c, -16, -50, 32, 50, 6); fillStroke(c, ['#e98a2a', '#4a8ad5', '#d5485a'][i % 3], INK, 2.5); rr(c, -18, -60, 36, 12, 3); fillStroke(c, '#f6f3ea', INK, 2); }
      else if (kind === 1) { rr(c, -20, -44, 40, 44, 3); fillStroke(c, '#f2efe6', INK, 2.5); c.fillStyle = ['#3fae5e', '#7d4698', '#e0a020'][i % 3]; c.fillRect(-14, -30, 28, 14); }
      else { rr(c, -22, -34, 44, 34, 3); fillStroke(c, '#c9955a', INK, 2.5); c.fillStyle = '#e8d8a8'; c.fillRect(-4, -34, 8, 34); }
      c.restore(); }
    if (lit > 0.5 && !s.shutter) { rr(c, wx + ww - 96, wy + 12, 82, 30, 6); fillStroke(c, '#c7342a', INK, 2); T(c, 'OPEN', wx + ww - 55, wy + 28, '20px "Lilita One"', '#fff'); }
  }
  c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 6; c.beginPath(); c.moveTo(wx + 24, wy + wh - 20); c.lineTo(wx + 70, wy + 20); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.stroke();
  rr(c, wx - 8, wy + wh, ww + 16, 16, 3); fillStroke(c, shade(wall, 0.7), INK, 3);
  // door (opens inward: the panel narrows)
  const dx = x + w * 0.62, dw = w * 0.3, dh = 280, dy = FLOOR - dh, op = clamp(s.open || 0);
  rr(c, dx - 10, dy - 12, dw + 20, dh + 12, 3); fillStroke(c, shade(wall, 0.7), INK, 3);
  c.fillStyle = s.police ? mix('#1a1a24', '#5a7ae0', s.police) : mix('#151520', '#ffd9a0', lit * 0.9); c.fillRect(dx, dy, dw, dh);
  if (s.inside) { c.save(); c.beginPath(); c.rect(dx, dy, dw, dh); c.clip(); s.inside(c, [dx, dy, dw, dh]); c.restore(); }
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(dx, dy, dw, dh);
  const pw = dw * (1 - op * 0.82); rr(c, dx, dy, pw, dh, 2); fillStroke(c, shade(col, 0.55), INK, 3);
  if (pw > 40) { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; rr(c, dx + pw * 0.15, dy + 24, pw * 0.7, dh * 0.36, 3); c.stroke(); rr(c, dx + pw * 0.15, dy + dh * 0.48, pw * 0.7, dh * 0.42, 3); c.stroke(); c.beginPath(); c.arc(dx + pw - 16, dy + dh * 0.52, 6, 0, 7); fillStroke(c, '#d4b45a', INK, 2); }
  if (lit > 0.3) glowSpot(c, wx + ww / 2, FLOOR + 30, w * 0.6, `rgba(255,200,130,${0.18 * lit})`);
  // rolling shutter over window and door
  const shu = clamp(s.shutter || 0);
  if (shu > 0) { const sTop = wy - 18, sBot = FLOOR, hh = (sBot - sTop) * shu; c.save(); c.beginPath(); c.rect(x + 14, sTop, w - 28, hh); c.clip(); c.fillStyle = '#7a7f88'; c.fillRect(x + 14, sTop, w - 28, hh);
    for (let y = sTop + hh; y > sTop; y -= 16) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 14, y - 3, w - 28, 3); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 14, y - 13, w - 28, 3); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x + 14, sTop, w - 28, hh); rr(c, x + 8, sTop - 14, w - 16, 18, 4); fillStroke(c, '#5a5f68', INK, 3); }
  // seizure: tape across, placard
  const sz = clamp(s.seized || 0);
  if (sz > 0) { c.save(); c.globalAlpha = clamp(sz * 2);
    [[wx - 10, wy + 30, dx + dw + 10, FLOOR - 40], [wx - 10, FLOOR - 50, dx + dw + 10, wy + 20]].forEach(([a, b, e, f]) => { c.save(); c.translate(a, b); const ang = Math.atan2(f - b, e - a), len = Math.hypot(e - a, f - b) * easeOut(clamp(sz * 1.4)); c.rotate(ang); c.fillStyle = '#f2c230'; c.fillRect(0, -16, len, 32); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(0, -16, len, 32);
      c.fillStyle = INK; c.font = '20px "Lilita One"'; c.textBaseline = 'middle'; for (let q = 20; q < len - 60; q += 150) c.fillText('POLICE LINE', q, 1); c.restore(); });
    if (sz > 0.5) stamp(c, 'SEIZED', x + w / 2, FLOOR - 150, (sz - 0.5) * 2, -0.1, '#c7342a', 58); c.restore(); }
  c.restore();
}

// ---------- a browser window (onion address bar) ----------
function browser(c, x, y, w, h, url, o = {}) {
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, x + 14, y + 18, w, h, 16); c.fill();
  rr(c, x, y, w, h, 16); fillStroke(c, o.bg || '#f4f1ea', INK, 5);
  rr(c, x, y, w, 64, 16); fillStroke(c, o.bar || '#2f2a3a', INK, 5); c.fillStyle = o.bar || '#2f2a3a'; c.fillRect(x + 3, y + 40, w - 6, 22);
  [['#e06a5a', 0], ['#e8c25a', 1], ['#6ab06a', 2]].forEach(([cc, i]) => { c.beginPath(); c.arc(x + 32 + i * 30, y + 32, 9, 0, 7); fillStroke(c, cc, INK, 2); });
  rr(c, x + 140, y + 14, w - 180, 36, 18); fillStroke(c, '#f6f3ee', INK, 2.5); onion(c, x + 166, y + 33, 0.17); T(c, url, x + 188, y + 33, '800 22px "Nunito"', '#4a4058', 'left');
}

// ---------- rooms ----------
function aptRoom(c, t, o = {}) {   // a young engineer's San Francisco flat at night
  room(c, t, { wall: '#6d7fa0', wall2: '#4f5f7d', floor: '#7a5a3e', wainscot: 650, items: (cc) => {
    windowFrame(cc, 1000, 150, 420, 330, t, { sky0: '#101a3a', sky1: '#33406a', city: true, cityCol: 'rgba(30,40,70,.95)', seed: 9, frame: '#d8d2c4' });
    // city lights in the window
    for (let i = 0; i < 40; i++) { const lx = 1010 + hash(i * 3) * 400, ly = 330 + hash(i * 7) * 140; cc.fillStyle = hash(i) > 0.3 ? 'rgba(255,210,130,.9)' : 'rgba(170,220,255,.9)'; cc.fillRect(lx, ly, 5, 6); }
    // generic rocket poster (no logos)
    rr(cc, 380, 150, 230, 320, 4); fillStroke(cc, '#13213f', INK, 4); for (let i = 0; i < 30; i++) { cc.fillStyle = 'rgba(255,255,255,.7)'; cc.fillRect(390 + hash(i) * 210, 160 + hash(i * 5) * 200, 2, 2); }
    cc.save(); cc.translate(495, 330); cc.rotate(0.35); rr(cc, -22, -90, 44, 150, 22); fillStroke(cc, '#eef0f2', INK, 3); cc.beginPath(); cc.moveTo(-22, -60); cc.quadraticCurveTo(0, -130, 22, -60); fillStroke(cc, '#d9483b', INK, 3);
    cc.beginPath(); cc.arc(0, -40, 11, 0, 7); fillStroke(cc, '#7fc0e8', INK, 3); [-1, 1].forEach(sd => { cc.beginPath(); cc.moveTo(sd * 22, 30); cc.lineTo(sd * 44, 70); cc.lineTo(sd * 22, 60); cc.closePath(); fillStroke(cc, '#d9483b', INK, 3); });
    cc.beginPath(); cc.moveTo(-14, 62); cc.quadraticCurveTo(0, 130 + Math.sin(t * 20) * 8, 14, 62); fillStroke(cc, '#f4a23a', INK, 2.5); cc.restore();
    T(cc, 'TO THE STARS', 495, 448, '26px "Lilita One"', '#f3c34a');
    bookshelf(cc, 1560, 330, 260, 330, 4); plant(cc, 1720, 650, 1.0);
    frameArt(cc, 700, 200, 160, 120, 'land');
  } });
  glowSpot(c, 840, 560, 380, 'rgba(255,190,120,.14)');
}
function office(c, t, o = {}) {    // federal agents' office (bright day)
  room(c, t, { wall: '#c9d2da', wall2: '#8a9aa8', trim: '#e4e8ec', floor: '#5e6b6a', tiles: true, wainscot: 640, items: (cc) => {
    windowFrame(cc, 1180, 140, 460, 320, t, { city: true, seed: 5, cityCol: 'rgba(110,130,150,.65)' });
    flag(cc, 90, 250, 'us'); frameArt(cc, 250, 330, 120, 120, 'seal');
    rr(cc, 230, 480, 240, 56, 6); fillStroke(cc, '#24364f', INK, 3); T(cc, 'HSI FIELD OFFICE', 350, 509, '24px "Lilita One"', '#f3d27a');
    if (o.cal != null) wallCal(cc, 920, 170, o.cal, o.calLabel);
    cabinet(cc, 1700, FLOOR - 230); plant(cc, 1860, FLOOR, 1.0);
  } });
}
// a wall calendar that flips its page; val = text on the page now (fractional flips animate)
function wallCal(c, x, y, page, label) {
  rr(c, x, y, 220, 250, 6); fillStroke(c, '#f6efdd', INK, 3); rr(c, x, y, 220, 70, 6); fillStroke(c, RED, INK, 3);
  [x + 60, x + 160].forEach(px => { rr(c, px - 6, y - 14, 12, 28, 5); fillStroke(c, '#b9b2a0', INK, 2); });
  T(c, page.top, x + 110, y + 36, '34px "Lilita One"', '#fff'); T(c, page.big, x + 110, y + 150, `${page.big.length > 3 ? 64 : 92}px "Lilita One"`, INK);
  if (label) T(c, label, x + 110, y + 222, '900 22px "Nunito"', '#6b5a4a');
  const f = page.flip || 0; if (f > 0 && f < 1) { c.save(); c.beginPath(); c.moveTo(x, y + 70); c.lineTo(x + 220, y + 70); c.lineTo(x + 220, y + 70 + 180 * (1 - f)); c.quadraticCurveTo(x + 110, y + 70 + 200 * (1 - f) + 30, x, y + 70 + 180 * (1 - f)); c.closePath(); fillStroke(c, '#efe4c8', INK, 2.5); c.restore(); }
}
function villaOffice(c, t) {      // Cazes' bright home office in Bangkok
  room(c, t, { wall: '#f1ece2', wall2: '#d9cdb8', trim: '#fbf7ee', floor: '#b8946a', wainscot: 660, items: (cc) => {
    windowFrame(cc, 1080, 130, 620, 380, t, { sky0: '#5fb2e8', sky1: '#cfeaf2', frame: '#fbf7ee', light: 'rgba(255,240,200,.35)' });
    cc.save(); cc.beginPath(); cc.rect(1080, 130, 620, 380); cc.clip();
    [[1180, 520, 1.1], [1560, 540, 1.3]].forEach(([px, py, s]) => { cc.save(); cc.translate(px, py); cc.scale(s, s); cc.strokeStyle = '#6b4a34'; cc.lineWidth = 10; cc.beginPath(); cc.moveTo(0, 0); cc.quadraticCurveTo(10, -120, 30, -220); cc.stroke();
      for (let i = 0; i < 6; i++) { const a = -Math.PI + i * 0.6; cc.beginPath(); cc.moveTo(30, -220); cc.quadraticCurveTo(30 + Math.cos(a) * 60, -240 + Math.sin(a) * 30, 30 + Math.cos(a) * 110, -200 + Math.sin(a) * 50 + 30); cc.lineWidth = 12; cc.strokeStyle = '#3f8a4e'; cc.stroke(); } cc.restore(); });
    cc.fillStyle = '#e9dcc0'; cc.fillRect(1080, 470, 620, 40); cc.restore();
    // Canadian pennant + a framed supercar photo
    cc.save(); cc.translate(360, 210); rr(cc, -4, 0, 8, 150, 3); fillStroke(cc, '#c9a65a', INK, 2.5); cc.beginPath(); cc.moveTo(4, 6); cc.lineTo(190, 46); cc.lineTo(4, 86); cc.closePath(); fillStroke(cc, '#fbf7ee', INK, 3);
    cc.save(); cc.beginPath(); cc.moveTo(4, 6); cc.lineTo(190, 46); cc.lineTo(4, 86); cc.closePath(); cc.clip(); cc.fillStyle = '#d0342c'; cc.fillRect(4, 0, 44, 90); cc.fillRect(118, 0, 80, 90); cc.restore();
    cc.fillStyle = '#d0342c'; cc.beginPath(); cc.moveTo(83, 30); cc.lineTo(90, 42); cc.lineTo(100, 38); cc.lineTo(95, 52); cc.lineTo(103, 56); cc.lineTo(83, 66); cc.lineTo(63, 56); cc.lineTo(71, 52); cc.lineTo(66, 38); cc.lineTo(76, 42); cc.closePath(); cc.fill(); cc.fillRect(81, 62, 4, 12); cc.restore();
    rr(cc, 600, 180, 300, 200, 4); fillStroke(cc, '#2a2a30', INK, 4); cc.fillStyle = '#9fd0ea'; cc.fillRect(614, 194, 272, 172); cc.save(); cc.translate(630, 330); cc.scale(0.55, 0.55); car(cc, 0, 0, t, { sport: true, color: '#e9b23a' }); cc.restore();
    plant(cc, 120, 660, 1.2);
  } });
  glowSpot(c, 1390, 330, 600, 'rgba(255,245,210,.22)');
}
function livingRoom(c, t) {
  room(c, t, { wall: '#b5735a', wall2: '#8a5040', trim: '#d9a07a', floor: '#6b4a34', wainscot: 640, stripes: true, items: (cc) => {
    windowFrame(cc, 140, 160, 340, 300, t, { sky0: '#141c3a', sky1: '#2d3a64', night: true, city: true, cityCol: 'rgba(20,26,50,.9)', seed: 12, frame: '#e9dcc4' });
    for (let i = 0; i < 18; i++) { cc.fillStyle = 'rgba(255,210,130,.85)'; cc.fillRect(150 + hash(i * 4) * 320, 330 + hash(i * 9) * 110, 5, 6); }
    frameArt(cc, 620, 190, 200, 150, 'land'); wallClock(cc, 900, 230, 50, t, 9.2);
    bookshelf(cc, 1700, 300, 200, 360, 7);
  }, lamps: [[640, 70]] });
  // floor lamp
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(150, FLOOR); c.lineTo(150, 520); c.stroke(); c.beginPath(); c.moveTo(100, 520); c.lineTo(200, 520); c.lineTo(180, 450); c.lineTo(120, 450); c.closePath(); fillStroke(c, '#f2d38a', INK, 3); glowSpot(c, 150, 500, 260, 'rgba(255,210,140,.35)');
  // rug
  c.beginPath(); c.ellipse(820, FLOOR + 110, 620, 70, 0, 0, 7); fillStroke(c, '#3f6f8a', INK, 3); c.beginPath(); c.ellipse(820, FLOOR + 110, 560, 54, 0, 0, 7); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 4; c.stroke();
}
function sofa(c, x, w, part) {     // part 'back' before the sitter, 'front' after
  const col = '#3d6a7a';
  if (part === 'back') { rr(c, x, 600, w, 170, 30); fillStroke(c, col, INK, 4); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; [x + w / 3, x + 2 * w / 3].forEach(sx => { c.beginPath(); c.moveTo(sx, 620); c.lineTo(sx, 760); c.stroke(); }); return; }
  rr(c, x - 10, 770, w + 20, 96, 18); fillStroke(c, shade(col, 1.08), INK, 4); rr(c, x - 40, 680, 70, 190, 24); fillStroke(c, shade(col, 0.9), INK, 4); rr(c, x + w - 30, 680, 70, 190, 24); fillStroke(c, shade(col, 0.9), INK, 4);
  rr(c, x + 30, 864, 26, 20, 4); fillStroke(c, '#3a2a20', INK, 3); rr(c, x + w - 56, 864, 26, 20, 4); fillStroke(c, '#3a2a20', INK, 3);
}
// the earlier Sluth video thumbnail (our own): a dark web boss in cuffs under a cracked crown
function thumbnail(c, x, y, w, h, t, o = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#1a1030'); g.addColorStop(1, '#5a1420'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.translate(x, y); c.scale(w / 1280, h / 720);
  glowSpot(c, 900, 360, 420, 'rgba(255,80,60,.35)');
  drawChar(c, { ...CROWD(3), hair: 'messy', hairColor: '#5a3a22', outfit: 'hoodie', color: '#2a2c36', legs: '#1a1c22', x: 920, y: 900, s: 1.9, face: 0, mood: 'shock', arms: [0.35, 0.35], qaSkip: true, id: 690 }, t);
  crown(c, 920, 330, 1.1, -0.35, 0.8); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(900, 290); c.lineTo(930, 320); c.lineTo(910, 350); c.stroke();
  c.save(); c.translate(920, 820); c.strokeStyle = '#d8dde4'; c.lineWidth = 12; c.beginPath(); c.arc(-34, 0, 26, 0, 7); c.stroke(); c.beginPath(); c.arc(34, 0, 26, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke(); c.restore();
  textOutlined(c, 'WHY DOES EVERY', 60, 170, { size: 92, fill: '#ffffff', lw: 14, align: 'left' });
  textOutlined(c, 'DARK WEB BOSS', 60, 290, { size: 92, fill: '#f3c34a', lw: 14, align: 'left' });
  textOutlined(c, 'GET CAUGHT?', 60, 410, { size: 92, fill: '#ffffff', lw: 14, align: 'left' });
  rr(c, 60, 600, 190, 64, 10); fillStroke(c, '#f6efdd', INK, 4); T(c, 'SLUTH', 155, 634, '46px "Lilita One"', INK);
  c.restore();
}
function playBtn(c, x, y, s = 1, p = 1) { c.save(); c.translate(x, y); c.scale(s * p, s * p); rr(c, -80, -56, 160, 112, 30); fillStroke(c, '#e0342a', INK, 5); c.beginPath(); c.moveTo(-22, -32); c.lineTo(36, 0); c.lineTo(-22, 32); c.closePath(); fillStroke(c, '#fff', INK, 3); c.restore(); }
function tv(c, x, y, w, h, t, screen) {
  c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x - 10, y + h + 40, w + 20, 16, 6); c.fill();
  rr(c, x - 20, y - 20, w + 40, h + 40, 14); fillStroke(c, '#1d2026', INK, 5); screen(c, x, y, w, h); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h);
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.4, y); c.lineTo(x, y + h * 0.6); c.closePath(); c.fill(); c.restore();
  glowSpot(c, x + w / 2, y + h / 2, w * 0.8, 'rgba(255,120,110,.16)');
}
function tvStand(c, x, w) { rr(c, x, FLOOR - 140, w, 140, 6); fillStroke(c, '#5a3d2a', INK, 4); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; rr(c, x + 20, FLOOR - 120, w / 2 - 30, 100, 4); c.stroke(); rr(c, x + w / 2 + 10, FLOOR - 120, w / 2 - 30, 100, 4); c.stroke(); }

// a white Bangkok villa by day, with its gate, palms and supercars
function dayVilla(c, t, o = {}) {
  const g = c.createLinearGradient(0, -400, 0, FLOOR); g.addColorStop(0, '#2f86d0'); g.addColorStop(1, '#bfe4f2'); c.fillStyle = g; c.fillRect(-400, -400, W + 800, FLOOR + 400);
  glowSpot(c, 1660, 120, 260, 'rgba(255,250,210,.7)'); c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(1660, 120, 50, 0, 7); c.fill();
  [[300, 160, 1.0], [700, 110, 0.7], [1400, 200, 0.8]].forEach(([cx, cy, s], i) => { c.save(); c.translate(cx + Math.sin(t * 0.1 + i) * 20, cy); c.scale(s, s); c.fillStyle = 'rgba(255,255,255,.9)'; [[-60, 0, 50], [0, -20, 62], [60, 0, 48], [10, 16, 50]].forEach(([a, b, r]) => { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); }); c.restore(); });
  // far towers
  for (let i = 0; i < 12; i++) { const bx = -300 + i * 220 + hash(i) * 60, bh = 160 + hash(i * 3) * 220; c.fillStyle = 'rgba(120,150,180,.55)'; c.fillRect(bx, 520 - bh, 120, bh + 40); }
  const palm = (px, py, hh, s) => { c.save(); c.translate(px, py); c.scale(s, s); c.strokeStyle = '#6b4a34'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -hh * 0.5, 30, -hh); c.stroke(); c.lineWidth = 3; c.strokeStyle = INK;
    for (let i = 0; i < 7; i++) { const a = -Math.PI + i * 0.52 + Math.sin(t * 0.8 + i) * 0.04; c.beginPath(); c.moveTo(30, -hh); c.quadraticCurveTo(30 + Math.cos(a) * 80, -hh - 50 + Math.sin(a) * 20, 30 + Math.cos(a) * 150, -hh + 30 + Math.abs(Math.sin(a)) * 10); c.lineWidth = 16; c.strokeStyle = '#3f8a4e'; c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(20,40,20,.5)'; c.stroke(); }
    c.restore(); };
  palm(120, 600, 420, 1.1); palm(1820, 600, 460, 1.15);
  // the villa: two white boxes, glass, flat roofs, balcony
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(420, 230, 1120, 400);
  rr(c, 400, 300, 640, 330, 4); fillStroke(c, '#fbfaf6', INK, 4); rr(c, 980, 190, 560, 440, 4); fillStroke(c, '#f4f2ec', INK, 4);
  rr(c, 380, 280, 680, 30, 4); fillStroke(c, '#e6e2d8', INK, 3); rr(c, 960, 170, 600, 30, 4); fillStroke(c, '#e6e2d8', INK, 3);
  [[450, 360, 180, 200], [670, 360, 300, 200], [1040, 240, 200, 140], [1290, 240, 200, 140], [1040, 430, 450, 170]].forEach(([wx, wy, ww, wh]) => { const gg = c.createLinearGradient(wx, wy, wx + ww, wy + wh); gg.addColorStop(0, '#8ed0ee'); gg.addColorStop(1, '#3f7fa8'); rr(c, wx, wy, ww, wh, 3); fillStroke(c, gg, INK, 3);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(wx + 20, wy + wh - 16); c.lineTo(wx + 60, wy + 16); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.stroke(); });
  c.fillStyle = 'rgba(180,230,250,.45)'; c.fillRect(1030, 390, 470, 30); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(1030, 390, 470, 30);
  // wall + gate
  const wallTop = 640; c.fillStyle = '#f2eee4'; c.fillRect(-400, wallTop, W + 800, FLOOR - wallTop); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-400, wallTop, W + 800, FLOOR - wallTop);
  c.fillStyle = 'rgba(0,0,0,.08)'; for (let x = -400; x < W + 400; x += 160) c.fillRect(x, wallTop, 4, FLOOR - wallTop); rr(c, -400, wallTop - 16, W + 800, 18, 3); fillStroke(c, '#dcd6c8', INK, 3);
  const gx0 = 780, gx1 = 1180; [gx0 - 36, gx1].forEach(px => { rr(c, px, wallTop - 60, 36, FLOOR - wallTop + 60, 3); fillStroke(c, '#e6e0d2', INK, 3); });
  const go = (o.gateOpen || 0) * (gx1 - gx0 - 60); c.save(); c.beginPath(); c.rect(gx0, wallTop - 40, gx1 - gx0, FLOOR - wallTop + 40); c.clip();
  c.fillStyle = 'rgba(120,180,120,.45)'; c.fillRect(gx0, wallTop - 40, gx1 - gx0, FLOOR - wallTop + 40);
  for (let x = gx0 + go; x < gx1 + go; x += 24) { c.fillStyle = '#3a3f48'; c.fillRect(x, wallTop - 30, 8, FLOOR - wallTop + 30); } c.fillRect(gx0 + go, wallTop - 30, gx1 - gx0, 10); c.fillRect(gx0 + go, FLOOR - 20, gx1 - gx0, 10); c.restore();
  // bougainvillea over the wall
  for (let i = 0; i < 26; i++) { const bx = (i < 13 ? -100 + i * 60 : 1240 + (i - 13) * 60), by = wallTop - 10 + Math.sin(i) * 12; c.fillStyle = i % 3 ? '#e0418a' : '#f06aa8'; c.beginPath(); c.arc(bx, by, 22, 0, 7); c.fill(); c.fillStyle = '#3f8a4e'; c.beginPath(); c.arc(bx + 14, by + 12, 12, 0, 7); c.fill(); }
  // drive and road
  c.fillStyle = '#cfc6b4'; c.fillRect(-400, FLOOR, W + 800, 70); c.fillStyle = '#5a5a60'; c.fillRect(-400, FLOOR + 70, W + 800, 500); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.moveTo(-400, FLOOR + 70); c.lineTo(W + 400, FLOOR + 70); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.6)'; for (let x = -300; x < W + 400; x += 240) c.fillRect(x, FLOOR + 170, 120, 10);
  // spirit house
  const sx = 1660; rr(c, sx + 26, FLOOR - 140, 10, 140, 2); fillStroke(c, '#ccb37a', INK, 2); rr(c, sx - 4, FLOOR - 190, 70, 52, 3); fillStroke(c, '#e6c46a', INK, 2.5); c.beginPath(); c.moveTo(sx - 14, FLOOR - 188); c.lineTo(sx + 31, FLOOR - 226); c.lineTo(sx + 76, FLOOR - 188); c.closePath(); fillStroke(c, '#b2402e', INK, 2.5);
}

// ---------- the Dutch police control room ----------
function controlRoom(c, t, o = {}) {
  room(c, t, { wall: '#26324a', wall2: '#1c2639', trim: '#3a4a66', floor: '#2a3040', tiles: true, wainscot: 700, items: (cc) => {
    // screen wall
    rr(cc, 300, 110, 1320, 520, 10); fillStroke(cc, '#121722', INK, 5);
    const scr = (x, y, w, h, fn) => { rr(cc, x, y, w, h, 4); fillStroke(cc, '#0d1a2a', INK, 3); cc.save(); cc.beginPath(); cc.rect(x, y, w, h); cc.clip(); fn(cc, x, y, w, h); cc.restore(); glowSpot(cc, x + w / 2, y + h / 2, w * 0.7, 'rgba(120,160,255,.14)'); };
    scr(330, 140, 380, 220, (q, x, y, w, h) => { q.fillStyle = '#16243a'; q.fillRect(x, y, w, h); T(q, 'ORDERS / HOUR', x + 20, y + 26, '900 20px "Nunito"', '#9fb8e0', 'left'); q.strokeStyle = '#5ad1ff'; q.lineWidth = 4; q.beginPath(); for (let i = 0; i <= 20; i++) { const px = x + 20 + i * 17, py = y + h - 40 - (Math.sin(i * 0.8 + t * 0.6) * 0.5 + 0.5) * 100 - i * 2; i ? q.lineTo(px, py) : q.moveTo(px, py); } q.stroke(); });
    scr(330, 380, 380, 220, (q, x, y, w, h) => { q.fillStyle = '#16243a'; q.fillRect(x, y, w, h); T(q, 'BUYERS LOGGED', x + 20, y + 26, '900 20px "Nunito"', '#9fb8e0', 'left'); for (let i = 0; i < 6; i++) { q.fillStyle = 'rgba(160,200,255,.5)'; q.fillRect(x + 20, y + 60 + i * 26, 120 + hash(i + Math.floor(t * 2)) * 200, 10); } });
    scr(740, 140, 850, 460, (q, x, y, w, h) => { (o.main || hansaPage)(q, x, y, w, h, t); });
    flag(cc, 1720, 200, 'nl');
    if (o.cal) wallCal(cc, 80, 200, o.cal);
  } });
  glowSpot(c, 1160, 380, 700, 'rgba(110,150,255,.12)');
}
// the Hansa market front page, drawn into a box; o.admin 0..1 = taken over (admin switches to police)
function hansaPage(q, x, y, w, h, t, o = {}) {
  q.fillStyle = '#efe9f4'; q.fillRect(x, y, w, h); q.fillStyle = '#5a3f7a'; q.fillRect(x, y, w, h * 0.16);
  const s = w / 850; T(q, 'HANSA', x + 30 * s, y + h * 0.08, `${Math.round(48 * s)}px "Lilita One"`, '#fff', 'left'); T(q, 'MARKET', x + 210 * s, y + h * 0.08 + 4 * s, `${Math.round(30 * s)}px "Lilita One"`, '#d9c8f0', 'left');
  const ad = o.admin || 0; rr(q, x + w - 300 * s, y + h * 0.03, 280 * s, h * 0.1, 10 * s); fillStroke(q, ad > 0.5 ? '#2b4f8a' : '#3a2a52', '#1a1028', 2);
  T(q, ad > 0.5 ? 'ADMIN: POLICE' : 'ADMIN: hansa', x + w - 160 * s, y + h * 0.08, `900 ${Math.round(24 * s)}px "Nunito"`, '#fff');
  for (let i = 0; i < 8; i++) { const cx = x + 30 * s + (i % 4) * 202 * s, cy = y + h * 0.22 + Math.floor(i / 4) * h * 0.38; rr(q, cx, cy, 180 * s, h * 0.34, 8 * s); fillStroke(q, '#fbf8fd', '#8a7aa0', 2);
    q.fillStyle = ['#e98a2a', '#4a8ad5', '#3fae5e', '#d5485a'][i % 4]; rr(q, cx + 60 * s, cy + 20 * s, 60 * s, 70 * s, 8 * s); q.fill(); q.strokeStyle = INK; q.lineWidth = 2; q.stroke();
    q.fillStyle = 'rgba(60,40,80,.45)'; q.fillRect(cx + 20 * s, cy + 110 * s, 140 * s, 9 * s); T(q, '₿ ' + (0.05 + hash(i * 3) * 0.6).toFixed(2), cx + 20 * s, cy + 140 * s, `900 ${Math.round(22 * s)}px "Nunito"`, '#3a2a52', 'left'); }
}

// ---------- map helpers (same projection as mapInsert) ----------
const proj = (v) => { const s = W / v.span, y0 = Math.log(Math.tan(Math.PI / 4 + v.lat * Math.PI / 360)); return ([lon, lat]) => { const y = Math.log(Math.tan(Math.PI / 4 + clamp(lat, -80, 84) * Math.PI / 360)); return [W / 2 + (lon - v.lon) * s, H / 2 - (y - y0) * 180 / Math.PI * s]; }; };
// buyer address clusters (inland cities, so pins stay on land)
const CITIES = [[-0.1, 51.5, 3], [-2.2, 53.5, 2], [-3.2, 55.9, 1], [2.35, 48.85, 3], [4.9, 52.37, 3], [5.1, 52.1, 2], [4.4, 51.2, 2], [6.9, 50.9, 2], [13.4, 52.5, 3], [11.6, 48.1, 2], [8.7, 50.1, 2], [10.0, 53.55, 2], [16.4, 48.2, 2], [14.4, 50.1, 2], [21.0, 52.2, 2], [19.0, 47.5, 1], [12.5, 41.9, 2], [9.2, 45.5, 2], [-3.7, 40.4, 2], [2.2, 41.4, 2], [-9.1, 38.7, 1], [18.1, 59.3, 2], [10.75, 59.9, 1], [12.6, 55.7, 2], [24.9, 60.2, 1], [-6.3, 53.35, 1], [7.4, 46.9, 1], [4.85, 45.75, 1], [26.1, 44.4, 1], [23.7, 38.0, 1],
  [-74.0, 40.7, 3], [-77.0, 38.9, 2], [-87.6, 41.9, 2], [-118.2, 34.0, 3], [-122.4, 37.8, 2], [-95.4, 29.8, 2], [-84.4, 33.7, 2], [-80.2, 25.8, 1], [-104.9, 39.7, 1], [-122.3, 47.6, 1], [-112.1, 33.4, 1], [-79.4, 43.7, 2], [-73.6, 45.5, 1], [-71.1, 42.4, 2], [-90.2, 38.6, 1], [-96.8, 32.8, 1], [-93.3, 45.0, 1]];
const ADDR = (() => { const r = rng(9091), pts = []; CITIES.forEach(([lo, la, wt]) => { for (let i = 0; i < wt * 24; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * (0.4 + wt * 0.5); pts.push([lo + Math.cos(a) * d * 1.3, la + Math.sin(a) * d * 0.8, r()]); } }); return pts.sort((a, b) => a[2] - b[2]); })();

export default function ({ add, B, nth, end }) {
  // safe cue wrappers: a missing word (after a voice change) falls back to the beat start instead of killing the module
  const Q = (b, w = 0) => { try { return B(b, w); } catch (e) { console.warn('p3 cue', b, w); return B(b); } };
  const N = (b, w, n) => { try { return nth(b, w, n); } catch (e) { console.warn('p3 nth', b, w, n); return B(b); } };
  const cam = (c, k, a, b) => camera(c, a, b, k);

  // ===== PART III card =====
  add(Q('p3') - 0.1, 'p3 card', (c, t, k, L) => partCard(c, t, L, 'III', 'Cut off one head', (cc, tt, LL) => {
    crown(cc, -70, 10, 0.95, -0.12, 0.5);
    const p = clamp((LL - 1.4) / 0.45); if (p > 0) { cc.save(); cc.translate(95, -30); cc.scale(pop(p), pop(p)); crown(cc, 0, 0, 0.8, 0.18, 0.7); cc.restore(); }
  }), null, 0.02, 0.4);

  // ===== h1: Silk Road seized; five weeks later Silk Road 2.0 opens =====
  { const t0 = Q('h1') - 0.1, tShut = Q('h1', 'shut');
    add(t0, 'sr seized banner', (c, t, k, L) => { cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 530, z: 1.07 });
      seizedNotice(c, t, { local: L - (tShut - t0) + 0.4, site: 'SILK ROAD', barColor: '#3e6b4a', logo: '~', head: 'THIS HIDDEN SITE', head2: 'HAS BEEN SEIZED', sub: 'by the Federal Bureau of Investigation\nin a joint law enforcement operation' });
      if (t > tShut - 0.05 && t < tShut + 0.25) flash(c, t - tShut + 0.05, 0.3);
    }, (c, t) => { dateTag(c, '2 OCTOBER 2013', t - Q('h1', 'second') + 0.2); }, 0.05, 0.5);
  }
  { const t0 = Q('h1', 'five') - 0.15, tOpen = Q('h1', 'opened'), tDes = Q('h1', 'design'), tProd = Q('h1', 'products'), tTwo = Q('h1', 'two');
    add(t0, 'sr2 opens', (c, t, k, L) => { cam(c, k, { x: 960, y: 530, z: 1.02 }, { x: 990, y: 540, z: 1.08 });
      const sh = 1 - sm(t, tOpen - 0.4, 1.3), lit = 0.15 + 0.85 * sm(t, tTwo - 0.1, 0.8);
      darkStreet(c, t, { lamps: [120, 930, 1810], shops: [
        { x: 230, w: 560, name: 'SILK ROAD', col: '#3fae5e', lit: 0.12, shutter: 1, seized: 1, items: 0 },
        { x: 1090, w: 600, name: 'SILK ROAD 2.0', col: '#3fae5e', lit, shutter: sh, items: ap(t, tProd - 0.2, 1.0), open: sm(t, tOpen + 0.6, 0.6), crown: null, seed: 1 }] });
      // the first customers walk in
      [0, 1, 2].forEach(i => { const w = march(t - tOpen, 0.2, 400, 560 - i * 170, 1560), gone = clamp((w.x - 1440) / 110); if (gone >= 1) return;
        c.save(); c.globalAlpha = 1 - gone; drawChar(c, { ...CROWD(i + 2), x: w.x, y: FLOOR + 40, s: 0.95, walk: w.walk, face: 1, mood: 'neutral' }, t); c.restore(); });
      // "same design", "same products": equals badges between the two shops
      [[tDes, 398, 'SAME DESIGN'], [tProd, 560, 'SAME PRODUCTS']].forEach(([tt, y, lab]) => { const p = ap(t, tt - 0.15, 0.3); if (p <= 0) return; c.save(); c.translate(940, y); c.scale(pop(p), pop(p));
        rr(c, -120, -40, 240, 80, 14); fillStroke(c, '#f6efdd', INK, 4); T(c, '=', -78, 0, '64px "Lilita One"', RED); T(c, lab, 22, 2, '900 22px "Nunito"', INK); c.restore(); });
    }, (c, t, k, L) => {
      // calendar: five weeks flip by
      const a = clamp(L / 0.3) * (1 - clamp((t - tTwo - 0.8) / 0.4)); if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(250, 190); c.scale(0.8, 0.8);
      const wk = Math.min(5, 1 + Math.floor(clamp((L - 0.3) / 1.6) * 5)), fl = (clamp((L - 0.3) / 1.6) * 5) % 1;
      c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, -112, -98, 236, 216, 10); c.fill(); rr(c, -120, -108, 240, 216, 10); fillStroke(c, '#f6efdd', INK, 4); rr(c, -120, -108, 240, 60, 10); fillStroke(c, RED, INK, 4);
      T(c, 'WEEK', 0, -78, '38px "Lilita One"', '#fff'); T(c, String(wk), 0, 30, '110px "Lilita One"', INK);
      if (wk < 5) { c.beginPath(); c.moveTo(-120, -48); c.lineTo(120, -48); c.lineTo(120, -48 + 150 * (1 - fl)); c.quadraticCurveTo(0, -30 + 170 * (1 - fl), -120, -48 + 150 * (1 - fl)); c.closePath(); fillStroke(c, '#efe4c8', INK, 3); }
      c.restore(); c.save(); c.globalAlpha = a; textOutlined(c, 'FIVE WEEKS LATER', 410, 190, { size: 70, align: 'left' }); c.restore();
    }, 0.1, 0.5);
  }
  { const t0 = Q('h1', 'and') - 0.1, tDread = Q('h1', 'dread');
    add(t0, 'new dread pirate roberts', (c, t, k, L) => { cam(c, k, { x: 900, y: 520, z: 1.2 }, { x: 900, y: 505, z: 1.28 });
      hackerRoom(c, t);
      const who = { name: 'DPR2', hair: 'short', hairColor: '#2a2018', outfit: 'hoodie', color: '#2c3340', legs: '#1d2028', id: 680, x: 720, y: FLOOR, s: 1.12, face: 1, arms: typing(t), glow: { color: 'rgba(110,220,255,.55)', side: 1 } };
      hooded(c, who, t); desk(c, 590, t, { laptopX: 290 });
      // the crown lands on the new king
      const p = easeOut(clamp((t - tDread + 0.5) / 0.9)), hx = 720 + 4 * 1.12, hy = FLOOR - 236 * 1.12;
      crown(c, hx, lerp(hy - 520, hy - 92, p), 0.62, lerp(-0.4, 0.06, p), p);
      if (p >= 1) glowSpot(c, hx, hy - 92, 200, `rgba(255,210,90,${0.3 * (1 - clamp((t - tDread - 0.4) / 1.2))})`);
      // the account on screen
      const a = ap(t, t0 + 0.2, 0.4); c.save(); c.globalAlpha = a; browser(c, 1060, 200, 540, 330, 'silkroad2…onion', { bar: '#244a32', bg: '#eef3ec' });
      T(c, 'SILK ROAD 2.0', 1330, 310, '52px "Lilita One"', '#2e6a40'); T(c, 'Logged in as:', 1330, 385, '800 28px "Nunito"', '#5a6a60');
      T(c, typed('Dread Pirate Roberts', t, t0 + 0.3, 30), 1330, 445, '42px "Lilita One"', RED); c.restore();
    }, null, 0.1, 0.5);
  }

  // ===== h2: one of the moderators was a federal agent =====
  { const t0 = Q('h2') - 0.1, tMods = Q('h2', 'moderators'), tWas = Q('h2', 'agent') - 1.0;
    const staff = [['Dread Pirate Roberts', 'ADMIN', null], ['nightowl', 'MODERATOR', 4], ['quietfox', 'MODERATOR', 9], ['grey_heron', 'MODERATOR', 1], ['tumbleweed', 'MODERATOR', 6]];
    add(t0, 'staff room', (c, t, k, L) => { deskBg(c, '#1b1f2e'); cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 900, y: 560, z: 1.08 });
      const p = easeOut(clamp(L / 0.5)); c.save(); c.translate(0, (1 - p) * 40); c.globalAlpha = p;
      browser(c, 220, 100, 1480, 880, 'silkroad2…onion/staff', { bar: '#244a32', bg: '#f2f4ef' });
      rr(c, 240, 180, 560, 780, 10); fillStroke(c, '#e2e9e0', '#9aaa98', 2); T(c, 'STAFF', 520, 220, '44px "Lilita One"', '#2e6a40');
      staff.forEach(([nm, role, ci], i) => { const y = 300 + i * 132, hl = i > 0 && t > tMods - 0.1, sus = i === 3 && t > tWas;
        const rp = ap(t, t0 + 0.3 + i * 0.18, 0.3); if (rp <= 0) return; c.save(); c.globalAlpha *= rp;
        rr(c, 262, y - 54, 516, 112, 12); fillStroke(c, sus ? '#fbe1dc' : (hl ? '#fbf3d6' : '#f8faf6'), sus ? RED : '#9aaa98', sus ? 5 : 2);
        c.save(); c.beginPath(); c.arc(330, y, 44, 0, 7); fillStroke(c, ci == null ? '#20242e' : '#9fc0cf', INK, 3); c.clip();
        if (ci == null) { c.fillStyle = '#2c3340'; c.beginPath(); c.arc(330, y + 6, 34, 0, 7); c.fill(); c.fillStyle = '#0b0c12'; c.beginPath(); c.ellipse(332, y + 10, 20, 24, 0, 0, 7); c.fill(); }
        else { c.translate(330, y + 20); c.scale(0.5, 0.5); drawChar(c, { ...CROWD(ci), x: 0, y: 0, headOnly: true, qaSkip: true, face: 0, mood: 'neutral' }, t); }
        c.restore(); T(c, nm, 398, y - 14, `900 ${nm.length > 14 ? 28 : 32}px "Nunito"`, INK, 'left'); T(c, role, 398, y + 24, '900 20px "Nunito"', ci == null ? RED : '#5a7a5a', 'left');
        if (sus) { const q = ap(t, tWas, 0.3); c.save(); c.translate(730, y); c.scale(pop(q), pop(q)); c.beginPath(); c.arc(0, 0, 30, 0, 7); fillStroke(c, RED, INK, 3); T(c, '?', 0, 2, '40px "Lilita One"', '#fff'); c.restore(); }
        c.restore(); });
      // staff chat
      T(c, 'STAFF CHAT', 1240, 220, '40px "Lilita One"', '#2e6a40');
      const msgs = [['nightowl', 'new vendor approved', 0.9], ['quietfox', 'support queue cleared', 1.9], ['grey_heron', 'on it, boss', 2.9], ['Dread Pirate Roberts', 'good work, team', 3.9]];
      msgs.forEach(([who, txt, at], i) => { const q = ap(t, t0 + at, 0.3); if (q <= 0) return; const y = 300 + i * 150 + (1 - q) * 20; c.save(); c.globalAlpha *= q;
        const mine = who === 'Dread Pirate Roberts'; rr(c, 860, y - 50, 780, 104, 22); fillStroke(c, mine ? '#d9ecd9' : (who === 'grey_heron' && t > tWas ? '#fbe1dc' : '#ffffff'), INK, 3);
        T(c, who, 890, y - 22, '900 22px "Nunito"', mine ? RED : '#5a7a5a', 'left'); T(c, typed(txt, t, t0 + at + 0.1, 30), 890, y + 18, '800 34px "Nunito"', INK, 'left'); c.restore(); });
      c.restore();
    }, null, 0.05, 0.5);
  }
  { const t0 = Q('h2', 'federal') - 0.2, tPlan = Q('h2', 'planning'), tBefore = Q('h2', 'before');
    add(t0, 'agent undercover', (c, t, k, L) => { cam(c, k, { x: 930, y: 540, z: 1.1 }, { x: 960, y: 530, z: 1.18 });
      office(c, t);
      const ag = { ...AGENT(2), x: 640, y: FLOOR, s: 1.12, face: 1, arms: typing(t, 2), mood: t > tPlan ? 'smug' : 'neutral', glow: { color: 'rgba(110,220,255,.45)', side: 1 } };
      drawChar(c, ag, t); desk(c, 510, t, { laptopX: 290 });
      // what's on his screen
      const a = ap(t, t0 + 0.15, 0.4); c.save(); c.globalAlpha = a;
      browser(c, 1080, 170, 700, 440, 'silkroad2…onion/staff', { bar: '#244a32', bg: '#f2f4ef' });
      if (t < tPlan - 0.15) { rr(c, 1110, 270, 640, 112, 12); fillStroke(c, '#fbe1dc', RED, 5); c.save(); c.beginPath(); c.arc(1176, 326, 42, 0, 7); fillStroke(c, '#9fc0cf', INK, 3); c.clip(); c.translate(1176, 346); c.scale(0.48, 0.48); drawChar(c, { ...CROWD(1), x: 0, y: 0, headOnly: true, qaSkip: true, face: 0 }, t); c.restore();
        T(c, 'grey_heron', 1236, 310, '900 32px "Nunito"', INK, 'left'); T(c, 'MODERATOR', 1236, 348, '900 20px "Nunito"', '#5a7a5a', 'left');
        const ar = clamp((t - t0 - 0.6) / 0.6); T(c, 'THIS IS HIM', 1430, 450, '700 52px "Caveat"', RED); if (ar > 0) { c.strokeStyle = RED; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); const N2 = 30; for (let i = 0; i <= N2 * ar; i++) { const q = i / N2, px = (1 - q) * (1 - q) * 1290 + 2 * (1 - q) * q * 1000 + q * q * 760, py = (1 - q) * (1 - q) * 460 + 2 * (1 - q) * q * 400 + q * q * 470; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
          if (ar >= 1) { c.beginPath(); c.moveTo(760, 470); c.lineTo(790, 450); c.moveTo(760, 470); c.lineTo(792, 488); c.stroke(); } } }
      else { T(c, 'LAUNCH PLAN', 1430, 280, '46px "Lilita One"', '#2e6a40');
        ['Copy the old design', 'Recruit vendors', 'Pick a new boss name'].forEach((s, i) => { const q = ap(t, tPlan + 0.1 + i * 0.4, 0.3); if (q <= 0) return; c.save(); c.globalAlpha *= q; rr(c, 1130, 330 + i * 70, 40, 40, 6); fillStroke(c, '#fff', INK, 3); tick(c, 1150, 350 + i * 70, 0.4); T(c, s, 1190, 350 + i * 70, '800 30px "Nunito"', INK, 'left'); c.restore(); });
        stamp(c, 'NOT OPEN YET', 1430, 555, clamp((t - tBefore) / 0.3), -0.08, '#c7342a', 40); }
      c.restore();
    }, (c, t) => { caption(c, 'FEDERAL AGENT', 640, 150, t - Q('h2', 'federal') + 0.05, 3.0, { size: 70, fill: '#f6efdd' }); }, 0.06, 0.5);
  }
  { const t0 = Q('h2', 'spent') - 0.4, tYear = Q('h2', 'year'), tRep = Q('h2', 'reporting');
    const MO = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    add(t0, 'a year of reports', (c, t, k, L) => { cam(c, k, { x: 1000, y: 540, z: 1.06 }, { x: 1010, y: 545, z: 1.12 });
      const m = clamp((t - tYear + 0.3) / 2.6) * 11, mi = Math.floor(m);
      office(c, t, { cal: { top: MO[Math.min(11, mi)], big: String(Math.min(12, mi + 1)), flip: m >= 11 ? 0 : m % 1 }, calLabel: 'MONTH' });
      // a side table piling up with report folders
      rr(c, 1260, 690, 360, 24, 4); fillStroke(c, '#7a5638', INK, 3.5); rr(c, 1280, 714, 20, FLOOR - 714, 3); fillStroke(c, '#5e412b', INK, 2.5); rr(c, 1580, 714, 20, FLOOR - 714, 3); fillStroke(c, '#5e412b', INK, 2.5);
      const n = Math.floor(clamp((t - t0 - 0.4) / (end('h2') - t0 - 0.2)) * 16);
      for (let i = 0; i < n; i++) { const px = 1330 + (i % 2) * 140, py = 690 - Math.floor(i / 2) * 22; rr(c, px - 4 + hash(i) * 8, py - 22, 120, 22, 3); fillStroke(c, i % 3 ? '#e2c27a' : '#d9a85a', INK, 2.5); }
      if (n > 0) { const lab = Math.floor(n / 2) * 22; rr(c, 1340, 600 - lab, 220, 44, 6); fillStroke(c, '#f6efdd', INK, 3); T(c, `REPORTS: ${n * 3}`, 1450, 623 - lab, '26px "Lilita One"', RED); }
      // the agent carries each report to the pile
      const cyc = ((t - t0) % 1.6) / 1.6, toward = cyc < 0.5, w = toward ? ease(cyc * 2) : 1 - ease((cyc - 0.5) * 2), x = lerp(800, 1130, w);
      drawChar(c, { ...AGENT(2), x, y: FLOOR, s: 1.12, walk: (cyc > 0.05 && cyc < 0.45) || (cyc > 0.55 && cyc < 0.95) ? (t - t0) * 2.4 : 0, face: toward ? 1 : -1, arms: toward ? [0.1, 1.2] : [0.1, 0.12], hold: toward ? folderHold : null, holdSide: 1, mood: 'neutral' }, t);
      desk(c, 330, t, { laptopX: 290 });
    }, (c, t) => { caption(c, 'ONE YEAR INSIDE', W / 2, 990, t - tYear + 0.1, 2.0, { size: 70 }); caption(c, 'REPORTING EVERYTHING', W / 2, 990, t - tRep, 9, { size: 66, fill: '#f6efdd' }); }, 0.06, 0);
  }

  // ===== h3: Benthall arrested; Operation Onymous =====
  { const t0 = Q('h3') - 0.1, tArr = Q('h3', 'arrested') - 0.15, tBoss = Q('h3', 'boss'), tSix = N('h3', 'twenty', 2);
    add(t0, 'benthall raid', (c, t, k, L) => { cam(c, k, { x: 1010, y: 540, z: 1.1 }, { x: 1060, y: 545, z: 1.14 });
      aptRoom(c, t);
      // the front door bursts open
      const op = easeOut(clamp((t - tArr) / 0.25)); door(c, 1560, FLOOR - 330, 190, 330, { color: '#5a3e2a', frame: '#cfc8b8' });
      if (op > 0) { c.fillStyle = '#e9e2cc'; c.fillRect(1560, FLOOR - 330, 190, 330); glowSpot(c, 1655, FLOOR - 170, 240, 'rgba(255,240,200,.5)'); c.save(); c.translate(1560, 0); c.scale(1 - op * 0.85, 1); rr(c, 0, FLOOR - 330, 190, 330, 2); fillStroke(c, '#5a3e2a', INK, 3); c.restore(); }
      if (t > tArr && t < tArr + 0.3) flash(c, t - tArr, 0.35);
      // Benthall: typing, then spins round, hands up, cuffed
      const grabbed = t > tBoss + 0.5, up = t > tArr + 0.2 && !grabbed;
      const bw = walkPath(t - tArr, 0.5, 1.1, 700, 1150);
      drawChar(c, { ...BENTHALL, x: bw.x, y: FLOOR, s: 1.12, face: 1, mood: t > tArr ? (grabbed ? 'sad' : 'shock') : 'neutral', arms: grabbed ? [1.25, 1.35] : (up ? [2.75, 2.75] : typing(t, 1)), glow: t < tArr ? { color: 'rgba(110,220,255,.45)', side: 1 } : undefined, walk: bw.walk }, t);
      desk(c, 570, t, { laptopX: 290 });
      // agents rush in; the first one cuffs his wrists
      [0, 1].forEach(i => { const w = walkPath(t - tArr, 0.25 + i * 0.6, 1.0, 1700, i ? 1500 : 1310, 1.5); if (t < tArr + 0.25 + i * 0.6) return;
        drawChar(c, { ...AGENT(i ? 3 : 0), x: w.x, y: FLOOR, s: 1.12, walk: w.walk, face: -1, mood: 'angry', arms: grabbed && !i ? [1.3, 1.2] : [1.5, 0.3], hold: !i ? cuffsHold : null, holdSide: grabbed ? 1 : 1, talk: !i && t > tArr + 0.6 && t < tBoss + 0.4 }, t); });
      if (grabbed) { const q = clamp((t - tBoss - 0.5) / 0.3); c.save(); c.globalAlpha = q; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(1208, 686, 15, 0, 7); c.stroke(); c.beginPath(); c.arc(1240, 688, 15, 0, 7); c.stroke(); c.strokeStyle = '#d8dde4'; c.lineWidth = 4.5; c.beginPath(); c.arc(1208, 686, 15, 0, 7); c.stroke(); c.beginPath(); c.arc(1240, 688, 15, 0, 7); c.stroke(); c.restore(); }
    }, (c, t) => { dateTag(c, 'NOVEMBER 2014 · SAN FRANCISCO', t - Q('h3') + 0.1); nameCard(c, 'BLAKE BENTHALL', 'Ex-SpaceX engineer, 26', t - tSix + 0.1); }, 0.08, 0.5);
  }
  { const t0 = Q('h3', 'named') - 0.2, tB = Q('h3', 'benthall');
    add(t0, 'wall: silk road 2', (c, t, k, L) => { cam(c, k, { x: 860, y: 520, z: 1.12 }, { x: 800, y: 480, z: 1.22 });
      wallOfKings(c, t, L, { upTo: 2, pinAt: { 1: 0.25 }, fates: { 0: 1, 1: clamp((t - tB - 0.25) / 0.6) }, nextBlank: true }); }, null, 0.04, 0.5);
  }
  { const t0 = Q('h3', 'operation') - 0.2, tOny = Q('h3', 'onymous'), tEu = Q('h3', 'europe'), tAm = Q('h3', 'america');
    const eu = [[-0.1, 51.5], [4.9, 52.37], [13.4, 52.5], [2.35, 48.85], [-3.7, 40.4], [18.1, 59.3], [12.5, 41.9], [16.4, 48.2], [-6.3, 53.35], [24.9, 60.2], [21.0, 52.2], [14.4, 50.1]];
    const us = [[-77.0, 38.9], [-74.0, 40.7], [-122.4, 37.8], [-87.6, 41.9], [-95.4, 29.8], [-118.2, 34.0], [-84.4, 33.7]];
    add(t0, 'onymous map', (c, t, k, L) => { cam(c, k, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 540, z: 1.06 });
      const V = { lon: -45, lat: 44, span: 150 }, P = proj(V);
      mapInsert(c, t, { view: V, vivid: true, local: L });
      [...eu.map((p, i) => [p, tEu - 0.2 + i * 0.09]), ...us.map((p, i) => [p, tAm - 0.2 + i * 0.1])].forEach(([ll, tt]) => { const q = clamp((t - tt) / 0.3); if (q <= 0) return; const [x, y] = P(ll), ring = ((t - tt) % 1.4) / 1.4;
        c.save(); c.strokeStyle = `rgba(40,80,200,${0.7 * (1 - ring)})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 14 + ring * 34, 0, 7); c.stroke(); c.translate(x, y); c.scale(pop(q), pop(q)); c.beginPath(); c.arc(0, 0, 15, 0, 7); fillStroke(c, '#2b4f8a', INK, 3.5); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.restore(); });
      [['EUROPE', [12, 47], tEu], ['AMERICA', [-98, 42], tAm]].forEach(([lab, ll, tt]) => { const q = ap(t, tt + 0.1, 0.3); if (q <= 0) return; const [x, y] = P(ll); c.save(); c.globalAlpha = q; textOutlined(c, lab, x, y + 120, { size: 56, fill: '#f6efdd', lw: 10 }); c.restore(); });
      // little police badges pop above the pins
      [[tEu, [6, 54]], [tAm, [-88, 46]]].forEach(([tt, ll]) => { const B2 = P(ll), p = ap(t, tt + 0.3, 0.3); if (p > 0) badge(c, B2[0], B2[1] - 90, 0.42 * pop(p), 1); });
    }, (c, t) => { dateTag(c, 'NOVEMBER 2014', t - Q('h3', 'operation') + 0.3); caption(c, 'OPERATION ONYMOUS', W / 2, 140, t - tOny + 0.2, 9, { size: 78 }); }, 0.06, 0.5);
  }
  { const t0 = Q('h3', 'took') - 0.2, tHun = Q('h3', 'hundreds');
    add(t0, 'sites seized wall', (c, t, k, L) => { deskBg(c, '#151826'); cam(c, k, { x: 960, y: 560, z: 1.06 }, { x: 960, y: 540, z: 1.0 });
      const cols = 6, rows = 4, tw = 280, th = 190, gx = 30, gy = 30, x0 = W / 2 - (cols * tw + (cols - 1) * gx) / 2, y0 = 150;
      const names = ['m4rk3t', 'bazaar', 'cloudx', 'ph4rm', 'idshop', 'n1ght', 'tradr', 'blackbx', 'pandor', 'b1ue', 'cartel', 'shad0w', 'v4ult', 'onix', 'm00n', 'deepx', 'hub7', 'z3ro', 'qwik', 'ghost', 'rx24', 'dr4g', 'nexus', 'zion'];
      for (let i = 0; i < cols * rows; i++) { const cx = x0 + (i % cols) * (tw + gx), cy = y0 + Math.floor(i / cols) * (th + gy), order = (i * 7) % 24, fl = clamp((t - t0 - 0.35 - order * 0.17) / 0.25);
        c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, cx + 8, cy + 10, tw, th, 10); c.fill();
        c.save(); c.translate(cx + tw / 2, cy + th / 2); c.scale(Math.max(0.04, Math.abs(Math.cos(fl * Math.PI))), 1); c.translate(-tw / 2, -th / 2);
        if (fl < 0.5) { rr(c, 0, 0, tw, th, 10); fillStroke(c, '#efeaf2', INK, 3); rr(c, 0, 0, tw, 36, 10); fillStroke(c, ['#5a3f7a', '#2e6a40', '#7a3a2a', '#2b4f8a'][i % 4], INK, 3); onion(c, 22, 18, 0.13); T(c, names[i] + '…onion', 40, 18, '800 17px "Nunito"', '#fff', 'left');
          for (let j = 0; j < 3; j++) { rr(c, 16 + j * 88, 52, 76, 70, 6); fillStroke(c, '#fff', '#a89ab8', 2); c.fillStyle = ['#e98a2a', '#4a8ad5', '#3fae5e'][(i + j) % 3]; c.fillRect(38 + j * 88, 68, 32, 38); } c.fillStyle = 'rgba(60,40,80,.35)'; c.fillRect(16, 140, 240, 10); c.fillRect(16, 160, 170, 10); }
        else { rr(c, 0, 0, tw, th, 10); fillStroke(c, '#1d2a44', INK, 3); badge(c, 52, th / 2, 0.36, 1); T(c, 'THIS HIDDEN', 100, th / 2 - 36, '26px "Lilita One"', '#fff', 'left'); T(c, 'SITE HAS', 100, th / 2, '26px "Lilita One"', '#fff', 'left'); T(c, 'BEEN SEIZED', 100, th / 2 + 36, '26px "Lilita One"', '#f3c34a', 'left'); }
        c.restore(); }
    }, (c, t) => { caption(c, 'HUNDREDS OF SITES', W / 2, 1000, t - tHun + 0.1, 9, { size: 74 }); }, 0.06, 0.5);
  }

  // ===== h4: the markets kept coming =====
  const hydraShops = (t, o) => [
    { x: 90, w: 470, name: 'SILK ROAD 2', col: '#3fae5e', lit: o.srLit ?? 1, fall: o.fall || 0, seized: o.seized || 0, shutter: o.shut || 0, seed: 2 },
    { x: 690, w: 480, name: 'AGORA', col: '#e0a020', lit: o.l1, open: o.open1 || 0, seed: 1 },
    { x: 1300, w: 500, name: 'EVOLUTION', col: '#d9483b', lit: o.l2, seed: 0 }];
  { const t0 = Q('h4') - 0.3, tMk = Q('h4', 'markets'), tKept = Q('h4', 'kept'), tCom = Q('h4', 'coming');
    add(t0, 'markets keep coming', (c, t, k, L) => { cam(c, k, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 530, z: 1.04 });
      darkStreet(c, t, { lamps: [630, 1240], shops: hydraShops(t, { l1: ap(t, tKept - 0.2, 0.4), l2: ap(t, tCom - 0.15, 0.4) }) });
      [[690 + 240, tKept], [1300 + 250, tCom]].forEach(([x, tt]) => { const p = ap(t, tt - 0.2, 0.5); if (p > 0 && p < 1) { c.save(); c.globalAlpha = 1 - p; c.strokeStyle = '#fff3c0'; c.lineWidth = 6; for (let i = 0; i < 10; i++) { const a = i * 0.628, r0 = 120 + p * 160; c.beginPath(); c.moveTo(x + Math.cos(a) * r0, 370 + Math.sin(a) * r0 * 0.5); c.lineTo(x + Math.cos(a) * (r0 + 50), 370 + Math.sin(a) * (r0 + 50) * 0.5); c.stroke(); } c.restore(); } });
      [0, 1, 2, 3].forEach(i => { const id = idle(t, i); drawChar(c, { ...CROWD(10 - i), x: 610 - i * 150, y: FLOOR + 40, s: 0.92, face: i === 1 ? 0 : 1, arms: id.arms, mood: 'neutral' }, t); });
    }, null, 0.1, 0.5);
  }
  { const t0 = Q('h4', 'time') - 0.2, tFell = Q('h4', 'fell'), tMoved = Q('h4', 'moved');
    add(t0, 'customers move on', (c, t, k, L) => { cam(c, k, { x: 860, y: 560, z: 1.12 }, { x: 960, y: 560, z: 1.12 });
      darkStreet(c, t, { lamps: [630, 1240], shops: hydraShops(t, { l1: 1, l2: 1, srLit: 1 - sm(t, tFell - 0.3, 0.3) * 0.88, fall: clamp((t - tFell + 0.25) / 0.8), seized: ap(t, tFell + 0.4, 0.5), open1: sm(t, tMoved - 0.6, 0.5) }) });
      if (t > tFell + 0.3 && t < tFell + 0.6) flash(c, t - tFell - 0.3, 0.2);
      // customers turn and walk to the next shop's door; each fades out as they go in
      [0, 1, 2, 3].forEach(i => { const w = march(t - tMoved, -0.6, 280, 610 - i * 150, 1080), gone = clamp((w.x - 960) / 110);
        if (gone >= 1) return; c.save(); c.globalAlpha = 1 - gone; const sh = t > tFell + 0.1 && t < tMoved - 0.6;
        drawChar(c, { ...CROWD(10 - i), x: w.x, y: FLOOR + 40, s: 0.92, walk: w.walk, face: w.moving ? 1 : (sh ? 0 : 1), mood: sh ? 'shock' : 'neutral', arms: w.moving ? undefined : idle(t, i).arms }, t); c.restore(); });
    }, null, 0.1, 0);
  }

  // ===== h5: Evolution switches off and vanishes =====
  { const t0 = Q('h5') - 0.1, tKings = Q('h5', 'kings'), tPol = Q('h5', 'police'), tOff = Q('h5', 'finish');
    add(t0, 'kings without police', (c, t, k, L) => { cam(c, k, { x: 960, y: 540, z: 1.04 }, { x: 990, y: 550, z: 1.1 });
      const ck = (i) => ({ k: ap(t, tKings - 0.2 + i * 0.25, 0.4), s: 0.55, lift: (1 - ap(t, tKings - 0.2 + i * 0.25, 0.4)) * 120, glow: 1 });
      const shops = [
        { x: 120, w: 480, name: 'AGORA', col: '#e0a020', lit: 1, crown: ck(0), seed: 1 },
        { x: 720, w: 480, name: 'EVOLUTION', col: '#d9483b', lit: 1, crown: ck(1), seed: 0 },
        { x: 1320, w: 480, name: 'NUCLEUS', col: '#3f8fd5', lit: 1, crown: ck(2), seed: 2 }];
      shops.forEach(s => { if (s.crown.k <= 0) s.crown = null; });
      darkStreet(c, t, { lamps: [660, 1260], shops });
      // a police officer with cuffs ready, then a shrug: not needed
      const w = walkTo(L, 0.2, 2.4, -140, 420), shrug = sm(t, tOff, 0.4);
      drawChar(c, { ...COP(0), x: w.x, y: FLOOR + 50, s: 1.05, walk: w.walk, face: w.moving ? 1 : 0, mood: t > tOff ? 'worried' : 'neutral', arms: w.moving ? undefined : [lerp(0.2, 1.1, shrug), lerp(0.9, 1.1, shrug)], hold: t < tOff ? cuffsHold : null, holdSide: 1 }, t);
      if (t > tOff + 0.2) bubble(c, 560, 400, '?', t - tOff - 0.2, { size: 60 });
    }, (c, t) => { caption(c, 'NEW KINGS', W / 2, 130, t - tKings + 0.1, 2.6, { size: 70 }); }, 0.1, 0.5);
  }
  { const t0 = Q('h5', 'march') - 0.5, tEvo = Q('h5', 'evolution'), tSw = Q('h5', 'switched');
    add(t0, 'evolution switched off', (c, t, k, L) => { cam(c, k, { x: 960, y: 540, z: 1.06 }, { x: 990, y: 530, z: 1.13 });
      const off = clamp((t - tSw - 0.25) / 0.15);
      room(c, t, { wall: '#4a2e3a', wall2: '#33202a', trim: '#6a4050', floor: '#3a2a2a', wainscot: 660, items: (cc) => {
        // shelves of packets behind the counter
        for (let r = 0; r < 3; r++) { rr(cc, 980, 230 + r * 120, 760, 16, 3); fillStroke(cc, '#6b4a34', INK, 3); for (let i = 0; i < 12; i++) { const px = 1000 + i * 62; rr(cc, px, 230 + r * 120 - 60 + (i % 2) * 8, 44, 60 - (i % 2) * 8, 5); fillStroke(cc, ['#e98a2a', '#4a8ad5', '#3fae5e', '#d5485a', '#e0c040'][(i + r) % 5], INK, 2.5); } }
        // neon sign
        rr(cc, 140, 160, 700, 150, 16); fillStroke(cc, '#17161e', INK, 4); const lit = 1 - off; if (lit > 0) glowSpot(cc, 490, 235, 420, `rgba(255,80,70,${0.35 * lit})`);
        T(cc, 'EVOLUTION', 490, 240, '96px "Lilita One"', mix('#3a2a2e', '#ff6a5a', lit));
        // the big breaker box on the wall (its lever is drawn in the admin's hand)
        rr(cc, 830, 500, 110, 170, 8); fillStroke(cc, '#5a5f68', INK, 3); rr(cc, 846, 516, 78, 26, 4); fillStroke(cc, '#2a2e36', INK, 2); T(cc, 'SITE', 885, 530, '900 18px "Nunito"', '#fff');
        const lv = sm(t, tSw - 0.2, 0.4); T(cc, lv > 0.5 ? 'OFF' : 'ON', 885, 650, '900 22px "Nunito"', lv > 0.5 ? '#ff8a7a' : '#7dffa0');
      }, lamps: [[500, 60], [1350, 60]] });
      // the two admins behind the counter (the left one throws the switch)
      const lev = sm(t, tSw - 0.2, 0.4);
      const aArm = lerp(2.2, 1.3, lev), ar = aArm + 0.1, hx = 1060 + (-38 - 76 * Math.sin(ar)) * 1.08, hy = FLOOR - 20 + (-160 + 76 * Math.cos(ar)) * 1.08;
      hooded(c, { name: 'Admin1', hair: 'short', outfit: 'hoodie', color: '#2c2a36', legs: '#1d1c24', id: 681, x: 1060, y: FLOOR - 20, s: 1.08, face: 0, arms: [aArm, 0.25], mood: 'neutral' }, t);
      // the lever, from the breaker box to his hand
      c.strokeStyle = INK; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(905, 600); c.lineTo(hx, hy); c.stroke(); c.strokeStyle = '#c7342a'; c.lineWidth = 8; c.stroke(); c.beginPath(); c.arc(905, 600, 12, 0, 7); fillStroke(c, '#3a3f46', INK, 3); c.beginPath(); c.arc(hx, hy, 14, 0, 7); fillStroke(c, '#e04a3c', INK, 3);
      hooded(c, { name: 'Admin2', hair: 'short', outfit: 'hoodie', color: '#3a2c30', legs: '#1d1c24', id: 682, x: 1400, y: FLOOR - 20, s: 1.08, face: -1, arms: [0.9 + Math.sin(t * 6) * 0.2, 0.3], mood: 'neutral' }, t);
      // counter
      rr(c, 900, 700, 900, 30, 4); fillStroke(c, '#7a5638', INK, 3.5); rr(c, 920, 730, 860, FLOOR + 10 - 730, 4); fillStroke(c, '#5e412b', INK, 3.5);
      for (let i = 0; i < 5; i++) btc(c, 1520 + i * 46, 680 - (i % 2) * 10, 22);
      // customers queueing
      [0, 1, 2].forEach(i => { const id = idle(t, i); drawChar(c, { ...CROWD(i + 10), x: 200 + i * 220, y: FLOOR + 30, s: 1.0, face: off > 0.5 ? 0 : 1, mood: off > 0.5 ? 'shock' : 'neutral', arms: id.arms }, t); });
      if (off > 0) { c.fillStyle = `rgba(6,8,16,${0.72 * off})`; c.fillRect(-400, -400, W + 800, H + 800); glowSpot(c, 910, 460, 180, `rgba(255,90,70,${0.4 * off})`); }
      if (off > 0) { const p = ap(t, tSw + 0.5, 0.3); c.save(); c.globalAlpha = p; rr(c, 1260, 180, 460, 120, 12); fillStroke(c, '#101218', '#ff5a4a', 4); T(c, 'SITE OFFLINE', 1490, 242, '58px "Lilita One"', '#ff6a5a'); c.restore(); }
    }, (c, t) => { dateTag(c, 'MARCH 2015', t - Q('h5', 'march') + 0.3); }, 0.08, 0.5);
  }
  { const t0 = Q('h5', 'vanished') - 0.5, tTw = Q('h5', 'twelve');
    add(t0, 'admins run with sacks', (c, t, k, L) => { cam(c, k, { x: 860, y: 580, z: 1.16 }, { x: 1000, y: 580, z: 1.16 });
      darkStreet(c, t, { lamps: [970, 1830], shops: [{ x: 200, w: 560, name: 'EVOLUTION', col: '#d9483b', lit: 0.08, shutter: 1, items: 0 }, { x: 1180, w: 560, name: 'TO LET', col: '#8a8f9a', lit: 0.1, shutter: 1, items: 0 }] });
      [0, 1].forEach(i => { const w = walkPath(L, 0.1 + i * 0.35, 5.4, 640 - i * 200, 2200 - i * 200, 1.7);
        hooded(c, { name: 'Runner' + i, hair: 'short', outfit: 'hoodie', color: i ? '#3a2c30' : '#2c2a36', legs: '#1d1c24', id: 683 + i, x: w.x, y: FLOOR + 50, s: 1.08, walk: w.walk, face: 1, arms: [0.5 + Math.sin(w.walk * Math.PI) * 0.4, 0.45], hold: sackHold, holdSide: 1 }, t);
        // a coin bounces out of each sack
        const ph = ((L + i * 0.7) % 1.4) / 1.4; btc(c, w.x - 60 - ph * 160, FLOOR + 50 - 40 - Math.abs(Math.sin(ph * Math.PI * 2)) * 80, 16); });
    }, (c, t) => { caption(c, '$12,000,000', W / 2, 150, t - tTw + 0.1, 9, { size: 96 }); caption(c, 'GONE', W / 2, 260, t - tTw - 0.9, 9, { size: 84, fill: RED }); }, 0.12, 0.5);
  }

  // ===== h6: nobody to complain to; the exit scam =====
  { const t0 = Q('h6') - 0.1, tNob = Q('h6', 'nobody'), tRob = Q('h6', 'robbed');
    add(t0, 'empty wallet', (c, t, k, L) => { cam(c, k, { x: 920, y: 540, z: 1.08 }, { x: 940, y: 535, z: 1.14 });
      room(c, t, { wall: '#3a4a6a', wall2: '#2a3650', floor: '#4a3a30', wainscot: 660, dark: 0.25, items: (cc) => { windowFrame(cc, 180, 170, 300, 260, t, { sky0: '#0c1428', sky1: '#24305a', night: true, frame: '#c9c2b0' }); frameArt(cc, 620, 220, 140, 110, 'land'); } });
      drawChar(c, { ...CROWD(12), x: 560, y: FLOOR, s: 1.12, face: t > tNob + 0.4 ? 0 : 1, mood: t > tRob ? (t > tNob ? 'sad' : 'shock') : 'worried', arms: t > tNob + 0.4 ? [0.9, 0.9] : typing(t, 3), glow: { color: 'rgba(110,220,255,.5)', side: 1 } }, t);
      desk(c, 430, t, { laptopX: 290 });
      // his wallet page, frozen
      const a = ap(t, t0 + 0.1, 0.4); c.save(); c.globalAlpha = a; browser(c, 1000, 150, 800, 560, 'evolution…onion/wallet', { bar: '#5a1e1e' });
      T(c, 'MY WALLET', 1400, 270, '52px "Lilita One"', '#7a2a2a'); T(c, 'BALANCE', 1400, 350, '900 30px "Nunito"', '#6b6058');
      T(c, '₿ 0.00', 1400, 430, '96px "Lilita One"', RED); rr(c, 1250, 500, 300, 76, 14); fillStroke(c, '#c8c2b8', INK, 3); T(c, 'WITHDRAW', 1400, 540, '40px "Lilita One"', '#8a847a');
      if (t > t0 + 1.2) { const p = ap(t, t0 + 1.2, 0.3); c.save(); c.globalAlpha *= p; rr(c, 1090, 610, 620, 70, 10); fillStroke(c, '#fbe1dc', RED, 3); T(c, '⚠  Server not found', 1400, 646, '800 32px "Nunito"', '#8a1c1c'); c.restore(); }
      c.restore();
      // who do you complain to? Not the police.
      if (t > tNob - 0.1) { bubble(c, 720, 300, 'CALL THE POLICE?', t - tNob + 0.1, { size: 40, think: true }); const q = clamp((t - tNob - 0.7) / 0.25); if (q > 0) cross(c, 720, 300, 0.9 * pop(q)); }
    }, (c, t) => { caption(c, 'ROBBED', 600, 380, t - tRob + 0.1, 2.0, { size: 84, fill: RED }); }, 0.1, 0.5);
  }
  { const t0 = Q('h6', 'on') - 0.2, tOft = Q('h6', 'happens'), tExit = Q('h6', 'exit');
    add(t0, 'exit scam', (c, t, k, L) => { cam(c, k, { x: 960, y: 560, z: 1.04 }, { x: 960, y: 540, z: 1.1 });
      // back alley: brick wall, three back doors with EXIT signs
      c.fillStyle = '#3a2c34'; c.fillRect(-400, -400, W + 800, FLOOR + 400);
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = -400, r = 0; y < FLOOR; y += 34, r++) { c.beginPath(); c.moveTo(-400, y); c.lineTo(W + 400, y); c.stroke(); for (let x = -400 + (r % 2) * 40; x < W + 400; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 34); c.stroke(); } }
      c.fillStyle = '#2a2430'; c.fillRect(-400, FLOOR, W + 800, 600); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-400, FLOOR); c.lineTo(W + 400, FLOOR); c.stroke();
      // pipes, bins
      c.strokeStyle = '#5a5f68'; c.lineWidth = 18; c.beginPath(); c.moveTo(80, -100); c.lineTo(80, FLOOR); c.moveTo(80, 300); c.lineTo(1840, 300); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3;
      [[1700, '#3f6f5a'], [1830, '#5a6f86']].forEach(([bx, col]) => { rr(c, bx - 60, FLOOR - 160, 120, 160, 8); fillStroke(c, col, INK, 3); rr(c, bx - 66, FLOOR - 176, 132, 22, 6); fillStroke(c, shade(col, 0.8), INK, 3); });
      const doors = [330, 860, 1390];
      doors.forEach((dx, i) => { const tt = tOft - 0.3 + i * 0.55, op = sm(t, tt, 0.25) * (1 - sm(t, tt + 1.1, 0.3));
        rr(c, dx - 10, FLOOR - 330, 220, 330, 3); fillStroke(c, '#5a5f68', INK, 3); c.fillStyle = '#0d0e14'; c.fillRect(dx, FLOOR - 320, 200, 320); glowSpot(c, dx + 100, FLOOR - 160, 160 * op, 'rgba(255,220,150,.45)');
        c.save(); c.translate(dx, 0); c.scale(1 - op * 0.8, 1); rr(c, 0, FLOOR - 320, 200, 320, 2); fillStroke(c, '#7a2e2a', INK, 3); c.restore();
        rr(c, dx + 40, FLOOR - 410, 120, 50, 6); fillStroke(c, '#0e1a12', INK, 3); glowSpot(c, dx + 100, FLOOR - 385, 110, 'rgba(80,255,120,.35)'); T(c, 'EXIT', dx + 100, FLOOR - 383, '38px "Lilita One"', '#7dffa0');
        const w = walkPath(t - tt, 0.15, 1.6, dx + 100, dx + 520, 1.8); if (t > tt + 0.15 && !w.done) hooded(c, { name: 'Scam' + i, hair: 'short', outfit: 'hoodie', color: ['#2c2a36', '#3a2c30', '#2a3436'][i], legs: '#1d1c24', id: 690 + i, x: w.x, y: FLOOR + 20, s: 1.0, walk: w.walk, face: 1, arms: [0.6, 0.4], hold: sackHold, holdSide: 1 }, t); });
      // the big sign
      const p = ap(t, tExit - 0.15, 0.3); if (p > 0) { const fl = t < tExit + 0.5 ? (Math.sin(t * 60) > 0 ? 1 : 0.4) : 1; c.save(); c.translate(W / 2, 140); c.scale(pop(p), pop(p)); rr(c, -400, -84, 800, 168, 20); fillStroke(c, '#140c12', INK, 5); glowSpot(c, 0, 0, 520, `rgba(255,60,80,${0.4 * fl})`);
        c.save(); c.font = '120px "Lilita One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = 'rgba(255,90,110,.35)'; c.strokeText('EXIT SCAM', 0, 6); c.fillStyle = mix('#5a2030', '#ff5a6e', fl); c.fillText('EXIT SCAM', 0, 6); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillText('EXIT SCAM', 0, 3); c.restore(); c.restore(); }
    }, null, 0.12, 0.5);
  }

  // ===== h7: Alphabay, the biggest of them all =====
  { const t0 = Q('h7') - 0.1, tBig = Q('h7', 'biggest'), tAB = Q('h7', 'alphabay');
    add(t0, 'alphabay rises', (c, t, k, L) => { cam(c, k, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 480, z: 1.08 });
      const rise = easeInOut(clamp((t - tBig + 0.3) / 1.4)), lit = ap(t, tAB - 0.1, 0.4);
      darkStreet(c, t, { lamps: [560, 1360], shops: [
        { x: 40, w: 420, h: 480, name: 'AGORA', col: '#e0a020', lit: 0.9, seed: 1 }, { x: 1460, w: 420, h: 480, name: 'NUCLEUS', col: '#3f8fd5', lit: 0.9, seed: 2 }] });
      // the tower grows up behind the street
      c.save(); c.beginPath(); c.rect(-400, -400, W + 800, FLOOR + 400); c.clip(); c.translate(0, (1 - rise) * 820);
      shopfront(c, t, { x: 560, w: 800, h: 1100, name: 'ALPHABAY', col: '#3f8fd5', glowCol: 'rgba(90,160,255,.45)', lit: 0.25 + 0.75 * lit, signSize: 110, crown: lit > 0 ? { s: 1.0, lift: (1 - lit) * 200 + 30, glow: lit } : null, seed: 3, open: 0.7 });
      c.restore();
      if (lit > 0 && lit < 1) flash(c, (t - tAB) * 0.5, 0.25);
      // the crowd heads for it
      [0, 1, 2, 3].forEach(i => { const w = march(L, 0.3, 300, -160 - i * 170, 1140 - i * 170); drawChar(c, { ...CROWD(i + 13), x: w.x, y: FLOOR + 50, s: 0.92, walk: w.walk, face: w.moving ? 1 : (i % 2 ? 0 : 1), arms: w.done ? idle(t, i).arms : undefined, mood: 'neutral' }, t); });
    }, (c, t) => { caption(c, 'THE BIGGEST MARKET OF THEM ALL', W / 2, 1000, t - tBig + 0.1, 9, { size: 64, fill: '#f6efdd' }); }, 0.1, 0.5);
  }

  // ===== h8: Cazes, his villa, ten times Silk Road =====
  { const t0 = Q('h8') - 0.1, tBoss = Q('h8', 'boss'), tAlex = Q('h8', 'alexandre');
    add(t0, 'cazes at his desk', (c, t, k, L) => { cam(c, k, { x: 900, y: 520, z: 1.15 }, { x: 880, y: 515, z: 1.23 });
      villaOffice(c, t);
      const who = { ...CAZES, x: 720, y: FLOOR, s: 1.12, face: 1, mood: 'smug', arms: typing(t, 4), glow: { color: 'rgba(110,220,255,.4)', side: 1 } };
      drawChar(c, who, t); desk(c, 590, t, { laptopX: 290 });
      const p = easeOut(clamp((t - tBoss + 0.3) / 0.9)), hx = 720 + 4 * 1.12, hy = FLOOR - 236 * 1.12;
      crown(c, hx, lerp(hy - 520, hy - 92, p), 0.62, lerp(0.4, -0.05, p), p);
      // the market he runs, on a floating screen
      const a = ap(t, t0 + 0.3, 0.4); c.save(); c.globalAlpha = a; browser(c, 1120, 560, 640, 300, 'alphabay…onion/admin', { bar: '#1d3a6a', bg: '#eef2fa' });
      T(c, 'ALPHABAY', 1440, 660, '60px "Lilita One"', '#2b5aa0'); T(c, 'ADMIN PANEL', 1440, 730, '900 30px "Nunito"', '#6a7a90'); c.restore();
    }, (c, t) => { nameCard(c, 'ALEXANDRE CAZES', 'Alphabay founder, 25', t - tAlex + 0.1); }, 0.04, 0.5);
  }
  { const t0 = Q('h8', 'who') - 0.1, tVilla = Q('h8', 'villa'), tWife = Q('h8', 'wife'), tWith = Q('h8', 'with'), tSup = Q('h8', 'supercars');
    add(t0, 'villa and supercars', (c, t, k, L) => { cam(c, k, { x: 900, y: 520, z: 1.0 }, { x: 1000, y: 540, z: 1.06 });
      dayVilla(c, t, { gateOpen: sm(t, tWife - 0.8, 0.8) });
      // Cazes in front of the villa; his wife walks out to join him
      const id = idle(t, 4); drawChar(c, { ...CAZES, x: 640, y: FLOOR + 30, s: 1.12, face: 1, mood: 'smug', arms: id.arms }, t);
      const w = walkTo(t - tWife, -0.4, 1.8, 980, 820); if (t > tWife - 0.4) drawChar(c, { name: 'Wife', hair: 'long', hairColor: '#1a1410', outfit: 'shirt', color: '#e8739a', legs: '#f2efe6', id: 611, x: w.x, y: FLOOR + 30, s: 1.05, walk: w.walk, face: w.moving ? -1 : 0, mood: 'smug', arms: w.done ? idle(t, 5).arms : undefined }, t);
      // the supercars: one parked, one rolls in
      const sc = (x, y, col) => { c.save(); c.translate(x, y); c.scale(0.85, 0.85); car(c, 0, 0, t, { sport: true, color: col }); c.restore(); };
      sc(1000, FLOOR + 150, '#e9b23a');
      const cr = easeOut(clamp((t - tWith) / 2.4)); sc(lerp(2300, 1420, cr), FLOOR + 190, '#d9342a');
      if (t > tSup - 0.1) { const g = clamp((t - tSup + 0.1) / 0.8); [[1250, 850], [1690, 890]].forEach(([gx, gy]) => { c.save(); c.globalAlpha = Math.sin(g * Math.PI); c.translate(gx, gy); c.rotate(g); star(c, 0, 0, 28, '#fffbe0', 2); c.restore(); }); }
    }, (c, t) => { dateTag(c, 'BANGKOK, THAILAND', t - tVilla + 0.4); caption(c, 'SUPERCARS', 1500, 160, t - tSup + 0.1, 2.0, { size: 70 }); }, 0.04, 0.5);
  }
  { const t0 = Q('h8', 'at') - 0.2, tPeak = Q('h8', 'peak'), tTen = Q('h8', 'ten'), tSR = Q('h8', 'road') - 0.5;
    add(t0, 'ten times silk road', (c, t, k, L) => { deskBg(c, '#1f2536'); cam(c, k, { x: 960, y: 560, z: 1.0 }, { x: 960, y: 545, z: 1.05 });
      c.fillStyle = '#2c3346'; c.fillRect(-400, 880, W + 800, 400); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-400, 880); c.lineTo(W + 400, 880); c.stroke();
      // Silk Road: one parcel. Alphabay: ten.
      const srA = ap(t, Math.min(tSR, tPeak + 0.4), 0.4); if (srA > 0) { c.save(); c.globalAlpha = srA; parcel(c, 560, 880 - 62, 1.0, { label: '' }); c.restore(); }
      T(c, 'SILK ROAD', 560, 950, '54px "Lilita One"', '#f6efdd');
      for (let i = 0; i < 10; i++) { const p = easeOut(clamp((t - tTen + 0.4 - i * 0.16) / 0.3)); if (p <= 0) continue; const col = i % 2, row = Math.floor(i / 2);
        c.save(); c.globalAlpha = clamp(p * 2); parcel(c, 1260 + col * 200, lerp(-200, 880 - 62 - row * 122, p), 1.0, { label: '', tape: '#9fc0ea' }); c.restore(); }
      T(c, 'ALPHABAY', 1360, 950, '54px "Lilita One"', '#9fc8ff');
    }, (c, t) => { caption(c, 'AT ITS PEAK', W / 2, 150, t - tPeak + 0.1, 1.8, { size: 72, fill: '#f6efdd' }); caption(c, '≈ 10× SILK ROAD', W / 2, 150, t - tTen - 0.2, 9, { size: 84 }); }, 0.04, 0.5);
  }

  // ===== h9: mid-video call to action =====
  { const t0 = Q('h9') - 0.1, tVid = Q('h9', 'video'), tEnds = Q('h9', 'ends');
    add(t0, 'tv: our earlier video', (c, t, k, L) => { cam(c, k, { x: 960, y: 520, z: 1.04 }, { x: 1000, y: 510, z: 1.1 });
      livingRoom(c, t);
      tvStand(c, 1020, 620); tv(c, 1000, 240, 660, 372, t, (cc, x, y, w, h) => { thumbnail(cc, x, y, w, h, t); playBtn(cc, x + w * 0.82, y + h * 0.8, 0.7, pop(ap(t, tVid, 0.4))); });
      sofa(c, 180, 560, 'back');
      const id = idle(t, 6); drawChar(c, { ...CROWD(17), x: 470, y: 860, s: 1.1, face: 1, mood: t > tEnds - 0.6 ? 'smug' : 'neutral', arms: [0.9 + Math.sin(t * 0.7) * 0.05, id.arms[1] + 0.9], lookY: -4, glow: { color: 'rgba(255,140,120,.35)', side: 1 } }, t);
      sofa(c, 180, 560, 'front');
      // popcorn bowl
      c.beginPath(); c.ellipse(740, 790, 70, 24, 0, 0, 7); fillStroke(c, '#d9483b', INK, 3); for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(690 + hash(i) * 100, 772 - hash(i * 3) * 18, 12, 0, 7); fillStroke(c, '#fbf3d6', INK, 2); }
    }, (c, t) => { caption(c, 'OUR VIDEO', 1330, 150, t - tVid + 0.1, 2.6, { size: 64, fill: '#f6efdd' }); }, 0.06, 0.5);
  }
  { const t0 = N('h9', 'if', 2) - 0.2, tWatch = Q('h9', 'watch'), tAfter = Q('h9', 'after'), tFull = Q('h9', 'full');
    add(t0, 'tv close: watch it next', (c, t, k, L) => { deskBg(c, '#2a1f24'); cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 });
      glowSpot(c, W / 2, H / 2, 900, 'rgba(255,120,110,.14)');
      const play = t > tWatch;
      tv(c, 300, 120, 1320, 742, t, (cc, x, y, w, h) => { thumbnail(cc, x, y, w, h, t);
        if (!play) playBtn(cc, x + w * 0.82, y + h * 0.8, 1.2, 1);
        else { cc.fillStyle = 'rgba(0,0,0,.25)'; cc.fillRect(x, y, w, h); rr(cc, x + 30, y + h - 40, w - 60, 12, 6); fillStroke(cc, 'rgba(255,255,255,.4)', null); rr(cc, x + 30, y + h - 40, (w - 60) * clamp((t - tWatch) / 30), 12, 6); cc.fillStyle = '#e0342a'; cc.fill(); }
        const wn = ap(t, tAfter - 0.1, 0.35); if (wn > 0) { cc.save(); cc.translate(x + w - 220, y + 70); cc.scale(pop(wn), pop(wn)); rr(cc, -170, -40, 340, 80, 14); fillStroke(cc, '#f3c34a', INK, 4); T(cc, 'WATCH IT NEXT', 0, 3, '40px "Lilita One"', INK); cc.restore(); } });
      // the pointer clicks play on "watch"
      const mv = ease(clamp((t - (tWatch - 1.2)) / 1.0)); if (t < tWatch + 1.5) cursor(c, lerp(1200, 300 + 1320 * 0.82, mv), lerp(980, 120 + 742 * 0.8, mv), 1.4, t > tWatch && t < tWatch + 0.2 ? 1 : 0);
      if (t > tWatch && t < tWatch + 0.5) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); c.arc(300 + 1320 * 0.82, 120 + 742 * 0.8, (t - tWatch) * 220, 0, 7); c.stroke(); }
    }, (c, t) => { caption(c, 'THE FULL STORY', W / 2, 990, t - tFull + 0.1, 9, { size: 70 }); }, 0.06, 0.5);
  }
  { const t0 = Q('h9', 'while') - 0.4, tLike = Q('h9', 'like'), tSub = Q('h9', 'subscribe');
    add(t0, 'like and subscribe', (c, t, k, L) => { cam(c, k, { x: 960, y: 560, z: 1.2 }, { x: 960, y: 550, z: 1.27 });
      room(c, t, { wall: '#d8c9a8', wall2: '#a58a64', floor: '#5d4330', wainscot: 640, items: (cc) => { frameArt(cc, 380, 250, 200, 150, 'land'); wallClock(cc, 1500, 260, 50, t, 3); bookshelf(cc, 1560, 380, 200, 260, 5); plant(cc, 330, 640, 1.1); } , lamps: [[960, 40]] });
      // two big buttons on pedestals either side of the viewer: he presses each one on its word
      const pl = sm(t, tLike - 0.3, 0.25) * (1 - sm(t, tLike + 0.25, 0.3)), ps = sm(t, tSub - 0.3, 0.25) * (1 - sm(t, tSub + 0.3, 0.3));
      const liked = t > tLike - 0.05, subd = t > tSub - 0.05, X1 = 820, X2 = 1100;
      const ped = (x, col, label, on, press) => { rr(c, x - 66, 690, 132, FLOOR + 10 - 690, 8); fillStroke(c, '#3a3f46', INK, 4); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x - 56, 700, 22, FLOOR - 700);
        const top = 676 + press * 10; c.beginPath(); c.ellipse(x, top + 16, 64, 18, 0, 0, 7); fillStroke(c, shade(col, 0.75), INK, 4); c.fillStyle = shade(col, 0.75); c.fillRect(x - 64, top, 128, 16); c.beginPath(); c.ellipse(x, top, 64, 18, 0, 0, 7); fillStroke(c, col, INK, 4);
        if (on) glowSpot(c, x, top, 160, 'rgba(255,240,180,.4)');
        const lx = x + (x < 960 ? -40 : 40); rr(c, lx - 125, 380, 250, 76, 14); fillStroke(c, on ? col : '#f6efdd', INK, 4); T(c, label, lx, 419, `${label.length > 9 ? 32 : 40}px "Lilita One"`, on ? '#fff' : INK); };
      ped(X1, '#3b6fd6', liked ? 'LIKED' : 'LIKE', liked, pl);
      ped(X2, subd ? '#7a7f88' : '#e0342a', subd ? 'SUBSCRIBED' : 'SUBSCRIBE', subd, ps);
      // thumbs-up on the like plinth, a bell on the subscribe one
      c.save(); c.translate(X1, 780); c.scale(0.8, 0.8); rr(c, -34, -4, 68, 60, 12); fillStroke(c, liked ? '#f3c34a' : '#d9d2c0', INK, 3); rr(c, -20, -50, 30, 60, 12); fillStroke(c, liked ? '#f3c34a' : '#d9d2c0', INK, 3); c.restore();
      c.save(); c.translate(X2, 770); c.scale(0.8, 0.8); c.rotate(subd ? Math.sin((t - tSub) * 20) * 0.3 * clamp(1 - (t - tSub) / 1.2) : 0); c.beginPath(); c.moveTo(-34, 30); c.quadraticCurveTo(-30, -40, 0, -44); c.quadraticCurveTo(30, -40, 34, 30); c.closePath(); fillStroke(c, subd ? '#f3c34a' : '#d9d2c0', INK, 3); c.beginPath(); c.arc(0, 38, 9, 0, 7); fillStroke(c, subd ? '#f3c34a' : '#d9d2c0', INK, 3); c.restore();
      // the viewer: arm up over the button, then down onto it
      const lArm = t > tLike - 0.7 && t < tLike + 0.6 ? lerp(lerp(0.15, 1.95, sm(t, tLike - 0.7, 0.35)), 1.45, pl) * (t > tLike + 0.25 ? 1 - sm(t, tLike + 0.3, 0.3) : 1) : 0.12 + Math.sin(t * 1.3) * 0.05;
      const rArm = t > tSub - 0.7 && t < tSub + 0.7 ? lerp(lerp(0.15, 1.95, sm(t, tSub - 0.7, 0.35)), 1.45, ps) * (t > tSub + 0.3 ? 1 - sm(t, tSub + 0.35, 0.3) : 1) : 0.12 + Math.sin(t * 1.1 + 1) * 0.05;
      drawChar(c, { ...CROWD(17), x: 960, y: FLOOR + 10, s: 1.2, face: 0, lookX: t > tLike - 1 && t < tLike + 0.4 ? -8 : (t > tSub - 1 && t < tSub + 0.5 ? 8 : 0), mood: liked ? 'smug' : 'neutral', arms: [Math.max(0.1, lArm), Math.max(0.1, rArm)] }, t);
      // sparkles on each press
      [[tLike, X1], [tSub, X2]].forEach(([tt, x]) => { const q = clamp((t - tt) / 0.6); if (q <= 0 || q >= 1) return; c.save(); c.globalAlpha = 1 - q; for (let i = 0; i < 8; i++) { const a = i * 0.785; star(c, x + Math.cos(a) * (50 + q * 110), 660 + Math.sin(a) * (24 + q * 60), 12, '#f3c34a', 2); } c.restore(); });
    }, (c, t) => { caption(c, 'LIKE', 540, 960, t - tLike + 0.05, 1.2, { size: 72 }); caption(c, 'SUBSCRIBE', 1380, 960, t - tSub + 0.05, 9, { size: 72, fill: '#f6efdd' }); }, 0.05, 0.5);
  }

  // ===== h10: his personal email; the car at the gate; the laptop upstairs =====
  { const t0 = Q('h10') - 0.1, tPers = Q('h10', 'personal'), tKaz = Q('h10', 'kaz');
    add(t0, 'cazes types the welcome email', (c, t, k, L) => { cam(c, k, { x: 900, y: 520, z: 1.1 }, { x: 920, y: 510, z: 1.15 });
      villaOffice(c, t);
      drawChar(c, { ...CAZES, x: 640, y: FLOOR, s: 1.12, face: 1, mood: 'neutral', arms: typing(t, 5), glow: { color: 'rgba(110,220,255,.4)', side: 1 } }, t); desk(c, 510, t, { laptopX: 290 });
      // the welcome email template he is writing
      const a = ap(t, t0 + 0.2, 0.4); c.save(); c.globalAlpha = a; const x = 960, y = 150;
      c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 14, y + 18, 780, 600, 14); c.fill(); rr(c, x, y, 780, 600, 14); fillStroke(c, '#f6f8fb', INK, 4); rr(c, x, y, 780, 70, 14); fillStroke(c, '#1d3a6a', INK, 4); c.fillStyle = '#1d3a6a'; c.fillRect(x + 3, y + 40, 774, 28);
      T(c, 'WELCOME EMAIL TEMPLATE', x + 30, y + 36, '30px "Lilita One"', '#fff', 'left');
      T(c, 'From:', x + 40, y + 130, '800 30px "Nunito"', '#6b7480', 'left'); T(c, typed('pimp_alex_91@hotmail.com', t, tKaz - 0.4, 16), x + 160, y + 130, '900 34px "Nunito"', INK, 'left');
      T(c, 'Subject:', x + 40, y + 190, '800 30px "Nunito"', '#6b7480', 'left'); T(c, 'Welcome to AlphaBay!', x + 190, y + 190, '900 34px "Nunito"', INK, 'left');
      c.fillStyle = '#dfe4ea'; c.fillRect(x + 30, y + 230, 720, 3);
      ['Hello and welcome!', 'Your account is ready.', 'Happy shopping,', 'the AlphaBay team'].forEach((s, i) => T(c, s, x + 40, y + 290 + i * 56, '600 32px "Nunito"', '#2b2f36', 'left'));
      redCircle(c, x + 362, y + 130, 500, 92, clamp((t - tPers) / 0.6));
      c.restore();
    }, (c, t) => { caption(c, 'HIS PERSONAL EMAIL', 1300, 900, t - tPers - 0.3, 9, { size: 60 }); }, 0.05, 0.5);
  }
  { const t0 = Q('h10', 'into') - 0.2, tEm = Q('h10', 'emails'), tUs = Q('h10', 'users');
    add(t0, 'welcome emails go out', (c, t, k, L) => { deskBg(c, '#1d2a3e'); cam(c, k, { x: 960, y: 520, z: 1.0 }, { x: 960, y: 540, z: 1.06 });
      // copies of the email fan out to new users
      for (let i = 0; i < 7; i++) { const p = easeOut(clamp((t - tEm + 0.2 - i * 0.14) / 0.9)); if (p <= 0) continue; const tx = 220 + i * 246, ty = 880;
        const x = lerp(W / 2, tx, p), y = lerp(430, ty - 120, p); c.save(); c.translate(x, y); c.rotate((i - 3) * 0.06 * p); c.scale(lerp(0.6, 0.36, p), lerp(0.6, 0.36, p)); rr(c, -200, -130, 400, 260, 12); fillStroke(c, '#f6f8fb', INK, 6); rr(c, -200, -130, 400, 50, 12); fillStroke(c, '#1d3a6a', INK, 6); c.fillStyle = 'rgba(40,50,70,.4)'; c.fillRect(-170, -40, 300, 18); c.fillRect(-170, 0, 220, 18); c.fillStyle = RED; c.fillRect(-170, 40, 260, 18); c.restore();
        const a = ap(t, tUs - 0.2 + i * 0.08, 0.3); if (a > 0) { c.save(); c.beginPath(); c.arc(tx, ty + 20, 50, 0, 7); fillStroke(c, '#9fc0cf', INK, 3); c.clip(); c.translate(tx, ty + 46); c.scale(0.55, 0.55); drawChar(c, { ...CROWD(i + 3), x: 0, y: 0, headOnly: true, qaSkip: true, face: 0 }, t); c.restore(); } }
      const x = 560, y = 110; c.fillStyle = 'rgba(0,0,0,.35)'; rr(c, x + 14, y + 18, 800, 520, 14); c.fill(); rr(c, x, y, 800, 520, 14); fillStroke(c, '#f6f8fb', INK, 4); rr(c, x, y, 800, 70, 14); fillStroke(c, '#2b4f8a', INK, 4); c.fillStyle = '#2b4f8a'; c.fillRect(x + 3, y + 40, 794, 28);
      T(c, 'Inbox  ·  1 new message', x + 30, y + 36, '800 28px "Nunito"', '#fff', 'left');
      T(c, 'From:', x + 40, y + 130, '800 30px "Nunito"', '#6b7480', 'left'); T(c, 'pimp_alex_91@hotmail.com', x + 160, y + 130, '900 34px "Nunito"', INK, 'left');
      T(c, 'Subject:', x + 40, y + 190, '800 30px "Nunito"', '#6b7480', 'left'); T(c, 'Welcome to AlphaBay!', x + 190, y + 190, '900 34px "Nunito"', INK, 'left');
      c.fillStyle = '#dfe4ea'; c.fillRect(x + 30, y + 230, 740, 3); ['Hello and welcome!', 'Your account is ready.'].forEach((s, i) => T(c, s, x + 40, y + 290 + i * 56, '600 32px "Nunito"', '#2b2f36', 'left'));
      redCircle(c, x + 362, y + 130, 500, 92, 1);
    }, (c, t) => { caption(c, 'TO EVERY NEW USER', W / 2, 650, t - tUs + 0.1, 9, { size: 62 }); }, 0.05, 0.5);
  }
  { const t0 = Q('h10', 'july') - 0.5, tLure = Q('h10', 'lured'), tRev = Q('h10', 'reversing'), tGate = Q('h10', 'gate'), tCar = Q('h10', 'car');
    const crashT = tCar + 0.25;
    add(t0, 'car into the gate', (c, t, k, L) => { cam(c, k, { x: 1000, y: 600, z: 1.2 }, { x: 880, y: 620, z: 1.26 });
      villaNight(c, t, { dawn: 0.55, crash: clamp((t - crashT) / 0.15) });
      // Cazes comes out of the gate to see what happened; Thai police close in
      const cz = walkPath(t - crashT, 0.35, 1.3, 960, 640, 1.2); if (t > crashT + 0.35) drawChar(c, { ...CAZES, x: cz.x, y: FLOOR, s: 1.1, walk: cz.walk, face: cz.moving ? -1 : 1, mood: t > tGate + 0.5 ? 'shock' : 'worried', arms: cz.done ? [0.4, 0.4] : undefined }, t);
      [0, 1].forEach(i => { const w = walkPath(t - crashT, 0.6 + i * 0.3, 1.2, 150 - i * 160, 500 - i * 160, 1.4); if (t < crashT + 0.6 + i * 0.3) return; drawChar(c, { ...THAI(i), x: w.x, y: FLOOR + 20, s: 1.1, walk: w.walk, face: 1, mood: 'angry', arms: w.done ? [0.2, 1.3] : undefined }, t); });
      // the car reverses into the gate
      const back = easeInOut(clamp((t - (crashT - 1.6)) / 1.6)); car(c, lerp(1500, 820, back), 925, t, { color: '#8e9aa3' });
      if (t > crashT) { glowSpot(c, 900, 760, 260 * clamp(1 - (t - crashT) / 0.6), 'rgba(255,240,200,.8)'); flash(c, t - crashT, 0.35); }
      if (t > tLure && t < crashT) { c.save(); c.globalAlpha = 0.8; T(c, 'BEEP', 1880 - 400 * back, 760, '40px "Lilita One"', '#ffe9a8'); c.restore(); }
    }, (c, t) => { dateTag(c, 'JULY 2017 · BANGKOK', t - Q('h10', 'july') + 0.3); caption(c, 'CRASH!', W / 2, 160, t - crashT, 1.4, { size: 90, fill: '#f6efdd' }); }, 0.08, 0.5);
  }
  { const t0 = Q('h10', 'laptop') - 0.4, tOpen = Q('h10', 'open'), tLog = Q('h10', 'logged');
    add(t0, 'laptop upstairs', (c, t, k, L) => { cam(c, k, { x: 900, y: 540, z: 1.08 }, { x: 860, y: 530, z: 1.16 });
      room(c, t, { wall: '#ece3d2', wall2: '#cbbca2', floor: '#9a7652', wainscot: 660, items: (cc) => { windowFrame(cc, 1300, 150, 360, 300, t, { sky0: '#f0b88a', sky1: '#ffe7c2', frame: '#fbf7ee', trees: true }); frameArt(cc, 260, 200, 180, 130, 'land'); plant(cc, 1760, 660, 1.1); } });
      // the desk and the open laptop, screen facing us
      rr(c, 300, 640, 760, 26, 4); fillStroke(c, '#7a5638', INK, 3.5); rr(c, 320, 666, 22, FLOOR - 666, 3); fillStroke(c, '#5e412b', INK, 3); rr(c, 1018, 666, 22, FLOOR - 666, 3); fillStroke(c, '#5e412b', INK, 3);
      c.beginPath(); c.moveTo(400, 640); c.lineTo(960, 640); c.lineTo(930, 610); c.lineTo(430, 610); c.closePath(); fillStroke(c, '#9aa1a8', INK, 3);
      rr(c, 440, 250, 480, 360, 14); fillStroke(c, '#2b3038', INK, 4); c.fillStyle = '#eef2fa'; c.fillRect(462, 272, 436, 316); c.fillStyle = '#1d3a6a'; c.fillRect(462, 272, 436, 56);
      T(c, 'ALPHABAY', 480, 300, '34px "Lilita One"', '#fff', 'left'); T(c, 'ADMIN', 880, 300, '900 22px "Nunito"', '#9fc8ff', 'right');
      rr(c, 482, 350, 396, 60, 10); fillStroke(c, '#d9f2df', '#3fae5e', 3); T(c, '● LOGGED IN: alpha02', 680, 380, '900 28px "Nunito"', '#1f6a3a');
      for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(40,60,90,.35)'; c.fillRect(482, 436 + i * 36, 300 - i * 40, 14); }
      glowSpot(c, 680, 430, 360, 'rgba(160,200,255,.3)');
      // a Thai officer leans in and photographs it
      const w = walkTo(L, 0.1, 1.4, 1760, 1240); drawChar(c, { ...THAI(2), x: w.x, y: FLOOR + 20, s: 1.12, walk: w.walk, face: -1, mood: t > tOpen ? 'smug' : 'shock', arms: w.done ? [0.2, 1.5] : undefined, hold: w.done ? cameraHold : null, holdSide: 1 }, t);
      [tOpen + 0.2, tLog + 0.2].forEach(tt => flash(c, t - tt, 0.4));
    }, (c, t) => { caption(c, 'STILL LOGGED IN', W / 2, 150, t - tLog + 0.1, 9, { size: 74 }); }, 0.06, 0.5);
  }

  // ===== h11: dead in his cell; the Wall of Kings =====
  { const t0 = Q('h11') - 0.4;
    add(t0, 'empty cell', (c, t, k, L) => { cam(c, k, { x: 900, y: 520, z: 1.08 }, { x: 920, y: 520, z: 1.14 });
      cell(c, t); c.fillStyle = '#5a6a7a'; rr(c, 330, 662, 300, 26, 10); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();   // folded blanket
      cellFrontBars(c); }, (c, t, k, L) => { caption(c, 'A WEEK LATER', W / 2, 160, L - 0.2, 9, { size: 74, fill: '#f6efdd' }); dateTag(c, 'JULY 2017 · BANGKOK', L - 0.1); }, 0.15, 0.6);
  }
  { const t0 = Q('h11', 'cell') - 0.2;
    add(t0, 'wall: alphabay', (c, t, k, L) => { cam(c, k, { x: 1020, y: 490, z: 1.08 }, { x: 1060, y: 480, z: 1.14 });
      wallOfKings(c, t, L, { upTo: 3, pinAt: { 2: 0.15 }, fates: { 0: 1, 1: 1, 2: clamp((L - 0.6) / 0.6) }, nextBlank: true }); }, null, 0.04, 0.5);
  }

  // ===== h12-h13: the Dutch take over Hansa and keep it running =====
  { const t0 = Q('h12', 'by') - 0.2, tTak = Q('h13', 'taken'), tHan = Q('h13', 'hansa'), tSec = Q('h13', 'secretly');
    add(t0, 'dutch control room', (c, t, k, L) => { cam(c, k, { x: 960, y: 520, z: 1.04 }, { x: 980, y: 500, z: 1.1 });
      const adm = clamp((t - tTak - 0.2) / 0.3);
      controlRoom(c, t, { main: (q, x, y, w, h) => hansaPage(q, x, y, w, h, t, { admin: adm }) });
      // officers walk in and take their places
      [[0, 360, 1], [1, 1660, -1], [2, 1060, 1]].forEach(([i, x1, f]) => { const w = walkTo(L, [1.2, 0.7, 0.2][i], 1.6, i === 1 ? 2100 : -200, x1); const look = !w.moving;
        drawChar(c, { ...DUTCH(i), x: w.x, y: FLOOR + 40, s: 1.12, walk: w.walk, face: w.moving ? (x1 > (i === 1 ? 2100 : -200) ? 1 : -1) : (i === 2 ? 0 : f), mood: t > tSec ? 'smug' : 'neutral', arms: look ? (i === 2 ? typing(t, 7, 0.5) : idle(t, i).arms) : undefined, lookY: -6 }, t); });
      // a console desk in front for the middle officer
      rr(c, 820, 760, 480, 24, 4); fillStroke(c, '#3a4256', INK, 3.5); rr(c, 840, 784, 440, FLOOR + 60 - 784, 4); fillStroke(c, '#2a3040', INK, 3.5); rr(c, 900, 690, 160, 70, 6); fillStroke(c, '#1d2230', INK, 3); c.fillStyle = '#5ad1ff'; c.fillRect(910, 700, 140, 50);
      if (adm > 0 && adm < 1) flash(c, (t - tTak - 0.2) * 0.4, 0.15);
    }, (c, t) => { dateTag(c, 'JUNE 2017 · NETHERLANDS', t - Q('h13') + 0.4); caption(c, 'HANSA', 1165, 690, t - tHan + 0.1, 9, { size: 80 }); }, 0.1, 0.5);
  }
  { const t0 = Q('h13', 'hansa') - 0.2, tShut = Q('h13', 'shut'), tRan = Q('h13', 'ran');
    add(t0, 'keep it running', (c, t, k, L) => { deskBg(c, '#1a2232'); cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 960, y: 540, z: 1.06 });
      rr(c, 220, 80, 1480, 900, 22); fillStroke(c, '#20262f', INK, 5); c.save(); c.beginPath(); c.rect(250, 110, 1420, 840); c.clip(); hansaPage(c, 250, 110, 1420, 840, t, { admin: 1 }); c.restore();
      c.fillStyle = 'rgba(10,14,24,.45)'; c.fillRect(250, 110, 1420, 840);
      // the dialog: shut it down? no. keep it running.
      rr(c, 560, 300, 800, 420, 18); fillStroke(c, '#f6f8fb', INK, 5); T(c, 'Shut down Hansa Market?', 960, 390, '900 46px "Nunito"', INK);
      const kp = t > tRan - 0.1; rr(c, 620, 520, 300, 110, 16); fillStroke(c, '#e0342a', INK, 4); T(c, 'SHUT DOWN', 770, 577, '44px "Lilita One"', '#fff');
      rr(c, 1000, 520, 300, 110, 16); fillStroke(c, kp ? '#3fae5e' : '#5fbf7a', INK, 4); T(c, 'KEEP RUNNING', 1150, 577, '40px "Lilita One"', '#fff');
      if (t > tShut) cross(c, 770, 577, 1.1 * pop(clamp((t - tShut - 0.1) / 0.3)));
      // the pointer hovers over shut down, then moves away and clicks keep running
      const a = ease(clamp((t - t0 - 0.2) / 0.8)), b = ease(clamp((t - (tRan - 0.7)) / 0.6)); const cx = lerp(lerp(1500, 760, a), 1150, b), cy = lerp(lerp(900, 590, a), 590, b);
      cursor(c, cx, cy, 1.4, t > tRan - 0.1 && t < tRan + 0.1 ? 1 : 0);
      if (kp && t < tRan + 0.5) { c.strokeStyle = 'rgba(63,174,94,.9)'; c.lineWidth = 6; c.beginPath(); c.arc(1150, 577, (t - tRan + 0.1) * 300, 0, 7); c.stroke(); }
      // orders keep arriving
      if (kp) for (let i = 0; i < 4; i++) { const p = ap(t, tRan + 0.2 + i * 0.35, 0.3); if (p <= 0) continue; c.save(); c.globalAlpha = p; rr(c, 1380, 160 + i * 90, 300, 70, 12); fillStroke(c, '#d9f2df', INK, 3); T(c, `NEW ORDER #${4471 + i}`, 1530, 196 + i * 90, '900 26px "Nunito"', '#1f6a3a'); c.restore(); }
    }, null, 0.04, 0.5);
  }
  { const t0 = Q('h13', 'collecting') - 0.25, tDet = Q('h13', 'details'), tEv = Q('h13', 'every');
    add(t0, 'logging every buyer', (c, t, k, L) => { cam(c, k, { x: 920, y: 540, z: 1.08 }, { x: 960, y: 530, z: 1.14 });
      controlRoom(c, t);
      drawChar(c, { ...DUTCH(1), x: 560, y: FLOOR, s: 1.12, face: 1, mood: 'smug', arms: typing(t, 9), glow: { color: 'rgba(110,200,255,.45)', side: 1 } }, t); desk(c, 430, t, { laptopX: 290 });
      // the growing list of buyers
      const x = 1000, y = 120; c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, x + 14, y + 18, 740, 820, 14); c.fill(); rr(c, x, y, 740, 820, 14); fillStroke(c, '#f4f6f8', INK, 4); rr(c, x, y, 740, 70, 14); fillStroke(c, '#26324a', INK, 4); c.fillStyle = '#26324a'; c.fillRect(x + 3, y + 40, 734, 28);
      T(c, 'BUYERS', x + 30, y + 36, '36px "Lilita One"', '#f3c34a', 'left');
      const n = Math.floor(Math.max(0, t - t0 - 0.3) * 260), shown = Math.min(12, Math.floor(Math.max(0, t - t0 - 0.3) * 5));
      T(c, (n * 3).toLocaleString('en-US') + ' logged', x + 710, y + 36, '900 26px "Nunito"', '#fff', 'right');
      T(c, 'name', x + 170, y + 96, '800 20px "Nunito"', '#8a93a0', 'left'); T(c, 'home address', x + 400, y + 96, '800 20px "Nunito"', '#8a93a0', 'left');
      for (let i = 0; i < shown; i++) { const yy = y + 145 + i * 56, id = Math.max(1, n * 3 - (shown - 1 - i) * 7); c.fillStyle = i % 2 ? '#eef1f5' : '#f8f9fb'; c.fillRect(x + 20, yy - 24, 700, 50);
        T(c, '#' + String(id).padStart(5, '0'), x + 36, yy, '900 24px "Nunito"', '#26324a', 'left'); c.fillStyle = 'rgba(40,50,70,.55)'; rr(c, x + 170, yy - 9, 160 + hash(id) * 50, 18, 6); c.fill(); rr(c, x + 400, yy - 9, 220 + hash(id * 3) * 60, 18, 6); c.fill();
        T(c, '✔', x + 695, yy, '900 26px "Nunito"', '#3fae5e', 'center'); }
    }, (c, t) => { caption(c, 'EVERY BUYER', 560, 990, t - tEv + 0.1, 9, { size: 72 }); }, 0.08, 0.5);
  }

  // ===== h14: Alphabay vanishes; everyone flees to Hansa =====
  { const t0 = Q('h14') - 0.1, tVan = Q('h14', 'vanished'), tPan = Q('h14', 'panicking'), tObv = Q('h14', 'obvious');
    add(t0, 'alphabay slams shut', (c, t, k, L) => { cam(c, k, { x: 900, y: 520, z: 1.02 }, { x: 960, y: 530, z: 1.08 });
      const sh = easeInOut(clamp((t - tVan + 0.3) / 0.35)), off = clamp((t - tVan) / 0.2);
      darkStreet(c, t, { lamps: [180, 1420], shops: [
        { x: 260, w: 900, h: 860, name: 'ALPHABAY', col: '#3f8fd5', glowCol: 'rgba(90,160,255,.4)', lit: 1 - off * 0.9, signSize: 110, shutter: sh, seed: 3, crown: off < 1 ? { s: 0.9, lift: 30, glow: 1 - off } : null },
        { x: 1520, w: 420, h: 480, name: 'HANSA', col: '#9a6ad0', glowCol: 'rgba(170,110,255,.4)', lit: 0.5 + 0.5 * ap(t, tObv - 0.3, 0.5), seed: 4 }] });
      if (t > tVan - 0.05 && t < tVan + 0.3) flash(c, t - tVan + 0.05, 0.3);
      // the crowd at the door panics, then looks down the street
      [0, 1, 2, 3, 4].forEach(i => { const jit = t > tPan ? Math.sin(t * 7 + i * 2) * 14 : 0, look = t > tObv;
        drawChar(c, { ...CROWD(i + 2), x: 300 + i * 190 + jit, y: FLOOR + 50, s: 1.0, face: look ? 1 : (t > tVan ? (i % 2 ? -1 : 0) : -1), mood: t > tVan ? (look ? 'worried' : 'shock') : 'neutral', arms: t > tPan && !look ? [2.4 + Math.sin(t * 9 + i) * 0.3, 2.4 + Math.cos(t * 8 + i) * 0.3] : idle(t, i).arms, walk: t > tPan && !look ? (t - tPan) * 3 : 0 }, t); });
    }, (c, t) => { caption(c, 'GONE', 700, 150, t - tVan + 0.05, 2.2, { size: 96, fill: RED }); caption(c, 'THOUSANDS', W / 2, 150, t - Q('h14', 'thousands') + 0.1, 2.0, { size: 80 }); }, 0.1, 0.5);
  }
  { const t0 = Q('h14', 'they') - 0.2, tFled = Q('h14', 'fled'), tPol = Q('h14', 'police'), tRun = Q('h14', 'run');
    add(t0, 'flee into hansa', (c, t, k, L) => { cam(c, k, { x: 900, y: 540, z: 1.08 }, { x: 1000, y: 540, z: 1.12 });
      const rev = sm(t, tRun - 0.3, 0.6);
      darkStreet(c, t, { lamps: [440, 1840], shops: [
        { x: -240, w: 520, name: 'ALPHABAY', col: '#3f8fd5', lit: 0.06, shutter: 1, items: 0 },
        { x: 960, w: 760, h: 600, name: 'HANSA', col: '#9a6ad0', glowCol: 'rgba(170,110,255,.4)', lit: 1, seed: 4, open: sm(t, tFled - 0.2, 0.5), police: rev,
          inside: (cc, [dx, dy, dw, dh]) => { if (rev > 0) { cc.fillStyle = `rgba(40,70,180,${0.5 * rev})`; cc.fillRect(dx, dy, dw, dh); } } }] });
      // police waiting inside, seen through the door when it opens
      if (rev > 0) { c.save(); c.beginPath(); c.rect(960 + 760 * 0.62, FLOOR - 280, 760 * 0.3, 280); c.clip(); c.globalAlpha = rev; drawChar(c, { ...DUTCH(0), x: 960 + 760 * 0.77, y: FLOOR + 30, s: 0.95, face: -1, mood: 'smug', arms: [0.3, 1.6], qaSkip: true }, t); c.restore(); glowSpot(c, 1600, 700, 300, Math.floor(t * 4) % 2 ? `rgba(60,90,255,${0.35 * rev})` : `rgba(255,50,40,${0.3 * rev})`); }
      // the panicked crowd runs for the door and disappears inside
      [0, 1, 2, 3, 4].forEach(i => { const w = march(t - tFled, -0.6, 520, 480 - i * 175, 1560); const gone = clamp((w.x - 1440) / 120); if (gone >= 1) return;
        c.save(); c.globalAlpha = 1 - gone; drawChar(c, { ...CROWD(i + 2), x: w.x, y: FLOOR + 40, s: 1.0, walk: w.walk, face: 1, mood: 'worried', arms: w.moving ? [0.9 + Math.sin(w.walk * Math.PI) * 0.5, 0.9 - Math.sin(w.walk * Math.PI) * 0.5] : undefined }, t); c.restore(); });
    }, (c, t) => { caption(c, 'RUN BY THE POLICE', W / 2, 150, t - tPol + 0.1, 9, { size: 80, fill: '#f6efdd' }); }, 0.1, 0);
  }

  // ===== h15: ten thousand addresses; a brand new fear =====
  { const t0 = Q('h15') - 0.1, tClosed = Q('h15', 'closed'), tHad = Q('h15', 'had'), tTen = Q('h15', 'ten'), tAddr = Q('h15', 'addresses');
    const V = { lon: -40, lat: 46, span: 140 }, P = proj(V);
    add(t0, 'ten thousand addresses', (c, t, k, L) => { cam(c, k, { x: 960, y: 540, z: 1.0 }, { x: 980, y: 520, z: 1.06 });
      mapInsert(c, t, { view: V, vivid: true, local: L });
      c.fillStyle = 'rgba(10,20,40,.18)'; c.fillRect(-400, -400, W + 800, H + 800);
      const n = Math.floor(ADDR.length * clamp((t - tHad + 0.2) / (tAddr - tHad + 0.8)));
      for (let i = 0; i < n; i++) { const [x, y] = P(ADDR[i]), age = clamp((n - i) / 40); c.fillStyle = '#d9342a'; c.beginPath(); c.arc(x, y, 4 + (1 - age) * 4, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,10,10,.6)'; c.lineWidth = 1.5; c.stroke(); }
      // the HANSA site, closed
      const ca = ap(t, tClosed - 0.2, 0.35); if (ca > 0) { c.save(); c.globalAlpha = ca; rr(c, 90, 170, 470, 200, 14); fillStroke(c, '#efe9f4', INK, 4); rr(c, 90, 170, 470, 60, 14); fillStroke(c, '#5a3f7a', INK, 4); c.fillStyle = '#5a3f7a'; c.fillRect(93, 200, 464, 28);
        T(c, 'HANSA', 120, 200, '40px "Lilita One"', '#fff', 'left'); stamp(c, 'CLOSED', 325, 300, clamp((t - tClosed) / 0.3), -0.1, '#c7342a', 56); c.restore(); }
    }, (c, t) => { const p = ap(t, tTen - 0.1, 0.3); if (p > 0) { const v = Math.round(10000 * clamp((t - tTen + 0.1) / 1.4)); caption(c, `${v.toLocaleString('en-US')} HOME ADDRESSES`, W / 2 + 200, 980, t - tTen + 0.1, 9, { size: 70 }); } }, 0.06, 0.5);
  }
  { const t0 = Q('h15', 'and') - 0.2, tFear = Q('h15', 'fear'), tMight = Q('h15', 'might'), tMk = Q('h15', 'market');
    add(t0, 'a brand new fear', (c, t, k, L) => { cam(c, k, { x: 920, y: 540, z: 1.06 }, { x: 900, y: 540, z: 1.12 });
      room(c, t, { wall: '#2e3a56', wall2: '#222c44', floor: '#3a3030', wainscot: 660, dark: 0.3, items: (cc) => { windowFrame(cc, 140, 160, 300, 280, t, { sky0: '#0a1024', sky1: '#1c2648', night: true, frame: '#9a9488' }); bookshelf(cc, 1720, 330, 200, 330, 11); } });
      glowSpot(c, 700, 560, 320, 'rgba(110,200,255,.18)');
      const back = t > tFear - 0.5 && t < tMight - 0.3;
      drawChar(c, { ...CROWD(19), x: 560, y: FLOOR, s: 1.15, face: back ? -1 : 1, mood: back ? 'worried' : (t > tMight ? 'shock' : 'neutral'), arms: back ? [0.2, 0.9] : typing(t, 11), glow: { color: 'rgba(110,220,255,.55)', side: 1 }, lookX: back ? -6 : 0 }, t);
      desk(c, 430, t, { laptopX: 290 });
      // the shop he's on, with a police badge slowly showing through
      const a = ap(t, t0 + 0.1, 0.4), bdg = sm(t, tMk - 0.2, 1.6); c.save(); c.globalAlpha = a; browser(c, 980, 150, 720, 640, 'market…onion', { bar: '#2f2a3a' });
      T(c, 'NIGHT MARKET', 1340, 260, '54px "Lilita One"', '#5a3f7a');
      for (let i = 0; i < 6; i++) { const cx = 1010 + (i % 3) * 225, cy = 320 + Math.floor(i / 3) * 220; rr(c, cx, cy, 210, 190, 10); fillStroke(c, '#fbf8fd', '#8a7aa0', 2); c.fillStyle = ['#e98a2a', '#4a8ad5', '#3fae5e'][i % 3]; rr(c, cx + 75, cy + 26, 60, 80, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); T(c, '₿ ' + (0.05 + hash(i * 5) * 0.5).toFixed(2), cx + 105, cy + 150, '900 26px "Nunito"', '#3a2a52'); }
      if (bdg > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.55 * bdg; badge(c, 1340, 480, 2.2, 1, '#c9d6ea'); c.restore(); glowSpot(c, 1340, 480, 380, `rgba(80,120,255,${0.22 * bdg})`); }
      c.restore();
    }, (c, t) => { caption(c, 'A BRAND NEW FEAR', 640, 420, t - Q('h15', 'brand') + 0.1, 1.9, { size: 64, fill: '#f6efdd' }); caption(c, 'THE MARKET\nMIGHT BE THE POLICE', 1340, 900, t - tMight + 0.1, 9, { size: 64 }); }, 0.12, 0.5);
  }
}

// cell bars in the foreground (the cell set itself has only a window)
function cellFrontBars(c) {
  for (let x = 80; x <= 1840; x += 120) { rr(c, x - 9, -100, 18, FLOOR + 140, 7); fillStroke(c, '#2e3338', INK, 3); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x - 5, -90, 3, FLOOR + 120); }
  [120, 520].forEach(y => { rr(c, -20, y - 12, W + 40, 24, 4); fillStroke(c, '#262b30', INK, 3); });
}
