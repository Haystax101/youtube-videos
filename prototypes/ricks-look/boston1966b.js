// Sets, props and people for the second half of ep 035 "She hid in a bush to run the Boston Marathon" (Bobbi Gibb,
// 19 April 1966; beats 7-15: the hoodie off and the roadside crowd, the bleeding feet and the mile marker, the finish
// clock, the untested rule, the fish analogy, the press, the newspaper, the bronze statue sixty years later).
// Same kit as seaswim.js / clinic1939.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled
// shapes with baked ink normals (interiors.js makeKit), angular faceted foliage (inkClass 'silhouette'), MeshStandard
// materials that tone.js wraps. 1 unit = 1 m, y up, ground y = 0, people face +z. Every update is a pure function of
// its arguments (frames render out of order on 8 machines): nothing accumulates between calls.
//
//   import * as BB from '../../prototypes/ricks-look/boston1966b.js';
// ---- SETS (Groups ready for X.addSet; userData { kind, marks, cams, update(t, s), skipTone, fog, cam? }) ----
//   BB.roadCourse(T, o)  OUTDOOR, spring 1966 New England country road (the course, ~mile 20). The road runs along x
//          (runners run toward +x), centre z = 0, 7.2 m wide (z -3.6 .. 3.6), surface y = 0, yellow double centre line.
//          Far verge (z < -3.6): gravel, grass, the roadside crowd (1966 card people, z -4.9 .. -7), bunting on posts,
//          a fieldstone wall, picket fences, clapboard houses with porches and US flags (z -15 .. -26), spring trees,
//          blossom trees and yellow forsythia, telephone poles with wires, green hills with a white steeple. The near
//          verge (z > 3.6) has a thinner crowd, trees and houses (for reverse angles). The MILE 20 marker stands on the
//          far verge at marks.mile. Set userData.cam = the page camera (crowd cards turn to it).
//          update(t, s): s.crowd 0..1 (or fn(t)) cheer level. marks: lane (z of the race line, x 0), mile (marker
//          foot), girls (front of the far-verge crowd at x 0, where full figures can stand: z -4.4). cams: wide.
//   BB.finishSet(T, o)   OUTDOOR, the 1966 Boston finish in front of a tall tower: a city street along x (runners run
//          toward +x), the painted finish line at x = 0 with a FINISH banner on two poles, the big race clock on a
//          scaffold at marks.clock (userData.setClock(seconds) shows H:MM:SS), police sawhorses, card crowds on both
//          pavements, brick and brownstone blocks with shop signs and awnings, bunting and flags, a newsstand on the
//          corner (marks.newsboy) and a stone entrance with steps for the press (marks.press). cams: wide.
//   BB.rulesRoom(T, o)   INDOOR, the race office 1966: wood panelling, a window over the city, trophies, pennants, a
//          desk with a green blotter and the open RULE BOOK (userData.book, a Group on the desk; userData.stampMark =
//          the red WOMEN: NO stamp decal on the page, userData.setStamp(k)), an ink
//          pad, a typewriter and a lamp; on the back wall a chalkboard "CAN A WOMAN RUN 26 MILES?" with an empty
//          results chart and a giant chalk "?". marks: deskSeat (behind the desk, sit 0.5), desk (desk top centre),
//          book (page centre), board (standing spot beside the board, facing +z), boardC (board centre). cams: front.
//   BB.pondSet(T, o)     OUTDOOR, a park pond in spring: the water (z < 2.3), stone edging, reeds, lily pads, a willow,
//          benches, a lamp, a footbridge and the city beyond the trees. userData.water (rings(list) per frame).
//          marks: official (grass at the edge), sign (bank point for the NO SWIMMING sign), fish (water point near the
//          bank). userData.waterY. cams: wide.
// ---- PROPS (Groups, every mesh userData.noCheck) ----
//   BB.raceClock(T)        a stand-alone clock board (same as the finish one): userData.set(seconds).
//   BB.noSwimSign(T)       a white NO SWIMMING board on a post (origin at the post foot, board faces +z).
//   BB.fish(T)             a big cartoon carp: orange, white belly, big eyes with brows: userData.set(t, { anger, look,
//          fins, talk }) (origin at the waterline under the head; it faces +z).
//   BB.clipboard(T)        a clipboard with a form (hold in the left hand).
//   BB.newspaper(T, o)     an open broadsheet 0.9 x 0.62 m: masthead THE DAILY COURIER, the headline in quotes, a photo
//          block; origin at the top centre (hold it with both hands at the top corners). o.headline.
//   BB.pressCamera(T)      a 1960s press camera with a round flash reflector: userData.flash(k) lights the bulb.
//   BB.phone(T)            a modern smartphone (screen lit): hold up in the right hand.
//   BB.hoodie(T)           a blue hooded sweatshirt bundle (being pulled off / tossed): userData.set(k) 0 = over the
//          head, 1 = bundled in a hand.
//   BB.ponytail(T, color)  a light-brown ponytail on a band: attach to c.head at (0, ~0.1, -0.05): userData.set(t, swing).
//   BB.shoeSpots(T)        red blood spots for a white running shoe: userData.set(k) grows them; attach to c.legs[i].shoe.
//   BB.statue(T, makeSticky, spec) a life-size bronze runner on a granite plinth with a 1966 plaque: returns
//          { root (plinth + figure), fig (the sticky figure), set(t) } (figure frozen mid-stride, facing +z).
//   BB.modernDressing(T, o) the 2026 bits for agent A's start set: crowd barriers, banners, planters, a bike rack,
//          a coffee cart (a Group; place it in the start set and toggle .visible per shot).
//   BB.usFlag(T, o)        a waving US flag (flags.js makeFlag with a stars-and-stripes canvas): F.update(t).
//   BB.bib(c, n)           paint a paper race number on a figure's vest (front of the torso canvas).
// ---- PEOPLE (makeSticky specs) ----
//   BB.youSpec(look)  stand-in YOU (light-brown hair, 'hoodie' blue sweatshirt + tan Bermuda shorts or 'tank' black tank).
//   BB.runnerSpec(i)  1966 male runner (white / grey / blue singlet, shorts).   BB.directorSpec() stern man, suit, glasses.
//   BB.officialSpec() race official (blazer, armband, flat cap).   BB.girlSpec(i) 1966 college girl (sweater, skirt).
//   BB.fanSpec(i) roadside fan.   BB.reporterSpec(i) 1966 reporter (hat, rolled sleeves or raincoat).
//   BB.newsboySpec() newspaper seller (cap, apron).   BB.scientistSpec() lab coat, glasses.
//   BB.modernRunnerSpec(i) 2026 runner (bright tech tee, cap).   BB.photographerSpec() 2026 fan with a phone.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { makeFlag } from './flags.js';
import * as PR from './props.js';

const TAU = Math.PI * 2;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const sh = K.shade;
const INK = '#17121c';
const noCheck = (o) => { o.traverse(q => (q.userData.noCheck = true)); return o; };
const hidden = (o) => { o.userData.inkClass = 'hidden'; return o; };
const POP = '800 {s}px Poppins, Arial Black, sans-serif';
const font = (s, w = 800, f = 'Poppins, Arial Black, sans-serif') => `${w} ${s}px ${f}`;

function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const NS = (T) => new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
const texMat = (T, t, o = {}) => new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: NS(T), roughness: 0.85, ...o });
const S0 = (T, color, o = {}) => cache(T, 'S0' + color + JSON.stringify(o), () => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o }));
// fit a line of text into maxW by shrinking the font
const fitText = (x, txt, size, wt, maxW, fam = 'Poppins, Arial Black, sans-serif') => { let f = size; do { x.font = `${wt} ${f}px ${fam}`; } while (x.measureText(txt).width > maxW && --f > 10); return f; };

// ================================================================ textures ===========================================
function grassTex(T, base = '#62b53c') { return cache(T, 'grass' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(17); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 200, [sh(base, 0.84), sh(base, 1.12)], 0.08, 0.16, 10, 60);
  for (let i = 0; i < 2400; i++) { const px = r() * w, py = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(40,100,30,.35)' : 'rgba(190,240,120,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 5 - r() * 6); x.stroke(); }
  for (let i = 0; i < 60; i++) { x.fillStyle = r() < 0.5 ? '#fff6a0' : '#ffffff'; x.beginPath(); x.arc(r() * w, r() * h, 2.5, 0, TAU); x.fill(); } }, { strength: 0.8 })); }
function asphaltTex(T) { return cache(T, 'asphalt', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(23); x.fillStyle = '#5c5f68'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 160, ['rgb(80,84,94)', 'rgb(112,116,124)'], 0.06, 0.14, 10, 60);
  for (let i = 0; i < 4200; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(40,40,48,.45)' : 'rgba(190,190,196,.35)'; const px = r() * w, py = r() * h; x.fillRect(px, py, 2 + r() * 2, 2 + r() * 2); hx.fillStyle = v < 0.5 ? '#707070' : '#a0a0a0'; hx.fillRect(px, py, 3, 3); }
  for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(40,40,46,.4)'; x.lineWidth = 3; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let j = 0; j < 6; j++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); } }, { strength: 1.0 })); }
function gravelTex(T) { return cache(T, 'gravel', () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(29); x.fillStyle = '#c8b894'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { const c = r(); x.fillStyle = c < 0.3 ? '#a8987a' : c < 0.6 ? '#e2d4b2' : '#b4a486'; const px = r() * w, py = r() * h, s = 2 + r() * 4; x.beginPath(); x.ellipse(px, py, s, s * 0.7, r() * 3, 0, TAU); x.fill(); hx.fillStyle = `rgb(${120 + c * 120},0,0)`; hx.fillRect(px - 1, py - 1, 3, 3); } }, { strength: 1.4 })); }
function fieldstoneTex(T) { return cache(T, 'fieldstone', () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(41); x.fillStyle = '#6a645c'; x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const cx = (i + (j % 2) * 0.5) * w / 8, cy = (j + 0.5) * h / 4, rw = 26 + r() * 14, rh = 22 + r() * 8; for (const dx of [-w, 0, w]) {
    x.fillStyle = sh(['#a8a094', '#8e8a84', '#b8aa94', '#9aa0a4'][Math.floor(r() * 4)], 0.95 + r() * 0.15); x.beginPath(); x.ellipse(cx + dx, cy, rw, rh, r() * 0.5, 0, TAU); x.fill();
    hx.fillStyle = `rgb(${170 + r() * 70},0,0)`; hx.beginPath(); hx.ellipse(cx + dx, cy, rw, rh, 0, 0, TAU); hx.fill(); x.fillStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.ellipse(cx + dx - 6, cy - 7, rw * 0.5, rh * 0.3, 0, 0, TAU); x.fill(); } } }, { strength: 2 })); }
function clapTex(T, base, seed = 1) { return cache(T, 'clap' + base + seed, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  const n = 22, s = h / n; for (let j = 0; j < n; j++) { const y = j * s; const g = x.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, sh(base, 1.06)); g.addColorStop(0.85, sh(base, 0.95)); g.addColorStop(1, sh(base, 0.72)); x.fillStyle = g; x.fillRect(0, y, w, s);
    const hg = hx.createLinearGradient(0, y, 0, y + s); hg.addColorStop(0, '#d0d0d0'); hg.addColorStop(1, '#303030'); hx.fillStyle = hg; hx.fillRect(0, y, w, s); }
  K.blotch(x, w, h, r, 30, [sh(base, 0.92), sh(base, 1.04)], 0.04, 0.08, 20, 80); }, { strength: 1.6 })); }
function brickTex(T, base = '#b8563a', seed = 3) { return cache(T, 'brick' + base + seed, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = '#d8ccb8'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
  const rows = 16, bh = h / rows, bw = w / 6; for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { const x0 = i * bw + (j % 2) * bw / 2; x.fillStyle = sh(base, 0.86 + r() * 0.26); x.fillRect(x0 + 2, j * bh + 2, bw - 4, bh - 4); hx.fillStyle = `rgb(${190 + r() * 50},0,0)`; hx.fillRect(x0 + 2, j * bh + 2, bw - 4, bh - 4); }
  K.blotch(x, w, h, r, 40, [sh(base, 0.8), sh(base, 1.1)], 0.04, 0.1, 10, 60); }, { strength: 1.5 })); }
function panelTex(T) { return cache(T, 'panel', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#9a6238'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const x0 = i * w / 4; x.fillStyle = '#b07444'; x.fillRect(x0 + 18, 18, w / 4 - 36, h - 36); hx.fillStyle = '#c0c0c0'; hx.fillRect(x0 + 18, 18, w / 4 - 36, h - 36);
    for (let k = 0; k < 40; k++) { x.strokeStyle = `rgba(90,50,20,${0.1 + r() * 0.15})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const u = x0 + 22 + r() * (w / 4 - 44); x.moveTo(u, 20); x.bezierCurveTo(u + 6, h * 0.3, u - 6, h * 0.6, u + 3, h - 20); x.stroke(); }
    x.strokeStyle = '#6a3e20'; x.lineWidth = 5; x.strokeRect(x0 + 18, 18, w / 4 - 36, h - 36); } }, { strength: 1.2 })); }
function boardTex(T) { return cache(T, 'chalkboard66', () => canvasTex(T, 1024, 640, (x, w, h) => { const r = K.rng(9);
  x.fillStyle = '#2c5442'; x.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; x.beginPath(); x.ellipse(r() * w, r() * h, 40 + r() * 140, 10 + r() * 30, r(), 0, TAU); x.fill(); }
  const chalk = (s) => `700 ${s}px "Comic Sans MS", "Chalkboard SE", Poppins, sans-serif`;
  x.fillStyle = '#fbf8ee'; x.textAlign = 'center'; x.textBaseline = 'middle';
  fitText(x, 'CAN A WOMAN RUN 26 MILES?', 74, 700, w - 80, '"Comic Sans MS", Poppins, sans-serif'); x.fillText('CAN A WOMAN RUN 26 MILES?', w / 2, 70);
  x.strokeStyle = '#fbf8ee'; x.lineWidth = 5; x.beginPath(); x.moveTo(80, 112); x.lineTo(w - 80, 112); x.stroke();
  // the empty results chart: axes, ticks, labels, no data
  x.lineWidth = 7; x.beginPath(); x.moveTo(110, 170); x.lineTo(110, 560); x.lineTo(620, 560); x.stroke();
  x.lineWidth = 4; for (let i = 1; i <= 5; i++) { x.beginPath(); x.moveTo(98, 560 - i * 72); x.lineTo(122, 560 - i * 72); x.stroke(); x.beginPath(); x.moveTo(110 + i * 96, 548); x.lineTo(110 + i * 96, 572); x.stroke(); }
  x.font = chalk(40); x.fillText('TESTS', 370, 610); x.save(); x.translate(56, 365); x.rotate(-Math.PI / 2); x.fillText('RESULTS', 0, 0); x.restore();
  x.fillStyle = '#ffd84a'; x.font = chalk(64); x.fillText('NONE', 370, 360);
  // a giant chalk question mark on the right
  x.fillStyle = '#ffd84a'; x.font = `900 420px Poppins, sans-serif`; x.fillText('?', 830, 380);
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${0.15 + r() * 0.3})`; x.fillRect(r() * w, r() * h, 2, 2); } x.globalCompositeOperation = 'source-over';
  x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, 0, w, h); })); }
