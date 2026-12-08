// WW2 Pacific sets and props for the Ricks look (ep 031 "pianos from the sky": Steinway's Victory Vertical G.I. piano).
// A muddy jungle camp in the rain (olive wall tents with flies, pup tents, sandbags, a wooden mess hut, duckboards over
// glossy mud, puddles that ripple, palms and jungle walls, rain streaks) with a sunset option after the rain; a C-47-like
// twin-engine cargo plane (olive drab over grey, one white star on blue, no other markings); a wooden supply crate on a
// billowing, swinging parachute; the landed crate whose front panel falls away (splinters); mud-splash geometry; the
// olive-drab army upright piano (plain gold serif "STEINWAY" on the fallboard, handles under the keybed, playable keys);
// a tuning-kit tin; sheet music; a crowbar; a tin mug; a wet sock; GI and cook outfits for sticky characters (the M1
// helmet is hats.js 'm1'; the cook's apron is costume.apron in sticky.js); music-note sprites; drips.
// Same recipe as arctic.js: painted textures with relief (kit.js paint), bevelled shapes with baked ink normals
// (interiors.js makeKit), MeshStandard materials (tone.js wraps them). 1 unit = 1 m, y up. Every update is a pure
// function of t (frames render out of order on 8 machines).
//
//   import * as WAR from '../../prototypes/ricks-look/war.js';
//   const W = X.addSet('camp', WAR.jungleCamp(THREE, {}));   // indoor-lit (own sky dome, clouds and light; see LIGHT)
//     origin = the clearing centre (y = 0). Camera "front" looks from +z toward -z: the mess hut is at the back (-z),
//     tents line both sides, the jungle wall rings the clearing at 22-60 m, palms everywhere.
//     W.userData.cam = camera   (set once: the rain, sky dome and clouds follow it)
//     SHOT OPTIONS read by update(t, s) (put them in the shot's options, next to place):
//       sky:  0 rain (bright overcast) .. 1 sunset after the rain (fractions blend), or (t) -> phase. Default 0.
//       rain: rain streak level 0..1 or (t) -> level (default 1 - sky). ripples follow it.
//       sun:  Vector3 toward the sun for this shot (tone.js rake; default the phase's sun)
//       lamps: lantern level 0..1 (default 1)
//       hideCrates: true hides the static crate stack by the mess hut (clean backgrounds)
//     marks (set-local Vector3): land (where the supply crate lands), open (where it is dragged and opened; the piano
//       stands here facing +z), hut (mess hut front), tents [...] (door fronts), pups [...], fly (YOU's spot under the
//       first tent's fly, facing +z), line (washing line mid), path [...] (duckboard centre line), puddles [[x, z, r]],
//       crowd (sing-along centre, = open)
//     userData: indoor, light, sunDir, lamps, skipTone, fog, noClouds, update, marks, cams, ground (heightAt(x, z))
//   WAR.LIGHT.rain / sunset: tone.js-style presets for the indoor path; WAR.lightAt(THREE, phase)
//   WAR.c47(THREE, {}) -> Group: nose +z, centre of the fuselage at the origin, span 29 m along x, length 19.5 m.
//     userData.update(t) spins the props (pure in t)
//   WAR.supplyDrop(THREE, {}) -> Group: a crate (WAR.crate) hanging under a parachute.
//     drop.userData.set(t, { at: Vector3 (crate bottom centre, parent space), swing: amplitude 0..1, billow: 0..1,
//       collapse: 0..1 (after landing: the canopy sags, slides off to +x and lies flat beside the crate) })
//     drop.userData.crate is the crate Group (its front panel can open after landing too). L = 8.6 m crate-to-canopy-top
//   WAR.crate(THREE, {}) -> Group 1.62 x 1.3 x 0.86 m, origin bottom centre, front +z (stencilled arrows, rope sling).
//     userData.open(k) 0 closed .. 1 the front panel lies flat on the ground in front (hinged at its bottom edge, with a
//     small bounce); userData.splinters(age) wood shards burst from the top front edge (age s since the crack; <0 hides)
//     userData.sling(on) shows the rope sling on top
//   WAR.mudSplash(THREE, { seed, color }) -> Group: userData.set(age, size): a crown of mud, 22 flying blobs and a splat
//     left on the ground (age in s since impact; < 0 hides). Origin at the impact point on the ground.
//   WAR.armyPiano(THREE, {}) -> Group: olive-drab upright, 1.37 w x 1.02 h x 0.6 d, origin floor centre, front +z.
//     userData.play(t, level, seed): keys go down (pure in t); userData.keyY (key top), userData.keyZ (key front z),
//     userData.keyX(i) x of white key i (0..51); userData.marks { seat (where the player sits, front), handL, handR }
//   WAR.pianoStool(THREE) -> Group (seat 0.5 m high)
//   WAR.tuningKit(THREE, {}) -> Group: olive tin 0.36 x 0.09 x 0.22 with a tuning hammer, felt mutes, rubber wedges and
//     a booklet; userData.lid(k) 0 shut .. 1 open (lid hinged at the back). origin bottom centre, front +z
//   WAR.sheetMusic(THREE) -> Group: two printed pages 0.44 x 0.31, faces +z, origin centre (rotate z by PI = upside down)
//   WAR.crowbar(THREE) -> Group: origin at the grip, shaft along +y (claw end up), 0.8 m
//   WAR.tinMug(THREE) -> Group: GI canteen cup, origin bottom centre
//   WAR.sock(THREE) -> Group: a wet olive sock hanging from its origin along -y; userData.twist(a)
//   WAR.giSpec(seed, o) / WAR.cookSpec(seed, o) -> makeSticky specs (olive HBT uniform, webbing belt, boots, M1 helmet;
//     the cook: white apron, white cook's cap). o.color, o.extra (merged in), o.helmet false = bare head
//   WAR.noteStream(THREE, { n, seed }) -> Group of music-note sprites; userData.update(t, at (Vector3 parent space),
//     level 0..1, { rise, spread, size, rate }) notes float up and fade (pure in t)
//   WAR.drips(THREE, { n }) -> Group: userData.update(t, points [Vector3...], level, { fall }) water drops falling
//     from each point (pure in t)
//   WAR.rainField(THREE, { n, box, len, wid, speed, opacity }) -> Mesh (GPU rain streaks anchored to the world):
//     userData.update(t, centre, level)
//   WAR.wallTent / pupTent / sandbagWall / messHut / duckboard / bananaPlant / oilDrum (THREE, o) -> Group: camp pieces

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as N from './nature.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 5.1, y * 2.03 + 1.7) * 0.3 + vnoise(x * 4.1 + 9.2, y * 4.1 + 3.3) * 0.15;
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const fract = (x) => x - Math.floor(x);
function canvasTex(T, w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noFx = (o) => { o.traverse(q => { q.userData.noCheck = true; q.userData.noDepth = true; q.userData.noFit = true; q.userData.inkClass = 'hidden'; q.castShadow = false; q.receiveShadow = false; if (q.isMesh) q.raycast = () => {}; }); return o; };

// ================================================================ LIGHT =============================================
// indoor-path presets (the page: TN.set(light); hemi / sun / fill / fog / lamps / envI / exp from light.env; head tint).
// Rain is BRIGHT overcast (george: vibrant, never murky): lush saturated greens (albSat > 1), soft shadow, silver sky,
// warm lanterns on top. Sunset: low gold sun, violet shade, orange-pink sky.
export const LIGHT = {
  rain: { tone: { lit: [1.42, 1.46, 1.38], shade: [0.66, 0.74, 0.82], lift: [0.01, 0.02, 0.03], term: 0.34, lambert: 0.3, sideK: 0.86, spec: 0.55, albSat: 1.16 }, head: [0.97, 0.99, 1.0],
    env: { hemi: ['#e2ecf2', '#6c7a4c', 1.35], sun: ['#f2f6ff', 1.7], fill: 0.4, lamps: 1, envI: 0.32, fog: ['#b8c8c6', 26, 260], exp: 1.0 },
    sky: { top: '#5d84aa', mid: '#a4bccc', horizon: '#e2e8dc', glow: '#fff6e0', clouds: { lit: '#f4f6f6', mid: '#ccd4dc', under: '#94a2b4', rim: '#ffffff', haze: '#c8d4dc' }, puddle: ['#b4cad8', '#dce8f2'], sunEl: 50, sunAz: [-0.45, 0.55] } },
  sunset: { tone: { lit: [1.72, 1.16, 0.74], shade: [0.62, 0.48, 0.6], lift: [0.05, 0.03, 0.035], term: 0.12, lambert: 0.3, sideK: 0.84, spec: 0.35, albSat: 1.06 }, head: [1, 0.87, 0.74],
    env: { hemi: ['#ffd4ac', '#8a6656', 1.25], sun: ['#ffb46e', 2.3], fill: 0.34, lamps: 1, envI: 0.22, fog: ['#f4b47e', 30, 320], exp: 1.0 },
    sky: { top: '#3d4ea0', mid: '#de8aa0', horizon: '#ffae5a', glow: '#ffd27a', clouds: { lit: '#ffd8a4', mid: '#f2a08c', under: '#9c6c9c', rim: '#fff2c8', haze: '#f0b0a0' }, puddle: ['#f6a46a', '#ffc890'], sunEl: 7, sunAz: [-0.35, -0.94] } },
};
function mixAny(T, a, b, k) { if (typeof a === 'number') return lerp(a, b ?? a, k); if (typeof a === 'string') { if (a[0] !== '#' || !b) return a; return '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString(); }
  if (Array.isArray(a)) return a.map((x, i) => mixAny(T, x, b?.[i], k)); const o = {}; for (const key in a) o[key] = mixAny(T, a[key], b?.[key], k); for (const key in b || {}) if (!(key in o)) o[key] = b[key]; return o; }
export function lightAt(T, ph) { return mixAny(T, LIGHT.rain, LIGHT.sunset, clamp(ph)); }
const sunVec = (T, L) => { const e = L.sunEl * Math.PI / 180, [ax, az] = L.sunAz, h = Math.hypot(ax, az); return new T.Vector3(ax / h * Math.cos(e), Math.sin(e), az / h * Math.cos(e)).normalize(); };

// ================================================================ MATERIALS =========================================
function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  // olive canvas: weave, water stains, darker seams
  const canvasT = (base, seed) => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 120, [sh(base, 0.84), sh(base, 1.1)], 0.05, 0.12, 20, 90);
    for (let i = 0; i < w; i += 4) { x.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.03})`; x.fillRect(i, 0, 1, h); hx.fillStyle = 'rgba(100,100,100,.3)'; hx.fillRect(i, 0, 1, h); }
    for (let j = 0; j < h; j += 4) { x.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.02})`; x.fillRect(0, j, w, 1); }
    for (let i = 0; i < 6; i++) { const u = r() * w, g = x.createLinearGradient(0, h * 0.4, 0, h); g.addColorStop(0, rgba(sh(base, 0.7), 0)); g.addColorStop(1, rgba(sh(base, 0.7), 0.35)); x.fillStyle = g; x.fillRect(u, h * 0.4, 30 + r() * 60, h * 0.6); }
    x.strokeStyle = rgba(sh(base, 0.6), 0.6); x.lineWidth = 5; for (const v of [0.33, 0.66]) { x.beginPath(); x.moveTo(0, v * h); x.lineTo(w, v * h); x.stroke(); hx.strokeStyle = '#555'; hx.lineWidth = 6; hx.beginPath(); hx.moveTo(0, v * h); hx.lineTo(w, v * h); hx.stroke(); } }, { strength: 1.6 });
  const burlap = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(21); x.fillStyle = '#c4a870'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(90,60,20,${0.08 + r() * 0.08})`; x.fillRect(i, 0, 1, h); x.fillRect(0, i, w, 1); hx.fillStyle = '#6a6a6a'; hx.fillRect(i, 0, 1, h); hx.fillRect(0, i, w, 1); }
    K.blotch(x, w, h, r, 40, ['rgb(120,84,40)', 'rgb(220,196,140)'], 0.08, 0.18, 10, 50); }, { strength: 1.8 });
  const mud = K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(44); x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 260, ['rgb(170,160,150)', 'rgb(255,255,255)', 'rgb(210,200,190)'], 0.12, 0.3, 10, 70);
    for (let i = 0; i < 1400; i++) { const u = r() * w, v = r() * h, s = 2 + r() * 7; x.fillStyle = `rgba(${r() < 0.5 ? '90,80,70' : '255,250,240'},${0.15 + r() * 0.25})`; x.beginPath(); x.ellipse(u, v, s, s * 0.7, r() * 3, 0, TAU); x.fill();
      hx.fillStyle = r() < 0.5 ? '#9a9a9a' : '#606060'; hx.beginPath(); hx.ellipse(u, v, s, s * 0.7, 0, 0, TAU); hx.fill(); }
    for (let i = 0; i < 60; i++) { const v = r() * h, u = r() * w, l = 100 + r() * 300; hx.strokeStyle = 'rgba(50,50,50,.5)'; hx.lineWidth = 6 + r() * 8; hx.beginPath(); hx.moveTo(u, v); hx.quadraticCurveTo(u + l / 2, v + (r() - 0.5) * 40, u + l, v + (r() - 0.5) * 20); hx.stroke(); } }, { strength: 2.4, rx: 1, ry: 1 });
  const olivePaint = (base, seed) => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 80, [sh(base, 0.9), sh(base, 1.08)], 0.05, 0.1, 20, 80);
    for (let i = 0; i < 300; i++) { x.strokeStyle = rgba(r() < 0.5 ? sh(base, 0.88) : sh(base, 1.1), 0.12); x.lineWidth = 2 + r() * 5; const u = r() * w, v = r() * h; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 20 + r() * 60, v + (r() - 0.5) * 6); x.stroke(); hx.strokeStyle = 'rgba(150,150,150,.3)'; hx.lineWidth = 3; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u + 40, v); hx.stroke(); }
    for (let i = 0; i < 30; i++) { x.fillStyle = rgba(sh(base, 0.55), 0.5); x.beginPath(); x.ellipse(r() * w, r() * h, 2 + r() * 4, 1 + r() * 3, r() * 3, 0, TAU); x.fill(); } }, { strength: 1.2 });
  const thatch = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(33); x.fillStyle = '#b8934a'; x.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) { const y0 = row * h / 8; for (let i = 0; i < 260; i++) { const u = r() * w, l = h / 8 * (1.1 + r() * 0.5); x.strokeStyle = r() < 0.5 ? `rgba(120,86,36,${0.4 + r() * 0.3})` : `rgba(226,196,120,${0.4 + r() * 0.4})`; x.lineWidth = 2 + r() * 3; x.beginPath(); x.moveTo(u, y0); x.lineTo(u + (r() - 0.5) * 8, y0 + l); x.stroke();
        hx.strokeStyle = r() < 0.5 ? '#505050' : '#b0b0b0'; hx.lineWidth = 3; hx.beginPath(); hx.moveTo(u, y0); hx.lineTo(u, y0 + l); hx.stroke(); }
      x.fillStyle = 'rgba(60,40,16,.35)'; x.fillRect(0, y0 + h / 8 - 6, w, 6); } }, { strength: 2.2 });
  const corr = K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#9aa0a2'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 16) { const g = x.createLinearGradient(i, 0, i + 16, 0); g.addColorStop(0, '#7a8084'); g.addColorStop(0.5, '#c4cace'); g.addColorStop(1, '#7a8084'); x.fillStyle = g; x.fillRect(i, 0, 16, h);
      const gh = hx.createLinearGradient(i, 0, i + 16, 0); gh.addColorStop(0, '#404040'); gh.addColorStop(0.5, '#c0c0c0'); gh.addColorStop(1, '#404040'); hx.fillStyle = gh; hx.fillRect(i, 0, 16, h); }
    const r = K.rng(5); for (let i = 0; i < 20; i++) { x.fillStyle = `rgba(160,80,30,${0.12 + r() * 0.2})`; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 20, 4 + r() * 12, 0, 0, TAU); x.fill(); } }, { strength: 1.5 });
  return {
    canvas: X(canvasT('#7a8a3e', 5), { roughness: 0.85, side: T.DoubleSide }), canvasD: X(canvasT('#66753a', 9), { roughness: 0.85, side: T.DoubleSide }), canvasIn: S({ color: '#2e3820', roughness: 1, side: T.DoubleSide }),
    burlap: X(burlap, { roughness: 0.95 }),
    ground: X(mud, { vertexColors: true, roughness: 0.42 }),
    wood: X(K.planks(T, { base: '#a8784a', n: 6, seed: 61, butt: false, w: 512, h: 512 }), { roughness: 0.7 }), woodD: X(K.planks(T, { base: '#7a5230', n: 4, seed: 64, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.6 }),
    duck: X(K.planks(T, { base: '#9a7a52', n: 4, seed: 66, butt: false, nails: true, w: 512, h: 512 }), { roughness: 0.45 }),
    crateW: X(K.planks(T, { base: '#c4955a', n: 5, seed: 71, butt: false, nails: true, w: 512, h: 512 }), { roughness: 0.75 }), crateF: X(K.planks(T, { base: '#9c6c3c', n: 2, seed: 73, butt: false, nails: true, w: 256, h: 256 }), { roughness: 0.75 }),
    olive: X(olivePaint('#6c7a36', 81), { roughness: 0.5 }), oliveD: X(olivePaint('#56632c', 83), { roughness: 0.55 }), grey: X(olivePaint('#a4ab98', 85), { roughness: 0.55 }),
    thatch: X(thatch, { roughness: 0.95 }), corr: X(corr, { roughness: 0.4, metalness: 0.3 }),
    steel: S({ color: '#9aa2a8', roughness: 0.35, metalness: 0.7 }), iron: S({ color: '#3a3c40', roughness: 0.5, metalness: 0.5 }), brass: S({ color: '#e0b04a', roughness: 0.3, metalness: 0.7 }),
    white: S({ color: '#f4f1e8', roughness: 0.7 }), red: S({ color: '#d43a2a', roughness: 0.5 }), cream: S({ color: '#efe4c8', roughness: 0.85 }), rope: S({ color: '#c4a46a', roughness: 0.9 }),
    black: S({ color: '#1c1c22', roughness: 0.4 }), glass: S({ color: '#24344a', roughness: 0.12, metalness: 0.5 }), felt: S({ color: '#c8322e', roughness: 1 }), rubber: S({ color: '#2a2a2c', roughness: 0.9 }),
    lamp: new T.MeshStandardMaterial({ color: '#ffe6a8', emissive: '#ffb84a', emissiveIntensity: 2.2, roughness: 0.4 }),
    ink: new T.MeshBasicMaterial({ color: '#17121c' }),
  }; }); }

// ================================================================ CAMP PIECES =======================================
// wall tent: walls 1.45 m, ridge 2.7 m, w x d (default 3.2 x 4.2), door at +z with the flaps tied back; a fly (second sheet)
// over the roof that runs out over the door as an awning on two poles. Origin = floor centre.
export function wallTent(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'wallTent'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const w = o.w ?? 3.2, d = o.d ?? 4.2, hw = 1.45, hr = 2.7, aw = o.awning ?? 1.8;
  // walls
  k.box(0.04, hw, d, M.canvas, -w / 2, hw / 2, 0, { r: 0.01, uv: 1.6 }); k.box(0.04, hw, d, M.canvas, w / 2, hw / 2, 0, { r: 0.01, uv: 1.6 });
  // back gable (wall + triangle)
  const gable = (z, door) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hw); s.lineTo(0, hr); s.lineTo(-w / 2, hw); s.closePath();
    if (door) { const hole = new T.Path(); hole.moveTo(-0.55, 0); hole.lineTo(0.55, 0); hole.lineTo(0.42, 1.95); hole.lineTo(-0.42, 1.95); hole.closePath(); s.holes.push(hole); }
    k.ext(s, 0.04, M.canvas, 0, 0, z, { bevel: 0.006, uv: 1.6 }); };
  gable(-d / 2, false); gable(d / 2, true);
  // dark interior behind the door + a cot
  k.box(w - 0.1, 0.02, d - 0.1, M.canvasIn, 0, 0.02, 0, { r: 0 }); { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hw); s.lineTo(0, hr); s.lineTo(-w / 2, hw); s.closePath(); k.ext(s, 0.02, M.canvasIn, 0, 0, -d / 2 + 0.05, { bevel: 0 }); }
  k.box(0.75, 0.06, 1.9, M.canvas, -w / 2 + 0.55, 0.45, -0.3, { r: 0.02 }); for (const z of [-1.1, 0.5]) k.box(0.7, 0.4, 0.04, M.woodD, -w / 2 + 0.55, 0.22, z, { r: 0.01 });
  k.box(0.6, 0.05, 1.7, M.oliveD, -w / 2 + 0.55, 0.5, -0.3, { r: 0.02 });
  // tied-back door flaps (rolled canvas either side of the door)
  for (const sx of [-1, 1]) k.cyl(0.09, 0.11, 1.8, M.canvasD, sx * 0.66, 0.95, d / 2 + 0.05, { seg: 10, rot: [0, 0, sx * 0.08] });
  // roof: two sagging sheets (eaves overhang 0.2)
  // a roof sheet from the ridge (x 0, y yr) down to the eave (x sx * xe, y ye), length len along z centred on z0, sagging between the poles
  const roofSheet = (sx, yr, xe, ye, len, z0, mat) => { const g = new T.PlaneGeometry(1, 1, 16, 6), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = uv.getY(i), z = z0 + (u - 0.5) * len, sag = 0.07 * Math.sin(v * Math.PI) * (0.55 + 0.45 * Math.cos((u - 0.5) * TAU * 2));
      p.setXYZ(i, sx * xe * (1 - v), lerp(ye, yr, v) - sag, z); uv.setXY(i, u * len / 1.6, v * Math.hypot(xe, yr - ye) / 1.6); }
    g.computeVertexNormals(); return k.mesh(g, mat, 0, 0, 0, { ink: 'none' }); };
  for (const sx of [-1, 1]) roofSheet(sx, hr + 0.01, w / 2 + 0.22, hw - 0.1, d + 0.12, 0, M.canvas);
  // the fly: higher, longer, out over the door as an awning
  const flyLen = d + 0.5 + aw, flyZ = (aw - 0.5) / 2 + 0.25; for (const sx of [-1, 1]) roofSheet(sx, hr + 0.26, w / 2 + 0.42, hw + 0.2, flyLen, flyZ, M.canvasD);
  k.cyl(0.05, 0.05, flyLen, M.woodD, 0, hr + 0.26, (aw - 0.5) / 2 + 0.25, { rot: [Math.PI / 2, 0, 0], seg: 8 });
  for (const sx of [-1, 1]) k.cyl(0.04, 0.045, hw + 0.24, M.woodD, sx * (w / 2 + 0.38), (hw + 0.24) / 2, d / 2 + aw - 0.1, { seg: 8 });
  // guy ropes and pegs along the sides
  for (const sx of [-1, 1]) for (const z of [-d / 2 + 0.4, 0, d / 2 - 0.4]) { const a = V(sx * (w / 2 + 0.2), hw + 0.05, z), b = V(sx * (w / 2 + 1.1), 0.05, z); k.tube([[a.x, a.y, a.z], [b.x, b.y, b.z]], 0.008, M.rope, { segs: 2, radial: 4, cast: false }); k.box(0.04, 0.25, 0.04, M.woodD, b.x, 0.08, b.z, { r: 0.005 }); }
  // a lantern hanging under the awning
  const lantern = k.group(0.5, hr - 0.15, d / 2 + aw * 0.55); k.cyl(0.07, 0.07, 0.16, M.lamp, 0, -0.35, 0, { p: lantern, seg: 10 }); k.cyl(0.085, 0.085, 0.03, M.oliveD, 0, -0.26, 0, { p: lantern, seg: 10 }); k.cyl(0.085, 0.085, 0.03, M.oliveD, 0, -0.44, 0, { p: lantern, seg: 10 });
  k.cyl(0.005, 0.005, 0.25, M.iron, 0, -0.13, 0, { p: lantern, seg: 4 });
  root.userData.lamp = V(0.5, hr - 0.5, d / 2 + aw * 0.55); root.userData.door = V(0, 0, d / 2 + 0.3); root.userData.fly = V(0, 0, d / 2 + aw * 0.6); root.userData.flyEdge = { y: hw + 0.22, z: d / 2 + aw - 0.1, x0: -w / 2 - 0.35, x1: w / 2 + 0.35 };
  return root; }
// two-man pup tent (low A-frame), origin floor centre, door +z
export function pupTent(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'pupTent'; const k = makeKit(T, root);
  const w = 1.6, h = 1.1, d = 2.2; const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  k.ext(s, d, M.canvas, 0, 0, 0, { bevel: 0.01, uv: 1.2 }); const door = new T.Shape(); door.moveTo(-0.4, 0); door.lineTo(0.4, 0); door.lineTo(0, 0.85); door.closePath(); k.ext(door, 0.02, M.canvasIn, 0, 0.01, d / 2 + 0.005, { bevel: 0 });
  k.cyl(0.03, 0.03, h + 0.15, M.woodD, 0, (h + 0.15) / 2, d / 2 + 0.05, { seg: 6 }); return root; }
// a wall of sandbags: n bags per course, courses rows, along x, origin bottom centre
export function sandbagWall(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'sandbags'; const k = makeKit(T, root), r = K.rng(o.seed ?? 3);
  const n = o.n ?? 6, rows = o.rows ?? 3, bw = 0.62, bh = 0.2, bd = 0.36;
  for (let j = 0; j < rows; j++) for (let i = 0; i < n - (j % 2); i++) { const x = (i - (n - 1) / 2 + (j % 2) * 0.5) * bw * 0.96 + (r() - 0.5) * 0.03;
    const m = k.box(bw, bh, bd, M.burlap, x, bh / 2 + j * bh * 0.88, (r() - 0.5) * 0.04, { r: 0.085, rot: [0, (r() - 0.5) * 0.08, (r() - 0.5) * 0.04] }); m.scale.y = 0.9 + r() * 0.15;
    k.box(0.05, bh * 0.7, 0.2, M.burlap, x + bw / 2 - 0.02, bh / 2 + j * bh * 0.88, 0, { r: 0.02 }); }
  return root; }
// wooden mess hut on low stilts with a thatched roof, an open serving front with a counter, a stove pipe, pots, a lantern.
// Origin floor centre, open front +z. 5 x 3.6 m.
export function messHut(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'messHut'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const w = 5, d = 3.6, fl = 0.35, wh = 2.3, rh = 3.6;
  k.box(w + 0.2, 0.12, d + 0.2, M.wood, 0, fl, 0, { uv: 1.2 }); for (const x of [-w / 2, 0, w / 2]) for (const z of [-d / 2, d / 2]) k.box(0.18, fl, 0.18, M.woodD, x, fl / 2, z, { r: 0.01 });
  k.box(w, wh, 0.08, M.wood, 0, fl + wh / 2, -d / 2, { uv: 1.2 }); for (const sx of [-1, 1]) k.box(0.08, wh, d, M.wood, sx * w / 2, fl + wh / 2, 0, { uv: 1.2 });
  // front: low half wall + counter, posts
  k.box(w, 0.95, 0.08, M.wood, 0, fl + 0.48, d / 2, { uv: 1.2 }); k.box(w + 0.1, 0.08, 0.5, M.woodD, 0, fl + 1.0, d / 2 + 0.1, { uv: 1 });
  for (const x of [-w / 2, -w / 6, w / 6, w / 2]) k.box(0.14, wh, 0.14, M.woodD, x, fl + wh / 2, d / 2, { r: 0.01 });
  k.box(w + 0.1, 0.18, 0.16, M.woodD, 0, fl + wh, d / 2, { r: 0.01 });
  // gable triangles + thatch roof (two slopes, big overhang)
  for (const z of [-d / 2, d / 2]) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, rh - wh); s.closePath(); k.ext(s, 0.06, M.wood, 0, fl + wh, z, { bevel: 0.005, uv: 1 }); }
  const ov = 0.7, L = Math.hypot(w / 2 + ov, rh - wh + 0.3), a = Math.atan2(rh - wh + 0.3, w / 2 + ov);
  for (const sx of [-1, 1]) { const m = k.box(L, 0.22, d + 2 * ov, M.thatch, sx * (w / 4 + ov / 2 - 0.1), fl + (rh + wh - 0.3) / 2 + 0.08, 0, { r: 0.06, uv: [1.6, 1.6] }); m.rotation.z = -sx * a; }
  k.box(0.3, 0.26, d + 2 * ov + 0.1, M.thatch, 0, fl + rh + 0.08, 0, { r: 0.1 });
  // inside: dark back, stove, pipe, pots, shelf with tins
  k.box(w - 0.2, wh - 0.1, 0.02, M.canvasIn, 0, fl + wh / 2, -d / 2 + 0.06, { r: 0 });
  k.box(1.2, 0.85, 0.7, M.iron, -1.2, fl + 0.43, -d / 2 + 0.6, { r: 0.03 }); k.cyl(0.09, 0.09, rh + 0.6, M.iron, -1.6, fl + (rh + 0.6) / 2, -d / 2 + 0.45, { seg: 10 });
  for (const [x, r] of [[-1.45, 0.2], [-0.95, 0.16]]) { k.cyl(r, r * 0.92, r * 1.1, M.steel, x, fl + 0.86 + r * 0.55, -d / 2 + 0.6, { seg: 16 }); }
  k.box(2.2, 0.05, 0.35, M.woodD, 1.1, fl + 1.55, -d / 2 + 0.25, { r: 0.01 }); { const r = K.rng(4); for (let i = 0; i < 8; i++) k.cyl(0.07, 0.07, 0.16 + r() * 0.06, [M.olive, M.red, M.steel, M.cream][i % 4], 0.2 + i * 0.25, fl + 1.66, -d / 2 + 0.25, { seg: 10 }); }
  // counter top: a big pot, ladle, stack of trays, mugs
  k.cyl(0.24, 0.22, 0.3, M.steel, -1.4, fl + 1.2, d / 2 + 0.1, { seg: 18 }); k.box(0.5, 0.1, 0.36, M.steel, 0.4, fl + 1.09, d / 2 + 0.1, { r: 0.01 });
  for (const x of [1.2, 1.4, 1.6]) k.cyl(0.05, 0.045, 0.1, M.steel, x, fl + 1.1, d / 2 + 0.12, { seg: 10 });
  // steps
  k.box(1.2, 0.12, 0.4, M.woodD, 0, 0.12, d / 2 + 0.55, { r: 0.01 });
  // lantern under the eaves
  const ln = k.group(1.6, fl + wh - 0.1, d / 2 + 0.35); k.cyl(0.08, 0.08, 0.18, M.lamp, 0, -0.3, 0, { p: ln, seg: 10 }); k.cyl(0.095, 0.095, 0.03, M.oliveD, 0, -0.2, 0, { p: ln, seg: 10 });
  // a hand-painted sign board (no words): a big fork-and-spoon pictogram
  { const tx = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#e6d6a8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a3a1a'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = '#3a2a1a';
      x.fillRect(w / 2 - 50, 30, 10, 70); for (const dx of [-62, -50, -38]) x.fillRect(w / 2 + dx, 22, 5, 28); x.beginPath(); x.ellipse(w / 2 + 45, 42, 16, 22, 0, 0, TAU); x.fill(); x.fillRect(w / 2 + 41, 55, 9, 50); });
    const m = new T.Mesh(new T.PlaneGeometry(1.1, 0.55), new T.MeshStandardMaterial({ map: tx, roughness: 0.8 })); m.position.set(0, fl + wh + 0.4, d / 2 + 0.09); root.add(m); }
  root.userData.lamp = V(1.6, fl + wh - 0.4, d / 2 + 0.35); root.userData.front = V(0, 0, d / 2 + 0.9); return root; }
// one duckboard: two rails and slats across, len along z, origin centre on the ground
export function duckboard(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'duckboard'; const k = makeKit(T, root), len = o.len ?? 2.4, w = o.w ?? 0.75, r = K.rng(o.seed ?? 1);
  for (const sx of [-1, 1]) k.box(0.07, 0.07, len, M.woodD, sx * (w / 2 - 0.08), 0.035, 0, { r: 0.008 });
  for (let z = -len / 2 + 0.06; z < len / 2; z += 0.15) k.box(w, 0.03, 0.1, M.duck, (r() - 0.5) * 0.03, 0.085, z, { r: 0.006, rot: [0, (r() - 0.5) * 0.04, 0] });
  return root; }
export function oilDrum(T, o = {}) { const M = mats(T), root = new T.Group(); const k = makeKit(T, root); k.cyl(0.29, 0.29, 0.88, o.grey ? M.grey : M.olive, 0, 0.44, 0, { seg: 22 });
  for (const y of [0.2, 0.68]) k.cyl(0.3, 0.3, 0.04, M.oliveD, 0, y, 0, { seg: 22 }); k.cyl(0.04, 0.04, 0.02, M.steel, 0.15, 0.89, 0.08, { seg: 8 }); return root; }
// banana plant: a short trunk and 6-9 big paddle leaves (bright green, split edges), origin base
export function bananaPlant(T, o = {}) { const root = new T.Group(); root.name = 'banana'; const r = K.rng(o.seed ?? 2), s = o.s ?? 1;
  const tex = cache(T, 'bananaLeaf', () => canvasTex(T, 128, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#3f9a2a'); g.addColorStop(0.45, '#7cc83a'); g.addColorStop(0.5, '#e2f08a'); g.addColorStop(0.55, '#7cc83a'); g.addColorStop(1, '#3f9a2a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(40,90,20,.35)'; x.lineWidth = 2; for (let v = 10; v < h; v += 14) { x.beginPath(); x.moveTo(w / 2, v); x.lineTo(0, v - 22); x.moveTo(w / 2, v); x.lineTo(w, v - 22); x.stroke(); }
    x.globalCompositeOperation = 'destination-out'; const rr = K.rng(9); for (let i = 0; i < 9; i++) { const v = 40 + rr() * (h - 80), sd = rr() < 0.5; x.beginPath(); x.moveTo(sd ? 0 : w, v); x.lineTo(w / 2 + (sd ? -6 : 6), v - 8); x.lineTo(sd ? 0 : w, v - 3); x.fill(); } }));
  const mat = cache(T, 'bananaMat', () => { const m = new T.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.6 }); K.foliageTint(T, m); return m; });
  const trunk = new T.Mesh(new T.CylinderGeometry(0.09 * s, 0.14 * s, 1.4 * s, 9), new T.MeshStandardMaterial({ color: '#7a9a44', roughness: 0.8 })); trunk.position.y = 0.7 * s; root.add(trunk);
  const n = 6 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const L = (1.4 + r() * 0.6) * s, W = 0.42 * s, g = new T.PlaneGeometry(W, L, 1, 8); g.translate(0, L / 2, 0); const p = g.attributes.position;
      const e0 = 0.35 + r() * 0.6; for (let v = 0; v < p.count; v++) { const y = p.getY(v), u = y / L, ang = e0 + u * u * 1.4; p.setXYZ(v, p.getX(v) * (0.5 + Math.sin(u * Math.PI) * 0.7), Math.sin(Math.PI / 2 - ang) * y * 0.9, Math.cos(Math.PI / 2 - ang) * y + p.getX(v) * 0.1 * Math.abs(p.getX(v)) * 0); }
      g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.position.y = 1.3 * s; m.rotation.y = i / n * TAU + r() * 0.5; m.castShadow = true; root.add(m); }
  return root; }

// jungle clump geometry (vertex-coloured, merged)
function clumpGeo(T, r, R, s = [1, 1, 1], detail = 1) { const g = new T.IcosahedronGeometry(R, detail), p = g.attributes.position, o = [r() * 50, r() * 50];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.3 * (fbm(x / R * 1.6 + o[0], z / R * 1.6 + y / R + o[1]) - 0.5) * 2; p.setXYZ(i, x * n * s[0], y * n * s[1] * (y < 0 ? 0.6 : 1), z * n * s[2]); }
  g.computeVertexNormals(); return g; }
const colorGeo = (T, g, c, k0 = 0.8, k1 = 1.1) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, col = new Float32Array(p.count * 3), cc = new T.Color(c);
  let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < p.count; i++) { y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); }
  for (let i = 0; i < p.count; i++) { const k = lerp(k0, k1, (p.getY(i) - y0) / Math.max(1e-6, y1 - y0)); col.set([cc.r * k, cc.g * k, cc.b * k], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); return g; };
function mergeList(T, list) { let n = 0; const gs = list.map(g => { g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals(); n += g.attributes.position.count; return g; });
  const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), Cc = new Float32Array(n * 3), UV = new Float32Array(n * 2); let o = 0;
  for (const g of gs) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); Nn.set(g.attributes.normal.array, o * 3); if (g.attributes.color) Cc.set(g.attributes.color.array, o * 3); else Cc.fill(1, o * 3, (o + c) * 3);
    if (g.attributes.uv) { const a = g.attributes.uv.array; for (let i = 0; i < c; i++) { UV[(o + i) * 2] = a[i * 2] * 3; UV[(o + i) * 2 + 1] = a[i * 2 + 1] * 2; } } o += c; }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(Nn, 3)); out.setAttribute('color', new T.BufferAttribute(Cc, 3)); out.setAttribute('uv', new T.BufferAttribute(UV, 2)); return out; }
function jungleMats(T) { return cache(T, 'jmats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
  const leaf = (base) => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(base.length * 13 + base.charCodeAt(2)); x.fillStyle = base; x.fillRect(0, 0, w, h); K.brushClumps(x, hx, w, h, r, { n: 170, tiers: [sh(base, 0.62), sh(base, 0.84), base, sh(base, 1.22), sh(base, 1.42)] }); }, { strength: 2.4 });
  const L = leaf('#5ab846'); const can = new T.MeshStandardMaterial({ map: L.map, normalMap: L.normalMap, normalScale: new T.Vector2(1.1, 1.1), vertexColors: true, roughness: 0.8 }); K.foliageTint(T, can);
  const trunk = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  return { can, trunk }; }); }

// ================================================================ SKY / RAIN / WATER ================================
// GPU rain: instanced streak quads whose positions are a pure function of uT, wrapped in a box round a centre that can
// move with the camera without the drops jumping (the lattice is anchored to the world).
// No lens pops (QA 031: a drop passing the lens drew a huge bright bar for one frame): streaks within o.near (3.2 m)
// of THIS frame's camera are culled, they fade in from there to near + o.nearFade (1.6 m), and each streak's screen size
// is clamped (o.maxW / o.maxL, in NDC units of the frame height: about 3 px wide and 80 px long at 1080x1920), so no
// single drop is more than a thin line. Everything is per instance (head and tail), so a streak never half-clips.
export function rainField(T, o = {}) { const n = o.n ?? 2600, box = o.box || [22, 14, 22];
  const base = new T.InstancedBufferGeometry(); base.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); base.setIndex([0, 1, 2, 0, 2, 3]);
  const seeds = new Float32Array(n * 4); const r = K.rng(o.seed ?? 7); for (let i = 0; i < n; i++) seeds.set([r(), r(), r(), r()], i * 4);
  base.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4)); base.instanceCount = n;
  const U = { uT: { value: 0 }, uC: { value: new T.Vector3() }, uB: { value: new T.Vector3(...box) }, uLen: { value: o.len ?? 0.55 }, uWid: { value: o.wid ?? 0.007 }, uSp: { value: o.speed ?? 9 }, uWind: { value: new T.Vector2(...(o.wind || [0.9, 0.4])) },
    uCol: { value: new T.Color(o.color || '#eef6ff') }, uOp: { value: o.opacity ?? 0.55 },
    uNear: { value: o.near ?? 3.2 }, uNearF: { value: o.nearFade ?? 1.6 }, uMaxW: { value: o.maxW ?? 0.0032 }, uMaxL: { value: o.maxL ?? 0.085 } };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide,
    vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
      attribute vec4 seed; uniform float uT, uLen, uWid, uSp, uNear, uNearF, uMaxW, uMaxL; uniform vec3 uC, uB; uniform vec2 uWind; varying float vY; varying float vA;
      void main(){ vec3 dir = normalize(vec3(uWind.x, -uSp, uWind.y)); float sp = uSp * (0.85 + 0.3 * seed.w);
        vec3 lo = uC - 0.5 * uB; vec3 q = seed.xyz * uB * 7.0 + dir * sp * uT; vec3 p = lo + mod(q - lo, uB);
        float L = uLen * (0.7 + 0.6 * seed.w), W = uWid * (1.0 + 0.6 * seed.w);
        // per-instance view depth of the head and the tail: cull near / behind the lens, fade in, clamp screen size
        float zh = -(viewMatrix * vec4(p, 1.0)).z, zt = -(viewMatrix * vec4(p - dir * L, 1.0)).z;
        float dmin = min(distance(cameraPosition, p), distance(cameraPosition, p - dir * L));
        float zn = min(zh, zt);
        vY = position.y; vec3 rel = (p - uC) / (0.5 * uB); vA = 1.0 - smoothstep(0.75, 1.0, max(abs(rel.x), max(abs(rel.y), abs(rel.z))));
        vA *= smoothstep(uNear, uNear + uNearF, dmin);
        if (zn < uNear || vA <= 0.0) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vA = 0.0;
#include <logdepthbuf_vertex>
          return; }
        float ndcPerM = projectionMatrix[1][1] / zn;            // NDC units per metre at the nearer end (an upper bound)
        W = min(W, uMaxW / ndcPerM); L = min(L, uMaxL / ndcPerM);
        vec3 side = normalize(cross(dir, normalize(cameraPosition - p)));
        vec3 wp = p - dir * (position.y * L) + side * (position.x * W);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
#include <logdepthbuf_vertex>
      }`,
    fragmentShader: `#include <logdepthbuf_pars_fragment>
      uniform vec3 uCol; uniform float uOp; varying float vY; varying float vA; void main(){
#include <logdepthbuf_fragment>
      float a = min(uOp, 0.7) * vA * (1.0 - vY) * smoothstep(0.0, 0.15, vY + 0.05); gl_FragColor = vec4(uCol, a); }` });
  const mesh = new T.Mesh(base, m); mesh.frustumCulled = false; mesh.renderOrder = 6; noFx(mesh); mesh.userData.U = U;
  mesh.userData.update = (t, centre, level) => { mesh.visible = level > 0.01; U.uT.value = t; U.uC.value.copy(centre); U.uOp.value = (o.opacity ?? 0.55) * level; };
  return mesh; }
