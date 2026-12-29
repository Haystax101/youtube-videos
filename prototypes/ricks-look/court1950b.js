// Second-half sets, props and cast for ep 047 "The most boring basketball game ever" (beats 6-14, agent B):
// a reusable basketball ARENA (1950 period: honey maple court with the narrow 1950 keyhole lanes, fan-shaped backboards on
// pipe stanchions, steep wooden stands of card crowd with MOODS (cheer, boo, newspaper, asleep, empty seats spreading), a
// hanging split-flap scoreboard with a game clock; or bright MODERN: glossy floor, painted keys and 3-point arcs, glass
// backboards with glowing 24 SHOT CLOCKS, blue seats, LED ribbons), a big red SHOT CLOCK prop (7-segment, buzzer flash), the
// MATHS BOARD (chalk lines written on progressively, the answer circled), a TV QUIZ-SHOW set (bulb arch, a big countdown
// dial, two buzzer podiums, the host's lectern), a period NEWSPAPER (BORING!), paper cups / programmes to throw, BOO / CHEER
// placards, a basketball, and stand-in cast specs (used until court1950.js, agent A, is READY).
// Same kit as rink1959b.js: painted canvas textures with normal maps (kit.js paint), bevelled shapes with baked ink normals
// (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure function of
// its arguments (frames render out of order).
//
//   import * as CB from '../../prototypes/ricks-look/court1950b.js';
// ---- SETS (Groups for X.addSet) ----
//   CB.court(T, { modern, shotClocks })  INDOOR. Court centred on the origin, long axis x (28.65 x 15.24 m, floor y = 0).
//     Baskets at x = +-CB.RIM_X (rim y 3.05), backboards facing the centre. Side stands from |z| = 10.2 (front-row benches,
//     seat top 0.45, at marks.front(side, i)), end stands from |x| = 17.4. A split-flap scoreboard hangs over centre court
//     (marks.board, faces +z and -z): userData.score({ h, a, hPrev, aPrev, k, clock, period, names }).
//     userData.shot(sec, flash) drives the shot clocks (shotClocks or modern). update(t, s, q): q.crowd (or s.crowd):
//     { cheer, boo, paper, sleep, gone (0..1 empty seats, spreading from -x), stand, side } fractions of the card crowd.
//   CB.quizSet(T)  INDOOR TV studio: marks.host (lectern, faces +z), marks.podA / podB (contestants, face +z), marks.dial
//     (the countdown dial on the back wall). userData.set({ n, k, buzz, lit: 'A'|'B'|'' }) ; the bulbs chase on their own.
// ---- PROPS ----
//   CB.shotClock(T, o)  a black box with red digits (1.0 x 0.62 m face at s = 1, faces +z, origin at the bottom centre).
//     userData.set({ sec, flash 0..1 }) ; o.legs = a stand; o.big = a glowing hero version.
//   CB.mathsBoard(T)  a chalkboard on an easel (3.0 x 1.9 m, faces +z, origin on the floor at its centre).
//     userData.set({ a, b, c, ring }) reveal fractions 0..1 of the three lines and the red ring round the answer;
//     userData.chalk(line, k) -> local position of the chalk tip (for the writer's hand).
//   CB.basketball(T)  r 0.12 ; CB.newspaper(T, o) (o.headline [..], o.small) ; CB.cup(T, i) ; CB.programme(T, i)
//   CB.placard(T, text, bg, fg)  a card on a stick, origin at the grip (stick bottom + 0.25), the card above.
//   CB.label, CB.qPop(T, '?'), CB.inkShield.
// ---- PEOPLE (makeSticky specs) ----
//   mikanSpec(), lakerSpec(i), pistonSpec(i), refSpec(), biasoneSpec(), hostSpec(), contestantSpec(i), modernSpec(i, team)
//   CB.vest(T, c, { text, num, color, stroke }) paints a basketball vest's lettering and number on a figure's torso.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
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
const SERIF = (s, w = 800) => `${w} ${s}px Georgia, 'Times New Roman', serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
export function qPop(T, text = '?', o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffd23a', h: o.h ?? 0.5, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return s; }

// court geometry (NBA): 28.65 x 15.24, rim centre 1.575 m in from the baseline, backboard 1.22 m in
export const HX = 14.325, HZ = 7.62, RIM_X = HX - 1.575, BOARD_X = HX - 1.22, RIM_Y = 3.05, RIM_R = 0.23, STAND_Z = 10.2, STAND_X = 17.4, ROW_D = 0.8, ROW_RISE = 0.42, SEAT_H = 0.45;

// ---------------------------------------------------------------- textures -----------------------------------------
function floorTex(T, modern) { return cache(T, 'cfloor' + (modern ? 'm' : ''), () => { const W = 2048, H = 1090, m = W / 28.65, px = (x) => (x + HX) * m, pz = (z) => (z + HZ) * m;
  return K.paint(T, W, H, (x, hx, w, h) => { const r = K.rng(modern ? 61 : 50), base = modern ? '#e8b878' : '#d89a58'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    // planks along x (6 cm wide, staggered joints)
    const pw = 0.075 * m; for (let j = 0; j * pw < h; j++) { let u = -r() * 200; while (u < w) { const L = 90 + r() * 260; x.fillStyle = sh(base, 0.9 + r() * 0.18); x.fillRect(u, j * pw, L, pw); hx.fillStyle = '#a0a0a0'; hx.fillRect(u + 1, j * pw + 1, L - 2, pw - 2);
      x.fillStyle = 'rgba(80,40,10,.25)'; x.fillRect(u, j * pw, 2, pw); u += L; } x.fillStyle = 'rgba(80,40,10,.18)'; x.fillRect(0, j * pw, w, 1.5); }
    K.blotch(x, w, h, r, 160, [sh(base, 0.85), sh(base, 1.1)], 0.05, 0.12, 20, 90);
    const LINE = modern ? '#ffffff' : '#2a1a14', LW = 0.06 * m;
    x.strokeStyle = LINE; x.lineWidth = LW;
    x.strokeRect(LW / 2 + 2, LW / 2 + 2, w - LW - 4, h - LW - 4); x.beginPath(); x.moveTo(px(0), 0); x.lineTo(px(0), h); x.stroke();
    const circ = (cx, cz, rr, fill) => { x.beginPath(); x.arc(px(cx), pz(cz), rr * m, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } x.stroke(); };
    // centre circle with an invented crest
    circ(0, 0, 1.83, modern ? 'rgba(32,80,200,.85)' : 'rgba(200,60,40,.75)'); circ(0, 0, 0.6);
    x.save(); x.translate(px(0), pz(0)); x.rotate(-Math.PI / 2); stencil(x, modern ? 'NBL' : 'M', 0, 4, modern ? 0.7 * m : 1.1 * m, modern ? '#ffffff' : '#ffd23a', { stroke: INKC, sw: 10 }); x.restore();
    for (const s of [-1, 1]) { const bx = s * HX, fx = s * (HX - 5.8);
      if (!modern) { // the narrow 1950 lane (6 ft) with its free-throw circle: the keyhole, painted red
        const kw = 1.83 / 2; x.fillStyle = 'rgba(200,60,40,.8)'; x.fillRect(Math.min(px(bx), px(fx)), pz(-kw), Math.abs(px(bx) - px(fx)), kw * 2 * m); x.strokeRect(Math.min(px(bx), px(fx)), pz(-kw), Math.abs(px(bx) - px(fx)), kw * 2 * m);
        circ(fx, 0, 1.83, 'rgba(200,60,40,.8)'); }
      else { const kw = 4.88 / 2; x.fillStyle = 'rgba(32,80,200,.9)'; x.fillRect(Math.min(px(bx), px(fx)), pz(-kw), Math.abs(px(bx) - px(fx)), kw * 2 * m); x.strokeRect(Math.min(px(bx), px(fx)), pz(-kw), Math.abs(px(bx) - px(fx)), kw * 2 * m);
        x.beginPath(); x.arc(px(fx), pz(0), 1.83 * m, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? 1.5 * Math.PI : Math.PI / 2); x.stroke();
        // 3-point line: straight 0.9 m from the sidelines, an arc of 7.24 m round the rim
        const rx = s * RIM_X, R3 = 7.24, zc = 6.7, ang = Math.asin(zc / R3), xe = rx - s * Math.cos(ang) * R3;
        x.beginPath(); x.moveTo(px(bx), pz(-zc)); x.lineTo(px(xe), pz(-zc)); x.stroke(); x.beginPath(); x.moveTo(px(bx), pz(zc)); x.lineTo(px(xe), pz(zc)); x.stroke();
        x.beginPath(); if (s > 0) x.arc(px(rx), pz(0), R3 * m, Math.PI - ang, Math.PI + ang); else x.arc(px(rx), pz(0), R3 * m, -ang, ang); x.stroke(); } }
    // varnish shine
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,240,210,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, { strength: 0.5 }); }); }
function woodTex(T, base, seed) { return cache(T, 'cwood' + base, () => K.paint(T, 512, 128, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let k = 0; k < 24; k++) { x.strokeStyle = `rgba(70,40,15,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); }
  x.fillStyle = 'rgba(40,20,10,.5)'; x.fillRect(0, 0, w, 3); x.fillRect(0, h - 3, w, 3); }, { strength: 1.2 })); }
function bannerTex(T, i, modern) { const B = modern ? [['CHAMPIONS', '#1f4ab0', '#ffffff'], ['PLAYOFFS', '#d8282a', '#ffffff'], ['GO BIG!', '#ffd23a', '#17121c'], ['DEFENSE!', '#17121c', '#ffd23a']]
    : [['CHAMPIONS 1949', '#2a4ab8', '#ffd23a'], ['CHAMPIONS 1950', '#2a4ab8', '#ffd23a'], ['HOT DOGS 15c', '#ffd23a', '#d8282a'], ['ACE COLA', '#d8282a', '#ffffff'], ['NU-LITE RADIO', '#ffffff', '#2a4ab8']];
  const [txt, bg, fg] = B[i % B.length]; return cache(T, 'cban' + i + (modern ? 'm' : ''), () => canvasTex(T, 512, 768, (x, w, h) => { x.fillStyle = bg; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h * 0.86); x.lineTo(w / 2, h); x.lineTo(0, h * 0.86); x.closePath(); x.fill();
    x.strokeStyle = fg; x.lineWidth = 14; x.stroke(); const ws = txt.split(' '); ws.forEach((wd, j) => stencil(x, wd, w / 2, h * 0.32 + j * 150 - (ws.length - 1) * 60, 120, fg, { max: w * 0.84 })); })); }
