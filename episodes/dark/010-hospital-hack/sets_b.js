// Sets B for dark story 010 "hospital hack" (007-courthouse sticky family): the open Caribbean (a small damaged
// sailboat, a giant generic cruise liner with its rescue shell door, a hazy Cuban coast) and the Miami cruise port
// (quay, terminal, covered gangway, skyline, black FBI SUVs). One child Group into `set`; metres, y up, sea level 0.
// No real brands anywhere: the liner is a generic white superstructure on a navy hull, funnels white with a navy cap.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { inkMaterial } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind, base } point lights the page scales per lighting (kind 'lamp' follows ENV.lamps)
export const GLOWS = [];    // emissive materials (userData.glowK) the page dims when lamps are off

// ---------------- helpers (same conventions as 009 sets_b) ----------------
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...o });
const texM = (T, o = {}) => std('#ffffff', { ...T, normalScale: new THREE.Vector2(0.9, 0.9), ...o });
function add(m, x = 0, y = 0, z = 0, p) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d, mat, x, y, z, p, r = 0.02) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat), x, y, z, p);
const cyl = (r1, r2, h, mat, x, y, z, p, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat), x, y, z, p);
const sph = (r, mat, x, y, z, p, ws = 16, hs = 12) => add(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat), x, y, z, p);
function tbox(w, h, d, T, tile, x, y, z, p, o = {}) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
  const tx = o.tileY || tile; delete o.tileY;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + x) / tile, (pz + z) / tile); else if (nx > 0.5) uv.setXY(i, (pz + z) / tile, (py + y) / tx); else uv.setXY(i, (px + x) / tile, (py + y) / tx); }
  const { lam, ...oo } = o; return add(new THREE.Mesh(g, lam ? new THREE.MeshLambertMaterial({ ...T, color: '#ffffff', ...oo }) : texM(T, oo)), x, y, z, p); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// ink outlines (inverted hull); each mesh is inked once, so a later pass over a parent group skips inked parts
const ink = (g, w = 0.012) => { const ms = []; g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.noInk && !o.userData.inked && !(o.material && o.material.transparent)) ms.push(o); });
  for (const m of ms) { const sh = new THREE.Mesh(m.geometry, inkMaterial(THREE, w)); sh.castShadow = sh.receiveShadow = false; sh.userData.noInk = sh.userData.ink = true; m.add(sh); m.userData.inked = true; } return g; };
const glowMat = (c, k = 1, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4, ...o }); m.userData.glowK = k; GLOWS.push(m); return m; };
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }
const basic = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o });
const toonG = {}; function toonMat(col, em = 0.1) { const k = col + em; if (!toonG[k]) { const d = new Uint8Array([130, 130, 130, 255, 200, 200, 200, 255, 255, 255, 255, 255]); const gt = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); gt.needsUpdate = true;
  toonG[k] = new THREE.MeshToonMaterial({ color: col, gradientMap: gt, emissive: new THREE.Color(col).multiplyScalar(em) }); } return toonG[k]; }
const MEMO = {}; const memo = (k, f) => MEMO[k] || (MEMO[k] = f());
const clamp01 = (v) => Math.max(0, Math.min(1, v));
// a tube through points (rails, ropes, slides)
function tube(pts, r, mat, p, closed = false, seg = 0, rs = 6) { const c = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a)), closed, 'centripetal'); const m = add(new THREE.Mesh(new THREE.TubeGeometry(c, seg || Math.max(8, pts.length * 6), r, rs, closed), mat), 0, 0, 0, p); return m; }
function polyTube(pts, r, mat, p) { const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1])));
  return add(new THREE.Mesh(new THREE.TubeGeometry(path, (pts.length - 1) * 2, r, 5, false), mat), 0, 0, 0, p); }
// a rope sagging between two points
function sag(a, b, s, n = 10) { const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - s * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]); } return out; }

// loft: closed (or open) loops of equal point count at several heights -> side walls. u = arc length (m) / tu along
// the reference loop, v = (y - v0) / tv. skip(x, y, z) drops a quad (door holes). matFn(xm, zm) -> material group.
function loft(levels, { tu = 1, tv = 1, v0 = 0, skip = null, open = false, matFn = null, ref = -1 } = {}) {
  const n = levels[0].pts.length, R = levels[ref < 0 ? levels.length - 1 : ref].pts, segs = open ? n - 1 : n;
  const s = [0]; for (let i = 1; i <= n; i++) { const a = R[i - 1], b = R[i % n]; s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const pos = [], uv = [], groups = [[], []]; const row = n + 1;
  levels.forEach((L) => { for (let i = 0; i <= n; i++) { const p = L.pts[i % n]; pos.push(p[0], L.y, p[1]); uv.push(s[i] / tu, (L.y - v0) / tv); } });
  for (let j = 0; j < levels.length - 1; j++) for (let i = 0; i < segs; i++) { const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
    const P = levels[j].pts[i], Q = levels[j + 1].pts[(i + 1) % n], xm = (P[0] + Q[0]) / 2, zm = (P[1] + Q[1]) / 2, ym = (levels[j].y + levels[j + 1].y) / 2;
    if (skip && skip(xm, ym, zm)) continue; (matFn ? groups[matFn(xm, zm)] : groups[0]).push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([...groups[0], ...groups[1]]); g.addGroup(0, groups[0].length, 0); g.addGroup(groups[0].length, groups[1].length, 1); g.computeVertexNormals(); return g; }
// flat cap (top or bottom) from a loop at height y; uv in metres / tile
function cap(pts, y, tile = 1, down = false, holes = []) { const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of holes) sh.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = new THREE.ShapeGeometry(sh, 6); g.rotateX(-Math.PI / 2); if (down) { g.rotateX(Math.PI); g.scale(1, 1, -1); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); }
  g.translate(0, y, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile); return g; }
// superstructure plan: straight sides at +-hw, an elliptical nose of length `nose` ending at x1, rounded stern corners
function plan(x0, x1, hw, nose = 10, tail = 3, nn = 16, nt = 4) { const P = [], xa = x1 - nose;
  P.push([x0 + tail, hw]); for (let i = 0; i <= nn; i++) { const f = i / nn * Math.PI; P.push([xa + nose * Math.sin(f), hw * Math.cos(f)]); }
  for (let i = 0; i <= nt; i++) { const a = -Math.PI / 2 - i / nt * Math.PI / 2; P.push([x0 + tail + tail * Math.cos(a), -hw + tail + tail * Math.sin(a)]); }
  for (let i = 0; i < nt; i++) { const a = Math.PI - i / nt * Math.PI / 2; P.push([x0 + tail + tail * Math.cos(a), hw - tail + tail * Math.sin(a)]); }
  return P; }
// a hull plan at height y. P: { yb, yt, x0b, x0t, tipb, tipt, hw(y), bowLen, eb, et, sternK, sternLen, mids[], xBow, nBow, nT, bulge }
function hullLoop(P, y) { const t = clamp01((y - P.yb) / (P.yt - P.yb)), lp = (a, b) => a + (b - a) * t;
  const x0 = lp(P.x0b, P.x0t), xt = lp(P.tipb, P.tipt), hw = P.hw(y), e = lp(P.eb, P.et), xb = xt - P.bowLen;
  const w = (x) => { let k = 1; if (x > xb) k = Math.max(0, 1 - Math.pow(Math.min(1, (x - xb) / (xt - xb)), e)); const s = (x - x0) / P.sternLen; if (s < 1) k *= P.sternK + (1 - P.sternK) * Math.sqrt(Math.max(0, s)); return hw * k; };
  const xs = [x0, ...P.mids]; for (let i = 0; i <= P.nBow; i++) { const u = i / P.nBow; xs.push(P.xBow + (xt - P.xBow) * (1 - (1 - u) * (1 - u) * 0.0 - 0) * (u < 1 ? Math.pow(u, 0.8) : 1)); }
  const sb = xs.map(x => [x, w(x)]); sb[sb.length - 1][1] = 0;
  const w0 = w(x0), tr = []; for (let i = 1; i < P.nT; i++) { const z = -w0 + 2 * w0 * i / P.nT; tr.push([x0 + P.bulge * (1 - (z / w0) ** 2), z]); }
  const port = sb.slice(0, -1).reverse().map(([x, z]) => [x, -z]);
  return { pts: [...tr, ...sb, ...port], w, x0, xt }; }

// ---------------- painted textures ----------------
function hullTexShip() {   // 32 m x 16 m (y -4 .. 12): red antifouling, navy topsides, portholes, plate seams, white pinstripe
  return K.paint(THREE, 2048, 1024, (x, hx, W, H) => { const r = rng(41), m = 64, Y = (y) => H - (y + 4) * m;
    const g = x.createLinearGradient(0, Y(11.6), 0, Y(0.6)); g.addColorStop(0, '#24386e'); g.addColorStop(1, '#16244c'); x.fillStyle = g; x.fillRect(0, Y(12), W, Y(0.6) - Y(12));
    hx.fillStyle = '#909090'; hx.fillRect(0, 0, W, H);
    x.fillStyle = '#b8262c'; x.fillRect(0, Y(0.6), W, H - Y(0.6)); x.fillStyle = '#d23a36'; x.fillRect(0, Y(0.6), W, 6);
    K.blotch(x, W, Y(0.8), r, 90, ['rgb(10,20,50)', 'rgb(80,110,170)'], 0.03, 0.07, 30, 160);
    // plate seams
    x.strokeStyle = 'rgba(8,14,34,.45)'; hx.strokeStyle = '#606060'; x.lineWidth = hx.lineWidth = 3;
    for (let i = 0; i < 4; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(i * W / 4 + 40, Y(11.4)); c.lineTo(i * W / 4 + 40, Y(0.6)); c.stroke(); }
    for (const yy of [3.2, 6.6, 10.0]) for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, Y(yy)); c.lineTo(W, Y(yy)); c.stroke(); }
    // portholes (crew decks) and a row of square windows
    for (let i = 0; i < 16; i++) { const px = i * W / 16 + 30, py = Y(5.2); x.fillStyle = '#c8d0dc'; x.beginPath(); x.arc(px, py, 17, 0, 7); x.fill(); x.fillStyle = '#0e1830'; x.beginPath(); x.arc(px, py, 12, 0, 7); x.fill();
      x.fillStyle = 'rgba(150,200,255,.5)'; x.beginPath(); x.arc(px - 4, py - 4, 5, 0, 7); x.fill(); hx.fillStyle = '#e0e0e0'; hx.beginPath(); hx.arc(px, py, 17, 0, 7); hx.fill(); hx.fillStyle = '#404040'; hx.beginPath(); hx.arc(px, py, 12, 0, 7); hx.fill(); }
    for (let i = 0; i < 9; i++) { const px = i * W / 9 + 60, py = Y(9.6); const lit = r() < 0.3; x.fillStyle = '#d0d8e4'; x.fillRect(px - 4, py - 4, 84, 58);
      const gg = x.createLinearGradient(px, py, px + 76, py + 50); gg.addColorStop(0, lit ? '#ffe6b0' : '#5a8ac8'); gg.addColorStop(1, lit ? '#e8a860' : '#102a58'); x.fillStyle = gg; x.fillRect(px, py, 76, 50);
      hx.fillStyle = '#d8d8d8'; hx.fillRect(px - 4, py - 4, 84, 58); hx.fillStyle = '#505050'; hx.fillRect(px, py, 76, 50); }
    // white pinstripe under the sheer, a lighter top edge
    x.fillStyle = '#f4f2ea'; x.fillRect(0, Y(11.0), W, 12); x.fillStyle = '#2c4282'; x.fillRect(0, Y(11.6), W, 8);
    const wl = x.createLinearGradient(0, Y(1.6), 0, Y(0.6)); wl.addColorStop(0, 'rgba(40,60,50,0)'); wl.addColorStop(1, 'rgba(40,60,50,.35)'); x.fillStyle = wl; x.fillRect(0, Y(1.6), W, Y(0.6) - Y(1.6));
  }, { strength: 1.6 }); }
// cabins with balcony doors: 8 bays (3.6 m) x 2 decks (2.9 m)
function facadeTex(seed = 51, balcony = true) {
  return K.paint(THREE, 2048, 412, (x, hx, W, H) => { const r = rng(seed), bw = W / 8, dh = H / 2;
    x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, W, H); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, 0, W, H);
    const curts = ['#f2c14e', '#7ac0e8', '#ee8a78', '#9ad8b0', '#f4e2c0', '#c8a8e0', '#5aa0e0'];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const X = i * bw, Y = j * dh, lit = r() < 0.22, cur = r() < 0.55;
      if (balcony) { const gx = X + bw * 0.08, gw = bw * 0.84, gy = Y + dh * 0.1, gh = dh * 0.8;
        x.fillStyle = '#e2e8ee'; x.fillRect(gx - 6, gy - 6, gw + 12, gh + 6);
        const gg = x.createLinearGradient(gx, gy, gx + gw * 0.5, gy + gh); gg.addColorStop(0, lit ? '#fff0c8' : '#7ab4e6'); gg.addColorStop(0.5, lit ? '#f8c880' : '#2a5a9a'); gg.addColorStop(1, lit ? '#d8904a' : '#14305e'); x.fillStyle = gg; x.fillRect(gx, gy, gw, gh);
        if (cur) { x.fillStyle = curts[Math.floor(r() * curts.length)]; const cw = gw * (0.15 + r() * 0.3); x.fillRect(r() < 0.5 ? gx : gx + gw - cw, gy, cw, gh); x.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 5; k++) x.fillRect(gx + k * 12, gy, 3, gh); }
        if (!lit && r() < 0.6) { x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(gx + gw * 0.1, gy + gh); x.lineTo(gx + gw * 0.45, gy); x.lineTo(gx + gw * 0.62, gy); x.lineTo(gx + gw * 0.27, gy + gh); x.fill(); }
        x.fillStyle = '#e8eef2'; x.fillRect(gx + gw / 2 - 4, gy, 8, gh); hx.fillStyle = '#606060'; hx.fillRect(gx, gy, gw, gh); hx.fillStyle = '#d0d0d0'; hx.fillRect(gx + gw / 2 - 4, gy, 8, gh);
      } else { const gx = X + bw * 0.18, gw = bw * 0.64, gy = Y + dh * 0.22, gh = dh * 0.5;
        x.fillStyle = '#d8e0e8'; x.fillRect(gx - 7, gy - 7, gw + 14, gh + 14);
        const gg = x.createLinearGradient(gx, gy, gx + gw * 0.4, gy + gh); gg.addColorStop(0, lit ? '#fff0c8' : '#8ac4f0'); gg.addColorStop(0.55, lit ? '#f6c070' : '#2e62a8'); gg.addColorStop(1, lit ? '#d08a48' : '#163464'); x.fillStyle = gg; x.fillRect(gx, gy, gw, gh);
        if (!lit) { x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(gx + gw * 0.1, gy + gh); x.lineTo(gx + gw * 0.4, gy); x.lineTo(gx + gw * 0.55, gy); x.lineTo(gx + gw * 0.25, gy + gh); x.fill(); }
        hx.fillStyle = '#d8d8d8'; hx.fillRect(gx - 7, gy - 7, gw + 14, gh + 14); hx.fillStyle = '#505050'; hx.fillRect(gx, gy, gw, gh); }
      x.fillStyle = 'rgba(40,50,70,.18)'; x.fillRect(X, Y + dh - 10, bw, 10); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(X, Y, bw, 4); }
    K.blotch(x, W, H, r, 40, ['rgb(120,130,140)', 'rgb(255,255,255)'], 0.02, 0.05, 20, 80); }, { strength: 1.5 }); }
function bridgeTex() { return K.paint(THREE, 1024, 128, (x, hx, W, H) => { x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, W, H); hx.fillStyle = '#c0c0c0'; hx.fillRect(0, 0, W, H);
  const gg = x.createLinearGradient(0, 20, 0, 100); gg.addColorStop(0, '#5a92d0'); gg.addColorStop(0.4, '#1c3c70'); gg.addColorStop(1, '#0c1e40'); x.fillStyle = gg; x.fillRect(0, 22, W, 78);
  for (let i = 0; i < 16; i++) { x.fillStyle = '#e8eef2'; x.fillRect(i * 64, 22, 6, 78); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(i * 64 + 10, 100); x.lineTo(i * 64 + 30, 22); x.lineTo(i * 64 + 40, 22); x.lineTo(i * 64 + 20, 100); x.fill(); }
  hx.fillStyle = '#505050'; hx.fillRect(0, 22, W, 78); }, { strength: 1.5 }); }
function slabTexL({ base = '#c8c4bc', seed = 61, n = 3, joint = 'rgba(70,64,58,.55)' } = {}) {   // big concrete slabs
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), s = w / n; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = shade(base, 0.92 + r() * 0.12); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
    K.blotch(x, w, h, r, 90, ['rgb(80,80,80)', 'rgb(255,255,255)'], 0.04, 0.09, 10, 60);
    for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(40,40,40,.12)'; x.lineWidth = 14; x.beginPath(); const yy = r() * h; x.moveTo(0, yy); x.bezierCurveTo(w * 0.3, yy + 40, w * 0.6, yy - 30, w, yy + 10); x.stroke(); }
    x.strokeStyle = joint; hx.strokeStyle = '#202020'; x.lineWidth = hx.lineWidth = 5; for (let i = 0; i <= n; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } }, { strength: 1.4 }); }
