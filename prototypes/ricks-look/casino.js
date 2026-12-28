// Casino sets for the Ricks look (Sluth "edge sorting" story, 2012): a bright high-roller mini-baccarat salon in two
// dressings and a casino surveillance room. Same kit as interiors.js: painted canvas textures with normal maps (kit.js
// paint), chunky bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps.
// 1 unit = 1 m, y up, floor y = 0. No real brand names anywhere (signs read HIGH LIMIT / PRIVATE ROOM / BACCARAT).
//
//   import * as CA from '../../prototypes/ricks-look/casino.js';
//   const G = CA.buildBaccaratPit(THREE, { variant: 'atlantic' | 'london' });  scene.add(G);
//   const S = CA.buildSurveillance(THREE, {});                                 scene.add(S);
//
// Both groups follow the interiors.js light contract (sets-test/index.html indoor()):
//   G.userData.light      tone.js preset: TN.set(G.userData.light); env.hemi / sun / fill / lamps / envI / fog; head tint .head
//   G.userData.sunDir     unit vector TOWARD the key light (a high, warm "ceiling key" in the salon, the monitor wall's cool
//                         glow in surveillance). Aim the DirectionalLight along it, shadow half >= 9 round (0, 2, 0).
//                         Do NOT use the per-shot TONE.sunDir cheat (the shells don't cast, the key passes through them).
//   G.userData.lamps      PointLights: intensity = light.env.lamps * l.userData.k
//   G.userData.skipTone   pass to TN.wrapScene({ skip }) (glass, glows, screens)
//   G.userData.update(t)  chandelier twinkle, slot screens, shuffler LEDs, CCTV wall (cheap; pure function of t)
//   G.userData.anchors / cams   plain arrays: anchors.* = [x, y, z] or { p: [x, y, z], ry }; cams.* = { p, l, fov }
//
// Baccarat pit (table centre at the origin, dealer on the straight edge at -z facing +z, seven players round the arc
// at +z facing the dealer; the salon's back wall at z = -5.5 has an arch onto the main floor; entrance and VIP rope at +z):
//   anchors: dealer { p, ry: 0 }, seats[7] { p, ry, seatY, label } (seat label 1 is on the dealer's left = +x, 7 on -x;
//            p is the root for sticky place(..., 'sit', ..., { seat: seatY })), shoe, shuffler, tablePos (felt centre),
//            cardSpots { player: [3 x [x, y, z]], banker: [...] } (third card lies sideways: ry = PI / 2),
//            standSpots [..] (extras: pit boss, host, guests, floor), entrance
//   cams: wide, establishing, sconce, table, overDealer, playerPair (seats 3 + 4 from the dealer side), cardsClose (the
//         PLAYER box from above), cardsBoth (both boxes), shuffler, shoe, arch
//   helpers on G.userData: makeCard(face, opts), shuffle(k), deal(card, from, to, k), drawEdgeCloseup (also exported),
//         props { table, shoe, shuffler, scoreboard, chips }
// Surveillance room (monitor wall at z = -3 facing +z, two operators at the console facing -z):
//   anchors: seats[2] { p, ry: PI, seatY }, standBehind { p, ry }
//   cams: wall, heroMonitor, operatorFace, wide, jog
//   userData.drawHero(ctx, t, mode) draws the hero CCTV frame ('tape' | 'paused' | 'zoom') into any 16:9 canvas;
//   userData.setHero(t, mode, o) draws it on the hero monitor's own texture. userData.jog(k) turns the jog wheel.

import * as K from './kit.js';
import { makeKit, mergeStatic, damaskTex, velvetTex, paintingTex, plasterTex } from './interiors.js';
import * as PR from './props.js';

const TAU = Math.PI * 2;
let THREE = null; let C = null;
function init(T3) { if (THREE !== T3 || !C) { THREE = T3; C = { tex: {}, mat: {} }; } PR.setInk(true); }
const cache = (k, f) => (C.tex[k] ??= f());
const sh = K.shade;
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const NS = () => new THREE.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
const A3 = (v) => [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)];
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctex = (c, { repeat = false } = {}) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const SERIF = (px, wt = 700) => `${wt} ${px}px Georgia, "DejaVu Serif", serif`;
const SANS = (px, wt = 800) => `${wt} ${px}px Poppins, "DejaVu Sans", Arial, sans-serif`;
const MONO = (px, wt = 700) => `${wt} ${px}px "DejaVu Sans Mono", "Courier New", monospace`;

// ---------------------------------------------------------------- lighting presets ---------------------------------
// tone.js format. The salon is lit by a high warm key (sunDir) plus chandeliers; shade stays a warm violet so nothing
// goes muddy (george: bright, no dim rooms). Surveillance is dim blue-teal but its faces still read (lit ~1.0).
export const LIGHT = {
  casino: { tone: { lit: [1.66, 1.46, 1.26], shade: [0.66, 0.5, 0.7], lift: [0.02, 0.01, 0.03], term: 0.22, lambert: 0.3, sideK: 0.9, spec: 0.45 },
    head: [1, 0.95, 0.9], env: { hemi: ['#ffe2cc', '#6a3a5a', 1.1], sun: ['#ffe8c8', 2.2], fill: 0.3, lamps: 1, envI: 0.35, fog: ['#4a2448', 22, 90] } },
  club: { tone: { lit: [1.6, 1.44, 1.2], shade: [0.6, 0.5, 0.52], lift: [0.02, 0.014, 0.01], term: 0.22, lambert: 0.3, sideK: 0.9, spec: 0.45 },
    head: [1, 0.95, 0.86], env: { hemi: ['#ffe6c8', '#4a3a2a', 1.1], sun: ['#ffe4bc', 2.1], fill: 0.3, lamps: 1, envI: 0.35, fog: ['#3a3020', 22, 90] } },
  surveillance: { tone: { lit: [1.0, 1.2, 1.4], shade: [0.34, 0.41, 0.58], lift: [0.0, 0.02, 0.04], term: 0.22, lambert: 0.3, sideK: 0.88, spec: 0.5 },
    head: [0.88, 0.95, 1.04], env: { hemi: ['#8ac4e4', '#283848', 0.9], sun: ['#b4e0ff', 1.5], fill: 0.2, lamps: 1, envI: 0.25, fog: ['#0e2a3c', 14, 60] } },
};

// ---------------------------------------------------------------- palettes -----------------------------------------
const PAL = {
  atlantic: { light: 'casino', wall: '#5e2c84', wallGold: '#f0c060', dado: '#46205e', trim: 'gold', carpet: { base: '#3c1456', a: '#d8283c', b: '#f0b84a', c: '#22b4a8', d: '#7a2ab0' },
    felt: '#17784a', feltInk: '#d4ba72', rail: '#6a1a34', apron: '#3a1828', chair: '#9a2cb0', chairFrame: 'gold', drape: '#b8222e', ceil: '#f4e2c4', back: '#5b2a86',
    sign: 'HIGH LIMIT', feltTitle: 'MINI BACCARAT' },
  london: { light: 'club', wall: '#1f5a3e', wallGold: '#d8b050', dado: '#6a3a22', trim: 'gold', carpet: { base: '#6a1626', a: '#efe0bc', b: '#d8a848', c: '#1f4a36', d: '#8a2a34' },
    felt: '#1f3f7a', feltInk: '#d4b872', rail: '#3a1c14', apron: '#4a2616', chair: '#8a1e2c', chairFrame: 'wood', drape: '#7a1a2a', ceil: '#f2e8d2', back: '#5b2a86',
    sign: 'PRIVATE ROOM', feltTitle: 'PUNTO BANCO' },
};

// ---------------------------------------------------------------- textures -----------------------------------------
// busy casino carpet: all-over medallions, scrolls, stars and confetti on a deep field (512 px = 1.4 m)
function carpetTex(P) { return cache('carpet' + P.base, () => K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = K.rng(77); x.fillStyle = P.base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 50, [sh(P.base, 0.85), sh(P.base, 1.15)], 0.06, 0.12, 20, 80);
  const med = (cx, cy, s) => { x.save(); x.translate(cx, cy); for (let k = 0; k < 8; k++) { x.rotate(TAU / 8); x.fillStyle = k % 2 ? P.a : P.d; x.beginPath(); x.ellipse(0, -42 * s, 14 * s, 34 * s, 0, 0, TAU); x.fill(); }
    x.fillStyle = P.b; x.beginPath(); x.arc(0, 0, 26 * s, 0, TAU); x.fill(); x.fillStyle = P.c; x.beginPath(); x.arc(0, 0, 15 * s, 0, TAU); x.fill(); x.fillStyle = P.b; x.beginPath(); x.arc(0, 0, 6 * s, 0, TAU); x.fill();
    x.strokeStyle = P.b; x.lineWidth = 4 * s; x.beginPath(); x.arc(0, 0, 82 * s, 0, TAU); x.stroke(); x.restore(); };
  for (const [cx, cy] of [[w / 4, h / 4], [w * 0.75, h * 0.75], [w * 1.25, h / 4], [-w / 4, h * 0.75], [w / 4, h * 1.25], [w * 0.75, -h / 4]]) med(cx, cy, 1.15);
  // gold scroll vines between the medallions
  x.strokeStyle = P.b; x.lineWidth = 6; for (let i = 0; i < 4; i++) { const cx = (i % 2 ? 0.75 : 0.25) * w, cy = (i < 2 ? 0.75 : 0.25) * h; x.beginPath(); x.moveTo(cx - 80, cy); x.bezierCurveTo(cx - 40, cy - 60, cx + 40, cy + 60, cx + 80, cy); x.stroke();
    for (const sd of [-1, 1]) { x.beginPath(); x.arc(cx + sd * 80, cy - 14, 14, 0, TAU * 0.75); x.stroke(); } }
  // stars and confetti
  for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, s = 5 + r() * 7; x.fillStyle = [P.a, P.b, P.c, '#f4f0e8'][i % 4]; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10, rr = k % 2 ? s * 0.45 : s; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); }
  for (let i = 0; i < 4000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? 160 : 96},0,0,.45)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.2 })); }
// painted gold (leaf / brass)
function goldTex() { return cache('gold', () => K.paint(THREE, 256, 256, (x, hx, w, h) => { const r = K.rng(71), b = '#e8b84a'; x.fillStyle = b; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(b, 0.82), sh(b, 1.15)], 0.08, 0.18, 6, 30); }, { strength: 1 })); }
// leather: soft blotches + stitch line
function leatherTex(base) { return cache('leather' + base, () => K.paint(THREE, 256, 256, (x, hx, w, h) => { const r = K.rng(9); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(base, 0.8), sh(base, 1.25)], 0.08, 0.16, 8, 40);
  for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? 150 : 110},0,0,.4)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1 })); }
// lacquered wood: deep colour with long soft grain streaks
function lacquerTex(base) { return cache('lacq' + base, () => K.paint(THREE, 256, 256, (x, hx, w, h) => { const r = K.rng(13); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { x.strokeStyle = rgba(r() < 0.5 ? sh(base, 0.8) : sh(base, 1.2), 0.25); x.lineWidth = 1 + r() * 4; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w / 3, y + (r() - 0.5) * 20, w * 0.66, y + (r() - 0.5) * 20, w, y); x.stroke(); } }, { strength: 0.6 })); }
// art-deco sunburst panel (atlantic wall art) / generic glowing sign plaque
function decoTex(seed) { return cache('deco' + seed, () => K.paint(THREE, 512, 768, (x, hx, w, h) => { const r = K.rng(seed); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1240'); g.addColorStop(1, '#6a2a8a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.78; for (let k = 0; k < 19; k++) { const a = Math.PI + k * Math.PI / 18; x.fillStyle = k % 2 ? '#f0c060' : '#c8365a'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a - 0.06) * h, cy + Math.sin(a - 0.06) * h); x.lineTo(cx + Math.cos(a + 0.06) * h, cy + Math.sin(a + 0.06) * h); x.fill(); }
  x.fillStyle = '#f6d47a'; x.beginPath(); x.arc(cx, cy, 90, Math.PI, TAU); x.fill(); x.fillStyle = '#2a1240'; x.fillRect(0, cy, w, h - cy);
  for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#22b4a8' : '#f0c060'; x.fillRect(0, cy + 14 + i * 30, w, 12); }
  x.strokeStyle = '#f0c060'; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20); x.lineWidth = 4; x.strokeRect(36, 36, w - 72, h - 72); void r; }, { normal: false })); }
// mirror: warm blurred reflection of a lit room (bright, never a hole)
function mirrorTex(kind) { return cache('mirror' + kind, () => { const c = canvas(256, 512), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 512);
  if (kind === 'london') { g.addColorStop(0, '#d8d0b0'); g.addColorStop(0.5, '#8a9a80'); g.addColorStop(1, '#4a5a40'); } else { g.addColorStop(0, '#f0d8e8'); g.addColorStop(0.5, '#a878b8'); g.addColorStop(1, '#5a3070'); }
  x.fillStyle = g; x.fillRect(0, 0, 256, 512); const r = K.rng(4); x.filter = 'blur(10px)';
  for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(255,${200 + r() * 50 | 0},150,${0.35 + r() * 0.4})`; x.beginPath(); x.arc(r() * 256, r() * 220, 8 + r() * 22, 0, TAU); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 3; i++) { x.save(); x.translate(40 + i * 70, 0); x.rotate(0.35); x.fillRect(0, -50, 22, 700); x.restore(); } x.filter = 'none'; return ctex(c); }); }
// halo for glows
function haloTex() { return cache('halo', () => { const c = canvas(128, 128), x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,236,190,1)'); g.addColorStop(0.25, 'rgba(255,200,130,.5)'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return ctex(c); }); }

// ---- the felt: mini-baccarat layout printed on a D-shaped cloth --------------------------------------------------
// Table frame (local): straight dealer edge at z = Z0, arc x = RX cos th, z = Z0 + RZ sin th (th 0..PI). Canvas covers
// x -RX..RX, z Z0..Z0 + RZ; text reads upright for the players (canvas up = -z).
const RX = 1.6, RZ = 1.18, Z0 = -0.56, TOP = 0.76, SEAT_TH = [24, 46, 68, 90, 112, 134, 156].map(d => d * Math.PI / 180);
const ell = (th, s) => [RX * s * Math.cos(th), Z0 + RZ * s * Math.sin(th)];
export const TABLE = { RX, RZ, Z0, TOP, SEAT_TH };
const CARD_W = 0.08, CARD_L = 0.112;   // cards ~1.27x real (63 x 88 mm) so they read next to the big heads
const SPOT = { player: [-0.3, -0.255], banker: [0.3, -0.255] }, THIRD = 0.105;
function feltTex(pal) { return cache('felt' + pal.felt + pal.feltTitle, () => K.paint(THREE, 2048, 768, (x, hx, w, h) => {
  const r = K.rng(31), base = pal.felt, ink = pal.feltInk, ppm = w / (2 * RX), F = (X, Z) => [(X + RX) * ppm, (Z - Z0) * ppm];
  x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 140, [sh(base, 0.9), sh(base, 1.1)], 0.05, 0.1, 30, 160);
  // a soft lit centre (felt under a pendant reads brighter in the middle)
  { const [cx, cy] = F(0, -0.1), g = x.createRadialGradient(cx, cy, 50, cx, cy, w * 0.55); g.addColorStop(0, 'rgba(255,255,220,.10)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  for (let i = 0; i < 30000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? 150 : 110},0,0,.5)`; hx.fillRect(r() * w, r() * h, 2, 2); }
  const line = (pts, lw) => { x.strokeStyle = ink; x.lineWidth = lw; x.beginPath(); pts.forEach(([X, Z], i) => { const [u, v] = F(X, Z); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.stroke(); };
  const arcPts = (s, n = 90) => Array.from({ length: n + 1 }, (_, i) => ell(i / n * Math.PI, s));
  line(arcPts(0.95), 7); line(arcPts(0.925), 3); line(arcPts(0.47), 5);
  // seat boxes: number disc, PLAYER, BANKER, TIE, along each seat's radial line, text facing that seat
  const box = (X, Z, rot, bw, bd, label, sub, fill) => { const [u, v] = F(X, Z); x.save(); x.translate(u, v); x.rotate(rot); x.lineWidth = 5; x.strokeStyle = ink;
    if (fill) { x.fillStyle = fill; x.beginPath(); x.roundRect(-bw * ppm / 2, -bd * ppm / 2, bw * ppm, bd * ppm, 16); x.fill(); }
    x.beginPath(); x.roundRect(-bw * ppm / 2, -bd * ppm / 2, bw * ppm, bd * ppm, 16); x.stroke(); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = SERIF(sub ? 34 : 40); x.fillText(label, 0, sub ? -10 : 2); if (sub) { x.font = SERIF(20, 600); x.fillText(sub, 0, 24); } x.restore(); };
  SEAT_TH.forEach((th, i) => { const rot = th - Math.PI / 2, tw = 0.28;
    { const [X, Z] = ell(th, 0.86), [u, v] = F(X, Z); x.save(); x.translate(u, v); x.rotate(rot); x.strokeStyle = ink; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 0.045 * ppm, 0, TAU); x.stroke();
      x.fillStyle = ink; x.font = SERIF(44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 0, 3); x.restore(); }
    { const [X, Z] = ell(th, 0.755); box(X, Z, rot, tw, 0.085, 'PLAYER', null, 'rgba(40,90,200,.22)'); }
    { const [X, Z] = ell(th, 0.65); box(X, Z, rot, tw, 0.085, 'BANKER', null, 'rgba(210,40,50,.22)'); }
    { const [X, Z] = ell(th, 0.555); box(X, Z, rot, 0.17, 0.07, 'TIE', '8 TO 1', null); } });
  // dealing area: the two card boxes with card outlines (2 upright + 1 sideways)
  for (const [k, lab, col] of [['player', 'PLAYER', 'rgba(40,90,220,.28)'], ['banker', 'BANKER', 'rgba(220,40,50,.28)']]) { const [sx, sz] = SPOT[k], [u, v] = F(sx, sz + 0.025);
    x.fillStyle = col; x.strokeStyle = ink; x.lineWidth = 6; x.beginPath(); x.roundRect(u - 0.15 * ppm, v - 0.165 * ppm, 0.3 * ppm, 0.33 * ppm, 22); x.fill(); x.stroke();
    x.fillStyle = ink; x.font = SERIF(36); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lab, u, v - 0.137 * ppm);
    x.globalAlpha = 0.4; x.lineWidth = 2.5; const gw = CARD_W * 1.2 * ppm, gl = CARD_L * 1.14 * ppm; for (const dx of [-0.05, 0.05]) { const [a, b] = F(sx + dx, sz); x.beginPath(); x.roundRect(a - gw / 2, b - gl / 2, gw, gl, 8); x.stroke(); }
    { const [a, b] = F(sx, sz + THIRD); x.beginPath(); x.roundRect(a - gl / 2, b - gw / 2, gl, gw, 8); x.stroke(); } x.globalAlpha = 1; }
  // emblem and title between the card boxes, rule line along the dealer edge
  { const [u, v] = F(0, -0.18); x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = 5; x.beginPath(); x.moveTo(u, v - 60); x.lineTo(u + 44, v); x.lineTo(u, v + 60); x.lineTo(u - 44, v); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(u, v - 34); x.lineTo(u + 24, v); x.lineTo(u, v + 34); x.lineTo(u - 24, v); x.closePath(); x.fill(); }
  { const [u, v] = F(0, -0.032); x.fillStyle = ink; x.font = SERIF(32); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(pal.feltTitle, u, v); x.font = SERIF(16, 600); x.fillText('BANKER PAYS 19 TO 20', u, v + 26); }
  line([[-RX, Z0 + 0.012], [RX, Z0 + 0.012]], 6); }, { strength: 0.7, blur: 1.5 })); }