function adTex(T, i, modern) { const ADS = modern ? [['VOLT ENERGY', '#16c0e8', '#ffffff'], ['ZOOMBANK', '#ff5a1a', '#ffffff'], ['FROSTY POP', '#ffffff', '#2048b8'], ['PIXEL TV', '#17121c', '#ffd23a'], ['GO GRILL', '#d8262c', '#ffffff']]
    : [['ACE COLA', '#d8282a', '#ffffff'], ['PEANUTS!', '#ffffff', '#2a7a3a'], ["BUCK'S SHAVE", '#1f4ab0', '#ffffff'], ['GOLD TOP MILK', '#2a7a3a', '#ffd23a'], ['ZIPPO GUM', '#ff7a1a', '#17121c']];
  const [txt, bg, fg] = ADS[i % ADS.length]; return cache(T, 'cad' + i + (modern ? 'm' : ''), () => canvasTex(T, 1024, 160, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); stencil(x, txt, w / 2, h * 0.54, 100, fg, { max: w * 0.86 }); })); }

function mats(T) { return cache(T, 'cmats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    floor: X(floorTex(T), { roughness: 0.32 }), floorM: X(floorTex(T, true), { roughness: 0.2 }),
    apron: S({ color: '#b87a40', roughness: 0.45 }), apronM: S({ color: '#1f3a8a', roughness: 0.4 }),
    wood: X(woodTex(T, '#b9844a', 7), { roughness: 0.65 }), woodD: X(woodTex(T, '#8a5a30', 9), { roughness: 0.7 }), plank: X(woodTex(T, '#d8a868', 11), { roughness: 0.75 }),
    seatB: S({ color: '#2a62e0', roughness: 0.45 }), seatR: S({ color: '#c8402e', roughness: 0.55 }), seatG: S({ color: '#3a8a4a', roughness: 0.55 }),
    white: S({ color: '#f8f8f4', roughness: 0.45 }), red: S({ color: '#d8262c', roughness: 0.4 }), orange: S({ color: '#ff7a1a', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.42 }),
    blue: S({ color: '#2048b8', roughness: 0.45 }), navy: S({ color: '#1f2f5a', roughness: 0.5 }), black: S({ color: '#1e1e24', roughness: 0.4 }), dark: S({ color: '#2a2a34', roughness: 0.6 }),
    steel: S({ color: '#9aa4b2', roughness: 0.35, metalness: 0.6 }), grey: S({ color: '#8a929e', roughness: 0.6 }), concrete: S({ color: '#c8c0b4', roughness: 0.85 }), plaster: S({ color: '#e8d8b8', roughness: 0.85 }),
    rim: S({ color: '#ff5a1a', roughness: 0.35, metalness: 0.3 }), glass: S({ color: '#e8f4ff', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }),
    pad: S({ color: '#1f3a8a', roughness: 0.55 }), purple: S({ color: '#6a2ad8', roughness: 0.4 }), pink: S({ color: '#ff4aa8', roughness: 0.4 }), teal: S({ color: '#16c0c8', roughness: 0.4 }),
    gold: S({ color: '#ffcf3a', roughness: 0.3, metalness: 0.55 }), chalkboard: S({ color: '#24463a', roughness: 0.9 }),
    lampW: basic(T, '#fff6dc'), lampY: basic(T, '#ffe8a0'), led: basic(T, '#e8f4ff'), screenK: basic(T, '#0c1424'),
  };
  for (const k of ['lampW', 'lampY', 'led', 'screenK']) M[k].userData.noTone = true; return M; }); }
export const MATS = mats;

// ---------------------------------------------------------------- lighting -----------------------------------------
const LIGHT_COURT = { tone: { lit: [1.62, 1.5, 1.32], shade: [0.64, 0.6, 0.72], lift: [0.035, 0.03, 0.04], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.45 }, head: [1, 0.97, 0.92],
  env: { hemi: ['#fff2dc', '#b89a80', 1.4], sun: ['#fff0d0', 2.6], fill: 0.55, lamps: 1, envI: 0.35, fog: ['#d8c0a0', 40, 140], exp: 0.7 } };
const LIGHT_COURT_M = { tone: { lit: [1.62, 1.62, 1.64], shade: [0.6, 0.64, 0.8], lift: [0.03, 0.03, 0.045], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.5 }, head: [1, 1, 1],
  env: { hemi: ['#f4f8ff', '#9ab0d8', 1.45], sun: ['#ffffff', 2.6], fill: 0.6, lamps: 1, envI: 0.45, fog: ['#a8b4d0', 50, 170], exp: 0.7 } };
const LIGHT_QUIZ = { tone: { lit: [1.64, 1.5, 1.5], shade: [0.62, 0.56, 0.82], lift: [0.04, 0.03, 0.06], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.5 }, head: [1, 0.98, 0.96],
  env: { hemi: ['#fff0f8', '#8a7ad8', 1.45], sun: ['#fff4e8', 2.6], fill: 0.6, lamps: 1, envI: 0.45, fog: ['#3a2a6a', 30, 90], exp: 0.72 } };
export const LIGHTS = { court: LIGHT_COURT, courtModern: LIGHT_COURT_M, quiz: LIGHT_QUIZ };

// ================================================================= CROWD CARDS (with moods) ==========================
const CROWD50 = [
  { body: '#3a3a48', hat: 'fedora', hatC: '#5a5a66', tie: '#c8202c' }, { body: '#6a4a3a', hat: 'flatcap', hatC: '#8a7a5a', tie: '#1f3f8a' }, { body: '#f2f0ea', hat: 'none', hair: '#3a2416', tie: '#2a7a3a', shirt: true },
  { body: '#5a7ad8', hat: 'pill', hatC: '#d8282a', dress: true }, { body: '#2a3a5a', hat: 'fedora', hatC: '#8a6a4a', tie: '#ffd23a' }, { body: '#8a5a3a', hat: 'none', hair: '#c88a3a', tie: '#c8202c' },
  { body: '#d8402e', hat: 'pill', hatC: '#2a3a6a', dress: true }, { body: '#4a5a3a', hat: 'fedora', hatC: '#3a3a44', tie: '#f6f2ea' }];
const CROWDM = [
  { body: '#1f4ab0', hat: 'cap', hatC: '#1f2f5a' }, { body: '#d8282a', hat: 'none', hair: '#3a2416' }, { body: '#f6f6f2', hat: 'cap', hatC: '#d8282a' }, { body: '#ffd23a', hat: 'none', hair: '#8a4a22', dress: true },
  { body: '#2a8a4a', hat: 'cap', hatC: '#1f2f5a' }, { body: '#f6f6f2', hat: 'none', hair: '#1a1214' }, { body: '#ff7a9a', hat: 'cap', hatC: '#ffffff', dress: true }, { body: '#3a3a48', hat: 'cap', hatC: '#d8282a' }];
const NROW = 5;   // 0 sit, 1 cheer, 2 boo (thumbs down, shouting), 3 newspaper, 4 asleep
function crowdAtlas(T, modern) { return cache(T, 'crowd50' + (modern ? 'm' : ''), () => canvasTex(T, 1024, 256 * NROW, (x) => { const VAR = modern ? CROWDM : CROWD50;
  for (let v = 0; v < 8; v++) for (let row = 0; row < NROW; row++) { const Sv = VAR[v]; x.save(); x.translate(v * 128, row * 256);
    const limb = (pts) => { x.strokeStyle = INKC; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = '#a28a96'; x.lineWidth = 6; x.stroke(); };
    const up = row === 1, boo = row === 2, paper = row === 3, sleep = row === 4;
    if (sleep) { x.translate(64, 200); x.rotate(0.12); x.translate(-64, -200); }
    limb([[54, 244], [56, 180]]); limb([[74, 244], [72, 180]]);
    if (Sv.dress) { x.beginPath(); x.moveTo(36, 150); x.lineTo(92, 150); x.lineTo(102, 214); x.lineTo(26, 214); x.closePath(); x.fillStyle = Sv.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INKC; x.stroke(); }
    x.beginPath(); x.ellipse(64, 150, 30, 52, 0, Math.PI, 0); x.lineTo(30, 186); x.lineTo(98, 186); x.closePath(); x.fillStyle = Sv.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INKC; x.stroke();
    if (!Sv.dress && !modern) { x.fillStyle = Sv.shirt ? '#f6f2ea' : '#ffffff'; x.beginPath(); x.moveTo(50, 100); x.lineTo(64, 132); x.lineTo(78, 100); x.closePath(); x.fill(); x.fillStyle = Sv.tie; x.fillRect(60, 104, 8, 26); }
    if (modern && !Sv.dress) { x.fillStyle = 'rgba(255,255,255,.9)'; x.font = FONT(28); x.textAlign = 'center'; x.fillText(String(10 + v * 3), 64, 160); }
    x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(74, 110, 20, 74);
    const fist = (a, b, down) => { x.fillStyle = '#efe6ee'; x.beginPath(); x.ellipse(a, b, 9, 8, 0, 0, TAU); x.fill(); x.lineWidth = 4; x.strokeStyle = INKC; x.stroke(); if (down) { x.fillStyle = '#efe6ee'; x.beginPath(); x.roundRect(a - 3.5, b + 4, 7, 15, 3); x.fill(); x.stroke(); } };
    if (up) { limb([[40, 118], [26, 80], [22, 46]]); limb([[88, 118], [104, 80], [108, 46]]); }
    else if (boo) { limb([[40, 118], [22, 120], [20, 98]]); limb([[88, 118], [106, 120], [108, 98]]); fist(20, 92, true); fist(108, 92, true); }
    else if (!paper) { limb([[42, 120], [44, 160], [60, 168]]); limb([[86, 120], [84, 160], [68, 168]]); }
    // head
    x.beginPath(); x.ellipse(64, 84, 36, 33, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INKC; x.stroke();
    if (Sv.hair && Sv.hat === 'none') { x.fillStyle = Sv.hair; x.beginPath(); x.ellipse(64, 66, 34, 16, 0, Math.PI, 0); x.fill(); x.stroke(); }
    x.fillStyle = INKC; x.strokeStyle = INKC;
    if (sleep) { x.lineWidth = 4; for (const s2 of [-1, 1]) { x.beginPath(); x.arc(64 + s2 * 12, 84, 6, 0.1, Math.PI - 0.1); x.stroke(); } x.beginPath(); x.ellipse(64, 103, 5, 4, 0, 0, TAU); x.fill();
      stencil(x, 'z', 104, 40, 26, '#ffffff', { stroke: INKC, sw: 6 }); stencil(x, 'Z', 116, 18, 30, '#ffffff', { stroke: INKC, sw: 6 }); }
    else { const ey = paper ? 80 : 86; for (const s2 of [-1, 1]) { x.beginPath(); x.ellipse(64 + s2 * 12, ey, 4.5, paper ? 4 : 6, 0, 0, TAU); x.fill(); }
      if (boo) { x.lineWidth = 5; for (const s2 of [-1, 1]) { x.beginPath(); x.moveTo(64 + s2 * 22, 70); x.lineTo(64 + s2 * 5, 77); x.stroke(); } x.beginPath(); x.ellipse(64, 104, 11, 10, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.lineWidth = 4; x.stroke(); }
      else if (up) { x.lineWidth = 4; x.beginPath(); x.ellipse(64, 103, 8, 7, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); }
      else if (!paper) { x.lineWidth = 4; x.beginPath(); x.moveTo(54, 100); x.quadraticCurveTo(64, 108, 74, 100); x.stroke(); } }
    if (v % 4 === 1 && !Sv.dress && !paper) { x.fillStyle = '#3a2a22'; x.beginPath(); x.ellipse(64, 97, 13, 4, 0, 0, TAU); x.fill(); }
    // hats (held up in the cheering row for the men)
    x.lineWidth = 5; x.strokeStyle = INKC; const lift = up && !Sv.dress && Sv.hat !== 'cap' && Sv.hat !== 'none', hy = lift ? -34 : 0, hx = lift ? 40 : 0;
    x.save(); x.translate(hx, hy);
    if (Sv.hat === 'fedora') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 60, 42, 9, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(40, 60); x.lineTo(44, 36); x.quadraticCurveTo(64, 28, 84, 36); x.lineTo(88, 60); x.closePath(); x.fill(); x.stroke(); x.fillStyle = INKC; x.fillRect(42, 50, 44, 7); }
    if (Sv.hat === 'flatcap') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(60, 58, 38, 18, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(78, 62, 26, 7, 0, 0, TAU); x.fill(); x.stroke(); }
    if (Sv.hat === 'pill') { x.fillStyle = Sv.hatC; x.beginPath(); x.roundRect(40, 42, 48, 18, 6); x.fill(); x.stroke(); x.fillStyle = '#ffffff'; x.fillRect(44, 52, 40, 4); }
    if (Sv.hat === 'cap') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 62, 36, 26, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(84, 64, 26, 6, 0, 0, TAU); x.fill(); x.stroke(); }
    x.restore();
    if (paper) { // a newspaper held open in front of the chest, the eyes peering over it
      x.fillStyle = '#efe8d6'; x.beginPath(); x.moveTo(14, 96); x.lineTo(114, 96); x.lineTo(118, 178); x.lineTo(10, 178); x.closePath(); x.fill(); x.lineWidth = 5; x.strokeStyle = INKC; x.stroke();
      x.beginPath(); x.moveTo(64, 96); x.lineTo(64, 178); x.lineWidth = 3; x.stroke(); x.fillStyle = '#2a2420'; x.fillRect(20, 104, 38, 10); x.fillRect(70, 104, 38, 10);
      x.fillStyle = 'rgba(40,36,32,.5)'; for (let y = 122; y < 172; y += 9) { x.fillRect(20, y, 38, 4); x.fillRect(70, y, 38, 4); }
      fist(14, 136, false); fist(114, 136, false); }
    x.restore(); } })); }