// a 1966 window view: a city street, brick blocks, a tower, blue sky
function viewTex(T) { return cache(T, 'view66', () => canvasTex(T, 512, 640, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5aa0ee'); g.addColorStop(0.6, '#bfe0ff'); g.addColorStop(1, '#e8f2ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.95)'; for (const [cx, cy, s] of [[120, 120, 1.0], [400, 80, 1.2]]) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx + (i - 2) * 36 * s, cy + Math.abs(i - 2) * 8 * s, (40 - Math.abs(i - 2) * 8) * s, 0, TAU); x.fill(); }
  x.fillStyle = '#d8dce4'; x.fillRect(300, 110, 90, h); x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(300, 110, 90, h); for (let y = 130; y < h; y += 22) { x.fillStyle = '#7aa8d8'; x.fillRect(306, y, 78, 10); }
  for (const [x0, y0, ww, c] of [[0, 300, 180, '#c4553a'], [170, 360, 140, '#a8643a'], [380, 280, 140, '#d8b890']]) { x.fillStyle = c; x.fillRect(x0, y0, ww, h - y0); x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(x0, y0, ww, h - y0);
    for (let yy = y0 + 24; yy < h - 30; yy += 54) for (let xx = x0 + 16; xx < x0 + ww - 30; xx += 40) { x.fillStyle = '#f2ead8'; x.fillRect(xx - 3, yy - 3, 26, 36); x.fillStyle = '#5a8ad0'; x.fillRect(xx, yy, 20, 30); } }
  x.fillStyle = '#5aae3a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(40 + i * 90, h - 20, 46, 0, TAU); x.fill(); } })); }

function mats(T) { return cache(T, 'mats', () => { const S = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
  return { grass: texMat(T, grassTex(T), { roughness: 0.95 }), grassD: texMat(T, grassTex(T, '#4f9e34'), { roughness: 0.95 }), asphalt: texMat(T, asphaltTex(T), { roughness: 0.9 }), gravel: texMat(T, gravelTex(T), { roughness: 0.95 }),
    fieldstone: texMat(T, fieldstoneTex(T), { roughness: 0.9 }), panel: texMat(T, panelTex(T), { roughness: 0.6 }),
    white: S('#f6f4ee', { roughness: 0.5 }), paint: S('#fbfaf2', { roughness: 0.6 }), yellow: S('#ffc81e', { roughness: 0.6 }), red: S('#d8302a', { roughness: 0.55 }), blue: S('#2a5ac8', { roughness: 0.55 }), navy: S('#1f2f6a', { roughness: 0.6 }),
    wood: S('#9a6a3a', { roughness: 0.7 }), woodD: S('#6a4224', { roughness: 0.7 }), woodL: S('#c8955a', { roughness: 0.7 }), pole: S('#7a5a3e', { roughness: 0.85 }), bark: S('#6a4a30', { roughness: 0.9 }),
    leafA: S('#4f9e3a', { roughness: 0.85, flatShading: true }), leafB: S('#72c044', { roughness: 0.85, flatShading: true }), leafC: S('#a2d84e', { roughness: 0.85, flatShading: true }),
    blossomW: S('#fbf4f0', { roughness: 0.85, flatShading: true }), blossomP: S('#ffb0c8', { roughness: 0.85, flatShading: true }), forsythia: S('#ffd21e', { roughness: 0.8, flatShading: true }), forsythiaD: S('#f2b00c', { roughness: 0.8, flatShading: true }),
    hedge: S('#3f8a34', { roughness: 0.9, flatShading: true }), hill: S('#6aae4a', { roughness: 1, flatShading: true }), hillF: S('#8cc8a0', { roughness: 1, flatShading: true }),
    roofG: S('#4a4e5a', { roughness: 0.7 }), roofR: S('#a8483a', { roughness: 0.7 }), roofB: S('#3a3236', { roughness: 0.7 }), glass: S('#7ab4e4', { roughness: 0.15, emissive: '#2a6aa0', emissiveIntensity: 0.25 }),
    shutterG: S('#2f5a3a', { roughness: 0.6 }), shutterK: S('#2a2a30', { roughness: 0.6 }), chim: S('#a8563a', { roughness: 0.85 }), iron: S('#2e3440', { roughness: 0.5, metalness: 0.3 }), steel: S('#b8bec8', { roughness: 0.35, metalness: 0.6 }),
    stone: S('#cdc2ac'), stoneD: S('#a89a80'), granite: S('#8a8a8e', { roughness: 0.6 }), granL: S('#a8a8ac', { roughness: 0.55 }), black: S('#1e1c22', { roughness: 0.5 }), cream: S('#f2e6c8'), green: S('#2a8a4a'), greenD: S('#1f5a3a'),
    brass: S('#d8a83a', { roughness: 0.3, metalness: 0.6 }), bronze: S('#a8703a', { roughness: 0.35, metalness: 0.55 }), water: S('#3a9ad0', { roughness: 0.12, metalness: 0.1 }), lily: S('#3f9a3a', { roughness: 0.6 }),
    orange: S('#ff8a1c', { roughness: 0.5 }), pink: S('#ff7ab0', { roughness: 0.6 }), concrete: S('#d8d4cc', { roughness: 0.85 }), plastic: S('#e8402e', { roughness: 0.4 }) }; }); }

// angular spring tree: trunk + faceted clumps; kind 'green' | 'blossomW' | 'blossomP' | 'young'
function tree(T, k, M, r, x, z, h = 7, R = 2.6, kind = 'green', p) { const g = k.group(x, 0, z, r() * TAU, p); k.tube([[0, 0, 0], [0.12, h * 0.4, 0.05], [-0.08, h * 0.7, 0]], 0.17 * h / 7, M.bark, { p: g, segs: 8, radial: 6 });
  for (const a of [0.6, 2.6, 4.4]) k.tube([[0, h * 0.5, 0], [Math.cos(a) * R * 0.3, h * 0.68, Math.sin(a) * R * 0.3]], 0.06 * h / 7, M.bark, { p: g, segs: 4, radial: 5 });
  const L = kind === 'blossomW' ? [M.blossomW, M.blossomW, M.leafC] : kind === 'blossomP' ? [M.blossomP, M.blossomW, M.blossomP] : kind === 'young' ? [M.leafC, M.leafB, M.leafC] : [M.leafA, M.leafB, M.leafC];
  for (let i = 0; i < 10; i++) { const a = r() * TAU, d = r() * R * 0.55, y = h * 0.6 + r() * h * 0.38; const m = k.mesh(new T.IcosahedronGeometry(R * (0.4 + r() * 0.22), 0), L[i % 3], Math.cos(a) * d, y, Math.sin(a) * d, { p: g, ink: 'none', cls: 'silhouette' }); m.rotation.set(r() * 3, r() * 3, r() * 3); m.scale.y = 0.78; }
  return g; }
// forsythia shrub: arching faceted yellow clumps
function forsythia(T, k, M, r, x, z, s = 1, p) { const g = k.group(x, 0, z, r() * TAU, p); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * 0.7 * s; const m = k.mesh(new T.IcosahedronGeometry((0.45 + r() * 0.25) * s, 0), i % 3 ? M.forsythia : M.forsythiaD, Math.cos(a) * d, (0.45 + r() * 0.6) * s, Math.sin(a) * d, { p: g, ink: 'none', cls: 'silhouette' }); m.rotation.set(r() * 3, r() * 3, r() * 3); } return g; }
function bush(T, k, M, r, x, z, s = 1, p) { const g = k.group(x, 0, z, r() * TAU, p); for (let i = 0; i < 6; i++) { const a = r() * TAU, d = r() * 0.5 * s; const m = k.mesh(new T.IcosahedronGeometry((0.45 + r() * 0.2) * s, 0), i % 2 ? M.hedge : M.leafA, Math.cos(a) * d, (0.4 + r() * 0.35) * s, Math.sin(a) * d, { p: g, ink: 'none', cls: 'silhouette' }); m.rotation.set(r() * 3, r() * 3, r() * 3); } return g; }

// ================================================================ US flag, bunting ===================================
function usCanvas(w = 512, h = 320) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f8f6f0' : '#c8202c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); }
  x.fillStyle = '#1f2f7a'; x.fillRect(0, 0, w * 0.42, h * 7 / 13); x.fillStyle = '#ffffff';
  for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { const px = (i + (j % 2 ? 1 : 0.5)) * w * 0.42 / 6, py = (j + 0.6) * h * 7 / 13 / 9.6; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 3.2 : 7.5; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.closePath(); x.fill(); }
  x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, w * 0.02, h); return c; }
export function usFlag(T, o = {}) { const F = makeFlag(T, { kind: 'white', w: o.w ?? 1.5, h: o.h ?? 0.95, seed: o.seed ?? 1, wind: o.wind ?? 1, pole: !!o.pole }); const t = cache(T, 'usFlagTex', () => { const q = new T.CanvasTexture(usCanvas()); q.colorSpace = T.SRGBColorSpace; return q; });
  F.material.map = t; F.material.needsUpdate = true; return F; }
// a string of triangle pennants between a and b (sagging), swaying with t: returns { mesh, update(t) }
function bunting(T, a, b, o = {}) { const n = o.n ?? Math.max(4, Math.round(a.distanceTo(b) / 0.42)), cols = o.cols || ['#d8302a', '#f6f4ee', '#2a5ac8'], sag = o.sag ?? 0.35;
  const pos = new Float32Array(n * 9), col = new Float32Array(n * 9), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  const C = new T.Color(); for (let i = 0; i < n; i++) { C.set(cols[i % cols.length]); for (let j = 0; j < 3; j++) col.set([C.r, C.g, C.b], i * 9 + j * 3); }
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide })); m.userData.noCheck = m.userData.noFit = true; m.userData.keep = true; m.castShadow = false; m.frustumCulled = false; m.userData.inkClass = 'silhouette';
  const line = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 1, 4), S0(T, '#3a3030')); line.userData.noCheck = true;
  const P = (u, t) => { const p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u) * (1 + 0.06 * Math.sin(t * 1.8 + (o.ph || 0))); p.z += Math.sin(t * 1.6 + u * 3 + (o.ph || 0)) * 0.04; return p; };
  const update = (t) => { for (let i = 0; i < n; i++) { const u0 = (i + 0.1) / n, u1 = (i + 0.9) / n, A = P(u0, t), B = P(u1, t), mid = A.clone().lerp(B, 0.5); const sw = Math.sin(t * 3.1 + i * 0.9 + (o.ph || 0)) * 0.05;
      mid.y -= 0.26; mid.z += sw; pos.set([A.x, A.y, A.z, B.x, B.y, B.z, mid.x, mid.y, mid.z], i * 9); }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
  update(0); return { mesh: m, update }; }

// ================================================================ 1966 CROWD CARDS ===================================
// atlas 8 variants x 2 rows (0 standing / clapping, 1 cheering: arms up, little flags and hats waved); cell 128 x 256
const CV66 = [
  { body: '#e8402e', skirt: '#2a3a6a', hair: '#5a3418', hat: 'scarf', hatC: '#ffd23a' }, { body: '#2a62c8', hair: '#1a1414', hat: 'fedora', hatC: '#5a4a3a', tie: true }, { body: '#f6f2ea', hair: '#c08a3a', hat: 'none', skirt: '#2fae6a' },
  { body: '#ffc81e', hair: '#3a2416', hat: 'cap', hatC: '#d8302a' }, { body: '#8a5ad8', skirt: '#f6f2ea', hair: '#8a4a22', hat: 'none' }, { body: '#3a8a5a', hair: '#141010', hat: 'fedora', hatC: '#2a2a30', tie: true },
  { body: '#ff8ab0', skirt: '#ff8ab0', hair: '#2a1a12', hat: 'scarf', hatC: '#f6f2ea' }, { body: '#a8643a', hair: '#5a3418', hat: 'cap', hatC: '#2a5ac8' },
];
function crowdAtlas66(T) { return cache(T, 'at1966', () => canvasTex(T, 1024, 512, (x) => {
  for (let v = 0; v < 8; v++) for (let row = 0; row < 2; row++) { const S = CV66[v]; x.save(); x.translate(v * 128, row * 256); const up = row === 1;
    const limb = (pts, c = '#a28a96') => { x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = c; x.lineWidth = 6; x.stroke(); };
    if (S.skirt) { x.beginPath(); x.moveTo(40, 168); x.lineTo(88, 168); x.lineTo(98, 214); x.lineTo(30, 214); x.closePath(); x.fillStyle = S.skirt; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); limb([[54, 248], [54, 212]]); limb([[74, 248], [74, 212]]); }
    else { x.fillStyle = v % 2 ? '#3a3a4a' : '#6a5a4a'; x.beginPath(); x.moveTo(40, 178); x.lineTo(88, 178); x.lineTo(84, 244); x.lineTo(68, 244); x.lineTo(64, 200); x.lineTo(60, 244); x.lineTo(44, 244); x.closePath(); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
    x.fillStyle = INK; x.fillRect(42, 242, 22, 10); x.fillRect(66, 242, 22, 10);
    x.beginPath(); x.ellipse(64, 152, 30, 50, 0, Math.PI, 0); x.lineTo(32, 186); x.lineTo(96, 186); x.closePath(); x.fillStyle = S.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (S.tie) { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(52, 104); x.lineTo(64, 128); x.lineTo(76, 104); x.closePath(); x.fill(); x.fillStyle = '#d8302a'; x.fillRect(60, 108, 8, 26); }
    x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(74, 112, 20, 72);
    if (up) { limb([[40, 120], [26, 82], [22, 48]]); limb([[88, 120], [104, 82], [108, 48]]);
      if (v % 3 === 0) { x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(108, 50); x.lineTo(108, 4); x.stroke(); const f = usCanvas(64, 40); x.drawImage(f, 108, 4, 32, 20); x.strokeRect(108, 4, 32, 20); }
      else if (v % 3 === 1) { x.fillStyle = '#ffffff'; x.fillRect(100, 30, 18, 14); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(100, 30, 18, 14); } }
    else if (v % 2) { limb([[42, 122], [44, 162], [60, 168]]); limb([[86, 122], [84, 162], [68, 168]]); }
    else { limb([[42, 122], [30, 100], [52, 84]]); limb([[86, 122], [98, 100], [76, 84]]); }   // clapping at chest height
    x.beginPath(); x.ellipse(64, 84, 36, 33, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (S.hat === 'none' || S.hat === 'scarf') { x.fillStyle = S.hair; x.beginPath(); x.ellipse(64, 66, 38, 22, 0, Math.PI, 0); x.fill(); x.lineWidth = 5; x.stroke(); }
    x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(64 + s * 12, 88, 4.5, 6, 0, 0, TAU); x.fill(); }
    x.lineWidth = 4; x.beginPath(); if (up) { x.ellipse(64, 104, 9, 8, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); } else { x.moveTo(54, 101); x.quadraticCurveTo(64, 109, 74, 101); x.stroke(); }
    x.lineWidth = 5; x.strokeStyle = INK;
    if (S.hat === 'fedora') { x.fillStyle = S.hatC; x.beginPath(); x.ellipse(64, 60, 40, 8, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(42, 60); x.lineTo(46, 34); x.quadraticCurveTo(64, 26, 82, 34); x.lineTo(86, 60); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#1a1414'; x.fillRect(44, 50, 40, 6); }
    if (S.hat === 'cap') { x.fillStyle = S.hatC; x.beginPath(); x.ellipse(64, 60, 32, 22, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(84, 62, 22, 6, 0, 0, TAU); x.fill(); x.stroke(); }
    if (S.hat === 'scarf') { x.fillStyle = S.hatC; x.beginPath(); x.ellipse(64, 66, 40, 26, 0, Math.PI, 0); x.lineTo(30, 92); x.lineTo(36, 92); x.closePath(); x.fill(); x.stroke(); }
    x.restore(); } })); }
function crowdCards66(T, list) { const geo = new T.PlaneGeometry(0.85, 1.7); geo.translate(0, 0.85, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas66(T), alphaTest: 0.5, side: T.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, 1.0 - aCell.y)) * vec2(0.125, 0.5);'); };
  m.customProgramCacheKey = () => 'crowd1966';
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), S = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3();
  mesh.userData.update = (t, camW, cheer = 0) => { mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert(); if (camW) lc.copy(camW).applyMatrix4(inv); else lc.set(0, 3, 40);
    list.forEach((p, i) => { const up = p.c < cheer ? 1 : 0, j = up ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.14 : Math.sin(t * 1.4 * p.f + p.ph) * 0.01;
      const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), dc = Math.hypot(lc.x - p.x, lc.z - p.z); E.set(0, yaw, Math.sin(t * 2.2 * p.f + p.ph) * (0.03 + 0.05 * up)); Q.setFromEuler(E);
      P.set(p.x, p.y + j, p.z); const s = dc < 3.2 ? 1e-4 : p.s; S.set(s * (p.flip ? -1 : 1), s, s); M4.compose(P, Q, S); mesh.setMatrixAt(i, M4); cell.setXY(i, p.v, up); });
    mesh.instanceMatrix.needsUpdate = true; cell.needsUpdate = true; };
  return mesh; }
const crowdList = (r, x0, x1, z0, z1, rows, sp, o = {}) => { const L = []; for (let j = 0; j < rows; j++) for (let x = x0 + (j % 2) * sp * 0.5; x <= x1; x += sp) { if ((o.skip || []).some(([a, b]) => x > a && x < b)) continue; if (r() > (o.fill ?? 0.9)) continue;
  L.push({ x: x + (r() - 0.5) * sp * 0.3, y: o.y ?? 0, z: lerp(z0, z1, rows > 1 ? j / (rows - 1) : 0) + (r() - 0.5) * 0.2, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.8 + r() * 0.5, c: r(), s: 0.95 + r() * 0.12, flip: r() < 0.5 }); } return L; };

