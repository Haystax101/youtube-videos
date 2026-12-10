// 1939 Boston City Hospital sets, cast specs and props for the Ricks look (ep 033 "this surgeon gave himself scurvy on
// purpose"). Same kit as hospital.js / piano.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled
// shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up,
// floor y = 0, people face +z, the camera side (+z) has no wall. Bright and warm: creamy tiles, mint, warm wood, sunny
// windows (never grey). Every update / set is a pure function of its arguments (frames render out of order).
//
//   import * as CL from '../../prototypes/ricks-look/clinic1939.js';
//   Sets (each a Group; userData { indoor, light, sunDir, lamps, skipTone, fog, noClouds, update(t, s), marks, cams }):
//     CL.exterior(T)     OUTDOOR (env 'day'): the hospital front: red brick wings with stone trim and sash windows, a
//                        limestone portico (columns, pediment, BOSTON CITY HOSPITAL frieze, steps, green doors), the
//                        copper-green dome, lawns, hedges and trees, iron lamps, a red 1930s sedan at the kerb.
//                        marks: door (top step), walkL / walkR (pavement ends), car. cams: wide.
//     CL.doctorsRoom(T)  INDOOR: wood wainscot and cream plaster, a big blackboard (SCURVY = NO VITAMIN C / WOUND
//                        HEALING ?), a sunny window with a radiator, bookshelf, wall clock, an oak desk (banker's lamp,
//                        candlestick phone, papers), an exam couch with a white sheet, coat stand, fern.
//                        marks: board (standing spot in front of the board), boardC (board centre), desk (desk centre
//                        floor), deskSeat (chair behind the desk, seat 0.47), couch (exam couch seat spot, seat 0.66),
//                        easel (free floor for the food chart), window. cams: front, board, desk, couch.
//     CL.cafeteria(T)    INDOOR: mint tile and cream walls, a steel counter with food pans, pies, an urn and an
//                        orange-juice jug under a menu board, checked tables with bentwood chairs, ceiling fans
//                        (spin in update), pendant lamps, a big sunny window.
//                        marks: table (= t1), t1 / t2 (table centres on the floor, top 0.76), seat1a / seat1b / seat2a (chairs behind
//                        the tables, facing +z, seat 0.47), counter, behind1 (standing spot behind seat1a/1b).
//     CL.lab(T)          INDOOR: wooden benches with drawers, bottles, flasks, test-tube racks, a brass microscope, a
//                        big wall gauge VITAMIN C IN BLOOD (userData.gauge.set(v 0..1)), shelves, a sunny window.
//                        marks: island (island bench top centre), behind (standing behind the island, facing +z),
//                        gauge (gauge centre), nurse / you2 (standing spots by the gauge). userData.gaugeSet(v) moves the needle.
//     CL.theatre1939(T)  INDOOR: cream and mint tiles, a tall sunny window, one big dome lamp, a cast-iron operating
//                        table (along z, head end -z), a Boyle anaesthesia machine, enamel basins and a trolley, a
//                        glass instrument cabinet, wall clock, a round stool for the back-cut scene.
//                        marks: table (mattress top centre), head, surgL / surgR (either side of the table, facing +z),
//                        stool (stool seat spot, seat 0.6), behind (colleague behind the stool), mirror (foot of the
//                        wall mirror), mirrorC (mirror centre).
//     CL.fatigueLab(T)   INDOOR: the Harvard Fatigue Lab treadmill (belt along z, runner faces +z, belt scrolls in
//                        update(t, s, { belt: speed m/s })), a blue mat behind it, a wall of dials and a kymograph drum,
//                        rubber gas bags, a hose pole, a graph chalkboard.
//                        marks: belt (runner's foot spot on the belt), mat (mat top centre), sci (scientist spot),
//                        hose (top of the hose pole). userData.beltY.
//   Cast specs (makeSticky(THREE, spec)):  youSpec(o) (young surgeon: slicked dark hair, white coat), colleagueSpec,
//     nurseSpec (white dress, use nurseCap), doc1Spec (grey hair, moustache), doc2Spec (head mirror drawn on), teen1Spec
//     (lanky boy, sweater vest), teen2Spec (girl, bob, red cardigan), patientSpec, tiredSpec(base) (dark eye rings).
//   Fits (call once after makeSticky; they parent to the figure): bowTie(T).fit(c), nurseCap(T).fit(c),
//     mouthpiece(T).fit(c).
//   Props: fruitBowl (userData.fruits: [{ m, home }]), bin, vitJar, foodChart (userData.set(k 0..1) draws the red X),
//     tray (crackers, cheese, eggs, chocolate bars), ojGlass, testTube, scalpel, backCut (userData.set(state 0 fresh ..
//     1 healed, gap 0..1)), roughArm (userData.set(rough 0..1)), leg (a propped-up straight leg; userData.set(dots 0..1, rough 0..1)), clipboard,
//     form (a sign-up sheet with a pen), hose (userData.set(a, b, sag)), drape.

import * as K from './kit.js';
import { makeKit, mergeStatic, plasterTex } from './interiors.js';
import * as PER from './period.js';
import * as HO from './hospital.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
export const label = labelSprite;
export { inkShield };

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const fract = (x) => x - Math.floor(x);
const INKC = '#17121c';
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const FONT = (s, w = 800) => `${w} ${s}px Poppins, "Arial Black", sans-serif`;
const CHALK = (s) => `700 ${s}px "Comic Sans MS", "Chalkboard", Poppins, sans-serif`;

// ---------------------------------------------------------------- textures -----------------------------------------
function tileTex(T, base, seed, o = {}) { const n = o.n ?? 8; return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), s = w / n;
  x.fillStyle = o.grout || sh(base, 0.86); x.fillRect(0, 0, w, h); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 0.95 + r() * 0.1; x.fillStyle = sh(base, v); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    const g = x.createLinearGradient(i * s, j * s, i * s + s, j * s + s); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    hx.fillStyle = '#a8a8a8'; hx.fillRect(i * s + 4, j * s + 4, s - 8, s - 8); } }, { strength: 1.3 }); }
function checkTex(T, a, b, seed = 3) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = sh((i + j) % 2 ? a : b, 0.95 + r() * 0.08); x.fillRect(i * s, j * s, s, s); }
  K.blotch(x, w, h, r, 40, [sh(a, 0.9), sh(b, 1.06)], 0.03, 0.06, 20, 80); x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 2; for (let u = 0; u <= w; u += s) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); x.beginPath(); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); hx.fillStyle = '#707070'; hx.fillRect(u - 1, 0, 2, h); hx.fillRect(0, u - 1, w, 2); } }, { strength: 0.6 }); }
function brickTex(T, base = '#c4553a') { return cache(T, 'cbrick' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(11), rows = 16, ch = h / rows, bw = w / 6;
  x.fillStyle = '#e8dcc4'; x.fillRect(0, 0, w, h); hx.fillStyle = '#4a4a4a'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { const ox = (j % 2) * bw / 2, X0 = i * bw + ox + 3, Y0 = j * ch + 3, bw2 = bw - 6, bh = ch - 6; const v = 0.86 + r() * 0.26;
    x.fillStyle = sh(base, v, r() < 0.15 ? -18 : 0); x.fillRect(X0, Y0, bw2, bh); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(X0, Y0, bw2, 4); x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(X0, Y0 + bh - 4, bw2, 4);
    hx.fillStyle = '#b0b0b0'; hx.fillRect(X0 + 1, Y0 + 1, bw2 - 2, bh - 2); } }, { strength: 1.6 })); }
function stoneTex(T, base = '#f0e2c2') { return cache(T, 'cstone' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 70, [sh(base, 0.9), sh(base, 1.05)], 0.05, 0.1, 10, 60); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '90,70,50' : '255,255,255'},.07)`; x.fillRect(r() * w, r() * h, 2, 2); }
  x.strokeStyle = rgba(sh(base, 0.7), 0.55); x.lineWidth = 3; for (let v = 0; v <= h; v += h / 4) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); hx.fillStyle = '#606060'; hx.fillRect(0, v - 2, w, 4); }
  for (let j = 0; j < 4; j++) for (let u = (j % 2) * w / 4; u < w; u += w / 2) { x.beginPath(); x.moveTo(u, j * h / 4); x.lineTo(u, (j + 1) * h / 4); x.stroke(); hx.fillRect(u - 2, j * h / 4, 4, h / 4); } }, { strength: 1.0 })); }
function clothTex(T, base, seed, o = {}) { return cache(T, 'ccloth' + base + seed + (o.check || ''), () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  if (o.check) { const n = 8, s = w / n; x.fillStyle = rgba(sh(o.check, 1), 0.55); for (let i = 0; i < n; i += 2) { x.fillRect(i * s, 0, s, h); x.fillRect(0, i * s, w, s); } x.fillStyle = o.check; for (let i = 0; i < n; i += 2) for (let j = 0; j < n; j += 2) x.fillRect(i * s, j * s, s, s); }
  K.blotch(x, w, h, r, 40, [sh(base, 0.9), sh(base, 1.06)], 0.04, 0.08, 20, 80); for (let i = 0; i < 2000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.04)`; x.fillRect(r() * w, r() * h, 3, 1); } }, { strength: 0.8 })); }
// window view: blue sky, puffy clouds, a brick block, trees (day)
function viewTex(T, kind = 'a') { return cache(T, 'cview' + kind, () => canvasTex(T, 768, 1024, (x, w, h) => { const r = K.rng(kind === 'a' ? 3 : 9);
  const g = x.createLinearGradient(0, 0, 0, h * 0.7); g.addColorStop(0, '#3f8ae0'); g.addColorStop(1, '#cfeaff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.95)'; for (const [cx, cy, s] of [[160, 160, 1.1], [560, 110, 1.3], [420, 300, 0.8]]) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx + (i - 2) * 44 * s, cy + Math.abs(i - 2) * 9 * s, (48 - Math.abs(i - 2) * 10) * s, 0, TAU); x.fill(); }
  // brick block across the street
  const by = h * (kind === 'a' ? 0.42 : 0.5); x.fillStyle = '#c4553a'; x.fillRect(w * 0.05, by, w * 0.6, h - by); x.strokeStyle = INKC; x.lineWidth = 5; x.strokeRect(w * 0.05, by, w * 0.6, h - by);
  x.fillStyle = '#f0e2c2'; x.fillRect(w * 0.03, by - 18, w * 0.64, 22); for (let yy = by + 40; yy < h - 60; yy += 120) for (let xx = w * 0.1; xx < w * 0.6; xx += 95) { x.fillStyle = '#f6f0e4'; x.fillRect(xx - 4, yy - 4, 56, 84); x.fillStyle = '#5a9ad8'; x.fillRect(xx, yy, 48, 76); x.fillStyle = '#f6f0e4'; x.fillRect(xx, yy + 36, 48, 4); }
  // trees
  for (let i = 0; i < 7; i++) { const u = w * (0.55 + r() * 0.5), v = h * (0.62 + r() * 0.15), s = 60 + r() * 50; x.fillStyle = '#6a4a2a'; x.fillRect(u - 6, v, 12, 140); x.fillStyle = ['#3f9a3a', '#5ab83a', '#2f8a3a'][i % 3]; x.beginPath(); x.arc(u, v, s, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 4; x.stroke(); }
  x.fillStyle = '#7ac04a'; x.fillRect(0, h * 0.88, w, h * 0.12); })); }
function chalkTex(T, kind) { return cache(T, 'chalk' + kind, () => canvasTex(T, 1024, 460, (x, w, h) => { const r = K.rng(7);
  x.fillStyle = '#2f5a44'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; x.beginPath(); x.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, r(), 0, TAU); x.fill(); }
  x.fillStyle = '#fbf8ee'; x.strokeStyle = '#fbf8ee'; x.lineWidth = 6; x.textBaseline = 'middle';
  if (kind === 'docs') { x.font = CHALK(96); x.fillText('SCURVY', 60, 90); x.font = CHALK(74); x.fillText('= NO VITAMIN C', 60, 200);
    x.strokeStyle = '#ffd84a'; x.lineWidth = 8; x.beginPath(); x.ellipse(330, 200, 300, 62, 0, 0, TAU); x.stroke();
    x.fillStyle = '#ff9aa8'; x.font = CHALK(68); x.fillText('WOUND HEALING ?', 60, 330); x.fillStyle = '#fbf8ee'; x.font = CHALK(140); x.fillText('?', 690, 330);
    // an orange and a little wound doodle
    x.strokeStyle = '#ffb347'; x.lineWidth = 7; x.beginPath(); x.arc(860, 110, 62, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(860, 48); x.lineTo(875, 28); x.stroke();
    x.strokeStyle = '#fbf8ee'; x.lineWidth = 5; x.beginPath(); x.moveTo(820, 250); x.lineTo(960, 250); x.stroke(); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(830 + i * 24, 236); x.lineTo(840 + i * 24, 264); x.stroke(); } }
  else { x.font = CHALK(64); x.fillText('O2 USED', 40, 50); x.strokeStyle = '#fbf8ee'; x.lineWidth = 5; x.beginPath(); x.moveTo(60, 90); x.lineTo(60, 410); x.lineTo(980, 410); x.stroke();
    x.strokeStyle = '#ffd84a'; x.lineWidth = 8; x.beginPath(); for (let i = 0; i <= 40; i++) { const u = 60 + i * 23, v = 380 - 260 * (1 - Math.exp(-i / 9)) + Math.sin(i * 1.7) * 8; i ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke();
    x.strokeStyle = '#ff9aa8'; x.beginPath(); for (let i = 0; i <= 40; i++) { const u = 60 + i * 23, v = 390 - 120 * (i / 40) - 140 * Math.max(0, (i - 24) / 16) ** 2; i ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke();
    x.font = CHALK(54); x.fillStyle = '#fbf8ee'; x.fillText('MINUTES', 760, 440); } })); }
function signTex(T, text, o = {}) { return cache(T, 'csign' + text + (o.bg || '') + (o.fg || ''), () => canvasTex(T, o.w || 1024, o.h || 160, (x, w, h) => { if (o.bg) { x.fillStyle = o.bg; x.fillRect(0, 0, w, h); }
  x.font = o.font || FONT(o.size || 96); x.textAlign = 'center'; x.textBaseline = 'middle'; if (o.spacing) x.letterSpacing = o.spacing + 'px';
  if (o.shadow !== false) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillText(text, w / 2 + 3, h / 2 + 6); } x.fillStyle = o.fg || INKC; x.fillText(text, w / 2, h / 2 + 2); if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = 2; x.strokeText(text, w / 2, h / 2 + 2); } })); }
function menuTex(T) { return cache(T, 'cmenu', () => canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#2a2a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0b24a'; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20);
  x.textBaseline = 'middle'; x.fillStyle = '#ffd84a'; x.font = FONT(84); x.textAlign = 'center'; x.fillText('CAFETERIA', w / 2, 80);
  x.font = FONT(52, 700); const items = [['COFFEE', '5c'], ['ORANGE JUICE', '5c'], ['APPLE PIE', '10c'], ['MEAT LOAF', '25c']];
  items.forEach(([a, b], i) => { x.textAlign = 'left'; x.fillStyle = i === 1 ? '#ffae3a' : '#f6f2e6'; x.fillText(a, 80, 180 + i * 80); x.textAlign = 'right'; x.fillText(b, w - 80, 180 + i * 80);
    x.fillStyle = 'rgba(246,242,230,.35)'; for (let u = 520; u < w - 200; u += 22) x.fillRect(u, 180 + i * 80, 8, 6); }); })); }
function dialTex(T, kind) { return cache(T, 'cdial' + kind, () => canvasTex(T, 512, 512, (x, w, h) => { const c = w / 2; x.fillStyle = '#fff8e6'; x.beginPath(); x.arc(c, c, c - 6, 0, TAU); x.fill();
  const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
  if (kind === 'vitc') { x.lineWidth = 46; x.strokeStyle = '#ff3a30'; x.beginPath(); x.arc(c, c, c - 70, a0, a0 + (a1 - a0) * 0.18); x.stroke(); x.strokeStyle = '#ffd23a'; x.beginPath(); x.arc(c, c, c - 70, a0 + (a1 - a0) * 0.18, a0 + (a1 - a0) * 0.45); x.stroke(); x.strokeStyle = '#3fc06a'; x.beginPath(); x.arc(c, c, c - 70, a0 + (a1 - a0) * 0.45, a1); x.stroke(); }
  for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10, big = i % 5 === 0; x.strokeStyle = INKC; x.lineWidth = big ? 10 : 5; x.beginPath(); x.moveTo(c + Math.cos(a) * (c - 30), c + Math.sin(a) * (c - 30)); x.lineTo(c + Math.cos(a) * (c - (big ? 100 : 70)), c + Math.sin(a) * (c - (big ? 100 : 70))); x.stroke(); }
  x.fillStyle = INKC; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (kind === 'vitc') { x.font = FONT(96); x.fillText('0', c + Math.cos(a0) * (c - 150), c + Math.sin(a0) * (c - 150)); x.font = FONT(56); x.fillText('FULL', c + Math.cos(a1) * (c - 160) - 10, c + Math.sin(a1) * (c - 160));
    x.font = FONT(58); x.fillText('VITAMIN C', c, c + 120); x.font = FONT(38, 700); x.fillText('IN BLOOD', c, c + 176); }
  else { x.font = FONT(56); x.fillText(kind, c, c + 130); }
  x.strokeStyle = INKC; x.lineWidth = 10; x.beginPath(); x.arc(c, c, c - 8, 0, TAU); x.stroke(); })); }
