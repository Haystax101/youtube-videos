// Sets for dark story 007 "The Courthouse" in the sticky look: a small Iowa county seat (courthouse square at night),
// the courthouse hall inside, the state court office in Des Moines, the county jail and a courtroom.
// Every set is its own Group (only the active one is shown). Units: metres. Painted textures come with normal maps.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const LIGHTS = [];   // { light, set, kind } point/spot lights the page dims per lighting
export const GLOWS = [];    // emissive materials that switch on at night
export const BLINK = [];    // { mat, set, fn(t) } things that flash (alarm LED, light bars)

// ---------------- painted textures ----------------
function brickTex({ base = '#9a4a34', mortar = '#d8cbb4', seed = 1, rows = 16, cols = 6 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = mortar; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
    const bh = h / rows, bw = w / cols, g = 7;
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols + 1; i++) { const x0 = i * bw + (j % 2 ? bw / 2 : 0); const k = 0.82 + r() * 0.3;
      x.fillStyle = shade(base, k, (r() - 0.5) * 10); x.fillRect(x0 + g / 2, j * bh + g / 2, bw - g, bh - g);
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(x0 + g / 2, j * bh + g / 2, bw - g, 5);
      x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(x0 + g / 2, j * bh + bh - g / 2 - 6, bw - g, 6);
      hx.fillStyle = `rgb(${190 + r() * 30},0,0)`; hx.fillRect(x0 + g / 2, j * bh + g / 2, bw - g, bh - g); }
    K.blotch(x, w, h, r, 120, ['rgb(40,30,30)', 'rgb(255,240,220)'], 0.03, 0.07, 20, 90); }, { strength: 2.4 });
}
// rusticated sandstone blocks (Romanesque courthouse)
function ashlarTex({ base = '#c99a6a', seed = 2, rows = 6, cols = 3 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = shade(base, 0.55); x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
    const bh = h / rows, g = 10;
    for (let j = 0; j < rows; j++) { let x0 = (j % 2) * -w / cols / 2; while (x0 < w) { const bw = w / cols * (0.75 + r() * 0.5);
        const k = 0.88 + r() * 0.22; const X = x0 + g / 2, Y = j * bh + g / 2, BW = bw - g, BH = bh - g;
        x.fillStyle = shade(base, k); x.fillRect(X, Y, BW, BH);
        // rock-faced: light top-left bevel, dark bottom-right, chisel marks
        const gr = x.createLinearGradient(X, Y, X + BW * 0.3, Y + BH); gr.addColorStop(0, 'rgba(255,245,225,.22)'); gr.addColorStop(1, 'rgba(0,0,0,.0)'); x.fillStyle = gr; x.fillRect(X, Y, BW, BH);
        x.fillStyle = 'rgba(40,20,10,.16)'; x.fillRect(X, Y + BH - 10, BW, 10); x.fillRect(X + BW - 10, Y, 10, BH);
        for (let q = 0; q < 14; q++) { x.strokeStyle = `rgba(60,35,20,${0.05 + r() * 0.08})`; x.lineWidth = 2; const px = X + r() * BW, py = Y + r() * BH; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 6 + r() * 14, py + (r() - 0.5) * 6); x.stroke(); }
        const hg = hx.createRadialGradient(X + BW / 2, Y + BH / 2, 4, X + BW / 2, Y + BH / 2, Math.max(BW, BH) * 0.6); hg.addColorStop(0, 'rgb(240,0,0)'); hg.addColorStop(1, 'rgb(150,0,0)'); hx.fillStyle = hg; hx.fillRect(X, Y, BW, BH);
        x0 += bw; } }
    K.blotch(x, w, h, r, 90, ['rgb(60,40,30)', 'rgb(255,240,220)'], 0.03, 0.07, 30, 120); }, { strength: 2.8 });
}
function tileTex({ a = '#ece0c8', b = '#8a3a2a', n = 8, seed = 3 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed), s = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = shade((i + j) % 2 ? a : b, 0.92 + r() * 0.12); x.fillRect(i * s, j * s, s, s);
      // marble veins
      x.strokeStyle = (i + j) % 2 ? 'rgba(120,110,100,.18)' : 'rgba(255,255,255,.08)'; x.lineWidth = 2; x.beginPath(); let px = i * s + r() * s, py = j * s; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * s * 0.4; py += s / 6; x.lineTo(px, py); } x.stroke();
      hx.fillStyle = '#d0d0d0'; hx.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
    x.strokeStyle = 'rgba(40,30,30,.5)'; x.lineWidth = 4; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, h); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); } }, { strength: 1.2 });
}
function blockTex({ base = '#b8c8b4', seed = 4 } = {}) {   // painted cinder block (jail)
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = shade(base, 0.8); x.fillRect(0, 0, w, h); hx.fillStyle = '#505050'; hx.fillRect(0, 0, w, h);
    const rows = 8, bh = h / rows, bw = w / 2; for (let j = 0; j < rows; j++) for (let i = -1; i < 3; i++) { const x0 = i * bw + (j % 2 ? bw / 2 : 0);
      x.fillStyle = shade(base, 0.95 + r() * 0.08); x.fillRect(x0 + 5, j * bh + 5, bw - 10, bh - 10); hx.fillStyle = '#c0c0c0'; hx.fillRect(x0 + 5, j * bh + 5, bw - 10, bh - 10);
      for (let q = 0; q < 30; q++) { x.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.05})`; x.beginPath(); x.arc(x0 + 5 + r() * (bw - 10), j * bh + 5 + r() * (bh - 10), 1 + r() * 3, 0, 7); x.fill(); } }
    K.blotch(x, w, h, r, 60, ['rgb(60,60,60)', 'rgb(255,255,255)'], 0.03, 0.06, 30, 120); }, { strength: 1.6 });
}
function asphaltTex({ seed = 5 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = '#3c3e44'; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 260, ['rgb(20,20,24)', 'rgb(110,110,118)'], 0.04, 0.1, 20, 120);
    for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(15,15,18,.5)'; x.lineWidth = 3; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 80; py += (r() - 0.5) * 80; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < 4000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.4)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.0 });
}
function slabTex({ base = '#bdb6aa', seed = 6, n = 4 } = {}) {   // sidewalk slabs
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), s = w / n; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = shade(base, 0.9 + r() * 0.12); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
    K.blotch(x, w, h, r, 80, ['rgb(80,80,80)', 'rgb(255,255,255)'], 0.04, 0.08, 10, 50);
    x.strokeStyle = 'rgba(60,55,50,.6)'; hx.strokeStyle = '#202020'; x.lineWidth = hx.lineWidth = 5; for (let i = 0; i <= n; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } }, { strength: 1.4 });
}
function grassTex({ base = '#5f9a3c', seed = 7 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 160, ['rgb(40,90,30)', 'rgb(160,200,90)'], 0.06, 0.12, 30, 140);
    for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h, l = 6 + r() * 10, a = -Math.PI / 2 + (r() - 0.5) * 0.8; const lt = r() < 0.5;
      x.strokeStyle = lt ? `rgba(190,230,120,${0.15 + r() * 0.2})` : `rgba(20,60,20,${0.12 + r() * 0.15})`; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
      hx.strokeStyle = lt ? 'rgba(230,0,0,.3)' : 'rgba(30,0,0,.3)'; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); hx.stroke(); } }, { strength: 1.4 });
}
function plasterTex({ base = '#e8dcc2', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(120,100,80)', 'rgb(255,255,250)'], 0.006, 0.012, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.15)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.8 });
}
function roofTex({ base = '#a8432e', seed = 9 } = {}) {   // clay tile rows
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = shade(base, 0.6); x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
    const rows = 14, cols = 12, th = h / rows, tw = w / cols; for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const x0 = i * tw + (j % 2 ? tw / 2 : 0), y0 = j * th;
      const g = x.createLinearGradient(x0, 0, x0 + tw, 0); const c = shade(base, 0.85 + r() * 0.3); g.addColorStop(0, shade(base, 0.7)); g.addColorStop(0.45, c); g.addColorStop(1, shade(base, 0.62)); x.fillStyle = g;
      x.beginPath(); x.moveTo(x0 + 2, y0); x.lineTo(x0 + tw - 2, y0); x.lineTo(x0 + tw - 2, y0 + th - 4); x.quadraticCurveTo(x0 + tw / 2, y0 + th + 4, x0 + 2, y0 + th - 4); x.closePath(); x.fill();
      const hg = hx.createLinearGradient(x0, 0, x0 + tw, 0); hg.addColorStop(0, 'rgb(90,0,0)'); hg.addColorStop(0.5, 'rgb(240,0,0)'); hg.addColorStop(1, 'rgb(90,0,0)'); hx.fillStyle = hg; hx.fillRect(x0 + 2, y0, tw - 4, th - 3); } }, { strength: 2.4 });
}
function woodPanelTex({ base = '#7a4a2a', seed = 10 } = {}) {   // raised-panel wainscot / bench fronts
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? '40,20,10' : '255,220,180'},${0.05 + r() * 0.07})`; x.lineWidth = 1 + r() * 2; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 20, w * 0.6, y + (r() - 0.5) * 20, w, y + (r() - 0.5) * 10); x.stroke(); }
    const m = 40; for (const [X, Y, Wd, Ht] of [[m, m, w / 2 - 1.5 * m, h - 2 * m], [w / 2 + m / 2, m, w / 2 - 1.5 * m, h - 2 * m]]) {
      x.strokeStyle = 'rgba(30,15,5,.55)'; x.lineWidth = 6; x.strokeRect(X, Y, Wd, Ht); x.strokeStyle = 'rgba(255,220,170,.25)'; x.lineWidth = 3; x.strokeRect(X + 8, Y + 8, Wd - 16, Ht - 16);
      hx.fillStyle = '#a0a0a0'; hx.fillRect(X, Y, Wd, Ht); hx.fillStyle = '#c8c8c8'; hx.fillRect(X + 14, Y + 14, Wd - 28, Ht - 28); } }, { strength: 2.0 });
}

