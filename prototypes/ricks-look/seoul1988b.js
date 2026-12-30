// seoul1988b.js: second-half sets and props for ep 071 "He won Olympic gold swimming underwater for half the race" (agent B,
// beats 6-12). Studio-finish sets (every set's userData carries classes + mirror for studio.js wrap, indoors, window, marks).
// Same kit as blueridge.js / lotto1992b.js: bevelled shapes with baked ink normals (interiors.js makeKit), plain matte MeshStandard
// paint (studio.js lays the scanned surfaces over it), canvas text. 1 unit = 1 m, y up, floor y = 0. Every update is a pure
// function of its arguments (frames render out of order). No real logos: the rule book is the invented "INTERNATIONAL SWIM BOARD".
//
//   import * as SB from '../../prototypes/ricks-look/seoul1988b.js';
// ---- SETS (Groups for X.addSet) ----
//   SB.booth(T, A)   1988 TV commentary booth over the pool. Built for LOOK 'room' (its window is the room window: centre (1.3, 1.85,
//     -2.26)). The commentator stands at the desk just inside the window and faces the pool (-z); the camera sits OUTSIDE the
//     window (z < -2.3) looking +z through the open frame, so he is lit by the window. Behind him: a wall of monitors, tapes, a clock.
//     marks: talker (feet, faces -z), desk (desk-top centre), monitor. userData.update(t): monitors scroll, the desk fan spins.
//   (the waves diagram is agent A's SE.tank in seoul1988.js: beat 8 reuses it, so both diagram moments match)
//   SB.office(T, A)  the swim board's office (LOOK 'room', window centre (1.3, 1.85, -2.26)): desk (top y 0.78), filing cabinets,
//     trophy shelf, poster, clock. marks: official (stands behind the desk, faces +z), book (open rule book spot on the desk).
//   SB.track(T, A)   OUTDOOR race-walking track (LOOK 'day'): red lanes along x, white lines, infield grass, a small stand, a finish
//     gantry, cones, an official's tent. marks: lane (z of the walkers' lane), judge (judge's spot by the lane, faces -z).
//   SB.press(T, A)   Tokyo press room (LOOK 'gallery', skylight centre (0, 3.9, 0.9)): backdrop with an invented emblem, a podium with a
//     bouquet of microphones, the flag of Japan on a pole, press chairs, photographers' flash units. marks: speaker (behind the
//     podium, faces +z), mics. userData.update(t): flag waves; flashes(t) list of flash times set by the shots (userData.flashAt).
// ---- PROPS ----
//   SB.headset(T)     1980s commentator headset for c.head (band over the head outline, ear cups at the outline, boom mic): c.head.add(h)
//   SB.ruleBook(T)    open rule book (pages 0.42 x 0.3): userData.set({ stamp 0..1 (the stamp mark lands), page 0..1 (a page turns) })
//   SB.stamp(T)       rubber stamp (handle top at y 0.16; grip point userData.grip, local)
//   SB.laneMarker(T)  a lane-rope marker: a ring of red floats and a sign board "10 M" (userData.set({ n: 10 | 15, k (pop) }))
//   SB.paddle(T)      race-walk judge's paddle with a "?" (grip at the handle end, userData.grip)
//   SB.japanFlag(T, w, h) a waving flag (hoist at x = 0): userData.update(t)
import * as K from './kit.js';
import { makeKit } from './interiors.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const INKC = '#17121c';
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], ...o }; g.updateMatrixWorld(true); return g; };
const noShadow = (o) => { o.traverse(q => { if (q.isMesh) q.castShadow = false; }); return o; };
const font = (px) => `800 ${px}px Poppins, Arial Black, sans-serif`;
// a flat printed sign: canvas text on an opaque board
function textTex(T, w, h, bg, lines, o = {}) { return canvasTex(T, w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); if (o.border) { x.strokeStyle = o.border; x.lineWidth = o.bw || 14; x.strokeRect(o.bw / 2 || 7, o.bw / 2 || 7, w - (o.bw || 14), h - (o.bw || 14)); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [s, y, px, c = INKC, al] of lines) { x.fillStyle = c; x.font = font(px); if (al === 'l') { x.textAlign = 'left'; x.fillText(s, 40, y); x.textAlign = 'center'; } else x.fillText(s, w / 2, y); } }); }
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, ...o.m });
// emissive screen material (pure-function scroll through map.offset)
const screen = (T, tex) => { const m = new T.MeshBasicMaterial({ map: tex, toneMapped: false }); m.color.setScalar(0.92); return m; };

// ================================================================ PROPS ================================================
export function headset(T) { const g = new T.Group(); g.name = 'headset'; const k = makeKit(T, g), blk = std(T, '#26232c', { roughness: 0.45 }), pad = std(T, '#3a3742', { roughness: 0.9 }), sil = std(T, '#a8adb6', { roughness: 0.3, metalness: 0.6 });
  // band: a half ring over the head outline (head half width ~0.29 m, top ~0.26 m over the head centre), a little behind the face card
  const band = k.mesh(new T.TorusGeometry(0.305, 0.02, 10, 40, Math.PI), blk, 0, -0.035, -0.012, { ink: 'none' }); band.scale.set(1, 0.98, 1.4);
  for (const s of [-1, 1]) { k.cyl(0.092, 0.092, 0.07, pad, s * 0.305, -0.05, 0.015, { rot: [0, 0, Math.PI / 2], seg: 24 }); k.cyl(0.07, 0.07, 0.02, sil, s * 0.345, -0.05, 0.015, { rot: [0, 0, Math.PI / 2], seg: 20 }); }
  // boom from the left cup (character's left = +x) down to the corner of the mouth
  k.tube([[0.31, -0.09, 0.06], [0.27, -0.2, 0.12], [0.17, -0.25, 0.15]], 0.009, sil, { cast: false });
  k.sph(0.032, pad, 0.15, -0.255, 0.155, { s: [1.2, 1, 1] });
  g.traverse(q => { q.userData.noCheck = true; q.castShadow = false; }); return g; }

export function stamp(T) { const g = new T.Group(); g.name = 'stampB'; const k = makeKit(T, g), wood = std(T, '#7a4a2a', { roughness: 0.5 }), rub = std(T, '#2a2428', { roughness: 0.9 }), brass = std(T, '#c8a048', { roughness: 0.35, metalness: 0.5 });
  k.box(0.16, 0.035, 0.11, wood, 0, 0.03, 0, { r: 0.008 }); k.box(0.15, 0.014, 0.1, rub, 0, 0.007, 0, { r: 0.003 }); k.cyl(0.018, 0.024, 0.08, wood, 0, 0.085, 0, { seg: 14 }); k.sph(0.04, brass, 0, 0.145, 0, { s: [1, 0.8, 1] });
  g.userData.grip = new T.Vector3(0, 0.13, 0); g.traverse(q => (q.userData.noCheck = true)); return g; }

