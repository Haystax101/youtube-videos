// "Sticky" characters (george, 29 Nov: look exactly like @heymiloq's figures). 2D cut-outs in a 3D set: a big flat
// pearly-white oval head (painted canvas: even ink line, painted hair / wig / beard, drawn face on its own layer),
// a flat bright 2-step-toon tunic torso (rounded shoulders, flat hem) in a detailed costume, long thin dark noodle limbs (one smooth tube each),
// mitten hands, small flat shoes, real hats (hats.js, squashed, in front of the head) and the same ink weight on
// every part. Heads never take shadows; each figure has a soft contact shadow instead.
//
//   import { makeSticky } from '../../prototypes/sticky-look/sticky.js';
//   const p = makeSticky(THREE, { costume: { base: '#7a1f22', vest: '#e0b04a', buttons: '#f2d27a' }, hat: 'tricorn', hair: '#3a2416' });
//   scene.add(p.root);  each frame: set root position/yaw, p.pose('walk', t, { speed }); p.face('grin', t, talk); p.face2cam(camera);
//   p.hat is the hat Group (or null). p.dropHat(scene) detaches it into the world (keeps its world transform).
//   p.hand('r') is a Group at the right hand for props.
//
// Units: metres, about 1.83 tall without a hat, ~1.95 with one (feet at y = 0, facing +z). Head radius R = 0.245
// (centre at TOP + 0.18 = 1.60). The worn hat Group sits R*0.78 above the head centre, as before.
//
// Ricks-look micro-animation (study/chars recipe 3.1-3.8, light 3.5). All of it is opt-in from the page except the
// face timing, feature sizes, torso width and ink weight, which are the new defaults:
//   c.place(cam, p, ry, pose, expr, t, o)    stand: hold-and-accent idle (5 f moves every 1.2-2.8 s: face slide, head
//                                            roll, weight shift); o.calm doubles the gaps (extras), o.still = no
//                                            accents, o.accents = [times] puts the accents on given word times.
//   c.walkTo(cam, a, b, u, u0, u1, ry, pose, expr, t, o)   walk a -> b over shot fractions u0..u1 (o.run), feet
//                                            planted (phase from distance walked), then place() at the end.
//   expr may be a string or a sequence [[time, expr], ...]: each change lands 2 f before its time, hidden by a blink.
//   c.setTalk(fn) / c.setTalk(null)          mouth level source fn(t) -> 0..1 (mouthTrack(M, speaker) or
//                                            wordsTrack(WORDS, speaker)); c.talkLevel(x) sets one frame's level.
//   c.setLight(preset, { sun, lit, cardShadow, blob })  head tint per light preset, 13 % side gradient away from
//                                            the sun (sun = world direction TO the sun), tinted torso and limbs.

import { inkMaterial } from '../smol-look/bighead.js';
import { makeHat } from './hats.js';

const G = {};
function grad(THREE, key, stops) {   // toon ramp
  if (G[key]) return G[key];
  const d = new Uint8Array(stops.length * 4); stops.forEach((v, i) => d.set([v, v, v, 255], i * 4));
  const t = new THREE.DataTexture(d, stops.length, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return (G[key] = t);
}
// cloth/hat toon: a soft ramp and a little self-light so shadows stay coloured
export function cloth(THREE, color, extra = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: grad(THREE, 'c', [110, 140, 190, 222, 236]), emissive: new THREE.Color(color).multiplyScalar(0.10), ...extra });
}
const INK = '#1a1316';
const LIMB = '#5a5466';   // MiloQ's limbs: dark charcoal, not pure black

// ---------- costume texture (front of the torso is u = 0.5 after the lathe is turned round) ----------
const TROUSERS = ['#3f5a7a', '#5a4a3a', '#3f6a6a', '#4a4058'];
function costumeTex(THREE, c) {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
  const rnd = (() => { let s = c.seed || 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  x.fillStyle = c.base; x.fillRect(0, 0, S, S);
  // woven cloth grain
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${0.025 + rnd() * 0.03})`; x.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 5, 1); }
  if (c.stripes) { x.fillStyle = c.stripes; const n = c.stripeN || 9; for (let i = 0; i < n; i++) x.fillRect(0, (i + 0.5) * S / n, S, S / n * 0.42); }
  if (c.vstripes) { x.fillStyle = c.vstripes; for (let u = 0; u < S; u += 34) x.fillRect(u, 0, 10, S); }
  const cx = S / 2, ink = (w = 4, a = 0.55) => { x.strokeStyle = `rgba(26,19,22,${a})`; x.lineWidth = w; };
  if (c.shirt) { x.fillStyle = c.shirt; x.beginPath(); x.moveTo(cx - 70, 0); x.lineTo(cx, 170); x.lineTo(cx + 70, 0); x.fill(); }   // open neck
  if (c.vest) {   // waistcoat panels with a V neck
    x.fillStyle = c.vest; x.beginPath(); x.moveTo(cx - 150, 0); x.lineTo(cx - 20, 150); x.lineTo(cx - 20, S); x.lineTo(cx - 150, S); x.fill();
    x.beginPath(); x.moveTo(cx + 150, 0); x.lineTo(cx + 20, 150); x.lineTo(cx + 20, S); x.lineTo(cx + 150, S); x.fill();
    ink(5); x.beginPath(); x.moveTo(cx - 150, 0); x.lineTo(cx - 20, 150); x.lineTo(cx - 20, S); x.moveTo(cx + 150, 0); x.lineTo(cx + 20, 150); x.lineTo(cx + 20, S); x.stroke();
    if (c.vestStripe) { x.fillStyle = c.vestStripe; for (const s of [-1, 1]) for (const o of [60, 110]) x.fillRect(cx + s * o - 7, 120, 14, S); }
  }
  if (c.coat) {   // long coat over everything: panels either side, open front showing the base (waistcoat)
    x.fillStyle = c.coat; x.fillRect(0, 0, cx - 46, S); x.fillRect(cx + 46, 0, S - cx - 46, S);
    ink(5); x.beginPath(); x.moveTo(cx - 46, 0); x.lineTo(cx - 46, S); x.moveTo(cx + 46, 0); x.lineTo(cx + 46, S); x.stroke();
    if (c.trim) { x.fillStyle = c.trim; x.fillRect(cx - 58, 0, 12, S); x.fillRect(cx + 46, 0, 12, S); x.fillRect(0, S - 30, S, 10); }
    if (c.lapels) { x.fillStyle = c.lapels; x.beginPath(); x.moveTo(cx - 46, 0); x.lineTo(cx - 46, 150); x.lineTo(cx - 110, 0); x.fill(); x.beginPath(); x.moveTo(cx + 46, 0); x.lineTo(cx + 46, 150); x.lineTo(cx + 110, 0); x.fill(); }
    // pocket flaps with a curved gold seam (the reference's conductor coat)
    x.strokeStyle = c.trim || c.buttons || 'rgba(0,0,0,.4)'; x.lineWidth = 6; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 70, 330); x.quadraticCurveTo(cx + s * 110, 362, cx + s * 160, 340); x.stroke(); }
  }
  if (c.braces) { x.fillStyle = c.braces; for (const s of [-1, 1]) { x.fillRect(cx + s * 72 - 13, 0, 26, S); ink(3, 0.4); x.strokeRect(cx + s * 72 - 13, -4, 26, S + 8); }
    x.fillStyle = '#d8d0c0'; for (const s of [-1, 1]) x.fillRect(cx + s * 72 - 15, 352, 30, 22); }   // little buckles where the braces meet the belt
  if (c.sash) { x.fillStyle = c.sash; x.fillRect(0, 330, S, 62); x.fillStyle = 'rgba(0,0,0,.18)'; for (let u = 0; u < S; u += 26) x.fillRect(u, 330, 6, 62); ink(4, 0.45); x.strokeRect(-4, 330, S + 8, 62); }
  const trousers = c.trousers || (c.belt && !c.coat ? TROUSERS[(c.seed || 0) % TROUSERS.length] : null);
  if (trousers) { x.fillStyle = trousers; x.fillRect(0, 420, S, S - 420); ink(4, 0.5); x.beginPath(); x.moveTo(0, 420); x.lineTo(S, 420); x.stroke(); }
  if (c.belt) { x.fillStyle = c.belt; x.fillRect(0, 380, S, 40); ink(4, 0.5); x.strokeRect(-4, 380, S + 8, 40); x.fillStyle = c.buckle || '#d8c8a0'; x.fillRect(cx - 28, 372, 56, 56); ink(4, 0.6); x.strokeRect(cx - 28, 372, 56, 56); x.fillStyle = c.belt; x.fillRect(cx - 14, 386, 28, 28); }
  if (c.buttons) { x.fillStyle = c.buttons; const bx = cx; for (let y = 170; y < 360; y += 46) { x.beginPath(); x.arc(bx, y, 10, 0, 7); x.fill(); ink(3, 0.45); x.stroke(); }
    if (c.coat) { x.fillStyle = c.buttons; for (const s of [-1, 1]) for (let y = 60; y < 310; y += 54) { x.beginPath(); x.arc(cx + s * 86, y, 9, 0, 7); x.fill(); } } }
  if (c.apron) { const ac = c.apron === true ? '#f4f1e8' : c.apron; x.fillStyle = ac;   // ep 031 cook: a bib apron over the uniform, neck strap, waist ties, a pocket
    x.beginPath(); x.moveTo(cx - 80, 70); x.lineTo(cx + 80, 70); x.lineTo(cx + 92, 300); x.lineTo(cx + 150, 330); x.lineTo(cx + 150, S); x.lineTo(cx - 150, S); x.lineTo(cx - 150, 330); x.lineTo(cx - 92, 300); x.closePath(); x.fill(); ink(4, 0.5); x.stroke();
    for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(cx + sd * 80, 72); x.lineTo(cx + sd * 60, 0); x.lineWidth = 16; x.strokeStyle = ac; x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 318, S, 22); x.fillStyle = ac; x.fillRect(cx - 52, 150, 104, 70); ink(3, 0.4); x.strokeRect(cx - 52, 150, 104, 70);
    x.fillStyle = 'rgba(150,120,90,.18)'; x.beginPath(); x.ellipse(cx + 40, 420, 26, 14, 0.4, 0, 7); x.fill(); }
  if (c.patch) { x.fillStyle = c.patch; x.save(); x.translate(cx + 120, 300); x.rotate(0.2); x.fillRect(-30, -24, 60, 48); x.strokeStyle = 'rgba(0,0,0,.4)'; x.setLineDash([6, 5]); x.lineWidth = 3; x.strokeRect(-30, -24, 60, 48); x.restore(); }
  // collar points (the reference's shirts and coats all show them under the chin)
  const collar = c.collar || (c.coat || c.vest || c.braces ? (c.shirt || '#f6f2ea') : null);
  if (collar && !c.neckerchief) { x.fillStyle = collar; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, 6); x.lineTo(cx + s * 62, 0); x.lineTo(cx + s * 50, 64); x.closePath(); x.fill(); ink(4, 0.6); x.stroke(); } }
  if (c.neckerchief) { x.fillStyle = c.neckerchief; x.beginPath(); x.moveTo(cx - 100, 0); x.lineTo(cx + 100, 0); x.lineTo(cx, 130); x.closePath(); x.fill(); ink(4, 0.5); x.stroke(); }
  if (c.cravat) { x.fillStyle = c.cravat; x.beginPath(); x.ellipse(cx, 50, 46, 60, 0, 0, 7); x.fill(); ink(3, 0.35); x.stroke(); x.beginPath(); x.ellipse(cx, 130, 30, 44, 0, 0, 7); x.fill(); x.stroke(); }
  if (c.knit) { const [a, b] = c.knit;   // cream cable-knit cricket sweater: V neck and hem striped in the team colours
    x.lineCap = 'round'; for (let u = 96; u < S - 80; u += 42) { for (let v = 0; v < 440; v += 26) { x.strokeStyle = 'rgba(96,74,48,.42)'; x.lineWidth = 5; x.beginPath(); x.moveTo(u - 9, v); x.quadraticCurveTo(u + 12, v + 8, u + 9, v + 24); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(u - 5, v - 2); x.quadraticCurveTo(u + 15, v + 7, u + 13, v + 20); x.stroke(); } x.fillStyle = 'rgba(96,74,48,.20)'; x.fillRect(u + 20, 0, 4, 440); }
    for (let u = 0; u < S; u += 11) { x.fillStyle = 'rgba(96,74,48,.25)'; x.fillRect(u, 446, 4, 66); } x.fillStyle = a; x.fillRect(0, 404, S, 17); x.fillStyle = b; x.fillRect(0, 425, S, 13); ink(3, 0.45); x.strokeRect(-4, 402, S + 8, 38);
    const vee = (w, col, d) => { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'miter'; x.beginPath(); x.moveTo(cx - 92 - d, -10); x.lineTo(cx, 168 + d * 1.5); x.lineTo(cx + 92 + d, -10); x.stroke(); }; x.fillStyle = '#fbf8f0'; x.beginPath(); x.moveTo(cx - 92, -10); x.lineTo(cx, 168); x.lineTo(cx + 92, -10); x.fill(); vee(46, INK, 16); vee(38, a, 16); vee(13, b, 20); vee(5, INK, -4);
    x.fillStyle = '#f2ecdf'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, 30); x.lineTo(cx + s * 78, -6); x.lineTo(cx + s * 58, 86); x.closePath(); x.fill(); ink(6, 0.9); x.stroke(); } }
  // soft hem shadow
  const gr = x.createLinearGradient(0, S - 60, 0, S); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = gr; x.fillRect(0, S - 60, S, 60);
  // painted edge shading (drawn figures): the visible front spans u 0.28-0.72; a soft dark band down the right edge,
  // a lighter one on the left, a dark hem, and pencil hatch strokes in the dark band
  { const band = (x0, x1, a0) => { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(20,16,30,0)`); g.addColorStop(1, `rgba(20,16,30,${a0})`); x.fillStyle = g; x.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), S); };
    band(S * 0.6, S * 0.72, 0.22); band(S * 0.4, S * 0.28, 0.08); band(S * 0.72, S * 0.82, 0.22); band(S * 0.28, S * 0.18, 0.08);
    const gh = x.createLinearGradient(0, S * 0.84, 0, S); gh.addColorStop(0, 'rgba(20,16,30,0)'); gh.addColorStop(1, 'rgba(20,16,30,.3)'); x.fillStyle = gh; x.fillRect(0, S * 0.84, S, S * 0.16);
    x.strokeStyle = 'rgba(20,16,30,.16)'; x.lineWidth = 2; x.beginPath(); for (let y = -40; y < S + 40; y += 9) { x.moveTo(S * 0.66, y); x.lineTo(S * 0.76, y - 22); } x.stroke(); }
  // soft knee on whites (cravats, shirts, cream waistcoats) so they don't bloom in full sun
  const id = x.getImageData(0, 0, S, S), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const L = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; if (L > 0.8) { const k = (0.8 + (L - 0.8) * 0.5) / L; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } }
  x.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- the face (drawn on its own layer in front of the painted head) ----------
