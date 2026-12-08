// Hats for 1717 Caribbean pirates and sailors, in the "sticky" look (MiloQ-quality: real 3D shapes with bevelled
// brims, seams, bands, stitching and trim, painted felt / knit / straw / braid textures with relief, crisp ink).
//
//   import { makeHat } from '../../prototypes/sticky-look/hats.js';
//   const hat = makeHat(THREE, 'tricorn', { color: '#2a2226', trim: '#b08a4a' });  head.add(hat);
//
// Origin = the CENTRE of the character's head (egg: sphere r 0.235 scaled 1, 1.06, 0.94, face toward +z), so a hat
// added to the head at (0,0,0) sits snugly on it. Every hat is a closed solid with an inside (crown lining, sweatband),
// so it also reads alone: knocked off, floating, upside down or piled up. hat.userData.bottom = lowest y when worn.
// Kinds: tricorn, captain, bandana, knit, straw, bicorn, and the simple Ricks hats beanie, flatcap, bowler, chef, and the
// polar furhood (parka hood with a fur ruff round the face; opts.fur) and aviator (1930s leather flying cap, goggles up),
// and the 1920s kepi (Greek officer's peaked cap; kepiroyal or opts.braid = gold royal braid), nursecap (Red Cross veil), homburg, topper, and the WW2 US M1 steel helmet m1 (ep 031). Each is under ~4.5k triangles.
// makeHat(THREE, kind, { flat: true }) gives flat cel colours (no textures, 2-tone ramp, simple lines) for 2D cut-out figures.
import { paint, rng, shade, blotch } from './kit.js';
import { addInk } from '../smol-look/bighead.js';

const TAU = Math.PI * 2;
const TEX = {};
const once = (k, f) => TEX[k] || (TEX[k] = f());

// ---------------- painted textures (white-based so one texture serves every colour via material.color) ----------------
function feltTex(THREE) {
  return once('felt', () => paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(11); x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 220, ['rgb(196,196,196)', 'rgb(255,255,255)'], 0.06, 0.16, 12, 60);
    for (let i = 0; i < 7000; i++) { const a = r() * TAU, l = 2 + r() * 6, px = r() * w, py = r() * h; const d = r() < 0.5;
      x.strokeStyle = d ? `rgba(0,0,0,${0.04 + r() * 0.06})` : `rgba(255,255,255,${0.05 + r() * 0.08})`; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
      hx.strokeStyle = d ? 'rgba(90,90,90,.25)' : 'rgba(170,170,170,.25)'; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); hx.stroke(); }
  }, { strength: 1.3 }));
}
// twisted cord / braid running along u
function braidTex(THREE) {
  return once('braid', () => paint(THREE, 128, 64, (x, hx, w, h) => { x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
    for (let i = -1; i < 5; i++) for (const row of [0, 1]) { const cx = i * 32 + (row ? 16 : 0), cy = row ? h * 0.72 : h * 0.28;
      for (const [c, col] of [[x, null], [hx, null]]) { c.save(); c.translate(cx, cy); c.rotate(row ? -0.6 : 0.6);
        if (c === x) { const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#e6e6e6'); g.addColorStop(1, '#8a8a8a'); c.fillStyle = g; } else c.fillStyle = '#d8d8d8';
        c.beginPath(); c.ellipse(0, 0, 21, 11, 0, 0, TAU); c.fill(); c.restore(); } }
  }, { strength: 2.6 }));
}
// gold lace: a woven band with a running scallop and little loops
function laceTex(THREE) {
  return once('lace', () => paint(THREE, 256, 64, (x, hx, w, h) => { x.fillStyle = '#c8c8c8'; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
    for (let i = -1; i < 17; i++) for (const row of [0, 1]) { const cx = i * 16 + 8, cy = row ? h * 0.62 : h * 0.38;
      for (const c of [x, hx]) { c.save(); c.translate(cx, cy); c.rotate(row ? -0.75 : 0.75);
        if (c === x) { const g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#a8a8a8'); c.fillStyle = g; } else c.fillStyle = '#e0e0e0';
        c.beginPath(); c.ellipse(0, 0, 11, 5, 0, 0, TAU); c.fill(); c.restore(); } }
    for (const yy of [5, h - 5]) { for (let u = 0; u < w; u += 6) { x.fillStyle = '#f4f4f4'; x.beginPath(); x.arc(u + 3, yy, 3, 0, TAU); x.fill(); hx.fillStyle = '#f0f0f0'; hx.beginPath(); hx.arc(u + 3, yy, 3, 0, TAU); hx.fill(); } }
    x.fillStyle = 'rgba(70,45,0,.45)'; x.fillRect(0, 10, w, 2); x.fillRect(0, h - 12, w, 2);
  }, { strength: 2.4 }));
}
// soft yarn for poms: little curled strands
function yarnTex(THREE) {
  return once('yarn', () => paint(THREE, 256, 256, (x, hx, w, h) => { const r = rng(21); x.fillStyle = '#d0d0d0'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const px = r() * w, py = r() * h, a = r() * TAU, l = 6 + r() * 10; const lt = r() < 0.5;
      x.strokeStyle = lt ? `rgba(255,255,255,${0.35 + r() * 0.4})` : `rgba(90,90,90,${0.2 + r() * 0.25})`; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 1) * l, py + Math.sin(a + 1) * l, px + Math.cos(a) * l * 1.4, py + Math.sin(a) * l * 1.4); x.stroke();
      hx.strokeStyle = lt ? 'rgba(230,230,230,.5)' : 'rgba(40,40,40,.5)'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(px, py); hx.quadraticCurveTo(px + Math.cos(a + 1) * l, py + Math.sin(a + 1) * l, px + Math.cos(a) * l * 1.4, py + Math.sin(a) * l * 1.4); hx.stroke(); }
  }, { strength: 1.6 }));
}
// knit: columns of V stitches running along v (ribs), purl gaps between columns
function knitTex(THREE) {
  return once('knit', () => paint(THREE, 256, 256, (x, hx, w, h) => { x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
    const r = rng(5), cw = 32, rh = 16;
    for (let ci = 0; ci < w / cw; ci++) { const cx = ci * cw + cw / 2, purl = ci % 2 === 1;
      if (purl) { for (let y = 0; y < h; y += 8) { x.fillStyle = `rgb(${150 + r() * 20},${150 + r() * 20},${150 + r() * 20})`; x.beginPath(); x.ellipse(cx, y + 4, 9, 3.2, 0, 0, TAU); x.fill(); hx.fillStyle = '#707070'; hx.beginPath(); hx.ellipse(cx, y + 4, 9, 3.2, 0, 0, TAU); hx.fill(); } continue; }
      for (let y = -rh; y < h + rh; y += rh) for (const s of [-1, 1]) { const k = 0.9 + r() * 0.1;
        x.save(); x.translate(cx + s * 6.5, y + rh / 2); x.rotate(s * 0.55); const g = x.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, shade('#ffffff', 0.7 * k)); g.addColorStop(0.5, shade('#ffffff', 1.0 * k)); g.addColorStop(1, shade('#ffffff', 0.78 * k)); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 6.5, 11, 0, 0, TAU); x.fill(); x.restore();
        hx.save(); hx.translate(cx + s * 6.5, y + rh / 2); hx.rotate(s * 0.55); const gh = hx.createRadialGradient(0, 0, 1, 0, 0, 11); gh.addColorStop(0, '#f0f0f0'); gh.addColorStop(1, '#505050'); hx.fillStyle = gh; hx.beginPath(); hx.ellipse(0, 0, 6.5, 11, 0, 0, TAU); hx.fill(); hx.restore(); } }
  }, { strength: 2.8 }));
}
// coiled plaited straw: rows along u, each a herringbone plait
function strawTex(THREE) {
  return once('straw', () => paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(8), rows = 8, rh = h / rows; x.fillStyle = '#a0a0a0'; x.fillRect(0, 0, w, h); hx.fillStyle = '#101010'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < rows; j++) { const y0 = j * rh;
      for (let i = -1; i < w / 14 + 1; i++) for (const half of [0, 1]) { const k = 0.9 + r() * 0.12, dark = r() < 0.06 ? 0.82 : 1, xx = i * 14 + (half ? 7 : 0), yy = y0 + (half ? rh * 0.5 : 0) + 2, s = half ? -1 : 1;
        const pts = [[xx, yy], [xx + 12, yy], [xx + 12 + s * 8, yy + rh * 0.5 - 3], [xx + s * 8, yy + rh * 0.5 - 3]];
        const g = x.createLinearGradient(xx, 0, xx + 12, 0); g.addColorStop(0, shade('#fff0d2', 0.84 * k * dark)); g.addColorStop(0.45, shade('#fff8e8', 1.0 * k * dark)); g.addColorStop(1, shade('#fff0d2', 0.9 * k * dark));
        x.fillStyle = g; x.beginPath(); pts.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill();
        hx.fillStyle = `rgb(${200 + r() * 40},0,0)`; hx.beginPath(); pts.forEach(([a, b]) => hx.lineTo(a, b)); hx.closePath(); hx.fill(); }
      x.fillStyle = 'rgba(60,40,10,.4)'; x.fillRect(0, y0, w, 2); }
  }, { strength: 2.2 }));
}
// grosgrain ribbon: fine ribs across, a stitched edge
function ribbonTex(THREE) {
  return once('ribbon', () => paint(THREE, 128, 128, (x, hx, w, h) => { x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, w, h);
    for (let u = 0; u < w; u += 4) { x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(u, 0, 2, h); hx.fillStyle = '#9a9a9a'; hx.fillRect(u, 0, 2, h); }
    for (const yy of [10, h - 12]) { x.fillStyle = 'rgba(255,255,255,.55)'; hx.fillStyle = '#e0e0e0'; for (let u = 2; u < w; u += 12) { x.fillRect(u, yy, 7, 2); hx.fillRect(u, yy, 7, 2); } }
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, w, 4); x.fillRect(0, h - 4, w, 4);
  }, { strength: 1.6 }));
}
// ostrich plume: soft barbs from a central shaft (u along the plume, v across)
function featherTex(THREE) {
  return once('feather', () => paint(THREE, 512, 256, (x, hx, w, h) => { const r = rng(3); x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const u = r() * w, side = r() < 0.5 ? -1 : 1, l = h * (0.2 + r() * 0.3), y0 = h / 2 + side * 4;
      x.strokeStyle = r() < 0.5 ? `rgba(150,150,160,${0.12 + r() * 0.15})` : `rgba(255,255,255,${0.4 + r() * 0.4})`; x.lineWidth = 1 + r() * 1.5;
      x.beginPath(); x.moveTo(u, y0); x.quadraticCurveTo(u + l * 0.35, y0 + side * l * 0.5, u + l * 0.6, y0 + side * l); x.stroke();
      hx.strokeStyle = r() < 0.5 ? 'rgba(60,60,60,.35)' : 'rgba(220,220,220,.35)'; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(u, y0); hx.quadraticCurveTo(u + l * 0.35, y0 + side * l * 0.5, u + l * 0.6, y0 + side * l); hx.stroke(); }
    x.fillStyle = 'rgba(200,190,170,.7)'; x.fillRect(0, h / 2 - 3, w, 6); hx.fillStyle = '#e0e0e0'; hx.fillRect(0, h / 2 - 3, w, 6);
  }, { strength: 1.8 }));
}
// bandana cloth: colour, fine weave, polka dots, a stitched hem at v = 1 (top of the canvas)
function bandanaTex(THREE, color, dots) {
  return once('bandana' + color + dots, () => paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(4); x.fillStyle = color; x.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 160, [shade(color, 0.82), shade(color, 1.1)], 0.06, 0.14, 14, 60);
    for (let y = 0; y < h; y += 3) { x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, y, w, 1); hx.fillStyle = 'rgba(100,100,100,.3)'; hx.fillRect(0, y, w, 1); }
    for (let u = 0; u < w; u += 3) { x.fillStyle = 'rgba(255,255,255,.03)'; x.fillRect(u, 0, 1, h); }
    if (dots) { const n = 8; for (let j = 0; j < 8; j++) for (let i = 0; i < n; i++) { const cx = (i + (j % 2) * 0.5) * w / n, cy = (j + 0.5) * h / 8; for (const dx of [0, w]) { x.fillStyle = dots; x.beginPath(); x.arc(cx - dx, cy, 11, 0, TAU); x.fill(); x.beginPath(); x.arc(cx + dx, cy, 11, 0, TAU); x.fill(); } } }
  }, { strength: 1.4 }));
}
function leatherTex(THREE) {
  return once('leather', () => paint(THREE, 256, 64, (x, hx, w, h) => { const r = rng(9); x.fillStyle = '#d0d0d0'; x.fillRect(0, 0, w, h); blotch(x, w, h, r, 60, ['rgb(150,150,150)', 'rgb(255,255,255)'], 0.08, 0.2, 6, 20);
    x.fillStyle = 'rgba(255,255,255,.6)'; for (let u = 2; u < w; u += 10) x.fillRect(u, 6, 6, 2); }, { strength: 1 }));
}