// ---------------- helpers ----------------
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...o });
const texM = (T, o = {}) => std('#ffffff', { ...T, normalScale: new THREE.Vector2(0.9, 0.9), ...o });
function rep(T, rx, ry) { const c = { map: T.map.clone(), normalMap: T.normalMap && T.normalMap.clone() }; for (const t of [c.map, c.normalMap]) if (t) { t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return c; }
export function add(m, x = 0, y = 0, z = 0, p) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
export const box = (w, h, d, mat, x, y, z, p, r = 0.02) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat), x, y, z, p);
export const cyl = (r1, r2, h, mat, x, y, z, p, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat), x, y, z, p);
// a box whose texture repeats by its size (metres per tile)
function tbox(w, h, d, T, tile, x, y, z, p, o = {}) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + x) / tile, (pz + z) / tile); else if (nx > 0.5) uv.setXY(i, (pz + z) / tile, (py + y) / tile); else uv.setXY(i, (px + x) / tile, (py + y) / tile); }
  return add(new THREE.Mesh(g, texM(T, o)), x, y, z, p); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function sign(text, { w = 2, h = 0.5, bg = '#1e3a5a', fg = '#f4e8c8', font = 'Poppins', weight = 800, px = 0.6, border = '#e0b84a' } = {}) {
  const T = canvasTex(1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); if (border) { x.strokeStyle = border; x.lineWidth = H * 0.06; x.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12); }
    x.fillStyle = fg; x.font = `${weight} ${Math.round(H * px)}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H * 0.54); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { map: T, roughness: 0.6 })); }
const ink = (g, w = 0.012) => { addInk(THREE, g, w); return g; };
const glowMat = (c, k = 1) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 }); m.userData.glowK = k; GLOWS.push(m); return m; };
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }

// ---------------- reusable props ----------------
// deciduous tree: trunk + branching + a cluster of chunky leaf balls (toon, soft 3-step), inked
const leafG = {};
function tree(p, x, z, s = 1, seed = 1, col = '#4f8a34') { const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  const bark = std('#5a4232', { roughness: 0.95 });
  const tr = cyl(0.22, 0.34, 4.2, bark, 0, 2.1, 0, g, 10);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(); const b = cyl(0.07, 0.13, 2.2, bark, Math.cos(a) * 0.5, 4.4, Math.sin(a) * 0.5, g, 7); b.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
  const key = col; if (!leafG[key]) { const d = new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255]); const gt = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); gt.needsUpdate = true;
    leafG[key] = new THREE.MeshToonMaterial({ color: col, gradientMap: gt, emissive: new THREE.Color(col).multiplyScalar(0.12) }); }
  for (let i = 0; i < 13; i++) { const a = r() * Math.PI * 2, rr = r() * 1.9, y = 5.0 + r() * 2.6 - rr * 0.35; const sz = 1.1 + r() * 0.8;
    const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(sz, 1), leafG[key]), Math.cos(a) * rr, y, Math.sin(a) * rr, g); m.scale.y = 0.85; m.rotation.set(r(), r(), r()); }
  ink(g, 0.03); return g; }
function lamppost(set, p, x, z, h = 4.2, light = true) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const iron = std('#1e2226', { roughness: 0.45, metalness: 0.5 });
  cyl(0.16, 0.2, 0.5, iron, 0, 0.25, 0, g, 12); cyl(0.06, 0.08, h, iron, 0, h / 2, 0, g, 10); cyl(0.12, 0.12, 0.08, iron, 0, h, 0, g, 12);
  const globe = add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 12), glowMat('#ffe6b0', 1.6)), 0, h + 0.3, 0, g); globe.castShadow = false;
  cyl(0.05, 0.12, 0.12, iron, 0, h + 0.6, 0, g, 10);
  if (light) pointLight(set, '#ffcf8a', 6, 16, 0, h + 0.2, 0, g); ink(g, 0.01); return g; }
export function car(o = {}) {   // stylised sedan/SUV: extruded side profile, glasshouse, wheels, lights, optional sheriff livery + light bar
  const g = new THREE.Group(), L = o.L || 4.9, Wd = o.W || 1.9, body = o.color || '#f2f2ee', suv = !!o.suv;
  const prof = new THREE.Shape(); const hgt = suv ? 1.1 : 0.85, roof = suv ? 1.85 : 1.45;
  prof.moveTo(-L / 2, 0.3); prof.lineTo(-L / 2, hgt); prof.quadraticCurveTo(-L / 2 + 0.1, hgt + 0.08, -L / 2 + 0.4, hgt + 0.08); prof.lineTo(L / 2 - 0.5, hgt); prof.quadraticCurveTo(L / 2, hgt - 0.05, L / 2, hgt - 0.3); prof.lineTo(L / 2, 0.3); prof.closePath();
  const ext = (sh, w) => new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 12 }).translate(0, 0, -w / 2);
  const paintM = std(body, { roughness: 0.32, metalness: 0.2, envMapIntensity: 1.0 }); const dark = std('#1a1c22', { roughness: 0.5 });
  add(new THREE.Mesh(ext(prof, Wd - 0.16), paintM), 0, 0, 0, g);
  // cabin (glasshouse): trapezoid
  const cb = new THREE.Shape(); const c0 = suv ? -L / 2 + 0.35 : -L / 2 + 1.0, c1 = suv ? L / 2 - 1.55 : L / 2 - 1.6;
  cb.moveTo(c0, hgt); cb.lineTo(c0 + (suv ? 0.05 : 0.45), roof); cb.lineTo(c1 - 0.55, roof); cb.lineTo(c1, hgt); cb.closePath();
  const cab = add(new THREE.Mesh(ext(cb, Wd - 0.36), std(o.roofC || body, { roughness: 0.32, metalness: 0.2 })), 0, 0, 0, g);
  // windows: dark glass inset on the sides, windscreen front/back
  const glass = std('#22324a', { roughness: 0.08, metalness: 0.6, envMapIntensity: 1.4 });
  const wsh = new THREE.Shape(); wsh.moveTo(c0 + 0.12, hgt + 0.08); wsh.lineTo(c0 + (suv ? 0.15 : 0.52), roof - 0.09); wsh.lineTo(c1 - 0.6, roof - 0.09); wsh.lineTo(c1 - 0.12, hgt + 0.08); wsh.closePath();
  for (const s of [-1, 1]) { const m = add(new THREE.Mesh(new THREE.ShapeGeometry(wsh), glass), 0, 0, s * (Wd / 2 - 0.09) + s * 0.02, g); if (s < 0) m.rotation.y = Math.PI, m.scale.x = -1;
    // B pillar
    box(0.08, roof - hgt - 0.1, 0.02, std(o.roofC || body, { roughness: 0.3 }), (c0 + c1) / 2 - 0.2, (roof + hgt) / 2, s * (Wd / 2 - 0.06), g, 0); }
  const ws = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.6, 0.62), glass), c1 - 0.3, (hgt + roof) / 2, 0, g); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-0.75);
  const bw = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.6, 0.6), glass), c0 + (suv ? 0.02 : 0.25), (hgt + roof) / 2, 0, g); bw.rotation.set(0, -Math.PI / 2, 0); bw.rotateX(suv ? -0.05 : -0.7);
  // wheels with rims and arches
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wx = sx * (L / 2 - 0.85), wz = sz * (Wd / 2 - 0.12);
    const tyre = cyl(0.36, 0.36, 0.26, std('#18181c', { roughness: 0.85 }), wx, 0.36, wz, g, 24); tyre.rotation.x = Math.PI / 2;
    const rim = cyl(0.22, 0.22, 0.27, std('#b8bcc4', { roughness: 0.3, metalness: 0.8 }), wx, 0.36, wz, g, 18); rim.rotation.x = Math.PI / 2;
    const hub = cyl(0.07, 0.07, 0.29, dark, wx, 0.36, wz, g, 10); hub.rotation.x = Math.PI / 2; }
  // bumpers, grille, lights
  box(0.14, 0.24, Wd - 0.1, dark, L / 2 + 0.06, 0.42, 0, g, 0.05); box(0.14, 0.24, Wd - 0.1, dark, -L / 2 - 0.06, 0.42, 0, g, 0.05);
  box(0.06, 0.22, Wd * 0.5, std('#2a2c32', { roughness: 0.4, metalness: 0.5 }), L / 2 + 0.06, hgt - 0.2, 0, g, 0.02);
  const head = glowMat('#fff4d8', 2.2); const tail = glowMat('#ff3020', 1.4);
  for (const s of [-1, 1]) { box(0.06, 0.14, 0.34, head, L / 2 + 0.07, hgt - 0.18, s * (Wd / 2 - 0.3), g, 0.02).castShadow = false; box(0.06, 0.16, 0.3, tail, -L / 2 - 0.07, hgt - 0.16, s * (Wd / 2 - 0.28), g, 0.02).castShadow = false;
    // mirrors and door handles
    box(0.14, 0.12, 0.16, std(o.roofC || body, { roughness: 0.3 }), c1 - 0.15, hgt + 0.12, s * (Wd / 2 + 0.02), g, 0.03);
    for (const dx of [-0.2, 0.75]) box(0.18, 0.04, 0.03, dark, (c0 + c1) / 2 + dx - 0.4, hgt - 0.12, s * (Wd / 2 - 0.02), g, 0.01); }
  // door seams
  const seam = std('#20222a', { roughness: 0.6 }); for (const s of [-1, 1]) for (const dx of [c0 + 0.1, (c0 + c1) / 2 - 0.2, c1 - 0.05]) box(0.015, hgt - 0.38, 0.01, seam, dx, (hgt + 0.36) / 2, s * (Wd / 2 - 0.0), g, 0);
  g.userData.beams = [];
  if (o.sheriff) {   // brown and gold county livery, star on the doors, push bar, light bar
    const liv = canvasTex(1024, 256, (x, W, H) => { x.fillStyle = '#00000000'; x.clearRect(0, 0, W, H); x.fillStyle = '#c89a3a'; x.fillRect(0, H * 0.32, W, H * 0.12);
      x.fillStyle = '#5a3a22'; x.font = `800 ${H * 0.3}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SHERIFF', W * 0.5, H * 0.7);
      x.fillStyle = '#d8a640'; x.beginPath(); const cx = W * 0.5, cy = H * 0.16; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 12 : 30; x.lineTo(cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr); } x.fill(); });
    const lm = new THREE.MeshStandardMaterial({ map: liv, transparent: true, roughness: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const s of [-1, 1]) { const d = add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), lm), 0.1, hgt - 0.3, s * (Wd / 2 + 0.085), g); if (s < 0) d.rotation.y = Math.PI; d.castShadow = false; }
    const bar = new THREE.Group(); bar.position.set((c0 + c1) / 2 - 0.15, roof + 0.08, 0); g.add(bar);
    box(0.32, 0.1, Wd - 0.5, std('#1a1a1e', { roughness: 0.4 }), 0, 0, 0, bar, 0.04);
    const red = new THREE.MeshStandardMaterial({ color: '#ff2020', emissive: '#ff1010', emissiveIntensity: 0, roughness: 0.2 }), blue = new THREE.MeshStandardMaterial({ color: '#2a5aff', emissive: '#1a4aff', emissiveIntensity: 0, roughness: 0.2 });
    const lr = box(0.3, 0.12, (Wd - 0.6) / 2 - 0.04, red, 0, 0.07, (Wd - 0.6) / 4 + 0.02, bar, 0.03), lb = box(0.3, 0.12, (Wd - 0.6) / 2 - 0.04, blue, 0, 0.07, -(Wd - 0.6) / 4 - 0.02, bar, 0.03); lr.castShadow = lb.castShadow = false;
    const pr = new THREE.PointLight('#ff2a2a', 0, 30, 1.2), pb = new THREE.PointLight('#3a6aff', 0, 30, 1.2); pr.position.set(0, 0.4, 0.6); pb.position.set(0, 0.4, -0.6); bar.add(pr, pb);
    g.userData.bar = { red, blue, pr, pb, ph: o.ph || 0 };
    // push bar
    const pbm = std('#18181c', { roughness: 0.5 }); for (const s of [-1, 1]) box(0.08, 0.5, 0.08, pbm, L / 2 + 0.25, 0.65, s * 0.45, g, 0.02); box(0.08, 0.08, 1.1, pbm, L / 2 + 0.25, 0.88, 0, g, 0.02);
  }
  ink(g, 0.012); g.traverse(m => { if (m.isMesh && m.userData.ink) m.castShadow = false; });
  return g; }
