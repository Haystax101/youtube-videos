
// =====================================================================================================
// BEDROOM: a UK teenager's bedroom at night, 2015. Room x -2.8..2.8, z -3..3, h 2.5. Desk + three monitors on the
// left wall (screens face +x), gaming chair at (-1.45, 0, 0.3), window (rain, street lamp, terraced houses) on the
// back wall above the bed at the back right, PC tower with RGB fans at the desk's front end.
// Used: hook + beat 2 (teen hacking), beat 5 (download), beat 9 (Norwich teen on a forum, then Kelley's blackmail
// email from 'Wales'), beat 12 (teen leans back, smug).
// =====================================================================================================
const BR_N = ['SARAH', 'JAMES', 'PRIYA', 'TOM', 'EMMA', 'DAVID', 'AISHA', 'RYAN', 'CHLOE', 'MARK', 'HANNAH', 'OWEN', 'LUCY', 'SEAN', 'FIONA', 'RAJ', 'KATIE', 'GARY', 'ELLIE', 'PAUL'];
const BR_S = ['MILL LANE', 'HIGH ST', 'OAK ROAD', 'CHURCH RD', 'STATION RD', 'PARK AVE', 'QUEENS RD', 'ELM GROVE', 'KING ST', 'VICTORIA RD'];
const BR_T = ['LEEDS', 'BRISTOL', 'HULL', 'CARDIFF', 'DERBY', 'YORK', 'BELFAST', 'CROYDON', 'LUTON', 'BATH'];
function brRow(i) { const r = rng(900 + i); return [BR_N[Math.floor(r() * BR_N.length)] + ' ' + 'KMBTHWPRDSCJLNG'[Math.floor(r() * 15)] + '.', (2 + Math.floor(r() * 88)) + ' ' + BR_S[Math.floor(r() * BR_S.length)] + ', ' + BR_T[Math.floor(r() * BR_T.length)], '07700 900 ' + String(Math.floor(r() * 1000)).padStart(3, '0')]; }
const BR_SQL = ['> target: talktalk old pages', "> GET /old-page?id=1' OR '1'='1", '  200 OK ... 3 pages answer', '> SELECT name, address, phone', '  FROM customers;'];
function brBar(x, w, title, col = '#2a2450') { x.fillStyle = col; x.fillRect(0, 0, w, 54); ['#ff5f57', '#ffbd2e', '#28c940'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(30 + i * 32, 27, 10, 0, 7); x.fill(); }); x.fillStyle = '#e8e4ff'; x.font = '800 28px Poppins'; x.textAlign = 'center'; x.fillText(title, w / 2, 37); x.textAlign = 'left'; }
function brScan(x, w, h) { x.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 1); const g = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
function brRows(x, w, h, t, y0 = 120, fs = 27, speed = 5) {
  x.fillStyle = '#ffcf3f'; x.fillRect(0, y0 - 52, w, 50); x.fillStyle = '#14121a'; x.font = '800 30px Poppins'; x.fillText('NAME', 24, y0 - 16); x.fillText('ADDRESS', 270, y0 - 16); x.fillText('PHONE', 760, y0 - 16);
  const off = t * speed, i0 = Math.floor(off), fr = off - i0; x.save(); x.beginPath(); x.rect(0, y0, w, h - y0); x.clip();
  for (let k = 0; k < Math.ceil((h - y0) / 44) + 1; k++) { const i = i0 + k, y = y0 + 34 + (k - fr) * 44, R = brRow(i); x.fillStyle = i % 2 ? 'rgba(90,200,255,.08)' : 'rgba(0,0,0,0)'; x.fillRect(0, y - 31, w, 44);
    x.font = `700 ${fs}px monospace`; x.fillStyle = '#ffffff'; x.fillText(R[0], 24, y); x.fillStyle = '#8fe0ff'; x.fillText(R[1], 270, y); x.fillStyle = '#3ff07a'; x.fillText(R[2], 760, y); }
  x.restore(); }
// main monitor (1024 x 600): mode type | rows | connected | download | forum | email | code
function drawBRMain(x, w, h, mode, t, k = 0, k2 = 0) {
  x.fillStyle = '#0a0716'; x.fillRect(0, 0, w, h); x.textAlign = 'left';
  if (mode === 'code') { drawCode(x, w, h, t, 41, '#3ff07a'); brBar(x, w, 'FLOOD.SH'); x.fillStyle = '#ff3b4a'; x.font = '800 44px Poppins'; x.textAlign = 'center'; x.fillText('REQUESTS SENT: ' + Math.floor(t * 9137 % 1000000).toLocaleString('en-GB'), w / 2, h - 40); brScan(x, w, h); return; }
  if (mode === 'type') { brBar(x, w, 'TERMINAL'); const total = BR_SQL.reduce((a, s) => a + s.length, 0); let n = Math.floor(k * total), y = 120;
    for (const s of BR_SQL) { const sh = s.slice(0, Math.max(0, n)); n -= s.length; x.font = '700 44px monospace'; x.fillStyle = s.startsWith('>') ? '#3ff07a' : '#8fe0ff'; if (s.includes("OR '1'")) x.fillStyle = '#ffcf3f'; x.fillText(sh, 26, y);
      if (n < 0 && n > -s.length - 1 && sh.length < s.length) { if (Math.sin(t * 14) > -0.2) { x.fillStyle = '#ffffff'; x.fillRect(26 + x.measureText(sh).width + 4, y - 36, 24, 44); } break; } y += 84; }
    if (k >= 1) { x.fillStyle = Math.sin(t * 14) > -0.2 ? '#ffffff' : '#0a0716'; x.fillRect(26, y + 34, 20, 36); }
    brScan(x, w, h); return; }
  if (mode === 'rows' || mode === 'connected') { brBar(x, w, 'customers'); brRows(x, w, h, t, 126);
    if (mode === 'connected') { const p = 1 + 0.04 * Math.sin(t * 9), a = clamp(k * 5); x.save(); x.globalAlpha = a; x.translate(w / 2, h / 2 + 10); x.scale(p * (0.7 + 0.3 * a), p * (0.7 + 0.3 * a));
      x.shadowColor = '#3ff07a'; x.shadowBlur = 40; x.fillStyle = '#0b2a14'; x.beginPath(); x.roundRect(-440, -100, 880, 200, 26); x.fill(); x.shadowBlur = 0; x.lineWidth = 10; x.strokeStyle = '#3ff07a'; x.stroke();
      x.fillStyle = '#3ff07a'; x.font = '800 70px Poppins'; x.textAlign = 'center'; x.fillText('DATABASE:', 0, -10); x.fillStyle = '#ffffff'; x.fillText('CONNECTED', 0, 70); x.restore(); }
    brScan(x, w, h); return; }
  if (mode === 'download') { brBar(x, w, 'download'); x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = '800 54px Poppins'; x.fillText('DOWNLOADING', w / 2, 140); x.fillStyle = '#ffcf3f'; x.font = '800 58px Poppins'; x.fillText('CUSTOMERS.CSV', w / 2, 210);
    x.fillStyle = '#221c40'; x.beginPath(); x.roundRect(60, 250, w - 120, 64, 32); x.fill(); const pw = (w - 132) * clamp(k); const g = x.createLinearGradient(66, 0, 66 + pw, 0); g.addColorStop(0, '#2f6fe0'); g.addColorStop(1, '#3ff07a'); x.fillStyle = g; x.beginPath(); x.roundRect(66, 256, Math.max(52, pw), 52, 26); x.fill();
    for (let u = 0; u < pw - 30; u += 40) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(66 + ((u + t * 120) % Math.max(1, pw - 20)), 258, 16, 48); }
    x.fillStyle = '#ffffff'; x.font = '800 92px Poppins'; x.fillText(Math.round(156959 * clamp(k)).toLocaleString('en-GB'), w / 2, 420); x.fillStyle = '#8fe0ff'; x.font = '800 34px Poppins'; x.fillText('CUSTOMER RECORDS', w / 2, 466);
    if (k2 > 0) { x.fillStyle = '#ff3b4a'; x.beginPath(); x.roundRect(170, 496, w - 340, 74, 18); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 42px Poppins'; x.fillText('+ ' + Math.round(15656 * clamp(k2)).toLocaleString('en-GB') + ' BANK ACCOUNTS', w / 2, 548); }
    brScan(x, w, h); return; }
  if (mode === 'forum') { x.fillStyle = '#16132a'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a3fd6'; x.fillRect(0, 0, w, 66); x.fillStyle = '#ffffff'; x.font = '800 34px Poppins'; x.fillText('FORUM  >  SHOW OFF', 24, 45);
    x.fillStyle = '#231f3d'; x.beginPath(); x.roundRect(24, 84, w - 48, h - 104, 18); x.fill(); x.fillStyle = '#ffcf3f'; x.beginPath(); x.arc(84, 140, 36, 0, 7); x.fill(); x.fillStyle = '#14121a'; x.font = '800 36px Poppins'; x.textAlign = 'center'; x.fillText(':P', 84, 153); x.textAlign = 'left';
    x.fillStyle = '#ffcf3f'; x.font = '800 30px Poppins'; x.fillText('norwich_kid', 136, 132); x.fillStyle = '#9a94c8'; x.font = '600 22px Poppins'; x.fillText('just now', 136, 162);
    x.fillStyle = '#ffffff'; x.font = '800 56px Poppins'; x.fillText('look what I found lol', 48, 236);
    x.save(); x.beginPath(); x.roundRect(48, 262, w - 96, 196, 12); x.clip(); x.fillStyle = '#0a0716'; x.fillRect(48, 262, w - 96, 196); x.translate(48, 262); x.scale(0.9, 0.9); brRows(x, w, 260, 3, 70, 27, 0); x.restore();
    x.lineWidth = 4; x.strokeStyle = '#5a3fd6'; x.beginPath(); x.roundRect(48, 262, w - 96, 196, 12); x.stroke();
    const likes = Math.floor(3 + k * 140); x.fillStyle = '#ff3b8a'; x.font = '800 44px Poppins'; x.fillText('♥ ' + likes, 48, 530); x.fillStyle = '#8fe0ff'; x.fillText(Math.floor(1 + k * 46) + ' replies', 300, 530);
    const rep = ['no way', 'how??', 'legend'], nr = Math.min(3, Math.floor(k * 4));
    if (nr) { x.fillStyle = '#5a3fd6'; x.beginPath(); x.roundRect(600, 488, 380, 62, 31); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 32px Poppins'; x.fillText(rep[nr - 1], 628, 530); }
    brScan(x, w, h); return; }
  if (mode === 'email') { x.fillStyle = '#f4f2fa'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0283a'; x.fillRect(0, 0, w, 66); x.fillStyle = '#ffffff'; x.font = '800 34px Poppins'; x.fillText('NEW MESSAGE', 24, 45);
    x.fillStyle = '#3a3e48'; x.font = '800 30px Poppins'; x.fillText('To:  the boss', 30, 118); x.fillText('Subject:  your customers', 30, 166); x.fillStyle = '#d8d4e4'; x.fillRect(24, 132, w - 48, 3); x.fillRect(24, 180, w - 48, 3);
    const L = ['We have your', "customers' data.", 'PAY 465 BITCOIN', 'or we dump it.']; let n = Math.floor(k * L.join('').length), y = 236;
    L.forEach((s, i) => { const sh = s.slice(0, Math.max(0, n)); n -= s.length; const big = i === 2; x.font = big ? '800 84px Poppins' : '800 44px Poppins'; x.fillStyle = big ? '#d7263d' : '#14121a'; if (big) y += 34; x.fillText(sh, 36, y);
      if (sh.length > 0 && sh.length < s.length && Math.sin(t * 14) > -0.2) { x.fillStyle = '#14121a'; x.fillRect(40 + x.measureText(sh).width, y - (big ? 66 : 36), 6, big ? 74 : 42); } y += big ? 88 : 58; });
    x.fillStyle = k2 > 0 ? '#3ff07a' : '#2f6fe0'; x.beginPath(); x.roundRect(w - 250, h - 92, 220, 70, 35); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 38px Poppins'; x.textAlign = 'center'; x.fillText(k2 > 0 ? 'SENT' : 'SEND', w - 140, h - 44); return; }
}
// left monitor: scrolling code; right monitor: traffic graph / chat
function drawBRSide(x, w, h, mode, t, col) {
  if (mode === 'graph') { x.fillStyle = '#0a0716'; x.fillRect(0, 0, w, h); brBar(x, w, 'traffic', '#3a1530'); x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 2; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, 54 + i * 90); x.lineTo(w, 54 + i * 90); x.stroke(); }
    x.strokeStyle = '#ff3b4a'; x.lineWidth = 7; x.beginPath(); for (let u = 0; u <= w; u += 12) { const s = (u / w) * 6 + t * 3, v = Math.abs(Math.sin(s * 2.3) * Math.sin(s * 0.7 + 1)) * (0.4 + 0.6 * (u / w)); x.lineTo(u, h - 40 - v * (h - 150)); } x.stroke();
    x.fillStyle = '#ff3b4a'; x.font = '800 56px Poppins'; x.textAlign = 'right'; x.fillText('x 1,000', w - 30, 130); x.textAlign = 'left'; brScan(x, w, h); return; }
  if (mode === 'chat') { x.fillStyle = '#121028'; x.fillRect(0, 0, w, h); brBar(x, w, 'chat'); const M = ['u in?', 'yeah', 'it actually works', 'lol', 'dont tell anyone', 'too late', 'wait what', 'lol'];
    const n = Math.floor(t * 0.8); for (let i = 0; i < 7; i++) { const m = M[(n + i) % M.length], me = (n + i) % 2; x.font = '800 34px Poppins'; const tw = x.measureText(m).width + 40; x.fillStyle = me ? col : '#3a3366'; x.beginPath(); x.roundRect(me ? w - tw - 24 : 24, 80 + i * 74, tw, 58, 29); x.fill(); x.fillStyle = me ? '#14121a' : '#ffffff'; x.fillText(m, (me ? w - tw - 24 : 24) + 20, 120 + i * 74); } return; }
  drawCode(x, w, h, t, 17, col); brBar(x, w, 'scan.py'); brScan(x, w, h); }

