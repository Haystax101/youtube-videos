// Hotel-room hack props and screen drawers for Sluth Shorts (first used by dark 029 hotel TV hack). Every prop is a Group,
// front toward +z, stylised (bevelled, chunky, saturated) to sit with the sticky cast and the Blender-baked sets.
//   glowDot(T, o)          a small emissive LED with a soft additive halo (o.color, o.r LED radius, o.halo halo size);
//                          g.userData.set(k) sets its brightness 0..1 (the halo scales and fades with it)
//   beacon(T, o)           a police light-bar flasher: two halo lights that alternate blue (o.color); g.userData.set(t) flashes it
//   evidenceBag(T, o)      a clear plastic evidence bag with a red seal strip and a white EVIDENCE label (o.w, o.h; lies in x-y, front +z)
// Canvas drawers (ctx, ...): drawThumb (an invented "next game" clip thumbnail: sunset city skyline and a sports car),
// drawCarTop (a car seen from above), drawKeys (a car key fob on a ring), drawPin (a map pin), drawPhoneIcon.
// Pure functions of their arguments: nothing here keeps time.
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.6, ...o });
const fin = (g) => { g.traverse(o => { if (o.isMesh || o.isSprite) { o.userData.noCheck = true; } if (o.isMesh) o.castShadow = true; }); return g; };
let haloT = null;
function haloTex(T) { if (haloT) return haloT; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.85)'); g.addColorStop(0.45, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); haloT = new T.CanvasTexture(c); haloT.colorSpace = T.SRGBColorSpace; return haloT; }
const halo = (T, col, s) => { const m = new T.Sprite(new T.SpriteMaterial({ map: haloTex(T), color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.scale.setScalar(s); m.userData.noInk = true; m.renderOrder = 5; return m; };
export function glowDot(T, o = {}) { const g = new T.Group(); g.name = 'glowDot'; const col = o.color || '#46d8ff', r = o.r ?? 0.006, hs = o.halo ?? 0.07;
  const led = new T.Mesh(new T.SphereGeometry(r, 12, 8), new T.MeshBasicMaterial({ color: col, toneMapped: false })); led.userData.noInk = true; g.add(led);
  const h = halo(T, col, hs); g.add(h);
  g.userData.set = (k) => { led.material.color.set(col).multiplyScalar(0.25 + 0.75 * k); h.material.opacity = k; h.scale.setScalar(hs * (0.6 + 0.5 * k)); h.visible = k > 0.01; };
  g.userData.set(1); return fin(g); }
export function beacon(T, o = {}) { const g = new T.Group(); g.name = 'beacon'; const col = o.color || '#3a7aff', s = o.size ?? 0.9, sp = o.spread ?? 0.32;
  const a = halo(T, col, s), b = halo(T, col, s); a.position.x = -sp; b.position.x = sp; g.add(a, b);
  g.userData.set = (t) => { const ph = (t * 2.6) % 1, on1 = ph < 0.5, f = (p) => 0.35 + 0.65 * Math.max(0, Math.sin((p % 0.5) / 0.5 * Math.PI));
    a.material.opacity = on1 ? f(ph) : 0.08; b.material.opacity = on1 ? 0.08 : f(ph); a.scale.setScalar(s * (on1 ? 1 : 0.6)); b.scale.setScalar(s * (on1 ? 0.6 : 1)); };
  g.userData.set(0); return fin(g); }
export function evidenceBag(T, o = {}) { const g = new T.Group(); g.name = 'evidenceBag'; const w = o.w ?? 0.46, h = o.h ?? 0.34, d = o.d ?? 0.06;
  const film = new T.MeshStandardMaterial({ color: '#e6f2ff', transparent: true, opacity: 0.42, roughness: 0.15, metalness: 0.0, depthWrite: false, side: T.DoubleSide });
  const bag = new T.Mesh(new T.BoxGeometry(w, h, d), film); g.add(bag);
  const seal = new T.Mesh(new T.BoxGeometry(w + 0.01, 0.035, d + 0.006), C(T, '#d8261c', { roughness: 0.4 })); seal.position.y = h / 2 - 0.012; g.add(seal);
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 512, 160); x.fillStyle = '#d8261c'; x.fillRect(0, 0, 512, 44);
  x.font = '800 34px Poppins, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('POLICE', 256, 34); x.fillStyle = '#17121c'; x.font = '800 70px Poppins, sans-serif'; x.fillText('EVIDENCE', 256, 122);
  x.strokeStyle = '#17121c'; x.lineWidth = 6; x.strokeRect(3, 3, 506, 154);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const lab = new T.Mesh(new T.PlaneGeometry(w * 0.5, w * 0.5 * 160 / 512), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  lab.position.set(w * 0.2, -h / 2 + w * 0.5 * 80 / 512 + 0.015, d / 2 + 0.002); lab.userData.noInk = true; g.add(lab);
  g.userData = { w, h, d, label: lab, setLabel(fn) { fn(x, 512, 160); t.needsUpdate = true; } }; return fin(g); }
// ---------------------------------------------------------------- canvas drawers
// an invented "next game" clip thumbnail: sunset sky, a city skyline, palm trees and a sports car on the road (v varies colours / framing)
export function drawThumb(x, X0, Y0, w, h, v = 0, o = {}) { x.save(); x.beginPath(); x.roundRect(X0, Y0, w, h, Math.min(w, h) * 0.06); x.clip();
  const P = [['#ff7a3a', '#ffb347', '#7a3aa8'], ['#ff4a8a', '#ffc06a', '#2a2a7a'], ['#3ab0ff', '#9fe0ff', '#1a4a8a'], ['#ff9a2a', '#ffe08a', '#a83a5a']][v % 4];
  const g = x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, P[2]); g.addColorStop(0.55, P[0]); g.addColorStop(0.8, P[1]); x.fillStyle = g; x.fillRect(X0, Y0, w, h);
  x.fillStyle = 'rgba(255,240,200,.9)'; x.beginPath(); x.arc(X0 + w * (0.3 + 0.4 * ((v * 0.37) % 1)), Y0 + h * 0.58, h * 0.16, 0, 7); x.fill();
  const hz = Y0 + h * 0.72; let s = 7 + v * 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let X = X0 - 4; X < X0 + w;) { const bw = w * (0.05 + r() * 0.07), bh = h * (0.12 + r() * 0.42); x.fillStyle = r() < 0.5 ? '#2a1a4a' : '#3a2258'; x.fillRect(X, hz - bh, bw, bh);
    x.fillStyle = 'rgba(255,220,120,.75)'; for (let wy = hz - bh + h * 0.03; wy < hz - h * 0.02; wy += h * 0.05) for (let wx = X + bw * 0.18; wx < X + bw - bw * 0.15; wx += bw * 0.3) if (r() < 0.55) x.fillRect(wx, wy, bw * 0.12, h * 0.022); X += bw + w * 0.004; }
  for (const px of [0.08, 0.9]) { const tx = X0 + w * px; x.strokeStyle = '#1a1030'; x.lineWidth = w * 0.012; x.beginPath(); x.moveTo(tx, hz + h * 0.05); x.quadraticCurveTo(tx + w * 0.01, hz - h * 0.2, tx + w * 0.02, hz - h * 0.36); x.stroke();
    x.fillStyle = '#1a1030'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; x.beginPath(); x.ellipse(tx + w * 0.02 + Math.cos(a) * w * 0.035, hz - h * 0.36 + Math.sin(a) * h * 0.03, w * 0.04, h * 0.012, a, 0, 7); x.fill(); } }
  x.fillStyle = '#2a2436'; x.fillRect(X0, hz, w, h - (hz - Y0)); x.fillStyle = '#ffd23a'; for (let i = 0; i < 6; i++) x.fillRect(X0 + i * w * 0.2, hz + h * 0.14, w * 0.09, h * 0.018);
  // the sports car: low wedge body, cabin, two wheels
  const cx = X0 + w * (o.carX ?? 0.5), cy = hz + h * 0.12, cw = w * 0.42, ch = h * 0.1, cc = ['#e8262c', '#ffd23a', '#2ae07a', '#ffffff'][v % 4];
  x.fillStyle = cc; x.beginPath(); x.moveTo(cx - cw / 2, cy); x.lineTo(cx - cw / 2 + cw * 0.06, cy - ch); x.lineTo(cx - cw * 0.12, cy - ch * 1.15); x.lineTo(cx + cw * 0.05, cy - ch * 1.9); x.lineTo(cx + cw * 0.28, cy - ch * 1.85); x.lineTo(cx + cw * 0.42, cy - ch * 1.05); x.lineTo(cx + cw / 2, cy - ch * 0.8); x.lineTo(cx + cw / 2, cy); x.closePath(); x.fill();
  x.lineWidth = Math.max(2, w * 0.006); x.strokeStyle = '#17121c'; x.stroke(); x.fillStyle = '#9fd8ff'; x.beginPath(); x.moveTo(cx - cw * 0.05, cy - ch * 1.2); x.lineTo(cx + cw * 0.07, cy - ch * 1.75); x.lineTo(cx + cw * 0.25, cy - ch * 1.7); x.lineTo(cx + cw * 0.34, cy - ch * 1.15); x.closePath(); x.fill();
  for (const wx of [-0.3, 0.3]) { x.fillStyle = '#17121c'; x.beginPath(); x.arc(cx + cw * wx, cy, ch * 0.62, 0, 7); x.fill(); x.fillStyle = '#c8ccd8'; x.beginPath(); x.arc(cx + cw * wx, cy, ch * 0.28, 0, 7); x.fill(); }
  if (o.play) { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(X0 + w / 2, Y0 + h * 0.42, h * 0.17, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X0 + w / 2 - h * 0.06, Y0 + h * 0.33); x.lineTo(X0 + w / 2 + h * 0.09, Y0 + h * 0.42); x.lineTo(X0 + w / 2 - h * 0.06, Y0 + h * 0.51); x.closePath(); x.fill(); }
  x.restore(); x.lineWidth = Math.max(2, w * 0.01); x.strokeStyle = o.edge || 'rgba(255,255,255,.85)'; x.beginPath(); x.roundRect(X0, Y0, w, h, Math.min(w, h) * 0.06); x.stroke(); }
