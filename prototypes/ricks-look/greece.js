// Greek sets for the Ricks look (the 1920 monkey-bite Short: King Alexander, Tatoi, Athens, Anatolia, Churchill).
// Same kit as interiors.js / period.js / polar.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled
// shapes with baked ink normals (interiors.js makeKit), faceted foliage clumps (inkClass 'silhouette'), MeshStandard
// materials that tone.js wraps. 1 unit = 1 m, y up, origin at the ground centre. Every builder returns a THREE.Group with
//   userData.marks   named Vector3s (world = local while the group sits at the origin)
//   userData.cams    { name: { p, l } } portrait 1080x1920, fov 38-40
//   userData.update(t[, o])  animation (water, flags, fire, smoke, germs); call every frame
//   userData.skipTone   objects to pass to TN.wrapScene({ skip }) (water, glows, flames, backdrop)
//   userData.fog        [colour, near, far] for scene.fog
// Interiors (sickroom, churchillStudy) also carry userData.light (tone.js preset, INT.LIGHT style), userData.sunDir
// (aim the sun along it; do not use the per-shot sun cheat indoors) and userData.lamps (PointLights, intensity =
// light.env.lamps * l.userData.k), like interiors.js palace().
//
//   import * as GR from '../../prototypes/ricks-look/greece.js';
//   const G = GR.tatoiGarden(THREE, {});   Tatoi royal estate, early autumn. The avenue runs along z toward the palace (-z).
//     marks: path { start, end } (king walks start -> end, toward the palace), fight (open gravel rondel, 4 m clear),
//            perch (foot of the monkey pole), perchTop (the upper platform), bench (seat front centre; seat y = .45,
//            facing +x), steward (by the perch), servants [3] (+ servantFace) at the terrace steps, fountain, vines (a
//            point under the pergola)
//     cams:  wide, path (low, behind the king), fight (MS on the rondel), perch (monkey pole and hut), palace (up the
//            avenue to the facade), vines (under the pergola)
//   const R = GR.sickroom(THREE, {});      the king's bedroom (8 x 7 x 4.8 m), window wall at x = -4 (sun comes in there)
//     marks: bed (hips of a character lying on his back, head toward -z), bedHead (pillow point: y = head height),
//            bedYaw (lying character's yaw), doctors [3] (+ doctorFace yaw), door, window, table (bedside table top)
//     cams:  wide, bed (MS over the bed), door (from the door side), table (insert on basin, bottles, bandages)
//     userData.footParts: footboard + foot posts (unmerged); update() shows them, a shot may hide them after it
//   const A = GR.athensStreet(THREE, {});  Athens, November 1920, election day. The street runs along z; Acropolis at -z.
//     marks: crowd [12] (+ crowdFace), table (official behind the polling table), ballot (box top), kiosk, balcony
//            (standing spot on a first-floor balcony, y = floor), seller (newspaper seller)
//     cams:  wide, crowd, table, acropolis
//   const N = GR.anatoliaRetreat(THREE, {});  dry Anatolian hills, summer 1922; userData.heightAt(x, z)
//     marks: road [8] (points along the road, nearest first), cart, gun, smoke [4] (column bases for fx smoke)
//     cams:  wide, road, aerial
//   const C = GR.churchillStudy(THREE, {});   English study, 1929 (7 x 6 x 4 m), window at x = -3.5
//     marks: desk (chair spot behind the desk, facing +z), page (point on the manuscript), fire (hearth centre),
//            armchair, globe
//     cams:  wide, desk, page (top-down insert on the manuscript)
//   const D = GR.germDiagram(THREE, {});      stylised skin cut-away; D.userData.update(t, { k }) with k 0..1:
//            germs enter through the bite (0-.3), multiply (.3-.6), stream along inside the vessel (.6-1); the skin
//            round the bite reddens with k. Brings its own backdrop (in skipTone). marks: bite, vessel; cams: wide, bite

import * as K from './kit.js';
import * as INT from './interiors.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as NAT from './nature.js';

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 5.1, y * 2.03 + 1.7) * 0.3 + vnoise(x * 4.1 + 9.2, y * 4.1 + 3.3) * 0.15;
const wrapAt = (w, h, u, v, s, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const a = u + dx, b = v + dy; if (a + s < 0 || a - s > w || b + s < 0 || b - s > h) continue; f(a, b); } };

// ---------------------------------------------------------------- textures -----------------------------------------
function gravelTex(T, base = '#dcc9a2') { return cache(T, 'gravel' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#606060'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 50, [sh(base, 0.86), sh(base, 1.08), 'rgb(200,170,130)'], 0.08, 0.16, 20, 80);
  for (let i = 0; i < 2600; i++) { const u = r() * w, v = r() * h, s = 2 + r() * 4.5, c = K.jitter(base, 0.72 + r() * 0.45, (r() - 0.5) * 30);
    wrapAt(w, h, u, v, s, (p, q) => { x.fillStyle = sh('#5a4a3a', 1); x.globalAlpha = 0.35; x.beginPath(); x.ellipse(p + 1, q + 1.4, s, s * 0.75, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
      x.fillStyle = c; x.beginPath(); x.ellipse(p, q, s, s * 0.75, r() * 3, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,250,240,.35)'; x.beginPath(); x.ellipse(p - s * 0.3, q - s * 0.3, s * 0.4, s * 0.25, 0, 0, TAU); x.fill();
      hx.fillStyle = `rgb(${150 + Math.round(r() * 80)},0,0)`; hx.beginPath(); hx.ellipse(p, q, s, s * 0.75, 0, 0, TAU); hx.fill(); }); } }, { strength: 1.8, blur: 0.8 })); }
function lawnTex(T, base = '#6aa83a') { return cache(T, 'lawn' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 70, [sh(base, 0.82), sh(base, 1.12), 'rgb(160,170,70)'], 0.1, 0.2, 20, 90);
  for (let i = 0; i < 5200; i++) { const u = r() * w, v = r() * h, l = 4 + r() * 7, a = -Math.PI / 2 + (r() - 0.5) * 0.9, lt = r() < 0.5;
    x.strokeStyle = lt ? rgba(sh(base, 1.25, 10), 0.55) : rgba(sh(base, 0.7), 0.5); x.lineWidth = 1.6; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke();
    hx.strokeStyle = lt ? '#b0b0b0' : '#404040'; hx.lineWidth = 1.6; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); hx.stroke(); }
  for (let i = 0; i < 30; i++) { x.fillStyle = ['#fff6e0', '#ffd84a', '#f0a0c0'][i % 3]; x.beginPath(); x.arc(r() * w, r() * h, 2.2, 0, TAU); x.fill(); } }, { strength: 1.4 })); }
function dirtTex(T, base = '#d2a868') { return cache(T, 'dirt' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(11); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 90, [sh(base, 0.8), sh(base, 1.1), 'rgb(190,150,90)', 'rgb(160,150,90)'], 0.08, 0.18, 14, 90);
  for (let i = 0; i < 900; i++) { const u = r() * w, v = r() * h, s = 1.5 + r() * 3.5; x.fillStyle = K.jitter(base, 0.6 + r() * 0.6, 0); x.beginPath(); x.ellipse(u, v, s, s * 0.7, r() * 3, 0, TAU); x.fill(); hx.fillStyle = '#c0c0c0'; hx.beginPath(); hx.arc(u, v, s, 0, TAU); hx.fill(); }
  for (let i = 0; i < 14; i++) { let u = r() * w, v = r() * h; x.strokeStyle = rgba(sh(base, 0.6), 0.5); x.lineWidth = 1.5; hx.strokeStyle = '#303030'; hx.lineWidth = 2.5; x.beginPath(); hx.beginPath(); x.moveTo(u, v); hx.moveTo(u, v);
    for (let k = 0; k < 6; k++) { u += (r() - 0.5) * 40; v += (r() - 0.5) * 40; x.lineTo(u, v); hx.lineTo(u, v); } x.stroke(); hx.stroke(); }
  for (let i = 0; i < 120; i++) { const u = r() * w, v = r() * h; x.strokeStyle = rgba('rgb(150,140,70)', 0.6); x.lineWidth = 1.2; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 10, v - 4 - r() * 6); x.stroke(); } } }, { strength: 1.5 })); }
// foliage: one solid colour with gentle lighter leaf-cluster patches (no dark multi-green camouflage blotches)
function foliageTex(T, base) { return cache(T, 'fol2' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(base.length * 7 + base.charCodeAt(2)); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const u = r() * w, v = r() * h, R = 40 + r() * 50; wrapAt(w, h, u, v, R * 1.3, (p, q) => { x.fillStyle = sh(base, 1.09 + r() * 0.05, 3); x.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + r() * 0.3, rr = R * (0.75 + r() * 0.3); x.lineTo(p + Math.cos(a) * rr, q + Math.sin(a) * rr * 0.8); } x.closePath(); x.fill();
    hx.fillStyle = '#b0b0b0'; hx.beginPath(); hx.ellipse(p, q, R * 0.9, R * 0.7, 0, 0, TAU); hx.fill(); }); } }, { strength: 0.8, blur: 2.5 })); }
function barkTex(T, base = '#6a4a34') { return cache(T, 'bark' + base, () => K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(13); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const u = r() * w, wd = 3 + r() * 8; x.fillStyle = rgba(r() < 0.5 ? sh(base, 0.65) : sh(base, 1.25), 0.55); hx.fillStyle = r() < 0.5 ? '#303030' : '#c8c8c8';
    let v = 0; while (v < h) { const l = 20 + r() * 60; x.fillRect(u + Math.sin(v * 0.03) * 3, v, wd, l); hx.fillRect(u + Math.sin(v * 0.03) * 3, v, wd, l); v += l + r() * 30; } } }, { strength: 2.0 })); }
function roofTex(T, base = '#c8643e') { return cache(T, 'roof' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(17), cols = 8, rows = 8, cw = w / cols, rh = h / rows;
  x.fillStyle = sh(base, 0.55); x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const u = i * cw, v = j * rh, c = K.jitter(base, 0.82 + r() * 0.3, (r() - 0.5) * 14);
    const g = x.createLinearGradient(u, 0, u + cw, 0); g.addColorStop(0, sh(c, 0.7)); g.addColorStop(0.35, sh(c, 1.18)); g.addColorStop(0.7, c); g.addColorStop(1, sh(c, 0.62)); x.fillStyle = g; x.beginPath(); x.roundRect(u + 2, v, cw - 4, rh + 4, 10); x.fill();
    x.fillStyle = 'rgba(40,20,10,.35)'; x.fillRect(u + 2, v + rh - 5, cw - 4, 5);
    const hg = hx.createLinearGradient(u, 0, u + cw, 0); hg.addColorStop(0, '#404040'); hg.addColorStop(0.5, '#f0f0f0'); hg.addColorStop(1, '#404040'); hx.fillStyle = hg; hx.fillRect(u + 2, v, cw - 4, rh); }
  K.blotch(x, w, h, r, 30, ['rgb(90,70,50)', 'rgb(230,200,160)'], 0.05, 0.12, 20, 80); }, { strength: 2.2 })); }
function stoneBlockTex(T, base = '#e6dac2') { return cache(T, 'ashlar' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(19), rows = 6, rh = h / rows; x.fillStyle = sh(base, 0.7); x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) { let u = (j % 2) * -60; while (u < w) { const bw = 90 + r() * 80, c = K.jitter(base, 0.9 + r() * 0.16, (r() - 0.5) * 8); x.fillStyle = c; x.fillRect(u + 2, j * rh + 2, bw - 4, rh - 4); K.blotch(x, w, h, r, 0, []); hx.fillStyle = '#d0d0d0'; hx.fillRect(u + 3, j * rh + 3, bw - 6, rh - 6); u += bw; } }
  K.blotch(x, w, h, r, 60, [sh(base, 0.85), sh(base, 1.08), 'rgb(170,160,130)'], 0.05, 0.12, 10, 60); }, { strength: 1.6 })); }
// handwritten manuscript page (Churchill): ruled lines of scribble, crossings-out, a heading
function manuscriptTex(T) { return cache(T, 'ms', () => K.paint(T, 512, 704, (x, hx, w, h) => { const r = K.rng(23); x.fillStyle = '#f6f0de'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 20, ['rgb(230,215,180)'], 0.1, 0.2, 30, 120);
  x.fillStyle = '#26314a'; x.font = 'italic 700 34px Georgia, serif'; x.fillText('The World Crisis', 70, 80); x.fillStyle = '#5a6278'; x.font = '24px Georgia, serif'; x.fillText('Chapter XIII', 70, 116);
  for (let L = 0; L < 18; L++) { const y = 160 + L * 29; let u = 60 + (L % 5 === 0 ? 30 : 0); const end = w - 50 - r() * 60; x.strokeStyle = '#2a3450'; x.lineWidth = 2.2;
    while (u < end) { const wl = 18 + r() * 50; x.beginPath(); x.moveTo(u, y); for (let s = 0; s < wl; s += 4) x.lineTo(u + s, y - 4 - Math.abs(Math.sin(s * 0.7 + L)) * 9 * (0.5 + r() * 0.5)); x.stroke(); u += wl + 9; }
    if (L === 9) { x.strokeStyle = '#2a3450'; x.lineWidth = 3; x.beginPath(); x.moveTo(140, y - 6); x.lineTo(330, y - 7); x.stroke(); } }
  x.strokeStyle = '#a02a2a'; x.lineWidth = 3; x.beginPath(); x.ellipse(250, 160 + 12 * 29 - 7, 120, 20, -0.02, 0, TAU); x.stroke(); }, { normal: false, floor: 0 })); }
// skin layers for the germ diagram: flat bright cartoon bands with soft painted detail
function fatTex(T) { return cache(T, 'fat', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(29); x.fillStyle = '#f6cf62'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 110; i++) { const u = r() * w, v = r() * h, s = 18 + r() * 22; wrapAt(w, h, u, v, s, (p, q) => { x.fillStyle = '#e8b440'; x.beginPath(); x.arc(p, q, s, 0, TAU); x.fill(); x.fillStyle = '#ffe48a'; x.beginPath(); x.arc(p - 2, q - 2, s - 4, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(p - s * 0.35, q - s * 0.35, s * 0.3, s * 0.18, -0.6, 0, TAU); x.fill(); const g = hx.createRadialGradient(p, q, 0, p, q, s); g.addColorStop(0, '#f0f0f0'); g.addColorStop(1, '#505050'); hx.fillStyle = g; hx.beginPath(); hx.arc(p, q, s, 0, TAU); hx.fill(); }); } }, { strength: 2.0 })); }
function muscleTex(T) { return cache(T, 'muscle', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = '#c8323a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let v = 0; v < h; v += 14 + r() * 8) { x.fillStyle = rgba(r() < 0.5 ? 'rgb(230,80,80)' : 'rgb(150,30,40)', 0.6); x.fillRect(0, v, w, 6); hx.fillStyle = '#d8d8d8'; hx.fillRect(0, v, w, 8); x.fillStyle = 'rgba(255,170,160,.35)'; x.fillRect(0, v, w, 2); } }, { strength: 1.8 })); }
function skinTex(T) { return cache(T, 'skin', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(37); x.fillStyle = '#f2a890'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 50, ['rgb(235,150,130)', 'rgb(250,190,170)'], 0.15, 0.3, 20, 70);
  for (let i = 0; i < 40; i++) { const u = r() * w, v = r() * h; x.strokeStyle = 'rgba(200,110,100,.45)'; x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + 20, v + (r() - 0.5) * 20, u + 40 + r() * 30, v + (r() - 0.5) * 10); x.stroke(); hx.strokeStyle = '#404040'; hx.lineWidth = 3; hx.beginPath(); hx.moveTo(u, v); hx.quadraticCurveTo(u + 20, v, u + 50, v); hx.stroke(); }
  for (let i = 0; i < 200; i++) { const u = r() * w, v = r() * h; x.fillStyle = 'rgba(190,100,90,.5)'; x.beginPath(); x.arc(u, v, 1.8, 0, TAU); x.fill(); hx.fillStyle = '#202020'; hx.beginPath(); hx.arc(u, v, 2.2, 0, TAU); hx.fill(); } }, { strength: 1.4 })); }
function germTex(T) { return cache(T, 'germ', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), r = K.rng(41); x.fillStyle = '#6ad04a'; x.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 26; i++) { x.fillStyle = r() < 0.5 ? '#3f9a2a' : '#a8ec6a'; x.beginPath(); x.arc(r() * 256, 16 + r() * 96, 4 + r() * 6, 0, TAU); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }); }
function greekFlagTex(T) { return cache(T, 'grflag', () => { const c = document.createElement('canvas'); c.width = 540; c.height = 360; const x = c.getContext('2d'), sH = 40, blue = '#0d5eaf';
  for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#f6f4ee' : blue; x.fillRect(0, i * sH, 540, sH); } x.fillStyle = blue; x.fillRect(0, 0, 200, 200); x.fillStyle = '#f6f4ee'; x.fillRect(80, 0, 40, 200); x.fillRect(0, 80, 200, 40);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }); }
// election posters: 'royal' (blue / white, bearded king in a crown-cap) and 'lib' (green, bald statesman with glasses)
function posterTex(T, kind) { return cache(T, 'poster' + kind, () => { const c = document.createElement('canvas'); c.width = 320; c.height = 440; const x = c.getContext('2d'), roy = kind === 'royal', bg = roy ? '#1f5fb8' : '#2f8a4a', ink = '#17121c';
  x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, 320, 440); x.fillStyle = bg; x.fillRect(12, 12, 296, 416); x.fillStyle = roy ? '#f6f4ee' : '#f2e6a0'; x.fillRect(26, 300, 268, 112);
  if (roy) { x.fillStyle = '#f6f4ee'; for (let i = 0; i < 5; i++) x.fillRect(12, 30 + i * 52, 296, 18); }
  x.fillStyle = '#fbf6ec'; x.strokeStyle = ink; x.lineWidth = 7; x.beginPath(); x.ellipse(160, 160, 82, 96, 0, 0, TAU); x.fill(); x.stroke();
  if (roy) { x.fillStyle = '#5a3a24'; x.beginPath(); x.moveTo(90, 190); x.quadraticCurveTo(160, 300, 230, 190); x.quadraticCurveTo(160, 230, 90, 190); x.fill(); x.stroke();
    x.fillStyle = '#e8b44c'; x.beginPath(); x.moveTo(100, 90); x.lineTo(110, 40); x.lineTo(135, 70); x.lineTo(160, 30); x.lineTo(185, 70); x.lineTo(210, 40); x.lineTo(220, 90); x.closePath(); x.fill(); x.stroke(); }
  else { x.strokeStyle = ink; x.lineWidth = 6; for (const sd of [-1, 1]) { x.beginPath(); x.arc(160 + sd * 34, 150, 22, 0, TAU); x.stroke(); } x.beginPath(); x.moveTo(138, 150); x.lineTo(182, 150); x.stroke();
    x.fillStyle = '#f2f2f2'; x.beginPath(); x.moveTo(100, 200); x.quadraticCurveTo(160, 290, 220, 200); x.quadraticCurveTo(160, 236, 100, 200); x.fill(); x.stroke(); }
  x.fillStyle = ink; for (const sd of [-1, 1]) { x.beginPath(); x.arc(160 + sd * 34, 150, 7, 0, TAU); x.fill(); }
  x.fillStyle = roy ? '#1f5fb8' : '#1f6a3a'; x.font = '900 46px Georgia, serif'; x.textAlign = 'center'; x.fillText(roy ? 'ΒΑΣΙΛΕΥΣ' : 'ΒΕΝΙΖΕΛΟΣ', 160, 360); x.font = '800 28px Georgia, serif'; x.fillText(roy ? 'ΨΗΦΙΖΕΤΕ' : 'ΨΗΦΙΖΕΤΕ', 160, 396);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }); }
function newsTex(T) { return cache(T, 'news', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d'), r = K.rng(43); x.fillStyle = '#f0e8d4'; x.fillRect(0, 0, 256, 320);
  x.fillStyle = '#17121c'; x.font = '900 34px Georgia, serif'; x.textAlign = 'center'; x.fillText('ΕΚΛΟΓΑΙ', 128, 44); x.fillRect(14, 54, 228, 4);
  for (let L = 0; L < 22; L++) for (let col = 0; col < 3; col++) { const w0 = 64 - r() * 16; x.fillStyle = 'rgba(23,18,28,.55)'; x.fillRect(18 + col * 76, 70 + L * 11, w0, 5); }
  x.fillStyle = '#8a8a8a'; x.fillRect(96, 120, 64, 70); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }); }
function globeTex(T) { return cache(T, 'globe', () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(47); x.fillStyle = '#e8dcb0'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const cx = r() * w, cy = h * (0.2 + r() * 0.6); x.fillStyle = ['#d8a868', '#c8b878', '#e0b0a0', '#b8c888'][i % 4]; x.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, rr = 20 + r() * 40; x.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); x.strokeStyle = '#7a5a3a'; x.lineWidth = 2; x.stroke(); }
  x.strokeStyle = 'rgba(120,90,60,.4)'; x.lineWidth = 1; for (let u = 0; u < w; u += 32) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v < h; v += 32) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); } }, { normal: false })); }
function rugTex(T) { return INT.carpetTex(T, { field: '#7a2a2a', border: '#24406a', gold: '#d8a84c' }); }

