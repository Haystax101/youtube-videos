// "Sticky" characters (george, 29 Nov: look exactly like @heymiloq's figures). 2D cut-outs in a 3D set: a big flat
// pearly-white oval head (painted canvas: even ink line, painted hair / wig / beard, drawn face on its own layer),
// a flat bright 2-step-toon bean torso in a detailed costume, long thin dark noodle limbs (one smooth tube each),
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
  if (c.patch) { x.fillStyle = c.patch; x.save(); x.translate(cx + 120, 300); x.rotate(0.2); x.fillRect(-30, -24, 60, 48); x.strokeStyle = 'rgba(0,0,0,.4)'; x.setLineDash([6, 5]); x.lineWidth = 3; x.strokeRect(-30, -24, 60, 48); x.restore(); }
  // collar points (the reference's shirts and coats all show them under the chin)
  const collar = c.collar || (c.coat || c.vest || c.braces ? (c.shirt || '#f6f2ea') : null);
  if (collar && !c.neckerchief) { x.fillStyle = collar; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, 6); x.lineTo(cx + s * 62, 0); x.lineTo(cx + s * 50, 64); x.closePath(); x.fill(); ink(4, 0.6); x.stroke(); } }
  if (c.neckerchief) { x.fillStyle = c.neckerchief; x.beginPath(); x.moveTo(cx - 100, 0); x.lineTo(cx + 100, 0); x.lineTo(cx, 130); x.closePath(); x.fill(); ink(4, 0.5); x.stroke(); }
  if (c.cravat) { x.fillStyle = c.cravat; x.beginPath(); x.ellipse(cx, 50, 46, 60, 0, 0, 7); x.fill(); ink(3, 0.35); x.stroke(); x.beginPath(); x.ellipse(cx, 130, 30, 44, 0, 0, 7); x.fill(); x.stroke(); }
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
  for (let i = 0; i < d.length; i += 4) { const L = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; if (L > 0.66) { const k = (0.66 + (L - 0.66) * 0.35) / L; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } }
  x.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- the face (drawn on a decal over the front of the head) ----------