// ---------------- geometry helpers ----------------
// A solid sheet from a parametric surface fn(u, v) -> Vector3 (u around/along, v across): top surface, a copy pushed
// back by `thick` along the normal, and rim strips (rounded with a bevel row) closing it. sign flips which side is "top".
function frame(THREE, fn, u, v, sign) {
  const h = 1e-3, P = fn(u, v);
  const Pu = fn(u + h, v).sub(fn(u - h, v));
  const v0 = Math.max(0, v - h), v1 = Math.min(1, v + h); let Pv = fn(u, v1).sub(fn(u, v0));
  let N = new THREE.Vector3().crossVectors(Pu, Pv);
  if (N.lengthSq() < 1e-14) { const vv = Math.max(v, 4e-3); N.crossVectors(fn(u + h, vv).sub(fn(u - h, vv)), fn(u, vv + h).sub(fn(u, vv - h))); Pv = fn(u, vv + h).sub(fn(u, vv - h)); }
  N.normalize().multiplyScalar(sign); return { P, N, Pu: Pu.normalize(), Pv: Pv.normalize() };
}
function sheet(THREE, fn, nu, nv, { thick = 0.01, closedU = true, uRep = 1, vRep = 1, sign = 1, offset = 0, bevel = 0.35 } = {}) {
  const pos = [], uv = [], idx = [], F = [];
  for (let j = 0; j <= nv; j++) { const row = []; for (let i = 0; i <= nu; i++) row.push(frame(THREE, fn, i / nu, j / nv, sign)); F.push(row); }
  const vert = (p, a, b) => { pos.push(p.x, p.y, p.z); uv.push(a, b); return pos.length / 3 - 1; };
  const P3 = (f, d) => f.P.clone().addScaledVector(f.N, d);
  const tri = (a, b, c, dir) => { const A = new THREE.Vector3().fromArray(pos, a * 3), B = new THREE.Vector3().fromArray(pos, b * 3), C = new THREE.Vector3().fromArray(pos, c * 3);
    const n = new THREE.Vector3().crossVectors(B.sub(A), C.sub(A)); if (n.dot(dir) < 0) idx.push(a, c, b); else idx.push(a, b, c); };
  // top and bottom grids
  const T = [], B = [];
  for (let j = 0; j <= nv; j++) { T.push([]); B.push([]); for (let i = 0; i <= nu; i++) { const f = F[j][i]; T[j].push(vert(P3(f, offset), i / nu * uRep, j / nv * vRep)); B[j].push(vert(P3(f, offset - thick), i / nu * uRep, j / nv * vRep)); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const n = F[j][i].N, m = n.clone().negate();
    tri(T[j][i], T[j][i + 1], T[j + 1][i], n); tri(T[j][i + 1], T[j + 1][i + 1], T[j + 1][i], n);
    tri(B[j][i], B[j][i + 1], B[j + 1][i], m); tri(B[j][i + 1], B[j + 1][i + 1], B[j + 1][i], m); }
  // rims with a rounded middle row (a bevelled edge that catches light)
  const rim = (j, out) => { const a = [], m = [], b = [];
    for (let i = 0; i <= nu; i++) { const f = F[j][i], o = (out > 0 ? f.Pv : f.Pv.clone().negate());
      a.push(vert(P3(f, offset), i / nu * uRep, 0)); m.push(vert(P3(f, offset - thick / 2).addScaledVector(o, thick * bevel), i / nu * uRep, 0.03)); b.push(vert(P3(f, offset - thick), i / nu * uRep, 0.06)); }
    for (let i = 0; i < nu; i++) { const o = (out > 0 ? F[j][i].Pv : F[j][i].Pv.clone().negate());
      for (const [p, q] of [[a, m], [m, b]]) { tri(p[i], p[i + 1], q[i], o); tri(p[i + 1], q[i + 1], q[i], o); } } };
  rim(nv, 1); rim(0, -1);
  if (!closedU) for (const [i, s] of [[0, -1], [nu, 1]]) for (let j = 0; j < nv; j++) { const o = F[j][i].Pu.clone().multiplyScalar(s); const a = vert(P3(F[j][i], offset), 0, 0), b = vert(P3(F[j + 1][i], offset), 0, 0.1), c = vert(P3(F[j][i], offset - thick), 0.05, 0), d = vert(P3(F[j + 1][i], offset - thick), 0.05, 0.1); tri(a, b, c, o); tri(b, d, c, o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (closedU) { const n = g.attributes.normal; for (const G of [T, B]) for (let j = 0; j <= nv; j++) { const a = G[j][0], b = G[j][nu]; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  // a collapsed row (a pole) gets one shared normal, so the ink shell doesn't spike there
  const n = g.attributes.normal;
  for (const G of [T, B]) for (const j of [0, nv]) { const row = F[j]; if (row[0].P.distanceTo(row[Math.floor(nu / 2)].P) > 1e-6) continue; const k = j === 0 ? 1 : nv - 1;
    const a = new THREE.Vector3(); for (let i = 0; i <= nu; i++) a.add(new THREE.Vector3(n.getX(G[k][i]), n.getY(G[k][i]), n.getZ(G[k][i]))); a.normalize(); for (let i = 0; i <= nu; i++) n.setXYZ(G[j][i], a.x, a.y, a.z); }
  g.userData.F = F; return g;
}
// closed lathe shell: outer profile (bottom -> top) and an inner one `t` inside, with a rounded lip at the base
function shell(THREE, outer, t, segs, { uRep = 1 } = {}) {
  const pts = outer.map(([r, y]) => new THREE.Vector2(r, y));
  const inner = outer.slice().reverse().map(([r, y], i, a) => { const top = a[0][1]; return new THREE.Vector2(Math.max(0, r - t), Math.min(y, top - t)); });
  const lip = [new THREE.Vector2(outer[0][0] - t * 0.5, outer[0][1] - t * 0.35)];
  const g = new THREE.LatheGeometry([...pts, ...inner, ...lip, pts[0].clone()], segs);
  { const p = g.attributes.position, n = g.attributes.normal, top = outer[outer.length - 1][1]; for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getZ(i)) < 1e-5) n.setXYZ(i, 0, p.getY(i) > top - t / 2 ? 1 : -1, 0); }
  if (uRep !== 1) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * uRep); }
  return g;
}
// baked soft shading in vertex colours (material.vertexColors): k(x, y, z) -> brightness
function vshade(g, k) { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = k(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v; } g.setAttribute('color', new THREE_BA(c, 3)); return g; }
let THREE_BA = null;
function scaleUV(g, su, sv) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * su, a.getY(i) * sv); return g; }
const smooth = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const cubic = (a, b, c, d, t) => { const s = 1 - t; return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d; };