export function crowd50(T, list, o = {}) { const geo = new T.PlaneGeometry(0.9, 1.8); geo.translate(0, 0.9, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas(T, o.modern), alphaTest: 0.5, side: T.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, ${NROW - 1}.0 - aCell.y)) * vec2(0.125, ${(1 / NROW).toFixed(6)});`); };
  m.customProgramCacheKey = () => 'crowd50' + (o.modern ? 'm' : '');
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), Sc = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3();
  let last = '';
  mesh.userData.update = (t, camW, q = {}) => { mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert(); if (camW) lc.copy(camW).applyMatrix4(inv); else lc.set(0, 3, -40);
    const cheer = q.cheer ?? 0.15, boo = q.boo ?? 0, paper = q.paper ?? 0, sleep = q.sleep ?? 0, gone = q.gone ?? 0, stand = q.stand ?? 0;
    list.forEach((p, i) => { let row = 0; const c = p.c;
      const sp = q.split ? (p.x < 0 ? 2 : 1) : 0;
      if (sp) row = c < 0.85 ? sp : 0; else if (c < paper) row = 3; else if (c < paper + sleep) row = 4; else if (c < paper + sleep + boo) row = 2; else if (c < paper + sleep + boo + cheer) row = 1;
      const hide = gone > 0 && (0.55 * p.c2 + 0.45 * p.gx) < gone * 1.02;
      const active = row === 1 || row === 2, j = row === 1 ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.12 : row === 2 ? Math.abs(Math.sin(t * 9 * p.f + p.ph)) * 0.07 : Math.sin(t * 1.4 * p.f + p.ph) * 0.012;
      const st = clamp(stand * 1.3 - p.c * 0.3), sink = -0.5 * (1 - st);
      const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), dc = Math.hypot(lc.x - p.x, lc.z - p.z); E.set(0, yaw, Math.sin(t * (row === 2 ? 5.5 : 2.2) * p.f + p.ph) * (0.03 + (active ? 0.06 : 0))); Q.setFromEuler(E);
      P.set(p.x, p.y + j + sink, p.z); const s = dc < 3.0 || hide ? 1e-4 : p.s; Sc.set(s * (p.flip ? -1 : 1), s, s); M4.compose(P, Q, Sc); mesh.setMatrixAt(i, M4); cell.setXY(i, p.v, row); });
    mesh.instanceMatrix.needsUpdate = true; cell.needsUpdate = true; };
  mesh.userData.update(0, null, {}); return mesh; }

// ================================================================= SCOREBOARD (split-flap) ===========================
function flap(x, cx, cy, cw, chh, oldS, newS, k, o = {}) { const fs = chh * 0.86, col = o.color || '#ffd23a', bg = o.bg || '#1c1c26';
  const half = (s, top) => { x.save(); x.beginPath(); x.rect(cx - cw / 2, top ? cy - chh / 2 : cy, cw, chh / 2); x.clip(); x.fillStyle = bg; x.fillRect(cx - cw / 2, cy - chh / 2, cw, chh); stencil(x, s, cx, cy + fs * 0.04, fs, col); x.restore(); };
  half(newS, true); half(k < 0.5 ? oldS : newS, false);
  if (k > 0 && k < 1) { if (k < 0.5) { const sq = Math.cos(k * Math.PI); x.save(); x.beginPath(); x.rect(cx - cw / 2, cy - chh / 2 * sq, cw, chh / 2 * sq); x.clip(); x.fillStyle = bg; x.fillRect(cx - cw / 2, cy - chh / 2, cw, chh / 2); x.translate(cx, cy); x.scale(1, sq); x.translate(-cx, -cy); stencil(x, oldS, cx, cy + fs * 0.04, fs, col); x.restore(); }
    else { const sq = -Math.cos(k * Math.PI); x.save(); x.beginPath(); x.rect(cx - cw / 2, cy, cw, chh / 2 * sq); x.clip(); x.fillStyle = bg; x.fillRect(cx - cw / 2, cy, cw, chh / 2); x.translate(cx, cy); x.scale(1, sq); x.translate(-cx, -cy); stencil(x, newS, cx, cy + fs * 0.04, fs, col); x.restore(); } }
  x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(cx - cw / 2, cy - 2, cw, 4); x.strokeStyle = '#3a3a48'; x.lineWidth = 4; x.strokeRect(cx - cw / 2, cy - chh / 2, cw, chh); }
// a hanging 4-sided board (faces +-z big, +-x small); origin at its centre. score(q): { names: [left, right], h (left), a (right),
// hPrev, aPrev, k, clock, period, title, banner (0..1 'LOWEST SCORE EVER' ribbon) }
export function scoreboard(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'scoreboard50'; const k = makeKit(T, g), W = o.w ?? 6.4, H = o.h ?? 3.4, D = o.d ?? 2.4;
  k.box(W + 0.4, H + 0.4, D, M.woodD, 0, 0, 0, { r: 0.08 }); k.box(W + 0.6, 0.2, D + 0.2, M.red, 0, H / 2 + 0.3, 0, { r: 0.05 }); k.box(W + 0.6, 0.2, D + 0.2, M.red, 0, -H / 2 - 0.3, 0, { r: 0.05 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.025, 0.025, 10, M.black, sx * W * 0.4, H / 2 + 5.3, sz * D * 0.3, { seg: 6, ink: 'none' });
  for (let i = 0; i < 28; i++) { const u = i / 27; for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const b = k.sph(0.07, M.lampY, -W / 2 + u * W, sy * (H / 2 + 0.12), sz * (D / 2 + 0.02), { seg: 8 }); b.userData.noCheck = true; } }
  const tex = canvasTex(T, 1440, 760, () => {}), cv = tex.image, x = cv.getContext('2d');
  const fm = new T.MeshBasicMaterial({ map: tex, toneMapped: false });
  for (const sz of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(W, H), fm); f.position.z = sz * (D / 2 + 0.005); f.rotation.y = sz > 0 ? 0 : Math.PI; f.userData.inkClass = 'hidden'; f.userData.noCheck = true; f.userData.keep = true; g.add(f); }
  let key = '';
  g.userData.score = (q) => { const kk = Math.round(clamp(q.k ?? 1) * 20) / 20, bn = Math.round(clamp(q.banner ?? 0) * 12) / 12, names = q.names || o.names || ['PISTONS', 'LAKERS'];
    const kq = [names.join(','), (q.mid || []).join(), q.h, q.a, q.hPrev, q.aPrev, kk, q.period, q.clock, q.title, bn].join('|'); if (kq === key) return; key = kq;
    x.fillStyle = '#141420'; x.fillRect(0, 0, 1440, 760); x.strokeStyle = '#d8b04a'; x.lineWidth = 10; x.strokeRect(10, 10, 1420, 740);
    stencil(x, names[0], 360, 96, 100, '#ffffff', { max: 620 }); stencil(x, names[1], 1080, 96, 100, '#ffffff', { max: 620 });
    flap(x, 360, 400, 400, 420, String(q.hPrev ?? q.h), String(q.h), (q.hPrev ?? q.h) === q.h ? 1 : kk); flap(x, 1080, 400, 400, 420, String(q.aPrev ?? q.a), String(q.a), (q.aPrev ?? q.a) === q.a ? 1 : kk);
    if (q.mid) { stencil(x, q.mid[0], 720, 330, 64, '#d8b04a', { max: 300 }); stencil(x, q.mid[1] || '', 720, 420, 64, '#d8b04a', { max: 300 }); }
    else { stencil(x, 'QTR', 720, 250, 48, '#d8b04a'); stencil(x, String(q.period ?? 4), 720, 330, 110, '#ff4a3a');
    x.fillStyle = '#0a0a10'; x.fillRect(560, 470, 320, 150); stencil(x, q.clock ?? '0:00', 720, 548, 112, '#ff4a3a', { max: 300 });
    stencil(x, 'TIME', 720, 660, 44, '#d8b04a'); }
    if (bn > 0) { x.save(); x.translate(720, 690); x.scale(1, bn); x.fillStyle = '#ffd23a'; x.fillRect(-720, -70, 1440, 140); x.strokeStyle = INKC; x.lineWidth = 10; x.strokeRect(-715, -70, 1430, 140); stencil(x, 'LOWEST SCORE EVER', 0, 6, 104, '#d8262c', { max: 1360 }); x.restore(); }
    tex.needsUpdate = true; };
  g.userData.score({ h: 17, a: 18, clock: '0:00' });
  g.userData.size = [W, H, D]; noCheck(g); return g; }

// ================================================================= SHOT CLOCK ========================================
// 7-segment digits: segments a..g on/off; a dim 'off' segment shows under each lit one
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', ' ': '' };
function seven(x, ch, cx, cy, w, h, on, off) { const t = w * 0.2, segs = SEG[ch] ?? '', P = { a: [0, -1, 1], d: [0, 1, 1], g: [0, 0, 1], b: [1, -0.5, 0], c: [1, 0.5, 0], e: [-1, 0.5, 0], f: [-1, -0.5, 0] };
  for (const [n, [sx, sy, hor]] of Object.entries(P)) { x.fillStyle = segs.includes(n) ? on : off; x.save(); x.translate(cx + sx * (w / 2 - t / 2), cy + sy * (h / 2 - t / 2)); if (!hor) x.rotate(Math.PI / 2);
    const L = (hor ? w : h / 2) - t * 0.6; x.beginPath(); x.moveTo(-L / 2, 0); x.lineTo(-L / 2 + t / 2, -t / 2); x.lineTo(L / 2 - t / 2, -t / 2); x.lineTo(L / 2, 0); x.lineTo(L / 2 - t / 2, t / 2); x.lineTo(-L / 2 + t / 2, t / 2); x.closePath(); x.fill(); x.restore(); } }
export function shotClock(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'shotClock'; const k = makeKit(T, g), W = 1.0, H = 0.62, D = 0.28;
  k.box(W + 0.12, H + 0.12, D, M.black, 0, H / 2 + 0.06, 0, { r: 0.04 });
  if (o.legs) { k.cyl(0.04, 0.04, o.legs, M.steel, 0, -o.legs / 2, 0, { seg: 10 }); k.box(0.6, 0.05, 0.4, M.steel, 0, -o.legs + 0.02, 0, { r: 0.01 }); }
  const tex = canvasTex(T, 512, 320, () => {}), cv = tex.image, x = cv.getContext('2d');
  const fm = new T.MeshBasicMaterial({ map: tex, toneMapped: false }); const faces = o.twoSided ? [1, -1] : [1];
  for (const sz of faces) { const f = new T.Mesh(new T.PlaneGeometry(W, H), fm); f.position.set(0, H / 2 + 0.06, sz * (D / 2 + 0.004)); f.rotation.y = sz > 0 ? 0 : Math.PI; f.userData.inkClass = 'hidden'; f.userData.noCheck = true; f.userData.keep = true; g.add(f); }
  // a soft red glow card behind the face (bloom catches it)
  const glowM = new T.MeshBasicMaterial({ color: '#ff3020', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const glow = new T.Mesh(new T.PlaneGeometry(W * 1.8, H * 1.9), glowM); glow.position.set(0, H / 2 + 0.06, D / 2 + 0.02); hidden(glow); g.add(glow);
  let key = '';
  g.userData.set = (q = {}) => { const sec = Math.max(0, Math.ceil((q.sec ?? 24) - 1e-6)), fl = Math.round(clamp(q.flash ?? 0) * 6) / 6, kq = sec + '|' + fl + '|' + (q.off ? 'off' : ''); glowM.opacity = (o.big ? 0.18 : 0.08) + 0.4 * fl;
    if (kq === key) return; key = kq;
    const bg = fl > 0 ? `rgb(${Math.round(20 + 200 * fl)},${Math.round(14 + 30 * fl)},${Math.round(18 + 20 * fl)})` : '#0e0a10'; x.fillStyle = bg; x.fillRect(0, 0, 512, 320);
    x.strokeStyle = '#3a3440'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 310);
    const s = q.off ? '  ' : String(sec).padStart(2, ' '), on = fl > 0.5 ? '#ffffff' : '#ff2a1a', off = 'rgba(255,60,40,.1)';
    seven(x, s[0], 160, 160, 170, 250, on, off); seven(x, s[1], 352, 160, 170, 250, on, off); tex.needsUpdate = true; };
  g.userData.set({ sec: 24 }); g.userData.size = [W, H]; noCheck(g); return g; }

// ================================================================= BASKETS ===========================================
function basket(T, k, M, sx, modern, o = {}) { const g = k.group(sx * BOARD_X, 0, 0, sx > 0 ? -Math.PI / 2 : Math.PI / 2); const out = { g };
  // the backboard plane at local z = 0, facing +z (toward the court); rim centre at local z = 0.355
  if (!modern) { // fan-shaped wooden board, white with a black border, on a pipe stanchion behind the baseline
    const s = new T.Shape(); s.moveTo(-0.68, 0); s.lineTo(0.68, 0); s.bezierCurveTo(0.68, 0.7, 0.36, 0.96, 0, 0.98); s.bezierCurveTo(-0.36, 0.96, -0.68, 0.7, -0.68, 0);
    const b = k.ext(s, 0.05, M.white, 0, RIM_Y - 0.22, 0, { p: g, bevel: 0.01 }); b.name = 'board';
    const s2 = new T.Shape(); s2.moveTo(-0.3, 0); s2.lineTo(0.3, 0); s2.lineTo(0.3, 0.42); s2.lineTo(-0.3, 0.42); s2.closePath(); const hl = new T.Path(); hl.moveTo(-0.26, 0.04); hl.lineTo(-0.26, 0.38); hl.lineTo(0.26, 0.38); hl.lineTo(0.26, 0.04); hl.closePath(); s2.holes.push(hl);
    k.ext(s2, 0.01, M.black, 0, RIM_Y - 0.08, 0.03, { p: g, bevel: 0 });
    for (const xx of [-0.5, 0.5]) k.box(0.08, RIM_Y + 0.6, 0.08, M.steel, xx, (RIM_Y + 0.6) / 2, -1.0, { p: g, r: 0.02 });
    k.box(1.1, 0.08, 0.08, M.steel, 0, RIM_Y + 0.55, -1.0, { p: g, r: 0.02 }); k.box(0.08, 0.08, 1.0, M.steel, 0, RIM_Y + 0.55, -0.5, { p: g, r: 0.02 }); k.box(0.08, 0.08, 1.0, M.steel, 0, RIM_Y - 0.25, -0.5, { p: g, r: 0.02 });
    for (const xx of [-0.5, 0.5]) k.box(0.06, 0.06, 1.6, M.steel, xx, 0.6, -1.5, { p: g, r: 0.02, rot: [0.75, 0, 0] });
    k.box(1.4, 0.12, 2.0, M.steel, 0, 0.06, -1.4, { p: g, r: 0.02 }); }
  else { // glass board 1.83 x 1.07 with the red square, padded arm, shot clock on top
    k.box(1.83, 1.07, 0.04, M.glass, 0, RIM_Y + 0.3, 0, { p: g, r: 0.01, ink: 'none', cls: 'hidden', cast: false });
    for (const [w, h, xx, yy] of [[1.83, 0.05, 0, RIM_Y + 0.83], [1.83, 0.05, 0, RIM_Y - 0.23], [0.05, 1.07, -0.9, RIM_Y + 0.3], [0.05, 1.07, 0.9, RIM_Y + 0.3], [0.59, 0.04, 0, RIM_Y + 0.43], [0.59, 0.04, 0, RIM_Y - 0.02], [0.04, 0.45, -0.28, RIM_Y + 0.2], [0.04, 0.45, 0.28, RIM_Y + 0.2]])
      k.box(w, h, 0.05, w > 1 || h > 1 ? M.black : M.red, xx, yy, 0.01, { p: g, r: 0.005 });
    k.box(0.3, 0.3, 1.9, M.pad, 0, RIM_Y + 0.25, -1.1, { p: g, r: 0.08 }); k.box(0.5, RIM_Y + 0.3, 0.5, M.pad, 0, (RIM_Y + 0.3) / 2, -2.1, { p: g, r: 0.1 }); k.box(1.4, 0.9, 2.4, M.pad, 0, 0.45, -2.6, { p: g, r: 0.15 }); }
  // rim and net
  k.mesh(new T.TorusGeometry(RIM_R, 0.012, 8, 32), M.rim, 0, RIM_Y, 0.38, { p: g, rot: [Math.PI / 2, 0, 0], ink: 'none' }); k.box(0.1, 0.03, 0.16, M.rim, 0, RIM_Y, 0.08, { p: g, r: 0.005 });
  const net = new T.Mesh(new T.CylinderGeometry(RIM_R, RIM_R * 0.6, 0.42, 16, 3, true), netMat(T)); net.position.set(0, RIM_Y - 0.21, 0.38); hidden(net); g.add(net);
  if (modern || o.shotClocks) { const sc = shotClock(T, { twoSided: true }); sc.scale.setScalar(modern ? 0.62 : 0.85); sc.position.set(0, modern ? RIM_Y + 0.9 : RIM_Y + 0.84, modern ? 0 : -0.08); sc.userData.keep = true; sc.traverse(q => (q.userData.keep = true)); g.add(sc); out.clock = sc; }
  return out; }
const netMat = (T) => cache(T, 'cnetM', () => { const t = canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 6; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 - 128, h); x.stroke(); x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 128, h); x.stroke(); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 1); return new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.7, color: '#ffffff', depthWrite: false }); });

// ================================================================= COURT / ARENA =====================================
export function court(T, o = {}) {
  const M = mats(T), modern = !!o.modern, root = new T.Group(); root.name = modern ? 'courtModern' : 'court1950'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 47), skip = [], lamps = [];
  // floor: the court, an apron round it, and the concourse
  { const f = k.box(HX * 2, 0.06, HZ * 2, modern ? M.floorM : M.floor, 0, -0.03, 0, { r: 0, cast: false, ink: 'none' }); f.userData.noCheck = false;
    const uv = f.geometry.attributes.uv, pos = f.geometry.attributes.position; for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + HX) / (2 * HX), 1 - (pos.getZ(i) + HZ) / (2 * HZ)); }
  k.box(STAND_X * 2 + 0.4, 0.05, STAND_Z * 2 + 0.4, modern ? M.apronM : M.apron, 0, -0.035, 0, { r: 0, cast: false });
  k.box(140, 0.2, 140, M.concrete, 0, -0.16, 0, { r: 0, cast: false });
  const bk = [basket(T, k, M, -1, modern, o), basket(T, k, M, 1, modern, o)];
  // side stands (+z and -z): row 0 = front-row benches on the floor; rows 1.. stepped
  const crowd = [], ROWS = o.rows ?? 20, front = { 1: [], '-1': [] };
  const seatM = modern ? M.seatB : M.wood;
  const side = (sz) => { const g = k.group(0, 0, sz * STAND_Z, sz > 0 ? 0 : Math.PI), L = STAND_X * 2 - 1.2;
    for (let j = 0; j < ROWS; j++) { const y = j * ROW_RISE; if (j > 0) k.box(L, y, ROW_D + 0.02, modern ? M.dark : M.woodD, 0, y / 2, j * ROW_D + ROW_D / 2, { p: g, r: 0, cast: false });
      k.box(L, 0.08, 0.36, seatM, 0, y + SEAT_H - 0.04, j * ROW_D + 0.3, { p: g, r: 0.02, cast: j === 0 }); if (j === 0) for (let x = -L / 2 + 0.5; x < L / 2; x += 2.4) k.box(0.08, SEAT_H - 0.08, 0.3, M.woodD, x, (SEAT_H - 0.08) / 2, 0.3, { p: g, r: 0.01 });
      k.box(L, 0.36, 0.06, modern ? M.seatB : M.plank, 0, y + SEAT_H + 0.18, j * ROW_D + 0.52, { p: g, r: 0.01, cast: false }); }
    g.updateMatrixWorld(true);
    // front-row seats (for sticky fans): 22 spots along the bench
    for (let i = 0; i < 22; i++) { const x = -10.5 + i * 1.0; front[sz].push(V(x, 0, 0.3 + 0.0).applyMatrix4(g.matrix)); }
    for (let j = 1; j < ROWS; j++) for (let x = -L / 2 + 0.5; x < L / 2 - 0.4; x += 0.6 + r() * 0.1) { if (r() < 0.05) continue; const wp = V(x, j * ROW_RISE + 0.02, j * ROW_D + 0.42).applyMatrix4(g.matrix);
      crowd.push({ x: wp.x, y: wp.y, z: wp.z, s: 0.92 + r() * 0.12, v: Math.floor(r() * 8), c: r(), c2: r(), gx: clamp((wp.x + STAND_X) / (2 * STAND_X)), f: 0.8 + r() * 0.5, ph: r() * TAU, flip: r() < 0.5, side: sz }); } };
  side(1); side(-1);
  const end = (sx) => { const g = k.group(sx * STAND_X, 0, 0, sx > 0 ? Math.PI / 2 : -Math.PI / 2), L = STAND_Z * 2 + 0.4;
    for (let j = 0; j < ROWS; j++) { const y = 0.6 + j * ROW_RISE; k.box(L, y, ROW_D + 0.02, modern ? M.dark : M.woodD, 0, y / 2, j * ROW_D + ROW_D / 2, { p: g, r: 0, cast: false }); k.box(L, 0.36, 0.06, modern ? M.seatB : M.plank, 0, y + SEAT_H + 0.18, j * ROW_D + 0.52, { p: g, r: 0.01, cast: false }); }
    g.updateMatrixWorld(true);
    for (let j = 0; j < ROWS; j++) for (let x = -L / 2 + 0.5; x < L / 2 - 0.4; x += 0.6 + r() * 0.1) { if (r() < 0.05) continue; const wp = V(x, 0.6 + j * ROW_RISE + 0.02, j * ROW_D + 0.42).applyMatrix4(g.matrix);
      crowd.push({ x: wp.x, y: wp.y, z: wp.z, s: 0.92 + r() * 0.12, v: Math.floor(r() * 8), c: r(), c2: r(), gx: clamp((wp.x + STAND_X + 4) / (2 * STAND_X + 8)), f: 0.8 + r() * 0.5, ph: r() * TAU, flip: r() < 0.5, side: 0 }); }
    // ad boards along the baseline wall
    for (let i = 0; i < 3; i++) { const ad = new T.Mesh(new T.PlaneGeometry(5.6, 0.85), new T.MeshStandardMaterial({ map: adTex(T, i + (sx > 0 ? 3 : 0), modern), roughness: 0.5 })); ad.position.set(sx * (STAND_X - 0.06), 0.43, (i - 1) * 6.2); ad.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; ad.userData.inkClass = 'hidden'; ad.userData.noCheck = true; root.add(ad); }
    k.box(0.1, 0.9, L, modern ? M.black : M.red, sx * (STAND_X + 0.02), 0.45, 0, { r: 0.01 }); };
  end(-1); end(1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(10, 14, 10, M.dark, sx * (STAND_X + 5), 7, sz * (STAND_Z + 5), { r: 0, cast: false });
  // walls, roof, lamps, banners
  const TOPY = ROWS * ROW_RISE + 1.2, ROOFY = TOPY + 4.5;
  k.box(2 * STAND_X + 2 * ROWS * ROW_D + 8, 1, 2 * STAND_Z + 2 * ROWS * ROW_D + 8, M.dark, 0, ROOFY + 1.5, 0, { r: 0, cast: false });
  for (const sz of [-1, 1]) k.box(2 * STAND_X + 2 * ROWS * ROW_D + 8, 8, 0.4, modern ? M.navy : M.plaster, 0, TOPY + 2, sz * (STAND_Z + ROWS * ROW_D + 0.6), { r: 0, cast: false });
  for (const sx of [-1, 1]) k.box(0.4, 8, 2 * STAND_Z + 2 * ROWS * ROW_D + 8, modern ? M.navy : M.plaster, sx * (STAND_X + ROWS * ROW_D + 0.6), TOPY + 2, 0, { r: 0, cast: false });
  for (let x = -24; x <= 24; x += 4) k.box(0.35, 0.5, 2 * STAND_Z + 2 * ROWS * ROW_D, M.grey, x, ROOFY, 0, { r: 0, cast: false });
  for (const z of [-8, 0, 8]) k.box(2 * STAND_X + 2 * ROWS * ROW_D, 0.35, 0.35, M.grey, 0, ROOFY - 0.4, z, { r: 0, cast: false });
  const lampY = modern ? ROOFY - 0.6 : 11.5;
  if (!modern) for (let x = -12; x <= 12; x += 4) for (const z of [-5, 0, 5]) { const g = k.group(x, lampY, z, 0); k.cyl(0.01, 0.01, ROOFY - lampY, M.black, 0, (ROOFY - lampY) / 2, 0, { p: g, seg: 4, cast: false, ink: 'none' });
    k.cyl(0.2, 0.7, 0.45, M.white, 0, 0, 0, { p: g, seg: 16, open: true, cast: false }); const b = k.sph(0.22, M.lampW, 0, -0.12, 0, { p: g, cast: false }); b.userData.noCheck = true; }
  else { for (let x = -14; x <= 14; x += 3.5) for (const z of [-6, -2, 2, 6]) { const b = k.box(2.0, 0.12, 0.5, M.led, x, lampY, z, { r: 0, cast: false, ink: 'none' }); b.userData.noCheck = true; } }
  // banners hanging from the roof over the end stands
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.PlaneGeometry(1.8, 2.7), new T.MeshStandardMaterial({ map: bannerTex(T, i + (sx > 0 ? 1 : 0), modern), transparent: true, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.8 }));
    b.position.set(sx * (STAND_X + 5.5), TOPY + 1.2, -6 + i * 4); b.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; b.userData.noCheck = true; b.userData.keep = true; root.add(b); }
  // LED ribbon (modern): a strip along the side stands' fronts
  let ribbon = null;
  if (modern) { const rt = canvasTex(T, 2048, 64, () => {}), rx = rt.image.getContext('2d'); rt.wrapS = T.RepeatWrapping;
    const draw = () => { const g2 = rx.createLinearGradient(0, 0, 2048, 0); ['#16c0e8', '#2048b8', '#ff3a8a', '#ffd23a', '#16c0e8'].forEach((c, i) => g2.addColorStop(i / 4, c)); rx.fillStyle = g2; rx.fillRect(0, 0, 2048, 64); for (let i = 0; i < 8; i++) stencil(rx, 'DEFENSE!', 128 + i * 256, 34, 40, '#ffffff'); };
    draw(); rt.needsUpdate = true; const rm = new T.MeshBasicMaterial({ map: rt, toneMapped: false });
    for (const sz of [-1, 1]) { const rb = new T.Mesh(new T.PlaneGeometry(2 * STAND_X - 1.2, 0.5), rm); rb.position.set(0, ROW_RISE * 3 + 0.3, sz * (STAND_Z + 3 * ROW_D - 0.02)); rb.rotation.y = sz > 0 ? Math.PI : 0; hidden(rb); root.add(rb); }
    ribbon = rt; }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const crowdMesh = crowd50(T, crowd, { modern }); root.add(crowdMesh); skip.push(crowdMesh);
  // the hanging scoreboard over centre court
  const board = scoreboard(T, {}); board.position.set(0, modern ? 12 : 9.6, 0); root.add(board);
  if (modern) board.visible = false;
  // haze cones under the 1950 lamps
  const haze = new T.Group(); root.add(haze); if (!modern) { const hm = new T.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0.045, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false });
    for (let x = -12; x <= 12; x += 8) for (const z of [-5, 5]) { const c = new T.Mesh(new T.ConeGeometry(2.6, lampY - 0.2, 16, 1, true), hm); c.position.set(x, (lampY - 0.2) / 2, z); haze.add(c); } hidden(haze); skip.push(haze); }
  for (const [x, z] of [[-8, 0], [0, 0], [8, 0]]) { const L = new T.PointLight(modern ? '#ffffff' : '#fff0d8', 0, 50, 1.2); L.position.set(x, 9, z); L.userData.k = 30; root.add(L); lamps.push(L); }
  const light = JSON.parse(JSON.stringify(modern ? LIGHT_COURT_M : LIGHT_COURT));
  const marks = { centre: V(0, 0, 0), rim: (sx) => V(sx * RIM_X, RIM_Y, 0), basket: (sx) => V(sx * RIM_X, 0, 0), board: board.position.clone(), front: (sz, i) => front[sz][i].clone(), seatH: SEAT_H, seatEdge: 0.18,
    frontYaw: (sz) => (sz > 0 ? Math.PI : 0), stand: (sz, j, x) => V(x, j * ROW_RISE, sz * (STAND_Z + j * ROW_D + 0.42)), floorY: 0 };
  root.userData = { kind: 'court', indoor: true, light, sunDir: V(0.35, 0.85, 0.45).normalize(), lamps, skipTone: skip, fog: light.env.fog, noClouds: true, marks, cam: null, board, clocks: bk.map(b => b.clock).filter(Boolean),
    score: (q) => board.userData.score(q),
    shot: (sec, flash = 0) => root.userData.clocks.forEach(c => c.userData.set({ sec, flash })),
    update(t, s, q = {}) { const cq = q.crowd || (s && (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd)) || {}; const cw = this.cam ? this.cam.position : null; crowdMesh.userData.update(t, cw, cq);
      if (ribbon) ribbon.offset.x = (t * 0.06) % 1; } };
  root.userData.update = root.userData.update.bind(root.userData);
  return root; }

// ================================================================= BASKETBALL ========================================
export function basketball(T, o = {}) { const g = new T.Group(); g.name = 'basketballB'; const R = o.r ?? 0.12;
  const tex = cache(T, 'bball', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#e8701e'; x.fillRect(0, 0, w, h); const r = K.rng(4); for (let i = 0; i < 2400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '120,50,10' : '255,190,120'},${0.15 + r() * 0.2})`; x.fillRect(r() * w, r() * h, 2, 2); }
    x.strokeStyle = '#1e140e'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); for (const u of [w / 4, 3 * w / 4]) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); }
    for (const u of [0, w / 2]) { x.beginPath(); for (let v = 0; v <= h; v += 4) { const a = (v / h) * Math.PI; const xx = u + w / 4 + Math.sin(a) * w * 0.17 * 0 + (Math.cos(a * 2) * w * 0.11); v ? x.lineTo(xx, v) : x.moveTo(xx, v); } x.stroke(); } }));
  const spin = new T.Group(); g.add(spin);
  const m = new T.Mesh(new T.SphereGeometry(R, 28, 18), new T.MeshStandardMaterial({ map: tex, roughness: 0.62 })); m.castShadow = true; spin.add(m);
  g.userData.spin = spin; g.userData.r = R; g.userData.set = (q = {}) => { spin.rotation.set(q.rx ?? 0, q.ry ?? 0, q.rz ?? 0); };
  noCheck(g); return g; }

