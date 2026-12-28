// Blurred camera flights: instead of cutting, the camera flies to the next framing in 0.5-0.9 s with real motion blur, then holds
// on an action. george, 28 Dec 2026, on the test clip (prototypes/blur-flights): "looks really good, not dizzying. if careful, it
// can add dynamism to the vids". How to use it, the settings that worked and the render cost: "Camera flights" in the README here.
//
//   import * as FLY from '../../prototypes/ricks-look/flights.js';
//   const path = FLY.flightPath({ holds: [h0, h1, h2], flights: [{ t0: 2.4, t1: 3.3, lift: 15.5, shape: 'over' }, { t0: 5.4, t1: 6, lift: 0.9 }] });
//   path.camAt(t) -> { p, l, fov, dof, focus, far, e }        // the one continuous camera; e: 0 in a hold, 0..1 along a flight
//   const MB = FLY.motionBlur({ THREE, camAt: path.camAt, shutter: path.shutter, renderAt, gl: document.getElementById('gl') });
//   window.renderFrame = (t) => { MB.render(t); caption(t); };   // captions stay sharp: they are not part of the blur
import { smoother } from './cam.js';
const FPS = 30, lerp = (a, b, k) => a + (b - a) * k, clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const D2R = Math.PI / 180;

// ---------- the path ----------
// holds: one more than flights. Each is (t) -> { p, l, fov?, dof?, focus? }: camera position, look point, degrees, blur px (CAM.DOFPX), character in focus.
//   A hold is asked for times inside the flights around it too (it keeps moving through them), so it must work for any t.
// flights: { t0, t1 (seconds), lift (metres the path arcs up), shape, fov, dip, shutter }
//   shape 'arc'  (default) a small hop, up and down evenly: for neighbours in the same place
//         'over' steep up at the start, long and gentle down: out over something tall close to the camera (a grandstand)
//         'back' the same path the other way round
//   fov: degrees wider at the top (default 14 for over / back, 4 for arc); dip: how much it looks down there (0.42 / 0.05)
//   shutter: how much of a frame the blur covers (default 0.6 for over / back, 0.45 for arc)
export function flightPath({ holds, flights }) {
  if (holds.length !== flights.length + 1) throw new Error(`flightPath: ${flights.length} flights need ${flights.length + 1} holds, got ${holds.length}`);
  const F = flights.map((f) => { const big = f.shape === 'over' || f.shape === 'back'; return { lift: 1, shape: 'arc', fov: big ? 14 : 4, dip: big ? 0.42 : 0.05, shutter: big ? 0.6 : 0.45, ...f, big }; });
  F.forEach((f, i) => { if (!(f.t1 > f.t0) || (i && f.t0 < F[i - 1].t1)) throw new Error(`flightPath: flight ${i} (${f.t0}-${f.t1} s) is empty or overlaps the one before`); });
  const over = (x) => Math.pow(Math.sin(Math.PI * Math.pow(x, 0.68)), lerp(0.9, 1.5, x));
  const at = (t) => { let i = 0; while (i < F.length && t >= F[i].t1) i++; return i; };
  function camAt(t) { const i = at(t), f = F[i], A = holds[i](t), base = (c) => c.fov ?? 40;
    if (!f || t <= f.t0) return { ...A, fov: base(A), dof: A.dof ?? 0, far: false, e: 0 };
    const B = holds[i + 1](t), e = smoother((t - f.t0) / (f.t1 - f.t0)), s = f.shape === 'over' ? over(e) : f.shape === 'back' ? over(1 - e) : Math.sin(Math.PI * e);
    const p = A.p.clone().lerp(B.p, e); p.y += f.lift * s;
    const da = A.l.clone().sub(A.p), db = B.l.clone().sub(B.p), La = da.length(), Lb = db.length(), d = da.divideScalar(La).lerp(db.divideScalar(Lb), e); d.y -= f.dip * s * s; d.normalize();
    return { p, l: p.clone().addScaledVector(d, lerp(La, Lb, e)), fov: lerp(base(A), base(B), e) + f.fov * s, focus: e < 0.5 ? A.focus : B.focus,
      dof: lerp(A.dof ?? 0, B.dof ?? 0, e) * (1 - Math.min(1, 4 * s)),   // no depth of field in the air: the motion blur does that job
      far: f.big && s > 0.25, e }; }                                     // far: the page should widen its shadow area
  const shutter = (t) => { const f = F[at(t)]; return f && t > f.t0 ? f.shutter : 0; };   // in frames; 0 = a crisp hold
  return { camAt, shutter, flights: F, shots: [0, ...F.flatMap((f) => [f.t0, f.t1])], report: () => report(F, holds) }; }

// What made the test clip comfortable, as numbers. Logs a line per flight and returns the warnings (also logged).
function report(F, holds) { const warn = [];
  F.forEach((f, i) => { const A = holds[i](f.t0), B = holds[i + 1](f.t1), turn = A.l.clone().sub(A.p).angleTo(B.l.clone().sub(B.p)) / D2R, len = f.t1 - f.t0, next = F[i + 1], rest = next ? next.t0 - f.t1 : Infinity;
    console.error(`flight ${i} ${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s, ${A.p.distanceTo(B.p).toFixed(1)} m, turns ${turn.toFixed(0)} deg, then holds ${next ? rest.toFixed(2) + ' s' : 'to the end'}`);
    if (turn > MAX_TURN) warn.push(`flight ${i} turns the view ${turn.toFixed(0)} deg, the approved clip stayed under ${MAX_TURN}: lay the places out so the camera keeps facing the same way`);
    if (len < MIN_LEN - 1e-6) warn.push(`flight ${i} lasts ${len.toFixed(2)} s: under ${MIN_LEN} it gets close to a whip pan, which george found dizzying`);
    if (rest < MIN_HOLD - 1e-6) warn.push(`only ${rest.toFixed(2)} s of hold after flight ${i}: give the eye ${MIN_HOLD} s or more to land`); });
  warn.forEach((w) => console.error('FLIGHT WARNING', w)); return warn; }