// ---------------------------------------------------------------- materials ----------------------------------------
function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const XF = (t, o = {}) => X(t, { flatShading: true, ...o });
  const M = {
    stucco: X(INT.plasterTex(T, '#f0d29e', 21), { roughness: 0.85 }), trim: X(INT.plasterTex(T, '#f6eedc', 22), { roughness: 0.7 }), stone: X(stoneBlockTex(T, '#dcc8a2'), { roughness: 0.85 }), ashlar: X(stoneBlockTex(T, '#d8c29a')),
    roof: X(roofTex(T)), gravel: X(gravelTex(T)), lawn: X(lawnTex(T)), lawnDry: X(lawnTex(T, '#9aae4a')), dirt: X(dirtTex(T), { vertexColors: true, roughness: 0.95 }), dirtP: X(dirtTex(T), { roughness: 0.95 }),
    hedge: XF(foliageTex(T, '#3f8a3a'), { roughness: 0.9 }), cypress: XF(foliageTex(T, '#2f6a3c'), { roughness: 0.9 }), pine: XF(foliageTex(T, '#4a8a3a'), { roughness: 0.9 }), olive: XF(foliageTex(T, '#8aa466'), { roughness: 0.9 }),
    vine: XF(foliageTex(T, '#7cb23a'), { roughness: 0.85 }), vineA: XF(foliageTex(T, '#c8a43a'), { roughness: 0.85 }), scrub: XF(foliageTex(T, '#6a7a3a'), { roughness: 0.95 }),
    bark: X(barkTex(T)), oliveBark: X(barkTex(T, '#857462')), wood: X(K.planks(T, { base: '#9a6a40', n: 4, seed: 71, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.8 }),
    woodL: X(K.planks(T, { base: '#c08a54', n: 4, seed: 73, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.8 }), woodG: X(K.planks(T, { base: '#8a7a5a', n: 4, seed: 74, butt: false, nails: true, w: 512, h: 512 }), { roughness: 0.9 }),
    shutter: X(K.planks(T, { base: '#3f8060', n: 6, seed: 75, butt: false, nails: false, w: 256, h: 256 }), { roughness: 0.7 }), shutterB: X(K.planks(T, { base: '#2f5f9a', n: 6, seed: 76, butt: false, nails: false, w: 256, h: 256 }), { roughness: 0.7 }),
    mahog: X(K.planks(T, { base: '#7a3a22', n: 3, seed: 77, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.45 }), walnut: X(K.planks(T, { base: '#6a4428', n: 3, seed: 78, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.5 }),
    floor: X(K.planks(T, { base: '#b88050', n: 8, seed: 79, joists: 2 }), { roughness: 0.6 }),
    terracotta: S({ color: '#cc6a3c', roughness: 0.75 }), grape: S({ color: '#5a2a74', roughness: 0.3 }), grape2: S({ color: '#7a3a90', roughness: 0.3 }), water: S({ color: '#3fa6e2', roughness: 0.12, metalness: 0.1, emissive: '#1a5a8a', emissiveIntensity: 0.25 }),
    jet: new T.MeshBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.75, depthWrite: false }), glassD: S({ color: '#33465a', roughness: 0.15, metalness: 0.2 }), iron: S({ color: '#3a3a42', roughness: 0.5, metalness: 0.4 }),
    brass: S({ color: '#d8a84a', roughness: 0.3, metalness: 0.5 }), white: S({ color: '#f6f3ec', roughness: 0.75 }), sheet: X(INT.plasterTex(T, '#fbf8f2', 25), { roughness: 0.9 }), linen: S({ color: '#f2ead8', roughness: 0.9 }),
    leather: S({ color: '#5a2e1c', roughness: 0.55 }), leatherG: S({ color: '#2f5a3a', roughness: 0.6 }), leatherR: S({ color: '#8a2a22', roughness: 0.5 }), bottle: S({ color: '#6a3a1a', roughness: 0.15, metalness: 0.1, emissive: '#3a1a08', emissiveIntensity: 0.25 }),
    porcelain: S({ color: '#dfe6ec', roughness: 0.4 }), blueP: S({ color: '#3a6ab8', roughness: 0.3 }), red: S({ color: '#c8322a', roughness: 0.6 }), green: S({ color: '#2f8a4a', roughness: 0.6 }), blue: S({ color: '#1f5fb8', roughness: 0.6 }),
    canvas: S({ color: '#d8c8a0', roughness: 0.95, side: T.DoubleSide }), khaki: S({ color: '#8a8050', roughness: 0.8 }), gunmetal: S({ color: '#4a5048', roughness: 0.45, metalness: 0.35 }), char: S({ color: '#2a2422', roughness: 1 }),
    paper: S({ color: '#f6efdc', roughness: 0.9, side: T.DoubleSide }), manuscript: S({ map: manuscriptTex(T).map, roughness: 0.9 }), books: null, gold: S({ color: '#e4b24a', roughness: 0.35, metalness: 0.4 }),
    globe: S({ map: globeTex(T).map, roughness: 0.4 }), damaskG: X(INT.damaskTex(T, { base: '#2f6a5a', gold: '#e0b45a', seed: 6 })), damaskR: X(INT.damaskTex(T, { base: '#8a2a2e', gold: '#e8b85a', seed: 7 })),
    velvet: X(INT.velvetTex(T, '#8a2a3a'), { roughness: 0.9 }), velvetB: X(INT.velvetTex(T, '#2a4a8a'), { roughness: 0.9 }), carpet: X(INT.carpetTex(T, {}), { roughness: 0.95 }), rug: X(rugTex(T), { roughness: 0.95 }),
    marble: X(INT.marbleTex(T, { a: '#f2ece0', b: '#b8a890', seed: 9 }), { roughness: 0.35 }), plasterG: X(INT.plasterTex(T, '#b8c8a8', 27)), plasterE: X(INT.plasterTex(T, '#e8d8b8', 28)),
    news: S({ map: newsTex(T), roughness: 0.9, side: T.DoubleSide }), flag: S({ map: greekFlagTex(T), roughness: 0.9, side: T.DoubleSide }),
    posterR: S({ map: posterTex(T, 'royal'), roughness: 0.9 }), posterL: S({ map: posterTex(T, 'lib'), roughness: 0.9 }),
    flame: new T.MeshBasicMaterial({ color: '#ffb43a', toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false }), flameC: new T.MeshBasicMaterial({ color: '#fff2a0', toneMapped: false, transparent: true, depthWrite: false }),
    ember: S({ color: '#3a2a22', roughness: 1, emissive: '#ff5a1a', emissiveIntensity: 0.6 }), smoke: S({ color: '#6a625e', roughness: 1, transparent: true, opacity: 0.85, depthWrite: false }),
  };
  for (const k of ['flag', 'posterR', 'posterL', 'news', 'globe', 'manuscript']) M[k].userData.toneWarm = 0.4;
  return M; }); }

// ---------------------------------------------------------------- shared pieces ------------------------------------
// faceted foliage clump (jittered icosahedron); s = [sx, sy, sz]
function clumpGeo(T, r, R, s = [1, 1, 1], detail = 1) { const g = new T.IcosahedronGeometry(R, detail), p = g.attributes.position, o = [r() * 50, r() * 50];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.82 + 0.36 * fbm(x * 1.7 / R + o[0], (y + z) * 1.7 / R + o[1]); p.setXYZ(i, x * n * s[0], y * n * s[1], z * n * s[2]); }
  g.computeVertexNormals(); return g; }
let _T = null;
// merge static parts, but keep vertex-coloured meshes (nature.js grass / flowers, ridges, terrain) out of it: mergeStatic drops colour
function mergeKeepVC(T, root) { root.traverse((q) => { if (q.isMesh && q.material && q.material.vertexColors) q.userData.keep = true; }); return mergeStatic(T, root); }
const clump = (k, p, r, R, mat, x, y, z, s, det = 1) => k.mesh(clumpGeo(_T, r, R, s, det), mat, x, y, z, { p, ink: 'none', cls: 'silhouette' });
// cypress: tall dark flame of stacked clumps
function cypress(k, p, x, z, h, M, seed = 1) { const r = K.rng(seed * 17 + 3), g = k.group(x, 0, z, r() * TAU, p); k.cyl(0.12, 0.18, 1.0, M.bark, 0, 0.5, 0, { p: g, seg: 7 });
  const n = Math.round(h / 0.9); for (let i = 0; i < n; i++) { const t = i / (n - 1), rad = h * 0.13 * Math.pow(Math.sin(Math.PI * (0.12 + t * 0.82)), 0.8) * (1.1 - t * 0.45) + 0.15;
    clump(k, g, r, rad, M.cypress, (r() - 0.5) * 0.15, 0.9 + t * (h - 1.4), (r() - 0.5) * 0.15, [1, 1.35, 1]); }
  return g; }
// Aleppo pine: leaning trunk, a couple of limbs, flat umbrella crown
function pine(k, p, x, z, h, M, seed = 1) { const r = K.rng(seed * 29 + 1), g = k.group(x, 0, z, r() * TAU, p), lean = 0.15 + r() * 0.2;
  const top = [lean * h * 0.6, h * 0.78, 0]; k.tube([[0, -0.2, 0], [lean * h * 0.15, h * 0.35, 0.1], [top[0] * 0.9, h * 0.62, -0.1], top], 0.16 * h / 9 + 0.1, M.bark, { p: g, segs: 14, radial: 7 });
  const tops = [top]; for (let b = 0; b < 3; b++) { const a = b / 3 * TAU + r(), y0 = h * (0.5 + r() * 0.15), e = [top[0] * 0.6 + Math.cos(a) * h * 0.22, h * (0.72 + r() * 0.1), Math.sin(a) * h * 0.22];
    k.tube([[top[0] * 0.55, y0, 0], [(top[0] * 0.55 + e[0]) / 2, (y0 + e[1]) / 2 + 0.3, e[2] / 2], e], 0.07 + h * 0.008, M.bark, { p: g, segs: 8, radial: 6 }); tops.push(e); }
  for (const t of tops) for (let i = 0; i < 4; i++) { const a = r() * TAU, d = r() * h * 0.12; clump(k, g, r, h * (0.09 + r() * 0.05), M.pine, t[0] + Math.cos(a) * d, t[1] + 0.2 + r() * 0.4, t[2] + Math.sin(a) * d, [1.3, 0.55, 1.3]); }
  return g; }
// olive: short twisted twin trunk, wide silvery crown
function olive(k, p, x, z, h, M, seed = 1) { const r = K.rng(seed * 31 + 7), g = k.group(x, 0, z, r() * TAU, p);
  for (const sd of [-1, 1]) k.tube([[0, -0.1, 0], [sd * 0.25, h * 0.2, 0.1], [sd * 0.1, h * 0.38, -0.15], [sd * 0.55, h * 0.5, sd * 0.2]], 0.13 * h / 4, M.oliveBark, { p: g, segs: 12, radial: 7 });
  for (let i = 0; i < 11; i++) { const a = r() * TAU, d = r() * h * 0.3; clump(k, g, r, h * (0.13 + r() * 0.06), M.olive, Math.cos(a) * d, h * (0.6 + r() * 0.25), Math.sin(a) * d, [1.2, 0.75, 1.2]); }
  return g; }
// clipped hedge: a rounded box wrapped in the foliage texture
const hedge = (k, p, w, h, d, x, z, M, ry = 0) => k.box(w, h, d, M.hedge, x, h / 2, z, { p, r: Math.min(0.12, h * 0.3), uv: 0.9, rot: [0, ry, 0], cls: 'silhouette' });
// stone urn on a pedestal, planted (geraniums or an agave)
function urn(k, p, x, z, M, seed = 1, plant = 'flowers') { const g = k.group(x, 0, z, 0, p); k.box(0.6, 0.8, 0.6, M.stone, 0, 0.4, 0, { p: g, r: 0.02, uv: 0.6 }); k.box(0.72, 0.1, 0.72, M.trim, 0, 0.84, 0, { p: g, r: 0.02 }); k.box(0.72, 0.1, 0.72, M.trim, 0, 0.05, 0, { p: g, r: 0.02 });
  k.lathe([[0, 0], [0.16, 0], [0.12, 0.08], [0.16, 0.14], [0.32, 0.3], [0.38, 0.5], [0.42, 0.56], [0.36, 0.58], [0, 0.56]], M.stone, 0, 0.89, 0, { p: g, seg: 10 });
  if (plant === 'agave') { const r = K.rng(seed); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + r(), e = 0.5 + r() * 0.7; const c = k.mesh(new _T.ConeGeometry(0.06, 0.8, 4), M.olive, Math.cos(a) * 0.2, 1.75, Math.sin(a) * 0.2, { p: g, ink: 'none' }); c.rotation.set(Math.sin(a) * e, 0, -Math.cos(a) * e); } }
  else { const f = NAT.flowers(_T, { seed, height: 0.5, count: 7, colors: [['#e8323a', '#ffd24a'], ['#ff5a8a', '#fff0a0']] }); f.position.set(0, 1.42, 0); f.scale.setScalar(1.05); g.add(f); clump(k, g, K.rng(seed), 0.3, M.hedge, 0, 1.5, 0, [1.2, 0.6, 1.2]); }
  return g; }
// mountain ridge on an arc of radius R (angle 0 = straight down -z), a long lit massif with a jagged crest
function ridge(T, { R = 400, a0 = -0.9, a1 = 0.9, h = 60, depth = 120, seed = 1, color = '#8a9a7a', top = null, n = 90, jag = 0.5, y0 = -4 } = {}) {
  const rows = 6, pos = [], col = [], idx = [], c0 = new T.Color(color), c1 = new T.Color(top || color), c = new T.Color(), r = K.rng(seed), o = r() * 100;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(a0, a1, u), v = j / rows, rad = R + (v - 0.5) * depth;
    const prof = 0.45 + 0.55 * fbm(u * 6 + o, 3.3) + jag * 0.25 * (vnoise(u * 40 + o, 1.1) - 0.5), edge = sstep(0, 0.12, u) * sstep(1, 0.88, u), hh = h * prof * Math.pow(Math.sin(Math.PI * v), 0.65) * (0.35 + 0.65 * edge);
    pos.push(Math.sin(a) * rad, y0 + hh, -Math.cos(a) * rad); c.copy(c0).lerp(c1, clamp(hh / h)); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, d = a + n + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); m.userData.inkClass = 'silhouette'; m.userData.noFit = true; m.castShadow = false; m.receiveShadow = false; return m; }
// waving flag on a pole stub (local: pole at x 0, cloth toward +x); update(t)
function wavingFlag(T, M, w = 1.5, h = 1.0, ph = 0) { const g = new T.Group(); const geo = new T.PlaneGeometry(w, h, 14, 8); geo.translate(w / 2, 0, 0); const base = geo.attributes.position.array.slice();
  const m = new T.Mesh(geo, M.flag); m.castShadow = true; g.add(m); g.userData.keep = true; g.userData.update = (t) => { const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], k = x / w; P.setZ(i, Math.sin(x * 3.2 - t * 5 + ph + y * 0.6) * 0.12 * k); P.setY(i, y - k * k * 0.08); } P.needsUpdate = true; geo.computeVertexNormals(); };
  g.userData.update(0); return g; }
// additive window light shafts (world rects of 4 Vector3 corners) along -sunDir
function shafts(T, p, rects, sunDir, len, color, out, strength = 0.08) { const d = sunDir.clone().normalize().negate(), col = new T.Color(color), pos = [], cl = [];
  for (const q of rects) { const far = q.map(v => v.clone().addScaledVector(d, len)); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], a2 = far[i], b2 = far[(i + 1) % 4];
    for (const [v, kk] of [[a, 1], [b, 1], [b2, 0], [a, 1], [b2, 0], [a2, 0]]) { pos.push(v.x, v.y, v.z); cl.push(col.r * kk * strength, col.g * kk * strength, col.b * kk * strength); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
  m.userData.noDepth = true; m.userData.inkClass = 'hidden'; m.userData.keep = true; m.castShadow = m.receiveShadow = false; m.renderOrder = 5; p.add(m); out.push(m); return m; }
// flames: a few cones that flicker; returns { group, update(t) }
function fire(T, k, p, x, y, z, M, s = 1, n = 5, seed = 1) { const g = k.group(x, y, z, 0, p); g.userData.keep = true; const r = K.rng(seed), L = [];
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * 0.25 * s, hh = (0.5 + r() * 0.5) * s; const o = new T.Mesh(new T.ConeGeometry(0.13 * s, hh, 6), i % 2 ? M.flame : M.flameC); o.position.set(Math.cos(a) * d, hh / 2, Math.sin(a) * d); o.userData.noDepth = true; o.userData.inkClass = 'hidden'; o.castShadow = false; g.add(o); L.push({ o, hh, ph: r() * 6 }); }
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,200,90,.9)'); gr.addColorStop(0.4, 'rgba(255,120,40,.4)'); gr.addColorStop(1, 'rgba(255,90,30,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sp.position.y = 0.45 * s; sp.scale.setScalar(2.2 * s); sp.userData.noDepth = true; sp.userData.inkClass = 'hidden'; g.add(sp); L.push({ o: sp, hh: 0, ph: 0, glow: true }); }
  for (const q of L) if (!q.glow) { const o2 = q.o; o2.material = (q.ph * 10 | 0) % 3 ? M.flame : M.flameC; }
  return { g, list: L.map(q => q.o), update: (t) => { for (const q of L) { if (q.glow) { q.o.material.opacity = 0.8 + 0.2 * Math.sin(t * 9); continue; } const f = 0.75 + 0.3 * Math.sin(t * 11 + q.ph) + 0.15 * Math.sin(t * 23 + q.ph * 2); q.o.scale.set(1, f, 1); q.o.position.y = q.hh * f / 2; } } }; }

// a neoclassical window: dark glass, white surround with a cornice, green shutters open, optional balcony
function facadeWindow(k, p, x, y, w, h, M, { shut = M.shutter, pediment = false, balcony = false, sill = true, open = 1 } = {}) { const g = k.group(x, y, 0, 0, p);
  k.box(w, h, 0.06, M.glassD, 0, h / 2, -0.04, { p: g, r: 0 }); for (const sd of [-1, 1]) k.box(0.16, h + 0.16, 0.12, M.trim, sd * (w / 2 + 0.08), h / 2, 0.04, { p: g, r: 0.015 });
  k.box(w + 0.48, 0.16, 0.16, M.trim, 0, h + 0.1, 0.06, { p: g, r: 0.02 }); k.box(w * 0.04 + 0.04, h, 0.05, M.trim, 0, h / 2, 0.0, { p: g, r: 0.005 }); k.box(w, 0.05, 0.05, M.trim, 0, h * 0.62, 0.0, { p: g, r: 0.005 });
  if (pediment) { const s = new _T.Shape(); s.moveTo(-w / 2 - 0.3, 0); s.lineTo(w / 2 + 0.3, 0); s.lineTo(0, 0.42); s.closePath(); k.ext(s, 0.18, M.trim, 0, h + 0.18, 0.07, { p: g, bevel: 0.02 }); }
  if (sill) k.box(w + 0.36, 0.1, 0.24, M.trim, 0, -0.05, 0.1, { p: g, r: 0.02 });
  for (const sd of [-1, 1]) { const s = k.box(w / 2, h, 0.05, shut, sd * (w / 2 + 0.1 + w / 4 * open), h / 2, 0.08 + 0.12 * (1 - open), { p: g, r: 0.008, uv: [0.4, 0.4], rot: [0, sd * (1 - open) * 1.2, 0] });
    for (let j = 1; j < 6; j++) k.box(w / 2 - 0.06, 0.025, 0.03, shut, sd * (w / 2 + 0.1 + w / 4 * open), j * h / 6, 0.115, { p: g, r: 0.005 }); }
  if (balcony) { k.box(w + 0.9, 0.12, 0.85, M.stone, 0, -0.06, 0.42, { p: g, r: 0.02 }); for (const yy of [0.95]) k.box(w + 0.9, 0.04, 0.04, M.iron, 0, yy, 0.82, { p: g, r: 0 });
    for (let i = 0; i <= 14; i++) k.box(0.022, 0.95, 0.022, M.iron, -w / 2 - 0.45 + i * (w + 0.9) / 14, 0.47, 0.82, { p: g, r: 0 }); for (const sd of [-1, 1]) k.box(0.04, 0.04, 0.82, M.iron, sd * (w / 2 + 0.43), 0.95, 0.42, { p: g, r: 0 });
    k.box(w + 0.9, 0.04, 0.04, M.iron, 0, 0.12, 0.82, { p: g, r: 0 }); for (let i = 0; i < 7; i++) k.mesh(new _T.TorusGeometry(0.06, 0.012, 5, 12), M.iron, -w / 2 - 0.2 + i * (w + 0.5) / 6, 0.55, 0.82, { p: g, ink: 'none' }); }
  return g; }