// flash a sheriff car's light bar (k = 0 off .. 1 on)
export function flash(c, t, k = 1) { const b = c.userData.bar; if (!b) return; const p = (t * 1.3 + b.ph) % 1, hump = Math.sin(((p * 2) % 1) * Math.PI) ** 2; const r = p < 0.5 ? hump : 0, bl = p >= 0.5 ? hump : 0;   // smooth alternating pulses, no frame strobe
  b.red.emissiveIntensity = 4 * r * k + 0.15; b.blue.emissiveIntensity = 5 * bl * k + 0.15; b.pr.intensity = 14 * r * k; b.pb.intensity = 18 * bl * k; }
function bench(p, x, z, ry = 0, wood = '#8a5a34') { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const w = std(wood, { roughness: 0.7 }), iron = std('#24282c', { roughness: 0.5, metalness: 0.4 });
  for (let i = 0; i < 3; i++) box(1.8, 0.05, 0.12, w, 0, 0.45, -0.15 + i * 0.15, g, 0.015); for (let i = 0; i < 2; i++) box(1.8, 0.1, 0.04, w, 0, 0.62 + i * 0.16, -0.28, g, 0.015);
  for (const s of [-1, 1]) { box(0.06, 0.45, 0.5, iron, s * 0.8, 0.22, -0.05, g, 0.01); box(0.06, 0.5, 0.06, iron, s * 0.8, 0.7, -0.3, g, 0.01); } ink(g, 0.008); return g; }
function flagpole(p, x, z, h = 10, flag) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); cyl(0.06, 0.09, h, std('#d8dce0', { roughness: 0.3, metalness: 0.7 }), 0, h / 2, 0, g, 12);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), std('#e0b84a', { metalness: 0.8, roughness: 0.3 })), 0, h + 0.1, 0, g);
  const f = add(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3, 16, 4), std('#ffffff', { map: flag, side: THREE.DoubleSide, roughness: 0.9 })), 1.25, h - 0.8, 0, g); g.userData.flag = f; return g; }
export const usFlag = () => canvasTex(512, 280, (x, W, H) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f4f0e8' : '#c4282a'; x.fillRect(0, i * H / 13, W, H / 13 + 1); } x.fillStyle = '#23356e'; x.fillRect(0, 0, W * 0.42, H * 7 / 13);
  x.fillStyle = '#f4f0e8'; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { x.beginPath(); x.arc(14 + i * 34 + (j % 2 ? 17 : 0), 10 + j * 15.5, 3.2, 0, 7); x.fill(); } });
export const iowaFlag = () => canvasTex(512, 280, (x, W, H) => { x.fillStyle = '#20408e'; x.fillRect(0, 0, W / 3, H); x.fillStyle = '#f4f0e8'; x.fillRect(W / 3, 0, W / 3, H); x.fillStyle = '#c4282a'; x.fillRect(2 * W / 3, 0, W / 3, H);
  x.fillStyle = '#3a6ab0'; x.beginPath(); x.ellipse(W / 2, H * 0.42, 50, 28, 0, 0, 7); x.fill(); x.fillStyle = '#c4282a'; x.font = '800 26px Poppins'; x.textAlign = 'center'; x.fillText('IOWA', W / 2, H * 0.75); });
function standFlag(p, x, z, tex, h = 2.4) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); cyl(0.2, 0.25, 0.1, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 0, 0.05, 0, g); cyl(0.025, 0.025, h, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 0, h / 2, 0, g, 8);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), std('#e0b84a', { metalness: 0.8, roughness: 0.3 })), 0, h + 0.05, 0, g);
  // draped flag: a wavy vertical sheet hanging from the pole
  const fg = new THREE.PlaneGeometry(0.9, 1.3, 12, 8); const pp = fg.attributes.position; for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) + 0.45, v = pp.getY(i); pp.setZ(i, Math.sin(u * 9) * 0.06 * u); pp.setX(i, pp.getX(i) * (0.55 + 0.45 * (v + 0.65) / 1.3)); } fg.computeVertexNormals();
  add(new THREE.Mesh(fg, std('#ffffff', { map: tex, side: THREE.DoubleSide, roughness: 0.9 })), 0.3, h - 0.75, 0, g).rotation.z = -0.08; return g; }
function frameArt(p, x, y, z, ry, w, h, draw) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); box(w + 0.12, h + 0.12, 0.05, std('#c8a050', { roughness: 0.4, metalness: 0.5 }), 0, 0, 0, g, 0.015);
  add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { map: canvasTex(256, Math.round(256 * h / w), draw), roughness: 0.6 })), 0, 0, 0.03, g); return g; }
const portrait = (bg, coat) => (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.4, W); g.addColorStop(0, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = coat; x.beginPath(); x.ellipse(W / 2, H * 1.02, W * 0.42, H * 0.38, 0, 0, 7); x.fill(); x.fillStyle = '#f4efe6'; x.beginPath(); x.ellipse(W / 2, H * 0.42, W * 0.22, H * 0.2, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 4; x.stroke();
  x.fillStyle = '#1a1316'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(W / 2 + s * W * 0.07, H * 0.42, 4, 7, 0, 0, 7); x.fill(); } x.fillStyle = '#d8d0c0'; x.beginPath(); x.ellipse(W / 2, H * 0.28, W * 0.24, H * 0.07, 0, 0, 7); x.fill(); };
function books(p, x, y, z, ry, w, seed) { const r = rng(seed), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); let u = -w / 2; const cols = ['#8a2a22', '#2a4a7a', '#3a6a3a', '#c89a3a', '#5a3a5a', '#e8dcc0', '#2a2a30'];
  while (u < w / 2 - 0.05) { const bw = 0.04 + r() * 0.05, bh = 0.24 + r() * 0.12; const b = box(bw, bh, 0.22, std(cols[Math.floor(r() * cols.length)], { roughness: 0.7 }), u + bw / 2, bh / 2, 0, g, 0.006); if (r() < 0.1) b.rotation.z = 0.15; u += bw + 0.004; } return g; }
function chair(p, x, z, ry, col = '#2a2a30', office = true) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const m = std(col, { roughness: 0.6 }), mt = std('#5a5e66', { metalness: 0.6, roughness: 0.35 });
  box(0.5, 0.1, 0.5, m, 0, 0.48, 0, g, 0.04); box(0.48, 0.55, 0.08, m, 0, 0.82, -0.23, g, 0.04);
  if (office) { cyl(0.03, 0.03, 0.4, mt, 0, 0.25, 0, g, 8); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = box(0.3, 0.03, 0.04, mt, Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15, g, 0.01); l.rotation.y = -a; } }
  else for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.05, 0.46, 0.05, m, sx * 0.21, 0.23, sz * 0.21, g, 0.01); ink(g, 0.006); return g; }

