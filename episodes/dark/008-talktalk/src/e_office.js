
// =====================================================================================================
// OFFICE: TalkTalk's network operations room + the glass-walled boardroom next door (London, Oct 2015)
// ops room x -6.5..5, z -9..6 (video wall on z = -9); boardroom x 5..12, z -7..2 (CEO desk, skyline)
// =====================================================================================================
const TT = { p: '#6a2a8a', m: '#c2188f', l: '#9b4fd0', d: '#3a1450' };
const fmtN = v => Math.round(v).toLocaleString('en-GB');
const skylineTex = canvasTex(2048, 1024, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b1650'); g.addColorStop(0.35, '#5a2a7a'); g.addColorStop(0.58, '#d0507a'); g.addColorStop(0.72, '#ff9a4a'); g.addColorStop(1, '#ffc26a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const sg = x.createRadialGradient(w * 0.62, h * 0.7, 10, w * 0.62, h * 0.7, 260); sg.addColorStop(0, 'rgba(255,240,190,1)'); sg.addColorStop(0.2, 'rgba(255,200,120,.7)'); sg.addColorStop(1, 'rgba(255,160,90,0)'); x.fillStyle = sg; x.fillRect(0, 0, w, h);
  const r = rng(301); x.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 60; i++) x.fillRect(r() * w, r() * h * 0.25, 2, 2);
  // cloud streaks
  for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(255,${150 + r() * 60},${150 + r() * 40},.28)`; x.beginPath(); x.ellipse(r() * w, h * (0.3 + r() * 0.28), 120 + r() * 220, 8 + r() * 10, 0, 0, 7); x.fill(); }
  const base = h * 0.86;
  const win = (x0, y0, bw, bh, dens, col = '#ffd36a') => { for (let yy = y0 + 10; yy < y0 + bh - 6; yy += 16) for (let xx = x0 + 6; xx < x0 + bw - 8; xx += 13) if (r() < dens) { x.fillStyle = r() < 0.15 ? '#ffffff' : col; x.fillRect(xx, yy, 6, 8); } };
  // far layer
  for (let u = 0; u < w;) { const bw = 40 + r() * 90, bh = 60 + r() * 160; x.fillStyle = '#6a3a7e'; x.fillRect(u, base - bh, bw, bh + 200); u += bw + 2; }
  // landmarks (far-mid)
  x.fillStyle = '#3d2458';
  x.beginPath(); x.moveTo(1300, base); x.lineTo(1388, base - 560); x.lineTo(1392, base - 610); x.lineTo(1396, base - 560); x.lineTo(1478, base); x.fill(); // the Shard
  x.strokeStyle = 'rgba(255,200,230,.35)'; x.lineWidth = 3; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(1300 + i * 11, base); x.lineTo(1388 + i * 1, base - 560 + i * 8); x.stroke(); }
  x.fillStyle = '#3d2458'; x.beginPath(); x.moveTo(520, base); x.bezierCurveTo(500, base - 230, 545, base - 330, 575, base - 340); x.bezierCurveTo(605, base - 330, 650, base - 230, 630, base); x.fill(); // the Gherkin
  x.strokeStyle = 'rgba(120,220,255,.35)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(512 + i * 14, base); x.quadraticCurveTo(560 + i * 4, base - 170, 575, base - 335); x.stroke(); }
  x.fillStyle = '#3d2458'; x.fillRect(260, base - 360, 34, 360); for (let i = 0; i < 6; i++) x.fillRect(250, base - 330 + i * 18, 54, 9); x.fillRect(273, base - 420, 8, 70); // BT tower
  x.beginPath(); x.moveTo(840, base); x.lineTo(820, base - 270); x.lineTo(960, base - 300); x.lineTo(950, base); x.fill(); // walkie-talkie
  x.beginPath(); x.arc(1110, base - 130, 85, Math.PI, 0); x.fill(); x.fillRect(1020, base - 130, 180, 130); x.fillRect(1100, base - 260, 20, 50); x.beginPath(); x.arc(1110, base - 210, 14, 0, 7); x.fill(); // St Paul's
  x.fillRect(1700, base - 300, 48, 300); x.beginPath(); x.moveTo(1690, base - 300); x.lineTo(1724, base - 380); x.lineTo(1758, base - 300); x.fill(); x.fillStyle = '#ffd36a'; x.beginPath(); x.arc(1724, base - 270, 14, 0, 7); x.fill(); // clock tower
  // near layer with lit windows
  for (let u = -20; u < w;) { const bw = 70 + r() * 140, bh = 90 + r() * 230; x.fillStyle = r() < 0.5 ? '#24193e' : '#2c1d48'; x.fillRect(u, base - bh + 140, bw, bh + 200); win(u, base - bh + 140, bw, bh, 0.35); if (r() < 0.3) { x.fillStyle = '#ff3b4a'; x.beginPath(); x.arc(u + bw / 2, base - bh + 134, 4, 0, 7); x.fill(); } u += bw + 6; }
  for (let i = 0; i < 4; i++) { const cx = 300 + i * 480; x.strokeStyle = '#24193e'; x.lineWidth = 8; x.beginPath(); x.moveTo(cx, h); x.lineTo(cx, base - 420); x.lineTo(cx + 260, base - 420); x.stroke(); x.fillStyle = '#ff3b4a'; x.fillRect(cx + 250, base - 426, 10, 10); } // cranes
});
const opsCarpet = canvasTex(256, 256, (x, w, h) => { const r = rng(311); x.fillStyle = '#3a4070'; x.fillRect(0, 0, w, h); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = (i + j) % 2 ? '#404678' : '#363c6a'; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
  for (let i = 0; i < 2200; i++) { x.fillStyle = r() < 0.25 ? 'rgba(170,90,220,.25)' : `rgba(${r() < 0.5 ? '0,0,0' : '170,180,220'},${r() * 0.12})`; x.fillRect(r() * w, r() * h, 2, 2); } }, true);
const opsWallTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#5a5f8e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#60669a' : '#565b88'; x.fillRect(i * 128, 0, 128, h); x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(i * 128 + 2, 0, 3, h); }
  x.fillStyle = '#6a2a8a'; x.fillRect(0, h - 150, w, 12); x.fillStyle = '#24283f'; x.fillRect(0, h - 138, w, 138); const r = rng(9); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.07})`; x.fillRect(r() * w, r() * h, 2, 2); } }, true);
const boardWallTex = canvasTex(512, 512, (x, w, h) => { const r = rng(313); for (let i = 0; i < 8; i++) { x.fillStyle = `hsl(28,${34 + r() * 8}%,${30 + r() * 5}%)`; x.fillRect(i * 64, 0, 64, h); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(i * 64, 0, 3, h); for (let k = 0; k < 6; k++) { x.strokeStyle = 'rgba(255,210,160,.08)'; x.lineWidth = 2; x.beginPath(); const xx = i * 64 + 8 + r() * 48; x.moveTo(xx, 0); x.lineTo(xx + (r() - 0.5) * 10, h); x.stroke(); } } }, true);

// ---------- screen drawing ----------
function ttBar(x, w, title, col = TT.p, right = 'WED 21 OCT 2015') { x.fillStyle = col; x.fillRect(0, 0, w, 86); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, 0, w, 8);
  x.fillStyle = '#ffffff'; x.font = '900 50px Poppins'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(title, 34, 46); x.font = '800 34px Poppins'; x.textAlign = 'right'; x.fillText(right, w - 34, 46); x.textBaseline = 'alphabetic'; }
const trafficVal = i => { const rr = rng(i * 7 + 3); return 0.3 + 0.07 * Math.sin(i * 0.23) + 0.05 * Math.sin(i * 0.71) + 0.06 * (rr() - 0.5); };
function drawGraph(x, gx, gy, gw, gh, t, spike, red, lw = 7) {
  x.fillStyle = '#0a0d1c'; x.fillRect(gx, gy, gw, gh); x.strokeStyle = 'rgba(120,140,220,.22)'; x.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(gx + i * gw / 8, gy); x.lineTo(gx + i * gw / 8, gy + gh); x.stroke(); } for (let j = 0; j <= 4; j++) { x.beginPath(); x.moveTo(gx, gy + j * gh / 4); x.lineTo(gx + gw, gy + j * gh / 4); x.stroke(); }
  const N = 90, off = Math.floor(t * 7), s0 = N - Math.floor(spike * N * 0.55); const pts = [];
  for (let j = 0; j < N; j++) { let v = trafficVal(j + off); if (spike > 0 && j > s0) v = Math.min(1.3, v + Math.pow((j - s0) / 6, 1.6) * 0.12 + 0.1 * Math.sin(j * 1.7 + t * 9) * clamp((j - s0) / 4)); pts.push([gx + j * gw / (N - 1), gy + gh - v * gh]); }
  x.save(); x.beginPath(); x.rect(gx, gy, gw, gh); x.clip();
  x.beginPath(); x.moveTo(gx, gy + gh); for (const p of pts) x.lineTo(p[0], p[1]); x.lineTo(gx + gw, gy + gh); x.closePath(); const fg = x.createLinearGradient(0, gy, 0, gy + gh); fg.addColorStop(0, red ? 'rgba(255,40,60,.75)' : 'rgba(60,240,140,.45)'); fg.addColorStop(1, red ? 'rgba(120,0,20,.2)' : 'rgba(20,80,60,.05)'); x.fillStyle = fg; x.fill();
  x.beginPath(); pts.forEach((p, j) => j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.lineWidth = lw; x.strokeStyle = red ? '#ff3b4a' : '#3ff07a'; x.lineJoin = 'round'; x.stroke(); x.restore();
  x.lineWidth = 4; x.strokeStyle = '#5a6290'; x.strokeRect(gx, gy, gw, gh); }
