// Street-set kit for the round look: painted textures with matching normal maps (brick pavers, facade brick,
// concrete, asphalt with lane paint), plus builders for a boxy late-70s sedan, shop fronts, lamp posts, signs, trees.
import { paint, rng, shade, blotch } from '../sticky-look/kit.js';

// red clay pavers in a running bond, bevelled, a few chipped/darker ones, sandy joints
export function pavers(THREE, { base = '#a5523f', seed = 3, rx = 1, ry = 1, n = 8 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx, w, h) => {
    const r = rng(seed), bh = h / n, bw = bh * 2; x.fillStyle = '#5d3a30'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = -1; i < w / bw + 1; i++) { const x0 = i * bw + (j % 2) * bw / 2 + 3, y0 = j * bh + 3, ww = bw - 6, hh = bh - 6;
      const k = 0.82 + r() * 0.3; x.fillStyle = shade(base, k, r() < 0.1 ? -18 : 0); x.beginPath(); x.roundRect(x0, y0, ww, hh, 7); x.fill();
      // worn painterly variation
      for (let q = 0; q < 6; q++) { x.fillStyle = r() < 0.5 ? 'rgba(255,200,170,.08)' : 'rgba(60,20,10,.1)'; x.beginPath(); x.ellipse(x0 + r() * ww, y0 + r() * hh, 6 + r() * 20, 4 + r() * 10, r() * 3, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,220,190,.14)'; x.fillRect(x0 + 4, y0 + 2, ww - 8, 4);
      const g = hx.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, '#a0a0a0'); g.addColorStop(0.12, '#e0e0e0'); g.addColorStop(0.88, '#d8d8d8'); g.addColorStop(1, '#909090'); hx.fillStyle = g; hx.beginPath(); hx.roundRect(x0, y0, ww, hh, 9); hx.fill();
      if (r() < 0.25) { hx.fillStyle = '#b0b0b0'; hx.beginPath(); hx.ellipse(x0 + r() * ww, y0 + r() * hh, 6 + r() * 8, 4, 0, 0, 7); hx.fill(); } }
  }, { rx, ry, strength: 3.2 });
}
export function facadeBrick(THREE, { base = '#9c4a36', seed = 5, rx = 1, ry = 1 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx, w, h) => {
    const r = rng(seed), n = 24, bh = h / n, bw = bh * 2.6; x.fillStyle = '#d8cfc2'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = -1; i < w / bw + 1; i++) { const x0 = i * bw + (j % 2) * bw / 2 + 2.5, y0 = j * bh + 2.5;
      x.fillStyle = shade(base, 0.82 + r() * 0.32, r() < 0.08 ? -25 : 0); x.fillRect(x0, y0, bw - 5, bh - 5); x.fillStyle = 'rgba(255,230,210,.1)'; x.fillRect(x0, y0, bw - 5, 2);
      hx.fillStyle = '#c8c8c8'; hx.fillRect(x0, y0, bw - 5, bh - 5); }
  }, { rx, ry, strength: 2.2 });
}
export function concrete(THREE, { base = '#b9b4aa', seed = 7, rx = 1, ry = 1, slab = 4 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx, w, h) => {
    const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 260, ['rgb(120,115,108)', 'rgb(240,236,228)'], 0.04, 0.09, 10, 60);
    // scuffs and fine cracks
    for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(70,64,58,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 40; py += (r() - 0.5) * 40; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < slab; i++) { const p = i * w / slab; x.fillStyle = 'rgba(60,55,50,.55)'; x.fillRect(p, 0, 4, h); hx.fillStyle = '#404040'; hx.fillRect(p, 0, 4, h); }
  }, { rx, ry, strength: 2 });
}
export function asphalt(THREE, { seed = 9, rx = 1, ry = 1 } = {}) {
  return paint(THREE, 1024, 1024, (x, hx, w, h) => {
    const r = rng(seed); x.fillStyle = '#5c5e68'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 300, ['rgb(40,42,46)', 'rgb(110,112,118)'], 0.05, 0.12, 10, 70);
    for (let i = 0; i < 9000; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(20,20,24,.25)' : 'rgba(170,170,176,.18)'; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = v < 0.5 ? '#606060' : '#a0a0a0'; hx.fillRect(r() * w, r() * h, 2, 2); }
    for (let i = 0; i < 6; i++) { x.strokeStyle = 'rgba(25,25,28,.6)'; x.lineWidth = 3 + r() * 3; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 90; py += (r() - 0.3) * 60; x.lineTo(px, py); } x.stroke(); }
  }, { rx, ry, strength: 1.6 });
}
export const tex = (THREE, P, o = {}) => new THREE.MeshStandardMaterial({ ...P, roughness: 0.85, normalScale: new THREE.Vector2(1, 1), ...o });

