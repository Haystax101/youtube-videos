// Set for dark story 023 "ATM heist" (sticky family, as 016 sets_store): a classic New York diner on an early-evening
// street corner, 2013. Bright, saturated, chrome-and-red. Room x -3.3..3.3, z -5.5..5.0, ceiling 3.1.
// WINDOW WALL (x = -3.3): four red tufted-vinyl booths (tables c = 2.55, 0.53, -1.49, -3.51; benches c +- 0.35..0.86, aisle
// ends at x -1.68), formica tables with condiments (napkin dispenser, ketchup, mustard, salt, pepper, sugar) and tabletop
// jukebox selectors, pendant globes over each table; big windows (sill 0.92, top 2.45) with chrome mullions. The crew
// member's booth is the front one (c = 2.55): his burger and coffee, his partner's cold mug, a newspaper, and the DUFFEL BAG
// on the bench beside him (aisle end). Front corner: a full jukebox; above it in the window the neon DINER / OPEN 24 HOURS
// sign, hung facing the street (reads backwards from inside). FRONT WALL (z = 5): glass door x -1.06..-0.14 (hinge at -0.14,
// swings in), brass bell above it, OPEN neon, reversed window lettering, gumball machines, a lit pie fridge.
// COUNTER: customer face x 1.15, top y 1.06, z -4.6..2.6, ribbed stainless front with a red band, pink boomerang formica top,
// foot rail, ten red stools (x 0.74, seat 0.78); on it condiments, mugs, a rotating dessert case, cake domes, the register.
// Back bar on the x = 3.3 wall: coffee machines, milkshake mixers, toaster, mug shelf, teal tile, four lit menu boards under
// a teal soffit with a red neon edge. Kitchen wall (z = -5.5): swing door, pass window with heat lamps, a neon clock.
// OUTSIDE: sidewalks, kerbs, two streets, a parked yellow cab (x -8, z 4.6) and one crossing (z 11.6), lamp post, hydrant,
// news boxes, a tree, striped awnings, and a painted evening backdrop of walk-ups and shopfronts (cylinder r 26).
// Builder adds one child Group to `set`; userData: bag, door, doorOpen, bell, dinerNeon, manBench, seats, cabs, windowBg,
//   anchors, cams.
//   bag: Group (base centre on the seat); bag.userData.open(k) 0 shut .. 1 lids folded out, cash showing.
//   door: Group hinged at (-0.14, 0, 5.02); door.userData.open(k) 0 shut .. 1 = 93 deg inward (U.doorOpen is the same fn).
//   manBench: the seat Group for the seated man (pass as `seat` to tools/check_overlap.cjs); seats: every bench by key.
//   windowBg = { canvas, ctx, tex, mesh, draw } of the street backdrop.
// Exports: buildDiner, makeCashStack, makeBag, drawBill, drawMenu, drawStreet, LIGHTS, GLOWS.
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 / 014 / 015) ----------------
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...o });
const texM = (T, o = {}) => std('#ffffff', { ...T, normalScale: new THREE.Vector2(0.9, 0.9), ...o });
function add(m, x = 0, y = 0, z = 0, p) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d, mat, x, y, z, p, r = 0.02) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat), x, y, z, p);
const cyl = (r1, r2, h, mat, x, y, z, p, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat), x, y, z, p);
const sph = (r, mat, x, y, z, p, ws = 18, hs = 12) => add(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat), x, y, z, p);
const plane = (w, h, mat, x, y, z, p, ry = 0) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), x, y, z, p); m.rotation.y = ry; m.castShadow = false; return m; };
function tbox(w, h, d, T, tile, x, y, z, p, o = {}) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + x) / tile, (pz + z) / tile); else if (nx > 0.5) uv.setXY(i, (pz + z) / tile, (py + y) / tile); else uv.setXY(i, (px + x) / tile, (py + y) / tile); }
  return add(new THREE.Mesh(g, texM(T, o)), x, y, z, p); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const ink = (g, w = 0.01) => { addInk(THREE, g, w); return g; };
const glowMat = (c, k = 1) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 }); m.userData.glowK = k; GLOWS.push(m); return m; };
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }
const noInk = (o) => { o.traverse(m => (m.userData.noInk = true)); return o; };
const noShadow = (o) => { o.traverse(m => { m.castShadow = false; }); return o; };
function liveScreen(w, h, cw, chh, draw, lit = false) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mat = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.userData.noInk = true; mesh.userData.noCheck = true; mesh.receiveShadow = lit;
  return { canvas, ctx, tex, mesh, draw }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const fitText = (x, t, maxW, fs, wt = 800) => { x.font = `${wt} ${fs}px Poppins`; while (x.measureText(t).width > maxW && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px Poppins`; } return fs; };
const ctext = (x, t, cx, cy, maxW, fs, col, wt = 800) => { x.fillStyle = col; fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const otext = (x, t, cx, cy, maxW, fs, col, oc, ow, wt = 800) => { fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = oc; x.lineWidth = ow; x.strokeText(t, cx, cy); x.fillStyle = col; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const pad2 = (n) => String(n).padStart(2, '0');
// a catenary between two points (sag metres), n+1 points
const cat = (a, b, sag, n = 16) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); } return out; };

// ---------------- painted textures ----------------
function plasterTex({ base = '#fbf1dc', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(120,100,80)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// black-and-white checker: 4 x 4 tiles of 0.3 m per 1.2 m repeat, glossy with a soft highlight streak and grout
function checkerTex({ seed = 41 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, W, H) => { const r = rng(seed), s = W / 4;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * s, Y = j * s, dark = (i + j) % 2; x.fillStyle = dark ? '#1c1e26' : '#f8f4ea'; x.fillRect(X, Y, s, s);
      for (let q = 0; q < 40; q++) { x.fillStyle = dark ? `rgba(90,96,120,${0.05 + r() * 0.08})` : `rgba(170,150,120,${0.04 + r() * 0.07})`; x.beginPath(); x.ellipse(X + r() * s, Y + r() * s, 4 + r() * 16, 2 + r() * 8, r() * 3, 0, 7); x.fill(); }
      x.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.4)'; x.fillRect(X + 12, Y + 12, s * 0.5, 4);
      x.strokeStyle = 'rgba(120,118,112,.9)'; x.lineWidth = 3; x.strokeRect(X + 1.5, Y + 1.5, s - 3, s - 3); hx.fillStyle = '#404040'; hx.fillRect(X, Y, s, 3); hx.fillRect(X, Y, 3, s); } }, { strength: 0.9 });
}
// ribbed stainless steel: vertical flutes (u across), bright/dark banding + brushed streaks
function ribTex({ n = 16, base = 200 } = {}) {
  return K.paint(THREE, 512, 256, (x, hx, W, H) => { const r = rng(5), s = W / n;
    for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * s, 0, (i + 1) * s, 0); g.addColorStop(0, `rgb(${base - 70},${base - 66},${base - 56})`); g.addColorStop(0.35, `rgb(${base + 40},${base + 42},${base + 48})`); g.addColorStop(0.7, `rgb(${base},${base + 2},${base + 10})`); g.addColorStop(1, `rgb(${base - 80},${base - 76},${base - 66})`);
      x.fillStyle = g; x.fillRect(i * s, 0, s, H); const hg = hx.createLinearGradient(i * s, 0, (i + 1) * s, 0); hg.addColorStop(0, '#202020'); hg.addColorStop(0.5, '#ffffff'); hg.addColorStop(1, '#202020'); hx.fillStyle = hg; hx.fillRect(i * s, 0, s, H); }
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.08})`; x.fillRect(r() * W, r() * H, 1, 20 + r() * 80); } }, { strength: 1.6 });
}
// tufted vinyl: vertical channels with a highlight down each roll and a dark stitched seam between
function vinylTex({ c = '#d8262e', n = 6 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const s = W / n;
    for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * s, 0, (i + 1) * s, 0); g.addColorStop(0, shade(c, 0.62)); g.addColorStop(0.3, shade(c, 1.08)); g.addColorStop(0.45, shade(c, 1.22, 14)); g.addColorStop(0.75, shade(c, 0.96)); g.addColorStop(1, shade(c, 0.6));
      x.fillStyle = g; x.fillRect(i * s, 0, s, H); x.fillStyle = shade(c, 0.4); x.fillRect(i * s, 0, 3, H);
      x.fillStyle = 'rgba(255,255,255,.18)'; for (let yy = 4; yy < H; yy += 14) x.fillRect(i * s + 6, yy, 2, 6);
      const hg = hx.createLinearGradient(i * s, 0, (i + 1) * s, 0); hg.addColorStop(0, '#000000'); hg.addColorStop(0.5, '#ffffff'); hg.addColorStop(1, '#000000'); hx.fillStyle = hg; hx.fillRect(i * s, 0, s, H); } }, { strength: 1.8 });
}
// boomerang formica: white with turquoise / red / yellow / grey boomerangs and gold flecks
function formicaTex({ base = '#ece6d8', seed = 3 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H); const C = ['#2ab8b0', '#e8323a', '#ffc83a', '#9aa0ac', '#3a8ad8'];
    for (let i = 0; i < 70; i++) { const cx = r() * W, cy = r() * H, s = 10 + r() * 14, a = r() * 6.3; x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = C[i % C.length]; x.globalAlpha = 0.8;
      x.beginPath(); x.moveTo(-s, -s * 0.3); x.quadraticCurveTo(0, s * 0.5, s, -s * 0.3); x.lineTo(s * 0.8, 0.1 * s); x.quadraticCurveTo(0, s * 0.95, -s * 0.8, 0.1 * s); x.fill(); x.restore(); }
    x.globalAlpha = 1; for (let i = 0; i < 500; i++) { x.fillStyle = r() < 0.5 ? '#d8b04a' : '#7a7f8a'; x.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 0.2 });
}
// pressed-tin ceiling: 0.6 m squares with an embossed rosette and a raised border, warm white
function tinTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const s = W / 2; x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H); hx.fillStyle = '#606060'; hx.fillRect(0, 0, W, H);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = i * s, Y = j * s, cx = X + s / 2, cy = Y + s / 2;
    x.strokeStyle = '#e8dcc4'; x.lineWidth = 6; x.strokeRect(X + 8, Y + 8, s - 16, s - 16); hx.strokeStyle = '#ffffff'; hx.lineWidth = 8; hx.strokeRect(X + 8, Y + 8, s - 16, s - 16); hx.strokeRect(X + 30, Y + 30, s - 60, s - 60);
    for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4; hx.fillStyle = '#e0e0e0'; hx.beginPath(); hx.ellipse(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40, 30, 12, a, 0, 7); hx.fill(); x.fillStyle = 'rgba(200,180,140,.25)'; x.beginPath(); x.ellipse(cx + Math.cos(a) * 40 + 3, cy + Math.sin(a) * 40 + 3, 30, 12, a, 0, 7); x.fill(); }
    hx.fillStyle = '#ffffff'; hx.beginPath(); hx.arc(cx, cy, 18, 0, 7); hx.fill(); x.fillStyle = 'rgba(200,180,140,.3)'; x.beginPath(); x.arc(cx + 3, cy + 3, 18, 0, 7); x.fill(); } }, { strength: 2.4 }); }
function brickTex() { return K.paint(THREE, 512, 256, (x, hx, W, H) => { const r = rng(91); x.fillStyle = '#e8e0d4'; x.fillRect(0, 0, W, H); const bw = 64, bh = 32;
  for (let j = 0; j < H / bh; j++) for (let i = -1; i < W / bw + 1; i++) { const X = i * bw + (j % 2) * bw / 2, Y = j * bh; x.fillStyle = ['#b8442e', '#c4502e', '#a83c2a', '#cc5a38'][Math.floor(r() * 4)]; x.fillRect(X + 3, Y + 3, bw - 6, bh - 6); hx.fillStyle = '#c0c0c0'; hx.fillRect(X + 3, Y + 3, bw - 6, bh - 6); } }, { strength: 1.4 }); }
function concreteTex({ seed = 61, base = '#cfd0d4' } = {}) { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 60, ['rgb(90,90,100)', 'rgb(255,255,255)'], 0.02, 0.05, 10, 60);
  x.strokeStyle = 'rgba(70,72,80,.7)'; x.lineWidth = 4; x.strokeRect(2, 2, W - 4, H - 4); hx.fillStyle = '#303030'; hx.fillRect(0, 0, W, 5); hx.fillRect(0, 0, 5, H); }, { strength: 1 }); }
function asphaltTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(71); x.fillStyle = '#4a4c56'; x.fillRect(0, 0, W, H); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '20,20,26' : '140,140,150'},${0.2 + r() * 0.3})`; x.fillRect(r() * W, r() * H, 2, 2); }
  K.blotch(x, W, H, r, 30, ['rgb(30,30,40)', 'rgb(120,120,130)'], 0.04, 0.08, 20, 90); }, { strength: 0.6 }); }

// ---------------- the money ----------------
// a generic green banknote (512 x 218, about 2.35 : 1): ornate border, a portrait oval, "100" in the corners. Not a real design.
export function drawBill(x, W, H) { const k = W / 512;
  x.fillStyle = '#d6e6c4'; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.6); g.addColorStop(0, 'rgba(255,255,240,.5)'); g.addColorStop(1, 'rgba(90,130,80,.25)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#3a6a3a'; x.lineWidth = 8 * k; x.strokeRect(10 * k, 10 * k, W - 20 * k, H - 20 * k); x.lineWidth = 2 * k; x.strokeRect(20 * k, 20 * k, W - 40 * k, H - 40 * k);
  x.strokeStyle = 'rgba(58,106,58,.35)'; x.lineWidth = 1.5 * k; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(W * 0.5, H * 0.5, 40 * k + i * 9 * k, 22 * k + i * 4 * k, 0, 0, 7); x.stroke(); }
  x.fillStyle = '#f2f6e8'; x.beginPath(); x.ellipse(W * 0.5, H * 0.5, 54 * k, 70 * k, 0, 0, 7); x.fill(); x.strokeStyle = '#2e5a2e'; x.lineWidth = 5 * k; x.stroke();
  x.fillStyle = '#5a7a5a'; x.beginPath(); x.ellipse(W * 0.5, H * 0.44, 22 * k, 27 * k, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(W * 0.5, H * 0.72, 42 * k, 28 * k, 0, Math.PI, 0); x.fill();
  for (const [cx, cy] of [[62, 52], [W / k - 62, 52], [62, H / k - 46], [W / k - 62, H / k - 46]]) ctext(x, '100', cx * k, cy * k, 90 * k, 40 * k, '#2a5a2a');
  ctext(x, 'ONE HUNDRED', W * 0.5, H - 30 * k, 200 * k, 20 * k, '#2a5a2a'); ctext(x, 'RESERVE NOTE', W * 0.5, 34 * k, 200 * k, 18 * k, '#2a5a2a', 700);
  x.fillStyle = '#3a6a3a'; x.beginPath(); x.arc(W * 0.24, H * 0.5, 28 * k, 0, 7); x.fill(); x.fillStyle = '#d6e6c4'; x.beginPath(); x.arc(W * 0.24, H * 0.5, 20 * k, 0, 7); x.fill();
  x.fillStyle = '#c87a3a'; ctext(x, '100', W * 0.78, H * 0.55, 90 * k, 52 * k, '#b8742e'); }
// paper edges of a stack seen from the side: many thin green lines
function drawEdge(x, W, H) { const r = rng(17); x.fillStyle = '#bcd6a8'; x.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 3) { x.fillStyle = r() < 0.5 ? 'rgba(60,110,60,.5)' : 'rgba(255,255,240,.6)'; x.fillRect(0, y, W, 1.2); } }
function drawBand(x, W, H) { x.fillStyle = '#e8b83a'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8941a'; x.fillRect(0, 0, W, 6); x.fillRect(0, H - 6, W, 6); x.save(); x.translate(W / 2, H / 2); x.rotate(-Math.PI / 2); ctext(x, '$10,000', 0, 0, H * 0.86, W * 0.62, '#5a3a0a'); x.restore(); }
let CASH = null;
function cashMats() { if (CASH && CASH.T === THREE) return CASH;
  const bill = canvasTex(512, 218, drawBill), edge = canvasTex(256, 64, drawEdge), band = canvasTex(64, 256, drawBand), bandS = canvasTex(64, 32, (x, W, H) => { x.fillStyle = '#e8b83a'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8941a'; x.fillRect(0, 0, 6, H); x.fillRect(W - 6, 0, 6, H); });
  const mb = new THREE.MeshStandardMaterial({ map: bill, roughness: 0.85 }), me = new THREE.MeshStandardMaterial({ map: edge, roughness: 0.9 }), mbd = new THREE.MeshStandardMaterial({ map: band, roughness: 0.7 }), mbs = new THREE.MeshStandardMaterial({ map: bandS, roughness: 0.7 });
  return (CASH = { T: THREE, stack: [me, me, mb, mb, me, me], band: [mbs, mbs, mbd, mbd, mbs, mbs], edge: me, bill: mb }); }
// A banded stack of $100 bills, 0.156 x 0.018 x 0.066 m (long axis x, face up +y), resting on y = 0. Bills slightly fanned.
export function makeCashStack(THREE_, { seed = 1, t = 0.018 } = {}) { if (THREE_) THREE = THREE_; const M = cashMats(), r = rng(seed), g = new THREE.Group(); g.userData.name = 'cash';
  const n = 3, h = t / n; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.156, h, 0.066), M.stack); m.position.set((r() - 0.5) * 0.004, h * (i + 0.5), (r() - 0.5) * 0.003); m.rotation.y = (r() - 0.5) * 0.04; m.castShadow = m.receiveShadow = true; g.add(m); }
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.036, t + 0.002, 0.068), M.band); b.position.y = t / 2; b.castShadow = true; g.add(b); return g; }

// ---------------- signs, menus, backdrop ----------------
// the menu lightbox boards (lit): coloured header and item / price lines
export function drawMenu(x, W, H, { title = 'BREAKFAST', head = '#e2302a', items = [] } = {}) { const k = W / 800;
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H); x.fillStyle = head; x.fillRect(0, 0, W, 96 * k); otext(x, title, W / 2, 50 * k, W * 0.86, 66 * k, '#ffffff', shade(head, 0.5), 8 * k);
  x.fillStyle = '#ffd23a'; x.fillRect(0, 96 * k, W, 10 * k); const lh = (H - 130 * k) / Math.max(items.length, 1);
  items.forEach(([n, p], i) => { const y = 136 * k + lh * (i + 0.45); x.fillStyle = '#1a1a22'; fitText(x, n, W * 0.62, 34 * k, 700); x.textBaseline = 'middle'; x.fillText(n, 36 * k, y); x.fillStyle = '#c4202a'; x.font = `800 ${36 * k}px Poppins`; x.textAlign = 'right'; x.fillText(p, W - 36 * k, y);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(26,26,34,.18)'; for (let d = 36 * k + x.measureText(n).width; d < W - 160 * k; d += 14 * k) x.fillRect(d + 20 * k, y + 8 * k, 5 * k, 3 * k); }); }
// neon tubes on a transparent canvas; mirror = true draws it reversed (a sign seen from behind the glass)
function drawNeon(x, W, H, { text = 'DINER', col = '#ff2a6a', rim = '#3ad8ff', mirror = true, fs = 0.62, sub = null, subCol = '#ffd23a' } = {}) {
  x.clearRect(0, 0, W, H); x.save(); if (mirror) { x.translate(W, 0); x.scale(-1, 1); }
  const tube = (draw, c, w) => { x.lineJoin = 'round'; x.lineCap = 'round'; x.shadowColor = c; x.shadowBlur = w * 3; x.strokeStyle = c; x.lineWidth = w; draw(); x.stroke(); x.shadowBlur = 0; x.strokeStyle = '#ffffff'; x.lineWidth = w * 0.35; draw(); x.stroke(); };
  tube(() => { x.beginPath(); x.roundRect(W * 0.04, H * 0.06, W * 0.92, H * 0.88, H * 0.2); }, rim, H * 0.04);
  x.font = `800 ${H * fs}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; const ty = sub ? H * 0.42 : H * 0.53;
  for (const [c, w, a] of [[col, H * 0.06, 0.9]]) { x.shadowColor = c; x.shadowBlur = w * 2.4; x.strokeStyle = c; x.lineWidth = w; x.strokeText(text, W / 2, ty); x.shadowBlur = 0; x.strokeStyle = '#fff0f6'; x.lineWidth = w * 0.32; x.strokeText(text, W / 2, ty); }
  if (sub) { x.font = `800 ${H * 0.2}px Poppins`; x.shadowColor = subCol; x.shadowBlur = 16; x.strokeStyle = subCol; x.lineWidth = H * 0.03; x.strokeText(sub, W / 2, H * 0.78); x.shadowBlur = 0; x.strokeStyle = '#fffbe8'; x.lineWidth = H * 0.01; x.strokeText(sub, W / 2, H * 0.78); }
  x.restore(); }
