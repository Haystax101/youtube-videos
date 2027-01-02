// weight.js: movement with weight, the standard on every new Short (george, 1 Jan 2027: "set this quality of heavy animation as standard").
// How to use it: "Movement with weight" in README.md. Worked example: prototypes/weight-timing/shots.js (function after).
// Everything is a pure function of t, so frames can render in any order.
//   track([[t, v], [t, v, ease], ...])   keyed value; the ease belongs to the move INTO that key (default io)
//   act(t, T, from, to, o)               one action: wind up the other way (o.wind), go fast (o.go), overshoot (o.over), settle (o.settle)
//   ring(t, T, f, d)                     what is left after a hit: a wobble that dies out, 0 before T
//   drag(fn, t, d)                       the same movement, late and softened: heads, loads and arms trail the body
//   fall(s, y0, y1, bounces)             gravity with bounces, s = seconds since it was let go
//   strain(t, a, b, amp)                 the tremble of a limb at its limit
//   spring(fn, t, { f, z })              the same movement through a damped spring: starts late, runs past the end, settles
//   carry(c, t, path, o)                 after place() or walkTo(): the body leans and the head trails as the person starts, turns and stops
//   heavy(THREE, c)                      whole-body pose with planted feet and hands at world points, for lifting, dropping, hits, falls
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
const springs = new Map();
function kernel(f, z) { const k = f + '/' + z; if (!springs.has(k)) { const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z), N = 40, S = Math.min(1.6, 4 / (z * w)), h = []; let sum = 0;
  for (let i = 0; i < N; i++) { const s = (i + 0.5) * S / N, v = Math.exp(-z * w * s) * Math.sin(wd * s); h.push([s, v]); sum += v; } springs.set(k, h.map(([s, v]) => [s, v / sum])); } return springs.get(k); }
export function spring(fn, t, { f = 1.7, z = 0.4 } = {}) { let y = 0; for (const [s, w] of kernel(f, z)) y += w * fn(t - s); return y; }
// path(t) gives the ground point { x, z } (world metres) that place() was given for this frame. Call it once a frame, straight after place(), and
// put anything the person holds in the hand after it. Scale o.gain up for a heavy load or a big person (1.5), down for a child or a tiptoe (0.6).
export function carry(c, t, path, { gain = 1, f = 1.7, z = 0.4, max = 0.3 } = {}) {
  const p = path(t), off = (k) => { const d = gain * (spring((q) => path(q)[k], t, { f, z }) - p[k]); return max * Math.tanh(d / max); }, dx = off('x'), dz = off('z');
  const a = c.root.rotation.y, lx = dx * Math.cos(a) - dz * Math.sin(a), lz = dx * Math.sin(a) + dz * Math.cos(a), H = 1.6;
  c.body.rotation.z -= lx / H; c.body.rotation.x += lz / H; c.head.rotation.z -= 0.5 * lx / H; c.head.rotation.x += 0.4 * lz / H; c.root.updateMatrixWorld(true); return { x: lx, z: lz };
}
// const H = heavy(THREE, c);  H.pose(cam, t, expr, { at, ry, dx, dy, lean, fwd, tilt, nod, hx, hy, feet: [L, R], hands: [L, R], o })
//   at: ground point; dy: hips down (-) or up; lean: sideways, fwd: forward (radians, about the feet); tilt, nod, hx, hy: the head on its own, so it can trail
//   feet: world points of the soles (a planted foot gets the same point every frame); hands: world points or null for the pose's own; o: options for place()
//   returns how far each limb fell short of its point in metres: over 0.035 means crouch or step closer
export function heavy(THREE, c) { const V = () => new THREE.Vector3(), Z = 0.55, bean = c.spec?.bean !== false;
  const hand = (w) => { const p = c.body.worldToLocal(w.clone()); if (!bean) return [p.x, p.y, p.z / Z]; const ax = Math.abs(p.x);
    return [ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13, p.z / Z]; };
  const foot = (w) => { const p = c.body.worldToLocal(w.clone()); return [p.x, p.y + 0.028, p.z / Z]; };
  return { c, pose(cam, t, expr, p) { const o = { ...p.o, still: true }, name = p.pose || 'attention'; c.place(cam, p.at, p.ry || 0, name, expr, t, o);
    const set = () => { c.body.position.set(p.dx || 0, p.dy || 0, 0); c.body.rotation.set(p.fwd || 0, 0, p.lean || 0); c.head.position.x = p.hx || 0; c.head.position.y += p.hy || 0; c.head.rotation.z = p.tilt || 0; c.head.rotation.x = p.nod || 0; c.root.updateMatrixWorld(true); };
    set(); const q = { ...o }, F = (p.feet || []).map((f) => f && V().copy(f).add(new THREE.Vector3(0, 0.022, 0))), [L, R] = p.hands || [];
    if (F[0]) q.fl = foot(F[0]); if (F[1]) q.fr = foot(F[1]); if (L) q.hl = hand(L); if (R) q.hr = hand(R); c.pose(name, t, q); set();
    c.legs.forEach((l) => { const r = c.root.worldToLocal(l.shoe.getWorldPosition(V())); l.shadow.position.set(r.x, 0.006, r.z); l.shadow.material.opacity = 0.42 * clamp(1 - Math.max(0, r.y - 0.01) * 4); l.shoe.rotation.z = -(p.lean || 0); });
    const at = (i) => c.legs[i].shoe.getWorldPosition(V()); return { fl: F[0] ? at(0).distanceTo(F[0]) : 0, fr: F[1] ? at(1).distanceTo(F[1]) : 0, hl: L ? c.handWorld('l', V()).distanceTo(L) : 0, hr: R ? c.handWorld('r', V()).distanceTo(R) : 0 }; } }; }
