// Camera grammar for the Ricks look (camera study, 29 Nov). 30 fps; px/f quoted at 720 px frame width.
// Measured on chalk / Ricks Clips / mromi's 20 Ricks Shorts:
//   - shots HOLD with a slow push-in (0.12-0.25 %/f, chalk 0.17, Ricks 0.24), never a whole-shot orbit;
//   - reframes are discrete smootherstep BURSTS of ~22 f, 2-4 per 10 s, mostly snap zooms peaking 4-6 %/f,
//     plus trucks (<= half a frame width over 20-30 f) and crane pull-backs (w x1.6-2.5 over 30-60 f);
//   - big changes: hard cut, or a 5 f CROSSFADE / zoom-dissolve on ~30 % of transitions (crossfader() below);
//   - dutch angles HELD for the whole shot on ~25 % of shots (5-12 deg, alternating sign);
//   - whip pans at most once per video (<= 90 px/f, motion blurred); camera kicks only on real impacts.
//
// Usage (page):
//   import * as CAM from '../../prototypes/ricks-look/cam.js';
//   const f = CAM.camPath(THREE, frame, [ {tg, w, yaw, elev, fov, roll, ox, oy},        // the held framing
//                                         {at: 0.6, f: 24, w: 1.4},                      // snap zoom (w x0.6) 0.6 s in
//                                         {at: 1.5, f: 26, ox: 0.3}, ...], {push: .0018});  // truck
//   f(secondsIntoShot) -> {p, l, fov, roll (rad), w}; after cam.lookAt(c.l): if (c.roll) cam.rotateZ(c.roll).
//   frame(tg, w, yaw, elev, fov) is the page's framing helper (camera at yaw/elev from tg showing w metres across).
//   ox / oy shift camera AND look point sideways / up in units of the frame width (thirds: ox = +-0.17 puts the
//   subject on the left / right third; oy = -0.178 lowers the look point by 10 % of frame height = head higher).
export const FPS = 30;
export const smoother = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * x * (x * (6 * x - 15) + 10); };
// frames a glide needs so its peak stays under peakPx (720-wide px/f); smootherstep peak speed = 1.875 x mean
export const glideFrames = (zoomRatio = 1, panFrac = 0, peakPx = 35) =>
  Math.max(18, Math.ceil(1.875 * (Math.abs(Math.log(zoomRatio)) * 734 + panFrac * 720) / peakPx));

const NUM = ['w', 'yaw', 'elev', 'fov', 'roll', 'ox', 'oy'];
// keys[0] is the base framing; later keys are bursts: {at (s from shot start) | T (absolute, needs o.t0), f (frames) |
// dur (s), and any of tg, w, yaw, elev, fov, roll (deg), ox, oy}. Unset fields carry over. o.push: zoom-in per frame
// during the whole shot (0 = locked off). o.zin: zoom-dissolve entry, the shot starts at w x zin and glides to w over
// o.zinF (20) frames. o.pushStop: seconds after which the push stops.
export function camPath(THREE, frame, keys, o = {}) {
  const { push = 0.0018, pushStop = Infinity, t0 = 0, zin = 0, zinF = 20 } = o;
  const full = []; let prev = null;
  for (const k of resolve(keys)) {
    const c = { roll: 0, ox: 0, oy: 0, ...(prev || {}), ...k };
    c.tg = (k.tg || prev.tg).clone();
    c.at = k.T != null ? k.T - t0 : (k.at ?? 0); c.durS = k.dur ?? (k.f ?? 0) / FPS;
    full.push(c); prev = c; }
  const V = new THREE.Vector3(), R = new THREE.Vector3();
  return (u) => {
    let cur = { ...full[0], tg: full[0].tg.clone() };
    for (let i = 1; i < full.length; i++) { const k = full[i]; if (u < k.at) break;
      const x = k.durS > 0 ? smoother((u - k.at) / k.durS) : 1, a = cur, n = { ...k, tg: a.tg.clone().lerp(k.tg, x) };
      for (const f of NUM) n[f] = f === 'w' ? Math.exp(Math.log(a.w) + (Math.log(k.w) - Math.log(a.w)) * x) : a[f] + (k[f] - a[f]) * x;
      cur = n; }
    let w = cur.w * Math.pow(1 - push, Math.max(0, Math.min(u, pushStop)) * FPS);
    if (zin > 0) w *= Math.exp(Math.log(zin) * (1 - smoother(u * FPS / zinF)));
    const c = frame(cur.tg, w, cur.yaw, cur.elev, cur.fov);
    if (cur.ox || cur.oy) { const yr = cur.yaw * Math.PI / 180; R.set(Math.cos(yr), 0, -Math.sin(yr)); V.set(0, 1, 0);
      const sh = R.multiplyScalar(cur.ox * w).addScaledVector(V, cur.oy * w); c.p.add(sh); c.l.add(sh); }
    c.roll = (cur.roll || 0) * Math.PI / 180; c.w = w; return c; };
}
// burst presets (keys for camPath). Times are seconds from the shot start; they start 0-3 f after their word.
export const snap = (at, k = 0.62, f = 24, extra = {}) => ({ at, f, wMul: k, ...extra });          // snap zoom in
export const truck = (at, ox, f = 26, extra = {}) => ({ at, f, ox, ...extra });                    // lateral glide
export const crane = (at, k = 2, f = 45, dElev = 10, extra = {}) => ({ at, f, wMul: k, dElev, ...extra }); // pull back + up
// resolve wMul / dElev relative to the key before (so presets compose)
export function resolve(keys) { let prev = null; return keys.map(k => { const c = { ...k };
  if (prev) { if (c.wMul != null && c.w == null) c.w = prev.w * c.wMul; if (c.dElev != null && c.elev == null) c.elev = prev.elev + c.dElev; }
  delete c.wMul; delete c.dElev; prev = { ...prev, ...c }; return c; }); }

