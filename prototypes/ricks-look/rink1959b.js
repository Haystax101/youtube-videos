// Second-half sets, props and cast for ep 045 "This goalie refused to play without a mask" (beats 7-14, agent B):
// a reusable ice ARENA (1950s period or bright modern; ice with lines and circles, boards with invented ads, goals, steep
// stands of card crowd, hanging lamps, a tunnel gate and a players' bench), a hanging END SCOREBOARD with split-flap digits
// (scores, or a big GAMES UNBEATEN counter), a sunny BUILDING SITE (scaffold, brick wall, cement mixer, tower crane), the
// BLIND-SPOT diagram (dotted sight lines, a red hidden wedge at the skates), a yellow HARD HAT and a BRICK, goalie MASKS
// (vintage / painted 70s / modern, from the model pack, with procedural fallbacks), a hockey stick, a puck, goalie gear for
// sticky figures (pads, glove, blocker) and the cast specs used as stand-ins until rink1959.js (agent A) is READY.
// Same kit as ballpark1938b.js: painted canvas textures with normal maps (kit.js paint), bevelled shapes with baked ink
// normals (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure
// function of its arguments (frames render out of order).
//
//   import * as RB from '../../prototypes/ricks-look/rink1959b.js';
// ---- SETS (Groups for X.addSet) ----
//   RB.arena(T, { modern, seatCols: [c1, c2] })  INDOOR: ice centred on the origin, long axis z (61 x 26 m, ice y = 0).
//     The hero goal is at z = -26.6 (goal line), its mouth facing +z; a goalie in the crease stands at marks.crease facing +z.
//     Side boards at x = +-13 (1.07 m high), a tunnel gate in the +x boards at z = -16 (marks.tunnel inside the tunnel,
//     marks.gate on the ice in front of it), the players' bench behind the +x boards (z -6 .. 2; marks.bench seats [5],
//     marks.coach the coach's standing spot behind them, facing -x), stands on all four sides packed with card crowd,
//     hanging lamps under a dark truss roof. modern: white glass-topped boards, blue seats, LED ring, modern crowd.
//     update(t, s, q): q.crowd { cheer, hush, stand } (or s.crowd); the set needs userData.cam (page camera).
//   RB.buildingSite(T)  OUTDOOR ('day'): dirt yard, a half-built brick wall with a wooden scaffold (deck y 2.6, a brick pile
//     on its edge above marks.drop), a cement mixer (drum turns), sand pile, wheelbarrow spot, a tower crane, site fence.
//     marks: foreman, builder, barrowA / barrowB (builder's push path), drop (where the brick lands), brickTop (brick start).
//   RB.lineup(T, o)  INDOOR: the arena (o.modern) with nothing special; use arena marks.line(i) for goalie i of N.
// ---- PROPS ----
//   RB.endBoard(T, o)  a hanging scoreboard (7.2 x 3.6 m, faces +z, origin at its centre): userData.score(o) draws
//     { home, away, h, a, hPrev, aPrev, k (0..1 flip progress), period, clock } and userData.counter({ n, nPrev, k, title }).
//   RB.blindCone(T)  the diagram: origin at the goalie's eyes, sight lines fanning to the ice toward +z;
//     userData.set({ k reveal 0..1, red 0..1 hidden wedge, len }) ; RB.hardHat(T), RB.brick(T), RB.puck(T), RB.stick(T),
//     RB.loadMask(T, kind, o) -> async Group (kind 'vintage' | 'painted' | 'modern', o.color / o.stripe), RB.gear(T, c, o)
//     adds pads (legs), a catching glove (left) and a blocker (right) to a sticky figure; returns { glove, blocker }.
//     RB.glide(c, cam, p, yaw, dist, t, expr, o) skating stride for a sticky figure (feet on the ice).
//     RB.qPop(T, '?'), RB.label, RB.inkShield.
// ---- PEOPLE (makeSticky specs) ----
//   planteSpec(), blakeSpec(), mateSpec(i), shooterSpec(o) (o.team 'DET' red/white), goalieSpec(i) (many colours),
//   modernGoalieSpec(), foremanSpec(), builderSpec(), fanSpec(i).

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import { crowdCards } from './ballpark1938.js';
import * as A from './assets.js';
export const label = labelSprite;
export { inkShield };

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = FONT(size); x.textAlign = 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };

// ---------------------------------------------------------------- textures -----------------------------------------
// the ice: u along x (-13..13), v along z (-30.5..30.5); 1 px = 3 cm
function iceTex(T, o = {}) { return cache(T, 'ice' + (o.modern ? 'm' : ''), () => { const W = 868, H = 2034, px = (x) => (x + 13) / 26 * W, pz = (z) => (z + 30.5) / 61 * H, m = W / 26;
  return K.paint(T, W, H, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = o.modern ? '#e8f0fa' : '#e2ecf6'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 120, ['rgb(220,234,248)', 'rgb(255,255,255)', 'rgb(206,224,242)'], 0.08, 0.2, 30, 140);
    for (let i = 0; i < 900; i++) { const u = r() * w, v = r() * h, L = 20 + r() * 90, a = r() * TAU; x.strokeStyle = `rgba(255,255,255,${0.2 + r() * 0.3})`; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(a) * L * 0.5 + 8, v + Math.sin(a) * L * 0.5, u + Math.cos(a) * L, v + Math.sin(a) * L); x.stroke();
      hx.strokeStyle = '#9a9a9a'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u + Math.cos(a) * L, v + Math.sin(a) * L); hx.stroke(); }
    const RED = '#d8262c', BLUE = '#2048b8';
    const lineZ = (z, c, wd) => { x.fillStyle = c; x.fillRect(0, pz(z) - wd * m / 2, w, wd * m); };
    lineZ(0, RED, 0.3); if (!o.modern) { x.fillStyle = '#ffffff'; for (let u = 0; u < w; u += 16) x.fillRect(u, pz(0) - 2, 8, 4); }
    lineZ(7.6, BLUE, 0.3); lineZ(-7.6, BLUE, 0.3); lineZ(26.6, RED, 0.06); lineZ(-26.6, RED, 0.06);
    const circ = (cx, cz, rr, c, fill) => { x.beginPath(); x.arc(px(cx), pz(cz), rr * m, 0, TAU); if (fill) { x.fillStyle = c; x.fill(); } else { x.strokeStyle = c; x.lineWidth = 0.07 * m; x.stroke(); } };
    circ(0, 0, 4.57, BLUE); circ(0, 0, 0.15, BLUE, true);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { circ(sx * 6.7, sz * 20.1, 4.57, RED); circ(sx * 6.7, sz * 20.1, 0.3, RED, true); circ(sx * 6.7, sz * 6.1, 0.3, RED, true); }
    // goal creases (light blue half-discs in front of each goal mouth)
    for (const sz of [-1, 1]) { x.beginPath(); x.arc(px(0), pz(sz * 26.6), 1.83 * m, sz < 0 ? 0 : Math.PI, sz < 0 ? Math.PI : TAU); x.closePath(); x.fillStyle = 'rgba(120,180,240,.85)'; x.fill(); x.strokeStyle = RED; x.lineWidth = 0.06 * m; x.stroke(); }
    // centre ice crest: an invented ring with a star (no real logos)
    if (o.modern) { x.beginPath(); x.arc(px(0), pz(0), 2.4 * m, 0, TAU); x.fillStyle = 'rgba(32,72,184,.18)'; x.fill(); }
  }, { strength: 0.6 }); }); }
function adTex(T, i, modern) { const ADS = modern ? [['VOLT ENERGY', '#16c0e8', '#ffffff'], ['ZOOMBANK', '#ff5a1a', '#ffffff'], ['FROSTY POP', '#ffffff', '#2048b8'], ['PIXEL TV', '#17121c', '#ffd23a'], ['ICE KINGS', '#2048b8', '#ffffff'], ['GO GRILL', '#d8262c', '#ffffff']]
    : [['ACE COLA', '#d8282a', '#ffffff'], ['HOT DOGS 15c', '#ffd23a', '#d8282a'], ['BUCK\'S SHAVE', '#1f4ab0', '#ffffff'], ['PEANUTS!', '#ffffff', '#2a7a3a'], ['GOLD TOP MILK', '#2a7a3a', '#ffd23a'], ['ZIPPO GUM', '#ff7a1a', '#17121c'], ['NU-LITE RADIO', '#ffffff', '#d8282a']];
  const [txt, bg, fg] = ADS[i % ADS.length];
  return cache(T, 'adR' + i + (modern ? 'm' : ''), () => canvasTex(T, 1024, 192, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28); stencil(x, txt, w / 2, h * 0.54, 112, fg, { max: w * 0.86 }); })); }