function asphaltTex({ seed = 5 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = '#6e7078'; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 260, ['rgb(40,40,46)', 'rgb(140,140,150)'], 0.03, 0.08, 20, 120);
    for (let i = 0; i < 4000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.4)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.0 }); }
function grassTex({ base = '#4fa23a', seed = 7 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 120, ['rgb(40,100,30)', 'rgb(170,220,90)'], 0.06, 0.12, 20, 90);
    for (let i = 0; i < 4000; i++) { const px = r() * w, py = r() * h, l = 5 + r() * 8; x.strokeStyle = r() < 0.5 ? 'rgba(190,240,110,.25)' : 'rgba(20,70,20,.25)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - l); x.stroke(); } }, { strength: 1.2 }); }
function curtainTex({ glass = '#4a9ad8', glassD = '#1e4a8a', frame = '#e8eef2', band = null, cols = 6, rows = 8, seed = 17, lit = 0.1 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), cw = w / cols, rh = h / rows; x.fillStyle = frame; x.fillRect(0, 0, w, h); hx.fillStyle = '#e0e0e0'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < rows; j++) { const bh = band ? rh * 0.26 : rh * 0.12; if (band) { x.fillStyle = band; x.fillRect(0, j * rh + rh - bh, w, bh); }
      for (let i = 0; i < cols; i++) { const X = i * cw + 4, Y = j * rh + 4, Wd = cw - 8, Hh = rh - bh - 6;
        const g = x.createLinearGradient(X, Y, X + Wd * 0.4, Y + Hh); const k = 0.9 + r() * 0.25; g.addColorStop(0, shade(glass, 1.25 * k, 20)); g.addColorStop(0.55, shade(glass, k)); g.addColorStop(1, shade(glassD, k)); x.fillStyle = g; x.fillRect(X, Y, Wd, Hh);
        if (r() < lit) { x.fillStyle = 'rgba(255,250,235,.55)'; x.fillRect(X, Y, Wd, Hh * 0.5); }
        if (r() < 0.2) { x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(X, Y + Hh); x.lineTo(X + Wd * 0.5, Y); x.lineTo(X + Wd * 0.8, Y); x.lineTo(X + Wd * 0.3, Y + Hh); x.fill(); }
        hx.fillStyle = '#707070'; hx.fillRect(X, Y, Wd, Hh); } } }, { strength: 2.2 }); }
function panelTex({ base = '#f2f2ee', seed = 71 } = {}) {   // white aluminium cladding panels
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { x.fillStyle = shade(base, 0.96 + r() * 0.05); x.fillRect(i * 256 + 3, j * 128 + 3, 250, 122); }
    x.strokeStyle = 'rgba(90,96,104,.5)'; hx.strokeStyle = '#303030'; x.lineWidth = hx.lineWidth = 4; for (const c of [x, hx]) { for (let j = 0; j <= 4; j++) { c.beginPath(); c.moveTo(0, j * 128); c.lineTo(w, j * 128); c.stroke(); } for (let i = 0; i <= 2; i++) { c.beginPath(); c.moveTo(i * 256, 0); c.lineTo(i * 256, h); c.stroke(); } } }, { strength: 1.4 }); }
function deckTex() { return K.planks(THREE, { base: '#c09060', n: 12, seed: 81, nails: false, vary: 0.2 }); }
function steelDeckTex(base = '#7aa894') { return K.paint(THREE, 256, 256, (x, hx, w, h) => { const r = rng(83); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, ['rgb(60,80,70)', 'rgb(220,240,230)'], 0.05, 0.1, 10, 40); x.strokeStyle = 'rgba(30,40,40,.4)'; x.lineWidth = 3; x.strokeRect(2, 2, w - 4, h - 4); hx.strokeStyle = '#303030'; hx.lineWidth = 3; hx.strokeRect(2, 2, w - 4, h - 4); }, { strength: 1.2 }); }
function hazardTex() { return canvasTex(256, 32, (x, W, H) => { x.fillStyle = '#ffd21e'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a1e'; for (let i = -2; i < 12; i++) { x.beginPath(); x.moveTo(i * 28, H); x.lineTo(i * 28 + 14, H); x.lineTo(i * 28 + 30, 0); x.lineTo(i * 28 + 16, 0); x.fill(); } }); }

// ---------------- sea: one big plane, finest near the set origin, gentle animated swell ----------------
const SEA_U = {}; function seaU() { if (!SEA_U.uT) { SEA_U.uT = { value: 0 }; SEA_U.uC = { value: new THREE.Vector2(0, 0) }; } return SEA_U; }
const WAVE_GLSL = `uniform float uT; uniform vec2 uC;
float waveA(vec2 p){ return mix(0.42, 0.05, smoothstep(200.0, 460.0, length(p - uC))); }
float waveH(vec2 p){ return waveA(p) * (sin(p.x*0.21 + uT*1.1)*0.5 + sin(p.y*0.17 - uT*0.9)*0.4 + sin((p.x+p.y)*0.55 + uT*1.9)*0.12 + sin((p.x*0.8 - p.y)*0.9 + uT*2.6)*0.05); }
`;
// the same swell in JS (world x, z): bob boats and characters on it. cx, cz = the sea set's world origin
export function waveHeight(x, z, t, cx = 0, cz = 0) { const d = Math.hypot(x - cx, z - cz), u = clamp01((d - 200) / 260), A = 0.42 + (0.05 - 0.42) * u * u * (3 - 2 * u);
  return A * (Math.sin(x * 0.21 + t * 1.1) * 0.5 + Math.sin(z * 0.17 - t * 0.9) * 0.4 + Math.sin((x + z) * 0.55 + t * 1.9) * 0.12 + Math.sin((x * 0.8 - z) * 0.9 + t * 2.6) * 0.05); }
function seaMesh() { const U = seaU(), N = 380, half = 2300;
  const nrm = K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(9); for (let i = 0; i < 900; i++) { const cx = r() * w, cy = r() * h, rr = 6 + r() * 26; const g = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, `rgba(255,255,255,${0.15 + r() * 0.25})`); g.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = g; hx.beginPath(); hx.ellipse(cx, cy, rr * 1.8, rr, 0, 0, 7); hx.fill(); } }, { strength: 3.5 }).normalMap;
  const geo = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2); const p = geo.attributes.position, uv = geo.attributes.uv; const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2.1) * half;
  for (let i = 0; i < p.count; i++) { const x = f(p.getX(i)), z = f(p.getZ(i)); p.setXYZ(i, x, 0, z); uv.setXY(i, x / 9, -z / 9); } geo.computeBoundingSphere(); geo.boundingSphere.radius = half * 1.5;
  const m = new THREE.MeshStandardMaterial({ color: '#1690d0', roughness: 0.24, metalness: 0.0, normalMap: nrm, normalScale: new THREE.Vector2(0.7, 0.7), envMapIntensity: 1.0 });
  const UU = { ...U, uDeep: { value: new THREE.Color('#0a4aa0') }, uPort: { value: new THREE.Color('#1aa0b4') } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, UU);
    sh.vertexShader = WAVE_GLSL + 'varying float vDist;\nvarying vec3 vWP;\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      { vec3 wq = (modelMatrix * vec4(position, 1.0)).xyz; float e = 0.5, h0 = waveH(wq.xz);
        objectNormal = normalize(vec3(-(waveH(wq.xz + vec2(e, 0.0)) - h0) / e, 1.0, -(waveH(wq.xz + vec2(0.0, e)) - h0) / e)); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp0 = modelMatrix * vec4(transformed, 1.0); transformed.y += waveH(wp0.xz); vWP = wp0.xyz;`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vDist = -mvPosition.z;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_NORMALMAP\n vNormalMapUv += vec2(uT * 0.004, uT * 0.0025);\n#endif');
    sh.fragmentShader = 'uniform vec3 uDeep, uPort;\nuniform float uT;\nuniform vec2 uC;\nvarying float vDist;\nvarying vec3 vWP;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   diffuseColor.rgb = mix(diffuseColor.rgb, uPort, smoothstep(300.0, 520.0, length(vWP.xz - uC)));
   diffuseColor.rgb = mix(diffuseColor.rgb, uDeep, smoothstep(40.0, 420.0, vDist) * 0.85);
   vec2 q = vWP.xz * 0.32; q += vec2(sin(q.y * 1.3 + uT * 0.5), cos(q.x * 1.1 - uT * 0.4)) * 0.9;
   float w = sin(q.x * 1.7 + q.y * 0.6 + uT * 1.1) * sin(q.y * 1.9 - q.x * 0.4 - uT * 0.8);
   vec2 q2 = vWP.xz * 0.9 + vec2(uT * 0.3, -uT * 0.2); float w2 = sin(q2.x * 1.3 + sin(q2.y * 1.7)) * sin(q2.y * 1.1 + sin(q2.x * 1.5));
   float fade = 1.0 - smoothstep(18.0, 160.0, vDist);
   float l1 = abs(sin(q.x * 1.6 + q.y * 0.5 + uT * 0.9)), l2 = abs(sin(q2.x * 0.9 - q2.y * 0.7 + w * 0.8));
   float crest = ((1.0 - smoothstep(0.015, 0.07, l1)) * smoothstep(0.35, 0.85, w) * 0.7 + (1.0 - smoothstep(0.01, 0.05, l2)) * smoothstep(0.55, 0.95, w2) * 0.4) * fade;
   diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.97, 1.0), crest);
   diffuseColor.rgb *= 0.9 + 0.22 * smoothstep(-0.6, 0.8, w) * fade;`); };
  m.customProgramCacheKey = () => 'sea010';
  const mesh = new THREE.Mesh(geo, m); mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.userData.noInk = true; return mesh; }