// Face frame: 1 unit = 1 radian of the old sphere decal (RK * R on the flat head), (0, 0) = head centre, +x to the
// viewer's right, +y down; the canvas spans SPAN units. MiloQ features: big solid black vertical oval eyes that take
// white top lids with a crisp lash line (bored, smug, sceptical, angry), thick brows sitting right on the eyes, wide
// outlined mouths. Numbers in FX blend over 0.15 s when the expression changes (see liveFace).
const SPAN = 0.76 * Math.PI;
// eyes: dot | wide | arc | closed | squeeze; lid = top lid cover 0..1 (lidR right eye), lt = lid tilt (+ = inner end lower)
// brow: [tilt (+ = inner end down), lift]; browR overrides the right brow
const FX = {
  neutral: { eyes: 'dot', lid: 0, brow: [0.04, 0.0], browR: [-0.02, 0.012], mouth: 'small' },
  smug: { eyes: 'dot', lid: 0.46, lt: -0.1, brow: [0.2, -0.02], browR: [-0.16, 0.06], mouth: 'smirk' },
  bored: { eyes: 'dot', lid: 0.55, brow: [0.02, -0.03], mouth: 'flat' },
  sceptical: { eyes: 'dot', lid: 0.22, lidR: 0.52, brow: [-0.2, 0.08], browR: [0.3, -0.04], mouth: 'smirk' },
  happy: { eyes: 'arc', brow: [-0.12, 0.04], mouth: 'smile' },
  grin: { eyes: 'dot', lid: 0, brow: [-0.22, 0.04], mouth: 'grin' },
  worried: { eyes: 'dot', lid: 0.12, lt: -0.4, brow: [-0.42, 0.05], mouth: 'wobble', sweat: true },
  shock: { eyes: 'wide', brow: [-0.15, 0.1], mouth: 'o' },
  surprised: { eyes: 'wide', brow: [-0.1, 0.08], mouth: 'small' },
  sad: { eyes: 'dot', lid: 0.18, lt: -0.45, brow: [-0.45, 0.02], mouth: 'frown' },
  angry: { eyes: 'dot', lid: 0.32, lt: 0.55, brow: [0.55, -0.05], mouth: 'grit' },
  focus: { eyes: 'dot', lid: 0.36, lt: 0.15, brow: [0.28, -0.03], mouth: 'flat' },
  stern: { eyes: 'dot', lid: 0.2, lidR: 0.3, brow: [0.1, 0.0], browR: [-0.22, 0.07], mouth: 'frown' },   // suspicious but decent: one brow up, straight look, no smirk (049 rival doctor)
  sleepy: { eyes: 'dot', lid: 0.78, brow: [0.0, -0.02], mouth: 'flat' },
  pain: { eyes: 'squeeze', brow: [-0.45, 0.02], mouth: 'grit' },
  kind: { eyes: 'arc', brow: [-0.25, 0.04], mouth: 'smile' },
  fever: { eyes: 'dot', lid: 0.55, lt: -0.35, brow: [-0.4, 0.02], mouth: 'wobble', sweat: true },   // ep 027: flushed red (EXPR_TINT), heavy lids, sweating
  laugh: { eyes: 'closed', brow: [-0.2, 0.06], mouth: 'grin' },
};
const EX = 0.275, EY = 0.05, MY = 0.36;   // Ricks (match): eyes at ~0.53 of head height, mouth ~0.71, eyes 0.28 W apart      // eye x offset, eye height, mouth height (face units)
const EW = 0.088, EH = 0.115;   // Ricks dot eyes ~0.09 x 0.12 W   // MiloQ: eye height ~0.09 of head height                   // dot eye half-width / half-height (1.3x taller than wide)
// Ricks-readable feature sizes (W = head width = 1.96 face units): lash line 0.17 W, shock eyes 0.22 W, brows
// 0.17 x 0.045 W, neutral mouth 0.11 W. The small solid pupils and the white head stay.
const LIDW = 0.17, WIDE_W = 0.215, WIDE_H = 0.235, PUPIL = 0.06, BROW_L = 0.158, BROW_T = 0.042, SMALL_M = 0.075, FL = 0.05;   // FL: Ricks feature line ~0.025 W
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const ease = (k) => k * k * (3 - 2 * k);
const F_SWEAT = (e) => !!(FX[e] && FX[e].sweat);
const BLINK = [0.6, 1, 1, 0.6];   // a 4-frame blink (half, shut, shut, half)
export const LEAD = 2 / 30;       // expressions and poses change 2 frames before their word (chars 3.7)
// The face's own life, deterministic from t and the seed (chars 3.1): blinks every 0.6-2.4 s (4 frames), gaze darts
// of ~3 % W every 0.4-1.6 s (2 f), brow lifts every 1.5-3.5 s, mouth width shifts. Returns { blink 0..1, gx, gy, lift, mw }.
function liveFace(seed, t) {
  const L = { blink: 0, gx: 0, gy: 0, lift: 0, mw: 1 };
  let tb = 0.3 + h01(seed * 3.1) * 1.2, n = 0; while (tb + 0.14 < t && n < 900) { tb += 0.6 + h01(seed * 7.7 + n) * 1.8; n++; }
  { const f = Math.floor((t - tb) * 30 + 1e-6); if (f >= 0 && f < 4) L.blink = BLINK[f]; }
  const step = (period0, period1, salt) => { let a = 0, i = 0; while (i < 900) { const d = period0 + h01(seed * salt + i) * (period1 - period0); if (a + d > t) break; a += d; i++; } return { i, since: t - a }; };
  const G = step(0.4, 1.6, 5.3), gaze = (i) => (h01(seed * 9.1 + i) < 0.35 ? [0, 0] : [(h01(seed * 2.3 + i) - 0.5) * 0.12, (h01(seed * 4.7 + i) - 0.5) * 0.05]);
  const g1 = gaze(G.i), g0 = gaze(G.i - 1), kg = ease(Math.min(1, G.since / 0.066)); L.gx = g0[0] + (g1[0] - g0[0]) * kg; L.gy = g0[1] + (g1[1] - g0[1]) * kg;
  // brows: every 1.5-3.5 s (mostly) a lift of 0.05-0.09 (4 f up, hold, 0.3 s settle)
  const B = step(1.5, 3.5, 6.1), bl = h01(seed * 8.3 + B.i) < 0.7 ? 0.05 + h01(seed + B.i) * 0.04 : 0, s = B.since;
  L.lift = bl * (s < 0.13 ? ease(s / 0.13) : s < 0.7 ? 1 : s < 1.0 ? 1 - ease((s - 0.7) / 0.3) : 0);
  // mouth: every 2-4 s it shifts between its normal and a slightly wider shape (snappy 0.1 s)
  const M = step(2, 4, 3.7), mw = (i) => (h01(seed * 1.9 + i) < 0.5 ? 1 : 1.14); L.mw = mw(M.i - 1) + (mw(M.i) - mw(M.i - 1)) * ease(Math.min(1, M.since / 0.1));
  return L;
}
// draw one face. live (optional): { from, k } blends from expression `from` (k 0..1) and { blink, gx, gy, lift, mw }
export function drawStickyFace(x, S, spec, expr, t = 0, talk = 0, live = null) {
  const F1 = FX[expr] || FX.neutral, lv = live || {}, F0 = lv.from && lv.k < 1 ? FX[lv.from] || FX.neutral : null, k = F0 ? ease(lv.k) : 1;
  const num = (a, b) => (F0 ? a + (b - a) * k : b), pick = (a, b) => (F0 && k < 0.5 ? a : b);
  const g = (F, key, i) => { const v = (key === 'browR' ? F.browR || F.brow : F[key]); return i === undefined ? v || 0 : v[i]; };
  const lid = [num(g(F0 || F1, 'lid'), g(F1, 'lid')), num((F0 && (F0.lidR ?? F0.lid)) || 0, F1.lidR ?? F1.lid ?? 0)], lt = num(g(F0 || F1, 'lt'), g(F1, 'lt'));
  const brow = (d) => { const key = d > 0 ? 'browR' : 'brow'; return [num(g(F0 || F1, key, 0), g(F1, key, 0)), num(g(F0 || F1, key, 1), g(F1, key, 1))]; };
  const eyes = pick(F0 && F0.eyes, F1.eyes), mouth0 = pick(F0 && F0.mouth, F1.mouth), sweat = F1.sweat;
  const mSquash = 1;   // no mouth pinch: shape changes are instant, hidden by a blink (chars 3.2)
  const u = S / SPAN;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.setTransform(u, 0, 0, u, S / 2, S / 2);
  x.lineCap = 'round'; x.lineJoin = 'round';
  const P = (path, fill, lw, col = INK) => { x.beginPath(); path(); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = col; x.stroke(); } };
  const skin = spec.skin || '#fbfbf8';
  if (spec.smudge) { const gr = x.createRadialGradient(0.5, 0.1, 0, 0.5, 0.1, 0.11); gr.addColorStop(0, 'rgba(70,66,74,.55)'); gr.addColorStop(0.6, 'rgba(90,86,94,.3)'); gr.addColorStop(1, 'rgba(90,86,94,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(0.5, 0.1, 0.13, 0.1, 0, 0, 7); x.fill(); }
  if (spec.stubble) { for (let i = 0; i < 260; i++) { const h1 = Math.sin(i * 12.9898) * 43758.5453, h2 = Math.sin(i * 78.233) * 12345.678; const a = (h1 - Math.floor(h1)) * 6.283, r = Math.sqrt(h2 - Math.floor(h2)); const px = Math.cos(a) * r * 0.42, py = MY + 0.12 + Math.sin(a) * r * 0.2; if (py < MY - 0.02) continue; x.fillStyle = 'rgba(60,50,56,.28)'; x.fillRect(px, py, 0.009, 0.009); } }
  const blink = lv.blink || 0, gx = lv.gx || 0, gy = lv.gy || 0, lift = lv.lift || 0;
  for (const d of [-1, 1]) {
    const ex = d * EX, ey = EY;
    let e = eyes, L = Math.max(lid[d > 0 ? 1 : 0], 0);
    if (blink && (e === 'dot' || e === 'wide')) { if (blink >= 1) e = 'closed'; else L = Math.max(L, 0.62); }
    let eyeTop = EH;
    if (e === 'dot' || e === 'wide') {
      const wide = e === 'wide', w = wide ? WIDE_W : EW, h = wide ? WIDE_H : EH, cx = ex + (wide ? 0 : gx), cy = ey + (wide ? 0 : gy);
      if (wide) eyeTop = h;
      if (!wide) P(() => x.ellipse(cx, cy, w, h, 0, 0, 7), INK);
      else { P(() => x.ellipse(ex, ey, w, h, 0, 0, 7), '#ffffff', 0.03); x.save(); x.beginPath(); x.ellipse(ex, ey, w, h, 0, 0, 7); x.clip(); P(() => x.arc(ex + gx * 1.6, ey + 0.012 + gy * 1.6, PUPIL, 0, 7), INK); x.restore(); }
      if (L > 0.01) {   // white top lid (skin) with a heavy black lash line 0.17 W wide; tilt drops the inner end (angry) or outer end (sad)
        const yl = ey - h + 2 * h * L, tl = lt * 0.09 * L * 1.4, y0 = yl + d * tl, y1 = yl - d * tl, lw = LIDW * 1.05;
        x.save(); x.beginPath(); x.ellipse(cx, cy, w * 1.12, h * 1.12, 0, 0, 7); x.clip(); x.beginPath(); x.moveTo(ex - lw, y0); x.lineTo(ex - lw, ey - h * 1.4); x.lineTo(ex + lw, ey - h * 1.4); x.lineTo(ex + lw, y1); x.closePath();
        x.fillStyle = skin; x.fill(); x.restore();
        P(() => { x.moveTo(ex - LIDW, y0 + 0.006); x.quadraticCurveTo(ex, Math.min(y0, y1) - 0.03, ex + LIDW, y1 + 0.006); }, null, FL);
      }
    }
    else if (e === 'arc') P(() => { x.moveTo(ex - 0.12, ey + 0.045); x.quadraticCurveTo(ex, ey - 0.12, ex + 0.12, ey + 0.045); }, null, FL);
    else if (e === 'closed') P(() => { x.moveTo(ex - 0.13, ey + 0.01); x.quadraticCurveTo(ex, ey + 0.06, ex + 0.13, ey + 0.01); }, null, FL);
    else if (e === 'squeeze') P(() => { x.moveTo(ex - d * 0.11, ey - 0.07); x.lineTo(ex + d * 0.06, ey); x.lineTo(ex - d * 0.11, ey + 0.07); }, null, FL);
    // brows: a tapered crescent 0.17 x 0.045 W sitting just above the eye (wide eyes push it up)
    const [tilt, bl] = brow(d), by = ey - eyeTop - 0.135 - bl - lift;
    x.save(); x.translate(ex, by); x.rotate(-d * tilt);
    const bw = spec.brows === 'thin' ? BROW_T * 0.55 : BROW_T, bL = BROW_L;
    if (spec.wig || spec.brows === 'bushy') P(() => { x.moveTo(-bL, 0.0); x.quadraticCurveTo(0, -0.04 - bw * 2.4, bL, 0.0); x.quadraticCurveTo(0, -0.04, -bL, 0.0); }, spec.browC || '#eeebe6', 0.02);
    else P(() => { x.moveTo(-bL, 0.012); x.quadraticCurveTo(0, -0.04, bL, 0.012); }, null, bw * 1.45, spec.browC || INK);   // Ricks: a thick round-capped stroke, 0.16 x 0.03 W
    x.restore();
  }
  if (spec.glasses) { x.lineWidth = 0.018; x.strokeStyle = '#3a2a1e'; for (const d of [-1, 1]) { x.beginPath(); x.arc(d * EX, EY, 0.135, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(-EX + 0.135, EY); x.quadraticCurveTo(0, EY - 0.04, EX - 0.135, EY); x.stroke(); }
  // talking: lv.talkM picks one of the shape families per frame (flat/small, teeth/o, talk/wideO); else the old flap
  const my = MY, m = lv.talkM || (talk > 0.05 ? 'talk' : mouth0);
  x.save(); if (m !== 'talk') { const mw = lv.mw || 1; x.translate(0, my); x.scale(mw, mSquash); x.translate(0, -my); }
  if (m === 'talk') { const hh = 0.05 + 0.15 * talk, hw = 0.16 + 0.05 * talk, mp = () => { x.moveTo(-hw, my - 0.02); x.quadraticCurveTo(0, my - 0.04, hw, my - 0.02); x.quadraticCurveTo(hw * 0.9, my + hh, 0, my + hh); x.quadraticCurveTo(-hw * 0.9, my + hh, -hw, my - 0.02); x.closePath(); };
    P(mp, '#4a1a22'); x.save(); x.beginPath(); mp(); x.clip(); x.fillStyle = '#ffffff'; x.fillRect(-hw, my - 0.06, hw * 2, 0.065); x.fillStyle = '#e0687c'; x.beginPath(); x.ellipse(0, my + hh, hw * 0.6, 0.05, 0, 0, 7); x.fill(); x.restore(); P(mp, null, FL * 0.95); }
  if (m === 'small') { const tilt = -Math.max(-1, Math.min(1, (lv.turn || 0) * 2)) * 0.07; x.save(); x.translate(0, my); x.rotate(tilt); P(() => { x.moveTo(-SMALL_M, 0); x.quadraticCurveTo(0, 0.04, SMALL_M, 0); }, null, FL * 0.95); x.restore(); }
  if (m === 'teeth') { P(() => x.roundRect(-0.13, my - 0.03, 0.26, 0.08, 0.03), '#ffffff', FL * 0.85); P(() => { x.moveTo(-0.13, my + 0.01); x.lineTo(0.13, my + 0.01); for (const xx of [-0.065, 0, 0.065]) { x.moveTo(xx, my - 0.03); x.lineTo(xx, my + 0.05); } }, null, 0.01); }
  if (m === 'wideO') { const ow = 0.096, oh = 0.128, oy = my + 0.04; P(() => x.ellipse(0, oy, ow, oh, 0, 0, 7), '#4a1a22', FL * 0.85); x.save(); x.beginPath(); x.ellipse(0, oy, ow, oh, 0, 0, 7); x.clip(); x.fillStyle = '#ffffff'; x.fillRect(-ow, oy - oh, ow * 2, 0.05); P(() => x.ellipse(0, oy + oh * 0.85, ow * 0.7, 0.05, 0, 0, 7), '#e0687c'); x.restore(); P(() => x.ellipse(0, oy, ow, oh, 0, 0, 7), null, FL * 0.95); }
  if (m === 'smile') P(() => { x.moveTo(-0.18, my - 0.035); x.quadraticCurveTo(0, my + 0.12, 0.18, my - 0.035); }, null, FL * 0.95);
  if (m === 'smirk') P(() => { x.moveTo(-0.12, my + 0.02); x.quadraticCurveTo(0.04, my + 0.06, 0.16, my - 0.035); }, null, FL * 0.95);
  if (m === 'flat') P(() => { x.moveTo(-0.075, my + 0.01); x.lineTo(0.075, my + 0.005); }, null, FL * 0.95);
  if (m === 'frown') P(() => { x.moveTo(-0.1, my + 0.05); x.quadraticCurveTo(0, my - 0.03, 0.1, my + 0.05); }, null, FL * 0.95);
  if (m === 'wobble') P(() => { x.moveTo(-0.11, my + 0.02); for (let i = 1; i <= 6; i++) x.lineTo(-0.11 + i * 0.0367, my + (i % 2 ? -0.012 : 0.02)); }, null, 0.022);
  if (m === 'o') { P(() => x.ellipse(0, my + 0.03, 0.06, 0.08, 0, 0, 7), '#4a1a22', FL * 0.85); x.save(); x.beginPath(); x.ellipse(0, my + 0.03, 0.06, 0.08, 0, 0, 7); x.clip(); P(() => x.ellipse(0, my + 0.1, 0.04, 0.03, 0, 0, 7), '#e0687c'); x.restore(); P(() => x.ellipse(0, my + 0.03, 0.06, 0.08, 0, 0, 7), null, FL * 0.95); }
  if (m === 'grin') {
    const mp = () => { x.moveTo(-0.28, my - 0.05); x.quadraticCurveTo(0, my - 0.0, 0.28, my - 0.05); x.quadraticCurveTo(0.24, my + 0.17, 0, my + 0.18); x.quadraticCurveTo(-0.24, my + 0.17, -0.28, my - 0.05); x.closePath(); };
    P(mp, '#4a1a22'); x.save(); x.beginPath(); mp(); x.clip(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-0.3, my - 0.07); x.lineTo(0.3, my - 0.07); x.lineTo(0.3, my + 0.07); x.quadraticCurveTo(0, my + 0.14, -0.3, my + 0.07); x.fill();
    x.lineWidth = 0.012; x.strokeStyle = INK; x.beginPath(); for (const tx of [-0.17, -0.06, 0.06, 0.17]) { x.moveTo(tx, my - 0.03); x.lineTo(tx, my + 0.1 - Math.abs(tx) * 0.2); } x.moveTo(-0.27, my + 0.07); x.quadraticCurveTo(0, my + 0.14, 0.27, my + 0.07); x.stroke(); x.restore(); P(mp, null, FL * 0.95); }
  if (m === 'grit') { P(() => x.roundRect(-0.12, my - 0.03, 0.24, 0.09, 0.03), '#ffffff', FL * 0.85); P(() => { x.moveTo(-0.12, my + 0.015); x.lineTo(0.12, my + 0.015); for (const xx of [-0.06, 0, 0.06]) { x.moveTo(xx, my - 0.03); x.lineTo(xx, my + 0.06); } }, null, 0.01); }
  x.restore();
  if (spec.tache) { x.fillStyle = spec.tacheC || '#3b2a22'; const ty = my - 0.06; x.beginPath(); x.moveTo(0, ty - 0.05);
    x.bezierCurveTo(-0.08, ty - 0.08, -0.2, ty - 0.06, -0.27, ty - 0.1); x.bezierCurveTo(-0.26, ty + 0.0, -0.14, ty + 0.03, -0.05, ty + 0.0); x.quadraticCurveTo(0, ty - 0.02, 0.05, ty + 0.0);
    x.bezierCurveTo(0.14, ty + 0.03, 0.26, ty + 0.0, 0.27, ty - 0.1); x.bezierCurveTo(0.2, ty - 0.06, 0.08, ty - 0.08, 0, ty - 0.05); x.fill(); x.lineWidth = 0.016; x.strokeStyle = INK; x.stroke(); }
  if (sweat) { const sy = EY - 0.3 + ((t * 0.12) % 0.1); P(() => { x.moveTo(0.58, sy - 0.07); x.quadraticCurveTo(0.63, sy, 0.58, sy + 0.025); x.quadraticCurveTo(0.53, sy, 0.58, sy - 0.07); }, '#9fd3f5', 0.012); }
  x.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- two-bone IK (scratch vectors, no per-frame allocations) ----------
const IK = {};
function ik2(THREE, A, T, l1, l2, pole, outMid) {
  if (!IK.d) { IK.d = new THREE.Vector3(); IK.p = new THREE.Vector3(); IK.e = [new THREE.Vector3(), new THREE.Vector3()]; IK.i = 0; }
  const d = IK.d.subVectors(T, A); let L = d.length(); L = Math.min(L, (l1 + l2) * 0.999); L = Math.max(L, Math.abs(l1 - l2) + 1e-3);
  d.normalize(); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = IK.p.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
  outMid.copy(A).addScaledVector(d, a).addScaledVector(p, h);
  const e = IK.e[(IK.i = 1 - IK.i)]; return e.copy(A).addScaledVector(d, L);
}

// ---------- the cut-out head (MiloQ's figures are drawn: a flat white oval with an even ink line, painted hair) ----------
// Head, hair, wig and beard are painted on one canvas (R units, (0,0) = head centre, +y down) and shown on a flat
// mesh cut to the painted silhouette (so the depth pass and DOF see the head's true outline, not a square). The face
// is a second layer just in front, drawn by drawStickyFace. A back canvas shows the back of the head.
const INK_T = 0.008;             // the one ink weight (metres, visible line) used on every part: canvas strokes and 3D hulls (ink 3.4: .0062 -> .008)
const HEAD_INK = 0.0148, HEAD_SWELL = 2.0;   // head outline (m) and how much thicker it gets under the chin (x)
const HS = 3.0;                  // painted canvas spans HS * R each way
const OW = 1.06, OH = 0.95, OTOP = 0.065;   // head oval half-width / half-height (R) and how much wider the top is (~1.12:1)
const RK = 1.08;                 // face frame: 1 radian of the old sphere decal = RK * R on the flat head
function ovalPt(th, g = 0) { const c = Math.cos(th), s = Math.sin(th); return [(OW + g) * (1 - OTOP * s) * c, (OH + g) * s]; }
function ovalPath(x, g = 0, n = 96) { x.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = ovalPt((i / n) * Math.PI * 2, g); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.closePath(); }
function hex(THREE, c, k = 1, toward = null, kt = 0) { const C = new THREE.Color(c); if (toward) C.lerp(new THREE.Color(toward), kt); C.multiplyScalar(k); return '#' + C.getHexString(); }

// part: 'all' (the back of the head), or one front layer: 'hb' hair behind the head, 'head' the oval, 'hf' hair cap / wig crown
// over it, 'beard'. The front layers are separate so a turned head can slide its hair one way and its face the other.
function paintHead(THREE, x, S, spec, back = false, part = 'all') {
  const on = (p) => part === 'all' || part === p;
  const R = spec._R, k = S / HS, T = INK_T / R;   // canvas px per R, ink width in R units
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.setTransform(k, 0, 0, k, S / 2, S / 2);
  x.lineJoin = 'round'; x.lineCap = 'round';
  const inkP = (fill, w = T) => { if (fill) { x.fillStyle = fill; x.fill(); } x.lineWidth = w; x.strokeStyle = INK; x.stroke(); };
  const r = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))((spec.seed || 0) * 131 + 17);
  const skin = spec.skin, shadeC = hex(THREE, skin, 0.93, '#bcc4d4', 0.4);
  const hair = spec.hair, wig = spec.wig ? hex(THREE, spec.wig, 0.86, '#9aa0ac', 0.15) : null, wigD = spec.wig ? hex(THREE, spec.wig, 0.62, '#6a7080', 0.2) : null;
  const hatLow = ['bandana', 'knit', 'beanie', 'flatcap'].includes(spec.hat);
  // painted soft shade + light pencil hatch on the side away from the key (mirrored on the back), lit side clean
  const shadeIn = (pathFn, base, sc, mir = back ? 1 : -1) => { x.save(); pathFn(); x.clip(); x.fillStyle = sc; x.fillRect(-2, -2, 4, 4);
    x.strokeStyle = 'rgba(70,74,92,.045)'; x.lineWidth = 0.012; x.beginPath(); for (let u = -2; u < 2; u += 0.055) { x.moveTo(u, 1.6); x.lineTo(u + 0.9, -1.6); } x.stroke();
    x.filter = `blur(${(S * 0.012).toFixed(1)}px)`; x.fillStyle = base; x.beginPath(); x.ellipse(-0.1 * mir, -0.08, OW * 0.99, OH * 0.97, 0, 0, 7); x.fill(); x.filter = 'none'; x.restore(); };

  // --- hair: big chunky pointed locks bursting out at the sides under the hat (behind the head) ---
  const lock = (bx, by, tx, ty, w, bend, col) => { const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), px = -dy / L * w, py = dx / L * w, mx = (bx + tx) / 2 - py * bend * 0, my = (by + ty) / 2;
    x.beginPath(); x.moveTo(bx + px, by + py); x.quadraticCurveTo(mx + px * 0.6 + bend * -dy, my + py * 0.6 + bend * dx, tx, ty); x.quadraticCurveTo(mx - px * 0.4 + bend * -dy, my - py * 0.4 + bend * dx, bx - px, by - py); x.closePath(); inkP(col); };
  const hairHi = hair ? hex(THREE, hair, 1.25, '#ffffff', 0.12) : null;
  // --- Ricks hair (george 30 Nov: no spikes): one smooth solid helmet with a clean ink line, a soft clump, a parting.
  // spec.hairStyle: 'bowl' | 'side' | 'bun' | 'bob'. Under a hat only the bob's back panel shows (Ricks: hats over hair).
  const ricksHair = spec._ricks && hair && !wig;
  if (ricksHair) { const HT = HEAD_INK / R, st = spec.hairStyle || ['bowl', 'side', 'bob', 'bun'][(spec.seed || 0) % 4], hatOn = spec.hat && spec.hat !== 'none';
    const hi = hex(THREE, hair, 1.22, '#ffffff', 0.06), arc = (g, t0, t1, n = 40) => { for (let i = 0; i <= n; i++) { const [a, b] = ovalPt(t0 + (t1 - t0) * i / n, g); x.lineTo(a, b); } };
    const ink = (w = HT) => { x.lineWidth = w; x.strokeStyle = INK; x.stroke(); };
    if (!back && on('hb') && st === 'bob') {   // long bob: a smooth panel behind the head down to the chin, flat cut
      x.beginPath(); arc(0.1, Math.PI + 0.05, 2 * Math.PI - 0.05); x.lineTo(OW + 0.13, 0.62); x.quadraticCurveTo(OW + 0.12, 0.8, OW - 0.05, 0.8); x.lineTo(-OW + 0.05, 0.8); x.quadraticCurveTo(-OW - 0.12, 0.8, -OW - 0.13, 0.62); x.closePath(); x.fillStyle = hair; x.fill(); ink(); }
    if (!back && on('hb') && st === 'bun' && !hatOn) { x.beginPath(); x.ellipse(0.05, -OH - 0.2, 0.3, 0.26, 0, 0, 7); x.fillStyle = hair; x.fill(); ink();
      x.beginPath(); x.ellipse(-0.02, -OH - 0.27, 0.13, 0.06, -0.3, 0, 7); x.fillStyle = hi; x.fill(); }
    if (!back && on('hf') && !hatOn) {
      const side = st === 'bob' ? 0.32 : st === 'bun' ? -0.15 : 0.08;   // how far down the sides the helmet comes (y, R units)
      const sa = Math.asin(Math.max(-0.99, Math.min(0.99, side / (OH + 0.07))));
      // the hairline is one smooth arch (an inset ellipse from ear to ear, highest mid-forehead) that thins to nothing at the
      // sides, like Ricks; bowl/bob get one small parting notch, the side part a raised parting with the fringe swept off it
      const yT = st === 'bun' ? -0.66 : st === 'side' ? -0.5 : -0.46, ax = OW - (st === 'bob' ? 0.06 : 0.03), ay = side - yT, yT2 = yT;
      const inner = (u) => { const ph = -u * Math.PI, xx = ax * Math.cos(ph); let yy = side + ay * Math.sin(ph);
        if (st === 'side') yy -= 0.2 * Math.exp(-(((xx - 0.3) / 0.14) ** 2)) - 0.05 * Math.max(0, -xx);   // raised parting at x .3, fringe lower on the left
        else if (st !== 'bun') yy += 0.07 * Math.exp(-(((xx - 0.12) / 0.03) ** 2));                     // one parting notch
        return [xx, yy]; };
      const hp = () => { x.beginPath(); arc(0.07, Math.PI - sa, 2 * Math.PI + sa);   // outer: just outside the head line, over the top
        for (let i = 0; i <= 60; i++) { const [a, b] = inner(i / 60); x.lineTo(a, b); }   // right ear -> over the forehead -> left ear
        x.closePath(); };
      hp(); x.fillStyle = hair; x.fill();
      // two-tone: a soft darker band inside every edge of the hair, the crown stays the base colour
      x.save(); hp(); x.clip(); x.filter = `blur(${(S * 0.008).toFixed(1)}px)`; hp(); x.lineWidth = 0.24; x.strokeStyle = hex(THREE, hair, 0.7, '#3a2a40', 0.15); x.stroke(); x.filter = 'none'; x.restore();
      hp(); ink();
      x.save(); ovalPath(x, 0.07); x.clip(); x.beginPath(); x.ellipse(-0.3, -0.78, 0.34, 0.09, -0.35, 0, 7); x.fillStyle = hi; x.globalAlpha = 0.55; x.fill(); x.restore();
      if (st === 'side') { x.beginPath(); x.moveTo(0.3, yT - 0.2); x.quadraticCurveTo(0.34, yT - 0.42, 0.28, -1.0); ink(HT * 0.55); } } }
  if (on('hb') && hair && !wig && !spec._ricks) for (const sd of [-1, 1]) { const n = back ? 4 : 3;
    for (let i = 0; i < n; i++) { const th = -0.3 * Math.PI + i * 0.13 * Math.PI + r() * 0.04, [bx, by] = ovalPt(th, -0.18), L = 0.38 + r() * 0.12, a = th + 0.25 + r() * 0.2;
      lock(sd * bx, by, sd * (bx + Math.cos(a) * L), by + Math.sin(a) * L, 0.13, sd * (0.15 + r() * 0.1), hair); } }
  if (on('hb') && wig) { const puffs = []; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) puffs.push([sd * (0.96 + 0.05 * i), -0.3 + i * 0.34, 0.25 + (i === 1 ? 0.02 : 0)]);
    if (back) puffs.push([0, -0.05, 0.85]);
    x.lineWidth = T * 2; x.strokeStyle = INK; for (const [px, py, pr] of puffs) { x.beginPath(); x.arc(px, py, pr, 0, 7); x.stroke(); }
    x.fillStyle = wig; for (const [px, py, pr] of puffs) { x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); }
    x.strokeStyle = wigD; x.lineWidth = T * 0.7; for (const [px, py, pr] of puffs) { if (pr > 0.5) continue; x.beginPath(); x.arc(px - Math.sign(px) * 0.03, py + 0.02, pr * 0.55, Math.PI * (px > 0 ? -0.2 : 0.3), Math.PI * (px > 0 ? 0.7 : 1.2)); x.stroke(); } }

  // --- the head: a slightly wide oval, pure pearly white, crisp even ink line ---
  if (on('head')) { const HT = HEAD_INK / R; ovalPath(x); x.fillStyle = skin; x.fill(); shadeIn(() => ovalPath(x), skin, shadeC); ovalPath(x); inkP(null, HT);
    // Ricks head line (match): ~2.6 % W on the sides and top, swelling to ~5 % W under the chin (outer edge grows)
    x.beginPath(); const N = 64; for (let i = 0; i <= N; i++) { const th = (i / N) * Math.PI, g = HT * 0.5 + HT * (spec.rich ? 0.7 : HEAD_SWELL) * Math.max(0, Math.sin(th) - 0.1) / 0.9, [a, b] = ovalPt(th, g); i ? x.lineTo(a, b) : x.moveTo(a, b); }
    for (let i = N; i >= 0; i--) { const [a, b] = ovalPt((i / N) * Math.PI, 0); x.lineTo(a, b); } x.closePath(); x.fillStyle = INK; x.fill(); }

  // Ricks hair on the back of the head: the whole back is hair (bob: down to the chin)
  if (spec._ricks && hair && !wig && back) { const HT = HEAD_INK / R, st = spec.hairStyle || ['bowl', 'side', 'bob', 'bun'][(spec.seed || 0) % 4];
    x.beginPath(); for (let i = 0; i <= 48; i++) { const [a, b] = ovalPt(Math.PI - 0.15 + (Math.PI + 0.3) * i / 48, 0.07); x.lineTo(a, b); }
    if (st === 'bob') { x.lineTo(OW + 0.1, 0.75); x.lineTo(-OW - 0.1, 0.75); } else for (let i = 0; i <= 24; i++) { const [a, b] = ovalPt(0.25 + (Math.PI - 0.5) * i / 24, 0.0); x.lineTo(a, b * 0.4 + 0.2); }
    x.closePath(); x.fillStyle = hair; x.fill(); x.lineWidth = HT; x.strokeStyle = INK; x.stroke(); }
  // --- hair cap painted over the top of the head (sits under the hat brim, never through it) ---
  if (on('hf') && hair && !wig && !spec._ricks) {
    if (back) { x.beginPath(); const N = 40, a0 = 0.12 * Math.PI, a1 = -1.12 * Math.PI; for (let i = 0; i <= N; i++) { const [px, py] = ovalPt(a0 + (a1 - a0) * i / N, 0.03); i ? x.lineTo(px, py) : x.moveTo(px, py); }
      const [lx] = ovalPt(a1, 0.03), [rx] = ovalPt(a0, 0.03); const m = 9; for (let i = 1; i < m; i++) { const u = lx + (rx - lx) * i / m; x.lineTo(u, 0.3 + (i % 2 ? 0.12 : 0) + r() * 0.04); } x.closePath(); inkP(hair); }
    else { const hl = hatLow ? -0.62 : -0.46; x.beginPath(); const N = 36, a0 = 1.06 * Math.PI, a1 = 1.94 * Math.PI; for (let i = 0; i <= N; i++) { const [px, py] = ovalPt(a0 + (a1 - a0) * i / N, 0.03); i ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.lineTo(0.9, hl + 0.32); x.lineTo(0.8, hl + 0.06); const m = 7; for (let i = 0; i <= m; i++) { const u = 0.72 - 1.44 * i / m; x.lineTo(u, hl + (i % 2 ? 0.1 : -0.02)); } x.lineTo(-0.8, hl + 0.06); x.lineTo(-0.9, hl + 0.32); x.closePath(); inkP(hair);
      if (!hatLow) for (let i = 0; i < 4; i++) { const u = -0.5 + i * 0.33 + (r() - 0.5) * 0.08; lock(u, hl - 0.1, u + 0.06 + (i - 1.5) * 0.06, hl + 0.26 + r() * 0.08, 0.12, (i - 1.5) * 0.1, hair); } }
  }
  if (on('hf') && wig) { // crown of the wig (under the hat), smooth wavy hairline; on the back it covers the head, with a black ribbon queue
    if (back) { x.save(); ovalPath(x, 0.02); x.fillStyle = wig; x.fill(); x.strokeStyle = wigD; x.lineWidth = T * 0.7; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, -0.2, 0.3 + i * 0.18, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke(); } x.restore(); ovalPath(x, 0.02); inkP(null);
      x.beginPath(); x.roundRect(-0.09, 0.6, 0.18, 0.62, 0.08); inkP(wig); for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * 0.14, 0.72, 0.14, 0.08, sd * 0.3, 0, 7); inkP('#1e1a22'); } }
    else { x.beginPath(); const N = 36, a0 = 1.04 * Math.PI, a1 = 1.96 * Math.PI; for (let i = 0; i <= N; i++) { const [px, py] = ovalPt(a0 + (a1 - a0) * i / N, 0.03); i ? x.lineTo(px, py) : x.moveTo(px, py); }
      for (let i = 0; i <= 8; i++) { const u = 0.95 - 1.9 * i / 8; x.quadraticCurveTo(u + 0.12, -0.56 + 0.3 * u * u, u, -0.5 + 0.34 * u * u); } x.closePath(); inkP(wig); }
  }
  // --- beard round the jaw (the mouth is drawn over it on the face layer) ---
  if (on('beard') && spec.beard && !back) { const bc = hex(THREE, spec.beard, 1.0, '#6a5a50', 0.18); x.beginPath(); const N = 30, a0 = 0.1 * Math.PI, a1 = 0.9 * Math.PI;
    for (let i = 0; i <= N; i++) { const th = a0 + (a1 - a0) * i / N, [px, py] = ovalPt(th, 0.05); const pt = Math.sin(th * 1) > 0.9 ? 0.08 * Math.max(0, Math.cos(i * 1.3)) : 0; x[i ? 'lineTo' : 'moveTo'](px, py + pt); }
    x.lineTo(-0.82, 0.3); x.quadraticCurveTo(-0.45, 0.62, 0, 0.58); x.quadraticCurveTo(0.45, 0.62, 0.82, 0.3); x.closePath(); inkP(bc);
    x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = T * 0.6; for (const u of [-0.45, -0.15, 0.15, 0.45]) { x.beginPath(); x.moveTo(u, 0.6); x.lineTo(u * 1.1, 0.85); x.stroke(); } }
  x.setTransform(1, 0, 0, 1, 0, 0);
}
// a flat mesh cut to the painted silhouette: a fan from the centre to where the canvas alpha ends on each ray (+ margin)
function cutoutGeo(THREE, cv, size, n = 96) {
  let any = false; const S = cv.width, d = cv.getContext('2d').getImageData(0, 0, S, S).data, c = S / 2, pos = [0, 0, 0], uv = [0.5, 0.5], idx = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let rr = 0;
    for (let q = c - 2; q > 2; q--) { const px = Math.round(c + dx * q), py = Math.round(c + dy * q); if (px < 0 || py < 0 || px >= S || py >= S) continue; if (d[(py * S + px) * 4 + 3] > 8) { rr = q; any = true; break; } }
    rr = Math.min(c - 1, rr + S * 0.008); const px = c + dx * rr, py = c + dy * rr;
    pos.push((px / S - 0.5) * size, (0.5 - py / S) * size, 0); uv.push(px / S, 1 - py / S); }
  if (!any) return null;
  for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + ((i + 1) % n));
  // fan winds clockwise in canvas space (+y down) = counter-clockwise in mesh space? check: we flip y, so reverse
  for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// limb tube on a quadratic curve (through hip-knee-ankle or shoulder-elbow-wrist), rebuilt in place each pose (no allocations)
