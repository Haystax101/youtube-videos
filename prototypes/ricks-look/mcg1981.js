// MCG 1981: a gigantic packed oval cricket ground on a late sunny afternoon (ep 052). Ricks look. No real logos or adverts.
//   import { buildMCG } from '../../prototypes/ricks-look/mcg1981.js';
//   const G = X.addSet('mcg', await buildMCG(X));     // the page's TN.wrapScene() MUST run after this (it always does)
//   page: scene env 'day'; keep one sun side for the whole Short: SUN (below) = the late-afternoon sun, or the usual TONE.sunDir cheat.
// Metres, y up. Field centre (0, 0, 6), boundary oval 62 (x) by 72 (z). Pitch along z, flat y = 0 out to the boundary fence.
//   G.userData.marks      batStumps bowlStumps batsman keeper umpire release popBat popBowl square boundary[8] screens[2]
//   G.userData.crowd(level 0..1, 'idle' | 'cheer' | 'boo')   call before update(t); sticky until the next call
//   G.userData.update(t)                                      pure function of t (frames may render out of order)
//   G.userData.score(lines)   up to 5 rows; 'LEFT|RIGHT' puts RIGHT in the number column; first row is the headline
//   G.userData.stumps[0 | 1]  Groups (0 batsman's end, 1 bowler's end) with userData { stumps: [3 meshes], bails: [2 meshes], rest() }
//   G.userData.board          { at: Vector3 (centre of the live score face), n: Vector3 (facing), w, h, tower: Vector3 }
//   G.userData.sunDir         suggested fixed sun; G.userData.fog
// How it works: the stands are Blender-baked segments (prototypes/blender-sets/mcg1981.py) bent round the oval; their textures hold paint
// and sky light only, the page's sun is added live, and roof / tier shadows are solved in the shader, so stands, crowd and grass always
// agree with the sun of the shot. The crowd is one card per person, animated in the vertex shader.
import * as K from './kit.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { bakeInkNormals } from './ink.js';

const TAU = Math.PI * 2, INK = '#17121c';
export const OVAL = { cx: 0, cz: 6, a: 62, b: 72 }, N = 28, DPHI = TAU / N, W = 15;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
const Rphi = (p) => 1 / Math.hypot(Math.sin(p) / OVAL.a, Math.cos(p) / OVAL.b);
// polar: phi 0 = +z (behind the bowler), 180 = -z (behind the batsman), +x at 90. d = metres outside the boundary
export const polar = (T, phi, d, y = 0) => { const r = Rphi(phi) + d; return new T.Vector3(OVAL.cx + Math.sin(phi) * r, y, OVAL.cz + Math.cos(phi) * r); };
// section types round the ground (index i is centred on phi = i * 360 / 28)
//   A = three-tier concrete and steel stand, B = old pavilion with a pitched roof, C = open terrace
export const TYPE = 'AAABBBCCBAAACCAAAAAAABBBAAAA'.split('');
// tiers: d of the first row, y of its floor, rows, rise. Row depth 1.15 (same numbers in mcg1981.py)
export const DEPTH = 1.15;
export const PROFILE = {
  A: { tiers: [{ d: 4.9, y: 1.75, n: 10, rise: 0.6 }, { d: 13.6, y: 10.0, n: 6, rise: 0.66 }, { d: 19.4, y: 16.4, n: 7, rise: 0.7 }], shade: [[27.0, 12.6], [15.2, 18.6], [8.9, 12.8]] },
  B: { tiers: [{ d: 4.9, y: 1.75, n: 10, rise: 0.6 }, { d: 14.2, y: 10.2, n: 6, rise: 0.66 }], shade: [[15.8, 12.6], [15.8, 12.6], [9.0, 13.4]] },
  C: { tiers: [{ d: 4.9, y: 1.75, n: 13, rise: 0.58 }], shade: [[11.4, 20.6], [11.4, 20.6], [11.4, 20.6]] },
};
export const SUN = [-0.62, 0.53, 0.42];

function ctex(T, w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; draw(x, w, h, c);
  const t = new T.CanvasTexture(c); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; return t; }

// ================================================================ PAINTED PEOPLE ====================================
// 16 x 5 cells of 256 x 384. 24 fans in three poses (idle, cheer, boo), then 8 extras (idle only). Card 1.35 x 2.02 m.
const CW = 256, CH = 384;
const FANS = [
  { top: '#ffd21c', trim: '#1f8a3c', hat: 'bucket', hc: '#1f8a3c' }, { top: '#f2486a', trim: '#ffffff', hat: 'bucket', hc: '#ffffff', zinc: 1 }, { top: '#2f7fe0', hat: 'none', hair: '#5a3218', style: 'shag', mo: 1 },
  { top: '#ff5a3c', hat: 'straw', hc: '#f2cf7a', band: '#d8282a', fem: 1, hair: '#8a4a1e', style: 'long' }, { top: '#1f9a50', trim: '#ffd21c', hat: 'cap', hc: '#ffd21c' }, { top: '#f6b0cc', hat: 'none', hair: '#f0c050', style: 'long', fem: 1, shades: 1 },
  { top: '#7ad0ff', trim: '#2f7fe0', stripes: 1, hat: 'visor', hc: '#2f7fe0', hair: '#2a1a14' }, { top: '#8a4fd0', hat: 'none', hair: '#241814', style: 'afro' }, { top: '#ffb01c', hat: 'bucket', hc: '#ff7a1c', shades: 1, mo: 1 },
  { top: '#18b0a8', hat: 'straw', hc: '#e8c268', band: '#1f4ab0' }, { top: '#e0262c', trim: '#ffffff', stripes: 1, hat: 'cap', hc: '#e0262c' }, { top: '#ff9a5a', hat: 'sun', hc: '#ff8ab0', fem: 1, hair: '#a85a24', style: 'long' },
  { top: '#2a50b8', trim: '#ffffff', hat: 'cap', hc: '#ffffff', mo: 1 }, { top: '#ffd21c', hat: 'none', hair: '#c8742a', style: 'shag', singlet: 1 }, { top: '#58b838', hat: 'bucket', hc: '#fff6da', zinc: 1 },
  { top: '#ffffff', hat: 'none', hair: '#d8d8de', style: 'bald', glasses: 1, tie: '#d8282a' }, { top: '#ff8a1c', hat: 'none', hair: '#30201a', style: 'bob', fem: 1 }, { top: '#4ab4f0', stripes: 1, trim: '#ffffff', hat: 'straw', hc: '#f4d890', band: '#1f8a3c', mo: 1 },
  { top: '#d83a8a', hat: 'visor', hc: '#ffffff', hair: '#6a3a1c', fem: 1, style: 'long' }, { top: '#c89a5a', hat: 'pith', hc: '#f6f2e6', shades: 1 }, { top: '#e8402c', hat: 'none', hair: '#1c1614', style: 'shag', singlet: 1, shades: 1 },
  { top: '#1f8a3c', trim: '#ffd21c', stripes: 1, hat: 'esky', hc: '#ffffff' }, { top: '#fde04a', hat: 'sun', hc: '#ffffff', fem: 1, hair: '#3a2018', style: 'long', shades: 1 }, { top: '#3a5ad0', hat: 'none', hair: '#b86a30', style: 'afro', kid: 1 }];
const EXTRA = [{ top: '#ffffff', hat: 'cap', hc: '#e0262c', act: 'pies' }, { top: '#ffffff', hat: 'cap', hc: '#2f7fe0', act: 'drinks' }, { top: '#5aa0dc', hat: 'police', hc: '#1f2f5a', act: 'fold', tie: '#1f2f5a' }, { top: '#8a6a4a', hat: 'straw', hc: '#d8b060', band: INK, act: 'camera' },
  { top: '#ffd21c', hat: 'bucket', hc: '#ffd21c', act: 'radio' }, { top: '#e0262c', hat: 'none', hair: '#4a2a18', style: 'shag', act: 'beer', mo: 1 }, { top: '#18a090', hat: 'none', hair: '#f0c860', style: 'bob', fem: 1, act: 'ice' }, { top: '#ff8a1c', hat: 'cap', hc: '#1f8a3c', act: 'glass' }];
