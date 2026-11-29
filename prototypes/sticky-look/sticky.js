// "Sticky" characters (george, 29 Nov: look exactly like @heymiloq's figures): a huge, nearly round pearly-white head
// (a touch wider at the top, as tall as the torso) with a big drawn face, a rounded bean torso in a detailed costume,
// very long thin dark stick legs with small flat dark feet, thin dark noodle arms with small dark knob hands, chunky
// 3D hair/wigs and real hats (hats.js). 3D parts are toon-shaded with ink outlines so they read as drawn figures in a lit set.
//
//   import { makeSticky } from '../../prototypes/sticky-look/sticky.js';
//   const p = makeSticky(THREE, { costume: { base: '#7a1f22', vest: '#e0b04a', buttons: '#f2d27a' }, hat: 'tricorn', hair: '#3a2416' });
//   scene.add(p.root);  each frame: set root position/yaw, p.pose('walk', t, { speed }); p.face('grin', t, talk); p.face2cam(camera);
//   p.hat is the hat Group (or null). p.dropHat(scene) detaches it into the world (keeps its world transform).
//   p.hand('r') is a Group at the right hand for props.
//
// Units: metres, about 1.83 tall without a hat, ~1.95 with one (feet at y = 0, facing +z). Head radius R = 0.245
// (centre at TOP + 0.18 = 1.60). The worn hat Group sits R*0.78 above the head centre, as before.

import { inkMaterial, addInk } from '../smol-look/bighead.js';
import { makeHat } from './hats.js';

const G = {};
function grad(THREE, key, stops) {   // soft toon ramp
  if (G[key]) return G[key];
  const d = new Uint8Array(stops.length * 4); stops.forEach((v, i) => d.set([v, v, v, 255], i * 4));
  const t = new THREE.DataTexture(d, stops.length, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return (G[key] = t);
}
// cloth/hat toon: a soft ramp (light shapes the form, like the reference's figures) and a little self-light so shadows stay coloured
export function cloth(THREE, color, extra = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: grad(THREE, 'c', [110, 140, 190, 222, 236]), emissive: new THREE.Color(color).multiplyScalar(0.10), ...extra });
}
const INK = '#1a1316';
const LIMB = '#46404e';   // MiloQ's limbs: dark charcoal, not pure black (the lit side still reads as a round stick)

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
const EX = 0.36, EY = -0.04, MY = 0.27;   // eye x offset, eye height, mouth height (radians)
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

// ---------- two-bone IK ----------
function ik2(THREE, A, T, l1, l2, pole, outMid) {
  const d = new THREE.Vector3().subVectors(T, A); let L = d.length(); L = Math.min(L, (l1 + l2) * 0.999); L = Math.max(L, Math.abs(l1 - l2) + 1e-3);
  d.normalize(); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();
  outMid.copy(A).addScaledVector(d, a).addScaledVector(p, h);
  return new THREE.Vector3().copy(A).addScaledVector(d, L);
}

// head shape: nearly round, a little wider at the top, slightly flattened front to back
function headShape(geo, R) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = 1 + 0.07 * (y / R);
  p.setXYZ(i, p.getX(i) * f, y * 0.95, p.getZ(i) * f * 0.93); } geo.computeVertexNormals(); return geo; }