// ==================================================================================================================
// 1. TATOI GARDEN
// ==================================================================================================================
// Origin: middle of the gravel avenue. The avenue (4 m wide, along z) runs from the camera side (+z) to the palace
// terrace steps (z ~ -27). A gravel rondel opens at the fight mark (1.6, 0, -1); a round fountain stands mid-avenue at
// z = -12. Pergola of grapevines along x = +6.5 (z -12..+8), the vineyard rows beyond it (+x). The steward's monkey pole
// and hut at x = +10. Parterre beds, olives and the bench on the left (-x). Cypresses line the avenue near the palace.
export function tatoiGarden(T, o = {}) { _T = T; const M = mats(T), root = new T.Group(); root.name = 'tatoiGarden'; const k = makeKit(T, root), r = K.rng(o.seed ?? 3), skip = [], upd = [];
  const V = (x, y, z) => new T.Vector3(x, y, z);
  // ground: lawn, the avenue and rondel in gravel with stone kerbs
  k.box(160, 0.2, 160, M.lawn, 0, -0.1, -20, { r: 0, uv: 3.2, cls: 'silhouette', cast: false });
  const AW = 4.2; k.box(AW, 0.04, 40, M.gravel, 0, 0.02, -7, { r: 0, uv: 2.4, cast: false, cls: 'silhouette' });
  { const g = new T.CircleGeometry(3.6, 40).rotateX(-Math.PI / 2); k.mesh(g, M.gravel, 1.6, 0.03, -1, { cast: false, ink: 'none', uv: 2.4 }); const g2 = new T.CircleGeometry(5.2, 40).rotateX(-Math.PI / 2); k.mesh(g2, M.gravel, 0, 0.03, -12, { cast: false, ink: 'none', uv: 2.4 }); }
  for (const sd of [-1, 1]) for (const [z0, z1] of [[2.6, 13], [-4.6, -6.8], [-17.2, -24]]) k.box(0.18, 0.12, Math.abs(z0 - z1), M.stone, sd * (AW / 2 + 0.09), 0.06, (z0 + z1) / 2, { r: 0.02, uv: 0.6 });
  // gravel apron in front of the terrace
  k.box(34, 0.04, 5, M.gravel, 0, 0.02, -26, { r: 0, uv: 2.4, cast: false, cls: 'silhouette' });
  // ---- palace: two-storey cream block, steep cross gables, red tile roof, central columned porch, terrace
  const PZ = -33, PW = 30, PH = 9.5, PD = 12;
  { const g = k.group(0, 0, PZ, 0); const front = PD / 2;
    k.box(PW, 1.2, PD + 0.6, M.ashlar, 0, 0.6, 0, { p: g, r: 0.02, uv: 1.6, cls: 'silhouette' });
    k.box(PW, PH - 1.2, PD, M.stucco, 0, 1.2 + (PH - 1.2) / 2, 0, { p: g, r: 0.03, uv: 2.5, cls: 'silhouette' });
    k.box(PW + 0.3, 0.3, PD + 0.3, M.trim, 0, 5.2, 0, { p: g, r: 0.03 }); k.box(PW + 0.7, 0.35, PD + 0.7, M.trim, 0, PH, 0, { p: g, r: 0.04 });
    for (const x of [-PW / 2, PW / 2]) k.box(0.5, PH - 1.2, PD + 0.1, M.trim, x, 1.2 + (PH - 1.2) / 2, 0, { p: g, r: 0.02 });
    // main roof (gable along x), red tiles
    { const s = new T.Shape(); s.moveTo(-PD / 2 - 0.8, 0); s.lineTo(PD / 2 + 0.8, 0); s.lineTo(0, 4.6); s.closePath(); const m = k.ext(s, PW + 0.6, M.roof, 0, PH + 0.15, 0, { p: g, bevel: 0.04, uv: [2, 2] }); m.rotation.y = Math.PI / 2; }
    // cross gables at the wings: project forward 1.5 m, steep gable roof
    for (const sd of [-1, 1]) { const gx = sd * 9.5, gw = 7; k.box(gw, PH - 1.2, 1.6, M.stucco, gx, 1.2 + (PH - 1.2) / 2, front + 0.8, { p: g, r: 0.03, uv: 2.5, cls: 'silhouette' });
      k.box(gw + 0.4, 0.3, 1.9, M.trim, gx, 5.2, front + 0.8, { p: g, r: 0.03 }); const s = new T.Shape(); s.moveTo(-gw / 2 - 0.5, 0); s.lineTo(gw / 2 + 0.5, 0); s.lineTo(0, 4.8); s.closePath();
      k.ext(s, 1.9 + PD / 2, M.roof, gx, PH + 0.15, front + 1.6 - (1.9 + PD / 2) / 2, { p: g, bevel: 0.04, uv: [2, 2] });
      const tw = new T.Shape(); tw.moveTo(-gw / 2, 0); tw.lineTo(gw / 2, 0); tw.lineTo(0, 4.1); tw.closePath(); k.ext(tw, 0.2, M.stucco, gx, PH + 0.2, front + 1.62, { p: g, bevel: 0.02 });
      k.box(1.1, 1.3, 0.1, M.trim, gx, PH + 1.6, front + 1.7, { p: g, r: 0.03 }); k.box(0.8, 1.0, 0.1, M.glassD, gx, PH + 1.6, front + 1.74, { p: g, r: 0 });
      for (const wx of [-2, 0, 2]) { facadeWindow(k, g, gx + wx, 1.9, 1.1, 2.4, M, { pediment: wx === 0 }).position.z = front + 1.62; facadeWindow(k, g, gx + wx, 6.0, 1.0, 2.0, M, { balcony: wx === 0 }).position.z = front + 1.62; } }
    // centre bays
    for (const wx of [-4.2, -2.6, 2.6, 4.2]) { facadeWindow(k, g, wx, 1.9, 1.0, 2.4, M, {}).position.z = front + 0.02; facadeWindow(k, g, wx, 6.0, 0.95, 2.0, M, {}).position.z = front + 0.02; }
    // porch: 4 columns, entablature, pediment, a balcony on top, double door
    const pz = front + 2.0; for (const cx of [-2.1, -0.7, 0.7, 2.1]) { k.cyl(0.22, 0.26, 4.0, M.trim, cx, 1.2 + 2.0, pz, { p: g, seg: 14 }); k.box(0.62, 0.2, 0.62, M.trim, cx, 1.3, pz, { p: g, r: 0.02 }); k.box(0.62, 0.2, 0.62, M.trim, cx, 5.25, pz, { p: g, r: 0.02 }); }
    k.box(5.6, 0.5, 2.6, M.trim, 0, 5.6, front + 1.1, { p: g, r: 0.03 }); { const s = new T.Shape(); s.moveTo(-2.9, 0); s.lineTo(2.9, 0); s.lineTo(0, 1.2); s.closePath(); k.ext(s, 0.4, M.trim, 0, 5.85, pz + 0.05, { p: g, bevel: 0.03 }); }
    k.box(1.8, 3.0, 0.1, M.mahog, 0, 2.7, front + 0.05, { p: g, r: 0.01, uv: 0.6 }); k.box(2.2, 0.25, 0.2, M.trim, 0, 4.3, front + 0.08, { p: g, r: 0.02 });
    k.box(6.4, 1.2, 4.2, M.ashlar, 0, 0.6, front + 1.4, { p: g, r: 0.02, uv: 1.6 });
    // chimneys
    for (const [cx, cz] of [[-6, -1.5], [6, -1.5], [-12.5, 1], [12.5, 1]]) { k.box(0.9, 3.2, 0.9, M.stucco, cx, PH + 3.4, cz, { p: g, r: 0.02, uv: 1 }); k.box(1.1, 0.2, 1.1, M.trim, cx, PH + 5.05, cz, { p: g, r: 0.02 }); k.cyl(0.14, 0.14, 0.4, M.terracotta, cx - 0.2, PH + 5.35, cz, { p: g, seg: 8 }); k.cyl(0.14, 0.14, 0.4, M.terracotta, cx + 0.2, PH + 5.35, cz, { p: g, seg: 8 }); }
    // creepers on the facade (wisteria / vine patches)
    for (const [cx, cy, s] of [[-12.6, 3, 1.3], [12.7, 2.5, 1.1], [-6.2, 1.6, 0.9], [6.3, 2.2, 1.0], [-3.4, 4.8, 0.8]]) clump(k, g, r, s, M.vine, cx, cy, front + 1.65 + (Math.abs(cx) < 7 ? -1.6 : 0), [1, 1.6, 0.35]);
  }
  // terrace: raised 1.2 m platform with a balustrade, broad steps down to the avenue, urns, two orange-awning chairs
  const TZ = PZ + PD / 2 + 3.4, TD = 4.6;   // terrace front edge z = TZ + TD/2 - 0.6
  { k.box(PW + 2, 1.2, TD, M.ashlar, 0, 0.6, TZ, { r: 0.02, uv: 1.6, cls: 'silhouette' }); k.box(PW + 2, 0.06, TD, M.stone, 0, 1.23, TZ, { r: 0, uv: 1.2 });
    const fz = TZ + TD / 2, sw = 6; for (let i = 0; i < 6; i++) k.box(sw + 1.2 - i * 0.1, 0.2, 0.4, M.stone, 0, 0.1 + i * 0.2, fz + 2.2 - i * 0.4 - 0.2, { r: 0.015, uv: 0.8 });
    for (const sd of [-1, 1]) { k.box(0.5, 1.4, 2.6, M.ashlar, sd * (sw / 2 + 0.85), 0.7, fz + 1.0, { r: 0.02, uv: 1.2 }); urn(k, root, sd * (sw / 2 + 0.85), fz + 2.0, M, 5 + sd, 'agave').position.y = 0.6;
      // balustrade either side of the steps
      const x0 = sd * (sw / 2 + 1.1), x1 = sd * (PW / 2 + 1); const len = Math.abs(x1 - x0), cx = (x0 + x1) / 2;
      k.box(len, 0.14, 0.4, M.trim, cx, 2.25, fz - 0.2, { r: 0.02 }); k.box(len, 0.12, 0.36, M.trim, cx, 1.32, fz - 0.2, { r: 0.02 });
      for (let i = 0; i < len / 0.3; i++) k.lathe([[0, 0], [0.09, 0], [0.06, 0.12], [0.1, 0.38], [0.05, 0.62], [0.08, 0.8], [0, 0.82]], M.trim, cx - len / 2 + 0.15 + i * 0.3, 1.38, fz - 0.2, { seg: 8 });
      for (const px of [x0, cx, x1]) { k.box(0.44, 1.1, 0.44, M.trim, px, 1.8, fz - 0.2, { r: 0.02 }); }
      urn(k, root, cx, fz - 0.2, M, 9 + sd).position.y = 1.35; }
  }
  // ---- fountain at z = -12: octagonal basin, pedestal, bowl, jets
  const FZ = -12, jets = [];
  { const g = k.group(0, 0, FZ, 0); k.cyl(2.6, 2.7, 0.55, M.stone, 0, 0.275, 0, { p: g, seg: 8 }); k.cyl(2.85, 2.85, 0.12, M.trim, 0, 0.6, 0, { p: g, seg: 8 });
    const w = k.mesh(new T.CylinderGeometry(2.35, 2.35, 0.05, 8), M.water, 0, 0.5, 0, { p: g, keep: true, cast: false, ink: 'none' }); skip.push(w);
    k.lathe([[0, 0], [0.55, 0], [0.42, 0.2], [0.3, 0.3], [0.32, 1.2], [0.24, 1.45], [0.95, 1.6], [1.1, 1.78], [0.96, 1.82], [0, 1.76]], M.stone, 0, 0.3, 0, { p: g, seg: 12 });
    k.lathe([[0, 0], [0.18, 0], [0.12, 0.3], [0.34, 0.45], [0.4, 0.55], [0, 0.55]], M.stone, 0, 2.1, 0, { p: g, seg: 10 }); k.sph(0.12, M.trim, 0, 2.75, 0, { p: g });
    const w2 = k.mesh(new T.CylinderGeometry(0.98, 0.98, 0.04, 12), M.water, 0, 2.02, 0, { p: g, keep: true, cast: false, ink: 'none' }); skip.push(w2);
    // water: a spout arching out of the top finial in 6 streams to the bowl, and the bowl spilling in 8 arcs into the basin
    const arc = (a, r0, y0, r1, y1, up, rad) => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, rr = lerp(r0, r1, t), y = lerp(y0, y1, t) + up * 4 * t * (1 - t); pts.push(new T.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr)); }
      const j = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, rad, 6), M.jet); j.userData.noDepth = true; j.userData.inkClass = 'hidden'; j.castShadow = false; j.userData.keep = true; g.add(j); skip.push(j); jets.push(j); };
    for (let i = 0; i < 6; i++) arc(i / 6 * TAU, 0.05, 2.85, 0.75, 2.05, 0.35, 0.022);
    for (let i = 0; i < 8; i++) arc((i + 0.5) / 8 * TAU, 1.08, 1.95, 1.75, 0.52, 0.12, 0.03);
    for (let i = 2; i < 4; i++) { const a = (i + 0.5) / 4 * TAU; urn(k, root, Math.cos(a) * 4.7, FZ + Math.sin(a) * 4.7, M, 20 + i); }
    upd.push((t) => { jets.forEach((j, i) => { j.material.opacity = 0.7 + 0.08 * Math.sin(t * 9 + i); }); }); }
  // ---- low clipped hedges along the avenue (broken at the rondel, the fountain and the bench)
  for (const sd of [-1, 1]) { hedge(k, root, 0.6, 0.6, 7.6, sd * (AW / 2 + 0.6), 8.6, M); hedge(k, root, 0.6, 0.6, 4.6, sd * (AW / 2 + 0.6), -19.8, M); hedge(k, root, 0.6, 0.6, 1.6, sd * (AW / 2 + 0.6), -5.7, M); }
  // parterre on the left: box-edged beds with roses and geraniums, gravel walks between
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const cx = -7.0 - j * 4.2, cz = 7 - i * 5.2; for (const [w, d, x, z] of [[3.4, 0.4, 0, -1.9], [3.4, 0.4, 0, 1.9], [0.4, 3.4, -1.5, 0], [0.4, 3.4, 1.5, 0]]) hedge(k, root, w, 0.45, d, cx + x, cz + z, M);
    for (let f = 0; f < 6; f++) { const fl = NAT.flowers(T, { seed: i * 7 + j * 3 + f, height: 0.55, count: 6, colors: [[['#e8323a', '#ffd24a'], ['#ff7ab0', '#fff0a0'], ['#f6f0e6', '#ffc83a'], ['#e8701a', '#ffd23a']][(i + j + f) % 4]] }); fl.position.set(cx + (f % 3 - 1) * 0.85, 0, cz + (f < 3 ? -0.6 : 0.6)); fl.scale.setScalar(1.7); root.add(fl); }
  }
  // olives (left, among the beds), Aleppo pines (left back, right back), cypress avenue near the palace
  for (const [x, z, h, s] of [[-14.5, 4, 4.2, 1], [-15, -6, 4.6, 2], [-9, -11, 4.0, 3], [-19, -1, 4.4, 4], [-7.2, 12.5, 3.6, 5]]) olive(k, root, x, z, h, M, s);
  for (const [x, z, h, s] of [[-17, -16, 13, 1], [-23, -9, 11, 2], [19, -20, 12, 3], [-27, -26, 14, 4], [26, -28, 12, 5], [-13, -23, 10, 6]]) pine(k, root, x, z, h, M, s);
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) cypress(k, root, sd * (AW / 2 + 1.6), -15.5 - i * 2.6, 8.5 + (i % 2) * 1.2, M, i * 2 + (sd > 0 ? 1 : 0));
  for (const [x, z, h] of [[-PW / 2 - 3, PZ + 2, 12], [PW / 2 + 3, PZ + 2, 11], [-PW / 2 - 5.5, PZ + 4, 10], [PW / 2 + 5.5, PZ + 5, 11.5]]) cypress(k, root, x, z, h, M, Math.round(x * 3));
  // ---- pergola of grapevines along x = 6.5 (z -12..+8): stone piers, timber beams, vine canopy, hanging bunches
  const PX = 6.6, PZ0 = -12, PZ1 = 8, PWd = 3.0, PHt = 2.75;
  { const g = k.group(PX, 0, 0, 0); for (let z = PZ0; z <= PZ1 + 0.01; z += 2.5) for (const sd of [-1, 1]) { k.box(0.34, PHt, 0.34, M.stone, sd * PWd / 2, PHt / 2, z, { p: g, r: 0.03, uv: 0.8 }); k.box(0.44, 0.14, 0.44, M.trim, sd * PWd / 2, PHt + 0.02, z, { p: g, r: 0.02 }); }
    for (const sd of [-1, 1]) k.box(0.18, 0.24, PZ1 - PZ0 + 1.2, M.wood, sd * PWd / 2, PHt + 0.2, (PZ0 + PZ1) / 2, { p: g, r: 0.02, uv: 1 });
    for (let z = PZ0 - 0.4; z <= PZ1 + 0.4; z += 0.62) k.box(PWd + 0.9, 0.12, 0.1, M.wood, 0, PHt + 0.38, z, { p: g, r: 0.015, uv: 1 });
    // vine canopy: flattened clumps along the roof, trunks twisting up the piers
    for (let z = PZ0 - 0.3; z <= PZ1 + 0.3; z += 0.75) for (let i = 0; i < 3; i++) clump(k, g, r, 0.55 + r() * 0.25, r() < 0.22 ? M.vineA : M.vine, (i - 1) * 1.1 + (r() - 0.5) * 0.4, PHt + 0.5 + r() * 0.15, z + (r() - 0.5) * 0.4, [1.2, 0.45, 1.1]);
    for (let z = PZ0; z <= PZ1 + 0.01; z += 2.5) for (const sd of [-1, 1]) { k.tube([[sd * PWd / 2 + sd * 0.25, 0, z + 0.2], [sd * PWd / 2 + sd * 0.3, 1.0, z + 0.05], [sd * PWd / 2 + sd * 0.2, 2.0, z + 0.3], [sd * PWd / 2 * 0.6, PHt + 0.35, z]], 0.06, M.bark, { p: g, segs: 12, radial: 5 });
      if (r() < 0.5) clump(k, g, r, 0.3, M.vine, sd * (PWd / 2 + 0.28), 1.5 + r() * 0.8, z + (r() - 0.5) * 0.3, [0.6, 1.1, 0.9]); }
    // grape bunches: cones of berries hanging from the canopy
    const bg = []; for (let z = PZ0; z <= PZ1; z += 0.55) for (let i = 0; i < 2; i++) { if (r() < 0.25) continue; const bx = (r() - 0.5) * (PWd - 0.4), by = PHt + 0.22, bz = z + (r() - 0.5) * 0.4, L = 0.28 + r() * 0.16;
      k.cyl(0.012, 0.012, 0.12, M.bark, bx, by - 0.02, bz, { p: g, seg: 4 });
      for (let b = 0; b < 16; b++) { const t = b / 16, rad = (1 - t) * 0.085 + 0.02, a = b * 2.4; k.sph(0.032, b % 3 ? M.grape : M.grape2, bx + Math.cos(a) * rad, by - 0.08 - t * L, bz + Math.sin(a) * rad, { p: g, seg: 6, seg2: 5 }); } bg.push(1); }
  }
  // vineyard rows beyond the pergola (+x): stakes, wires, low vines with bunches
  for (let row = 0; row < 7; row++) { const x = 11.5 + row * 2.4; for (let z = -26; z < 14; z += 1.6) { if (x < 14 && z > -6 && z < 4) continue; k.box(0.06, 1.3, 0.06, M.wood, x, 0.65, z, { r: 0.005 }); clump(k, root, r, 0.5 + r() * 0.2, r() < 0.2 ? M.vineA : M.vine, x, 0.95, z + 0.8, [0.8, 0.7, 1.3]);
      if (r() < 0.6) for (let b = 0; b < 8; b++) k.sph(0.035, M.grape, x + 0.3 + (b % 2) * 0.05, 0.6 - b * 0.03, z + 0.8 + (b % 3) * 0.04, { seg: 6, seg2: 5 }); }
    k.box(0.015, 0.015, 40, M.iron, x, 1.1, -6, { r: 0 }); }
  // ---- steward's monkey pole + hut at x = 10.3, z = -1.8 (open dirt patch, a feeding bowl, fruit, a chain)
  const MP = V(10.4, 0, -1.6);
  { const g = k.group(MP.x, 0, MP.z, -0.5); k.mesh(new T.CircleGeometry(2.4, 24).rotateX(-Math.PI / 2), M.dirtP, 0, 0.025, 0, { p: g, cast: false, ink: 'none', uv: 2 });
    k.cyl(0.09, 0.11, 4.6, M.wood, 0, 2.3, 0, { p: g, seg: 8 }); k.box(1.0, 0.08, 1.0, M.woodL, 0, 3.1, 0, { p: g, r: 0.02 }); k.box(0.7, 0.08, 0.7, M.woodL, 0, 4.4, 0, { p: g, r: 0.02 });
    for (let i = 0; i < 8; i++) k.box(0.4, 0.04, 0.05, M.wood, 0.14, 0.5 + i * 0.33, 0.1, { p: g, r: 0.005, rot: [0, 0.3 * (i % 2 ? 1 : -1), 0] });
    for (const sd of [-1, 1]) k.box(0.05, 1.1, 0.05, M.wood, sd * 0.45, 2.6, 0.45, { p: g, r: 0.005, rot: [0.3, 0, 0] });
    // hut: plank box with a pitched shingle roof and a round door
    const hx = 1.3; k.box(1.1, 0.9, 0.9, M.woodG, hx, 0.6, 0.2, { p: g, r: 0.02, uv: 0.6 }); k.box(1.2, 0.15, 1.0, M.wood, hx, 0.08, 0.2, { p: g, r: 0.02 });
    { const s = new T.Shape(); s.moveTo(-0.72, 0); s.lineTo(0.72, 0); s.lineTo(0, 0.55); s.closePath(); k.ext(s, 1.1, M.roof, hx, 1.05, 0.2, { p: g, bevel: 0.02, rot: [0, Math.PI / 2, 0] }); }
    k.mesh(new T.CircleGeometry(0.22, 16), M.char, hx, 0.62, 0.66, { p: g, cast: false, ink: 'none' }).rotation.y = 0; k.mesh(new T.TorusGeometry(0.22, 0.04, 6, 16), M.wood, hx, 0.62, 0.66, { p: g, ink: 'none' });
    k.cyl(0.18, 0.14, 0.1, M.terracotta, -0.7, 0.05, 0.6, { p: g, seg: 12 }); for (let i = 0; i < 4; i++) k.sph(0.05, i % 2 ? M.terracotta : M.grape, -0.72 + (i - 1.5) * 0.06, 0.12, 0.6, { p: g, seg: 8 });
    k.tube([[0, 1.2, 0], [-0.3, 0.6, 0.4], [-0.6, 0.05, 0.9]], 0.012, M.iron, { p: g, segs: 10, radial: 4 });
    for (const [x, z] of [[-1.4, -0.8], [1.9, -1.0], [-1.6, 1.2]]) { const t = NAT.grassTuft(T, { seed: x * 10 | 0, height: 0.5, base: '#5a7a2a', tip: '#c8c25a' }); t.position.set(x, 0, z); g.add(t); } }
  // ---- garden bench (left of the avenue, facing +x): stone ends, slatted seat and back
  const BN = V(-3.6, 0, 3.2);
  { const g = k.group(BN.x, 0, BN.z, Math.PI / 2); for (const sd of [-1, 1]) { k.box(0.16, 0.45, 0.55, M.stone, sd * 0.85, 0.225, 0, { p: g, r: 0.03, uv: 0.6 }); k.box(0.16, 0.5, 0.12, M.stone, sd * 0.85, 0.7, -0.24, { p: g, r: 0.03 }); k.sph(0.08, M.stone, sd * 0.85, 0.98, -0.24, { p: g }); }
    for (let i = 0; i < 4; i++) k.box(1.86, 0.05, 0.11, M.woodL, 0, 0.47, -0.2 + i * 0.13, { p: g, r: 0.01, uv: 1 }); for (let i = 0; i < 3; i++) k.box(1.86, 0.1, 0.04, M.woodL, 0, 0.62 + i * 0.14, -0.3, { p: g, r: 0.01, uv: 1 });
    hedge(k, root, 0.7, 1.1, 3.6, BN.x - 0.9, BN.z, M); }
  // grass tufts and flowers scattered along the lawn edges (near the cams)
  for (let i = 0; i < 60; i++) { const x = (r() < 0.5 ? -1 : 1) * (3.2 + r() * 6), z = -10 + r() * 24; if (Math.abs(x - PX) < 2 || Math.hypot(x - MP.x, z - MP.z) < 2.6 || (x < -5 && z > -6 && z < 10)) continue; const t = NAT.grassTuft(T, { seed: i, height: 0.3 + r() * 0.25 }); t.position.set(x, 0, z); root.add(t); }
  // urns along the avenue, grass along the kerbs, fallen autumn leaves on gravel and lawn
  for (const z of [10.5, 5.2, -21.5]) for (const sd of [-1, 1]) urn(k, root, sd * (AW / 2 + 0.75), z, M, 30 + Math.round(z) + sd, 'flowers').scale.setScalar(0.85);
  for (let i = 0; i < 40; i++) { const sd = r() < 0.5 ? -1 : 1, z = -24 + r() * 37; const t = NAT.grassTuft(T, { seed: 100 + i, height: 0.22 + r() * 0.15 }); t.position.set(sd * (AW / 2 + 0.22 + r() * 0.1), 0, z); root.add(t); }
  { const pos = [], col = [], cs = ['#e8a030', '#d8642a', '#c8a43a', '#b8452a', '#9aa83a'].map(c => new T.Color(c));
    for (let i = 0; i < 520; i++) { const x = (r() - 0.5) * 22, z = -22 + r() * 36, a = r() * TAU, s = 0.05 + r() * 0.04, c = cs[i % 5];
      const P = [[0, 0], [s, s * 0.6], [s * 2, 0], [s, -s * 0.6]].map(([u, v]) => [x + Math.cos(a) * u - Math.sin(a) * v, 0.045 + r() * 0.01, z + Math.sin(a) * u + Math.cos(a) * v]);
      for (const j of [0, 1, 2, 0, 2, 3]) { pos.push(...P[j]); col.push(c.r, c.g, c.b); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide })); m.userData.keep = true; m.userData.inkClass = 'hidden'; m.receiveShadow = true; root.add(m); }
  // far layer: dry hillsides with olive dots, pine forests on Parnitha, hazy ridges
  root.add(ridge(T, { R: 260, a0: -1.4, a1: 1.4, h: 55, depth: 160, seed: 3, color: '#6f8f4a', top: '#8aa65a', jag: 0.6 }));
  root.add(ridge(T, { R: 520, a0: -1.2, a1: 1.2, h: 180, depth: 300, seed: 7, color: '#5d7f5a', top: '#9aa882', jag: 0.8 }));
  root.add(ridge(T, { R: 950, a0: -1.0, a1: 1.0, h: 330, depth: 400, seed: 11, color: '#8ea0b4', top: '#b4bcc8', jag: 1.0 }));
  // mid-distance tree line round the lawn (olives and pines as dense clumps) so the edges never show bare ground
  for (let i = 0; i < 46; i++) { const a = -1.5 + i / 45 * 3.0, R = 44 + r() * 16; const x = Math.sin(a) * R, z = -20 - Math.cos(a) * R; if (z > 30) continue; (i % 3 ? olive : pine)(k, root, x, z, i % 3 ? 5 + r() * 2 : 12 + r() * 5, M, 40 + i); }
  for (let i = 0; i < 18; i++) cypress(k, root, -38 + i * 4.4 + r(), -52 - r() * 6, 9 + r() * 5, M, 80 + i);
  if (o.merge !== false) mergeKeepVC(T, root);
  root.traverse((q) => { if (q.isMesh && q.material && q.material.transparent) skip.push(q); });
  const fight = V(1.6, 0, -1);
  root.userData = { kind: 'tatoiGarden', skipTone: skip, fog: ['#cfe0e8', 60, 1400], update: (t) => upd.forEach(f => f(t)),
    marks: { path: { start: V(0.3, 0, 11), end: V(0.4, 0, 0.8) }, fight, perch: MP.clone(), perchTop: V(MP.x, 3.14, MP.z), bench: V(BN.x + 0.05, 0, BN.z), benchYaw: Math.PI / 2, steward: V(MP.x - 0.9, 0, MP.z + 2.3),
      servants: [V(-2.0, 1.2, TZ + 0.6), V(1.6, 1.2, TZ + 0.9), V(4.8, 1.2, TZ + 0.4)], servantFace: [0.1, -0.1, -0.3], fountain: V(0, 0, FZ), vines: V(PX, 0, 2), palace: V(0, 0, PZ + PD / 2) },
    cams: { wide: { p: V(-1.6, 3.6, 19.5), l: V(1.4, 2.8, -12) }, path: { p: V(-0.9, 1.45, 15.5), l: V(0.4, 1.55, 6) }, fight: { p: V(-2.2, 1.55, 5.0), l: V(1.8, 0.9, -1.6) },
      perch: { p: V(8.9, 1.75, 6.6), l: V(MP.x + 0.2, 2.1, MP.z) }, palace: { p: V(-2.2, 1.9, -6.5), l: V(0, 4.8, PZ) }, vines: { p: V(PX + 0.5, 1.6, 10), l: V(PX - 0.3, 2.1, -4) } } };
  return root; }