// Painted early-evening New York street across the road. Curved backdrop (radius 26, 30 m tall, centred y 3): ground (y 0) at
// canvas y 0.6 H, eye level (y 1.4) at 0.553 H. Brick walk-ups with fire escapes and rooftop water towers, shopfronts with
// striped awnings and generic signs, street lamps, a yellow cab, warm lit windows, a sunset sky.
export function drawStreet(x, W, H, seed = 11, ppm = W / 101) { const r = rng(seed), gy = H * 0.6;
  const g = x.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#2a58d0'); g.addColorStop(0.35, '#5a8ae8'); g.addColorStop(0.62, '#b89ae0'); g.addColorStop(0.8, '#ff9ab0'); g.addColorStop(1, '#ffc888'); x.fillStyle = g; x.fillRect(0, 0, W, gy);
  for (let i = 0; i < 9; i++) { const cx = r() * W, cy = gy * (0.1 + r() * 0.3), s = 60 + r() * 90; x.fillStyle = 'rgba(255,200,220,.45)'; for (let q = 0; q < 5; q++) { x.beginPath(); x.ellipse(cx + (q - 2) * s * 0.6, cy - (q % 2) * s * 0.2, s * 0.75, s * 0.22, 0, 0, 7); x.fill(); } }
  // far skyline silhouettes (a spire or two)
  x.fillStyle = '#7a78c8'; let u = 0; while (u < W) { const w = (8 + r() * 14) * ppm, h = (18 + r() * 26) * ppm; x.fillRect(u, gy - h, w, h); if (r() < 0.15) { x.beginPath(); x.moveTo(u + w * 0.3, gy - h); x.lineTo(u + w * 0.5, gy - h - 12 * ppm); x.lineTo(u + w * 0.7, gy - h); x.fill(); } u += w + r() * 4 * ppm; }
  x.fillStyle = 'rgba(255,230,180,.55)'; for (let i = 0; i < 300; i++) x.fillRect(r() * W, gy - (4 + r() * 36) * ppm, 0.5 * ppm, 0.7 * ppm);
  // near row: walk-ups
  const BR = ['#b8442e', '#c86a3a', '#8a3a2e', '#d8a070', '#a8583e', '#7a5a8a', '#4a7a8a', '#c8b090'], AW = [['#e2302a', '#ffffff'], ['#2a8a4a', '#ffffff'], ['#2a5ab8', '#ffffff'], ['#ffd23a', '#e2302a'], ['#1a1a22', '#ffd23a'], ['#ff7a2a', '#ffffff']];
  const SIGNS = ['DELI', 'PIZZA', 'BAKERY', 'HARDWARE', 'LAUNDRY', 'SHOES', 'FLOWERS', 'BAGELS', 'BARBER', 'NEWS', 'TAILOR', 'GROCERY'];
  u = -r() * 4 * ppm; let si = 0;
  while (u < W) { const w = (7 + r() * 5) * ppm, fl = 4 + Math.floor(r() * 3), fh = 3.1 * ppm, top = gy - 4.2 * ppm - fl * fh, bc = BR[Math.floor(r() * BR.length)];
    x.fillStyle = bc; x.fillRect(u, top, w, gy - top); x.fillStyle = 'rgba(0,0,0,.12)'; for (let yy = top; yy < gy - 4.2 * ppm; yy += 0.26 * ppm) x.fillRect(u, yy, w, 0.05 * ppm);
    x.fillStyle = shade(bc, 0.7); x.fillRect(u - 0.3 * ppm, top - 0.8 * ppm, w + 0.6 * ppm, 0.8 * ppm); x.fillStyle = shade(bc, 1.25); x.fillRect(u - 0.3 * ppm, top - 0.25 * ppm, w + 0.6 * ppm, 0.25 * ppm);
    for (let i = 0; i < 10; i++) x.fillRect(u + (i + 0.3) * w / 10, top - 0.8 * ppm, 0.25 * ppm, 0.4 * ppm);
    const nw = Math.max(2, Math.round(w / (2.2 * ppm)));
    for (let f = 0; f < fl; f++) for (let i = 0; i < nw; i++) { const wx = u + (i + 0.5) * w / nw - 0.55 * ppm, wy = top + f * fh + 0.6 * ppm; x.fillStyle = '#f4ecdc'; x.fillRect(wx - 0.12 * ppm, wy - 0.12 * ppm, 1.34 * ppm, 2.0 * ppm);
      x.fillStyle = r() < 0.4 ? '#ffd87a' : (r() < 0.5 ? '#6a8ac8' : '#9ab8e8'); x.fillRect(wx, wy, 1.1 * ppm, 1.76 * ppm); x.fillStyle = '#f4ecdc'; x.fillRect(wx, wy + 0.8 * ppm, 1.1 * ppm, 0.12 * ppm); x.fillRect(wx + 0.5 * ppm, wy, 0.1 * ppm, 1.76 * ppm);
      x.fillStyle = shade(bc, 0.65); x.fillRect(wx - 0.2 * ppm, wy + 1.86 * ppm, 1.5 * ppm, 0.18 * ppm); }
    if (r() < 0.65) { const fx = u + w * 0.12, fw = w * 0.42; x.strokeStyle = '#1e1e26'; x.lineWidth = 0.09 * ppm; for (let f = 1; f < fl; f++) { const fy = top + f * fh + 0.4 * ppm; x.strokeRect(fx, fy, fw, 0.01); x.beginPath(); x.moveTo(fx, fy - 0.9 * ppm); x.lineTo(fx + fw, fy - 0.9 * ppm); x.stroke();
      for (let q = 0; q <= 8; q++) { x.beginPath(); x.moveTo(fx + q * fw / 8, fy); x.lineTo(fx + q * fw / 8, fy - 0.9 * ppm); x.stroke(); } x.beginPath(); x.moveTo(fx + fw * 0.15, fy); x.lineTo(fx + fw * 0.85, fy + fh - 0.1 * ppm); x.stroke(); } }
    if (r() < 0.45) { const tx = u + w * (0.55 + r() * 0.2), ty = top - 0.8 * ppm; x.strokeStyle = '#5a3a2a'; x.lineWidth = 0.15 * ppm; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(tx + s * 1.0 * ppm, ty); x.lineTo(tx + s * 0.8 * ppm, ty - 2.2 * ppm); x.stroke(); }
      x.fillStyle = '#8a5a3a'; x.fillRect(tx - 1.0 * ppm, ty - 4.4 * ppm, 2.0 * ppm, 2.3 * ppm); x.fillStyle = 'rgba(0,0,0,.25)'; for (let q = 0; q < 6; q++) x.fillRect(tx - 1.0 * ppm, ty - 4.2 * ppm + q * 0.38 * ppm, 2.0 * ppm, 0.06 * ppm);
      x.fillStyle = '#5a3a2a'; x.beginPath(); x.moveTo(tx - 1.15 * ppm, ty - 4.4 * ppm); x.lineTo(tx, ty - 5.4 * ppm); x.lineTo(tx + 1.15 * ppm, ty - 4.4 * ppm); x.fill(); }
    // shopfront
    const sy = gy - 4.2 * ppm, [ac, ac2] = AW[Math.floor(r() * AW.length)], sgn = SIGNS[si++ % SIGNS.length];
    x.fillStyle = '#2a2a34'; x.fillRect(u, sy, w, 4.2 * ppm); const wx0 = u + 0.4 * ppm, ww = w * 0.62, wy0 = sy + 1.6 * ppm, wh = 2.5 * ppm;
    const sg = x.createLinearGradient(0, wy0, 0, wy0 + wh); sg.addColorStop(0, '#fff2c8'); sg.addColorStop(1, '#ffc878'); x.fillStyle = sg; x.fillRect(wx0, wy0, ww, wh);
    // goods on shelves behind the glass, a shopper or two, mullions, a door with a lit glass panel
    const GC = ['#e2302a', '#2a8a4a', '#2a5ab8', '#ffd23a', '#ff7a2a', '#8a4ad8', '#ffffff'];
    for (let sh = 0; sh < 3; sh++) { const yy = wy0 + (0.55 + sh * 0.62) * ppm; x.fillStyle = '#7a5a3a'; x.fillRect(wx0, yy + 0.32 * ppm, ww, 0.06 * ppm); for (let q = 0; q < ww / (0.22 * ppm); q++) { x.fillStyle = GC[Math.floor(r() * GC.length)]; const hh = (0.14 + r() * 0.16) * ppm; x.fillRect(wx0 + q * 0.22 * ppm + 0.03 * ppm, yy + 0.32 * ppm - hh, 0.16 * ppm, hh); } }
    for (let q = 0; q < (r() < 0.6 ? 2 : 1); q++) { const px = wx0 + ww * (0.2 + r() * 0.6), pc = GC[Math.floor(r() * 6)]; x.fillStyle = shade(pc, 0.8); x.beginPath(); x.roundRect(px - 0.22 * ppm, wy0 + wh - 1.15 * ppm, 0.44 * ppm, 1.15 * ppm, 0.12 * ppm); x.fill(); x.fillStyle = '#f8f4ee'; x.beginPath(); x.arc(px, wy0 + wh - 1.38 * ppm, 0.27 * ppm, 0, 7); x.fill(); x.fillStyle = '#2a1a14'; x.beginPath(); x.arc(px, wy0 + wh - 1.45 * ppm, 0.27 * ppm, Math.PI, 0); x.fill(); }
    x.fillStyle = '#2a2a34'; for (let q = 1; q < 3; q++) x.fillRect(wx0 + q * ww / 3 - 0.04 * ppm, wy0, 0.08 * ppm, wh); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(wx0 + ww * 0.1, wy0); x.lineTo(wx0 + ww * 0.25, wy0); x.lineTo(wx0 + ww * 0.05, wy0 + wh); x.lineTo(wx0 - ww * 0.1 + ww * 0.1, wy0 + wh); x.fill();
    x.fillStyle = '#5a3a2a'; x.fillRect(u + w * 0.72, sy + 1.4 * ppm, w * 0.2, 2.8 * ppm); x.fillStyle = '#ffe8b0'; x.fillRect(u + w * 0.74, sy + 1.6 * ppm, w * 0.16, 1.5 * ppm); x.fillStyle = '#e8c84a'; x.fillRect(u + w * 0.88, sy + 2.9 * ppm, 0.1 * ppm, 0.3 * ppm);
    x.fillStyle = ac; x.fillRect(u, sy, w, 0.9 * ppm); ctext(x, sgn, u + w / 2, sy + 0.46 * ppm, w * 0.8, 0.7 * ppm, ac2);
    for (let q = 0; q < w / (0.5 * ppm); q++) { x.fillStyle = q % 2 ? ac : ac2; x.beginPath(); x.moveTo(u + q * 0.5 * ppm, sy + 0.9 * ppm); x.lineTo(u + (q + 1) * 0.5 * ppm, sy + 0.9 * ppm); x.lineTo(u + (q + 1) * 0.5 * ppm + 0.12 * ppm, sy + 1.6 * ppm); x.lineTo(u + q * 0.5 * ppm + 0.12 * ppm, sy + 1.6 * ppm); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(u, sy + 1.6 * ppm, w, 0.12 * ppm);
    u += w; }
  // far sidewalk, lamp posts, hydrant
  x.fillStyle = '#b8bac4'; x.fillRect(0, gy, W, H - gy); x.fillStyle = '#9a9ca8'; for (let i = 0; i < W; i += 2.2 * ppm) x.fillRect(i, gy, 0.06 * ppm, H - gy);
  for (let i = 0; i < 14; i++) { const lx = (i + 0.5) * W / 14; x.fillStyle = '#2a4a3a'; x.fillRect(lx - 0.1 * ppm, gy - 5.2 * ppm, 0.2 * ppm, 5.2 * ppm); x.fillRect(lx - 0.1 * ppm, gy - 5.2 * ppm, 1.4 * ppm, 0.16 * ppm);
    const gl = x.createRadialGradient(lx + 1.3 * ppm, gy - 5.0 * ppm, 2, lx + 1.3 * ppm, gy - 5.0 * ppm, 1.6 * ppm); gl.addColorStop(0, 'rgba(255,236,190,1)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = gl; x.beginPath(); x.arc(lx + 1.3 * ppm, gy - 5.0 * ppm, 1.6 * ppm, 0, 7); x.fill(); }
  // a couple of painted cabs and a van at the far kerb
  const pcar = (cx, col, cab) => { const y = gy - 0.1 * ppm; x.fillStyle = col; x.beginPath(); x.roundRect(cx, y - 1.1 * ppm, 4.6 * ppm, 0.75 * ppm, 0.2 * ppm); x.fill(); x.beginPath(); x.roundRect(cx + 1.0 * ppm, y - 1.6 * ppm, 2.5 * ppm, 0.6 * ppm, 0.25 * ppm); x.fill();
    x.fillStyle = '#3a5aa8'; x.fillRect(cx + 1.2 * ppm, y - 1.5 * ppm, 1.0 * ppm, 0.4 * ppm); x.fillRect(cx + 2.35 * ppm, y - 1.5 * ppm, 1.0 * ppm, 0.4 * ppm);
    x.fillStyle = '#1a1a22'; for (const wx of [0.9, 3.7]) { x.beginPath(); x.arc(cx + wx * ppm, y - 0.35 * ppm, 0.36 * ppm, 0, 7); x.fill(); }
    if (cab) { x.fillStyle = '#fff6d0'; x.fillRect(cx + 1.9 * ppm, y - 1.86 * ppm, 0.7 * ppm, 0.26 * ppm); x.fillStyle = '#1a1a22'; x.fillRect(cx + 0.2 * ppm, y - 0.75 * ppm, 4.2 * ppm, 0.08 * ppm); } };
  for (const [cx, col, cab] of [[0.12, '#ffc81a', 1], [0.37, '#e8e8f0', 0], [0.58, '#ffc81a', 1], [0.83, '#ffc81a', 1]]) pcar(cx * W, col, cab);
}

// ---------------- props ----------------
const M = {};   // shared materials, rebuilt per build
function mats() { const ch = std('#d8dce4', { metalness: 0.85, roughness: 0.18 });
  Object.assign(M, { chrome: ch, chromeD: std('#9aa0ac', { metalness: 0.85, roughness: 0.3 }), white: std('#fbf8f2', { roughness: 0.4 }), blk: std('#1e2028', { roughness: 0.4 }), red: std('#e2262e', { roughness: 0.38 }), redD: std('#a81a22', { roughness: 0.45 }),
    yel: std('#ffcf2a', { roughness: 0.4 }), teal: std('#22b4ac', { roughness: 0.4 }), cream: std('#fff2d8', { roughness: 0.6 }), mug: std('#fbfaf6', { roughness: 0.25 }), coffee: std('#3a2014', { roughness: 0.15 }),
    glass: new THREE.MeshStandardMaterial({ color: '#e6f4ff', roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.14, depthWrite: false }),
    glassT: new THREE.MeshStandardMaterial({ color: '#dff0ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }) }); }
// a lathe from [r, y] pairs
const lathe = (pts, mat, x, y, z, p, seg = 24) => add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), mat), x, y, z, p);
function mugP(p, x, y, z, ry = 0, full = true) { const g = grp(p, x, y, z, ry); lathe([[0, 0], [0.036, 0], [0.04, 0.005], [0.042, 0.09], [0.044, 0.095], [0.038, 0.095], [0.036, 0.01], [0, 0.012]], M.mug, 0, 0, 0, g, 20);
  const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 12, Math.PI * 1.2), M.mug), 0.042, 0.05, 0, g); h.rotation.z = -Math.PI * 0.6; if (full) cyl(0.037, 0.037, 0.004, M.coffee, 0, 0.082, 0, g, 18).userData.noInk = true;
  lathe([[0, 0], [0.07, 0], [0.078, 0.008], [0.072, 0.01], [0, 0.006]], M.mug, 0, -0.006, 0, g, 24); return g; }
function bottleP(p, x, y, z, mat, cap, label) { const g = grp(p, x, y, z); lathe([[0, 0], [0.03, 0], [0.033, 0.02], [0.033, 0.14], [0.026, 0.17], [0.012, 0.19], [0.01, 0.2], [0, 0.2]], mat, 0, 0, 0, g, 18);
  lathe([[0, 0], [0.013, 0], [0.013, 0.02], [0.004, 0.045], [0, 0.046]], cap, 0, 0.198, 0, g, 12);
  if (label) { const lb = noInk(add(new THREE.Mesh(new THREE.CylinderGeometry(0.0335, 0.0335, 0.06, 18, 1, true, -0.9, 1.8), std('#ffffff', { map: label, roughness: 0.5 })), 0, 0.08, 0, g)); lb.castShadow = false; } return g; }
let LBL = null;
function labels() { if (LBL) return LBL; LBL = { k: canvasTex(256, 96, (x, W, H) => { x.fillStyle = '#fff6e8'; x.fillRect(0, 0, W, H); ctext(x, 'KETCHUP', W / 2, H / 2, W * 0.86, 44, '#c4141a'); }),
  m: canvasTex(256, 96, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); ctext(x, 'MUSTARD', W / 2, H / 2, W * 0.86, 44, '#c88a0a'); }),
  nap: canvasTex(128, 128, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < H; i += 4) x.fillRect(0, i, W, 1); }) }; return LBL; }
// table-top condiment group (centred, about 0.3 m wide): napkin dispenser, ketchup, mustard, salt, pepper, sugar pourer
function condiments(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), L = labels();
  { const N = grp(g, 0, 0, 0); box(0.11, 0.13, 0.085, M.chrome, 0, 0.065, 0, N, 0.012); for (const s of [-1, 1]) noInk(plane(0.08, 0.06, std('#ffffff', { map: L.nap, roughness: 0.9 }), 0, 0.09, s * 0.0435, N, s > 0 ? 0 : Math.PI)); box(0.12, 0.012, 0.095, M.chromeD, 0, 0.006, 0, N, 0.004); }
  bottleP(g, 0.1, 0, 0.03, std('#e0141c', { roughness: 0.25 }), std('#e0141c', { roughness: 0.3 }), L.k); bottleP(g, 0.17, 0, -0.01, std('#ffc81a', { roughness: 0.25 }), std('#ffc81a', { roughness: 0.3 }), L.m);
  for (const [sx, c] of [[-0.09, '#ffffff'], [-0.13, '#3a2a22']]) { lathe([[0, 0], [0.018, 0], [0.02, 0.05], [0.016, 0.06], [0, 0.06]], M.glassT, sx, 0, 0.02, g, 12).userData.noInk = true; cyl(0.016, 0.017, 0.04, std(c, { roughness: 0.9 }), sx, 0.022, 0.02, g, 10).userData.noInk = true; lathe([[0, 0], [0.018, 0], [0.017, 0.015], [0.006, 0.024], [0, 0.025]], M.chrome, sx, 0.058, 0.02, g, 12); }
  { lathe([[0, 0], [0.035, 0], [0.04, 0.1], [0, 0.1]], M.glassT, -0.16, 0, -0.04, g, 16).userData.noInk = true; cyl(0.034, 0.038, 0.06, std('#fffaf0', { roughness: 0.95 }), -0.16, 0.032, -0.04, g, 14).userData.noInk = true; lathe([[0, 0], [0.042, 0], [0.04, 0.02], [0.012, 0.04], [0.006, 0.07], [0, 0.07]], M.chrome, -0.16, 0.1, -0.04, g, 16); }
  return g; }
// a plate with a cheeseburger and fries (faces +z = toward the diner)
function burgerPlate(p, x, y, z, ry = 0, bitten = true) { const g = grp(p, x, y, z, ry);
  lathe([[0, 0], [0.1, 0], [0.13, 0.012], [0.135, 0.018], [0.12, 0.016], [0.09, 0.008], [0, 0.008]], std('#ffffff', { roughness: 0.25 }), 0, 0, 0, g, 28);
  const B = grp(g, -0.03, 0.01, 0); const bun = std('#d8902a', { roughness: 0.5 }); lathe([[0, 0], [0.05, 0], [0.052, 0.01], [0, 0.012]], bun, 0, 0, 0, B, 18); cyl(0.054, 0.052, 0.018, std('#5a2e1a', { roughness: 0.7 }), 0, 0.02, 0, B, 18);
  box(0.1, 0.004, 0.1, std('#ffc81a', { roughness: 0.4 }), 0, 0.031, 0, B, 0.001).rotation.y = 0.6; cyl(0.056, 0.056, 0.006, std('#3ab83a', { roughness: 0.5 }), 0, 0.036, 0, B, 10).userData.noInk = true; cyl(0.04, 0.04, 0.008, std('#e2302a', { roughness: 0.4 }), 0.004, 0.042, 0, B, 14);
  lathe([[0, 0], [0.054, 0], [0.052, 0.022], [0.035, 0.04], [0, 0.046]], bun, 0, 0.044, 0, B, 20); for (let i = 0; i < 9; i++) noInk(sph(0.0035, std('#fff6dc'), Math.cos(i * 2.4) * 0.03 * (i % 3 + 1) / 3, 0.083 - (i % 3) * 0.008, Math.sin(i * 2.4) * 0.03 * (i % 3 + 1) / 3, B, 6, 4));
  if (bitten) { const bite = sph(0.03, std('#f4e0b0', { roughness: 0.8 }), 0.05, 0.05, 0.02, B, 10, 8); bite.scale.set(0.6, 0.9, 0.8); }
  const fr = std('#ffc83a', { roughness: 0.5 }), r = rng(4); for (let i = 0; i < 14; i++) { const f = box(0.009, 0.009, 0.07 + r() * 0.03, fr, 0.06 + r() * 0.04, 0.016 + (i % 3) * 0.008, -0.03 + r() * 0.07, g, 0.002); f.rotation.y = r() * 1.2 - 0.6; f.rotation.x = (r() - 0.5) * 0.3; }
  return g; }
