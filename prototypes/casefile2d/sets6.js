// Case File sets, part 6 (long-form 004 dark web hitmen): suburban house at night + police car, family computer room,
// a fake hitman site (menu, order form, banner), Assassination Market pots, a database leak, a chat log,
// a wiki article being edited, matching bitcoin addresses, police van, renamed-site carousel.
import { W, H, INK, YEL, RED, clamp, lerp, ease, easeOut, pop, hash, rr, fillStroke, shade, textOutlined } from './engine.js';
import { glowSpot } from './sets.js';
import { FLOOR, room, windowFrame, plant, bookshelf, cabinet, tableSide, laptopSide } from './sets2.js';

const PAPER = '#f6efdd';
const T = (ctx, s, x, y, font, color = INK, align = 'center') => { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
const sky = (ctx, top, bot, y1 = FLOOR) => { const g = ctx.createLinearGradient(0, -400, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, y1 + 400); };
const ground = (ctx, col, y = FLOOR) => { ctx.fillStyle = col; ctx.fillRect(-400, y, W + 800, H - y + 400); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); };
const btc = (ctx, x, y, r = 40) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); fillStroke(ctx, '#f2a13a', INK, Math.max(2, r / 12)); T(ctx, '₿', x, y + r * 0.06, `${Math.round(r * 1.3)}px "Lilita One"`, '#fff'); };

// ---------- police car (side view), lights flash when o.lights ----------
export function policeCar(ctx, x, y, t, o = {}) {
  const s = o.s || 1, f = o.face || 1; ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 8, 300, 22, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-290, -40); ctx.lineTo(-280, -110); ctx.lineTo(-150, -120); ctx.lineTo(-90, -200); ctx.lineTo(120, -200); ctx.lineTo(190, -120); ctx.lineTo(285, -105); ctx.lineTo(295, -40); ctx.closePath(); fillStroke(ctx, '#f4f6f8', INK, 5);
  ctx.fillStyle = '#1d2a44'; ctx.fillRect(-290, -95, 585, 40); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-290, -95, 585, 40);
  [[-80, 0], [30, 120]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a, -190); ctx.lineTo(b - 5, -190); ctx.lineTo(b + 50, -125); ctx.lineTo(a - 50, -125); ctx.closePath(); fillStroke(ctx, '#9fc4dc', INK, 3); });
  ctx.save(); ctx.scale(f, 1); T(ctx, 'POLICE', 0, -74, '30px "Lilita One"', '#fff'); ctx.restore();
  const on = o.lights && Math.floor(t * 6) % 2 === 0; rr(ctx, -50, -222, 100, 22, 6); fillStroke(ctx, '#2b2f36', INK, 3);
  ctx.fillStyle = on ? '#ff3b30' : '#7a1a16'; ctx.fillRect(-46, -219, 44, 16); ctx.fillStyle = on ? '#2a4cff' : '#ff3b30'; if (!on && o.lights) ctx.fillStyle = '#4a6cff'; ctx.fillRect(2, -219, 44, 16);
  [-180, 180].forEach(wx => { ctx.beginPath(); ctx.arc(wx, -34, 46, 0, 7); fillStroke(ctx, '#202228', INK, 4); ctx.beginPath(); ctx.arc(wx, -34, 20, 0, 7); fillStroke(ctx, '#9aa3ad', INK, 3); });
  ctx.restore();
  if (o.lights) { const a = Math.floor(t * 6) % 2; glowSpot(ctx, x - 25 * s, y - 210 * s, 360 * s, a ? 'rgba(255,50,40,.35)' : 'rgba(60,90,255,.35)'); }
}

