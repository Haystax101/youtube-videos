// Modern courtrooms for the Ricks look (Sluth woh_ricks arm and any World of How Short): a 2010s top appeal court in
// London and a 2016 US federal courtroom in New Jersey. Same conventions as interiors.js courtroom(): painted canvas
// textures (kit.js paint), chunky bevelled shapes with baked ink normals (interiors.makeKit), MeshStandard materials that
// tone.js wraps, static parts merged per material. 1 unit = 1 metre, floor at y = 0, origin at the centre of the floor;
// the camera side (+z) has no wall, so wides can pull back. No real emblems, seals or readable official text.
//
//   import * as CRT from '../../prototypes/ricks-look/courts.js';
//   const R = CRT.ukSupremeCourt(THREE, {});  or  CRT.usFederalCourt(THREE, {});   scene.add(R);  (drop-in for INT.courtroom)
//   R.userData.light       tone.js preset (CRT.LIGHT.uk / .us): TN.set(R.userData.light) as indoorEnv() in 023 does
//   R.userData.sunDir      unit vector TOWARD the sun (from the rooflight / windows): aim the DirectionalLight along it,
//                          shadow half size >= 9 m round (0, 2, 0). Ceilings and walls do not cast, so the sun cheats in
//                          from the front-above like daylight and only furniture throws shadows.
//   R.userData.lamps       PointLights: intensity = light.env.lamps * l.userData.k
//   R.userData.glowMats    emissive light-panel / downlight materials: emissiveIntensity = 2.5 * lamps (indoorEnv does it)
//   R.userData.glows       glow meshes (none flicker here); R.userData.shafts additive light shafts (.visible = false to drop)
//   R.userData.skipTone    objects to pass in TN.wrapScene({ skip }) (sky glass, screens, shafts)
//   R.userData.update(t)   flags wave (us) / no-op (uk); call every frame
//   R.userData.marks       all Vector3 in local coordinates, y = the floor the character stands on (dais / riser top):
//      judges [..]  seat spots (uk 5 justices on the curved bench, us [judge]); seatY = seat height ABOVE that floor
//                   (pass { seat: marks.seatY } to place(..., 'sit'));  judge = the presiding seat
//      counselA / counselB  standing spots behind the counsel desks / tables, facing the bench (ry = PI)
//      lectern      standing spot at the lectern (ry = PI); gallery [..] public seats (ry = PI, seated, seatY)
//      witness      us: witness-box seat (seated, ry = facing.witness); uk: the usher's standing spot by the bench
//      us also: jury [12] (seated, ry = PI/2, front row then back row), clerk (seated), gavel (desk gavel position)
//   R.userData.facing      ry for each mark group (sticky ry: 0 faces +z): { judges: [..], counsel, lectern, gallery, witness, jury }
//   R.userData.seats       [{ name, p, seatY, ry, mesh }]: every seat mark with the chair Group to register as the actor's
//                          `seat` in window.QA for tools/check_overlap.cjs (seat groups are merged on their own, never into
//                          the room). Furniture near the actors (desks, bench segments, boxes, rows) is merged per piece in
//                          its own rotated frame, so the overlap check tests a tight box, not a room-sized merged mesh.
//   R.userData.cams        { wide, bench, counsel, gavel, gallery (+ us: jury, witness) } as { p, l } (portrait 1080x1920, fov 38-40)
//   R.userData.props       uk { bench, crest, rooflight }; us { bench, gavel, flags: [us, state], lectern, witnessBox, juryBox, bar, seal }
//
// gavel(THREE) / holdInHand(G, c, pitch) / deskGavel(THREE) are exported (see the gavel section); the bench's own desk
// gavel is props.gavel (hide it while the judge holds one).
// Options (both): { sunDir, ceiling: true, shafts: true, merge: true }

import * as K from './kit.js';
import { makeKit, mergeStatic, plasterTex } from './interiors.js';
import * as PR from './props.js';
import { makeFlag } from './flags.js';

const TAU = Math.PI * 2;
let THREE = null; let C = null;
function init(T3) { if (THREE !== T3 || !C) { THREE = T3; C = { tex: {}, mat: {} }; } PR.setInk(true); }
const cache = (k, f) => (C.tex[k] ??= f());
const sh = K.shade;
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- lighting presets ---------------------------------
// tone.js format. Bright, calm daylight rooms (Sluth staging: no dim rooms): shade lifted to ~.6 so walls out of the sun
// stay readable, lit plateau ~2.4:1 over it.
export const LIGHT = {
  uk: { tone: { lit: [1.5, 1.48, 1.42], shade: [0.6, 0.61, 0.74], lift: [0.01, 0.014, 0.03], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.3 },
    head: [1, 0.98, 0.95], env: { hemi: ['#e8f0ff', '#8a7a6a', 1.0], sun: ['#fff6e8', 2.2], fill: 0.3, lamps: 0.8, envI: 0.22, fog: ['#e2e8f2', 30, 220] } },
  us: { tone: { lit: [1.56, 1.46, 1.32], shade: [0.58, 0.54, 0.68], lift: [0.014, 0.01, 0.024], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.3 },
    head: [1, 0.96, 0.9], env: { hemi: ['#ffeed8', '#6a4a3a', 0.95], sun: ['#fff0d8', 2.3], fill: 0.3, lamps: 0.9, envI: 0.22, fog: ['#e0d2c2', 30, 220] } },
};

// ---------------------------------------------------------------- textures -----------------------------------------
// wood veneer panelling, 512 px = 1 m: vertical boards with wavy grain, v-grooves every 1/slats m (height map dark)
function panelTex(base, seed = 1, { slats = 4, grain = 70, groove = 0.5 } = {}) { return cache('panel' + base + seed + slats, () => K.paint(THREE, 512, 512, (x, hx, w, h) => {
  const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); const bw = w / slats;
  for (let i = 0; i < slats; i++) { x.fillStyle = K.jitter(base, 0.93 + r() * 0.12, (r() - 0.5) * 5); x.fillRect(i * bw, 0, bw, h); }
  K.blotch(x, w, h, r, 30, [sh(base, 0.88), sh(base, 1.1)], 0.05, 0.1, 20, 80);
  for (let i = 0; i < grain; i++) { const u = r() * w; x.strokeStyle = rgba(r() < 0.6 ? sh(base, 0.82) : sh(base, 1.12), 0.18 + r() * 0.2); x.lineWidth = 1 + r() * 2.2; x.beginPath(); x.moveTo(u, 0);
    for (let v = 0; v <= h; v += 32) x.lineTo(u + Math.sin(v * 0.02 + i) * (3 + r() * 5), v); x.stroke(); }
  for (let i = 0; i <= slats; i++) { x.fillStyle = sh(base, groove); x.fillRect(i * bw - 3, 0, 6, h); x.fillStyle = rgba(sh(base, 1.25), 0.5); x.fillRect(i * bw + 3, 0, 3, h); hx.fillStyle = '#303030'; hx.fillRect(i * bw - 4, 0, 8, h); } }, { strength: 1.6 })); }
// raised-panel wainscot (us walnut): 512 px = 1 m wide x 1 m high; one framed panel per tile
function raisedPanelTex(base, seed = 2) { return cache('rpanel' + base, () => K.paint(THREE, 512, 512, (x, hx, w, h) => {
  const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 30, [sh(base, 0.86), sh(base, 1.12)], 0.05, 0.1, 20, 80);
  for (let i = 0; i < 60; i++) { const u = r() * w; x.strokeStyle = rgba(r() < 0.6 ? sh(base, 0.8) : sh(base, 1.15), 0.15 + r() * 0.18); x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(u, 0); for (let v = 0; v <= h; v += 32) x.lineTo(u + Math.sin(v * 0.03 + i) * 4, v); x.stroke(); }
  const m = 46; x.fillStyle = rgba(sh(base, 1.22), 0.8); x.fillRect(m, m, w - 2 * m, 8); x.fillRect(m, m, 8, h - 2 * m); x.fillStyle = rgba(sh(base, 0.6), 0.85); x.fillRect(m, h - m - 8, w - 2 * m, 8); x.fillRect(w - m - 8, m, 8, h - 2 * m);
  hx.fillStyle = '#b0b0b0'; hx.fillRect(m + 14, m + 14, w - 2 * m - 28, h - 2 * m - 28); hx.fillStyle = '#404040'; hx.lineWidth = 0; hx.fillRect(m, m, w - 2 * m, 10); hx.fillRect(m, h - m - 10, w - 2 * m, 10); hx.fillRect(m, m, 10, h - 2 * m); hx.fillRect(w - m - 10, m, 10, h - 2 * m); }, { strength: 1.8 })); }
// patterned carpet, 512 px = 1 m: field, lattice, motifs, pile
function carpetTex(kind) { return cache('carpet' + kind, () => K.paint(THREE, 512, 512, (x, hx, w, h) => {
  const r = K.rng(kind === 'uk' ? 7 : 8), U = kind === 'uk';
  const field = U ? '#1c3c92' : '#8e2434', mot = U ? '#3f6fd0' : '#c0444c', gold = U ? '#e0b24a' : '#e2ae46', dk = U ? '#14306e' : '#6a1826';
  x.fillStyle = field; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 50, [sh(field, 0.88), sh(field, 1.12)], 0.05, 0.1, 10, 50);
  x.strokeStyle = dk; x.lineWidth = 6; for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * w / 2, 0); x.lineTo(i * w / 2, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 2); x.lineTo(w, i * h / 2); x.stroke(); }
  const rose = (cx, cy, s) => { x.fillStyle = mot; for (let k = 0; k < 4; k++) { const a = k * TAU / 4; x.beginPath(); x.ellipse(cx + Math.cos(a) * 26 * s, cy + Math.sin(a) * 26 * s, 24 * s, 12 * s, a, 0, TAU); x.fill(); }
    x.fillStyle = gold; x.beginPath(); x.arc(cx, cy, 11 * s, 0, TAU); x.fill(); x.fillStyle = dk; x.beginPath(); x.arc(cx, cy, 4 * s, 0, TAU); x.fill(); };
  const diamond = (cx, cy, s) => { x.fillStyle = gold; x.beginPath(); x.moveTo(cx, cy - 30 * s); x.lineTo(cx + 30 * s, cy); x.lineTo(cx, cy + 30 * s); x.lineTo(cx - 30 * s, cy); x.fill(); x.fillStyle = mot; x.beginPath(); x.moveTo(cx, cy - 16 * s); x.lineTo(cx + 16 * s, cy); x.lineTo(cx, cy + 16 * s); x.lineTo(cx - 16 * s, cy); x.fill(); };
  for (const [cx, cy] of [[w / 4, h / 4], [w * 0.75, h * 0.75], [w * 0.75, h / 4], [w / 4, h * 0.75]]) (U ? rose : diamond)(cx, cy, 1.1);
  x.fillStyle = gold; for (const [cx, cy] of [[0, 0], [w / 2, 0], [0, h / 2], [w / 2, h / 2], [w, 0], [0, h], [w, h], [w / 2, h], [w, h / 2]]) { x.beginPath(); x.arc(cx, cy, 7, 0, TAU); x.fill(); }
  for (let i = 0; i < 5000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? 150 : 100},0,0,.4)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.0 })); }
// limestone ashlar: 512 px = 1 m wide x 1 m high, two courses of offset blocks with soft joints
function ashlarTex(base = '#e6d6b8', seed = 9) { return cache('ashlar' + base, () => K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = K.rng(seed);
  for (let j = 0; j < 2; j++) for (let i = -1; i < 2; i++) { const x0 = i * w / 2 + (j % 2) * w / 4, y0 = j * h / 2; x.fillStyle = K.jitter(base, 0.94 + r() * 0.1, (r() - 0.5) * 6); x.fillRect(x0, y0, w / 2, h / 2); }
  K.blotch(x, w, h, r, 50, [sh(base, 0.9), sh(base, 1.08)], 0.05, 0.12, 10, 60); for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? rgba(sh(base, 0.8), 0.3) : rgba(sh(base, 1.15), 0.3); x.fillRect(r() * w, r() * h, 2, 2); }
  x.fillStyle = sh(base, 0.72); hx.fillStyle = '#383838'; for (let j = 0; j < 2; j++) { x.fillRect(0, j * h / 2 - 3, w, 6); hx.fillRect(0, j * h / 2 - 4, w, 8); for (let i = 0; i < 3; i++) { const xx = i * w / 2 + (j % 2) * w / 4; x.fillRect(xx - 3, j * h / 2, 6, h / 2); hx.fillRect(xx - 4, j * h / 2, 8, h / 2); } }
  x.fillStyle = rgba(sh(base, 1.2), 0.6); for (let j = 0; j < 2; j++) x.fillRect(0, j * h / 2 + 4, w, 3); }, { strength: 1.6 })); }
// marble slab backdrop (us bench): veined, 512 px = 1 m, book-matched panels with joints
function marbleTex(base = '#cfdccb', vein = '#6a8070', seed = 15) { return cache('marbleC' + base, () => K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = K.rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.9), sh(base, 1.06)], 0.08, 0.16, 20, 90);
  for (let v = 0; v < 9; v++) { x.strokeStyle = rgba(sh(vein, 0.9 + r() * 0.3), 0.2 + r() * 0.35); x.lineWidth = 1 + r() * 3; x.beginPath(); let px = r() * w, py = 0; x.moveTo(px, py); for (let k2 = 0; k2 < 10; k2++) { px += (r() - 0.45) * 90; py += h / 10; x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = sh(base, 0.7); hx.fillStyle = '#404040'; x.fillRect(0, 0, w, 4); x.fillRect(0, 0, 4, h); hx.fillRect(0, 0, w, 5); hx.fillRect(0, 0, 5, h); }, { strength: 1.2 })); }