// a counter stool: chrome pedestal, red vinyl seat with a chrome band (seat top y 0.78)
function stool(p, x, z) { const g = grp(p, x, 0, z); lathe([[0, 0], [0.2, 0], [0.2, 0.015], [0.06, 0.04], [0.035, 0.08], [0, 0.08]], M.chrome, 0, 0, 0, g, 24); cyl(0.032, 0.032, 0.62, M.chrome, 0, 0.38, 0, g, 12);
  cyl(0.19, 0.17, 0.035, M.chrome, 0, 0.7, 0, g, 24); const s = lathe([[0, 0], [0.2, 0], [0.205, 0.02], [0.2, 0.05], [0.16, 0.068], [0, 0.072]], std('#ffffff', { map: STOOLTEX, roughness: 0.32 }), 0, 0.71, 0, g, 28); s.rotation.y = x;
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 24), M.chrome), 0, 0.32, 0, g); ring.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const sp = cyl(0.008, 0.008, 0.15, M.chrome, Math.cos(i * 2.1) * 0.08, 0.32, Math.sin(i * 2.1) * 0.08, g, 6); sp.rotation.set(Math.sin(i * 2.1) * 1.4, 0, -Math.cos(i * 2.1) * 1.4); }
  return g; }
let STOOLTEX = null;
// a pendant lamp: rod, chrome cap, milk-glass globe (glow), hung from the ceiling at height `h`
function pendant(p, x, z, h, top = 3.1, col = '#fff2d8', k = 1.25, rad = 0.17) { const g = grp(p, x, 0, z); cyl(0.006, 0.006, top - h - rad * 0.8, M.chromeD, 0, (top + h + rad * 0.8) / 2, 0, g, 6);
  lathe([[0, 0], [rad * 0.5, 0], [rad * 0.62, -0.03], [rad * 0.55, -0.06], [0, -0.05]], M.chrome, 0, h + rad * 0.95, 0, g, 20); cyl(0.04, 0.04, 0.012, M.chrome, 0, top - 0.006, 0, g, 12);
  const gl = noShadow(noInk(sph(rad, glowMat(col, k), 0, h, 0, g, 22, 14))); gl.scale.y = 0.92; return g; }
// classic chrome napkin dispenser + menu stand + tabletop jukebox selector at the window end of a booth table (faces -x .. +x)
function wallbox(p, x, y, z, ry) { const g = grp(p, x, y, z, ry); box(0.22, 0.16, 0.1, M.chrome, 0, 0.08, 0, g, 0.02); lathe([[0, 0], [0.11, 0], [0.11, 0.1], [0, 0.1]], M.chrome, 0, 0.16, 0, g, 3);
  const t = canvasTex(256, 160, (c, W, H) => { c.fillStyle = '#fff6dc'; c.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e2302a' : '#2a5ab8'; c.fillRect(10 + (i % 2) * 120, 12 + Math.floor(i / 2) * 48, 110, 6); ctext(c, ['A1  SWING', 'B4  SHAKE', 'C2  STROLL', 'D7  GROOVE', 'E3  MOON', 'F5  BLUE'][i], 65 + (i % 2) * 120, 34 + Math.floor(i / 2) * 48, 100, 18, '#1a1a22', 700); } });
  const sc = noInk(plane(0.19, 0.12, new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: '#fff6e8' }), 0, 0.09, 0.051, g)); sc.rotation.x = -0.15;
  for (let i = 0; i < 6; i++) noInk(box(0.018, 0.014, 0.014, i % 2 ? M.red : std('#ffffff'), -0.06 + i * 0.024, 0.02, 0.055, g, 0.003)); return g; }
// the duffel bag. Long axis x (0.62), width z (0.32), tub 0.2 tall + a soft dome; zip along the top. open(k): the two lids fold out to show
// the cash (k 0 shut .. 1 open about 105 deg front / 75 deg back). Group origin on its base centre.
export function makeBag(THREE_, { col = '#2a4ca8', trim = '#ffc81a', len = 0.62, hw = 0.16, th = 0.2, dome = 0.12, cash = true } = {}) { if (THREE_) THREE = THREE_; if (!M.chrome) mats();
  const g = new THREE.Group(); g.userData.name = 'bag'; const nyl = std(col, { roughness: 0.55 }), lin = std('#ff7a1a', { roughness: 0.8, side: THREE.BackSide }), pip = std(trim, { roughness: 0.5 }), zip = std('#141418', { roughness: 0.5 }), webb = std('#1a1c22', { roughness: 0.7 });
  // tub: U-section extruded along x + end caps
  const rc = 0.07, t = 0.012, s = new THREE.Shape(); s.moveTo(-hw, th); s.lineTo(-hw, rc); s.absarc(-hw + rc, rc, rc, Math.PI, 1.5 * Math.PI, false); s.lineTo(hw - rc, 0); s.absarc(hw - rc, rc, rc, 1.5 * Math.PI, 2 * Math.PI, false); s.lineTo(hw, th);
  s.lineTo(hw - t, th); s.lineTo(hw - t, rc); s.absarc(hw - rc, rc, rc - t, 0, -0.5 * Math.PI, true); s.lineTo(-hw + rc, t); s.absarc(-hw + rc, rc, rc - t, 1.5 * Math.PI, Math.PI, true); s.lineTo(-hw + t, th); s.closePath();
  const ug = new THREE.ExtrudeGeometry(s, { depth: len - 0.02, bevelEnabled: false, curveSegments: 6 }); ug.translate(0, 0, -(len - 0.02) / 2); ug.rotateY(Math.PI / 2); const tub = add(new THREE.Mesh(ug, nyl), 0, 0, 0, g);
  const cs = new THREE.Shape(); cs.moveTo(-hw, th); cs.lineTo(-hw, rc); cs.absarc(-hw + rc, rc, rc, Math.PI, 1.5 * Math.PI, false); cs.lineTo(hw - rc, 0); cs.absarc(hw - rc, rc, rc, 1.5 * Math.PI, 2 * Math.PI, false); cs.lineTo(hw, th); cs.closePath();
  for (const sx of [-1, 1]) { const eg = new THREE.ExtrudeGeometry(cs, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 6 }); eg.translate(0, 0, -0.007); eg.rotateY(Math.PI / 2); add(new THREE.Mesh(eg, nyl), sx * (len / 2 - 0.01), 0, 0, g);
    // end pocket + piping ring
    box(0.012, 0.11, 0.2, std(shade(col, 1.25), { roughness: 0.6 }), sx * (len / 2 + 0.004), 0.1, 0, g, 0.01); noInk(box(0.016, 0.012, 0.21, zip, sx * (len / 2 + 0.006), 0.15, 0, g, 0.003)); }
  // inner floor (orange lining) and red piping along the rim
  noInk(box(len - 0.05, 0.004, hw * 2 - 0.04, std('#ff7a1a', { roughness: 0.8 }), 0, 0.014, 0, g, 0)); for (const sz of [-1, 1]) noInk(box(len - 0.01, 0.014, 0.014, pip, 0, th, sz * (hw - 0.004), g, 0.006));
  // a contrast stripe and webbing straps round the tub
  for (const sz of [-1, 1]) { noInk(box(len - 0.03, 0.035, 0.004, std(shade(col, 1.6), { roughness: 0.5 }), 0, 0.12, sz * (hw + 0.002), g, 0)); for (const sx of [-0.17, 0.17]) noInk(box(0.04, th - 0.02, 0.006, webb, sx, th / 2 + 0.005, sz * (hw + 0.004), g, 0)); }
  for (const sx of [-0.17, 0.17]) noInk(box(0.04, 0.006, hw * 2 - 0.02, webb, sx, 0.003, 0, g, 0));
  // cash inside
  const C = grp(g, 0, 0.016, 0); if (cash) { const r = rng(23); const filler = new THREE.Mesh(new THREE.BoxGeometry(len - 0.06, 0.15, hw * 2 - 0.05), [cashMats().edge, cashMats().edge, cashMats().bill, cashMats().bill, cashMats().edge, cashMats().edge]); filler.position.y = 0.075; C.add(filler);
    for (let L = 0; L < 2; L++) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const st = makeCashStack(THREE, { seed: L * 31 + i * 7 + j }); st.position.set(-0.175 + i * 0.175 + (r() - 0.5) * 0.012, 0.15 + L * 0.018, -0.105 + j * 0.07 + (r() - 0.5) * 0.008); st.rotation.y = (r() - 0.5) * 0.12; C.add(st); }
    for (const [px, pz, a, tz] of [[-0.12, -0.03, 0.5, 0.1], [0.09, 0.05, -0.35, -0.12], [0.2, -0.06, 1.2, 0.18], [-0.02, 0.08, 0.15, 0.08]]) { const st = makeCashStack(THREE, { seed: 90 + px * 100 }); st.position.set(px, 0.186 + Math.abs(tz) * 0.05, pz); st.rotation.set(tz * 0.6, a, tz); C.add(st); } }
  // lids: each a quarter-cylinder shell (nylon outside, orange inside) with quarter end caps, hinged on the rim
  const lids = []; for (const sz of [1, -1]) { const H = grp(g, 0, th, sz * hw); const L = grp(H, 0, 0, -sz * hw); L.scale.y = dome / hw;
    const a0 = sz > 0 ? 0 : Math.PI / 2; const sg = new THREE.CylinderGeometry(hw, hw, len - 0.02, 24, 1, true, a0, Math.PI / 2); sg.rotateZ(Math.PI / 2);
    add(new THREE.Mesh(sg, nyl), 0, 0, 0, L); noInk(add(new THREE.Mesh(sg, lin), 0, 0, 0, L));
    const cg = new THREE.CircleGeometry(hw, 12, sz > 0 ? Math.PI / 2 : 0, Math.PI / 2); cg.rotateY(Math.PI / 2); for (const sx of [-1, 1]) noInk(add(new THREE.Mesh(cg, std(col, { roughness: 0.55, side: THREE.DoubleSide })), sx * (len / 2 - 0.01), 0, 0, L));
    // zip track along the meeting edge, piping along the hinge
    const zt = noInk(box(len - 0.03, 0.012, 0.016, zip, 0, hw - 0.004, sz * 0.006, L, 0.004)); zt.scale.y = hw / dome;
    // handle: a padded strap arc on each lid meeting over the zip, and a grip wrap
    const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 * (sz > 0 ? i / 10 : 1 - i / 10) + (sz > 0 ? 0 : Math.PI / 2); pts.push(new THREE.Vector3(0, Math.sin(a) * (hw + 0.006), Math.cos(a) * (hw + 0.006))); }
    for (const sx of [-0.17, 0.17]) { const tb = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.008, 5), webb), sx, 0, 0, L); tb.userData.noInk = true; }
    lids.push({ H, sz }); }
  // the carry handles (rise above the closed bag; they ride on the front lid)
  { const hp = []; for (let i = 0; i <= 12; i++) { const u = i / 12; hp.push(new THREE.Vector3(-0.17 + u * 0.34, 0.1 * Math.sin(u * Math.PI) + 0.0, 0)); } const hgp = grp(lids[0].H, 0, dome - 0.005, -hw);
    add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 16, 0.014, 8), webb), 0, 0, 0, hgp); box(0.12, 0.034, 0.034, std('#2a2c34', { roughness: 0.6 }), 0, 0.098, 0, hgp, 0.012); hgp.rotation.x = 0.0; }
  // zipper pull at the end
  const pull = grp(lids[0].H, 0.2, dome, -hw); box(0.02, 0.008, 0.03, M.chrome, 0, 0, 0.01, pull, 0.003); box(0.012, 0.004, 0.04, std('#e2302a', { roughness: 0.4 }), 0, -0.004, 0.035, pull, 0.002);
  g.userData.lids = lids; g.userData.cash = C;
  g.userData.open = (k) => { k = Math.max(0, Math.min(1, k)); const e = k * k * (3 - 2 * k); for (const { H, sz } of lids) H.rotation.x = sz > 0 ? e * 1.85 : -e * 1.3; g.userData.k = k; };
  g.userData.open(0); return g; }