// ---------- quiet suburban house at night (Minnesota); o.police: a squad car outside with lights ----------
export function suburbHouse(ctx, t, o = {}) {
  sky(ctx, o.day ? '#8fb6d6' : '#141b33', o.day ? '#e8d9bd' : '#3a3f63');
  if (!o.day) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) { const x = hash(i) * 2400 - 240, y = hash(i + 50) * 360 - 300; ctx.fillRect(x, y, 3, 3); } ctx.beginPath(); ctx.arc(1660, -60, 48, 0, 7); ctx.fillStyle = '#f2ecd2'; ctx.fill(); }
  // neighbours, far
  [[-200, 420, '#4a4f6a'], [1700, 400, '#454a63']].forEach(([x, h, c]) => { ctx.fillStyle = o.day ? shade(c, 1.6) : c; ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x, FLOOR - h); ctx.lineTo(x + 230, FLOOR - h - 150); ctx.lineTo(x + 460, FLOOR - h); ctx.lineTo(x + 460, FLOOR); ctx.fill(); ctx.fillStyle = o.day ? '#cfe2ee' : 'rgba(255,210,130,.55)'; ctx.fillRect(x + 80, FLOOR - h + 90, 70, 60); ctx.fillRect(x + 300, FLOOR - h + 90, 70, 60); });
  // trees
  [[180, 1.0], [1560, 1.15]].forEach(([x, s]) => { ctx.fillStyle = '#4a3624'; ctx.fillRect(x - 14 * s, FLOOR - 200 * s, 28 * s, 200 * s); ctx.fillStyle = o.day ? '#3f7a45' : '#1f3a32'; [[0, -300, 120], [-80, -230, 90], [80, -230, 90], [0, -200, 100]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx * s, FLOOR + dy * s, r * s, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }); });
  // the house: two storeys, gable, garage
  const hx = 520, hw = 760, hy = FLOOR - 470, wall = o.day ? '#d9cbb0' : '#8a8299';
  ctx.beginPath(); ctx.moveTo(hx - 40, hy); ctx.lineTo(hx + hw / 2, hy - 210); ctx.lineTo(hx + hw + 40, hy); ctx.closePath(); fillStroke(ctx, o.day ? '#6b4a3a' : '#3a2f3a', INK, 5);
  rr(ctx, hx, hy, hw, 470, 2); fillStroke(ctx, wall, INK, 5);
  ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2; for (let y = hy + 24; y < FLOOR; y += 26) { ctx.beginPath(); ctx.moveTo(hx + 4, y); ctx.lineTo(hx + hw - 4, y); ctx.stroke(); }
  rr(ctx, hx + hw, FLOOR - 260, 300, 260, 2); fillStroke(ctx, shade(wall, 0.92), INK, 5); ctx.beginPath(); ctx.moveTo(hx + hw - 10, FLOOR - 260); ctx.lineTo(hx + hw + 310, FLOOR - 260); ctx.lineTo(hx + hw + 310, FLOOR - 290); ctx.lineTo(hx + hw - 10, FLOOR - 300); ctx.closePath(); fillStroke(ctx, o.day ? '#6b4a3a' : '#3a2f3a', INK, 4);
  rr(ctx, hx + hw + 30, FLOOR - 220, 240, 220, 4); fillStroke(ctx, shade(wall, 0.8), INK, 4); for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(hx + hw + 30, FLOOR - 220 + i * 44); ctx.lineTo(hx + hw + 270, FLOOR - 220 + i * 44); ctx.stroke(); }
  const lit = (x, y, w, h, on) => { rr(ctx, x, y, w, h, 3); fillStroke(ctx, on ? '#ffd88a' : (o.day ? '#a9cbe0' : '#2a3150'), INK, 4); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); if (on && !o.day) glowSpot(ctx, x + w / 2, y + h / 2, 160, 'rgba(255,200,110,.35)'); rr(ctx, x - 14, y, 12, h, 2); fillStroke(ctx, '#3f5a7a', INK, 2); rr(ctx, x + w + 2, y, 12, h, 2); fillStroke(ctx, '#3f5a7a', INK, 2); };
  lit(hx + 80, hy + 60, 150, 120, !!o.upLit); lit(hx + hw - 230, hy + 60, 150, 120, false); lit(hx + 80, hy + 270, 150, 120, true); lit(hx + hw - 230, hy + 270, 150, 120, !!o.downLit);
  rr(ctx, hx + hw / 2 - 70, FLOOR - 230, 140, 230, 4); fillStroke(ctx, '#7a2f2a', INK, 4); ctx.beginPath(); ctx.arc(hx + hw / 2 + 40, FLOOR - 110, 8, 0, 7); ctx.fillStyle = YEL; ctx.fill();
  rr(ctx, hx + hw / 2 - 110, FLOOR - 250, 220, 22, 3); fillStroke(ctx, '#5a5060', INK, 3); glowSpot(ctx, hx + hw / 2, FLOOR - 260, 140, 'rgba(255,220,150,.5)');
  ground(ctx, o.day ? '#6f9a52' : '#2a3a32'); ctx.fillStyle = o.day ? '#b9ad98' : '#4a4a55'; ctx.beginPath(); ctx.moveTo(hx + hw / 2 - 60, FLOOR); ctx.lineTo(hx + hw / 2 + 60, FLOOR); ctx.lineTo(hx + hw / 2 + 120, H + 200); ctx.lineTo(hx + hw / 2 - 120, H + 200); ctx.fill();
  ctx.fillStyle = o.day ? '#5f5f66' : '#22252d'; ctx.fillRect(-400, FLOOR + 170, W + 800, 200); ctx.fillStyle = 'rgba(255,255,255,.3)'; for (let x = -400; x < W + 400; x += 160) ctx.fillRect(x, FLOOR + 260, 80, 8);
  if (o.tape) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-100, FLOOR + 60); ctx.quadraticCurveTo(960, FLOOR + 110, 2000, FLOOR + 50); ctx.stroke(); ctx.strokeStyle = YEL; ctx.lineWidth = 20; ctx.stroke(); ctx.restore(); for (let i = 0; i < 9; i++) T(ctx, 'POLICE LINE', -40 + i * 240, FLOOR + 82 + Math.sin(i) * 6, '20px "Lilita One"', INK); }
  if (o.police) policeCar(ctx, o.carX ?? 1500, FLOOR + 250, t, { lights: true, s: 0.95, face: -1 });
  if (o.police) { const a = Math.floor(t * 6) % 2; ctx.fillStyle = a ? 'rgba(255,40,40,.08)' : 'rgba(50,80,255,.08)'; ctx.fillRect(-400, -400, W + 800, H + 800); }
}