// pearly head material: mostly self-lit white with a soft light ramp, light tint pulled toward neutral, soft grey rim
function headMaterial(THREE, skin, glow, lit = 0.5, key = 'stickyHead', hatchK = 0.13, edge = 0.26) {
  const c = new THREE.Color(skin);
  const m = new THREE.MeshLambertMaterial({ color: c.clone().multiplyScalar(lit), emissive: c.clone().multiplyScalar(glow) });
  // The head is a flattened slab, so its real normals face the camera and shade flat (the drawn look). The painted
  // edge shading comes from a "round" normal (the unsquashed sphere normal, rotation only) against the sun: a soft
  // grey band with pencil cross-hatch on the side away from the light; the lit side stays clean and pearly.
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; varying vec3 vRound;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vObj = position; mat3 rm = mat3(modelMatrix); rm[0] = normalize(rm[0]); rm[1] = normalize(rm[1]); rm[2] = normalize(rm[2]);
        vRound = mat3(viewMatrix) * (rm * normalize(position));`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; varying vec3 vRound;').replace('#include <opaque_fragment>', `{
      float ndl = 0.6;
      #if NUM_DIR_LIGHTS > 0
        ndl = dot(normalize(vRound), directionalLights[0].direction);
      #endif
      vec3 rn = normalize(vRound); float shade = (1.0 - smoothstep(-0.25, 0.5, ndl)) * smoothstep(0.35, 0.9, length(rn.xy));   // only toward the disc edge
      float lum = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
      outgoingLight = mix(outgoingLight, vec3(lum) * vec3(1.0, 0.99, 0.95), 0.55);
      outgoingLight *= 1.0 - ${edge.toFixed(3)} * shade;
      if (shade > 0.001) {
        float h = 0.0;
        for (int k = 0; k < 2; k++) {
          vec3 dir = k == 0 ? vec3(0.62, 0.78, 0.1) : vec3(-0.55, 0.8, 0.25);
          float v = dot(vObj, dir) * 72.0; float w = fwidth(v);
          float dl = abs(fract(v) - 0.5);
          float ln = 1.0 - smoothstep(0.06, 0.06 + w * 1.3, dl);
          ln = mix(ln, 0.12, smoothstep(0.25, 0.6, w));   // far away: an even grey instead of moire
          h += ln * (k == 0 ? smoothstep(0.15, 0.5, shade) : smoothstep(0.6, 0.95, shade));
        }
        outgoingLight *= 1.0 - ${hatchK.toFixed(3)} * min(h, 1.3);
      }
      float rim = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
      outgoingLight *= 1.0 - 0.18 * smoothstep(0.6, 1.0, rim);
    }
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => key + hatchK + edge;
  return m;
}