// ================================================================= NEWSPAPER ========================================
function halftone(x, x0, y0, w, h, draw) { x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.fillStyle = '#d8d2c2'; x.fillRect(x0, y0, w, h); x.translate(x0, y0); draw(x, w, h); x.restore();
  x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(0,0,0,.12)'; for (let yy = y0; yy < y0 + h; yy += 6) for (let xx = x0 + ((yy / 6) % 2) * 3; xx < x0 + w; xx += 6) { x.beginPath(); x.arc(xx, yy, 1.4, 0, TAU); x.fill(); } x.restore(); x.strokeStyle = '#1e1a18'; x.lineWidth = 3; x.strokeRect(x0, y0, w, h); }
function textLines(x, x0, y0, w, h, r, lh = 14) { x.fillStyle = 'rgba(40,36,32,.55)'; for (let y = y0; y < y0 + h; y += lh) { const L = y + lh >= y0 + h ? w * (0.3 + r() * 0.4) : w * (0.88 + r() * 0.12); x.fillRect(x0, y, L, lh * 0.42); } }
export function newspaper(T, o = {}) { const g = new T.Group(); g.name = 'newspaper50'; const W = o.w ?? 0.8, H = W * 1.325;
  const front = cache(T, 'np50' + (o.headline || []).join() + (o.mast || ''), () => canvasTex(T, 840, 1112, (x, w, h) => { const r = K.rng(o.seed ?? 3); x.fillStyle = '#f2ead6'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(150,120,70,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 20 + r() * 80, 2 + r() * 6); }
    stencil(x, o.mast || 'THE MINNEAPOLIS DAILY STAR', w / 2, 70, 60, '#1e1a18', { font: SERIF(60, 900), max: w - 60 });
    x.fillStyle = '#1e1a18'; x.fillRect(30, 112, w - 60, 6); x.fillRect(30, 152, w - 60, 3);
    stencil(x, o.date || 'THURSDAY, NOVEMBER 23, 1950', 40, 134, 26, '#1e1a18', { align: 'left', font: SERIF(26, 700) }); stencil(x, 'FINAL  5c', w - 40, 134, 26, '#1e1a18', { align: 'right', font: SERIF(26, 700) });
    const hl = o.headline || ['BORING!'], fs = hl.length === 1 ? 210 : 118;
    hl.forEach((l, i) => stencil(x, l, w / 2, 250 + i * fs * 1.0 + (hl.length === 1 ? 20 : 0), fs, '#120e0c', { font: FONT(fs, 800), max: w - 50 }));
    const ty = 250 + hl.length * fs + (hl.length === 1 ? -20 : -40); x.fillRect(30, ty, w - 60, 4);
    stencil(x, o.sub || 'Pistons 19, Lakers 18: nobody shoots', w / 2, ty + 38, 36, '#1e1a18', { font: SERIF(36, 700), max: w - 70 });
    // the photo: players standing still, one holding the ball, a giant with his arms up
    const py = ty + 76, ph = 360;
    halftone(x, 40, py, 470, ph, (q, pw, phh) => { const grd = q.createLinearGradient(0, 0, 0, phh); grd.addColorStop(0, '#8a8a8a'); grd.addColorStop(0.55, '#d0d0d0'); grd.addColorStop(1, '#a0a0a0'); q.fillStyle = grd; q.fillRect(0, 0, pw, phh);
      q.fillStyle = '#5a5a5a'; for (let i = 0; i < 40; i++) { q.beginPath(); q.arc(i * 13, 90 + Math.sin(i) * 8, 9, 0, TAU); q.fill(); }
      const fig = (cx, base, s, arms) => { q.fillStyle = '#1a1a1a'; q.beginPath(); q.ellipse(cx, base - 170 * s, 22 * s, 24 * s, 0, 0, TAU); q.fill(); q.beginPath(); q.roundRect(cx - 30 * s, base - 145 * s, 60 * s, 80 * s, 12 * s); q.fill(); q.fillRect(cx - 24 * s, base - 70 * s, 16 * s, 70 * s); q.fillRect(cx + 8 * s, base - 70 * s, 16 * s, 70 * s);
        if (arms) { q.strokeStyle = '#1a1a1a'; q.lineWidth = 10 * s; q.beginPath(); q.moveTo(cx - 26 * s, base - 135 * s); q.lineTo(cx - 50 * s, base - 215 * s); q.moveTo(cx + 26 * s, base - 135 * s); q.lineTo(cx + 50 * s, base - 215 * s); q.stroke(); } };
      fig(140, 330, 1.0, false); q.fillStyle = '#f0f0f0'; q.beginPath(); q.arc(140, 220, 18, 0, TAU); q.fill(); fig(300, 335, 1.3, true); fig(420, 330, 0.95, false); });
    stencil(x, 'Not a shot for minutes.', 275, py + ph + 24, 24, '#1e1a18', { font: SERIF(24, 700) });
    textLines(x, 540, py, w - 580, ph + 30, r); textLines(x, 40, py + ph + 52, 220, h - py - ph - 90, r); textLines(x, 290, py + ph + 52, 220, h - py - ph - 90, r); textLines(x, 540, py + ph + 52, w - 580, h - py - ph - 90, r);
    x.strokeStyle = '#1e1a18'; x.lineWidth = 3; x.strokeRect(14, 14, w - 28, h - 28); }));
  const back = cache(T, 'np50b', () => canvasTex(T, 420, 556, (x, w, h) => { const r = K.rng(8); x.fillStyle = '#ece2cc'; x.fillRect(0, 0, w, h); textLines(x, 20, 20, 180, h - 40, r, 9); textLines(x, 220, 20, 180, h * 0.45, r, 9); x.fillStyle = '#c8bca0'; x.fillRect(220, h * 0.5, 180, h * 0.45 - 20); stencil(x, 'ACE COLA', 310, h * 0.72, 34, '#8a2a20'); }));
  const mf = new T.MeshStandardMaterial({ map: front, roughness: 0.92 }), mb = new T.MeshStandardMaterial({ map: back, roughness: 0.92 });
  // bendable sheet: a 6x1 grid so update can curl it as it tumbles
  const mkP = (m, s) => { const geo = new T.PlaneGeometry(W, H, 8, 1), p = new T.Mesh(geo, m); if (s < 0) p.rotation.y = Math.PI; p.position.z = s * 0.002; p.userData.inkClass = 'hidden'; p.userData.noCheck = true; p.userData.keep = true; p.castShadow = true; g.add(p); return p; };
  const pf = mkP(mf, 1), pb = mkP(mb, -1), base = pf.geometry.attributes.position.array.slice();
  g.userData.curl = (c = 0) => { for (const p of [pf, pb]) { const a = p.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x0 = base[i * 3], u = x0 / (W / 2); a.setZ(i, c * 0.18 * W * u * u * (p === pb ? -1 : 1)); } a.needsUpdate = true; p.geometry.computeVertexNormals(); } };
  g.userData.size = [W, H]; return g; }

