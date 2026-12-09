// Riverside-park tug of war (ep 032 "two men lost their arms in a tug of war"; Taipei, 25 Oct 1997) for the Ricks look.
// A bright sunny riverside park by a wide river: a big mown field, a paved promenade with a railing along the bank, the
// river (moving ripples, boats), two bridges, the far bank with a tree line, a generic 1990s city skyline with one tall
// tower with a stepped crown (no logos), a red palace-style hotel on a green hill, blue hills behind; a stage with a plain
// red banner ("TUG OF WAR"), food stalls with striped awnings and steaming baskets, red lanterns and red/white bunting on
// poles, balloons, trees and palms, flying birds, card-crowd spectators that cheer. Props: the long thick cream nylon
// rope with a red centre ribbon whose state is a pure function of its inputs (tension stretch/thin, fibres popping, the
// snap into two recoiling whipping ends); flying "arm" props (sleeve + noodle arm + hand, cartoon, no blood); an
// instanced card crowd for the two endless lines along the rope (stand / pull / fallen / cheer); a first-aid box; a
// stretcher; a cool box full of ice with two hands poking out; a white ambulance with red stripes and a flashing light;
// a whistle; a referee's flag; a shoulder bandage. Sticky specs for 1997 Taiwanese people, YANG, CHEN and the referee.
// Same recipe as war.js: painted textures with relief (kit.js paint), bevelled shapes with baked ink normals
// (interiors.js makeKit), MeshStandard materials (tone.js wraps them). 1 unit = 1 m, y up. Every update is a pure
// function of t (frames render out of order on 8 machines).
//
//   import * as TUG from '../../prototypes/ricks-look/tug.js';
//   const W = X.addSet('park', TUG.riversidePark(THREE, {}));   // outdoor set: use env 'day' (page sky + clouds)
//     origin = the middle of the field (y = 0). Camera "front" looks from +z toward -z: the stage and stalls are at
//     -z (z -14..-17), the river promenade at z -30, the river z -34..-120, the city beyond. The rope line runs along x
//     at z = 0 (marks.rope). Lantern strings at z -9, bunting at z -6 and z +9 (along x, 4-5 m up).
//     update(t, s) animates boats, birds, lanterns, bunting, balloons, steam and the spectator cards (billboarded to
//       the shot's camera). Shot options: s.spect = false hides the spectator cards; s.spectK = cheer 0..1 (or fn t);
//       s.spectFall = { t0, x0 } makes spectators near x0 drop to the grass after t0 (domino).
//     marks (set-local Vector3): rope (0,0,0), centre (0,0,0), stage (front centre of the stage), stalls [...] (counter
//       fronts), balloonPost, promenade, ambulance (parking spot on the path, at +x), aid (first-aid tent spot)
//     userData: skipTone, fog, update, marks, cams, kind
//   TUG.rope(THREE, { len: 140, r: 0.034 }) -> Group (put it at hand height; local x runs along the rope, centre x=0)
//     rope.userData.set(t, { tension 0..1, snap 0..1 (progress over ~1.3 s) or age (s since the snap), bx (break x,
//       default -1.0), sag, base (y offset of the whole rope: -0.93 = lying on the grass), lift { x, h, w } (raise a
//       stretch round x by h, gaussian width w: the referee holding up the centre), ground (y the slack tails fall to) });  rope.userData.pointAt(x) -> world point on
//       the centreline in the last set() state (x = rope-local x). rope.userData.ribbon (the centre bow).
//   TUG.farCrowd(THREE, { x0, x1, spacing, z: 0.45, seed, skip: [[xa, xb], ...] }) -> InstancedMesh of painted cards along
//     the rope (alternating sides). userData.update(t, camWorldPos, { pull 0..1 (0 stand holding low .. 1 lean back),
//     pick 0..1 (bending to pick the rope up), fall: { t0, x0, speed } (domino fall after t0 from x0), cheer, centre })
//   TUG.armProp(THREE, { shirt }) -> Group: origin at the torn sleeve end, arm along -y, hand at y -0.66
//   TUG.bandage(THREE) -> Group: white shoulder dressing (add to c.body at c.arms.l.sh)
//   TUG.armless(c, on): hides (on) or shows a sticky character's left forearm/hand (the sleeve stays, hanging empty)
//   TUG.firstAidBox, stretcher, coolBox (userData.arms: the two hand props), ambulance (userData.set(t, { doors 0..1,
//     light: on })), whistle, refFlag, (THREE) -> Groups (origin on the floor / at the grip)
//   TUG.personSpec(seed, o), yangSpec(), chenSpec(), refSpec(), medicSpec(seed) -> makeSticky specs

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
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function canvasTex(T, w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const INK = '#17121c', LIMB = '#86707a';

// ================================================================ MATERIALS =========================================
function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const lawn = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7), base = '#5fb03a'; x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 70, [sh(base, 0.86), sh(base, 1.1), 'rgb(150,196,70)'], 0.08, 0.18, 20, 90);
    for (let i = 0; i < 5200; i++) { const u = r() * w, v = r() * h, l = 4 + r() * 7, a = -Math.PI / 2 + (r() - 0.5) * 0.9, lt = r() < 0.5;
      x.strokeStyle = lt ? rgba(sh(base, 1.25, 10), 0.5) : rgba(sh(base, 0.72), 0.45); x.lineWidth = 1.6; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke();
      hx.strokeStyle = lt ? '#b0b0b0' : '#404040'; hx.lineWidth = 1.6; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); hx.stroke(); }
    for (let i = 0; i < 26; i++) { x.fillStyle = ['#fff6e0', '#ffd84a', '#f6a0c8'][i % 3]; x.beginPath(); x.arc(r() * w, r() * h, 2.4, 0, TAU); x.fill(); } }, { strength: 1.4 });
  const paver = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9), n = 8, s = w / n; x.fillStyle = '#9a8a7a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = ['#e2c8a8', '#d8b494', '#c89a7e', '#e8d6bc'][Math.floor(r() * 4)]; x.fillStyle = K.jitter(c, 0.92 + r() * 0.14, 0); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); hx.fillStyle = '#a0a0a0'; hx.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); } }, { strength: 1.4 });
  const water = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = '#3f9ed8'; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 40, ['rgb(52,140,206)', 'rgb(88,182,232)'], 0.15, 0.3, 30, 120);
    for (let i = 0; i < 260; i++) { const u = r() * w, v = r() * h, l = 14 + r() * 40; x.strokeStyle = r() < 0.6 ? 'rgba(235,250,255,.75)' : 'rgba(30,100,170,.5)'; x.lineWidth = 2 + r() * 2.5; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + l / 2, v - 3, u + l, v); x.stroke();
      hx.strokeStyle = '#c0c0c0'; hx.lineWidth = 3; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u + l, v); hx.stroke(); } }, { strength: 1.2, floor: 0 });
  const stone = K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#b8ad9c'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h); const rows = 4, rh = h / rows;
    for (let j = 0; j < rows; j++) { let u = (j % 2) * 40; while (u < w + 80) { const bw = 60 + r() * 50, c = K.jitter('#cfc4b0', 0.85 + r() * 0.2, (r() - 0.5) * 10); x.fillStyle = c; x.fillRect(u + 3, j * rh + 3, bw - 6, rh - 6); hx.fillStyle = '#b0b0b0'; hx.fillRect(u + 3, j * rh + 3, bw - 6, rh - 6); u += bw; } } }, { strength: 2 });
  const fol = (base, seed) => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { const u = r() * w, v = r() * h, R = 30 + r() * 50; x.fillStyle = sh(base, 1.08 + r() * 0.08, 4); x.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + r() * 0.3, rr = R * (0.75 + r() * 0.3); x.lineTo(u + Math.cos(a) * rr, v + Math.sin(a) * rr * 0.8); } x.closePath(); x.fill();
      hx.fillStyle = '#b0b0b0'; hx.beginPath(); hx.ellipse(u, v, R * 0.9, R * 0.7, 0, 0, TAU); hx.fill(); } }, { strength: 0.8, blur: 2.5 });
  const bark = K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(13), base = '#7a5a40'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const u = r() * w, wd = 3 + r() * 8; x.fillStyle = rgba(r() < 0.5 ? sh(base, 0.7) : sh(base, 1.25), 0.55); hx.fillStyle = r() < 0.5 ? '#303030' : '#c8c8c8'; let v = 0; while (v < h) { const l = 20 + r() * 60; x.fillRect(u, v, wd, l); hx.fillRect(u, v, wd, l); v += l + r() * 30; } } }, { strength: 2 });
  const ropeT = K.paint(T, 256, 64, (x, hx, w, h) => { x.fillStyle = '#efe6cc'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    // three-strand lay: diagonal strands with a shadowed groove between them
    for (let i = -4; i < 12; i++) { const u = i * 32; x.fillStyle = 'rgba(150,128,92,.55)'; x.beginPath(); x.moveTo(u, 0); x.lineTo(u + 8, 0); x.lineTo(u + 8 + 32, h); x.lineTo(u + 32, h); x.fill();
      x.fillStyle = 'rgba(255,252,240,.7)'; x.beginPath(); x.moveTo(u + 14, 0); x.lineTo(u + 20, 0); x.lineTo(u + 52, h); x.lineTo(u + 46, h); x.fill();
      hx.fillStyle = '#202020'; hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u + 8, 0); hx.lineTo(u + 40, h); hx.lineTo(u + 32, h); hx.fill(); }
    for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(120,100,70,${0.08 + Math.random() * 0.1})`; x.fillRect((i * 37) % w, (i * 13) % h, 6, 1); } }, { strength: 2.2, floor: 0 });
  const M = {
    lawn: X(lawn, { roughness: 0.95 }), paver: X(paver, { roughness: 0.9 }), stone: X(stone, { roughness: 0.9 }), bark: X(bark, { roughness: 0.95 }),
    water: X(water, { roughness: 0.2, metalness: 0.05, emissive: '#0c4a80', emissiveIntensity: 0.18 }),
    folA: X(fol('#3f9a3a', 21), { flatShading: true, roughness: 0.9 }), folB: X(fol('#5ab23a', 22), { flatShading: true, roughness: 0.9 }), folC: X(fol('#2f8a46', 23), { flatShading: true, roughness: 0.9 }),
    hill: S({ color: '#5f9a62', roughness: 1, flatShading: true }), hillFar: S({ color: '#7fa6a8', roughness: 1, flatShading: true }),
    rope: X(ropeT, { roughness: 0.85 }), ropeEnd: S({ color: '#f2ead4', roughness: 0.9 }),
    red: S({ color: '#e0262a', roughness: 0.55 }), redD: S({ color: '#a8181e', roughness: 0.6 }), gold: S({ color: '#f2b62a', roughness: 0.35, metalness: 0.4 }), yellow: S({ color: '#ffd23a', roughness: 0.6 }),
    white: S({ color: '#f6f4ee', roughness: 0.7 }), cream: S({ color: '#f2e6c8', roughness: 0.8 }), black: S({ color: '#24222a', roughness: 0.5 }), grey: S({ color: '#9aa2aa', roughness: 0.6 }),
    steel: S({ color: '#b8c0c8', roughness: 0.35, metalness: 0.6 }), blue: S({ color: '#1f6ad8', roughness: 0.55 }), green: S({ color: '#2f9a4a', roughness: 0.6 }), orange: S({ color: '#ff8a2a', roughness: 0.6 }),
    wood: X(K.planks(T, { base: '#b07a48', n: 6, seed: 61, butt: false, w: 512, h: 512 }), { roughness: 0.75 }), woodD: X(K.planks(T, { base: '#7a5232', n: 4, seed: 64, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.7 }),
    bamboo: S({ color: '#e2c27a', roughness: 0.7 }), glass: S({ color: '#2a4a6a', roughness: 0.15, metalness: 0.5 }), glassL: S({ color: '#8ac8f0', roughness: 0.1, metalness: 0.3 }),
    rubber: S({ color: '#2a2a2e', roughness: 0.9 }), limb: S({ color: LIMB, roughness: 0.8 }),
    ice: new T.MeshStandardMaterial({ color: '#cdeeff', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.86, emissive: '#5aa8d8', emissiveIntensity: 0.2 }),
    lamp: new T.MeshStandardMaterial({ color: '#ff3a2a', emissive: '#e0301a', emissiveIntensity: 0.55, roughness: 0.5 }),
    flashR: new T.MeshStandardMaterial({ color: '#ff2a2a', emissive: '#ff1a1a', emissiveIntensity: 0, roughness: 0.3 }), flashB: new T.MeshStandardMaterial({ color: '#2a6aff', emissive: '#1a4aff', emissiveIntensity: 0, roughness: 0.3 }),
    ink: new T.MeshBasicMaterial({ color: INK }),
  };
  K.foliageTint(T, M.folA); K.foliageTint(T, M.folB); K.foliageTint(T, M.folC);
  return M; }); }

// window texture for towers: a grid of windows on a coloured facade (reused with different tints)
function towerTex(T, kind) { return cache(T, 'tower' + kind, () => K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(30 + kind);
  const fac = ['#e8e0d0', '#c8d4dc', '#f2e6cc', '#b8c8d8', '#e6d2b8', '#d8dce0'][kind % 6], win = ['#5a7a9a', '#3f6a8a', '#7aa0c0', '#4a6a8a', '#6a8ab0', '#4a5a6a'][kind % 6];
  x.fillStyle = fac; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  const cols = kind % 2 ? 8 : 6, rows = 16, cw = w / cols, rh = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { x.fillStyle = K.jitter(win, 0.85 + r() * 0.4, 0); x.fillRect(i * cw + cw * 0.18, j * rh + rh * 0.22, cw * 0.64, rh * 0.56);
    x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(i * cw + cw * 0.18, j * rh + rh * 0.22, cw * 0.64, rh * 0.12); hx.fillStyle = '#404040'; hx.fillRect(i * cw + cw * 0.18, j * rh + rh * 0.22, cw * 0.64, rh * 0.56); }
  if (kind % 3 === 0) { x.fillStyle = 'rgba(0,0,0,.08)'; for (let j = 0; j < rows; j++) x.fillRect(0, j * rh, w, 3); } }, { strength: 1.2 })); }

// ================================================================ PIECES ============================================
function clumpGeo(T, r, R, s = [1, 1, 1], detail = 1) { const g = new T.IcosahedronGeometry(R, detail), p = g.attributes.position, o = [r() * 50, r() * 50];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.84 + 0.32 * h01(Math.round(x * 13 / R + o[0]) * 7.1 + Math.round((y + z) * 13 / R + o[1])); p.setXYZ(i, x * n * s[0], y * n * s[1], z * n * s[2]); }
  g.computeVertexNormals(); return g; }
// round park tree (camphor / banyan-like): a stout trunk, a few limbs and a big faceted crown of clumps
function parkTree(T, k, M, x, z, h, seed, p) { const r = K.rng(seed * 31 + 7), g = k.group(x, 0, z, r() * TAU, p);
  k.cyl(0.18 * h / 7, 0.32 * h / 7, h * 0.5, M.bark, 0, h * 0.25, 0, { p: g, seg: 9 });
  for (let b = 0; b < 3; b++) { const a = b / 3 * TAU + r(); k.tube([[0, h * 0.42, 0], [Math.cos(a) * h * 0.16, h * 0.56, Math.sin(a) * h * 0.16], [Math.cos(a) * h * 0.24, h * 0.66, Math.sin(a) * h * 0.24]], 0.07 * h / 7, M.bark, { p: g, segs: 6, radial: 6 }); }
  const mats3 = [M.folA, M.folB, M.folC], fm = mats3[Math.floor(r() * 3)];
  for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * h * 0.24; k.mesh(clumpGeo(T, r, h * (0.17 + r() * 0.07), [1.15, 0.8, 1.15], 1), i % 3 ? fm : mats3[(i + seed) % 3], Math.cos(a) * d, h * (0.66 + r() * 0.2), Math.sin(a) * d, { p: g, ink: 'none', cls: 'silhouette' }); }
  return g; }
// a red paper lantern: an oblate ball with ribs, gold caps and a tassel; origin at the top hook
export function lantern(T, o = {}) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g), s = o.s ?? 1;
  const ball = k.sph(0.22 * s, M.lamp, 0, -0.26 * s, 0, { seg: 18, seg2: 12 }); ball.scale.set(1, 0.82, 1);
  for (let i = 0; i < 6; i++) { const m = k.mesh(new T.TorusGeometry(0.222 * s, 0.006 * s, 4, 24), M.redD, 0, -0.26 * s, 0, { ink: 'none', cast: false }); m.rotation.y = i / 6 * Math.PI; m.scale.set(1, 0.82, 1); }
  k.cyl(0.11 * s, 0.11 * s, 0.05 * s, M.gold, 0, -0.08 * s, 0, { seg: 12 }); k.cyl(0.1 * s, 0.1 * s, 0.05 * s, M.gold, 0, -0.44 * s, 0, { seg: 12 });
  k.cyl(0.014 * s, 0.014 * s, 0.07 * s, M.gold, 0, -0.03 * s, 0, { seg: 6 }); k.cyl(0.03 * s, 0.005 * s, 0.16 * s, M.yellow, 0, -0.55 * s, 0, { seg: 8 });
  g.traverse(q => { if (q.isMesh) q.castShadow = false; }); return g; }
// waving bunting pennant geometry (one triangle, hangs from y 0 down)
function pennantGeo(T, w = 0.36, h = 0.46) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-w / 2, 0, 0, w / 2, 0, 0, 0, -h, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2)); return g; }
// a festival pole: a tall red-and-white post with a gold knob
function pole(k, M, x, z, h, p) { const g = k.group(x, 0, z, 0, p); k.cyl(0.07, 0.09, h, M.white, 0, h / 2, 0, { p: g, seg: 10 }); for (let y = 0.4; y < h - 0.3; y += 0.8) k.cyl(0.095, 0.095, 0.3, M.red, 0, y, 0, { p: g, seg: 10 }); k.sph(0.12, M.gold, 0, h + 0.08, 0, { p: g }); k.cyl(0.25, 0.3, 0.12, M.grey, 0, 0.06, 0, { p: g, seg: 12 }); return g; }
// a striped stall awning texture
function stripeTex(T, a, b) { return cache(T, 'stripe' + a + b, () => canvasTex(T, 256, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * w / 8, 0, w / 8, h); } x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, h - 8, w, 8); })); }
// stage banner: red cloth, gold border, "TUG OF WAR" in yellow with an ink outline
function bannerTex(T) { return cache(T, 'banner', () => canvasTex(T, 1024, 384, (x, w, h) => { x.fillStyle = '#d8201e'; x.fillRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.15)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#f6c02a'; x.lineWidth = 16; x.strokeRect(24, 24, w - 48, h - 48); x.lineWidth = 5; x.strokeRect(44, 44, w - 88, h - 88);
  for (const cx of [110, w - 110]) { x.fillStyle = '#f6c02a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 22 : 54; x.lineTo(cx + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } x.closePath(); x.fill(); }
  x.font = '800 150px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 22; x.strokeStyle = '#5a0a0a'; x.strokeText('TUG OF WAR', w / 2, h / 2 + 8); x.fillStyle = '#ffd84a'; x.fillText('TUG OF WAR', w / 2, h / 2 + 8); })); }
// stall sign: a bowl of noodles / dumplings / skewers pictogram on a yellow board (no words)
function stallSignTex(T, kind) { return cache(T, 'sign' + kind, () => canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = ['#ffd23a', '#fff1c8', '#ff9a3a', '#c8f0a0'][kind % 4]; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8181e'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  x.lineWidth = 6; x.strokeStyle = INK; x.fillStyle = '#e8402e';
  if (kind % 3 === 0) { x.beginPath(); x.arc(w / 2, h * 0.45, 44, 0, Math.PI); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = '#f6e6a0'; x.lineWidth = 5; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(w / 2 + i * 12, h * 0.45); x.quadraticCurveTo(w / 2 + i * 14, h * 0.15, w / 2 + i * 8 + 30, h * 0.08); x.stroke(); } }
  else if (kind % 3 === 1) { for (const dx of [-46, 0, 46]) { x.fillStyle = '#fbf4e2'; x.beginPath(); x.ellipse(w / 2 + dx, h * 0.55, 22, 18, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(w / 2 + dx - 8, h * 0.42); x.lineTo(w / 2 + dx, h * 0.34); x.lineTo(w / 2 + dx + 8, h * 0.42); x.stroke(); } }
  else { for (const dx of [-30, 0, 30]) { x.strokeStyle = '#8a5a2a'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2 + dx - 30, h * 0.85); x.lineTo(w / 2 + dx + 20, h * 0.15); x.stroke(); x.fillStyle = '#c8502a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w / 2 + dx - 14 + i * 12, h * 0.62 - i * 16, 10, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); } } } })); }

// ================================================================ SPECTATOR / CROWD CARDS ==========================
// atlas: 8 variants x 4 rows (0 stand holding the rope low, 1 lean back pulling, 2 fallen on the grass, 3 cheering),
// cells 128 x 256 in a 1024 x 1024 canvas. Figures face the viewer (slightly to their left = toward +x on the rope).
const SHIRTS = ['#e8402e', '#2a7ae0', '#ffc81e', '#3fb04a', '#f2f2ea', '#ff7a2a', '#8a4ad0', '#1fb0c8'];
function crowdAtlas(T) { return cache(T, 'tugAtlas', () => canvasTex(T, 1024, 1024, (x) => {
  x.lineJoin = 'round'; x.lineCap = 'round';
  for (let v = 0; v < 8; v++) for (let row = 0; row < 4; row++) { x.save(); x.translate(v * 128, row * 256);
    const shirt = SHIRTS[v], pants = ['#2a3a5a', '#3a3a44', '#5a4a3a', '#1f2a44'][v % 4], cap = v % 3 === 1 ? ['#e8402e', '#1f5fb8', '#ffffff', '#2f9a4a'][v % 4] : null, band = v % 3 === 2 && v !== 5;
    const limb = (pts) => { x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = '#a28a96'; x.lineWidth = 6; x.stroke(); };
    const torso = (cx, cy, rot = 0) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.beginPath(); x.ellipse(0, 0, 30, 50, 0, Math.PI, 0); x.lineTo(28, 46); x.lineTo(-28, 46); x.closePath(); x.fillStyle = shirt; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
      x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(10, -40, 18, 84); x.fillStyle = pants; x.fillRect(-27, 30, 54, 16); x.strokeRect(-27, 30, 54, 16);
      x.fillStyle = K.shade(shirt, 0.8); x.beginPath(); x.moveTo(-14, -48); x.lineTo(0, -34); x.lineTo(14, -48); x.closePath(); x.fill(); x.restore(); };
    const head = (cx, cy, mouth) => { x.beginPath(); x.ellipse(cx, cy, 38, 34, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
      if (cap) { x.fillStyle = cap; x.beginPath(); x.ellipse(cx, cy - 14, 38, 22, 0, Math.PI, 0); x.fill(); x.lineWidth = 5; x.stroke(); x.fillRect(cx - 2, cy - 18, 46, 8); x.strokeRect(cx - 2, cy - 18, 46, 8); }
      else { x.fillStyle = ['#1a1414', '#2a1a12', '#141010', '#3a2416'][v % 4]; x.beginPath(); x.ellipse(cx, cy - 16, 38, 20, 0, Math.PI, 0); x.fill(); x.lineWidth = 5; x.stroke(); if (band) { x.fillStyle = '#e8262a'; x.fillRect(cx - 37, cy - 20, 74, 9); } }
      x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 12, cy + 2, 4.5, 6, 0, 0, TAU); x.fill(); }
      x.lineWidth = 4; x.beginPath(); if (mouth === 'o') { x.ellipse(cx, cy + 18, 8, 7, 0, 0, TAU); x.stroke(); x.fillStyle = '#7a2a3a'; x.fill(); } else if (mouth === 'grit') { x.fillStyle = '#ffffff'; x.fillRect(cx - 10, cy + 13, 20, 8); x.strokeRect(cx - 10, cy + 13, 20, 8); } else { x.moveTo(cx - 10, cy + 15); x.quadraticCurveTo(cx, cy + 23, cx + 10, cy + 15); x.stroke(); } };
    if (row === 0) { limb([[54, 236], [56, 186]]); limb([[74, 236], [72, 186]]); torso(64, 150); limb([[44, 126], [50, 160], [86, 168]]); limb([[84, 126], [92, 150], [98, 166]]); head(64, 92, 'smile'); }
    if (row === 1) { limb([[40, 250], [52, 196], [58, 186]]); limb([[96, 246], [76, 194], [70, 186]]); torso(64, 150); limb([[48, 124], [80, 130], [112, 134]]); limb([[82, 126], [100, 130], [118, 132]]); head(60, 92, 'grit'); }
    if (row === 2) { limb([[40, 246], [96, 250]]); limb([[44, 238], [104, 236]]); torso(46, 212, -0.25); limb([[30, 186], [14, 222], [10, 244]]); limb([[60, 190], [86, 214], [100, 228]]); head(42, 156, 'o'); x.fillStyle = 'rgba(0,0,0,0)'; }
    if (row === 3) { limb([[54, 236], [56, 186]]); limb([[74, 236], [72, 186]]); torso(64, 150); limb([[40, 124], [24, 84], [20, 54]]); limb([[88, 124], [104, 84], [108, 54]]); head(64, 92, 'o'); }
    x.restore(); } })); }
// instanced painted cards with billboarding; list entries { x, y, z, v, row, flip, ph, lean, s }
function cardMesh(T, list, o = {}) { const geo = new T.PlaneGeometry(0.9, 1.8); geo.translate(0, 0.9, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas(T), alphaTest: 0.5, side: T.DoubleSide });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, 3.0 - aCell.y)) * vec2(0.125, 0.25);'); };
  m.customProgramCacheKey = () => 'tugCard';
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = true; mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  mesh.userData.cell = cell; mesh.userData.list = list; return mesh; }
const M4 = { };
function cardSet(T, mesh, i, P, yaw, lean, sx, row, v) { const q = M4.q || (M4.q = new T.Quaternion()), e = M4.e || (M4.e = new T.Euler(0, 0, 0, 'YXZ')), m = M4.m || (M4.m = new T.Matrix4()), s = M4.s || (M4.s = new T.Vector3());
  e.set(0, yaw, lean); q.setFromEuler(e); s.set(sx, Math.abs(sx), 1); m.compose(P, q, s); mesh.setMatrixAt(i, m); mesh.userData.cell.setXY(i, v, row); }

// the two endless lines along the rope. x0..x1 along rope-local x (z alternates +-o.z); o.skip = [[xa, xb]] keeps gaps
// for the full sticky characters. Coordinates are in the mesh's parent space (add it to the scene and place it with
// .position / .rotation.y like the rope).
export function farCrowd(T, o = {}) { const r = K.rng(o.seed ?? 5), list = [], sp = o.spacing ?? 0.95, z = o.z ?? 0.45;
  for (let x = o.x0 ?? -70; x <= (o.x1 ?? 70); x += sp) { if (Math.abs(x) < (o.gap ?? 2.2)) continue; if ((o.skip || []).some(([a, b]) => x > a && x < b)) continue;
    const side = list.length % 2 ? 1 : -1; list.push({ x: x + (r() - 0.5) * 0.25, z: side * z + (r() - 0.5) * 0.12, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.8 + r() * 0.4, team: x < 0 ? -1 : 1, s: 0.92 + r() * 0.14 }); }
  const mesh = cardMesh(T, list); const P = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3();
  mesh.userData.update = (t, camW, q = {}) => { mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert(); if (camW) lc.copy(camW).applyMatrix4(inv); else lc.set(0, 2, 20);
    const pull = q.pull ?? 1, pick = q.pick ?? 0, F = q.fall, cheer = q.cheer ?? 0;
    list.forEach((p, i) => { const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), sg = Math.sign(p.team * (Math.cos(yaw) || 1e-3));   // sg > 0: this puller leans toward screen right
      let row = pull > 0.5 ? 1 : 0, amt = (0.3 + Math.sin(t * 5.2 * p.f + p.ph) * 0.05) * pull, y = 0;
      if (pick > 0) { row = 0; amt = 0; y = -0.3 * Math.sin(Math.PI * pick); }
      if (F) { const tf = F.t0 + Math.abs(p.x - (F.x0 ?? 0)) / (F.speed ?? 14); if (t > tf) { const k = clamp((t - tf) / 0.25); row = k > 0.5 ? 2 : 1; amt = k > 0.5 ? 0 : 0.3 + 0.9 * k; } }
      if (cheer > 0 && !F) { row = 3; y = Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.12 * cheer; amt = Math.sin(t * 3 + p.ph) * 0.05; }
      const dc = Math.hypot(lc.x - p.x, lc.z - p.z); P.set(p.x, y, p.z); cardSet(T, mesh, i, P, yaw, -sg * amt, (dc < 3 ? 1e-4 : -sg * p.s), row, p.v); });
    mesh.instanceMatrix.needsUpdate = true; mesh.userData.cell.needsUpdate = true; };
  mesh.userData.update(0, null, {}); return mesh; }

// ================================================================ THE PARK ==========================================
export function riversidePark(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'riversidePark'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 32);
  const skip = [], upd = [];
  // ---- ground: the field (lawn), the promenade, the embankment, the river, the far bank ----
  { const g = new T.PlaneGeometry(700, 340, 1, 1).rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 700 / 6, uv.getY(i) * 340 / 6);
    const m = k.mesh(g, M.lawn, 0, 0, 170 - 30, { ink: 'none', cast: false, cls: 'silhouette' }); m.userData.noCheck = true;
    // mowing stripes: long pale bands along x
    const sm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.07, depthWrite: false }); for (let z = -26; z < 60; z += 6) { const s = new T.Mesh(new T.PlaneGeometry(700, 3).rotateX(-Math.PI / 2), sm); s.position.set(0, 0.006, z); s.userData.noCheck = s.userData.noDepth = true; s.userData.inkClass = 'hidden'; s.userData.keep = true; root.add(s); skip.push(s); } }
  // promenade: paved strip with a kerb, railing posts and rails, benches, lamp posts
  k.box(700, 0.08, 5, M.paver, 0, 0.04, -31, { r: 0, uv: 2.2, cast: false, cls: 'silhouette' }); k.box(700, 0.16, 0.25, M.stone, 0, 0.08, -28.4, { r: 0.02, uv: 1, cast: false });
  k.box(700, 2.2, 1.2, M.stone, 0, -1.0, -34.1, { r: 0, uv: 1.4, cls: 'silhouette' });
  for (let x = -120; x <= 120; x += 2.5) k.cyl(0.05, 0.05, 1.0, M.white, x, 0.55, -33.3, { seg: 8 });
  for (const y of [1.0, 0.6]) k.box(240, 0.06, 0.06, M.white, 0, y, -33.3, { r: 0.01 });
  for (let x = -100; x <= 100; x += 16) { const g = k.group(x, 0, -29.3, 0); k.cyl(0.06, 0.08, 4.2, M.black, 0, 2.1, 0, { p: g, seg: 8 }); k.box(0.5, 0.08, 0.08, M.black, 0.2, 4.1, 0, { p: g, r: 0.01 }); k.sph(0.18, M.white, 0.42, 3.95, 0, { p: g }); }
  for (let x = -90; x <= 90; x += 22) { const g = k.group(x + 7, 0, -30.2, 0); k.box(1.8, 0.08, 0.45, M.wood, 0, 0.45, 0, { p: g, r: 0.02 }); k.box(1.8, 0.4, 0.06, M.wood, 0, 0.72, -0.22, { p: g, r: 0.02 }); for (const sx of [-0.7, 0.7]) k.box(0.08, 0.45, 0.45, M.black, sx, 0.22, 0, { p: g, r: 0.01 }); }
  // the river
  const waterM = M.water; const wtr = new T.Mesh(new T.PlaneGeometry(1400, 90).rotateX(-Math.PI / 2), waterM); wtr.position.set(0, -1.35, -79); wtr.receiveShadow = true; wtr.userData.noCheck = true; wtr.userData.keep = true; wtr.userData.inkClass = 'hidden';
  { const uv = wtr.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1400 / 18, uv.getY(i) * 90 / 18); } root.add(wtr);
  upd.push((t) => { waterM.map.offset.set(t * 0.018, t * 0.006); if (waterM.normalMap) waterM.normalMap.offset.copy(waterM.map.offset); });
  // far bank: embankment, grass, a tree line, a road with a low wall
  k.box(1400, 2.0, 3, M.stone, 0, -0.9, -125.5, { r: 0, uv: 2, cls: 'silhouette', cast: false }); k.box(1400, 0.2, 60, M.lawn, 0, 0.0, -157, { r: 0, uv: 4, cast: false, cls: 'silhouette' });
  // ---- city skyline (far bank, z -170 .. -420) ----
  { const towerM = [0, 1, 2, 3, 4, 5].map(i => { const tx = towerTex(T, i); return new T.MeshStandardMaterial({ map: tx.map, normalMap: tx.normalMap, normalScale: new T.Vector2(0.4, 0.4), roughness: 0.7 }); });
    const roofM = M.grey; const rr = K.rng(77);
    for (let i = 0; i < 70; i++) { const x = (rr() - 0.5) * 760, z = -180 - rr() * 240, w = 14 + rr() * 22, d = 12 + rr() * 18, h = 18 + Math.pow(rr(), 1.6) * 70 * (1 - Math.abs(x) / 600); if (Math.abs(x + 70) < 30 && z < -260) continue;
      const m = k.box(w, h, d, towerM[i % 6], x, h / 2, z, { r: 0.2, cls: 'silhouette' }); { const uv = m.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * w / 24, uv.getY(j) * h / 30); }
      k.box(w + 0.6, 0.8, d + 0.6, roofM, x, h + 0.4, z, { r: 0.1 }); if (rr() < 0.5) { k.cyl(1.4, 1.4, 2.6, M.steel, x + w * 0.2, h + 2, z, { seg: 10 }); }
      if (rr() < 0.25) k.box(w * 0.5, 3.5, d * 0.5, roofM, x - w * 0.1, h + 2.2, z, { r: 0.1 }); }
    // the tall tower with a stepped crown (generic; a 1990s Taipei skyscraper, no logos)
    { const x = -70, z = -300, w = 34, H = 205, g = k.group(x, 0, z, 0.3); const m = k.box(w, H, w * 0.8, towerM[3], 0, H / 2, 0, { p: g, r: 0.3, cls: 'silhouette' }); { const uv = m.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * w / 18, uv.getY(j) * H / 22); }
      for (const [s, dy] of [[0.86, 8], [0.7, 8], [0.52, 7]]) { const y0 = H + [0, 8, 16][[0.86, 0.7, 0.52].indexOf(s)]; k.box(w * s, dy, w * 0.8 * s, M.glass, 0, y0 + dy / 2, 0, { p: g, r: 0.2 }); k.box(w * s + 1, 0.8, w * 0.8 * s + 1, M.white, 0, y0 + dy, 0, { p: g, r: 0.1 }); }
      k.cyl(0.6, 0.9, 30, M.white, 0, H + 23 + 15, 0, { p: g, seg: 8 }); k.box(w + 2, 4, w * 0.8 + 2, M.glass, 0, 12, 0, { p: g, r: 0.2 }); }
    // hills behind the city (two hazy layers)
    for (let i = 0; i < 18; i++) { const x = -900 + i * 105 + rr() * 40, R = 120 + rr() * 110; k.mesh(clumpGeo(T, rr, R, [1.7, 0.6, 0.8], 1), M.hill, x, -R * 0.12, -620 - rr() * 80, { ink: 'none', cls: 'silhouette', cast: false }); }
    for (let i = 0; i < 12; i++) { const x = -1100 + i * 200 + rr() * 60, R = 220 + rr() * 140; k.mesh(clumpGeo(T, rr, R, [1.8, 0.7, 0.8], 1), M.hillFar, x, -R * 0.1, -980 - rr() * 100, { ink: 'none', cls: 'silhouette', cast: false }); }
    // the red palace-style hotel on a green hill (right): red walls, white balconies, a golden-yellow hip roof with flying eaves
    { const g = k.group(230, 0, -330, -0.35); k.mesh(clumpGeo(T, rr, 90, [1.6, 0.55, 1.0], 1), M.folC, 0, -8, -20, { p: g, ink: 'none', cls: 'silhouette', cast: false });
      const by = 34; k.box(110, 26, 22, M.red, 0, by + 13, 0, { p: g, r: 0.3 }); for (let j = 0; j < 4; j++) k.box(111, 0.8, 23, M.white, 0, by + 4 + j * 6, 0, { p: g, r: 0.1 }); for (let i = 0; i < 22; i++) k.box(0.8, 26, 22.5, M.redD, -52 + i * 5, by + 13, 0, { p: g, r: 0.1 });
      const roof = (w, d, h, y, p) => { const s = new T.Shape(); s.moveTo(-w / 2 - 4, 0); s.quadraticCurveTo(-w / 2, 0.8, -w / 2 + 2, 1.2); s.lineTo(-w / 2 + d * 0.5, h); s.lineTo(w / 2 - d * 0.5, h); s.lineTo(w / 2 - 2, 1.2); s.quadraticCurveTo(w / 2, 0.8, w / 2 + 4, 0); s.closePath(); k.ext(s, d + 6, M.gold, 0, y, 0, { p, bevel: 0.2 }); };
      roof(118, 22, 10, by + 26, g); k.box(30, 12, 16, M.red, 0, by + 42, 0, { p: g, r: 0.2 }); roof(36, 16, 8, by + 48, g); }
  }
  // ---- bridges: a red steel arch bridge crossing diagonally on the right, a long girder bridge on the left ----
  { const g = k.group(78, 0, -80, -0.62); const L = 120;
    k.box(14, 1.4, L, M.grey, 0, 3.6, 0, { p: g, r: 0.1, cls: 'silhouette' }); for (const sx of [-6.6, 6.6]) k.box(0.3, 1.1, L, M.white, sx, 4.8, 0, { p: g, r: 0.05 });
    for (const z of [-40, 0, 40]) k.box(5, 5, 6, M.stone, 0, 0.5, z, { p: g, r: 0.1 });
    for (const sx of [-6.2, 6.2]) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([sx, 4.3 + Math.sin(u * Math.PI) * 22, -L / 2 + 8 + u * (L - 16)]); } k.tube(pts, 0.7, M.red, { p: g, segs: 48, radial: 8 });
      for (let i = 1; i < 12; i++) { const u = i / 12, y = 4.3 + Math.sin(u * Math.PI) * 22; k.cyl(0.12, 0.12, y - 4.3, M.white, sx, 4.3 + (y - 4.3) / 2, -L / 2 + 8 + u * (L - 16), { p: g, seg: 6 }); } }
    for (let i = 1; i < 8; i++) { const u = i / 8, y = 4.3 + Math.sin(u * Math.PI) * 22; k.box(12.4, 0.5, 0.5, M.red, 0, y, -L / 2 + 8 + u * (L - 16), { p: g, r: 0.05 }); } }
  { const g = k.group(-150, 0, -80, 0.5); k.box(12, 1.6, 140, M.white, 0, 6, 0, { p: g, r: 0.1, cls: 'silhouette' }); for (let z = -60; z <= 60; z += 20) k.box(3, 7, 4, M.stone, 0, 2, z, { p: g, r: 0.1 }); for (const sx of [-5.8, 5.8]) k.box(0.3, 1, 140, M.blue, sx, 7.3, 0, { p: g, r: 0.05 }); }
  // ---- trees: a row along the promenade, clumps at the field sides and on the far bank ----
  for (let x = -110; x <= 110; x += 12) if (Math.abs(x) > 3) parkTree(T, k, M, x + (r() - 0.5) * 3, -26.5 + (r() - 0.5) * 1.5, 7 + r() * 3, Math.round(x + 200));
  for (const [x, z] of [[-44, -18], [-48, -4], [-46, 10], [-52, 22], [46, -20], [50, -6], [48, 8], [54, 20], [-30, 26], [32, 28], [-64, -12], [64, -14]]) parkTree(T, k, M, x, z, 7.5 + r() * 3.5, Math.round(x * 3 + z));
  for (let x = -300; x <= 300; x += 9) { const R = 3 + r() * 2.5; k.mesh(clumpGeo(T, r, R, [1.2, 0.95, 1.2], 1), [M.folA, M.folB, M.folC][Math.floor(r() * 3)], x + r() * 4, 0.1 + R * 0.9, -133 - r() * 6, { ink: 'none', cls: 'silhouette', cast: false }); }
  // palms by the stalls
  for (const [x, z, h] of [[27, -18, 8], [5.5, -19, 9], [-24, -19, 8.5], [30, -11, 7]]) { const p = N.palm(T, { height: h, lean: 0.2, seed: Math.round(x * 7 + z) }); p.position.set(x, 0, z); p.userData.keep = true; root.add(p); }
  // flower beds and grass tufts round the edges (near-camera detail)
  for (let i = 0; i < 70; i++) { const a = r() < 0.5, x = (r() - 0.5) * 90, z = a ? -23 + r() * 3 : 14 + r() * 20; if (Math.abs(z) < 3) continue; const f = (i % 3 ? N.grassTuft(T, { seed: i, height: 0.35 + r() * 0.25 }) : N.flowers(T, { seed: i, height: 0.4 })); f.position.set(x, 0, z); f.userData.keep = true; root.add(f); }
  // ---- the stage (left, back): platform, steps, a red banner backdrop, a red and gold canopy, speakers, a big drum ----
  const STAGE = V(-13, 0, -16);
  { const g = k.group(STAGE.x, 0, STAGE.z, 0); k.box(10, 1.1, 5, M.wood, 0, 0.55, 0, { p: g, r: 0.02, uv: 1.2 }); k.box(10.1, 0.3, 0.12, M.red, 0, 0.95, 2.52, { p: g, r: 0.02 });
    for (let i = 0; i < 4; i++) k.box(2, 0.25, 0.35, M.woodD, 0, 0.14 + i * 0.25, 3.2 - i * 0.3, { p: g, r: 0.02 });
    const bn = new T.Mesh(new T.PlaneGeometry(8.6, 3.2), new T.MeshStandardMaterial({ map: bannerTex(T), roughness: 0.85 })); bn.position.set(0, 3.4, -2.2); g.add(bn); bn.userData.noCheck = true;
    k.box(9.2, 0.25, 0.25, M.gold, 0, 5.1, -2.25, { p: g, r: 0.03 }); for (const sx of [-4.6, 4.6]) { k.cyl(0.14, 0.16, 5.4, M.red, sx, 2.7, -2.25, { p: g, seg: 10 }); k.sph(0.2, M.gold, sx, 5.5, -2.25, { p: g }); }
    // canopy: scalloped red valance with gold trim
    k.box(10.4, 0.15, 5.4, M.redD, 0, 5.6, -0.1, { p: g, r: 0.03 }); for (let i = 0; i < 16; i++) { const m = k.mesh(new T.CircleGeometry(0.34, 14, 0, Math.PI), M.red, -4.9 + i * 0.65, 5.55, 2.62, { p: g, ink: 'none' }); m.rotation.z = Math.PI; } k.box(10.4, 0.12, 0.1, M.gold, 0, 5.6, 2.66, { p: g, r: 0.02 });
    for (const sx of [-5, 5]) { k.cyl(0.1, 0.1, 4.5, M.red, sx, 3.35, 2.4, { p: g, seg: 8 }); }
    for (const sx of [-4.2, 4.2]) { k.box(0.9, 1.5, 0.8, M.black, sx, 1.85, 1.6, { p: g, r: 0.05 }); for (const y of [1.45, 2.15]) k.cyl(0.22, 0.22, 0.05, M.grey, sx, y, 2.02, { p: g, seg: 14, rot: [Math.PI / 2, 0, 0] }); }
    const dr = k.group(-2.0, 1.1, 0.3, 0, g); k.cyl(0.55, 0.55, 0.7, M.red, 0, 0.75, 0, { p: dr, seg: 20, rot: [Math.PI / 2, 0, 0] }); for (const z of [-0.36, 0.36]) k.cyl(0.57, 0.57, 0.05, M.gold, 0, 0.75, z, { p: dr, seg: 20, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.52, 0.52, 0.02, M.cream, 0, 0.75, 0.37, { p: dr, seg: 20, rot: [Math.PI / 2, 0, 0] });
    for (const sx of [-0.4, 0.4]) k.box(0.06, 0.4, 0.06, M.woodD, sx, 0.2, 0, { p: dr, r: 0.01 });
    // mic stand
    k.cyl(0.015, 0.015, 1.5, M.black, 1.2, 1.85, 1.2, { p: g, seg: 6 }); k.sph(0.05, M.grey, 1.2, 2.62, 1.2, { p: g }); }
  // ---- food stalls (right, back): counters, striped awnings, steamers (steam puffs), signs, hanging lanterns ----
  const STALLS = [], steamers = [];
  [[7.5, '#e8262a', '#fbf6ee', 0], [12.5, '#ffd23a', '#e8262a', 1], [17.5, '#2f9a4a', '#fbf6ee', 2], [22.5, '#1f6ad8', '#fbf6ee', 3]].forEach(([x, a, b, i]) => {
    const g = k.group(x, 0, -15.5, 0), z0 = 0; const aw = new T.MeshStandardMaterial({ map: stripeTex(T, a, b), roughness: 0.7, side: T.DoubleSide });
    k.box(3.8, 1.0, 1.2, M.wood, 0, 0.5, z0 + 0.5, { p: g, r: 0.02, uv: 1 }); k.box(4.0, 0.08, 1.4, M.cream, 0, 1.04, z0 + 0.5, { p: g, r: 0.02 }); k.box(3.8, 0.35, 0.06, M.red, 0, 0.75, z0 + 1.12, { p: g, r: 0.01 });
    k.box(3.8, 2.6, 0.1, M.woodD, 0, 1.3, z0 - 1.0, { p: g, r: 0.01 }); for (const sx of [-1.9, 1.9]) for (const zz of [-1.0, 1.1]) k.cyl(0.05, 0.05, 2.7, M.steel, sx, 1.35, z0 + zz, { p: g, seg: 8 });
    { const ag = new T.PlaneGeometry(4.3, 2.5, 1, 1); const m = k.mesh(ag, aw, 0, 2.85, z0 + 0.15, { p: g, ink: 'none' }); m.rotation.x = -Math.PI / 2 + 0.28; }
    for (let j = 0; j < 9; j++) { const m = k.mesh(new T.CircleGeometry(0.24, 12, 0, Math.PI), new T.MeshStandardMaterial({ color: j % 2 ? b : a, roughness: 0.7, side: T.DoubleSide }), -2.0 + j * 0.5, 2.5, z0 + 1.36, { p: g, ink: 'none' }); m.rotation.z = Math.PI; }
    const sg = new T.Mesh(new T.PlaneGeometry(1.6, 0.8), new T.MeshStandardMaterial({ map: stallSignTex(T, i), roughness: 0.7 })); sg.position.set(0, 3.45, z0 + 1.35); sg.rotation.x = -0.05; g.add(sg); k.box(1.7, 0.9, 0.06, M.woodD, 0, 3.45, z0 + 1.31, { p: g, r: 0.01 });
    // steamer stack (bamboo baskets) and a wok / pots
    const st = k.group(-0.9, 1.08, z0 + 0.45, 0, g); for (let j = 0; j < 3; j++) k.cyl(0.3, 0.3, 0.16, M.bamboo, 0, 0.08 + j * 0.17, 0, { p: st, seg: 16 }); k.cyl(0.31, 0.24, 0.12, M.bamboo, 0, 0.58, 0, { p: st, seg: 16 }); steamers.push(new T.Vector3(x - 0.9, 1.8, -15.5 + z0 + 0.45));
    k.cyl(0.34, 0.2, 0.18, M.black, 0.6, 1.16, z0 + 0.45, { p: g, seg: 16 }); for (let j = 0; j < 4; j++) k.cyl(0.08, 0.06, 0.07, M.white, 1.3 - j * 0.2, 1.12, z0 + 0.9, { p: g, seg: 10 });
    // a hanging lantern at each front corner
    for (const sx of [-1.7, 1.7]) { const L = lantern(T, { s: 0.7 }); L.position.set(sx, 2.5, z0 + 1.25); g.add(L); L.userData.ph = sx + x; upd.push((t) => { L.rotation.z = Math.sin(t * 1.6 + L.userData.ph) * 0.08; L.rotation.x = Math.sin(t * 1.1 + L.userData.ph) * 0.05; }); }
    STALLS.push(V(x, 0, -15.5 + 1.6)); });
  // steam: soft white puffs rising from each steamer (pure in t), shared material
  { const sm = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.6, depthWrite: false, emissive: '#ffffff', emissiveIntensity: 0.35 }), puffs = [];
    steamers.forEach((p, si) => { for (let j = 0; j < 6; j++) { const m = new T.Mesh(new T.IcosahedronGeometry(0.16, 1), sm); m.userData.noCheck = m.userData.noDepth = true; m.userData.inkClass = 'hidden'; m.castShadow = false; m.userData.keep = true; root.add(m); skip.push(m); puffs.push({ m, p, ph: j / 6 + si * 0.13 }); } });
    upd.push((t) => { puffs.forEach(({ m, p, ph }) => { const a = ((t * 0.5 + ph) % 1); m.position.set(p.x + Math.sin(a * 5 + ph * 9) * 0.15 + a * 0.3, p.y + a * 1.6, p.z); m.scale.setScalar(0.6 + a * 1.8); m.material.opacity = 0.55; m.visible = a < 0.92; }); }); }
  // ---- poles with lantern strings (z -9) and bunting lines (z -6 and +9) ----
  const lanterns = [], pennants = [];
  const string = (a, b, sag, fn) => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16, q = a.clone().lerp(b, u); q.y -= Math.sin(u * Math.PI) * sag; pts.push([q.x, q.y, q.z]); } k.tube(pts, 0.012, M.black, { segs: 24, radial: 4, cast: false });
    return (u) => { const q = a.clone().lerp(b, u); q.y -= Math.sin(u * Math.PI) * sag; return q; }; };
  for (let x = -40; x < 40; x += 10) { pole(k, M, x, -9, 5.4, root); }
  pole(k, M, 40, -9, 5.4, root);
  for (let x = -40; x < 40; x += 10) { const f = string(V(x, 5.3, -9), V(x + 10, 5.3, -9), 0.7); for (let j = 1; j < 6; j++) { const L = lantern(T, { s: 0.9 }); L.position.copy(f(j / 6)); root.add(L); L.userData.keep = true; lanterns.push(L); } }
  const pen = pennantGeo(T), penM = [new T.MeshStandardMaterial({ color: '#e8262a', roughness: 0.7, side: T.DoubleSide }), new T.MeshStandardMaterial({ color: '#fbf6ee', roughness: 0.7, side: T.DoubleSide }), new T.MeshStandardMaterial({ color: '#ffd23a', roughness: 0.7, side: T.DoubleSide })];
  for (const [zz, h, x0, x1] of [[-6, 4.4, -40, 40], [-12.6, 4.8, -30, 30]]) { for (let x = x0; x <= x1; x += 10) pole(k, M, x, zz, h + 0.3, root);
    for (let x = x0; x < x1; x += 10) { const f = string(V(x, h, zz), V(x + 10, h, zz), 0.5); for (let j = 1; j < 18; j++) { const m = new T.Mesh(pen, penM[j % 2 ? 1 : (j % 4 === 0 ? 2 : 0)]); m.position.copy(f(j / 18)); m.userData.keep = true; m.userData.noCheck = true; m.castShadow = true; root.add(m); pennants.push(m); } } }
  upd.push((t) => { lanterns.forEach((L, i) => { L.rotation.z = Math.sin(t * 1.5 + i * 0.7) * 0.09; L.rotation.x = Math.sin(t * 1.2 + i * 1.3) * 0.06; });
    pennants.forEach((m, i) => { m.rotation.set(Math.sin(t * 4.2 + i * 0.55) * 0.35 + 0.15, Math.sin(t * 2.3 + i) * 0.2, 0); }); });
  // ---- balloons: a seller's post (left of the stalls) and clusters on the stall roofs ----
  const BPOST = V(3.2, 0, -11.5), balloons = [];
  { const g = k.group(BPOST.x, 0, BPOST.z, 0); k.cyl(0.05, 0.05, 1.6, M.woodD, 0, 0.8, 0, { p: g, seg: 8 }); k.box(0.6, 0.5, 0.4, M.wood, 0, 0.25, 0, { p: g, r: 0.02 }); }
  const bcols = ['#e8262a', '#ffd23a', '#2a8ae8', '#3fc04a', '#ff6ab0', '#ff8a2a', '#a05ae0', '#ffffff'];
  const balloonAt = (base, n, seed, spread, H) => { const rr = K.rng(seed); for (let i = 0; i < n; i++) { const g = new T.Group(); const c = bcols[Math.floor(rr() * bcols.length)];
      const b = new T.Mesh(new T.SphereGeometry(0.24, 18, 14), new T.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.05 })); b.scale.set(1, 1.18, 1); g.add(b); const kn = new T.Mesh(new T.ConeGeometry(0.04, 0.07, 8), b.material); kn.position.y = -0.29; kn.rotation.x = Math.PI; g.add(kn);
      const ink = new T.Mesh(new T.SphereGeometry(0.24, 18, 14), M.ink); ink.scale.set(1.05, 1.22, 1.05); ink.material = new T.MeshBasicMaterial({ color: INK, side: T.BackSide }); ink.userData.ink = true; g.add(ink);
      const strG = new T.BufferGeometry(); strG.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, -1, 0], 3)); const str = new T.Line(strG, new T.LineBasicMaterial({ color: '#3a3a3a' })); g.add(str);
      root.add(g); g.userData.keep = true; balloons.push({ g, str, base, ph: rr() * TAU, a: rr() * TAU, d: spread * (0.3 + rr() * 0.7), h: H + rr() * 0.7 }); } };
  balloonAt(BPOST.clone().setY(1.6), 12, 3, 0.55, 1.1); STALLS.forEach((p, i) => balloonAt(V(p.x + 1.85, 2.9, -15.5 + 1.1), 4, 10 + i, 0.4, 0.6));
  upd.push((t) => { balloons.forEach((b) => { const sx = Math.sin(t * 1.3 + b.ph) * 0.08, sz = Math.cos(t * 1.1 + b.ph) * 0.06; const p = V(b.base.x + Math.cos(b.a) * b.d + sx, b.base.y + b.h + Math.sin(t * 2 + b.ph) * 0.04, b.base.z + Math.sin(b.a) * b.d + sz);
    b.g.position.copy(p); b.g.rotation.z = -sx; const P = b.str.geometry.attributes.position; const lb = b.base.clone().sub(p); P.setXYZ(0, 0, -0.29, 0); P.setXYZ(1, lb.x, lb.y, lb.z); P.needsUpdate = true; }); });
  // ---- boats on the river (move along x, wrap; pure in t) ----
  const boats = [];
  for (let i = 0; i < 4; i++) { const g = new T.Group(); const kk = makeKit(T, g); const L = 5 + i;
    kk.box(L, 0.9, 2, i % 2 ? M.white : M.red, 0, 0.3, 0, { r: 0.3 }); kk.box(L * 0.4, 1.0, 1.5, M.white, -L * 0.1, 1.2, 0, { r: 0.1 }); kk.box(L * 0.4 + 0.1, 0.25, 1.6, M.blue, -L * 0.1, 1.75, 0, { r: 0.05 }); kk.box(L * 0.38, 0.35, 1.52, M.glass, -L * 0.1, 1.35, 0, { r: 0.02 });
    const fl = kk.box(0.6, 0.4, 0.02, M.red, -L / 2 + 0.3, 2.6, 0, { r: 0 }); kk.cyl(0.02, 0.02, 1.2, M.white, -L / 2 + 0.0, 2.2, 0, { seg: 6 });
    root.add(g); g.userData.keep = true; boats.push({ g, x0: -200 + i * 110, v: (i % 2 ? -1 : 1) * (2.2 + i * 0.5), z: -55 - i * 14 }); }
  upd.push((t) => { boats.forEach(b => { const x = ((b.x0 + b.v * t + 400) % 800 + 800) % 800 - 400; b.g.position.set(x, -1.3 + Math.sin(t * 1.4 + b.x0) * 0.05, b.z); b.g.rotation.set(Math.sin(t * 1.1 + b.x0) * 0.02, b.v > 0 ? 0 : Math.PI, Math.sin(t * 1.3 + b.x0) * 0.03); }); });
  // ---- birds over the river (flapping V's) ----
  const birds = []; { const bm = new T.MeshBasicMaterial({ color: '#2a2a34', side: T.DoubleSide });
    for (let i = 0; i < 9; i++) { const g = new T.Group(); for (const s of [-1, 1]) { const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, s * 0.55, 0, -0.12, s * 0.2, 0, 0.18], 3)); const w = new T.Mesh(wg, bm); w.userData.side = s; g.add(w); }
      g.userData.keep = true; g.traverse(q => { q.userData.noCheck = true; q.userData.inkClass = 'hidden'; }); root.add(g); skip.push(g); birds.push({ g, ph: i * 0.9, x0: -60 + i * 14, y: 12 + (i % 3) * 2.5, z: -45 - (i % 4) * 6 }); } }
  upd.push((t) => { birds.forEach(b => { const x = ((b.x0 + t * 3.2 + 100) % 200 + 200) % 200 - 100; b.g.position.set(x, b.y + Math.sin(t * 0.8 + b.ph) * 0.8, b.z); b.g.rotation.y = -Math.PI / 2; const f = Math.sin(t * 9 + b.ph) * 0.7; b.g.children.forEach(w => { w.rotation.z = w.userData.side * f; }); }); });
  mergeStatic(T, root); root.updateMatrixWorld(true);
  // ---- spectator cards: crowds round the stalls, the stage, the promenade and behind the rope lines ----
  const spect = []; { const rr = K.rng(91);
    const add = (x, z) => spect.push({ x, z, v: Math.floor(rr() * 8), ph: rr() * TAU, f: 0.8 + rr() * 0.4, s: 0.92 + rr() * 0.14, c: rr() });
    for (let i = 0; i < 70; i++) add(-35 + rr() * 70, -11 - rr() * 2.5);          // a crowd between the lantern line and the stalls/stage
    for (let i = 0; i < 40; i++) add(-60 + rr() * 120, -24 - rr() * 2.5);         // strollers on the promenade
    for (let i = 0; i < 26; i++) { const x = -22 + rr() * 44; if (x > -9 && x < 6) continue; add(x, 5.5 + rr() * 2.0); } // supporters behind the near line (cleared round the hero spot)
    for (let i = 0; i < 26; i++) add(-40 + rr() * 80, -3.6 - rr() * 1.5); }       // supporters behind the far line
  const SP = cardMesh(T, spect); root.add(SP); skip.push(SP);
  const P3 = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3(), fwd = new T.Vector3();
  const val = (v, t, d) => (v == null ? d : typeof v === 'function' ? v(t) : v);
  function updSpect(t, s) { SP.visible = s.spect !== false; if (!SP.visible) return;
    let cw = null, near = 4; if (s.camf && s.len) { try { const u = (t - s.t) / s.len, c = s.camf(s.secCam ? Math.max(0, u) : clamp(u)); if (c && c.p) { cw = c.p.clone(); near = Math.max(4, 0.85 * c.p.distanceTo(c.l)); } } catch (e) { cw = null; } }
    if (!cw && root.userData.cam) cw = root.userData.cam.position.clone(); root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); if (cw) lc.copy(cw).applyMatrix4(inv); else lc.set(0, 2, 20);
    const ck = clamp(val(s.spectK, t, 0.6)), F = s.spectFall;
    spect.forEach((p, i) => { const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), dist = Math.hypot(lc.x - p.x, lc.z - p.z); let row = p.c < ck ? 3 : 0, y = 0, lean = Math.sin(t * 2.2 * p.f + p.ph) * 0.05;
      if (row === 3) y = Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.1;
      if (F && t > F.t0 + Math.abs(p.x - (F.x0 ?? 0)) / (F.speed ?? 14) && Math.abs(p.z) < 8) { row = 2; y = 0; lean = 0; }
      P3.set(p.x, y, p.z); cardSet(T, SP, i, P3, yaw, lean, p.s * (dist < near ? 0 : 1) * (h01(i) < 0.5 ? 1 : -1) || 1e-4, row, p.v); });
    SP.instanceMatrix.needsUpdate = true; SP.userData.cell.needsUpdate = true; }
  updSpect(0, {});
  root.userData = { kind: 'riversidePark', skipTone: skip, fog: ['#d4e4f2', 140, 1500], cam: null, spect: SP,
    update: (t, s = {}) => { upd.forEach(f => f(t)); updSpect(t, s); },
    marks: { rope: V(0, 0, 0), centre: V(0, 0, 0), stage: STAGE.clone().add(V(0, 1.1, 2.5)), stageFloor: STAGE.clone().add(V(0, 1.1, 0)), stalls: STALLS, balloonPost: BPOST.clone(), promenade: V(0, 0, -30), ambulance: V(16, 0, -24.5), aid: V(-6, 0, 8) },
    cams: { wide: { p: V(6, 9, 26), l: V(0, 1.5, -12) }, high: { p: V(-18, 22, 30), l: V(4, 0, -6) } } };
  return root;
}

// ================================================================ THE ROPE ==========================================
// Two halves meet at the break point bx (rope-local x). Each half is a ring mesh rebuilt in place by set(); rings are
// denser toward the break end. Tension thins the rope round bx (up to 40 %), stretches the lay (stripes lengthen),
// straightens the sag and adds a fine thrum; above 0.55 fibres pop out round bx. After the snap the two free ends
// recoil toward their anchors and whip (lateral and vertical waves that run back along the tail and die out), drop to
// the grass and show frayed tufts; a burst of fibre bits flies out of the break.
export function rope(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'tugRope';
  const L = o.len ?? 140, R0 = o.r ?? 0.034, NR = 220, NS = 10, xa = -L / 2, xb = L / 2;
  const half = (sign) => { const pos = new Float32Array(NR * NS * 3), nor = new Float32Array(NR * NS * 3), uv = new Float32Array(NR * NS * 2), idx = [];
    for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS, c = (i + 1) * NS + j, d = (i + 1) * NS + (j + 1) % NS; idx.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new T.Mesh(g, M.rope); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.userData.noCheck = true; root.add(m);
    const ink = new T.Mesh(g, new T.MeshBasicMaterial({ color: INK, side: T.BackSide })); ink.userData.ink = true; ink.frustumCulled = false; ink.userData.noCheck = true; m.add(ink); ink.userData.isRopeInk = true;
    // the ink shell: the same rings pushed out a little in the vertex shader
    ink.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.006;'); };
    return { m, g, sign }; };
  const H = [half(-1), half(1)];
  // ribbon bow at the centre
  const bow = new T.Group(); { const rm = new T.MeshStandardMaterial({ color: '#e8161e', roughness: 0.5, side: T.DoubleSide });
    for (const s of [-1, 1]) { const lp = new T.Mesh(new T.TorusGeometry(0.075, 0.028, 6, 14), rm); lp.scale.set(1, 1, 0.45); lp.position.set(0, 0.07, s * 0.07); lp.rotation.set(0, Math.PI / 2, s * 0.5); bow.add(lp);
      const tl = new T.Mesh(new T.BoxGeometry(0.05, 0.26, 0.012), rm); tl.position.set(0, -0.14, s * 0.05); tl.rotation.x = s * 0.35; bow.add(tl); }
    const kn = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), rm); bow.add(kn); const band = new T.Mesh(new T.TorusGeometry(R0 * 1.05, 0.016, 6, 16), rm); band.rotation.y = Math.PI / 2; bow.add(band);
    bow.traverse(q => { q.castShadow = true; q.userData.noCheck = true; }); } root.add(bow);
  // popping fibres (pre-snap) and frayed tufts (post-snap), and flying bits
  const fibM = new T.MeshStandardMaterial({ color: '#f6eed8', roughness: 0.9 }), fibG = new T.CylinderGeometry(0.004, 0.004, 1, 4); fibG.translate(0, 0.5, 0);
  const pops = [], tufts = [[], []], bits = [];
  for (let i = 0; i < 22; i++) { const m = new T.Mesh(fibG, fibM); m.userData.noCheck = true; root.add(m); pops.push({ m, th: 0.5 + h01(i + 3) * 0.45, a: h01(i * 7) * TAU, dx: (h01(i * 11) - 0.5) * 0.5, len: 0.05 + h01(i * 5) * 0.07 }); }
  for (let s = 0; s < 2; s++) for (let i = 0; i < 14; i++) { const m = new T.Mesh(fibG, fibM); m.userData.noCheck = true; root.add(m); tufts[s].push({ m, a: h01(i * 3 + s * 17) * TAU, sp: 0.4 + h01(i * 13 + s) * 0.9, len: 0.07 + h01(i * 19 + s * 3) * 0.08 }); }
  for (let i = 0; i < 26; i++) { const m = new T.Mesh(fibG, fibM); m.userData.noCheck = true; root.add(m); bits.push({ m, v: new T.Vector3((h01(i * 2.1) - 0.5) * 4, 1 + h01(i * 3.3) * 3, (h01(i * 4.7) - 0.5) * 4), rs: h01(i * 5.9) * 20, len: 0.04 + h01(i) * 0.06 }); }
  let S = { t: 0, tension: 0, age: -1, bx: -1, sag: 0.18, base: 0, lift: null, ground: -0.93 };
  const tmp = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  // centreline point of half h (0 left, 1 right) at rope-local x; d = distance from the break along the rope
  function centre(x, out) { const { tension, age, bx } = S, sag = S.sag * (1 - 0.92 * tension), side = x < bx ? 0 : 1;
    const u = (x - xa) / L; let y = -Math.sin(u * Math.PI) * sag, z = 0; const thr = tension * 0.006 * Math.sin(S.t * 60 + x * 3.1) * (1 - Math.abs(u - 0.5) * 1.6);
    y += thr + S.base; if (S.lift) { const q = (x - S.lift.x) / (S.lift.w || 1); y += (S.lift.h || 0) * Math.exp(-q * q); } let xx = x;
    if (age >= 0) { const d = Math.abs(x - bx), sgn = side ? 1 : -1, tau = age;
      const rec = 3.2 * (1 - Math.exp(-tau * 3.4)) * Math.exp(-d / 9);                   // the free end races back toward its anchor
      xx = x + sgn * rec;
      const env = Math.exp(-d / 2.6) * Math.exp(-tau * 1.3), w = Math.sin(tau * 16 - d * 2.2);   // whip waves running back along the tail
      z = env * 0.85 * w * (side ? 1 : -1) * (0.7 + 0.3 * Math.sin(d * 0.9));
      y += env * 0.55 * Math.sin(tau * 13 - d * 2.0 + 1.1) + Math.exp(-d / 4) * 0.35 * Math.sin(Math.min(tau, 0.35) / 0.35 * Math.PI) ;
      const drop = sstep(0.25, 1.1, tau) * Math.exp(-d / 30); y = lerp(y, S.ground, drop); }     // the slack tail falls to the grass
    return out.set(xx, y, z); }
  function radius(x) { const d = Math.abs(x - S.bx); return R0 * (1 - 0.4 * S.tension * S.tension * Math.exp(-(d * d) / 0.18)) * (S.age >= 0 ? 1 : 1); }
  const P0 = new T.Vector3(), P1 = new T.Vector3(), Tn = new T.Vector3(), Nn = new T.Vector3(), Bn = new T.Vector3();
  function build(hf) { const { g, sign } = hf, pos = g.attributes.position.array, nor = g.attributes.normal.array, uvA = g.attributes.uv.array;
    const x0 = sign < 0 ? xa : S.bx, x1 = sign < 0 ? S.bx : xb, gapE = S.age >= 0 ? 0.0 : 0.0;
    let acc = 0; const stretch = 1 + 0.35 * S.tension;
    for (let i = 0; i < NR; i++) { let u = i / (NR - 1); u = sign < 0 ? 1 - Math.pow(1 - u, 2.2) : Math.pow(u, 2.2); const x = lerp(x0, x1, u) - (sign < 0 ? gapE : -gapE) * (sign < 0 ? u : 1 - u);
      centre(x, P0); centre(x + 0.01, P1); Tn.subVectors(P1, P0).normalize(); Nn.copy(up).sub(tmp.copy(Tn).multiplyScalar(up.dot(Tn))).normalize(); Bn.crossVectors(Tn, Nn);
      const rr = radius(x); if (i) acc = x;
      for (let j = 0; j < NS; j++) { const a = j / NS * TAU, cx = Math.cos(a), sy = Math.sin(a), o = (i * NS + j) * 3; const nx = Nn.x * cx + Bn.x * sy, ny = Nn.y * cx + Bn.y * sy, nz = Nn.z * cx + Bn.z * sy;
        pos[o] = P0.x + nx * rr; pos[o + 1] = P0.y + ny * rr; pos[o + 2] = P0.z + nz * rr; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; const q = (i * NS + j) * 2; uvA[q] = x / (0.24 * stretch); uvA[q + 1] = j / NS; } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.computeBoundingSphere(); }
  const ud = root.userData;
  ud.set = (t, q = {}) => { const age = q.age != null ? q.age : (q.snap != null && q.snap > 0 ? q.snap * 1.3 : -1);
    S = { t, tension: clamp(q.tension ?? 0), age: age > 0 ? age : -1, bx: q.bx ?? -1, sag: q.sag ?? 0.18, base: q.base ?? 0, lift: q.lift || null, ground: q.ground ?? -0.93 };
    for (const hf of H) build(hf);
    // ribbon at x = 0
    centre(0, P0); centre(0.02, P1); bow.position.copy(P0); bow.rotation.set(0, 0, Math.atan2(P1.y - P0.y, P1.x - P0.x)); bow.visible = q.ribbon !== false;
    // popping fibres round the break (pre-snap)
    pops.forEach((p) => { const on = S.age < 0 && S.tension > p.th; p.m.visible = on; if (!on) return; const k = clamp((S.tension - p.th) / 0.1), x = S.bx + p.dx * (0.6 + 0.4 * S.tension); centre(x, P0);
      const tw = Math.sin(t * 30 + p.a * 5) * 0.2 * k; p.m.position.set(P0.x, P0.y + Math.sin(p.a) * radius(x), P0.z + Math.cos(p.a) * radius(x)); p.m.rotation.set(Math.cos(p.a) * (1.3 + tw), 0, 0); p.m.rotateZ(-Math.sin(p.a) * 0.4); p.m.scale.set(1, p.len * k + 0.001, 1); });
    // frayed tufts at the two free ends + flying bits (post-snap)
    [0, 1].forEach((s) => { const xe = S.bx + (s ? 0.002 : -0.002); centre(xe, P0); centre(xe + (s ? 0.05 : -0.05), P1); Tn.subVectors(P0, P1).normalize();
      tufts[s].forEach((f) => { const on = S.age >= 0; f.m.visible = on; if (!on) return; f.m.position.copy(P0); const dir = Tn.clone().multiplyScalar(1).add(new T.Vector3(0, Math.sin(f.a), Math.cos(f.a)).multiplyScalar(f.sp)).normalize();
        f.m.quaternion.setFromUnitVectors(up, dir); f.m.scale.set(1.4, f.len, 1.4); }); });
    bits.forEach((b) => { const a = S.age, on = a >= 0 && a < 1.1; b.m.visible = on; if (!on) return; const p0x = S.bx; b.m.position.set(p0x + b.v.x * a, b.v.y * a - 4.9 * a * a, b.v.z * a); b.m.rotation.set(b.rs * a, b.rs * 0.7 * a, 0); b.m.scale.set(1.2, b.len, 1.2); });
    root.updateMatrixWorld(true); };
  ud.pointAt = (x) => { centre(x, P0); return root.localToWorld(P0.clone()); };
  ud.radius = (x) => radius(x); ud.ribbon = bow; ud.state = () => S;
  ud.set(0, {});
  return root; }

// ================================================================ SMALL PROPS =======================================
// a torn-off arm (cartoon, no blood): a short polo sleeve with a zig-zag torn hem, a mauve noodle arm, a mitten hand
export function armProp(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'armProp'; const k = makeKit(T, g);
  const sm = new T.MeshStandardMaterial({ color: o.shirt || '#2a6ad8', roughness: 0.7 });
  k.cyl(0.075, 0.07, 0.17, sm, 0, -0.085, 0, { seg: 16 });
  // torn hem: a ring of little triangles round the top edge
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const m = k.mesh(new T.ConeGeometry(0.022, 0.05, 4), sm, Math.cos(a) * 0.072, 0.012, Math.sin(a) * 0.072, { ink: 'none' }); }
  k.cyl(0.062, 0.062, 0.01, M.white, 0, 0.0, 0, { seg: 16 });          // the inside of the sleeve (shirt lining)
  k.tube([[0, -0.12, 0], [0.01, -0.34, 0.02], [0.03, -0.55, 0.06]], 0.03, M.limb, { segs: 12, radial: 8 });
  const hd = k.sph(0.07, M.limb, 0.035, -0.61, 0.07, {}); hd.scale.set(1, 1.15, 0.8); const th = k.sph(0.03, M.limb, -0.03, -0.57, 0.1, {}); th.scale.set(1, 1.4, 1);
  for (let i = 0; i < 3; i++) { const f = k.sph(0.022, M.limb, 0.0 + i * 0.03, -0.69, 0.07, {}); f.scale.set(1, 1.5, 1); }
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } }); return g; }
// shoulder dressing: a white pad and two crossing strips, add to c.body at c.arms.l.sh
export function bandage(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); const p = k.sph(0.075, M.white, 0, 0, 0.0, { seg: 14 }); p.scale.set(1, 1.15, 0.7);
  k.mesh(new T.TorusGeometry(0.075, 0.016, 6, 16), M.white, 0, 0, 0, { ink: 'none' }).rotation.y = Math.PI / 2; k.mesh(new T.TorusGeometry(0.07, 0.014, 6, 16), M.cream, 0, -0.03, 0, { ink: 'none' }).rotation.x = Math.PI / 2;
  // a dotted stitch line across the pad (the arm sewn back on)
  for (let i = 0; i < 5; i++) { const m = k.box(0.018, 0.006, 0.006, M.black, -0.036 + i * 0.018, 0.012 * Math.sin(i), 0.054, { r: 0 }); m.rotation.z = 0.6; }
  g.traverse(q => { if (q.isMesh) { q.castShadow = false; q.userData.noCheck = true; } }); return g; }
export function armless(c, on = true) { const A = c.arms.l; A.tube.visible = !on; A.hand.visible = !on; }
export function firstAidBox(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); k.box(0.46, 0.28, 0.26, M.white, 0, 0.14, 0, { r: 0.03 });
  k.box(0.47, 0.04, 0.27, M.red, 0, 0.2, 0, { r: 0.01 }); for (const [w, h] of [[0.12, 0.04], [0.04, 0.12]]) k.box(w, h, 0.01, M.red, 0, 0.11, 0.132, { r: 0.004 }); k.tube([[-0.08, 0.28, 0], [0, 0.34, 0], [0.08, 0.28, 0]], 0.012, M.black, { segs: 8, radial: 5 });
  return noChk(g); }
// a canvas carry-stretcher: two poles with handles, an orange bed, a white pillow; origin centre on the floor (top 0.12 up when set down; carried by the handles at x +-1.05)
export function stretcher(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g);
  for (const sz of [-0.28, 0.28]) { k.cyl(0.025, 0.025, 2.3, M.steel, 0, 0.12, sz, { seg: 8, rot: [0, 0, Math.PI / 2] }); for (const sx of [-1.12, 1.12]) k.cyl(0.032, 0.032, 0.16, M.black, sx, 0.12, sz, { seg: 8, rot: [0, 0, Math.PI / 2] }); for (const sx of [-0.8, 0.8]) k.box(0.04, 0.12, 0.04, M.steel, sx, 0.06, sz, { r: 0.005 }); }
  k.box(1.8, 0.04, 0.56, M.orange, 0, 0.13, 0, { r: 0.015 }); k.box(0.34, 0.08, 0.4, M.white, -0.68, 0.18, 0, { r: 0.03 }); k.box(1.0, 0.05, 0.58, M.blue, 0.28, 0.16, 0, { r: 0.02 });
  g.userData.handles = [new T.Vector3(-1.12, 0.12, 0), new T.Vector3(1.12, 0.12, 0)]; return noChk(g); }
// cool box: blue body, white lid tipped open behind, a heap of ice cubes, two arms (sleeve + hand) poking out
export function coolBox(T, o = {}) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g);
  k.box(0.62, 0.4, 0.4, M.blue, 0, 0.2, 0, { r: 0.04 }); k.box(0.64, 0.05, 0.42, M.white, 0, 0.02, 0, { r: 0.02 }); k.box(0.56, 0.03, 0.34, new T.MeshStandardMaterial({ color: '#cfe8f8', roughness: 0.4 }), 0, 0.39, 0, { r: 0.01 });
  const lid = k.group(0, 0.4, -0.2, 0); k.box(0.64, 0.07, 0.42, M.white, 0, 0.0, 0.21, { p: lid, r: 0.03 }); lid.rotation.x = -1.9; for (const sx of [-0.25, 0.25]) k.box(0.08, 0.04, 0.06, M.white, sx, 0.42, 0.21, { r: 0.01 });
  k.tube([[-0.26, 0.4, 0], [0, 0.52, 0], [0.26, 0.4, 0]], 0.012, M.white, { segs: 8, radial: 5 });
  const rr = K.rng(5); for (let i = 0; i < 26; i++) { const s = 0.06 + rr() * 0.04, m = k.box(s, s, s, M.ice, (rr() - 0.5) * 0.5, 0.4 + rr() * 0.09, (rr() - 0.5) * 0.3, { r: 0.012, rot: [rr() * 3, rr() * 3, rr() * 3] }); m.castShadow = false; }
  const arms = []; for (const [x, rz, sc] of [[-0.16, 0.8, '#2a6ad8'], [0.17, -0.75, '#ffc81e']]) { const a = armProp(T, { shirt: sc }); a.rotation.set(0.25, 0, Math.PI + rz); a.position.set(x, 0.34, 0.04); a.scale.setScalar(0.72); g.add(a); arms.push(a); }
  g.userData.arms = arms; return noChk(g); }
// 1990s white ambulance van: red stripe band, red/blue light bar (flashing), windows, rear doors that open, wheels.
// origin floor centre, nose toward +x, length 5.2, width 2.0, height 2.6. userData.set(t, { doors 0..1, light })
export function ambulance(T) { const M = mats(T), g = new T.Group(); g.name = 'ambulance'; const k = makeKit(T, g);
  k.box(3.6, 2.1, 2.0, M.white, -0.6, 1.5, 0, { r: 0.12 }); k.box(1.6, 1.35, 1.96, M.white, 1.95, 1.1, 0, { r: 0.18 }); k.box(1.1, 0.9, 1.9, M.white, 1.55, 1.95, 0, { r: 0.2 });
  for (const sz of [-1.005, 1.005]) { k.box(5.0, 0.42, 0.03, M.red, 0.2, 1.22, sz, { r: 0 }); k.box(5.0, 0.09, 0.03, M.red, 0.2, 1.55, sz, { r: 0 });
    // red cross on the side
    k.box(0.6, 0.2, 0.03, M.red, -0.9, 2.08, sz * 1.004, { r: 0 }); k.box(0.2, 0.6, 0.03, M.red, -0.9, 2.08, sz * 1.004, { r: 0 });
    k.box(0.8, 0.55, 0.02, M.glass, 1.6, 1.95, sz * 1.0, { r: 0.02 }); k.box(0.7, 0.5, 0.02, M.glass, 0.2, 2.05, sz, { r: 0.02 }); }
  k.box(0.04, 0.6, 1.7, M.glass, 2.45, 1.95, 0, { r: 0.02 }); k.box(0.1, 0.3, 1.8, M.grey, 2.78, 0.6, 0, { r: 0.04 }); for (const sz of [-0.7, 0.7]) k.box(0.05, 0.15, 0.3, M.yellow, 2.76, 1.05, sz, { r: 0.02 });
  k.box(0.5, 0.18, 0.3, M.red, 2.76, 0.85, 0, { r: 0.01 });
  for (const [x, z] of [[-1.6, -1.0], [-1.6, 1.0], [1.8, -1.0], [1.8, 1.0]]) { k.cyl(0.38, 0.38, 0.26, M.rubber, x, 0.38, z, { seg: 18, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.2, 0.2, 0.28, M.steel, x, 0.38, z, { seg: 14, rot: [Math.PI / 2, 0, 0] }); }
  // light bar: two red and one blue lens on a white base
  k.box(1.2, 0.08, 0.5, M.white, -0.2, 2.6, 0, { r: 0.02 }); const LR = k.box(0.55, 0.26, 0.5, M.flashR, -0.62, 2.76, 0, { r: 0.06 }), LB = k.box(0.55, 0.26, 0.5, M.flashB, 0.22, 2.76, 0, { r: 0.06 });
  const glow = new T.PointLight('#ff3a2a', 0, 9, 1.5); glow.position.set(-0.3, 3.1, 0); g.add(glow);
  // rear doors (hinged at the sides, at x -2.4)
  const doors = [-1, 1].map((s) => { const d = k.group(-2.42, 0, s * 0.98, 0); k.box(0.06, 1.95, 0.96, M.white, 0, 1.5, -s * 0.48, { p: d, r: 0.03 }); k.box(0.02, 0.5, 0.6, M.glass, -0.035, 1.95, -s * 0.48, { p: d, r: 0.02 }); k.box(0.03, 0.3, 0.96, M.red, -0.035, 1.25, -s * 0.48, { p: d, r: 0 });
    k.box(0.03, 0.12, 0.34, M.red, -0.04, 1.62, -s * 0.48 + s * 0.3, { p: d, r: 0 }); k.box(0.03, 0.34, 0.12, M.red, -0.04, 1.62, -s * 0.48 + s * 0.3, { p: d, r: 0 }); return { d, s }; });
  k.box(0.04, 1.9, 1.9, M.grey, -2.38, 1.5, 0, { r: 0.02 }); k.box(0.5, 0.12, 1.8, M.black, -2.55, 0.45, 0, { r: 0.02 });
  // rear: red cross on the doors' frame header, bumper stripe
  k.box(0.03, 0.12, 1.96, M.red, -2.46, 2.42, 0, { r: 0 });
  g.userData.set = (t, q = {}) => { const dk = clamp(q.doors ?? 0); doors.forEach(({ d, s }) => { d.rotation.y = -s * dk * 1.9; });
    const on = q.light !== false, ph = Math.floor(t * 6) % 2; M.flashR.emissiveIntensity = on && ph ? 2.6 : 0.15; M.flashB.emissiveIntensity = on && !ph ? 2.6 : 0.15; glow.intensity = on ? (ph ? 4 : 0) : 0; glow.color.set(ph ? '#ff3a2a' : '#3a6aff'); };
  g.userData.set(0, {}); return noChk(g); }
export function whistle(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); k.cyl(0.03, 0.03, 0.05, M.steel, 0, 0, 0, { seg: 12, rot: [Math.PI / 2, 0, 0] }); k.box(0.025, 0.02, 0.06, M.steel, 0, 0.015, 0.045, { r: 0.004 }); return noChk(g); }
// referee's flag: a short stick (origin at the grip, along +y) with a red square flag
export function refFlag(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); k.cyl(0.012, 0.012, 0.6, M.woodD, 0, 0.25, 0, { seg: 6 });
  const f = new T.Mesh(new T.PlaneGeometry(0.34, 0.26, 6, 1), new T.MeshStandardMaterial({ color: '#e8161e', roughness: 0.6, side: T.DoubleSide })); f.geometry.translate(0.17, 0, 0); f.position.set(0.012, 0.42, 0); g.add(f); g.userData.cloth = f;
  g.userData.wave = (t) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(t * 9 - x * 14) * 0.035 * x / 0.34); } p.needsUpdate = true; };
  return noChk(g); }

// ================================================================ PEOPLE (sticky specs) ==============================
const POLO = ['#e8402e', '#2a7ae0', '#ffc81e', '#3fb04a', '#f2f2ea', '#ff7a2a', '#8a4ad0', '#1fb0c8', '#ff6a9a', '#2fbf9a'];
const PANTS = ['#2a3a5a', '#3a3a44', '#5a4a3a', '#1f2a44', '#4a5a6a', '#6a5a44'];
// 1997 Taipei: polo shirts and short-sleeved shirts in bright colours, dark trousers or jeans, caps, headbands.
// o: { shirt, pants, hat ('none' | 'flatcap' (reads as a cap) | 'bandana' (headband)), hatC, hair, glasses, female }
export function personSpec(seed, o = {}) { const shirt = o.shirt || POLO[seed % POLO.length], pants = o.pants || PANTS[seed % PANTS.length];
  const hat = o.hat ?? ['none', 'flatcap', 'none', 'bandana', 'none'][seed % 5];
  return { seed, hat, hatC: o.hatC || ['#e8262a', '#1f5fb8', '#ffffff', '#2f9a4a', '#ffd23a'][seed % 5], hair: o.hair ?? '#18120f', hairStyle: o.hairStyle || (o.female ? ['bob', 'bun'][seed % 2] : ['side', 'bowl'][seed % 2]), glasses: o.glasses,
    costume: { base: shirt, collar: K.shade(shirt, 0.88), buttons: o.buttons ?? K.shade(shirt, 0.7), trousers: pants, belt: o.belt ?? '#2a2228', buckle: '#d8c8a0', stripes: o.stripes, vstripes: o.vstripes, ...(o.costume || {}) },
    sleeve: shirt, legC: pants, limbC: undefined, shoe: o.shoe || '#2a2226', ...(o.extra || {}) }; }
export const yangSpec = () => personSpec(51, { shirt: '#2a6ad8', pants: '#2a3044', hat: 'none', hair: '#141010', hairStyle: 'side' });
export const chenSpec = () => personSpec(52, { shirt: '#ffc81e', pants: '#3a3a44', hat: 'none', hair: '#1a1412', hairStyle: 'bowl', glasses: true });
export const refSpec = () => personSpec(53, { shirt: '#f6f6f2', vstripes: '#1c1c22', pants: '#1c1c22', hat: 'flatcap', hatC: '#1c1c22', buttons: null, costume: { collar: '#1c1c22' } });
export const medicSpec = (seed) => personSpec(seed, { shirt: '#f6f6f2', pants: '#f0f0ea', hat: 'flatcap', hatC: '#f6f6f2', buttons: '#e8262a', costume: { patch: '#e8262a', collar: '#e8262a' } });