function makeTube(THREE, r0, r1, rings = 11, rad = 8) {
  const N = rings * (rad + 1), P = new Float32Array(N * 3), Nn = new Float32Array(N * 3), idx = [];
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }   // outward winding (was inward: the ink hull covered the fill)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
  const p = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), tmp = new THREE.Vector3();
  function update(A, M, B, t0 = 0, t1 = 1) {   // the curve passes through M at its middle
    c.copy(M).multiplyScalar(2).addScaledVector(A, -0.5).addScaledVector(B, -0.5);
    n.set(0, 0, 1);
    for (let i = 0; i < rings; i++) { const u = t0 + (t1 - t0) * i / (rings - 1), w = 1 - u;
      p.copy(A).multiplyScalar(w * w).addScaledVector(c, 2 * w * u).addScaledVector(B, u * u);
      t.copy(c).sub(A).multiplyScalar(2 * w).addScaledVector(tmp.copy(B).sub(c), 2 * u); if (t.lengthSq() < 1e-10) t.set(0, 1, 0); t.normalize();
      n.addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-6) n.set(1, 0, 0).addScaledVector(t, -t.x); n.normalize(); b.crossVectors(t, n);
      const r = r0 + (r1 - r0) * u;
      for (let j = 0; j <= rad; j++) { const a = (j / rad) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), o = (i * (rad + 1) + j) * 3;
        const nx = n.x * ca + b.x * sa, ny = n.y * ca + b.y * sa, nz = n.z * ca + b.z * sa;
        Nn[o] = nx; Nn[o + 1] = ny; Nn[o + 2] = nz; P[o] = p.x + nx * r; P[o + 1] = p.y + ny * r; P[o + 2] = p.z + nz * r; } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  }
  return { geo: g, update };
}