// ---------- browser window helper for onion sites ----------
function browser(ctx, x, y, w, h, url, o = {}) {
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x + 16, y + 20, w, h);
  rr(ctx, x, y, w, h, 16); fillStroke(ctx, o.bg || '#141016', INK, 5); rr(ctx, x, y, w, 70, 16); fillStroke(ctx, '#3a3440', INK, 4);
  ['#e06a5a', '#e6c35a', '#7cc07a'].forEach((c, i) => { ctx.beginPath(); ctx.arc(x + 40 + i * 34, y + 35, 11, 0, 7); fillStroke(ctx, c, INK, 2); });
  rr(ctx, x + 160, y + 15, w - 200, 40, 20); fillStroke(ctx, '#211c26', INK, 2);
  ctx.save(); ctx.translate(x + 192, y + 35); ctx.beginPath(); ctx.ellipse(0, 2, 10, 13, 0, 0, 7); fillStroke(ctx, '#9b6bc8', INK, 2); ctx.beginPath(); ctx.ellipse(0, 2, 5, 9, 0, 0, 7); ctx.strokeStyle = '#d8c6ec'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  T(ctx, url, x + 215, y + 36, '900 26px "Nunito"', '#c9c0d6', 'left');
}

// ---------- the fake hitman site (our own design). o.name, o.items [{label, price, at}], o.form {at, fields}, o.banner ----------
export function hitSite(ctx, t, L, o = {}) {
  ctx.fillStyle = o.desk || '#1a1418'; ctx.fillRect(-400, -400, W + 800, H + 800); glowSpot(ctx, W / 2, H / 2, 1000, 'rgba(200,40,40,.1)');
  const x = 220, y = 90, w = 1480, h = 900; browser(ctx, x, y, w, h, o.url || (o.slug || 'besamafia') + '7k2x…onion');
  const name = o.name || 'BESA MAFIA', p0 = easeOut(clamp(L / 0.4));
  ctx.save(); ctx.globalAlpha = p0; ctx.beginPath(); ctx.rect(x, y + 70, w, h - 70); ctx.clip();
  const g = ctx.createLinearGradient(0, y + 70, 0, y + 260); g.addColorStop(0, '#3a0d10'); g.addColorStop(1, '#140a0c'); ctx.fillStyle = g; ctx.fillRect(x, y + 70, w, 190);
  // crest: shield with crossed blades
  ctx.save(); ctx.translate(x + 140, y + 165); ctx.beginPath(); ctx.moveTo(-56, -64); ctx.lineTo(56, -64); ctx.lineTo(56, 6); ctx.quadraticCurveTo(0, 74, -56, 6); ctx.closePath(); fillStroke(ctx, '#8a1c1c', '#e8c46a', 5);
  ctx.strokeStyle = '#e8e2d6'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, -40); ctx.lineTo(30, 30); ctx.moveTo(30, -40); ctx.lineTo(-30, 30); ctx.stroke(); ctx.restore();
  textOutlined(ctx, name, x + 240, y + 150, { size: name.length > 16 ? 70 : 86, fill: '#f2e6d0', lw: 10, align: 'left' });
  T(ctx, o.tag || 'professional services · since 2015', x + 245, y + 222, 'italic 900 30px "Nunito"', '#c99a8a', 'left');
  if (o.items) { T(ctx, 'PRICE LIST', x + 80, y + 320, '48px "Lilita One"', '#e8c46a', 'left');
    o.items.forEach((it, i) => { const p = easeOut(clamp((L - (it.at ?? 0.3 + i * 0.4)) / 0.35)); if (p <= 0) return; const yy = y + 400 + i * 104;
      ctx.save(); ctx.globalAlpha = p * p0; ctx.translate((1 - p) * -40, 0); rr(ctx, x + 70, yy - 42, 860, 84, 10); fillStroke(ctx, it.hl ? '#4a1416' : '#221a1e', it.hl ? '#e8c46a' : '#4a3a42', 3);
      T(ctx, it.label, x + 110, yy, '900 40px "Nunito"', '#efe6da', 'left'); T(ctx, it.price, x + 900, yy, '44px "Lilita One"', '#f2a13a', 'right'); ctx.restore(); }); }
  if (o.form) { const f = o.form, p = easeOut(clamp((L - (f.at || 0)) / 0.4)); if (p > 0) { const fx = o.items ? x + 980 : x + 360, fy = y + 300, fw = o.items ? 440 : 760;
    ctx.save(); ctx.globalAlpha = p; rr(ctx, fx, fy, fw, 560, 14); fillStroke(ctx, '#efe6da', INK, 4); T(ctx, 'ORDER FORM', fx + fw / 2, fy + 50, '48px "Lilita One"', '#8a1c1c');
    (f.fields || ['TARGET NAME', 'ADDRESS', 'PHOTO']).forEach((lab, i) => { const fyy = fy + 110 + i * 130; T(ctx, lab, fx + 30, fyy, '900 26px "Nunito"', '#6b625a', 'left'); rr(ctx, fx + 30, fyy + 20, fw - 60, lab === 'PHOTO' ? 90 : 60, 8); fillStroke(ctx, '#fff', INK, 2);
      const q = clamp((L - (f.at || 0) - 0.5 - i * 0.6) / 0.5); if (q > 0) { if (lab === 'PHOTO') { ctx.save(); ctx.globalAlpha = q; rr(ctx, fx + 40, fyy + 28, 74, 74, 6); fillStroke(ctx, '#cfd6de', INK, 2); ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.arc(fx + 77, fyy + 56, 16, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(fx + 77, fyy + 96, 26, 14, 0, Math.PI, 0); ctx.fill(); ctx.restore(); }
        else { ctx.fillStyle = '#3a3440'; const n = Math.floor(q * 8); for (let j = 0; j < n; j++) ctx.fillRect(fx + 46 + j * 34, fyy + 44, 26, 14); } } });
    const b = clamp((L - (f.pay || 99)) / 0.25); rr(ctx, fx + 30, fy + 480, fw - 60, 60, 12); fillStroke(ctx, b > 0 ? '#2fb35e' : '#8a1c1c', INK, 3); T(ctx, b > 0 ? 'PAID ✓' : 'PAY IN BITCOIN', fx + fw / 2, fy + 511, '36px "Lilita One"', '#fff'); ctx.restore(); } }
  if (o.banner) { const p = easeOut(clamp((L - (o.bannerAt || 0)) / 0.35)); if (p > 0) { ctx.save(); ctx.globalAlpha = p; ctx.translate(W / 2, y + 640); ctx.rotate(-0.03); rr(ctx, -560, -70, 1120, 140, 12); fillStroke(ctx, '#e8c46a', INK, 5); T(ctx, o.banner, 0, 4, '62px "Lilita One"', '#2a1416'); ctx.restore(); } }
  ctx.restore();
}