function mat(THREE, color, tex, opt = {}) {
  const { ns = 1, ...o } = opt;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...(tex ? { map: tex.map, normalMap: tex.normalMap } : {}), ...o });
  if (tex && tex.normalMap) m.normalScale = new THREE.Vector2(ns, ns); return m;
}
function feltMat(THREE, color) { const t = feltTex(THREE);
  return new THREE.MeshPhysicalMaterial({ color, vertexColors: true, map: t.map, normalMap: t.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.78, metalness: 0, envMapIntensity: 0.4,
    sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35) }); }
const gold = (THREE, c, tex) => mat(THREE, c, tex, { roughness: 0.38, metalness: 0.6, envMapIntensity: 1.2 });

// pleated ribbon rosette (cockade) facing +z, radius r
function rosette(THREE, r, ribbonM, centreM, ringM) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(r, r, r * 0.22, 40, 2).rotateX(Math.PI / 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rr = Math.hypot(x, y), a = Math.atan2(y, x), k = rr / r;
    const pl = Math.sin(a * 18); p.setXYZ(i, x * (1 + 0.07 * pl * k), y * (1 + 0.07 * pl * k), z + (z > 0 ? 1 : -1) * 0 + pl * r * 0.08 * k - k * k * r * 0.12); }
  geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, ribbonM));
  if (ringM) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.58, r * 0.09, 6, 32), ringM); ring.position.z = r * 0.1; g.add(ring); }
  const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.32, 16, 10).scale(1, 1, 0.55), centreM); b.position.z = r * 0.14; g.add(b);
  return g;
}

// ---------------- the brims ----------------
// crown base ellipse (shared by the felt hats)
const RCX = 0.215, RCZ = 0.205;
const ri = (th) => 1 / Math.hypot(Math.sin(th) / RCX, Math.cos(th) / RCZ);
function triRadius(th, a, p = 8) { let s = 0; for (const n of [Math.PI / 3, Math.PI, 5 * Math.PI / 3]) s += Math.pow(Math.max(0, Math.cos(th - n)), p); return a / Math.pow(s, 1 / p); }

function cockedBrim(THREE, { a = 0.238, H = 0.15, flat = 0.85 } = {}) {
  // u -> angle (denser at the three corners), v from the crown base (tucked under the crown) out and up to the edge
  return (u, v) => { const t = u * TAU, th = t - 0.55 * Math.sin(3 * t) / 3;
    const rt = triRadius(th, a, 11), r0 = ri(th) - 0.012, c3 = Math.cos(3 * th), Ht = H + 0.012 * c3 - 0.01 * Math.cos(6 * th);
    const rf = Math.max(r0 + 0.004, r0 + flat * (rt - r0) - 0.035), Hd = Ht * (1 - 0.22 * Math.pow(Math.max(0, Math.cos(th)), 10));
    const r = cubic(r0, rf, rf + (rt - rf) * 0.35, rt, v), y = cubic(0.002, -0.006, Hd * 0.45, Hd, v);
    return new THREE.Vector3(Math.sin(th) * r, y, Math.cos(th) * r); };
}
function bicornBrim(THREE, { Rx = 0.42, Rz = 0.1, Hc = 0.235, Ht = 0.07 } = {}) {
  return (u, v) => { const th = u * TAU, s = Math.sin(th), c = Math.cos(th);
    const r0 = ri(th) - 0.012, I = new THREE.Vector3(s * r0, 0.002, c * r0);
    const E = new THREE.Vector3(s * Rx * (1 - 0.06 * c * c), Ht + (Hc - Ht) * Math.pow(Math.abs(c), 1.4), c * (Rz + 0.02 * s * s));
    const o = new THREE.Vector3(s, 0, c);
    const P1 = I.clone().addScaledVector(o, 0.05 + 0.06 * s * s).setY(-0.004), P2 = E.clone().addScaledVector(o, 0.07 * c * c).setY(E.y * 0.45);
    return new THREE.Vector3(cubic(I.x, P1.x, P2.x, E.x, v), cubic(I.y, P1.y, P2.y, E.y, v), cubic(I.z, P1.z, P2.z, E.z, v)); };
}

// ---------------- the hats ----------------
function feltCrown(THREE, felt, H = 0.175, segs = 32) {
  const prof = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push([RCX * Math.pow(Math.cos(a), 0.42) * (1 - 0.05 * Math.sin(a)), H * Math.pow(Math.sin(a), 1.15)]); }
  prof[prof.length - 1][0] = 0;
  const g = shell(THREE, prof, 0.012, segs, { uRep: 3 }); g.scale(1, 1, RCZ / RCX); vshade(g, (x, y) => 0.8 + 0.35 * smooth(0, H, y));
  return new THREE.Mesh(g, felt);
}
function sweatband(THREE, leatherM, h = 0.03) {
  const g = new THREE.CylinderGeometry(RCX - 0.014, RCX - 0.014, h, 32, 1, true).translate(0, h / 2, 0).scale(1, 1, RCZ / RCX); scaleUV(g, 4, 1);
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#7a4a2a', map: leatherTex(THREE).map, roughness: 0.6, side: THREE.DoubleSide }));
}
function edgeCurve(THREE, geo, thick, n = 120, lift = 0) {
  const F = geo.userData.F, row = F[F.length - 1], pts = [];
  for (let i = 0; i < row.length - 1; i++) pts.push(row[i].P.clone().addScaledVector(row[i].N, -thick / 2 + lift));
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
}