function pill(x, cx, cy, text, bg, fg = '#ffffff', size = 46) { x.font = `900 ${size}px Poppins`; const tw = x.measureText(text).width + size * 1.2; x.fillStyle = bg; x.beginPath(); x.roundRect(cx - tw / 2, cy - size * 0.75, tw, size * 1.5, size * 0.4); x.fill(); x.lineWidth = 5; x.strokeStyle = '#0e0b16'; x.stroke(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cx, cy + 3); x.textBaseline = 'alphabetic'; }
// big video wall, 1600 x 900. mode: normal | flood | fight | quiet | records | cost
function drawOpsWallBody(x, w, h, mode, t, k = 1, o = {}) {
  const red = mode === 'flood' || mode === 'fight', flash = Math.sin(t * 10) > 0;
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, red ? '#3a0812' : '#111632'); g.addColorStop(1, red ? '#1a0308' : '#080a1c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (mode === 'records') { ttBar(x, w, 'DATABASE: CUSTOMERS', '#2a2f4a', 'QUERY RUNNING');
    x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = '900 84px Poppins'; x.fillText('CUSTOMER RECORDS COPIED', w / 2, 230);
    const v = Math.floor(156959 * k); x.fillStyle = '#ff3b4a'; x.font = '900 300px Poppins'; x.shadowColor = '#ff3b4a'; x.shadowBlur = 40; x.fillText(fmtN(v), w / 2, 540); x.shadowBlur = 0;
    x.fillStyle = '#1f2440'; x.fillRect(160, 610, w - 320, 54); x.fillStyle = '#ff3b4a'; x.fillRect(160, 610, (w - 320) * k, 54); x.lineWidth = 5; x.strokeStyle = '#0e0b16'; x.strokeRect(160, 610, w - 320, 54);
    if (o.bank > 0) { x.fillStyle = '#ffcf3f'; x.font = '900 70px Poppins'; x.fillText('BANK ACCOUNTS  ' + fmtN(15656 * o.bank), w / 2, 780); }
    const r = rng(Math.floor(t * 12)); x.font = '700 26px monospace'; x.fillStyle = 'rgba(63,240,122,.6)'; x.textAlign = 'left'; for (let i = 0; i < 3; i++) x.fillText('SELECT name, address, phone FROM customers LIMIT ' + Math.floor(r() * 90000), 40, 860 - i * 1 + 0 * i); return; }
  if (mode === 'cost') { x.fillStyle = '#f6f2fa'; x.fillRect(0, 0, w, h); x.fillStyle = TT.p; x.fillRect(0, 0, w, 110); x.fillStyle = '#ffffff'; x.font = '900 64px Poppins'; x.textAlign = 'left'; x.fillText('TalkTalk', 40, 78); x.textAlign = 'right'; x.font = '800 40px Poppins'; x.fillText('ATTACK IMPACT', w - 40, 72);
    x.textAlign = 'center'; x.fillStyle = '#3a3050'; x.font = '900 70px Poppins'; x.fillText('COST', w / 2, 240); x.fillStyle = '#d7263d'; x.font = '900 210px Poppins'; x.fillText('£' + fmtN(60000000 * k), w / 2, 450);
    if (o.lost > 0) { x.fillStyle = '#3a3050'; x.font = '900 70px Poppins'; x.fillText('CUSTOMERS LOST', w / 2, 600); x.fillStyle = TT.p; x.font = '900 190px Poppins'; x.fillText(fmtN(101000 * o.lost), w / 2, 790); } return; }
  ttBar(x, w, red ? 'ALERT: TALKTALK.CO.UK' : 'WEBSITE TRAFFIC', red ? (flash ? '#d7263d' : '#8a1020') : TT.p, red ? 'LIVE' : 'WED 21 OCT 2015');
  if (mode === 'fight') { const rows = [['DDOS ATTACK DETECTED', '#ff3b4a'], ['BLOCKING ADDRESSES  ' + fmtN(1200 + t * 173 % 9000), '#ffcf3f'], ['WEBSITE: OFFLINE', '#ff3b4a'], ['MITIGATION ACTIVE', '#3ff07a']];
    drawGraph(x, 60, 130, 760, 420, t, 1, true, 6); x.textAlign = 'left';
    rows.forEach(([s, c], i) => { const y = 170 + i * 105; x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(860, y - 60, 690, 88); x.fillStyle = c; x.fillRect(860, y - 60, 14, 88); x.font = '900 44px Poppins'; x.fillStyle = i === 0 && !flash ? '#ff9aa4' : c; x.fillText(s, 894, y); });
    x.textAlign = 'center'; x.fillStyle = flash ? '#ff3b4a' : '#ffffff'; x.font = '900 150px Poppins'; x.fillText('WEBSITE DOWN', w / 2, 760); x.fillStyle = '#ffcf3f'; x.font = '900 56px Poppins'; x.fillText('TRAFFIC ×1000   ·   REQUESTS / SEC ' + fmtN(9800000 + Math.sin(t * 3) * 400000), w / 2, 860); return; }
  // normal / quiet / flood: the big traffic graph
  const spike = mode === 'flood' ? k : 0; drawGraph(x, 60, 130, w - 120, 520, t, spike, spike > 0.15 && red);
  x.textAlign = 'left'; x.fillStyle = '#9aa4d8'; x.font = '800 38px Poppins'; for (let j = 0; j < 4; j++) x.fillText(['20,000', '15,000', '10,000', '5,000'][j], 76, 180 + j * 130);
  if (red && spike > 0.15) { const s = 1 + 0.05 * Math.sin(t * 12); x.save(); x.translate(w / 2, 400); x.scale(s, s); x.fillStyle = flash ? '#d7263d' : '#ffffff'; x.beginPath(); x.roundRect(-560, -120, 1120, 240, 34); x.fill(); x.lineWidth = 12; x.strokeStyle = '#0e0b16'; x.stroke();
    x.fillStyle = flash ? '#ffffff' : '#d7263d'; x.font = '900 150px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('WEBSITE DOWN', 0, 8); x.textBaseline = 'alphabetic'; x.restore();
    pill(x, w / 2, 760, 'TRAFFIC ×' + fmtN(Math.min(1000, 1 + Math.pow(spike, 2) * 1400)), '#ffcf3f', '#14121a', 70); }
  else { const v = 11800 + Math.sin(t * 2) * 600 + Math.sin(t * 7) * 140; x.fillStyle = '#ffffff'; x.font = '900 70px Poppins'; x.textAlign = 'left'; x.fillText('REQUESTS / SEC  ' + fmtN(v), 70, 760); pill(x, w - 260, 740, 'ALL NORMAL', '#1f9a52', '#ffffff', 56);
    x.fillStyle = '#9aa4d8'; x.font = '800 36px Poppins'; x.fillText('CUSTOMERS ONLINE  ' + fmtN(4012000 + t * 37), 70, 850); }
}
function drawOpsWall(x, w, h, mode, t, k = 1, o = {}) { const red = mode === 'flood' || mode === 'fight';
  if (mode === 'cost') { drawOpsWallBody(x, w, h, mode, t, k, o); return; }
  x.fillStyle = red ? '#1a0308' : '#080a1c'; x.fillRect(0, 0, w, h); drawOpsWallBody(x, w, 900, mode, t, k, o);
  const ty = h - 120; x.fillStyle = red ? (Math.sin(t * 10) > 0 ? '#d7263d' : '#8a1020') : mode === 'records' ? '#2a2f4a' : TT.p; x.fillRect(0, ty, w, 120); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, ty, w, 8);
  const msg = red ? 'ALERT  ·  WEBSITE UNDER ATTACK  ·  ALL HANDS  ·  ' : mode === 'records' ? 'DATABASE BUSY  ·  LARGE QUERY RUNNING  ·  ' : 'TALKTALK NETWORK OPERATIONS  ·  ALL SYSTEMS NORMAL  ·  ';
  x.font = '900 64px Poppins'; x.fillStyle = '#ffffff'; x.textAlign = 'left'; x.textBaseline = 'middle'; const mw = x.measureText(msg).width, off = (t * 220) % mw; for (let u = -off; u < w; u += mw) x.fillText(msg, u, ty + 64); x.textBaseline = 'alphabetic'; }
