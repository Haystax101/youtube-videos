// Camera swoops between the shots of a finished page: every cut becomes one continuous, motion-blurred camera move (george, 2 Jan 2027, on 083:
// "can we try that same video but with smooth camera swoops between shots rather than cuts?"). A test, not a rule: see "Camera flights" in the README.
// The shots keep their own acting and framing. During a swoop the camera travels from one shot's camera to the next one's; who is posed on the
// ground changes in the middle, spread over the blur samples of a few frames, so nobody pops.
//   const SW = makeSwoops({ THREE, list, camOf, W, H, gl, render })
//   list: [{ a, b, T, offA, offB, same, ...o }] a and b = shot numbers, T = where the cut was (outside time), offA / offB = outside time -> the shot's own time,
//         same = both stand in one place. o: len (s), at (share of the move before T), lift, shape 'arc'|'over'|'back', side -1|1 (which way a big turn goes), zoom
//   camOf(shot, ownTime) -> { p, l, fov, roll, w, dof }     render(shot, ownTime, cam)     SW.at(t) -> swoop or null     SW.draw(t) -> true if it drew the frame
// Between two places that are not connected the camera zooms forward out of one and forward into the other, blended at the fastest moment.
// swoopList: the list for a page with a shot array S. mode 'mix' (the default way to use this): swoops, but a plain cut wherever the camera would have to spin
// more than SPIN degrees; 'all': a swoop everywhere; 'off': no swoops. set: { 'from-to': { ...o, cut: true|false } } overrides one join. cuts: voice lines cut out later
export const SPIN = 120;
export function swoopList({ S, dur, mode = 'mix', set = {}, cuts = [], toCut = (t) => t }) { if (mode === 'off') return [];
  const end = (i) => S[i + 1]?.t ?? dur, seen = S.map((s, i) => i).filter(i => !cuts.some(([a, b]) => S[i].t >= a - 0.05 && end(i) <= b + 0.05)), list = [];
  const dir = (c) => c.l.clone().sub(c.p);
  for (let k = 1; k < seen.length; k++) { const a = seen[k - 1], b = seen[k], T = toCut(S[b].t), o = set[a + '-' + b] || {}, same = S[a].place === S[b].place, turn = same ? dir(S[a].camf(1)).angleTo(dir(S[b].camf(0))) * 180 / Math.PI : 0;
    if (o.cut ?? (mode === 'mix' && turn > SPIN)) continue;
    const f = { a, b, T, offA: end(a) - T, offB: S[b].t - T, same, turn, ...o }, gap = b - a > 1 && cuts.find(([x, y]) => y > S[a].t && x < S[b].t + 0.05); if (gap) { f.offA = gap[0] - T; f.offB = gap[1] - T; } list.push(f); }
  return list; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export function makeSwoops({ THREE, list, camOf, W, H, gl, render, min = 12, max = 48, step = 6 }) {
  for (const f of list) { f.len ??= 0.55; f.at ??= 0.5; f.t0 = f.T - f.len * f.at; f.t1 = f.t0 + f.len; f.lift ??= 0; f.mid = (f.t0 + f.t1) / 2; f.mix = f.same ? 0.09 : 0.11; }
  list.sort((p, q) => p.t0 - q.t0); for (let i = 1; i < list.length; i++) if (list[i].t0 < list[i - 1].t1 - 1e-6) throw new Error(`swoops ${list[i - 1].a}->${list[i - 1].b} and ${list[i].a}->${list[i].b} overlap by ${(list[i - 1].t1 - list[i].t0).toFixed(2)} s`);
  const at = (t) => list.find(f => t >= f.t0 && t < f.t1) || null, over = (x) => Math.pow(Math.sin(Math.PI * Math.pow(x, 0.6)), lerp(0.8, 1.5, x));
  const ang = (c) => { const d = c.l.clone().sub(c.p), L = d.length(); return { y: Math.atan2(d.x, d.z), q: Math.asin(d.y / L), L }; };
  function camAt(f, t, second) { const e = smoother((t - f.t0) / f.len), A = camOf(f.a, t + f.offA), B = camOf(f.b, t + f.offB);
    if (!f.same) { const c = second ? B : A, z = Math.log(f.zoom || 2.6) * (second ? e - 1 : e), fov = 2 * Math.atan(Math.tan(c.fov * Math.PI / 360) / Math.exp(z)) * 180 / Math.PI; return { ...c, fov, dof: (c.dof || 0) * (second ? e : 1 - e) }; }
    const s = f.shape === 'over' ? over(e) : f.shape === 'back' ? over(1 - e) : Math.sin(Math.PI * e), a = ang(A), b = ang(B); let dy = Math.atan2(Math.sin(b.y - a.y), Math.cos(b.y - a.y));
    if (f.side && Math.abs(dy) > 1.5 && Math.sign(dy) !== f.side) dy += 2 * Math.PI * f.side;
    const p = A.p.clone().lerp(B.p, e); p.y += f.lift * s; if (f.bulge) { p.x += f.bulge[0] * s; p.z += f.bulge[1] * s; } const y = a.y + dy * e, q = lerp(a.q, b.q, e) - Math.min(0.45, f.lift * 0.07) * s, L = lerp(a.L, b.L, e);
    return { p, l: p.clone().add(new THREE.Vector3(Math.sin(y) * Math.cos(q), Math.sin(q), Math.cos(y) * Math.cos(q)).multiplyScalar(L)), fov: lerp(A.fov, B.fov, e) + (f.wide ?? Math.min(12, 3 + f.lift * 2)) * s, roll: lerp(A.roll || 0, B.roll || 0, e), w: Math.max(A.w || 3, B.w || 3) + f.lift * 2 * s, dof: lerp(A.dof || 0, B.dof || 0, e) * (1 - Math.min(1, 3 * Math.sin(Math.PI * e))) }; }
  const ctx = (c) => c.getContext('2d', { willReadFrequently: true }), out = document.createElement('canvas'), tmp = document.createElement('canvas'); for (const c of [out, tmp]) { c.width = W; c.height = H; }
  out.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none'; gl.after(out); const ox = ctx(out), tx = ctx(tmp);
  const LIN = new Float32Array(256).map((_, i) => Math.pow(i / 255, 2.2)), ENC = new Uint8ClampedArray(4097).map((_, i) => Math.round(255 * Math.pow(i / 4096, 1 / 2.2)));
  const probe = new THREE.PerspectiveCamera(40, W / H, 0.05, 6000), aim = (c) => { probe.position.copy(c.p); probe.fov = c.fov; probe.updateProjectionMatrix(); probe.lookAt(c.l); probe.updateMatrixWorld(true); };
  function travel(c0, c1) { aim(c0); const pts = []; for (const [x, y] of [[0, 0], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.5], [0.7, 0.5]]) for (const d of [4, 16]) pts.push([x, y, new THREE.Vector3(x, y, 0.5).unproject(probe).sub(probe.position).normalize().multiplyScalar(d).add(probe.position)]);
    aim(c1); let m = 0; for (const [x, y, v] of pts) { const s = v.project(probe); m = Math.max(m, s.z > 1 ? 400 : Math.min(600, Math.hypot((s.x - x) * W / 2, (s.y - y) * H / 2))); } return m; }
  function draw(t) { const f = at(t); if (!f) { out.style.display = 'none'; return false; }
    const e = (t - f.t0) / f.len, sh = (f.shutter ?? 0.55) / 30, wB = smoother((t - f.mid + f.mix) / (2 * f.mix)), one = wB <= 0 || wB >= 1, half = wB >= 0.5;   // wB: how much of the next shot this frame holds
    const go = (x, second) => render(second ? f.b : f.a, x + (second ? f.offB : f.offA), camAt(f, x, second));
    if (window.NODRAW || window.NOBLUR) { out.style.display = 'none'; go(t, half); return true; }
    const px = travel(camAt(f, t - sh / 2, half), camAt(f, t + sh / 2, half)), n = one && px < 4 ? 1 : Math.min(max, Math.max(min, Math.ceil(px / step)));
    if (n === 1) { out.style.display = 'none'; go(t, half); return true; }
    const nB = Math.round(n * wB), acc = new Float32Array(W * H * 3);
    const take = (m, second) => { for (let i = 0; i < m; i++) { go(t + ((i + 0.5) / m - 0.5) * sh, second); tx.drawImage(gl, 0, 0); const d = tx.getImageData(0, 0, W, H).data; for (let a = 0, b = 0; b < d.length; b += 4, a += 3) { acc[a] += LIN[d[b]]; acc[a + 1] += LIN[d[b + 1]]; acc[a + 2] += LIN[d[b + 2]]; } } };
    take(n - nB, false); take(nB, true); const im = ox.createImageData(W, H), o = im.data, k = 4096 / n; for (let a = 0, b = 0; b < o.length; b += 4, a += 3) { o[b] = ENC[Math.min(4096, acc[a] * k | 0)]; o[b + 1] = ENC[Math.min(4096, acc[a + 1] * k | 0)]; o[b + 2] = ENC[Math.min(4096, acc[a + 2] * k | 0)]; o[b + 3] = 255; }
    ox.putImageData(im, 0, 0); out.style.display = 'block'; return true; }
  return { list, at, draw, camAt }; }