const BRX = {};
{ const G = BEDROOM, x0 = -2.8, x1 = 2.8, z0 = -3, z1 = 3, h = 2.5, U = G.userData;
  const wallTex = canvasTex(512, 512, (x, w, hh) => { const r = rng(511); x.fillStyle = '#3b3470'; x.fillRect(0, 0, w, hh); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '200,190,255'},${r() * 0.05})`; x.fillRect(r() * w, r() * hh, 3, 3); }
    for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(20,10,40,.12)'; x.fillRect(r() * w, r() * hh, 6, 6); } }, true);
  const wallM = toon('#ffffff', { map: wallTex });
  const carpet = canvasTex(256, 256, (x, w, hh) => { const r = rng(512); x.fillStyle = '#4a4466'; x.fillRect(0, 0, w, hh); for (let i = 0; i < 3500; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '10,6,24' : '190,180,230'},${r() * 0.13})`; x.fillRect(r() * w, r() * hh, 2, 2); } }, true);
  const sh = shell(G, { x0, x1, z0, z1, h, wall: wallM, floor: toon('#ffffff', { map: carpet }), ceil: '#2a2448', skip: ['back'] });
  // back wall around the window hole (x 0.55..2.05, y 0.95..2.05)
  const wx0 = 0.55, wx1 = 2.05, wy0 = 0.95, wy1 = 2.05;
  const piece = (xa, xb, ya, yb) => { const mt = wallM.clone(); mt.map = wallM.map.clone(); mt.map.needsUpdate = true; mt.map.repeat.set((xb - xa) / 2, (yb - ya) / 2); mt.map.offset.set(xa / 2, ya / 2); const m = new THREE.Mesh(new THREE.PlaneGeometry(xb - xa, yb - ya), mt); m.position.set((xa + xb) / 2, (ya + yb) / 2, z0); m.receiveShadow = true; m.userData.noHull = true; G.add(m); return m; };
  piece(x0, wx0, 0, h); piece(wx1, x1, 0, h); piece(wx0, wx1, 0, wy0); piece(wx0, wx1, wy1, h);
  // reveal (wall thickness) around the window
  for (const [w2, h2, px, py] of [[wx1 - wx0, 0.02, (wx0 + wx1) / 2, wy0], [wx1 - wx0, 0.02, (wx0 + wx1) / 2, wy1]]) mesh(rbox(w2, h2, 0.2), '#3b3470', px, py, z0 - 0.1, G, 0);
  for (const px of [wx0, wx1]) mesh(rbox(0.02, wy1 - wy0, 0.2), '#3b3470', px, (wy0 + wy1) / 2, z0 - 0.1, G, 0);
  // skirting boards + coving
  mesh(rbox(x1 - x0, 0.1, 0.03), '#ece6f4', 0, 0.05, z0 + 0.015, G, 2.5); mesh(rbox(0.03, 0.1, z1 - z0), '#ece6f4', x0 + 0.015, 0.05, 0, G, 2.5); mesh(rbox(0.03, 0.1, z1 - z0), '#ece6f4', x1 - 0.015, 0.05, 0, G, 2.5);
  mesh(rbox(x1 - x0, 0.06, 0.06), '#d8d0ea', 0, h - 0.03, z0 + 0.03, G, 2); mesh(rbox(0.06, 0.06, z1 - z0), '#d8d0ea', x0 + 0.03, h - 0.03, 0, G, 2); mesh(rbox(0.06, 0.06, z1 - z0), '#d8d0ea', x1 - 0.03, h - 0.03, 0, G, 2);

  // ---------- lights ----------
  G.add(new THREE.HemisphereLight('#8a86ff', '#2a1838', 0.95));
  const lampK = new THREE.DirectionalLight('#ffa24a', 1.5); lampK.position.set(3.6, 3.4, -9); lampK.target.position.set(0.9, 0, -0.6); lampK.castShadow = true; lampK.shadow.mapSize.set(1536, 1536); Object.assign(lampK.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); lampK.shadow.bias = -0.0005; lampK.shadow.normalBias = 0.03; G.add(lampK, lampK.target);
  const monL = new THREE.PointLight('#5aa8ff', 7, 4.5, 1.3); monL.position.set(-1.85, 1.25, -0.3); G.add(monL); U.monL = monL;
  const ledL = new THREE.PointLight('#b04aff', 5, 3.5, 1.4); ledL.position.set(-2.6, 1.75, -0.5); G.add(ledL); U.ledL = ledL;
  const fill = new THREE.PointLight('#ff4fb0', 2.2, 5, 1.5); fill.position.set(1.6, 2.1, 1.6); G.add(fill);
  const winL = new THREE.PointLight('#ffa850', 5, 4, 1.3); winL.position.set(1.3, 1.7, -2.4); G.add(winL); const bedL = new THREE.PointLight('#ff6a3a', 2.5, 2.2, 1.5); bedL.position.set(1.5, 0.9, -2.3); G.add(bedL);
  const faceL = new THREE.PointLight('#7fb8ff', 2.5, 2.4, 1.5); faceL.position.set(-1.0, 1.3, 0.9); G.add(faceL); U.faceL = faceL;

  // ---------- outside: rainy terraced street seen from upstairs ----------
  { const bd = canvasTex(1024, 768, (x, w, hh) => { const g = x.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#0b0a26'); g.addColorStop(0.55, '#2b2160'); g.addColorStop(1, '#4a2a5a'); x.fillStyle = g; x.fillRect(0, 0, w, hh);
      const r = rng(77); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.5})`; x.fillRect(r() * w, r() * hh * 0.35, 2, 2); }
      const mg = x.createRadialGradient(820, 120, 10, 820, 120, 120); mg.addColorStop(0, 'rgba(255,250,220,1)'); mg.addColorStop(0.3, 'rgba(255,240,200,.9)'); mg.addColorStop(0.32, 'rgba(200,190,255,.3)'); mg.addColorStop(1, 'rgba(120,100,200,0)'); x.fillStyle = mg; x.fillRect(640, 0, 380, 260);
      // terraced houses opposite: brick fronts, chimneys, lit windows
      for (let i = 0; i < 6; i++) { const hx = i * 180 - 20, top = 330 + (i % 2) * 6; x.fillStyle = i % 2 ? '#5a2e36' : '#4e2a34'; x.fillRect(hx, top, 180, hh - top); x.fillStyle = '#2a1a2a'; x.beginPath(); x.moveTo(hx - 6, top); x.lineTo(hx + 90, top - 70); x.lineTo(hx + 186, top); x.fill();
        x.fillStyle = '#3a2228'; x.fillRect(hx + 120, top - 110, 30, 70); x.fillStyle = '#c86a4a'; x.fillRect(hx + 122, top - 118, 8, 10); x.fillRect(hx + 138, top - 118, 8, 10);
        for (const [wxp, wyp] of [[20, 70], [104, 70], [20, 230], [104, 230]]) { const lit = r() < 0.5; x.fillStyle = lit ? '#ffc86a' : '#1a1430'; x.fillRect(hx + wxp, top + wyp, 56, 80); x.strokeStyle = '#e8e0d0'; x.lineWidth = 5; x.strokeRect(hx + wxp, top + wyp, 56, 80); x.beginPath(); x.moveTo(hx + wxp + 28, top + wyp); x.lineTo(hx + wxp + 28, top + wyp + 80); x.stroke(); if (lit) { x.fillStyle = 'rgba(255,200,110,.12)'; x.beginPath(); x.arc(hx + wxp + 28, top + wyp + 40, 70, 0, 7); x.fill(); } }
        x.strokeStyle = '#8a8a9a'; x.lineWidth = 3; x.beginPath(); x.moveTo(hx + 135, top - 118); x.lineTo(hx + 135, top - 170); x.moveTo(hx + 115, top - 160); x.lineTo(hx + 155, top - 160); x.moveTo(hx + 118, top - 148); x.lineTo(hx + 152, top - 148); x.stroke(); } }, false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 10.5), basic('#ffffff', { map: bd, fog: false })); m.position.set(1.3, 0.6, -10); m.userData.noOutline = true; G.add(m);
    // street lamp just outside, sodium orange
    const lp = new THREE.Group(); lp.position.set(2.9, -2.8, -4.6); G.add(lp); mesh(cyl(0.06, 0.09, 5.4, 10), '#2a2a36', 0, 2.7, 0, lp, 3); mesh(cyl(0.035, 0.035, 0.9, 8).rotateZ(Math.PI / 2), '#2a2a36', -0.45, 5.35, 0, lp, 2.5);
    mesh(rbox(0.42, 0.12, 0.22, 0.04), '#2a2a36', -0.85, 5.33, 0, lp, 3); mesh(rbox(0.34, 0.04, 0.16, 0.02), basic('#ffd27a'), -0.85, 5.26, 0, lp, 0); glow(lp, -0.85, 5.2, 0.2, '#ffa040', 2.6, 0.9); glow(lp, -0.85, 5.1, 0.3, '#ff8a30', 3.0, 0.3);
    U.lampGlow = glow(G, 2.3, 2.45, -4.4, '#ffb060', 1.4, 0.3);
    // rain: a scrolling streak sheet outside the glass, and one in front of the lamp
    const rainT = canvasTex(256, 512, (x, w, hh) => { x.clearRect(0, 0, w, hh); const r = rng(3); for (let i = 0; i < 170; i++) { const px = r() * w, py = r() * hh, L = 18 + r() * 40; x.strokeStyle = `rgba(200,215,255,${0.25 + r() * 0.45})`; x.lineWidth = 1.5 + r() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 3, py + L); x.stroke(); } }, true);
    U.rain = []; for (const [z, s, o] of [[-3.5, 1, 0.9], [-4.3, 1.6, 0.7], [-6, 2.6, 0.5]]) { const mt = basic('#ffffff', { map: rainT.clone(), transparent: true, opacity: o, depthWrite: false, fog: false }); mt.map.needsUpdate = true; mt.map.wrapS = mt.map.wrapT = THREE.RepeatWrapping; mt.map.repeat.set(2 * s, 1.5 * s);
      const rm = new THREE.Mesh(new THREE.PlaneGeometry(3 * s, 3 * s), mt); rm.position.set(1.3, 1.5, z); rm.userData.noOutline = true; G.add(rm); U.rain.push(rm); }
  }
  // window: white uPVC frame, glass with drops, sill, curtains
  { const fz = z0 + 0.03; mesh(rbox(wx1 - wx0 + 0.12, 0.07, 0.09), '#f4f2f8', (wx0 + wx1) / 2, wy1 + 0.02, fz, G, 3); mesh(rbox(wx1 - wx0 + 0.24, 0.05, 0.22), '#f4f2f8', (wx0 + wx1) / 2, wy0 - 0.02, z0 + 0.08, G, 3);
    for (const px of [wx0 - 0.02, (wx0 + wx1) / 2, wx1 + 0.02]) mesh(rbox(0.07, wy1 - wy0, 0.09), '#f4f2f8', px, (wy0 + wy1) / 2, fz, G, 3); mesh(rbox((wx1 - wx0) / 2, 0.05, 0.07), '#f4f2f8', wx0 + (wx1 - wx0) * 0.75, wy0 + 0.75, fz, G, 2.5);
    const drops = canvasTex(512, 384, (x, w, hh) => { x.fillStyle = 'rgba(120,140,220,.10)'; x.fillRect(0, 0, w, hh); const r = rng(9); for (let i = 0; i < 140; i++) { const px = r() * w, py = r() * hh, s = 2 + r() * 5; x.fillStyle = 'rgba(220,230,255,.55)'; x.beginPath(); x.ellipse(px, py, s * 0.7, s, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(px - 1, py - s * 0.5, 2, 2); if (r() < 0.2) { x.strokeStyle = 'rgba(220,230,255,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - 30 - r() * 50); x.stroke(); } } });
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), basic('#ffffff', { map: drops, transparent: true, depthWrite: false })); gl.position.set((wx0 + wx1) / 2, (wy0 + wy1) / 2, fz - 0.01); gl.userData.noOutline = true; G.add(gl);
    // curtain rail + curtains (navy, folded) pulled to each side
    mesh(cyl(0.015, 0.015, 2.1, 8).rotateZ(Math.PI / 2), '#c9ccd6', (wx0 + wx1) / 2, wy1 + 0.2, z0 + 0.12, G, 2);
    for (const [cx0, dir] of [[wx0 - 0.08, -1], [wx1 + 0.08, 1]]) for (let i = 0; i < 5; i++) mesh(cyl(0.045, 0.06, wy1 - 0.1 + 0.25, 10), i % 2 ? '#22306a' : '#2b3c80', cx0 + dir * i * 0.07, (wy1 + 0.25 + 0.15) / 2 + 0.03, z0 + 0.14 + (i % 2) * 0.025, G, 2.5);
    // stuff on the sill
    mesh(cyl(0.05, 0.04, 0.1, 10), '#c8643a', 0.85, wy0 + 0.05, z0 + 0.1, G, 2); mesh(sph(0.08, 10), '#3a8a4a', 0.85, wy0 + 0.17, z0 + 0.1, G, 2.5); mesh(rbox(0.1, 0.16, 0.06), '#ffcf3f', 1.75, wy0 + 0.08, z0 + 0.1, G, 2);
  }

  // ---------- posters ----------
  const poster = (tex, w, hh, px, py, pz, ry, rz = 0) => { const g = new THREE.Group(); g.position.set(px, py, pz); g.rotation.set(0, ry, rz); G.add(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), toon('#ffffff', { map: tex })); m.userData.noOutline = true; g.add(m); mesh(rbox(w + 0.02, hh + 0.02, 0.008, 0.003), '#0e0b16', 0, 0, -0.006, g, 0);
    for (const [sx, sy] of [[-1, 1], [1, 1]]) mesh(new THREE.PlaneGeometry(0.06, 0.03), basic('#e8e4d0', { transparent: true, opacity: 0.8 }), sx * (w / 2 - 0.02), sy * (hh / 2 - 0.01), 0.003, g, 0).rotation.z = sx * 0.6; return g; };
  const racerT = canvasTex(400, 560, (x, w, hh) => { const g = x.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#2a0a4a'); g.addColorStop(0.5, '#ff3fa8'); g.addColorStop(0.62, '#ffb03f'); g.addColorStop(0.63, '#1a0a30'); g.addColorStop(1, '#0a0418'); x.fillStyle = g; x.fillRect(0, 0, w, hh);
    x.fillStyle = '#ffe36a'; x.beginPath(); x.arc(w / 2, 330, 90, Math.PI, 0); x.fill(); x.fillStyle = '#ff3fa8'; for (let i = 0; i < 6; i++) x.fillRect(110, 262 + i * 12, 180, 4 + i);
    x.strokeStyle = '#3ff0ff'; x.lineWidth = 2; for (let i = -10; i <= 10; i++) { x.beginPath(); x.moveTo(w / 2 + i * 8, 352); x.lineTo(w / 2 + i * 70, hh); x.stroke(); } for (let j = 0; j < 8; j++) { const y = 352 + Math.pow(j / 8, 2) * 210; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.fillStyle = '#ffffff'; x.font = '800 74px Poppins'; x.textAlign = 'center'; x.shadowColor = '#3ff0ff'; x.shadowBlur = 20; x.fillText('NEON', w / 2, 92); x.fillText('RACER', w / 2, 168); x.shadowBlur = 0; x.fillStyle = '#ffe36a'; x.font = '800 26px Poppins'; x.fillText('OUT NOW', w / 2, 212); });
  const rootT = canvasTex(400, 560, (x, w, hh) => { x.fillStyle = '#071a0e'; x.fillRect(0, 0, w, hh); x.fillStyle = 'rgba(63,240,122,.25)'; x.font = '700 16px monospace'; const r = rng(5); for (let i = 0; i < 40; i++) x.fillText('01101001 10110 0011'.slice(0, 6 + Math.floor(r() * 14)), r() * w - 40, r() * hh);
    x.fillStyle = '#3ff07a'; x.beginPath(); x.arc(w / 2, 220, 110, 0, 7); x.fill(); x.fillRect(w / 2 - 70, 280, 140, 90); x.fillStyle = '#071a0e'; x.beginPath(); x.arc(w / 2 - 44, 220, 30, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2 + 44, 220, 30, 0, 7); x.fill(); x.beginPath(); x.moveTo(w / 2, 258); x.lineTo(w / 2 - 14, 290); x.lineTo(w / 2 + 14, 290); x.fill(); for (let i = 0; i < 5; i++) x.fillRect(w / 2 - 60 + i * 28, 320, 8, 50);
    x.fillStyle = '#3ff07a'; x.font = '800 92px Poppins'; x.textAlign = 'center'; x.fillText('ROOT', w / 2, 490); });
  const bandT = canvasTex(400, 560, (x, w, hh) => { x.fillStyle = '#ffcf3f'; x.fillRect(0, 0, w, hh); x.fillStyle = '#14121a'; x.beginPath(); x.moveTo(230, 40); x.lineTo(120, 300); x.lineTo(200, 300); x.lineTo(150, 520); x.lineTo(300, 230); x.lineTo(215, 230); x.lineTo(290, 40); x.fill(); x.font = '800 70px Poppins'; x.textAlign = 'center'; x.fillStyle = '#d7263d'; x.fillText('STATIC', w / 2, 120); x.fillStyle = '#14121a'; x.font = '800 30px Poppins'; x.fillText('UK TOUR 2015', w / 2, 540); });
  // the re-dressed poster (bedroom owner by beat): space (teen) | norwich (teen2) | cymru (kelley)
  const swapTC = textCanvas(400, 560, (x, w, hh, v) => {
    if (v === 'norwich') { x.fillStyle = '#ffd400'; x.fillRect(0, 0, w, hh); x.fillStyle = '#00a650'; x.fillRect(0, 0, w, 90); x.fillRect(0, hh - 90, w, 90); x.fillStyle = '#ffd400'; x.beginPath(); x.ellipse(w / 2, 280, 90, 110, 0, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#00a650'; x.stroke(); x.fillStyle = '#00a650'; x.beginPath(); x.arc(w / 2 + 10, 200, 46, 0, 7); x.fill(); x.fillStyle = '#ff8a1a'; x.beginPath(); x.moveTo(w / 2 + 50, 194); x.lineTo(w / 2 + 96, 206); x.lineTo(w / 2 + 50, 216); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2 + 24, 190, 10, 0, 7); x.fill();
      x.fillStyle = '#ffffff'; x.font = '800 60px Poppins'; x.textAlign = 'center'; x.fillText('NORWICH', w / 2, 66); x.font = '800 40px Poppins'; x.fillText('UP THE CITY', w / 2, hh - 30); return; }
    if (v === 'cymru') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, hh / 2); x.fillStyle = '#00a650'; x.fillRect(0, hh / 2, w, hh / 2); x.fillStyle = '#d7263d'; x.beginPath();
      const P = [[80, 330], [120, 250], [180, 230], [210, 170], [260, 150], [300, 170], [280, 190], [250, 190], [240, 240], [300, 260], [330, 220], [340, 300], [290, 330], [300, 400], [260, 380], [240, 340], [180, 350], [150, 410], [120, 380], [140, 340]]; x.moveTo(...P[0]); for (const p of P.slice(1)) x.lineTo(...p); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(140, 250); x.lineTo(90, 160); x.lineTo(170, 210); x.lineTo(170, 140); x.lineTo(210, 210); x.fill(); x.fillStyle = '#14121a'; x.font = '800 66px Poppins'; x.textAlign = 'center'; x.fillText('CYMRU', w / 2, 90); return; }
    const g = x.createRadialGradient(w / 2, hh / 2, 10, w / 2, hh / 2, hh * 0.7); g.addColorStop(0, '#3a1a7a'); g.addColorStop(1, '#07041a'); x.fillStyle = g; x.fillRect(0, 0, w, hh); const r = rng(8); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,255,${r()})`; x.fillRect(r() * w, r() * hh, 2, 2); }
    x.fillStyle = '#ff7a3a'; x.beginPath(); x.arc(w / 2, 280, 100, 0, 7); x.fill(); x.fillStyle = '#ffb03f'; x.beginPath(); x.arc(w / 2 - 30, 250, 40, 0, 7); x.fill(); x.strokeStyle = '#3ff0ff'; x.lineWidth = 12; x.beginPath(); x.ellipse(w / 2, 280, 170, 36, -0.3, 0, 7); x.stroke();
    x.fillStyle = '#ffffff'; x.font = '800 62px Poppins'; x.textAlign = 'center'; x.fillText('DEEP SPACE', w / 2, 90); x.fillStyle = '#3ff0ff'; x.font = '800 28px Poppins'; x.fillText('THE GAME', w / 2, 130); });
  swapTC.update('space'); U.swapTC = swapTC;
  // left wall above the monitors (face +x), back wall left (face +z), right wall over the bed (face -x)
  poster(racerT, 0.55, 0.77, x0 + 0.012, 1.95, -1.25, Math.PI / 2, 0.03); poster(rootT, 0.5, 0.7, x0 + 0.012, 1.98, 0.25, Math.PI / 2, -0.04);
  poster(swapTC.t, 0.62, 0.87, -1.1, 1.62, z0 + 0.012, 0, 0.02); poster(bandT, 0.46, 0.64, -0.2, 1.75, z0 + 0.012, 0, -0.05);
  { const wT = canvasTex(400, 560, (x, w, hh) => { x.fillStyle = '#0a2a4a'; x.fillRect(0, 0, w, hh); x.fillStyle = '#2f6fe0'; x.font = '800 70px Poppins'; x.textAlign = 'center'; x.fillText('GAME', w / 2, 110); x.fillStyle = '#ffffff'; x.fillText('ON', w / 2, 180);
      for (let i = 0; i < 4; i++) { x.fillStyle = ['#ff3b4a', '#3ff07a', '#ffcf3f', '#3ff0ff'][i]; x.beginPath(); x.arc(w / 2 + [0, 60, 0, -60][i], 340 + [-60, 0, 60, 0][i], 34, 0, 7); x.fill(); x.fillStyle = '#0a2a4a'; x.font = '800 36px Poppins'; x.fillText('YBAX'[i], w / 2 + [0, 60, 0, -60][i], 352 + [-60, 0, 60, 0][i]); } });
    poster(wT, 0.5, 0.7, x1 - 0.012, 1.7, -0.3, -Math.PI / 2, 0.03); }

  // ---------- fairy lights along the back wall top ----------
  U.fairy = []; for (let i = 0; i < 22; i++) { const u = i / 21, px = lerp(x0 + 0.2, x1 - 0.2, u), py = h - 0.16 - Math.sin(u * Math.PI * 4) ** 2 * 0.12; const c = ['#ffcf3f', '#ff3fa8', '#3ff0ff', '#3ff07a'][i % 4]; mesh(sph(0.018, 6), basic(c), px, py, z0 + 0.04, G, 0); U.fairy.push(glow(G, px, py, z0 + 0.06, c, 0.12, 0.75)); }
  { const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push(V(lerp(x0 + 0.2, x1 - 0.2, u), h - 0.16 - Math.sin(u * Math.PI * 4) ** 2 * 0.12, z0 + 0.03)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.004, 4), '#14121a', 0, 0, 0, G, 0); }

  // ---------- desk on the left wall: x -2.78..-2.02, z -1.75..0.75, top 0.74 ----------
  const dx = -2.4, dz = -0.5;
  mesh(rbox(0.78, 0.045, 2.5, 0.01), '#1d1a26', dx, 0.74, dz, G, 4); mesh(rbox(0.79, 0.012, 2.51, 0.004), '#b04aff', dx, 0.712, dz, G, 0);
  for (const sz of [-1.68, 0.68]) { mesh(rbox(0.7, 0.72, 0.05), '#14121a', dx, 0.36, sz, G, 3.5); }
  mesh(rbox(0.6, 0.55, 0.45, 0.02), '#2a2638', dx + 0.05, 0.28, -1.38, G, 3.5); for (let i = 0; i < 3; i++) { mesh(rbox(0.02, 0.15, 0.4), '#3a3550', dx + 0.36, 0.13 + i * 0.17, -1.38, G, 1.5); mesh(rbox(0.02, 0.02, 0.12), '#c9ccd6', dx + 0.38, 0.17 + i * 0.17, -1.38, G, 0); }
  // big desk mat
  { const matT = canvasTex(256, 640, (x, w, hh) => { const g = x.createLinearGradient(0, 0, w, hh); g.addColorStop(0, '#2a0a4a'); g.addColorStop(1, '#0a1a4a'); x.fillStyle = g; x.fillRect(0, 0, w, hh); x.strokeStyle = '#b04aff'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, hh - 6); x.fillStyle = 'rgba(63,240,255,.5)'; x.font = '800 40px Poppins'; x.save(); x.translate(w / 2, hh - 60); x.rotate(-Math.PI / 2); x.fillText('GG', -30, 14); x.restore(); });
    const mm = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 1.3), toon('#ffffff', { map: matT })); mm.rotation.x = -Math.PI / 2; mm.rotation.z = Math.PI; mm.position.set(dx + 0.17, 0.764, -0.25); mm.userData.noOutline = true; G.add(mm); }
  // monitors: [z, yaw offset, kind]
  const mainTC = textCanvas(1024, 600, (x, w, hh, ...a) => drawBRMain(x, w, hh, ...a)); U.mainTC = mainTC;
  const leftTC = textCanvas(768, 450, (x, w, hh, ...a) => drawBRSide(x, w, hh, ...a)), rightTC = textCanvas(768, 450, (x, w, hh, ...a) => drawBRSide(x, w, hh, ...a)); U.leftTC = leftTC; U.rightTC = rightTC;
  const monitor = (pz, yaw, tc, sw, shh, py) => { const g = new THREE.Group(); g.position.set(-2.62, 0, pz); g.rotation.y = Math.PI / 2 + yaw; G.add(g);
    mesh(rbox(sw + 0.05, shh + 0.05, 0.035, 0.01), '#14121a', 0, py, 0, g, 3.5); mesh(rbox(sw * 0.5, shh * 0.5, 0.06, 0.02), '#1d1a26', 0, py, -0.04, g, 2.5);
    mesh(rbox(0.05, py - 0.76, 0.04), '#2a2638', 0, (py + 0.76) / 2 - 0.05, -0.06, g, 2); mesh(rbox(0.28, 0.015, 0.18, 0.006), '#2a2638', 0, 0.77, 0.0, g, 2);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(sw, shh), basic('#ffffff', { map: tc.t })); s.position.set(0, py, 0.019); s.userData.noOutline = true; g.add(s); mesh(rbox(0.06, 0.012, 0.01), basic('#3ff0ff'), sw / 2 - 0.06, py - shh / 2 - 0.012, 0.02, g, 0); return g; };
  monitor(-0.5, 0, mainTC, 0.82, 0.48, 1.16); monitor(-1.38, -0.42, leftTC, 0.58, 0.34, 1.1); monitor(0.38, 0.42, rightTC, 0.58, 0.34, 1.1);
  // LED strip glow behind the monitors (re-coloured per owner)
  U.leds = [-1.5, -1.0, -0.5, 0, 0.5].map(z => glow(G, x0 + 0.06, 1.18, z, '#b04aff', 0.9, 0.5));
  // keyboard (RGB) + mouse + headset + speakers
  const kbTC = textCanvas(512, 160, (x, w, hh, ph) => { x.fillStyle = '#0e0b16'; x.fillRect(0, 0, w, hh); for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) { const kw = (r === 4 && c > 4 && c < 10) ? 0 : 28; if (!kw) continue; x.fillStyle = `hsl(${(c * 18 + r * 10 + ph * 360) % 360},100%,${55 + (r === 2 ? 8 : 0)}%)`; x.fillRect(10 + c * 33, 8 + r * 30, kw, 24); }
    x.fillStyle = `hsl(${(ph * 360 + 90) % 360},100%,60%)`; x.fillRect(10 + 5 * 33, 8 + 4 * 30, 5 * 33 - 5, 24); }); kbTC.update(0); U.kbTC = kbTC;
  { const kb = new THREE.Group(); kb.position.set(-2.2, 0.765, -0.35); kb.rotation.y = Math.PI / 2; G.add(kb); U.kb = kb; mesh(rbox(0.5, 0.025, 0.16, 0.008), '#14121a', 0, 0.012, 0, kb, 2.5); const kp = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.15), basic('#ffffff', { map: kbTC.t })); kp.rotation.x = -Math.PI / 2; kp.position.y = 0.0255; kp.userData.noOutline = true; kb.add(kp); U.kbGlow = glow(kb, 0, 0.05, 0, '#b04aff', 0.7, 0.35); }
  mesh(rbox(0.07, 0.03, 0.11, 0.015), '#14121a', -2.15, 0.775, 0.25, G, 2); U.mouseGlow = glow(G, -2.15, 0.79, 0.25, '#3ff0ff', 0.18, 0.8);
  { const hs = new THREE.Group(); hs.position.set(-2.6, 0.76, 0.6); G.add(hs); mesh(cyl(0.012, 0.012, 0.3, 6), '#2a2638', 0, 0.15, 0, hs, 1.5); mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 16, Math.PI), '#14121a', 0, 0.3, 0, hs, 2).rotation.y = Math.PI / 2; for (const s of [-1, 1]) { mesh(cyl(0.05, 0.05, 0.04, 14).rotateX(Math.PI / 2), '#d7263d', 0, 0.22, s * 0.1, hs, 2); } }
  for (const sz of [-1.62, 0.62]) { mesh(rbox(0.12, 0.2, 0.12, 0.015), '#14121a', -2.6, 0.86, sz, G, 2.5); mesh(cyl(0.035, 0.035, 0.01, 12).rotateZ(Math.PI / 2), '#3a3550', -2.535, 0.89, sz, G, 1); }
  // energy cans, a mug, crisp packet, clock
  const canT = canvasTex(256, 128, (x, w, hh) => { x.fillStyle = '#0e0b16'; x.fillRect(0, 0, w, hh); x.fillStyle = '#3ff07a'; x.beginPath(); x.moveTo(140, 8); x.lineTo(100, 70); x.lineTo(130, 70); x.lineTo(110, 120); x.lineTo(160, 50); x.lineTo(132, 50); x.lineTo(150, 8); x.fill(); x.font = '800 34px Poppins'; x.fillText('VOLT', 168, 76); x.fillText('VOLT', 4, 76); });
  const canM = toon('#ffffff', { map: canT }); const can = (px, py, pz, rx = 0, rz = 0) => { const c = mesh(cyl(0.033, 0.033, 0.12, 14), canM, px, py, pz, G, 2); c.rotation.set(rx, Math.random() * 6, rz); mesh(cyl(0.028, 0.033, 0.012, 14), '#c9ccd6', 0, 0.065, 0, c, 0); return c; };
  can(-2.3, 0.825, -1.0); can(-2.42, 0.825, -1.12); can(-2.25, 0.825, 0.5); can(-2.55, 0.825, 0.32); can(-1.3, 0.035, 1.1, Math.PI / 2, 0.4); can(0.4, 0.035, 0.6, Math.PI / 2, -1.1); can(-0.9, 0.06, -0.9);
  mesh(cyl(0.045, 0.04, 0.1, 14), '#ff3fa8', -2.18, 0.815, -0.9, G, 2); mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 10), '#ff3fa8', -2.13, 0.815, -0.9, G, 1.5).rotation.y = Math.PI / 2;
  { const ck = textCanvas(256, 96, (x, w, hh, s) => { x.fillStyle = '#0a0410'; x.fillRect(0, 0, w, hh); x.fillStyle = '#ff2a3a'; x.font = '700 72px monospace'; x.textAlign = 'center'; x.fillText(s, w / 2, 74); }); ck.update('02:47'); U.clock = ck;
    const g = new THREE.Group(); g.position.set(-2.55, 0.8, -1.72 + 0.12); g.rotation.y = Math.PI / 2 + 0.5; G.add(g); mesh(rbox(0.2, 0.09, 0.07, 0.02), '#14121a', 0, 0, 0, g, 2); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.065), basic('#ffffff', { map: ck.t })); p.position.z = 0.036; p.userData.noOutline = true; g.add(p); glow(g, 0, 0, 0.08, '#ff2a3a', 0.25, 0.5); }
  // PC tower beyond the desk end, glass side facing the room, three RGB fans
  { const pc = new THREE.Group(); pc.position.set(-2.45, 0, 1.12); G.add(pc); mesh(rbox(0.5, 0.52, 0.24, 0.02), '#14121a', 0, 0.26, 0, pc, 3.5); mesh(new THREE.PlaneGeometry(0.42, 0.46), basic('#1a1036'), 0.251, 0.27, 0, pc, 0).rotation.y = Math.PI / 2;
    U.fans = []; for (const [fy, fz] of [[0.4, -0.05], [0.17, -0.05], [0.28, 0.06]].slice(0, 2)) { const f = new THREE.Group(); f.position.set(0.255, fy, fz); f.rotation.y = Math.PI / 2; pc.add(f); mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 20), basic('#ff3fa8'), 0, 0, 0, f, 0); const bl = new THREE.Group(); f.add(bl); for (let i = 0; i < 5; i++) { const b = mesh(rbox(0.055, 0.02, 0.004), '#3a3550', 0, 0, 0.004, bl, 0); b.position.set(Math.cos(i * 1.256) * 0.035, Math.sin(i * 1.256) * 0.035, 0.004); b.rotation.z = i * 1.256 + 0.5; } U.fans.push({ f, bl, g: glow(f, 0, 0, 0.05, '#ff3fa8', 0.35, 0.6) }); }
    mesh(rbox(0.2, 0.05, 0.12), '#3ff07a', 0.2, 0.06, 0.04, pc, 0).visible = false; mesh(cyl(0.012, 0.012, 0.01, 8).rotateZ(Math.PI / 2), basic('#3ff0ff'), 0.12, 0.5, 0.121, pc, 0).rotation.set(Math.PI / 2, 0, 0); }
  // cables from the desk to the wall
  { const C = (pts, col) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 30, 0.008, 5), col, 0, 0, 0, G, 0);
    C([[-2.7, 0.74, -0.5], [-2.72, 0.35, -0.4], [-2.74, 0.04, 0.2], [-2.6, 0.03, 0.95]], '#14121a'); C([[-2.6, 0.74, 0.38], [-2.7, 0.3, 0.6], [-2.55, 0.03, 1.0]], '#2a2638'); C([[-2.15, 0.77, 0.25], [-2.05, 0.7, 0.35], [-2.1, 0.4, 0.6], [-2.3, 0.05, 0.9]], '#14121a'); }

  // ---------- gaming chair (pivots in state) ----------
  { const ch = new THREE.Group(); ch.position.set(-1.45, 0, 0.3); G.add(ch); U.chair = ch; const top = new THREE.Group(); ch.add(top); U.chairTop = top;
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; const leg = mesh(rbox(0.3, 0.035, 0.05, 0.01), '#14121a', Math.cos(a) * 0.15, 0.08, Math.sin(a) * 0.15, ch, 2); leg.rotation.y = -a; mesh(sph(0.03, 8), '#2a2638', Math.cos(a) * 0.29, 0.03, Math.sin(a) * 0.29, ch, 1.5); }
    mesh(cyl(0.03, 0.03, 0.34, 10), '#9a9aa8', 0, 0.26, 0, ch, 2);
    U.stripeM = toon('#d7263d');
    mesh(rbox(0.52, 0.09, 0.5, 0.04), '#1a1822', 0, 0.47, 0, top, 3.5); for (const s of [-1, 1]) { mesh(rbox(0.07, 0.12, 0.48, 0.03), U.stripeM, s * 0.25, 0.51, 0, top, 3); mesh(rbox(0.05, 0.22, 0.05), '#14121a', s * 0.3, 0.6, 0.02, top, 2); mesh(rbox(0.09, 0.035, 0.3, 0.012), '#1a1822', s * 0.3, 0.72, 0.03, top, 2.5); }
    const back = new THREE.Group(); back.position.set(0, 0.5, -0.25); back.rotation.x = -0.12; top.add(back); U.chairBack = back;
    mesh(rbox(0.5, 0.95, 0.1, 0.05), '#1a1822', 0, 0.5, 0, back, 4); for (const s of [-1, 1]) mesh(rbox(0.08, 0.9, 0.12, 0.04), U.stripeM, s * 0.25, 0.48, 0.0, back, 3); mesh(rbox(0.24, 0.12, 0.06, 0.04), U.stripeM, 0, 0.86, 0.06, back, 2.5);
    for (let i = 0; i < 3; i++) mesh(rbox(0.36, 0.018, 0.02), '#2a2638', 0, 0.3 + i * 0.13, 0.055, back, 0); }

  // ---------- bed at the back right: x 1.7..2.78, z -2.98..-0.95 ----------
  { const bx = 2.22, bz = -1.95; mesh(rbox(1.12, 0.3, 2.1, 0.03), '#3a2a2e', bx, 0.15, bz, G, 4); mesh(rbox(1.12, 0.7, 0.08, 0.03), '#3a2a2e', bx, 0.55, -2.94, G, 4); mesh(rbox(1.04, 0.16, 2.0, 0.06), '#e8e4f0', bx, 0.38, bz, G, 3.5);
    const duv = mesh(rbox(1.14, 0.16, 1.4, 0.08), '#2bb6a8', bx - 0.02, 0.5, bz + 0.3, G, 4); duv.rotation.z = 0.04; duv.rotation.y = 0.05;
    for (const [lx, lz, s] of [[-0.25, 0.1, 0.22], [0.15, 0.45, 0.2], [0.2, -0.2, 0.18], [-0.1, 0.7, 0.16]]) { const l = mesh(sph(s, 12), '#2bb6a8', bx + lx, 0.55, bz + 0.3 + lz, G, 3.5); l.scale.y = 0.45; }
    mesh(rbox(0.95, 0.03, 0.03), '#1f8a80', bx, 0.6, bz - 0.35, G, 0); for (let i = 0; i < 8; i++) mesh(rbox(0.04, 0.005, 1.3), '#f4efe4', bx - 0.45 + i * 0.13, 0.582, bz + 0.3, G, 0).visible = false;
    const pil = mesh(rbox(0.7, 0.14, 0.38, 0.07), '#f4f2fa', bx, 0.52, -2.68, G, 3.5); pil.rotation.z = -0.08; pil.rotation.x = 0.2;
    // controller + hoodie on the bed
    { const c = new THREE.Group(); c.position.set(bx - 0.25, 0.6, bz + 0.65); c.rotation.y = 0.6; G.add(c); mesh(rbox(0.16, 0.035, 0.09, 0.02), '#14121a', 0, 0, 0, c, 2); for (const s of [-1, 1]) mesh(sph(0.035, 8), '#14121a', s * 0.07, -0.005, 0.03, c, 2); mesh(sph(0.012, 6), basic('#3ff0ff'), 0, 0.02, -0.02, c, 0); }
    const hood = mesh(rbox(0.5, 0.06, 0.4, 0.04), '#d7263d', bx + 0.1, 0.62, bz + 0.05, G, 3); hood.rotation.y = -0.5; mesh(rbox(0.1, 0.05, 0.4, 0.03), '#d7263d', bx + 0.32, 0.6, bz + 0.25, G, 2.5).rotation.y = 0.4;
    // bedside table + lamp off + phone glowing
    mesh(rbox(0.4, 0.45, 0.38, 0.02), '#4a3a3e', 1.4, 0.225, -2.75, G, 3.5); mesh(rbox(0.3, 0.02, 0.02), '#c9ccd6', 1.4, 0.3, -2.555, G, 0); mesh(rbox(0.08, 0.008, 0.15, 0.01), '#14121a', 1.35, 0.46, -2.72, G, 1.5); U.phone = mesh(new THREE.PlaneGeometry(0.065, 0.13), basic('#3a6ac8'), 1.35, 0.466, -2.72, G, 0); U.phone.rotation.x = -Math.PI / 2;
    mesh(cyl(0.05, 0.07, 0.04, 12), '#ffcf3f', 1.5, 0.47, -2.82, G, 2); mesh(cyl(0.05, 0.03, 0.2, 10), toon('#ff6a3a', { transparent: true, opacity: 0.85 }), 1.5, 0.6, -2.82, G, 2); U.lava = glow(G, 1.5, 0.62, -2.76, '#ff6a3a', 0.5, 0.6); mesh(cyl(0.03, 0.05, 0.05, 10), '#ffcf3f', 1.5, 0.725, -2.82, G, 1.5); }

  // ---------- bookshelf in the back-left corner ----------
  { const sx = -2.35, sz = -2.78; mesh(rbox(0.85, 1.75, 0.03, 0.01), '#2a2234', sx, 0.875, sz - 0.185, G, 3); for (const s of [-1, 1]) mesh(rbox(0.035, 1.75, 0.4, 0.01), '#4a3c5a', sx + s * 0.41, 0.875, sz, G, 3.5); mesh(rbox(0.85, 0.035, 0.4, 0.01), '#4a3c5a', sx, 1.75, sz, G, 3);
    for (let i = 0; i < 4; i++) mesh(rbox(0.8, 0.03, 0.38), '#4a3c5a', sx, 0.3 + i * 0.42, sz + 0.0, G, 2); mesh(rbox(0.8, 0.28, 0.38), '#4a3c5a', sx, 0.14, sz, G, 2.5);
    const r = rng(31); for (let s = 0; s < 4; s++) { let px = sx - 0.36; while (px < sx + 0.33) { const bw = 0.03 + r() * 0.05, bh = 0.18 + r() * 0.16; const b = mesh(rbox(bw, bh, 0.26, 0.004), ['#d7263d', '#2f6fe0', '#3ff07a', '#ffcf3f', '#b04aff', '#3ff0ff', '#f4efe4', '#ff7a3a'][Math.floor(r() * 8)], px + bw / 2, 0.315 + s * 0.42 + bh / 2, sz + 0.04, G, 1.5); if (r() < 0.12) b.rotation.z = 0.25; px += bw + 0.008; } }
    // console + figure on top
    mesh(rbox(0.36, 0.08, 0.26, 0.02), '#f4f2fa', sx - 0.1, 1.79, sz, G, 2.5); mesh(rbox(0.1, 0.006, 0.01), basic('#3ff0ff'), sx - 0.1, 1.795, sz + 0.13, G, 0); mesh(cyl(0.05, 0.06, 0.18, 10), '#ff3fa8', sx + 0.25, 1.84, sz, G, 2); mesh(sph(0.06, 10), '#ffcf3f', sx + 0.25, 1.97, sz, G, 2); }

  // ---------- wardrobe on the right wall near the front ----------
  { const wx = x1 - 0.3, wz = 1.4; mesh(rbox(0.58, 2.05, 1.2, 0.02), '#e8e0d0', wx, 1.025, wz, G, 4); mesh(rbox(0.02, 1.95, 0.005), '#9a9088', wx - 0.29, 1.03, wz, G, 0); for (const s of [-1, 1]) mesh(rbox(0.03, 0.18, 0.03, 0.01), '#9a9088', wx - 0.3, 1.1, wz + s * 0.06, G, 1.5);
    const st = canvasTex(200, 200, (x, w, hh) => { x.fillStyle = '#ff3b4a'; x.beginPath(); x.arc(100, 100, 90, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.fillText('KEEP', 100, 92); x.fillText('OUT', 100, 146); }); const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), basic('#ffffff', { map: st, transparent: true })); sp.position.set(wx - 0.295, 1.6, wz + 0.3); sp.rotation.y = -Math.PI / 2; sp.userData.noOutline = true; G.add(sp); }

  // ---------- floor mess ----------
  { const pile = (px, pz, col, s = 1) => { for (let i = 0; i < 3; i++) { const m = mesh(sph(0.16 * s, 10), [col, '#2a2b33', '#5a6a8a'][i], px + (i - 1) * 0.12 * s, 0.05, pz + (i % 2) * 0.08, G, 3); m.scale.set(1.3, 0.35, 1); m.rotation.y = i; } };
    pile(0.3, -0.4, '#d7263d'); pile(1.2, 0.4, '#2f6fe0', 0.9); pile(-0.4, 1.7, '#3ff07a', 0.8);
    // pizza box, open, with two slices
    const pz = new THREE.Group(); pz.position.set(0.5, 0, 1.0); pz.rotation.y = 0.3; G.add(pz); mesh(rbox(0.42, 0.04, 0.42, 0.005), '#c8a06a', 0, 0.02, 0, pz, 2.5); const lid = mesh(rbox(0.42, 0.42, 0.01, 0.004), '#c8a06a', 0, 0.21, -0.22, pz, 2.5); lid.rotation.x = -0.3;
    for (const a of [0.2, 1.3]) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12, a, 0.8), toon('#ffb03f')); s.rotation.x = -Math.PI / 2; s.position.y = 0.045; s.userData.noOutline = true; pz.add(s); for (let k = 0; k < 2; k++) mesh(cyl(0.02, 0.02, 0.006, 8), '#d7263d', Math.cos(a + 0.4) * (0.06 + k * 0.05), 0.05, -Math.sin(a + 0.4) * (0.06 + k * 0.05), pz, 0); }
    // backpack + trainers + bin
    mesh(rbox(0.3, 0.4, 0.18, 0.06), '#3a3e8a', 1.25, 0.2, -0.75, G, 3.5); mesh(rbox(0.22, 0.12, 0.06, 0.03), '#2a2e6a', 1.25, 0.15, -0.65, G, 2);
    for (const [sx2, sz2, r] of [[0.8, 1.9, 0.4], [0.95, 1.95, 0.9]]) { const s = mesh(rbox(0.11, 0.08, 0.27, 0.035), '#f4f2fa', sx2, 0.04, sz2, G, 2.5); s.rotation.y = r; mesh(rbox(0.115, 0.02, 0.275, 0.008), '#d7263d', sx2, 0.012, sz2, G, 0).rotation.y = r; }
    mesh(cyl(0.14, 0.12, 0.3, 14), '#2a2638', -0.2, 0.15, -2.75, G, 3); for (let i = 0; i < 3; i++) mesh(sph(0.05, 8), '#f4efe4', -0.24 + i * 0.05, 0.31, -2.75 + (i % 2) * 0.04, G, 1.5);
    // rug
    { const rugT = canvasTex(256, 256, (x, w, hh) => { x.fillStyle = '#1a1838'; x.fillRect(0, 0, w, hh); for (let i = 0; i < 5; i++) { x.strokeStyle = ['#b04aff', '#3ff0ff', '#ff3fa8', '#ffcf3f', '#3ff07a'][i]; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, hh / 2, 20 + i * 22, 0, 7); x.stroke(); } }); const rug = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), toon('#ffffff', { map: rugT })); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.6, 0.006, 0.6); rug.receiveShadow = true; rug.userData.noOutline = true; G.add(rug); }
  }
  // ceiling lamp shade (off) + smoke detector
  mesh(cyl(0.006, 0.006, 0.2, 4), '#ece6f4', 0.3, h - 0.1, 0.4, G, 0); { const s = mesh(cyl(0.16, 0.2, 0.16, 16, 1, true), toon('#ffcf3f', { side: THREE.DoubleSide }), 0.3, h - 0.26, 0.4, G, 3); } mesh(cyl(0.07, 0.07, 0.03, 12), '#f4f2fa', 1.2, h - 0.015, 0.5, G, 1.5);
  // door on the right wall, ajar, with a dressing gown hook
  { mesh(rbox(0.05, 2.05, 0.9, 0.01), '#f4efe4', x1 - 0.03, 1.025, 2.35, G, 3.5); mesh(sph(0.035, 8), '#c9ccd6', x1 - 0.07, 1.0, 2.0, G, 1.5); mesh(rbox(0.06, 0.7, 0.3, 0.06), '#5a3fd6', x1 - 0.08, 1.45, 2.5, G, 3); }
}
const BRCARD = { teen: makeCard(BEDROOM, 'teen', 1.62), teen2: makeCard(BEDROOM, 'teen2', 1.64), kelley: makeCard(BEDROOM, 'kelley', 1.7) };
SETDEF.bedroom = {
  state(t) {
    const U = BEDROOM.userData, wales = WT(9, 'Wales'), b9 = VB(9), b12 = VB(12);
    const who = t >= wales && t < b12 ? 'kelley' : t >= b9 && t < wales ? 'teen2' : 'teen';
    // ---- re-dress per owner ----
    const ledCol = who === 'kelley' ? '#ff2a3a' : who === 'teen2' ? '#ffd400' : '#b04aff';
    U.swapTC.update(who === 'kelley' ? 'cymru' : who === 'teen2' ? 'norwich' : 'space');
    U.ledL.color.set(ledCol); U.leds.forEach((g, i) => { g.material.color.set(ledCol); g.material.opacity = 0.42 + 0.12 * Math.sin(t * 2 + i); }); U.stripeM.color.set(who === 'kelley' ? '#2f6fe0' : who === 'teen2' ? '#00a650' : '#d7263d');
    U.clock.update(who === 'kelley' ? '23:12' : who === 'teen2' ? '01:05' : (Math.floor(t / 60) % 2 ? '02:48' : '02:47'));
    // ---- screens ----
    let mode = 'rows', k = 0, k2 = 0, side = 'code', right = 'graph';
    if (t < VB(1)) { const tw = WT(0, 'walked'); if (t < tw) { mode = 'type'; k = clamp(t / Math.max(0.5, tw - 0.3)); } else mode = 'rows'; }
    else if (inB(t, 1)) { mode = 'code'; right = 'graph'; }
    else if (inB(t, 2)) { const ta = WT(2, 'answering'); if (t < ta) { mode = 'type'; k = clamp((t - VB(2)) / Math.max(0.5, ta - VB(2) - 0.4)); } else { mode = 'connected'; k = clamp((t - ta) / 1.2); } }
    else if (inB(t, 5)) { mode = 'download'; k = sstep(VB(5) + 0.3, WT(5, 'customers') + 0.2, t); const tb = WT(5, 'bank'); k2 = t >= tb - 0.3 ? clamp((t - tb + 0.3) / 1.4) : 0; }
    else if (t >= b9 && t < wales) { mode = 'forum'; k = clamp((t - b9) / Math.max(0.5, wales - b9)); right = 'chat'; }
    else if (t >= wales && t < b12) { mode = 'email'; const ts = VB(10) - 0.6; k = clamp((t - wales - 0.2) / Math.max(0.6, ts - wales - 0.6)); k2 = t >= ts ? 1 : 0; right = 'chat'; }
    U.mainTC.update(mode, +(t.toFixed(2)), +k.toFixed(3), +k2.toFixed(3));
    U.leftTC.update(side, +(t.toFixed(2)), ledCol === '#ffd400' ? '#ffd400' : '#3ff07a'); U.rightTC.update(right, +(t.toFixed(2)), ledCol);
    U.kbTC.update(+((t * 0.25) % 1).toFixed(2)); U.kbGlow.material.color.set(ledCol);
    // monitor light flicker, brighter on the green banner
    const ban = mode === 'connected' ? 1 : 0; U.monL.color.set(ban ? '#5affa0' : mode === 'email' ? '#ffffff' : '#5aa8ff'); U.monL.intensity = 7 + Math.sin(t * 23) * 0.4 + Math.sin(t * 7.3) * 0.5 + ban * 3; U.faceL.intensity = 2.4 + Math.sin(t * 19) * 0.25 + ban * 1.5;
    U.fans.forEach((f, i) => { f.bl.rotation.z = -t * 14 - i; f.g.material.color.setHSL(((t * 0.12 + i * 0.2) % 1), 1, 0.6); f.f.children[0].material.color.setHSL(((t * 0.12 + i * 0.2) % 1), 1, 0.6); });
    U.fairy.forEach((g, i) => { g.material.opacity = 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7)); });
    U.rain.forEach((r, i) => { r.material.map.offset.y = (t * (1.6 + i * 0.5)) % 1; r.material.map.offset.x = -t * 0.05; });
    U.lava.material.opacity = 0.5 + 0.15 * Math.sin(t * 1.3); U.phone.material.color.set(Math.floor(t / 4) % 3 === 0 ? '#3ff07a' : '#3a6ac8');
    // ---- the person in the chair ----
    Object.values(BRCARD).forEach(hideCard); const c = BRCARD[who], ch = U.chair;
    let yaw = 0.55 + Math.sin(t * 0.7) * 0.08, spin = 0, lean = 0.06 + Math.sin(t * 1.3) * 0.02, back = -0.12;
    const tap = (ph) => [1.2 + 0.12 * Math.max(0, Math.sin(t * 17 + ph)), 1.0 + 0.1 * Math.sin(t * 17 + ph)];
    let P = { sit: 1, armR: tap(0), armL: tap(1.7), expr: 'neutral', blink: blinkAt(t, 0.4) };
    if (who === 'teen') {
      if (t < VB(1)) { P.expr = t > WT(0, 'teenagers') - 0.1 && t < WT(0, 'walked') ? 'smug' : 'neutral'; if (t > WT(0, 'forgot')) { P.expr = 'smug'; P.armR = [0.4, 0.3]; P.armL = tap(1); lean = 0.12; } }
      else if (inB(t, 1)) { P.expr = 'smug'; }
      else if (inB(t, 2)) { const ta = WT(2, 'answering'); if (t >= ta) { const a = t - ta; P.expr = 'delighted'; if (a < 1.6) { P.armR = [2.7 + 0.15 * Math.sin(a * 16), 0.3 + 0.3 * Math.abs(Math.sin(a * 8))]; P.armL = [0.5, 0.4]; spin = sstep(0.05, 0.9, a) * Math.PI * 2; } else { P.armR = [0.6, 0.6]; P.armL = tap(1); } lean = 0.02; } else P.expr = 'neutral'; }
      else if (inB(t, 5)) { const a = t - VB(5); P.expr = a < 1 ? 'neutral' : k2 > 0 ? 'shocked' : 'delighted'; lean = 0.14 + 0.03 * Math.sin(t * 3); P.armR = [0.9, 1.2]; P.armL = [0.35, 0.3]; if (k2 > 0) { P.armR = [2.4, 0.4]; P.armL = [2.4, 0.4]; } }
      else if (t >= b12) { const tt = WT(12, 'teenagers'); if (t >= tt) { const a = sstep(tt, tt + 0.7, t); lean = lerp(0.06, -0.16, a); back = lerp(-0.12, -0.42, a); P.armR = [lerp(1.2, 2.75, a), lerp(1.0, 2.3, a)]; P.armL = [lerp(1.2, 2.75, a), lerp(1.0, 2.3, a)]; P.expr = 'smug'; yaw = 0.55 + Math.sin(t * 0.9) * 0.18; } else P.expr = 'smug'; }
      else { P.expr = Math.sin(t * 0.5) > 0.3 ? 'smug' : 'neutral'; }
    } else if (who === 'teen2') { const a = t - b9; P.expr = a < 0.6 ? 'happy' : 'delighted'; P.talk = 0.5 + 0.5 * Math.sin(t * 13); P.armL = [1.5 + 0.1 * Math.sin(t * 6), 0.2]; P.armR = a < 0.8 ? tap(0) : [2.3 + 0.2 * Math.sin(t * 9), 0.4]; lean = -0.05 + 0.04 * Math.sin(t * 9); yaw = 0.55 + Math.sin(t * 2.4) * 0.22; }
    else { const ts = VB(10) - 0.6; P.expr = t > ts ? 'smug' : 'annoyed'; lean = t > ts ? -0.04 : 0.13; if (t > ts) { P.armR = [0.4, 0.3]; P.armL = [0.4, 0.3]; } }
    ch.rotation.y = yaw + spin; U.chairBack.rotation.x = back; P.lean = lean;
    const f = V(Math.sin(ch.rotation.y), 0, Math.cos(ch.rotation.y)); c.spin = spin; showCard(c, V(ch.position.x + f.x * 0.06, 0.0, ch.position.z + f.z * 0.06), P);
  },
  off() { Object.values(BRCARD).forEach(hideCard); },
  cams: {
    wide: { p: V(1.7, 1.75, 2.7), l: V(-1.3, 1.1, -0.55), fov: 58 }, wideB: { p: V(1.0, 1.5, 1.9), l: V(-1.4, 1.0, -0.3), fov: 54 },
    screen: { p: V(-0.82, 1.22, -0.5), l: V(-2.62, 0.98, -0.5), fov: 50 }, screenB: { p: V(-1.12, 1.2, -0.5), l: V(-2.62, 1.0, -0.5), fov: 46 },
    ots: { p: V(-0.7, 1.5, 1.6), l: V(-2.35, 1.0, -0.6), fov: 46 }, otsB: { p: V(-1.0, 1.42, 1.25), l: V(-2.45, 1.05, -0.6), fov: 42 },
    face: { p: V(-0.3, 1.2, 1.85), l: V(-1.45, 0.92, 0.3), fov: 40 }, faceB: { p: V(-0.7, 1.15, 1.35), l: V(-1.45, 0.98, 0.3), fov: 32 },
    low: { p: V(-0.4, 0.35, 1.9), l: V(-1.5, 1.05, -0.1), fov: 56 }, lowB: { p: V(-0.7, 0.3, 1.5), l: V(-1.6, 1.15, -0.2), fov: 52 },
    window: { p: V(0.1, 1.35, 0.9), l: V(1.4, 1.3, -3.0), fov: 56 }, windowB: { p: V(0.7, 1.45, -0.7), l: V(1.3, 1.5, -3.0), fov: 50 },
    room: { p: V(-0.3, 1.75, 2.75), l: V(0.1, 1.0, -3.0), fov: 58 }, roomB: { p: V(-0.2, 1.6, 1.9), l: V(0.1, 1.05, -3.0), fov: 54 },
    high: { p: V(0.6, 2.35, 1.9), l: V(-1.5, 0.55, -0.3), fov: 56 }, highB: { p: V(0.0, 2.3, 1.3), l: V(-1.6, 0.6, -0.2), fov: 50 },
    desk: { p: V(-1.2, 1.15, 1.6), l: V(-2.35, 0.85, -0.4), fov: 50 }, deskB: { p: V(-1.45, 1.05, 1.0), l: V(-2.35, 0.85, -0.6), fov: 46 },
  },
  fog: new THREE.Fog('#1a1236', 9, 30), warm: 0,
};