function paintFan(x, S, pose, ex) { // origin: cell top left
  const lw = 6.5, LIMB = '#a8919e', ink = (w = lw) => { x.lineWidth = w; x.strokeStyle = INK; }, HX = 128, HY = pose === 1 ? 148 : 152, fillStroke = (c, w) => { x.fillStyle = c; x.fill(); ink(w); x.stroke(); };
  const limb = (p, c = LIMB) => { const path = () => { x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo(p[2], p[3], p[4], p[5]); }; path(); x.lineWidth = 25; x.strokeStyle = INK; x.stroke(); path(); x.lineWidth = 14; x.strokeStyle = c; x.stroke(); };
  const slv = (p) => { x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo(p[2], p[3], p[4], p[5]); x.lineWidth = 42; x.strokeStyle = INK; x.stroke(); x.lineWidth = 28; x.strokeStyle = S.top; x.stroke(); };
  const mitt = (a, b) => { x.beginPath(); x.arc(a, b, 15, 0, TAU); fillStroke('#fdfbf7', 6); };
  // knees (seated)
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 27, 356, 25, 30, 0, 0, TAU); fillStroke(S.fem ? S.top : ['#3a5a9a', '#e8dcc0', '#5a4a3a', '#c84a3a'][(S.top.charCodeAt(2) + S.top.charCodeAt(4)) % 4], 7); }
  if (S.style === 'long') { x.beginPath(); x.moveTo(HX - 70, HY - 10); x.quadraticCurveTo(HX - 66, HY - 62, HX, HY - 62); x.quadraticCurveTo(HX + 66, HY - 62, HX + 70, HY - 10); x.quadraticCurveTo(HX + 70, HY + 50, HX + 82, HY + 92); x.lineTo(HX - 82, HY + 92); x.quadraticCurveTo(HX - 70, HY + 50, HX - 70, HY - 10); fillStroke(S.hair, 7); }
  // torso
  const body = () => { x.beginPath(); x.moveTo(72, 362); x.quadraticCurveTo(64, 268, 84, 226); x.quadraticCurveTo(98, 202, 128, 202); x.quadraticCurveTo(158, 202, 172, 226); x.quadraticCurveTo(192, 268, 184, 362); x.closePath(); };
  body(); x.fillStyle = S.top; x.fill(); x.save(); body(); x.clip();
  if (S.stripes) { x.fillStyle = S.trim; for (let i = 0; i < 5; i++) x.fillRect(60, 226 + i * 32, 140, 14); }
  else if (S.trim) { x.fillStyle = S.trim; x.fillRect(60, 268, 140, 22); }
  if (S.singlet) { x.fillStyle = LIMB; x.fillRect(60, 200, 30, 50); x.fillRect(166, 200, 30, 50); }
  if (S.fem && !S.stripes) { x.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(76 + (i * 37) % 108, 226 + (i * 53) % 130, 5, 0, TAU); x.fill(); } }
  x.fillStyle = 'rgba(40,10,60,.2)'; x.beginPath(); x.moveTo(150, 200); x.quadraticCurveTo(160, 290, 146, 370); x.lineTo(200, 370); x.lineTo(200, 200); x.fill();
  x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(76, 232, 14, 120); x.restore(); body(); ink(); x.stroke();
  if (S.tie) { x.beginPath(); x.moveTo(120, 206); x.lineTo(136, 206); x.lineTo(140, 290); x.lineTo(128, 304); x.lineTo(116, 290); x.closePath(); fillStroke(S.tie, 5); }
  else if (!S.fem) { x.beginPath(); x.moveTo(104, 206); x.lineTo(128, 236); x.lineTo(152, 206); fillStroke('#ffffff', 5); }
  // arms
  if (!ex) {
    if (pose === 0) { limb([84, 246, 62, 300, 108, 326]); limb([172, 246, 194, 300, 148, 326]); slv([88, 238, 80, 252, 77, 268]); slv([168, 238, 176, 252, 179, 268]); mitt(110, 326); mitt(146, 326); }
    if (pose === 1) { limb([84, 240, 34, 190, 42, 88]); limb([172, 240, 222, 190, 214, 88]); slv([90, 236, 70, 226, 58, 206]); slv([166, 236, 186, 226, 198, 206]); mitt(41, 76); mitt(215, 76); }
    if (pose === 2) { // thumbs down, one arm out, one cupped at the mouth
      limb([84, 242, 40, 262, 36, 214]); slv([90, 238, 72, 248, 60, 250]); mitt(36, 206); x.beginPath(); x.moveTo(30, 218); x.lineTo(30, 244); x.lineTo(42, 244); x.lineTo(42, 218); fillStroke('#fdfbf7', 6);
      limb([172, 242, 222, 262, 222, 214]); slv([166, 238, 186, 248, 198, 250]); mitt(222, 206); x.beginPath(); x.moveTo(216, 218); x.lineTo(216, 244); x.lineTo(228, 244); x.lineTo(228, 218); fillStroke('#fdfbf7', 6); }
  }
  // long hair behind the head
  if (S.style === 'afro') { x.beginPath(); x.ellipse(HX, HY - 14, 80, 68, 0, 0, TAU); fillStroke(S.hair, 7); }
  // head
  x.beginPath(); x.ellipse(HX, HY, 62, 52, 0, 0, TAU); x.fillStyle = '#ffffff'; x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(120,90,150,.13)'; x.beginPath(); x.ellipse(HX + 40, HY + 14, 34, 62, 0.2, 0, TAU); x.fill();
  if (S.style === 'shag' || S.style === 'bob' || S.style === 'long') { x.fillStyle = S.hair; x.beginPath(); x.ellipse(HX, HY - 46, 74, 34, 0, 0, TAU); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); if (S.style === 'bob') { x.fillRect(HX - 66, HY - 46, 18, 80); x.fillRect(HX + 48, HY - 46, 18, 80); } }
  if (S.style === 'bald') { x.fillStyle = S.hair; x.fillRect(HX - 66, HY - 10, 14, 34); x.fillRect(HX + 52, HY - 10, 14, 34); }
  x.restore(); x.beginPath(); x.ellipse(HX, HY, 62, 52, 0, 0, TAU); ink(); x.stroke();
  // face
  const ey = HY - 2; x.fillStyle = INK;
  if (S.shades) { for (const s of [-1, 1]) { x.beginPath(); x.ellipse(HX + s * 23, ey, 19, 14, 0, 0, TAU); x.fill(); } x.fillRect(HX - 58, ey - 6, 116, 6); x.fillStyle = 'rgba(160,210,255,.8)'; x.fillRect(HX - 34, ey - 7, 8, 5); x.fillRect(HX + 12, ey - 7, 8, 5); }
  else { for (const s of [-1, 1]) { x.beginPath(); x.ellipse(HX + s * 20, ey, 7, 9.5, 0, 0, TAU); x.fill(); } if (S.glasses) { ink(5); for (const s of [-1, 1]) { x.beginPath(); x.arc(HX + s * 21, ey, 17, 0, TAU); x.stroke(); } } }
  if (S.zinc) { x.fillStyle = '#5ae0e8'; x.beginPath(); x.ellipse(HX, HY + 10, 17, 6, 0, 0, TAU); x.fill(); }
  ink(6);
  if (pose === 2) { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(HX + s * 34, ey - 22); x.lineTo(HX + s * 11, ey - 12); x.stroke(); } x.beginPath(); x.ellipse(HX, HY + 30, 15, 12, 0, 0, TAU); fillStroke('#7a2030', 6); }
  else if (pose === 1) { x.beginPath(); x.moveTo(HX - 24, HY + 15); x.quadraticCurveTo(HX, HY + 20, HX + 24, HY + 15); x.quadraticCurveTo(HX + 18, HY + 44, HX, HY + 44); x.quadraticCurveTo(HX - 18, HY + 44, HX - 24, HY + 15); fillStroke('#7a2030', 6); x.fillStyle = '#ff7a8a'; x.beginPath(); x.ellipse(HX, HY + 37, 10, 5, 0, 0, TAU); x.fill(); }
  else { x.beginPath(); if (S.kid || S.fem) { x.moveTo(HX - 16, HY + 21); x.quadraticCurveTo(HX, HY + 36, HX + 16, HY + 21); } else { x.moveTo(HX - 13, HY + 28); x.lineTo(HX + 13, HY + 25); } x.stroke(); }
  if (S.mo) { x.strokeStyle = S.hair || '#4a2a18'; x.lineWidth = 11; x.beginPath(); x.moveTo(HX - 23, HY + 20); x.quadraticCurveTo(HX, HY + 7, HX + 23, HY + 20); x.stroke(); }
  if (S.fem) { x.fillStyle = 'rgba(255,120,140,.4)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(HX + s * 38, HY + 16, 10, 7, 0, 0, TAU); x.fill(); } }
  // hats
  const T = HY - 26;
  if (S.hat === 'bucket') { x.beginPath(); x.moveTo(HX - 44, T + 4); x.lineTo(HX - 36, T - 42); x.quadraticCurveTo(HX, T - 54, HX + 36, T - 42); x.lineTo(HX + 44, T + 4); x.closePath(); fillStroke(S.hc); x.beginPath(); x.moveTo(HX - 44, T - 6); x.quadraticCurveTo(HX, T - 14, HX + 44, T - 6); x.lineTo(HX + 74, T + 18); x.quadraticCurveTo(HX, T + 2, HX - 74, T + 18); x.closePath(); fillStroke(S.hc); ink(3); x.beginPath(); x.moveTo(HX - 58, T + 8); x.quadraticCurveTo(HX, T - 5, HX + 58, T + 8); x.stroke(); }
  if (S.hat === 'straw' || S.hat === 'sun') { const w = S.hat === 'sun' ? 104 : 90; x.beginPath(); x.ellipse(HX, T + 2, w, 17, 0, 0, TAU); fillStroke(S.hc); x.beginPath(); x.moveTo(HX - 42, T); x.quadraticCurveTo(HX - 40, T - 48, HX, T - 48); x.quadraticCurveTo(HX + 40, T - 48, HX + 42, T); x.quadraticCurveTo(HX, T + 9, HX - 42, T); fillStroke(S.hc); x.fillStyle = S.band || '#ffd21c'; x.beginPath(); x.moveTo(HX - 41, T - 14); x.quadraticCurveTo(HX, T - 6, HX + 41, T - 14); x.lineTo(HX + 41, T - 1); x.quadraticCurveTo(HX, T + 7, HX - 41, T - 1); x.fill(); }
  if (S.hat === 'cap' || S.hat === 'police') { x.beginPath(); x.moveTo(HX - 56, T + 4); x.quadraticCurveTo(HX - 52, T - 40, HX, T - 40); x.quadraticCurveTo(HX + 52, T - 40, HX + 56, T + 4); x.closePath(); fillStroke(S.hc); x.beginPath(); x.ellipse(HX + 4, T + 5, 48, 12, 0, 0, TAU); fillStroke(S.hat === 'police' ? INK : S.hc); if (S.hat === 'police') { x.fillStyle = '#ffd21c'; x.fillRect(HX - 8, T - 26, 16, 16); } }
  if (S.hat === 'visor') { x.beginPath(); x.ellipse(HX, HY - 44, 66, 26, 0, Math.PI, 0); fillStroke(S.hair, 7); x.beginPath(); x.rect(HX - 58, T - 14, 116, 14); fillStroke(S.hc, 6); x.beginPath(); x.ellipse(HX, T + 4, 62, 13, 0, 0, TAU); fillStroke(S.hc, 6); }
  if (S.hat === 'pith') { x.beginPath(); x.ellipse(HX, T, 58, 48, 0, Math.PI, 0); fillStroke(S.hc); x.beginPath(); x.ellipse(HX, T + 2, 80, 14, 0, 0, TAU); fillStroke(S.hc); }
  if (S.hat === 'esky') { x.beginPath(); x.rect(HX - 52, T - 50, 104, 56); fillStroke('#ffffff'); x.fillStyle = '#e0262c'; x.fillRect(HX - 48, T - 30, 96, 14); }
  // extras: something in the hands
  if (ex) { const A = S.act; const both = (yy) => { limb([84, 246, 50, 300, 78, yy]); limb([172, 246, 206, 300, 178, yy]); slv([88, 238, 80, 252, 77, 268]); slv([168, 238, 176, 252, 179, 268]); mitt(78, yy); mitt(178, yy); };
    if (A === 'pies' || A === 'drinks') { both(300); x.beginPath(); x.rect(48, 296, 160, 50); fillStroke(A === 'pies' ? '#ffd21c' : '#e0262c'); x.fillStyle = A === 'pies' ? INK : '#fff'; x.font = FONT(34); x.textAlign = 'center'; x.fillText(A === 'pies' ? 'PIES' : 'COLD', 128, 333); for (let i = 0; i < 5; i++) { x.beginPath(); A === 'pies' ? x.ellipse(70 + i * 29, 290, 14, 11, 0, 0, TAU) : x.rect(60 + i * 29, 268, 18, 28); fillStroke(A === 'pies' ? '#c87a34' : '#fff4d0', 5); } }
    if (A === 'fold') { limb([84, 246, 60, 300, 150, 290]); limb([172, 246, 196, 300, 106, 296]); slv([88, 238, 80, 252, 77, 268]); slv([168, 238, 176, 252, 179, 268]); }
    if (A === 'camera') { both(268); x.beginPath(); x.rect(76, 236, 104, 56); fillStroke('#3a3a44'); x.beginPath(); x.arc(128, 266, 24, 0, TAU); fillStroke('#8ab8e8'); }
    if (A === 'radio') { both(312); x.beginPath(); x.rect(70, 270, 116, 64); fillStroke('#d8dce4'); x.beginPath(); x.arc(98, 304, 17, 0, TAU); fillStroke('#3a3a44', 4); x.fillStyle = '#e0262c'; x.fillRect(124, 288, 50, 12); x.beginPath(); x.moveTo(176, 270); x.lineTo(204, 214); ink(5); x.stroke(); }
    if (A === 'beer' || A === 'ice') { limb([84, 246, 62, 300, 108, 326]); mitt(110, 326); limb([172, 246, 226, 290, 206, 230]); slv([88, 238, 80, 252, 77, 268]); slv([168, 238, 180, 252, 188, 266]); if (A === 'beer') { x.beginPath(); x.rect(188, 176, 38, 50); fillStroke('#ffc02c', 6); x.beginPath(); x.ellipse(207, 176, 24, 12, 0, 0, TAU); fillStroke('#ffffff', 6); } else { x.beginPath(); x.moveTo(192, 190); x.lineTo(222, 190); x.lineTo(207, 236); x.closePath(); fillStroke('#e0a050', 6); x.beginPath(); x.arc(207, 176, 20, 0, TAU); fillStroke('#ff9ac0', 6); } mitt(206, 234); }
    if (A === 'glass') { both(168); x.beginPath(); x.rect(84, 140, 36, 34); fillStroke('#3a3a44', 6); x.beginPath(); x.rect(136, 140, 36, 34); fillStroke('#3a3a44', 6); }
  }
}
function crowdAtlas(T) { const t = ctex(T, CW * 16, CH * 5, (x) => { for (let i = 0; i < 80; i++) { const k = i % 24, ex = i >= 72; x.save(); x.translate((i % 16) * CW, Math.floor(i / 16) * CH); x.beginPath(); x.rect(1, 1, CW - 2, CH - 2); x.clip(); if (ex) { x.translate(0, 0); } x.lineJoin = x.lineCap = 'round'; paintFan(x, ex ? EXTRA[i - 72] : FANS[k], ex ? 0 : Math.floor(i / 24), ex); x.restore(); } }); return t; }