function skinTex(T, o = {}) { const key = 'cskin' + (o.base || '') + (o.hair ? 'h' : '') + (o.back ? 'b' : ''); return cache(T, key, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(o.seed || 4), base = o.base || '#f2cfc2';
  x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(base, 0.94), sh(base, 1.04), '#f8b8b0'], 0.05, 0.1, 20, 90);
  if (o.back) { x.strokeStyle = rgba(sh(base, 0.78), 0.55); x.lineWidth = 10; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * 150, 120, 90, 120, s * 0.3, 0.2, 2.6); x.stroke(); } hx.fillStyle = '#606060'; hx.fillRect(w / 2 - 8, 0, 16, h); }
  if (o.hair) { x.strokeStyle = 'rgba(60,40,40,.75)'; x.lineWidth = 3; for (let i = 0; i < 140; i++) { const u = r() * w, v = r() * h, a = 1.2 + r() * 0.4; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(a) * 8, v - 8, u + Math.cos(a) * 16, v - 18); x.stroke(); } } }, { strength: 0.7 })); }
function roughTex(T) { return cache(T, 'crough', () => { const t = canvasTex(T, 512, 512, (x, w, h) => { const r = K.rng(21); x.clearRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const u = r() * w, v = r() * h, s = 3 + r() * 7; x.fillStyle = `rgba(${150 + r() * 40},${90 + r() * 30},${80 + r() * 20},.85)`; x.beginPath(); x.arc(u, v, s, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,240,230,.7)'; x.beginPath(); x.arc(u - s * 0.3, v - s * 0.3, s * 0.4, 0, TAU); x.fill(); }
  x.strokeStyle = 'rgba(120,70,70,.5)'; x.lineWidth = 2; for (let i = 0; i < 160; i++) { const u = r() * w, v = r() * h; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 10 + r() * 18, v + (r() - 0.5) * 6); x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); }
function chartTex(T) { return cache(T, 'cfoodchart', () => canvasTex(T, 768, 1024, (x, w, h) => { x.fillStyle = '#fff8e6'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12);
  x.fillStyle = INKC; x.font = FONT(84); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MY DIET', w / 2, 90);
  x.fillStyle = '#2f8a4a'; x.fillRect(40, 150, w - 80, 8);
  const ink = () => { x.strokeStyle = INKC; x.lineWidth = 7; x.stroke(); }, circle = (cx, cy, rr, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.fill(); ink(); };
  // fruit and veg (the part that gets crossed out)
  circle(170, 290, 70, '#ff9a1c'); x.fillStyle = '#3fa84a'; x.beginPath(); x.ellipse(190, 214, 26, 12, -0.5, 0, TAU); x.fill(); ink();   // orange
  circle(390, 290, 66, '#e8302a'); x.fillStyle = '#5a3a1a'; x.fillRect(386, 210, 8, 26);   // apple
  x.fillStyle = '#ffe23a'; x.beginPath(); x.ellipse(600, 290, 80, 52, 0.3, 0, TAU); x.fill(); ink();   // lemon
  x.fillStyle = '#ff7a1c'; x.beginPath(); x.moveTo(110, 430); x.lineTo(260, 470); x.lineTo(110, 510); x.closePath(); x.fill(); ink(); x.fillStyle = '#3fa84a'; x.beginPath(); x.moveTo(110, 450); x.lineTo(60, 420); x.lineTo(70, 470); x.lineTo(60, 520); x.lineTo(110, 490); x.fill(); ink();   // carrot
  circle(400, 470, 76, '#6ac040'); x.strokeStyle = '#3f8a2a'; x.lineWidth = 6; for (const a of [-0.6, 0, 0.6]) { x.beginPath(); x.moveTo(400, 470); x.lineTo(400 + Math.sin(a) * 60, 410); x.stroke(); }   // cabbage
  circle(610, 470, 62, '#e8302a'); x.fillStyle = '#3fa84a'; x.beginPath(); x.arc(610, 410, 18, 0, TAU); x.fill();   // tomato
  // what stays: meat, bread, eggs, cheese
  x.fillStyle = '#2f8a4a'; x.fillRect(40, 590, w - 80, 8); x.fillStyle = INKC; x.font = FONT(50); x.fillText('STILL OK', w / 2, 650);
  x.fillStyle = '#f6efe0'; x.beginPath(); x.ellipse(150, 800, 50, 66, 0, 0, TAU); x.fill(); ink();   // egg
  x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(280, 860); x.lineTo(430, 860); x.lineTo(430, 760); x.closePath(); x.fill(); ink(); x.fillStyle = '#e8b818'; for (const [a, b] of [[380, 820], [405, 790]]) { x.beginPath(); x.arc(a, b, 10, 0, TAU); x.fill(); }   // cheese
  x.fillStyle = '#6a3a1a'; x.fillRect(500, 740, 150, 110); x.strokeStyle = INKC; x.lineWidth = 7; x.strokeRect(500, 740, 150, 110); x.strokeStyle = '#8a5a3a'; x.lineWidth = 4; for (const u of [550, 600]) { x.beginPath(); x.moveTo(u, 740); x.lineTo(u, 850); x.stroke(); }   // chocolate
  x.fillStyle = '#e8c890'; x.fillRect(80, 900, 600, 60); x.strokeStyle = INKC; x.strokeRect(80, 900, 600, 60); x.fillStyle = 'rgba(140,90,40,.6)'; for (let u = 110; u < 680; u += 40) x.fillRect(u, 925, 8, 8); })); }
function formTex(T) { return cache(T, 'cform', () => canvasTex(T, 512, 680, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.fillStyle = INKC; x.font = FONT(46); x.textAlign = 'center'; x.fillText('VOLUNTEERS', w / 2, 70);
  x.fillStyle = '#e8302a'; x.font = FONT(30, 700); x.fillText('NO FRUIT  NO VEG', w / 2, 120); x.strokeStyle = 'rgba(40,40,80,.5)'; x.lineWidth = 3; for (let v = 190; v < h - 40; v += 70) { x.beginPath(); x.moveTo(40, v); x.lineTo(w - 40, v); x.stroke(); }
  x.strokeStyle = '#2a4ab8'; x.lineWidth = 5; for (const v of [180, 250]) { x.beginPath(); x.moveTo(60, v); for (let u = 60; u < 300; u += 14) x.lineTo(u, v - 12 + Math.sin(u * 0.3) * 10); x.stroke(); } })); }
function chocTex(T) { return cache(T, 'cchoc', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#d8262a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.fillRect(0, h * 0.2, w, h * 0.12); x.fillRect(0, h * 0.68, w, h * 0.12);
  x.fillStyle = '#ffffff'; x.font = FONT(96); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CHOC', w / 2, h / 2 + 4); x.strokeStyle = INKC; x.lineWidth = 3; x.strokeText('CHOC', w / 2, h / 2 + 4); })); }
function beltTex(T) { return cache(T, 'cbelt', () => { const t = canvasTex(T, 128, 512, (x, w, h) => { x.fillStyle = '#3a3640'; x.fillRect(0, 0, w, h); for (let v = 0; v < h; v += 64) { x.fillStyle = '#5a5664'; x.fillRect(0, v, w, 14); x.fillStyle = '#26232a'; x.fillRect(0, v + 14, w, 4); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); }
function paperTex(T) { return cache(T, 'cpaper', () => { const t = canvasTex(T, 512, 128, (x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,120,200,.35)'; x.lineWidth = 1; for (let u = 0; u < w; u += 16) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); }
  x.strokeStyle = '#d8262a'; x.lineWidth = 4; x.beginPath(); for (let u = 0; u <= w; u += 4) { const v = h / 2 + Math.sin(u * 0.12) * 22 * (0.5 + 0.5 * Math.sin(u * 0.013)); u ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke(); }); t.wrapS = T.RepeatWrapping; return t; }); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.7, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const pl = (base, seed, n = 4, o = {}) => K.planks(T, { base, n, seed, butt: false, nails: false, w: 512, h: 512, ...o });
  const M = {
    tileCream: X(tileTex(T, '#f8ecc8', 3, { grout: '#dccca0' }), { roughness: 0.3 }), tileMint: X(tileTex(T, '#8fdcbc', 4, { grout: '#6abf9c' }), { roughness: 0.3 }), tileGreen: X(tileTex(T, '#2fa078', 5, { n: 16 }), { roughness: 0.3 }),
    tileWhite: X(tileTex(T, '#fbf6ea', 6, { grout: '#d8d0bc' }), { roughness: 0.3 }), tileYellow: X(tileTex(T, '#ffe48a', 8, { grout: '#e0c060' }), { roughness: 0.3 }),
    plaster: X(plasterTex(T, '#f8e6bc', 3)), plasterMint: X(plasterTex(T, '#d4f0dc', 4)), plasterYel: X(plasterTex(T, '#ffe9a8', 5)), ceil: S({ color: '#fbf4e2', roughness: 0.9 }),
    lino: X(checkTex(T, '#f4e8c8', '#2f9a74', 3), { roughness: 0.4 }), linoR: X(checkTex(T, '#f6ecd0', '#d8402e', 7), { roughness: 0.4 }), terrazzo: X(checkTex(T, '#f6efdc', '#e6dcc2', 9), { roughness: 0.35 }),
    wood: X(pl('#c88a4e', 21)), woodL: X(pl('#e0aa68', 22)), woodD: X(pl('#8a5230', 23), { roughness: 0.55 }), floor: X(K.planks(T, { base: '#c8905a', n: 8, seed: 24, nails: false, w: 512, h: 512 }), { roughness: 0.6 }),
    brick: X(brickTex(T)), stone: X(stoneTex(T)), stoneB: X(stoneTex(T, '#e8d4ae')), pave: X(stoneTex(T, '#e2dccc'), { roughness: 0.85 }), road: S({ color: '#5a5a66', roughness: 0.9 }),
    grass: S({ color: '#5cb840', roughness: 0.95 }), hedge: X(K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(51); x.fillStyle = '#3f8a3a'; x.fillRect(0, 0, w, h); K.brushClumps(x, hx, w, h, r, { n: 160, tiers: ['#1f5a2a', '#2f7a3a', '#3f9a3a', '#6ab83a', '#9ad04a'] }); }, { strength: 1.6 }), { roughness: 0.9 }),
    bark: S({ color: '#6a4a2e', roughness: 0.9 }), copper: S({ color: '#4fbfa0', roughness: 0.45, metalness: 0.1 }), copperD: S({ color: '#2f9a80', roughness: 0.5 }),
    steel: S({ color: '#c0c8d2', roughness: 0.28, metalness: 0.6 }), chrome: S({ color: '#eef2f6', roughness: 0.12, metalness: 0.85 }), iron: S({ color: '#2f3a36', roughness: 0.45, metalness: 0.4 }),
    brass: S({ color: '#e8b84a', roughness: 0.28, metalness: 0.6 }), bakelite: S({ color: '#2a2024', roughness: 0.25 }), enamel: S({ color: '#f8f6ee', roughness: 0.22 }), enamelG: S({ color: '#3fae8a', roughness: 0.3 }),
    white: S({ color: '#f8f6ee', roughness: 0.5 }), cream: S({ color: '#f4e6c4', roughness: 0.55 }), sheet: X(clothTex(T, '#fbfbf4', 13), { roughness: 0.85 }), drape: X(clothTex(T, '#3aae86', 14), { roughness: 0.85 }),
    check: X(clothTex(T, '#fbf6ea', 15, { check: '#e0302a' }), { roughness: 0.85 }), mat: S({ color: '#2a7ae0', roughness: 0.7 }), rubber: S({ color: '#2c2a30', roughness: 0.75 }), bag: S({ color: '#d87a3a', roughness: 0.55 }),
    glass: S({ color: '#cfeaf8', roughness: 0.05, transparent: true, opacity: 0.35 }), glassG: S({ color: '#bfe8d0', roughness: 0.05, transparent: true, opacity: 0.45 }),
    red: S({ color: '#e0302a', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }), blue: S({ color: '#2a6ad8', roughness: 0.45 }), green: S({ color: '#2fae5a', roughness: 0.5 }), orange: S({ color: '#ff8a1c', roughness: 0.4 }),
    pink: S({ color: '#ff6aa0', roughness: 0.5 }), purple: S({ color: '#8a4ad8', roughness: 0.5 }), amber: S({ color: '#e08a2a', roughness: 0.15, transparent: true, opacity: 0.85 }), black: S({ color: '#26242c', roughness: 0.5 }),
    door: S({ color: '#2f7a5a', roughness: 0.4 }), board: new T.MeshStandardMaterial({ map: chalkTex(T, 'docs'), roughness: 0.9 }), board2: new T.MeshStandardMaterial({ map: chalkTex(T, 'graph'), roughness: 0.9 }),
    lamp: basic(T, '#fffaf0'), glow: basic(T, '#fff3c8'), sun: new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false }),
    leaf: S({ color: '#3aa84a', roughness: 0.6 }), oj: S({ color: '#ff9a14', roughness: 0.2, emissive: '#7a3a00', emissiveIntensity: 0.25 }),
  };
  for (const k of ['lamp', 'glow', 'sun']) M[k].userData.noTone = true;
  return M; }); }

// lighting presets (tone.js format) for the interiors: bright, warm, a coloured shadow
const LIGHT_WARM = { tone: { lit: [1.62, 1.52, 1.36], shade: [0.6, 0.54, 0.6], lift: [0.024, 0.02, 0.022], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.98, 0.93],
  env: { hemi: ['#fff6e4', '#8a7058', 1.15], sun: ['#ffecc8', 2.7], fill: 0.42, lamps: 1, envI: 0.28, fog: ['#f4e4c8', 30, 160], exp: 1.0 } };
const LIGHT_MINT = { tone: { lit: [1.58, 1.58, 1.46], shade: [0.56, 0.6, 0.62], lift: [0.022, 0.024, 0.026], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.38 }, head: [1, 1, 0.97],
  env: { hemi: ['#f6fff4', '#6a8a7a', 1.15], sun: ['#fff4dc', 2.7], fill: 0.42, lamps: 1, envI: 0.3, fog: ['#e4f2e4', 30, 160], exp: 1.0 } };
export const LIGHT = { warm: LIGHT_WARM, mint: LIGHT_MINT };

// ---------------------------------------------------------------- room shell helpers --------------------------------
// back wall at z = ZB, side walls at x = +-W/2, floor, ceiling; lower band (dado) material + upper material
function shell(T, k, o) { const { W, ZB, H, D = 12, floor, dado, upper, dadoH = 1.2, side = true } = o;
  k.box(W, 0.1, D, floor, 0, -0.05, ZB + D / 2, { r: 0, uv: o.floorUV ?? 2, cls: 'silhouette' });
  const wall = (w, h, x, y, z, ry, mat, uv = 1.2) => { const m = k.box(w, h, 0.2, mat, x, y, z, { r: 0, uv, cls: 'silhouette' }); m.rotation.y = ry; return m; };
  wall(W, H - dadoH, 0, dadoH + (H - dadoH) / 2, ZB, 0, upper); wall(W, dadoH, 0, dadoH / 2, ZB, 0, dado, o.dadoUV ?? 1.2);
  if (side) for (const sd of [-1, 1]) { wall(D, H - dadoH, sd * W / 2, dadoH + (H - dadoH) / 2, ZB + D / 2, Math.PI / 2, upper); wall(D, dadoH, sd * W / 2, dadoH / 2, ZB + D / 2, Math.PI / 2, dado, o.dadoUV ?? 1.2); }
  k.box(W, 0.2, D, o.ceil, 0, H + 0.1, ZB + D / 2, { r: 0, cls: 'silhouette' });
  // dado rail and skirting
  const M = mats(T); k.box(W, 0.07, 0.08, o.rail || M.woodD, 0, dadoH, ZB + 0.12, { r: 0.01 }); k.box(W, 0.14, 0.05, o.rail || M.woodD, 0, 0.07, ZB + 0.12, { r: 0.01 });
  if (side) for (const sd of [-1, 1]) { k.box(0.08, 0.07, D, o.rail || M.woodD, sd * (W / 2 - 0.12), dadoH, ZB + D / 2, { r: 0.01 }); }
}
// a sunny window on the back wall: view card, white sash frame with panes, sill, a soft sun patch on the floor
function backWindow(T, k, skip, x, y, w, h, ZB, o = {}) { const M = mats(T);
  const view = k.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: viewTex(T, o.view || 'a'), fog: false, toneMapped: false }), x, y, ZB + 0.11, { ink: 'none', cast: false }); hidden(view); skip.push(view);
  const fc = o.frame ? new T.MeshStandardMaterial({ color: o.frame, roughness: 0.4 }) : M.white, cols = o.cols ?? 2, rows = o.rows ?? 3;
  for (const [ww, hh, xx, yy] of [[w + 0.24, 0.12, x, y + h / 2], [w + 0.24, 0.16, x, y - h / 2], [0.12, h, x - w / 2, y], [0.12, h, x + w / 2, y]]) k.box(ww, hh, 0.16, fc, xx, yy, ZB + 0.14, { r: 0.015 });
  for (let i = 1; i < cols; i++) k.box(0.05, h, 0.1, fc, x - w / 2 + i * w / cols, y, ZB + 0.14, { r: 0.005 });
  for (let j = 1; j < rows; j++) k.box(w, j === Math.round(rows / 2) ? 0.08 : 0.04, 0.1, fc, x, y - h / 2 + j * h / rows, ZB + 0.14, { r: 0.005 });
  k.box(w + 0.4, 0.06, 0.28, fc, x, y - h / 2 - 0.1, ZB + 0.24, { r: 0.012 });
  if (o.patch !== false) { const p = k.mesh(new T.PlaneGeometry(w * 1.2, h * 0.9), M.sun, x + (o.patchX ?? 0.4), 0.012, ZB + 0.3 + h * 0.6, { ink: 'none', cast: false, receive: false }); p.rotation.x = -Math.PI / 2; p.rotation.z = 0.25; hidden(p); skip.push(p); }
  return view; }