// ---------- painted signs / labels ----------
export function labelTex(THREE, text, { w = 1024, h = 256, bg = '#1f5a3a', fg = '#f4ecd8', font = '800 150px Poppins, Arial Black, sans-serif', border = '#e8d9a8', sub = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); if (border) { x.strokeStyle = border; x.lineWidth = h * 0.06; x.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, sub ? h * 0.38 : h * 0.54, w * 0.9);
  if (sub) { x.font = font.replace(/\d+px/, Math.round(h * 0.2) + 'px'); x.fillText(sub, w / 2, h * 0.75, w * 0.9); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- boxy late-70s sedan (front = +x, driver side = -z). Returns { root, wheels, doorWin } ----------
export function sedan(THREE, { color = '#5b8fd0', stripe = '#f2efe6', roof = null, seed = 1, openDriver = true, police = false, interior = '#6a2e2a', plate = 'HWY 117', yt: opts_yt = 1.56 } = {}) {
  const root = new THREE.Group();
  const paintM = new THREE.MeshStandardMaterial({ color, roughness: 0.5, envMapIntensity: 0.2 });
  const roofM = roof ? new THREE.MeshStandardMaterial({ color: roof, roughness: 0.5, envMapIntensity: 0.5 }) : paintM;
  const chrome = new THREE.MeshStandardMaterial({ color: '#dfe4ea', roughness: 0.22, metalness: 0.0, envMapIntensity: 1.4 });
  const dark = new THREE.MeshStandardMaterial({ color: '#1b1b20', roughness: 0.7 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#a9c8e6', roughness: 0.05, transparent: true, opacity: 0.38, envMapIntensity: 1.6, depthWrite: false });
  const inner = new THREE.MeshStandardMaterial({ color: interior, roughness: 0.85 });
  const m = (g, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  const L = 5.0, Wd = 1.86, WX = 1.55, TR = 0.34, AR = 0.43, y0 = 0.27, y1 = 0.9;
  // lower body: side profile with wheel arches, extruded with a soft bevel
  const s = new THREE.Shape(); s.moveTo(-L / 2, y0 + 0.08); s.lineTo(-L / 2, y1 - 0.05);
  s.lineTo(L / 2, y1 - 0.05); s.lineTo(L / 2, y0 + 0.08); s.lineTo(L / 2 - 0.1, y0);
  s.lineTo(WX + AR, y0); s.absarc(WX, TR, AR, 0, Math.PI, false); s.lineTo(-WX + AR, y0); s.absarc(-WX, TR, AR, 0, Math.PI, false); s.lineTo(-L / 2 + 0.1, y0); s.closePath();
  const bev = 0.11, bodyG = new THREE.ExtrudeGeometry(s, { depth: Wd - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 24 }); bodyG.translate(0, 0, -(Wd - 2 * bev) / 2);
  m(bodyG, paintM);
  // arch shadows (dark wells behind the tyres)
  for (const x of [-WX, WX]) m(new THREE.CylinderGeometry(AR - 0.01, AR - 0.01, Wd - 0.12, 32, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#111114', roughness: 1, side: THREE.BackSide }), x, TR, 0);
  // side stripes
  for (const z of [-Wd / 2 - 0.005, Wd / 2 + 0.005]) { const st = m(new THREE.BoxGeometry(L - 0.25, 0.05, 0.01), new THREE.MeshStandardMaterial({ color: stripe, roughness: 0.5 }), 0, 0.74, z); st.castShadow = false; }
  // door seams, handles, chrome sill, mirrors
  const seamM = new THREE.MeshBasicMaterial({ color: '#16243a' });
  for (const sz of [-1, 1]) { const z = sz * (Wd / 2 + 0.004);
    for (const x of [-0.3, 1.02, -1.42]) { const sm = m(new THREE.BoxGeometry(0.012, 0.56, 0.004), seamM, x, 0.6, z); sm.castShadow = false; }
    for (const x of [0.75, -0.55]) { const hd = m(new THREE.BoxGeometry(0.13, 0.03, 0.02), seamM, x, 0.8, z + sz * 0.006); hd.castShadow = false; }
    const sill = m(new THREE.BoxGeometry(2.45, 0.025, 0.03), chrome, -0.2, y1 - 0.02, sz * (Wd / 2 - 0.12)); sill.castShadow = false;
  }
  // bumpers, lights, grille
  for (const sx of [-1, 1]) m(new THREE.BoxGeometry(0.12, 0.16, Wd + 0.04), chrome, sx * (L / 2 + 0.04), 0.42, 0);
  m(new THREE.BoxGeometry(0.03, 0.2, 0.9), dark, L / 2 + 0.06, 0.66, 0);
  for (const z of [-0.68, 0.68]) { m(new THREE.BoxGeometry(0.03, 0.16, 0.34), new THREE.MeshStandardMaterial({ color: '#fff7e0', emissive: '#fff2c8', emissiveIntensity: 0.25, roughness: 0.2 }), L / 2 + 0.07, 0.66, z);
    m(new THREE.BoxGeometry(0.03, 0.14, 0.42), new THREE.MeshStandardMaterial({ color: '#d42a2a', emissive: '#a01010', emissiveIntensity: 0.3, roughness: 0.3 }), -L / 2 - 0.05, 0.7, z); }
  // plate
  const pl = m(new THREE.PlaneGeometry(0.5, 0.15).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: labelTex(THREE, plate, { bg: '#f4f1e6', fg: '#203a8a', border: '#203a8a' }) }), -L / 2 - 0.11, 0.5, 0);
  // cabin: roof + side frames (with window holes) + glass
  const xb = -1.45, xf = 1.05, xrt = -1.05, xft = 0.4, yt = opts_yt;
  const sideShape = () => { const o = new THREE.Shape(); o.moveTo(xb, y1 - 0.06); o.lineTo(xf, y1 - 0.06); o.lineTo(xft, yt); o.lineTo(xrt, yt); o.closePath();
    const hf = new THREE.Path(); hf.moveTo(-0.27, y1 + 0.0); hf.lineTo(xf - 0.09, y1 + 0.0); hf.lineTo(xft - 0.0, yt - 0.04); hf.lineTo(-0.27, yt - 0.04); hf.closePath();
    const hr = new THREE.Path(); hr.moveTo(xb + 0.12, y1 + 0.0); hr.lineTo(-0.33, y1 + 0.0); hr.lineTo(-0.33, yt - 0.04); hr.lineTo(xrt + 0.02, yt - 0.04); hr.closePath(); o.holes.push(hf, hr); return o; };
  for (const sz of [-1, 1]) { const g = new THREE.ExtrudeGeometry(sideShape(), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }); g.translate(0, 0, sz * (Wd / 2 - 0.16) - 0.025); m(g, roofM); }
  const rf = m(new THREE.BoxGeometry(xft - xrt + 0.06, 0.06, Wd - 0.26), roofM, (xft + xrt) / 2, yt - 0.01, 0);
  // windscreen + rear screen (tilted planes) and side glass (passenger side; driver front window rolled down)
  const ws = (xa, xb2) => { const len = Math.hypot(xb2 - xa, yt - y1), a = Math.atan2(yt - y1, xb2 - xa); const g = new THREE.PlaneGeometry(len, Wd - 0.34); const o = m(g, glass, (xa + xb2) / 2, (yt + y1) / 2, 0); o.rotation.set(-Math.PI / 2, 0, 0); o.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), a); o.castShadow = false; return o; };
  ws(xf - 0.02, xft); ws(xb + 0.02, xrt);
  const sideGlass = (z, front, open) => { if (open) return; const sh = new THREE.Shape(); if (front) { sh.moveTo(-0.27, y1); sh.lineTo(xf - 0.09, y1); sh.lineTo(xft, yt - 0.04); sh.lineTo(-0.27, yt - 0.04); } else { sh.moveTo(xb + 0.12, y1); sh.lineTo(-0.33, y1); sh.lineTo(-0.33, yt - 0.04); sh.lineTo(xrt + 0.02, yt - 0.04); }
    const o = m(new THREE.ShapeGeometry(sh), glass, 0, 0, z); o.castShadow = false; };
  for (const sz of [-1, 1]) { sideGlass(sz * (Wd / 2 - 0.135), true, openDriver && sz < 0); sideGlass(sz * (Wd / 2 - 0.135), false, false); }
  // interior: seats, dash, wheel
  m(new THREE.BoxGeometry(0.5, 0.18, Wd - 0.5), inner, 0.1, 0.5, 0); m(new THREE.BoxGeometry(0.14, 0.62, Wd - 0.5), inner, -0.2, 0.98, 0).rotation.z = 0.12;
  m(new THREE.BoxGeometry(0.5, 0.18, Wd - 0.5), inner, -1.0, 0.5, 0); m(new THREE.BoxGeometry(0.14, 0.55, Wd - 0.5), inner, -1.25, 0.95, 0).rotation.z = 0.12;
  m(new THREE.BoxGeometry(0.4, 0.22, Wd - 0.3), dark, 0.95, 0.96, 0);
  const wheel = m(new THREE.TorusGeometry(0.17, 0.022, 10, 32), dark, 0.62, 1.06, -0.42); wheel.rotation.y = Math.PI / 2; wheel.rotation.x = 0; wheel.rotateZ(0); wheel.rotation.z = 0.0; wheel.rotation.order = 'YZX'; wheel.rotation.z = -0.45;
  m(new THREE.CylinderGeometry(0.02, 0.02, 0.3), dark, 0.75, 1.0, -0.42).rotation.z = 1.1;
  // tyres + white wheel covers
  const wheels = [];
  for (const x of [-WX, WX]) for (const z of [-1, 1]) { const g = new THREE.Group(); g.position.set(x, TR, z * (Wd / 2 - 0.16)); root.add(g); wheels.push(g);
    const ty = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, 0.25, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1a1a1d', roughness: 0.9 })); ty.castShadow = ty.receiveShadow = true; g.add(ty);
    const wallM = new THREE.MeshStandardMaterial({ color: '#4a4c52', roughness: 0.8 });
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(TR * 0.82, TR * 0.82, 0.02, 40).rotateX(Math.PI / 2), wallM); sw.position.z = z * 0.125; g.add(sw);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(TR * 0.64, 40, 12, 0, Math.PI * 2, 0, 0.55).rotateX(z * Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f2f2f0', roughness: 0.25, envMapIntensity: 1.2 })); cap.scale.set(1, 1, 0.5); cap.position.z = z * 0.07; g.add(cap);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(TR * 0.14, TR * 0.14, 0.03, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#3a3c44', roughness: 0.5 })); hub.position.z = z * 0.15; g.add(hub);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(TR * 0.5, 0.006, 6, 48), new THREE.MeshBasicMaterial({ color: '#1a1a1d' })); ring.position.z = z * 0.142; g.add(ring); }
  // police extras: light bar + door text
  if (police) { const bar = new THREE.Group(); bar.position.set(-0.25, yt + 0.06, 0); root.add(bar);
    m(new THREE.BoxGeometry(0.3, 0.1, 1.2), dark, -0.25, yt + 0.06, 0);
    for (const [z, c] of [[-0.35, '#2a5cff'], [0.35, '#ff2a2a']]) { const lm = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, roughness: 0.2, transparent: true, opacity: 0.92 }); const l = m(new THREE.BoxGeometry(0.26, 0.14, 0.5), lm, -0.25, yt + 0.15, z); l.userData.light = lm; }
    for (const sz of [-1, 1]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.24), new THREE.MeshStandardMaterial({ map: labelTex(THREE, 'POLICE', { bg: '#ffffff', fg: '#1d3f9a', border: null }), roughness: 0.4 })); t.position.set(0.25, 0.58, sz * (Wd / 2 + 0.008)); if (sz < 0) t.rotation.y = Math.PI; root.add(t);
      const band = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.4, 0.1), new THREE.MeshStandardMaterial({ color: '#e6b623', roughness: 0.4 })); band.position.set(0, 0.42, sz * (Wd / 2 + 0.006)); if (sz < 0) band.rotation.y = Math.PI; root.add(band); } }
  return { root, wheels, paintM, L, W: Wd };
}