// ---------------------------------------------------------------- interior helpers ---------------------------------
function viewTex(T, kind) { return cache(T, 'view' + kind, () => K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(kind === 'eng' ? 3 : 9), eng = kind === 'eng';
  const sk = x.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, eng ? '#9aa8b8' : '#5aa6ee'); sk.addColorStop(0.62, eng ? '#d4d8dc' : '#cfe6f6'); sk.addColorStop(1, '#eef0ea'); x.fillStyle = sk; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { const cx = r() * w, cy = h * (0.08 + r() * 0.3); x.fillStyle = eng ? '#e8eaee' : '#ffffff'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + (r() - 0.5) * 70, cy + (r() - 0.5) * 16, 16 + r() * 18, 0, TAU); x.fill(); } }
  x.fillStyle = eng ? '#8a9a98' : '#8aa0b8'; x.beginPath(); x.moveTo(0, h * 0.6); for (let u = 0; u <= w; u += 16) x.lineTo(u, h * (0.56 - 0.05 * fbm(u / 50, 1))); x.lineTo(w, h); x.lineTo(0, h); x.fill();
  x.fillStyle = eng ? '#5f8a4a' : '#8aa85a'; x.fillRect(0, h * 0.68, w, h);
  for (let i = 0; i < 8; i++) { const cx = r() * w, cy = h * (0.62 + r() * 0.08); x.fillStyle = eng ? (i % 2 ? '#3f6a3a' : '#4f7a42') : (i % 2 ? '#2f5a32' : '#5a8a3a'); if (!eng && i % 3 === 0) { x.beginPath(); x.ellipse(cx, cy - 30, 10, 46, 0, 0, TAU); x.fill(); } else { x.beginPath(); x.arc(cx, cy, 20 + r() * 18, 0, TAU); x.fill(); } }
  if (eng) { x.fillStyle = '#c8b8a0'; x.fillRect(0, h * 0.82, w, 10); for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(220,225,235,.35)'; x.lineWidth = 1; const u = r() * w, v = r() * h * 0.7; x.beginPath(); x.moveTo(u, v); x.lineTo(u - 6, v + 26); x.stroke(); } }
  else { x.fillStyle = '#f0e6d0'; x.fillRect(0, h * 0.8, w, 10); }
}, { normal: false, floor: 0 })); }
function booksTex(T) { return cache(T, 'books', () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(51), cols = ['#8a2a2a', '#2f4f7a', '#3f6a3a', '#7a4a2a', '#a8742a', '#5a2f5a', '#b8402a', '#2a2a3a', '#c8b48a'];
  x.fillStyle = '#3a2418'; x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h); let u = 0; while (u < w) { const bw = 12 + r() * 24, bh = h * (0.68 + r() * 0.3), c = cols[Math.floor(r() * cols.length)]; x.fillStyle = c; x.fillRect(u, h - bh, bw - 2, bh);
    x.fillStyle = '#e8b44c'; x.fillRect(u + 2, h - bh + 12, bw - 6, 3); x.fillRect(u + 2, h - bh + 20, bw - 6, 2); x.fillRect(u + 2, h - 22, bw - 6, 3); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(u + 3, h - bh, 3, bh); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(u + bw - 5, h - bh, 3, bh);
    hx.fillStyle = '#b0b0b0'; hx.fillRect(u, h - bh, bw - 2, bh); u += bw; } }, { strength: 2 })); }
// a wall along local x (centred), inner face at z = 0 facing +z; holes [{ c, w, y0, y1 }]
function wallH(k, p, len, H, holes, mat, t = 0.25) { const hs = [...holes].sort((a, b) => a.c - b.c); let x0 = -len / 2;
  const seg = (a, b, y0, y1) => { if (b - a > 0.01 && y1 - y0 > 0.01) k.box(b - a, y1 - y0, t, mat, (a + b) / 2, (y0 + y1) / 2, -t / 2, { p, r: 0, uv: 0.7, cls: 'silhouette', uvOff: new _T.Vector3((a + b) / 2, (y0 + y1) / 2, 0) }); };
  for (const h of hs) { seg(x0, h.c - h.w / 2, 0, H); seg(h.c - h.w / 2, h.c + h.w / 2, 0, h.y0); seg(h.c - h.w / 2, h.c + h.w / 2, h.y1, H); x0 = h.c + h.w / 2; } seg(x0, len / 2, 0, H); }
function dadoRun(k, p, cx, len, Hd, panel, trimM) { const n = Math.max(1, Math.round(len / 1.0)), pw = len / n; k.box(len, Hd, 0.05, panel, cx, Hd / 2, 0.025, { p, r: 0.005, uv: 0.6, cls: 'silhouette' });
  for (let i = 0; i < n; i++) k.box(pw - 0.2, Hd - 0.36, 0.04, panel, cx - len / 2 + (i + 0.5) * pw, Hd / 2 + 0.02, 0.06, { p, r: 0.02, uv: 0.6 });
  k.box(len + 0.02, 0.07, 0.09, trimM, cx, Hd, 0.05, { p, r: 0.02 }); k.box(len + 0.02, 0.16, 0.08, panel, cx, 0.08, 0.05, { p, r: 0.01 }); }
function cornice(k, p, len, H, mat) { k.box(len, 0.22, 0.16, mat, 0, H - 0.11, 0.08, { p, r: 0.02 }); k.box(len, 0.08, 0.28, mat, 0, H - 0.03, 0.14, { p, r: 0.02 }); k.box(len, 0.06, 0.08, mat, 0, H - 0.3, 0.04, { p, r: 0.01 }); }
function windowIn(k, p, x, y0, y1, w, M, view, frameM, { curtains = null, shutters = null } = {}) { const g = k.group(x, 0, 0, 0, p), h = y1 - y0, yc = (y0 + y1) / 2;
  const gl = k.mesh(new _T.PlaneGeometry(w, h), cache(_T, 'glass' + view, () => new _T.MeshBasicMaterial({ map: viewTex(_T, view).map, fog: false })), 0, yc, -0.22, { p: g, cast: false, keep: true, ink: 'none' });
  for (const sd of [-1, 1]) k.box(0.12, h + 0.2, 0.12, frameM, sd * (w / 2 + 0.06), yc, 0.02, { p: g, r: 0.015 }); k.box(w + 0.36, 0.14, 0.14, frameM, 0, y1 + 0.07, 0.03, { p: g, r: 0.02 }); k.box(w + 0.4, 0.07, 0.3, frameM, 0, y0 - 0.03, 0.08, { p: g, r: 0.015 });
  k.box(0.05, h, 0.05, frameM, 0, yc, -0.16, { p: g, r: 0.005 }); for (let j = 1; j < 4; j++) k.box(w, 0.04, 0.05, frameM, 0, y0 + j * h / 4, -0.16, { p: g, r: 0.005 });
  for (const sd of [-1, 1]) { k.box(0.04, h, 0.24, frameM, sd * (w / 2 - 0.02), yc, -0.12, { p: g, r: 0.005 }); }
  if (shutters) for (const sd of [-1, 1]) { const sg = k.group(sd * w / 2, 0, 0.02, sd * 1.9, g); k.box(w / 2, h, 0.04, shutters, -sd * w / 4, yc, 0, { p: sg, r: 0.008, uv: [0.4, 0.4] }); for (let j = 1; j < 9; j++) k.box(w / 2 - 0.08, 0.02, 0.03, shutters, -sd * w / 4, y0 + j * h / 9, 0.03, { p: sg, r: 0.004 }); }
  if (curtains) { for (const sd of [-1, 1]) { const cw = 0.7, ch = y1 + 0.3, geo = new _T.PlaneGeometry(cw, ch, 14, 10), P = geo.attributes.position;
      for (let i = 0; i < P.count; i++) { const u = P.getX(i) / cw + 0.5, v = P.getY(i) / ch + 0.5, gather = 1 - 0.5 * Math.exp(-Math.pow((v - 0.36) / 0.12, 2)); P.setX(i, (u - 0.5) * cw * gather + (1 - gather) * -sd * cw * 0.25); P.setZ(i, Math.sin(u * TAU * 3) * 0.05 + 0.14); }
      geo.computeVertexNormals(); geo.translate(0, ch / 2, 0); k.mesh(geo, curtains, sd * (w / 2 + 0.42), 0, 0, { p: g, ink: 'none', cls: 'silhouette' }); }
    k.cyl(0.03, 0.03, w + 1.8, M.brass, 0, y1 + 0.32, 0.2, { p: g, seg: 8, rot: [0, 0, Math.PI / 2] }); for (const sd of [-1, 1]) k.sph(0.06, M.brass, sd * (w / 2 + 0.92), y1 + 0.32, 0.2, { p: g }); }
  return g; }
function frameRing(k, p, w, h, b, d, mat, x, y, z) { const s = new _T.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
  const hole = new _T.Path(); const iw = w / 2 - b, ih = h / 2 - b; hole.moveTo(-iw, -ih); hole.lineTo(-iw, ih); hole.lineTo(iw, ih); hole.lineTo(iw, -ih); hole.closePath(); s.holes.push(hole); return k.ext(s, d, mat, x, y, z, { p, bevel: Math.min(0.02, b * 0.3) }); }
function picture(k, p, kind, x, y, w, h, M) { const g = k.group(x, y, 0.03, 0, p); frameRing(k, g, w, h, 0.1, 0.07, M.gold, 0, 0, 0.035); k.mesh(new _T.PlaneGeometry(w - 0.16, h - 0.16), cache(_T, 'pic' + kind, () => new _T.MeshStandardMaterial({ map: INT.paintingTex(_T, kind).map, roughness: 0.75 })), 0, 0, 0.02, { p: g, cast: false }); return g; }
function bottle(k, p, x, y, z, M, h = 0.22, mat = null) { const g = k.group(x, y, z, 0, p); k.lathe([[0, 0], [h * 0.22, 0], [h * 0.24, h * 0.04], [h * 0.24, h * 0.62], [h * 0.1, h * 0.78], [h * 0.08, h * 0.95], [h * 0.1, h], [0, h]], mat || M.bottle, 0, 0, 0, { p: g, seg: 12 });
  k.box(h * 0.36, h * 0.3, 0.005, M.paper, 0, h * 0.32, h * 0.24, { p: g, r: 0 }); k.cyl(h * 0.07, h * 0.08, h * 0.1, M.wood, 0, h + h * 0.04, 0, { p: g, seg: 8 }); return g; }

// ==================================================================================================================
// 2. SICKROOM
// ==================================================================================================================
// 8 m wide (x), 7 m deep (z), 4.6 m high; camera side (+z) open. Back wall z = -3.5 (damask) with the bed's carved
// headboard and a half-tester canopy; window wall x = -4 (two tall French windows, louvred shutters, sun shafts);
// right wall x = +4: panelled double door, portrait, chest of drawers, an icon corner with a red oil lamp.
export function sickroom(T, o = {}) { _T = T; const M = mats(T), root = new T.Group(); root.name = 'sickroom'; const k = makeKit(T, root), W = 8, D = 7, H = 4.6, skip = [], lamps = [], glows = [];
  const V = (x, y, z) => new T.Vector3(x, y, z); const sunDir = (o.sunDir || new T.Vector3(-0.66, 0.5, 0.28)).clone().normalize();
  const light = { ...INT.LIGHT.palace, env: { ...INT.LIGHT.palace.env, lamps: 0.8, fog: ['#d8b898', 40, 260] } };
  k.box(W, 0.1, D + 6, M.floor, 0, -0.05, 3, { r: 0, uv: 2.2, cls: 'silhouette' });
  { const g = new T.PlaneGeometry(4.4, 3.6).rotateX(-Math.PI / 2); k.mesh(g, M.carpet, 0.4, 0.012, -1.6, { cast: false, ink: 'none' }); }
  // back wall
  { const g = k.group(0, 0, -D / 2, 0); wallH(k, g, W, H, [], M.damaskG); dadoRun(k, g, 0, W, 1.0, M.trim, M.gold); cornice(k, g, W, H, M.trim);
    picture(k, g, 'queen', -2.6, 2.6, 0.9, 1.15, M); }
  // window wall (x = -W/2), windows at z = -1.6 and 1.4
  const winZ = [-1.6, 1.4], wy0 = 0.45, wy1 = 3.6, ww = 1.3;
  { const g = k.group(-W / 2, 0, 0, Math.PI / 2); wallH(k, g, D, H, winZ.map(z => ({ c: -z, w: ww, y0: wy0, y1: wy1 })), M.damaskG); cornice(k, g, D, H, M.trim);
    for (const [a, b] of [[-D / 2, -1.4 - ww / 2 - 0.1], [-1.4 + ww / 2 + 0.1, 1.6 - ww / 2 - 0.1], [1.6 + ww / 2 + 0.1, D / 2]]) dadoRun(k, g, (a + b) / 2, b - a, 1.0, M.trim, M.gold);
    for (const z of winZ) windowIn(k, g, -z, wy0, wy1, ww, M, 'garden', M.trim, { curtains: M.velvet, shutters: M.shutter });
    root.updateMatrixWorld(true); if (o.shafts !== false) shafts(T, root, winZ.map(z => [[-W / 2, wy0, z - ww / 2], [-W / 2, wy0, z + ww / 2], [-W / 2, wy1, z + ww / 2], [-W / 2, wy1, z - ww / 2]].map(a => V(...a))), sunDir, 8, '#ffe2a8', skip, 0.07); }
  // right wall (x = +W/2): door at z = 1.2
  const doorZ = 1.3;
  { const g = k.group(W / 2, 0, 0, -Math.PI / 2); const dc = doorZ, dw = 1.6, dh = 3.0; wallH(k, g, D, H, [{ c: dc, w: dw, y0: 0, y1: dh }], M.damaskG); cornice(k, g, D, H, M.trim);
    for (const [a, b] of [[-D / 2, dc - dw / 2 - 0.2], [dc + dw / 2 + 0.2, D / 2]]) dadoRun(k, g, (a + b) / 2, b - a, 1.0, M.trim, M.gold);
    frameRing(k, g, dw + 0.36, dh + 0.18, 0.18, 0.12, M.trim, dc, dh / 2 + 0.09, 0.04); k.box(dw + 0.7, 0.16, 0.24, M.trim, dc, dh + 0.3, 0.08, { p: g, r: 0.02 });
    for (const sd of [-1, 1]) { const leaf = k.group(dc + sd * dw / 4, 0, -0.06, 0, g); k.box(dw / 2 - 0.02, dh, 0.07, M.trim, 0, dh / 2, 0, { p: leaf, r: 0.01 }); for (const [y, h] of [[0.8, 1.0], [2.2, 1.3]]) frameRing(k, leaf, dw / 2 - 0.26, h, 0.045, 0.035, M.gold, 0, y, 0.05); k.sph(0.04, M.brass, -sd * (dw / 4 - 0.1), 1.25, 0.07, { p: leaf }); }
    picture(k, g, 'admiral', -1.0, 2.55, 1.0, 1.3, M);
    // chest of drawers under the portrait, an ewer and a clock on it
    { const c = k.group(-1.0, 0, 0.3, 0, g); k.box(1.3, 0.9, 0.55, M.walnut, 0, 0.45, 0, { p: c, r: 0.02, uv: 0.6 }); k.box(1.38, 0.05, 0.6, M.marble, 0, 0.92, 0, { p: c, r: 0.01 });
      for (let j = 0; j < 3; j++) { k.box(1.18, 0.22, 0.03, M.mahog, 0, 0.2 + j * 0.27, 0.28, { p: c, r: 0.01 }); for (const sd of [-1, 1]) k.sph(0.025, M.brass, sd * 0.3, 0.2 + j * 0.27, 0.31, { p: c, seg: 8 }); }
      k.box(0.28, 0.36, 0.16, M.gold, 0.35, 1.12, 0, { p: c, r: 0.03 }); k.cyl(0.09, 0.09, 0.02, M.porcelain, 0.35, 1.16, 0.08, { p: c, seg: 16, rot: [Math.PI / 2, 0, 0] });
      k.lathe([[0, 0], [0.07, 0], [0.1, 0.12], [0.06, 0.24], [0.08, 0.3], [0, 0.3]], M.blueP, -0.35, 0.95, 0, { p: c, seg: 12 }); }
    // icon corner: gold icon with a red glass oil lamp hanging in front
    { const ic = k.group(-2.75, 2.2, 0.03, 0, g); k.box(0.42, 0.55, 0.05, M.gold, 0, 0, 0, { p: ic, r: 0.02 }); k.box(0.34, 0.45, 0.02, M.mahog, 0, 0, 0.03, { p: ic, r: 0.005 }); k.sph(0.1, M.gold, 0, 0.08, 0.045, { p: ic, s: [1, 1, 0.2] }); k.box(0.14, 0.2, 0.01, M.blue, 0, -0.08, 0.045, { p: ic, r: 0 });
      k.cyl(0.004, 0.004, 0.5, M.brass, 0, -0.2, 0.25, { p: ic, seg: 4 }); const lm = k.lathe([[0, 0], [0.05, 0.01], [0.06, 0.06], [0.04, 0.09], [0, 0.09]], cache(T, 'redglass', () => new T.MeshStandardMaterial({ color: '#d8202a', emissive: '#ff3020', emissiveIntensity: 0.9, roughness: 0.2 })), 0, -0.55, 0.25, { p: ic, seg: 12 });
      const L = new T.PointLight('#ff6a4a', 1, 3, 2); L.position.set(0, -0.5, 0.3); L.userData.k = 1.2; ic.add(L); lamps.push(L); void lm; } }
  // ceiling: plaster with a moulded rose
  if (o.ceiling !== false) { k.box(W, 0.1, D, M.trim, 0, H + 0.05, 0, { r: 0, uv: 1.2, cls: 'silhouette' }); k.cyl(0.6, 0.7, 0.08, M.trim, 0.4, H - 0.04, -1.5, { seg: 16 });
    const ch = k.group(0.4, H - 0.08, -1.5, 0); k.cyl(0.012, 0.012, 0.9, M.brass, 0, -0.45, 0, { p: ch, seg: 6 }); k.lathe([[0, 0], [0.1, 0.02], [0.32, 0.12], [0.36, 0.18], [0, 0.2]], M.brass, 0, -1.1, 0, { p: ch, seg: 16 });
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; k.lathe([[0, 0], [0.08, 0.02], [0.1, 0.14], [0.06, 0.18], [0, 0.18]], M.porcelain, Math.cos(a) * 0.34, -0.98, Math.sin(a) * 0.34, { p: ch, seg: 10 }); } }
  // the bed: carved headboard, four turned posts, half-tester canopy with velvet drapes, mattress, sheets, pillows, coverlet
  const BX = 0.4, BZ0 = -3.4, BL = 2.25, BW = 1.75, MT = 0.74, foot = [];   // foot: footboard + foot posts, kept unmerged so a shot can hide them
  { const g = k.group(BX, 0, 0, 0); const zc = BZ0 + BL / 2;
    k.box(BW + 0.12, 0.32, BL, M.mahog, 0, 0.36, zc, { p: g, r: 0.03, uv: 0.6 }); k.box(BW, 0.2, BL - 0.1, M.linen, 0, 0.62, zc + 0.02, { p: g, r: 0.08 });
    const hs = new T.Shape(); hs.moveTo(-BW / 2 - 0.1, 0); hs.lineTo(BW / 2 + 0.1, 0); hs.lineTo(BW / 2 + 0.1, 1.3); hs.quadraticCurveTo(BW / 2, 1.62, 0.3, 1.66); hs.quadraticCurveTo(0.1, 1.95, 0, 1.98); hs.quadraticCurveTo(-0.1, 1.95, -0.3, 1.66); hs.quadraticCurveTo(-BW / 2, 1.62, -BW / 2 - 0.1, 1.3); hs.closePath();
    k.ext(hs, 0.1, M.mahog, 0, 0.2, BZ0 + 0.04, { p: g, bevel: 0.025 }); frameRing(k, g, BW - 0.3, 0.8, 0.06, 0.04, M.gold, 0, 1.05, BZ0 + 0.11); k.sph(0.1, M.gold, 0, 2.05, BZ0 + 0.1, { p: g, s: [1, 1, 0.5] });
    const fs = new T.Shape(); fs.moveTo(-BW / 2 - 0.1, 0); fs.lineTo(BW / 2 + 0.1, 0); fs.lineTo(BW / 2 + 0.1, 0.75); fs.quadraticCurveTo(0, 1.0, -BW / 2 - 0.1, 0.75); fs.closePath(); foot.push(k.ext(fs, 0.08, M.mahog, 0, 0.2, BZ0 + BL, { p: g, bevel: 0.02 }));
    for (const sd of [-1, 1]) for (const [z, hh] of [[BZ0 + 0.05, 3.3], [BZ0 + BL, 1.3]]) { (hh < 2 ? foot : []).push(k.lathe([[0, 0], [0.07, 0], [0.07, 0.3], [0.05, 0.36], [0.075, 0.5], [0.045, 0.7], [0.05, hh - 0.2], [0.07, hh - 0.12], [0.04, hh], [0, hh]], M.mahog, sd * (BW / 2 + 0.1), 0, z, { p: g, seg: 12 }), k.sph(0.07, M.gold, sd * (BW / 2 + 0.1), hh + 0.04, z, { p: g, seg: 10 })); }
    // sheets: bottom sheet over the mattress edge, folded-back top sheet, coverlet on the lower half, two big pillows
    k.box(BW + 0.06, 0.06, BL - 0.6, M.sheet, 0, 0.75, zc + 0.3, { p: g, r: 0.03 }); k.box(BW + 0.1, 0.32, 0.04, M.sheet, 0, 0.6, BZ0 + BL - 0.04, { p: g, r: 0.02 });
    for (const sd of [-1, 1]) k.box(0.04, 0.3, BL - 0.6, M.sheet, sd * (BW / 2 + 0.05), 0.61, zc + 0.3, { p: g, r: 0.02 });
    k.box(BW + 0.12, 0.08, 0.3, M.sheet, 0, 0.8, BZ0 + 0.95, { p: g, r: 0.04 }); k.box(BW + 0.1, 0.1, 1.1, M.velvetB, 0, 0.8, BZ0 + 1.65, { p: g, r: 0.05 });
    for (const sd of [-1, 1]) k.box(BW / 2 - 0.08, 0.2, 0.5, M.sheet, sd * BW / 4, 0.86, BZ0 + 0.42, { p: g, r: 0.09, rot: [-0.35, 0, 0] });
    // half tester: a carved crown-board over the head with gold fringe, velvet drapes falling to the posts
    k.box(BW + 0.6, 0.3, 1.0, M.mahog, 0, 3.4, BZ0 + 0.5, { p: g, r: 0.03, uv: 0.6 }); k.box(BW + 0.7, 0.08, 1.06, M.gold, 0, 3.24, BZ0 + 0.53, { p: g, r: 0.02 });
    { const cs = new T.Shape(); cs.moveTo(-0.5, 0); cs.quadraticCurveTo(-0.45, 0.3, 0, 0.5); cs.quadraticCurveTo(0.45, 0.3, 0.5, 0); cs.closePath(); k.ext(cs, 0.06, M.gold, 0, 3.55, BZ0 + 1.0, { p: g, bevel: 0.015 }); }
    for (const sd of [-1, 1]) { const cw = 0.75, chh = 3.2, geo = new T.PlaneGeometry(cw, chh, 12, 12), P = geo.attributes.position;
      for (let i = 0; i < P.count; i++) { const u = P.getX(i) / cw + 0.5, v = P.getY(i) / chh + 0.5, gath = 1 - 0.55 * Math.exp(-Math.pow((v - 0.42) / 0.1, 2)); P.setX(i, (u - 0.5) * cw * gath); P.setZ(i, Math.sin(u * TAU * 2.5) * 0.06); }
      geo.computeVertexNormals(); geo.translate(0, chh / 2, 0); k.mesh(geo, M.velvet, sd * (BW / 2 + 0.25), 0.05, BZ0 + 0.55, { p: g, ink: 'none', cls: 'silhouette', rot: [0, sd * 1.25, 0] }); }
    k.mesh(new T.PlaneGeometry(BW + 0.4, 2.1), M.velvet, 0, 2.2, BZ0 + 0.03, { p: g, ink: 'none', cls: 'silhouette', cast: false }); }
  // bedside table (left): marble top, basin and ewer, bandage rolls, brown bottles, a spoon and a glass
  const TB = V(-1.4, 0, -3.0);
  { const g = k.group(TB.x, 0, TB.z, 0); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.lathe([[0, 0], [0.03, 0], [0.025, 0.2], [0.04, 0.4], [0.025, 0.7], [0, 0.7]], M.walnut, sx * 0.24, 0, sz * 0.2, { p: g, seg: 8 });
    k.box(0.6, 0.12, 0.5, M.walnut, 0, 0.66, 0, { p: g, r: 0.02 }); k.box(0.66, 0.04, 0.56, M.marble, 0, 0.74, 0, { p: g, r: 0.01 }); k.box(0.5, 0.03, 0.4, M.walnut, 0, 0.18, 0, { p: g, r: 0.01 });
    k.lathe([[0, 0], [0.09, 0], [0.18, 0.06], [0.2, 0.1], [0, 0.08]], M.porcelain, -0.1, 0.76, -0.04, { p: g, seg: 18 }); k.lathe([[0, 0], [0.06, 0], [0.08, 0.1], [0.05, 0.2], [0.06, 0.28], [0, 0.28]], M.porcelain, -0.1, 0.78, -0.04, { p: g, seg: 14 });
    k.cyl(0.15, 0.15, 0.01, M.water, -0.1, 0.84, -0.04, { p: g, seg: 18 });
    for (const [x, z, h] of [[0.16, -0.12, 0.2], [0.22, 0.02, 0.15], [0.1, 0.1, 0.12]]) bottle(k, g, x, 0.76, z, M, h);
    for (const [x, z] of [[-0.18, 0.16], [0.0, 0.18]]) { k.cyl(0.045, 0.045, 0.1, M.linen, x, 0.81, z, { p: g, seg: 14, rot: [0, 0, Math.PI / 2] }); }
    k.box(0.36, 0.008, 0.05, M.linen, -0.1, 0.765, 0.2, { p: g, r: 0, rot: [0, 0.3, 0] }); k.cyl(0.03, 0.025, 0.09, cache(T, 'glassC', () => new T.MeshStandardMaterial({ color: '#cfe6f0', roughness: 0.05, transparent: true, opacity: 0.6 })), 0.25, 0.8, 0.17, { p: g, seg: 12 }); }
  // second bedside table (right): oil lamp, more bottles, a bowl of grapes
  { const g = k.group(BX + BW / 2 + 0.55, 0, -3.0, 0); k.box(0.55, 0.72, 0.45, M.walnut, 0, 0.36, 0, { p: g, r: 0.02, uv: 0.6 }); k.box(0.6, 0.04, 0.5, M.marble, 0, 0.74, 0, { p: g, r: 0.01 });
    k.lathe([[0, 0], [0.08, 0], [0.09, 0.03], [0.04, 0.08], [0.1, 0.2], [0.06, 0.28], [0.03, 0.3], [0, 0.3]], M.brass, -0.1, 0.76, 0, { p: g, seg: 14 });
    k.lathe([[0, 0], [0.05, 0], [0.08, 0.08], [0.08, 0.16], [0.05, 0.26], [0, 0.26]], cache(T, 'chim', () => new T.MeshStandardMaterial({ color: '#fff4d8', emissive: '#ffcc70', emissiveIntensity: 1.1, roughness: 0.2 })), -0.1, 1.06, 0, { p: g, seg: 12 });
    const L = new T.PointLight('#ffc888', 3, 6, 1.8); L.position.set(-0.1, 1.2, 0.1); L.userData.k = 3; g.add(L); lamps.push(L);
    bottle(k, g, 0.15, 0.76, -0.1, M, 0.18); bottle(k, g, 0.2, 0.76, 0.1, M, 0.13, M.blueP); }
  // chairs for the watchers, the doctor's leather bag on one, a stool with a basin of rolled bandages at the foot
  const chair = (x, z, ry) => { const g = k.group(x, 0, z, ry); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.025, 0.02, 0.45, M.walnut, sx * 0.2, 0.225, sz * 0.19, { p: g, seg: 8 });
    k.box(0.52, 0.07, 0.48, M.walnut, 0, 0.46, 0, { p: g, r: 0.02 }); k.box(0.46, 0.07, 0.42, M.velvet, 0, 0.52, 0.01, { p: g, r: 0.03 }); for (const sx of [-1, 1]) k.box(0.04, 0.6, 0.04, M.walnut, sx * 0.21, 0.78, -0.21, { p: g, r: 0.01 });
    k.box(0.48, 0.08, 0.05, M.walnut, 0, 1.08, -0.21, { p: g, r: 0.02 }); k.box(0.36, 0.45, 0.04, M.velvet, 0, 0.8, -0.2, { p: g, r: 0.02 }); return g; };
  chair(-2.7, -0.6, 0.9); const c2 = chair(2.8, -0.3, -1.6);
  { const bag = k.group(0, 0.56, 0.02, 0.2, c2); k.box(0.42, 0.24, 0.2, M.leather, 0, 0.12, 0, { p: bag, r: 0.06 }); k.box(0.44, 0.04, 0.22, M.leather, 0, 0.25, 0, { p: bag, r: 0.02 });
    k.mesh(new T.TorusGeometry(0.1, 0.015, 6, 14, Math.PI), M.leather, 0, 0.27, 0, { p: bag, ink: 'none' }); for (const sd of [-1, 1]) k.box(0.03, 0.03, 0.03, M.brass, sd * 0.14, 0.25, 0.11, { p: bag, r: 0.005 }); }
  { const s = k.group(-0.75, 0, 0.0, 0); k.cyl(0.2, 0.18, 0.45, M.walnut, 0, 0.225, 0, { p: s, seg: 12 }); k.lathe([[0, 0], [0.1, 0], [0.2, 0.06], [0.22, 0.1], [0, 0.08]], M.porcelain, 0, 0.45, 0, { p: s, seg: 16 });
    for (let i = 0; i < 4; i++) k.cyl(0.04, 0.04, 0.09, M.linen, Math.cos(i * 1.6) * 0.09, 0.53, Math.sin(i * 1.6) * 0.09, { p: s, seg: 12, rot: [0, i, Math.PI / 2] }); }
  for (const m of foot) m.userData.keep = true;
  if (o.merge !== false) mergeKeepVC(T, root);
  root.traverse((q) => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.push(q); });
  const bed = V(BX, MT + 0.08, BZ0 + 1.15), bedHead = V(BX, 0.98, BZ0 + 0.45);
  const docs = [V(BX - BW / 2 - 0.55, 0, -2.0), V(BX + BW / 2 + 0.6, 0, -1.75), V(BX + 1.25, 0, -0.45)];
  const face = (p) => Math.atan2(bed.x - p.x, bed.z - p.z);
  root.userData = { kind: 'sickroom', size: { W, D, H }, sunDir, light, lamps, skipTone: skip, fog: light.env.fog, footParts: foot, update: () => { for (const m of foot) m.visible = true; },   // a shot may hide footParts after update()
    marks: { bed, bedHead, bedAxis: V(0, 0, -1), bedYaw: Math.PI, doctors: docs, doctorFace: docs.map(face), door: V(W / 2 - 0.8, 0, doorZ), window: V(-W / 2 + 0.9, 0, winZ[0]), table: V(TB.x, 0.76, TB.z), stool: V(-0.75, 0.5, 0) },
    cams: { wide: { p: V(1.6, 2.2, 7.6), l: V(0.3, 1.45, -2.2) }, bed: { p: V(BX - 0.45, 2.2, 0.85), l: V(BX + 0.05, 1.0, -2.5) }, door: { p: V(-2.8, 1.65, -1.4), l: V(W / 2, 1.5, doorZ + 0.4) },
      table: { p: V(TB.x + 0.15, 1.55, TB.z + 1.3), l: V(TB.x, 0.84, TB.z) } } };
  return root; }