function tricorn(THREE, o, grand) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.set(0, 0.104, 0.005); body.rotation.x = 0.08;   // worn tipped a little forward
  const felt = feltMat(THREE, o.color);
  const fn = cockedBrim(THREE, grand ? { a: 0.25, H: 0.165 } : {});
  const brimG = sheet(THREE, fn, 60, 6, { thick: 0.014, uRep: 5, vRep: 1, sign: -1 });
  vshade(brimG, (x, y) => 0.72 + 0.42 * smooth(0.0, 0.16, y)); const brim = new THREE.Mesh(brimG, felt); body.add(brim);
  body.add(feltCrown(THREE, felt, grand ? 0.19 : 0.18));
  body.add(sweatband(THREE));
  const curve = edgeCurve(THREE, brimG, 0.014);
  if (grand) {
    const laceM = gold(THREE, o.trim, laceTex(THREE));
    const lace = new THREE.Mesh(scaleUV(sheet(THREE, (u, v) => fn(u, 0.87 + v * 0.13), 60, 1, { thick: 0.022, offset: 0.004, uRep: 1, sign: -1, bevel: 0.25 }), 44, 1), laceM); body.add(lace);
    const cord = new THREE.Mesh(scaleUV(new THREE.TubeGeometry(curve, 84, 0.0085, 4, true), 70, 1), gold(THREE, o.trim, braidTex(THREE))); body.add(cord);
    // cockade on the front-left wall (the wearer's left = +x), with a gold loop and button
    const th = 0.62, f = frame(THREE, fn, (th + 0.55 * Math.sin(3 * th) / 3) / TAU, 0.72, -1); // u for angle th (approx inverse of the remap)
    const ck = rosette(THREE, 0.05, mat(THREE, '#1a1418', ribbonTex(THREE), { roughness: 0.7 }), gold(THREE, o.trim), gold(THREE, o.trim, laceTex(THREE)));
    ck.position.copy(f.P).addScaledVector(f.N, -0.016 - 0.006); ck.lookAt(ck.position.clone().addScaledVector(f.N, -1)); body.add(ck);
    // ostrich plume rising from behind the cockade, sweeping back over the crown and curling down
    // ostrich plume: a spray of curled fronds rising behind the cockade, arching back over the crown and spilling down
    body.add(plume(THREE, o.plume, V(THREE, 0.15, 0.07, 0.12)));
  } else {
    const cord = new THREE.Mesh(scaleUV(new THREE.TubeGeometry(curve, 84, 0.0095, 4, true), 64, 1), mat(THREE, o.trim, braidTex(THREE), { roughness: 0.6, ns: 1.2 })); body.add(cord);
    // a small black cockade button at the front-left, like most 1710s hats
    const th = 0.62, f = frame(THREE, fn, (th + 0.55 * Math.sin(3 * th) / 3) / TAU, 0.72, -1);
    const ck = rosette(THREE, 0.032, mat(THREE, '#1a1418', ribbonTex(THREE), { roughness: 0.7 }), mat(THREE, o.trim, null, { roughness: 0.5, metalness: 0.3 }));
    ck.position.copy(f.P).addScaledVector(f.N, -0.02); ck.lookAt(ck.position.clone().addScaledVector(f.N, -1)); body.add(ck);
  }
  g.userData.bottom = 0.11; return g;
}
const V = (THREE, x, y, z) => new THREE.Vector3(x, y, z);
function plume(THREE, color, base) {
  const g = new THREE.Group(), fm = mat(THREE, color, featherTex(THREE), { roughness: 0.92, ns: 1.3, side: THREE.DoubleSide }), up = new THREE.Vector3(0, 1, 0);
  const FR = [[0.0, 1.0, 1.3], [0.045, 0.94, 1.1], [-0.04, 0.9, 1.05], [0.08, 0.8, 0.95], [-0.015, 0.72, 1.0]];
  FR.forEach(([dx, len, wd], k) => {
    const sp = new THREE.CatmullRomCurve3([[0, 0, 0], [0.03 + dx * 0.3, 0.13, -0.01], [0.05 + dx * 0.8, 0.22 * len, -0.1 * len], [0.03 + dx, 0.22 * len, -0.22 * len], [-0.01 + dx * 0.8, 0.13 * len, -0.29 * len], [-0.03 + dx * 0.6, 0.04, -0.27 * len], [-0.02 + dx * 0.5, 0.0, -0.21 * len]].map(([x, y, z]) => base.clone().add(V(THREE, x, y, z))));
    const f = (u, v) => { u = Math.min(1, Math.max(0, u)); const T = sp.getTangentAt(u), C = sp.getPointAt(u), Bn = new THREE.Vector3().crossVectors(T, up).normalize(), Nn = new THREE.Vector3().crossVectors(Bn, T);
      const c = v * 2 - 1, w = 0.058 * wd * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)), 0.6) * (1 + 0.22 * Math.pow(Math.abs(Math.sin(u * Math.PI * 7 + k + (c > 0 ? 0.9 : 0))), 0.5) * Math.abs(c) * Math.abs(c));
      const a = Math.abs(c) * 2.4, side = Bn.clone().multiplyScalar(Math.sign(c) * Math.sin(a) / 2.4 * w), down = Nn.clone().multiplyScalar(-(1 - Math.cos(a)) / 2.4 * w);
      return C.clone().add(side).add(down).addScaledVector(Nn, 0.006 * (1 - c * c)); };
    const m = new THREE.Mesh(sheet(THREE, f, 20, 4, { thick: 0.003, closedU: false, uRep: 1.5, sign: 1 }), fm); if (k > 0) m.userData.noInk = true; g.add(m); });
  const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.08, 6).translate(0, 0.04, 0), mat(THREE, '#e8dcc0', null, { roughness: 0.5 })); quill.position.copy(base); quill.rotation.z = -0.3; g.add(quill);
  return g;
}

function bicorn(THREE, o) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.y = 0.106;
  const felt = feltMat(THREE, o.color);
  const fn = bicornBrim(THREE);
  const brimG = sheet(THREE, fn, 64, 6, { thick: 0.014, uRep: 5, sign: -1 });
  vshade(brimG, (x, y) => 0.72 + 0.42 * smooth(0.0, 0.22, y)); body.add(new THREE.Mesh(brimG, felt)); body.add(feltCrown(THREE, felt, 0.15)); body.add(sweatband(THREE));
  const laceM = gold(THREE, o.trim, laceTex(THREE));
  body.add(new THREE.Mesh(scaleUV(sheet(THREE, (u, v) => fn(u, 0.86 + v * 0.14), 64, 1, { thick: 0.022, offset: 0.004, sign: -1, bevel: 0.25 }), 30, 1), laceM));
  // cockade on the front wall, left of centre, with a gold loop strap running to the edge
  const f = frame(THREE, fn, 0.04, 0.62, -1);
  const ck = rosette(THREE, 0.055, mat(THREE, '#1a1418', ribbonTex(THREE), { roughness: 0.7 }), gold(THREE, o.trim), gold(THREE, o.trim, laceTex(THREE)));
  ck.position.copy(f.P).addScaledVector(f.N, -0.022); ck.lookAt(ck.position.clone().addScaledVector(f.N, -1)); body.add(ck);
  const f2 = frame(THREE, fn, 0.04, 0.97, -1);
  const strap = new THREE.Mesh(scaleUV(new THREE.TubeGeometry(new THREE.LineCurve3(f.P.clone().addScaledVector(f.N, -0.02), f2.P.clone().addScaledVector(f2.N, -0.022)), 4, 0.008, 6), 4, 1), gold(THREE, o.trim, braidTex(THREE))); body.add(strap);
  // gold tassels on the two points
  for (const s of [-1, 1]) { const p = fn(s > 0 ? 0.25 : 0.75, 1); const ts = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 10).translate(0, -0.025, 0), gold(THREE, o.trim, braidTex(THREE))); ts.position.copy(p).add(V(THREE, s * 0.006, -0.004, 0)); body.add(ts);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), gold(THREE, o.trim)); kn.position.copy(p); body.add(kn); }
  g.userData.bottom = 0.11; return g;
}