// a car seen from above (for car parks): body, windscreen, roof
export function drawCarTop(x, cx, cy, s, col = '#e8262c', rot = 0) { x.save(); x.translate(cx, cy); x.rotate(rot); const w = s * 0.5, h = s;
  x.fillStyle = col; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, w * 0.3); x.fill(); x.lineWidth = s * 0.04; x.strokeStyle = '#17121c'; x.stroke();
  x.fillStyle = '#9fd8ff'; x.beginPath(); x.roundRect(-w * 0.38, -h * 0.28, w * 0.76, h * 0.18, w * 0.08); x.fill(); x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.roundRect(-w * 0.36, -h * 0.08, w * 0.72, h * 0.34, w * 0.1); x.fill();
  x.fillStyle = '#ffe9a0'; x.fillRect(-w * 0.4, -h * 0.5, w * 0.2, h * 0.04); x.fillRect(w * 0.2, -h * 0.5, w * 0.2, h * 0.04); x.restore(); }
// a car key fob on a ring
export function drawKeys(x, cx, cy, s, rot = 0) { x.save(); x.translate(cx, cy); x.rotate(rot); x.lineWidth = s * 0.06; x.strokeStyle = '#c8ccd8'; x.beginPath(); x.arc(-s * 0.32, -s * 0.3, s * 0.16, 0, 7); x.stroke();
  x.fillStyle = '#2a2a34'; x.beginPath(); x.roundRect(-s * 0.2, -s * 0.28, s * 0.36, s * 0.6, s * 0.12); x.fill(); x.strokeStyle = '#17121c'; x.lineWidth = s * 0.03; x.stroke();
  x.fillStyle = '#ff4a3a'; x.beginPath(); x.arc(-s * 0.02, -s * 0.1, s * 0.07, 0, 7); x.fill(); x.fillStyle = '#8a96a8'; x.beginPath(); x.arc(-s * 0.02, s * 0.12, s * 0.07, 0, 7); x.fill();
  x.fillStyle = '#d8dce6'; x.beginPath(); x.moveTo(-s * 0.08, s * 0.32); x.lineTo(s * 0.04, s * 0.32); x.lineTo(s * 0.04, s * 0.72); x.lineTo(-s * 0.01, s * 0.66); x.lineTo(-s * 0.08, s * 0.7); x.closePath(); x.fill(); x.stroke(); x.restore(); }