// ================================================================ GLSL shared ======================================
const GL_OVAL = /* glsl */`
uniform vec3 uSunL; uniform vec4 uSecA[${N}]; uniform vec2 uSecB[${N}];
float ovR(vec2 q){ vec2 u = normalize(q); return 1.0 / length(u / vec2(${OVAL.a.toFixed(1)}, ${OVAL.b.toFixed(1)})); }
int ovSec(vec2 q){ float i = floor(atan(q.x, q.y) / ${DPHI.toFixed(8)} + 0.5); return int(mod(i + ${N}.0, ${N}.0)); }
float slab(vec3 p, float Y, float D, float soft){ if (p.y > Y - 0.02) return 1.0; vec2 q = p.xz + uSunL.xz * ((Y - p.y) / max(uSunL.y, 0.12)); return 1.0 - smoothstep(D - soft, D + soft, length(q) - ovR(q)); }
// 1 = in the sun. p in set coordinates. Roof, upper tier and middle tier edges throw their shadow; the back wall blocks a low sun
float standSun(vec3 p, float soft){ p.xz -= vec2(${OVAL.cx.toFixed(1)}, ${OVAL.cz.toFixed(1)}); int s = ovSec(p.xz); vec4 A = uSecA[s]; vec2 B = uSecB[s];
  vec2 q = p.xz + uSunL.xz * ((A.x - p.y) / max(uSunL.y, 0.12)); vec4 A2 = uSecA[ovSec(q)];
  float v = slab(p, A2.x, A2.y, soft); v *= slab(p, A.z, A.w, soft * 0.6); v *= slab(p, B.x, B.y, soft * 0.6); return v; }
`;
const patch = (m, key, { vPars = '', vBegin = null, vNormal = '', vEnd = '', fPars = '', fColor = '', fLight = '' }, uni) => {
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + vPars);
    if (vNormal) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + vNormal);
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', (vBegin ?? '#include <begin_vertex>') + '\nvWP = transformed;\n' + vEnd);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + fPars)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + fColor)
      .replace('#include <lights_fragment_end>', `${fLight}\n reflectedLight.directDiffuse = vec3(0.0);\n#include <lights_fragment_end>`); };
  m.customProgramCacheKey = () => 'mcg|' + key; return m; };