// ---------- Assassination Market (2013): jars of bitcoin on names, a bounty counter ----------
export function bountyPots(ctx, t, L, o = {}) {
  ctx.fillStyle = '#16131a'; ctx.fillRect(-400, -400, W + 800, H + 800); browser(ctx, 160, 80, 1600, 920, 'assassination…market.onion', { bg: '#0e0c10' });
  T(ctx, 'ASSASSINATION MARKET', W / 2, 220, '64px "Lilita One"', '#d8c6a0');
  const pots = o.pots || [['CENTRAL BANK CHIEF', 1.0], ['A PRESIDENT', 0.4], ['A SPY CHIEF', 0.25], ['A JUDGE', 0.15]];
  pots.forEach(([lab, full], i) => { const x = 420 + i * 360, y = 640, top = !i; const f = full * easeOut(clamp((L - 0.3 - i * 0.15) / (o.fill || 2.2)));
    if (top) glowSpot(ctx, x, y, 260, 'rgba(242,161,58,.25)');
    ctx.save(); ctx.beginPath(); ctx.moveTo(x - 110, y - 200); ctx.lineTo(x + 110, y - 200); ctx.lineTo(x + 120, y + 160); ctx.quadraticCurveTo(x, y + 200, x - 120, y + 160); ctx.closePath(); ctx.fillStyle = 'rgba(200,230,255,.12)'; ctx.fill(); ctx.clip();
    const n = Math.floor(f * 26); for (let j = 0; j < n; j++) btc(ctx, x - 80 + (j % 5) * 40 + (Math.floor(j / 5) % 2) * 20, y + 150 - Math.floor(j / 5) * 46, 24); ctx.restore();
    ctx.beginPath(); ctx.moveTo(x - 110, y - 200); ctx.lineTo(x + 110, y - 200); ctx.lineTo(x + 120, y + 160); ctx.quadraticCurveTo(x, y + 200, x - 120, y + 160); ctx.closePath(); ctx.strokeStyle = '#c9dbe8'; ctx.lineWidth = 5; ctx.stroke(); rr(ctx, x - 124, y - 222, 248, 28, 8); fillStroke(ctx, '#6b5a48', INK, 3);
    rr(ctx, x - 150, y + 220, 300, 74, 10); fillStroke(ctx, top ? '#e8c46a' : '#2a2430', INK, 3); T(ctx, lab, x, y + 258, `${lab.length > 14 ? 26 : 30}px "Lilita One"`, top ? INK : '#d8c6a0'); });
  if (o.amount != null) { const p = easeOut(clamp((L - o.amount) / 1.2)); textOutlined(ctx, '$' + Math.round(80000 * p).toLocaleString('en-US'), 420, 330, { size: 70, fill: '#f2a13a', lw: 10 }); }
}

