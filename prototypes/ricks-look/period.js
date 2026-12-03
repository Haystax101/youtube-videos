// Period sets for the Ricks look (the 1939 Antarctic Snow Cruiser Short): the Pullman works yard in Chicago, a rural
// Ohio creek bridge on the Lincoln Highway, the USCGC North Star (1932 wooden motor ship) and a modern icy suburban hill
// for the everyday analogy. Same kit as interiors.js / modern.js: painted canvas textures with normal maps (kit.js
// paint), chunky bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps.
// 1 unit = 1 m, y up, origin at the ground centre. Every set returns a THREE.Group with
//   userData.marks   named Vector3s (world = local while the group sits at the origin)
//   userData.cams    { name: { p, l } } portrait 1080x1920, fov 38-40
//   userData.update(t)  animation (smoke, bunting, flags, water, foam, snow); call every frame
//   userData.skipTone   objects to pass to TN.wrapScene({ skip }) (water, smoke)
//
//   import * as PER from '../../prototypes/ricks-look/period.js';
//   const Y = await PER.factoryYard(THREE, {});   // async (CC0 trees load). The vehicle sits at marks.vehicle, long axis x.
//     marks: vehicle, crowd[10] (+ crowdFace: ry for each, facing the vehicle), press (speaker on the press stand),
//            pressCam (newsreel cameraman), door (inside the open shed door), lamps[4]
//     cams:  wide, crowd, press, vehicle, tower, door
//   const B = await PER.countryBridge(THREE, {});
//     marks: crash (vehicle centre, see userData.crash), nose (nose in the water), onlookers[8] (+ onlookerFace),
//            tow (tow truck), road (lane centre at the bridge), bridge (bridge deck centre)
//     userData.crash = { pos, yaw, pitch, nose }: put a vehicle (front +x, origin on the ground centre) at pos, then
//            rotation.order = 'YXZ'; rotation.y = yaw; rotation.z = -pitch  (nose down toward +x); userData.heightAt(x, z)
//     cams:  wide, crash, bridge, road, farm, water
//   const S = PER.northStar(THREE, { ice: true });   // waterline y = 0, bow toward +x, deck ~4 m at the side amidships
//     marks: rampTop (deck edge on the +z side, where a timber ramp leaves the deck), rampFoot (on the ice, with ice:true),
//            bridge (wheelhouse floor, behind the wheel), wing (starboard bridge wing), deck (aft cargo deck), bow, crew[4]
//     cams:  wide, side, ramp, bridge, deck, bow
//   const H = await PER.icyHill(THREE, {});      // the street climbs toward +x; userData.heightAt(x)
//     marks: bottom, top, slip (mid-slope ice on the far pavement), car, snowman; userData.upDir (unit vector up the slope)
//     cams:  side, bottom, top, wide, feet
//   PER.oldCar(THREE, { kind: 'sedan' | 'truck' | 'tow', color })   1930s vehicles, front +x, origin on the ground
//   PER.streetLamp30(THREE)  PER.autumnTree(THREE, { height, hue })   (async, CC0 tree recoloured; painted fallback)

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const sh = K.shade;
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- textures -----------------------------------------
function brickTex(T, base = '#b4533c') { return cache(T, 'brick' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7), rows = 24, ch = h / rows, bw = w / 8;
  x.fillStyle = '#cdbfa8'; x.fillRect(0, 0, w, h); hx.fillStyle = '#383838'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) for (let i = -1; i < 9; i++) { const u = i * bw + (j % 2) * bw / 2, v = j * ch, c = K.jitter(base, 0.84 + r() * 0.26, (r() - 0.5) * 10);
    x.fillStyle = c; x.fillRect(u + 2, v + 2, bw - 4, ch - 4); x.fillStyle = 'rgba(255,220,190,.16)'; x.fillRect(u + 2, v + 2, bw - 4, 3); if (r() < 0.15) { x.fillStyle = 'rgba(60,30,30,.22)'; x.fillRect(u + 2, v + 2, bw - 4, ch - 4); }
    hx.fillStyle = `rgb(${190 + r() * 40},0,0)`; hx.fillRect(u + 3, v + 3, bw - 6, ch - 6); }
  K.blotch(x, w, h, r, 30, [sh(base, 0.7), sh('#4a3a30', 1)], 0.05, 0.12, 30, 140); }, { strength: 2.0 })); }
function concreteTex(T, base = '#c4bcae') { return cache(T, 'conc' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9); x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 90, [sh(base, 0.86), sh(base, 1.08), 'rgb(150,140,120)'], 0.05, 0.12, 20, 120);
  for (let i = 0; i < 4000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(90,85,80,.25)' : 'rgba(250,245,235,.25)'; x.fillRect(r() * w, r() * h, 2, 2); }
  for (const p of [0, w / 2]) { x.fillStyle = 'rgba(70,64,58,.7)'; x.fillRect(p, 0, 4, h); x.fillRect(0, p, w, 4); hx.fillStyle = '#202020'; hx.fillRect(p, 0, 5, h); hx.fillRect(0, p, w, 5); }
  for (let i = 0; i < 5; i++) { let px = r() * w, py = r() * h; x.strokeStyle = 'rgba(80,72,64,.5)'; x.lineWidth = 2; hx.strokeStyle = '#505050'; x.beginPath(); hx.beginPath(); x.moveTo(px, py); hx.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 50; py += (r() - 0.5) * 50; x.lineTo(px, py); hx.lineTo(px, py); } x.stroke(); hx.stroke(); }
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(60,55,50,.13)'; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, TAU); x.fill(); } }, { strength: 1.4 })); }
function cobbleTex(T, base = '#8f8a84') { return cache(T, 'cobble' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(13), n = 10, cw = w / n, chh = h / 14;
  x.fillStyle = sh(base, 0.55); x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < 14; j++) for (let i = -1; i <= n; i++) { const u = i * cw + (j % 2) * cw / 2, v = j * chh, c = K.jitter(base, 0.82 + r() * 0.3, (r() - 0.5) * 24);
    x.fillStyle = c; x.beginPath(); x.roundRect(u + 3, v + 3, cw - 6, chh - 6, 9); x.fill(); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.roundRect(u + 6, v + 5, cw - 14, 6, 4); x.fill();
    const g = hx.createRadialGradient(u + cw / 2, v + chh / 2, 2, u + cw / 2, v + chh / 2, cw * 0.55); g.addColorStop(0, '#f0f0f0'); g.addColorStop(1, '#707070'); hx.fillStyle = g; hx.beginPath(); hx.roundRect(u + 3, v + 3, cw - 6, chh - 6, 9); hx.fill(); } }, { strength: 2.4 })); }
function tarTex(T, base = '#5e5a5c') { return cache(T, 'tar' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(17); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(base, 0.85), sh(base, 1.15)], 0.08, 0.16, 20, 90);
  for (let y = 0; y < h; y += 64) { x.fillStyle = rgba(sh(base, 0.7), 0.8); x.fillRect(0, y, w, 4); x.fillStyle = rgba(sh(base, 1.3), 0.5); x.fillRect(0, y + 4, w, 2); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, y, w, 6); } }, { strength: 1.6 })); }
// steel industrial window: a grid of panes (pane colour, frame colour), a few tilted-open panes and sky reflections
function steelWinTex(T, { frame = '#2f4a3a', glass = '#8fb4cc', cols = 4, rows = 6, lit = false } = {}) { return cache(T, 'win' + frame + glass + cols + rows + lit, () => K.paint(T, 256, 384, (x, hx, w, h) => { const r = K.rng(cols * 7 + rows), pw = w / cols, ph = h / rows;
  x.fillStyle = frame; x.fillRect(0, 0, w, h); hx.fillStyle = '#e0e0e0'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const u = i * pw + 4, v = j * ph + 4, g = x.createLinearGradient(u, v, u + pw, v + ph), open = r() < 0.07;
    const gc = lit ? K.jitter('#ffd890', 0.85 + r() * 0.25) : K.jitter(glass, 0.85 + r() * 0.3, (r() - 0.5) * 10); g.addColorStop(0, sh(gc.startsWith('#') ? gc : '#8fb4cc', 1.0)); g.addColorStop(1, gc);
    x.fillStyle = open ? '#3a4650' : gc; x.fillRect(u, v, pw - 8, ph - 8); if (!open) { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(u, v + ph * 0.55); x.lineTo(u + pw * 0.4, v); x.lineTo(u + pw * 0.55, v); x.lineTo(u, v + ph * 0.75); x.fill(); }
    hx.fillStyle = '#7a7a7a'; hx.fillRect(u, v, pw - 8, ph - 8); } }, { strength: 1.6, floor: 0 })); }
function grassTex(T, base = '#9aa443', seed = 7, flowers = false) { return cache(T, 'grassA' + base + seed, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 80, [sh(base, 0.8), sh(base, 1.14), 'rgb(196,160,70)', 'rgb(120,150,60)'], 0.1, 0.2, 20, 100);
  for (let i = 0; i < 1400; i++) { const u = r() * w, v = r() * h; x.strokeStyle = r() < 0.5 ? rgba(sh(base, 0.7), 0.55) : rgba(sh(base, 1.28), 0.55); x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 6, v - 6 - r() * 9); x.stroke();
    hx.strokeStyle = r() < 0.5 ? '#606060' : '#a8a8a8'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u, v - 8); hx.stroke(); }
  for (let i = 0; i < 60; i++) { x.fillStyle = ['#d8642a', '#e8a63a', '#b8402a', '#f0c24a'][i % 4]; x.beginPath(); x.ellipse(r() * w, r() * h, 4, 2.5, r() * 3, 0, TAU); x.fill(); }   // fallen leaves
  if (flowers) for (let i = 0; i < 30; i++) { x.fillStyle = '#fff4d8'; x.beginPath(); x.arc(r() * w, r() * h, 2.5, 0, TAU); x.fill(); } }, { strength: 1.2 })); }
function stubbleTex(T, base = '#e0b65a') { return cache(T, 'stub' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(21); x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 50, [sh(base, 0.86), sh(base, 1.08)], 0.08, 0.16, 30, 120);
  for (let u = 0; u < w; u += 32) { x.fillStyle = rgba(sh(base, 0.72), 0.7); x.fillRect(u, 0, 6, h); hx.fillStyle = '#5a5a5a'; hx.fillRect(u, 0, 8, h); hx.fillStyle = '#b0b0b0'; hx.fillRect(u + 12, 0, 12, h);
    for (let v = 0; v < h; v += 7) { x.fillStyle = rgba(sh(base, 1.22), 0.8); x.fillRect(u + 12 + r() * 12, v, 2, 4); } } }, { strength: 1.6 })); }
function furrowTex(T, base = '#8a5a3a') { return cache(T, 'furrow' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(23); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let u = 0; u < w; u += 21.33) { const g = x.createLinearGradient(u, 0, u + 21.33, 0); g.addColorStop(0, sh(base, 0.72)); g.addColorStop(0.5, sh(base, 1.15)); g.addColorStop(1, sh(base, 0.8)); x.fillStyle = g; x.fillRect(u, 0, 21.4, h);
    const hg = hx.createLinearGradient(u, 0, u + 21.33, 0); hg.addColorStop(0, '#404040'); hg.addColorStop(0.5, '#d0d0d0'); hg.addColorStop(1, '#404040'); hx.fillStyle = hg; hx.fillRect(u, 0, 21.4, h); }
  K.blotch(x, w, h, r, 120, [sh(base, 0.8), sh(base, 1.1)], 0.06, 0.12, 6, 20); }, { strength: 2.2 })); }
function boardsTex(T, base = '#b8322a', vertical = true) { return cache(T, 'boards' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(29), n = 12, bw = w / n; x.fillStyle = sh(base, 0.55); x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const c = K.jitter(base, 0.86 + r() * 0.22, (r() - 0.5) * 6); x.fillStyle = c; x.fillRect(i * bw + 3, 0, bw - 6, h); hx.fillStyle = '#c0c0c0'; hx.fillRect(i * bw + 3, 0, bw - 6, h);
    for (let g = 0; g < 5; g++) { const u = i * bw + 6 + r() * (bw - 12); x.strokeStyle = rgba(sh(base, 0.72), 0.4); x.lineWidth = 1.5; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 4, h * 0.3, u - 4, h * 0.7, u + 2, h); x.stroke(); }
    for (let k = 0; k < 3; k++) { x.fillStyle = 'rgba(240,230,210,.35)'; x.beginPath(); x.ellipse(i * bw + r() * bw, r() * h, 3 + r() * 10, 2 + r() * 4, 0, 0, TAU); x.fill(); } } }, { strength: 1.8 })); }
function sidingTex(T, base) { return cache(T, 'siding' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(base.length * 5 + 3), n = 18, ch = h / n; x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let j = 0; j < n; j++) { const g = x.createLinearGradient(0, j * ch, 0, (j + 1) * ch); g.addColorStop(0, sh(base, 0.8)); g.addColorStop(0.25, sh(base, 1.06)); g.addColorStop(1, sh(base, 0.97)); x.fillStyle = g; x.fillRect(0, j * ch, w, ch);
    const hg = hx.createLinearGradient(0, j * ch, 0, (j + 1) * ch); hg.addColorStop(0, '#303030'); hg.addColorStop(1, '#d0d0d0'); hx.fillStyle = hg; hx.fillRect(0, j * ch, w, ch); }
  K.blotch(x, w, h, r, 20, [sh(base, 0.9)], 0.04, 0.08, 30, 90); }, { strength: 1.8 })); }
function shingleTex(T, base = '#6a6670') { return cache(T, 'shing' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = sh(base, 0.6); x.fillRect(0, 0, w, h);
  for (let j = 0; j < 12; j++) for (let i = -1; i < 9; i++) { const u = i * 64 + (j % 2) * 32, v = j * 42.67; x.fillStyle = K.jitter(base, 0.82 + r() * 0.3); x.fillRect(u + 2, v + 2, 60, 40);
    const g = hx.createLinearGradient(0, v, 0, v + 42); g.addColorStop(0, '#606060'); g.addColorStop(1, '#d0d0d0'); hx.fillStyle = g; hx.fillRect(u + 2, v + 2, 60, 40); } }, { strength: 2 })); }
function snowTex(T) { return cache(T, 'snow', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(37), base = '#f4f8ff'; x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 90, ['rgb(214,228,250)', 'rgb(255,255,255)', 'rgb(226,236,255)'], 0.25, 0.5, 20, 110);
  for (let i = 0; i < 140; i++) { const cx = r() * w, cy = r() * h, rr = 10 + r() * 40, g = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = g; hx.beginPath(); hx.ellipse(cx, cy, rr * 1.6, rr, 0, 0, TAU); hx.fill(); }
  for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.95)' : 'rgba(170,200,255,.6)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.4, blur: 2 })); }
function iceTex(T) { return cache(T, 'ice', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(41), base = '#bfe2fa'; x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 40, ['rgb(160,210,245)', 'rgb(236,248,255)'], 0.2, 0.4, 30, 120);
  for (let i = 0; i < 18; i++) { let px = r() * w, py = r() * h; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.5; hx.strokeStyle = '#a0a0a0'; hx.lineWidth = 2; x.beginPath(); hx.beginPath(); x.moveTo(px, py); hx.moveTo(px, py);
    for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 70; py += (r() - 0.5) * 70; x.lineTo(px, py); hx.lineTo(px, py); } x.stroke(); hx.stroke(); }
  for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(r() * w, r() * h, 8 + r() * 30, 2 + r() * 4, -0.5, 0, TAU); x.fill(); } }, { strength: 0.8 })); }
function paintedTex(T, base, seed = 3, seams = true) { return cache(T, 'pt' + base + seams, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 50, [sh(base, 0.92), sh(base, 1.04)], 0.06, 0.12, 30, 120);
  if (seams) for (let u = 0; u < w; u += 128) { x.fillStyle = rgba(sh(base, 0.82), 0.6); x.fillRect(u, 0, 3, h); hx.fillStyle = '#606060'; hx.fillRect(u, 0, 3, h); for (let v = 8; v < h; v += 22) { x.fillStyle = rgba(sh(base, 0.78), 0.7); x.beginPath(); x.arc(u + 9, v, 2.2, 0, TAU); x.fill(); hx.fillStyle = '#d0d0d0'; hx.beginPath(); hx.arc(u + 9, v, 3, 0, TAU); hx.fill(); } }
  for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(120,90,60,.10)'; x.fillRect(r() * w, r() * h * 0.3, 3, 30 + r() * 80); } }, { strength: 1.4 })); }
function textTex(T, text, { w = 1024, h = 256, bg = '#f2ece0', fg = '#2a2226', font = '900 150px Poppins, Arial Black, sans-serif', border = null, stroke = null } = {}) { return cache(T, 'txt' + text + bg + fg + font + border, () => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  if (border) { x.strokeStyle = border; x.lineWidth = 14; x.strokeRect(12, 12, w - 24, h - 24); }
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; const m = x.measureText(text).width, s = Math.min(1, (w * 0.88) / m); x.save(); x.translate(w / 2, h / 2 + 6); x.scale(s, 1);
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = 10; x.strokeText(text, 0, 0); } x.fillStyle = fg; x.fillText(text, 0, 0); x.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }); }
// 48-star US flag (1939)
function usFlagTex(T) { return cache(T, 'usflag', () => { const c = document.createElement('canvas'); c.width = 380; c.height = 200; const x = c.getContext('2d');
  for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f6f2ea' : '#c8202c'; x.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); } x.fillStyle = '#25336e'; x.fillRect(0, 0, 152, 108);
  x.fillStyle = '#f6f2ea'; for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(12 + i * 18.2, 10 + j * 17.6, 3.4, 0, TAU); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }); }

const NS = () => new (C.T3.Vector2)(K.NORMAL_SCALE, K.NORMAL_SCALE);
function mats(T) { C.T3 = T; return cache(T, 'mats', () => { const S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS(), ...o });
  return { brick: X(brickTex(T)), brickDark: X(brickTex(T, '#8e3e30')), conc: X(concreteTex(T)), concB: X(concreteTex(T, '#d4ccbc')), cobble: X(cobbleTex(T)), tar: X(tarTex(T)),
    winS: X(steelWinTex(T, {}), { roughness: 0.35 }), winL: X(steelWinTex(T, { lit: true }), { roughness: 0.5, emissive: '#ffb860', emissiveIntensity: 0.25 }), winSaw: X(steelWinTex(T, { cols: 8, rows: 3 }), { roughness: 0.3 }),
    grass: X(grassTex(T), { roughness: 1 }), stubble: X(stubbleTex(T), { roughness: 1 }), stubble2: X(stubbleTex(T, '#cfa04a'), { roughness: 1 }), furrow: X(furrowTex(T), { roughness: 1 }), pasture: X(grassTex(T, '#7ea442', 11, true), { roughness: 1 }),
    barn: X(boardsTex(T)), barnGrey: X(boardsTex(T, '#9a8a78')), snow: X(snowTex(T), { roughness: 0.75 }), ice: X(iceTex(T), { roughness: 0.06, metalness: 0.05, envMapIntensity: 1.6 }),
    shingle: X(shingleTex(T)), shingleR: X(shingleTex(T, '#7a4a42')), sidA: X(sidingTex(T, '#9cc4e0')), sidB: X(sidingTex(T, '#f0d8a0')), sidC: X(sidingTex(T, '#e8b0a0')), sidD: X(sidingTex(T, '#b8d8b0')),
    whiteP: X(paintedTex(T, '#f2efe6')), buffP: X(paintedTex(T, '#e6c27a', 5, false)), greenP: X(paintedTex(T, '#3f6a52', 7)),
    white: S({ color: '#f4f2ec', roughness: 0.6 }), cream: S({ color: '#efe2c2', roughness: 0.7 }), iron: S({ color: '#3a3f48', roughness: 0.55, metalness: 0.3 }), ironG: S({ color: '#2f4a3a', roughness: 0.6, metalness: 0.2 }),
    steel: S({ color: '#8e98a4', roughness: 0.4, metalness: 0.4 }), rust: S({ color: '#9a5a3a', roughness: 0.8 }), dark: S({ color: '#3c3e48', roughness: 0.7 }), black: S({ color: '#2a2a30', roughness: 0.6 }),
    wood: X(K.planks(T, { base: '#a87a50', n: 6, seed: 5 })), woodG: S({ color: '#8a7a68', roughness: 0.9 }), post: S({ color: '#7a5a3e', roughness: 0.9 }), rope: S({ color: '#c8a46a', roughness: 0.9 }),
    red: S({ color: '#c8202c', roughness: 0.55 }), blue: S({ color: '#25336e', roughness: 0.55 }), yellow: S({ color: '#f2c24a', roughness: 0.55 }), orange: S({ color: '#e8742a', roughness: 0.6 }),
    glass: S({ color: '#6aa0c8', roughness: 0.1, metalness: 0.1, emissive: '#2a4a6a', emissiveIntensity: 0.25 }), glassWarm: S({ color: '#ffd890', roughness: 0.3, emissive: '#ffb050', emissiveIntensity: 0.6 }),
    lampGlass: S({ color: '#fff4d8', roughness: 0.3, emissive: '#ffe0a0', emissiveIntensity: 0.35 }), chrome: S({ color: '#d4dae2', roughness: 0.22, metalness: 0.65 }),
    bark: S({ color: '#6a4a36', roughness: 0.95 }), hay: S({ color: '#e8c46a', roughness: 1 }), mud: S({ color: '#8a6a4a', roughness: 1 }), coal: S({ color: '#2a2628', roughness: 0.6 }) }; }); }