// ---------- street furniture ----------
export function lampPost(THREE) { const g = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: '#1e2226', roughness: 0.45, envMapIntensity: 0.8 });
  const add = (geo, y, mat = M) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 16), 0.25); add(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 12), 2.2); add(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12), 0.6); add(new THREE.CylinderGeometry(0.2, 0.08, 0.12, 12), 4.05);
  add(new THREE.CylinderGeometry(0.18, 0.12, 0.5, 6), 4.35, new THREE.MeshStandardMaterial({ color: '#f6eccc', emissive: '#ffe8b0', emissiveIntensity: 0.15, roughness: 0.3 })); add(new THREE.ConeGeometry(0.26, 0.22, 6), 4.7); return g; }
export function hydrant(THREE) { const g = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: '#c8261e', roughness: 0.45, envMapIntensity: 0.8 });
  const add = (geo, x, y, z, rz = 0) => { const o = new THREE.Mesh(geo, M); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = o.receiveShadow = true; g.add(o); };
  add(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 16), 0, 0.04, 0); add(new THREE.CylinderGeometry(0.12, 0.13, 0.55, 16), 0, 0.35, 0); add(new THREE.SphereGeometry(0.13, 16, 10, 0, 7, 0, 1.6), 0, 0.62, 0); add(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 12), 0, 0.45, 0, Math.PI / 2); add(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), 0, 0.77, 0); return g; }