// ---------------- 1. THE TOWN SQUARE (Adel, Iowa): courthouse, lawn, street, shops ----------------
export function buildTown(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g);
  const T = { stone: ashlarTex({ base: '#d0a070' }), stoneD: ashlarTex({ base: '#a87a52', seed: 12, rows: 3, cols: 2 }), roof: roofTex({ base: '#b0442c' }), grass: grassTex(), asph: asphaltTex(), slab: slabTex() };
  const trim = std('#e8d6b4', { roughness: 0.7 }), trimD = std('#8a6a4a', { roughness: 0.7 });
  // ground: lawn block, sidewalks round it, streets, far blocks
  tbox(60, 0.2, 52, T.grass, 3, 0, -0.1, -8, g, { roughness: 0.95 });
  for (const [x, z, w, d] of [[0, 19, 64, 4], [0, -35, 64, 4], [-31, -8, 4, 52], [31, -8, 4, 52]]) tbox(w, 0.3, d, T.slab, 2, x, 0.0, z, g, { roughness: 0.85 });
  tbox(200, 0.1, 12, T.asph, 6, 0, -0.04, 27, g, { roughness: 0.9 }); tbox(12, 0.1, 160, T.asph, 6, -39, -0.04, -8, g, { roughness: 0.9 }); tbox(12, 0.1, 160, T.asph, 6, 39, -0.04, -8, g, { roughness: 0.9 });
  const yl = std('#e8c040', { roughness: 0.6 }); for (let x = -90; x < 90; x += 4) box(2, 0.02, 0.14, yl, x, 0.02, 27, g, 0);
  for (let x = -6; x <= 6; x += 1.1) box(0.6, 0.02, 2.8, std('#e8e6e0', { roughness: 0.6 }), x, 0.02, 22.3, g, 0);   // crosswalk
  tbox(200, 0.3, 4, T.slab, 2, 0, 0.0, 35, g, { roughness: 0.85 });
  tbox(400, 0.1, 400, T.grass, 8, 0, -0.12, 0, g, { roughness: 0.95, color: '#7a9a5a' });
  // front walk from the street to the steps, with a low wall and two lamp posts
  tbox(4.5, 0.12, 12, T.slab, 2, 0, 0.02, 11.5, g, { roughness: 0.85 });
  // ---- the courthouse: two storeys of rusticated sandstone on a high base, hipped red tile roof, central clock tower
  const C = new THREE.Group(); C.position.set(0, 0, -6); g.add(C); g.userData.courthouse = C;
  const CW = 26, CD = 18, H1 = 1.6, H2 = 11.5;
  tbox(CW + 0.6, H1, CD + 0.6, T.stoneD, 3, 0, H1 / 2, 0, C);
  tbox(CW, H2 - H1, CD, T.stone, 3, 0, (H2 + H1) / 2, 0, C);
  box(CW + 0.8, 0.35, CD + 0.8, trim, 0, H1 + 0.1, 0, C, 0.04); box(CW + 1.2, 0.55, CD + 1.2, trim, 0, H2 + 0.1, 0, C, 0.06); box(CW + 0.8, 0.25, CD + 0.8, trimD, 0, H2 - 0.3, 0, C, 0.03);
  box(CW + 0.7, 0.28, CD + 0.7, trim, 0, 6.6, 0, C, 0.03);   // string course between floors
  // dentils under the cornice
  for (let x = -CW / 2; x <= CW / 2; x += 0.5) box(0.22, 0.22, 0.2, trim, x, H2 - 0.55, CD / 2 + 0.1, C, 0.02);
  // hipped roof (4-sided cone stretched) + a ridge
  const rg = new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4); const ruv = rg.attributes.uv; for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getX(i) * 6, ruv.getY(i) * 4);
  const roof = add(new THREE.Mesh(rg, texM(T.roof, { roughness: 0.7 })), 0, H2 + 0.35 + 3.2, 0, C); roof.scale.set((CW + 1.6) / Math.SQRT2, 6.4, (CD + 1.6) / Math.SQRT2);
  // windows: arched, deep reveals, stone voussoirs; lower floor square-headed
  const glass = std('#1c2a3c', { roughness: 0.15, metalness: 0.4, envMapIntensity: 1.2 }), lit = glowMat('#ffcf7a', 1.2), frameM = std('#f2ece0', { roughness: 0.6 });
  const win = (x, y, z, ry, w, h, arch, isLit) => { const wg = new THREE.Group(); wg.position.set(x, y, z); wg.rotation.y = ry; C.add(wg);
    box(w, h, 0.3, std('#2a2420', { roughness: 0.9 }), 0, 0, -0.1, wg, 0);   // dark reveal
    const pane = add(new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.2), isLit ? lit : glass), 0, 0, 0.06, wg); pane.castShadow = false;
    box(0.08, h - 0.2, 0.06, frameM, 0, 0, 0.09, wg, 0.01); for (const yy of [-h / 4, h / 4]) box(w - 0.2, 0.06, 0.06, frameM, 0, yy, 0.09, wg, 0.01);
    for (const s of [-1, 1]) box(0.1, h, 0.1, frameM, s * (w / 2 - 0.05), 0, 0.1, wg, 0.01);
    box(w + 0.5, 0.18, 0.4, trim, 0, -h / 2 - 0.1, 0.18, wg, 0.03);   // sill
    if (arch) { const ag = new THREE.TorusGeometry(w / 2 + 0.2, 0.22, 6, 20, Math.PI); const a = add(new THREE.Mesh(ag, trim), 0, h / 2, 0.12, wg); a.scale.z = 0.9;
      const ap = add(new THREE.Mesh(new THREE.CircleGeometry(w / 2, 20, 0, Math.PI), isLit ? lit : glass), 0, h / 2, 0.05, wg); ap.castShadow = false; }
    else box(w + 0.5, 0.35, 0.3, trim, 0, h / 2 + 0.17, 0.12, wg, 0.03); };
  const r = rng(77); const lights = new Set(['f2,3', 'f1,-5', 's2,2']);
  for (let i = -5; i <= 5; i++) { if (Math.abs(i) <= 1) continue; const x = i * 2.25;
    win(x, 4.0, CD / 2 + 0.02, 0, 1.2, 2.2, false, lights.has(`f1,${i}`)); win(x, 8.4, CD / 2 + 0.02, 0, 1.2, 2.2, true, lights.has(`f2,${i}`));
    win(x, 4.0, -CD / 2 - 0.02, Math.PI, 1.2, 2.2, false, false); win(x, 8.4, -CD / 2 - 0.02, Math.PI, 1.2, 2.2, true, false); }
  for (let i = -3; i <= 3; i++) { const z = i * 2.3; for (const s of [-1, 1]) { win(s * (CW / 2 + 0.02), 4.0, z, s * Math.PI / 2, 1.2, 2.2, false, false); win(s * (CW / 2 + 0.02), 8.4, z, s * Math.PI / 2, 1.2, 2.2, true, lights.has(`s2,${i}`) && s > 0); } }
  // entrance pavilion: projects 2.5 m, a big round arch over the doors, a pediment with the county name
  const PV = new THREE.Group(); PV.position.set(0, 0, CD / 2); C.add(PV);
  tbox(7.2, H2 + 1.2, 2.6, T.stone, 3, 0, (H2 + 1.2) / 2, 1.2, PV); box(7.8, 0.5, 3.0, trim, 0, H2 + 1.25, 1.2, PV, 0.05);
  const ped = new THREE.Shape(); ped.moveTo(-3.9, 0); ped.lineTo(3.9, 0); ped.lineTo(0, 2.2); ped.closePath(); const pm = add(new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 2.8, bevelEnabled: false }), texM(T.roof)), 0, H2 + 1.5, -0.2, PV);
  const pedF = add(new THREE.Mesh(new THREE.ShapeGeometry(ped), trim), 0, H2 + 1.5, 2.62, PV); pedF.scale.set(0.96, 0.92, 1);
  const nameS = sign('DALLAS COUNTY COURT HOUSE', { w: 6.2, h: 0.55, bg: '#e8d6b4', fg: '#5a3a22', border: null, px: 0.55 }); add(nameS, 0, 6.95, 2.52, PV).castShadow = false;
  pointLight(set, '#ffd89a', 5, 9, 0, 3.4, 4.6, PV, 'lamp');   // warm light over the doors
  // great arch + recessed doorway
  const FL = 1.2; const arch = add(new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.42, 8, 28, Math.PI), trim), 0, 3.6 + FL, 2.45, PV); arch.scale.z = 1.2;
  box(4.0, 3.6, 0.5, std('#3a2a22', { roughness: 0.9 }), 0, 1.8 + FL, 2.35, PV, 0); add(new THREE.Mesh(new THREE.CircleGeometry(2.0, 24, 0, Math.PI), std('#3a2a22', { roughness: 0.9 })), 0, 3.6 + FL, 2.45, PV);
  // fanlight over the doors (glows at night: the hall lights)
  const fan = add(new THREE.Mesh(new THREE.CircleGeometry(1.4, 24, 0, Math.PI), glowMat('#ffd89a', 0.7)), 0, 3.65 + FL, 2.5, PV); fan.castShadow = false;
  for (let k = 1; k < 6; k++) { const sp = box(0.05, 1.4, 0.04, frameM, Math.cos(k / 6 * Math.PI) * 0.7, FL + 3.65 + Math.sin(k / 6 * Math.PI) * 0.7, 2.53, PV, 0); sp.rotation.z = k / 6 * Math.PI - Math.PI / 2; }
  // the double doors (left leaf opens), brass handles, panels
  const doorT = woodPanelTex({ base: '#6a3a22' }); const doorM = texM(doorT, { roughness: 0.55 });
  const DL = new THREE.Group(); DL.position.set(-1.3, FL, 2.55); PV.add(DL); box(1.3, 3.5, 0.12, doorM, 0.65, 1.75, 0, DL, 0.02); box(0.06, 0.3, 0.08, std('#d8a640', { metalness: 0.9, roughness: 0.25 }), 1.15, 1.6, 0.08, DL, 0.02);
  const DR = new THREE.Group(); DR.position.set(1.3, FL, 2.55); PV.add(DR); box(1.3, 3.5, 0.12, doorM, -0.65, 1.75, 0, DR, 0.02); box(0.06, 0.3, 0.08, std('#d8a640', { metalness: 0.9, roughness: 0.25 }), -1.15, 1.6, 0.08, DR, 0.02);
  // inside the door: a warm glow of the hall (seen when the door opens)
  const inside = add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.5), glowMat('#ffc070', 1.1)), 0, 1.75 + FL, 2.15, PV); inside.castShadow = false;
  g.userData.doorL = DL; g.userData.doorR = DR;
  // columns either side of the arch, carved capitals
  for (const s of [-1, 1]) { cyl(0.32, 0.36, 4.6, std('#c88a64', { roughness: 0.4, metalness: 0.1 }), s * 2.75, 2.3 + FL, 2.75, PV, 18); box(0.95, 0.4, 0.95, trim, s * 2.75, 4.8 + FL, 2.75, PV, 0.06); box(0.95, 0.3, 0.95, trim, s * 2.75, 0.15 + FL, 2.75, PV, 0.04); }
  // steps (granite) up to the door, cheek walls with lamp globes
  const stepM = std('#b8b2a8', { roughness: 0.8 });
  for (let i = 0; i < 6; i++) box(6.4, 0.2 * (i + 1), 0.42, stepM, 0, 0.1 * (i + 1), 5.6 - i * 0.42, PV, 0.02);
  box(6.4, FL, 1.0, stepM, 0, FL / 2, 2.95, PV, 0.02);   // landing in front of the doors
  for (const s of [-1, 1]) { tbox(0.8, 1.4, 3.0, T.stoneD, 3, s * 3.6, 0.7, 4.6, PV); lamppost(set, PV, s * 3.6, 5.6, 1.8, false).position.y = 1.4; }
  // ---- clock tower over the pavilion: square shaft, clock faces, belfry arches, pyramid roof, finial
  const TW = new THREE.Group(); TW.position.set(0, H2 + 1.4, CD / 2 - 1.5); C.add(TW);
  tbox(5.0, 7.5, 5.0, T.stone, 3, 0, 3.75, 0, TW); box(5.6, 0.45, 5.6, trim, 0, 7.6, 0, TW, 0.05); box(5.4, 0.3, 5.4, trim, 0, 0.1, 0, TW, 0.03);
  const clockT = canvasTex(512, 512, (x, W) => { x.fillStyle = '#f6f0de'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.lineWidth = 14; x.strokeStyle = '#2a2420'; x.stroke();
    x.fillStyle = '#2a2420'; x.font = '700 56px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    RN.forEach((n, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.save(); x.translate(256 + Math.cos(a) * 192, 256 + Math.sin(a) * 192); x.rotate(a + Math.PI / 2); x.font = '700 44px serif'; x.fillText(n, 0, 0); x.restore(); });
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; x.beginPath(); x.moveTo(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236); x.lineTo(256 + Math.cos(a) * (i % 5 ? 226 : 214), 256 + Math.sin(a) * (i % 5 ? 226 : 214)); x.lineWidth = i % 5 ? 3 : 7; x.stroke(); } });
  const clockM = new THREE.MeshStandardMaterial({ map: clockT, emissive: '#fff2d0', emissiveMap: clockT, emissiveIntensity: 0, roughness: 0.5 }); clockM.userData.glowK = 0.9; GLOWS.push(clockM);
  const hands = [];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const f = new THREE.Group(); f.position.set(Math.sin(a) * 2.53, 4.6, Math.cos(a) * 2.53); f.rotation.y = a; TW.add(f);
    add(new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), clockM), 0, 0, 0.02, f).castShadow = false; const ring = add(new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.12, 8, 40), trim), 0, 0, 0.04, f);
    const hm = std('#1e1a18', { roughness: 0.4, metalness: 0.4 }); const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = mh.position.z = 0.08; f.add(hh, mh);
    box(0.1, 0.8, 0.03, hm, 0, 0.38, 0, hh, 0.01); box(0.07, 1.25, 0.03, hm, 0, 0.6, 0, mh, 0.01); hands.push([hh, mh]); }
  g.userData.clock = (hrs) => hands.forEach(([hh, mh]) => { hh.rotation.z = -hrs / 12 * Math.PI * 2; mh.rotation.z = -(hrs % 1) * Math.PI * 2; });
  // belfry: open arches (dark) on each side, then the roof
  tbox(4.6, 3.0, 4.6, T.stone, 3, 0, 9.3, 0, TW);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; for (const dx of [-1, 1]) { const o = new THREE.Group(); o.position.set(Math.sin(a) * 2.31 + Math.cos(a) * dx * 1.0, 9.1, Math.cos(a) * 2.31 - Math.sin(a) * dx * 1.0); o.rotation.y = a; TW.add(o);
    box(1.1, 1.8, 0.1, std('#1a1418', { roughness: 1 }), 0, -0.1, 0, o, 0); add(new THREE.Mesh(new THREE.CircleGeometry(0.55, 16, 0, Math.PI), std('#1a1418', { roughness: 1 })), 0, 0.8, 0.01, o);
    const ar = add(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.1, 6, 16, Math.PI), trim), 0, 0.8, 0.05, o); } }
  box(5.2, 0.35, 5.2, trim, 0, 10.9, 0, TW, 0.04);
  const tr = add(new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4), texM(rep(T.roof, 1.5, 1.5), { roughness: 0.7 })), 0, 13.6, 0, TW); tr.scale.set(3.4 / 1, 5.2, 3.4);
  cyl(0.05, 0.12, 1.6, std('#d8a640', { metalness: 0.8, roughness: 0.3 }), 0, 16.9, 0, TW, 10); add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), std('#d8a640', { metalness: 0.8, roughness: 0.3 })), 0, 16.4, 0, TW);
  // corner turrets with little conical caps
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const tg = new THREE.Group(); tg.position.set(sx * (CW / 2), 0, sz * (CD / 2)); C.add(tg);
    const sh = cyl(1.05, 1.05, H2 + 1.2, texM(rep(T.stone, 1, 2)), 0, (H2 + 1.2) / 2, 0, tg, 24); box(2.5, 0.4, 2.5, trim, 0, H2 + 1.3, 0, tg, 0.06);
    const cap = add(new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.6, 24), texM(rep(T.roof, 2, 1))), 0, H2 + 3.3, 0, tg); cyl(0.03, 0.06, 1.0, std('#d8a640', { metalness: 0.8 }), 0, H2 + 5.5, 0, tg, 8); }
  ink(C, 0.03);
  // ---- lawn dressing: trees, benches, flag pole, memorial, hedges, lamp posts along the walk
  const TP = [[-18, 10, 1.2, 1], [-24, 0, 1.4, 2], [-22, -18, 1.3, 3], [18, 11, 1.25, 4], [24, -1, 1.35, 5], [22, -19, 1.3, 6], [-10, 14, 0.9, 7], [12, 15, 0.85, 8], [-27, 14, 1.1, 9], [27, 14, 1.15, 10]];
  g.userData.trees = TP.map(([x, z, s, sd]) => tree(g, x, z, s, sd, sd % 3 ? '#4f8a34' : '#5f9a3a'));
  g.userData.lampHeads = []; for (const s of [-1, 1]) { lamppost(set, g, s * 3.2, 11.5, 4.0); lamppost(set, g, s * 3.2, 16.5, 4.0); g.userData.lampHeads.push([s * 3.2, 4.3, 11.5], [s * 3.2, 4.3, 16.5]); }
  for (const s of [-1, 1]) for (const z of [13, 15]) bench(g, s * 4.8, z, -s * Math.PI / 2);
  const hedge = std('#3e7a2e', { roughness: 0.9 }); for (const s of [-1, 1]) { box(9, 0.9, 1.0, hedge, s * 9.5, 0.45, 4.5, g, 0.3); box(1.0, 0.9, 6, hedge, s * 14, 0.45, 7.5, g, 0.3); }
  const FP = flagpole(g, 7.5, 12, 11, usFlag()); g.userData.flags = [FP.userData.flag];
  // war memorial: granite block with a bronze plaque
  box(1.6, 1.2, 0.6, std('#7a7c84', { roughness: 0.6 }), -8, 0.6, 12, g, 0.04); box(1.1, 0.6, 0.04, std('#8a6a3a', { metalness: 0.7, roughness: 0.4 }), -8, 0.75, 12.31, g, 0.01);
  // ---- shops across the street (two-storey brick fronts with awnings and signs)
  const shopN = ['DINER', 'HARDWARE', 'PHARMACY', 'BANK', 'BOOKS', 'BAKERY', 'HOTEL', 'GROCERY', 'BARBER', 'LAW OFFICE'];
  const bricks = ['#9a4a34', '#b0603a', '#8a3a2c', '#c08a5a', '#a87050'];
  for (let i = 0; i < 10; i++) { const x = -44 + i * 9.8, w = 9.4, h = 8 + (i % 3) * 1.4; const sg = new THREE.Group(); sg.position.set(x, 0, 41); sg.rotation.y = Math.PI; g.add(sg);
    tbox(w, h, 8, brickTex({ base: bricks[i % 5], seed: 30 + i }), 3.2, 0, h / 2, 0, sg); box(w + 0.3, 0.5, 0.5, trim, 0, h - 0.1, 4.1, sg, 0.04); box(w + 0.2, 0.3, 0.3, trimD, 0, 3.7, 4.05, sg, 0.03);
    const shopLit = glowMat(i % 2 ? '#ffd08a' : '#ffe0b0', 1.0); const sw = add(new THREE.Mesh(new THREE.PlaneGeometry(w - 2.6, 2.4), i === 3 ? std('#24303e', { roughness: 0.2, metalness: 0.4 }) : shopLit), -0.6, 1.6, 4.03, sg); sw.castShadow = false;
    box(1.2, 2.6, 0.1, std('#4a2e22', { roughness: 0.6 }), w / 2 - 1.0, 1.3, 4.02, sg, 0.02);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(w - 1.4, 0.08, 1.4), std(['#2a6a4a', '#b8322a', '#2a4a8a', '#c89a3a', '#5a2a4a'][i % 5], { roughness: 0.8 })); add(aw, -0.4, 3.3, 4.6, sg).rotation.x = 0.28;
    const sn = sign(shopN[i], { w: w - 3, h: 0.7, bg: ['#1e3a2a', '#f2e8d0', '#1e2a4a', '#3a1e1a', '#f4ecd8'][i % 5], fg: ['#f4e2b0', '#8a2a22', '#f4e8c8', '#f2d27a', '#2a4a6a'][i % 5], px: 0.62, border: null }); add(sn, -0.4, 4.4, 4.06, sg).castShadow = false;
    for (let k = -1; k <= 1; k++) { const uw = add(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), (i + k) % 3 === 0 ? glowMat('#ffd89a', 0.8) : std('#22303c', { roughness: 0.2, metalness: 0.4 })), k * 2.8, 6.0, 4.03, sg); uw.castShadow = false; box(1.7, 0.2, 0.2, trim, k * 2.8, 4.95, 4.1, sg, 0.02); }
    ink(sg, 0.015); }
  // side streets: a few more blocks so wide shots never end in nothing
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -40 + i * 11; const sg = new THREE.Group(); sg.position.set(s * 52, 0, z); sg.rotation.y = -s * Math.PI / 2; g.add(sg); const h = 7 + (i % 3) * 1.5;
    tbox(10, h, 10, brickTex({ base: bricks[(i + 2) % 5], seed: 50 + i + (s > 0 ? 9 : 0) }), 3.2, 0, h / 2, 0, sg); box(10.3, 0.5, 0.5, trim, 0, h - 0.1, 5.1, sg, 0.04);
    for (let k = -1; k <= 1; k++) { const uw = add(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), (i + k + (s > 0)) % 3 === 0 ? glowMat('#ffd89a', 0.8) : std('#22303c', { roughness: 0.2, metalness: 0.4 })), k * 3, 5.2, 5.03, sg); uw.castShadow = false; }
    const sw = add(new THREE.Mesh(new THREE.PlaneGeometry(7, 2.2), i % 2 ? glowMat('#ffe0b0', 0.9) : std('#22303c', { roughness: 0.2, metalness: 0.4 })), 0, 1.5, 5.03, sg); sw.castShadow = false; ink(sg, 0.015); }
  // street lamps along the far side
  for (let x = -40; x <= 40; x += 16) lamppost(set, g, x, 34, 4.6, Math.abs(x) < 20);
  // parked cars along the far kerb
  const parked = [['#8a2a2a', 0], ['#2a4a7a', 1], ['#e8e2d0', 0], ['#3a6a4a', 1]]; parked.forEach(([c, suv], i) => { const k = car({ color: c, suv: !!suv }); k.position.set(-30 + i * 17, 0, 31.6); k.rotation.y = Math.PI; g.add(k); });
  return g; }

