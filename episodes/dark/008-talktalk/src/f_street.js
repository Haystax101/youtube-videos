
// =====================================================================================================
// STREET: a London street outside the glass TalkTalk tower (beat 1: a normal Wednesday; beat 10: customers
// streaming away, a news van and a reporter in front of the tower). Road runs along x (z -9..-2), camera side
// pavement z -2..10, plaza in front of the tower z -16..-9, tower facade at z = -16.
// =====================================================================================================
const STX = {};
const towerTex = canvasTex(1024, 2048, (x, w, h) => { const r = rng(401);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4fa0e8'); g.addColorStop(0.45, '#2a6fc0'); g.addColorStop(0.8, '#3a4fa8'); g.addColorStop(1, '#2a2f6a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  // sky + cloud reflections, diagonal glints
  for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.1})`; x.beginPath(); x.ellipse(r() * w, r() * h * 0.7, 120 + r() * 200, 20 + r() * 30, -0.1, 0, 7); x.fill(); }
  for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(255,240,220,.16)'; x.beginPath(); const u = r() * w; x.moveTo(u, 0); x.lineTo(u + 120, 0); x.lineTo(u - 500, h); x.lineTo(u - 620, h); x.fill(); }
  const bays = 10, floors = 12, bw = w / bays, fh = h / floors;
  for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { if (r() < 0.22) { x.fillStyle = r() < 0.5 ? 'rgba(255,214,140,.55)' : 'rgba(255,255,255,.25)'; x.fillRect(b * bw + 6, f * fh + 30, bw - 12, fh - 40); } }
  x.fillStyle = '#1a2040'; for (let f = 0; f <= floors; f++) x.fillRect(0, f * fh - 8, w, 24); // spandrels
  x.fillStyle = '#c9d4e6'; for (let b = 0; b <= bays; b++) x.fillRect(b * bw - 4, 0, 8, h); for (let f = 0; f <= floors; f++) x.fillRect(0, f * fh + 14, w, 4);
});
const lobbyTex = canvasTex(1024, 320, (x, w, h) => { x.fillStyle = '#ffe2b0'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a2a8a'; x.fillRect(330, 40, 364, 150); x.fillStyle = '#ffffff'; x.font = '900 70px Poppins'; x.textAlign = 'center'; x.fillText('TalkTalk', w / 2, 140);
  x.fillStyle = '#8a6a4a'; x.fillRect(380, 220, 264, 100); x.fillStyle = '#5a3a2a'; x.fillRect(380, 220, 264, 14); x.fillStyle = '#f2d5a0'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(70 + i * 180, 20, 26, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(40,30,60,.5)'; x.fillRect(80, 200, 60, 120); x.fillRect(880, 180, 50, 140); x.fillStyle = '#2f8a3a'; x.beginPath(); x.arc(110, 190, 50, 0, 7); x.fill(); x.beginPath(); x.arc(905, 170, 45, 0, 7); x.fill();
  x.fillStyle = 'rgba(160,210,255,.25)'; x.fillRect(0, 0, w, h); x.fillStyle = '#20243a'; for (let i = 0; i <= 8; i++) x.fillRect(i * w / 8 - 5, 0, 10, h); x.fillRect(0, 0, w, 12); });
function brickFacade(wm, hm, floors, bays, seed, col = '#a8442e', shop = null) { return canvasTex(Math.round(wm * 48), Math.round(hm * 48), (x, w, h) => { const r = rng(seed);
  x.fillStyle = col; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let u = (y / 8) % 2 ? -12 : 0; u < w; u += 24) { x.fillStyle = `hsl(${12 + r() * 8},${45 + r() * 15}%,${34 + r() * 10}%)`; x.fillRect(u + 1, y + 1, 22, 6); }
  const gh = shop ? h * 4.5 / hm : 0, fh = (h - gh - 60) / floors, bw = w / bays;
  x.fillStyle = '#efe6d2'; x.fillRect(0, 0, w, 40); x.fillStyle = '#d8ccb0'; x.fillRect(0, 40, w, 10); for (let f = 1; f < floors; f++) { x.fillStyle = '#efe6d2'; x.fillRect(0, 50 + f * fh - 6, w, 8); }
  for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { const wx = b * bw + bw * 0.22, wy = 50 + f * fh + fh * 0.18, ww = bw * 0.56, wh = fh * 0.66;
    x.fillStyle = '#efe6d2'; x.fillRect(wx - 6, wy - 10, ww + 12, wh + 18); x.fillStyle = r() < 0.25 ? '#ffd890' : '#24345a'; x.fillRect(wx, wy, ww, wh); x.fillStyle = 'rgba(160,200,255,.35)'; x.beginPath(); x.moveTo(wx, wy + wh * 0.6); x.lineTo(wx + ww * 0.5, wy); x.lineTo(wx + ww * 0.75, wy); x.lineTo(wx, wy + wh); x.fill();
    x.fillStyle = '#efe6d2'; x.fillRect(wx, wy + wh / 2 - 3, ww, 6); x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillStyle = '#d8ccb0'; x.fillRect(wx - 10, wy + wh + 6, ww + 20, 8); }
  if (shop) { const y0 = h - gh; x.fillStyle = shop.fascia; x.fillRect(0, y0, w, 60); x.fillStyle = '#ffffff'; x.font = '900 44px Poppins'; x.textAlign = 'center'; x.fillText(shop.name, w / 2, y0 + 46);
    x.fillStyle = '#2a2030'; x.fillRect(0, y0 + 60, w, gh - 60); for (let b = 0; b < 4; b++) { x.fillStyle = 'rgba(255,220,150,.85)'; x.fillRect(16 + b * w / 4, y0 + 80, w / 4 - 32, gh - 110); x.fillStyle = 'rgba(80,50,40,.6)'; x.fillRect(16 + b * w / 4, y0 + gh - 90, w / 4 - 32, 30); }
    x.fillStyle = '#14121a'; x.fillRect(w / 2 - 40, y0 + 90, 80, gh - 90); } }); }
function stoneFacade(wm, hm, floors, bays, seed, shop) { return canvasTex(Math.round(wm * 48), Math.round(hm * 48), (x, w, h) => { const r = rng(seed);
  x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 24) { x.fillStyle = 'rgba(120,100,70,.18)'; x.fillRect(0, y, w, 2); for (let u = (y / 24) % 2 ? 0 : 40; u < w; u += 80) x.fillRect(u, y, 2, 24); }
  const gh = h * 5 / hm, fh = (h - gh - 70) / floors, bw = w / bays; x.fillStyle = '#d4c6a4'; x.fillRect(0, 0, w, 56); x.fillStyle = '#bfae88'; x.fillRect(0, 56, w, 14);
  for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { const wx = b * bw + bw * 0.2, wy = 70 + f * fh + fh * 0.16, ww = bw * 0.6, wh = fh * 0.68;
    x.fillStyle = '#bfae88'; x.fillRect(wx - 8, wy - 14, ww + 16, 12); if (f === 0) { x.beginPath(); x.moveTo(wx - 10, wy - 14); x.lineTo(wx + ww / 2, wy - 40); x.lineTo(wx + ww + 10, wy - 14); x.fill(); }
    x.fillStyle = r() < 0.3 ? '#ffd890' : '#2a3a62'; x.fillRect(wx, wy, ww, wh); x.fillStyle = 'rgba(170,210,255,.3)'; x.fillRect(wx, wy, ww * 0.35, wh); x.fillStyle = '#f4ecd8'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh / 3, ww, 4); }
  for (let b = 0; b <= bays; b++) { x.fillStyle = 'rgba(120,100,70,.25)'; x.fillRect(b * bw - 3, 70, 6, h - gh - 70); }
  const y0 = h - gh; x.fillStyle = shop.fascia; x.fillRect(0, y0, w, 64); x.fillStyle = '#ffffff'; x.font = '900 46px Poppins'; x.textAlign = 'center'; x.fillText(shop.name, w / 2, y0 + 48);
  for (let b = 0; b < 5; b++) { x.fillStyle = b === 2 ? '#3a2a20' : 'rgba(255,220,150,.85)'; x.fillRect(14 + b * w / 5, y0 + 84, w / 5 - 28, gh - 100); x.fillStyle = '#d4c6a4'; x.fillRect(b * w / 5 - 8, y0 + 64, 16, gh - 64); } }); }
const streetSky = (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a5ad0'); g.addColorStop(0.3, '#5a8ae8'); g.addColorStop(0.46, '#a8c4f0'); g.addColorStop(0.5, '#ffd2a8'); g.addColorStop(0.56, '#ffb890'); g.addColorStop(1, '#6a5a70'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(411); for (let i = 0; i < 26; i++) { const cx = r() * w, cy = h * (0.18 + r() * 0.26), s = 30 + r() * 60; x.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + k * s * 0.6, cy - Math.sin(k / 4 * Math.PI) * s * 0.5, s * (0.5 + 0.3 * Math.sin(k)), 0, 7); x.fill(); } x.fillStyle = 'rgba(255,190,170,.5)'; x.fillRect(cx - s * 0.4, cy + s * 0.1, s * 3, s * 0.2); }
  for (let u = 0; u < w;) { const bw = 8 + r() * 20, bh = 10 + r() * 40; x.fillStyle = '#9a8aa8'; x.fillRect(u, h * 0.5 - bh, bw, bh + 2); u += bw; } };
{ const G = STREET;
  skyDome(G, streetSky, 110);
  G.add(new THREE.HemisphereLight('#d8e8ff', '#9a7060', 1.25));
  const sun = new THREE.DirectionalLight('#ffe0b0', 1.6); sun.position.set(-22, 30, 18); sun.target.position.set(0, 0, -8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 90 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; G.add(sun, sun.target);
  // ground: pavements everywhere, then the road
  const pv = paveTex.clone(); pv.needsUpdate = true; pv.repeat.set(60, 40); const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 160), toon('#ffffff', { map: pv })); ground.rotation.x = -Math.PI / 2; ground.position.z = -10; ground.receiveShadow = true; ground.userData.noHull = true; G.add(ground);
  const roadT = canvasTex(1024, 256, (x, w, h) => { const r = rng(413); x.fillStyle = '#3a3840'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.08})`; x.fillRect(r() * w, r() * h, 2, 2); }
    x.fillStyle = '#f4f2ea'; for (let u = 0; u < w; u += 128) x.fillRect(u + 10, h / 2 - 4, 70, 8); x.fillStyle = '#f2c230'; for (const y of [14, 26, h - 30, h - 18]) x.fillRect(0, y, w, 6); }, true);
  roadT.repeat.set(24, 1); const road = new THREE.Mesh(new THREE.PlaneGeometry(240, 7), toon('#ffffff', { map: roadT })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, -5.5); road.receiveShadow = true; road.userData.noHull = true; G.add(road);
  for (const kz of [-2, -9]) mesh(rbox(240, 0.16, 0.3, 0.02), '#b8b0a8', 0, 0.08, kz, G, 2.5);
  for (let i = 0; i < 7; i++) { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 6.4), basic('#f4f2ea')); st.rotation.x = -Math.PI / 2; st.position.set(2.0 + i * 0.9, 0.02, -5.5); st.userData.noOutline = true; G.add(st); }
  for (const bz of [-1.6, -9.4]) for (const bx of [1.3, 8.3]) { mesh(cyl(0.05, 0.05, 2.4, 10), '#14121a', bx, 1.2, bz, G, 2); for (let k = 0; k < 5; k++) mesh(cyl(0.055, 0.055, 0.22, 10), '#f4f2ea', bx, 0.3 + k * 0.44, bz, G, 0); mesh(sph(0.2, 16), basic('#ffa020'), bx, 2.55, bz, G, 3); glow(G, bx, 2.55, bz, '#ffa020', 1.0, 0.6); }
  // ---- the TalkTalk tower ----
  const tw = 16, th = 44, tz = -16; const tower = mesh(new THREE.BoxGeometry(tw, th, 14), toon('#ffffff', { map: towerTex }), 0, th / 2, tz - 7, G, 5);
  { const top = mesh(rbox(tw - 2, 3, 12, 0.05), '#d8e0ee', 0, th + 1.5, tz - 7, G, 4); mesh(rbox(tw + 0.4, 0.5, 14.4, 0.05), '#c9d4e6', 0, th, tz - 7, G, 3);
    const sg = textCanvas(1400, 300, (x, w, h) => { x.fillStyle = '#6a2a8a'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 40); x.fill(); x.lineWidth = 12; x.strokeStyle = '#0e0b16'; x.stroke(); x.fillStyle = '#ffffff'; x.font = '900 220px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TalkTalk', w / 2, h / 2 + 12); }); sg.update();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.36), basic('#ffffff', { map: sg.t })); p.position.set(0, th + 1.6, tz - 0.95); p.userData.noOutline = true; G.add(p); glow(G, 0, th + 1.6, tz + 0.2, '#c2188f', 16, 0.3);
    mesh(cyl(0.12, 0.12, 6, 8), '#c9d4e6', 4, th + 6, tz - 6, G, 2); mesh(sph(0.2, 10), basic('#ff3b4a'), 4, th + 9, tz - 6, G, 0); }
  { mesh(rbox(tw + 0.2, 0.3, 14.2), '#3a3e50', 0, 5.2, tz - 7, G, 3); const lob = new THREE.Mesh(new THREE.PlaneGeometry(tw - 0.4, 5), basic('#ffffff', { map: lobbyTex })); lob.position.set(0, 2.5, tz + 0.03); lob.userData.noOutline = true; G.add(lob);
    mesh(rbox(6, 0.25, 3, 0.04), '#2a2e40', 0, 4.1, tz + 1.5, G, 4); for (const s of [-1, 1]) mesh(cyl(0.08, 0.08, 4, 10), '#c9d4e6', s * 2.8, 2, tz + 2.85, G, 2);
    const cs = textCanvas(1200, 150, (x, w, h) => { x.fillStyle = '#6a2a8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '900 110px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TalkTalk', w / 2, h / 2 + 6); }); cs.update();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.7), basic('#ffffff', { map: cs.t })); p.position.set(0, 4.1, tz + 3.02); p.userData.noOutline = true; G.add(p);
    for (const s of [-1, 1]) { mesh(rbox(1.0, 2.6, 0.08, 0.01), toon('#9fd0ff', { transparent: true, opacity: 0.55 }), s * 0.55, 1.3, tz + 0.1, G, 2); mesh(rbox(0.04, 0.9, 0.06), '#c9d4e6', s * 0.12, 1.2, tz + 0.18, G, 1); }
    for (let i = 0; i < 3; i++) mesh(rbox(6 - i * 0.6, 0.15, 0.6), '#cfc6ba', 0, 0.075 + i * 0.15, tz + 0.9 - i * 0.35 + 0.35 * 2 - 0.7, G, 2); }
  // plaza: planters, a stone monolith sign, benches, plane trees
  { const mono = textCanvas(300, 700, (x, w, h) => { x.fillStyle = '#2a2e40'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a2a8a'; x.fillRect(20, 40, w - 40, 160); x.fillStyle = '#ffffff'; x.font = '900 58px Poppins'; x.textAlign = 'center'; x.fillText('TalkTalk', w / 2, 140); x.fillStyle = '#c9d4e6'; x.font = '800 30px Poppins'; x.fillText('HEAD OFFICE', w / 2, 260); x.fillText('11 EVERSHOLT', w / 2, 320); }); mono.update();
    mesh(rbox(1.2, 2.8, 0.4, 0.03), '#2a2e40', -7.0, 1.4, -13.8, G, 4); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6), basic('#ffffff', { map: mono.t })); p.position.set(-7.0, 1.4, -13.59); p.userData.noOutline = true; G.add(p); }
  const tree = (x0, z0, s = 1) => { mesh(cyl(0.14 * s, 0.2 * s, 3.4 * s, 10), '#6a5040', x0, 1.7 * s, z0, G, 3); for (let k = 0; k < 7; k++) { const a = k * 0.9; mesh(sph(1.0 * s, 12), k % 2 ? '#3f8a3a' : '#4f9a42', x0 + Math.sin(a) * 0.9 * s, (3.8 + (k % 3) * 0.5) * s, z0 + Math.cos(a) * 0.7 * s, G, 3.5); } mesh(rbox(1.2, 0.08, 1.2), '#4a4038', x0, 0.04, z0, G, 2); };
  for (const [px, pz] of [[-7.8, -11.8], [7.8, -11.8], [-14, -10.9], [14, -10.9], [-26, -10.9], [26, -10.9]]) tree(px, pz, 1.1);
  for (const s of [-1]) { mesh(rbox(2.4, 0.6, 1.0, 0.04), '#cfc6ba', s * 4.4, 0.3, -13.4, G, 3); for (let k = 0; k < 12; k++) mesh(sph(0.2, 10), k % 2 ? '#3f8a3a' : '#2f7a34', s * 4.4 - 0.95 + (k % 6) * 0.38, 0.68 + (k % 3) * 0.04, -13.4 + (k < 6 ? -0.2 : 0.2), G, 2); for (let k = 0; k < 10; k++) mesh(sph(0.07, 8), ['#d7263d', '#ffcf3f', '#ffffff'][k % 3], s * 4.4 - 0.9 + k * 0.2, 0.86, -13.4 + Math.sin(k * 2.1) * 0.3, G, 1); }
  mesh(rbox(2.0, 0.1, 0.5, 0.02), '#6a5040', 4.4, 0.48, -15.2, G, 2.5); for (const s of [-1, 1]) mesh(rbox(0.08, 0.46, 0.46), '#14121a', 4.4 + s * 0.9, 0.23, -15.2, G, 1.5);
  // ---- neighbours: red brick on the left, Portland stone on the right, more along the street ----
  const bld = (x0, x1, h, z, tex, depth = 14) => { const m = mesh(new THREE.BoxGeometry(x1 - x0, h, depth), toon('#ffffff', { map: tex }), (x0 + x1) / 2, h / 2, z - depth / 2, G, 4.5); mesh(rbox(x1 - x0 + 0.4, 0.5, depth + 0.4, 0.05), '#efe6d2', (x0 + x1) / 2, h + 0.25, z - depth / 2, G, 3); return m; };
  bld(-21, -9, 17, -10, brickFacade(12, 17, 4, 4, 421, '#a8442e', { name: 'CAFE', fascia: '#1f6a4a' }));
  bld(9, 22, 20, -10, stoneFacade(13, 20, 4, 5, 422, { name: 'NEWSAGENT', fascia: '#1f3a8a' }));
  bld(-33, -21, 14, -10, brickFacade(12, 14, 3, 4, 423, '#8a5a3a', { name: 'PUB', fascia: '#6a1a1a' }));
  bld(22, 33, 15, -10, brickFacade(11, 15, 3, 4, 424, '#b05a3a', { name: 'BAKERY', fascia: '#c2188f' }));
  bld(-46, -33, 18, -10, stoneFacade(13, 18, 3, 5, 425, { name: 'BANK', fascia: '#2a2e40' }));
  bld(33, 46, 13, -10, brickFacade(13, 13, 3, 5, 426, '#9a4a36', { name: 'CHEMIST', fascia: '#1f8a6a' }));
  // awning over the cafe
  { const aw = canvasTex(256, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#1f8a5a'; x.fillRect(i * 16, 0, 16, h); } }); const a = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.6), toon('#ffffff', { map: aw, side: THREE.DoubleSide })); a.position.set(-15, 3.6, -9.4); a.rotation.x = -1.0; G.add(a);
    for (const s of [-1, 1]) { mesh(cyl(0.4, 0.4, 0.05, 14), '#c9ccd6', -15 + s * 2.5, 0.75, -8.6 + 0.2, G, 2); mesh(cyl(0.03, 0.03, 0.75, 6), '#14121a', -15 + s * 2.5, 0.37, -8.4, G, 0); } }
  // ---- near pavement furniture ----
  const lamp = (lx, lz) => { mesh(cyl(0.08, 0.13, 5.4, 10), '#14121a', lx, 2.7, lz, G, 2.5); mesh(cyl(0.18, 0.2, 0.4, 10), '#14121a', lx, 0.2, lz, G, 2); mesh(rbox(0.06, 0.06, 0.8), '#14121a', lx, 5.3, lz + (lz > -5 ? -0.4 : 0.4), G, 1.5);
    const hz = lz + (lz > -5 ? -0.8 : 0.8); mesh(new THREE.ConeGeometry(0.32, 0.3, 4), '#14121a', lx, 5.25, hz, G, 2); mesh(rbox(0.36, 0.3, 0.36, 0.02), basic('#fff2c8'), lx, 4.98, hz, G, 2); };
  for (const lx of [-16, -4, 12, 24]) lamp(lx, -1.7); for (const lx of [-11, 11]) lamp(lx, -9.3);
  // red phone box
  { const pb = new THREE.Group(); pb.position.set(-6.4, 0, 0.6); G.add(pb); mesh(rbox(1.0, 2.5, 1.0, 0.04), '#d7263d', 0, 1.25, 0, pb, 4); mesh(rbox(1.1, 0.25, 1.1, 0.06), '#d7263d', 0, 2.6, 0, pb, 3);
    const tp = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#14121a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '900 40px Poppins'; x.textAlign = 'center'; x.fillText('TELEPHONE', w / 2, 46); }); const sgn = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), basic('#ffffff', { map: tp })); sgn.position.set(0, 2.32, 0.51); sgn.userData.noOutline = true; pb.add(sgn);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) { const g = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.24), basic('#cfe4ff')); g.position.set(-0.27 + i * 0.27, 0.75 + j * 0.25, 0.505); g.userData.noOutline = true; pb.add(g); } }
  // post box, bollards, bin, bus stop
  mesh(cyl(0.3, 0.3, 1.3, 16), '#d7263d', -9, 0.65, -1.0, G, 3.5); mesh(sph(0.3, 16), '#d7263d', -9, 1.3, -1.0, G, 3); mesh(rbox(0.3, 0.05, 0.05), '#14121a', -9, 1.05, -0.7, G, 1);
  for (let i = 0; i < 6; i++) mesh(cyl(0.1, 0.12, 0.9, 10), '#14121a', -2.4 + i * 1.0, 0.45, -2.5, G, 2);
  { const bs = new THREE.Group(); bs.position.set(10, 0, 0.4); G.add(bs); mesh(rbox(3.6, 0.1, 1.4, 0.02), '#2a2e40', 0, 2.5, 0, bs, 3); mesh(new THREE.PlaneGeometry(3.4, 2.2), toon('#bfe0ff', { transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 1.3, -0.6, bs, 0); for (const s of [-1, 1]) mesh(cyl(0.05, 0.05, 2.5, 8), '#2a2e40', s * 1.7, 1.25, -0.6, bs, 1.5);
    mesh(rbox(2.4, 0.08, 0.4), '#c9ccd6', 0, 0.55, -0.35, bs, 1.5); mesh(cyl(0.05, 0.05, 3.0, 8), '#2a2e40', 2.2, 1.5, 0.6, bs, 1.5); mesh(cyl(0.3, 0.3, 0.06, 18).rotateX(Math.PI / 2), '#d7263d', 2.2, 2.9, 0.6, bs, 2);
    const ad = canvasTex(256, 360, (x, w, h) => { x.fillStyle = '#6a2a8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '900 46px Poppins'; x.textAlign = 'center'; x.fillText('FAST', w / 2, 120); x.fillText('BROADBAND', w / 2, 180); x.fillStyle = '#ffcf3f'; x.font = '900 60px Poppins'; x.fillText('£3.50', w / 2, 270); }); const ap = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), basic('#ffffff', { map: ad })); ap.position.set(-1.68, 1.3, 0.1); ap.rotation.y = Math.PI / 2; ap.userData.noOutline = true; bs.add(ap); }
  // ---- vehicles ----
  const busWin = (root, len, y, hgt) => { mesh(rbox(len, hgt, 2.58, 0.04), '#1a2440', 0.1, y, 0, root, 2); };
  const mkBus = () => { const c = profileCar(G, [[-5.5, 0.35], [5.5, 0.35], [5.55, 4.1], [5.3, 4.4], [-5.3, 4.4], [-5.5, 4.2]], 11, 2.5, '#d7263d', { wheels: [[-3.4, 1.15], [-3.4, -1.15], [3.6, 1.15], [3.6, -1.15]], wr: 0.5, rim: '#c9ccd6' });
    busWin(c.root, 10.4, 1.85, 0.9); busWin(c.root, 10.6, 3.35, 0.85); mesh(rbox(11.04, 0.14, 2.56, 0.02), '#f4f2ea', 0, 2.55, 0, c.root, 1.5);
    const ds = canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#14121a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffcf3f'; x.font = '900 58px Poppins'; x.textAlign = 'center'; x.fillText('73  OXFORD ST', w / 2, 68); }); const d = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.34), basic('#ffffff', { map: ds })); d.position.set(5.57, 2.9, 0); d.rotation.y = Math.PI / 2; d.userData.noOutline = true; c.root.add(d);
    for (const s of [-1, 1]) { const ad = canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#6a2a8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 60px Poppins'; x.textAlign = 'center'; x.fillText('TalkTalk  BROADBAND', w / 2, 68); }); const a = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.62), basic('#ffffff', { map: ad })); a.position.set(-1, 2.55, s * 1.3); a.rotation.y = s > 0 ? 0 : Math.PI; a.userData.noOutline = true; c.root.add(a); }
    mesh(sph(0.14, 10), basic('#fff8d0'), 5.55, 0.8, 0.9, c.root, 0); mesh(sph(0.14, 10), basic('#fff8d0'), 5.55, 0.8, -0.9, c.root, 0); return c; };
  const mkCab = () => { const c = profileCar(G, [[-2.3, 0.3], [2.3, 0.3], [2.35, 0.9], [1.6, 1.05], [1.0, 1.72], [-1.6, 1.78], [-2.3, 1.1]], 4.6, 1.75, '#1a1a22', { wheels: [[-1.45, 0.78], [-1.45, -0.78], [1.45, 0.78], [1.45, -0.78]], wr: 0.36, rim: '#c9ccd6' });
    mesh(rbox(2.4, 0.42, 1.8, 0.04), '#5a7aa8', -0.3, 1.4, 0, c.root, 1.5); mesh(rbox(0.5, 0.16, 0.24, 0.03), basic('#ffcf3f'), -0.2, 1.92, 0, c.root, 1.5); mesh(rbox(0.3, 0.3, 1.5, 0.05), '#c9ccd6', 2.25, 0.6, 0, c.root, 1.5); return c; };
  const mkCar = col => { const c = profileCar(G, [[-2, 0.3], [2, 0.3], [2.05, 0.85], [1.2, 1.0], [0.5, 1.45], [-1.6, 1.5], [-2, 1.0]], 4, 1.7, col, { wheels: [[-1.3, 0.75], [-1.3, -0.75], [1.3, 0.75], [1.3, -0.75]], wr: 0.33 });
    mesh(rbox(1.9, 0.38, 1.74, 0.04), '#3a4a6a', -0.5, 1.2, 0, c.root, 1.5); return c; };
  STX.cars = [[mkBus(), 1, 0, 6.5], [mkCab(), 1, 26, 6.5], [mkCar('#2f6fe0'), 1, 52, 6.5], [mkCab(), 1, 84, 6.5], [mkCab(), -1, 10, 5.5], [mkCar('#f4f2ea'), -1, 40, 5.5], [mkBus(), -1, 70, 5.5], [mkCar('#1f9a52'), -1, 100, 5.5]]
    .map(([c, dir, ph, sp]) => ({ c, dir, ph, sp }));
  // ---- news van + crew gear (beat 10) ----
  { const v = profileCar(G, [[-2.8, 0.35], [2.8, 0.35], [2.85, 1.2], [2.2, 2.4], [-2.8, 2.5]], 5.6, 2.0, '#f4f2ea', { wheels: [[-1.8, 0.95], [-1.8, -0.95], [1.9, 0.95], [1.9, -0.95]], wr: 0.4 });
    v.root.position.set(6.6, 0, -12.8); v.root.rotation.y = Math.PI; STX.van = v.root;
    mesh(rbox(5.62, 0.4, 2.04, 0.02), '#d7263d', 0, 1.1, 0, v.root, 1.5); mesh(rbox(1.2, 0.6, 2.04, 0.04), '#2a3a5a', 2.0, 1.75, 0, v.root, 1.5);
    const nt = canvasTex(512, 160, (x, w, h) => { x.fillStyle = '#1f3a8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '900 100px Poppins'; x.textAlign = 'center'; x.fillText('NEWS', w / 2 - 60, 118); x.fillStyle = '#d7263d'; x.beginPath(); x.arc(w - 90, h / 2, 50, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '900 40px Poppins'; x.fillText('LIVE', w - 90, h / 2 + 14); });
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.8), basic('#ffffff', { map: nt })); p.position.set(-0.8, 1.7, s * 1.03); p.rotation.y = s > 0 ? 0 : Math.PI; p.userData.noOutline = true; v.root.add(p); }
    const mast = new THREE.Group(); mast.position.set(-1.2, 2.5, 0); v.root.add(mast); STX.mast = mast; mesh(cyl(0.08, 0.08, 2.4, 8), '#c9ccd6', 0, 1.2, 0, mast, 2); const dish = mesh(new THREE.SphereGeometry(0.9, 20, 8, 0, Math.PI * 2, 0, 0.8), toon('#f4f2ea', { side: THREE.DoubleSide }), 0, 2.5, 0, mast, 3); dish.rotation.set(-0.5, 0, 0.9); mesh(cyl(0.03, 0.03, 0.9, 6), '#14121a', 0.3, 2.6, 0, mast, 0); }
  { const cr = new THREE.Group(); cr.position.set(-7.0, 0, -11.3); cr.rotation.y = Math.atan2(7.0 - 4.3, -11.3 + 12.0) + Math.PI; G.add(cr); STX.crew = cr; for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; const l = mesh(cyl(0.02, 0.02, 1.5, 6), '#14121a', Math.cos(a) * 0.25, 0.72, Math.sin(a) * 0.25, cr, 1); l.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); }
    mesh(rbox(0.3, 0.32, 0.6, 0.04), '#2a2a30', 0, 1.6, 0, cr, 2.5); mesh(cyl(0.11, 0.13, 0.3, 14).rotateX(Math.PI / 2), '#14121a', 0, 1.62, -0.42, cr, 2); mesh(sph(0.05, 8), basic('#ff3b4a'), 0.12, 1.8, 0.25, cr, 0);
    const lt = new THREE.PointLight('#ffffff', 0, 6, 1.4); lt.position.set(0.2, 2.2, -0.4); cr.add(lt); STX.crewL = lt; mesh(rbox(0.4, 0.3, 0.1, 0.03), basic('#fff8e0'), 0.5, 2.1, 0, cr, 1.5); }
}
// ---------- people ----------
const PED_K = ['cowork1', 'office', 'admin', 'gent', 'lady2', 'rep2', 'cowork2', 'analyst', 'staffA', 'admin2', 'rep3', 'staffB', 'critic', 'lady', 'teen2', 'engineer2'];
const PEDS = PED_K.map((k, i) => makeCard(STREET, k, 1.62 + (i % 4) * 0.05));
const SC = { rep: makeCard(STREET, 'rep1', 1.72), cam: makeCard(STREET, 'techB', 1.74) };
const BOXES = PEDS.map((_, i) => { const b = mesh(rbox(0.42, 0.3, 0.12, 0.02), '#6a2a8a', 0, -40, 0, STREET, 2); return b; });
let STT = null;
const sttimes = () => STT || (STT = { b10: VB(10), b11: VB(11), walk10: WT(10, 'walk') });
SETDEF.street = {
  state(t) { const T = sttimes(), exodus = t >= T.b10 - 0.2 && t < T.b11 + 0.5;
    // traffic: two lanes, wrap over 120 m; wheels roll
    for (const v of STX.cars) { const L = 120, d = ((v.ph + t * v.sp) % L + L) % L - L / 2; v.c.root.position.set(v.dir * d, 0, v.dir > 0 ? -3.75 : -7.25); v.c.root.rotation.y = v.dir > 0 ? 0 : Math.PI;
      v.c.root.position.y = Math.abs(Math.sin(t * 9 + v.ph)) * 0.015; for (const w of v.c.wheels) w.rotation.z = -(t * v.sp) / 0.4; }
    STX.van.visible = STX.crew.visible = exodus; STX.crewL.intensity = exodus ? 3 : 0; STX.mast.rotation.y = Math.sin(t * 0.3) * 0.2;
    // pedestrians
    PEDS.forEach((c, i) => { const r = rng(i * 31 + 7), dir = r() < 0.5 ? 1 : -1, sp = 1.1 + r() * 0.5, lane = [0.2, 1.4, -9.8, -10.4][i % 4], ph = r() * 60;
      const box = BOXES[i];
      if (exodus) { // everyone streams out of the tower doors and away
        const k = t - T.b10 + 0.2 - (i * 0.42) % 5.2; const side = i % 2 ? 1 : -1;
        if (k < 0) { // before their turn: already out on the pavements, walking away
          const x = side * (6 + ((i * 3.7) % 14) + (t - T.b10) * sp); showCard(c, V(x, 0, [0.4, 1.4, -9.8, -10.3][i % 4]), { walk: t * 3.4 * sp, expr: ['annoyed', 'angry', 'annoyed', 'neutral'][i % 4], armR: i % 3 === 0 ? [2.6, 2.6] : DOWN, armL: [0.3, 0.2], talk: i % 3 === 0 ? 1 : 0 });
          c.spin = side > 0 ? 0 : Math.PI; box.position.y = -40; return; }
        const lz = -9.75 - (i % 3) * 0.3; const p = path([V(side * 0.4, 0, -15.4), V(side * (0.9 + (i % 3) * 0.25), 0, -12.8), V(side * (2.0 + (i % 3) * 0.4), 0, lz), V(side * 44, 0, lz)], k * sp / 50);
        showCard(c, p, { walk: t * 3.4 * sp, expr: ['annoyed', 'angry', 'annoyed', 'smug'][i % 4], armR: i % 3 === 1 ? [1.25, 1.0] : i % 3 === 0 ? [2.6, 2.6] : DOWN, armL: i % 3 === 1 ? [1.25, 1.0] : [0.3, 0.2], talk: i % 3 === 0 ? 1 : 0, blink: blinkAt(t, i) });
        c.spin = side > 0 ? 0 : Math.PI;
        if (i % 3 === 1) { box.position.set(p.x, 0.78, p.z + 0.25); box.rotation.y = 0; } else box.position.y = -40; return; }
      box.position.y = -40;
      if (i === 4 || i === 5) { showCard(c, V(8.9 + (i - 4) * 1.15, 0, 1.2), { expr: i === 4 ? 'happy' : 'delighted', armR: i === 4 ? [1.4 + 0.3 * Math.sin(t * 3), 1.0] : DOWN, armL: DOWN, talk: i === 4 ? Math.max(0, Math.sin(t * 5)) : 0, blink: blinkAt(t, i), lean: Math.sin(t * 1.5 + i) * 0.04 }); c.spin = 0; return; }
      const L = 70, x = dir * ((((ph + t * sp) % L) + L) % L - L / 2); showCard(c, V(x, 0, lane), { walk: t * 3.4 * sp, expr: ['happy', 'neutral', 'happy', 'smug'][i % 4], armR: i % 5 === 2 ? [2.6, 2.6] : DOWN, armL: i % 4 === 1 ? [1.0, 1.6] : DOWN, talk: i % 5 === 2 ? 1 : 0, blink: blinkAt(t, i) }); c.spin = dir > 0 ? 0 : Math.PI; });
    if (exodus) { showCard(SC.rep, V(-4.3, 0, -12.0), { expr: 'neutral', armR: [1.35 + 0.08 * Math.sin(t * 2), 1.25], armL: [0.6 + 0.4 * Math.max(0, Math.sin(t * 2.3)), 0.6], talk: 1, blink: blinkAt(t, 2), lean: Math.sin(t * 1.2) * 0.03 });
      showCard(SC.cam, V(-7.9, 0, -10.9), { expr: 'neutral', armR: [1.4, 1.3], armL: [1.6, 1.2], blink: blinkAt(t, 1) }); }
    else { hideCard(SC.rep); hideCard(SC.cam); }
  },
  off() { PEDS.forEach(hideCard); hideCard(SC.rep); hideCard(SC.cam); },
  cams: {
    est: { p: V(-1.5, 1.3, 9), l: V(0, 8.5, -16), fov: 58 },        // establishing: low on the near pavement, the whole tower and street
    estB: { p: V(-0.8, 1.5, 5.0), l: V(0, 11, -16), fov: 58 },
    tower: { p: V(1.5, 1.0, 2.5), l: V(0, 22, -16), fov: 60 },     // tilt up the glass tower to the TalkTalk crown sign
    towerB: { p: V(1.2, 1.0, 1.2), l: V(0, 44, -17), fov: 52 },
    street: { p: V(-14, 1.6, 1.0), l: V(4, 3, -8), fov: 52 },      // down the street: buses, cabs, the brick and stone fronts
    streetB: { p: V(-10, 1.6, 0.4), l: V(6, 3, -8), fov: 52 },
    bus: { p: V(6.0, 0.6, -0.8), l: V(-2, 2.4, -5), fov: 58 },     // low on the kerb as the traffic sweeps past
    phonebox: { p: V(-3.4, 1.4, 4.2), l: V(-6.4, 1.6, -1), fov: 48 }, // red phone box and passers-by
    door: { p: V(0.4, 1.7, -9.5), l: V(0, 2.4, -16), fov: 58 },    // the tower entrance with its sign (beat 10: people pouring out)
    doorB: { p: V(0.3, 1.6, -11.2), l: V(0, 2.3, -16), fov: 56 },
    crowd: { p: V(-0.5, 2.8, 6), l: V(0, 1.6, -12), fov: 40 },     // over the road: crowd streaming away, news van, reporter
    crowdB: { p: V(-0.6, 2.3, 2.6), l: V(-0.4, 1.6, -12), fov: 40 },
    reporter: { p: V(-5.4, 1.6, -9.25), l: V(-3.6, 1.8, -13.8), fov: 52 },
    reporterB: { p: V(-5.0, 1.55, -10.0), l: V(-3.8, 1.7, -13.8), fov: 48 }, // reporter to camera, van and tower behind
    high: { p: V(0, 16, 14), l: V(0, 3, -10), fov: 50 },           // drone view of the street
  },
  fog: new THREE.Fog('#e8c0b0', 50, 150), warm: 0,
};