// camera kick: a 7 f decaying sign-flip shake. KICKS = [[t0 seconds, gain]]. Use on real impacts only.
export function kickAt(t, KICKS) { let a = 0; for (const [t0, g] of KICKS) { const n = Math.round((t - t0) * FPS);
  if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * Math.pow(1 - n / 7, 1.5); } return a; }
export function applyKick(cam, a) { if (!a) return; const hf = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), pr = hf / 720;
  cam.rotateY(a * 3 * pr); cam.rotateX(a * 1.8 * pr); cam.rotateZ(a * 0.004); }
// whip pan across a cut: n = frame index relative to the cut (-5..4). Returns the extra yaw (rad) and a horizontal
// blur vector (UV units, for look.js L.whip) at a 0.5 shutter; peak speed peakPx (720-wide px/f).
export function whipAt(n, cam, dir = 1, peakPx = 90) { if (n < -5 || n > 4) return { yaw: 0, blur: 0 };
  const hf = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), A = peakPx / 720 * hf * 10 / 1.875, s = (n + 5) / 10;
  const yaw = dir * A * (smoother(s) - (n < 0 ? 0 : 1)), v = 30 * s * s * (1 - s) * (1 - s) * A / 10;
  return { yaw, blur: dir * 0.5 * (v / hf) / 2 }; }
// at most `max` whips per video (the first ones flagged win); everything else is a hard cut
export function limitWhips(S, max = 1) { let n = 0; S.forEach((s, i) => { s.whip = i > 0 && !!s.whip && n < max; if (s.whip) n++; s.dir = s.dir ?? (i % 2 ? 1 : -1); }); }

// held dutch angles on ~1 shot in `every` (default 4): 5-12 deg alternating sign, skipping shots that set roll/noDutch
export function autoDutch(S, every = 4, seed = 7) { let sg = 1, r = seed; S.forEach((s, i) => { if (s.roll != null || s.noDutch) return;
  r = (r * 16807) % 2147483647; if (i % every === every - 1) { s.roll = sg * (5 + (r % 700) / 100); sg = -sg; } else s.roll = 0; }); }

// 5 f crossfades / zoom-dissolves through an overlay 2D canvas over the WebGL canvas (#xf, same size, above #gl and
// below the captions). Per frame: const x = XF.alpha(si, t); if (x > 0) { renderShot(si - 1, t); XF.grab(gl); }
// renderShot(si, t); XF.show(x).  Cost: one extra full render on each of the 5 dissolve frames.
export function crossfader(canvas, glCanvas, { frames = 5 } = {}) {
  const ctx = canvas.getContext('2d');
  return {
    frames,
    // overlay opacity of the OUTGOING picture at time t into shot s (0 = no dissolve)
    alpha(s, t) { if (!s || !s.xf) return 0; const n = Math.floor((t - s.t) * FPS + 1e-6); return n >= 0 && n < frames ? 1 - (n + 1) / (frames + 1) : 0; },
    grab() { ctx.globalAlpha = 1; ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(glCanvas, 0, 0, canvas.width, canvas.height); },
    show(a) { canvas.style.opacity = a > 0 ? a.toFixed(3) : 0; },
  };
}

// depth of field per shot type (depth study): blur at infinity, px at 1080 wide; ~35 % of screen time with DOF on
export const DOFPX = { insert: 30, cu: 28, ms: 26, ots: 26, fs: 12, ws: 0, ews: 0, establishing: 0 };
export const autoType = (w) => (w <= 1.4 ? 'cu' : w <= 3 ? 'ms' : w <= 6 ? 'fs' : 'ws');
// call the look's DOF with the new lens API L.dof(focus, cInf, nearOn) when it has it, or today's
// L.dof(dist, amount, zone) (gather radius = amount x 26 px) otherwise
export function dofCall(L, focus, cInf, nearOn = 0) {
  const legacy = L.dofApi !== 2 && !!(L.dofPass && L.dofPass.uniforms && L.dofPass.uniforms.zone);
  if (legacy) L.dof(focus, cInf / 26, 0.3); else L.dof(focus, cInf, nearOn ? 1 : 0);
}