function bandana(THREE, o) {
  const g = new THREE.Group();
  const cm = mat(THREE, '#ffffff', bandanaTex(THREE, o.color, o.dots), { roughness: 0.88, ns: 0.9 });
  const ex = 1.045, ax = 0.235 * ex, ay = 0.249 * ex, az = 0.221 * ex;
  const rimY = (th) => { const c = Math.cos(th); return 0.035 + 0.055 * Math.max(0, c) - 0.075 * Math.max(0, -c) * Math.max(0, -c) + 0.012 * Math.sin(th * 2); };
  const knotP = V(THREE, 0, -0.005, -az - 0.015);
  const fn = (u, v) => { const th = u * TAU; const yr = rimY(th) / ay, phiR = Math.acos(Math.max(-0.95, Math.min(0.95, yr))), phi = v * phiR;
    const back = Math.max(0, -Math.cos(th)), k = Math.pow(v, 1.6);
    // folds that gather toward the knot at the back, and a soft puff over the crown
    const fold = 0.006 * Math.sin(th * 11 + v * 4) * k * (0.4 + back) + 0.012 * Math.pow(back, 3) * Math.sin(th * 26) * k + 0.006 * Math.sin(v * 9 + th * 3) * Math.sin(v * Math.PI) * v;
    const s = 1 + fold / 0.24 + 0.012 * (1 - v);
    const P = new THREE.Vector3(Math.sin(phi) * Math.sin(th) * ax * s, Math.cos(phi) * ay * s, Math.sin(phi) * Math.cos(th) * az * s);
    // pull the cloth toward the knot near the nape
    const pull = Math.pow(back, 10) * Math.pow(v, 3); P.lerp(knotP, pull * 0.3); return P; };
  const shellG = sheet(THREE, fn, 48, 10, { thick: 0.009, uRep: 3, vRep: 1, sign: -1, bevel: 0.6 });
  { const p = shellG.attributes.position, uv = shellG.attributes.uv; for (let i = 0; i < p.count; i++) { const nx = p.getX(i) / ax, ny = p.getY(i) / ay, nz = p.getZ(i) / az, d = 1 + Math.max(-0.6, ny / Math.hypot(nx, ny, nz)), l = Math.hypot(nx, ny, nz); uv.setXY(i, nx / l / d * 1.1 + 0.5, nz / l / d * 1.1 + 0.5); } }
  g.add(new THREE.Mesh(shellG, cm));
  // rolled hem along the rim
  const hm = mat(THREE, shade(o.color, 0.85), ribbonTex(THREE), { roughness: 0.85 });
  const hemPts = []; for (let i = 0; i < 64; i++) { const f = frame(THREE, fn, i / 64, 1, -1); hemPts.push(f.P.clone().addScaledVector(f.N, -0.002)); }
  g.add(new THREE.Mesh(scaleUV(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hemPts, true), 72, 0.0065, 4, true), 60, 1), hm));
  // knot: a squashed, creased lump with two short ears
  const plain = mat(THREE, '#ffffff', bandanaTex(THREE, o.color, o.dots), { roughness: 0.88 });
  const kg = new THREE.SphereGeometry(0.042, 20, 14); { const p = kg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x); const s = 1 + 0.12 * Math.sin(a * 5 + z * 40); p.setXYZ(i, x * s * 1.25, y * s * 0.85, z * 0.8); } kg.computeVertexNormals(); }
  const knot = new THREE.Mesh(kg, plain); knot.position.copy(knotP).add(V(THREE, 0, 0, -0.012)); g.add(knot);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10).scale(1.5, 0.7, 0.6), plain); e.position.copy(knotP).add(V(THREE, s * 0.045, 0.012, -0.004)); e.rotation.z = s * 0.5; g.add(e); }
  // two tails hanging from the knot, tapering to points, with a soft centre crease and a flutter
  for (const s of [-1, 1]) {
    const tf = (u, v) => { u = Math.min(1, Math.max(0, u)); const c = v * 2 - 1, w = 0.05 * (1 - Math.pow(u, 1.3)) * (0.75 + 0.25 * Math.cos(u * 3)) + 0.004, len = s > 0 ? 0.2 : 0.17;
      const y = -u * len, x = s * (0.02 + u * 0.06) + c * w * 0.95 + 0.012 * Math.sin(u * 7 + s);
      const z = -u * 0.05 - 0.016 * (1 - c * c) - 0.006 * Math.sin(u * 9 + c * 2);
      return knotP.clone().add(V(THREE, x, y - 0.01, z - 0.02 - u * u * 0.03)); };
    g.add(new THREE.Mesh(sheet(THREE, tf, 14, 4, { thick: 0.005, closedU: false, uRep: 0.6, vRep: 0.3, sign: 1 }), cm));
  }
  g.userData.bottom = -0.07; return g;
}

function knit(THREE, o) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.set(0, 0.06, -0.008); body.rotation.x = -0.16;
  const km = mat(THREE, o.color, knitTex(THREE), { roughness: 0.95, ns: 1.1 });
  const rb = 0.243, Hc = 0.27, bend = (p) => { const f = Math.pow(Math.max(0, p.y) / Hc, 2.4); p.x += 0.035 * f; p.z -= 0.1 * f; p.y -= 0.045 * f; return p; };
  const prof = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; prof.push([rb * Math.pow(Math.cos(a), 0.62) * (1 + 0.04 * Math.sin(a * 2)), Hc * Math.sin(a)]); } prof[14][0] = 0;
  const cg = shell(THREE, prof, 0.012, 40, { uRep: 7 }); cg.scale(1, 1, 0.95); { const p = cg.attributes.position, t = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { t.fromBufferAttribute(p, i); bend(t); p.setXYZ(i, t.x, t.y, t.z); } cg.computeVertexNormals(); }
  scaleUV(cg, 1, 2.2); body.add(new THREE.Mesh(cg, km));
  // rolled brim: a fat ribbed roll, slightly uneven
  const rg = new THREE.TorusGeometry(0.247, 0.036, 12, 56).rotateX(Math.PI / 2); { const p = rg.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) * 1.15 + 0.004 * Math.sin(a * 3)); p.setZ(i, p.getZ(i) * 0.95); } rg.computeVertexNormals(); }
  scaleUV(rg, 14, 1); const roll = new THREE.Mesh(rg, mat(THREE, o.trim || shade(o.color, 0.9), knitTex(THREE), { roughness: 0.95, ns: 1.2 })); roll.position.y = 0.012; body.add(roll);
  if (o.pom !== false) { const pg = new THREE.SphereGeometry(0.046, 18, 12); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const s = 1 + 0.07 * Math.sin(x * 140 + 1) * Math.sin(y * 120) * Math.sin(z * 130 + 2); p.setXYZ(i, x * s, y * s * 0.9, z * s); } pg.computeVertexNormals(); }
    const pom = new THREE.Mesh(pg, mat(THREE, o.trim || o.color, yarnTex(THREE), { roughness: 1, ns: 1 })); pom.position.copy(bend(V(THREE, 0, Hc + 0.058, 0))); body.add(pom); }
  g.userData.bottom = 0.0; return g;
}