function pendant(T, k, lamps, x, y, z, o = {}) { const M = mats(T); k.cyl(0.012, 0.012, o.drop ?? 0.8, M.black, x, y + (o.drop ?? 0.8) / 2, z, { seg: 6 });
  k.lathe([[0.04, 0.14], [0.22, 0.02], [0.32, -0.08], [0.3, -0.1], [0.03, 0.08]], o.mat || M.enamelG, x, y, z, { seg: 24 });
  const b = k.sph(0.09, M.lamp, x, y - 0.05, z, { cast: false }); hidden(b);
  const L = new T.PointLight('#fff0d0', 1.6, 7, 1.5); L.position.set(x, y - 0.3, z); L.userData.k = 1.6; k.root.add(L); lamps.push(L); }
function room(T, name, light, sunDir) { const root = new T.Group(); root.name = name; const k = makeKit(T, root);
  return { root, k, skip: [], lamps: [], light: JSON.parse(JSON.stringify(light)), sunDir: sunDir.clone().normalize(), V: (x, y, z) => new T.Vector3(x, y, z) }; }
function finish(T, R, extra) { R.root.updateMatrixWorld(true); mergeStatic(T, R.root); mergedNoCheck(R.root);
  R.root.userData = { indoor: true, light: R.light, sunDir: R.sunDir, lamps: R.lamps, skipTone: R.skip, fog: R.light.env.fog, noClouds: true, ...extra }; return R.root; }
// small reusable furniture
function chair(T, k, x, z, ry = 0, p) { const M = mats(T), g = k.group(x, 0, z, ry, p || k.root); k.box(0.46, 0.05, 0.44, M.wood, 0, 0.45, 0, { p: g, r: 0.02 });
  k.mesh(new T.TorusGeometry(0.2, 0.022, 8, 20, Math.PI), M.woodD, 0, 0.72, -0.2, { p: g }); for (const sx of [-1, 1]) k.cyl(0.02, 0.02, 0.5, M.woodD, sx * 0.2, 0.7, -0.2, { p: g, seg: 6 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.02, 0.018, 0.45, M.woodD, sx * 0.19, 0.225, sz * 0.18, { p: g, seg: 6 }); return g; }
function books(T, k, x0, x1, y, z, seed, p) { const r = K.rng(seed), cols = ['#e0302a', '#2a6ad8', '#2fae5a', '#ffc81c', '#8a4ad8', '#ff8a1c', '#1fa0b8', '#c8402a'];
  let x = x0; while (x < x1 - 0.05) { const w = 0.04 + r() * 0.05, h = 0.22 + r() * 0.1; k.box(w, h, 0.2, new T.MeshStandardMaterial({ color: cols[Math.floor(r() * cols.length)], roughness: 0.6 }), x + w / 2, y + h / 2, z, { r: 0.006, p }); x += w + 0.005; } }
function bottle(T, k, x, y, z, mat, h = 0.24, p) { const M = mats(T); k.lathe([[0, 0], [0.06, 0], [0.065, 0.02], [0.065, h * 0.6], [0.03, h * 0.78], [0.022, h], [0, h]], mat, x, y, z, { seg: 14, p }); k.cyl(0.026, 0.024, 0.04, M.cream, x, y + h + 0.015, z, { seg: 8, p }); }
function flask(T, k, x, y, z, liq, p) { const M = mats(T); k.lathe([[0, 0], [0.1, 0], [0.105, 0.02], [0.03, 0.17], [0.03, 0.26], [0, 0.26]], M.glass, x, y, z, { seg: 18, p, ink: 'none' });
  k.lathe([[0, 0], [0.092, 0], [0.095, 0.015], [0.05, 0.1], [0, 0.1]], liq, x, y + 0.005, z, { seg: 18, p }); }
function tubeRack(T, k, x, y, z, cols, p) { const M = mats(T); k.box(0.5, 0.04, 0.14, M.wood, x, y + 0.02, z, { r: 0.008, p }); k.box(0.5, 0.03, 0.14, M.wood, x, y + 0.14, z, { r: 0.008, p });
  for (const sx of [-1, 1]) k.box(0.03, 0.16, 0.14, M.wood, x + sx * 0.24, y + 0.08, z, { r: 0.005, p });
  cols.forEach((c, i) => { const xx = x - 0.19 + i * 0.076; k.cyl(0.018, 0.018, 0.2, M.glass, xx, y + 0.12, z, { seg: 10, p, ink: 'none' }); k.cyl(0.016, 0.016, 0.1, new T.MeshStandardMaterial({ color: c, roughness: 0.2 }), xx, y + 0.08, z, { seg: 10, p }); }); }
function tree(T, k, x, z, s = 1, seed = 1) { const M = mats(T), r = K.rng(seed); k.cyl(0.14 * s, 0.2 * s, 3 * s, M.bark, x, 1.5 * s, z, { seg: 10 });
  for (let i = 0; i < 5; i++) { const a = r() * TAU, rr = (i ? 0.9 : 0) * s; k.mesh(new T.IcosahedronGeometry((1.1 + r() * 0.5) * s, 1), M.hedge, x + Math.cos(a) * rr, (3.6 + r() * 1.2) * s, z + Math.sin(a) * rr * 0.6, { ink: 'none' }); } }

// ================================================================= 1. EXTERIOR =====================================
export function exterior(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'bch1939'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [];
  const FZ = -8, BW = 40, BH = 13;
  // ground: pavement, lawns, kerb, road
  k.box(90, 0.1, 13, M.pave, 0, -0.05, -2.5, { r: 0, uv: 3, cls: 'silhouette' });
  for (const sd of [-1, 1]) { k.box(14, 0.12, 4.4, M.grass, sd * 12.5, 0.0, -5.6, { r: 0.02 }); k.box(14, 0.9, 0.9, M.hedge, sd * 12.5, 0.45, -7.4, { r: 0.2, uv: 1.5 }); k.box(0.5, 0.9, 4.2, M.hedge, sd * 5.8, 0.45, -5.6, { r: 0.15, uv: 1.5 }); }
  k.box(90, 0.18, 0.3, M.stoneB, 0, -0.05, 4.0, { r: 0.03 }); k.box(90, 0.1, 14, M.road, 0, -0.2, 11, { r: 0, cls: 'silhouette' });
  for (let x = -40; x < 40; x += 6) k.box(2.4, 0.02, 0.14, M.white, x, -0.14, 9.5, { r: 0, ink: 'none' });
  // the brick wings: stone base, string courses, cornice, sash windows with stone lintels and sills
  k.box(BW, BH, 12, M.brick, 0, BH / 2, FZ - 6, { r: 0, uv: 2.2, cls: 'silhouette' });
  k.box(BW + 0.4, 1.4, 12.4, M.stone, 0, 0.7, FZ - 6, { r: 0.02, uv: 2 }); for (const y of [5.0, 9.0]) k.box(BW + 0.3, 0.3, 12.3, M.stone, 0, y, FZ - 6, { r: 0.02, uv: 2 });
  k.box(BW + 0.8, 0.7, 12.8, M.stone, 0, BH + 0.1, FZ - 6, { r: 0.04, uv: 2 }); for (let x = -BW / 2; x <= BW / 2; x += 0.5) k.box(0.18, 0.18, 0.2, M.stone, x, BH - 0.32, FZ + 0.12, { r: 0.01 });
  const winG = S0(T, '#4a8ad8');
  for (let x = -18; x <= 18; x += 3) { if (Math.abs(x) < 6) continue; for (const y of [3.0, 7.0, 11.0]) {
    k.box(1.4, 2.3, 0.08, winG, x, y, FZ + 0.03, { r: 0 }); for (const [w, h, xx, yy] of [[1.5, 0.1, x, y + 1.15], [1.5, 0.1, x, y - 1.15], [0.1, 2.3, x - 0.72, y], [0.1, 2.3, x + 0.72, y], [1.4, 0.08, x, y], [0.05, 2.3, x, y]]) k.box(w, h, 0.12, M.white, xx, yy, FZ + 0.07, { r: 0.01 });
    k.box(1.9, 0.32, 0.25, M.stone, x, y + 1.38, FZ + 0.1, { r: 0.02 }); k.box(1.8, 0.14, 0.3, M.stone, x, y - 1.25, FZ + 0.12, { r: 0.02 });
    k.mesh(new T.PlaneGeometry(0.5, 1.9), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, toneMapped: false, depthWrite: false }), x - 0.3, y + 0.1, FZ + 0.08, { ink: 'none', cast: false, rot: [0, 0, 0.35] }); } }
  // the limestone portico: projecting block, columns, entablature with the name, pediment, steps, doors and fanlight
  k.box(11, 11, 2.2, M.stone, 0, 5.5, FZ + 0.9, { r: 0.02, uv: 2.4 });
  for (let i = 0; i < 6; i++) { const d = 3.6 - 0.4 * i; k.box(9, 0.28, d, M.stoneB, 0, 0.14 + i * 0.28, FZ + 2.0 + d / 2, { r: 0.02, uv: 2 }); }
  const PZ = FZ + 3.1;
  for (const x of [-3.6, -1.2, 1.2, 3.6]) { k.box(0.95, 0.4, 0.95, M.stoneB, x, 1.88, PZ, { r: 0.03 }); k.cyl(0.36, 0.42, 6.8, M.stone, x, 1.88 + 0.2 + 3.4, PZ, { seg: 20 }); for (let f = 0; f < 10; f++) { const a = f / 10 * TAU; k.box(0.04, 6.6, 0.04, M.stoneB, x + Math.cos(a) * 0.39, 5.48, PZ + Math.sin(a) * 0.39, { r: 0.01 }); }
    k.box(1.0, 0.34, 1.0, M.stoneB, x, 8.65, PZ, { r: 0.04 }); }
  k.box(9.4, 1.3, 1.3, M.stone, 0, 9.45, PZ, { r: 0.03 });
  const nm = k.mesh(new T.PlaneGeometry(8.4, 0.75), new T.MeshStandardMaterial({ map: signTex(T, 'BOSTON CITY HOSPITAL', { size: 92, fg: '#3a2a1a', spacing: 6, shadow: false, w: 2048, h: 180 }), transparent: true, roughness: 0.7 }), 0, 9.45, PZ + 0.66, { ink: 'none', cast: false }); nm.userData.noCheck = true;
  { const s = new T.Shape(); s.moveTo(-4.9, 0); s.lineTo(4.9, 0); s.lineTo(0, 2.0); s.closePath(); k.ext(s, 1.2, M.stone, 0, 10.1, PZ, { bevel: 0.05 }); const s2 = new T.Shape(); s2.moveTo(-4.1, 0.25); s2.lineTo(4.1, 0.25); s2.lineTo(0, 1.6); s2.closePath(); k.ext(s2, 0.1, M.stoneB, 0, 10.1, PZ + 0.62, { bevel: 0.02 }); }
  { const g = k.group(0, 1.68, FZ + 2.02, 0); for (const sd of [-1, 1]) { k.box(1.0, 2.9, 0.12, M.door, sd * 0.52, 1.45, 0, { p: g, r: 0.03 }); for (const yy of [0.8, 2.0]) k.box(0.7, 0.9, 0.04, S0(T, '#3f8a6a'), sd * 0.52, yy, 0.07, { p: g, r: 0.02 }); k.sph(0.05, M.brass, sd * 0.12, 1.35, 0.1, { p: g }); }
    k.box(2.4, 0.2, 0.2, M.stoneB, 0, 3.0, 0.02, { p: g, r: 0.02 }); const fan = k.mesh(new T.CircleGeometry(1.0, 24, 0, Math.PI), S0(T, '#ffe9a0', { emissive: '#7a5a10', emissiveIntensity: 0.3 }), 0, 3.12, 0.05, { p: g, ink: 'none' });
    for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; k.box(0.04, 0.95, 0.04, M.white, Math.cos(a) * 0.48, 3.12 + Math.sin(a) * 0.48, 0.08, { p: g, r: 0, rot: [0, 0, a - Math.PI / 2] }); } }
  for (const sd of [-1, 1]) { k.box(0.4, 1.0, 3.2, M.stoneB, sd * 4.75, 0.5, FZ + 3.4, { r: 0.03 }); const l = PER.streetLamp30(T); l.scale.setScalar(0.55); l.position.set(sd * 4.75, 1.0, FZ + 4.6); root.add(l); }
  // the dome on a drum, with a lantern
  { const DZ = FZ - 5; k.cyl(3.6, 3.6, 0.6, M.stone, 0, BH + 0.7, DZ, { seg: 40 }); k.cyl(3.2, 3.2, 2.6, M.stoneB, 0, BH + 2.3, DZ, { seg: 40 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.box(0.3, 2.4, 0.2, M.stone, Math.sin(a) * 3.25, BH + 2.3, DZ + Math.cos(a) * 3.25, { r: 0.02, rot: [0, a, 0] }); if (i % 2) k.box(0.6, 1.3, 0.1, winG, Math.sin(a) * 3.26, BH + 2.4, DZ + Math.cos(a) * 3.26, { r: 0, rot: [0, a, 0] }); }
    k.cyl(3.45, 3.45, 0.35, M.stone, 0, BH + 3.7, DZ, { seg: 40 });
    const pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push([Math.cos(a) * 3.3 + 0.001, Math.sin(a) * 3.0]); } k.lathe(pts, M.copper, 0, BH + 3.85, DZ, { seg: 40 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, rib = []; for (let j = 0; j <= 10; j++) { const b = j / 10 * Math.PI / 2; rib.push([Math.sin(a) * (Math.cos(b) * 3.34), BH + 3.85 + Math.sin(b) * 3.04, DZ + Math.cos(a) * (Math.cos(b) * 3.34)]); } k.tube(rib, 0.07, M.copperD, { segs: 16, radial: 6 }); }
    k.cyl(0.6, 0.7, 1.2, M.stone, 0, BH + 7.3, DZ, { seg: 16 }); k.lathe([[0.75, 0], [0.4, 0.5], [0.05, 0.9], [0, 0.9]], M.copper, 0, BH + 7.9, DZ, { seg: 16 }); k.sph(0.18, M.brass, 0, BH + 8.95, DZ); }
  // side blocks behind, trees on the lawns, iron railings
  for (const sd of [-1, 1]) { k.box(16, 10, 10, M.brick, sd * 30, 5, FZ - 10, { r: 0, uv: 2.2 }); k.box(16.4, 0.6, 10.4, M.stone, sd * 30, 10.1, FZ - 10, { r: 0.03 }); }
  tree(T, k, -9.5, -4.4, 1.05, 3); tree(T, k, 9.8, -4.6, 1.0, 7); tree(T, k, -16, -4.8, 1.15, 11); tree(T, k, 16.5, -4.2, 1.1, 13);
  for (const sd of [-1, 1]) { for (let x = 6.2; x < 19.5; x += 0.25) k.cyl(0.015, 0.015, 0.9, M.iron, sd * x, 0.45, -3.3, { seg: 4 }); k.box(13.5, 0.05, 0.05, M.iron, sd * 12.85, 0.88, -3.3, { r: 0 }); }
  for (const x of [-7, 7]) { const l = PER.streetLamp30(T); l.position.set(x, 0, 3.4); root.add(l); }
  const car = PER.oldCar(T, { kind: 'sedan', color: '#d8342c' }); car.position.set(4.4, -0.18, 3.4); root.add(car); noCheck(car);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root); noCheck(root);
  root.userData = { kind: 'exterior', marks: { door: V(0, 1.68, FZ + 2.6), walkL: V(-7, 0, 1.0), walkR: V(7, 0, 1.0), car: V(3.6, 0, 6.2), steps: V(0, 0, FZ + 4.8) },
    cams: { wide: { p: V(4.5, 1.4, 17), l: V(-0.5, 6.4, -8) } }, update: () => {}, fog: ['#d4e2f0', 120, 2600] };
  return root; }
