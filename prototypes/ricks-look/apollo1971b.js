// apollo1971b.js: second-half sets and props for ep 073 "He hid a golf club in his sock and took it to the moon" (agent B, beats 7-14), and
// THE MOON, which agent A's opening (beat 0) shares. Studio-finish sets in the brawn2009b.js manner: bevelled kit shapes with baked ink
// normals (interiors.js makeKit), painted canvas textures with normal maps (kit.js paint), every set's userData carries marks, classes +
// mirror for studio.js wrap, indoors / bg, update(t, s). 1 unit = 1 m, y up, ground y = 0 (the moon has a height field, flat near the tee).
// Every update is a pure function of its arguments (frames render out of order). NO NASA logos, mission patches or brands: the lunar
// module is generic, the flag is a plain US flag (it is in the real photos), screens show plain words.
//
//   import * as AB from '../../prototypes/ricks-look/apollo1971b.js';
// ---- THE MOON (shared with agent A) ----
//   const MOON = await AB.buildMoon(X);   // idempotent: builds once, X.addSet('moon', g), adds LOOK kind 'moon' to X.LOOK (call X.makeEnv()
//     after, or let the page do it), registers X.P073.moon / X.P073.moonName. Shots: env 'moon', place X.P073.moonName, opts
//     { noClouds: true, half: 9 } (long shadows need the wider shadow box), sun from LOOK.moon.dir (low, from -x/+z: shadows fall to +x/-z).
//   Set-local marks (MOON.userData.marks, Vector3): tee (Shepard's spot, he faces +z), ball (ball at rest on the tee spot, y = ball radius),
//     tv (TV camera tripod foot; the camera looks at the tee), mitchell (second astronaut, watching), cart (the hand cart with rock bags),
//     bags [2] (rock bags on the ground), lm (lunar module centre; ladder on its +z side), ladder (foot of the ladder), flag (flag pole foot),
//     crater (small crater centre beside the tee, radius MOON.userData.craterR: a duffed ball rolls in), earthDir (direction to Earth).
//   MOON.userData.H(x, z) ground height (set-local). Flat (|H| < 1 cm) within 3 m of the tee except the small crater.
//   MOON.userData.puffs: push dust events { t0, at: [x, y, z] (set-local), n = 90, v = 1.4 (m/s), up = 0.7, dir = [x, z] bias, seed, size = 1 }.
//     Every grain flies ballistically under lunar gravity (1.62 m/s^2) with no drag and no drift, lands, and fades on the ground.
//     The set's update draws every event alive at t (absolute times: A and B both push).
//   AB.stepPuff(t0, at, seed): a small boot scuff (use on walk contacts).
//   AB.ball(t0, v, angle, o) -> f(t) = { p: Vector3 set-local, fly: bool, rest: bool, spin }: a golf ball hit at t0 with speed v (m/s) and
//     launch angle (deg), o = { at: Vector3 (default marks.ball), R (ball radius, 0.027), yaw (direction in x-z: (sin yaw, 0, cos yaw)), g (1.62), H (ground fn;
//     default the moon's), e (bounce 0.4), roll (decel m/s^2, 0.9) }. Before t0 the ball sits at `at`. Pure: the path is simulated once
//     at creation (1/600 s steps, craters included) and looked up. 36.6 m (40 yards) at 30 deg is v = 8.3.
//   AB.golfBall(T)  a dimpled golf ball (radius 0.027 = 1.3x real, like apollo1971.js's, origin centre).   AB.rockBag(T)  a white sample bag (0.3 tall, origin bottom).
//   AB.tongs(T), AB.scoopHandle(T)  hand tools (length along local y, grip at origin).
// ---- MY SETS (agent B) ----
//   AB.mocr(T)    1971 mission control (LOOK 'mocr'): two rows of grey consoles facing -z, CRTs, a big screen on the front wall (z -6) showing
//     the grainy TV picture: userData.tv(t, { swing, hold, club }) redraws it (swing -1..1 club angle, hold 0..1 club held up).
//     marks: ctl [4] (controller spots, row 1 at z 0.55, row 2 at z 2.95 on a riser y 0.4), screen (centre of the big screen), riserY.
//   AB.diagram(T) the trajectory diagram (LOOK 'diag'): two lanes stacked, EARTH above (y 2.1: turf, blue sky card) and MOON below (y 0:
//     regolith, black card, Earth). userData.set({ t, te, tm, air, grav, labels }) : te / tm launch times of the two balls, air 0..1 (air
//     arrows pushing back on the Earth ball), grav 0..1 (gravity arrows, big on Earth, small on the moon), labels 0..1 per pill
//     { noair, sixth }. Balls: Earth range 1.25 m (steep drop), moon range 3.7 m. marks: earth, moon (tee of each lane), centre.
//   AB.lab(T)     a 2021 image expert's room at night (LOOK 'lab21'): a standing desk with three monitors, keyboard, mouse, lamp, mug, shelf.
//     userData.set({ zoom 0..1 (photo zooms in), c1, c2 (red circles round the two balls, 0..1 drawn), m (the measure line 0..1 grows,
//     "40 YARDS" at 1), cursor [u, v] }). marks: analyst (stands at the desk, faces -z), screen (centre of the middle monitor), map (the
//     right monitor's centre), mouse.
//   AB.pitch(T)   a football pitch in sunshine (LOOK 'pitch'): goal at z -16.5 behind the box line z 0 (the edge of the box is z = 0, x -20..20),
//     penalty spot, 6-yard box, arc, blank ad boards, floodlights, cones and balls. marks: kicker (z 4.35 from the box edge, facing -z),
//     ballAt (ball start), mates [3], boxEdge (where the ball stops).
//   AB.museum(T)  a golf museum gallery (LOOK 'museum73'): a glass case on a plinth (inside floor y 1.12, glass to y 1.75), plaque, ropes,
//     framed golf paintings, a skylight. marks: caseIn (centre of the case floor: put the club there and list it in QA.inside),
//     visitors [3] (two adults behind the case facing +z, and a child's spot beside it), plaque. userData.glass = the case glass (container for QA.inside).
// ---- PEOPLE (makeSticky specs) ----  ctlSpec(i) (1971 controller: white short-sleeve shirt, tie, crew cut), analystSpec(), kickerSpec(),
//   mateSpec(i) (training bibs), visitorSpec(i) (i = 2 is the child: scale the root 0.68).
// ---- LOOK kinds ---- AB.addLooks(X) adds moon, mocr, diag, lab21, pitch, museum73 to X.LOOK when missing (base: 'night' / 'day').
import * as K from './kit.js';
import { makeKit } from './interiors.js';

const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const frac = (x) => x - Math.floor(x);
const hash = (i) => frac(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const INKC = '#17121c';
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const liveTex = (T, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, x: c.getContext('2d'), t, w, h }; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px) => `800 ${px}px Poppins, Arial Black, sans-serif`;
const noChk = (g) => { g.traverse(q => (q.userData.noCheck = true)); return g; };
const rngOf = (s) => K.rng(s);
function pill(x, s, cx, cy, px, bg, fg = '#ffffff') { x.font = font(px); const w = x.measureText(s).width + px * 0.9, h = px * 1.35; x.lineJoin = 'round';
  x.fillStyle = INKC; x.beginPath(); x.roundRect(cx - w / 2 - 6, cy - h / 2 - 6, w + 12, h + 12, h / 2 + 6); x.fill(); x.fillStyle = bg; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy + px * 0.05); }
// a flat label card that always faces +z (pills, signs)
function card(T, w, h, px, draw) { const tex = canvasTex(T, Math.round(w * px), Math.round(h * px), draw); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 25; ghost(m); return m; }

// ================================================================ LOOK kinds
const vn = (T, x, y, z) => new T.Vector3(x, y, z).normalize();
export function addLooks(X) { const T = X.THREE, L = X.LOOK; if (!L) return;
  L.moon ??= { base: 'night', sky: ['#000000', '#010103', '#030308', '#06060c'], fog: ['#040406', 60, 460], exp: 1.0, dir: vn(T, -0.74, 0.30, 0.6), sun: [4.3, 4.15, 3.95], amb: [[0.09, 0.09, 0.11], [0.2, 0.195, 0.19]], haze: 0, dust: 0,
    cast: { tint: [0.99, 0.99, 1.0], amb: '#4a4a5c', rim: '#ffffff', lit: [1.62, 1.6, 1.56], shade: [0.30, 0.30, 0.40], side: 0.36, form: 0.98 }, mist: '#000000' };
  L.mocr ??= { base: 'night', fog: ['#0c1018', 14, 60], exp: 1.04, dir: vn(T, 0.25, 0.75, -1), sun: [1.9, 2.05, 2.2], amb: [[0.22, 0.25, 0.32], [0.10, 0.10, 0.12]], haze: 0.05, bounce: { p: [0, 0.6, -2], col: [0.25, 0.4, 0.5] },
    cast: { tint: [0.86, 0.92, 1.0], amb: '#6a7090', rim: '#c8e4ff', lit: [1.3, 1.36, 1.45], shade: [0.40, 0.42, 0.58], side: 0.32, form: 0.95 }, dust: 0.25 };
  L.diag ??= { base: 'night', fog: ['#0e1630', 30, 120], exp: 1.0, dir: vn(T, 0.45, 0.85, 0.5), sun: [2.8, 2.75, 2.7], amb: [[0.36, 0.40, 0.66], [0.16, 0.16, 0.26]], haze: 0,
    cast: { tint: [0.9, 0.93, 1.0], amb: '#7a80cc', rim: '#d8e8ff', lit: [1.3, 1.32, 1.42], shade: [0.42, 0.43, 0.68], side: 0.28, form: 0.95 } };
  L.lab21 ??= { base: 'night', fog: ['#141a2c', 12, 50], exp: 1.05, dir: vn(T, -0.55, 0.85, 0.35), sun: [2.5, 2.25, 1.85], amb: [[0.22, 0.24, 0.36], [0.12, 0.11, 0.13]], haze: 0.03, bounce: { p: [0, 1.3, -1.3], col: [0.35, 0.5, 0.75] },
    cast: { tint: [0.92, 0.94, 1.0], amb: '#6a70a8', rim: '#a8d0ff', lit: [1.38, 1.3, 1.2], shade: [0.40, 0.40, 0.62], side: 0.32, form: 0.95 }, dust: 0.3 };
  L.pitch ??= { base: 'day', sky: ['#2a6ad8', '#62a2ee', '#c8e2f8', '#ffffff'], fog: ['#c4dcf2', 80, 600], exp: 0.94, dir: vn(T, 0.55, 0.72, 0.42), sun: [3.6, 3.3, 2.8], amb: [[0.54, 0.62, 0.82], [0.30, 0.32, 0.24]], haze: 0,
    cast: { tint: [1.0, 0.97, 0.90], amb: '#a4a0cc', rim: '#fff2cc', lit: [1.55, 1.44, 1.24], shade: [0.58, 0.53, 0.76], side: 0.24, form: 0.9 }, clouds: 'day', dust: 0, mist: '#ffffff' };
  L.museum73 ??= { base: 'day', fog: ['#2a2420', 14, 60], exp: 1.02, dir: vn(T, 0.3, 1.6, 0.45), sun: [2.9, 2.5, 1.95], amb: [[0.30, 0.27, 0.27], [0.18, 0.14, 0.12]], haze: 0.06,
    windows: [{ c: [0, 4.4, -0.4], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0], w: 2.2, h: 1.8, col: [1.1, 0.95, 0.75] }], bounce: { p: [0, 0.4, 0.8], col: [0.55, 0.38, 0.22] },
    cast: { tint: [0.98, 0.91, 0.84], amb: '#8a78a0', rim: '#ffe2ac', lit: [1.45, 1.24, 1.02], shade: [0.48, 0.42, 0.58], side: 0.3, form: 0.95 }, dust: 0.45 };
}

// ================================================================ THE MOON
export const G_MOON = 1.62;
const CRATERS = [[-1.35, -0.6, 0.6, 0.15], [9, -15, 5.5, 1.1], [-15, -21, 7.5, 1.4], [13, 7, 3.2, 0.6], [-11, 4, 2.4, 0.45], [5, -26, 9, 1.6], [-26, -6, 6, 1.1], [24, -9, 4, 0.8],
  [-6, -15, 1.6, 0.3], [6.5, -5.5, 1.1, 0.22], [-8.5, -2.5, 0.9, 0.18], [3.2, 6.5, 1.3, 0.25], [-4, 9, 1.8, 0.33], [17, -30, 6, 1.0], [-30, -35, 10, 1.8], [36, -20, 8, 1.4]];
export function moonH(x, z) { const d = Math.hypot(x, z), far = clamp((d - 6) / 34), farther = clamp((d - 40) / 60);
  let h = (0.035 + 0.28 * far) * (Math.sin(x * 0.31 + 1.3) * Math.cos(z * 0.27 - 0.4) + 0.5 * Math.sin(x * 0.83 - z * 0.61)) * clamp((d - 3.2) / 2.5) + farther * (2.4 * Math.sin(x * 0.045 + 0.7) * Math.cos(z * 0.05) + 1.4 * Math.sin(x * 0.11 - z * 0.07 + 2));
  for (const [cx, cz, R, D] of CRATERS) { const r = Math.hypot(x - cx, z - cz) / R; if (r > 2.2) continue; h += (r < 1 ? -D * (1 - r * r) : 0) + D * 0.3 * Math.exp(-(((r - 1) / 0.22) ** 2)); }
  return h; }