// left wall panel: network map (cities joined by links). 800 x 900
const NET = [['LONDON', 560, 720], ['BIRMINGHAM', 420, 560], ['MANCHESTER', 380, 420], ['LEEDS', 480, 380], ['BRISTOL', 280, 690], ['NEWCASTLE', 470, 230], ['GLASGOW', 300, 140]];
const LINKS = [[0, 1], [1, 2], [2, 3], [1, 4], [0, 4], [3, 5], [5, 6], [2, 6], [0, 3]];
function drawNetMap(x, w, h, mode, t) { const red = mode === 'flood' || mode === 'fight', flash = Math.sin(t * 10) > 0; x.fillStyle = '#0c1024'; x.fillRect(0, 0, w, h); ttBar(x, w, 'NETWORK', red ? '#8a1020' : TT.p, red ? '!' : 'UK');
  x.fillStyle = '#1b2348'; x.beginPath(); [[330, 110], [420, 120], [470, 200], [520, 300], [560, 420], [640, 640], [660, 760], [470, 800], [230, 760], [300, 640], [340, 520], [300, 420], [260, 300], [290, 200]].forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); x.lineWidth = 4; x.strokeStyle = '#3a4680'; x.stroke();
  for (const [a, b] of LINKS) { const A = NET[a], Bn = NET[b]; x.strokeStyle = red && (a === 0 || b === 0) ? (flash ? '#ff3b4a' : '#7a1020') : '#3ff07a'; x.lineWidth = 7; x.beginPath(); x.moveTo(A[1], A[2]); x.lineTo(Bn[1], Bn[2]); x.stroke();
    const u = (t * 0.6 + a * 0.13) % 1; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(lerp(A[1], Bn[1], u), lerp(A[2], Bn[2], u), 6, 0, 7); x.fill(); }
  for (const [n, cx, cy] of NET) { const bad = red && n === 'LONDON'; x.fillStyle = bad ? '#ff3b4a' : '#3ff07a'; x.beginPath(); x.arc(cx, cy, bad ? 26 + 8 * Math.sin(t * 9) : 18, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = '#0e0b16'; x.stroke(); x.fillStyle = '#ffffff'; x.font = '800 30px Poppins'; x.textAlign = cx > 450 ? 'right' : 'left'; x.fillText(n, cx + (cx > 450 ? -34 : 34), cy + 10); } }
// right wall panel: web server tiles. 800 x 900
function drawServers(x, w, h, mode, t) { const red = mode === 'flood' || mode === 'fight', flash = Math.sin(t * 10) > 0; x.fillStyle = '#0c1024'; x.fillRect(0, 0, w, h); ttBar(x, w, 'WEB SERVERS', red ? '#8a1020' : TT.p, red ? 'DOWN' : 'OK');
  for (let i = 0; i < 12; i++) { const cx = 40 + (i % 3) * 250, cy = 120 + Math.floor(i / 3) * 190, bad = red && (i * 7 + Math.floor(t * 3)) % 5 !== 0; x.fillStyle = bad ? (flash && i % 2 ? '#ff3b4a' : '#a0101e') : '#1f9a52'; x.beginPath(); x.roundRect(cx, cy, 220, 160, 18); x.fill(); x.lineWidth = 5; x.strokeStyle = '#0e0b16'; x.stroke();
    x.fillStyle = '#ffffff'; x.font = '900 40px Poppins'; x.textAlign = 'center'; x.fillText('WEB-' + String(i + 1).padStart(2, '0'), cx + 110, cy + 70); x.font = '800 30px Poppins'; x.fillText(bad ? 'OFFLINE' : Math.floor(40 + 30 * Math.sin(t + i)) + '% LOAD', cx + 110, cy + 120); } }
// desk monitors, 512 x 320. kind 0 terminal, 1 graph, 2 tickets; red modes turn them into alerts
function drawDeskMon(x, w, h, kind, mode, t) { const red = mode === 'flood' || mode === 'fight', flash = Math.sin(t * 10 + kind) > 0; x.fillStyle = '#0b0f1e'; x.fillRect(0, 0, w, h);
  x.fillStyle = red ? (flash ? '#d7263d' : '#8a1020') : TT.p; x.fillRect(0, 0, w, 50); x.fillStyle = '#ffffff'; x.font = '900 30px Poppins'; x.textAlign = 'left'; x.fillText(red ? 'ALERT' : ['TERMINAL', 'TRAFFIC', 'TICKETS'][kind], 16, 36);
  if (red && kind !== 0) { x.textAlign = 'center'; x.fillStyle = flash ? '#ff3b4a' : '#ffffff'; x.font = '900 64px Poppins'; x.fillText('SITE DOWN', w / 2, 160); x.fillStyle = '#ffcf3f'; x.font = '900 40px Poppins'; x.fillText('TRAFFIC ×1000', w / 2, 240); return; }
  if (kind === 0) { const n = Math.floor(t * 8); x.font = '700 22px monospace'; for (let i = 0; i < 10; i++) { const rr = rng(kind * 999 + n + i); let s = ''; const L = 8 + Math.floor(rr() * 24); for (let j = 0; j < L; j++) s += 'abcdefghijklmnopqrstuvwxyz0123456789./-:'[Math.floor(rr() * 41)]; x.fillStyle = red && rr() < 0.4 ? '#ff3b4a' : rr() < 0.15 ? '#ffcf3f' : '#3ff07a'; x.fillText('$ ' + s, 14, 80 + i * 24); } return; }
  if (kind === 1) { drawGraph(x, 14, 64, w - 28, h - 80, t + 3, 0, false, 4); return; }
  x.font = '800 26px Poppins'; for (let i = 0; i < 5; i++) { const y = 70 + i * 50; x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(12, y, w - 24, 42); x.fillStyle = ['#3ff07a', '#ffcf3f', '#3ff07a', '#5fd0ff', '#3ff07a'][i]; x.fillRect(12, y, 10, 42); x.fillStyle = '#e8ecff'; x.fillText(['BROADBAND FAULT  #' + (40121 + i), 'ROUTER RESET', 'TV BOX OFFLINE', 'NEW LINE ORDER', 'SPEED CHECK'][i], 34, y + 31); } }
// the unattended security monitor (beat 4)
function drawSecLog(x, w, h, rows, t) { x.fillStyle = '#0b0f1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2f4a'; x.fillRect(0, 0, w, 50); x.fillStyle = '#ffffff'; x.font = '900 30px Poppins'; x.textAlign = 'left'; x.fillText('SECURITY LOG', 16, 36); x.textAlign = 'right'; x.fillStyle = '#ffcf3f'; x.fillText('UNREAD ' + rows, w - 16, 36);
  const L = ['SUSPICIOUS QUERY - 17 JUL', 'SUSPICIOUS QUERY - 3 SEP']; x.textAlign = 'left';
  for (let i = 0; i < 2; i++) { const y = 74 + i * 104; if (i >= rows) { x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(12, y, w - 24, 88); continue; } const on = Math.sin(t * 6 + i) > -0.3; x.fillStyle = on ? 'rgba(215,38,61,.95)' : 'rgba(120,16,30,.9)'; x.fillRect(12, y, w - 24, 88);
    x.fillStyle = '#ffcf3f'; x.beginPath(); x.moveTo(42, y + 18); x.lineTo(64, y + 66); x.lineTo(20, y + 66); x.closePath(); x.fill(); x.fillStyle = '#14121a'; x.font = '900 36px Poppins'; x.textAlign = 'center'; x.fillText('!', 42, y + 62); x.textAlign = 'left';
    x.fillStyle = '#ffffff'; x.font = '900 31px Poppins'; x.fillText(L[i], 78, y + 56); }
  x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '700 22px monospace'; x.fillText('status: NOT REVIEWED', 16, h - 22); }