function seatTex(T, c1, c2) { return cache(T, 'seat' + c1 + c2, () => K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = c1; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c2 : sh(c1, 1.08); x.fillRect(i * w / 8 + 3, 0, w / 8 - 6, h * 0.55); hx.fillStyle = '#b0b0b0'; hx.fillRect(i * w / 8 + 3, 0, w / 8 - 6, h * 0.55); }
  x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, h * 0.55, w, 6); }, { strength: 1.0 })); }
function brickTex(T) { return cache(T, 'brickB', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = '#d8c8b0'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  const bh = 32, bw = 86; for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) { const px = i * bw + (j % 2) * bw / 2, py = j * bh; x.fillStyle = ['#c8583a', '#d4623f', '#b8503a', '#d87050', '#c06048'][Math.floor(r() * 5)]; x.fillRect(px + 3, py + 3, bw - 6, bh - 6); hx.fillStyle = '#a0a0a0'; hx.fillRect(px + 3, py + 3, bw - 6, bh - 6); x.fillStyle = `rgba(255,255,255,${r() * 0.1})`; x.fillRect(px + 3, py + 3, bw - 6, 5); } }, { strength: 1.6 })); }
function dirtTex(T) { return cache(T, 'dirtB', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9), base = '#d0a068'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 90, [sh(base, 0.86), sh(base, 1.1), sh(base, 0.94)], 0.08, 0.18, 14, 70);
  for (let i = 0; i < 2600; i++) { const u = r() * w, v = r() * h, s2 = 1 + r() * 2.5; x.fillStyle = r() < 0.5 ? 'rgba(255,230,190,.3)' : 'rgba(90,50,25,.25)'; x.fillRect(u, v, s2, s2); hx.fillStyle = r() < 0.5 ? '#d0d0d0' : '#303030'; hx.fillRect(u, v, s2, s2); }
  for (let i = 0; i < 30; i++) { x.strokeStyle = 'rgba(120,80,40,.22)'; x.lineWidth = 8; const u = r() * w; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 30, h * 0.3, u - 30, h * 0.6, u + 10, h); x.stroke(); } }, { strength: 1.2 })); }
