// Synchronised-swimming explainer sets and props for the Ricks look (ep 029 "the sport that keeps kicking people in the
// head", beats 8-13: the explanation, the analogy, the payoff). Same kit as amazonia.js / greece.js: painted canvas
// textures with normal maps (kit.js paint), chunky bevelled shapes with baked ink normals (interiors.js makeKit),
// MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Set builders return a THREE.Group with userData
// { marks, cams, update, skipTone, fog, indoor, light, sunDir, lamps } (cams are { p, l } for a portrait 1080x1920 frame).
//
//   import * as SY from '../../prototypes/ricks-look/synchro.js';
//   const D = SY.danceStudio(THREE, {});   a dark dance studio lit by one spotlight: sprung wood floor, mirror wall with a
//            ballet barre, a pink neon DANCE sign, red velvet side curtains, a lighting truss with stage cans, speakers.
//            Interior (indoor, light, sunDir, lamps). The light cone and its floor pool are skipTone sprites.
//            D.userData.update(t, { dark }) dark 0..1 dims the room round the spot (the room lights go out).
//            marks: centre (spot centre on the floor), line [4 dancer spots facing +z]. cams: wide, low.
//   const P = SY.pressRoom(THREE, {});     a bright press conference: navy step-and-repeat wall with wave logos, a wooden
//            podium with a swimmer emblem, a bouquet of 7 microphones with coloured station flags, flags, water bottles.
//            Interior. marks: speaker (stand behind the podium, facing +z), mics (mic heads centre). cams: ms, wide.
//   const F = SY.formationTop(THREE, {});  "inches apart": the formation seen from straight above: turquoise water with
//            caustics, the pool edge, a lane rope, 8 painted swimmers (red caps, nose clips, arms sculling) in a ring.
//            F.userData.update(t, { tight, spin, ruler, kick }) tight 0..1 closes the ring to inches, ruler 0..1 pops a
//            yellow ruler between two heads (o.pair, default [4, 5]), kick 0..1 shows white kick swirls. marks: centre,
//            ruler (mid point between the heads of swimmers o.pair = [4, 5] (top of the ring)). cams: top (frame it with elev ~86).
//   SY.mallet(THREE, { color })            a big cartoon mallet (painted head with gold bands, wooden handle). Origin at the
//            bottom of the head, head axis along x, handle up +y. For "feet are hammers" attach one to each shoe:
//            SY.hammerFeet(THREE, c) -> { set(k) } grows mallets on a sticky character's feet (k 0..1).
//   SY.helmet(THREE, { color })            an American-football helmet (shell, stripe, face mask, ear hole), facing +z.
//   SY.xSprite(THREE, { h })               a big red ink X (world-size Sprite) to stamp over the helmet.
//   SY.icePack(THREE, {})                  a blue gel ice pack (hold it on a head with hand('r')).
//   SY.plaster(THREE, {})                  a crossed sticking-plaster for a sticky head (add to c.head at
//            SY.PLASTER_AT, offset as you like).
//   SY.kickArcs(THREE, { h })              white circular motion arcs (eggbeater kick) as a Sprite.
//   SY.flashSprite(THREE, {})              a camera-flash starburst Sprite (additive), userData.base scale.

import * as K from './kit.js';
import { makeKit, mergeStatic, plasterTex } from './interiors.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INKC = '#17121c';
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const spriteOf = (T, tex, h, aspect = 1, o = {}) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? true, fog: false, toneMapped: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending }));
  s.scale.set(h * aspect, h, 1); s.renderOrder = o.order ?? 6; hidden(s); s.userData.base = s.scale.clone(); return s; };

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  return {
    floor: X(K.planks(T, { base: '#b07a48', n: 8, seed: 29, w: 1024, h: 1024, nails: false, butt: true, vary: 0.1 }), { roughness: 0.42 }),
    wood: X(K.planks(T, { base: '#a8703e', n: 4, seed: 71, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.5 }),
    woodD: X(K.planks(T, { base: '#6a4428', n: 3, seed: 78, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.5 }),
    iron: S({ color: '#2e2a36', roughness: 0.45, metalness: 0.5 }), chrome: S({ color: '#d8dde4', roughness: 0.18, metalness: 0.85 }), brass: S({ color: '#e8b84a', roughness: 0.3, metalness: 0.55 }),
    white: S({ color: '#f6f3ec', roughness: 0.6 }), black: S({ color: '#24202a', roughness: 0.6 }), red: S({ color: '#e0302a', roughness: 0.45 }),
    velvet: X(K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(4); x.fillStyle = '#c0202e'; x.fillRect(0, 0, w, h); for (let u = 0; u < w; u += 32) { const g = x.createLinearGradient(u, 0, u + 32, 0); g.addColorStop(0, 'rgba(60,0,10,.45)'); g.addColorStop(0.5, 'rgba(255,120,130,.18)'); g.addColorStop(1, 'rgba(60,0,10,.45)'); x.fillStyle = g; x.fillRect(u, 0, 32, h); hx.fillStyle = '#505050'; hx.fillRect(u, 0, 6, h); } K.blotch(x, w, h, r, 30, ['rgb(90,0,20)', 'rgb(255,140,150)'], 0.04, 0.08, 10, 40); }, { strength: 2.6 }), { roughness: 0.95 }),
  }; }); }

// ---------------------------------------------------------------- small props --------------------------------------
// a big cartoon mallet. Origin = the bottom of the head; head axis along x; handle up +y.
export function mallet(T, o = {}) { const g = new T.Group(), k = makeKit(T, g), R = o.r ?? 0.1, L = o.len ?? 0.3;
  const head = new T.MeshStandardMaterial({ color: o.color || '#e8402e', roughness: 0.45 }), cap = new T.MeshStandardMaterial({ color: '#e8c48a', roughness: 0.6 }), band = new T.MeshStandardMaterial({ color: '#f2c43a', roughness: 0.3, metalness: 0.4 }), hand = new T.MeshStandardMaterial({ color: '#b8834a', roughness: 0.6 });
  const rz = [0, 0, Math.PI / 2];
  k.cyl(R, R, L, head, 0, R, 0, { rot: rz, seg: 24, cast: false });
  for (const s of [-1, 1]) { k.cyl(R * 1.04, R * 1.04, 0.035, band, s * (L / 2 - 0.05), R, 0, { rot: rz, seg: 24, cast: false }); k.cyl(R * 0.92, R * 0.92, 0.02, cap, s * (L / 2 + 0.008), R, 0, { rot: rz, seg: 24, cast: false }); }
  k.cyl(0.024, 0.02, o.handle ?? 0.5, hand, 0, R * 2 + (o.handle ?? 0.5) / 2 - 0.01, 0, { seg: 10, cast: false });
  g.traverse(q => { if (q.isMesh) { q.userData.noCheck = true; q.castShadow = false; } }); g.name = 'mallet'; return g; }