// The decal spans 0.76*PI radians both ways, so the drawing below works in head angles: 1 unit = 1 radian on the
// head, (0, 0) = straight ahead on the equator, +x to the viewer's right, +y down. Big MiloQ features: solid black
// vertical oval eyes, thick short brows, a wide outlined grin with a white row of teeth, no nose.
const SPAN = 0.76 * Math.PI;
const FX = {
  neutral: { eyes: 'dot', brow: [0.0, 0.0], mouth: 'small' },
  smug: { eyes: 'lid', brow: [0.18, -0.02], browR: [-0.12, 0.05], mouth: 'smirk' },
  happy: { eyes: 'arc', brow: [-0.12, 0.05], mouth: 'smile' },
  grin: { eyes: 'dot', brow: [-0.2, 0.04], mouth: 'grin' },
  worried: { eyes: 'dot', brow: [-0.42, 0.05], mouth: 'wobble', sweat: true },
  shock: { eyes: 'wide', brow: [-0.15, 0.1], mouth: 'o' },
  surprised: { eyes: 'wide', brow: [-0.1, 0.08], mouth: 'small' },
  sad: { eyes: 'dot', brow: [-0.45, 0.02], mouth: 'frown' },
  angry: { eyes: 'dot', brow: [0.5, -0.04], mouth: 'grit' },
  focus: { eyes: 'lid', brow: [0.28, -0.03], mouth: 'flat' },
  sleepy: { eyes: 'closed', brow: [0.0, -0.02], mouth: 'flat' },
  pain: { eyes: 'squeeze', brow: [-0.45, 0.02], mouth: 'grit' },
  kind: { eyes: 'arc', brow: [-0.25, 0.04], mouth: 'smile' },
};
const EX = 0.32, EY = -0.04, MY = 0.27;   // eye x offset, eye height, mouth height (radians)
export function drawStickyFace(x, S, spec, expr, t = 0, talk = 0) {
  const F = FX[expr] || FX.neutral, k = S / SPAN;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.setTransform(k, 0, 0, k, S / 2, S / 2);
  x.lineCap = 'round'; x.lineJoin = 'round';
  const P = (path, fill, lw, col = INK) => { x.beginPath(); path(); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = col; x.stroke(); } };
  // dirt smudge / soft grey cheek (the reference's rookie)
  if (spec.smudge) { const g = x.createRadialGradient(0.5, 0.1, 0, 0.5, 0.1, 0.11); g.addColorStop(0, 'rgba(70,66,74,.55)'); g.addColorStop(0.6, 'rgba(90,86,94,.3)'); g.addColorStop(1, 'rgba(90,86,94,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(0.5, 0.1, 0.13, 0.1, 0, 0, 7); x.fill(); }
  if (spec.stubble) { for (let i = 0; i < 260; i++) { const h1 = Math.sin(i * 12.9898) * 43758.5453, h2 = Math.sin(i * 78.233) * 12345.678; const a = (h1 - Math.floor(h1)) * 6.283, r = Math.sqrt(h2 - Math.floor(h2)); const px = Math.cos(a) * r * 0.42, py = MY + 0.12 + Math.sin(a) * r * 0.2; if (py < MY - 0.02) continue; x.fillStyle = 'rgba(60,50,56,.28)'; x.fillRect(px, py, 0.009, 0.009); } }
  const blink = (t % 3.7) < 0.09 && F.eyes === 'dot';
  for (const d of [-1, 1]) {
    const ex = d * EX, ey = EY, e = blink ? 'closed' : F.eyes;
    if (e === 'dot') P(() => x.ellipse(ex, ey, 0.07, 0.104, 0, 0, 7), INK);
    else if (e === 'wide') { P(() => x.ellipse(ex, ey - 0.01, 0.085, 0.11, 0, 0, 7), '#ffffff', 0.02); P(() => x.ellipse(ex + d * -0.01, ey + 0.005, 0.034, 0.044, 0, 0, 7), INK); }
    else if (e === 'lid') {   // heavy-lidded: an almond with the pupil tucked under a thick upper lid
      P(() => { x.moveTo(ex - 0.13, ey - 0.01); x.quadraticCurveTo(ex, ey + 0.13, ex + 0.13, ey - 0.01); }, '#ffffff', 0.02);
      x.save(); x.beginPath(); x.rect(ex - 0.12, ey, 0.24, 0.12); x.clip(); P(() => x.ellipse(ex - d * 0.02, ey + 0.015, 0.058, 0.066, 0, 0, 7), INK); x.restore();
      P(() => { x.moveTo(ex - 0.145, ey + 0.0); x.quadraticCurveTo(ex, ey - 0.04, ex + 0.145, ey + 0.0); }, null, 0.038);
    }
    else if (e === 'arc') P(() => { x.moveTo(ex - 0.075, ey + 0.03); x.quadraticCurveTo(ex, ey - 0.085, ex + 0.075, ey + 0.03); }, null, 0.034);
    else if (e === 'closed') P(() => { x.moveTo(ex - 0.075, ey); x.quadraticCurveTo(ex, ey + 0.05, ex + 0.075, ey); }, null, 0.03);
    else if (e === 'squeeze') P(() => { x.moveTo(ex - d * 0.075, ey - 0.05); x.lineTo(ex + d * 0.04, ey); x.lineTo(ex - d * 0.075, ey + 0.05); }, null, 0.03);
    // brows: [tilt (+ = inner end down, cross), lift]; browR overrides the right brow (one raised for smug)
    const [tilt, lift] = d > 0 && F.browR ? F.browR : F.brow, by = ey - 0.2 - lift;
    x.save(); x.translate(ex, by); x.rotate(-d * tilt);
    if (spec.wig || spec.brows === 'bushy') P(() => { x.moveTo(-0.11, 0.02); x.quadraticCurveTo(0, -0.08, 0.11, 0.02); x.quadraticCurveTo(0, -0.01, -0.11, 0.02); }, spec.browC || '#eeebe6', 0.016);
    else P(() => { x.moveTo(-0.09, 0.018); x.quadraticCurveTo(0, -0.03, 0.09, 0.018); }, null, spec.brows === 'thin' ? 0.028 : 0.046, spec.browC || INK);
    x.restore();
  }
  if (spec.glasses) { x.lineWidth = 0.018; x.strokeStyle = '#3a2a1e'; for (const d of [-1, 1]) { x.beginPath(); x.arc(d * EX, EY, 0.125, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(-EX + 0.125, EY); x.quadraticCurveTo(0, EY - 0.04, EX - 0.125, EY); x.stroke(); }
  const my = MY, m = talk > 0.05 ? 'talk' : F.mouth;
  if (m === 'talk') { const hh = 0.05 + 0.15 * talk, hw = 0.16 + 0.05 * talk, mp = () => { x.moveTo(-hw, my - 0.02); x.quadraticCurveTo(0, my - 0.04, hw, my - 0.02); x.quadraticCurveTo(hw * 0.9, my + hh, 0, my + hh); x.quadraticCurveTo(-hw * 0.9, my + hh, -hw, my - 0.02); x.closePath(); };
    P(mp, '#4a1a22'); x.save(); x.beginPath(); mp(); x.clip(); x.fillStyle = '#ffffff'; x.fillRect(-hw, my - 0.06, hw * 2, 0.065); x.fillStyle = '#e0687c'; x.beginPath(); x.ellipse(0, my + hh, hw * 0.6, 0.05, 0, 0, 7); x.fill(); x.restore(); P(mp, null, 0.022); }
  if (m === 'small') P(() => { x.moveTo(-0.06, my); x.quadraticCurveTo(0, my + 0.03, 0.06, my); }, null, 0.022);
  if (m === 'smile') P(() => { x.moveTo(-0.18, my - 0.035); x.quadraticCurveTo(0, my + 0.12, 0.18, my - 0.035); }, null, 0.026);
  if (m === 'smirk') P(() => { x.moveTo(-0.12, my + 0.02); x.quadraticCurveTo(0.04, my + 0.06, 0.16, my - 0.035); }, null, 0.026);
  if (m === 'flat') P(() => { x.moveTo(-0.07, my + 0.01); x.lineTo(0.07, my + 0.005); }, null, 0.022);
  if (m === 'frown') P(() => { x.moveTo(-0.1, my + 0.05); x.quadraticCurveTo(0, my - 0.03, 0.1, my + 0.05); }, null, 0.024);
  if (m === 'wobble') P(() => { x.moveTo(-0.11, my + 0.02); for (let i = 1; i <= 6; i++) x.lineTo(-0.11 + i * 0.0367, my + (i % 2 ? -0.012 : 0.02)); }, null, 0.02);
  if (m === 'o') { P(() => x.ellipse(0, my + 0.03, 0.06, 0.08, 0, 0, 7), '#4a1a22', 0.022); x.save(); x.beginPath(); x.ellipse(0, my + 0.03, 0.06, 0.08, 0, 0, 7); x.clip(); P(() => x.ellipse(0, my + 0.1, 0.04, 0.03, 0, 0, 7), '#e0687c'); x.restore(); P(() => x.ellipse(0, my + 0.03, 0.06, 0.08, 0, 0, 7), null, 0.022); }
  if (m === 'grin') {   // the reference's big D grin: a white row of teeth with tooth lines, dark sliver below, inked
    const mp = () => { x.moveTo(-0.28, my - 0.05); x.quadraticCurveTo(0, my - 0.0, 0.28, my - 0.05); x.quadraticCurveTo(0.24, my + 0.17, 0, my + 0.18); x.quadraticCurveTo(-0.24, my + 0.17, -0.28, my - 0.05); x.closePath(); };
    P(mp, '#4a1a22'); x.save(); x.beginPath(); mp(); x.clip(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-0.3, my - 0.07); x.lineTo(0.3, my - 0.07); x.lineTo(0.3, my + 0.07); x.quadraticCurveTo(0, my + 0.14, -0.3, my + 0.07); x.fill();
    x.lineWidth = 0.012; x.strokeStyle = INK; x.beginPath(); for (const tx of [-0.17, -0.06, 0.06, 0.17]) { x.moveTo(tx, my - 0.03); x.lineTo(tx, my + 0.1 - Math.abs(tx) * 0.2); } x.moveTo(-0.27, my + 0.07); x.quadraticCurveTo(0, my + 0.14, 0.27, my + 0.07); x.stroke(); x.restore(); P(mp, null, 0.024); }
  if (m === 'grit') { P(() => x.roundRect(-0.12, my - 0.03, 0.24, 0.09, 0.03), '#ffffff', 0.022); P(() => { x.moveTo(-0.12, my + 0.015); x.lineTo(0.12, my + 0.015); for (const xx of [-0.06, 0, 0.06]) { x.moveTo(xx, my - 0.03); x.lineTo(xx, my + 0.06); } }, null, 0.01); }
  if (spec.tache) { x.fillStyle = spec.tacheC || '#3b2a22'; const ty = my - 0.06; x.beginPath(); x.moveTo(0, ty - 0.05);
    x.bezierCurveTo(-0.08, ty - 0.08, -0.2, ty - 0.06, -0.27, ty - 0.1); x.bezierCurveTo(-0.26, ty + 0.0, -0.14, ty + 0.03, -0.05, ty + 0.0); x.quadraticCurveTo(0, ty - 0.02, 0.05, ty + 0.0);
    x.bezierCurveTo(0.14, ty + 0.03, 0.26, ty + 0.0, 0.27, ty - 0.1); x.bezierCurveTo(0.2, ty - 0.06, 0.08, ty - 0.08, 0, ty - 0.05); x.fill(); x.lineWidth = 0.016; x.strokeStyle = INK; x.stroke(); }
  if (F.sweat) { const sy = EY - 0.3 + ((t * 0.12) % 0.1); P(() => { x.moveTo(0.58, sy - 0.07); x.quadraticCurveTo(0.63, sy, 0.58, sy + 0.025); x.quadraticCurveTo(0.53, sy, 0.58, sy - 0.07); }, '#9fd3f5', 0.012); }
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
const INK_T = 0.0062;            // the one ink weight (metres, visible line) used on every part: canvas strokes and 3D hulls
const HS = 3.0;                  // painted canvas spans HS * R each way
const OW = 1.06, OH = 0.95, OTOP = 0.065;   // head oval half-width / half-height (R) and how much wider the top is (~1.12:1)
const RK = 1.08;                 // face frame: 1 radian of the old sphere decal = RK * R on the flat head
function ovalPt(th, g = 0) { const c = Math.cos(th), s = Math.sin(th); return [(OW + g) * (1 - OTOP * s) * c, (OH + g) * s]; }
function ovalPath(x, g = 0, n = 96) { x.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = ovalPt((i / n) * Math.PI * 2, g); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.closePath(); }
function hex(THREE, c, k = 1, toward = null, kt = 0) { const C = new THREE.Color(c); if (toward) C.lerp(new THREE.Color(toward), kt); C.multiplyScalar(k); return '#' + C.getHexString(); }

function paintHead(THREE, x, S, spec, back = false) {
  const R = spec._R, k = S / HS, T = INK_T / R;   // canvas px per R, ink width in R units
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.setTransform(k, 0, 0, k, S / 2, S / 2);
  x.lineJoin = 'round'; x.lineCap = 'round';
  const inkP = (fill, w = T) => { if (fill) { x.fillStyle = fill; x.fill(); } x.lineWidth = w; x.strokeStyle = INK; x.stroke(); };
  const r = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))((spec.seed || 0) * 131 + 17);
  const skin = spec.skin, shadeC = hex(THREE, skin, 0.93, '#bcc4d4', 0.4);
  const hair = spec.hair, wig = spec.wig ? hex(THREE, spec.wig, 0.86, '#9aa0ac', 0.15) : null, wigD = spec.wig ? hex(THREE, spec.wig, 0.62, '#6a7080', 0.2) : null;
  const hatLow = ['bandana', 'knit'].includes(spec.hat);
  // painted soft shade + light pencil hatch on the side away from the key (mirrored on the back), lit side clean
  const shadeIn = (pathFn, base, sc, mir = back ? 1 : -1) => { x.save(); pathFn(); x.clip(); x.fillStyle = sc; x.fillRect(-2, -2, 4, 4);
    x.strokeStyle = 'rgba(70,74,92,.045)'; x.lineWidth = 0.012; x.beginPath(); for (let u = -2; u < 2; u += 0.055) { x.moveTo(u, 1.6); x.lineTo(u + 0.9, -1.6); } x.stroke();
    x.filter = `blur(${(S * 0.012).toFixed(1)}px)`; x.fillStyle = base; x.beginPath(); x.ellipse(-0.1 * mir, -0.08, OW * 0.99, OH * 0.97, 0, 0, 7); x.fill(); x.filter = 'none'; x.restore(); };

  // --- hair: big chunky pointed locks bursting out at the sides under the hat (behind the head) ---
  const lock = (bx, by, tx, ty, w, bend, col) => { const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), px = -dy / L * w, py = dx / L * w, mx = (bx + tx) / 2 - py * bend * 0, my = (by + ty) / 2;
    x.beginPath(); x.moveTo(bx + px, by + py); x.quadraticCurveTo(mx + px * 0.6 + bend * -dy, my + py * 0.6 + bend * dx, tx, ty); x.quadraticCurveTo(mx - px * 0.4 + bend * -dy, my - py * 0.4 + bend * dx, bx - px, by - py); x.closePath(); inkP(col); };
  const hairHi = hair ? hex(THREE, hair, 1.25, '#ffffff', 0.12) : null;
  if (hair && !wig) for (const sd of [-1, 1]) { const n = back ? 4 : 3;
    for (let i = 0; i < n; i++) { const th = -0.3 * Math.PI + i * 0.13 * Math.PI + r() * 0.04, [bx, by] = ovalPt(th, -0.18), L = 0.38 + r() * 0.12, a = th + 0.25 + r() * 0.2;
      lock(sd * bx, by, sd * (bx + Math.cos(a) * L), by + Math.sin(a) * L, 0.13, sd * (0.15 + r() * 0.1), hair); } }
  if (wig) { const puffs = []; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) puffs.push([sd * (0.96 + 0.05 * i), -0.3 + i * 0.34, 0.25 + (i === 1 ? 0.02 : 0)]);
    if (back) puffs.push([0, -0.05, 0.85]);
    x.lineWidth = T * 2; x.strokeStyle = INK; for (const [px, py, pr] of puffs) { x.beginPath(); x.arc(px, py, pr, 0, 7); x.stroke(); }
    x.fillStyle = wig; for (const [px, py, pr] of puffs) { x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); }
    x.strokeStyle = wigD; x.lineWidth = T * 0.7; for (const [px, py, pr] of puffs) { if (pr > 0.5) continue; x.beginPath(); x.arc(px - Math.sign(px) * 0.03, py + 0.02, pr * 0.55, Math.PI * (px > 0 ? -0.2 : 0.3), Math.PI * (px > 0 ? 0.7 : 1.2)); x.stroke(); } }

  // --- the head: a slightly wide oval, pure pearly white, crisp even ink line ---
  ovalPath(x); x.fillStyle = skin; x.fill(); shadeIn(() => ovalPath(x), skin, shadeC); ovalPath(x); inkP(null);

  // --- hair cap painted over the top of the head (sits under the hat brim, never through it) ---
  if (hair && !wig) {
    if (back) { x.beginPath(); const N = 40, a0 = 0.12 * Math.PI, a1 = -1.12 * Math.PI; for (let i = 0; i <= N; i++) { const [px, py] = ovalPt(a0 + (a1 - a0) * i / N, 0.03); i ? x.lineTo(px, py) : x.moveTo(px, py); }
      const [lx] = ovalPt(a1, 0.03), [rx] = ovalPt(a0, 0.03); const m = 9; for (let i = 1; i < m; i++) { const u = lx + (rx - lx) * i / m; x.lineTo(u, 0.3 + (i % 2 ? 0.12 : 0) + r() * 0.04); } x.closePath(); inkP(hair); }
    else { const hl = hatLow ? -0.62 : -0.46; x.beginPath(); const N = 36, a0 = 1.06 * Math.PI, a1 = 1.94 * Math.PI; for (let i = 0; i <= N; i++) { const [px, py] = ovalPt(a0 + (a1 - a0) * i / N, 0.03); i ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.lineTo(0.9, hl + 0.32); x.lineTo(0.8, hl + 0.06); const m = 7; for (let i = 0; i <= m; i++) { const u = 0.72 - 1.44 * i / m; x.lineTo(u, hl + (i % 2 ? 0.1 : -0.02)); } x.lineTo(-0.8, hl + 0.06); x.lineTo(-0.9, hl + 0.32); x.closePath(); inkP(hair);
      if (!hatLow) for (let i = 0; i < 4; i++) { const u = -0.5 + i * 0.33 + (r() - 0.5) * 0.08; lock(u, hl - 0.1, u + 0.06 + (i - 1.5) * 0.06, hl + 0.26 + r() * 0.08, 0.12, (i - 1.5) * 0.1, hair); } }
  }
  if (wig) { // crown of the wig (under the hat), smooth wavy hairline; on the back it covers the head, with a black ribbon queue
    if (back) { x.save(); ovalPath(x, 0.02); x.fillStyle = wig; x.fill(); x.strokeStyle = wigD; x.lineWidth = T * 0.7; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, -0.2, 0.3 + i * 0.18, 0.25 * Math.PI, 0.75 * Math.PI); x.stroke(); } x.restore(); ovalPath(x, 0.02); inkP(null);
      x.beginPath(); x.roundRect(-0.09, 0.6, 0.18, 0.62, 0.08); inkP(wig); for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * 0.14, 0.72, 0.14, 0.08, sd * 0.3, 0, 7); inkP('#1e1a22'); } }
    else { x.beginPath(); const N = 36, a0 = 1.04 * Math.PI, a1 = 1.96 * Math.PI; for (let i = 0; i <= N; i++) { const [px, py] = ovalPt(a0 + (a1 - a0) * i / N, 0.03); i ? x.lineTo(px, py) : x.moveTo(px, py); }
      for (let i = 0; i <= 8; i++) { const u = 0.95 - 1.9 * i / 8; x.quadraticCurveTo(u + 0.12, -0.5, u, -0.46 - 0.05 * Math.cos(u * 1.5)); } x.closePath(); inkP(wig); }
  }
  // --- beard round the jaw (the mouth is drawn over it on the face layer) ---
  if (spec.beard && !back) { const bc = hex(THREE, spec.beard, 1.0, '#6a5a50', 0.18); x.beginPath(); const N = 30, a0 = 0.1 * Math.PI, a1 = 0.9 * Math.PI;
    for (let i = 0; i <= N; i++) { const th = a0 + (a1 - a0) * i / N, [px, py] = ovalPt(th, 0.05); const pt = Math.sin(th * 1) > 0.9 ? 0.08 * Math.max(0, Math.cos(i * 1.3)) : 0; x[i ? 'lineTo' : 'moveTo'](px, py + pt); }
    x.lineTo(-0.82, 0.3); x.quadraticCurveTo(-0.45, 0.62, 0, 0.58); x.quadraticCurveTo(0.45, 0.62, 0.82, 0.3); x.closePath(); inkP(bc);
    x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = T * 0.6; for (const u of [-0.45, -0.15, 0.15, 0.45]) { x.beginPath(); x.moveTo(u, 0.6); x.lineTo(u * 1.1, 0.85); x.stroke(); } }
  x.setTransform(1, 0, 0, 1, 0, 0);
}
// a flat mesh cut to the painted silhouette: a fan from the centre to where the canvas alpha ends on each ray (+ margin)
function cutoutGeo(THREE, cv, size, n = 96) {
  const S = cv.width, d = cv.getContext('2d').getImageData(0, 0, S, S).data, c = S / 2, pos = [0, 0, 0], uv = [0.5, 0.5], idx = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let rr = 0;
    for (let q = c - 2; q > 2; q--) { const px = Math.round(c + dx * q), py = Math.round(c + dy * q); if (px < 0 || py < 0 || px >= S || py >= S) continue; if (d[(py * S + px) * 4 + 3] > 8) { rr = q; break; } }
    rr = Math.min(c - 1, rr + S * 0.008); const px = c + dx * rr, py = c + dy * rr;
    pos.push((px / S - 0.5) * size, (0.5 - py / S) * size, 0); uv.push(px / S, 1 - py / S); }
  for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + ((i + 1) % n));
  // fan winds clockwise in canvas space (+y down) = counter-clockwise in mesh space? check: we flip y, so reverse
  for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// limb tube on a quadratic curve (through hip-knee-ankle or shoulder-elbow-wrist), rebuilt in place each pose (no allocations)