function regolithTex(T) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = rngOf(73);
  x.fillStyle = '#8f8c87'; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 90, [K.shade('#8f8c87', 0.82), K.shade('#8f8c87', 1.1), K.shade('#8a8680', 0.92)], 0.08, 0.18, 30, 160);
  for (let i = 0; i < 26000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(40,38,36,${0.06 + r() * 0.12})` : `rgba(235,232,226,${0.05 + r() * 0.1})`; x.fillRect(r() * w, r() * h, 1 + r() * 1.6, 1 + r() * 1.6); }
  for (let i = 0; i < 9000; i++) { hx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.25)'; const s = 1 + r() * 3; hx.fillRect(r() * w, r() * h, s, s); }
  // micro craters: dark floor, bright sun-side rim (sun from the left), height bowl + rim
  for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, R = 5 + Math.pow(r(), 2) * 46;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, 'rgba(70,68,64,.28)'); g.addColorStop(0.8, 'rgba(90,88,84,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(225,222,214,.3)'; x.lineWidth = Math.max(1.5, R * 0.16); x.beginPath(); x.arc(cx, cy, R * 0.92, PI * 0.55, PI * 1.45); x.stroke();
    const hg = hx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.15); hg.addColorStop(0, 'rgba(0,0,0,.55)'); hg.addColorStop(0.78, 'rgba(0,0,0,.1)'); hg.addColorStop(0.9, 'rgba(255,255,255,.45)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = hg; hx.beginPath(); hx.arc(cx, cy, R * 1.15, 0, TAU); hx.fill(); }
  // pebbles: lit top-left, dark shadow to the lower right
  for (let i = 0; i < 900; i++) { const cx = r() * w, cy = r() * h, s = 1.5 + Math.pow(r(), 3) * 9, a = r() * PI;
    x.fillStyle = 'rgba(30,28,26,.45)'; x.beginPath(); x.ellipse(cx + s * 0.7, cy + s * 0.45, s * 1.1, s * 0.7, a, 0, TAU); x.fill();
    const c = 120 + Math.floor(r() * 70); x.fillStyle = `rgb(${c},${c - 2},${c - 6})`; x.beginPath(); x.ellipse(cx, cy, s, s * 0.75, a, 0, TAU); x.fill();
    x.fillStyle = 'rgba(240,238,230,.4)'; x.beginPath(); x.ellipse(cx - s * 0.3, cy - s * 0.3, s * 0.45, s * 0.3, a, 0, TAU); x.fill();
    hx.fillStyle = 'rgba(255,255,255,.8)'; hx.beginPath(); hx.ellipse(cx, cy, s, s * 0.75, a, 0, TAU); hx.fill(); }
}, { strength: 3.2, blur: 1.0, floor: 18 }); }
// trampled ground and boot prints over the work area (an overlay that follows the ground): Apollo boot ~ 0.33 x 0.15 m, ridged sole
function printsTex(T, AREA, paths, zones, tracks) { const N = 2048, S = N / AREA.size, U = (x) => (x - AREA.x0) * S, Vv = (z) => (z - AREA.z0) * S;
  return K.paint(T, N, N, (x, hx, w, h) => { const r = rngOf(91);
    const print = (px, pz, yaw, side, k = 1) => { const L = 0.32 * S, W = 0.135 * S; x.save(); x.translate(U(px), Vv(pz)); x.rotate(-yaw); hx.save(); hx.translate(U(px), Vv(pz)); hx.rotate(-yaw);
      x.fillStyle = `rgba(44,42,40,${0.42 * k})`; x.beginPath(); x.roundRect(-W / 2, -L / 2, W, L, W * 0.45); x.fill();
      x.fillStyle = `rgba(232,230,222,${0.22 * k})`; x.fillRect(-W / 2 - 1, -L / 2, 2, L);   // the lit wall on the sun side
      for (let i = 0; i < 9; i++) { const yy = -L / 2 + (i + 0.5) * L / 9; x.fillStyle = `rgba(20,19,18,${0.35 * k})`; x.fillRect(-W / 2 + 2, yy - 1.2, W - 4, 2.4); hx.fillStyle = 'rgba(0,0,0,.5)'; hx.fillRect(-W / 2 + 1, yy - 1.6, W - 2, 3.2); }
      hx.fillStyle = `rgba(0,0,0,${0.35 * k})`; hx.beginPath(); hx.roundRect(-W / 2, -L / 2, W, L, W * 0.45); hx.fill(); hx.strokeStyle = 'rgba(255,255,255,.55)'; hx.lineWidth = 3; hx.stroke(); x.restore(); hx.restore(); void side; };
    // wheel tracks of the hand cart: two ribbed bands
    for (const P of tracks) for (const off of [-0.45, 0.45]) { for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], d = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / d, nz = (bx - ax) / d, n = Math.ceil(d / 0.05);
      for (let j = 0; j < n; j++) { const k = j / n, px = lerp(ax, bx, k) + nx * off, pz = lerp(az, bz, k) + nz * off; x.fillStyle = 'rgba(48,46,43,.32)'; x.beginPath(); x.ellipse(U(px), Vv(pz), 0.06 * S, 0.035 * S, Math.atan2(bz - az, bx - ax), 0, TAU); x.fill(); if (j % 2 === 0) { hx.fillStyle = 'rgba(0,0,0,.45)'; hx.beginPath(); hx.ellipse(U(px), Vv(pz), 0.055 * S, 0.02 * S, Math.atan2(bz - az, bx - ax), 0, TAU); hx.fill(); } } } }
    // trampled zones: darker, churned, many overlapping prints
    for (const [cx, cz, R, n] of zones) { const g = x.createRadialGradient(U(cx), Vv(cz), 0, U(cx), Vv(cz), R * S); g.addColorStop(0, 'rgba(50,48,45,.32)'); g.addColorStop(1, 'rgba(50,48,45,0)'); x.fillStyle = g; x.beginPath(); x.arc(U(cx), Vv(cz), R * S, 0, TAU); x.fill();
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R; print(cx + Math.cos(a) * d, cz + Math.sin(a) * d, r() * TAU, i % 2, 0.55 + 0.45 * r()); } }
    // walked paths: alternating prints along each polyline, two passes each (out and back)
    for (const P of paths) for (const pass of [0, 1]) { let s = r() * 0.4; for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], d = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az) + (pass ? PI : 0), nx = (bz - az) / d, nz = -(bx - ax) / d;
      for (; s < d; s += 0.62 + r() * 0.12) { const k = s / d, side = Math.round(s / 0.62) % 2 ? 1 : -1, off = side * 0.13 + (pass ? 0.38 : 0) + (r() - 0.5) * 0.08; print(lerp(ax, bx, k) + nx * off, lerp(az, bz, k) + nz * off, yaw + (r() - 0.5) * 0.25, side, 0.85); } s -= d; } }
  }, { strength: 3.0, blur: 1.0, floor: 0 }); }
function foilTex(T, base = '#c99a2c', seed = 5) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = rngOf(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  const cols = ['#f4d060', '#a8761c', '#e8b440', '#7a5212', '#ffe9a0', '#c48a20'];
  for (let i = 0; i < 520; i++) { const cx = r() * w, cy = r() * h, s = 8 + r() * 46; x.fillStyle = cols[Math.floor(r() * cols.length)]; x.globalAlpha = 0.35 + r() * 0.45; x.beginPath(); for (let k = 0; k < 3 + Math.floor(r() * 3); k++) { const a = r() * TAU, d = s * (0.5 + r() * 0.5); x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * d, cy + Math.sin(a) * d); } x.closePath(); x.fill();
    hx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.35)`; hx.fill(); }
  x.globalAlpha = 1; x.strokeStyle = 'rgba(60,36,6,.5)'; for (let i = 0; i < 90; i++) { x.lineWidth = 1 + r() * 2; x.beginPath(); const u = r() * w, v = r() * h; x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 120, v + (r() - 0.5) * 120); x.stroke(); }
}, { strength: 2.6, blur: 1.4, floor: 22 }); }
function quiltTex(T, base = '#cfccc2', seed = 6) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = rngOf(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [K.shade(base, 0.9), K.shade(base, 1.06)], 0.08, 0.16, 20, 90);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.strokeStyle = 'rgba(70,66,60,.35)'; x.lineWidth = 2; x.strokeRect(i * 64 + 2, j * 64 + 2, 60, 60); hx.fillStyle = 'rgba(255,255,255,.3)'; hx.beginPath(); hx.ellipse(i * 64 + 32, j * 64 + 32, 26, 26, 0, 0, TAU); hx.fill(); }
}, { strength: 2.0, blur: 2, floor: 22 }); }
function usFlagTex(T) { return canvasTex(T, 760, 400, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f4f2ec' : '#c0242c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); }
  const cw = w * 0.4, ch = h * 7 / 13; x.fillStyle = '#2a3a78'; x.fillRect(0, 0, cw, ch); x.fillStyle = '#f4f2ec';
  for (let j = 0; j < 9; j++) { const n = j % 2 ? 5 : 6; for (let i = 0; i < n; i++) { const cx = (j % 2 ? cw / 12 * 2 : cw / 12) + i * cw / 6, cy = (j + 0.5) * ch / 9; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, rr = k % 2 ? 3.4 : 8; x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); } }
  const g = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${i % 2 ? 0.16 : 0})`); x.fillStyle = g; x.fillRect(0, 0, w, h); }); }
function earthTex(T, lit) { return canvasTex(T, 512, 512, (x, w) => { const c = w / 2, R = w * 0.4, r = rngOf(12);
  const halo = x.createRadialGradient(c, c, R * 0.95, c, c, R * 1.2); halo.addColorStop(0, 'rgba(120,180,255,.45)'); halo.addColorStop(1, 'rgba(120,180,255,0)'); x.fillStyle = halo; x.fillRect(0, 0, w, w);
  x.save(); x.beginPath(); x.arc(c, c, R, 0, TAU); x.clip(); const sea = x.createRadialGradient(c - R * 0.3, c - R * 0.3, R * 0.1, c, c, R); sea.addColorStop(0, '#3a8ae8'); sea.addColorStop(1, '#123a8a'); x.fillStyle = sea; x.fillRect(0, 0, w, w);
  x.fillStyle = '#b8a06a'; for (let i = 0; i < 7; i++) { x.beginPath(); const cx = c + (r() - 0.5) * R * 1.4, cy = c + (r() - 0.5) * R * 1.4; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, d = R * (0.12 + r() * 0.2); x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * d, cy + Math.sin(a) * d * 1.3); } x.fill(); }
  x.fillStyle = '#5a8a46'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(c + (r() - 0.5) * R * 1.2, c + (r() - 0.5) * R * 1.2, R * (0.06 + r() * 0.12), R * (0.05 + r() * 0.1), r() * 3, 0, TAU); x.fill(); }
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineCap = 'round'; for (let i = 0; i < 26; i++) { x.lineWidth = 5 + r() * 12; x.beginPath(); const cy = c + (r() - 0.5) * R * 1.8, cx = c + (r() - 0.5) * R * 1.6; x.moveTo(cx - R * 0.4, cy); x.bezierCurveTo(cx - R * 0.1, cy - R * 0.15, cx + R * 0.15, cy + R * 0.12, cx + R * 0.45, cy - R * 0.05); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(c, c - R * 0.92, R * 0.5, R * 0.14, 0, 0, TAU); x.fill();
  // night side: the sun lights it from `lit` (radians in the picture plane): a gibbous Earth
  const sx = Math.cos(lit), sy = Math.sin(lit), sh = x.createLinearGradient(c + sx * R, c + sy * R, c - sx * R, c - sy * R); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(0.78, 'rgba(2,4,10,.9)'); sh.addColorStop(1, 'rgba(2,4,10,.97)'); x.fillStyle = sh; x.fillRect(0, 0, w, w);
  x.restore(); }); }

// moon dust: every grain a pure function of t (ballistic, lunar g, no drag). Points with a round soft sprite; logdepthbuf chunks (the look's renderer).
function dustSystem(T, N = 1400) { const pos = new Float32Array(N * 3), al = new Float32Array(N), sz = new Float32Array(N), geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aA', new T.BufferAttribute(al, 1)); geo.setAttribute('aS', new T.BufferAttribute(sz, 1));
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uScale: { value: 960 }, uC: { value: new T.Color('#d6d2c8') }, uD: { value: new T.Color('#8a8680') } },
    vertexShader: /* glsl */`#include <common>
#include <logdepthbuf_pars_vertex>
attribute float aA, aS; uniform float uScale; varying float vA;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = max(1.5, aS * uScale * projectionMatrix[1][1] / max(0.05, -mv.z)); vA = aA;
#include <logdepthbuf_vertex>
}`,
    fragmentShader: /* glsl */`#include <logdepthbuf_pars_fragment>