// a puddle: a flat irregular disc of sky-coloured water (two-tone gradient, unlit) with a darker wet rim and ripple rings
function puddleMesh(T, r, rad, seed) { const g = new T.Group(); const R = K.rng(seed);
  const shape = (k) => { const s = new T.Shape(), n = 24; for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = rad * k * (1 + 0.22 * Math.sin(a * 2 + seed) + 0.12 * Math.sin(a * 5 + seed * 3)); const x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.7; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; };
  const rim = new T.Mesh(new T.ShapeGeometry(shape(1.18)).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#4a2e16', roughness: 0.2, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2 })); rim.position.y = 0.006; g.add(rim);
  const wt = cache(T, 'puddleTex', () => canvasTex(T, 256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#5e6e82'); g.addColorStop(0.45, '#c4d2de'); g.addColorStop(0.6, '#a4b6c6'); g.addColorStop(1, '#68788c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 6; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(20 + i * 40, 30 + i * 30); x.lineTo(90 + i * 40, 20 + i * 30); x.stroke(); } }));
  const wm = new T.MeshBasicMaterial({ map: wt, color: '#b4cad8', fog: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const wgeo = new T.ShapeGeometry(shape(1)); { const uv = wgeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (rad * 2.6) + 0.5, uv.getY(i) / (rad * 2.6) + 0.5); } const water = new T.Mesh(wgeo.rotateX(-Math.PI / 2), wm); water.position.y = 0.012; g.add(water);
  const rings = []; for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, fog: false })); g.add(m); rings.push({ m, x: (R() - 0.5) * rad * 1.1, z: (R() - 0.5) * rad * 0.7, ph: R(), sp: 0.9 + R() * 0.6 }); }
  noFx(g); g.userData.water = wm;
  g.userData.update = (t, lvl, cols) => { if (cols) wm.color.set(cols[1]);
    rings.forEach((q, i) => { const ph = fract(t * q.sp + q.ph); q.m.visible = lvl > 0.02; q.m.position.set(q.x, 0.016 + i * 0.0005, q.z); q.m.scale.setScalar(0.03 + 0.22 * ph * rad / 0.8); q.m.material.opacity = (1 - ph) * 0.85 * lvl; }); };
  return g; }