// ================================================================= THROWN THINGS =====================================
export function cup(T, i = 0) { const M = mats(T), g = new T.Group(); g.name = 'cup'; const k = makeKit(T, g), c = ['#ffffff', '#d8282a', '#ffd23a'][i % 3];
  k.cyl(0.045, 0.033, 0.12, new T.MeshStandardMaterial({ color: c, roughness: 0.5 }), 0, 0, 0, { seg: 14, open: true }); k.cyl(0.035, 0.035, 0.01, new T.MeshStandardMaterial({ color: '#d8282a', roughness: 0.5 }), 0, 0.02, 0, { seg: 14 }); return noCheck(g); }
export function programme(T, i = 0) { const g = new T.Group(); g.name = 'programme'; const tex = cache(T, 'prog' + (i % 3), () => canvasTex(T, 128, 180, (x, w, h) => { x.fillStyle = ['#2a4ab8', '#ffd23a', '#d8282a'][i % 3]; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(10, 10, w - 20, 60); stencil(x, 'PROGRAM', w / 2, 40, 22, '#17121c'); stencil(x, '10c', w / 2, 140, 40, '#ffffff', { stroke: INKC, sw: 6 }); }));
  const p = new T.Mesh(new T.PlaneGeometry(0.22, 0.3), new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide })); p.castShadow = true; g.add(p); return hidden(g); }

