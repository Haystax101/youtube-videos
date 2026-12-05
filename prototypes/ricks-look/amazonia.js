// Amazon sets for the Ricks look (ep 028 "the drinkable sea", beats 8-12: the explanation, the analogy, 1500, the payoff).
// Same kit as greece.js / interiors.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled shapes
// with baked ink normals (interiors.js makeKit), faceted foliage clumps (inkClass 'silhouette'), MeshStandard materials
// that tone.js wraps. 1 unit = 1 m, y up. Every set builder returns a THREE.Group with userData { marks, cams, update,
// skipTone, fog } like greece.js (cams are { p, l } for a portrait 1080x1920 frame, fov 40).
//
//   import * as AZ from '../../prototypes/ricks-look/amazonia.js';
//   const M = AZ.amazonMouth(THREE, {});   the Amazon mouth, stylised: the river runs along z (inland = -z, half width
//            rw(z), 170 m inland flaring to ~370 m at the coast z ~ -40), jungle land either side, the open sea at +z with
//            the brown fresh-water plume fanning out over blue water (M.userData.setFront(metres) animates its length;
//            M.userData.plumeAt(x, z) -> 0..1 is the same mask in JS). Detailed landing beach on the west bank (palms,
//            big jungle trees, ferns, reeds, a canoe, macaws circling): marks.landing (sand, facing the river = +x).
//            marks: mouth, landing, boat (a spot inside the plume ~1 km out), caravel (a spot in the plume ~650 m out),
//            labelAmazon / labelBrazil / labelSea (label anchor points). cams: aerial, plume, landing.
//            userData.heightAt(x, z) ground height (land), userData.rw(z) river half width.
//   const P = AZ.riverPie(THREE, {});      "a fifth of all the river water on Earth": a chunky 3D pie of water on a plinth,
//            four blue slices (every other river) and one brown slice (the Amazon). P.userData.update(t, { fill, pop, pour })
//            fill 0..1 raises the brown slice, pour 0..1 shows the brown stream falling into it, pop 0..1 slides it out.
//            marks: centre, slice (brown slice top centre when popped), spout. cams: wide, low. Brings its own backdrop.
//   const L = AZ.layerTank(THREE, {});     glass ocean cut-away: blue salt water, a river bank on the left pouring brown
//            fresh water that slides out over the top as a thin layer. L.userData.update(t, { k, pour, arrows })
//            k 0..1 = how far the fresh layer has run across. marks: centre, front (layer nose), boat. cams: wide, layer.
//   const C = AZ.cafe(THREE, {});          a sunny Brazilian cafe (azulejo tiles, counter, espresso machine, shelves).
//            Interior: userData.indoor, light, sunDir, lamps. marks: barista (stand behind the counter, facing +z),
//            mug (the glass mug base on the counter), jug (cream jug rest). C.userData.mug API: set({ cream, pour, stir,
//            mix }) 0..1 each (cream = layer thickness share, pour = stream on, stir = spoon turn angle in turns,
//            mix = swirl to latte). C.userData.jug / spoon groups. cams: wide, mug.
//   const S = AZ.caravel(THREE, {});       a 1500 Spanish caravel (ship-local, bow +x, deck y = S.userData.DECK): galley
//            hull, square fore and main sails with a red cross, a lateen mizzen, pennants. S.userData.update(t).
//            marks: rail (port rail amidships, deck level), bow (deck spot at the bow), wheel (aft deck)
//   AZ.plumedHat(THREE, {})                broad black 1500 hat with a red plume, for a sticky head (attach to c.head)
//   AZ.labelSprite(THREE, text, { h, fill, stroke, bg }) a Poppins 800 ink label as a world-size Sprite
//   AZ.pinSprite(THREE, { text: 'YOU' })   a red map pin with a word, world-size Sprite (base at the sprite's bottom)
//   AZ.marDulce(THREE, {})                 painted ribbon banner "MAR DULCE / SWEET SEA"; userData.setK(k) unfurls 0..1
//   AZ.macaw(THREE, { seed })              a scarlet macaw (flat stylised), userData.flap(t)
//   AZ.glassMug(THREE, {})                 the cafe's glass mug on its own (same API as C.userData.mug)

import * as K from './kit.js';
import { makeKit, mergeStatic, plasterTex } from './interiors.js';
import { galleyHull } from './ship.js';
import * as NAT from './nature.js';
import * as PR from './props.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 5.1, y * 2.03 + 1.7) * 0.3 + vnoise(x * 4.1 + 9.2, y * 4.1 + 3.3) * 0.15;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INKC = '#17121c';
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
function backdrop(T, root, skip, cols = ['#2a6ab8', '#4fb0d8', '#7ad0c0'], z = -14, w = 70) {
  const t = canvasTex(T, 64, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, cols[0]); g.addColorStop(0.55, cols[1]); g.addColorStop(1, cols[2]); x.fillStyle = g; x.fillRect(0, 0, 64, 512); });
  const bd = new T.Mesh(new T.PlaneGeometry(w, w), new T.MeshBasicMaterial({ map: t, fog: false })); bd.position.set(0, 0, z); hidden(bd); root.add(bd); skip.push(bd);
  const t2 = canvasTex(T, 256, 256, (y) => { const rg = y.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, 'rgba(255,255,240,.6)'); rg.addColorStop(1, 'rgba(255,255,240,0)'); y.fillStyle = rg; y.fillRect(0, 0, 256, 256); });
  const sp = new T.Mesh(new T.PlaneGeometry(w * 0.16, w * 0.16), new T.MeshBasicMaterial({ map: t2, transparent: true, depthWrite: false, fog: false })); sp.position.set(0, 0.6, z + 0.1); hidden(sp); root.add(sp); skip.push(sp);
  return bd; }