export function makeSticky(THREE, spec = {}) {
  spec = { skin: '#f4f3f0', costume: { base: '#3f5a7a' }, hat: 'none', hatC: '#2a2226', trimC: '#d9b24a', hair: null, shoe: '#1e1719', boots: null, legC: '#1a1416', ...spec };
  spec.costume = { seed: spec.seed || 3, ...spec.costume };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const add = (m, x, y, z, p = body) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const R = 0.245, HIP = 0.74, TOP = 1.42, HC = TOP + 0.18, FD = 0.22, FT = 0.26, FZ = 0.55;   // FD/FT head/torso depth, FZ limb depth
  // torso: a rounded bean (flat-ish front, full rounded bottom, softer shoulders), a little under head width
  const tw = spec.wide || 1, BW = 0.196 * tw, prof = [], NP = 26, cb = 0.22, ct = 0.14;
  for (let i = 0; i <= NP; i++) { const v = i / NP, y = HIP + v * (TOP - HIP);
    let r = BW * (1 - 0.17 * v * v);   // pear: fuller low down
    if (v < cb) r *= Math.sqrt(Math.max(0, 1 - ((cb - v) / cb) ** 2));
    if (v > 1 - ct) r *= Math.sqrt(Math.max(0, 1 - ((v - (1 - ct)) / ct) ** 2));
    prof.push(new THREE.Vector2(Math.max(0.002, r), y)); }
  const torsoGeo = new THREE.LatheGeometry(prof, 28);
  const ctex = costumeTex(THREE, spec.costume);   // flat drawn look: mostly self-lit colour (emissive map), light adds only a little
  const torso = add(new THREE.Mesh(torsoGeo, new THREE.MeshToonMaterial({ color: '#c4c4c4', map: ctex, emissive: '#9c9c9c', emissiveMap: ctex, gradientMap: grad(THREE, 'f', [120, 200, 235, 250]) })), 0, 0, 0); torso.rotation.y = Math.PI; torso.scale.z = FT;
  // a skirted coat tail (pirate captains) hangs below the torso
  if (spec.costume.coat && spec.tails === true) { const tg = new THREE.CylinderGeometry(BW * 0.9, BW, 0.2, 24, 1, true, Math.PI * 0.62, Math.PI * 1.76);
    const tail = add(new THREE.Mesh(tg, cloth(THREE, spec.costume.coat, { side: THREE.DoubleSide })), 0, HIP + 0.02, 0); tail.scale.z = 0.76; }
  // legs: very long thin dark sticks, small flat dark oval feet
  const limbC = new THREE.Color(LIMB).lerp(new THREE.Color(spec.legC), 0.25);
  const legM = new THREE.MeshToonMaterial({ color: limbC, gradientMap: grad(THREE, 'l', [150, 190, 235, 255]), emissive: limbC.clone().multiplyScalar(0.25) });
  const seg = (r, m, p = body) => add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8, 1, true), m), 0, 0, 0, p);
  const joint = (r, m, p = body) => add(new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m), 0, 0, 0, p);
  const footC = spec.boots ? new THREE.Color(spec.boots).lerp(new THREE.Color(LIMB), 0.5) : new THREE.Color(LIMB).lerp(new THREE.Color(spec.shoe), 0.4);
  const shoeM = new THREE.MeshToonMaterial({ color: footC, gradientMap: grad(THREE, 'l', [150, 190, 235, 255]), emissive: footC.clone().multiplyScalar(0.2) });
  const bootM = spec.boots ? shoeM : null;
  const legs = [-1, 1].map((s) => ({ s, hip: new THREE.Vector3(s * 0.075 * tw, HIP + 0.05, 0), th: seg(0.017, legM), sh: seg(0.016, legM), kn: joint(0.017, legM),
    boot: bootM ? add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.019, 0.24, 10), bootM), 0, 0, 0) : null,
    shoe: add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.72, 0.6, 1.3), shoeM), 0, 0, 0) }));
  // arms: thin dark noodles with small dark knob hands
  const sleeveM = spec.sleeve ? cloth(THREE, spec.sleeve) : null;
  const arms = {}; for (const s of ['l', 'r']) { const sg = s === 'l' ? -1 : 1;
    const up = seg(sleeveM ? 0.028 : 0.0125, sleeveM || legM), lo = seg(0.0125, legM), el = joint(sleeveM ? 0.028 : 0.0125, sleeveM || legM);
    const hand = add(new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 8), legM), 0, 0, 0); const grip = new THREE.Group(); hand.add(grip);
    arms[s] = { up, lo, el, hand, grip, sh: new THREE.Vector3(sg * 0.145 * tw, TOP - 0.16, 0), sg }; }
  // head: huge, nearly round, pearly white with almost flat shading and a soft grey rim
  const head = new THREE.Group(); head.position.set(0, HC, 0); body.add(head);
  // the reference's figures are drawn cut-outs: head, face, hair and wig live in a group squashed to a thin slab
  const flat = new THREE.Group(); flat.scale.z = FD; head.add(flat);
  const hg = headShape(new THREE.SphereGeometry(R, 34, 24), R);
  const headMesh = add(new THREE.Mesh(hg, headMaterial(THREE, spec.skin, spec.glow ?? 0.72, 0.38)), 0, 0, 0, flat); headMesh.receiveShadow = false;   // a clean pearly head: no cast-shadow blotches across the face
  const FS = 1024, fc = document.createElement('canvas'); fc.width = fc.height = FS; const fx = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const dg = headShape(new THREE.SphereGeometry(R * 1.004, 28, 24, Math.PI / 2 - SPAN / 2, SPAN, Math.PI / 2 - SPAN / 2, SPAN), R);
  const decal = add(new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ map: ftex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })), 0, 0, 0, flat);
  decal.castShadow = false; decal.receiveShadow = false; decal.renderOrder = 2;
  const sd = spec.seed || 0;
  const faceSpec = { skin: spec.skin, brows: spec.brows || 'thick', browC: spec.browC, tache: spec.tache, tacheC: spec.tacheC || (spec.wig ? '#e8e4dc' : null), glasses: spec.glasses, stubble: spec.stubble, wig: spec.wig, smudge: spec.smudge ?? [3, 5, 8, 10, 12].includes(sd) };
  const extraFace = spec.drawExtra;   // (ctx, S) extra drawing on the face decal (beards, scars, eye patch), in the old 512-unit face frame

  // hair: chunky 3D spikes sticking out round the sides and back under the hat, a short fringe, and a hair cap
  if (spec.hair) { const hm = cloth(THREE, spec.hair); const r = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(sd * 97 + 11);
    const spike = (len, wid) => new THREE.ConeGeometry(wid, len, 4, 1).scale(1, 1, 0.45);
    const n = spec.hairN || 13;
    for (let i = 0; i < n; i++) { const a = Math.PI * 0.42 + (i / (n - 1)) * Math.PI * 1.16, y = 0.1 + (r() - 0.5) * 0.06;   // a = angle round the head from the front (0)
      const len = 0.13 + r() * 0.07, sp = add(new THREE.Mesh(spike(len, 0.045 + r() * 0.015), hm), 0, 0, 0, flat);
      const dir = new THREE.Vector3(Math.sin(a), -0.35 - r() * 0.3, Math.cos(a)).normalize(), base = new THREE.Vector3(Math.sin(a) * R * 0.9, y, Math.cos(a) * R * 0.84);
      sp.position.copy(base).addScaledVector(dir, len * 0.42); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); sp.rotateY(r() * 1.5); }
    if (!['bandana', 'knit'].includes(spec.hat)) for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.25, len = 0.11 + r() * 0.03;   // fringe: short spikes poking down over the forehead, under the brim
      const sp = add(new THREE.Mesh(spike(len, 0.042), hm), 0, 0, 0, flat); const dir = new THREE.Vector3(Math.sin(a) * 0.6, -0.8, 0.6).normalize();
      sp.position.set(Math.sin(a) * R * 0.8, 0.17, Math.cos(a) * R * 0.78); sp.position.addScaledVector(dir, len * 0.5); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); }
    add(new THREE.Mesh(headShape(new THREE.SphereGeometry(R * 1.04, 24, 9, 0, Math.PI * 2, 0, Math.PI * 0.42).rotateX(-0.22), R), hm), 0, 0, 0, flat); }
  // periwig: stacked chunky side rolls (like the reference's conductor), a back mass and a crown cap
  if (spec.wig) { const wm = headMaterial(THREE, spec.wig, 0.36, 0.55, 'stickyWig', 0.14, 0.3);
    // each side: one puffy mass (temple to jaw, flaring out) with three curl ridges half sunk into it, so the silhouette
    // is a smooth puff with drawn grooves (not separate knuckles); a smooth back mass joins the sides; a ribbon queue
    // one scalloped puff per side: an ellipsoid with three horizontal curl ridges pushed out of its surface, so the
    // silhouette is one soft mass with a wavy edge (no separate knuckles)
    const puffG = new THREE.SphereGeometry(0.1, 20, 20); { const p = puffG.attributes.position, n = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { n.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const y = p.getY(i) / 0.1;
        const k = 1 + 0.2 * Math.pow(Math.abs(Math.cos(y * Math.PI * 1.5)), 0.5) * (1 - Math.abs(n.z) * 0.4) - 0.1; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); }
      puffG.scale(0.66, 1.28, 1.32); puffG.computeVertexNormals(); }
    for (const s of [-1, 1]) { const puff = add(new THREE.Mesh(puffG, wm), s * R * 0.93, -0.015, -0.06, flat); puff.rotation.z = -s * 0.1; }
    const back = add(new THREE.Mesh(headShape(new THREE.SphereGeometry(R * 1.07, 22, 12, Math.PI * 1.02, Math.PI * 0.96, Math.PI * 0.12, Math.PI * 0.6), R), wm), 0, -0.01, -0.01, flat);
    add(new THREE.Mesh(headShape(new THREE.SphereGeometry(R * 1.045, 24, 8, 0, Math.PI * 2, 0, Math.PI * 0.36).rotateX(-0.35), R), wm), 0, 0, 0, flat);
    const bow = new THREE.MeshToonMaterial({ color: '#1e1a22', gradientMap: grad(THREE, 'c', [110, 140, 190, 222, 236]) });
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.16, 8), wm), 0, -0.21, -R * 0.86, flat);
    for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6).scale(1.2, 0.7, 0.5), bow), s * 0.03, -0.13, -R * 0.93, flat); }
  // beard: a chunky mass round the jaw below the mouth, with a few points (the mouth stays drawn above it)
  if (spec.beard) { const bm = cloth(THREE, spec.beard);
    const b = add(new THREE.Mesh(headShape(new THREE.SphereGeometry(R * 1.06, 28, 10, Math.PI / 2 - 1.45, 2.9, Math.PI * 0.63, Math.PI * 0.33), R), bm), 0, 0, 0.004, flat);
    for (const s of [-0.1, 0, 0.1]) { const c = add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.13, 5).scale(1, 1, 0.55), bm), s, -R * 0.98 - (s ? 0 : 0.02), R * 0.32, flat); c.rotation.set(Math.PI + 0.5, 0, s * 1.6); }
  }

  // ---------- ink ----------
  const noInk = new Set([decal, headMesh]); legs.forEach((l) => { noInk.add(l.th); noInk.add(l.sh); noInk.add(l.kn); }); Object.values(arms).forEach((a) => { if (!sleeveM) { noInk.add(a.up); noInk.add(a.el); } noInk.add(a.lo); noInk.add(a.hand); });
  addInk(THREE, root, 0.006, noInk);
  torso.children.forEach((c) => { if (c.userData.ink) c.material = inkMaterial(THREE, 0.006, 4.2); });
  { const sh = new THREE.Mesh(hg, inkMaterial(THREE, 0.008, 4.4)); sh.userData.noInk = sh.userData.ink = true; headMesh.add(sh); }
  // ---------- hat (hats.js: detailed, inked, closed solids). The outer group sits R*0.78 above the head centre
  // (so it can be cloned, flown, floated and stacked); the model inside is offset back to the head centre and scaled
  // up from the 0.235 head the hats were built for.
  let hat = null;
  if (spec.hat && spec.hat !== 'none') { hat = new THREE.Group(); hat.position.set(0, R * 0.78, -0.01); hat.userData.isHat = true; head.add(hat);
    const kind = spec.hat === 'cocked' ? 'tricorn' : spec.hat;
    const m = makeHat(THREE, kind, { color: spec.hatC, trim: spec.trimC, plume: spec.plume, dots: spec.dots, pom: spec.pom });
    // fit to the round head (hats.js models fit a 0.235 x 0.249 x 0.221 egg), seat it snug and low, and tip it a little
    // to one side and back like the reference's caps (the tilt pivots on the head centre, the model's origin)
    const F = HAT_FIT[kind] || HAT_FIT.tricorn, side = (sd % 2 ? 1 : -1);
    m.scale.set(F.s[0], F.s[1], F.s[2] * HAT_Z); m.position.set(0, -R * 0.78 + F.dy, 0.01 + (F.dz || 0)); m.rotation.set(F.rx, 0, side * F.rz); hat.add(m); hat.userData.kind = kind; }

  // ---------- rig ----------
  const Y = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), mid = new THREE.Vector3(), tmpW = new THREE.Vector3();
  function bone(m, a, b) { tmp.subVectors(b, a); const L = tmp.length(); m.position.copy(a).addScaledVector(tmp, 0.5); m.scale.set(1, Math.max(0.001, L), 1); m.quaternion.setFromUnitVectors(Y, tmp.normalize()); }
  const THI = 0.375, SHIN = 0.375, UP = 0.31, LO = 0.31;
  function leg(i, foot, lift = 0) {   // foot: [x, y, z] of the ankle in body space
    const l = legs[i], T = new THREE.Vector3(...foot); T.z *= FZ; const end = ik2(THREE, l.hip, T, THI, SHIN, new THREE.Vector3(0, 0, 1), mid);
    bone(l.th, l.hip, mid); bone(l.sh, mid, end); l.kn.position.copy(mid);
    l.shoe.position.set(end.x + l.s * 0.006, end.y - 0.035, end.z + 0.035); l.shoe.rotation.set(-lift, l.s * 0.12, 0);
    if (l.boot) { l.boot.position.copy(end).lerp(mid, 0.2); l.boot.quaternion.copy(l.sh.quaternion); }
  }
  function arm(s, hand, pole = [0, -0.6, -0.6]) { const A = arms[s]; const T = new THREE.Vector3(...hand); T.z *= FZ; const p = new THREE.Vector3(...pole); p.x += A.sg * 0.45;
    const end = ik2(THREE, A.sh, T, UP, LO, p.normalize(), mid); bone(A.up, A.sh, mid); bone(A.lo, mid, end); A.el.position.copy(mid); A.hand.position.copy(end); }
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
      root.rotation.y = base + d * (1 - k); root.updateMatrixWorld(true); return root.rotation.y; },
    look(cam, max = 0.7) { root.updateMatrixWorld(true); const local = root.worldToLocal(cam.position.clone()); const ang = Math.atan2(local.x, local.z);
      head.rotation.y = THREE.MathUtils.clamp(ang, -max, max) * 0.85; head.rotation.x = THREE.MathUtils.clamp(-Math.atan2(local.y - HC, Math.hypot(local.x, local.z)) * 0.3, -0.22, 0.22); },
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
const HAT_Z = 0.45;
// per-hat fit inside the hat group: scale (x, y, z), drop (m), back tilt rx and side tilt rz (radians)
const HAT_FIT = {
  tricorn: { s: [1.09, 0.98, 1.08], dy: -0.03, rx: -0.07, rz: 0.08 },
  captain: { s: [1.09, 0.98, 1.08], dy: -0.03, rx: -0.07, rz: 0.06 },
  bicorn: { s: [1.09, 0.98, 1.08], dy: -0.03, rx: -0.05, rz: 0.06 },
  straw: { s: [1.09, 0.98, 1.08], dy: -0.03, rx: -0.1, rz: 0.1 },
  knit: { s: [1.1, 1.0, 1.1], dy: -0.018, rx: -0.05, rz: 0.05 },
  bandana: { s: [1.13, 1.04, 1.13], dy: -0.008, rx: -0.03, rz: 0.04 },
};
