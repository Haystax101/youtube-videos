
// =====================================================================================================
// SERVER: TalkTalk's forgotten server cupboard left over from Tiscali. Room x -2.4..2.4, z -3.4..2.4, h 2.5.
// The old beige server + CRT stand on a steel table at the back (x 0, z -2.9), dusty racks along both side
// walls, wall calendar back right, amber beacon back left, door with a small window in the right wall (z 1..1.9).
// Dark until WT(2,'database'), then it wakes: LEDs, CRT "QUERY...", packets stream up into the cable tray.
// =====================================================================================================
function drawCRT(x, w, h, mode, t, k = 0) {
  x.fillStyle = mode === 'off' ? '#0a0f0c' : '#04140a'; x.fillRect(0, 0, w, h); x.textAlign = 'left';
  if (mode === 'off') { const g = x.createRadialGradient(w * 0.35, h * 0.3, 5, w * 0.35, h * 0.3, w * 0.6); g.addColorStop(0, 'rgba(120,140,160,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); return; }
  const G1 = '#3ff07a';
  if (mode === 'warn') { x.fillStyle = G1; x.font = '700 30px monospace'; x.fillText('TISCALI WEB SERVER', 24, 48); x.fillStyle = '#ffffff'; x.font = '800 50px Poppins'; x.fillText('LAST UPDATED:', 24, 130); x.fillStyle = '#ffcf3f'; x.font = '800 92px Poppins'; x.fillText('2009', 24, 225);
    const a = clamp(k * 3); if (a > 0) { x.save(); x.globalAlpha = a; x.fillStyle = '#c0283a'; x.fillRect(14, 258, w - 28, h - 272); x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(20, 264, w - 40, h - 284); x.fillStyle = '#ffffff'; x.font = '800 38px Poppins'; x.fillText('SECURITY FIX', 40, 314); x.fillText('AVAILABLE', 40, 356); x.fillStyle = '#ffcf3f'; x.font = '800 44px Poppins'; x.fillText(Math.sin(t * 6) > -0.4 ? 'NOT INSTALLED' : '', 40, 410); x.restore(); }
  } else { const fast = mode === 'flood' ? 3 : 1, n = Math.floor(t * 6 * fast); x.font = '700 40px monospace';
    for (let i = 0; i < 9; i++) { const j = n - 8 + i; if (j < 0) continue; const r = rng(300 + j); const hot = i === 8; x.fillStyle = hot ? '#ffffff' : G1; x.fillText('QUERY... ' + (r() < 0.5 ? 'OK' : '200'), 22, 50 + i * 46); }
    if (mode === 'flood') { x.fillStyle = '#c0283a'; x.fillRect(0, h - 74, w, 74); x.fillStyle = '#ffffff'; x.font = '800 40px Poppins'; x.fillText('SENDING DATA >>>', 22, h - 24); } }
  x.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 5) x.fillRect(0, y, w, 2);
  const v = x.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = v; x.fillRect(0, 0, w, h); }
function drawCal(x, w, h, month) {
  x.fillStyle = '#f7f3ea'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, '#3fb0ff'); g.addColorStop(1, '#bfe8ff'); x.fillStyle = g; x.fillRect(16, 16, w - 32, 200);
  x.fillStyle = '#f2d28a'; x.fillRect(16, 170, w - 32, 46); x.fillStyle = '#1f7a8a'; x.fillRect(16, 140, w - 32, 32); x.fillStyle = '#ffe36a'; x.beginPath(); x.arc(300, 70, 30, 0, 7); x.fill(); x.fillStyle = '#3a8a3a'; x.fillRect(80, 90, 10, 80); x.beginPath(); x.ellipse(85, 90, 40, 14, -0.3, 0, 7); x.fill();
  x.fillStyle = '#14121a'; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.fillText(month, w / 2, 280); x.fillStyle = '#d7263d'; x.font = '800 30px Poppins'; x.fillText('2015', w / 2, 316);
  const start = { JULY: 2, SEPTEMBER: 1, OCTOBER: 3 }[month] || 0, days = month === 'SEPTEMBER' ? 30 : 31, mark = { JULY: [17], SEPTEMBER: [2, 3], OCTOBER: [21] }[month] || [];
  x.font = '800 26px Poppins'; for (let d = 1; d <= days; d++) { const c = (start + d - 1) % 7, r = Math.floor((start + d - 1) / 7), cx = 46 + c * 51, cy = 362 + r * 38; x.fillStyle = '#3a3e48'; x.fillText(d, cx, cy);
    if (mark.includes(d)) { x.strokeStyle = '#d7263d'; x.lineWidth = 5; x.beginPath(); x.ellipse(cx, cy - 9, 24, 19, 0, 0, 7); x.stroke(); } }
  if (mark.length && month !== 'OCTOBER') { x.save(); x.translate(w - 90, 245); x.rotate(-0.25); x.fillStyle = '#d7263d'; x.font = '800 40px Poppins'; x.fillText('??', 0, 0); x.restore(); } }
{ const G = SERVER, x0 = -2.4, x1 = 2.4, z0 = -3.4, z1 = 2.4, h = 2.5, U = G.userData;
  const blockTex = canvasTex(512, 512, (x, w, hh) => { const r = rng(601); x.fillStyle = '#56645e'; x.fillRect(0, 0, w, hh); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const ox = (j % 2) * 64; x.fillStyle = `hsl(150,${6 + r() * 4}%,${33 + r() * 5}%)`; x.fillRect(i * 128 + ox + 3 - (ox ? 128 : 0), j * 64 + 3, 122, 58); x.fillRect(i * 128 + ox + 3 + (ox ? 0 : 0), j * 64 + 3, 122, 58); }
    for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.07})`; x.fillRect(r() * w, r() * hh, 2, 2); } for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(60,40,20,.15)'; x.fillRect(r() * w, 0, 8 + r() * 20, hh); } }, true);
  const wallM = toon('#ffffff', { map: blockTex });
  shell(G, { x0, x1, z0, z1, h, wall: wallM, floor: toon('#ffffff', { map: concreteTex }), ceil: '#2a3038', skip: ['right'] });
  // right wall with a door hole (z 1.0..1.9, y 0..2.05)
  const piece = (za, zb, ya, yb) => { const mt = wallM.clone(); mt.map = wallM.map.clone(); mt.map.needsUpdate = true; mt.map.repeat.set((zb - za) / 2, (yb - ya) / 2); const m = new THREE.Mesh(new THREE.PlaneGeometry(zb - za, yb - ya), mt); m.rotation.y = -Math.PI / 2; m.position.set(x1, (ya + yb) / 2, (za + zb) / 2); m.receiveShadow = true; m.userData.noHull = true; G.add(m); };
  piece(z0, 1.0, 0, h); piece(1.9, z1, 0, h); piece(1.0, 1.9, 2.05, h);
  for (const zz of [0.97, 1.93]) mesh(rbox(0.12, 2.1, 0.06), '#8a8f9e', x1 - 0.03, 1.05, zz, G, 3); mesh(rbox(0.12, 0.06, 1.0), '#8a8f9e', x1 - 0.03, 2.08, 1.45, G, 3);
  // bright corridor beyond the door
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), basic('#d8ecff')); m.rotation.y = -Math.PI / 2; m.position.set(x1 + 1.2, 1.3, 1.45); m.userData.noOutline = true; G.add(m); const m2 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3), basic('#b8cce0')); m2.position.set(x1 + 0.6, 1.3, 0.5); m2.userData.noOutline = true; G.add(m2); }
  // door on a hinge at z 1.9; it swings into the room
  { const hinge = new THREE.Group(); hinge.position.set(x1 - 0.02, 0, 1.9); G.add(hinge); U.door = hinge; const d = new THREE.Group(); d.position.set(0, 0, -0.45); hinge.add(d);
    mesh(rbox(0.05, 2.03, 0.88, 0.01), '#5a6a8a', 0, 1.02, 0, d, 4); mesh(rbox(0.02, 0.32, 0.26), '#14121a', -0.02, 1.55, 0, d, 2.5); const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), basic('#e8f4ff')); wn.rotation.y = -Math.PI / 2; wn.position.set(-0.032, 1.55, 0); wn.userData.noOutline = true; d.add(wn);
    for (let i = -2; i <= 2; i++) mesh(rbox(0.004, 0.3, 0.004), '#3a4050', -0.035, 1.55, i * 0.05, d, 0); mesh(rbox(0.06, 0.04, 0.16, 0.01), '#c9ccd6', -0.05, 1.0, 0.32, d, 2);
    const sg = textCanvas(256, 160, (x, w, hh) => { x.fillStyle = '#ffcf3f'; x.fillRect(0, 0, w, hh); x.fillStyle = '#14121a'; x.font = '800 40px Poppins'; x.textAlign = 'center'; x.fillText('SERVER', w / 2, 62); x.fillText('ROOM', w / 2, 112); x.font = '700 20px Poppins'; x.fillText('AUTHORISED ONLY', w / 2, 146); }); sg.update(); const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.19), basic('#ffffff', { map: sg.t })); sp.rotation.y = -Math.PI / 2; sp.position.set(-0.032, 1.18, 0); sp.userData.noOutline = true; d.add(sp);
    U.doorBeam = glow(G, x1 - 0.3, 1.55, 1.45, '#cfe8ff', 0.9, 0.4); }
  // ---------- lights ----------
  U.hemi = new THREE.HemisphereLight('#7a96d8', '#2a2038', 0.9); G.add(U.hemi); U.moonL = new THREE.PointLight('#4a6aff', 3, 6, 1.3); U.moonL.position.set(-0.8, 2.1, -0.6); G.add(U.moonL);
  const key = new THREE.DirectionalLight('#cfe0ff', 0.6); key.position.set(-2, 6, 4); key.target.position.set(0, 0, -2); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; G.add(key, key.target); U.key = key;
  U.tubeL = new THREE.PointLight('#e8f6ff', 0, 7, 1.3); U.tubeL.position.set(0, 2.2, -1.6); G.add(U.tubeL);
  U.doorL = new THREE.PointLight('#cfe8ff', 2.5, 5, 1.3); U.doorL.position.set(x1 - 0.4, 1.6, 1.45); G.add(U.doorL);
  U.srvL = new THREE.PointLight('#3ff07a', 0, 2.6, 1.4); U.srvL.position.set(0.3, 1.2, -2.1); G.add(U.srvL);
  U.ambL = new THREE.PointLight('#ffa020', 0, 6, 1.3); U.ambL.position.set(-0.9, 2.0, -3.0); G.add(U.ambL);
  U.redL = new THREE.PointLight('#ff2a3a', 0.6, 1.2, 1.5); U.redL.position.set(0, 1.2, -2.35); G.add(U.redL);

  // ---------- fluorescent tube ----------
  { mesh(rbox(1.4, 0.06, 0.22, 0.01), '#c9ccd6', 0, h - 0.04, -1.6, G, 3); for (const s of [-1, 1]) mesh(rbox(0.02, 0.1, 0.02), '#8a8f9e', s * 0.6, h - 0.1, -1.6, G, 0);
    U.tube = mesh(cyl(0.025, 0.025, 1.3, 10).rotateZ(Math.PI / 2), basic('#3a4048'), 0, h - 0.13, -1.6, G, 2); U.tubeG = glow(G, 0, h - 0.15, -1.6, '#dff4ff', 2.2, 0); mesh(cyl(0.03, 0.03, 0.05, 10).rotateZ(Math.PI / 2), '#8a8f9e', -0.66, h - 0.13, -1.6, G, 1); mesh(cyl(0.03, 0.03, 0.05, 10).rotateZ(Math.PI / 2), '#8a8f9e', 0.66, h - 0.13, -1.6, G, 1); }
  // cable tray along the ceiling (x 0, z -3..2.4)
  { mesh(rbox(0.36, 0.04, 5.6, 0.005), '#8a8f9e', 0, 2.3, -0.4, G, 3); for (const s of [-1, 1]) mesh(rbox(0.02, 0.1, 5.6), '#8a8f9e', s * 0.18, 2.34, -0.4, G, 2); for (let i = 0; i < 6; i++) mesh(rbox(0.02, 0.2, 0.02), '#5a5e68', 0.17, 2.4, -2.8 + i * 1.05, G, 0);
    for (let i = 0; i < 5; i++) mesh(cyl(0.02, 0.02, 5.6, 6).rotateX(Math.PI / 2), ['#2f6fe0', '#ffcf3f', '#3a3e48', '#d7263d', '#3a3e48'][i], -0.12 + i * 0.06, 2.345, -0.4, G, 0); }

  // ---------- the steel table, the old beige server and the CRT ----------
  const tb = new THREE.Group(); tb.position.set(0.15, 0, -2.85); G.add(tb);
  mesh(rbox(1.5, 0.05, 0.75, 0.01), '#8a8f9e', 0, 0.75, 0, tb, 4); mesh(rbox(1.4, 0.03, 0.65), '#5a5e68', 0, 0.2, 0, tb, 2.5); for (const sx of [-0.7, 0.7]) for (const sz of [-0.33, 0.33]) mesh(rbox(0.04, 0.75, 0.04), '#5a5e68', sx, 0.375, sz, tb, 2.5);
  // dusty stuff on the lower shelf
  mesh(rbox(0.45, 0.1, 0.32, 0.01), '#3a3e48', -0.35, 0.27, 0, tb, 2.5); for (let i = 0; i < 4; i++) mesh(rbox(0.012, 0.012, 0.01), basic('#3ff07a'), -0.5 + i * 0.05, 0.28, 0.165, tb, 0); mesh(rbox(0.36, 0.14, 0.26, 0.01), '#c8a06a', 0.35, 0.29, 0, tb, 2.5);
  const beige = '#d8caa0', beige2 = '#c6b78a';
  { const sv = new THREE.Group(); sv.position.set(-0.3, 0.775, 0); tb.add(sv); U.srv = sv;
    mesh(rbox(0.46, 0.66, 0.6, 0.02), beige, 0, 0.33, 0, sv, 4.5); mesh(rbox(0.44, 0.64, 0.02, 0.01), beige2, 0, 0.33, 0.3, sv, 2.5);
    for (let i = 0; i < 2; i++) { mesh(rbox(0.36, 0.09, 0.01), beige, 0, 0.56 - i * 0.11, 0.312, sv, 2); mesh(rbox(0.3, 0.012, 0.005), '#3a3428', 0, 0.56 - i * 0.11, 0.318, sv, 0); }
    mesh(rbox(0.2, 0.05, 0.01), beige, 0.06, 0.36, 0.312, sv, 2); mesh(rbox(0.14, 0.008, 0.005), '#14121a', 0.06, 0.36, 0.318, sv, 0);
    mesh(cyl(0.025, 0.025, 0.02, 12).rotateX(Math.PI / 2), '#bfb08a', -0.13, 0.36, 0.315, sv, 1.5);
    U.pwr = mesh(sph(0.011, 8), basic('#3ff07a'), -0.16, 0.29, 0.318, sv, 0); U.hdd = mesh(sph(0.011, 8), basic('#ff2a3a'), -0.11, 0.29, 0.318, sv, 0); U.hddG = glow(sv, -0.11, 0.29, 0.34, '#ff2a3a', 0.22, 0.9); U.pwrG = glow(sv, -0.16, 0.29, 0.34, '#3ff07a', 0.18, 0);
    // front fan grille + fan
    mesh(cyl(0.085, 0.085, 0.01, 20).rotateX(Math.PI / 2), '#3a3428', 0.0, 0.13, 0.312, sv, 2); const fan = new THREE.Group(); fan.position.set(0, 0.13, 0.318); sv.add(fan); U.sfan = fan; for (let i = 0; i < 5; i++) { const b = mesh(rbox(0.07, 0.024, 0.004), '#6a6450', 0, 0, 0, fan, 0); b.position.set(Math.cos(i * 1.256) * 0.035, Math.sin(i * 1.256) * 0.035, 0); b.rotation.z = i * 1.256 + 0.6; }
    for (let i = -3; i <= 3; i++) mesh(rbox(0.17, 0.006, 0.004), beige2, 0, 0.13 + i * 0.024, 0.322, sv, 0);
    // stickers: TISCALI logo, the masking-tape label
    const tis = textCanvas(512, 160, (x, w, hh) => { x.fillStyle = '#0a2a7a'; x.beginPath(); x.roundRect(0, 0, w, hh, 30); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 104px Poppins'; x.textAlign = 'center'; x.fillText('TISCALI', w / 2 - 10, 116); x.fillStyle = '#ffcf3f'; x.beginPath(); x.arc(w - 40, 106, 14, 0, 7); x.fill(); }); tis.update();
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.106), basic('#ffffff', { map: tis.t, transparent: true })); tp.position.set(0, 0.64 - 0.03, 0.002 + 0.31); tp.position.y = 0.66 + 0.002; tp.rotation.x = 0; tp.position.set(0, 0.215 + 0.0, 0.322); tp.userData.noOutline = true; sv.add(tp); tp.position.y = 0.245; tp.visible = false;
    // big sticker on the side facing the room (side faces +x at x 0.23) and on the top front
    const ts = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.13), basic('#ffffff', { map: tis.t, transparent: true })); ts.rotation.y = Math.PI / 2; ts.position.set(0.232, 0.5, 0.02); ts.userData.noOutline = true; sv.add(ts);
    const tape = textCanvas(768, 150, (x, w, hh) => { x.fillStyle = '#efe0a8'; x.beginPath(); x.moveTo(6, 10); for (let u = 0; u <= w; u += 24) x.lineTo(u, 6 + (u / 24 % 2) * 6); x.lineTo(w - 4, hh - 8); for (let u = w; u >= 0; u -= 24) x.lineTo(u, hh - 6 - (u / 24 % 2) * 6); x.fill();
      x.fillStyle = 'rgba(120,90,40,.12)'; x.fillRect(0, 0, w, hh); x.fillStyle = '#1a1a40'; x.font = 'italic 800 54px Poppins'; x.textAlign = 'center'; x.save(); x.translate(w / 2, 66); x.rotate(-0.02); x.fillText('OLD WEB PAGES', 0, 0); x.fillStyle = '#c0283a'; x.font = 'italic 800 50px Poppins'; x.fillText('DO NOT TOUCH!', 0, 62); x.restore(); }); tape.update();
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.086), basic('#ffffff', { map: tape.t, transparent: true })); tl.position.set(0, 0.235, 0.324); tl.rotation.z = 0.03; tl.userData.noOutline = true; sv.add(tl);
    // dust on top
    const dust = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.58), basic('#9a9480', { transparent: true, opacity: 0.35 })); dust.rotation.x = -Math.PI / 2; dust.position.set(0, 0.663, 0); dust.userData.noOutline = true; sv.add(dust); }
  { const crt = new THREE.Group(); crt.position.set(0.36, 0.775, 0.02); crt.rotation.y = -0.18; tb.add(crt);
    mesh(rbox(0.5, 0.42, 0.3, 0.04), beige, 0, 0.25, 0.02, crt, 4.5); mesh(rbox(0.36, 0.3, 0.2, 0.06), beige2, 0, 0.24, -0.2, crt, 3.5); mesh(rbox(0.3, 0.04, 0.26, 0.02), beige2, 0, 0.02, 0, crt, 2.5);
    const ctc = textCanvas(512, 400, (x, w, hh, ...a) => drawCRT(x, w, hh, ...a)); U.crt = ctc; ctc.update('off', 0, 0);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.31), basic('#ffffff', { map: ctc.t })); sc.position.set(0, 0.25, 0.172); sc.userData.noOutline = true; crt.add(sc); U.crtG = glow(crt, 0, 0.25, 0.3, '#3ff07a', 0.9, 0);
    // yellow sticky note on the bezel
    const sn = textCanvas(256, 256, (x, w, hh) => { x.fillStyle = '#ffe36a'; x.fillRect(0, 0, w, hh); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 0, w, 40); x.fillStyle = '#1a1a40'; x.font = 'italic 800 44px Poppins'; x.textAlign = 'center'; x.fillText('LAST', w / 2, 90); x.fillText('UPDATED', w / 2, 140); x.fillStyle = '#c0283a'; x.font = 'italic 800 64px Poppins'; x.fillText('2009', w / 2, 214); }); sn.update();
    const np = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), basic('#ffffff', { map: sn.t })); np.position.set(0.215, 0.4, 0.176); np.rotation.z = -0.12; np.userData.noOutline = true; crt.add(np);
    mesh(rbox(0.44, 0.025, 0.15, 0.008), beige, -0.05, 0.015, 0.3, crt, 2); }
  // old mug + floppies on the table
  mesh(cyl(0.04, 0.035, 0.09, 12), '#f4efe4', 0.68, 0.82, 0.2, tb, 2); mesh(rbox(0.09, 0.005, 0.09), '#2f6fe0', -0.62, 0.78, 0.22, tb, 1.5); mesh(rbox(0.09, 0.005, 0.09), '#d7263d', -0.6, 0.787, 0.2, tb, 1.5);
  // cables from the server up to the tray
  { const C = (pts, col, r = 0.012) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 40, r, 6), col, 0, 0, 0, G, 0);
    C([[-0.15, 1.1, -3.15], [-0.1, 1.6, -3.3], [0.0, 2.25, -3.2], [0.0, 2.32, -2.9]], '#2f6fe0'); C([[-0.05, 1.0, -3.15], [0.05, 1.7, -3.32], [0.08, 2.28, -3.1]], '#ffcf3f'); C([[0.5, 0.95, -3.0], [0.6, 0.5, -3.3], [0.9, 0.04, -3.2], [1.6, 0.03, -2.6]], '#14121a');
    C([[-1.9, 2.0, -2.3], [-1.2, 1.7, -2.2], [-0.4, 2.2, -2.2], [-0.1, 2.3, -2.2]], '#3a3e48', 0.015); C([[-1.9, 1.8, -1.5], [-1.0, 1.45, -1.5], [-0.15, 2.28, -1.4]], '#d7263d'); }
  // ---------- dusty racks: left wall (face +x) and right wall (face -x) ----------
  U.ledM = ['#3ff07a', '#3ff07a', '#ffcf3f', '#3ff0ff'].map(c => basic(c)); U.racks = [];
  const rack = (px, pz, face) => { const g = new THREE.Group(); g.position.set(px, 0, pz); g.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; G.add(g);
    mesh(rbox(0.62, 2.0, 0.8, 0.01), '#3a3e48', 0, 1.0, 0, g, 4); for (const s of [-1, 1]) mesh(rbox(0.04, 1.96, 0.04), '#8a8f9e', s * 0.27, 1.0, 0.39, g, 2);
    const r = rng(Math.round(px * 100 + pz * 10)); let y = 0.12; while (y < 1.85) { const u = r() < 0.7 ? 0.09 : 0.18; mesh(rbox(0.52, u - 0.012, 0.02, 0.005), ['#5a5e68', '#4a4e58', '#6a6e78', '#2a2e38'][Math.floor(r() * 4)], 0, y + u / 2, 0.4, g, 1.5);
      for (let i = 0; i < 3; i++) if (r() < 0.75) { const m = new THREE.Mesh(sph(0.008, 6), U.ledM[Math.floor(r() * 4)]); m.position.set(-0.22 + i * 0.03, y + u / 2, 0.412); g.add(m); }
      if (r() < 0.4) for (let i = 0; i < 8; i++) mesh(rbox(0.018, 0.012, 0.005), '#14121a', 0.02 + i * 0.026, y + u / 2, 0.412, g, 0);
      y += u + 0.01; }
    mesh(rbox(0.6, 0.04, 0.78), '#2a2e38', 0, 2.0, 0, g, 2); const dt = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.78), basic('#8a8478', { transparent: true, opacity: 0.4 })); dt.rotation.x = -Math.PI / 2; dt.position.y = 2.025; dt.userData.noOutline = true; g.add(dt); U.racks.push(g); return g; };
  for (const z of [-2.75, -1.95, -1.15]) rack(x0 + 0.42, z, 1); for (const z of [-1.95, -1.15]) rack(x1 - 0.42, z, -1);
  // cardboard boxes with TISCALI on them, mop + bucket, old monitors piled
  { const bt = canvasTex(256, 180, (x, w, hh) => { x.fillStyle = '#c8a06a'; x.fillRect(0, 0, w, hh); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, hh / 2 - 6, w, 12); x.fillStyle = '#0a2a7a'; x.font = '800 44px Poppins'; x.textAlign = 'center'; x.fillText('TISCALI', w / 2, 70); x.fillStyle = '#3a2a1a'; x.font = 'italic 800 28px Poppins'; x.fillText('misc cables', w / 2, 140); });
    const bm = [toon('#c8a06a'), toon('#c8a06a'), toon('#c8a06a'), toon('#c8a06a'), toon('#ffffff', { map: bt }), toon('#c8a06a')];
    for (const [bx, by, bz, ry, s] of [[-1.25, 0.2, -3.05, 0.05, 1], [-1.2, 0.58, -3.08, -0.1, 0.9], [1.25, 0.2, -2.25, -0.25, 1]]) { const b = new THREE.Mesh(rbox(0.55 * s, 0.4 * s, 0.4 * s, 0.01), bm); b.position.set(bx, by * s + (by > 0.3 ? 0.02 : 0), bz); b.rotation.y = ry; G.add(b); ink(b, 3); }
    mesh(cyl(0.16, 0.13, 0.3, 14), '#d7263d', 1.9, 0.15, -3.0, G, 3); mesh(cyl(0.012, 0.012, 1.4, 6), '#c8a06a', 1.95, 0.75, -3.05, G, 1.5).rotation.z = -0.15; mesh(cyl(0.1, 0.04, 0.16, 10), '#e8e2d6', 2.05, 0.12, -3.05, G, 2);
    mesh(rbox(0.4, 0.36, 0.38, 0.04), beige, 1.35, 0.6, -2.3, G, 3).rotation.y = -0.5; }
  // calendar (back wall, right)
  { const ct = textCanvas(400, 560, (x, w, hh, m) => drawCal(x, w, hh, m)); ct.update('OCTOBER'); U.cal = ct; const g = new THREE.Group(); g.position.set(1.45, 1.55, z0 + 0.015); g.rotation.z = 0.03; G.add(g); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), toon('#ffffff', { map: ct.t })); p.userData.noOutline = true; g.add(p); mesh(rbox(0.5, 0.02, 0.01), '#d7263d', 0, 0.35, 0.004, g, 1); mesh(sph(0.012, 6), '#c9ccd6', 0, 0.37, 0.01, g, 0); }
  // amber beacon (back wall, left) with rotating beams
  { const bg = new THREE.Group(); bg.position.set(-0.95, 2.05, z0 + 0.1); G.add(bg); mesh(rbox(0.16, 0.06, 0.16, 0.01), '#2a2e38', 0, -0.06, 0, bg, 2); U.beacon = mesh(cyl(0.06, 0.07, 0.14, 14), basic('#7a4a10'), 0, 0.04, 0, bg, 2.5); mesh(sph(0.06, 12), basic('#7a4a10'), 0, 0.11, 0, bg, 2);
    const rot = new THREE.Group(); rot.position.y = 0.05; bg.add(rot); U.beaconRot = rot; U.beams = [];
    for (const a of [0, Math.PI]) { const cm = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.8, 16, 1, true).translate(0, -0.9, 0).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffa020', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); cm.rotation.y = a; cm.userData.noOutline = true; rot.add(cm); U.beams.push(cm); }
    U.beaconG = glow(bg, 0, 0.05, 0.1, '#ffa020', 0.9, 0); }
  // switch on the wall with blinking ports
  { mesh(rbox(0.6, 0.12, 0.08, 0.01), '#2a2e38', -1.0, 1.4, z0 + 0.05, G, 2.5); for (let i = 0; i < 12; i++) { mesh(rbox(0.03, 0.025, 0.005), '#14121a', -1.25 + i * 0.045, 1.4, z0 + 0.092, G, 0); const m = new THREE.Mesh(sph(0.006, 6), U.ledM[i % 4]); m.position.set(-1.25 + i * 0.045, 1.43, z0 + 0.094); G.add(m); } }
  // floor box fan (front right), spinning
  { const fg = new THREE.Group(); fg.position.set(1.55, 0, 0.3); fg.rotation.y = -0.9; G.add(fg); mesh(rbox(0.5, 0.5, 0.14, 0.03), '#c9ccd6', 0, 0.27, 0, fg, 3.5); mesh(cyl(0.2, 0.2, 0.15, 20).rotateX(Math.PI / 2), '#3a3e48', 0, 0.27, 0, fg, 0);
    const bl = new THREE.Group(); bl.position.set(0, 0.27, 0.06); fg.add(bl); U.bfan = bl; for (let i = 0; i < 4; i++) { const b = mesh(rbox(0.17, 0.07, 0.01, 0.02), '#5a7aa8', 0, 0, 0, bl, 1.5); b.position.set(Math.cos(i * 1.57) * 0.09, Math.sin(i * 1.57) * 0.09, 0); b.rotation.z = i * 1.57 + 0.3; }
    for (let i = -3; i <= 3; i++) mesh(rbox(0.42, 0.006, 0.006), '#9a9ea8', 0, 0.27 + i * 0.055, 0.075, fg, 0); }
  // cobwebs in corners and between things
  { const wt = canvasTex(256, 256, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.strokeStyle = 'rgba(235,240,255,.7)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 250, Math.sin(a) * 250); x.stroke(); } for (let r = 30; r < 250; r += 28) { x.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2, rr = r * (0.92 + 0.08 * Math.sin(i * 2)); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.stroke(); } });
    const web = (px, py, pz, ry, rz, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), basic('#ffffff', { map: wt, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.geometry.translate(s / 2, -s / 2, 0); m.position.set(px, py, pz); m.rotation.set(0, ry, rz); m.userData.noOutline = true; G.add(m); };
    web(x0 + 0.02, h - 0.02, z0 + 0.02, Math.PI / 4, 0, 0.8); web(x1 - 0.02, h - 0.02, z0 + 0.02, -Math.PI / 4, -Math.PI / 2, 0.8); web(-0.53, 1.45, -2.82, 0, 0, 0.35); web(0.65, 0.75, -2.55, Math.PI, 0, 0.3); web(x0 + 0.75, 2.02, -0.75, Math.PI / 2, 0, 0.5); }
  // spider on a thread above the server
  { const sp = new THREE.Group(); G.add(sp); U.spider = sp; mesh(sph(0.035, 10), '#14121a', 0, 0, 0, sp, 2); mesh(sph(0.022, 8), '#14121a', 0, 0.035, 0.0, sp, 1.5); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const l = mesh(cyl(0.004, 0.004, 0.09, 4), '#14121a', s * 0.045, -0.005, -0.03 + i * 0.02, sp, 0); l.rotation.z = s * (1.0 + (i % 2) * 0.3); }
    U.thread = mesh(cyl(0.0015, 0.0015, 1, 3), basic('#dfe6ff', { transparent: true, opacity: 0.7 }), 0, 0, 0, G, 0); }
  // dust motes
  U.motes = []; { const r = rng(55); for (let i = 0; i < 46; i++) U.motes.push({ g: glow(G, 0, 0, 0, '#dfe8ff', 0.025 + r() * 0.03, 0.5), x: -1.5 + r() * 3, y: 0.3 + r() * 2, z: -3 + r() * 3.5, p: r() * 10 }); }
  // data packets (stream out of the server, up into the tray, out over the camera)
  U.path = new THREE.CatmullRomCurve3([V(-0.15, 1.05, -2.5), V(-0.05, 1.45, -2.2), V(0, 2.05, -1.8), V(0, 2.25, -1.0), V(0, 2.25, 0.4), V(0, 2.2, 2.6)]);
  const pkT = ['NAME', 'ADDRESS', 'PHONE', 'BANK'].map((s, i) => { const tc = textCanvas(192, 64, (x, w, hh) => { x.fillStyle = ['#3ff0ff', '#3ff07a', '#ffcf3f', '#ff3b8a'][i]; x.beginPath(); x.roundRect(2, 2, w - 4, hh - 4, 14); x.fill(); x.fillStyle = '#0a0716'; x.font = '800 34px Poppins'; x.textAlign = 'center'; x.fillText(s, w / 2, 45); }); tc.update(); return tc.t; });
  U.packets = Array.from({ length: 40 }, (_, i) => { const lab = i % 3 === 0; const sp = lab ? new THREE.Sprite(new THREE.SpriteMaterial({ map: pkT[(i / 3 | 0) % 4], transparent: true, depthWrite: false })) : null;
    if (sp) { sp.scale.set(0.15, 0.05, 1); sp.userData.noOutline = true; G.add(sp); }
    const cube = lab ? null : new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), basic(['#3ff0ff', '#3ff07a', '#ffcf3f'][i % 3])); if (cube) { cube.userData.noOutline = true; G.add(cube); }
    return { o: sp || cube, g: glow(G, 0, 0, 0, ['#3ff0ff', '#3ff07a', '#ffcf3f'][i % 3], lab ? 0.25 : 0.18, 0.8), ph: i / 40 }; });
}
SETDEF.server = {
  state(t) {
    const U = SERVER.userData, wake = WT(2, 'database'), on = t >= wake, a = t - wake;
    // power-up stutter then on, with the odd flicker
    let tube = 0; if (on) { tube = a < 1.1 ? (Math.sin(a * 47) > 0.2 && Math.sin(a * 13) > -0.5 ? 1 : 0.08) : (Math.sin(t * 31) * Math.sin(t * 7.7) > 0.93 ? 0.25 : 1); } else tube = Math.sin(t * 2.3) * Math.sin(t * 17) > 0.97 ? 0.15 : 0;
    U.tubeL.intensity = 3.2 * tube; U.tubeG.material.opacity = 0.7 * tube; U.tube.material.color.set(tube > 0.5 ? '#f4fbff' : '#3a4048'); U.hemi.intensity = 0.95 + 0.0 * tube; U.key.intensity = 0.55 + 0.25 * tube; U.moonL.intensity = 3.2 * (1 - tube * 0.6);
    // LEDs: dark room has one red blink; awake, everything chatters
    const blink = Math.sin(t * 5) > 0.3; U.hdd.material.color.set(on ? (Math.sin(t * 37) > 0 ? '#ff2a3a' : '#5a0a10') : blink ? '#ff2a3a' : '#3a0a10'); U.hddG.material.opacity = on ? 0.5 + 0.4 * (Math.sin(t * 37) > 0) : blink ? 0.95 : 0; U.redL.intensity = on ? 0.2 : blink ? 0.45 : 0;
    U.pwr.material.color.set(on ? '#3ff07a' : '#0a2a14'); U.pwrG.material.opacity = on ? 0.7 : 0;
    U.ledM.forEach((m, i) => { const sp = on ? 9 + i * 4 : 0.6 + i * 0.2, base = ['#3ff07a', '#3ff07a', '#ffcf3f', '#3ff0ff'][i]; m.color.set(Math.sin(t * sp + i * 2) > (on ? -0.2 : 0.6) ? base : '#10161a'); });
    // CRT
    let mode = 'off', k = 0; if (on) mode = 'query'; if (inB(t, 3)) { mode = 'warn'; k = clamp((t - (WT(3, 'fix') - 0.2)) / 1); } if (inB(t, 4)) mode = 'warn', k = 1; if (inB(t, 5)) mode = 'flood';
    U.crt.update(mode, +t.toFixed(2), +k.toFixed(2)); U.crtG.material.opacity = mode === 'off' ? 0 : 0.35 + 0.05 * Math.sin(t * 40); U.crtG.material.color.set(mode === 'warn' && k > 0.3 ? '#ff4a4a' : '#3ff07a'); U.srvL.intensity = mode === 'off' ? 0 : 1.2; U.srvL.color.set(mode === 'warn' && k > 0.3 ? '#ff4a5a' : '#3ff07a');
    // calendar: JULY, then SEPTEMBER, during beat 4
    U.cal.update(inB(t, 4) ? (t < WT(4, 'September') ? 'JULY' : 'SEPTEMBER') : 'OCTOBER');
    // amber beacon nobody answers (beats 4-5)
    const amb = inB(t, 4) || inB(t, 5) ? 1 : 0; U.beaconRot.rotation.y = t * 7; U.beams.forEach(b => b.material.opacity = 0.09 * amb); U.beacon.material.color.set(amb ? '#ffb020' : '#7a4a10'); U.beaconG.material.opacity = amb * (0.6 + 0.3 * Math.sin(t * 14)); U.ambL.intensity = amb * (3 + 2.5 * Math.sin(t * 7));
    // fans
    U.sfan.rotation.z = -t * (on ? 22 : 3); U.bfan.rotation.z = -t * 11;
    // spider: idles high, drops down the thread in beat 4, bobs
    const drop = inB(t, 4) ? sstep(VB(4) + 0.3, VB(4) + 2.5, t) : inB(t, 5) || (t > VB(5)) ? 1 - sstep(VB(5), VB(5) + 3, t) : 0;
    const sy = lerp(2.3, 1.72, drop) + Math.sin(t * 2.2) * 0.02; U.spider.position.set(0.32, sy, -2.62); U.spider.rotation.y = Math.sin(t * 0.8) * 0.6; U.thread.position.set(0.32, (sy + 2.5) / 2 + 0.02, -2.62); U.thread.scale.y = 2.5 - sy;
    // motes drift
    for (const m of U.motes) { const y = 0.2 + ((m.y + t * 0.04 + Math.sin(t * 0.3 + m.p) * 0.1) % 2.1); m.g.position.set(m.x + Math.sin(t * 0.4 + m.p) * 0.15, y, m.z + Math.cos(t * 0.3 + m.p) * 0.1); m.g.material.opacity = 0.25 + 0.35 * tube; }
    // packets: off before 'database'; a trickle; a torrent in beat 5
    const flow = !on ? 0 : inB(t, 5) ? 1 : t > VB(5) ? 0.35 : clamp(a / 0.8) * 0.6, speed = inB(t, 5) ? 0.42 : 0.22;
    U.packets.forEach((p, i) => { const vis = on && i / U.packets.length < flow; p.o.visible = p.g.visible = vis; if (!vis) return; const u = (t * speed + p.ph) % 1, q = U.path.getPointAt(u); q.x += Math.sin(i * 7.3) * 0.08; q.y += Math.cos(i * 3.1) * 0.04; p.o.position.copy(q); p.g.position.copy(q); if (!p.o.isSprite) p.o.rotation.set(t * 3 + i, t * 2, 0); });
    // door creaks open on 'websites' (beat 12)
    const dt = inB(t, 12) ? WT(12, 'websites') : 1e9, dk = sstep(dt, dt + 1.6, t); U.door.rotation.y = 0.42 * dk + 0.03 * Math.sin(clamp((t - dt) / 1.6) * Math.PI * 3) * (1 - dk); U.doorL.intensity = 2.5 + 6 * dk; U.doorBeam.material.opacity = 0.4 + 0.4 * dk;
  },
  off() {},
  cams: {
    wide: { p: V(0.8, 1.5, 1.4), l: V(-0.05, 1.2, -2.9), fov: 54 }, wideB: { p: V(0.45, 1.45, 0.5), l: V(-0.05, 1.08, -2.9), fov: 52 },
    server: { p: V(0.3, 1.3, -0.95), l: V(0.05, 1.0, -2.85), fov: 46 }, serverB: { p: V(0.1, 1.15, -1.75), l: V(0.0, 1.08, -2.85), fov: 42 },
    label: { p: V(-0.1, 1.08, -1.5), l: V(-0.15, 0.95, -2.6), fov: 28 }, labelB: { p: V(-0.13, 1.06, -1.75), l: V(-0.15, 0.96, -2.6), fov: 26 },
    crt: { p: V(0.66, 1.1, -1.2), l: V(0.47, 0.88, -2.8), fov: 32 }, crtB: { p: V(0.62, 1.08, -1.45), l: V(0.47, 0.89, -2.8), fov: 30 },
    calendar: { p: V(1.1, 1.5, -1.8), l: V(1.45, 1.5, -3.4), fov: 38 }, calendarB: { p: V(1.25, 1.52, -2.25), l: V(1.45, 1.52, -3.4), fov: 36 },
    spider: { p: V(0.55, 1.75, -1.75), l: V(0.32, 1.7, -2.62), fov: 40 }, spiderB: { p: V(0.45, 1.72, -2.05), l: V(0.32, 1.72, -2.62), fov: 36 },
    door: { p: V(-0.9, 1.45, -1.6), l: V(2.4, 1.15, 1.45), fov: 50 }, doorB: { p: V(-0.3, 1.4, -0.6), l: V(2.4, 1.15, 1.45), fov: 46 },
    low: { p: V(0.65, 0.35, -0.6), l: V(0.0, 1.35, -2.9), fov: 56 }, lowB: { p: V(0.4, 0.3, -1.3), l: V(0.0, 1.4, -2.9), fov: 54 },
    aisle: { p: V(0.3, 1.55, 1.6), l: V(-1.6, 1.0, -2.4), fov: 50 }, aisleB: { p: V(-0.1, 1.45, 0.6), l: V(-1.7, 1.0, -2.6), fov: 48 },
    stream: { p: V(0.9, 0.95, 0.4), l: V(-0.05, 1.85, -2.0), fov: 58 }, streamB: { p: V(0.6, 1.0, -0.3), l: V(-0.05, 1.9, -2.0), fov: 56 },
  },
  fog: new THREE.Fog('#141a24', 8, 26), warm: 0,
};