// ---------------------------------------------------------------- shared helpers -----------------------------------
// a thin cylinder between two points (rigging, wires, cables)
function line(T, k, a, b, r, mat, p) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(); const g = new T.CylinderGeometry(r, r, L, 6, 1, true);
  const m = k.mesh(g, mat, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, { p, ink: 'none', cast: r > 0.03 }); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; }
// sagging wire / string from a to b (n points), returns the points
function sagPts(a, b, sag, n = 12) { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); } return out; }
// bunting: a sagging string of triangular pennants (red / white / blue), waves in update
function bunting(T, root, a, b, { sag = 0.8, every = 0.45, cols = ['#c8202c', '#f6f2ea', '#25336e'], size = 0.38, upd } = {}) {
  const k = makeKit(T, root), pts = sagPts(a, b, sag, 24); k.tube(pts, 0.012, mats(T).dark, { cast: false });
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.floor(L / every)), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-size / 2, 0, 0, size / 2, 0, 0, 0, -size * 1.25, 0], 3)); tri.computeVertexNormals();
  const flags = []; const g = new T.Group(); g.userData.keep = true; root.add(g);
  for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), z = a[2] + (b[2] - a[2]) * t;
    const m = new T.Mesh(tri, cache(T, 'bunt' + cols[i % cols.length], () => new T.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.7, side: T.DoubleSide }))); m.position.set(x, y, z); m.rotation.y = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); m.castShadow = true; m.userData.inkClass = 'world'; g.add(m); flags.push(m); }
  if (upd) upd.push((t) => flags.forEach((f, i) => { f.rotation.x = 0.25 * Math.sin(t * 2.6 + i * 0.9) + 0.1 * Math.sin(t * 5.1 + i * 2.3); }));
  return g; }
// a waving flag: segmented plane with a canvas texture; hoist at the group origin, flies toward +x
function wavingFlag(T, tex, w, h, upd) { const g = new T.PlaneGeometry(w, h, 16, 8); g.translate(w / 2, 0, 0); const p0 = g.attributes.position.array.slice();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: 0.75, side: T.DoubleSide })); m.castShadow = true; m.userData.inkClass = 'world'; m.userData.keep = true;
  upd.push((t) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = p0[i * 3], y = p0[i * 3 + 1], k = x / w; a.setZ(i, Math.sin(x * 2.4 - t * 5.2 + y * 0.6) * 0.16 * k + Math.sin(x * 4.1 - t * 7.3) * 0.05 * k); a.setY(i, y - k * k * 0.12 * h); } a.needsUpdate = true; g.computeVertexNormals(); });
  return m; }
// smoke column of soft inked puffs rising from (x, y, z): returns the group; animation in upd
function smokeStack(T, root, x, y, z, { n = 9, rise = 16, size = 1.4, wind = [5, 0, -1.5], color = '#e8e4e0', dark = '#a8a4a8', P = 9, seed = 1, upd } = {}) {
  const g = new T.Group(); g.userData.keep = true; g.position.set(x, y, z); root.add(g); const r = K.rng(seed), geo = new T.IcosahedronGeometry(1, 2), parts = [];
  for (let i = 0; i < n; i++) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: i % 3 === 0 ? dark : color, emissive: i % 3 === 0 ? dark : color, emissiveIntensity: 0.45, roughness: 1, transparent: true, opacity: 1, depthWrite: true })); m.userData.inkClass = 'silhouette'; m.castShadow = false; g.add(m); parts.push({ m, ph: i / n, j: r() * 2 - 1, s: 0.8 + r() * 0.5 }); }
  const f = (t) => { for (const q of parts) { const k = ((t / P + q.ph) % 1 + 1) % 1, e = 1 - Math.pow(1 - k, 1.6); q.m.position.set(wind[0] * e * e * 1.2 + q.j * 0.6 * k, rise * e, wind[2] * e + q.j * 0.8 * k);
    const s = size * q.s * (0.5 + 2.4 * e) * (k > 0.86 ? 1 - (k - 0.86) / 0.14 * 0.6 : 1) * Math.min(1, k * 8); q.m.scale.set(s, s * 0.8, s); q.m.material.opacity = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1; } };
  f(0); upd.push(f); g.userData.parts = parts; return g; }

// autumn (or any) recolour of the CC0 Quaternius tree: leaf maps hue-rotated on a canvas. hue in degrees (green -> orange -70)
const RECOL = new Map();
function recolour(T, tex, hue, sat = 1.12, bright = 1.0) { const key = tex.uuid + hue; if (RECOL.has(key)) return RECOL.get(key); const img = tex.image; const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.filter = `hue-rotate(${hue}deg) saturate(${sat}) brightness(${bright})`; x.drawImage(img, 0, 0); const o = new T.CanvasTexture(c);
  for (const k of ['flipY', 'wrapS', 'wrapT', 'channel', 'magFilter', 'minFilter']) o[k] = tex[k]; o.colorSpace = T.SRGBColorSpace; o.anisotropy = 8; RECOL.set(key, o); return o; }