// mallets that grow out of a sticky character's shoes: returns { set(k) } (k 0..1 = scale, with a little overshoot)
export function hammerFeet(T, c, o = {}) { const ms = c.legs.map((l, i) => { const m = mallet(T, { color: o.color, handle: 0.3 }); const g = new T.Group(); g.add(m); m.position.set(i ? 0.05 : -0.05, -0.045, 0); l.shoe.add(g); g.userData.m = m; return g; });
  return { groups: ms, set(k) { ms.forEach((g, i) => { g.visible = k > 0.01; const s = Math.max(1e-3, k * (1 + 0.25 * Math.sin(Math.PI * clamp(k)))); g.scale.setScalar(s); g.rotation.set(0, -(i ? 1 : -1) * 0.3, 0); }); } }; }

// American-football helmet facing +z, centred on the head's centre, ~0.32 m wide
export function helmet(T, o = {}) { const g = new T.Group(), k = makeKit(T, g);
  const shell = new T.MeshStandardMaterial({ color: o.color || '#2a6ad8', roughness: 0.22, metalness: 0.1 }), stripe = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }), mask = new T.MeshStandardMaterial({ color: '#e8e8ec', roughness: 0.3, metalness: 0.3 }), pad = new T.MeshStandardMaterial({ color: '#1a1a22', roughness: 0.8 });
  const sg = new T.SphereGeometry(0.17, 32, 20, 0, TAU, 0, Math.PI * 0.62); sg.scale(1, 1.0, 1.12); k.mesh(sg, shell, 0, 0, 0, { ink: 'none', cast: false });
  const st = new T.SphereGeometry(0.173, 8, 20, -0.13, 0.26, 0, Math.PI * 0.6); st.scale(1, 1.0, 1.12); k.mesh(st, stripe, 0, 0, 0, { ink: 'none', cast: false });
  // ear holes and jaw flaps
  for (const s of [-1, 1]) { k.cyl(0.026, 0.026, 0.02, pad, s * 0.168, -0.035, 0.0, { rot: [0, 0, Math.PI / 2], seg: 16, cast: false }); k.box(0.03, 0.1, 0.12, shell, s * 0.15, -0.09, 0.06, { r: 0.02, cast: false }); }
  // face mask: 3 horizontal bars and 2 verticals
  for (const [y, w] of [[-0.03, 0.26], [-0.085, 0.24], [-0.14, 0.18]]) k.tube([[-w / 2, y, 0.13], [0, y - 0.005, 0.2], [w / 2, y, 0.13]], 0.009, mask, { cast: false });
  for (const s of [-1, 1]) k.tube([[s * 0.05, -0.02, 0.19], [s * 0.05, -0.15, 0.17]], 0.009, mask, { cast: false });
  g.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); g.name = 'helmet'; return g; }

export function xSprite(T, o = {}) { const tex = canvasTex(T, 512, 512, (x, w, h) => { const d = (lw, c) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(90, 90); x.lineTo(w - 90, h - 90); x.moveTo(w - 90, 90); x.lineTo(90, h - 90); x.stroke(); };
  x.save(); x.translate(10, 14); d(118, 'rgba(0,0,0,.3)'); x.restore(); d(118, INKC); d(80, o.color || '#ff3b30'); });
  return spriteOf(T, tex, o.h ?? 1, 1); }

export function icePack(T, o = {}) { const g = new T.Group(), k = makeKit(T, g);
  const gel = new T.MeshStandardMaterial({ color: o.color || '#6ac8ff', roughness: 0.15, metalness: 0.05, emissive: '#1a4a7a', emissiveIntensity: 0.3 }), seam = new T.MeshStandardMaterial({ color: '#e8f6ff', roughness: 0.3 });
  k.box(0.2, 0.035, 0.15, gel, 0, 0, 0, { r: 0.017, cast: false }); k.box(0.21, 0.012, 0.012, seam, 0, 0, 0.075, { r: 0.004, cast: false }); k.box(0.21, 0.012, 0.012, seam, 0, 0, -0.075, { r: 0.004, cast: false });
  for (const [x, z] of [[-0.05, 0.02], [0.04, -0.03], [0.06, 0.035]]) k.sph(0.012, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.1 }), x, 0.017, z, { cast: false });
  g.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); g.name = 'icePack'; return g; }

// a crossed sticking plaster (flat, faces +z): add to c.head and set position (head-local; PLASTER_AT is the forehead)
export const PLASTER_AT = [0.07, 0.13, 0.075];
export function plaster(T, o = {}) { const g = new T.Group(), tex = canvasTex(T, 256, 96, (x, w, h) => { x.fillStyle = '#f2d0a8'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 40); x.fill(); x.strokeStyle = INKC; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#e8b888'; x.fillRect(w / 2 - 36, 14, 72, h - 28); x.fillStyle = 'rgba(160,110,70,.6)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(40 + (i % 6) * 34 + (i > 5 ? 160 : 0) * 0, 30 + Math.floor(i / 6) * 34, 3, 0, TAU); }
    x.fillStyle = 'rgba(140,90,60,.5)'; for (const u of [30, 55, 200, 225]) for (const v of [32, 64]) { x.beginPath(); x.arc(u, v, 4, 0, TAU); x.fill(); } });
  const m = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  for (const a of [0.6, -0.6]) { const p = new T.Mesh(new T.PlaneGeometry(0.2 * (o.s ?? 1), 0.075 * (o.s ?? 1)), m); p.rotation.z = a; p.renderOrder = 3; p.userData.noInk = true; p.userData.noCheck = true; p.userData.noDepth = true; g.add(p); p.position.z = a > 0 ? 0 : 0.002; }
  g.name = 'plaster'; return g; }