// ================================================================ buildings ==========================================
// a New England clapboard house facing +z (front at z = d/2): body, gable roof, white trim windows with shutters,
// a front porch on columns, a chimney, a flag
function house(T, k, M, r, x, z, o = {}) { const w = o.w ?? 9, d = o.d ?? 7, h = o.h ?? 5.6, col = o.color ?? '#f6f4ee', ry = o.ry ?? 0, g = k.group(x, 0, z, ry, o.p);
  const wall = texMat(T, clapTex(T, col, o.seed ?? 1), { roughness: 0.8 }); k.box(w, h, d, wall, 0, h / 2, 0, { p: g, r: 0, uv: 2.6, cls: 'silhouette', cast: false });
  k.box(w + 0.2, 0.5, d + 0.2, M.stoneD, 0, 0.25, 0, { p: g, r: 0.02 });
  const roofM = o.roof || [M.roofG, M.roofB, M.roofR][Math.floor(r() * 3)], rh = o.rh ?? 3.2; const rs = new T.Shape(); rs.moveTo(-d / 2 - 0.4, 0); rs.lineTo(d / 2 + 0.4, 0); rs.lineTo(0, rh); rs.closePath();
  k.ext(rs, w + 0.6, roofM, 0, h, 0, { p: g, bevel: 0.05, rot: [0, Math.PI / 2, 0] });
  const gable = new T.Shape(); gable.moveTo(-d / 2, 0); gable.lineTo(d / 2, 0); gable.lineTo(0, rh - 0.3); gable.closePath(); for (const sx of [-1, 1]) k.ext(gable, 0.1, wall, sx * (w / 2 - 0.02), h, 0, { p: g, bevel: 0, rot: [0, Math.PI / 2, 0] });
  for (const sx of [-1, 1]) k.box(0.18, h, 0.18, M.paint, sx * w / 2, h / 2, d / 2, { p: g, r: 0.01 });
  k.box(w + 0.3, 0.22, 0.2, M.paint, 0, h, d / 2 + 0.05, { p: g, r: 0.01 });
  const sh = o.shutter || (r() < 0.5 ? M.shutterG : M.shutterK);
  const win = (wx, wy) => { k.box(1.0, 1.4, 0.06, M.glass, wx, wy, d / 2 + 0.03, { p: g, r: 0 }); for (const [ww, hh, xx, yy] of [[1.2, 0.12, wx, wy + 0.72], [1.2, 0.14, wx, wy - 0.72], [0.1, 1.4, wx - 0.55, wy], [0.1, 1.4, wx + 0.55, wy], [1.0, 0.06, wx, wy], [0.05, 1.4, wx, wy]]) k.box(ww, hh, 0.1, M.paint, xx, yy, d / 2 + 0.06, { p: g, r: 0.01 });
    for (const sx of [-1, 1]) { k.box(0.42, 1.45, 0.05, sh, wx + sx * 0.8, wy, d / 2 + 0.05, { p: g, r: 0.01 }); for (let q = 0; q < 6; q++) k.box(0.36, 0.03, 0.04, sh, wx + sx * 0.8, wy - 0.6 + q * 0.24, d / 2 + 0.085, { p: g, r: 0 }); } };
  const nb = Math.max(2, Math.round(w / 2.6)); for (let i = 0; i < nb; i++) { const wx = -w / 2 + (i + 0.5) * w / nb; win(wx, h * 0.73); if (Math.abs(wx) > 1.0) win(wx, h * 0.3); }
  k.box(1.1, 2.1, 0.06, o.door || S0(T, ['#c8302a', '#1f4a8a', '#2a6a4a'][Math.floor(r() * 3)]), 0, 1.3, d / 2 + 0.03, { p: g, r: 0.01 }); k.box(1.3, 0.16, 0.12, M.paint, 0, 2.42, d / 2 + 0.06, { p: g, r: 0.01 });
  if (o.porch !== false) { const pz = d / 2 + 1.1; k.box(w * 0.7, 0.3, 2.2, M.paint, 0, 0.3, pz, { p: g, r: 0.02 }); k.box(w * 0.72, 0.16, 2.4, roofM, 0, 2.95, pz, { p: g, r: 0.02, rot: [0.08, 0, 0] });
    for (let i = 0; i < 4; i++) { const px = -w * 0.33 + i * w * 0.22; k.cyl(0.09, 0.09, 2.5, M.paint, px, 1.7, pz + 0.95, { p: g, seg: 10 }); }
    for (let i = 0; i < 18; i++) k.box(0.04, 0.6, 0.04, M.paint, -w * 0.34 + i * w * 0.04, 0.75, pz + 1.0, { p: g, r: 0 }); k.box(w * 0.7, 0.06, 0.08, M.paint, 0, 1.06, pz + 1.0, { p: g, r: 0.01 }); }
  k.box(0.8, 2.2, 0.8, M.chim, w * 0.28, h + rh * 0.7, 0, { p: g, r: 0.02 });
  return g; }
// a city block facade (brick or brownstone) facing +z, w x h, with sash windows, a cornice, a shop front with an awning and a sign
function block(T, k, M, r, x, z, o = {}) { const w = o.w ?? 14, h = o.h ?? 16, d = o.d ?? 10, g = k.group(x, 0, z, o.ry ?? 0, o.p); const base = o.color ?? '#b8563a';
  k.box(w, h, d, texMat(T, brickTex(T, base, o.seed ?? 3), { roughness: 0.85 }), 0, h / 2, 0, { p: g, r: 0, uv: 3.2, cls: 'silhouette', cast: false });
  k.box(w + 0.6, 0.9, d + 0.6, M.stone, 0, h + 0.2, 0, { p: g, r: 0.04 }); for (let i = 0; i < Math.floor(w / 0.7); i++) k.box(0.22, 0.26, 0.3, M.stone, -w / 2 + 0.35 + i * 0.7, h - 0.4, d / 2 + 0.12, { p: g, r: 0.01 });
  const fl = Math.floor((h - 4.4) / 3.2), bays = Math.max(3, Math.round(w / 2.6));
  for (let f = 0; f < fl; f++) for (let b = 0; b < bays; b++) { const wx = -w / 2 + (b + 0.5) * w / bays, wy = 5.6 + f * 3.2; k.box(1.1, 1.8, 0.06, M.glass, wx, wy, d / 2 + 0.02, { p: g, r: 0 });
    k.box(1.4, 0.2, 0.2, M.stone, wx, wy + 1.0, d / 2 + 0.06, { p: g, r: 0.01 }); k.box(1.35, 0.14, 0.24, M.stone, wx, wy - 0.98, d / 2 + 0.08, { p: g, r: 0.01 }); k.box(1.1, 0.06, 0.1, M.paint, wx, wy + 0.1, d / 2 + 0.06, { p: g, r: 0 });
    if (r() < 0.12) k.box(0.5, 1.7, 0.04, S0(T, ['#f2d27a', '#e8a0a0', '#a0c8e8'][b % 3]), wx - 0.28, wy, d / 2 + 0.05, { p: g, r: 0 }); }
  // shop front: big glazing, a striped awning, a sign board
  const sc = o.shop || ['#2a5ac8', '#d8302a', '#2a8a4a', '#e8a020'][Math.floor(r() * 4)];
  k.box(w - 0.6, 3.6, 0.1, M.glass, 0, 1.9, d / 2 + 0.02, { p: g, r: 0 }); for (let i = 0; i <= 4; i++) k.box(0.16, 3.7, 0.16, M.black, -w / 2 + 0.3 + i * (w - 0.6) / 4, 1.85, d / 2 + 0.08, { p: g, r: 0.01 });
  k.box(w, 0.8, 0.2, S0(T, sc), 0, 4.1, d / 2 + 0.12, { p: g, r: 0.02 });
  if (o.sign) { const st = canvasTex(T, 1024, 128, (x, cw, ch) => { x.fillStyle = sc; x.fillRect(0, 0, cw, ch); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, o.sign, 92, 800, cw - 60); x.fillText(o.sign, cw / 2, ch / 2 + 4); });
    k.mesh(new T.PlaneGeometry(w - 0.4, 0.7), new T.MeshStandardMaterial({ map: st, roughness: 0.6 }), 0, 4.1, d / 2 + 0.23, { p: g, ink: 'none', cast: false }); }
  const aw = canvasTex(T, 256, 64, (x, cw, ch) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f6f4ee' : sc; x.fillRect(i * cw / 8, 0, cw / 8, ch); } }); aw.wrapS = T.RepeatWrapping; aw.repeat.set(w / 2.4, 1);
  const am = k.box(w - 0.4, 0.06, 1.4, new T.MeshStandardMaterial({ map: aw, roughness: 0.8 }), 0, 3.5, d / 2 + 0.7, { p: g, r: 0 }); am.rotation.x = 0.35;
  return g; }

// ================================================================ the roadside course ================================
export function roadCourse(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'roadCourse'; const k = makeKit(T, root), r = K.rng(o.seed ?? 66), skip = [], upd = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const RW = 3.6, X0 = -220, X1 = 220;
  k.box(900, 0.1, 400, M.grass, 0, -0.07, 0, { r: 0, uv: 4, cls: 'silhouette', cast: false });
  k.box(X1 - X0, 0.1, RW * 2, M.asphalt, 0, -0.05, 0, { r: 0, uv: 2.2, cls: 'silhouette', cast: false });
  const lineY = S0(T, '#ffc81e', { roughness: 0.7 }), lineW = S0(T, '#fbfaf2', { roughness: 0.7 });
  for (const z of [-0.09, 0.09]) k.box(X1 - X0, 0.012, 0.1, lineY, 0, 0.006, z, { r: 0, cast: false, ink: 'none' });
  for (const z of [-RW + 0.2, RW - 0.2]) k.box(X1 - X0, 0.012, 0.12, lineW, 0, 0.006, z, { r: 0, cast: false, ink: 'none' });
  for (const sz of [-1, 1]) k.box(X1 - X0, 0.08, 0.9, M.gravel, 0, -0.04, sz * (RW + 0.45), { r: 0, uv: 1.2, cls: 'silhouette', cast: false });
  // far verge: a low fieldstone wall at z -8, picket fences in front of the houses
  k.box(X1 - X0, 0.8, 0.7, M.fieldstone, 0, 0.4, -8.2, { r: 0.08, uv: 1.4, cls: 'silhouette', cast: false });
  k.box(X1 - X0, 0.8, 0.7, M.fieldstone, 0, 0.4, 8.6, { r: 0.08, uv: 1.4, cls: 'silhouette', cast: false });
  const picket = (x0, x1, z, p) => { for (let x = x0; x <= x1; x += 0.16) { const s = new T.Shape(); s.moveTo(-0.045, 0); s.lineTo(0.045, 0); s.lineTo(0.045, 0.95); s.lineTo(0, 1.05); s.lineTo(-0.045, 0.95); s.closePath(); k.ext(s, 0.025, M.paint, x, 0, z, { p, bevel: 0 }); } for (const y of [0.3, 0.75]) k.box(x1 - x0, 0.07, 0.03, M.paint, (x0 + x1) / 2, y, z - 0.03, { p, r: 0 }); };
  for (let x = -120; x < 120; x += 24) picket(x, x + 14, -12.5);
  // telephone poles along the far verge, wires sagging between them
  const PZ = -9.2, polesX = []; for (let x = -200; x <= 200; x += 34) polesX.push(x);
  for (const x of polesX) { k.cyl(0.13, 0.17, 9.5, M.pole, x, 4.75, PZ, { seg: 8 }); k.box(2.0, 0.14, 0.14, M.pole, x, 8.7, PZ, { r: 0.01 }); for (const dx of [-0.8, -0.3, 0.3, 0.8]) k.cyl(0.04, 0.05, 0.14, M.glass, x + dx, 8.85, PZ, { seg: 6 }); }
  for (let i = 0; i < polesX.length - 1; i++) for (const dx of [-0.8, 0.8]) { const a = polesX[i] + dx, b = polesX[i + 1] + dx, pts = []; for (let q = 0; q <= 12; q++) { const u = q / 12; pts.push([lerp(a, b, u), 8.9 - 1.0 * 4 * u * (1 - u), PZ]); } k.tube(pts, 0.012, M.black, { segs: 24, radial: 4, cast: false }); }
  // bunting posts at the crowd's back (z -7.4) with red-white-blue strings, US flags on some posts
  const BZ = -7.4, flags = [], strings = [];
  for (let x = -60; x <= 60; x += 9) { k.cyl(0.05, 0.06, 3.6, M.paint, x, 1.8, BZ, { seg: 8 }); k.sph(0.07, M.brass, x, 3.65, BZ); }
  for (let x = -60; x < 60; x += 9) { const B = bunting(T, V(x, 3.4, BZ), V(x + 9, 3.4, BZ), { ph: x * 0.3, sag: 0.45 }); root.add(B.mesh); skip.push(B.mesh); strings.push(B); }
  for (let x = -54; x <= 54; x += 18) { const F = usFlag(T, { w: 1.2, h: 0.76, seed: x }); F.root.position.set(x + 0.05, 3.5, BZ); root.add(F.root); F.root.userData.keep = true; F.mesh.userData.noCheck = true; flags.push(F); }
  // houses behind the wall (far side) and on the near side, lawns, porches, flags on porch posts
  const HC = ['#f6f4ee', '#fff2c4', '#cfe4f4', '#f6f4ee', '#f4dcc8', '#e8f0e0', '#f6f4ee'];
  let hi = 0; for (let x = -150; x < 150; x += 17 + r() * 6) { const hh = house(T, k, M, r, x, -21 - r() * 4, { w: 8 + r() * 3, color: HC[hi % HC.length], seed: hi + 2 }); hi++;
    if (hi % 3 === 0) { const F = usFlag(T, { w: 1.0, h: 0.64, seed: hi }); F.root.position.set(x + 2.6, 3.4, hh.position.z + 4.6); F.root.rotation.y = 0.4; root.add(F.root); F.root.userData.keep = true; flags.push(F); } }
  for (let x = -140; x < 140; x += 22 + r() * 8) { house(T, k, M, r, x, 22 + r() * 4, { w: 8 + r() * 3, color: HC[(hi++) % HC.length], ry: Math.PI, seed: hi + 30, porch: false }); }
  // a red barn and a white church with a steeple in the distance on the far side
  { const g = k.group(-70, 0, -46, 0.2); k.box(14, 8, 10, texMat(T, clapTex(T, '#b8302a', 9), { roughness: 0.85 }), 0, 4, 0, { p: g, r: 0, uv: 3, cls: 'silhouette', cast: false }); const s = new T.Shape(); s.moveTo(-5.4, 0); s.lineTo(5.4, 0); s.lineTo(3.6, 2.8); s.lineTo(0, 4.4); s.lineTo(-3.6, 2.8); s.closePath(); k.ext(s, 14.6, M.roofG, 0, 8, 0, { p: g, bevel: 0.05, rot: [0, Math.PI / 2, 0] });
    k.box(4, 5, 0.1, M.paint, 0, 2.5, 5.05, { p: g, r: 0 }); k.box(3.8, 0.2, 0.12, M.paint, 0, 2.5, 5.1, { p: g, r: 0, rot: [0, 0, 0.9] }); k.box(3.8, 0.2, 0.12, M.paint, 0, 2.5, 5.1, { p: g, r: 0, rot: [0, 0, -0.9] }); }
  { const g = k.group(60, 0, -60, -0.3); k.box(10, 9, 16, texMat(T, clapTex(T, '#fbfaf4', 12), { roughness: 0.8 }), 0, 4.5, 0, { p: g, r: 0, uv: 3, cls: 'silhouette', cast: false }); const s = new T.Shape(); s.moveTo(-5.4, 0); s.lineTo(5.4, 0); s.lineTo(0, 4); s.closePath(); k.ext(s, 16.4, M.roofG, 0, 9, 0, { p: g, bevel: 0.05 });
    k.box(4, 8, 4, M.paint, 0, 9 + 4, 8, { p: g, r: 0.02 }); k.box(3, 3, 3, M.paint, 0, 18.5, 8, { p: g, r: 0.02 }); k.mesh(new T.ConeGeometry(2.0, 9, 8), M.paint, 0, 24.5, 8, { p: g }); k.box(1.2, 2, 0.1, M.black, 0, 18.5, 9.55, { p: g, r: 0 }); }
  // trees: rows behind the crowd and the near verge, blossom trees, forsythia and shrubs along the verges
  for (let x = -160; x < 160; x += 7 + r() * 5) { const z = -10.5 - r() * 3.5; const kd = r() < 0.18 ? 'blossomW' : r() < 0.12 ? 'blossomP' : r() < 0.3 ? 'young' : 'green'; tree(T, k, M, r, x, z, 8 + r() * 4, 3.0 + r() * 0.8, kd); }
  for (let x = -160; x < 160; x += 8 + r() * 6) { const z = 11 + r() * 4; tree(T, k, M, r, x, z, 8 + r() * 4, 3.2 + r() * 0.6, r() < 0.2 ? 'blossomW' : 'green'); }
  for (let x = -150; x < 150; x += 30 + r() * 26) forsythia(T, k, M, r, x, -8.9, 1.1 + r() * 0.3);
  for (let x = -150; x < 150; x += 26 + r() * 20) forsythia(T, k, M, r, x, 9.4, 1.0 + r() * 0.3);
  for (let x = -150; x < 150; x += 12 + r() * 10) bush(T, k, M, r, x, -13.4, 0.9 + r() * 0.4);
  for (let i = 0; i < 40; i++) tree(T, k, M, r, -300 + i * 16 + r() * 8, -80 - r() * 40, 12 + r() * 4, 5 + r(), r() < 0.15 ? 'blossomW' : 'green');
  // rolling hills
  for (const [x, z, s, m] of [[-200, -260, 1.2, M.hill], [60, -300, 1.5, M.hillF], [260, -240, 1.0, M.hill], [-40, 300, 1.3, M.hill]]) { const hg = new T.SphereGeometry(110, 16, 8); const hm = k.mesh(hg, m, x, -60 * s, z, { ink: 'none', cls: 'silhouette', cast: false }); hm.scale.set(1.8 * s, 0.75 * s, 1.0 * s); }
  // the mile marker: a white board on a dark post on the far verge, angled toward the oncoming runners
  const MX = o.mileX ?? 14, MZ = -4.15, mileT = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#17121c'; x.lineWidth = 26; x.strokeRect(20, 20, w - 40, h - 40);
    x.fillStyle = '#17121c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(120); x.fillText('MILE', w / 2, 140); x.font = font(300, 900); x.fillText(o.mile ?? '20', w / 2, 340); });
  { const g = k.group(MX, 0, MZ, 0.55); k.box(0.14, 2.3, 0.14, M.woodD, 0, 1.15, -0.06, { p: g, r: 0.02 }); k.box(1.0, 1.0, 0.06, M.paint, 0, 1.85, 0.02, { p: g, r: 0.02 });
    const sm = k.mesh(new T.PlaneGeometry(0.94, 0.94), new T.MeshStandardMaterial({ map: mileT, roughness: 0.6 }), 0, 1.85, 0.056, { p: g, ink: 'none', cast: false }); sm.userData.noCheck = true; }
  // the crowd: far verge 3 loose rows behind the gravel (gap at x -3..3 is filled by full figures in the shots), near verge 2 rows
  const LIST = [...crowdList(r, -70, 70, -5.0, -6.9, 3, 0.78, { fill: 0.92 }), ...crowdList(r, -70, 70, 5.2, 6.6, 2, 0.9, { fill: 0.8 })];
  const CROWD = crowdCards66(T, LIST); root.add(CROWD); skip.push(CROWD);
  upd.push((t, s) => { const ch = s && s.crowd != null ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : 0.4; CROWD.visible = !(s && s.crowdOff); CROWD.userData.update(t, root.userData.cam ? root.userData.cam.position : null, ch); });
  upd.push((t) => { flags.forEach(F => F.update(t)); strings.forEach(B => B.update(t)); });
  root.updateMatrixWorld(true); if (o.merge !== false) mergeStatic(T, root); noCheck(root);
  root.userData = { kind: 'roadCourse', skipTone: skip, fog: ['#d8e8f4', 90, 900], update: (t, s) => upd.forEach(f => f(t, s)), crowd: CROWD,
    marks: { lane: V(0, 0, 0.9), mile: V(MX, 0, MZ), girls: V(0, 0, -4.45), farVerge: -4.45, nearVerge: 4.6 },
    cams: { wide: { p: V(12, 1.6, 6), l: V(0, 1.2, -2) } } };
  root.userData.update(0, null); return root; }