// ---------------------------------------------------------------------------------------------------------------
// BORDER POST (ep 027: "His mother isn't allowed into the country"). A mountain frontier on a dusty road that runs
// along x (abroad at +x, Greece at -x): a blue-and-white striped lifting barrier pivoting at x = -2.3, a striped sentry
// box, the flagpole with the Greek flag, a sign board, a small stone customs house, pines, olives and blue ridges
// behind (-z). Not one of the page's SETS: the page adds it as a prop far from everything and uses the garden's sky.
//   marks: pivot (barrier hinge), stop (where the traveller is halted), from (traveller's start, far right), guard
//          (soldier's post at the barrier), sentry (in the sentry box door)
//   cams:  main (front three-quarter on the barrier, both figures), low (close on the barrier arm)
//   userData.arm: the barrier arm Group (rotation.z: 0 = down across the road, ~1.35 = raised); update(t) waves the flag
export function borderPost(T, o = {}) { _T = T; const M = mats(T), root = new T.Group(); root.name = 'borderPost'; const k = makeKit(T, root), r = K.rng(o.seed ?? 13), skip = [], upd = [];
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const blue = cache(T, 'grBlue', () => new T.MeshStandardMaterial({ color: '#1a64c0', roughness: 0.55 })), white = M.white;
  // ground: dry grass, the road in packed dirt with a stone kerb on the near side, ruts of gravel
  k.box(240, 0.2, 240, M.lawnDry, 0, -0.1, -60, { r: 0, uv: 3.2, cls: 'silhouette', cast: false });
  k.box(80, 0.04, 4.2, M.dirtP, 0, 0.02, 0.4, { r: 0, uv: 2.2, cast: false, cls: 'silhouette' });
  for (const z of [-1.75, 2.55]) for (let x = -30; x < 30; x += 0.9) k.box(0.8, 0.14 + r() * 0.05, 0.3, M.stone, x + r() * 0.1, 0.07, z + (r() - 0.5) * 0.06, { r: 0.04, uv: 0.4, rot: [0, (r() - 0.5) * 0.12, 0] });
  // barrier: pivot post with a counterweight box, the striped arm (blue/white bands), a forked rest post across the road
  const PV = V(-2.3, 1.05, -1.2), arm = new T.Group(); arm.position.copy(PV); arm.userData.keep = true; root.add(arm);
  k.box(0.32, 1.15, 0.32, M.stone, PV.x, 0.575, PV.z, { r: 0.03, uv: 0.5 }); k.box(0.42, 0.1, 0.42, M.stone, PV.x, 1.18, PV.z, { r: 0.02 });
  k.box(0.06, 0.34, 0.5, M.iron, PV.x, PV.y, PV.z, { r: 0.01 });
  { const L = 5.2, n = 10; for (let i = 0; i < n; i++) k.box(L / n + 0.002, 0.16, 0.16, i % 2 ? white : blue, 0.2 + (i + 0.5) * L / n, 0, 0, { p: arm, r: 0.02 });
    k.box(0.7, 0.36, 0.36, M.iron, -0.45, 0, 0, { p: arm, r: 0.03 }); k.sph(0.09, M.brass, 0, 0, 0.18, { p: arm, seg: 10 });
    const sg = k.group(2.3, 0, 0, 0, arm); k.cyl(0.32, 0.32, 0.04, cache(T, 'stopRed', () => new T.MeshStandardMaterial({ color: '#d8262a', roughness: 0.5 })), 0, -0.34, 0, { p: sg, seg: 20, rot: [Math.PI / 2, 0, 0] });
    k.cyl(0.24, 0.24, 0.05, white, 0, -0.34, 0, { p: sg, seg: 20, rot: [Math.PI / 2, 0, 0] }); k.box(0.3, 0.07, 0.06, cache(T, 'stopRed'), 0, -0.34, 0.03, { p: sg, r: 0.01 }); k.box(0.05, 0.2, 0.05, M.iron, 0, -0.15, 0, { p: sg, r: 0.01 }); }
  arm.rotation.z = 1.35;
  { const fx = PV.x + 5.2, g = k.group(fx, 0, PV.z, 0); k.box(0.2, 0.9, 0.2, M.stone, 0, 0.45, 0, { p: g, r: 0.03 }); for (const sd of [-1, 1]) k.box(0.05, 0.22, 0.05, M.iron, 0, 1.0, sd * 0.1, { p: g, r: 0.01 }); }
  // sentry box: striped planks, a pitched roof, a bench inside
  { const g = k.group(-4.4, 0, -2.6, 0.35); for (let i = 0; i < 6; i++) for (const [x, z, ry] of [[-0.55, 0, Math.PI / 2], [0.55, 0, Math.PI / 2], [0, -0.55, 0]]) k.box(0.19, 2.2, 0.06, i % 2 ? white : blue, x + (ry ? 0 : -0.47 + i * 0.19), 1.1, z + (ry ? -0.47 + i * 0.19 : 0), { p: g, r: 0.01, rot: [0, ry, 0] });
    k.box(1.3, 0.1, 1.3, M.woodG, 0, 2.25, 0, { p: g, r: 0.02 }); const rs = new T.Shape(); rs.moveTo(-0.8, 0); rs.lineTo(0.8, 0); rs.lineTo(0, 0.55); rs.closePath(); k.ext(rs, 1.4, M.roof, 0, 2.3, -0.7, { p: g, bevel: 0.02 });
    k.box(0.9, 0.08, 0.35, M.woodG, 0, 0.5, -0.3, { p: g, r: 0.01 }); k.box(1.2, 0.08, 1.2, M.stone, 0, 0.04, 0, { p: g, r: 0.02 }); }
  // flagpole with the Greek flag, on a stone plinth
  { const g = k.group(-6.2, 0, -3.8, 0); k.box(1.0, 0.4, 1.0, M.ashlar, 0, 0.2, 0, { p: g, r: 0.03 }); k.cyl(0.05, 0.07, 7.5, M.white, 0, 4.1, 0, { p: g, seg: 10 }); k.sph(0.1, M.gold, 0, 7.9, 0, { p: g });
    const f = wavingFlag(T, M, 2.1, 1.4, 1); f.position.set(0.05, 7.0, 0); f.rotation.y = -0.5; g.add(f); upd.push(f.userData.update); }
  // sign board on two posts: the country's name, painted
  { const c = document.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#f4efe2'; x.fillRect(0, 0, 512, 200); x.strokeStyle = '#1a64c0'; x.lineWidth = 18; x.strokeRect(9, 9, 494, 182);
    x.fillStyle = '#1a3a7a'; x.font = '900 112px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ΕΛΛΑΣ', 256, 108); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const g = k.group(-0.4, 0, -2.4, 0.15); for (const sd of [-1, 1]) k.box(0.1, 2.0, 0.1, M.woodG, sd * 0.75, 1.0, 0, { p: g, r: 0.01 }); k.box(1.8, 0.72, 0.06, M.woodG, 0, 1.75, -0.02, { p: g, r: 0.01 });
    k.mesh(new T.PlaneGeometry(1.66, 0.62), new T.MeshStandardMaterial({ map: tx, roughness: 0.8 }), 0, 1.75, 0.015, { p: g, ink: 'none', cast: false }); }
  // customs house: a small one-storey stone house with a tiled roof, a lamp, barrels and a cart by the door
  { const h = house(T, k, M, r, 7.5, 1, '#efe0c0', { door: 1 }); h.position.set(-7.5, 0, -6.2); root.add(h); }
  { const g = k.group(3.4, 0, -2.6, 0); for (let i = 0; i < 3; i++) k.cyl(0.26, 0.26, 0.7, M.wood, i * 0.58 - 0.3, 0.35, (i % 2) * 0.2, { p: g, seg: 14 }); k.box(0.6, 0.45, 0.5, M.woodG, 1.3, 0.22, 0.1, { p: g, r: 0.02, uv: 0.5 }); k.box(0.5, 0.4, 0.45, M.woodG, 1.25, 0.65, 0.05, { p: g, r: 0.02, uv: 0.5, rot: [0, 0.3, 0] }); }
  // a stone milestone and a lamp post at the barrier
  k.box(0.36, 0.7, 0.24, M.ashlar, 1.6, 0.35, -2.1, { r: 0.08 });
  { const g = k.group(-3.1, 0, -1.9, 0); k.lathe([[0, 0], [0.12, 0], [0.12, 0.1], [0.06, 0.2], [0.04, 2.8], [0, 2.8]], M.iron, 0, 0, 0, { p: g, seg: 8 }); k.box(0.24, 0.32, 0.24, cache(T, 'lampG', () => new T.MeshStandardMaterial({ color: '#f8ecc8', roughness: 0.3, emissive: '#f0d090', emissiveIntensity: 0.5 })), 0, 2.95, 0, { p: g, r: 0.03 }); k.box(0.32, 0.06, 0.32, M.iron, 0, 3.14, 0, { p: g, r: 0.01 }); }
  // telegraph poles along the far verge
  for (let i = 0; i < 6; i++) { const x = -16 + i * 7.5, g = k.group(x, 0, -4.4, 0); k.cyl(0.08, 0.1, 5.5, M.woodG, 0, 2.75, 0, { p: g, seg: 7 }); k.box(1.2, 0.08, 0.08, M.woodG, 0, 5.2, 0, { p: g, r: 0.01 }); }
  for (const dx of [-0.5, 0.5]) k.tube(Array.from({ length: 11 }, (_, j) => [-16 + j * 3.75, 5.28 - (j % 2) * 0.25, -4.4 + dx * 0.04]).map((p, j) => [p[0] + dx, p[1], p[2]]), 0.01, M.iron, { segs: 80, radial: 3 });
  // trees: pines and olives behind the post, cypress on the slopes, scrub and grass tufts on the verges
  for (const [x, z, h, kind] of [[-11, -9, 11, 'pine'], [4.5, -9, 9, 'pine'], [9, -7, 5, 'olive'], [-2.5, -8.5, 5, 'olive'], [13, -12, 12, 'pine'], [-15, -6, 5, 'olive'], [7.5, -4.4, 4, 'olive']]) (kind === 'pine' ? pine : olive)(k, root, x, z, h, M, (x * 7 | 0) + 300);
  for (let i = 0; i < 20; i++) cypress(k, root, -40 + i * 4.4 + r() * 2, -24 - r() * 10, 7 + r() * 5, M, 400 + i);
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 36, z = r() < 0.5 ? -2.2 - r() * 5 : 3 + r() * 4; if (Math.abs(x + 2.3) < 1.2 && z < 0) continue; clump(k, root, r, 0.18 + r() * 0.25, r() < 0.4 ? M.olive : M.scrub, x, 0.1, z, [1.4, 0.7, 1.4]); }
  for (let i = 0; i < 50; i++) { const x = (r() - 0.5) * 30, z = r() < 0.6 ? -2.0 - r() * 4 : 2.8 + r() * 3; const t = NAT.grassTuft(T, { seed: 500 + i, height: 0.25 + r() * 0.2, base: '#7a8a3a', tip: '#d8c870' }); t.position.set(x, 0, z); root.add(t); }
  // mountains: two ridges of blue-green hills behind
  root.add(ridge(T, { R: 140, a0: -0.8, a1: 0.8, h: 46, depth: 80, seed: 3, color: '#6a8a5a', top: '#9ab07a', y0: -2 }));
  root.add(ridge(T, { R: 320, a0: -0.7, a1: 0.7, h: 120, depth: 140, seed: 8, color: '#7a92b0', top: '#c8d4e4', y0: -6 }));
  if (o.merge !== false) mergeKeepVC(T, root);
  root.traverse((q) => { if (q.isMesh && q.material && q.material.transparent) skip.push(q); });
  root.userData = { kind: 'borderPost', arm, skipTone: skip, fog: ['#d8e4ee', 60, 900], update: (t) => upd.forEach(f => f(t)),
    marks: { pivot: PV.clone(), stop: V(0.6, 0, 0.5), from: V(5.5, 0, 0.6), guard: V(-0.55, 0, 0.75), sentry: V(-4.1, 0, -1.9) },
    cams: { main: { p: V(1.0, 1.35, 6.2), l: V(-0.3, 1.25, 0.2) }, low: { p: V(-0.6, 0.9, 3.4), l: V(0.4, 1.0, -0.6) } } };
  return root; }