// a nose clip to float on the water: bright chrome wire bow, two grey rubber pads, a pink elastic strap loop (~0.08 m tall, pads nearly touching)
export function floatClip(T, o = {}) { const g = new T.Group(), k = makeKit(T, g);
  const wire = new T.MeshStandardMaterial({ color: '#dfe6ee', roughness: 0.15, metalness: 0.85 }), pad = new T.MeshStandardMaterial({ color: '#6a7280', roughness: 0.55 }), strap = new T.MeshStandardMaterial({ color: o.strap || '#ff4aa0', roughness: 0.5 });
  k.tube([[-0.013, -0.026, 0], [-0.019, 0.006, 0], [-0.012, 0.034, 0], [0, 0.042, 0], [0.012, 0.034, 0], [0.019, 0.006, 0], [0.013, -0.026, 0]], 0.0032, wire, { segs: 32, radial: 10, cast: false });
  for (const sd of [-1, 1]) k.sph(0.011, pad, sd * 0.011, -0.03, 0, { s: [0.7, 1.25, 1.0], cast: false });
  k.tube([[-0.016, -0.03, 0], [-0.04, -0.05, -0.02], [0, -0.075, -0.035], [0.04, -0.05, -0.02], [0.016, -0.03, 0]], 0.0028, strap, { segs: 24, radial: 8, cast: false });
  g.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); g.name = 'floatClip'; return g; }
// a screen-hugging underwater tint: deep blue vignette with a light overall blue wash. Each frame: U.userData.fit(cam)
export function waterVignette(T, o = {}) { const tex = canvasTex(T, 256, 456, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * 0.45, w * 0.18, w / 2, h / 2, h * 0.62);
    g.addColorStop(0, `rgba(8,70,160,${o.centre ?? 0.14})`); g.addColorStop(0.6, `rgba(6,56,140,${o.mid ?? 0.32})`); g.addColorStop(1, `rgba(3,30,96,${o.edge ?? 0.78})`); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
  m.renderOrder = 20; hidden(m); m.frustumCulled = false;
  m.userData.fit = (cam, d = 0.12) => { const hgt = 2 * d * Math.tan(cam.fov * Math.PI / 360) * 1.04; cam.updateMatrixWorld(true); m.position.set(0, 0, -d).applyMatrix4(cam.matrixWorld); m.quaternion.copy(cam.quaternion); m.scale.set(hgt * cam.aspect, hgt, 1); };
  return m; }
// a deep-blue water curtain to hang behind underwater action (faces stay bright, the far pool sinks into deep blue)
export function deepWater(T, o = {}) { const tex = canvasTex(T, 64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(40,150,230,.35)'); g.addColorStop(0.25, 'rgba(14,96,196,.72)'); g.addColorStop(0.7, 'rgba(6,58,150,.86)'); g.addColorStop(1, 'rgba(4,36,110,.92)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const m = new T.Mesh(new T.PlaneGeometry(o.w ?? 40, o.h ?? 4), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = -1; hidden(m); return m; }
export function kickArcs(T, o = {}) { const tex = canvasTex(T, 512, 512, (x, w, h) => { const arc = (r, a0, a1, lw, c) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.arc(w / 2, h / 2, r, a0, a1); x.stroke(); };
  const head = (r, a, c, s) => { const px = w / 2 + Math.cos(a) * r, py = h / 2 + Math.sin(a) * r, tx = -Math.sin(a), ty = Math.cos(a); x.fillStyle = c; x.beginPath(); x.moveTo(px + tx * s * 1.4, py + ty * s * 1.4); x.lineTo(px - tx * 0.2 * s + Math.cos(a) * s, py - ty * 0.2 * s + Math.sin(a) * s); x.lineTo(px - tx * 0.2 * s - Math.cos(a) * s, py - ty * 0.2 * s - Math.sin(a) * s); x.closePath(); x.fill(); x.strokeStyle = INKC; x.lineWidth = 8; x.stroke(); };
  for (const [a0, a1] of [[0.3, 2.6], [3.4, 5.7]]) { arc(190, a0, a1, 44, INKC); arc(190, a0, a1, 26, o.color || '#ffffff'); head(190, a1, o.color || '#ffffff', 40); } });
  return spriteOf(T, tex, o.h ?? 1, 1); }

export function flashSprite(T, o = {}) { const tex = canvasTex(T, 256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,240,.9)'); g.addColorStop(0.45, 'rgba(200,230,255,.35)'); g.addColorStop(1, 'rgba(200,230,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) { x.save(); x.translate(w / 2, h / 2); x.rotate(i * Math.PI / 4); x.beginPath(); x.moveTo(-w / 2, 0); x.lineTo(0, -5); x.lineTo(w / 2, 0); x.lineTo(0, 5); x.closePath(); x.fill(); x.restore(); } });
  return spriteOf(T, tex, o.h ?? 1, 1, { add: true, order: 8 }); }