// ---------- database leak: a cracked database spills folders; the VICTIMS folder pulses red ----------
export function leakDump(ctx, t, L, o = {}) {
  ctx.fillStyle = '#111620'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.fillStyle = 'rgba(80,200,120,.06)'; for (let i = 0; i < 40; i++) ctx.fillRect(hash(i) * W, ((hash(i + 9) * H + L * 220 * (0.5 + hash(i + 3))) % (H + 200)) - 100, 4, 60);
  const cx = 420, cy = 560, crack = clamp((L - (o.crack ?? 0.4)) / 0.3);
  for (let k = 0; k < 3; k++) { const y = cy - 160 + k * 120; ctx.beginPath(); ctx.ellipse(cx, y + 100, 190, 46, 0, 0, Math.PI); ctx.lineTo(cx - 190, y); ctx.ellipse(cx, y, 190, 46, 0, Math.PI, 0, true); ctx.closePath(); fillStroke(ctx, ['#3b6fb6', '#335f9c', '#2b5084'][k], INK, 5); }
  ctx.beginPath(); ctx.ellipse(cx, cy - 160, 190, 46, 0, 0, 7); fillStroke(ctx, '#5a8ad0', INK, 5);
  if (crack > 0) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx + 40, cy - 200); ctx.lineTo(cx + 10, cy - 100); ctx.lineTo(cx + 60, cy - 20); ctx.lineTo(cx + 20, cy + 80); ctx.stroke(); glowSpot(ctx, cx + 30, cy - 40, 260 * crack, 'rgba(255,230,120,.3)'); }
  const labels = o.labels || ['USERS', 'EMAILS', 'MESSAGES', 'ORDERS', 'VICTIMS'];
  labels.forEach((lab, i) => { const p = easeOut(clamp((L - (o.at ? o.at[i] : 0.8 + i * 0.35)) / 0.6)); if (p <= 0) return; const tx = 900 + (i % 3) * 330, ty = 330 + Math.floor(i / 3) * 360 + (i >= 3 ? 0 : 0), x = lerp(cx + 40, tx + (i >= 3 ? 160 : 0), p), y = lerp(cy - 60, ty, p) - Math.sin(p * Math.PI) * 120;
    const vic = lab === 'VICTIMS', pulse = vic ? 1 + 0.06 * Math.sin(t * 6) : 1; if (vic && p > 0.9) glowSpot(ctx, x, y, 240, 'rgba(255,40,30,.35)');
    ctx.save(); ctx.translate(x, y); ctx.rotate((1 - p) * (i % 2 ? 0.6 : -0.6)); ctx.scale(pulse * (vic ? 1.25 : 1), pulse * (vic ? 1.25 : 1)); rr(ctx, -110, -96, 90, 34, 8); fillStroke(ctx, vic ? '#9a1c18' : '#c9a24a', INK, 4); rr(ctx, -110, -74, 220, 150, 10); fillStroke(ctx, vic ? RED : '#f0c060', INK, 5);
    T(ctx, lab, 0, 4, `${lab.length > 7 ? 34 : 40}px "Lilita One"`, vic ? '#fff' : INK); ctx.restore(); });
}