function straw(THREE, o) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.y = 0.135;
  const st = mat(THREE, o.color, strawTex(THREE), { roughness: 0.75, ns: 1.0, envMapIntensity: 0.7 });
  const cr = 0.205, crz = 0.195;
  const prof = [[cr, 0], [cr - 0.006, 0.05], [cr - 0.016, 0.1], [cr - 0.036, 0.128], [cr - 0.075, 0.143], [0.08, 0.146], [0.0, 0.142]];
  const cg = shell(THREE, prof, 0.01, 36, { uRep: 4 }); cg.scale(1, 1, crz / cr); scaleUV(cg, 1, 2.5); body.add(new THREE.Mesh(cg, st));
  const R = 0.44;
  const fn = (u, v) => { const th = u * TAU, r0 = 1 / Math.hypot(Math.sin(th) / cr, Math.cos(th) / crz) - 0.01;
    const fray = 1 + 0.007 * Math.sin(th * 29) + 0.005 * Math.sin(th * 53 + 1);
    const r = r0 + (R * (v > 0.9 ? 1 + (fray - 1) * (v - 0.9) / 0.1 : 1) - r0) * v;
    const y = -0.045 * Math.pow(v, 1.7) + (0.024 * Math.sin(th * 3 + 0.6) + 0.01 * Math.sin(th * 9 + 2)) * v * v + 0.02 * Math.pow(Math.max(0, Math.cos(th)), 2) * v * v;
    return new THREE.Vector3(Math.sin(th) * r, y + 0.002, Math.cos(th) * r); };
  body.add(new THREE.Mesh(sheet(THREE, fn, 80, 6, { thick: 0.009, uRep: 10, vRep: 2, sign: -1 }), st));
  // ribbon band round the crown with a flat bow on the left
  const rm = mat(THREE, o.trim, ribbonTex(THREE), { roughness: 0.6 });
  const bg = new THREE.CylinderGeometry(cr + 0.003, cr + 0.006, 0.042, 48, 1, true).translate(0, 0.024, 0).scale(1, 1, crz / cr); scaleUV(bg, 10, 1);
  body.add(new THREE.Mesh(bg, rm));
  const bow = new THREE.Group(); bow.position.set(cr + 0.006, 0.026, 0.02); bow.rotation.y = Math.PI / 2; body.add(bow);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.012, 6, 16).scale(1.35, 0.6, 0.4), rm); l.position.x = s * 0.026; bow.add(l);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.07, 0.004), rm); t.position.set(s * 0.012, -0.035, 0.004); t.rotation.z = s * 0.25; bow.add(t); }
  bow.add(new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.03, 0.014), rm));
  // loose straws poking out of the frayed edge
  const loose = mat(THREE, shade(o.color, 1.04), null, { roughness: 0.7 }); const r = rng(13);
  for (let i = 0; i < 26; i++) { const u = r(), p = fn(u, 1), th = u * TAU, l = 0.02 + r() * 0.035; const m = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.0015, l), loose); m.userData.noInk = true;
    m.position.copy(p).add(V(THREE, Math.sin(th) * l * 0.4, -0.004, Math.cos(th) * l * 0.4)); m.rotation.set((r() - 0.5) * 0.6, th + (r() - 0.5) * 1.2, 0); body.add(m); }
  g.userData.bottom = 0.06; return g;
}

// ---------------- simple Ricks-style hats (george 30 Nov: "rick avoids having hair a lot, preferring hats"): smooth
// single shapes, one flat colour, a clean ink line, no texture noise. Same frame as the others (origin = head centre).
// prof: [[r, y], ...] from the rim up to the crown (r = 0 at the top). A lathe dome with a smooth top.
function dome(THREE, prof, color, segs = 40) { const g = shell(THREE, prof, 0.012, segs); g.scale(1, 1, 0.96); return new THREE.Mesh(g, mat(THREE, color, null, { roughness: 0.9 })); }
const domeProf = (rb, y0, H, p = 0.55, n = 12) => { const a = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI / 2; a.push([rb * Math.pow(Math.cos(t), p), y0 + H * Math.sin(t)]); } a[n][0] = 0; return a; };
function ring(THREE, r, h, y, color, bulge = 0.012) {   // a smooth band (folded beanie cuff, chef band, cap band)
  const prof = [[r, 0], [r + bulge, h * 0.5], [r, h], [r - 0.014, h], [r - 0.014, 0], [r, 0]].map(([a, b]) => new THREE.Vector2(a, b));
  const g = new THREE.LatheGeometry(prof, 48).translate(0, y, 0); g.scale(1, 1, 0.96); return new THREE.Mesh(g, mat(THREE, color, null, { roughness: 0.9 })); }
function beanie(THREE, o) {   // smooth knit beanie: a tall soft dome and a folded cuff, no pom by default
  const g = new THREE.Group(); g.add(dome(THREE, domeProf(0.258, 0.085, 0.25, 0.5), o.color)); g.add(ring(THREE, 0.262, 0.07, 0.075, o.trim || shade(o.color, 0.88), 0.014));
  if (o.pom) { const pm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 12), mat(THREE, o.trim || o.color, null, { roughness: 1 })); pm.position.y = 0.355; g.add(pm); }
  g.userData.bottom = 0.075; return g; }
function flatcap(THREE, o) {   // newsboy / flat cap: a low wide crown tipped forward over a short peak
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.rotation.x = 0.12;
  const c = dome(THREE, domeProf(0.27, 0.09, 0.15, 0.4), o.color); c.scale.set(1.04, 1, 1.08); c.position.z = 0.012; b.add(c);
  b.add(ring(THREE, 0.268, 0.035, 0.085, o.trim || shade(o.color, 0.8), 0.006));
  const pk = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.014, 40, 1, false, -Math.PI * 0.42, Math.PI * 0.84).scale(1, 1, 0.62), mat(THREE, shade(o.color, 0.9), null, { roughness: 0.9 }));
  pk.position.set(0, 0.095, 0.17); pk.rotation.x = 0.22; b.add(pk); g.userData.bottom = 0.085; return g; }
function bowler(THREE, o) {   // bowler: a round crown, a band and a narrow brim curled up at the sides
  const g = new THREE.Group(); g.add(dome(THREE, domeProf(0.205, 0.13, 0.2, 0.35), o.color));
  g.add(ring(THREE, 0.208, 0.035, 0.13, o.trim || '#3a2a2a', 0.004));
  const fn = (u, v) => { const th = u * TAU, r = 0.2 + 0.105 * v, y = 0.13 + 0.035 * v * v * Math.pow(Math.abs(Math.sin(th)), 1.5) - 0.012 * v * Math.pow(Math.cos(th), 2);
    return new THREE.Vector3(Math.sin(th) * r, y, Math.cos(th) * r * 0.96); };
  g.add(new THREE.Mesh(sheet(THREE, fn, 64, 4, { thick: 0.012, sign: -1 }), mat(THREE, o.color, null, { roughness: 0.9 }))); g.userData.bottom = 0.12; return g; }
function chef(THREE, o) {   // chef's toque: a plain band and a puffy three-lobed mushroom top
  const g = new THREE.Group(), m = mat(THREE, o.color, null, { roughness: 0.95 }); g.add(ring(THREE, 0.25, 0.11, 0.08, o.trim || shade(o.color, 0.93), 0.006));
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.245, 0.12, 40, 1, true).scale(1, 1, 0.96), mat(THREE, o.color, null, { roughness: 0.95, side: THREE.DoubleSide })); neck.position.y = 0.24; g.add(neck);
  for (const [px, py, r, sx] of [[-0.17, 0.36, 0.17, 1], [0.17, 0.36, 0.17, 1], [0, 0.4, 0.2, 1.05]]) {   // two side lobes and a taller centre lobe
    const l = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 18), m); l.position.set(px, py, 0); l.scale.set(sx, 0.82, 0.95); g.add(l); }
  g.userData.bottom = 0.08; return g; }

// ---- polar hats (1940 Antarctic crew, polar.js) ----
function furhood(THREE, o) {   // parka hood: a cloth shell round the back and sides of the head, a fluffy fur ruff framing the face
  const g = new THREE.Group(), fur = o.fur || '#ece0c6', furM = mat(THREE, fur, null, { roughness: 1 }), furD = mat(THREE, shade(fur, 0.86), null, { roughness: 1 });
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 20, Math.PI, Math.PI, 0, Math.PI * 0.86), mat(THREE, o.color, null, { roughness: 0.92, side: THREE.DoubleSide })); hood.scale.set(1.02, 1.08, 1); hood.position.y = 0.01; g.add(hood);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.05, 10, 48), mat(THREE, shade(o.color, 0.85), null, { roughness: 0.92 })); rim.scale.set(1, 1.1, 0.8); rim.position.set(0, 0.0, 0.0); g.add(rim);
  const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.048, 10, 48), furM); ruff.scale.set(1, 1.1, 0.8); ruff.position.z = 0.03; g.add(ruff);
  const r = rng(77), N = 30; for (let i = 0; i < N; i++) { const a = i / N * TAU + (r() - 0.5) * 0.08, rr = 0.262 + (r() - 0.3) * 0.03, s = 0.038 + r() * 0.022;
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), i % 3 ? furM : furD); tuft.position.set(Math.cos(a) * rr * 1.02, Math.sin(a) * rr * 1.12, 0.035 + r() * 0.02); tuft.scale.set(1, 1, 0.7); g.add(tuft); }
  g.userData.bottom = -0.33; return g; }