// ================================================================ SET ================================================
export async function buildMCG(X, o = {}) {
  const T = X.THREE, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(); root.name = 'mcg1981'; const r = K.rng(1981), ud = root.userData, loader = new T.TextureLoader();
  const tag = (m, cls = 'hidden', o2 = {}) => { m.userData.inkClass = cls; m.userData.noCheck = m.userData.noFit = true; m.castShadow = !!o2.cast; m.receiveShadow = !!o2.recv; if (!o2.ray) m.raycast = () => {}; return m; };
  // ---- shared uniforms; the sun is read off the page's shadow-casting light at draw time (frames set it after update())
  const secA = [], secB = []; TYPE.forEach(k => { const s = PROFILE[k].shade; secA.push(new T.Vector4(...s[0], ...s[1])); secB.push(new T.Vector2(...s[2])); });
  const U = { uSunL: { value: V(...SUN).normalize() }, uSecA: { value: secA }, uSecB: { value: secB }, uT: { value: 0 }, uLevel: { value: 0.12 }, uMood: { value: 1 }, uGrow: { value: 0 } };
  let sunRef = null; const _a = V(0, 0, 0), _b = V(0, 0, 0);
  const sunHook = (_r, scene) => { if (!sunRef) scene.traverse(q => { if (!sunRef && q.isDirectionalLight && q.castShadow) sunRef = q; }); if (sunRef) U.uSunL.value.copy(_a.setFromMatrixPosition(sunRef.matrixWorld)).sub(_b.setFromMatrixPosition(sunRef.target.matrixWorld)).normalize(); };
  const hook = (m) => { m.onBeforeRender = sunHook; return m; };

  // ================================================== GROUND: one flat mesh, everything painted in one shader (no layers to z-fight)
  const grassD = ctex(T, 1024, 1024, (x, w, h) => { x.fillStyle = 'rgb(122,122,122)'; x.fillRect(0, 0, w, h); const q = K.rng(5);
    for (let i = 0; i < 260; i++) { const u = q() * w, v = q() * h, s = 20 + q() * 70; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const g = x.createRadialGradient(u + dx, v + dy, 0, u + dx, v + dy, s), c = q() < 0.5 ? '70,80,60' : '165,165,120'; g.addColorStop(0, `rgba(${c},.16)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(u + dx - s, v + dy - s, 2 * s, 2 * s); } }
    for (let i = 0; i < 15000; i++) { const u = q() * w, v = q() * h, l = 14 + q() * 34, a = -Math.PI / 2 + (q() - 0.5) * 1.7, k = i / 15000, b = q(), c = b < 0.42 - k * 0.2 ? '58,72,52' : b < 0.8 ? '150,158,120' : '205,205,140';
      const cx = Math.cos(a) * l, cy = Math.sin(a) * l; for (const dx of [0, u < 60 ? w : u > w - 60 ? -w : 0]) for (const dy of [0, v < 60 ? h : v > h - 60 ? -h : 0]) { x.strokeStyle = `rgba(${c},${0.35 + k * 0.4})`; x.lineWidth = 2 + b * 2.4; x.beginPath(); x.moveTo(u + dx, v + dy); x.quadraticCurveTo(u + dx + cx * 0.4, v + dy + cy * 0.7, u + dx + cx, v + dy + cy); x.stroke(); } } }, false);
  grassD.wrapS = grassD.wrapT = T.RepeatWrapping; grassD.anisotropy = 16;
  const clayD = ctex(T, 1024, 1024, (x, w, h) => { x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, w, h); const q = K.rng(8);
    for (let i = 0; i < 9000; i++) { const u = q() * w, v = q() * h, s = 1 + q() * q() * 7; x.fillStyle = q() < 0.5 ? `rgba(80,70,55,${0.1 + q() * 0.25})` : `rgba(185,180,165,${0.1 + q() * 0.3})`; x.beginPath(); x.ellipse(u, v, s, s * 0.7, q() * 3, 0, TAU); x.fill(); }
    x.lineWidth = 2; for (let i = 0; i < 26; i++) { let u = q() * w, v = q() * h, a = q() * TAU; x.beginPath(); x.moveTo(u, v); for (let k = 0; k < 9; k++) { a += (q() - 0.5) * 1.3; u += Math.cos(a) * 22; v += Math.sin(a) * 22; x.lineTo(u, v); } x.strokeStyle = 'rgba(58,46,34,.5)'; x.lineWidth = 1.5 + q() * 2.4; x.stroke(); }
    for (let i = 0; i < 700; i++) { const u = q() * w, v = q() * h, a = q() * TAU, l = 8 + q() * 20; x.strokeStyle = q() < 0.6 ? 'rgba(200,190,130,.5)' : 'rgba(90,110,60,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke(); } }, false);
  clayD.wrapS = clayD.wrapT = T.RepeatWrapping; clayD.anisotropy = 16;
  // pitch: 4.4 m x 26 m, x -2.2..2.2, z -7..19; alpha = coverage over the grass
  const PZ0 = -7, PZL = 26, PXW = 4.4;
  const pitch = ctex(T, 1536, 8192, (x, w, h) => { const q = K.rng(19), px = w / PXW, pz = h / PZL, X_ = (m) => (m + PXW / 2) * px, Z_ = (m) => (m - PZ0) * pz;
    // ragged strip
    x.beginPath(); const L = [], Rr = []; for (let z = -6.3; z <= 18.4; z += 0.06) { L.push([-1.5 + (q() - 0.5) * 0.11 + Math.sin(z * 3.1) * 0.03, z]); Rr.push([1.5 + (q() - 0.5) * 0.11 + Math.sin(z * 2.3 + 1) * 0.03, z]); }
    [...L, ...Rr.reverse()].forEach(([a, z], i) => (i ? x.lineTo(X_(a), Z_(z)) : x.moveTo(X_(a), Z_(z)))); x.closePath(); x.fillStyle = '#dcc48c'; x.fill(); x.save(); x.clip();
    const B = (n, c, a, s0, s1) => { for (let i = 0; i < n; i++) { const u = q() * w, v = q() * h, s = s0 + q() * (s1 - s0), g = x.createRadialGradient(u, v, 0, u, v, s); g.addColorStop(0, c.replace('A', a)); g.addColorStop(1, c.replace('A', 0)); x.fillStyle = g; x.save(); x.translate(u, v); x.scale(0.6, 1.8); x.translate(-u, -v); x.fillRect(u - s, v - s, 2 * s, 2 * s); x.restore(); } };
    B(150, 'rgba(236,218,166,A)', 0.6, 40, 190); B(110, 'rgba(186,160,98,A)', 0.4, 30, 150); B(70, 'rgba(150,170,86,A)', 0.32, 40, 130);
    for (let i = 0; i < 50; i++) { x.fillStyle = `rgba(${q() < 0.5 ? '255,240,200' : '160,130,80'},.10)`; x.fillRect(q() * w, 0, 10 + q() * 40, h); }          // roller bands
    for (let i = 0; i < 5200; i++) { const u = q() * w, v = q() * h, l = 4 + q() * 12; x.strokeStyle = q() < 0.5 ? 'rgba(120,96,54,.4)' : 'rgba(250,238,200,.55)'; x.lineWidth = 1.5 + q() * 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (q() - 0.5) * 6, v + l); x.stroke(); }
    // cracks: long wandering lines with branches
    const crack = (u, v, a, n, lw) => { x.beginPath(); x.moveTo(u, v); const br = []; for (let k = 0; k < n; k++) { a += (q() - 0.5) * 0.9; u += Math.cos(a) * 26; v += Math.sin(a) * 26; x.lineTo(u, v); if (q() < 0.2 && n > 6) br.push([u, v, a + (q() < 0.5 ? 1 : -1) * 1.1, Math.floor(n / 2), lw * 0.7]); } for (const [e, al] of [[4, 0.13], [2.6, 0.2], [1.2, 0.3], [0, 0.45]]) { x.strokeStyle = `rgba(96,70,38,${al})`; x.lineWidth = lw * 0.4 + e * 0.8; x.stroke(); }  br.forEach(b => crack(...b)); };
    for (let i = 0; i < 46; i++) crack(X_(-1.4 + q() * 2.8), Z_(-6 + q() * 24), q() < 0.75 ? (q() < 0.5 ? 1.4 : -1.5) : q() * TAU, 6 + Math.floor(q() * 12), 2.0 + q() * 2.4);
    // worn footmarks at both ends (batting stance, bowlers' follow-through)
    const worn = (cx, cz, sx, sz, n) => { for (let i = 0; i < n; i++) { const a = q() * TAU, d = Math.sqrt(q()), u = X_(cx + Math.cos(a) * d * sx), v = Z_(cz + Math.sin(a) * d * sz), s = 10 + q() * 26; const cc = ['166,120,70', '138,98,54', '232,206,156'][Math.floor(q() * 3)], R2 = s * 2.4, gg = x.createRadialGradient(u, v, 0, u, v, R2); gg.addColorStop(0, `rgba(${cc},.34)`); gg.addColorStop(1, `rgba(${cc},0)`); x.fillStyle = gg; x.fillRect(u - R2, v - R2, 2 * R2, 2 * R2); } for (let i = 0; i < n * 2; i++) { const a = q() * TAU, d = q(), u = X_(cx + Math.cos(a) * d * sx), v = Z_(cz + Math.sin(a) * d * sz); x.fillStyle = q() < 0.6 ? 'rgba(86,58,32,.75)' : 'rgba(246,224,180,.7)'; x.beginPath(); const L_ = 2 + q() * 5; x.moveTo(u - L_, v); x.lineTo(u + (q() - 0.5) * 3, v - L_ * 0.7); x.lineTo(u + L_, v + (q() - 0.5) * 4); x.lineTo(u, v + L_ * 0.8); x.fill(); } };
    worn(0.45, -2.75, 0.5, 0.5, 60); worn(-0.35, -2.7, 0.35, 0.45, 26); worn(0.5, 14.7, 0.4, 0.8, 60); worn(-0.5, 14.8, 0.35, 0.7, 45); worn(0.55, 12.6, 0.25, 1.0, 30); worn(-0.5, -1.0, 0.25, 1.0, 26); worn(0, 6, 0.6, 2.4, 40);
    x.restore();
    // whitewashed creases (chalky, slightly scuffed), some of them out over the grass
    const line = (x0, z0, x1, z1, wd = 0.075) => { const n = 80; for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i <= n; i++) { const u = X_(x0 + (x1 - x0) * i / n) + (q() - 0.5) * 3, v = Z_(z0 + (z1 - z0) * i / n) + (q() - 0.5) * 3; i ? x.lineTo(u, v) : x.moveTo(u, v); } x.lineCap = 'butt'; x.lineWidth = wd * px * (1 - k * 0.14); x.strokeStyle = `rgba(255,255,250,${0.62})`; x.stroke(); }
      for (let i = 0; i < 90; i++) { const f = q(), u = X_(x0 + (x1 - x0) * f) + (q() - 0.5) * wd * px, v = Z_(z0 + (z1 - z0) * f) + (q() - 0.5) * wd * px; x.fillStyle = 'rgba(196,166,112,.45)'; x.fillRect(u, v, 2 + q() * 4, 2 + q() * 4); } };
    for (const [z, s] of [[-4, 1], [16.1, -1]]) { line(-1.32, z, 1.32, z); line(-1.95, z + s * 1.22, 1.95, z + s * 1.22); for (const e of [-1, 1]) line(e * 1.32, z + s * 1.22, e * 1.32, z - s * 1.25); } });
  pitch.flipY = false; pitch.anisotropy = 16; pitch.wrapS = pitch.wrapT = T.ClampToEdgeWrapping;
  const GU = { ...U, tGrass: { value: grassD }, tClay: { value: clayD }, tPitch: { value: pitch } };
  const GL_GRASS = /* glsl */`
    float sq(float v, float e){ return smoothstep(-e, e, sin(v)); }
    // mown pattern, set coordinates: straight stripes along the pitch, cross stripes, rings near the fence
    vec3 mown(vec2 p){ float R = length((p - vec2(0.0, 6.0)) / vec2(${OVAL.a.toFixed(1)}, ${OVAL.b.toFixed(1)})); float wob = 0.10 * sin(p.y * 0.9) + 0.07 * sin(p.x * 1.3 + p.y * 0.37);
      float a = sq((p.x + wob) * 3.14159 / 3.6 + 1.5708, 0.16), b = sq((p.y + wob - 6.0) * 3.14159 / 7.2, 0.1), c = sq(R * 3.14159 * 15.0, 0.16); float k = mix(a * 0.72 + b * 0.28, c, smoothstep(0.775, 0.78, R));
      vec3 g = mix(vec3(0.040, 0.180, 0.030), vec3(0.108, 0.318, 0.044), k);
      float sqr = smoothstep(13.2, 13.0, abs(p.x)) * smoothstep(12.8, 12.6, abs(p.y - 6.05)); float st = floor((p.x + 1.5) / 3.0); g = mix(g, mix(g * 1.06 + vec3(0.018, 0.02, 0.0), vec3(0.185, 0.345, 0.070), 0.3 + 0.32 * fract(sin(st * 12.7) * 43.7)), sqr); return g; }`;
  { const sh = [], idx = [], nR = 40, nA = 168; for (let j = 0; j <= nR; j++) for (let i = 0; i <= nA; i++) { const p = i / nA * TAU, R = (Rphi(p) + 5.2) * Math.pow(j / nR, 1.3); sh.push(OVAL.cx + Math.sin(p) * R, 0, OVAL.cz + Math.cos(p) * R); if (j < nR && i < nA) { const a = j * (nA + 1) + i, b = a + nA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(sh, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(sh.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(sh.length / 3 * 2), 2)); g.setIndex(idx);
    const m = patch(new T.MeshLambertMaterial({ color: '#ffffff' }), 'ground', { fPars: GL_OVAL + GL_GRASS + 'uniform sampler2D tGrass, tClay, tPitch;',
      fColor: /* glsl */`{ vec2 p = vWP.xz; vec3 big = texture2D(tGrass, p * 0.041 + 0.3).rgb, mid = texture2D(tGrass, p.yx * 0.23).rgb, fine = texture2D(tGrass, p * 0.83).rgb;
        vec3 g = mown(p) * (0.55 + 0.9 * big) * (0.76 + 0.48 * mid) * (0.25 + 1.5 * fine * vec3(1.02, 1.0, 0.9));
        vec2 e = p - vec2(0.0, 6.0); float d = length(e) - ovR(e);
        vec2 pu = vec2((p.x + 2.2) / 4.4, (p.y + 7.0) / 26.0);
        if (abs(p.x) < 2.2 && pu.y > 0.0 && pu.y < 1.0) { vec4 c = texture2D(tPitch, pu); vec3 cl = texture2D(tClay, p * 0.9).rgb * mix(vec3(0.5), texture2D(tClay, p.yx * 0.31).rgb, 0.12) * 4.0; cl *= mix(vec3(1.0), texture2D(tClay, p * 3.3 + 0.17).rgb * 2.0, 0.65); g = mix(g, c.rgb * mix(vec3(1.0), cl, 0.8), c.a); }
        if (d > 0.35) { vec3 path = vec3(0.60, 0.30, 0.17) * (0.5 + texture2D(tClay, p * 0.6).r); g = mix(g, path, smoothstep(0.35, 0.5, d)); }
        diffuseColor.rgb = g; }`, fLight: 'if (dot(vWP.xz, vWP.xz) > 300.0) sunVis *= standSun(vWP, 0.7);' }, GU);
    const f = hook(tag(new T.Mesh(g, m), 'silhouette', { recv: true })); f.name = 'ground'; f.frustumCulled = false; root.add(f); }

  // ================================================== 3D BLADES: a patch that follows the camera on a fixed world grid
  { const P = [], Hh = [], q = K.rng(77), NB = 7; for (let b = 0; b < NB; b++) { const a = q() * TAU, d = 0.012 + q() * 0.055, x0 = Math.cos(a) * d, z0 = Math.sin(a) * d, f = q() * TAU, w = 0.0036 + q() * 0.003, h = 0.55 + q() * 0.45, l = (q() - 0.5) * 0.05, l2 = (q() - 0.5) * 0.05, cx = Math.cos(f) * w, cz = Math.sin(f) * w;
      P.push(x0 - cx, 0, z0 - cz, x0 + cx, 0, z0 + cz, x0 + l, h, z0 + l2); Hh.push(0, 0, 1); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aH', new T.Float32BufferAttribute(Hh, 1));
    const R = 6, st = 0.1, off = []; for (let i = -R / st; i <= R / st; i++) for (let j = -R / st; j <= R / st; j++) if (Math.hypot(i, j) * st < R) off.push(i, j); g.setAttribute('aO', new T.InstancedBufferAttribute(new Float32Array(off), 2)); g.instanceCount = off.length / 2;
    U.uGrid = { value: new T.Vector2() }; U.uFoc = { value: new T.Vector2() }; Object.assign(GU, { uGrid: U.uGrid, uFoc: U.uFoc });
    const m = patch(new T.MeshLambertMaterial({ color: '#ffffff', side: T.DoubleSide }), 'blades', { vPars: GL_GRASS + 'attribute vec2 aO; attribute float aH; uniform vec2 uGrid, uFoc; uniform float uT; varying vec3 vBl;\nfloat hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      vBegin: /* glsl */`vec2 gc = aO + uGrid; vec2 jt = vec2(hh(gc), hh(gc + 7.3)); vec2 wp = (gc + jt) * ${st}; float ro = hh(gc + 3.1) * 6.283; mat2 rm = mat2(cos(ro), -sin(ro), sin(ro), cos(ro));
        float edge = max(abs(wp.x) - 1.5, max(-6.3 - wp.y, wp.y - 18.4)); float keep = edge > -0.02 ? 1.0 : (edge > -0.14 && hh(gc + 1.7) < 0.35 ? 0.7 : 0.0);
        float crs = 1.0 - step(abs(abs(wp.y - 6.05) - 8.83), 0.09) * step(abs(wp.x), 2.0) * 0.75;
        float fade = 1.0 - smoothstep(${(R * 0.6).toFixed(2)}, ${(R * 0.98).toFixed(2)}, length(wp - uFoc)); float tuft = edge > 0.0 && edge < 0.22 ? 1.0 + 0.9 * hh(gc + 5.0) : 1.0;
        float hgt = (0.030 + 0.026 * hh(gc + 9.0)) * keep * tuft * crs * fade; vec2 bl = rm * position.xz; float wv = sin(uT * 2.3 + wp.x * 1.7 + wp.y * 1.1) * 0.006 * aH;
        vec3 transformed = vec3(wp.x + bl.x * (keep > 0.0 ? 1.0 : 0.0) + wv, position.y * hgt - (keep * fade < 0.02 ? 0.05 : 0.0), wp.y + bl.y);
        vBl = mown(wp) * mix(0.50, 1.45, aH) * (0.8 + 0.45 * hh(gc + 2.2)) * mix(vec3(1.0), vec3(1.25, 1.08, 0.8), step(0.8, hh(gc + 4.4)));`,
      fPars: 'varying vec3 vBl;', fColor: 'diffuseColor.rgb = vBl;', fLight: 'geometryNormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);' }, GU);
    const f = tag(new T.Mesh(g, m), 'hidden', { recv: true }); f.frustumCulled = false; f.name = 'blades'; root.add(f); ud.blades = f; ud._grid = [st, R]; }

  // ================================================== STANDS
  const bendGeo = (g0, i, yaw = 0) => { const g = g0.clone(), p = g.attributes.position, n = g.attributes.normal, out = new Float32Array(p.count * 3), on = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) { const ph = i * DPHI - p.getX(k) / W * DPHI, d = -p.getZ(k), R = Rphi(ph) + d, s = Math.sin(ph), c = Math.cos(ph); out[k * 3] = OVAL.cx + s * R; out[k * 3 + 1] = p.getY(k); out[k * 3 + 2] = OVAL.cz + c * R;
      const nx = n.getX(k), ny = n.getY(k), nz = n.getZ(k); on[k * 3] = -nx * c - nz * s; on[k * 3 + 1] = ny; on[k * 3 + 2] = nx * s - nz * c; }
    g.setAttribute('position', new T.BufferAttribute(out, 3)); g.setAttribute('normal', new T.BufferAttribute(on, 3)); g.computeBoundingSphere(); return g; };
  const FL_SUN = 'sunVis *= standSun(vWP, 0.12);';
  const standMat = (key, map, light, extra = {}) => patch(new T.MeshLambertMaterial({ map, side: T.DoubleSide, ...extra }), 'stand' + (light ? 'L' : 'P') + (extra.vertexColors ? 'v' : ''), { fPars: GL_OVAL + (light ? 'uniform sampler2D tLight;' : ''),
    fLight: light ? /* glsl */`{ ${FL_SUN} float ao = dot(texture2D(tLight, vMapUv).rgb, vec3(0.3333)); ao = ao * ao * 4.0; ao = clamp(pow(ao, 0.62) * 1.12, 0.30, 1.15);
      float s_ = sunVis * smoothstep(0.0, uTerm, dot(geometryNormal, directionalLights[0].direction)); diffuseColor.rgb *= mix(ao, mix(1.0, min(ao, 1.0), 0.45), s_); }` : FL_SUN }, light ? { ...U, tLight: { value: light } } : U);
  const stands = new T.Group(); root.add(stands); let baked = null;
  if (!o.noBake) try { baked = await loadBake(T, loader, o.dir || '../blender-sets/sets/mcg1981/', standMat); } catch (e) { console.error('mcg: no bake, rough stands', e.message); }
  ud.baked_ = !!baked;
  const PROPSB = {};
  if (baked) { for (const [n, m] of Object.entries(baked)) { if (n.startsWith('p_')) { PROPSB[n.slice(2)] = m; continue; } }
    TYPE.forEach((k, i) => { for (const n of ['fence', 'seg' + k]) { const b = baked[n]; if (!b) continue; const m = hook(tag(new T.Mesh(bendGeo(b.geometry, i), b.material), n === 'fence' ? 'hidden' : 'world')); stands.add(m); }
      const nx = TYPE[(i + 1) % N], pv = TYPE[(i + N - 1) % N]; for (const [q, sd] of [[nx, -1], [pv, 1]]) if (q !== k && baked['end' + k]) { const g = baked['end' + k].geometry.clone(); g.translate(sd * W / 2, 0, 0); stands.add(hook(tag(new T.Mesh(bendGeo(g, i), baked['end' + k].material), 'world'))); } }); }
  else TYPE.forEach((k, i) => { const g = roughSeg(T, k); stands.add(hook(tag(new T.Mesh(bendGeo(g, i), (ud._rough ??= standMat('r', null, null, { vertexColors: true }))), 'world'))); });

  // dark green windbreak cloth behind the white pickets
  { const g = new T.CylinderGeometry(1, 1, 0.7, 168, 1, true), p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const ph = Math.atan2(p.getX(i), p.getZ(i)), q = polar(T, ph, 0.1); p.setXYZ(i, q.x, p.getY(i) + 0.38, q.z); nn.setXYZ(i, -Math.sin(ph), 0, -Math.cos(ph)); } const m = hook(tag(new T.Mesh(g, patch(new T.MeshLambertMaterial({ color: '#1c6e45', side: T.DoubleSide }), 'cloth', { fPars: GL_OVAL, fLight: FL_SUN }, U)), 'hidden')); m.frustumCulled = false; root.add(m); }
  // painted boards along the front wall
  { const TX = ['TEA', 'PIES', 'SUNNY PAINTS', 'COLD DRINKS', 'BIG AL\'S TYRES', 'HATS', 'GOOD BREAD', 'ROSS & SONS', 'ICE CREAM', 'TOP HAT FANS', 'SAUSAGES', 'TILES', 'BOOTS', 'MATES HARDWARE', 'MILK', 'LEMONADE'], BG = ['#e0262c', '#ffd21c', '#1f63d0', '#ffffff', '#1c1c24', '#ff8a1c', '#fff2c8', '#1f8a3c', '#ff9ac4', '#18b0c8', '#ffffff', '#e8402c', '#ffd21c', '#1f4ab0', '#ffffff', '#fde04a'], FG = ['#ffffff', '#d8282a', '#ffffff', '#1f63d0', '#ffd21c', '#ffffff', '#a04a18', '#ffffff', '#ffffff', '#ffffff', '#d8282a', '#fff2c8', '#1c1c24', '#ffffff', '#1f63d0', '#1f8a3c'];
    const at = ctex(T, 2048, 2048, (x) => { const q = K.rng(3); for (let i = 0; i < 16; i++) { const u = (i % 2) * 1024, v = Math.floor(i / 2) * 256; x.save(); x.beginPath(); x.rect(u, v, 1024, 256); x.clip(); x.fillStyle = BG[i]; x.fillRect(u, v, 1024, 256); if (i % 3 === 1) { x.fillStyle = FG[i]; x.fillRect(u, v + 26, 1024, 14); x.fillRect(u, v + 216, 1024, 14); }
        x.fillStyle = FG[i]; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = 190; x.font = FONT(fs); while (x.measureText(TX[i]).width > 900) x.font = FONT(fs -= 8); x.fillText(TX[i], u + 512, v + 138); if (TX[i].length < 6) for (const s of [-1, 1]) { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, R1 = k % 2 ? 30 : 72; x.lineTo(u + 512 + s * 405 + Math.cos(a) * R1, v + 132 + Math.sin(a) * R1); } x.closePath(); x.fill(); }
        for (let k = 0; k < 90; k++) { x.fillStyle = q() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(40,20,10,.10)'; x.fillRect(u + q() * 1024, v + q() * 256, 4 + q() * 60, 2 + q() * 4); } x.lineWidth = 12; x.strokeStyle = INK; x.strokeRect(u + 5, v + 5, 1014, 246); x.restore(); } });
    const pos = [], nor = [], uv = [], idx = [], nB = N * 2, S = 6; for (let b = 0; b < nB; b++) { const e = (b * 7 + Math.floor(b / 16) * 3) % 16, u0 = (e % 2) / 2, v1 = 1 - Math.floor(e / 2) / 8; for (let i = 0; i <= S; i++) { const ph = (b - 0.5 + 0.012 + 0.976 * i / S) * TAU / nB, p = polar(T, ph, 3.93); for (const [y, vv] of [[0.92, v1 - 0.125 + 0.002], [2.2, v1 - 0.002]]) { pos.push(p.x, y, p.z); nor.push(-Math.sin(ph), 0, -Math.cos(ph)); uv.push(u0 + (1 - i / S) * 0.5, vv); } if (i < S) { const a = (b * (S + 1) + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = hook(tag(new T.Mesh(g, standMat('ads', at, null)), 'world')); m.frustumCulled = false; root.add(m); }

  // ================================================== CROWD
  const atlas = crowdAtlas(T); { const list = TYPE.map(() => []), add = (i, ph, d, y, k, s = 1, f = r() < 0.5 ? -1 : 1, calm = 0) => { const p = polar(T, ph, d, y); list[i].push([p.x, p.y, p.z, k, r() * TAU, calm ? 2 : r(), s * (0.93 + r() * 0.14), f]); }; let last = -1;
    const pick = () => { let k; do k = r() < 0.045 ? 72 + Math.floor(4 + r() * 4) : Math.floor(r() * 24); while (k === last); last = k; return k; };
    TYPE.forEach((k, i) => { PROFILE[k].tiers.forEach((t, ti) => { for (let j = 0; j < t.n; j++) { const d = t.d + j * DEPTH + 0.5, y = t.y + j * t.rise, w = DPHI * (Rphi(i * DPHI) + d), n = Math.round(w / 1.12), sc = w / W;
        for (let q = 0; q < n; q++) { const x = (q + 0.25 + (j % 2) * 0.5) / n * w - w / 2, lx = x / sc; if (Math.abs(lx) < 0.75) { if (r() < 0.05) add(i, i * DPHI - lx / W * DPHI, d, y, 72 + Math.floor(r() * 2), 1.02, 1, 1); continue; } if (ti === 0 && j >= VOM[0] - 1 && j <= VOM[1] && Math.abs(lx) < VOM[2]) continue;
          if (r() < 0.018) continue; add(i, i * DPHI - (lx + (r() - 0.5) * 0.16) / W * DPHI, d + (r() - 0.5) * 0.24, y + (r() < 0.03 ? 0.28 : 0), pick()); } } });
      // people on the grass behind the fence: police, cameramen, kids, sellers
      for (let q = 0; q < 5; q++) if (r() < 0.8) { const ph = (i - 0.5 + (q + r() * 0.8) / 5) * DPHI; add(i, ph, 1.3 + r() * 1.7, r() < 0.3 ? -0.25 : 0.0, r() < 0.55 ? 72 + Math.floor(r() * 4) : 23, 0.98, 1, r() < 0.6 ? 1 : 0); } });
    const mat = patch(new T.MeshLambertMaterial({ map: atlas, alphaTest: 0.5, side: T.DoubleSide }), 'crowd', { vPars: GL_OVAL + 'attribute vec3 iP; attribute vec4 iR; attribute float iF; uniform float uT, uLevel, uMood; varying float vSh;',
      vNormal: 'objectNormal = vec3(0.0, 1.0, 0.0);',
      vBegin: /* glsl */`float act = step(iR.z, uLevel); float ex = step(71.5, iR.x); float pz = ex > 0.5 ? 0.0 : act * uMood; float cell = iR.x + 24.0 * pz; vMapUv = (vec2(mod(cell, 16.0), 4.0 - floor(cell / 16.0 + 0.001)) + vec2(iF > 0.0 ? uv.x : 1.0 - uv.x, uv.y)) / vec2(16.0, 5.0);
        vec3 cl = cameraPosition - modelMatrix[3].xyz; vec2 tc = normalize(cl.xz - iP.xz); vec2 rt = vec2(tc.y, -tc.x);
        float ph = iR.y, sp = 0.8 + 0.4 * fract(ph * 3.7), hy = uv.y;
        float jump = act * (uMood < 1.5 ? 1.0 : 0.35) * max(0.0, sin(uT * 7.0 * sp + ph)) * 0.30 * uLevel + (1.0 - act) * 0.03 * sin(uT * 2.0 * sp + ph);
        float sway = (0.02 + 0.05 * uLevel) * sin(uT * 1.6 * sp + ph) * hy + act * 0.13 * sin(uT * (uMood < 1.5 ? 6.0 : 4.2) * sp + ph * 1.7) * smoothstep(0.35, 0.9, hy) + (1.0 - act) * 0.05 * smoothstep(0.0, 1.0, sin(uT * 0.55 * sp + ph * 2.0)) * hy;
        float drop = act * uMood > 1.5 ? 0.05 * sin(uT * 9.0 * sp + ph) * smoothstep(0.3, 0.6, hy) * step(0.28, abs(uv.x - 0.5)) : 0.0;
        vec3 transformed = iP + vec3(rt.x, 0.0, rt.y) * ((uv.x - 0.5) * 1.62 * iR.w + sway) + vec3(0.0, uv.y * 2.42 * iR.w - 0.42 + jump + drop, 0.0); vSh = standSun(iP + vec3(0.0, 1.2, 0.0), 0.5);`,
      fPars: 'varying float vSh;', fColor: 'diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.1)) * mix(1.22, 0.76, vSh);', fLight: 'sunVis = vSh; geometryNormal = directionalLights[0].direction;' }, U);
    mat.alphaToCoverage = true; const quad = new T.PlaneGeometry(1, 1); let tot = 0;
    list.forEach((L, i) => { const g = new T.InstancedBufferGeometry(); g.index = quad.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, quad.attributes[k]); g.instanceCount = L.length; tot += L.length;
      // near rows last would overdraw: sort front rows first
      L.sort((a, b) => Math.hypot(a[0], a[2] - 6) - Math.hypot(b[0], b[2] - 6));
      g.setAttribute('iP', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(q => q.slice(0, 3))), 3)); g.setAttribute('iR', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(q => q.slice(3, 7))), 4)); g.setAttribute('iF', new T.InstancedBufferAttribute(new Float32Array(L.map(q => q[7])), 1));
      const c = polar(T, i * DPHI, 14, 10); g.boundingSphere = new T.Sphere(c, 24); const m = hook(tag(new T.Mesh(g, mat), 'hidden')); m.renderOrder = 1; root.add(m); }); ud.people = tot; }

  // ================================================== FLAGS (roof poles) and BANNERS / hand flags in the crowd: one instanced waving cloth
  { const FC = [['#1f8a3c', '#ffd21c'], ['#e0262c', '#ffffff'], ['#1f63d0', '#ffffff'], ['#ffd21c', '#1f8a3c'], ['#ffffff', '#1c1c24'], ['#ff8a1c', '#fff2c8'], ['#18b0c8', '#ffffff'], ['#8a4fd0', '#ffd21c']], BT = ['SIX!', 'HOWZAT?', 'GO BOYS', 'WE LOVE CRICKET', 'BOWL HIM!', 'HIT IT!', 'HI MUM', 'ONE BALL TO GO'];
    const at = ctex(T, 1024, 1024, (x) => { for (let i = 0; i < 8; i++) { const u = (i % 4) * 256, v = Math.floor(i / 4) * 160, [a, b] = FC[i]; x.fillStyle = a; x.fillRect(u, v, 256, 160); x.fillStyle = b; if (i % 4 === 0) x.fillRect(u, v + 54, 256, 52); if (i % 4 === 1) { x.fillRect(u + 100, v, 40, 160); x.fillRect(u, v + 60, 256, 40); } if (i % 4 === 2) for (let k = 0; k < 4; k++) x.fillRect(u, v + k * 40, 256, 20); if (i % 4 === 3) { x.beginPath(); x.moveTo(u, v); x.lineTo(u + 130, v + 80); x.lineTo(u, v + 160); x.fill(); } x.lineWidth = 7; x.strokeStyle = INK; x.strokeRect(u + 3, v + 3, 250, 154); }
      for (let i = 0; i < 8; i++) { const u = (i % 2) * 512, v = 352 + Math.floor(i / 2) * 160; x.fillStyle = ['#ffffff', '#fff6d8', '#ffffff', '#fde04a'][i % 4]; x.fillRect(u, v, 512, 160); x.fillStyle = ['#d8282a', '#1f4ab0', '#1f8a3c', '#1c1c24'][(i * 3) % 4]; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 118; x.font = FONT(f); while (x.measureText(BT[i]).width > 460) x.font = FONT(f -= 4); x.fillText(BT[i], u + 256, v + 88); x.lineWidth = 9; x.strokeStyle = INK; x.strokeRect(u + 4, v + 4, 504, 152); } });
    const L = [], cellF = (i) => [(i % 4) / 4, 1 - (Math.floor(i / 4) + 1) * 160 / 1024, 0.25, 160 / 1024], cellB = (i) => [(i % 2) / 2, 1 - (352 + (Math.floor(i / 2) + 1) * 160) / 1024, 0.5, 160 / 1024];
    const poles = [], pole = (p, y0, h, rad) => poles.push([p, y0, h, rad]);
    TYPE.forEach((k, i) => { for (const e of k === 'C' ? [0] : [-0.25, 0.25]) { const ph = (i + e) * DPHI, y = { A: 27.3, B: 19.4, C: 10.6 }[k], d = { A: 13.2, B: 18.2, C: 20.6 }[k], h = { A: 4.4, B: 4, C: 6 }[k], p = polar(T, ph, d); pole(p, y, h, 0.06); L.push({ p: [p.x, y + h - 0.95, p.z], c: cellF((i * 5 + (e > 0 ? 3 : 0)) % 8), w: 2.9, h: 1.8, m: 0, ph: r() * 6 }); }
      PROFILE[k].tiers.forEach((t, ti) => { for (let q = 0; q < (ti ? 2 : 4); q++) { const j = 1 + Math.floor(r() * (t.n - 2)), ph = (i - 0.45 + r() * 0.9) * DPHI, p = polar(T, ph, t.d + j * DEPTH + 0.35); L.push({ p: [p.x + 0.0, t.y + j * t.rise + 1.95, p.z], c: cellF(Math.floor(r() * 8)), w: 1.15, h: 0.72, m: 1, ph: r() * 6 }); } if (r() < 0.62) { const ph = (i + (r() < 0.5 ? -0.28 : 0.28)) * DPHI, j = Math.floor(2 + r() * 2), p = polar(T, ph, t.d + j * DEPTH + 0.1); L.push({ p: [p.x, t.y + j * t.rise + 1.55, p.z], c: cellB(Math.floor(r() * 8)), w: 4.0, h: 1.25, m: 2, ph: r() * 6 }); } }); });
    const q = new T.PlaneGeometry(1, 1, 8, 1); const g = new T.InstancedBufferGeometry(); g.index = q.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, q.attributes[k]); g.instanceCount = L.length;
    const att = (n, f, s) => g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(L.flatMap(f)), s)); att('iP', a => a.p, 3); att('iC', a => a.c, 4); att('iS', a => [a.w, a.h, a.m, a.ph], 4);
    const mat = patch(new T.MeshLambertMaterial({ map: at, side: T.DoubleSide }), 'flags', { vPars: GL_OVAL + 'attribute vec3 iP; attribute vec4 iC, iS; uniform float uT, uLevel; varying float vSh; varying float vFold;', vNormal: 'objectNormal = vec3(0.0, 1.0, 0.0);',
      vBegin: /* glsl */`vMapUv = iC.xy + iC.zw * uv; vec3 cl = cameraPosition - modelMatrix[3].xyz; vec2 tc = normalize(cl.xz - iP.xz), rt = vec2(tc.y, -tc.x); float u = uv.x, ph = iS.w; vec3 transformed = iP;
        if (iS.z < 0.5) { vec2 wd = normalize(vec2(0.8, 0.6)); float s = dot(rt, wd) >= 0.0 ? 1.0 : -1.0; vec2 dr = normalize(rt * s * 1.4 + wd); float wv = sin(u * 7.0 - uT * 6.5 + ph) * 0.24 * u; vMapUv = iC.xy + iC.zw * uv; transformed += vec3(dr.x, 0.0, dr.y) * u * iS.x + vec3(-dr.y, 0.0, dr.x) * wv + vec3(0.0, (uv.y - 0.5) * iS.y - 0.18 * u * u + 0.07 * sin(u * 6.0 - uT * 6.5 + ph) * u, 0.0); vFold = 0.86 + 0.2 * cos(u * 7.0 - uT * 6.5 + ph) * u; }
        else if (iS.z < 1.5) { float a = sin(uT * (3.0 + 4.0 * uLevel) + ph) * (0.35 + 0.4 * uLevel); vec2 l = vec2(u * iS.x, (uv.y) * iS.y + 0.1 * sin(u * 6.0 - uT * 9.0 + ph) * u); l = mat2(cos(a), sin(a), -sin(a), cos(a)) * (l + vec2(0.0, 0.3)); transformed += vec3(rt.x, 0.0, rt.y) * l.x + vec3(0.0, l.y, 0.0) + vec3(tc.x, 0.0, tc.y) * 0.5; vFold = 0.9 + 0.16 * cos(u * 6.0 - uT * 9.0 + ph); }
        else { transformed += vec3(rt.x, 0.0, rt.y) * (u - 0.5) * iS.x + vec3(0.0, (uv.y - 0.5) * iS.y + (0.05 + 0.12 * uLevel) * sin(uT * 3.0 + ph + u * 2.5), 0.0) + vec3(tc.x, 0.0, tc.y) * (0.6 + 0.08 * sin(u * 9.0 + uT * 2.0)); vFold = 0.93 + 0.09 * sin(u * 9.0 + uT * 2.0); }
        vSh = standSun(iP + vec3(tc.x, 0.0, tc.y), 0.4);`, fPars: 'varying float vSh; varying float vFold;', fColor: 'diffuseColor.rgb *= vFold;', fLight: 'sunVis = vSh; geometryNormal = directionalLights[0].direction;' }, U);
    const m = hook(tag(new T.Mesh(g, mat), 'hidden')); m.frustumCulled = false; m.renderOrder = 2; root.add(m);
    const pg = new T.CylinderGeometry(1, 1, 1, 7), pm = tag(new T.InstancedMesh(pg, new T.MeshLambertMaterial({ color: '#f4f0e6' }), poles.length), 'silhouette'), M4 = new T.Matrix4(); poles.forEach(([p, y, h, rad], i) => pm.setMatrixAt(i, M4.makeScale(rad, h, rad).setPosition(p.x, y + h / 2, p.z))); pm.frustumCulled = false; root.add(pm); }

  // ================================================== SKYLINE, TREES
  { const tw = ctex(T, 4096, 640, (x, w, h) => { const q = K.rng(44); x.clearRect(0, 0, w, h); const COL = ['#b9c6d8', '#d8cdbc', '#a8b8d0', '#c8b09a', '#93a8c6', '#dcd6cc', '#b08a78', '#8fa6bc'];
      for (const [ly, n] of [[0, 46], [1, 40]]) for (let i = 0; i < n; i++) { const bw = 50 + q() * 90, bx = (i + q() * 0.7) * w / n, cl = Math.exp(-Math.pow(((bx / w * 2) % 1 - 0.5) * 3.2, 2)), bh = (ly ? 120 : 170) + q() * (ly ? 130 : 180) + cl * (ly ? 90 : 260), c = COL[Math.floor(q() * COL.length)], y = h - bh; if (bx + bw > w - 4) continue;
        x.fillStyle = ly ? c : K.jitter(c, 1.03); x.fillRect(bx, y, bw, bh); x.fillStyle = 'rgba(50,60,110,.26)'; x.fillRect(bx + bw * 0.66, y, bw * 0.34, bh); const st = Math.floor(q() * 4);
        x.fillStyle = 'rgba(56,84,130,.75)'; if (st === 0) for (let v = y + 12; v < h; v += 15) x.fillRect(bx + 6, v, bw - 12, 7); else if (st === 1) for (let u = bx + 7; u < bx + bw - 7; u += 12) x.fillRect(u, y + 12, 6, bh); else for (let v = y + 12; v < h; v += 16) for (let u = bx + 7; u < bx + bw - 9; u += 13) { x.fillStyle = q() < 0.16 ? 'rgba(255,244,200,.95)' : 'rgba(56,84,130,.7)'; x.fillRect(u, v, 7, 9); }
        x.fillStyle = c; if (q() < 0.5) { x.fillRect(bx + bw * 0.25, y - 16, bw * 0.4, 18); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(bx + bw * 0.25, y - 16, bw * 0.4, 18); } if (q() < 0.35) { x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(bx + bw * 0.4, y); x.lineTo(bx + bw * 0.4, y - 60); x.stroke(); }
        x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(bx, y, bw, bh + 8); }
      x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(150,190,240,.30)'); g.addColorStop(1, 'rgba(205,220,240,.72)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    tw.wrapS = T.RepeatWrapping; tw.repeat.set(2, 1); const m = new T.Mesh(new T.CylinderGeometry(430, 430, 92, 72, 1, true), new T.MeshBasicMaterial({ map: tw, side: T.BackSide, alphaTest: 0.5, color: '#f2f6ff', fog: false })); m.position.set(0, 44, 6); tag(m, 'hidden'); m.renderOrder = -2; root.add(m);
    const tr = ctex(T, 1024, 512, (x) => { const q = K.rng(9); for (let k = 0; k < 2; k++) { const cx = 256 + k * 512; x.fillStyle = '#6a4a34'; x.fillRect(cx - 16, 330, 32, 182); x.lineWidth = 7; x.strokeStyle = INK; x.strokeRect(cx - 16, 330, 32, 190); const B = []; for (let i = 0; i < 95; i++) { const a = q() * TAU, d = Math.sqrt(q()), lob = 1 + 0.16 * Math.sin(a * 5 + k); B.push([cx + Math.cos(a) * d * 178 * lob, 212 + Math.sin(a) * d * 146 * lob, 20 + q() * 24]); } B.sort((a, b) => a[1] - b[1]);
        x.fillStyle = INK; B.forEach(([a, b, s]) => { x.beginPath(); x.arc(a, b, s + 6, 0, TAU); x.fill(); }); B.forEach(([a, b, s]) => { const g = x.createRadialGradient(a - s * 0.35, b - s * 0.45, s * 0.1, a, b, s); g.addColorStop(0, k ? '#a8cc4c' : '#8cc652'); g.addColorStop(0.55, k ? '#6a9c38' : '#4c9640'); g.addColorStop(1, k ? '#3f6e34' : '#2b6a3c'); x.fillStyle = g; x.beginPath(); x.arc(a, b, s, 0, TAU); x.fill(); for (let j = 0; j < 9; j++) { const t = q() * TAU, e = q() * s * 0.85; x.fillStyle = q() < 0.5 ? 'rgba(210,235,120,.45)' : 'rgba(20,60,40,.35)'; x.beginPath(); x.ellipse(a + Math.cos(t) * e, b + Math.sin(t) * e, 5, 3, t, 0, TAU); x.fill(); } }); } });
    const pos = [], uv = [], idx = []; let n = 0; TYPE.forEach((k, i) => { if (k === 'A') return; for (let q = 0; q < 5; q++) { const p = polar(T, (i - 0.5 + (q + r()) / 5) * DPHI, 34 + (q % 2) * 7 + r() * 5), s = 15 + r() * 8, rt = [-Math.cos(i * DPHI), Math.sin(i * DPHI)], v = Math.floor(r() * 2) / 2; for (const [a, b] of [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]]) { pos.push(p.x + rt[0] * a * s, b * s - 0.5, p.z + rt[1] * a * s); uv.push(v + (a + 0.5) * 0.5, b); } idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4; } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const f = tag(new T.Mesh(g, new T.MeshBasicMaterial({ map: tr, alphaTest: 0.5, side: T.DoubleSide, alphaToCoverage: true })), 'hidden'); f.frustumCulled = false; root.add(f); }

  // ================================================== UNIQUE PROPS: scoreboard, sight screens, clock tower
  const placeP = (phi, d, y = 0) => { const h = new T.Group(); h.position.copy(polar(T, phi, d, y)); h.rotation.y = phi + Math.PI; root.add(h); return h; };
  const SB = { phi: 13 * DPHI, d: 15.6, y: 9.6, w: 13.6, h: 7.4, cy: 5.0, z: 0.62 };
  { const h = placeP(SB.phi, SB.d, SB.y), put = (g, n, rough) => { if (PROPSB[n]) { const geo = PROPSB[n].geometry.clone(); g.updateMatrixWorld(true); geo.applyMatrix4(new T.Matrix4().compose(g.position, g.quaternion, g.scale)); geo.computeBoundingSphere(); root.add(hook(tag(new T.Mesh(geo, PROPSB[n].material), 'world'))); } else rough(g); };
    const bx = (g, w, hh, d, x, y, z, c) => { const m = tag(new T.Mesh(new T.BoxGeometry(w, hh, d), new T.MeshLambertMaterial({ color: c })), 'world'); m.position.set(x, y, z); g.add(m); };
    put(h, 'score', g => { bx(g, 16, 10.4, 1.2, 0, 5.2, 0, '#1f4a34'); });
    const cv = document.createElement('canvas'); cv.width = 1632; cv.height = 888; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    const face = tag(new T.Mesh(new T.PlaneGeometry(SB.w, SB.h), new T.MeshLambertMaterial({ map: tx })), 'world'); face.position.set(0, SB.cy, SB.z); h.add(face);
    ud.score = (lines = []) => { const x = cv.getContext('2d'), q = K.rng(6), n = 5, rh = (888 - 24) / n; x.fillStyle = '#153a2a'; x.fillRect(0, 0, 1632, 888); x.textBaseline = 'middle';
      for (let i = 0; i < n; i++) { const [a, b] = String(lines[i] ?? '').split('|'), y = 12 + i * rh, big = i === 0, pl = (u, w2, t, al, c) => { x.fillStyle = big ? '#ffd21c' : '#1c1c24'; x.fillRect(u, y + 8, w2, rh - 16); for (let k = 0; k < 30; k++) { x.fillStyle = q() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; x.fillRect(u + q() * w2, y + 8 + q() * (rh - 20), 10 + q() * 80, 3); } x.lineWidth = 6; x.strokeStyle = big ? '#fff4c0' : '#0c0c12'; x.strokeRect(u + 3, y + 11, w2 - 6, rh - 22); x.fillStyle = c; let f = rh * 0.74; x.font = FONT(f); while (x.measureText(t).width > w2 - 44) x.font = FONT(f -= 3); x.textAlign = al; x.fillText(t, al === 'left' ? u + 26 : u + w2 / 2, y + rh / 2 + 6); };
        if (b == null) pl(14, 1604, a, 'center', big ? '#17121c' : '#ffffff'); else { pl(14, 1120, a, 'left', big ? '#17121c' : '#ffffff'); const ds = b.length <= 3 ? b.padStart(3, ' ').split('') : null; if (ds) ds.forEach((c, k) => pl(1146 + k * 158, 150, c.trim(), 'center', big ? '#17121c' : '#ffe14a')); else pl(1146, 472, b, 'center', big ? '#17121c' : '#ffe14a'); } }
      tx.needsUpdate = true; };
    ud.score(['1 BALL LEFT', 'AUSTRALIA|235', 'NEW ZEALAND|229', 'TO WIN|7', 'BALLS|1']);
    const n = V(-Math.sin(SB.phi), 0, -Math.cos(SB.phi)); ud.board = { at: polar(T, SB.phi, SB.d, SB.y + SB.cy).addScaledVector(n, SB.z), n, w: SB.w, h: SB.h };
    for (const [ph, dd] of [[Math.PI + 0.105, 0], [0.105, 0]]) { const g = placeP(ph, 1.7); put(g, 'screen', q => { bx(q, 7, 4.4, 0.3, 0, 2.9, 0, '#fbfaf4'); }); }
    const tp = 7.5 * DPHI, g = placeP(tp, 62); put(g, 'tower', q => { bx(q, 7, 36, 7, 0, 18, 0, '#c8683c'); }); ud.board.tower = polar(T, tp, 62, 30); }

  // ================================================== STUMPS (live, movable)
  { const wood = new T.MeshStandardMaterial({ color: '#f2c36a', roughness: 0.5 }), band = new T.MeshStandardMaterial({ color: '#d99a3c', roughness: 0.5 }); const sg = new T.LatheGeometry([[0, -0.12], [0.012, -0.05], [0.027, 0], [0.027, 0.775], [0.024, 0.79], [0.012, 0.792], [0.010, 0.784], [0, 0.784]].map(p => new T.Vector2(...p)), 18); const bg = new T.LatheGeometry([[0, -0.066], [0.009, -0.066], [0.009, -0.05], [0.014, -0.045], [0.014, -0.012], [0.02, 0], [0.014, 0.012], [0.014, 0.045], [0.009, 0.05], [0.009, 0.066], [0, 0.066]].map(p => new T.Vector2(...p)), 12); bg.rotateZ(Math.PI / 2);
    const rg = new T.CylinderGeometry(0.0285, 0.0285, 0.03, 18, 1, true); bakeInkNormals(sg, 'cyl');
    ud.stumps = [-4, 16.1].map((z, e) => { const g = new T.Group(); g.position.set(0, 0, z); const st = [], bl = []; for (let i = -1; i <= 1; i++) { const m = new T.Mesh(sg, wood); m.position.x = i * 0.105; for (const y of [0.70, 0.12]) { const b = new T.Mesh(rg, band); b.position.y = y; m.add(b); } g.add(m); st.push(m); } for (const s of [-1, 1]) { const m = new T.Mesh(bg, wood); m.position.set(s * 0.0525, 0.797, 0); g.add(m); bl.push(m); } g.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; q.userData.noCheck = true; } });
      g.name = 'stumps' + e; const rest = [...st, ...bl].map(m => [m, m.position.clone()]); g.userData = { stumps: st, bails: bl, rest() { g.position.set(0, 0, z); g.rotation.set(0, 0, 0); rest.forEach(([m, p]) => { m.position.copy(p); m.rotation.set(0, 0, 0); m.visible = true; }); } }; root.add(g); return g; }); }

  // ================================================== GULLS
  { const q = K.rng(12), n = 11, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.07, 0, -0.1, 0.07, 0, -0.1, 0, 0, 0.24, -0.09, 0, -0.26, 0.09, 0, -0.26, 0, 0, 0.1, ...[-1, 1].flatMap(e => [0, 0, 0.12, 0, 0, -0.06, e * 0.42, 0.1, 0.13, 0, 0, -0.06, e * 0.42, 0.1, -0.02, e * 0.42, 0.1, 0.13, e * 0.42, 0.1, 0.13, e * 0.42, 0.1, -0.02, e * 1.0, 0.0, -0.10])], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(72).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute('iG', new T.InstancedBufferAttribute(new Float32Array([...Array(n)].flatMap(() => [16 + q() * 34, 13 + q() * 12, q() * TAU, 0.10 + q() * 0.07])), 4)); g.instanceCount = n;
    const m = patch(new T.MeshLambertMaterial({ color: '#ffffff', side: T.DoubleSide }), 'gull', { vPars: 'attribute vec4 iG; uniform float uT; varying float vGt;', fPars: 'varying float vGt;', vBegin: 'vGt = mix(0.62, 0.16, smoothstep(0.75, 0.95, abs(position.x))); float a = iG.z + uT * iG.w; float fl = sin(uT * 7.0 + iG.z * 5.0) * smoothstep(-0.3, 0.5, sin(uT * 0.9 + iG.z * 3.0)); vec3 l = position * 1.1; l.y += abs(position.x) * fl * 0.5; vec2 f = vec2(cos(a), -sin(a)); vec3 transformed = vec3(sin(a) * iG.x, iG.y + sin(uT * 0.7 + iG.z) * 0.8, 6.0 + cos(a) * iG.x) + vec3(-f.y, 0.0, f.x) * l.x + vec3(0.0, l.y, 0.0) - vec3(f.x, 0.0, f.y) * l.z;' , fColor: 'diffuseColor.rgb *= vGt;', fLight: 'geometryNormal = directionalLights[0].direction;' }, U);
    const b = tag(new T.Mesh(g, m), 'hidden'); b.frustumCulled = false; root.add(b); }

  // ================================================== API
  ud.marks = { batStumps: V(0, 0, -4), bowlStumps: V(0, 0, 16.1), batsman: V(0.45, 0, -2.9), keeper: V(0, 0, -7), umpire: V(-0.9, 0, 17.5), release: V(0.3, 0, 13), popBat: V(0, 0, -2.78), popBowl: V(0, 0, 14.88), square: V(0, 0, 6), screens: [polar(T, Math.PI + 0.105, 1.7), polar(T, 0.105, 1.7)], boundary: [...Array(8)].map((_, i) => polar(T, i * TAU / 8, -1.5)) };
  ud.crowd = (level = 0.12, mood = 'idle') => { U.uLevel.value = mood === 'idle' ? Math.min(level, 1) * 0.35 : clamp(level); U.uMood.value = mood === 'boo' ? 2 : 1; };
  const cp = V(0, 0, 0), cd = V(0, 0, 0);
  ud.update = (t) => { U.uT.value = t; if (X.cam) { X.cam.updateMatrixWorld(); cp.setFromMatrixPosition(X.cam.matrixWorld); cp.x -= root.position.x; cp.z -= root.position.z; X.cam.getWorldDirection(cd); cd.y = 0; cd.normalize(); const [st, R] = ud._grid; U.uFoc.value.set(cp.x + cd.x * R * 0.72, cp.z + cd.z * R * 0.72); U.uGrid.value.set(Math.round(U.uFoc.value.x / st), Math.round(U.uFoc.value.y / st)); ud.blades.visible = cp.y < 3.2; } };
  ud.sunDir = V(...SUN).normalize(); ud.fog = ['#bcd6f4', 90, 2200]; ud.uniforms = U; ud.crowd(0.4, 'idle'); ud.update(0);
  return root;
}
const VOM = [4, 7, 1.7];   // vomitory in the lower tier: rows from..to, half width (same in mcg1981.py)

// ---- baked parts: set.glb nodes atlas_<k> hold one mesh each; parts.json names the meshes inside an atlas by their x offset
async function loadBake(T, loader, dir, standMat) {
  const base = new URL(dir, import.meta.url).href, info = await (await fetch(base + 'parts.json')).json(), gl = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base + 'set.glb'), out = {};
  for (const [k, parts] of Object.entries(info)) { const tex = async (n, srgb) => { const t = await loader.loadAsync(base + n + '.webp'); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; return t; };
    const [map, light] = await Promise.all([tex(k + '_albedo', true), tex(k + '_light', false)]), mat = standMat(k, map, light); let node = null; gl.scene.traverse(q => { if (q.isMesh && (q.name === 'atlas_' + k || q.parent.name === 'atlas_' + k)) node = q; }); node.updateWorldMatrix(true, false); const g = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry, F = (a) => { const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j); return new T.BufferAttribute(f, a.itemSize); };
    const G = new T.BufferGeometry(); G.setAttribute('position', F(g.attributes.position)); G.setAttribute('normal', F(g.attributes.normal)); G.setAttribute('uv', F(g.attributes.uv)); G.applyMatrix4(node.matrixWorld); const P = G.attributes.position;
    for (const [name, x0] of Object.entries(parts)) { const pick = []; for (let i = 0; i < P.count; i += 3) { const c = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3; if (Math.abs(c - x0) < 30) pick.push(i, i + 1, i + 2); } const q = new T.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) { const s = G.attributes[a], n = s.itemSize, f = new Float32Array(pick.length * n); pick.forEach((i, j) => { for (let c = 0; c < n; c++) f[j * n + c] = s.array[i * n + c]; }); q.setAttribute(a, new T.BufferAttribute(f, n)); } q.translate(-x0, 0, 0); out[name] = { geometry: q, material: mat }; } }
  return out;
}
// ---- rough stands until the bake exists (same profile)
function roughSeg(T, k) { const pos = [], nor = [], col = [], C = (h) => new T.Color(h), P = PROFILE[k]; const box = (x0, x1, d0, d1, y0, y1, c) => { const g = new T.BoxGeometry(x1 - x0, y1 - y0, d1 - d0, 4).toNonIndexed(); g.translate((x0 + x1) / 2, (y0 + y1) / 2, -(d0 + d1) / 2); const q = C(c); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(q.r, q.g, q.b); };
  const h = W / 2; box(-h, h, 0, 0.08, 0, 0.85, '#ffffff'); box(-h, h, 4, 4.6, 0, 2.3, '#e8dcc4'); const seat = { A: ['#2a5ac0', '#e8b820', '#c83028'], B: ['#2f7a44', '#c83028'], C: ['#d8c8a0'] }[k];
  P.tiers.forEach((t, i) => { for (let j = 0; j < t.n; j++) box(-h, h, t.d + j * DEPTH, t.d + (j + 1) * DEPTH, t.y + j * t.rise - 0.7, t.y + j * t.rise, j % 2 ? '#d8ccb4' : seat[i]); if (i) box(-h, h, t.d - 0.5, t.d - 0.2, t.y - 1.6, t.y + 0.7, '#f4ead2'); });
  if (k === 'A') { box(-h, h, 12.6, 30, 26.6, 27.2, '#dfe6ea'); box(-h, h, 28.6, 29.2, 0, 26.6, '#d8c8a8'); for (const x of [-h + 0.2, h - 0.2]) box(x - 0.15, x + 0.15, 18, 18.3, 0, 26.6, '#2f7a54'); } if (k === 'B') { box(-h, h, 12.6, 23, 15.6, 16.0, '#c8402e'); box(-h, h, 22, 22.6, 0, 15.6, '#b45a3a'); } if (k === 'C') box(-h, h, 20.2, 20.6, 0, 11.2, '#b45a3a');
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g; }