function makeTube(THREE, r0, r1, rings = 11, rad = 8) {
  const N = rings * (rad + 1), P = new Float32Array(N * 3), Nn = new Float32Array(N * 3), idx = [];
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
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

export function makeSticky(THREE, spec = {}) {
  spec = { skin: '#fbfbf8', costume: { base: '#3f5a7a' }, hat: 'none', hatC: '#2a2226', trimC: '#d9b24a', hair: null, shoe: '#1e1719', boots: null, legC: '#1a1416', ...spec };
  spec.costume = { seed: spec.seed || 3, ...spec.costume };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const add = (m, x, y, z, p = body) => { m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = false; p.add(m); return m; };
  const R = 0.245, HIP = 0.74, TOP = 1.42, HC = TOP + 0.18, FT = 0.26, FZ = 0.55, HZ = 0.055;   // FT torso depth, FZ limb depth, HZ head layer in front of the torso
  const INKM = inkMaterial(THREE, INK_T, 0.6);   // one ink weight on every 3D part (world-space, like the painted head line)
  const inked = (m) => { const h = new THREE.Mesh(m.geometry, INKM); h.userData.noInk = h.userData.ink = true; h.castShadow = h.receiveShadow = false; h.frustumCulled = m.frustumCulled; m.add(h); return m; };
  // torso: a rounded bean (flat-ish front, full rounded bottom, softer shoulders), a little under head width
  const tw = spec.wide || 1, BW = 0.196 * tw, prof = [], NP = 26, cb = 0.22, ct = 0.14;
  for (let i = 0; i <= NP; i++) { const v = i / NP, y = HIP + v * (TOP - HIP);
    let r = BW * (1 - 0.17 * v * v);   // pear: fuller low down
    if (v < cb) r *= Math.sqrt(Math.max(0, 1 - ((cb - v) / cb) ** 2));
    if (v > 1 - ct) r *= Math.sqrt(Math.max(0, 1 - ((v - (1 - ct)) / ct) ** 2));
    prof.push(new THREE.Vector2(Math.max(0.002, r), y)); }
  const torsoGeo = new THREE.LatheGeometry(prof, 28);
  const ctex = costumeTex(THREE, spec.costume);   // bright 2-step toon: mostly self-lit colour, the sun adds one clean light step
  const step2 = grad(THREE, 'step2', [205, 255]); step2.minFilter = step2.magFilter = THREE.NearestFilter; step2.needsUpdate = true;
  const torso = inked(add(new THREE.Mesh(torsoGeo, new THREE.MeshToonMaterial({ color: '#5a5a5a', map: ctex, emissive: '#f4f4f4', emissiveMap: ctex, gradientMap: step2 })), 0, 0, 0)); torso.rotation.y = Math.PI; torso.scale.z = FT;
  if (spec.costume.coat && spec.tails === true) { const tg = new THREE.CylinderGeometry(BW * 0.9, BW, 0.2, 24, 1, true, Math.PI * 0.62, Math.PI * 1.76);
    const tail = inked(add(new THREE.Mesh(tg, cloth(THREE, spec.costume.coat, { side: THREE.DoubleSide })), 0, HIP + 0.02, 0)); tail.scale.z = 0.76; }
  // limbs: thin dark noodles, one smooth tube each through the joints (MiloQ ~0.028 m legs incl. ink), mitten hands, small flat shoes
  const limbC = new THREE.Color(LIMB).lerp(new THREE.Color(spec.legC), 0.12);
  const flatM = (c, e = 0.8) => new THREE.MeshToonMaterial({ color: c, gradientMap: step2, emissive: c.clone().multiplyScalar(e) });
  const legM = flatM(limbC);
  const tube = (r0, r1, m) => { const T = makeTube(THREE, r0, r1); const me = inked(add(new THREE.Mesh(T.geo, m), 0, 0, 0)); me.frustumCulled = false; me.children[0].frustumCulled = false; me.userData.tube = T; return me; };
  const footC = spec.boots ? new THREE.Color(spec.boots).lerp(new THREE.Color(LIMB), 0.5) : new THREE.Color(LIMB).lerp(new THREE.Color(spec.shoe), 0.4);
  const shoeM = flatM(footC, 0.45);
  const legs = [-1, 1].map((s) => ({ s, hip: new THREE.Vector3(s * 0.075 * tw, HIP + 0.05, 0), tube: tube(0.0085, 0.0075, legM),
    boot: spec.boots ? tube(0.0135, 0.012, shoeM) : null,
    shoe: inked(add(new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.72, 0.5, 1.25), shoeM), 0, 0, 0)) }));
  const sleeveM = spec.sleeve ? cloth(THREE, spec.sleeve) : null;
  const handG = new THREE.SphereGeometry(0.021, 12, 8).scale(1, 1.18, 0.72);
  const arms = {}; for (const s of ['l', 'r']) { const sg = s === 'l' ? -1 : 1;
    const tb = tube(0.0068, 0.0062, legM), sl = sleeveM ? tube(0.02, 0.017, sleeveM) : null;
    const hand = inked(add(new THREE.Mesh(handG, legM), 0, 0, 0)); const grip = new THREE.Group(); hand.add(grip);
    arms[s] = { tube: tb, sleeve: sl, hand, grip, sh: new THREE.Vector3(sg * 0.145 * tw, TOP - 0.16, 0), sg }; }
  // soft elliptical contact shadow (stays flat on the ground and world-aligned; face2cam counter-turns it)
  const shadowG = new THREE.Group(); root.add(shadowG);
  { if (!G.shadowTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); G.shadowTex = new THREE.CanvasTexture(c); }
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), new THREE.MeshBasicMaterial({ map: G.shadowTex, color: '#1a1420', transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    sm.rotation.x = -Math.PI / 2; sm.position.y = 0.01; sm.renderOrder = 1; sm.userData.noCheck = true; sm.userData.noDepth = true; sm.userData.noInk = true; shadowG.add(sm); }

  // ---------- head: painted cut-out layers (head 0, face +0.004, back -0.004; the hat sits in front of all of them) ----------
  const head = new THREE.Group(); head.position.set(0, HC, 0); body.add(head);
  const flat = new THREE.Group(); flat.position.z = HZ; head.add(flat);
  const sd = spec.seed || 0;
  const paintSpec = { ...spec, _R: R };
  const size = HS * R, headMat = (tex) => new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1, 1, 1).multiplyScalar(spec.glow ?? 1.0), alphaToCoverage: true, alphaTest: 0.02 });
  const mkLayer = (S, back) => { const cv = document.createElement('canvas'); cv.width = cv.height = S; paintHead(THREE, cv.getContext('2d'), S, paintSpec, back);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const m = new THREE.Mesh(cutoutGeo(THREE, cv, size), headMat(tex)); m.userData.noInk = true; return m; };
  const headMesh = add(mkLayer(1024, false), 0, 0, 0, flat);
  const headBack = add(mkLayer(512, true), 0, 0, -0.008, flat); headBack.rotation.y = Math.PI;
  const FS = 1024, fc = document.createElement('canvas'); fc.width = fc.height = FS; const fx = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  // the face layer: the head oval (inset) with UVs in the face frame (1 radian = RK * R)
  const fg = (() => { const sh = new THREE.Shape(), n = 64; for (let i = 0; i <= n; i++) { const [a, b] = ovalPt((i / n) * Math.PI * 2, -0.02); i ? sh.lineTo(a * R, -b * R) : sh.moveTo(a * R, -b * R); }
    const g = new THREE.ShapeGeometry(sh, 4), p = g.attributes.position, uv = g.attributes.uv, Wf = SPAN * RK * R; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / Wf, 0.5 + p.getY(i) / Wf); return g; })();
  const decal = add(new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: ftex, transparent: true, depthWrite: false, color: new THREE.Color(1, 1, 1).multiplyScalar(spec.glow ?? 1.0) })), 0, 0, 0.004, flat);
  decal.renderOrder = 2; decal.userData.noDepth = true; decal.userData.noCheck = true;
  const faceSpec = { skin: spec.skin, brows: spec.brows || 'thick', browC: spec.browC, tache: spec.tache, tacheC: spec.tacheC || (spec.wig ? '#e8e4dc' : null), glasses: spec.glasses, stubble: spec.stubble, wig: spec.wig, smudge: spec.smudge ?? [3, 5, 8, 10, 12].includes(sd) };
  const extraFace = spec.drawExtra;   // (ctx, S) extra drawing on the face (scars, eye patch), in the old 512-unit face frame

  // ---------- hat (hats.js 3D, squashed flat, seated in front of the painted head; same ink weight as everything else).
  // The outer group sits R*0.78 above the head centre (so it can be cloned, flown, floated and stacked).
  let hat = null;
  if (spec.hat && spec.hat !== 'none') { hat = new THREE.Group(); hat.position.set(0, R * 0.78, -0.01); hat.userData.isHat = true; head.add(hat);
    const kind = spec.hat === 'cocked' ? 'tricorn' : spec.hat;
    const m = makeHat(THREE, kind, { color: spec.hatC, trim: spec.trimC, plume: spec.plume, dots: spec.dots, pom: spec.pom });
    const F = HAT_FIT[kind] || HAT_FIT.tricorn, side = (sd % 2 ? 1 : -1);
    m.scale.set(F.s[0], F.s[1], F.s[2] * HAT_Z); m.position.set(0, -R * 0.78 + F.dy, 0.01 + HZ + (F.dz || 0)); m.rotation.set(F.rx, 0, side * F.rz); hat.add(m); hat.userData.kind = kind;
    m.traverse((o) => { if (!o.isMesh) return; o.castShadow = false; o.receiveShadow = false; if (o.userData.ink) o.material = INKM; }); }

  // ---------- rig ----------
  const tmp = new THREE.Vector3(), mid = new THREE.Vector3(), tmpW = new THREE.Vector3(), T3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Vector3(), M2 = new THREE.Vector3();
  const THI = 0.375, SHIN = 0.375, UP = 0.31, LO = 0.31;
  function leg(i, foot, lift = 0) {   // foot: [x, y, z] of the ankle in body space
    const l = legs[i]; T3.set(foot[0], foot[1], foot[2] * FZ); const end = ik2(THREE, l.hip, T3, THI, SHIN, P3.set(0, 0, 1), mid);
    l.tube.userData.tube.update(l.hip, mid, end);
    l.shoe.position.set(end.x + l.s * 0.004, end.y - 0.03, end.z + 0.03); l.shoe.rotation.set(-lift, l.s * 0.12, 0);
    if (l.boot) l.boot.userData.tube.update(l.hip, mid, end, 0.72, 1.0);
  }
  function arm(s, hand, pole = [0, -0.6, -0.6]) { const A = arms[s]; T3.set(hand[0], hand[1], hand[2] * FZ); P3.set(pole[0] + A.sg * 0.45, pole[1], pole[2]).normalize();
    const end = ik2(THREE, A.sh, T3, UP, LO, P3, mid); E3.copy(end); M2.copy(mid);
    A.tube.userData.tube.update(A.sh, M2, E3); if (A.sleeve) A.sleeve.userData.tube.update(A.sh, M2, E3, 0, 0.45); A.hand.position.copy(E3);
    tmp.subVectors(E3, M2); A.hand.rotation.z = Math.atan2(tmp.x, -tmp.y) * 0.8; }
  let lastFace = '';
  const api = {
    root, body, head, arms, legs, spec, decal, R, TOP,
    get hat() { return hat; },
    hand: (s) => arms[s].grip,
    handWorld(s, v = new THREE.Vector3()) { root.updateMatrixWorld(true); return arms[s].hand.getWorldPosition(v); },
    // detach the hat into another parent, keeping where it is in the world
    dropHat(parent) { if (!hat) return null; const h = hat; parent.attach(h); hat = null; return h; },
    putHat(h) { head.attach(h); h.position.set(0, R * 0.78 + (h.userData.dy || 0), -0.01); h.rotation.set(0, 0, 0); hat = h; },
    face(expr, t = 0, talk = 0) { const tq = Math.round(talk * 6); const key = expr + '|' + Math.floor(t * 15) + '|' + tq; if (key === lastFace) return; lastFace = key;
      drawStickyFace(fx, FS, faceSpec, expr, t, tq / 6);
      if (extraFace) {   // old drawExtra callbacks draw in the previous face frame (eye at S/2 + 70*S/512, 0.55*S): map that onto the new eyes
        const k = FS / SPAN, ox = FS / 2 + 70 * FS / 512, oy = 0.55 * FS, nx = FS / 2 + EX * k, ny = FS / 2 + EY * k, s = 0.8;
        fx.setTransform(s, 0, 0, s, nx - ox * s, ny - oy * s); extraFace(fx, FS, expr); fx.setTransform(1, 0, 0, 1, 0, 0); }
      ftex.needsUpdate = true; },
    // billboard (the reference's figures always face the camera): turn the root's yaw toward the camera, keeping
    // (1 - k) of the character's own facing so walks and turns still read as a 3/4 cheat. A character facing more
    // than ~125 degrees away keeps its back to the camera instead. Call every frame after place()/root.rotation is set.
    face2cam(cam, k = 0.8) { const P = root.getWorldPosition(tmpW), own = root.rotation.y, to = Math.atan2(cam.position.x - P.x, cam.position.z - P.z);
      const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); let base = to, d = wrap(own - to); if (Math.abs(d) > 2.2) { base = to + Math.PI; d = wrap(own - base); }
      root.rotation.y = base + d * (1 - k); shadowG.rotation.y = -root.rotation.y; root.updateMatrixWorld(true); return root.rotation.y; },
    look(cam, max = 0.7) { root.updateMatrixWorld(true); const local = root.worldToLocal(cam.position.clone()); const ang = Math.atan2(local.x, local.z);
      head.rotation.y = THREE.MathUtils.clamp(ang, -max, max) * 0.4; head.rotation.x = THREE.MathUtils.clamp(-Math.atan2(local.y - HC, Math.hypot(local.x, local.z)) * 0.2, -0.15, 0.15); },
    // poses. t in seconds. o.k = progress 0..1 for one-shot actions, o.ph = phase offset
    pose(name, t = 0, o = {}) {
      const ph = o.ph || 0, br = Math.sin(t * 2.1 + ph);
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); head.position.set(0, HC, 0);
      let fl = [-0.095, 0.05, 0.0], fr = [0.095, 0.05, 0.0], hl = [-0.28, 0.66 + br * 0.01, 0.05], hr = [0.28, 0.66 + br * 0.01, 0.05];
      body.position.y = br * 0.004; let lift = [0, 0];
      if (name === 'walk' || name === 'run') { const f = (name === 'run' ? 9.5 : 6.4) * (o.speed || 1), a = t * f + ph, st = name === 'run' ? 0.22 : 0.15;
        for (const [i, s] of [[0, 1], [1, -1]]) { const c = Math.sin(a * 1 + (i ? Math.PI : 0)); const up = Math.max(0, Math.cos(a + (i ? Math.PI : 0))) * (name === 'run' ? 0.13 : 0.08);
          const f3 = [s * -0.09, 0.05 + up, c * st]; if (i === 0) fl = f3; else fr = f3; lift[i] = up * 2; }
        body.position.y = Math.abs(Math.sin(a)) * (name === 'run' ? 0.04 : 0.02); body.rotation.x = name === 'run' ? 0.12 : 0.03;
        const sw = Math.sin(a) * (name === 'run' ? 0.24 : 0.16); hl = [-0.27, 0.74, -sw]; hr = [0.27, 0.74, sw]; }
      if (name === 'jig') { const a = t * 9 + ph; fl = [-0.12, 0.05 + Math.max(0, Math.sin(a)) * 0.2, Math.max(0, Math.sin(a)) * 0.1]; fr = [0.12, 0.05 + Math.max(0, -Math.sin(a)) * 0.2, Math.max(0, -Math.sin(a)) * 0.1];
        body.position.y = Math.abs(Math.sin(a)) * 0.04; body.rotation.z = Math.sin(a * 0.5) * 0.06; hl = [-0.44, 1.5 + Math.sin(a) * 0.08, 0.06]; hr = [0.44, 1.5 - Math.sin(a) * 0.08, 0.06]; }
      if (name === 'cheer') { const a = Math.sin(t * 7 + ph); hl = [-0.56, 1.78 + a * 0.04, 0.1]; hr = [0.56, 1.78 - a * 0.04, 0.1]; body.position.y += Math.max(0, a) * 0.03; }
      if (name === 'raise') { hr = [0.38, 1.86 + Math.sin(t * 5 + ph) * 0.03, 0.16]; if (o.both) hl = [-0.38, 1.84, 0.14]; }   // something held high in the right hand (a mug, a hat, a cutlass)
      if (name === 'drink') { hr = [0.1, 1.42, 0.31]; }
      if (name === 'point') hr = [0.46, 1.34, 0.48];
      if (name === 'wave') hr = [0.46 + Math.sin(t * 9) * 0.06, 1.76, 0.1];
      if (name === 'shrug') { hl = [-0.42, 1.18, 0.16]; hr = [0.42, 1.18, 0.16]; }
      if (name === 'hold') { hl = [-0.11, 1.04, 0.3]; hr = [0.11, 1.04, 0.3]; }
      if (name === 'hips') { hl = [-0.25, 0.98, 0.0]; hr = [0.25, 0.98, 0.0]; }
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
      if (name === 'sit') { body.position.y = (o.seat ?? 0.45) - HIP + 0.04; fl = [-0.11, 0.05 - body.position.y, 0.42]; fr = [0.11, 0.05 - body.position.y, 0.42]; }
      if (o.hl) hl = o.hl; if (o.hr) hr = o.hr;
      leg(0, fl, lift[0]); leg(1, fr, lift[1]); arm('l', hl); arm('r', hr);
    },
  };
  api.face('neutral'); api.pose('idle');
  return api;
}
// hats are squashed front to back inside the hat group so they read drawn, like the figures (loose clones keep it)
const HAT_Z = 0.32;
// per-hat fit inside the hat group: scale (x, y, z), drop (m), back tilt rx and side tilt rz (radians)
const HAT_FIT = {
  tricorn: { s: [1.09, 0.98, 1.08], dy: 0.005, rx: -0.03, rz: 0.08 },
  captain: { s: [1.09, 0.98, 1.08], dy: 0.005, rx: -0.03, rz: 0.06 },
  bicorn: { s: [1.09, 0.98, 1.08], dy: 0.005, rx: -0.02, rz: 0.06 },
  straw: { s: [1.09, 0.98, 1.08], dy: 0.01, rx: -0.04, rz: 0.1 },
  knit: { s: [1.1, 1.0, 1.1], dy: 0.005, rx: -0.02, rz: 0.05 },
  bandana: { s: [1.13, 1.04, 1.13], dy: 0.005, rx: -0.01, rz: 0.04 },
};