// ================================================================= PLACARD ==========================================
export function placard(T, text, bg = '#d8282a', fg = '#ffffff') { const M = mats(T), g = new T.Group(); g.name = 'placard'; const k = makeKit(T, g);
  k.box(0.035, 1.0, 0.035, M.wood, 0, 0.25, 0, { r: 0.005 });
  const tex = canvasTex(T, 512, 300, (x, w, h) => { x.fillStyle = bg; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 26); x.fill(); x.strokeStyle = INKC; x.lineWidth = 14; x.stroke(); stencil(x, text, w / 2, h * 0.54, 170, fg, { max: w * 0.84, stroke: INKC, sw: 14 }); });
  const card = new T.Mesh(new T.BoxGeometry(0.9, 0.53, 0.02), [M.white, M.white, M.white, M.white, new T.MeshStandardMaterial({ map: tex, roughness: 0.6 }), new T.MeshStandardMaterial({ map: tex, roughness: 0.6 })]);
  card.position.set(0, 0.95, 0.03); card.castShadow = true; card.userData.inkClass = 'hidden'; g.add(card); return noCheck(g); }

// ================================================================= MATHS BOARD ======================================
const MATH_LINES = [{ t: '48 MIN = 2,880 SEC', y: 175, s: 150, c: '#f4f4ec' }, { t: '\u00F7 120 SHOTS', y: 400, s: 150, c: '#f4f4ec' }, { t: '= 24 SEC', y: 650, s: 210, c: '#ffe14a' }];
export function mathsBoard(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'mathsBoard'; const k = makeKit(T, g), W = 3.0, H = 1.9, Y0 = o.y0 ?? 0.75;
  k.box(W + 0.16, H + 0.16, 0.06, M.wood, 0, Y0 + H / 2, -0.03, { r: 0.02 }); k.box(W + 0.1, 0.06, 0.12, M.wood, 0, Y0 - 0.06, 0.04, { r: 0.01 });
  if (!o.wall) for (const sx of [-1, 1]) { k.box(0.07, Y0 + H + 0.1, 0.07, M.woodD, sx * (W / 2 - 0.1), (Y0 + H + 0.1) / 2, -0.1, { r: 0.01, rot: [0.06, 0, 0] }); k.box(0.07, Y0 + H, 0.07, M.woodD, sx * (W / 2 - 0.1), (Y0 + H) / 2, -0.55, { r: 0.01, rot: [-0.25, 0, 0] }); }
  const tex = canvasTex(T, 1500, 950, () => {}), cv = tex.image, x = cv.getContext('2d'); const bgTex = canvasTex(T, 1500, 950, (q, w, h) => { const r = K.rng(9); q.fillStyle = '#23443a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { q.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; q.beginPath(); q.ellipse(r() * w, r() * h, 60 + r() * 200, 20 + r() * 60, r() * 3, 0, TAU); q.fill(); } });
  const face = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.9 })); face.position.set(0, Y0 + H / 2, 0.005); face.userData.inkClass = 'hidden'; face.userData.noCheck = true; face.userData.keep = true; g.add(face);
  const wid = MATH_LINES.map(L => { x.font = FONT(L.s); return x.measureText(L.t).width; });
  let key = '';
  g.userData.set = (q = {}) => { const ks = [q.a ?? 0, q.b ?? 0, q.c ?? 0, q.ring ?? 0].map(v => Math.round(clamp(v) * 40) / 40), kq = ks.join('|'); if (kq === key) return; key = kq;
    x.drawImage(bgTex.image, 0, 0);
    MATH_LINES.forEach((L, i) => { const kk = ks[i]; if (kk <= 0) return; const x0 = 750 - wid[i] / 2; x.save(); x.beginPath(); x.rect(0, L.y - L.s, x0 + wid[i] * kk + 4, L.s * 2); x.clip();
      x.font = FONT(L.s); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = L.c; x.fillText(L.t, x0, L.y); x.globalCompositeOperation = 'destination-out'; const r = K.rng(i + 3); for (let n = 0; n < 900; n++) { x.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.4})`; x.fillRect(x0 + r() * wid[i], L.y - L.s * 0.55 + r() * L.s * 1.1, 2 + r() * 4, 1.5); } x.restore(); });
    if (ks[1] > 0.99) { x.strokeStyle = 'rgba(244,244,236,.85)'; x.lineWidth = 10; x.beginPath(); x.moveTo(300, 520); x.lineTo(1200, 520); x.stroke(); }
    if (ks[3] > 0) { const L = MATH_LINES[2], cx = 750, cy = L.y, rx = wid[2] / 2 + 70, ry = 150; x.strokeStyle = '#ff4a3a'; x.lineWidth = 18; x.beginPath(); x.ellipse(cx, cy, rx, ry, -0.04, -Math.PI * 0.6, -Math.PI * 0.6 + TAU * 1.05 * ks[3]); x.stroke(); }
    tex.needsUpdate = true; };
  g.userData.chalk = (line, kk) => { const L = MATH_LINES[line], x0 = 750 - wid[line] / 2, u = (x0 + wid[line] * clamp(kk)) / 1500, v = L.y / 950; return new T.Vector3((u - 0.5) * W, Y0 + H * (1 - v) + 0.03 * Math.sin(kk * 40), 0.03); };
  g.userData.ringAt = (kk) => { const L = MATH_LINES[2], a = -Math.PI * 0.6 + TAU * 1.05 * clamp(kk), rx = wid[2] / 2 + 70, ry = 150; return new T.Vector3(((750 + Math.cos(a) * rx) / 1500 - 0.5) * W, Y0 + H * (1 - (L.y + Math.sin(a) * ry) / 950), 0.03); };
  g.userData.lineY = (line) => Y0 + H * (1 - MATH_LINES[line].y / 950); g.userData.size = [W, H]; g.userData.y0 = Y0;
  g.userData.set({}); noCheck(g); return g; }

// ================================================================= QUIZ-SHOW SET ====================================
export function quizSet(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'quizSet'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [], upd = [];
  // floor: a glossy dark stage with a sunburst
  const ft = canvasTex(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#2a1a6a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? '#3a2a9a' : '#4a2ab8'; x.beginPath(); x.moveTo(w / 2, h * 0.3); x.arc(w / 2, h * 0.3, w, i / 24 * TAU, (i + 1) / 24 * TAU); x.closePath(); x.fill(); }
    x.strokeStyle = '#ffd23a'; x.lineWidth = 14; for (const rr of [180, 300]) { x.beginPath(); x.arc(w / 2, h * 0.3, rr, 0, TAU); x.stroke(); } });
  k.mesh(new T.PlaneGeometry(16, 16), new T.MeshStandardMaterial({ map: ft, roughness: 0.25, metalness: 0.1 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], ink: 'none', cast: false });
  k.box(40, 0.2, 40, M.dark, 0, -0.11, 0, { r: 0, cast: false });
  // back wall with an arch of bulbs and a big countdown dial
  k.box(16, 8, 0.3, M.navy, 0, 4, -4.2, { r: 0, cast: false }); k.box(0.3, 8, 10, M.navy, -7.5, 4, 0.6, { r: 0, cast: false }); k.box(0.3, 8, 10, M.navy, 7.5, 4, 0.6, { r: 0, cast: false });
  const arch = new T.Group(); arch.userData.keep = true; root.add(arch); const bulbs = [];
  const bulbOn = basic(T, '#ffe8a0'), bulbOff = new T.MeshStandardMaterial({ color: '#8a6a3a', roughness: 0.4 });
  for (let i = 0; i < 40; i++) { const a = Math.PI * (i / 39); const b = new T.Mesh(new T.SphereGeometry(0.09, 10, 8), bulbOn); b.position.set(Math.cos(a) * -4.6, 1.2 + Math.sin(a) * 4.6, -4.0); b.userData.noCheck = true; b.userData.inkClass = 'hidden'; arch.add(b); bulbs.push(b); }
  for (let i = 0; i < 26; i++) for (const sx of [-1, 1]) { const b = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), bulbOn); b.position.set(sx * 6.6, 0.4 + i * 0.26, -4.0); b.userData.noCheck = true; b.userData.inkClass = 'hidden'; arch.add(b); bulbs.push(b); }
  // the title sign
  const tt = canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#ff3a8a'; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 60); x.fill(); x.strokeStyle = '#ffd23a'; x.lineWidth = 16; x.stroke(); stencil(x, 'QUIZ TIME!', w / 2, h * 0.55, 150, '#ffffff', { stroke: INKC, sw: 18, max: w * 0.88 }); });
  const title = new T.Mesh(new T.PlaneGeometry(4.4, 1.1), new T.MeshBasicMaterial({ map: tt, toneMapped: false, transparent: true })); title.position.set(0, 6.4, -4.0); hidden(title); root.add(title);
  // the countdown dial: a ring of 10 segments and a big number
  const dt = canvasTex(T, 512, 512, () => {}), dx = dt.image.getContext('2d');
  const dial = new T.Mesh(new T.CircleGeometry(1.5, 48), new T.MeshBasicMaterial({ map: dt, toneMapped: false })); dial.position.set(0, 3.25, -4.03); hidden(dial); root.add(dial);
  k.mesh(new T.TorusGeometry(1.55, 0.1, 10, 48), M.gold, 0, 3.25, -4.02, { ink: 'none' });
  // podiums: host (centre-left), two contestants
  const pod = (x, z, col, name) => { const g = k.group(x, 0, z, 0); k.box(1.1, 1.05, 0.7, col, 0, 0.525, 0, { p: g, r: 0.06 }); k.box(1.2, 0.08, 0.8, M.gold, 0, 1.08, 0, { p: g, r: 0.02 });
    const nt = canvasTex(T, 512, 160, (x2, w, h) => { x2.fillStyle = '#ffffff'; x2.beginPath(); x2.roundRect(6, 6, w - 12, h - 12, 30); x2.fill(); stencil(x2, name, w / 2, h * 0.55, 100, '#17121c', { max: w * 0.86 }); });
    const n = new T.Mesh(new T.PlaneGeometry(0.9, 0.28), new T.MeshBasicMaterial({ map: nt, toneMapped: false })); n.position.set(x, 0.72, z + 0.356); hidden(n); root.add(n);
    return g; };
  pod(-1.4, -0.4, M.teal, 'ANNE'); pod(1.4, -0.4, M.pink, 'BOB');
  // big red buzzer domes on the podium tops (kept: they light)
  const buzzM = [0, 1].map(() => new T.MeshStandardMaterial({ color: '#e0201a', roughness: 0.25, emissive: '#ff2010', emissiveIntensity: 0 }));
  const buzz = [-1.4, 1.4].map((x, i) => { const b = new T.Mesh(new T.SphereGeometry(0.16, 20, 12, 0, TAU, 0, Math.PI / 2), buzzM[i]); b.position.set(x, 1.12, -0.25); b.userData.keep = true; b.castShadow = true; root.add(b); return b; });
  // podium light strips that flash on a buzz
  const stripM = [0, 1].map(() => basic(T, '#ffffff')); [-1.4, 1.4].forEach((x, i) => { const s = new T.Mesh(new T.BoxGeometry(1.12, 0.06, 0.02), stripM[i]); s.position.set(x, 0.18, -0.04); hidden(s); root.add(s); });
  // host lectern stage-right
  { const g = k.group(-3.6, 0, 0.6, 0.5); k.box(0.8, 1.15, 0.5, M.purple, 0, 0.575, 0, { p: g, r: 0.05 }); k.box(0.9, 0.06, 0.6, M.gold, 0, 1.17, 0, { p: g, r: 0.02 }); }
  // lighting rig overhead with coloured cans
  for (let x = -6; x <= 6; x += 2) { k.box(0.25, 0.35, 0.25, M.black, x, 7.2, 0.6, { r: 0.03 }); const l = k.sph(0.1, basic(T, ['#ff4a8a', '#ffd23a', '#16c0e8'][(x / 2 + 3) % 3]), x, 7.0, 0.7, {}); l.userData.noCheck = true; }
  k.box(14, 0.15, 0.15, M.steel, 0, 7.4, 0.6, { r: 0 });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  for (const [x, z] of [[0, 3], [-4, 2], [4, 2]]) { const L = new T.PointLight('#fff0f0', 0, 30, 1.2); L.position.set(x, 5, z); L.userData.k = 20; root.add(L); lamps.push(L); }
  let dkey = '';
  const drawDial = (n, kk, bz) => { const q = [n, Math.round(kk * 20), Math.round(bz * 6)].join('|'); if (q === dkey) return; dkey = q;
    dx.fillStyle = bz > 0 ? `rgb(${Math.round(30 + 200 * bz)},20,30)` : '#12102a'; dx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 10; i++) { const a0 = -Math.PI / 2 + i / 10 * TAU + 0.04, a1 = -Math.PI / 2 + (i + 1) / 10 * TAU - 0.04, lit = i < Math.ceil(n - 1e-6); dx.strokeStyle = lit ? (n <= 3 ? '#ff4a3a' : '#4af07a') : 'rgba(255,255,255,.1)'; dx.lineWidth = 46; dx.beginPath(); dx.arc(256, 256, 210, a0, a1); dx.stroke(); }
    stencil(dx, bz > 0.3 ? 'X' : String(Math.max(0, Math.ceil(n - 1e-6))), 256, 270, 230, bz > 0.3 ? '#ffffff' : (n <= 3 ? '#ff4a3a' : '#ffffff'), { stroke: INKC, sw: 16 }); dt.needsUpdate = true; };
  drawDial(10, 0, 0);
  const light = JSON.parse(JSON.stringify(LIGHT_QUIZ));
  const marks = { host: V(-3.9, 0, 0.05), hostYaw: 0.5, podA: V(-1.4, 0, -1.05 + 0.0), podB: V(1.4, 0, -1.05), dial: V(0, 3.25, -4.0), buzzA: V(-1.4, 1.16, -0.25), buzzB: V(1.4, 1.16, -0.25) };
  root.userData = { kind: 'quiz', indoor: true, light, sunDir: V(0.3, 0.8, 0.6).normalize(), lamps, skipTone: skip, fog: light.env.fog, noClouds: true, marks,
    set(q = {}) { drawDial(q.n ?? 10, q.k ?? 0, q.buzz ?? 0); buzzM.forEach((m, i) => (m.emissiveIntensity = (q.lit === (i ? 'B' : 'A') ? 0.9 : 0) + (q.press && q.press[i] ? q.press[i] : 0))); stripM.forEach((m, i) => m.color.set(q.buzz > 0.3 && i === 0 ? '#ff3a2a' : q.lit === (i ? 'B' : 'A') ? '#4af07a' : '#ffffff')); },
    update(t) { const ph = Math.floor(t * 8); bulbs.forEach((b, i) => { b.material = (i + ph) % 3 === 0 ? bulbOff : bulbOn; }); } };
  root.userData.set = root.userData.set.bind(root.userData); root.userData.update = root.userData.update.bind(root.userData);
  return root; }

// ================================================================= CAST (stand-ins) =================================
const SKIN_ARM = undefined;
export const mikanSpec = (o = {}) => ({ bean: true, seed: 701, hat: 'none', hair: '#2a1a12', hairStyle: 'side', glasses: true, wide: 1.0, brows: 'thick', costume: { base: '#ffd23a', collar: '#2048b8', belt: '#2048b8', trousers: '#2048b8', seed: 701 }, sleeve: SKIN_ARM, legC: '#2048b8', shoe: '#f4f2ec', _cb: { text: 'M', num: '99', color: '#2048b8', stroke: '#ffffff' }, ...o });
export const lakerSpec = (i = 0, o = {}) => ({ bean: true, seed: 710 + i, hat: 'none', hair: ['#3a2416', '#8a5a2a', '#1a1214', '#c88a3a'][i % 4], hairStyle: 'side', costume: { base: '#ffd23a', collar: '#2048b8', belt: '#2048b8', trousers: '#2048b8', seed: 710 + i }, legC: '#2048b8', shoe: '#f4f2ec', _cb: { text: 'M', num: String([10, 17, 22, 5][i % 4]), color: '#2048b8', stroke: '#ffffff' }, ...o });
export const pistonSpec = (i = 0, o = {}) => ({ bean: true, seed: 720 + i, hat: 'none', hair: ['#1a1214', '#5a3418', '#c88a3a', '#3a2416', '#8a5a2a'][i % 5], hairStyle: 'side', tache: i === 3, costume: { base: '#d8262c', collar: '#ffffff', belt: '#ffffff', trousers: '#ffffff', seed: 720 + i }, legC: '#d8262c', shoe: '#f4f2ec', _cb: { text: 'FW', num: String([4, 12, 7, 20, 15][i % 5]), color: '#ffffff', stroke: '#17121c' }, ...o });
export const refSpec = (o = {}) => ({ bean: true, seed: 731, hat: 'none', hair: '#3a2a22', hairStyle: 'side', costume: { base: '#f6f4ee', vstripes: '#17121c', seed: 731 }, sleeve: '#f6f4ee', legC: '#22222a', shoe: '#1a1414', ...o });
export const biasoneSpec = (o = {}) => ({ bean: true, seed: 741, hat: 'none', hair: '#2a2226', hairStyle: 'side', glasses: true, wide: 1.1, brows: 'thick', costume: { base: '#f4f2ec', coat: '#4a3e36', collar: '#ffffff', cravat: '#c8302a', buttons: '#2a2a30', trousers: '#4a3e36', seed: 741 }, sleeve: '#4a3e36', legC: '#4a3e36', shoe: '#1e1c22', ...o });
export const hostSpec = (o = {}) => ({ bean: true, seed: 751, hat: 'none', hair: '#1a1214', hairStyle: 'side', tache: true, tacheC: '#1a1214', wide: 1.05, costume: { base: '#ffffff', coat: '#d8262c', collar: '#ffffff', cravat: '#17121c', buttons: '#ffd23a', trousers: '#17121c', seed: 751 }, sleeve: '#d8262c', legC: '#17121c', shoe: '#17121c', ...o });
export const contestantSpec = (i = 0, o = {}) => (i === 0 ? { bean: true, seed: 761, hat: 'none', hair: '#c86a2a', hairStyle: 'bob', costume: { base: '#16c0c8', collar: '#ffffff', buttons: '#ffffff', trousers: '#2a4a8a', seed: 761 }, sleeve: '#16c0c8', legC: '#2a4a8a', shoe: '#5a3a22', ...o }
  : { bean: true, seed: 762, hat: 'none', hair: '#3a2416', hairStyle: 'side', glasses: true, costume: { base: '#ff7a9a', collar: '#ffffff', cravat: '#2048b8', trousers: '#4a4a58', seed: 762 }, sleeve: '#ff7a9a', legC: '#4a4a58', shoe: '#2a1a14', ...o });
const MOD_T = { BLUE: ['#2048b8', '#ffffff', '#ffd23a'], RED: ['#d8262c', '#ffffff', '#17121c'], GREEN: ['#1f8a4a', '#ffffff', '#ffd23a'], PURPLE: ['#6a2ad8', '#ffd23a', '#ffffff'] };
export const modernSpec = (i = 0, team = 'BLUE', o = {}) => { const [a, b, c] = MOD_T[team] || MOD_T.BLUE; return { bean: true, seed: 770 + i, hat: 'none', hair: ['#1a1214', '#3a2416', '#8a5a2a', '#1a1214'][i % 4], hairStyle: ['side', 'bowl', 'side', 'side'][i % 4], costume: { base: a, collar: b, belt: b, trousers: a, seed: 770 + i }, legC: a, shoe: c, _cb: { text: team === 'BLUE' ? 'BLU' : team === 'RED' ? 'RED' : 'GRN', num: String([3, 11, 23, 8, 30][i % 5]), color: b, stroke: '#17121c' }, ...o }; };
// paint a basketball vest: lettering across the chest, the number below (on the torso's costume texture)
function torsoOf(c) { let tm = null; c.body.traverse(q => { if (!tm && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) tm = q; }); return tm; }
export function vest(T, c, o = {}) { const tm = torsoOf(c); const q = { ...(c.spec && c.spec._cb ? c.spec._cb : {}), ...o }; if (!tm || !q.text) return c; const cv = tm.material.map.image, x = cv.getContext('2d'), S2 = cv.width;
  x.save(); x.lineJoin = 'round'; x.font = FONT(q.fs ?? 80); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = q.stroke ?? '#ffffff'; x.fillStyle = q.color ?? '#2048b8';
  // the armholes: a vest look (darker scoops at the shoulders)
  x.fillStyle = 'rgba(0,0,0,.0)';
  x.fillStyle = q.color ?? '#2048b8'; x.strokeText(q.text, S2 / 2, 170, 220); x.fillText(q.text, S2 / 2, 170, 220);
  if (q.num) { x.font = FONT(q.nfs ?? 130); x.lineWidth = 14; x.strokeText(q.num, S2 / 2, 300, 200); x.fillText(q.num, S2 / 2, 300, 200); x.strokeText(q.num, 0, 280, 200); x.fillText(q.num, 0, 280, 200); x.strokeText(q.num, S2, 280, 200); x.fillText(q.num, S2, 280, 200); }
  x.restore(); tm.material.map.needsUpdate = true; return c; }