// chips: one band texture per colour (side), one face texture (top)
const CHIPS = [['#d8283a', '#ffffff', '5'], ['#1f9a4a', '#ffffff', '25'], ['#22222e', '#f0c060', '100'], ['#7a2ab8', '#ffe88a', '500'], ['#f0c020', '#2a1a40', '1K'], ['#2a6ad8', '#ffffff', '5K']];
function chipSideTex(i) { return cache('chipS' + i, () => { const [b, s] = CHIPS[i], c = canvas(256, 32), x = c.getContext('2d'); x.fillStyle = b; x.fillRect(0, 0, 256, 32);
  x.fillStyle = s; for (let k = 0; k < 6; k++) x.fillRect(k * 256 / 6 + 8, 5, 22, 22); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, 256, 3); x.fillRect(0, 29, 256, 3); return ctex(c, { repeat: true }); }); }
function chipTopTex(i) { return cache('chipT' + i, () => { const [b, s, v] = CHIPS[i], c = canvas(128, 128), x = c.getContext('2d'); x.fillStyle = b; x.fillRect(0, 0, 128, 128);
  x.fillStyle = s; for (let k = 0; k < 6; k++) { x.save(); x.translate(64, 64); x.rotate(k * TAU / 6); x.fillRect(-9, -64, 18, 18); x.restore(); }
  x.fillStyle = '#f6f0e4'; x.beginPath(); x.arc(64, 64, 34, 0, TAU); x.fill(); x.strokeStyle = s; x.lineWidth = 4; x.beginPath(); x.arc(64, 64, 40, 0, TAU); x.stroke();
  x.fillStyle = b === '#f6f0e4' ? '#222' : sh(b, 0.8); x.font = SANS(v.length > 2 ? 26 : 32); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, 64, 66); return ctex(c); }); }
function plaqueTex(i) { return cache('plaque' + i, () => { const c = canvas(256, 160), x = c.getContext('2d'), col = ['#f0c020', '#e8e4f0', '#d8283a'][i % 3]; x.fillStyle = col; x.fillRect(0, 0, 256, 160);
  x.strokeStyle = '#2a1a40'; x.lineWidth = 6; x.strokeRect(12, 12, 232, 136); x.fillStyle = '#2a1a40'; x.font = SANS(44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['25,000', '50,000', '100,000'][i % 3], 128, 84); return ctex(c); }); }

// ---- playing cards ------------------------------------------------------------------------------------------------
// The BACK is a purple field of separate diamonds that is deliberately NOT symmetric across the long edges (the real
// 2012 flaw): the LEFT long edge has a thin white border and the diamond column is cut through its centres (half
// diamonds touching the border); the RIGHT long edge has a fuller border and a plain purple strip before the first
// whole diamond. Turn a card 180 degrees and the edge you see changes. Card coords: w across, h along the long side.
export function drawCardBack(x, w, h, { color = '#5b2a86', rotated = false } = {}) {
  x.save(); if (rotated) { x.translate(w, h); x.rotate(Math.PI); }
  const s = w / 512, mL = 10 * s, mR = 34 * s, mT = 22 * s, n = 6, p = (w - mL - mR) / (n + 0.85), q = p * 1.34, hd = 0.36;
  x.fillStyle = '#f2ede4'; x.fillRect(0, 0, w, h);
  x.fillStyle = color; x.fillRect(mL, mT, w - mL - mR, h - 2 * mT);
  x.save(); x.beginPath(); x.rect(mL, mT, w - mL - mR, h - 2 * mT); x.clip();
  const lt = sh(color.startsWith('#') ? color : '#5b2a86', 1.45), ln = '#efe2fa';
  for (let j = -1; j * q < h + q; j++) for (let i = 0; i <= n; i++) { const cx = mL + i * p, cy = mT + j * q + (i % 2 ? q / 2 : 0);
    x.fillStyle = lt; x.beginPath(); x.moveTo(cx, cy - q * hd); x.lineTo(cx + p * hd, cy); x.lineTo(cx, cy + q * hd); x.lineTo(cx - p * hd, cy); x.closePath(); x.fill(); x.strokeStyle = ln; x.lineWidth = 3 * s; x.stroke();
    x.fillStyle = ln; x.beginPath(); x.arc(cx, cy, 4.5 * s, 0, TAU); x.fill(); }
  x.restore();
  x.strokeStyle = sh('#5b2a86', 0.8); x.lineWidth = 2 * s; x.strokeRect(mL, mT, w - mL - mR, h - 2 * mT);
  x.restore();
}
export function drawCardFace(x, w, h, rank = 'A', suit = 'S') {
  const red = suit === 'H' || suit === 'D', col = red ? '#d0202e' : '#1a1622', sym = { S: '\u2660', H: '\u2665', D: '\u2666', C: '\u2663' }[suit] || '\u2660', s = w / 512;
  x.fillStyle = '#fbf8f2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8c0b4'; x.lineWidth = 6 * s; x.strokeRect(14 * s, 14 * s, w - 28 * s, h - 28 * s);
  x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
  const corner = () => { x.font = SANS(110 * s, 900); x.fillText(rank, 72 * s, 96 * s); x.font = SANS(90 * s, 900); x.fillText(sym, 72 * s, 196 * s); };
  corner(); x.save(); x.translate(w, h); x.rotate(Math.PI); corner(); x.restore();
  x.font = SANS(330 * s, 900); x.fillText(sym, w / 2, h / 2 + 10 * s);
}
const cardBackTex = (color) => cache('cback' + color, () => { const c = canvas(512, 717); drawCardBack(c.getContext('2d'), 512, 717, { color }); return ctex(c); });
const cardFaceTex = (rank, suit) => cache('cface' + rank + suit, () => { const c = canvas(512, 717); drawCardFace(c.getContext('2d'), 512, 717, rank, suit); return ctex(c); });