// ---------- chat log between a customer and the admin; msgs [{me:true|false, text, at}] ----------
export function chatLog(ctx, t, L, o = {}) {
  ctx.fillStyle = o.bg || '#1b1820'; ctx.fillRect(-400, -400, W + 800, H + 800); browser(ctx, 320, 60, 1280, 960, o.url || 'messages · besamafia…onion', { bg: '#efe9e0' });
  T(ctx, o.title || 'MESSAGES WITH: ADMIN', W / 2, 172, '44px "Lilita One"', '#5a3a3a'); ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(360, 205); ctx.lineTo(1560, 205); ctx.stroke();
  const msgs = (o.msgs || []).filter(m => L > m.at); const shown = msgs.slice(-6);
  shown.forEach((m, i) => { const p = easeOut(clamp((L - m.at) / 0.3)), y = 270 + i * 124 + (1 - p) * 30; ctx.save(); ctx.globalAlpha = p; ctx.font = '900 34px "Nunito"'; const w = Math.min(860, ctx.measureText(m.text).width + 70), x = m.me ? 1540 - w : 380;
    rr(ctx, x, y - 44, w, 88, 26); fillStroke(ctx, m.me ? '#3b6fb6' : (m.admin === 'red' ? '#8a1c1c' : '#ffffff'), INK, 3); T(ctx, m.text, x + w / 2, y, '900 34px "Nunito"', m.me || m.admin === 'red' ? '#fff' : INK);
    T(ctx, m.me ? (o.me || 'customer') : 'admin', m.me ? 1540 : 380, y + 60, '900 20px "Nunito"', '#8a8078', m.me ? 'right' : 'left'); ctx.restore(); });
}

// ---------- wiki article: a line is added from Romania, highlighted ----------
export function wikiPage(ctx, t, L, o = {}) {
  ctx.fillStyle = '#2a2f38'; ctx.fillRect(-400, -400, W + 800, H + 800); const x = 300, y = 80, w = 1320, h = 920;
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x + 16, y + 20, w, h); rr(ctx, x, y, w, h, 12); fillStroke(ctx, '#fbfbf8', INK, 5);
  rr(ctx, x, y, w, 64, 12); fillStroke(ctx, '#e8eaee', INK, 3); T(ctx, 'WIKI  ·  Article  ·  Edit  ·  History', x + 40, y + 33, '900 26px "Nunito"', '#5a6070', 'left');
  T(ctx, o.title || 'Dark web hitman sites', x + 60, y + 140, '60px "Lilita One"', INK, 'left'); ctx.fillStyle = '#c8ccd4'; ctx.fillRect(x + 60, y + 180, w - 120, 3);
  for (let i = 0; i < 9; i++) { const yy = y + 240 + i * 46 + (i > 3 ? 110 : 0); if (i === 4) continue; ctx.fillStyle = '#9aa0ab'; ctx.fillRect(x + 60, yy, (w - 120) * (0.6 + 0.4 * hash(i * 3)), 14); }
  T(ctx, o.line || 'Every hitman site is a scam.', x + 60, y + 440, '900 40px "Nunito"', INK, 'left');
  const p = clamp((L - (o.edit ?? 1)) / 0.9); if (p > 0) { const s = o.add || ' Except Besa Mafia.', n = Math.ceil(s.length * p); ctx.font = '900 40px "Nunito"'; const x0 = x + 60 + ctx.measureText(o.line || 'Every hitman site is a scam.').width;
    ctx.fillStyle = 'rgba(243,195,74,.6)'; ctx.fillRect(x0 + 6, y + 414, ctx.measureText(s.slice(0, n)).width + 6, 52); T(ctx, s.slice(0, n), x0, y + 440, '900 40px "Nunito"', '#8a1c1c', 'left');
    const q = easeOut(clamp((L - (o.edit ?? 1) - 0.9) / 0.4)); if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.translate(x + w - 300, y + 560); ctx.rotate(0.04); rr(ctx, -220, -60, 440, 120, 12); fillStroke(ctx, '#fff4d6', INK, 4); T(ctx, 'EDIT FROM:', 0, -22, '900 28px "Nunito"', '#6b625a'); T(ctx, o.from || 'ROMANIA', 0, 22, '50px "Lilita One"', RED); ctx.restore(); } }
}