// ================================================================ race clock =========================================
// a big black clock board on two legs: header OFFICIAL TIME, H:MM:SS in yellow lamp digits. set(sec) redraws only on change.
export function raceClock(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'raceClock'; const k = makeKit(T, g), W = o.w ?? 2.8, H = o.h ?? 1.3;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 480; const x = cv.getContext('2d'); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  let last = '';
  const draw = (s) => { if (s === last) return; last = s; x.fillStyle = '#141218'; x.fillRect(0, 0, 1024, 480); x.strokeStyle = '#f6f4ee'; x.lineWidth = 12; x.strokeRect(14, 14, 996, 452);
    x.fillStyle = '#f6f4ee'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(78); x.fillText('OFFICIAL TIME', 512, 82);
    x.fillStyle = '#2a2620'; x.font = font(250, 900); x.fillText('8:88:88', 512, 292);   // unlit segments
    x.fillStyle = '#ffd23a'; x.shadowColor = '#ffb000'; x.shadowBlur = 24; x.fillText(s, 512, 292); x.shadowBlur = 0; tex.needsUpdate = true; };
  const legM = M.iron; for (const sx of [-1, 1]) k.box(0.12, 2.6 + H / 2, 0.12, legM, sx * (W / 2 - 0.3), (2.6 + H / 2) / 2, -0.06, { r: 0.02 });
  k.box(W + 0.16, H + 0.16, 0.16, M.black, 0, 2.6 + H / 2, 0, { r: 0.03 });
  const face = k.mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 2.6 + H / 2, 0.085, { ink: 'none', cast: false }); hidden(face);
  for (const sx of [-1, 1]) k.box(0.4, 0.06, 0.4, legM, sx * (W / 2 - 0.3), 0.03, -0.06, { r: 0.01 });
  const fmt = (sec) => { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s2 = sec % 60; return `${h}:${String(m).padStart(2, '0')}:${String(s2).padStart(2, '0')}`; };
  g.userData.set = (sec) => draw(fmt(sec)); g.userData.set(o.sec ?? 12100); g.userData.faceY = 2.6 + H / 2; noCheck(g); return g; }