// ==================================================================================================================
// 3. GERM DIAGRAM (the "You see," beat)
// ==================================================================================================================
// A floating cut-away block of skin, 2.0 m wide (x) x 1.4 m deep (z) x 1.9 m tall, top surface at y = 0; the cut face
// looks at the camera (+z). Layers: epidermis (pink), dermis (light pink, with the vessel), fat (yellow lobules), muscle
// (red, striated). A row of tooth punctures sits near the front edge so the wound channel shows on the cut face; the
// vessel is a red tube along x, cut open on the camera side. update(t, { k }) (k is kept between calls if omitted).
export function germDiagram(T, o = {}) { _T = T; const M = mats(T), root = new T.Group(); root.name = 'germDiagram'; const k = makeKit(T, root), skip = [];
  const V = (x, y, z) => new T.Vector3(x, y, z); const SW = 2.0, SD = 1.4, NS2 = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
  const X = (t, o2 = {}) => new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: NS2, roughness: 0.6, ...o2 });
  const skinM = X(skinTex(T), { roughness: 0.55 }), dermM = new T.MeshStandardMaterial({ color: '#f8c8b8', roughness: 0.7 }), fatM = X(fatTex(T), { roughness: 0.5 }), musM = X(muscleTex(T), { roughness: 0.5 });
  // backdrop: a soft teal-to-violet gradient card far behind, and a big pale disc "spotlight" behind the slab
  { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#2a5aa8'); g.addColorStop(0.55, '#4fa0c8'); g.addColorStop(1, '#8a6ac8'); x.fillStyle = g; x.fillRect(0, 0, 64, 512);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const bd = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ map: t, fog: false })); bd.position.set(0, -1, -12); bd.userData.inkClass = 'hidden'; bd.userData.noDepth = true; bd.userData.keep = true; root.add(bd); skip.push(bd);
    const c2 = document.createElement('canvas'); c2.width = c2.height = 256; const y = c2.getContext('2d'), rg = y.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, 'rgba(220,250,255,.55)'); rg.addColorStop(1, 'rgba(220,250,255,0)'); y.fillStyle = rg; y.fillRect(0, 0, 256, 256);
    const t2 = new T.CanvasTexture(c2); t2.colorSpace = T.SRGBColorSpace; const sp = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ map: t2, transparent: true, depthWrite: false, fog: false })); sp.position.set(0, -0.6, -11.9); sp.userData.inkClass = 'hidden'; sp.userData.noDepth = true; sp.userData.keep = true; root.add(sp); skip.push(sp);
    // floating dust motes / cells in the background
    const r = K.rng(5); for (let i = 0; i < 26; i++) { const m = new T.Mesh(new T.SphereGeometry(0.05 + r() * 0.09, 12, 8), new T.MeshBasicMaterial({ color: i % 3 ? '#9ad8f0' : '#c8a8f0', transparent: true, opacity: 0.45, fog: false })); m.position.set((r() - 0.5) * 7, -3 + r() * 5.5, -3 - r() * 6); m.userData.inkClass = 'hidden'; m.userData.keep = true; root.add(m); skip.push(m); } }
  // layers: [top, bottom, material]
  const VY = -0.43, VZ = SD / 2, VR = 0.13;   // vessel along x, centred on the cut face: the dermis is recessed round it
  const L = [[0, -0.1, skinM], [-0.1, VY + VR, dermM], [VY - VR, -0.62, dermM], [-0.62, -1.22, fatM], [-1.22, -1.9, musM]];
  for (const [a, b, m] of L) k.box(SW, a - b, SD, m, 0, (a + b) / 2, 0, { r: 0.006, uv: 0.8 });
  k.box(SW, 2 * VR, SD - VR, dermM, 0, VY, -VR / 2, { r: 0, uv: 0.8 });
  // a gentle wavy skin top (bumps) and a few hairs
  { const g = new T.PlaneGeometry(SW - 0.02, SD - 0.02, 40, 28).rotateX(-Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, 0.006 + 0.018 * Math.sin(x * 7) * Math.sin(z * 6) + 0.01 * fbm(x * 4, z * 4)); } g.computeVertexNormals(); k.mesh(g, skinM, 0, 0, 0, { ink: 'none', uv: 0.8 }); }
  { const r = K.rng(9); for (let i = 0; i < 22; i++) { const x = (r() - 0.5) * (SW - 0.2), z = (r() - 0.5) * (SD - 0.2); if (Math.hypot(x + 0.35, z - 0.45) < 0.35) continue; k.tube([[x, 0, z], [x + 0.03, 0.08, z + 0.02], [x + 0.09, 0.14, z + 0.05]], 0.0045, cache(T, 'hair', () => new T.MeshStandardMaterial({ color: '#4a2a1a', roughness: 0.6 })), { segs: 6, radial: 4 }); } }
  // dermis detail on the cut face: wavy papillae line, little capillary loops, a hair follicle and a sweat gland coil
  { const fz = SD / 2 + 0.004; const pts = []; for (let i = 0; i <= 40; i++) { const x = -SW / 2 + i / 40 * SW; pts.push([x, -0.12 - 0.035 * (0.5 + 0.5 * Math.sin(i * 1.4)), fz]); } k.tube(pts, 0.008, cache(T, 'papil', () => new T.MeshStandardMaterial({ color: '#d87a7a', roughness: 0.6 })), { segs: 80, radial: 4 });
    for (let i = 0; i < 6; i++) { const x = 0.25 + i * 0.12; k.tube([[x, -0.4, fz], [x - 0.02, -0.18, fz], [x + 0.04, -0.17, fz], [x + 0.03, -0.4, fz]], 0.007, M.red, { segs: 12, radial: 4 }); }
    k.tube([[0.75, 0.06, fz], [0.73, -0.05, fz], [0.7, -0.35, fz], [0.68, -0.5, fz]], 0.009, cache(T, 'hair', () => new T.MeshStandardMaterial({ color: '#4a2a1a', roughness: 0.6 })), { segs: 10, radial: 4 }); k.sph(0.04, cache(T, 'foll', () => new T.MeshStandardMaterial({ color: '#e8a08a', roughness: 0.6 })), 0.68, -0.52, fz, { s: [1, 1.4, 0.3] });
    const coil = []; for (let i = 0; i <= 30; i++) { const a = i * 0.7; coil.push([-0.75 + Math.cos(a) * 0.04 + i * 0.002, -0.5 + Math.sin(a) * 0.03, fz]); } k.tube([[-0.68, 0.0, fz], [-0.7, -0.3, fz], ...coil], 0.007, cache(T, 'gland', () => new T.MeshStandardMaterial({ color: '#7aa8d8', roughness: 0.6 })), { segs: 60, radial: 4 }); }
  // the vessel: a tube along x through the dermis, cut open on the camera side (half shell + inner dark-red lumen)
  { const sm = cache(T, 'lumen', () => new T.MeshStandardMaterial({ color: '#a8182a', roughness: 0.5, side: T.DoubleSide, emissive: '#400008', emissiveIntensity: 0.3 })), wm = cache(T, 'vrim', () => new T.MeshStandardMaterial({ color: '#e84a4a', roughness: 0.4 }));
    const shell = new T.CylinderGeometry(VR, VR, SW - 0.004, 28, 1, true, Math.PI / 2, Math.PI); shell.rotateZ(-Math.PI / 2); k.mesh(shell, sm, 0, VY, VZ, { ink: 'none', cast: false });
    for (const sd of [-1, 1]) k.box(SW - 0.004, 0.035, 0.03, wm, 0, VY + sd * (VR + 0.012), VZ, { r: 0.01 });
    const cap = new T.CircleGeometry(VR, 20, Math.PI / 2, Math.PI); for (const sd of [-1, 1]) { const c = k.mesh(cap.clone(), wm, sd * (SW / 2 - 0.003), VY, VZ, { ink: 'none', cast: false }); c.rotation.y = sd * Math.PI / 2; } }
  // bite: an arc of 5 tooth punctures near the front edge, and the wound channel down to the vessel on the cut face
  const BITE = V(-0.35, 0, 0.45), punct = [];
  { const pm = cache(T, 'punct', () => new T.MeshStandardMaterial({ color: '#6a0f18', roughness: 0.5 })), rim = cache(T, 'prim', () => new T.MeshStandardMaterial({ color: '#c8303a', roughness: 0.5 }));
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45, x = BITE.x + Math.sin(a) * 0.3, z = BITE.z - 0.18 + Math.cos(a) * 0.2, rr = 0.04 - Math.abs(i - 2) * 0.005;
      const pit = k.mesh(new T.CircleGeometry(rr, 14).rotateX(-Math.PI / 2), pm, x, 0.034, z, { ink: 'none', cast: false }); pit.scale.set(1, 1, 0.55); pit.rotation.y = -a;
      const rg = k.mesh(new T.RingGeometry(rr, rr * 1.45, 16).rotateX(-Math.PI / 2), rim, x, 0.032, z, { ink: 'none', cast: false }); rg.scale.set(1, 1, 0.55); rg.rotation.y = -a; punct.push(V(x, 0, z)); }
    const fz = SD / 2 + 0.006, ch = new T.Shape(); ch.moveTo(-0.06, 0.02); ch.lineTo(0.06, 0.02); ch.quadraticCurveTo(0.03, -0.2, 0.012, VY + VR - 0.02); ch.lineTo(-0.012, VY + VR - 0.02); ch.quadraticCurveTo(-0.03, -0.2, -0.06, 0.02); ch.closePath();
    k.mesh(new T.ShapeGeometry(ch, 8), pm, BITE.x, 0, fz, { ink: 'none', cast: false }); }
  // inflammation: a red glow decal spreading over the skin from the bite (additive), and the skin swelling slightly
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 256; { const x = glowC.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,40,30,1)'); g.addColorStop(0.45, 'rgba(240,40,40,.6)'); g.addColorStop(1, 'rgba(240,40,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  const glowT = new T.CanvasTexture(glowC); glowT.colorSpace = T.SRGBColorSpace; const glow = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, opacity: 0, fog: false }));
  glow.position.set(BITE.x, 0.04, BITE.z - 0.15); glow.userData.inkClass = 'hidden'; glow.userData.noDepth = true; glow.userData.keep = true; glow.renderOrder = 3; root.add(glow); skip.push(glow);
  const glowF = new T.Mesh(new T.PlaneGeometry(1, 1), glow.material.clone()); glowF.position.set(BITE.x, -0.2, SD / 2 + 0.012); glowF.userData.inkClass = 'hidden'; glowF.userData.noDepth = true; glowF.userData.keep = true; glowF.renderOrder = 3; root.add(glowF); skip.push(glowF);
  // red blood cells drifting along the vessel (always), germs (k-driven)
  const cells = [], cellM = cache(T, 'rbc', () => new T.MeshStandardMaterial({ color: '#e8303a', roughness: 0.4 })), cellG = new T.TorusGeometry(0.035, 0.022, 8, 14), r = K.rng(13);
  for (let i = 0; i < 14; i++) { const m = new T.Mesh(cellG, cellM); m.userData.keep = true; m.userData.inkClass = 'occluder'; m.castShadow = false; root.add(m); cells.push({ m, ph: r(), y: (r() - 0.5) * VR * 1.1, z: -r() * VR * 0.7, rot: r() * 6 }); }
  const germGeo = (() => { const parts = [new T.SphereGeometry(0.075, 18, 12)]; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, e = (i % 2 - 0.5) * 0.9; const s = new T.SphereGeometry(0.02, 8, 6); s.translate(Math.cos(a) * Math.cos(e) * 0.078, Math.sin(e) * 0.078, Math.sin(a) * Math.cos(e) * 0.078); parts.push(s); }
    const BG = parts.map(g => { g.deleteAttribute('uv'); return g; }); const sph = parts[0]; return { sph, bumps: BG.slice(1) }; })();
  const germM = new T.MeshStandardMaterial({ map: germTex(T), roughness: 0.45, emissive: '#2a6a10', emissiveIntensity: 0.25 }), bumpM = new T.MeshStandardMaterial({ color: '#3f9a2a', roughness: 0.5 });
  const eyeM = new T.MeshBasicMaterial({ color: '#17121c' }), eyeG = new T.SphereGeometry(0.012, 8, 6);
  const NG = o.germs ?? 44, germs = [];
  for (let i = 0; i < NG; i++) { const g = new T.Group(); g.userData.keep = true; const b = new T.Mesh(germGeo.sph, germM); b.castShadow = false; g.add(b); for (const bg of germGeo.bumps) { const q = new T.Mesh(bg, bumpM); g.add(q); }
    for (const sd of [-1, 1]) { const e = new T.Mesh(eyeG, eyeM); e.position.set(sd * 0.024, 0.018, 0.07); g.add(e); } g.traverse(q => { q.userData.inkClass = 'occluder'; });
    root.add(g); germs.push({ g, ph: r(), a: r() * TAU, rad: r(), born: i < 5 ? 0 : 0.3 + (i - 5) / (NG - 5) * 0.3, par: 0, lane: (r() - 0.5), dep: r(), spd: 0.7 + r() * 0.6, wob: r() * 6, sz: 0.85 + r() * 0.35 }); }
  const FZ = SD / 2 + 0.07, P0 = V(BITE.x, VY + VR + 0.02, FZ);   // the colony gathers at the channel bottom, just above the vessel
  let kk = o.k ?? 0;
  const update = (t, oo) => { if (oo && oo.k != null) kk = oo.k; const k2 = clamp(kk);
    // inflammation
    const inf = sstep(0.1, 1, k2); glow.material.opacity = 0.85 * inf; glow.scale.setScalar(0.4 + 1.3 * inf); glowF.material.opacity = 0.55 * sstep(0.3, 1, k2); glowF.scale.set(0.3 + 1.2 * inf, 0.3 + 0.6 * inf, 1);
    // blood cells drift +x always (faster later? same)
    for (const c of cells) { const u = ((t * 0.12 + c.ph) % 1); c.m.position.set(-SW / 2 + 0.05 + u * (SW - 0.1), VY + c.y, VZ - 0.03 + c.z * 0.6); c.m.rotation.set(c.rot + t, c.rot, 0); }
    for (let i = 0; i < germs.length; i++) { const q = germs[i], g = q.g;
      // enter (first 8 germs) down a tooth puncture and the channel
      if (k2 < q.born) { g.visible = false; continue; } g.visible = true;
      let pos; const pp = punct[i % 5];
      if (i < 5) { const u = sstep(i * 0.03, 0.24 + i * 0.012, k2); const top = V(pp.x, 0.4, pp.z), mid = V(pp.x, 0.0, pp.z), face = V(BITE.x + (pp.x - BITE.x) * 0.3, -0.02, FZ), bot = V(P0.x + Math.cos(q.a) * 0.1, P0.y + 0.08 + Math.sin(q.a) * 0.06, FZ + q.dep * 0.04);
        pos = u < 0.35 ? top.clone().lerp(mid, u / 0.35) : u < 0.55 ? mid.clone().lerp(face, (u - 0.35) / 0.2) : face.clone().lerp(bot, (u - 0.55) / 0.45); }
      else { // multiply: pop out of a parent at P0 and settle in a growing colony
        const age = sstep(q.born, q.born + 0.06, k2), R = 0.1 + 0.3 * sstep(0.3, 0.6, k2) * Math.sqrt(q.rad); pos = V(P0.x + Math.cos(q.a) * R * 1.5, P0.y + 0.1 + Math.abs(Math.sin(q.a)) * R * 0.75, FZ + q.dep * 0.05); pos.lerp(V(P0.x, P0.y + 0.1, FZ), 1 - age); }
      // stream: from k = .6 every germ is swept into the vessel and along it to +x (staggered), wrapping round
      const s = sstep(0.6 + q.ph * 0.12, 0.72 + q.ph * 0.12, k2);
      if (s > 0) { const run = Math.max(0, k2 - 0.6 - q.ph * 0.12) * 5.5 * q.spd + q.ph * (SW + 0.2), xx = -SW / 2 - 0.1 + ((P0.x + SW / 2 + 0.1 + run) % (SW + 0.2)); const vp = V(xx, VY + q.lane * VR * 0.8, VZ - 0.02 - q.dep * VR * 0.45); pos.lerp(vp, s); }
      g.position.copy(pos); const sc = q.sz * (i < 5 ? 1 : sstep(q.born, q.born + 0.05, k2)) * (1 + 0.06 * Math.sin(t * 6 + q.wob)); g.scale.setScalar(sc); g.rotation.set(0.3 * Math.sin(t * 2 + q.wob), Math.sin(t * 1.3 + q.wob) * 0.5, 0.2 * Math.sin(t * 2.6 + q.wob)); } };
  update(0, { k: kk });
  if (o.merge !== false) mergeKeepVC(T, root);
  root.userData = { kind: 'germDiagram', skipTone: skip, fog: ['#4fa0c8', 200, 400], update, germs: germs.map(q => q.g), glow,
    marks: { bite: BITE.clone(), vessel: V(0, VY, VZ), colony: P0.clone() },
    cams: { wide: { p: V(0.85, 1.05, 5.1), l: V(0, -0.6, 0) }, bite: { p: V(BITE.x + 0.5, 0.8, 2.35), l: V(BITE.x + 0.05, -0.2, 0.5) } } };
  return root; }

// ==================================================================================================================
// 4. ATHENS STREET, election day, 1 November 1920
// ==================================================================================================================
// The street runs along z (sidewalks x = +-4..6, house fronts at x = +-6) from z = +12 to z = -48, then opens onto the
// city; the Acropolis stands on its rock at (40, 0, -460). Polling table on the street at (-1.6, 0, -2.2); kiosk on the
// right sidewalk at (4.9, 0, 3.6).
const HOUSE_C = ['#f2d29a', '#eab49a', '#d6dcc0', '#f2dcc0', '#e8bca8', '#c8d6dc', '#f0c88a', '#e0c8d8'];
function house(T, k, M, r, w, storeys, colour, o = {}) { const g = new T.Group(), kk = makeKit(T, g), sH = 3.7, H = 0.6 + storeys * sH, D = 8;
  const wall = cache(T, 'hw' + colour, () => new T.MeshStandardMaterial({ map: INT.plasterTex(T, colour, 31).map, normalMap: INT.plasterTex(T, colour, 31).normalMap, normalScale: new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), roughness: 0.85 }));
  kk.box(w, H, D, wall, 0, H / 2, -D / 2, { r: 0.02, uv: 2.5, cls: 'silhouette' }); kk.box(w + 0.06, 0.6, 0.12, M.ashlar, 0, 0.3, 0.04, { r: 0.02, uv: 1.2 });
  for (const sd of [-1, 1]) kk.box(0.42, H - 0.6, 0.12, M.trim, sd * (w / 2 - 0.21), 0.6 + (H - 0.6) / 2, 0.05, { r: 0.02 });
  for (let s = 1; s < storeys; s++) kk.box(w, 0.2, 0.2, M.trim, 0, 0.6 + s * sH, 0.08, { r: 0.02 });
  kk.box(w + 0.3, 0.32, 0.5, M.trim, 0, H + 0.1, 0.1, { r: 0.03 }); kk.box(w + 0.2, 0.5, 0.2, wall, 0, H + 0.5, 0.0, { r: 0.02 });
  for (let x = -w / 2 + 0.3; x <= w / 2 - 0.2; x += 0.75) { const s = new T.Shape(); s.moveTo(-0.16, 0); s.lineTo(0.16, 0); s.quadraticCurveTo(0.12, 0.2, 0, 0.36); s.quadraticCurveTo(-0.12, 0.2, -0.16, 0); kk.ext(s, 0.06, M.trim, x, H + 0.75, 0.05, { bevel: 0.01 }); }
  { const s = new T.Shape(); s.moveTo(-D / 2 - 0.4, 0); s.lineTo(D / 2 + 0.4, 0); s.lineTo(0, 2.4); s.closePath(); const m = kk.ext(s, w + 0.2, M.roof, 0, H + 0.2, -D / 2, { bevel: 0.03, uv: [2, 2] }); m.rotation.y = Math.PI / 2; }
  const nW = Math.max(2, Math.round(w / 2.3)), xs = Array.from({ length: nW }, (_, i) => -w / 2 + (i + 0.5) * w / nW), shut = r() < 0.5 ? M.shutter : M.shutterB;
  // ground floor: a door with a fanlight + shop windows / tall windows
  const di = o.door ?? Math.floor(r() * nW); xs.forEach((x, i) => { if (i === di) { kk.box(1.3, 2.7, 0.1, M.mahog, x, 0.6 + 1.35, 0.0, { r: 0.01, uv: 0.6 }); kk.box(1.6, 0.18, 0.2, M.trim, x, 0.6 + 2.85, 0.08, { r: 0.02 }); kk.mesh(new T.CircleGeometry(0.62, 16, 0, Math.PI), M.glassD, x, 0.6 + 2.95, 0.03, { cast: false, ink: 'none' }); for (const sd of [-1, 1]) kk.box(0.16, 3.3, 0.16, M.trim, x + sd * 0.74, 0.6 + 1.65, 0.07, { r: 0.02 }); kk.box(1.6, 0.25, 0.4, M.stone, x, 0.12, 0.25, { r: 0.02 }); }
    else facadeWindow(kk, g, x, 1.1, 1.05, 2.3, M, { shut, pediment: false, open: 0.9 }); });
  for (let s = 1; s < storeys; s++) { const y = 0.6 + s * sH + 0.55, longB = s === 1 && w > 7 && r() < 0.55;
    if (longB) { kk.box(w - 0.6, 0.14, 0.95, M.stone, 0, y - 0.07, 0.48, { r: 0.02 }); for (let i = 0; i <= Math.round((w - 0.6) / 0.11); i++) kk.box(0.02, 0.95, 0.02, M.iron, -w / 2 + 0.3 + i * 0.11, y + 0.47, 0.92, { r: 0 }); kk.box(w - 0.6, 0.04, 0.04, M.iron, 0, y + 0.95, 0.92, { r: 0 });
      for (let i = 0; i < 4; i++) { const sg = kk.group(-w / 2 + 0.8 + i * (w - 1.6) / 3, y - 0.14, 0.75); const sh2 = new T.Shape(); sh2.moveTo(0, 0); sh2.lineTo(0, -0.12); sh2.quadraticCurveTo(-0.05, -0.36, -0.55, -0.45); sh2.lineTo(-0.6, 0); sh2.closePath(); kk.ext(sh2, 0.08, M.stone, 0, 0, 0, { p: sg, bevel: 0.01, rot: [0, Math.PI / 2, 0] }); } }
    xs.forEach((x) => facadeWindow(kk, g, x, y, 1.0, 2.2, M, { shut, pediment: s === 1, balcony: s === 1 && !longB && r() < 0.6, open: 0.6 + r() * 0.4 })); }
  g.userData = { H, w, D, balconyY: 0.6 + sH + 0.55 }; return g; }
function parthenon(T, k, p, M) { const g = k.group(0, 0, 0, 0, p), mm = cache(T, 'pmarble', () => new T.MeshStandardMaterial({ color: '#fff0d0', roughness: 0.8, flatShading: true })), L = 66, Wd = 29, ch = 10.4;
  for (let i = 0; i < 3; i++) k.box(L + 4 - i * 1.4, 0.55, Wd + 4 - i * 1.4, mm, 0, 0.27 + i * 0.55, 0, { p: g, r: 0 });
  const col = (x, z) => k.cyl(0.85, 0.95, ch, mm, x, 1.65 + ch / 2, z, { p: g, seg: 10 });
  for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) col(sd * (L / 2 - 1), -Wd / 2 + 1 + i * (Wd - 2) / 7);
  for (let i = 1; i < 16; i++) { if (i >= 6 && i <= 10) continue; for (const sd of [-1, 1]) col(-L / 2 + 1 + i * (L - 2) / 16, sd * (Wd / 2 - 1)); }
  for (let i = 1; i < 6; i++) col(-L / 2 + 1 + i * (L - 2) / 16, Wd / 2 - 1);   // a few inner fragments read as depth
  for (const sd of [-1, 1]) { k.box(3.2, 3.2, Wd, mm, sd * (L / 2 - 1), 1.65 + ch + 1.6, 0, { p: g, r: 0 }); }
  { const s = new T.Shape(); s.moveTo(-Wd / 2, 0); s.lineTo(Wd / 2, 0); s.lineTo(0, 3.6); s.closePath(); k.ext(s, 3.0, mm, L / 2 - 1, 1.65 + ch + 3.2, 0, { p: g, bevel: 0, rot: [0, Math.PI / 2, 0] }); }
  for (const sd of [-1, 1]) { k.box(18, 3.2, 3.2, mm, sd * (L / 2 - 10), 1.65 + ch + 1.6, Wd / 2 - 1, { p: g, r: 0 }); k.box(20, 3.2, 3.2, mm, sd * (L / 2 - 11), 1.65 + ch + 1.6, -Wd / 2 + 1, { p: g, r: 0 }); }
  k.box(L - 12, ch * 0.8, Wd - 10, mm, 3, 1.65 + ch * 0.4, 0, { p: g, r: 0 });   // cella walls behind the colonnade
  return g; }