function woodTex(T, base, seed) { return cache(T, 'woodB' + base, () => K.paint(T, 512, 128, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let k = 0; k < 24; k++) { x.strokeStyle = `rgba(70,40,15,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); }
  x.fillStyle = 'rgba(40,20,10,.5)'; x.fillRect(0, 0, w, 3); x.fillRect(0, h - 3, w, 3); }, { strength: 1.2 })); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    ice: X(iceTex(T), { roughness: 0.18, metalness: 0.0 }), iceM: X(iceTex(T, { modern: true }), { roughness: 0.14 }),
    board: S({ color: '#f6f4ee', roughness: 0.45 }), kick: S({ color: '#ffc81c', roughness: 0.45 }), rail: S({ color: '#8a4a26', roughness: 0.5 }), railM: S({ color: '#e8eef4', roughness: 0.3, metalness: 0.3 }),
    glass: S({ color: '#e8f4ff', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false }),
    red: S({ color: '#d8262c', roughness: 0.4 }), redD: S({ color: '#a81e22', roughness: 0.45 }), white: S({ color: '#f8f8f4', roughness: 0.45 }), net: S({ color: '#ffffff', roughness: 0.6, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }),
    blue: S({ color: '#2048b8', roughness: 0.45 }), navy: S({ color: '#1f2f5a', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.42 }), orange: S({ color: '#ff7a1a', roughness: 0.45 }),
    black: S({ color: '#1e1e24', roughness: 0.4 }), dark: S({ color: '#2a2a34', roughness: 0.6 }), steel: S({ color: '#9aa4b2', roughness: 0.35, metalness: 0.6 }), grey: S({ color: '#8a929e', roughness: 0.6 }),
    concrete: S({ color: '#c8c0b4', roughness: 0.85 }), floor: S({ color: '#5a4a44', roughness: 0.8 }), rubber: S({ color: '#2a2a30', roughness: 0.85 }),
    seat50: X(seatTex(T, '#b8302a', '#c84a34'), { roughness: 0.6 }), seatM: X(seatTex(T, '#2050c8', '#2a62e0'), { roughness: 0.45 }),
    wood: X(woodTex(T, '#b9844a', 7), { roughness: 0.65 }), woodD: X(woodTex(T, '#8a5a30', 9), { roughness: 0.7 }), plank: X(woodTex(T, '#d8a868', 11), { roughness: 0.75 }),
    brick: X(brickTex(T), { roughness: 0.85 }), brickR: S({ color: '#c8583a', roughness: 0.8 }), dirt: X(dirtTex(T), { roughness: 0.95 }), sand: S({ color: '#ecc888', roughness: 0.95 }), cement: S({ color: '#b8b4ac', roughness: 0.9 }),
    leather: S({ color: '#e0b47a', roughness: 0.55 }), leatherD: S({ color: '#7a4a26', roughness: 0.55 }), pad: S({ color: '#e8c088', roughness: 0.6 }), padTrim: S({ color: '#8a5a30', roughness: 0.6 }),
    lampW: basic(T, '#fff6dc'), lampY: basic(T, '#ffe8a0'), led: basic(T, '#e8f4ff'), screenK: basic(T, '#0c1424'),
  };
  for (const k of ['lampW', 'lampY', 'led', 'screenK']) M[k].userData.noTone = true; return M; }); }
export const MATS = mats;

// ---------------------------------------------------------------- lighting -----------------------------------------
const LIGHT_ARENA = { tone: { lit: [1.58, 1.52, 1.4], shade: [0.62, 0.62, 0.74], lift: [0.03, 0.03, 0.04], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.45 }, head: [1, 0.98, 0.94],
  env: { hemi: ['#fff6e8', '#a8b8d0', 1.35], sun: ['#fff4dc', 2.5], fill: 0.55, lamps: 1, envI: 0.35, fog: ['#c8c0b8', 40, 150], exp: 0.68 } };
const LIGHT_ARENA_M = { tone: { lit: [1.6, 1.6, 1.62], shade: [0.6, 0.64, 0.8], lift: [0.03, 0.03, 0.045], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.5 }, head: [1, 1, 1],
  env: { hemi: ['#f4f8ff', '#9ab0d8', 1.4], sun: ['#ffffff', 2.5], fill: 0.6, lamps: 1, envI: 0.45, fog: ['#a8b4c8', 50, 170], exp: 0.68 } };
export const LIGHTS = { arena: LIGHT_ARENA, arenaModern: LIGHT_ARENA_M };

// rounded-rectangle rink outline (half sizes hx, hz, corner radius rc), sampled into n points (counter-clockwise)
function rinkPath(hx, hz, rc, n = 160) { const P = [], per = 2 * (2 * (hx - rc) + 2 * (hz - rc)) / 2 + TAU * rc; let s = 0; const segs = [];
  // straight + arc pieces
  const corners = [[hx - rc, hz - rc, 0], [-(hx - rc), hz - rc, Math.PI / 2], [-(hx - rc), -(hz - rc), Math.PI], [hx - rc, -(hz - rc), 1.5 * Math.PI]];
  for (const [cx, cz, a0] of corners) for (let i = 0; i <= 10; i++) { const a = a0 + i / 10 * Math.PI / 2; P.push([cx + Math.cos(a) * rc, cz + Math.sin(a) * rc]); }
  // densify long straights
  const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 2.4)); for (let j = 0; j < m; j++) out.push([lerp(a[0], b[0], j / m), lerp(a[1], b[1], j / m)]); }
  return out; }

// ================================================================= ARENA =============================================
export function arena(T, o = {}) {
  const M = mats(T), modern = !!o.modern, root = new T.Group(); root.name = modern ? 'arenaModern' : 'arena1959'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 45), skip = [], lamps = [];
  const HX = 13, HZ = 30.5, RC = 8.5, BH = 1.07;
  // ice (rounded rectangle shape)
  { const s = new T.Shape(), P = rinkPath(HX, HZ, RC); P.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath();
    const g = new T.ShapeGeometry(s, 4); g.rotateX(-Math.PI / 2); const pos = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 13) / 26, 1 - (pos.getZ(i) + 30.5) / 61);
    const ice = k.mesh(g, modern ? M.iceM : M.ice, 0, 0, 0, { ink: 'none', cast: false }); ice.name = 'ice'; ice.userData.noCheck = false; ice.userData.isIce = true; }
  // floor around the rink (concourse)
  k.box(120, 0.2, 140, M.floor, 0, -0.12, 0, { r: 0, cast: false });
  // boards: segments along the outline, with ad panels on the straights; the tunnel gate gap at x = +13, z = -16 (1.8 wide)
  const P = rinkPath(HX + 0.08, HZ + 0.08, RC); let adI = 0;
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.02, yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
    const gap = Math.abs(mx - HX - 0.08) < 0.3 && Math.abs(mz + 16) < 1.2; if (gap) continue;
    const g = k.group(mx, 0, mz, yaw); k.box(0.16, BH, L, M.board, 0, BH / 2, 0, { p: g, r: 0.01 }); k.box(0.2, 0.22, L, modern ? M.white : M.kick, 0, 0.11, 0, { p: g, r: 0.01 });
    k.box(0.26, 0.07, L, modern ? M.railM : M.rail, 0, BH + 0.03, 0, { p: g, r: 0.02 });
    if (modern) k.box(0.04, 1.6, L, M.glass, 0, BH + 0.86, 0, { p: g, r: 0, cast: false, ink: 'none', cls: 'hidden' });
    const straight = Math.abs(Math.abs(mx) - HX - 0.08) < 0.05 || Math.abs(Math.abs(mz) - HZ - 0.08) < 0.05;
    if (straight && L > 1.6) { const ad = new T.Mesh(new T.PlaneGeometry(L - 0.2, 0.5), new T.MeshStandardMaterial({ map: adTex(T, adI++, modern), roughness: 0.5 })); const inward = V(-mx, 0, -mz); const nrm = V(Math.cos(yaw), 0, -Math.sin(yaw)); if (nrm.dot(inward) < 0) nrm.negate();
      ad.position.set(mx + nrm.x * 0.085, 0.58, mz + nrm.z * 0.085); ad.rotation.y = Math.atan2(nrm.x, nrm.z); ad.userData.inkClass = 'hidden'; ad.userData.noCheck = true; root.add(ad); } }
  // goals (red frame 1.83 x 1.22, white net), mouth toward centre ice
  const goal = (sz) => { const g = k.group(0, 0, sz * 26.6, sz < 0 ? 0 : Math.PI); const pr = 0.03;
    for (const sx of [-1, 1]) k.cyl(pr, pr, 1.22, M.red, sx * 0.915, 0.61, 0, { p: g, seg: 10 }); k.cyl(pr, pr, 1.83, M.red, 0, 1.22, 0, { p: g, seg: 10, rot: [0, 0, Math.PI / 2] });
    k.tube([[-0.915, 0.02, 0], [-0.8, 0.02, -0.7], [0, 0.02, -1.0], [0.8, 0.02, -0.7], [0.915, 0.02, 0]], 0.025, M.red, { p: g, segs: 24 });
    for (const sx of [-1, 1]) k.tube([[sx * 0.915, 1.22, 0], [sx * 0.6, 0.9, -0.45], [sx * 0.45, 0.25, -0.7], [sx * 0.5, 0.02, -0.75]], 0.02, M.red, { p: g });
    const ng = new T.SphereGeometry(1, 20, 10, Math.PI, Math.PI, 0, Math.PI / 2); const net = new T.Mesh(ng, netMat(T)); net.scale.set(0.9, 1.2, 0.95); net.position.set(0, 0, -0.02); net.userData.inkClass = 'hidden'; net.userData.noCheck = true; net.userData.keep = true; g.add(net);
    return g; };
  goal(-1); goal(1);
  // tunnel: a dark gap through the stands behind the gate
  { const g = k.group(HX + 0.1, 0, -16, 0); k.box(5, 0.1, 1.8, M.rubber, 2.5, 0.0, 0, { p: g, r: 0, cast: false }); for (const s of [-1, 1]) k.box(5, 3, 0.2, M.concrete, 2.5, 1.5, s * 1.0, { p: g, r: 0.02 });
    k.box(5, 0.3, 2.2, M.concrete, 2.5, 3.0, 0, { p: g, r: 0.02 }); k.box(0.2, 3, 2.2, M.dark, 5.1, 1.5, 0, { p: g, r: 0 }); const lt = k.box(0.6, 0.06, 0.3, M.lampY, 2.2, 2.82, 0, { p: g, r: 0, ink: 'none', cast: false }); lt.userData.noCheck = true;
    k.box(0.12, 1.1, 0.12, modern ? M.railM : M.rail, 0.05, 0.55, -0.95, { p: g }); k.box(0.12, 1.1, 0.12, modern ? M.railM : M.rail, 0.05, 0.55, 0.95, { p: g }); }
  // players' bench behind the +x boards (z -6 .. 2): floor, bench, back wall, the coach's walkway
  { k.box(3.0, 0.1, 9, M.rubber, HX + 1.6, 0.05, -2, { r: 0, cast: false }); k.box(0.5, 0.08, 8, M.woodD, HX + 1.25, 0.45, -2, { r: 0.01 }); for (let z = -5.5; z <= 1.6; z += 1.8) k.box(0.4, 0.4, 0.08, M.woodD, HX + 1.25, 0.22, z, { r: 0.005 });
    k.box(0.2, 1.3, 9, modern ? M.blue : M.redD, HX + 3.2, 0.65, -2, { r: 0.02 }); for (const z of [-6.6, 2.6]) k.box(3.2, 1.2, 0.15, M.board, HX + 1.6, 0.6, z, { r: 0.01 }); }
  // stands: stepped rows on four sides; card crowd on the steps
  const crowd = [], ROWS = 22, D = 0.85, RISE = 0.48, Y0 = 1.3;
  const seatMat = o.seatCols ? new T.MeshStandardMaterial({ map: seatTex(T, o.seatCols[0], o.seatCols[1]).map, normalMap: seatTex(T, o.seatCols[0], o.seatCols[1]).normalMap, roughness: 0.55 }) : (modern ? M.seatM : M.seat50);
  const side = (len, ox, oz, yaw, skipFn) => { const g = k.group(ox, 0, oz, yaw); for (let j = 0; j < ROWS; j++) { const y = Y0 + j * RISE; k.box(len, y, D + 0.02, j % 2 ? M.concrete : sh ? M.concrete : M.concrete, 0, y / 2, j * D + D / 2, { p: g, r: 0, cast: false });
      k.box(len, 0.36, 0.32, seatMat, 0, y + 0.18, j * D + D * 0.62, { p: g, r: 0.03, cast: false }); }
    g.updateMatrixWorld(true);
    for (let j = 0; j < ROWS; j++) for (let x = -len / 2 + 0.5; x < len / 2 - 0.4; x += 0.62 + r() * 0.1) { if (r() < 0.06) continue; const wp = V(x, Y0 + j * RISE + 0.02, j * D + D * 0.45).applyMatrix4(g.matrix); if (skipFn && skipFn(wp)) continue;
      crowd.push({ x: wp.x, y: wp.y, z: wp.z, s: 1.0 + r() * 0.12, v: Math.floor(r() * 8), c: r(), f: 0.8 + r() * 0.5, ph: r() * TAU, sit: true, flip: r() < 0.5 }); } };
  side(60, HX + 3.4, 0, Math.PI / 2, (p) => Math.abs(p.z + 16) < 1.3 && p.y < 4.8);     // +x side (the tunnel cuts the lowest rows)
  side(60, -HX - 1.2, 0, -Math.PI / 2);
  side(30, 0, -HZ - 1.2, Math.PI); side(30, 0, HZ + 1.2, 0);
  // corner fillers (dark) so no gaps show
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(16, 12, 16, M.dark, sx * (HX + 11), 6, sz * (HZ + 10), { r: 0, cast: false });
  // the tunnel cut: re-open the stand above the gate (a dark portal block in front of the rows)
  { const g = k.group(HX + 3.4, 0, -16, 0); k.box(0.3, 3.4, 2.4, M.dark, -0.1, 1.7, 0, { p: g, r: 0, cast: false }); }
  // roof: dark trusses, hanging lamp shades over the ice
  const ROOFY = Y0 + ROWS * RISE + 2.5; k.box(120, 0.4, 140, M.dark, 0, ROOFY + 3, 0, { r: 0, cast: false });
  for (let z = -30; z <= 30; z += 6) k.box(44, 0.35, 0.35, M.grey, 0, ROOFY, z, { r: 0, cast: false });
  for (const x of [-10, 0, 10]) k.box(0.3, 0.3, 66, M.grey, x, ROOFY - 0.4, 0, { r: 0, cast: false });
  const lampY = modern ? ROOFY - 0.3 : 13;
  if (!modern) for (let x = -9; x <= 9; x += 4.5) for (let z = -27; z <= 27; z += 4.5) { const g = k.group(x, lampY, z, 0); k.cyl(0.01, 0.01, ROOFY - lampY, M.black, 0, (ROOFY - lampY) / 2, 0, { p: g, seg: 4, cast: false, ink: 'none' });
    k.cyl(0.18, 0.62, 0.4, M.white, 0, 0, 0, { p: g, seg: 16, open: true, cast: false }); const b = k.sph(0.2, M.lampW, 0, -0.12, 0, { p: g, cast: false }); b.userData.noCheck = true; }
  else { for (let z = -28; z <= 28; z += 4) for (const x of [-9, -3, 3, 9]) { const b = k.box(2.2, 0.12, 0.5, M.led, x, lampY, z, { r: 0, cast: false, ink: 'none' }); b.userData.noCheck = true; }
    // LED ribbon around the stands and a centre-hung video cube
    for (const sx of [-1, 1]) { const rb = k.box(0.1, 0.6, 60, M.screenK, sx * (HX + 3.3 + (sx < 0 ? -4.6 : 0)), 1.9, 0, { r: 0, cast: false }); rb.userData.noCheck = true; } }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  // the ice must stay checkable (feet on it); merged ice gets isIce via material
  const crowdMesh = crowdCards(T, crowd, { modern }); root.add(crowdMesh); skip.push(crowdMesh);
  // haze shafts under the lamps (1950s): soft additive cones, hidden from ink
  const haze = new T.Group(); root.add(haze); if (!modern) { const hm = new T.MeshBasicMaterial({ color: '#fff2d8', transparent: true, opacity: 0.05, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false });
    for (let x = -9; x <= 9; x += 9) for (let z = -27; z <= 27; z += 9) { const c = new T.Mesh(new T.ConeGeometry(2.4, lampY - 0.2, 16, 1, true), hm); c.position.set(x, (lampY - 0.2) / 2, z); haze.add(c); } hidden(haze); skip.push(haze); }
  // lights (indoor): a few point lamps (scaled by the light preset)
  for (const [x, z] of [[0, -20], [0, 0], [0, 20]]) { const L = new T.PointLight('#fff0d8', 0, 60, 1.2); L.position.set(x, 10, z); L.userData.k = 30; root.add(L); lamps.push(L); }
  const light = JSON.parse(JSON.stringify(modern ? LIGHT_ARENA_M : LIGHT_ARENA));
  const marks = { crease: V(0, 0, -26.05), goal: V(0, 0, -26.6), slot: V(0, 0, -18), centre: V(0, 0, 0), gate: V(HX - 1.4, 0, -16), tunnel: V(HX + 3.0, 0.05, -16),
    bench: [0, 1, 2, 3, 4].map(i => V(HX + 1.25, 0, -5 + i * 1.5)), coach: V(HX + 2.45, 0.1, -2), boards: V(HX, 0, -2), endStand: V(0, Y0, -HZ - 2),
    line: (i, n) => V(-((n - 1) / 2) * 1.6 + i * 1.6, 0, -14), iceY: 0, boardH: BH };
  root.userData = { kind: 'arena', indoor: true, light, sunDir: V(0.35, 0.85, 0.4).normalize(), lamps, skipTone: skip, fog: light.env.fog, noClouds: true, marks, cam: null,
    update(t, s, q = {}) { const cq = q.crowd || (s && (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd)) || {}; const cw = this.cam ? this.cam.position : null; crowdMesh.userData.update(t, cw, cq); } };
  root.userData.update = root.userData.update.bind(root.userData);
  return root; }
const netMat = (T) => cache(T, 'netM', () => { const t = canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 5; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 - 128, h); x.stroke(); x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 128, h); x.stroke(); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 2); return new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.7, color: '#ffffff', depthWrite: false }); });

// ================================================================= END SCOREBOARD ====================================
// split-flap digits: a flip k 0..1 folds the old top half down (k 0..0.5) and unfolds the new bottom half (0.5..1)
function flap(x, cx, cy, cw, chh, oldS, newS, k, o = {}) { const fs = chh * 0.86, col = o.color || '#ffd23a', bg = o.bg || '#1c1c26';
  const half = (s, top, sq = 1) => { x.save(); x.beginPath(); const y0 = top ? cy - chh / 2 : cy, hh = chh / 2; x.rect(cx - cw / 2, top ? y0 + hh * (1 - sq) : y0, cw, hh * sq); x.clip();
    x.fillStyle = bg; x.fillRect(cx - cw / 2, cy - chh / 2, cw, chh); x.translate(cx, top ? cy - (chh / 2) * (1 - sq) * 0 : cy); x.scale(1, sq); x.translate(-cx, top ? -cy : -cy);
    stencil(x, s, cx, cy + fs * 0.04, fs, col); x.restore(); };
  // static halves
  half(newS, true); half(k < 0.5 ? oldS : newS, false);
  if (k > 0 && k < 1) { if (k < 0.5) { const sq = Math.cos(k * Math.PI); x.save(); x.beginPath(); x.rect(cx - cw / 2, cy - chh / 2 * sq, cw, chh / 2 * sq); x.clip(); x.fillStyle = bg; x.fillRect(cx - cw / 2, cy - chh / 2, cw, chh / 2); x.translate(cx, cy); x.scale(1, sq); x.translate(-cx, -cy); stencil(x, oldS, cx, cy + fs * 0.04, fs, col); x.restore(); }
    else { const sq = -Math.cos(k * Math.PI); x.save(); x.beginPath(); x.rect(cx - cw / 2, cy, cw, chh / 2 * sq); x.clip(); x.fillStyle = bg; x.fillRect(cx - cw / 2, cy, cw, chh / 2); x.translate(cx, cy); x.scale(1, sq); x.translate(-cx, -cy); stencil(x, newS, cx, cy + fs * 0.04, fs, col); x.restore(); } }
  x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(cx - cw / 2, cy - 2, cw, 4); x.strokeStyle = '#3a3a48'; x.lineWidth = 4; x.strokeRect(cx - cw / 2, cy - chh / 2, cw, chh); }
export function endBoard(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'endBoard'; const k = makeKit(T, g), W = o.w ?? 7.2, H = o.h ?? 3.6, modern = !!o.modern;
  k.box(W + 0.5, H + 0.5, 0.5, modern ? M.black : M.woodD, 0, 0, -0.26, { r: 0.06 }); k.box(W + 0.7, 0.18, 0.6, modern ? M.steel : M.red, 0, H / 2 + 0.3, -0.26, { r: 0.04 }); k.box(W + 0.7, 0.18, 0.6, modern ? M.steel : M.red, 0, -H / 2 - 0.3, -0.26, { r: 0.04 });
  for (const sx of [-1, 1]) k.cyl(0.03, 0.03, 8, M.black, sx * W * 0.4, H / 2 + 4.3, -0.26, { seg: 6, ink: 'none' });
  // bulbs round the frame (1950s)
  if (!modern) for (let i = 0; i < 26; i++) { const u = i / 25; for (const sy of [-1, 1]) { const b = k.sph(0.07, M.lampY, -W / 2 + u * W, sy * (H / 2 + 0.12), 0.02, { seg: 8 }); b.userData.noCheck = true; } }
  const tex = canvasTex(T, 1440, 720, () => {}), cv = tex.image, x = cv.getContext('2d');
  const face = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.z = 0.005; face.userData.inkClass = 'hidden'; face.userData.noCheck = true; face.userData.keep = true; g.add(face);
  let key = '';
  const frameBg = () => { x.fillStyle = '#141420'; x.fillRect(0, 0, 1440, 720); x.strokeStyle = '#d8b04a'; x.lineWidth = 10; x.strokeRect(10, 10, 1420, 700); };
  g.userData.score = (q) => { const kk = Math.round(clamp(q.k ?? 1) * 20) / 20, kq = [q.home, q.away, q.h, q.a, q.hPrev, q.aPrev, kk, q.period, q.clock].join('|'); if (kq === key) return; key = kq; frameBg();
    stencil(x, q.home, 380, 110, 92, '#ffffff', { max: 640 }); stencil(x, q.away, 1060, 110, 92, '#ffffff', { max: 640 });
    flap(x, 380, 380, 300, 360, String(q.hPrev ?? q.h), String(q.h), (q.hPrev ?? q.h) === q.h ? 1 : kk); flap(x, 1060, 380, 300, 360, String(q.aPrev ?? q.a), String(q.a), (q.aPrev ?? q.a) === q.a ? 1 : kk);
    stencil(x, 'PERIOD', 720, 250, 44, '#d8b04a'); stencil(x, String(q.period ?? 3), 720, 330, 110, '#ff4a3a'); stencil(x, q.clock ?? '0:00', 720, 520, 86, '#ff4a3a');
    stencil(x, 'HOME', 380, 640, 46, '#d8b04a'); stencil(x, 'VISITORS', 1060, 640, 46, '#d8b04a'); tex.needsUpdate = true; };
  g.userData.counter = (q) => { const kk = Math.round(clamp(q.k ?? 1) * 20) / 20, kq = ['c', q.n, q.nPrev, kk, q.title].join('|'); if (kq === key) return; key = kq; frameBg();
    stencil(x, q.title ?? 'GAMES UNBEATEN', 720, 104, 96, '#ffffff', { max: 1300 });
    const a = String(q.n).padStart(2, ' '), b = String(q.nPrev ?? q.n).padStart(2, ' ');
    for (let i = 0; i < 2; i++) flap(x, 560 + i * 320, 420, 290, 440, b[i] === ' ' ? '' : b[i], a[i] === ' ' ? '' : a[i], a[i] === b[i] ? 1 : kk, { color: '#ffffff' });
    tex.needsUpdate = true; };
  g.userData.score({ home: o.home ?? 'MONTREAL', away: o.away ?? 'NEW YORK', h: 0, a: 0 });
  noCheck(g); return g; }

// ================================================================= BUILDING SITE ======================================
export function buildingSite(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'buildingSite'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 11), skip = [], upd = [];
  k.box(200, 0.2, 200, M.dirt, 0, -0.1, 0, { r: 0, cast: false, uv: [4, 4] });
  // the half-built wall along x at z = -3 (2.6 m high, a window gap), scaffold in front of it
  const wall = (x0, x1, h) => { const len = x1 - x0; const m = M.brick.clone(); m.map = M.brick.map.clone(); m.map.wrapS = m.map.wrapT = T.RepeatWrapping; m.map.repeat.set(len / 2.2, h / 2.2); m.map.needsUpdate = true; k.box(len, h, 0.3, m, (x0 + x1) / 2, h / 2, -3.2, { r: 0.01 }); };
  wall(-7, -1.2, 3.2); wall(-1.2, 0.6, 1.0); wall(0.6, 7, 2.6); wall(-1.2, 0.6, 0.6); k.box(1.8, 0.6, 0.3, M.brick, -0.3, 2.9, -3.2, { r: 0.01 });
  for (let i = 0; i < 9; i++) k.box(0.22, 0.07, 0.11, M.brickR, 0.8 + i * 0.24 + (r() - 0.5) * 0.02, 2.64, -3.2 + (r() - 0.5) * 0.04, { r: 0.008 });   // the uneven top course
  // scaffold: tubes and a plank deck at y 2.6 (z -2.9 .. -1.9) from x -6 .. 6
  for (let x = -6; x <= 6; x += 2) for (const z of [-2.0, -2.85]) k.cyl(0.03, 0.03, 4.2, M.steel, x, 2.1, z, { seg: 8 });
  for (const y of [1.3, 2.6, 3.9]) for (const z of [-2.0, -2.85]) k.cyl(0.03, 0.03, 12, M.steel, 0, y, z, { seg: 8, rot: [0, 0, Math.PI / 2] });
  for (let x = -5.5; x <= 5.5; x += 1.1) k.box(1.08, 0.05, 0.95, M.plank, x, 2.65, -2.42, { r: 0.008 });
  k.box(12, 0.15, 0.04, M.plank, 0, 3.0, -1.95, { r: 0.005 });   // toe board
  // brick pile on the deck edge above the drop point (x 1.4) and a hod
  for (let i = 0; i < 14; i++) k.box(0.22, 0.07, 0.11, M.brickR, 1.85 + (i % 3) * 0.23, 2.715 + Math.floor(i / 6) * 0.075, -2.2 - ((i % 6) > 2 ? 0.12 : 0), { r: 0.008 });
  // cement mixer (drum spins) at x -3.4, z -0.4
  const mix = new T.Group(); mix.position.set(-3.6, 0, -0.6); root.add(mix); const mk = makeKit(T, mix);
  mk.box(1.1, 0.5, 0.7, M.orange, 0, 0.5, 0, { r: 0.04 }); for (const sx of [-1, 1]) mk.cyl(0.22, 0.22, 0.1, M.black, sx * 0.45, 0.22, 0.38, { rot: [Math.PI / 2, 0, 0] });
  const drum = new T.Group(); drum.position.set(0, 1.15, 0); drum.rotation.z = 0.55; mix.add(drum); const dk = makeKit(T, drum);
  dk.lathe([[0.0, -0.5], [0.42, -0.42], [0.5, -0.05], [0.42, 0.3], [0.22, 0.55], [0.2, 0.6]], M.orange, 0, 0, 0, { seg: 20 }); for (let i = 0; i < 4; i++) dk.box(0.06, 0.6, 0.06, M.yellow, Math.cos(i * TAU / 4) * 0.46, 0.0, Math.sin(i * TAU / 4) * 0.46, { r: 0.01 });
  keepAll(drum); upd.push((t) => { drum.rotation.y = t * 2.2; });
  // sand pile, cement bags, a stack of pallets with bricks
  { const s = k.mesh(new T.ConeGeometry(1.3, 0.9, 20), M.sand, 4.6, 0.45, -0.2, { ink: 'none' }); s.scale.z = 0.8; }
  for (let i = 0; i < 5; i++) k.box(0.55, 0.14, 0.38, M.cement, -5.2 + (i % 2) * 0.1, 0.07 + i * 0.14, 0.6, { r: 0.05 });
  k.box(1.1, 0.12, 1.1, M.wood, 3.0, 0.06, 1.4, { r: 0.01 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) k.box(0.22, 0.07, 0.48, M.brickR, 2.6 + i * 0.25, 0.16 + j * 0.075, 1.4, { r: 0.008 });
  // site fence with a sign, a tower crane behind, a site hut
  for (let x = -16; x <= 16; x += 2.4) { k.box(2.36, 1.8, 0.05, M.white, x, 0.9, -9, { r: 0.005 }); k.cyl(0.03, 0.03, 1.9, M.steel, x - 1.18, 0.95, -9, { seg: 6 }); }
  { const sg = new T.Mesh(new T.PlaneGeometry(3.2, 1.0), new T.MeshStandardMaterial({ map: cache(T, 'siteSign', () => canvasTex(T, 1024, 320, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 16; x.strokeRect(10, 10, w - 20, h - 20); stencil(x, 'HARD HATS', w / 2, h * 0.34, 110, INKC); stencil(x, 'MUST BE WORN', w / 2, h * 0.72, 92, '#d8262c'); })), roughness: 0.5 }));
    sg.position.set(-4.5, 1.25, -8.96); sg.userData.inkClass = 'hidden'; root.add(sg); }
  { const c = k.group(10, 0, -22, 0.3); for (let i = 0; i < 9; i++) { const y = i * 3; for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) k.box(0.12, 3, 0.12, M.yellow, a, y + 1.5, b, { p: c, r: 0 }); k.box(1.7, 0.1, 1.7, M.yellow, 0, y + 3, 0, { p: c, r: 0, ink: 'none' }); }
    k.box(26, 0.7, 0.7, M.yellow, -4, 27.6, 0, { p: c, r: 0.02 }); k.box(2.4, 2, 2.4, M.white, 0, 26.2, 0, { p: c, r: 0.06 }); k.box(3, 1.8, 1.4, M.grey, 7, 27.2, 0, { p: c, r: 0.04 });
    k.cyl(0.02, 0.02, 12, M.black, -13, 21.6, 0, { p: c, seg: 4, ink: 'none' }); }
  { const g = k.group(-11, 0, -5.5, 0.4); k.box(4, 2.6, 2.4, M.blue, 0, 1.3, 0, { p: g, r: 0.04 }); k.box(4.2, 0.12, 2.6, M.white, 0, 2.66, 0, { p: g, r: 0.02 }); k.box(1.0, 0.7, 0.04, M.screenK, 0.8, 1.6, 1.21, { p: g, r: 0 }); }
  // distant city (low blocks) beyond the fence
  for (let i = 0; i < 22; i++) { const x = -60 + i * 6 + r() * 3, h = 6 + r() * 18; k.box(5 + r() * 2, h, 5, [M.white, M.concrete, M.brick, M.grey][i % 4], x, h / 2, -40 - r() * 20, { r: 0, cast: false }); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const marks = { foreman: V(-1.5, 0, 0.3), builder: V(0.9, 0, -1.3), barrowA: V(-2.8, 0, -1.2), barrowB: V(0.2, 0, 0.3), drop: V(2.05, 0.0, -1.78), brickTop: V(2.05, 2.74, -1.98) };
  root.userData = { kind: 'site', fog: ['#cfe2f4', 80, 700], marks, update(t) { upd.forEach(f => f(t)); } };
  return root; }

// ================================================================= PROPS ==============================================
export function puck(T, o = {}) { const g = new T.Group(); g.name = 'puckB'; const k = makeKit(T, g), s = o.s ?? 1.6;   // a little big so it reads
  k.cyl(0.038 * s, 0.038 * s, 0.025 * s, new T.MeshStandardMaterial({ color: '#141418', roughness: 0.35 }), 0, 0.0125 * s, 0, { seg: 24 });
  const st = new T.Mesh(new T.PlaneGeometry(1, 0.05 * s), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false })); st.position.y = 0.0125 * s; st.userData.inkClass = 'hidden'; st.visible = false; g.add(st);
  g.userData.streak = (on, len = 0.8, dir = null) => { st.visible = !!on && len > 0.05; if (!st.visible) return; st.scale.x = len; st.position.set(0, 0.0125 * s, 0); if (dir) { const d = dir.clone().normalize(); st.position.addScaledVector(d, -len / 2); st.rotation.set(0, Math.atan2(-d.z, d.x), 0); } };
  noCheck(g); return g; }
export function brick(T) { const M = mats(T), g = new T.Group(); g.name = 'brickB'; const k = makeKit(T, g); k.box(0.22, 0.07, 0.11, M.brickR, 0, 0.035, 0, { r: 0.008 }); noCheck(g); return g; }
export function hardHat(T, o = {}) { const g = new T.Group(); g.name = 'hardHat'; const k = makeKit(T, g), m = new T.MeshStandardMaterial({ color: o.color || '#ffc81c', roughness: 0.32 });   // origin at the inside rim centre, fits a sticky head (R 0.245..0.27)
  const R = o.r ?? 0.3; const dome = k.mesh(new T.SphereGeometry(R, 28, 14, 0, TAU, 0, Math.PI / 2), m, 0, 0, 0, { ink: 'sph' }); dome.scale.set(1, 0.82, 0.92);
  const brim = k.mesh(new T.CylinderGeometry(R * 1.2, R * 1.22, 0.035, 32), m, 0, 0.0, R * 0.12, {}); brim.scale.set(1, 1, 0.95);
  k.box(0.07, 0.06, R * 1.7, m, 0, R * 0.8, 0, { r: 0.02, rot: [0, 0, 0] }); noCheck(g); return g; }
export function stick(T, o = {}) { const g = new T.Group(); g.name = 'stickB'; const k = makeKit(T, g), wood = new T.MeshStandardMaterial({ color: o.color || '#d8a868', roughness: 0.6 }), tape = new T.MeshStandardMaterial({ color: '#1e1e24', roughness: 0.7 });   // origin at the top of the shaft, shaft down -y, blade toward +x at the bottom
  const L = o.len ?? 1.45, goalie = !!o.goalie; k.box(0.035, L, 0.025, wood, 0, -L / 2, 0, { r: 0.006 }); if (goalie) k.box(0.07, 0.6, 0.026, wood, 0, -L + 0.3, 0, { r: 0.008 });
  k.box(goalie ? 0.75 : 0.32, 0.075, 0.02, wood, (goalie ? 0.75 : 0.32) / 2 - 0.02, -L + 0.0375, 0, { r: 0.008 }); k.box(goalie ? 0.5 : 0.24, 0.078, 0.024, tape, (goalie ? 0.5 : 0.24) / 2 + 0.05, -L + 0.04, 0, { r: 0.006 }); k.box(0.04, 0.12, 0.03, tape, 0, -0.06, 0, { r: 0.006 });
  noCheck(g); return g; }
// masks: vintage pale fibreglass (the model pack's goalie_mask_vintage), painted 1970s (recoloured vintage), modern cage (goalie_mask_modern)
function procMask(T, color = '#efe4c8', cage = false) { const g = new T.Group(); const k = makeKit(T, g), m = new T.MeshStandardMaterial({ color, roughness: 0.4 });
  const s = k.mesh(new T.SphereGeometry(0.12, 24, 16, -Math.PI * 0.5, Math.PI, 0, Math.PI), m, 0, 0.13, 0, { ink: 'sph' }); s.scale.set(0.8, 1.15, 0.6);
  const hole = new T.MeshStandardMaterial({ color: '#1e1e24', roughness: 0.6 }); for (const sx of [-1, 1]) { const e = k.sph(0.022, hole, sx * 0.04, 0.17, 0.068, { seg: 10 }); e.scale.set(1.4, 0.8, 0.4); }
  if (cage) for (let i = 0; i < 4; i++) k.box(0.13, 0.008, 0.01, new T.MeshStandardMaterial({ color: '#d8d8e0', metalness: 0.6, roughness: 0.3 }), 0, 0.08 + i * 0.035, 0.085, { r: 0 });
  return g; }
export async function loadMask(T, kind = 'vintage', o = {}) {
  const name = kind === 'modern' ? 'goalie_mask_modern' : 'goalie_mask_vintage';
  let m = null; try { m = await A.loadModel(name, { fallback: false }); } catch (e) { m = null; }
  if (!m) { m = new T.Group(); m.add(procMask(T, o.color || (kind === 'modern' ? '#2048b8' : '#efe4c8'), kind === 'modern')); }
  const g = new T.Group(); g.name = 'mask_' + kind; g.add(m); m.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3()); m.position.sub(c);   // centred on its bounding box
  g.userData.size = sz;
  if (o.color || o.stripe || kind === 'vintage') { const base = new T.Color(o.color || (kind === 'vintage' ? '#f2e8cc' : '#ffffff'));
    m.traverse(q => { if (q.isMesh && q.material) { const mats = Array.isArray(q.material) ? q.material : [q.material]; const nm = mats.map(mm => { const c2 = mm.clone(); const L = c2.color ? (c2.color.r + c2.color.g + c2.color.b) / 3 : 1;
      if (kind !== 'modern' || L > 0.35) { if (c2.map && (o.color || o.stripe || kind === 'vintage')) c2.map = null; if (c2.color) c2.color.copy(base).multiplyScalar(kind === 'vintage' && !o.color ? 0.92 + 0.08 * L : 1); }
      c2.roughness = Math.min(c2.roughness ?? 0.5, 0.45); return c2; }); q.material = Array.isArray(q.material) ? nm : nm[0]; } }); }
  if (o.stripe) { const T3 = T; const sk = makeKit(T3, g), sm = new T3.MeshStandardMaterial({ color: o.stripe, roughness: 0.4 }); sk.box(sz.x * 0.16, sz.y * 0.9, sz.z * 0.1, sm, 0, 0, sz.z * 0.47, { r: 0.01 }); }
  noCheck(g); g.traverse(q => { q.userData.keep = true; }); return g; }
// the blind-spot diagram: origin at the goalie's eyes; fans of dotted sight lines to the ice toward +z; the lowest wedge
// (the chin of the mask cuts it off) glows red where the puck hides. set({ k reveal 0..1, red 0..1, feetY (eye height) })
export function blindCone(T, o = {}) { const g = new T.Group(); g.name = 'blindCone'; const eye = o.eye ?? 1.15, far = o.far ?? 2.4;
  const dot = cache(T, 'dotTex', () => { const t = canvasTex(T, 128, 16, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(16 + i * 32, 8, 6, 0, TAU); x.fill(); } }); t.wrapS = T.RepeatWrapping; return t; });
  const lines = [], N = 7;
  for (let i = 0; i < N; i++) { const a = i / (N - 1), zEnd = lerp(far, 0.55, a); const L = Math.hypot(zEnd, eye), mat = new T.MeshBasicMaterial({ map: dot.clone(), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, color: a > 0.75 ? '#ff4a3a' : '#ffe14a' });
    mat.map.repeat.set(L / 0.12, 1); mat.map.needsUpdate = true; const m = new T.Mesh(new T.PlaneGeometry(1, 0.035), mat); m.renderOrder = 30; m.userData.L = L; m.userData.dir = new T.Vector3(0, -eye, zEnd).normalize(); m.userData.red = a > 0.75; lines.push(m); g.add(m); }
  // the hidden wedge on the ice (red, translucent) near the skates
  const wedge = new T.Mesh(new T.CircleGeometry(0.75, 24, -Math.PI * 0.3 + Math.PI / 2, Math.PI * 0.6), new T.MeshBasicMaterial({ color: '#ff3a2a', transparent: true, opacity: 0.0, depthTest: false, depthWrite: false, toneMapped: false })); wedge.rotation.x = -Math.PI / 2; wedge.position.set(0, -eye + 0.01, 0.0); wedge.renderOrder = 29; g.add(wedge);
  hidden(g);
  g.userData.set = (q = {}) => { const kk = clamp(q.k ?? 1), red = clamp(q.red ?? 0); lines.forEach((m, i) => { const L = m.userData.L * clamp(kk * 1.6 - i * 0.08); m.visible = L > 0.02; m.scale.x = Math.max(1e-3, L);
      const d = m.userData.dir; m.position.copy(d).multiplyScalar(L / 2); m.rotation.set(0, 0, 0); m.lookAt(m.position.clone().add(new T.Vector3(1, 0, 0)));
      // orient the plane's x axis along d (the plane faces +x sideways so it reads from a three-quarter camera)
      m.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), d); m.material.opacity = m.userData.red ? 0.4 + 0.6 * red : 1; });
    wedge.material.opacity = 0.55 * red; wedge.scale.setScalar(0.6 + 0.4 * red); };
  g.userData.set({ k: 0 }); return g; }
export function qPop(T, text = '?', o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffd23a', h: o.h ?? 0.5, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return s; }

// ---- goalie gear on a sticky figure: pads (boxes riding the shins), a catching glove (left hand), a blocker (right hand) ----
export function gear(T, c, o = {}) { const M = mats(T), padM = o.padColor ? new T.MeshStandardMaterial({ color: o.padColor, roughness: 0.55 }) : M.pad, trim = o.trimColor ? new T.MeshStandardMaterial({ color: o.trimColor, roughness: 0.55 }) : M.padTrim;
  const mk = (p) => { const g = new T.Group(); const k = makeKit(T, g); return { g, k }; };
  const pads = [0, 1].map(() => { const { g, k } = mk(); k.box(0.24, 0.62, 0.14, padM, 0, 0.36, 0.06, { r: 0.05 }); for (let i = 0; i < 3; i++) k.box(0.245, 0.03, 0.145, trim, 0, 0.16 + i * 0.2, 0.065, { r: 0.01 }); k.box(0.2, 0.12, 0.12, padM, 0, 0.72, 0.08, { r: 0.04 }); noCheck(g); c.root.add(g); return g; });
  const glove = (() => { const { g, k } = mk(); const gm = o.gloveColor ? new T.MeshStandardMaterial({ color: o.gloveColor, roughness: 0.6 }) : M.leatherD; const p = k.sph(0.12, gm, 0, 0.02, 0.0, { seg: 16 }); p.scale.set(1.0, 1.2, 0.55); k.box(0.1, 0.12, 0.1, gm, 0, -0.12, -0.02, { r: 0.03 }); const w = k.sph(0.07, M.leather, 0, 0.03, 0.05, { seg: 12 }); w.scale.set(1, 1.2, 0.4); noCheck(g); return g; })();
  const blocker = (() => { const { g, k } = mk(); const gm = o.gloveColor ? new T.MeshStandardMaterial({ color: o.gloveColor, roughness: 0.6 }) : M.leatherD; k.box(0.2, 0.3, 0.05, gm, 0, 0.02, 0.04, { r: 0.02 }); k.box(0.21, 0.04, 0.055, M.leather, 0, 0.12, 0.04, { r: 0.01 }); noCheck(g); return g; })();
  c.hand('l').add(glove); c.hand('r').add(blocker);
  const V3 = new T.Vector3(), inv = new T.Matrix4();
  // call after each pose: pads follow the feet (pads cover the shin from the boot to the knee)
  c.userData = c.userData || {}; c.userData.gear = { pads, glove, blocker, sync() { c.root.updateMatrixWorld(true); inv.copy(c.root.matrixWorld).invert(); for (let i = 0; i < 2; i++) { const l = c.legs && c.legs[i]; if (l && l.shoe) { const f = l.shoe.getWorldPosition(V3).applyMatrix4(inv); pads[i].position.set(f.x, Math.max(0, f.y - 0.02), f.z - 0.02); pads[i].visible = l.shoe.visible; } else pads[i].position.set(i ? 0.1 : -0.1, 0, 0.02); } } };
  return c.userData.gear; }

// ---- skating stride for a sticky figure: root at p facing yaw, legs scissor along the travel direction with a long glide,
// leaning forward; dist = metres travelled (drives the stride phase). o.k2cam (0.6), o.hl / o.hr, o.lean (0.22)
export function glide(c, cam, p, yaw, dist, t, expr = 'focus', o = {}) { c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw, 0); if (cam) c.face2cam(cam, o.k2cam ?? 0.6);
  const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y));
  c.pose('walk', t, { ...o, dir, dist, step: o.step ?? 1.3 }); c.body.rotation.x += (o.lean ?? 0.22) * Math.cos(dir); c.body.rotation.z -= (o.lean ?? 0.22) * Math.sin(dir) * 0.6; c.face(expr, t, 0, o); c.root.updateMatrixWorld(true); }

// ================================================================= PEOPLE =============================================
const SWEATER = { MTL: { base: '#d8262c', stripes: '#2048b8', belt: '#2048b8', sleeve: '#d8262c' }, NY: { base: '#2048b8', belt: '#d8262c', sleeve: '#2048b8' }, DET: { base: '#d8262c', belt: '#ffffff', sleeve: '#d8262c' } };
export const planteSpec = (o = {}) => ({ bean: true, seed: 501, hat: 'none', hair: '#1a1214', hairStyle: 'side', wide: 1.02, costume: { base: '#d8262c', belt: '#2048b8', collar: '#ffffff', trousers: '#2048b8', seed: 501 }, legC: '#e8c088', shoe: '#1e1e24', sleeve: '#d8262c', ...o });
export const blakeSpec = (o = {}) => ({ bean: true, seed: 511, hat: 'homburg', hatC: '#8a8e96', hair: '#8a8a8a', hairStyle: 'side', wide: 1.12, brows: 'thick', costume: { base: '#f4f2ec', coat: '#3a3e4a', collar: '#ffffff', cravat: '#8a2a2a', buttons: '#2a2a30', trousers: '#3a3e4a', seed: 511 }, legC: '#3a3e4a', shoe: '#1e1c22', sleeve: '#3a3e4a', ...o });
export const mateSpec = (i = 0, o = {}) => ({ bean: true, seed: 520 + i, hat: 'none', hair: ['#3a2416', '#1a1214', '#8a5a2a', '#5a3418'][i % 4], hairStyle: ['side', 'bowl', 'side', 'side'][i % 4], costume: { base: '#d8262c', belt: '#2048b8', collar: '#ffffff', trousers: '#2048b8', seed: 520 + i }, legC: '#d8262c', shoe: '#1e1e24', sleeve: '#d8262c', ...o });
export const shooterSpec = (o = {}) => { const tm = SWEATER[o.team || 'NY']; return { bean: true, seed: 531 + (o.team === 'DET' ? 7 : 0), hat: 'none', hair: o.team === 'DET' ? '#8a5a2a' : '#2a1a12', hairStyle: 'side', costume: { base: tm.base, belt: tm.belt, collar: '#ffffff', trousers: o.team === 'DET' ? '#d8262c' : '#2048b8', seed: 531 }, legC: tm.base, shoe: '#1e1e24', sleeve: tm.sleeve, ...o }; };
export const GOALIE_COLS = [['#d8262c', '#2048b8'], ['#2a8a4a', '#ffd23a'], ['#ff7a1a', '#1e1e24'], ['#1f2f6a', '#ffffff'], ['#7a2a8a', '#ffd23a'], ['#ffd23a', '#1e1e24'], ['#16a0c8', '#ffffff'], ['#ffffff', '#d8262c']];
export const goalieSpec = (i = 0, o = {}) => { const [a, b] = GOALIE_COLS[i % GOALIE_COLS.length]; return { bean: true, seed: 540 + i, hat: 'none', hair: ['#3a2416', '#1a1214', '#8a5a2a', '#c08a3a'][i % 4], hairStyle: 'side', wide: 1.04, costume: { base: a, belt: b, collar: b, trousers: b, seed: 540 + i }, legC: '#e8c088', shoe: '#1e1e24', sleeve: a, ...o }; };
export const modernGoalieSpec = (o = {}) => ({ bean: true, seed: 561, hat: 'none', hair: '#3a2416', hairStyle: 'side', wide: 1.08, costume: { base: '#2048b8', belt: '#ffffff', collar: '#ffffff', trousers: '#1f2f6a', seed: 561 }, legC: '#ffffff', shoe: '#1e1e24', sleeve: '#2048b8', ...o });
export const foremanSpec = (o = {}) => ({ bean: true, seed: 571, hat: 'homburg', hatC: '#8a8e96', hair: '#6a6a6a', hairStyle: 'side', wide: 1.1, tache: true, tacheC: '#6a6a6a', costume: { base: '#f4f2ec', collar: '#ffffff', cravat: '#2048b8', buttons: '#d0d0c8', trousers: '#4a4e5a', seed: 571 }, legC: '#4a4e5a', shoe: '#2a1a14', sleeve: '#f4f2ec', ...o });
export const builderSpec = (o = {}) => ({ bean: true, seed: 581, hat: 'none', hair: '#8a5a2a', hairStyle: 'side', stubble: true, costume: { base: '#ff7a1a', vest: '#ffd23a', trousers: '#3f5a8a', seed: 581 }, legC: '#3f5a8a', shoe: '#5a3a1e', sleeve: '#f4f2ec', ...o });
// a wheelbarrow of bricks: origin on the ground under the wheel axle's centre-back; handles toward -z (the pusher), wheel at +z
export function wheelbarrow(T) { const M = mats(T), g = new T.Group(); g.name = 'wheelbarrow'; const k = makeKit(T, g), tray = new T.MeshStandardMaterial({ color: '#2a8a4a', roughness: 0.45 });
  k.cyl(0.2, 0.2, 0.08, M.black, 0, 0.2, 0.55, { rot: [0, 0, Math.PI / 2], seg: 18 }); k.cyl(0.07, 0.07, 0.1, M.steel, 0, 0.2, 0.55, { rot: [0, 0, Math.PI / 2], seg: 10 });
  k.lathe([[0.0, 0], [0.3, 0.02], [0.42, 0.3], [0.44, 0.32]], tray, 0, 0.36, 0.05, { seg: 4, s: [1, 1, 1.3] }).rotation.y = Math.PI / 4;
  for (const sx of [-1, 1]) { k.box(0.04, 0.04, 1.4, M.wood, sx * 0.26, 0.42, -0.15, { r: 0.01, rot: [-0.12, 0, 0] }); k.box(0.03, 0.36, 0.03, M.steel, sx * 0.22, 0.18, -0.25, { r: 0.005 }); }
  for (let i = 0; i < 7; i++) k.box(0.22, 0.07, 0.11, M.brickR, -0.12 + (i % 2) * 0.24, 0.46 + Math.floor(i / 4) * 0.075, -0.12 + (i % 4) * 0.12, { r: 0.008, rot: [0, (i % 3) * 0.2, 0] });
  g.userData.handles = [new T.Vector3(-0.26, 0.6, -0.82), new T.Vector3(0.26, 0.6, -0.82)]; noCheck(g); return g; }
// ---- a simple 1950s dressing room (stand-in for agent A's dressingRoom): wooden lockers along the back wall (z -2.2), a long
// bench (seat y 0.45 at z -1.2), a hanging bulb, a mirror, the trainer's table. marks: plante (standing spot), blake, bench.
const LIGHT_ROOM = { tone: { lit: [1.62, 1.48, 1.28], shade: [0.6, 0.54, 0.66], lift: [0.03, 0.025, 0.035], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.38 }, head: [1, 0.96, 0.88],
  env: { hemi: ['#fff0d8', '#7a6a5a', 1.3], sun: ['#fff0d0', 2.6], fill: 0.5, lamps: 1, envI: 0.3, fog: ['#e8dcc8', 30, 160], exp: 1.0 } };
export function lockerRoom(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'lockerRoomB'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const wallM = new T.MeshStandardMaterial({ color: '#d8e4d0', roughness: 0.8 }), lowM = new T.MeshStandardMaterial({ color: '#4a7a5a', roughness: 0.7 });
  k.box(14, 0.1, 10, new T.MeshStandardMaterial({ color: '#b8a088', roughness: 0.8 }), 0, -0.05, 0, { r: 0, cast: false });
  k.box(14, 3.2, 0.2, wallM, 0, 1.6, -2.6, { r: 0 }); k.box(14, 1.1, 0.22, lowM, 0, 0.55, -2.58, { r: 0 }); k.box(0.2, 3.2, 10, wallM, -6, 1.6, 0, { r: 0 }); k.box(0.2, 3.2, 10, wallM, 6, 1.6, 0, { r: 0 }); k.box(14, 0.2, 10, wallM, 0, 3.25, 0, { r: 0, cast: false });
  for (let i = 0; i < 9; i++) { const x = -4.4 + i * 1.1, g = k.group(x, 0, -2.25, 0); k.box(1.0, 2.1, 0.5, M.wood, 0, 1.05 + 0.1, 0, { p: g, r: 0.02 }); k.box(0.86, 1.5, 0.04, M.woodD, 0, 1.3, 0.25, { p: g, r: 0.01 });
    k.box(0.5, 0.36, 0.04, new T.MeshStandardMaterial({ color: ['#d8262c', '#2048b8', '#f4f2ec'][i % 3], roughness: 0.7 }), 0, 1.1, 0.28, { p: g, r: 0.02 }); k.cyl(0.02, 0.02, 0.1, M.steel, 0.3, 1.8, 0.3, { p: g, seg: 6, rot: [Math.PI / 2, 0, 0] }); }
  k.box(9.6, 0.08, 0.5, M.woodD, 0, 0.45, -1.3, { r: 0.01 }); for (let x = -4.2; x <= 4.2; x += 2.1) k.box(0.08, 0.42, 0.4, M.steel, x, 0.21, -1.3, { r: 0.005 });
  k.box(1.8, 0.1, 0.8, M.white, 4.6, 0.85, 0.6, { r: 0.02 }); for (const [a, b] of [[-0.8, -0.3], [0.8, -0.3], [-0.8, 0.3], [0.8, 0.3]]) k.box(0.06, 0.8, 0.06, M.steel, 4.6 + a, 0.4, 0.6 + b, { r: 0 });
  k.box(0.9, 1.1, 0.04, new T.MeshStandardMaterial({ color: '#c8dce8', roughness: 0.05, metalness: 0.6 }), -5.85, 1.6, 0.4, { r: 0.01, rot: [0, Math.PI / 2, 0] });
  { const g = k.group(0.4, 3.15, 0.4, 0); k.cyl(0.008, 0.008, 0.6, M.black, 0, -0.3, 0, { p: g, seg: 4, ink: 'none' }); const b = k.sph(0.07, M.lampY, 0, -0.65, 0, { p: g }); b.userData.noCheck = true; }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const L = new T.PointLight('#ffe8c0', 0, 20, 1.4); L.position.set(0.4, 2.4, 0.4); L.userData.k = 8; root.add(L); lamps.push(L);
  const light = JSON.parse(JSON.stringify(LIGHT_ROOM));
  root.userData = { kind: 'lockerRoom', indoor: true, light, sunDir: V(0.4, 0.8, 0.5).normalize(), lamps, skipTone: [], fog: light.env.fog, noClouds: true,
    marks: { plante: V(-0.4, 0, -0.2), blake: V(1.5, 0, -0.7), bench: V(0, 0, -1.3) } };
  return root; }