// ---------------- 2. THE HALL inside the courthouse (night) ----------------
export function buildHall(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const W = 6, Lh = 22, Ht = 4.6;
  const T = { tile: tileTex(), plaster: plasterTex(), wood: woodPanelTex() };
  tbox(W, 0.2, Lh, T.tile, 1.2, 0, -0.1, 0, g, { roughness: 0.3, envMapIntensity: 0.8 });
  for (const s of [-1, 1]) tbox(0.3, Ht, Lh, T.plaster, 2, s * (W / 2 + 0.15), Ht / 2, 0, g, { roughness: 0.9 });
  tbox(W + 0.6, 0.3, Lh, T.plaster, 2, 0, Ht + 0.15, 0, g); tbox(W, Ht, 0.3, T.plaster, 2, 0, Ht / 2, -Lh / 2 - 0.15, g);
  // coffered ceiling beams
  const beam = std('#e4d6ba', { roughness: 0.8 }); for (let z = -Lh / 2 + 1; z < Lh / 2; z += 2.2) box(W, 0.3, 0.35, beam, 0, Ht - 0.15, z, g, 0.03);
  // wainscot + chair rail + skirting on both walls
  const wM = texM(rep(T.wood, 10, 1), { roughness: 0.55 }); for (const s of [-1, 1]) { box(0.06, 1.2, Lh, wM, s * (W / 2 - 0.03), 0.6, 0, g, 0); box(0.1, 0.08, Lh, std('#5a3420', { roughness: 0.5 }), s * (W / 2 - 0.05), 1.22, 0, g, 0.01); }
  // doors with frosted glass and gold lettering
  const names = ['CLERK OF COURT', 'RECORDER', 'TREASURER', 'COURTROOM'];
  const doorT = woodPanelTex({ base: '#5a3420', seed: 22 }), doorM = texM(doorT, { roughness: 0.5 });
  names.forEach((n, i) => { const s = i % 2 ? 1 : -1, z = -6 + i * 3.4; const d = new THREE.Group(); d.position.set(s * (W / 2 - 0.02), 0, z); d.rotation.y = -s * Math.PI / 2; g.add(d);
    box(1.3, 2.5, 0.1, doorM, 0, 1.25, 0, d, 0.02); box(1.55, 0.18, 0.14, std('#4a2a18'), 0, 2.6, 0, d, 0.02); for (const k of [-1, 1]) box(0.14, 2.6, 0.14, std('#4a2a18'), k * 0.72, 1.3, 0, d, 0.02);
    const gl = canvasTex(256, 220, (x, Wc, Hc) => { x.fillStyle = '#d8dcd4'; x.fillRect(0, 0, Wc, Hc); x.fillStyle = '#c8a050'; x.font = `800 ${n.length > 10 ? 22 : 28}px Poppins`; x.textAlign = 'center'; x.fillText(n, Wc / 2, Hc * 0.45); });
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), std('#ffffff', { map: gl, roughness: 0.3, transparent: true, opacity: 0.92 })), 0, 1.75, 0.06, d).castShadow = false;
    box(0.05, 0.16, 0.08, std('#d8a640', { metalness: 0.9, roughness: 0.25 }), 0.5, 1.1, 0.08, d, 0.01); });
  // benches, portraits, radiators, a notice board, flags
  bench(g, -W / 2 + 0.45, 3.6, Math.PI / 2, '#6a4024'); bench(g, W / 2 - 0.45, -2.6, -Math.PI / 2, '#6a4024');
  frameArt(g, -W / 2 + 0.05, 2.5, -3.4, Math.PI / 2, 0.9, 1.15, portrait('#3a4a3a', '#1e1e24')); frameArt(g, W / 2 - 0.05, 2.5, 0.8, -Math.PI / 2, 0.9, 1.15, portrait('#4a3a2a', '#2a2a40'));
  frameArt(g, W / 2 - 0.05, 2.5, 7.0, -Math.PI / 2, 0.9, 1.15, portrait('#2a3a4a', '#3a2a22'));
  const rad = std('#c8c2b4', { roughness: 0.5, metalness: 0.3 }); for (const [x, z] of [[-W / 2 + 0.15, 0.6], [W / 2 - 0.15, 4.5]]) { const rg = new THREE.Group(); rg.position.set(x, 0, z); g.add(rg); for (let k = 0; k < 9; k++) box(0.14, 0.75, 0.07, rad, 0, 0.45, -0.5 + k * 0.12, rg, 0.03); }
  standFlag(g, -1.8, -9.6, usFlag()); standFlag(g, 1.8, -9.6, iowaFlag());
  // staircase at the far end: wooden treads, newel posts and a banister, rising to a landing
  const ST = new THREE.Group(); ST.position.set(0, 0, -7.5); g.add(ST); const tread = std('#7a4a2a', { roughness: 0.5 }), riser = std('#e8dcc0', { roughness: 0.8 });
  for (let i = 0; i < 12; i++) { box(2.6, 0.06, 0.32, tread, 0, 0.18 * (i + 1), -i * 0.28, ST, 0.01); box(2.6, 0.18, 0.04, riser, 0, 0.18 * i + 0.09, -i * 0.28 + 0.15, ST, 0); }
  box(2.6, 0.18 * 12, 3.4, std('#d8ccb0', { roughness: 0.9 }), 0, 0.9, -1.6, ST, 0.02);
  const ban = std('#4a2a18', { roughness: 0.4 }); for (const s of [-1, 1]) { box(0.16, 1.3, 0.16, ban, s * 1.4, 0.65, 0.3, ST, 0.03); add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), ban), s * 1.4, 1.36, 0.3, ST);
    const rail = box(0.08, 0.08, 3.6, ban, s * 1.4, 1.2 + 1.1, -1.4, ST, 0.02); rail.rotation.x = Math.atan2(0.18, 0.28); for (let i = 0; i < 12; i++) box(0.035, 0.95, 0.035, ban, s * 1.4, 0.18 * (i + 1) + 0.48, -i * 0.28, ST, 0.005); }
  // the front doors at the near end (inside view), transom window with night blue, the alarm keypad by the door
  const FD = new THREE.Group(); FD.position.set(0, 0, Lh / 2); g.add(FD); g.userData.front = FD;
  tbox(W, Ht, 0.3, T.plaster, 2, 0, Ht / 2, 0.15, FD);
  const dl = new THREE.Group(); dl.position.set(-1.25, 0, 0); FD.add(dl); box(1.25, 3.2, 0.12, doorM, 0.625, 1.6, 0, dl, 0.02); box(0.06, 0.3, 0.08, std('#d8a640', { metalness: 0.9, roughness: 0.25 }), 1.1, 1.5, -0.08, dl, 0.01);
  const dr = new THREE.Group(); dr.position.set(1.25, 0, 0); FD.add(dr); box(1.25, 3.2, 0.12, doorM, -0.625, 1.6, 0, dr, 0.02);
  g.userData.doorL = dl;
  const night = add(new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.2), glowMat('#3a5aa0', 0.5)), 0, 1.6, 0.12, FD); night.castShadow = false;   // the night outside (seen when the door opens)
  add(new THREE.Mesh(new THREE.CircleGeometry(1.2, 20, 0, Math.PI), glowMat('#24345e', 0.35)), 0, 3.25, -0.02, FD).rotation.y = Math.PI;
  for (let k = 0; k <= 6; k++) { const sp = box(0.05, 1.2, 0.04, std('#e8e0d0'), Math.cos(k / 6 * Math.PI) * 0.6, 3.25 + Math.sin(k / 6 * Math.PI) * 0.6, -0.05, FD, 0); sp.rotation.z = k / 6 * Math.PI - Math.PI / 2; }
  box(2.6, 0.12, 0.08, std('#e8e0d0'), 0, 3.25, -0.05, FD, 0.01);
  const kp = new THREE.Group(); kp.position.set(2.0, 1.45, -0.04); kp.rotation.y = Math.PI; FD.add(kp); box(0.22, 0.3, 0.05, std('#e8e6e0', { roughness: 0.5 }), 0, 0, 0, kp, 0.015);
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06), std('#3a5a3a', { emissive: '#4aff6a', emissiveIntensity: 0.4 })), 0, 0.08, 0.03, kp);
  for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 3; c++) box(0.035, 0.025, 0.02, std('#b8b4ac'), -0.045 + c * 0.045, 0.0 - r2 * 0.035, 0.03, kp, 0.005);
  const led = new THREE.MeshStandardMaterial({ color: '#ff2a1a', emissive: '#ff1a0a', emissiveIntensity: 0.2 }); add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), led), 0.07, 0.12, 0.03, kp);
  g.userData.led = led; const strobe = new THREE.Group(); strobe.position.set(-2.2, 3.6, -0.06); FD.add(strobe); box(0.18, 0.24, 0.1, std('#e8e6e0'), 0, 0, 0, strobe, 0.02);
  const sm = new THREE.MeshStandardMaterial({ color: '#ff3a2a', emissive: '#ff2a1a', emissiveIntensity: 0.1, transparent: true, opacity: 0.9 }); add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.06), sm), 0, -0.02, -0.07, strobe);
  const sl = new THREE.PointLight('#ff3020', 0, 14, 1.4); sl.position.set(-2.2, 3.4, -0.6); FD.add(sl); g.userData.strobe = { m: sm, l: sl };
  // exit sign
  const ex = sign('EXIT', { w: 0.6, h: 0.22, bg: '#1a0a08', fg: '#ff4a2a', border: null, px: 0.7 }); ex.material.emissive = new THREE.Color('#ff3a1a'); ex.material.emissiveMap = ex.material.map; ex.material.emissiveIntensity = 1.2; add(ex, 0, 3.95, -0.02, FD).rotation.y = Math.PI;
  // tall windows along one wall: moonlight comes in
  for (const z of [-4.5, 0, 4.5]) { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), glowMat('#5a78c0', 0.55)), W / 2 + 0.005, 2.6, z + 1.7, g); w.rotation.y = -Math.PI / 2; w.castShadow = false;
    for (const yy of [-0.55, 0.55]) box(0.06, 0.05, 1.2, std('#e8e0d0'), W / 2 - 0.02, 2.6 + yy, z + 1.7, g, 0); box(0.06, 2.2, 0.05, std('#e8e0d0'), W / 2 - 0.02, 2.6, z + 1.7, g, 0); }
  // pendant lamps: off at night but there (brass + glass globes); two wall night-lights
  for (let z = -6; z <= 8; z += 4.6) { cyl(0.012, 0.012, 1.0, std('#2a2420'), 0, Ht - 0.5, z, g, 6); const gl = add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), glowMat('#ffe6b0', 0.25)), 0, Ht - 1.1, z, g); gl.castShadow = false; }
  pointLight(set, '#ffcf8a', 3.5, 9, -W / 2 + 0.4, 3.2, -1.0, g, 'hall'); pointLight(set, '#ffcf8a', 3.5, 9, W / 2 - 0.4, 3.2, 6.0, g, 'hall');
  for (const [x, z] of [[-W / 2 + 0.05, -1.0], [W / 2 - 0.05, 6.0]]) { const sc = add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI), glowMat('#ffd89a', 1.5)), x, 3.2, z, g); sc.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
  ink(g, 0.012); return g; }