// ---------- two bitcoin addresses side by side; they match ----------
export function addressMatch(ctx, t, L, o = {}) {
  ctx.fillStyle = '#20262f'; ctx.fillRect(-400, -400, W + 800, H + 800); const addr = o.addr || '1Dg5…dGD7…x9Qk';
  [[520, o.left || 'SENT BY "DOGDAYGOD"', '#3b6fb6'], [1400, o.right || 'DELETED BACKUP · HIS COMPUTER', '#8a5a2a']].forEach(([x, lab, col], i) => { const p = easeOut(clamp((L - 0.2 - i * (o.gap ?? 0.8)) / 0.4)); if (p <= 0) return;
    ctx.save(); ctx.globalAlpha = p; ctx.translate(x, 500 + (1 - p) * 40); rr(ctx, -380, -220, 760, 440, 16); fillStroke(ctx, PAPER, INK, 5); rr(ctx, -380, -220, 760, 80, 16); fillStroke(ctx, col, INK, 5); T(ctx, lab, 0, -180, `${lab.length > 22 ? 32 : 38}px "Lilita One"`, '#fff');
    btc(ctx, 0, -40, 60); rr(ctx, -330, 70, 660, 90, 10); fillStroke(ctx, '#fff', INK, 3); T(ctx, addr, 0, 116, 'bold 44px "Courier New"', INK); ctx.restore(); });
  const m = easeOut(clamp((L - (o.match ?? 2.2)) / 0.4)); if (m > 0) { ctx.strokeStyle = '#3fae5e'; ctx.lineWidth = 12; ctx.setLineDash([24, 14]); ctx.beginPath(); ctx.moveTo(850, 616); ctx.lineTo(lerp(850, 1070, m), 616); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.translate(960, 820); ctx.scale(0.7 + 0.3 * pop(m), 0.7 + 0.3 * pop(m)); rr(ctx, -230, -64, 460, 128, 16); fillStroke(ctx, '#3fae5e', INK, 5); T(ctx, 'SAME ADDRESS', 0, 4, '62px "Lilita One"', '#fff'); ctx.restore(); }
}

// ---------- police van (side) ----------
export function policeVan(ctx, x, y, t, o = {}) {
  const s = o.s || 1, f = o.face || 1; ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 8, 320, 22, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-300, -40); ctx.lineTo(-300, -280); ctx.lineTo(150, -280); ctx.lineTo(260, -160); ctx.lineTo(310, -140); ctx.lineTo(310, -40); ctx.closePath(); fillStroke(ctx, o.color || '#dfe6ee', INK, 5);
  ctx.fillStyle = o.stripe || '#1d4e89'; ctx.fillRect(-300, -130, 610, 36); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-300, -130, 610, 36);
  ctx.beginPath(); ctx.moveTo(160, -266); ctx.lineTo(248, -166); ctx.lineTo(160, -166); ctx.closePath(); fillStroke(ctx, '#9fc4dc', INK, 3); rr(ctx, -260, -250, 340, 90, 6); fillStroke(ctx, '#9fc4dc', INK, 3);
  ctx.save(); ctx.scale(f, 1); T(ctx, o.label || 'POLITIA', -20 * f, -112, '30px "Lilita One"', '#fff'); ctx.restore();
  const on = Math.floor(t * 6) % 2 === 0; rr(ctx, -40, -300, 80, 20, 6); fillStroke(ctx, '#2b2f36', INK, 3); ctx.fillStyle = on ? '#2a4cff' : '#0d1a55'; ctx.fillRect(-36, -297, 72, 14);
  [-190, 200].forEach(wx => { ctx.beginPath(); ctx.arc(wx, -34, 46, 0, 7); fillStroke(ctx, '#202228', INK, 4); ctx.beginPath(); ctx.arc(wx, -34, 20, 0, 7); fillStroke(ctx, '#9aa3ad', INK, 3); });
  ctx.restore(); glowSpot(ctx, x, y - 290 * s, 300 * s, on ? 'rgba(60,90,255,.3)' : 'rgba(60,90,255,.1)');
}

