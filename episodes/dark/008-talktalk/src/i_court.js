
// ---------- COURT: federal courtroom, District of Nevada. Bench at the back (z -5.6), tables at z -1.6, bar at z 0.4, gallery behind ----------
const panelTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#6a4228'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = '#7a4e30'; x.fillRect(i * 128 + 12, 30, 104, h * 0.55); x.strokeStyle = '#4a2a18'; x.lineWidth = 6; x.strokeRect(i * 128 + 12, 30, 104, h * 0.55); x.fillStyle = '#5a3420'; x.fillRect(i * 128 + 12, h * 0.7, 104, h * 0.25); x.strokeRect(i * 128 + 12, h * 0.7, 104, h * 0.25); }
  const r = rng(31); for (let i = 0; i < 200; i++) { x.strokeStyle = 'rgba(40,20,10,.12)'; x.lineWidth = 2; x.beginPath(); const y = r() * h; x.moveTo(0, y); x.lineTo(w, y + (r() - 0.5) * 10); x.stroke(); } }, true);
{ const G = COURT, U = G.userData, x0 = -6, x1 = 6, z0 = -7, z1 = 6, h = 5;
  shell(G, { x0, x1, z0, z1, h, wall: toon('#ffffff', { map: panelTex }), floor: toon('#ffffff', { map: carpetTex }), ceil: '#3a2a20' });
  G.add(new THREE.HemisphereLight('#ffe2c0', '#6a4a30', 2.4)); G.add(new THREE.AmbientLight('#ffe8d0', 0.5));
  const key = new THREE.DirectionalLight('#fff0d8', 1.3); key.position.set(-3, 10, 5); key.target.position.set(0, 0, -2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); key.shadow.bias = -0.0004; G.add(key, key.target);
  const bl = new THREE.PointLight('#ffd8a0', 6, 8, 1.4); bl.position.set(0, 3.6, -4.2); G.add(bl);
  for (let i = -1; i <= 1; i++) for (const lz of [-4, 0, 4]) { mesh(cyl(0.5, 0.5, 0.08, 18), '#d9c9a8', i * 3.6, h - 0.04, lz, G, 3); mesh(cyl(0.42, 0.42, 0.02, 18), basic('#fff6e0'), i * 3.6, h - 0.09, lz, G, 0); }
  // bench on a riser
  mesh(rbox(7, 0.5, 2.4, 0.03), '#5a3420', 0, 0.25, -5.8, G, 4); mesh(rbox(5, 1.35, 0.9, 0.04), '#7a4e30', 0, 1.18, -5.0, G, 5); mesh(rbox(5.2, 0.1, 1.05, 0.03), '#4a2a18', 0, 1.9, -5.05, G, 3);
  for (let i = 0; i < 5; i++) mesh(rbox(0.8, 0.9, 0.04), '#6a4228', -2 + i, 1.15, -4.53, G, 2);
  mesh(rbox(0.9, 1.5, 0.15, 0.06), '#2a1420', 0, 1.6, -6.2, G, 4); // judge's chair back
  mesh(rbox(1.5, 1.0, 1.0, 0.03), '#7a4e30', 3.4, 0.75, -4.6, G, 4); mesh(rbox(1.6, 0.08, 1.1), '#4a2a18', 3.4, 1.28, -4.6, G, 3); // witness box
  { const tc = textCanvas(512, 128, c => { c.fillStyle = '#2a1410'; c.fillRect(0, 0, 512, 128); c.strokeStyle = '#e8c35a'; c.lineWidth = 8; c.strokeRect(6, 6, 500, 116); c.fillStyle = '#e8c35a'; c.font = '900 52px serif'; c.textAlign = 'center'; c.fillText('THE HON. JUDGE', 256, 84); }); tc.update(); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.275), basic('#ffffff', { map: tc.t })); p.position.set(0, 1.55, -4.49); p.userData.noOutline = true; G.add(p); }
  // seal + flags
  { const tc = textCanvas(768, 768, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.fillStyle = '#1d2a4a'; x.beginPath(); x.arc(384, 384, 370, 0, 7); x.fill(); x.lineWidth = 20; x.strokeStyle = '#e8c35a'; x.stroke(); x.beginPath(); x.arc(384, 384, 280, 0, 7); x.lineWidth = 8; x.stroke();
      x.fillStyle = '#e8c35a'; x.font = '900 46px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; const txt = 'CENTRAL CRIMINAL COURT · LONDON ·'; for (let i = 0; i < txt.length; i++) { const a = -Math.PI * 0.92 + i / txt.length * Math.PI * 1.84; x.save(); x.translate(384 + Math.cos(a) * 322, 384 + Math.sin(a) * 322); x.rotate(a + Math.PI / 2); x.fillText(txt[i], 0, 0); x.restore(); }
      x.font = '900 70px Poppins'; x.fillText('OLD', 384, 340); x.fillText('BAILEY', 384, 430); x.fillStyle = '#ffffff'; x.font = '900 60px serif'; x.fillText('★ ★ ★', 384, 520); }); tc.update(); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), basic('#ffffff', { map: tc.t, transparent: true })); p.position.set(0, 3.5, z0 + 0.03); p.userData.noOutline = true; G.add(p); }
  const flagTex = canvasTex(512, 320, (x, w, hh) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f4f6fb' : '#c8102e'; x.fillRect(0, i * hh / 13, w, hh / 13 + 1); } x.fillStyle = '#1d2a6a'; x.fillRect(0, 0, w * 0.42, hh * 7 / 13); x.fillStyle = '#fff'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(18 + i * 34, 16 + j * 32, 6, 0, 7); x.fill(); } });
  const nvTex = canvasTex(512, 320, (x, w, hh) => { x.fillStyle = '#1f3a8a'; x.fillRect(0, 0, w, hh); x.fillStyle = '#e8c35a'; x.font = '900 40px Poppins'; x.fillText('BATTLE BORN', 30, 80); x.fillStyle = '#ffffff'; x.font = '900 60px serif'; x.fillText('★', 60, 160); x.font = '900 46px Poppins'; x.fillText('NEVADA', 30, 230); });
  for (const [fx, tex] of [[-3.6, flagTex], [3.0, nvTex]]) { mesh(cyl(0.04, 0.04, 3.2, 8), '#d9a43a', fx, 1.6, -6.4, G, 2.5); mesh(sph(0.08, 8), '#d9a43a', fx, 3.25, -6.4, G, 1.5); const g = new THREE.PlaneGeometry(1.2, 0.8, 12, 1); const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) + 0.6) * 4) * 0.06 * (pos.getX(i) + 0.6)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, toon('#ffffff', { map: tex, side: THREE.DoubleSide })); m.position.set(fx + 0.62, 2.7, -6.4); m.userData.noOutline = true; G.add(m); mesh(rbox(0.5, 0.15, 0.5), '#2a1420', fx, 0.08, -6.4, G, 2); }
  // gavel + block on the bench
  mesh(cyl(0.12, 0.13, 0.05, 16), '#4a2a18', 1.35, 1.97, -4.9, G, 2); { const gv = new THREE.Group(); gv.position.set(1.6, 2.0, -4.95); G.add(gv); U.gavel = gv; const arm = new THREE.Group(); gv.add(arm); U.gavelArm = arm; mesh(cyl(0.018, 0.022, 0.38, 8).rotateZ(Math.PI / 2), '#6a3a1e', -0.17, 0.08, 0, arm, 2); mesh(cyl(0.06, 0.06, 0.18, 14), '#5a2e16', -0.32, 0.08, 0, arm, 2.5); }
  // counsel tables + chairs, the bar, the gallery
  for (const tx of [-2.2, 2.2]) { mesh(rbox(2.6, 0.07, 1.0, 0.02), '#7a4e30', tx, 0.78, -1.6, G, 4.5); for (const s of [-1, 1]) mesh(rbox(0.08, 0.76, 0.9), '#5a3420', tx + s * 1.2, 0.38, -1.6, G, 3);
    for (let k = 0; k < 3; k++) mesh(rbox(0.24, 0.006, 0.32), '#f4efe4', tx - 0.6 + k * 0.5, 0.82, -1.55, G, 0); mesh(rbox(0.3, 0.2, 0.08), '#14121a', tx + 0.9, 0.9, -1.7, G, 2); mesh(cyl(0.04, 0.035, 0.12, 10), '#e8eef8', tx - 1.0, 0.88, -1.8, G, 1.5); }
  for (let i = 0; i < 18; i++) mesh(cyl(0.035, 0.035, 0.9, 6), '#7a4e30', -5.6 + i * 0.66, 0.45, 0.4, G, 0); mesh(rbox(11.4, 0.1, 0.14), '#5a3420', 0, 0.95, 0.4, G, 3); mesh(rbox(1.2, 0.1, 0.14), '#5a3420', 0, 0.95, 0.4, G, 0);
  for (let r = 0; r < 4; r++) for (const s of [-1, 1]) { const bz = 1.6 + r * 1.1, bx = s * 3.0; mesh(rbox(4.6, 0.08, 0.5), '#6a4228', bx, 0.48, bz, G, 3.5); mesh(rbox(4.6, 0.6, 0.08), '#6a4228', bx, 0.8, bz + 0.26, G, 3.5); for (const e of [-1, 1]) mesh(rbox(0.08, 0.95, 0.6), '#5a3420', bx + e * 2.3, 0.48, bz, G, 3); }
}
const CTCARD = { judge: makeCard(COURT, 'judge', 1.78), kelley: makeCard(COURT, 'kelleySuit', 1.76), lawyer: makeCard(COURT, 'lawyer', 1.76), pros: makeCard(COURT, 'rep1', 1.8), pros2: makeCard(COURT, 'cowork1', 1.7), guard: makeCard(COURT, 'ukCop', 1.8) };
const GALLERY = ['gent', 'lady2', 'cowork1', 'admin', 'office', 'rep2', 'admin2', 'analyst'].map((k, i) => makeCard(COURT, k, 1.6 + (i % 3) * 0.05));
// UK court: no flags (the old US flags sit at x -3.6 and 3.0 behind the bench)
COURT.traverse(o => { if (o.isMesh && o.position.z === -6.4) o.visible = false; });
SETDEF.court = {
  state(t) {
    const U = COURT.userData; Object.values(CTCARD).forEach(hideCard); GALLERY.forEach(hideCard);
    const g1 = WT(11, 'jailed'); const strike = tt => t > tt - 0.25 && t < tt + 0.2 ? (t < tt ? sstep(tt - 0.25, tt - 0.08, t) * 0.8 - sstep(tt - 0.08, tt, t) * 1.3 : -0.5 * (1 - sstep(tt, tt + 0.2, t))) : 0;
    U.gavelArm.rotation.z = strike(g1);
    const jailed = t > g1;
    showCard(CTCARD.judge, V(0, 1.3, -5.75), { sit: 1, expr: 'neutral', armR: Math.abs(U.gavelArm.rotation.z) > 0.05 ? [1.6, 0.6] : [1.0, 1.4], armL: [1.0, 1.4], blink: blinkAt(t), talk: false });
    showCard(CTCARD.kelley, V(-2.35, 0, -0.95), { expr: jailed ? 'shocked' : 'annoyed', sweat: jailed ? 1 : 0, cuffed: jailed && t > WT(11, 'blackmail') - 0.2, blink: blinkAt(t, 0.4) });
    showCard(CTCARD.lawyer, V(-3.2, 0, -1.0), { expr: jailed ? 'annoyed' : 'neutral', armL: t < g1 ? [1.4, 0.8] : DOWN, blink: blinkAt(t, 1.2) });
    showCard(CTCARD.pros, V(1.85, 0, -1.0), { expr: jailed ? 'smug' : 'neutral', armR: t > WT(11, 'court') - 0.2 && t < WT(11, 'pounds') ? [1.9, 0.5] : DOWN, talk: t > WT(11, 'court') - 0.2 && t < WT(11, 'pounds'), blink: blinkAt(t, 0.8) });
    showCard(CTCARD.pros2, V(2.75, 0, -1.0), { expr: jailed ? 'happy' : 'neutral', blink: blinkAt(t, 1.7) });
    if (jailed) { const w = clamp((t - WT(11, 'blackmail') + 0.2) / 1.0); showCard(CTCARD.guard, lerpV(V(-4.8, 0, -0.4), V(-3.1, 0, -0.5), sstep(0, 1, w)), { expr: 'neutral', walk: w < 1 ? t * 3.3 : 0, blink: blinkAt(t, 2.2) }); }
    GALLERY.forEach((c, i) => showCard(c, V((i % 2 ? 1 : -1) * (1.6 + Math.floor(i / 4) * 1.6 + (i % 4 > 1 ? 0.8 : 0)), 0.03, 1.75 + (Math.floor(i / 2) % 2) * 1.1), { sit: 1, expr: jailed ? ['shocked', 'happy', 'neutral', 'annoyed'][i % 4] : 'neutral', talk: !jailed && (i + Math.floor(t * 1.5)) % 3 === 0, blink: blinkAt(t, i * 0.7) }));
  },
  off() { Object.values(CTCARD).forEach(hideCard); GALLERY.forEach(hideCard); },
  cams: { wide: { p: V(0.4, 2.4, 3.2), l: V(0, 1.6, -4), fov: 54 }, wideB: { p: V(0.2, 2.2, 2.2), l: V(0, 1.7, -4), fov: 50 },
    judge: { p: V(0.6, 2.2, -1.8), l: V(0, 2.3, -5.7), fov: 44 }, judgeB: { p: V(0.4, 2.25, -2.6), l: V(0, 2.3, -5.7), fov: 40 },
    kelley: { p: V(-0.9, 1.6, 1.9), l: V(-2.5, 1.35, -0.95), fov: 46 }, kelleyB: { p: V(-1.2, 1.55, 1.4), l: V(-2.5, 1.4, -0.95), fov: 44 },
    pros: { p: V(0.8, 1.6, 1.0), l: V(2.1, 1.45, -1.0), fov: 46 }, prosB: { p: V(1.1, 1.55, 0.5), l: V(2.1, 1.45, -1.0), fov: 42 } },
  fog: null, warm: 0.6 };