// ---------------------------------------------------------------- labels ---------------------------------------------
// Poppins 800 ink label (the captions' style) as a world-size sprite. o.h = world height of the text line.
export function labelSprite(T, text, o = {}) {
  const lines = String(text).split('\n'), fs = 150, pad = 40, sw = o.strokeW ?? 30;
  const mc = document.createElement('canvas').getContext('2d'); mc.font = `800 ${fs}px Poppins, sans-serif`;
  const tw = Math.max(...lines.map(l => mc.measureText(l).width)), W = Math.ceil(tw + pad * 2 + sw), H = Math.ceil(lines.length * fs * 1.05 + pad * 2);
  const tex = canvasTex(T, W, H, (x) => { x.font = `800 ${fs}px Poppins, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    if (o.bg) { x.fillStyle = o.bg; const r = 50; x.beginPath(); x.roundRect(sw / 2, sw / 2, W - sw, H - sw, r); x.fill(); x.strokeStyle = o.stroke || INKC; x.lineWidth = sw * 0.7; x.stroke(); }
    lines.forEach((l, i) => { const y = pad + fs * 1.05 * (i + 0.5) + fs * 0.04;
      x.fillStyle = 'rgba(0,0,0,.3)'; if (!o.bg) { x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = sw; x.strokeText(l, W / 2, y + 12); }
      if (!o.bg) { x.strokeStyle = o.stroke || INKC; x.lineWidth = sw; x.strokeText(l, W / 2, y); }
      x.fillStyle = o.fill || '#ffffff'; x.fillText(l, W / 2, y); }); });
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? true, fog: false, toneMapped: false }));
  const h = (o.h ?? 1) * H / (fs * 1.05 * lines.length); s.scale.set(h * W / H, h, 1); s.center.set(0.5, o.base ? 0 : 0.5); s.renderOrder = 6; hidden(s);
  s.userData.base = s.scale.clone(); return s; }
// a red map pin with a word in a white bubble above it (base = the pin's tip at the sprite's bottom centre)
export function pinSprite(T, o = {}) {
  const text = o.text || 'YOU', W = 512, H = 720;
  const tex = canvasTex(T, W, H, (x) => { x.lineJoin = 'round';
    // pin
    x.save(); x.translate(W / 2, 470); x.beginPath(); x.moveTo(0, 230); x.bezierCurveTo(-60, 130, -150, 60, -150, -40); x.arc(0, -40, 150, Math.PI, 0); x.bezierCurveTo(150, 60, 60, 130, 0, 230); x.closePath();
    x.fillStyle = 'rgba(0,0,0,.25)'; x.save(); x.translate(10, 14); x.fill(); x.restore(); x.fillStyle = o.color || '#ff3b30'; x.fill(); x.strokeStyle = INKC; x.lineWidth = 22; x.stroke();
    x.beginPath(); x.arc(0, -40, 62, 0, TAU); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 14; x.stroke(); x.restore();
    // bubble
    x.font = '800 120px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const tw = x.measureText(text).width + 80;
    x.beginPath(); x.roundRect(W / 2 - tw / 2, 20, tw, 160, 40); x.fillStyle = '#ffffff'; x.fill(); x.strokeStyle = INKC; x.lineWidth = 16; x.stroke();
    x.fillStyle = INKC; x.fillText(text, W / 2, 106); });
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  const h = o.h ?? 10; s.scale.set(h * W / H, h, 1); s.center.set(0.5, 0); s.renderOrder = 6; hidden(s); s.userData.base = s.scale.clone(); return s; }

// ---------------------------------------------------------------- plume sea --------------------------------------------
// kit.js makeSea plus a brown fresh-water plume (set-local mask, see plumeMask). Brown near the mouth, olive further out,
// a pale broken front line where it meets the blue.
const PLUME_GLSL = `
float pH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(pH(i), pH(i + vec2(1, 0)), f.x), mix(pH(i + vec2(0, 1)), pH(i + vec2(1, 1)), f.x), f.y); }
// signed distance (m) to the plume edge, positive inside; the mask is a smooth step of it
float plumeD(vec2 p, float L){
  if (p.y < -30.0) return 900.0 - abs(p.x);   // river channel (inland of the coast): all fresh
  float z = p.y + 30.0, cx = 0.22 * z + 40.0 * sin(z * 0.004);
  float W = 330.0 + 0.85 * z + 70.0 * (pN(vec2(z * 0.006, 3.1)) - 0.5) * 2.0;
  float wob = 60.0 * (pN(vec2(p.x * 0.004, p.y * 0.004)) - 0.5) + 16.0 * (pN(vec2(p.x * 0.03, p.y * 0.03)) - 0.5);
  return min(W - abs(p.x - cx) - wob, L - z - wob * 0.6 - 0.22 * abs(p.x - cx)); }
float plumeMask(vec2 p, float L){ return smoothstep(-6.0, 12.0, plumeD(p, L)); }`;
export function plumeMask(x, z, L) {   // the same mask in JS (no small wobble: placement only)
  if (z < -30) return Math.abs(x) < 900 ? 1 : 0; const zz = z + 30, cx = 0.22 * zz + 40 * Math.sin(zz * 0.004), W = 330 + 0.85 * zz;
  return (1 - sstep(W - 40, W + 10, Math.abs(x - cx))) * (1 - sstep(L - 60, L, zz + 0.22 * Math.abs(x - cx))); }
export function plumeSea(T, o = {}) {
  const sea = K.makeSea(T, { size: o.size ?? 7000, color: o.color || '#2f8fd8', deep: o.deep || '#2f74d0', seed: o.seed ?? 9 }), m = sea.material, prev = m.onBeforeCompile;
  const U = { uOrig: { value: new T.Vector2(0, 0) }, uFront: { value: o.front ?? 1800 }, uBrown: { value: new T.Color(o.brown || '#b06a22') }, uOlive: { value: new T.Color(o.olive || '#a8843a') }, uFoam: { value: new T.Color('#fff6e0') }, uRiverOnly: { value: 0 } };
  m.onBeforeCompile = (s) => { prev(s); Object.assign(s.uniforms, U);
    s.fragmentShader = s.fragmentShader.replace('uniform vec3 uDeep;', 'uniform vec3 uDeep;\nuniform vec2 uOrig;\nuniform float uFront;\nuniform vec3 uBrown, uOlive, uFoam;\nfloat gPM = 0.0;\n' + PLUME_GLSL)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.42, gPM);')
      .replace('diffuseColor.rgb = mix(diffuseColor.rgb, uDeep, smoothstep(30.0, 260.0, vDist));', `diffuseColor.rgb = mix(diffuseColor.rgb, uDeep, smoothstep(30.0, 260.0, vDist));
   { vec2 pp = vWP.xz - uOrig; float pm = plumeMask(pp, uFront); gPM = pm; vec3 pc = mix(uBrown, uOlive, smoothstep(400.0, 2200.0, pp.y));
     pc *= 0.92 + 0.16 * pN(pp * 0.02);
     diffuseColor.rgb = mix(diffuseColor.rgb, pc, pm * 0.97);
     // turbid swirls: long streaks of paler and darker silt drifting out with the flow
     vec2 sq = vec2(pp.x * 0.004 + 0.5 * sin(pp.y * 0.002), pp.y * 0.0012); float sw = pN(sq * 6.0 + vec2(0.0, -uT * 0.01)) + 0.5 * pN(sq * 15.0);
     diffuseColor.rgb *= mix(1.0, 0.86 + 0.24 * smoothstep(0.4, 1.2, sw), pm);
     // the front: a broken band of foam just inside the edge, a thin second line just outside, blue-green churn beyond it
     float dd = plumeD(pp, uFront), on = step(-30.0, pp.y), br = pN(pp * 0.045 + vec2(uT * 0.05, 0.0));
     float foam = (1.0 - smoothstep(0.0, 16.0, abs(dd - 6.0))) * (0.55 + 0.45 * br) + (1.0 - smoothstep(0.0, 4.0, abs(dd + 16.0))) * step(0.45, br) * 0.7;
     diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(0.30, 0.62, 0.52), 0.45), (1.0 - smoothstep(0.0, 70.0, -dd)) * step(dd, 0.0) * on);
     diffuseColor.rgb = mix(diffuseColor.rgb, uFoam, clamp(foam, 0.0, 1.0) * 0.92 * on); }
   // far-field sea texture that holds to the horizon (kit crests fade by 140 m): wide crest lines in clusters + sun glints
   { float fk = smoothstep(60.0, 300.0, vDist) * (1.0 - smoothstep(4500.0, 7000.0, vDist)) * step(-30.0, vWP.z - uOrig.y);
     vec2 fq = vWP.xz * 0.05 + vec2(uT * 0.03, -uT * 0.05); fq += vec2(sin(fq.y * 0.7 + 1.3), cos(fq.x * 0.6)) * 1.3;
     float fl = abs(sin(fq.x * 1.2 + fq.y * 0.55)), fcl = smoothstep(0.45, 0.85, pN(vWP.xz * 0.009 + 7.0));
     float fc = (1.0 - smoothstep(0.02, 0.1, fl)) * fcl;
     vec2 g = vWP.xz / 11.0, gc = floor(g), gf = fract(g) - 0.25 - 0.5 * vec2(pH(gc), pH(gc + 3.1));
     float gl = (1.0 - smoothstep(0.0, 0.1, length(gf * vec2(1.0, 1.8)))) * step(0.72, pH(gc + 7.7)) * (0.55 + 0.45 * sin(uT * 4.0 + pH(gc) * 40.0));
     vec3 cc = mix(uCrest, vec3(0.98, 0.9, 0.72), gPM);
     diffuseColor.rgb = mix(diffuseColor.rgb, cc, clamp(fc * 0.75 + gl, 0.0, 1.0) * fk);
     diffuseColor.rgb *= 1.0 + 0.1 * fk * (pN(vWP.xz * 0.02 + vec2(uT * 0.02, 0.0)) - 0.5); }`); };
  m.customProgramCacheKey = () => 'plumeSea';
  sea.userData.P = U; return sea; }

// ---------------------------------------------------------------- shared materials ------------------------------------
function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const leaf = (base) => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(base.length * 13 + base.charCodeAt(2)); x.fillStyle = base; x.fillRect(0, 0, w, h); K.brushClumps(x, hx, w, h, r, { n: 160, tiers: [sh(base, 0.62), sh(base, 0.82), base, sh(base, 1.2), sh(base, 1.38)] }); }, { strength: 2.4 });
  return {
    canopy: X(leaf('#3f8a3a'), { vertexColors: true, flatShading: true, roughness: 0.9 }), leafD: X(leaf('#2f7a3a'), { flatShading: true, roughness: 0.9 }), leafL: X(leaf('#6ab83a'), { flatShading: true, roughness: 0.85 }),
    ground: X(K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 200, ['rgb(150,150,150)', 'rgb(255,255,255)'], 0.1, 0.25, 8, 40); }, { strength: 1.5 }), { vertexColors: true, roughness: 0.95 }),
    sand: X(K.sandTex(T, { base: '#e2c38a', seed: 4 }), { roughness: 0.95 }), mud: X(K.sandTex(T, { base: '#a8794a', seed: 6 }), { roughness: 0.7 }),
    bark: X(K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(13); x.fillStyle = '#8a6a4e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const u = r() * w; x.fillStyle = `rgba(${r() < 0.5 ? '60,40,30' : '190,170,140'},${0.15 + r() * 0.2})`; x.fillRect(u, 0, 3 + r() * 8, h); hx.fillStyle = r() < 0.5 ? '#606060' : '#a0a0a0'; hx.fillRect(u, 0, 4, h); } }, { strength: 2 }), { roughness: 0.9 }),
    barkL: S({ color: '#d8ccb4', roughness: 0.85 }), wood: X(K.planks(T, { base: '#9a6a40', n: 4, seed: 71, butt: false, nails: false, w: 512, h: 512 })), woodD: X(K.planks(T, { base: '#6a4428', n: 3, seed: 78, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.5 }),
    rock: S({ color: '#8a8478', roughness: 0.9, flatShading: true }), reed: S({ color: '#9ab84a', roughness: 0.8, side: T.DoubleSide }), iron: S({ color: '#3a3a42', roughness: 0.45, metalness: 0.5 }),
    chrome: S({ color: '#d8dde4', roughness: 0.18, metalness: 0.85 }), brass: S({ color: '#d8a84a', roughness: 0.3, metalness: 0.5 }), white: S({ color: '#f6f3ec', roughness: 0.6 }), red: S({ color: '#d8322a', roughness: 0.5 }),
    ink: new T.MeshBasicMaterial({ color: INKC }),
  }; }); }

// ---------------------------------------------------------------- foliage bits --------------------------------------
function clumpGeo(T, r, R, s = [1, 1, 1], detail = 1) { const g = new T.IcosahedronGeometry(R, detail), p = g.attributes.position, o = [r() * 50, r() * 50];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.28 * (fbm(x / R * 1.6 + o[0], z / R * 1.6 + y / R + o[1]) - 0.5) * 2; p.setXYZ(i, x * n * s[0], y * n * s[1] * (y < 0 ? 0.6 : 1), z * n * s[2]); }
  g.computeVertexNormals(); return g; }
const colorGeo = (T, g, c, k0 = 0.8, k1 = 1.1) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, col = new Float32Array(p.count * 3), cc = new T.Color(c);
  let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < p.count; i++) { y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); }
  for (let i = 0; i < p.count; i++) { const k = lerp(k0, k1, (p.getY(i) - y0) / Math.max(1e-6, y1 - y0)); col.set([cc.r * k, cc.g * k, cc.b * k], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); return g; };
// a rainforest tree: tall pale trunk with buttress fins, 3-5 big canopy clumps; returns geometries to merge
function jungleTree(T, r, x, y, z, H, CANOPY, TRUNK) { const R = H * 0.3;
  { const g = new T.CylinderGeometry(H * 0.022, H * 0.04, H * 0.8, 7); g.translate(x, y + H * 0.4, z); TRUNK.push(colorGeo(T, g, '#c8b89c', 0.75, 1)); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + r(), fin = new T.BoxGeometry(H * 0.012, H * 0.12, H * 0.08); fin.translate(0, H * 0.06, H * 0.05); fin.rotateY(a); fin.translate(x, y, z); TRUNK.push(colorGeo(T, fin, '#b8a88a', 0.7, 1)); }
  const cols = ['#3f8a3a', '#4f9a3a', '#2f7a42', '#5aa03a', '#6aa83a'];
  for (let i = 0; i < 4; i++) { const a = r() * TAU, d = R * (i ? 0.55 : 0), g = clumpGeo(T, r, R * (0.6 + r() * 0.3), [1, 0.62, 1], 1); g.translate(x + Math.cos(a) * d, y + H * (0.82 + r() * 0.12), z + Math.sin(a) * d); CANOPY.push(colorGeo(T, g, cols[Math.floor(r() * cols.length)], 0.72, 1.12)); } }
function bush(T, r, x, y, z, R, CAN, col) { const g = clumpGeo(T, r, R, [1.2, 0.75, 1.2], 1); g.translate(x, y + R * 0.5, z); CAN.push(colorGeo(T, g, col || ['#3f9a3a', '#5aaa3a', '#2f8040'][Math.floor(r() * 3)], 0.7, 1.15)); }
// fern / understory frond fan (flat blades with a midrib), merged geometry
function fern(T, r, x, y, z, s, OUT) { const n = 7 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.4, L = s * (0.8 + r() * 0.4), e = 0.5 + r() * 0.5, g = new T.BufferGeometry(), P = [], N = 6;
    for (let k = 0; k <= N; k++) { const u = k / N, w = Math.sin(u * Math.PI) * 0.18 * L, d = u * L, hh = Math.sin(u * Math.PI * 0.8) * e * L * 0.5 - u * u * L * 0.25; P.push([d, hh, -w], [d, hh + 0.02, w]); }
    const pos = []; for (let k = 0; k < N; k++) { const [a0, b0] = [P[k * 2], P[k * 2 + 1]], [a1, b1] = [P[k * 2 + 2], P[k * 2 + 3]]; pos.push(...a0, ...a1, ...b0, ...b0, ...a1, ...b1); }
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.rotateY(a); g.translate(x, y, z); OUT.push(colorGeo(T, g, r() < 0.5 ? '#5ab03a' : '#3f9a3a', 0.75, 1.15)); } }
function mergeTo(T, k, list, mat, o = {}) { if (!list.length) return null; const gs = list.map(g => { g = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(a)) g.deleteAttribute(a); if (!g.attributes.color) { const c = new Float32Array(g.attributes.position.count * 3).fill(1); g.setAttribute('color', new T.BufferAttribute(c, 3)); } return g; });
  const mg = mergeGeoms(T, gs); const m = k.mesh(mg, mat, 0, 0, 0, { ink: 'none', cls: o.cls || 'silhouette', cast: o.cast ?? true, keep: true, p: o.p }); return m; }
function mergeGeoms(T, gs) { let n = 0; for (const g of gs) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3); let o = 0;
  for (const g of gs) { if (!g.attributes.normal) g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); Cc.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('color', new T.BufferAttribute(Cc, 3)); return out; }

// ---------------------------------------------------------------- macaw ---------------------------------------------
export function macaw(T, o = {}) { const g = new T.Group(), r = K.rng(o.seed ?? 1), cols = o.blue ? ['#2a6ad8', '#f2c42a', '#2a6ad8'] : ['#e8281c', '#f2c42a', '#2a6ad8'];
  const S = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, flatShading: true });
  const body = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), S(cols[0])); body.scale.set(0.75, 0.7, 1.6); g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), S(cols[0])); head.position.set(0, 0.06, 0.26); g.add(head);
  const face = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), S('#fbf6ee')); face.position.set(0, 0.07, 0.31); face.scale.set(1.2, 0.9, 0.6); g.add(face);
  const beak = new T.Mesh(new T.ConeGeometry(0.045, 0.12, 8), S('#2a2426')); beak.rotation.x = Math.PI / 2 + 0.5; beak.position.set(0, 0.03, 0.37); g.add(beak);
  const tail = new T.Mesh(new T.BoxGeometry(0.1, 0.02, 0.7), S(cols[0])); tail.position.set(0, -0.02, -0.55); g.add(tail);
  const tail2 = new T.Mesh(new T.BoxGeometry(0.06, 0.021, 0.5), S(cols[2])); tail2.position.set(0, -0.015, -0.5); g.add(tail2);
  const wing = (sd) => { const w = new T.Group(); w.position.set(sd * 0.08, 0.04, 0.02); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.14, 0, 0, -0.16, sd * 0.62, 0, -0.06, 0, 0, 0.14, sd * 0.62, 0, -0.06, sd * 0.5, 0, 0.08], 3)); geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: cols[0], roughness: 0.6, side: T.DoubleSide })); w.add(m);
    const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute([sd * 0.2, 0.004, -0.02, sd * 0.62, 0.004, -0.06, sd * 0.45, 0.004, 0.06], 3)); g2.computeVertexNormals(); w.add(new T.Mesh(g2, new T.MeshStandardMaterial({ color: cols[1], roughness: 0.6, side: T.DoubleSide })));
    const g3 = new T.BufferGeometry(); g3.setAttribute('position', new T.Float32BufferAttribute([sd * 0.45, 0.006, -0.05, sd * 0.62, 0.006, -0.06, sd * 0.56, 0.006, 0.04], 3)); g3.computeVertexNormals(); w.add(new T.Mesh(g3, new T.MeshStandardMaterial({ color: cols[2], roughness: 0.6, side: T.DoubleSide })));
    g.add(w); return w; };
  const L = wing(1), R = wing(-1); g.traverse(q => { if (q.isMesh) { q.castShadow = false; q.userData.noCheck = true; q.userData.noFit = true; } });
  g.userData.flap = (t) => { const f = Math.sin(t * (o.rate ?? 9) + (o.ph ?? 0)) * 0.7; L.rotation.z = f; R.rotation.z = -f; };
  g.scale.setScalar(o.scale ?? 1); return g; }

// ---------------------------------------------------------------- AMAZON MOUTH ---------------------------------------
export function amazonMouth(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'amazonMouth'; const k = makeKit(T, root), skip = [], upd = [];
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const rw = (z) => 170 + 200 * sstep(-520, -40, z) + 18 * Math.sin(z * 0.011);
  const zc = (x) => -40 + 28 * Math.sin(x * 0.0061 + 0.7) + 14 * Math.sin(x * 0.019);
  const dwat = (x, z) => Math.min(zc(x) - z, Math.abs(x) - rw(z));
  const heightAt = (x, z) => { const d = dwat(x, z); return -1.6 + 2.6 * sstep(0, 9, d) + (3 + 4 * fbm(x * 0.004, z * 0.004)) * sstep(30, 90, d) + 0.25 * fbm(x * 0.1, z * 0.1) * sstep(4, 12, d); };
  // sea + plume
  const sea = plumeSea(T, { size: 7400, front: o.front ?? 2600 }); sea.position.set(0, 0, 900); root.add(sea); skip.push(sea); sea.userData.noFit = true; sea.userData.inkClass = 'hidden';
  // land: a grid over x -2600..2600, z -2800..60 (vertices in water sink below the sea)
  { const NX = 260, NZ = 150, g = new T.PlaneGeometry(5200, 2860, NX, NZ).rotateX(-Math.PI / 2); g.translate(0, 0, -1370); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color();
    const SAND = new T.Color('#e6c07a'), MUD = new T.Color('#c8985a'), GR = new T.Color('#2f6a2a'), GR2 = new T.Color('#4a8a32');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = dwat(x, z), h = heightAt(x, z); p.setY(i, h);
      c.copy(MUD).lerp(SAND, sstep(1, 6, d)).lerp(GR2, sstep(14, 26, d)).lerp(GR, sstep(40, 140, d) * (0.6 + 0.4 * fbm(x * 0.01, z * 0.01))); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 30, p.getZ(i) / 30);
    const land = k.mesh(g, M.ground, 0, 0, 0, { ink: 'none', cls: 'silhouette', cast: false, keep: true }); land.userData.noFit = true; }
  // canopy: faceted clumps over the land (detail 1 near the water, 0 far away); emergent giants
  const LAND = V(-(rw(-320) + 15), 0, -320); LAND.y = heightAt(LAND.x, LAND.z);
  { const r = K.rng(31), NEAR = [], FAR = [], TR = [], cols = ['#2f7a3a', '#3f8a3a', '#4f9a3a', '#2a6a40', '#5a9a32', '#3a8040'];
    for (let x = -2500; x <= 2500; x += 34) for (let z = -2700; z <= 20; z += 34) { const xx = x + (r() - 0.5) * 30, zz = z + (r() - 0.5) * 30, d = dwat(xx, zz); if (d < 16) continue;
      if (Math.hypot(xx - LAND.x, zz - LAND.z) < 70) continue;   // the landing gets its own detailed trees
      const near = d < 160 && Math.abs(xx) < 1600, R = 13 + r() * 10, g = clumpGeo(T, r, R, [1, 0.6, 1], near ? 1 : 0), H = heightAt(xx, zz) + 12 + r() * 10 + 6 * sstep(16, 60, d);
      g.translate(xx, H, zz); (near ? NEAR : FAR).push(colorGeo(T, g, cols[Math.floor(r() * cols.length)], 0.62, 1.15));
      if (near && r() < 0.35) { const tg = new T.CylinderGeometry(0.8, 1.4, H, 6); tg.translate(xx, H / 2, zz); TR.push(colorGeo(T, tg, '#9a8a6a', 0.7, 1)); }
      if (r() < 0.06) { const e = clumpGeo(T, r, R * 1.2, [1, 0.5, 1], near ? 1 : 0); e.translate(xx + 5, H + 10, zz - 4); (near ? NEAR : FAR).push(colorGeo(T, e, '#6aa83a', 0.7, 1.15)); } }
    // the shore line: a band of palms and low scrub along the coast and banks (near only)
    for (let x = -1500; x <= 1500; x += 22) { const z = zc(x) - 14 - r() * 8, d = dwat(x, z); if (d < 6 || Math.abs(x) < rw(z) + 4) continue; bush(T, r, x, heightAt(x, z), z, 6 + r() * 5, NEAR, ['#5aaa3a', '#6ab83a', '#4a9a3a'][Math.floor(r() * 3)]); }
    for (const sd of [-1, 1]) for (let z = -2500; z <= -60; z += 20) { const x = sd * (rw(z) + 14 + r() * 8), d = dwat(x, z); if (d < 6 || Math.hypot(x - LAND.x, z - LAND.z) < 80) continue; bush(T, r, x, heightAt(x, z), z, 6 + r() * 5, NEAR); }
    const near = mergeTo(T, k, NEAR, M.canopy), far = mergeTo(T, k, FAR, M.canopy, { cast: false }), tr = mergeTo(T, k, TR, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), { cls: 'world' });
    for (const m of [near, far, tr]) if (m) m.userData.noFit = true; }
  // the landing beach: palms, big jungle trees, ferns, reeds at the water, rocks, a dugout canoe
  { const r = K.rng(77), TR = [], CAN = [], FERN = [], REED = [], L0 = LAND;
    const at = (dx, dz) => V(L0.x + dx, heightAt(L0.x + dx, L0.z + dz), L0.z + dz);
    // big trees behind (west, -x) and to both sides, leaving the river (+x) open
    for (const [dx, dz, H] of [[-16, -12, 30], [-24, 6, 34], [-10, 20, 26], [-30, -26, 32], [-6, -30, 28], [-38, 18, 36], [-20, 34, 30], [-44, -6, 34], [-14, -44, 30], [-8, 44, 28]]) { const p = at(dx, dz); jungleTree(T, r, p.x, p.y, p.z, H, CAN, TR); }
    for (let i = 0; i < 60; i++) { const a = r() * TAU, d = 9 + r() * 40, dx = -Math.abs(Math.cos(a) * d) - 3, dz = Math.sin(a) * d * 1.3; const p = at(dx, dz); if (dwat(p.x, p.z) < 10 || (dx > -11 && Math.abs(dz) < 5)) continue; bush(T, r, p.x, p.y, p.z, 1.2 + r() * 2.4, CAN); }
    for (let i = 0; i < 50; i++) { const dx = -2 - r() * 26, dz = (r() - 0.5) * 60; const p = at(dx, dz); if (dwat(p.x, p.z) < 9 || Math.hypot(dx + 1, dz) < 4.5 || (dx > -10 && Math.abs(dz) < 4.5)) continue; fern(T, r, p.x, p.y, p.z, 0.9 + r() * 0.9, FERN); }
    // reeds along the water edge, leaving a gap where the captain stands
    for (let i = 0; i < 260; i++) { const dz = (r() - 0.5) * 90; if (Math.abs(dz) < 7) continue; const bx = -rw(L0.z + dz), dx = bx - L0.x - 1 - r() * 5; const p = at(dx, dz); const hgt = 0.9 + r() * 1.3, g = new T.ConeGeometry(0.03, hgt, 3); g.translate(0, hgt / 2, 0); g.rotateZ((r() - 0.5) * 0.4); g.translate(p.x, Math.max(p.y, -0.2), p.z); REED.push(colorGeo(T, g, r() < 0.5 ? '#9ab84a' : '#7aa83a', 0.6, 1.1)); }
    mergeTo(T, k, CAN, M.canopy); mergeTo(T, k, TR, new T.MeshStandardMaterial({ map: M.bark.map, normalMap: M.bark.normalMap, vertexColors: true, roughness: 0.9 }), { cls: 'world' });
    mergeTo(T, k, FERN, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide, flatShading: true })); mergeTo(T, k, REED, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }), { cast: false });
    // palms on the beach (left and right of the stage)
    for (const [dx, dz, s, lean] of [[-6, -9, 1, 0.35], [-4, 8, 0.9, 0.4], [-12, -4, 1.1, 0.2], [-9, 14, 1.05, 0.3], [-3, -17, 0.95, 0.45], [-13, 24, 1, 0.25]]) { const p = at(dx, dz), pm = NAT.palm(T, { seed: Math.abs(dx * 7 + dz), height: 9 * s, lean }); pm.position.copy(p); pm.rotation.y = Math.atan2(1, dz * 0.1) + r(); root.add(pm); }
    for (let i = 0; i < 9; i++) { const p = at(-3 - r() * 8, (r() - 0.5) * 30); if (Math.hypot(p.x - L0.x, p.z - L0.z) < 4) continue; const rk = NAT.rock(T, { seed: 40 + i, size: [0.5 + r() * 0.8, 0.35 + r() * 0.4, 0.5 + r() * 0.6] }); rk.position.copy(p); rk.rotation.y = r() * 6; root.add(rk); }
    // a dugout canoe pulled up on the sand, a paddle across it
    { const p = at(3.2, -5.5), g = k.group(p.x, p.y + 0.05, p.z, 0.5); const cg = new T.CylinderGeometry(0.42, 0.42, 5, 16, 1, false, 0, Math.PI); cg.rotateZ(Math.PI / 2); cg.rotateX(Math.PI); cg.scale(1, 0.9, 1); const cn = k.mesh(cg, M.woodD, 0, 0.36, 0, { p: g, ink: 'box' });
      for (const sd of [-1, 1]) k.sph(0.42, M.woodD, sd * 2.45, 0.36, 0, { p: g, s: [0.55, 0.85, 1], seg: 10 }); k.box(4.6, 0.04, 0.6, M.wood, 0, 0.12, 0, { p: g }); const pd = k.box(1.9, 0.05, 0.12, M.wood, 0.4, 0.82, 0.05, { p: g }); pd.rotation.y = 0.4; k.box(0.4, 0.04, 0.24, M.wood, 1.4, 0.82, 0.42, { p: g }); }
    // a little mud bank where the river laps (slightly darker, wet)
    { const g = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2); const m = k.mesh(g, M.mud, L0.x + 6, -0.05, L0.z, { ink: 'none', cast: false }); m.scale.set(8, 1, 40); } }
  // far jungle silhouettes on the horizon across the river (hills inland)
  { const r = K.rng(5); for (let i = 0; i < 14; i++) { const x = -2600 + i * 400 + r() * 200, z = -2900 - r() * 300; const f = NAT.farIsland(T, { seed: 60 + i, width: 900 + r() * 500, height: 120 + r() * 100, color: ['#4a7a5a', '#5a8a62', '#6a9a6a'][i % 3] }); f.position.set(x, 0, z); f.traverse(q => { q.userData.noFit = true; }); root.add(f); } }
  // macaws circling over the landing (6) and a flock high over the aerial
  const birds = []; for (let i = 0; i < 7; i++) { const b = macaw(T, { seed: i, blue: i % 3 === 1, ph: i * 1.3, rate: 8 + i * 0.5, scale: 1.3 }); root.add(b); birds.push({ b, ph: i * 0.9, R: 7 + (i % 3) * 4, h: 7 + (i % 4) * 2.2, w: 0.45 + (i % 2) * 0.15, cx: LAND.x + 14 + (i % 2) * 6, cz: LAND.z + (i % 3 - 1) * 8 }); }
  upd.push((t) => { for (const q of birds) { const a = q.ph + t * q.w; q.b.position.set(q.cx + Math.cos(a) * q.R, LAND.y + q.h + Math.sin(t * 1.3 + q.ph) * 0.8, q.cz + Math.sin(a) * q.R * 1.6); q.b.rotation.set(0, -a, 0.35); q.b.userData.flap(t); } });
  // low cumulus and haze between the aerial cameras and the ground: soft-shaded puff sprites (depth-tested, fogged)
  const clouds = new T.Group(); clouds.name = 'lowClouds'; root.add(clouds); skip.push(clouds);
  { const tex = (seed) => canvasTex(T, 512, 320, (x, w, h) => { const r = K.rng(seed), P = [];
      for (let i = 0; i < 16; i++) { const u = 0.14 + 0.72 * r(), R = (0.1 + 0.16 * r()) * (1 - Math.abs(u - 0.5) * 1.1); P.push([u * w, h * (0.74 - R * 1.1 - 0.12 * r() * (1 - Math.abs(u - 0.5) * 2)), R * w]); }
      for (const [cx, cy, R] of P) { const g = x.createRadialGradient(cx, cy + R * 0.35, R * 0.1, cx, cy + R * 0.2, R * 1.15); g.addColorStop(0, 'rgba(188,204,226,0.95)'); g.addColorStop(0.75, 'rgba(206,220,238,0.75)'); g.addColorStop(1, 'rgba(220,232,246,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.15, 0, TAU); x.fill(); }
      for (const [cx, cy, R] of P) { const g = x.createRadialGradient(cx - R * 0.25, cy - R * 0.35, R * 0.05, cx, cy, R); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(250,252,255,0.9)'); g.addColorStop(1, 'rgba(240,246,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); } });
    const TX = [tex(3), tex(8), tex(15)], r = K.rng(12);
    const spots = o.clouds || [[-900, 320, 1500], [-300, 380, 2300], [700, 300, 2100], [1500, 360, 1600], [-1400, 420, 800], [1900, 330, 600], [-700, 300, -500], [900, 340, -900], [-1800, 380, -1500], [400, 420, -1800], [1600, 300, -2100], [-200, 450, 3100], [1200, 380, 3000], [-1300, 360, 2900]];
    for (const [x, y, z] of spots) { const m = new T.SpriteMaterial({ map: TX[Math.floor(r() * 3)], transparent: true, depthWrite: false, fog: true, opacity: 0.95 }), sp = new T.Sprite(m), W = 380 + r() * 260; sp.scale.set(W, W * 0.62, 1); sp.position.set(x, y, z); sp.center.set(0.5, 0.25); clouds.add(sp); }
    hidden(clouds); }
  upd.push((t) => { sea.userData.U.uT.value = t; });
  root.updateMatrixWorld(true);
  const setFront = (L) => { sea.userData.P.uFront.value = L; };
  const update = (t) => { root.updateMatrixWorld(true); sea.userData.P.uOrig.value.set(root.position.x, root.position.z); upd.forEach(f => f(t)); };
  const BOAT = V(190, 0, 640), CARA = V(120, 0, 640);
  root.userData = { kind: 'amazonMouth', skipTone: skip, fog: ['#d4e4f4', 2600, 9500], clouds, update, setFront, plumeAt: (x, z) => plumeMask(x, z, sea.userData.P.uFront.value), heightAt, rw, zc, sea, birds,
    marks: { mouth: V(0, 0, -40), landing: LAND.clone(), boat: BOAT, caravel: CARA, labelAmazon: V(-40, 70, -900), labelBrazil: V(-900, 60, -500), labelSea: V(900, 30, 900) },
    cams: { aerial: { p: V(380, 900, 2700), l: V(80, 0, 300) }, plume: { p: V(520, 140, 1750), l: V(40, 0, 600) }, landing: { p: LAND.clone().add(V(-6.5, 1.55, -1.2)), l: LAND.clone().add(V(0, 1.4, 0)) } } };
  update(0); return root; }

// ---------------------------------------------------------------- POUR STREAM -----------------------------------------
// a real pouring stream: a wavy, translucent tapered column of water (vertices rebuilt each frame) with a foam boil,
// expanding ripple rings and splash droplets where it lands. update(t, top, bottom, {r0, r1, k}) in the group's space.
export function pourStream(T, o = {}) { const g = new T.Group(); g.name = 'pourStream'; const r = K.rng(o.seed ?? 4);
  const c0 = o.dark || '#7a4214', c1 = o.mid || '#c47e34', c2 = o.light || '#eab066';
  const tex = canvasTex(T, 128, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, 0); [[0, c0], [0.22, c1], [0.4, c2], [0.6, c1], [0.78, c2], [1, c0]].forEach(([a, c]) => gr.addColorStop(a, c)); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,236,200,${0.15 + r() * 0.4})`; const ww = 2 + r() * 7; x.fillRect(r() * w, r() * h, ww, 30 + r() * 90); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(70,30,6,${0.1 + r() * 0.25})`; x.fillRect(r() * w, r() * h, 2 + r() * 5, 40 + r() * 90); } });
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const NA = 20, NV = 32, geo = new T.CylinderGeometry(1, 1, 1, NA, NV, true); geo.translate(0, 0.5, 0);
  const base = geo.attributes.position.array.slice(), pos = geo.attributes.position;
  const sm = new T.MeshStandardMaterial({ map: tex, roughness: 0.28, metalness: 0, transparent: true, opacity: o.opacity ?? 0.86, emissive: o.emissive || '#5a3010', emissiveIntensity: 0.3, side: T.DoubleSide, depthWrite: false });
  const col = new T.Mesh(geo, sm); col.frustumCulled = false; g.add(col);
  const boil = new T.Mesh(new T.IcosahedronGeometry(1, 2), new T.MeshStandardMaterial({ color: o.foam || '#f2d6a8', roughness: 0.5, flatShading: true })); g.add(boil);
  const rings = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(0.82, 1, 56).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: o.ring || '#fff0d4', transparent: true, depthWrite: false, fog: false })); g.add(m); return m; });
  const drops = []; for (let i = 0; i < 14; i++) { const d = new T.Mesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: i % 3 ? c2 : '#fff2dc', roughness: 0.25, emissive: '#4a2408', emissiveIntensity: 0.2 })); g.add(d); drops.push({ d, a: i * 2.399 + r(), sp: 0.6 + r() * 0.7, up: 0.7 + r() * 0.8, ph: r() }); }
  g.traverse(q => { q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; q.castShadow = false; if (q !== col) q.userData.inkClass = 'hidden'; });
  col.userData.inkClass = 'silhouette';
  const P = new T.Vector3();
  g.userData.update = (t, top, bot, oo = {}) => { const k = clamp(oo.k ?? 1), r0 = (oo.r0 ?? 0.2) * k, r1 = (oo.r1 ?? 0.26) * k, R = oo.ripR ?? 0.8, L = top.distanceTo(bot);
    g.visible = k > 0.01; if (!g.visible) return;
    for (let i = 0; i < pos.count; i++) { const bx = base[i * 3], v = base[i * 3 + 1], bz = base[i * 3 + 2], a = Math.atan2(bz, bx), dl = (1 - v) * L;   // dl: metres from the top
      let rad = (r1 + (r0 - r1) * v) * (1 + 0.14 * Math.sin(a * 3 + t * 11 + dl * 4.5) + 0.07 * Math.sin(a * 5 - t * 7 + dl * 7)) * (1 + 0.9 * sstep(0.06, 0, v));
      const wx = 0.22 * r1 * Math.sin(dl * 2.6 - t * 9) * sstep(0, 0.4, dl), wz = 0.16 * r1 * Math.cos(dl * 2.1 - t * 8);
      P.copy(bot).lerp(top, v); pos.setXYZ(i, P.x + Math.cos(a) * rad + wx, P.y, P.z + Math.sin(a) * rad + wz); }
    pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); tex.offset.set(0, t * (oo.speed ?? 2.4));
    boil.position.copy(bot); boil.scale.set(r1 * 1.9 * (1 + 0.08 * Math.sin(t * 13)), r1 * 0.55, r1 * 1.9 * (1 + 0.08 * Math.cos(t * 11))); boil.rotation.y = t * 2;
    rings.forEach((m, i) => { const ph = (t * 1.4 + i / 3) % 1; m.position.copy(bot).add(new T.Vector3(0, 0.012 + i * 0.002, 0)); m.scale.setScalar(r1 * 1.3 + (R - r1 * 1.3) * ph); m.material.opacity = (1 - ph) * 0.85 * k; });
    drops.forEach((q) => { const ph = (t * 2.1 + q.ph) % 1, rr = r1 * 1.2 + q.sp * R * 0.55 * ph, h = q.up * R * 0.7 * (ph * 2.2 - 2.2 * ph * ph); q.d.position.set(bot.x + Math.cos(q.a) * rr, bot.y + Math.max(0, h), bot.z + Math.sin(q.a) * rr); q.d.scale.setScalar(r1 * 0.16 * (1 - ph * 0.5)); q.d.visible = h > 0; }); };
  return g; }

// ---------------------------------------------------------------- RIVER PIE -------------------------------------------
function waterTop(T, base, seed) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, rr = 20 + r() * 60; x.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.2})`; x.lineWidth = 4 + r() * 5; x.beginPath(); x.ellipse(cx, cy, rr, rr * 0.4, r() * 3, 0, Math.PI * (0.6 + r())); x.stroke(); }
  for (let i = 0; i < 200; i++) { const cx = r() * w, cy = r() * h, rr = 6 + r() * 22, g = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(128,128,128,0)'); hx.fillStyle = g; hx.fillRect(cx - rr, cy - rr, 2 * rr, 2 * rr); } }, { strength: 2.5 }); }
function waterSide(T, top, bot, seed) { return K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(seed), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.25})`; x.beginPath(); x.arc(r() * w, r() * h, 2 + r() * 6, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 0, w, 10); }, { strength: 1 }); }
export function riverPie(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'riverPie'; const k = makeKit(T, root), skip = [], V = (x, y, z) => new T.Vector3(x, y, z);
  backdrop(T, root, skip, ['#1f5aa8', '#3f9ad0', '#8ad8c8'], -16, 80);
  // plinth: a chunky round wooden base with a brass ring
  k.cyl(2.15, 2.25, 0.36, M.woodD, 0, 0.18, 0, { seg: 48 }); k.cyl(2.2, 2.2, 0.06, M.brass, 0, 0.38, 0, { seg: 48 }); k.cyl(2.3, 2.4, 0.12, M.woodD, 0, 0.06, 0, { seg: 48 });
  const RP = 2.0, HP = 0.62, Y0 = 0.41, A = TAU / 5;
  const blueTop = waterTop(T, '#2f8fe0', 3), brownTop = waterTop(T, '#c08440', 5), blueSide = waterSide(T, '#4fb0f0', '#1f5ab8', 7), brownSide = waterSide(T, '#d0985a', '#8a5a2a', 9);
  const mk = (top, side) => [new T.MeshStandardMaterial({ map: side.map, normalMap: side.normalMap, roughness: 0.25, emissive: '#102040', emissiveIntensity: 0.12 }), new T.MeshStandardMaterial({ map: top.map, normalMap: top.normalMap, roughness: 0.15, metalness: 0.05 })];
  const slice = (mats2, a0) => { const g = new T.Group(); const geo = new T.CylinderGeometry(RP, RP, HP, 40, 1, false, a0, A - 0.02); geo.translate(0, HP / 2, 0);
    // groups: 0 side, 1 top, 2 bottom (CylinderGeometry). Wedge flat faces: add two quads
    const m = new T.Mesh(geo, [mats2[0], mats2[1], mats2[0]]); m.castShadow = true; m.receiveShadow = true; g.add(m);
    for (const a of [a0, a0 + A - 0.02]) { const q = new T.PlaneGeometry(RP, HP); q.translate(RP / 2, HP / 2, 0); const qm = new T.Mesh(q, mats2[0]); qm.rotation.y = a - Math.PI / 2; qm.material = mats2[0]; qm.material.side = T.DoubleSide; g.add(qm); }
    g.traverse(q => { if (q.isMesh) q.userData.inkClass = 'world'; }); root.add(g); return g; };
  const blues = []; for (let i = 1; i < 5; i++) { const s = slice(mk(blueTop, blueSide), i * A + 0.01); s.position.y = Y0; blues.push(s); }
  const BA = 0.01, brown = slice(mk(brownTop, brownSide), BA); brown.position.y = Y0; brown.userData.keep = true;
  // the brown slice's mid direction: put it facing the camera side (+z): rotate the whole pie so the slice centre is at +z
  // CylinderGeometry theta: x = sin(theta), z = cos(theta); turn the pie so the brown slice's centre faces +z (cheated right)
  const mid = BA + A / 2, pieG = new T.Group(); root.add(pieG); [...blues, brown].forEach(s => pieG.add(s));
  pieG.rotation.y = -mid + 0.35; const dirL = new T.Vector3(Math.sin(mid), 0, Math.cos(mid));   // slice centre toward +z, cheated 20 deg toward the right
  const dir = new T.Vector3(Math.sin(mid + pieG.rotation.y), 0, Math.cos(mid + pieG.rotation.y));
  // the pouring stream: a brown waterfall from a jungle spout pipe above (a wooden flume with leaves)
  const SP = dir.clone().multiplyScalar(RP * 0.55).add(V(0, 3.6, 0));
  const flume = k.group(SP.x, SP.y + 40, SP.z, Math.atan2(dir.x, dir.z)); k.box(0.5, 0.14, 2.6, M.wood, 0, 0.0, -1.2, { p: flume }); for (const sd of [-1, 1]) k.box(0.06, 0.26, 2.6, M.wood, sd * 0.25, 0.08, -1.2, { p: flume });
  const fresh = new T.Mesh(new T.PlaneGeometry(0.42, 0.1), new T.MeshStandardMaterial({ color: '#c08440', roughness: 0.2 })); fresh.rotation.x = -Math.PI / 2; fresh.position.set(0, 0.1, -1.2); fresh.scale.y = 26; flume.add(fresh);
  const stream = pourStream(T, { seed: 5 }); root.add(stream);
  // labels on the pie: AMAZON on the brown slice, EVERY OTHER RIVER over the blue, 1/5 pops over the slice
  const LA = labelSprite(T, 'AMAZON', { h: 0.36, fill: '#ffd23a' }), LO = labelSprite(T, 'ALL OTHER\nRIVERS', { h: 0.42 }), LF = labelSprite(T, '1/5', { h: 0.75, fill: '#ffffff', stroke: '#8a3a10' });
  for (const l of [LA, LO, LF]) { root.add(l); skip.push(l); }
  LO.position.copy(dir.clone().multiplyScalar(-0.5).add(new T.Vector3(dir.z, 0, -dir.x).multiplyScalar(1.3)).add(V(0.0, Y0 + HP + 0.75, 0)));
  // a couple of tiny boats on the blue water and spray drops
  const update = (t, oo = {}) => { const fill = clamp(oo.fill ?? 1), pop = clamp(oo.pop ?? 0), pour = clamp(oo.pour ?? 0);
    brown.scale.y = Math.max(0.02, fill); brown.visible = fill > 0.01; brown.position.copy(dirL.clone().multiplyScalar(pop * 0.75)).setY(Y0 + pop * 0.35);
    for (const m of [blueTop.map, brownTop.map]) { m.offset.set(t * 0.02, t * 0.013); }
    fresh.visible = pour > 0.01; const top = Y0 + HP * fill + pop * 0.35, base = dir.clone().multiplyScalar(RP * 0.55 + pop * 0.75);
    stream.userData.update(t, V(base.x, SP.y + 6, base.z), V(base.x, top, base.z).add(dir.clone().multiplyScalar(-0.15)), { k: pour, r0: 0.3, r1: 0.36, ripR: 1.05, speed: 2.6 });
    LA.position.copy(base.clone().add(V(0, top + 0.35, 0)).add(dir.clone().multiplyScalar(0.55))); LA.visible = fill > 0.85; LA.scale.copy(LA.userData.base).multiplyScalar(sstep(0.85, 1, fill));
    LF.position.copy(base.clone().add(V(0, top + 1.25, 0)).add(dir.clone().multiplyScalar(0.55))); LF.visible = pop > 0.02; LF.scale.copy(LF.userData.base).multiplyScalar(sstep(0, 0.6, pop) * (1 + 0.04 * Math.sin(t * 6))); };
  update(0, {});
  root.userData = { kind: 'riverPie', skipTone: skip, fog: ['#3f9ad0', 200, 400], update, noClouds: true, labels: { LA, LO, LF },
    marks: { centre: V(0, Y0 + HP, 0), slice: dir.clone().multiplyScalar(RP * 0.55 + 0.75).setY(Y0 + HP + 0.35), spout: SP.clone() },
    cams: { wide: { p: dir.clone().multiplyScalar(9.5).add(V(1.2, 7.2, 0)), l: V(0, 1.6, 0) }, low: { p: dir.clone().multiplyScalar(4.6).add(V(0.9, 1.6, 0)), l: dir.clone().multiplyScalar(0.8).add(V(0, 1.2, 0)) } } };
  return root; }

// ---------------------------------------------------------------- LAYER TANK ------------------------------------------
export function layerTank(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'layerTank'; const k = makeKit(T, root), skip = [], V = (x, y, z) => new T.Vector3(x, y, z);
  backdrop(T, root, skip, ['#2a5aa8', '#4aa8d8', '#9ae0d0'], -16, 80);
  const TW = 3.0, TH = 3.0, TD = 1.0, Y0 = 0.5, BED = 0.35;   // tank inner size; floor at Y0
  // table / stand
  k.box(TW + 0.8, 0.5, TD + 0.6, M.woodD, 0, 0.25, 0, { r: 0.04 }); k.box(TW + 0.9, 0.06, TD + 0.7, M.brass, 0, 0.5, 0, { r: 0.02 });
  // frame: black iron posts + rims
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.07, TH + 0.1, 0.07, M.iron, sx * (TW / 2 + 0.03), Y0 + TH / 2, sz * (TD / 2 + 0.03), { r: 0.01 });
  for (const y of [Y0, Y0 + TH]) for (const sz of [-1, 1]) k.box(TW + 0.12, 0.07, 0.07, M.iron, 0, y, sz * (TD / 2 + 0.03), { r: 0.01 });
  for (const y of [Y0, Y0 + TH]) for (const sx of [-1, 1]) k.box(0.07, 0.07, TD + 0.12, M.iron, sx * (TW / 2 + 0.03), y, 0, { r: 0.01 });
  // sea bed: sand with rocks and weed
  { const g = new T.BoxGeometry(TW, BED, TD, 40, 4, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, BED / 2 + 0.06 * Math.sin(p.getX(i) * 3) + 0.04 * Math.sin(p.getZ(i) * 7 + p.getX(i))); g.computeVertexNormals();
    k.mesh(g, M.sand, 0, Y0 + BED / 2, 0, { ink: 'box', uv: 0.6 });
    const r = K.rng(3); for (let i = 0; i < 6; i++) { const rk = NAT.rock(T, { seed: 10 + i, size: [0.18 + r() * 0.2, 0.12 + r() * 0.15, 0.15 + r() * 0.15] }); rk.position.set(-TW / 2 + 0.3 + r() * (TW - 0.6), Y0 + BED - 0.05, -0.3 + r() * 0.4); root.add(rk); }
    for (let i = 0; i < 9; i++) { const x = -TW / 2 + 0.3 + r() * (TW - 0.6), z = -0.35 + r() * 0.3, h = 0.4 + r() * 0.7, pts = []; for (let j = 0; j <= 6; j++) pts.push([x + 0.06 * Math.sin(j * 1.3 + i), Y0 + BED + j / 6 * h, z]); k.tube(pts, 0.022, new T.MeshStandardMaterial({ color: i % 2 ? '#3a9a5a' : '#5ab04a', roughness: 0.6 }), { segs: 12, radial: 5 }); } }
  // water bodies: salt (deep blue, gradient) fills to the surface; the fresh layer is a separate slab over the top
  const SURF = Y0 + TH - 0.25, FT = 0.75;   // surface height, fresh layer thickness
  const saltSide = waterSide(T, '#3fa0f0', '#1a3a98', 11), freshSide = waterSide(T, '#c88a34', '#8a5a1a', 13), saltTop = waterTop(T, '#2f8fe0', 3), freshTop = waterTop(T, '#b87a2c', 5);
  const glassy = (t, o2 = {}) => new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: 0.2, transparent: true, opacity: 0.93, depthWrite: true, ...o2 });
  const salt = k.box(TW - 0.02, SURF - Y0 - BED, TD - 0.02, glassy(saltSide, { opacity: 0.8 }), 0, (SURF + Y0 + BED) / 2, 0, { r: 0, cast: false }); salt.userData.inkClass = 'hidden'; salt.userData.keep = true;
  const saltT = k.mesh(new T.PlaneGeometry(TW - 0.02, TD - 0.02).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: saltTop.map, normalMap: saltTop.normalMap, roughness: 0.15 }), 0, SURF, 0, { ink: 'none', cast: false, keep: true });
  // fresh layer: a slab whose vertices are rebuilt each frame: top flat at the surface, bottom a crisp wavy boundary
  // over the salt, the leading edge a tapered tongue (a gravity current); a bright line traces the boundary on the glass
  const fg = new T.Group(); root.add(fg); fg.userData.keep = true; const FN = 64;
  const fGeo = new T.BoxGeometry(1, 1, TD + 0.012, FN, 1, 1); fGeo.translate(0.5, -0.5, 0); const fBase = fGeo.attributes.position.array.slice();
  const fBody = new T.Mesh(fGeo, new T.MeshStandardMaterial({ map: freshSide.map, normalMap: freshSide.normalMap, roughness: 0.3, emissive: '#3a1e06', emissiveIntensity: 0.15 })); fBody.frustumCulled = false; fg.add(fBody);
  const tGeo = new T.PlaneGeometry(1, TD + 0.012, FN, 1).rotateX(-Math.PI / 2); tGeo.translate(0.5, 0.003, 0); const tBase = tGeo.attributes.position.array.slice();
  const fTop = new T.Mesh(tGeo, new T.MeshStandardMaterial({ map: freshTop.map, normalMap: freshTop.normalMap, roughness: 0.18 })); fTop.frustumCulled = false; fg.add(fTop);
  const lineG = new T.BufferGeometry(); lineG.setAttribute('position', new T.BufferAttribute(new Float32Array((FN + 1) * 2 * 3), 3)); { const idx = []; for (let i = 0; i < FN; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); lineG.setIndex(idx); }
  const bLine = new T.Mesh(lineG, new T.MeshBasicMaterial({ color: '#ffe6a8', transparent: true, opacity: 0.9, depthWrite: false, fog: false, side: T.DoubleSide })); bLine.frustumCulled = false; bLine.renderOrder = 3; hidden(bLine); fg.add(bLine); skip.push(bLine);
  const NOSE = 0.55;   // length of the tapered tongue
  const thick = (x, run, t) => { const d = run - x; return d >= NOSE ? 1 : Math.sqrt(Math.max(0, d / NOSE)) * (0.35 + 0.65 * (d / NOSE)); };
  const wave = (x, t) => 0.045 * Math.sin(x * 7.0 - t * 2.4) + 0.025 * Math.sin(x * 13.0 + t * 1.7);
  const shapeFresh = (run, t) => { const p = fGeo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = fBase[i * 3], y = fBase[i * 3 + 1], z = fBase[i * 3 + 2], x = u * run, th = thick(x, run, t);
      p.setXYZ(i, x, y > -0.5 ? 0 : -(FT + wave(x, t)) * th, z); }
    p.needsUpdate = true; fGeo.computeVertexNormals(); fGeo.computeBoundingSphere();
    const q = tGeo.attributes.position; for (let i = 0; i < q.count; i++) q.setX(i, tBase[i * 3] * run); q.needsUpdate = true; tGeo.computeBoundingSphere();
    const L = lineG.attributes.position, zf = TD / 2 + 0.014; for (let i = 0; i <= FN; i++) { const x = i / FN * run, yb = -(FT + wave(x, t)) * thick(x, run, t); L.setXYZ(i * 2, x, yb + 0.018, zf); L.setXYZ(i * 2 + 1, x, yb - 0.018, zf); } L.needsUpdate = true; lineG.computeBoundingSphere(); };
  [fBody, fTop].forEach(q => { q.userData.inkClass = 'world'; q.castShadow = false; });
  // glass: front + back + ends (very light) with a highlight streak
  const glassM = new T.MeshStandardMaterial({ color: '#dff4ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.12, depthWrite: false });
  for (const sz of [-1, 1]) { const gl = k.mesh(new T.PlaneGeometry(TW, TH), glassM, 0, Y0 + TH / 2, sz * TD / 2, { ink: 'none', cast: false, keep: true }); gl.userData.inkClass = 'hidden'; gl.userData.noCheck = true; skip.push(gl); }
  // (no glass highlight streak: it drew over the labels)
  // the river bank on the left: a mud-and-jungle block above the tank's end with a wooden flume pouring in
  const BX = -TW / 2 - 0.9; { k.box(1.6, 2.1, TD + 0.5, M.mud, BX, SURF - 0.15, 0, { r: 0.06, uv: 0.7 }); k.box(1.6, 0.18, TD + 0.5, new T.MeshStandardMaterial({ color: '#4a9a3a', roughness: 0.9 }), BX, SURF + 0.96, 0, { r: 0.05 });
    const r = K.rng(8), L = []; for (let i = 0; i < 6; i++) bush(T, r, BX + (r() - 0.5) * 1.2, SURF + 0.7, (r() - 0.5) * 1.0, 0.18 + r() * 0.2, L); for (const q of L) q.translate(0, 0.3, 0); mergeTo(T, k, L, M.canopy);
    const pm = NAT.palm(T, { seed: 3, height: 2.4, lean: 0.25 }); pm.position.set(BX - 0.3, SURF + 1.0, -0.2); pm.scale.setScalar(0.32); root.add(pm);
    k.box(0.9, 0.08, 0.36, M.wood, BX + 0.9, SURF + 0.82, 0, { r: 0.01, rot: [0, 0, -0.35] }); }
  const fall = pourStream(T, { seed: 7 }); root.add(fall);
  // salt crystals (white cubes drifting) and fish in the salt water
  const crystals = []; { const r = K.rng(21), cm = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2, emissive: '#bfe8ff', emissiveIntensity: 0.4 }); for (let i = 0; i < 26; i++) { const c = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 0.06), cm); c.userData.keep = true; c.userData.noCheck = true; c.userData.inkClass = 'occluder'; root.add(c); crystals.push({ c, x: -TW / 2 + 0.2 + r() * (TW - 0.4), y: r(), z: -0.3 + r() * 0.6, ph: r() * 6 }); } }
  const fish = []; { const cols = ['#ffb43a', '#ff6a5a', '#ffe04a']; for (let i = 0; i < 4; i++) { const f = new T.Group(); const b = new T.Mesh(new T.SphereGeometry(0.1, 12, 8), new T.MeshStandardMaterial({ color: cols[i % 3], roughness: 0.4 })); b.scale.set(1.6, 0.9, 0.5); f.add(b);
    const tl = new T.Mesh(new T.ConeGeometry(0.08, 0.14, 4), b.material); tl.rotation.z = Math.PI / 2; tl.position.x = -0.2; f.add(tl); const e = new T.Mesh(new T.SphereGeometry(0.02, 6, 4), M.ink); e.position.set(0.1, 0.03, 0.045); f.add(e);
    f.traverse(q => { q.userData.keep = true; q.userData.noCheck = true; }); root.add(f); fish.push({ f, y: Y0 + BED + 0.35 + i * 0.3, ph: i * 1.7, sp: 0.25 + i * 0.05, d: i % 2 ? 1 : -1 }); } }
  // the tiny lifeboat that rides on the fresh layer
  const boat = PR.rowboat(T, { paint: '#e8402e', band: '#f6efe0' }); boat.scale.setScalar(0.16); boat.traverse(q => { q.userData.keep = true; }); root.add(boat);
  // labels on the front glass: FRESH (on the brown layer), SALT (deep), LIGHTER arrows
  const LFr = labelSprite(T, 'FRESH', { h: 0.28, fill: '#ffd98a', stroke: '#5a2a08', depthTest: false }), LSa = labelSprite(T, 'SALT', { h: 0.4, fill: '#ffffff', stroke: '#0a2a6a', depthTest: false }), LLi = labelSprite(T, 'LIGHTER', { h: 0.34, fill: '#ffffff', depthTest: false }), LTh = labelSprite(T, 'THIN LAYER', { h: 0.24, fill: '#ffd23a', depthTest: false });
  for (const l of [LFr, LSa, LLi, LTh]) { root.add(l); skip.push(l); }
  const arrowT = canvasTex(T, 128, 192, (x) => { x.lineJoin = 'round'; x.beginPath(); x.moveTo(64, 10); x.lineTo(120, 80); x.lineTo(86, 80); x.lineTo(86, 182); x.lineTo(42, 182); x.lineTo(42, 80); x.lineTo(8, 80); x.closePath(); x.fillStyle = '#ffffff'; x.fill(); x.strokeStyle = INKC; x.lineWidth = 12; x.stroke(); });
  const arrows = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: arrowT, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.scale.set(0.3, 0.45, 1); hidden(s); root.add(s); skip.push(s); return s; });
  // bracket showing the layer's thickness
  const brk = new T.Group(); { const bm = new T.MeshBasicMaterial({ color: '#ffd23a', fog: false }); for (const [w, h, y] of [[0.05, FT, 0], [0.16, 0.04, FT / 2], [0.16, 0.04, -FT / 2]]) { const b = new T.Mesh(new T.PlaneGeometry(w, h), bm); b.position.set(w > 0.1 ? 0.06 : 0, y, 0); brk.add(b); } hidden(brk); brk.renderOrder = 7; root.add(brk); skip.push(brk); }
  const X0 = -TW / 2 + 0.01;
  const update = (t, oo = {}) => { const kk = clamp(oo.k ?? 1), pour = clamp(oo.pour ?? 0), ar = clamp(oo.arrows ?? 0), th = clamp(oo.thin ?? 0), lab = oo.labels ?? 1;
    const run = Math.max(0.02, kk * (TW - 0.03)); fg.position.set(X0, SURF + 0.004 + 0.01 * Math.sin(t * 2), 0); shapeFresh(run, t); fg.visible = kk > 0.001;
    salt.scale.y = 1; saltT.position.y = SURF; [saltTop.map, freshTop.map].forEach(m => m.offset.set(t * 0.03, t * 0.02));
    fall.userData.update(t, V(X0 + 0.26, SURF + 0.7, 0.05), V(X0 + 0.32, SURF + 0.01, 0.05), { k: pour, r0: 0.13, r1: 0.18, ripR: 0.42, speed: 2.2 });
    crystals.forEach(c => { const y = Y0 + BED + 0.1 + ((c.y + t * 0.05) % 1) * (SURF - FT - Y0 - BED - 0.2); c.c.position.set(c.x + 0.04 * Math.sin(t + c.ph), y, c.z); c.c.rotation.set(t + c.ph, t * 0.7, 0); });
    fish.forEach(q => { const u = ((t * q.sp + q.ph) % 2), xx = q.d * (-TW / 2 + 0.4 + (u < 1 ? u : 2 - u) * (TW - 0.8)); q.f.position.set(xx, q.y + 0.05 * Math.sin(t * 3 + q.ph), -0.15 + 0.1 * Math.sin(q.ph)); q.f.rotation.y = (u < 1) === (q.d > 0) ? 0 : Math.PI; });
    const bx = X0 + Math.max(0.35, run - 0.25); boat.position.set(bx, SURF + 0.02 + 0.015 * Math.sin(t * 3), 0.0); boat.rotation.set(0.04 * Math.sin(t * 2.3), Math.PI * 0.08, 0.05 * Math.sin(t * 2.7)); boat.visible = kk > 0.05;
    const fz = TD / 2 + 0.06; LFr.position.set(X0 + Math.max(0.55, Math.min(run - 0.9, 1.9)), SURF - FT * 0.5, fz); LFr.visible = kk > 0.15 && lab; LFr.scale.copy(LFr.userData.base).multiplyScalar(sstep(0.15, 0.3, kk));
    LSa.position.set(0.35, SURF - FT - 0.3, fz); LSa.visible = !!lab;
    arrows.forEach((a, i) => { a.visible = ar > 0.01 && kk > 0.1; const xx = X0 + run * (0.25 + i * 0.25); a.position.set(xx, SURF + 0.35 + 0.08 * ((t * 1.5 + i * 0.33) % 1), fz - 0.2); a.material.opacity = ar; });
    LLi.visible = ar > 0.01 && kk > 0.1; LLi.position.set(Math.max(X0 + run * 0.5, -0.5), SURF + 1.0, fz - 0.2); LLi.scale.copy(LLi.userData.base).multiplyScalar(sstep(0, 0.5, ar));
    brk.visible = th > 0.01; brk.position.set(X0 + Math.max(0.3, run - NOSE - 0.2), SURF - FT / 2, fz + 0.02); brk.scale.setScalar(sstep(0, 0.4, th)); LTh.visible = th > 0.01; LTh.position.set(X0 + run - 0.55, SURF + 0.42, fz); LTh.scale.copy(LTh.userData.base).multiplyScalar(sstep(0, 0.4, th)); };
  update(0, {});
  root.userData = { kind: 'layerTank', skipTone: skip, fog: ['#4aa8d8', 200, 400], update, noClouds: true, boat, size: { TW, TH, TD, SURF, FT },
    marks: { centre: V(0, Y0 + TH / 2, 0), surface: V(0, SURF, 0), left: V(X0, SURF, 0), front: V(TW / 2 - 0.4, SURF, 0) },
    cams: { wide: { p: V(-0.2, 3.4, 13.5), l: V(-0.4, 2.0, 0) }, layer: { p: V(1.0, 3.4, 6.0), l: V(0.2, SURF - 0.1, 0) } } };
  return root; }

// ---------------------------------------------------------------- GLASS MUG + CAFE ------------------------------------
export function glassMug(T, o = {}) { const g = new T.Group(), R = 0.052, H = 0.13, M = mats(T);
  const glass = new T.MeshStandardMaterial({ color: '#eaf6ff', roughness: 0.05, metalness: 0.05, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide });
  const wall = new T.Mesh(new T.LatheGeometry([[R * 0.9, 0], [R, 0.004], [R, H], [R * 1.04, H + 0.004]].map(([a, b]) => new T.Vector2(a, b)), 36), glass); wall.userData.inkClass = 'hidden'; wall.renderOrder = 4; g.add(wall);
  const rim = new T.Mesh(new T.TorusGeometry(R * 1.02, 0.0025, 6, 40), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.1, transparent: true, opacity: 0.7 })); rim.rotation.x = Math.PI / 2; rim.position.y = H + 0.003; g.add(rim);
  const base = new T.Mesh(new T.CylinderGeometry(R * 0.95, R, 0.012, 32), glass.clone()); base.material.opacity = 0.45; base.position.y = 0.006; g.add(base);
  const handle = new T.Mesh(new T.TorusGeometry(0.035, 0.008, 8, 20, Math.PI * 1.1), glass.clone()); handle.material.opacity = 0.4; handle.rotation.z = -Math.PI * 0.55; handle.position.set(R + 0.012, H * 0.55, 0); g.add(handle);
  // liquid: coffee column + cream layer + a swirl disc on top
  const IR = R - 0.004, coffeeM = new T.MeshStandardMaterial({ color: '#4a220c', roughness: 0.25, emissive: '#2a1004', emissiveIntensity: 0.6 }), creamM = new T.MeshStandardMaterial({ color: '#fbf2e2', roughness: 0.4 });
  const coffee = new T.Mesh(new T.CylinderGeometry(IR, IR, 1, 32), coffeeM); g.add(coffee);
  const cream = new T.Mesh(new T.CylinderGeometry(IR, IR, 1, 32), creamM); g.add(cream);
  // the cream's lumpy underside (billows hanging into the coffee)
  const billows = []; { const r = K.rng(4); for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.SphereGeometry(0.014 + r() * 0.01, 10, 8), creamM); const a = r() * TAU, d = r() * IR * 0.7; b.userData.p = [Math.cos(a) * d, Math.sin(a) * d, r()]; g.add(b); billows.push(b); } }
  const swT = canvasTex(T, 256, 256, (x) => { x.fillStyle = '#b07a4a'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); for (let i = 0; i < 3; i++) { x.strokeStyle = i % 2 ? '#f6e8d4' : '#5a3018'; x.lineWidth = 14 - i * 3; x.beginPath(); for (let a = 0; a < 14; a += 0.05) { const rr = 6 + a * 8.5; x.lineTo(Math.cos(a + i * 2.1) * rr, Math.sin(a + i * 2.1) * rr); } x.stroke(); } });
  const swirl = new T.Mesh(new T.CircleGeometry(IR, 32).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: swT, roughness: 0.3, transparent: true })); g.add(swirl);
  const sideMix = new T.MeshStandardMaterial({ color: '#c08452', roughness: 0.3, emissive: '#3a1a08', emissiveIntensity: 0.4 });
  // pour stream (white) from above; spoon
  const stream = new T.Mesh(new T.CylinderGeometry(0.0045, 0.006, 1, 8), creamM); g.add(stream);
  const spoon = new T.Group(); { const sm = M.chrome; const st = new T.Mesh(new T.CylinderGeometry(0.003, 0.004, 0.2, 8), sm); st.position.y = 0.1; spoon.add(st); const bw = new T.Mesh(new T.SphereGeometry(0.012, 10, 6), sm); bw.scale.set(1, 0.4, 1.6); spoon.add(bw); } g.add(spoon);
  g.traverse(q => { if (q.isMesh) { q.castShadow = false; q.userData.noCheck = true; } });
  const set = (s = {}) => { const cr = clamp(s.cream ?? 0), mix = clamp(s.mix ?? 0), lvl = H * 0.86, cTh = cr * 0.03;
    coffee.scale.y = lvl - cTh * (1 - mix); coffee.position.y = 0.012 + coffee.scale.y / 2 - 0.006; coffee.material = mix > 0.5 ? sideMix : coffeeM;
    cream.visible = cr > 0.01 && mix < 0.6; cream.scale.y = Math.max(0.001, cTh * (1 - mix)); cream.position.y = 0.006 + lvl - cream.scale.y / 2;
    billows.forEach(b => { const [x, z, q] = b.userData.p; b.visible = cream.visible && cr > 0.3; b.position.set(x, 0.006 + lvl - cTh - 0.004 - q * 0.012 * cr - mix * 0.03, z); b.scale.setScalar(0.6 + q * 0.6); });
    swirl.position.y = 0.006 + lvl + 0.0008; swirl.visible = mix > 0.02; swirl.material.opacity = sstep(0, 0.4, mix); swirl.rotation.y = -(s.stir ?? 0) * TAU * 0.6;
    stream.visible = (s.pour ?? 0) > 0.01; stream.scale.set(s.pour ?? 0, 0.12, s.pour ?? 0); stream.position.set(-0.012, lvl + 0.06, 0.0);
    spoon.visible = (s.spoon ?? 0) > 0.01; const a = (s.stir ?? 0) * TAU; spoon.position.set(Math.cos(a) * IR * 0.5, lvl - 0.05 + (1 - (s.spoon ?? 0)) * 0.1, Math.sin(a) * IR * 0.5); spoon.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); };
  set({}); g.userData.set = set; g.userData.H = H; g.userData.R = R; g.scale.setScalar(o.scale ?? 1); return g; }

function azulejoTex(T) { return cache(T, 'azulejo', () => K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#f6f2e8'; x.fillRect(0, 0, w, h); const n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.save(); x.translate(i * s + s / 2, j * s + s / 2); x.strokeStyle = '#2a5ab8'; x.fillStyle = '#2a5ab8'; x.lineWidth = 6;
    x.beginPath(); x.arc(0, 0, s * 0.18, 0, TAU); x.fill(); for (let q = 0; q < 4; q++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, s * 0.22); x.quadraticCurveTo(s * 0.2, s * 0.3, s * 0.12, s * 0.48); x.stroke(); x.beginPath(); x.arc(s * 0.5, s * 0.5, s * 0.16, Math.PI, Math.PI * 1.5); x.stroke(); }
    x.fillStyle = '#f2c43a'; x.beginPath(); x.arc(0, 0, s * 0.07, 0, TAU); x.fill(); x.restore(); hx.fillStyle = '#606060'; hx.fillRect(i * s, j * s, 4, s); hx.fillRect(i * s, j * s, s, 4); } }, { strength: 1.5 })); }
export function cafe(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'cafe'; const k = makeKit(T, root), skip = [], lamps = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const sunDir = (o.sunDir || new T.Vector3(-0.6, 0.55, 0.55)).clone().normalize();
  const light = { tone: { lit: [1.6, 1.5, 1.34], shade: [0.5, 0.42, 0.46], lift: [0.02, 0.014, 0.014], term: 0.16, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.96, 0.9],
    env: { hemi: ['#fff0dc', '#8a6450', 1.0], sun: ['#ffe8c8', 2.4], fill: 0.3, lamps: 1, envI: 0.25, fog: ['#e8c8a0', 40, 200] } };
  const W = 7, D = 5, H = 3.4, NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
  const tile = azulejoTex(T), tileM = new T.MeshStandardMaterial({ map: tile.map, normalMap: tile.normalMap, normalScale: NS, roughness: 0.3 });
  const plas = plasterTex(T, '#f2b85a', 41), wallM = new T.MeshStandardMaterial({ map: plas.map, normalMap: plas.normalMap, normalScale: NS, roughness: 0.85 });
  const floorT = K.paint(T, 512, 512, (x, hx, w, h) => { const n = 6, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#f2ece0' : '#2a2a34'; x.fillRect(i * s, j * s, s, s); hx.fillStyle = '#5a5a5a'; hx.fillRect(i * s, j * s, 3, s); hx.fillRect(i * s, j * s, s, 3); } }, { strength: 1 });
  const floorM = new T.MeshStandardMaterial({ map: floorT.map, normalMap: floorT.normalMap, normalScale: NS, roughness: 0.35 });
  // shell: floor, back wall (tiles to 1.6 m, plaster above), side walls
  k.box(W, 0.1, D, floorM, 0, -0.05, 0, { r: 0, uv: 1.2, cls: 'silhouette' });
  k.box(W, 1.7, 0.12, tileM, 0, 0.85, -D / 2, { r: 0, uv: 0.6, cls: 'silhouette' }); k.box(W, H - 1.7, 0.12, wallM, 0, 1.7 + (H - 1.7) / 2, -D / 2, { r: 0, uv: 2, cls: 'silhouette' }); k.box(W, 0.06, 0.18, M.woodD, 0, 1.72, -D / 2 + 0.06, { r: 0.01 });
  for (const sd of [-1, 1]) k.box(0.12, H, D, wallM, sd * W / 2, H / 2, 0, { r: 0, uv: 2, cls: 'silhouette' });
  // a big window on the left wall with a sunny street view (painted card)
  { const view = canvasTex(T, 512, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5aa0e8'); g.addColorStop(0.6, '#bfe0f8'); g.addColorStop(1, '#f2e0b8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const cols = ['#f2c84a', '#e86a4a', '#4ab0a0', '#f29ac0', '#7ac0f0']; for (let i = 0; i < 6; i++) { x.fillStyle = cols[i % 5]; x.fillRect(i * 90 - 10, 200 + (i % 3) * 30, 92, 400); x.fillStyle = 'rgba(255,255,255,.7)'; for (let j = 0; j < 3; j++) x.fillRect(i * 90 + 15, 250 + (i % 3) * 30 + j * 70, 22, 34); }
      x.fillStyle = '#3f8a3a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(60 + i * 110, 210, 50, 0, TAU); x.fill(); } x.fillStyle = '#d8c8a8'; x.fillRect(0, 440, w, 72); });
    const vm = k.mesh(new T.PlaneGeometry(2.4, 1.9), new T.MeshBasicMaterial({ map: view, fog: false }), -W / 2 + 0.07, 1.65, -0.4, { ink: 'none', cast: false }); vm.rotation.y = Math.PI / 2; vm.userData.inkClass = 'hidden'; skip.push(vm);
    for (const [h, d, y, z] of [[2.0, 0.1, 1.65, -1.65], [2.0, 0.1, 1.65, 0.85], [0.1, 2.6, 2.65, -0.4], [0.1, 2.6, 0.65, -0.4], [1.9, 0.08, 1.65, -0.4], [0.08, 2.5, 1.65, -0.4]]) k.box(0.12, h, d, M.white, -W / 2 + 0.1, y, z, { r: 0.01 });
    vm.userData.keep = true;
    for (const sd of [-1, 1]) { const cu = k.box(0.08, 2.2, 0.5, new T.MeshStandardMaterial({ color: '#d8322a', roughness: 0.9 }), -W / 2 + 0.18, 1.6, -0.4 + sd * 1.45, { r: 0.03 }); cu.userData.inkClass = 'silhouette'; } }
  // counter (front at z = 0.55), wooden top, tiled front
  const CZ = 0.25, CH = 1.02;
  k.box(4.6, CH - 0.06, 0.7, tileM, 0.6, (CH - 0.06) / 2, CZ, { r: 0.01, uv: 0.5 }); k.box(4.8, 0.07, 0.86, M.wood, 0.6, CH - 0.035, CZ + 0.04, { r: 0.015, uv: 0.8, keep: true }); k.box(4.7, 0.08, 0.06, M.brass, 0.6, 0.06, CZ + 0.36, { r: 0.01 });
  // espresso machine (red with chrome) on the counter, right
  { const g = k.group(2.2, CH, CZ - 0.12); const red = new T.MeshStandardMaterial({ color: '#d8322a', roughness: 0.3, metalness: 0.2 }); k.box(0.9, 0.55, 0.5, red, 0, 0.28, 0, { p: g, r: 0.05 }); k.box(0.92, 0.06, 0.52, M.chrome, 0, 0.58, 0, { p: g, r: 0.02 }); k.box(0.92, 0.05, 0.52, M.chrome, 0, 0.02, 0, { p: g, r: 0.02 });
    for (const sx of [-0.22, 0.22]) { k.cyl(0.05, 0.05, 0.08, M.chrome, sx, 0.22, 0.28, { p: g, seg: 12 }); k.box(0.03, 0.03, 0.14, M.iron, sx, 0.2, 0.36, { p: g, r: 0.01 }); }
    k.cyl(0.07, 0.07, 0.02, M.chrome, 0, 0.42, 0.26, { p: g, seg: 20, rot: [Math.PI / 2, 0, 0] }); k.box(0.7, 0.02, 0.2, M.chrome, 0, 0.6, 0.0, { p: g });
    for (let i = 0; i < 5; i++) k.cyl(0.045, 0.04, 0.09, M.white, -0.3 + i * 0.15, 0.66, -0.05, { p: g, seg: 12 }); }
  // jars and a grinder on the counter left; a cake stand
  { const r = K.rng(9); for (let i = 0; i < 4; i++) { const gm = new T.MeshStandardMaterial({ color: '#f2fbff', roughness: 0.1, transparent: true, opacity: 0.4 }); const x = -1.3 + i * 0.22; k.cyl(0.08, 0.08, 0.22, gm, x, CH + 0.11, CZ - 0.18, { seg: 16, cast: false }); k.cyl(0.07, 0.07, 0.15, new T.MeshStandardMaterial({ color: ['#5a2a10', '#e8c070', '#c84a2a', '#7a4a20'][i], roughness: 0.8 }), x, CH + 0.08, CZ - 0.18, { seg: 16 }); k.cyl(0.085, 0.085, 0.03, M.wood, x, CH + 0.235, CZ - 0.18, { seg: 16 }); }
    k.cyl(0.25, 0.08, 0.04, M.white, 0.85, CH + 0.18, CZ - 0.1, { seg: 24 }); k.cyl(0.03, 0.05, 0.16, M.white, 0.85, CH + 0.08, CZ - 0.1, { seg: 12 }); k.cyl(0.18, 0.18, 0.12, new T.MeshStandardMaterial({ color: '#f2d06a', roughness: 0.7 }), 0.85, CH + 0.26, CZ - 0.1, { seg: 20 }); k.cyl(0.185, 0.185, 0.03, new T.MeshStandardMaterial({ color: '#7a3a1a', roughness: 0.5 }), 0.85, CH + 0.33, CZ - 0.1, { seg: 20 }); }
  // back shelves with cups, tins and a chalkboard menu
  { const sz = -D / 2 + 0.25; for (const y of [1.95, 2.45]) { k.box(3.4, 0.05, 0.3, M.wood, 0.8, y, sz, { r: 0.01, keep: true }); const r = K.rng(y * 10); for (let i = 0; i < 9; i++) { const x = -0.7 + i * 0.36, c = ['#2a6ab8', '#f2c43a', '#e8402e', '#3a9a5a', '#f6f3ec'][Math.floor(r() * 5)];
      if (i % 3 === 0) k.cyl(0.08, 0.08, 0.2, new T.MeshStandardMaterial({ color: c, roughness: 0.5 }), x, y + 0.125, sz, { seg: 14 }); else { k.cyl(0.055, 0.045, 0.09, M.white, x, y + 0.07, sz, { seg: 14 }); k.cyl(0.07, 0.07, 0.012, M.white, x, y + 0.03, sz, { seg: 14 }); } } }
    const menu = canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#2a2e2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a87a4a'; x.lineWidth = 20; x.strokeRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '800 56px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('CAFE', w / 2, 80); x.font = '600 36px Poppins, sans-serif'; x.textAlign = 'left';
      [['Cafezinho', '3'], ['Com leite', '5'], ['Pao de queijo', '4']].forEach(([a, b], i) => { x.fillStyle = '#f2e8d0'; x.fillText(a, 40, 160 + i * 70); x.textAlign = 'right'; x.fillText(b, w - 40, 160 + i * 70); x.textAlign = 'left'; }); });
    const mm = k.mesh(new T.PlaneGeometry(1.3, 0.98), new T.MeshStandardMaterial({ map: menu, roughness: 0.9 }), -1.9, 2.4, -D / 2 + 0.07, { ink: 'box', cast: false }); }
  // pendant lamps and plants
  for (const x of [-1.0, 0.6, 2.2]) { k.cyl(0.006, 0.006, 0.8, M.iron, x, H - 0.4, 0.15, { seg: 6 }); const sh2 = k.lathe([[0.02, 0], [0.22, -0.18], [0.24, -0.2], [0.02, -0.02]], new T.MeshStandardMaterial({ color: '#2a8a6a', roughness: 0.4, side: T.DoubleSide }), x, H - 0.8, 0.15, { seg: 24 });
    const bulb = k.sph(0.05, new T.MeshBasicMaterial({ color: '#fff4d0', toneMapped: false }), x, H - 0.97, 0.15, { cast: false }); bulb.userData.inkClass = 'hidden'; bulb.userData.keep = true; skip.push(bulb);
    const L = new T.PointLight('#ffd8a0', 2.5, 5, 1.6); L.position.set(x, H - 1.05, 0.15); L.userData.k = 2.5; root.add(L); lamps.push(L); }
  { const r = K.rng(12), L = []; for (const [x, z] of [[-3.0, -2.0], [3.0, -2.0]]) { k.cyl(0.22, 0.17, 0.4, new T.MeshStandardMaterial({ color: '#c86a3c', roughness: 0.7 }), x, 0.2, z, { seg: 16 }); for (let i = 0; i < 6; i++) bush(T, r, x + (r() - 0.5) * 0.4, 0.35 + r() * 0.5, z + (r() - 0.5) * 0.3, 0.2 + r() * 0.12, L); } mergeTo(T, k, L, M.canopy); }
  // the glass mug on the counter, the cream jug beside it
  const MUG = V(-0.2, CH, CZ - 0.05), mug = glassMug(T, {}); mug.position.copy(MUG); mug.scale.setScalar(2.0); root.add(mug); mug.traverse(q => { q.userData.keep = true; });
  const jug = new T.Group(); { const jm = new T.MeshStandardMaterial({ color: '#f6f3ec', roughness: 0.35 }); const b = new T.Mesh(new T.LatheGeometry([[0, 0], [0.04, 0], [0.045, 0.03], [0.038, 0.08], [0.042, 0.1]].map(([a, b2]) => new T.Vector2(a, b2)), 20), jm); jug.add(b);
    const sp = new T.Mesh(new T.ConeGeometry(0.018, 0.04, 8), jm); sp.rotation.z = -Math.PI / 2 - 0.4; sp.position.set(0.045, 0.095, 0); jug.add(sp); const hd = new T.Mesh(new T.TorusGeometry(0.025, 0.006, 6, 12, Math.PI), jm); hd.rotation.z = Math.PI / 2; hd.position.set(-0.045, 0.06, 0); jug.add(hd);
    jug.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } }); jug.scale.setScalar(1.6); jug.userData.spout = new T.Vector3(0.07, 0.1, 0); } root.add(jug); jug.position.copy(MUG).add(V(0.3, 0, -0.05)); jug.traverse(q => { q.userData.keep = true; });
  root.updateMatrixWorld(true); mergeStatic(T, root);
  root.userData = { kind: 'cafe', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update: () => {}, mug, jug, size: { W, D, H, CH, CZ },
    marks: { barista: V(-0.08, 0, -0.5), mug: MUG.clone(), jug: jug.position.clone(), window: V(-W / 2, 1.6, -0.4) },
    cams: { wide: { p: V(0.6, 1.6, 4.2), l: V(0.2, 1.3, 0) }, mug: { p: MUG.clone().add(V(0.05, 0.12, 0.6)), l: MUG.clone().add(V(0, 0.11, 0)) } } };
  return root; }

// ---------------------------------------------------------------- CARAVEL (1500) --------------------------------------
function crossSail(T, seed) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), base = '#f2e8d0'; x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 80, [sh(base, 0.84), sh(base, 1.05)], 0.05, 0.12, 20, 80);
  for (let i = 1; i < 6; i++) { const u = i * w / 6; x.fillStyle = 'rgba(120,100,70,.3)'; x.fillRect(u - 2, 0, 4, h); hx.fillStyle = '#a0a0a0'; hx.fillRect(u - 3, 0, 6, h); }
  // the red cross (cross pattee style), a little ragged
  x.fillStyle = '#c8202a'; const c = w / 2, a = 70, b = 190; x.beginPath(); x.moveTo(c - a * 0.6, c - a * 0.6); x.lineTo(c - a * 0.9, c - b); x.lineTo(c + a * 0.9, c - b); x.lineTo(c + a * 0.6, c - a * 0.6); x.lineTo(c + b, c - a * 0.9); x.lineTo(c + b, c + a * 0.9); x.lineTo(c + a * 0.6, c + a * 0.6); x.lineTo(c + a * 0.9, c + b); x.lineTo(c - a * 0.9, c + b); x.lineTo(c - a * 0.6, c + a * 0.6); x.lineTo(c - b, c + a * 0.9); x.lineTo(c - b, c - a * 0.9); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(120,95,60,.6)'; x.lineWidth = 12; x.strokeRect(0, 0, w, h); }, { strength: 1.4 }); }
export function caravel(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'caravel'; const k = makeKit(T, g), V = (x, y, z) => new T.Vector3(x, y, z);
  const Ls = 17, B = 3.4, DECK = 1.5, TOPB = DECK + 0.72;
  const bulw = K.planks(T, { base: '#9a5a32', n: 8, seed: 7, joists: 3 });
  const HULL = galleyHull(T, { Ls, B, deck: DECK, keel: -1.7, band: '#7a2a1e', wale: '#e8c04a', wood: '#8a5a32', ports: [], nPorts: 0, inside: bulw, seed: o.seed ?? 11 }); g.add(HULL);
  const hw = HULL.userData.hw, sheer = HULL.userData.sheer, NX = 64;
  const deckT = K.planks(T, { base: '#c8a070', n: 10, seed: 13, joists: 2 }), deckM = new T.MeshStandardMaterial({ map: deckT.map, normalMap: deckT.normalMap, roughness: 0.8 });
  { const s = new T.Shape(); for (let i = 0; i <= NX; i++) { const x = -Ls / 2 + i / NX * Ls; s.lineTo(x, -(hw(x) - 0.12)); } for (let i = NX; i >= 0; i--) { const x = -Ls / 2 + i / NX * Ls; s.lineTo(x, hw(x) - 0.12); }
    const dg = new T.ShapeGeometry(s, 2).rotateX(-Math.PI / 2); const dp = dg.attributes.position, du = dg.attributes.uv; for (let i = 0; i < dp.count; i++) du.setXY(i, dp.getX(i) / 6, dp.getZ(i) / 1.4); k.mesh(dg, deckM, 0, DECK, 0, { ink: 'none', cast: false }); }
  { const rail = []; for (let i = 0; i <= NX; i++) { const x = -Ls / 2 + i / NX * Ls; rail.push(V(x, TOPB + sheer(x) + 0.02, hw(x) - 0.02)); } for (let i = NX; i >= 0; i--) { const x = -Ls / 2 + i / NX * Ls; rail.push(V(x, TOPB + sheer(x) + 0.02, -(hw(x) - 0.02))); }
    k.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rail, true), 260, 0.09, 8, true), M.woodD, 0, 0, 0, { ink: 'none' }); }
  // masts: fore (square), main (big square), mizzen (lateen)
  const mastM = new T.MeshStandardMaterial({ color: '#b8864e', roughness: 0.7 }), sailT = crossSail(T, 5), sailP = K.sailTex(T, { base: '#efe4cc', seed: 3 });
  const sailM = new T.MeshStandardMaterial({ map: sailT.map, normalMap: sailT.normalMap, side: T.DoubleSide, roughness: 0.85 }); sailM.userData.toneWarm = 0.8;
  const plainM = new T.MeshStandardMaterial({ map: sailP.map, normalMap: sailP.normalMap, side: T.DoubleSide, roughness: 0.85 }); plainM.userData.toneWarm = 0.8;
  const quad = (P, n = 16, bill = 0.9) => { const gq = new T.PlaneGeometry(1, 1, n, n), p = gq.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; const a = P[0].clone().lerp(P[1], u), b = P[3].clone().lerp(P[2], u), q = a.lerp(b, v); q.x += Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * bill; p.setXYZ(i, q.x, q.y, q.z); } gq.computeVertexNormals(); return gq; };
  const sails = [];
  const square = (mx, mh, yb, yt, wb, wt, mat) => { k.cyl(0.07, 0.07, wt + 0.3, mastM, mx, yt + 0.05, 0, { seg: 8, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.08, 0.08, wb + 0.3, mastM, mx, yb - 0.05, 0, { seg: 8, rot: [Math.PI / 2, 0, 0] });
    const s = k.mesh(quad([V(mx + 0.15, yb, -wb / 2), V(mx + 0.15, yb, wb / 2), V(mx + 0.15, yt, wt / 2), V(mx + 0.15, yt, -wt / 2)], 16, 1.0), mat, 0, 0, 0, { ink: 'none', cast: false }); s.userData.inkClass = 'silhouette'; sails.push(s); return s; };
  { const MX = 2.0, MH = 14; k.cyl(0.17, 0.22, MH, mastM, MX, DECK + MH / 2, 0, { seg: 14 }); k.cyl(0.55, 0.45, 0.6, M.woodD, MX, DECK + MH - 2.4, 0, { seg: 14 });   // fighting top
    square(MX, MH, DECK + 3.0, DECK + MH - 2.8, 7.4, 5.8, sailM); square(MX, MH, DECK + MH - 2.0, DECK + MH - 0.2, 3.6, 2.8, plainM); }
  { const FX = 6.2, FH = 10; k.cyl(0.13, 0.17, FH, mastM, FX, DECK + FH / 2, 0, { seg: 12 }); square(FX, FH, DECK + 3.2, DECK + FH - 0.6, 4.6, 3.8, sailM); }
  { const ZX = -4.8, ZH = 9; k.cyl(0.11, 0.14, ZH, mastM, ZX, DECK + 1.05 + ZH / 2, 0, { seg: 12 }); const yard = k.cyl(0.06, 0.06, 9, mastM, ZX - 0.6, DECK + 6.3, 0, { seg: 8 }); yard.rotation.z = -1.05;
    const geo = new T.BufferGeometry(); const P = [ZX + 3.2, DECK + 8.6, 0.05, ZX - 3.9, DECK + 2.4, 0.05, ZX + 0.1, DECK + 2.3, 0.05]; geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute([0.5, 1, 0, 0, 1, 0], 2)); geo.computeVertexNormals();
    const s = k.mesh(geo, plainM, 0, 0, 0, { ink: 'none', cast: false }); s.userData.inkClass = 'silhouette'; sails.push(s); }
  // bowsprit, forecastle deck, rigging lines
  { const bs = k.cyl(0.1, 0.07, 5, mastM, Ls / 2 + 1.4, TOPB + sheer(Ls / 2) + 0.4, 0, { seg: 10 }); bs.rotation.z = -Math.PI / 2 + 0.3; }
  const ropeM = new T.MeshStandardMaterial({ color: '#6a5036', roughness: 0.8 }); const line = (a, b, r = 0.022) => { const d = b.clone().sub(a), L2 = d.length(); const c = k.mesh(new T.CylinderGeometry(r, r, L2, 5), ropeM, 0, 0, 0, { ink: 'none' }); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return c; };
  for (const s of [-1, 1]) for (const [mx, top] of [[2.0, DECK + 11.6], [6.2, DECK + 9]]) for (const dx of [-1.2, -0.4, 0.4]) line(V(mx, top, s * 0.3), V(mx + dx, TOPB + 0.05, s * (hw(mx + dx) + 0.04)), 0.022);
  line(V(2.0, DECK + 14, 0), V(6.2, DECK + 10, 0)); line(V(6.2, DECK + 10, 0), V(Ls / 2 + 3.4, TOPB + 1.3, 0)); line(V(2.0, DECK + 14, 0), V(-4.8, DECK + 10, 0));
  // pennants: long red-and-yellow streamers at the mastheads, a flag at the stern (castile colours: red / yellow)
  const flags = []; const pen = (x, y, len, col) => { const pc = canvasTex(T, 512, 64, (c) => { c.fillStyle = col[0]; c.beginPath(); c.moveTo(0, 0); c.lineTo(512, 26); c.lineTo(512, 38); c.lineTo(0, 64); c.fill(); c.fillStyle = col[1]; c.fillRect(0, 22, 400, 20); });
    const m = new T.Mesh(new T.PlaneGeometry(len, len * 0.12, 20, 1), new T.MeshStandardMaterial({ map: pc, side: T.DoubleSide, alphaTest: 0.4, roughness: 0.9 })); m.geometry.translate(-len / 2, 0, 0); m.position.set(x, y, 0); m.castShadow = false; g.add(m); flags.push(m); m.userData.inkClass = 'silhouette'; return m; };
  pen(2.0, DECK + 14.2, 5, ['#c8202a', '#f2c43a']); pen(6.2, DECK + 10.2, 3.6, ['#f2c43a', '#c8202a']); pen(-4.8, DECK + 10.6, 3.2, ['#c8202a', '#f2c43a']);
  const fP = flags.map(f => f.geometry.attributes.position.array.slice());
  // deck furniture: barrels, coils, a hatch, a capstan
  k.prop('barrel', g, 0.4, DECK, 1.0, 0.3, { seed: 1 }); k.prop('barrel', g, 0.95, DECK, 1.15, 1.1, { seed: 2, scale: 0.9 }); k.prop('ropeCoil', g, 3.5, DECK, -1.0, 0); k.prop('grating', g, -1.0, DECK, 0, 0); k.prop('capstan', g, 4.0, DECK, -0.3, 0, { barLength: 0.5 }); k.prop('crate', g, 4.3, DECK, 0.9, 0.2, {});
  const update = (t) => { flags.forEach((f, i) => { const p = f.geometry.attributes.position, a = fP[i]; for (let j = 0; j < p.count; j++) { const x = a[j * 3]; p.setZ(j, Math.sin(x * 1.6 + t * 6 + i) * 0.12 * (-x / 3)); p.setY(j, a[j * 3 + 1] - x * 0.02); } p.needsUpdate = true; }); };
  g.userData = { kind: 'caravel', DECK, TOPB, Ls, B, hw, sheer, update, sails, flags,
    marks: { rail: V(0.6, DECK, hw(0.6) - 0.55), railOut: V(0.6, TOPB + sheer(0.6), hw(0.6) + 0.1), bow: V(Ls / 2 - 2.4, DECK, 0), aft: V(-3.8, DECK, 0) } };
  update(0); return g; }

// ---------------------------------------------------------------- hat, banner ---------------------------------------
// broad 1500 hat: flat black brim, low round crown with a gold band, a red plume sweeping back. Built flat-ish (z squashed)
// to sit on a sticky head: c.head.add(hat); hat.position.set(0, 0.215, 0.05).
export function plumedHat(T, o = {}) { const g = new T.Group(), S = (c, r = 0.6) => new T.MeshToonMaterial({ color: c });
  const black = new T.MeshStandardMaterial({ color: o.color || '#2a2230', roughness: 0.75 }), gold = new T.MeshStandardMaterial({ color: '#e8b84a', roughness: 0.35, metalness: 0.4 }), red = new T.MeshStandardMaterial({ color: o.plume || '#e8322a', roughness: 0.7 });
  const brim = new T.Mesh(new T.CylinderGeometry(0.44, 0.44, 0.035, 32), black); brim.rotation.z = 0.08; g.add(brim);
  const crown = new T.Mesh(new T.CylinderGeometry(0.2, 0.235, 0.17, 24), black); crown.position.y = 0.1; g.add(crown);
  const top = new T.Mesh(new T.SphereGeometry(0.2, 20, 8, 0, TAU, 0, Math.PI / 2), black); top.scale.y = 0.4; top.position.y = 0.185; g.add(top);
  const band = new T.Mesh(new T.CylinderGeometry(0.238, 0.24, 0.045, 24), gold); band.position.y = 0.04; g.add(band);
  for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), red); f.scale.set(1.9 - i * 0.3, 0.55, 0.7); f.position.set(-0.16 - i * 0.12, 0.2 - i * 0.04 + i * i * 0.01, -0.04); f.rotation.z = 0.5 + i * 0.25; g.add(f); }
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } }); g.scale.set(1, 1, 0.42); return g; }
export function marDulce(T, o = {}) { const g = new T.Group(), W = o.w ?? 4.2, H = o.h ?? 1.25;
  const tex = canvasTex(T, 1400, 420, (x, w, h) => { const r = K.rng(3); x.fillStyle = '#f6e6be'; x.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '150,110,60' : '255,250,230'},${0.04 + r() * 0.08})`; x.beginPath(); x.arc(r() * w, r() * h, 10 + r() * 60, 0, TAU); x.fill(); }
    x.strokeStyle = '#a8322a'; x.lineWidth = 16; x.strokeRect(24, 24, w - 48, h - 48); x.lineWidth = 5; x.strokeRect(46, 46, w - 92, h - 92);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 800 190px Georgia, "Times New Roman", serif'; x.lineJoin = 'round'; x.strokeStyle = '#3a1a10'; x.lineWidth = 16; x.strokeText('Mar Dulce', w / 2, h * 0.43); x.fillStyle = '#b8241c'; x.fillText('Mar Dulce', w / 2, h * 0.43);
    x.font = '800 70px Poppins, sans-serif'; x.fillStyle = '#3a2a1a'; x.fillText('THE SWEET SEA', w / 2, h * 0.8); });
  const mat = new T.MeshStandardMaterial({ map: tex, roughness: 0.9, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 });
  const N = 40, geo = new T.PlaneGeometry(W, H, N, 4); const P0 = geo.attributes.position.array.slice(); const cloth = new T.Mesh(geo, mat); g.add(cloth);
  const rodM = new T.MeshStandardMaterial({ color: '#8a5a2e', roughness: 0.6 }); const rods = [-1, 1].map(sd => { const r = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, H + 0.3, 12), rodM); g.add(r); const c1 = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), new T.MeshStandardMaterial({ color: '#e8b84a', roughness: 0.35, metalness: 0.4 })); c1.position.y = (H + 0.3) / 2; r.add(c1); const c2 = c1.clone(); c2.position.y *= -1; r.add(c2); return r; });
  g.traverse(q => { if (q.isMesh) { q.castShadow = false; q.userData.noCheck = true; q.userData.noFit = true; } });
  g.userData.setK = (kk, t = 0) => { kk = clamp(kk); const half = Math.max(0.03, kk) * W / 2, p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x0 = P0[i * 3], y0 = P0[i * 3 + 1]; p.setXYZ(i, x0 / (W / 2) * half, y0 + Math.sin(x0 * 1.6 + t * 3) * 0.05, Math.sin(x0 * 2.2 + t * 2.4) * 0.09 * kk); } p.needsUpdate = true; geo.computeVertexNormals();
    rods[0].position.set(-half, 0, 0); rods[1].position.set(half, 0, 0); cloth.visible = kk > 0.02; };
  g.userData.setK(1); return g; }