// ---------- timing, talking and light helpers (module level, used by the page and by makeSticky) ----------
// [[time, expr], ...] (sorted): the entry in force at t, switching LEAD (2 f) before each time; since/from feed face()
export function seqAt(seq, t) { let i = 0; for (let k = 0; k < seq.length; k++) if (t >= seq[k][0] - LEAD) i = k;
  const on = t >= seq[i][0] - LEAD; return { expr: seq[i][1], since: on && i > 0 ? seq[i][0] - LEAD : -1e9, from: i > 0 ? seq[i - 1][1] : null }; }
// true from 2 frames before the word: use for pose changes, e.g. at(t, WT(4, 'Hats')) ? 'point' : 'idle'
export const at = (t, wordTime) => t >= wordTime - LEAD;
// voice level per frame from EP/mouth.json ({ fps, speakers: { name: [0..1 per frame] } }, written by the audio step)
export function mouthTrack(M, speaker) { const a = M && M.speakers && M.speakers[speaker]; if (!a) return null; const fps = M.fps || 30;
  return (t) => { const i = Math.round(t * fps); return i >= 0 && i < a.length ? a[i] : 0; }; }
// fallback when there is no mouth.json: a syllable-like envelope from the timeline's word times for one speaker
export function wordsTrack(words, speaker) { const W = words.filter((w) => (w.speaker || 'narrator') === speaker);
  return (t) => { for (const w of W) if (t >= w.s && t < w.e) { const n = Math.max(1, Math.round((w.e - w.s) / 0.17)), p = (t - w.s) / (w.e - w.s) * n, f = p - Math.floor(p);
      return Math.min(1, (0.35 + 0.65 * Math.sin(Math.PI * f)) * (0.8 + 0.2 * h01(Math.floor(p) + w.s * 7))); } return 0; }; }