function S0(T, color, o = {}) { return cache(T, 'S0' + color + JSON.stringify(o), () => new T.MeshStandardMaterial({ color, roughness: 0.4, ...o })); }

// ================================================================= 2. DOCTORS' ROOM =================================
export function doctorsRoom(T, o = {}) { const M = mats(T), R = room(T, 'docRoom', LIGHT_WARM, new T.Vector3(-0.35, 0.8, 0.5)), { k, V, skip, lamps } = R;
  const W = 11, ZB = -3, H = 3.7;
  shell(T, k, { W, ZB, H, floor: M.lino, dado: M.woodL, upper: M.plaster, ceil: M.ceil, dadoH: 1.15, dadoUV: [1.2, 1.15] });
  for (let x = -W / 2 + 0.3; x < W / 2; x += 0.6) k.box(0.03, 1.0, 0.04, M.wood, x, 0.58, ZB + 0.12, { r: 0.005 });
  // blackboard (centre x -1.2)
  const BX = -1.2, BY = 1.9; k.box(3.3, 1.6, 0.1, M.woodD, BX, BY, ZB + 0.14, { r: 0.03 });
  const bd = k.mesh(new T.PlaneGeometry(3.05, 1.37), M.board, BX, BY, ZB + 0.2, { ink: 'none', cast: false }); bd.userData.inkClass = 'hidden';
  k.box(3.2, 0.06, 0.16, M.woodD, BX, BY - 0.8, ZB + 0.24, { r: 0.01 }); for (const [x, c] of [[-0.6, M.white], [-0.45, M.yellow], [0.2, M.pink]]) k.cyl(0.014, 0.014, 0.09, c, BX + x, BY - 0.75, ZB + 0.26, { rot: [0, 0, Math.PI / 2], seg: 8 });
  k.box(0.22, 0.06, 0.09, M.woodL, BX + 0.9, BY - 0.74, ZB + 0.27, { r: 0.01 });
  // window, radiator
  backWindow(T, k, skip, 3.0, 1.95, 1.6, 2.0, ZB, { cols: 2, rows: 3, patchX: -0.6 });
  { const g = k.group(3.0, 0, ZB + 0.28, 0); for (let i = 0; i < 12; i++) k.box(0.07, 0.62, 0.16, S0(T, '#f4ecd8'), -0.55 + i * 0.1, 0.48, 0, { p: g, r: 0.03 }); k.box(1.25, 0.05, 0.18, S0(T, '#f4ecd8'), 0, 0.17, 0, { p: g, r: 0.01 }); }
  // bookshelf
  { const g = k.group(-4.35, 0, ZB + 0.3, 0); k.box(1.4, 2.3, 0.4, M.woodD, 0, 1.15, 0, { p: g, r: 0.02 }); for (let j = 0; j < 4; j++) { k.box(1.3, 0.03, 0.36, M.wood, 0, 0.25 + j * 0.52, 0.03, { p: g, r: 0.005 }); books(T, k, -0.62, 0.62, 0.27 + j * 0.52, 0.05, 7 + j, g); } }
  // anatomy chart on the side of the board, wall clock between board and window
  { const g = k.group(1.25, 1.95, ZB + 0.12, 0); k.box(0.62, 0.86, 0.03, M.white, 0, 0, 0, { p: g, r: 0.005 }); const sk = k.mesh(new T.PlaneGeometry(0.5, 0.74), new T.MeshStandardMaterial({ map: signTex(T, 'VITAMINS', { bg: '#fff3c8', size: 60, w: 512, h: 120 }), roughness: 0.8 }), 0, 0.28, 0.02, { p: g, ink: 'none' }); sk.scale.y = 0.2;
    for (const [x, y, c] of [[-0.14, 0.02, M.orange], [0.12, 0.0, M.yellow], [-0.1, -0.22, M.green], [0.14, -0.24, M.red]]) k.sph(0.07, c, x, y, 0.04, { p: g }); }
  const clock = HO.wallClock(T, { r: 0.28, rim: '#2f8a6a' }); clock.position.set(1.25, 3.05, ZB + 0.13); R.root.add(clock); keepAll(clock); skip.push(clock);
  // desk with banker's lamp, phone, papers; a chair behind it
  const DX = 2.5, DZ = -0.4;
  { const g = k.group(DX, 0, DZ, 0); k.box(1.7, 0.07, 0.85, M.wood, 0, 0.77, 0, { p: g, r: 0.02 }); for (const sx of [-1, 1]) { k.box(0.45, 0.72, 0.8, M.woodD, sx * 0.6, 0.37, 0, { p: g, r: 0.02 }); for (let j = 0; j < 3; j++) { k.box(0.38, 0.18, 0.02, M.wood, sx * 0.6, 0.16 + j * 0.22, 0.41, { p: g, r: 0.01 }); k.sph(0.022, M.brass, sx * 0.6, 0.16 + j * 0.22, 0.43, { p: g }); } }
    k.box(0.62, 0.012, 0.42, S0(T, '#2f7a5a'), -0.15, 0.81, 0.05, { p: g, r: 0 }); for (let i = 0; i < 4; i++) k.box(0.22, 0.004, 0.3, M.white, -0.2 + i * 0.03, 0.817 + i * 0.004, 0.04 + i * 0.02, { p: g, r: 0, rot: [0, 0.1 * i, 0] });
    k.cyl(0.08, 0.1, 0.03, M.brass, 0.58, 0.82, -0.2, { p: g, seg: 14 }); k.cyl(0.012, 0.012, 0.3, M.brass, 0.58, 0.97, -0.2, { p: g, seg: 6 }); const sh2 = k.cyl(0.04, 0.14, 0.12, S0(T, '#1f9a5a', { roughness: 0.15 }), 0.58, 1.14, -0.12, { p: g, seg: 18, open: true }); sh2.rotation.x = 0.3;
    k.cyl(0.07, 0.09, 0.02, M.bakelite, -0.62, 0.82, -0.15, { p: g, seg: 14 }); k.cyl(0.02, 0.02, 0.26, M.bakelite, -0.62, 0.96, -0.15, { p: g, seg: 8 }); k.cyl(0.05, 0.035, 0.06, M.bakelite, -0.62, 1.11, -0.15, { p: g, seg: 12 }); k.cyl(0.035, 0.045, 0.08, M.bakelite, -0.55, 0.98, -0.1, { p: g, seg: 10, rot: [0, 0, 0.6] });
    k.cyl(0.04, 0.045, 0.05, S0(T, '#1a2a5a'), 0.25, 0.83, -0.25, { p: g, seg: 10 }); }
  chair(T, k, DX, DZ - 0.62, 0);
  // exam couch with a white sheet and a pillow, a step
  const CX = -3.5, CZ = 0.1;
  { const g = k.group(CX, 0, CZ, 0); k.box(1.9, 0.12, 0.7, M.woodD, 0, 0.55, 0, { p: g, r: 0.03 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.03, 0.03, 0.55, M.chrome, sx * 0.85, 0.27, sz * 0.3, { p: g, seg: 8 });
    k.box(1.85, 0.08, 0.66, M.sheet, 0, 0.64, 0, { p: g, r: 0.03 }); k.box(0.45, 0.1, 0.5, M.sheet, -0.7, 0.72, 0, { p: g, r: 0.05 }); }
  // coat stand with a hat and a coat, a fern on a stand
  { const g = k.group(4.6, 0, -2.0, 0); k.cyl(0.03, 0.03, 1.8, M.woodD, 0, 0.9, 0, { p: g, seg: 8 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; k.box(0.3, 0.03, 0.03, M.woodD, Math.cos(a) * 0.15, 0.02, Math.sin(a) * 0.15, { p: g, r: 0.005, rot: [0, -a, 0] }); }
    k.cyl(0.12, 0.13, 0.1, S0(T, '#4a3a5a'), 0.08, 1.86, 0, { p: g, seg: 16 }); k.cyl(0.2, 0.2, 0.012, S0(T, '#4a3a5a'), 0.08, 1.8, 0, { p: g, seg: 16 }); k.box(0.36, 0.8, 0.18, S0(T, '#8a6a4a'), -0.06, 1.3, 0.05, { p: g, r: 0.08 }); }
  { const g = k.group(1.75, 0, ZB + 0.45, 0); k.cyl(0.14, 0.18, 0.8, M.woodD, 0, 0.4, 0, { p: g, seg: 12 }); k.cyl(0.18, 0.14, 0.24, S0(T, '#d86a3a'), 0, 0.92, 0, { p: g, seg: 14 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const lf = k.box(0.08, 0.5, 0.02, M.leaf, Math.cos(a) * 0.15, 1.25, Math.sin(a) * 0.15, { p: g, r: 0.01 }); lf.rotation.set(Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7); } }
  // ceiling: two globe pendants
  pendant(T, k, lamps, -1.2, 3.0, -0.6, { mat: S0(T, '#f8f0d8') }); pendant(T, k, lamps, 2.4, 3.0, -0.4, { mat: S0(T, '#f8f0d8') });
  const update = (t) => clock.userData.set(t, 1);
  return finish(T, R, { kind: 'doctorsRoom', update, clock,
    marks: { board: V(BX, 0, ZB + 0.85), boardC: V(BX, BY, ZB + 0.2), desk: V(DX, 0, DZ), deskSeat: V(DX, 0, DZ - 0.62), deskTop: V(DX, 0.81, DZ), couch: V(CX + 0.1, 0, CZ + 0.18), couchY: 0.66, easel: V(0.75, 0, -1.6), window: V(3.0, 1.95, ZB) },
    cams: { front: { p: V(0, 1.6, 5), l: V(0, 1.4, -1) } } }); }

// ================================================================= 3. CAFETERIA =====================================
export function cafeteria(T, o = {}) { const M = mats(T), R = room(T, 'cafeteria', LIGHT_WARM, new T.Vector3(0.45, 0.75, 0.5)), { k, V, skip, lamps } = R;
  const W = 12, ZB = -3.2, H = 3.8;
  shell(T, k, { W, ZB, H, floor: M.linoR, dado: M.tileMint, upper: M.tileCream, ceil: M.ceil, dadoH: 1.35, dadoUV: 1.0, rail: M.tileGreen });
  // counter along the back wall (x -5 .. 1.6)
  const CZ = ZB + 0.75, CX0 = -5.2, CX1 = 1.4, CL = CX1 - CX0, CXc = (CX0 + CX1) / 2;
  k.box(CL, 0.92, 0.8, M.tileGreen, CXc, 0.46, CZ, { r: 0.02, uv: 0.8 }); k.box(CL + 0.1, 0.06, 0.9, M.steel, CXc, 0.95, CZ, { r: 0.01 }); k.box(CL + 0.1, 0.05, 0.12, M.chrome, CXc, 0.72, CZ + 0.46, { r: 0.01 });
  for (let x = CX0 + 0.3; x < CX1 - 0.2; x += 0.32) k.cyl(0.012, 0.012, 0.16, M.chrome, x, 0.8, CZ + 0.42, { seg: 6 });
  // sneeze glass and food pans
  { const g = k.mesh(new T.PlaneGeometry(CL - 2.6, 0.42), M.glass, CXc + 1.0, 1.28, CZ + 0.2, { ink: 'none', cast: false }); g.rotation.x = -0.35; k.box(CL - 2.6, 0.03, 0.05, M.chrome, CXc + 1.0, 1.48, CZ + 0.13, { r: 0 });
    const foods = ['#6ac040', '#ff8a2a', '#fff4d8', '#8a4a2a', '#ffd23a', '#e0402a']; foods.forEach((c, i) => { const x = CX0 + 2.9 + i * 0.52; k.box(0.46, 0.08, 0.4, M.steel, x, 1.0, CZ, { r: 0.01 }); k.box(0.42, 0.05, 0.36, S0(T, c, { roughness: 0.6 }), x, 1.04, CZ, { r: 0.04 }); }); }
  // pie stand, tray stack, urn, juice jug
  { const g = k.group(CX0 + 0.5, 0.98, CZ, 0); for (let j = 0; j < 3; j++) { k.cyl(0.24 - j * 0.04, 0.24 - j * 0.04, 0.015, M.glass, 0, 0.05 + j * 0.2, 0, { p: g, seg: 20, ink: 'none' }); k.cyl(0.15 - j * 0.02, 0.17 - j * 0.02, 0.05, S0(T, '#e0a050'), 0, 0.09 + j * 0.2, 0, { p: g, seg: 18 }); }
    k.cyl(0.012, 0.012, 0.5, M.chrome, 0, 0.25, 0, { p: g, seg: 6 }); }
  for (let i = 0; i < 6; i++) k.box(0.5, 0.025, 0.36, S0(T, '#8a5a32'), CX0 + 1.35, 1.0 + i * 0.03, CZ, { r: 0.008 });
  const urnG = k.group(CX0 + 2.15, 0.98, CZ - 0.12, 0); k.lathe([[0, 0], [0.18, 0], [0.2, 0.06], [0.2, 0.5], [0.16, 0.56], [0.08, 0.62], [0.02, 0.66], [0, 0.66]], M.chrome, 0, 0, 0, { p: urnG, seg: 24 }); k.box(0.06, 0.06, 0.12, M.bakelite, 0, 0.12, 0.2, { p: urnG, r: 0.01 });
  { const g = k.group(CX1 - 0.45, 0.98, CZ, 0); k.lathe([[0, 0], [0.12, 0], [0.14, 0.05], [0.13, 0.32], [0.08, 0.36], [0, 0.36]], M.glass, 0, 0, 0, { p: g, seg: 18, ink: 'none' }); k.lathe([[0, 0], [0.115, 0], [0.13, 0.05], [0.125, 0.26], [0, 0.26]], M.oj, 0, 0.005, 0, { p: g, seg: 18 });
    const sg = k.mesh(new T.PlaneGeometry(0.5, 0.12), new T.MeshStandardMaterial({ map: signTex(T, 'ORANGE JUICE', { bg: '#ffd23a', size: 80, w: 1024, h: 180 }), roughness: 0.6 }), 0, 0.46, 0.05, { p: g, ink: 'none' }); }
  // menu board over the counter
  k.box(2.6, 1.35, 0.08, M.woodD, CXc - 0.4, 2.55, ZB + 0.13, { r: 0.02 }); k.mesh(new T.PlaneGeometry(2.45, 1.2), new T.MeshStandardMaterial({ map: menuTex(T), roughness: 0.8 }), CXc - 0.4, 2.55, ZB + 0.18, { ink: 'none' });
  // big window on the right of the back wall, a second on the right wall is implied by the sun patch
  backWindow(T, k, skip, 3.6, 2.0, 2.4, 2.2, ZB, { cols: 3, rows: 3, view: 'b', patchX: -1.0 });
  // tables with checked cloths, bentwood chairs; a napkin box, salt and pepper, a flower
  const table = (x, z, seed) => { const g = k.group(x, 0, z, 0); k.cyl(0.05, 0.06, 0.72, M.iron, 0, 0.36, 0, { p: g, seg: 10 }); k.cyl(0.28, 0.32, 0.04, M.iron, 0, 0.02, 0, { p: g, seg: 16 });
    k.box(1.05, 0.04, 0.8, M.woodD, 0, 0.74, 0, { p: g, r: 0.01 }); k.box(1.12, 0.03, 0.86, M.check, 0, 0.765, 0, { p: g, r: 0.012 }); for (const sx of [-1, 1]) k.box(1.12, 0.14, 0.01, M.check, 0, 0.7, sx * 0.43, { p: g, r: 0 });
    k.box(0.1, 0.08, 0.06, M.chrome, -0.36, 0.82, -0.28, { p: g, r: 0.01 }); k.cyl(0.018, 0.02, 0.06, M.white, -0.24, 0.81, -0.3, { p: g, seg: 8 }); k.cyl(0.018, 0.02, 0.06, M.black, -0.2, 0.81, -0.3, { p: g, seg: 8 });
    k.cyl(0.03, 0.035, 0.12, M.glass, 0.38, 0.84, -0.28, { p: g, seg: 10, ink: 'none' }); k.sph(0.045, [M.red, M.yellow, M.pink][seed % 3], 0.38, 0.96, -0.28, { p: g }); k.sph(0.035, [M.yellow, M.pink, M.orange][seed % 3], 0.41, 0.93, -0.25, { p: g }); return g; };
  const T1 = V(-1.0, 0, 0.5), T2 = V(2.3, 0, 0.9), T3 = V(-4.3, 0, 1.2);
  table(T1.x, T1.z, 0); table(T2.x, T2.z, 1); table(T3.x, T3.z, 2);
  for (const [t, xs] of [[T1, [-0.48, 0.48]], [T2, [0]], [T3, [-0.46, 0.46]]]) for (const dx of xs) chair(T, k, t.x + dx, t.z - 0.58, 0);
  chair(T, k, T2.x - 0.75, T2.z + 0.1, Math.PI / 2); chair(T, k, T3.x + 0.8, T3.z + 0.1, -Math.PI / 2);
  // ceiling fans and pendants
  const fans = []; for (const x of [-2.6, 1.6]) { const g = new T.Group(); g.position.set(x, H - 0.45, 0.3); R.root.add(g); keepAll(g); const kk = makeKit(T, g); kk.cyl(0.02, 0.02, 0.4, M.brass, 0, 0.25, 0, { seg: 6 }); kk.cyl(0.12, 0.1, 0.14, M.brass, 0, 0, 0, { seg: 14 });
    const bl = new T.Group(); g.add(bl); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; kk.box(0.62, 0.012, 0.13, M.woodD, Math.cos(a) * 0.38, -0.05, Math.sin(a) * 0.38, { p: bl, r: 0.004, rot: [0, -a, 0.08] }); } fans.push(bl); noCheck(g); }
  pendant(T, k, lamps, -1.0, 2.9, 0.4, { mat: M.enamelG }); pendant(T, k, lamps, 2.3, 2.9, 0.8, { mat: M.enamelG });
  const clock = HO.wallClock(T, { r: 0.26, rim: '#e0402a' }); clock.position.set(1.9, 3.05, ZB + 0.13); R.root.add(clock); keepAll(clock); skip.push(clock);
  const update = (t) => { fans.forEach((f, i) => { f.rotation.y = t * 2.4 + i; }); clock.userData.set(t, 1); };
  return finish(T, R, { kind: 'cafeteria', update, clock, urn: urnG,
    marks: { t1: T1, t2: T2, t3: T3, tableY: 0.785, table: T1, seat1a: V(T1.x - 0.48, 0, T1.z - 0.56), seat1b: V(T1.x + 0.48, 0, T1.z - 0.56), seat2a: V(T2.x, 0, T2.z - 0.56), seat3a: V(T3.x - 0.46, 0, T3.z - 0.56), seat3b: V(T3.x + 0.46, 0, T3.z - 0.56),
      behind1: V(T1.x, 0, T1.z - 1.35), counter: V(CX0 + 3.5, 0, CZ + 0.9), urnTop: V(CX0 + 2.15, 1.66, CZ - 0.12) },
    cams: { front: { p: V(0, 1.5, 5), l: V(0, 1.2, 0) } } }); }

// ================================================================= 4. LAB ===========================================
export function lab(T, o = {}) { const M = mats(T), R = room(T, 'lab', LIGHT_WARM, new T.Vector3(0.4, 0.8, 0.45)), { k, V, skip, lamps } = R;
  const W = 11, ZB = -3, H = 3.7;
  shell(T, k, { W, ZB, H, floor: M.floor, dado: M.tileCream, upper: M.plasterMint, ceil: M.ceil, dadoH: 1.25, dadoUV: 0.9, rail: M.tileGreen });
  // back bench (x -5 .. 0.6) with drawers, a sink at the left end, shelves of bottles above
  const BZ = ZB + 0.42, BX0 = -5.3, BX1 = 0.6, BL = BX1 - BX0, BXc = (BX0 + BX1) / 2;
  k.box(BL, 0.86, 0.66, M.woodD, BXc, 0.43, BZ, { r: 0.02 }); k.box(BL + 0.08, 0.07, 0.74, M.wood, BXc, 0.9, BZ, { r: 0.02 });
  for (let x = BX0 + 0.35; x < BX1 - 0.2; x += 0.55) for (let j = 0; j < 2; j++) { k.box(0.48, 0.32, 0.02, M.wood, x, 0.24 + j * 0.38, BZ + 0.34, { r: 0.01 }); k.box(0.12, 0.025, 0.03, M.brass, x, 0.3 + j * 0.38, BZ + 0.36, { r: 0.008 }); }
  k.box(0.7, 0.08, 0.5, M.enamel, BX0 + 0.6, 0.95, BZ, { r: 0.03 }); k.cyl(0.02, 0.02, 0.35, M.chrome, BX0 + 0.6, 1.1, BZ - 0.22, { seg: 8 }); k.box(0.04, 0.04, 0.22, M.chrome, BX0 + 0.6, 1.27, BZ - 0.12, { r: 0.01 });
  for (let j = 0; j < 2; j++) { const y = 1.55 + j * 0.5; k.box(BL - 0.4, 0.04, 0.3, M.wood, BXc + 0.2, y, ZB + 0.25, { r: 0.008 }); for (let i = 0; i < 9; i++) { const x = BX0 + 0.75 + i * 0.55, c = [M.amber, S0(T, '#3a9ad8', { transparent: true, opacity: 0.85, roughness: 0.15 }), S0(T, '#3fc06a', { transparent: true, opacity: 0.85, roughness: 0.15 }), M.amber][(i + j) % 4]; bottle(T, k, x, y + 0.02, ZB + 0.25, c, 0.2 + ((i * 7 + j) % 3) * 0.05); } }
  tubeRack(T, k, -3.1, 0.935, BZ + 0.05, ['#ff4a3a', '#ffd23a', '#3fc06a', '#3a9ad8', '#ff8a2a', '#8a4ad8']); flask(T, k, -2.2, 0.935, BZ, S0(T, '#ff6aa0', { roughness: 0.2 })); flask(T, k, -1.8, 0.935, BZ + 0.08, S0(T, '#3ac8e8', { roughness: 0.2 }));
  // a brass microscope and a Bunsen burner on the back bench
  { const g = k.group(-0.4, 0.935, BZ, -0.3); k.box(0.2, 0.03, 0.26, M.black, 0, 0.015, 0, { p: g, r: 0.01 }); k.box(0.05, 0.28, 0.06, M.black, 0, 0.17, -0.08, { p: g, r: 0.01, rot: [0.25, 0, 0] }); k.cyl(0.035, 0.03, 0.26, M.brass, 0, 0.3, 0.0, { p: g, seg: 12, rot: [0.35, 0, 0] }); k.box(0.12, 0.015, 0.12, M.black, 0, 0.1, 0.03, { p: g, r: 0.005 }); k.cyl(0.022, 0.022, 0.06, M.black, 0, 0.45, -0.06, { p: g, seg: 10, rot: [0.35, 0, 0] }); }
  { const g = k.group(-4.2, 0.935, BZ, 0); k.cyl(0.06, 0.07, 0.02, M.iron, 0, 0.01, 0, { p: g, seg: 12 }); k.cyl(0.015, 0.015, 0.16, M.brass, 0, 0.1, 0, { p: g, seg: 8 }); }
  // wall gauge on a wooden panel at x 1.5
  const GX = 1.55, GY = 1.85; k.box(1.3, 1.3, 0.08, M.woodD, GX, GY, ZB + 0.14, { r: 0.03 });
  const gauge = new T.Group(); gauge.position.set(GX, GY, ZB + 0.2); R.root.add(gauge); keepAll(gauge); noCheck(gauge);
  { const kk = makeKit(T, gauge); kk.mesh(new T.TorusGeometry(0.52, 0.05, 10, 40), M.brass, 0, 0, 0.02); kk.cyl(0.52, 0.52, 0.04, M.white, 0, 0, -0.01, { rot: [Math.PI / 2, 0, 0], seg: 40 });
    const f = new T.Mesh(new T.CircleGeometry(0.5, 40), new T.MeshStandardMaterial({ map: dialTex(T, 'vitc'), roughness: 0.4 })); f.position.z = 0.012; gauge.add(f); f.userData.inkClass = 'hidden';
    const nd = new T.Group(); nd.position.z = 0.04; gauge.add(nd); const nm = new T.Mesh(new T.BoxGeometry(0.03, 0.42, 0.012), basic(T, '#d8262a')); nm.position.y = 0.17; nd.add(nm); nm.userData.inkClass = 'hidden';
    const cap = new T.Mesh(new T.CircleGeometry(0.05, 16), basic(T, INKC)); cap.position.z = 0.05; gauge.add(cap); cap.userData.inkClass = 'hidden';
    const A0 = Math.PI * 0.8, A1 = Math.PI * 2.2; var gaugeSet = gauge.userData.set = (v) => { const a = A0 + (A1 - A0) * clamp(v); nd.rotation.z = -(a + Math.PI / 2); }; gauge.userData.set(0.8); }
  backWindow(T, k, skip, 3.7, 2.0, 1.7, 2.1, ZB, { cols: 2, rows: 4, patchX: -0.7 });
  // island bench in the middle (YOU stands behind it at z -0.75)
  { const g = k.group(0, 0, 0, 0); k.box(2.4, 0.86, 0.85, M.woodD, 0, 0.43, 0, { p: g, r: 0.02 }); k.box(2.5, 0.07, 0.95, M.wood, 0, 0.9, 0, { p: g, r: 0.02 });
    for (const x of [-0.85, 0, 0.85]) { k.box(0.7, 0.6, 0.02, M.wood, x, 0.45, 0.43, { p: g, r: 0.01 }); k.box(0.14, 0.025, 0.03, M.brass, x, 0.65, 0.45, { p: g, r: 0.008 }); }
    tubeRack(T, k, -0.95, 0.935, -0.25, ['#ffd23a', '#ff6aa0', '#3a9ad8', '#3fc06a', '#ff8a2a', '#e0302a'], g); flask(T, k, 1.05, 0.935, -0.25, S0(T, '#ffd23a', { roughness: 0.2 }), g); bottle(T, k, 0.8, 0.935, -0.3, M.amber, 0.24, g); }
  pendant(T, k, lamps, -1.6, 3.0, -0.8, { mat: S0(T, '#f8f0d8') }); pendant(T, k, lamps, 1.4, 3.0, -0.4, { mat: S0(T, '#f8f0d8') });
  return finish(T, R, { kind: 'lab', update: () => {}, gauge, gaugeSet,
    marks: { island: V(0, 0.935, 0), behind: V(0, 0, -0.78), gauge: V(GX, GY, ZB + 0.2), nurse: V(GX - 0.75, 0, ZB + 1.25), you2: V(GX + 0.6, 0, ZB + 1.6), bench: V(BXc, 0.935, BZ) },
    cams: { front: { p: V(0, 1.5, 4.5), l: V(0, 1.2, 0) } } }); }

// ================================================================= 5. OPERATING THEATRE 1939 =========================
export function theatre1939(T, o = {}) { const M = mats(T), R = room(T, 'theatre1939', LIGHT_MINT, new T.Vector3(-0.4, 0.8, 0.45)), { k, V, skip, lamps } = R;
  const W = 11, ZB = -3.4, H = 4.2;
  shell(T, k, { W, ZB, H, floor: M.terrazzo, dado: M.tileMint, upper: M.tileWhite, ceil: M.ceil, dadoH: 1.6, dadoUV: 0.9, rail: M.tileGreen, floorUV: 3 });
  backWindow(T, k, skip, -2.9, 2.35, 2.2, 2.7, ZB, { cols: 3, rows: 4, patchX: 1.2 });
  // dome lamp over the table
  { const g = new T.Group(); g.position.set(0, 3.05, -0.2); R.root.add(g); const kk = makeKit(T, g); kk.cyl(0.025, 0.025, 1.0, M.chrome, 0, 0.6, 0, { seg: 8 });
    kk.lathe([[0.05, 0.3], [0.45, 0.18], [0.78, -0.02], [0.8, -0.08], [0.05, 0.12]], M.enamel, 0, 0, 0, { seg: 40 }); kk.mesh(new T.TorusGeometry(0.8, 0.03, 8, 40), M.chrome, 0, -0.08, 0, { rot: [Math.PI / 2, 0, 0] });
    const fc = kk.mesh(new T.CircleGeometry(0.74, 40), basic(T, '#fffbea'), 0, -0.06, 0, { ink: 'none', cast: false }); fc.rotation.x = Math.PI / 2; hidden(fc); skip.push(fc);
    const L = new T.PointLight('#fffaf0', 4, 7, 1.5); L.position.set(0, 2.4, -0.2); L.userData.k = 4; R.root.add(L); lamps.push(L); noCheck(g); }
  // operating table along z (head end at -z): cast iron pedestal, chrome crank, mattress
  const TY = 0.92; { const g = k.group(0, 0, -0.2, 0); k.box(0.7, 0.1, 1.0, M.iron, 0, 0.05, 0, { p: g, r: 0.03 }); k.cyl(0.13, 0.17, TY - 0.2, S0(T, '#2f6a5a', { roughness: 0.35 }), 0, (TY - 0.2) / 2 + 0.08, 0, { p: g, seg: 18 });
    k.box(0.64, 0.1, 2.0, M.enamel, 0, TY - 0.12, 0, { p: g, r: 0.02 }); k.box(0.6, 0.1, 1.95, S0(T, '#2a6a8a', { roughness: 0.55 }), 0, TY - 0.03, 0, { p: g, r: 0.04 });
    k.mesh(new T.TorusGeometry(0.1, 0.012, 6, 16), M.chrome, 0.36, 0.5, 0.3, { p: g, rot: [0, Math.PI / 2, 0] }); }
  // Boyle anaesthesia machine (left of the head end): frame, glass bottles, gas cylinders, a rubber bag
  { const g = k.group(-1.7, 0, -1.3, 0.4); k.box(0.7, 0.05, 0.45, M.chrome, 0, 0.9, 0, { p: g, r: 0.01 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.02, 0.02, 0.9, M.chrome, sx * 0.32, 0.45, sz * 0.2, { p: g, seg: 6 });
    for (const [x, c] of [[-0.2, '#3a4a5a'], [0.0, '#f4f4f0'], [0.2, '#2a6ad8']]) { k.cyl(0.08, 0.08, 0.8, S0(T, c), x, 0.45, -0.02, { p: g, seg: 12 }); k.cyl(0.03, 0.03, 0.08, M.brass, x, 0.88, -0.02, { p: g, seg: 8 }); }
    for (const x of [-0.18, 0.18]) { k.lathe([[0, 0], [0.09, 0], [0.1, 0.18], [0.04, 0.26], [0, 0.26]], M.glass, x, 0.93, 0, { p: g, seg: 14, ink: 'none' }); k.cyl(0.08, 0.085, 0.08, S0(T, x < 0 ? '#ffd23a' : '#3fc06a', { roughness: 0.2 }), x, 0.97, 0, { p: g, seg: 14 }); }
    k.box(0.5, 0.3, 0.1, M.white, 0, 1.4, -0.12, { p: g, r: 0.02 }); for (let i = 0; i < 3; i++) k.cyl(0.05, 0.05, 0.02, M.brass, -0.15 + i * 0.15, 1.42, -0.06, { p: g, seg: 12, rot: [Math.PI / 2, 0, 0] });
    k.sph(0.12, M.bag, 0.38, 1.0, 0.1, { p: g, s: [0.9, 1.3, 0.9] }); }
  // trolley with enamel basins and kidney dishes, a Mayo stand with instruments (right)
  { const g = k.group(1.7, 0, -0.9, -0.3); k.box(0.9, 0.04, 0.5, M.enamel, 0, 0.9, 0, { p: g, r: 0.01 }); k.box(0.86, 0.04, 0.46, M.enamel, 0, 0.35, 0, { p: g, r: 0.01 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.015, 0.015, 0.9, M.chrome, sx * 0.42, 0.45, sz * 0.22, { p: g, seg: 6 });
    k.lathe([[0, 0], [0.13, 0], [0.2, 0.08], [0.21, 0.09], [0, 0.02]], M.enamel, -0.22, 0.92, 0, { p: g, seg: 20 }); k.mesh(new T.TorusGeometry(0.205, 0.012, 6, 24), S0(T, '#2a4a8a'), -0.22, 1.01, 0, { p: g, rot: [Math.PI / 2, 0, 0] });
    k.box(0.3, 0.04, 0.14, M.enamel, 0.24, 0.94, 0.0, { p: g, r: 0.05 }); for (let i = 0; i < 4; i++) k.box(0.018, 0.008, 0.18, M.chrome, 0.14 + i * 0.06, 0.965, 0, { p: g, r: 0.003 });
    k.lathe([[0, 0], [0.1, 0], [0.15, 0.06], [0.16, 0.07], [0, 0.02]], M.enamel, 0.1, 0.37, 0, { p: g, seg: 18 }); }
  // glass instrument cabinet (right of the back wall), scrub sink, wall clock
  { const g = k.group(2.9, 0, ZB + 0.35, 0); k.box(1.3, 2.1, 0.5, M.enamel, 0, 1.05, 0, { p: g, r: 0.02 }); for (let j = 0; j < 3; j++) { k.box(1.15, 0.025, 0.4, M.glass, 0, 0.6 + j * 0.45, 0.02, { p: g, r: 0, ink: 'none' });
      for (let q = 0; q < 5; q++) k.cyl(0.04, 0.04, 0.14 + (q % 2) * 0.05, [M.amber, M.white, S0(T, '#3a9ad8'), M.chrome][(q + j) % 4], -0.44 + q * 0.22, 0.7 + j * 0.45, 0.02, { p: g, seg: 10 }); }
    k.mesh(new T.PlaneGeometry(1.15, 1.75), M.glass, 0, 1.1, 0.26, { p: g, ink: 'none', cast: false }); k.box(0.03, 1.75, 0.03, M.chrome, 0, 1.1, 0.27, { p: g, r: 0 }); }
  { const g = k.group(1.0, 0, ZB + 0.35, 0); k.lathe([[0, 0], [0.32, 0], [0.34, 0.2], [0.3, 0.22], [0, 0.1]], M.enamel, 0, 0.82, 0, { p: g, seg: 24 }); k.cyl(0.08, 0.1, 0.82, M.enamel, 0, 0.41, -0.05, { p: g, seg: 12 }); k.cyl(0.018, 0.018, 0.4, M.chrome, 0, 1.2, -0.25, { p: g, seg: 8 }); k.box(0.04, 0.04, 0.24, M.chrome, 0, 1.4, -0.14, { p: g, r: 0.01 }); }
  const clock = HO.wallClock(T, { r: 0.3, rim: '#2fa078' }); clock.position.set(0.0, 3.25, ZB + 0.13); R.root.add(clock); keepAll(clock); skip.push(clock);
  // round stool for the back-cut scene, a small steel side table with a dressing tray
  const SX = 3.0, SZ = 1.0; { const g = k.group(SX, 0, SZ, 0); k.cyl(0.2, 0.2, 0.06, S0(T, '#2f6a5a'), 0, 0.58, 0, { p: g, seg: 20 }); k.cyl(0.03, 0.03, 0.55, M.chrome, 0, 0.29, 0, { p: g, seg: 8 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.box(0.34, 0.025, 0.03, M.chrome, Math.cos(a) * 0.15, 0.03, Math.sin(a) * 0.15, { p: g, r: 0.005, rot: [0, -a, 0] }); } }
  { const g = k.group(SX + 1.25, 0, SZ - 0.6, 0); k.box(0.5, 0.03, 0.4, M.chrome, 0, 0.85, 0, { p: g, r: 0.005 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.012, 0.012, 0.85, M.chrome, sx * 0.23, 0.42, sz * 0.18, { p: g, seg: 6 }); k.box(0.3, 0.03, 0.2, M.enamel, 0, 0.88, 0, { p: g, r: 0.03 }); k.box(0.1, 0.04, 0.08, M.white, 0.05, 0.9, 0.02, { p: g, r: 0.01 }); }
  // a tall wall mirror (between the window and the sink) for the look-over-the-shoulder shots
  const MX = -0.55; k.box(0.86, 1.75, 0.06, M.woodD, MX, 1.45, ZB + 0.13, { r: 0.02 }); { const mm = k.mesh(new T.PlaneGeometry(0.72, 1.6), new T.MeshStandardMaterial({ color: '#cfe4f2', roughness: 0.05, metalness: 0.6 }), MX, 1.45, ZB + 0.17, { ink: 'none', cast: false }); mm.userData.inkClass = 'hidden';
    for (let i = 0; i < 3; i++) { const sl = k.mesh(new T.PlaneGeometry(0.1, 1.2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, toneMapped: false, depthWrite: false }), MX - 0.2 + i * 0.14, 1.5, ZB + 0.175, { ink: 'none', cast: false }); sl.rotation.z = 0.4; hidden(sl); skip.push(sl); } }
  const update = (t) => clock.userData.set(t, 1);
  return finish(T, R, { kind: 'theatre1939', update, clock,
    marks: { table: V(0, TY + 0.03, -0.2), head: V(0, TY, -1.0), surgL: V(-0.72, 0, -0.45), surgR: V(0.74, 0, -0.6), stool: V(SX, 0, SZ), stoolY: 0.61, behind: V(SX + 0.9, 0, SZ - 0.62), mirror: V(MX, 0, ZB + 0.2), mirrorC: V(MX, 1.45, ZB + 0.17), side: V(SX + 1.25, 0.9, SZ - 0.6) },
    cams: { front: { p: V(0, 1.7, 4.4), l: V(0, 1.2, -0.3) } } }); }

// ================================================================= 6. FATIGUE LAB (treadmill) =======================
export function fatigueLab(T, o = {}) { const M = mats(T), R = room(T, 'fatigueLab', LIGHT_WARM, new T.Vector3(0.45, 0.8, 0.4)), { k, V, skip, lamps } = R;
  const W = 11, ZB = -3.8, H = 3.9;
  shell(T, k, { W, ZB, H, floor: M.floor, dado: M.woodL, upper: M.plasterYel, ceil: M.ceil, dadoH: 1.1, dadoUV: [1.2, 1.1] });
  backWindow(T, k, skip, -3.0, 2.1, 1.8, 2.0, ZB, { cols: 2, rows: 3, patchX: 1.6 });
  // treadmill: belt along z (z -1.3 .. 1.3), top at BY
  const BY = 0.34, TL = 2.6, TWd = 0.9;
  { const g = k.group(0, 0, 0, 0); k.box(TWd + 0.3, 0.22, TL + 0.3, S0(T, '#2f7a5a', { roughness: 0.4 }), 0, 0.12, 0, { p: g, r: 0.03 });
    for (const sx of [-1, 1]) { k.box(0.14, 0.12, TL + 0.2, M.wood, sx * (TWd / 2 + 0.07), BY - 0.02, 0, { p: g, r: 0.02 }); for (const z of [-1.0, 0.2, 1.1]) k.cyl(0.025, 0.025, 0.7, M.chrome, sx * (TWd / 2 + 0.07), BY + 0.35, z, { p: g, seg: 8 }); k.cyl(0.03, 0.03, 2.2, M.chrome, sx * (TWd / 2 + 0.07), BY + 0.7, 0.05, { p: g, seg: 8, rot: [Math.PI / 2, 0, 0] }); }
    for (const z of [-TL / 2, TL / 2]) k.cyl(0.1, 0.1, TWd + 0.04, M.steel, 0, BY - 0.09, z, { p: g, seg: 16, rot: [0, 0, Math.PI / 2] });
    // motor housing and a speed dial on the right side
    k.box(0.45, 0.45, 0.6, S0(T, '#2f7a5a', { roughness: 0.4 }), TWd / 2 + 0.45, 0.25, 1.0, { p: g, r: 0.04 }); k.cyl(0.14, 0.14, 0.03, M.brass, TWd / 2 + 0.45, 0.56, 1.0, { p: g, seg: 20 });
    const dd = k.mesh(new T.CircleGeometry(0.12, 24), new T.MeshStandardMaterial({ map: dialTex(T, 'MPH'), roughness: 0.4 }), TWd / 2 + 0.45, 0.58, 1.0, { p: g, ink: 'none' }); dd.rotation.x = -Math.PI / 2; }
  const beltMat = new T.MeshStandardMaterial({ map: beltTex(T).clone(), roughness: 0.8 }); beltMat.map.needsUpdate = true; beltMat.map.repeat.set(1, 4);
  const belt = new T.Mesh(new T.PlaneGeometry(TWd, TL), beltMat); belt.rotation.x = -Math.PI / 2; belt.position.set(0, BY + 0.005, 0); belt.receiveShadow = true; R.root.add(belt); belt.userData.keep = true; belt.userData.noCheck = true; belt.userData.inkClass = 'hidden';
  // blue mat behind the treadmill
  k.box(1.7, 0.12, 1.3, M.mat, 0, 0.06, -2.2, { r: 0.05 }); for (let i = 1; i < 3; i++) k.box(1.7, 0.125, 0.02, S0(T, '#1f5ab8'), 0, 0.062, -2.2 - 0.65 + i * 0.43, { r: 0, ink: 'none' });
  // instrument wall: three dials, a kymograph drum with paper, a gas meter
  { const g = k.group(2.4, 0, ZB + 0.3, 0); k.box(2.4, 1.5, 0.3, M.woodD, 0, 1.9, -0.05, { p: g, r: 0.03 }); k.box(2.6, 0.9, 0.55, M.wood, 0, 0.45, 0.05, { p: g, r: 0.03 });
    ['O2', 'CO2', 'PULSE'].forEach((n, i) => { const x = -0.75 + i * 0.75; k.mesh(new T.TorusGeometry(0.27, 0.035, 8, 32), M.brass, x, 2.1, 0.12, { p: g }); const f = k.mesh(new T.CircleGeometry(0.26, 32), new T.MeshStandardMaterial({ map: dialTex(T, n), roughness: 0.4 }), x, 2.1, 0.12, { p: g, ink: 'none' }); f.userData.inkClass = 'hidden'; });
    k.box(0.6, 0.35, 0.3, S0(T, '#c8302a', { roughness: 0.4 }), 0.75, 1.45, 0.15, { p: g, r: 0.03 }); k.cyl(0.08, 0.08, 0.02, M.white, 0.75, 1.48, 0.31, { p: g, seg: 16, rot: [Math.PI / 2, 0, 0] }); }
  const drum = new T.Group(); drum.position.set(1.95, 1.18, ZB + 0.55); R.root.add(drum); keepAll(drum); noCheck(drum);
  { const kk = makeKit(T, drum); const pm = new T.MeshStandardMaterial({ map: paperTex(T).clone(), roughness: 0.8 }); pm.map.needsUpdate = true; const d = kk.cyl(0.18, 0.18, 0.36, pm, 0, 0, 0, { seg: 28 }); drum.userData.paper = pm.map; kk.cyl(0.02, 0.02, 0.5, M.chrome, 0, 0, 0, { seg: 6 }); kk.box(0.02, 0.02, 0.3, M.brass, 0.0, 0.05, 0.3, { r: 0.004 }); }
  // rubber gas bags hanging on a rail (left wall area), the hose pole beside the treadmill
  { const g = k.group(-2.6, 0, ZB + 0.35, 0); k.box(1.8, 0.05, 0.05, M.chrome, 0, 2.6, 0, { r: 0, p: g }); for (let i = 0; i < 4; i++) { const x = -0.65 + i * 0.43; k.cyl(0.008, 0.008, 0.3, M.chrome, x, 2.45, 0, { p: g, seg: 4 }); k.sph(0.18, [M.bag, S0(T, '#c86a2a'), M.bag, S0(T, '#e0903a')][i], x, 2.0, 0.05, { p: g, s: [0.85, 1.35, 0.6] }); } }
  const HX = -0.85, HZ = 0.35; k.box(0.4, 0.05, 0.4, M.iron, HX, 0.025, HZ, { r: 0.01 }); k.cyl(0.025, 0.025, 2.0, M.chrome, HX, 1.0, HZ, { seg: 8 }); k.box(0.1, 0.1, 0.1, M.brass, HX, 1.95, HZ, { r: 0.02 }); k.cyl(0.07, 0.07, 0.25, S0(T, '#3a9ad8'), HX - 0.08, 1.6, HZ, { seg: 12 });
  // chalkboard with a graph on the left of the back wall
  { k.box(1.9, 1.1, 0.08, M.woodD, -0.6, 2.25, ZB + 0.13, { r: 0.02 }); const b = k.mesh(new T.PlaneGeometry(1.75, 0.95), M.board2, -0.6, 2.25, ZB + 0.18, { ink: 'none', cast: false }); b.userData.inkClass = 'hidden'; }
  pendant(T, k, lamps, 0.0, 3.1, 0.0, { mat: S0(T, '#f8f0d8') }); pendant(T, k, lamps, 2.4, 3.1, -1.5, { mat: S0(T, '#f8f0d8') });
  const update = (t, s, q = {}) => { const sp = q.belt ?? 0; beltMat.map.offset.y = fract(-(q.beltPos ?? t * sp) / TL * 4); drum.rotation.y = t * 0.6; drum.userData.paper.offset.x = fract(t * 0.05); };
  return finish(T, R, { kind: 'fatigueLab', update, belt, beltY: BY, drum,
    marks: { belt: V(0, BY, 0.15), mat: V(0, 0.12, -2.2), sci: V(1.55, 0, 0.75), hose: V(HX, 1.95, HZ), dials: V(2.4, 2.1, ZB + 0.45) },
    cams: { front: { p: V(1.6, 1.7, 4.5), l: V(0, 1.1, -0.5) } } }); }

// ================================================================= cast specs =======================================
const coat = (shirt, o = {}) => ({ base: shirt, coat: o.coat || '#f8f6f0', lapels: o.lapels || '#eceae2', shirt, collar: '#ffffff', buttons: o.buttons || '#d8d4cc', trousers: o.trousers || '#3a3a4a', seed: o.seed || 3 });
export const youSpec = (o = {}) => ({ seed: 33, hat: 'none', hair: '#1a1214', hairStyle: 'side', costume: coat('#bcd8f4', { trousers: '#34364a', seed: 33 }), legC: '#34364a', shoe: '#2a1a14', sleeve: '#f8f6f0', ...o });
export const colleagueSpec = (o = {}) => ({ seed: 47, hat: 'none', hair: '#6a3a1e', hairStyle: 'bowl', glasses: true, costume: coat('#f4e8b8', { trousers: '#5a4636', seed: 47 }), legC: '#5a4636', shoe: '#3a2418', sleeve: '#f8f6f0', ...o });
export const doc1Spec = (o = {}) => ({ seed: 61, hat: 'none', hair: '#d8d4cc', hairStyle: 'side', tache: true, tacheC: '#cfcac0', costume: coat('#f0d0d8', { trousers: '#3a3040', seed: 61 }), legC: '#3a3040', shoe: '#2a1a14', sleeve: '#f8f6f0', ...o });
export const doc2Spec = (o = {}) => ({ seed: 64, hat: 'none', hair: '#4a3a36', hairStyle: 'bowl', costume: coat('#c8e8d0', { trousers: '#2a3a4a', seed: 64 }), legC: '#2a3a4a', shoe: '#2a1a14', sleeve: '#f8f6f0', drawExtra: headMirrorDraw, ...o });
export const nurseSpec = (o = {}) => ({ seed: 72, hat: 'none', hair: '#8a4a22', hairStyle: 'bun', costume: { base: '#f8f6f0', collar: '#ffffff', buttons: '#cfd8e0', apron: '#ffffff', trousers: null, seed: 72 }, legC: '#e8dcd0', shoe: '#f4f4f0', sleeve: '#f8f6f0', ...o });
export const teen1Spec = (o = {}) => ({ seed: 81, hat: 'none', hair: '#c8642a', hairStyle: 'side', R: 0.26, top: 1.44, hip: 0.82, costume: { base: '#f8f4ea', vest: '#2a6ad8', vestStripe: '#ffd23a', collar: '#ffffff', trousers: '#7a5a3a', seed: 81 }, legC: '#7a5a3a', shoe: '#3a2418', sleeve: '#f8f4ea', ...o });
export const teen2Spec = (o = {}) => ({ seed: 84, hat: 'none', hair: '#4a2414', hairStyle: 'bob', R: 0.26, top: 1.3, hip: 0.72, costume: { base: '#ffe9a8', coat: '#e8402e', buttons: '#ffffff', collar: '#ffffff', trousers: '#2a5ab8', seed: 84 }, legC: '#e8d0c8', shoe: '#8a2a2a', sleeve: '#e8402e', ...o });
export const patientSpec = (o = {}) => HO.gownSpec({ seed: 91, hat: 'none', hair: '#3a2a22', hairStyle: 'bowl' }, { gown: '#9fd0f0' });
// dark rings under the eyes (tired): drawn on the face layer in the old face frame (eye at S/2 +- 70 S/512, 0.55 S)
export function tiredDraw(x, S) { const u = S / 512; x.save(); x.strokeStyle = 'rgba(110,80,140,.55)'; x.lineCap = 'round';
  for (const d of [-1, 1]) { x.lineWidth = 9 * u; x.beginPath(); x.arc(S / 2 + d * 70 * u, 0.55 * S + 10 * u, 30 * u, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke(); x.lineWidth = 5 * u; x.beginPath(); x.arc(S / 2 + d * 70 * u, 0.55 * S + 18 * u, 26 * u, 0.3 * Math.PI, 0.7 * Math.PI); x.stroke(); } x.restore(); }
export const tiredSpec = (base) => ({ ...base, drawExtra: tiredDraw });
// head mirror on the forehead (a 1930s doctor): band + round silver mirror with a centre hole
export function headMirrorDraw(x, S) { const u = S / 512; x.save(); x.strokeStyle = '#3a3a44'; x.lineWidth = 9 * u; x.beginPath(); x.moveTo(S * 0.18, 0.36 * S); x.quadraticCurveTo(S / 2, 0.3 * S, S * 0.82, 0.36 * S); x.stroke();
  const cx = S / 2 + 60 * u, cy = 0.31 * S, r = 52 * u; const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 0, cx, cy, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#cfd8e4'); g.addColorStop(1, '#8a98aa');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.lineWidth = 7 * u; x.strokeStyle = INKC; x.stroke(); x.fillStyle = INKC; x.beginPath(); x.arc(cx, cy, 9 * u, 0, TAU); x.fill(); x.restore(); }

// ================================================================= fits (parented to a figure) ======================
// red bow tie under the chin (body-local; the torso top is c.TOP)
export function bowTie(T, o = {}) { const g = new T.Group(); g.name = 'bowTie'; const k = makeKit(T, g), m = new T.MeshStandardMaterial({ color: o.color || '#e0201c', roughness: 0.45 });
  for (const sd of [-1, 1]) { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(sd * 0.11, 0.055); s.quadraticCurveTo(sd * 0.125, 0, sd * 0.11, -0.055); s.closePath(); k.ext(s, 0.03, m, 0, 0, 0, { bevel: 0.008 }); }
  k.box(0.04, 0.05, 0.04, m, 0, 0, 0.004, { r: 0.012 }); noCheck(g); g.traverse(q => { q.castShadow = false; });
  g.userData.fit = (c, dy = 0, dz = 0) => { c.body.add(g); g.position.set(0, c.TOP - 0.06 + dy, 0.165 + dz); g.visible = true; return g; }; return g; }
// white 1930s nurse cap perched on the back of the head (head-local)
export function nurseCap(T) { const g = new T.Group(); g.name = 'nurseCap'; const k = makeKit(T, g), m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 });
  k.box(0.36, 0.1, 0.05, m, 0, 0.0, 0, { r: 0.02 }); const s = new T.Shape(); s.moveTo(-0.2, 0); s.lineTo(0.2, 0); s.lineTo(0.15, 0.13); s.quadraticCurveTo(0, 0.17, -0.15, 0.13); s.closePath(); k.ext(s, 0.04, m, 0, 0.03, -0.02, { bevel: 0.01 });
  k.box(0.37, 0.025, 0.055, new T.MeshStandardMaterial({ color: '#2a4ab8', roughness: 0.5 }), 0, -0.02, 0.003, { r: 0.006 }); noCheck(g); g.traverse(q => { q.castShadow = false; });
  g.userData.fit = (c) => { c.head.add(g); g.position.set(0, c.R * 0.86, -0.02); g.rotation.set(-0.15, 0, 0); g.visible = true; return g; }; return g; }
// breathing mouthpiece (head-local, in front of the mouth); userData.tip(world) gives the hose end
export function mouthpiece(T) { const g = new T.Group(); g.name = 'mouthpiece'; const k = makeKit(T, g); k.cyl(0.05, 0.05, 0.05, new T.MeshStandardMaterial({ color: '#2c2a30', roughness: 0.6 }), 0, 0, 0.02, { rot: [Math.PI / 2, 0, 0], seg: 14 });
  k.cyl(0.075, 0.075, 0.03, new T.MeshStandardMaterial({ color: '#d84a2a', roughness: 0.5 }), 0, 0, 0.06, { rot: [Math.PI / 2, 0, 0], seg: 14 }); k.box(0.04, 0.03, 0.05, new T.MeshStandardMaterial({ color: '#2c2a30' }), 0, -0.04, 0.08, { r: 0.008 }); noCheck(g);
  g.userData.fit = (c) => { c.head.add(g); g.position.set(0, -c.R * 0.42, 0.06); g.visible = true; return g; };
  g.userData.tip = (v) => g.localToWorld(v.set(0, -0.06, 0.1)); return g; }

// ================================================================= props ============================================
const lam = (T, mat) => mat;
export function fruitBowl(T) { const M = mats(T), g = new T.Group(); g.name = 'fruitBowl'; const k = makeKit(T, g);
  k.lathe([[0, 0], [0.12, 0], [0.13, 0.02], [0.28, 0.12], [0.3, 0.14], [0.27, 0.13], [0.1, 0.03], [0, 0.03]], S0(T, '#3a8ad8', { roughness: 0.3 }), 0, 0, 0, { seg: 28 });
  const fruits = []; const add = (geo, mat, x, y, z, rot = [0, 0, 0]) => { const p = new T.Group(); p.position.set(x, y, z); g.add(p); const m = new T.Mesh(geo, mat); m.rotation.set(...rot); m.castShadow = true; p.add(m); fruits.push({ m: p, home: p.position.clone(), rot: p.rotation.clone() }); return p; };
  const orange = S0(T, '#ff8a14', { roughness: 0.55 }), lemon = S0(T, '#ffe03a', { roughness: 0.5 }), apple = S0(T, '#e8302a', { roughness: 0.35 }), lime = S0(T, '#7ad040', { roughness: 0.5 });
  add(new T.SphereGeometry(0.085, 18, 14), orange, -0.1, 0.13, 0.04); add(new T.SphereGeometry(0.085, 18, 14), orange, 0.1, 0.13, -0.02); add(new T.SphereGeometry(0.08, 18, 14), apple, 0.0, 0.14, 0.12);
  const lg = new T.SphereGeometry(0.07, 16, 12); lg.scale(1.35, 1, 1); add(lg, lemon, 0.0, 0.2, -0.08, [0, 0.4, 0]); add(new T.SphereGeometry(0.085, 18, 14), orange, 0.02, 0.25, 0.04);
  const lg2 = new T.SphereGeometry(0.06, 16, 12); lg2.scale(1.3, 1, 1); add(lg2, lime, -0.16, 0.18, -0.06, [0, -0.6, 0]);
  // a banana (tube)
  { const p = new T.Group(); p.position.set(0.14, 0.2, 0.08); g.add(p); const cv = new T.CatmullRomCurve3([new T.Vector3(-0.12, 0.03, 0), new T.Vector3(-0.04, -0.02, 0), new T.Vector3(0.06, -0.01, 0), new T.Vector3(0.13, 0.05, 0)]);
    const m = new T.Mesh(new T.TubeGeometry(cv, 16, 0.03, 8), S0(T, '#ffd23a', { roughness: 0.5 })); m.castShadow = true; p.add(m); fruits.push({ m: p, home: p.position.clone(), rot: p.rotation.clone() }); }
  fruits.forEach(f => { f.m.traverse(q => { q.userData.keep = true; }); }); g.userData.fruits = fruits; noCheck(g); return g; }
export function bin(T) { const M = mats(T), g = new T.Group(); g.name = 'bin'; const k = makeKit(T, g); k.lathe([[0, 0], [0.17, 0], [0.2, 0.45], [0.21, 0.46], [0.205, 0.47], [0.19, 0.46], [0.16, 0.02], [0, 0.02]], S0(T, '#f4ecd8', { roughness: 0.3 }), 0, 0, 0, { seg: 26 });
  k.mesh(new T.TorusGeometry(0.205, 0.012, 6, 26), S0(T, '#2f8a6a'), 0, 0.46, 0, { rot: [Math.PI / 2, 0, 0] }); k.box(0.1, 0.02, 0.06, M.chrome, 0, 0.02, 0.21, { r: 0.008 });
  const lid = new T.Group(); lid.position.set(0, 0.47, -0.2); g.add(lid); k.cyl(0.21, 0.21, 0.02, S0(T, '#2f8a6a'), 0, 0, 0.2, { p: lid, seg: 26 }); lid.rotation.x = -1.3; keepAll(lid); noCheck(g); g.userData.lid = lid; return g; }
export function vitJar(T) { const M = mats(T), g = new T.Group(); g.name = 'vitJar'; const k = makeKit(T, g); k.cyl(0.08, 0.08, 0.2, M.glass, 0, 0.1, 0, { seg: 18, ink: 'none' });
  for (let i = 0; i < 14; i++) k.sph(0.022, S0(T, '#ff9a1c', { roughness: 0.3 }), Math.cos(i * 2.4) * 0.045, 0.03 + Math.floor(i / 5) * 0.035, Math.sin(i * 2.4) * 0.045, { seg: 8 });
  k.cyl(0.085, 0.085, 0.04, S0(T, '#e0302a', { roughness: 0.3 }), 0, 0.22, 0, { seg: 18 });
  const lb = new T.Mesh(new T.CylinderGeometry(0.083, 0.083, 0.09, 20, 1, true, -0.9, 1.8), new T.MeshStandardMaterial({ map: signTex(T, 'VITAMIN C', { bg: '#fff8e0', size: 120, w: 1024, h: 260 }), roughness: 0.6 })); lb.position.y = 0.1; lb.rotation.y = 0; g.add(lb); lb.userData.inkClass = 'hidden';
  noCheck(g); return g; }
// food chart on an easel; userData.set(k) draws the big red X over the fruit and veg (two strokes)
export function foodChart(T) { const M = mats(T), g = new T.Group(); g.name = 'foodChart'; const k = makeKit(T, g);
  for (const sx of [-1, 1]) { const l = k.box(0.05, 1.9, 0.05, M.woodD, sx * 0.42, 0.93, 0.05, { r: 0.01 }); l.rotation.z = sx * 0.06; } const b = k.box(0.05, 1.7, 0.05, M.woodD, 0, 0.85, -0.38, { r: 0.01 }); b.rotation.x = 0.25;
  k.box(0.96, 0.05, 0.12, M.woodD, 0, 0.7, 0.1, { r: 0.01 });
  const board = new T.Group(); board.position.set(0, 1.32, 0.1); board.rotation.x = -0.08; g.add(board);
  k.box(0.9, 1.2, 0.03, M.woodD, 0, 0, -0.02, { p: board, r: 0.01 }); const face = k.mesh(new T.PlaneGeometry(0.84, 1.12), new T.MeshStandardMaterial({ map: chartTex(T), roughness: 0.8 }), 0, 0, 0.0, { p: board, ink: 'none' }); face.userData.inkClass = 'hidden';
  const xm = new T.MeshBasicMaterial({ color: '#e81a14', toneMapped: false }); const strokes = [];
  for (const [x0, y0, x1, y1] of [[-0.36, 0.37, 0.36, -0.08], [0.36, 0.37, -0.36, -0.08]]) { const s = new T.Group(); s.position.set(x0, y0, 0.012); s.rotation.z = Math.atan2(y1 - y0, x1 - x0); board.add(s);
    const m = new T.Mesh(new T.BoxGeometry(1, 0.075, 0.01), xm); m.position.x = 0.5; s.add(m); m.userData.inkClass = 'hidden'; m.renderOrder = 3; s.userData.len = Math.hypot(x1 - x0, y1 - y0); strokes.push({ s, m }); }
  g.userData.board = board; g.userData.set = (kk) => { strokes.forEach((q, i) => { const p = clamp(kk * 2 - i); q.s.visible = p > 0.01; q.s.scale.set(Math.max(1e-3, p * q.s.userData.len), 1, 1); }); };
  g.userData.tip = (kk) => { const i = kk < 0.5 ? 0 : 1, p = clamp(kk * 2 - i), q = strokes[i]; q.s.updateMatrixWorld(true); return q.s.localToWorld(new T.Vector3(p, 0, 0.02)); };
  g.userData.set(0); noCheck(g); return g; }
// cafeteria tray: crackers, a cheese wedge, two eggs (one in a cup), two chocolate bars, a coffee
export function tray(T) { const M = mats(T), g = new T.Group(); g.name = 'tray'; const k = makeKit(T, g);
  k.box(0.6, 0.025, 0.42, S0(T, '#c8743a', { roughness: 0.4 }), 0, 0.012, 0, { r: 0.01 }); k.box(0.62, 0.035, 0.02, S0(T, '#a85a2a'), 0, 0.03, 0.21, { r: 0.008 }); k.box(0.62, 0.035, 0.02, S0(T, '#a85a2a'), 0, 0.03, -0.21, { r: 0.008 });
  k.cyl(0.13, 0.12, 0.02, M.white, -0.12, 0.035, 0.02, { seg: 24 }); k.mesh(new T.TorusGeometry(0.115, 0.006, 6, 24), S0(T, '#2a6ad8'), -0.12, 0.046, 0.02, { rot: [Math.PI / 2, 0, 0] });
  const crk = S0(T, '#f2c878', { roughness: 0.8 }); for (let i = 0; i < 4; i++) { const x = -0.2 + (i % 2) * 0.08, z = -0.02 + Math.floor(i / 2) * 0.08; k.box(0.07, 0.012, 0.07, crk, x, 0.052 + i * 0.003, z, { r: 0.006, rot: [0, i * 0.3, 0] }); }
  { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.12, 0); s.lineTo(0.0, 0.07); s.closePath(); const ch = k.ext(s, 0.07, S0(T, '#ffd23a', { roughness: 0.5 }), -0.06, 0.05, 0.06, { bevel: 0.006 }); ch.rotation.x = -Math.PI / 2; ch.position.y = 0.045; for (const [a, b] of [[-0.03, 0.08], [0.01, 0.075]]) k.sph(0.008, S0(T, '#e0b018'), a, 0.083, b, { seg: 6 }); }
  const egg = new T.SphereGeometry(0.03, 14, 12); egg.scale(1, 1.3, 1); for (const [x, z] of [[0.04, -0.09]]) { const e = new T.Mesh(egg, S0(T, '#fbf4e4', { roughness: 0.4 })); e.position.set(x, 0.055, z); e.rotation.z = 1.4; e.castShadow = true; g.add(e); }
  k.lathe([[0, 0], [0.025, 0], [0.012, 0.025], [0.04, 0.05], [0, 0.05]], S0(T, '#ffd23a', { roughness: 0.3 }), 0.1, 0.025, -0.1, { seg: 16 }); { const e = new T.Mesh(egg, S0(T, '#fbf4e4', { roughness: 0.4 })); e.position.set(0.1, 0.105, -0.1); g.add(e); }
  const cm = new T.MeshStandardMaterial({ map: chocTex(T), roughness: 0.5 }); for (const [x, z, r] of [[0.15, 0.08, 0.2], [0.2, 0.0, -0.15]]) { const b = k.box(0.16, 0.022, 0.06, cm, x, 0.04 + (x > 0.17 ? 0.024 : 0), z, { r: 0.006, rot: [0, r, 0] }); }
  k.lathe([[0, 0], [0.035, 0], [0.042, 0.07], [0, 0.07]], M.white, 0.24, 0.025, -0.12, { seg: 16 }); k.cyl(0.037, 0.037, 0.004, S0(T, '#5a3216'), 0.24, 0.09, -0.12, { seg: 16 });
  noCheck(g); return g; }
export function ojGlass(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'ojGlass'; const k = makeKit(T, g), s = o.s ?? 1;
  k.lathe([[0, 0], [0.04 * s, 0], [0.05 * s, 0.16 * s], [0, 0.16 * s]], M.glass, 0, 0, 0, { seg: 18, ink: 'none' }); k.lathe([[0, 0.004], [0.037 * s, 0.004], [0.046 * s, 0.13 * s], [0, 0.13 * s]], M.oj, 0, 0, 0, { seg: 18 });
  const sl = k.mesh(new T.CylinderGeometry(0.03 * s, 0.03 * s, 0.008 * s, 16, 1, false, 0, Math.PI), S0(T, '#ffb03a'), 0.04 * s, 0.155 * s, 0, { rot: [Math.PI / 2, 0, 0.3] }); void sl;
  noCheck(g); g.traverse(q => { q.castShadow = false; }); return g; }
export function testTube(T) { const M = mats(T), g = new T.Group(); g.name = 'testTube'; const k = makeKit(T, g); k.cyl(0.022, 0.022, 0.22, M.glass, 0, 0.11, 0, { seg: 12, ink: 'none' }); k.sph(0.022, M.glass, 0, 0.0, 0, { seg: 12 });
  k.cyl(0.019, 0.019, 0.1, S0(T, '#ffe9a0', { roughness: 0.15, emissive: '#5a4a10', emissiveIntensity: 0.2 }), 0, 0.05, 0, { seg: 12 }); k.cyl(0.025, 0.02, 0.03, S0(T, '#e0302a'), 0, 0.23, 0, { seg: 12 }); noCheck(g); g.traverse(q => { q.castShadow = false; }); return g; }
export function scalpel(T) { const M = mats(T), g = new T.Group(); g.name = 'scalpel'; const k = makeKit(T, g); k.box(0.012, 0.012, 0.13, M.chrome, 0, 0, 0, { r: 0.004 });
  const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.004, 0.05); s.quadraticCurveTo(0.018, 0.03, 0.012, 0); s.closePath(); const b = k.ext(s, 0.002, S0(T, '#f4f8ff', { metalness: 0.8, roughness: 0.1 }), 0, 0, 0.065, { bevel: 0.001 }); b.rotation.x = Math.PI / 2; noCheck(g); g.traverse(q => { q.castShadow = false; }); return g; }
export function clipboard(T) { const M = mats(T), g = new T.Group(); g.name = 'clipboard'; const k = makeKit(T, g); k.box(0.24, 0.32, 0.012, M.woodL, 0, 0, 0, { r: 0.006 }); k.box(0.2, 0.26, 0.004, M.white, 0, -0.02, 0.008, { r: 0 }); k.box(0.1, 0.03, 0.02, M.chrome, 0, 0.15, 0.01, { r: 0.006 });
  const lm = basic(T, '#3a3a5a'); for (let i = 0; i < 5; i++) { const l = new T.Mesh(new T.PlaneGeometry(0.15, 0.006), lm); l.position.set(0, 0.06 - i * 0.04, 0.011); g.add(l); } noCheck(g); g.traverse(q => { q.castShadow = false; }); return g; }
// the sign-up sheet on a desk with a fountain pen
export function form(T) { const M = mats(T), g = new T.Group(); g.name = 'form'; const k = makeKit(T, g); const p = k.mesh(new T.PlaneGeometry(0.3, 0.4), new T.MeshStandardMaterial({ map: formTex(T), roughness: 0.8 }), 0, 0.004, 0, { ink: 'none' }); p.rotation.x = -Math.PI / 2;
  const pen = new T.Group(); g.add(pen); k.cyl(0.008, 0.008, 0.14, M.bakelite, 0, 0, 0, { p: pen, seg: 8, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.0085, 0.0085, 0.02, M.brass, 0, 0, 0.03, { p: pen, seg: 8, rot: [Math.PI / 2, 0, 0] }); g.userData.pen = pen; noCheck(g); return g; }
// the CU back patch for the cut: a big rounded panel of back skin (shoulder blades, spine); userData.set(state, gap):
// state 0 = fresh (red line, black stitches) .. 1 = healed (faint pink line, stitch dots); gap 0..1 parts the seam
// (a pale-pink open line, no blood). Origin at the panel centre, facing +z, about 1.2 x 1.0 m.
export function backCut(T, o = {}) { const g = new T.Group(); g.name = 'backCut'; const k = makeKit(T, g), base = o.skin || '#f2cfc0';
  // smooth back skin: soft light falloff, a gentle spine groove and shoulder-blade shading (no blotches)
  const sk = cache(T, 'cbackskin' + base, () => canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
    const rg = x.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.5, w * 0.62); rg.addColorStop(0, 'rgba(255,240,232,.55)'); rg.addColorStop(1, 'rgba(200,130,120,.35)'); x.fillStyle = rg; x.fillRect(0, 0, w, h);
    x.filter = 'blur(10px)'; x.strokeStyle = 'rgba(190,120,110,.45)'; x.lineWidth = 16; x.beginPath(); x.moveTo(w / 2, h * 0.12); x.lineTo(w / 2, h * 0.95); x.stroke();
    x.lineWidth = 14; x.strokeStyle = 'rgba(200,130,120,.35)'; for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + sd * 120, h * 0.34, 62, 92, sd * 0.35, 0.3, 2.5); x.stroke(); } x.filter = 'none'; }));
  sk.repeat.set(1 / 1.5, 1 / 1.5); sk.offset.set(0.5, 0.5); sk.wrapS = sk.wrapT = T.ClampToEdgeWrapping;
  const mat = new T.MeshStandardMaterial({ map: sk, roughness: 0.55 });
  // torso outline: broad shoulders, tapering to the waist, the neck at the top
  const S = new T.Shape(); S.moveTo(-0.46, -0.62); S.quadraticCurveTo(-0.5, -0.1, -0.62, 0.3); S.quadraticCurveTo(-0.66, 0.5, -0.4, 0.52); S.quadraticCurveTo(-0.2, 0.55, -0.13, 0.62);
  S.lineTo(0.13, 0.62); S.quadraticCurveTo(0.2, 0.55, 0.4, 0.52); S.quadraticCurveTo(0.66, 0.5, 0.62, 0.3); S.quadraticCurveTo(0.5, -0.1, 0.46, -0.62); S.closePath();
  const tor = k.ext(S, 0.12, mat, 0, 0, -0.18, { bevel: 0.07 }); void tor;
  // neck and the back of the head (dark slicked hair)
  k.cyl(0.13, 0.14, 0.3, mat, 0, 0.72, -0.1, { seg: 20 }); const hd = k.sph(0.3, S0(T, '#1a1214', { roughness: 0.45 }), 0, 1.02, -0.12, { seg: 24 }); hd.scale.set(1, 1.08, 0.95);
  for (const sd of [-1, 1]) { const ear = k.sph(0.06, mat, sd * 0.29, 0.98, -0.08, { seg: 12 }); ear.scale.set(0.5, 1, 0.8); }
  // gown edges either side (the back opening of the gown)
  const gm = new T.MeshStandardMaterial({ color: o.gown || '#9fd0f0', roughness: 0.8 }); for (const sd of [-1, 1]) { const gg = k.box(0.24, 1.0, 0.3, gm, sd * 0.6, -0.14, -0.06, { r: 0.1 }); gg.rotation.set(0, sd * 0.15, sd * 0.06); } k.box(1.2, 0.2, 0.3, gm, 0, -0.66, -0.06, { r: 0.09 });
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const decal = new T.Mesh(new T.PlaneGeometry(0.8, 0.2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })); decal.position.set(0.1, -0.08, 0.018); decal.rotation.z = 0.05; g.add(decal); hidden(decal); decal.userData.noDepth = false;
  let last = ''; g.userData.set = (state = 0, gap = 0, len = 1) => { const s = Math.round(clamp(state) * 20) / 20, gp = Math.round(clamp(gap) * 20) / 20, ln = Math.round(clamp(len) * 30) / 30, key = s + '|' + gp + '|' + ln; if (key === last) return; last = key;
    x.clearRect(0, 0, 1024, 256); const x0 = 90, x1 = 90 + 844 * ln, cy = 128; if (ln <= 0.001) { tex.needsUpdate = true; return; }
    if (gp > 0.01) { const hgt = 8 + 46 * gp; x.fillStyle = '#e06a7a'; x.strokeStyle = INKC; x.lineWidth = 6; x.beginPath(); x.moveTo(x0, cy); x.quadraticCurveTo((x0 + x1) / 2, cy - hgt, x1, cy); x.quadraticCurveTo((x0 + x1) / 2, cy + hgt, x0, cy); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#f8a0aa'; x.beginPath(); x.moveTo(x0 + 30, cy); x.quadraticCurveTo((x0 + x1) / 2, cy - hgt * 0.55, x1 - 30, cy); x.quadraticCurveTo((x0 + x1) / 2, cy + hgt * 0.4, x0 + 30, cy); x.fill();
      x.strokeStyle = 'rgba(23,18,28,.85)'; x.lineWidth = 5; for (let u = x0 + 50; u < x1 - 30; u += 70) { const hh = hgt * Math.sin(Math.PI * (u - x0) / (x1 - x0)); x.beginPath(); x.moveTo(u - 8, cy - hh - 16); x.lineTo(u - 8, cy - hh + 2); x.moveTo(u + 8, cy + hh - 2); x.lineTo(u + 8, cy + hh + 16); x.stroke(); } }
    else { const r = Math.round(200 + 50 * s), gg = Math.round(40 + 130 * s), b = Math.round(50 + 130 * s); x.strokeStyle = `rgb(${r},${gg},${b})`; x.lineWidth = 16 - 8 * s; x.beginPath(); x.moveTo(x0, cy); x.lineTo(x1, cy); x.stroke();
      if (s < 0.95) { x.strokeStyle = `rgba(23,18,28,${1 - s * 0.7})`; x.lineWidth = 6; for (let u = x0 + 40; u < x1 - 10; u += 70) { x.beginPath(); x.moveTo(u - 14, cy - 30); x.lineTo(u + 14, cy + 30); x.stroke(); } }
      else { x.fillStyle = 'rgba(200,120,130,.6)'; for (let u = x0 + 40; u < x1 - 10; u += 70) { x.beginPath(); x.arc(u, cy - 22, 5, 0, TAU); x.arc(u, cy + 22, 5, 0, TAU); x.fill(); } } }
    tex.needsUpdate = true; };
  g.userData.set(0, 0, 1); g.userData.cutLine = (k2) => new T.Vector3(0.1 - 0.4 + 0.8 * (90 + 844 * k2) / 1024, -0.08, 0.03); noCheck(g); return g; }