uniform vec3 uC, uD; varying float vA;
void main() {
#include <logdepthbuf_fragment>
vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; float a = smoothstep(1.0, 0.45, r) * vA; if (a < 0.01) discard; gl_FragColor = vec4(mix(uC, uD, clamp(d.y * 1.6 + 0.5, 0.0, 1.0)), a); }` });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 8; ghost(pts);
  const draw = (t, events, H, base) => { let n = 0;
    for (const e of events) { const u = t - e.t0; if (u < 0 || u > 6) continue; const r = rngOf(e.seed ?? Math.floor(e.t0 * 1000)), cnt = e.n ?? 90, v = e.v ?? 1.4, up = e.up ?? 0.7, dir = e.dir || [0, 0], s0 = (e.size ?? 1) * 0.036, at = e.at;
      for (let i = 0; i < cnt && n < N; i++) { const a = r() * TAU, el = lerp(0.15, 1.35, Math.pow(r(), 0.7)) * up + 0.08, sp = v * (0.25 + 0.75 * r()), cx = Math.cos(a) * Math.cos(el) + dir[0], cz = Math.sin(a) * Math.cos(el) + dir[1], cy = Math.sin(el);
        const l = Math.hypot(cx, cy, cz), vx = cx / l * sp, vy = cy / l * sp, vz = cz / l * sp, ox = (r() - 0.5) * 0.12, oz = (r() - 0.5) * 0.12, sz0 = s0 * (0.5 + r()), gy = H(at[0] + ox, at[2] + oz);
        // landing time: y0 + vy*t - g/2 t^2 = ground (ground at the start point's height: close enough over a metre)
        const y0 = Math.max(at[1], gy) + 0.01, dy = y0 - gy, tl = (vy + Math.sqrt(vy * vy + 2 * G_MOON * dy)) / G_MOON, tt = Math.min(u, tl);
        const px = at[0] + ox + vx * tt, pz = at[2] + oz + vz * tt, py = u < tl ? y0 + vy * tt - 0.5 * G_MOON * tt * tt : gy + 0.004;
        const fade = u < tl ? 1 : 1 - clamp((u - tl) / 0.5); if (fade <= 0) continue;
        pos[n * 3] = px; pos[n * 3 + 1] = py; pos[n * 3 + 2] = pz; al[n] = 0.9 * fade * clamp(u / 0.03); sz[n] = sz0; n++; } }
    for (let i = n; i < N; i++) al[i] = 0; geo.attributes.position.needsUpdate = geo.attributes.aA.needsUpdate = geo.attributes.aS.needsUpdate = true; geo.setDrawRange(0, Math.max(1, n)); pts.visible = n > 0; void base; };
  return { pts, draw }; }
export const stepPuff = (t0, at, seed = 1) => ({ t0, at: [at.x ?? at[0], at.y ?? at[1] ?? 0, at.z ?? at[2]], n: 26, v: 0.75, up: 0.45, seed, size: 0.8 });

// the golf ball path: simulated once, looked up per frame (pure)
export function ball(t0, v, angle, o = {}) { const H = o.H || moonH, g = o.g ?? G_MOON, R = o.R ?? 0.027, e = o.e ?? 0.4, rollK = o.roll ?? 0.9, yaw = o.yaw ?? 0, at = o.at || { x: 0.24, y: R, z: 0.37 };
  const dt = 1 / 600, a = angle * PI / 180, dx = Math.sin(yaw), dz = Math.cos(yaw); let px = at.x, py = at.y, pz = at.z, vx = v * Math.cos(a) * dx, vy = v * Math.sin(a), vz = v * Math.cos(a) * dz, air = true, spin = 0;
  const OUT = [[px, py, pz, 1, 0]], every = 10; let i = 0;
  for (; i < 600 * 30; i++) { if (air) { vy -= g * dt; px += vx * dt; py += vy * dt; pz += vz * dt; const gy = H(px, pz) + R; spin += Math.hypot(vx, vz) * dt / R;
      if (py <= gy) { py = gy; if (-vy > 0.35) { vy = -vy * e; vx *= 0.72; vz *= 0.72; } else { air = false; vy = 0; } } }
    else { const sp = Math.hypot(vx, vz), eps = 0.02, hx = (H(px + eps, pz) - H(px - eps, pz)) / (2 * eps), hz = (H(px, pz + eps) - H(px, pz - eps)) / (2 * eps);
      let ax = -g * hx * 0.71, az = -g * hz * 0.71; if (sp > 1e-4) { ax -= rollK * vx / sp; az -= rollK * vz / sp; }
      vx += ax * dt; vz += az * dt; if (Math.hypot(vx, vz) < 0.006 && Math.hypot(hx, hz) < 0.12) { vx = vz = 0; } px += vx * dt; pz += vz * dt; py = H(px, pz) + R; spin += Math.hypot(vx, vz) * dt / R;
      if (vx === 0 && vz === 0) { OUT.push([px, py, pz, 0, spin]); break; } }
    if (i % every === 0) OUT.push([px, py, pz, air ? 1 : 0, spin]); }
  const step = dt * every, T_END = (OUT.length - 1) * step;
  return (t) => { const u = t - t0; if (u <= 0) return { p: new (o.V3 || Vec3)(at.x, at.y, at.z), fly: false, rest: true, spin: 0, u };
    const f = Math.min(u, T_END) / step, k = Math.floor(f), q = f - k, A = OUT[Math.min(k, OUT.length - 1)], B = OUT[Math.min(k + 1, OUT.length - 1)];
    return { p: new (o.V3 || Vec3)(lerp(A[0], B[0], q), lerp(A[1], B[1], q), lerp(A[2], B[2], q)), fly: A[3] > 0.5, rest: u >= T_END, spin: lerp(A[4], B[4], q), u }; }; }
class Vec3 { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; } }

export function golfBall(T) { const g = new T.Group(); g.name = 'golfBall'; const tex = K.paint(T, 256, 128, (x, hx, w, h) => { x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h); for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) { const cx = (i + (j % 2) * 0.5) * w / 18, cy = (j + 0.5) * h / 9; x.fillStyle = 'rgba(160,160,170,.35)'; x.beginPath(); x.arc(cx, cy, 4.2, 0, TAU); x.fill(); hx.fillStyle = 'rgba(0,0,0,.7)'; hx.beginPath(); hx.arc(cx, cy, 4.6, 0, TAU); hx.fill(); } }, { strength: 2, blur: 0.8, floor: 0 });
  const m = new T.Mesh(new T.SphereGeometry(0.027, 24, 16), new T.MeshStandardMaterial({ map: tex.map, normalMap: tex.normalMap, roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.06 })); m.castShadow = true; g.add(m); noChk(g); g.userData.R = 0.027; return g; }
export function rockBag(T) { const g = new T.Group(); g.name = 'rockBag'; const k = makeKit(T, g), cl = std(T, '#ddd8cc', { roughness: 0.95 }), dk = std(T, '#8a857a', { roughness: 0.9 });
  k.lathe([[0, 0], [0.1, 0.01], [0.125, 0.06], [0.13, 0.17], [0.115, 0.24], [0.07, 0.27], [0.05, 0.3], [0, 0.3]], cl, 0, 0, 0, { seg: 18 }); k.cyl(0.055, 0.06, 0.03, dk, 0, 0.275, 0, { seg: 14 }); k.box(0.012, 0.09, 0.12, dk, 0.12, 0.2, 0, { r: 0.004 });
  noChk(g); g.userData.grip = new T.Vector3(0, 0.3, 0); return g; }
export function tongs(T) { const g = new T.Group(); g.name = 'tongs'; const k = makeKit(T, g), al = std(T, '#c4c8cc', { roughness: 0.3, metalness: 0.7 }), blk = std(T, '#2a2a30');
  k.cyl(0.012, 0.012, 0.8, al, 0, -0.4, 0, { seg: 10 }); k.box(0.05, 0.12, 0.04, blk, 0, 0.04, 0, { r: 0.01 }); for (const s of [-1, 1]) k.box(0.01, 0.14, 0.03, al, s * 0.025, -0.86, 0, { rot: [0, 0, s * 0.2], r: 0.003 }); noChk(g); return g; }
export function scoopHandle(T) { const g = new T.Group(); g.name = 'scoopHandle'; const k = makeKit(T, g), al = std(T, '#c4c8cc', { roughness: 0.3, metalness: 0.7 }), blk = std(T, '#2a2a30');
  k.cyl(0.013, 0.013, 0.78, al, 0, -0.39, 0, { seg: 10 }); k.box(0.045, 0.13, 0.045, blk, 0, 0.05, 0, { r: 0.012 }); k.cyl(0.02, 0.02, 0.05, blk, 0, -0.76, 0, { seg: 10 }); noChk(g); return g; }

// ---- the lunar module (generic): gold-foil descent stage on four legs, grey faceted ascent stage, ladder on +z
function lunarModule(T, k, FOIL, FOIL2) { const g = k.group(0, 0, 0), kk = makeKit(T, g), gold = FOIL, black = std(T, '#1c1b20', { roughness: 0.55 }), grey = std(T, '#bdb9ae', { roughness: 0.7 }), greyD = std(T, '#7e7a72', { roughness: 0.7 }), al = std(T, '#b8bcc2', { roughness: 0.32, metalness: 0.75 }), quilt = std(T, '#cfccc2', { map: quiltTex(T).map, normalMap: quiltTex(T).normalMap, roughness: 0.75 }), glass = std(T, '#20242e', { roughness: 0.1, metalness: 0.4 });
  // descent stage: octagonal box, foil skirt, engine bell
  const ds = kk.cyl(2.05, 2.05, 1.65, gold, 0, 1.75, 0, { seg: 8 }); ds.rotation.y = PI / 8;
  kk.cyl(2.08, 2.08, 0.06, black, 0, 2.6, 0, { seg: 8 }).rotation.y = PI / 8; kk.cyl(2.08, 2.08, 0.06, black, 0, 0.92, 0, { seg: 8 }).rotation.y = PI / 8;
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; kk.box(1.2, 1.1, 0.03, i % 2 ? FOIL2 : black, Math.sin(a) * 1.92, 1.75, Math.cos(a) * 1.92, { rot: [0, a, 0], r: 0.01 }); }
  kk.lathe([[0.32, 0], [0.55, -0.55], [0.62, -0.62], [0, -0.62]], std(T, '#3a3840', { roughness: 0.4, metalness: 0.5 }), 0, 0.95, 0, { seg: 24 });
  // legs: primary strut, two secondaries, foil wraps, dish footpads
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, ca = Math.cos(a), sa = Math.sin(a), top = [sa * 1.95, 2.35, ca * 1.95], knee = [sa * 3.55, 0.9, ca * 3.55], pad = [sa * 3.95, 0.2, ca * 3.95];
    kk.tube([top, [lerp(top[0], knee[0], 0.5), lerp(top[1], knee[1], 0.5) + 0.05, lerp(top[2], knee[2], 0.5)], knee], 0.11, gold, { segs: 10, radial: 10 }); kk.tube([knee, pad], 0.075, al, { segs: 4, radial: 10 });
    for (const s of [-1, 1]) { const b = a + s * 0.55; kk.tube([[Math.sin(b) * 2.0, 1.0, Math.cos(b) * 2.0], knee], 0.045, black, { segs: 4, radial: 8 }); }
    const p = kk.lathe([[0, 0], [0.42, 0.0], [0.46, 0.08], [0.38, 0.12], [0, 0.12]], al, pad[0], 0.02, pad[2], { seg: 20 }); void p; }
  // ladder on the +z leg (the leg at a = 0 is not one of the four: put the porch between legs 0 and 3)
  { const a = PI / 4, sa = Math.sin(a), ca = Math.cos(a), top = [sa * 2.05, 2.5, ca * 2.05], bot = [sa * 3.6, 0.85, ca * 3.6];
    for (const s of [-1, 1]) { const ox = ca * 0.23 * s, oz = -sa * 0.23 * s; kk.tube([[top[0] + ox, top[1], top[2] + oz], [bot[0] + ox, bot[1], bot[2] + oz]], 0.022, al, { segs: 2, radial: 8 }); }
    for (let i = 1; i < 9; i++) { const k2 = i / 9, cx = lerp(top[0], bot[0], k2), cy = lerp(top[1], bot[1], k2), cz = lerp(top[2], bot[2], k2); kk.cyl(0.016, 0.016, 0.46, al, cx, cy, cz, { rot: [0, a, PI / 2], seg: 6 }); }
    kk.box(0.9, 0.05, 0.75, al, sa * 2.3, 2.58, ca * 2.3, { rot: [0, a, 0], r: 0.01 }); }
  // ascent stage: faceted cabin, black panels, triangular windows on the front (+z rotated to the ladder side), docking tunnel, dish, RCS quads
  const as = kk.group(0, 2.62, 0, PI / 4);
  const ak = makeKit(T, as);
  ak.box(3.0, 1.8, 2.2, quilt, 0, 1.05, -0.15, { r: 0.08 }); ak.box(2.4, 1.3, 1.0, grey, 0, 1.25, 1.0, { r: 0.06 }); ak.box(1.6, 0.9, 1.2, black, -1.1, 0.7, -0.9, { r: 0.05 }); ak.box(1.2, 1.2, 1.5, quilt, 1.3, 1.1, -0.9, { r: 0.06 });
  for (const s of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0.55, 0); sh.lineTo(0.1, 0.5); sh.closePath(); const m = ak.ext(sh, 0.04, glass, s * 0.25, 1.35, 1.52, { bevel: 0.01 }); if (s < 0) m.scale.x = -1; ak.box(0.6, 0.06, 0.06, black, s * 0.52, 1.33, 1.52, { r: 0.01 }); }
  ak.box(0.8, 0.8, 0.05, greyD, 0, 0.55, 1.51, { r: 0.02 });   // front hatch
  ak.cyl(0.45, 0.5, 0.5, grey, 0, 2.15, -0.1, { seg: 20 }); ak.cyl(0.52, 0.52, 0.06, black, 0, 2.42, -0.1, { seg: 20 });
  for (const [x, z] of [[-1.55, 0.9], [1.55, 0.9], [-1.55, -1.2], [1.55, -1.2]]) { ak.box(0.28, 0.28, 0.28, greyD, x, 1.6, z, { r: 0.02 }); for (const [dx, dy, dz, r] of [[0.2, 0, 0, [0, 0, PI / 2]], [0, 0.2, 0, [0, 0, 0]], [0, -0.2, 0, [0, 0, 0]]]) ak.cyl(0.03, 0.07, 0.14, black, x + dx * Math.sign(x), 1.6 + dy, z + dz, { rot: r, seg: 10 }); }
  ak.cyl(0.03, 0.03, 0.9, al, 1.0, 2.4, 0.4, { seg: 6 }); const dish = ak.lathe([[0, 0], [0.35, 0.08], [0.42, 0.16], [0.0, 0.03]], std(T, '#e6e4dc', { roughness: 0.4 }), 1.0, 2.85, 0.4, { seg: 24 }); dish.rotation.set(-0.7, 0.3, 0);
  for (const x of [-0.9, 0.7]) ak.cyl(0.008, 0.008, 0.9, al, x, 2.4, -0.9, { seg: 4 });
  return { g, mats: { gold, black, grey, greyD, al, quilt, glass } }; }

export async function moon(T, o = {}) { const g = new T.Group(); g.name = 'moon73'; const k = makeKit(T, g), H = moonH;
  const RT = regolithTex(T); RT.map.repeat.set(40, 40); RT.normalMap.repeat.set(40, 40);
  const ground = std(T, '#ffffff', { map: RT.map, normalMap: RT.normalMap, normalScale: new T.Vector2(1.1, 1.1), roughness: 0.97 });
  { const geo = new T.PlaneGeometry(170, 170, 230, 230).rotateX(-PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i) - 20)); geo.translate(0, 0, -20); geo.computeVertexNormals();
    const q = new T.Mesh(geo, ground); q.receiveShadow = true; q.castShadow = false; Object.assign(q.userData, { noCheck: true, inkClass: 'silhouette', land: true }); g.add(q); }
  // the work area: prints, trampled ground, cart tracks
  const M = { tee: new T.Vector3(0, 0, 0), ball: new T.Vector3(0.24, 0.027, 0.37), tv: new T.Vector3(2.15, 0, 2.75), mitchell: new T.Vector3(1.75, 0, -0.95), cart: new T.Vector3(2.7, 0, -2.5),
    bags: [new T.Vector3(1.05, 0, -1.55), new T.Vector3(-0.35, 0, -2.0)], lm: new T.Vector3(-4.6, 0, -9.2), flag: new T.Vector3(2.4, 0, -6.6), crater: new T.Vector3(CRATERS[0][0], 0, CRATERS[0][1]) };
  M.ladder = new T.Vector3(M.lm.x + Math.sin(PI / 4) * 4.0, 0, M.lm.z + Math.cos(PI / 4) * 4.0);
  for (const v of [M.tee, M.tv, M.mitchell, M.cart, ...M.bags, M.flag, M.ladder]) v.y = H(v.x, v.z);
  const AREA = { x0: -14, z0: -17, size: 26 };
  const PT = printsTex(T, AREA, [[[M.ladder.x, M.ladder.z], [-1.2, -4.5], [M.cart.x, M.cart.z], [0.2, -0.3]], [[0, 0], [M.tv.x - 0.4, M.tv.z - 0.3]], [[0, 0], [M.mitchell.x, M.mitchell.z], [-2.6, -3.5], [M.ladder.x - 0.5, M.ladder.z]], [[M.ladder.x, M.ladder.z], [M.flag.x, M.flag.z], [M.cart.x, M.cart.z]], [[-1.5, 1.2], [-3.5, 2.6], [-5.5, 1.0], [-6.2, -3.5], [M.ladder.x - 1, M.ladder.z + 0.3]], [[3.2, 0.6], [4.6, -2.5], [3.5, -5.2]]],
    [[0, 0, 1.25, 70], [M.cart.x, M.cart.z, 1.0, 40], [M.ladder.x, M.ladder.z, 1.8, 70], [M.flag.x, M.flag.z, 0.8, 26], [M.tv.x, M.tv.z, 0.7, 18], [M.mitchell.x, M.mitchell.z, 0.8, 24]],
    [[[M.ladder.x + 0.8, M.ladder.z + 0.4], [-0.8, -4.0], [M.cart.x, M.cart.z - 0.2]]]);
  { const geo = new T.PlaneGeometry(AREA.size, AREA.size, 120, 120).rotateX(-PI / 2), p = geo.attributes.position, cx = AREA.x0 + AREA.size / 2, cz = AREA.z0 + AREA.size / 2; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i) + cx, p.getZ(i) + cz) + 0.004); geo.computeVertexNormals();
    const m = std(T, '#ffffff', { map: PT.map, normalMap: PT.normalMap, transparent: true, depthWrite: false, roughness: 0.97, polygonOffset: true, polygonOffsetFactor: -2 }); const q = new T.Mesh(geo, m); q.position.set(cx, 0, cz); q.receiveShadow = true; q.castShadow = false; q.renderOrder = 1;
    Object.assign(q.userData, { noCheck: true, noInk: true, noContact: true, noFit: true }); g.add(q); g.userData_prints = m; }
  // rocks: instanced, three shapes, partly buried, none on the walking spots
  const rockM = std(T, '#868279', { roughness: 0.96 }), rockGeos = [1, 2, 3].map(s => { const geo = new T.IcosahedronGeometry(1, 1), p = geo.attributes.position, r = rngOf(s * 17); for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.75 + 0.45 * r()); v.y *= 0.62; p.setXYZ(i, v.x, v.y, v.z); } return geo.toNonIndexed(); });
  rockGeos.forEach(q => q.computeVertexNormals());
  { const r = rngOf(5), L = [[], [], []], keep = [M.tee, M.tv, M.mitchell, M.cart, M.ladder, M.flag, ...M.bags, M.crater];
    for (let i = 0; i < 900; i++) { const a = r() * TAU, d = 2.4 + Math.pow(r(), 1.6) * 60, x = Math.cos(a) * d, z = Math.sin(a) * d - 8, s = (d < 10 ? 0.04 + Math.pow(r(), 3) * 0.22 : 0.08 + Math.pow(r(), 2.5) * (d > 25 ? 1.6 : 0.6));
      if (keep.some(v => Math.hypot(v.x - x, v.z - z) < 1.3 + s)) continue; if (Math.hypot(x - M.lm.x, z - M.lm.z) < 5.4) continue; if (z > 1 && Math.abs(x) < 3.2 && z < 14) continue; L[i % 3].push([x, H(x, z) - s * 0.25, z, s, r() * TAU]); }
    // a few near the tee for scale, clear of feet
    for (const [x, z, s] of [[-0.9, 1.6, 0.07], [1.2, 1.25, 0.05], [-1.6, 0.6, 0.09], [0.8, -2.6, 0.12], [-2.6, -2.4, 0.15], [3.1, -0.4, 0.1], [2.7, 1.3, 0.06], [-3.4, 1.9, 0.18]]) L[0].push([x, H(x, z) - s * 0.25, z, s, x * 3]);
    L.forEach((list, j) => { const I = new T.InstancedMesh(rockGeos[j], rockM, list.length), Mx = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(); list.forEach(([x, y, z, s, a], i) => { Q.setFromEuler(E.set(0.2 * Math.sin(a), a, 0.15 * Math.cos(a * 2))); Mx.compose(new T.Vector3(x, y, z), Q, new T.Vector3(s, s, s)); I.setMatrixAt(i, Mx); });
      I.castShadow = I.receiveShadow = true; I.frustumCulled = false; Object.assign(I.userData, { noCheck: true, noContact: true, noFit: true }); g.add(I); }); }
  // the lunar module
  const FT = foilTex(T), FT2 = foilTex(T, '#8a6a2a', 9), FOIL = std(T, '#ffffff', { map: FT.map, normalMap: FT.normalMap, roughness: 0.3, metalness: 0.55, emissive: '#5a3c08', emissiveIntensity: 0.25 }), FOIL2 = std(T, '#ffffff', { map: FT2.map, normalMap: FT2.normalMap, roughness: 0.35, metalness: 0.5, emissive: '#2a1c06', emissiveIntensity: 0.2 });
  const LM = lunarModule(T, k, FOIL, FOIL2); LM.g.position.copy(M.lm).setY(H(M.lm.x, M.lm.z) - 0.02); noChk(LM.g);
  // the flag: pole, top bar, cloth with fixed wrinkles (no air: it never moves)
  const al = std(T, '#c8ccd2', { roughness: 0.28, metalness: 0.8 }), cloth = std(T, '#ffffff', { map: usFlagTex(T), roughness: 0.85, side: T.DoubleSide });
  { const f = k.group(M.flag.x, M.flag.y, M.flag.z, -0.5), fk = makeKit(T, f); fk.cyl(0.018, 0.018, 2.35, al, 0, 1.1, 0, { seg: 10 }); fk.cyl(0.012, 0.012, 1.28, al, 0.62, 2.2, 0, { rot: [0, 0, PI / 2], seg: 8 });
    const geo = new T.PlaneGeometry(1.22, 0.8, 30, 14), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.61) / 1.22, v = (p.getY(i) + 0.4) / 0.8; p.setZ(i, 0.05 * Math.sin(u * 9.5 + v * 1.2) * u + 0.02 * Math.sin(u * 23) * (1 - v)); } geo.computeVertexNormals();
    fk.mesh(geo, cloth, 0.63, 1.79, 0, { ink: 'none' }); noChk(f); f.traverse(q => (q.userData.noContact = true)); }
  // the TV camera on its tripod, cable to the LM
  const camBody = std(T, '#d4d2cc', { roughness: 0.55 }), dark = std(T, '#232228', { roughness: 0.5 }), lensM = std(T, '#0c0d12', { roughness: 0.08, metalness: 0.6 });
  const TV = k.group(M.tv.x, M.tv.y, M.tv.z, Math.atan2(M.tee.x - M.tv.x, M.tee.z - M.tv.z)); { const tk = makeKit(T, TV);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.3; tk.tube([[0, 1.02, 0], [Math.sin(a) * 0.45, 0.02, Math.cos(a) * 0.45]], 0.014, al, { segs: 2, radial: 8 }); }
    tk.cyl(0.05, 0.05, 0.08, dark, 0, 1.06, 0, { seg: 12 }); tk.box(0.24, 0.2, 0.42, camBody, 0, 1.22, 0, { r: 0.025 }); tk.box(0.2, 0.012, 0.36, dark, 0, 1.326, 0, { r: 0.004 }); tk.box(0.03, 0.05, 0.22, dark, 0, 1.36, -0.02, { r: 0.01 });
    tk.cyl(0.07, 0.075, 0.16, dark, 0, 1.22, 0.28, { rot: [PI / 2, 0, 0], seg: 18 }); tk.cyl(0.058, 0.058, 0.01, lensM, 0, 1.22, 0.362, { rot: [PI / 2, 0, 0], seg: 18 }); tk.box(0.26, 0.012, 0.012, dark, 0, 1.15, -0.2, { r: 0.004 }); noChk(TV); }
  { const pts = [[M.tv.x, 0.9, M.tv.z], [M.tv.x - 0.1, 0.05, M.tv.z - 0.3], [M.tv.x - 1.2, 0.02, M.tv.z - 1.6], [-0.5, 0.02, -4.0], [M.ladder.x + 0.6, 0.02, M.ladder.z - 0.4], [M.ladder.x + 0.9, 1.2, M.ladder.z - 1.6]].map(([x, y, z]) => [x, y < 0.1 ? H(x, z) + 0.012 : y, z]);
    const c = k.tube(pts, 0.008, dark, { segs: 80, radial: 6 }); mark(c, { noCheck: true, noContact: true }); }
  // the hand cart: two balloon wheels, a frame, a tool rack, sample bags
  const tyre = std(T, '#3a3a3e', { roughness: 0.9 }), CART = k.group(M.cart.x, M.cart.y, M.cart.z, -0.4); { const ck = makeKit(T, CART);
    for (const s of [-1, 1]) { ck.cyl(0.21, 0.21, 0.12, tyre, s * 0.42, 0.21, 0, { rot: [0, 0, PI / 2], seg: 24 }); ck.cyl(0.09, 0.09, 0.13, al, s * 0.42, 0.21, 0, { rot: [0, 0, PI / 2], seg: 14 }); }
    ck.cyl(0.015, 0.015, 0.9, al, 0, 0.21, 0, { rot: [0, 0, PI / 2], seg: 8 }); ck.box(0.7, 0.04, 0.6, al, 0, 0.42, 0, { r: 0.008 }); ck.box(0.72, 0.28, 0.025, al, 0, 0.56, 0.29, { r: 0.006 }); ck.box(0.72, 0.28, 0.025, al, 0, 0.56, -0.29, { r: 0.006 });
    for (const s of [-1, 1]) ck.tube([[s * 0.3, 0.44, -0.28], [s * 0.3, 0.72, -0.6], [s * 0.22, 0.86, -0.95]], 0.012, al, { segs: 6, radial: 6 }); ck.cyl(0.016, 0.016, 0.5, dark, 0, 0.86, -0.95, { rot: [0, 0, PI / 2], seg: 8 });
    for (let i = 0; i < 3; i++) { const b = rockBag(T); b.position.set(-0.22 + i * 0.22, 0.44, 0.05 + (i % 2) * 0.08); b.rotation.set(0.1 * (i - 1), i, 0.12 * (i - 1)); CART.add(b); }
    const tg = tongs(T); tg.position.set(0.32, 0.95, 0.24); tg.rotation.set(0.1, 0, -0.22); CART.add(tg); const hm = new T.Group(); makeKit(T, hm).cyl(0.012, 0.012, 0.36, al, 0, -0.18, 0, { seg: 8 }); makeKit(T, hm).box(0.12, 0.04, 0.04, dark, 0, 0.0, 0, { r: 0.01 }); hm.position.set(-0.3, 0.8, 0.26); hm.rotation.z = 0.25; CART.add(hm);
    noChk(CART); }
  for (const b of M.bags) { const q = rockBag(T); q.position.set(b.x, b.y - 0.01, b.z); q.rotation.set(0.12, b.x * 3, -0.08); g.add(q); }
  // Earth (a lit disc that faces the camera, far away) and a few faint stars (a long exposure would not show them: very faint)
  const ED = new T.Vector3(0.1, 0.32, -1).normalize(); M.earthDir = ED;
  const earth = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: earthTex(T, -2.6), transparent: true, depthWrite: false, fog: false, toneMapped: false })); earth.renderOrder = 2; earth.scale.setScalar(110); ghost(earth); g.add(earth);
  const dust = dustSystem(T); g.add(dust.pts);
  const puffs = [], cam = o.cam, tmp = new T.Vector3();
  const update = (t) => { if (cam) { g.updateMatrixWorld(true); tmp.copy(cam.position).addScaledVector(ED, 1300); earth.position.copy(g.worldToLocal(tmp.clone())); earth.quaternion.copy(cam.quaternion); }
    dust.draw(t, puffs, H, g); };
  return done(g, { indoors: false, update, H, marks: M, puffs, craterR: CRATERS[0][2], lm: LM.g, tvCam: TV, cart: CART, earth, noClouds: true,
    classes: { soil: [ground, g.userData_prints], stone: [rockM], metal: [al, LM.mats.al, FOIL, FOIL2], paint: [camBody, dark, LM.mats.black, LM.mats.grey, LM.mats.greyD], cloth: [cloth, LM.mats.quilt], grit: [tyre] }, mirror: [] }); }

export async function buildMoon(X, name = 'moon') { X.P073 = X.P073 || {}; if (X.P073.moon) return X.P073.moon; if (X.SETS && X.SETS[name] && X.SETS[name].userData.marks && X.SETS[name].userData.marks.tee) { X.P073.moon = X.SETS[name]; X.P073.moonName = name; return X.SETS[name]; }
  addLooks(X); const g = await moon(X.THREE, { cam: X.cam }); X.addSet(name, g); X.P073.moon = g; X.P073.moonName = name; X.P073.AB = { ball, stepPuff, golfBall, rockBag, moonH }; return g; }

// ================================================================ MISSION CONTROL 1971
function crtTex(T, lines, col = '#7cf0a0', bg = '#06140c') { return canvasTex(T, 320, 240, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = col; x.font = '700 20px monospace'; lines.forEach((s, i) => x.fillText(s, 14, 30 + i * 26));
  for (let y = 0; y < h; y += 3) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, y, w, 1); } const g = x.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); }
// the grainy black-and-white TV picture from the moon (drawn per frame from the shot's state)
function drawTV(L, t, s = {}) { const { x, w, h } = L, r = rngOf(Math.floor(t * 30) + 7), roll = (s.roll ?? 0) * 18 * Math.sin(t * 2.3);
  x.save(); x.fillStyle = '#060606'; x.fillRect(0, 0, w, h); x.translate(0, roll);
  const hz = h * 0.42; x.fillStyle = '#0a0a0a'; x.fillRect(0, 0, w, hz); const gr = x.createLinearGradient(0, hz, 0, h); gr.addColorStop(0, '#6a6a6a'); gr.addColorStop(1, '#a8a8a8'); x.fillStyle = gr; x.fillRect(0, hz, w, h - hz);
  x.fillStyle = '#4a4a4a'; for (let i = 0; i < 30; i++) { x.beginPath(); x.ellipse(hash(i) * w, hz + 8 + hash(i + 3) * (h - hz), 2 + hash(i + 5) * 6, 1 + hash(i + 6) * 3, 0, 0, TAU); x.fill(); }
  // the LM on the left horizon, bright
  x.fillStyle = '#d8d8d8'; x.fillRect(w * 0.08, hz - 46, 62, 30); x.fillStyle = '#bdbdbd'; x.beginPath(); x.moveTo(w * 0.08 - 10, hz - 16); x.lineTo(w * 0.08 + 72, hz - 16); x.lineTo(w * 0.08 + 62, hz); x.lineTo(w * 0.08, hz); x.fill(); x.fillRect(w * 0.08 + 18, hz - 62, 26, 16);
  // the astronaut: bright suit, dark visor, the club swinging about the shoulder
  const cx = w * 0.55, fy = h * 0.86, S = h * 0.0042;
  x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(cx + 60 * S, fy, 70 * S, 9 * S, 0, 0, TAU); x.fill();
  x.fillStyle = '#efefef'; x.beginPath(); x.roundRect(cx - 18 * S, fy - 78 * S, 36 * S, 50 * S, 12 * S); x.fill(); x.fillRect(cx - 15 * S, fy - 32 * S, 12 * S, 32 * S); x.fillRect(cx + 3 * S, fy - 32 * S, 12 * S, 32 * S);
  x.fillStyle = '#dadada'; x.fillRect(cx - 22 * S, fy - 84 * S, 44 * S, 36 * S * 0.5); x.beginPath(); x.arc(cx, fy - 92 * S, 15 * S, 0, TAU); x.fill(); x.fillStyle = '#303030'; x.beginPath(); x.ellipse(cx + 2 * S, fy - 92 * S, 10 * S, 8 * S, 0, 0, TAU); x.fill();
  const sh = [cx + 10 * S, fy - 66 * S], hold = clamp(s.hold ?? 0), sw = s.swing ?? 0, ang = lerp(PI * 0.62 + sw * 1.1, -PI * 0.42, hold), hx = sh[0] + Math.cos(ang) * 30 * S, hy = sh[1] + Math.sin(ang) * 30 * S;
  x.strokeStyle = '#e4e4e4'; x.lineWidth = 11 * S; x.lineCap = 'round'; x.beginPath(); x.moveTo(...sh); x.lineTo(hx, hy); x.stroke();
  const ca = ang + (hold > 0.5 ? -0.2 : 0.25), ex = hx + Math.cos(ca) * 46 * S, ey = hy + Math.sin(ca) * 46 * S; x.strokeStyle = '#f8f8f8'; x.lineWidth = 3 * S; x.beginPath(); x.moveTo(hx, hy); x.lineTo(ex, ey); x.stroke(); x.fillStyle = '#ffffff'; x.fillRect(ex - 5 * S, ey - 2 * S, 10 * S, 5 * S);
  if (s.ball !== false) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(s.ballX ?? cx + 34 * S, s.ballY ?? fy - 3 * S, 2.6 * S, 0, TAU); x.fill(); }
  x.restore();
  // grain, scanlines, a bright smear, a rolling bar
  const id = x.getImageData(0, 0, w, h), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 70; const v = Math.max(0, Math.min(255, (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) * 1.05 + n)); d[i] = v; d[i + 1] = v; d[i + 2] = v * 1.03; } x.putImageData(id, 0, 0);
  for (let y = 0; y < h; y += 4) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, y, w, 2); } const by = frac(t * 0.35) * h * 1.4 - h * 0.2; const bg = x.createLinearGradient(0, by - 30, 0, by + 30); bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(0.5, 'rgba(255,255,255,.1)'); bg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = bg; x.fillRect(0, by - 30, w, 60);
  const vg = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.66); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.65)'); x.fillStyle = vg; x.fillRect(0, 0, w, h); L.t.needsUpdate = true; }
function console71(T, k, x, z, mats, i, crts) { const { body, top, panel, blk, lamp, chrome } = mats, gg = k.group(x, 0, z, 0), ck = makeKit(T, gg);
  ck.box(1.9, 0.74, 0.8, body, 0, 0.37, 0, { r: 0.02 }); ck.box(1.95, 0.04, 0.86, top, 0, 0.76, 0.04, { r: 0.01 });
  ck.box(1.9, 0.62, 0.36, body, 0, 1.06, -0.25, { r: 0.02, rot: [-0.32, 0, 0] }); ck.box(1.9, 0.18, 0.5, body, 0, 1.4, -0.36, { r: 0.02 });
  for (const s of [-0.48, 0.48]) { const scr = ck.box(0.5, 0.38, 0.02, crts[(i * 2 + (s > 0 ? 1 : 0)) % crts.length], s, 1.08, -0.06, { r: 0.004, rot: [-0.32, 0, 0] }); scr.userData.noInk = true; ck.box(0.58, 0.46, 0.02, blk, s, 1.08, -0.075, { r: 0.006, rot: [-0.32, 0, 0] }); }
  for (let j = 0; j < 14; j++) { const bx = -0.85 + j * 0.13; ck.box(0.07, 0.03, 0.05, j % 4 ? panel : lamp, bx, 0.8, -0.18, { r: 0.006 }); }
  for (let j = 0; j < 6; j++) ck.cyl(0.018, 0.018, 0.02, j % 2 ? chrome : lamp, -0.15 + j * 0.06, 1.34, -0.17, { rot: [-0.32 + PI / 2, 0, 0], seg: 10 });
  return gg; }
export async function mocr(T, A) { const g = new T.Group(); g.name = 'mocr73'; const k = makeKit(T, g);
  const carpetT = K.paint(T, 512, 512, (x, hx, w, h) => { const r = rngOf(3); x.fillStyle = '#3a4250'; x.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '160,170,190'},${0.08 + r() * 0.1})`; x.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 4000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.3)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.4 });
  carpetT.map.repeat.set(6, 6); carpetT.normalMap.repeat.set(6, 6);
  const carpet = std(T, '#ffffff', { map: carpetT.map, normalMap: carpetT.normalMap, roughness: 0.95 }), wall = std(T, '#5a6068'), wallD = std(T, '#3a3e46'), ceil = std(T, '#2a2c32'),
    mats = { body: std(T, '#8a948e', { roughness: 0.55 }), top: std(T, '#4a4e52', { roughness: 0.4 }), panel: std(T, '#d8d4c6', { roughness: 0.5 }), blk: std(T, '#1e2024', { roughness: 0.5 }), lamp: std(T, '#ffcf6a', { emissive: '#ffb020', emissiveIntensity: 1.2 }), chrome: std(T, '#c8ccd2', { roughness: 0.25, metalness: 0.8 }) };
  const crts = [['FLT 0141:12', 'EVA-2  +04:26', 'PLSS O2 0.82', 'HR 104'], ['GUIDO   GO', 'ASC  PAD  OK', 'TGT  CSM REV 33'], ['TV  LINE 1', 'SIG  STR  -98', 'GAIN  AUTO'], ['SURGEON', 'CDR  HR 112', 'LMP  HR  96'], ['CAPCOM', 'EVA TIMELINE', 'CLOSEOUT  +12'], ['NETWORK', 'HSK  PARKES', 'MAD  STBY']]
    .map((L, i) => std(T, '#ffffff', { map: crtTex(T, L, i % 3 === 2 ? '#ffd480' : '#7cf0a0'), emissive: '#ffffff', emissiveMap: null, roughness: 0.15 }));
  crts.forEach(m => { m.emissiveMap = m.map; m.emissiveIntensity = 0.9; });
  k.box(16, 0.1, 14, carpet, 0, -0.05, 0, { r: 0, cls: 'silhouette' }); const RY = 0.4; k.box(16, RY, 5, carpet, 0, RY / 2, 4.4, { r: 0.01, cls: 'silhouette' }); k.box(16, 0.05, 0.08, mats.chrome, 0, RY + 0.02, 1.92, { r: 0.01 });
  k.box(16, 6, 0.2, wallD, 0, 3, -6.2, { r: 0, cls: 'silhouette' }); k.box(0.2, 6, 14, wall, -8, 3, 0, { r: 0, cls: 'silhouette' }); k.box(0.2, 6, 14, wall, 8, 3, 0, { r: 0, cls: 'silhouette' }); k.box(16, 0.2, 14, ceil, 0, 5.2, 0, { r: 0, cls: 'silhouette' }); k.box(16, 6, 0.2, wall, 0, 3, 7, { r: 0, cls: 'silhouette' });
  for (let i = -3; i <= 3; i++) k.box(1.6, 0.06, 0.3, std(T, '#e8eef8', { emissive: '#c8dcff', emissiveIntensity: 0.5 }), i * 2.2, 5.08, 1.5, { r: 0.01, cast: false });
  // the front wall: the big TV screen in the middle, map plot and trajectory plot either side
  const TVL = liveTex(T, 640, 480); drawTV(TVL, 0, {}); const tvMat = new T.MeshBasicMaterial({ map: TVL.t, toneMapped: false }); tvMat.color.setScalar(0.95);
  k.box(5.6, 3.2, 0.12, mats.blk, 0, 3.2, -6.02, { r: 0.02 }); const scr = k.mesh(new T.PlaneGeometry(5.3, 2.98), tvMat, 0, 3.2, -5.95, { ink: 'none', cast: false }); scr.userData.noInk = true;
  const mapT = canvasTex(T, 800, 480, (x, w, h) => { x.fillStyle = '#071226'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,140,220,.4)'; x.lineWidth = 1; for (let i = 0; i <= 12; i++) { x.beginPath(); x.moveTo(i * w / 12, 0); x.lineTo(i * w / 12, h); x.stroke(); } for (let j = 0; j <= 6; j++) { x.beginPath(); x.moveTo(0, j * h / 6); x.lineTo(w, j * h / 6); x.stroke(); }
    x.fillStyle = 'rgba(80,170,120,.55)'; const r = rngOf(8); for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(r() * w, h * 0.25 + r() * h * 0.5, 40 + r() * 80, 20 + r() * 50, r() * 3, 0, TAU); x.fill(); }
    x.strokeStyle = '#ffd23a'; x.lineWidth = 4; x.beginPath(); for (let u = 0; u <= w; u += 4) { const v = h / 2 + Math.sin(u / w * TAU * 1.5) * h * 0.3; u ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke(); x.fillStyle = '#ff5a3a'; x.beginPath(); x.arc(w * 0.62, h / 2 + Math.sin(0.62 * TAU * 1.5) * h * 0.3, 9, 0, TAU); x.fill(); });
  const trajT = canvasTex(T, 800, 480, (x, w, h) => { x.fillStyle = '#0a0a18'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7cf0a0'; x.lineWidth = 3; x.beginPath(); x.arc(150, 260, 60, 0, TAU); x.stroke(); x.beginPath(); x.arc(650, 240, 26, 0, TAU); x.stroke(); x.strokeStyle = '#ffd480'; x.setLineDash([12, 8]); x.beginPath(); x.ellipse(400, 250, 280, 110, 0, 0, TAU); x.stroke(); x.setLineDash([]); x.fillStyle = '#7cf0a0'; x.font = '700 26px monospace'; x.fillText('EARTH', 104, 360); x.fillText('MOON', 616, 300); x.fillText('TRANSLUNAR', 300, 110); });
  for (const [s, tex] of [[-1, mapT], [1, trajT]]) { k.box(4.2, 2.6, 0.1, mats.blk, s * 5.3, 3.3, -6.03, { r: 0.02 }); const m = k.mesh(new T.PlaneGeometry(3.95, 2.37), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), s * 5.3, 3.3, -5.96, { ink: 'none', cast: false }); m.material.color.setScalar(0.8); m.userData.noInk = true; }
  // two rows of consoles (row 1 on the floor, row 2 on the riser); a clock strip over the screens
  for (let i = 0; i < 3; i++) console71(T, k, -2.1 + i * 2.1, -0.15, mats, i, crts);
  for (let i = 0; i < 3; i++) { const c = console71(T, k, -2.1 + i * 2.1, 2.25, mats, i + 3, crts); c.position.y = RY; }
  const clockT = canvasTex(T, 1024, 96, (x, w, h) => { x.fillStyle = '#100808'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff4a2a'; x.font = '700 58px monospace'; x.fillText('GET 135:18:22    EVA 04:31', 40, 66); });
  { const m = k.mesh(new T.PlaneGeometry(6, 0.56), new T.MeshBasicMaterial({ map: clockT, toneMapped: false }), 0, 5.0, -6.0, { ink: 'none', cast: false }); m.userData.noInk = true; }
  // dressing: coffee cups, ashtrays, binders on the consoles
  const cupM = std(T, '#f0ece2', { roughness: 0.4 }), binder = [std(T, '#2a4a8a'), std(T, '#8a2a2a'), std(T, '#2a6a4a')];
  for (let i = 0; i < 6; i++) { const x = -2.1 + (i % 3) * 2.1, z = i < 3 ? -0.15 : 2.25, y = i < 3 ? 0 : RY; k.cyl(0.04, 0.035, 0.1, cupM, x + 0.62, y + 0.83, z + 0.25, { seg: 12 }); k.box(0.3, 0.06, 0.24, binder[i % 3], x - 0.6, y + 0.81, z + 0.2, { r: 0.01, rot: [0, 0.2 * (i - 2), 0] }); k.cyl(0.06, 0.05, 0.03, mats.chrome, x + 0.25, y + 0.79, z + 0.3, { seg: 14 }); }
  const update = (t) => { const p = frac(t * 0.7); mats.lamp.emissiveIntensity = 0.9 + 0.4 * Math.sin(t * 6); void p; };
  const marks = { ctl: [new T.Vector3(-2.1, 0, 0.55), new T.Vector3(0.0, 0, 0.55), new T.Vector3(2.1, 0, 0.55), new T.Vector3(-1.05, RY, 2.95), new T.Vector3(1.05, RY, 2.95)], screen: new T.Vector3(0, 3.2, -5.95), riserY: RY };
  return done(g, { indoors: true, bg: new T.Color('#0c1018'), update, marks, tv: (t, s) => drawTV(TVL, t, s), classes: { cloth: [carpet], wall: [wall, wallD, ceil], paint: [mats.body, mats.top, mats.panel, mats.blk, ...binder], metal: [mats.chrome], marble: [cupM] }, mirror: [] }); }

// ================================================================ THE TRAJECTORY DIAGRAM
export async function diagram(T) { const g = new T.Group(); g.name = 'diag73'; const k = makeKit(T, g), YE = 2.15, YM = 0, LEN = 4.4, X0 = -2.0;
  const back = std(T, '#16224a', { roughness: 0.9 }); k.box(14, 9, 0.2, back, 0, 1.2, -1.6, { r: 0, cls: 'silhouette' }); k.box(14, 0.2, 6, std(T, '#121a38'), 0, -1.3, 0, { r: 0, cls: 'silhouette' });
  const turfT = K.paint(T, 512, 256, (x, hx, w, h) => { const r = rngOf(4); x.fillStyle = '#4f9a3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)'; x.fillRect(i * w / 6, 0, w / 6, h); } for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '20,60,20' : '170,220,120'},.25)`; x.fillRect(r() * w, r() * h, 1, 3); hx.fillStyle = 'rgba(255,255,255,.4)'; hx.fillRect(r() * w, r() * h, 1, 3); } }, { strength: 2 });
  const RT = regolithTex(T); RT.map.repeat.set(1.2, 0.4); RT.normalMap.repeat.set(1.2, 0.4);
  const turf = std(T, '#ffffff', { map: turfT.map, normalMap: turfT.normalMap, roughness: 0.9 }), soil = std(T, '#7a5a3a', { roughness: 0.9 }), reg = std(T, '#ffffff', { map: RT.map, normalMap: RT.normalMap, roughness: 0.95 }), regD = std(T, '#5e5b56', { roughness: 0.95 });
  // lanes: a slab of ground, a backdrop card (sky / space), a tee
  k.box(LEN + 0.3, 0.06, 0.9, turf, 0, YE - 0.03, 0, { r: 0.01 }); k.box(LEN + 0.3, 0.22, 0.9, soil, 0, YE - 0.17, 0, { r: 0.01 });
  k.box(LEN + 0.3, 0.06, 0.9, reg, 0, YM - 0.03, 0, { r: 0.01 }); k.box(LEN + 0.3, 0.22, 0.9, regD, 0, YM - 0.17, 0, { r: 0.01 });
  const skyE = canvasTex(T, 900, 360, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a7ae0'); gr.addColorStop(1, '#bfe0fa'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.9)'; for (const [cx, cy, s] of [[160, 90, 1], [620, 70, 1.3], [780, 160, 0.8]]) { for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(cx + (i - 2) * 30 * s, cy + Math.abs(i - 2) * 6, 34 * s, 22 * s, 0, 0, TAU); x.fill(); } } x.fillStyle = '#3f7a34'; x.beginPath(); x.moveTo(0, h); for (let u = 0; u <= w; u += 30) x.lineTo(u, h - 40 - 25 * Math.sin(u * 0.012)); x.lineTo(w, h); x.fill(); });
  const skyM = canvasTex(T, 900, 360, (x, w, h) => { x.fillStyle = '#020206'; x.fillRect(0, 0, w, h); const r = rngOf(2); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.4})`; x.fillRect(r() * w, r() * h * 0.8, 2, 2); } const c = [760, 90], R = 46; const gg = x.createRadialGradient(c[0] - 12, c[1] - 12, 6, c[0], c[1], R); gg.addColorStop(0, '#5aa6ff'); gg.addColorStop(1, '#1a4aa0'); x.fillStyle = gg; x.beginPath(); x.arc(c[0], c[1], R, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(c[0] - 30, c[1] - 8, 40, 7); x.fillStyle = '#6e6c68'; x.beginPath(); x.moveTo(0, h); for (let u = 0; u <= w; u += 30) x.lineTo(u, h - 28 - 14 * Math.sin(u * 0.02 + 1)); x.lineTo(w, h); x.fill(); });
  for (const [y, tex] of [[YE, skyE], [YM, skyM]]) { const m = k.mesh(new T.PlaneGeometry(LEN + 0.3, 1.75), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, y + 0.85, -0.46, { ink: 'none', cast: false }); m.material.color.setScalar(0.9); m.userData.noInk = true; k.box(LEN + 0.42, 1.87, 0.05, std(T, '#1a1420'), 0, y + 0.85, -0.5, { r: 0.01 }); }
  const tee = std(T, '#f2f0ea'); for (const y of [YE, YM]) { k.cyl(0.012, 0.006, 0.06, tee, X0, y + 0.03, 0.1, { seg: 8 }); }
  // the balls, their dashed trails, labels, air and gravity arrows
  const BE = golfBall(T), BM = golfBall(T); BE.scale.setScalar(3); BM.scale.setScalar(3); g.add(BE, BM);
  const RE = 1.25, RM = 3.75, HE = 0.42, HM = 1.05;
  const arc = (R, Hh, u) => [X0 + R * u, Hh * 4 * u * (1 - u)];   // a plain parabola; Earth's falls short (drag): skew it
  const arcE = (u) => { const q = 1 - Math.pow(1 - u, 1.5); return [X0 + RE * q, HE * 4 * Math.pow(u, 0.85) * (1 - u) * 1.15]; };
  const trail = (n, col) => { const I = new T.InstancedMesh(new T.SphereGeometry(0.018, 8, 6), basic(T, col), n); I.frustumCulled = false; ghost(I); g.add(I); return I; };
  const TE = trail(40, '#ffffff'), TM = trail(80, '#ffd23a');
  const arrowGeo = (len, w) => { const s = new T.Shape(); s.moveTo(-w * 0.35, 0); s.lineTo(w * 0.35, 0); s.lineTo(w * 0.35, len - w); s.lineTo(w, len - w); s.lineTo(0, len); s.lineTo(-w, len - w); s.lineTo(-w * 0.35, len - w); s.closePath(); const gg = new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 }); gg.translate(0, 0, -0.02); return gg; };
  const mkArrow = (len, w, col) => { const a = new T.Group(); const m = new T.Mesh(arrowGeo(len, w), basic(T, col)), o = new T.Mesh(arrowGeo(len + 0.04, w + 0.03), new T.MeshBasicMaterial({ color: INKC, side: T.BackSide })); o.position.y = -0.02; a.add(o, m); ghost(a); g.add(a); return a; };
  const AIR = [0, 1, 2].map(() => mkArrow(0.34, 0.07, '#9ad8ff')), GE = mkArrow(0.55, 0.12, '#ff5a3a'), GM = mkArrow(0.13, 0.05, '#ff5a3a');
  const tag = (s, bg, px = 70) => card(T, (s.length * 0.66 * px + px + 30) / 400, 0.3, 400, (x, w, h) => pill(x, s, w / 2, h / 2, px, bg));
  const L = { earth: tag('EARTH', '#2a8a3a'), moon: tag('MOON', '#6a6a78'), noair: tag('NO AIR', '#1aa8e0'), sixth: tag('GRAVITY 1/6', '#e04a2a'), air: tag('AIR', '#3a90d0', 60), g1: tag('GRAVITY', '#e04a2a', 60) };
  L.earth.position.set(-1.35, YE + 1.55, 0.05); L.moon.position.set(-1.45, YM + 1.55, 0.05); L.noair.position.set(0.6, YM + 1.3, 0.12); L.sixth.position.set(1.15, YM + 0.62, 0.14); L.air.position.set(0.25, YE + 1.08, 0.12); L.g1.position.set(1.25, YE + 0.75, 0.14); g.add(...Object.values(L));
  const FE = 1.6, FM = 4.3;   // flight times (s) in the diagram
  const posE = (u) => { const [x, y] = arcE(clamp(u)); return [x, YE + 0.064 + y]; }, posM = (u) => { const [x, y] = arc(RM, HM, clamp(u)); return [x, YM + 0.064 + y]; };
  const M4 = new T.Matrix4();
  const set = ({ t = 0, te = 0, tm = 0, air = 0, grav = 0, labels = {}, drift = 0 } = {}) => { const wr = drift ? T.RepeatWrapping : T.ClampToEdgeWrapping; if (skyE.wrapS !== wr) { skyE.wrapS = wr; skyE.needsUpdate = true; } skyE.offset.x = drift; const ue = (t - te) / FE, um = (t - tm) / FM;
    const [ex, ey] = posE(ue), [mx, my] = posM(um); BE.position.set(ex, ey, 0.1); BM.position.set(mx, my, 0.1); BE.rotation.z = -clamp(ue) * 9; BM.rotation.z = -clamp(um) * 14;
    const fill = (I, n, pos, u) => { let c = 0; for (let i = 0; i < n; i++) { const q = i / (n - 1); if (q > u) break; const [x, y] = pos(q); M4.makeTranslation(x, y, 0.08); I.setMatrixAt(c++, M4); } I.count = c; I.instanceMatrix.needsUpdate = true; I.visible = c > 0; };
    fill(TE, 40, posE, ue > 0 ? Math.min(1, ue) : -1); fill(TM, 80, posM, um > 0 ? Math.min(1, um) : -1);
    AIR.forEach((a, i) => { const k2 = ease(i * 0.12, i * 0.12 + 0.4, air), y = YE + 0.35 + i * 0.22, x = ex + 0.32 + 0.06 * Math.sin(t * 9 + i); a.visible = k2 > 0.01 && ue < 1.05; a.position.set(x + 0.1 * (1 - k2), y, 0.13); a.rotation.z = PI / 2; a.scale.setScalar(0.5 + 0.5 * k2); });
    const gk = ease(0, 0.5, grav); GE.visible = GM.visible = gk > 0.01; GE.position.set(ex, ey + 0.65 + 0.05 * Math.sin(t * 7), 0.13); GE.rotation.z = PI; GE.scale.setScalar(0.4 + 0.6 * gk); GM.position.set(mx, my + 0.24 + 0.02 * Math.sin(t * 7), 0.13); GM.rotation.z = PI; GM.scale.setScalar(0.4 + 0.6 * gk);
    for (const [kk, o] of Object.entries(L)) { const v = labels[kk] ?? (kk === 'earth' || kk === 'moon' ? 1 : 0); o.visible = v > 0.01; o.scale.setScalar(0.5 + 0.5 * ease(0, 1, v)); } };
  set({});
  const marks = { earth: new T.Vector3(X0, YE, 0.1), moon: new T.Vector3(X0, YM, 0.1), centre: new T.Vector3(0, (YE + YM) / 2 + 0.6, 0), YE, YM, FE, FM, RE, RM };
  return done(g, { indoors: true, bg: new T.Color('#0e1630'), set, marks, update: () => {}, classes: { paint: [back, tee], cloth: [turf], soil: [soil, reg, regD] }, mirror: [] }); }