export function signPost(THREE, tex, { w = 0.5, h = 0.75, y = 2.0 } = {}) { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, y + h / 2, 8), new THREE.MeshStandardMaterial({ color: '#8a8f96', roughness: 0.4 })); pole.position.y = (y + h / 2) / 2; pole.castShadow = true; g.add(pole);
  const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), [0, 0, 0, 0, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), new THREE.MeshStandardMaterial({ color: '#c8ccd0' })].map(v => v || new THREE.MeshStandardMaterial({ color: '#c8ccd0' }))); s.position.set(0, y, 0.035); s.castShadow = true; g.add(s); return g; }

// leafy street tree: curved trunk, a few branches, clumps of painted leaves
let leafCache = null;
function leafTex(THREE) { if (leafCache) return leafCache; leafCache = paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(21); x.fillStyle = '#4fae34'; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const px = r() * w, py = r() * h, a = r() * 7, s = 10 + r() * 16, k = r(); x.fillStyle = k < 0.33 ? '#3a8e28' : k < 0.7 ? '#5cc23c' : '#94dc58'; x.beginPath(); x.ellipse(px, py, s, s * 0.55, a, 0, 7); x.fill(); hx.fillStyle = `rgb(${120 + k * 120},0,0)`; hx.beginPath(); hx.ellipse(px, py, s, s * 0.55, a, 0, 7); hx.fill(); } }, { rx: 2, ry: 2, strength: 3 }); return leafCache; }
export function tree(THREE, { seed = 1, h = 4.6, s = 1 } = {}) {
  const g = new THREE.Group(), r = rng(seed), bark = new THREE.MeshStandardMaterial({ color: '#5a4030', roughness: 0.9 }), LT = leafTex(THREE);
  const leaf = new THREE.MeshStandardMaterial({ ...LT, roughness: 0.75, normalScale: new THREE.Vector2(1.2, 1.2) });
  const tubeTo = (pts, rad) => { const c = new THREE.CatmullRomCurve3(pts); const o = new THREE.Mesh(new THREE.TubeGeometry(c, 16, rad, 8), bark); o.castShadow = o.receiveShadow = true; g.add(o); };
  const V = (a, b, c) => new THREE.Vector3(a, b, c); const top = V((r() - 0.5) * 0.4, h * 0.62, (r() - 0.5) * 0.4);
  tubeTo([V(0, 0, 0), V(0.05, h * 0.3, 0), top], 0.09 * s);
  const clumps = [];
  // five or six separate leafy clumps on visible forking branches (open silhouette with sky between them)
  const N = 5 + (r() > 0.5 ? 1 : 0);
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + r() * 0.6, rr = (1.0 + r() * 0.55) * s, y = h * (0.74 + r() * 0.2); const end = V(Math.cos(a) * rr, y, Math.sin(a) * rr); tubeTo([top.clone().add(V(0, -h * 0.12, 0)), top.clone().lerp(end, 0.45).add(V(0, 0.12, 0)), end], 0.045 * s); clumps.push([end, 0.62 + r() * 0.18]); }
  clumps.push([V(top.x, h * 1.02, top.z), 0.72]);
  const puff = new THREE.IcosahedronGeometry(1, 3); { const p = puff.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + 0.07 * Math.sin(v.x * 7) * Math.sin(v.y * 6 + 2) * Math.sin(v.z * 8)); p.setXYZ(i, v.x, v.y * 0.8, v.z); } puff.computeVertexNormals(); }
  for (const [c, R0] of clumps) { const big = new THREE.Mesh(puff, leaf); big.scale.setScalar(R0 * s); big.position.copy(c); big.rotation.y = r() * 6; big.castShadow = big.receiveShadow = true; g.add(big);
    for (let k = 0; k < 4; k++) { const o = new THREE.Mesh(puff, leaf); const a = r() * 6.28, rr = R0 * s * (0.42 + r() * 0.14); o.scale.setScalar(rr); o.position.copy(c).add(V(Math.cos(a) * R0 * s * 0.75, (r() - 0.45) * R0 * s * 0.6, Math.sin(a) * R0 * s * 0.75)); o.rotation.set(r() * 3, r() * 3, r() * 3); o.castShadow = o.receiveShadow = true; g.add(o); } }
  return g;
}