// The range of the clip george approved (turns up to 29 deg, flights from 0.52 s, holds from 0.85 s). Outside it is untested, not proven bad.
export const MAX_TURN = 30, MIN_LEN = 0.5, MIN_HOLD = 0.8;

// ---------- one sharp thing to follow ----------
// A thrown or flying object on a big flight: it leaves `from` and reaches `to` on its own arc, and in between rides just in front of
// the lens, sharp, while the world streaks past. Returns { p, k }: position and a scale to multiply its size by.
//   o: ahead (metres in front of the lens), height (of its own arc), grow (extra size while riding), blend (s, in and out)
export function rideAlong(camAt, t, t0, t1, from, to, o = {}) { const { ahead = 4.6, height = 16, grow = 0.9, blend = 0.25 } = o;
  const k = clamp((t - t0) / (t1 - t0)), own = from.clone().lerp(to, k * k * (3 - 2 * k)); own.y += height * Math.sin(Math.PI * k);
  const c = camAt(t), ride = c.p.clone().addScaledVector(c.l.clone().sub(c.p).normalize(), ahead); ride.y += 0.28 * Math.cos(k * 5); ride.z += 0.35 * Math.sin(k * 6 + 0.5);
  const w = ease(t0, t0 + blend, t) * (1 - ease(t1 - blend, t1, t)); return { p: own.lerp(ride, w), k: 1 + grow * w }; }

// ---------- motion blur ----------
// Real blur: a flight frame is the average, in linear light, of 10 to `max` renders spread over the shutter. Holds are one render.
//   renderAt(t) must place the camera at camAt(t), pose everything for t and draw to `gl`; every value a pure function of t.
//   render(t) after a jump in time first renders t once and throws it away: something in the pose still follows the frame before, and
//   without this the first frame of every render chunk had the body twisted for one frame.
// window.NODRAW (contact and overlap checks) and window.NOBLUR (quick drafts) turn the blur off.
export function motionBlur({ THREE, camAt, shutter, renderAt, gl, max = 26, step = 7 }) {
  const W = gl.width, H = gl.height, ctx = (c) => c.getContext('2d', { willReadFrequently: true }), out = document.createElement('canvas'), tmp = document.createElement('canvas');
  for (const c of [out, tmp]) { c.width = W; c.height = H; } out.style.display = 'none'; gl.after(out);   // straight above the picture, below captions and effects
  const ox = ctx(out), tx = ctx(tmp);
  const LIN = new Float32Array(256).map((_, i) => Math.pow(i / 255, 2.2)), ENC = new Uint8ClampedArray(4097).map((_, i) => Math.round(255 * Math.pow(i / 4096, 1 / 2.2)));
  const probe = new THREE.PerspectiveCamera(40, W / H, 0.05, 6000), aim = (t) => { const c = camAt(t); probe.position.copy(c.p); probe.fov = c.fov; probe.updateProjectionMatrix(); probe.lookAt(c.l); probe.updateMatrixWorld(true); };
  // how far the picture moves between two times: the fastest of a few points 6 and 18 m away, in pixels
  function travel(t0, t1) { aim(t0); const pts = [];
    for (const [x, y] of [[0, 0], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.5], [0.7, 0.5]]) for (const d of [6, 18]) pts.push([x, y, new THREE.Vector3(x, y, 0.5).unproject(probe).sub(probe.position).normalize().multiplyScalar(d).add(probe.position)]);
    aim(t1); let m = 0; for (const [x, y, q] of pts) { const s = q.project(probe); m = Math.max(m, s.z > 1 ? 400 : Math.min(600, Math.hypot((s.x - x) * W / 2, (s.y - y) * H / 2))); } return m; }
  let last = null;
  function render(t) { if (last === null || Math.abs(t - last) > 1.5 / FPS) renderAt(t); last = t;
    const sh = window.NODRAW || window.NOBLUR ? 0 : shutter(t) / FPS, px = sh ? travel(t - sh / 2, t + sh / 2) : 0, n = px < 4 ? 1 : Math.min(max, Math.max(10, Math.ceil(px / step)));
    if (n === 1) { renderAt(t); out.style.display = 'none'; return { n, px }; }
    const acc = new Float32Array(W * H * 3);
    for (let i = 0; i < n; i++) { renderAt(t + ((i + 0.5) / n - 0.5) * sh); tx.drawImage(gl, 0, 0); const d = tx.getImageData(0, 0, W, H).data; for (let a = 0, b = 0; b < d.length; b += 4, a += 3) { acc[a] += LIN[d[b]]; acc[a + 1] += LIN[d[b + 1]]; acc[a + 2] += LIN[d[b + 2]]; } }
    const im = ox.createImageData(W, H), o = im.data, k = 4096 / n; for (let a = 0, b = 0; b < o.length; b += 4, a += 3) { o[b] = ENC[Math.min(4096, acc[a] * k | 0)]; o[b + 1] = ENC[Math.min(4096, acc[a + 1] * k | 0)]; o[b + 2] = ENC[Math.min(4096, acc[a + 2] * k | 0)]; o[b + 3] = 255; }
    ox.putImageData(im, 0, 0); out.style.display = 'block'; return { n, px }; }
  return { render }; }