// ================================================================ the Boston finish ==================================
export function finishSet(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'finishSet'; const k = makeKit(T, root), r = K.rng(o.seed ?? 21), skip = [], upd = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const RW = 6;
  k.box(600, 0.1, 400, M.concrete, 0, -0.07, 0, { r: 0, uv: 3, cls: 'silhouette', cast: false });
  k.box(400, 0.1, RW * 2, M.asphalt, 0, -0.05, 0, { r: 0, uv: 2.2, cls: 'silhouette', cast: false });
  for (const sz of [-1, 1]) { k.box(400, 0.18, 0.3, M.stone, 0, 0.0, sz * (RW + 0.15), { r: 0.02, cast: false }); k.box(400, 0.12, 6, texMat(T, K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#d6d0c4'; x.fillRect(0, 0, w, h); hx.fillStyle = '#c0c0c0'; hx.fillRect(0, 0, w, h); x.strokeStyle = '#a8a294'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); hx.fillStyle = '#404040'; hx.fillRect(0, i * 64 - 1, w, 3); hx.fillRect(i * 64 - 1, 0, 3, h); } }, { strength: 1 }), { roughness: 0.9 }), 0, 0.03, sz * (RW + 3.3), { r: 0, uv: 2, cls: 'silhouette', cast: false }); }
  for (let x = -150; x < 150; x += 5) k.box(2.4, 0.012, 0.14, S0(T, '#fbfaf2'), x, 0.006, 0, { r: 0, ink: 'none', cast: false });
  // the finish line: a wide painted band and FINISH lettering on the road
  k.box(0.5, 0.014, RW * 2, S0(T, '#fbfaf2', { roughness: 0.6 }), 0, 0.008, 0, { r: 0, ink: 'none', cast: false });
  { const t = canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#fbfaf2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(220, 900); x.fillText('FINISH', w / 2, h / 2 + 10); });
    const m = k.mesh(new T.PlaneGeometry(4.6, 1.15), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7 }), 1.3, 0.012, 0, { ink: 'none', cast: false, rot: [-Math.PI / 2, 0, -Math.PI / 2] }); m.userData.noCheck = true; }
  // FINISH banner on two poles across the road
  { const bt = canvasTex(T, 2048, 300, (x, w, h) => { x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8202c'; x.fillRect(0, 0, w, 34); x.fillRect(0, h - 34, w, 34); x.fillStyle = '#c8202c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(200, 900); x.fillText('FINISH', w / 2, h / 2 + 8);
      x.fillStyle = '#1f2f7a'; for (const sx of [180, w - 180]) { x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 34 : 80; x.lineTo(sx + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } x.closePath(); x.fill(); } });
    for (const sz of [-1, 1]) { k.cyl(0.1, 0.12, 7.2, M.paint, 0.05, 3.6, sz * (RW + 0.6), { seg: 10 }); k.sph(0.16, M.brass, 0.05, 7.3, sz * (RW + 0.6)); }
    const bm = k.mesh(new T.PlaneGeometry(RW * 2 + 0.8, 1.6), new T.MeshStandardMaterial({ map: bt, roughness: 0.8, side: T.DoubleSide }), 0.05, 6.2, 0, { ink: 'none', rot: [0, Math.PI / 2, 0] }); bm.userData.noCheck = true; bm.castShadow = false; }
  // the race clock on a scaffold just past the line on the far kerb, angled toward the oncoming runners
  const CLK = raceClock(T, { w: 3.6, h: 1.7 }); CLK.position.set(-6.2, 0, -RW - 1.7); CLK.rotation.y = 0.78; root.add(CLK); CLK.userData.keep = true;
  // police sawhorses along both kerbs (gap at the line), crowd cards behind them on the pavements
  const saw = (x, z, ry) => { const g = k.group(x, 0, z, ry); const tex = cache(T, 'sawhorse', () => canvasTex(T, 512, 64, (x2, w, h) => { for (let i = 0; i < 12; i++) { x2.fillStyle = i % 2 ? '#fbfaf2' : '#1f4ac8'; x2.beginPath(); x2.moveTo(i * w / 12, h); x2.lineTo(i * w / 12 + 30, 0); x2.lineTo((i + 1) * w / 12 + 30, 0); x2.lineTo((i + 1) * w / 12, h); x2.fill(); } x2.fillStyle = '#fbfaf2'; x2.fillRect(w * 0.3, 10, w * 0.4, h - 20); x2.fillStyle = '#1f2f7a'; x2.font = font(36); x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText('POLICE LINE', w / 2, h / 2 + 2); }));
    k.box(2.2, 0.26, 0.06, new T.MeshStandardMaterial({ map: tex, roughness: 0.7 }), 0, 0.95, 0, { p: g, r: 0.01 }); for (const sx of [-1, 1]) { k.box(0.06, 1.0, 0.06, M.woodL, sx * 0.95, 0.5, 0.18, { p: g, r: 0, rot: [0.3, 0, 0] }); k.box(0.06, 1.0, 0.06, M.woodL, sx * 0.95, 0.5, -0.18, { p: g, r: 0, rot: [-0.3, 0, 0] }); } };
  for (const sz of [-1, 1]) for (let x = -60; x < 60; x += 2.4) { if (Math.abs(x) < 1.6) continue; if (sz < 0 && ((x > -8.6 && x < -3.8) || (x > 5.4 && x < 12.8) || (x > -17.5 && x < -10.5))) continue; saw(x, sz * (RW + 0.9), 0); }
  const LIST = [...crowdList(r, -70, 70, -RW - 1.6, -RW - 4.2, 4, 0.72, { fill: 0.95, y: 0.1, skip: [[-8.4, -4.0], [5.6, 12.6], [-17.5, -10.5]] }), ...crowdList(r, -70, 70, RW + 1.6, RW + 4.0, 4, 0.72, { fill: 0.95, y: 0.1 })];
  const CROWD = crowdCards66(T, LIST); root.add(CROWD); skip.push(CROWD);
  upd.push((t, s) => { const ch = s && s.crowd != null ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : 0.5; CROWD.userData.update(t, root.userData.cam ? root.userData.cam.position : null, ch); });
  // city blocks both sides; the far side has an entrance with steps (press) and a corner newsstand
  const SIGNS = ['DRUG STORE', 'LUNCHEONETTE', 'HOTEL LENOX', 'SHOES', 'RECORDS', 'BARBER', 'DINER', 'BANK', 'DINER', 'FLOWERS'];
  let bi = 0; for (let x = -130; x < 130; ) { const w = 12 + r() * 8, h = 14 + r() * 12; block(T, k, M, r, x + w / 2, -RW - 12.5, { w, h, color: ['#b8563a', '#a8643a', '#c4553a', '#9a5a44', '#d8b890'][bi % 5], sign: SIGNS[bi % SIGNS.length], seed: bi + 3 }); x += w + 0.1; bi++; }
  for (let x = -130; x < 130; ) { const w = 12 + r() * 8, h = 14 + r() * 12; block(T, k, M, r, x + w / 2, RW + 12.5, { w, h, ry: Math.PI, color: ['#c4553a', '#d8b890', '#b8563a', '#a8643a'][bi % 4], sign: SIGNS[(bi + 3) % SIGNS.length], seed: bi + 40 }); x += w + 0.1; bi++; }
  // the tall tower behind the far side
  { const g = k.group(-30, 0, -90, 0.2); k.box(30, 150, 30, S0(T, '#e4e2dc', { roughness: 0.7 }), 0, 75, 0, { p: g, r: 0, cast: false, cls: 'silhouette' }); for (let y = 6; y < 148; y += 4) k.box(30.4, 1.4, 30.4, M.glass, 0, y, 0, { p: g, r: 0, cast: false }); k.box(32, 3, 32, S0(T, '#d0cec8'), 0, 151, 0, { p: g, r: 0, cast: false }); }
  // the press entrance: stone portal with steps and doors at x 9 on the far side
  const PX = 9, PZf = -RW - 7.5; { const g = k.group(PX, 0, PZf, 0); k.box(5.6, 0.2, 2.8, M.stone, 0, 0.1, 1.4, { p: g, r: 0.02 }); k.box(5.0, 0.2, 2.2, M.stone, 0, 0.3, 1.1, { p: g, r: 0.02 }); k.box(4.4, 0.2, 1.6, M.stone, 0, 0.5, 0.8, { p: g, r: 0.02 });
    for (const sx of [-1, 1]) { k.box(0.8, 5.0, 0.8, M.stone, sx * 2.4, 2.5, 0.4, { p: g, r: 0.03 }); } k.box(5.6, 1.0, 1.0, M.stone, 0, 5.3, 0.4, { p: g, r: 0.03 }); k.box(3.2, 3.8, 0.1, S0(T, '#3a2a22'), 0, 2.5, 0.05, { p: g, r: 0.01 }); for (const sx of [-0.8, 0.8]) k.box(1.3, 3.2, 0.06, M.glass, sx, 2.5, 0.12, { p: g, r: 0 });
    const nt = canvasTex(T, 1024, 128, (x, w, h) => { x.fillStyle = '#3a2a22'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(80, 800, 'Georgia, serif'); x.fillText('ATHLETIC  CLUB', w / 2, h / 2 + 4); });
    k.mesh(new T.PlaneGeometry(4.8, 0.6), new T.MeshStandardMaterial({ map: nt, transparent: true, roughness: 0.7 }), 0, 5.3, 0.91, { p: g, ink: 'none', cast: false }); }
  // the corner newsstand (green kiosk with papers pegged round it)
  const NX = -14, NZ = -RW - 4.5; { const g = k.group(NX, 0, NZ, 0); k.box(2.4, 2.2, 1.4, S0(T, '#2a7a4a'), 0, 1.1, -0.4, { p: g, r: 0.03 }); k.box(2.9, 0.12, 2.0, S0(T, '#1f5a3a'), 0, 2.35, -0.2, { p: g, r: 0.02 });
    for (let i = 0; i < 6; i++) { const pt = canvasTex(T, 128, 160, (x, w, h) => { x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#17121c'; x.fillRect(10, 10, w - 20, 22); for (let q = 0; q < 8; q++) x.fillRect(10, 44 + q * 14, w - 20 - (q % 3) * 10, 5); }); k.mesh(new T.PlaneGeometry(0.34, 0.44), new T.MeshStandardMaterial({ map: pt, roughness: 0.8 }), -1.0 + i * 0.4, 1.6, 0.32, { p: g, ink: 'none', cast: false }); }
    k.box(2.4, 0.08, 0.5, S0(T, '#1f5a3a'), 0, 0.95, 0.5, { p: g, r: 0.01 }); for (let i = 0; i < 5; i++) k.box(0.36, 0.06, 0.4, S0(T, '#f4f0e4'), -0.9 + i * 0.45, 1.02, 0.5, { p: g, r: 0.005 }); }
  // street lamps, trees in pavement pits, bunting across the street on the lamp posts, flags on the blocks
  const flags = [], strings = [];
  for (let x = -66; x <= 66; x += 12) for (const sz of [-1, 1]) { if (sz < 0 && (x + 3 === -3 || x + 3 === 9)) continue; const g = k.group(x + 3, 0, sz * (RW + 0.55), 0); k.cyl(0.08, 0.12, 6.0, M.iron, 0, 3.0, 0, { p: g, seg: 10 }); k.box(1.2, 0.08, 0.08, M.iron, 0, 5.8, -sz * 0.5, { p: g, r: 0.01, rot: [0, Math.PI / 2, 0] }); k.cyl(0.2, 0.28, 0.25, S0(T, '#e8e4d8', { emissive: '#f0e0b0', emissiveIntensity: 0.2 }), 0, 5.65, -sz * 1.05, { p: g, seg: 10 }); }
  for (let x = -66; x < 66; x += 12) { if (x + 3 === -3 || x + 3 === 9) continue; const B = bunting(T, V(x + 3, 5.4, -RW - 0.55), V(x + 3, 5.4, RW + 0.55), { ph: x * 0.2, sag: 0.9, n: 30 }); root.add(B.mesh); skip.push(B.mesh); strings.push(B); }
  for (let x = -60; x < 60; x += 10) { const F = usFlag(T, { w: 1.6, h: 1.0, seed: x + 3 }); F.root.position.set(x, 9.2, -RW - 7.3); F.root.rotation.y = 0.5; root.add(F.root); F.root.userData.keep = true; flags.push(F); k.cyl(0.03, 0.03, 2.2, M.paint, x, 9.0, -RW - 7.3, { seg: 6, rot: [0, 0, 0.6] }); }
  for (let x = -50; x < 50; x += 14) for (const sz of [-1, 1]) tree(T, k, M, r, x + 7, sz * (RW + 5.6), 7 + r() * 2, 2.4, r() < 0.4 ? 'young' : 'green');
  upd.push((t) => { flags.forEach(F => F.update(t)); strings.forEach(B => B.update(t)); });
  root.updateMatrixWorld(true); if (o.merge !== false) mergeStatic(T, root); noCheck(root);
  root.userData = { kind: 'finishSet', skipTone: skip, fog: ['#dce8f2', 90, 900], update: (t, s) => upd.forEach(f => f(t, s)), clock: CLK, crowd: CROWD,
    setClock: (sec) => CLK.userData.set(sec),
    marks: { finish: V(0, 0, 0), lane: V(0, 0, -1.2), clock: V(-6.2, 0, -RW - 1.7), clockFace: V(-6.2, CLK.userData.faceY, -RW - 1.7), press: V(PX, 0.6, PZf + 2.4), pressStreet: V(PX, 0, -RW - 1.6), newsboy: V(NX + 1.4, 0, NZ + 1.6), kerb: -RW },
    cams: { wide: { p: V(14, 2, 6), l: V(0, 1.6, -2) } } };
  root.userData.update(0, null); return root; }

// ================================================================ the race office ====================================
const LIGHT_OFFICE = { tone: { lit: [1.62, 1.52, 1.36], shade: [0.6, 0.54, 0.6], lift: [0.024, 0.02, 0.022], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.98, 0.93],
  env: { hemi: ['#fff6e4', '#8a7058', 1.2], sun: ['#ffecc8', 2.8], fill: 0.45, lamps: 1, envI: 0.28, fog: ['#f4e4c8', 30, 160], exp: 1.0 } };
// the stamp mark on the page: WOMEN: NO in a red rounded frame, ink-speckled
function stampTex(T, lines = ['WOMEN:', 'NO']) { return cache(T, 'stamp66' + lines.join('|'), () => canvasTex(T, 1024, 640, (x, w, h) => { x.translate(w / 2, h / 2); x.rotate(-0.1); x.strokeStyle = '#d81e1e'; x.lineWidth = 34; x.beginPath(); x.roundRect(-470, -280, 940, 560, 50); x.stroke(); x.lineWidth = 12; x.beginPath(); x.roundRect(-425, -235, 850, 470, 32); x.stroke();
  x.fillStyle = '#d81e1e'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(200, 900); x.fillText(lines[0], 0, -90); x.font = font(260, 900); x.fillText(lines[1], 0, 120);
  x.globalCompositeOperation = 'destination-out'; const r = K.rng(4); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.7})`; x.beginPath(); x.arc((r() - 0.5) * 960, (r() - 0.5) * 600, 1 + r() * 6, 0, TAU); x.fill(); } })); }
export function rulesRoom(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'rulesRoom'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [], r = K.rng(7);
  const W = 9, ZB = -2.6, H = 3.5, D = 10;
  k.box(W, 0.1, D, texMat(T, K.planks(T, { base: '#a8743e', n: 10, seed: 3, nails: false, w: 512, h: 512 }), { roughness: 0.7 }), 0, -0.05, ZB + D / 2, { r: 0, uv: 2, cls: 'silhouette' });
  const wall = (w, h, x, y, z, ry, mat, uv = 1.4) => { const m = k.box(w, h, 0.2, mat, x, y, z, { r: 0, uv, cls: 'silhouette' }); m.rotation.y = ry; return m; };
  const upper = S0(T, '#e8dcc0', { roughness: 0.85 });
  wall(W, 1.3, 0, 0.65, ZB, 0, M.panel, [2.2, 1.3]); wall(W, H - 1.3, 0, 1.3 + (H - 1.3) / 2, ZB, 0, upper);
  for (const sd of [-1, 1]) { wall(D, 1.3, sd * W / 2, 0.65, ZB + D / 2, Math.PI / 2, M.panel, [2.2, 1.3]); wall(D, H - 1.3, sd * W / 2, 1.3 + (H - 1.3) / 2, ZB + D / 2, Math.PI / 2, upper); }
  k.box(W, 0.2, D, S0(T, '#f2ead8'), 0, H + 0.1, ZB + D / 2, { r: 0, cls: 'silhouette' }); k.box(W, 0.08, 0.1, M.woodD, 0, 1.32, ZB + 0.14, { r: 0.01 }); k.box(W, 0.16, 0.06, M.woodD, 0, 0.08, ZB + 0.13, { r: 0.01 }); k.box(W, 0.14, 0.1, M.woodD, 0, H - 0.07, ZB + 0.14, { r: 0.01 });
  // the chalkboard (centre x 1.5) with the empty chart and the giant "?"
  const BX = 1.5, BY = 2.05, BW = 2.7, BH = 1.69;
  k.box(BW + 0.2, BH + 0.2, 0.08, M.woodD, BX, BY, ZB + 0.14, { r: 0.02 });
  const bd = k.mesh(new T.PlaneGeometry(BW, BH), new T.MeshStandardMaterial({ map: boardTex(T), roughness: 0.9 }), BX, BY, ZB + 0.19, { ink: 'none', cast: false }); hidden(bd);
  k.box(BW + 0.1, 0.05, 0.14, M.woodD, BX, BY - BH / 2 - 0.06, ZB + 0.24, { r: 0.01 }); for (const [x, c] of [[-0.6, M.white], [-0.45, M.yellow], [0.3, M.pink]]) k.cyl(0.014, 0.014, 0.09, c, BX + x, BY - BH / 2 - 0.02, ZB + 0.26, { rot: [0, 0, Math.PI / 2], seg: 8 });
  // window with the city view on the left of the back wall, venetian blind half up
  { const x0 = -2.6, y0 = 1.95, ww = 1.6, wh = 1.7; const view = k.mesh(new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ map: viewTex(T), fog: false, toneMapped: false }), x0, y0, ZB + 0.11, { ink: 'none', cast: false }); hidden(view); skip.push(view);
    for (const [w2, h2, xx, yy] of [[ww + 0.24, 0.12, x0, y0 + wh / 2], [ww + 0.24, 0.16, x0, y0 - wh / 2], [0.12, wh, x0 - ww / 2, y0], [0.12, wh, x0 + ww / 2, y0], [0.06, wh, x0, y0], [ww, 0.06, x0, y0]]) k.box(w2, h2, 0.16, M.paint, xx, yy, ZB + 0.14, { r: 0.015 });
    for (let i = 0; i < 9; i++) k.box(ww, 0.035, 0.05, S0(T, '#f2ead0'), x0, y0 + wh / 2 - 0.08 - i * 0.07, ZB + 0.24, { r: 0, rot: [0.6, 0, 0] }); k.box(ww + 0.4, 0.06, 0.28, M.paint, x0, y0 - wh / 2 - 0.1, ZB + 0.24, { r: 0.012 }); }
  // trophy shelf, pennants, framed photos, a wall clock
  { const g = k.group(-0.4, 0, ZB + 0.25, 0); k.box(1.6, 0.05, 0.3, M.woodD, 0, 2.55, 0, { p: g, r: 0.01 }); for (const [x, s] of [[-0.55, 1], [-0.15, 1.3], [0.3, 0.9], [0.62, 1.1]]) { k.cyl(0.06 * s, 0.08 * s, 0.05, M.woodD, x, 2.6, 0, { p: g, seg: 10 }); k.cyl(0.02 * s, 0.03 * s, 0.12 * s, M.brass, x, 2.68 + 0.04 * s, 0, { p: g, seg: 8 }); k.lathe([[0, 0], [0.09 * s, 0.02], [0.11 * s, 0.16 * s], [0.12 * s, 0.18 * s], [0, 0.17 * s]], M.brass, x, 2.72 + 0.1 * s, 0, { p: g, seg: 14 }); for (const sx of [-1, 1]) k.mesh(new T.TorusGeometry(0.05 * s, 0.01, 6, 12, Math.PI), M.brass, x + sx * 0.12 * s, 2.8 + 0.12 * s, 0, { p: g, rot: [0, 0, sx > 0 ? -Math.PI / 2 : Math.PI / 2] }); } }
  const pen = (x, y, col, txt) => { const tex = canvasTex(T, 512, 160, (cx, w, h) => { cx.fillStyle = col; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(w, h / 2); cx.lineTo(0, h); cx.closePath(); cx.fill(); cx.fillStyle = '#ffffff'; cx.textBaseline = 'middle'; cx.font = font(56); cx.fillText(txt, 40, h / 2 + 2); });
    const m = k.mesh(new T.PlaneGeometry(1.0, 0.32), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.5, roughness: 0.8, side: T.DoubleSide }), x, y, ZB + 0.13, { ink: 'none', cast: false, rot: [0, 0, -0.08] }); m.userData.noCheck = true; };
  pen(-3.9, 2.9, '#1f2f7a', 'MARATHON'); pen(3.4, 2.95, '#c8202c', '1966');
  for (const [x, y, w, h] of [[3.3, 2.0, 0.6, 0.8], [3.9, 1.85, 0.44, 0.56], [-1.2, 2.0, 0.5, 0.64]]) { k.box(w + 0.08, h + 0.08, 0.04, M.woodD, x, y, ZB + 0.12, { r: 0.01 }); const pt = canvasTex(T, 128, 160, (cx, cw, ch) => { cx.fillStyle = '#e8dcc0'; cx.fillRect(0, 0, cw, ch); cx.fillStyle = '#6a5a4a'; cx.fillRect(10, 10, cw - 20, ch - 20); cx.fillStyle = '#d8ccb0'; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.arc(30 + i * 22, 90, 9, 0, TAU); cx.fill(); cx.fillRect(24 + i * 22, 98, 12, 40); } });
    k.mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: pt, roughness: 0.7 }), x, y, ZB + 0.145, { ink: 'none', cast: false }); }
  // filing cabinet, coat stand, a potted plant
  { const g = k.group(-3.6, 0, ZB + 0.45, 0); k.box(0.6, 1.4, 0.65, S0(T, '#6a7a6a', { roughness: 0.5, metalness: 0.2 }), 0, 0.7, 0, { p: g, r: 0.02 }); for (let j = 0; j < 4; j++) { k.box(0.52, 0.3, 0.02, S0(T, '#7a8a7a', { roughness: 0.5, metalness: 0.2 }), 0, 0.2 + j * 0.33, 0.33, { p: g, r: 0.01 }); k.box(0.16, 0.03, 0.04, M.steel, 0, 0.3 + j * 0.33, 0.35, { p: g, r: 0.01 }); } }
  { const g = k.group(3.9, 0, ZB + 0.6, 0); k.cyl(0.16, 0.2, 0.36, S0(T, '#c8643a'), 0, 0.18, 0, { p: g, seg: 14 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; const lf = k.box(0.09, 0.6, 0.02, M.leafA, Math.cos(a) * 0.12, 0.66, Math.sin(a) * 0.12, { p: g, r: 0.01 }); lf.rotation.set(Math.sin(a) * 0.6, -a, -Math.cos(a) * 0.6); } }
  // the desk (centre x -1.0, z 0.2), its top at y 0.78; green blotter, the open rule book, stamp and pad, typewriter, lamp, phone
  const DX = -1.05, DZ = 0.25, DY = 0.78; const dg = k.group(DX, 0, DZ, 0);
  k.box(1.9, 0.07, 0.95, M.wood, 0, DY - 0.035, 0, { p: dg, r: 0.02 }); for (const sx of [-1, 1]) { k.box(0.5, DY - 0.07, 0.88, M.woodD, sx * 0.66, (DY - 0.07) / 2, 0, { p: dg, r: 0.02 }); for (let j = 0; j < 3; j++) { k.box(0.42, 0.18, 0.02, M.wood, sx * 0.66, 0.14 + j * 0.22, 0.45, { p: dg, r: 0.01 }); k.sph(0.022, M.brass, sx * 0.66, 0.15 + j * 0.22, 0.47, { p: dg }); } }
  k.box(1.86, 0.62, 0.03, M.woodD, 0, 0.42, 0.44, { p: dg, r: 0.01 });
  k.box(0.8, 0.01, 0.52, S0(T, '#2f7a5a'), 0.0, DY + 0.005, 0.05, { p: dg, r: 0 });
  // typewriter at the left end
  { const g = k.group(-0.62, DY, -0.05, 0.25, dg); k.box(0.42, 0.12, 0.34, M.black, 0, 0.06, 0, { p: g, r: 0.03 }); k.box(0.4, 0.06, 0.12, M.black, 0, 0.17, -0.1, { p: g, r: 0.02 }); k.cyl(0.03, 0.03, 0.46, M.black, 0, 0.21, -0.12, { p: g, seg: 10, rot: [0, 0, Math.PI / 2] }); k.box(0.3, 0.2, 0.004, M.white, 0, 0.3, -0.12, { p: g, r: 0 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) k.cyl(0.012, 0.012, 0.02, M.cream, -0.15 + j * 0.037, 0.13 + i * 0.01, 0.05 + i * 0.03, { p: g, seg: 6 }); }
  // banker's lamp and phone at the right end
  { const g = k.group(0.68, DY, -0.25, 0, dg); k.box(0.2, 0.03, 0.12, M.brass, 0, 0.015, 0, { p: g, r: 0.01 }); k.cyl(0.012, 0.012, 0.3, M.brass, 0, 0.17, 0, { p: g, seg: 6 }); const sh2 = k.cyl(0.07, 0.11, 0.08, S0(T, '#1f9a5a', { roughness: 0.15 }), 0, 0.34, 0.04, { p: g, seg: 18 }); sh2.rotation.x = 0.25; sh2.scale.z = 0.6; }
  { const g = k.group(0.45, DY, 0.12, -0.3, dg); k.box(0.2, 0.08, 0.22, M.black, 0, 0.04, 0, { p: g, r: 0.03 }); k.cyl(0.05, 0.05, 0.02, M.cream, 0, 0.09, 0.03, { p: g, seg: 14 }); k.box(0.22, 0.04, 0.05, M.black, 0, 0.13, -0.05, { p: g, r: 0.02 }); for (const sx of [-1, 1]) k.cyl(0.03, 0.03, 0.05, M.black, sx * 0.1, 0.12, -0.05, { p: g, seg: 10 }); }
  // the ink pad
  k.box(0.14, 0.025, 0.1, M.black, 0.5, DY + 0.012, -0.15, { p: dg, r: 0.008 }); k.box(0.12, 0.004, 0.08, S0(T, '#a81414'), 0.5, DY + 0.026, -0.15, { p: dg, r: 0 });
  // the RULE BOOK (props.js) open on the blotter, rotated so its pages read from the front (+z)
  const book = PR.ruleBook(T, { title: 'RACE RULES', article: 'RULE 7', lines: ['Women are', 'physically', '*UNABLE*', 'to run', '26 miles.'], cover: '#1f3f7a', scale: 1.15 }); book.position.set(DX + 0.07, DY + 0.01, DZ - 0.2); book.rotation.set(0, 0, 0); root.add(book); book.userData.keep = true; noCheck(book);
  // the stamp decal over the right page (pw 0.3, x +0.15 * scale)
  const stm = new T.Mesh(new T.PlaneGeometry(0.34, 0.21), new T.MeshBasicMaterial({ map: stampTex(T), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 })); stm.rotation.x = -Math.PI / 2; stm.position.set(DX + 0.24, DY + 0.075, DZ - 0.18); stm.renderOrder = 8; hidden(stm); stm.userData.noCheck = true; root.add(stm); stm.userData.keep = true;
  const setStamp = (kk) => { stm.visible = kk > 0.001; const s = kk < 1 ? lerp(1.25, 1, kk) : 1; stm.scale.set(s, s, 1); stm.material.opacity = clamp(kk * 3); };
  // the desk chair (behind the desk) and a visitor's chair
  { const g = k.group(DX, 0, DZ - 0.62, 0); k.box(0.52, 0.08, 0.5, S0(T, '#5a2a1a'), 0, 0.48, 0, { p: g, r: 0.03 }); k.box(0.52, 0.6, 0.08, S0(T, '#5a2a1a'), 0, 0.85, -0.24, { p: g, r: 0.03 }); k.cyl(0.03, 0.03, 0.42, M.steel, 0, 0.24, 0, { p: g, seg: 8 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.3, 0.03, 0.04, M.steel, Math.cos(a) * 0.15, 0.03, Math.sin(a) * 0.15, { p: g, r: 0.01, rot: [0, -a, 0] }); } }
  // ceiling pendants
  for (const x of [-1.2, 1.6]) { k.cyl(0.012, 0.012, 0.7, M.black, x, H - 0.35, 0.2, { seg: 6 }); k.lathe([[0.04, 0.14], [0.22, 0.02], [0.32, -0.08], [0.3, -0.1], [0.03, 0.08]], S0(T, '#f8f0d8'), x, H - 0.8, 0.2, { seg: 24 }); const b = k.sph(0.09, new T.MeshBasicMaterial({ color: '#fff4d8' }), x, H - 0.85, 0.2, { cast: false }); hidden(b);
    const L = new T.PointLight('#fff0d0', 1.6, 7, 1.5); L.position.set(x, H - 1.1, 0.2); L.userData.k = 1.6; root.add(L); lamps.push(L); }
  root.updateMatrixWorld(true); mergeStatic(T, root); noCheck(root);
  root.userData = { indoor: true, light: JSON.parse(JSON.stringify(LIGHT_OFFICE)), sunDir: new T.Vector3(-0.45, 0.8, 0.45).normalize(), lamps, skipTone: skip, fog: LIGHT_OFFICE.env.fog, noClouds: true, kind: 'rulesRoom',
    book, stampMark: stm, setStamp, update: () => {},
    marks: { deskSeat: V(DX, 0, DZ - 0.55), desk: V(DX, DY, DZ), book: V(DX + 0.07, DY + 0.07, DZ - 0.2), board: V(BX - BW / 2 - 0.55, 0, ZB + 0.75), boardC: V(BX, BY, ZB + 0.19) },
    cams: { front: { p: V(0, 1.6, 5), l: V(0, 1.4, -1) } } };
  return root; }

// ================================================================ the park pond ======================================
export function pondSet(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'pondSet'; const k = makeKit(T, root), r = K.rng(o.seed ?? 12), skip = [], upd = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const WY = -0.12, CZ = -6, RX = 11, RZ = 8.2;   // pond ellipse centre (0, CZ), radii RX, RZ: the near bank at z = CZ + RZ = 2.2
  // ground with an elliptical hole: grass ring as a shape
  { const s = new T.Shape(); s.moveTo(-200, -200); s.lineTo(200, -200); s.lineTo(200, 200); s.lineTo(-200, 200); s.closePath(); const hole = new T.Path(); hole.absellipse(0, -CZ, RX, RZ, 0, TAU, true); s.holes.push(hole);
    const g = new T.ShapeGeometry(s, 48); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6);
    const m = k.mesh(g, M.grass, 0, 0, 0, { ink: 'none', cls: 'silhouette', cast: false }); m.receiveShadow = true; }
  // the water: a pale-to-deep painted disc with sky glints, animated ripple rings
  const wt = canvasTex(T, 1024, 1024, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2); g.addColorStop(0, '#1f78b8'); g.addColorStop(0.75, '#2f98d0'); g.addColorStop(1, '#58bede'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const rr = K.rng(3); for (let i = 0; i < 120; i++) { x.strokeStyle = `rgba(255,255,255,${0.12 + rr() * 0.2})`; x.lineWidth = 3 + rr() * 4; const cx = rr() * w, cy = rr() * h, L = 20 + rr() * 60; x.beginPath(); x.moveTo(cx - L, cy); x.quadraticCurveTo(cx, cy - 6, cx + L, cy); x.stroke(); } });
  const water = k.mesh(new T.CircleGeometry(1, 64), new T.MeshStandardMaterial({ map: wt, roughness: 0.15, metalness: 0.05, emissive: '#1a5a8a', emissiveIntensity: 0.15 }), 0, WY, CZ, { ink: 'none', cast: false, rot: [-Math.PI / 2, 0, 0] }); water.scale.set(RX + 0.3, RZ + 0.3, 1); water.userData.noCheck = true; water.userData.keep = true; skip.push(water);
  k.mesh(new T.CircleGeometry(1, 48), S0(T, '#2a6a8a'), 0, WY - 0.6, CZ, { ink: 'none', cast: false, rot: [-Math.PI / 2, 0, 0], s: [RX, RZ, 1] });
  // stone edging: a ring of chunky bevelled stones round the bank
  for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, px = Math.cos(a) * (RX + 0.15), pz = CZ + Math.sin(a) * (RZ + 0.15); if (pz > 1.2 && Math.abs(px) < 2.4) continue; const st = k.box(0.62, 0.28, 0.45, M.stone, px, 0.02, pz, { r: 0.08 }); st.rotation.y = -a + (r() - 0.5) * 0.2; st.scale.set(0.9 + r() * 0.3, 0.8 + r() * 0.4, 1); }
  // ripple rings (pure function of t): userData.rings([[x, z, rate, amp], ...]) set per frame
  const ringM = new T.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }); const rings = [];
  for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.RingGeometry(0.9, 1.0, 40), ringM.clone()); m.rotation.x = -Math.PI / 2; m.userData.noCheck = true; hidden(m); root.add(m); m.userData.keep = true; rings.push(m); skip.push(m); }
  water.userData.rings = (list, t) => { rings.forEach(m => (m.visible = false)); let j = 0; for (const [x, z, rate, amp] of list) for (let q = 0; q < 3 && j < rings.length; q++, j++) { const m = rings[j], ph = ((t * (rate || 0.8) + q / 3) % 1); m.visible = true; m.position.set(x, WY + 0.012, z); const R = 0.12 + ph * 1.0 * (amp || 1); m.scale.setScalar(R); m.material.opacity = 0.75 * (1 - ph); } };
  // lily pads with flowers, reeds and cattails in clumps round the edge (not near the staging point at the front)
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 0.35 + r() * 0.55, px = Math.cos(a) * RX * d, pz = CZ + Math.sin(a) * RZ * d; if (pz > -1.5 && Math.abs(px) < 3.5) continue;
    const pad = k.mesh(new T.CircleGeometry(0.32 + r() * 0.2, 12, 0.3, TAU - 0.6), M.lily, px, WY + 0.01, pz, { ink: 'none', cast: false, rot: [-Math.PI / 2, 0, r() * TAU] }); pad.userData.noCheck = true; if (r() < 0.4) { k.sph(0.08, M.pink, px + 0.05, WY + 0.06, pz, { s: [1, 0.6, 1] }); k.sph(0.04, M.yellow, px + 0.05, WY + 0.1, pz); } }
  for (let i = 0; i < 22; i++) { const a = r() * TAU, px = Math.cos(a) * (RX - 0.2), pz = CZ + Math.sin(a) * (RZ - 0.2); if (pz > -1 && Math.abs(px) < 5) continue; const g = k.group(px, WY, pz, r() * TAU);
    for (let q = 0; q < 7; q++) { const h = 0.9 + r() * 0.8, bx = (r() - 0.5) * 0.4, bz = (r() - 0.5) * 0.4; k.tube([[bx, 0, bz], [bx + 0.05, h * 0.6, bz], [bx + 0.12, h, bz + 0.05]], 0.018, M.leafA, { p: g, segs: 6, radial: 4 }); if (q % 3 === 0) k.cyl(0.035, 0.035, 0.22, S0(T, '#7a4a2a'), bx + 0.1, h * 0.85, bz + 0.04, { p: g, seg: 8 }); } }
  // a willow on the far bank, park trees, benches, lamp posts, a white footbridge, flower beds on the near grass
  { const g = k.group(-7, 0, CZ - RZ - 1.5, 0); k.tube([[0, 0, 0], [0.4, 2.5, 0.2], [0.2, 4.5, 0]], 0.32, M.bark, { p: g, segs: 8, radial: 7 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, R = 2.6 + r() * 0.6; const strand = k.mesh(new T.ConeGeometry(0.55, 3.8, 5), i % 2 ? M.leafB : M.leafC, Math.cos(a) * R, 3.4, Math.sin(a) * R, { p: g, ink: 'none', cls: 'silhouette' }); strand.rotation.x = Math.PI; } k.mesh(new T.IcosahedronGeometry(2.8, 0), M.leafB, 0, 5.6, 0, { p: g, ink: 'none', cls: 'silhouette' }); }
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + r() * 0.1, d = 1.35 + r() * 0.4, px = Math.cos(a) * RX * d, pz = CZ + Math.sin(a) * RZ * d; if (pz > 0) continue; tree(T, k, M, r, px, pz, 8 + r() * 4, 3 + r(), r() < 0.25 ? 'blossomP' : r() < 0.2 ? 'blossomW' : 'green'); }
  for (let i = 0; i < 8; i++) { const x = -18 + i * 5 + r() * 2, z = 14 + r() * 5; tree(T, k, M, r, x, z, 8 + r() * 3, 3.2, r() < 0.3 ? 'blossomW' : 'green'); }
  for (const [x, z, ry] of [[4.6, 3.6, -0.5], [-9.5, -2, 1.1]]) { const g = k.group(x, 0, z, ry); k.box(1.8, 0.06, 0.45, M.woodL, 0, 0.45, 0, { p: g, r: 0.02 }); k.box(1.8, 0.4, 0.05, M.woodL, 0, 0.78, -0.22, { p: g, r: 0.02 }); for (const sx of [-0.8, 0.8]) k.box(0.06, 0.45, 0.45, M.iron, sx, 0.22, 0, { p: g, r: 0.01 }); }
  for (const [x, z] of [[-4.5, 3.2], [7.5, -1]]) { k.cyl(0.07, 0.1, 3.4, M.iron, x, 1.7, z, { seg: 10 }); k.cyl(0.18, 0.12, 0.4, S0(T, '#fff4d0', { emissive: '#f0d090', emissiveIntensity: 0.3 }), x, 3.55, z, { seg: 8 }); k.cyl(0.24, 0.03, 0.16, M.iron, x, 3.83, z, { seg: 8 }); }
  { const g = k.group(RX - 0.5, 0, CZ - 2, 0.35); const arch = []; for (let q = 0; q <= 16; q++) { const u = q / 16 - 0.5; arch.push([0, 0.6 + 0.9 * Math.cos(u * Math.PI), u * 5.2]); } for (const sx of [-0.8, 0.8]) { k.tube(arch.map(([a, b, c]) => [sx, b + 0.8, c]), 0.05, M.paint, { p: g, segs: 30, radial: 6 }); k.tube(arch.map(([a, b, c]) => [sx, b, c]), 0.12, M.paint, { p: g, segs: 30, radial: 6 }); for (let q = 1; q < 16; q += 2) { const [, b, c] = arch[q]; k.box(0.05, 0.8, 0.05, M.paint, sx, b + 0.4, c, { p: g, r: 0 }); } } for (let q = 0; q < 16; q++) { const [, b, c] = arch[q]; k.box(1.6, 0.06, 0.34, M.woodL, 0, b + 0.06, c, { p: g, r: 0.01 }); } }
  for (const [x, z] of [[-3.5, 5.2], [-1.6, 8.6], [-7.5, 4.0]]) { const g = k.group(x, 0, z, 0); k.cyl(0.9, 1.0, 0.25, S0(T, '#6a4a30'), 0, 0.12, 0, { p: g, seg: 18 }); for (let q = 0; q < 14; q++) { const a = q / 14 * TAU, d = 0.25 + (q % 3) * 0.2; k.sph(0.12, [M.red, M.yellow, M.pink, M.white][q % 4], Math.cos(a) * d, 0.35, Math.sin(a) * d, {}); } }
  // the city beyond the trees: a few brick blocks and the tower
  for (let i = 0; i < 8; i++) block(T, k, M, r, -60 + i * 17, -70 - r() * 10, { w: 15, h: 18 + r() * 16, seed: 80 + i, color: ['#b8563a', '#d8b890', '#a8643a'][i % 3] });
  { k.box(26, 140, 26, S0(T, '#e4e2dc', { roughness: 0.7 }), 30, 70, -120, { r: 0, cast: false, cls: 'silhouette' }); for (let y = 6; y < 138; y += 4) k.box(26.4, 1.4, 26.4, M.glass, 30, y, -120, { r: 0, cast: false }); }
  for (const [x, z, s, m] of [[-200, -300, 1.2, M.hill], [200, -320, 1.4, M.hillF]]) { const hm = k.mesh(new T.SphereGeometry(110, 16, 8), m, x, -60 * s, z, { ink: 'none', cls: 'silhouette', cast: false }); hm.scale.set(1.8 * s, 0.75 * s, 1.0 * s); }
  root.updateMatrixWorld(true); if (o.merge !== false) mergeStatic(T, root); noCheck(root);
  root.userData = { kind: 'pondSet', water, waterY: WY, skipTone: skip, fog: ['#d8e8f4', 90, 900], update: (t, s) => upd.forEach(f => f(t, s)),
    marks: { official: V(-1.3, 0, 3.3), sign: V(-0.15, 0, 2.75), fish: V(1.25, WY, 1.0), bank: CZ + RZ },
    cams: { wide: { p: V(0.5, 1.5, 8), l: V(0, 1.0, 0.5) } } };
  root.userData.update(0, null); return root; }

// ================================================================ props ==============================================
export function noSwimSign(T) { const M = mats(T), g = new T.Group(); g.name = 'noSwimSign'; const k = makeKit(T, g);
  const tex = canvasTex(T, 1024, 640, (x, w, h) => { x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8261c'; x.lineWidth = 40; x.strokeRect(20, 20, w - 40, h - 40);
    x.fillStyle = '#d8261c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(200, 900); x.fillText('NO', w / 2, 200); fitText(x, 'SWIMMING', 220, 900, w - 120); x.fillText('SWIMMING', w / 2, 440); });
  k.box(0.1, 1.6, 0.1, M.woodD, 0, 0.8, -0.04, { r: 0.02 }); k.box(1.08, 0.7, 0.05, M.paint, 0, 1.55, 0.02, { r: 0.02 }); const f = k.mesh(new T.PlaneGeometry(1.02, 0.64), new T.MeshStandardMaterial({ map: tex, roughness: 0.6 }), 0, 1.55, 0.05, { ink: 'none', cast: false });
  k.mesh(new T.ConeGeometry(0.06, 0.2, 4), M.woodD, 0, -0.08, -0.04, { rot: [Math.PI, 0, 0] }); noCheck(g); return g; }
export function fish(T) { const g = new T.Group(); g.name = 'fish'; const k = makeKit(T, g);
  // a classic cartoon carp seen side-on: body along x (nose +x), tail fin at -x, a big eye on the +z side (toward the camera)
  const body = S0(T, '#ff7a1c', { roughness: 0.42 }), belly = S0(T, '#fff0d0', { roughness: 0.5 }), fin = S0(T, '#ffa23a', { roughness: 0.5, side: T.DoubleSide }), finD = S0(T, '#e85a10', { roughness: 0.5, side: T.DoubleSide });
  const white = new T.MeshBasicMaterial({ color: '#ffffff' }), ink = new T.MeshBasicMaterial({ color: INK });
  const B = new T.Group(); g.add(B);
  const bm = k.mesh(new T.SphereGeometry(0.3, 28, 18), body, 0, 0, 0, { p: B, ink: 'none' }); bm.scale.set(1.45, 0.95, 0.62);
  const be = k.mesh(new T.SphereGeometry(0.27, 22, 14), belly, 0.05, -0.1, 0.03, { p: B, ink: 'none' }); be.scale.set(1.3, 0.62, 0.58);
  // scale arcs on the flank (+z side)
  for (let i = 0; i < 14; i++) { const cx = -0.28 + (i % 5) * 0.11 + (Math.floor(i / 5) % 2) * 0.055, cy = 0.1 - Math.floor(i / 5) * 0.1; if (cx > 0.2) continue; const m = k.mesh(new T.TorusGeometry(0.04, 0.007, 4, 10, Math.PI), finD, cx, cy, 0.17 + 0.02 * Math.cos(cx * 3), { p: B, ink: 'none', cast: false, rot: [0, 0.25, -Math.PI / 2] }); m.userData.noCheck = true; }
  // tail: two lobes in a V, on a hinge so it swishes
  const tail = new T.Group(); tail.position.set(-0.4, 0.0, 0); B.add(tail);
  const ts = new T.Shape(); ts.moveTo(0, 0); ts.quadraticCurveTo(-0.2, 0.08, -0.36, 0.3); ts.quadraticCurveTo(-0.26, 0.02, -0.33, -0.28); ts.quadraticCurveTo(-0.18, -0.08, 0, 0); k.ext(ts, 0.03, fin, 0, 0, 0, { p: tail, bevel: 0.012 });
  for (const yy of [0.1, 0, -0.1]) k.box(0.22, 0.008, 0.035, finD, -0.16, yy * 1.4, 0, { p: tail, r: 0, rot: [0, 0, yy * 3] });
  // dorsal fin and a pectoral fin (the "hand")
  const ds = new T.Shape(); ds.moveTo(0.18, 0); ds.quadraticCurveTo(0.05, 0.22, -0.16, 0.2); ds.lineTo(-0.24, 0); ds.closePath(); k.ext(ds, 0.025, fin, 0, 0.24, 0, { p: B, bevel: 0.01 });
  const pec = new T.Group(); pec.position.set(0.12, -0.08, 0.17); B.add(pec); const ps = new T.Shape(); ps.moveTo(0, 0); ps.quadraticCurveTo(-0.06, -0.08, -0.18, -0.06); ps.quadraticCurveTo(-0.1, 0.02, 0, 0); k.ext(ps, 0.02, fin, 0, 0, 0, { p: pec, bevel: 0.008 });
  // the face on the +z flank near the nose: a big eye (white, ink ring, pupil, glint), a thick angry brow, a pouty mouth
  const F = new T.Group(); F.position.set(0.26, 0.06, 0.16); F.rotation.y = 0.5; B.add(F);
  const ol = new T.Mesh(new T.CircleGeometry(0.105, 28), ink), w = new T.Mesh(new T.CircleGeometry(0.09, 28), white); w.position.z = 0.003; const pupil = new T.Mesh(new T.CircleGeometry(0.045, 18), ink); pupil.position.z = 0.006; const gl = new T.Mesh(new T.CircleGeometry(0.013, 8), white); gl.position.set(0.014, 0.016, 0.002); pupil.add(gl); F.add(ol, w, pupil);
  const lid = new T.Mesh(new T.CircleGeometry(0.092, 28, 0, Math.PI), body.clone()); lid.material.side = T.DoubleSide; lid.position.z = 0.008; F.add(lid);
  const brow = new T.Mesh(new T.BoxGeometry(0.17, 0.042, 0.01), ink); brow.position.set(0, 0.12, 0.01); F.add(brow);
  const mouthG = new T.Group(); mouthG.position.set(0.17, -0.1, 0.06); mouthG.rotation.y = 0.9; B.add(mouthG); const lips = new T.Mesh(new T.TorusGeometry(0.038, 0.017, 8, 18), S0(T, '#ff4a3a')); lips.scale.set(1, 0.8, 1); mouthG.add(lips); const hole = new T.Mesh(new T.CircleGeometry(0.03, 14), ink); hole.position.z = -0.004; mouthG.add(hole);
  [ol, w, pupil, gl, brow, hole].forEach(m => { m.userData.noCheck = true; m.userData.inkClass = 'hidden'; });
  // set(t, { rise 0..1, anger 0..1, look -1..1 (pupil toward -x / +x), talk 0..1, tilt (nose-up radians) })
  g.userData.set = (t, s = {}) => { const rise = s.rise ?? 1, an = s.anger ?? 1, lk = s.look ?? 0;
    B.position.y = lerp(-0.55, 0.05, rise) + Math.sin(t * 2.4) * 0.02; B.rotation.z = (s.tilt ?? 0.32) * rise + Math.sin(t * 1.7) * 0.04; B.rotation.x = Math.sin(t * 1.3) * 0.03;
    tail.rotation.y = Math.sin(t * 7) * 0.35; pec.rotation.z = Math.sin(t * 9) * 0.35 + 0.2;
    brow.rotation.z = -0.5 * an; brow.position.y = 0.12 - 0.035 * an; lid.scale.set(1, 0.25 + 0.45 * an, 1); lid.position.y = 0.0; lid.rotation.z = -0.25 * an;
    pupil.position.x = lk * 0.035; pupil.position.y = -0.01 * an;
    const tk = s.talk ? (0.5 + 0.5 * Math.sin(t * 17)) * s.talk : 0; mouthG.scale.set(1, 0.7 + 0.8 * tk, 1); };
  g.userData.set(0, {}); noCheck(g); return g; }
// a white canvas 1960s boys' sneaker for the CU: rubber sole and toe cap, laces, a heel stripe, blood spots that bloom
// through the canvas (userData.set(k)). Origin at the sole centre, toe toward +z, ~0.2 m long (attach to a sticky shoe).
export function sneaker(T) { const g = new T.Group(); g.name = 'sneaker'; const k = makeKit(T, g);
  const canvasM = S0(T, '#fbfaf4', { roughness: 0.85 }), soleM = S0(T, '#f2ece0', { roughness: 0.7 }), rubber = S0(T, '#2a3a8a', { roughness: 0.6 }), lace = S0(T, '#ffffff', { roughness: 0.6 });
  const so = k.box(0.09, 0.022, 0.2, soleM, 0, 0.011, 0, { r: 0.01 }); k.box(0.092, 0.006, 0.202, rubber, 0, 0.024, 0, { r: 0.003 });
  const up = k.mesh(new T.SphereGeometry(0.05, 18, 10, 0, TAU, 0, Math.PI / 2), canvasM, 0, 0.024, -0.02, { ink: 'none' }); up.scale.set(0.9, 0.95, 1.9);
  const toe = k.mesh(new T.SphereGeometry(0.046, 16, 8, 0, TAU, 0, Math.PI / 2), soleM, 0, 0.022, 0.06, { ink: 'none' }); toe.scale.set(0.95, 0.6, 0.9);
  k.cyl(0.042, 0.046, 0.05, canvasM, 0, 0.06, -0.06, { seg: 16 });
  for (let i = 0; i < 4; i++) k.box(0.05, 0.006, 0.008, lace, 0, 0.068 - i * 0.008, -0.03 + i * 0.022, { r: 0, rot: [0.35, 0, (i % 2 ? 0.2 : -0.2)] });
  k.box(0.008, 0.03, 0.04, rubber, 0.046, 0.045, -0.07, { r: 0 }); k.box(0.008, 0.03, 0.04, rubber, -0.046, 0.045, -0.07, { r: 0 });
  const m = new T.MeshBasicMaterial({ color: '#c8101c', toneMapped: false }); const r = K.rng(31), spots = [];
  for (let i = 0; i < 9; i++) { const sx = i % 2 ? 1 : -1, s = new T.Mesh(new T.CircleGeometry(0.008 + r() * 0.008, 10), m); s.position.set(sx * 0.047, 0.035 + r() * 0.025, -0.08 + r() * 0.1); s.rotation.y = sx * Math.PI / 2; s.userData.noCheck = true; hidden(s); g.add(s); spots.push([s, r()]); }
  for (let i = 0; i < 3; i++) { const s = new T.Mesh(new T.CircleGeometry(0.01 + r() * 0.006, 10), m); s.position.set((r() - 0.5) * 0.04, 0.062 + i * 0.002, -0.075 + i * 0.012); s.rotation.x = -Math.PI / 2 + 0.3; hidden(s); s.userData.noCheck = true; g.add(s); spots.push([s, r()]); }
  g.userData.set = (k2) => spots.forEach(([s, d]) => { const q = clamp((k2 - d * 0.6) / 0.4); s.visible = q > 0.01; s.scale.setScalar(0.3 + 0.9 * q); }); g.userData.set(0); noCheck(g); return g; }
export function clipboard(T) { const M = mats(T), g = new T.Group(); g.name = 'clipboard'; const k = makeKit(T, g);
  k.box(0.3, 0.42, 0.012, M.woodL, 0, 0, 0, { r: 0.006 }); const pt = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.fillStyle = '#17121c'; x.font = font(30); x.fillText('ENTRANTS', 20, 40); for (let i = 0; i < 9; i++) { x.fillRect(20, 70 + i * 30, 150 + (i * 37) % 60, 5); x.strokeStyle = '#17121c'; x.lineWidth = 3; x.strokeRect(206, 60 + i * 30, 16, 16); } });
  k.mesh(new T.PlaneGeometry(0.27, 0.37), new T.MeshStandardMaterial({ map: pt, roughness: 0.8 }), 0, -0.015, 0.008, { ink: 'none', cast: false }); k.box(0.12, 0.04, 0.025, M.steel, 0, 0.19, 0.01, { r: 0.008 }); noCheck(g); return g; }
export function newspaper(T, o = {}) { const g = new T.Group(); g.name = 'newspaper'; const W = o.w ?? 0.9, H = W * 0.7;
  const tex = canvasTex(T, 1536, 1075, (x, w, h) => { x.fillStyle = '#f4efe0'; x.fillRect(0, 0, w, h); const r = K.rng(5);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(160,140,100,${0.03 + r() * 0.04})`; x.beginPath(); x.arc(r() * w, r() * h, 30 + r() * 90, 0, TAU); x.fill(); }
    x.fillStyle = '#17121c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(104, 900, 'Georgia, "Times New Roman", serif'); x.fillText(o.masthead ?? 'THE DAILY COURIER', w / 2, 82);
    x.fillRect(40, 142, w - 80, 6); x.font = font(30, 700, 'Georgia, serif'); x.fillText(o.date ?? 'WEDNESDAY, APRIL 20, 1966          FINAL EDITION          TEN CENTS', w / 2, 172); x.fillRect(40, 196, w - 80, 3);
    const lines = o.headline || ['"NO SUCH THING', 'AS A MARATHON', 'FOR A WOMAN"']; let y = 290; for (const L of lines) { const f = fitText(x, L, 176, 900, w - 100, 'Poppins, Arial Black, sans-serif'); x.fillText(L, w / 2, y); y += f * 1.06; }
    x.font = font(40, 700, 'Georgia, serif'); x.fillText(o.sub ?? '- says the race director', w / 2, y - 18);
    // photo block: a runner in a crowd (halftone grey), columns of text
    const py = y + 20; x.fillStyle = '#8a8478'; x.fillRect(40, py, w * 0.42, h - py - 36); x.fillStyle = '#5a564e'; x.beginPath(); x.arc(40 + w * 0.21, py + 70, 40, 0, TAU); x.fill(); x.fillRect(40 + w * 0.21 - 30, py + 110, 60, 120);
    x.fillStyle = 'rgba(23,18,28,.7)'; for (let c = 0; c < 2; c++) for (let q = 0; q < Math.floor((h - py - 40) / 22); q++) x.fillRect(40 + w * 0.46 + c * w * 0.26, py + q * 22, w * 0.24 - (q % 5 === 4 ? 70 : 0), 9); });
  const m = new T.Mesh(new T.PlaneGeometry(W, H, 8, 1), new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide })); m.position.y = -H / 2;
  // a slight fold curve
  const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / (W / 2); P.setZ(i, -0.04 * u * u); } m.geometry.computeVertexNormals();
  g.add(m); m.userData.inkClass = 'silhouette'; noCheck(g); g.userData.size = [W, H]; return g; }