// CEO laptop, 640 x 420. stage: 0 inbox, 1 new mail, 2 the email open
function drawLaptop(x, w, h, stage, t, k = 1) { x.fillStyle = '#f4f6fb'; x.fillRect(0, 0, w, h); x.fillStyle = TT.p; x.fillRect(0, 0, w, 56); x.fillStyle = '#ffffff'; x.font = '900 30px Poppins'; x.textAlign = 'left'; x.fillText('Inbox', 20, 38); x.textAlign = 'right'; x.font = '800 22px Poppins'; x.fillText('D. Harding', w - 20, 36);
  if (stage < 2) { const items = [['Board pack: Q3', 'Finance'], ['Re: broadband launch', 'Marketing'], ['Press call 4pm', 'Comms'], ['Network update', 'Ops']]; x.textAlign = 'left';
    items.forEach(([s, f], i) => { const y = 72 + (i + (stage ? 1 : 0)) * 66; x.fillStyle = i % 2 ? '#e8ebf4' : '#ffffff'; x.fillRect(0, y, w, 64); x.fillStyle = '#14121a'; x.font = '800 26px Poppins'; x.fillText(s, 24, y + 30); x.fillStyle = '#7a7f90'; x.font = '600 20px Poppins'; x.fillText(f, 24, y + 54); });
    if (stage) { const s = 1 + 0.04 * Math.sin(t * 12); x.save(); x.translate(w / 2, 104); x.scale(s, s); x.fillStyle = '#d7263d'; x.fillRect(-w / 2, -34, w, 66); x.fillStyle = '#ffffff'; x.font = '900 32px Poppins'; x.textAlign = 'left'; x.fillText('✉  NEW: PAY UP', -w / 2 + 22, 10); x.restore(); } return; }
  x.textAlign = 'left'; x.fillStyle = '#7a7f90'; x.font = '700 22px Poppins'; x.fillText('From: unknown sender', 24, 92); x.fillText('Subject:', 24, 128);
  x.fillStyle = '#d7263d'; x.font = '900 70px Poppins'; x.fillText('PAY UP', 24, 200); x.fillStyle = '#14121a'; x.font = '900 36px Poppins';
  const lines = ['Pay in Bitcoin', 'or we dump your', "customers' data."]; const n = Math.ceil(lines.join('').length * k); let c = 0;
  lines.forEach((l, i) => { const s = l.slice(0, Math.max(0, n - c)); c += l.length; x.fillText(s, 24, 262 + i * 46); });
  x.fillStyle = '#f7931a'; x.beginPath(); x.arc(w - 80, 140, 46, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.font = '900 60px Poppins'; x.textAlign = 'center'; x.fillText('₿', w - 80, 162); }
// boardroom TV, 1024 x 576. mode: results | email | cost
function drawBoardTV(x, w, h, mode, t, k = 1, o = {}) {
  if (mode === 'email') { x.fillStyle = '#1a0a14'; x.fillRect(0, 0, w, h); x.fillStyle = '#d7263d'; x.fillRect(0, 0, w, 80); x.fillStyle = '#ffffff'; x.font = '900 44px Poppins'; x.textAlign = 'left'; x.fillText('✉  NEW EMAIL', 30, 56);
    x.fillStyle = '#d7263d'; x.font = '900 140px Poppins'; x.textAlign = 'center'; x.fillText('PAY UP', w / 2, 250); x.fillStyle = '#ffffff'; x.font = '900 52px Poppins'; x.fillText('Pay in Bitcoin or we dump', w / 2, 360); x.fillText("your customers' data.", w / 2, 430);
    x.fillStyle = '#f7931a'; x.beginPath(); x.arc(w / 2, 510, 40, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '900 52px Poppins'; x.fillText('₿', w / 2, 528); return; }
  if (mode === 'cost') { x.save(); x.scale(w / 1600, h / 900); drawOpsWallBody(x, 1600, 900, 'cost', t, k, o); x.restore(); return; }
  x.fillStyle = '#f6f2fa'; x.fillRect(0, 0, w, h); x.fillStyle = TT.p; x.fillRect(0, 0, w, 84); x.fillStyle = '#ffffff'; x.font = '900 48px Poppins'; x.textAlign = 'left'; x.fillText('TalkTalk', 30, 60); x.textAlign = 'right'; x.font = '800 32px Poppins'; x.fillText('Q3 RESULTS', w - 30, 56);
  const vals = [0.45, 0.55, 0.5, 0.68, 0.74, 0.82]; vals.forEach((v, i) => { const bx = 90 + i * 150, bh = v * 360; x.fillStyle = i === 5 ? TT.m : TT.l; x.fillRect(bx, 520 - bh, 100, bh); x.lineWidth = 5; x.strokeStyle = '#0e0b16'; x.strokeRect(bx, 520 - bh, 100, bh); });
  x.fillStyle = '#1f9a52'; x.font = '900 60px Poppins'; x.textAlign = 'left'; x.fillText('▲ 4 MILLION', 110, 150); x.fillStyle = '#3a3050'; x.font = '800 30px Poppins'; x.fillText('CUSTOMERS', 120, 190); }

// ---------- build ----------
const OFF = {}; // runtime refs
{ const G = OFFICE, x0 = -6.5, x1 = 5, z0 = -9, z1 = 6, h = 4.4;
  const wallM = toon('#ffffff', { map: opsWallTex });
  const shO = shell(G, { x0, x1, z0, z1, h, wall: wallM, floor: toon('#ffffff', { map: opsCarpet }), ceil: '#4a4c72', skip: ['left', 'right'] }); shO.floor.material.map.repeat.set(6, 7);
  shO.back.material = toon('#2a2e58');
  // lights
  G.add(new THREE.HemisphereLight('#dcd8ff', '#3a2a50', 1.3));
  const key = new THREE.DirectionalLight('#fff0dc', 1.5); key.position.set(5, 11, 7); key.target.position.set(1, 0, -3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 34 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; G.add(key, key.target);
  OFF.wallL = new THREE.PointLight('#5fa0ff', 9, 11, 1.4); OFF.wallL.position.set(0, 2.4, -7.2); G.add(OFF.wallL);
  const fill = new THREE.PointLight('#ff7ad0', 3, 9, 1.5); fill.position.set(-5, 3, -1); G.add(fill);
  const back = new THREE.PointLight('#fff2dc', 7, 12, 1.4); back.position.set(0, 3.6, 2.5); const mid = new THREE.PointLight('#e8e0ff', 6, 10, 1.4); mid.position.set(-1, 3.6, -3.5); G.add(mid); G.add(back);
  // ceiling: light panels, cable trays, ducts
  for (let i = -2; i <= 1; i++) for (let j = 0; j < 5; j++) { const lx = i * 2.6 + 1.0, lz = -7.5 + j * 2.8; mesh(rbox(1.3, 0.06, 0.65, 0.01), '#cfd6e6', lx, h - 0.03, lz, G, 2); mesh(new THREE.PlaneGeometry(1.2, 0.56), basic('#f4f8ff'), lx, h - 0.065, lz, G, 0).rotation.x = Math.PI / 2; }
  for (const tx of [-4.2, 3.6]) { mesh(rbox(0.5, 0.1, 14.5, 0.01), '#4a4f63', tx, h - 0.45, -1.5, G, 3); for (let k = 0; k < 8; k++) mesh(cyl(0.012, 0.012, 0.42, 4), '#2a2a30', tx, h - 0.22, -8 + k * 2, G, 0); for (let k = 0; k < 5; k++) mesh(cyl(0.035, 0.035, 14.2, 8).rotateX(Math.PI / 2), ['#ffcf3f', '#2f6fe0', TT.m, '#3ff07a', '#ff6a3a'][k], tx - 0.18 + k * 0.09, h - 0.36, -1.5, G, 0); }
  // ---- the video wall ----
  const wz = z0 + 0.02;
  mesh(rbox(11.4, 3.9, 0.3, 0.04), '#14121a', -0.75, 2.2, wz + 0.1, G, 5); // frame
  mesh(rbox(11.6, 0.14, 0.5, 0.03), TT.p, -0.75, 0.2, wz + 0.25, G, 3);
  const wallTC = textCanvas(1600, 1080, drawOpsWall); OFF.wall = wallTC; { const p = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.1), basic('#ffffff', { map: wallTC.t })); p.position.set(-0.75, 2.2, wz + 0.27); p.userData.noOutline = true; G.add(p); OFF.wallP = p; }
  const netTC = textCanvas(800, 900, drawNetMap); OFF.net = netTC; { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.92), basic('#ffffff', { map: netTC.t })); p.position.set(-5.0, 2.2, wz + 0.27); p.userData.noOutline = true; G.add(p); }
  const srvTC = textCanvas(800, 900, drawServers); OFF.srv = srvTC; { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.92), basic('#ffffff', { map: srvTC.t })); p.position.set(3.5, 2.2, wz + 0.27); p.userData.noOutline = true; G.add(p); }
  for (const bx of [-3.43, 1.93]) mesh(rbox(0.1, 3.4, 0.08, 0.01), '#2a2836', bx, 2.2, wz + 0.29, G, 2);
  // status lamps along the bottom + clocks
  OFF.lamps = []; for (let i = 0; i < 14; i++) { const l = mesh(cyl(0.07, 0.07, 0.06, 12).rotateX(Math.PI / 2), basic('#3ff07a'), -6 + i * 0.8 + 0.4, 0.42, wz + 0.4, G, 1.5); OFF.lamps.push(l); }
  const clockTC = textCanvas(900, 140, (x, w, hh, t) => { x.fillStyle = '#0a0a14'; x.fillRect(0, 0, w, hh); const cs = [['LONDON', 0], ['NEW YORK', -5], ['MUMBAI', 4.5]]; cs.forEach(([n, o], i) => { const tt = (14.5 + o + t / 60 + 24) % 24, hh2 = Math.floor(tt), mm = Math.floor((tt % 1) * 60); x.fillStyle = '#ff3b4a'; x.font = '900 64px monospace'; x.textAlign = 'center'; x.fillText(String(hh2).padStart(2, '0') + ':' + String(mm).padStart(2, '0'), 150 + i * 300, 80); x.fillStyle = '#c8cce0'; x.font = '800 26px Poppins'; x.fillText(n, 150 + i * 300, 124); }); });
  OFF.clock = clockTC; clockTC.update(0); { mesh(rbox(3.1, 0.52, 0.08, 0.02), '#14121a', -0.75, 4.05, wz + 0.05, G, 3); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 0.46), basic('#ffffff', { map: clockTC.t })); p.position.set(-0.75, 4.05, wz + 0.1); p.userData.noOutline = true; G.add(p); }
  // TalkTalk wordmark signs
  for (const [sx, txt] of [[-4.6, 'TalkTalk'], [3.1, 'NETWORK OPS']]) { const tc = textCanvas(800, 160, (x, w, hh) => { x.fillStyle = TT.p; x.beginPath(); x.roundRect(4, 4, w - 8, hh - 8, 26); x.fill(); x.lineWidth = 8; x.strokeStyle = '#0e0b16'; x.stroke(); x.fillStyle = '#ffffff'; x.font = `900 ${txt.length > 8 ? 78 : 104}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, hh / 2 + 6); }); tc.update();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.48), basic('#ffffff', { map: tc.t, transparent: true })); p.position.set(sx, 4.05, wz + 0.06); p.userData.noOutline = true; G.add(p); glow(G, sx, 4.05, wz + 0.4, TT.m, 3.2, 0.3); }
  OFF.wallGlow = glow(G, -0.75, 2.2, wz + 1.2, '#5fa0ff', 9, 0.16);
  // ---- left wall: floor-to-ceiling windows on the London skyline ----
  { mesh(rbox(0.25, 0.85, 15, 0.02), '#2a2e48', x0, 0.42, -1.5, G, 3); mesh(rbox(0.3, 0.06, 15, 0.01), TT.p, x0 + 0.05, 0.86, -1.5, G, 2); mesh(rbox(0.25, 0.7, 15, 0.02), '#2a2e48', x0, h - 0.35, -1.5, G, 3);
    for (let k = 0; k <= 9; k++) mesh(rbox(0.16, h, 0.12, 0.01), '#1d2034', x0, h / 2, z0 + k * 1.66, G, 3);
    mesh(rbox(0.1, 0.06, 15, 0.01), '#1d2034', x0, 2.3, -1.5, G, 2);
    const sk = new THREE.Mesh(new THREE.PlaneGeometry(42, 21), basic('#ffffff', { map: skylineTex, fog: false })); sk.position.set(x0 - 9, 3.6, -1.5); sk.rotation.y = Math.PI / 2; sk.userData.noOutline = true; G.add(sk);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(15, h), basic('#a8c8ff', { transparent: true, opacity: 0.08, depthWrite: false })); gl.position.set(x0 + 0.02, h / 2, -1.5); gl.rotation.y = Math.PI / 2; gl.userData.noOutline = true; G.add(gl);
    const sun = new THREE.PointLight('#ff9a5a', 4, 9, 1.3); sun.position.set(x0 + 0.8, 1.6, -3); G.add(sun); }
  // right wall: solid ends either side of the boardroom glass
  for (const [za, zb] of [[z0, -7], [2, z1]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(zb - za, h), wallM.clone()); p.material.map = opsWallTex.clone(); p.material.map.needsUpdate = true; p.material.map.repeat.set((zb - za) / 2, h / 2); p.rotation.y = -Math.PI / 2; p.position.set(x1, h / 2, (za + zb) / 2); p.userData.noHull = true; G.add(p); }
  // ---- glass partition into the boardroom (x = 5, z -7..2) ----
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(9, h - 0.3), basic('#bcd8ff', { transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); gl.position.set(x1, (h - 0.3) / 2, -2.5); gl.rotation.y = Math.PI / 2; gl.userData.noOutline = true; G.add(gl);
    for (const pz of [-7, -4.5, -2, 0.4, 2]) mesh(rbox(0.1, h, 0.1, 0.01), '#2a2836', x1, h / 2, pz, G, 3); mesh(rbox(0.12, 0.1, 9, 0.01), '#2a2836', x1, h - 0.3, -2.5, G, 3); mesh(rbox(0.12, 0.06, 9, 0.01), '#2a2836', x1, 0.03, -2.5, G, 2);
    const band = textCanvas(2048, 64, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 0, w, hh); x.fillStyle = TT.p; x.font = '900 46px Poppins'; x.textBaseline = 'middle'; for (let u = 20; u < w; u += 300) x.fillText('TalkTalk', u, hh / 2 + 3); }); band.update();
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.16), basic('#ffffff', { map: band.t, transparent: true, depthWrite: false })); b.position.set(x1 + s * 0.012, 0.95, -2.5); b.rotation.y = s * Math.PI / 2; b.userData.noOutline = true; G.add(b); } }
  // ---- desk rows (three rows of three stations facing the wall) ----
  const deskTC = [0, 1, 2].map(k => textCanvas(512, 320, (x, w, hh, mode, t) => drawDeskMon(x, w, hh, k, mode, t))); OFF.desk = deskTC;
  OFF.sec = textCanvas(512, 320, drawSecLog); OFF.sec.update(0, 0);
  OFF.phones = []; OFF.chairs = [];
  const chair = (cx, cz, col = TT.p) => { const c = new THREE.Group(); c.position.set(cx, 0, cz); G.add(c); for (let a = 0; a < 5; a++) { const an = a / 5 * Math.PI * 2; mesh(rbox(0.32, 0.04, 0.05, 0.01), '#1d1a26', Math.cos(an) * 0.15, 0.06, Math.sin(an) * 0.15, c, 1.5).rotation.y = -an; }
    mesh(cyl(0.03, 0.03, 0.4, 8), '#8a8f9e', 0, 0.28, 0, c, 1.5); mesh(rbox(0.5, 0.08, 0.48, 0.03), col, 0, 0.5, 0, c, 3); mesh(rbox(0.48, 0.6, 0.07, 0.03), col, 0, 0.88, -0.24, c, 3); mesh(rbox(0.05, 0.05, 0.3, 0.01), '#1d1a26', -0.26, 0.66, -0.02, c, 1.5); mesh(rbox(0.05, 0.05, 0.3, 0.01), '#1d1a26', 0.26, 0.66, -0.02, c, 1.5); return c; };
  function station(dx, dz, idx, hero = false) { const d = new THREE.Group(); d.position.set(dx, 0, dz); G.add(d);
    mesh(rbox(1.7, 0.06, 0.85, 0.02), '#e9e6ee', 0, 0.75, 0, d, 4); mesh(rbox(1.72, 0.025, 0.87, 0.01), TT.p, 0, 0.715, 0, d, 2);
    mesh(rbox(1.66, 0.55, 0.04, 0.01), '#3a3f62', 0, 0.42, 0.38, d, 3); for (const s of [-1, 1]) mesh(rbox(0.05, 0.72, 0.8, 0.01), '#3a3f62', s * 0.82, 0.36, 0, d, 3);
    mesh(rbox(0.38, 0.6, 0.7, 0.02), '#4a4f73', 0.6, 0.31, 0, d, 3); for (let k = 0; k < 3; k++) mesh(rbox(0.2, 0.025, 0.02, 0.005), '#c9ccd6', 0.6, 0.18 + k * 0.18, 0.36, d, 1);
    const mons = []; for (const [mx, ry] of [[-0.6, 0.1], [0.0, -0.1]]) { const m = new THREE.Group(); m.position.set(mx, 0.78, 0.08); m.rotation.y = ry; d.add(m); mesh(rbox(0.24, 0.02, 0.16, 0.01), '#1d1a26', 0, 0.01, 0, m, 1.5); mesh(rbox(0.05, 0.22, 0.04, 0.01), '#1d1a26', 0, 0.12, -0.02, m, 1.5);
      mesh(rbox(0.6, 0.39, 0.035, 0.012), '#16141c', 0, 0.42, 0, m, 3); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.35), basic('#ffffff')); sc.position.set(0, 0.42, 0.019); sc.userData.noOutline = true; m.add(sc); mons.push(sc); }
    mons[0].material.map = hero ? OFF.sec.t : deskTC[idx % 3].t; mons[1].material.map = deskTC[(idx + 1) % 3].t;
    mesh(rbox(0.46, 0.02, 0.15, 0.005), '#2a2a30', 0.35, 0.79, 0.27, d, 1.5); mesh(rbox(0.07, 0.02, 0.1, 0.01), '#2a2a30', 0.68, 0.79, 0.27, d, 1.2);
    mesh(cyl(0.045, 0.04, 0.1, 12), ['#ffffff', '#d7263d', TT.l, '#ffcf3f'][idx % 4], -0.25, 0.83, 0.3, d, 1.5);
    for (let k = 0; k < 3; k++) mesh(rbox(0.22, 0.004, 0.3), '#f4efe4', -0.7, 0.785 + k * 0.007, 0.2, d, 0).rotation.y = k * 0.2;
    const ph = new THREE.Group(); ph.position.set(0.62, 0.78, -0.18); d.add(ph); mesh(rbox(0.2, 0.06, 0.18, 0.02), '#1d1a26', 0, 0.03, 0, ph, 1.5); const hs = mesh(rbox(0.2, 0.04, 0.05, 0.015), '#2a2836', 0, 0.08, -0.05, ph, 1.5); const pg = glow(ph, 0, 0.12, 0, '#ff3b4a', 0.5, 0); OFF.phones.push({ g: ph, hs, pg });
    if (idx % 2 === 0) { mesh(cyl(0.08, 0.06, 0.12, 10), '#c8643a', -0.72, 0.84, -0.25, d, 1.5); for (let k = 0; k < 5; k++) mesh(sph(0.06, 8), '#2f8a3a', -0.72 + Math.sin(k * 1.3) * 0.05, 0.94 + k * 0.02, -0.25 + Math.cos(k * 1.3) * 0.05, d, 1.2); }
    const ch = chair(dx + 0.5, dz + 0.72); OFF.chairs.push(ch); return { d, mons, ch }; }
  OFF.st = []; let n = 0;
  for (const z of [-5.6, -3.0, -0.4]) for (const x of [-3.0, -1.0, 1.0]) { OFF.st.push(station(x + (z === -3 ? 0.0 : 0), z, n, n === 3)); n++; }
  // the hero station (row 2, left) is n=3 at (-3, -3)
  // side furniture: water cooler, plants, printer, whiteboard, pillars
  mesh(rbox(0.35, 1.0, 0.35), '#e8eef8', x0 + 0.5, 0.5, 3.3, G, 3.5); mesh(cyl(0.16, 0.16, 0.45, 14), toon('#7fc8ff', { transparent: true, opacity: 0.8 }), x0 + 0.5, 1.24, 3.3, G, 3);
  for (const [px, pz] of [[x0 + 0.5, -7.8], [x1 - 0.5, -7.8], [x0 + 0.5, 1.8]]) { mesh(cyl(0.28, 0.22, 0.5, 14), '#2a2e48', px, 0.25, pz, G, 3); for (let k = 0; k < 9; k++) { const a = k * 0.7; const lf = mesh(new THREE.ConeGeometry(0.09, 0.8, 6), '#2f9a4a', px + Math.sin(a) * 0.12, 0.85 + (k % 3) * 0.12, pz + Math.cos(a) * 0.12, G, 2); lf.rotation.set(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5); } }
  mesh(rbox(0.9, 1.0, 0.6, 0.03), '#d8dbe6', x1 - 0.6, 0.5, 4.5, G, 4); mesh(rbox(0.7, 0.06, 0.4, 0.01), '#2a2a30', x1 - 0.6, 1.03, 4.5, G, 2);
  for (const px of [-4.6, 2.8]) { mesh(rbox(0.6, h, 0.6, 0.02), '#3a3f62', px, h / 2, 2.4, G, 4); mesh(rbox(0.64, 0.1, 0.64, 0.01), TT.p, px, 1.0, 2.4, G, 2); }
  // ---- boardroom (x 5..12, z -7..2) ----
  const bx0 = x1, bx1 = 12, bz0 = -7, bz1 = 2;
  const bwM = toon('#ffffff', { map: boardWallTex });
  const shB = shell(G, { x0: bx0, x1: bx1, z0: bz0, z1: bz1, h, wall: bwM, floor: toon('#ffffff', { map: plankTex }), ceil: '#2a2030', skip: ['left', 'back'] }); shB.floor.material.map.repeat.set(4, 5);
  const warm = new THREE.PointLight('#ffd8a0', 7, 9, 1.4); warm.position.set(8.5, 3.4, -2.5); G.add(warm); OFF.warm = warm;
  for (const px of [7.4, 9.4]) { mesh(cyl(0.01, 0.01, 1.0, 4), '#14121a', px, h - 0.5, -3.2, G, 0); mesh(cyl(0.12, 0.42, 0.3, 18, 1, true), '#c9a43a', px, h - 1.1, -3.2, G, 3); glow(G, px, h - 1.25, -3.2, '#ffd890', 1.4, 0.55); }
  // back wall: TV on a wood panel (left), floor-to-ceiling windows (right)
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, h), bwM); p.position.set(bx0 + 1.3, h / 2, bz0); p.userData.noHull = true; G.add(p);
    for (let k = 0; k <= 4; k++) mesh(rbox(0.12, h, 0.14, 0.01), '#1d1a26', 7.6 + k * 1.1, h / 2, bz0, G, 3); mesh(rbox(4.5, 0.6, 0.16, 0.01), '#1d1a26', 9.8, 0.3, bz0, G, 3); mesh(rbox(4.5, 0.4, 0.16, 0.01), '#1d1a26', 9.8, h - 0.2, bz0, G, 3);
    const sk = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), basic('#ffffff', { map: skylineTex, fog: false })); sk.position.set(9, 3.4, bz0 - 12); sk.userData.noOutline = true; G.add(sk);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.5, h), basic('#a8c8ff', { transparent: true, opacity: 0.07, depthWrite: false })); gl.position.set(9.8, h / 2, bz0 + 0.01); gl.userData.noOutline = true; G.add(gl);
    const tvTC = textCanvas(1024, 576, drawBoardTV); OFF.tv = tvTC; tvTC.update('results', 0);
    mesh(rbox(2.3, 1.36, 0.08, 0.02), '#14121a', 6.3, 2.0, bz0 + 0.06, G, 4); const tp = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.24), basic('#ffffff', { map: tvTC.t })); tp.position.set(6.3, 2.0, bz0 + 0.105); tp.userData.noOutline = true; G.add(tp); OFF.tvGlow = glow(G, 6.3, 2.0, bz0 + 0.5, '#ffffff', 3.2, 0.12);
    mesh(rbox(2.3, 0.4, 0.45, 0.02), '#3a2418', 6.3, 0.2, bz0 + 0.25, G, 3); }
  // wordmark on the right wall
  { const tc = textCanvas(900, 220, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.fillStyle = '#ffffff'; x.font = '900 170px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = TT.m; x.shadowBlur = 30; x.fillText('TalkTalk', w / 2, hh / 2 + 8); x.shadowBlur = 0; x.lineWidth = 6; x.strokeStyle = TT.p; x.strokeText('TalkTalk', w / 2, hh / 2 + 8); }); tc.update();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.68), basic('#ffffff', { map: tc.t, transparent: true })); p.position.set(bx1 - 0.03, 2.9, -2.2); p.rotation.y = -Math.PI / 2; p.userData.noOutline = true; G.add(p); glow(G, bx1 - 0.4, 2.9, -2.2, TT.m, 3.5, 0.3); }
  // CEO desk
  { const d = new THREE.Group(); d.position.set(8.4, 0, -3.5); G.add(d); OFF.ceoDesk = d;
    mesh(rbox(2.2, 0.08, 1.0, 0.03), '#5a3420', 0, 0.76, 0, d, 4.5); mesh(rbox(2.1, 0.68, 0.06, 0.01), '#3a2418', 0, 0.38, 0.44, d, 3.5); for (const s of [-1, 1]) mesh(rbox(0.08, 0.72, 0.9, 0.01), '#3a2418', s * 1.02, 0.36, 0, d, 3.5);
    mesh(rbox(2.24, 0.03, 1.04, 0.01), '#c9a43a', 0, 0.725, 0, d, 2);
    // laptop: screen faces +z
    const lap = new THREE.Group(); lap.position.set(-0.6, 0.8, 0.0); lap.rotation.y = 0.1; d.add(lap); mesh(rbox(0.76, 0.02, 0.5, 0.01), '#b9bcc8', 0, 0.01, 0.18, lap, 2.5);
    const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.07); lid.rotation.x = -0.14; lap.add(lid); mesh(rbox(0.76, 0.5, 0.018, 0.01), '#b9bcc8', 0, 0.25, 0, lid, 2.5);
    OFF.lap = textCanvas(640, 420, drawLaptop); OFF.lap.update(0, 0); const lp = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.46), basic('#ffffff', { map: OFF.lap.t })); lp.position.set(0, 0.25, 0.011); lp.userData.noOutline = true; lid.add(lp);
    OFF.lapGlow = glow(lap, 0, 0.25, 0.1, '#ff3b4a', 0.9, 0);
    mesh(cyl(0.05, 0.045, 0.1, 12), '#ffffff', 0.25, 0.85, 0.15, d, 1.5); mesh(rbox(0.3, 0.004, 0.4), '#f4efe4', 0.55, 0.805, 0.1, d, 0).rotation.y = 0.3; mesh(rbox(0.3, 0.004, 0.4), '#f4efe4', 0.6, 0.812, 0.08, d, 0).rotation.y = -0.2;
    const ph = new THREE.Group(); ph.position.set(0.8, 0.8, -0.2); d.add(ph); mesh(rbox(0.22, 0.07, 0.2, 0.02), '#1d1a26', 0, 0.035, 0, ph, 1.5); const hs = mesh(rbox(0.22, 0.045, 0.055, 0.015), '#2a2836', 0, 0.09, -0.06, ph, 1.5); const pg = glow(ph, 0, 0.14, 0, '#ff3b4a', 0.6, 0); OFF.ceoPhone = { g: ph, hs, pg };
    const mob = mesh(rbox(0.08, 0.012, 0.15, 0.01), '#14121a', 0.1, 0.81, 0.25, d, 1.2); OFF.mob = mob; OFF.mobGlow = glow(d, 0.1, 0.84, 0.25, '#5fd0ff', 0.3, 0);
    mesh(cyl(0.12, 0.1, 0.28, 12), '#ffffff', -0.9, 0.94, -0.25, d, 2); for (let k = 0; k < 6; k++) mesh(sph(0.05, 8), ['#d7263d', '#ffffff', TT.m][k % 3], -0.9 + Math.sin(k) * 0.06, 1.1 + (k % 2) * 0.05, -0.25 + Math.cos(k) * 0.06, d, 1);
    chair(8.6, -4.35, '#1d1a26'); for (const s of [-1, 1]) chair(8.4 + s * 1.55, -2.5, '#5a3a6a').rotation.y = s * 0.6; }
  // credenza, bookcase on the right wall, armchairs
  { mesh(rbox(0.5, 2.6, 2.4, 0.02), '#3a2418', bx1 - 0.3, 1.3, 0.2, G, 4); for (let k = 0; k < 4; k++) { mesh(rbox(0.46, 0.04, 2.3, 0.01), '#5a3420', bx1 - 0.32, 0.4 + k * 0.6, 0.2, G, 2); for (let b = 0; b < 10; b++) mesh(rbox(0.3, 0.38 + (b % 3) * 0.06, 0.12, 0.01), ['#d7263d', '#2f6fe0', TT.p, '#ffcf3f', '#1f9a52'][(b + k) % 5], bx1 - 0.35, 0.62 + k * 0.6 + (b % 3) * 0.03, -0.8 + b * 0.2, G, 1.2); } }
  // ---- outer corridor wall behind the camera side of the boardroom gets a door glow ----
}
// ---------- people ----------
const OC = { a: makeCard(OFFICE, 'techA', 1.7), b: makeCard(OFFICE, 'engineer', 1.74), c: makeCard(OFFICE, 'analyst', 1.66), d: makeCard(OFFICE, 'techB', 1.7), e: makeCard(OFFICE, 'engineer2', 1.66),
  f: makeCard(OFFICE, 'admin2', 1.72), g: makeCard(OFFICE, 'cowork1', 1.64), h: makeCard(OFFICE, 'cowork2', 1.68), ceo: makeCard(OFFICE, 'harding', 1.7), pa: makeCard(OFFICE, 'admin', 1.66) };
let OT = null;
const otimes = () => OT || (OT = { b1: VB(1), buckle: WT(1, 'buckle'), b2: VB(2), b3: VB(3), b4: VB(4), jul: WT(4, 'July'), sep: WT(4, 'September'), b5: VB(5), walk5: WT(5, 'walk'), fift5: WT(5, 'fifteen'), b6: VB(6), email: WT(6, 'email'), pay: WT(6, 'Pay'), b7: VB(7), b10: VB(10), sixty: WT(10, 'sixty'), walk10: WT(10, 'walk'), b11: VB(11) });
function officeMode(t) { const T = otimes(); if (t < T.b1) return 'flood'; if (t < T.buckle) return 'normal'; if (t < T.b2) return 'flood'; if (t < T.b4) return 'fight'; if (t < T.b5) return 'quiet'; if (t < T.b6) return 'records'; if (t >= T.b10 && t < T.b11) return 'cost'; return 'normal'; }
const typing = (t, ph) => ({ armR: [1.25 + 0.12 * Math.sin(t * 13 + ph), 1.0], armL: [1.25 + 0.12 * Math.sin(t * 11 + ph + 1), 1.0] });
const onPhone = [2.6, 2.6];
SETDEF.office = {
  state(t) { const T = otimes(), mode = officeMode(t), red = mode === 'flood' || mode === 'fight', flash = Math.sin(t * 10) > 0;
    const panic = red ? 1 : 0, crisis = mode === 'cost';
    // screens
    const floodK = t < T.b1 ? clamp(0.55 + t / 4) : clamp((t - T.buckle) / 2.2);
    const recK = sstep(T.walk5, T.walk5 + (T.fift5 - T.walk5) * 0.95, t), bank = sstep(T.fift5, T.fift5 + 1.2, t);
    const costK = sstep(T.b10 + 0.3, T.sixty + 1.4, t), lost = sstep(T.walk10 - 0.8, T.walk10 + 0.8, t);
    const tq = Math.floor(t * 15) / 15;
    OFF.wall.update(mode === 'quiet' ? 'normal' : mode, tq, mode === 'records' ? recK : mode === 'cost' ? costK : floodK, { bank, lost });
    OFF.net.update(mode, tq); OFF.srv.update(mode, Math.floor(t * 6) / 6); OFF.clock.update(Math.floor(t));
    const dm = mode === 'quiet' || mode === 'records' || mode === 'cost' ? 'normal' : mode; for (let k = 0; k < 3; k++) OFF.desk[k].update(dm, tq);
    const rows = t >= T.b4 && t < T.b6 ? (t >= T.sep ? 2 : t >= T.jul ? 1 : 0) : 2; OFF.sec.update(rows, Math.floor(t * 8) / 8);
    OFF.wallL.color.set(red ? (flash ? '#ff2a40' : '#c01830') : mode === 'records' ? '#ff4a5a' : mode === 'cost' ? '#f0e8ff' : '#5fa0ff'); OFF.wallL.intensity = red ? 12 : 9;
    OFF.wallGlow.material.color.set(red ? '#ff2a40' : '#5fa0ff'); OFF.wallGlow.material.opacity = red ? 0.28 : 0.16;
    OFF.lamps.forEach((l, i) => l.material.color.set(red ? ((i + Math.floor(t * 8)) % 2 ? '#ff3b4a' : '#5a0a14') : crisis && i % 3 === 0 ? '#ffcf3f' : '#3ff07a'));
    // phones ring in the crisis (and in the flood)
    const ring = (p, on, ph) => { const r = on && Math.sin(t * 3 + ph) > -0.2; p.hs.position.y = (p === OFF.ceoPhone ? 0.09 : 0.08) + (r ? Math.abs(Math.sin(t * 40)) * 0.012 : 0); p.hs.rotation.z = r ? Math.sin(t * 50) * 0.08 : 0; p.pg.material.opacity = r ? 0.8 : 0; };
    OFF.phones.forEach((p, i) => ring(p, (crisis || red) && i % 2 === 0, i)); ring(OFF.ceoPhone, crisis, 0.5);
    OFF.mobGlow.material.opacity = crisis && Math.sin(t * 5) > 0 ? 0.8 : 0;
    // CEO laptop + boardroom TV
    const st = t >= T.b6 && t < T.b7 ? (t >= T.pay - 0.15 ? 2 : t >= T.email - 0.1 ? 1 : 0) : (t >= T.b7 && t < T.b10 ? 2 : 0);
    OFF.lap.update(st, Math.floor(t * 15) / 15, st === 2 ? clamp((t - T.pay + 0.15) / 1.6) : 1);
    OFF.lapGlow.material.opacity = st ? 0.5 + 0.3 * Math.sin(t * 8) : 0;
    OFF.tv.update(crisis ? 'cost' : st === 2 ? 'email' : 'results', tq, costK, { lost });
    OFF.tvGlow.material.color.set(st === 2 && !crisis ? '#ff3b4a' : '#ffffff'); OFF.tvGlow.material.opacity = st === 2 && !crisis ? 0.3 : 0.12;
    OFF.warm.color.set(crisis || st === 2 ? '#ffb0a0' : '#ffd8a0');
    // chairs swivel a little; the empty hero chair drifts round in beat 4
    OFF.chairs.forEach((c, i) => { c.rotation.y = Math.PI / 2 * (i % 2 ? 1 : -1) + Math.sin(t * 0.7 + i) * 0.15; }); OFF.chairs[3].rotation.y = mode === 'quiet' ? t * 0.35 : -Math.PI / 2 + Math.sin(t * 0.7 + 3) * 0.15;
    // ---------- people ----------
    const bl = ph => blinkAt(t, ph); const WP = (pts, k) => path(pts.map(p => V(p[0], 0, p[1])), k);
    // seated stations: a at (-1,-5.6) b at (1,-5.6) c at (-1,-3) d at (1,-3) e at (-3,-0.4); card sits behind its desk (z - 0.75)
    const seat = (sx, sz) => V(sx + 0.5, 0, sz + 0.74);
    const sitPose = (ph, ex = {}) => ({ sit: 1, expr: 'neutral', blink: bl(ph), ...typing(t, ph), ...ex });
    if (red) { // panic: up, pointing at the wall, sweating, running between desks
      const hk = t < T.b1 || t < T.buckle + 0.6 && t >= T.buckle; // first moment of the spike
      showCard(OC.a, V(-1.0 + 0.15, 0, -6.35 + Math.sin(t * 2) * 0.1), { expr: 'shocked', armR: UP, armL: [0.6 + 0.3 * Math.sin(t * 9), 0.3], sweat: 1, blink: bl(0.2), lean: Math.sin(t * 3) * 0.05 });
      showCard(OC.b, seat(1, -5.6), mode === 'fight' ? sitPose(0.7, { expr: 'angry', sweat: 1, armR: [1.25 + 0.3 * Math.sin(t * 22), 1.0], armL: [1.25 + 0.3 * Math.sin(t * 19), 1.0] }) : { sit: 1, expr: 'shocked', armR: [2.2, 0.5], armL: [2.2, 0.5], sweat: 1, blink: false });
      showCard(OC.c, seat(-1, -3), sitPose(1.4, { expr: mode === 'fight' ? 'annoyed' : 'shocked', sweat: 1, armR: [1.25 + 0.3 * Math.sin(t * 21), 1.0], armL: [1.25 + 0.3 * Math.sin(t * 18), 1.0] }));
      showCard(OC.d, V(1.9 + Math.sin(t * 1.4) * 0.15, 0, -3.6), { expr: 'angry', armR: onPhone, armL: [0.9, 1.2], talk: 1, sweat: 1, blink: bl(2.1), walk: Math.sin(t * 1.4) * 0.3 });
      showCard(OC.e, seat(-3, -0.4), sitPose(2.6, { expr: 'shocked', sweat: 1, armR: [1.25 + 0.3 * Math.sin(t * 23), 1.0] }));
      const rk = ((t - (hk ? 0 : T.buckle)) * 0.22) % 1; showCard(OC.f, WP([[3.9, 1.4], [-4.4, 1.4], [-4.4, -1.8]], rk), { expr: 'shocked', walk: t * 5, armR: [0.9, 1.6], armL: [0.9, 1.6], sweat: 1 }); OC.f.spin = 0;
      showCard(OC.g, V(-2.0, 0, -7.6), { expr: 'shocked', armR: UP, armL: [1.8, 0.4], blink: false, talk: 1, sweat: 1 });
      showCard(OC.h, V(-1.7 + Math.sin(t * 1.3) * 0.25, 0, 1.7), { expr: 'shocked', armR: UP, armL: [1.0 + 0.4 * Math.sin(t * 8), 0.6], talk: 1, sweat: 1, blink: false });
    } else if (mode === 'quiet') { // beat 4: nobody watching the security log
      showCard(OC.a, V(-5.2, 0, 3.1), { expr: 'happy', armR: [1.0, 1.6], armL: DOWN, talk: Math.max(0, Math.sin(t * 6)), blink: bl(0.2), lean: Math.sin(t * 2) * 0.04 });
      showCard(OC.b, V(-4.0, 0, 3.4), { expr: 'delighted', armR: [1.0, 1.6], armL: [0.6 + 0.3 * Math.sin(t * 4), 0.6], blink: bl(0.9) });
      showCard(OC.c, seat(-1, -3), { sit: 1, expr: 'smug', armR: [2.6, 2.6], armL: [2.6, 2.6], blink: bl(1.4), lean: -0.08 });
      const wk = clamp((t - T.b4) / 6.5); showCard(OC.d, WP([[1.2, -3.8], [2.2, -1.8], [3.8, 0.6], [4.2, 4.0]], wk), { expr: 'happy', walk: wk < 1 ? t * 3.4 : 0, armR: [1.0, 1.6], armL: DOWN });
      showCard(OC.e, seat(1, -0.4), sitPose(2.6, { expr: 'neutral' }));
      showCard(OC.f, V(1.9, 0, -6.4), { expr: 'happy', armR: onPhone, armL: DOWN, talk: 1, blink: bl(3), lean: 0.06 * Math.sin(t * 1.3) });
      showCard(OC.g, V(-2.0 + Math.sin(t * 0.8) * 0.1, 0, -1.1), { expr: 'happy', armR: [0.5, 0.3], armL: [1.4 + 0.2 * Math.sin(t * 5), 1.2], talk: 1, blink: bl(0.4) });
      hideCard(OC.h);
    } else { // normal day / records / crisis
      const ex = crisis ? { sweat: 1 } : {};
      showCard(OC.a, seat(-1, -5.6), crisis ? { sit: 1, expr: 'annoyed', armR: onPhone, armL: [1.25, 1], talk: 1, sweat: 1, blink: bl(0.2) } : sitPose(0.2));
      showCard(OC.b, seat(1, -5.6), sitPose(0.7, { expr: crisis ? 'annoyed' : 'neutral', ...ex }));
      showCard(OC.c, seat(-1, -3), crisis ? { sit: 1, expr: 'shocked', armR: onPhone, armL: [0.9, 1.2], talk: 1, sweat: 1, blink: bl(1.4) } : sitPose(1.4, { expr: mode === 'records' ? 'happy' : 'neutral' }));
      showCard(OC.d, seat(1, -3), sitPose(2.1, ex));
      showCard(OC.e, seat(-3, -0.4), crisis ? { sit: 1, expr: 'annoyed', armR: onPhone, armL: [1.25, 1], talk: 1, sweat: 1 } : sitPose(2.6));
      // walker with coffee loops the aisle
      const wk = ((t * 0.09) % 1); const fp = WP([[4.2, 1.5], [-4.8, 1.5], [-4.8, -1.5], [4.2, -1.5], [4.2, 1.5]], wk); showCard(OC.f, fp, { expr: crisis ? 'shocked' : 'happy', walk: t * 3.4, armR: [1.0, 1.6], armL: DOWN, blink: bl(3), ...(crisis ? { armL: onPhone, talk: 1 } : {}) });
      showCard(OC.g, V(-3.0 + 0.55, 0, -4.0 + Math.sin(t * 0.9) * 0.08), { expr: crisis ? 'annoyed' : 'happy', armR: [1.5 + 0.4 * Math.sin(t * 2.5), 0.9], armL: DOWN, talk: crisis ? 1 : Math.max(0, Math.sin(t * 4)), blink: bl(0.4) });
      showCard(OC.h, V(1.2 + Math.sin(t * 0.6) * 0.6, 0, 3.2), { expr: crisis ? 'shocked' : 'neutral', walk: t * 2.2, armR: [0.4, 0.3], armL: crisis ? onPhone : [1.1, 1.4], talk: crisis ? 1 : 0 });
    }
    // CEO in the boardroom
    { let ex = 'neutral', pose = { sit: 1, ...typing(t, 5) };
      if (st === 1) { ex = 'neutral'; pose = { sit: 1, armR: [1.25, 1.0], armL: DOWN }; }
      if (st === 2) { ex = 'shocked'; pose = { sit: 1, armR: [2.3, 2.2], armL: [2.3, 2.2], sweat: 1, lean: -0.06 }; }
      if (crisis) { ex = Math.sin(t * 0.8) > 0 ? 'shocked' : 'annoyed'; pose = { armR: onPhone, armL: [1.6 + 0.3 * Math.sin(t * 3), 1.0], talk: 1, sweat: 1, walk: 0 }; }
      const cp = crisis ? V(8.6 + Math.sin(t * 0.9) * 0.45, 0, -4.4) : V(8.6, 0, -4.35);
      showCard(OC.ceo, cp, { expr: ex, blink: st === 2 ? false : bl(5.5), ...pose }); }
    if (crisis) { const k = clamp((t - T.b10) / 3); showCard(OC.pa, WP([[5.6, 1.4], [6.6, -1.2], [7.1, -2.6]], k), { expr: 'shocked', walk: k < 1 ? t * 3.4 : 0, armR: [1.5, 1.4], armL: [1.0, 1.4], talk: 1, sweat: 1 }); }
    else if (st >= 1) showCard(OC.pa, V(6.3 + Math.sin(t * 0.7) * 0.3, 0, -1.6), { expr: st === 2 ? 'shocked' : 'neutral', armR: [1.0, 1.5], armL: DOWN, blink: bl(2), talk: 0 });
    else hideCard(OC.pa);
  },
  off() { Object.values(OC).forEach(hideCard); },
  cams: {
    wide: { p: V(-0.6, 2.9, 5.6), l: V(-0.8, 1.5, -9), fov: 50 },          // whole ops room from the back, video wall up top
    wideB: { p: V(-0.7, 2.2, 3.2), l: V(-0.8, 1.9, -9), fov: 46 },
    wallA: { p: V(-0.75, 1.9, -1.6), l: V(-0.75, 2.2, -9), fov: 52 },     // the video wall over the front row
    wallB: { p: V(-0.75, 2.1, -3.4), l: V(-0.75, 2.2, -9), fov: 50 },
    screen: { p: V(-0.75, 2.45, 0.3), l: V(-0.75, 2.25, -9), fov: 50 },    // tight on the big wall screen (readable)
    engA: { p: V(-0.45, 1.3, -0.9), l: V(-0.5, 1.12, -2.3), fov: 52 },   // front-row engineers' faces
    engB: { p: V(0.5, 2.1, 0.6), l: V(0.5, 1.0, -2.6), fov: 46 },
    desk: { p: V(-3.6, 1.32, -1.25), l: V(-3.62, 1.2, -2.9), fov: 42 }, // the unattended security monitor (hero station)
    deskB: { p: V(-3.6, 1.27, -1.6), l: V(-3.62, 1.2, -2.9), fov: 42 },
    aisle: { p: V(-5.4, 0.6, 1.0), l: V(-1.5, 1.7, -7), fov: 50 },        // low along the left aisle, windows and skyline
    window: { p: V(-2.2, 1.7, 2.6), l: V(-8, 1.9, -2.5), fov: 50 },      // skyline through the left windows
    glass: { p: V(2.2, 1.8, 1.2), l: V(8.6, 1.3, -4.4), fov: 42 },         // the boardroom seen through the glass from the ops floor
    board: { p: V(8.6, 1.9, 1.6), l: V(8.0, 1.5, -6.5), fov: 50 },       // inside the boardroom: CEO, TV, skyline
    boardB: { p: V(8.3, 1.6, 0.2), l: V(8.0, 1.4, -6.5), fov: 46 },
    ceo: { p: V(8.25, 1.45, -1.1), l: V(8.3, 1.2, -4.4), fov: 42 },       // CEO face over the laptop
    ceoB: { p: V(8.4, 1.4, -2.0), l: V(8.5, 1.3, -4.4), fov: 40 },
    laptop: { p: V(7.95, 1.38, -1.95), l: V(7.9, 1.06, -3.5), fov: 50 }, // laptop close-up: PAY UP email
    tv: { p: V(6.35, 1.95, -2.6), l: V(6.3, 2.0, -7), fov: 50 },           // boardroom TV (email mirror / cost slide)
  },
  fog: null, warm: 0,
};