// rain hitting the mud: short-lived rings near a point (pure in t)
function groundRipples(T, n = 50) { const g = new T.Group(); const R = K.rng(17), list = [];
  for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.RingGeometry(0.7, 1, 18).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#e8eef2', transparent: true, depthWrite: false, fog: false })); g.add(m); list.push({ m, a: R(), b: R(), ph: R(), sp: 1.2 + R() }); }
  noFx(g); g.userData.update = (t, c, lvl, rad = 6, hAt = null) => { list.forEach((q) => { const cyc = Math.floor(t * q.sp + q.ph), ph = fract(t * q.sp + q.ph);
      const x = c.x + (h01(q.a * 91 + cyc * 1.7) - 0.5) * 2 * rad, z = c.z + (h01(q.b * 57 + cyc * 2.3) - 0.5) * 2 * rad; q.m.visible = lvl > 0.02;
      q.m.position.set(x, (hAt ? hAt(x, z) : 0) + 0.02, z); q.m.scale.setScalar(0.02 + 0.09 * ph); q.m.material.opacity = (1 - ph) * 0.6 * lvl; }); };
  return g; }

// ================================================================ THE CAMP ==========================================
export function jungleCamp(T, o = {}) {
  const M = mats(T), JM = jungleMats(T), root = new T.Group(); root.name = 'jungleCamp'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 31);
  const skip = [], lamps = [], upd = [];
  const LAND = V(1.2, 0, -2.4), OPEN = V(1.2, 0, -0.6);
  // ---- sky dome + own clouds (follow the camera) ----
  const sky = K.skyDome(T, { r: 1700 }); sky.userData.keep = true; sky.renderOrder = -10; sky.userData.noCheck = sky.userData.noFit = true; sky.userData.inkClass = 'hidden'; root.add(sky); skip.push(sky);
  const clouds = K.cloudSky(T, { seed: 41, n: [12, 14, 16], minEl: 4, maxEl: 26, hazeC: '#c8d4dc' }); clouds.userData.keep = true; root.add(clouds); skip.push(clouds);
  // ---- ground: clearing of glossy mud, grass round the edge, the jungle floor rising a little beyond ----
  const PUD = [[0.2, 3.4, 0.9], [-2.4, 0.4, 0.75], [3.4, -3.9, 0.85], [-3.6, 5.2, 0.7], [2.6, 7.4, 0.8], [-1.2, -5.8, 0.65], [4.2, 2.2, 0.6], [-4.4, -2.8, 0.7], [0.4, 10.4, 0.9], [-0.6, 1.6, 0.42]];
  const PATHS = [[[0, 16], [0, -9]], [[-12, -1.8], [12, -1.8]], [[0, 5.5], [-6, 5.5]]];
  const distSeg = (x, z, [a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2); return Math.hypot(x - a[0] - u * dx, z - a[1] - u * dz); };
  const clearR = (x, z) => 17 + 4 * (fbm(Math.atan2(z, x) * 1.3 + 3, 1.7) - 0.5) * 2;
  const heightAt = (x, z) => { const d = Math.hypot(x, z), e = sstep(clearR(x, z) - 2, clearR(x, z) + 10, d);
    let y = e * (0.6 + 2.2 * fbm(x * 0.04 + 7, z * 0.04)) + (fbm(x * 0.5, z * 0.5) - 0.5) * 0.05 * (1 - e);
    for (const [px, pz, pr] of PUD) { const q = Math.hypot((x - px) / (pr * 1.25), (z - pz) / (pr * 0.9)); if (q < 1) y -= 0.04 * (1 - q * q); }
    return y; };
  { const S = 320, n = 200, g = new T.PlaneGeometry(S, S, n, n).rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color(), MUD = new T.Color('#9a6436'), MUDW = new T.Color('#6e4422'), GR = new T.Color('#5cae3c'), GR2 = new T.Color('#8cc848'), JF = new T.Color('#3f8a32');
    // densify near the centre: remap grid coordinates (more vertices in the clearing)
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const f = (v) => Math.sign(v) * S / 2 * Math.pow(Math.abs(v) / (S / 2), 1.9); x = f(x); z = f(z); p.setXYZ(i, x, heightAt(x, z), z);
      const d = Math.hypot(x, z), cr = clearR(x, z), wet = sstep(0.3, 0.8, fbm(x * 0.35 + 1, z * 0.35)), path = Math.min(...PATHS.map(s => distSeg(x, z, s)));
      const grass = sstep(cr - 5, cr + 1, d) * (1 - sstep(1.6, 0.4, path)) + sstep(0.62, 0.8, fbm(x * 0.2 + 4, z * 0.2)) * (1 - sstep(cr - 9, cr - 4, d)) * 0 + (d < cr - 4 ? sstep(0.68, 0.78, fbm(x * 0.25 + 9, z * 0.25 + 2)) * 0.8 : 0);
      c.copy(MUD).lerp(MUDW, wet * 0.8); if (path < 0.9) c.lerp(MUDW, 0.5); c.lerp(GR, clamp(grass)); c.lerp(GR2, clamp(grass) * fbm(x * 0.3, z * 0.3 + 5) * 0.6); c.lerp(JF, sstep(cr + 4, cr + 16, d)); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 7, p.getZ(i) / 7);
    const m = k.mesh(g, M.ground, 0, 0, 0, { ink: 'none', cast: false, keep: true }); m.userData.noCheck = true; m.userData.heightAt = heightAt; root.userData.groundMesh = m; }
  // puddles
  const puddles = PUD.map(([x, z, rr], i) => { const q = puddleMesh(T, r, rr, i * 7 + 3); q.userData.keep = true; q.position.set(x, heightAt(x, z) + 0.02, z); q.rotation.y = h01(i) * TAU; root.add(q); skip.push(q); return q; });
  // duckboards along the paths (skip the landing zone)
  { let s = 1; for (const [a, b] of PATHS) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.floor(L / 2.45), yaw = Math.atan2(dx, dz);
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = a[0] + dx * u, z = a[1] + dz * u; if (Math.hypot(x - LAND.x, z - LAND.z) < 2.3 || Math.hypot(x - OPEN.x, z - OPEN.z) < 2.4) continue;
        const d = duckboard(T, { seed: s++ }); d.position.set(x + (r() - 0.5) * 0.08, heightAt(x, z) + 0.0, z); d.rotation.set((r() - 0.5) * 0.03, yaw + (r() - 0.5) * 0.06, (r() - 0.5) * 0.04); root.add(d); } } }
  // tents: wall tents down both sides (doors facing the main path), pup tents further out
  const tents = []; const TP = [[-6.8, 6.2, Math.PI / 2], [-6.6, -4.6, Math.PI / 2], [6.8, 5.6, -Math.PI / 2], [6.9, -5.8, -Math.PI / 2], [-14, 13, 2.4]];
  for (const [x, z, ry] of TP) { const tt = wallTent(T, {}); tt.position.set(x, heightAt(x, z), z); tt.rotation.y = ry; root.add(tt); tents.push(tt);
    const L = new T.PointLight('#ffc46a', 0, 7, 1.8); L.position.copy(tt.userData.lamp); tt.add(L); L.userData.k = 2.2; lamps.push(L); }
  const pups = []; for (const [x, z, ry] of [[-11.5, -0.5, 1.4], [11.2, 0.8, -1.6], [-11, -9.5, 0.9], [12, -11, -0.8], [10.5, 11.5, -2.4]]) { const p = pupTent(T, {}); p.position.set(x, heightAt(x, z), z); p.rotation.y = ry; root.add(p); pups.push(p); }
  // mess hut at the back
  const hut = messHut(T, {}); hut.position.set(-1.0, heightAt(-1, -12.5), -12.5); root.add(hut); { const L = new T.PointLight('#ffbe5e', 0, 9, 1.6); L.position.copy(hut.userData.lamp); hut.add(L); L.userData.k = 3; lamps.push(L); }
  // sandbags: U round the first tent's front, a low wall by the path, a ring by the hut
  for (const [x, z, ry, n, rows] of [[-4.7, 9.2, 0.1, 6, 3], [4.6, 10.2, -0.15, 7, 3], [-9.5, 2.2, 1.57, 5, 2], [4.2, -10.8, 0.25, 6, 3], [9.8, -2.6, 1.4, 5, 3], [-5.6, -9.6, -0.3, 5, 2]]) {
    const w = sandbagWall(T, { n, rows, seed: x * 3 + z }); w.position.set(x, heightAt(x, z), z); w.rotation.y = ry; root.add(w); }
  // crates, drums and a jerrycan stack by the hut; a water barrel; a washing line with socks
  const crates = new T.Group(); crates.userData.keep = true; root.add(crates);
  { const kk = makeKit(T, crates); for (const [x, z, s, ry] of [[3.4, -11.6, 0.6, 0.2], [4.1, -11.2, 0.5, -0.1], [3.7, -11.5, 0.45, 0.4]]) kk.box(s * 1.3, s, s, M.crateW, x, heightAt(x, z) + s / 2 + (s === 0.45 ? 0.55 : 0), z, { rot: [0, ry, 0], uv: 0.8 });
    for (const [x, z] of [[-4.6, -10.6], [-4.0, -10.9], [8.6, 8.6]]) { const d = oilDrum(T, { grey: x > 0 }); d.position.set(x, heightAt(x, z), z); crates.add(d); } }
  { const pa = V(-3.4, 0, 9.6), pb = V(-0.9, 0, 11.6); for (const q of [pa, pb]) k.cyl(0.04, 0.05, 2.1, M.woodD, q.x, 1.05, q.z, { seg: 8 });
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, q = pa.clone().lerp(pb, u); pts.push([q.x, 1.95 - Math.sin(u * Math.PI) * 0.22, q.z]); } k.tube(pts, 0.008, M.rope, { segs: 20, radial: 4, cast: false });
    for (const [u, c] of [[0.25, '#6c7a36'], [0.42, '#c8b890'], [0.6, '#6c7a36'], [0.78, '#f2eee4']]) { const q = pa.clone().lerp(pb, u); k.box(0.12, 0.38, 0.05, new T.MeshStandardMaterial({ color: c, roughness: 0.9 }), q.x, 1.95 - Math.sin(u * Math.PI) * 0.22 - 0.2, q.z, { r: 0.02, rot: [0, Math.atan2(pb.x - pa.x, pb.z - pa.z) + Math.PI / 2, 0] }); } }
  // ---- jungle: palms inside and round the clearing, banana plants, the canopy wall ----
  const palms = [];
  const palmAt = (x, z, H, lean, seed, ry) => { const p = N.palm(T, { height: H, lean, seed }); p.position.set(x, heightAt(x, z) - 0.1, z); p.rotation.y = ry; p.userData.keep = true; root.add(p); palms.push(p); return p; };
  for (const [x, z, H] of [[9.4, -8.6, 11], [-9.6, -12.8, 12.5], [11.2, 12.6, 10], [-12, 8.4, 13], [5.6, -16, 14], [-6.5, -17.5, 12], [15.5, -4, 12], [-16, -4, 13], [16, 6, 11], [-15.5, 2, 9.5], [2.6, 15.5, 9], [-4.5, 16.5, 11.5]]) palmAt(x, z, H, 0.15 + r() * 0.35, Math.round(x * 7 + z), Math.atan2(-x, -z) + (r() - 0.5) * 0.8);
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 19 + r() * 16, x = Math.cos(a) * d, z = Math.sin(a) * d; palmAt(x, z, 11 + r() * 8, 0.1 + r() * 0.4, 100 + i, r() * TAU); }
  for (let i = 0; i < 18; i++) { const a = r() * TAU, d = 13 + r() * 8, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 8 && Math.abs(x) < 6) continue; const b = bananaPlant(T, { seed: i + 3, s: 0.9 + r() * 0.6 }); b.position.set(x, heightAt(x, z), z); b.rotation.y = r() * TAU; root.add(b); }
  { const CAN = [], TR = [], cols = ['#3f9a3a', '#4fa83a', '#2f8a42', '#5ab03a', '#78b83a', '#2e7a3e'];
    // three tiers: a low wall of bushes (y 0-4), mid trees (crowns 5-10 m), tall emergents (12-20 m); thin dark trunks
    for (let i = 0; i < 170; i++) { const a = i / 170 * TAU + r() * 0.03, d = 23 + r() * 30, x = Math.cos(a) * d, z = Math.sin(a) * d, y0 = heightAt(x, z), tall = r() < 0.35, H = tall ? 14 + r() * 8 : 6 + r() * 5, R = tall ? 4.5 + r() * 2.5 : 3 + r() * 1.8;
      { const tg = new T.CylinderGeometry(0.12 + H * 0.008, 0.22 + H * 0.012, H * 0.85, 6); tg.translate(x, y0 + H * 0.42, z); TR.push(colorGeo(T, tg, '#6e5e48', 0.6, 0.95)); }
      for (let j = 0; j < 3; j++) { const aa = r() * TAU, dd = R * (j ? 0.55 : 0), g = clumpGeo(T, r, R * (0.7 + r() * 0.35), [1.1, 0.75, 1.1], d < 36 ? 2 : 1); g.translate(x + Math.cos(aa) * dd, y0 + H * (0.82 + r() * 0.12), z + Math.sin(aa) * dd); CAN.push(colorGeo(T, g, cols[Math.floor(r() * cols.length)], 0.68, 1.15)); }
      for (let j = 0; j < 2; j++) { const aa = r() * TAU, RR = 1.8 + r() * 1.8, g = clumpGeo(T, r, RR, [1.3, 0.85, 1.3], 1); g.translate(x + Math.cos(aa) * 2, y0 + RR * 0.55 + r() * 1.5, z + Math.sin(aa) * 2); CAN.push(colorGeo(T, g, cols[Math.floor(r() * cols.length)], 0.66, 1.18)); } }
    // the understory: bushes along the clearing edge
    for (let i = 0; i < 110; i++) { const a = r() * TAU, x0 = Math.cos(a), z0 = Math.sin(a), d = clearR(x0 * 20, z0 * 20) + 2 + r() * 9, x = x0 * d, z = z0 * d, R = 0.8 + r() * 1.4, g = clumpGeo(T, r, R, [1.25, 0.8, 1.25], 1); g.translate(x, heightAt(x, z) + R * 0.45, z); CAN.push(colorGeo(T, g, cols[Math.floor(r() * cols.length)], 0.66, 1.18)); }
    const cm = k.mesh(mergeList(T, CAN), JM.can, 0, 0, 0, { ink: 'none', cls: 'silhouette', keep: true }); cm.userData.noCheck = true;
    const tm = k.mesh(mergeList(T, TR), JM.trunk, 0, 0, 0, { ink: 'none', cls: 'world', keep: true }); tm.userData.noCheck = true;
    // far hills (hazy jungle ridges)
    const HL = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * 0.2, d = 140 + r() * 120, R = 40 + r() * 50, g = clumpGeo(T, r, R, [1.6, 0.55, 1.0], 1); g.translate(Math.cos(a) * d, -R * 0.1, Math.sin(a) * d); HL.push(colorGeo(T, g, '#3f8a46', 0.75, 1.1)); }
    const hm = k.mesh(mergeList(T, HL), JM.can, 0, 0, 0, { ink: 'none', cls: 'silhouette', cast: false, keep: true }); hm.userData.noCheck = true; }
  // grass tufts round the clearing edge and in clumps
  for (let i = 0; i < 120; i++) { const a = r() * TAU, x0 = Math.cos(a), z0 = Math.sin(a), d = clearR(x0 * 15, z0 * 15) - 3 + r() * 6, x = x0 * d, z = z0 * d; const g = N.grassTuft(T, { seed: i, height: 0.45 + r() * 0.4 }); g.position.set(x, heightAt(x, z), z); g.userData.keep = true; root.add(g); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  // ---- rain, ripples, drips ----
  const rainN = rainField(T, { n: 3400, box: [18, 12, 18], len: 0.5, wid: 0.0075, opacity: 0.6, seed: 3 }); root.add(rainN); skip.push(rainN);
  const rainF = rainField(T, { n: 3400, box: [70, 34, 70], len: 1.6, wid: 0.03, opacity: 0.38, seed: 9 }); root.add(rainF); skip.push(rainF);
  const rip = groundRipples(T, 60); root.add(rip); skip.push(rip);
  // ---- light state ----
  const sunDir = new T.Vector3(0.3, 0.8, 0.5).normalize(); let light = lightAt(T, 0);
  const val = (v, t, d) => (v == null ? d : typeof v === 'function' ? v(t) : v);
  const tmp = new T.Vector3(), fwd = new T.Vector3();
  function update(t, s = {}) { const ph = clamp(val(s.sky, t, 0)); light = lightAt(T, ph); const lv = clamp(val(s.lamps, t, 1)); light.env.lamps = lv; root.userData.light = light; root.userData.fog = light.env.fog;
    const L = light.sky; sky.material.userData.set({ top: L.top, mid: L.mid, horizon: L.horizon, glow: L.glow, sunDir: sunVec(T, L) });
    clouds.children.forEach(c => c.userData.mat && c.userData.mat.userData.set({ lit: L.clouds.lit, mid: L.clouds.mid, under: L.clouds.under, rim: L.clouds.rim, haze: L.clouds.haze }));
    sunDir.copy(s.sun ? s.sun.clone().normalize() : sunVec(T, L));
    const cam = root.userData.cam; let cl = new T.Vector3(0, 1.5, 0);
    // the page calls update() before it places the camera for this frame, so take this frame's camera from the shot itself
    // (s.camf at this t; pure), not from the camera object (still at the previous frame's pose: wrong on a shot's first
    // frame and on the first frame each render worker draws). Falls back to the camera object.
    let cw = null, fw = null;
    if (s.camf && s.len) { try { const u = (t - s.t) / s.len, c = s.camf(s.secCam ? Math.max(0, u) : clamp(u)); if (c && c.p && c.l) { cw = c.p.clone(); fw = c.l.clone().sub(c.p).normalize(); } } catch (e) { cw = null; } }
    if (!cw && cam) { cw = cam.position.clone(); cam.getWorldDirection(fwd); fw = fwd.clone(); }
    if (cw) { root.updateMatrixWorld(true); const cp = root.worldToLocal(cw.clone()); sky.position.copy(cp); clouds.position.set(cp.x * 0.9, 0, cp.z * 0.9);
      cl = root.worldToLocal(cw.clone().addScaledVector(fw, 7)); }
    const rl = clamp(val(s.rain, t, 1 - ph));
    rainN.userData.update(t, root.localToWorld(cl.clone()).addScaledVector(fw || new T.Vector3(), 1.5), rl);   // near box 8.5 m ahead: drops start past the 3.2 m lens cull rainF.userData.update(t, root.localToWorld(cl.clone().add(new T.Vector3(0, 6, 0))), rl);
    // the near rain box sits 7 m in front of the lens; world-anchored lattice, so camera moves never make drops jump
    puddles.forEach((q) => q.userData.update(t, rl, L.puddle)); rip.userData.update(t, new T.Vector3(cl.x, 0, cl.z), rl, 6, heightAt);
    crates.visible = !s.hideCrates; for (const f of upd) f(t, s); }
  update(0, {});
  root.userData = { kind: 'jungleCamp', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, sky, clouds, heightAt, puddles, tents, pups, hut, palms, cam: null,
    marks: { land: LAND.clone(), open: OPEN.clone(), crowd: OPEN.clone(), hut: hut.position.clone().add(hut.userData.front), tents: tents.map(tt => tt.localToWorld(tt.userData.door.clone())),
      fly: tents[0].localToWorld(V(0.5, 0, 2.1 + 1.0)), flyEdge: tents[0].userData.flyEdge, pups: pups.map(p => p.position.clone()), line: V(-2.15, 1.6, 10.6), path: [V(0, 0, 16), V(0, 0, -9)], puddles: PUD.map(a => a.slice()) },
    cams: { wide: { p: V(3, 4.5, 17), l: V(0, 1.5, -4) }, low: { p: V(-0.5, 0.6, 9), l: V(0.5, 6, -4) } } };
  root.userData.update = (t, s) => { update(t, s || {}); root.userData.light = light; root.userData.fog = light.env.fog; };
  return root;
}