export function athensStreet(T, o = {}) { _T = T; const M = mats(T), root = new T.Group(); root.name = 'athensStreet'; const k = makeKit(T, root), r = K.rng(o.seed ?? 5), skip = [], upd = [];
  const V = (x, y, z) => new T.Vector3(x, y, z), Z0 = 14, Z1 = -48;
  const streetM = cache(T, 'streetM', () => { const t = dirtTex(T, '#cdb894'); return new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), roughness: 0.95 }); });
  const paveM = cache(T, 'paveM', () => { const t = stoneBlockTex(T, '#d6ccb4'); return new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), roughness: 0.85 }); });
  k.box(400, 0.2, 520, streetM, 0, -0.1, -200, { r: 0, uv: 4, cls: 'silhouette', cast: false });
  for (const sd of [-1, 1]) { k.box(2.0, 0.15, Z0 - Z1, paveM, sd * 5, 0.075, (Z0 + Z1) / 2, { r: 0, uv: 1.2, cls: 'silhouette' }); k.box(0.22, 0.17, Z0 - Z1, M.stone, sd * 4.05, 0.085, (Z0 + Z1) / 2, { r: 0.02, uv: 0.8 }); }
  // houses both sides
  const houses = []; for (const sd of [-1, 1]) { let z = Z0; let i = 0; while (z > Z1) { const w = 6 + r() * 3.2, st = r() < 0.35 ? 3 : 2, h = house(T, k, M, r, w, st, HOUSE_C[(i * 3 + (sd > 0 ? 1 : 0)) % HOUSE_C.length], {});
      h.position.set(sd * 6, 0, z - w / 2); h.rotation.y = sd < 0 ? Math.PI / 2 : -Math.PI / 2; root.add(h); houses.push({ h, sd, z: z - w / 2 }); z -= w + 0.02; i++; } }
  // posters on the ground-floor walls (blue royalist / green liberal), torn corners, layered
  const posterAt = (sd, z, y, kind, rz) => { const m = k.mesh(new T.PlaneGeometry(0.62, 0.85), kind ? M.posterR : M.posterL, sd * 5.97, y, z, { cast: false, ink: 'none' }); m.rotation.set(0, sd < 0 ? Math.PI / 2 : -Math.PI / 2, rz); return m; };
  for (let i = 0; i < 18; i++) { const sd = i % 2 ? 1 : -1, z = 9 - i * 2.6 + r() * 1.2; posterAt(sd, z, 1.7 + r() * 0.5, r() < 0.5, (r() - 0.5) * 0.2); if (r() < 0.5) posterAt(sd * 0.999, z + 0.45, 1.5 + r() * 0.4, r() < 0.5, (r() - 0.5) * 0.25); }
  // flags on poles out of the balconies
  const flags = []; for (let i = 0; i < 7; i++) { const sd = i % 2 ? 1 : -1, z = 8 - i * 7.5, y = 5.2 + r() * 0.6, fg = new T.Group(); fg.position.set(sd * 5.9, y, z); root.add(fg);
    const ang = sd < 0 ? 0 : Math.PI; fg.rotation.set(0, ang, sd * -0.55 * (sd < 0 ? -1 : 1)); fg.rotation.z = 0.6; k.cyl(0.025, 0.025, 2.4, M.wood, 1.2, 0, 0, { p: fg, seg: 6, rot: [0, 0, Math.PI / 2] }); k.sph(0.05, M.gold, 2.42, 0, 0, { p: fg });
    const f = wavingFlag(T, M, 1.4, 0.95, i); f.position.set(1.0, -0.5, 0); f.rotation.z = -0.6; fg.add(f); flags.push(f); fg.userData.keep = true; }
  for (const f of flags) upd.push(f.userData.update);
  // bunting of little flags across the street
  for (const z of [6, -8, -24]) { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([-5.9 + t * 11.8, 6.2 - 0.9 * Math.sin(Math.PI * t), z]); } k.tube(pts, 0.012, M.iron, { segs: 40, radial: 4 });
    for (let i = 1; i < 20; i++) { const t = i / 20, x = -5.9 + t * 11.8, y = 6.2 - 0.9 * Math.sin(Math.PI * t); const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-0.18, 0, 0, 0.18, 0, 0, 0, -0.38, 0], 3)); tri.computeVertexNormals();
      k.mesh(tri, i % 2 ? M.blue : M.white, x, y - 0.02, z, { ink: 'none', cast: false }).material.side = T.DoubleSide; } }
  // kiosk (periptero): green box, overhanging roof, newspapers pegged round it, a sign board
  const KS = V(4.9, 0.15, 3.6);
  { const g = k.group(KS.x, KS.y, KS.z, 0); k.box(1.4, 2.1, 1.4, M.green, 0, 1.05, 0, { p: g, r: 0.03 }); k.box(1.5, 0.06, 1.5, M.wood, 0, 1.0, 0, { p: g, r: 0.01 }); k.box(2.3, 0.14, 2.3, M.green, 0, 2.2, 0, { p: g, r: 0.03 }); k.box(2.4, 0.06, 2.4, M.gold, 0, 2.3, 0, { p: g, r: 0.01 });
    { const s = new T.Shape(); s.moveTo(-1.2, 0); s.lineTo(1.2, 0); s.lineTo(0, 0.6); s.closePath(); for (const ry of [0, Math.PI / 2]) k.ext(s, 2.3, M.roof, 0, 2.33, 0, { p: g, bevel: 0.02, rot: [0, ry, 0] }); }
    k.box(1.3, 0.38, 0.06, M.white, 0, 2.55, 1.0, { p: g, r: 0.01 }); k.box(0.9, 0.08, 0.02, M.blue, 0, 2.55, 1.04, { p: g, r: 0 });
    for (const [x, z, ry] of [[-0.72, 0, -Math.PI / 2], [0, 0.72, 0], [0, -0.72, Math.PI]]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const m = k.mesh(new T.PlaneGeometry(0.28, 0.36), j ? M.news : (i % 2 ? M.posterR : M.posterL), 0, 0, 0, { p: g, cast: false, ink: 'none' });
      m.position.set(x + Math.cos(ry) * (-0.48 + i * 0.32) * (z ? 1 : 0), 1.4 + j * 0.42, z + (x ? Math.sin(-ry) * (-0.48 + i * 0.32) : 0)); m.position.add(new T.Vector3(Math.sin(ry), 0, Math.cos(ry)).multiplyScalar(0.02)); m.rotation.y = ry; }
    for (let i = 0; i < 5; i++) k.box(0.3, 0.02, 0.4, M.paper, 0.85, 0.5 + i * 0.022, 0.0, { p: g, r: 0, rot: [0, r() * 0.3, 0] }); k.box(0.36, 0.5, 0.44, M.wood, 0.85, 0.25, 0, { p: g, r: 0.01 }); }
  // polling table: cloth, ballot box with a brass slot, ballots, inkwell, a flag on a stand, two chairs
  const TBL = V(-1.6, 0, -2.2);
  { const g = k.group(TBL.x, 0, TBL.z, 0); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.03, 0.03, 0.76, M.walnut, sx * 0.82, 0.38, sz * 0.34, { p: g, seg: 8 });
    k.box(1.85, 0.05, 0.85, M.walnut, 0, 0.78, 0, { p: g, r: 0.01 }); k.box(1.9, 0.02, 0.9, M.linen, 0, 0.81, 0, { p: g, r: 0 }); k.box(1.9, 0.45, 0.02, M.linen, 0, 0.6, 0.45, { p: g, r: 0 }); k.box(1.9, 0.12, 0.025, M.blue, 0, 0.73, 0.462, { p: g, r: 0 });
    k.box(0.5, 0.42, 0.4, M.mahog, 0.1, 1.03, 0.0, { p: g, r: 0.015, uv: 0.5 }); k.box(0.54, 0.05, 0.44, M.walnut, 0.1, 1.26, 0, { p: g, r: 0.01 }); k.box(0.18, 0.012, 0.03, M.char, 0.1, 1.29, 0, { p: g, r: 0 }); k.box(0.24, 0.02, 0.07, M.brass, 0.1, 1.285, 0, { p: g, r: 0.004 });
    for (const sd of [-1, 1]) k.box(0.05, 0.05, 0.05, M.brass, 0.1 + sd * 0.2, 1.1, 0.205, { p: g, r: 0.01 });
    for (let i = 0; i < 6; i++) k.box(0.16, 0.004, 0.22, M.paper, -0.55 + (i % 3) * 0.02, 0.825 + i * 0.006, -0.05, { p: g, r: 0, rot: [0, r() * 0.3, 0] }); k.box(0.2, 0.01, 0.26, M.white, 0.6, 0.83, 0.1, { p: g, r: 0 }); k.cyl(0.04, 0.05, 0.07, M.glassD, 0.75, 0.86, -0.15, { p: g, seg: 10 });
    const fp = k.group(1.25, 0, -0.5, 0, g); k.cyl(0.18, 0.22, 0.08, M.iron, 0, 0.04, 0, { p: fp, seg: 10 }); k.cyl(0.02, 0.02, 2.4, M.wood, 0, 1.2, 0, { p: fp, seg: 6 }); k.sph(0.04, M.gold, 0, 2.42, 0, { p: fp }); const f = wavingFlag(T, M, 0.9, 0.6, 3); f.position.set(0, 2.05, 0); f.rotation.y = 0.4; fp.add(f); fp.userData.keep = true; upd.push(f.userData.update);
    for (const x of [-0.5, 0.6]) { const c = k.group(x, 0, -0.75, 0, g); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.02, 0.02, 0.45, M.walnut, sx * 0.18, 0.225, sz * 0.18, { p: c, seg: 6 }); k.box(0.44, 0.05, 0.42, M.walnut, 0, 0.47, 0, { p: c, r: 0.01 }); k.box(0.42, 0.5, 0.04, M.walnut, 0, 0.75, -0.2, { p: c, r: 0.01 }); } }
  // street lamps and bitter-orange trees on the sidewalks
  for (const sd of [-1, 1]) for (let z = 9; z > Z1; z -= 12) { const g = k.group(sd * 4.45, 0.15, z + (sd > 0 ? 6 : 0), 0); k.lathe([[0, 0], [0.16, 0], [0.16, 0.1], [0.1, 0.2], [0.08, 0.6], [0.05, 0.7], [0.05, 3.6], [0.08, 3.7], [0, 3.7]], M.iron, 0, 0, 0, { p: g, seg: 10 });
    k.lathe([[0, 0], [0.12, 0], [0.18, 0.35], [0.22, 0.45], [0.05, 0.62], [0, 0.66]], M.iron, 0, 3.7, 0, { p: g, seg: 6 }); k.cyl(0.13, 0.08, 0.3, cache(T, 'lampG', () => new T.MeshStandardMaterial({ color: '#f8ecc8', roughness: 0.3, emissive: '#f0d090', emissiveIntensity: 0.2 })), 0, 3.88, 0, { p: g, seg: 6 }); }
  for (const sd of [-1, 1]) for (let z = 3 - (sd > 0 ? 7 : 0); z > Z1 + 4; z -= 14) { const g = k.group(sd * 5.0, 0.15, z, 0); k.box(0.9, 0.1, 0.9, M.stone, 0, 0.05, 0, { p: g, r: 0.02 }); k.tube([[0, 0, 0], [0.05, 1.0, 0.03], [-0.04, 1.9, 0]], 0.08, M.bark, { p: g, segs: 8, radial: 6 });
    for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r() * 0.7; clump(k, g, r, 0.55 + r() * 0.2, M.hedge, Math.cos(a) * d, 2.3 + r() * 0.6, Math.sin(a) * d * (sd < 0 ? 1 : 1), [1, 0.85, 1]); }
    for (let i = 0; i < 12; i++) { const a = r() * TAU, e = r() * 1.2 - 0.3; k.sph(0.06, cache(T, 'orangeF', () => new T.MeshStandardMaterial({ color: '#f08a1c', roughness: 0.5 })), Math.cos(a) * Math.cos(e) * 0.85, 2.5 + Math.sin(e) * 0.7, Math.sin(a) * Math.cos(e) * 0.85, { p: g, seg: 8, seg2: 6 }); } }
  // a cart and some crates near the kiosk, a café table on the left sidewalk
  { const g = k.group(-4.9, 0.15, 6.5, 0); k.cyl(0.35, 0.3, 0.03, M.marble, 0, 0.74, 0, { p: g, seg: 14 }); k.cyl(0.03, 0.05, 0.72, M.iron, 0, 0.36, 0, { p: g, seg: 8 }); k.cyl(0.2, 0.22, 0.03, M.iron, 0, 0.02, 0, { p: g, seg: 10 });
    k.cyl(0.035, 0.03, 0.06, M.porcelain, 0.1, 0.79, 0.05, { p: g, seg: 10 }); k.cyl(0.03, 0.025, 0.1, cache(T, 'glassC', () => new T.MeshStandardMaterial({ color: '#cfe6f0', roughness: 0.05, transparent: true, opacity: 0.6 })), -0.12, 0.8, -0.05, { p: g, seg: 10 }); }
  // the city beyond the street: low white houses with tile roofs climbing toward the Acropolis rock, cypress dots
  { const geoW = [], geoR = []; for (let i = 0; i < 520; i++) { const x = (r() - 0.5) * 420, z = -60 - r() * 420; if (Math.abs(x - 0.079 * -z) < 16 + -z * 0.04) continue; if (Math.hypot(x - 26, z + 330) < 130) continue;
      const w = 6 + r() * 8, d = 6 + r() * 8, h = 5 + r() * 7 + Math.max(0, (-z - 300) * 0.02); const b = new T.BoxGeometry(w, h, d); b.translate(x, h / 2, z); geoW.push(b.toNonIndexed());
      const rf = new T.ConeGeometry(Math.max(w, d) * 0.72, 2.2, 4, 1); rf.rotateY(Math.PI / 4); rf.scale(w / Math.max(w, d), 1, d / Math.max(w, d)); rf.translate(x, h + 1.1, z); geoR.push(rf.toNonIndexed()); }
    const strip = (gs) => gs.map(g => { for (const kk of Object.keys(g.attributes)) if (kk !== 'position' && kk !== 'normal') g.deleteAttribute(kk); return g; });
    import('three/addons/utils/BufferGeometryUtils.js').catch(() => null);
    const mw = new T.Mesh(mergeG(T, strip(geoW)), new T.MeshStandardMaterial({ color: '#f2e8d6', roughness: 0.9 })), mr = new T.Mesh(mergeG(T, strip(geoR)), new T.MeshStandardMaterial({ color: '#d27a58', roughness: 0.9 }));
    for (const m of [mw, mr]) { m.userData.keep = true; m.userData.noFit = true; m.castShadow = false; m.receiveShadow = true; root.add(m); }
    for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 380, z = -70 - r() * 380; if (Math.abs(x) < 12) continue; const c = new T.Mesh(new T.ConeGeometry(2.2, 12 + r() * 6, 7), M.cypress); c.position.set(x, 7, z); c.userData.keep = true; c.userData.inkClass = 'silhouette'; c.castShadow = false; root.add(c); } }
  // the Acropolis: an angular mesa with retaining walls, the Parthenon on top
  const AC = V(26, 0, -330);
  { const g = k.group(AC.x, 0, AC.z, 0.25); const hill = new T.CylinderGeometry(62, 96, 62, 11, 3), P = hill.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), j = 1 + (vnoise(P.getX(i) * 0.05, P.getZ(i) * 0.05) - 0.5) * 0.35 * (y < 30 ? 1 : 0.4); P.setX(i, P.getX(i) * j); P.setZ(i, P.getZ(i) * j * 0.55); P.setY(i, y + (y < 30 ? (vnoise(i, 2) - 0.5) * 8 : 0)); }
    hill.computeVertexNormals(); const hm = k.mesh(hill, cache(T, 'acroRock', () => new T.MeshStandardMaterial({ color: '#b89a7c', roughness: 1, flatShading: true })), 0, 31, 0, { ink: 'none', p: g, cls: 'silhouette' }); void hm;
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, a2 = (i + 1) / 11 * TAU, R = 62; const x0 = Math.cos(a) * R, z0 = Math.sin(a) * R * 0.55, x1 = Math.cos(a2) * R, z1 = Math.sin(a2) * R * 0.55, len = Math.hypot(x1 - x0, z1 - z0);
      const w = k.box(len, 5, 3, M.ashlar, (x0 + x1) / 2, 62 + 0.5, (z0 + z1) / 2, { p: g, r: 0, uv: 3 }); w.rotation.y = -Math.atan2(z1 - z0, x1 - x0); }
    k.box(90, 6, 34, M.ashlar, 6, 62, -3, { p: g, r: 0, uv: 4 }); const pt = parthenon(T, k, g, M); pt.position.set(6, 65, -3);
    for (let i = 0; i < 26; i++) { const a = r() * TAU, R = 110 + r() * 40; const c = new T.Mesh(new T.IcosahedronGeometry(5 + r() * 4, 0), M.olive); const R2 = R * 0.85; c.position.set(Math.cos(a) * R2, 4, Math.sin(a) * R2 * 0.6); c.userData.keep = true; c.castShadow = false; g.add(c); } }
  root.add(ridge(T, { R: 1100, a0: -0.7, a1: 0.9, h: 300, depth: 400, seed: 21, color: '#9aa8b8', top: '#b8bcc8', jag: 0.8 }));
  root.add(ridge(T, { R: 700, a0: -0.9, a1: -0.15, h: 160, depth: 200, seed: 23, color: '#8a9a7a', top: '#aab09a', jag: 0.6 }));
  if (o.merge !== false) mergeKeepVC(T, root);
  root.traverse((q) => { if (q.isMesh && q.material && q.material.transparent) skip.push(q); });
  // crowd: a loose queue to the table and knots of talkers; faces toward the table (or the kiosk for two of them)
  const crowd = [V(-1.4, 0, -0.9), V(-0.6, 0, 0.1), V(-1.5, 0, 1.2), V(-0.3, 0, 1.35), V(0.9, 0, 0.6), V(1.7, 0, -0.5), V(2.3, 0, 1.6), V(1.0, 0, 2.5), V(-1.0, 0, 3.4), V(0.4, 0, 4.0), V(2.7, 0, 3.6), V(3.1, 0, 5.4)];
  const crowdFace = crowd.map((p, i) => { const t = i >= 10 ? V(KS.x, 0, KS.z) : V(TBL.x, 0, TBL.z); return Math.atan2(t.x - p.x, t.z - p.z); });
  root.updateMatrixWorld(true); const bh = houses.find(q => q.sd < 0 && q.z < 4 && q.z > -6) || houses[0];
  const balcony = bh.h.localToWorld(V(0, bh.h.userData.balconyY, 0.5));
  root.userData = { kind: 'athensStreet', skipTone: skip, fog: ['#d8e0e6', 90, 1500], update: (t) => upd.forEach(f => f(t)), houses: houses.map(q => q.h),
    marks: { crowd, crowdFace, table: V(TBL.x, 0, TBL.z - 0.75), tableFace: 0, ballot: V(TBL.x + 0.1, 1.29, TBL.z), kiosk: KS.clone(), seller: V(KS.x - 1.3, 0, KS.z - 0.6), balcony, acropolis: V(AC.x + 8, 70, AC.z - 4) },
    cams: { wide: { p: V(1.6, 4.4, 17.5), l: V(-0.2, 3.2, -14) }, crowd: { p: V(3.1, 1.75, 9.6), l: V(-0.2, 1.4, 0.4) }, table: { p: V(0.0, 1.6, 0.9), l: V(TBL.x, 1.2, TBL.z - 0.4) },
      acropolis: { p: V(0.6, 1.6, 4.0), l: V(AC.x + 2, 44, AC.z) } } };
  return root; }
let _mergeG = null; function mergeG(T, gs) { return _mergeG(gs, false); }
import { mergeGeometries as _mg } from 'three/addons/utils/BufferGeometryUtils.js'; _mergeG = _mg;