// a big CU forearm (rolled white sleeve, mauve-pink skin, hand) along +x from the elbow; userData.set(rough 0..1)
export function roughArm(T, o = {}) { const g = new T.Group(); g.name = 'roughArm'; const k = makeKit(T, g), sk = skinTex(T, { hair: true, base: o.skin || '#e8b8b4', seed: 6 });
  const skin = new T.MeshStandardMaterial({ map: sk.map, normalMap: sk.normalMap, roughness: 0.6 }); const arm = k.mesh(new T.CylinderGeometry(0.17, 0.21, 1.3, 28), skin, 0.75, 0, 0, { rot: [0, 0, Math.PI / 2] });
  k.mesh(new T.CylinderGeometry(0.27, 0.27, 0.36, 28), new T.MeshStandardMaterial({ color: '#f8f6f0', roughness: 0.7 }), 0.0, 0, 0, { rot: [0, 0, Math.PI / 2] }); k.mesh(new T.TorusGeometry(0.255, 0.05, 10, 28), new T.MeshStandardMaterial({ color: '#f4f2ea', roughness: 0.7 }), 0.18, 0, 0, { rot: [0, Math.PI / 2, 0] });
  const hand = HO.cartoonHand(T, { s: 1.15, side: 1, cuff: false, color: o.skin || '#e8b8b4' }); hand.position.set(1.42, 0, 0); hand.rotation.set(0, 0, -Math.PI / 2); g.add(hand); hand.userData.pose({ curl: [0.3, 0.4, 0.5, 0.55, 0.6] });
  const rm = new T.MeshStandardMaterial({ map: roughTex(T), transparent: true, opacity: 0, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }); rm.map.repeat.set(3, 1);
  const rough = new T.Mesh(new T.CylinderGeometry(0.173, 0.213, 1.2, 28, 1, true), rm); rough.position.set(0.78, 0, 0); rough.rotation.z = Math.PI / 2; g.add(rough); rough.userData.inkClass = 'hidden';
  g.userData.set = (r) => { rm.opacity = clamp(r); rough.visible = r > 0.01; }; g.userData.set(0); noCheck(g); return g; }