// acoustic ceiling tiles (us): 600 mm grid, 512 px = 1.2 m
function tileTex() { return cache('tiles', () => K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#f3efe6'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(200,190,175,.4)' : 'rgba(255,255,255,.5)'; x.fillRect(r() * w, r() * h, 2, 2); }
  x.fillStyle = '#d8d0c2'; for (const v of [0, w / 2]) { x.fillRect(v - 4, 0, 8, h); x.fillRect(0, v - 4, w, 8); } hx.fillStyle = '#404040'; for (const v of [0, w / 2]) { hx.fillRect(v - 5, 0, 10, h); hx.fillRect(0, v - 5, w, 10); } }, { strength: 1.2 })); }
// books on a shelf (spines with bands), 512 x 256 = one 1 m shelf row
function booksTex(kind) { return cache('books' + kind, () => K.paint(THREE, 512, 256, (x, hx, w, h) => { const r = K.rng(kind === 'law' ? 52 : 53);
  const cols = kind === 'law' ? ['#8a2a2a', '#1f3f7a', '#2f6a3a', '#b8402a', '#6a2a4a', '#d8b878', '#24427e'] : ['#7a1e26', '#1f3a6a', '#2a5a3a', '#a8742a', '#5a2f5a', '#c8a060'];
  x.fillStyle = '#3a2618'; x.fillRect(0, 0, w, h); let u = 0; while (u < w) { const bw = 16 + r() * 22, bh = h * (0.74 + r() * 0.24), c = cols[Math.floor(r() * cols.length)]; x.fillStyle = c; x.fillRect(u, h - bh, bw - 2, bh);
    x.fillStyle = kind === 'law' ? '#f0d890' : '#e8b44c'; for (const y of [h - bh + 14, h - bh + 26, h - 28]) x.fillRect(u + 2, y, bw - 6, 3); x.fillStyle = '#1a1414'; x.fillRect(u + 3, h - bh + 40, bw - 8, 12);
    x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(u + 3, h - bh, 3, bh); hx.fillStyle = '#a0a0a0'; hx.fillRect(u, h - bh, bw - 2, bh); u += bw; } }, { strength: 2 })); }
// laptop / monitor screen: a generic document app (bars, no text)
function screenTex(seed = 1) { return cache('screen' + seed, () => { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'), r = K.rng(seed);
  x.fillStyle = '#eef4fb'; x.fillRect(0, 0, 256, 160); x.fillStyle = ['#2f6ad0', '#2a9a6a', '#c8502a'][seed % 3]; x.fillRect(0, 0, 256, 18); x.fillStyle = '#d6e2f0'; x.fillRect(0, 18, 54, 142);
  for (let i = 0; i < 7; i++) { x.fillStyle = '#9ab0cc'; x.fillRect(8, 28 + i * 17, 36, 7); }
  for (let i = 0; i < 9; i++) { x.fillStyle = i % 4 === 0 ? '#3a4a66' : '#9aa6b8'; x.fillRect(66, 30 + i * 13, 120 + r() * 60, i % 4 === 0 ? 7 : 5); }
  x.fillStyle = '#ffd25a'; x.fillRect(66, 136, 60, 12); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }); }
// bright sky through roof glass / clerestories
function skyTex() { return cache('sky', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'), r = K.rng(11);
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#5aa2f0'); g.addColorStop(1, '#bfe0fa'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 7; i++) { const cx = r() * 256, cy = r() * 256; x.fillStyle = '#ffffff'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(cx + (r() - 0.5) * 70, cy + (r() - 0.5) * 18, 14 + r() * 16, 0, TAU); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }); }
// a city view through tall windows (us): sky, office blocks with window grids, trees
function cityTex(seed) { return cache('city' + seed, () => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'), r = K.rng(seed);
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#5a9ee8'); g.addColorStop(0.7, '#cfe6f8'); g.addColorStop(1, '#eef4f0'); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 3; i++) { const cx = r() * 256, cy = 60 + r() * 120; x.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + (r() - 0.5) * 60, cy + (r() - 0.5) * 14, 12 + r() * 14, 0, TAU); x.fill(); } }
  let u = -10; while (u < 256) { const bw = 40 + r() * 50, top = 220 + r() * 140, col = ['#c8b8a0', '#a8b8c8', '#d8c8b0', '#b0a090', '#9aaac0'][Math.floor(r() * 5)]; x.fillStyle = col; x.fillRect(u, top, bw, 512 - top);
    x.fillStyle = sh(col, 0.72); for (let yy = top + 10; yy < 470; yy += 16) for (let xx = u + 6; xx < u + bw - 8; xx += 12) x.fillRect(xx, yy, 7, 9); x.fillStyle = sh(col, 1.12); x.fillRect(u, top, bw, 5); u += bw + 4 + r() * 10; }
  for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#4f9a3a' : '#6ab44a'; x.beginPath(); x.arc(r() * 256, 470 + r() * 20, 22 + r() * 16, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }); }
// generic crest (uk): laurel wreath round a shield with a balance scale, no text (alpha cut-out)
function crestTex() { return cache('crest', () => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const ink = '#2a1e1a';
  x.lineJoin = 'round'; const P = (f, fill, lw = 8) => { x.beginPath(); f(); x.fillStyle = fill; x.fill(); x.lineWidth = lw; x.strokeStyle = ink; x.stroke(); };
  for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + sd * (0.35 + i * 0.27), cx = 256 + Math.cos(a) * 200, cy = 270 + Math.sin(a) * 190;
    P(() => x.ellipse(cx, cy, 34, 15, a + sd * 1.2, 0, TAU), i % 2 ? '#3f9a4a' : '#5ab454', 5); }
  P(() => { x.moveTo(146, 110); x.lineTo(366, 110); x.lineTo(366, 260); x.quadraticCurveTo(360, 380, 256, 430); x.quadraticCurveTo(152, 380, 146, 260); x.closePath(); }, '#e8b444', 10);
  P(() => { x.moveTo(170, 132); x.lineTo(342, 132); x.lineTo(342, 258); x.quadraticCurveTo(336, 360, 256, 402); x.quadraticCurveTo(176, 360, 170, 258); x.closePath(); }, '#1f4a9a', 6);
  x.strokeStyle = '#f2c85a'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(256, 160); x.lineTo(256, 340); x.moveTo(196, 196); x.lineTo(316, 196); x.moveTo(222, 350); x.lineTo(290, 350); x.stroke();
  for (const sd of [-1, 1]) { x.lineWidth = 4; x.beginPath(); x.moveTo(256 + sd * 60, 196); x.lineTo(256 + sd * 40, 262); x.moveTo(256 + sd * 60, 196); x.lineTo(256 + sd * 80, 262); x.stroke();
    P(() => { x.moveTo(256 + sd * 32, 262); x.lineTo(256 + sd * 88, 262); x.quadraticCurveTo(256 + sd * 60, 300, 256 + sd * 32, 262); }, '#f2c85a', 4); }
  P(() => x.arc(256, 156, 12, 0, TAU), '#f2c85a', 4);
  P(() => { x.moveTo(170, 452); x.quadraticCurveTo(256, 486, 342, 452); x.lineTo(352, 476); x.quadraticCurveTo(256, 508, 160, 476); x.closePath(); }, '#c83a3a', 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }); }
// generic seal-like medallion (us): gold rim, navy band with stars, cream field with a balance scale and laurel, no text
function sealTex() { return cache('seal', () => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const ink = '#2a1e1a';
  const ring = (r, col) => { x.beginPath(); x.arc(256, 256, r, 0, TAU); x.fillStyle = col; x.fill(); x.lineWidth = 6; x.strokeStyle = ink; x.stroke(); };
  ring(250, '#e8b444'); ring(222, '#1f3a7a'); ring(150, '#f4ead2');
  const star = (cx, cy, R, rot) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = rot + k * Math.PI / 5, rr = k % 2 ? R * 0.42 : R; x.lineTo(cx + Math.sin(a) * rr, cy - Math.cos(a) * rr); } x.closePath(); x.fillStyle = '#f6f2ea'; x.fill(); };
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; star(256 + Math.sin(a) * 186, 256 - Math.cos(a) * 186, 18, a); }
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + sd * (0.5 + i * 0.32), cx = 256 + Math.cos(a) * 118, cy = 262 + Math.sin(a) * 112; x.beginPath(); x.ellipse(cx, cy, 22, 10, a + sd * 1.2, 0, TAU); x.fillStyle = '#4f9a3a'; x.fill(); x.lineWidth = 3; x.strokeStyle = ink; x.stroke(); }
  x.strokeStyle = '#c8902a'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(256, 170); x.lineTo(256, 320); x.moveTo(206, 200); x.lineTo(306, 200); x.moveTo(226, 326); x.lineTo(286, 326); x.stroke();
  for (const sd of [-1, 1]) { x.lineWidth = 3; x.beginPath(); x.moveTo(256 + sd * 50, 200); x.lineTo(256 + sd * 32, 252); x.moveTo(256 + sd * 50, 200); x.lineTo(256 + sd * 68, 252); x.stroke();
    x.beginPath(); x.moveTo(256 + sd * 26, 252); x.lineTo(256 + sd * 74, 252); x.quadraticCurveTo(256 + sd * 50, 282, 256 + sd * 26, 252); x.fillStyle = '#e8b444'; x.fill(); x.strokeStyle = ink; x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }); }
// stylised flags (us: stripes and a starred canton; state-style: buff field, blue shield, no text)
function flagTex(kind) { return cache('flag' + kind, () => { const w = 512, h = 320, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (kind === 'us') { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f6f2ea' : '#c8202c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } const cw = w * 0.42, ch = h * 7 / 13; x.fillStyle = '#1f2f7a'; x.fillRect(0, 0, cw, ch);
    const star = (cx, cy, R) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? R * 0.42 : R; x.lineTo(cx + Math.sin(a) * rr, cy - Math.cos(a) * rr); } x.closePath(); x.fillStyle = '#f6f2ea'; x.fill(); };
    for (let j = 0; j < 5; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) star(cw * ((i + (j % 2 ? 1 : 0.5)) / 6), ch * (j + 0.6) / 5.3, 9); }
  else { x.fillStyle = '#e6c27a'; x.fillRect(0, 0, w, h); const cx = w * 0.52, cy = h * 0.5; x.lineJoin = 'round';
    for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + sd * (0.45 + i * 0.33); x.beginPath(); x.ellipse(cx + Math.cos(a) * 92, cy + 6 + Math.sin(a) * 92, 20, 9, a + sd * 1.2, 0, TAU); x.fillStyle = '#3f8a3a'; x.fill(); }
    x.beginPath(); x.moveTo(cx - 60, cy - 70); x.lineTo(cx + 60, cy - 70); x.lineTo(cx + 60, cy + 10); x.quadraticCurveTo(cx + 56, cy + 62, cx, cy + 86); x.quadraticCurveTo(cx - 56, cy + 62, cx - 60, cy + 10); x.closePath(); x.fillStyle = '#2a5ab0'; x.fill(); x.lineWidth = 8; x.strokeStyle = '#e8b444'; x.stroke();
    x.fillStyle = '#f2c85a'; for (let i = 0; i < 3; i++) x.fillRect(cx - 38, cy - 48 + i * 34, 76, 14); }
  for (let i = 0; i < 7; i++) { const u = (i + 0.5) * w / 7, g = x.createLinearGradient(u - 36, 0, u + 36, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(u - 36, 0, 72, h); }
  x.fillStyle = '#e8b444'; x.fillRect(0, h - 14, w, 14);   // gold fringe along the foot
  x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, w * 0.03, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }); }
function haloTex() { return cache('halo', () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }); }