// a foam band hugging a waterline loop, riding the same swell
let FOAMT = null;
function foamBand(loop, inner = 0.2, outer = 3, p, op = 0.9) { if (!FOAMT) FOAMT = K.foamTex(THREE, 6); const U = seaU();
  const pos = [], uv = [], idx = []; const n = loop.length; let s = 0;
  for (let i = 0; i <= n; i++) { const a = loop[(i - 1 + n) % n], b = loop[i % n], c = loop[(i + 1) % n]; if (i > 0) s += Math.hypot(b[0] - a[0], b[1] - a[1]);
    let tx = c[0] - a[0], tz = c[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; const nx = -tz, nz = tx;   // outward for the loop winding used here (starboard runs +x)
    for (const [d, v] of [[inner, 0], [outer, 1]]) { pos.push(b[0] + nx * d, 0.06, b[1] + nz * d); uv.push(s / 14, v); } }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshBasicMaterial({ map: FOAMT, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = WAVE_GLSL + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 wq = modelMatrix * vec4(transformed, 1.0); transformed.y += waveH(wq.xz); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    diffuseColor.a *= smoothstep(0.0, 0.25, vMapUv.y) * (1.0 - smoothstep(0.45, 1.0, vMapUv.y));`); };
  m.customProgramCacheKey = () => 'foam010';
  const mesh = new THREE.Mesh(g, m); mesh.userData.noInk = true; mesh.renderOrder = 2; mesh.frustumCulled = false; p.add(mesh); return mesh; }

// ---------------- the cruise liner (generic; ship-local: bow +x, centre x = 0, waterline y = 0) ----------------
// decks: hull top / deck 4 promenade 11.6, deck 5..11 = 14.9 + 2.9k, sun deck 12 = 35.2, deck 13 = 38.1, funnel top ~55
export const SHIP = { L: 270, beam: 36, hullTop: 11.6, decks: { 1: 1.8, 3: 8.3, 4: 11.6, 5: 14.9, 6: 17.8, 7: 20.7, 8: 23.6, 9: 26.5, 10: 29.4, 11: 32.3, 12: 35.2, 13: 38.1 },
  shellDoor: { x: [-34, -30], y: [1.8, 4.6], side: 1 }, gangDoor: { x: [6, 8.6], y: [8.3, 10.7], side: -1 } };
function lifeboat(T) { const g = new THREE.Group(); const hullM = T.lbHull, topM = T.lbTop, dark = T.dark;
  const h = add(new THREE.Mesh(new THREE.CapsuleGeometry(1.5, 7.0, 6, 16), hullM), 0, 0, 0, g); h.rotation.z = Math.PI / 2; h.scale.set(0.72, 1, 1.15);
  const c = add(new THREE.Mesh(new THREE.CapsuleGeometry(1.32, 5.6, 6, 16), topM), 0, 0.55, 0, g); c.rotation.z = Math.PI / 2; c.scale.set(0.78, 1, 1.12);
  for (const s of [-1, 1]) { box(4.6, 0.32, 0.08, dark, 0.2, 0.75, s * 1.38, g, 0.03); box(9.2, 0.14, 0.12, T.white, 0, -0.1, s * 1.72, g, 0.05); }
  box(1.6, 0.5, 1.3, topM, 1.8, 1.35, 0, g, 0.2); cyl(0.07, 0.07, 1.6, T.grey, -3.6, 1.6, 0, g, 6); cyl(0.07, 0.07, 1.6, T.grey, 3.6, 1.6, 0, g, 6);
  ink(g, 0.02); return g; }
function rib(T) { const g = new THREE.Group(); const tubeM = T.ribTube, hullM = T.ribHull;
  tube([[-3.0, 0.42, -1.05], [1.4, 0.42, -1.05], [2.9, 0.55, -0.4], [3.15, 0.6, 0], [2.9, 0.55, 0.4], [1.4, 0.42, 1.05], [-3.0, 0.42, 1.05]], 0.34, tubeM, g, false, 60, 12);
  for (const s of [-1, 1]) sph(0.34, tubeM, -3.0, 0.42, s * 1.05, g, 12, 8);
  const hl = { yb: -0.3, yt: 0.4, x0b: -2.9, x0t: -3.0, tipb: 2.4, tipt: 3.0, hw: (y) => 0.55 + (y + 0.3) * 0.6, bowLen: 2.2, eb: 1.3, et: 1.8, sternK: 0.95, sternLen: 0.3, mids: [-2, -1, 0, 0.6], xBow: 0.9, nBow: 8, nT: 4, bulge: 0 };
  const Ls = [-0.3, 0.1, 0.4].map(y => ({ y, pts: hullLoop(hl, y).pts })); add(new THREE.Mesh(loft(Ls, { tu: 2, tv: 1 }), hullM), 0, 0, 0, g);
  add(new THREE.Mesh(cap(Ls[2].pts, 0.3, 1), std('#3a4048', { roughness: 0.9 })), 0, 0, 0, g);
  box(0.8, 0.9, 0.7, T.white, 0.1, 0.75, 0, g, 0.08); const ws = box(0.08, 0.4, 0.66, std('#5a8ac0', { roughness: 0.1, transparent: true, opacity: 0.55 }), 0.52, 1.35, 0, g, 0.02); ws.rotation.z = 0.3;
  box(0.9, 0.5, 0.6, T.dark, -1.1, 0.55, 0, g, 0.1);
  const ob = new THREE.Group(); ob.position.set(-3.15, 0.45, 0); g.add(ob); box(0.55, 0.65, 0.45, std('#2a2c30', { roughness: 0.35 }), -0.1, 0.3, 0, ob, 0.12); cyl(0.07, 0.07, 0.9, T.dark, -0.1, -0.3, 0, ob, 8);
  for (const s of [-1, 1]) { const gl = tube([[-2.6, 0.62, s * 1.12], [-1, 0.66, s * 1.12], [1.2, 0.62, s * 1.12]], 0.025, T.rope, g); gl.castShadow = false; }
  ink(g, 0.014); return g; }
function anchor(p, x, y, z, s, T) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const pocket = add(new THREE.Mesh(new THREE.CircleGeometry(1.1, 20), std('#0c1226', { roughness: 0.9 })), 0, 0, s * 0.05, g); pocket.scale.set(1.3, 1, 1); if (s < 0) pocket.rotation.y = Math.PI;
  const m = std('#2a2c34', { metalness: 0.5, roughness: 0.5 }); box(0.35, 1.9, 0.3, m, 0, -0.2, s * 0.2, g, 0.06); const cr = box(1.7, 0.35, 0.32, m, 0, -1.1, s * 0.2, g, 0.08); for (const d of [-1, 1]) { const f = box(0.35, 0.8, 0.3, m, d * 0.75, -0.8, s * 0.22, g, 0.06); f.rotation.z = -d * 0.4; }
  ink(g, 0.02); return g; }

export function cruiseShip(THREE_, o = {}) { if (THREE_) THREE = THREE_;
  const g = new THREE.Group(); g.userData.name = 'cruiseShip';
  const T = { white: std('#eceff2', { roughness: 0.5 }), offW: std('#dfe4e8', { roughness: 0.55 }), navy: std('#1c2c5e', { roughness: 0.45 }), grey: std('#9aa2ac', { metalness: 0.4, roughness: 0.45 }), dark: std('#1a2230', { roughness: 0.4 }),
    lbHull: std('#ff7414', { roughness: 0.42 }), lbTop: std('#ff8a2a', { roughness: 0.45 }), ribTube: std('#ff5a1a', { roughness: 0.5 }), ribHull: std('#e8ecf0', { roughness: 0.4 }), rope: std('#e8d6a8', { roughness: 0.9 }),
    glass: new THREE.MeshStandardMaterial({ color: '#a8d8ea', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 1.4 }) };
  const hullT = memo('hull', hullTexShip), facT = memo('fac', () => facadeTex(51, true)), winT = memo('win', () => facadeTex(52, false)), brT = memo('br', bridgeTex), dkT = memo('dk', deckTex);
  const hullMat = texM(hullT, { roughness: 0.42, side: THREE.DoubleSide, envMapIntensity: 1.1 });
  const facM = texM(facT, { roughness: 0.5 }), winM = texM(winT, { roughness: 0.5 }), dkM = texM(dkT, { roughness: 0.7 });
  // ---- hull: loft with door holes (shell door starboard, gangway door port)
  const SD = SHIP.shellDoor, GD = SHIP.gangDoor;
  const mids = []; for (let x = -126; x <= 64; x += 6) mids.push(x); mids.push(SD.x[0], SD.x[1], GD.x[0], GD.x[1]); mids.sort((a, b) => a - b);
  const HP = { yb: -4, yt: 11.6, x0b: -128, x0t: -133, tipb: 127, tipt: 137, hw: (y) => 18 * (y < 0 ? 0.92 + 0.08 * (y + 4) / 4 : 1), bowLen: 62, eb: 1.35, et: 2.3, sternK: 0.88, sternLen: 7, mids: mids.filter(x => x > -126.5), xBow: 68, nBow: 22, nT: 8, bulge: 0.8 };
  const HY = [-4, -1.5, 0, SD.y[0], SD.y[1], 6.5, GD.y[0], GD.y[1], 11.6];
  const HL = HY.map(y => ({ y, pts: hullLoop(HP, y).pts }));
  const inDoor = (D, x, y, z) => x > D.x[0] && x < D.x[1] && y > D.y[0] && y < D.y[1] && Math.sign(z) === D.side && Math.abs(z) > 10;
  const hull = add(new THREE.Mesh(loft(HL, { tu: 32, tv: 16, v0: -4, skip: (x, y, z) => inDoor(SD, x, y, z) || inDoor(GD, x, y, z) }), hullMat), 0, 0, 0, g);
  const top = HL[HL.length - 1].pts; add(new THREE.Mesh(cap(top, 11.6, 4), texM(memo('steel', () => steelDeckTex('#6e9c8a')), { roughness: 0.8 })), 0, 0, 0, g);
  // bow bulwark (white rail band) on the forecastle
    const sbBow = top.filter(([x, z]) => x > 96 && z >= 0).sort((a, b) => a[0] - b[0]), pBow = top.filter(([x, z]) => x > 96 && z < 0).sort((a, b) => b[0] - a[0]);
  const bw = [...sbBow, ...pBow]; add(new THREE.Mesh(loft([{ y: 11.6, pts: bw }, { y: 12.7, pts: bw }], { open: true, tu: 4, tv: 1 }), std('#f2f4f6', { roughness: 0.5, side: THREE.DoubleSide })), 0, 0, 0, g);
  for (const s of [-1, 1]) { const w = (x) => hullLoop(HP, 8).w(x); anchor(g, 118, 8.4, s * (w(118) + 0.05), s, T); }
  // forecastle gear: windlasses, bollards, chain
  for (const s of [-1, 1]) { cyl(0.9, 0.9, 1.2, T.dark, 112, 12.2, s * 4, g, 16).rotation.x = Math.PI / 2; box(2.2, 1.0, 1.6, std('#2f6a8a'), 108, 12.1, s * 4, g, 0.1); for (const x of [100, 124]) { cyl(0.35, 0.35, 0.8, T.dark, x, 12.0, s * 7, g, 12); cyl(0.35, 0.35, 0.8, T.dark, x + 1.2, 12.0, s * 7, g, 12); } box(10, 0.15, 0.5, std('#3a3a40'), 117, 11.7, s * 3.2, g, 0.05); }
  // ---- deck 4 promenade (lifeboat deck), recessed, windows
  const P4 = plan(-122, 98, 15.6, 22, 3); add(new THREE.Mesh(loft([{ y: 11.6, pts: P4 }, { y: 14.9, pts: P4 }], { tu: 28.8, tv: 5.8, v0: 11.6 - 2.9 }), winM), 0, 0, 0, g);
  // ---- cabin blocks: decks 5-8 and 9-11 (balcony facades on the long sides, windows on the nose and stern)
  const mf = (xm) => (xm > 76 || xm < -118) ? 1 : 0;
  const PA = plan(-127, 104, 16.4, 26, 3), PB = plan(-112, 102, 16.4, 25, 3);
  add(new THREE.Mesh(loft([{ y: 14.9, pts: PA }, { y: 26.5, pts: PA }], { tu: 28.8, tv: 5.8, v0: 14.9, matFn: mf }), [facM, winM]), 0, 0, 0, g);
  add(new THREE.Mesh(loft([{ y: 26.5, pts: PB }, { y: 35.2, pts: PB }], { tu: 28.8, tv: 5.8, v0: 26.5 - 2.9, matFn: mf }), [facM, winM]), 0, 0, 0, g);
  add(new THREE.Mesh(cap(PA, 14.9, 4, true), T.white), 0, 0, 0, g); add(new THREE.Mesh(cap(PA, 26.5, 4), dkM), 0, 0, 0, g); add(new THREE.Mesh(cap(PB, 35.2, 4), dkM), 0, 0, 0, g);
  // balconies along the straight sides: slabs, glass rails with white top rails, dividers (instanced)
  const bx0 = -118, bx1 = 76, bl = bx1 - bx0, nb = Math.round(bl / 3.6);
  const divG = new THREE.BoxGeometry(0.14, 2.75, 1.75); const divs = new THREE.InstancedMesh(divG, T.white, nb * 7 * 2 + 14); let di = 0; const M4 = new THREE.Matrix4();
  for (let k = 0; k < 7; k++) { const yf = 14.9 + k * 2.9; const x0 = k >= 4 ? -108 : bx0;
    for (const s of [-1, 1]) { box(x1len(x0), 0.26, 1.8, T.white, (x0 + bx1) / 2, yf + 0.0, s * 17.3, g, 0.06); const gr = box(x1len(x0), 1.0, 0.06, T.glass, (x0 + bx1) / 2, yf + 0.62, s * 18.1, g, 0); gr.castShadow = false; gr.userData.noInk = true;
      box(x1len(x0), 0.08, 0.14, T.offW, (x0 + bx1) / 2, yf + 1.14, s * 18.1, g, 0.03);
      for (let i = 0; i <= Math.round((bx1 - x0) / 3.6); i++) { M4.makeTranslation(x0 + i * 3.6, yf + 1.5, s * 17.3); divs.setMatrixAt(di++, M4); } } }
  for (const s of [-1, 1]) { box(bx1 + 108, 0.26, 1.8, T.white, (bx1 - 108) / 2, 35.2, s * 17.3, g, 0.06); }
  divs.count = di; divs.castShadow = divs.receiveShadow = true; divs.userData.noInk = true; g.add(divs);
  function x1len(x0) { return bx1 - x0; }
  // aft terraces on top of decks 5-8 (stern), rails
  for (const s of [-1, 1]) { const gr = box(15, 1.0, 0.06, T.glass, -119.5, 27.1, s * 16.3, g, 0); gr.userData.noInk = true; } const gst = box(0.06, 1.0, 32.6, T.glass, -126.9, 27.1, 0, g, 0); gst.userData.noInk = true;
  // ---- bridge band round the nose of deck 11, bridge wings
  const nosePts = PB.filter(([x]) => x >= 76.5).map(([x, z]) => [x + 0.15 * (x - 77) / 25, z * 1.008]); nosePts.sort((a, b) => b[1] - a[1]);
  add(new THREE.Mesh(loft([{ y: 32.45, pts: nosePts }, { y: 35.0, pts: nosePts }], { open: true, tu: 16, tv: 2.55, v0: 32.45 }), texM(brT, { roughness: 0.3 })), 0, 0, 0, g);
  for (const s of [-1, 1]) { box(6, 2.9, 8.2, T.white, 87, 33.75, s * 16.6, g, 0.12); box(0.1, 1.6, 7.6, std('#1a3a6a', { roughness: 0.1, metalness: 0.3 }), 90.05, 34.0, s * 16.8, g, 0.02); box(6.2, 0.2, 8.6, T.navy, 87, 35.25, s * 16.6, g, 0.05); }
  // ---- deck 12/13 structures: forward block (bridge top, mast), aft block with the funnel, pool, slides
  const PF = plan(52, 96, 14.5, 20, 2), PAft = plan(-104, -34, 15, 4, 4);
  add(new THREE.Mesh(loft([{ y: 35.2, pts: PF }, { y: 41.0, pts: PF }], { tu: 28.8, tv: 5.8, v0: 35.2 }), winM), 0, 0, 0, g); add(new THREE.Mesh(cap(PF, 41.0, 4), T.offW), 0, 0, 0, g);
  add(new THREE.Mesh(loft([{ y: 35.2, pts: PAft }, { y: 38.1, pts: PAft }], { tu: 28.8, tv: 5.8, v0: 35.2 }), winM), 0, 0, 0, g); add(new THREE.Mesh(cap(PAft, 38.1, 4), dkM), 0, 0, 0, g);
  // windscreens along the sun deck
  for (const s of [-1, 1]) { const w = box(162, 1.4, 0.06, T.glass, -29, 35.9, s * 16.2, g, 0); w.userData.noInk = true; box(162, 0.1, 0.16, T.white, -29, 36.62, s * 16.2, g, 0.04); }
  // funnel (raked, white with a navy cap and a gold star roundel)
  const fl = []; for (let k = 0; k <= 4; k++) { const y = 38.1 + k * 4.4, sx = 1 - k * 0.05; const pts = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; pts.push([-68 - k * 1.6 + Math.cos(a) * 10 * sx * (Math.cos(a) < 0 ? 1.1 : 1), Math.sin(a) * 5.4 * sx]); } fl.push({ y, pts: pts.reverse() }); }
  // loop must turn the same way as plan(): starboard (+z) running +x
  const fun = add(new THREE.Mesh(loft(fl.slice(0, 4), { tu: 12, tv: 4 }), std('#f6f7f8', { roughness: 0.45 })), 0, 0, 0, g);
  add(new THREE.Mesh(loft(fl.slice(3), { tu: 12, tv: 4 }), std('#1c2c5e', { roughness: 0.4 })), 0, 0, 0, g);
  add(new THREE.Mesh(cap(fl[4].pts, 55.7, 4), std('#141418', { roughness: 0.9 })), 0, 0, 0, g);
  for (let i = 0; i < 3; i++) cyl(0.9, 0.9, 2.2, std('#3a3a40', { roughness: 0.6 }), -76 + i * 3, 56.6, 0, g, 14);
  const star = canvasTex(256, 256, (x, W) => { x.fillStyle = '#1c2c5e'; x.beginPath(); x.arc(W / 2, W / 2, 124, 0, 7); x.fill(); x.strokeStyle = '#f2c84a'; x.lineWidth = 10; x.beginPath(); x.arc(W / 2, W / 2, 104, 0, 7); x.stroke();
    x.fillStyle = '#f2c84a'; x.beginPath(); for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, rr = i % 2 ? 26 : 84; x.lineTo(W / 2 + Math.cos(a) * rr, W / 2 + Math.sin(a) * rr); } x.fill(); });
  for (const s of [-1, 1]) { const d = add(new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), std('#fff', { map: star, roughness: 0.4 })), -71.2, 47.5, s * 4.95, g); if (s < 0) d.rotation.y = Math.PI; d.castShadow = false; d.userData.noInk = true; d.rotation.x = 0; d.rotateY(s * -0.12); }
  // radar mast
  const mast = new THREE.Group(); mast.position.set(76, 41, 0); g.add(mast); cyl(0.6, 1.2, 9, T.white, 0, 4.5, 0, mast, 10); box(2, 0.5, 12, T.white, 0, 8.2, 0, mast, 0.1); cyl(0.25, 0.3, 4, T.white, 0, 11, 0, mast, 8);
  for (const s of [-1, 1]) { sph(1.3, T.white, 0, 9.8, s * 4.6, mast, 18, 12); } const radar = []; for (const y of [10.2, 12.8]) { const r = new THREE.Group(); r.position.set(0, y, 0); mast.add(r); box(0.4, 0.5, 6, T.dark, 0, 0, 0, r, 0.1); radar.push(r); }
  // pool, hot tubs, deck chairs, umbrellas
  const water = std('#2ad0ee', { roughness: 0.08, emissive: '#1aa8d8', emissiveIntensity: 0.25, envMapIntensity: 1.5 });
  box(24, 0.5, 13, T.white, 2, 35.3, 0, g, 0.1); box(23, 0.1, 12, water, 2, 35.56, 0, g, 0).userData.noInk = true;
  for (const [x, z] of [[-14, -4], [-14, 4], [18, 0]]) { cyl(2.4, 2.4, 0.8, T.white, x, 35.6, z, g, 24); cyl(2.05, 2.05, 0.1, water, x, 36.0, z, g, 24).userData.noInk = true; }
  const chairG = mergeGeometries([new THREE.BoxGeometry(1.9, 0.12, 0.7).translate(0, 0.35, 0), new THREE.BoxGeometry(0.8, 0.1, 0.7).rotateZ(0.7).translate(-1.0, 0.62, 0)]);
  const cushG = mergeGeometries([new THREE.BoxGeometry(1.15, 0.08, 0.6).translate(0.35, 0.45, 0), new THREE.BoxGeometry(0.7, 0.08, 0.6).rotateZ(0.7).translate(-0.98, 0.7, 0)]);
  const chairs = new THREE.InstancedMesh(chairG, T.white, 80), cush = new THREE.InstancedMesh(cushG, std('#1e7ad8', { roughness: 0.7 }), 80); let ci = 0; const Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1);
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) for (const row of [0, 1]) { const x = -26 + i * 2.6 + row * 1.3, z = s * (9 + row * 2.6); if (x > 30) continue; Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s > 0 ? Math.PI / 2 : -Math.PI / 2); M4.compose(new THREE.Vector3(x, 35.2, z), Q, S1); chairs.setMatrixAt(ci, M4); cush.setMatrixAt(ci, M4); ci++; }
  chairs.count = cush.count = ci; for (const m of [chairs, cush]) { m.castShadow = m.receiveShadow = true; m.userData.noInk = true; g.add(m); }
  const umC = ['#ffd23a', '#1e7ad8', '#ff5a4a']; for (let i = 0; i < 6; i++) { const x = -22 + i * 9, z = (i % 2 ? 1 : -1) * 12.6; cyl(0.06, 0.06, 2.4, T.grey, x, 36.4, z, g, 6); const u = add(new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.7, 8), std(umC[i % 3], { roughness: 0.6, side: THREE.DoubleSide })), x, 37.7, z, g); }
  // waterslides: a yellow tube from a tower on the aft block, a blue spiral
  const twr = new THREE.Group(); twr.position.set(-40, 38.1, 9); g.add(twr); cyl(2.2, 2.2, 12, std('#2a8ad8', { roughness: 0.4 }), 0, 6, 0, twr, 16); cyl(3, 3, 0.5, T.white, 0, 12.2, 0, twr, 16); cyl(3, 2.8, 2.2, std('#ffd23a', { roughness: 0.4 }), 0, 13.5, 0, twr, 16);
  tube([[-40, 50.5, 12], [-32, 49.5, 17.5], [-20, 48, 19.5], [-8, 46.5, 17], [-4, 45, 9], [-12, 43.5, 2], [-24, 42, -4], [-30, 40.5, -12], [-20, 39, -17.6], [-8, 37.8, -15], [-6, 36.6, -9]], 0.85, std('#ffc21a', { roughness: 0.35 }), g, false, 140, 12);
  const hel = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 5; hel.push([-40 + Math.cos(a) * 5.2, 50 - i * 0.3, 9 + Math.sin(a) * 5.2]); } tube(hel, 0.75, std('#1ea0ff', { roughness: 0.3 }), g, false, 160, 12);
  for (const [x, z, y] of [[-20, 15.5, 48], [-4, 9, 45], [-24, -4, 42], [-20, -15.5, 39]]) cyl(0.25, 0.25, y - 35.2, T.white, x, (y + 35.2) / 2 - 0.5, z, g, 8);
  // ---- lifeboats (deck 4, both sides) and the rescue boat on its davit
  const lb = lifeboat(T); const lifeboats = [];
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const b = lb.clone(); b.position.set(-88 + i * 20, 13.0, s * 16.9); g.add(b); lifeboats.push(b);
    for (const dx of [-3.6, 3.6]) { box(0.5, 3.4, 0.5, T.grey, -88 + i * 20 + dx, 13.3, s * 15.4, g, 0.06); } }
  const davRib = rib(T); davRib.position.set(-38, 12.2, 17.2); g.add(davRib); box(0.4, 3.2, 0.4, T.grey, -38, 13.4, 15.4, g, 0.05); box(0.4, 0.4, 2.6, T.grey, -38, 15.0, 16.6, g, 0.05);
  // ---- shell door (starboard, low): lit bay, a hinged door panel that opens down into a platform, pilot ladder
  const bay = (D, s, lit = true) => { const [xa, xb] = D.x, [ya, yb] = D.y, cx = (xa + xb) / 2, w = xb - xa, h = yb - ya, d = 5, zf = s * 18, zc = s * (18 - d / 2);
    const wall = std('#aeb8c4', { roughness: 0.7 }); box(w + 0.3, 0.2, d, std('#8a929c', { roughness: 0.7 }), cx, ya - 0.1, zc, g, 0); box(w + 0.3, 0.2, d, wall, cx, yb + 0.1, zc, g, 0);
    box(w + 0.3, h + 0.4, 0.2, wall, cx, (ya + yb) / 2, s * (18 - d), g, 0); for (const xx of [xa - 0.1, xb + 0.1]) box(0.2, h + 0.4, d, wall, xx, (ya + yb) / 2, zc, g, 0);
    const lp = box(w * 0.7, 0.04, 0.5, glowMat('#fff4dc', 0.9), cx, yb - 0.03, s * (18 - 1.4), g, 0); lp.castShadow = false; box(w * 0.7, 0.04, 0.5, glowMat('#fff4dc', 0.9), cx, yb - 0.03, s * (18 - 3.4), g, 0).castShadow = false;
    if (lit) pointLight(null, '#fff0d8', 5, 9, cx, yb - 0.4, s * (18 - 1.8), g);
    for (let i = 0; i < 3; i++) box(0.8, 0.6, 0.8, std(['#2a6ad0', '#e8a83a', '#8a929c'][i]), xa + 0.6 + i * 0.25, ya + 0.3 + i * 0.6 * (i === 2 ? 0 : 1), s * (18 - d + 0.7 + (i === 2 ? 1.0 : 0)), g, 0.05);
    box(0.06, 1.0, d - 0.6, std('#e8c83a', { metalness: 0.4, roughness: 0.4 }), xb - 0.12, ya + 1.0, s * (18 - d / 2), g, 0.02);
    const hz = add(new THREE.Mesh(new THREE.PlaneGeometry(w, 0.25), std('#fff', { map: hazardTex(), roughness: 0.6 })), cx, ya + 0.005, s * (18 - 0.2), g); hz.rotation.x = -Math.PI / 2; hz.castShadow = false;
    // frame proud of the hull, lifejacket rack and ring buoy inside
    for (const [fx, fy, fw, fh] of [[cx, yb + 0.15, w + 0.6, 0.3], [xa - 0.15, (ya + yb) / 2, 0.3, h], [xb + 0.15, (ya + yb) / 2, 0.3, h]]) box(fw, fh, 0.25, T.white, fx, fy, zf + s * 0.08, g, 0.04);
    for (let i = 0; i < 5; i++) box(0.36, 0.5, 0.16, std('#ff6a1a', { roughness: 0.7 }), xa + 0.5 + i * 0.6, ya + 1.6, s * (18 - d + 0.2), g, 0.06);
    const rb = add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 8, 20), std('#ff5a1a', { roughness: 0.5 })), xb - 0.25, ya + 1.5, s * (18 - 2.5), g); rb.rotation.y = Math.PI / 2;
    return { cx, zf }; };
  const sb = bay(SD, 1); const pivot = new THREE.Group(); pivot.position.set(sb.cx, SD.y[0], 18); g.add(pivot);
  const panel = new THREE.Group(); pivot.add(panel); const pw = SD.x[1] - SD.x[0] - 0.1, ph = SD.y[1] - SD.y[0] - 0.05;
  box(pw, ph, 0.25, T.navy, 0, ph / 2, 0.125, panel, 0.04); const pin = add(new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.1, ph - 0.1), std('#8a929c', { roughness: 0.75 })), 0, ph / 2, -0.005, panel); pin.rotation.y = Math.PI;
  const hz2 = add(new THREE.Mesh(new THREE.PlaneGeometry(pw, 0.25), std('#fff', { map: hazardTex(), roughness: 0.6 })), 0, ph - 0.15, -0.01, panel); hz2.rotation.y = Math.PI; hz2.castShadow = false;
  const rails = new THREE.Group(); panel.add(rails); const rM = std('#f4f6f8', { roughness: 0.4, metalness: 0.3 });
  for (const sx of [-1, 1]) { for (const yy of [0.4, 1.4, ph - 0.1]) cyl(0.04, 0.04, 1.05, rM, sx * (pw / 2 - 0.08), yy, -0.55, rails, 6).rotation.x = Math.PI / 2; const rl = cyl(0.035, 0.035, ph - 0.3, rM, sx * (pw / 2 - 0.08), ph / 2 + 0.1, -1.05, rails, 6); }
  const ladder = new THREE.Group(); ladder.position.set(0.6, ph, 0.1); panel.add(ladder); for (const lx of [-0.25, 0.25]) cyl(0.025, 0.025, 2.6, T.rope, lx, 0, 1.3, ladder, 5).rotation.x = Math.PI / 2; for (let i = 0; i < 6; i++) box(0.62, 0.05, 0.12, std('#a8743a'), 0, -0.02, 0.4 + i * 0.4, ladder, 0.01);
  const openDoor = (k) => { pivot.rotation.x = k * Math.PI / 2; rails.visible = ladder.visible = k > 0.85; };
  // a rescue RIB alongside, launched
  const wRib = rib(T); wRib.position.set(sb.cx + 1, 0.0, 24.5); wRib.rotation.y = Math.PI; g.add(wRib);
  // gangway door (port side, deck 3): lit bay, door slid open
  const gb = bay(GD, -1, false);
  // ---- waterline foam
  foamBand(HL[2].pts, -0.3, 3.2, g, 0.85);
  ink(g, 0.02);
  g.traverse(m => { if (m.isMesh && m.userData.ink && m.parent && m.parent.material === T.glass) m.visible = false; });
  openDoor(o.doorOpen ?? 1);
  g.userData = { name: 'cruiseShip', decks: SHIP.decks, hullTop: 11.6, sunDeck: 35.2, lifeboats, radar, rescueRib: wRib, davitRib: davRib, openDoor, doorPivot: pivot,
    shellDoor: { sill: [sb.cx, SD.y[0], 18], platformTip: [sb.cx, SD.y[0], 18 + ph], hole: SD }, gangDoor: { sill: [(GD.x[0] + GD.x[1]) / 2, GD.y[0], -18], hole: GD },
    update: (t) => { radar.forEach((r, i) => (r.rotation.y = t * (1.4 + i * 0.6))); } };
  return g; }

// ---------------- the sailboat (~8.2 m, boat-local: bow +x, waterline y = 0, deck 1.0, cockpit sole 0.62) ----------------
function boatHullTex() { return K.paint(THREE, 1024, 256, (x, hx, W, H) => { const r = rng(91), Y = (y) => H - (y + 0.55) / 1.6 * H;   // v: y -0.55 .. 1.05
  x.fillStyle = '#e8e8e2'; x.fillRect(0, 0, W, H); hx.fillStyle = '#909090'; hx.fillRect(0, 0, W, H);
  x.fillStyle = '#1e3a8a'; x.fillRect(0, Y(0.08), W, H - Y(0.08)); x.fillStyle = '#d8302a'; x.fillRect(0, Y(0.2), W, Y(0.08) - Y(0.2));
  x.fillStyle = '#1e5ab8'; x.fillRect(0, Y(0.78), W, Y(0.55) - Y(0.78)); x.fillStyle = '#f2c84a'; x.fillRect(0, Y(0.5), W, 4);
  for (let i = 0; i < 26; i++) { const px = r() * W, py = Y(0.3 + r() * 0.6); x.fillStyle = `rgba(90,80,60,${0.06 + r() * 0.08})`; x.fillRect(px, py, 3 + r() * 6, 18 + r() * 40); }   // rust streaks, scuffs
  K.blotch(x, W, Y(0.25), r, 30, ['rgb(120,120,110)', 'rgb(255,255,255)'], 0.03, 0.06, 10, 50); }, { strength: 1 }); }
function nonSkidTex() { return K.paint(THREE, 256, 256, (x, hx, w, h) => { x.fillStyle = '#ecebe4'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(150,150,140,.25)'; x.fillRect(i * 16 + 4, j * 16 + 4, 8, 8); hx.fillStyle = '#c0c0c0'; hx.fillRect(i * 16 + 4, j * 16 + 4, 8, 8); } }, { strength: 1.2 }); }
export function sailboat(THREE_, o = {}) { if (THREE_) THREE = THREE_;
  const g = new THREE.Group(); g.userData.name = 'sailboat';
  const white = std('#e6e6e0', { roughness: 0.4 }), teak = std('#b07a44', { roughness: 0.7 }), steel = std('#d8dce2', { metalness: 0.85, roughness: 0.25 }), navy = std('#1e3a8a', { roughness: 0.5 }), dark = std('#1a1e26', { roughness: 0.4 });
  const HP = { yb: -0.55, yt: 1.0, x0b: -3.55, x0t: -4.05, tipb: 3.2, tipt: 4.15, hw: (y) => 1.0 + 0.42 * clamp01((y + 0.55) / 1.0) - 0.04 * clamp01((y - 0.6) / 0.4), bowLen: 3.8, eb: 1.5, et: 1.9, sternK: 0.9, sternLen: 0.35, mids: [-3.4, -3, -2.5, -2, -1.5, -1, -0.5, 0], xBow: 0.25, nBow: 10, nT: 6, bulge: 0.05 };
  const HL = [-0.55, -0.15, 0.25, 0.6, 1.0].map(y => ({ y, pts: hullLoop(HP, y).pts }));
  add(new THREE.Mesh(loft(HL, { tu: 8.4, tv: 1.6, v0: -0.55 }), texM(boatHullTex(), { roughness: 0.32, side: THREE.DoubleSide, envMapIntensity: 1.1 })), 0, 0, 0, g);
  const keel = box(1.2, 1.1, 0.2, navy, -0.6, -0.95, 0, g, 0.08);
  const top = HL[4].pts, CK = { x: [-3.55, -1.55], z: 0.72, sole: 0.62 };
  const ckHole = [[CK.x[0], -CK.z], [CK.x[1], -CK.z], [CK.x[1], CK.z], [CK.x[0], CK.z]];
  const ns = nonSkidTex(); add(new THREE.Mesh(cap(top, 1.0, 0.5, false, [ckHole]), texM(ns, { roughness: 0.8 })), 0, 0, 0, g);
  tube(top.map(([x, z]) => [x, 1.05, z]), 0.045, teak, g, true, 120, 5);
  // cockpit well: sole (teak), walls, benches, coamings, tiller
  const cw = CK.x[1] - CK.x[0], cx = (CK.x[0] + CK.x[1]) / 2;
  add(new THREE.Mesh(new THREE.BoxGeometry(cw, 0.06, CK.z * 2), texM(K.planks(THREE, { base: '#b88850', n: 8, seed: 93, nails: false }), { roughness: 0.75 })), cx, CK.sole - 0.03, 0, g);
  for (const s of [-1, 1]) { box(cw, 0.4, 0.05, white, cx, CK.sole + 0.18, s * CK.z, g, 0.01); box(cw - 0.2, 0.06, 0.42, teak, cx - 0.1, 0.97, s * (CK.z - 0.22), g, 0.02); box(cw - 0.2, 0.36, 0.05, white, cx - 0.1, 0.78, s * (CK.z - 0.44), g, 0.01);
    box(cw + 1.3, 0.28, 0.08, white, cx + 0.6, 1.14, s * (CK.z + 0.08), g, 0.03); box(cw + 1.3, 0.04, 0.14, teak, cx + 0.6, 1.3, s * (CK.z + 0.08), g, 0.01); }
  box(0.05, 0.4, CK.z * 2, white, CK.x[0], CK.sole + 0.18, 0, g, 0.01); box(0.05, 0.4, CK.z * 2, white, CK.x[1], CK.sole + 0.18, 0, g, 0.01);
  const til = box(1.3, 0.06, 0.06, teak, -3.45, 1.16, 0, g, 0.02); til.rotation.z = 0.12; cyl(0.05, 0.05, 0.5, dark, -4.05, 0.9, 0, g, 8);
  // cabin trunk with windows, companionway, sprayhood, handrails, hatch
  const PC = plan(-1.55, 1.4, 0.92, 0.9, 0.15, 10, 3), PC2 = PC.map(([x, z]) => [x - 0.03, z * 0.9]);
  add(new THREE.Mesh(loft([{ y: 1.0, pts: PC }, { y: 1.62, pts: PC2 }], { tu: 3, tv: 1 }), white), 0, 0, 0, g); add(new THREE.Mesh(cap(PC2, 1.62, 0.5), texM(ns, { roughness: 0.8 })), 0, 0, 0, g);
  for (const s of [-1, 1]) { for (const [x, l] of [[-0.75, 0.9], [0.35, 0.7]]) { const w = box(l, 0.17, 0.05, dark, x, 1.34, s * 0.9, g, 0.06); w.rotation.x = s * 0.1; } box(1.6, 0.05, 0.05, teak, -0.3, 1.7, s * 0.6, g, 0.02); }
  box(0.05, 0.42, 0.6, std('#4a2e1a', { roughness: 0.6 }), -1.57, 1.25, 0, g, 0.01); box(0.55, 0.08, 0.55, std('#d8e0e8', { roughness: 0.2, metalness: 0.2 }), 0.65, 1.66, 0, g, 0.03);
  const hood = add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.25, 14, 1, false, 0, Math.PI), std('#1e5ab8', { roughness: 0.75, side: THREE.DoubleSide })), -1.3, 1.62, 0, g); hood.rotation.set(Math.PI / 2, 0, Math.PI / 2, 'ZYX'); hood.scale.set(0.85, 1, 1);
  // pulpit, pushpit, stanchions and lifelines
  const sP = []; for (let x = -3.6; x <= 2.6; x += 1.05) sP.push(x);
  const wAt = (x) => hullLoop(HP, 1.0).w(x) - 0.12;
  for (const s of [-1, 1]) { const pts = sP.map(x => [x, 1.0, s * wAt(x)]); for (const [x, y, z] of pts) cyl(0.018, 0.018, 0.62, steel, x, 1.31, z, g, 6);
    for (const hh of [1.32, 1.6]) { const ln = polyTube([[-3.75, hh, s * wAt(-3.75)], ...pts.map(([x, , z]) => [x, hh, z]), [3.0, hh, s * wAt(3.0)]], 0.012, std('#e8ecf0', { metalness: 0.6, roughness: 0.3 }), g); ln.userData.noInk = true; } }
  tube([[2.9, 1.62, -0.72], [3.55, 1.68, -0.38], [3.85, 1.7, 0], [3.55, 1.68, 0.38], [2.9, 1.62, 0.72]], 0.025, steel, g, false, 30, 6);
  for (const s of [-1, 1]) cyl(0.022, 0.022, 0.66, steel, 3.55, 1.34, s * 0.4, g, 6); cyl(0.022, 0.022, 0.66, steel, 3.85, 1.34, 0, g, 6);
  tube([[-3.6, 1.62, -1.0], [-4.0, 1.66, -0.7], [-4.08, 1.66, 0], [-4.0, 1.66, 0.7], [-3.6, 1.62, 1.0]], 0.025, steel, g, false, 30, 6);
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 8, 20), std('#ff5a1a', { roughness: 0.5 })), -3.95, 1.35, 0.72, g); ring.rotation.y = 0.5; for (let i = 0; i < 4; i++) { const b = box(0.1, 0.17, 0.2, white, -3.95 + Math.cos(i * Math.PI / 2) * 0.3 * 0.45, 1.35 + Math.sin(i * Math.PI / 2) * 0.3, 0.72, g, 0.02); b.rotation.y = 0.5; }
  // outboard motor on the transom, jerry cans, fenders
  const ob = new THREE.Group(); ob.position.set(-4.25, 0.75, -0.45); g.add(ob); box(0.55, 0.5, 0.42, std('#2a2c30', { roughness: 0.3 }), -0.1, 0.3, 0, ob, 0.14); box(0.4, 0.05, 0.42, std('#e8302a', { roughness: 0.4 }), -0.1, 0.12, 0, ob, 0.01); cyl(0.06, 0.07, 0.8, dark, -0.05, -0.35, 0, ob, 8); box(0.3, 0.12, 0.14, dark, 0.0, -0.75, 0, ob, 0.05);
  for (const [z, c] of [[0.35, '#e8302a'], [-0.35, '#e8302a']]) box(0.32, 0.4, 0.2, std(c, { roughness: 0.45 }), -3.2, CK.sole + 0.2, z, g, 0.05);
  for (const x of [-2.2, 0.4]) { const f = cyl(0.09, 0.09, 0.42, std('#2a5ab8', { roughness: 0.5 }), x, 0.42, 1.44, g, 12); polyTube([[x, 0.63, 1.44], [x, 1.32, 1.3]], 0.01, std('#e8e0c8'), g).userData.noInk = true; }
  // mast, boom, rigging, mainsail (userData.sail) and jib on a pivot so damage can lean them
  const rig = new THREE.Group(); rig.position.set(0.7, 1.62, 0); g.add(rig);
  cyl(0.07, 0.085, 8.6, std('#e4e8ec', { metalness: 0.7, roughness: 0.3 }), 0, 4.3, 0, rig, 10); box(0.12, 0.08, 1.4, steel, 0, 6.0, 0, rig, 0.02);
  const boom = cyl(0.06, 0.06, 4.1, std('#e4e8ec', { metalness: 0.7, roughness: 0.3 }), -2.05, 1.0, 0, rig, 8); boom.rotation.z = Math.PI / 2;
  const wire = std('#40444c', { metalness: 0.6, roughness: 0.4 }); const rigLines = [];
  const ln = (a, b) => { const l = polyTube([a, b], 0.01, wire, rig); l.userData.noInk = true; rigLines.push(l); };
  ln([0, 8.5, 0], [3.2, -0.55, 0]); ln([0, 8.5, 0], [-4.7, -0.6, 0]); for (const s of [-1, 1]) { ln([0, 8.3, 0], [0, 6.0, s * 0.7]); ln([0, 6.0, s * 0.7], [0.05, -0.6, s * 1.25]); ln([0, 5.9, 0], [0.25, -0.6, s * 1.2]); }
  const sailT = K.sailTex(THREE, { base: '#e6dfcc', seams: 6, seed: 95, patch: true });
  const sailM = std('#ffffff', { ...sailT, side: THREE.DoubleSide, roughness: 0.85, normalScale: new THREE.Vector2(0.5, 0.5) });
  const mkSail = (nu, nv) => { const gg = new THREE.BufferGeometry(); const pos = new Float32Array((nu + 1) * (nv + 1) * 3), uv = []; const idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) uv.push(i / nu, j / nv);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); return gg; };
  const main = add(new THREE.Mesh(mkSail(10, 14), sailM), 0, 0, 0, rig); const jib = add(new THREE.Mesh(mkSail(8, 12), sailM), 0, 0, 0, rig); main.userData.noInk = jib.userData.noInk = true;
  // cockpit flood water (rises with damage)
  const flood = add(new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.1, CK.z * 2 - 0.1), std('#3ab8d8', { roughness: 0.1, transparent: true, opacity: 0.7, depthWrite: false })), cx, CK.sole + 0.01, 0, g); flood.rotation.x = -Math.PI / 2; flood.userData.noInk = true; flood.castShadow = false;
  function setDamage(k = 0, t = 0) {   // 0 = trim sailing; 1 = mast leaning, main collapsed onto the boom, jib torn and flogging, water in the cockpit
    rig.rotation.z = -0.14 * k; rig.rotation.x = 0.06 * k;
    const P = main.geometry.attributes.position, nu = 10, nv = 14;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, id = j * (nu + 1) + i;
      const hv = v * (1 - 0.55 * k); const x = -(3.85 * u) * (1 - v * 0.93) - 0.06; let y = 1.1 + 7.2 * hv; let z = 0.38 * Math.sin(Math.PI * u) * (1 - v * 0.6) * (1 - k * 0.5) - k * (1.5 * v * v + 0.5 * v) * (0.6 + 0.4 * u);
      z += k * (Math.sin(t * 7 + u * 5 + v * 9) * 0.22 * (0.3 + v) + Math.sin(u * 13 + v * 7) * 0.18); y += k * Math.sin(u * 9 + v * 11 + t * 3) * 0.12 * v;
      P.setXYZ(id, x, y, z); } P.needsUpdate = true; main.geometry.computeVertexNormals();
    const J = jib.geometry.attributes.position, ju = 8, jv = 12;
    for (let j = 0; j <= jv; j++) for (let i = 0; i <= ju; i++) { const u = i / ju, v = j / jv, id = j * (ju + 1) + i;
      const lx = 3.0 - 2.75 * v * 0.92, ly = -0.35 + 8.0 * v * 0.92, cx2 = -0.55, cy2 = 0.2, cz2 = 0.75;   // luff along the forestay, clew aft
      let x = lx + (cx2 - lx) * u * (1 - v), y = ly + (cy2 - ly) * u * (1 - v), z = cz2 * u * (1 - v) + 0.25 * Math.sin(Math.PI * u) * (1 - v);
      if (k > 0) { // halyard gone: the jib slides half way down the forestay and its clew drags over the side in the water
        const lx2 = 3.0 - 2.75 * v * 0.92 * (1 - 0.5 * k), ly2 = -0.35 + 8.0 * v * 0.92 * (1 - 0.5 * k); const ck = [cx2 + 2.4 * k, cy2 - 2.0 * k, cz2 + 1.1 * k];
        x = lx2 + (ck[0] - lx2) * u * (1 - v); y = ly2 + (ck[1] - ly2) * u * (1 - v) - k * 0.5 * Math.sin(Math.PI * u) * (1 - v); z = ck[2] * u * (1 - v) + 0.25 * Math.sin(Math.PI * u) * (1 - v);
        z += k * Math.sin(t * 6 + u * 7 + v * 5) * 0.18 * u; y += k * Math.sin(u * 11 + v * 9 + t * 4) * 0.1; }
      J.setXYZ(id, x, y, z); } J.needsUpdate = true; jib.geometry.computeVertexNormals();
    flood.position.y = CK.sole + 0.01 + 0.2 * k; flood.visible = k > 0.05; }
  setDamage(o.damage || 0);
  ink(g, 0.012);
  foamBand(HL[1].pts.map(([x, z]) => [x, z * 1.05]), -0.1, 1.2, g, 0.8);
  g.userData = { name: 'sailboat', deckY: 1.0, cockpitSole: CK.sole, cabinTop: 1.62, sail: main, jib, mast: rig, flood, setDamage,
    spots: { cockpitAft: [-3.05, CK.sole, 0], cockpitFwd: [-1.95, CK.sole, 0], foredeck: [2.3, 1.0, 0], cabinTop: [0.0, 1.62, 0], sideDeckS: [-0.4, 1.0, 1.15] } };
  return g; }

// ---------------- small things: gulls, palms, flags, kiosks, carts ----------------
function gull(p, s = 1) { const g = new THREE.Group(); p.add(g); g.scale.setScalar(s); const w = toonMat('#ffffff', 0.15), gr = toonMat('#9aa4b4', 0.1), dk = toonMat('#2a2c34', 0.05);
  const b = sph(0.16, w, 0, 0, 0, g, 10, 8); b.scale.set(2.6, 1, 1); sph(0.11, w, 0.36, 0.06, 0, g, 8, 6); const bk = add(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 6), toonMat('#ffb21e', 0.2)), 0.52, 0.05, 0, g); bk.rotation.z = -Math.PI / 2;
  const tl = box(0.24, 0.03, 0.2, gr, -0.42, 0.02, 0, g, 0.01);
  const wing = (s) => { const pv = new THREE.Group(); pv.position.set(0.02, 0.06, s * 0.1); g.add(pv); const sh = new THREE.Shape(); sh.moveTo(0.12, 0); sh.lineTo(0.08, 0.42); sh.lineTo(-0.02, 0.85); sh.lineTo(-0.16, 0.8); sh.lineTo(-0.12, 0.35); sh.lineTo(-0.16, 0); sh.closePath();
    const m = add(new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshToonMaterial({ color: '#f4f6f8', side: THREE.DoubleSide, emissive: '#303438' })), 0, 0, 0, pv); m.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    const tip = add(new THREE.Mesh(new THREE.ShapeGeometry((() => { const t = new THREE.Shape(); t.moveTo(0.05, 0.6); t.lineTo(-0.02, 0.85); t.lineTo(-0.16, 0.8); t.lineTo(-0.13, 0.6); t.closePath(); return t; })()), new THREE.MeshToonMaterial({ color: '#2a2c34', side: THREE.DoubleSide })), 0, 0.002 * s, 0, pv); tip.rotation.x = m.rotation.x; return pv; };
  const wl = wing(1), wr = wing(-1); ink(g, 0.006); return { g, wl, wr }; }
let LEAFT = null; function leafTex() { if (LEAFT) return LEAFT; LEAFT = canvasTex(512, 128, (x, W, H) => { x.clearRect(0, 0, W, H); const r = rng(97);
  for (let i = 0; i < 70; i++) { const u = 10 + i * 7, len = (H * 0.48) * Math.sin(Math.PI * Math.min(1, (u + 30) / (W + 20))) * (0.8 + r() * 0.25); for (const s of [-1, 1]) {
    x.strokeStyle = ['#2f8a2a', '#3ea232', '#57b83a', '#277a26'][Math.floor(r() * 4)]; x.lineWidth = 6; x.beginPath(); x.moveTo(u, H / 2); x.quadraticCurveTo(u + 14, H / 2 + s * len * 0.5, u + 26, H / 2 + s * len); x.stroke(); } }
  x.strokeStyle = '#a8c050'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); }); return LEAFT; }
let TRUNKT = null; function trunkTex() { if (TRUNKT) return TRUNKT; TRUNKT = K.paint(THREE, 128, 128, (x, hx, w, h) => { x.fillStyle = '#9a7a56'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const y = i * 32; const gr = x.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, '#c4a47a'); gr.addColorStop(0.7, '#8a6a48'); gr.addColorStop(1, '#5a4430'); x.fillStyle = gr; x.fillRect(0, y, w, 32);
    const hg = hx.createLinearGradient(0, y, 0, y + 32); hg.addColorStop(0, '#e0e0e0'); hg.addColorStop(1, '#303030'); hx.fillStyle = hg; hx.fillRect(0, y, w, 32); } }, { strength: 2 }); return TRUNKT; }
function palm(p, x, y0, z, h = 9, seed = 1) { const r = rng(seed), g = new THREE.Group(); g.position.set(x, y0, z); p.add(g);
  const a = r() * Math.PI * 2, lean = 0.6 + r() * 1.4, dx = Math.cos(a) * lean, dz = Math.sin(a) * lean;
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(dx * 0.15, h * 0.35, dz * 0.15), new THREE.Vector3(dx * 0.55, h * 0.7, dz * 0.55), new THREE.Vector3(dx, h, dz)]);
  const tg = new THREE.TubeGeometry(curve, 16, 0.2, 8, false); const pp = tg.attributes.position, uv = tg.attributes.uv;
  for (let i = 0; i < pp.count; i++) { const u = uv.getX(i); uv.setXY(i, uv.getY(i), u * h / 0.5); } // u around, v along (rings)
  const T = trunkTex(); const tm = std('#ffffff', { map: T.map, normalMap: T.normalMap, roughness: 0.85 }); const trunk = add(new THREE.Mesh(tg, tm), 0, 0, 0, g);
  cyl(0.34, 0.42, 0.5, std('#8a6a48', { roughness: 0.9 }), 0, 0.25, 0, g, 10);
  const crown = new THREE.Group(); crown.position.set(dx, h, dz); g.add(crown); sph(0.36, std('#7a8a3a', { roughness: 0.8 }), 0, 0.05, 0, crown, 10, 8);
  for (let i = 0; i < 5; i++) sph(0.15, std('#6a4a22', { roughness: 0.6 }), Math.cos(i * 1.3) * 0.28, -0.25, Math.sin(i * 1.3) * 0.28, crown, 8, 6);
  const lm = new THREE.MeshStandardMaterial({ map: leafTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7, color: '#ffffff' });
  const n = 13; for (let i = 0; i < n; i++) { const L = 3.4 + r() * 1.3, fg = new THREE.PlaneGeometry(L, 1.3, 10, 2).rotateX(-Math.PI / 2).translate(L / 2, 0, 0); const P = fg.attributes.position; const droop = 0.1 + r() * 0.07, lift = 0.6 + r() * 0.5;
    for (let k = 0; k < P.count; k++) { const xx = P.getX(k), zz = P.getZ(k); P.setY(k, lift * xx / L * 1.6 - droop * xx * xx - Math.abs(zz) * 0.35); } fg.computeVertexNormals();
    const f = add(new THREE.Mesh(fg, lm), 0, 0, 0, crown); f.rotation.y = i / n * Math.PI * 2 + r() * 0.3; f.rotation.z = (r() - 0.4) * 0.3; f.userData.noInk = true; f.castShadow = true; }
  trunk.userData.noInk = false; return g; }
function flag(p, x, y0, z, kind, h = 12) { const g = new THREE.Group(); g.position.set(x, y0, z); p.add(g); cyl(0.07, 0.09, h, std('#e8ecf0', { metalness: 0.7, roughness: 0.3 }), 0, h / 2, 0, g, 8); sph(0.14, std('#e0b84a', { metalness: 0.8, roughness: 0.3 }), 0, h + 0.1, 0, g);
  const t = canvasTex(380, 200, (c, W, H) => { if (kind === 'us') { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#c8202a'; c.fillRect(0, i * H / 13, W, H / 13 + 1); } c.fillStyle = '#1e2c6e'; c.fillRect(0, 0, W * 0.4, H * 7 / 13); c.fillStyle = '#ffffff'; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { c.beginPath(); c.arc(10 + i * 24 + (j % 2 ? 12 : 0), 8 + j * 11.5, 3.2, 0, 7); c.fill(); } }
    else { c.fillStyle = kind; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.beginPath(); for (let u = 0; u <= W; u += 10) c.lineTo(u, H * 0.55 + Math.sin(u * 0.03) * 22); c.stroke(); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(W * 0.3, H * 0.32, 26, 0, 7); c.fill(); } });
  const fg = new THREE.PlaneGeometry(3.0, 1.6, 12, 2); const P = fg.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getX(i) + 1.5) / 3; P.setZ(i, Math.sin(u * 7 + 0.5) * 0.18 * u); } fg.computeVertexNormals();
  const f = add(new THREE.Mesh(fg, std('#fff', { map: t, side: THREE.DoubleSide, roughness: 0.7 })), 1.55, h - 0.9, 0, g); f.userData.noInk = true; return g; }
function kiosk(p, x, y0, z, ry, col) { const g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = ry; p.add(g); const w = std('#f4f4f0', { roughness: 0.5 }), c = std(col, { roughness: 0.45 });
  box(2.6, 1.0, 2.2, w, 0, 0.5, 0, g, 0.06); for (const s of [-1, 1]) box(0.12, 1.4, 2.2, w, s * 1.24, 1.7, 0, g, 0.03); box(2.6, 1.4, 0.12, w, 0, 1.7, -1.04, g, 0.03);
  const gl = box(2.4, 1.3, 0.04, std('#8ad0f0', { roughness: 0.05, transparent: true, opacity: 0.4, depthWrite: false }), 0, 1.68, 1.05, g, 0); gl.userData.noInk = true;
  box(3.2, 0.3, 2.9, c, 0, 2.55, 0.2, g, 0.08); box(3.3, 0.08, 3.0, w, 0, 2.74, 0.2, g, 0.03); box(2.4, 0.06, 0.6, std('#d8d8d0'), 0, 1.03, 1.3, g, 0.02);
  const aw = canvasTex(256, 64, (x, W, H) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : col; x.fillRect(i * 32, 0, 32, H); } }); const a = add(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7), std('#fff', { map: aw, side: THREE.DoubleSide })), 0, 2.15, 1.9, g); a.rotation.x = -0.6;
  monitorBox(g, 0.5, 1.15, 0.6); ink(g, 0.012); return g; }
function monitorBox(p, x, y, z) { box(0.5, 0.34, 0.05, std('#1c1e22'), x, y + 0.2, z, p, 0.02); const s = add(new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), glowMat('#7ac8ff', 0.8)), x, y + 0.2, z + 0.03, p); s.castShadow = false; }
function luggageCart(p, x, y0, z, ry, seed) { const r = rng(seed), g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = ry; p.add(g); const m = std('#c8ccd2', { metalness: 0.7, roughness: 0.35 });
  box(2.2, 0.08, 1.0, m, 0, 0.45, 0, g, 0.02); for (const sx of [-1, 1]) { box(0.06, 1.3, 1.0, m, sx * 1.07, 1.1, 0, g, 0.01); for (const sz of [-1, 1]) { const w = cyl(0.16, 0.16, 0.08, std('#1a1a1e'), sx * 0.8, 0.17, sz * 0.48, g, 12); w.rotation.x = Math.PI / 2; } }
  const cols = ['#e8302a', '#1e5ab8', '#2a2c30', '#f2c84a', '#7a3ab8', '#2a9a6a', '#ff8a3a', '#c8c8c4'];
  let px = -0.9; while (px < 0.9) { const w = 0.25 + r() * 0.2, h = 0.55 + r() * 0.3; box(w, h, 0.42 + r() * 0.2, std(cols[Math.floor(r() * cols.length)], { roughness: 0.45 }), px + w / 2, 0.49 + h / 2, (r() - 0.5) * 0.3, g, 0.05); px += w + 0.04; }
  for (let i = 0; i < 2; i++) { const w = 0.5, h = 0.24; box(0.7, h, 0.45, std(cols[Math.floor(r() * cols.length)], { roughness: 0.45 }), -0.5 + i * 0.9, 1.4, 0, g, 0.05); }
  ink(g, 0.01); return g; }
function crowdBarrier(p, x0, x1, z, y0) { const m = std('#c8ccd2', { metalness: 0.75, roughness: 0.3 }); const n = Math.max(1, Math.round((x1 - x0) / 2.2));
  for (let i = 0; i < n; i++) { const g = new THREE.Group(); g.position.set(x0 + (i + 0.5) * (x1 - x0) / n, y0, z); p.add(g); box(2.1, 0.05, 0.05, m, 0, 1.1, 0, g, 0.01); box(2.1, 0.05, 0.05, m, 0, 0.25, 0, g, 0.01);
    for (let k = 0; k < 9; k++) box(0.025, 0.85, 0.025, m, -0.95 + k * 0.24, 0.68, 0, g, 0); for (const s of [-1, 1]) { box(0.05, 1.12, 0.05, m, s * 1.04, 0.56, 0, g, 0.01); box(0.05, 0.05, 0.7, m, s * 1.04, 0.03, 0, g, 0.01); } ink(g, 0.008); } }
function waterBarrier(p, x, y0, z, ry, col) { const g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = ry; p.add(g); const m = std(col, { roughness: 0.55 });
  const sh = new THREE.Shape(); sh.moveTo(-0.3, 0); sh.lineTo(0.3, 0); sh.lineTo(0.26, 0.3); sh.lineTo(0.12, 0.45); sh.lineTo(0.12, 0.95); sh.lineTo(-0.12, 0.95); sh.lineTo(-0.12, 0.45); sh.lineTo(-0.26, 0.3); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }).translate(0, 0, -0.95).rotateY(Math.PI / 2); add(new THREE.Mesh(geo, m), 0, 0, 0, g); ink(g, 0.01); return g; }
function cone(p, x, y0, z) { const g = new THREE.Group(); g.position.set(x, y0, z); p.add(g); box(0.4, 0.04, 0.4, std('#1a1a1e'), 0, 0.02, 0, g, 0.01); cyl(0.04, 0.16, 0.7, std('#ff5a1a', { roughness: 0.5 }), 0, 0.39, 0, g, 12); cyl(0.105, 0.125, 0.12, std('#f4f4f4'), 0, 0.45, 0, g, 12); ink(g, 0.008); return g; }
function bollard(p, x, y0, z) { const g = new THREE.Group(); g.position.set(x, y0, z); p.add(g); const m = std('#24262c', { roughness: 0.5, metalness: 0.3 }); box(1.0, 0.12, 1.0, m, 0, 0.06, 0, g, 0.03); cyl(0.32, 0.36, 0.7, m, 0, 0.45, 0, g, 16); cyl(0.46, 0.46, 0.14, m, 0, 0.84, 0, g, 16);
  cyl(0.33, 0.33, 0.06, std('#ffd21e', { roughness: 0.5 }), 0, 0.6, 0, g, 16); ink(g, 0.01); return g; }

// ---------------- cars: sedan / taxi / suv (front +x), FBI SUV with hidden red/blue grille + dash lights ----------------
const PLATE = (seed) => canvasTex(256, 128, (x, W, H) => { const r = rng(seed); x.fillStyle = '#f8f8f4'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1e3a8a'; x.lineWidth = 6; x.strokeRect(4, 4, W - 8, H - 8);
  x.fillStyle = '#e8902a'; x.beginPath(); x.arc(W / 2, H / 2 + 4, 20, 0, 7); x.fill(); x.fillStyle = '#1e3a8a'; x.font = '800 58px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const L = 'ABCDEFGHJKLMNPRSTVWXYZ'; x.fillText(L[Math.floor(r() * 22)] + L[Math.floor(r() * 22)] + L[Math.floor(r() * 22)] + ' ' + Math.floor(r() * 9) + Math.floor(r() * 9) + L[Math.floor(r() * 22)], W / 2, H / 2 + 6); });
const CARS = { sedan: { L: 4.9, W: 1.86, hgt: 0.92, roof: 1.46, wr: 0.34, rs: 0.72, ws: 0.92, c1o: 1.25, trunk: 0.85 }, taxi: { L: 4.9, W: 1.86, hgt: 0.92, roof: 1.46, wr: 0.34, rs: 0.72, ws: 0.92, c1o: 1.25, trunk: 0.85 },
  suv: { L: 5.3, W: 2.04, hgt: 1.16, roof: 1.95, wr: 0.42, rs: 0.1, ws: 0.6, c1o: 1.5, trunk: 0.12 }, van: { L: 5.1, W: 1.98, hgt: 1.0, roof: 1.82, wr: 0.36, rs: 0.14, ws: 1.05, c1o: 1.0, trunk: 0.12 } };
export function car(o = {}) { if (o.THREE) THREE = o.THREE;
  const g = new THREE.Group(), fbi = !!o.fbi, type = o.type || (fbi ? 'suv' : 'sedan'), seed = o.seed || (fbi ? 77 : 7), C = CARS[type];
  const L = C.L, Wd = C.W, hgt = C.hgt, roof = C.roof, base = C.wr * 0.85, body = o.color || (fbi ? '#23272f' : type === 'taxi' ? '#ffc21a' : '#c8302a');
  const ext = (sh, w) => new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 12 }).translate(0, 0, -w / 2);
  const paintM = fbi ? new THREE.MeshPhysicalMaterial({ color: body, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 2.2 }) : std(body, { roughness: 0.28, metalness: 0.25, envMapIntensity: 1.1 }), dark = std('#1a1c22', { roughness: 0.5 }), trim = std(fbi ? '#0c0c10' : '#2a2c32', { roughness: 0.45 }), chrome = std('#d8dce2', { metalness: 0.9, roughness: 0.2 });
  const prof = new THREE.Shape(); prof.moveTo(-L / 2, base); prof.lineTo(-L / 2, hgt - 0.06); prof.quadraticCurveTo(-L / 2 + 0.04, hgt + 0.04, -L / 2 + 0.3, hgt + 0.04); prof.lineTo(L / 2 - 1.0, hgt + 0.02);
  if (type === 'suv') { prof.quadraticCurveTo(L / 2 - 0.05, hgt + 0.0, L / 2, hgt - 0.12); } else prof.quadraticCurveTo(L / 2 - 0.1, hgt - 0.04, L / 2, hgt - 0.26); prof.lineTo(L / 2, base); prof.closePath();
  add(new THREE.Mesh(ext(prof, Wd - 0.16), paintM), 0, 0, 0, g);
  const rs = C.rs, c0 = -L / 2 + C.trunk, c1 = L / 2 - C.c1o, wsRun = C.ws;
  const cb = new THREE.Shape(); cb.moveTo(c0, hgt); cb.lineTo(c0 + rs, roof); cb.lineTo(c1 - wsRun, roof); cb.lineTo(c1, hgt); cb.closePath();
  add(new THREE.Mesh(ext(cb, Wd - 0.36), fbi ? paintM : std(o.roofC || body, { roughness: 0.28, metalness: 0.3 })), 0, 0, 0, g);
  const glass = std(fbi ? '#162232' : '#1e2c44', { roughness: 0.04, metalness: 0.7, envMapIntensity: 2.0 });
  const wsh = new THREE.Shape(); wsh.moveTo(c0 + 0.1, hgt + 0.08); wsh.lineTo(c0 + rs + 0.06, roof - 0.08); wsh.lineTo(c1 - wsRun - 0.04, roof - 0.08); wsh.lineTo(c1 - 0.12, hgt + 0.08); wsh.closePath();
  for (const s of [-1, 1]) { const m = add(new THREE.Mesh(new THREE.ShapeGeometry(wsh), glass), 0, 0, s * (Wd / 2 - 0.07), g); if (s < 0) m.rotation.y = Math.PI, m.scale.x = -1;
    const pil = type === 'sedan' || type === 'taxi' ? [(c0 + c1) / 2 - 0.05] : [(c0 + c1) / 2 + 0.25, c0 + 0.95]; for (const px of pil) box(0.1, roof - hgt - 0.06, 0.02, trim, px, (roof + hgt) / 2, s * (Wd / 2 - 0.055), g, 0); }
  for (const s of [-1, 1]) box(c1 - c0 - 0.1, 0.035, 0.03, std(fbi ? '#6a707c' : '#c8ccd2', { metalness: 0.85, roughness: 0.25 }), (c0 + c1) / 2, hgt + 0.08, s * (Wd / 2 - 0.06), g, 0.01);
  const wsLen = Math.hypot(wsRun, roof - hgt), wsTilt = Math.atan2(wsRun, roof - hgt);
  const ws = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.5, wsLen - 0.06), glass), c1 - wsRun / 2 + 0.02, (hgt + roof) / 2, 0, g); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-wsTilt);
  const rLen = Math.hypot(rs, roof - hgt), rTilt = Math.atan2(rs, roof - hgt);
  const bw = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.5, rLen - 0.1), glass), c0 + rs / 2 - 0.02, (hgt + roof) / 2 + 0.02, 0, g); bw.rotation.set(0, -Math.PI / 2, 0); bw.rotateX(-rTilt);
  const wr = C.wr; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wx = sx * (L / 2 - (type === 'suv' ? 0.95 : 0.85)), wz = sz * (Wd / 2 - 0.15);
    const tyre = cyl(wr, wr, 0.27, std('#18181c', { roughness: 0.85 }), wx, wr, wz, g, 24); tyre.rotation.x = Math.PI / 2;
    const rim = cyl(wr * 0.62, wr * 0.62, 0.28, fbi ? std('#3a3e46', { metalness: 0.8, roughness: 0.3 }) : chrome, wx, wr, wz, g, 20); rim.rotation.x = Math.PI / 2;
    const hub = cyl(0.06, 0.06, 0.3, dark, wx, wr, wz, g, 10); hub.rotation.x = Math.PI / 2; add(new THREE.Mesh(new THREE.TorusGeometry(wr + 0.07, 0.05, 6, 16, Math.PI), trim), wx, wr + 0.01, sz * Wd / 2, g); }
  box(0.14, 0.28, Wd - 0.06, trim, L / 2 + 0.05, base + 0.12, 0, g, 0.06); box(0.14, 0.28, Wd - 0.06, trim, -L / 2 - 0.05, base + 0.12, 0, g, 0.06);
  const gH = type === 'suv' ? 0.36 : 0.16; const grille = box(0.06, gH, Wd * 0.56, fbi ? std('#0c0c10', { metalness: 0.6, roughness: 0.3 }) : std('#2a2c32', { roughness: 0.4, metalness: 0.5 }), L / 2 + 0.03, hgt - 0.12 - gH / 2, 0, g, 0.02);
  if (type === 'suv') for (let i = 0; i < 3; i++) box(0.07, 0.03, Wd * 0.54, fbi ? std('#2a2c32', { metalness: 0.8, roughness: 0.25 }) : chrome, L / 2 + 0.05, hgt - 0.18 - i * 0.12, 0, g, 0.01);
  const head = glowMat('#fff6e0', 1.3), tail = glowMat('#ff2a1a', 1.1);
  for (const s of [-1, 1]) { box(0.06, 0.12, 0.36, head, L / 2 + 0.03, hgt - 0.16, s * (Wd / 2 - 0.26), g, 0.02).castShadow = false; box(0.06, type === 'suv' ? 0.4 : 0.18, 0.22, tail, -L / 2 - 0.03, hgt - 0.12, s * (Wd / 2 - 0.18), g, 0.02).castShadow = false;
    box(0.16, 0.12, 0.16, std(o.roofC || body, { roughness: 0.3 }), c1 - 0.1, hgt + 0.12, s * (Wd / 2 + 0.05), g, 0.03);
    for (const dx of [-0.15, 0.8]) box(0.16, 0.035, 0.03, fbi ? std('#2a2c32') : chrome, (c0 + c1) / 2 + dx - 0.45, hgt - 0.12, s * (Wd / 2 + 0.0), g, 0.01);
    if (type === 'suv') { box(L * 0.55, 0.04, 0.06, fbi ? dark : chrome, (c0 + c1) / 2, roof + 0.05, s * (Wd / 2 - 0.3), g, 0.01); box(1.6, 0.06, 0.18, dark, -0.2, base + 0.05, s * (Wd / 2 + 0.05), g, 0.02); } }
  const seam = std('#202228', { roughness: 0.6 }); for (const s of [-1, 1]) for (const dx of [c1 + 0.05, (c0 + c1) / 2 + (type === 'suv' ? 0.25 : -0.05), type === 'suv' ? c0 + 0.95 : c0 + 0.05]) box(0.014, hgt - base - 0.12, 0.01, seam, dx, (hgt + base) / 2, s * (Wd / 2 + 0.002), g, 0);
  const pr = add(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), std('#fff', { map: PLATE(seed), roughness: 0.4 })), -L / 2 - 0.125, base + 0.4, 0, g); pr.rotation.y = -Math.PI / 2;
  if (type === 'taxi') { const tt = canvasTex(256, 64, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a1e'; x.font = '800 44px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TAXI', W / 2, H / 2 + 3); });
    const sg = box(0.28, 0.24, 0.9, std('#fff', { roughness: 0.4 }), (c0 + rs + c1 - wsRun) / 2, roof + 0.16, 0, g, 0.04); for (const s of [-1, 1]) { const d = add(new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.2), std('#fff', { map: tt })), (c0 + rs + c1 - wsRun) / 2, roof + 0.16, 0, g); d.rotation.y = s * Math.PI / 2; d.position.x += s * 0.145; }
    const ck = canvasTex(512, 32, (x, W, H) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#1a1a1e' : '#ffffff'; x.fillRect(i * 16, j * 16, 16, 16); } });
    for (const s of [-1, 1]) { const d = add(new THREE.Mesh(new THREE.PlaneGeometry(L * 0.7, 0.1), std('#fff', { map: ck })), 0, hgt - 0.22, s * (Wd / 2 + 0.012), g); if (s < 0) d.rotation.y = Math.PI; d.castShadow = false; d.userData.noInk = true; } }
  if (fbi) {   // hidden lights: red (left, -z) and blue (right, +z) in the grille and behind the windscreen, a push-bar-free clean black SUV
    const lens = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15, roughness: 0.15 });
    const gR = lens('#ff2030'), gB = lens('#2050ff'), dR = lens('#ff2030'), dB = lens('#2050ff');
    for (const [z, m] of [[-0.42, gR], [0.42, gB]]) for (const dy of [0, -0.13]) box(0.04, 0.06, 0.2, m, L / 2 + 0.085, hgt - 0.2 + dy, z, g, 0.01).castShadow = false;
    const dash = new THREE.Group(); dash.position.set(c1 - wsRun + 0.12, roof - 0.12, 0); g.add(dash); box(0.1, 0.07, 0.42, dR, 0, 0, -0.25, dash, 0.02).castShadow = false; box(0.1, 0.07, 0.42, dB, 0, 0, 0.25, dash, 0.02).castShadow = false;
    for (const s of [-1, 1]) box(0.06, 0.05, 0.12, s < 0 ? gR : gB, c1 - 0.1, hgt + 0.12, s * (Wd / 2 + 0.13), g, 0.01).castShadow = false;   // mirror repeaters
    const pR = new THREE.PointLight('#ff2a3a', 0, 10, 1.4), pB = new THREE.PointLight('#2a5aff', 0, 10, 1.4); pR.position.set(L / 2 + 0.6, hgt, -0.6); pB.position.set(L / 2 + 0.6, hgt, 0.6); g.add(pR, pB);
    g.userData.bar = { R: [gR, dR], B: [gB, dB], pR, pB, ph: o.ph || 0 }; }
  ink(g, 0.012); g.traverse(m => { if (m.isMesh && m.userData.ink) m.castShadow = false; });
  g.traverse(m => { if (m.isMesh && m.material && m.material.envMapIntensity > 1) m.material.userData.env = m.material.envMapIntensity; });
  g.userData.dims = { L, W: Wd, roof }; return g; }
// pulse the FBI lights (k = 0 off .. 1 on): smooth red/blue alternation, the dash pair at double rate
export function flash(c, t, k = 1) { const b = c.userData.bar; if (!b) return; const a = 0.5 + 0.5 * Math.sin((t * 1.6 + b.ph) * Math.PI * 2), R = a ** 3, B = (1 - a) ** 3;
  const a2 = 0.5 + 0.5 * Math.sin((t * 3.2 + b.ph) * Math.PI * 2), r2 = a2 ** 4, b2 = (1 - a2) ** 4;
  b.R[0].emissiveIntensity = 0.15 + 8 * R * k; b.B[0].emissiveIntensity = 0.15 + 8 * B * k; b.R[1].emissiveIntensity = 0.15 + 7 * r2 * k; b.B[1].emissiveIntensity = 0.15 + 7 * b2 * k;
  b.pR.intensity = 14 * R * k; b.pB.intensity = 14 * B * k; }

// ---------------- the set: open sea (around the origin) + Miami cruise port (x 560 .. 1000) ----------------
export function buildSea(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'seaPort';
  const sea = seaMesh(); g.add(sea);
  const A = new THREE.Group(), P = new THREE.Group(), M4 = new THREE.Matrix4(); A.userData.name = 'sea'; P.userData.name = 'port'; g.add(A, P);
  const birds = [];
  // ===== (a) open sea =====
  const boat = sailboat(THREE); A.add(boat); boat.userData.setDamage(0.85, 0);
  const ship = cruiseShip(THREE, { doorOpen: 1 }); ship.position.set(0, 0, -60); A.add(ship);
  // Cuba: hazy green ridges far over the bow (x +1550), a pale beach line, a few white specks of houses
  const cuba = canvasTex(4096, 512, (x, W, H) => { const r = rng(131); x.clearRect(0, 0, W, H);
    const ridge = (amp, n, lit, dark, y0) => { const pts = [[0, H]]; let px = -40; while (px < W + 60) { pts.push([px, y0 - amp * (0.35 + r() * 0.65)]); px += W / n * (0.6 + r() * 0.8); pts.push([px, y0 - amp * r() * 0.3]); px += W / n * (0.3 + r() * 0.4); } pts.push([W + 60, H]);
      x.fillStyle = dark; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill();
      for (let i = 1; i < pts.length - 2; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; if (by < ay) continue; x.fillStyle = lit; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(ax + (bx - ax) * 0.25, H); x.lineTo(ax - (ax - pts[i - 1][0]) * 0.3, H); x.closePath(); x.fill(); } };
    ridge(260, 6, '#b4d4c8', '#a2c8c0', 330); ridge(170, 10, '#8cc49a', '#76b48a', 420); ridge(90, 16, '#6cb86e', '#58a45e', 470);
    for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,255,250,.75)'; x.fillRect(r() * W, 440 + r() * 30, 4 + r() * 6, 3 + r() * 3); }
    x.fillStyle = '#efe4c0'; x.fillRect(0, 486, W, 10);
    const fog = x.createLinearGradient(0, 120, 0, H); fog.addColorStop(0, 'rgba(214,234,246,.2)'); fog.addColorStop(1, 'rgba(214,234,246,.55)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = fog; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; });
  const cm = add(new THREE.Mesh(new THREE.PlaneGeometry(5200, 170), basic({ map: cuba, transparent: true, depthWrite: false })), 2050, 78, 0, A); cm.rotation.y = -Math.PI / 2; cm.castShadow = cm.receiveShadow = false; cm.userData.noInk = true; cm.renderOrder = -5;
  // a distant freighter for scale
  const fr = new THREE.Group(); fr.position.set(-420, 0, -820); A.add(fr); { const hm = std('#b8302a', { roughness: 0.6 }); box(150, 9, 24, hm, 0, 3, 0, fr, 1); box(150, 2, 24.2, std('#1a1e26'), 0, -0.2, 0, fr, 0.5); box(18, 16, 22, std('#f2f2ee'), -60, 15, 0, fr, 0.5); box(4, 10, 4, std('#e8a020'), -64, 26, 0, fr, 0.3);
    const cc = ['#1e5ab8', '#e8302a', '#2a9a6a', '#f2a82a', '#7a3ab8', '#e8e8e8', '#18708a']; const r = rng(141); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) box(12, 2.6 * (1 + Math.floor(r() * 3)), 7.2, std(cc[Math.floor(r() * 7)], { roughness: 0.6 }), -36 + i * 13, 8.5 + 2.6, -8 + j * 8, fr, 0.2); ink(fr, 0.01); }
  // gulls round the boat and the ship
  for (let i = 0; i < 12; i++) { const b = gull(A, 1.1); const r = rng(150 + i); birds.push({ ...b, c: [r() * 50 - 25, 9 + r() * 26, -30 + r() * 30], rad: 10 + r() * 28, sp: (0.18 + r() * 0.2) * (r() < 0.5 ? -1 : 1), ph: r() * 7 }); }
  // ===== (b) Miami cruise port =====
  const T = { conc: slabTexL({ base: '#beb6aa', n: 3 }), conc2: slabTexL({ base: '#bab4aa', seed: 62, n: 2 }), asph: asphaltTex(), grass: grassTex(), panel: panelTex(),
    glassT: curtainTex({ glass: '#5ab4e8', glassD: '#1e5a9a', frame: '#f4f6f8', cols: 6, rows: 5, seed: 171, lit: 0.05 }) };
  const QY = 2.5;   // quay top
  // land: port island, quay wall, the city across the bay
  tbox(560, 6, 150, T.conc2, 12, 790, QY - 3, -75, P, { lam: true });                      // island (z -150..0)
  tbox(460, 0.06, 26, T.conc, 7.5, 790, QY + 0.02, -12, P, { lam: true });                // quay apron slabs
  tbox(460, 0.06, 10, T.asph, 8, 790, QY + 0.03, -29, P, { lam: true });                  // terminal road
  const qw = tbox(560, 6.5, 0.7, T.conc2, 6, 790, -0.75, -0.3, P, { color: '#b8b2a8' });   // quay face
  const yel = std('#ffd21e', { roughness: 0.6 }), wht = std('#f4f2ea', { roughness: 0.6 });
  box(460, 0.02, 0.22, yel, 790, QY + 0.06, -1.6, P, 0); for (let x = 570; x < 1010; x += 7) box(3.5, 0.02, 0.14, wht, x, QY + 0.065, -29, P, 0);
  box(460, 0.02, 0.16, wht, 790, QY + 0.065, -24.3, P, 0);
  for (let x = 572; x < 1010; x += 12) { bollard(P, x, QY, -0.9); const f = cyl(0.55, 0.55, 2.6, std('#1a1a1e', { roughness: 0.8 }), x + 6, QY - 1.3, 0.35, P, 14); }
  // grass verges and palms between road and terminal
  tbox(460, 0.3, 4, T.grass, 4, 790, QY + 0.15, -36, P, { roughness: 0.95 });
  box(460, 0.32, 0.25, std('#e8e4dc'), 790, QY + 0.16, -33.9, P, 0.03);
  const palms = []; for (const x of [664, 676, 688, 730, 742, 766, 778, 792, 806]) palms.push(palm(P, x, QY + 0.3, -36 + (x % 3) * 0.3, 8.5 + (x % 5) * 0.5, x));
  for (const [x, z] of [[600, -16], [612, -20], [826, -18], [840, -14], [960, -40], [975, -38]]) { box(2.4, 0.6, 2.4, std('#e8e4dc', { roughness: 0.5 }), x, QY + 0.3, z, P, 0.08); palms.push(palm(P, x, QY + 0.6, z, 7.5 + (x % 4), x + 3)); }
  // ---- terminal: glass hall with a white wave roof, columns, atrium with the TERMINAL sign
  const TX0 = 655, TX1 = 795, TZF = -40, TZB = -76;
  tbox(TX1 - TX0, 13.4, TZF - TZB - 1, T.panel, 4, (TX0 + TX1) / 2, QY + 6.7, (TZF + TZB) / 2 - 0.5, P);
  const gw = tbox(TX1 - TX0, 13, 0.4, T.glassT, 12, (TX0 + TX1) / 2, QY + 6.5, TZF, P, { roughness: 0.15, metalness: 0.2, envMapIntensity: 1.4, tileY: 13 });
  box(TX1 - TX0, 0.5, 1.2, std('#f4f6f8'), (TX0 + TX1) / 2, QY + 5.2, TZF + 0.5, P, 0.08); box(TX1 - TX0, 0.4, 1.0, std('#f4f6f8'), (TX0 + TX1) / 2, QY + 10.4, TZF + 0.4, P, 0.08);
  tbox(TX1 - TX0 + 0.4, 2.6, 0.6, T.panel, 4, (TX0 + TX1) / 2, QY + 14.3, TZF - 0.1, P);
  const rsh = new THREE.Shape(); const Yb = (z) => QY + 13.5 + 2.2 * Math.sin(Math.PI * (z - TZB + 4) / 46);
  const zs = []; for (let i = 0; i <= 24; i++) zs.push(TZB - 4 + i * 46 / 24); rsh.moveTo(-zs[0], Yb(zs[0])); zs.forEach(z => rsh.lineTo(-z, Yb(z) + 0.35 + 0.9 * Math.sin(Math.PI * (z - TZB + 4) / 46))); [...zs].reverse().forEach(z => rsh.lineTo(-z, Yb(z)));
  const rg = new THREE.ExtrudeGeometry(rsh, { depth: TX1 - TX0 + 10, bevelEnabled: false, curveSegments: 4 }); rg.rotateY(Math.PI / 2); rg.translate(TX0 - 5, 0, 0);
  const roofT = K.paint(THREE, 256, 256, (x, hx, w, h) => { x.fillStyle = '#e2e6ea'; x.fillRect(0, 0, w, h); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(80,90,100,.35)'; x.fillRect(i * 64, 0, 3, h); hx.fillStyle = '#ffffff'; hx.fillRect(i * 64, 0, 4, h); } }, { strength: 1.5 });
  const ruv = rg.attributes.uv; for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getX(i) / 6, ruv.getY(i) / 6);
  add(new THREE.Mesh(rg, texM(roofT, { roughness: 0.55, color: '#e8ecf0' })), 0, 0, 0, P);
  for (let x = TX0; x <= TX1; x += 12) { const zc = TZF + 4.5; cyl(0.32, 0.36, Yb(zc) - QY, std('#f4f6f8', { roughness: 0.4 }), x, QY + (Yb(zc) - QY) / 2, zc, P, 14); }
  const atr = new THREE.Group(); atr.position.set(711, QY, -45); P.add(atr);
  tbox(20, 20, 10, curtainTex({ glass: '#3aa8e0', glassD: '#164a8a', frame: '#e8f0f4', cols: 5, rows: 6, seed: 172 }), 8, 0, 10, 4.6, atr, { roughness: 0.12, metalness: 0.25, envMapIntensity: 1.4, tileY: 6.7 });
  box(20.6, 0.6, 10.6, std('#f4f6f8'), 0, 20.2, 4.6, atr, 0.1);
  const signT = canvasTex(1024, 160, (x, W, H) => { x.fillStyle = '#1e3a8a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffd23a'; x.fillRect(0, H - 14, W, 14); x.fillStyle = '#ffffff'; x.font = '800 92px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CRUISE TERMINAL F', W / 2, H / 2 - 4); });
  const sg = add(new THREE.Mesh(new THREE.PlaneGeometry(18, 2.8), std('#fff', { map: signT, roughness: 0.5 })), 0, 17.6, 9.65, atr); sg.castShadow = false;
  const doorT = canvasTex(512, 256, (x, W, H) => { x.fillStyle = '#d8e8f4'; x.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { const gg = x.createLinearGradient(i * 128, 0, i * 128 + 128, H); gg.addColorStop(0, '#9ad0f0'); gg.addColorStop(1, '#2a6aa8'); x.fillStyle = gg; x.fillRect(i * 128 + 6, 6, 116, H - 12); } });
  const dr = add(new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4), std('#fff', { map: doorT, roughness: 0.15 })), 0, 1.7, 9.66, atr); dr.castShadow = false;
  box(9, 0.4, 3, std('#f4f6f8'), 0, 3.8, 11, atr, 0.08);
  // flags on the forecourt
  flag(P, 690, QY, -33.2, 'us', 13); flag(P, 695, QY, -33.2, '#1e88d8', 12); flag(P, 727, QY, -33.2, '#18a8a0', 12);
  // ---- the docked ship and its covered gangway (ship door -> tower -> walkway to the terminal; ramp down to the arrivals pavilion)
  const dock = cruiseShip(THREE, { doorOpen: 0 }); dock.position.set(750, 0, 19.5); P.add(dock);
  const gd = SHIP.gangDoor, gx = 750 + (gd.x[0] + gd.x[1]) / 2, gy = gd.y[0];   // 757.3, 8.3
  const gwM = std('#dde2e8', { roughness: 0.5 }), gwRoof = std('#2a4a8a', { roughness: 0.5 }), gwGlass = new THREE.MeshStandardMaterial({ color: '#9ad8f0', roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false, envMapIntensity: 1.4 });
  const corridor = (ax, ay, az, bx, by, bz, w = 2.6, h = 2.7) => { const dx = bx - ax, dy = by - ay, dz = bz - az, len = Math.hypot(dx, dy, dz), cg = new THREE.Group(); P.add(cg);
    cg.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); cg.rotation.order = 'YZX'; cg.rotation.y = -Math.atan2(dz, dx); cg.rotation.z = Math.atan2(dy, Math.hypot(dx, dz));
    box(len, 0.25, w + 0.2, std('#8a929c'), 0, -0.12, 0, cg, 0.04); box(len + 0.2, 0.3, w + 0.5, gwRoof, 0, h + 0.15, 0, cg, 0.08);
    for (const s of [-1, 1]) { const gl = box(len, h - 0.2, 0.05, gwGlass, 0, h / 2, s * (w / 2 + 0.05), cg, 0); gl.userData.noInk = true; box(len, 0.25, 0.12, gwM, 0, 0.12, s * (w / 2 + 0.08), cg, 0.03); box(len, 0.15, 0.12, gwM, 0, h - 0.05, s * (w / 2 + 0.08), cg, 0.03);
      for (let i = 0; i <= Math.round(len / 2.4); i++) box(0.1, h, 0.14, gwM, -len / 2 + i * len / Math.round(len / 2.4), h / 2, s * (w / 2 + 0.08), cg, 0.02); }
    ink(cg, 0.01); return cg; };
  const TW = { x: [gx - 2.3, gx + 2.3], z: [-6.6, -2.0] };
  corridor(gx, gy, 1.6, gx, gy, TW.z[1]);                                                        // bridge across the gap
  const tw = new THREE.Group(); tw.position.set(gx, QY, (TW.z[0] + TW.z[1]) / 2); P.add(tw);
  const steel = std('#2a5ab0', { roughness: 0.45, metalness: 0.3 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.35, gy - QY + 3.2, 0.35, steel, sx * 2.1, (gy - QY + 3.2) / 2, sz * 2.1, tw, 0.04);
  for (const yy of [0.15, gy - QY - 0.15, gy - QY + 3.0]) box(4.6, 0.3, 4.6, yy > 1 ? gwM : std('#c8ccd2'), 0, yy, 0, tw, 0.05); const tg = box(4.2, gy - QY - 0.4, 4.2, gwGlass, 0, (gy - QY) / 2, 0, tw, 0); tg.userData.noInk = true;
  box(4.8, 0.4, 4.8, gwRoof, 0, gy - QY + 3.3, 0, tw, 0.06); ink(tw, 0.01);
  corridor(gx, gy, TW.z[0], gx, gy, TZF + 0.2);                                                 // walkway to the terminal's upper floor
  for (let z = -12; z > TZF + 2; z -= 9) for (const s of [-1, 1]) box(0.3, gy - QY, 0.3, steel, gx + s * 1.3, QY + (gy - QY) / 2, z, P, 0.03);
  const RX1 = TW.x[0], RX0 = 716, RZ = -4.3; corridor(RX1, gy, RZ, RX0, QY + 0.1, RZ, 2.6, 2.7);   // ramp down to the pavilion
  for (let x = RX1 - 6; x > RX0 + 3; x -= 8) { const hh = QY + 0.1 + (gy - QY - 0.1) * (x - RX0) / (RX1 - RX0); for (const s of [-1, 1]) box(0.26, hh - QY, 0.26, steel, x, QY + (hh - QY) / 2, RZ + s * 1.35, P, 0.03); }
  // arrivals pavilion at the foot of the ramp: glazed box, white roof, exit doors facing the quay (-z)
  const pv = new THREE.Group(); pv.position.set(711, QY, -4.3); P.add(pv);
  box(10.4, 0.5, 5.6, gwRoof, 0, 3.55, 0, pv, 0.08); box(11, 0.25, 6.4, gwM, 0, 3.85, -0.2, pv, 0.06);
  for (const [x, z, w, d] of [[5, 1.95, 0.3, 1.1], [5, -1.95, 0.3, 1.1], [0, 2.5, 10, 0.3]]) box(w, 3.3, d, gwM, x, 1.65, z, pv, 0.04);
  { const gl = box(0.06, 3.0, 4.8, gwGlass, -5, 1.6, 0, pv, 0); gl.userData.noInk = true; for (const z of [-2.5, -0.8, 0.8, 2.5]) box(0.3, 3.3, 0.2, gwM, -5, 1.65, z, pv, 0.03); box(0.3, 0.4, 5, gwM, -5, 0.2, 0, pv, 0.03);
    for (let i = 0; i < 3; i++) { const bn = box(0.5, 0.9, 0.5, std(['#1e5ab8', '#e8302a', '#2a2c30'][i], { roughness: 0.45 }), -3.8 + i * 0.7, 0.57, 1.6, pv, 0.06); } }
  for (const s of [-1, 1]) { const gl = box(3.2, 3.0, 0.06, gwGlass, s * 3.3, 1.6, -2.5, pv, 0); gl.userData.noInk = true; box(0.2, 3.3, 0.3, gwM, s * 1.6, 1.65, -2.5, pv, 0.03); }
  const exitT = canvasTex(512, 128, (x, W, H) => { x.fillStyle = '#1e3a8a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ARRIVALS', W / 2, H / 2 + 2); });
  const es = add(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), std('#fff', { map: exitT })), 0, 3.0, -2.66, pv); es.rotation.y = Math.PI; es.castShadow = false;
  const lpv = box(2.6, 0.04, 1.0, glowMat('#fff4dc', 1.0), 0, 3.25, -1.6, pv, 0); lpv.castShadow = false;
  const mural = canvasTex(1024, 320, (x, W, H) => { const gg = x.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#1e88d8'); gg.addColorStop(0.6, '#5ac8f0'); gg.addColorStop(1, '#ffd48a'); x.fillStyle = gg; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(W * 0.78, H * 0.62, 70, 0, 7); x.fill(); x.fillStyle = '#18a8a0'; x.beginPath(); x.moveTo(0, H); for (let u = 0; u <= W; u += 16) x.lineTo(u, H * 0.8 + Math.sin(u * 0.02) * 14); x.lineTo(W, H); x.fill();
    for (const [px, s] of [[90, 1], [180, 0.8], [880, 0.9]]) { x.fillStyle = '#1a3a5a'; x.fillRect(px - 5, H * 0.35 * s + H * 0.3, 10, H); for (let k = 0; k < 7; k++) { const a = -Math.PI + k * Math.PI / 6; x.beginPath(); x.ellipse(px + Math.cos(a) * 40 * s, H * 0.3 + H * 0.35 * s - 8 + Math.sin(a) * 14, 46 * s, 9, a, 0, 7); x.fill(); } }
    x.fillStyle = '#ffffff'; x.font = '800 92px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('WELCOME TO MIAMI', W * 0.46, H * 0.36); });
  const mu = add(new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.6), std('#fff', { map: mural, roughness: 0.6 })), 0, 1.75, 2.33, pv); mu.rotation.y = Math.PI; mu.castShadow = false;
  const flr = add(new THREE.Mesh(new THREE.PlaneGeometry(9.8, 4.8), std('#9aa2ac', { roughness: 0.5 })), 0, 0.12, 0, pv); flr.rotation.x = -Math.PI / 2;
  box(3.0, 0.05, 0.9, std('#2a2c34', { roughness: 0.9 }), 0, 0.12, -3.0, pv, 0.01); ink(pv, 0.01);
  // mooring lines (bow, stern, springs) from the docked ship to bollards
  const rope = std('#f2e4c0', { roughness: 0.8 });
  for (const [a, b] of [[[750 + 112, 11.8, 19.5 - 12.6], [884, QY + 0.8, -0.9]], [[750 + 104, 11.8, 19.5 - 15.6], [860, QY + 0.8, -0.9]], [[750 - 124, 11.8, 2.2], [596, QY + 0.8, -0.9]], [[750 - 116, 11.8, 1.8], [620, QY + 0.8, -0.9]], [[750 - 60, 9.0, 1.5], [680, QY + 0.8, -0.9]], [[750 + 40, 9.0, 1.5], [800, QY + 0.8, -0.9]]]) {
    const ln = tube(sag(a, b, 0.6, 14), 0.06, rope, P, false, 30, 5); ln.userData.noInk = true; }
  // ---- quay furniture: kiosks, barriers, luggage carts, cones, floodlights, a forklift with pallets
  kiosk(P, 690, QY, -13, 0.3, '#1e88d8'); kiosk(P, 734, QY, -12, -0.35, '#ff6a2a');
  crowdBarrier(P, 678, 699, -8.6, QY); crowdBarrier(P, 724, 746, -8.6, QY);
  [[662, '#ff6a1a'], [664, '#f4f4f0'], [666, '#ff6a1a'], [668, '#f4f4f0'], [670, '#ff6a1a'], [672, '#f4f4f0'], [674, '#ff6a1a'], [748, '#f4f4f0'], [750, '#ff6a1a'], [752, '#f4f4f0'], [754, '#ff6a1a'], [756, '#f4f4f0'], [758, '#ff6a1a']].forEach(([x, c]) => waterBarrier(P, x, QY, -24.8, 0, c));
  luggageCart(P, 683, QY, -27, 0.2, 181); luggageCart(P, 687.5, QY, -27.6, -0.1, 182); luggageCart(P, 741, QY, -27.2, 0.15, 183); luggageCart(P, 744.5, QY, -26.6, -0.2, 184);
  for (const [x, z] of [[699, -17.5], [726, -17.5], [700, -11], [724, -11]]) cone(P, x, QY, z);
  const flood = (x, z) => { const L = new THREE.Group(); L.position.set(x, QY, z); P.add(L); const m = std('#b8c0c8', { metalness: 0.6, roughness: 0.35 }); cyl(0.2, 0.3, 18, m, 0, 9, 0, L, 10); box(2.6, 0.2, 0.2, m, 0, 17.6, 0, L, 0.03);
    for (const s of [-1, 1]) { const h = box(0.7, 0.5, 0.35, std('#3a4048'), s * 0.9, 17.9, 0.15, L, 0.06); box(0.6, 0.4, 0.04, glowMat('#fff6e0', 0.8), s * 0.9, 17.9, 0.34, L, 0).castShadow = false; } ink(L, 0.01); };
  flood(686, -4); flood(745, -11.5); flood(640, -4); flood(820, -4);
  const fk = new THREE.Group(); fk.position.set(800, QY, -12); fk.rotation.y = 0.5; P.add(fk); { const y = std('#ffc21a', { roughness: 0.45 }), d = std('#22242a');
    box(2.4, 1.1, 1.3, y, 0, 0.9, 0, fk, 0.12); box(0.9, 0.9, 1.25, d, -0.7, 1.9, 0, fk, 0.1); for (const s of [-1, 1]) { box(0.08, 2.2, 0.08, d, -0.25 + 0.0, 2.3, s * 0.55, fk, 0.02); box(0.08, 2.4, 0.08, d, 1.25, 1.3, s * 0.35, fk, 0.02); box(1.2, 0.06, 0.12, std('#8a8e96', { metalness: 0.7 }), 1.85, 0.2, s * 0.35, fk, 0.02); }
    box(1.6, 0.08, 1.4, d, -0.25, 3.4, 0, fk, 0.02); for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const w = cyl(0.32, 0.32, 0.25, d, sx * 0.8, 0.32, sz * 0.6, fk, 14); w.rotation.x = Math.PI / 2; } ink(fk, 0.01); }
  for (const [x, z, n] of [[806, -9, 3], [809, -12.5, 2], [811, -8, 4]]) { for (let i = 0; i < n; i++) box(1.2, 0.9, 1.0, std(['#c89a5a', '#b8844a', '#d8b070'][i % 3], { roughness: 0.8 }), x, QY + 0.6 + i * 0.92, z, P, 0.04); box(1.25, 0.14, 1.05, std('#8a6a42'), x, QY + 0.07, z, P, 0.01); }
  // ---- port beyond: container cranes and stacks (+x), the causeway bridge and the Miami skyline across the bay (-z)
  const craneM = std('#1e6ad0', { roughness: 0.5, metalness: 0.2 }), craneR = std('#e8442a', { roughness: 0.5 });
  for (const [i, x] of [[0, 1000], [1, 1036], [2, 1072]]) { const C = new THREE.Group(); C.position.set(x, QY, -14); P.add(C); const m = i === 1 ? craneR : craneM;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(1.4, 36, 1.4, m, sx * 8, 18, sz * 9, C, 0.1); for (const sz of [-1, 1]) box(18, 2, 1.6, m, 0, 34, sz * 9, C, 0.1); for (const sx of [-1, 1]) box(1.6, 2, 20, m, sx * 8, 34, 0, C, 0.1);
    box(4, 3, 72, m, 0, 40, 16, C, 0.2); box(5, 4, 6, std('#f2f2ee'), 0, 37, 10, C, 0.2); for (const sx of [-1, 1]) { const st = box(0.6, 26, 0.6, m, sx * 2, 46, -6, C, 0.05); st.rotation.z = sx * 0.12; } ink(C, 0.01); }
  { const cc = ['#1e5ab8', '#e8302a', '#2a9a6a', '#f2a82a', '#7a3ab8', '#e8e8e8', '#18708a', '#d85a1a']; const cg = new THREE.BoxGeometry(12.2, 2.6, 2.44); const cm2 = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }); const N = 260; const im = new THREE.InstancedMesh(cg, cm2, N); const r = rng(191); let k = 0;
    for (let i = 0; i < 9 && k < N; i++) for (let j = 0; j < 9 && k < N; j++) { const hgt = 1 + Math.floor(r() * 4); for (let s = 0; s < hgt && k < N; s++) { M4.makeTranslation(975 + i * 13.5, QY + 1.3 + s * 2.6, -60 - j * 3.2); im.setMatrixAt(k, M4); im.setColorAt(k, new THREE.Color(cc[Math.floor(r() * cc.length)])); k++; } }
    im.count = k; im.castShadow = im.receiveShadow = true; im.userData.noInk = true; P.add(im); }
  // the bay beyond the island (sea shows through), a causeway bridge, the city land and towers
  tbox(1900, 4, 1250, T.conc2, 20, 650, -0.8, -925, P, { lam: true, color: '#c8c8c0' });            // city land (z -300 .. -1550)
  tbox(1900, 0.1, 30, T.grass, 6, 650, 1.25, -315, P, { roughness: 0.95 });                        // waterfront park strip
  const brM = std('#f0f0ec', { roughness: 0.5 }); const BX = 585; box(14, 1.2, 150, brM, BX, 9, -225, P, 0.2); for (let z = -165; z > -300; z -= 22) for (const s of [-1, 1]) box(1.6, 9, 1.6, brM, BX + s * 5, 4.5, z, P, 0.1);
  for (const s of [-1, 1]) box(0.3, 1.0, 150, std('#2a5ab0'), BX + s * 6.8, 10.1, -225, P, 0.04);
  const towerTex = [curtainTex({ glass: '#4aa2e8', glassD: '#1a4a9a', frame: '#e8eef4', seed: 21 }), curtainTex({ glass: '#3ac2c2', glassD: '#16607a', frame: '#d8e4ea', seed: 22 }),
    curtainTex({ glass: '#5a7ab8', glassD: '#22305a', frame: '#f2ead8', band: '#efe2c4', seed: 23, cols: 5 }), curtainTex({ glass: '#7ad0b8', glassD: '#2a7a6a', frame: '#f0f4f0', band: '#ffffff', seed: 27, cols: 5 }),
    curtainTex({ glass: '#6ab4e0', glassD: '#2a5a8a', frame: '#f8f8f4', band: '#ffffff', seed: 25, cols: 4, rows: 10 }), curtainTex({ glass: '#e8b060', glassD: '#8a5a2a', frame: '#f4ecdc', seed: 24 })];
  { const r = rng(201); for (let i = 0; i < 34; i++) { const x = 380 + i * 24 + (r() - 0.5) * 14, z = -340 - r() * 170, w = 18 + r() * 18, d = 18 + r() * 14, h = 50 + r() * 150 * (1 - Math.abs(i - 17) / 26);
      const tg = tbox(w, h, d, towerTex[i % towerTex.length], 16, x, 1.2 + h / 2, z, P, { roughness: 0.2, metalness: 0.15, envMapIntensity: 1.2, tileY: 22 }); tg.castShadow = false;
      const tk = r(); if (tk < 0.3) box(w * 0.6, 8, d * 0.6, std('#f4f6f8'), x, 1.2 + h + 4, z, P, 0.3); else if (tk < 0.45) { const sp = add(new THREE.Mesh(new THREE.ConeGeometry(w * 0.45, 22, 4), std('#e8eef4', { roughness: 0.3 })), x, 1.2 + h + 11, z, P); sp.rotation.y = Math.PI / 4; } else if (tk < 0.6) cyl(0.5, 0.5, 18, std('#d8dce2'), x, 1.2 + h + 9, z, P, 6); } }
  for (let i = 0; i < 22; i++) palms.push(palm(P, 380 + i * 36, 1.3, -306 + (i % 2) * 4, 9 + (i % 3), 300 + i));
  const sky = canvasTex(4096, 640, (x, W, H) => { const r = rng(211); x.clearRect(0, 0, W, H); const cols = ['#f4ecdc', '#9ad0f0', '#5ab0d8', '#f6d0b8', '#a8e0d0', '#ffffff', '#b8c4ec', '#7ab8e8'];
    for (let pass = 0; pass < 2; pass++) { let bx = 0; while (bx < W) { const bw = 30 + r() * 80, u = bx / W, cl = Math.exp(-((u - 0.45) ** 2) / 0.03); const bh = (60 + r() * 140 + cl * 300) * (pass ? 0.65 : 1); const c = cols[Math.floor(r() * cols.length)];
        x.fillStyle = pass ? shade(c, 0.95) : shade(c, 0.86); x.fillRect(bx, H - bh, bw, bh); x.fillStyle = 'rgba(40,90,140,.22)'; for (let k = 1; k < bh / 14; k++) x.fillRect(bx + 3, H - bh + k * 14, bw - 6, 4); bx += bw + r() * 26; } }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(212,232,246,.45)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; });
  const sk = add(new THREE.Mesh(new THREE.PlaneGeometry(3200, 500), basic({ map: sky, transparent: true, depthWrite: false })), 650, 240, -1450, P); sk.castShadow = sk.receiveShadow = false; sk.userData.noInk = true; sk.renderOrder = -5;
  // land/water beyond the port in +x and -x so long lenses never see an edge
  for (let i = 0; i < 6; i++) { const b = gull(P, 1.1); const r = rng(260 + i); birds.push({ ...b, c: [700 + r() * 60, 18 + r() * 20, -10 + r() * 20], rad: 14 + r() * 20, sp: (0.15 + r() * 0.2) * (r() < 0.5 ? -1 : 1), ph: r() * 7 }); }
  // ---- cars: three black FBI SUVs waiting at the pavilion exit, taxis and sedans at the kerb
  const cars = [[700.4, -20.2, 35, 0], [711, -23.0, 180, 0.33], [721.6, -20.2, 145, 0.66]].map(([x, z, hd, ph], i) => { const c = car({ fbi: true, seed: 401 + i, ph }); c.position.set(x, QY, z); c.rotation.y = -hd * Math.PI / 180; P.add(c); return c; });
  const civ = [['taxi', '#ffc21a', 664, -29.4, 0], ['taxi', '#ffc21a', 671, -29.4, 0], ['sedan', '#d8dce2', 678, -29.4, 0], ['van', '#f4f4f0', 748, -29.4, 180], ['sedan', '#c8302a', 756, -29.4, 180], ['taxi', '#ffc21a', 764, -29.4, 180], ['sedan', '#1e5ab8', 772, -29.4, 180]];
  const civCars = civ.map(([type, col, x, z, hd], i) => { const c = car({ type, color: col, seed: 420 + i }); c.position.set(x, QY, z); c.rotation.y = -hd * Math.PI / 180; P.add(c); return c; });
  // ---- clouds (shared)
  [[-300, 160, -900, 1.4, 1], [200, 190, -1100, 1.8, 2], [700, 170, -900, 1.5, 3], [1200, 210, 300, 1.6, 4], [-700, 180, 400, 1.3, 5], [900, 150, -500, 1.0, 6], [1300, 140, -300, 1.2, 7], [400, 230, 800, 1.6, 8], [-100, 200, 900, 1.4, 9], [1400, 180, 700, 1.3, 10], [-900, 160, -300, 1.2, 11]].forEach(([cx, cy, cz, s, sd]) => {
    const c = K.cloud(THREE, { seed: sd, n: 11, size: 14 * s, color: '#eef3fa', shadow: '#aebfd8' }); c.position.set(cx, cy, cz); c.scale.set(2.6, 1.1, 1.4); c.traverse(m => { m.castShadow = false; m.receiveShadow = false; }); g.add(c); });
  // ---- per-frame update: swell, birds, radar
  ink(P, 0.012);
  const U = seaU(); const wp = new THREE.Vector3();
  function update(t) { U.uT.value = t; g.getWorldPosition(wp); U.uC.value.set(wp.x, wp.z);
    for (const b of birds) { const a = b.ph + t * b.sp; b.g.position.set(b.c[0] + Math.cos(a) * b.rad, b.c[1] + Math.sin(t * 0.7 + b.ph) * 1.2, b.c[2] + Math.sin(a) * b.rad); const sv = Math.sign(b.sp); b.g.rotation.y = -Math.atan2(Math.cos(a) * sv, -Math.sin(a) * sv);
      b.g.rotation.z = Math.sin(t * 0.7 + b.ph) * 0.15; const f = Math.sin(t * 6 + b.ph * 3) * 0.55 + 0.1; b.wl.rotation.x = -f; b.wr.rotation.x = f; }
    ship.userData.update(t); dock.userData.update(t);
    palms.forEach((p, i) => { p.children[2] && (p.children[2].rotation.z = Math.sin(t * 0.8 + i) * 0.03); }); }
  update(0);
  const showArea = (name) => { A.visible = name !== 'port'; P.visible = name !== 'sea'; };
  g.userData = { name: 'seaPort', update, showArea, areas: { sea: A, port: P }, sea: { mesh: sea, update: (t) => (U.uT.value = t), height: (x, z, t) => waveHeight(x, z, t, U.uC.value.x, U.uC.value.y) },
    boat, seaShip: ship, dockedShip: dock, cars, civCars, birds, palms,
    port: { quayTop: QY, gangwayExit: [711, QY, -7.3], exitFacing: -Math.PI, freeZone: { x: [700, 724], z: [-8, -17] }, shipDoor: [gx, gy, 1.5], walkwayTop: [gx, gy, -4.3], terminalFront: TZF, rampFoot: [RX0, QY, RZ] } };
  return g; }