// ================================================================ C-47 ==============================================
export function c47(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'c47'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const top = M.olive, bot = M.grey;
  // fuselage (lathe along z): nose +z
  const prof = [[0.02, -9.9], [0.32, -9.6], [0.62, -8.4], [0.95, -6.2], [1.2, -3.6], [1.28, -1.2], [1.28, 3.6], [1.22, 5.6], [1.08, 7.0], [0.86, 8.2], [0.55, 9.0], [0.2, 9.55], [0.01, 9.65]];
  const fg = new T.LatheGeometry(prof.map(([a, b]) => new T.Vector2(a, b)), 32).rotateX(Math.PI / 2); fg.scale(1, 1.08, 1);
  // two-tone: olive drab top, grey belly (vertex colour via two meshes cut by a clip: simpler, colour per vertex)
  { const p = fg.attributes.position, c = new Float32Array(p.count * 3), A = new T.Color('#ffffff'), B = new T.Color('#c6ccbc').multiplyScalar(1.6); for (let i = 0; i < p.count; i++) { const y = p.getY(i), kk = sstep(-0.35, -0.1, y); const cc = B.clone().lerp(A, kk); c.set([cc.r, cc.g, cc.b], i * 3); } fg.setAttribute('color', new T.BufferAttribute(c, 3)); }
  const fm = top.clone(); fm.vertexColors = true; k.mesh(fg, fm, 0, 0, 0, { ink: 'cyl' });
  // cockpit windscreen and side windows
  for (const sx of [-1, 1]) { const w = k.box(0.05, 0.36, 0.55, M.glass, sx * 0.62, 0.72, 7.6, { r: 0.04 }); w.rotation.set(0.2, sx * 0.55, 0); }
  { const w = k.box(0.62, 0.34, 0.05, M.glass, 0, 0.88, 8.05, { r: 0.04 }); w.rotation.x = -0.75; }
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) { const z = 4.6 - i * 1.15; k.box(0.06, 0.32, 0.36, M.glass, sx * 1.27, 0.32, z, { r: 0.05 }); }
  // cargo door outline (left side)
  { const z0 = -3.4; for (const [x, y, z, w, h, d] of [[-1.29, 0, z0, 0.03, 1.7, 0.05], [-1.29, 0, z0 - 1.5, 0.03, 1.7, 0.05], [-1.29, 0.85, z0 - 0.75, 0.03, 0.05, 1.5]]) k.box(w, h, d, M.ink, x, y, z, { r: 0 }); }
  // wings (low, swept leading edge, dihedral)
  const wing = (sx) => { const span = 14.2, chord = 4.4, g = new T.BoxGeometry(span, 0.42, chord, 10, 1, 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x0 = p.getX(i) + span / 2, u = x0 / span, z = p.getZ(i), y = p.getY(i); const cz = lerp(1, 0.42, u), zt = -chord / 2;   // trailing edge stays straight
      const nz = zt + (z - zt) * cz, ny = y * lerp(1, 0.45, u) * (z > 0 ? 1 : 0.7); p.setXYZ(i, sx * (x0 + 1.0), ny + x0 * Math.tan(5 * Math.PI / 180), nz); }
    g.computeVertexNormals(); const m = k.mesh(g, top, 0, -0.85, 1.4, { ink: 'box' });
    const ug = g.clone(); ug.translate(0, -0.012, 0); k.mesh(ug, bot, 0, -0.86, 1.4, { ink: 'none' }); return m; };
  wing(-1); wing(1); k.box(2.4, 0.4, 4.4, top, 0, -0.85, 1.4, { r: 0.12 });
  // engines: nacelles, cowl rings, 3-blade props + blur discs
  const props = [];
  for (const sx of [-1, 1]) { const x = sx * 3.9, y = -0.42, z0 = 3.4;
    const ng = new T.LatheGeometry([[0.01, -2.6], [0.45, -2.2], [0.68, -0.8], [0.74, 0.4], [0.76, 1.4], [0.72, 1.9], [0.5, 2.0]].map(([a, b]) => new T.Vector2(a, b)), 22).rotateX(Math.PI / 2);
    k.mesh(ng, top, x, y, z0, { ink: 'cyl' }); k.mesh(new T.TorusGeometry(0.66, 0.08, 8, 26), M.oliveD, x, y, z0 + 1.95, { ink: 'none' }); k.cyl(0.6, 0.6, 0.05, M.black, x, y, z0 + 1.93, { rot: [Math.PI / 2, 0, 0], seg: 22 });
    const hub = k.group(x, y, z0 + 2.15); k.mesh(new T.ConeGeometry(0.22, 0.45, 14).rotateX(Math.PI / 2), M.grey, 0, 0, 0.18, { p: hub, ink: 'none' });
    const blades = k.group(0, 0, 0.02, 0, hub); for (let b = 0; b < 3; b++) { const bl = k.box(0.16, 1.55, 0.04, M.black, 0, 0.82, 0, { p: k.group(0, 0, 0, 0, blades), r: 0.02 }); bl.parent.rotation.z = b / 3 * TAU; k.box(0.17, 0.12, 0.045, M.ink.clone(), 0, 1.52, 0, { p: bl.parent, r: 0.01 }).material.color.set('#f2c22a'); }
    const disc = new T.Mesh(new T.CircleGeometry(1.62, 40), new T.MeshBasicMaterial({ color: '#dcdcd4', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide })); disc.userData.noCheck = disc.userData.noDepth = true; disc.userData.inkClass = 'hidden'; hub.add(disc);
    props.push({ blades, sx }); }
  // tail: fin + rudder, tailplanes
  { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(-3.4, 0); s.bezierCurveTo(-3.9, 1.6, -3.6, 3.4, -3.0, 3.7); s.lineTo(-2.2, 3.6); s.bezierCurveTo(-1.8, 2.4, -1.0, 1.0, 0, 0.3); s.closePath();
    const fin = k.ext(s, 0.18, top, 0, 0.7, -6.2, { bevel: 0.04 }); fin.rotation.y = -Math.PI / 2; }
  for (const sx of [-1, 1]) { const g = new T.BoxGeometry(4.2, 0.16, 2.2, 4, 1, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = p.getX(i) + 2.1, u = x0 / 4.2, z = p.getZ(i); p.setXYZ(i, sx * (x0 + 0.4), p.getY(i) * lerp(1, 0.5, u), -1.1 + (z + 1.1) * lerp(1, 0.55, u)); } g.computeVertexNormals(); k.mesh(g, top, 0, 0.35, -7.9, { ink: 'box' }); }
  // white star on blue (fuselage sides by the tail, top of the left wing): the only marking
  const starTex = cache(T, 'starTex', () => canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#1f3a8a'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.47, 0, TAU); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? w * 0.18 : w * 0.45; x.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } x.closePath(); x.fill(); }));
  const starM = new T.MeshStandardMaterial({ map: starTex, transparent: true, alphaTest: 0.4, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4 });
  for (const sx of [-1, 1]) { const R = 1.268, th = 1.25 / R, g = new T.CylinderGeometry(R, R, 1.25, 16, 1, true, sx > 0 ? Math.PI / 2 - th / 2 : -Math.PI / 2 - th / 2, th); g.rotateX(Math.PI / 2);
    // cylinder axis along z after rotateX; flip u so the star reads the right way up on both sides
    const m = new T.Mesh(g, starM); m.position.set(0, 0, -1.9); m.scale.set(1, 1.08, 1); m.userData.noCheck = true; m.userData.inkClass = 'hidden'; root.add(m); }
  { const m = new T.Mesh(new T.CircleGeometry(1.1, 32).rotateX(-Math.PI / 2), starM); m.position.set(-9.6, 0.09, 0.63); m.rotation.z = -5 * Math.PI / 180; m.userData.inkClass = 'hidden'; root.add(m); }
  root.userData.update = (t) => { props.forEach(({ blades, sx }) => { blades.rotation.z = sx * t * 38; }); };
  root.traverse(q => { if (q.isMesh) q.userData.noCheck = true; });
  return root; }