export function pressCamera(T) { const M = mats(T), g = new T.Group(); g.name = 'pressCamera'; const k = makeKit(T, g);
  k.box(0.18, 0.16, 0.14, M.black, 0, 0, 0, { r: 0.015 }); k.cyl(0.045, 0.05, 0.08, M.black, 0, 0, 0.1, { seg: 16, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.035, 0.035, 0.01, M.glass, 0, 0, 0.145, { seg: 16, rot: [Math.PI / 2, 0, 0] });
  k.box(0.06, 0.04, 0.06, M.steel, 0.02, 0.1, 0.0, { r: 0.008 }); k.cyl(0.012, 0.012, 0.16, M.steel, -0.12, 0.08, 0, { seg: 8 });
  const ref = k.cyl(0.1, 0.03, 0.06, M.steel, -0.12, 0.2, 0.02, { seg: 20, open: true, rot: [Math.PI / 2, 0, 0] }); ref.material = M.steel;
  const bulbM = new T.MeshBasicMaterial({ color: '#e8eef8', toneMapped: false }); const bulb = k.sph(0.03, bulbM, -0.12, 0.2, 0.02, { cast: false }); hidden(bulb);
  g.userData.flash = (kk) => { bulbM.color.setRGB(0.9 + 2.5 * kk, 0.93 + 2.4 * kk, 0.97 + 2.2 * kk); bulb.scale.setScalar(1 + kk); }; noCheck(g); return g; }
export function rubberStamp(T) { const M = mats(T), g = new T.Group(); g.name = 'rubberStamp'; const k = makeKit(T, g);   // origin at the rubber face, handle up +y
  k.box(0.13, 0.035, 0.085, M.woodD, 0, 0.022, 0, { r: 0.006 }); k.box(0.11, 0.012, 0.075, S0(T, '#b01414'), 0, 0.004, 0, { r: 0.002 }); k.cyl(0.016, 0.022, 0.08, M.brass, 0, 0.08, 0, { seg: 10 }); k.sph(0.05, M.wood, 0, 0.14, 0, { s: [1, 0.85, 1] }); noCheck(g); return g; }
export function placard(T, text = 'GO!', o = {}) { const M = mats(T), g = new T.Group(); g.name = 'placard'; const k = makeKit(T, g), W = o.w ?? 0.7, H = o.h ?? 0.46;
  const tex = canvasTex(T, 768, 512, (x, w, h) => { x.fillStyle = o.bg ?? '#fbfaf2'; x.fillRect(0, 0, w, h); x.strokeStyle = o.fg ?? '#d8261c'; x.lineWidth = 22; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = o.fg ?? '#d8261c'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const L = String(text).split('\n'); L.forEach((l, i) => { fitText(x, l, L.length > 1 ? 190 : 260, 900, w - 70); x.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * 200 + 8); }); });
  k.box(0.035, 0.8, 0.03, M.woodL, 0, -0.4, -0.02, { r: 0.008 }); k.box(W + 0.04, H + 0.04, 0.02, M.woodL, 0, H / 2, 0, { r: 0.008 });
  k.mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.7 }), 0, H / 2, 0.012, { ink: 'none', cast: false }); noCheck(g); return g; }   // origin at the top of the stick (the hand), board above
