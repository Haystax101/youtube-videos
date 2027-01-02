// Car-hack props and screen drawers (2015: a mid-size SUV hacked on a six-lane highway, two researchers in a basement). First used by
// Sluth dark/032 (car from miles away). Every site, company, song and sign drawn here is invented: plain words only, no real logos,
// car brands or song titles. 3D props are Groups, chunky and saturated to sit with the sticky cast and the Blender-baked suv2015_cabin /
// highway2015 / traffic2015 / basement2015 sets; everything is a pure function of the arguments (nothing keeps time).
//   drive(segs)                  speed profile [[t, v], ...] (m/s, linear between points) -> { v(t), d(t) distance, w(t, R, cap) capped wheel angle }
//   road(T, HW, P, o)            repeats highway2015's 48 m tile along x: userData.set(dist) scrolls it (gantry / overpass: userData.place(k, x))
//   wheels(T, P, body, kind)     clones traffic2015 wheels onto a body: returns { roll(angle) }
//   blob(T, w, l, o)             soft contact shadow under a vehicle (plane on the ground, noCheck)
//   skyBall(T, o)                big gradient sky sphere with soft painted clouds (no fog, not inked)
//   airBlast(T, o)               streaks of cold air along +z: userData.set(t, k)
//   spray(T, o)                  washer jet droplets rising along +y (local): userData.set(t, k)
//   glassFluid(T, w, h)          see-through plane of washer fluid and wiper arcs: userData.set(k, wipeL, wipeR, t)
//   tie(T, o)                    a loose tie (knot at the origin, hangs down -y, front +z): userData.flap(t, k)
//   shoe(T, o)                   a dress shoe on a trouser leg (sole on y 0, toe toward +z) for the footwell insert
//   rings(T, o)                  sound rings spreading from a speaker along +z: userData.set(t, k)
//   shaft(T, len, w0, w1, o)     a soft light shaft along -y from its origin (the window sunbeam): userData.k(a)
//   motes(T, n, o)               dust motes drifting inside a shaft: userData.set(t, from, dir, len, r)
// Canvas drawers (ctx, w, h, o): drawTouch (nav | call | radio | faces | off), drawCluster, drawCode, drawTrack, drawReport, drawNews,
// drawYears, drawDiagram, drawHouse, drawRecall, drawRadioUnit, hackerFace (the two grinning faces, used on the touchscreen).
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.6, ...o });
const INK = '#17121c', YEL = '#ffd23a', RED = '#ff3b30', GREEN = '#2fd06a', BLUE = '#1d3f9e', PINK = '#ff3ab0', CYAN = '#3ae8ff', ORANGE = '#ff8a2a';
export const PAL = { INK, YEL, RED, GREEN, BLUE, PINK, CYAN, ORANGE };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const font = (x, s, c = '#fff', wgt = 800, fam = 'Poppins') => { x.font = `${wgt} ${s}px ${fam}`; x.fillStyle = c; };
const txt = (x, s, c, t, X0, Y0, al = 'center', wgt = 800) => { font(x, s, c, wgt); x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X0, Y0); };
const outl = (x, s, c, t, X0, Y0, al = 'center', lw = 0.16) => { font(x, s, c); x.textAlign = al; x.textBaseline = 'alphabetic'; x.lineWidth = s * lw; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };
const rr = (x, X0, Y0, w, h, r, fill, stroke, lw = 4) => { x.beginPath(); x.roundRect(X0, Y0, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(); } };
const fitS = (x, s, t, maxW, wgt = 800) => { font(x, s, '#000', wgt); const m = x.measureText(t).width; return m > maxW ? s * maxW / m : s; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const quiet = (g) => { g.traverse(q => { q.userData.noCheck = q.userData.noFit = q.userData.noInk = true; q.userData.inkClass = 'hidden'; if (q.isMesh) { q.castShadow = false; q.receiveShadow = false; } }); return g; };

// ------------------------------------------------------------------ motion
// speed profile: [[t, v], ...] with v in m/s, linear between points, held before the first and after the last. d(t) is the exact distance.
export function drive(segs) {
  const P = segs.slice().sort((a, b) => a[0] - b[0]), v = (t) => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, va] = P[i - 1], [b, vb] = P[i]; return va + (vb - va) * (t - a) / (b - a); } return P.at(-1)[1]; };
  const area = (t, cap = Infinity) => { let s = 0, t0 = P[0][0]; const seg = (a, b, va, vb) => { const n = 24, h = (b - a) / n; let q = 0; for (let i = 0; i < n; i++) { const m = a + (i + 0.5) * h; q += Math.min(cap, va + (vb - va) * (m - a) / (b - a || 1)) * h; } return q; };
    if (t <= t0) return Math.min(cap, P[0][1]) * (t - t0); for (let i = 1; i < P.length; i++) { const [a, va] = P[i - 1], [b, vb] = P[i]; if (t <= b) return s + seg(a, t, va, va + (vb - va) * (t - a) / (b - a)); s += seg(a, b, va, vb); }
    return s + Math.min(cap, P.at(-1)[1]) * (t - P.at(-1)[0]); };
  return { v, d: (t) => area(t), w: (t, R, cap = 7.5) => area(t, cap * R) / R };   // w: wheel angle, spin capped at cap rad/s (0.25 rad a frame) so lugs never strobe
}
// highway2015 road: n tiles of atlas_a from k0 on; set(dist) scrolls them toward -x (our car stands still at x 0 and the world moves)
export function road(T, HW, P, o = {}) {
  const tile = HW.getObjectByName('atlas_a'), k0 = o.k0 ?? -4, n = o.n ?? 15, tiles = [tile];
  for (let i = 1; i < n; i++) { const c = tile.clone(); HW.add(c); tiles.push(c); }
  const x0 = tile.position.x, items = { gantry: P.gantry, over: P.over };
  HW.userData.set = (dist) => { const m = ((dist % 48) + 48) % 48; tiles.forEach((c, i) => { c.position.x = x0 + (k0 + i) * 48 - m; c.updateMatrix(); }); };
  HW.userData.place = (k, x) => { const g = items[k]; if (!g) return; g.visible = x != null && x > -400 && x < 700; if (g.visible) g.position.x = x; };
  HW.userData.set(0); return HW;
}
// wheels of a traffic2015 body (kind 'suv' | 'semi' | 'box'), cloned from the floating templates
const WHEELS = { suv: ['wsuv', 0.36, [[1.35, -0.8], [1.35, 0.8], [-1.35, -0.8], [-1.35, 0.8]]],
  semi: ['wsemi', 0.52, [[4.75, -1.0], [4.75, 1.0], ...[0.15, -1.2, -9.3, -10.55].flatMap(x => [[x, -0.72], [x, -1.06], [x, 0.72], [x, 1.06]])]],
  box: ['wsemi', 0.52, [[2.6, -1.0], [2.6, 1.0], [-2.9, -0.72], [-2.9, -1.06], [-2.9, 0.72], [-2.9, 1.06]]] };