// ---------------------------------------------------------------- DANCE STUDIO -----------------------------------------
export function danceStudio(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'danceStudio'; const k = makeKit(T, root), skip = [], lamps = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const W = 11, D = 9, H = 5, NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
  const sunDir = V(0.18, 1, 0.32).normalize();
  // dark but saturated: violet shade, the spot does the work
  const light = { tone: { lit: [1.05, 0.92, 1.08], shade: [0.42, 0.3, 0.62], lift: [0.03, 0.01, 0.05], term: 0.2, lambert: 0.3, sideK: 0.8, spec: 0.5 }, head: [1, 0.93, 0.96],
    env: { hemi: ['#8a6ad8', '#3a1a4a', 0.7], sun: ['#ffe8d0', 1.6], fill: 0.12, lamps: 1, envI: 0.35, fog: ['#2a1a48', 9, 34], exp: 1.0 } };
  const plas = plasterTex(T, '#4a3290', 51), wallM = new T.MeshStandardMaterial({ map: plas.map, normalMap: plas.normalMap, normalScale: NS, roughness: 0.85 });
  // floor
  k.box(W, 0.1, D + 8, M.floor, 0, -0.05, 4, { r: 0, uv: 1.6, cls: 'silhouette' });
  // back wall: a mirror wall with frames and a barre; plaster above
  const BZ = -D / 2 + 1.2;
  k.box(W, H, 0.14, wallM, 0, H / 2, BZ - 0.1, { r: 0, uv: 2, cls: 'silhouette' });
  for (const sd of [-1, 1]) k.box(0.14, H, D + 8, wallM, sd * W / 2, H / 2, 4, { r: 0, uv: 2, cls: 'silhouette' });
  const mirT = canvasTex(T, 512, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#5a6ab8'); g.addColorStop(0.5, '#33407e'); g.addColorStop(1, '#4a5aa8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.18)'; for (const [a, b] of [[60, 50], [150, 22], [330, 60], [400, 26]]) { x.beginPath(); x.moveTo(a, h); x.lineTo(a + b, h); x.lineTo(a + b + 220, 0); x.lineTo(a + 220, 0); x.closePath(); x.fill(); } });
  const mirM = new T.MeshStandardMaterial({ map: mirT, roughness: 0.08, metalness: 0.2, emissive: '#1a1a40', emissiveIntensity: 0.4 });
  for (let i = 0; i < 4; i++) { const x = -3.9 + i * 2.6; k.box(2.4, 2.5, 0.04, mirM, x, 1.55, BZ - 0.01, { r: 0, ink: 'box' }); k.box(2.5, 0.08, 0.08, M.chrome, x, 2.84, BZ, { r: 0.01 }); k.box(2.5, 0.08, 0.08, M.chrome, x, 0.27, BZ, { r: 0.01 }); k.box(0.07, 2.6, 0.08, M.chrome, x + 1.25, 1.55, BZ, { r: 0.01 }); }
  // barre on brackets
  k.cyl(0.03, 0.03, W - 0.6, M.wood, 0, 1.05, BZ + 0.32, { rot: [0, 0, Math.PI / 2], seg: 12 });
  for (let i = 0; i < 6; i++) { const x = -4.6 + i * 1.84; k.box(0.04, 0.04, 0.34, M.chrome, x, 1.05, BZ + 0.16, { r: 0.01 }); k.cyl(0.04, 0.04, 0.02, M.chrome, x, 1.05, BZ + 0.01, { rot: [Math.PI / 2, 0, 0], seg: 12 }); }
  // skirting
  k.box(W, 0.18, 0.06, M.black, 0, 0.09, BZ - 0.02, { r: 0.01 });
  // pink neon DANCE sign above the mirrors
  { const tex = canvasTex(T, 1024, 300, (x, w, h) => { x.font = '800 230px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = '#ff4ab8'; x.shadowBlur = 40; x.lineWidth = 26; x.strokeStyle = '#ff5ac8'; x.strokeText('DANCE', w / 2, h / 2 + 10); x.shadowBlur = 0; x.lineWidth = 10; x.strokeStyle = '#ffe0f6'; x.strokeText('DANCE', w / 2, h / 2 + 10); });
    const ne = k.mesh(new T.PlaneGeometry(3.2, 0.94), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }), 0, 3.6, BZ + 0.02, { ink: 'none', cast: false }); hidden(ne); skip.push(ne);
    k.box(3.3, 1.0, 0.03, M.black, 0, 3.6, BZ - 0.01, { r: 0.02 });
    const nl = new T.PointLight('#ff5ac8', 3, 6, 1.4); nl.position.set(0, 3.5, BZ + 0.8); nl.userData.k = 3; root.add(nl); lamps.push(nl); }
  // red velvet curtains either side
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const x = sd * (W / 2 - 0.35 - i * 0.22), z = BZ + 0.3 + i * 0.03; k.cyl(0.14, 0.17, H - 0.2, M.velvet, x, (H - 0.2) / 2, z, { seg: 10, uv: 0 }); }
  // speakers on stands, left and right front
  for (const sd of [-1, 1]) { const g = k.group(sd * 3.9, 0, BZ + 1.4); k.cyl(0.02, 0.02, 1.3, M.iron, 0, 0.65, 0, { p: g, seg: 8 }); for (const a of [0, 2.1, 4.2]) k.box(0.03, 0.03, 0.6, M.iron, Math.sin(a) * 0.22, 0.08, Math.cos(a) * 0.22, { p: g, rot: [0.3, a, 0], r: 0.01 });
    k.box(0.5, 0.75, 0.42, M.black, 0, 1.65, 0, { p: g, r: 0.04 }); for (const [y, r] of [[1.8, 0.16], [1.45, 0.08]]) { k.cyl(r, r, 0.02, M.iron, 0, y, 0.21, { p: g, rot: [Math.PI / 2, 0, 0], seg: 20 }); k.cyl(r * 0.4, r * 0.4, 0.03, M.chrome, 0, y, 0.22, { p: g, rot: [Math.PI / 2, 0, 0], seg: 14 }); } }
  // a bench with towels and water bottles by the right wall
  { const g = k.group(4.3, 0, 0.6, -Math.PI / 2); k.box(2.0, 0.08, 0.45, M.wood, 0, 0.45, 0, { p: g, r: 0.02 }); for (const x of [-0.85, 0.85]) k.box(0.08, 0.45, 0.4, M.iron, x, 0.22, 0, { p: g, r: 0.01 });
    k.box(0.4, 0.08, 0.36, new T.MeshStandardMaterial({ color: '#ffd23a', roughness: 0.9 }), -0.5, 0.53, 0, { p: g, r: 0.03 }); k.box(0.4, 0.06, 0.36, new T.MeshStandardMaterial({ color: '#2ac0b0', roughness: 0.9 }), 0.2, 0.52, 0, { p: g, r: 0.03 });
    for (const [x, c] of [[0.6, '#ff5ac8'], [0.75, '#5ab8ff']]) { k.cyl(0.04, 0.04, 0.22, new T.MeshStandardMaterial({ color: c, roughness: 0.3 }), x, 0.6, 0, { p: g, seg: 12 }); k.cyl(0.025, 0.025, 0.04, M.white, x, 0.73, 0, { p: g, seg: 10 }); } }
  // lighting truss overhead with stage cans; the middle one is the lit spot
  { const ty = H - 0.5, tz = 1.2; for (const [y, z] of [[0, 0], [0, 0.3], [0.3, 0], [0.3, 0.3]]) k.cyl(0.025, 0.025, W - 0.4, M.chrome, 0, ty + y, tz + z, { rot: [0, 0, Math.PI / 2], seg: 8 });
    for (let i = 0; i < 14; i++) { const x = -W / 2 + 0.6 + i * 0.75; k.box(0.02, 0.42, 0.02, M.chrome, x, ty + 0.15, tz + 0.15, { rot: [0, 0, 0.7], r: 0 }); }
    for (const x of [-3.6, -1.8, 0, 1.8, 3.6]) { const g = k.group(x, ty - 0.1, tz + 0.15); g.rotation.x = 0.5; k.cyl(0.13, 0.16, 0.42, M.black, 0, -0.2, 0, { p: g, seg: 16 }); const lit = x === 0;
      const lens = k.cyl(0.13, 0.13, 0.02, new T.MeshBasicMaterial({ color: lit ? '#fff8e0' : ['#ff5ac8', '#5ab8ff', '#ffd23a', '#7a5aff'][Math.abs(Math.round(x / 1.8)) % 4], toneMapped: false }), 0, -0.42, 0, { p: g, seg: 16, ink: 'none', cast: false }); lens.userData.keep = true; skip.push(lens); } }
  // the spot: a soft additive cone and a bright pool on the floor
  const SC = V(0, 0, 0.6), SR = 2.3;
  const cone = (() => { const tex = canvasTex(T, 64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,246,220,.55)'); g.addColorStop(1, 'rgba(255,240,210,.08)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const g = new T.CylinderGeometry(0.15, SR, H - 0.7, 40, 1, true); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false, opacity: 0.35, fog: false }));
    m.position.set(SC.x, (H - 0.7) / 2, SC.z); m.renderOrder = 5; hidden(m); root.add(m); skip.push(m); return m; })();
  const pool = (() => { const tex = canvasTex(T, 256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,236,200,.9)'); g.addColorStop(0.75, 'rgba(255,220,170,.55)'); g.addColorStop(0.92, 'rgba(255,210,160,.15)'); g.addColorStop(1, 'rgba(255,210,160,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const m = new T.Mesh(new T.CircleGeometry(SR * 1.08, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: 0.5, fog: false }));
    m.position.set(SC.x, 0.012, SC.z); m.renderOrder = 1; hidden(m); root.add(m); skip.push(m); return m; })();
  const spot = new T.SpotLight('#fff0d8', 60, 14, 0.42, 0.45, 1.1); spot.position.set(SC.x, H - 0.6, SC.z + 0.2); spot.target.position.copy(SC); root.add(spot, spot.target); spot.userData.k = 60; lamps.push(spot);
  // dust motes in the beam
  const motes = (() => { const r = K.rng(5), n = 60, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * TAU, y = 0.4 + r() * (H - 1.4), rr = Math.sqrt(r()) * lerp(SR, 0.2, y / H) * 0.9; p.set([SC.x + Math.cos(a) * rr, y, SC.z + Math.sin(a) * rr], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: '#fff4d8', size: 0.025, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })); hidden(m); root.add(m); skip.push(m); return m; })();
  root.updateMatrixWorld(true); mergeStatic(T, root);
  const line = [-1.65, -0.55, 0.55, 1.65].map((x, i) => V(x, 0, SC.z + (i % 2 ? -0.35 : 0.15)));
  root.userData = { kind: 'danceStudio', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, size: { W, D, H, BZ }, cone, pool,
    update(t, s, o = {}) { const d = o.dark ?? 0; cone.material.opacity = 0.35 * (0.6 + 0.4 * d) * (1 + 0.04 * Math.sin(t * 13)); pool.material.opacity = 0.5 * (0.7 + 0.3 * d); motes.rotation.y = t * 0.05; },
    marks: { centre: SC.clone(), line }, cams: { wide: { p: V(0, 1.5, 6.4), l: V(0, 1.2, 0.4) }, low: { p: V(0.6, 0.45, 3.6), l: V(0, 0.9, 0.4) } } };
  return root; }