export function bushProp(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'forsythiaBush'; const k = makeKit(T, g), r = K.rng(o.seed ?? 5), s = o.s ?? 1;
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 1.0 * s; const m = k.mesh(new T.IcosahedronGeometry((0.4 + r() * 0.25) * s, 0), i % 3 ? M.forsythia : M.forsythiaD, Math.cos(a) * d, (0.4 + r() * 0.9) * s, Math.sin(a) * d * 0.7, { ink: 'none', cls: 'silhouette' }); m.rotation.set(r() * 3, r() * 3, r() * 3); }
  noCheck(g); return g; }
export function startBanner(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'startBanner'; const k = makeKit(T, g), W = o.w ?? 9;
  const bt = canvasTex(T, 2048, 300, (x, w, h) => { x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3f8a'; x.fillRect(0, 0, w, 30); x.fillRect(0, h - 30, w, 30); x.fillStyle = '#c8202c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(210, 900); x.fillText('START', w / 2, h / 2 + 8); });
  for (const sx of [-1, 1]) k.cyl(0.09, 0.11, 6.4, M.paint, 0, 3.2, sx * W / 2, { seg: 10 }); const bm = k.mesh(new T.PlaneGeometry(W, 1.3), new T.MeshStandardMaterial({ map: bt, roughness: 0.8, side: T.DoubleSide }), 0, 5.4, 0, { ink: 'none', rot: [0, Math.PI / 2, 0] }); noCheck(g); return g; }
export function phone(T) { const g = new T.Group(); g.name = 'phone'; const k = makeKit(T, g);
  k.box(0.075, 0.155, 0.01, S0(T, '#1e1c22', { roughness: 0.3 }), 0, 0, 0, { r: 0.006 }); const st = canvasTex(T, 128, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5ab0ff'); gr.addColorStop(1, '#ffd2a0'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#c87a3a'; x.fillRect(48, 80, 30, 120); x.beginPath(); x.arc(63, 66, 18, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64, 232, 12, 0, TAU); x.fill(); });
  const s = k.mesh(new T.PlaneGeometry(0.066, 0.142), new T.MeshBasicMaterial({ map: st, toneMapped: false }), 0, 0, -0.0055, { ink: 'none', cast: false, rot: [0, Math.PI, 0] }); hidden(s);
  k.cyl(0.008, 0.008, 0.004, S0(T, '#3a3a44'), 0.022, 0.06, 0.006, { seg: 10, rot: [Math.PI / 2, 0, 0] }); noCheck(g); return g; }
export function hoodie(T) { const g = new T.Group(); g.name = 'hoodie'; const k = makeKit(T, g); const blue = S0(T, '#2f62c8', { roughness: 0.9 }), blueD = S0(T, '#2450a8', { roughness: 0.9 });
  // a bundled sweatshirt: lumpy body, a dangling sleeve, the hood
  const b = k.mesh(new T.IcosahedronGeometry(0.2, 1), blue, 0, 0, 0, { ink: 'none' }); b.scale.set(1.2, 0.8, 0.7); const hd = k.mesh(new T.SphereGeometry(0.13, 12, 8, 0, TAU, 0, Math.PI * 0.6), blueD, 0.08, 0.12, -0.02, { ink: 'none' }); hd.rotation.z = -0.4;
  const sl = new T.Group(); g.add(sl); k.tube([[0.1, -0.05, 0], [0.18, -0.25, 0.02], [0.22, -0.45, 0]], 0.06, blue, { p: sl, segs: 8, radial: 8 }); k.cyl(0.065, 0.065, 0.06, S0(T, '#f6f4ee'), 0.22, -0.48, 0, { p: sl, seg: 10 });
  g.userData.set = (t) => { sl.rotation.z = Math.sin(t * 9) * 0.25; }; noCheck(g); return g; }
export function ponytail(T, color = '#a8743a') { const g = new T.Group(); g.name = 'ponytail'; const k = makeKit(T, g); const m = S0(T, color, { roughness: 0.6 }), band = S0(T, '#d8302a');
  const tail = new T.Group(); g.add(tail); k.cyl(0.05, 0.05, 0.05, band, 0, 0, 0, { p: tail, seg: 12, rot: [Math.PI / 2, 0, 0] });
  const prof = [[0.001, 0], [0.06, -0.04], [0.085, -0.14], [0.07, -0.3], [0.03, -0.42], [0.001, -0.46]]; k.lathe(prof, m, 0, -0.01, -0.03, { p: tail, seg: 14 });
  g.userData.set = (t, swing = 1) => { tail.rotation.x = -0.5 + Math.sin(t * 10.4) * 0.12 * swing; tail.rotation.z = Math.sin(t * 5.2) * 0.35 * swing; }; g.userData.set(0, 0); noCheck(g); return g; }
export function shoeSpots(T) { const g = new T.Group(); g.name = 'shoeSpots'; const m = new T.MeshBasicMaterial({ color: '#c8101c', toneMapped: false }); const r = K.rng(31); const spots = [];
  for (let i = 0; i < 5; i++) { const s = new T.Mesh(new T.CircleGeometry(0.006 + r() * 0.004, 10), m); s.position.set((r() - 0.5) * 0.05, 0.012 + r() * 0.01, -0.03 + r() * 0.06); s.rotation.x = -1.1; s.userData.noCheck = true; hidden(s); g.add(s); spots.push([s, i / 6]); }
  g.userData.set = (k2) => spots.forEach(([s, d]) => { const q = clamp((k2 - d * 0.6) / 0.4); s.visible = q > 0.01; s.scale.setScalar(0.3 + 0.9 * q); }); g.userData.set(0); return g; }
// paint a paper race number on a figure's vest (front centre of the torso canvas)
export function bib(c, n) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); if (!torso) return c;
  const x = torso.material.map.image.getContext('2d'), S = 512; x.save(); x.translate(S / 2, 250); x.rotate(-0.03); x.fillStyle = '#fbfaf4'; x.fillRect(-78, -58, 156, 116); x.strokeStyle = '#17121c'; x.lineWidth = 5; x.strokeRect(-78, -58, 156, 116);
  x.fillStyle = '#17121c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(String(n).length > 2 ? 66 : 84, 900); x.fillText(String(n), 0, 6); for (const sx of [-1, 1]) { x.beginPath(); x.arc(sx * 66, -46, 5, 0, TAU); x.fillStyle = '#b8bec8'; x.fill(); } x.restore(); torso.material.map.needsUpdate = true; return c; }
// a life-size bronze runner on a granite plinth with a plaque (the figure is a sticky character in bronze)
export function statue(T, makeSticky, spec = {}) { const M = mats(T), root = new T.Group(); root.name = 'statue'; const k = makeKit(T, root);
  const BR = '#9a6630', BRD = '#74481f';
  k.box(1.5, 0.8, 1.2, M.granite, 0, 0.4, 0, { r: 0.05 }); k.box(1.66, 0.14, 1.36, M.granL, 0, 0.82, 0, { r: 0.03 }); k.box(1.72, 0.16, 1.42, M.granL, 0, 0.08, 0, { r: 0.03 });
  const pl = canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#8a5a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0b060'; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#f2d08a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(120, 900); x.fillText('1966', w / 2, h / 2 + 6); });
  const plq = k.mesh(new T.PlaneGeometry(0.62, 0.31), new T.MeshStandardMaterial({ map: pl, roughness: 0.35, metalness: 0.5 }), 0, 0.45, 0.605, { ink: 'none', cast: false }); plq.userData.noCheck = true;
  const fig = makeSticky(T, { seed: 61, hat: 'none', hair: BRD, hairStyle: 'bun', skin: '#b07a3c', costume: { base: BR, trousers: BRD, seed: 61 }, legC: BR, limbC: '#8e5c2c', shoe: BRD, browC: '#6a3e18', ...spec });
  fig.root.position.set(0, 0.89, 0); root.add(fig.root);
  const pt = ponytail(T, BRD); fig.head.add(pt); pt.position.set(0, 0.12, -0.06);
  // bronze sheen: tint every toon material toward a warm metal
  fig.root.traverse(q => { if (q.isMesh && q.material && q.material.color && !q.material.map) { q.material = q.material.clone(); } });
  const set = (t, cam) => { fig.root.position.set(0, 0.89, 0); fig.root.rotation.set(0, 0, 0); fig.pose('run', 0, { dist: 0.55, dir: 0, step: 0.95, hl: [-0.34, 1.12, -0.18], hr: [0.3, 1.2, 0.3] }); pt.userData.set(0, 0); pt.children[0].rotation.x = -1.1; fig.face('happy', 4.0, 0, { since: -9, from: null }); if (cam) fig.face2cam(cam, 0.25); };
  noCheck(root); return { root, fig, set }; }
// the 2026 dressing for the start set (A's): steel crowd barriers with banners, planters, a bike rack, a coffee cart
export function modernDressing(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'modern2026'; const k = makeKit(T, root);
  const ban = canvasTex(T, 1024, 160, (x, w, h) => { x.fillStyle = '#1f4ac8'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.fillRect(0, h - 26, w, 26); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(84, 900); x.fillText(o.banner ?? 'MARATHON  2026', w / 2, h / 2 - 8); });
  const banM = new T.MeshStandardMaterial({ map: ban, roughness: 0.7 });
  const barrier = (x, z, ry) => { const g = k.group(x, 0, z, ry); for (const y of [0.15, 1.05]) k.box(2.2, 0.04, 0.04, M.steel, 0, y, 0, { p: g, r: 0.01 }); for (let i = 0; i <= 12; i++) k.box(0.02, 0.9, 0.02, M.steel, -1.1 + i * 2.2 / 12, 0.6, 0, { p: g, r: 0 }); for (const sx of [-1, 1]) k.box(0.05, 0.05, 0.6, M.steel, sx * 1.05, 0.03, 0, { p: g, r: 0.01 }); k.box(2.1, 0.5, 0.01, banM, 0, 0.62, 0.03, { p: g, r: 0 }); };
  for (const [x, z, ry] of (o.barriers || [[-4, 3, 0], [-1.6, 3, 0], [3.5, 3, 0], [5.9, 3, 0]])) barrier(x, z, ry);
  for (const [x, z] of (o.planters || [[7.5, 2.4], [-6.2, 2.4]])) { k.box(1.0, 0.6, 1.0, S0(T, '#3a3a44', { roughness: 0.5 }), x, 0.3, z, { r: 0.04 }); for (let q = 0; q < 6; q++) k.sph(0.18, [M.red, M.yellow, M.pink][q % 3], x + Math.cos(q) * 0.25, 0.75, z + Math.sin(q) * 0.25, {}); k.sph(0.32, M.leafB, x, 0.72, z, {}); }
  noCheck(root); return root; }

// ================================================================ people (makeSticky specs) =========================
export const youSpec = (look = 'hoodie', o = {}) => ({ seed: 35, hat: 'none', hair: '#a8743a', hairStyle: 'bun', costume: look === 'tank' ? { base: '#1e1c24', trousers: '#c8a878', seed: 35 } : { base: '#2f62c8', trousers: '#c8a878', seed: 35 }, legC: '#86707a', shoe: '#fbfaf4', sleeve: look === 'tank' ? null : '#2f62c8', ...o });
const SINGLET = ['#f6f4ee', '#c8ccd4', '#2a5ac8', '#f6f4ee', '#d8302a', '#f6f4ee'];
export const runnerSpec = (i = 0, o = {}) => ({ seed: 70 + i, hat: 'none', hair: ['#2a1a12', '#5a3418', '#c08a3a', '#1a1414', '#8a5a2a'][i % 5], hairStyle: ['side', 'bowl', 'side', 'bowl'][i % 4], tache: i % 3 === 1, tacheC: '#2a1a12', costume: { base: SINGLET[i % SINGLET.length], trousers: ['#1f2f6a', '#2a2a30', '#f6f4ee', '#1f2f6a'][i % 4], seed: 70 + i }, legC: '#86707a', shoe: '#f2f0ea', ...o });
export const directorSpec = (o = {}) => ({ seed: 90, hat: 'none', hair: '#4a4a52', hairStyle: 'side', glasses: true, costume: { base: '#f6f4ee', coat: '#3a3e4a', cravat: '#8a2a2a', buttons: '#2a2a30', trousers: '#3a3e4a', seed: 90 }, legC: '#3a3e4a', shoe: '#1a1414', ...o });
export const officialSpec = (o = {}) => ({ seed: 91, hat: 'flatcap', hatC: '#1f2f6a', hair: '#3a2a22', tache: true, costume: { base: '#f6f4ee', coat: '#1f2f6a', buttons: '#e8c060', cravat: '#c8202c', trousers: '#8a8a90', seed: 91 }, legC: '#8a8a90', shoe: '#1a1414', ...o });
export const girlSpec = (i = 0, o = {}) => ({ seed: 110 + i, hat: 'none', hair: ['#5a3418', '#e8b84a', '#1a1414', '#8a4a22'][i % 4], hairStyle: ['bob', 'bun', 'bob', 'bob'][i % 4], hip: 0.74, top: 1.32, costume: { base: ['#ff5a8a', '#ffd23a', '#2fae6a', '#8a5ad8'][i % 4], collar: '#ffffff', trousers: ['#2a3a6a', '#f6f4ee', '#2a2a30', '#ffffff'][i % 4], seed: 110 + i }, legC: '#86707a', shoe: '#2a1a14', ...o });
export const fanSpec = (i = 0, o = {}) => ({ seed: 130 + i, hat: ['homburg', 'flatcap', 'none', 'bowler'][i % 4], hatC: ['#5a4a3a', '#8a95a6', '#000', '#2a2628'][i % 4], hair: '#3a2416', hairStyle: 'side', tache: i % 2 === 0, costume: { base: ['#f2e8c8', '#cfe4f4', '#f6f4ee', '#e8d8b8'][i % 4], coat: i % 2 ? null : '#6a5a4a', cravat: '#2a5ac8', trousers: '#4a4a52', seed: 130 + i }, legC: '#4a4a52', shoe: '#1a1414', ...o });
export const reporterSpec = (i = 0, o = {}) => ({ seed: 150 + i, hat: i % 3 === 2 ? 'flatcap' : 'homburg', hatC: ['#5a4a3a', '#3a3a44', '#6a6a70'][i % 3], hair: '#2a1a12', hairStyle: 'side', tache: i % 2 === 1, costume: { base: '#f6f4ee', coat: ['#c8b890', '#8a7a6a', '#5a6a8a'][i % 3], cravat: ['#c8202c', '#2a5ac8', '#2a8a4a'][i % 3], buttons: '#3a2a22', trousers: '#5a5048', seed: 150 + i }, legC: '#5a5048', shoe: '#1a1414', ...o });
export const newsboySpec = (o = {}) => ({ seed: 170, hat: 'flatcap', hatC: '#6a5a4a', hair: '#c08a3a', hairStyle: 'side', R: 0.27, top: 1.3, hip: 0.72, costume: { base: '#f2e8c8', braces: '#5a3a24', trousers: '#4a4a52', seed: 170 }, legC: '#4a4a52', shoe: '#1a1414', ...o });
export const scientistSpec = (o = {}) => ({ seed: 180, hat: 'none', hair: '#d8d4cc', hairStyle: 'bowl', glasses: true, tache: true, tacheC: '#cfcac0', costume: { base: '#f8f8f4', coat: '#ffffff', cravat: '#2a5ac8', buttons: '#cfd8e0', trousers: '#4a4a52', seed: 180 }, legC: '#4a4a52', shoe: '#1a1414', ...o });
export const modernRunnerSpec = (i = 0, o = {}) => ({ seed: 190 + i, hat: i % 2 ? 'beanie' : 'none', hatC: ['#ff3a8a', '#1fd0c8', '#ffd23a', '#ff6a1c'][i % 4], hair: ['#2a1a12', '#e8b84a', '#5a3418', '#1a1414'][i % 4], hairStyle: ['bun', 'side', 'bob', 'bowl'][i % 4], costume: { base: ['#ff6a1c', '#1fd0c8', '#c8ff3a', '#ff3a8a'][i % 4], trousers: '#1e1c24', seed: 190 + i }, legC: '#86707a', shoe: ['#ff3a3a', '#f6f4ee', '#2a62ff', '#ffd23a'][i % 4], ...o });
export const photographerSpec = (o = {}) => ({ seed: 200, hat: 'beanie', hatC: '#2a8a4a', hair: '#3a2416', hairStyle: 'bob', costume: { base: '#ffd23a', coat: '#2a62c8', trousers: '#2a3a5a', seed: 200 }, legC: '#2a3a5a', shoe: '#f6f4ee', ...o });
