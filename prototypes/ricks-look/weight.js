// weight.js: timing helpers that give the stick figures weight (test, 1 Jan 2027; not a rule until george has seen the clip).
// Everything is a pure function of t, so frames can render in any order.
//   track([[t, v], [t, v, ease], ...])   keyed value; the ease belongs to the move INTO that key (default io)
//   act(t, T, from, to, o)               one action: wind up the other way (o.wind), go fast (o.go), overshoot (o.over), settle (o.settle)
//   ring(t, T, f, d)                     what is left after a hit: a wobble that dies out, 0 before T
//   drag(fn, t, d)                       the same movement, late and softened: heads, loads and arms trail the body
//   fall(s, y0, y1, bounces)             gravity with bounces, s = seconds since it was let go
//   strain(t, a, b, amp)                 the tremble of a limb at its limit
//   footPlan(steps, x0)                  planted feet: steps [{ a, b, i, x, up }] move foot i between a and b; otherwise it does not move at all
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const E = { io: (k) => k * k * (3 - 2 * k), in: (k) => k * k, out: (k) => 1 - (1 - k) ** 2, out3: (k) => 1 - (1 - k) ** 3, in3: (k) => k ** 3, lin: (k) => k };
export function track(keys) { return (t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, v] = keys[i - 1], [b, w, e] = keys[i]; return v + (w - v) * (e || E.io)((t - a) / (b - a)); } return keys.at(-1)[1]; }; }
export function ring(t, T, f = 3, d = 0.16) { const s = t - T; return s <= 0 ? 0 : Math.exp(-s / d) * Math.sin(2 * Math.PI * f * s); }
export function act(t, T, from, to, { wind = 0.12, wt = 0.2, go = 0.14, over = 0.12, settle = 0.3 } = {}) { const D = to - from;
  return track([[T - wt, from], [T, from - D * wind], [T + go, to + D * over, E.out], [T + go + settle, to]])(t); }
export function drag(fn, t, d = 0.07) { return 0.15 * fn(t) + 0.3 * fn(t - d * 0.5) + 0.35 * fn(t - d) + 0.2 * fn(t - d * 1.6); }
export function fall(s, y0, y1, bounces = [0.12], g = 9.8) { if (s <= 0) return y0; const T = Math.sqrt(2 * (y0 - y1) / g); if (s < T) return y0 - g * s * s / 2; let q = s - T;
  for (const b of bounces) { if (q < b) return y1 + g / 2 * q * (b - q); q -= b; } return y1; }
export const fallTime = (y0, y1, g = 9.8) => Math.sqrt(2 * (y0 - y1) / g);
export const strain = (t, a, b, amp) => (t < a || t > b ? 0 : amp * Math.min(1, (t - a) / 0.15, (b - t) / 0.1) * (0.6 * Math.sin(t * 19) + 0.4 * Math.sin(t * 13 + 1)));   // under 20 rad/s: no shimmer at 30 fps
export function footPlan(steps, x0) { return (t) => { const x = [...x0], y = [0, 0]; for (const s of steps) { if (t >= s.b) x[s.i] = s.x; else if (t > s.a) { const k = (t - s.a) / (s.b - s.a); x[s.i] += (s.x - x[s.i]) * E.io(k); y[s.i] = (s.up ?? 0.07) * Math.sin(Math.PI * k); } } return { x, y }; }; }
