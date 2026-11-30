// Case File 2D: action helpers (judge + gavel, cell door, raids, props in hand). Added for long-form 004.
import { INK, YEL, RED, drawChar, clamp, lerp, ease, easeOut, easeInOut, rr, fillStroke } from './engine.js';
import { FLOOR } from './sets2.js';

// ---------- props held in the hand (arm-local coords: the arm points +y, the hand is at (0, 76)) ----------
export const gavelHold = (c) => { c.save(); c.translate(0, 74); rr(c, -6, 0, 12, 72, 5); fillStroke(c, '#8a5a34', INK, 3); c.translate(0, 76); rr(c, -32, -15, 64, 30, 9); fillStroke(c, '#6b4226', INK, 3.5); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-26, -10, 52, 6); c.restore(); };
export const cameraHold = (c) => { c.save(); c.translate(0, 84); c.rotate(-Math.PI / 2); rr(c, -26, -18, 52, 36, 6); fillStroke(c, '#22252b', INK, 3); c.beginPath(); c.arc(4, 0, 11, 0, 7); fillStroke(c, '#5a6a80', INK, 2.5); rr(c, -18, -26, 16, 9, 2); fillStroke(c, '#22252b', INK, 2); c.restore(); };
export const torchHold = (on = 1) => (c) => { c.save(); c.translate(0, 80);
  if (on > 0) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, `rgba(255,244,210,${0.45 * on})`); g.addColorStop(1, 'rgba(255,244,210,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-8, 20); c.lineTo(8, 20); c.lineTo(150, 520); c.lineTo(-150, 520); c.closePath(); c.fill(); c.restore(); }
  rr(c, -8, -6, 16, 34, 4); fillStroke(c, '#30343c', INK, 2.5); c.restore(); };
export const mugHold = (c) => { c.save(); c.translate(0, 88); rr(c, -16, -18, 32, 34, 5); fillStroke(c, '#e8e2d4', INK, 3); c.restore(); };
export const cuffsHold = (c) => { c.save(); c.translate(0, 74); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 12, 0, 7); c.stroke(); c.strokeStyle = '#c9ced6'; c.lineWidth = 4; c.stroke(); c.restore(); };
// a box carried in front of the chest, drawn after the character in world coords
export function evidenceBox(c, x, y, face, s = 1) { c.save(); c.translate(x + face * 46 * s, y - 120 * s); c.scale(s, s); rr(c, -58, -44, 116, 88, 5); fillStroke(c, '#c8a46a', INK, 3.5); c.fillStyle = '#f4efe2'; c.fillRect(-40, -12, 80, 24); c.font = '900 15px "Nunito"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = RED; c.fillText('EVIDENCE', 0, 1); c.restore(); }

// ---------- gavel: arm angle for strikes at local times `hits` (keep hits at least 1.3 s apart) ----------
export function gavelArm(L, hits, rest = 1.75, up = 2.75, down = 1.4) {
  let h = null; for (const x of hits) if (L > x - 0.5) h = x;
  if (h == null) return { a: rest, hit: 0 };
  const d = L - h;
  if (d < -0.12) return { a: lerp(rest, up, easeOut(clamp((d + 0.5) / 0.38))), hit: 0 };
  if (d < 0) return { a: lerp(up, down, Math.pow(clamp((d + 0.12) / 0.12), 2)), hit: 0 };
  return { a: lerp(down, rest, easeInOut(clamp((d - 0.25) / 0.5))), hit: clamp(1 - d / 0.3) };
}
// judge behind the courtroom bench (courtroom() bench top is y 470), gavel strikes at local `hits`
export function judge(c, t, L, hits, o = {}) {
  const x = o.x ?? 960, y = 612, s = 1.15, g = gavelArm(L, hits);
  c.save(); c.beginPath(); c.rect(-400, -400, 2720, 872); c.clip();
  drawChar(c, { name: 'Judge', hair: 'side', hairColor: '#d8d8d8', outfit: 'suit', color: '#1c1d24', legs: '#1c1d24', glasses: true, id: 390, x, y, s, face: 0, mood: o.mood || 'neutral', arms: [0.12, g.a], hold: gavelHold, holdSide: 1, qaSkip: true }, t);
  c.restore();
  const bx = x + 214; rr(c, bx - 36, 456, 72, 16, 4); fillStroke(c, '#5a3a24', INK, 3);
  if (g.hit > 0) { c.save(); c.strokeStyle = `rgba(255,236,170,${g.hit})`; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const an = -Math.PI * (0.15 + i * 0.175), r0 = 48, r1 = 48 + 40 * (1 - g.hit * 0.6); c.beginPath(); c.moveTo(bx + Math.cos(an) * r0, 448 + Math.sin(an) * r0 * 0.7); c.lineTo(bx + Math.cos(an) * r1, 448 + Math.sin(an) * r1 * 0.7); c.stroke(); } c.restore(); }
  return g;
}

// ---------- cell front: full-height bars with a sliding door (close 0 = open, 1 = shut) ----------
export function cellFront(c, close, o = {}) {
  const x0 = o.x0 ?? 120, x1 = o.x1 ?? 1800, dx0 = o.door0 ?? 1180, dw = o.doorW ?? 420, top = 90, bot = FLOOR + 40;
  const bar = (x) => { rr(c, x - 8, top, 16, bot - top, 7); fillStroke(c, '#3a4046', INK, 3); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - 4, top + 6, 3, bot - top - 12); };
  const band = (xa, xb, y) => { rr(c, xa, y - 12, xb - xa, 24, 4); fillStroke(c, '#30363c', INK, 3); };
  for (let x = x0; x <= dx0 - 40; x += 92) bar(x);
  for (let x = dx0 + dw + 40; x <= x1; x += 92) bar(x);
  band(x0 - 40, dx0 - 10, top + 20); band(x0 - 40, dx0 - 10, 470); band(dx0 + dw + 10, x1 + 40, top + 20); band(dx0 + dw + 10, x1 + 40, 470);
  const off = (1 - easeInOut(clamp(close))) * (dw + 30), dx = dx0 + off;
  c.save(); c.beginPath(); c.rect(dx0 - 20, -400, x1 - dx0 + 800, 2000); c.clip();
  for (let x = dx + 30; x <= dx + dw - 20; x += 78) bar(x);
  band(dx, dx + dw, top + 20); band(dx, dx + dw, 470); band(dx, dx + dw, bot - 20);
  rr(c, dx + 6, 430, 34, 80, 6); fillStroke(c, '#5a5f66', INK, 3);
  c.restore();
  rr(c, dx0 - 26, top - 10, 20, bot - top + 20, 4); fillStroke(c, '#262b30', INK, 3);
}
// a short white flash (camera, impact); k = seconds since the flash
export function flash(c, k, a = 0.55) { if (k < 0 || k > 0.25) return; c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,255,255,${a * (1 - k / 0.25)})`; c.fillRect(-400, -400, 2720, 1880); c.restore(); }
// walk between points: returns x, walk phase and facing. speed > 1 makes a jog
export function walkPath(L, t0, d, x0, x1, speed = 1) { const w = clamp((L - t0) / d); return { x: lerp(x0, x1, ease(w)), walk: w > 0 && w < 1 ? (L - t0) * 2.2 * speed : 0, face: x1 > x0 ? 1 : -1, moving: w > 0 && w < 1, done: w >= 1, started: w > 0 }; }