// a stylised yellow cab (front toward +z at ry 0): roof light, black checker band, hubcaps, lit lamps
function cab(p, x, z, ry) { const g = grp(p, x, 0, z, ry), body = std('#ffc21a', { roughness: 0.25, metalness: 0.3 }), dk = std('#1a1c24', { roughness: 0.5 }), chrome = std('#d8dce4', { metalness: 0.85, roughness: 0.2 }), glass = std('#2a3e6a', { roughness: 0.08, metalness: 0.6 });
  box(1.84, 0.55, 4.9, body, 0, 0.62, 0, g, 0.16); box(1.86, 0.16, 4.96, dk, 0, 0.38, 0, g, 0.06);
  box(1.6, 0.52, 2.3, glass, 0, 1.12, -0.25, g, 0.14); box(1.64, 0.08, 1.96, body, 0, 1.4, -0.3, g, 0.04); for (const s of [-1, 1]) for (const zz of [0.86, -1.38, -0.25]) box(0.07, 0.52, 0.09, body, s * 0.78, 1.12, zz, g, 0.02);
  for (const s of [-1, 1]) { const ck = canvasTex(512, 64, (c, W, H) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#1a1a22' : '#ffffff'; c.fillRect(i * 16, j * 32, 16, 32); } });
    noInk(plane(3.6, 0.09, std('#ffffff', { map: ck, roughness: 0.4 }), s * 0.925, 0.74, -0.1, g, s * Math.PI / 2));
    const dn = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#ffc21a'; c.fillRect(0, 0, W, H); ctext(c, 'NYC TAXI', W / 2, 44, W * 0.9, 40, '#1a1a22'); ctext(c, '4T27', W / 2, 96, W * 0.6, 34, '#1a1a22'); });
    noInk(plane(0.5, 0.25, std('#ffffff', { map: dn, roughness: 0.3, metalness: 0.2 }), s * 0.925, 0.58, 0.2, g, s * Math.PI / 2)); }
  { const RS = grp(g, 0, 1.44, -0.25); box(0.72, 0.2, 0.2, std('#fff8e0', { roughness: 0.3 }), 0, 0.1, 0, RS, 0.04); const rt = canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#fff6d0'; c.fillRect(0, 0, W, H); ctext(c, 'TAXI', W / 2, H / 2, W * 0.8, 50, '#1a1a22'); });
    for (const s of [-1, 1]) noInk(plane(0.66, 0.16, new THREE.MeshBasicMaterial({ map: rt, toneMapped: false }), 0, 0.1, s * 0.102, RS, s > 0 ? 0 : Math.PI)); }
  for (const s of [-1, 1]) for (const zz of [1.5, -1.55]) { const w = cyl(0.34, 0.34, 0.26, dk, s * 0.86, 0.34, zz, g, 18); w.rotation.z = Math.PI / 2; const hc = cyl(0.19, 0.19, 0.27, chrome, s * 0.88, 0.34, zz, g, 12); hc.rotation.z = Math.PI / 2; }
  box(1.0, 0.22, 0.06, dk, 0, 0.66, 2.44, g, 0.02); for (let i = 0; i < 3; i++) noInk(box(0.9, 0.02, 0.02, chrome, 0, 0.6 + i * 0.07, 2.47, g, 0));
  for (const s of [-1, 1]) { noShadow(noInk(box(0.34, 0.14, 0.05, glowMat('#fff6d0', 1.6), s * 0.66, 0.7, 2.44, g, 0.02))); noShadow(noInk(box(0.3, 0.14, 0.05, glowMat('#ff2a1a', 1.2), s * 0.7, 0.72, -2.45, g, 0.02))); box(0.08, 0.1, 0.16, body, s * 0.97, 1.02, 0.86, g, 0.02); }
  box(1.9, 0.15, 0.13, std('#b8bcc8', { metalness: 0.6, roughness: 0.3 }), 0, 0.42, 2.46, g, 0.04); box(1.9, 0.15, 0.13, std('#b8bcc8', { metalness: 0.6, roughness: 0.3 }), 0, 0.42, -2.46, g, 0.04);
  return g; }
// rotating dessert case: chrome base and top, a glass drum and three glass shelves of pies and cakes
function pieCase(p, x, y, z) { const g = grp(p, x, y, z), r = rng(8); lathe([[0, 0], [0.26, 0], [0.27, 0.05], [0.25, 0.08], [0, 0.08]], M.chrome, 0, 0, 0, g, 32); lathe([[0, 0], [0.25, 0], [0.27, 0.03], [0.2, 0.08], [0.05, 0.1], [0, 0.1]], M.chrome, 0, 0.78, 0, g, 32);
  const dr = noInk(add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.7, 32, 1, true), M.glassT), 0, 0.43, 0, g)); dr.castShadow = false; cyl(0.012, 0.012, 0.72, M.chrome, 0, 0.43, 0, g, 8);
  const PI = [['#c8302a', '#e8a85a'], ['#ffd23a', '#e8a85a'], ['#5a2a8a', '#e8a85a'], ['#3a1a10', '#3a1a10'], ['#ffb0c0', '#ffffff'], ['#e8862a', '#e8a85a']];
  for (let s = 0; s < 3; s++) { const sy = 0.12 + s * 0.22; noInk(cyl(0.235, 0.235, 0.008, M.glassT, 0, sy, 0, g, 28)).castShadow = false;
    for (let i = 0; i < 3; i++) { const a = i * 2.09 + s * 0.6, [fc, cc] = PI[(s * 3 + i) % PI.length], P = grp(g, Math.cos(a) * 0.13, sy + 0.005, Math.sin(a) * 0.13, -a);
      const cake = s === 1; const geo = new THREE.CylinderGeometry(0.1, 0.1, cake ? 0.1 : 0.045, 20, 1, false, 0.5, Math.PI * 2 - 0.9);
      add(new THREE.Mesh(geo, std(cake ? fc : cc, { roughness: 0.6 })), 0, cake ? 0.05 : 0.0225, 0, P); if (!cake) { const fl = add(new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.006, 20, 1, false, 0.5, Math.PI * 2 - 0.9), std(fc, { roughness: 0.3 })), 0, 0.046, 0, P); fl.userData.noInk = true; }
      else { const fr = add(new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.012, 20, 1, false, 0.5, Math.PI * 2 - 0.9), std('#fff8f0', { roughness: 0.4 })), 0, 0.104, 0, P); for (let q = 0; q < 6; q++) noInk(sph(0.012, std('#e2202a', { roughness: 0.2 }), Math.cos(q + 1.4) * 0.07, 0.116, Math.sin(q + 1.4) * 0.07, P, 8, 6)); } } }
  return g; }
// a cake dome on a pedestal stand
function cakeDome(p, x, y, z, fc = '#ffb0c0') { const g = grp(p, x, y, z); lathe([[0, 0], [0.08, 0], [0.03, 0.02], [0.025, 0.08], [0.15, 0.09], [0.15, 0.1], [0, 0.1]], M.chrome, 0, 0, 0, g, 24);
  cyl(0.11, 0.11, 0.1, std(fc, { roughness: 0.5 }), 0, 0.15, 0, g, 24); cyl(0.112, 0.112, 0.014, std('#fff8f0', { roughness: 0.4 }), 0, 0.205, 0, g, 24).userData.noInk = true;
  for (let q = 0; q < 8; q++) noInk(sph(0.013, std('#ffffff', { roughness: 0.3 }), Math.cos(q * 0.785) * 0.09, 0.218, Math.sin(q * 0.785) * 0.09, g, 8, 6));
  const dm = noInk(lathe([[0.145, 0], [0.145, 0.14], [0.12, 0.2], [0.06, 0.23], [0.02, 0.235], [0, 0.235]], M.glassT, 0, 0.1, 0, g, 28)); dm.castShadow = false; sph(0.018, M.chrome, 0, 0.345, 0, g, 10, 8); return g; }
// coffee machine (faces -x): stainless body, two warmer plates with glass pots (regular + orange decaf handle)
function coffeeMachine(p, x, y, z) { const g = grp(p, x, y, z, -Math.PI / 2), st = std('#c8ccd4', { metalness: 0.75, roughness: 0.28 });
  box(0.62, 0.55, 0.4, st, 0, 0.275, -0.05, g, 0.02); box(0.66, 0.06, 0.48, std('#2a2c34', { roughness: 0.4 }), 0, 0.03, 0.0, g, 0.01); box(0.6, 0.08, 0.2, st, 0, 0.5, 0.2, g, 0.02);
  for (const sx of [-0.16, 0.16]) { cyl(0.08, 0.08, 0.012, std('#1a1a1e'), sx, 0.066, 0.12, g, 18);
    const pot = lathe([[0, 0], [0.06, 0], [0.085, 0.05], [0.08, 0.1], [0.05, 0.15], [0.052, 0.17], [0, 0.17]], M.glassT, sx, 0.072, 0.12, g, 20); pot.userData.noInk = true;
    lathe([[0, 0], [0.06, 0], [0.084, 0.05], [0.078, 0.085], [0, 0.085]], std('#3a1a0e', { roughness: 0.15, transparent: true, opacity: 0.92 }), sx, 0.074, 0.12, g, 20).userData.noInk = true;
    cyl(0.056, 0.056, 0.03, std(sx < 0 ? '#1a1a1e' : '#ff7a1a', { roughness: 0.4 }), sx, 0.23, 0.12, g, 16); const h = box(0.03, 0.1, 0.03, std(sx < 0 ? '#1a1a1e' : '#ff7a1a', { roughness: 0.4 }), sx, 0.17, 0.22, g, 0.01); h.rotation.x = 0.2;
    noShadow(noInk(box(0.02, 0.02, 0.01, glowMat('#ff3a2a', 2), sx, 0.38, 0.152, g, 0.004))); }
  const lb = canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#2a2c34'; c.fillRect(0, 0, W, H); ctext(c, 'FRESH COFFEE', W / 2, H / 2, W * 0.86, 30, '#ffd23a'); }); noInk(plane(0.4, 0.1, std('#ffffff', { map: lb, roughness: 0.4 }), 0, 0.42, 0.152, g)); return g; }
// milkshake mixer (mint green) with two steel cups, faces -x
function mixer(p, x, y, z) { const g = grp(p, x, y, z, -Math.PI / 2), mint = std('#7ad8b8', { roughness: 0.3 }); box(0.22, 0.04, 0.2, mint, 0, 0.02, 0, g, 0.015); box(0.08, 0.45, 0.08, mint, 0, 0.26, -0.06, g, 0.03); box(0.2, 0.12, 0.16, mint, 0, 0.46, 0, g, 0.04);
  for (const sx of [-0.05, 0.05]) { lathe([[0, 0], [0.032, 0], [0.045, 0.18], [0, 0.18]], M.chrome, sx, 0.2, 0.04, g, 16); cyl(0.004, 0.004, 0.12, M.chromeD, sx, 0.34, 0.04, g, 6); } return g; }
// a cash register (faces -x toward the customer)
function register(p, x, y, z) { const g = grp(p, x, y, z, -Math.PI / 2), body = std('#e8e4da', { roughness: 0.4 }); box(0.4, 0.12, 0.42, body, 0, 0.06, 0, g, 0.02); const k = box(0.36, 0.14, 0.24, body, 0, 0.16, 0.05, g, 0.02); k.rotation.x = 0.35;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) noInk(box(0.04, 0.012, 0.035, j === 3 ? M.red : std('#fbfaf6'), -0.09 + i * 0.06, 0.24 + j * 0.014, 0.12 - j * 0.04, g, 0.004));
  box(0.2, 0.12, 0.08, body, 0, 0.3, -0.12, g, 0.02); const sc = canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#0e2a1a'; c.fillRect(0, 0, W, H); ctext(c, 'TOTAL  12.85', W / 2, H / 2, W * 0.86, 40, '#3aff8a'); });
  noInk(plane(0.18, 0.07, new THREE.MeshBasicMaterial({ map: sc, toneMapped: false }), 0, 0.31, -0.079, g, 0)); return g; }
// a full-size jukebox (faces +z): arched top with glowing bubble tubes, chrome grille, title window
function jukebox(p, x, z, ry) { const g = grp(p, x, 0, z, ry), wood = std('#8a3a1e', { roughness: 0.45 }); box(0.9, 1.0, 0.6, wood, 0, 0.5, 0, g, 0.04);
  const arch = new THREE.Shape(); arch.moveTo(-0.45, 0); arch.lineTo(-0.45, 0.25); arch.absarc(0, 0.25, 0.45, Math.PI, 0, true); arch.lineTo(0.45, 0); arch.closePath();
  const ag = new THREE.ExtrudeGeometry(arch, { depth: 0.56, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 18 }); ag.translate(0, 0, -0.28); add(new THREE.Mesh(ag, wood), 0, 1.0, 0, g);
  const tube = (c, rad) => { const pts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI - i * Math.PI / 20; pts.push(new THREE.Vector3(Math.cos(a) * rad, 1.25 + Math.sin(a) * rad, 0.3)); } pts.unshift(new THREE.Vector3(-rad, 0.15, 0.3)); pts.push(new THREE.Vector3(rad, 0.15, 0.3));
    return noShadow(noInk(add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.028, 8), glowMat(c, 1.7)), 0, 0, 0, g))); };
  tube('#ff3a6a', 0.43); tube('#ffd23a', 0.36); tube('#3ad8ff', 0.29);
  const win = canvasTex(256, 256, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#ffe8a8'); gg.addColorStop(1, '#ff9a5a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a22'; c.beginPath(); c.arc(W / 2, H * 0.62, 70, 0, 7); c.fill(); c.fillStyle = '#e2302a'; c.beginPath(); c.arc(W / 2, H * 0.62, 22, 0, 7); c.fill();
    for (let i = 0; i < 8; i++) { c.fillStyle = '#fffaf0'; c.fillRect(14 + (i % 2) * 124, 12 + Math.floor(i / 2) * 22, 104, 16); } });
  noInk(plane(0.5, 0.42, new THREE.MeshBasicMaterial({ map: win, toneMapped: false }), 0, 1.25, 0.305, g)); const gr = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#2a2c34'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8dce4'; for (let i = 0; i < W; i += 10) c.fillRect(i, 0, 5, H); });
  noInk(plane(0.56, 0.5, std('#ffffff', { map: gr, metalness: 0.6, roughness: 0.3 }), 0, 0.5, 0.302, g)); box(0.7, 0.05, 0.08, M.chrome, 0, 0.82, 0.3, g, 0.02); return g; }
// street lamp post (cobra head over the road toward +x at ry 0)
function lampPost(p, x, z, ry) { const g = grp(p, x, 0, z, ry), gm = std('#3a4a5a', { roughness: 0.5, metalness: 0.3 }); cyl(0.12, 0.16, 0.5, gm, 0, 0.25, 0, g, 10); cyl(0.07, 0.09, 6.5, gm, 0, 3.5, 0, g, 10);
  const arm = cyl(0.05, 0.05, 2.0, gm, 0.9, 6.6, 0, g, 8); arm.rotation.z = Math.PI / 2 + 0.15; box(0.7, 0.16, 0.34, gm, 1.9, 6.75, 0, g, 0.06); noShadow(noInk(box(0.56, 0.04, 0.26, glowMat('#fff2c8', 1.4), 1.9, 6.66, 0, g, 0.02))); return g; }
function hydrant(p, x, z) { const g = grp(p, x, 0, z), rd = std('#e2302a', { roughness: 0.4 }); cyl(0.14, 0.16, 0.08, rd, 0, 0.04, 0, g, 12); cyl(0.11, 0.11, 0.5, rd, 0, 0.32, 0, g, 12); lathe([[0, 0], [0.12, 0], [0.1, 0.08], [0.04, 0.12], [0, 0.13]], rd, 0, 0.57, 0, g, 12);
  for (const a of [0, Math.PI]) { const n = cyl(0.045, 0.045, 0.1, std('#ffd23a', { roughness: 0.4 }), Math.cos(a) * 0.13, 0.42, Math.sin(a) * 0.13, g, 10); n.rotation.z = Math.PI / 2; } cyl(0.06, 0.06, 0.08, std('#ffd23a', { roughness: 0.4 }), 0, 0.42, 0.14, g, 10).rotation.x = Math.PI / 2; return g; }