// ---------------------------------------------------------------- materials ----------------------------------------
const NS = () => new THREE.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
function mats() { if (C.mat.ok) return C.mat; const S = (o) => new THREE.MeshStandardMaterial({ roughness: 0.75, ...o }), T = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS(), ...o });
  const B = (map) => new THREE.MeshBasicMaterial({ map, toneMapped: true, fog: false });
  const glowS = (color) => S({ color, emissive: color, emissiveIntensity: 2, roughness: 1 });
  Object.assign(C.mat, { ok: true,
    // uk
    oakSlat: T(panelTex('#d9a868', 3, { slats: 8, grain: 80, groove: 0.62 }), { roughness: 0.6 }), oak: T(panelTex('#dcac6c', 4, { slats: 2, grain: 60, groove: 0.85 }), { roughness: 0.55 }),
    oakDk: T(panelTex('#b07a42', 5, { slats: 3, grain: 50, groove: 0.8 }), { roughness: 0.55 }), ukCarpet: T(carpetTex('uk'), { roughness: 0.95 }),
    stone: T(ashlarTex('#e4cfaa'), { roughness: 0.7 }), stoneP: T(plasterTex(THREE, '#ece2cf', 12), { roughness: 0.7 }), marble: T(marbleTex(), { roughness: 0.35 }), white: T(plasterTex(THREE, '#f6f3ec', 13), { roughness: 0.8 }),
    navyLeather: S({ color: '#24386e', roughness: 0.5 }), greenLeather: S({ color: '#2f7a52', roughness: 0.5 }), redFabric: S({ color: '#c03a30', roughness: 0.85 }),
    steel: S({ color: '#aab2c0', roughness: 0.35, metalness: 0.6 }), dkMetal: S({ color: '#3a3e4a', roughness: 0.45, metalness: 0.4 }), brass: S({ color: '#e0b04a', roughness: 0.35, metalness: 0.45 }),
    silver: S({ color: '#c8ced8', roughness: 0.4, metalness: 0.3 }), black: S({ color: '#26242a', roughness: 0.5 }), paper: S({ color: '#f8f4ea', roughness: 0.9 }),
    redLight: S({ color: '#ff3a2a', emissive: '#ff3a2a', emissiveIntensity: 1.2 }), glassT: S({ color: '#bfe2f2', roughness: 0.1, metalness: 0.1 }),
    files: [S({ color: '#c8302c', roughness: 0.6 }), S({ color: '#2a5ab8', roughness: 0.6 }), S({ color: '#2f8a4a', roughness: 0.6 }), S({ color: '#e8b43a', roughness: 0.6 })],
    booksLaw: T(booksTex('law'), { roughness: 0.8 }), books: T(booksTex('old'), { roughness: 0.8 }),
    sky: B(skyTex()), crest: S({ map: crestTex(), alphaTest: 0.5, roughness: 0.6, side: THREE.DoubleSide }),
    // us
    walnut: T(panelTex('#8a4e2a', 6, { slats: 2, grain: 70, groove: 0.75 }), { roughness: 0.5 }), walnutPanel: T(raisedPanelTex('#8c5230'), { roughness: 0.5 }),
    walnutDk: T(panelTex('#5e3420', 7, { slats: 2, grain: 50, groove: 0.8 }), { roughness: 0.5 }), usCarpet: T(carpetTex('us'), { roughness: 0.95 }),
    cream: T(plasterTex(THREE, '#f2e6cc', 14), { roughness: 0.8 }), tiles: T(tileTex(), { roughness: 0.9 }), burgLeather: S({ color: '#8a2030', roughness: 0.5 }),
    blackLeather: S({ color: '#2c2a30', roughness: 0.45 }), blind: S({ color: '#f2eee4', roughness: 0.6 }), frameW: S({ color: '#e8e4dc', roughness: 0.5 }),
    seal: S({ map: sealTex(), alphaTest: 0.5, roughness: 0.55 }), flagUS: flagTex('us'), flagState: flagTex('state'),
    panelGlow: glowS('#fff6e4'), downGlow: glowS('#fff2d8'),
    halo: new THREE.SpriteMaterial({ map: haloTex(), color: '#fff0d0', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }),
  });
  return C.mat; }
const screenMat = (seed) => cache('scrM' + seed, () => new THREE.MeshBasicMaterial({ map: screenTex(seed), toneMapped: true }));
const cityMat = (seed) => cache('cityM' + seed, () => new THREE.MeshBasicMaterial({ map: cityTex(seed), toneMapped: true, fog: false }));

// ---------------------------------------------------------------- shared pieces ------------------------------------
// a wall along local x (centred), interior face at z = 0 facing +z; holes [{ c, w, y0, y1 }]. Walls never cast (daylight cheat).
function wall(k, p, len, H, holes, mat, t = 0.3, uv = 1) {
  const hs = [...holes].sort((a, b) => a.c - b.c); let x0 = -len / 2; const seg = (a, b, y0, y1) => { if (b - a > 0.01 && y1 - y0 > 0.01) k.box(b - a, y1 - y0, t, mat, (a + b) / 2, (y0 + y1) / 2, -t / 2, { p, r: 0, uv, cls: 'silhouette', cast: false, uvOff: new THREE.Vector3((a + b) / 2, (y0 + y1) / 2, 0) }); };
  for (const h of hs) { seg(x0, h.c - h.w / 2, 0, H); seg(h.c - h.w / 2, h.c + h.w / 2, 0, h.y0); seg(h.c - h.w / 2, h.c + h.w / 2, h.y1, H); x0 = h.c + h.w / 2; }
  seg(x0, len / 2, 0, H);
}
// a band of wall cladding (panelling / stone) on a wall group from y0 to y1, proud by d
function band(k, p, cx, len, y0, y1, mat, d = 0.04, uv = 1) { k.box(len, y1 - y0, d, mat, cx, (y0 + y1) / 2, d / 2, { p, r: 0.004, uv, cls: 'silhouette', cast: false, uvOff: new THREE.Vector3(cx, (y0 + y1) / 2, 0) }); }
// moulded frame ring
function frame(k, p, w, h, b, d, mat, x, y, z, o = {}) { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
  const hole = new THREE.Path(); const iw = w / 2 - b, ih = h / 2 - b; hole.moveTo(-iw, -ih); hole.lineTo(-iw, ih); hole.lineTo(iw, ih); hole.lineTo(iw, -ih); hole.closePath(); s.holes.push(hole);
  return k.ext(s, d, mat, x, y, z, { p, bevel: Math.min(0.015, b * 0.3), ...o }); }
// annular sector (bench curves) extruded upward: centre (0, cz) in the group, radius r0..r1, angle a0..a1 (0 = toward -z),
// from y0 to y1. x = R sin a, z = cz - R cos a.
function sectorGeo(r0, r1, a0, a1, y0, y1, cz = 0, seg = 16) { const s = new THREE.Shape(), P = (R, a) => [R * Math.sin(a), R * Math.cos(a) - cz];
  s.moveTo(...P(r0, a0)); for (let i = 0; i <= seg; i++) s.lineTo(...P(r1, a0 + (a1 - a0) * i / seg)); for (let i = seg; i >= 0; i--) s.lineTo(...P(r0, a0 + (a1 - a0) * i / seg)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g; }
// furniture unit: built in its own (rotated) frame, merged per material in that frame, kept out of the room merge
// build(g, dress): dress is a plain group in the same frame whose small parts (mics, papers, screens) merge into the room
// Dressing groups are collected in DRESS and merged by mergeDress() into one noCheck group (so their room-wide merged
// boxes do not swallow actors in the overlap check; the desks and boxes they sit on are checked).
let DRESS = [];
function unit(k, parent, x, y, z, ry, name, build) { const g = k.group(x, y, z, ry, parent), dress = k.group(x, y, z, ry, parent); DRESS.push(dress); g.name = name; build(g, dress);
  mergeStatic(THREE, g); g.traverse(m => { if (m.isMesh && m.name === 'merged') m.name = name; }); g.userData.keep = true; return g; }
// open laptop facing +z (user at +z), base on y = 0 of the group
function laptop(k, p, x, y, z, ry, M, seed) { const g = k.group(x, y, z, ry, p);
  k.box(0.34, 0.018, 0.24, M.silver, 0, 0.009, 0, { p: g, r: 0.006 }); k.box(0.28, 0.003, 0.11, M.dkMetal, 0, 0.019, -0.03, { p: g, r: 0, ink: 'none' });
  const lid = k.group(0, 0.018, -0.12, 0, g); lid.rotation.x = -0.32; k.box(0.34, 0.23, 0.012, M.silver, 0, 0.115, -0.006, { p: lid, r: 0.006 });
  k.mesh(new THREE.PlaneGeometry(0.3, 0.19), screenMat(seed), 0, 0.118, 0.0015, { p: lid, cast: false, ink: 'none' }); return g; }
// gooseneck microphone on a round base (head toward +z)
function mic(k, p, x, y, z, ry, M) { const g = k.group(x, y, z, ry, p); k.cyl(0.06, 0.07, 0.025, M.black, 0, 0.0125, 0, { p: g, seg: 14 }); k.cyl(0.012, 0.012, 0.012, M.redLight, 0.035, 0.03, 0.03, { p: g, seg: 8 });
  k.tube([[0, 0.02, 0], [0, 0.16, 0.0], [0, 0.3, 0.05], [0, 0.36, 0.16]], 0.008, M.black, { p: g, segs: 14, radial: 6 }); k.cyl(0.016, 0.02, 0.07, M.black, 0, 0.37, 0.19, { p: g, rot: [Math.PI / 2 - 0.4, 0, 0], seg: 10 }); return g; }
// a stack of papers and a coloured lever-arch file
function papers(k, p, x, y, z, ry, M, i = 0) { const g = k.group(x, y, z, ry, p); for (let j = 0; j < 3; j++) k.box(0.21, 0.004, 0.3, M.paper, (j - 1) * 0.008, 0.002 + j * 0.005, (j - 1) * 0.006, { p: g, r: 0, rot: [0, (j - 1) * 0.1, 0], ink: 'none' });
  k.box(0.3, 0.075, 0.29, M.files[i % 4], 0.3, 0.0375, 0.02, { p: g, r: 0.008 }); k.box(0.012, 0.06, 0.27, M.paper, 0.3 + 0.15, 0.0375, 0.02, { p: g, r: 0 }); return g; }
// additive light shafts from openings (world corner quads) along -sunDir (interiors.js courtroom style)
function shafts(p, rects, sunDir, len, color, out, strength = 0.07) {
  const d = sunDir.clone().normalize().negate(), col = new THREE.Color(color), pos = [], cl = [];
  for (const q of rects) { const far = q.map(v => v.clone().addScaledVector(d, len));
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], a2 = far[i], b2 = far[(i + 1) % 4];
      for (const [v, kk] of [[a, 1], [b, 1], [b2, 0], [a, 1], [b2, 0], [a2, 0]]) { pos.push(v.x, v.y, v.z); cl.push(col.r * kk * strength, col.g * kk * strength, col.b * kk * strength); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.userData.noDepth = true; m.userData.inkClass = 'hidden'; m.userData.keep = true; m.userData.noCheck = true; m.castShadow = m.receiveShadow = false; m.renderOrder = 5; p.add(m); out.push(m); return m; }
// bookcase against a wall group (faces +z): carcass, shelves, book rows
function bookcase(k, p, x, w, h, carcass, shelfMat, booksMat, rows = 5) { const b = k.group(x, 0, 0.2, 0, p); k.box(w, h, 0.4, carcass, 0, h / 2, -0.02, { p: b, r: 0.015, uv: 0.8, cast: false });
  const n = Math.max(1, Math.round(w / 1.1)), cw = w / n; for (let i = 1; i < n; i++) k.box(0.04, h - 0.2, 0.38, shelfMat, -w / 2 + i * cw, h / 2, 0.02, { p: b, r: 0.005 });
  for (let j = 0; j < rows; j++) { const y = 0.12 + j * (h - 0.3) / rows; k.box(w - 0.06, 0.035, 0.36, shelfMat, 0, y, 0.02, { p: b, r: 0.005 }); k.box(w - 0.08, (h - 0.3) / rows - 0.07, 0.02, booksMat, 0, y + 0.02 + ((h - 0.3) / rows - 0.07) / 2, 0.13, { p: b, r: 0, uv: [1, 0.5], uvOff: new THREE.Vector3(j * 0.37 + x, 0, 0), ink: 'none' }); }
  k.box(w + 0.08, 0.1, 0.44, carcass, 0, h + 0.05, 0, { p: b, r: 0.02 }); return b; }
// the camera-side wall for reverse shots (counsel, gallery): single-sided planes facing -z at z = zf, so a wide from
// outside the room (behind them) sees straight through (back faces are culled) while shots looking +z get a wall.
// layers: [{ y0, y1, mat, x0?, x1?, dz? }]
function frontWall(k, p, zf, W, layers) { for (const L of layers) { const x0 = L.x0 ?? -W / 2, x1 = L.x1 ?? W / 2, g = new THREE.PlaneGeometry(x1 - x0, L.y1 - L.y0); g.rotateY(Math.PI);
  k.mesh(g, L.mat, (x0 + x1) / 2, (L.y0 + L.y1) / 2, zf - (L.dz || 0), { p, cast: false, receive: true, ink: 'none', cls: 'hidden', uv: L.uv ?? 1, uvOff: new THREE.Vector3((x0 + x1) / 2, (L.y0 + L.y1) / 2, 0) }).userData.noCheck = true; } }
function mergeDress(root) { const d = new THREE.Group(); d.name = 'dressing'; root.add(d); root.updateMatrixWorld(true); for (const g of DRESS) d.attach(g); DRESS = [];
  mergeStatic(THREE, d); d.traverse(m => { if (m.isMesh) { m.userData.noCheck = true; m.name = 'dressing'; } }); d.userData.keep = true; return d; }
const skipOf = (root) => { const s = []; root.traverse((q) => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) s.push(q); if (q.isSprite) s.push(q); }); return s; };

// ---------------------------------------------------------------- gavel ---------------------------------------------
// gavel(THREE): held gavel. Its frame: grip at the origin, handle running forward (+z) to the head at (0, 0, .32), head
// axis vertical (+y), so a rap strikes with the flat face. The sticky hand('r') grip frame turns with the forearm (in the
// 'gavel' pose its +y points to the character's right), so after c.hand('r').add(G) call holdInHand(G, c) every frame
// after c.place(): it re-aims G to the character's own facing (pitch rad tips the head down for a rap: holdInHand(G, c, k)).
// gavel(THREE, { held: false }): lying on a desk, origin on the surface, handle toward +z. deskGavel(THREE): on its block.
export function gavel(T3, o = {}) { init(T3); const s = o.scale ?? 1.4, held = o.held !== false, g = new THREE.Group(); g.name = held ? 'gavelHeld' : 'gavelDesk';
  const inner = PR.gavel(T3, { block: false, scale: s }); const hy = inner.userData.head.y;   // props.js: head at (0, hy, 0) * s, handle along +z, grip at (0, hy, .23) * s
  if (held) { inner.rotation.set(0, Math.PI, Math.PI / 2); inner.position.set(-hy * s, 0, 0.23 * s); g.userData.head = V(0, 0, 0.23 * s); }
  else g.userData.head = V(0, hy * s, 0);
  g.add(inner); g.userData.grip = V(0, 0, 0); return g; }