// ---------------------------------------------------------------- PRESS ROOM -------------------------------------------
function backdropTex(T) { return canvasTex(T, 2048, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2458c8'); g.addColorStop(1, '#163a8e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  // soft light bands and a few big wave logos at the sides (no text tiling)
  x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(i * 380 - 200, h); x.lineTo(i * 380, h); x.lineTo(i * 380 + 500, 0); x.lineTo(i * 380 + 300, 0); x.closePath(); x.fill(); }
  const logo = (cx, cy, s) => { x.save(); x.translate(cx, cy); x.scale(s, s); x.lineWidth = 9; x.strokeStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) { x.beginPath(); for (let u = -60; u <= 60; u += 4) { const y = i * 18 - 10 + Math.sin(u / 14) * 7; u === -60 ? x.moveTo(u, y) : x.lineTo(u, y); } x.stroke(); }
    x.fillStyle = '#5ad8ff'; x.beginPath(); x.arc(0, -40, 13, 0, TAU); x.fill(); x.restore(); };
  for (const [cx, cy] of [[300, 520], [1750, 520], [180, 860], [1870, 860]]) logo(cx, cy, 1.6);
  }); }
export function pressRoom(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'pressRoom'; const k = makeKit(T, root), skip = [], lamps = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const sunDir = V(-0.5, 0.65, 0.6).normalize();
  const light = { tone: { lit: [1.6, 1.52, 1.42], shade: [0.62, 0.56, 0.78], lift: [0.02, 0.02, 0.03], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.98, 0.95],
    env: { hemi: ['#f0f4ff', '#6a7090', 1.1], sun: ['#fff4e8', 2.4], fill: 0.35, lamps: 1, envI: 0.3, fog: ['#c8d8f0', 30, 160], exp: 1.0 } };
  const W = 9, BZ = -1.6;
  // floor (blue carpet), backdrop wall, a low riser stage
  const carpet = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(3); x.fillStyle = '#2a3a6a'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 120, ['rgb(30,40,80)', 'rgb(70,90,150)'], 0.08, 0.14, 4, 16); }, { strength: 1.2 });
  k.box(W * 2, 0.1, 12, new T.MeshStandardMaterial({ map: carpet.map, normalMap: carpet.normalMap, roughness: 0.95 }), 0, -0.05, 2, { r: 0, uv: 1.5, cls: 'silhouette' });
  const bd = k.box(W, 4.2, 0.12, new T.MeshStandardMaterial({ map: backdropTex(T), roughness: 0.7 }), 0, 2.1, BZ, { r: 0, cls: 'silhouette' });
  k.box(W + 0.2, 0.12, 0.2, M.chrome, 0, 4.25, BZ, { r: 0.02 });
  // one centred, crisp NATIONAL TEAM sign just above the speaker's head (its own plane, so it never tiles or blurs)
  { const SW = o.signW ?? 1.55, SH = SW * 0.19, tex = canvasTex(T, 1024, 195, (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 40); x.fill(); x.lineWidth = 12; x.strokeStyle = '#17121c'; x.stroke();
      x.font = '800 118px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1f4fb8'; x.fillText('NATIONAL TEAM', w / 2, h / 2 + 6); });
    const sg = k.mesh(new T.PlaneGeometry(SW, SH), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, o.signY ?? 2.42, BZ + 0.07, { ink: 'none', cast: false }); sg.userData.keep = true; skip.push(sg); }
  // flags on poles left and right of the backdrop
  const flagT = (cols) => canvasTex(T, 256, 160, (x, w, h) => { cols.forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / cols.length, 0, w / cols.length + 1, h); }); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(w / 2, h / 2, 26, 0, TAU); x.fill(); x.fillStyle = cols[1]; x.beginPath(); x.arc(w / 2, h / 2, 14, 0, TAU); x.fill(); });
  for (const [sd, cols] of [[-1, ['#e8322a', '#ffd23a', '#e8322a']], [1, ['#2ac06a', '#ffffff', '#2a6ad8']]]) { const x = sd * 2.6; k.cyl(0.025, 0.025, 2.9, M.brass, x, 1.45, BZ + 0.45, { seg: 10 }); k.sph(0.05, M.brass, x, 2.93, BZ + 0.45, { cast: false }); k.cyl(0.22, 0.25, 0.06, M.iron, x, 0.03, BZ + 0.45, { seg: 16 });
    const fg = new T.PlaneGeometry(0.95, 1.4, 12, 1); const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.475; p.setZ(i, Math.sin(u * 5) * 0.06 * u); } fg.computeVertexNormals();
    const f = k.mesh(fg, new T.MeshStandardMaterial({ map: flagT(cols), roughness: 0.85, side: T.DoubleSide }), x + (sd < 0 ? 0.48 : -0.48), 2.2, BZ + 0.45, { ink: 'none' }); f.scale.x = sd < 0 ? 1 : -1; }
  // plants in pots
  for (const sd of [-1, 1]) { const x = sd * 3.6; k.cyl(0.22, 0.17, 0.48, new T.MeshStandardMaterial({ color: '#f6f3ec', roughness: 0.5 }), x, 0.24, BZ + 0.5, { seg: 18 }); const r = K.rng(sd + 4);
    for (let i = 0; i < 9; i++) { const a = r() * TAU, lg = new T.ConeGeometry(0.09, 0.9 + r() * 0.4, 5); const lf = k.mesh(lg, new T.MeshStandardMaterial({ color: ['#2f8a3a', '#4ab83a', '#3a9a4a'][i % 3], roughness: 0.8, flatShading: true }), x + Math.cos(a) * 0.08, 0.95, BZ + 0.5 + Math.sin(a) * 0.08, { ink: 'none' }); lf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); } }
  // podium: wooden body, blue front panel with a swimmer emblem
  const PZ = 0, PH = 1.12;
  { const emb = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#1f4fb8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8c44a'; x.lineWidth = 16; x.strokeRect(26, 26, w - 52, h - 52);
      x.beginPath(); x.arc(w / 2, h / 2 - 20, 150, 0, TAU); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 12; x.strokeStyle = INKC; x.stroke();
      x.fillStyle = '#2aa8e8'; x.beginPath(); x.moveTo(w / 2 - 150, h / 2 + 10); for (let u = -150; u <= 150; u += 6) x.lineTo(w / 2 + u, h / 2 + 10 + Math.sin(u / 22) * 10); x.lineTo(w / 2 + 150, h / 2 + 40); x.arc(w / 2, h / 2 - 20, 150, 0.4, Math.PI - 0.4); x.closePath(); x.fill();
      x.fillStyle = '#e8322a'; x.beginPath(); x.arc(w / 2 - 10, h / 2 - 70, 30, 0, TAU); x.fill(); x.lineWidth = 16; x.strokeStyle = INKC; x.beginPath(); x.moveTo(w / 2 - 10, h / 2 - 40); x.quadraticCurveTo(w / 2 + 50, h / 2 - 10, w / 2 + 110, h / 2 - 70); x.moveTo(w / 2 - 10, h / 2 - 40); x.quadraticCurveTo(w / 2 - 60, h / 2 - 10, w / 2 - 110, h / 2 - 70); x.stroke();
      x.font = '800 64px Poppins, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.fillText('SYNCHRO', w / 2, h - 70); });
    k.box(1.1, PH, 0.62, M.wood, 0, PH / 2, PZ, { r: 0.03, uv: 0.8 }); k.box(1.24, 0.06, 0.74, M.woodD, 0, PH + 0.03, PZ - 0.02, { r: 0.02 }); k.box(1.18, 0.1, 0.68, M.woodD, 0, 0.05, PZ, { r: 0.02 });
    k.box(0.82, 0.82, 0.02, new T.MeshStandardMaterial({ map: emb, roughness: 0.5 }), 0, PH * 0.52, PZ + 0.315, { r: 0.005, ink: 'box' });
    k.box(1.6, 0.15, 1.0, M.woodD, 0, 0.075, PZ - 0.75, { r: 0.02, keep: true }); }
  // the microphones: a bouquet on goosenecks at the podium's front lip, each with a coloured station flag
  const MH = V(0, PH + 0.2, PZ + 0.22), mic = new T.Group(); root.add(mic); mic.userData.keep = true;
  { const mk2 = makeKit(T, mic), flags = [['#e8322a', 'TV'], ['#ffd23a', 'FM'], ['#2a6ad8', 'NEWS'], ['#2ac06a', '24'], ['#ff5ac8', 'ONE'], ['#ff8a2a', 'AM'], ['#7a5aff', 'HD']];
    flags.forEach(([c, txt], i) => { const a = (i - 3) * 0.22, tip = V(Math.sin(a) * 0.2 * (1 + (i % 2) * 0.3), (i % 2) * 0.06 - 0.02 + Math.cos(a * 2) * 0.03, Math.cos(a) * 0.05 + (i % 3) * 0.03), base = V(Math.sin(a) * 0.06, -0.3, -0.05);
      mk2.tube([[base.x, base.y, base.z], [base.x * 1.5, -0.12, base.z + 0.03], [tip.x, tip.y - 0.09, tip.z]], 0.008, M.black, { cast: false });
      const ft = canvasTex(T, 128, 128, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.font = `800 ${txt.length > 2 ? 40 : 58}px Poppins, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.strokeStyle = INKC; x.lineWidth = 8; x.strokeText(txt, w / 2, h / 2 + 3); x.fillText(txt, w / 2, h / 2 + 3); });
      const fm = new T.MeshStandardMaterial({ map: ft, roughness: 0.5 }); mk2.box(0.075, 0.075, 0.075, fm, tip.x, tip.y - 0.06, tip.z, { r: 0.008, rot: [0, a * 0.6, 0], cast: false });
      mk2.cyl(0.016, 0.013, 0.08, M.black, tip.x, tip.y - 0.005, tip.z, { seg: 10, cast: false }); mk2.sph(0.03, new T.MeshStandardMaterial({ color: i % 2 ? '#2a2630' : '#3a3a44', roughness: 0.95 }), tip.x, tip.y + 0.045, tip.z, { cast: false, ink: 'box' }); });
    mic.position.copy(MH); mic.scale.setScalar(o.micScale ?? 1.45); mic.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); }
  // water bottles and a glass on the podium
  for (const [x, z] of [[-0.42, -0.1], [-0.3, -0.18]]) { k.cyl(0.035, 0.035, 0.2, new T.MeshStandardMaterial({ color: '#9ad8ff', roughness: 0.1, transparent: true, opacity: 0.6 }), x, PH + 0.16, PZ + z, { seg: 12, cast: false }); k.cyl(0.02, 0.02, 0.03, new T.MeshStandardMaterial({ color: '#2a6ad8' }), x, PH + 0.275, PZ + z, { seg: 10 }); }
  // soft box lights left and right in front (off camera) as lamps
  for (const sd of [-1, 1]) { const L = new T.PointLight('#fff4e8', 4, 9, 1.2); L.position.set(sd * 2.2, 2.4, 2.6); L.userData.k = 4; root.add(L); lamps.push(L); }
  root.updateMatrixWorld(true); mergeStatic(T, root);
  root.userData = { kind: 'pressRoom', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update: () => {}, mic, size: { PH, BZ },
    marks: { speaker: V(0, 0.15, PZ - 0.68), mics: MH.clone() }, cams: { ms: { p: V(0.4, 1.55, 2.6), l: V(0, 1.55, -0.4) }, wide: { p: V(0.6, 1.7, 5.5), l: V(0, 1.6, -0.6) } } };
  return root; }

// ---------------------------------------------------------------- FORMATION FROM ABOVE ---------------------------------
// one swimmer seen from straight above, painted: arms out sculling, red cap, face up (nose clip, smile), legs fading down
function topSwimmerTex(T, i) { const cap = ['#e8322a', '#e8322a', '#e8322a', '#e8322a', '#e8322a', '#e8322a', '#e8322a', '#e8322a'][i], suit = ['#ff3a9a', '#ffd23a', '#2ad0c8', '#ff8a2a', '#8a5aff', '#2a8aff', '#3ad06a', '#ff5a5a'][i];
  return canvasTex(T, 512, 512, (x, w, h) => { const cx = w / 2, cy = h * 0.42; x.lineJoin = 'round';
    // body under water (faded), legs down
    x.globalAlpha = 0.55; x.fillStyle = suit; x.beginPath(); x.ellipse(cx, cy + 120, 62, 100, 0, 0, TAU); x.fill(); x.strokeStyle = '#1a5a7a'; x.lineWidth = 8; x.stroke();
    x.strokeStyle = '#7a6a8a'; x.lineWidth = 22; x.beginPath(); x.moveTo(cx - 25, cy + 200); x.lineTo(cx - 40, h - 10); x.moveTo(cx + 25, cy + 200); x.lineTo(cx + 40, h - 10); x.stroke(); x.globalAlpha = 1;
    // ripple ring
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 7; x.beginPath(); x.ellipse(cx, cy + 10, 120, 110, 0, 0, TAU); x.stroke();
    // arms out sculling
    for (const s of [-1, 1]) { x.strokeStyle = INKC; x.lineWidth = 30; x.beginPath(); x.moveTo(cx + s * 40, cy + 70); x.quadraticCurveTo(cx + s * 130, cy + 90, cx + s * 160, cy + 170); x.stroke();
      x.strokeStyle = '#c8a0b0'; x.lineWidth = 18; x.stroke(); x.fillStyle = '#c8a0b0'; x.beginPath(); x.arc(cx + s * 160, cy + 172, 20, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 6; x.stroke(); }
    // shoulders (suit)
    x.fillStyle = suit; x.beginPath(); x.ellipse(cx, cy + 72, 74, 34, 0, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 8; x.stroke();
    x.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(cx - 50 + k * 17, cy + 70 + (k % 2) * 8, 4, 0, TAU); x.fill(); }
    // head: white face looking up, red cap on top
    x.fillStyle = '#fbfbf8'; x.beginPath(); x.ellipse(cx, cy, 84, 92, 0, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 10; x.stroke();
    x.fillStyle = cap; x.beginPath(); x.ellipse(cx, cy - 34, 86, 62, 0, Math.PI, TAU); x.lineTo(cx + 86, cy - 30); x.quadraticCurveTo(cx, cy - 6, cx - 86, cy - 30); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(cx - 30, cy - 66, 24, 10, -0.3, 0, TAU); x.fill();
    // eyes, nose clip, smile
    x.fillStyle = INKC; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 30, cy + 2, 8, 11, 0, 0, TAU); x.fill(); }
    x.fillStyle = '#2a2a34'; x.beginPath(); x.roundRect(cx - 14, cy + 18, 28, 14, 6); x.fill();
    x.strokeStyle = INKC; x.lineWidth = 9; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(cx - 38, cy + 44); x.quadraticCurveTo(cx, cy + 82, cx + 38, cy + 44); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,120,140,.45)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 52, cy + 30, 14, 9, 0, 0, TAU); x.fill(); } }); }
function waterTopTex(T) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#22c8e8'); g.addColorStop(1, '#1aa8d8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = K.rng(8); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 5; for (let i = 0; i < 140; i++) { const cx = r() * w, cy = r() * h, s = 30 + r() * 60; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + r() * 0.5, rr = s * (0.6 + r() * 0.5); k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.stroke(); }
  // the pool-floor lane line seen through the water
  x.fillStyle = 'rgba(20,40,110,.35)'; x.fillRect(w * 0.47, 0, w * 0.06, h); x.fillRect(w * 0.3, h * 0.1, w * 0.4, h * 0.03); }, { strength: 1.0 }); }
export function formationTop(T, o = {}) { const root = new T.Group(); root.name = 'formationTop'; const k = makeKit(T, root), skip = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const wt = waterTopTex(T); wt.map.wrapS = wt.map.wrapT = T.RepeatWrapping;
  const water = k.mesh(new T.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: wt.map, toneMapped: true }), 0, 0, 0, { ink: 'none', cast: false, receive: false }); water.userData.inkClass = 'hidden'; water.userData.keep = true; skip.push(water);
  // the pool edge at the top of frame (-z): white tiles, a gutter and the deck
  const tile = K.paint(T, 512, 128, (x, hx, w, h) => { x.fillStyle = '#f6f8fa'; x.fillRect(0, 0, w, h); for (let u = 0; u < w; u += 32) { x.fillStyle = '#9ab0c0'; x.fillRect(u, 0, 3, h); hx.fillStyle = '#5a5a5a'; hx.fillRect(u, 0, 3, h); } x.fillStyle = '#2a6ad8'; x.fillRect(0, h * 0.62, w, h * 0.18); }, { strength: 1.4 });
  const tm = new T.MeshStandardMaterial({ map: tile.map, normalMap: tile.normalMap, roughness: 0.4 }); tile.map.wrapS = T.RepeatWrapping; tile.map.repeat.set(6, 1);
  k.box(14, 0.3, 1.4, tm, 0, 0.12, -4.4, { r: 0.03 }); k.box(14, 0.1, 3, new T.MeshStandardMaterial({ color: '#e8dcc8', roughness: 0.8 }), 0, 0.25, -6.5, { r: 0.01 });
  // a lane rope along the bottom of frame (+z): red/white/blue floats
  const floats = new T.Group(); root.add(floats); floats.userData.keep = true;
  { const cols = ['#e8322a', '#ffffff', '#2a6ad8', '#ffffff']; for (let i = 0; i < 70; i++) { const m = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.16, 14).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: cols[Math.floor(i / 2) % 4], roughness: 0.4 })); m.position.set(-7 + i * 0.2, 0.04, 3.9); floats.add(m); } }
  // the 8 swimmers: flat painted cards lying on the water
  const sw = []; for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.PlaneGeometry(1.6, 1.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: topSwimmerTex(T, i), transparent: true, depthWrite: false, toneMapped: false }));
    m.renderOrder = 3; hidden(m); root.add(m); skip.push(m); sw.push(m); }
  // splash rings under each swimmer (kick swirl)
  const swirlT = canvasTex(T, 256, 256, (x, w, h) => { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 10; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w / 2, h / 2, 50 + i * 30, i, i + 3.6); x.stroke(); } });
  const swirls = sw.map(() => { const m = new T.Mesh(new T.PlaneGeometry(1.2, 1.2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: swirlT, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 2; hidden(m); root.add(m); skip.push(m); return m; });
  // the ruler (yellow, with ticks) and its label
  const rulerT = canvasTex(T, 512, 64, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.lineWidth = 4; for (let i = 1; i < 32; i++) { const u = i * w / 32; x.beginPath(); x.moveTo(u, 3); x.lineTo(u, i % 4 ? 18 : 32); x.stroke(); } });
  const ruler = new T.Mesh(new T.PlaneGeometry(1, 0.12).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: rulerT, transparent: true, depthWrite: false, toneMapped: false })); ruler.renderOrder = 7; hidden(ruler); root.add(ruler); skip.push(ruler);
  const SWAY = (i, t) => 0.04 * Math.sin(t * 2.3 + i * 1.7);
  const posOf = (i, t, tight, spin) => { const R = lerp(2.4, 1.3, tight), a = i / 8 * TAU + spin + SWAY(i, t) * 0.3; return V(Math.sin(a) * R, 0.03, Math.cos(a) * R * 1.0); };
  root.userData = { kind: 'formationTop', skipTone: skip, fog: ['#bfe8f8', 40, 200], noClouds: true, swimmers: sw, ruler,
    update(t, s, o = {}) { const tight = o.tight ?? 1, spin = (o.spin ?? 0), rk = o.ruler ?? 0, kk = o.kick ?? 0;
      floats.position.y = 0.01 * Math.sin(t * 2);
      sw.forEach((m, i) => { const p = posOf(i, t, tight, spin); m.position.copy(p); m.position.y = 0.03 + i * 0.002; const a = Math.atan2(p.x, p.z); m.rotation.y = a; m.scale.setScalar(1 + 0.03 * Math.sin(t * 6 + i));
        const w = swirls[i]; w.visible = kk > 0.01; w.position.copy(p).multiplyScalar(1.0); w.position.y = 0.02; w.rotation.y = -t * 5 - i; w.scale.setScalar(0.6 + kk * 0.7); w.material.opacity = kk; });
      // ruler between swimmer 0 and 1 heads (head ~0.08 m toward centre from the card centre)
      const [p0, p1] = o.pair || [4, 5], a0 = posOf(p0, t, tight, spin), a1 = posOf(p1, t, tight, spin), h0 = a0.clone().multiplyScalar(1 - 0.13 / a0.length()), h1 = a1.clone().multiplyScalar(1 - 0.13 / a1.length());
      ruler.visible = rk > 0.01; const mid = h0.clone().add(h1).multiplyScalar(0.5), d = h1.clone().sub(h0); ruler.position.copy(mid); ruler.position.y = 0.06; ruler.rotation.y = -Math.atan2(d.z, d.x); ruler.scale.set(Math.max(1e-3, d.length() * 0.62 * rk), 1, 1 + 0.6 * rk);
      root.userData.marks.ruler = mid; },
    marks: { centre: V(0, 0, 0), ruler: V(0, 0, 0) }, cams: { top: { p: V(0, 12, 0.6), l: V(0, 0, 0) } } };
  return root; }