// a map pin (drop k 0..1 falls it in from above)
export function drawPin(x, cx, cy, s, col = '#ff2a2a', k = 1) { if (k <= 0) return; const y = cy - (1 - Math.min(1, k)) * s * 3; x.save();
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(cx, cy, s * 0.3 * Math.min(1, k), s * 0.1, 0, 0, 7); x.fill();
  x.fillStyle = col; x.beginPath(); x.moveTo(cx, y); x.bezierCurveTo(cx - s * 0.1, y - s * 0.4, cx - s * 0.42, y - s * 0.62, cx - s * 0.42, y - s * 0.95); x.arc(cx, y - s * 0.95, s * 0.42, Math.PI, 0); x.bezierCurveTo(cx + s * 0.42, y - s * 0.62, cx + s * 0.1, y - s * 0.4, cx, y); x.fill();
  x.lineWidth = s * 0.06; x.strokeStyle = '#17121c'; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, y - s * 0.95, s * 0.17, 0, 7); x.fill(); x.restore(); }
export function drawPhoneIcon(x, cx, cy, s, col = '#1c1c24') { x.save(); x.fillStyle = col; x.beginPath(); x.roundRect(cx - s * 0.28, cy - s * 0.5, s * 0.56, s, s * 0.1); x.fill(); x.lineWidth = s * 0.04; x.strokeStyle = '#fff'; x.stroke();
  x.fillStyle = '#3a8af0'; x.fillRect(cx - s * 0.22, cy - s * 0.4, s * 0.44, s * 0.76); x.restore(); }