// "magnifier" overlay: a huge zoom of the card's LEFT long edge lying on the felt (felt on the left, card on the right),
// red circle round the edge band. rotated = the card was turned (the fuller edge shows instead of the half diamonds).
// highlight: 0..1 draws the circle in (1 = full ring), false / 0 = none.
export function drawEdgeCloseup(x, w, h, rotated = false, highlight = 1, { felt = '#17784a', color = '#5b2a86', label = false } = {}) {
  x.save(); x.fillStyle = felt; x.fillRect(0, 0, w, h); const r = K.rng(5);
  for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.06)`; x.fillRect(r() * w, r() * h, 3, 3); }
  // the visible slice: card x 0..0.42 of its width, zoomed so the slice spans 64 % of the overlay width
  const ex = w * 0.36, z = (w * 0.64) / 0.42, cw = 512, ch = 717, k = z / cw; x.save(); x.beginPath(); x.rect(ex, 0, w - ex, h); x.clip();
  x.translate(ex, h * 0.5 - ch * k * 0.5); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 30 / k; drawCardBack(x, cw, ch, { color, rotated }); x.restore();
  x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(ex - 14, 0, 14, h);
  if (highlight) { const k2 = Math.max(0, Math.min(1, +highlight)), cx = ex + w * 0.07, cy = h * 0.5, rr = Math.min(w, h) * 0.26; x.lineCap = 'round';
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = Math.max(10, w * 0.03); x.beginPath(); x.arc(cx + 4, cy + 4, rr, -Math.PI / 2, -Math.PI / 2 + TAU * k2); x.stroke();
    x.strokeStyle = '#ff2a2a'; x.lineWidth = Math.max(8, w * 0.025); x.beginPath(); x.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * k2); x.stroke(); }
  if (label) { x.fillStyle = 'rgba(10,8,14,.7)'; x.fillRect(0, h - h * 0.11, w, h * 0.11); x.fillStyle = rotated ? '#ffd84a' : '#ffffff'; x.font = SANS(Math.round(h * 0.06), 900); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(rotated ? 'TURNED' : 'NORMAL', w / 2, h - h * 0.055); }
  x.restore();
}

// ---------------------------------------------------------------- materials ----------------------------------------
function mats(vk) { const key = 'M' + vk; if (C.mat[key]) return C.mat[key]; const pal = PAL[vk];
  const S = (o) => new THREE.MeshStandardMaterial({ roughness: 0.75, ...o }), T = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS(), ...o });
  const B = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
  const M = { pal,
    gold: T(goldTex(), { roughness: 0.32, metalness: 0.35 }), brass: S({ color: '#e0b050', roughness: 0.28, metalness: 0.55 }),
    wall: T(damaskTex(THREE, { base: pal.wall, gold: pal.wallGold, seed: vk === 'london' ? 6 : 5 }), { roughness: 0.85 }),
    dado: T(lacquerTex(pal.dado), { roughness: 0.4 }), carpet: T(carpetTex(pal.carpet), { roughness: 0.95 }), ceil: T(plasterTex(THREE, pal.ceil, 6), { roughness: 0.9 }),
    cream: S({ color: vk === 'london' ? '#efe4c8' : '#f4e6cc', roughness: 0.6 }), drape: T(velvetTex(THREE, pal.drape), { roughness: 0.9 }),
    felt: T(feltTex(pal), { roughness: 1 }), rail: T(leatherTex(pal.rail), { roughness: 0.5 }), apron: T(lacquerTex(pal.apron), { roughness: 0.35 }),
    chair: T(velvetTex(THREE, pal.chair), { roughness: 0.85 }), chairBack: T(leatherTex(pal.chair), { roughness: 0.6 }), wood: T(lacquerTex('#5a2e1a'), { roughness: 0.4 }),
    black: S({ color: '#2a2630', roughness: 0.4 }), dark: S({ color: '#3a3644', roughness: 0.45, metalness: 0.2 }), steel: S({ color: '#a8acb8', roughness: 0.3, metalness: 0.6 }),
    white: S({ color: '#f4f0e8', roughness: 0.5 }), cardEdge: S({ color: '#f2eee6', roughness: 0.6 }), ropeV: T(velvetTex(THREE, '#c01e2e'), { roughness: 0.8 }),
    crystal: S({ color: '#fdf6ec', roughness: 0.12, metalness: 0.1, emissive: '#ffe8c0', emissiveIntensity: 0.35 }),
    bulb: B('#fff0c8', 1.6), shade: B('#ffd896', 1.25), cove: B(vk === 'london' ? '#ffd8a0' : '#ff9ad8', 1.3), coveB: B('#7ae8ff', 1.2),
    mirror: S({ map: mirrorTex(vk), emissive: '#ffffff', emissiveMap: mirrorTex(vk), emissiveIntensity: 0.45, roughness: 0.15 }),
    halo: new THREE.SpriteMaterial({ map: haloTex(), color: '#ffcf8a', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }),
    slotCab: S({ color: '#3a2a5a', roughness: 0.35, metalness: 0.3 }), chrome: S({ color: '#d8dce8', roughness: 0.2, metalness: 0.8 }),
    felt2: T(K.paint(THREE, 64, 64, (x, hx, w, h) => { x.fillStyle = '#1f8a52'; x.fillRect(0, 0, w, h); }, { normal: false }), { roughness: 1 }),
    marble: S({ color: '#f2ece2', roughness: 0.3 }), fire: B('#ffa040', 1.6),
  };
  M.chipS = CHIPS.map((_, i) => S({ map: chipSideTex(i), roughness: 0.45 })); M.chipT = CHIPS.map((_, i) => S({ map: chipTopTex(i), roughness: 0.45 }));
  M.plaque = [0, 1, 2].map(i => S({ map: plaqueTex(i), roughness: 0.3 }));
  C.mat[key] = M; return M; }

// ---------------------------------------------------------------- shared pieces ------------------------------------
const glowOut = () => { const o = []; o.lamps = []; return o; };
function halo(k, p, x, y, z, M, out, s = 0.5) { const sp = new THREE.Sprite(M.halo); sp.position.set(x, y, z); sp.scale.setScalar(s); sp.userData.noDepth = true; sp.userData.inkClass = 'hidden'; sp.userData.keep = true; p.add(sp); out.push(sp); return sp; }
// gathered velvet drape hung at (x, z) from height top, width w (local to group p, faces +z)
function drape(k, p, x, z, top, w, mat, sd = 1, gatherAt = 0.38) { const geo = new THREE.PlaneGeometry(w, top, 16, 14), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) / w + 0.5, v = P.getY(i) / top + 0.5, g = 1 - 0.55 * Math.exp(-Math.pow((v - gatherAt) / 0.12, 2)); P.setX(i, (u - 0.5) * w * g + (1 - g) * -sd * w * 0.25); P.setZ(i, Math.sin(u * TAU * 3) * 0.07 + 0.1); }
  geo.computeVertexNormals(); geo.translate(0, top / 2, 0); return k.mesh(geo, mat, x, 0, z, { p, ink: 'none', cls: 'silhouette', cast: false }); }
// wall sconce (two frosted tulip shades on S arms), local to a wall group facing +z
function sconce(k, p, x, y, M, out, { z = 0 } = {}) { const g = k.group(x, y, z, 0, p); const s = new THREE.Shape(); s.moveTo(0, 0.28); s.quadraticCurveTo(0.15, 0.2, 0.11, -0.05); s.quadraticCurveTo(0.07, -0.24, 0, -0.28); s.quadraticCurveTo(-0.07, -0.24, -0.11, -0.05); s.quadraticCurveTo(-0.15, 0.2, 0, 0.28);
  k.ext(s, 0.03, M.gold, 0, 0, 0.02, { p: g, bevel: 0.008 }); k.sph(0.035, M.gold, 0, -0.06, 0.05, { p: g, seg: 10 });
  for (const sd of [-1, 1]) { k.tube([[0, -0.1, 0.04], [sd * 0.1, -0.14, 0.12], [sd * 0.2, -0.04, 0.2]], 0.014, M.gold, { p: g, segs: 10, radial: 6 }); k.cyl(0.04, 0.025, 0.03, M.gold, sd * 0.2, -0.03, 0.2, { p: g, seg: 10 });
    const sh0 = k.lathe([[0.02, 0], [0.06, 0.03], [0.085, 0.12], [0.08, 0.17], [0, 0.17]], M.shade, sd * 0.2, -0.015, 0.2, { p: g, seg: 14, ink: 'none', cast: false }); sh0.userData.inkClass = 'silhouette';
    halo(k, g, sd * 0.2, 0.08, 0.24, M, out, 0.55); }
  return g; }
// crystal chandelier: gold rod, 2-3 tiers of rings with warm bulbs, strands of crystal drops, a crystal ball under it
function chandelier(k, p, x, y, z, M, out, { r = 0.9, tiers = 3, light = true, kI = 6, drop = 1.2, arms = 0 } = {}) {
  const g = k.group(x, y, z, 0, p); g.userData.keep = false;
  k.cyl(0.025, 0.025, drop, M.gold, 0, drop / 2, 0, { p: g, seg: 8, cast: false }); k.cyl(0.22, 0.12, 0.1, M.gold, 0, drop, 0, { p: g, seg: 20, cast: false });
  k.lathe([[0, -0.55], [0.1, -0.5], [0.13, -0.32], [0.07, -0.1], [0.12, 0.05], [0.05, 0.18], [0, 0.2]], M.gold, 0, 0, 0, { p: g, cast: false });
  for (let t = 0; t < tiers; t++) { const R = r * (1 - t * 0.3), yy = -0.15 + t * 0.32, n = Math.round(10 + R * 14);
    k.mesh(new THREE.TorusGeometry(R, 0.022, 8, 48).rotateX(Math.PI / 2), M.gold, 0, yy, 0, { p: g, ink: 'none', cast: false });
    for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.2, cx = Math.cos(a) * R, cz = Math.sin(a) * R;
      if (i % 2 === 0) { k.sph(0.028, M.bulb, cx, yy + 0.05, cz, { p: g, seg: 8, seg2: 6, cast: false }); if (i % 4 === 0) halo(k, g, cx, yy + 0.06, cz, M, out, 0.24); }
      const L = 3 + (i % 3 === 0 ? 2 : 0); for (let j = 0; j < L; j++) k.mesh(new THREE.OctahedronGeometry(0.024 - j * 0.002), M.crystal, cx, yy - 0.05 - j * 0.06, cz, { p: g, ink: 'none', s: [1, 1.7, 1], cast: false }); }
    // swag garlands between rings
    if (t < tiers - 1) for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU, a1 = a0 + TAU / 8, Rn = r * (1 - (t + 1) * 0.3); const pts = []; for (let s = 0; s <= 6; s++) { const a = a0 + (a1 - a0) * s / 6, rr = R + (Rn - R) * 0.15; pts.push([Math.cos(a) * rr, yy - 0.08 - Math.sin(s / 6 * Math.PI) * 0.1, Math.sin(a) * rr]); }
      pts.forEach(([a, b, c2], s) => { if (s % 2 === 1) k.mesh(new THREE.OctahedronGeometry(0.016), M.crystal, a, b, c2, { p: g, ink: 'none', cast: false }); }); } }
  if (arms) for (let i = 0; i < arms; i++) { const a = i / arms * TAU, cx = Math.cos(a), cz = Math.sin(a);
    k.tube([[cx * 0.1, -0.3, cz * 0.1], [cx * r * 0.6, -0.42, cz * r * 0.6], [cx * r * 1.05, -0.3, cz * r * 1.05], [cx * r * 1.1, -0.12, cz * r * 1.1]], 0.02, M.gold, { p: g, segs: 16, radial: 6, cast: false });
    k.cyl(0.05, 0.03, 0.05, M.gold, cx * r * 1.1, -0.1, cz * r * 1.1, { p: g, seg: 10, cast: false }); k.lathe([[0.02, 0], [0.055, 0.03], [0.07, 0.1], [0.065, 0.14], [0, 0.14]], M.shade, cx * r * 1.1, -0.08, cz * r * 1.1, { p: g, seg: 12, ink: 'none', cast: false });
    halo(k, g, cx * r * 1.1, 0.0, cz * r * 1.1, M, out, 0.4); }
  k.sph(0.09, M.crystal, 0, -0.62, 0, { p: g, seg: 16, seg2: 12, cast: false }); k.mesh(new THREE.OctahedronGeometry(0.035), M.crystal, 0, -0.74, 0, { p: g, ink: 'none', s: [1, 1.6, 1], cast: false });
  halo(k, g, 0, -0.05, 0, M, out, r * 1.3);
  if (light) { const L = new THREE.PointLight('#ffd09a', 6, 12, 1.4); L.position.set(0, -0.3, 0); L.userData.k = kI; g.add(L); out.lamps.push(L); }
  return g; }
// rope-and-post barrier: brass posts at pts [[x, z]...], velvet ropes between consecutive posts (skip gaps listed)
function ropeLine(k, p, pts, M, gaps = []) { pts.forEach(([x, z]) => { k.lathe([[0, 0], [0.17, 0], [0.17, 0.03], [0.07, 0.06], [0.03, 0.1], [0.028, 0.88], [0.045, 0.9], [0.05, 0.94], [0, 0.94]], M.brass, x, 0, z, { p, seg: 18 }); k.sph(0.06, M.brass, x, 0.99, z, { p, seg: 14 }); });
  for (let i = 0; i < pts.length - 1; i++) { if (gaps.includes(i)) continue; const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], q = []; for (let s = 0; s <= 8; s++) { const u = s / 8; q.push([x0 + (x1 - x0) * u, 0.86 - Math.sin(u * Math.PI) * 0.22, z0 + (z1 - z0) * u]); }
    k.tube(q, 0.024, M.ropeV, { p, segs: 20, radial: 8, cls: 'silhouette' }); } }
// casino chair facing +z (toward the table): tall rounded padded back, gold or wood frame, seat top at ~0.52
function casinoChair(k, p, x, z, ry, M) { const g = k.group(x, 0, z, ry, p), fr = M.pal.chairFrame === 'gold' ? M.gold : M.wood;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.lathe([[0, 0], [0.025, 0], [0.018, 0.1], [0.026, 0.38], [0.03, 0.42], [0, 0.42]], fr, sx * 0.22, 0, sz * 0.2, { p: g, seg: 10 });
  k.box(0.56, 0.06, 0.52, fr, 0, 0.44, 0, { p: g, r: 0.02 }); k.box(0.54, 0.1, 0.5, M.chair, 0, 0.5, 0.01, { p: g, r: 0.045 });
  const bs = new THREE.Shape(); bs.moveTo(-0.26, 0); bs.lineTo(0.26, 0); bs.lineTo(0.27, 0.4); bs.quadraticCurveTo(0.26, 0.6, 0, 0.62); bs.quadraticCurveTo(-0.26, 0.6, -0.27, 0.4); bs.closePath();
  k.ext(bs, 0.1, M.chairBack, 0, 0.52, -0.24, { p: g, bevel: 0.035, rot: [-0.12, 0, 0] });
  const tr = new THREE.Shape(); tr.moveTo(-0.29, 0); tr.lineTo(-0.29, 0.4); tr.quadraticCurveTo(-0.28, 0.64, 0, 0.66); tr.quadraticCurveTo(0.28, 0.64, 0.29, 0.4); tr.lineTo(0.29, 0); tr.lineTo(0.25, 0); tr.lineTo(0.25, 0.4); tr.quadraticCurveTo(0.24, 0.6, 0, 0.61); tr.quadraticCurveTo(-0.24, 0.6, -0.25, 0.4); tr.lineTo(-0.25, 0); tr.closePath();
  k.ext(tr, 0.12, fr, 0, 0.5, -0.255, { p: g, bevel: 0.01, rot: [-0.12, 0, 0] });
  k.mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 24).rotateX(Math.PI / 2), fr, 0, 0.16, 0, { p: g, ink: 'none' });
  return g; }
// a stack of n chips of colour ci (origin at its base), merged later. lie = on its side in the tray
function chipStack(k, p, x, y, z, n, ci, M, { lie = false, r = 0.026, t = 0.0062, ry = 0 } = {}) { const H = n * t, side = new THREE.CylinderGeometry(r, r, H, 22, 1, true), uv = side.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * n);
  const g = k.group(x, y, z, ry, p); const sm = k.mesh(side, M.chipS[ci], 0, H / 2, 0, { p: g, ink: 'none' });
  const top = k.mesh(new THREE.CircleGeometry(r, 22).rotateX(-Math.PI / 2), M.chipT[ci], 0, H + 0.0002, 0, { p: g, ink: 'none', cast: false });
  if (lie) { g.rotation.set(0, ry, Math.PI / 2); g.position.y = y + r; } void sm; void top; return g; }
function plaque(k, p, x, y, z, ry, i, M, n = 1) { for (let j = 0; j < n; j++) { const m = k.box(0.1, 0.008, 0.064, M.plaque[i], x + (j % 2) * 0.004, y + 0.004 + j * 0.0085, z, { p, r: 0.003, ink: 'none' }); m.rotation.y = ry + j * 0.06;
  const uv = m.geometry.attributes.uv; void uv; } }

// ---- cards ---------------------------------------------------------------------------------------------------------
// makeCard(face, opts): face 'AS' / 'KH' / { rank, suit } or null (blank face). Lies flat, centred at its origin, long
// side along local z, BACK facing +y (face down). opts { color (back), scale, rotated, faceUp }
// card.userData.setRotated(bool)  turns the back print 180 degrees (the edge nearest each long side swaps)
// card.userData.setFace(rank, suit) draws the face; card.userData.setFaceUp(k) flips it over its long axis (0..1)
export function makeCard(T3, face = null, opts = {}) { init(T3); const s = opts.scale ?? 1, w = CARD_W * s, l = CARD_L * s, rr = 0.006 * s, th = 0.0007 * s;
  const shape = new THREE.Shape(); shape.moveTo(-w / 2 + rr, -l / 2); shape.lineTo(w / 2 - rr, -l / 2); shape.quadraticCurveTo(w / 2, -l / 2, w / 2, -l / 2 + rr); shape.lineTo(w / 2, l / 2 - rr); shape.quadraticCurveTo(w / 2, l / 2, w / 2 - rr, l / 2);
  shape.lineTo(-w / 2 + rr, l / 2); shape.quadraticCurveTo(-w / 2, l / 2, -w / 2, l / 2 - rr); shape.lineTo(-w / 2, -l / 2 + rr); shape.quadraticCurveTo(-w / 2, -l / 2, -w / 2 + rr, -l / 2);
  const plane = (flip) => { const g = new THREE.ShapeGeometry(shape, 4), uv = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (P.getX(i) + w / 2) / w, (P.getY(i) + l / 2) / l);
    g.rotateX(-Math.PI / 2); if (flip) g.rotateZ(Math.PI); return g; };
  const root = new THREE.Group(); root.name = 'card';
  const edge = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: th, bevelEnabled: false, curveSegments: 4 }).rotateX(-Math.PI / 2), (C.cardEdge ??= new THREE.MeshStandardMaterial({ color: '#dcd8d0', roughness: 0.6 })));
  edge.position.y = -th / 2; edge.castShadow = true; edge.receiveShadow = true; root.add(edge);
  const backM = new THREE.MeshStandardMaterial({ map: cardBackTex(opts.color || '#5b2a86'), color: '#e2e0e4', roughness: 0.45 }), faceM = new THREE.MeshStandardMaterial({ map: null, color: '#e4e0d8', roughness: 0.45 });
  const back = new THREE.Mesh(plane(false), backM); back.position.y = th / 2 + 0.00025 * s; back.userData.inkClass = 'silhouette'; root.add(back);
  const fc = new THREE.Mesh(plane(true), faceM); fc.position.y = -th / 2 - 0.00025 * s; fc.userData.inkClass = 'silhouette'; root.add(fc);
  const U = root.userData; U.back = back; U.face = fc; U.w = w; U.l = l; U.rotated = false;
  U.setRotated = (b) => { U.rotated = !!b; back.rotation.y = b ? Math.PI : 0; return root; };
  U.setFace = (rank, suit) => { if (!rank) { faceM.map = null; } else { faceM.map = cardFaceTex(rank, suit); faceM.color.set('#e4e0d8'); } faceM.needsUpdate = true; return root; };
  U.setFaceUp = (k) => { root.rotation.z = Math.max(0, Math.min(1, k)) * Math.PI; return root; };
  if (face) { const f = typeof face === 'string' ? { rank: face.slice(0, -1), suit: face.slice(-1) } : face; U.setFace(f.rank, f.suit); }
  if (opts.rotated) U.setRotated(true); if (opts.faceUp) U.setFaceUp(opts.faceUp);
  return root; }

// ---- shoe and shuffler -------------------------------------------------------------------------------------------
// card shoe (on the felt at -x = the dealer's RIGHT hand): smoky-red acrylic wedge with a gold face plate; the top card shows through the mouth.
// Origin at its base centre, mouth toward +z.
function stackTex() { return cache('stack', () => { const c = canvas(64, 256), x = c.getContext('2d'); x.fillStyle = '#f6f2ea'; x.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 4) { x.fillStyle = y % 16 ? 'rgba(120,110,130,.35)' : 'rgba(91,42,134,.6)'; x.fillRect(0, y, 64, 1); } const t = ctex(c, { repeat: true }); t.repeat.set(1, 3); return t; }); }
function cardShoe(k, p, x, y, z, ry, M) { const g = k.group(x, y, z, ry, p); g.name = 'shoe';
  const acr = (C.acr ??= new THREE.MeshStandardMaterial({ color: '#a8203a', roughness: 0.25, metalness: 0.1 })), stk = (C.stk ??= new THREE.MeshStandardMaterial({ map: stackTex(), roughness: 0.7 }));
  const prof = (hb, hf, L = 0.2) => { const s2 = new THREE.Shape(); s2.moveTo(L, 0); s2.lineTo(-L, 0); s2.lineTo(-L, hf); s2.lineTo(L, hb); s2.closePath(); return s2; };   // u = -z (rot y PI/2)
  for (const sd of [-1, 1]) k.ext(prof(0.15, 0.075), 0.018, acr, sd * 0.086, 0, 0, { p: g, bevel: 0.004, rot: [0, Math.PI / 2, 0] });
  k.box(0.19, 0.014, 0.42, M.black, 0, 0.007, 0, { p: g, r: 0.004 }); k.box(0.17, 0.15, 0.018, acr, 0, 0.075, -0.2, { p: g, r: 0.004 });
  k.ext(prof(0.12, 0.05, 0.19), 0.15, stk, 0, 0.012, 0, { p: g, bevel: 0, rot: [0, Math.PI / 2, 0], ink: 'none' });   // the 8 decks: white card edges, purple every few
  k.box(0.15, 0.05, 0.06, M.black, 0, 0.14, -0.15, { p: g, r: 0.012, rot: [0.2, 0, 0] });   // the weighted pusher
  const fb = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.06), new THREE.MeshStandardMaterial({ map: cardBackTex('#5b2a86'), roughness: 0.5 })); fb.position.set(0, 0.044, 0.192); g.add(fb);   // the next card, seen through the mouth
  const pl = new THREE.Shape(); pl.moveTo(-0.1, 0); pl.lineTo(-0.05, 0); pl.absarc(0, 0, 0.05, Math.PI, 0, true); pl.lineTo(0.1, 0); pl.lineTo(0.1, 0.085); pl.lineTo(-0.1, 0.085); pl.closePath();
  k.ext(pl, 0.012, M.gold, 0, 0.012, 0.205, { p: g, bevel: 0.003 });
  return g; }
// automatic shuffler on its own stand at +x (the dealer's LEFT, beside seat 1): dark grey body, loading well on top, card elevator in front,
// a tilted LCD and two LEDs. shuffle(k): 0 idle (READY), 0 < k < 1 shuffling (progress, amber blink), 1 done (READY, green).
function shuffler(k, p, x, z, ry, M, out) { const g = k.group(x, 0, z, ry, p); g.name = 'shuffler';
  // stand: a pedestal matching the table
  k.cyl(0.2, 0.24, 0.7, M.apron, 0, 0.35, 0, { p: g, seg: 20 }); k.cyl(0.26, 0.26, 0.04, M.gold, 0, 0.72, 0, { p: g, seg: 24 }); k.cyl(0.28, 0.28, 0.04, M.gold, 0, 0.02, 0, { p: g, seg: 24 });
  const top = 0.74, B = k.group(0, top, 0, 0, g); B.name = 'body';
  k.box(0.32, 0.26, 0.36, (C.silver ??= new THREE.MeshStandardMaterial({ color: '#b4bac8', roughness: 0.3, metalness: 0.45 })), 0, 0.13, 0, { p: B, r: 0.03 }); k.box(0.34, 0.03, 0.38, M.black, 0, 0.015, 0, { p: B, r: 0.01 });
  k.box(0.325, 0.035, 0.365, M.black, 0, 0.235, 0, { p: B, r: 0.01 }); k.box(0.33, 0.02, 0.37, (C.stripe ??= new THREE.MeshStandardMaterial({ color: '#2a8ad8', roughness: 0.4 })), 0, 0.09, 0, { p: B, r: 0.006 });
  for (let i = 0; i < 5; i++) k.box(0.01, 0.07, 0.2, M.black, 0.163, 0.15, -0.1 + i * 0.0, { p: B, r: 0.003, s: [1, 1, 1] }).position.z = -0.12 + i * 0.05;
  k.box(0.22, 0.03, 0.2, M.black, 0, 0.262, -0.05, { p: B, r: 0.01 });   // loading well rim
  const well = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.15).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0e0c12' })); well.position.set(0, 0.279, -0.05); B.add(well);
  const lstack = k.box(0.13, 0.06, 0.1, M.cardEdge, 0, 0.25, -0.05, { p: B, r: 0.002, keep: true }); lstack.name = 'loadStack';
  const lback = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: cardBackTex('#5b2a86'), roughness: 0.5 })); lback.position.set(0, 0.281, -0.05); lback.userData.keep = true; B.add(lback);
  // front elevator (toward +z): a slot and the shuffled stack rising out of it
  k.box(0.18, 0.1, 0.04, M.black, -0.04, 0.08, 0.18, { p: B, r: 0.01 }); k.box(0.15, 0.015, 0.12, M.black, -0.04, 0.0, 0.25, { p: B, r: 0.004 });
  const outStack = k.box(0.13, 0.05, 0.095, M.cardEdge, -0.04, 0.035, 0.25, { p: B, r: 0.002, keep: true }); outStack.name = 'outStack';
  const oback = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.095).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: cardBackTex('#5b2a86'), roughness: 0.5 })); oback.position.set(-0.04, 0.061, 0.25); oback.userData.keep = true; B.add(oback);
  // tilted display panel on the top front edge
  const dp = k.group(0.06, 0.215, 0.195, 0, B); dp.rotation.x = -0.6; k.box(0.17, 0.08, 0.03, M.black, 0, 0, 0, { p: dp, r: 0.008 });
  const dc = canvas(256, 96), dx = dc.getContext('2d'), dt = ctex(dc), dm = new THREE.MeshBasicMaterial({ map: dt, color: new THREE.Color(1.15, 1.15, 1.15) });
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.056), dm); disp.position.set(0, 0, 0.017); disp.userData.keep = true; disp.userData.inkClass = 'hidden'; dp.add(disp);
  const ledM = [new THREE.MeshBasicMaterial({ color: '#3a3a3a' }), new THREE.MeshBasicMaterial({ color: '#3a3a3a' })], leds = [];
  for (let i = 0; i < 2; i++) { const L = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), ledM[i]); L.position.set(-0.1 + i * 0.04, 0.215, 0.185); L.userData.keep = true; B.add(L); leds.push(L); }
  for (const sd of [-1, 1]) k.box(0.03, 0.02, 0.02, M.steel, -0.04 + sd * 0.06, 0.06, 0.2, { p: B, r: 0.004 });
  let last = '';
  const draw = (kk, t) => { const busy = kk > 0 && kk < 1, key = busy ? 'S' + Math.floor(kk * 20) + (Math.floor(t * 3) % 2) : 'R' + (kk >= 1 ? 1 : 0); if (key === last) return; last = key;
    const g2 = dx.createLinearGradient(0, 0, 0, 96); g2.addColorStop(0, '#0f3a4a'); g2.addColorStop(1, '#06202c'); dx.fillStyle = g2; dx.fillRect(0, 0, 256, 96);
    dx.fillStyle = busy ? '#ffcf4a' : '#7cf0c0'; dx.font = MONO(30, 800); dx.textAlign = 'left'; dx.textBaseline = 'middle'; dx.fillText(busy ? 'SHUFFLING' : 'READY', 14, 30);
    if (!busy) { dx.font = MONO(18, 700); dx.fillStyle = '#bfeeff'; dx.textAlign = 'right'; dx.fillText('8 DECKS', 244, 30); dx.textAlign = 'left'; } dx.strokeStyle = '#7cf0c0'; dx.lineWidth = 3; dx.strokeRect(14, 58, 228, 22);
    dx.fillStyle = busy ? '#ffcf4a' : '#7cf0c0'; dx.fillRect(17, 61, 222 * (busy ? kk : (kk >= 1 ? 1 : 0)), 16);
    ledM[0].color.set(busy ? (Math.floor(t * 3) % 2 ? '#ffb020' : '#5a3a10') : '#3a3a3a').multiplyScalar(busy ? 1.6 : 1); ledM[1].color.set(busy ? '#3a3a3a' : '#30ff70').multiplyScalar(busy ? 1 : 1.6); dt.needsUpdate = true; };
  const shuffle = (kk = 0, t = 0) => { kk = Math.max(0, Math.min(1, kk)); draw(kk, t);
    lstack.scale.y = Math.max(0.05, 1 - kk); lstack.position.y = 0.25 - 0.03 * kk; lback.position.y = 0.281 - 0.058 * kk; lback.visible = kk < 0.97;
    const u = kk; outStack.scale.y = Math.max(0.05, u); outStack.position.y = 0.01 + 0.025 * u; oback.position.y = 0.012 + 0.05 * u; oback.position.x = -0.04; };
  shuffle(0, 0); g.userData = { shuffle, display: disp, leds, body: B };
  return g; }
// baccarat scoreboard on a pole (bead road: red BANKER / blue PLAYER / green TIE)
function scoreboard(k, p, x, z, ry, M, pal) { const g = k.group(x, 0, z, ry, p); g.name = 'scoreboard'; k.cyl(0.03, 0.03, 1.8, M.brass, 0, 0.9, 0, { p: g, seg: 10 }); k.cyl(0.18, 0.2, 0.05, M.brass, 0, 0.025, 0, { p: g, seg: 18 });
  k.box(0.62, 0.48, 0.07, M.black, 0, 2.02, 0, { p: g, r: 0.02 }); k.box(0.66, 0.04, 0.09, M.gold, 0, 2.27, 0, { p: g, r: 0.01 });
  const c = canvas(512, 384), x2 = c.getContext('2d'); x2.fillStyle = '#0c0a18'; x2.fillRect(0, 0, 512, 384); x2.fillStyle = '#ffd860'; x2.font = SANS(40); x2.textAlign = 'center'; x2.fillText('BACCARAT', 256, 46);
  x2.font = SANS(24, 700); x2.fillStyle = '#ffffff'; x2.fillText(pal.sign === 'PRIVATE ROOM' ? 'PRIVATE ROOM' : 'MIN 5,000   MAX 100,000', 256, 80);
  const seq = 'BBPBPPBTBBPBBPPPBTBPBBPPBPBBBPTPBBPPB'; let i = 0; x2.strokeStyle = '#2a2840'; x2.lineWidth = 2;
  for (let col = 0; col < 12; col++) for (let row = 0; row < 6; row++) { const cx = 38 + col * 40, cy = 120 + row * 42; x2.strokeRect(cx - 20, cy - 21, 40, 42); if (col > 9) continue; const ch = seq[i++ % seq.length];
    x2.fillStyle = ch === 'B' ? '#ff3040' : ch === 'P' ? '#3a7aff' : '#30d070'; x2.beginPath(); x2.arc(cx, cy, 15, 0, TAU); x2.fill(); }
  const m = new THREE.MeshBasicMaterial({ map: ctex(c), color: new THREE.Color(1.1, 1.1, 1.1) }); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), m); s.position.set(0, 2.02, 0.036); s.userData.inkClass = 'hidden'; g.add(s);
  return g; }
// slot machine facing +z (background floor): cabinet, glowing reels screen, lit topper, button deck, stool
function slotTex(i) { return cache('slot' + i, () => { const c = canvas(256, 384), x = c.getContext('2d'), th = [['#ff3a8a', '#ffd040'], ['#30c8ff', '#ff6a20'], ['#7aff5a', '#c040ff']][i % 3];
  const g = x.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, th[0]); g.addColorStop(1, th[1]); x.fillStyle = g; x.fillRect(0, 0, 256, 120);
  x.fillStyle = '#fff'; x.font = SANS(54, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = '#2a1040'; x.lineWidth = 8; const w = ['777', 'WILD', 'BONUS'][i % 3]; x.strokeText(w, 128, 62); x.fillText(w, 128, 62);
  x.fillStyle = '#fbf6ea'; x.fillRect(16, 140, 224, 150); const sy = ['7', '\u2665', '\u2605', 'BAR', '\u2666']; for (let r = 0; r < 3; r++) { x.fillStyle = ['#e0202e', '#2a6ad8', '#f0a020'][(r + i) % 3]; x.font = SANS(r === 1 || i % 2 ? 50 : 40, 900); x.fillText(sy[(r * 2 + i) % sy.length], 52 + r * 76, 215); }
  x.strokeStyle = '#2a1040'; x.lineWidth = 4; for (let r = 1; r < 3; r++) { x.beginPath(); x.moveTo(16 + r * 75, 140); x.lineTo(16 + r * 75, 290); x.stroke(); } x.strokeStyle = '#ff2a2a'; x.beginPath(); x.moveTo(16, 215); x.lineTo(240, 215); x.stroke();
  x.fillStyle = '#1a0a2a'; x.fillRect(0, 300, 256, 84); x.fillStyle = '#ffd040'; x.font = MONO(30, 800); x.fillText('CREDIT 0' + (i * 37 + 120), 128, 342); return ctex(c); }); }
function slotMachine(k, p, x, z, ry, M, i, glowM) { const g = k.group(x, 0, z, ry, p);
  k.box(0.66, 0.9, 0.56, M.slotCab, 0, 0.45, 0, { p: g, r: 0.03 }); k.box(0.62, 0.86, 0.44, M.slotCab, 0, 1.33, -0.05, { p: g, r: 0.03 });
  k.box(0.66, 0.06, 0.6, M.chrome, 0, 0.92, 0.02, { p: g, r: 0.02 });
  const deck = k.box(0.6, 0.05, 0.22, M.black, 0, 0.95, 0.2, { p: g, r: 0.01 }); deck.rotation.x = 0.25;
  for (let b = 0; b < 5; b++) k.box(0.07, 0.02, 0.05, glowM[(b + i) % glowM.length], -0.2 + b * 0.1, 0.985, 0.22, { p: g, r: 0.005, ink: 'none', cast: false });
  const sm = new THREE.MeshBasicMaterial({ map: slotTex(i), color: new THREE.Color(1.25, 1.25, 1.25) }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.78), sm); scr.position.set(0, 1.36, 0.175); g.add(scr);
  for (const sd of [-1, 1]) k.box(0.04, 0.9, 0.06, M.chrome, sd * 0.31, 1.33, 0.17, { p: g, r: 0.01 });
  const top = k.group(0, 1.86, -0.05, 0, g); k.box(0.66, 0.3, 0.4, M.slotCab, 0, 0.15, 0, { p: top, r: 0.04 }); k.box(0.6, 0.24, 0.02, glowM[i % glowM.length], 0, 0.15, 0.205, { p: top, r: 0.005, ink: 'none', cast: false });
  k.cyl(0.04, 0.04, 0.1, glowM[(i + 1) % glowM.length], 0, 0.36, 0, { p: top, seg: 12, cast: false });
  k.cyl(0.18, 0.18, 0.06, M.chair, 0, 0.62, 0.6, { p: g, seg: 18 }); k.cyl(0.03, 0.03, 0.6, M.chrome, 0, 0.3, 0.6, { p: g, seg: 8 }); k.cyl(0.2, 0.2, 0.03, M.chrome, 0, 0.015, 0.6, { p: g, seg: 18 });
  return g; }

// ---- walls ---------------------------------------------------------------------------------------------------------
// plain wall slab along local x, face at z = 0 facing +z (no shadow casting: the key light passes through the shell)
function slab(k, p, x0, x1, y0, y1, mat, t = 0.3, uv = 0.8) { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; k.box(x1 - x0, y1 - y0, t, mat, (x0 + x1) / 2, (y0 + y1) / 2, -t / 2, { p, r: 0, uv, cls: 'silhouette', cast: false, uvOff: new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, 0) }); }
function dado(k, p, x0, x1, H, panelM, trimM) { const len = x1 - x0, cx = (x0 + x1) / 2, n = Math.max(1, Math.round(len / 1.0)), pw = len / n;
  k.box(len, H, 0.05, panelM, cx, H / 2, 0.025, { p, r: 0.004, uv: 0.6, cls: 'silhouette', cast: false });
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * pw; k.box(pw - 0.2, H - 0.42, 0.035, panelM, x, H / 2 + 0.03, 0.06, { p, r: 0.012, uv: 0.6, cast: false }); for (const [w, h, dy] of [[pw - 0.14, 0.03, (H - 0.36) / 2], [pw - 0.14, 0.03, -(H - 0.36) / 2]]) k.box(w, h, 0.03, trimM, x, H / 2 + 0.03 + dy, 0.08, { p, r: 0.006, cast: false });
    for (const sd of [-1, 1]) k.box(0.03, H - 0.36, 0.03, trimM, x + sd * (pw - 0.14) / 2, H / 2 + 0.03, 0.08, { p, r: 0.006, cast: false }); }
  k.box(len + 0.02, 0.08, 0.1, trimM, cx, H, 0.05, { p, r: 0.02, cast: false }); k.box(len + 0.02, 0.16, 0.08, panelM, cx, 0.08, 0.06, { p, r: 0.01, cast: false }); }
function pilaster(k, p, x, H, M, w = 0.46) { k.box(w, H - 0.5, 0.1, M.cream, x, H / 2, 0.05, { p, r: 0.01, cast: false }); for (const dx of [-0.1, 0, 0.1]) k.box(0.04, H - 1.3, 0.03, M.gold, x + dx * w / 0.46, H / 2, 0.11, { p, r: 0.006, cast: false });
  k.box(w + 0.12, 0.3, 0.16, M.gold, x, 0.15, 0.08, { p, r: 0.02, cast: false }); k.box(w + 0.16, 0.24, 0.2, M.gold, x, H - 0.38, 0.1, { p, r: 0.02, cast: false }); }
function cornice(k, p, x0, x1, H, M) { const len = x1 - x0, cx = (x0 + x1) / 2; k.box(len, 0.3, 0.14, M.cream, cx, H - 0.15, 0.07, { p, r: 0.01, cast: false }); k.box(len, 0.1, 0.26, M.gold, cx, H - 0.34, 0.13, { p, r: 0.03, cast: false });
  for (let x = x0 + 0.2; x < x1; x += 0.4) k.box(0.08, 0.08, 0.1, M.gold, x, H - 0.22, 0.19, { p, r: 0.01, cast: false }); }
function framed(k, p, x, y, w, h, mat, M, { z = 0.03, b = 0.1 } = {}) { const g = k.group(x, y, z, 0, p);
  for (const [fw, fh, fx, fy] of [[w, b, 0, h / 2 - b / 2], [w, b, 0, -h / 2 + b / 2], [b, h - 2 * b, -w / 2 + b / 2, 0], [b, h - 2 * b, w / 2 - b / 2, 0]]) k.box(fw, fh, 0.07, M.gold, fx, fy, 0.035, { p: g, r: 0.02, cast: false });
  k.mesh(new THREE.PlaneGeometry(w - 2 * b + 0.02, h - 2 * b + 0.02), mat, 0, 0, 0.01, { p: g, cast: false, ink: 'none' }); return g; }
function signTex(text, { w = 1024, h = 192, fg = '#ffe08a', bg = '#2a1038' } = {}) { return cache('sign' + text + bg, () => { const c = canvas(w, h), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = fg; x.font = SERIF(Math.round(h * 0.5), 700); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = fg; x.shadowBlur = 18; x.fillText(text.split('').join(String.fromCharCode(8202)), w / 2, h / 2 + 6); return ctex(c); }); }

// ================================================================ BACCARAT PIT =========================================
export function buildBaccaratPit(T3, opts = {}) {
  init(T3); const vk = opts.variant === 'london' ? 'london' : 'atlantic', M = mats(vk), pal = M.pal, root = new THREE.Group(); root.name = 'baccaratPit-' + vk;
  const k = makeKit(THREE, root), W = 12, ZB = -5.5, ZF = 6.5, H = 4.6, out = glowOut(), skip = [], UPD = [];
  const sunDir = (opts.sunDir || new THREE.Vector3(0.32, 0.84, 0.44)).clone().normalize();
  // ---- floor and ceiling (carpet runs through the arch onto the main floor)
  k.box(W, 0.1, ZF - ZB, M.carpet, 0, -0.05, (ZF + ZB) / 2, { r: 0, uv: 1.4, cls: 'silhouette', cast: false });
  k.box(W + 4, 0.1, 15, M.carpet, 0, -0.051, ZB - 7.5, { r: 0, uv: 1.4, cls: 'silhouette', cast: false });
  k.box(W, 0.12, ZF - ZB, M.ceil, 0, H + 0.06, (ZF + ZB) / 2, { r: 0, uv: 1.2, cls: 'silhouette', cast: false });
  // coffers: gold-ribbed grid and an oval tray over the table with a glowing cove
  for (const x of [-4, 4]) k.box(0.3, 0.24, ZF - ZB, M.cream, x, H - 0.12, (ZF + ZB) / 2, { r: 0.02, cast: false });
  for (const z of [-3.4, 3.6]) k.box(W, 0.24, 0.3, M.cream, 0, H - 0.12, z, { r: 0.02, cast: false });
  for (const x of [-4, 4]) k.box(0.05, 0.04, ZF - ZB, M.gold, x, H - 0.26, (ZF + ZB) / 2, { r: 0.01, cast: false });
  { const oval = new THREE.TorusGeometry(1, 0.06, 8, 64).rotateX(Math.PI / 2); oval.scale(3.0, 1, 2.2); k.mesh(oval, M.gold, 0, H - 0.08, 0.1, { ink: 'none', cast: false });
    const cv = new THREE.TorusGeometry(1, 0.03, 6, 64).rotateX(Math.PI / 2); cv.scale(2.86, 1, 2.08); const cm = k.mesh(cv, M.cove, 0, H - 0.04, 0.1, { ink: 'none', cast: false }); cm.userData.inkClass = 'hidden'; }
  // ---- back wall with the arch onto the main floor
  const AW = 4.4, AYS = 2.5, ARY = 1.15;
  { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath();
    const hole = new THREE.Path(); hole.moveTo(-AW / 2, 0); hole.lineTo(-AW / 2, AYS); hole.absellipse(0, AYS, AW / 2, ARY, Math.PI, 0, true); hole.lineTo(AW / 2, 0); hole.closePath(); s.holes.push(hole);
    k.ext(s, 0.4, M.wall, 0, 0, ZB - 0.2, { uv: 0.8, bevel: 0, cls: 'silhouette', cast: false }); }
  const gB = k.group(0, 0, ZB, 0);
  { const arc = []; for (let i = 0; i <= 24; i++) { const a = Math.PI - i / 24 * Math.PI; arc.push([Math.cos(a) * (AW / 2 + 0.1), AYS + Math.sin(a) * (ARY + 0.1), 0.06]); }
    k.tube(arc, 0.1, M.gold, { p: gB, segs: 48, radial: 10, cast: false }); for (const sd of [-1, 1]) { k.box(0.26, AYS, 0.18, M.gold, sd * (AW / 2 + 0.1), AYS / 2, 0.06, { p: gB, r: 0.02, cast: false }); k.box(0.36, 0.18, 0.24, M.gold, sd * (AW / 2 + 0.1), 0.09, 0.08, { p: gB, r: 0.02, cast: false }); }
    k.box(0.34, 0.42, 0.22, M.gold, 0, AYS + ARY + 0.12, 0.08, { p: gB, r: 0.03, cast: false });
    // sign plaque over the arch
    const sm = new THREE.MeshBasicMaterial({ map: signTex(pal.sign, { bg: vk === 'london' ? '#2a1a10' : '#2a1038', fg: '#ffe08a' }), color: new THREE.Color(1.15, 1.15, 1.15) });
    k.box(2.5, 0.5, 0.1, M.gold, 0, H - 0.42, 0.08, { p: gB, r: 0.03, cast: false }); k.mesh(new THREE.PlaneGeometry(2.34, 0.38), sm, 0, H - 0.42, 0.135, { p: gB, cast: false, ink: 'none' }).userData.inkClass = 'hidden';
    if (vk === 'london') dado(k, gB, -W / 2, -AW / 2 - 0.25, 1.3, M.dado, M.gold), dado(k, gB, AW / 2 + 0.25, W / 2, 1.3, M.dado, M.gold);
    cornice(k, gB, -W / 2, W / 2, H, M);
    for (const sd of [-1, 1]) { pilaster(k, gB, sd * 3.3, H, M); pilaster(k, gB, sd * 5.6, H, M, 0.36); drape(k, gB, sd * (AW / 2 + 0.55), 0.02, H - 0.55, 1.0, M.drape, sd);
      k.box(1.3, 0.1, 0.2, M.gold, sd * (AW / 2 + 0.55), H - 0.52, 0.14, { p: gB, r: 0.02, cast: false });
      sconce(k, gB, sd * 4.45, 2.35, M, out, { z: 0.02 }); if (vk === 'london') framed(k, gB, sd * 4.45, 2.0 + 1.2, 1.2, 0.9, paintMat(sd < 0 ? 'ship' : 'battle'), M); else framed(k, gB, sd * 4.45, 3.2, 0.7, 1.0, new THREE.MeshStandardMaterial({ map: decoTex(3 + sd).map, roughness: 0.6 }), M); } }
  // ---- side walls
  for (const sd of [-1, 1]) { const L = ZF - ZB, g = k.group(sd * W / 2, 0, (ZF + ZB) / 2, -sd * Math.PI / 2);   // left wall: local +x = world -z; right wall: local +x = world +z
    slab(k, g, -L / 2 - 0.3, L / 2 + 0.3, 0, H, M.wall, 0.3, 0.8);
    if (vk === 'london') dado(k, g, -L / 2, L / 2, 1.3, M.dado, M.gold); else { k.box(L, 0.95, 0.05, M.dado, 0, 0.475, 0.025, { p: g, r: 0.004, uv: 0.6, cast: false }); k.box(L, 0.06, 0.09, M.gold, 0, 0.95, 0.05, { p: g, r: 0.01, cast: false }); }
    cornice(k, g, -L / 2, L / 2, H, M);
    for (const lz of [-4.4, -1.2, 2.0, 5.2]) pilaster(k, g, lz, H, M, 0.4);
    for (const lz of [-2.8, 3.6]) sconce(k, g, lz, 2.35, M, out, { z: 0.02 });
    // mirror one side, art the other
    if (sd < 0) { framed(k, g, 0.4, 2.3, 2.2, 2.6, M.mirror, M, { b: 0.14 }); const ct = k.group(0.4, 0, 0.3, 0, g); k.box(1.6, 0.08, 0.45, M.gold, 0, 0.86, 0, { p: ct, r: 0.02 }); for (const s2 of [-1, 1]) k.lathe([[0, 0], [0.06, 0], [0.03, 0.2], [0.06, 0.5], [0.04, 0.82], [0, 0.82]], M.gold, s2 * 0.7, 0, 0, { p: ct, seg: 10 });
      k.lathe([[0, 0], [0.1, 0], [0.16, 0.12], [0.17, 0.3], [0.08, 0.42], [0.11, 0.48], [0, 0.48]], M.cream, 0, 0.9, 0, { p: ct }); const r = K.rng(3); for (let i = 0; i < 9; i++) k.sph(0.08 + r() * 0.04, [M.drape, M.chair, M.cream][i % 3], (r() - 0.5) * 0.32, 1.46 + r() * 0.24, (r() - 0.5) * 0.2, { p: ct, seg: 10, seg2: 8 }); }
    else if (vk === 'london') { framed(k, g, 0.4, 2.55, 1.6, 2.0, paintMat('king'), M, { b: 0.14 }); framed(k, g, -3.0, 2.5, 1.1, 1.4, paintMat('admiral'), M); framed(k, g, 3.8, 2.5, 1.1, 1.4, paintMat('queen'), M); }
    else { for (const [lz, sd2] of [[-0.6, 5], [1.4, 7]]) framed(k, g, lz, 2.5, 1.2, 1.8, new THREE.MeshStandardMaterial({ map: decoTex(sd2).map, roughness: 0.6 }), M, { b: 0.1 }); }
  }
  // ---- front wall (behind the players): entrance doorway at x = +3.4, a big mirror, sconces
  { const g = k.group(0, 0, ZF, Math.PI); const dX = -3.4, dw = 2.0, dh = 3.0;   // local x = -world x
    slab(k, g, -W / 2, dX - dw / 2, 0, H, M.wall); slab(k, g, dX + dw / 2, W / 2, 0, H, M.wall); slab(k, g, dX - dw / 2, dX + dw / 2, dh, H, M.wall);
    if (vk === 'london') { dado(k, g, -W / 2, dX - dw / 2 - 0.2, 1.3, M.dado, M.gold); dado(k, g, dX + dw / 2 + 0.2, W / 2, 1.3, M.dado, M.gold); }
    cornice(k, g, -W / 2, W / 2, H, M);
    for (const [fw, fh, fx, fy] of [[dw + 0.4, 0.2, dX, dh + 0.1], [0.2, dh, dX - dw / 2 - 0.1, dh / 2], [0.2, dh, dX + dw / 2 + 0.1, dh / 2]]) k.box(fw, fh, 0.16, M.gold, fx, fy, 0.06, { p: g, r: 0.02, cast: false });
    // the corridor beyond the door: a lit glow so the doorway is never a black hole
    k.mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ color: new THREE.Color(vk === 'london' ? '#f0d8a8' : '#f0c8e8').multiplyScalar(1.05) }), dX, dh / 2, -0.6, { p: g, cast: false, ink: 'none' });
    framed(k, g, 1.2, 2.3, 2.6, 2.8, M.mirror, M, { b: 0.16 }); for (const x of [-0.6, 3.0]) sconce(k, g, x, 2.4, M, out, { z: 0.02 });
    for (const x of [-5.3, 5.0]) pilaster(k, g, x, H, M, 0.4);
    if (vk === 'london') framed(k, g, 4.3, 2.6, 1.0, 1.3, paintMat('horse'), M); else framed(k, g, 4.3, 2.6, 0.8, 1.2, new THREE.MeshStandardMaterial({ map: decoTex(11).map, roughness: 0.6 }), M);
    // host podium and a lounge sofa against the wall
    { const pd = k.group(-1.6, 0, 1.0, 0, g); void pd; }
    { const so = k.group(1.2, 0, 0.55, 0, g); k.box(2.2, 0.42, 0.8, M.chair, 0, 0.21, 0, { p: so, r: 0.08 }); k.box(2.2, 0.62, 0.22, M.chair, 0, 0.68, -0.3, { p: so, r: 0.1 }); for (const s2 of [-1, 1]) k.box(0.22, 0.32, 0.8, M.chair, s2 * 1.0, 0.56, 0, { p: so, r: 0.08 });
      for (let i = 0; i < 3; i++) k.box(0.62, 0.12, 0.6, M.chairBack, -0.7 + i * 0.7, 0.48, 0.06, { p: so, r: 0.05 }); } }
  // ---- the table
  const table = k.group(0, 0, 0, 0); table.name = 'table';
  const D = (sc = 1, dz = 0) => { const s = new THREE.Shape(); s.moveTo(RX * sc, -(Z0 + dz)); for (let i = 1; i <= 48; i++) { const th = i / 48 * Math.PI; s.lineTo(RX * sc * Math.cos(th), -(Z0 + dz + RZ * sc * Math.sin(th))); } s.closePath(); return s; };
  { const fg = new THREE.ShapeGeometry(D(0.995), 2); fg.rotateX(-Math.PI / 2); const P = fg.attributes.position, uv = fg.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, (P.getX(i) + RX) / (2 * RX), 1 - (P.getZ(i) - Z0) / (RZ * 1.28));
    for (let i = 0; i < P.count; i++) uv.setY(i, 1 - (P.getZ(i) - Z0) / (2 * RX * 768 / 2048));   // canvas spans z Z0 .. Z0 + 1.2
    k.mesh(fg, M.felt, 0, TOP + 0.002, 0, { p: table, ink: 'none', cast: false, cls: 'silhouette' }); }
  k.ext(D(1.0), 0.13, M.apron, 0, TOP - 0.082, 0, { p: table, rot: [-Math.PI / 2, 0, 0], bevel: 0.015 });
  k.ext(D(1.012), 0.03, M.gold, 0, TOP - 0.14, 0, { p: table, rot: [-Math.PI / 2, 0, 0], bevel: 0.006 });
  { const s2 = new THREE.Shape(); const sc = 0.6; s2.moveTo(RX * sc, -(Z0 + 0.1)); for (let i = 1; i <= 32; i++) { const th = i / 32 * Math.PI; s2.lineTo(RX * sc * Math.cos(th), -(Z0 + 0.1 + RZ * sc * Math.sin(th))); } s2.closePath();
    k.ext(s2, 0.48, M.apron, 0, 0.36, 0, { p: table, rot: [-Math.PI / 2, 0, 0], bevel: 0.02 }); k.ext(s2, 0.06, M.gold, 0, 0.05, 0, { p: table, rot: [-Math.PI / 2, 0, 0], bevel: 0.01, s: [1.08, 1.08, 1] }); }
  { const pts = []; for (let i = 0; i <= 40; i++) { const th = i / 40 * Math.PI; pts.push([RX * 0.78 * Math.cos(th), 0.2, Z0 + RZ * 0.78 * Math.sin(th)]); } k.tube(pts, 0.018, M.brass, { p: table, segs: 60, radial: 8 }); }
  // padded rail round the arc, flattened, with end caps
  { const pts = []; for (let i = 0; i <= 60; i++) { const th = i / 60 * Math.PI; pts.push([(RX + 0.02) * Math.cos(th), 0, Z0 + (RZ + 0.02) * Math.sin(th)]); } const m = k.tube(pts, 0.075, M.rail, { p: table, segs: 120, radial: 14 }); m.scale.y = 0.7; m.position.y = TOP + 0.03;
    for (const sd of [-1, 1]) k.sph(0.075, M.rail, sd * (RX + 0.02), TOP + 0.03, Z0, { p: table, s: [1, 0.7, 1] }); }
  k.box(2 * RX + 0.1, 0.05, 0.08, M.apron, 0, TOP + 0.005, Z0 - 0.02, { p: table, r: 0.015 }); k.box(2 * RX + 0.12, 0.015, 0.09, M.gold, 0, TOP + 0.03, Z0 - 0.02, { p: table, r: 0.005 });
  // chip tray at the dealer edge: a sunken black tray with rows of chips on their sides
  const tray = k.group(0, TOP, Z0 + 0.09, 0, table); k.box(0.86, 0.035, 0.15, M.black, 0, 0.0, 0, { p: tray, r: 0.008 }); k.box(0.88, 0.01, 0.17, M.gold, 0, 0.018, 0, { p: tray, r: 0.003 });
  for (let i = 0; i < 10; i++) { const ci = [0, 0, 1, 1, 2, 2, 3, 3, 4, 5][i]; chipStack(k, tray, -0.38 + i * 0.084, 0.0, -0.055, 18, ci, M, { lie: true, ry: Math.PI / 2 }); }
  // scoreboard and the shoe / shuffler beside the dealer
  const SB = scoreboard(k, root, -1.45, Z0 - 0.35, 0.35, M, pal);
  const shoe = cardShoe(k, table, -0.62, TOP + 0.005, Z0 + 0.25, 0.5, M);
  const SH = shuffler(k, root, 0.95, Z0 - 0.32, -0.45, M, out); SH.userData.keepAll = true;
  // chairs and chips for the seats
  const seats = SEAT_TH.map((th, i) => { const [x, z] = ell(th, 1.0); const n = new THREE.Vector2(Math.cos(th) / RX, Math.sin(th) / RZ).normalize(), px = x + n.x * 0.5, pz = z + n.y * 0.5, ry = Math.atan2(-n.x, -n.y);
    casinoChair(k, root, px + n.x * 0.05, pz + n.y * 0.05, ry, M); return { p: [+px.toFixed(3), 0, +pz.toFixed(3)], ry: +ry.toFixed(4), seatY: 0.55, label: i + 1, th }; });
  const chipsG = k.group(0, TOP + 0.003, 0, 0, table); chipsG.name = 'chips';
  const big = { 2: 1, 3: 1 };
  SEAT_TH.forEach((th, i) => { const [x, z] = ell(th, 0.88), rot = -(th - Math.PI / 2), n = big[i] ? 4 : (i % 2 ? 2 : 1), r = K.rng(i * 7 + 3);
    for (let j = 0; j < n; j++) { const off = (j - (n - 1) / 2) * 0.058, ox = x + Math.cos(th + Math.PI / 2) * off * 1.4 - Math.cos(th) * 0.05, oz = z + Math.sin(th + Math.PI / 2) * off * 1.4 - Math.sin(th) * 0.05 - 0.02;
      chipStack(k, chipsG, ox, 0, oz, 6 + Math.floor(r() * 14), big[i] ? [3, 4, 5, 2][j] : [0, 1, 2][j % 3], M); }
    if (big[i]) { const [bx, bz] = ell(th, 0.755); plaque(k, chipsG, bx, 0, bz, rot, i - 2, M, 3); chipStack(k, chipsG, bx + 0.12 * Math.cos(th + Math.PI / 2), 0, bz + 0.12 * Math.sin(th + Math.PI / 2), 10, 5, M); } });
  // ---- chandeliers, rope barrier, background floor
  const chand = chandelier(k, root, 0, H - 1.25, 0.1, M, out, { r: 0.95, tiers: 3, kI: 3.2, drop: 1.25, arms: vk === 'london' ? 10 : 0 }); chand.name = 'chandelier';
  chandelier(k, root, -2.6, H - 0.95, 3.6, M, out, { r: 0.6, tiers: 2, kI: 3.5, drop: 0.95, arms: vk === 'london' ? 6 : 0 });
  chandelier(k, root, -3.8, H - 0.9, -2.6, M, out, { r: 0.45, tiers: 2, light: false, drop: 0.9 }); chandelier(k, root, 3.8, H - 0.9, -2.6, M, out, { r: 0.45, tiers: 2, light: false, drop: 0.9 });
  ropeLine(k, root, [[-5.6, 3.3], [-4.2, 3.3], [-2.8, 3.3], [-1.4, 3.3], [0.0, 3.3], [1.4, 3.3], [2.4, 3.6], [2.4, 5.0], [2.4, 6.2]], M);
  ropeLine(k, root, [[4.4, 3.6], [4.4, 5.0], [4.4, 6.2]], M);
  // extras' side furniture: a cocktail table with drinks near the rope, a pit podium behind the dealer
  { const ct = k.group(-4.4, 0, 1.6, 0); k.cyl(0.32, 0.32, 0.04, M.gold, 0, 0.74, 0, { p: ct, seg: 24 }); k.cyl(0.04, 0.05, 0.72, M.gold, 0, 0.36, 0, { p: ct, seg: 10 }); k.cyl(0.22, 0.24, 0.03, M.gold, 0, 0.015, 0, { p: ct, seg: 20 });
    for (const [dx, dz] of [[-0.1, 0.05], [0.12, -0.04]]) k.lathe([[0, 0], [0.04, 0], [0.008, 0.01], [0.006, 0.1], [0.045, 0.12], [0.05, 0.2], [0, 0.2]], M.crystal, dx, 0.76, dz, { p: ct, seg: 14 }); }
  { const pd = k.group(2.4, 0, -2.6, -0.4); k.box(0.7, 1.05, 0.5, M.apron, 0, 0.525, 0, { p: pd, r: 0.03 }); k.box(0.78, 0.05, 0.58, M.gold, 0, 1.07, 0, { p: pd, r: 0.015 }); k.box(0.3, 0.2, 0.02, M.black, 0, 1.2, -0.12, { p: pd, r: 0.005, rot: [-0.3, 0, 0] }); }
  // background floor beyond the arch
  const glowM = ['#ff3a8a', '#30c8ff', '#ffd040', '#7aff5a', '#c040ff'].map(c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.35) }));
  const BG = k.group(0, 0, 0, 0); BG.name = 'mainFloor';
  { k.box(W + 4, 0.12, 15, vk === 'london' ? M.ceil : M.dado, 0, H - 0.3 + 0.06, ZB - 7.5, { p: BG, r: 0, cast: false, cls: 'silhouette', uv: 1.2 });
    for (const sd of [-1, 1]) k.box(0.3, H, 15, M.wall, sd * (W / 2 + 2.15), H / 2, ZB - 7.5, { p: BG, r: 0, cast: false, cls: 'silhouette', uv: 0.8 });
    if (vk === 'atlantic') {
      for (const z of [-8.6, -12.2, -15.8]) for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) slotMachine(k, BG, sd * (1.6 + i * 0.72), z, 0, M, i + (z < -10 ? 1 : 0) + (sd > 0 ? 2 : 0), glowM);
      // a roulette table in the aisle and the LED wall at the far end
      { const rt = k.group(0, 0, -10.4, 0, BG); k.box(1.0, 0.72, 2.2, M.apron, 0, 0.36, 0, { p: rt, r: 0.04 }); k.box(1.04, 0.04, 2.24, M.felt2, 0, 0.74, 0, { p: rt, r: 0.02 }); k.cyl(0.36, 0.42, 0.12, M.wood, 0, 0.8, -0.6, { p: rt, seg: 24 }); k.cyl(0.3, 0.3, 0.02, glowM[2], 0, 0.87, -0.6, { p: rt, seg: 24, cast: false }); }
      const led = canvas(1024, 384), lx = led.getContext('2d'); { const g = lx.createLinearGradient(0, 0, 1024, 0); g.addColorStop(0, '#5a10a0'); g.addColorStop(0.5, '#ff3a8a'); g.addColorStop(1, '#ffb030'); lx.fillStyle = g; lx.fillRect(0, 0, 1024, 384);
        for (let i = 0; i < 30; i++) { lx.fillStyle = 'rgba(255,255,255,.5)'; const cx = (i * 97) % 1024, cy = (i * 53) % 384; lx.beginPath(); for (let q = 0; q < 10; q++) { const a = q * TAU / 10, rr = q % 2 ? 6 : 15; lx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } lx.fill(); }
        lx.fillStyle = '#fff'; lx.font = SANS(150, 900); lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.strokeStyle = '#3a0a5a'; lx.lineWidth = 14; lx.strokeText('SLOTS', 512, 200); lx.fillText('SLOTS', 512, 200); }
      k.mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshBasicMaterial({ map: ctex(led), color: new THREE.Color(1.2, 1.2, 1.2) }), 0, 2.4, -19.8, { p: BG, cast: false, ink: 'none' }).userData.inkClass = 'silhouette';
      k.box(W + 4, H, 0.3, M.wall, 0, H / 2, -20.1, { p: BG, r: 0, cast: false, cls: 'silhouette', uv: 0.8 });
      for (const z of [-7.2, -11, -14.6]) for (const sd of [-1, 1]) { k.cyl(0.28, 0.28, H - 0.3, M.gold, sd * 4.6, (H - 0.3) / 2, z, { p: BG, seg: 16, cast: false }); k.box(0.8, 0.3, 0.8, M.gold, sd * 4.6, H - 0.45, z, { p: BG, r: 0.03, cast: false }); }
      for (const sd of [-1, 0, 1]) k.box(0.12, 0.05, 13, sd ? M.cove : M.coveB, sd * 1.2, H - 0.26, ZB - 7.5, { p: BG, r: 0, ink: 'none', cast: false });
      for (const z of [-8, -11.5, -15]) { k.cyl(0.4, 0.4, 0.22, M.shade, 0, H - 0.9, z, { p: BG, seg: 20, cast: false, ink: 'none' }); halo(k, BG, 0, H - 0.95, z, M, out, 1.4); }
    } else {
      // London: an adjoining salon: fireplace with a gilt mirror, a roulette table, bookcases and paintings
      k.box(W + 4, H, 0.3, M.wall, 0, H / 2, -13.1, { p: BG, r: 0, cast: false, cls: 'silhouette', uv: 0.8 });
      const fp = k.group(0, 0, -12.95, 0, BG); k.box(2.2, 1.3, 0.4, M.marble, 0, 0.65, 0.2, { p: fp, r: 0.03 }); k.box(2.5, 0.1, 0.55, M.marble, 0, 1.33, 0.25, { p: fp, r: 0.02 }); k.box(1.1, 0.8, 0.1, M.black, 0, 0.45, 0.36, { p: fp, r: 0.01 });
      k.box(0.8, 0.3, 0.05, M.fire, 0, 0.3, 0.42, { p: fp, r: 0.01, ink: 'none', cast: false }); halo(k, fp, 0, 0.4, 0.5, M, out, 1.2); framed(k, fp, 0, 2.5, 1.6, 1.6, M.mirror, M, { b: 0.14 });
      for (const sd of [-1, 1]) { framed(k, fp, sd * 2.6, 2.4, 1.2, 1.5, paintMat(sd < 0 ? 'queen' : 'admiral'), M); sconce(k, fp, sd * 1.5, 2.2, M, out, { z: 0.02 }); }
      dado(k, fp, -W / 2 - 2, W / 2 + 2, 1.3, M.dado, M.gold);
      { const rt = k.group(0, 0, -9.2, Math.PI / 2, BG); k.box(1.0, 0.72, 2.2, M.apron, 0, 0.36, 0, { p: rt, r: 0.04 }); k.box(1.04, 0.04, 2.24, M.felt, 0, 0.74, 0, { p: rt, r: 0.02 }); k.cyl(0.36, 0.42, 0.12, M.wood, 0, 0.8, -0.6, { p: rt, seg: 24 }); k.cyl(0.3, 0.3, 0.02, M.gold, 0, 0.87, -0.6, { p: rt, seg: 24 }); }
      for (const sd of [-1, 1]) for (const z of [-7.5, -10.8]) { const ac = k.group(sd * 3.2, 0, z, -sd * Math.PI / 2, BG); k.box(0.8, 0.45, 0.8, M.chair, 0, 0.225, 0, { p: ac, r: 0.08 }); k.box(0.8, 0.6, 0.2, M.chair, 0, 0.7, -0.3, { p: ac, r: 0.08 }); }
      chandelier(k, BG, 0, H - 1.1, -9.5, M, out, { r: 0.6, tiers: 2, arms: 8, light: false, drop: 0.8 });
    }
    const bl = new THREE.PointLight(vk === 'london' ? '#ffc890' : '#ff9ad8', 5, 16, 1.2); bl.position.set(0, 3.2, -10.5); bl.userData.k = 5; root.add(bl); out.lamps.push(bl); }
  const fl = new THREE.PointLight('#ffd8b0', 4, 12, 1.4); fl.position.set(0, 3.0, 4.6); fl.userData.k = 3; root.add(fl); out.lamps.push(fl);
  // ---- props kept live, merge the rest
  const keepers = [SH, shoe];
  keepers.forEach(o => (o.userData.keep = true)); const cards = [];
  if (opts.merge !== false) mergeStatic(THREE, root);
  root.traverse((q) => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.push(q); if (q.isSprite) skip.push(q); });
  // twinkle: halos breathe a little (pure function of t)
  UPD.push((t) => { for (let i = 0; i < out.length; i++) { const o = out[i]; if (!o.isSprite) continue; o.userData.s0 ??= o.scale.x; o.scale.setScalar(o.userData.s0 * (1 + 0.05 * Math.sin(t * 3.1 + i * 1.7))); } });
  root.updateMatrixWorld(true);
  const tw = (x, y, z) => [x, y, z];
  const yS = TOP + 0.004, cs = (s) => { const [x, z] = SPOT[s]; return [tw(x - 0.05, yS, z), tw(x + 0.05, yS, z), tw(x, yS, z + THIRD)]; };
  const shoePos = shoe.getWorldPosition(new THREE.Vector3()), shufPos = SH.userData.body.getWorldPosition(new THREE.Vector3());
  const s3 = seats[2].p, s4 = seats[3].p, mid = [(s3[0] + s4[0]) / 2, 1.2, (s3[2] + s4[2]) / 2];
  const anchors = { dealer: { p: [0, 0, +(Z0 - 0.42).toFixed(3)], ry: 0 }, seats, shoe: A3(shoePos.clone().add(new THREE.Vector3(0, 0.12, 0))), shuffler: A3(shufPos.clone().add(new THREE.Vector3(0, 0.3, 0))), tablePos: [0, TOP, 0],
    cardSpots: { player: cs('player'), banker: cs('banker') },
    standSpots: [[2.0, 0, -2.2], [-2.3, 0, -2.4], [-4.0, 0, 2.3], [-1.6, 0, 4.4], [3.4, 0, 4.4], [5.0, 0, 1.0], [-1.4, 0, -8.0], [1.6, 0, -10.6]], entrance: [3.4, 0, 6.0] };
  const cams = {
    wide: { p: [0.5, 2.75, 6.1], l: [0, 1.25, -1.6], fov: 50 },
    establishing: { p: [-4.6, 2.2, 5.2], l: [-0.2, 1.4, -1.4], fov: 46 },
    sconce: { p: [5.3, 2.5, -4.6], l: [0.2, 1.1, 0.6], fov: 44 },
    table: { p: [0.4, 2.3, 2.3], l: [0.05, 1.0, -0.6], fov: 44 },
    overDealer: { p: [0.95, 1.9, -2.3], l: [0.15, 1.1, 0.9], fov: 46 },
    playerPair: { p: [0.62, 1.5, -2.1], l: mid, fov: 44 },
    cardsClose: { p: [SPOT.player[0], TOP + 0.5, SPOT.player[1] + 0.2], l: [SPOT.player[0], TOP, SPOT.player[1] + 0.03], fov: 38 },
    cardsBoth: { p: [0, TOP + 2.3, 0.75], l: [0, TOP, -0.2], fov: 40 },
    shuffler: { p: [shufPos.x - 0.45, 1.45, shufPos.z + 1.15], l: [shufPos.x - 0.05, 0.92, shufPos.z + 0.05], fov: 36 },
    shoe: { p: [shoePos.x + 0.25, 1.15, shoePos.z + 0.7], l: [shoePos.x, TOP + 0.08, shoePos.z], fov: 36 },
    arch: { p: [0.2, 1.75, -2.6], l: [0, 1.9, -12], fov: 50 },
  };
  const deal = (card, from, to, kk, { lift = 0.08 } = {}) => { const u = Math.max(0, Math.min(1, kk)), e = u * u * (3 - 2 * u); card.position.set(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + Math.sin(e * Math.PI) * lift, from[2] + (to[2] - from[2]) * e); return card; };
  root.userData = { kind: 'baccaratPit', variant: vk, size: { W, D: ZF - ZB, H }, sunDir, light: LIGHT[pal.light], lamps: out.lamps, glows: out, skipTone: skip, anchors, cams,
    props: { table, shoe, shuffler: SH, scoreboard: SB, chips: chipsG, chandelier: chand, cards },
    makeCard: (face, o = {}) => { const c = makeCard(THREE, face, { color: pal.back, ...o }); cards.push(c); return c; },
    shuffle: (kk, t = 0) => SH.userData.shuffle(kk, t), deal, drawEdgeCloseup: (ctx, w, h, rot, hl, o = {}) => drawEdgeCloseup(ctx, w, h, rot, hl, { felt: pal.felt, color: pal.back, ...o }),
    update: (t) => UPD.forEach(f => f(t)) };
  return root;
}
const paintMat = (kind) => cache('pm' + kind, () => new THREE.MeshStandardMaterial({ map: paintingTex(THREE, kind).map, roughness: 0.75 }));

// ================================================================ SURVEILLANCE ==========================================
// CCTV thumbnails for the monitor wall: top-down tables, slot aisles, a cashier cage, an entrance (cheap, static)
function cctvTex(i) { return cache('cctv' + i, () => { const c = canvas(256, 160), x = c.getContext('2d'), r = K.rng(i * 13 + 1), kind = i % 5;
  const tint = ['#20303a', '#2a2a36', '#24302a', '#302a24', '#28283a'][kind]; x.fillStyle = tint; x.fillRect(0, 0, 256, 160);
  if (kind === 0 || kind === 3) { x.fillStyle = '#2f8a5a'; x.beginPath(); x.ellipse(128, 70, 96, 52, 0, 0, Math.PI); x.lineTo(32, 70); x.fill(); x.fillStyle = '#5a2a3a'; x.fillRect(30, 62, 196, 10);
    for (let s = 0; s < 6; s++) { const a = 0.3 + s * 0.5, hx = 128 + Math.cos(a) * 112, hy = 74 + Math.sin(a) * 66; x.fillStyle = '#e8d8c8'; x.beginPath(); x.arc(hx, hy, 11, 0, TAU); x.fill(); x.fillStyle = '#3a2a20'; x.beginPath(); x.arc(hx, hy - 2, 9, Math.PI, TAU); x.fill(); }
    x.fillStyle = '#f4f0e8'; for (let q = 0; q < 4; q++) x.fillRect(100 + q * 14, 84, 9, 13); x.fillStyle = '#1a1a22'; x.beginPath(); x.arc(128, 40, 13, 0, TAU); x.fill(); }
  else if (kind === 1) { for (let q = 0; q < 6; q++) { x.fillStyle = ['#ff4a8a', '#40c8ff', '#ffd040'][q % 3]; x.fillRect(14 + q * 40, 26, 30, 44); x.fillStyle = '#3a3048'; x.fillRect(14 + q * 40, 70, 30, 30); }
    x.fillStyle = '#5a3a6a'; x.fillRect(0, 110, 256, 50); for (let q = 0; q < 3; q++) { x.fillStyle = '#e8d8c8'; x.beginPath(); x.arc(40 + q * 80 + r() * 20, 128, 9, 0, TAU); x.fill(); } }
  else if (kind === 2) { x.fillStyle = '#8a7a5a'; x.fillRect(0, 90, 256, 70); for (let q = 0; q < 8; q++) { x.fillStyle = '#c8c0a8'; x.fillRect(10 + q * 30, 20, 4, 70); } x.fillStyle = '#e8d8c8'; x.beginPath(); x.arc(128, 70, 14, 0, TAU); x.fill(); }
  else { x.fillStyle = '#4a3a5a'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#c8a050'; x.fillRect(90, 10, 76, 110); x.fillStyle = '#f0e0b0'; x.fillRect(98, 18, 60, 100); for (let q = 0; q < 4; q++) { x.fillStyle = '#e8d8c8'; x.beginPath(); x.arc(30 + q * 60, 130, 10, 0, TAU); x.fill(); } }
  for (let y = 0; y < 160; y += 3) { x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, y, 256, 1); }
  x.fillStyle = '#e8f4ff'; x.font = MONO(13, 700); x.textBaseline = 'top'; x.fillText('CAM ' + String(i + 1).padStart(2, '0'), 8, 6); x.fillText('23:4' + (i % 10) + ':' + String(10 + i * 7 % 50), 176, 142);
  x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(244, 12, 5, 0, TAU); x.fill(); return ctex(c); }); }
// the hero CCTV frame: overhead of the dealer's hands at the felt turning one card. modes: 'tape' (playing, REC),
// 'paused' (frozen, PAUSED, a yellow ZOOM box round the card and an inset of the card's edge), 'zoom' (the card fills
// the screen). o: { felt, color, rotate: 0..1 (overrides the turn), cam: 'CAM 14', tc: base seconds }
export function drawHero(x, t = 0, mode = 'tape', o = {}) {
  const w = x.canvas.width, h = x.canvas.height, felt = o.felt || '#1f8a52', col = o.color || '#5b2a86', r = K.rng(Math.floor(t * 12) + 7);
  const turn = o.rotate ?? (mode === 'tape' ? (() => { const u = (t % 4) / 4; const v = Math.max(0, Math.min(1, (u - 0.2) / 0.5)); return v * v * (3 - 2 * v); })() : 1);
  x.save(); x.fillStyle = '#0a0c10'; x.fillRect(0, 0, w, h);
  const scene = (zoom, cx, cy) => { x.save(); x.translate(w / 2, h / 2); x.scale(zoom, zoom); x.translate(-cx, -cy);
    const g = x.createRadialGradient(w / 2, h * 0.45, 40, w / 2, h / 2, w * 0.7); g.addColorStop(0, sh(felt, 1.1)); g.addColorStop(1, sh(felt, 0.7)); x.fillStyle = g; x.fillRect(-w, -h, 3 * w, 3 * h);
    x.strokeStyle = 'rgba(246,232,184,.75)'; x.lineWidth = 5; x.beginPath(); x.ellipse(w / 2, -h * 0.1, w * 0.62, h * 0.92, 0, 0.15, Math.PI - 0.15); x.stroke();
    x.strokeRect(w * 0.18, h * 0.44, w * 0.26, h * 0.34); x.strokeRect(w * 0.56, h * 0.44, w * 0.26, h * 0.34); x.fillStyle = 'rgba(246,232,184,.75)'; x.font = SERIF(h * 0.05); x.textAlign = 'center'; x.fillText('PLAYER', w * 0.31, h * 0.83); x.fillText('BANKER', w * 0.69, h * 0.83);
    // chip tray along the top (dealer side)
    x.fillStyle = '#16141c'; x.fillRect(w * 0.28, 0, w * 0.44, h * 0.12); for (let i = 0; i < 10; i++) { x.fillStyle = CHIPS[[0, 0, 1, 1, 2, 2, 3, 3, 4, 5][i]][0]; x.fillRect(w * 0.29 + i * w * 0.043, h * 0.01, w * 0.035, h * 0.1); }
    // the card being turned, between the dealer's hands
    const cw = w * 0.11, cl = cw * 1.4, ccx = w * 0.5, ccy = h * 0.42; x.save(); x.translate(ccx, ccy); x.rotate(turn * Math.PI); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 16; x.fillStyle = '#fff'; x.fillRect(-cw / 2, -cl / 2, cw, cl); x.shadowBlur = 0;
    x.translate(-cw / 2, -cl / 2); drawCardBack(x, cw, cl, { color: col }); x.restore();
    // dealer's arms from the top edge: black vest sleeves, white cuffs, hands at the card's short ends
    for (const sd of [-1, 1]) { const a = turn * Math.PI, hx2 = ccx + Math.sin(a) * cl * 0.55 * sd, hy2 = ccy - Math.cos(a) * cl * 0.55 * sd;
      x.strokeStyle = '#1c1a24'; x.lineWidth = w * 0.07; x.lineCap = 'round'; x.beginPath(); x.moveTo(w / 2 + sd * w * 0.22, -h * 0.05); x.quadraticCurveTo(w / 2 + sd * w * 0.2, h * 0.2, hx2 + sd * w * 0.02, hy2 - h * 0.06); x.stroke();
      x.strokeStyle = '#f2eee6'; x.lineWidth = w * 0.072; x.beginPath(); x.moveTo(hx2 + sd * w * 0.03, hy2 - h * 0.09); x.lineTo(hx2 + sd * w * 0.02, hy2 - h * 0.06); x.stroke();
      x.fillStyle = '#e8c4a4'; x.beginPath(); x.ellipse(hx2, hy2, w * 0.034, w * 0.028, a, 0, TAU); x.fill(); x.fillStyle = '#d8b090'; for (let f = 0; f < 3; f++) { x.beginPath(); x.ellipse(hx2 - sd * w * 0.02 + f * w * 0.012 - w * 0.012, hy2 + w * 0.024, w * 0.007, w * 0.016, 0, 0, TAU); x.fill(); } }
    x.restore(); return { ccx, ccy, cw, cl }; };
  const zoomK = mode === 'zoom' ? 2.4 : 1, info = scene(zoomK, mode === 'zoom' ? w * 0.5 : w / 2, mode === 'zoom' ? h * 0.42 : h / 2);
  // CCTV grade: desaturated cool cast, scanlines, noise, vignette
  x.fillStyle = 'rgba(40,90,120,.18)'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, y, w, 2); }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.08})`; x.fillRect(r() * w, r() * h, 2, 2); }
  const vg = x.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = vg; x.fillRect(0, 0, w, h);
  if (mode === 'paused') { const bw = info.cl * 1.25, bx = info.ccx - bw / 2, by = info.ccy - bw / 2; x.strokeStyle = '#ffe040'; x.lineWidth = 6; x.setLineDash([22, 12]); x.strokeRect(bx, by, bw, bw); x.setLineDash([]);
    const iw = w * 0.3, ih = h * 0.42, ix = w - iw - w * 0.03, iy = h * 0.14; x.fillStyle = '#ffe040'; x.fillRect(ix - 6, iy - 6, iw + 12, ih + 12); x.save(); x.beginPath(); x.rect(ix, iy, iw, ih); x.clip(); x.translate(ix, iy);
    const sub = canvas(Math.round(iw), Math.round(ih)); drawEdgeCloseup(sub.getContext('2d'), sub.width, sub.height, (o.rotated ?? true), 1, { felt, color: col, label: false }); x.drawImage(sub, 0, 0); x.restore();
    x.strokeStyle = '#ffe040'; x.lineWidth = 4; x.beginPath(); x.moveTo(bx + bw, by); x.lineTo(ix - 6, iy + ih + 6); x.stroke();
    x.fillStyle = '#ffe040'; x.font = MONO(h * 0.07, 800); x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText('ZOOM 4X', ix, iy + ih + 14); }
  // OSD text
  const tc = (o.tc ?? 8464) + (mode === 'tape' ? t : 0), hh = Math.floor(tc / 3600) % 24, mm = Math.floor(tc / 60) % 60, ss = Math.floor(tc) % 60, ff = Math.floor((tc % 1) * 30);
  x.font = MONO(Math.round(h * 0.055), 800); x.textBaseline = 'top'; x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.strokeStyle = 'rgba(0,0,0,.8)'; x.lineWidth = 6;
  const txt = (s, X, Y) => { x.strokeText(s, X, Y); x.fillText(s, X, Y); };
  txt(o.cam || 'CAM 14  BACCARAT 3', w * 0.03, h * 0.03);
  txt([hh, mm, ss].map(v => String(v).padStart(2, '0')).join(':') + ':' + String(ff).padStart(2, '0'), w * 0.03, h * 0.9);
  x.textAlign = 'right';
  if (mode === 'tape') { if (Math.floor(t * 2) % 2 === 0) { x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(w * 0.84, h * 0.03 + h * 0.028, h * 0.025, 0, TAU); x.fill(); } x.fillStyle = '#ffffff'; txt('REC', w * 0.97, h * 0.03); txt('\u25B6 PLAY', w * 0.97, h * 0.9); }
  else { x.fillStyle = '#ffe040'; txt(mode === 'zoom' ? 'ZOOM 4X' : '\u275A\u275A PAUSED', w * 0.97, h * 0.03); x.fillStyle = '#ffffff'; txt('\u275A\u275A', w * 0.97, h * 0.9); }
  x.restore();
}
export function buildSurveillance(T3, opts = {}) {
  init(T3); const M = mats('atlantic'), root = new THREE.Group(); root.name = 'surveillance'; const k = makeKit(THREE, root), W = 8, ZB = -3, ZF = 3.4, H = 3.0, out = glowOut(), skip = [], UPD = [];
  const sunDir = (opts.sunDir || new THREE.Vector3(0.25, 0.5, -0.83)).clone().normalize();
  const S = (o) => new THREE.MeshStandardMaterial({ roughness: 0.7, ...o });
  const panelT = K.paint(THREE, 512, 512, (x, hx, w, h) => { const b = '#3a4a66'; x.fillStyle = b; x.fillRect(0, 0, w, h); const r = K.rng(4); K.blotch(x, w, h, r, 40, [sh(b, 0.9), sh(b, 1.1)], 0.05, 0.1, 20, 80);
    x.fillStyle = sh(b, 0.7); hx.fillStyle = '#404040'; for (const u of [0, w / 2]) { x.fillRect(u, 0, 8, h); hx.fillRect(u, 0, 10, h); } for (const v of [0, h / 2]) { x.fillRect(0, v, w, 8); hx.fillRect(0, v, w, 10); }
    for (let i = 0; i < 4000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? 150 : 110},0,0,.4)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.4 });
  const carpT = K.paint(THREE, 256, 256, (x, hx, w, h) => { const b = '#2e3a52'; x.fillStyle = b; x.fillRect(0, 0, w, h); const r = K.rng(8); for (let i = 0; i < 3000; i++) { x.fillStyle = r() < 0.5 ? sh(b, 0.85) : sh(b, 1.15); x.fillRect(r() * w, r() * h, 2, 2); }
    x.strokeStyle = sh(b, 0.75); x.lineWidth = 3; x.strokeRect(0, 0, w, h); hx.strokeStyle = '#505050'; hx.lineWidth = 4; hx.strokeRect(0, 0, w, h); }, { strength: 1 });
  const SM = { panel: S({ map: panelT.map, normalMap: panelT.normalMap, normalScale: NS(), roughness: 0.9 }), carpet: S({ map: carpT.map, normalMap: carpT.normalMap, normalScale: NS(), roughness: 0.95 }),
    desk: S({ color: '#4a5468', roughness: 0.35, metalness: 0.2 }), deskTop: S({ map: lacquerTex('#2e3440').map, roughness: 0.3 }), bezel: S({ color: '#1e2128', roughness: 0.4 }), ceil: S({ color: '#56607a', roughness: 0.9 }),
    chair: S({ color: '#2c3a5a', roughness: 0.8 }), plastic: S({ color: '#24262e', roughness: 0.5 }), key: S({ color: '#d8dce4', roughness: 0.5 }), mug: S({ color: '#d8402a', roughness: 0.4 }), mug2: S({ color: '#f2efe8', roughness: 0.4 }),
    paper: S({ color: '#f6f2e6', roughness: 0.9 }), binder: S({ color: '#2a6ad8', roughness: 0.6 }), binder2: S({ color: '#e8b020', roughness: 0.6 }), rack: S({ color: '#2a2e38', roughness: 0.4, metalness: 0.3 }),
    lampShade: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd890').multiplyScalar(1.3) }), led: new THREE.MeshBasicMaterial({ color: new THREE.Color('#40e8ff').multiplyScalar(1.4) }),
    ledG: new THREE.MeshBasicMaterial({ color: new THREE.Color('#40ff80').multiplyScalar(1.4) }), ledR: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff3040').multiplyScalar(1.4) }), downl: new THREE.MeshBasicMaterial({ color: new THREE.Color('#d8ecff').multiplyScalar(1.1) }) };
  // shell
  k.box(W, 0.1, ZF - ZB, SM.carpet, 0, -0.05, (ZF + ZB) / 2, { r: 0, uv: 0.6, cls: 'silhouette', cast: false }); k.box(W, 0.1, ZF - ZB, SM.ceil, 0, H + 0.05, (ZF + ZB) / 2, { r: 0, cast: false, cls: 'silhouette' });
  const gB = k.group(0, 0, ZB, 0); slab(k, gB, -W / 2, W / 2, 0, H, SM.panel, 0.3, 1.0);
  for (const sd of [-1, 1]) { const g = k.group(sd * W / 2, 0, (ZF + ZB) / 2, -sd * Math.PI / 2); slab(k, g, -(ZF - ZB) / 2 - 0.3, (ZF - ZB) / 2 + 0.3, 0, H, SM.panel, 0.3, 1.0); }
  { const g = k.group(0, 0, ZF, Math.PI); slab(k, g, -W / 2, W / 2, 0, H, SM.panel, 0.3, 1.0); }
  for (const x of [-2.4, 0, 2.4]) for (const z of [-1.4, 1.4]) { k.cyl(0.12, 0.12, 0.02, SM.downl, x, H - 0.01, z, { seg: 16, cast: false, ink: 'none' }); }
  // monitor wall: a 7 x 4 grid of CCTV monitors with the hero monitor (16:9, 1.6 x 0.9) in front of the centre
  const HW = 1.66, HH = 0.94, HY = 1.62, HZ = ZB + 0.16, mons = [];
  { const cols = 7, rows = 4, pw = 0.7, ph = 0.44, x0 = -(cols - 1) / 2 * pw, y0 = 0.95; k.box(cols * pw + 0.2, rows * ph + 0.16, 0.12, SM.bezel, 0, y0 + (rows - 1) / 2 * ph, ZB + 0.06, { r: 0.01, cast: false });
    let n = 0; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = x0 + i * pw, y = y0 + j * ph; if (Math.abs(x) < HW / 2 + 0.05 && y > HY - HH / 2 - 0.25 && y < HY + HH / 2 + 0.2) continue;
      k.box(pw - 0.03, ph - 0.03, 0.05, SM.bezel, x, y, ZB + 0.14, { r: 0.008, cast: false }); const m = k.mesh(new THREE.PlaneGeometry(pw - 0.08, ph - 0.08), new THREE.MeshBasicMaterial({ map: cctvTex(n++), color: new THREE.Color(1.05, 1.1, 1.15) }), x, y, ZB + 0.168, { cast: false, ink: 'none' }); m.userData.inkClass = 'hidden'; mons.push(m); } }
  const hc = canvas(1024, 576), hx = hc.getContext('2d'), ht = ctex(hc), hm = new THREE.MeshBasicMaterial({ map: ht, color: new THREE.Color(1.12, 1.12, 1.12) });
  k.box(HW + 0.1, HH + 0.1, 0.08, SM.bezel, 0, HY, HZ, { r: 0.015, cast: false, keep: true }); k.box(0.3, 0.03, 0.06, SM.led, 0, HY - HH / 2 - 0.035, HZ + 0.03, { r: 0.005, ink: 'none', cast: false });
  const hero = new THREE.Mesh(new THREE.PlaneGeometry(HW, HH), hm); hero.position.set(0, HY, HZ + 0.042); hero.userData.keep = true; hero.userData.inkClass = 'hidden'; hero.name = 'heroMonitor'; root.add(hero);
  // console desk (two operators), keyboards, jog-shuttle, desk monitors, lamps, mugs, binders
  const DZ = -1.35, DW = 3.4, DT = 0.76, desk = k.group(0, 0, DZ, 0); desk.name = 'desk';
  k.box(DW, 0.06, 0.95, SM.deskTop, 0, DT, 0, { p: desk, r: 0.02 }); k.box(DW, 0.66, 0.08, SM.desk, 0, 0.36, -0.42, { p: desk, r: 0.01 }); for (const sd of [-1, 1]) k.box(0.08, 0.72, 0.9, SM.desk, sd * (DW / 2 - 0.05), 0.36, 0, { p: desk, r: 0.01 });
  k.box(DW, 0.02, 0.02, SM.led, 0, DT - 0.04, 0.475, { p: desk, r: 0, ink: 'none', cast: false });
  // raised back shelf with small desktop monitors
  k.box(DW, 0.22, 0.3, SM.desk, 0, DT + 0.14, -0.3, { p: desk, r: 0.02 });
  const seatX = [-0.85, 0.85];
  seatX.forEach((sx, si) => { const kb = k.group(sx, DT + 0.03, 0.12, 0, desk); k.box(0.46, 0.025, 0.16, SM.plastic, 0, 0.012, 0, { p: kb, r: 0.006 }); for (let r2 = 0; r2 < 4; r2++) for (let c2 = 0; c2 < 12; c2++) k.box(0.03, 0.01, 0.03, SM.key, -0.19 + c2 * 0.035, 0.029, -0.055 + r2 * 0.036, { p: kb, r: 0.003, ink: 'none', cast: false });
    k.box(0.06, 0.02, 0.1, SM.plastic, 0.32, 0.01, 0.02, { p: kb, r: 0.01 });
    for (const dm of [-0.32, 0.32]) { const mg = k.group(sx + dm, DT + 0.25, -0.3, -dm * 0.4, desk); k.box(0.54, 0.34, 0.04, SM.bezel, 0, 0.2, 0, { p: mg, r: 0.008 }); k.box(0.06, 0.12, 0.04, SM.bezel, 0, 0.0, -0.03, { p: mg, r: 0.005 });
      const m = k.mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ map: cctvTex(20 + si * 2 + (dm > 0 ? 1 : 0)), color: new THREE.Color(1.05, 1.1, 1.15) }), 0, 0.2, 0.022, { p: mg, cast: false, ink: 'none' }); m.userData.inkClass = 'hidden'; }
    // desk lamp (warm) at the outer end
    const lx = sx + (si ? 0.62 : -0.62), lg = k.group(lx, DT + 0.03, 0.05, si ? -0.5 : 0.5, desk); k.cyl(0.08, 0.09, 0.03, SM.plastic, 0, 0.015, 0, { p: lg, seg: 16 }); k.tube([[0, 0.02, 0], [0, 0.3, -0.05], [0, 0.42, 0.12]], 0.012, SM.plastic, { p: lg, segs: 10, radial: 6 });
    k.lathe([[0.02, 0], [0.05, 0.02], [0.09, 0.1], [0.0, 0.1]], SM.plastic, 0, 0.36, 0.16, { p: lg, seg: 14, rot: [Math.PI, 0, 0] }); k.cyl(0.07, 0.07, 0.01, SM.lampShade, 0, 0.27, 0.16, { p: lg, seg: 14, ink: 'none', cast: false }); halo(k, lg, 0, 0.24, 0.16, M, out, 0.5);
    const L = new THREE.PointLight('#ffc888', 2.2, 3.5, 1.4); L.position.set(0, 0.2, 0.2); L.userData.k = 2.6; lg.add(L); out.lamps.push(L);
    k.lathe([[0, 0], [0.045, 0], [0.048, 0.1], [0, 0.1]], si ? SM.mug2 : SM.mug, sx + (si ? -0.38 : 0.4), DT + 0.03, 0.3, { p: desk, seg: 14 });
    k.box(0.21, 0.004, 0.3, SM.paper, sx + (si ? 0.42 : -0.42), DT + 0.032, 0.24, { p: desk, r: 0, rot: [0, 0.2, 0], ink: 'none' }); });
  // jog-shuttle tape console between the operators
  const jog = k.group(0, DT + 0.03, 0.1, 0, desk); jog.name = 'jog'; jog.userData.keep = true;
  { k.box(0.5, 0.06, 0.34, SM.plastic, 0, 0.03, 0, { p: jog, r: 0.012 }); const ring = k.cyl(0.1, 0.1, 0.03, SM.rack, 0.1, 0.07, 0.03, { p: jog, seg: 28 }); ring.name = 'shuttle';
    const wheel = k.cyl(0.075, 0.075, 0.04, SM.bezel, 0.1, 0.08, 0.03, { p: jog, seg: 28 }); wheel.name = 'jogWheel'; k.cyl(0.012, 0.012, 0.03, SM.key, 0.1 + 0.045, 0.1, 0.03, { p: jog, seg: 8 }).userData.spin = true;
    const bm = [SM.ledR, SM.ledG, SM.led, SM.key, SM.key, SM.key]; for (let i = 0; i < 6; i++) k.box(0.04, 0.018, 0.03, bm[i], -0.19 + (i % 3) * 0.055, 0.068, -0.08 + Math.floor(i / 3) * 0.06, { p: jog, r: 0.004, ink: 'none' });
    const lc = canvas(256, 80), lcx = lc.getContext('2d'); lcx.fillStyle = '#0c2a20'; lcx.fillRect(0, 0, 256, 80); lcx.fillStyle = '#7cf0a0'; lcx.font = MONO(30, 800); lcx.textBaseline = 'middle'; lcx.fillText('\u25B6 x1  02:21:04', 10, 42);
    const scr = k.mesh(new THREE.PlaneGeometry(0.2, 0.06).rotateX(-Math.PI / 2 + 0.3), new THREE.MeshBasicMaterial({ map: ctex(lc), color: new THREE.Color(1.2, 1.2, 1.2) }), -0.13, 0.068, 0.1, { p: jog, cast: false, ink: 'none' }); scr.userData.inkClass = 'hidden'; }
  // binders, phone, server rack with LEDs, wall clock, a door with a keypad
  for (let i = 0; i < 5; i++) k.box(0.06, 0.3, 0.26, i % 2 ? SM.binder : SM.binder2, 1.25 + i * 0.065, DT + 0.18 + 0.22, -0.3, { p: desk, r: 0.008 });
  { const ph = k.group(-1.35, DT + 0.03, -0.05, 0.4, desk); k.box(0.2, 0.05, 0.22, SM.plastic, 0, 0.025, 0, { p: ph, r: 0.02 }); k.box(0.22, 0.04, 0.06, SM.plastic, 0, 0.07, -0.06, { p: ph, r: 0.02 }); }
  { const rk = k.group(3.3, 0, -2.3, -0.3); k.box(0.65, 2.0, 0.7, SM.rack, 0, 1.0, 0, { p: rk, r: 0.02 }); for (let i = 0; i < 9; i++) { k.box(0.56, 0.16, 0.02, SM.bezel, 0, 0.3 + i * 0.19, 0.355, { p: rk, r: 0.005 }); for (let j = 0; j < 4; j++) k.box(0.016, 0.016, 0.01, [SM.ledG, SM.led, SM.ledG, SM.ledR][(i + j) % 4], -0.22 + j * 0.035, 0.3 + i * 0.19, 0.37, { p: rk, r: 0, ink: 'none', cast: false }); } }
  { const cl = k.group(-2.6, 2.55, ZB + 0.02, 0); k.cyl(0.18, 0.18, 0.04, SM.key, 0, 0, 0.02, { p: cl, rot: [Math.PI / 2, 0, 0], seg: 28 }); const cc = canvas(128, 128), cx2 = cc.getContext('2d'); cx2.fillStyle = '#ff4040'; cx2.font = MONO(34, 800); cx2.textAlign = 'center'; cx2.fillStyle = '#101010'; cx2.fillRect(0, 0, 128, 128); cx2.fillStyle = '#ff4040'; cx2.fillText('02:21', 64, 76);
    k.mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: ctex(cc), color: new THREE.Color(1.3, 1.3, 1.3) }), 0, 0, 0.045, { p: cl, cast: false, ink: 'none' }).userData.inkClass = 'hidden'; }
  { const dr = k.group(-W / 2 + 0.02, 0, 1.6, Math.PI / 2); k.box(1.0, 2.15, 0.06, SM.desk, 0, 1.075, 0.03, { p: dr, r: 0.01 }); k.box(0.1, 0.16, 0.03, SM.plastic, 0.62, 1.25, 0.04, { p: dr, r: 0.008 }); k.box(0.05, 0.02, 0.02, SM.ledR, 0.62, 1.31, 0.06, { p: dr, r: 0, ink: 'none' }); k.box(0.14, 0.03, 0.06, SM.key, -0.36, 1.05, 0.08, { p: dr, r: 0.01 }); }
  // whiteboard with a seat chart, a cork board with photos
  { const wb = canvas(512, 320), wx = wb.getContext('2d'); wx.fillStyle = '#f4f6f8'; wx.fillRect(0, 0, 512, 320); wx.strokeStyle = '#2a4ad8'; wx.lineWidth = 5; wx.beginPath(); wx.ellipse(256, 120, 180, 90, 0, 0, Math.PI); wx.stroke(); wx.fillStyle = '#d82a2a'; wx.font = SANS(30, 800); wx.fillText('BACC 3', 200, 60); for (let i = 0; i < 7; i++) { const a = 0.25 + i * 0.44; wx.fillStyle = i === 2 || i === 3 ? '#d82a2a' : '#2a4ad8'; wx.beginPath(); wx.arc(256 + Math.cos(a) * 200, 120 + Math.sin(a) * 110, 14, 0, TAU); wx.fill(); }
    wx.strokeStyle = '#2a2a2a'; wx.lineWidth = 3; for (let i = 0; i < 3; i++) { wx.beginPath(); wx.moveTo(40, 270 + i * 16); wx.lineTo(300 - i * 40, 270 + i * 16); wx.stroke(); }
    const gL = k.group(W / 2, 0, 0.4, -Math.PI / 2); k.box(1.6, 1.0, 0.04, SM.key, 0, 1.75, 0.02, { p: gL, r: 0.01 }); k.mesh(new THREE.PlaneGeometry(1.5, 0.92), S({ map: ctex(wb), roughness: 0.5 }), 0, 1.75, 0.045, { p: gL, cast: false, ink: 'none' }); }
  // two office chairs (five-star base), facing the wall (-z)
  const seats = seatX.map((sx) => { const cg = k.group(sx, 0, DZ + 0.95, Math.PI); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.3, 0.035, 0.05, SM.plastic, Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, { p: cg, r: 0.01, rot: [0, -a, 0] }); k.sph(0.03, SM.plastic, Math.cos(a) * 0.3, 0.03, Math.sin(a) * 0.3, { p: cg, seg: 8 }); }
    k.cyl(0.03, 0.03, 0.38, SM.rack, 0, 0.26, 0, { p: cg, seg: 10 }); k.box(0.5, 0.09, 0.48, SM.chair, 0, 0.5, 0.0, { p: cg, r: 0.04 }); k.box(0.46, 0.6, 0.08, SM.chair, 0, 0.92, -0.26, { p: cg, r: 0.04, rot: [-0.1, 0, 0] }); k.box(0.06, 0.25, 0.04, SM.plastic, 0, 0.6, -0.24, { p: cg, r: 0.01 });
    for (const sd of [-1, 1]) k.box(0.05, 0.04, 0.3, SM.plastic, sd * 0.27, 0.7, 0.0, { p: cg, r: 0.01 });
    return { p: [sx, 0, +(DZ + 0.95).toFixed(3)], ry: Math.PI, seatY: 0.55 }; });
  // a cool fill from the monitor wall
  const wl = new THREE.PointLight('#7ad0ff', 3, 7, 1.3); wl.position.set(0, 1.7, ZB + 1.0); wl.userData.k = 3; root.add(wl); out.lamps.push(wl);
  if (opts.merge !== false) mergeStatic(THREE, root);
  root.traverse((q) => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.push(q); if (q.isSprite) skip.push(q); });
  const jogWheel = jog.getObjectByName('jogWheel');
  const setHero = (t = 0, mode = 'tape', o = {}) => { drawHero(hx, t, mode, o); ht.needsUpdate = true; };
  setHero(0, 'tape');
  root.userData = { kind: 'surveillance', size: { W, D: ZF - ZB, H }, sunDir, light: LIGHT.surveillance, lamps: out.lamps, glows: out, skipTone: skip,
    anchors: { seats, standBehind: { p: [0.0, 0, +(DZ + 1.75).toFixed(3)], ry: Math.PI } },
    cams: { wall: { p: [0.05, 2.55, 1.7], l: [0, 1.6, ZB], fov: 50 }, heroMonitor: { p: [0, HY - 0.05, HZ + 2.55], l: [0, HY - 0.02, HZ], fov: 60 },
      operatorFace: { p: [-0.6, 1.78, -2.45], l: [seatX[0], 1.22, DZ + 0.95], fov: 34 }, wide: { p: [3.3, 2.5, 3.1], l: [-0.4, 1.2, -1.6], fov: 52 },
      jog: { p: [0.45, DT + 0.75, DZ + 0.85], l: [0.02, DT + 0.06, DZ + 0.08], fov: 38 } },
    props: { hero, desk, jog, monitors: mons }, hero: { canvas: hc, ctx: hx, tex: ht, mesh: hero },
    drawHero, setHero, jog: (kk) => { if (jogWheel) jogWheel.rotation.y = kk * TAU; },
    update: (t) => UPD.forEach(f => f(t)) };
  return root;
}