// ================================================================ CRATE + PARACHUTE ================================
export function crate(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'supplyCrate'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const w = 1.62, h = 1.3, d = 0.86, t = 0.035;
  const body = k.group(0, 0, 0); body.userData.keep = true;
  // back, sides, top, bottom (planked), frame battens
  k.box(w, h, t, M.crateW, 0, h / 2, -d / 2 + t / 2, { p: body, uv: 0.7, r: 0.006 }); for (const sx of [-1, 1]) k.box(t, h, d, M.crateW, sx * (w / 2 - t / 2), h / 2, 0, { p: body, uv: 0.7, r: 0.006 });
  k.box(w, t, d, M.crateW, 0, h - t / 2, 0, { p: body, uv: 0.7, r: 0.006 }); k.box(w, t * 2, d, M.crateF, 0, t, 0, { p: body, uv: 0.7, r: 0.006 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.08, h + 0.02, 0.08, M.crateF, sx * (w / 2 - 0.02), h / 2, sz * (d / 2 - 0.02), { p: body, r: 0.008 });
  for (const sx of [-1, 1]) { k.box(0.06, 0.09, d + 0.04, M.crateF, sx * (w / 2 + 0.01), 0.12, 0, { p: body, r: 0.006 }); k.box(0.06, 0.09, d + 0.04, M.crateF, sx * (w / 2 + 0.01), h - 0.12, 0, { p: body, r: 0.006 }); }
  // inside: dark straw packing at the floor and back
  k.box(w - 0.12, 0.05, d - 0.12, new T.MeshStandardMaterial({ color: '#d8b860', roughness: 1 }), 0, 0.09, 0, { p: body, r: 0.02 });
  // the front panel: hinged at its bottom edge (pivot group at the front bottom)
  const hinge = k.group(0, 0.06, d / 2, 0, root); hinge.userData.keep = true;
  const front = k.group(0, 0, 0, 0, hinge);
  k.box(w - 0.02, h - 0.06, t, M.crateW, 0, (h - 0.06) / 2, -t / 2, { p: front, uv: 0.7, r: 0.006 });
  for (const sx of [-1, 1]) k.box(0.1, h - 0.1, 0.035, M.crateF, sx * (w / 2 - 0.08), (h - 0.06) / 2, 0.012, { p: front, r: 0.006 });
  for (const y of [0.08, h - 0.16]) k.box(w - 0.1, 0.1, 0.035, M.crateF, 0, y, 0.012, { p: front, r: 0.006 });
  { const L = Math.hypot(w - 0.3, h - 0.3), b = k.box(L, 0.1, 0.03, M.crateF, 0, (h - 0.06) / 2, 0.014, { p: front, r: 0.006 }); b.rotation.z = Math.atan2(h - 0.3, w - 0.3); }
  // stencils: arrows (this way up) on the front panel
  const sten = cache(T, 'crateSten', () => canvasTex(T, 256, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(30,26,22,.88)';
    for (const cx of [70, 186]) { x.beginPath(); x.moveTo(cx, 40); x.lineTo(cx + 40, 100); x.lineTo(cx + 15, 100); x.lineTo(cx + 15, 190); x.lineTo(cx - 15, 190); x.lineTo(cx - 15, 100); x.lineTo(cx - 40, 100); x.closePath(); x.fill(); }
    x.fillRect(30, 212, 196, 14); }));
  { const m = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshStandardMaterial({ map: sten, transparent: true, alphaTest: 0.3, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3 })); m.position.set(-0.38, 0.72, 0.03); m.userData.inkClass = 'hidden'; front.add(m);
    for (const sx of [-1, 1]) { const q = m.clone(); q.position.set(0, 0.72, 0); q.rotation.y = sx * Math.PI / 2; q.position.x = sx * (w / 2 + 0.003); root.add(q); q.userData.isSide = true; } }
  // rope sling over the top (to the parachute's risers): four ropes to a ring 0.6 m up
  const sling = k.group(0, 0, 0, 0, root); sling.userData.keep = true;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.tube([[sx * (w / 2 - 0.05), h, sz * (d / 2 - 0.05)], [sx * 0.06, h + 0.6, sz * 0.06]], 0.016, M.rope, { p: sling, segs: 2, radial: 5, cast: false });
  k.mesh(new T.TorusGeometry(0.08, 0.02, 6, 14).rotateX(Math.PI / 2), M.iron, 0, h + 0.62, 0, { p: sling, ink: 'none' });
  for (const sx of [-1, 1]) k.box(0.05, 0.02, d + 0.06, M.rope, sx * 0.4, h + 0.01, 0, { p: sling, r: 0.008 });
  // splinters: 16 shards from the top front edge
  const shards = []; { const r = K.rng(5); for (let i = 0; i < 16; i++) { const s = k.box(0.03 + r() * 0.03, 0.012, 0.14 + r() * 0.16, M.crateW, 0, 0, 0, { r: 0.004 }); s.userData.noCheck = true; s.visible = false;
      shards.push({ s, x: (r() - 0.5) * w * 0.9, vx: (r() - 0.5) * 2.2, vy: 1.4 + r() * 2.2, vz: 1.0 + r() * 2.0, rx: (r() - 0.5) * 18, ry: (r() - 0.5) * 18 }); } }
  root.userData.open = (kk) => { const k1 = clamp(kk), fall = k1 < 0.8 ? Math.pow(k1 / 0.8, 2) : 1 - 0.06 * Math.sin((k1 - 0.8) / 0.2 * Math.PI); hinge.rotation.x = fall * (Math.PI / 2 - 0.04); };
  root.userData.splinters = (age) => { shards.forEach((q) => { const a = age; q.s.visible = a >= 0 && a < 0.9; if (!q.s.visible) return; const y = h - 0.05 + q.vy * a - 4.9 * a * a;
      if (y < 0.02) { q.s.visible = a < 0.9; q.s.position.set(q.x + q.vx * a * 0.6, 0.02, d / 2 + q.vz * a * 0.6); q.s.rotation.set(Math.PI / 2, q.ry, 0); return; }
      q.s.position.set(q.x + q.vx * a, y, d / 2 + q.vz * a); q.s.rotation.set(q.rx * a, q.ry * a, 0); }); };
  root.userData.sling = (on) => { sling.visible = on; };
  root.userData.size = { w, h, d }; root.userData.front = front; root.userData.hinge = hinge;
  root.userData.open(0); root.userData.splinters(-1);
  return root; }