// ================================================================ THE 2021 IMAGE EXPERT'S DESK
function photoDraw(L, s) { const { x, w, h } = L, z = 1 + 1.8 * clamp(s.zoom ?? 0), cx = w * 0.56, cy = h * 0.6;
  x.save(); x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.translate(cx, cy); x.scale(z, z); x.translate(-cx, -cy);
  const r = rngOf(21); const hz = h * 0.3; x.fillStyle = '#050505'; x.fillRect(-w, -h, w * 3, hz + h); const gr = x.createLinearGradient(0, hz, 0, h); gr.addColorStop(0, '#7a7672'); gr.addColorStop(1, '#a8a49e'); x.fillStyle = gr; x.fillRect(-w, hz, w * 3, h * 2);
  for (let i = 0; i < 2600; i++) { const v = 60 + r() * 120; x.fillStyle = `rgba(${v},${v},${v - 4},.5)`; x.fillRect(r() * w, hz + r() * (h - hz), 2, 2); }
  for (let i = 0; i < 60; i++) { const px = r() * w, py = hz + 10 + r() * (h - hz); x.fillStyle = 'rgba(40,38,36,.6)'; x.beginPath(); x.ellipse(px + 3, py + 2, 6 + r() * 6, 3, 0, 0, TAU); x.fill(); }
  for (let i = 0; i < 40; i++) { const px = w * 0.15 + i * 9 + Math.sin(i) * 6, py = h * 0.88 - i * 4.5; x.fillStyle = 'rgba(40,38,36,.55)'; x.beginPath(); x.ellipse(px + (i % 2) * 8, py, 6, 3, 0.4, 0, TAU); x.fill(); }   // boot prints
  x.fillStyle = '#d8d4cc'; x.fillRect(w * 0.04, hz - 30, 90, 32); x.fillRect(w * 0.04 + 30, hz - 50, 30, 20); x.strokeStyle = '#c8b070'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * 0.04, hz + 2); x.lineTo(w * 0.01, hz + 22); x.moveTo(w * 0.04 + 90, hz + 2); x.lineTo(w * 0.04 + 116, hz + 22); x.stroke();
  const B = [[w * 0.47, h * 0.66], [w * 0.69, h * 0.52]]; x.fillStyle = '#f4f2ec'; for (const [bx, by] of B) { x.beginPath(); x.arc(bx, by, 2.4, 0, TAU); x.fill(); }
  x.restore();
  const id = x.getImageData(0, 0, w, h), d = id.data, q = rngOf(5); for (let i = 0; i < d.length; i += 4) { const n = (q() - 0.5) * 34, v = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 + n; d[i] = Math.min(255, v * 1.02 + 6); d[i + 1] = Math.min(255, v); d[i + 2] = Math.max(0, v * 0.92); } x.putImageData(id, 0, 0);
  // red circles (screen space, after the zoom: follow the balls)
  const sc = (p) => [cx + (p[0] - cx) * z, cy + (p[1] - cy) * z];
  [[s.c1, B[0]], [s.c2, B[1]]].forEach(([k, b], i) => { if (!(k > 0)) return; const [u, v] = sc(b), R = 34; x.strokeStyle = INKC; x.lineWidth = 12; x.beginPath(); x.arc(u, v, R, -PI / 2, -PI / 2 + TAU * clamp(k)); x.stroke(); x.strokeStyle = '#ff2a1e'; x.lineWidth = 7; x.stroke(); if (k >= 1) pill(x, i ? 'BALL 2' : 'BALL 1', u, v - R - 30, 26, '#e0201a'); });
  x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '700 22px monospace'; x.fillText('AS14-  1971  FRAME 66', 16, 30); L.t.needsUpdate = true; }