function aviator(THREE, o) {   // 1930s leather flying cap: a close dome with seams, ear flaps with a chin strap, fleece edge, goggles pushed up on the forehead
  const g = new THREE.Group(), lm = mat(THREE, o.color, null, { roughness: 0.55 }), ld = mat(THREE, shade(o.color, 0.82), null, { roughness: 0.55 });
  const cap = dome(THREE, domeProf(0.262, 0.02, 0.27, 0.5), o.color); cap.material = lm; g.add(cap);
  for (const a of [-0.5, 0, 0.5]) { const sm = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.006, 4, 40, Math.PI), ld); sm.rotation.set(0, Math.PI / 2 + a, 0); sm.position.y = 0.02; sm.scale.set(1, 1.03, 0.96); g.add(sm); }
  const fleece = mat(THREE, o.fur || '#efe4cc', null, { roughness: 1 }); const edge = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.022, 8, 48), fleece); edge.rotation.x = Math.PI / 2; edge.position.y = 0.025; edge.scale.set(1, 0.96, 1); g.add(edge);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.16, 4, 12), lm); f.position.set(s * 0.255, -0.07, 0.01); f.scale.set(0.45, 1, 1); g.add(f);
    const fe = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.16, 4, 12), fleece); fe.position.set(s * 0.245, -0.07, 0.01); fe.scale.set(0.3, 1.04, 1.06); g.add(fe);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.02), ld); st.position.set(s * 0.22, -0.22, 0.03); st.rotation.z = s * 0.5; g.add(st); }
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.266, 0.016, 6, 48), mat(THREE, '#3a3036', null, { roughness: 0.7 })); strap.rotation.x = Math.PI / 2 - 0.25; strap.position.set(0, 0.12, -0.01); g.add(strap);
  const brass = mat(THREE, '#d8a84a', null, { roughness: 0.35, metalness: 0.5 }), lens = mat(THREE, '#8ac8e8', null, { roughness: 0.1, emissive: '#2a5a7a', emissiveIntensity: 0.25 });
  for (const s of [-1, 1]) { const gg = new THREE.Group(); gg.position.set(s * 0.085, 0.165, 0.2); gg.rotation.set(-0.45, s * 0.3, 0); g.add(gg);
    const rimG = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.07, 0.05, 24), brass); rimG.rotation.x = Math.PI / 2; gg.add(rimG);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.052, 24), lens); l.rotation.x = Math.PI / 2; l.position.z = 0.002; gg.add(l);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.016, 12), mat(THREE, '#ffffff', null, { roughness: 0.2 })); hl.position.set(-0.02, 0.02, 0.03); gg.add(hl); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 0.03), brass); br.position.set(0, 0.17, 0.235); br.rotation.x = -0.45; g.add(br);
  g.userData.bottom = -0.3; return g; }

// ---- 1920s hats (Greece 1920 / 1929, beasts.js Short) ----
function kepi(THREE, o) {   // 1920 Greek army officer's peaked cap: a stiff khaki crown flaring over a band, a dark leather peak, chin strap, a gold badge; opts.braid = royal gold braid
  const g = new THREE.Group(), cm = mat(THREE, o.color, null, { roughness: 0.9 }), dk = mat(THREE, o.peak || '#2a2220', null, { roughness: 0.45 }), gold = mat(THREE, o.trim || '#e0b84a', null, { roughness: 0.4, metalness: 0.3 });
  const bandC = o.braid ? (o.trim || '#e0b84a') : (o.band || shade(o.color, 0.72));
  g.add(ring(THREE, 0.25, 0.085, 0.07, bandC, 0.006));
  const crown = new THREE.Mesh(shell(THREE, [[0.252, 0.0], [0.27, 0.045], [0.3, 0.085], [0.3, 0.1], [0.24, 0.112], [0.0, 0.116]], 0.012, 40), cm); crown.position.y = 0.15; crown.scale.set(1, 1, 1.02); g.add(crown);
  const top = new THREE.Mesh(new THREE.TorusGeometry(0.296, 0.012, 6, 48).rotateX(Math.PI / 2), mat(THREE, shade(o.color, 0.86), null, { roughness: 0.9 })); top.position.y = 0.243; top.scale.set(1, 1, 1.02); g.add(top);   // piping round the top
  const pk = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.014, 40, 1, false, -Math.PI * 0.4, Math.PI * 0.8).scale(1, 1, 0.66), dk); pk.position.set(0, 0.07, 0.1); pk.rotation.x = 0.34; g.add(pk);
  if (o.braid) { const e = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.009, 6, 40, Math.PI * 0.8).scale(1, 0.66, 1), gold); e.rotation.set(Math.PI / 2 + 0.34, 0, Math.PI * 0.1); e.position.set(0, 0.075, 0.1); g.add(e); }
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.009, 6, 40, Math.PI * 0.9), o.braid ? gold : dk); strap.rotation.set(Math.PI / 2, 0, Math.PI * 0.05); strap.position.y = 0.095; g.add(strap);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), gold); b.position.set(s * 0.215, 0.097, 0.13); g.add(b); }
  // badge: a gold oval wreath with a white-and-blue roundel (crown on the braided cap)
  const bd = new THREE.Group(); bd.position.set(0, 0.2, 0.27); bd.rotation.x = -0.1; g.add(bd);
  const wr = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 6, 20), gold); wr.scale.set(0.9, 1.1, 1); bd.add(wr);
  const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 18).rotateX(Math.PI / 2), mat(THREE, '#2f5fb0', null, { roughness: 0.5 })); bd.add(rd);
  const cr = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.012), mat(THREE, '#f4f2ee', null, { roughness: 0.5 })); cr.position.z = 0.006; bd.add(cr); const cr2 = cr.clone(); cr2.rotation.z = Math.PI / 2; bd.add(cr2);
  if (o.braid) { const cw = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.03, 5), gold); cw.position.set(0, 0.056, 0); bd.add(cw); }
  g.userData.bottom = 0.07; return g; }
function m1(THREE, o) {   // WW2 US M1 steel helmet (ep 031): a deep round dome with a flared, rolled rim, low over the ears, and a chin strap hanging loose
  const g = new THREE.Group();
  const prof = [[0.318, 0.0], [0.312, 0.01], [0.3, 0.026], [0.29, 0.064], [0.272, 0.128], [0.236, 0.196], [0.17, 0.255], [0.09, 0.287], [0.0, 0.298]];
  const sh = new THREE.Mesh(shell(THREE, prof, 0.012, 48), mat(THREE, o.color, null, { roughness: 0.62 })); sh.scale.set(1, 1, 1.06); g.add(sh);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.318, 0.011, 8, 56).rotateX(Math.PI / 2), mat(THREE, shade(o.color, 0.82), null, { roughness: 0.6 })); rim.scale.set(1, 1, 1.06); g.add(rim);
  const sm = mat(THREE, o.strap || '#7a6a42', null, { roughness: 0.8 });
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 5, 14, Math.PI * 0.9), sm); st.position.set(s * 0.295, -0.035, 0.04); st.rotation.set(0, Math.PI / 2, Math.PI * 1.05); g.add(st); }
  g.position.y = 0.02; g.userData.bottom = 0.02; return g; }
function nursecap(THREE, o) {   // 1920 Red Cross nurse's starched white head-veil: a stiff band across the brow with a red cross, a soft cap and veil falling behind and beside the head
  const g = new THREE.Group(), wm = mat(THREE, o.color, null, { roughness: 0.85, side: THREE.DoubleSide }), rm = mat(THREE, o.cross || '#d42a2a', null, { roughness: 0.6 });
  g.add(dome(THREE, domeProf(0.262, 0.06, 0.24, 0.55), o.color));
  g.add(ring(THREE, 0.266, 0.075, 0.05, shade(o.color, 0.97), 0.012));
  // veil: a sheet hanging from the cap round the back and sides down to the jaw
  const fn = (u, v) => { const th = Math.PI * 0.42 + u * Math.PI * 1.16, r = 0.27 + 0.06 * v + 0.012 * Math.sin(th * 7) * v, y = 0.1 - 0.42 * v; return new THREE.Vector3(Math.sin(th) * r, y, Math.cos(th) * r * 0.96); };
  g.add(new THREE.Mesh(sheet(THREE, fn, 40, 6, { thick: 0.01, closedU: false }), wm));
  const cb = new THREE.Group(); cb.position.set(0, 0.09, 0.268); g.add(cb);
  cb.add(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.012), rm)); cb.add(new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.075, 0.012), rm));
  g.userData.bottom = 0.05; return g; }