// head tints per light preset (light 3.5: Ricks heads take the scene light; V ~.91 lit, tinted at night/golden)
export const HEAD_TINT = { day: [1, 0.97, 0.96], golden: [1, 0.85, 0.68], dawn: [1, 0.85, 0.68], night: [0.72, 0.7, 0.92], storm: [0.86, 0.88, 0.94], interior: [1, 0.95, 0.88], none: [1, 1, 1] };
// expression tints (chars 3.3): anger floods violet, fright goes pale blue
const EXPR_TINT = { angry: ['#8a5ad8', 0.3], shock: ['#c9d6ff', 0.4], fever: ['#ff6a5a', 0.38] };   // anger at 30 % keeps the head readably white (full #8a5ad8 floods it purple)
// standing poses that get the hold-and-accent idle
const LIVELY = new Set(['stop', 'nod', 'cover', 'offer', 'signPoint', 'toast', 'salute', 'attention', 'wag', 'telescope', 'lean', 'pointup', 'chin', 'idle', 'hips', 'shrug', 'point', 'sword', 'raise', 'brow', 'head', 'hold', 'slump', 'clutch', 'grab', 'sway']);
let CHAR_N = 0;

// Ricks figures wear a hat or cap or go bald (george 30 Nov): with no hat and no hair given, a seeded simple hat or none
const RICKS_HATS = ['flatcap', 'beanie', 'bowler', 'none', 'flatcap', 'beanie'];
const SIMPLE_HATS = new Set(['beanie', 'flatcap', 'bowler', 'chef', 'm1']);   // m1: ep 031 GI helmet (hats.js)
export function makeSticky(THREE, spec = {}) {
  const given = spec;
  if (given.bean !== false && given.hat === undefined && !given.hair && !given.wig) spec = { ...spec, hat: RICKS_HATS[(given.seed || 0) % RICKS_HATS.length] };
  spec = { skin: '#fbfbf8', costume: { base: '#3f5a7a' }, hat: 'none', hatC: '#2a2226', trimC: '#d9b24a', hair: null, shoe: '#1e1719', boots: null, legC: '#1a1416', ...spec };
  spec.costume = { seed: spec.seed || 3, ...spec.costume };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const add = (m, x, y, z, p = body) => { m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = false; p.add(m); return m; };
  // Ricks proportions (match round 1): head W 0.57 m (R .27), torso ~0.9 W tall, legs ~1.35 W, figure ~3.1 W tall
  const R = spec.R ?? 0.27, HIP = spec.hip ?? 0.77, TOP = spec.top ?? 1.37, HC = TOP + 0.95 * R - 0.03, FT = 0.26, FZ = 0.55, HZ = 0.055;
  const RS = R / 0.245;   // head scale vs the old build (hats scale with it)   // FT torso depth, FZ limb depth, HZ head layer in front of the torso
  const INKM = inkMaterial(THREE, INK_T, 0.6);   // one ink weight on every 3D part (world-space, like the painted head line)
  const INKL = inkMaterial(THREE, 0.0026, 0.45);   // Ricks limbs: a thin dark line round a mauve fill
  // Ricks two-tone body shading (match round 1): albedo x mix(shade, lit) by the sun term, a soft terminator and a
  // slightly darker rim; self-contained (does not need the scene lights), driven by setLight's sun direction
  const TTU = { uSunW: { value: new THREE.Vector3(0.45, 0.75, 0.5).normalize() }, uShade: { value: new THREE.Color(...(spec.shade || [0.78, 0.70, 0.88])) }, uLit: { value: new THREE.Color(...(spec.lit || [1.54, 1.47, 1.35])) }, uTint: { value: new THREE.Color(1, 1, 1) } };
  const twoTone = (o, invS = [1, 1, 1]) => { const m = new THREE.MeshBasicMaterial(o); const IS = { uInvS: { value: new THREE.Vector3(...invS) } }; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, TTU, IS);
      sh.vertexShader = 'varying vec3 vWN; varying vec3 vVN;\nuniform vec3 uInvS;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWN = normalize(mat3(modelMatrix) * (normal * uInvS)); vVN = normalize(normalMatrix * normal);');
      sh.fragmentShader = 'varying vec3 vWN; varying vec3 vVN;\nuniform vec3 uSunW, uShade, uLit, uTint;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 n = normalize(vWN); float l = dot(n, normalize(uSunW)); float k = smoothstep(-0.12, 0.22, l);
    float rim = 1.0 - abs(normalize(vVN).z); diffuseColor.rgb *= mix(uShade, uLit, k) * (1.0 - 0.22 * rim * rim * rim) * uTint; }`); };
    m.customProgramCacheKey = () => 'stickyTwoTone'; return m; };
  const inked = (m, im = INKM) => { const h = new THREE.Mesh(m.geometry, im); h.userData.noInk = h.userData.ink = true; h.castShadow = h.receiveShadow = false; h.frustumCulled = m.frustumCulled; m.add(h); return m; };
  // torso: a tunic / jacket - a tall rounded rectangle, rounded shoulders, narrowing a little to a flat hem
  // torso half-width: 0.185 = 0.71 W (chars 3.8, was 0.135 = 0.52 W); spec.bw overrides
  // Ricks bean: ~0.62 W wide, ~0.95 W tall below the head, widest low (k 1.06 at the hem, 0.82 at the shoulders), an elliptical round bottom and round shoulders
  const tw = spec.wide || 1, BW = (spec.bw ?? (spec.bean !== false ? 0.184 : 0.185)) * tw, prof = [], NP = 40, RT = 0.055, RB = 0.022, BWb = BW * 0.9, BEAN = spec.bean !== false;
  const torsoR = (y) => { const v = (y - HIP) / (TOP - HIP); let r;
    if (BEAN) { r = BW * (1.06 - 0.24 * v * v); const vb = 0.26, vt = 0.16;
      if (v < vb) r *= Math.sqrt(Math.max(0, 1 - ((vb - v) / vb) ** 2)); if (v > 1 - vt) r *= Math.sqrt(Math.max(0, 1 - ((v - 1 + vt) / vt) ** 2)); return Math.max(0.002, r); }
    r = BWb + (BW - BWb) * Math.min(1, v / 0.75);
    if (y > TOP - RT) r = r - RT + Math.sqrt(Math.max(0, RT * RT - (y - (TOP - RT)) ** 2));
    if (y < HIP + RB) r = r - RB + Math.sqrt(Math.max(0, RB * RB - (HIP + RB - y) ** 2)); return Math.max(0.002, r); };
  prof.push(new THREE.Vector2(0.002, HIP));
  for (let i = 0; i <= NP; i++) { const y = HIP + (i / NP) * (TOP - HIP); prof.push(new THREE.Vector2(torsoR(y), y)); }
  prof.push(new THREE.Vector2(0.002, TOP));
  const torsoGeo = new THREE.LatheGeometry(prof, 28);
  const ctex = costumeTex(THREE, spec.costume); ctex.wrapS = THREE.RepeatWrapping;   // bright 2-step toon: mostly self-lit colour, the sun adds one clean light step
  const step2 = grad(THREE, 'step2', [205, 255]); step2.minFilter = step2.magFilter = THREE.NearestFilter; step2.needsUpdate = true;
  const torso = inked(add(new THREE.Mesh(torsoGeo, BEAN ? twoTone({ map: ctex, color: '#ffffff' }, [1, 1, 1 / FT]) : new THREE.MeshToonMaterial({ color: '#5a5a5a', map: ctex, emissive: '#f4f4f4', emissiveMap: ctex, gradientMap: step2 })), 0, 0, 0), BEAN ? inkMaterial(THREE, 0.0125, 0.8) : INKM); torso.rotation.y = Math.PI; torso.scale.z = FT;   // Ricks bean line ~2.5 % W
  if (spec.costume.coat && spec.tails === true) { const tg = new THREE.CylinderGeometry(BW * 0.9, BW, 0.2, 24, 1, true, Math.PI * 0.62, Math.PI * 1.76);
    const tail = inked(add(new THREE.Mesh(tg, cloth(THREE, spec.costume.coat, { side: THREE.DoubleSide })), 0, HIP + 0.02, 0)); tail.scale.z = 0.76; }
  // limbs: thin dark noodles, one smooth tube each through the joints (MiloQ ~0.028 m legs incl. ink), mitten hands, small flat shoes
  const limbC = new THREE.Color(LIMB).lerp(new THREE.Color(spec.legC), 0.12);
  const flatM = (c, e = 0.8) => new THREE.MeshToonMaterial({ color: c, gradientMap: step2, emissive: c.clone().multiplyScalar(e) });
  const LIMBC = spec.limbC || (BEAN ? '#86707a' : null);   // Ricks: mauve limbs with a thin dark line
  const legM = LIMBC ? twoTone({ color: new THREE.Color(LIMBC) }) : flatM(limbC);
  const limbInk = LIMBC ? INKL : INKM, LR = LIMBC ? 1.45 : 1;   // limb radius x (Ricks ~0.042 W incl. the line)
  const tube = (r0, r1, m, im = limbInk) => { const T = makeTube(THREE, r0, r1); const me = inked(add(new THREE.Mesh(T.geo, m), 0, 0, 0), im); me.frustumCulled = false; me.children[0].frustumCulled = false; me.userData.tube = T; return me; };
  const footC = spec.boots ? new THREE.Color(spec.boots).lerp(new THREE.Color(LIMB), 0.5) : new THREE.Color(LIMB).lerp(new THREE.Color(spec.shoe), 0.4);
  const shoeM = flatM(footC, 0.45);
  // shoes: small flat-bottomed ovals (about 1.5 long : 0.9 wide : 0.55 tall), toes toward the camera, a little splayed
  const shoeG = new THREE.SphereGeometry(0.04, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.9, 0.6, 1.5);
  if (!G.shadowTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); G.shadowTex = new THREE.CanvasTexture(c); }
  const footShadow = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.2), new THREE.MeshBasicMaterial({ map: G.shadowTex, color: '#1a1420', transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.userData.noCheck = m.userData.noDepth = m.userData.noInk = true; root.add(m); return m; };
  const legs = [-1, 1].map((s) => ({ s, hip: new THREE.Vector3(s * (0.058 + (BW / tw - 0.135) * 0.16) * tw, HIP + 0.04, 0), tube: spec.trousers ? tube(spec.trousers.r0 ?? 0.06, spec.trousers.r1 ?? 0.05, twoTone({ color: new THREE.Color(spec.trousers.c) }), INKM) : tube(0.0085 * LR, 0.0078 * LR, legM),
    boot: spec.boots ? tube(0.0135 * Math.sqrt(LR), 0.012 * Math.sqrt(LR), shoeM, INKM) : null,
    shoe: inked(add(new THREE.Mesh(shoeG, shoeM), 0, 0, 0)), shadow: footShadow() }));
  const sleeveM = spec.sleeve ? cloth(THREE, spec.sleeve) : null;
  const handG = LIMBC ? new THREE.SphereGeometry(0.0165 * (spec.handR || 1), 12, 8).scale(1, 1.08, 0.8) : new THREE.SphereGeometry(0.021, 12, 8).scale(1, 1.18, 0.72);   // Ricks: tiny round hands ~0.06 W
  // shoulder caps take the costume colour right where they sit on the jacket (sampled from the painted texture)
  const capMat = (u) => { const cv = ctex.image, S = cv.width, d = cv.getContext('2d').getImageData(Math.round(u * S), Math.round(S * (1 - (1 + 0.85 * NP) / (NP + 2))), 1, 1).data;
    const c = new THREE.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace); return new THREE.MeshToonMaterial({ color: c.clone().multiplyScalar(0.35), emissive: c.clone().multiplyScalar(0.95), gradientMap: step2 }); };
  const capG = new THREE.SphereGeometry(0.028, 14, 10).scale(1.0, 0.9, 0.6);
  const arms = {}; for (const s of ['l', 'r']) { const sg = s === 'l' ? -1 : 1;
    const tb = tube(0.0068 * LR, 0.0064 * LR, legM), sl = sleeveM ? tube(spec.sleeveR ?? 0.02, (spec.sleeveR ?? 0.02) * 0.85, spec.trousers ? twoTone({ color: new THREE.Color(spec.sleeve) }) : sleeveM, INKM) : null;
    const hand = inked(add(new THREE.Mesh(handG, legM), 0, 0, 0), limbInk); const grip = new THREE.Group(); hand.add(grip);
    const shY = HIP + 0.85 * (TOP - HIP), sh = new THREE.Vector3(sg * (torsoR(shY) - 0.01), shY, 0);
    const cap = inked(add(new THREE.Mesh(capG, capMat(sg > 0 ? 0.75 : 0.25)), sh.x + sg * 0.004, sh.y, 0));   // a small rounded shoulder cap so the arm joins the jacket on purpose
    if (BEAN) cap.visible = false;   // Ricks arms come straight out of the bean's sides
    arms[s] = { tube: tb, sleeve: sl, hand, grip, sh, sg, cap }; }
  // soft elliptical contact shadow (stays flat on the ground and world-aligned; face2cam counter-turns it)
  const shadowG = new THREE.Group(); root.add(shadowG);
  { const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), new THREE.MeshBasicMaterial({ map: G.shadowTex, color: '#1a1420', transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    sm.rotation.x = -Math.PI / 2; sm.position.y = 0.01; sm.renderOrder = 1; sm.userData.noCheck = true; sm.userData.noDepth = true; sm.userData.noInk = true; shadowG.add(sm); }

  // ---------- head: painted cut-out layers (head 0, face +0.004, back -0.004; the hat sits in front of all of them) ----------
  const head = new THREE.Group(); head.position.set(0, HC, 0); body.add(head);
  const flat = new THREE.Group(); flat.position.z = HZ; head.add(flat);
  const sd = spec.seed || 0;
  const paintSpec = { ...spec, _R: R, _ricks: BEAN };
  const size = HS * R, headMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1, 1, 1).multiplyScalar(spec.glow ?? 1.0), alphaToCoverage: true, alphaTest: 0.02 });
  const mkLayer = (S, back, part, z) => { const cv = document.createElement('canvas'); cv.width = cv.height = S; paintHead(THREE, cv.getContext('2d'), S, paintSpec, back, part);
    const geo = cutoutGeo(THREE, cv, size); if (!geo) return null;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const m = add(new THREE.Mesh(geo, headMat(tex)), 0, 0, z, flat); m.userData.noInk = true; return m; };
  const hairBack = mkLayer(768, false, 'hb', -0.002), headMesh = mkLayer(1024, false, 'head', 0), hairFront = mkLayer(768, false, 'hf', 0.0015), beardM = mkLayer(768, false, 'beard', 0.0025);
  const headBack = mkLayer(512, true, 'all', -0.008); headBack.rotation.y = Math.PI;
  const FS = 1024, fc = document.createElement('canvas'); fc.width = fc.height = FS; const fx = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  // the face layer: the head oval (inset) with UVs in the face frame (1 radian = RK * R)
  const fg = (() => { const sh = new THREE.Shape(), n = 64; for (let i = 0; i <= n; i++) { const [a, b] = ovalPt((i / n) * Math.PI * 2, -0.02); i ? sh.lineTo(a * R, -b * R) : sh.moveTo(a * R, -b * R); }
    const g = new THREE.ShapeGeometry(sh, 4), p = g.attributes.position, uv = g.attributes.uv, Wf = SPAN * RK * R; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / Wf, 0.5 + p.getY(i) / Wf); return g; })();
  const decal = add(new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: ftex, transparent: true, depthWrite: false, color: new THREE.Color(1, 1, 1).multiplyScalar(spec.glow ?? 1.0) })), 0, 0, 0.004, flat);
  decal.renderOrder = 2; decal.userData.noDepth = true; decal.userData.noCheck = true; decal.position.z = 0.004;
  const faceSpec = { skin: spec.skin, brows: spec.brows || 'thick', browC: spec.browC, tache: spec.tache, tacheC: spec.tacheC || (spec.wig ? '#e8e4dc' : null), glasses: spec.glasses, stubble: spec.stubble, wig: spec.wig, smudge: spec.smudge ?? [3, 5, 8, 10, 12].includes(sd) };
  const extraFace = spec.drawExtra;   // (ctx, S) extra drawing on the face (scars, eye patch), in the old 512-unit face frame

  // ---------- hat (hats.js 3D, squashed flat, seated in front of the painted head; same ink weight as everything else).
  // The outer group sits R*0.78 above the head centre (so it can be cloned, flown, floated and stacked).
  let hat = null;
  if (spec.hat && spec.hat !== 'none') { hat = new THREE.Group(); hat.position.set(0, R * 0.78, -0.01); hat.userData.isHat = true; head.add(hat);
    const kind = spec.hat === 'cocked' ? 'tricorn' : spec.hat;
    const simple = SIMPLE_HATS.has(kind), m = makeHat(THREE, kind, { color: simple && given.hatC === undefined ? undefined : spec.hatC, trim: simple ? given.trimC : spec.trimC, plume: spec.plume, dots: spec.dots, pom: spec.pom, flat: spec.hatFlat ?? true });
    const F = HAT_FIT[kind] || HAT_FIT.tricorn, side = (sd % 2 ? 1 : -1);
    const HK = spec.hatK || (BEAN ? (HAT_RICKS[kind] || [RS, RS, RS]) : [1, 1, 1]); m.scale.set(F.s[0] * HK[0], F.s[1] * HK[1], F.s[2] * HAT_Z * HK[2]); m.position.set(0, -R * 0.78 + F.dy + (HK[3] || 0), 0.01 + HZ + (F.dz || 0)); m.rotation.set(F.rx, 0, side * F.rz); hat.add(m); hat.userData.kind = kind;
    m.traverse((o) => { if (!o.isMesh) return; o.castShadow = false; o.receiveShadow = false; if (o.userData.ink) o.material = INKM;
      // simple Ricks hats take the body's self-lit two-tone (scene-lit toon went near-black under dim presets)
      else if (simple && BEAN && o.material && o.material.emissive) { const c = o.material.emissive.clone().multiplyScalar(1 / 0.74); o.material = twoTone({ color: c, side: o.material.side }); } }); }

  // ---------- rig ----------
  const tmp = new THREE.Vector3(), mid = new THREE.Vector3(), tmpW = new THREE.Vector3(), T3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Vector3(), M2 = new THREE.Vector3();
  const THI = (HIP + 0.04 - 0.022) * 0.5 / 0.985, SHIN = THI, UP = 0.32, LO = 0.32, FOOT = 0.028;   // FOOT: the ankle sits this much lower than the pose's foot y (shoe height)
  function leg(i, foot, lift = 0) {   // foot: [x, y, z] of the ankle in body space
    const l = legs[i]; T3.set(foot[0], foot[1] - FOOT, foot[2] * FZ); const end = ik2(THREE, l.hip, T3, THI, SHIN, P3.set(0, 0, 1), mid);
    l.tube.userData.tube.update(l.hip, mid, end);
    l.shoe.position.set(end.x + l.s * 0.006, end.y - 0.02, end.z + 0.016); l.shoe.rotation.set(-lift, l.s * 0.3, 0);
    const gy = end.y + body.position.y - 0.02; l.shadow.position.set(end.x + body.position.x + l.s * 0.006, 0.006, end.z + 0.016); l.shadow.material.opacity = 0.42 * Math.max(0, 1 - gy * 5); l.shadow.rotation.z = l.s * 0.3;
    if (l.boot) l.boot.userData.tube.update(l.hip, mid, end, 0.72, 1.0);
  }
  // hand targets are written for the original body (head centre 1.60, wide torso); map them onto the lankier one
  const handY = (y) => (y < 0.9 ? y + 0.02 * Math.max(0, (y - 0.5) / 0.4) : y + 0.02 - 0.15 * Math.min(1, (y - 0.9) / 0.5));
  const armOut = BW - 0.135 * tw;   // the wider torso pushes side-held hands out by the same amount
  function arm(s, hand, pole = [0, -0.6, -0.6]) { const A = arms[s]; T3.set(hand[0] * 0.8 + Math.sign(hand[0]) * armOut * Math.min(1, Math.abs(hand[0]) / 0.2), handY(hand[1]), hand[2] * FZ); P3.set(pole[0] + A.sg * 0.45, pole[1], pole[2]).normalize();
    const end = ik2(THREE, A.sh, T3, UP, LO, P3, mid); E3.copy(end); M2.copy(mid);
    A.tube.userData.tube.update(A.sh, M2, E3); if (A.sleeve) A.sleeve.userData.tube.update(A.sh, M2, E3, 0, spec.sleeveTo ?? 0.45); A.hand.position.copy(E3);
    tmp.subVectors(E3, M2); A.hand.rotation.z = Math.atan2(tmp.x, -tmp.y) * 0.8; }
  let lastFace = '', fCur = null, fFrom = null, fT0 = 0, fLastT = null, autoTurn = 0, turnDone = NaN;
  let talkSrc = null, oneLevel = null, lvlSet = false, lastTintKey = '';
  const cid = CHAR_N++;
  // ---------- scene light on the character (light 3.5) ----------
  const glow = spec.glow ?? 1.0, lightTint = new THREE.Color(1, 1, 1), sunW = new THREE.Vector3(), blobOff = new THREE.Vector2(), qT = new THREE.Quaternion(), vT = new THREE.Vector3();
  const LU = { uSun: { value: new THREE.Vector2() }, uSide: { value: 0.13 }, uTop: { value: 0.05 }, uR: { value: R } };
  const headLayers = [hairBack, headMesh, hairFront, beardM, headBack, decal].filter(Boolean);
  for (const m of headLayers) { const mt = m.material; mt.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, LU);
      sh.vertexShader = 'varying vec2 vHP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vHP = position.xy;');
      sh.fragmentShader = 'varying vec2 vHP;\nuniform vec2 uSun; uniform float uSide, uTop, uR;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { float xn = clamp(vHP.x / (uR * 1.06), -1.0, 1.0); float g = 0.5 - 0.5 * xn * sign(uSun.x);
    diffuseColor.rgb *= (1.0 - uSide * g * abs(uSun.x)) * (1.0 + uTop * 0.5 * clamp(vHP.y / uR, -1.0, 1.0)); }`); };
    mt.customProgramCacheKey = () => 'stickyHeadLit'; }
  function updSun() { if (!sunW.lengthSq()) { LU.uSun.value.set(0, 0); return; } flat.getWorldQuaternion(qT).invert(); vT.copy(sunW).applyQuaternion(qT);
    LU.uSun.value.set(THREE.MathUtils.clamp(vT.x / Math.max(0.3, Math.hypot(vT.x, vT.z)), -1, 1), vT.y); }
  // head colour = glow x light tint (x expression tint on the skin layers), eased by face()
  const tintC = (e) => { const T = e && spec.tints !== false && EXPR_TINT[e]; return T ? new THREE.Color(1, 1, 1).lerp(new THREE.Color(T[0]), T[1]) : new THREE.Color(1, 1, 1); };
  const TC = {}, tc = (e) => (TC[e || '-'] ??= tintC(e)), tmpC = new THREE.Color();
  function exprTint(from, to, k) { const key = [from, to, k.toFixed(3), lightTint.getHexString()].join('|'); if (key === lastTintKey) return; lastTintKey = key;
    tmpC.copy(tc(from || to)).lerp(tc(to), k);
    for (const m of headLayers) { m.material.color.copy(lightTint).multiplyScalar(glow); if (m === headMesh || m === decal || m === headBack) m.material.color.multiply(tmpC); } }
  // body materials: remember the authored colour / emissive so setLight can tint them (and go two-tone with o.lit)
  const bodyMats = [], seenM = new Set(), castable = [];
  const regM = (m, col) => { if (!m || seenM.has(m) || !m.emissive) return; seenM.add(m); const base = col ? new THREE.Color(col) : m.map || m.emissiveMap ? new THREE.Color(1, 1, 1) : m.emissive.clone();
    bodyMats.push({ m, c0: m.color.clone(), e0: m.emissive.clone(), c0n: base, e0n: base }); };
  regM(torso.material); regM(legM, limbC); regM(shoeM, footC); if (sleeveM) regM(sleeveM, spec.sleeve);
  for (const s of ['l', 'r']) { regM(arms[s].cap.material); castable.push(arms[s].tube, arms[s].hand); if (arms[s].sleeve) castable.push(arms[s].sleeve); }
  for (const l of legs) { castable.push(l.tube, l.shoe); if (l.boot) castable.push(l.boot); }
  castable.push(torso);
  for (const m of [hairBack, headMesh, hairFront, beardM].filter(Boolean)) { m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.material.map, alphaTest: 0.5 }); castable.push(m); }
  // ---------- anger steam: two puffs of 10 f from the sides of the head (chars 3.3) ----------
  let puffs = null;
  function steam(on, t) { if (!on) { if (puffs) puffs.visible = false; return; }
    if (!puffs) { puffs = new THREE.Group(); head.add(puffs); const wm = new THREE.MeshBasicMaterial({ color: '#f4f2f6', transparent: true, depthWrite: false }), km = new THREE.MeshBasicMaterial({ color: INK, transparent: true, depthWrite: false });
      for (const sx of [-1, 1]) { const g = new THREE.Group(); g.userData.sx = sx; for (const [x, y, r] of [[0, 0, 0.05], [sx * 0.045, 0.03, 0.04], [-sx * 0.03, 0.045, 0.035]]) {
          const k = new THREE.Mesh(new THREE.CircleGeometry(r + INK_T * 0.8, 20), km), w = new THREE.Mesh(new THREE.CircleGeometry(r, 20), wm); k.position.set(x, y, 0); w.position.set(x, y, 0.002); g.add(k, w); }
        g.traverse((o) => { o.userData.noCheck = o.userData.noDepth = o.userData.noInk = true; }); puffs.add(g); } }
    puffs.visible = true; puffs.children.forEach((g, i) => { const per = 1.1, ph = ((((t + i * per / 2 + sd * 0.3) % per) + per) % per) / (10 / 30);   // (wrapped for negative t: priming calls use t = -1e4) const vis = ph < 1; g.visible = vis; if (!vis) return;
      const k = ease(Math.min(1, ph * 1.6)); g.position.set(g.userData.sx * R * (0.95 + 0.25 * ph), R * (0.55 + 0.5 * ph), HZ + 0.01); g.scale.setScalar(0.5 + 0.8 * k); g.children.forEach((m) => (m.material.opacity = 1)); }); }
  // ---------- hold-and-accent idle (chars 3.5): every 1.2-2.8 s (x2 for o.calm) a 5 f move to new held targets ----------
  function accent(t, calm, times) { const seed = sd * 7.3 + 3.1; let a0 = -1e9, i = -1;
    if (times && times.length) { for (let k = 0; k < times.length; k++) if (t >= times[k]) { a0 = times[k]; i = k; } }
    else { let a = h01(seed) * 1.2; i = 0; while (i < 900) { const d = (1.2 + h01(seed * 3.7 + i) * 1.6) * (calm ? 2 : 1); if (a + d > t) break; a += d; i++; } a0 = a; }
    const tgt = (j) => j < 0 ? [0, 0, 0] : [(h01(seed * 5.1 + j) < 0.3 ? 0 : (h01(seed * 2.9 + j) - 0.5) * 0.7), (h01(seed * 6.3 + j) - 0.5) * 0.16, (h01(seed * 8.7 + j) - 0.5) * 0.05];
    const A = tgt(i - 1), B = tgt(i), k = ease(Math.min(1, Math.max(0, (t - a0) * 30 / 5)));
    return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k]; }
  const ease01 = (a, b, x) => ease(Math.min(1, Math.max(0, (x - a) / (b - a))));
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // 3/4 cheat (MiloQ): turned figures slide the face across the head toward where they look, hair and wig the other way,
  // and the jacket's front a little. tu -1..1 (+ = facing the viewer's right); api.turn overrides the automatic value
  const WF = SPAN * RK * R;
  function applyTurn() { const tu = THREE.MathUtils.clamp(api.turn ?? autoTurn, -1, 1); if (Math.abs(tu - turnDone) < 1e-4) return; turnDone = tu;
    const shift = tu * 0.28 * R, rp = 1 + 0.1 * Math.abs(tu); ftex.repeat.set(rp, 1); ftex.offset.set(0.5 - rp * (0.5 + shift / WF), 0);
    if (hairBack) hairBack.position.x = -tu * 0.14 * R; if (hairFront) hairFront.position.x = -tu * 0.1 * R; if (beardM) beardM.position.x = tu * 0.16 * R;
    ctex.offset.x = -0.06 * tu; if (hat && hat.children[0] && hat.children[0].userData.isHat) hat.children[0].rotation.y = tu * 0.45; }
  const api = {
    root, body, head, arms, legs, spec, decal, R, TOP, turn: null, TTU,
    get hat() { return hat; },
    hand: (s) => arms[s].grip,
    handWorld(s, v = new THREE.Vector3()) { root.updateMatrixWorld(true); return arms[s].hand.getWorldPosition(v); },
    // detach the hat into another parent, keeping where it is in the world
    dropHat(parent) { if (!hat) return null; const h = hat; parent.attach(h); hat = null; return h; },
    putHat(h) { head.attach(h); h.position.set(0, R * 0.78 + (h.userData.dy || 0), -0.01); h.rotation.set(0, 0, 0); hat = h; },
    // the face lives on its own (deterministic from t and the seed): blinks, glances, brow lifts, mouth shifts.
    // A new expression is an instant swap hidden by a 4-frame blink (chars 3.2): pass o.since (the time it began) and
    // o.from (the one before) for frame-exact stills, or let continuous time find the change (a jump in t snaps).
    // talk: the old 0..1 flap (number) still works; with setTalk()/talkLevel() the mouth follows the voice level with
    // 4-5 shape families and nods on stressed syllables (chars 3.6).
    face(expr, t = 0, talk = 0, o = {}) { applyTurn();
      if (Array.isArray(expr)) { const q = seqAt(expr, t); expr = q.expr; o = { ...o, since: q.since, from: q.from }; }
      let since = -1e9, from = null;
      if (o.since !== undefined) { since = o.since; from = o.from || null; fCur = expr; fLastT = t; }
      else { const cont = fLastT !== null && t >= fLastT && t - fLastT < 0.25;
        if (expr !== fCur) { fFrom = cont && fCur ? fCur : null; fT0 = cont && fCur ? t : -1e9; fCur = expr; } else if (!cont) { fFrom = null; fT0 = -1e9; }
        fLastT = t; since = fT0; from = fFrom; }
      const L = liveFace(sd * 13 + 1, t + sd * 0.37); let k = 1;
      { const f = Math.floor((t - since) * 30 + 1e-6); if (from && from !== expr && f >= 0 && f < 4) { L.blink = Math.max(L.blink, BLINK[f]); if (f < 1) k = 0; } }
      L.from = k < 1 ? from : null; L.k = k;
      if (spec.rich) { L.frames = Math.floor((t - since) * 30 + 1e-6); L.from = from && from !== expr && L.frames >= 0 && L.frames < 10 ? from : null; if (!L.from) L.frames = 99;   // face2.js runs the change itself: a blink, a little overshoot, and the head squashes with it
        const q = L.from ? [0.985, 0.96, 0.95, 0.985, 1.03, 1.025, 1.01, 0.995, 1, 1][L.frames] : 1; head.scale.set(2 - q, q, 1); }
      // expression tint (anger flush, fright pale), eased over 8 f from the previous expression's tint
      { const kt = from ? ease(Math.min(1, Math.max(0, (t - since) * 30 / 8))) : 1; exprTint(from, expr, kt); }
      steam(expr === 'angry' && spec.steam !== false, t);
      // talking: level from the arg, a one-frame talkLevel(), or the setTalk() source (read 1 f ahead: the mouth leads)
      let lvl = typeof talk === 'number' && talk > 0 ? talk : 0, src = null;
      if (oneLevel !== null) { lvl = oneLevel; oneLevel = null; } else if (talkSrc) { src = talkSrc; lvl = src(t + 1 / 30); }
      const useFam = src || lvlSet; lvlSet = false;
      if (useFam && lvl > 0.05) { const fr = Math.round(t * 30), h = h01(sd * 1.3 + fr * 0.618);
        L.talkM = lvl < 0.15 ? (h < 0.5 ? 'flat' : 'small') : lvl < 0.45 ? (h < 0.55 ? 'teeth' : 'o') : (h < 0.6 ? 'talk' : 'wideO'); }
      // nods: a 4 f dip on a sharp rise in level (a stressed syllable); head tilts 0 -> .07 -> 0, body drops 8 mm, brows lift
      if (src) { const fr = Math.round(t * 30); let nod = 0;
        const onset = (n) => { const v = src(n / 30); return v > 0.6 && v - src((n - 1) / 30) > 0.35; };
        for (let j = 0; j < 4; j++) if (onset(fr - j)) { let busy = false; for (let q = 1; q <= 14; q++) if (onset(fr - j - q)) { busy = true; break; }   // at most one nod per ~0.5 s
          if (!busy) nod = [0.03, 0.07, 0.04, 0.012][j]; break; }
        if (nod) { head.rotation.x += nod; body.position.y -= 0.008 * nod / 0.07; L.lift += 0.05 * nod / 0.07; } }
      const tq = L.talkM ? Math.round(lvl * 6) : Math.round(talk * 6);
      L.turn = Math.round(THREE.MathUtils.clamp(api.turn ?? autoTurn, -1, 1) * 10) / 10;
      const key = [expr, L.from, L.frames, k, tq, L.talkM, L.turn, L.blink, L.gx.toFixed(3), L.gy.toFixed(3), L.lift.toFixed(3), L.mw.toFixed(3), F_SWEAT(expr) ? Math.floor(t * 15) : 0, spec.faceKey ? spec.faceKey(t) : ''].join('|'); if (key === lastFace) return; lastFace = key;   // spec.faceKey (ep 030 frost): redraw when it changes
      (spec.rich || drawStickyFace)(fx, FS, faceSpec, expr, t, tq / 6, L);   // spec.rich: drawRichFace from face2.js
      if (extraFace) {   // old drawExtra callbacks draw in the previous face frame (eye at S/2 + 70*S/512, 0.55*S): map that onto the new eyes
        const k = FS / SPAN, ox = FS / 2 + 70 * FS / 512, oy = 0.55 * FS, nx = FS / 2 + EX * k, ny = FS / 2 + EY * k, s = 0.8;
        fx.setTransform(s, 0, 0, s, nx - ox * s, ny - oy * s); extraFace(fx, FS, expr); fx.setTransform(1, 0, 0, 1, 0, 0); }
      ftex.needsUpdate = true; },
    // mouth level source: fn(t) -> 0..1 (see mouthTrack / wordsTrack), or null to stop
    setTalk(fn) { talkSrc = fn || null; },
    // one frame's mouth level 0..1 (call before face()/place() each frame the character speaks)
    talkLevel(x) { oneLevel = Math.max(0, Math.min(1, x)); lvlSet = true; },
    // scene light (light 3.5): preset name or [r,g,b] head tint; o.sun = world direction toward the sun (13 % side
    // gradient away from it, contact blob pushed o.blob m away, default .25 by day); o.lit = two-tone bodies for
    // tone.js lighting (colour .45, emissive tint x .55); o.cardShadow = heads and bodies cast card shadows (golden)
    setLight(preset, o = {}) { const ht = Array.isArray(preset) ? preset : HEAD_TINT[preset] || HEAD_TINT.day; lightTint.setRGB(ht[0], ht[1], ht[2]);
      if (o.sun) sunW.copy(o.sun).normalize(); else sunW.set(0, 0, 0);
      if (o.sun) TTU.uSunW.value.copy(sunW); TTU.uTint.value.copy(lightTint);
      LU.uSide.value = o.side ?? 0.13; LU.uTop.value = o.top ?? 0.05;
      const blob = o.blob ?? (preset === 'day' ? 0.25 : 0); if (o.sun && blob) { const h = Math.hypot(sunW.x, sunW.z) || 1; blobOff.set(-sunW.x / h * blob, -sunW.z / h * blob); } else blobOff.set(0, 0);
      shadowG.children[0].position.set(blobOff.x, 0.01, blobOff.y);
      for (const B of bodyMats) { if (o.lit) { B.m.color.setRGB(0.45, 0.45, 0.45).multiply(B.c0n); B.m.emissive.copy(lightTint).multiplyScalar(0.55).multiply(B.e0n); }
        else { B.m.color.copy(B.c0); B.m.emissive.copy(B.e0).multiply(lightTint); } }
      const cs = !!o.cardShadow; for (const m of castable) { m.castShadow = cs; }
      lastTintKey = ''; exprTint(null, fCur, 1); updSun(); },
    // stand at p facing ry with a pose and an expression (string or [[time, expr], ...]); standing poses hold still
    // and accent every 1.2-2.8 s (face slide +-0.35 rad, head roll +-0.08, weight shift +-0.025 m). o.calm: extras
    // (gaps x2). o.still: no accents. o.accents: [times] to accent on (e.g. stressed words). o.look scales the slide.
    place(cam, p, ry = 0, pose = 'idle', expr = 'neutral', t = 0, o = {}) { root.visible = true; root.position.copy(p);
      let roll = 0;
      if (LIVELY.has(pose) && !o.still) { const [yw, rl, sh] = accent(t, o.calm, o.accents); ry += yw * (o.look ?? 1); roll = rl;
        root.position.x += sh * Math.cos(ry); root.position.z -= sh * Math.sin(ry); }
      root.rotation.set(0, ry, 0); if (cam) api.face2cam(cam, pose === 'lie' ? 0 : (o.k2cam ?? 0.8)); if (pose === 'lie') autoTurn = o.turn ?? 0;
      api.pose(pose, t, o); head.rotation.z += roll; api.face(expr, t, o.talk || 0, o); },
    // walk from a to b between shot fractions u0..u1 (eased), facing the way it walks, legs scissoring along the
    // travel direction with planted feet; before u0 / after u1 it stands (place) facing o.ry0 / ry
    walkTo(cam, a, b, u, u0, u1, ry, pose, expr, t, o = {}) { const k = ease01(u0, u1, u), moving = u > u0 && u < u1;
      const p = a.clone().lerp(b, k), d = b.clone().sub(a);
      if (moving) { const yaw = Math.atan2(d.x, d.z); root.visible = true; root.position.copy(p); root.rotation.set(0, yaw, 0); if (cam) api.face2cam(cam);
        const dir = wrapA(yaw - root.rotation.y); api.pose(o.run ? 'run' : 'walk', t, { ...o, dir, dist: k * d.length() }); api.face(expr, t, o.talk || 0, o); }
      else api.place(cam, p, u <= u0 ? (o.ry0 ?? ry) : ry, u <= u0 ? (o.pose0 || pose) : pose, expr, t, o); },
    // billboard (the reference's figures always face the camera): turn the root's yaw toward the camera, keeping
    // (1 - k) of the character's own facing so walks and turns still read as a 3/4 cheat. A character facing more
    // than ~125 degrees away keeps its back to the camera instead. Call every frame after place()/root.rotation is set.
    face2cam(cam, k = 0.8) { const P = root.getWorldPosition(tmpW), own = root.rotation.y, to = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
      const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); let base = to, d = wrap(own - to); autoTurn = Math.sin(d); if (Math.abs(d) > 2.2) { base = to + Math.PI; d = wrap(own - base); autoTurn = 0; }
      root.rotation.y = base + d * (1 - k); applyTurn(); shadowG.rotation.y = -root.rotation.y; root.updateMatrixWorld(true); updSun(); return root.rotation.y; },
    look(cam, max = 0.7) { root.updateMatrixWorld(true); const local = root.worldToLocal(cam.position.clone()); const ang = Math.atan2(local.x, local.z);
      head.rotation.y = THREE.MathUtils.clamp(ang, -max, max) * 0.4; head.rotation.x = THREE.MathUtils.clamp(-Math.atan2(local.y - HC, Math.hypot(local.x, local.z)) * 0.2, -0.15, 0.15); },
    // poses. t in seconds. o.k = progress 0..1 for one-shot actions, o.ph = phase offset
    pose(name, t = 0, o = {}) {
      const ph = o.ph || 0, br = Math.sin(t * 2.1 + ph);
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); head.position.set(0, HC, 0); head.rotation.x = 0; head.rotation.z = 0;
      // seated: the feet go in front of the seat so the legs bend over its edge and not through it (george 28 Dec: legs cut through chairs).
      // o.edge = metres from the hips to the front edge of the seat (default 0.26; sit people near the edge of deep benches and beds)
      const sitZ = ((o.edge ?? 0.26) + 0.08) / FZ, sitY = (d) => Math.max(0.05, (o.seat ?? d) - 0.48);   // on a tall stool or couch the feet hang instead of stretching to the floor
      let fl = [-0.1, 0.05, 0.0], fr = [0.1, 0.05, 0.0], hl = [-0.28, 0.66 + br * 0.01, 0.05], hr = [0.28, 0.66 + br * 0.01, 0.05];
      body.position.y = br * 0.004; let lift = [0, 0], elbowsOut = false;
      if (name === 'walk' || name === 'run') {   // chars 3.4: scissoring legs along the travel direction, planted feet, bob lowest at contact
        const run = name === 'run', SL = o.step || (run ? 0.75 : 0.5), A = SL / 2, dir = o.dir || 0, dx = Math.sin(dir), dz = Math.cos(dir);
        const a = o.dist !== undefined ? Math.PI * o.dist / SL + ph : t * (run ? 10.4 : 8.2) * (o.speed || 1) + ph;   // 11.5 f per step in place
        const pass = Math.abs(Math.cos(a));
        body.position.y = (run ? -0.06 : -0.045) + pass * (run ? 0.09 : 0.06);              // 3.5 % H, lowest at contact
        const lean = (run ? 0.10 : 0.02) + 0.08 * (1 - pass);                              // lean cycles ~1 -> 6 deg toward travel
        body.rotation.set(lean * dz, 0, -lean * dx + Math.sin(a) * 0.035);
        for (const [i, s] of [[0, 1], [1, -1]]) { const ai = a + (i ? Math.PI : 0), c = (2 / Math.PI) * Math.asin(Math.max(-1, Math.min(1, Math.sin(ai))));   // triangle: stance foot moves at exactly -v (planted)
          const up = Math.max(0, Math.cos(ai)) * (run ? 0.16 : 0.10);
          const f3 = [s * -0.09 + c * A * dx, 0.05 + up - body.position.y, c * A * dz / FZ]; if (i === 0) fl = f3; else fr = f3; lift[i] = up * 2; }
        const sw = Math.sin(a) * (run ? 0.30 : 0.22); hl = [-0.27 - sw * dx, 0.74, -sw * dz]; hr = [0.27 + sw * dx, 0.74, sw * dz];
        head.rotation.z = Math.sin(a - 0.5) * 0.04; }
      if (name === 'jig') { const a = t * 9 + ph; fl = [-0.12, 0.05 + Math.max(0, Math.sin(a)) * 0.2, Math.max(0, Math.sin(a)) * 0.1]; fr = [0.12, 0.05 + Math.max(0, -Math.sin(a)) * 0.2, Math.max(0, -Math.sin(a)) * 0.1];
        body.position.y = Math.abs(Math.sin(a)) * 0.04; body.rotation.z = Math.sin(a * 0.5) * 0.06; hl = [-0.44, 1.5 + Math.sin(a) * 0.08, 0.06]; hr = [0.44, 1.5 - Math.sin(a) * 0.08, 0.06]; }
      if (name === 'cheer') { const a = Math.sin(t * 7 + ph); hl = [-0.56, 1.78 + a * 0.04, 0.1]; hr = [0.56, 1.78 - a * 0.04, 0.1]; body.position.y += Math.max(0, a) * 0.03; }
      if (name === 'raise') { hr = [0.38, 1.86 + Math.sin(t * 5 + ph) * 0.03, 0.16]; if (o.both) hl = [-0.38, 1.84, 0.14]; }   // something held high in the right hand (a mug, a hat, a cutlass)
      if (name === 'drink') { hr = [0.1, 1.42, 0.31]; }
      if (name === 'point') hr = [0.46, 1.34, 0.48];
      if (name === 'offer') { const k = o.k ?? 1; hl = [-0.17 - 0.2 * k, 1.12 + 0.42 * k, 0.32 - 0.08 * k]; hr = [0.17 + 0.5 * k, 1.12 + 0.78 * k, 0.3]; body.rotation.x = -0.06 * k; head.rotation.z = 0.05 * k; }   // the right hand holds something up beside the head (prop on body at ~(0.48, 1.92, 0.32) when k = 1), the left hand open, pleading
      if (name === 'signPoint') { hr = [0.46, 1.36 + Math.sin(t * 9 + ph) * 0.03, 0.48]; hl = [-0.34, 1.78, 0.16]; body.rotation.z = 0.04; }   // a placard held up in the left hand, pointing with the right
      if (name === 'wave') hr = [0.46 + Math.sin(t * 9) * 0.06, 1.76, 0.1];
      if (name === 'shrug') { hl = [-0.42, 1.18, 0.16]; hr = [0.42, 1.18, 0.16]; if (spec.bean !== false) { hl = [-0.5, 1.3, 0.2]; hr = [0.5, 1.3, 0.2]; head.rotation.z = 0.12; body.rotation.z = -0.03; head.position.y -= 0.03; } }   // Ricks: palms up, head cocked, shoulders up
      // Ricks expressive standing poses (george 30 Nov: they lean, gesture and hold props)
      if (name === 'lean') { body.rotation.x = 0.2; body.rotation.z = 0.07; body.position.z = 0.04; hl = [-0.3, 0.98, -0.02]; hr = [0.3, 0.98, -0.02]; elbowsOut = true; head.rotation.x = -0.12; fl = [-0.12, 0.05, -0.06]; fr = [0.12, 0.05, 0.04]; }   // lean in, hands on hips
      if (name === 'pointup') { hr = [0.52, 2.0 + Math.sin(t * 4 + ph) * 0.015, 0.22]; hl = [-0.24, 0.98, 0.04]; body.rotation.z = 0.05; body.rotation.x = -0.04; head.rotation.z = -0.06; }   // arm up, finger to the sky
      if (name === 'chin') { hr = [0.07, 1.5, 0.34]; hl = [0.02, 1.08, 0.3]; head.rotation.z = 0.08; body.rotation.x = 0.04; fl = [-0.1, 0.05, 0.0]; fr = [0.13, 0.05, 0.08]; }   // hand on chin, the other arm across
      if (name === 'hold') { hl = [-0.11, 1.04, 0.3]; hr = [0.11, 1.04, 0.3]; }
      if (name === 'hips') { hl = [-0.25, 0.98, 0.0]; hr = [0.25, 0.98, 0.0]; elbowsOut = spec.bean !== false; }
      if (name === 'head') { hl = [-0.275, 1.65, 0.05]; hr = [0.275, 1.65, 0.05]; }   // both hands clutching the sides of the (bare) head
      if (name === 'brow') { hr = [0.1, 1.72, 0.31]; }                              // shading the eyes from the sun
      if (name === 'grab') { const k = o.k ?? 1; hr = [0.16, 1.34 + k * 0.42, 0.26 + k * 0.28]; hl = [-0.22, 1.09, 0.28]; body.rotation.x = 0.1 * k; }
      if (name === 'throw') { const k = o.k ?? 0; const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);   // wind up over the shoulder, then fling forward
        hr = [0.3 - b * 0.06, 1.56 + a * 0.3 - b * 0.22, -0.18 * a + b * 0.62]; body.rotation.x = -0.12 * a + 0.22 * b; }
      if (name === 'clutch') { hl = [-0.08, 1.2, 0.22]; hr = [0.08, 1.23, 0.22]; body.rotation.x = 0.08; }
      if (name === 'sword') { hr = [0.34, 1.56 + Math.sin(t * 6 + ph) * 0.06, 0.34]; hl = [-0.32, 0.8, 0.05]; }
      if (name === 'climb') { const a = Math.sin(t * 6); hl = [-0.28, 1.9 + a * 0.08, 0.18]; hr = [0.28, 1.9 - a * 0.08, 0.18]; fl = [-0.09, 0.25 + a * 0.12, 0.16]; fr = [0.09, 0.25 - a * 0.12, 0.16]; }
      if (name === 'sway') { const a = Math.sin(t * 1.7 + ph); body.rotation.z = a * 0.09; body.position.x = a * 0.03; hr = [0.24, 1.42, 0.28]; hl = [-0.31, 0.78, 0.0]; }   // drunk, mug up
      if (name === 'slump') { body.rotation.x = 0.16; hl = [-0.24, 0.72, 0.1]; hr = [0.24, 0.72, 0.1]; head.rotation.x = 0.25; }
      if (name === 'sit') { body.position.y = (o.seat ?? 0.45) - HIP + 0.04; fl = [-0.11, sitY(0.45) - body.position.y, sitZ]; fr = [0.11, sitY(0.45) - body.position.y, sitZ]; }
      // ep 023 (borrowed ammo): naval and court poses
      if (name === 'telescope') { hr = [0.24, 1.6, 0.3]; hl = [0.16, 1.5, 0.42]; head.rotation.z = -0.05; body.rotation.x = -0.03; }   // spyglass to the right eye (prop in hand('r'))
      if (name === 'toast') { const k = o.k ?? 1; hr = [0.32, 1.12 + 0.66 * k, 0.24 + 0.16 * k]; hl = [-0.26, 0.98, 0.02]; elbowsOut = false; body.rotation.x = -0.05 * k; head.rotation.z = -0.04 * k; }   // cup raised to the other man
      if (name === 'salute') { hr = [0.2, 1.84, 0.22]; hl = [-0.24, 0.8, 0.02]; body.rotation.x = -0.04; }   // hand to the brim
      if (name === 'attention') { hl = [-0.25, 0.8, 0.03]; hr = [0.25, 0.8, 0.03]; body.rotation.x = -0.05; }   // chest out, arms down
      if (name === 'slam') { const k = o.k ?? 0, up = Math.sin(Math.min(1, k * 1.6) * Math.PI / 2), dn = k > 0.62 ? Math.min(1, (k - 0.62) / 0.12) : 0;   // fist up, then down on the table
        hr = [0.3, 1.18 + 0.62 * up - 0.82 * dn, 0.36]; hl = [-0.3, 1.02, 0.3]; body.rotation.x = 0.04 + 0.16 * dn; head.rotation.x = 0.08 * dn; }
      if (name === 'wag') { hr = [0.32 + Math.sin(t * 11 + ph) * 0.06, 1.56, 0.32]; hl = [-0.25, 0.98, 0.0]; head.rotation.z = Math.sin(t * 5.5 + ph) * 0.06; }   // a finger wagged: no
      if (name === 'gavel') { const k = o.k ?? 0, dn = Math.abs(Math.sin(k * Math.PI * 2)); hr = [0.28, 1.08 + 0.36 * (1 - dn), 0.36]; hl = [-0.22, 1.0, 0.3]; }   // two raps of a gavel (prop in hand('r'))
      if (name === 'kneel') { const q = o.q ?? 1; body.position.y = -0.36 * q; fl = [-0.11, 0.05 + 0.36 * q, 0.34 * q]; fr = [0.11, 0.05 + 0.39 * q, -0.38 * q]; hl = [-0.12, 0.98 - 0.36, 0.3]; hr = [0.24, 0.9 - 0.36, 0.06]; head.rotation.x = -0.06; }   // one knee down (o.q 1 -> 0 stands him up)
      if (name === 'row') { const a = t * (o.rate || 3.4) + ph, c = Math.sin(a); body.position.y = (o.seat ?? 0.42) - HIP + 0.04; body.rotation.x = 0.1 + c * 0.2;   // seated, pulling the oars
        fl = [-0.13, 0.05 - body.position.y, 0.46]; fr = [0.13, 0.05 - body.position.y, 0.46]; hl = [-0.36, 0.98 + c * 0.06, 0.36 + c * 0.26]; hr = [0.36, 0.98 + c * 0.06, 0.36 + c * 0.26]; }
      if (name === 'sitHold') { body.position.y = (o.seat ?? 0.42) - HIP + 0.04; fl = [-0.11, sitY(0.42) - body.position.y, sitZ]; fr = [0.11, sitY(0.42) - body.position.y, sitZ]; hl = [-0.11, 1.0 + body.position.y * 0.3, 0.32]; hr = [0.11, 1.0 + body.position.y * 0.3, 0.32]; }   // seated, a letter held in both hands
      // ep 027 (king monkey bite): chores, sickbed and border poses
      if (name === 'broom' || o.swing) { const a = Math.sin(t * (o.rate || 8) + ph);   // both hands on a broom handle, swung overhead and down (o.swing overlays it on walk / run)
        hr = [0.3 + a * 0.06, 1.55 + a * 0.34, 0.26]; hl = [0.06 + a * 0.04, 1.28 + a * 0.2, 0.32]; if (name === 'broom') { body.rotation.x = 0.06 - a * 0.06; head.rotation.z = a * 0.04; } }
      if (name === 'wash' || name === 'wrap') { const sd = o.side ?? -1, y = o.handY ?? 0.98, z = o.reach ?? 0.42;   // kneeling, both hands at the side (sd: -1 = his left, the viewer's left when he faces you)
        body.position.y = -0.36; fl = [-0.11, 0.05 + 0.36, 0.34]; fr = [0.11, 0.05, -0.38]; body.rotation.z = -sd * 0.08; body.rotation.x = 0.1; head.rotation.z = -sd * 0.06;
        if (name === 'wash') { const s = Math.sin(t * 10 + ph) * 0.07; hl = [sd * 0.3 + s, y, z]; hr = [sd * 0.46 + s, y - 0.02, z]; }   // scrubbing with a cloth
        else { const a = t * 8 + ph; hl = [sd * 0.36 + Math.cos(a) * 0.07, y + Math.sin(a) * 0.09, z + Math.sin(a) * 0.08]; hr = [sd * 0.36 - Math.cos(a) * 0.07, y - Math.sin(a) * 0.09, z - Math.sin(a) * 0.08]; } }   // winding a bandage round
      if (name === 'cover') { hl = [-0.07, 1.5, 0.34]; hr = [0.07, 1.47, 0.36]; body.rotation.x = 0.05; head.rotation.x = 0.04; }   // both hands over the mouth
      if (name === 'stop') { hr = [0.34, 1.62, 0.52]; hl = [-0.25, 0.98, 0.02]; elbowsOut = false; body.rotation.x = -0.05; }   // arm out, palm up: halt
      if (name === 'nod') { head.rotation.x = Math.max(0, Math.sin(t * 7 + ph)) * 0.16; hl = [-0.11, 1.04, 0.3]; hr = [0.11, 1.04, 0.3]; }   // hands folded, nodding
      if (name === 'shake') { head.rotation.z = Math.sin(t * 9 + ph) * 0.1; head.position.x = Math.sin(t * 9 + ph) * 0.025; }   // head shaken: no
      if (name === 'lie') { const a = o.lie ?? 1.25, hy = HIP + 0.04, seat = o.seat ?? 0.5;   // on his back (head toward -z, feet +z), hips o.seat above the root, propped o.lie rad back from upright
        body.rotation.x = -a; body.position.set(0, seat - hy * Math.cos(a) + br * 0.004, hy * Math.sin(a)); const LL = 0.74;   // legs flat along the mattress (bent at the hip)
        fl = [-0.1, hy - LL * Math.sin(a), LL * Math.cos(a) / FZ]; fr = [0.1, hy - LL * Math.sin(a), LL * Math.cos(a) / FZ];
        hl = [-0.14, 1.0, 0.36]; hr = [0.12, 1.04, 0.36]; head.rotation.x = o.chin ?? 0.45; if (o.toss) { const q = Math.sin(t * 2.6 + ph); head.rotation.z = q * 0.12 * o.toss; body.rotation.z = q * 0.04 * o.toss; } }
      if (o.fl) fl = o.fl; if (o.fr) fr = o.fr;
      if (o.hl) hl = o.hl; if (o.hr) hr = o.hr;
      for (const l of legs) { l.tube.visible = l.shoe.visible = l.shadow.visible = !o.tuck; if (l.boot) l.boot.visible = !o.tuck; }   // o.tuck: legs are under a sheet or inside something, so they are not drawn at all
      leg(0, fl, lift[0]); leg(1, fr, lift[1]); arm('l', hl, elbowsOut ? [-1.4, 0.1, -0.2] : undefined); arm('r', hr, elbowsOut ? [1.4, 0.1, -0.2] : undefined);   // hands on hips: elbows out
    },
  };
  api.face('neutral'); api.pose('idle');
  return api;
}
// hats are squashed front to back inside the hat group so they read drawn, like the figures (loose clones keep it)
const HAT_Z = 0.32;
// Ricks hats are small on the big head (tricorn ~1.15 W wide, crown ~0.35 W): absolute scale vs the old hats
const HAT_RICKS = { tricorn: [0.8, 0.78, 1, 0.055], captain: [0.84, 0.8, 1, 0.05], bicorn: [0.84, 0.8, 1, 0.05] };   // x, y, z scale, lift (m)
// per-hat fit inside the hat group: scale (x, y, z), drop (m), back tilt rx and side tilt rz (radians)
const HAT_FIT = {
  tricorn: { s: [1.09, 0.98, 1.08], dy: 0.005, rx: -0.03, rz: 0.08 },
  captain: { s: [1.09, 0.98, 1.08], dy: 0.005, rx: -0.03, rz: 0.06 },
  bicorn: { s: [1.09, 0.98, 1.08], dy: 0.005, rx: -0.02, rz: 0.06 },
  straw: { s: [1.09, 0.98, 1.08], dy: 0.01, rx: -0.04, rz: 0.1 },
  knit: { s: [1.1, 1.0, 1.1], dy: 0.005, rx: -0.02, rz: 0.05 },
  bandana: { s: [1.13, 1.04, 1.13], dy: 0.005, rx: -0.01, rz: 0.04 },
  beanie: { s: [1.06, 1.0, 1.06], dy: 0.0, rx: -0.03, rz: 0.04 }, flatcap: { s: [1.06, 1.0, 1.06], dy: 0.0, rx: -0.02, rz: 0.05 },
  bowler: { s: [1.04, 1.0, 1.04], dy: 0.0, rx: -0.02, rz: 0.06 }, chef: { s: [1.02, 1.0, 1.02], dy: 0.0, rx: -0.02, rz: 0.03 },
  m1: { s: [1.06, 1.0, 1.06], dy: 0.0, rx: -0.04, rz: 0.03 },
};