export function supplyDrop(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'supplyDrop'; const V = (x, y, z) => new T.Vector3(x, y, z);
  const box = crate(T, {}); const H = box.userData.size.h; const RC = 3.0, HC = 2.0, LINES = 5.4, NG = 16;   // canopy radius / height, line length (skirt -> ring)
  const pivot = new T.Group(); root.add(pivot);                     // canopy centre (swing pivot)
  const swingG = new T.Group(); pivot.add(swingG);
  const ringY = -(LINES * Math.cos(Math.asin(RC / LINES))) * 0.98; // the confluence ring under the canopy
  box.position.set(0, ringY - 0.62 - H, 0); swingG.add(box);
  // canopy: a lathe dome with scalloped skirt; alternating cream / olive gores; vent hole at the top
  const goreTex = cache(T, 'gores', () => canvasTex(T, 512, 64, (x, w, h) => { for (let i = 0; i < NG; i++) { x.fillStyle = i % 2 ? '#f4eedc' : '#7e8c3e'; x.fillRect(i * w / NG, 0, w / NG + 1, h); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(i * w / NG, 0, 3, h); } }));
  const prof = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; prof.push(new T.Vector2(Math.max(0.18, RC * Math.cos(a)), HC * Math.sin(a))); }
  const cg = new T.LatheGeometry(prof.slice().reverse(), NG * 4); const cpos = cg.attributes.position, base = cpos.array.slice();
  const cm = new T.MeshStandardMaterial({ map: goreTex, roughness: 0.75, side: T.DoubleSide }); cm.userData.toneWarm = 0.6;
  const canopy = new T.Mesh(cg, cm); canopy.castShadow = true; const cgrp = new T.Group(); cgrp.add(canopy); swingG.add(cgrp);
  const skirtRing = new T.Mesh(new T.TorusGeometry(RC, 0.025, 6, NG * 4).rotateX(Math.PI / 2), M.cream); cgrp.add(skirtRing);
  // suspension lines: skirt points -> ring; risers ring -> sling ring
  const lineM = new T.MeshStandardMaterial({ color: '#e8e0c8', roughness: 0.9 }), lines = [];
  for (let i = 0; i < NG; i++) { const m = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 1, 4).translate(0, 0.5, 0), lineM); swingG.add(m); lines.push(m); }
  const riser = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 6).translate(0, 0.5, 0), M.rope); swingG.add(riser);
  root.traverse(q => { if (q.isMesh) { q.userData.noCheck = true; } });
  const A = new T.Vector3(), B = new T.Vector3(), Y = new T.Vector3(0, 1, 0), q0 = new T.Quaternion();
  const aim = (m, a, b) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, L, 1); };
  root.userData.crate = box; root.userData.L = -box.position.y + HC;
  root.userData.set = (t, s = {}) => { const sw = s.swing ?? 1, bl = s.billow ?? 1, col = clamp(s.collapse ?? 0);
    const at = s.at || V(0, 0, 0); pivot.position.copy(at).add(V(0, -box.position.y, 0));
    const th = sw * (0.16 * Math.sin(t * 1.9) + 0.05 * Math.sin(t * 3.3 + 1)), ph = sw * 0.09 * Math.sin(t * 1.6 + 0.7);
    // swing about the canopy (the crate sweeps, the canopy rocks a little the other way)
    swingG.rotation.set(ph, 0, th); box.rotation.set(-ph * 0.2, 0, -th * 0.2);
    // pin the crate when it has landed (collapse > 0): undo the swing offset
    if (col > 0) { swingG.rotation.set(0, 0, 0); box.rotation.set(0, 0, 0); }
    // billow: breathing gores, skirt flutter (pure in t)
    for (let i = 0; i < cpos.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], a = Math.atan2(z, x), rr = Math.hypot(x, z), v = y / HC;
      const breath = 1 + bl * 0.05 * Math.sin(t * 3.1) * (1 - v), scal = 1 + bl * 0.06 * Math.sin(a * NG) * (1 - v) * 0.6, flut = bl * 0.06 * Math.sin(a * 5 + t * 7) * (1 - v) * (1 - v);
      let nx = x * breath * scal, ny = y * (1 - bl * 0.05 * Math.sin(t * 3.1 + 0.6)) + flut, nz = z * breath * scal;
      if (col > 0) { // sag and slide down to +x onto the ground beside the crate
        const c2 = sstep(0, 1, col), drop = -box.position.y; ny = lerp(ny, ny * 0.12 + 0.05, c2); nx = nx * lerp(1, 1.25, c2); nz = nz * lerp(1, 1.1, c2); nx += lerp(0, RC + 1.6, c2); ny += lerp(0, -drop + 0.02 + 0.3 * (1 - c2) * Math.sin(c2 * Math.PI), c2); }
      cpos.setXYZ(i, nx, ny, nz); }
    cpos.needsUpdate = true; cg.computeVertexNormals(); cg.computeBoundingSphere();
    const kb = 1 + bl * 0.05 * Math.sin(t * 3.1); skirtRing.scale.set(kb, 1, kb); skirtRing.visible = col < 0.05;
    const ring = V(0, box.position.y + H + 0.62, 0);
    lines.forEach((m, i) => { const a = i / NG * TAU; if (col > 0.05) { m.visible = col < 0.95; } else m.visible = true;
      const sx = Math.cos(a) * RC * kb, sz = Math.sin(a) * RC * kb; A.set(sx, 0, sz); if (col > 0) { const c2 = sstep(0, 1, col); A.x = A.x * lerp(1, 1.25, c2) + lerp(0, RC + 1.6, c2); A.y = lerp(0, box.position.y + 0.08, c2); }
      aim(m, ring, A); });
    aim(riser, ring, V(0, box.position.y + H + 0.62, 0).add(V(0, 0.001, 0))); riser.visible = false;
    root.updateMatrixWorld(true); };
  root.userData.set(0, {});
  return root; }