function mapDraw(L, s) { const { x, w, h } = L, m = clamp(s.m ?? 0); x.fillStyle = '#2a2a2c'; x.fillRect(0, 0, w, h);
  const r = rngOf(31); for (let i = 0; i < 4000; i++) { const v = 70 + r() * 80; x.fillStyle = `rgba(${v},${v},${v},.6)`; x.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 14; i++) { x.strokeStyle = 'rgba(20,20,20,.5)'; x.lineWidth = 3; x.beginPath(); x.arc(r() * w, r() * h, 10 + r() * 50, 0, TAU); x.stroke(); }
  x.strokeStyle = 'rgba(120,200,255,.25)'; x.lineWidth = 1; for (let i = 0; i < w; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  const A0 = [w * 0.14, h * 0.74], B0 = [w * 0.86, h * 0.3]; x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(A0[0], A0[1], 10, 0, TAU); x.fill(); pill(x, 'TEE', A0[0], A0[1] + 40, 24, '#e8a010', INKC);
  if (m > 0) { const ex = lerp(A0[0], B0[0], m), ey = lerp(A0[1], B0[1], m); x.lineCap = 'round'; x.strokeStyle = INKC; x.lineWidth = 14; x.beginPath(); x.moveTo(...A0); x.lineTo(ex, ey); x.stroke(); x.strokeStyle = '#ffd23a'; x.lineWidth = 7; x.setLineDash([18, 10]); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(ex, ey, 8, 0, TAU); x.fill(); pill(x, `${Math.round(40 * m)} YARDS`, w * 0.5, h * 0.36 - 40, 46, '#e0201a'); }
  x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '700 22px monospace'; x.fillText('ORBIT IMAGE  +  SURFACE PHOTOS', 16, 30); L.t.needsUpdate = true; }
export async function lab(T, A) { const g = new T.Group(); g.name = 'lab73'; const k = makeKit(T, g);
  const floorT = K.planks(T, { base: '#6a5038', n: 8, seed: 21 }); floorT.map.repeat.set(4, 4); floorT.normalMap && floorT.normalMap.repeat.set(4, 4);
  const floor = std(T, '#ffffff', { map: floorT.map, normalMap: floorT.normalMap, roughness: 0.45 }), wall = std(T, '#3e4660'), wallD = std(T, '#2c3248'), desk = std(T, '#e8e4dc', { roughness: 0.4 }), leg = std(T, '#2a2c32', { roughness: 0.4, metalness: 0.5 }), blk = std(T, '#16171c', { roughness: 0.35 }), shelf = std(T, '#8a6a4a');
  k.box(12, 0.1, 10, floor, 0, -0.05, 0, { r: 0, cls: 'silhouette' }); k.box(12, 4, 0.2, wall, 0, 2, -2.3, { r: 0, cls: 'silhouette' }); k.box(0.2, 4, 10, wallD, -4.5, 2, 0, { r: 0, cls: 'silhouette' }); k.box(0.2, 4, 10, wallD, 4.5, 2, 0, { r: 0, cls: 'silhouette' });
  // window with the night city on the back wall (left)
  const city = canvasTex(T, 512, 384, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1430'); gr.addColorStop(1, '#2a2a4c'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = rngOf(4); for (let i = 0; i < 18; i++) { const bx = r() * w, bw = 20 + r() * 50, bh = 60 + r() * 220; x.fillStyle = '#10142a'; x.fillRect(bx, h - bh, bw, bh); for (let j = 0; j < 40; j++) if (r() < 0.4) { x.fillStyle = r() < 0.5 ? '#ffd88a' : '#9ac8ff'; x.fillRect(bx + 4 + r() * (bw - 8), h - bh + 6 + r() * (bh - 10), 3, 4); } } });
  k.box(2.0, 1.5, 0.06, blk, -2.4, 2.1, -2.18, { r: 0.01 }); { const m = k.mesh(new T.PlaneGeometry(1.86, 1.36), new T.MeshBasicMaterial({ map: city, toneMapped: false }), -2.4, 2.1, -2.14, { ink: 'none', cast: false }); m.userData.noInk = true; m.material.color.setScalar(0.75); } k.box(0.04, 1.36, 0.04, blk, -2.4, 2.1, -2.12, { r: 0.004 });
  // the standing desk, three monitors (left: plain photo grid, middle: the old photo, right: the map), keyboard, mouse, lamp, mug, papers
  const DY = 1.05, DZ = -1.15; k.box(2.2, 0.04, 0.8, desk, 0, DY, DZ, { r: 0.01 }); for (const s of [-1, 1]) { k.box(0.08, DY - 0.02, 0.08, leg, s * 0.9, (DY - 0.02) / 2, DZ, { r: 0.01 }); k.box(0.08, 0.04, 0.7, leg, s * 0.9, 0.02, DZ, { r: 0.01 }); }
  const PH = liveTex(T, 640, 400), MP = liveTex(T, 640, 400); photoDraw(PH, {}); mapDraw(MP, {});
  const gridT = canvasTex(T, 640, 400, (x, w, h) => { x.fillStyle = '#1c1e24'; x.fillRect(0, 0, w, h); const r = rngOf(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = 90 + r() * 60; x.fillStyle = `rgb(${v},${v},${v - 6})`; x.fillRect(14 + i * 208, 14 + j * 128, 196, 116); x.fillStyle = '#060606'; x.fillRect(14 + i * 208, 14 + j * 128, 196, 34 + r() * 20); } });
  const monitor = (x, ry, tex) => { const gg = k.group(x, DY + 0.02, DZ - 0.15, ry), mk = makeKit(T, gg); mk.box(0.05, 0.3, 0.05, leg, 0, 0.15, -0.05, { r: 0.01 }); mk.box(0.24, 0.015, 0.18, leg, 0, 0.008, -0.04, { r: 0.006 }); mk.box(0.66, 0.42, 0.035, blk, 0, 0.5, 0, { r: 0.012 });
    const m = new T.Mesh(new T.PlaneGeometry(0.63, 0.39), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); m.position.set(0, 0.5, 0.019); m.material.color.setScalar(0.92); m.userData.noInk = true; gg.add(m); return gg; };
  const MON = [monitor(-0.7, 0.32, gridT), monitor(0, 0, PH.t), monitor(0.7, -0.32, MP.t)];
  k.box(0.44, 0.02, 0.15, blk, -0.05, DY + 0.03, DZ + 0.2, { r: 0.006 }); const mouse = k.box(0.06, 0.03, 0.1, blk, 0.32, DY + 0.035, DZ + 0.22, { r: 0.015 }); mouse.userData.keep = true;
  const mug = std(T, '#d84a3a', { roughness: 0.4 }); k.cyl(0.045, 0.04, 0.11, mug, -0.72, DY + 0.075, DZ + 0.22, { seg: 14 });
  for (let i = 0; i < 4; i++) k.box(0.21, 0.004, 0.3, std(T, '#f4f0e6', { roughness: 0.9 }), 0.68 + i * 0.01, DY + 0.024 + i * 0.004, DZ + 0.12, { r: 0.002, rot: [0, 0.2 * i - 0.2, 0] });
  // shelves with books on the right wall; a plant
  for (let j = 0; j < 3; j++) { k.box(0.35, 0.03, 1.8, shelf, 4.2, 0.9 + j * 0.55, -1.0, { r: 0.006 }); for (let i = 0; i < 12; i++) if (hash(i + j * 13) < 0.8) k.box(0.22, 0.24 + 0.12 * hash(i * 3 + j), 0.06 + 0.04 * hash(i + 7), std(T, ['#8a2a2a', '#2a4a8a', '#d8b24a', '#2a6a4a', '#5a3a6a'][(i + j) % 5]), 4.18, 0.92 + j * 0.55 + 0.15, -1.8 + i * 0.14, { r: 0.004 }); }
  const lamp = A ? await A.loadModel('desk_lamp').catch(() => null) : null; if (lamp) { lamp.position.set(-1.0, DY + 0.02, DZ - 0.1); lamp.rotation.y = 0.7; noChk(lamp); g.add(lamp); }
  const plant = A ? await A.loadModel('potted_plant').catch(() => null) : null; if (plant) { plant.position.set(-3.5, 0, -1.6); noChk(plant); g.add(plant); }
  const set = (s = {}) => { const key = JSON.stringify([s.zoom, s.c1, s.c2].map(v => Math.round((v || 0) * 40))); if (key !== PH.key) { PH.key = key; photoDraw(PH, s); } const mk = Math.round((s.m || 0) * 80); if (mk !== MP.key) { MP.key = mk; mapDraw(MP, { m: mk / 80 }); } };
  const marks = { analyst: new T.Vector3(0.05, 0, DZ + 0.78), screen: new T.Vector3(0, DY + 0.52, DZ - 0.13), map: new T.Vector3(0.7, DY + 0.52, DZ - 0.13), left: new T.Vector3(-0.7, DY + 0.52, DZ - 0.13), mouse: new T.Vector3(0.32, DY + 0.05, DZ + 0.22), keys: new T.Vector3(-0.05, DY + 0.05, DZ + 0.2), deskY: DY, deskZ: DZ };
  return done(g, { indoors: true, bg: new T.Color('#0e1220'), set, marks, update: () => {}, monitors: MON, mouse, classes: { wood: [floor, shelf], wall: [wall, wallD], paint: [desk, blk, mug], metal: [leg] }, mirror: [floor] }); }

// ================================================================ THE FOOTBALL PITCH
export async function pitch(T, A) { const g = new T.Group(); g.name = 'pitch73'; const k = makeKit(T, g);
  const grassT = K.paint(T, 512, 512, (x, hx, w, h) => { const r = rngOf(6); x.fillStyle = '#4a9a3c'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(60,140,50)', 'rgb(90,170,70)'], 0.06, 0.14, 20, 90); for (let i = 0; i < 26000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '30,80,24' : '150,210,110'},${0.15 + r() * 0.2})`; x.fillRect(r() * w, r() * h, 1, 2 + r() * 3); hx.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.3})`; hx.fillRect(r() * w, r() * h, 1, 3); } }, { strength: 2.2 });
  grassT.map.repeat.set(30, 30); grassT.normalMap.repeat.set(30, 30);
  // mowing stripes + lines on one big canvas over the area (x -30..30, z -22..28), drawn with the grass under it
  const W = 60, D = 50, Z0 = -22, PX = 34, lineT = canvasTex(T, W * PX, D * PX, (x, w, h) => { const Z = (z) => (z - Z0) * PX, Xc = (v) => (v + W / 2) * PX; for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,30,0,.08)'; x.fillRect(0, i * h / 12, w, h / 12); }
    x.strokeStyle = 'rgba(250,250,245,.95)'; x.lineWidth = 0.12 * PX; const box = (x0, z0, x1, z1) => x.strokeRect(Xc(x0), Z(z0), Xc(x1) - Xc(x0), Z(z1) - Z(z0));
    x.beginPath(); x.moveTo(0, Z(-16.5)); x.lineTo(w, Z(-16.5)); x.stroke(); box(-20.16, -16.5, 20.16, 0); box(-9.16, -16.5, 9.16, -11); x.fillStyle = '#fafaf5'; x.beginPath(); x.arc(Xc(0), Z(-5.5), 0.14 * PX, 0, TAU); x.fill();
    x.beginPath(); x.arc(Xc(0), Z(-5.5), 9.15 * PX, Math.asin(5.5 / 9.15), PI - Math.asin(5.5 / 9.15)); x.stroke(); });
  const grass = std(T, '#ffffff', { map: grassT.map, normalMap: grassT.normalMap, roughness: 0.9 }); k.box(220, 0.1, 220, grass, 0, -0.05, 0, { r: 0, cls: 'silhouette' });
  { const m = k.mesh(new T.PlaneGeometry(W, D).rotateX(-PI / 2), std(T, '#ffffff', { map: lineT, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.004, Z0 + D / 2, { ink: 'none', cast: false }); Object.assign(m.userData, { noInk: true, noCheck: true, noContact: true }); }
  // the goal: posts, bar, net (a canvas net on planes)
  const white = std(T, '#f6f6f2', { roughness: 0.35 }), netT = canvasTex(T, 512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(245,245,245,.9)'; x.lineWidth = 2; for (let i = 0; i <= w; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j <= h; j += 12) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } });
  netT.wrapS = netT.wrapT = T.RepeatWrapping; netT.repeat.set(4, 2); const netM = new T.MeshStandardMaterial({ map: netT, transparent: true, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.9 });
  { const GZ = -16.5; for (const s of [-1, 1]) k.cyl(0.06, 0.06, 2.44, white, s * 3.66, 1.22, GZ, { seg: 12 }); k.cyl(0.06, 0.06, 7.44, white, 0, 2.44, GZ, { rot: [0, 0, PI / 2], seg: 12 });
    const back = k.mesh(new T.PlaneGeometry(7.32, 2.44), netM, 0, 1.22, GZ - 1.8, { ink: 'none' }); back.rotation.x = 0.0; const top = k.mesh(new T.PlaneGeometry(7.32, 1.8), netM, 0, 2.44, GZ - 0.9, { ink: 'none' }); top.rotation.x = -PI / 2; for (const s of [-1, 1]) { const sd = k.mesh(new T.PlaneGeometry(1.8, 2.44), netM, s * 3.66, 1.22, GZ - 0.9, { ink: 'none' }); sd.rotation.y = PI / 2; } }
  // ad boards (blank colours), a low stand, floodlights, trees
  const boards = ['#1a5ac8', '#e83a2a', '#ffd23a', '#2aa860', '#7a2a9a', '#f4f4f0'].map(c => std(T, c, { roughness: 0.5 }));
  for (let i = -9; i <= 9; i++) k.box(3.9, 0.9, 0.12, boards[(i + 9) % 6], i * 4, 0.45, -21, { r: 0.02 });
  const seatT = canvasTex(T, 256, 64, (x, w, h) => { x.fillStyle = '#9a9890'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = '#2a3a6a'; x.beginPath(); x.roundRect(i * 64 + 6, 4, 52, 50, 8); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(i * 64 + 10, 8, 44, 8); } }); seatT.wrapS = T.RepeatWrapping; seatT.repeat.set(32, 1);
  const seat = std(T, '#ffffff', { map: seatT, roughness: 0.6 }), conc = std(T, '#9a9890'); for (let j = 0; j < 6; j++) { k.box(80, 0.5, 1.0, conc, 0, 1.0 + j * 0.5, -23 - j * 1.0, { r: 0 }); k.box(80, 0.34, 0.42, seat, 0, 1.42 + j * 0.5, -22.85 - j * 1.0, { r: 0, cast: false }); }
  k.box(80, 6, 0.4, conc, 0, 3.0, -29.5, { r: 0 }); k.box(80, 0.4, 9, std(T, '#e8e6e0'), 0, 6.2, -26, { r: 0 });
  const FL = A ? await A.loadModel('floodlight').catch(() => null) : null; if (FL) for (const x of [-30, 30]) { const f = FL.clone(); f.position.set(x, 0, -24); f.rotation.y = -Math.sign(x) * 0.6; noChk(f); g.add(f); }
  // cones and spare balls
  const cone = std(T, '#ff7a1a', { roughness: 0.6 }); for (const [x, z] of [[-6, 8], [-3, 9], [3, 9], [6, 8], [-8.5, 4], [9, 4.5]]) k.cyl(0.02, 0.12, 0.2, cone, x, 0.1, z, { seg: 12 });
  const bm = std(T, '#f6f4ee', { roughness: 0.5 }); for (const [x, z] of [[4.5, 7.6], [4.8, 7.9], [4.2, 8.0]]) k.sph(0.11, bm, x, 0.11, z, { seg: 14 });
  const marks = { kicker: new T.Vector3(0.0, 0, 4.35), ballAt: new T.Vector3(0.12, 0.11, 3.7), mates: [new T.Vector3(-1.9, 0, 6.4), new T.Vector3(2.1, 0, 6.7), new T.Vector3(-0.5, 0, 7.6)], boxEdge: new T.Vector3(0.12, 0.11, 0.2), goal: new T.Vector3(0, 0, -16.5) };
  return done(g, { indoors: false, update: () => {}, marks, classes: { cloth: [grass], paint: [white, ...boards, seat, cone, bm], stone: [conc] }, mirror: [] }); }

// ================================================================ THE GOLF MUSEUM
function paintingTex(T, seed) { return canvasTex(T, 420, 320, (x, w, h) => { const r = rngOf(seed); const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, ['#8ab4d8', '#e8b07a', '#a8c8e0'][seed % 3]); gr.addColorStop(1, '#f0e4c8'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.fillStyle = '#5a8a3a'; x.beginPath(); x.moveTo(0, h); for (let u = 0; u <= w; u += 20) x.lineTo(u, h * 0.6 + Math.sin(u * 0.02 + seed) * 20); x.lineTo(w, h); x.fill(); x.fillStyle = '#8ab84a'; x.beginPath(); x.ellipse(w * (0.3 + r() * 0.4), h * 0.78, 90, 22, 0, 0, TAU); x.fill();
  x.strokeStyle = '#3a2a1a'; x.lineWidth = 3; x.beginPath(); const fx = w * (0.3 + r() * 0.4); x.moveTo(fx, h * 0.78); x.lineTo(fx, h * 0.5); x.stroke(); x.fillStyle = '#d8241c'; x.beginPath(); x.moveTo(fx, h * 0.5); x.lineTo(fx + 26, h * 0.54); x.lineTo(fx, h * 0.58); x.fill();
  for (let i = 0; i < 4; i++) { x.fillStyle = '#2a4a2a'; x.beginPath(); x.ellipse(r() * w, h * 0.6, 20, 40, 0, 0, TAU); x.fill(); }
  for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.05)`; x.fillRect(r() * w, r() * h, 3, 1); } }); }
export async function museum(T, A) { const g = new T.Group(); g.name = 'museum73'; const k = makeKit(T, g);
  const floorT = K.planks(T, { base: '#8a5a34', n: 10, seed: 33 }); floorT.map.repeat.set(5, 5); floorT.normalMap && floorT.normalMap.repeat.set(5, 5);
  const floor = std(T, '#ffffff', { map: floorT.map, normalMap: floorT.normalMap, roughness: 0.28 }), wall = std(T, '#2f4a3e'), dado = std(T, '#4a3020'), frameM = std(T, '#c99a3a', { roughness: 0.3, metalness: 0.7 }), plinthM = std(T, '#1c1a20', { roughness: 0.35 }), brass = std(T, '#d0a040', { roughness: 0.25, metalness: 0.8 }), velvet = std(T, '#8a1a22', { roughness: 0.9 }), felt = std(T, '#22305a', { roughness: 0.95 });
  k.box(14, 0.1, 12, floor, 0, -0.05, 0, { r: 0, cls: 'silhouette' }); k.box(14, 5, 0.2, wall, 0, 2.5, -3.0, { r: 0, cls: 'silhouette' }); k.box(0.2, 5, 12, wall, -5, 2.5, 0, { r: 0, cls: 'silhouette' }); k.box(0.2, 5, 12, wall, 5, 2.5, 0, { r: 0, cls: 'silhouette' });
  k.box(14, 1.0, 0.12, dado, 0, 0.5, -2.88, { r: 0 }); k.box(14, 0.08, 0.18, dado, 0, 1.02, -2.86, { r: 0 });
  for (const [x, s] of [[-3.0, 1], [3.0, 2], [-1.4, 3], [1.4, 4]]) { k.box(1.25, 0.98, 0.06, frameM, x, 2.4, -2.86, { r: 0.015 }); const m = k.mesh(new T.PlaneGeometry(1.08, 0.82), std(T, '#ffffff', { map: paintingTex(T, s), roughness: 0.6 }), x, 2.4, -2.82, { ink: 'none', cast: false }); m.userData.noInk = true; }
  // the case: plinth, felt floor, glass box, brass edges, a little spotlight in the lid
  const CY = 1.12, CW = 1.3, CD = 0.62, CH = 0.62; k.box(CW + 0.1, CY - 0.02, CD + 0.1, plinthM, 0, (CY - 0.02) / 2, -0.4, { r: 0.02 }); k.box(CW, 0.02, CD, felt, 0, CY - 0.01, -0.4, { r: 0.004 });
  const glassM = new T.MeshPhysicalMaterial({ color: '#dfefff', roughness: 0.04, metalness: 0, transmission: 0, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false });
  const glass = new T.Group(); glass.position.set(0, CY, -0.4); g.add(glass); { const gk = makeKit(T, glass);
    for (const [w, h, x, y, z, ry] of [[CW, CH, 0, CH / 2, CD / 2, 0], [CW, CH, 0, CH / 2, -CD / 2, 0], [CD, CH, CW / 2, CH / 2, 0, PI / 2], [CD, CH, -CW / 2, CH / 2, 0, PI / 2]]) { const m = gk.mesh(new T.PlaneGeometry(w, h), glassM, x, y, z, { ink: 'none', cast: false, rot: [0, ry, 0] }); m.renderOrder = 9; Object.assign(m.userData, { noInk: true, glass: true }); }
    const lid = gk.mesh(new T.PlaneGeometry(CW, CD).rotateX(-PI / 2), glassM, 0, CH, 0, { ink: 'none', cast: false }); lid.renderOrder = 9; lid.userData.noInk = true;
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gk.box(0.02, CH, 0.02, brass, x * CW / 2, CH / 2, z * CD / 2, { r: 0.004 }); for (const z of [-1, 1]) { gk.box(CW, 0.02, 0.02, brass, 0, CH, z * CD / 2, { r: 0.004 }); gk.box(CW, 0.02, 0.02, brass, 0, 0, z * CD / 2, { r: 0.004 }); } for (const x of [-1, 1]) { gk.box(0.02, 0.02, CD, brass, x * CW / 2, CH, 0, { r: 0.004 }); gk.box(0.02, 0.02, CD, brass, x * CW / 2, 0, 0, { r: 0.004 }); }
    // a sloped felt stand inside for the club
    gk.box(0.9, 0.03, 0.2, felt, 0, 0.06, -0.06, { r: 0.006, rot: [0.5, 0, 0] }); }
  const plaque = canvasTex(T, 600, 240, (x, w, h) => { x.fillStyle = '#e8dcb8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a2a'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = '#2a2016'; x.textAlign = 'center'; x.font = font(54); x.fillText('THE MOON CLUB', w / 2, 86, w - 60); x.font = '700 30px Poppins, Arial'; x.fillText('6-IRON HEAD ON A SAMPLE-TOOL HANDLE', w / 2, 146, w - 60); x.fillText('USED ON THE MOON, FEBRUARY 1971', w / 2, 196, w - 60); });
  { const m = k.mesh(new T.PlaneGeometry(0.5, 0.2), std(T, '#ffffff', { map: plaque, roughness: 0.4 }), 0, CY - 0.18, -0.4 + CD / 2 + 0.056, { ink: 'none', cast: false, rot: [-0.25, 0, 0] }); m.userData.noInk = true; }
  // rope barrier on brass posts in front of the case
  for (const x of [-1.25, 1.25]) { k.cyl(0.03, 0.03, 0.9, brass, x, 0.45, 0.55, { seg: 12 }); k.cyl(0.13, 0.13, 0.03, brass, x, 0.015, 0.55, { seg: 18 }); k.sph(0.05, brass, x, 0.93, 0.55); }
  { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([lerp(-1.25, 1.25, u), 0.86 - 0.22 * Math.sin(u * PI), 0.55]); } const r = k.tube(pts, 0.022, velvet, { segs: 40 }); mark(r, { noContact: true }); }
  const bench = std(T, '#5a3a24', { roughness: 0.5 }); k.box(1.6, 0.06, 0.45, bench, -3.4, 0.45, 1.2, { r: 0.02 }); for (const s of [-1, 1]) k.box(0.06, 0.45, 0.4, bench, -3.4 + s * 0.7, 0.225, 1.2, { r: 0.01 });
  const marks = { caseIn: new T.Vector3(0, CY + 0.01, -0.4), caseTop: CY + CH, visitors: [new T.Vector3(-0.42, 0, -1.3), new T.Vector3(0.45, 0, -1.32), new T.Vector3(1.15, 0, -0.05)], plaque: new T.Vector3(0, CY - 0.18, -0.4 + CD / 2 + 0.06), CW, CD, CH, CY };
  return done(g, { indoors: true, bg: new T.Color('#1a1612'), update: () => {}, marks, glass, classes: { wood: [floor, dado, bench], wall: [wall], metal: [frameM, brass], paint: [plinthM], cloth: [velvet, felt] }, mirror: [floor], skipTone: [glass] }); }

// ================================================================ PEOPLE
export const ctlSpec = (i = 0) => ({ bean: true, seed: 7311 + i, hat: 'none', hair: ['#3a2416', '#c8a060', '#1a1214', '#6a4a2a', '#8a8a86'][i % 5], hairStyle: i % 2 ? 'bowl' : 'side', glasses: i % 3 === 0, brows: 'thick', tache: i === 4,
  costume: { base: '#f4f2ec', cravat: ['#2a3a6a', '#7a2a2a', '#2a5a3a', '#3a3a3a', '#8a5a1a'][i % 5], trousers: '#3a3e48', seed: 7311 + i }, sleeve: '#f4f2ec', legC: '#3a3e48', shoe: '#1a1414', wide: 0.96 + 0.04 * (i % 3) });
export const analystSpec = () => ({ bean: true, seed: 7331, hat: 'none', hair: '#4a3020', hairStyle: 'side', glasses: true, brows: 'thick', stubble: true, costume: { base: '#3a5a8a', patch: '#e8e4dc', trousers: '#2a2c34', seed: 7331 }, sleeve: '#3a5a8a', legC: '#2a2c34', shoe: '#e8e4dc' });
export const kickerSpec = () => ({ bean: true, seed: 7341, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', costume: { base: '#d8241c', collar: '#ffffff', trousers: '#ffffff', seed: 7341 }, sleeve: '#d8241c', legC: '#e8e4dc', shoe: '#1a1a1a' });
export const mateSpec = (i = 0) => ({ bean: true, seed: 7351 + i, hat: 'none', hair: ['#c8742a', '#2a1a12', '#e8c870'][i % 3], hairStyle: ['bowl', 'side', 'side'][i % 3], brows: 'thick', costume: { base: '#d8241c', vest: '#d8f03c', trousers: '#ffffff', seed: 7351 + i }, sleeve: '#d8241c', legC: '#e8e4dc', shoe: '#1a1a1a' });
export const visitorSpec = (i = 0) => [{ bean: true, seed: 7361, hat: 'none', hair: '#8a5a2a', hairStyle: 'side', glasses: true, brows: 'thick', costume: { base: '#e8dcc0', coat: '#5a6a3a', lapels: '#4a5a2e', trousers: '#4a4038', seed: 7361 }, sleeve: '#5a6a3a', legC: '#4a4038', shoe: '#3a2418' },
  { bean: true, seed: 7362, hat: 'none', hair: '#2a1a14', hairStyle: 'bun', brows: 'thick', costume: { base: '#c84a6a', trousers: '#2a2c3a', seed: 7362 }, sleeve: '#c84a6a', legC: '#2a2c3a', shoe: '#1a1414' },
  { bean: true, seed: 7363, hat: 'none', hair: '#e8b860', hairStyle: 'bowl', brows: 'thick', costume: { base: '#ffd23a', patch: '#2a8ad8', trousers: '#2a5aa8', seed: 7363 }, sleeve: '#ffd23a', legC: '#2a5aa8', shoe: '#f4f1ea' }][i % 3];
