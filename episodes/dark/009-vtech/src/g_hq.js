
// ---------- HQ: the Gaming Control Board lab (beat 6) that doubles as the FBI room (hook, beat 8) ----------
const pcbTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#1f6a3a'; x.fillRect(0, 0, w, h); const r = rng(77); x.strokeStyle = '#c9a43a'; x.lineWidth = 3;
  for (let i = 0; i < 70; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 3; k++) { if (r() < 0.5) px += (r() - 0.5) * 160; else py += (r() - 0.5) * 160; x.lineTo(px, py); } x.stroke(); x.fillStyle = '#e8c35a'; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); }
  for (let i = 0; i < 14; i++) { x.fillStyle = '#14121a'; const cw = 30 + r() * 60, ch = 20 + r() * 40; x.fillRect(r() * (w - cw), r() * (h - ch), cw, ch); } });
SCR.vp = textCanvas(1024, 768, () => {});
{ const G = HQ, x0 = -4, x1 = 4, z0 = -4, z1 = 4, h = 3.2;
  const wallM = toon('#ffffff', { map: canvasTex(512, 512, (x, w, h2) => { x.fillStyle = '#3a4258'; x.fillRect(0, 0, w, h2); x.fillStyle = '#323a4f'; x.fillRect(0, h2 * 0.62, w, h2 * 0.38); x.fillStyle = '#272d3e'; x.fillRect(0, h2 * 0.6, w, 10); const r = rng(71); for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.07})`; x.fillRect(r() * w, r() * h2, 2, 2); } }, true) });
  shell(G, { x0, x1, z0, z1, h, wall: wallM, floor: toon('#ffffff', { map: carpetTex }), ceil: '#20243a' });
  G.add(new THREE.HemisphereLight('#9fb0ff', '#2a2030', 0.9));
  const top = new THREE.DirectionalLight('#dfe6ff', 1.2); top.position.set(2, 8, 4); top.target.position.set(0, 0, -1); top.castShadow = true; top.shadow.mapSize.set(1536, 1536); Object.assign(top.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); top.shadow.bias = -0.0004; G.add(top, top.target);
  const scrL = new THREE.PointLight('#5fd0ff', 6, 7, 1.4); scrL.position.set(0, 1.9, -3.0); G.add(scrL);
  const benchL = new THREE.PointLight('#fff0d8', 5, 5, 1.4); benchL.position.set(0, 2.7, 1.6); G.add(benchL);
  const chipL = new THREE.PointLight('#3ff07a', 0, 2.2, 1.5); chipL.position.set(0.2, 1.3, 1.1); G.add(chipL); G.userData.chipL = chipL;
  for (const lz of [-2, 1]) { mesh(rbox(2.6, 0.05, 0.35, 0.01), '#cfd6e6', 0, h - 0.03, lz, G, 3); mesh(new THREE.PlaneGeometry(2.5, 0.28), basic('#f4f8ff'), 0, h - 0.06, lz, G, 0).rotation.x = Math.PI / 2; }
  { const tc = textCanvas(1024, 585, () => {}); SCR.wall = tc; mesh(rbox(4.5, 2.6, 0.12, 0.03), '#14121a', 0, 1.85, z0 + 0.07, G, 4.5); const p = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.45), basic('#ffffff', { map: tc.t })); p.position.set(0, 1.85, z0 + 0.135); p.userData.noOutline = true; G.add(p); glow(G, 0, 1.85, z0 + 0.6, '#5fd0ff', 6, 0.18); }
  { const tc = textCanvas(512, 512, (x, w, h2, which) => { x.clearRect(0, 0, w, h2); x.fillStyle = which === 'gcb' ? '#1f3a5a' : '#14213d'; x.beginPath(); x.arc(256, 230, 200, 0, 7); x.fill(); x.lineWidth = 16; x.strokeStyle = '#e8c35a'; x.stroke(); x.fillStyle = '#e8c35a'; x.textAlign = 'center';
      if (which === 'gcb') { x.font = '900 70px Poppins'; x.fillText('NEVADA', 256, 200); x.font = '800 34px Poppins'; x.fillText('GAMING CONTROL', 256, 252); x.fillText('BOARD', 256, 294); x.fillStyle = '#ffffff'; x.font = '800 36px Poppins'; x.fillText('ENFORCEMENT LAB', 256, 490); }
      else { x.font = '900 130px Poppins'; x.font = '900 92px Poppins'; x.fillText('POLICE', 256, 235); x.font = '800 34px Poppins'; x.fillText('CYBER CRIME UNIT', 256, 290); x.fillText('LONDON', 256, 330); x.fillStyle = '#ffffff'; x.font = '800 40px Poppins'; x.fillText('OPERATION', 256, 490); } }); tc.update('fbi'); SCR.emblem = tc;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), basic('#ffffff', { map: tc.t, transparent: true })); p.position.set(-3.1, 2.0, z0 + 0.02); p.userData.noOutline = true; G.add(p); }
  { const bl = new THREE.PointLight('#fff0d8', 4, 4, 1.4); bl.position.set(2.6, 2.5, -0.4); G.add(bl); const tc = textCanvas(1024, 640, () => {}); SCR.board = tc; const g = new THREE.Group(); g.position.set(x1 - 0.04, 1.7, -0.4); g.rotation.y = -Math.PI / 2; G.add(g);
    mesh(rbox(3.4, 2.1, 0.06, 0.02), '#6a4a2a', 0, 0, -0.03, g, 4); const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), toon('#ffffff', { map: tc.t })); p.position.z = 0.005; p.userData.noOutline = true; g.add(p); }
  // two desks at the back
  { const tc = textCanvas(512, 320, () => {}); SCR.desk = tc;
    for (const [dx, dz] of [[-2.3, -2.0], [2.3, -2.0]]) { const d = new THREE.Group(); d.position.set(dx, 0, dz); G.add(d);
      mesh(rbox(1.5, 0.06, 0.8, 0.02), '#4a4f63', 0, 0.75, 0, d, 4.5); for (const s of [-1, 1]) mesh(rbox(0.06, 0.73, 0.7), '#2e3242', s * 0.7, 0.37, 0, d, 3.5);
      mesh(rbox(0.62, 0.38, 0.04, 0.01), '#14121a', 0, 1.12, -0.22, d, 3); mesh(rbox(0.05, 0.2, 0.05), '#14121a', 0, 0.86, -0.24, d, 2);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.34), basic('#ffffff', { map: tc.t })); p.position.set(0, 1.12, -0.198); p.userData.noOutline = true; d.add(p);
      mesh(rbox(0.4, 0.02, 0.14), '#2a2a30', 0, 0.79, 0.12, d, 2); for (let k = 0; k < 3; k++) mesh(rbox(0.22, 0.004, 0.3), '#f4efe4', -0.5, 0.785 + k * 0.006, 0.1, d, 0); } }
  // the workbench with the opened Game King
  { const b = new THREE.Group(); b.position.set(0, 0, 0.9); G.add(b); G.userData.bench = b;
    mesh(rbox(2.8, 0.08, 1.0, 0.02), '#8a8f9e', 0, 0.9, 0, b, 4.5); for (const sx of [-1.3, 1.3]) for (const sz of [-0.42, 0.42]) mesh(rbox(0.07, 0.88, 0.07), '#3a3e4a', sx, 0.44, sz, b, 3);
    mesh(rbox(2.6, 0.04, 0.8), '#4a4f63', 0, 0.25, 0, b, 3);
    // cabinet standing at the left end of the bench, door swung open
    const cab = new THREE.Group(); cab.position.set(-0.85, 0.94, -0.1); b.add(cab); mesh(rbox(0.62, 1.3, 0.04, 0.01), '#2a2f6a', 0, 0.65, -0.23, cab, 4); for (const sx of [-0.29, 0.29]) mesh(rbox(0.04, 1.3, 0.5, 0.01), '#2a2f6a', sx, 0.65, 0, cab, 4); for (const sy of [0.02, 1.28]) mesh(rbox(0.62, 0.04, 0.5, 0.01), '#2a2f6a', 0, sy, 0, cab, 4); mesh(new THREE.PlaneGeometry(0.54, 1.22), toon('#4a5068'), 0, 0.65, -0.205, cab, 0); const cl = new THREE.PointLight('#9fe0ff', 2.5, 1.6, 1.5); cl.position.set(0, 0.7, 0.5); cab.add(cl);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.33), basic('#ffffff', { map: SCR.vp.t })); scr.position.set(0, 0.95, 0.26); scr.userData.noOutline = true;
    const door = new THREE.Group(); door.position.set(-0.31, 0, 0.26); cab.add(door); mesh(rbox(0.62, 1.3, 0.05, 0.02), '#2a2f6a', 0.31, 0.65, 0, door, 4); scr.position.set(0.31, 0.95, 0.03); door.add(scr); G.userData.door = door;
    for (let i = 0; i < 4; i++) { mesh(rbox(0.44, 0.04, 0.3), ['#5a6070', '#8a8f9e'][i % 2], 0, 0.3 + i * 0.25, 0.1, cab, 2); mesh(rbox(0.3, 0.12, 0.02), i % 2 ? '#1f6a3a' : '#2f6fe0', 0, 0.38 + i * 0.25, 0.24, cab, 1.5); }
    // logic tray pulled out onto the bench, the memory chip glowing
    const tray = new THREE.Group(); tray.position.set(0.25, 0.94, 0.05); b.add(tray); G.userData.tray = tray; mesh(rbox(0.9, 0.05, 0.6, 0.01), '#9aa0ae', 0, 0.025, 0, tray, 3);
    const pcb = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.52), toon('#ffffff', { map: pcbTex })); pcb.rotation.x = -Math.PI / 2; pcb.position.y = 0.054; pcb.userData.noOutline = true; tray.add(pcb);
    const chip = mesh(rbox(0.16, 0.035, 0.07, 0.006), '#14121a', 0.12, 0.07, 0.08, tray, 2.5); G.userData.chip = chip; for (let i = 0; i < 8; i++) for (const s of [-1, 1]) mesh(rbox(0.008, 0.01, 0.02), '#c9ccd6', 0.12 - 0.07 + i * 0.02, 0.06, 0.08 + s * 0.045, tray, 0);
    { const tc = textCanvas(256, 96, (x, w, hh) => { x.fillStyle = '#f4efe4'; x.fillRect(0, 0, w, hh); x.fillStyle = '#14121a'; x.font = '900 40px monospace'; x.textAlign = 'center'; x.fillText('GAME', w / 2, 42); x.fillText('CODE', w / 2, 84); }); tc.update(); const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.034), basic('#ffffff', { map: tc.t })); lb.rotation.x = -Math.PI / 2; lb.position.set(0.12, 0.089, 0.08); lb.userData.noOutline = true; tray.add(lb); }
    G.userData.chipGlow = glow(tray, 0.12, 0.12, 0.08, '#3ff07a', 0.5, 0);
    // chip reader + laptop with the hex dump
    mesh(rbox(0.3, 0.08, 0.2, 0.02), '#2a2a30', 0.85, 0.98, 0.2, b, 2.5); mesh(cyl(0.008, 0.008, 0.5, 4).rotateZ(1.2), '#14121a', 0.62, 0.99, 0.16, b, 0);
    const lap = new THREE.Group(); lap.position.set(0.95, 0.94, -0.12); lap.rotation.y = -0.35; b.add(lap); mesh(rbox(0.6, 0.025, 0.4, 0.01), '#3a3e48', 0, 0.012, 0, lap, 3); const lid = new THREE.Group(); lid.position.set(0, 0.025, -0.2); lid.rotation.x = -0.25; lap.add(lid); mesh(rbox(0.6, 0.4, 0.02, 0.01), '#3a3e48', 0, 0.2, 0, lid, 3);
    const tc = textCanvas(640, 420, () => {}); SCR.lap = tc; const lp = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), basic('#ffffff', { map: tc.t })); lp.position.set(0, 0.2, 0.012); lp.userData.noOutline = true; lid.add(lp);
    for (let i = 0; i < 6; i++) mesh(rbox(0.05, 0.02, 0.02), ['#d7263d', '#ffcf3f', '#2f6fe0'][i % 3], -0.3 + i * 0.07, 0.96, 0.38, b, 1); mesh(rbox(0.2, 0.04, 0.12), '#ffcf3f', -0.2, 0.96, 0.35, b, 2);
  }
  for (const fx of [-3.6, -3.0]) { mesh(rbox(0.55, 1.3, 0.6, 0.02), '#5a6070', fx, 0.65, 3.4, G, 4); for (let k = 0; k < 3; k++) mesh(rbox(0.2, 0.03, 0.03), '#c9ccd6', fx, 1.1 - k * 0.4, 3.08, G, 1.5); }
  mesh(rbox(0.35, 1.0, 0.35), '#e8eef8', x0 + 0.3, 0.5, 2.6, G, 3.5); mesh(cyl(0.16, 0.16, 0.45, 14), toon('#7fc8ff', { transparent: true, opacity: 0.8 }), x0 + 0.3, 1.24, 2.6, G, 3);
}
const HCARD = { d1: makeCard(HQ, 'analyst', 1.74), d2: makeCard(HQ, 'cowork1', 1.66), d3: makeCard(HQ, 'admin2', 1.78), boss: makeCard(HQ, 'ukCop', 1.8) };
HQ.userData.bench.visible = false; HQ.add(new THREE.HemisphereLight('#c8d4ff', '#3a3040', 1.6));
function hqWall(x, w, h, t, k) { // the trace: TalkTalk -> servers abroad -> home broadband lines in the UK
  x.fillStyle = '#0b1020'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f6fe0'; x.fillRect(0, 0, w, 60); x.fillStyle = '#fff'; x.font = '900 32px Poppins'; x.textAlign = 'center'; x.fillText('OPERATION · TALKTALK ATTACK · 21 OCT 2015', w / 2, 42);
  const N = [[150, 300, 'TALKTALK', '#b14ad6'], [420, 180, 'PROXY', '#5a6a8a'], [420, 430, 'PROXY', '#5a6a8a'], [700, 300, 'HOME ROUTER', '#ff3b4a'], [880, 160, '?', '#ffcf3f'], [880, 450, '?', '#ffcf3f']];
  const E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]];
  x.lineWidth = 8; E.forEach(([a, b], i) => { const q = clamp(k * 6 - i); if (q <= 0) return; x.strokeStyle = '#ff3b4a'; x.setLineDash([18, 12]); x.lineDashOffset = -t * 60; x.beginPath(); x.moveTo(N[a][0], N[a][1]); x.lineTo(lerp(N[a][0], N[b][0], q), lerp(N[a][1], N[b][1], q)); x.stroke(); });
  x.setLineDash([]); N.forEach(([nx, ny, lab, col], i) => { if (i && clamp(k * 6 - i + 1) <= 0) return; x.fillStyle = col; x.beginPath(); x.roundRect(nx - 110, ny - 42, 220, 84, 18); x.fill(); x.fillStyle = '#fff'; x.font = `900 ${lab.length > 8 ? 28 : 38}px Poppins`; x.fillText(lab, nx, ny + 13); });
  if (k > 0.95) { x.fillStyle = '#ffcf3f'; x.font = '900 54px Poppins'; x.fillText('SUSPECTS: TEENAGERS', w / 2, h - 34); }
  x.textAlign = 'left'; }
function hqBoard(x, w, h, t, n) { // cork board: the six arrests
  x.fillStyle = '#b8814a'; x.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 2500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(110,60,25,.35)' : 'rgba(255,215,160,.3)'; x.fillRect(r() * w, r() * h, 3, 3); }
  x.fillStyle = '#fbfaf6'; x.save(); x.translate(w / 2, 70); x.rotate(-0.02); x.fillRect(-260, -45, 520, 90); x.fillStyle = '#d7263d'; x.font = '900 54px Poppins'; x.textAlign = 'center'; x.fillText('ARRESTS', 0, 20); x.restore();
  const ages = ['15', '16', '17', '18', '19', '20'];
  for (let i = 0; i < Math.min(6, Math.floor(n)); i++) { const px = 90 + (i % 3) * 300, py = 150 + Math.floor(i / 3) * 240; x.save(); x.translate(px + 110, py + 100); x.rotate((i % 2 ? 1 : -1) * 0.04);
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(-104, -92, 220, 200); x.fillStyle = '#fbfaf6'; x.fillRect(-110, -100, 220, 200); x.fillStyle = '#2a2c38'; x.fillRect(-90, -84, 180, 120);
    x.fillStyle = '#f2c39c'; x.beginPath(); x.arc(0, -30, 34, 0, 7); x.fill(); x.fillStyle = '#3a3d4d'; x.beginPath(); x.arc(0, -44, 36, Math.PI, 0); x.fill(); x.fillStyle = '#ffffff'; x.font = '900 40px Poppins'; x.textAlign = 'center'; x.fillText('?', 0, -16);
    x.fillStyle = '#16121f'; x.font = '900 34px Poppins'; x.fillText('AGE ' + ages[i], 0, 78); x.restore(); x.fillStyle = '#d7263d'; x.beginPath(); x.arc(px + 110, py + 6, 10, 0, 7); x.fill(); }
  if (n >= 6.5) { x.fillStyle = '#d7263d'; x.save(); x.translate(w / 2, h - 60); x.rotate(-0.04); x.fillRect(-330, -44, 660, 88); x.fillStyle = '#fff'; x.font = '900 50px Poppins'; x.textAlign = 'center'; x.fillText('ALL UNDER 21', 0, 18); x.restore(); }
  x.textAlign = 'left'; }
SETDEF.hq = {
  state(t) {
    const U = HQ.userData; Object.values(HCARD).forEach(hideCard); SCR.emblem.update('fbi');
    const k = inB(t, 7) ? sstep(WT(7, 'trail') - 0.2, WT(7, 'kids') + 0.2, t) : 1; hqWall(SCR.wall.x, 1024, 585, t, k); SCR.wall.t.needsUpdate = true;
    let n = 0; if (inB(t, 7)) n = t > WT(7, 'kids') - 0.1 ? 1 : 0; if (inB(t, 8)) n = 1 + clamp((t - WT(8, 'Within')) / 1.6) * 5.6; if (t >= VB(9)) n = 7; hqBoard(SCR.board.x, 1024, 640, t, n); SCR.board.t.needsUpdate = true;
    drawCode(SCR.desk.x, 512, 320, t, 11, '#5fd0ff'); SCR.desk.t.needsUpdate = true;
    U.door.rotation.y = -1.9;
    const kids = inB(t, 7) && t > WT(7, 'kids') - 0.15;
    showCard(HCARD.d1, V(-1.05, 0, -0.7), { expr: kids ? 'shocked' : 'neutral', armR: Math.floor(t * 3.1) % 2 ? PRESS : [1.1, 1.1], armL: PRESS, blink: blinkAt(t) });
    showCard(HCARD.d2, V(1.0, 0, -1.0), { expr: kids ? 'shocked' : 'annoyed', armL: Math.floor(t * 2.7 + 1) % 2 ? PRESS : [1.1, 1.1], armR: PRESS, blink: blinkAt(t, 1) });
    const w = clamp((t - VB(7) - 0.3) / 2.6); showCard(HCARD.boss, path([V(-3.6, 0, 2.6), V(-1.4, 0, 1.6), V(-0.2, 0, 1.1)], sstep(0, 1, w)), { expr: kids ? 'smug' : 'neutral', walk: w > 0 && w < 1 ? t * 3.3 : 0, armR: t > WT(7, 'trail') && w >= 1 ? [2.1, 0.3] : DOWN, blink: blinkAt(t, 2) });
    showCard(HCARD.d3, V(1.6, 0, 1.0), { expr: kids ? 'shocked' : 'neutral', armL: [1.4, 0.9], walk: 0, blink: blinkAt(t, 0.6) }); HCARD.d3.spin = Math.sin(t * 0.8) * 0.3;
  },
  off() { Object.values(HCARD).forEach(hideCard); },
  cams: { wide: { p: V(0.9, 2.1, 3.7), l: V(-0.3, 1.5, -1.5), fov: 56 }, wideB: { p: V(0.6, 2.0, 3.0), l: V(-0.3, 1.5, -1.8), fov: 54 },
    wall: { p: V(0.3, 1.85, 3.6), l: V(0, 1.85, -4), fov: 60 }, wallB: { p: V(0.2, 1.85, 3.0), l: V(0, 1.85, -4), fov: 58 },
    board: { p: V(1.0, 1.75, -0.2), l: V(4, 1.7, -0.4), fov: 52 }, boardB: { p: V(1.8, 1.72, -0.35), l: V(4, 1.7, -0.4), fov: 48 },
    boss: { p: V(0.7, 1.6, 3.2), l: V(-0.2, 1.5, 1.1), fov: 44 }, bossB: { p: V(0.6, 1.6, 2.6), l: V(-0.2, 1.55, 1.1), fov: 42 } },
  fog: null, warm: 0 };