export const AUTUMN = [-72, -58, -88, -45, -66];
export async function autumnTree(T, { height = 7, hue = -66, seed = 1, paintOnly = false } = {}) {
  if (!paintOnly) { try { const A = await import('./assets.js'); const t = await A.loadModel('CommonTree_1', { height, fallback: false });
    if (t) { const done = new Map(); t.traverse((m) => { if (!m.isMesh) return; const mt = m.material; if (!(mt.alphaTest > 0 && mt.map && /leaf|leaves/i.test(mt.name))) return; if (!done.has(mt)) { const n = mt.clone(); n.map = recolour(T, mt.map, hue); if (n.emissiveMap) { n.emissiveMap = n.map; n.emissiveIntensity = 0.26; } done.set(mt, n); } m.material = done.get(mt); });
      t.userData.keep = true; return t; } } catch (e) { /* painted fallback */ } }
  const g = new T.Group(), k = makeKit(T, g), r = K.rng(seed), M = mats(T), s = height / 7, cols = ['#e8742a', '#d8442a', '#f0b23a', '#c8562a'];
  k.cyl(0.16 * s, 0.26 * s, 3.4 * s, M.bark, 0, 1.7 * s, 0, { seg: 10 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r(), R = (0.8 + r() * 0.8) * s; k.mesh(new T.IcosahedronGeometry((1.0 + r() * 0.6) * s, 1), cache(T, 'leafP' + i % 4, () => new T.MeshStandardMaterial({ color: cols[i % 4], roughness: 0.9 })), Math.cos(a) * R, (4 + r() * 2) * s, Math.sin(a) * R, { ink: 'none', cls: 'silhouette' }); }
  g.userData.keep = true; return g; }

// 1930s cast-iron street lamp (fluted post, crossbar, lantern), ~4.6 m
export function streetLamp30(T, o = {}) { const g = new T.Group(), k = makeKit(T, g), M = mats(T);
  k.lathe([[0, 0], [0.26, 0], [0.26, 0.12], [0.2, 0.18], [0.2, 0.6], [0.14, 0.7], [0.1, 0.75], [0.1, 0.8], [0, 0.8]], M.ironG, 0, 0, 0, { seg: 12 });
  k.cyl(0.07, 0.09, 3.3, M.ironG, 0, 2.4, 0, { seg: 10 }); for (const y of [1.0, 3.8]) k.cyl(0.11, 0.11, 0.1, M.ironG, 0, y, 0, { seg: 12 });
  k.box(0.7, 0.05, 0.05, M.ironG, 0, 3.7, 0, { r: 0 }); for (const s of [-1, 1]) k.sph(0.05, M.ironG, s * 0.35, 3.7, 0);
  k.lathe([[0, 0], [0.12, 0], [0.18, 0.12], [0.16, 0.42], [0.2, 0.46], [0.02, 0.62], [0, 0.66]], M.lampGlass, 0, 4.05, 0, { seg: 16 });
  k.lathe([[0, 0], [0.24, 0], [0.24, 0.05], [0.06, 0.24], [0.04, 0.3], [0, 0.3]], M.ironG, 0, 4.5, 0, { seg: 16 }); k.cyl(0.13, 0.11, 0.1, M.ironG, 0, 4.0, 0, { seg: 12 });
  g.userData.keep = true; if (o.merge !== false) mergeStatic(T, g); return g; }

// ---------------------------------------------------------------- 1930s vehicles -----------------------------------
// kind: sedan (4.9 m, separate flowing fenders, upright grille, bullet headlamps, running boards, spare tyre),
// truck (stake-bed), tow (crane boom and hook). Front toward +x, origin on the ground centre.
export function oldCar(T, o = {}) { const kind = o.kind || 'sedan', root = new T.Group(); root.name = 'oldCar-' + kind; const k = makeKit(T, root), M = mats(T);
  const paint = new T.MeshStandardMaterial({ color: o.color || (kind === 'sedan' ? '#2c2e3a' : kind === 'tow' ? '#b8302a' : '#2f5a44'), roughness: 0.32, metalness: 0.08 });
  const tyre = cache(T, 'tyre30', () => new T.MeshStandardMaterial({ color: '#34343a', roughness: 0.85 })), trim = M.dark, chrome = M.chrome, WR = 0.4, Wd = 1.5;
  const FX = kind === 'sedan' ? 1.55 : 1.75, RX = kind === 'sedan' ? -1.45 : -1.6;
  // wheels: tyre, whitewall (sedan), hubcap, hub nuts
  for (const x of [FX, RX]) for (const s of [-1, 1]) { k.cyl(WR, WR, 0.24, tyre, x, WR, s * 0.78, { rot: [Math.PI / 2, 0, 0], seg: 26 }); k.cyl(WR * 0.62, WR * 0.62, 0.26, kind === 'sedan' ? M.white : paint, x, WR, s * 0.78, { rot: [Math.PI / 2, 0, 0], seg: 22 });
    k.cyl(WR * 0.34, WR * 0.34, 0.29, chrome, x, WR, s * 0.78, { rot: [Math.PI / 2, 0, 0], seg: 18 }); k.sph(0.07, chrome, x, WR, s * 0.93); }
  // chassis and running boards
  k.box(4.1, 0.16, 1.0, trim, (FX + RX) / 2 - 0.2, 0.46, 0, { r: 0.04 });
  for (const s of [-1, 1]) k.box(FX - RX - 0.85, 0.06, 0.26, trim, (FX + RX) / 2, 0.52, s * 0.86, { r: 0.02 });
  // fenders: swept arcs over each wheel, the front ones flowing down into the running boards
  const fender = (cx, front) => { const sp = new T.Shape(), R0 = WR + 0.1, R1 = WR + 0.2; sp.moveTo(cx + R1 * (front ? 1.05 : 1.0), WR - 0.02);
    sp.absarc(cx, WR, R1, 0, Math.PI, false); if (front) { sp.quadraticCurveTo(cx - R1 - 0.25, WR + 0.02, cx - R1 - 0.55, 0.49); sp.lineTo(cx - R1 - 0.55, 0.55); sp.quadraticCurveTo(cx - R0 - 0.1, WR + 0.08, cx - R0, WR); }
    else { sp.lineTo(cx - R0, WR); } sp.absarc(cx, WR, R0, Math.PI, 0, true); sp.closePath();
    for (const s of [-1, 1]) k.ext(sp, 0.3, paint, 0, 0, s * 0.8, { bevel: 0.05, curve: 20 }); };
  fender(FX, true); fender(RX, false);
  // hood, radiator grille, bullet headlamps, bumpers
  k.box(1.25, 0.6, 1.02, paint, FX - 0.15, 1.02, 0, { r: 0.14 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.box(0.18, 0.025, 0.02, trim, FX - 0.45 + i * 0.12, 1.02, s * 0.515, { r: 0, rot: [0, 0, 1.2] });
  { const gs = new T.Shape(); gs.moveTo(-0.38, 0); gs.lineTo(0.38, 0); gs.lineTo(0.36, 0.55); gs.quadraticCurveTo(0, 0.82, -0.36, 0.55); gs.closePath(); const gm = k.ext(gs, 0.12, chrome, FX + 0.52, 0.62, 0, { bevel: 0.03 }); gm.rotation.y = Math.PI / 2;
    for (let i = -4; i <= 4; i++) k.box(0.03, 0.5 - Math.abs(i) * 0.02, 0.035, trim, FX + 0.6, 0.92, i * 0.075, { r: 0 }); k.sph(0.06, chrome, FX + 0.5, 1.48, 0, { s: [1.6, 1, 0.6] }); }
  for (const s of [-1, 1]) { const hl = k.lathe([[0, 0], [0.14, 0.02], [0.16, 0.12], [0.15, 0.2], [0, 0.22]], chrome, FX + 0.42, 1.08, s * 0.58, { rot: [0, 0, -Math.PI / 2], seg: 16 }); void hl;
    k.cyl(0.13, 0.13, 0.02, M.lampGlass, FX + 0.65, 1.08, s * 0.58, { rot: [0, 0, Math.PI / 2], seg: 16 }); k.cyl(0.025, 0.025, 0.28, chrome, FX + 0.5, 0.92, s * 0.58, { seg: 6 }); }
  for (const x of [FX + 0.72, RX - (kind === 'sedan' ? 0.95 : 1.15)]) { k.box(0.1, 0.12, 1.75, chrome, x, 0.42, 0, { r: 0.04 }); for (const s of [-1, 1]) k.box(0.2, 0.06, 0.06, chrome, x - Math.sign(x) * 0.1, 0.42, s * 0.45, { r: 0.02 }); }
  // body: cab (and the sedan's trunk) from one extruded side profile
  const cab = new T.Shape(); const x0 = FX - 0.78;
  if (kind === 'sedan') { cab.moveTo(x0, 0.52); cab.lineTo(x0, 1.3); cab.lineTo(x0 - 0.22, 1.86); cab.quadraticCurveTo(x0 - 0.35, 1.97, x0 - 0.6, 1.97); cab.lineTo(x0 - 2.0, 1.95); cab.quadraticCurveTo(x0 - 2.45, 1.92, x0 - 2.7, 1.55);
    cab.quadraticCurveTo(x0 - 3.15, 1.3, x0 - 3.25, 0.95); cab.lineTo(x0 - 3.22, 0.52); cab.closePath(); }
  else { cab.moveTo(x0, 0.52); cab.lineTo(x0, 1.3); cab.lineTo(x0 - 0.18, 1.95); cab.quadraticCurveTo(x0 - 0.28, 2.04, x0 - 0.5, 2.04); cab.lineTo(x0 - 1.25, 2.04); cab.quadraticCurveTo(x0 - 1.4, 2.0, x0 - 1.42, 1.85); cab.lineTo(x0 - 1.42, 0.52); cab.closePath(); }
  k.ext(cab, Wd, paint, 0, 0, 0, { bevel: 0.07, curve: 14 });
  // windows (inset glass both sides, windscreen), door seams and handles, belt line
  const win = (xa, xb, ya, yb) => { for (const s of [-1, 1]) { k.box(xa - xb, yb - ya, 0.02, M.glass, (xa + xb) / 2, (ya + yb) / 2, s * (Wd / 2 + 0.075), { r: 0.01 }); k.box(xa - xb + 0.08, 0.05, 0.03, chrome, (xa + xb) / 2, ya - 0.03, s * (Wd / 2 + 0.08), { r: 0 }); } };
  if (kind === 'sedan') { win(x0 - 0.3, x0 - 1.15, 1.38, 1.85); win(x0 - 1.28, x0 - 2.15, 1.38, 1.84); for (const s of [-1, 1]) { k.box(0.015, 0.85, 0.01, trim, x0 - 1.21, 1.05, s * (Wd / 2 + 0.08), { r: 0, ink: 'none' }); k.box(0.12, 0.03, 0.03, chrome, x0 - 1.0, 1.25, s * (Wd / 2 + 0.09), { r: 0 }); k.box(0.12, 0.03, 0.03, chrome, x0 - 1.42, 1.25, s * (Wd / 2 + 0.09), { r: 0 }); }
    k.cyl(WR, WR, 0.22, tyre, x0 - 3.35, 0.95, 0, { rot: [0, 0, Math.PI / 2], seg: 24 }); k.cyl(WR * 0.8, WR * 0.8, 0.24, paint, x0 - 3.35, 0.95, 0, { rot: [0, 0, Math.PI / 2], seg: 24 }); k.cyl(0.12, 0.12, 0.26, chrome, x0 - 3.36, 0.95, 0, { rot: [0, 0, Math.PI / 2], seg: 14 });
    for (const s of [-1, 1]) k.box(0.06, 0.16, 0.12, M.red, x0 - 3.24, 0.98, s * 0.62, { r: 0.02 }); }
  else { win(x0 - 0.3, x0 - 1.25, 1.38, 1.9); for (const s of [-1, 1]) { k.box(0.12, 0.03, 0.03, chrome, x0 - 1.1, 1.25, s * (Wd / 2 + 0.09), { r: 0 });
    const dp = k.mesh(new T.PlaneGeometry(0.8, 0.32), new T.MeshStandardMaterial({ map: textTex(T, kind === 'tow' ? '24 HR TOWING' : 'FARM SUPPLY', { bg: null, fg: '#f6eedc', font: '900 120px Poppins, Arial Black, sans-serif' }), transparent: true, roughness: 0.6 }), x0 - 0.75, 0.95, s * (Wd / 2 + 0.085), { cast: false, ink: 'none' }); if (s < 0) dp.rotation.y = Math.PI; } }
  { const ws = k.box(0.04, 0.5, Wd - 0.12, M.glass, x0 - 0.1, kind === 'sedan' ? 1.6 : 1.64, 0, { r: 0.01 }); ws.rotation.z = 0.33; }
  // beds
  if (kind !== 'sedan') { const bx0 = x0 - 1.5, bx1 = RX - 1.15, bc = (bx0 + bx1) / 2, bl = bx0 - bx1; k.box(bl, 0.1, 1.9, M.wood, bc, 0.62, 0, { r: 0.02, uv: 1 });
    if (kind === 'truck') { for (const s of [-1, 1]) { for (let i = 0; i <= 4; i++) k.box(0.07, 0.75, 0.07, M.wood, bx1 + 0.05 + i * (bl - 0.1) / 4, 1.05, s * 0.92, { r: 0.01 }); for (const y of [0.85, 1.15, 1.4]) k.box(bl, 0.1, 0.04, M.wood, bc, y, s * 0.93, { r: 0.01, uv: 1 }); }
      for (const y of [0.85, 1.15, 1.4]) k.box(0.04, 0.1, 1.86, M.wood, bx1 + 0.02, y, 0, { r: 0.01 }); for (let i = 0; i < 3; i++) k.cyl(0.26, 0.26, 0.8, M.hay, bc - 0.4 + i * 0.35, 1.05, (i - 1) * 0.5, { seg: 14, rot: [Math.PI / 2, 0, 0] }); }
    else { for (const s of [-1, 1]) k.box(bl, 0.32, 0.06, paint, bc, 0.83, s * 0.93, { r: 0.02 }); const top = [bx1 + 0.1, 3.1, 0];
      for (const s of [-1, 1]) line(T, k, [bx0 - 0.15, 0.68, s * 0.75], top, 0.06, M.iron); line(T, k, [bc, 0.68, 0], top, 0.06, M.iron); k.cyl(0.14, 0.14, 0.12, M.iron, top[0], top[1], 0, { rot: [Math.PI / 2, 0, 0] });
      line(T, k, top, [bx1 - 0.6, 1.4, 0], 0.012, M.dark); k.tube([[bx1 - 0.6, 1.45, 0], [bx1 - 0.65, 1.2, 0], [bx1 - 0.5, 1.12, 0]], 0.04, M.iron); k.cyl(0.22, 0.22, 0.3, M.iron, bc + 0.2, 0.95, 0, { rot: [Math.PI / 2, 0, 0] });
      k.box(0.12, 0.2, 0.3, M.orange, x0 - 0.7, 2.12, 0, { r: 0.04 }); } }
  root.userData.keep = true; if (o.merge !== false) mergeStatic(T, root); return root; }

// ================================================================ 1. FACTORY YARD (Chicago, autumn 1939) ================
// Yard along x in front of the Pullman sawtooth shed (facade at z = -16, big doors). The vehicle mark is the yard centre
// (long axis x, 17 m clear each way). Crowd in an arc on the camera side (+z). Water tower, clock tower, chimneys behind.
export async function factoryYard(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'factoryYard'; const k = makeKit(T, root), r = K.rng(o.seed ?? 5), UPD = [], skipTone = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const plane = (w, d, mat, x, y, z, tile) => k.mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat, x, y, z, { uv: tile, cast: false, ink: 'none', cls: 'silhouette' });
  const FZ = -16;   // shed facade
  // ground: concrete pad, cobbled apron, rail spur, outer cobbled street
  plane(120, 34, M.conc, 0, 0, 1, 6); plane(400, 400, M.cobble, 0, -0.02, 0, 3.2); plane(300, 60, M.grass, 0, -0.01, 60, 6);
  for (const z of [-11.5, -10.06]) { k.box(110, 0.12, 0.08, M.steel, 0, 0.04, z, { r: 0.01 }); }
  for (let x = -54; x < 55; x += 0.7) k.box(0.22, 0.03, 2.3, M.post, x, 0.005, -10.78, { r: 0.005, cast: false });
  for (let x = -52; x < 52; x += 8) k.box(0.12, 0.006, 26, cache(T, 'joint', () => new T.MeshStandardMaterial({ color: '#7a7268', roughness: 1 })), x, 0.003, 1, { r: 0, cast: false, ink: 'none' });
  // ---- main shed: brick facade with a sawtooth top (teeth 6 m, ridges run along z), big doors, steel windows
  const bayW = 8, nb = 11, x0 = -bayW * nb / 2, H0 = 10.5, Hs = 3.2;
  { const s = new T.Shape(); s.moveTo(x0, 0); s.lineTo(-x0, 0); s.lineTo(-x0, H0);
    for (let i = nb - 1; i >= 0; i--) { const xa = x0 + i * bayW; s.lineTo(xa + bayW * 0.25, H0 + Hs); s.lineTo(xa + bayW * 0.25, H0); s.lineTo(xa, H0); }   // sloped run then vertical glazing face
    s.closePath();
    const doors = [-1, 0, 1].map(i => i * bayW * 3), holes = [];
    for (let i = 0; i < nb; i++) { const cx = x0 + (i + 0.5) * bayW; if (doors.some(d => Math.abs(d - cx) < 1)) { const h = new T.Path(); h.moveTo(cx - 3.2, 0.01); h.lineTo(cx + 3.2, 0.01); h.lineTo(cx + 3.2, 7.4); h.lineTo(cx - 3.2, 7.4); h.closePath(); holes.push(h); }
      else for (const [y0, y1] of [[1.5, 5.6], [6.6, 9.4]]) { const h = new T.Path(); h.moveTo(cx - 2.6, y0); h.lineTo(cx + 2.6, y0); h.lineTo(cx + 2.6, y1); h.lineTo(cx - 2.6, y1); h.closePath(); holes.push(h); } }
    s.holes = holes; k.ext(s, 0.6, M.brick, 0, 0, FZ, { bevel: 0.03, uv: 1.8, cls: 'silhouette' });
    // piers, sills, lintels, cornice band, sign
    for (let i = 0; i <= nb; i++) k.box(0.7, H0 + 0.2, 0.3, M.brickDark, x0 + i * bayW, (H0 + 0.2) / 2, FZ + 0.42, { r: 0.03, uv: 1.8 });
    k.box(-2 * x0 + 0.8, 0.35, 0.45, M.concB, 0, H0 - 0.15, FZ + 0.4, { r: 0.04 }); for (const [a, b] of [[x0 - 0.4, -27.2], [-20.8, -3.2], [3.2, 20.8], [27.2, -x0 + 0.4]]) k.box(b - a, 0.6, 0.4, M.brickDark, (a + b) / 2, 0.3, FZ + 0.38, { r: 0.03, uv: 1.8 });
    for (let i = 0; i < nb; i++) { const cx = x0 + (i + 0.5) * bayW; if (doors.some(d => Math.abs(d - cx) < 1)) continue;
      for (const [y0, y1] of [[1.5, 5.6], [6.6, 9.4]]) { k.box(5.2, y1 - y0, 0.06, M.winS, cx, (y0 + y1) / 2, FZ - 0.05, { r: 0, uv: [5.2 / 2, (y1 - y0) / 1], cast: false });
        k.box(5.6, 0.18, 0.4, M.concB, cx, y0 - 0.09, FZ + 0.4, { r: 0.03 }); k.box(5.6, 0.3, 0.36, M.concB, cx, y1 + 0.15, FZ + 0.36, { r: 0.03 }); } }
    // doors: the centre one open (dark interior, work lamps), the side ones closed (green sliding steel doors with lights)
    for (const dx of doors) { k.box(7.0, 0.5, 0.5, M.concB, dx, 7.65, FZ + 0.4, { r: 0.04 });
      if (dx === 0) { const g = k.group(0, 0, FZ - 6); k.box(6.6, 7.6, 0.2, M.brickDark, 0, 3.8, -6, { p: g, uv: 1.8 }); for (const y of [2.5, 5.2]) k.box(5.0, 1.6, 0.06, M.winL, 0, y, -5.88, { p: g, r: 0, uv: [2.5, 1.6] });
        for (const s of [-1, 1]) k.box(0.2, 7.6, 12, M.brickDark, s * 3.3, 3.8, 0, { p: g, uv: 1.8 }); k.box(6.4, 0.05, 12, M.conc, 0, 0.02, 0, { p: g, r: 0, uv: 4 }); k.box(6.6, 0.2, 12, M.dark, 0, 7.5, 0, { p: g });
        for (const z of [-4, -1, 2]) { k.cyl(0.35, 0.1, 0.25, M.ironG, 0, 6.6, z, { p: g }); k.sph(0.16, M.glassWarm, 0, 6.42, z, { p: g }); line(T, k, [0, 7.4, z], [0, 6.7, z], 0.015, M.dark, g); }
        k.box(5, 1.2, 1.2, M.ironG, -1.2, 0.6, -3.5, { p: g, r: 0.05 }); k.box(1.4, 2.2, 1.0, M.rust, 2.0, 1.1, -4.2, { p: g, r: 0.05 }); line(T, k, [-3.2, 6.8, -5], [3.2, 6.8, -5], 0.09, M.yellow, g);
        for (const s of [-1, 1]) { k.box(3.4, 7.2, 0.18, M.greenP, s * 5.0, 3.65, FZ + 0.85, { r: 0.04, uv: [3.4, 7.2] }); k.box(10, 0.18, 0.2, M.iron, 0, 7.55, FZ + 0.75, { r: 0.02 }); } }
      else { for (const s of [-1, 1]) { k.box(3.25, 7.2, 0.18, M.greenP, dx + s * 1.62, 3.65, FZ + 0.1, { r: 0.04, uv: [3.4, 7.2] }); k.box(2.4, 1.4, 0.06, M.winS, dx + s * 1.62, 5.6, FZ + 0.2, { r: 0, uv: [2.4, 2] });
        for (const y of [1.2, 3.0]) { k.box(3.0, 0.08, 0.06, M.ironG, dx + s * 1.62, y, FZ + 0.22, { r: 0 }); } line(T, k, [dx + s * 3.1, 0.3, FZ + 0.22], [dx + s * 0.2, 4.5, FZ + 0.22], 0.04, M.ironG); } } }
    // painted sign board across the centre bays
    { const tx = textTex(T, o.sign || 'PULLMAN WORKS', { w: 2048, h: 256, bg: '#f2ece0', fg: '#2a3a6a', border: '#2a3a6a' }); k.box(26, 2.2, 0.2, M.whiteP, 0, H0 + 1.4, FZ + 0.62, { r: 0.05 });
      k.mesh(new T.PlaneGeometry(25.4, 1.9), new T.MeshStandardMaterial({ map: tx, roughness: 0.7 }), 0, H0 + 1.4, FZ + 0.73, { cast: false, ink: 'none' }); for (const s of [-1, 1]) k.box(0.12, 2.5, 0.12, M.iron, s * 10, H0 + 0.6, FZ + 0.5, { r: 0 }); }
    // sawtooth roof behind the facade (each tooth: tar slope + steel glazing face), 40 m deep
    const D = 40; for (let i = 0; i < nb; i++) { const xa = x0 + i * bayW, sl = Math.hypot(bayW * 0.75, Hs);   // slope from xa+0.25W (top) to xa+W (bottom)
      const rf = k.box(sl, 0.2, D, M.tar, xa + bayW * 0.25 + bayW * 0.375, H0 + Hs / 2, FZ - D / 2, { r: 0.02, uv: 3, cls: 'silhouette' }); rf.rotation.z = -Math.atan2(Hs, bayW * 0.75);
      k.box(0.08, Hs - 0.2, D - 0.6, M.winSaw, xa + bayW * 0.25 - 0.06, H0 + Hs / 2, FZ - D / 2, { r: 0, uv: [2.4, Hs], cast: false });
      const rf2 = k.box(bayW * 0.25 + 0.05, 0.2, D, M.tar, xa + bayW * 0.125, H0 + 0.05, FZ - D / 2, { r: 0.02, uv: 3 }); void rf2;
      if (i % 3 === 1) for (const z of [-8, -22]) { k.cyl(0.35, 0.35, 1.4, M.steel, xa + bayW * 0.6, H0 + 1.6, FZ + z, { seg: 12 }); k.cyl(0.6, 0.35, 0.4, M.steel, xa + bayW * 0.6, H0 + 2.4, FZ + z, { seg: 12 }); } }
    k.box(-2 * x0, H0, 0.4, M.brick, 0, H0 / 2, FZ - D, { r: 0, uv: 1.8 }); for (const s of [-1, 1]) k.box(0.4, H0, D, M.brick, s * -x0, H0 / 2, FZ - D / 2, { r: 0, uv: 1.8, cls: 'silhouette' }); }
  // ---- left shed (gable end facing the yard, monitor roof) and a right-hand office block with the clock tower
  { const g = k.group(-58, 0, 6, Math.PI / 2); const W = 22, Hh = 9; const s = new T.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, Hh); s.lineTo(4, Hh + 3); s.lineTo(4, Hh + 5); s.lineTo(-4, Hh + 5); s.lineTo(-4, Hh + 3); s.lineTo(-W / 2, Hh); s.closePath();
    const dh = new T.Path(); dh.moveTo(-3, 0.01); dh.lineTo(3, 0.01); dh.lineTo(3, 6.5); dh.lineTo(-3, 6.5); dh.closePath(); s.holes = [dh]; k.ext(s, 0.5, M.brick, 0, 0, 0, { p: g, uv: 1.8, bevel: 0.03 });
    k.box(6.2, 6.5, 0.1, cache(T, 'inside', () => new T.MeshStandardMaterial({ color: '#4a3a3a', roughness: 1 })), 0, 3.25, -1.5, { p: g }); k.box(6.8, 0.5, 0.4, M.concB, 0, 6.75, 0.3, { p: g, r: 0.03 });
    for (const sx of [-7, 7]) { k.box(3.2, 4.2, 0.06, M.winS, sx, 4.4, 0.05, { p: g, r: 0, uv: [3.2, 4.2 / 1.5] }); k.box(3.6, 0.2, 0.35, M.concB, sx, 2.2, 0.3, { p: g, r: 0.02 }); }
    k.box(8, 2, 0.06, M.winSaw, 0, Hh + 4, 0.05, { p: g, r: 0, uv: [2.4, 2] });
    { const pr = new T.Shape(); pr.moveTo(-W / 2 - 0.3, Hh); pr.lineTo(-4, Hh + 3.1); pr.lineTo(-4, Hh + 3.3); pr.lineTo(-W / 2 - 0.3, Hh + 0.2); pr.closePath(); for (const sx of [1, -1]) { const m = k.ext(pr, 30, M.tar, 0, 0, -15, { p: g, bevel: 0.02 }); m.scale.x = sx; } }
    // a Pullman car body peeking out of the door
    const cg = k.group(0, 0, 2.5, Math.PI / 2, g); k.box(14, 3.2, 3.0, cache(T, 'pullman', () => new T.MeshStandardMaterial({ color: '#2f5a44', roughness: 0.5 })), -4, 2.4, 0, { p: cg, r: 0.12 });
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.box(0.8, 0.9, 0.04, M.glass, 1.6 - i * 1.4, 2.7, s * 1.52, { p: cg, r: 0.01 }); k.box(14, 0.5, 3.1, cache(T, 'pullmanR', () => new T.MeshStandardMaterial({ color: '#3a3a40', roughness: 0.6 })), -4, 4.15, 0, { p: cg, r: 0.2 });
    for (const x of [1.5, -1.0]) for (const s of [-1, 1]) k.cyl(0.45, 0.45, 0.15, M.iron, x, 0.45, s * 0.75, { p: cg, rot: [Math.PI / 2, 0, 0] }); k.box(4.5, 0.6, 2.4, M.iron, 0.2, 0.75, 0, { p: cg, r: 0.04 }); }
  { const g = k.group(46, 0, -4, -Math.PI / 2); const W = 26, Hh = 12; k.box(W, Hh, 12, M.brick, 0, Hh / 2, -6, { p: g, r: 0.05, uv: 1.8, cls: 'silhouette' }); k.box(W + 0.6, 0.6, 12.6, M.concB, 0, Hh + 0.3, -6, { p: g, r: 0.05 });
    for (let i = 0; i < 7; i++) for (const y of [2.5, 6.2, 9.6]) { const wx = -W / 2 + 2 + i * (W - 4) / 6; k.box(1.6, 2.4, 0.06, M.winS, wx, y, 0.03, { p: g, r: 0, uv: [1.6, 2.4 / 1.5] }); k.box(1.9, 0.18, 0.3, M.concB, wx, y - 1.3, 0.12, { p: g, r: 0.02 }); k.box(1.9, 0.3, 0.2, M.concB, wx, y + 1.35, 0.08, { p: g, r: 0.02 }); }
    // clock tower
    const tg = k.group(-6, 0, -6, 0, g); k.box(6, 28, 6, M.brick, 0, 14, 0, { p: tg, r: 0.05, uv: 1.8, cls: 'silhouette' }); k.box(6.8, 0.6, 6.8, M.concB, 0, 22.5, 0, { p: tg, r: 0.05 }); k.box(6.8, 0.6, 6.8, M.concB, 0, 28.2, 0, { p: tg, r: 0.05 });
    const ct = cache(T, 'clock', () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f6f0e0'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.lineWidth = 10; x.strokeStyle = '#2a2226'; x.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = i % 3 ? 5 : 10; x.beginPath(); x.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); x.lineTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); x.stroke(); }
      x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 30); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 128 - 85); x.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, fg = k.group(Math.sin(a) * 3.05, 25.3, Math.cos(a) * 3.05, a, tg); k.mesh(new T.CircleGeometry(1.7, 40), new T.MeshStandardMaterial({ map: ct, roughness: 0.5, emissive: '#fff4d8', emissiveIntensity: 0.15 }), 0, 0, 0.02, { p: fg, cast: false, ink: 'none' });
      k.mesh(new T.TorusGeometry(1.75, 0.12, 8, 40), M.concB, 0, 0, 0.02, { p: fg, ink: 'none' }); for (const y of [8, 13, 18]) k.box(1.2, 2.4, 0.06, M.winS, 0, y - 25.3, 0, { p: fg, r: 0, uv: [1.2, 1.6] }); }
    const pyr = k.mesh(new T.ConeGeometry(4.6, 6, 4, 1), cache(T, 'copper', () => new T.MeshStandardMaterial({ color: '#5aa08a', roughness: 0.6 })), 0, 31.5, 0, { p: tg }); pyr.rotation.y = Math.PI / 4; k.cyl(0.06, 0.06, 3, M.iron, 0, 35.5, 0, { p: tg });
    const fl = wavingFlag(T, usFlagTex(T), 2.4, 1.3, UPD); fl.position.set(0.05, 36.3, 0); tg.add(fl); }
  // ---- water tower (steel legs, riveted tank) and chimneys with smoke, a distant gasholder and roofs for depth
  { const g = k.group(o.towerX ?? 22, 0, -38); const Ht = 24; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; line(T, k, [Math.cos(a) * 4.2, 0, Math.sin(a) * 4.2], [Math.cos(a) * 3.2, Ht, Math.sin(a) * 3.2], 0.2, M.iron, g); }
    for (const y of [6, 12, 18]) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, b = a + TAU / 4, R = 4.2 - y / Ht; line(T, k, [Math.cos(a) * R, y, Math.sin(a) * R], [Math.cos(b) * R, y, Math.sin(b) * R], 0.08, M.iron, g); line(T, k, [Math.cos(a) * R, y, Math.sin(a) * R], [Math.cos(b) * (R + 0.25), y - 6, Math.sin(b) * (R + 0.25)], 0.04, M.iron, g); }
    k.cyl(4.4, 4.4, 7, cache(T, 'tank', () => new T.MeshStandardMaterial({ ...paintedTex(T, '#c86a42', 9, true), normalScale: NS(), roughness: 0.6 })), 0, Ht + 3.6, 0, { p: g, seg: 32, uv: [3, 3] });
    k.mesh(new T.ConeGeometry(4.7, 2.6, 32), cache(T, 'tank', () => null) || M.rust, 0, Ht + 8.4, 0, { p: g }); k.lathe([[0, 0], [4.4, 0.9], [4.4, 1.0], [0, 1.0]], cache(T, 'tank', () => null), 0, Ht - 0.9, 0, { p: g, seg: 32, rot: [Math.PI, 0, 0] });
    k.mesh(new T.TorusGeometry(4.55, 0.08, 6, 48), M.iron, 0, Ht + 0.4, 0, { p: g, rot: [Math.PI / 2, 0, 0], ink: 'none' }); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.box(0.05, 1.0, 0.05, M.iron, Math.cos(a) * 4.6, Ht + 0.9, Math.sin(a) * 4.6, { p: g, r: 0 }); }
    k.mesh(new T.TorusGeometry(4.6, 0.04, 6, 48), M.iron, 0, Ht + 1.4, 0, { p: g, rot: [Math.PI / 2, 0, 0], ink: 'none' }); line(T, k, [0, 0, 0], [0, Ht, 0], 0.35, M.iron, g);
    const lt = k.mesh(new T.CylinderGeometry(4.43, 4.43, 2.4, 40, 1, true, -0.9, 1.8), new T.MeshStandardMaterial({ map: textTex(T, 'PULLMAN', { bg: null, fg: '#f6eedc', w: 1024, h: 256 }), transparent: true, roughness: 0.6 }), 0, Ht + 3.8, 0, { p: g, cast: false, ink: 'none' }); lt.rotation.y = Math.PI / 2 - 0.25; }
  const chim = (x, z, h, rad) => { const g = k.group(x, 0, z); k.cyl(rad * 0.7, rad, h, M.brick, 0, h / 2, 0, { p: g, seg: 20, uv: 1.8, cls: 'silhouette' }); k.cyl(rad * 0.85, rad * 0.85, 1.2, M.brickDark, 0, h - 0.6, 0, { p: g, seg: 20, uv: 1.8 });
    for (const y of [h * 0.3, h * 0.6]) k.cyl(rad * (1 - y / h * 0.3) + 0.06, rad * (1 - y / h * 0.3) + 0.06, 0.3, M.iron, 0, y, 0, { p: g, seg: 20 }); k.cyl(rad * 0.62, rad * 0.62, 0.2, M.coal, 0, h + 0.02, 0, { p: g, seg: 20 });
    skipTone.push(smokeStack(T, root, x, h, z, { upd: UPD, seed: Math.round(x), size: rad * 1.3, rise: 18, P: 8 + r() * 3 })); };
  chim(-18, -46, 30, 1.6); chim(-6, -64, 36, 1.9); chim(-40, -54, 24, 1.3);
  { const g = k.group(-70, 0, -110); k.cyl(16, 16, 22, M.steel, 0, 11, 0, { p: g, seg: 32 }); k.lathe([[0, 0], [16, 0], [12, 3], [0, 4]], M.steel, 0, 22, 0, { p: g, seg: 32 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.box(0.4, 24, 0.4, M.iron, Math.cos(a) * 16.4, 12, Math.sin(a) * 16.4, { p: g, r: 0 }); } }
  for (let i = 0; i < 9; i++) { const bx = -110 + i * 28 + (r() - 0.5) * 8, bz = -90 - r() * 50, w = 20 + r() * 10, h = 8 + r() * 12; k.box(w, h, 16, i % 2 ? M.brick : M.brickDark, bx, h / 2, bz, { r: 0.05, uv: 1.8, cls: 'silhouette' });
    for (let j = 0; j < 3; j++) k.box(w * 0.2, 1.4, 0.06, M.winS, bx - w * 0.3 + j * w * 0.3, h * 0.6, bz + 8.04, { r: 0, uv: [2, 1.5] }); }
  // ---- fence with gate posts along the front street, autumn trees, lamps
  for (let x = -54; x <= 54; x += 2.4) { if (Math.abs(x) < 9) continue; k.box(0.1, 2.0, 0.1, M.ironG, x, 1.0, 19.5, { r: 0.01 }); k.sph(0.08, M.ironG, x, 2.05, 19.5); for (let i = 1; i < 8; i++) k.box(0.035, 1.8, 0.035, M.ironG, x + i * 0.3, 0.9, 19.5, { r: 0 }); for (const y of [0.3, 1.7]) k.box(2.4, 0.06, 0.05, M.ironG, x + 1.2, y, 19.5, { r: 0 }); }
  for (const s of [-1, 1]) { k.box(1.0, 3.2, 1.0, M.brickDark, s * 9.5, 1.6, 19.5, { r: 0.03, uv: 1.8 }); k.box(1.3, 0.3, 1.3, M.concB, s * 9.5, 3.35, 19.5, { r: 0.03 }); k.sph(0.35, M.concB, s * 9.5, 3.8, 19.5); }
  const lamps = []; for (const [x, z] of [[-20, 12], [-7, 13], [7, 13], [20, 12]]) { const l = streetLamp30(T); l.position.set(x, 0, z); root.add(l); lamps.push(V(x, 0, z)); }
  const trees = [[-30, 24, -66], [-22, 27, -80], [-14, 25, -50], [14, 25, -88], [24, 26, -60], [33, 23, -72], [-44, 20, -58], [44, 18, -45], [-36, 30, -90], [40, 30, -70], [-62, 22, -66], [-52, -14, -50], [52, -22, -80]];
  await Promise.all(trees.map(async ([x, z, h], i) => { const t = await autumnTree(T, { height: 8 + (i % 3) * 1.6, hue: h, seed: i }); t.position.set(x, 0, z); t.rotation.y = i * 1.7; root.add(t); }));
  // ---- press stand (bunting skirt, fans, microphones), newsreel camera, flagpole, bunting across the yard
  const PS = V(14, 0, 7); { const g = k.group(PS.x, 0, PS.z, -0.7); k.box(4.2, 1.1, 2.6, M.wood, 0, 0.55, 0, { p: g, r: 0.03, uv: 1 }); k.box(4.4, 0.08, 2.8, M.wood, 0, 1.12, 0, { p: g, r: 0.02, uv: 1 });
    for (let i = 0; i < 4; i++) k.box(0.6, 0.18, 0.3, M.wood, -2.4, 0.18 + i * 0.25, 0.75 - i * 0.28 + 0.6, { p: g, r: 0.02 }); for (const x of [-2.1, 2.1]) k.box(0.08, 1.0, 0.08, M.wood, x, 1.6, -1.3, { p: g, r: 0.01 }); k.box(4.3, 0.08, 0.08, M.wood, 0, 2.05, -1.3, { p: g, r: 0.01 });
    // red-white-blue skirt and three fans
    for (let i = 0; i < 3; i++) k.box(4.25, 0.33, 0.04, [M.red, M.white, M.blue][i], 0, 0.95 - i * 0.33, 1.32, { p: g, r: 0.01 });
    for (const fx of [-1.4, 0, 1.4]) { const fg = k.group(fx, 1.0, 1.36, 0, g); for (let i = 0; i < 3; i++) { const R = 0.62 - i * 0.18; k.mesh(new T.CircleGeometry(R, 24, 0, Math.PI), [M.blue, M.white, M.red][i], 0, 0, 0.01 + i * 0.01, { p: fg, rot: [0, 0, Math.PI], cast: false, ink: 'none' }); }
      for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) / 7 * Math.PI; k.box(0.02, 0.5, 0.01, M.white, Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.04, { p: fg, r: 0, rot: [0, 0, a + Math.PI / 2] }); } }
    // lectern with microphones
    k.box(0.7, 1.1, 0.5, M.wood, 0.2, 1.7, 0.7, { p: g, r: 0.03 }); k.box(0.8, 0.06, 0.6, M.wood, 0.2, 2.28, 0.68, { p: g, r: 0.01 });
    for (const [mx, mz] of [[0, 0.95], [0.3, 0.98], [0.55, 0.9]]) { k.cyl(0.015, 0.015, 0.4, M.chrome, mx, 2.45, mz, { p: g, seg: 6 }); k.box(0.12, 0.18, 0.06, M.chrome, mx, 2.7, mz, { p: g, r: 0.03 }); }
    const sg = k.mesh(new T.PlaneGeometry(2.0, 0.45), new T.MeshStandardMaterial({ map: textTex(T, 'PRESS', { bg: '#f2ece0', fg: '#c8202c', border: '#2a3a6a', w: 512, h: 128, font: '900 90px Poppins, Arial Black, sans-serif' }), roughness: 0.7 }), 0, 2.05, -1.25, { p: g, cast: false, ink: 'none' }); sg.rotation.y = Math.PI; }
  { const g = k.group(PS.x - 3.8, 0, PS.z + 2.2, -0.9); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; line(T, k, [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], [0, 1.4, 0], 0.025, M.wood, g); }
    k.box(0.55, 0.45, 0.32, M.black, 0, 1.62, 0, { p: g, r: 0.04 }); for (const dx of [-0.16, 0.2]) k.cyl(0.24, 0.24, 0.08, M.black, dx, 2.05, 0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 24 }); k.cyl(0.07, 0.09, 0.25, M.black, 0.38, 1.6, 0, { p: g, rot: [0, 0, Math.PI / 2] }); k.box(0.2, 0.04, 0.04, M.chrome, -0.36, 1.55, 0.12, { p: g, r: 0 }); }
  { const fx = -14, fz = 10; k.cyl(0.07, 0.1, 12, M.white, fx, 6, fz, { seg: 10 }); k.sph(0.16, M.yellow, fx, 12.1, fz); k.box(1.2, 0.5, 1.2, M.concB, fx, 0.25, fz, { r: 0.04 }); const fl = wavingFlag(T, usFlagTex(T), 2.6, 1.4, UPD); fl.position.set(fx, 11.2, fz); root.add(fl); }
  for (const [a, b] of [[[-20, 4.0, 12], [-7, 4.0, 13]], [[-7, 4.0, 13], [7, 4.0, 13]], [[7, 4.0, 13], [20, 4.0, 12]], [[-14, 10, 10], [-7, 4.0, 13]], [[20, 4.0, 12], [PS.x + 1.5, 2.1, PS.z - 0.5]],
    [[-24, H0 - 0.5, FZ + 0.7], [-8, H0 - 0.5, FZ + 0.7]], [[-8, H0 - 0.5, FZ + 0.7], [8, H0 - 0.5, FZ + 0.7]], [[8, H0 - 0.5, FZ + 0.7], [24, H0 - 0.5, FZ + 0.7]]]) bunting(T, root, a, b, { sag: 0.9, upd: UPD });
  // ---- parked 1930s cars and a truck, clutter (drums, crates, cart, pallets)
  for (const [kind, col, x, z, ry] of [['sedan', '#2c2e3a', -26, 10.5, 0.15], ['sedan', '#7a2a34', -27.5, 4.8, -0.05], ['truck', '#2f5a44', -34, -4, 1.2], ['sedan', '#d8cfae', 30, 9, Math.PI - 0.2]]) { const c = oldCar(T, { kind, color: col }); c.position.set(x, 0, z); c.rotation.y = ry; root.add(c); }
  const drum = (x, z, c, tip = 0) => { const m = k.cyl(0.3, 0.3, 0.9, cache(T, 'drum' + c, () => new T.MeshStandardMaterial({ color: c, roughness: 0.5 })), x, tip ? 0.3 : 0.45, z, { seg: 18, rot: tip ? [Math.PI / 2, tip, 0] : [0, 0, 0] }); for (const dy of [-0.15, 0.15]) if (!tip) k.cyl(0.31, 0.31, 0.04, M.dark, x, 0.45 + dy, z, { seg: 18 }); return m; };
  for (const [x, z, c, tp] of [[-17, -6, '#c8402a', 0], [-16.3, -6.4, '#c8402a', 0], [-16.6, -5.6, '#2f5aa0', 0], [-18, -5.2, '#c8402a', 1.2], [25, -7, '#2f5aa0', 0], [25.7, -6.6, '#e8b03a', 0]]) drum(x, z, c, tp);
  for (const [x, z, s] of [[18, -8, 1], [19.2, -8.2, 0.9], [18.6, -8.1, 0.8], [-22, -8, 1.1]]) { const kk = k.box(s, s * 0.8, s, M.wood, x, s * 0.4 + (s < 0.85 ? 0.88 : 0), z, { r: 0.03, uv: 1 }); void kk; }
  { const g = k.group(-11, 0, -7, 0.4); k.box(1.6, 0.08, 0.9, M.wood, 0, 0.5, 0, { p: g, r: 0.02 }); for (const s of [-1, 1]) k.cyl(0.28, 0.28, 0.06, M.iron, -0.2, 0.28, s * 0.5, { p: g, rot: [Math.PI / 2, 0, 0], seg: 16 }); line(T, k, [0.8, 0.5, 0.3], [1.6, 1.0, 0.3], 0.025, M.wood, g); line(T, k, [0.8, 0.5, -0.3], [1.6, 1.0, -0.3], 0.025, M.wood, g); }
  if (o.merge !== false) mergeStatic(T, root);
  // ---- marks and cams
  const crowd = [], crowdFace = [];
  for (let i = 0; i < 10; i++) { const a = -0.55 + i / 9 * 1.1, R = 9.5 + (i % 2) * 1.3, x = -2 + Math.sin(a) * R * 1.25, z = 1 + Math.cos(a) * R * 0.7 + 1.4; crowd.push(V(x, 0, z)); crowdFace.push(Math.atan2(0 - x, -0.6 * (z - 1))); }
  root.userData = { kind: 'factoryYard', update: (t) => UPD.forEach(f => f(t)), skipTone,
    marks: { vehicle: V(0, 0, 0), crowd, crowdFace, press: V(PS.x + 0.1, 1.16, PS.z + 0.25), pressCam: V(PS.x - 4.5, 0, PS.z + 2.8), door: V(0, 0, FZ - 2), lamps, flag: V(-14, 0, 10) },
    cams: { wide: { p: V(12, 15, 46), l: V(0, 7, -12) }, crowd: { p: V(-3, 1.7, 17.5), l: V(0, 2.2, 0) }, press: { p: V(PS.x - 4.5, 2.4, PS.z + 6.5), l: V(PS.x, 2.4, PS.z) },
      vehicle: { p: V(13, 2.2, 15), l: V(1, 2.6, 0) }, tower: { p: V(14, 1.6, 14), l: V(22, 20, -38) }, door: { p: V(-0.5, 2.0, -5.2), l: V(0, 3.0, FZ - 6) } } };
  return root;
}