// the open rule book: two pages with printed rules; the stamp mark is its own decal that lands with a pop
export function ruleBook(T) { const g = new T.Group(); g.name = 'ruleBookB'; const k = makeKit(T, g), cov = std(T, '#1d3f7a', { roughness: 0.55 }), gold = std(T, '#d8b24a', { roughness: 0.3, metalness: 0.5 }), PW = 0.21, PD = 0.3;
  const page = (side, lines) => textTex(T, 512, 732, '#f6f0e0', lines);
  const L = page(-1, [['INTERNATIONAL', 70, 34, '#1d3f7a'], ['SWIM BOARD', 112, 34, '#1d3f7a'], ['RULES OF', 220, 40], ['BACKSTROKE', 270, 52, '#b8241c'], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ['________________________', 360 + i * 44, 22, '#8a8070'])]);
  const R = page(1, [['RULE 6.1', 70, 40, '#b8241c'], ['Swimmers shall', 140, 34], ['push off and swim', 186, 34], ['upon their backs', 232, 34], ['throughout the race.', 278, 34], ...[0, 1, 2, 3, 4, 5].map(i => ['________________________', 380 + i * 44, 22, '#8a8070'])]);
  const R2 = page(1, [['RULE 6.1', 70, 40, '#b8241c'], ['Swimmers shall', 140, 34], ['push off and swim', 186, 34], ['upon their backs', 232, 34], ['throughout the race.', 278, 34], ['RULE 6.2', 380, 40, '#b8241c'], ['?', 470, 120, '#b8241c'], ...[0, 1, 2].map(i => ['________________________', 580 + i * 44, 22, '#8a8070'])]);
  k.box(PW * 2 + 0.03, 0.02, PD + 0.03, cov, 0, 0.01, 0, { r: 0.006 });
  for (const s of [-1, 1]) { const geo = new T.PlaneGeometry(PW, PD, 8, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + PW / 2) / PW, uu = s < 0 ? 1 - u : u; p.setZ(i, 0.018 * Math.sin(Math.min(1, uu * 3) * Math.PI / 2) * (1 - 0.3 * uu)); } geo.computeVertexNormals(); geo.rotateX(-Math.PI / 2);
    const m = k.mesh(geo, printed(T, s < 0 ? L : R, { rough: 0.85 }), s * (PW / 2 + 0.002), 0.022, 0, { ink: 'none', cast: false }); if (s > 0) g.userData.right = m; }
  k.box(0.012, 0.03, PD + 0.02, gold, 0, 0.02, 0, { r: 0.004 });
  // a turning page (k 0..1: lifts off the right page, arcs over, lands on the left)
  const tp = new T.Group(); g.add(tp); const tpm = new T.Mesh(new T.PlaneGeometry(PW, PD).translate(PW / 2, 0, 0).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: R, roughness: 0.85, side: T.DoubleSide })); tpm.userData.noInk = true; tp.add(tpm); tp.position.y = 0.045; tp.visible = false;
  // the stamp mark (red ink), drawn on its own canvas; a printed decal just over the right page
  const stT = canvasTex(T, 512, 512, (x, w, h) => { x.translate(w / 2, h / 2); x.rotate(-0.16); x.strokeStyle = '#d81e1e'; x.lineWidth = 16; x.beginPath(); x.roundRect(-220, -150, 440, 300, 26); x.stroke(); x.lineWidth = 6; x.beginPath(); x.roundRect(-200, -130, 400, 260, 18); x.stroke();
    x.fillStyle = '#d81e1e'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(64); x.fillText('SURFACE BY', 0, -62); x.font = font(96); x.fillText('10', -70, 40); x.font = font(54); x.fillText('METRES', 74, 44);
    x.globalCompositeOperation = 'destination-out'; const r = K.rng(4); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.6})`; x.beginPath(); x.arc((r() - 0.5) * 460, (r() - 0.5) * 320, 1 + r() * 4, 0, TAU); x.fill(); } });
  const stG = new T.PlaneGeometry(0.19, 0.19, 12, 1).rotateX(-Math.PI / 2); { const p = stG.attributes.position; for (let i = 0; i < p.count; i++) { const uu = clamp((p.getX(i) + 0.005 + PW / 2 - 0.002) / PW); p.setY(i, 0.022 + 0.018 * Math.sin(Math.min(1, uu * 3) * Math.PI / 2) * (1 - 0.3 * uu) + 0.0015 - 0.0335); } }
  // the decal follows the right page's curl, so no part of it sinks under the paper
  const st = new T.Mesh(stG, new T.MeshBasicMaterial({ map: stT, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 })); st.position.set(PW / 2 + 0.005, 0.0335, 0.045); st.renderOrder = 3; mark(st, { noInk: true, noCheck: true, noFit: true, noTone: true }); g.add(st);
  g.userData.set = ({ stamp: s = 0, page = 0, q = false } = {}) => { st.visible = s > 0.001; st.material.opacity = clamp(s * 3); const sc = s < 0.35 ? 1.25 - 0.25 * s / 0.35 : 1 + 0.06 * Math.sin(clamp((s - 0.35) / 0.65) * Math.PI); st.scale.set(sc, 1, sc);
    g.userData.right.material.map = q ? R2 : R; tp.visible = page > 0.001 && page < 0.999; tp.rotation.z = Math.PI * ease(0, 1, page); tpm.material.map = q ? R2 : R; };
  g.userData.PW = PW; g.userData.PD = PD; g.traverse(q => (q.userData.noCheck = true)); g.userData.set({}); return g; }

export function laneMarker(T) { const g = new T.Group(); g.name = 'laneMarker'; const k = makeKit(T, g), red = std(T, '#e0261e', { roughness: 0.35 }), wht = std(T, '#f4f2ec', { roughness: 0.35 }), pole = std(T, '#d8dce2', { roughness: 0.25, metalness: 0.7 });
  // a cluster of solid floats on the rope (rope runs along x through y 0) and a sign board on a short mast
  for (let i = -3; i <= 3; i++) k.cyl(0.075, 0.075, 0.09, Math.abs(i) % 2 ? wht : red, i * 0.095, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 18 });
  k.cyl(0.012, 0.012, 0.75, pole, 0, 0.4, 0, { seg: 10 });
  const tx = [10, 15].map(n => textTex(T, 512, 300, '#ffd23a', [[`${n} M`, 158, 170, INKC]], { border: INKC, bw: 22 }));
  const board = k.box(0.62, 0.36, 0.03, printed(T, tx[0], { rough: 0.5 }), 0, 0.92, 0, { r: 0.012 });
  const back = k.box(0.6, 0.34, 0.01, printed(T, tx[0], { rough: 0.5 }), 0, 0.92, -0.018, { r: 0.004, rot: [0, Math.PI, 0] });
  g.userData.set = ({ n = 10, k: kk = 1 } = {}) => { const t = tx[n === 15 ? 1 : 0]; board.material.map = t; back.material.map = t; const s = Math.max(0.001, kk); board.scale.setScalar(s); back.scale.setScalar(s); board.position.y = back.position.y = 0.92 - 0.4 * (1 - s); };
  g.traverse(q => (q.userData.noCheck = true)); return g; }

export function paddle(T) { const g = new T.Group(); g.name = 'paddle'; const k = makeKit(T, g), wood = std(T, '#c08a4a', { roughness: 0.55 });
  const tex = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 6, 0, TAU); x.fill(); x.lineWidth = 12; x.strokeStyle = INKC; x.stroke(); x.fillStyle = INKC; x.font = font(190); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', w / 2, h / 2 + 12); });
  k.cyl(0.012, 0.014, 0.24, wood, 0, 0.12, 0, { seg: 10 });
  const disc = k.cyl(0.16, 0.16, 0.012, new T.MeshStandardMaterial({ map: tex, roughness: 0.5 }), 0, 0.39, 0, { rot: [Math.PI / 2, 0, 0], seg: 32 });
  disc.geometry.attributes.uv && (() => { const p = disc.geometry.attributes.position, uv = disc.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 0.32, 0.5 - p.getZ(i) / 0.32); uv.needsUpdate = true; })();
  g.userData.grip = new T.Vector3(0, 0.06, 0); g.traverse(q => (q.userData.noCheck = true)); return g; }

// a waving flag (hoist at x = 0, extends to +x), pure function of t
export function japanFlag(T, w = 1.2, h = 0.8) { const tex = canvasTex(T, 512, 342, (x, W, H) => { x.fillStyle = '#f8f6f0'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8102e'; x.beginPath(); x.arc(W / 2, H / 2, H * 0.3, 0, TAU); x.fill(); });
  const geo = new T.PlaneGeometry(w, h, 20, 6).translate(w / 2, -h / 2, 0), p = geo.attributes.position, base = Float32Array.from(p.array);
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide })); m.castShadow = true; m.userData.noCheck = true; m.userData.noInk = true;
  m.userData.update = (t, amp = 1) => { for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = x / w; p.setXYZ(i, x - 0.04 * u * u * amp, y - 0.05 * u * amp + 0.012 * Math.sin(t * 3 + u * 4), 0.07 * amp * u * Math.sin(t * 3.4 - u * 7.5 + y * 1.2)); } p.needsUpdate = true; geo.computeVertexNormals(); };
  m.userData.update(0); return m; }

// ================================================================ SETS =================================================
// ---- the commentary booth (LOOK 'room') --------------------------------------------------------------------------------
export async function booth(T, A) { const g = new T.Group(); g.name = 'booth88'; const k = makeKit(T, g), WZ = -2.3, BZ = 1.7, W = 6;
  const wall = std(T, '#b8a888'), wallD = std(T, '#8a7c66'), carpet = std(T, '#6a4a5a', { roughness: 0.95 }), desk = std(T, '#8a5a34', { roughness: 0.45 }), deskD = std(T, '#5e3a22', { roughness: 0.5 }), metal = std(T, '#9aa2ac', { roughness: 0.3, metalness: 0.65 }), blk = std(T, '#2a2730', { roughness: 0.5 }), beige = std(T, '#d8ccb0', { roughness: 0.5 }), acou = std(T, '#5a6a7a', { roughness: 0.95 });
  // floor, the window wall (camera side, frame only: the camera looks in through it), the back wall behind the commentator
  k.box(W, 0.1, BZ - WZ + 0.4, carpet, 0.6, -0.05, (BZ + WZ) / 2, { r: 0 });
  const wx0 = -0.9, wx1 = 2.8, wy0 = 0.95, wy1 = 2.55, HH = 3.0;   // the glass opening (wider than the room light's window rect, which sits inside it)
  for (const [w, h, x, y] of [[wx0 - (0.6 - W / 2), HH, (0.6 - W / 2 + wx0) / 2, HH / 2], [0.6 + W / 2 - wx1, HH, (wx1 + 0.6 + W / 2) / 2, HH / 2], [wx1 - wx0, wy0, (wx0 + wx1) / 2, wy0 / 2], [wx1 - wx0, HH - wy1, (wx0 + wx1) / 2, (HH + wy1) / 2]]) k.box(w, h, 0.14, wall, x, y, WZ, { r: 0.01, cast: false });
  for (const x of [wx0, 0.95, wx1]) k.box(0.07, wy1 - wy0, 0.1, blk, x, (wy0 + wy1) / 2, WZ, { r: 0.01, cast: false });
  k.box(wx1 - wx0 + 0.1, 0.07, 0.24, blk, (wx0 + wx1) / 2, wy0, WZ + 0.05, { r: 0.01, cast: false }); k.box(wx1 - wx0 + 0.1, 0.07, 0.1, blk, (wx0 + wx1) / 2, wy1, WZ, { r: 0.01, cast: false });
  k.box(W, HH, 0.12, acou, 0.6, HH / 2, BZ, { r: 0, cast: false }); for (const s of [-1, 1]) k.box(0.12, HH, BZ - WZ, wall, 0.6 + s * W / 2, HH / 2, (BZ + WZ) / 2, { r: 0, cast: false });
  k.box(W, 0.1, BZ - WZ, wallD, 0.6, HH, (BZ + WZ) / 2, { r: 0, cast: false });
  // acoustic panel grid on the back wall, a skirting board
  for (let i = 0; i < 9; i++) k.box(0.03, HH - 0.3, 0.02, wallD, 0.6 - W / 2 + 0.3 + i * 0.68, HH / 2, BZ - 0.07, { r: 0.004, cast: false }); k.box(W, 0.14, 0.04, deskD, 0.6, 0.07, BZ - 0.08, { r: 0.006, cast: false });
  // the long commentary desk just inside the window (top y 0.8), with a front modesty panel (toward the window/camera)
  const DZ = WZ + 0.55; k.box(3.8, 0.06, 0.7, desk, 0.95, 0.8, DZ, { r: 0.012 }); k.box(3.8, 0.74, 0.04, deskD, 0.95, 0.4, DZ - 0.33, { r: 0.008 }); for (const x of [-0.92, 2.82]) k.box(0.05, 0.78, 0.66, deskD, x, 0.39, DZ, { r: 0.006 });
  // the monitor (shows the empty, calm pool), papers, a stopwatch, a start list, a desk fan, a talkback box with buttons
  const calm = canvasTex(T, 512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a8ad0'); gr.addColorStop(1, '#1a5aa8'); x.fillStyle = gr; x.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const y = 40 + i * 48; x.fillStyle = '#f4f0e0'; for (let u = 0; u < w; u += 22) { x.fillStyle = (u / 22) % 2 ? '#e0261e' : '#f4f0e0'; x.fillRect(u, y, 18, 8); } } x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = (i * 37) % h, u = (i * 91) % w; x.beginPath(); x.moveTo(u, y); x.quadraticCurveTo(u + 20, y - 4, u + 40, y); x.stroke(); } });
  calm.wrapS = T.RepeatWrapping; const mon = new T.Group(); g.add(mon); { const mk = makeKit(T, mon); mk.box(0.62, 0.48, 0.46, beige, 0, 0.24, 0, { r: 0.03 }); mk.box(0.5, 0.36, 0.02, blk, 0, 0.26, -0.235, { r: 0.01 }); const sc = mk.mesh(new T.PlaneGeometry(0.46, 0.32), screen(T, calm), 0, 0.26, -0.247, { ink: 'none', cast: false, rot: [0, Math.PI, 0] }); sc.userData.noCheck = true; mon.userData.sc = sc;
    const live = mk.mesh(new T.CircleGeometry(0.018, 14), basic(T, '#ff2a1e'), 0.18, 0.39, -0.249, { ink: 'none', cast: false, rot: [0, Math.PI, 0] }); mon.userData.live = live; }
  mon.position.set(2.1, 0.83, DZ + 0.05); mon.rotation.y = -0.35;
  const paperM = std(T, '#f4efe2', { roughness: 0.9 }); for (let i = 0; i < 5; i++) { const p = k.box(0.21, 0.004, 0.297, paperM, -0.2 + i * 0.12 + (i % 2) * 0.02, 0.832 + i * 0.002, DZ + 0.05 - (i % 3) * 0.04, { r: 0, rot: [0, (i - 2) * 0.22, 0] }); p.castShadow = false; }
  const startT = textTex(T, 256, 360, '#f6f2e4', [['FINAL', 34, 30, '#b8241c'], ['100 M BACK', 70, 22], ...['1  ...........', '2  ...........', '3  ...........', '4  ...........', '5  ...........', '6  ...........', '7  ...........', '8  ...........'].map((s, i) => [s, 120 + i * 28, 20, '#3a3440'])]);
  k.box(0.21, 0.005, 0.297, printed(T, startT, { rough: 0.85 }), 0.55, 0.84, DZ + 0.12, { r: 0, rot: [0, 0.15, 0], cast: false });
  const fan = new T.Group(); g.add(fan); fan.position.set(-0.55, 0.83, DZ + 0.12); { const mk = makeKit(T, fan); mk.cyl(0.08, 0.1, 0.03, metal, 0, 0.015, 0, { seg: 20 }); mk.cyl(0.012, 0.012, 0.22, metal, 0, 0.13, 0, { seg: 8 }); mk.cyl(0.05, 0.05, 0.08, beige, 0, 0.26, 0.02, { rot: [Math.PI / 2, 0, 0], seg: 16 });
    const rot = new T.Group(); rot.position.set(0, 0.26, -0.04); fan.add(rot); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(0.05, 0.13, 0.006).translate(0, 0.075, 0), std(T, '#cfd8e0', { roughness: 0.3 })); b.rotation.z = i * TAU / 3; b.castShadow = true; rot.add(b); }
    const cage = new T.Mesh(new T.TorusGeometry(0.155, 0.006, 6, 36), metal); cage.position.set(0, 0.26, -0.05); fan.add(cage); fan.userData.rot = rot; fan.rotation.y = 0.6; }
  const tb = k.box(0.34, 0.09, 0.22, blk, 1.3, 0.875, DZ + 0.12, { r: 0.015 }); for (let i = 0; i < 4; i++) k.cyl(0.018, 0.018, 0.02, i === 0 ? std(T, '#e0302a', { roughness: 0.4 }) : beige, 1.18 + i * 0.08, 0.925, DZ + 0.1, { seg: 12 }); void tb;
  // the monitor wall behind him: three rows of sets showing the pool feeds (each scrolls on its own)
  const feeds = []; const feedT = (n) => canvasTex(T, 256, 192, (x, w, h) => { const r = K.rng(n * 7 + 3); const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, n % 3 === 0 ? '#3a4a7a' : '#2a8ad0'); gr.addColorStop(1, n % 3 === 0 ? '#202a48' : '#1a5aa8'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    if (n % 3 === 0) { x.fillStyle = '#ffd23a'; x.font = font(26); x.textAlign = 'left'; ['1  ----  --.--', '2  ----  --.--', '3  ----  --.--', '4  ----  --.--'].forEach((s, i) => x.fillText(s, 20, 40 + i * 38)); }
    else { for (let i = 0; i < 4; i++) { const y = 30 + i * 46; for (let u = 0; u < w; u += 16) { x.fillStyle = (u / 16) % 2 ? '#e0261e' : '#f4f0e0'; x.fillRect(u, y, 12, 6); } } for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(r() * w, r() * h, 18, 2); } }
    for (let y = 0; y < h; y += 4) { x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, y, w, 1); } });
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) { const x = -0.6 + i * 0.66 + (row ? 0.33 : 0), y = 1.35 + row * 0.56, z = BZ - 0.36, tex = feedT(row * 4 + i); tex.wrapS = T.RepeatWrapping;
    k.box(0.6, 0.5, 0.48, i % 2 ? beige : std(T, '#3a3640', { roughness: 0.5 }), x, y, z, { r: 0.03, cast: false }); const sc = k.mesh(new T.PlaneGeometry(0.48, 0.36), screen(T, tex), x, y + 0.01, z - 0.245, { ink: 'none', cast: false, rot: [0, Math.PI, 0] }); sc.userData.noCheck = true; feeds.push(sc); }
  k.box(2.9, 0.06, 0.6, deskD, 0.4, 1.07, BZ - 0.36, { r: 0.01 }); k.box(2.9, 1.06, 0.5, wallD, 0.4, 0.53, BZ - 0.36, { r: 0.012 });
  // shelf of tapes, a wall clock, a SEOUL 88 pennant (text only), a ceiling lamp
  for (let i = 0; i < 14; i++) k.box(0.05, 0.19, 0.12, [blk, beige, std(T, '#c8402e', { roughness: 0.5 })][i % 3], 2.55 + i * 0.055, 2.32, BZ - 0.1, { r: 0.004, cast: false }); k.box(0.9, 0.03, 0.18, deskD, 2.9, 2.21, BZ - 0.1, { r: 0.004, cast: false });
  const clk = textTex(T, 256, 256, '#f8f4ea', [['12', 40, 34], ['3', 128, 34, INKC], ['6', 222, 34], ['9', 128, 34]]); k.cyl(0.2, 0.2, 0.04, printed(T, clk), -1.4, 2.35, BZ - 0.08, { rot: [Math.PI / 2, 0, 0], seg: 32, cast: false });
  const hands = new T.Group(); hands.position.set(-1.4, 2.35, BZ - 0.105); g.add(hands); const hm = std(T, '#1a1620', { roughness: 0.5 }); const hh = new T.Mesh(new T.BoxGeometry(0.014, 0.1, 0.006).translate(0, 0.05, 0), hm), mh = new T.Mesh(new T.BoxGeometry(0.01, 0.15, 0.006).translate(0, 0.075, 0), hm); hands.add(hh, mh); hands.rotation.y = Math.PI;
  const pen = textTex(T, 512, 220, '#1f4fb8', [['SEOUL 88', 92, 92, '#ffffff'], ['SWIMMING', 172, 46, '#ffd23a']]); { const sh = new T.Shape(); sh.moveTo(0, 0.24); sh.lineTo(0.9, 0.11); sh.lineTo(0, -0.02); sh.closePath(); const pg = new T.ShapeGeometry(sh); const uv = pg.attributes.uv, p = pg.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.9, (p.getY(i) + 0.02) / 0.26); const pm = k.mesh(pg, new T.MeshStandardMaterial({ map: pen, roughness: 0.8, side: T.DoubleSide }), -0.45, 2.45, BZ - 0.08, { ink: 'none', cast: false, rot: [0, Math.PI, 0] }); pm.userData.noCheck = true; }
  const lamp = k.lathe([[0.03, 0.12], [0.12, 0.1], [0.3, 0], [0.31, -0.05], [0.28, -0.04], [0.03, 0.08]], std(T, '#3a5a6a', { roughness: 0.5 }), 0.9, 2.7, -0.6, { seg: 24 }); lamp.castShadow = false; k.cyl(0.008, 0.008, 0.3, blk, 0.9, 2.86, -0.6, { seg: 6, cast: false });
  const bulb = new T.Mesh(new T.SphereGeometry(0.06, 14, 10), basic(T, '#ffe2a8')); bulb.position.set(0.9, 2.66, -0.6); mark(bulb, { noInk: true, noTone: true, noCheck: true }); g.add(bulb);
  // chair pushed back (he is on his feet), a second empty chair, a coat on a hook
  const chair = A && await A.loadModel('school_chair').catch(() => null); if (chair) { chair.position.set(0.25, 0, DZ + 1.15); chair.rotation.y = Math.PI * 0.85; g.add(chair); }
  const update = (t) => { fan.userData.rot.rotation.z = -t * 11; for (const [i, sc] of feeds.entries()) sc.material.map.offset.x = ((t * (0.03 + 0.01 * i)) % 1); mon.userData.sc.material.map.offset.x = (t * 0.02) % 1; mon.userData.live.visible = Math.floor(t * 2) % 2 === 0;
    const sec = t * 6; mh.rotation.z = -sec * TAU / 60; hh.rotation.z = -(10.2 + sec / 3600) * TAU / 12; };
  const marks = { talker: new T.Vector3(1.3, 0, DZ + 0.58), desk: new T.Vector3(1.0, 0.83, DZ), monitor: mon.position.clone(), win: new T.Vector3(1.3, 1.6, WZ) };
  return done(g, { indoors: true, wind: [], update, marks, classes: { wood: [desk, deskD], wall: [wall, wallD], cloth: [carpet, acou], metal: [metal], paint: [blk, beige], paper: [paperM] }, mirror: [] }); }

// ---- the swim board's office (LOOK 'room') -----------------------------------------------------------------------------
export async function office(T, A) { const g = new T.Group(); g.name = 'office88'; const k = makeKit(T, g), W = 6.4, Z = -2.3, HH = 3.0;
  const plas = std(T, '#d8d0b8'), dado = std(T, '#5a6a5a'), floor = std(T, '#8a5a3a', { roughness: 0.35 }), desk = std(T, '#6a4228', { roughness: 0.4 }), deskT = std(T, '#2f5a3e', { roughness: 0.6 }), metal = std(T, '#8a929a', { roughness: 0.35, metalness: 0.6 }), grey = std(T, '#7a8088', { roughness: 0.5 }), brass = std(T, '#d0a040', { roughness: 0.3, metalness: 0.6 }), blk = std(T, '#2a2730', { roughness: 0.5 }), white = std(T, '#efe9dc', { roughness: 0.5 });
  for (let i = 0; i < 10; i++) k.box(W + 2, 0.1, 0.62, floor, 0, -0.05, Z + 0.31 + i * 0.63, { r: 0.008, cls: 'silhouette' });
  // back wall with the window (the room light's window: centre (1.3, 1.85), 1.5 x 1.2), side walls
  const wx = [0.55, 2.05], wy = [1.25, 2.45];
  for (const [x0, x1, y0, y1] of [[-W / 2, wx[0], 0, HH], [wx[1], W / 2, 0, HH], [wx[0], wx[1], 0, wy[0]], [wx[0], wx[1], wy[1], HH]]) k.box(x1 - x0, y1 - y0, 0.1, plas, (x0 + x1) / 2, (y0 + y1) / 2, Z - 0.05, { r: 0, cast: false });
  for (const s of [-1, 1]) k.box(0.1, HH, 5, plas, s * (W / 2 + 0.05), HH / 2, Z + 2.5, { r: 0, cast: false });
  k.box(W, 0.9, 0.05, dado, 0, 0.45, Z + 0.02, { r: 0.004, cast: false }); k.box(W, 0.05, 0.08, desk, 0, 0.9, Z + 0.04, { r: 0.006, cast: false });
  for (const [w, h, x, y] of [[1.64, 0.1, 0, 0.6], [1.64, 0.1, 0, -0.6], [0.1, 1.3, -0.77, 0], [0.1, 1.3, 0.77, 0], [0.05, 1.2, 0, 0], [1.5, 0.05, 0, 0.12]]) k.box(w, h, 0.1, white, 1.3 + x, 1.85 + y, Z + 0.02, { r: 0.01, cast: false });
  k.box(1.8, 0.06, 0.26, white, 1.3, 1.22, Z + 0.1, { r: 0.01 });
  // view: a 1988 city skyline under a pale sky (brighter than the room)
  const view = canvasTex(T, 512, 420, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fb4e0'); gr.addColorStop(1, '#dfe8f0'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(5); for (let i = 0; i < 18; i++) { const bw = 20 + r() * 40, bh = 80 + r() * 220, bx = i * 30 - 10; x.fillStyle = ['#9aa6b4', '#8a96a6', '#b0b8c4'][i % 3]; x.fillRect(bx, h - bh, bw, bh); x.fillStyle = 'rgba(255,255,255,.35)'; for (let y = h - bh + 10; y < h; y += 16) for (let u = bx + 4; u < bx + bw - 4; u += 9) x.fillRect(u, y, 4, 7); } });
  const vm = new T.Mesh(new T.PlaneGeometry(2.6, 2.0), new T.MeshBasicMaterial({ map: view, toneMapped: false, fog: false })); vm.position.set(1.3, 1.85, Z - 0.6); mark(vm, { noInk: true, noCheck: true, noTone: true }); g.add(vm);
  // the desk (top y 0.78) with a green leather top, a lamp, a phone, in/out trays
  const DX = -0.2, DZ = -0.85; k.box(1.8, 0.05, 0.85, desk, DX, 0.755, DZ, { r: 0.012 }); k.box(1.5, 0.006, 0.6, deskT, DX, 0.783, DZ, { r: 0.002 }); for (const x of [-0.7, 0.7]) k.box(0.4, 0.73, 0.78, desk, DX + x, 0.365, DZ, { r: 0.01 }); k.box(1.0, 0.6, 0.03, desk, DX, 0.42, DZ + 0.4, { r: 0.006 });
  for (const [x, y] of [[-0.7, 0.2], [-0.7, 0.45], [0.7, 0.2], [0.7, 0.45]]) { k.box(0.34, 0.2, 0.02, desk, DX + x, y, DZ + 0.4, { r: 0.006 }); k.box(0.1, 0.02, 0.03, brass, DX + x, y + 0.04, DZ + 0.42, { r: 0.004 }); }
  const lamp = new T.Group(); g.add(lamp); lamp.position.set(DX + 0.68, 0.78, DZ - 0.22); { const mk = makeKit(T, lamp); mk.cyl(0.08, 0.09, 0.03, brass, 0, 0.015, 0, { seg: 18 }); mk.cyl(0.01, 0.01, 0.36, brass, 0, 0.2, 0, { seg: 8 }); mk.cyl(0.04, 0.12, 0.14, std(T, '#2f6a4a', { roughness: 0.4 }), 0.05, 0.38, 0.06, { rot: [0.5, 0, -0.3], seg: 18, open: true }); }
  k.box(0.22, 0.08, 0.18, blk, DX - 0.62, 0.82, DZ - 0.18, { r: 0.02 }); k.box(0.2, 0.04, 0.06, blk, DX - 0.62, 0.885, DZ - 0.2, { r: 0.015 });
  for (let i = 0; i < 2; i++) { k.box(0.3, 0.05, 0.24, metal, DX - 0.6, 0.81 + i * 0.07, DZ + 0.14, { r: 0.005 }); k.box(0.25, 0.02, 0.2, white, DX - 0.6, 0.82 + i * 0.07, DZ + 0.14, { r: 0.002 }); }
  // filing cabinets, a trophy shelf (simple cups), a framed poster of a backstroker, a wall clock
  for (const x of [-2.6, -2.05]) { k.box(0.5, 1.3, 0.6, grey, x, 0.65, Z + 0.35, { r: 0.012 }); for (let i = 0; i < 4; i++) { k.box(0.44, 0.28, 0.02, grey, x, 0.2 + i * 0.31, Z + 0.66, { r: 0.006 }); k.box(0.12, 0.025, 0.03, metal, x, 0.27 + i * 0.31, Z + 0.68, { r: 0.004 }); } }
  k.box(1.4, 0.04, 0.3, desk, -1.6, 2.0, Z + 0.15, { r: 0.006 }); for (let i = 0; i < 4; i++) { const x = -2.1 + i * 0.33, h = 0.18 + (i % 2) * 0.08; k.lathe([[0, 0], [0.06, 0], [0.05, 0.03], [0.02, 0.05], [0.02, h * 0.55], [0.07, h * 0.75], [0.08, h], [0, h]], brass, x, 2.02, Z + 0.15, { seg: 20 }); }
  const post = canvasTex(T, 384, 512, (x, w, h) => { x.fillStyle = '#1d3f7a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a9ad8'; x.fillRect(20, 190, w - 40, 200); x.strokeStyle = '#ffffff'; x.lineWidth = 6; for (let i = 0; i < 4; i++) { x.beginPath(); for (let u = 20; u < w - 20; u += 8) x.lineTo(u, 230 + i * 44 + 6 * Math.sin(u / 14 + i)); x.stroke(); }
    x.fillStyle = '#f2d6bc'; x.beginPath(); x.ellipse(w / 2, 300, 120, 26, 0, 0, TAU); x.fill(); x.fillStyle = '#c8202c'; x.beginPath(); x.arc(w / 2 + 130, 296, 26, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.font = font(48); x.textAlign = 'center'; x.fillText('SWIM', w / 2, 90); x.font = font(30); x.fillText('INTERNATIONAL SWIM BOARD', w / 2, 460); x.fillText('', w / 2, 140); });
  k.box(0.86, 1.12, 0.04, brass, -0.9, 1.95, Z + 0.03, { r: 0.01, cast: false }); k.mesh(new T.PlaneGeometry(0.78, 1.04), printed(T, post), -0.9, 1.95, Z + 0.06, { ink: 'none', cast: false });
  const clk = textTex(T, 256, 256, '#f8f4ea', [['12', 40, 34], ['3', 128, 34], ['6', 222, 34], ['9', 128, 34]]); k.cyl(0.18, 0.18, 0.04, printed(T, clk), 2.6, 2.3, Z + 0.04, { rot: [Math.PI / 2, 0, 0], seg: 32, cast: false });
  const hands = new T.Group(); hands.position.set(2.6, 2.3, Z + 0.065); g.add(hands); const hm = std(T, '#1a1620'); const hh = new T.Mesh(new T.BoxGeometry(0.014, 0.09, 0.006).translate(0, 0.045, 0), hm), mh = new T.Mesh(new T.BoxGeometry(0.01, 0.14, 0.006).translate(0, 0.07, 0), hm); hands.add(hh, mh);
  // a federation pennant flag on a stand, a coat stand, a pot plant (model if there)
  const fl = new T.Group(); g.add(fl); fl.position.set(2.5, 0, Z + 0.5); { const mk = makeKit(T, fl); mk.cyl(0.02, 0.02, 2.2, brass, 0, 1.1, 0, { seg: 10 }); mk.cyl(0.2, 0.24, 0.05, blk, 0, 0.025, 0, { seg: 18 }); mk.sph(0.045, brass, 0, 2.23, 0); }
  const flagT = canvasTex(T, 384, 256, (x, w, h) => { x.fillStyle = '#1d3f7a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 10; for (let i = 0; i < 3; i++) { x.beginPath(); for (let u = 30; u < w - 30; u += 8) x.lineTo(u, 110 + i * 34 + 10 * Math.sin(u / 20)); x.stroke(); } x.fillStyle = '#ffd23a'; x.font = font(44); x.textAlign = 'center'; x.fillText('I S B', w / 2, 70); });
  const fgeo = new T.PlaneGeometry(0.75, 0.5, 14, 4).translate(0.375, -0.25, 0), fpos = fgeo.attributes.position, fb = Float32Array.from(fpos.array); const fm = new T.Mesh(fgeo, new T.MeshStandardMaterial({ map: flagT, roughness: 0.85, side: T.DoubleSide })); fm.position.set(0.02, 2.15, 0); fm.rotation.y = -0.4; fm.castShadow = true; fm.userData.noCheck = fm.userData.noInk = true; fl.add(fm);
  const plant = A && await A.loadModel('potted_plant').catch(() => null); if (plant) { plant.position.set(-2.6, 0, Z + 1.3); g.add(plant); }
  const update = (t) => { const sec = t * 6; mh.rotation.z = -sec * TAU / 60; hh.rotation.z = -(3.3 + sec / 3600) * TAU / 12;
    for (let i = 0; i < fpos.count; i++) { const x = fb[i * 3], y = fb[i * 3 + 1], u = x / 0.75; fpos.setXYZ(i, x, y - 0.06 * u, 0.035 * u * Math.sin(t * 2.2 - u * 6)); } fpos.needsUpdate = true; fgeo.computeVertexNormals(); };
  const marks = { official: new T.Vector3(DX - 0.05, 0, DZ - 0.62), book: new T.Vector3(DX - 0.05, 0.786, DZ + 0.08), desk: new T.Vector3(DX, 0.78, DZ) };
  return done(g, { indoors: true, view: vm, wind: [], update, marks, classes: { wood: [floor, desk], wall: [plas], cloth: [deskT], metal: [metal, grey, brass], paint: [dado, blk, white] }, mirror: [floor] }); }

// ---- the race-walking track (LOOK 'day', outdoors) ---------------------------------------------------------------------
export async function track(T, A) { const g = new T.Group(); g.name = 'track'; const k = makeKit(T, g);
  const tartan = std(T, '#c4523a', { roughness: 0.85 }), line = std(T, '#f6f2ea', { roughness: 0.7 }), grass = std(T, '#5a9a3e', { roughness: 0.95 }), conc = std(T, '#b8b2a6', { roughness: 0.9 }), seat = std(T, '#2a6ad0', { roughness: 0.5 }), seatR = std(T, '#e0402a', { roughness: 0.5 }), steel = std(T, '#c8ced6', { roughness: 0.3, metalness: 0.7 }), tent = std(T, '#f4f0e6', { roughness: 0.8 }), cone = std(T, '#ff7a1e', { roughness: 0.5 });
  // lanes run along x; the walkers' lane centre z = 0; lanes 1.22 m wide from z = -3 to +4
  k.box(140, 0.06, 8.5, tartan, 0, -0.03, 0.6,   // top flush with y 0, where everyone stands
   { r: 0, cls: 'silhouette' });
  for (let i = 0; i <= 7; i++) k.box(140, 0.004, 0.05, line, 0, 0.002, -3.06 + i * 1.22, { r: 0, cast: false });
  k.box(140, 0.05, 30, grass, 0, -0.035, -19, { r: 0 }); k.box(140, 0.05, 14, conc, 0, -0.035, 12, { r: 0 });
  k.box(140, 0.12, 0.12, line, 0, 0.03, -3.2, { r: 0.02 });   // the kerb
  // lane numbers painted near x = 4, a finish gantry over the track at x = 9, cones along the kerb
  for (let i = 0; i < 6; i++) { const tx = textTex(T, 128, 128, '#c4523a', [[String(i + 1), 64, 92, '#f6f2ea']]); k.mesh(new T.PlaneGeometry(0.6, 0.6).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tx, roughness: 0.85 }), 6, 0.004, -2.45 + i * 1.22, { ink: 'none', cast: false, rot: [0, Math.PI / 2, 0] }); }
  for (const z of [-3.6, 4.6]) k.box(0.18, 3.6, 0.18, steel, 9, 1.8, z, { r: 0.02 }); const fin = textTex(T, 1024, 128, '#1d3f7a', [['FINISH', 66, 96, '#ffffff']]); k.box(0.12, 0.7, 8.4, printed(T, fin, { rough: 0.5 }), 9, 3.4, 0.5, { r: 0.01 });
  { const b = g.children.at(-1); const uv = b.geometry.attributes.uv; void uv; }
  for (let i = 0; i < 18; i++) k.lathe([[0.0, 0.38], [0.04, 0.38], [0.12, 0.03], [0.17, 0.03], [0.17, 0], [0, 0]], cone, -30 + i * 4, 0.0, -3.45, { seg: 14 });
  // a small grandstand across the track (behind the walkers from the camera side z > 5): rows of blue/red seats rising away
  for (let r = 0; r < 7; r++) { const z = 7 + r * 0.8, y = 0.4 + r * 0.45; k.box(46, 0.45 + r * 0.45, 0.8, conc, 0, (0.45 + r * 0.45) / 2, z, { r: 0.01, cast: r === 0 }); for (let i = 0; i < 44; i++) { const x = -21.5 + i * 1.0; k.box(0.44, 0.3, 0.36, (i + r) % 7 === 0 ? seatR : seat, x, y + 0.15, z - 0.12, { r: 0.04, cast: false }); } }
  // the infield beyond (camera looks -z at the walkers): an officials' tent, a rope barrier on posts, far trees as blobs
  const tg = new T.Group(); g.add(tg); tg.position.set(-2.5, 0, -6.5); { const mk = makeKit(T, tg); for (const [x, z] of [[-1.4, -1], [1.4, -1], [-1.4, 1], [1.4, 1]]) mk.cyl(0.03, 0.03, 2.2, steel, x, 1.1, z, { seg: 8 }); mk.mesh(new T.ConeGeometry(2.1, 0.9, 4, 1).rotateY(Math.PI / 4), tent, 0, 2.6, 0, { s: [1.0, 1, 0.75] }); mk.box(2.4, 0.06, 0.7, std(T, '#e8e2d2'), 0, 0.75, 0.4, { r: 0.01 }); for (const x of [-1, 1]) mk.box(0.05, 0.72, 0.05, steel, x, 0.37, 0.4, { r: 0.01 }); }
  for (let i = 0; i < 16; i++) { k.cyl(0.03, 0.03, 0.9, steel, -16 + i * 2.2, 0.45, -3.9, { seg: 8 }); k.box(2.2, 0.03, 0.03, std(T, '#e0402a'), -16 + i * 2.2 + 1.1, 0.85, -3.9, { r: 0.01, cast: false }); }
  const r = K.rng(31); for (let i = 0; i < 26; i++) { const x = -40 + i * 3.3 + r() * 2, z = -26 - r() * 6, s = 2.2 + r() * 1.6; k.sph(s, std(T, ['#3f7a3a', '#4a8a42', '#356a32'][i % 3], { roughness: 0.95 }), x, s * 0.9, z, { seg: 12, seg2: 9 }); k.cyl(0.25, 0.3, 1.4, std(T, '#5a4030'), x, 0.7, z, { seg: 8 }); }
  return done(g, { indoors: false, wind: [], marks: { lane: 0, judge: new T.Vector3(2.0, 0, -3.6) }, classes: { soil: [grass], grit: [tartan], stone: [conc], metal: [steel], cloth: [tent], paint: [line, seat, seatR, cone] }, mirror: [] }); }

// ---- the Tokyo press room (LOOK 'gallery', skylight centre (0, 3.9, 0.9), 2.6 x 2.0) -----------------------------------
export async function press(T, A) { const g = new T.Group(); g.name = 'press'; const k = makeKit(T, g), BZ = -1.6, W = 9, HH = 3.9;
  const carpet = std(T, '#3a3f6a', { roughness: 0.95 }), wall = std(T, '#d8d2c4'), wood = std(T, '#8a5a34', { roughness: 0.4 }), woodD = std(T, '#5e3a22', { roughness: 0.45 }), blk = std(T, '#24202a', { roughness: 0.55 }), chrome = std(T, '#d8dde4', { roughness: 0.2, metalness: 0.85 }), chairM = std(T, '#5a2a3a', { roughness: 0.8 }), ceil = std(T, '#ece8de', { roughness: 0.9 });
  k.box(W * 2, 0.1, 12, carpet, 0, -0.05, 2.5, { r: 0, cls: 'silhouette' });
  // the backdrop: invented emblem (a rising sun over waves) repeated, cream panel; side walls; a ceiling with the skylight opening
  const bd = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#f4efe4'; x.fillRect(0, 0, w, h); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const cx = 128 + i * 256 + (j % 2) * 128 - 64, cy = 128 + j * 256; x.fillStyle = '#c8102e'; x.beginPath(); x.arc(cx, cy - 10, 42, Math.PI, 0); x.fill(); x.strokeStyle = '#1d3f7a'; x.lineWidth = 9; for (let q = 0; q < 2; q++) { x.beginPath(); for (let u = -60; u <= 60; u += 6) x.lineTo(cx + u, cy + 10 + q * 18 + 6 * Math.sin(u / 10)); x.stroke(); } x.fillStyle = '#1d3f7a'; x.font = font(26); x.textAlign = 'center'; x.fillText('SPORT JAPAN', cx, cy + 78); } });
  bd.wrapS = T.RepeatWrapping; bd.repeat.set(2, 1);
  k.box(W, HH, 0.12, new T.MeshStandardMaterial({ map: bd, roughness: 0.75 }), 0, HH / 2, BZ, { r: 0, cast: false });
  for (const s of [-1, 1]) k.box(0.12, HH, 8, wall, s * W / 2, HH / 2, BZ + 4, { r: 0, cast: false });
  const sx = [-1.3, 1.3], sz = [-0.1, 1.9]; for (const [x0, x1, z0, z1] of [[-W / 2, sx[0], BZ, 6], [sx[1], W / 2, BZ, 6], [sx[0], sx[1], BZ, sz[0]], [sx[0], sx[1], sz[1], 6]]) k.box(x1 - x0, 0.1, z1 - z0, ceil, (x0 + x1) / 2, HH + 0.05, (z0 + z1) / 2, { r: 0, cast: false });
  // a low stage, the podium (top y 1.12) with a nameplate, the microphones bouquet, a water glass
  k.box(4.2, 0.12, 2.2, woodD, 0, 0.06, -0.55, { r: 0.02 });
  const PH = 1.12, PZ = 0.15; k.box(1.0, PH, 0.6, wood, 0, PH / 2 + 0.12, PZ, { r: 0.03 }); k.box(1.14, 0.06, 0.72, woodD, 0, PH + 0.15, PZ - 0.02, { r: 0.02 });
  const plate = textTex(T, 768, 256, '#1d3f7a', [['HEAD OF', 80, 70, '#ffd23a'], ['SPORT', 180, 110, '#ffffff']], { border: '#d8b24a', bw: 16 }); k.box(0.74, 0.25, 0.02, printed(T, plate, { rough: 0.5 }), 0, PH * 0.62 + 0.12, PZ + 0.31, { r: 0.006 });
  const MH = new T.Vector3(0, PH + 0.38, PZ + 0.2), mics = new T.Group(); g.add(mics); { const mk = makeKit(T, mics), cols = ['#e0302a', '#ffd23a', '#2a6ad8', '#2ac06a', '#ff8a2a', '#7a5aff'];
    cols.forEach((c, i) => { const a = (i - 2.5) * 0.24, tip = new T.Vector3(Math.sin(a) * 0.16, (i % 2) * 0.05, 0.02 + (i % 3) * 0.025), base = new T.Vector3(Math.sin(a) * 0.05, -0.2, -0.05);
      mk.tube([[base.x, base.y, base.z], [base.x * 1.6, -0.1, base.z + 0.03], [tip.x, tip.y - 0.07, tip.z]], 0.007, blk, { cast: false }); mk.box(0.06, 0.06, 0.06, std(T, c, { roughness: 0.5 }), tip.x, tip.y - 0.05, tip.z, { r: 0.008, rot: [0, a * 0.6, 0], cast: false }); mk.sph(0.028, std(T, '#2e2a34', { roughness: 0.95 }), tip.x, tip.y + 0.01, tip.z, { cast: false, ink: 'box' }); }); }
  mics.position.copy(MH);
  k.cyl(0.03, 0.026, 0.1, std(T, '#cfe8f0', { roughness: 0.1 }), 0.4, PH + 0.23, PZ, { seg: 14 });
  // the flag of Japan on a pole (left of the podium) and a second invented sports flag
  const pole = new T.Group(); g.add(pole); pole.position.set(-1.35, 0.12, -1.1); { const mk = makeKit(T, pole); mk.cyl(0.022, 0.022, 2.7, chrome, 0, 1.35, 0, { seg: 10 }); mk.sph(0.05, std(T, '#d8b24a', { metalness: 0.6, roughness: 0.3 }), 0, 2.73, 0); mk.cyl(0.22, 0.26, 0.06, blk, 0, 0.03, 0, { seg: 18 }); }
  const flag = japanFlag(T, 1.05, 0.7); flag.position.set(0.02, 2.62, 0); flag.rotation.y = 0.3; pole.add(flag);
  // press: rows of chairs (front), tripods with TV cameras at the sides, flash units on stands (their flash heads light up)
  for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 6; i++) { const x = -2.5 + i * 1.0, z = 2.6 + r2 * 1.0; k.box(0.46, 0.06, 0.44, chairM, x, 0.46, z, { r: 0.02 }); k.box(0.46, 0.46, 0.06, chairM, x, 0.72, z + 0.22, { r: 0.02 }); for (const [dx, dz] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.2], [0.2, 0.2]]) k.cyl(0.012, 0.012, 0.45, chrome, x + dx, 0.225, z + dz, { seg: 6 }); }
  const flashes = [];
  for (const [x, z, ry] of [[-2.4, 1.5, 0.5], [2.4, 1.4, -0.5], [-3.2, 2.4, 0.6], [3.1, 2.3, -0.6]]) { const st = new T.Group(); g.add(st); st.position.set(x, 0, z); st.rotation.y = Math.PI + ry; const mk = makeKit(T, st);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3; mk.tube([[0, 1.3, 0], [Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35]], 0.012, blk, { cast: false }); } mk.cyl(0.02, 0.02, 0.4, blk, 0, 1.45, 0, { seg: 8 });
    mk.box(0.22, 0.2, 0.36, blk, 0, 1.72, 0, { r: 0.02 }); mk.cyl(0.07, 0.08, 0.16, blk, 0, 1.72, 0.24, { rot: [Math.PI / 2, 0, 0], seg: 18 });
    const head = mk.box(0.16, 0.1, 0.06, std(T, '#e8e8ec', { roughness: 0.4 }), 0, 1.9, 0.12, { r: 0.01 }); const fl2 = new T.Mesh(new T.PlaneGeometry(0.13, 0.07), basic(T, '#ffffff')); fl2.position.set(0, 1.9, 0.152); mark(fl2, { noInk: true, noCheck: true, noTone: true }); st.add(fl2); flashes.push(fl2); void head; }
  const flashAt = []; let flashK = 0;
  const update = (t) => { flag.userData.update(t, 0.8); flashK = 0; flashes.forEach((f, i) => { let a = 0; for (const T0 of flashAt) { const u = t - T0 - i * 0.07; if (u >= 0 && u < 0.16) a = Math.max(a, 1 - u / 0.16); } f.material.color.setScalar(0.55 + 2.4 * a); flashK = Math.max(flashK, a); }); g.userData.flashK = flashK; };
  return done(g, { indoors: true, wind: [], update, flashAt, marks: { speaker: new T.Vector3(0, 0.12, PZ - 0.55), mics: MH.clone(), flag: pole.position.clone() }, classes: { wood: [wood, woodD], wall: [wall], cloth: [carpet, chairM], metal: [chrome], paint: [blk, ceil] }, mirror: [] }); }