// ================================================================ MUD SPLASH ========================================
// Geometry splash (the fx 'splash' sprite renders as a white pole): an outward-flaring crown sheet, flying blobs and the
// splat left behind. Pure in age.
export function mudSplash(T, o = {}) { const root = new T.Group(); root.name = 'mudSplash'; const r = K.rng(o.seed ?? 3);
  const col = o.color || '#7a4a22', light = o.light || '#b07a44';
  const mm = new T.MeshStandardMaterial({ color: col, roughness: 0.28, metalness: 0.05 }), ml = new T.MeshStandardMaterial({ color: light, roughness: 0.3 });
  const NA = 28, crownG = new T.CylinderGeometry(1, 1, 1, NA, 3, true); crownG.translate(0, 0.5, 0); const cb = crownG.attributes.position.array.slice();
  const crown = new T.Mesh(crownG, new T.MeshStandardMaterial({ color: col, roughness: 0.3, side: T.DoubleSide })); root.add(crown);
  const blobs = []; for (let i = 0; i < 22; i++) { const g = new T.IcosahedronGeometry(1, 1); const p = g.attributes.position; for (let v = 0; v < p.count; v++) { const s = 0.8 + 0.4 * h01(i * 13 + v); p.setXYZ(v, p.getX(v) * s, p.getY(v) * s, p.getZ(v) * s); } g.computeVertexNormals();
    const m = new T.Mesh(g, i % 3 ? mm : ml); root.add(m); const a = i / 22 * TAU + r() * 0.3; blobs.push({ m, a, v: 2.0 + r() * 2.6, up: 2.2 + r() * 2.8, s: 0.035 + r() * 0.05 }); }
  const splat = (() => { const s = new T.Shape(), n = 40; for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = 1 + 0.25 * Math.sin(a * 7 + 1) + 0.18 * Math.sin(a * 13) + (h01(i) > 0.8 ? 0.35 : 0); i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const m = new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#5e3818', roughness: 0.2, polygonOffset: true, polygonOffsetFactor: -3 })); m.position.y = 0.02; root.add(m); return m; })();
  root.traverse(q => { if (q.isMesh) { q.userData.noCheck = true; q.castShadow = false; q.userData.inkClass = q === crown ? 'silhouette' : 'hidden'; } });
  root.userData.set = (age, size = 1) => { root.visible = age >= 0; if (!root.visible) return; const a = age;
    // crown: rises to 0.55 size over 0.18 s, flares out and falls back by 0.6 s
    const up = sstep(0, 0.18, a) * (1 - sstep(0.25, 0.65, a)), R0 = size * (0.45 + 0.9 * sstep(0, 0.5, a)); crown.visible = up > 0.02;
    const p = crownG.attributes.position; for (let i = 0; i < p.count; i++) { const x = cb[i * 3], y = cb[i * 3 + 1], z = cb[i * 3 + 2], ang = Math.atan2(z, x), spike = 1 + 0.35 * Math.max(0, Math.sin(ang * 9 + 1.3)) * y;
      const rr = R0 * (1 + y * 0.55), hh = y * size * 0.62 * up * spike; p.setXYZ(i, Math.cos(ang) * rr, hh, Math.sin(ang) * rr); }
    p.needsUpdate = true; crownG.computeVertexNormals(); crownG.computeBoundingSphere();
    blobs.forEach((b) => { const tt = a; const y = (b.up * tt - 4.9 * tt * tt) * size, dist = b.v * tt * size * 0.8 + R0 * 0.8; b.m.visible = y > -0.01 && tt < 1.2;
      b.m.position.set(Math.cos(b.a) * dist, Math.max(0.02, y + 0.05), Math.sin(b.a) * dist); b.m.scale.setScalar(b.s * size * (y > 0 ? 1 : 0.6)); });
    splat.scale.setScalar(size * (0.5 + 0.9 * sstep(0, 0.25, a))); };
  root.userData.set(-1);
  return root; }

// ================================================================ THE PIANO =========================================
const PIANO = { w: 1.37, h: 1.02, d: 0.6, keyY: 0.7, keyZ: 0.36, kbW: 1.22 };
export function armyPiano(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'armyPiano'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const { w, h, d, keyY, keyZ, kbW } = PIANO, ol = M.olive, od = M.oliveD;
  // case: two sides with cheek arms forward to hold the keybed, top lid, back, upper front panel, knee board
  for (const sx of [-1, 1]) { k.box(0.06, h, d, ol, sx * (w / 2 - 0.03), h / 2, 0, { r: 0.012, uv: 0.6 }); k.box(0.07, 0.15, keyZ + 0.05 - d / 2, ol, sx * (w / 2 - 0.035), keyY - 0.0, d / 2 + (keyZ + 0.05 - d / 2) / 2, { r: 0.015 });
    k.box(0.07, keyY - 0.12, 0.08, ol, sx * (w / 2 - 0.035), (keyY - 0.12) / 2, keyZ - 0.04, { r: 0.015 }); k.box(0.1, 0.05, 0.14, od, sx * (w / 2 - 0.035), 0.025, keyZ - 0.04, { r: 0.012 }); }
  k.box(w + 0.03, 0.04, d + 0.03, ol, 0, h + 0.02, 0, { r: 0.012, uv: 0.6 }); k.box(w - 0.08, h, 0.03, od, 0, h / 2, -d / 2 + 0.015, { r: 0.005, uv: 0.6 });
  k.box(w - 0.1, h - keyY - 0.15, 0.04, ol, 0, keyY + 0.15 + (h - keyY - 0.15) / 2, d / 2 - 0.06, { r: 0.01, uv: 0.6 });
  // two raised panels on the upper front
  for (const sx of [-1, 1]) k.box(0.52, 0.16, 0.015, od, sx * 0.3, keyY + 0.3, d / 2 - 0.035, { r: 0.006 });
  k.box(w - 0.1, keyY - 0.14, 0.04, ol, 0, (keyY - 0.14) / 2 + 0.06, d / 2 - 0.08, { r: 0.01, uv: 0.6 }); k.box(w - 0.1, 0.06, 0.05, od, 0, 0.03, d / 2 - 0.06, { r: 0.01 });
  // music desk ledge
  k.box(w - 0.16, 0.025, 0.08, od, 0, keyY + 0.17, d / 2 - 0.0, { r: 0.006 });
  // keybed + key slip
  k.box(kbW + 0.04, 0.05, keyZ + 0.03 - 0.12, od, 0, keyY - 0.05, (keyZ + 0.03 + 0.12) / 2, { r: 0.01 }); k.box(kbW + 0.04, 0.045, 0.02, ol, 0, keyY - 0.01, keyZ + 0.01, { r: 0.006 });
  // handles under the keybed (iron U bars) and on the sides
  for (const sx of [-1, 1]) { k.tube([[sx * 0.42, keyY - 0.08, keyZ - 0.02], [sx * 0.42, keyY - 0.15, keyZ + 0.02], [sx * 0.27, keyY - 0.15, keyZ + 0.02], [sx * 0.27, keyY - 0.08, keyZ - 0.02]], 0.012, M.iron, { segs: 12, radial: 6 });
    k.tube([[sx * (w / 2 + 0.005), 0.78, -0.12], [sx * (w / 2 + 0.05), 0.76, -0.1], [sx * (w / 2 + 0.05), 0.76, 0.1], [sx * (w / 2 + 0.005), 0.78, 0.12]], 0.012, M.iron, { segs: 12, radial: 6 }); }
  // pedals
  for (const sx of [-1, 1]) k.box(0.05, 0.025, 0.14, M.brass, sx * 0.07, 0.08, d / 2 - 0.0, { r: 0.008 });
  // the fallboard (folded back) with plain gold serif STEINWAY
  const nameT = cache(T, 'steinway', () => canvasTex(T, 1024, 128, (x, W, H) => { x.fillStyle = '#4c5826'; x.fillRect(0, 0, W, H);
    x.font = 'bold 84px "DejaVu Serif", "Liberation Serif", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const g = x.createLinearGradient(0, 22, 0, 108); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.5, '#e8b440'); g.addColorStop(1, '#a8701e'); x.fillStyle = g;
    const txt = 'STEINWAY'; let cx = W / 2 - 300; const sp = 600 / (txt.length - 1); for (let i = 0; i < txt.length; i++) { x.fillText(txt[i], cx + i * sp, H / 2 + 4); }
    x.strokeStyle = 'rgba(60,40,10,.5)'; x.lineWidth = 2; for (let i = 0; i < txt.length; i++) x.strokeText(txt[i], cx + i * sp, H / 2 + 4); }));
  const fb = new T.Mesh(new T.BoxGeometry(kbW, 0.12, 0.025), [od, od, od, od, new T.MeshStandardMaterial({ map: nameT, roughness: 0.5, metalness: 0.15 }), od]); fb.position.set(0, keyY + 0.08, keyZ - 0.19); fb.rotation.x = -0.12; root.add(fb);
  // keys: 52 white, 36 black (instanced so play() can press them)
  const WN = 52, ww = kbW / WN, wl = 0.15, bl = 0.095;
  const wg = new T.BoxGeometry(ww * 0.94, 0.022, wl); wg.translate(0, 0.011, wl / 2); const bg = new T.BoxGeometry(ww * 0.56, 0.026, bl); bg.translate(0, 0.024, bl / 2);
  const wm = new T.MeshStandardMaterial({ color: '#fbf8ee', roughness: 0.35 }), bm = new T.MeshStandardMaterial({ color: '#16161a', roughness: 0.3 });
  const WK = new T.InstancedMesh(wg, wm, WN), BLK = []; for (let i = 0; i < WN - 1; i++) { const n = (i + 5) % 7; if (n === 2 || n === 6) continue; BLK.push(i); }
  const BK = new T.InstancedMesh(bg, bm, BLK.length); WK.castShadow = BK.castShadow = false; WK.receiveShadow = BK.receiveShadow = true; root.add(WK, BK);
  const keyX = (i) => -kbW / 2 + (i + 0.5) * ww; const dm = new T.Object3D();
  const setKeys = (down) => { for (let i = 0; i < WN; i++) { dm.position.set(keyX(i), keyY, keyZ - wl); dm.rotation.set(down(i) * 0.06, 0, 0); dm.updateMatrix(); WK.setMatrixAt(i, dm.matrix); } WK.instanceMatrix.needsUpdate = true;
    BLK.forEach((wi, j) => { dm.position.set(keyX(wi) + ww / 2, keyY, keyZ - wl - 0.003); dm.rotation.set(down(100 + j) * 0.07, 0, 0); dm.updateMatrix(); BK.setMatrixAt(j, dm.matrix); }); BK.instanceMatrix.needsUpdate = true; };
  setKeys(() => 0);
  root.traverse(q => { if (q.isMesh && (q === WK || q === BK)) q.userData.noCheck = true; });
  // play: chords and runs from t (pure): every 1/8 s a new set of keys round a moving centre
  root.userData.play = (t, lvl = 1, seed = 1) => { if (lvl <= 0.01) { setKeys(() => 0); return; } const step = Math.floor(t * 8), f = fract(t * 8), c1 = 18 + Math.floor(8 * Math.sin(step * 0.37 + seed)), c2 = 34 + Math.floor(5 * Math.sin(step * 0.23 + seed * 2));
    const press = 1 - sstep(0.55, 1, f);
    setKeys((i) => { if (i >= 100) { const j = i - 100; return h01(j * 7.3 + step * 3.1 + seed) > 0.9 ? press * lvl : 0; } const a = Math.abs(i - c1), b = Math.abs(i - c2); return ((a === 0 || a === 2 || a === 4) || ((b === 0 || b === 3) && step % 2 === 0)) ? press * lvl : 0; }); };
  root.userData.keyY = keyY + 0.022; root.userData.keyZ = keyZ; root.userData.keyX = keyX;
  root.userData.marks = { seat: V(0, 0, keyZ + 0.42), handL: V(-0.24, keyY + 0.04, keyZ - 0.06), handR: V(0.24, keyY + 0.04, keyZ - 0.06), top: V(0, h + 0.04, 0) };
  root.userData.size = { w, h, d };
  return root; }
export function pianoStool(T) { const M = mats(T), root = new T.Group(); const k = makeKit(T, root); k.box(0.6, 0.05, 0.34, M.oliveD, 0, 0.5, 0, { r: 0.012 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.05, 0.48, 0.05, M.oliveD, sx * 0.26, 0.24, sz * 0.13, { r: 0.008 });
  k.box(0.5, 0.04, 0.03, M.oliveD, 0, 0.15, 0.13, { r: 0.006 }); k.box(0.5, 0.04, 0.03, M.oliveD, 0, 0.15, -0.13, { r: 0.006 }); return root; }

// ================================================================ SMALL PROPS =======================================
export function tuningKit(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'tuningKit'; const k = makeKit(T, root);
  const w = 0.36, h = 0.09, d = 0.22, tin = M.olive;
  k.box(w, 0.006, d, tin, 0, 0.003, 0, { r: 0.002 }); for (const sx of [-1, 1]) k.box(0.006, h, d, tin, sx * w / 2, h / 2, 0, { r: 0.002 }); for (const sz of [-1, 1]) k.box(w, h, 0.006, tin, 0, h / 2, sz * d / 2, { r: 0.002 });
  k.box(w - 0.01, 0.01, d - 0.01, new T.MeshStandardMaterial({ color: '#b02a2a', roughness: 1 }), 0, 0.012, 0, { r: 0.003 });   // red felt lining
  // tuning hammer: wooden T handle, steel shank, star socket head
  const hm = k.group(-0.02, 0.035, 0.02, 0.06); k.cyl(0.012, 0.012, 0.16, M.steel, 0, 0, 0, { p: hm, rot: [0, 0, Math.PI / 2], seg: 8 }); k.cyl(0.02, 0.02, 0.03, M.steel, -0.09, 0, 0, { p: hm, rot: [0, 0, Math.PI / 2], seg: 8 });
  k.cyl(0.02, 0.022, 0.12, M.woodD, 0.08, 0, 0, { p: hm, rot: [Math.PI / 2, 0, 0], seg: 10 });
  // rubber wedge mutes and a felt strip roll
  for (const [x, z, c] of [[0.1, -0.06, M.rubber], [0.13, -0.03, M.rubber], [0.12, 0.05, M.felt]]) { const s = new T.Shape(); s.moveTo(-0.022, 0); s.lineTo(0.022, 0); s.lineTo(0, 0.05); s.closePath(); const m = k.ext(s, 0.025, c, x, 0.02, z, { bevel: 0.003 }); m.rotation.set(-Math.PI / 2, 0, 0.5); }
  k.cyl(0.022, 0.022, 0.07, M.felt, -0.13, 0.035, -0.06, { rot: [0, 0, Math.PI / 2], seg: 12 });
  // booklet
  const bt = cache(T, 'booklet', () => canvasTex(T, 128, 160, (x, W, H) => { x.fillStyle = '#efe4c4'; x.fillRect(0, 0, W, H); x.fillStyle = '#4c5826'; x.fillRect(0, 0, W, 34); x.fillStyle = '#2a2a22';
    for (let i = 0; i < 9; i++) x.fillRect(14, 50 + i * 11, W - 28 - (i % 3) * 14, 4); x.strokeStyle = '#2a2a22'; x.lineWidth = 3; x.beginPath(); x.arc(W / 2, 17, 9, 0, TAU); x.stroke(); }));
  { const m = new T.Mesh(new T.BoxGeometry(0.1, 0.008, 0.125), [M.cream, M.cream, new T.MeshStandardMaterial({ map: bt, roughness: 0.8 }), M.cream, M.cream, M.cream]); m.position.set(-0.08, 0.05, 0.035); m.rotation.y = -0.2; m.rotation.x = 0.0; root.add(m); }
  // lid hinged at the back top edge
  const lidG = k.group(0, h, -d / 2, 0); lidG.userData.keep = true; const lid = k.box(w + 0.006, 0.008, d + 0.006, tin, 0, 0.004, d / 2, { p: lidG, r: 0.003 }); k.box(w + 0.006, 0.02, 0.006, tin, 0, -0.006, d + 0.003, { p: lidG, r: 0.002 });
  // a white stencilled tuning-fork pictogram on the lid (no words)
  { const ft = cache(T, 'forkPic', () => canvasTex(T, 128, 128, (x, W, H) => { x.clearRect(0, 0, W, H); x.strokeStyle = '#f2ead2'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(44, 20); x.lineTo(44, 70); x.quadraticCurveTo(44, 90, 64, 90); x.quadraticCurveTo(84, 90, 84, 70); x.lineTo(84, 20); x.moveTo(64, 90); x.lineTo(64, 118); x.stroke(); }));
    const m = new T.Mesh(new T.PlaneGeometry(0.12, 0.12).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: ft, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -3 })); m.position.set(0, 0.0085, d / 2); m.userData.inkClass = 'hidden'; lidG.add(m); }
  root.userData.lid = (kk) => { lidG.rotation.x = -clamp(kk) * 1.95; };
  root.userData.lid(0); root.traverse(q => { if (q.isMesh) q.userData.noCheck = true; });
  return root; }
export function sheetMusic(T) { const root = new T.Group(); root.name = 'sheetMusic';
  const tx = cache(T, 'sheet', () => canvasTex(T, 512, 360, (x, W, H) => { x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(W / 2 - 2, 0, 4, H);
    x.fillStyle = '#c8322a'; x.fillRect(24, 18, W / 2 - 48, 30); x.fillStyle = '#fbf6e6'; for (let i = 0; i < 6; i++) x.fillRect(36 + i * 34, 28, 22, 10);   // red title band
    x.strokeStyle = '#2a2622'; x.fillStyle = '#2a2622'; x.lineWidth = 2;
    for (const px of [0, W / 2]) for (let s = 0; s < 5; s++) { const y0 = 70 + s * 56; for (let l = 0; l < 5; l++) { x.beginPath(); x.moveTo(px + 20, y0 + l * 7); x.lineTo(px + W / 2 - 20, y0 + l * 7); x.stroke(); }
      // treble clef blob + notes with stems
      x.lineWidth = 4; x.beginPath(); x.arc(px + 32, y0 + 18, 8, 0, TAU); x.moveTo(px + 36, y0 - 6); x.lineTo(px + 32, y0 + 40); x.stroke(); x.lineWidth = 2;
      for (let n = 0; n < 8; n++) { const nx = px + 60 + n * 24, ny = y0 + ((n * 5 + s * 3) % 9) * 3.5; x.beginPath(); x.ellipse(nx, ny, 5.5, 4, -0.4, 0, TAU); x.fill(); x.fillRect(nx + 4, ny - 22, 2, 22); if (n % 2 === 0) { x.fillRect(nx + 4, ny - 22, 26, 4); } } } }));
  const g = new T.PlaneGeometry(0.44, 0.31, 8, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.02 * Math.cos(x / 0.22 * Math.PI / 2) - 0.012 * (Math.abs(x) < 0.01 ? 1 : 0)); } g.computeVertexNormals();
  const front = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, roughness: 0.85 })), back = new T.Mesh(g.clone(), new T.MeshStandardMaterial({ color: '#f0e8d2', roughness: 0.9, side: T.BackSide }));
  root.add(front, back); root.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); return root; }