// ---------------- 3. THE STATE COURT OFFICE in Des Moines (day) ----------------
export function buildOffice(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const W = 7, D = 6, Ht = 3.4;
  const T = { carpet: K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(41); x.fillStyle = '#5a2a2e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,220,200'},${0.05 + r() * 0.06})`; x.fillRect(r() * w, r() * h, 2, 2); }
      x.strokeStyle = 'rgba(220,180,90,.25)'; x.lineWidth = 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(i * 128 + 64, j * 128 + 30); x.lineTo(i * 128 + 98, j * 128 + 64); x.lineTo(i * 128 + 64, j * 128 + 98); x.lineTo(i * 128 + 30, j * 128 + 64); x.closePath(); x.stroke(); } }, { strength: 0.6 }),
    wall: plasterTex({ base: '#e6dcc4', seed: 44 }), wood: woodPanelTex({ base: '#8a5432', seed: 45 }), desk: K.planks(THREE, { base: '#7a4a2a', n: 4, seed: 46, butt: false, nails: false }) };
  // the room runs on past z = +3 (behind the cameras) so wide shots stay inside it
  tbox(W, 0.2, D + 7, T.carpet, 1.5, 0, -0.1, 3.5, g, { roughness: 0.95 });
  tbox(W, Ht, 0.2, T.wall, 2, 0, Ht / 2, -D / 2, g); tbox(0.2, Ht, D + 7, T.wall, 2, -W / 2, Ht / 2, 3.5, g); tbox(0.2, Ht, D + 7, T.wall, 2, W / 2, Ht / 2, 3.5, g); tbox(W, 0.2, D + 7, T.wall, 2, 0, Ht + 0.1, 3.5, g);
  const wM = texM(rep(T.wood, 6, 1), { roughness: 0.55 }); box(W - 0.2, 1.0, 0.05, wM, 0, 0.5, -D / 2 + 0.12, g, 0); for (const s of [-1, 1]) box(0.05, 1.0, D, wM, s * (W / 2 - 0.12), 0.5, 0, g, 0);
  box(W, 0.12, 0.25, std('#f2ece0'), 0, Ht - 0.06, -D / 2 + 0.15, g, 0.02);
  // big window on the back wall with blinds half up, the capitol dome outside
  const WIN = new THREE.Group(); WIN.position.set(-0.6, 1.9, -D / 2 + 0.11); g.add(WIN);
  const view = canvasTex(1024, 640, (x, Wc, Hc) => { const sky = x.createLinearGradient(0, 0, 0, Hc); sky.addColorStop(0, '#6aa8e8'); sky.addColorStop(1, '#d8ecf8'); x.fillStyle = sky; x.fillRect(0, 0, Wc, Hc);
    x.fillStyle = 'rgba(255,255,255,.85)'; for (const [cx, cy, s] of [[180, 120, 60], [700, 90, 80], [900, 180, 50]]) for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + k * s * 0.6, cy + Math.sin(k) * 10, s * (0.6 + (k % 2) * 0.3), 0, 7); x.fill(); }
    x.fillStyle = '#8ab0c8'; for (let i = 0; i < 9; i++) x.fillRect(i * 120 - 20, Hc * 0.55 - (i % 3) * 40, 100, Hc);   // far buildings
    // capitol: wide building, drum, gold dome
    x.fillStyle = '#e8dcc0'; x.fillRect(260, Hc * 0.6, 500, Hc * 0.4); x.fillRect(430, Hc * 0.42, 160, 90); x.fillStyle = '#cfc2a6'; for (let i = 0; i < 12; i++) x.fillRect(280 + i * 40, Hc * 0.64, 12, Hc * 0.2);
    const gd = x.createLinearGradient(430, 0, 590, 0); gd.addColorStop(0, '#a87a1a'); gd.addColorStop(0.45, '#ffd860'); gd.addColorStop(1, '#a87a1a'); x.fillStyle = gd; x.beginPath(); x.ellipse(510, Hc * 0.42, 80, 110, 0, Math.PI, 0); x.fill();
    x.fillRect(500, Hc * 0.42 - 150, 20, 50); x.beginPath(); x.ellipse(510, Hc * 0.42 - 150, 18, 22, 0, Math.PI, 0); x.fill();
    x.fillStyle = '#5a8a3a'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(i * 80, Hc * 0.95, 50, 0, 7); x.fill(); } });
  add(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.9), new THREE.MeshBasicMaterial({ map: view, toneMapped: true })), 0, 0, 0, WIN).castShadow = false;
  const fr = std('#f4f0e8', { roughness: 0.5 }); box(3.4, 0.12, 0.14, fr, 0, 1.0, 0.03, WIN, 0.02); box(3.5, 0.12, 0.3, fr, 0, -1.0, 0.1, WIN, 0.02); for (const s of [-1, 0, 1]) box(0.1, 2.0, 0.12, fr, s * 1.65 * (s ? 1 : 0), 0, 0.03, WIN, 0.02);
  for (let i = 0; i < 9; i++) { const sl = box(3.3, 0.06, 0.03, std('#f0ead8', { roughness: 0.6 }), 0, 0.95 - i * 0.07, 0.07, WIN, 0.01); sl.rotation.x = 0.5; }
  // desk with monitor, keyboard, phone, papers, lamp, nameplate
  const DK = new THREE.Group(); DK.position.set(0.6, 0, -0.9); g.add(DK); const dm = texM(rep(T.desk, 1, 1), { roughness: 0.45 });
  box(2.4, 0.08, 1.1, dm, 0, 0.76, 0, DK, 0.02); box(0.5, 0.72, 1.0, wM, -0.92, 0.36, 0, DK, 0.02); box(0.5, 0.72, 1.0, wM, 0.92, 0.36, 0, DK, 0.02); box(1.36, 0.6, 0.04, wM, 0, 0.42, -0.48, DK, 0.01);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) box(0.08, 0.03, 0.03, std('#d8a640', { metalness: 0.8, roughness: 0.3 }), s * 0.92, 0.6 - k * 0.22, 0.52, DK, 0.005);
  const mon = new THREE.Group(); mon.position.set(-0.55, 0.8, -0.3); mon.rotation.y = 0.35; DK.add(mon); box(0.7, 0.42, 0.04, std('#1a1a1e', { roughness: 0.4 }), 0, 0.38, 0, mon, 0.02);
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.36), glowMat('#8ab8e8', 0.6)), 0, 0.38, 0.021, mon).castShadow = false; box(0.06, 0.2, 0.06, std('#2a2a30'), 0, 0.1, -0.02, mon, 0.01); box(0.25, 0.02, 0.18, std('#2a2a30'), 0, 0.01, 0, mon, 0.01);
  box(0.5, 0.02, 0.16, std('#2a2a30', { roughness: 0.5 }), -0.3, 0.81, 0.15, DK, 0.01);
  for (let i = 0; i < 4; i++) { const pp = box(0.24, 0.012, 0.32, std('#f8f6f0', { roughness: 0.8 }), 0.4 + i * 0.03, 0.81 + i * 0.012, 0.1 + i * 0.02, DK, 0.002); pp.rotation.y = (i - 1.5) * 0.12; }
  const ph = new THREE.Group(); ph.position.set(0.85, 0.8, -0.2); DK.add(ph); box(0.22, 0.06, 0.2, std('#2a2a30', { roughness: 0.4 }), 0, 0.03, 0, ph, 0.02); box(0.24, 0.05, 0.06, std('#2a2a30', { roughness: 0.4 }), 0, 0.09, -0.05, ph, 0.02);
  const lampG = new THREE.Group(); lampG.position.set(-1.0, 0.8, -0.35); DK.add(lampG); cyl(0.09, 0.1, 0.03, std('#d8a640', { metalness: 0.8, roughness: 0.3 }), 0, 0.015, 0, lampG); cyl(0.012, 0.012, 0.4, std('#d8a640', { metalness: 0.8 }), 0, 0.2, 0, lampG, 6); cyl(0.07, 0.15, 0.14, std('#2a6a4a', { roughness: 0.4 }), 0, 0.42, 0.02, lampG, 16);
  const np = box(0.36, 0.08, 0.06, std('#3a2416', { roughness: 0.4 }), 0.1, 0.84, 0.48, DK, 0.01); np.rotation.x = -0.4;
  chair(g, 0.6, -1.75, 0, '#3a2a2a'); chair(g, 0.0, 0.5, Math.PI, '#5a3a2a', false); chair(g, 1.3, 0.5, Math.PI + 0.2, '#5a3a2a', false);
  // bookshelves, filing cabinet, a plant, framed seal, flags
  const SH = new THREE.Group(); SH.position.set(-W / 2 + 0.35, 0, -0.4); SH.rotation.y = Math.PI / 2; g.add(SH); box(2.4, 2.4, 0.45, wM, 0, 1.2, -0.05, SH, 0.02);
  for (let k = 0; k < 5; k++) { box(2.3, 0.04, 0.42, dm, 0, 0.12 + k * 0.5, 0, SH, 0.005); if (k < 4) books(SH, 0, 0.14 + k * 0.5, 0.02, 0, 2.2, 60 + k); }
  const fc = new THREE.Group(); fc.position.set(W / 2 - 0.45, 0, -2.3); g.add(fc); box(0.6, 1.4, 0.7, std('#8a9098', { metalness: 0.5, roughness: 0.4 }), 0, 0.7, 0, fc, 0.02); for (let k = 0; k < 4; k++) { box(0.5, 0.28, 0.02, std('#9aa0a8', { metalness: 0.5, roughness: 0.4 }), 0, 0.22 + k * 0.33, 0.36, fc, 0.01); box(0.14, 0.03, 0.03, std('#c8ccd0', { metalness: 0.8 }), 0, 0.3 + k * 0.33, 0.38, fc, 0.005); }
  const pl = new THREE.Group(); pl.position.set(W / 2 - 0.5, 0, 0.9); g.add(pl); cyl(0.22, 0.17, 0.4, std('#c8643a', { roughness: 0.7 }), 0, 0.2, 0, pl, 16); for (let i = 0; i < 9; i++) { const a = i * 0.7; const lf = add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), std('#3a8a3a', { roughness: 0.7 })), Math.cos(a) * 0.15, 0.6 + (i % 3) * 0.18, Math.sin(a) * 0.15, pl); lf.scale.set(0.5, 1.2, 0.25); lf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); }
  frameArt(g, 2.4, 2.2, -D / 2 + 0.12, 0, 0.8, 0.8, (x, Wc, Hc) => { x.fillStyle = '#f2ead8'; x.fillRect(0, 0, Wc, Hc); x.strokeStyle = '#8a6a2a'; x.lineWidth = 8; x.beginPath(); x.arc(Wc / 2, Hc / 2, Wc * 0.4, 0, 7); x.stroke(); x.fillStyle = '#2a4a8a'; x.beginPath(); x.arc(Wc / 2, Hc / 2, Wc * 0.3, 0, 7); x.fill(); x.fillStyle = '#f2d27a'; x.font = '800 26px Poppins'; x.textAlign = 'center'; x.fillText('IOWA', Wc / 2, Hc / 2 + 4); x.font = '700 14px Poppins'; x.fillText('JUDICIAL BRANCH', Wc / 2, Hc / 2 + 26); });
  standFlag(g, -2.7, -2.4, usFlag()); standFlag(g, -2.0, -2.5, iowaFlag());
  // ceiling lights (on: daytime office)
  for (const [x, z] of [[-1.5, 0], [1.5, 0]]) { box(1.2, 0.06, 0.4, glowMat('#fff6e0', 0.5), x, Ht - 0.04, z, g, 0.01).castShadow = false; }
  pointLight(set, '#fff0d8', 4, 10, 0, Ht - 0.4, 0.5, g, 'office');
  ink(g, 0.01); return g; }

// ---------------- 4. THE COUNTY JAIL (cell block) ----------------
export function buildJail(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const W = 9, D = 6, Ht = 3.2;
  const T = { block: blockTex(), floor: K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(61); x.fillStyle = '#8a8c88'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 120, ['rgb(60,60,60)', 'rgb(200,200,190)'], 0.05, 0.1, 20, 90); x.strokeStyle = 'rgba(40,40,40,.4)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); }, { strength: 0.6 }) };
  tbox(W, 0.2, D + 8, T.floor, 2, 0, -0.1, 4, g, { roughness: 0.4, envMapIntensity: 0.6 });
  tbox(W, Ht, 0.3, T.block, 1.6, 0, Ht / 2, -D / 2, g, { roughness: 0.8 }); for (const s of [-1, 1]) tbox(0.3, Ht, D + 8, T.block, 1.6, s * W / 2, Ht / 2, 4, g, { roughness: 0.8 }); tbox(W, 0.2, D + 8, T.block, 2, 0, Ht + 0.1, 4, g);
  tbox(W, Ht, 0.3, T.block, 1.6, 0, Ht / 2, D / 2 + 8, g, { roughness: 0.8 });
  // two cells side by side, separated by a block wall; bars across the front at z = 0.8
  tbox(0.25, Ht, 3.8, T.block, 1.6, 0, Ht / 2, -1.1, g, { roughness: 0.8 });
  const bar = std('#4a5058', { metalness: 0.7, roughness: 0.35 }), bz = 0.8;
  for (let x = -W / 2 + 0.2; x < W / 2 - 0.1; x += 0.16) if (x < -1.75 || x > -0.55) cyl(0.022, 0.022, Ht, bar, x, Ht / 2, bz, g, 8);
  // the left cell's sliding door (slides +x behind the fixed bars when open)
  const cd = new THREE.Group(); cd.position.set(-1.15, 0, bz + 0.07); g.add(cd); g.userData.cellDoor = cd;
  for (let x = -0.56; x <= 0.56; x += 0.16) cyl(0.022, 0.022, Ht - 0.3, bar, x, (Ht - 0.3) / 2 + 0.05, 0, cd, 8);
  for (const y of [0.15, 1.05, 2.05, Ht - 0.3]) box(1.24, 0.07, 0.06, bar, 0, y, 0, cd, 0.01);
  box(0.12, 0.2, 0.1, std('#2a2e34', { metalness: 0.6, roughness: 0.4 }), 0.55, 1.1, 0.05, cd, 0.01);
  for (const y of [0.1, 1.05, 2.1, Ht - 0.1]) for (const [x0, x1] of [[-W / 2, -1.75], [-0.55, W / 2]]) box(x1 - x0, 0.08, 0.06, bar, (x0 + x1) / 2, y, bz, g, 0.01);
  box(W, 0.1, 0.08, bar, 0, Ht - 0.1, bz, g, 0.01);
  // cell furniture: steel bunk with a thin mattress, a small steel table, a high barred window
  for (const s of [-1, 1]) { const cx = s * 2.3; const bk = new THREE.Group(); bk.position.set(cx + s * 1.3, 0, -1.4); g.add(bk);
    box(0.8, 0.06, 2.0, std('#7a8088', { metalness: 0.5, roughness: 0.4 }), 0, 0.45, 0, bk, 0.01); box(0.74, 0.1, 1.9, std('#d8b860', { roughness: 0.9 }), 0, 0.53, 0, bk, 0.04); for (const z of [-0.95, 0.95]) box(0.06, 0.45, 0.06, std('#7a8088', { metalness: 0.5 }), 0.35, 0.22, z, bk, 0.01);
    box(0.74, 0.12, 0.4, std('#f0ece4', { roughness: 0.9 }), 0, 0.62, -0.7, bk, 0.05);
    box(0.6, 0.05, 0.4, std('#8a9098', { metalness: 0.5, roughness: 0.4 }), cx - s * 1.0, 0.75, -2.6, g, 0.01); box(0.05, 0.75, 0.05, std('#8a9098', { metalness: 0.5 }), cx - s * 1.0, 0.37, -2.6, g, 0.01);
    const w = add(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), glowMat('#c8dcff', 0.9)), cx, 2.6, -D / 2 + 0.16, g); w.castShadow = false; for (let k = -2; k <= 2; k++) cyl(0.015, 0.015, 0.4, bar, cx + k * 0.15, 2.6, -D / 2 + 0.18, g, 6); }
  // corridor: jailer desk, a wall clock, keys, a bulletin board; fluorescent tubes
  const desk = new THREE.Group(); desk.position.set(-2.5, 0, 2.3); g.add(desk); box(1.6, 0.06, 0.7, std('#7a7c80', { metalness: 0.4, roughness: 0.4 }), 0, 0.74, 0, desk, 0.01); box(0.5, 0.7, 0.66, std('#6a6c70', { metalness: 0.4, roughness: 0.4 }), -0.5, 0.36, 0, desk, 0.01);
  box(0.3, 0.02, 0.4, std('#f4f2ec'), 0.3, 0.78, 0, desk, 0.002); chair(g, -2.5, 1.7, 0, '#2a2a30');
  frameArt(g, 1.5, 2.4, D / 2 - 0.02, Math.PI, 0.5, 0.5, (x, Wc) => { x.fillStyle = '#f6f2e8'; x.beginPath(); x.arc(Wc / 2, Wc / 2, Wc / 2 - 4, 0, 7); x.fill(); x.strokeStyle = '#1a1a1a'; x.lineWidth = 6; x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(Wc / 2, Wc / 2); x.lineTo(Wc / 2 + 50, Wc / 2 - 30); x.moveTo(Wc / 2, Wc / 2); x.lineTo(Wc / 2 - 10, Wc / 2 - 90); x.stroke(); });
  for (const x of [-2.4, 2.4]) { box(1.4, 0.06, 0.16, glowMat('#eef6ff', 1.4), x, Ht - 0.03, 2.0, g, 0.01).castShadow = false; box(1.4, 0.06, 0.16, glowMat('#eef6ff', 1.4), x, Ht - 0.03, -1.4, g, 0.01).castShadow = false; }
  pointLight(set, '#e8f2ff', 5, 9, 0, Ht - 0.4, 2.0, g, 'jail'); pointLight(set, '#e8f2ff', 3, 6, -2.3, Ht - 0.4, -1.4, g, 'jail'); pointLight(set, '#e8f2ff', 3, 6, 2.3, Ht - 0.4, -1.4, g, 'jail');
  // yellow floor line and a "NO ENTRY" stencil
  box(W - 0.6, 0.012, 0.1, std('#e8c040'), 0, 0.005, 1.3, g, 0);
  ink(g, 0.01); return g; }

// ---------------- 5. THE COURTROOM (day) ----------------
export function buildCourt(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const W = 12, D = 13, Ht = 6;
  const T = { wood: woodPanelTex({ base: '#6a3a1e', seed: 71 }), wall: plasterTex({ base: '#d6c4a2', seed: 72 }), floor: K.planks(THREE, { base: '#a0683a', n: 10, seed: 73, nails: false }), carpet: K.paint(THREE, 256, 256, (x, hx, w, h) => { const r = rng(74); x.fillStyle = '#2a3a6a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.05)`; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.4 }) };
  tbox(W, 0.2, D, T.floor, 3, 0, -0.1, 0, g, { roughness: 0.5 });
  tbox(W, Ht, 0.3, T.wall, 3, 0, Ht / 2, -D / 2, g); for (const s of [-1, 1]) tbox(0.3, Ht, D, T.wall, 3, s * W / 2, Ht / 2, 0, g); tbox(W, 0.3, D, T.wall, 3, 0, Ht + 0.15, 0, g); tbox(W, Ht, 0.3, T.wall, 3, 0, Ht / 2, D / 2, g);
  const wM = texM(rep(T.wood, 8, 1), { roughness: 0.45 }); box(W - 0.4, 2.0, 0.08, wM, 0, 1.0, -D / 2 + 0.2, g, 0); for (const s of [-1, 1]) box(0.08, 1.4, D, wM, s * (W / 2 - 0.2), 0.7, 0, g, 0);
  // judge's bench, raised, with the seal behind and flags either side
  const JB = new THREE.Group(); JB.position.set(0, 0, -D / 2 + 1.6); g.add(JB);
  box(4.4, 0.5, 2.2, std('#5a3018', { roughness: 0.5 }), 0, 0.25, -0.3, JB, 0.02); box(4.0, 1.3, 0.3, wM, 0, 1.15, 0.6, JB, 0.03); box(4.2, 0.1, 0.8, std('#4a2814', { roughness: 0.35 }), 0, 1.85, 0.4, JB, 0.02);
  const chJ = chair(JB, 0, -0.4, 0, '#3a1a14'); chJ.position.y = 0.5; chJ.scale.setScalar(1.2);
  box(1.3, 1.0, 0.8, wM, -2.8, 0.5, 0.2, JB, 0.02);   // witness stand
  frameArt(g, 0, 3.9, -D / 2 + 0.17, 0, 1.6, 1.6, (x, Wc, Hc) => { x.fillStyle = '#2a4a8a'; x.beginPath(); x.arc(Wc / 2, Hc / 2, Wc / 2 - 4, 0, 7); x.fill(); x.strokeStyle = '#e0b84a'; x.lineWidth = 10; x.stroke(); x.fillStyle = '#f2d27a'; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.fillText('STATE OF', Wc / 2, Hc / 2 - 8); x.fillText('IOWA', Wc / 2, Hc / 2 + 28); });
  standFlag(g, -1.6, -D / 2 + 0.6, usFlag(), 2.8); standFlag(g, 1.6, -D / 2 + 0.6, iowaFlag(), 2.8);
  // counsel tables with chairs, papers, folders, water jugs
  for (const s of [-1, 1]) { const tg = new THREE.Group(); tg.position.set(s * 2.4, 0, 0.6); g.add(tg); box(3.0, 0.07, 1.1, wM, 0, 0.76, 0, tg, 0.02); for (const sx of [-1, 1]) box(0.08, 0.74, 1.0, wM, sx * 1.4, 0.37, 0, tg, 0.01);
    for (let k = 0; k < 3; k++) { const pp = box(0.24, 0.012, 0.32, std('#f8f6f0', { roughness: 0.8 }), -0.8 + k * 0.6, 0.8, 0.1, tg, 0.002); pp.rotation.y = (k - 1) * 0.2; }
    box(0.3, 0.04, 0.24, std(s < 0 ? '#3a5a8a' : '#8a3a2a', { roughness: 0.6 }), 0.9, 0.82, -0.1, tg, 0.01); cyl(0.06, 0.05, 0.22, std('#c8e0f0', { roughness: 0.1, transparent: true, opacity: 0.6 }), 1.2, 0.9, -0.3, tg, 12);
    for (const dx of [-0.8, 0.0, 0.8]) chair(tg, dx, 0.95, Math.PI, '#3a2418', false); }
  // the bar (rail) and gallery benches
  for (let x = -W / 2 + 0.5; x < W / 2 - 0.4; x += 0.22) if (Math.abs(x) > 0.6) cyl(0.03, 0.03, 0.9, std('#4a2814'), x, 0.45, 2.6, g, 8);
  box(W - 0.8, 0.08, 0.14, std('#4a2814', { roughness: 0.4 }), 0, 0.92, 2.6, g, 0.02);
  for (let r2 = 0; r2 < 3; r2++) for (const s of [-1, 1]) { const bg = new THREE.Group(); bg.position.set(s * 3.0, 0, 3.8 + r2 * 1.2); g.add(bg); box(4.2, 0.07, 0.45, wM, 0, 0.45, 0, bg, 0.02); box(4.2, 0.6, 0.06, wM, 0, 0.75, 0.25, bg, 0.02); for (const sx of [-1, 1]) box(0.08, 0.9, 0.5, wM, sx * 2.05, 0.45, 0, bg, 0.02); }
  // tall windows along both side walls: daylight
  for (const s of [-1, 1]) for (const z of [-3, 1, 5]) { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.0), glowMat('#e8f4ff', 1.0)), s * (W / 2 - 0.16), 3.2, z, g); w.rotation.y = -s * Math.PI / 2; w.castShadow = false;
    box(0.1, 3.1, 0.1, std('#f2ece0'), s * (W / 2 - 0.2), 3.2, z, g, 0); box(0.1, 0.1, 1.5, std('#f2ece0'), s * (W / 2 - 0.2), 3.2, z, g, 0); box(0.4, 0.12, 1.7, std('#f2ece0'), s * (W / 2 - 0.25), 1.65, z, g, 0.02); }
  for (let z = -4; z <= 4; z += 4) { cyl(0.015, 0.015, 1.4, std('#2a2420'), 0, Ht - 0.7, z, g, 6); const ch = add(new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 12), glowMat('#fff2d8', 1.1)), 0, Ht - 1.5, z, g); ch.scale.y = 0.6; ch.castShadow = false; }
  pointLight(set, '#fff0d8', 6, 14, 0, Ht - 1.6, -1, g, 'court'); pointLight(set, '#fff0d8', 4, 12, 0, Ht - 1.6, 4, g, 'court');
  ink(g, 0.012); return g; }