const _q1 = { a: null, b: null, c: null };
export function holdInHand(G, c, pitch = 0) { const p = G.parent; if (!p) return; if (!_q1.a) { _q1.a = new THREE.Quaternion(); _q1.b = new THREE.Quaternion(); _q1.c = new THREE.Quaternion(); }
  c.root.updateMatrixWorld(true); p.getWorldQuaternion(_q1.a); c.root.getWorldQuaternion(_q1.b); _q1.c.setFromAxisAngle(V(1, 0, 0), pitch);
  G.quaternion.copy(_q1.a.invert().multiply(_q1.b).multiply(_q1.c)); }
export function deskGavel(T3) { init(T3); return PR.gavel(T3, { block: true, scale: 1.4 }); }   // gavel lying on its sound block (props.js)

// ================================================================ UK SUPREME COURT ====================================
// A modern (2010s) top appeal court room in London: 12 m wide, 12 m deep, 5.8 m high. Light oak slatted panelling and a
// pale limestone upper wall; a glass lantern rooflight over the middle of the room (bright daylight, the sun cheats in
// from the front-above through it); deep blue patterned carpet. A low curved dais at the back wall (z = -6) carries a
// curved oak bench and five high-backed navy leather chairs for the justices (they wear dark suits: no wigs or robes),
// with screens, microphones and papers. A generic laurel-and-scales crest (no text) on an oak roundel above, bookcases
// either side. Two rows of counsel desks face the bench (laptops, gooseneck mics, coloured bundles, a central lectern),
// green leather counsel chairs, then two rows of red public seats behind a low oak rail.
export function ukSupremeCourt(T3, o = {}) {
  init(T3); DRESS = []; const M = mats(), root = new THREE.Group(); root.name = 'ukSupremeCourt'; const k = makeKit(THREE, root), W = 12, D = 12, H = 5.8;
  const sunDir = (o.sunDir || new THREE.Vector3(0.3, 0.8, 0.52)).clone().normalize(); const glowMats = [], lamps = [], shaftList = [], seats = [], flagsU = [];
  // floor (carpet runs past the open side so wides can pull back)
  k.box(W, 0.1, D + 8, M.ukCarpet, 0, -0.05, 4, { r: 0, uv: 1.0, cls: 'silhouette', cast: false });
  // ---- the bench: curve centre (0, cz), justices on radius RJ
  const cz = 0, RJ = 4.6, DA = 0.24, dais = 0.32, seatY = 0.5, JA = [-2, -1, 0, 1, 2].map(i => i * DA);
  const judges = JA.map(a => V(RJ * Math.sin(a), dais, cz - RJ * Math.cos(a)));
  // dais: oak riser with a carpet top, and a step in front
  k.mesh(sectorGeo(3.25, 6.9, -0.95, 0.95, 0, dais - 0.02, cz, 40), M.oak, 0, 0, 0, { uv: 1, cast: false, cls: 'silhouette' });
  k.mesh(sectorGeo(3.28, 6.9, -0.95, 0.95, dais - 0.02, dais, cz, 40), M.ukCarpet, 0, 0, 0, { uv: 1.0, cast: false, ink: 'none' });
  k.mesh(sectorGeo(3.0, 3.25, -0.9, 0.9, 0, dais * 0.5, cz, 40), M.oakDk, 0, 0, 0, { uv: 1, cast: false });
  k.mesh(sectorGeo(3.24, 3.27, -0.95, 0.95, dais - 0.05, dais - 0.01, cz, 40), M.brass, 0, 0, 0, { cast: false, ink: 'none' });
  // curved desk, one unit per justice (own frame: local angle 0 = that justice) + two end wings
  const dTop = dais + 0.74, r0 = 3.5, r1 = 4.18, bench = [];
  const deskPiece = (g, d, a0, a1, i, wing) => { const gg = (geo, mat, o2 = {}) => k.mesh(geo, mat, 0, 0, 0, { p: g, uv: 1, ...o2 });
    gg(sectorGeo(r0, r0 + 0.08, a0, a1, dais, dTop + 0.1, cz, 6), M.oak);                         // front fascia (toward counsel)
    gg(sectorGeo(r0 - 0.012, r0, a0, a1, dais + 0.06, dais + 0.12, cz, 6), M.oakDk, { ink: 'none' });   // kick band
    gg(sectorGeo(r0 - 0.014, r0, a0, a1, dTop - 0.1, dTop - 0.07, cz, 6), M.brass, { ink: 'none' });   // brass reveal line
    gg(sectorGeo(r0 - 0.02, r1, a0, a1, dTop - 0.04, dTop, cz, 6), M.oak);                         // desk top
    gg(sectorGeo(r0 - 0.03, r0 + 0.12, a0, a1, dTop + 0.1, dTop + 0.14, cz, 6), M.oakDk);          // capping rail
    if (!wing) { k.mesh(sectorGeo(3.82, 4.12, -0.09, 0.09, dTop, dTop + 0.006, cz, 4), M.navyLeather, 0, 0, 0, { p: d, ink: 'none' });   // leather writing inlay
      // monitor facing the justice, mic, papers / a file
      const zz = cz - 3.72; const mg = k.group(-0.28, dTop, zz, Math.PI, d); k.box(0.06, 0.02, 0.06, M.dkMetal, 0, 0.01, 0, { p: mg, r: 0.004 }); k.box(0.03, 0.2, 0.03, M.dkMetal, 0, 0.11, 0, { p: mg, r: 0.004 });
      k.box(0.44, 0.27, 0.025, M.black, 0, 0.3, -0.01, { p: mg, r: 0.008 }); k.mesh(new THREE.PlaneGeometry(0.4, 0.23), screenMat(i + 3), 0, 0.3, 0.004, { p: mg, cast: false, ink: 'none' });
      mic(k, d, -0.02, dTop, cz - 3.64, Math.PI, M); papers(k, d, 0.3, dTop, cz - 3.96, Math.PI + 0.15 * (i - 2), M, i);
      k.cyl(0.032, 0.028, 0.11, M.glassT, 0.38, dTop + 0.055, cz - 3.66, { p: d, seg: 12 }); }
    else { k.mesh(new THREE.CylinderGeometry(0.36, 0.36, dTop + 0.14 - dais, 20, 1, false, 0, Math.PI), M.oak, 0, (dTop + 0.14 + dais) / 2, cz - (r0 + r1) / 2, { p: g, rot: [0, a1 > 0 ? -Math.PI / 2 : Math.PI / 2, 0], uv: 1 }); } };
  JA.forEach((a, i) => bench.push(unit(k, root, 0, 0, cz, -a, 'bench' + i, (g, d) => deskPiece(g, d, -DA / 2, DA / 2, i, false))));
  for (const sd of [-1, 1]) bench.push(unit(k, root, 0, 0, cz, -sd * (2.5 * DA + 0.1), 'benchEnd' + sd, (g, d) => deskPiece(g, d, -0.1, 0.1, 9, true)));
  // justices' chairs: high-backed navy leather on a five-star base (one seat group each, turned to face the curve centre)
  const chair = (g, seat, leather, high, metal) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.05, 0.035, 0.32, metal, Math.sin(a) * 0.15, 0.04, Math.cos(a) * 0.15, { p: g, r: 0.01, rot: [0, a, 0] }); k.sph(0.03, M.black, Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3, { p: g, seg: 8, seg2: 6 }); }
    k.cyl(0.035, 0.035, seat - 0.16, metal, 0, (seat - 0.16) / 2 + 0.06, -0.02, { p: g, seg: 10 }); k.box(0.42, 0.04, 0.4, metal, 0, seat - 0.12, -0.04, { p: g, r: 0.01 });
    k.box(0.56, 0.11, 0.52, leather, 0, seat - 0.065, -0.05, { p: g, r: 0.045 });
    const bh = high ? 1.32 : 0.62, bw = high ? 0.66 : 0.52; k.box(bw, bh, 0.11, leather, 0, seat + 0.04 + bh / 2, -0.4, { p: g, r: 0.05, rot: [-0.06, 0, 0] });
    if (high) { k.box(bw - 0.12, bh - 0.2, 0.03, M.oakDk, 0, seat + 0.04 + bh / 2, -0.465, { p: g, r: 0.01, rot: [-0.06, 0, 0] }); for (let j = 1; j <= 3; j++) k.box(bw - 0.14, 0.012, 0.02, leather, 0, seat + 0.1 + j * bh / 4, -0.338, { p: g, r: 0, ink: 'none', rot: [-0.06, 0, 0] }); }
    for (const sx of [-1, 1]) { k.box(0.05, 0.22, 0.05, metal, sx * 0.3, seat + 0.08, -0.08, { p: g, r: 0.01 }); k.box(0.08, 0.04, 0.36, leather, sx * 0.3, seat + 0.2, -0.08, { p: g, r: 0.015 }); } };
  const jChairs = JA.map((a, i) => unit(k, root, judges[i].x, dais, judges[i].z, -a, 'justiceChair' + i, (g) => chair(g, seatY, M.navyLeather, true, M.dkMetal)));
  JA.forEach((a, i) => seats.push({ name: 'justice' + i, p: judges[i], seatY, ry: -a, mesh: jChairs[i] }));
  // ---- back wall (z = -D/2): stone upper wall, oak slatted panelling behind the bench, fins, crest roundel, bookcases
  const crest = k.group(0, 3.55, -D / 2 + 0.06, 0); crest.name = 'crest';
  const backWin = [-4.2, -1.4, 1.4, 4.2], bw0 = 4.55, bw1 = 5.5, bwW = 2.2;
  { const g = k.group(0, 0, -D / 2, 0); wall(k, g, W, H, backWin.map(c => ({ c, w: bwW, y0: bw0, y1: bw1 })), M.stone, 0.3, 1.0); band(k, g, 0, W, 0, 3.9, M.oakSlat, 0.05);
    for (const c of backWin) { k.mesh(new THREE.PlaneGeometry(bwW, bw1 - bw0), M.sky, c, (bw0 + bw1) / 2, -0.28, { p: g, cast: false, keep: true, ink: 'none' }); frame(k, g, bwW + 0.12, bw1 - bw0 + 0.12, 0.08, 0.1, M.frameW, c, (bw0 + bw1) / 2, 0.0, { cast: false });
      for (const f of [-1, 0, 1]) k.box(0.04, bw1 - bw0, 0.05, M.white, c + f * bwW / 4, (bw0 + bw1) / 2, -0.2, { p: g, r: 0.005, cast: false }); k.box(bwW + 0.3, 0.06, 0.24, M.stoneP, c, bw0 - 0.03, 0.06, { p: g, r: 0.01, cast: false }); }
    for (let x = -5.8; x <= 5.81; x += 0.3) k.box(0.06, 3.7, 0.06, M.oak, x, 2.0, 0.08, { p: g, r: 0.01, cast: false });   // vertical oak fins
    k.box(W, 0.12, 0.14, M.oakDk, 0, 3.96, 0.07, { p: g, r: 0.02, cast: false }); k.box(W, 0.06, 0.1, M.stoneP, 0, 4.3, 0.05, { p: g, r: 0.01, cast: false });
    k.box(W, 0.24, 0.12, M.oakDk, 0, 0.12, 0.1, { p: g, r: 0.01, cast: false });
    // the crest: oak roundel, stone ring, painted crest plane
    k.cyl(0.86, 0.86, 0.08, M.oakDk, 0, 0, 0.02, { p: crest, rot: [Math.PI / 2, 0, 0], seg: 40, cast: false }); k.cyl(0.78, 0.78, 0.1, M.stoneP, 0, 0, 0.04, { p: crest, rot: [Math.PI / 2, 0, 0], seg: 40, cast: false });
    k.mesh(new THREE.TorusGeometry(0.8, 0.03, 8, 48), M.brass, 0, 0, 0.1, { p: crest, ink: 'none', cast: false }); k.mesh(new THREE.PlaneGeometry(1.36, 1.36), M.crest, 0, 0.02, 0.1, { p: crest, cast: false, ink: 'none' });
    for (const sd of [-1, 1]) { bookcase(k, g, sd * 4.45, 2.6, 3.4, M.oakDk, M.oak, M.booksLaw, 6); } }
  // ---- side walls: oak panelling with bookcases to 3.9 m, limestone above with clerestory windows onto the sky
  const clerZ = [-3.6, -1.2, 1.2, 3.6], cy0 = 4.25, cy1 = 5.35, cw = 1.5;
  for (const sd of [-1, 1]) { const g = k.group(sd * W / 2, 0, 0, -sd * Math.PI / 2); wall(k, g, D, H, clerZ.map(z => ({ c: sd * z, w: cw, y0: cy0, y1: cy1 })), M.stone, 0.3, 1.2);
    band(k, g, 0, D, 0, 3.9, M.oakSlat, 0.05); k.box(D, 0.12, 0.14, M.oakDk, 0, 3.96, 0.07, { p: g, r: 0.02, cast: false }); k.box(D, 0.24, 0.12, M.oakDk, 0, 0.12, 0.1, { p: g, r: 0.01, cast: false });
    for (const z of clerZ) { const c = sd * z; k.mesh(new THREE.PlaneGeometry(cw, cy1 - cy0), M.sky, c, (cy0 + cy1) / 2, -0.28, { p: g, cast: false, keep: true, ink: 'none' }); frame(k, g, cw + 0.12, cy1 - cy0 + 0.12, 0.08, 0.1, M.frameW || M.white, c, (cy0 + cy1) / 2, 0.0);
      for (const f of [-1, 0, 1]) k.box(0.04, cy1 - cy0, 0.05, M.white, c + f * cw / 4, (cy0 + cy1) / 2, -0.2, { p: g, r: 0.005 }); k.box(cw + 0.3, 0.06, 0.24, M.stoneP, c, cy0 - 0.03, 0.06, { p: g, r: 0.01 }); }
    // bookcases toward the bench end, a door toward the open end on the right
    bookcase(k, g, sd * -3.4, 3.6, 3.3, M.oakDk, M.oak, M.booksLaw, 6); bookcase(k, g, sd * 0.8, 2.6, 3.3, M.oakDk, M.oak, M.booksLaw, 6);   // wall-local x = sd * world z
    if (sd > 0) { const dg = k.group(3.9, 0, 0.06, 0, g); k.box(1.3, 2.5, 0.06, M.oak, 0, 1.25, 0, { p: dg, r: 0.01 }); frame(k, dg, 1.5, 2.64, 0.1, 0.1, M.oakDk, 0, 1.32, 0.02); k.box(0.04, 0.32, 0.06, M.steel, 0.5, 1.1, 0.06, { p: dg, r: 0.01 }); }
    else { const dg = k.group(-3.9, 0, 0.06, 0, g); k.box(1.4, 1.9, 0.05, M.oakDk, 0, 1.9, 0, { p: dg, r: 0.01 }); k.box(1.2, 1.7, 0.03, M.navyLeather, 0, 1.9, 0.02, { p: dg, r: 0.01 }); } }
  // camera-side wall (planes, invisible from the wide outside): oak panelling, a door, stone, sky clerestories
  frontWall(k, root, D / 2, W, [{ y0: 0, y1: 0.24, mat: M.oakDk }, { y0: 0.24, y1: 3.9, mat: M.oakSlat }, { y0: 3.9, y1: 4.02, mat: M.oakDk }, { y0: 4.02, y1: H, mat: M.stone },
    { y0: 0, y1: 2.6, x0: -0.8, x1: 0.8, mat: M.oakDk, dz: 0.01 }, { y0: 0.05, y1: 2.5, x0: -0.7, x1: 0.7, mat: M.navyLeather, dz: 0.02 },
    ...[-4.2, -1.4, 1.4, 4.2].flatMap(c => [{ y0: 4.47, y1: 5.58, x0: c - 1.16, x1: c + 1.16, mat: M.white, dz: 0.01 }, { y0: 4.55, y1: 5.5, x0: c - 1.08, x1: c + 1.08, mat: M.sky, dz: 0.02 }]),
    ...[-4.6, -3.2, 3.2, 4.6].map(c => ({ y0: 0.3, y1: 3.4, x0: c - 0.62, x1: c + 0.62, mat: M.booksLaw, dz: 0.01, uv: [1, 0.5] }))]);
  // ---- ceiling with the rooflight opening; glass lantern above it (sky glass, white mullions), oak louvres across it
  const RL = { x0: -2.7, x1: 2.7, z0: -4.6, z1: 0.8 }, rooflight = k.group(0, 0, 0, 0); rooflight.name = 'rooflight';
  if (o.ceiling !== false) { const cb = (x0, x1, z0, z1) => k.box(x1 - x0, 0.14, z1 - z0, M.white, (x0 + x1) / 2, H + 0.07, (z0 + z1) / 2, { r: 0, uv: 1.4, cls: 'silhouette', cast: false });
    cb(-W / 2, RL.x0, -D / 2, D / 2); cb(RL.x1, W / 2, -D / 2, D / 2); cb(RL.x0, RL.x1, -D / 2, RL.z0); cb(RL.x0, RL.x1, RL.z1, D / 2);
    // oak coffer lining the opening, and the lantern
    const LH = 1.1, g = rooflight; for (const [x, z, w, d] of [[RL.x0, (RL.z0 + RL.z1) / 2, 0.08, RL.z1 - RL.z0], [RL.x1, (RL.z0 + RL.z1) / 2, 0.08, RL.z1 - RL.z0], [(RL.x0 + RL.x1) / 2, RL.z0, RL.x1 - RL.x0, 0.08], [(RL.x0 + RL.x1) / 2, RL.z1, RL.x1 - RL.x0, 0.08]]) k.box(w, 0.5, d, M.oak, x, H - 0.1, z, { p: g, r: 0.01, cast: false });
    const sky = (w, h, x, y, z, ry) => k.mesh(new THREE.PlaneGeometry(w, h), M.sky, x, y, z, { p: g, rot: [0, ry, 0], cast: false, keep: true, ink: 'none' });
    sky(RL.z1 - RL.z0, LH, RL.x0 - 0.05, H + LH / 2, (RL.z0 + RL.z1) / 2, Math.PI / 2); sky(RL.z1 - RL.z0, LH, RL.x1 + 0.05, H + LH / 2, (RL.z0 + RL.z1) / 2, -Math.PI / 2); sky(RL.x1 - RL.x0, LH, 0, H + LH / 2, RL.z0 - 0.05, 0); sky(RL.x1 - RL.x0, LH, 0, H + LH / 2, RL.z1 + 0.05, Math.PI);
    { const top = k.mesh(new THREE.PlaneGeometry(RL.x1 - RL.x0 + 0.1, RL.z1 - RL.z0 + 0.1), M.sky, 0, H + LH, (RL.z0 + RL.z1) / 2, { p: g, rot: [Math.PI / 2, 0, 0], cast: false, keep: true, ink: 'none' }); void top; }
    for (let x = RL.x0; x <= RL.x1 + 0.01; x += (RL.x1 - RL.x0) / 6) { k.box(0.05, 0.06, RL.z1 - RL.z0, M.frameW || M.white, x, H + LH - 0.03, (RL.z0 + RL.z1) / 2, { p: g, r: 0.005, cast: false }); for (const z of [RL.z0, RL.z1]) k.box(0.05, LH, 0.05, M.white, x, H + LH / 2, z, { p: g, r: 0.005, cast: false }); }
    for (let z = RL.z0; z <= RL.z1 + 0.01; z += (RL.z1 - RL.z0) / 6) { k.box(RL.x1 - RL.x0, 0.06, 0.05, M.white, 0, H + LH - 0.03, z, { p: g, r: 0.005, cast: false }); for (const x of [RL.x0, RL.x1]) k.box(0.05, LH, 0.05, M.white, x, H + LH / 2, z, { p: g, r: 0.005, cast: false }); }
    for (const z of [RL.z0 + 1.35, RL.z0 + 2.7, RL.z0 + 4.05]) k.box(RL.x1 - RL.x0, 0.36, 0.1, M.oak, 0, H - 0.05, z, { p: g, r: 0.01, cast: false });   // louvres
    // downlights round the rooflight (glowMats)
    for (const x of [-4.4, 4.4]) for (const z of [-4, -1.5, 1.0, 3.5]) { k.cyl(0.12, 0.12, 0.02, M.downGlow, x, H - 0.005, z, { cast: false, ink: 'none' }); }
    for (const x of [-1.8, 0, 1.8]) for (const z of [2.5, 4.4]) k.cyl(0.12, 0.12, 0.02, M.downGlow, x, H - 0.005, z, { cast: false, ink: 'none' });
    glowMats.push(M.downGlow); }
  for (const [x, z] of [[0, -3.0], [0, 2.2]]) { const L = new THREE.PointLight('#fff4e0', 3, 11, 1.4); L.position.set(x, H - 0.6, z); L.userData.k = 3; root.add(L); lamps.push(L); }
  if (o.shafts !== false) { const q = [[RL.x0, H, RL.z0], [RL.x1, H, RL.z0], [RL.x1, H, RL.z1], [RL.x0, H, RL.z1]].map(a => new THREE.Vector3(...a)); shafts(root, [q], sunDir, 6.5, '#fff6e2', shaftList, 0.05); }
  // ---- counsel desks: two rows facing the bench (row A at z = -0.4 with a lectern in the middle, row B at z = 1.65)
  const rowA = -0.4, rowB = 1.85, deskH = 0.76, counselZ = rowA + 0.85;
  const desk = (g, d, len, places, lecternAt, seed) => { k.box(len, 0.05, 0.66, M.oak, 0, deskH - 0.025, 0, { p: g, r: 0.012, uv: 1 }); k.box(len, deskH - 0.05, 0.05, M.oak, 0, (deskH - 0.05) / 2, -0.31, { p: g, r: 0.01, uv: 1 });
    k.box(len - 0.1, 0.1, 0.02, M.navyLeather, 0, deskH - 0.2, -0.345, { p: g, r: 0.005, ink: 'none' }); for (const sx of [-1, 1]) k.box(0.05, deskH - 0.05, 0.62, M.oak, sx * (len / 2 - 0.025), (deskH - 0.05) / 2, 0, { p: g, r: 0.01, uv: 1 });
    k.box(len - 0.04, 0.03, 0.6, M.oakDk, 0, 0.3, 0.0, { p: g, r: 0.005 }); for (let i = 0; i < 6; i++) k.box(0.3, 0.09, 0.22, M.files[(i + seed) % 4], -len / 2 + 0.3 + i * (len - 0.6) / 5, 0.36, -0.06, { p: d, r: 0.008 });   // shelf of bundles
    places.forEach((x, i) => { mic(k, d, x + 0.22, deskH, -0.2, 0, M); if (Math.abs(x - lecternAt) > 0.1) laptop(k, d, x - 0.12, deskH, 0.04, 0, M, seed + i); papers(k, d, x + 0.42, deskH, 0.12, 0.2, M, seed + i); });
    if (lecternAt !== null) { const lg = k.group(lecternAt, deskH, -0.02, 0, g); k.box(0.56, 0.2, 0.42, M.oakDk, 0, 0.1, 0, { p: lg, r: 0.015 }); const tp = k.group(0, 0.22, 0, 0, lg); tp.rotation.x = 0.28; k.box(0.6, 0.03, 0.44, M.oak, 0, 0, 0, { p: tp, r: 0.01 }); k.box(0.6, 0.04, 0.03, M.oakDk, 0, 0.03, 0.22, { p: tp, r: 0.008 });
      k.box(0.42, 0.006, 0.3, M.paper, 0, 0.02, -0.02, { p: tp, r: 0, ink: 'none' }); mic(k, d, lecternAt + 0.2, deskH + 0.22, -0.18, 0, M); } };
  const deskA1 = unit(k, root, -1.65, 0, rowA, 0, 'counselDeskA', (g, d) => desk(g, d, 2.6, [-0.65, 0.35], 0.35, 0)), deskA2 = unit(k, root, 1.65, 0, rowA, 0, 'counselDeskB', (g, d) => desk(g, d, 2.6, [-0.35, 0.65], -0.35, 2));
  const deskC = unit(k, root, 0, 0, rowA, 0, 'lecternDesk', (g, d) => desk(g, d, 0.7, [0], 0, 1));
  unit(k, root, -1.65, 0, rowB, 0, 'counselDeskB1', (g, d) => desk(g, d, 2.6, [-0.7, 0.5], null, 3)); unit(k, root, 1.65, 0, rowB, 0, 'counselDeskB2', (g, d) => desk(g, d, 2.6, [-0.5, 0.7], null, 1));
  // counsel chairs (green leather, low back, facing the bench): one seat group per row
  const counselChairs = (z, xs, name) => unit(k, root, 0, 0, z, 0, name, (g) => xs.forEach(x => { const c = k.group(x, 0, 0, Math.PI, g); chair(c, 0.5, M.greenLeather, false, M.dkMetal); }));
  const chA = counselChairs(rowA + 1.35, [-2.65, -0.62, 0.62, 2.65], 'counselChairsA'), chB = counselChairs(rowB + 1.0, [-2.6, -1.2, 0, 1.2, 2.6], 'counselChairsB');
  [-2.65, -0.62, 0.62, 2.65].forEach((x, i) => seats.push({ name: 'counselA' + i, p: V(x, 0, rowA + 1.35), seatY: 0.5, ry: Math.PI, mesh: chA }));
  [-2.6, -1.2, 0, 1.2, 2.6].forEach((x, i) => seats.push({ name: 'counselB' + i, p: V(x, 0, rowB + 1.0), seatY: 0.5, ry: Math.PI, mesh: chB }));
  // ---- public seating: a low oak rail, two rows of red upholstered seats (second row on a riser)
  const railZ = 3.45, gal1 = 4.1, gal2 = 5.1, riser = 0.2;
  unit(k, root, 0, 0, railZ, 0, 'publicRail', (g) => { k.box(9.6, 0.9, 0.08, M.oak, 0, 0.45, 0, { p: g, r: 0.01, uv: 1 }); k.box(9.7, 0.06, 0.16, M.oakDk, 0, 0.92, 0, { p: g, r: 0.015 }); k.box(9.6, 0.1, 0.02, M.navyLeather, 0, 0.6, 0.045, { p: g, r: 0, ink: 'none' }); });
  k.box(10.4, riser, 1.4, M.oak, 0, riser / 2, gal2 + 0.2, { r: 0.01, uv: 1, cast: false }); k.box(10.4, 0.01, 1.38, M.ukCarpet, 0, riser + 0.005, gal2 + 0.2, { r: 0, uv: 1, cast: false, ink: 'none' });
  const galX = [-4.0, -3.0, -2.0, -1.0, 0, 1.0, 2.0, 3.0, 4.0];
  const pubChair = (g) => { k.box(0.5, 0.1, 0.46, M.redFabric, 0, 0.42, 0.0, { p: g, r: 0.04 }); k.box(0.5, 0.5, 0.09, M.redFabric, 0, 0.72, -0.24, { p: g, r: 0.04, rot: [-0.08, 0, 0] });
    for (const sx of [-1, 1]) { k.box(0.04, 0.42, 0.42, M.oak, sx * 0.27, 0.3, -0.04, { p: g, r: 0.01 }); k.box(0.07, 0.04, 0.4, M.oakDk, sx * 0.27, 0.62, -0.04, { p: g, r: 0.01 }); } };
  const gRow1 = unit(k, root, 0, 0, gal1, 0, 'galleryRow1', (g) => galX.forEach(x => pubChair(k.group(x, 0, 0, Math.PI, g))));
  const gRow2 = unit(k, root, 0, riser, gal2, 0, 'galleryRow2', (g) => galX.forEach(x => pubChair(k.group(x + 0.5, 0, 0, Math.PI, g))));
  const gallery = galX.map(x => V(x, 0, gal1)).concat(galX.map(x => V(x + 0.5, riser, gal2)));
  gallery.forEach((p, i) => seats.push({ name: 'gallery' + i, p, seatY: 0.46, ry: Math.PI, mesh: i < galX.length ? gRow1 : gRow2 }));
  // small details: a clock above the left door, plants (bay laurels in oak planters) by the bench ends, a water station
  for (const sd of [-1, 1]) { const pg = unit(k, root, sd * 4.65, 0, -2.4, 0, 'planter' + sd, (g) => { k.box(0.6, 0.6, 0.6, M.oakDk, 0, 0.3, 0, { p: g, r: 0.03 }); k.cyl(0.03, 0.04, 0.8, M.oakDk, 0, 1.0, 0, { p: g, seg: 8 });
      const r = K.rng(sd > 0 ? 3 : 4); for (let i = 0; i < 10; i++) { const a = r() * TAU, e = r() * 1.2 - 0.3; k.mesh(new THREE.IcosahedronGeometry(0.22 + r() * 0.08, 0), M.greenLeather, Math.cos(a) * Math.cos(e) * 0.32, 1.65 + Math.sin(e) * 0.3, Math.sin(a) * Math.cos(e) * 0.32, { p: g, ink: 'none', cls: 'silhouette' }); } }); void pg; }
  // merge the room shell
  const props = { bench, crest, rooflight, desks: [deskA1, deskA2, deskC] };
  if (o.merge !== false) { mergeDress(root); mergeStatic(THREE, root); } else DRESS = [];
  const skip = skipOf(root);
  const facing = { judges: JA.map(a => -a), counsel: Math.PI, lectern: Math.PI, gallery: Math.PI, witness: -0.6 };
  root.userData = { kind: 'ukSupremeCourt', size: { W, D, H }, sunDir, light: LIGHT.uk, lamps, glows: [], glowMats, shafts: shaftList, skipTone: skip, props, seats, facing, update: (t) => { flagsU.forEach(f => f.update(t)); },
    marks: { judges, judge: judges[2], seatY, counselA: V(-1.3, 0, counselZ), counselB: V(1.3, 0, counselZ), lectern: V(0, 0, counselZ), gallery, witness: V(3.7, 0, -1.6),
      counselSeatsA: seats.filter(s => s.name.startsWith('counselA')).map(s => s.p), counselSeatsB: seats.filter(s => s.name.startsWith('counselB')).map(s => s.p), galleryY: 0.46, counselSeatY: 0.5 },
    cams: { wide: { p: V(0.9, 3.7, 9.3), l: V(0, 1.75, -2.9) }, bench: { p: V(0.35, 1.62, -1.95), l: V(0, 1.5, -4.6) }, counsel: { p: V(-1.05, 1.68, -2.45), l: V(-1.3, 1.42, counselZ) },
      gavel: { p: V(0.5, dTop + 0.68, cz - 3.3), l: V(0.22, dTop + 0.03, cz - 3.92) }, gallery: { p: V(0.6, 2.0, 2.0), l: V(-0.5, 1.2, gal1 + 0.5) } } };
  return root;
}