export function crowbar(T) { const M = mats(T), root = new T.Group(); root.name = 'crowbar'; const k = makeKit(T, root);
  k.tube([[0, -0.3, 0], [0, 0.35, 0]], 0.016, M.red, { segs: 4, radial: 8 });
  k.tube([[0, 0.35, 0], [0, 0.44, 0.01], [0, 0.5, 0.06], [0, 0.5, 0.12], [0, 0.46, 0.15]], 0.015, M.steel, { segs: 16, radial: 8 });
  k.tube([[0, -0.3, 0], [0, -0.38, -0.01], [0, -0.42, -0.04]], 0.014, M.steel, { segs: 6, radial: 8 });
  root.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); return root; }
export function tinMug(T) { const M = mats(T), root = new T.Group(); root.name = 'tinMug'; const k = makeKit(T, root);
  k.lathe([[0.0, 0], [0.045, 0], [0.05, 0.01], [0.055, 0.1], [0.05, 0.1], [0.045, 0.012], [0, 0.012]], M.steel, 0, 0, 0, { seg: 20 });
  k.mesh(new T.TorusGeometry(0.03, 0.007, 6, 14, Math.PI), M.steel, 0.055, 0.055, 0, { ink: 'none', rot: [0, 0, -Math.PI / 2] });
  root.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); return root; }
export function sock(T) { const root = new T.Group(); root.name = 'sock'; const tw = new T.Group(); root.add(tw);
  const m = new T.MeshStandardMaterial({ color: '#7a8040', roughness: 0.95 }); const g = new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(0, -0.12, 0), new T.Vector3(0.0, -0.24, 0.01), new T.Vector3(0.03, -0.3, 0.05), new T.Vector3(0.05, -0.31, 0.11)]), 16, 0.035, 8, false);
  const s = new T.Mesh(g, m); tw.add(s); const toe = new T.Mesh(new T.SphereGeometry(0.036, 10, 8), m); toe.position.set(0.05, -0.31, 0.11); tw.add(toe);
  const heel = new T.Mesh(new T.SphereGeometry(0.037, 10, 8), new T.MeshStandardMaterial({ color: '#c8b88a', roughness: 0.95 })); heel.position.set(0.0, -0.27, 0.0); tw.add(heel);
  root.userData.twist = (a) => { tw.rotation.y = a; }; root.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); return root; }

// ================================================================ OUTFITS ===========================================
export function giSpec(seed, o = {}) { const col = o.color || '#6d7b3a', pants = o.pants || '#5a6630';
  return { seed, hat: o.helmet === false ? 'none' : 'm1', hatC: o.hatC || '#5e6c34', hair: null, wide: 1.02,
    costume: { base: col, belt: '#c2ac70', buckle: '#d8cc9a', buttons: '#3e4426', collar: K.shade(col, 0.9), patch: o.patch, neckerchief: o.neckerchief, trousers: pants, ...o.costume },
    sleeve: col, limbC: pants, legC: pants, boots: o.boots || '#6a4426', shoe: '#3a2616', ...o.extra }; }
export function cookSpec(seed, o = {}) { const s = giSpec(seed, { ...o, helmet: false }); s.hat = 'chef'; s.hatC = '#f6f4ee'; s.costume = { ...s.costume, apron: true, belt: null, neckerchief: null }; s.sleeve = '#6d7b3a'; return { ...s, ...o.extra }; }

// ================================================================ SPRITES ===========================================
// music notes: flat ink-outlined notes (crotchet, quaver pair, single quaver) in bright fills, floating up and fading
export function noteStream(T, o = {}) { const root = new T.Group(); root.name = 'notes'; const n = o.n ?? 8, R = K.rng(o.seed ?? 5);
  const cols = ['#ffd23a', '#ff6a8a', '#4ad8ff', '#8aff6a', '#ffffff'];
  const tex = [0, 1, 2].map(kind => cache(T, 'note' + kind, () => canvasTex(T, 128, 128, (x, W, H) => { x.clearRect(0, 0, W, H); x.lineJoin = x.lineCap = 'round';
    const draw = (fill) => { x.beginPath(); if (kind === 1) { x.ellipse(36, 96, 17, 12, -0.4, 0, TAU); x.moveTo(108, 84); x.ellipse(92, 84, 17, 12, -0.4, 0, TAU); x.moveTo(48, 92); x.lineTo(48, 26); x.lineTo(104, 14); x.lineTo(104, 80); x.moveTo(48, 40); x.lineTo(104, 28); }
      else { x.ellipse(56, 94, 19, 14, -0.4, 0, TAU); x.moveTo(72, 88); x.lineTo(72, 18); if (kind === 2) { x.quadraticCurveTo(100, 34, 96, 60); } } return fill; };
    x.strokeStyle = '#17121c'; x.lineWidth = 16; draw(); x.stroke(); x.fillStyle = '#ffffff'; draw(); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 7; draw(); x.stroke(); }, true)));
  const parts = []; for (let i = 0; i < n; i++) { const m = new T.SpriteMaterial({ map: tex[i % 3], color: cols[i % cols.length], transparent: true, depthWrite: false, fog: false, toneMapped: false }); const s = new T.Sprite(m); s.renderOrder = 7; root.add(s); parts.push({ s, ph: i / n + R() * 0.05, d: R() * 2 - 1, e: R() * 2 - 1 }); }
  noFx(root);
  root.userData.update = (t, at, lvl = 1, oo = {}) => { const rise = oo.rise ?? 1.2, spread = oo.spread ?? 0.7, size = oo.size ?? 0.22, rate = oo.rate ?? 0.55;
    parts.forEach((p) => { const k = fract(t * rate + p.ph); p.s.visible = lvl > 0.01; if (!p.s.visible) return;
      p.s.position.set(at.x + p.d * spread * (0.3 + k) + Math.sin(t * 3 + p.ph * 9) * 0.06, at.y + k * rise, at.z + p.e * spread * 0.4);
      p.s.scale.setScalar(size * (0.6 + 0.5 * Math.sin(Math.min(1, k * 3) * Math.PI / 2))); p.s.material.opacity = lvl * Math.min(1, k * 6) * Math.min(1, (1 - k) * 3); p.s.material.rotation = Math.sin(t * 4 + p.ph * 7) * 0.25; }); };
  return root; }
// water drops falling from points (helmet brims, tent fly edges): pure in t
export function drips(T, o = {}) { const root = new T.Group(); root.name = 'drips'; const n = o.n ?? 24; const R = K.rng(o.seed ?? 11), list = [];
  const m = new T.MeshStandardMaterial({ color: '#dff0ff', roughness: 0.05, emissive: '#7aa8d0', emissiveIntensity: 0.35, transparent: true, opacity: 0.9 });
  for (let i = 0; i < n; i++) { const g = new T.SphereGeometry(1, 8, 6); g.scale(0.7, 1.4, 0.7); const s = new T.Mesh(g, m); root.add(s); list.push({ s, ph: R(), sp: 1.4 + R() * 1.2, j: R() }); }
  noFx(root);
  root.userData.update = (t, pts, lvl = 1, oo = {}) => { const fall = oo.fall ?? 0.7, size = oo.size ?? 0.012; list.forEach((q, i) => { const p = pts[i % pts.length]; q.s.visible = !!p && lvl > 0.01; if (!q.s.visible) return; const k = fract(t * q.sp + q.ph);
      q.s.position.set(p.x + (q.j - 0.5) * (oo.jx ?? 0.05), p.y - fall * k * k, p.z + (q.j - 0.5) * (oo.jz ?? 0.02)); q.s.scale.setScalar(size * (0.6 + 0.6 * Math.min(1, k * 4))); }); };
  return root; }