// two/three-storey shop building, front face at local z=0 facing +z, spanning x 0..w
export function building(THREE, { w = 7, floors = 2, kind = 'brick', color = '#9c4a36', trim = '#e9e2d4', shop = 'DELI', awning = ['#c8302a', '#f2ede4'], seed = 1, blinds = '#a8c8e8' } = {}) {
  const g = new THREE.Group(), r = rng(seed), fh = 3.2, H = 3.6 + (floors - 1) * fh;
  const wall = kind === 'brick' ? new THREE.MeshStandardMaterial({ ...facadeBrick(THREE, { base: color, seed, rx: w / 4, ry: H / 4 }), roughness: 0.9 }) : new THREE.MeshStandardMaterial({ ...concrete(THREE, { base: color, seed, rx: w / 4, ry: H / 4, slab: 0 }), roughness: 0.9 });
  const trimM = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.7 });
  const add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(w, H, 4), wall, w / 2, H / 2, -2);
  // cornice
  add(new THREE.BoxGeometry(w + 0.2, 0.35, 0.4), trimM, w / 2, H + 0.05, 0.05); add(new THREE.BoxGeometry(w + 0.3, 0.12, 0.5), trimM, w / 2, H + 0.25, 0.08);
  for (let i = 0; i < Math.floor(w / 0.7); i++) add(new THREE.BoxGeometry(0.12, 0.18, 0.18), trimM, 0.35 + i * 0.7, H - 0.2, 0.06);
  // upper windows with painted blinds
  const blindT = paint(THREE, 256, 256, (x) => { x.fillStyle = '#e9eef4'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? 'rgba(120,140,170,.35)' : 'rgba(255,255,255,.5)'; x.fillRect(0, i * 10, 256, 5); } const gr = x.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, 'rgba(140,180,230,.5)'); gr.addColorStop(1, 'rgba(40,70,120,.5)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); }, { normal: false });
  const glassM = new THREE.MeshStandardMaterial({ map: blindT.map, roughness: 0.12, envMapIntensity: 1.0 });
  const nW = Math.max(2, Math.floor(w / 1.6));
  for (let f = 1; f < floors; f++) for (let i = 0; i < nW; i++) { const x = (i + 0.5) * w / nW, y = 3.6 + (f - 0.5) * fh;
    add(new THREE.BoxGeometry(1.0, 1.6, 0.05), glassM, x, y, -0.06); add(new THREE.BoxGeometry(1.16, 0.12, 0.2), trimM, x, y - 0.86, 0.02); add(new THREE.BoxGeometry(1.16, 0.18, 0.12), trimM, x, y + 0.88, 0.0);
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.08, 1.7, 0.1), trimM, x + sx * 0.54, y, -0.02); add(new THREE.BoxGeometry(1.0, 0.05, 0.06), trimM, x, y + 0.1, -0.02); }
  // shopfront: big windows, door, signboard, awning
  const sf = new THREE.MeshStandardMaterial({ color: ['#2f5a46', '#7a2a2a', '#2a3e66', '#5a3a26'][seed % 4], roughness: 0.6 });
  add(new THREE.BoxGeometry(w - 0.4, 3.1, 0.12), sf, w / 2, 1.6, 0.0);
  const shopGlass = paint(THREE, 512, 256, (x) => { const g2 = x.createLinearGradient(0, 0, 0, 256); g2.addColorStop(0, '#5a7a96'); g2.addColorStop(1, '#22303e'); x.fillStyle = g2; x.fillRect(0, 0, 512, 256);
      const rr = rng(seed + 9); for (let i = 0; i < 40; i++) { x.fillStyle = ['#e8c46a', '#d85a4a', '#6ab0d8', '#f0f0e8', '#7ac46a'][Math.floor(rr() * 5)]; x.globalAlpha = 0.8; x.fillRect(rr() * 512, 120 + rr() * 120, 14 + rr() * 30, 20 + rr() * 50); } x.globalAlpha = 1;
      x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(40, 0); x.lineTo(140, 0); x.lineTo(60, 256); x.lineTo(-40, 256); x.fill(); }, { normal: false });
  const sgM = new THREE.MeshStandardMaterial({ map: shopGlass.map, roughness: 0.1, envMapIntensity: 1.0 });
  add(new THREE.BoxGeometry(w * 0.36, 1.9, 0.05), sgM, w * 0.25, 1.35, 0.07); add(new THREE.BoxGeometry(w * 0.36, 1.9, 0.05), sgM, w * 0.75, 1.35, 0.07);
  add(new THREE.BoxGeometry(0.95, 2.3, 0.05), new THREE.MeshStandardMaterial({ color: '#22282e', roughness: 0.3 }), w / 2, 1.15, 0.07);
  add(new THREE.BoxGeometry(w - 0.4, 0.5, 0.1), new THREE.MeshStandardMaterial({ map: labelTex(THREE, shop, { bg: sf.color.getStyle(), fg: '#f4ecd8', border: '#e8d9a8' }), roughness: 0.6 }), w / 2, 2.85, 0.1);
  if (awning) { const aw = paint(THREE, 512, 64, (x) => { for (let i = 0; i < 16; i++) { x.fillStyle = awning[i % 2]; x.fillRect(i * 32, 0, 32, 64); } }, { normal: false }); aw.map.wrapS = THREE.RepeatWrapping; aw.map.repeat.set(w / 3, 1);
    const a = add(new THREE.BoxGeometry(w - 0.6, 0.04, 1.3), new THREE.MeshStandardMaterial({ map: aw.map, roughness: 0.8 }), w / 2, 2.55, 0.62); a.rotation.x = 0.35;
    const val = add(new THREE.BoxGeometry(w - 0.6, 0.22, 0.03), new THREE.MeshStandardMaterial({ map: aw.map, roughness: 0.8 }), w / 2, 2.21, 1.24); }
  return g;
}

