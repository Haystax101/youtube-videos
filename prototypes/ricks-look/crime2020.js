// Modern true-crime props for Sluth Shorts in the goalie style (026 cheese photo onward). Every prop is a Group, front toward +z,
// stylised (bevelled, chunky, saturated) to sit with the sticky cast and the Blender-baked sets.
//   cheese(T)            a block of blue-veined Stilton in a half-peeled wrapper (no logo), ~0.16 x 0.07 x 0.09 m
//   phone(T, o)          a chunky black handset; g.userData.draw(fn) repaints its screen canvas (fn(ctx, w, h)); o.w screen px
//   screenTex(T, w, h)   a canvas texture { c, x, t } for video walls and hero screens
//   cash(T)              a strapped bundle of notes
//   printCard(T)         a fingerprint card plane for inserts (draws ridges procedurally)
// Pure functions of t only: nothing here keeps time.
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.62, ...o });
const rbox = (T, w, h, d, r = 0.01) => { const g = new T.BoxGeometry(w, h, d, 2, 2, 2), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = v.clone().set(Math.sign(v.x) * Math.max(0, Math.abs(v.x) - (w / 2 - r)), Math.sign(v.y) * Math.max(0, Math.abs(v.y) - (h / 2 - r)), Math.sign(v.z) * Math.max(0, Math.abs(v.z) - (d / 2 - r)));
    const core = v.clone().sub(q); if (q.lengthSq() > 0) q.normalize().multiplyScalar(r); p.setXYZ(i, core.x + q.x, core.y + q.y, core.z + q.z); } g.computeVertexNormals(); return g; };
const fin = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.noCheck = true; } }); return g; };
export function screenTex(T, w = 512, h = 1024) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, x, t }; }
function veinTex(T) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f4e6b4'; x.fillRect(0, 0, 256, 256);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; x.strokeStyle = '#4f6fa8'; x.lineCap = 'round';
  for (let i = 0; i < 26; i++) { x.lineWidth = 2 + r() * 5; x.globalAlpha = 0.55 + r() * 0.4; x.beginPath(); let px = r() * 256, py = r() * 256; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 70; py += (r() - 0.5) * 70; x.lineTo(px, py); } x.stroke(); }
  x.globalAlpha = 1; for (let i = 0; i < 40; i++) { x.fillStyle = '#3d5a94'; x.beginPath(); x.arc(r() * 256, r() * 256, 1.5 + r() * 4, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
export function cheese(T) { const g = new T.Group(); g.name = 'cheese'; const vt = veinTex(T);
  const body = new T.Mesh(rbox(T, 0.16, 0.075, 0.095, 0.012), C(T, '#ffffff', { map: vt, roughness: 0.8 })); body.position.y = 0.0375; g.add(body);
  const rind = C(T, '#c9a56a', { roughness: 0.9 }); for (const z of [-1, 1]) { const r = new T.Mesh(rbox(T, 0.165, 0.08, 0.006, 0.003), rind); r.position.set(0, 0.0375, z * 0.048); g.add(r); }
  // half-peeled wrapper: green-and-cream band round the back half, a gold label disc (no text)
  const wrap = new T.Mesh(rbox(T, 0.09, 0.081, 0.101, 0.006), C(T, '#2f6b45', { roughness: 0.45 })); wrap.position.set(-0.04, 0.0375, 0); g.add(wrap);
  const band = new T.Mesh(rbox(T, 0.092, 0.02, 0.103, 0.004), C(T, '#f3ead2', { roughness: 0.5 })); band.position.set(-0.04, 0.05, 0); g.add(band);
  const lab = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.004, 24), C(T, '#e2b64a', { roughness: 0.35, metalness: 0.2 })); lab.rotation.x = Math.PI / 2; lab.position.set(-0.04, 0.042, 0.0525); g.add(lab);
  return fin(g); }
export function phone(T, o = {}) { const g = new T.Group(); g.name = 'phone'; const W = o.w || 360, H = Math.round(W * 2);
  const body = new T.Mesh(rbox(T, 0.075, 0.15, 0.012, 0.01), C(T, o.color || '#1c1c24', { roughness: 0.35, metalness: 0.3 })); g.add(body);
  const s = screenTex(T, W, H), scr = new T.Mesh(new T.PlaneGeometry(0.066, 0.132), new T.MeshBasicMaterial({ map: s.t, toneMapped: false })); scr.position.z = 0.0062; scr.userData.noInk = true; g.add(scr);
  const cam = new T.Mesh(new T.CylinderGeometry(0.007, 0.007, 0.004, 16), C(T, '#0a0a10', { roughness: 0.1, metalness: 0.6 })); cam.rotation.x = Math.PI / 2; cam.position.set(-0.022, 0.058, -0.0072); g.add(cam);
  let last = null; g.userData = { s, scr, draw(fn, key) { if (key !== undefined && key === last) return; last = key; fn(s.x, W, H); s.t.needsUpdate = true; } };
  return fin(g); }
export function cash(T) { const g = new T.Group(); const n = new T.Mesh(rbox(T, 0.15, 0.03, 0.075, 0.004), C(T, '#7fb07a', { roughness: 0.8 })); n.position.y = 0.015; g.add(n);
  const s = new T.Mesh(rbox(T, 0.03, 0.032, 0.077, 0.002), C(T, '#e8d9a8')); s.position.y = 0.015; g.add(s); return fin(g); }
// fingerprint ridges, drawn procedurally (concentric distorted loops) into ctx at (cx, cy) with radius r; k 0..1 reveals them
export function drawPrint(x, cx, cy, r, k = 1, col = '#1d2a4a') { x.save(); x.translate(cx, cy); x.strokeStyle = col; x.lineWidth = Math.max(2, r * 0.035); x.lineCap = 'round';
  const N = 15; for (let i = 0; i < N; i++) { if (i / N > k) break; const rr = r * (0.08 + 0.92 * i / N); x.beginPath();
    for (let a = 0; a <= 6.3; a += 0.08) { const w = 1 + 0.12 * Math.sin(a * 3 + i * 0.7) + 0.06 * Math.sin(a * 7 - i), px = Math.cos(a) * rr * w * 0.78, py = Math.sin(a) * rr * w * (a > 3.3 && a < 6.1 ? 1.15 : 1); a ? x.lineTo(px, py) : x.moveTo(px, py); }
    if (i % 4 === 3) { x.stroke(); x.beginPath(); } x.stroke(); }
  x.restore(); }