// ---------- apartment block at dawn (Romania raid) ----------
export function apartmentBlock(ctx, t, o = {}) {
  sky(ctx, '#3a4f7a', '#e8b58a');
  [[-300, 760, '#6a6f80'], [1500, 700, '#62677a']].forEach(([x, h, c]) => { rr(ctx, x, FLOOR - h, 620, h, 2); fillStroke(ctx, c, INK, 4); for (let r = 0; r < 9; r++) for (let q = 0; q < 6; q++) { ctx.fillStyle = hash(r * 7 + q + x) > 0.7 ? '#ffd88a' : '#39405a'; ctx.fillRect(x + 40 + q * 95, FLOOR - h + 40 + r * 80, 60, 46); } });
  const x = 420, w = 1060, h = 820; rr(ctx, x, FLOOR - h, w, h, 2); fillStroke(ctx, '#c9b9a0', INK, 5);
  for (let r = 0; r < 9; r++) for (let q = 0; q < 8; q++) { const wx = x + 50 + q * 125, wy = FLOOR - h + 50 + r * 86; rr(ctx, wx, wy, 80, 56, 3); fillStroke(ctx, hash(r * 11 + q) > 0.75 ? '#ffd88a' : '#4a5470', INK, 2); if (q % 2 === 0 && r % 3 === 1) { rr(ctx, wx - 10, wy + 56, 100, 16, 2); fillStroke(ctx, '#8a7a66', INK, 2); } }
  rr(ctx, x + w / 2 - 90, FLOOR - 200, 180, 200, 4); fillStroke(ctx, '#3a4150', INK, 4);
  ground(ctx, '#5a5a62'); ctx.fillStyle = '#44454d'; ctx.fillRect(-400, FLOOR + 140, W + 800, 300);
}

// ---------- one site, many names: cards flip through ----------
export function renamedSites(ctx, t, L, o = {}) {
  ctx.fillStyle = '#16121a'; ctx.fillRect(-400, -400, W + 800, H + 800); const names = o.names || ['BESA MAFIA', 'CAMORRA HITMAN', 'CRIME BAY', '#1 HITMAN MARKETPLACE'];
  names.forEach((n, i) => { const at = o.at ? o.at[i] : i * 0.9, p = easeOut(clamp((L - at) / 0.4)); if (p <= 0) return; const x = 330 + i * 420, y = 520 + (i % 2 ? 40 : -40);
    ctx.save(); ctx.translate(x, y + (1 - p) * 60); ctx.rotate((i % 2 ? 0.04 : -0.04)); ctx.globalAlpha = p; rr(ctx, -190, -250, 380, 500, 14); fillStroke(ctx, '#221a1e', INK, 5); rr(ctx, -190, -250, 380, 90, 14); fillStroke(ctx, '#5a1418', INK, 5);
    T(ctx, n, 0, -205, `${n.length > 14 ? 30 : 38}px "Lilita One"`, '#f2e6d0'); ctx.beginPath(); ctx.moveTo(-50, -120); ctx.lineTo(50, -120); ctx.lineTo(50, -50); ctx.quadraticCurveTo(0, 10, -50, -50); ctx.closePath(); fillStroke(ctx, '#8a1c1c', '#e8c46a', 4);
    for (let r = 0; r < 4; r++) { rr(ctx, -150, 40 + r * 50, 300, 36, 6); fillStroke(ctx, '#2e2428', '#4a3a42', 2); ctx.fillStyle = '#f2a13a'; ctx.fillRect(70, 52 + r * 50, 60, 12); ctx.fillStyle = '#cfc4b8'; ctx.fillRect(-135, 52 + r * 50, 120, 12); }
    if (i < names.length - 1 && L > (o.at ? o.at[i + 1] : (i + 1) * 0.9) + 0.3) { ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(ctx, -190, -250, 380, 500, 14); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-120, -140); ctx.lineTo(120, 140); ctx.moveTo(120, -140); ctx.lineTo(-120, 140); ctx.stroke(); }
    ctx.restore(); });
}