// ================================================================ US FEDERAL COURT ====================================
// A 2016 US federal courtroom in New Jersey: 13 m wide, 13 m deep, 5.4 m high. Dark walnut raised-panel walls to 3.7 m
// with cream plaster above, an acoustic-tile ceiling with glowing light panels and a cove, burgundy patterned carpet.
// The judge's bench rises high at the back wall (platform .78 m, fascia to 1.8 m) under a generic seal-like medallion
// (stars and scales, no text); a US-style flag and a state-style flag on poles either side. Witness box to the judge's
// right (viewer's left), the jury box along the left wall (12 chairs, two rows, back row raised), the clerk's desk in front
// of the bench, two counsel tables with chairs and a lectern between them, the bar rail with a swing gate and five rows of
// gallery pews behind it. Three tall windows with venetian blinds on the right wall look onto city blocks.
export function usFederalCourt(T3, o = {}) {
  init(T3); DRESS = []; const M = mats(), root = new THREE.Group(); root.name = 'usFederalCourt'; const k = makeKit(THREE, root), W = 13, D = 13, H = 5.4;
  const sunDir = (o.sunDir || new THREE.Vector3(0.5, 0.62, 0.6)).clone().normalize(); const glowMats = [], lamps = [], shaftList = [], seats = [], flagList = [];
  k.box(W, 0.1, D + 8, M.usCarpet, 0, -0.05, 4, { r: 0, uv: 1.0, cls: 'silhouette', cast: false });
  const WP = 3.7, aisleX = 0.35;   // panelling height, gallery aisle
  // ---- back wall: walnut raised panels, pilasters, cornice, medallion over the judge
  const seal = k.group(0, 3.72, -D / 2 + 0.3, 0); seal.name = 'seal';
  { const g = k.group(0, 0, -D / 2, 0); wall(k, g, W, H, [], M.cream, 0.3, 1.2); band(k, g, 0, W, 0, WP, M.walnutPanel, 0.05, 1.0);
    k.box(W, 0.16, 0.16, M.walnutDk, 0, WP + 0.04, 0.08, { p: g, r: 0.02, cast: false }); k.box(W, 0.26, 0.1, M.walnutDk, 0, 0.13, 0.08, { p: g, r: 0.01, cast: false });
    for (const x of [-5.2, -3.1, 3.1, 5.2]) { k.box(0.44, WP - 0.2, 0.12, M.walnut, x, WP / 2, 0.1, { p: g, r: 0.015, uv: 1, cast: false }); k.box(0.54, 0.2, 0.18, M.walnutDk, x, WP - 0.08, 0.12, { p: g, r: 0.02, cast: false }); }
    // a tall walnut surround behind the judge
    k.box(4.4, 4.7, 0.08, M.marble, 0, 2.35, 0.12, { p: g, r: 0.01, uv: 1, cast: false }); frame(k, g, 4.7, 4.9, 0.16, 0.14, M.walnutDk, 0, 2.45, 0.18, { cast: false });
    for (const sd of [-1, 1]) { k.box(0.3, 4.7, 0.16, M.walnut, sd * 2.5, 2.35, 0.2, { p: g, r: 0.02, uv: 1, cast: false }); k.box(0.4, 0.24, 0.24, M.brass, sd * 2.5, 4.62, 0.22, { p: g, r: 0.02, cast: false }); }
    k.box(W, 0.2, 0.2, M.cream, 0, H - 0.1, 0.1, { p: g, r: 0.02, cast: false }); k.box(W, 0.08, 0.28, M.frameW, 0, H - 0.26, 0.14, { p: g, r: 0.02, cast: false });
    // medallion: walnut disc, brass ring, painted seal
    k.cyl(0.82, 0.82, 0.08, M.walnutDk, 0, 0, 0.0, { p: seal, rot: [Math.PI / 2, 0, 0], seg: 40, cast: false }); k.mesh(new THREE.TorusGeometry(0.78, 0.04, 8, 48), M.brass, 0, 0, 0.06, { p: seal, ink: 'none', cast: false });
    k.mesh(new THREE.PlaneGeometry(1.44, 1.44), M.seal, 0, 0, 0.07, { p: seal, cast: false, ink: 'none' }); }
  // ---- left wall (jury side): walnut panels, a clock, a door at the far end
  { const g = k.group(-W / 2, 0, 0, Math.PI / 2); wall(k, g, D, H, [], M.cream, 0.3, 1.2); band(k, g, 0, D, 0, WP, M.walnutPanel, 0.05, 1.0);
    k.box(D, 0.16, 0.16, M.walnutDk, 0, WP + 0.04, 0.08, { p: g, r: 0.02, cast: false }); k.box(D, 0.08, 0.28, M.frameW, 0, H - 0.26, 0.14, { p: g, r: 0.02, cast: false });
    for (const x of [-4.4, 4.4]) k.box(0.44, WP - 0.2, 0.12, M.walnut, x, WP / 2, 0.1, { p: g, r: 0.015, uv: 1, cast: false });
    { const c = k.group(0.6, 4.35, 0.05, 0, g); k.cyl(0.34, 0.34, 0.08, M.walnutDk, 0, 0, 0, { p: c, rot: [Math.PI / 2, 0, 0], seg: 28, cast: false }); k.cyl(0.29, 0.29, 0.1, M.frameW, 0, 0, 0.01, { p: c, rot: [Math.PI / 2, 0, 0], seg: 28, cast: false });
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.box(0.02, 0.05, 0.01, M.black, Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0.065, { p: c, r: 0, rot: [0, 0, -a], ink: 'none' }); }
      k.box(0.02, 0.17, 0.01, M.black, 0, 0.07, 0.07, { p: c, r: 0 }); k.box(0.12, 0.02, 0.01, M.black, 0.05, 0.0, 0.07, { p: c, r: 0 }); }
    { const dg = k.group(5.0, 0, 0.06, 0, g); k.box(1.2, 2.5, 0.06, M.walnutDk, 0, 1.25, 0, { p: dg, r: 0.01 }); frame(k, dg, 1.4, 2.64, 0.1, 0.1, M.walnut, 0, 1.32, 0.02); k.box(0.04, 0.3, 0.06, M.brass, 0.45, 1.1, 0.06, { p: dg, r: 0.01 }); } }
  // ---- right wall: three tall windows with venetian blinds (upper part down, lower open onto the city), walnut dado
  const winZ = [-3.6, 0, 3.6], wy0 = 1.0, wy1 = 4.5, ww = 1.7;
  { const g = k.group(W / 2, 0, 0, -Math.PI / 2); wall(k, g, D, H, winZ.map(z => ({ c: z, w: ww, y0: wy0, y1: wy1 })), M.cream, 0.3, 1.2);
    const xs = [-D / 2, ...winZ.flatMap(c => [c - ww / 2 - 0.1, c + ww / 2 + 0.1]), D / 2]; for (let i = 0; i < xs.length; i += 2) { const a = xs[i], b = xs[i + 1]; if (b - a > 0.2) band(k, g, (a + b) / 2, b - a, 0, 1.0, M.walnutPanel, 0.05, 1.0); }
    k.box(D, 0.08, 0.16, M.walnutDk, 0, 1.02, 0.08, { p: g, r: 0.015, cast: false }); k.box(D, 0.08, 0.28, M.frameW, 0, H - 0.26, 0.14, { p: g, r: 0.02, cast: false });
    winZ.forEach((c, wi) => { const yc = (wy0 + wy1) / 2, h = wy1 - wy0; k.mesh(new THREE.PlaneGeometry(ww, h), cityMat(30 + wi), c, yc, -0.28, { p: g, cast: false, keep: true, ink: 'none' });
      frame(k, g, ww + 0.2, h + 0.2, 0.12, 0.12, M.frameW, c, yc, 0.02, { cast: false }); k.box(0.05, h, 0.06, M.frameW, c, yc, -0.2, { p: g, r: 0.006 }); k.box(ww, 0.05, 0.06, M.frameW, 0, 0, 0, { p: k.group(c, wy0 + h * 0.62, -0.2, 0, g), r: 0.006 });
      k.box(ww + 0.3, 0.07, 0.34, M.frameW, c, wy0 - 0.035, 0.05, { p: g, r: 0.015 });
      const down = h * 0.5; k.box(ww + 0.04, 0.1, 0.1, M.blind, c, wy1 - 0.05, -0.1, { p: g, r: 0.01, cast: false }); for (let y = wy1 - 0.12; y > wy1 - down; y -= 0.055) k.box(ww - 0.02, 0.008, 0.07, M.blind, c, y, -0.1, { p: g, r: 0, rot: [0.5, 0, 0], ink: 'none', cast: false });
      k.box(ww - 0.02, 0.03, 0.06, M.blind, c, wy1 - down - 0.02, -0.1, { p: g, r: 0.005, cast: false }); for (const f of [-0.5, 0.5]) k.box(0.004, down, 0.004, M.frameW, c + f * ww * 0.6, wy1 - down / 2, -0.06, { p: g, r: 0, ink: 'none', cast: false }); });
    if (o.shafts !== false) { const rects = winZ.map(z => [[W / 2, wy0, z + ww / 2], [W / 2, wy0, z - ww / 2], [W / 2, wy1 - (wy1 - wy0) * 0.5, z - ww / 2], [W / 2, wy1 - (wy1 - wy0) * 0.5, z + ww / 2]].map(a => new THREE.Vector3(...a))); shafts(root, rects, sunDir, 7, '#fff2d8', shaftList, 0.06); } }
  // camera-side wall (planes, invisible from the wide outside): walnut panels, double doors, cream plaster
  frontWall(k, root, D / 2, W, [{ y0: 0, y1: WP, mat: M.walnutPanel }, { y0: WP, y1: WP + 0.16, mat: M.walnutDk }, { y0: WP + 0.16, y1: H, mat: M.cream },
    { y0: 0, y1: 2.8, x0: aisleX - 1.0, x1: aisleX + 1.0, mat: M.walnutDk, dz: 0.01 }, ...[-1, 1].map(sd => ({ y0: 0.1, y1: 2.6, x0: aisleX + (sd < 0 ? -0.9 : 0.03), x1: aisleX + (sd < 0 ? -0.03 : 0.9), mat: M.walnut, dz: 0.02 })),
    { y0: 1.0, y1: 1.4, x0: aisleX - 0.12, x1: aisleX + 0.12, mat: M.brass, dz: 0.03 }]);
  // ---- ceiling: tiles, a walnut-trimmed cove, glowing light panels, pendant drums over the well
  if (o.ceiling !== false) { k.box(W, 0.12, D, M.tiles, 0, H + 0.06, 0, { r: 0, uv: 1.2, cls: 'silhouette', cast: false });
    for (const sd of [-1, 1]) { k.box(0.5, 0.3, D, M.cream, sd * (W / 2 - 0.25), H - 0.15, 0, { r: 0.02, cast: false }); k.box(W, 0.3, 0.5, M.cream, 0, H - 0.15, sd * (D / 2 - 0.25), { r: 0.02, cast: false }); }
    for (const x of [-3.6, -1.2, 1.2, 3.6]) for (const z of [-4.2, -1.6, 1.0, 3.6]) { k.box(1.15, 0.03, 0.55, M.panelGlow, x, H - 0.01, z, { r: 0.004, cast: false, ink: 'none' }); k.box(1.25, 0.04, 0.65, M.frameW, x, H - 0.005, z, { r: 0.004, cast: false }); }
    glowMats.push(M.panelGlow);
    for (const [x, z] of [[-2.2, -1.0], [2.2, -1.0], [-2.2, 2.8], [2.2, 2.8]]) { const pg = k.group(x, H - 1.1, z, 0); k.cyl(0.006, 0.006, 1.0, M.dkMetal, 0, 0.6, 0, { p: pg, seg: 6, cast: false });
      k.cyl(0.4, 0.4, 0.26, M.frameW, 0, 0, 0, { p: pg, seg: 24, cast: false, open: true }); k.cyl(0.38, 0.38, 0.02, M.downGlow, 0, -0.12, 0, { p: pg, seg: 24, cast: false, ink: 'none' }); k.cyl(0.42, 0.42, 0.03, M.brass, 0, 0.13, 0, { p: pg, seg: 24, cast: false }); k.cyl(0.42, 0.42, 0.03, M.brass, 0, -0.13, 0, { p: pg, seg: 24, cast: false });
      const L = new THREE.PointLight('#fff0d8', 3, 9, 1.4); L.position.set(0, -0.35, 0); L.userData.k = 3; pg.add(L); lamps.push(L); }
    glowMats.push(M.downGlow); }
  // ---- the judge's bench: platform (two steps), tall fascia with panels, ledge, desk, the judge's high-backed chair
  const bp = 0.78, bz0 = -D / 2, bz1 = -4.3, bw = 4.6, seatY = 0.52, judgeP = V(0, bp, -5.3), ledge = 1.65, work = bp + 0.7;
  k.box(bw + 0.4, bp, bz1 - bz0 + 0.1, M.walnutDk, 0, bp / 2, (bz0 + bz1) / 2 - 0.05, { r: 0.01, uv: 1, cast: false }); k.box(bw + 0.4, 0.01, bz1 - bz0, M.usCarpet, 0, bp + 0.005, (bz0 + bz1) / 2, { r: 0, uv: 1, cast: false, ink: 'none' });
  const bench = unit(k, root, 0, 0, bz1, 0, 'judgeBench', (g, d) => { // local z = 0 is the fascia front face (toward counsel = +z)
    k.box(bw, ledge, 0.12, M.walnut, 0, ledge / 2, -0.06, { p: g, r: 0.015, uv: 1 });
    for (let i = 0; i < 4; i++) { const x = -bw / 2 + (i + 0.5) * bw / 4; k.box(bw / 4 - 0.26, ledge - 0.62, 0.04, M.walnutPanel, x, ledge / 2 + 0.06, 0.01, { p: g, r: 0.01, uv: 1 }); frame(k, g, bw / 4 - 0.18, ledge - 0.54, 0.05, 0.04, M.walnutDk, x, ledge / 2 + 0.06, 0.03, { bevel: 0.006 }); }
    k.box(1.3, 0.2, 0.06, M.walnutDk, 0, ledge - 0.2, 0.04, { p: g, r: 0.01 }); k.box(bw + 0.1, 0.1, 0.4, M.walnutDk, 0, ledge + 0.05, -0.14, { p: g, r: 0.02 }); k.box(bw + 0.14, 0.04, 0.44, M.walnut, 0, ledge + 0.1, -0.14, { p: g, r: 0.012 });
    k.box(bw + 0.1, 0.22, 0.1, M.walnutDk, 0, 0.11, 0.0, { p: g, r: 0.01 }); for (const sd of [-1, 1]) k.box(0.12, ledge + 0.1, 0.5, M.walnutDk, sd * (bw / 2 + 0.04), (ledge + 0.1) / 2, -0.2, { p: g, r: 0.015, uv: 1 });
    k.box(bw - 0.2, 0.05, 0.5, M.walnut, 0, work, -0.6, { p: g, r: 0.012 }); k.box(1.0, 0.006, 0.4, M.burgLeather, 0, work + 0.028, -0.62, { p: d, r: 0, ink: 'none' });
    // the judge's monitor, mic, papers, a name-plate-free brass lamp
    const mg = k.group(-0.6, work + 0.025, -0.5, Math.PI + 0.2, d); k.box(0.06, 0.2, 0.03, M.dkMetal, 0, 0.1, 0, { p: mg, r: 0.004 }); k.box(0.5, 0.3, 0.025, M.black, 0, 0.3, -0.01, { p: mg, r: 0.008 }); k.mesh(new THREE.PlaneGeometry(0.46, 0.26), screenMat(5), 0, 0.3, 0.004, { p: mg, cast: false, ink: 'none' });
    mic(k, d, 0.25, ledge + 0.12, -0.2, Math.PI, M); papers(k, d, -0.1, work + 0.025, -0.68, Math.PI - 0.1, M, 1);
    { const lg = k.group(1.3, ledge + 0.12, -0.18, 0, d); k.cyl(0.07, 0.09, 0.03, M.brass, 0, 0.015, 0, { p: lg, seg: 14 }); k.cyl(0.012, 0.012, 0.32, M.brass, 0, 0.18, 0, { p: lg, seg: 8 }); k.box(0.34, 0.08, 0.14, M.greenLeather, 0, 0.36, 0.05, { p: lg, r: 0.03 }); } });
  const desktopGavel = k.group(0.5, work + 0.025, bz1 - 0.6, 0.5); desktopGavel.name = 'deskGavel'; desktopGavel.add(PR.gavel(T3, { block: true, scale: 1.4 })); desktopGavel.userData.keep = true;
  const jChair = unit(k, root, judgeP.x, bp, judgeP.z, 0, 'judgeChair', (g) => usChair(k, g, M, seatY, M.blackLeather, 1.45, 0.72));
  seats.push({ name: 'judge', p: judgeP, seatY, ry: 0, mesh: [jChair, bench] });   // the judge sits at the bench: its box is part of the seat
  // flags on poles either side of the bench (cloth waving gently, fly end outward)
  const flagPole = (x, z, tex, sd) => { const pg = k.group(x, 0, z, 0); pg.userData.keep = true; pg.name = 'flagPole';
    k.cyl(0.18, 0.22, 0.06, M.brass, 0, 0.03, 0, { p: pg, seg: 18 }); k.cyl(0.03, 0.03, 3.2, M.walnutDk, 0, 1.6, 0, { p: pg, seg: 10 }); for (const y of [1.1, 2.2]) k.cyl(0.04, 0.04, 0.05, M.brass, 0, y, 0, { p: pg, seg: 10 });
    k.sph(0.06, M.brass, 0, 3.24, 0, { p: pg, seg: 12 }); k.mesh(new THREE.ConeGeometry(0.05, 0.22, 8), M.brass, 0, 3.4, 0, { p: pg });
    const f = makeFlag(THREE, { kind: 'white', w: 1.15, h: 0.75, droop: 0.82, wind: 0.35, seed: sd > 0 ? 2 : 1 }); f.material.map = tex; f.material.needsUpdate = true;
    f.root.position.set(0, 3.08, 0.03); if (sd < 0) f.root.scale.x = -1; f.root.rotation.y = sd * 0.35; pg.add(f.root); f.root.userData.keep = true; flagList.push(f);
    pg.userData.keep = false; mergeStatic(THREE, pg); pg.userData.keep = true; return pg; };
  const flagUS = flagPole(-2.78, -5.5, M.flagUS, -1), flagSt = flagPole(2.78, -5.5, M.flagState, 1);
  // clerk's desk in front of the bench (lower), with a chair facing the room
  const clerkP = V(1.9, 0, -3.35);
  unit(k, root, 1.9, 0, -3.25, 0, 'clerkDesk', (g, d) => { k.box(2.0, 1.05, 0.08, M.walnut, 0, 0.525, 0.3, { p: g, r: 0.012, uv: 1 }); k.box(2.06, 0.05, 0.24, M.walnutDk, 0, 1.075, 0.26, { p: g, r: 0.01 });
    k.box(2.0, 0.05, 0.6, M.walnut, 0, 0.74, 0.0, { p: g, r: 0.012 }); for (const sd of [-1, 1]) k.box(0.06, 1.05, 0.66, M.walnutDk, sd * 1.0, 0.525, 0.0, { p: g, r: 0.01 });
    laptop(k, d, -0.4, 0.765, 0.05, Math.PI, M, 7); papers(k, d, 0.35, 0.765, 0.0, Math.PI, M, 2); });
  void clerkP;
  const clerkChair = unit(k, root, 1.9, 0, -3.85, 0, 'clerkChair', (g) => usChair(k, g, M, 0.5, M.burgLeather, 0.6, 0.52));
  seats.push({ name: 'clerk', p: V(1.9, 0, -3.85), seatY: 0.5, ry: 0, mesh: clerkChair });
  // ---- witness box (viewer's left of the bench): raised floor, panelled enclosure, chair, mic
  const wbX = -3.55, wbZ = -4.15, wbF = 0.42, witnessP = V(wbX + 0.05, wbF, wbZ - 0.15), wRy = 0.45;
  const witnessBox = unit(k, root, wbX, 0, wbZ, 0, 'witnessBox', (g, d) => { k.box(1.5, wbF, 1.4, M.walnutDk, 0, wbF / 2, -0.1, { p: g, r: 0.01, uv: 1 }); k.box(1.46, 0.01, 1.36, M.usCarpet, 0, wbF + 0.005, -0.1, { p: g, r: 0, uv: 1, ink: 'none' });
    k.box(1.5, 1.0, 0.07, M.walnut, 0, wbF + 0.5, 0.58, { p: g, r: 0.012, uv: 1 }); k.box(1.56, 0.06, 0.2, M.walnutDk, 0, wbF + 1.03, 0.56, { p: g, r: 0.012 }); k.box(1.1, 0.6, 0.03, M.walnutPanel, 0, wbF + 0.5, 0.62, { p: g, r: 0.008, uv: 1 });
    k.box(0.07, 1.0, 0.9, M.walnut, 0.72, wbF + 0.5, 0.13, { p: g, r: 0.012, uv: 1 }); k.box(0.2, 0.06, 0.94, M.walnutDk, 0.72, wbF + 1.03, 0.13, { p: g, r: 0.012 });
    mic(k, d, 0.25, wbF + 1.06, 0.52, Math.PI, M); });
  const wChair = unit(k, root, witnessP.x, wbF, witnessP.z, wRy, 'witnessChair', (g) => usChair(k, g, M, 0.5, M.burgLeather, 0.75, 0.56));
  seats.push({ name: 'witness', p: witnessP, seatY: 0.5, ry: wRy, mesh: [wChair, witnessBox] });
  // ---- jury box along the left wall: two rows of six (back row on a riser), panelled front, chairs face +x
  const jx0 = -W / 2, jzs = [-3.15, -2.15, -1.15, -0.15, 0.85, 1.85], frontX = -4.75, backX = -5.7, jr = 0.4, jf = 0.1;
  const juryBox = unit(k, root, 0, 0, 0, 0, 'juryBox', (g) => { k.box(2.4, jf, 6.6, M.walnutDk, jx0 + 1.2 + 0.05, jf / 2, -0.65, { p: g, r: 0.01, uv: 1 }); k.box(1.25, jr, 6.6, M.walnutDk, backX, jr / 2, -0.65, { p: g, r: 0.01, uv: 1 });
    k.box(1.2, 0.01, 6.56, M.usCarpet, backX, jr + 0.005, -0.65, { p: g, r: 0, uv: 1, ink: 'none' }); k.box(0.07, 1.0, 6.6, M.walnut, -4.1, 0.5, -0.65, { p: g, r: 0.012, uv: 1 }); k.box(0.22, 0.06, 6.66, M.walnutDk, -4.1, 1.02, -0.65, { p: g, r: 0.012 });
    for (let i = 0; i < 6; i++) { const z = -3.4 + i * 1.1 - 0.55 + 0.55; k.box(0.03, 0.62, 0.9, M.walnutPanel, -4.05, 0.52, z - 0.0 + -0.03 + 0.08, { p: g, r: 0.008, uv: 1 }); }
    for (const z of [-3.97, 2.67]) k.box(2.2, 1.0, 0.07, M.walnut, -5.3, 0.5, z, { p: g, r: 0.012, uv: 1 }); });
  const juryChairs = (x, y, name) => unit(k, root, x, y, 0, 0, name, (g) => jzs.forEach(z => usChair(k, k.group(0, 0, z, Math.PI / 2, g), M, 0.5, M.burgLeather, 0.72, 0.54)));
  const jFront = juryChairs(frontX, jf, 'juryFront'), jBack = juryChairs(backX, jr, 'juryBack');
  const jury = jzs.map(z => V(frontX, jf, z)).concat(jzs.map(z => V(backX, jr, z)));
  jury.forEach((p, i) => seats.push({ name: 'juror' + i, p, seatY: 0.5, ry: Math.PI / 2, mesh: [i < 6 ? jFront : jBack, juryBox] }));
  // ---- counsel tables, chairs, lectern
  const tZ = -1.05, tA = -1.75, tB = 2.45, cZ = tZ + 1.0;
  const table = (g, d, seed) => { k.box(2.3, 0.06, 0.95, M.walnut, 0, 0.73, 0, { p: g, r: 0.015, uv: 1 }); k.box(2.2, 0.55, 0.04, M.walnutDk, 0, 0.42, -0.43, { p: g, r: 0.008, uv: 1 }); for (const sd of [-1, 1]) k.box(0.06, 0.7, 0.88, M.walnutDk, sd * 1.08, 0.35, 0, { p: g, r: 0.01, uv: 1 });
    laptop(k, d, -0.55, 0.76, 0.1, 0, M, seed); papers(k, d, 0.15, 0.76, 0.1, 0.1, M, seed); papers(k, d, 0.65, 0.76, -0.1, -0.2, M, seed + 1); mic(k, d, -0.1, 0.76, -0.3, 0, M);
    k.cyl(0.035, 0.03, 0.14, M.glassT, 0.95, 0.83, -0.25, { p: d, seg: 12 }); k.cyl(0.08, 0.07, 0.24, M.steel, 0.82, 0.88, -0.3, { p: d, seg: 14 }); };
  const tableA = unit(k, root, tA, 0, tZ, 0, 'counselTableA', (g, d) => table(g, d, 1)), tableB = unit(k, root, tB, 0, tZ, 0, 'counselTableB', (g, d) => table(g, d, 2));
  // one seat group per chair (a standing counsel stands between the two, so a shared box would swallow him)
  for (const [x0, nm] of [[tA, 'A'], [tB, 'B']]) [-0.76, 0.76].forEach((dx, i) => { const m = unit(k, root, x0 + dx, 0, cZ, Math.PI, 'counselChair' + nm + i, (g) => usChair(k, g, M, 0.5, M.blackLeather, 0.72, 0.56)); seats.push({ name: 'counsel' + nm + i, p: V(x0 + dx, 0, cZ), seatY: 0.5, ry: Math.PI, mesh: m }); });
  const lecX = 0.35, lecZ = -2.1;
  const lectern = unit(k, root, lecX, 0, lecZ, 0, 'lectern', (g, d) => { k.box(0.62, 1.0, 0.46, M.walnut, 0, 0.5, 0, { p: g, r: 0.02, uv: 1 }); k.box(0.5, 0.8, 0.02, M.walnutPanel, 0, 0.5, -0.24, { p: g, r: 0.005, uv: 1 }); k.box(0.7, 0.06, 0.5, M.walnutDk, 0, 0.03, 0, { p: g, r: 0.01 });
    const tp = k.group(0, 1.06, 0, 0, g); tp.rotation.x = 0.26; k.box(0.7, 0.04, 0.52, M.walnutDk, 0, 0, 0, { p: tp, r: 0.012 }); k.box(0.7, 0.04, 0.03, M.walnutDk, 0, 0.035, 0.25, { p: tp, r: 0.008 }); k.box(0.42, 0.006, 0.3, M.paper, 0, 0.024, 0, { p: tp, r: 0, ink: 'none' });
    mic(k, d, 0.18, 1.12, -0.12, 0, M); });
  // ---- the bar: rail with turned balusters and a swing gate at the aisle, then gallery pews
  const barZ = 1.75, aisle = 0.35;
  const bar = unit(k, root, 0, 0, barZ, 0, 'bar', (g) => { for (const [a, b] of [[-4.05, aisle - 0.5], [aisle + 0.5, W / 2 - 0.05]]) { const L = b - a, c = (a + b) / 2;
      k.box(L, 0.08, 0.14, M.walnutDk, c, 0.98, 0, { p: g, r: 0.02 }); k.box(L, 0.12, 0.12, M.walnutDk, c, 0.06, 0, { p: g, r: 0.01 }); k.box(L, 0.04, 0.08, M.walnut, c, 0.86, 0, { p: g, r: 0.01 });
      for (let x = a + 0.12; x < b - 0.06; x += 0.2) k.lathe([[0, 0], [0.032, 0], [0.022, 0.1], [0.04, 0.34], [0.022, 0.62], [0.03, 0.74], [0, 0.74]], M.walnut, x, 0.12, 0, { p: g, seg: 10 });
      for (const x of [a, b]) { k.box(0.16, 1.12, 0.16, M.walnutDk, x, 0.56, 0, { p: g, r: 0.02 }); k.sph(0.08, M.walnut, x, 1.17, 0, { p: g, seg: 12 }); } }
    for (const sd of [-1, 1]) { const gg = k.group(aisle + sd * 0.48, 0, 0, 0, g); k.box(0.46, 0.08, 0.06, M.walnutDk, -sd * 0.24, 0.9, 0, { p: gg, r: 0.015 }); k.box(0.46, 0.5, 0.04, M.walnutPanel, -sd * 0.24, 0.55, 0, { p: gg, r: 0.01 }); } });
  const pewZ = [2.75, 3.85, 4.95, 6.05], pewL = [[-4.15, aisle - 0.6], [aisle + 0.6, W / 2 - 0.6]], pews = [];
  const pew = (g, L) => { k.box(L, 0.06, 0.46, M.walnut, 0, 0.44, 0.02, { p: g, r: 0.015, uv: 1 }); k.box(L, 0.04, 0.4, M.burgLeather, 0, 0.485, 0.03, { p: g, r: 0.012 }); k.box(L, 0.5, 0.06, M.walnut, 0, 0.78, -0.24, { p: g, r: 0.015, uv: 1, rot: [-0.1, 0, 0] });
    k.box(L, 0.06, 0.1, M.walnutDk, 0, 1.04, -0.27, { p: g, r: 0.015 }); for (const sd of [-1, 1]) { k.box(0.07, 0.9, 0.6, M.walnutDk, sd * (L / 2 + 0.035), 0.45, -0.04, { p: g, r: 0.012 }); k.sph(0.05, M.walnut, sd * (L / 2 + 0.035), 0.92, 0.22, { p: g, seg: 10 }); } };
  pewL.forEach(([a, b], j) => pews.push(unit(k, root, (a + b) / 2, 0, 0, 0, 'pews' + (j ? 'R' : 'L'), (g) => pewZ.forEach(z => pew(k.group(0, 0, z, Math.PI, g), b - a)))));   // one unit per column of pews
  const gallery = []; pewZ.slice(0, 2).forEach((z) => { for (const x of [-3.6, -2.6, -1.6, -0.6]) gallery.push({ p: V(x, 0, z + 0.04), mesh: pews[0] }); for (const x of [1.4, 2.4, 3.4, 4.4]) gallery.push({ p: V(x, 0, z + 0.04), mesh: pews[1] }); });
  gallery.forEach((s, i) => seats.push({ name: 'gallery' + i, p: s.p, seatY: 0.5, ry: Math.PI, mesh: s.mesh }));
  // a water dispenser and a evidence easel by the right wall (blank chart: the page can map its own exhibit)
  unit(k, root, W / 2 - 0.5, 0, -5.4, 0, 'cooler', (g) => { k.box(0.34, 1.0, 0.34, M.frameW, 0, 0.5, 0, { p: g, r: 0.03 }); k.cyl(0.14, 0.14, 0.44, M.glassT, 0, 1.24, 0, { p: g, seg: 16 }); });
  const easel = unit(k, root, 5.2, 0, -2.6, -0.6, 'easel', (g) => { for (const sd of [-1, 1]) k.box(0.04, 1.9, 0.04, M.walnutDk, sd * 0.4, 0.95, 0.05, { p: g, r: 0.01, rot: [0, 0, sd * 0.06] }); k.box(0.04, 1.8, 0.04, M.walnutDk, 0, 0.9, -0.35, { p: g, r: 0.01, rot: [0.3, 0, 0] });
    k.box(0.95, 0.04, 0.08, M.walnutDk, 0, 0.75, 0.1, { p: g, r: 0.01 }); k.box(0.9, 1.1, 0.03, M.frameW, 0, 1.33, 0.1, { p: g, r: 0.01 }); });
  const props = { bench, gavel: desktopGavel, flags: [flagUS, flagSt], flagCloths: flagList, lectern, witnessBox, juryBox, bar, seal, easel, tables: [tableA, tableB] };
  if (o.merge !== false) { mergeDress(root); mergeStatic(THREE, root); } else DRESS = [];
  const skip = skipOf(root);
  const gavelSpot = V(0.5, work + 0.025, bz1 - 0.6), jh = bp + seatY + 0.87;   // judge's head height
  const facing = { judges: [0], counsel: Math.PI, lectern: Math.PI, gallery: Math.PI, witness: wRy, jury: Math.PI / 2, clerk: 0 };
  root.userData = { kind: 'usFederalCourt', size: { W, D, H }, sunDir, light: LIGHT.us, lamps, glows: [], glowMats, shafts: shaftList, skipTone: skip, props, seats, facing,
    update: (t) => { flagList.forEach(f => f.update(t)); },
    marks: { judges: [judgeP], judge: judgeP, seatY, counselA: V(tA, 0, tZ + 0.98), counselB: V(tB, 0, tZ + 0.98), lectern: V(lecX, 0, lecZ + 0.6), gallery: gallery.map(s => s.p), witness: witnessP,
      jury, juryFront: jury.slice(0, 6), juryBack: jury.slice(6), clerk: V(1.9, 0, -3.85), gavel: gavelSpot, counselSeatsA: [V(tA + 0.76, 0, cZ), V(tA - 0.76, 0, cZ)], counselSeatsB: [V(tB + 0.76, 0, cZ), V(tB - 0.76, 0, cZ)] },
    cams: { wide: { p: V(1.2, 3.5, 8.8), l: V(-0.05, 1.7, -3.9) }, bench: { p: V(0.3, 2.02, -2.45), l: V(0, jh - 0.2, judgeP.z) }, counsel: { p: V(tA + 0.3, 1.72, -2.75), l: V(tA, 1.42, tZ + 0.98) },
      gavel: { p: V(0.66, work + 0.9, bz1 - 0.32), l: V(0.5, work + 0.07, bz1 - 0.62) }, gallery: { p: V(0.6, 1.85, 0.6), l: V(-1.1, 1.25, pewZ[0] + 0.55) },
      jury: { p: V(-2.0, 1.95, 1.3), l: V(-5.2, 1.45, -0.65) }, witness: { p: V(-1.4, 1.8, -1.6), l: V(witnessP.x, 1.65, witnessP.z) } } };
  return root;
}
// US courtroom chair (faces +z): pedestal base, seat, back of height bh and width bw, arms
function usChair(k, g, M, seat, leather, bh, bw) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.05, 0.035, 0.32, M.dkMetal, Math.sin(a) * 0.15, 0.04, Math.cos(a) * 0.15, { p: g, r: 0.01, rot: [0, a, 0] }); }
  k.cyl(0.035, 0.035, seat - 0.16, M.dkMetal, 0, (seat - 0.16) / 2 + 0.06, -0.02, { p: g, seg: 10 }); k.box(bw - 0.02, 0.11, 0.5, leather, 0, seat - 0.065, -0.05, { p: g, r: 0.045 });
  k.box(bw, bh, 0.11, leather, 0, seat + 0.04 + bh / 2, -0.4, { p: g, r: 0.05, rot: [-0.06, 0, 0] }); if (bh > 1) for (let j = 1; j <= 4; j++) k.box(bw - 0.1, 0.014, 0.02, M.black, 0, seat + 0.06 + j * bh / 5, -0.34, { p: g, r: 0, ink: 'none', rot: [-0.06, 0, 0] });
  for (const sx of [-1, 1]) { k.box(0.05, 0.22, 0.05, M.dkMetal, sx * (bw / 2 - 0.02), seat + 0.08, -0.08, { p: g, r: 0.01 }); k.box(0.08, 0.04, 0.36, leather, sx * (bw / 2 - 0.02), seat + 0.2, -0.08, { p: g, r: 0.015 }); }
  return g; }