function homburg(THREE, o) {   // dark felt homburg: a tall crown with a gutter crease down the middle, a wide band and a stiff brim curled up all round with a bound edge
  const g = new THREE.Group(), fm = mat(THREE, o.color, null, { roughness: 0.85 });
  const cg = shell(THREE, [[0.205, 0.0], [0.2, 0.08], [0.19, 0.16], [0.17, 0.2], [0.11, 0.22], [0.0, 0.215]], 0.012, 48);
  { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); if (y > 0.15) { const k = Math.exp(-(x * x) / 0.0025) * (y - 0.15) / 0.07; p.setY(i, y - 0.045 * k); } } cg.computeVertexNormals(); }
  const c = new THREE.Mesh(cg, fm); c.position.y = 0.12; c.scale.set(1, 1, 1.06); g.add(c);
  g.add(ring(THREE, 0.208, 0.045, 0.12, o.trim || '#1a1618', 0.005));
  const fn = (u, v) => { const th = u * TAU, r = 0.2 + 0.1 * v, y = 0.12 + 0.05 * Math.pow(v, 2.2) * (0.7 + 0.3 * Math.pow(Math.abs(Math.sin(th)), 1.2)); return new THREE.Vector3(Math.sin(th) * r, y, Math.cos(th) * r * 1.02); };
  g.add(new THREE.Mesh(sheet(THREE, fn, 64, 4, { thick: 0.012, sign: -1 }), fm));
  const edge = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.008, 6, 64).rotateX(Math.PI / 2), mat(THREE, o.trim || '#1a1618', null, { roughness: 0.7 })); edge.position.y = 0.162; edge.scale.set(1, 1, 1.02); g.add(edge);
  g.userData.bottom = 0.12; return g; }
function topper(THREE, o) {   // silk top hat: a tall slightly waisted crown, a band and a brim curled at the sides
  const g = new THREE.Group(), fm = mat(THREE, o.color, null, { roughness: 0.35 });
  const cr = new THREE.Mesh(shell(THREE, [[0.2, 0.0], [0.19, 0.12], [0.188, 0.22], [0.2, 0.33], [0.2, 0.345], [0.0, 0.35]], 0.012, 48), fm); cr.position.y = 0.13; g.add(cr);
  g.add(ring(THREE, 0.198, 0.06, 0.13, o.trim || '#1a1618', 0.004));
  const fn = (u, v) => { const th = u * TAU, r = 0.195 + 0.1 * v, y = 0.13 + 0.04 * v * v * Math.pow(Math.abs(Math.sin(th)), 1.5) - 0.01 * v * Math.pow(Math.cos(th), 2); return new THREE.Vector3(Math.sin(th) * r, y, Math.cos(th) * r * 0.98); };
  g.add(new THREE.Mesh(sheet(THREE, fn, 64, 4, { thick: 0.012, sign: -1 }), fm)); g.userData.bottom = 0.13; return g; }

const DEF = {
  tricorn: { color: '#2a2226', trim: '#b08a4a' }, captain: { color: '#1e1a22', trim: '#e0b84a', plume: '#f4efe6' },
  bandana: { color: '#c43a2e', dots: null }, knit: { color: '#a8322c', trim: null, pom: true }, straw: { color: '#d8b870', trim: '#7a3a2a' },
  bicorn: { color: '#1e1a22', trim: '#e0b84a' },
  beanie: { color: '#c0392b', trim: null, pom: false }, flatcap: { color: '#8a95a6', trim: null }, bowler: { color: '#2a2628', trim: '#3a2a2a' }, chef: { color: '#f4f2ee' },
  furhood: { color: '#3f5a7a', fur: '#ece0c6' }, aviator: { color: '#6a4028', fur: '#efe4cc' },
  kepi: { color: '#8a7f52', trim: '#e0b84a', peak: '#2a2220', braid: false }, kepiroyal: { color: '#7d7a5a', trim: '#e8c050', peak: '#1e1a1c', braid: true }, nursecap: { color: '#f6f4ee', cross: '#d42a2a' }, m1: { color: '#5e6c34', strap: '#7a6a42' },
  homburg: { color: '#2c2a30', trim: '#141216' }, topper: { color: '#1e1c22', trim: '#141216' },
};
export const HAT_KINDS = Object.keys(DEF);
// ---- flat cel mode (opts.flat, used by the sticky cut-out figures): every textured / physical material becomes a hard
// 2-tone toon (about 85% base colour, a clean 15% shadow band), the noisy felt / straw / knit / braid / lace / feather
// textures go, and a few simple vector lines stand in for them (knit ribs, straw rows). Bandana prints are kept.
const FLATM = new Map();
function celRamp(THREE) { return once('celRamp', () => { const d = new Uint8Array(7 * 4); [70, 255, 255, 255, 255, 255, 255].forEach((v, i) => d.set([v, v, v, 255], i * 4));
  const t = new THREE.DataTexture(d, 7, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }); }
function lineTex(THREE, key, draw) { return once('line_' + key, () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = 'rgba(40,28,30,.55)'; x.lineWidth = 7; x.lineCap = 'round'; draw(x); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }); }
function flatten(THREE, g, kind) {
  const noisy = new Set([feltTex, braidTex, laceTex, yarnTex, knitTex, strawTex, ribbonTex, featherTex, leatherTex].map((f) => f(THREE).map));
  const ribs = lineTex(THREE, 'ribs', (x) => { for (const u of [32, 96]) { x.beginPath(); x.moveTo(u, -10); x.lineTo(u, 138); x.stroke(); } });
  const rows = lineTex(THREE, 'rows', (x) => { x.beginPath(); x.moveTo(-10, 64); x.lineTo(138, 64); x.stroke(); });
  g.traverse((m) => { if (!m.isMesh || m.userData.ink) return; const o = m.material; if (!o || !o.color) return;
    const src = o.map, lines = src === knitTex(THREE).map ? ribs : src === strawTex(THREE).map ? rows : null, keep = src && !noisy.has(src) ? src : null;
    const key = o.color.getHexString() + '|' + (lines ? lines.uuid : '') + '|' + (keep ? keep.uuid : '') + '|' + o.side;
    if (!FLATM.has(key)) { const c = o.color.clone(), lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      if (lum < 0.06) c.lerp(new THREE.Color('#5a5266'), 0.5 * (1 - lum / 0.06));   // near-black felt keeps a readable shape (shadow band still shows)
      if (lum > 0.55) c.multiplyScalar(0.55 / lum + (1 - 0.55 / lum) * 0.35);          // whites (plumes, rolls) stay under the bloom threshold
      FLATM.set(key, new THREE.MeshToonMaterial({ color: c.clone().multiplyScalar(0.36), emissive: c.clone().multiplyScalar(0.74), map: keep || lines, emissiveMap: keep || lines, gradientMap: celRamp(THREE), side: o.side })); }
    m.material = FLATM.get(key); m.castShadow = m.receiveShadow = false; });
  // loose straws poking out of the brim are texture noise in this look
  if (kind === 'straw') g.traverse((m) => { if (m.isMesh && m.geometry.type === 'BoxGeometry' && m.userData.noInk) m.visible = false; });
}
export function makeHat(THREE, kind = 'tricorn', opts = {}) {
  THREE_BA = THREE.Float32BufferAttribute;
  const o = { ...(DEF[kind] || DEF.tricorn), ...Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined)) };
  const SIMPLE = { beanie, flatcap, bowler, chef, furhood, aviator, kepi, kepiroyal: kepi, nursecap, homburg, topper, m1 };
  const g = SIMPLE[kind] ? SIMPLE[kind](THREE, o) : kind === 'captain' ? tricorn(THREE, o, true) : kind === 'bandana' ? bandana(THREE, o) : kind === 'knit' ? knit(THREE, o) : kind === 'straw' ? straw(THREE, o) : kind === 'bicorn' ? bicorn(THREE, o) : tricorn(THREE, o, false);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  if (opts.flat) flatten(THREE, g, kind);
  addInk(THREE, g, 0.006);
  g.userData.isHat = true; g.userData.kind = kind; g.name = 'hat-' + kind;
  return g;
}
export function hatTriangles(g) { let n = 0; g.traverse((m) => { if (m.isMesh && !m.userData.ink) { const geo = m.geometry; n += (geo.index ? geo.index.count : geo.attributes.position.count) / 3; } }); return n; }