// ================================================================ 2. COUNTRY BRIDGE (Lincoln Highway, Ohio, 1939) ======
// Road along x at y = 0.3 on a low embankment; a creek runs along z (centre x ~ 0) in a 2.6 m deep channel; a two-span
// concrete bridge with open balustrades. The crash sits on the downstream (+z, camera) side: tail on the -x bank, nose
// in the creek. Fields, fences, a red barn and silo, telephone poles, corn shocks, autumn trees.
export async function countryBridge(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'countryBridge'; const k = makeKit(T, root), r = K.rng(o.seed ?? 9), UPD = [], skipTone = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const ROADY = 0.3, DEPTH = 2.6, WATER = -1.95, BRX = 10, RW = 7;
  const cx = (z) => 1.3 * Math.sin(z * 0.045) + 0.6 * Math.sin(z * 0.11 + 1);
  const chan = (x, z) => 1 - ss(3.0, 9.0, Math.abs(x - cx(z)));
  const heightAt = (x, z) => { const c = chan(x, z), road = 0.28 * (1 - ss(4.6, 7.5, Math.abs(z))), far = Math.hypot(x, z), hills = ss(110, 220, far) * (6 * Math.sin(x * 0.02 + 1) * Math.sin(z * 0.025) + 6);
    return (road + hills) * (1 - c) - DEPTH * c; };
  // terrain: fine near mesh + coarse far mesh (inner part dropped under the near one); vertex colours: mud in the channel
  const terr = (size, seg, drop) => { const g = new T.PlaneGeometry(size, size, seg, seg).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), mud = new T.Color('#9a7454'), gr = new T.Color('#ffffff');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = heightAt(x, z); if (drop && Math.abs(x) < 59.9 && Math.abs(z) < 59.9) y -= 6; p.setY(i, y); const c = chan(x, z), m = ss(0.15, 0.6, c); const cc = gr.clone().lerp(mud, m); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const mat = cache(T, 'terrM', () => new T.MeshStandardMaterial({ map: M.grass.map, normalMap: M.grass.normalMap, normalScale: NS(), vertexColors: true, roughness: 1 }));
    return k.mesh(g, mat, 0, 0, 0, { uv: 4, cast: false, ink: 'none', cls: 'silhouette', keep: true }); };
  terr(120, 240, false); terr(700, 140, true);
  // creek water (flowing streaks along -z, ripples and foam round the crash nose)
  const NOSE = (() => { const z = 9.5, xn = cx(z) + 1.2; return V(xn, WATER, z); })();
  const water = (() => { const g = new T.PlaneGeometry(14, 360, 14, 240).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + cx(p.getZ(i)));
    const U = { uT: { value: 0 }, uC: { value: new T.Vector2(NOSE.x, NOSE.z) }, uDeep: { value: new T.Color('#2a7aa8') }, uFoam: { value: new T.Color('#f2fbff') } };
    const m = new T.MeshStandardMaterial({ color: '#4aa6c8', roughness: 0.18, metalness: 0, envMapIntensity: 1.0, normalMap: K.paint(T, 256, 256, (x, hx, w, h) => { const rr = K.rng(5); for (let i = 0; i < 300; i++) { const cx0 = rr() * w, cy0 = rr() * h, rad = 4 + rr() * 16, gg = hx.createRadialGradient(cx0, cy0, 0, cx0, cy0, rad); gg.addColorStop(0, 'rgba(255,255,255,.35)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = gg; hx.beginPath(); hx.ellipse(cx0, cy0, rad, rad * 2.2, 0, 0, TAU); hx.fill(); } }, { strength: 3 }).normalMap, normalScale: new T.Vector2(0.6, 0.6) });
    m.normalMap.repeat.set(3, 60);
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
      s.vertexShader = 'uniform float uT;\nvarying vec3 vWP2;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 w0 = modelMatrix * vec4(transformed, 1.0); transformed.y += sin(w0.z * 0.7 + uT * 2.2) * 0.02; vWP2 = w0.xyz;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_NORMALMAP\n vNormalMapUv += vec2(0.0, uT * 0.05);\n#endif');
      s.fragmentShader = 'uniform float uT; uniform vec2 uC; uniform vec3 uDeep; uniform vec3 uFoam;\nvarying vec3 vWP2;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float cxz = 1.3 * sin(vWP2.z * 0.045) + 0.6 * sin(vWP2.z * 0.11 + 1.0); float dc = abs(vWP2.x - cxz);
        diffuseColor.rgb = mix(uDeep, diffuseColor.rgb, smoothstep(0.0, 4.2, dc));
        // flow streaks drifting downstream (+z)
        vec2 q = vec2(vWP2.x * 1.3 + sin(vWP2.z * 0.35 + uT * 0.3) * 0.8, vWP2.z * 0.22 - uT * 0.55);
        float st = sin(q.x * 3.1 + sin(q.y * 2.0) * 1.5) * sin(q.y * 1.7 + q.x * 0.4);
        float streak = smoothstep(0.82, 0.97, st);
        diffuseColor.rgb = mix(diffuseColor.rgb, uFoam, streak * 0.55);
        // bank foam lines
        diffuseColor.rgb = mix(diffuseColor.rgb, uFoam, smoothstep(4.3, 5.1, dc) * (0.55 + 0.45 * sin(vWP2.z * 2.0 - uT * 3.0)));
        // ripples and foam round the crash nose
        float d = length(vWP2.xz - uC); float ring = sin(d * 4.2 - uT * 4.0); float ri = smoothstep(0.75, 0.98, ring) * exp(-d * 0.22) * step(1.2, d);
        float wake = smoothstep(0.6, 0.95, sin(vWP2.x * 6.0 + uT * 3.0) * sin(vWP2.z * 5.0 - uT * 4.0)) * exp(-d * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, uFoam, clamp(ri * 0.9 + (1.0 - smoothstep(1.2, 3.4, d)) * 0.6 + wake * 0.5, 0.0, 1.0));`); };
    m.customProgramCacheKey = () => 'creek1'; const me = new T.Mesh(g, m); me.position.y = WATER; me.receiveShadow = true; me.userData.inkClass = 'occluder'; me.userData.keep = true; root.add(me); UPD.push((t) => { U.uT.value = t; }); skipTone.push(me); return me; })();
  // creek stones and reeds
  for (let i = 0; i < 70; i++) { const z = -60 + r() * 120, s = r() < 0.5 ? -1 : 1, d = 4.4 + r() * 2.4, x = cx(z) + s * d; if (Math.abs(z) < 5 && Math.abs(x) < 9) continue; const y = heightAt(x, z), sz = 0.2 + r() * 0.45;
    k.mesh(new T.DodecahedronGeometry(sz, 0), cache(T, 'stone' + (i % 3), () => new T.MeshStandardMaterial({ color: ['#a8a196', '#8f8a86', '#bab2a2'][i % 3], roughness: 0.9 })), x, Math.max(y, WATER - 0.1) + sz * 0.3, z, { rot: [r(), r(), r()], s: [1.3, 0.7, 1] }); }
  for (let i = 0; i < 46; i++) { const z = -50 + r() * 100, s = r() < 0.5 ? -1 : 1, x = cx(z) + s * (5.0 + r() * 1.2); if (Math.abs(z) < 6) continue; const y = heightAt(x, z);
    for (let j = 0; j < 5; j++) { const hh = 0.6 + r() * 0.7; const m = k.cyl(0.015, 0.03, hh, cache(T, 'reed', () => new T.MeshStandardMaterial({ color: '#b8a04a', roughness: 1 })), x + (r() - 0.5) * 0.5, y + hh / 2, z + (r() - 0.5) * 0.5, { seg: 4, ink: 'none' }); m.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3);
      if (j < 2) k.cyl(0.035, 0.035, 0.18, cache(T, 'cattail', () => new T.MeshStandardMaterial({ color: '#6a4030', roughness: 1 })), m.position.x, y + hh, m.position.z, { seg: 6 }); } }
  // road: concrete slabs with tar joints (two pieces either side of the bridge) and its shoulders
  const roadMat = cache(T, 'road39', () => { const t = K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(4), base = '#d6d0c2'; x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, rr, 70, [sh(base, 0.88), sh(base, 1.06)], 0.06, 0.14, 20, 120);
    x.fillStyle = '#3a3634'; x.fillRect(0, h / 2 - 3, w, 6); x.fillRect(0, 0, 5, h); hx.fillStyle = '#303030'; hx.fillRect(0, h / 2 - 3, w, 6); hx.fillRect(0, 0, 6, h); for (let i = 0; i < 2600; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(100,95,90,.3)' : 'rgba(255,255,250,.3)'; x.fillRect(rr() * w, rr() * h, 2, 2); }
    for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(40,36,34,.16)'; x.fillRect(0, h * (0.2 + i * 0.2), w, 18); } }, { strength: 1.4 }); return new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: NS(), roughness: 0.9 }); });
  for (const s of [-1, 1]) { const len = 240, x = s * (BRX + len / 2); const m = k.mesh(new T.PlaneGeometry(len, RW).rotateX(-Math.PI / 2), roadMat, x, ROADY + 0.01, 0, { cast: false, ink: 'none', cls: 'silhouette' });
    const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 7, uv.getY(i)); k.box(len, 0.08, 1.4, cache(T, 'gravel', () => new T.MeshStandardMaterial({ color: '#b8a27a', roughness: 1 })), x, ROADY - 0.02, RW / 2 + 0.6, { r: 0, cast: false, ink: 'none' });
    k.box(len, 0.08, 1.4, cache(T, 'gravel', () => null), x, ROADY - 0.02, -RW / 2 - 0.6, { r: 0, cast: false, ink: 'none' }); }
  // bridge: two spans, deck slab, abutments with wing walls, centre pier, open balustrades with end posts
  { const DW = RW + 1.4; k.box(2 * BRX + 0.4, 0.55, DW, M.concB, 0, ROADY - 0.27, 0, { r: 0.04, uv: 2 }); const dk = k.mesh(new T.PlaneGeometry(2 * BRX, RW).rotateX(-Math.PI / 2), roadMat, 0, ROADY + 0.012, 0, { cast: false, ink: 'none' }); const uv = dk.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * BRX / 7, uv.getY(i));
    for (const s of [-1, 1]) { k.box(0.9, DEPTH + ROADY + 0.4, DW + 0.6, M.conc, s * (BRX - 1.2), (ROADY - DEPTH - 0.4) / 2, 0, { r: 0.04, uv: 2 });
      for (const zs of [-1, 1]) { const ww = k.box(5.5, DEPTH + 0.6, 0.5, M.conc, s * (BRX + 0.6), -DEPTH / 2 + 0.1, zs * (DW / 2 + 1.6), { r: 0.04, uv: 2 }); ww.rotation.y = s * zs * 0.55; } }
    k.box(1.0, DEPTH + 0.2, DW - 0.6, M.conc, cx(0), -DEPTH / 2 + 0.05, 0, { r: 0.05, uv: 2 }); for (const zs of [-1, 1]) { const nose = k.cyl(0.5, 0.5, DEPTH + 0.2, M.conc, cx(0), -DEPTH / 2 + 0.05, zs * (DW / 2 - 0.3), { seg: 3, rot: [0, zs > 0 ? Math.PI / 2 : -Math.PI / 2, 0] }); void nose; }
    for (const zs of [-1, 1]) { const z = zs * (DW / 2 - 0.25); k.box(2 * BRX + 0.4, 0.3, 0.42, M.concB, 0, ROADY + 0.15, z, { r: 0.04 }); k.box(2 * BRX + 0.6, 0.22, 0.52, M.concB, 0, ROADY + 1.08, z, { r: 0.05 });
      for (let x = -BRX + 0.2; x <= BRX - 0.2 + 1e-6; x += 0.62) k.box(0.2, 0.68, 0.3, M.concB, x, ROADY + 0.64, z, { r: 0.03 });
      for (const ex of [-BRX - 0.5, BRX + 0.5, cx(0)]) { k.box(0.8, 1.45, 0.8, M.concB, ex, ROADY + 0.72, z, { r: 0.05 }); k.box(0.95, 0.18, 0.95, M.concB, ex, ROADY + 1.5, z, { r: 0.04 }); }
      const pl = k.mesh(new T.PlaneGeometry(0.62, 0.36), new T.MeshStandardMaterial({ map: textTex(T, '1924', { w: 256, h: 128, bg: '#c8c0ae', fg: '#4a4438', border: '#8a8272', font: '900 90px Poppins, Arial Black, sans-serif' }), roughness: 0.8 }), BRX + 0.5, ROADY + 0.95, z + zs * 0.41, { cast: false, ink: 'none' }); pl.rotation.y = zs > 0 ? 0 : Math.PI; } }
  // fences: post-and-rail along both sides of the road, field fences
  const fence = (xa, za, xb, zb, every = 2.8) => { const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / every)), ang = Math.atan2(-(zb - za), xb - xa);
    for (let i = 0; i <= n; i++) { const t = i / n, x = xa + (xb - xa) * t, z = za + (zb - za) * t, y = heightAt(x, z); if (chan(x, z) > 0.05) continue; k.box(0.14, 1.3, 0.14, M.post, x, y + 0.6, z, { r: 0.02 });
      if (i < n) { const x2 = xa + (xb - xa) * (i + 1) / n, z2 = za + (zb - za) * (i + 1) / n; if (chan(x2, z2) > 0.05) continue; for (const yy of [0.55, 1.05]) { const m = k.box(L / n + 0.1, 0.1, 0.06, M.woodG, (x + x2) / 2, y + yy, (z + z2) / 2, { r: 0.01 }); m.rotation.y = ang; } } } };
  for (const zs of [-1, 1]) { fence(-120, zs * 7.6, -13, zs * 7.6); fence(13, zs * 7.6, 120, zs * 7.6); }
  fence(13, -7.6, 13, -60); fence(-14, -7.6, -14, -70); fence(60, -7.6, 60, -80, 3); fence(-60, 7.6, -60, 60, 3);
  // fields (stubble, plough, pasture) with corn shocks and pumpkins
  const field = (x0, z0, x1, z1, mat, ry = 0) => { const m = k.mesh(new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), mat, (x0 + x1) / 2, 0.03, (z0 + z1) / 2, { uv: 6, cast: false, ink: 'none', cls: 'silhouette' }); m.rotation.y = ry; return m; };
  field(15, -100, 58, -10, M.stubble); field(62, -100, 120, -10, M.furrow); field(-120, -110, -16, -10, M.stubble2); field(-120, 10, -62, 110, M.furrow); field(15, 12, 110, 110, M.pasture); field(-58, 30, -16, 110, M.stubble);
  const shock = (x, z, s) => { const g = k.group(x, 0, z, r() * TAU); k.mesh(new T.ConeGeometry(0.75 * s, 2.3 * s, 9, 1), M.hay, 0, 1.15 * s, 0, { p: g }); k.cyl(0.42 * s, 0.5 * s, 0.14 * s, cache(T, 'twine', () => new T.MeshStandardMaterial({ color: '#c8963a', roughness: 1 })), 0, 1.35 * s, 0, { p: g, seg: 9 }); k.mesh(new T.ConeGeometry(0.3 * s, 0.6 * s, 7), M.hay, 0, 2.4 * s, 0, { p: g }); };
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) shock(20 + i * 6 + r(), -20 - j * 7 + r(), 0.9 + r() * 0.2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) shock(-24 - i * 7, -22 - j * 8, 1);
  for (let i = 0; i < 18; i++) { const x = 22 + r() * 30, z = 20 + r() * 20; k.mesh(new T.SphereGeometry(0.28, 14, 10), M.orange, x, 0.22, z, { s: [1, 0.75, 1], ink: 'none' }); k.cyl(0.03, 0.03, 0.12, M.bark, x, 0.46, z, { seg: 5 }); }
  // barn (gambrel roof, white trim, X doors, hay door, cupola), silo, farmhouse, windmill
  { const g = k.group(38, 0, -40, 0.12); const W = 12, D = 18, Hw = 5.2; const s = new T.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, Hw); s.lineTo(W / 2 - 1.8, Hw + 3.0); s.lineTo(0, Hw + 4.6); s.lineTo(-W / 2 + 1.8, Hw + 3.0); s.lineTo(-W / 2, Hw); s.closePath();
    k.ext(s, D, M.barn, 0, 0, 0, { p: g, bevel: 0.04, uv: 4 }); const roofP = [[-W / 2 - 0.4, Hw - 0.1], [-W / 2 + 1.8, Hw + 3.0], [0, Hw + 4.6], [W / 2 - 1.8, Hw + 3.0], [W / 2 + 0.4, Hw - 0.1]];
    for (let i = 0; i < 4; i++) { const [ax, ay] = roofP[i], [bx, by] = roofP[i + 1], L = Math.hypot(bx - ax, by - ay); const m = k.box(L + 0.15, 0.18, D + 0.8, M.shingleR, (ax + bx) / 2 + Math.sign(ay - by || 1) * 0, (ay + by) / 2 + 0.12, 0, { p: g, r: 0.02, uv: 3 }); m.rotation.z = Math.atan2(by - ay, bx - ax); }
    for (const zs of [-1, 1]) { const z = zs * (D / 2 + 0.04); for (let i = 0; i < 4; i++) { const [ax, ay] = roofP[i], [bx, by] = roofP[i + 1]; const m = k.box(Math.hypot(bx - ax, by - ay), 0.22, 0.08, M.white, (ax + bx) / 2, (ay + by) / 2 - 0.1, z, { p: g, r: 0.01 }); m.rotation.z = Math.atan2(by - ay, bx - ax); }
      for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) k.box(0.2, Hw, 0.08, M.white, x, Hw / 2, z, { p: g, r: 0.01 }); }
    const fz = D / 2 + 0.06; k.box(4.4, 4.0, 0.12, M.barn, 0, 2.0, fz, { p: g, r: 0.02, uv: 4 }); for (const dx of [-1.1, 1.1]) { k.box(2.1, 3.8, 0.04, M.white, dx, 2.0, fz + 0.07, { p: g, r: 0, ink: 'none' }); k.box(1.9, 3.6, 0.06, M.barn, dx, 2.0, fz + 0.09, { p: g, r: 0.01, uv: 4 });
      for (const a of [1, -1]) { const m = k.box(0.16, 4.0, 0.05, M.white, dx, 2.0, fz + 0.13, { p: g, r: 0.01 }); m.rotation.z = a * Math.atan2(1.8, 3.5); } k.box(2.0, 0.16, 0.05, M.white, dx, 2.0, fz + 0.13, { p: g, r: 0.01 }); }
    k.box(4.8, 0.18, 0.1, M.white, 0, 4.05, fz + 0.06, { p: g, r: 0.01 }); k.box(2.0, 1.8, 0.1, M.white, 0, Hw + 1.6, fz, { p: g, r: 0.01 }); k.box(1.7, 1.5, 0.08, M.barn, 0, Hw + 1.6, fz + 0.06, { p: g, r: 0.01, uv: 4 }); k.box(0.2, 0.2, 1.4, M.iron, 0, Hw + 3.6, fz + 0.6, { p: g, r: 0.02 });
    for (const x of [-4.2, 4.2]) { k.box(1.0, 1.0, 0.1, M.white, x, 2.6, fz, { p: g, r: 0.01 }); k.box(0.8, 0.8, 0.06, M.glass, x, 2.6, fz + 0.04, { p: g, r: 0 }); }
    const cu = k.group(0, Hw + 4.6, 0, 0, g); k.box(1.4, 1.2, 1.4, M.white, 0, 0.5, 0, { p: cu, r: 0.02 }); const cr = k.mesh(new T.ConeGeometry(1.15, 0.9, 4), M.shingleR, 0, 1.55, 0, { p: cu }); cr.rotation.y = Math.PI / 4; k.cyl(0.03, 0.03, 1.0, M.iron, 0, 2.3, 0, { p: cu }); k.box(0.7, 0.18, 0.02, M.iron, 0.1, 2.6, 0, { p: cu, r: 0 });
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { k.box(0.06, 0.9, 0.9, M.white, sx * (W / 2 + 0.04), 2.8, -6 + i * 4, { p: g, r: 0.01 }); k.box(0.05, 0.7, 0.7, M.glass, sx * (W / 2 + 0.07), 2.8, -6 + i * 4, { p: g, r: 0 }); }
    // silo
    const sg = k.group(W / 2 + 3.4, 0, -3, 0, g); k.cyl(2.6, 2.6, 15, cache(T, 'silo', () => new T.MeshStandardMaterial({ ...concreteTex(T, '#c8c0b4'), normalScale: NS(), roughness: 0.9 })), 0, 7.5, 0, { p: sg, seg: 28, uv: [3, 3] });
    for (let i = 1; i < 10; i++) k.mesh(new T.TorusGeometry(2.62, 0.04, 6, 40), M.iron, 0, i * 1.5, 0, { p: sg, rot: [Math.PI / 2, 0, 0], ink: 'none' }); k.lathe([[0, 0], [2.75, 0], [2.5, 0.9], [1.6, 2.0], [0, 2.4]], cache(T, 'dome', () => new T.MeshStandardMaterial({ color: '#b8c4cc', roughness: 0.35, metalness: 0.5 })), 0, 15, 0, { p: sg, seg: 28 });
    k.box(0.8, 15, 0.5, M.barn, 0, 7.5, 2.65, { p: sg, r: 0.02, uv: 4 }); }
  { const g = k.group(-44, 0, -36, 0.25); k.box(9, 6.0, 8, M.sidB, 0, 3, 0, { p: g, r: 0.03, uv: 3 }); const pr = new T.Shape(); pr.moveTo(-4.6, 0); pr.lineTo(4.6, 0); pr.lineTo(0, 3.2); pr.closePath(); const rf = k.ext(pr, 9.8, M.shingle, 0, 6.0, 0, { p: g, bevel: 0.05 }); rf.rotation.y = Math.PI / 2;
    for (const x of [-2.6, 0, 2.6]) for (const y of [1.6, 4.4]) { if (x === 0 && y < 2) continue; k.box(1.1, 1.5, 0.08, M.white, x, y, 4.02, { p: g, r: 0.01 }); k.box(0.9, 1.3, 0.06, M.glass, x, y, 4.06, { p: g, r: 0 }); k.box(0.4, 1.5, 0.06, M.ironG, x - 0.78, y, 4.05, { p: g, r: 0.01 }); k.box(0.4, 1.5, 0.06, M.ironG, x + 0.78, y, 4.05, { p: g, r: 0.01 }); }
    k.box(9, 0.2, 2.2, M.wood, 0, 0.3, 5.1, { p: g, r: 0.02 }); for (const x of [-4.3, -1.5, 1.5, 4.3]) k.box(0.16, 2.6, 0.16, M.white, x, 1.6, 6.1, { p: g, r: 0.02 }); k.box(9.4, 0.15, 2.5, M.shingle, 0, 2.95, 5.15, { p: g, r: 0.02, rot: [0.15, 0, 0] });
    k.box(1.0, 2.1, 0.08, M.greenP, 0, 1.45, 4.03, { p: g, r: 0.01 }); k.box(0.7, 1.6, 0.7, M.brick, 2.6, 8.2, -1, { p: g, r: 0.02, uv: 1.8 });
    const wm = k.group(10, 0, -4, 0, g); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; line(T, k, [Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6], [Math.cos(a) * 0.3, 11, Math.sin(a) * 0.3], 0.07, M.steel, wm); }
    const rot = k.group(0, 11.4, 0.4, 0, wm); for (let i = 0; i < 16; i++) { const b = k.box(0.25, 1.4, 0.03, M.steel, 0, 0, 0, { p: rot, r: 0.01 }); const a = i / 16 * TAU; b.position.set(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0); b.rotation.z = a - Math.PI / 2; b.rotation.y = 0.4; }
    k.box(0.12, 0.12, 2.6, M.steel, 0, 11.4, -1.0, { p: wm, r: 0.02 }); k.box(0.04, 1.2, 1.4, M.steel, 0, 11.4, -2.3, { p: wm, r: 0.01 }); UPD.push((t) => { rot.rotation.z = t * 1.4; }); rot.userData.keep = true; }
  // telephone poles along the far side with sagging wires, a Lincoln Highway marker post
  { const xs = []; for (let x = -150; x <= 150; x += 38) xs.push(x); const tops = [];
    for (const x of xs) { if (Math.abs(x) < 12) continue; const z = -9.5, y = heightAt(x, z); k.cyl(0.13, 0.17, 8.5, M.post, x, y + 4.25, z, { seg: 8 }); k.box(0.12, 0.14, 2.4, M.post, x, y + 7.8, z, { r: 0.01 }); for (const dz of [-1, -0.4, 0.4, 1]) k.cyl(0.05, 0.06, 0.16, cache(T, 'insul', () => new T.MeshStandardMaterial({ color: '#4aa0a0', roughness: 0.2 })), x, y + 7.95, z + dz, { seg: 8 }); tops.push([x, y + 8.0, z]); }
    for (let i = 0; i < tops.length - 1; i++) for (const dz of [-1, -0.4, 0.4, 1]) { const a = [tops[i][0], tops[i][1], tops[i][2] + dz], b = [tops[i + 1][0], tops[i + 1][1], tops[i + 1][2] + dz]; k.tube(sagPts(a, b, 0.9, 14), 0.012, M.dark, { cast: false }); } }
  { const g = k.group(-17, ROADY, 5.0, 0); k.box(0.3, 1.8, 0.3, M.concB, 0, 0.9, 0, { p: g, r: 0.03 }); k.box(0.31, 0.3, 0.31, M.red, 0, 1.45, 0, { p: g, r: 0.02 }); k.box(0.31, 0.3, 0.31, M.blue, 0, 0.85, 0, { p: g, r: 0.02 });
    const lm = k.mesh(new T.PlaneGeometry(0.3, 0.3), new T.MeshStandardMaterial({ map: textTex(T, 'L', { w: 128, h: 128, bg: '#f6f2ea', fg: '#25336e', font: '900 100px Poppins, Arial Black, sans-serif' }), roughness: 0.7 }), 0, 1.15, 0.16, { p: g, cast: false, ink: 'none' }); void lm;
    k.box(0.06, 1.3, 0.06, M.iron, -2, 0.65, 0.4, { p: g, r: 0 }); const sgm = k.mesh(new T.PlaneGeometry(0.9, 0.45), new T.MeshStandardMaterial({ map: textTex(T, 'GOMER 2', { w: 512, h: 256, bg: '#f6f2ea', fg: '#2a2226', border: '#2a2226' }), roughness: 0.7 }), -2, 1.5, 0.44, { p: g, cast: false, ink: 'none' }); void sgm; }
  // mailbox on a post at the farm lane
  { const g = k.group(20, ROADY, -5.4, 0); k.box(0.12, 1.1, 0.12, M.post, 0, 0.55, 0, { p: g, r: 0.01 }); k.box(0.3, 0.32, 0.55, M.steel, 0, 1.25, 0, { p: g, r: 0.12 }); k.box(0.04, 0.2, 0.05, M.red, 0.17, 1.35, -0.15, { p: g, r: 0 }); }
  // the tow truck on the shoulder, boom toward the creek; a parked sedan by the bridge
  { const t = oldCar(T, { kind: 'tow' }); t.position.set(-13.5, ROADY, 2.2); t.rotation.y = Math.PI * 0.94; root.add(t); const c = oldCar(T, { kind: 'sedan', color: '#3a4a6a' }); c.position.set(17, ROADY, 2.0); c.rotation.y = Math.PI; root.add(c); }
  // autumn trees along the creek and round the farm (kept clear of the crash bank), bushes
  const tp = [[-9, -16], [9, -20], [-11, -28], [8, -34], [17, 27], [22, 44], [-18, 30], [-15, 46], [-7, -44], [10, -48], [-30, -30], [-36, -42], [-52, -30], [30, -30], [48, -54], [26, -58], [-80, -20], [-90, 24], [80, 20], [70, -20], [-30, 60], [40, 70], [-60, -70], [64, -76], [0, -70], [0, 70]];
  await Promise.all(tp.map(async ([x, z], i) => { const tr = await autumnTree(T, { height: 8 + (i % 4) * 1.4, hue: AUTUMN[i % AUTUMN.length], seed: i }); tr.position.set(x, heightAt(x, z) - 0.1, z); tr.rotation.y = i * 2.1; root.add(tr); }));
  if (o.merge !== false) mergeStatic(T, root);
  // crash pose: tail on the -x bank (ground), nose on the creek bed, slight yaw
  const yaw = 0.16, tailX = NOSE.x - 16.6 * Math.cos(yaw), tailZ = NOSE.z + 16.6 * Math.sin(yaw), yT = heightAt(tailX, tailZ), yN = -DEPTH + 0.35, pitch = Math.atan2(yT - yN, 17);
  const crashPos = V((NOSE.x + tailX) / 2, (yT + yN) / 2, (NOSE.z + tailZ) / 2);
  const onlookers = [V(-3, ROADY, 3.6), V(-1.3, ROADY, 3.7), V(0.6, ROADY, 3.5), V(2.5, ROADY, 3.7), V(-16, heightAt(-16, 9.5), 9.5), V(-17.5, heightAt(-17.5, 12), 12), V(-15.5, heightAt(-15.5, 14.5), 14.5), V(-19, ROADY, 4.8)];
  const onlookerFace = onlookers.map(p => Math.atan2(crashPos.x - p.x, crashPos.z - p.z));
  root.userData = { kind: 'countryBridge', heightAt, waterY: WATER, update: (t) => UPD.forEach(f => f(t)), skipTone, water,
    crash: { pos: crashPos, yaw, pitch, nose: NOSE.clone() },
    marks: { crash: crashPos, nose: NOSE.clone(), onlookers, onlookerFace, tow: V(-13.5, ROADY, 2.2), road: V(-20, ROADY, 1.75), bridge: V(0, ROADY, 0) },
    cams: { wide: { p: V(14, 9, 38), l: V(-2, -0.5, 4) }, crash: { p: V(15, 2.0, 31), l: V(-4, -0.8, 9) }, bridge: { p: V(-1, 1.9, -1.2), l: V(-2, 0.6, 10) },
      road: { p: V(-34, 1.7, -1.5), l: V(-10, 1.0, 4) }, farm: { p: V(4, 3.5, -6), l: V(38, 5, -40) }, water: { p: V(cx(20) + 1.2, -1.1, 20), l: V(NOSE.x - 2, -1.0, NOSE.z) } } };
  return root;
}

// ================================================================ 3. USCGC NORTH STAR (1932 wooden motor ship) ========
// ~68 m, beam ~12.4 m. Waterline y = 0, bow toward +x. Black hull with a white sheer band and a red boot-top, white
// deckhouse and wheelhouse with bridge wings, buff funnel with a black top, two masts with cargo booms, crow's nest,
// rigging, lifeboats on davits, cowl vents, hatches and deck cargo. opts.ice: a sheet of bay ice along the +z side.
export function northStar(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'northStar'; const k = makeKit(T, root), UPD = [], skipTone = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const L = 68, B = 12.4, KD = -4.2;
  const u = (x) => x / (L / 2);
  const hb = (x) => { const t = u(x); if (t >= 1 || t <= -1) return 0.05; return B / 2 * (t > 0 ? Math.pow(1 - Math.pow(t, 2.4), 0.75) : Math.pow(1 - Math.pow(-t, 3.2), 0.42)); };
  const deckY = (x) => { const t = u(x); return 4.0 + 0.5 * t * t + 1.6 * ss(0.55, 1, t) + 0.6 * ss(0.7, 1, -t); };
  const BUL = 1.05;   // bulwark height above deck
  // section: s 0 (top of bulwark) .. 1 (keel). y from top to keel; half width with a U shape, the stem raked aft below
  const sec = (x, s) => { const top = deckY(x) + BUL, y = top - s * (top - KD), wf = Math.pow(Math.max(0, 1 - Math.pow(s, 3.2)), 0.5), t = u(x);
    const rake = 5.5 * ss(0.65, 1, t) * Math.pow(s, 1.4) - 2.2 * ss(0.8, 1, -t) * Math.pow(s, 1.6); return [x - rake, y, hb(x) * (0.25 + 0.75 * wf) * (1 + 0.05 * (1 - s))]; };
  const loft = (s0, s1, mat, { nx = 120, ns = 16, out = 0, uvx = 2.5, uvy = 1 } = {}) => { const pos = [], uv = [], idx = [];
    for (let i = 0; i <= nx; i++) { const x = -L / 2 + i / nx * L; for (let j = 0; j <= ns; j++) { const s = s0 + (s1 - s0) * j / ns, [px, py, pz] = sec(x, s); pos.push(px, py, pz + out * Math.sign(pz || 1)); uv.push(x / uvx, py / uvy); } }
    const n = ns + 1; for (let i = 0; i < nx; i++) for (let j = 0; j < ns; j++) { const a = i * n + j, b = a + n; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const gm = g.clone(); const p2 = gm.attributes.position; for (let i = 0; i < p2.count; i++) p2.setZ(i, -p2.getZ(i)); const id2 = []; for (let i = 0; i < idx.length; i += 3) id2.push(idx[i], idx[i + 2], idx[i + 1]); gm.setIndex(id2); gm.computeVertexNormals();
    const m1 = k.mesh(g, mat, 0, 0, 0, { ink: 'none', cls: 'silhouette' }), m2 = k.mesh(gm, mat, 0, 0, 0, { ink: 'none', cls: 'silhouette' }); return [m1, m2]; };
  const sOf = (x, y) => { const top = deckY(x) + BUL; return (top - y) / (top - KD); };
  const hullT = K.hullTex(T, { wood: '#3a3a44', n: 16, seed: 11 }), hullM = new T.MeshStandardMaterial({ color: '#2c2c34', map: hullT.map, normalMap: hullT.normalMap, normalScale: NS(), roughness: 0.55, side: T.DoubleSide });
  K.insideFace(T, hullM, K.planks(T, { base: '#f0ece2', n: 8, seed: 4 }), { repeat: [1, 1] }); loft(0, 1, hullM, { ns: 24, uvx: 6, uvy: 4 });
  // white sheer band (follows the sheer, 0.7 m below the bulwark top), red boot-top at the waterline, cap rail
  { const bandM = new T.MeshStandardMaterial({ color: '#f4f2ec', roughness: 0.5 }), bootM = new T.MeshStandardMaterial({ color: '#b8302a', roughness: 0.6 });
    const pos = (fn, mat, out) => { const pts = [], uv = [], idx = [], nx = 160; for (let i = 0; i <= nx; i++) { const x = -L / 2 + 0.4 + i / nx * (L - 0.8), [s0, s1] = fn(x); for (const s of [s0, s1]) { const [px, py, pz] = sec(x, s); pts.push(px, py, pz + out); uv.push(x, py); } }
      for (let i = 0; i < nx; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const gm = g.clone(), p2 = gm.attributes.position; for (let i = 0; i < p2.count; i++) p2.setZ(i, -p2.getZ(i)); const id2 = []; for (let i = 0; i < idx.length; i += 3) id2.push(idx[i], idx[i + 2], idx[i + 1]); gm.setIndex(id2); gm.computeVertexNormals();
      for (const gg of [g, gm]) k.mesh(gg, mat, 0, 0, 0, { ink: 'none', cast: false }); };
    bandM.side = T.DoubleSide; bootM.side = T.DoubleSide;
    pos((x) => [sOf(x, deckY(x) + BUL - 0.08), sOf(x, deckY(x) + BUL - 0.55)], bandM, 0.03); pos((x) => [sOf(x, 0.45), sOf(x, -0.3)], bootM, 0.03);
    for (const zs of [-1, 1]) { const pts = []; for (let i = 0; i <= 60; i++) { const x = -L / 2 + 0.6 + i / 60 * (L - 1.6), [px, py, pz] = sec(x, 0); pts.push([px, py + 0.06, zs * (pz - 0.05)]); } k.tube(pts, 0.11, M.white, { segs: 120, radial: 6 }); }
    // rubbing strake (wooden belting) 1.4 m below the deck
    for (const zs of [-1, 1]) { const pts = []; for (let i = 0; i <= 50; i++) { const x = -L / 2 + 3 + i / 50 * (L - 7), y = deckY(x) - 1.4, [px, , pz] = sec(x, sOf(x, y)); pts.push([px, y, zs * (pz + 0.05)]); } k.tube(pts, 0.12, M.black, { segs: 100, radial: 6 }); } }
  // deck (planked), forecastle head, hatches with tarps, bulwark stanchions inside
  { const nx = 80, sp = new T.Shape(); for (let i = 0; i <= nx; i++) { const x = -L / 2 + 0.5 + i / nx * (L - 1.2); sp.lineTo(x, -(hb(x) - 0.25)); } for (let i = nx; i >= 0; i--) { const x = -L / 2 + 0.5 + i / nx * (L - 1.2); sp.lineTo(x, hb(x) - 0.25); }
    const dg = new T.ShapeGeometry(sp, 1).rotateX(-Math.PI / 2), p = dg.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { p.setY(i, deckY(p.getX(i))); uv[i * 2] = p.getX(i) / 6; uv[i * 2 + 1] = p.getZ(i) / 6; } dg.setAttribute('uv', new T.BufferAttribute(uv, 2)); dg.computeVertexNormals();
    const dt = K.planks(T, { base: '#c8a476', n: 12, seed: 6 }); k.mesh(dg, new T.MeshStandardMaterial({ map: dt.map, normalMap: dt.normalMap, normalScale: NS(), roughness: 0.8 }), 0, 0, 0, { cast: false, ink: 'none', cls: 'silhouette' });
    for (let x = -L / 2 + 3; x < L / 2 - 4; x += 1.6) for (const zs of [-1, 1]) { const [, , pz] = sec(x, 0); k.box(0.12, BUL, 0.18, M.white, x, deckY(x) + BUL / 2, zs * (pz - 0.2), { r: 0.01 }); }
    const hatch = (x, w, d, tarp) => { const y = deckY(x); k.box(w, 0.8, d, M.wood, x, y + 0.4, 0, { r: 0.04, uv: 1 }); k.box(w + 0.06, 0.12, d + 0.06, M.black, x, y + 0.75, 0, { r: 0.02 });
      k.box(w - 0.1, 0.3, d - 0.1, cache(T, 'tarp' + tarp, () => new T.MeshStandardMaterial({ ...K.sailTex(T, { base: tarp, seams: 5 }), normalScale: NS(), roughness: 0.9 })), x, y + 0.92, 0, { r: 0.12 });
      for (const dx of [-w / 3, 0, w / 3]) k.box(0.08, 0.06, d + 0.12, M.black, x + dx, y + 1.08, 0, { r: 0.01 }); };
    hatch(22, 5, 4.4, '#5a7a4a'); hatch(-10, 6, 5, '#5a7a4a'); hatch(-22, 4.4, 4.2, '#6a8a5a'); }
  // superstructure: deckhouse, boat deck, wheelhouse, bridge wings, funnel, vents, lifeboats
  const xd0 = -4, xd1 = 13, yD = deckY(4.5), DW = 7.4, H1 = 2.5;
  { k.box(xd1 - xd0, H1, DW, M.whiteP, (xd0 + xd1) / 2, yD + H1 / 2, 0, { r: 0.06, uv: [3, 3] }); k.box(xd1 - xd0 + 1.2, 0.18, DW + 2.0, M.whiteP, (xd0 + xd1) / 2, yD + H1 + 0.09, 0, { r: 0.04 });
    k.box(xd1 - xd0 + 1.25, 0.1, DW + 2.05, M.dark, (xd0 + xd1) / 2, yD + H1 + 0.2, 0, { r: 0.01, ink: 'none' });
    for (let x = xd0 + 1; x < xd1 - 0.5; x += 1.6) for (const zs of [-1, 1]) { k.cyl(0.24, 0.24, 0.08, cache(T, 'brass', () => new T.MeshStandardMaterial({ color: '#d8a84a', roughness: 0.35, metalness: 0.5 })), x, yD + 1.55, zs * (DW / 2 + 0.03), { rot: [Math.PI / 2, 0, 0], seg: 16 });
      k.cyl(0.18, 0.18, 0.09, M.glass, x, yD + 1.55, zs * (DW / 2 + 0.04), { rot: [Math.PI / 2, 0, 0], seg: 16 }); }
    for (const zs of [-1, 1]) { k.box(0.9, 2.0, 0.08, cache(T, 'doorW', () => new T.MeshStandardMaterial({ color: '#d8d4ca', roughness: 0.6 })), xd0 + 3.5, yD + 1.0, zs * (DW / 2 + 0.03), { r: 0.04 }); k.box(0.9, 2.0, 0.08, cache(T, 'doorW', () => null), xd1 - 4.2, yD + 1.0, zs * (DW / 2 + 0.03), { r: 0.04 }); }
    // boat deck rails
    const rail = (x0, x1, z, y) => { for (let x = x0; x <= x1 + 1e-6; x += 1.1) k.box(0.05, 1.0, 0.05, M.white, x, y + 0.5, z, { r: 0 }); for (const yy of [0.5, 1.0]) k.box(x1 - x0, 0.05, 0.05, M.white, (x0 + x1) / 2, y + yy, z, { r: 0 }); };
    for (const zs of [-1, 1]) rail(xd0 - 0.4, xd1 - 5, zs * (DW / 2 + 0.9), yD + H1 + 0.18);
    // wheelhouse with bridge windows, wings out to the ship's side, compass platform
    const xw = xd1 - 2.6, Hw = 2.6, yW = yD + H1 + 0.18; k.box(4.6, Hw, 6.0, M.whiteP, xw, yW + Hw / 2, 0, { r: 0.06, uv: [3, 3] }); k.box(5.0, 0.2, 6.6, M.whiteP, xw, yW + Hw + 0.1, 0, { r: 0.04 });
    for (let i = 0; i < 7; i++) { const z = -2.55 + i * 0.85; k.box(0.06, 1.0, 0.72, M.glass, xw + 2.32, yW + 1.75, z, { r: 0.01 }); k.box(0.08, 1.12, 0.08, M.white, xw + 2.33, yW + 1.75, z + 0.42, { r: 0 }); }
    for (const zs of [-1, 1]) { for (let i = 0; i < 3; i++) k.box(0.9, 1.0, 0.06, M.glass, xw - 1.4 + i * 1.3, yW + 1.75, zs * 3.03, { r: 0.01 });
      k.box(3.2, 0.14, B / 2 - 3.0, M.wood, xw + 0.6, yW + 0.07, zs * (3.0 + (B / 2 - 3.0) / 2), { r: 0.02, uv: 1 }); for (let x = xw - 1.0; x <= xw + 2.2; x += 0.8) k.box(0.05, 1.1, 0.05, M.white, x, yW + 0.6, zs * (B / 2 - 0.05), { r: 0 });
      k.box(3.2, 1.1, 0.06, M.whiteP, xw + 0.6, yW + 0.6, zs * (B / 2 - 0.02), { r: 0.01 }); k.box(0.06, 1.1, B / 2 - 3.0, M.whiteP, xw + 2.2, yW + 0.6, zs * (3.0 + (B / 2 - 3.0) / 2), { r: 0.01 });
      k.box(0.3, 0.3, 0.3, zs > 0 ? cache(T, 'navG', () => new T.MeshStandardMaterial({ color: '#2ac84a', emissive: '#1a8a2a', emissiveIntensity: 0.5 })) : cache(T, 'navR', () => new T.MeshStandardMaterial({ color: '#e02a2a', emissive: '#8a1010', emissiveIntensity: 0.5 })), xw + 1.6, yW + 1.35, zs * (B / 2 - 0.2), { r: 0.04 }); }
    k.cyl(0.35, 0.3, 0.5, M.steel, xw + 0.2, yW + Hw + 0.45, 1.6, { seg: 14 }); k.cyl(0.32, 0.32, 0.06, M.glassWarm, xw + 0.53, yW + Hw + 0.45, 1.6, { rot: [0, 0, Math.PI / 2], seg: 14 });
    k.cyl(0.3, 0.4, 1.0, M.white, xw - 0.8, yW + Hw + 0.6, -1.4, { seg: 12 });
    // name boards on the wheelhouse front
    const nb = k.mesh(new T.PlaneGeometry(3.4, 0.5), new T.MeshStandardMaterial({ map: textTex(T, 'NORTH STAR', { w: 1024, h: 160, bg: '#2a2226', fg: '#f2c24a', font: '900 110px Poppins, Arial Black, sans-serif' }), roughness: 0.6 }), xw + 2.38, yW + 1.0, 0, { cast: false, ink: 'none' }); nb.rotation.y = Math.PI / 2;
    // funnel (buff with a black top), raked aft, with steam whistle and guys
    const fx = xd0 + 6.0, fy = yW; const fg = k.group(fx, fy, 0, 0); fg.rotation.z = 0.1; const fun = k.cyl(1.0, 1.1, 4.6, M.buffP, 0, 2.3, 0, { p: fg, seg: 28, uv: [3, 3] }); fun.scale.set(1.35, 1, 1);
    const fb = k.cyl(1.02, 1.02, 0.9, M.black, 0, 4.2, 0, { p: fg, seg: 28 }); fb.scale.set(1.35, 1, 1); k.cyl(0.85, 0.85, 0.1, M.coal, 0, 4.66, 0, { p: fg, seg: 28, s: [1.35, 1, 1] }); k.cyl(0.06, 0.06, 1.2, M.buffP, 0.7, 4.6, 0.6, { p: fg, seg: 8 });
    for (const zs of [-1, 1]) line(T, k, [fx + 0.2, fy + 4.0, zs * 1.1], [fx - 0.5, yW + 0.2, zs * (DW / 2 + 0.7)], 0.015, M.dark);
    skipTone.push(smokeStack(T, root, fx + 0.47, fy + 4.7, 0, { upd: UPD, n: 6, rise: 7, size: 0.8, wind: [-6, 0, 0.5], color: '#d8d4d0', dark: '#8a8690', P: 6.5, seed: 3 }));
    // cowl ventilators
    const cowl = (x, z, h, dir) => { const g = k.group(x, deckY(x), z, dir); k.cyl(0.24, 0.24, h, M.white, 0, h / 2, 0, { p: g, seg: 14 }); k.tube([[0, h, 0], [0, h + 0.3, 0], [0.15, h + 0.55, 0], [0.45, h + 0.62, 0]], 0.24, M.white, { p: g, segs: 10, radial: 14 });
      const bell = k.lathe([[0.24, 0], [0.42, 0.18], [0.46, 0.22], [0, 0.22]], cache(T, 'cowlR', () => new T.MeshStandardMaterial({ color: '#c8302a', roughness: 0.5, side: T.DoubleSide })), 0.45, h + 0.62, 0, { p: g, seg: 18, rot: [0, 0, -Math.PI / 2] }); void bell; };
    cowl(xd0 - 1.2, 2.2, 2.2, 0.4); cowl(xd0 - 1.2, -2.2, 2.2, -0.4); cowl(xd1 + 1.4, 2.8, 1.6, 0); cowl(xd1 + 1.4, -2.8, 1.6, 0); cowl(-16, 3.2, 1.8, Math.PI);
    // lifeboats on davits each side of the boat deck
    for (const zs of [-1, 1]) for (const bx of [xd0 + 1.8, xd1 - 6.2]) { const g = k.group(bx, yW + 1.3, zs * (DW / 2 + 0.6), 0); const hull = k.mesh(new T.SphereGeometry(1, 24, 10, 0, TAU, Math.PI / 2, Math.PI / 2), M.white, 0, 0.1, 0, { p: g, s: [3.0, 0.85, 0.95] });
      void hull; k.mesh(new T.SphereGeometry(1, 24, 8, 0, TAU, 0, Math.PI / 2), cache(T, 'boatCover', () => new T.MeshStandardMaterial({ color: '#d8c49a', roughness: 0.9 })), 0, 0.1, 0, { p: g, s: [2.95, 0.28, 0.92] });
      k.mesh(new T.TorusGeometry(1, 0.035, 6, 40), M.dark, 0, 0.1, 0, { p: g, rot: [Math.PI / 2, 0, 0], s: [3.0, 0.95, 1], ink: 'none' });
      for (const dx of [-2.0, 2.0]) k.tube([[dx, -1.3, -zs * 0.6], [dx, 0.6, -zs * 0.6], [dx, 1.25, -zs * 0.1], [dx, 1.05, zs * 0.2]], 0.07, M.white, { p: g, segs: 12 }); for (const dx of [-2.0, 2.0]) line(T, k, [bx + dx, yW + 2.35, zs * (DW / 2 + 0.8)], [bx + dx, yW + 1.0, zs * (DW / 2 + 0.6)], 0.012, M.dark); } }
  // masts, crow's nest, cargo booms, rigging
  const mast = (x, h, nest) => { const y0 = deckY(x), top = y0 + h; k.cyl(0.2, 0.3, h, M.buffP, x, y0 + h / 2, 0, { seg: 14 }); k.cyl(0.11, 0.15, 5, M.wood, x, top + 2.5, 0, { seg: 10 }); k.sph(0.18, M.white, x, top + 5.05, 0);
    k.box(0.3, 0.2, 3.0, M.wood, x, top - 0.2, 0, { r: 0.03 }); k.box(0.7, 0.7, 0.9, M.black, x, top - 0.4, 0, { r: 0.08 }); k.cyl(0.5, 0.5, 0.18, M.buffP, x, y0 + 1.2, 0, { seg: 16 });
    if (nest) { k.cyl(0.85, 0.78, 1.3, cache(T, 'nest', () => new T.MeshStandardMaterial({ ...K.planks(T, { base: '#9a6a42', n: 6, seed: 2 }), normalScale: NS(), roughness: 0.8 })), x, top - 3.4, 0, { seg: 18, uv: [1.5, 1.5] }); k.mesh(new T.TorusGeometry(0.85, 0.06, 6, 24), M.black, x, top - 2.75, 0, { rot: [Math.PI / 2, 0, 0], ink: 'none' }); }
    for (const zs of [-1, 1]) for (const dx of [-1.6, 0, 1.6]) { const sx = x + dx - 0.8, [, , pz] = sec(sx, 0); line(T, k, [x, top - 0.25, zs * 1.4], [sx, deckY(sx) + BUL, zs * (pz - 0.1)], 0.02, M.dark); }
    for (let i = 0; i < 8; i++) { const yy = y0 + BUL + 1 + i * (h - 2) / 8; for (const zs of [-1, 1]) { const f = (yy - y0 - BUL) / (top - y0 - BUL), z = zs * (hb(x) - 0.2 + (1.4 - hb(x) + 0.2) * f); line(T, k, [x - 2.4 * (1 - f), yy, z], [x + 0.8 * (1 - f) + 0.0, yy, z], 0.008, M.dark); } }
    return top; };
  const fTop = mast(19, 17, true), mTop = mast(-17, 14.5, false);
  const boom = (x, dir, len, ang) => { const y0 = deckY(x) + 1.6, ex = x + dir * len * Math.cos(ang), ey = y0 + len * Math.sin(ang); line(T, k, [x + dir * 0.25, y0, 0], [ex, ey, 0], 0.13, M.buffP); return [ex, ey, 0]; };
  { const e1 = boom(19, 1, 9, 0.5), e2 = boom(-17, -1, 9, 0.45), e3 = boom(-17, 1, 9, 0.52);
    line(T, k, [19, fTop - 0.3, 0], e1, 0.025, M.dark); line(T, k, [-17, mTop - 0.3, 0], e2, 0.025, M.dark); line(T, k, [-17, mTop - 0.3, 0], e3, 0.025, M.dark);
    for (const e of [e1, e2, e3]) { line(T, k, e, [e[0], e[1] - 3, 0], 0.012, M.dark); k.tube([[e[0], e[1] - 3, 0], [e[0], e[1] - 3.3, 0], [e[0] + 0.12, e[1] - 3.35, 0]], 0.04, M.iron); }
    line(T, k, [19, fTop + 4.8, 0], [L / 2 + 1.0, deckY(L / 2 - 1) + BUL + 0.4, 0], 0.025, M.dark); line(T, k, [19, fTop + 4.8, 0], [-17, mTop + 4.8, 0], 0.02, M.dark);
    line(T, k, [-17, mTop + 4.8, 0], [-L / 2 + 1.5, deckY(-L / 2 + 2) + BUL, 0], 0.022, M.dark);
    // signal flags strung forward and an aerial between the mastheads
    bunting(T, root, [19, fTop + 4.6, 0], [L / 2 + 0.8, deckY(L / 2 - 1) + BUL + 0.6, 0], { sag: 0.6, every: 1.0, size: 0.6, cols: ['#f2c24a', '#c8202c', '#25336e', '#f6f2ea', '#2a8a4a'], upd: UPD }); }
  // bow: windlass, anchors, hawse pipes, name; stern: ensign staff, name
  { const x = L / 2 - 7, y = deckY(x); k.box(1.6, 0.8, 2.4, M.iron, x, y + 0.4, 0, { r: 0.08 }); for (const zs of [-1, 1]) { k.cyl(0.45, 0.45, 0.4, M.iron, x, y + 0.9, zs * 1.3, { rot: [Math.PI / 2, 0, 0], seg: 16 }); line(T, k, [x, y + 0.6, zs * 1.3], [x + 3.2, deckY(x + 3.2) + 0.2, zs * 1.6], 0.05, M.dark); }
    for (const zs of [-1, 1]) { const ax = L / 2 - 4.4, [, , pz] = sec(ax, sOf(ax, deckY(ax) - 1.0)); const ag = k.group(ax, deckY(ax) - 1.3, zs * (pz + 0.1), 0); k.box(0.16, 1.6, 0.1, M.black, 0, 0, 0, { p: ag, r: 0.03 }); k.tube([[-0.6, -0.55, 0], [-0.35, -0.85, 0], [0, -0.92, 0], [0.35, -0.85, 0], [0.6, -0.55, 0]], 0.08, M.black, { p: ag, segs: 10 }); k.box(1.0, 0.1, 0.1, M.black, 0, 0.65, 0, { p: ag, r: 0.02 });
      const nm = k.mesh(new T.PlaneGeometry(5.2, 0.75), new T.MeshStandardMaterial({ map: textTex(T, 'NORTH STAR', { w: 1024, h: 150, bg: null, fg: '#f4f2ec', font: '900 120px Poppins, Arial Black, sans-serif' }), transparent: true, roughness: 0.6 }), 0, 0, 0, { cast: false, ink: 'none' });
      const nx = L / 2 - 11, ny = deckY(nx) - 0.6, [, , nz] = sec(nx, sOf(nx, ny)); nm.position.set(nx, ny, zs * (nz + 0.06)); nm.rotation.y = zs > 0 ? 0.08 : Math.PI - 0.08; }
    const sx = -L / 2 + 1.0, sy = deckY(sx) + BUL; k.cyl(0.05, 0.06, 4.2, M.wood, sx, sy + 2.1, 0, { seg: 8 }); const ens = wavingFlag(T, usFlagTex(T), 2.4, 1.3, UPD); ens.rotation.y = Math.PI; ens.position.set(sx, sy + 3.5, 0); root.add(ens);
    const jx = L / 2 + 0.2, jy = deckY(L / 2 - 1) + BUL; k.cyl(0.04, 0.05, 2.2, M.wood, jx - 0.6, jy + 1.1, 0, { seg: 8 }); }
  // deck cargo: crates, fuel drums, lumber and a sledge on the aft deck (the ramp leaves from x = -13 on the +z side)
  { const y = deckY(-26); for (const [x, z, w, h, d] of [[-26, -3.5, 2.2, 1.6, 1.8], [-26, -1.4, 1.8, 1.2, 1.6], [-28.4, -2.6, 2.0, 1.4, 2.6], [-24, 3.4, 1.6, 1.3, 1.6], [-26.4, 1.6, 1.6, 1.0, 1.4]]) { k.box(w, h, d, M.wood, x, y + h / 2, z, { r: 0.04, uv: 1 }); for (const dy of [0.2, h - 0.2]) k.box(w + 0.04, 0.1, d + 0.04, cache(T, 'woodD', () => new T.MeshStandardMaterial({ color: '#8a6040', roughness: 0.9 })), x, y + dy, z, { r: 0.01 }); }
    for (let i = 0; i < 12; i++) { const x = -5.8 - (i % 4) * 0.66, z = -4.0 + Math.floor(i / 4) * 0.66, yy = deckY(x); k.cyl(0.3, 0.3, 0.9, i % 3 ? M.red : M.blue, x, yy + 0.45, z, { seg: 16 }); k.cyl(0.31, 0.31, 0.04, M.dark, x, yy + 0.6, z, { seg: 16 }); }
    for (let i = 0; i < 5; i++) k.box(5.2, 0.16, 1.6, M.wood, -18.6, deckY(-18.6) + 0.08 + i * 0.17, -3.6, { r: 0.01, uv: 1 }); for (const dx of [-2.2, 0, 2.2]) k.box(0.1, 0.9, 1.7, M.dark, -18.6 + dx, deckY(-18.6) + 0.45, -3.6, { r: 0 });
    { const g = k.group(-30.5, deckY(-30.5), 2.4, 0.1); for (const zs of [-1, 1]) k.tube([[-1.4, 0.05, zs * 0.5], [1.2, 0.05, zs * 0.5], [1.5, 0.3, zs * 0.5]], 0.05, M.wood, { p: g, segs: 8 }); k.box(2.6, 0.08, 1.1, M.wood, 0, 0.4, 0, { p: g, r: 0.02 }); for (const dx of [-1, 0, 1]) for (const zs of [-1, 1]) k.box(0.06, 0.35, 0.06, M.wood, dx, 0.22, zs * 0.5, { p: g, r: 0 }); }
    for (const [x, z] of [[-9, 4.4], [9, -4.4], [26, 3.2]]) { const g = k.group(x, deckY(x) + 1.0, z, 0); const lr = k.mesh(new T.TorusGeometry(0.35, 0.09, 8, 20), M.orange, 0, 0, 0, { p: g, ink: 'none' }); void lr; } }
  // waterline foam ring
  { const tex = K.foamTex(T, 4); tex.repeat.set(16, 1); const pts = [], uv = [], idx = [], nx = 90;
    for (let i = 0; i <= nx; i++) { const th = i / nx * TAU, x = Math.cos(th) * (L / 2 + 0.6), sgn = Math.sin(th) >= 0 ? 1 : -1, w = Math.max(hb(Math.max(-L / 2 + 0.01, Math.min(L / 2 - 0.01, x))) * 0.98, 0.3), [sx] = sec(x, sOf(x, 0));
      for (const [d, v] of [[0.0, 0], [1.4, 1]]) { pts.push(sx + Math.cos(th) * d, 0.04, sgn * (w + d)); uv.push(i / nx, v); } }
    for (let i = 0; i < nx; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const fm = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.9, side: T.DoubleSide })); fm.userData.inkClass = 'hidden'; fm.userData.keep = true; fm.renderOrder = 2; root.add(fm); skipTone.push(fm); UPD.push((t) => { tex.offset.x = t * 0.02; }); }
  // optional bay ice along the +z side, a timber ramp from the deck down to it
  const rampX = -13, rampTop = V(rampX, deckY(rampX) + 0.05, sec(rampX, 0)[2] - 0.3); let rampFoot = null;
  if (o.ice) { const ez = B / 2 + 2.2, sp = new T.Shape(), rr = K.rng(3); sp.moveTo(-160, 260); sp.lineTo(160, 260); let px = 160; sp.lineTo(160, ez); while (px > -160) { px -= 3 + rr() * 5; sp.lineTo(px, ez + (rr() - 0.5) * 1.4); }
    const g = new T.ExtrudeGeometry(sp, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.25, bevelSegments: 1, curveSegments: 4 }); g.rotateX(Math.PI / 2); g.translate(0, 0.6, 0);
    k.mesh(g, M.snow, 0, 0, 0, { uv: 6, cls: 'silhouette' }); const ir = K.rng(8);
    for (let i = 0; i < 40; i++) { const x = -80 + ir() * 160, z = ez + 4 + ir() * 90, s = 0.6 + ir() * 2.2; k.mesh(new T.IcosahedronGeometry(s, 0), M.snow, x, 0.5 + s * 0.2, z, { s: [1.6, 0.45, 1], rot: [0, ir() * 3, 0], cls: 'silhouette' }); }
    for (let i = 0; i < 12; i++) { const x = -200 + i * 38 + ir() * 10, h = 14 + ir() * 10; k.box(40 + ir() * 20, h, 20, M.snow, x, h / 2, 170 + ir() * 20, { r: 1.5, uv: 6, cls: 'silhouette' }); }
    const rl = 9, fx = rampX - 1.2, fz = rampTop.z + Math.sqrt(rl * rl - (rampTop.y - 0.8) ** 2); rampFoot = V(fx, 0.8, fz); const rg = new T.Group(); root.add(rg);
    const d = rampFoot.clone().sub(rampTop), len = d.length(); rg.position.copy(rampTop).add(rampFoot).multiplyScalar(0.5); rg.lookAt(rampFoot.clone().add(new T.Vector3(0, 0, 0))); rg.rotateY(0); const kr = makeKit(T, rg);
    kr.box(4.2, 0.3, len, M.wood, 0, 0, 0, { r: 0.03, uv: 1 }); for (const s of [-1, 1]) kr.box(0.35, 0.45, len, cache(T, 'woodD', () => null), s * 2.0, 0.1, 0, { r: 0.03 }); for (let i = 0; i < 9; i++) kr.box(4.3, 0.08, 0.18, cache(T, 'woodD', () => null), 0, 0.18, -len / 2 + 0.5 + i * (len - 1) / 8, { r: 0.01 }); }
  if (o.merge !== false) mergeStatic(T, root);
  const xw = xd1 - 2.6, yW = yD + H1 + 0.18;
  root.userData = { kind: 'northStar', deckY, halfBeam: hb, update: (t) => UPD.forEach(f => f(t)), skipTone,
    marks: { rampTop, rampFoot, bridge: V(xw + 1.3, yW + 0.1, 0.4), wing: V(xw + 0.8, yW + 0.14, B / 2 - 1.0), deck: V(-24, deckY(-24), 0), bow: V(L / 2 - 4, deckY(L / 2 - 4), 0),
      crew: [V(-20, deckY(-20), 1.8), V(-15, deckY(-15), 3.6), V(-11, deckY(-11), 3.8), V(xw + 0.6, yW + 0.14, B / 2 - 1.8)] },
    cams: { wide: { p: V(46, 12, -56), l: V(-2, 7, 0) }, side: { p: V(-4, 5, -100), l: V(-4, 9.5, 0) }, ramp: { p: V(-2, 2.4, 26), l: V(-13, 4.4, 6) },
      bridge: { p: V(xw - 1.0, yW + 1.7, -1.0), l: V(xw + 3, yW + 1.5, 0.8) }, deck: { p: V(-31, deckY(-31) + 2.0, -3.2), l: V(-8, deckY(-8) + 3, 1) }, bow: { p: V(L / 2 + 16, 3, 12), l: V(L / 2 - 8, 6, 0) } } };
  return root;
}

// ================================================================ 4. ICY HILL (modern suburban winter street) ===========
// Street along x climbing toward +x (about 16 deg between x -12 and 12), road 7 m centred z = 0, pavements both sides,
// houses on the far side (z < 0) stepped up the hill, snow on everything, glossy ice patches on the far pavement and road.
export async function icyHill(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'icyHill'; const k = makeKit(T, root), r = K.rng(o.seed ?? 12), UPD = [], skipTone = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const RW = 7, PW = 2.4, X0 = -12, X1 = 12, RISE = o.rise ?? 6.8;
  const heightAt = (x) => { const t = (x - X0) / (X1 - X0); const sm = (v) => v <= 0 ? 0 : v >= 1 ? 1 : v; const a = 0.12;   // soft ends
    if (t < -a) return 0; if (t > 1 + a) return RISE; const q = sm((t + a) / (1 + 2 * a)); return RISE * (q * q * (3 - 2 * q) * 0.35 + q * 0.65); };
  const slopeAt = (x) => (heightAt(x + 0.05) - heightAt(x - 0.05)) / 0.1;
  // strip along x following the hill: (z0, z1, yOff, mat, tile)
  const strip = (z0, z1, yOff, mat, tile = 4, xa = -70, xb = 70, n = 140) => { const g = new T.PlaneGeometry(xb - xa, z1 - z0, n, 1).rotateX(-Math.PI / 2), p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (xa + xb) / 2; p.setX(i, x); p.setZ(i, p.getZ(i) + (z0 + z1) / 2); p.setY(i, heightAt(x) + yOff); uv[i * 2] = x / tile; uv[i * 2 + 1] = p.getZ(i) / tile; }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.computeVertexNormals(); return k.mesh(g, mat, 0, 0, 0, { cast: false, ink: 'none', cls: 'silhouette' }); };
  const asph = cache(T, 'asphW', () => { const t = K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(3), base = '#8a8e98'; x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, rr, 60, [sh(base, 0.86), sh(base, 1.12), 'rgb(220,230,245)'], 0.08, 0.2, 30, 160);
    for (let i = 0; i < 5000; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(70,72,80,.35)' : 'rgba(230,235,245,.4)'; x.fillRect(rr() * w, rr() * h, 2, 2); }
    for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(240,246,255,.55)'; x.lineWidth = 14 + rr() * 10; x.beginPath(); const y = rr() * h; x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + 20, w * 0.6, y - 20, w, y); x.stroke(); } }, { strength: 1.4 }); return new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: NS(), roughness: 0.75 }); });
  strip(-RW / 2, RW / 2, 0, asph, 5); strip(-RW / 2 - PW - 0.25, -RW / 2 - 0.25, 0.16, cache(T, 'paveW', () => new T.MeshStandardMaterial({ ...concreteTex(T, '#cfd6e0'), normalScale: NS(), roughness: 0.8 })), 2.4);
  strip(RW / 2 + 0.25, RW / 2 + PW + 0.25, 0.16, cache(T, 'paveW', () => null), 2.4); strip(-60, -RW / 2 - PW - 0.25, 0.2, M.snow, 5); strip(RW / 2 + PW + 0.25, 40, 0.2, M.snow, 5);
  // kerbs (segments following the slope) and centre line
  for (let x = -70; x < 70; x += 1) { const y0 = heightAt(x), y1 = heightAt(x + 1), ang = Math.atan2(y1 - y0, 1); for (const s of [-1, 1]) { const m = k.box(1.02, 0.2, 0.25, cache(T, 'kerbW', () => new T.MeshStandardMaterial({ color: '#dfe4ea', roughness: 0.7 })), x + 0.5, (y0 + y1) / 2 + 0.08, s * (RW / 2 + 0.12), { r: 0.03 }); m.rotation.z = ang; }
    if (Math.floor(x) % 4 === 0) { const m = k.box(2.0, 0.012, 0.14, cache(T, 'lineY', () => new T.MeshStandardMaterial({ color: '#f2c24a', roughness: 0.6 })), x + 1, (y0 + y1) / 2 + 0.01, 0, { r: 0, cast: false, ink: 'none' }); m.rotation.z = ang; } }
  // ice patches: glossy irregular sheets lying on the slope
  const ice = (x, z, w, d, seed) => { const ir = K.rng(seed), sp = new T.Shape(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, rr = 0.75 + ir() * 0.35; sp.lineTo(Math.cos(a) * w / 2 * rr, Math.sin(a) * d / 2 * rr); } sp.closePath();
    const g = new T.ShapeGeometry(sp, 6).rotateX(-Math.PI / 2), p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const xx = p.getX(i) + x; p.setY(i, heightAt(xx) - heightAt(x)); uv[i * 2] = xx / 3; uv[i * 2 + 1] = p.getZ(i) / 3; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.computeVertexNormals();
    return k.mesh(g, M.ice, x, heightAt(x) + (Math.abs(z) > RW / 2 ? 0.175 : 0.015), z, { cast: false, ink: 'none' }); };
  const zP = -(RW / 2 + 0.25 + PW / 2);
  for (const [x, w] of [[-8, 3], [-4.2, 3.6], [-0.2, 4.2], [4, 3.4], [8, 3]]) ice(x, zP + (r() - 0.5) * 0.3, w, PW * 0.85, Math.round(x * 7 + 50));
  for (const [x, z, w, d] of [[-6, -1.6, 5, 2.4], [1, 1.2, 6, 2.8], [6, -1.2, 4, 2.0], [-1, -2.0, 3, 1.4]]) ice(x, z, w, d, Math.round(x * 3 + z * 11 + 80));
  // snowbanks along both kerbs (lumpy, ploughed), with a shovel and a sled
  for (const s of [-1, 1]) for (let x = -60; x < 60; x += 1.1 + r() * 0.6) { if (s < 0 && Math.abs(x - 4.5) < 1.3) continue; const sz = 0.22 + r() * 0.2; k.mesh(new T.IcosahedronGeometry(sz, 1), M.snow, x, heightAt(x) + 0.16 + sz * 0.2, s * (RW / 2 + 0.5 + r() * 0.15), { s: [1.8, 0.6, 1.0], cls: 'silhouette' }); }
  { const x = -14, z = RW / 2 + 0.6, y = heightAt(x); const g = k.group(x, y + 0.4, z, 0.3); k.cyl(0.025, 0.025, 1.2, M.wood, 0, 0.5, 0, { p: g, rot: [0, 0, 0.35], seg: 6 }); k.box(0.36, 0.42, 0.04, M.red, 0.22, -0.1, 0, { p: g, r: 0.03, rot: [0, 0, 0.35] }); }
  // houses on the far side, stepped up the hill: siding, snowy roofs, icicles, lit windows, wreaths, steps
  const houses = []; const cols = [M.sidA, M.sidB, M.sidC, M.sidD];
  for (let i = 0; i < 7; i++) { const x = -34 + i * 11.5 + (r() - 0.5) * 1.5, w = 8 + r() * 1.5, d = 7, h = 5.6 + r() * 0.8, base = heightAt(x - w / 2) + 0.2, z = -(RW / 2 + PW + 0.25 + 4.0 + d / 2); const g = k.group(x, base, z, 0); houses.push(g);
    const top = heightAt(x + w / 2) - base; k.box(w + 0.4, Math.max(0.6, top + 0.6), d + 0.4, M.concB, 0, Math.max(0.6, top + 0.6) / 2 - 0.4, 0, { p: g, r: 0.03, uv: 2 });
    const yb = Math.max(0, top); k.box(w, h, d, cols[i % 4], 0, yb + h / 2, 0, { p: g, r: 0.04, uv: 2.5 });
    const pr = new T.Shape(); pr.moveTo(-d / 2 - 0.6, 0); pr.lineTo(d / 2 + 0.6, 0); pr.lineTo(0, 2.8); pr.closePath(); const rf = k.ext(pr, w + 0.7, M.shingle, 0, yb + h, 0, { p: g, bevel: 0.05 }); rf.rotation.y = Math.PI / 2;
    const ang = Math.atan2(2.8, d / 2 + 0.6), sl = Math.hypot(2.8, d / 2 + 0.6); for (const s of [-1, 1]) { const sn = k.box(w + 0.9, 0.32, sl + 0.1, M.snow, 0, yb + h + 1.4 + 0.2, s * (d / 4 + 0.3), { p: g, r: 0.15, uv: 3, cls: 'silhouette' }); sn.rotation.x = s * ang; }
    for (let j = 0; j < 14; j++) { const ix = -w / 2 + 0.3 + j * (w - 0.6) / 13, il = 0.2 + r() * 0.5; k.mesh(new T.ConeGeometry(0.05, il, 6), cache(T, 'icicle', () => new T.MeshStandardMaterial({ color: '#d8eeff', roughness: 0.05, metalness: 0.1, envMapIntensity: 1.5 })), ix, yb + h - il / 2 - 0.02, d / 2 + 0.62, { p: g, rot: [Math.PI, 0, 0], ink: 'none' }); }
    k.box(0.7, 1.6, 0.7, M.brick, w * 0.3, yb + h + 2.0, -0.6, { p: g, r: 0.02, uv: 1.8 }); k.box(0.8, 0.22, 0.8, M.snow, w * 0.3, yb + h + 2.9, -0.6, { p: g, r: 0.08 });
    for (const [wx, wy] of [[-w / 4, 1.6], [-w / 4, 4.1], [w / 4, 4.1], [w / 4 + 0.9, 1.6]]) { k.box(1.3, 1.2, 0.1, M.white, wx, yb + wy, d / 2 + 0.03, { p: g, r: 0.02 }); k.box(1.1, 1.0, 0.06, r() < 0.5 ? M.glassWarm : M.glass, wx, yb + wy, d / 2 + 0.06, { p: g, r: 0.01 });
      k.box(0.06, 1.0, 0.08, M.white, wx, yb + wy, d / 2 + 0.08, { p: g, r: 0 }); k.box(1.5, 0.12, 0.3, M.white, wx, yb + wy - 0.66, d / 2 + 0.12, { p: g, r: 0.02 }); k.box(1.45, 0.08, 0.3, M.snow, wx, yb + wy - 0.56, d / 2 + 0.12, { p: g, r: 0.03 }); }
    const dx = w / 4 - 1.1; k.box(1.0, 2.1, 0.1, [M.red, M.greenP, M.blue, M.ironG][i % 4], dx, yb + 1.05, d / 2 + 0.04, { p: g, r: 0.02 }); k.mesh(new T.TorusGeometry(0.24, 0.08, 8, 18), M.ironG, dx, yb + 1.55, d / 2 + 0.16, { p: g, ink: 'none' }); k.sph(0.06, M.red, dx, yb + 1.33, d / 2 + 0.2, { p: g });
    for (let st = 0; st < 3; st++) k.box(1.6, 0.2, 0.4, M.concB, dx, yb - 0.1 - st * 0.2, d / 2 + 0.3 + st * 0.4, { p: g, r: 0.02 });
    // garage on alternate houses
    if (i % 2) { k.box(3.8, 3.0, 6, cols[(i + 1) % 4], w / 2 + 1.9, yb + 1.5 - 0.3, 0.5, { p: g, r: 0.03, uv: 2.5 }); k.box(3.0, 2.2, 0.08, M.white, w / 2 + 1.9, yb + 0.9, 3.52, { p: g, r: 0.02 }); for (let q = 0; q < 4; q++) k.box(2.9, 0.03, 0.04, cache(T, 'gline', () => new T.MeshStandardMaterial({ color: '#c8c4bc' })), w / 2 + 1.9, yb + 0.2 + q * 0.55, 3.57, { p: g, r: 0, ink: 'none' });
      k.box(4.2, 0.4, 6.4, M.snow, w / 2 + 1.9, yb + 2.9, 0.5, { p: g, r: 0.15 }); } }
  // front gardens: snow drifts, low hedges with snow caps, evergreens dusted with snow, a snowman
  const fir = (x, z, h) => { const y = heightAt(x) + 0.15, g = k.group(x, y, z, r() * TAU); k.cyl(0.14, 0.2, h * 0.25, M.bark, 0, h * 0.12, 0, { p: g, seg: 8 });
    for (let i = 0; i < 4; i++) { const t = i / 4, rr = h * 0.32 * (1 - t * 0.7), yy = h * (0.22 + t * 0.2); k.mesh(new T.ConeGeometry(rr, h * 0.36, 9, 1), cache(T, 'fir', () => new T.MeshStandardMaterial({ color: '#2f6a4a', roughness: 0.9 })), 0, yy + h * 0.18, 0, { p: g });
      k.mesh(new T.ConeGeometry(rr * 0.82, h * 0.16, 9, 1), M.snow, 0, yy + h * 0.31, 0, { p: g }); } };
  for (const [x, z, h] of [[-30, -7.8, 5], [-18, -8.0, 6], [-5, -7.6, 4.5], [14, -8.2, 6.5], [26, -7.8, 5], [-24, 8, 7], [-6, 9, 6], [10, 8.5, 7.5], [22, 9.5, 6], [36, 8, 7], [-40, 9, 6]]) fir(x, z, h);
  for (let i = 0; i < 9; i++) { const x = -40 + i * 9.5 + r() * 2, y = heightAt(x) + 0.2, z = -(RW / 2 + PW + 1.2); k.box(2.6, 0.8, 0.9, M.ironG, x, y + 0.4, z, { r: 0.25 }); k.box(2.7, 0.25, 1.0, M.snow, x, y + 0.88, z, { r: 0.12 }); }
  const SM = V(o.snowmanX ?? -7.2, 0, -(RW / 2 + PW + 2.4)); SM.y = heightAt(SM.x) + 0.2;
  { const g = k.group(SM.x, SM.y, SM.z, 0.3); k.sph(0.62, M.snow, 0, 0.55, 0, { seg: 22, seg2: 16, cls: 'silhouette' }); k.sph(0.45, M.snow, 0, 1.38, 0, { seg: 22, seg2: 16, cls: 'silhouette' }); k.sph(0.32, M.snow, 0, 2.0, 0, { seg: 22, seg2: 16, cls: 'silhouette' });
    for (const s of [-1, 1]) k.sph(0.045, M.coal, s * 0.11, 2.08, 0.29, { seg: 8, seg2: 6 }); for (let i = 0; i < 5; i++) k.sph(0.035, M.coal, (i - 2) * 0.06, 1.88 - Math.abs(i - 2) * 0.025, 0.3, { seg: 6, seg2: 4 }); for (const y of [1.25, 1.45, 1.65]) k.sph(0.05, M.coal, 0, y, 0.44, { seg: 8, seg2: 6 });
    k.mesh(new T.ConeGeometry(0.06, 0.35, 10), M.orange, 0, 2.0, 0.45, { p: g, rot: [Math.PI / 2, 0, 0] }); k.mesh(new T.TorusGeometry(0.33, 0.09, 8, 20), M.red, 0, 1.74, 0, { p: g, rot: [Math.PI / 2, 0, 0], ink: 'none' }); k.box(0.16, 0.5, 0.05, M.red, 0.18, 1.5, 0.3, { p: g, r: 0.02, rot: [0, 0, 0.2] });
    k.cyl(0.26, 0.26, 0.06, M.black, 0, 2.26, 0, { p: g, seg: 18 }); k.cyl(0.18, 0.18, 0.34, M.black, 0, 2.44, 0, { p: g, seg: 18 }); k.cyl(0.185, 0.185, 0.07, M.red, 0, 2.33, 0, { p: g, seg: 18 });
    for (const s of [-1, 1]) { k.tube([[s * 0.4, 1.45, 0], [s * 0.75, 1.65, 0.05], [s * 1.0, 1.9, 0]], 0.025, M.bark, { p: g, segs: 6 }); k.tube([[s * 0.8, 1.7, 0.03], [s * 0.92, 1.66, 0.12]], 0.015, M.bark, { p: g, segs: 3 }); } }
  // parked modern car (snow on the roof) at the kerb near the bottom, a street lamp, fire hydrant, mailbox, bins
  let carMark = V(-17, 0, RW / 2 - 1.1); carMark.y = heightAt(carMark.x);
  try { const MOD = await import('./modern.js'); const c = MOD.car(T, { color: '#2f6ab8', seed: 5 }); c.position.copy(carMark); c.rotation.z = Math.atan(slopeAt(carMark.x)); root.add(c); c.userData.keep = true;
    const bb = new T.Box3().setFromObject(c), top = bb.max.y; k.box(1.7, 0.18, 1.4, M.snow, carMark.x - 0.45, top + 0.02, carMark.z, { r: 0.08, cls: 'silhouette' }); k.box(1.4, 0.12, 1.5, M.snow, carMark.x + 1.35, top - 0.55, carMark.z, { r: 0.06, rot: [0, 0, -0.05] }); } catch (e) { /* no car */ }
  for (const x of [-22, 4, 26]) { const g = k.group(x, heightAt(x) + 0.16, RW / 2 + 0.7, Math.PI); k.cyl(0.08, 0.11, 6.4, M.dark, 0, 3.2, 0, { p: g, seg: 10 }); k.tube([[0, 6.3, 0], [0, 6.6, 0.4], [0, 6.5, 1.3]], 0.06, M.dark, { p: g, segs: 10 }); k.box(0.6, 0.2, 0.34, M.dark, 0, 6.4, 1.4, { p: g, r: 0.06 }); k.box(0.48, 0.05, 0.26, M.lampGlass, 0, 6.28, 1.4, { p: g, r: 0.01 }); k.box(0.65, 0.12, 0.4, M.snow, 0, 6.55, 1.4, { p: g, r: 0.05 }); }
  { const x = 9.5, g = k.group(x, heightAt(x) + 0.16, -(RW / 2 + 0.7), 0); k.cyl(0.17, 0.2, 0.6, M.red, 0, 0.3, 0, { p: g, seg: 14 }); k.sph(0.18, M.red, 0, 0.62, 0, { p: g }); for (const s of [-1, 1]) k.cyl(0.07, 0.07, 0.18, M.red, s * 0.2, 0.42, 0, { p: g, rot: [0, 0, Math.PI / 2], seg: 10 }); k.mesh(new T.SphereGeometry(0.2, 12, 6, 0, TAU, 0, Math.PI / 2), M.snow, 0, 0.72, 0, { p: g, s: [1, 0.6, 1] }); }
  { const x = -11, g = k.group(x, heightAt(x) + 0.16, -(RW / 2 + PW + 0.1), 0); k.box(0.1, 1.1, 0.1, M.wood, 0, 0.55, 0, { p: g, r: 0.01 }); k.box(0.45, 0.4, 0.7, M.dark, 0, 1.25, 0, { p: g, r: 0.15 }); k.box(0.5, 0.12, 0.75, M.snow, 0, 1.48, 0, { p: g, r: 0.05 }); }
  // background: houses further up and down the street, distant snowy hills
  for (let i = 0; i < 12; i++) { const x = -70 + i * 13, z = 22 + r() * 6, base = heightAt(Math.max(-60, Math.min(60, x))), h = 5 + r() * 2; k.box(8, h, 7, cols[i % 4], x, base + h / 2, z, { r: 0.04, uv: 2.5 }); const pr = new T.Shape(); pr.moveTo(-4.1, 0); pr.lineTo(4.1, 0); pr.lineTo(0, 2.6); pr.closePath(); const rf = k.ext(pr, 8.6, M.snow, x, base + h, z, { bevel: 0.08 }); rf.rotation.y = Math.PI / 2; }
  for (let i = 0; i < 9; i++) { const x = -200 + i * 50, z = -120 - r() * 60, s = 30 + r() * 30; k.mesh(new T.SphereGeometry(s, 24, 12, 0, TAU, 0, Math.PI / 2), M.snow, x, -s * 0.35, z, { s: [1.6, 0.6, 1], cls: 'silhouette' }); for (let j = 0; j < 6; j++) fir(x - s * 0.6 + j * s * 0.25, z + s * 0.5, 8); }
  if (o.merge !== false) mergeStatic(T, root);
  // gentle snowfall (points, ink hidden)
  if (o.snowfall !== false) { const n = 900, pos = new Float32Array(n * 3), sr = K.rng(77); for (let i = 0; i < n; i++) { pos[i * 3] = -25 + sr() * 50; pos[i * 3 + 1] = sr() * 16; pos[i * 3 + 2] = -14 + sr() * 30; }
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); const tx = new T.CanvasTexture(c);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); const pts = new T.Points(g, new T.PointsMaterial({ size: 0.09, map: tx, transparent: true, depthWrite: false, color: '#ffffff' })); pts.userData.inkClass = 'hidden'; root.add(pts); skipTone.push(pts);
    const p0 = pos.slice(); UPD.push((t) => { const a = g.attributes.position; for (let i = 0; i < n; i++) { let y = p0[i * 3 + 1] - t * 0.9; y = ((y % 16) + 16) % 16; a.setY(i, y + heightAt(p0[i * 3]) * 0.6); a.setX(i, p0[i * 3] + Math.sin(t * 0.6 + i) * 0.3); } a.needsUpdate = true; }); }
  const bottom = V(-10, heightAt(-10) + 0.16, zP), top = V(10, heightAt(10) + 0.16, zP), slip = V(-0.2, heightAt(-0.2) + 0.175, zP);
  const ym = heightAt(0);
  root.userData = { kind: 'icyHill', heightAt, slopeAt, upDir: new T.Vector3(1, slopeAt(0), 0).normalize(), update: (t) => UPD.forEach(f => f(t)), skipTone,
    marks: { bottom, top, slip, car: carMark, snowman: SM },
    cams: { side: { p: V(1.5, ym + 2.6, 14.5), l: V(0, ym + 1.3, zP) }, bottom: { p: V(-17, heightAt(-17) + 0.9, zP + 3.5), l: V(-2, heightAt(-2) + 1.2, zP) }, top: { p: V(16, heightAt(16) + 2.4, zP + 3.2), l: V(-2, heightAt(-2) + 0.6, zP) },
      wide: { p: V(-4, ym + 9, 26), l: V(0, ym + 1.5, -4) }, feet: { p: V(-1.6, slip.y + 0.45, zP + 2.2), l: V(-0.2, slip.y + 0.15, zP) } } };
  return root;
}