function newsBox(p, x, z, ry, col, word) { const g = grp(p, x, 0, z, ry), b = std(col, { roughness: 0.4 }); for (const s of [-1, 1]) box(0.04, 0.5, 0.4, std('#2a2c34'), s * 0.2, 0.25, 0, g, 0.01); box(0.46, 0.6, 0.42, b, 0, 0.8, 0, g, 0.03);
  const t = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, W, H); ctext(c, word, W / 2, 40, W * 0.9, 50, '#1a1a22'); c.fillStyle = '#3a3a48'; for (let i = 0; i < 10; i++) c.fillRect(20, 90 + i * 14, W - 40 - (i % 3) * 30, 6); c.fillStyle = '#8a9ab8'; c.fillRect(W * 0.55, 90, W * 0.35, 80); });
  noInk(plane(0.34, 0.3, std('#ffffff', { map: t, roughness: 0.3 }), 0, 0.86, 0.213, g)); box(0.38, 0.05, 0.06, M.chrome, 0, 0.66, 0.22, g, 0.01); return g; }

// ===================================================================================================================
// THE DINER. x -3.3 (window wall, booths) .. 3.3 (back bar), z -5.5 (kitchen wall) .. 5.0 (front wall, door), ceiling 3.1.
// ===================================================================================================================
export function buildDiner(THREE_, set) { THREE = THREE_; LBL = null; CASH = null; for (const k in M) delete M[k]; mats();
  const g = new THREE.Group(); set.add(g); g.userData.name = 'diner'; const U = g.userData, Ht = 3.1, P = Math.PI, X0 = -3.3, X1 = 3.3, Z0 = -5.5, Z1 = 5.0;
  const T = { tin: tinTex(), floor: checkerTex(), wall: plasterTex({ base: '#fff1d6', seed: 901 }), rib: ribTex(), vinyl: vinylTex(), vinylS: vinylTex({ n: 3 }), formica: formicaTex(), formicaC: formicaTex({ base: '#ffe0e4', seed: 7 }), conc: concreteTex(), asph: asphaltTex(),
    tile: K.paint(THREE, 512, 512, (x, hx, W, H) => { const s = W / 8; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#2ab8b0' : '#e8fbf6'; if (j === 3) x.fillStyle = '#e2302a'; x.fillRect(i * s, j * s, s, s); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(i * s + 6, j * s + 6, s * 0.4, 3); }
      x.strokeStyle = '#c8ccd0'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, H); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(W, i * s); x.stroke(); hx.fillStyle = '#404040'; hx.fillRect(i * s - 2, 0, 4, H); hx.fillRect(0, i * s - 2, W, 4); } }, { strength: 1 }) };
  STOOLTEX = T.vinylS.map;
  const ribM = texM(T.rib, { metalness: 0.7, roughness: 0.3, envMapIntensity: 1.2 }), redV = texM(T.vinyl, { roughness: 0.32 }), teal = M.teal, chrome = M.chrome, red = M.red, white = M.white;
  const ribbed = (w, h, d, x, y, z, p, tile = 0.6) => tbox(w, h, d, T.rib, tile, x, y, z, p, { metalness: 0.7, roughness: 0.3 });

  // ---- shell
  tbox(X1 - X0 + 0.4, 0.2, Z1 - Z0 + 0.4, T.floor, 1.2, (X0 + X1) / 2, -0.1, (Z0 + Z1) / 2, g, { roughness: 0.22 });
  tbox(X1 - X0 + 0.4, Ht + 0.2, 0.2, T.wall, 2.4, (X0 + X1) / 2, Ht / 2, Z0 - 0.1, g, { roughness: 0.8 });   // kitchen wall
  tbox(0.2, Ht + 0.2, Z1 - Z0 + 0.4, T.wall, 2.4, X1 + 0.1, Ht / 2, (Z0 + Z1) / 2, g, { roughness: 0.8 });   // back-bar wall
  tbox(X1 - X0 + 0.4, 0.1, Z1 - Z0 + 0.4, T.tin, 1.2, (X0 + X1) / 2, Ht + 0.05, (Z0 + Z1) / 2, g, { roughness: 0.5, metalness: 0.2, emissive: '#fff2dc', emissiveIntensity: 0.55 });
  // window wall (x = X0) and front wall (z = Z1): knee wall to 0.92, glass 0.92..2.45, a teal band above
  const SILL = 0.92, WT = 2.45, DX0 = -1.06, DX1 = -0.14, DH = 2.25;
  tbox(0.22, SILL, Z1 - Z0 + 0.2, T.wall, 2.4, X0 - 0.11, SILL / 2, (Z0 + Z1) / 2, g); tbox(0.22, Ht - WT + 0.1, Z1 - Z0 + 0.2, T.wall, 2.4, X0 - 0.11, (WT + Ht + 0.1) / 2, (Z0 + Z1) / 2, g);
  for (const [a, b] of [[X0 - 0.2, DX0], [DX1, X1 + 0.2]]) tbox(b - a, SILL, 0.22, T.wall, 2.4, (a + b) / 2, SILL / 2, Z1 + 0.11, g);
  tbox(X1 - X0 + 0.4, Ht - WT + 0.1, 0.22, T.wall, 2.4, (X0 + X1) / 2, (WT + Ht + 0.1) / 2, Z1 + 0.11, g);
  g.children.forEach(m => { if (m.isMesh) { m.userData.noInk = true; m.castShadow = false; } });
  // inside faces: ribbed stainless wainscot with a red band, chrome sill, teal upper band with chrome pinstripes and a neon line
  const wallRun = (len, cx, cz, ry, door) => { const B = grp(g, cx, 0, cz, ry); const segs = door ? door : [[-len / 2, len / 2]];
    for (const [a, b] of segs) { const w = b - a, m = (a + b) / 2; noInk(ribbed(w, SILL - 0.1, 0.02, m, 0.1 + (SILL - 0.1) / 2, 0.011, B)); noInk(box(w, 0.1, 0.03, std('#1e2028', { roughness: 0.5 }), m, 0.05, 0.016, B, 0)); noInk(box(w, 0.07, 0.024, red, m, SILL - 0.2, 0.024, B, 0));
      noInk(box(w, 0.04, 0.12, chrome, m, SILL + 0.01, 0.05, B, 0.01)); }
    noInk(box(len, Ht - WT, 0.02, teal, 0, (WT + Ht) / 2, 0.011, B, 0)); for (const y of [WT + 0.06, Ht - 0.1]) noInk(box(len, 0.025, 0.03, chrome, 0, y, 0.02, B, 0));
    noShadow(noInk(cyl(0.012, 0.012, len, glowMat('#ff4a8a', 1.6), 0, Ht - 0.24, 0.04, B, 8))).rotation.z = P / 2; return B; };
  wallRun(Z1 - Z0, X0, (Z0 + Z1) / 2, P / 2); wallRun(X1 - X0, (X0 + X1) / 2, Z1, P, [[-(X1 - X0) / 2, -DX1], [-DX0, (X1 - X0) / 2]]);
  // glass + chrome mullions
  const glass = M.glass; const WZ = [Z0 + 0.04, -4.51, -2.49, -0.47, 1.55, 3.57, Z1 - 0.04];
  plane(Z1 - Z0, WT - SILL, glass, X0 - 0.03, (SILL + WT) / 2, (Z0 + Z1) / 2, g, P / 2).castShadow = false;
  for (const z of WZ) box(0.08, WT - SILL, 0.07, chrome, X0 - 0.02, (SILL + WT) / 2, z, g, 0.012); box(0.1, 0.06, Z1 - Z0, chrome, X0 - 0.02, WT, (Z0 + Z1) / 2, g, 0.01);
  const FX = [X0 + 0.04, -2.2, DX0 - 0.03, DX1 + 0.03, 1.1, 2.2, X1 - 0.04];
  for (const [a, b] of [[X0, DX0], [DX1, X1]]) plane(b - a, WT - SILL, glass, (a + b) / 2, (SILL + WT) / 2, Z1 + 0.03, g, 0).castShadow = false;
  for (const x of FX) box(0.07, (x > DX0 - 0.1 && x < DX1 + 0.1) ? DH : WT - SILL, 0.08, chrome, x, (x > DX0 - 0.1 && x < DX1 + 0.1) ? DH / 2 : (SILL + WT) / 2, Z1 + 0.02, g, 0.012);
  box(X1 - X0, 0.06, 0.1, chrome, 0, WT, Z1 + 0.02, g, 0.01); box(DX1 - DX0 + 0.14, 0.08, 0.1, chrome, (DX0 + DX1) / 2, DH, Z1 + 0.02, g, 0.01);
  plane(DX1 - DX0, WT - DH - 0.04, glass, (DX0 + DX1) / 2, (DH + WT) / 2, Z1 + 0.03, g).castShadow = false;
  // ceiling: chrome strips; a soffit over the counter with glowing panels and a neon edge
  for (let z = Z0 + 1.0; z < Z1; z += 1.5) noShadow(noInk(box(X1 - X0, 0.02, 0.05, chrome, 0, Ht - 0.012, z, g, 0)));
  { const SX0 = 1.0, sw = X1 - SX0, sy = 2.72; box(sw, Ht - sy, Z1 - Z0 - 0.6, teal, (SX0 + X1) / 2, (sy + Ht) / 2, (Z0 + Z1) / 2 - 0.3, g, 0.01).userData.noInk = true;
    noShadow(noInk(box(0.04, 0.05, Z1 - Z0 - 0.6, chrome, SX0, sy + 0.03, (Z0 + Z1) / 2 - 0.3, g, 0))); noShadow(noInk(cyl(0.014, 0.014, Z1 - Z0 - 0.6, glowMat('#ff3a3a', 1.8), SX0 - 0.03, sy + 0.12, (Z0 + Z1) / 2 - 0.3, g, 8))).rotation.x = P / 2;
    const pnl = glowMat('#fff8ea', 1.5); for (let z = Z0 + 0.9; z < Z1 - 1.0; z += 1.1) noShadow(noInk(box(0.5, 0.02, 0.8, pnl, 1.5, sy - 0.008, z, g, 0))); }
  // pendants over each booth table and two over the aisle by the door
  const BC = [2.55, 0.53, -1.49, -3.51];
  for (const c of BC) pendant(g, -2.62, c, 2.02, Ht, '#fff2d8', 1.35, 0.15);
  pendant(g, -0.62, 3.2, 2.5, Ht, '#ffe8c8', 0.95, 0.15); pendant(g, -0.62, 0.9, 2.5, Ht, '#ffe8c8', 0.95, 0.15); pendant(g, -0.62, -3.9, 2.5, Ht, '#ffe8c8', 0.95, 0.15);

  // ---- BOOTHS along the window wall: table c +- 0.36, benches c +- (0.35 .. 0.85), backs to c +- 1.0
  const BX0 = X0 + 0.02, BX1 = -1.68, BL = BX1 - BX0, BXC = (BX0 + BX1) / 2;
  const benches = {};
  const bench = (c, side, key) => { const B = grp(g, 0, 0, c), s = side; const z0 = s * 0.35, z1 = s * 0.86, zm = (z0 + z1) / 2;
    box(BL, 0.36, 0.5, redV, BXC, 0.2, zm - s * 0.02, B, 0.02); noInk(box(BL, 0.1, 0.46, std('#1e2028', { roughness: 0.5 }), BXC, 0.05, zm - s * 0.02, B, 0)); noInk(box(BL - 0.02, 0.03, 0.02, chrome, BXC, 0.37, z0 + s * 0.005, B, 0));
    const cu = tbox(BL - 0.02, 0.11, 0.52, T.vinylS, 0.4, BXC, 0.425, zm, B, { roughness: 0.32 }); cu.geometry.dispose(); cu.geometry = new RoundedBoxGeometry(BL - 0.02, 0.11, 0.52, 2, 0.04); cu.material.map = T.vinylS.map.clone(); cu.material.map.repeat.set(6, 1); cu.material.map.needsUpdate = true; cu.material.map.rotation = 0;
    const bk = grp(B, BXC, 0.46, s * 0.9, 0); bk.rotation.x = s * 0.06; const bb = box(BL - 0.02, 0.68, 0.14, redV, 0, 0.34, 0, bk, 0.05); bb.material = redV.clone(); bb.material.map = T.vinyl.map.clone(); bb.material.map.repeat.set(4, 1); bb.material.map.needsUpdate = true;
    noInk(box(BL, 0.04, 0.17, chrome, 0, 0.7, s * 0.01, bk, 0.015));
    // the aisle-end panel: a red L-profile with chrome edge
    const sh = new THREE.Shape(); sh.moveTo(0.33, 0); sh.lineTo(0.33, 0.5); sh.lineTo(0.8, 0.52); sh.lineTo(0.88, 1.17); sh.lineTo(1.0, 1.17); sh.lineTo(1.0, 0); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); eg.translate(0, 0, -0.025); eg.rotateY(-P / 2); if (s < 0) eg.scale(1, 1, -1);
    const ep = add(new THREE.Mesh(eg, red), BX1 + 0.012, 0, 0, B); const op = []; for (const [a, b] of [[0.33, 0.5], [0.8, 0.52], [0.88, 1.17], [1.0, 1.17]]) op.push(new THREE.Vector3(BX1 + 0.012, b, s * a));
    noInk(add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(op, false, 'catmullrom', 0.1), 24, 0.013, 6), chrome), 0, 0, 0, B));
    if (s < 0) ep.material.side = THREE.DoubleSide; benches[key] = B; return B; };
  const table = (c, i) => { const TB = grp(g, 0, 0, c), TX0 = X0 + 0.03, TX1 = -2.05, tw = TX1 - TX0, tc = (TX0 + TX1) / 2;
    tbox(tw, 0.03, 0.72, T.formica, 0.5, tc, 0.775, 0, TB, { roughness: 0.4 }); noInk(ribbed(tw + 0.02, 0.04, 0.74, tc, 0.755, 0, TB, 0.15));
    cyl(0.04, 0.04, 0.7, chrome, -2.4, 0.38, 0, TB, 14); lathe([[0, 0], [0.24, 0], [0.24, 0.02], [0.05, 0.05], [0, 0.05]], chrome, -2.4, 0, 0, TB, 24); box(0.06, 0.06, 0.4, chrome, TX0 + 0.04, 0.72, 0, TB, 0.01);
    condiments(TB, -2.98, 0.79, 0.08, P / 2 + 0.2); wallbox(TB, -3.13, 0.79, -0.2, P / 2); return TB; };
  BC.forEach((c, i) => { table(c, i); bench(c, 1, 'b' + i + 'n'); bench(c, -1, 'b' + i + 's'); });
  U.manBench = benches.b0n; U.seats = benches;
  // on the man's table: his burger and coffee; a cold mug where his partner sat; a folded newspaper
  { const TT = 0.79; burgerPlate(g, -2.72, TT, 2.72, 0.2); mugP(g, -2.4, TT, 2.82, 2.2); mugP(g, -2.62, TT, 2.27, -0.6, false);
    const np = box(0.3, 0.012, 0.22, std('#ffffff', { map: canvasTex(256, 192, (c, W, H) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, W, H); ctext(c, 'THE DAILY', W / 2, 26, W * 0.9, 34, '#1a1a22'); c.fillStyle = '#3a3a48'; for (let i = 0; i < 12; i++) c.fillRect(14 + (i % 2) * 120, 60 + Math.floor(i / 2) * 20, 104, 6); c.fillStyle = '#8a9ab8'; c.fillRect(134, 60, 104, 60); }), roughness: 0.9 }), -2.35, TT + 0.006, 2.3, g, 0.003); np.rotation.y = 0.4; }
  // other tables: plates and mugs
  for (const [c, a] of [[0.53, 1], [-1.49, 0], [-3.51, 1]]) { mugP(g, -2.5, 0.79, c + 0.22, 0.6); if (a) { const pl = burgerPlate(g, -2.6, 0.79, c - 0.2, 2.8, false); } mugP(g, -2.35, 0.79, c - 0.25, 2.0, false); }

  // ---- THE BAG on the man's bench, beside him (aisle end)
  { const bag = makeBag(THREE); bag.position.set(-2.03, 0.475, 3.12); bag.rotation.y = 0.04; g.add(bag); U.bag = bag; }

  // ---- the jukebox in the front corner, the DINER neon in the window above it (reads backwards from inside), OPEN neon by the door
  jukebox(g, -2.72, 4.42, 3 * P / 4);
  const neon = (txt, w, h, x, y, z, ry, o) => { const N = grp(g, x, y, z, ry); const t = canvasTex(1024, Math.round(1024 * h / w), (c, W, H) => drawNeon(c, W, H, { text: txt, ...o }));
    const m = noShadow(noInk(plane(w, h, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }), 0, 0, 0, N))); m.userData.noCheck = true; m.renderOrder = 3;
    box(w * 0.92, 0.02, 0.02, std('#2a2c34', { metalness: 0.5 }), 0, -h * 0.42, -0.02, N, 0.004); for (const s of [-1, 1]) { cyl(0.003, 0.003, Ht - y - h / 2, M.chromeD, s * w * 0.4, (Ht - y + h / 2) / 2, -0.02, N, 4); } return N; };
  U.dinerNeon = neon('DINER', 1.3, 0.5, X0 + 0.07, 2.02, 4.15, P / 2, { col: '#ff2a6a', rim: '#3ad8ff', sub: 'OPEN 24 HOURS' });
  neon('OPEN', 0.62, 0.3, 0.55, 1.95, Z1 - 0.06, P, { col: '#ff3a2a', rim: '#3a8aff', fs: 0.5 });
  // window lettering on the front glass, painted on the outside (reversed from inside)
  { const t = canvasTex(1024, 256, (c, W, H) => { c.save(); c.translate(W, 0); c.scale(-1, 1); otext(c, 'BREAKFAST ALL DAY', W / 2, H * 0.36, W * 0.94, 110, '#ffffff', '#e2302a', 14); ctext(c, 'BURGERS  *  SHAKES  *  PIE', W / 2, H * 0.8, W * 0.8, 56, '#ffd23a'); c.restore(); });
    noShadow(noInk(plane(1.5, 0.38, std('#ffffff', { map: t, transparent: true, roughness: 0.4 }), -2.15, 1.25, Z1 + 0.05, g, P))).userData.noCheck = true; }

  // ---- COUNTER (customer face x 1.15, top y 1.06, z -4.6..2.6) with stools; back bar on the x = 3.3 wall
  const CX0 = 1.15, CX1 = 1.85, CZ0 = -4.6, CZ1 = 2.6, CT = 1.06, ccz = (CZ0 + CZ1) / 2, CL = CZ1 - CZ0;
  { box(CX1 - CX0, CT - 0.06, CL, std('#f4efe4', { roughness: 0.5 }), (CX0 + CX1) / 2, (CT - 0.06) / 2, ccz, g, 0.01);
    const fr = grp(g, CX0 - 0.012, 0, ccz, -P / 2); noInk(ribbed(CL - 0.02, 0.62, 0.02, 0, 0.16 + 0.31, 0, fr, 0.5)); noInk(box(CL - 0.02, 0.12, 0.03, red, 0, 0.86, 0.004, fr, 0)); noInk(box(CL - 0.02, 0.03, 0.035, chrome, 0, 0.93, 0.006, fr, 0)); noInk(box(CL - 0.02, 0.03, 0.035, chrome, 0, 0.79, 0.006, fr, 0)); noInk(box(CL, 0.16, 0.04, std('#1e2028', { roughness: 0.5 }), 0, 0.08, 0, fr, 0));
    // the end cap facing the front, ribbed
    noInk(ribbed(CX1 - CX0, 0.62, 0.02, (CX0 + CX1) / 2, 0.47, CZ1 + 0.012, g, 0.5)); noInk(box(CX1 - CX0, 0.12, 0.03, red, (CX0 + CX1) / 2, 0.86, CZ1 + 0.016, g, 0));
    // the top: pink-boomerang formica with a ribbed chrome edge
    tbox(0.86, 0.035, CL + 0.1, T.formicaC, 0.5, (CX0 + CX1) / 2 - 0.08, CT - 0.0175, ccz, g, { roughness: 0.25 }); noInk(ribbed(0.88, 0.05, CL + 0.12, (CX0 + CX1) / 2 - 0.08, CT - 0.04, ccz, g, 0.12));
    // foot rail
    const rl = cyl(0.022, 0.022, CL, chrome, CX0 - 0.16, 0.2, ccz, g, 10); rl.rotation.x = P / 2; for (let z = CZ0 + 0.4; z < CZ1; z += 1.4) { const br = cyl(0.012, 0.012, 0.17, chrome, CX0 - 0.08, 0.2, z, g, 6); br.rotation.z = P / 2; } }
  const stools = []; for (let z = CZ0 + 0.5; z < CZ1 - 0.1; z += 0.72) { stool(g, 0.74, z); stools.push([0.74, 0.78, +z.toFixed(2), P / 2]); }
  // on the counter: condiments, mugs, the dessert case, cake domes, register at the front end
  for (let z = CZ0 + 0.85; z < CZ1 - 0.6; z += 1.44) condiments(g, 1.62, CT, z, -P / 2);
  for (const z of [-3.4, -1.25, 0.2]) { mugP(g, 1.33, CT, z, 0.7); }
  pieCase(g, 1.55, CT, 1.55); cakeDome(g, 1.6, CT, -2.6, '#ffb0c0'); cakeDome(g, 1.6, CT, -0.55, '#5a2e1a');
  register(g, 1.55, CT, 2.32); { const tip = lathe([[0, 0], [0.05, 0], [0.06, 0.12], [0, 0.12]], M.glassT, 1.35, CT, 2.05, g, 16); tip.userData.noInk = true; const st = makeCashStack(THREE, { seed: 4, t: 0.01 }); st.scale.setScalar(0.4); st.position.set(1.35, CT + 0.01, 2.05); g.add(st); }
  // behind the counter: back counter + coffee + mixer + mugs, teal tile backsplash, shelf, lit menu boards
  { const BX = 3.0; box(0.6, 0.92, CL + 0.4, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), BX, 0.46, ccz, g, 0.01); noInk(ribbed(0.02, 0.8, CL + 0.36, BX - 0.31, 0.46, ccz, g, 0.5));
    box(0.64, 0.04, CL + 0.44, std('#2a2c34', { roughness: 0.3 }), BX, 0.94, ccz, g, 0.008);
    noInk(tbox(0.02, 1.0, CL + 0.4, T.tile, 0.8, X1 - 0.011, 1.46, ccz, g, { roughness: 0.25 }));
    box(0.3, 0.03, CL, chrome, X1 - 0.15, 1.62, ccz, g, 0.008); for (let z = CZ0 + 0.3; z < CZ1; z += 0.5) { for (let q = 0; q < 2; q++) mugP(g, X1 - 0.14, 1.635 + q * 0.095, z, 0.3, false); }
    coffeeMachine(g, 3.02, 0.96, 0.6); coffeeMachine(g, 3.02, 0.96, -2.3); mixer(g, 3.0, 0.96, -0.6); mixer(g, 3.0, 0.96, -1.2);
    // toaster
    { const TS = grp(g, 3.0, 0.96, -3.3, -P / 2); box(0.3, 0.2, 0.18, chrome, 0, 0.1, 0, TS, 0.04); for (const s of [-1, 1]) noInk(box(0.2, 0.01, 0.025, std('#1a1a1e'), 0, 0.2, s * 0.04, TS, 0.003)); }
    const MENUS = [['BREAKFAST', '#e2302a', [['TWO EGGS ANY STYLE', '4.50'], ['PANCAKE STACK', '5.25'], ['FRENCH TOAST', '5.75'], ['WESTERN OMELET', '7.95'], ['BACON  *  HAM  *  SAUSAGE', '3.25']]],
      ['BURGERS', '#2a5ab8', [['CLASSIC BURGER', '7.95'], ['CHEESEBURGER DELUXE', '9.50'], ['PATTY MELT', '8.75'], ['DOUBLE STACK', '11.25'], ['FRIES  *  ONION RINGS', '3.95']]],
      ['SANDWICHES', '#22a89a', [['GRILLED CHEESE', '5.95'], ['TUNA MELT', '7.50'], ['CLUB TRIPLE DECKER', '9.95'], ['REUBEN', '10.50'], ['BLT ON RYE', '7.25']]],
      ['DESSERTS', '#e8862a', [['APPLE PIE', '4.25'], ['CHERRY PIE', '4.25'], ['CHEESECAKE', '5.50'], ['MILKSHAKE', '5.95'], ['ICE CREAM SUNDAE', '6.25']]]];
    MENUS.forEach(([title, head, items], i) => { const z = -3.6 + i * 1.62; const MB = grp(g, X1 - 0.04, 2.3, z, -P / 2); box(1.5, 0.74, 0.07, std('#2a2c34', { roughness: 0.4, metalness: 0.4 }), 0, 0, -0.02, MB, 0.02);
      const t = canvasTex(800, 400, (c, W, H) => drawMenu(c, W, H, { title, head, items })); noInk(plane(1.42, 0.68, std('#ffffff', { map: t, roughness: 0.4, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.55 }), 0, 0, 0.018, MB)); noInk(box(1.52, 0.03, 0.08, chrome, 0, 0.385, -0.01, MB, 0.008)); }); }
  // a lit pie fridge by the front window (faces -z)
  { const PF = grp(g, 2.35, 0, Z1 - 0.32, P), st = std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }); box(1.3, 0.5, 0.5, st, 0, 0.25, 0, PF, 0.02); box(1.3, 0.24, 0.5, red, 0, 1.92, 0, PF, 0.02);
    const hd = canvasTex(512, 96, (c, W, H) => { c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H); otext(c, 'FRESH PIES DAILY', W / 2, H / 2, W * 0.9, 52, '#ffffff', '#7a0a10', 6); }); noInk(plane(1.24, 0.2, std('#ffffff', { map: hd, emissive: '#ffffff', emissiveMap: hd, emissiveIntensity: 0.5 }), 0, 1.92, 0.252, PF));
    for (const s of [-1, 1]) box(0.05, 1.3, 0.5, st, s * 0.625, 1.15, 0, PF, 0.01); box(1.2, 1.3, 0.02, glowMat('#fff6e8', 0.55), 0, 1.15, -0.23, PF, 0).userData.noInk = true;
    const r = rng(12), PC = [['#c8302a', '#e8a85a'], ['#ffd23a', '#e8a85a'], ['#5a2a8a', '#e8a85a'], ['#ffb0c0', '#fff8f0'], ['#e8862a', '#e8a85a'], ['#3a1a10', '#3a1a10']];
    for (let s = 0; s < 3; s++) { const y = 0.55 + s * 0.42; noInk(box(1.2, 0.012, 0.44, M.glassT, 0, y, 0, PF, 0)); for (let i = 0; i < 4; i++) { const [fc, cc] = PC[(s * 4 + i) % PC.length]; cyl(0.12, 0.11, 0.05, std(cc, { roughness: 0.6 }), -0.44 + i * 0.29, y + 0.03, 0.02, PF, 18); noInk(cyl(0.105, 0.105, 0.012, std(fc, { roughness: 0.3 }), -0.44 + i * 0.29, y + 0.058, 0.02, PF, 18)); } }
    noInk(plane(1.2, 1.3, M.glass, 0, 1.15, 0.252, PF)).castShadow = false; }
  // gumball machines and a newspaper rack by the door
  for (const [x, c] of [[0.3, '#e2302a'], [0.62, '#2a5ab8']]) { const GB = grp(g, x, 0, Z1 - 0.3); lathe([[0, 0], [0.14, 0], [0.12, 0.04], [0.04, 0.08], [0.035, 0.85], [0, 0.85]], std(c, { roughness: 0.3, metalness: 0.3 }), 0, 0, 0, GB, 16); box(0.18, 0.14, 0.16, std(c, { roughness: 0.3, metalness: 0.3 }), 0, 0.92, 0, GB, 0.03);
    noInk(sph(0.14, M.glassT, 0, 1.12, 0, GB, 18, 12)); const r = rng(x * 100); for (let i = 0; i < 26; i++) { const a = r() * 6.3, b = r() * 1.4, rr2 = 0.1 * Math.sqrt(r()); noInk(sph(0.018, std(['#ff3a3a', '#ffd23a', '#3ad85a', '#3a8aff', '#ff7ad8', '#ffffff'][i % 6], { roughness: 0.3 }), Math.cos(a) * rr2, 1.04 + b * 0.06, Math.sin(a) * rr2, GB, 8, 6)); }
    lathe([[0, 0], [0.06, 0], [0.04, 0.04], [0, 0.05]], std(c, { roughness: 0.3, metalness: 0.3 }), 0, 1.25, 0, GB, 12); }
  // back (kitchen) wall: swing door with porthole, pass window with heat lamps and tickets, a big clock
  { const KZ = Z0 + 0.012; noInk(ribbed(X1 - X0, SILL - 0.1, 0.02, 0, 0.1 + (SILL - 0.1) / 2, KZ, g, 0.6)); noInk(box(X1 - X0, 0.07, 0.024, red, 0, SILL - 0.2, KZ + 0.01, g, 0)); noInk(box(X1 - X0, Ht - WT, 0.02, teal, 0, (WT + Ht) / 2, KZ, g, 0));
    const KD = grp(g, 0.1, 0, KZ + 0.02); box(0.9, 2.1, 0.05, std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }), 0, 1.05, 0, KD, 0.02); const pw = add(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 24), chrome), 0, 1.55, 0.03, KD); noInk(cyl(0.13, 0.13, 0.01, glowMat('#fff2d0', 0.7), 0, 1.55, 0.03, KD, 20)).rotation.x = P / 2;
    const PW = grp(g, 2.2, 0, KZ + 0.02); box(1.3, 0.06, 0.4, chrome, 0, 1.15, 0.15, PW, 0.01); noInk(box(1.2, 0.7, 0.02, glowMat('#ffd8a0', 0.6), 0, 1.5, -0.03, PW, 0)); box(1.36, 0.08, 0.1, chrome, 0, 1.88, 0.03, PW, 0.01);
    for (const x of [-0.35, 0.35]) noShadow(noInk(box(0.3, 0.05, 0.12, glowMat('#ff6a2a', 1.4), x, 1.8, 0.08, PW, 0.01))); for (let i = 0; i < 5; i++) noInk(plane(0.08, 0.12, std('#fffbe8', { roughness: 0.9 }), -0.5 + i * 0.25, 1.72, 0.1, PW)).rotation.z = (i - 2) * 0.06;
    for (const [x, c] of [[-0.25, '#ffd23a'], [0.15, '#ffffff']]) { const pl = burgerPlate(PW, x, 1.18, 0.12, 0, false); }
    const CK = grp(g, -1.4, 2.4, KZ + 0.03); cyl(0.32, 0.32, 0.05, chrome, 0, 0, 0, CK, 32).rotation.x = P / 2; const ft = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, 7); c.fill(); c.fillStyle = '#e2302a'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctext(c, String(i || 12), W / 2 + Math.sin(a) * 96, H / 2 - Math.cos(a) * 96, 40, 30, '#1a1a22'); }
      c.strokeStyle = '#1a1a22'; c.lineCap = 'round'; c.lineWidth = 10; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + 40, H / 2 + 30); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 - 20, H / 2 - 80); c.stroke(); });
    noInk(plane(0.56, 0.56, std('#ffffff', { map: ft, roughness: 0.4 }), 0, 0, 0.028, CK)); noShadow(noInk(add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.012, 6, 40), glowMat('#3ad8ff', 1.6)), 0, 0, 0.03, CK)));
    const rs = canvasTex(512, 96, (c, W, H) => { c.fillStyle = '#1a1a22'; c.fillRect(0, 0, W, H); ctext(c, 'RESTROOMS  >', W / 2, H / 2, W * 0.86, 50, '#ffd23a'); }); noInk(plane(0.8, 0.15, std('#ffffff', { map: rs, roughness: 0.4 }), -2.5, 2.2, KZ + 0.02, g)); }

  // ---- FRONT DOOR: hinge at x DX1 (-0.14), leaf to x DX0, swings in (-z). U.door.userData.open(k)
  { const H = grp(g, DX1, 0, Z1 + 0.02), W = DX1 - DX0, st = std('#c8ccd4', { metalness: 0.75, roughness: 0.25 }); U.door = H;
    box(W, 0.26, 0.05, ribM, -W / 2, 0.13, 0, H, 0.01); box(W, 0.08, 0.05, st, -W / 2, DH - 0.06, 0, H, 0.01); for (const x of [-0.04, -W + 0.04]) box(0.08, DH - 0.04, 0.05, st, x, DH / 2, 0, H, 0.01);
    plane(W - 0.14, DH - 0.38, M.glass, -W / 2, 0.26 + (DH - 0.38) / 2, 0, H).castShadow = false;
    // a vertical pull bar inside, a push plate outside, an OPEN card on the glass
    const pb = cyl(0.016, 0.016, 0.5, chrome, -W + 0.14, 1.05, -0.08, H, 10); for (const y of [0.83, 1.27]) { const s = cyl(0.01, 0.01, 0.07, chrome, -W + 0.14, y, -0.05, H, 6); s.rotation.x = P / 2; }
    noInk(box(0.12, 0.3, 0.008, chrome, -W + 0.14, 1.1, 0.03, H, 0.004));
    const ct = canvasTex(256, 160, (c, Wd, Hd) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#e2302a'; c.lineWidth = 10; c.strokeRect(5, 5, Wd - 10, Hd - 10); ctext(c, 'PULL', Wd / 2, Hd * 0.36, Wd * 0.8, 56, '#e2302a'); ctext(c, 'PLEASE COME IN', Wd / 2, Hd * 0.74, Wd * 0.84, 26, '#1a1a22'); });
    noInk(plane(0.26, 0.16, std('#ffffff', { map: ct, roughness: 0.6 }), -W / 2, 1.55, -0.03, H, P));
    H.userData.open = (k) => { k = Math.max(0, Math.min(1, k)); H.rotation.y = -(k * k * (3 - 2 * k)) * 1.62; }; H.userData.open(0); U.doorOpen = H.userData.open;
    // brass shop bell on a curled bracket above the door
    { const BLL = grp(g, DX1 - 0.18, DH + 0.02, Z1 - 0.06); U.bell = BLL; const br = std('#e8b83a', { metalness: 0.8, roughness: 0.25 }); box(0.14, 0.012, 0.03, std('#2a2c34'), 0.0, 0.08, 0, BLL, 0.003);
      lathe([[0, 0], [0.04, 0], [0.04, 0.008], [0.03, 0.03], [0.022, 0.06], [0.012, 0.07], [0, 0.072]], br, 0.05, -0.0, 0, BLL, 18); cyl(0.003, 0.003, 0.03, std('#2a2c34'), 0.05, 0.08, 0, BLL, 4); } }

  // ---- OUTSIDE: sidewalks, kerbs, the road, a yellow cab at the kerb and one passing, lamp post, hydrant, news boxes, a tree, striped awnings
  const OUT = grp(g);
  { const KY = -0.15; noInk(tbox(3.7, 0.3, 25.5, T.conc, 1.5, X0 - 1.85, -0.15, -4.25, OUT, { roughness: 0.8 })); noInk(tbox(12.8, 0.3, 3.5, T.conc, 1.5, 3.1, -0.15, Z1 + 1.75, OUT, { roughness: 0.8 }));
    for (const [w, d, x, z] of [[0.14, 25.5, X0 - 3.7, -4.25], [16.5, 0.14, 1.25, Z1 + 3.5]]) noInk(box(w, 0.32, d, std('#b8bac4', { roughness: 0.7 }), x, -0.14, z, OUT, 0.02));
    const rd = plane(80, 80, std('#ffffff', { map: (() => { const t = T.asph.map.clone(); t.repeat.set(16, 16); t.needsUpdate = true; return t; })(), roughness: 0.85 }), 0, KY - 0.15, 0, OUT); rd.rotation.x = -P / 2; rd.receiveShadow = true; rd.userData.noInk = true; rd.userData.noCheck = true; rd.position.y = -0.3;
    for (const s of [-1, 1]) { noInk(box(0.1, 0.01, 60, M.yel, -13 + s * 0.1, -0.295, 0, OUT, 0)); noInk(box(60, 0.01, 0.1, M.yel, 0, -0.295, 14.5 + s * 0.1, OUT, 0)); }
    for (let i = 0; i < 8; i++) noInk(box(0.45, 0.01, 2.6, std('#f4f4f0', { roughness: 0.6 }), -7.6 - i * 0.9 - 0.4, -0.295, Z1 + 5.0, OUT, 0));   // crosswalk across the side street
    const c1 = cab(OUT, X0 - 4.75, 4.6, 0); c1.position.y = -0.3; const c2 = cab(OUT, -1.2, 11.6, P / 2); c2.position.y = -0.3; U.cabs = [c1, c2];
    lampPost(OUT, X0 - 3.35, 7.6, P); hydrant(OUT, X0 - 3.2, 1.4); newsBox(OUT, X0 - 3.15, -1.2, P / 2, '#2a5ab8', 'THE DAILY'); newsBox(OUT, X0 - 3.15, -1.75, P / 2, '#e2302a', 'CITY NEWS'); newsBox(OUT, 1.9, Z1 + 3.15, P, '#ffd23a', 'WEEKLY');
    { const TR = grp(OUT, X0 - 3.1, 0, -4.4); cyl(0.09, 0.13, 2.6, std('#6a4a2e', { roughness: 0.8 }), 0, 1.3, 0, TR, 8); const lf = std('#3ab84a', { roughness: 0.7, flatShading: true }), lf2 = std('#2a9a3a', { roughness: 0.7, flatShading: true });
      for (const [x, y, z, s, m] of [[0, 3.1, 0, 1.2, lf], [0.6, 2.7, 0.3, 0.8, lf2], [-0.5, 2.8, -0.3, 0.85, lf2], [0.1, 3.7, 0.2, 0.8, lf]]) add(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), m), x, y, z, TR); noInk(box(1.0, 0.04, 1.0, std('#5a4030', { roughness: 0.9 }), 0, 0.02, 0, TR, 0)); }
    // striped awnings over the side windows and the front, seen as a striped soffit from inside
    const aw = canvasTex(512, 64, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e2302a'; c.fillRect(i * 32, 0, 32, H); } }); aw.wrapS = THREE.RepeatWrapping;
    const awn = (len, x, z, ry) => { const A = grp(OUT, x, 2.78, z, ry); const t2 = aw.clone(); t2.repeat.set(len / 1.6, 1); t2.needsUpdate = true; const m = std('#ffffff', { map: t2, roughness: 0.7, side: THREE.DoubleSide });
      const s = plane(len, 1.25, m, 0, -0.26, 0.58, A); s.rotation.x = -1.15; s.userData.noInk = true; const v = plane(len, 0.25, m, 0, -0.64, 1.15, A); v.userData.noInk = true; return A; };
    awn(Z1 - Z0 + 1.2, X0 - 0.12, (Z0 + Z1) / 2 + 0.3, -P / 2); awn(X1 - X0 + 1.2, (X0 + X1) / 2 - 0.3, Z1 + 0.12, 0); }
  const ARC = 3.9, A0 = -2.7, R = 26, street = liveScreen(1, 1, 4096, 1216, (x, W, H) => drawStreet(x, W, H, 11, W / (ARC * R))); street.mesh.material.toneMapped = true; street.mesh.material.side = THREE.BackSide;
  street.mesh.geometry.dispose(); street.mesh.geometry = new THREE.CylinderGeometry(R, R, 30, 96, 1, true, A0, ARC); street.tex.wrapS = THREE.RepeatWrapping; street.tex.repeat.x = -1; street.tex.offset.x = 1;
  street.mesh.position.set(0, 3, 0); g.add(street.mesh); U.windowBg = street;

  // lights (static: nothing flickers)
  pointLight(set, '#ffe8cc', 0.7, 4.5, -2.4, 2.3, 2.6, g, 'fixed');        // warm pool over the man's booth
  pointLight(set, '#fff2e0', 0.5, 7, 1.6, 2.5, -0.8, g, 'fixed');          // counter
  pointLight(set, '#fff0e0', 0.45, 5, -0.6, 2.5, 3.9, g, 'fixed');         // the front, by the door
  pointLight(set, '#ffd8b0', 0.9, 24, -8, 5, 4, g, 'fixed');               // evening street spill
  ink(g, 0.009); street.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams. Character facing: ry = 0 faces +z.
  U.anchors = {
    boothSeat: [-2.75, 0.48, 3.17, P],              // [x, seat height, z, ry]: the man, seated facing -z (toward the back of the diner); seat = U.manBench
    bag: [-2.03, 0.475, 3.12],                      // the bag's base centre on the seat
    boothStand: [-1.32, 0, 3.12, 0.6],              // stood up in the aisle at the end of his booth, turned to the door and the arrest cam
    officerArrest: [-1.08, 0, 4.12, P - 0.62],      // the officer facing him (and cheated to the arrest cam)
    officer2: [-0.35, 0, 4.55, P - 0.5],              // second officer hanging back by the door
    doorIn: [-0.6, 0, 4.35, P], doorIn2: [0.3, 0, 3.95, P + 0.15], doorOut: [-0.6, 0, 6.2, P], doorStep: [-0.6, 0, 5.2, P],
    aisle: [[-0.6, 0, 4.3], [-0.7, 0, 3.0], [-0.72, 0, 1.0], [-0.72, 0, -1.5], [-0.7, 0, -4.2]],
    stools, counterTop: CT, clerk: [2.3, 0, 0.6, -P / 2], clerk2: [2.3, 0, -2.0, -P / 2],
    booths: BC.map(c => ({ c, seatN: [-2.75, 0.48, c + 0.62, P], seatS: [-2.75, 0.48, c - 0.62, 0], seatN2: [-2.1, 0.48, c + 0.62, P], seatS2: [-2.1, 0.48, c - 0.62, 0] })),
    neon: [X0 + 0.07, 2.02, 4.15], bell: [DX1 - 0.13, DH + 0.06, Z1 - 0.06], tableTop: 0.79,
  };
  U.cams = {
    wide: { p: [0.5, 2.15, -2.7], l: [-1.35, 1.3, 3.9], fov: 56 },
    booth: { p: [-1.0, 1.5, 1.45], l: [-2.42, 1.18, 3.25], fov: 50 },
    bag: { p: [-1.45, 1.32, 2.55], l: [-2.05, 0.66, 3.14], fov: 40 },
    door: { p: [-0.3, 1.62, 0.9], l: [-0.25, 1.32, 4.6], fov: 52 },
    arrest: { p: [2.65, 1.5, 3.5], l: [-1.2, 1.32, 3.62], fov: 38 },
  };
  return g; }