// ==================================================================================================================
// 5. ANATOLIA RETREAT, August 1922
// ==================================================================================================================
// Dry ochre hills; a dusty road winds from the camera (z = +12) away to -z (centre line x = roadX(z)). A burnt field with
// low fires on the left (smoke marks above it), an abandoned ox cart and spilled crates on the road's right shoulder, a
// broken field gun on its left shoulder. userData.heightAt(x, z), userData.roadX(z).
export function anatoliaRetreat(T, o = {}) { _T = T; const M = mats(T), root = new T.Group(); root.name = 'anatoliaRetreat'; const k = makeKit(T, root), r = K.rng(o.seed ?? 9), skip = [], upd = [];
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const roadX = (z) => 5 * Math.sin(z * 0.035) + Math.max(0, -z - 40) * 0.12 * Math.sin(z * 0.012);
  const FIRE = [-22, -26];
  const hAt = (x, z) => { const d = Math.abs(x - roadX(z)), hills = 22 * fbm(x / 70 + 3, z / 70 + 1) + 9 * fbm(x / 22, z / 22) - 8, rise = Math.max(0, -z) * 0.03;
    return rise + hills * sstep(3.5, 26, d) * (0.4 + 0.6 * sstep(0, 60, Math.abs(z + 30) + Math.abs(x) * 0.2)) + (d < 3.5 ? -0.05 : 0) - 0.06 * sstep(2.5, 3.5, d) * 0; };
  const heightAt = (x, z) => { const fd = Math.hypot(x - FIRE[0], z - FIRE[1]); return hAt(x, z) * (1 - 0.85 * (1 - sstep(10, 24, fd))) + (1 - sstep(10, 24, fd)) * hAt(FIRE[0], FIRE[1]) * 0.85; };
  { const N = 150, S = 360, g = new T.PlaneGeometry(S, S, N, N).rotateX(-Math.PI / 2), P = g.attributes.position, col = [], c = new T.Color(), cs = { road: new T.Color('#e8cc98'), dry: new T.Color('#d8b062'), och: new T.Color('#c8844a'), grn: new T.Color('#9a9a4a'), burn: new T.Color('#3a302c'), ash: new T.Color('#6a5e58') };
    g.translate(0, 0, -150);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = heightAt(x, z); P.setY(i, y); const d = Math.abs(x - roadX(z)), n = fbm(x / 18, z / 18), fd = Math.hypot(x - FIRE[0], z - FIRE[1]);
      c.copy(cs.dry).lerp(cs.och, sstep(0.4, 0.75, n)).lerp(cs.grn, sstep(0.62, 0.8, fbm(x / 9 + 7, z / 9)) * 0.6); c.lerp(cs.road, 1 - sstep(2.6, 4.2, d)); if (fd < 18) c.lerp(fbm(x / 3, z / 3) > 0.55 ? cs.ash : cs.burn, 1 - sstep(9, 18, fd + n * 4)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, P.getX(i) / 7, P.getZ(i) / 7);
    const m = new T.Mesh(g, M.dirt); m.receiveShadow = true; m.userData.inkClass = 'silhouette'; m.userData.keep = true; root.add(m); }
  // ruts and stones on the road, scrub and rocks on the hills
  // (no painted ruts: they read as lane markings)
  for (let i = 0; i < 220; i++) { const x = (r() - 0.5) * 140, z = 14 - r() * 170; if (Math.abs(x - roadX(z)) < 4 || Math.hypot(x - FIRE[0], z - FIRE[1]) < 14) continue; const y = heightAt(x, z), s = 0.3 + r() * 0.5;
    clump(k, root, r, s, r() < 0.3 ? M.olive : M.scrub, x, y + s * 0.5, z, [1.3, 0.75, 1.3]); }
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 120, z = 12 - r() * 150; if (Math.abs(x - roadX(z)) < 4) continue; const s = 0.4 + r() * 1.4, R = NAT.rock(T, { seed: i + 3, size: [s * 1.3, s * 0.7, s], color: '#d8c0a0', wet: '#a08060', algae: '#b89870' }); R.position.set(x, heightAt(x, z), z); R.rotation.y = r() * 6; root.add(R); }
  for (let i = 0; i < 14; i++) { const x = (r() < 0.5 ? -1 : 1) * (14 + r() * 50), z = -r() * 120; olive(k, root, x, z, 3 + r() * 1.5, M, 200 + i).position.y = heightAt(x, z); }
  // telegraph poles along the road, one snapped
  for (let i = 0; i < 9; i++) { const z = 8 - i * 16, x = roadX(z) - 5.5, y = heightAt(x, z), g = k.group(x, y, z, 0); const broken = i === 2;
    k.cyl(0.1, 0.12, broken ? 2.2 : 6, M.woodG, 0, broken ? 1.1 : 3, 0, { p: g, seg: 7 }); if (!broken) { k.box(1.4, 0.1, 0.1, M.woodG, 0, 5.6, 0, { p: g, r: 0.01 }); for (const sd of [-1, 1]) k.cyl(0.04, 0.04, 0.12, M.porcelain, sd * 0.55, 5.72, 0, { p: g, seg: 6 }); }
    else { const t = k.cyl(0.1, 0.1, 4, M.woodG, 0.4, 0.3, 1.8, { p: g, seg: 7 }); t.rotation.set(1.45, 0, 0.2); } }
  // abandoned ox cart (two big spoked wheels, plank bed, shafts on the ground), spilled crates and sacks
  const CZ = -14, CX = roadX(CZ) + 3.4, CY = heightAt(CX, CZ);
  { const g = k.group(CX, CY, CZ, 0.5); g.rotation.z = 0.12; const wheel = (x, z, tilt = 0) => { const wg = k.group(x, 0.75, z, 0, g); wg.rotation.x = tilt; k.mesh(new T.TorusGeometry(0.72, 0.06, 6, 20), M.woodG, 0, 0, 0, { p: wg, ink: 'none' }); k.cyl(0.13, 0.13, 0.3, M.woodG, 0, 0, 0, { p: wg, seg: 10, rot: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.box(0.05, 0.66, 0.05, M.woodG, Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0, { p: wg, r: 0.005, rot: [0, 0, a + Math.PI / 2] }); } return wg; };
    wheel(0, -0.95); wheel(0, 0.95); k.box(2.6, 0.1, 1.7, M.woodG, 0, 0.95, 0, { p: g, r: 0.01, uv: 0.6 }); for (const sd of [-1, 1]) k.box(2.6, 0.4, 0.06, M.woodG, 0, 1.2, sd * 0.83, { p: g, r: 0.01, uv: 0.6 }); k.box(0.06, 0.4, 1.7, M.woodG, -1.27, 1.2, 0, { p: g, r: 0.01 });
    for (const sd of [-1, 1]) { const s = k.box(2.6, 0.08, 0.08, M.woodG, 2.4, 0.5, sd * 0.4, { p: g, r: 0.01 }); s.rotation.z = -0.36; }
    k.box(0.6, 0.45, 0.45, M.wood, -0.4, 1.23, 0.2, { p: g, r: 0.02, uv: 0.5 }); const sack = (x, y, z, ry) => k.sph(0.3, M.canvas, x, y, z, { p: g, s: [1.2, 0.65, 0.8], rot: [0, ry, 0] }); sack(0.5, 1.15, -0.3, 0.3); sack(0.2, 1.2, 0.35, 1.2);
    // canvas tilt, torn, draped on hoops
    for (let i = 0; i < 3; i++) k.mesh(new T.TorusGeometry(0.85, 0.025, 5, 16, Math.PI), M.woodG, -0.9 + i * 0.85, 1.15, 0, { p: g, ink: 'none', rot: [0, Math.PI / 2, 0] });
    { const geo = new T.PlaneGeometry(1.6, 2.6, 8, 12), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i); const a = v / 1.3 * (Math.PI / 2) * 0.95; P.setXYZ(i, u - 0.5, 1.15 + Math.cos(a) * 0.86 + Math.sin(u * 4) * 0.03, Math.sin(a) * 0.86); } geo.computeVertexNormals(); k.mesh(geo, M.canvas, 0, 0, 0, { p: g, ink: 'none', cls: 'silhouette' }); } }
  for (let i = 0; i < 6; i++) { const x = CX - 1.6 + r() * 3.2, z = CZ + 1.4 + r() * 2.4; const c = k.box(0.5 + r() * 0.2, 0.4, 0.4, M.wood, x, heightAt(x, z) + 0.2, z, { r: 0.02, uv: 0.5 }); c.rotation.set((r() - 0.5) * 0.3, r() * 3, (r() - 0.5) * 0.4); }
  for (let i = 0; i < 4; i++) { const x = CX - 2 + r() * 2.5, z = CZ - 2.5 - r() * 2; k.sph(0.3, M.canvas, x, heightAt(x, z) + 0.15, z, { s: [1.2, 0.55, 0.8], rot: [0, r() * 3, 0] }); }
  for (let i = 0; i < 5; i++) { const x = roadX(-4 - i * 5) + (r() - 0.5) * 4, z = -4 - i * 5 + r() * 2; const y = heightAt(x, z); k.cyl(0.11, 0.12, 0.36, M.khaki, x, y + 0.06, z, { seg: 10, rot: [Math.PI / 2, r() * 3, 0] }); }
  // broken field gun on the left shoulder: one wheel off, barrel dipped, split trail
  const GZ = -30, GX = roadX(GZ) - 3.8, GY = heightAt(GX, GZ);
  { const g = k.group(GX, GY, GZ, -0.7); g.rotation.z = -0.12; g.scale.setScalar(1.7); const gw = (z, off) => { const wg = k.group(0, 0.62, z, 0, g); if (off) { wg.position.set(1.4, 0.12, 1.4); wg.rotation.x = Math.PI / 2 - 0.1; } k.mesh(new T.TorusGeometry(0.6, 0.06, 6, 22), M.woodG, 0, 0, 0, { p: wg, ink: 'none' }); k.mesh(new T.TorusGeometry(0.62, 0.025, 4, 22), M.iron, 0, 0, 0, { p: wg, ink: 'none' }); k.cyl(0.12, 0.12, 0.25, M.iron, 0, 0, 0, { p: wg, seg: 10, rot: [Math.PI / 2, 0, 0] });
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.box(0.04, 0.54, 0.04, M.woodG, Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0, { p: wg, r: 0.005, rot: [0, 0, a + Math.PI / 2] }); } };
    gw(-0.75, false); gw(0.75, true); k.cyl(0.05, 0.05, 1.6, M.iron, 0, 0.62, 0, { p: g, seg: 8, rot: [Math.PI / 2, 0, 0] });
    const br = k.group(0.1, 0.85, 0, 0, g); br.rotation.z = -0.28; k.cyl(0.075, 0.1, 2.6, M.gunmetal, 1.2, 0, 0, { p: br, seg: 12, rot: [0, 0, Math.PI / 2] }); k.box(1.1, 0.24, 0.3, M.gunmetal, 0.1, 0, 0, { p: br, r: 0.03 }); k.cyl(0.11, 0.11, 0.08, M.gunmetal, 2.5, 0, 0, { p: br, seg: 12, rot: [0, 0, Math.PI / 2] });
    k.box(0.05, 1.0, 1.4, M.gunmetal, 0.5, 1.0, 0, { p: g, r: 0.01, rot: [0, 0, -0.15] });
    for (const sd of [-1, 1]) { const t = k.box(2.4, 0.12, 0.12, M.gunmetal, -1.3, 0.35, sd * 0.25 * (1 + 0.2), { p: g, r: 0.02 }); t.rotation.set(0, sd * 0.18, 0.26); } }
  for (let i = 0; i < 7; i++) { const x = GX + 1 + r() * 2, z = GZ + (r() - 0.5) * 3; k.cyl(0.05, 0.05, 0.36, M.brass, x, heightAt(x, z) + 0.05, z, { seg: 8, rot: [Math.PI / 2, r() * 3, 0] }); }
  // burnt field: stubble, low fire lines, charred stooks
  const fires = []; { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + r() * 0.5, d = 3 + r() * 9, x = FIRE[0] + Math.cos(a) * d, z = FIRE[1] + Math.sin(a) * d, f = fire(T, k, root, x, heightAt(x, z), z, M, 2.2 + r() * 1.4, 9, i); fires.push(f); upd.push(f.update); skip.push(...f.list); }
    for (let i = 0; i < 10; i++) { const x = FIRE[0] + (r() - 0.5) * 22, z = FIRE[1] + (r() - 0.5) * 22; k.cyl(0.05, 0.4, 0.9, M.char, x, heightAt(x, z) + 0.4, z, { seg: 6 }); }
  }
  const smoke = [V(FIRE[0] - 3, 0, FIRE[1] + 2), V(FIRE[0] + 4, 0, FIRE[1] - 3), V(FIRE[0] - 1, 0, FIRE[1] - 7), V(30, 0, -90)].map(p => (p.y = heightAt(p.x, p.z) + 0.5, p));
  // built-in smoke columns (opts.smoke !== false): stacked dark puffs that rise and grow; the page may use fx.js instead
  if (o.smoke === true) { const puffs = []; smoke.forEach((p, ci) => { const big = ci === 3 ? 4 : 1; for (let i = 0; i < 14; i++) { const m = new T.Mesh(clumpGeo(T, r, 1, [1, 1, 1], 2), cache(T, 'smokeM' + (i % 3), () => new T.MeshStandardMaterial({ color: ['#8a817a', '#a49a92', '#6a625e'][i % 3], roughness: 1, transparent: true, opacity: 0.88, depthWrite: false })));
      m.userData.keep = true; m.userData.inkClass = 'silhouette'; m.castShadow = false; root.add(m); puffs.push({ m, p, i, big, ph: r() }); } });
    upd.push((t) => { for (const q of puffs) { const u = ((q.i / 14) + t * 0.035 + q.ph * 0.05) % 1, s = (0.6 + u * 2.8) * q.big; q.m.position.set(q.p.x + Math.sin(u * 5 + q.ph * 6) * 1.2 * q.big + u * 9 * q.big, q.p.y + 1 + u * 30 * q.big, q.p.z - u * 3 * q.big); q.m.scale.setScalar(s); } }); }
  // far hills: layered ochre, rose and haze ridges
  root.add(ridge(T, { R: 220, a0: -1.3, a1: 1.3, h: 45, depth: 140, seed: 31, color: '#c08a58', top: '#d8a870', jag: 0.5, y0: 2 }));
  root.add(ridge(T, { R: 420, a0: -1.2, a1: 1.2, h: 110, depth: 220, seed: 33, color: '#b88a78', top: '#cfa088', jag: 0.7 }));
  root.add(ridge(T, { R: 800, a0: -1.0, a1: 1.0, h: 190, depth: 320, seed: 35, color: '#a8a0b0', top: '#c4b8c0', jag: 0.9 }));
  if (o.merge !== false) mergeKeepVC(T, root);
  root.traverse((q) => { if (q.isMesh && q.material && q.material.transparent) skip.push(q); });
  const road = []; for (let i = 0; i < 8; i++) { const z = 6 - i * 4.2, x = roadX(z) + (i % 2 ? 0.7 : -0.7); road.push(V(x, heightAt(x, z), z)); }
  root.userData = { kind: 'anatoliaRetreat', skipTone: skip, fog: ['#ead2ae', 50, 900], update: (t) => upd.forEach(f => f(t)), heightAt, roadX,
    marks: { road, cart: V(CX, CY, CZ), gun: V(GX, GY, GZ), smoke, fire: V(FIRE[0], heightAt(...FIRE), FIRE[1]) },
    cams: { wide: { p: V(7, 6.5, 24), l: V(-2, 4, -40) }, road: { p: V(roadX(12) + 1.4, heightAt(roadX(12), 12) + 1.6, 12), l: V(roadX(-6), heightAt(roadX(-6), -6) + 1.3, -6) },
      aerial: { p: V(28, 48, 30), l: V(-4, 0, -30) } } };
  return root; }

// ==================================================================================================================
// 6. CHURCHILL'S STUDY, 1929 (Chartwell-like)
// ==================================================================================================================
// 7 m wide (x), 6 m deep (z), 4 m high; camera side (+z) open. Back wall z = -3: books floor to ceiling with a ladder;
// window wall x = -3.5 (grey English garden light); right wall x = +3.5: fireplace with a fire, a painting above.
// The partners' desk at (0, 0, -1.0), the writer sits behind it facing +z.
export function churchillStudy(T, o = {}) { _T = T; const M = mats(T), root = new T.Group(); root.name = 'churchillStudy'; const k = makeKit(T, root), W = 7, D = 6, H = 4.0, skip = [], lamps = [], upd = [];
  const V = (x, y, z) => new T.Vector3(x, y, z); const sunDir = (o.sunDir || new T.Vector3(-0.7, 0.45, 0.35)).clone().normalize();
  const light = { tone: { lit: [1.36, 1.38, 1.44], shade: [0.42, 0.36, 0.38], lift: [0.015, 0.01, 0.012], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [0.98, 0.95, 0.92],
    env: { hemi: ['#e8ecf4', '#6a5040', 0.95], sun: ['#e4ecf8', 1.8], fill: 0.25, lamps: 1, envI: 0.22, fog: ['#a89880', 40, 260] } };
  const booksM = cache(T, 'booksM', () => { const t = booksTex(T); return new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), roughness: 0.8 }); });
  k.box(W, 0.1, D + 6, M.floor, 0, -0.05, 3, { r: 0, uv: 2.0, cls: 'silhouette' }); { const g = new T.PlaneGeometry(4.6, 3.4).rotateX(-Math.PI / 2); k.mesh(g, M.rug, 0, 0.012, -0.4, { cast: false, ink: 'none' }); }
  // back wall: bookcases floor to ceiling, ladder on a rail
  { const g = k.group(0, 0, -D / 2, 0); wallH(k, g, W, H, [], M.plasterE); const sh = 0.38;
    for (let i = 0; i < 5; i++) { const x = -W / 2 + 0.7 + i * 1.4; k.box(1.32, H - 0.2, 0.34, M.walnut, x, (H - 0.2) / 2, 0.17, { p: g, r: 0.01, uv: 0.6 });
      for (let j = 0; j < 8; j++) { const y = 0.5 + j * sh * 1.14; if (y > H - 0.4) break; k.box(1.2, 0.03, 0.32, M.walnut, x, y, 0.2, { p: g, r: 0.005 }); const b = k.mesh(new T.PlaneGeometry(1.18, sh), booksM, x, y + sh / 2 + 0.015, 0.347, { p: g, cast: false, ink: 'none' }); b.material = booksM; const uv = b.geometry.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setX(q, uv.getX(q) * 1.2 + (i * 0.37 + j * 0.61) % 1); } }
    for (let i = 0; i <= 5; i++) k.box(0.08, H - 0.1, 0.38, M.walnut, -W / 2 + i * 1.4, (H - 0.1) / 2, 0.2, { p: g, r: 0.01 }); k.box(W, 0.2, 0.42, M.walnut, 0, H - 0.1, 0.21, { p: g, r: 0.02 }); k.box(W, 0.4, 0.4, M.walnut, 0, 0.2, 0.22, { p: g, r: 0.02 });
    k.cyl(0.02, 0.02, W, M.brass, 0, 3.1, 0.5, { p: g, seg: 6, rot: [0, 0, Math.PI / 2] }); const lad = k.group(1.9, 0, 0.75, 0, g); lad.rotation.x = -0.22; for (const sd of [-1, 1]) k.box(0.05, 3.25, 0.05, M.mahog, sd * 0.24, 1.62, 0, { p: lad, r: 0.01 }); for (let j = 0; j < 9; j++) k.box(0.48, 0.035, 0.05, M.mahog, 0, 0.3 + j * 0.34, 0, { p: lad, r: 0.008 }); }
  // window wall
  const winZ = [-0.6], wy0 = 0.8, wy1 = 3.3, ww = 1.6;
  { const g = k.group(-W / 2, 0, 0, Math.PI / 2); wallH(k, g, D, H, winZ.map(z => ({ c: -z, w: ww, y0: wy0, y1: wy1 })), M.plasterE); dadoRun(k, g, -1.8, 2.4, 0.9, M.walnut, M.gold); dadoRun(k, g, 2.0, 2.0, 0.9, M.walnut, M.gold); cornice(k, g, D, H, M.trim);
    windowIn(k, g, 0.6, wy0, wy1, ww, M, 'eng', M.trim, { curtains: M.velvet }); picture(k, g, 'ship', -2.0, 2.3, 1.2, 0.85, M);
    root.updateMatrixWorld(true); if (o.shafts !== false) shafts(T, root, [[[-W / 2, wy0, -0.6 - ww / 2], [-W / 2, wy0, -0.6 + ww / 2], [-W / 2, wy1, -0.6 + ww / 2], [-W / 2, wy1, -0.6 - ww / 2]].map(a => V(...a))], sunDir, 6, '#dce6f4', skip, 0.05); }
  // fireplace wall
  const FP = V(W / 2 - 0.35, 0, -0.6), fires = [];
  { const g = k.group(W / 2, 0, 0, -Math.PI / 2); wallH(k, g, D, H, [], M.plasterE); dadoRun(k, g, -1.9, 2.2, 0.9, M.walnut, M.gold); dadoRun(k, g, 2.0, 2.0, 0.9, M.walnut, M.gold); cornice(k, g, D, H, M.trim);
    const fx = 0.6; k.box(1.9, 1.3, 0.3, M.marble, fx, 0.65, 0.15, { p: g, r: 0.02, uv: 0.8 }); k.box(1.0, 0.8, 0.32, M.char, fx, 0.42, 0.16, { p: g, r: 0.01 }); k.box(2.2, 0.1, 0.42, M.marble, fx, 1.33, 0.2, { p: g, r: 0.02 });
    for (const sd of [-1, 1]) k.box(0.22, 1.25, 0.36, M.marble, fx + sd * 0.82, 0.63, 0.18, { p: g, r: 0.02 }); k.box(1.3, 0.06, 0.4, M.iron, fx, 0.03, 0.42, { p: g, r: 0.01 });
    for (let i = 0; i < 3; i++) k.cyl(0.06, 0.06, 0.5, M.bark, fx - 0.1 + i * 0.1, 0.12 + (i % 2) * 0.08, 0.2, { p: g, seg: 7, rot: [0, 0.5 + i * 0.3, Math.PI / 2] });
    const f = fire(T, k, g, fx, 0.12, 0.2, M, 0.55, 6, 4); fires.push(f); upd.push(f.update); skip.push(...f.list); const FL = new T.PointLight('#ff9a4a', 4, 7, 1.6); FL.position.set(fx, 0.5, 0.7); FL.userData.k = 4; g.add(FL); lamps.push(FL);
    upd.push((t) => { FL.intensity = (FL.userData.i0 ??= FL.intensity) * (1 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 29)); });
    // mantel: a clock, candlesticks, a cigar box; a painting above (a landscape: Churchill painted)
    k.box(0.36, 0.32, 0.16, M.walnut, fx, 1.54, 0.2, { p: g, r: 0.04 }); k.cyl(0.1, 0.1, 0.02, M.porcelain, fx, 1.56, 0.29, { p: g, seg: 16, rot: [Math.PI / 2, 0, 0] });
    for (const sd of [-1, 1]) k.lathe([[0, 0], [0.07, 0], [0.03, 0.06], [0.025, 0.28], [0.045, 0.3], [0, 0.3]], M.brass, fx + sd * 0.7, 1.38, 0.2, { p: g, seg: 10 });
    picture(k, g, 'battle', fx, 2.6, 1.5, 1.05, M); }
  // desk (partners' desk, leather top), chair behind it, desk props
  const DZ = -1.0, DT = 0.78;
  { const g = k.group(0, 0, DZ, 0); for (const sd of [-1, 1]) { k.box(0.6, DT - 0.05, 0.9, M.mahog, sd * 0.68, (DT - 0.05) / 2, 0, { p: g, r: 0.02, uv: 0.6 }); for (let j = 0; j < 3; j++) { k.box(0.5, 0.18, 0.02, M.walnut, sd * 0.68, 0.18 + j * 0.22, 0.455, { p: g, r: 0.01 }); k.sph(0.02, M.brass, sd * 0.68, 0.18 + j * 0.22, 0.47, { p: g, seg: 8 }); } }
    k.box(2.0, 0.06, 1.0, M.mahog, 0, DT - 0.03, 0, { p: g, r: 0.015 }); k.box(1.7, 0.01, 0.7, M.leatherG, 0, DT + 0.002, 0, { p: g, r: 0 });
    // manuscript: a stack of pages, a top page with handwriting, a fountain pen lying on it
    k.box(0.32, 0.12, 0.44, M.paper, 0.18, DT + 0.06, 0.05, { p: g, r: 0.005 }); const top = k.mesh(new T.PlaneGeometry(0.31, 0.43).rotateX(-Math.PI / 2), M.manuscript, 0.18, DT + 0.122, 0.05, { p: g, cast: false, ink: 'none' }); top.rotation.y = 0.04;
    for (let i = 0; i < 4; i++) k.box(0.3, 0.004, 0.42, M.paper, -0.25 + i * 0.012, DT + 0.005 + i * 0.004, 0.12, { p: g, r: 0, rot: [0, -0.2 + i * 0.07, 0] });
    { const pen = k.group(0.25, DT + 0.135, 0.12, 0.7, g); k.cyl(0.008, 0.008, 0.14, M.char, 0, 0, 0, { p: pen, seg: 8, rot: [0, 0, Math.PI / 2] }); k.cyl(0.0085, 0.0085, 0.02, M.gold, 0.03, 0, 0, { p: pen, seg: 8, rot: [0, 0, Math.PI / 2] }); k.mesh(new T.ConeGeometry(0.008, 0.03, 8), M.gold, -0.085, 0, 0, { p: pen, rot: [0, 0, Math.PI / 2] }); }
    // banker's lamp (green shade) with a warm light
    { const l = k.group(-0.6, DT, -0.25, 0.2, g); k.box(0.26, 0.04, 0.16, M.brass, 0, 0.02, 0, { p: l, r: 0.01 }); k.cyl(0.012, 0.012, 0.36, M.brass, 0, 0.2, 0, { p: l, seg: 6 }); k.cyl(0.03, 0.17, 0.1, cache(T, 'greenGlass', () => new T.MeshStandardMaterial({ color: '#1f7a4a', roughness: 0.2, emissive: '#0a3a1a', emissiveIntensity: 0.4 })), 0, 0.42, 0.02, { p: l, seg: 16, rot: [Math.PI / 2, 0, 0], s: [1, 1, 0.55] });
      const L = new T.PointLight('#ffd8a0', 2.5, 4, 1.8); L.position.set(0, 0.32, 0.08); L.userData.k = 2.5; l.add(L); lamps.push(L); }
    // inkstand, ashtray with a cigar, whisky glass, books, a blotter
    { const s = k.group(-0.2, DT, -0.3, 0, g); k.box(0.36, 0.04, 0.2, M.walnut, 0, 0.02, 0, { p: s, r: 0.01 }); for (const sd of [-1, 1]) k.cyl(0.035, 0.035, 0.06, M.glassD, sd * 0.1, 0.07, 0, { p: s, seg: 10 }); }
    { const a = k.group(0.6, DT, -0.15, 0, g); k.cyl(0.08, 0.07, 0.03, M.glassD, 0, 0.015, 0, { p: a, seg: 14 }); k.cyl(0.014, 0.014, 0.15, M.leather, 0.03, 0.04, 0, { p: a, seg: 8, rot: [0, 0.3, Math.PI / 2 - 0.08] }); k.cyl(0.0145, 0.0145, 0.02, M.ember, -0.045, 0.045, -0.02, { p: a, seg: 8, rot: [0, 0.3, Math.PI / 2 - 0.08] }); }
    k.cyl(0.035, 0.03, 0.08, cache(T, 'whisky', () => new T.MeshStandardMaterial({ color: '#d8902a', roughness: 0.05, transparent: true, opacity: 0.75 })), 0.68, DT + 0.04, 0.15, { p: g, seg: 12 });
    for (let i = 0; i < 3; i++) k.box(0.22, 0.05, 0.3, [M.red, M.blue, M.green][i], -0.75, DT + 0.025 + i * 0.05, 0.2, { p: g, r: 0.01, rot: [0, 0.1 * i, 0] }); }
  // desk chair (leather, buttoned), armchair by the fire, globe on a stand, a side table
  const chairAt = (x, z, ry, big) => { const g = k.group(x, 0, z, ry); const s = big ? 1.25 : 1; k.box(0.7 * s, 0.45, 0.65 * s, M.leatherR, 0, 0.32, 0, { p: g, r: 0.08 }); k.box(0.72 * s, 0.75 * s, 0.18, M.leatherR, 0, 0.7, -0.3 * s, { p: g, r: 0.08 });
    for (const sd of [-1, 1]) k.box(0.14, big ? 0.62 : 0.3, 0.62 * s, M.leatherR, sd * 0.37 * s, big ? 0.62 : 0.62, 0, { p: g, r: 0.06 }); for (let i = 0; i < 6; i++) k.sph(0.012, M.brass, -0.25 + (i % 3) * 0.25, 0.85 + Math.floor(i / 3) * 0.2, -0.2 * s, { p: g, seg: 6 }); return g; };
  chairAt(0, -1.75, 0, false); chairAt(2.2, 0.9, -1.1, true);
  { const g = k.group(-2.4, 0, 0.9, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.box(0.04, 0.8, 0.04, M.mahog, Math.cos(a) * 0.2, 0.4, Math.sin(a) * 0.2, { p: g, r: 0.01, rot: [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2] }); }
    k.mesh(new T.TorusGeometry(0.4, 0.025, 6, 30), M.mahog, 0, 0.82, 0, { p: g, ink: 'none', rot: [Math.PI / 2, 0, 0] }); k.mesh(new T.TorusGeometry(0.37, 0.015, 6, 30), M.brass, 0, 1.15, 0, { p: g, ink: 'none', rot: [0, 0, 0.41] }); k.sph(0.35, M.globe, 0, 1.15, 0, { p: g, seg: 28, seg2: 20, rot: [0, 0, 0.41] }); }
  if (o.ceiling !== false) { k.box(W, 0.1, D, M.trim, 0, H + 0.05, 0, { r: 0, uv: 1.2, cls: 'silhouette' }); for (const x of [-2.2, 0, 2.2]) k.box(0.24, 0.22, D, M.walnut, x, H - 0.11, 0, { r: 0.02, uv: 0.6 }); }
  if (o.merge !== false) mergeKeepVC(T, root);
  root.traverse((q) => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.push(q); });
  const page = V(0.18, DT + 0.125, DZ + 0.05);
  root.userData = { kind: 'churchillStudy', size: { W, D, H }, sunDir, light, lamps, skipTone: skip, fog: light.env.fog, update: (t) => upd.forEach(f => f(t)),
    marks: { desk: V(0, 0, -1.72), deskYaw: 0, page, fire: V(FP.x, 0.3, FP.z), armchair: V(2.2, 0, 0.9), globe: V(-2.4, 0, 0.9), window: V(-W / 2 + 0.8, 0, -0.6) },
    cams: { wide: { p: V(0.9, 2.0, 6.6), l: V(0, 1.6, -1.8) }, desk: { p: V(0.35, 1.45, 1.4), l: V(0, 1.25, -1.6) }, page: { p: page.clone().add(V(0.0, 0.62, 0.1)), l: page.clone() } } };
  return root; }