// a straight leg propped up horizontally (hip at the origin, the leg along +z, foot up), at the figures' thickness:
// trouser thigh, knee, then (o.rolled) a rolled-up trouser cuff and a hairy bare shin, sock, shoe. Use two (one
// rolled) in place of a seated figure's own legs (hide c.legs[i].tube / shoe). userData.set(dots 0..1, rough 0..1):
// red dots pop round the hair roots one by one. userData.shinMid (local point at the middle of the shin).
export function leg(T, o = {}) { const g = new T.Group(); g.name = 'leg'; const k = makeKit(T, g), sk = skinTex(T, { hair: true, base: o.skin || '#e0aaa8', seed: 9 });
  const skin = new T.MeshStandardMaterial({ map: sk.map, normalMap: sk.normalMap, roughness: 0.6 }); sk.map.repeat && 0;
  const tr = new T.MeshStandardMaterial({ color: o.trousers || '#34364a', roughness: 0.8 }), RX = [Math.PI / 2, 0, 0], TH = o.thigh ?? 0.42, SH = o.shin ?? 0.42, rT = o.rT ?? 0.06, rS = o.rS ?? 0.048;
  k.mesh(new T.CylinderGeometry(rT, rT * 0.92, TH, 20), tr, 0, 0, TH / 2, { rot: RX }); k.sph(rT * 0.95, tr, 0, 0, TH, { seg: 16 });
  if (o.rolled) { k.mesh(new T.TorusGeometry(rT * 0.95, rT * 0.32, 8, 22), tr, 0, 0, TH + 0.03); k.mesh(new T.CylinderGeometry(rS * 1.05, rS * 0.78, SH, 22), skin, 0, 0, TH + SH / 2 + 0.02, { rot: RX }); }
  else k.mesh(new T.CylinderGeometry(rT * 0.9, rT * 0.82, SH, 20), tr, 0, 0, TH + SH / 2, { rot: RX });
  const z1 = TH + SH; k.mesh(new T.CylinderGeometry(rS * 0.85, rS * 0.85, 0.1, 16), new T.MeshStandardMaterial({ color: o.sock || '#2a4ab8', roughness: 0.8 }), 0, 0, z1 + 0.02, { rot: RX });
  k.box(rS * 2.2, 0.2, 0.1, new T.MeshStandardMaterial({ color: o.shoe || '#2a1a14', roughness: 0.35 }), 0, 0.06, z1 + 0.11, { r: 0.035 });
  const dots = []; let rough = null, rm = null;
  if (o.rolled) { rm = new T.MeshStandardMaterial({ map: roughTex(T), transparent: true, opacity: 0, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
    rough = new T.Mesh(new T.CylinderGeometry(rS * 1.06, rS * 0.8, SH * 0.9, 22, 1, true), rm); rough.position.z = TH + SH / 2 + 0.02; rough.rotation.x = Math.PI / 2; g.add(rough); rough.userData.inkClass = 'hidden';
    const r = K.rng(31), dm = basic(T, '#d8141e'), dh = basic(T, '#ff7a7a'), hm = basic(T, '#3a2626'); for (let i = 0; i < 26; i++) { const u = 0.08 + r() * 0.84, z = TH + 0.02 + u * SH, a = (r() - 0.5) * 2.6, rr = rS * (1.05 - 0.27 * u) + 0.002;
      // a hair and a red dot round its root, on the camera-facing half (+y up, +x side)
      const d = new T.Group(); d.position.set(Math.sin(a) * rr, Math.cos(a) * rr, z); d.rotation.set(0, 0, -a); d.rotation.order = 'ZXY'; g.add(d);
      const dot = new T.Group(); d.add(dot); const m = new T.Mesh(new T.CircleGeometry(0.0075, 12), dm); m.rotation.x = -Math.PI / 2; dot.add(m); const m2 = new T.Mesh(new T.CircleGeometry(0.0028, 8), dh); m2.rotation.x = -Math.PI / 2; m2.position.set(-0.002, 0.0005, -0.002); dot.add(m2);
      const hr = new T.Mesh(new T.BoxGeometry(0.0016, 0.016, 0.0016), hm); hr.position.y = 0.007; hr.rotation.x = 0.7; d.add(hr); hidden(d); dots.push({ d: dot, at: r() }); }
    dots.sort((a, b) => a.at - b.at); dots.forEach((q, i) => (q.at = i / dots.length)); }
  g.userData.set = (dk = 0, rk = 0) => { dots.forEach(q => { const s = clamp((dk - q.at) * 8); q.d.visible = s > 0.01; q.d.scale.setScalar(Math.max(1e-3, s < 1 ? s * 1.3 : 1)); }); if (rm) { rm.opacity = clamp(rk); rough.visible = rk > 0.01; } };
  g.userData.shinMid = new T.Vector3(0, 0, TH + SH / 2); g.userData.len = z1 + 0.16; g.userData.set(0, 0); noCheck(g); return g; }
// a breathing hose between two world points with a sag (rebuilt in place, pure)
export function hose(T, o = {}) { const g = new T.Group(); g.name = 'hose'; const m = new T.MeshStandardMaterial({ color: o.color || '#3a3840', roughness: 0.6 }); const mesh = new T.Mesh(new T.BufferGeometry(), m); g.add(mesh);
  const A = new T.Vector3(), B = new T.Vector3(); g.userData.set = (a, b, sag = 0.25) => { A.copy(a); B.copy(b); const mid = A.clone().lerp(B, 0.5); mid.y -= sag;
    const c = new T.QuadraticBezierCurve3(A.clone(), mid, B.clone()); mesh.geometry.dispose(); mesh.geometry = new T.TubeGeometry(c, 20, o.r ?? 0.025, 8, false); };
  noCheck(g); g.traverse(q => { q.castShadow = false; }); return g; }
// a green surgical drape over a patient on the table (box with soft folds), origin at the table top centre
export function drape(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'drape'; const k = makeKit(T, g); k.box(o.w ?? 0.72, 0.16, o.d ?? 1.4, M.drape, 0, 0.08, 0, { r: 0.07 }); for (const sd of [-1, 1]) k.box(0.04, 0.3, o.d ?? 1.4, M.drape, sd * ((o.w ?? 0.72) / 2), -0.08, 0, { r: 0.02 }); noCheck(g); return g; }