// ---------- smooth lofted sedan (v2): curved panels instead of boxes ----------
// loft: rings = [[Vector3 x M] ...] (closed rings) -> smooth indexed geometry with uv (u round the ring, v along the rings) and end caps
function loft(THREE, rings, { capStart = true, capEnd = true } = {}) {
  const M = rings[0].length, pos = [], uv = [], idx = [];
  rings.forEach((r, i) => { for (let j = 0; j <= M; j++) { const p = r[j % M]; pos.push(p.x, p.y, p.z); uv.push(j / M, i / (rings.length - 1)); } });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const cap = (r, i, flip) => { const c = r.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / M); const ci = pos.length / 3; pos.push(c.x, c.y, c.z); uv.push(0.5, i ? 1 : 0); const base = i * (M + 1);
    for (let j = 0; j < M; j++) flip ? idx.push(ci, base + j + 1, base + j) : idx.push(ci, base + j, base + j + 1); };
  if (capStart) cap(rings[0], 0, false); if (capEnd) cap(rings[rings.length - 1], rings.length - 1, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // weld the seam normals (j = 0 and j = M are the same point)
  const n = g.attributes.normal; rings.forEach((r, i) => { const a = i * (M + 1), b = a + M; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); });
  return g;
}
const sgnpow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
export function sedan2(THREE, { color = '#4f86d0', roof = null, stripe = '#f2efe6', interior = '#5a3a34', plate = 'HWY 117', police = false, openDriver = false, seed = 1 } = {}) {
  const root = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const paintM = new THREE.MeshStandardMaterial({ color, roughness: 0.42, envMapIntensity: 0.35, side: THREE.DoubleSide });
  const chrome = new THREE.MeshStandardMaterial({ color: '#e4e8ec', roughness: 0.25, envMapIntensity: 1.2 });
  const dark = new THREE.MeshStandardMaterial({ color: '#17171b', roughness: 0.8 });
  const m = (g, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  const L = 4.9, HW = 0.9, WX = 1.52, TR = 0.335, AR = 0.44, Y0 = 0.25, BELT = 0.9;
  // ---- lower body: superellipse sections along x, hood and boot a little lower than the belt, rounded nose and tail, real wheel-arch cut-outs
  const rings = [], NS = 140, MS = 44;
  for (let i = 0; i <= NS; i++) { const x = -L / 2 + L * i / NS, e = Math.min(x + L / 2, L / 2 - x), end = e < 0.22 ? Math.sqrt(1 - ((0.22 - e) / 0.22) ** 2) : 1;
    let top = BELT; if (x > 0.95) top = BELT - 0.05 - 0.07 * Math.pow((x - 0.95) / (L / 2 - 0.95), 1.6); else if (x < -1.5) top = BELT - 0.02 - 0.05 * Math.pow((-1.5 - x) / (L / 2 - 1.5), 1.4);
    const w = HW * (0.9 + 0.1 * end) * (1 - 0.04 * Math.pow(Math.abs(x) / (L / 2), 3)), yc = (Y0 + top) / 2, hh = (top - Y0) / 2 * (0.72 + 0.28 * end), ycc = yc + (1 - end) * 0.02;
    const ring = []; for (let j = 0; j < MS; j++) { const a = j / MS * Math.PI * 2; let z = w * sgnpow(Math.cos(a), 0.36), y = ycc + hh * sgnpow(Math.sin(a), 0.42);
      for (const wx of [-WX, WX]) { const dx = Math.abs(x - wx); if (dx < AR && Math.abs(z) > w - 0.3) y = Math.max(y, TR + Math.sqrt(AR * AR - dx * dx)); }
      ring.push(V(x, Math.min(y, ycc + hh), z)); } rings.push(ring); }
  m(loft(THREE, rings), paintM);
  // dark wheel wells
  for (const wx of [-WX, WX]) for (const s of [-1, 1]) { const well = m(new THREE.CylinderGeometry(AR + 0.01, AR + 0.01, 0.3, 36, 1, true).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c0c10', side: THREE.BackSide }), wx, TR, s * (HW - 0.16)); well.castShadow = false;
    const back = m(new THREE.CircleGeometry(AR + 0.01, 36), new THREE.MeshBasicMaterial({ color: '#0c0c10', side: THREE.DoubleSide }), wx, TR, s * (HW - 0.31)); back.castShadow = false; }
  // ---- greenhouse: lofted upwards with windscreen rake and tumblehome; glass, pillars and roof are painted on
  const roofCol = roof || color, GT = 1.56, gr = [], NK = 12, MG = 64;
  const level = (k, inset = 0, lift = 0) => { const xr = -1.52 + 0.42 * k + inset, xf = 1.0 - 0.62 * k - inset, w = HW - 0.05 - 0.13 * k - inset, y = BELT - 0.03 + (GT - BELT) * k + lift, xc = (xr + xf) / 2, hx = (xf - xr) / 2; const ring = [];
    for (let j = 0; j < MG; j++) { const a = j / MG * Math.PI * 2; ring.push(V(xc + hx * sgnpow(Math.cos(a), 0.22), y, w * sgnpow(Math.sin(a), 0.22))); } return ring; };
  for (let i = 0; i <= NK; i++) gr.push(level(i / NK)); gr.push(level(1, 0.03, 0.035)); gr.push(level(1, 0.1, 0.055));
  const gt = (() => { const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const x = c.getContext('2d'); x.fillStyle = roofCol; x.fillRect(0, 0, 2048, 512);
    const vTop = 512 * (1 - (NK / (NK + 2)) * 0.9), vBot = 512 * (1 - (NK / (NK + 2)) * 0.1);   // canvas y for the glass band (v runs bottom to top)
    const pane = (u0, u1, hole) => { const X0 = u0 * 2048, X1 = u1 * 2048; if (hole) { x.clearRect(X0, vTop, X1 - X0, vBot - vTop); return; }
      const g = x.createLinearGradient(0, vTop, 0, vBot); g.addColorStop(0, '#8fb0d6'); g.addColorStop(0.55, '#4a6288'); g.addColorStop(1, '#2c3a56'); x.fillStyle = g; x.beginPath(); x.roundRect(X0, vTop, X1 - X0, vBot - vTop, 14); x.fill();
      x.save(); x.clip(); x.fillStyle = 'rgba(255,255,255,.2)'; for (const o of [0.25, 0.42]) { const sx = X0 + (X1 - X0) * o; x.beginPath(); x.moveTo(sx, vTop); x.lineTo(sx + (X1 - X0) * 0.1, vTop); x.lineTo(sx - 40 + (X1 - X0) * 0.1, vBot); x.lineTo(sx - 40, vBot); x.fill(); }
      x.fillStyle = 'rgba(20,24,36,.55)'; x.beginPath(); x.ellipse((X0 + X1) / 2, vBot + 10, (X1 - X0) * 0.36, (vBot - vTop) * 0.5, 0, 0, 7); x.fill(); x.restore();   // seat-back shadow
      x.strokeStyle = '#1a1c24'; x.lineWidth = 7; x.beginPath(); x.roundRect(X0, vTop, X1 - X0, vBot - vTop, 14); x.stroke(); };
    const mg = 0.014, B = 0.262;   // u: 0 = front, 0.25 = +z side, 0.5 = rear, 0.75 = -z side (the driver's side)
    pane(0.875 + mg, 1); pane(0, 0.125 - mg); pane(0.125 + mg, B - 0.007); pane(B + 0.007, 0.375 - mg); pane(0.375 + mg, 0.625 - mg); pane(0.625 + mg, 1 - B - 0.007); pane(1 - B + 0.007, 0.875 - mg, openDriver);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  m(loft(THREE, gr, { capStart: false }), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.3, envMapIntensity: 0.6, alphaTest: 0.5, side: THREE.DoubleSide }));
  // interior seen through the open window
  const inner = new THREE.MeshStandardMaterial({ color: interior, roughness: 0.9 });
  m(new THREE.BoxGeometry(2.3, 0.04, 1.5), dark, -0.25, BELT - 0.32, 0); m(new THREE.BoxGeometry(0.5, 0.16, 1.4), inner, 0.05, 0.5, 0); for (const sz of [-1, 1]) { const sb = m(new THREE.CapsuleGeometry(0.07, 0.36, 6, 12), inner, -0.24, 0.84, sz * 0.38); sb.scale.set(1, 1, 3.6); sb.rotation.z = 0.12; }
  m(new THREE.BoxGeometry(0.24, 0.14, 1.34), dark, 0.66, BELT - 0.08, 0); const wheel = m(new THREE.TorusGeometry(0.16, 0.022, 10, 32), dark, 0.55, 1.02, -0.42); wheel.rotation.order = 'YZX'; wheel.rotation.y = Math.PI / 2; wheel.rotation.z = -0.4;
  // ---- trim: chrome bumpers, grille, lamps, plate, side stripe (three runs between the arches), door seams and handles
  for (const sx of [-1, 1]) { const b = m(new THREE.CapsuleGeometry(0.075, HW * 2 - 0.2, 6, 16).rotateX(Math.PI / 2), chrome, sx * (L / 2 + 0.0), 0.42, 0); b.scale.set(0.9, 1, 1);
    for (const sz of [-1, 1]) { const wrap = m(new THREE.CapsuleGeometry(0.07, 0.3, 6, 12).rotateZ(Math.PI / 2), chrome, sx * (L / 2 - 0.2), 0.42, sz * (HW - 0.03)); } }
  m(new THREE.BoxGeometry(0.04, 0.16, 1.0), dark, L / 2 - 0.005, 0.66, 0); for (let i = -4; i <= 4; i++) m(new THREE.BoxGeometry(0.05, 0.14, 0.02), chrome, L / 2 - 0.003, 0.66, i * 0.1).castShadow = false;
  for (const z of [-0.66, 0.66]) { m(new THREE.CapsuleGeometry(0.075, 0.14, 6, 14).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#fff8e2', emissive: '#fff2c8', emissiveIntensity: 0.2, roughness: 0.2 }), L / 2 - 0.045, 0.66, z);
    m(new THREE.BoxGeometry(0.05, 0.13, 0.4), new THREE.MeshStandardMaterial({ color: '#c8262a', emissive: '#801010', emissiveIntensity: 0.25, roughness: 0.35 }), -L / 2 + 0.01, 0.7, z); }
  m(new THREE.PlaneGeometry(0.5, 0.15).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: labelTex(THREE, plate, { bg: '#f4f1e6', fg: '#203a8a', border: '#203a8a' }) }), -L / 2 - 0.085, 0.42, 0);
  const stripeM = new THREE.MeshStandardMaterial({ color: stripe, roughness: 0.5 }), seamM = new THREE.MeshBasicMaterial({ color: '#15233a' });
  for (const sz of [-1, 1]) { const z = sz * (HW * 0.985);
    for (const [a, b] of [[-L / 2 + 0.25, -WX - AR - 0.02], [-WX + AR + 0.02, WX - AR - 0.02], [WX + AR + 0.02, L / 2 - 0.3]]) { const s = m(new THREE.BoxGeometry(b - a, 0.045, 0.012), stripeM, (a + b) / 2, 0.53, z); s.castShadow = false; }
    for (const x of [-0.3, 0.98, -1.05]) { const s = m(new THREE.BoxGeometry(0.012, 0.5, 0.008), seamM, x, 0.6, z); s.castShadow = false; }
    for (const x of [0.72, -0.5]) m(new THREE.BoxGeometry(0.14, 0.03, 0.03), chrome, x, 0.79, z).castShadow = false;
    m(new THREE.BoxGeometry(0.03, 0.03, 0.1), chrome, 0.9, BELT + 0.03, sz * (HW + 0.02)); const mir = m(new THREE.SphereGeometry(0.07, 14, 10), chrome, 0.9, BELT + 0.06, sz * (HW + 0.09)); mir.scale.set(0.4, 0.6, 0.8); }
  // ---- wheels: tyre, grey wall, white domed cover with a ring and dark hub
  const wheels = [];
  for (const x of [-WX, WX]) for (const z of [-1, 1]) { const g = new THREE.Group(); g.position.set(x, TR, z * (HW - 0.145)); root.add(g); wheels.push(g);
    const ty = new THREE.Mesh(new THREE.TorusGeometry(TR - 0.09, 0.09, 14, 40), new THREE.MeshStandardMaterial({ color: '#1b1b1f', roughness: 0.85 })); ty.scale.z = 1.35; ty.castShadow = ty.receiveShadow = true; g.add(ty);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(TR - 0.08, TR - 0.08, 0.2, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#55585f', roughness: 0.7 })); g.add(core);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(TR * 0.62, 40, 12, 0, Math.PI * 2, 0, 0.6).rotateX(z * Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f1f1ef', roughness: 0.3, envMapIntensity: 1.0 })); cap.scale.set(1, 1, 0.35); cap.position.z = z * 0.045; g.add(cap);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(TR * 0.13, TR * 0.13, 0.02, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#33353c', roughness: 0.5 })); hub.position.z = z * 0.118; g.add(hub);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(TR * 0.44, 0.005, 6, 48), new THREE.MeshBasicMaterial({ color: '#2a2a30' })); ring.position.z = z * 0.106; g.add(ring); }
  if (police) { m(new THREE.BoxGeometry(0.28, 0.07, 1.1), dark, -0.3, GT + 0.06, 0);
    for (const [z, c] of [[-0.33, '#2a5cff'], [0.33, '#ff2a2a']]) { const lm = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.6, roughness: 0.2 }); const l = m(new THREE.CapsuleGeometry(0.075, 0.3, 6, 12).rotateX(Math.PI / 2), lm, -0.3, GT + 0.14, z); l.userData.light = lm; }
    for (const sz of [-1, 1]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.22), new THREE.MeshStandardMaterial({ map: labelTex(THREE, 'POLICE', { bg: '#ffffff', fg: '#1d3f9a', border: null }), roughness: 0.4 })); t.position.set(0.3, 0.7, sz * (HW + 0.004)); if (sz < 0) t.rotation.y = Math.PI; root.add(t); } }
  return { root, wheels, paintM, L, W: HW * 2 };
}