export function wheels(T, P, body, kind, clonePart) {
  const [w, R, at] = WHEELS[kind], list = at.map(([x, z]) => clonePart(T, P[w], body, [x, R, z]));
  return { R, list, roll: (a) => list.forEach(q => q.userData.turn(a)) };
}
export function blob(T, w, l, o = {}) {
  const c = canvas(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new T.CanvasTexture(c), m = new T.Mesh(new T.PlaneGeometry(l, w), new T.MeshBasicMaterial({ map: t, color: o.color || '#1c1424', transparent: true, opacity: o.opacity ?? 0.55, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = o.y ?? 0.015; m.renderOrder = 1; m.name = 'contact_blob'; Object.assign(m.userData, { noCheck: true, noFit: true, noInk: true, noDepth: true, inkClass: 'hidden' }); return m;
}
export function skyBall(T, o = {}) {
  const c = canvas(64, 1024), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, o.top || '#2f7fe0'); g.addColorStop(0.36, o.mid || '#69a8f0'); g.addColorStop(0.49, o.horizon || '#cfe4fa'); g.addColorStop(0.52, o.low || '#e8eef2'); g.addColorStop(1, o.low || '#e8eef2'); x.fillStyle = g; x.fillRect(0, 0, 64, 1024);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const sky = new T.Mesh(new T.SphereGeometry(o.r || 2400, 48, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  // soft flat clouds on a second shell
  const cc = canvas(2048, 512), y = cc.getContext('2d'); let s = o.seed || 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const cx = r() * 2048, cy = 250 + r() * 200, n = 5 + Math.floor(r() * 6), sc = 0.6 + r() * 0.9; for (let j = 0; j < n; j++) { const rx = (40 + r() * 70) * sc, px = cx + (j - n / 2) * rx * 0.9, py = cy - r() * 30 * sc;
    const gr = y.createRadialGradient(px, py, 0, px, py, rx); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(250,252,255,.75)'); gr.addColorStop(1, 'rgba(240,246,255,0)'); y.fillStyle = gr; y.beginPath(); y.arc(px, py, rx, 0, 7); y.fill(); } }
  const ct = new T.CanvasTexture(cc); ct.colorSpace = T.SRGBColorSpace; ct.wrapS = T.RepeatWrapping;
  const cl_ = new T.Mesh(new T.SphereGeometry((o.r || 2400) * 0.96, 48, 16, 0, Math.PI * 2, Math.PI * 0.18, Math.PI * 0.32), new T.MeshBasicMaterial({ map: ct, side: T.BackSide, transparent: true, fog: false, depthWrite: false, toneMapped: false }));
  const g2 = new T.Group(); g2.add(sky, cl_); g2.name = 'sky'; sky.renderOrder = -10; cl_.renderOrder = -9; return quiet(g2);
}

// ------------------------------------------------------------------ small animated props
const glowMat = (T, col, op = 0.6, tex) => new T.MeshBasicMaterial({ color: col, map: tex || null, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide });
const streakTex = (T) => { const c = canvas(256, 32), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.25, 'rgba(255,255,255,.9)'); g.addColorStop(0.7, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 32);
  const v = x.createLinearGradient(0, 0, 0, 32); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = v; x.fillRect(0, 0, 256, 32); return new T.CanvasTexture(c); };
// cold air: curly streaks flying along +z from a vent (length o.len), each a thin ribbon that waves
export function airBlast(T, o = {}) {
  const g = new T.Group(); g.name = 'airBlast'; const N = o.n ?? 14, L = o.len ?? 0.6, tex = streakTex(T), list = [];
  for (let i = 0; i < N; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 1, 8, 1), glowMat(T, o.color || '#bfeaff', 0.55, tex)); m.rotation.y = -Math.PI / 2; const h = new T.Group(); h.add(m); g.add(h); list.push([h, m, hash(i * 3.1), hash(i * 7.7), hash(i * 1.9)]); }
  g.userData.set = (t, k = 1) => { g.visible = k > 0.01; list.forEach(([h, m, a, b, c], i) => { const f = ((t * (1.6 + a) + a * 5) % 1), z = f * L, sp = 0.05 + 0.16 * f;
    h.position.set((b - 0.5) * sp + 0.02 * Math.sin(t * 9 + i), (c - 0.5) * sp * 0.7 + 0.015 * Math.sin(t * 11 + i * 2), z); m.scale.set(0.11 + 0.12 * a, 0.012 + 0.01 * c, 1); h.rotation.x = 0.35 * Math.sin(t * 6 + i);
    m.material.opacity = k * 0.62 * Math.sin(f * Math.PI); }); };
  return quiet(g);
}
// washer spray: droplets leaving a jet along local +y in an arc (toward +z), o.n drops
export function spray(T, o = {}) {
  const g = new T.Group(); g.name = 'spray'; const N = o.n ?? 20, geo = new T.SphereGeometry(0.0035, 8, 6), mat = new T.MeshBasicMaterial({ color: o.color || '#8fe8ff', transparent: true, opacity: 0.85, toneMapped: false }), list = [];
  for (let i = 0; i < N; i++) { const m = new T.Mesh(geo, mat); g.add(m); list.push([m, hash(i * 5.3), hash(i * 2.7)]); }
  g.userData.set = (t, k = 1) => { g.visible = k > 0.01; list.forEach(([m, a, b]) => { const f = (t * 2.6 + a) % 1, u = f * (o.len ?? 0.5); m.position.set((b - 0.5) * 0.05 * f, u * 0.9 - 0.9 * u * u, u * 0.8); m.scale.setScalar((1 - f * 0.5) * (0.7 + b)); m.visible = k > a * 0.8; }); };
  return quiet(g);
}
// washer fluid on the windscreen: a see-through plane (w x h), drops and runs where fluid landed, cleared in the arcs of the two wipers
export function glassFluid(T, w, h, o = {}) {
  const PX = 512, PY = Math.round(PX * h / w), c = canvas(PX, PY), x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.name = 'glassFluid'; quiet(m);
  let last = null; m.userData.set = (k, wl = 0, wr = 0, tt = 0) => { const key = [Math.round(k * 40), Math.round(wl * 30), Math.round(wr * 30), Math.floor(tt * 10)].join(); if (key === last) return; last = key; x.clearRect(0, 0, PX, PY);
    if (k <= 0) { t.needsUpdate = true; return; }
    for (let i = 0; i < 140; i++) { if (hash(i * 9.1) > k) continue; const px = hash(i * 3.3) * PX, py = PY * (1 - hash(i * 4.7) * (0.3 + 0.7 * k)), r = 4 + 12 * hash(i * 2.2), run = 20 + 60 * hash(i) * k;
      x.fillStyle = 'rgba(160,230,255,.55)'; x.beginPath(); x.ellipse(px, py, r, r * 1.2, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(160,230,255,.35)'; x.fillRect(px - r * 0.3, py, r * 0.6, run); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(px - r * 0.3, py - r * 0.3, r * 0.3, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'destination-out'; for (const [cx, a] of [[PX * 0.36, wl], [PX * 0.86, wr]]) { if (a <= 0) continue; x.fillStyle = 'rgba(0,0,0,.92)'; x.beginPath(); x.moveTo(cx, PY + 4); x.arc(cx, PY + 4, PY * 1.05, Math.PI, Math.PI + Math.min(Math.PI, a), false); x.closePath(); x.fill(); }
    x.globalCompositeOperation = 'source-over'; t.needsUpdate = true; };
  m.userData.set(0); return m;
}
// a loose tie: knot at the origin, blade hanging down -y in two links that swing with the wind
export function tie(T, o = {}) {
  const g = new T.Group(); g.name = 'tie'; const col = C(T, o.color || '#c8261c', { roughness: 0.5 }), dk = C(T, '#8a1410', { roughness: 0.5 }), L = o.len ?? 0.3;
  const knot = new T.Mesh(new T.BoxGeometry(0.045, 0.04, 0.02), col); g.add(knot);
  const a = new T.Group(); a.position.y = -0.02; g.add(a); const s1 = new T.Mesh(new T.BoxGeometry(0.05, L * 0.5, 0.008), col); s1.position.y = -L * 0.25; a.add(s1);
  const b = new T.Group(); b.position.y = -L * 0.5; a.add(b); const s2 = new T.Mesh(new T.BoxGeometry(0.066, L * 0.5, 0.008), col); s2.position.y = -L * 0.25; b.add(s2);
  const tip = new T.Mesh(new T.BoxGeometry(0.047, 0.047, 0.008), col); tip.rotation.z = Math.PI / 4; tip.position.y = -L * 0.5; b.add(tip);
  for (const [p, y] of [[a, -L * 0.2], [b, -L * 0.15]]) { const st = new T.Mesh(new T.BoxGeometry(0.052, 0.012, 0.009), dk); st.position.y = y; p.add(st); }
  g.userData.flap = (t, k = 0) => { a.rotation.x = -k * (0.9 + 0.25 * Math.sin(t * 13)); a.rotation.z = k * 0.25 * Math.sin(t * 9); b.rotation.x = -k * 0.5 * (1 + Math.sin(t * 17 + 1)); b.rotation.z = k * 0.3 * Math.sin(t * 11 + 2); };
  g.traverse(q => { q.userData.noCheck = true; }); return g;
}
export function shoe(T, o = {}) {
  const g = new T.Group(); g.name = 'shoe'; const lea = C(T, o.color || '#3a2418', { roughness: 0.35 }), sole = C(T, '#17121c', { roughness: 0.7 }), cloth = C(T, o.trousers || '#2a3048', { roughness: 0.85 }), sock = C(T, '#1a1a22', { roughness: 0.9 });
  const body = new T.Mesh(new T.CapsuleGeometry(0.045, 0.16, 6, 14), lea); body.rotation.x = Math.PI / 2; body.scale.set(1.05, 1, 0.72); body.position.set(0, 0.04, 0.06); g.add(body);
  const s = new T.Mesh(new T.BoxGeometry(0.1, 0.018, 0.28), sole); s.position.set(0, 0.009, 0.06); g.add(s);
  const heel = new T.Mesh(new T.BoxGeometry(0.09, 0.03, 0.07), sole); heel.position.set(0, 0.015, -0.05); g.add(heel);
  const lace = new T.Mesh(new T.BoxGeometry(0.05, 0.01, 0.07), C(T, '#d8c8a8')); lace.position.set(0, 0.078, 0.08); g.add(lace);
  const so = new T.Mesh(new T.CylinderGeometry(0.042, 0.042, 0.06, 14), sock); so.position.set(0, 0.1, -0.03); g.add(so);
  const leg = new T.Mesh(new T.CylinderGeometry(0.06, 0.055, 0.5, 16), cloth); leg.position.set(0, 0.36, -0.08); leg.rotation.x = -0.35; g.add(leg);
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return g;
}
// sound rings: flat rings spreading along +z from a speaker grille
export function rings(T, o = {}) {
  const g = new T.Group(); g.name = 'rings'; const list = [];
  for (let i = 0; i < (o.n ?? 4); i++) { const m = new T.Mesh(new T.RingGeometry(0.8, 1, 40), glowMat(T, o.color || '#ffd23a', 0.7)); g.add(m); list.push(m); }
  g.userData.set = (t, k = 1) => { g.visible = k > 0.01; list.forEach((m, i) => { const f = (t * (o.rate ?? 2.2) + i / list.length) % 1, r = (o.r0 ?? 0.03) + (o.r1 ?? 0.16) * f; m.position.z = f * (o.len ?? 0.12); m.scale.setScalar(r); m.material.opacity = k * 0.75 * (1 - f); }); };
  return quiet(g);
}
// sunbeam: a soft box of light from the window down along dir (set with lookAt), brighter at the window
export function shaft(T, len, w0, w1, o = {}) {
  const c = canvas(64, 256), x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.7, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 256);
  const side = x.createLinearGradient(0, 0, 64, 0); side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(0.3, 'rgba(0,0,0,0)'); side.addColorStop(0.7, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = side; x.fillRect(0, 0, 64, 256);
  const t = new T.CanvasTexture(c), geo = new T.CylinderGeometry(w0, w1, len, 4, 1, true); geo.translate(0, -len / 2, 0); geo.rotateY(Math.PI / 4);
  const m = new T.Mesh(geo, glowMat(T, o.color || '#ffe6b0', o.k ?? 0.16, t)); const g = new T.Group(); g.add(m); g.name = 'shaft';
  g.userData.k = (a) => { m.material.opacity = a; }; return quiet(g);
}
export function motes(T, n = 60, o = {}) {
  const g = new T.Group(); g.name = 'motes'; const geo = new T.PlaneGeometry(0.008, 0.008), list = [];
  for (let i = 0; i < n; i++) { const m = new T.Mesh(geo, glowMat(T, o.color || '#fff4d0', 0.8)); g.add(m); list.push([m, hash(i * 1.3), hash(i * 4.1), hash(i * 8.3)]); }
  g.userData.set = (t, from, dir, len, r, cam) => { list.forEach(([m, a, b, c], i) => { const f = (a + t * 0.012 * (0.5 + b)) % 1; m.position.copy(from).addScaledVector(dir, f * len); m.position.x += (b - 0.5) * r * 2 + 0.03 * Math.sin(t * 0.7 + i); m.position.y += 0.03 * Math.sin(t * 0.9 + i * 2); m.position.z += (c - 0.5) * r * 2;
    if (cam) m.quaternion.copy(cam.quaternion); m.material.opacity = 0.75 * Math.sin(f * Math.PI) * (0.5 + 0.5 * Math.sin(t * 2 + i)); }); };
  return quiet(g);
}

// ------------------------------------------------------------------ the two hackers, drawn (touchscreen, laptops, boards)
// who 0 = the bearded one (brown beard, green hoodie), 1 = the one with glasses (blue shirt). e 0..1 = how wide the grin is.
export function hackerFace(x, cx, cy, s, who, o = {}) {
  const e = o.e ?? 1; x.save(); x.translate(cx, cy); x.lineJoin = 'round'; const lw = s * 0.06;
  x.fillStyle = who ? '#3a6ad8' : '#2f9a5a'; x.strokeStyle = INK; x.lineWidth = lw; x.beginPath(); x.ellipse(0, s * 1.05, s * 0.95, s * 0.55, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke();   // shoulders
  x.fillStyle = '#fbf6ee'; x.beginPath(); x.ellipse(0, 0, s * 0.62, s * 0.72, 0, 0, 7); x.fill(); x.stroke();   // head
  x.fillStyle = who ? '#2a1a14' : '#6a3a1e'; x.beginPath(); x.ellipse(0, -s * 0.5, s * 0.6, s * 0.3, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke();   // hair cap
  if (!who) { x.fillStyle = '#7a4424'; x.beginPath(); x.moveTo(-s * 0.6, s * 0.02); x.quadraticCurveTo(-s * 0.55, s * 0.82, 0, s * 0.86); x.quadraticCurveTo(s * 0.55, s * 0.82, s * 0.6, s * 0.02); x.quadraticCurveTo(s * 0.3, s * 0.36, 0, s * 0.36); x.quadraticCurveTo(-s * 0.3, s * 0.36, -s * 0.6, s * 0.02); x.fill(); x.stroke(); }   // beard
  for (const d of [-1, 1]) { x.fillStyle = INK; x.beginPath(); x.ellipse(d * s * 0.24, -s * 0.1, s * 0.07, s * (0.1 - 0.05 * e), 0, 0, 7); x.fill();
    x.lineWidth = lw * 0.9; x.beginPath(); x.moveTo(d * s * 0.36, -s * (0.3 + 0.06 * e)); x.lineTo(d * s * 0.12, -s * (0.26 + 0.02 * e)); x.stroke(); }
  if (who) { x.lineWidth = lw * 0.8; x.strokeStyle = '#3a2a1e'; for (const d of [-1, 1]) { x.beginPath(); x.arc(d * s * 0.24, -s * 0.1, s * 0.17, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(-s * 0.07, -s * 0.12); x.lineTo(s * 0.07, -s * 0.12); x.stroke(); x.strokeStyle = INK; }
  x.lineWidth = lw; x.fillStyle = '#5a1420'; x.beginPath(); x.moveTo(-s * 0.36, s * 0.16); x.quadraticCurveTo(0, s * (0.24 + 0.3 * e), s * 0.36, s * 0.16); x.quadraticCurveTo(0, s * 0.26, -s * 0.36, s * 0.16); x.fill(); x.stroke();   // grin
  x.fillStyle = '#fffdf4'; x.beginPath(); x.moveTo(-s * 0.3, s * 0.19); x.quadraticCurveTo(0, s * 0.29, s * 0.3, s * 0.19); x.lineTo(s * 0.26, s * 0.25); x.quadraticCurveTo(0, s * 0.33, -s * 0.26, s * 0.25); x.fill();
  x.restore();
}
const carIcon = (x, cx, cy, s, col = '#3e6f9e') => { x.save(); x.translate(cx, cy); x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = s * 0.08; x.beginPath(); x.moveTo(-s, s * 0.2); x.lineTo(-s * 0.9, -s * 0.2); x.lineTo(-s * 0.45, -s * 0.28); x.lineTo(-s * 0.25, -s * 0.62); x.lineTo(s * 0.5, -s * 0.62); x.lineTo(s * 0.75, -s * 0.25); x.lineTo(s, -s * 0.15); x.lineTo(s, s * 0.2); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#bfe0ff'; x.beginPath(); x.moveTo(-s * 0.18, -s * 0.52); x.lineTo(s * 0.42, -s * 0.52); x.lineTo(s * 0.6, -s * 0.28); x.lineTo(-s * 0.3, -s * 0.28); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#24242c'; for (const d of [-0.55, 0.6]) { x.beginPath(); x.arc(d * s, s * 0.2, s * 0.24, 0, 7); x.fill(); x.stroke(); } x.restore(); };
const mastIcon = (x, cx, cy, s) => { x.save(); x.translate(cx, cy); x.strokeStyle = INK; x.lineWidth = s * 0.07; x.fillStyle = '#c8ccd8'; x.beginPath(); x.moveTo(-s * 0.35, s); x.lineTo(0, -s * 0.8); x.lineTo(s * 0.35, s); x.stroke();
  for (let i = 0; i < 4; i++) { const y = s * (0.8 - i * 0.42), w = s * 0.35 * (1 - (i + 0.5) / 4.5); x.beginPath(); x.moveTo(-w, y); x.lineTo(w, y - s * 0.4); x.stroke(); }
  x.fillStyle = RED; x.beginPath(); x.arc(0, -s * 0.85, s * 0.12, 0, 7); x.fill(); x.stroke(); x.restore(); };
const waves = (x, ax, ay, bx, by, t, col, n = 5) => { x.save(); const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), an = Math.atan2(dy, dx); x.translate(ax, ay); x.rotate(an); x.strokeStyle = col; x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const f = (i / n + t * 0.5) % 1, r = 30 + f * 20; x.globalAlpha = Math.sin(f * Math.PI); x.lineWidth = 10; x.beginPath(); x.arc(f * L, 0, r, -0.7, 0.7); x.stroke(); } x.restore(); };
const note = (x, cx, cy, s, col = PINK) => { x.save(); x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = s * 0.12; x.beginPath(); x.ellipse(cx, cy, s * 0.36, s * 0.28, -0.4, 0, 7); x.fill(); x.stroke(); x.fillRect(cx + s * 0.22, cy - s * 1.2, s * 0.14, s * 1.2); x.strokeRect(cx + s * 0.22, cy - s * 1.2, s * 0.14, s * 1.2);
  x.beginPath(); x.moveTo(cx + s * 0.36, cy - s * 1.2); x.quadraticCurveTo(cx + s * 0.9, cy - s * 0.9, cx + s * 0.7, cy - s * 0.5); x.stroke(); x.restore(); };
const pin = (x, cx, cy, s, col = RED) => { x.save(); x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = s * 0.12; x.beginPath(); x.arc(cx, cy - s * 0.6, s * 0.45, Math.PI * 0.85, Math.PI * 2.15); x.lineTo(cx, cy + s * 0.4); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy - s * 0.6, s * 0.16, 0, 7); x.fill(); x.restore(); };

// ------------------------------------------------------------------ screens
// the car's centre touchscreen: o.mode 'nav' | 'call' | 'radio' | 'faces' | 'off'; o.t time; o.k the mode's own 0..1 (volume, faces popping in)
export function drawTouch(x, w, h, o = {}) {
  const t = o.t ?? 0, k = cl(o.k ?? 1), m = o.mode || 'nav';
  if (m === 'off') { x.fillStyle = '#05060a'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); return; }
  if (m === 'faces') { const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); g.addColorStop(0, '#ffe680'); g.addColorStop(1, '#ff9a2a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.save(); x.globalAlpha = 0.25; x.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(w / 2, h / 2); x.arc(w / 2, h / 2, w, i * Math.PI / 6 + t * 0.4, i * Math.PI / 6 + t * 0.4 + 0.22); x.fill(); } x.restore();
    const pop = (d) => { const q = cl((k - d) / 0.5); return q <= 0 ? 0 : 1 + 0.18 * Math.sin(q * Math.PI) * (1 - q * 0.4); };
    for (const who of [0, 1]) { const z = pop(who * 0.25); if (!z) continue; hackerFace(x, w * (who ? 0.72 : 0.28), h * 0.5 + h * 0.03 * Math.sin(t * 5 + who * 2), h * 0.36 * z, who, { e: 1 }); }
    if (k > 0.6) { x.save(); x.translate(w / 2, h * 0.14); x.rotate(-0.04 + 0.03 * Math.sin(t * 6)); outl(x, h * 0.13, '#fff', 'HI THERE!', 0, h * 0.04, 'center', 0.2); x.restore(); }
    return; }
  x.fillStyle = '#0e1626'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b2840'; x.fillRect(0, 0, w, h * 0.13); txt(x, h * 0.075, '#cfe0ff', m === 'radio' ? 'RADIO' : m === 'call' ? 'PHONE' : 'MAP', w * 0.04, h * 0.095, 'left'); txt(x, h * 0.075, '#cfe0ff', '4:12 PM', w * 0.96, h * 0.095, 'right', 700);
  if (m === 'nav') { x.fillStyle = '#d8e4d0'; x.fillRect(0, h * 0.13, w * 0.68, h * 0.72); x.save(); x.beginPath(); x.rect(0, h * 0.13, w * 0.68, h * 0.72); x.clip();
      x.strokeStyle = '#f4f0e0'; x.lineWidth = h * 0.03; for (let i = -2; i < 6; i++) { x.beginPath(); x.moveTo(i * w * 0.18 - (t * 30) % (w * 0.18), h * 0.13); x.lineTo(i * w * 0.18 - (t * 30) % (w * 0.18) + w * 0.1, h * 0.85); x.stroke(); }
      x.strokeStyle = '#3a8ae0'; x.lineWidth = h * 0.06; x.beginPath(); x.moveTo(w * 0.34, h * 0.85); x.lineTo(w * 0.34, h * 0.13); x.stroke();
      x.fillStyle = '#ff5a3a'; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * 0.34, h * 0.42); x.lineTo(w * 0.38, h * 0.56); x.lineTo(w * 0.34, h * 0.52); x.lineTo(w * 0.3, h * 0.56); x.closePath(); x.fill(); x.stroke(); x.restore();
    txt(x, h * 0.1, '#fff', '12', w * 0.84, h * 0.34); txt(x, h * 0.06, '#9fb4d8', 'MIN', w * 0.84, h * 0.43, 'center', 700); txt(x, h * 0.06, '#9fb4d8', 'RIVERSIDE', w * 0.84, h * 0.6, 'center', 700);
    x.fillStyle = '#16203a'; x.fillRect(0, h * 0.85, w, h * 0.15); note(x, w * 0.06, h * 0.955, h * 0.06, PINK); txt(x, h * 0.065, '#cfe0ff', 'ROAD TRIP MIX  ·  FM 98.1', w * 0.12, h * 0.95, 'left', 700); return; }
  if (m === 'call') { const p = 0.5 + 0.5 * Math.sin(t * 6); for (const [who, cx] of [[0, 0.36], [1, 0.64]]) { x.save(); x.beginPath(); x.arc(w * cx, h * 0.44, h * 0.2, 0, 7); x.clip(); x.fillStyle = '#2a3a60'; x.fillRect(0, 0, w, h); hackerFace(x, w * cx, h * 0.46, h * 0.16, who, { e: 0.4 }); x.restore();
      x.strokeStyle = GREEN; x.lineWidth = 6 + 6 * p; x.beginPath(); x.arc(w * cx, h * 0.44, h * 0.2 + 4, 0, 7); x.stroke(); }
    txt(x, h * 0.085, '#fff', 'THE TEST TEAM', w / 2, h * 0.76); txt(x, h * 0.06, '#9fe0a0', 'ON SPEAKER  ·  ' + String(Math.floor(t / 60)).padStart(1, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0'), w / 2, h * 0.85, 'center', 700);
    rr(x, w * 0.44, h * 0.88, w * 0.12, h * 0.09, h * 0.045, RED); return; }
  if (m === 'radio') { const vol = Math.round(k * 50); txt(x, h * 0.09, '#9fb4d8', 'FM 98.1  ·  ROAD TRIP MIX', w / 2, h * 0.24, 'center', 700);
    for (let i = 0; i < 24; i++) { const on = i / 24 < k, lv = on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 9 + i * 1.3)) * (0.5 + 0.5 * Math.sin(t * 3 + i)) : 0.12; x.fillStyle = on ? (i > 18 ? RED : i > 13 ? YEL : GREEN) : '#2a3450'; x.fillRect(w * (0.06 + i * 0.037), h * (0.62 - 0.3 * lv), w * 0.03, h * 0.3 * lv); }
    x.fillStyle = '#2a3450'; x.fillRect(w * 0.06, h * 0.68, w * 0.88, h * 0.06); x.fillStyle = k > 0.95 ? RED : YEL; x.fillRect(w * 0.06, h * 0.68, w * 0.88 * k, h * 0.06);
    const big = k > 0.95 ? 1 + 0.08 * Math.sin(t * 14) : 1; x.save(); x.translate(w / 2, h * 0.9); x.scale(big, big); outl(x, h * 0.14, k > 0.95 ? RED : '#fff', k > 0.95 ? 'VOLUME  MAX' : 'VOLUME  ' + vol, 0, 0, 'center', 0.14); x.restore(); return; }
}
// instrument cluster behind the wheel: o.speed (mph), o.warn 0..1 (red warnings and POWER LOST), o.t
export function drawCluster(x, w, h, o = {}) {
  const t = o.t ?? 0, sp = o.speed ?? 0, wn = cl(o.warn ?? 0); x.fillStyle = '#070a12'; x.fillRect(0, 0, w, h);
  for (const [cx, lab, val, max] of [[w * 0.2, 'MPH', sp, 120], [w * 0.8, 'RPM', wn > 0.5 ? 0 : 1 + sp / 40, 8]]) { const r = h * 0.4, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
    x.strokeStyle = '#2a3a5a'; x.lineWidth = h * 0.05; x.beginPath(); x.arc(cx, h * 0.55, r, a0, a1); x.stroke(); x.strokeStyle = wn > 0.5 ? '#ff5a3a' : CYAN; x.beginPath(); x.arc(cx, h * 0.55, r, a0, a0 + (a1 - a0) * cl(val / max)); x.stroke();
    const an = a0 + (a1 - a0) * cl(val / max); x.strokeStyle = '#fff'; x.lineWidth = h * 0.03; x.beginPath(); x.moveTo(cx, h * 0.55); x.lineTo(cx + Math.cos(an) * r * 0.9, h * 0.55 + Math.sin(an) * r * 0.9); x.stroke();
    txt(x, h * 0.2, '#fff', lab === 'MPH' ? String(Math.round(val)) : '', cx, h * 0.62); txt(x, h * 0.09, '#8aa0c8', lab, cx, h * 0.82, 'center', 700); }
  if (wn > 0) { const bl = Math.floor(t * 4) % 2 ? 1 : 0.55; x.globalAlpha = cl(wn * 2) * bl; rr(x, w * 0.36, h * 0.14, w * 0.28, h * 0.72, h * 0.06, '#3a0a0a', RED, h * 0.03);
    x.fillStyle = YEL; x.beginPath(); x.moveTo(w * 0.5, h * 0.2); x.lineTo(w * 0.56, h * 0.42); x.lineTo(w * 0.44, h * 0.42); x.closePath(); x.fill(); txt(x, h * 0.14, INK, '!', w * 0.5, h * 0.405);
    txt(x, fitS(x, h * 0.13, 'POWER LOST', w * 0.26), '#fff', 'POWER LOST', w * 0.5, h * 0.62); txt(x, fitS(x, h * 0.09, 'NO DRIVE', w * 0.24, 700), '#ff9a8a', 'NO DRIVE', w * 0.5, h * 0.78, 'center', 700); x.globalAlpha = 1; }
  else { x.fillStyle = GREEN; x.beginPath(); x.arc(w * 0.5, h * 0.3, h * 0.05, 0, 7); x.fill(); txt(x, h * 0.11, '#cfe0ff', 'D', w * 0.5, h * 0.62); txt(x, h * 0.07, '#8aa0c8', '72°F', w * 0.5, h * 0.82, 'center', 700); }
}
// laptop: a dark terminal; o.cmd typed command (letters shown = o.k), o.hit 0..1 = ENTER pressed (SENT stamp), o.t scroll
export function drawCode(x, w, h, o = {}) {
  const t = o.t ?? 0, hit = cl(o.hit ?? 0); x.fillStyle = '#0a0f16'; x.fillRect(0, 0, w, h); x.fillStyle = '#16202c'; x.fillRect(0, 0, w, h * 0.1); for (const [i, c] of [[0, RED], [1, YEL], [2, GREEN]]) { x.fillStyle = c; x.beginPath(); x.arc(w * (0.03 + i * 0.03), h * 0.05, h * 0.022, 0, 7); x.fill(); }
  txt(x, h * 0.055, '#9fb4d8', o.title || 'TEST CAR  ·  LINK OK', w * 0.5, h * 0.068, 'center', 700);
  const lines = ['> connect test-car', '  radio unit ........ OK', '  engine link ....... OK', '  brakes link ....... OK', '> read speed', '  72 mph', '> vents cold max', '> radio volume 50', '> wipers on', '> screen faces.png', '> drive power off'], sc = Math.floor(t * 3);
  x.font = `700 ${h * 0.06}px monospace`; x.textAlign = 'left';
  for (let i = 0; i < 9; i++) { const L = lines[(sc + i) % lines.length]; x.fillStyle = L.startsWith('>') ? CYAN : '#5ad08a'; x.fillText(L, w * 0.04, h * (0.2 + i * 0.075)); }
  const cmd = o.cmd || 'drive power off', n = Math.round(cl(o.k ?? 1) * cmd.length); rr(x, w * 0.03, h * 0.82, w * 0.94, h * 0.13, h * 0.02, hit > 0 ? '#1a3a24' : '#1a2230', hit > 0 ? GREEN : CYAN, 3);
  x.fillStyle = '#fff'; x.font = `800 ${h * 0.07}px monospace`; x.fillText('> ' + cmd.slice(0, n) + (Math.floor(t * 3) % 2 && hit <= 0 ? '_' : ''), w * 0.06, h * 0.905);
  if (hit > 0) { x.save(); x.translate(w * 0.5, h * 0.48); const z = 1 + 0.5 * (1 - cl(hit * 3)); x.scale(z, z); x.rotate(-0.08); x.globalAlpha = cl(hit * 3); rr(x, -w * 0.3, -h * 0.13, w * 0.6, h * 0.26, h * 0.04, GREEN, INK, 6); outl(x, h * 0.16, '#fff', 'SENT', 0, h * 0.06, 'center', 0.14); x.restore(); }
}
// wall monitor: the test car as a dot on the highway map (o.t), its speed (o.speed) and a status
export function drawTrack(x, w, h, o = {}) {
  const t = o.t ?? 0; x.fillStyle = '#10203a'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b2c54'; x.fillRect(0, 0, w, h * 0.14); txt(x, h * 0.085, '#fff', 'TEST CAR', w * 0.04, h * 0.1, 'left'); txt(x, h * 0.07, o.off ? RED : GREEN, o.off ? '● POWER OFF' : '● LIVE', w * 0.96, h * 0.1, 'right', 700);
  x.strokeStyle = '#2a4070'; x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * w / 11, h * 0.14); x.lineTo(i * w / 11 - w * 0.1, h); x.stroke(); }
  x.strokeStyle = '#ffd23a'; x.lineWidth = h * 0.05; x.beginPath(); x.moveTo(-10, h * 0.78); x.bezierCurveTo(w * 0.3, h * 0.7, w * 0.5, h * 0.3, w + 10, h * 0.34); x.stroke();
  const u = ((o.pos ?? t * 0.04) % 1 + 1) % 1, bz = (a, b, c, d, s) => (1 - s) ** 3 * a + 3 * (1 - s) ** 2 * s * b + 3 * (1 - s) * s * s * c + s ** 3 * d, px = bz(-10, w * 0.3, w * 0.5, w + 10, u), py = bz(h * 0.78, h * 0.7, h * 0.3, h * 0.34, u);
  const p = 0.5 + 0.5 * Math.sin(t * 8); x.fillStyle = o.off ? 'rgba(255,60,48,.35)' : 'rgba(58,232,255,.35)'; x.beginPath(); x.arc(px, py, h * (0.07 + 0.04 * p), 0, 7); x.fill(); x.fillStyle = o.off ? RED : CYAN; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(px, py, h * 0.04, 0, 7); x.fill(); x.stroke();
  rr(x, w * 0.04, h * 0.2, w * 0.3, h * 0.2, h * 0.03, 'rgba(0,0,0,.45)'); txt(x, h * 0.11, '#fff', String(Math.round(o.speed ?? 72)), w * 0.14, h * 0.345); txt(x, h * 0.06, '#9fb4d8', 'MPH', w * 0.26, h * 0.34, 'center', 700);
  if (o.label) { rr(x, w * 0.56, h * 0.62, w * 0.4, h * 0.3, h * 0.03, 'rgba(0,0,0,.55)'); font(x, h * 0.05, '#cfe0ff', 700); x.textAlign = 'left'; o.label.forEach((l, i) => x.fillText(l, w * 0.58, h * (0.7 + i * 0.07))); }
}
// laptop email: the findings go to the car maker first; o.k 0..1 = cursor to SEND and the envelope flying off
export function drawReport(x, w, h, o = {}) {
  const k = cl(o.k ?? 0), t = o.t ?? 0; x.fillStyle = '#eef2fa'; x.fillRect(0, 0, w, h); x.fillStyle = BLUE; x.fillRect(0, 0, w, h * 0.13); txt(x, h * 0.075, '#fff', 'NEW MESSAGE', w * 0.04, h * 0.09, 'left');
  const row = (y, a, b, bold) => { txt(x, h * 0.06, '#6a7490', a, w * 0.04, y, 'left', 700); txt(x, h * 0.065, INK, b, w * 0.2, y, 'left', bold ? 800 : 700); x.fillStyle = '#d4dae8'; x.fillRect(w * 0.03, y + h * 0.025, w * 0.94, 2); };
  row(h * 0.23, 'TO', 'security team, the car maker'); row(h * 0.33, 'TOPIC', 'We can reach your cars from miles away', true);
  font(x, h * 0.055, '#3a4460', 700); x.textAlign = 'left'; ['Hi! We found a way in through the radio.', 'It reaches the engine and the brakes.', 'Here is everything, so you can fix it first.'].forEach((l, i) => x.fillText(l, w * 0.04, h * (0.45 + i * 0.075)));
  rr(x, w * 0.04, h * 0.66, w * 0.34, h * 0.1, h * 0.02, '#fff', '#c0c8d8', 3); x.fillStyle = RED; x.fillRect(w * 0.055, h * 0.675, w * 0.05, h * 0.07); txt(x, h * 0.05, INK, 'FINDINGS · 90 pages', w * 0.12, h * 0.725, 'left', 700);
  const press = sm(0.55, 0.65, k), sent = sm(0.62, 1, k); rr(x, w * 0.66, h * 0.82, w * 0.3, h * 0.12, h * 0.03, press > 0.5 ? '#2fb05a' : '#3a7aff', INK, 4); txt(x, h * 0.07, '#fff', press > 0.5 ? 'SENT ✓' : 'SEND', w * 0.81, h * 0.905);
  const cx = w * (0.4 + 0.41 * sm(0, 0.55, k)), cy = h * (0.6 + 0.28 * sm(0, 0.55, k)); if (sent < 0.05) { x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 22, cy + 58); x.lineTo(cx + 33, cy + 38); x.lineTo(cx + 56, cy + 44); x.closePath(); x.fill(); x.stroke(); }
  // o.up 0..1: the 90 pages upload after SEND (a bar that fills, a green tick at the end)
  if (o.up > 0 && sent > 0) { const u = cl(o.up); rr(x, w * 0.42, h * 0.675, w * 0.54, h * 0.08, h * 0.02, '#fff', '#c0c8d8', 3); rr(x, w * 0.43, h * 0.69, Math.max(h * 0.04, w * 0.52 * u), h * 0.05, h * 0.02, u >= 1 ? '#2fb05a' : '#3a7aff');
    txt(x, h * 0.04, INK, u >= 1 ? 'DELIVERED ✓' : 'UPLOADING ' + Math.round(u * 90) + ' / 90', w * 0.69, h * 0.66, 'center', 800); }
  if (sent > 0) { const ex = w * (0.81 + 0.3 * sent), ey = h * (0.82 - 0.75 * sent); x.save(); x.translate(ex, ey); x.rotate(-0.5); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(-50, 0); x.lineTo(50, -24); x.lineTo(10, 30); x.closePath(); x.fill(); x.stroke(); x.restore(); }
}
// news page on the wall monitor: o.k 0..1 reveals the headline and the picture
export function drawNews(x, w, h, o = {}) {
  const k = cl(o.k ?? 1); x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8261c'; x.fillRect(0, 0, w, h * 0.12); txt(x, h * 0.08, '#fff', 'THE DAILY WIRE  ·  TECH', w * 0.04, h * 0.09, 'left');
  const hl = 'HACKERS SWITCH OFF CAR ON HIGHWAY'; x.save(); x.globalAlpha = sm(0, 0.35, k); txt(x, fitS(x, h * 0.11, hl, w * 0.92), INK, hl, w / 2, h * 0.27); x.restore();
  x.save(); x.globalAlpha = sm(0.25, 0.6, k); x.fillStyle = '#9fd0ff'; x.fillRect(w * 0.06, h * 0.34, w * 0.5, h * 0.56); x.fillStyle = '#5a6270'; x.fillRect(w * 0.06, h * 0.7, w * 0.5, h * 0.2); x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) x.fillRect(w * (0.08 + i * 0.13), h * 0.79, w * 0.06, h * 0.015);
  carIcon(x, w * 0.31, h * 0.68, w * 0.12); x.restore();
  x.save(); x.globalAlpha = sm(0.4, 0.8, k); for (let i = 0; i < 8; i++) { x.fillStyle = '#c4c8d0'; x.fillRect(w * 0.6, h * (0.38 + i * 0.065), w * (0.34 - 0.08 * (i % 3)), h * 0.025); } x.restore();
  if (o.views != null) { rr(x, w * 0.6, h * 0.86, w * 0.34, h * 0.09, h * 0.02, YEL, INK, 3); txt(x, h * 0.055, INK, Math.round(o.views).toLocaleString('en-US') + ' READS', w * 0.77, h * 0.925); }
}
// wall monitor: the work takes years. o.k 0..1 -> YEAR 1..3 with pages flipping
export function drawYears(x, w, h, o = {}) {
  const k = cl(o.k ?? 0), yr = 1 + Math.min(2, Math.floor(k * 3)), f = (k * 3) % 1; x.fillStyle = '#1d2a4a'; x.fillRect(0, 0, w, h); txt(x, h * 0.09, '#9fb4d8', 'PROJECT: CAR FROM MILES AWAY', w / 2, h * 0.14, 'center', 700);
  rr(x, w * 0.3, h * 0.22, w * 0.4, h * 0.66, h * 0.04, '#fbfaf4', INK, 5); x.fillStyle = RED; x.fillRect(w * 0.3, h * 0.22, w * 0.4, h * 0.16); txt(x, h * 0.09, '#fff', 'YEAR', w / 2, h * 0.33); txt(x, h * 0.36, INK, String(yr), w / 2, h * 0.78);
  if (yr < 3) { x.save(); x.translate(w * 0.3, h * 0.22); x.transform(1, 0, 0, 1 - f, 0, 0); x.fillStyle = 'rgba(240,236,226,.95)'; x.fillRect(0, 0, w * 0.4, h * 0.66); x.restore(); }
  for (let i = 0; i < 6; i++) { const a = hash(i * 3.7); x.save(); x.translate(w * (0.08 + 0.05 * (i % 2)), h * (0.3 + i * 0.1)); x.rotate((a - 0.5) * 0.3); x.fillStyle = ['#ffd23a', '#ff8ac0', '#9fe0ff'][i % 3]; x.fillRect(0, 0, w * 0.12, h * 0.08); x.restore();
    x.save(); x.translate(w * (0.8 + 0.05 * (i % 2)), h * (0.3 + i * 0.1)); x.rotate((hash(i * 5.1) - 0.5) * 0.3); x.fillStyle = ['#9fe0ff', '#ffd23a', '#ff8ac0'][i % 3]; x.fillRect(0, 0, w * 0.12, h * 0.08); x.restore(); }
}
// the see board: o.wave (radio <-> phone mast), o.icons (map pin and music note travel), o.wire (wires to engine and brakes light up),
// o.hack (the hacker icon comes in through the mast and the radio, then red spreads to everything), o.t
export function drawDiagram(x, w, h, o = {}) {
  const t = o.t ?? 0, wv = cl(o.wave ?? 0), ic = cl(o.icons ?? 0), wi = cl(o.wire ?? 0), hk = cl(o.hack ?? 0);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a4a8a'); g.addColorStop(1, '#14244a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 2; for (let i = 0; i < 20; i++) { x.beginPath(); x.moveTo(0, i * h / 20); x.lineTo(w, i * h / 20); x.stroke(); x.beginPath(); x.moveTo(i * w / 12, 0); x.lineTo(i * w / 12, h); x.stroke(); }
  // the road under the car: dashes stream past (the car is driving)
  { const ry = h * 0.66 + w * 0.29 * 0.3; x.fillStyle = '#0e1a36'; x.fillRect(0, ry, w, h * 0.06); x.fillStyle = '#ffd23a'; const L = w * 0.12, off = (t * w * 0.5) % (L * 2); for (let X0 = -off; X0 < w; X0 += L * 2) x.fillRect(X0, ry + h * 0.025, L, h * 0.01); }
  // the car, cut open (side view), nose to the right
  const cx = w * 0.48, cy = h * 0.66, s = w * 0.29; carIcon(x, cx, cy, s, '#3e6f9e');
  x.save(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.roundRect(cx - s * 0.8, cy - s * 0.2, s * 1.6, s * 0.36, s * 0.06); x.fill(); x.restore();
  const RAD = [cx + s * 0.12, cy - s * 0.42], ENG = [cx + s * 0.78, cy - s * 0.02], BRK = [[cx - s * 0.6, cy + s * 0.22], [cx + s * 0.55, cy + s * 0.22]], MST = [w * 0.7, h * 0.16];
  const box = (p, lab, col, lit) => { rr(x, p[0] - s * 0.19, p[1] - s * 0.1, s * 0.38, s * 0.2, s * 0.04, lit ? col : '#e8ecf4', INK, 6); txt(x, fitS(x, s * 0.11, lab, s * 0.34), lit ? '#fff' : INK, lab, p[0], p[1] + s * 0.04); };
  // wires radio -> engine, brakes
  const red = sm(0.45, 1, hk), wire = (a, b, k, col) => { if (k <= 0) return; x.save(); x.strokeStyle = col; x.lineWidth = 12; x.lineCap = 'round'; x.setLineDash([]); x.beginPath(); x.moveTo(a[0], a[1]); const mx = (a[0] + b[0]) / 2; x.bezierCurveTo(mx, a[1], mx, b[1], a[0] + (b[0] - a[0]) * 1, b[1]); x.globalAlpha = k; x.stroke(); x.restore(); };
  for (const b of [ENG, ...BRK]) wire(RAD, b, wi, red > 0 ? '#ff3b30' : '#ffd23a');
  box(ENG, 'ENGINE', RED, red > 0.5); BRK.forEach(b => box(b, 'BRAKES', RED, red > 0.5)); box(RAD, 'RADIO', hk > 0.3 ? RED : CYAN, wv > 0 || hk > 0.3);
  mastIcon(x, MST[0], MST[1] + s * 0.1, s * 0.34); txt(x, s * 0.1, '#fff', 'PHONE MAST', MST[0], MST[1] + s * 0.6, 'center', 800);
  if (wv > 0) { x.save(); x.globalAlpha = wv; waves(x, MST[0], MST[1], RAD[0], RAD[1] - s * 0.05, t, '#9fe8ff', 5); waves(x, RAD[0], RAD[1] - s * 0.05, MST[0], MST[1], t + 0.3, '#9fe8ff', 4); x.restore(); }
  if (ic > 0) { const f = (q) => [MST[0] + (RAD[0] - MST[0]) * q, MST[1] + (RAD[1] - MST[1]) * q - Math.sin(q * Math.PI) * s * 0.2]; const p1 = f(cl(ic * 1.6)), p2 = f(cl(ic * 1.6 - 0.6)); pin(x, p1[0], p1[1], s * 0.1); if (ic > 0.38) note(x, p2[0], p2[1], s * 0.09, PINK);
    if (ic > 0.62) { txt(x, s * 0.11, YEL, 'MAPS', w * 0.3, MST[1] + s * 0.05); } if (ic > 0.9) txt(x, s * 0.11, PINK, 'MUSIC', w * 0.3, MST[1] + s * 0.2); }
  if (hk > 0) { const q = sm(0, 0.45, hk), p = [MST[0] + (RAD[0] - MST[0]) * q, MST[1] + (RAD[1] - MST[1]) * q - Math.sin(q * Math.PI) * s * 0.25]; hackerFace(x, p[0], p[1] - s * 0.12, s * 0.14, 0, { e: 1 });
    if (red > 0) for (const b of [ENG, ...BRK]) { const pp = [RAD[0] + (b[0] - RAD[0]) * red, RAD[1] + (b[1] - RAD[1]) * red]; x.fillStyle = RED; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(pp[0], pp[1], s * 0.03 * (1 + 0.3 * Math.sin(t * 10)), 0, 7); x.fill(); x.stroke(); } }
}
// the analogy: a house front (left) and, cut open behind its door, the safe: the letterbox opens straight into it. o.open 0..1 flap, o.hand 0..1 a hand reaches through and takes the cash
export function drawHouse(x, w, h, o = {}) {
  const op = cl(o.open ?? 0), hd = cl(o.hand ?? 0), t = o.t ?? 0; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fd8ff'); g.addColorStop(1, '#e8f6ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#7ac85a'; x.fillRect(0, h * 0.84, w, h * 0.16);
  for (let i = 0; i < 4; i++) { const cx = ((hash(i * 2.3) * w + t * (30 + 20 * i)) % (w + 300)) - 150, cy = h * (0.04 + 0.05 * i); x.fillStyle = 'rgba(255,255,255,.9)'; for (const [dx, r] of [[-40, 34], [0, 48], [44, 36]]) { x.beginPath(); x.arc(cx + dx, cy, r, 0, 7); x.fill(); } }
  { const bx = ((t * 90) % (w + 200)) - 100, by = h * 0.2 + 14 * Math.sin(t * 3); x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(bx - 20, by - 8 * Math.abs(Math.sin(t * 9))); x.quadraticCurveTo(bx - 8, by - 12, bx, by); x.quadraticCurveTo(bx + 8, by - 12, bx + 20, by - 8 * Math.abs(Math.sin(t * 9))); x.stroke(); }
  // house
  x.fillStyle = '#f4d8a8'; x.strokeStyle = INK; x.lineWidth = 7; x.fillRect(w * 0.08, h * 0.3, w * 0.84, h * 0.54); x.strokeRect(w * 0.08, h * 0.3, w * 0.84, h * 0.54);
  x.fillStyle = '#c8442a'; x.beginPath(); x.moveTo(w * 0.03, h * 0.31); x.lineTo(w * 0.5, h * 0.1); x.lineTo(w * 0.97, h * 0.31); x.closePath(); x.fill(); x.stroke();
  // front door (left half) and the room behind it cut open (right half)
  x.fillStyle = '#2a6ad8'; x.fillRect(w * 0.16, h * 0.46, w * 0.22, h * 0.38); x.strokeRect(w * 0.16, h * 0.46, w * 0.22, h * 0.38); x.fillStyle = YEL; x.beginPath(); x.arc(w * 0.34, h * 0.66, w * 0.012, 0, 7); x.fill();
  const LB = [w * 0.27, h * 0.6]; x.fillStyle = '#1a1a22'; x.fillRect(LB[0] - w * 0.06, LB[1] - h * 0.012, w * 0.12, h * 0.024); x.save(); x.translate(LB[0], LB[1] - h * 0.012); x.transform(1, 0, 0, 1 - op * 0.9, 0, 0); x.fillStyle = '#d8b040'; x.fillRect(-w * 0.065, 0, w * 0.13, h * 0.026); x.strokeRect(-w * 0.065, 0, w * 0.13, h * 0.026); x.restore();
  x.fillStyle = '#fff3e0'; x.fillRect(w * 0.44, h * 0.36, w * 0.44, h * 0.48); x.strokeRect(w * 0.44, h * 0.36, w * 0.44, h * 0.48); txt(x, h * 0.03, '#a08060', 'INSIDE', w * 0.66, h * 0.4, 'center', 700);
  // the safe, right behind the letterbox; a chute from the letterbox straight into it
  const SF = [w * 0.62, h * 0.62]; x.fillStyle = '#5a6270'; rr(x, SF[0] - w * 0.13, SF[1] - h * 0.12, w * 0.26, h * 0.22, 12, '#5a6270', INK, 7);
  const dop = sm(0, 0.4, op); x.save(); x.translate(SF[0] - w * 0.13, 0); x.transform(1 - dop * 0.8, 0, 0, 1, 0, 0); rr(x, 0, SF[1] - h * 0.12, w * 0.26, h * 0.22, 12, '#8a929c', INK, 7); x.fillStyle = '#2a2a32'; x.beginPath(); x.arc(w * 0.13, SF[1] - h * 0.01, w * 0.04, 0, 7); x.fill(); x.restore();
  for (let i = 0; i < 3; i++) { const sx = SF[0] - w * 0.02 + i * w * 0.035, gone = hd > 0.6 && i === 2; if (gone) continue; x.fillStyle = '#7fb07a'; x.fillRect(sx, SF[1] + h * 0.02 - i * h * 0.02, w * 0.08, h * 0.025); x.strokeRect(sx, SF[1] + h * 0.02 - i * h * 0.02, w * 0.08, h * 0.025); }
  x.fillStyle = 'rgba(40,40,50,.5)'; x.beginPath(); x.moveTo(LB[0] + w * 0.06, LB[1] - h * 0.012); x.lineTo(SF[0] - w * 0.13, SF[1] - h * 0.06); x.lineTo(SF[0] - w * 0.13, SF[1] + h * 0.02); x.lineTo(LB[0] + w * 0.06, LB[1] + h * 0.012); x.closePath(); x.fill();
  // the hand: comes from the left, posts itself through the letterbox, runs along the chute and grabs a bundle
  if (hd > 0) { const a = sm(0, 0.45, hd), b = sm(0.45, 0.7, hd), c = sm(0.7, 1, hd); const tx = lerp(w * 0.02, LB[0], a) + (SF[0] - LB[0]) * b - (SF[0] - LB[0]) * c * 0.9, ty = LB[1] + (SF[1] + h * 0.02 - LB[1]) * b * (1 - c * 0.9);
    x.save(); x.strokeStyle = INK; x.lineWidth = 7; x.fillStyle = '#f4ece4'; x.beginPath(); x.moveTo(-20, ty + h * 0.01); x.lineTo(tx - w * 0.03, ty); x.lineWidth = h * 0.03; x.strokeStyle = '#2a3a6a'; x.stroke();
    x.lineWidth = 7; x.strokeStyle = INK; x.beginPath(); x.ellipse(tx, ty, w * 0.035, h * 0.018, 0, 0, 7); x.fill(); x.stroke(); if (hd > 0.6) { x.fillStyle = '#7fb07a'; x.fillRect(tx - w * 0.02, ty - h * 0.03, w * 0.08, h * 0.025); x.strokeRect(tx - w * 0.02, ty - h * 0.03, w * 0.08, h * 0.025); } x.restore(); }
  txt(x, h * 0.045, INK, 'LETTERBOX', LB[0], LB[1] - h * 0.04, 'center', 800); txt(x, h * 0.045, INK, 'SAFE', SF[0], SF[1] - h * 0.15, 'center', 800);
}
const lerp = (a, b, k) => a + (b - a) * k;
// recall board: o.k 0..1 -> the counter runs to 1,400,000 and rows of little cars turn from red to green; o.stamp 0..1
export function drawRecall(x, w, h, o = {}) {
  const k = cl(o.k ?? 0), st = cl(o.stamp ?? 0), n = Math.round(1.4e6 * Math.pow(k, 0.8) / 1000) * 1000; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff3c8'); g.addColorStop(1, '#ffd27a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  txt(x, fitS(x, h * 0.05, 'CARS CALLED BACK TO BE FIXED', w * 0.78), INK, 'CARS CALLED BACK TO BE FIXED', w / 2, h * 0.09); rr(x, w * 0.06, h * 0.12, w * 0.88, h * 0.16, h * 0.03, INK); outl(x, fitS(x, h * 0.12, '1,400,000', w * 0.8), k >= 1 ? YEL : '#fff', n.toLocaleString('en-US'), w / 2, h * 0.245, 'center', 0.1);
  const cols = 9, rows = 9, lit = Math.floor(k * cols * rows + 1e-6); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, hop = i < lit ? -Math.abs(Math.sin((o.t ?? 0) * 5 - c * 0.55 - r * 0.35)) * h * 0.014 : 0; x.save(); x.translate(0, hop); carIcon(x, w * (0.1 + c * 0.1), h * (0.36 + r * 0.065), w * 0.036, i < lit ? '#2fb05a' : '#c84a3a'); x.restore(); if (i < lit) { x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * (0.1 + c * 0.1) - 8, h * (0.345 + r * 0.065)); x.lineTo(w * (0.1 + c * 0.1) - 2, h * (0.352 + r * 0.065)); x.lineTo(w * (0.1 + c * 0.1) + 9, h * (0.335 + r * 0.065)); x.stroke(); } }
  if (st > 0) { x.save(); x.translate(w / 2, h * 0.62); x.rotate(-0.14); const z = 1 + 0.6 * (1 - st); x.scale(z, z); x.globalAlpha = Math.min(1, st * 1.5); x.strokeStyle = '#d8261c'; x.lineWidth = 14; x.strokeRect(-w * 0.36, -h * 0.07, w * 0.72, h * 0.14); txt(x, h * 0.1, '#d8261c', 'RECALL', 0, h * 0.036); x.restore(); }
}
// the car radio on the bench (tiny screen): o.hack 0..1 -> from the station name to the grinning icon
export function drawRadioUnit(x, w, h, o = {}) { const k = cl(o.hack ?? 0), t = o.t ?? 0; x.fillStyle = k > 0.5 ? '#2a0a10' : '#0a2a3a'; x.fillRect(0, 0, w, h);
  if (k > 0.5) { hackerFace(x, w * 0.3, h * 0.5, h * 0.32, 0, { e: 1 }); txt(x, h * 0.32, RED, 'IN', w * 0.72, h * 0.62); } else { txt(x, h * 0.42, CYAN, 'FM 98.1', w / 2, h * 0.62); x.fillStyle = CYAN; x.fillRect(w * 0.1, h * 0.8, w * 0.8 * (0.5 + 0.5 * Math.sin(t * 4)), h * 0.06); } }
