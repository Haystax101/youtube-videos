// READY: seaFort radioRoom sealandFlag workBoat
// Sealand 1967-68 sets, props and cast for the Ricks look (ep 060 "he made his own country on a fort in the sea", part A).
// Same kit as triton1960.js / tug.js: painted canvas textures with relief (kit.js paint), bevelled shapes with baked ink normals
// (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure function of its
// arguments (frames render out of order): nothing accumulates between calls. No real station names, no logos.
//
//   import * as SL from '../../prototypes/ricks-look/sealand1967.js';
// ---- SETS (Groups for X.addSet; set G.userData.cam = the page camera once: the sea grid follows it) ----
//   await SL.seaFort(T, o)  OUTDOOR (env 'sea'): the grey-green North Sea with analytic swells (SL.seaY(x, z, t) = set-local water
//     height), white foam round two giant grey concrete legs (radius LEG_R, centres x = +-LEG_X, z = 0, rust and weed bands, a steel
//     ladder on the +z side of the +x leg, little square windows) holding a steel deck (top y DECK_Y, x +-DECK_W/2, z +-DECK_D/2) with
//     girders under it, solid tube railings round the edge (a gap at the crane), a two-storey hut (-x), a small hut (+x), a lattice-free
//     radio mast, an empty gun ring, barrels, crates, rope coils, a lifebuoy, a FLAGPOLE with the Sealand flag (userData.flag =
//     SL.sealandFlag: raise(k, t)), a DERRICK crane at the +z edge whose boom reaches out over the sea with the ROPE CHAIR
//     (userData.chair, a bosun's chair: setChair(h, t, o) hangs its seat h m above the sea under the boom tip; chair.userData.seat =
//     seat-centre world point after a set). Gulls circle; a few sit on the hut roof. The English coast is a thin line at z = -2600;
//     a 1960s pirate RADIO SHIP (fishing-boat model + a tall aerial mast) lies at anchor at marks.ship (bow +x).
//     update(t, s): sea (s.wake = [{ x, z, r, k }] extra foam, set-local), gulls, ship bob; resets flag (fully up) and chair (at the deck).
//     marks (set-local): deck (deck centre, y DECK_Y), pole (flagpole foot), roy (Roy's spot beside the pole, faces +z), crane (derrick
//       foot), tip (boom tip), chairDeck (where the chair lands on the deck), boatSpot (sea under the boom tip), legL / legR (leg centres at
//       the waterline), table (spot for a props table), rail (Michael's spot at the +z rail, x 8), buoy (sea spot for the buoy, +z),
//       ship (radio ship), coast.
//   SL.radioRoom(T)  INDOOR (warm lamp): a 1960s pirate radio studio in a ship's cabin: panelled walls, a porthole on the rocking sea,
//     a desk with two turntables (records spin), a mixer, a reel-to-reel deck (reels spin), a big chrome microphone on a desk boom, an
//     ON AIR lamp (userData.onAir(k)), record shelves, a swinging lamp, a chair. Open toward +z. update(t, s): s.onAir 0..1 (or fn),
//     s.spin (record speed scale, default 1). marks: seat (chair seat centre, y = SEAT_Y, faces -z toward the desk), desk (desk top
//     centre), mic (capsule), lamp (ON AIR), porthole, deckL / deckR (turntable centres), mixer.
//   SL.study(T)  INDOOR: a wood-panelled map room: a big globe (triton1960 globe) whose country BORDERS light up (userData.borders(k)),
//     a desk, books, a lamp, a window. marks: globe (globe centre), floor.
//   await SL.capital(T)  OUTDOOR (env 'day'): a generic grand government building (model, CC BY) on a parade square with flag poles
//     (invented flags), lamp posts, a crowd barrier. marks: square (centre), front (building steps foot), march0 / march1 (parade line).
// ---- PROPS ----
//   SL.sealandFlag(T, o) -> F (flags.js makeFlag with the Sealand flag: red over black split by a white diagonal). F.raise(k, t):
//     k 0..1 hoists it up the halyard and unfurls it (droop falls as it rises); recomputes the cloth at t.
//   SL.workBoat(T) -> Group: a 7.5 m buoy-tender work boat (bow +x, waterline y 0, deck y BOAT_DECK), wheelhouse, a little derrick,
//     tyres. userData.crew [2] standing spots (local), userData.float(t, seaFn, x, z, yaw, o) sets its pose on the water.
//   SL.radioShip(T) (async; inside seaFort), SL.buoy(T) (red-white navigation buoy, model), SL.gavelSet(T) (block + gavel with
//   userData.strike(k)), SL.passport(T) (userData.open(k)), SL.stampSheet(T), SL.coin(T), SL.sash(T, text, col), SL.pistol(T),
//   SL.headphones(T), SL.propTable(T), SL.qmark(T) (big red question mark card), SL.card(T, text, o) (text card).
// ---- CAST (makeSticky specs) ----  SL.roySpec(), SL.joanSpec(), SL.michaelSpec(), SL.crewSpec(i), SL.soldierSpec(i).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { seaH } from './triton1960.js';
import * as TR6 from './triton1960.js';
import { makeFlag } from './flags.js';
import * as PR from './props.js';
import * as A from './assets.js';

const TAU = Math.PI * 2, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const sh = K.shade;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
const font = (px) => `800 ${px}px Poppins, Arial, sans-serif`;

export const DECK_Y = 18, LEG_X = 8.5, LEG_R = 3.5, DECK_W = 32, DECK_D = 15, SEA_AMP = 0.55, BOAT_DECK = 0.75, SEAT_Y = 0.5;
export const seaY = (x, z, t, amp = SEA_AMP) => seaH(x, z, t, amp);

// ================================================================ MATERIALS ==========================================
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.75, ...o });
function mats(T) { T0 = T; return cache(T, 'mats', () => {
  const tex = (key, w, h, draw, o = {}) => { const p = K.paint(T, w, h, draw, o); return { map: p.map, normalMap: p.normalMap, normalScale: new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE) }; };
  // weathered concrete: pour bands, stains running down, rust streaks from the bolts, a weed / barnacle band (v 0 = bottom)
  const concrete = (base, weed) => tex('c' + base, 512, 1024, (x, hx, w, h) => { const r = K.rng(11); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 120, [sh(base, 0.88), sh(base, 1.08), sh(base, 0.95)], 0.08, 0.16, 20, 120);
    for (let v = 60; v < h; v += 92) { x.fillStyle = 'rgba(30,30,36,.16)'; x.fillRect(0, v, w, 4); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, v, w, 4); }
    for (let i = 0; i < 60; i++) { const u = r() * w, v0 = r() * h * 0.8, L = 80 + r() * 300, g = x.createLinearGradient(0, v0, 0, v0 + L), c = r() < 0.4 ? '150,80,40' : '40,40,44'; g.addColorStop(0, `rgba(${c},${0.2 + r() * 0.2})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(u, v0, 3 + r() * 8, L); }
    for (let i = 0; i < 14; i++) { const u = r() * w, v = 100 + r() * (h - 260); x.fillStyle = '#2a2c30'; x.fillRect(u, v, 22, 26); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 3; x.strokeRect(u, v, 22, 26); hx.fillStyle = '#303030'; hx.fillRect(u, v, 22, 26); }
    if (weed) { const g = x.createLinearGradient(0, h, 0, h - 170); g.addColorStop(0, '#2a3a22'); g.addColorStop(0.55, '#4a5a2a'); g.addColorStop(1, 'rgba(90,100,60,0)'); x.fillStyle = g; x.fillRect(0, h - 170, w, 170);
      for (let i = 0; i < 400; i++) { x.fillStyle = r() < 0.5 ? 'rgba(230,226,210,.6)' : 'rgba(40,50,30,.6)'; x.beginPath(); x.arc(r() * w, h - r() * 120, 2 + r() * 3, 0, TAU); x.fill(); } }
  }, { strength: 2 });
  const plates = (base, seed) => tex('p' + base, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 70, [sh(base, 0.86), sh(base, 1.1), '#8a5a3a'], 0.06, 0.14, 20, 90);
    x.strokeStyle = 'rgba(20,20,26,.45)'; x.lineWidth = 3; hx.strokeStyle = '#404040'; hx.lineWidth = 6;
    for (let u = 0; u <= w; u += w / 4) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.stroke(); }
    for (let v = 0; v <= h; v += h / 2) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); hx.beginPath(); hx.moveTo(0, v); hx.lineTo(w, v); hx.stroke(); }
    x.fillStyle = 'rgba(30,30,30,.5)'; hx.fillStyle = '#c0c0c0'; for (let u = 8; u < w; u += 32) for (const v of [8, h / 2 - 8, h / 2 + 8, h - 8]) { x.beginPath(); x.arc(u, v, 3, 0, TAU); x.fill(); hx.beginPath(); hx.arc(u, v, 4, 0, TAU); hx.fill(); }
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(150,80,40,${0.15 + r() * 0.2})`; x.beginPath(); x.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, TAU); x.fill(); } });
  const painted = (base, seed, o = {}) => tex('w' + base + seed, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 50, [sh(base, 0.9), sh(base, 1.06)], 0.06, 0.12, 20, 90);
    if (o.rivets) { x.fillStyle = 'rgba(0,0,0,.25)'; for (let v = 20; v < h; v += 128) for (let u = 10; u < w; u += 28) { x.beginPath(); x.arc(u, v, 3, 0, TAU); x.fill(); } }
    for (let i = 0; i < 30; i++) { const u = r() * w, v0 = r() * h, L = 40 + r() * 140, g = x.createLinearGradient(0, v0, 0, v0 + L); g.addColorStop(0, 'rgba(150,80,40,.35)'); g.addColorStop(1, 'rgba(150,80,40,0)'); x.fillStyle = g; x.fillRect(u, v0, 3 + r() * 5, L); } });
  const panel = tex('panel', 512, 512, (x, hx, w, h) => { const r = K.rng(5), base = '#9a6a42'; x.fillStyle = base; x.fillRect(0, 0, w, h); for (let u = 0; u < w; u += w / 4) { K.blotch(x, w, h, r, 10, [sh(base, 0.9), sh(base, 1.1)], 0.05, 0.1, 20, 60); x.fillStyle = 'rgba(40,20,10,.35)'; x.fillRect(u, 0, 4, h); hx.fillStyle = '#505050'; hx.fillRect(u, 0, 4, h); }
    for (let i = 0; i < 200; i++) { x.strokeStyle = `rgba(60,30,10,${0.06 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; const u = r() * w; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 10, h / 3, u - 10, h * 2 / 3, u, h); x.stroke(); }
    x.fillStyle = 'rgba(40,20,10,.4)'; x.fillRect(0, h * 0.5, w, 6); hx.fillStyle = '#c0c0c0'; hx.fillRect(0, h * 0.5 - 3, w, 4); });
  return {
    conc: S({ ...concrete('#a4a29a', true), roughness: 0.92 }), concD: S({ ...concrete('#8e8c86', false), roughness: 0.92 }),
    deck: S({ ...plates('#6e6a64', 3), roughness: 0.8 }), rust: S({ ...plates('#8a5034', 9), roughness: 0.85 }), girder: S({ ...painted('#5a5a5e', 4, { rivets: true }), roughness: 0.8 }),
    hut: S({ ...painted('#d8d6cc', 7), roughness: 0.8 }), hutB: S({ ...painted('#8aa0a8', 8), roughness: 0.8 }), roof: S({ ...plates('#4a4c52', 12), roughness: 0.85 }),
    rail: S({ color: '#e6e2d8', roughness: 0.6 }), railR: S({ color: '#b84a2a', roughness: 0.6 }), steel: S({ color: '#6a6e74', roughness: 0.45, metalness: 0.5 }), black: S({ color: '#1e1e22', roughness: 0.5 }),
    chrome: S({ color: '#d8dce2', roughness: 0.22, metalness: 0.85 }), brass: S({ color: '#d8a84a', roughness: 0.35, metalness: 0.6 }), glass: S({ color: '#3a4e62', roughness: 0.1, metalness: 0.3, emissive: '#1a2a3a', emissiveIntensity: 0.4 }),
    rope: S({ ...K.ropeTex(T, { base: '#c8a870' }), roughness: 0.9 }), wood: S({ ...K.planks(T, { base: '#a87a4e', n: 4, seed: 6 }), roughness: 0.8 }), woodD: S({ color: '#6a4228', roughness: 0.7 }),
    red: S({ color: '#c8302a', roughness: 0.6 }), white: S({ color: '#f2f0ea', roughness: 0.6 }), orange: S({ color: '#e8642a', roughness: 0.6 }), yellow: S({ color: '#f2c41e', roughness: 0.6 }), navy: S({ color: '#223a5e', roughness: 0.6 }),
    tyre: S({ color: '#22201e', roughness: 0.9 }), panel: S({ ...panel, roughness: 0.7 }), cream: S({ color: '#efe4cc', roughness: 0.8 }), green: S({ color: '#4a6a4a', roughness: 0.8 }),
    gull: S({ color: '#f6f6f2', roughness: 0.6, side: T.DoubleSide }), gullG: S({ color: '#9aa0a8', roughness: 0.6, side: T.DoubleSide }) }; }); }

// ================================================================ THE SEA ============================================
function axisOff(near, cell, far) { const a = []; for (let x = -near; x <= near + 1e-3; x += cell) a.push(+x.toFixed(3)); let st = cell, x = near; const out = []; while (x < far) { st *= 1.15; x += st; out.push(x); } return [...out.slice().reverse().map(v => -v), ...a, ...out]; }
function crestK(x, z, t, amp) { const a = seaH(x, z, t, 1) / 1.6; return sstep(0.25, 0.75, a); }
export function seaMesh(T, o = {}) { const AX = axisOff(o.near ?? 48, o.cell ?? 0.8, o.far ?? 1600), n = AX.length, pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), idx = [];
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
  const nrm = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const cx = r() * w, cy = r() * h, rr = 6 + r() * 26; const gg = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); gg.addColorStop(0, `rgba(255,255,255,${0.1 + r() * 0.2})`); gg.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = gg; hx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); } }).normalMap;
  nrm.wrapS = nrm.wrapT = T.RepeatWrapping;
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0, normalMap: nrm, normalScale: new T.Vector2(0.6, 0.6), envMapIntensity: 0.55 });
  const mesh = new T.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = false; mesh.frustumCulled = false; mesh.userData.inkClass = 'occluder'; mesh.userData.noCheck = true; mesh.userData.noFit = true; mesh.userData.keep = true; mesh.userData.wade = true; mesh.name = 'sea water';
  const CT = new T.Color(o.deep ?? '#1f3a48'), CM = new T.Color(o.mid ?? '#35606c'), CC = new T.Color(o.crest ?? '#7fa2a4'), CF = new T.Color('#f2f6f2'), c = new T.Color();
  mesh.userData.update = (t, cx, cz, s = {}) => { const amp = s.amp ?? SEA_AMP, foam = s.foam || [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * n + i; uv[q * 2] = (cx + AX[i]) / 7; uv[q * 2 + 1] = (cz + AX[j]) / 7; } g.attributes.uv.needsUpdate = true;
    nrm.offset.set(t * 0.012, -t * 0.02);
    for (let j = 0; j < n; j++) { const z = cz + AX[j], dz = Math.abs((AX[Math.min(n - 1, j + 1)] - AX[Math.max(0, j - 1)]) / 2);
      for (let i = 0; i < n; i++) { const x = cx + AX[i], dx = Math.abs((AX[Math.min(n - 1, i + 1)] - AX[Math.max(0, i - 1)]) / 2), lod = Math.max(dx, dz), q = j * n + i;
        const y = seaH(x, z, t, amp, lod); pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z;
        const hn = clamp((y / Math.max(0.2, amp * 1.6) + 0.55) / 1.4); c.copy(CT).lerp(CM, sstep(0.05, 0.5, hn)).lerp(CC, sstep(0.55, 1.0, hn));
        if (lod < 3) { const nz = vnoise(x * 0.45 + t * 0.35, z * 0.45 - t * 0.2), nz2 = vnoise(x * 1.3 - t * 0.5, z * 1.3 + 11), ck = crestK(x, z, t);
          c.lerp(CF, clamp(sstep(0.55, 0.85, ck) * sstep(0.45, 0.7, nz * 0.7 + nz2 * 0.45) * 0.85 + sstep(0.78, 0.86, nz2) * 0.12)); }
        for (const f of foam) { const d = Math.hypot(x - f.x, z - f.z) / f.r; if (d < 1.8) { const ring = sstep(1.8, 1.0, d) * (0.55 + 0.45 * vnoise(Math.atan2(z - f.z, x - f.x) * 3 + t * 2, d * 4 - t * 3)); c.lerp(CF, clamp(ring * (f.k ?? 1))); } }
        col[q * 3] = c.r; col[q * 3 + 1] = c.g; col[q * 3 + 2] = c.b; } }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); };
  return mesh; }

// gulls: a body and two flapping wings each; circle(t) places them (pure)
function gulls(T, root, r, n, area) { const M = mats(T), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.12, 0.7, 0.05, 0.05, 0, 0, 0.16], 3)); wg.computeVertexNormals();
  const bg = new T.SphereGeometry(0.13, 8, 6); bg.scale(1, 0.8, 2.4); const list = [];
  for (let i = 0; i < n; i++) { const g = new T.Group(); const b = new T.Mesh(bg, M.gull); g.add(b); const wl = new T.Mesh(wg, M.gullG), wr = new T.Mesh(wg, M.gullG); wr.scale.x = -1; g.add(wl, wr);
    g.traverse(q => { q.userData.keep = q.userData.noCheck = q.userData.noFit = true; q.castShadow = false; }); root.add(g);
    list.push({ g, wl, wr, cx: area[0] + (r() - 0.5) * area[2], cz: area[1] + (r() - 0.5) * area[3], R: 6 + r() * 12, y: area[4] + r() * area[5], w: (r() < 0.5 ? -1 : 1) * (0.22 + r() * 0.2), ph: r() * TAU, s: 1.3 + r() * 0.5 }); }
  return (t) => { for (const G of list) { const a = t * G.w + G.ph; G.g.position.set(G.cx + Math.cos(a) * G.R, G.y + Math.sin(t * 0.7 + G.ph) * 0.8, G.cz + Math.sin(a) * G.R); G.g.rotation.set(0, -a + (G.w > 0 ? 0 : Math.PI), Math.sin(a) * 0.2 * Math.sign(G.w));
    const fl = Math.sin(t * 7 + G.ph * 3) * 0.6; G.wl.rotation.z = fl; G.wr.rotation.z = -fl; G.g.scale.setScalar(G.s); } }; }

// ================================================================ THE FLAG ===========================================
function sealandCanvas(w = 512, h = 320) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const band = h * 0.2; x.fillStyle = '#d8202a'; x.fillRect(0, 0, w, h); x.fillStyle = '#18161a'; x.beginPath(); x.moveTo(w, 0); x.lineTo(w, h); x.lineTo(0, h); x.closePath(); x.fill();
  x.strokeStyle = '#f6f2ea'; x.lineWidth = band; x.beginPath(); x.moveTo(-10, h + 6); x.lineTo(w + 10, -6); x.stroke();
  for (let i = 0; i < 7; i++) { const cx = (i + 0.5) * w / 7, g = x.createLinearGradient(cx - w / 14, 0, cx + w / 14, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - w / 14, 0, w / 7, h); }
  x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, w * 0.03, h); return c; }
export function sealandTex(T) { return cache(T, 'sealandTex', () => { const t = new T.CanvasTexture(sealandCanvas()); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }); }
export function sealandFlag(T, o = {}) { const F = makeFlag(T, { kind: 'white', w: o.w ?? 3, h: o.h ?? 1.85, seg: [24, 12], halyard: o.halyard ?? 5.2, seed: 3, ...o }); F.material.map = sealandTex(T); F.material.needsUpdate = true; F.root.name = 'flag-sealand';
  F.mesh.userData.noCheck = true; F.raise = (k, t) => { const q = clamp(k); F.setHoist(q); F.droop = 0.85 * (1 - sstep(0.12, 0.98, q)); F.wind = o.wind ?? 1.1; F.update(t); }; F.raise(1, 0); return F; }

// ================================================================ THE FORT ===========================================
function railing(T, k, M, pts, o = {}) { const post = o.post ?? 1.5, h = o.h ?? 1.1, r = 0.035, mat = o.mat || M.rail;
  for (let i = 0; i + 1 < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / post)), yaw = Math.atan2(x1 - x0, z1 - z0);
    for (let j = 0; j <= n; j++) { if (j === n && i + 2 < pts.length) continue; const x = lerp(x0, x1, j / n), z = lerp(z0, z1, j / n); k.cyl(r, r, h, mat, x, o.y + h / 2, z, { seg: 8 }); }
    for (const y of [h * 0.5, h]) { const m = k.cyl(r * 0.85, r * 0.85, L, mat, (x0 + x1) / 2, o.y + y, (z0 + z1) / 2, { seg: 8 }); m.rotation.set(Math.PI / 2, 0, 0); m.rotation.y = 0; m.rotateOnWorldAxis(new T.Vector3(0, 1, 0), yaw); } } }
function hutWindow(k, M, x, y, z, w, h, ry = 0) { const g = k.group(x, y, z, ry); const kk = makeKit(T0, g); kk.box(w + 0.16, h + 0.16, 0.08, M.white, 0, 0, 0, { r: 0.02 }); kk.box(w, h, 0.06, M.glass, 0, 0, 0.03, { r: 0.01 }); kk.box(0.05, h, 0.04, M.white, 0, 0, 0.07, { r: 0 }); return g; }
export async function seaFort(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'seaFort'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 60), skip = [];
  const SEA = seaMesh(T, {}); root.add(SEA); skip.push(SEA);
  const FAR = new T.Mesh(new T.RingGeometry(1500, 8000, 64, 1).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#2a4654', roughness: 0.5 })); FAR.position.y = -0.4; FAR.userData.keep = FAR.userData.noFit = FAR.userData.noCheck = true; FAR.userData.inkClass = 'occluder'; root.add(FAR); skip.push(FAR);
  // the English coast: a long low grey-green strip with soft hills (a thin line on the horizon)
  { const g = new T.PlaneGeometry(9000, 500, 180, 6); g.rotateX(-Math.PI / 2); g.translate(0, 0, -2850); const P = g.attributes.position, cl = new Float32Array(P.count * 3), cc = new T.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = -2600 - z, y = d < 0 ? -4 : Math.min(8, d * 0.15) + 22 * vnoise(x * 0.004, 3) * sstep(20, 200, d); P.setY(i, y); cc.set(d < 14 ? '#c8bc98' : vnoise(x * 0.01, z * 0.01) > 0.5 ? '#6f8a62' : '#5a7a56'); cl.set([cc.r, cc.g, cc.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(cl, 3)); const land = new T.Mesh(g.toNonIndexed(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true })); land.geometry.computeVertexNormals();
    land.userData.keep = land.userData.noCheck = land.userData.noFit = true; land.userData.inkClass = 'silhouette'; root.add(land); }
  // ---- the two legs
  for (const sx of [-1, 1]) { const lg = new T.CylinderGeometry(LEG_R, LEG_R * 1.04, DECK_Y + 7, 40, 1, true); const m = k.mesh(lg, M.conc, sx * LEG_X, (DECK_Y - 8.4) / 2 - 1, 0, { ink: 'box' }); m.material.side = T.FrontSide;
    k.cyl(LEG_R * 1.06, LEG_R * 1.06, 0.6, M.concD, sx * LEG_X, DECK_Y - 1.9, 0, { seg: 40 });   // a collar under the deck
    for (const y of [4, 9, 14]) k.cyl(LEG_R * 1.015, LEG_R * 1.015, 0.25, M.concD, sx * LEG_X, y, 0, { seg: 40 }); }
  // ladder up the +x leg (+z side): two stiles and rungs, solid
  { const lx = LEG_X - 1.1, lz = LEG_R + 0.12; for (const dx of [-0.25, 0.25]) k.box(0.06, DECK_Y - 0.6, 0.06, M.railR, lx + dx, (DECK_Y - 0.6) / 2 + 0.2, lz + 0.02, { r: 0 }); for (let y = 0.6; y < DECK_Y - 0.4; y += 0.38) k.box(0.5, 0.04, 0.04, M.railR, lx, y, lz + 0.02, { r: 0 }); }
  // ---- girders and the deck slab
  for (const z of [-5.5, 0, 5.5]) k.box(DECK_W - 1, 1.2, 0.5, M.girder, 0, DECK_Y - 1.5, z, { r: 0.02 });
  for (const x of [-14, -4, 4, 14]) k.box(0.5, 1.0, DECK_D - 1, M.girder, x, DECK_Y - 1.4, 0, { r: 0.02 });
  const DK = k.box(DECK_W, 0.9, DECK_D, M.deck, 0, DECK_Y - 0.45, 0, { r: 0.05 }); DK.name = 'fort deck';
  k.box(DECK_W + 0.1, 0.28, DECK_D + 0.1, M.rust, 0, DECK_Y - 0.78, 0, { r: 0.03 });
  // ---- railings round the edge (a gap at the crane on the +z edge, x 1.6..4.4)
  const ex = DECK_W / 2 - 0.3, ez = DECK_D / 2 - 0.3;
  railing(T, k, M, [[-4.2, ez], [-ex, ez], [-ex, -ez], [ex, -ez], [ex, ez], [4.4, ez]], { y: DECK_Y }); railing(T, k, M, [[0.4, ez], [1.6, ez]], { y: DECK_Y });   // gaps: the flag (x -4.2..0.4) and the crane
  // ---- huts
  k.box(7, 3.0, 5, M.hut, -10.5, DECK_Y + 1.5, -4, { r: 0.04 }); k.box(7.3, 0.25, 5.3, M.roof, -10.5, DECK_Y + 3.1, -4, { r: 0.03 });
  k.box(4, 2.6, 3.6, M.hut, -11.5, DECK_Y + 4.5, -4.4, { r: 0.04 }); k.box(4.3, 0.22, 3.9, M.roof, -11.5, DECK_Y + 5.9, -4.4, { r: 0.03 });
  for (const x of [-13, -10.6, -8.2]) hutWindow(k, M, x, DECK_Y + 1.8, -1.48, 1.0, 0.8); hutWindow(k, M, -12.3, DECK_Y + 4.7, -2.58, 0.9, 0.7); hutWindow(k, M, -10.6, DECK_Y + 4.7, -2.58, 0.9, 0.7);
  k.box(0.9, 2.0, 0.08, M.navy, -7.6, DECK_Y + 1.0, -1.47, { r: 0.02 }); k.sph(0.05, M.brass, -7.3, DECK_Y + 1.0, -1.4);
  railing(T, k, M, [[-14, -2.5], [-14, -6.3], [-9.3, -6.3], [-9.3, -2.5]], { y: DECK_Y + 6.0, h: 0.8, post: 1.2 });
  k.box(3.2, 2.4, 3, M.hutB, 11.6, DECK_Y + 1.2, -4.6, { r: 0.04 }); k.box(3.5, 0.2, 3.3, M.roof, 11.6, DECK_Y + 2.5, -4.6, { r: 0.03 }); k.box(0.85, 1.9, 0.08, M.white, 11.0, DECK_Y + 0.95, -3.07, { r: 0.02 }); hutWindow(k, M, 12.4, DECK_Y + 1.4, -3.07, 0.7, 0.6);
  // lifebuoy on the hut wall, barrels, crates, rope coils, a water tank, a gun ring with no gun
  const lb = await A.loadModel('lifebuoy', {}).catch(() => null); if (lb) { lb.position.set(-6.4, DECK_Y + 1.5, -1.42); lb.scale.setScalar(0.9); root.add(lb); keepAll(lb); noChk(lb); }
  for (const [x, z, ry] of [[-6.4, -5.8, 0.3], [-5.6, -6.1, 1.1], [-6.0, -5.1, 2], [13.6, 1.2, 0.4]]) k.prop('barrel', root, x, DECK_Y, z, ry);
  for (const [x, z, ry] of [[6.2, -5.8, 0.2], [7.3, -6.0, 0.9], [6.7, -5.9, 0.5]]) { const c = PR.crate(T, {}); c.position.set(x, DECK_Y + (x === 6.7 ? 0.7 : 0), z); c.rotation.y = ry; root.add(c); }
  for (const [x, z] of [[-3.5, -6.2], [9.2, 5.9]]) { const c = PR.ropeCoil(T, {}); c.position.set(x, DECK_Y, z); root.add(c); }
  k.cyl(1.3, 1.3, 2.2, M.hutB, 1.5, DECK_Y + 1.1, -5.4, { seg: 24 }); k.cyl(1.32, 1.32, 0.12, M.steel, 1.5, DECK_Y + 2.25, -5.4, { seg: 24 });
  k.mesh(new T.TorusGeometry(1.9, 0.28, 8, 32), M.concD, 7, DECK_Y + 0.25, -1, { rot: [Math.PI / 2, 0, 0], ink: 'none' }); k.cyl(0.35, 0.45, 0.5, M.steel, 7, DECK_Y + 0.25, -1, { seg: 14 });
  // ---- the radio mast at +x: one tall tube with cross arms and insulators (solid, no lattice)
  k.cyl(0.14, 0.2, 13, M.rail, 13.2, DECK_Y + 6.5, 4.6, { seg: 12 }); for (const y of [8, 11.5]) { const a = k.cyl(0.05, 0.05, 3.2, M.rail, 13.2, DECK_Y + y, 4.6, { seg: 8 }); a.rotation.z = Math.PI / 2; for (const dx of [-1.5, 1.5]) k.sph(0.12, M.red, 13.2 + dx, DECK_Y + y, 4.6, { seg: 10 }); }
  k.sph(0.2, M.red, 13.2, DECK_Y + 13.1, 4.6, { seg: 10 });
  // ---- flagpole
  const POLE = V(-2.2, DECK_Y, 5.7); k.cyl(0.07, 0.09, 4.7, M.rail, POLE.x, DECK_Y + 2.35, POLE.z, { seg: 12 }); k.sph(0.13, M.brass, POLE.x, DECK_Y + 4.75, POLE.z, { seg: 12 }); k.cyl(0.32, 0.4, 0.3, M.concD, POLE.x, DECK_Y + 0.15, POLE.z, { seg: 16 });
  k.cyl(0.012, 0.012, 4.2, M.cream, POLE.x + 0.1, DECK_Y + 2.7, POLE.z, { seg: 5, cast: false });   // the halyard
  k.cyl(0.03, 0.03, 0.18, M.steel, POLE.x + 0.1, DECK_Y + 1.25, POLE.z + 0.05, { seg: 6, rot: [Math.PI / 2, 0, 0] });   // cleat
  const flag = sealandFlag(T, { w: 2.1, h: 1.3, halyard: 3.1 }); flag.root.position.set(POLE.x + 0.08, DECK_Y + 4.55, POLE.z); flag.root.rotation.y = -0.4; root.add(flag.root); keepAll(flag.root); skip.length;
  // ---- the derrick crane at the +z edge: post, a boom out over the sea, a pulley; the rope and the bosun's chair hang from the tip
  const CR = V(3, DECK_Y, DECK_D / 2 - 0.9), TIP = V(3, DECK_Y + 6.2, DECK_D / 2 + 4.6);
  k.cyl(0.28, 0.34, 5.2, M.railR, CR.x, DECK_Y + 2.6, CR.z, { seg: 14 }); k.box(1.4, 0.6, 1.4, M.girder, CR.x, DECK_Y + 0.3, CR.z, { r: 0.03 });
  { const a = V(CR.x, DECK_Y + 1.4, CR.z), d = TIP.clone().sub(a), L = d.length(); const b = k.cyl(0.16, 0.12, L, M.railR, (a.x + TIP.x) / 2, (a.y + TIP.y) / 2, (a.z + TIP.z) / 2, { seg: 12 }); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    const top = V(CR.x, DECK_Y + 5.2, CR.z), d2 = TIP.clone().sub(top), L2 = d2.length(); const st = k.cyl(0.03, 0.03, L2, M.steel, (top.x + TIP.x) / 2, (top.y + TIP.y) / 2, (top.z + TIP.z) / 2, { seg: 6 }); st.quaternion.setFromUnitVectors(V(0, 1, 0), d2.normalize()); }
  k.cyl(0.22, 0.22, 0.12, M.steel, TIP.x, TIP.y - 0.15, TIP.z, { seg: 16, rot: [0, 0, Math.PI / 2] });
  // winch drum by the post
  k.cyl(0.32, 0.32, 0.8, M.steel, CR.x - 1.3, DECK_Y + 0.55, CR.z - 0.6, { seg: 16, rot: [0, 0, Math.PI / 2] }); k.box(0.2, 0.9, 0.9, M.girder, CR.x - 1.8, DECK_Y + 0.45, CR.z - 0.6, { r: 0.02 }); k.box(0.2, 0.9, 0.9, M.girder, CR.x - 0.8, DECK_Y + 0.45, CR.z - 0.6, { r: 0.02 });
  // rope (one solid cylinder, scaled per frame) and the chair (kept as a group)
  const ROPE = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1, 6), M.rope); ROPE.geometry.translate(0, -0.5, 0); ROPE.position.copy(TIP).add(V(0, -0.2, 0)); ROPE.userData.keep = true; ROPE.userData.noCheck = true; ROPE.castShadow = true; root.add(ROPE);
  const chair = bosunChair(T); root.add(chair);
  // ---- gulls (flying round the fort) and three on the hut roof
  const gullU = gulls(T, root, r, 12, [0, 0, 60, 40, DECK_Y + 4, 14]);
  for (const [x, z, ry] of [[-12.6, -3.2, 0.4], [-10.4, -5.8, 2.4], [11.0, -4.0, -0.6]]) { const g = new T.Group(); const b = new T.Mesh(new T.SphereGeometry(0.15, 8, 6), M.gull); b.scale.set(1, 0.9, 1.9); b.position.y = 0.18; g.add(b);
    const hd = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), M.gull); hd.position.set(0, 0.34, 0.22); g.add(hd); const bk = new T.Mesh(new T.ConeGeometry(0.025, 0.1, 6), M.yellow); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.33, 0.33); g.add(bk);
    const w = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), M.gullG); w.scale.set(1.15, 0.5, 1.7); w.position.y = 0.24; g.add(w); g.position.set(x, x < -11 ? DECK_Y + 6.01 : DECK_Y + 2.6 + (x < 0 ? 0.5 : 0), z); g.rotation.y = ry; noChk(g); root.add(g); }
  // ---- the pirate radio ship at anchor, nearer the coast
  const SHIP = await radioShip(T); SHIP.position.set(-30, 0, -700); root.add(SHIP); keepAll(SHIP);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const legs = [V(-LEG_X, 0, 0), V(LEG_X, 0, 0)], inv = new T.Matrix4(), lc = V(0, 0, 0);
  const setChair = (h, t, o2 = {}) => { const sw = o2.sway ?? 0.04, ang = sw * Math.sin(t * 1.3), twist = (o2.twist ?? 0.25) * Math.sin(t * 0.7); const L = TIP.y - 0.3 - (h + CHAIR_RING);
    chair.position.set(TIP.x + Math.sin(ang) * L, h, TIP.z + (o2.dz ?? 0)); chair.rotation.set(0, (o2.yaw ?? 0) + twist, ang * 0.6); ROPE.scale.set(1, Math.max(0.05, L), 1); ROPE.position.set(TIP.x, TIP.y - 0.3, TIP.z + (o2.dz ?? 0)); ROPE.rotation.set(0, 0, ang);
    chair.updateMatrixWorld(true); chair.userData.seat = chair.localToWorld(chair.userData.seatL.clone()); };
  root.userData = { kind: 'seaFort', skipTone: skip, fog: o.fog || ['#c2d0da', 260, 3400], cam: null, sea: SEA, flag, chair, rope: ROPE, setChair, seaY: (x, z, t) => seaY(x, z, t),
    marks: { deck: V(0, DECK_Y, 0), pole: POLE.clone(), roy: V(POLE.x + 0.85, DECK_Y, POLE.z + 0.55), crane: CR.clone(), tip: TIP.clone(), chairDeck: V(3, DECK_Y, DECK_D / 2 - 0.6), boatSpot: V(TIP.x, 0, TIP.z + 0.4),
      legL: legs[0], legR: legs[1], table: V(-6.2, DECK_Y, 2.4), rail: V(8.6, DECK_Y, DECK_D / 2 - 1.0), buoy: V(26, 0, 40), ship: SHIP.position.clone(), coast: V(0, 0, -2600) },
    update(t, s = {}) { const cam = root.userData.cam; root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); if (cam) lc.copy(cam.position).applyMatrix4(inv); else lc.set(0, 20, 60);
      const cx = Math.round(lc.x / 0.8) * 0.8, cz = Math.round(lc.z / 0.8) * 0.8; FAR.position.set(cx, -0.4, cz);
      const F = (v) => (typeof v === 'function' ? v(t) : v);
      SEA.userData.update(t, cx, cz, { amp: s.amp, foam: [...legs.map(l => ({ x: l.x, z: l.z, r: LEG_R * 1.1, k: 0.9 })), ...(F(s.wake) || [])] });
      gullU(t); SHIP.userData.bob(t); flag.raise(1, t); setChair(DECK_Y - 0.6, t, { sway: 0, twist: 0 }); } };
  root.userData.update(0, {});
  return root; }

// the bosun's chair: a plank seat with a low back board, four ropes to a ring 1.25 m above it (origin at the seat's underside centre)
export const CHAIR_RING = 2.35;
export function bosunChair(T) { const M = mats(T), g = new T.Group(); g.name = 'bosun chair'; const k = makeKit(T, g);
  k.box(0.7, 0.06, 0.34, M.wood, 0, 0.03, 0, { r: 0.01 }); k.box(0.7, 0.32, 0.05, M.wood, 0, 0.2, -0.17, { r: 0.01 });
  // ropes run straight up from the seat ends to a spreader bar over the sitter's head (clear of a 0.6 m wide head), then to the ring
  for (const x of [-0.37, 0.37]) for (const z of [-0.13, 0.13]) { const m = k.cyl(0.014, 0.014, 1.95, M.rope, x, 0.04 + 0.975, z, { seg: 5 }); m.userData.noCheck = true; }
  k.box(0.86, 0.06, 0.06, M.woodD, 0, 2.0, 0, { r: 0.01 }); const top = new T.Vector3(0, CHAIR_RING, 0);
  for (const x of [-0.37, 0.37]) { const a = new T.Vector3(x, 2.02, 0), d = top.clone().sub(a), L = d.length(); const m = k.cyl(0.014, 0.014, L, M.rope, (a.x + top.x) / 2, (a.y + top.y) / 2, 0, { seg: 5 }); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); m.userData.noCheck = true; }
  k.mesh(new T.TorusGeometry(0.07, 0.02, 6, 14), M.steel, 0, CHAIR_RING + 0.02, 0, { ink: 'none' });
  g.traverse(q => { q.userData.keep = true; }); g.userData.seatL = new T.Vector3(0, 0.06, 0.02); return g; }

// ================================================================ BOATS ==============================================
export async function radioShip(T) { const M = mats(T), g = new T.Group(); g.name = 'radioShip'; const k = makeKit(T, g);
  const m = await A.loadModel('fishing_boat', {}).catch(() => null); const inner = new T.Group(); g.add(inner);
  if (m) { m.position.y = -1.1; inner.add(m); } else { k.box(14, 3, 3.8, M.hutB, 0, 0.5, 0, { p: inner }); }
  const kk = makeKit(T, inner); kk.cyl(0.12, 0.16, 18, M.rail, -1.5, 12, 0, { seg: 10 }); for (const y of [9, 14, 19]) { const a = kk.cyl(0.04, 0.04, 2.6, M.rail, -1.5, y, 0, { seg: 6 }); a.rotation.x = Math.PI / 2; }
  kk.sph(0.18, M.red, -1.5, 21.1, 0, { seg: 10 });
  inner.traverse(q => { q.userData.noCheck = true; });
  g.userData.bob = (t) => { inner.position.y = seaY(g.position.x, g.position.z, t) * 0.5; inner.rotation.set(0.03 * Math.sin(t * 0.8), 0, 0.02 * Math.sin(t * 0.6 + 1)); };
  return g; }
// a small buoy-tender work boat (bow +x, waterline 0): hull extruded from a plan shape and tapered under water
export function workBoat(T) { const M = mats(T), g = new T.Group(); g.name = 'workBoat'; const inner = new T.Group(); g.add(inner); const k = makeKit(T, inner);
  const L = 7.5, B = 2.6, sp = new T.Shape(); sp.moveTo(-L / 2, -B / 2 * 0.9); sp.lineTo(L * 0.18, -B / 2); sp.quadraticCurveTo(L * 0.42, -B / 2 * 0.8, L / 2, 0); sp.quadraticCurveTo(L * 0.42, B / 2 * 0.8, L * 0.18, B / 2); sp.lineTo(-L / 2, B / 2 * 0.9); sp.closePath();
  const hg = new T.ExtrudeGeometry(sp, { depth: 1.6, bevelEnabled: false, curveSegments: 12 }); hg.rotateX(Math.PI / 2); hg.translate(0, BOAT_DECK + 0.3, 0); const P = hg.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < 0) { const q = 0.55; P.setX(i, P.getX(i) * (P.getX(i) > 0 ? 0.8 : 0.95)); P.setZ(i, P.getZ(i) * q); } } hg.computeVertexNormals();
  // open-topped hull: keep only the side walls (the caps would sit 30 cm above the deck and swallow the crew's feet); bottom is under water
  const side = hg.groups.find(gr => gr.materialIndex === 1), hs = new T.BufferGeometry();
  for (const n of ['position', 'normal', 'uv']) { const at = hg.attributes[n]; hs.setAttribute(n, new T.BufferAttribute(at.array.slice(side.start * at.itemSize, (side.start + side.count) * at.itemSize), at.itemSize)); }
  const orangeD = M.orange.clone(); orangeD.side = T.DoubleSide;
  const hull = k.mesh(hs, orangeD, 0, 0, 0, { ink: 'box' }); hull.name = 'boat hull';
  const dk = new T.ShapeGeometry(sp); dk.rotateX(-Math.PI / 2); dk.scale(0.94, 1, 0.9); k.mesh(dk, M.wood, 0, BOAT_DECK, 0, { ink: 'none' });
  k.box(L * 0.98, 0.12, 0.08, M.white, -0.15, BOAT_DECK + 0.32, B / 2 * 0.92, { r: 0.02 }); k.box(L * 0.98, 0.12, 0.08, M.white, -0.15, BOAT_DECK + 0.32, -B / 2 * 0.92, { r: 0.02 });
  k.box(0.08, 0.12, B * 0.86, M.white, -L / 2 + 0.06, BOAT_DECK + 0.32, 0, { r: 0.02 }); k.box(L, 0.1, 0.06, M.navy, 0, 0.12, B / 2 * 0.95, { r: 0.01 }); k.box(L, 0.1, 0.06, M.navy, 0, 0.12, -B / 2 * 0.95, { r: 0.01 });
  // wheelhouse amidships-aft, windows, a little derrick at the bow, tyres along the side
  k.box(1.8, 1.6, 1.7, M.white, -1.2, BOAT_DECK + 0.8, 0, { r: 0.05 }); k.box(2.0, 0.12, 1.9, M.navy, -1.2, BOAT_DECK + 1.66, 0, { r: 0.03 });
  for (const z of [-0.86, 0.86]) k.box(1.2, 0.5, 0.04, M.glass, -1.1, BOAT_DECK + 1.15, z, { r: 0.01 }); k.box(0.04, 0.5, 1.2, M.glass, -0.29, BOAT_DECK + 1.15, 0, { r: 0.01 });
  k.cyl(0.05, 0.06, 1.5, M.steel, -1.6, BOAT_DECK + 2.4, 0, { seg: 8 }); k.sph(0.07, M.yellow, -1.6, BOAT_DECK + 3.2, 0, { seg: 8 });
  k.cyl(0.1, 0.12, 2.2, M.yellow, 1.8, BOAT_DECK + 1.1, 0, { seg: 10 }); { const b = k.cyl(0.07, 0.06, 2.2, M.yellow, 2.5, BOAT_DECK + 1.9, 0, { seg: 8 }); b.rotation.z = -1.0; }
  for (const x of [-2.6, -1.2, 0.2, 1.6]) for (const z of [-1, 1]) { const t = k.mesh(new T.TorusGeometry(0.2, 0.08, 8, 16), M.tyre, x, BOAT_DECK - 0.1, z * B / 2 * 0.98, { ink: 'none' }); }
  { const c = PR.ropeCoil(T, {}); c.position.set(0.9, BOAT_DECK, -0.6); inner.add(c); }
  inner.traverse(q => { if (q.isMesh) q.userData.noCheck = q.userData.noCheck || q.name === 'boat hull'; });
  g.userData.crew = [new T.Vector3(0.6, BOAT_DECK, 0.35), new T.Vector3(1.1, BOAT_DECK, -0.55)]; g.userData.inner = inner;
  // pose on the water: heave from the sea under it, a slow roll and pitch (all < 1 Hz)
  g.userData.float = (t, x, z, yaw = 0, o = {}) => { g.position.set(x, seaY(x, z, t) * 0.7, z); g.rotation.set(0, yaw, 0); inner.rotation.set(0.045 * Math.sin(t * 1.1 + 0.4) + (o.roll || 0), 0, 0.03 * Math.sin(t * 0.8) + (o.pitch || 0)); g.updateMatrixWorld(true); };
  return g; }
export async function buoy(T) { const m = await A.loadModel('sea_buoy', {}).catch(() => null); const g = new T.Group(); g.name = 'buoy'; const inner = new T.Group(); g.add(inner);
  if (m) { m.position.y = -1.2; inner.add(m); } else { const M = mats(T), k = makeKit(T, inner); k.cyl(0.5, 0.6, 1.2, M.red, 0, 0.2, 0, {}); k.cyl(0.08, 0.08, 1.6, M.steel, 0, 1.4, 0, {}); }
  noChk(g); g.userData.float = (t, x, z) => { g.position.set(x, seaY(x, z, t) * 0.8, z); inner.rotation.set(0.08 * Math.sin(t * 1.2), 0, 0.07 * Math.sin(t * 0.9 + 1)); g.updateMatrixWorld(true); }; return g; }

// ================================================================ THE RADIO ROOM =====================================
export const LIGHT_RADIO = { tone: { lit: [1.5, 1.32, 1.05], shade: [0.6, 0.48, 0.58], lift: [0.03, 0.025, 0.03], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.4 }, head: [1, 0.94, 0.86],
  env: { hemi: ['#ffe8c8', '#5a3a2a', 1.2], sun: ['#ffd8a0', 2.4], fill: 0.5, lamps: 1, envI: 0.4, fog: ['#3a2a22', 30, 120], exp: 1.0 } };
function recordTex(T, col) { return canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#141216'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,255,255,.07)'; for (let r = 40; r < w / 2; r += 5) { x.lineWidth = 1.5; x.beginPath(); x.arc(w / 2, h / 2, r, 0, TAU); x.stroke(); }
  x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, w * 0.38, -0.5, 0.2); x.stroke(); x.fillStyle = col; x.beginPath(); x.arc(w / 2, h / 2, 40, 0, TAU); x.fill(); x.fillStyle = '#fff6d8'; x.fillRect(w / 2 - 22, h / 2 - 16, 44, 8); x.fillStyle = '#141216'; x.beginPath(); x.arc(w / 2, h / 2, 4, 0, TAU); x.fill(); }); }
export function radioRoom(T) { const M = mats(T), root = new T.Group(); root.name = 'radioRoom'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const W = 5.2, D = 4.2, H = 2.5;
  k.box(W, 0.1, D + 2, S({ ...K.planks(T, { base: '#7a5a3a', n: 10, seed: 3 }), roughness: 0.8 }), 0, -0.05, 0.6, { r: 0 }).name = 'radio floor';
  k.box(W, H, 0.12, M.panel, 0, H / 2, -D / 2, { r: 0 }).name = 'radio wall'; for (const sx of [-1, 1]) k.box(0.12, H, D + 2, M.panel, sx * W / 2, H / 2, 0.6, { r: 0 }).name = 'radio wall';
  k.box(W, 0.12, D + 2, M.cream, 0, H, 0.6, { r: 0 }).name = 'radio ceiling'; for (const z of [-1.2, 0.2, 1.6]) k.box(W, 0.14, 0.16, M.woodD, 0, H - 0.12, z, { r: 0.01 });
  // porthole on the back wall (left): brass ring, glass, and the sea outside rocking (a canvas disc turned with t)
  const PH = V(-1.75, 1.62, -D / 2 + 0.07); k.mesh(new T.TorusGeometry(0.3, 0.06, 10, 28), M.brass, PH.x, PH.y, PH.z, { ink: 'none' }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.sph(0.025, M.brass, PH.x + Math.cos(a) * 0.38, PH.y + Math.sin(a) * 0.38, PH.z, { seg: 6 }); }
  const viewT = canvasTex(T, 256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8ab0d8'); g.addColorStop(0.48, '#d8e2ea'); g.addColorStop(0.5, '#4a6e7a'); g.addColorStop(1, '#2a4652'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#6f8a62'; x.fillRect(0, h * 0.47, w, h * 0.03); for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect((i * 37) % w, h * 0.55 + (i * 23) % (h * 0.4), 18, 2); } });
  viewT.center.set(0.5, 0.5); const view = new T.Mesh(new T.CircleGeometry(0.3, 28), new T.MeshBasicMaterial({ map: viewT, toneMapped: false, fog: false })); view.position.set(PH.x, PH.y, PH.z - 0.02); view.userData.keep = view.userData.noCheck = true; root.add(view); skip.push(view);
  // desk along the back wall: top y 0.78
  const DY = 0.78, DZ = -D / 2 + 0.5; k.box(3.4, 0.07, 0.9, M.woodD, 0.3, DY - 0.035, DZ, { r: 0.015 }).name = 'radio desk'; k.box(3.4, 0.72, 0.06, M.woodD, 0.3, 0.37, DZ + 0.42, { r: 0.01 }); for (const x of [-1.35, 1.95]) k.box(0.06, 0.72, 0.85, M.woodD, x, 0.37, DZ, { r: 0.01 });
  // two turntables with spinning records, a mixer with faders, a reel-to-reel, papers, a mug
  const decks = []; for (const [x, col] of [[-0.55, '#e8402e'], [1.15, '#2a7ae0']]) { k.box(0.5, 0.1, 0.42, S({ color: '#d8d0c0', roughness: 0.5 }), x, DY + 0.05, DZ, { r: 0.015 }); k.cyl(0.155, 0.155, 0.02, M.steel, x - 0.04, DY + 0.11, DZ, { seg: 28 });
    const rec = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.006, 32), [S({ color: '#141216' }), S({ map: recordTex(T, col), roughness: 0.3 }), S({ color: '#141216' })]); rec.position.set(x - 0.04, DY + 0.124, DZ); rec.userData.keep = true; rec.userData.noCheck = true; root.add(rec); decks.push(rec);
    const arm = k.box(0.24, 0.015, 0.015, M.chrome, x + 0.12, DY + 0.14, DZ + 0.1, { r: 0 }); arm.rotation.y = 0.7; k.cyl(0.02, 0.02, 0.05, M.chrome, x + 0.2, DY + 0.13, DZ + 0.16, { seg: 8 }); }
  k.box(0.5, 0.08, 0.38, M.black, 0.3, DY + 0.04, DZ + 0.02, { r: 0.015 }); const faders = []; for (let i = 0; i < 4; i++) { k.box(0.012, 0.005, 0.2, M.steel, 0.14 + i * 0.1, DY + 0.083, DZ + 0.04, { r: 0 }); const f = k.box(0.04, 0.03, 0.03, i % 2 ? M.red : M.white, 0.14 + i * 0.1, DY + 0.095, DZ + 0.04, { r: 0.005, keep: true }); faders.push(f); }
  for (let i = 0; i < 6; i++) k.cyl(0.018, 0.018, 0.025, M.white, 0.12 + (i % 3) * 0.12, DY + 0.09, DZ - 0.12 + Math.floor(i / 3) * 0.05, { seg: 8 });
  // VU meters panel on the wall above the mixer
  const vuT = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#f4e8c0'; x.fillRect(0, 0, w, h); x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h, h * 0.8, Math.PI * 1.2, Math.PI * 1.8); x.stroke(); x.strokeStyle = '#d8261c'; x.beginPath(); x.arc(w / 2, h, h * 0.8, Math.PI * 1.65, Math.PI * 1.8); x.stroke(); x.font = font(20); x.fillStyle = INK; x.fillText('VU', w / 2 - 14, h * 0.75); });
  const vus = []; for (const x of [0.05, 0.55]) { k.box(0.42, 0.26, 0.06, M.black, x, 1.45, -D / 2 + 0.1, { r: 0.02 }); const f = new T.Mesh(new T.PlaneGeometry(0.36, 0.18), S({ map: vuT, emissive: '#fff2c8', emissiveMap: vuT, emissiveIntensity: 0.5 })); f.position.set(x, 1.45, -D / 2 + 0.135); root.add(f); f.userData.keep = true;
    const n = new T.Mesh(new T.BoxGeometry(0.006, 0.15, 0.004), M.black); n.geometry.translate(0, 0.075, 0); n.position.set(x, 1.37, -D / 2 + 0.14); n.userData.keep = n.userData.noCheck = true; root.add(n); vus.push(n); }
  // reel-to-reel on the right of the desk
  k.box(0.6, 0.62, 0.22, S({ color: '#5a5a62', roughness: 0.5 }), 1.75, DY + 0.31, DZ - 0.18, { r: 0.02 }); const reels = []; for (const y of [0.18, 0.46]) { const rl = new T.Group(); rl.position.set(1.75, DY + y, DZ - 0.06); root.add(rl); rl.userData.keep = true; const kr = makeKit(T, rl);
    kr.cyl(0.12, 0.12, 0.015, M.chrome, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 24 }); kr.cyl(0.09, 0.09, 0.02, S({ color: '#4a3a2a' }), 0, 0, 0.005, { rot: [Math.PI / 2, 0, 0], seg: 24 }); for (let i = 0; i < 3; i++) { const sp = kr.box(0.02, 0.16, 0.01, M.chrome, 0, 0, 0.018, { r: 0 }); sp.rotation.z = i * TAU / 3; } reels.push(rl); }
  { const p = new T.Mesh(new T.PlaneGeometry(0.3, 0.4), S({ color: '#f4f0e4' })); p.rotation.set(-Math.PI / 2, 0, 0.3); p.position.set(-1.1, DY + 0.005, DZ + 0.15); root.add(p); p.userData.noCheck = true; }
  k.cyl(0.045, 0.04, 0.1, M.white, -1.15, DY + 0.05, DZ - 0.2, { seg: 14 });
  // the big chrome microphone on a desk boom, the capsule at about mouth height of a seated man
  const MIC = V(0.3, 1.32, DZ + 0.62); k.cyl(0.08, 0.1, 0.03, M.black, 0.3, DY + 0.015, DZ + 0.25, { seg: 16 }); k.cyl(0.015, 0.015, 0.4, M.chrome, 0.3, DY + 0.2, DZ + 0.25, { seg: 8 });
  { const a = V(0.3, DY + 0.4, DZ + 0.25), d = MIC.clone().add(V(0, -0.1, -0.06)).sub(a), L = d.length(); const b = k.cyl(0.012, 0.012, L, M.chrome, a.x + d.x / 2, a.y + d.y / 2, a.z + d.z / 2, { seg: 8 }); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); }
  k.cyl(0.06, 0.06, 0.16, M.chrome, MIC.x, MIC.y, MIC.z, { seg: 18 }); k.sph(0.06, M.chrome, MIC.x, MIC.y + 0.08, MIC.z, { seg: 14 }); k.sph(0.06, M.chrome, MIC.x, MIC.y - 0.08, MIC.z, { seg: 14 });
  k.cyl(0.062, 0.062, 0.05, S({ color: '#2a2a30', roughness: 0.6 }), MIC.x, MIC.y + 0.02, MIC.z, { seg: 18 });
  // ON AIR lamp over the desk
  const onT = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#ff3a2a'; x.fillRect(0, 0, w, h); x.font = font(110); x.fillStyle = '#fff4e8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ON AIR', w / 2, h / 2 + 6); });
  k.box(0.78, 0.28, 0.1, M.black, 0.3, 2.05, -D / 2 + 0.1, { r: 0.02 }); const onM = new T.MeshStandardMaterial({ map: onT, emissive: '#ffffff', emissiveMap: onT, emissiveIntensity: 0.2, roughness: 0.4, color: '#8a5a5a' }); const ON = new T.Mesh(new T.PlaneGeometry(0.7, 0.21), onM); ON.position.set(0.3, 2.05, -D / 2 + 0.155); ON.userData.keep = true; root.add(ON); skip.push(ON);
  const onL = new T.PointLight('#ff4a3a', 0, 3, 1.6); onL.position.set(0.3, 2.0, -D / 2 + 0.5); root.add(onL);
  // record shelves on the right wall, colourful sleeves; a poster frame; a life jacket on a hook
  for (let s2 = 0; s2 < 3; s2++) { const y = 0.5 + s2 * 0.55; k.box(0.34, 0.03, 1.6, M.woodD, W / 2 - 0.2, y, -0.6, { r: 0.005 }); const cols = ['#e8402e', '#ffd23a', '#2a7ae0', '#4ab04a', '#f08ac0', '#ff8a30', '#8a5ad8', '#f4f2ec'];
    for (let i = 0; i < 26; i++) k.box(0.31, 0.32, 0.022, S({ color: cols[(i * 5 + s2 * 3) % cols.length], roughness: 0.7 }), W / 2 - 0.2, y + 0.175, -1.36 + i * 0.06, { r: 0.002, ink: 'none' }); }
  const posterT = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8402e'; x.beginPath(); x.arc(w / 2, h * 0.42, 80, 0, TAU); x.fill(); x.fillStyle = '#17121c'; x.beginPath(); x.arc(w / 2, h * 0.42, 24, 0, TAU); x.fill(); x.font = font(46); x.textAlign = 'center'; x.fillText('POP', w / 2, h * 0.82); x.font = font(30); x.fillText('TOP 40', w / 2, h * 0.94); });
  k.box(0.56, 0.78, 0.03, S({ map: posterT, roughness: 0.8 }), -W / 2 + 0.08, 1.5, -0.3, { r: 0.005, rot: [0, Math.PI / 2, 0] });
  // the chair (seat SEAT_Y), facing the desk; a swinging lamp (the ship rolls)
  const seat = V(0.3, SEAT_Y, DZ + 1.05); const CH = new T.Group(); CH.position.copy(seat); root.add(CH); const kc = makeKit(T, CH);
  kc.box(0.5, 0.07, 0.46, S({ color: '#3a6a5a', roughness: 0.7 }), 0, -0.035, 0, { r: 0.03 }); kc.box(0.48, 0.5, 0.06, S({ color: '#3a6a5a', roughness: 0.7 }), 0, 0.33, 0.24, { r: 0.03 }); kc.cyl(0.03, 0.03, SEAT_Y - 0.08, M.chrome, 0, -(SEAT_Y) / 2, 0, { seg: 8 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, b = kc.box(0.32, 0.03, 0.04, M.chrome, Math.sin(a) * 0.16, -SEAT_Y + 0.04, Math.cos(a) * 0.16, { r: 0 }); b.rotation.y = a + Math.PI / 2; }
  CH.traverse(q => { q.userData.keep = true; });
  const LAMP = new T.Group(); LAMP.position.set(-0.2, H - 0.05, 0.2); root.add(LAMP); { const kl = makeKit(T, LAMP); kl.cyl(0.01, 0.01, 0.6, M.black, 0, -0.3, 0, { seg: 5 }); kl.cyl(0.08, 0.26, 0.2, S({ color: '#2a5a4a', roughness: 0.5, side: T.DoubleSide }), 0, -0.68, 0, { seg: 20, open: true }); kl.sph(0.06, S({ color: '#fff4d0', emissive: '#ffd890', emissiveIntensity: 2 }), 0, -0.72, 0, { seg: 10 }); LAMP.traverse(q => { q.userData.keep = true; q.userData.noCheck = true; }); }
  const bulb = new T.PointLight('#ffd8a0', 1.6, 7, 1.4); bulb.position.set(0, -0.75, 0); LAMP.add(bulb); bulb.userData.k = 1; lamps.push(bulb);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { indoor: true, kind: 'radioRoom', light: JSON.parse(JSON.stringify(LIGHT_RADIO)), sunDir: V(-0.6, 1.2, 1).normalize(), lamps, skipTone: skip, fog: LIGHT_RADIO.env.fog, noClouds: true, noSky: true, sky: '#2a1e18', chair: CH,
    marks: { seat, desk: V(0.3, DY, DZ), mic: MIC.clone(), lamp: V(0.3, 2.05, -D / 2 + 0.16), porthole: PH.clone(), deckL: V(-0.59, DY + 0.13, DZ), deckR: V(1.11, DY + 0.13, DZ), mixer: V(0.3, DY + 0.09, DZ + 0.04), reel: V(1.75, DY + 0.32, DZ - 0.06) },
    onAir(kk) { onM.emissiveIntensity = 0.2 + 2.2 * kk; onM.color.set(kk > 0.5 ? '#ffffff' : '#8a5a5a'); onL.intensity = 1.4 * kk; },
    update(t, s = {}) { const F = (v) => (typeof v === 'function' ? v(t) : v), sp = s.spin ?? 1; decks.forEach((d, i) => { d.rotation.y = -t * 3.5 * sp - i; }); reels.forEach((r2, i) => { r2.rotation.z = -t * (i ? 2.2 : 2.9); });
      vus.forEach((n, i) => { n.rotation.z = -0.6 + 0.5 * (0.5 + 0.5 * Math.sin(t * 11 + i * 2) * Math.sin(t * 3.7 + i)); }); faders.forEach((f, i) => { f.position.z = DZ + 0.04 + 0.05 * Math.sin(i * 1.3); });
      LAMP.rotation.set(0.07 * Math.sin(t * 0.9), 0, 0.09 * Math.sin(t * 0.7 + 1)); viewT.rotation = 0.09 * Math.sin(t * 0.7 + 1); viewT.offset.set(0, 0.06 * Math.sin(t * 0.9)); root.userData.onAir(clamp(F(s.onAir) ?? 1)); } };
  root.userData.update(0, {});
  return root; }

// ================================================================ THE STUDY (globe) ==================================
export const LIGHT_STUDY = { tone: { lit: [1.45, 1.32, 1.1], shade: [0.6, 0.5, 0.6], lift: [0.03, 0.025, 0.03], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.4 }, head: [1, 0.95, 0.9],
  env: { hemi: ['#fff0d8', '#5a4030', 1.25], sun: ['#ffe0b0', 2.6], fill: 0.5, lamps: 1, envI: 0.4, fog: ['#2a2030', 30, 140], exp: 1.0 } };
function borderTex(T, src) { const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(src, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data;
  const land = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; land[i] = g > 120 && g > b * 1.15 && r < 200 ? 1 : 0; }
  const rr = K.rng(77), seeds = []; for (let n = 0; seeds.length < 140 && n < 20000; n++) { const u = Math.floor(rr() * W), v = Math.floor(rr() * H); if (land[v * W + u]) seeds.push([u, v]); }
  const own = new Int16Array(W * H).fill(-1); for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const i = v * W + u; if (!land[i]) continue; let b = -1, bd = 1e9; for (let s = 0; s < seeds.length; s++) { const du = Math.min(Math.abs(u - seeds[s][0]), W - Math.abs(u - seeds[s][0])), dv = v - seeds[s][1], dd = du * du + dv * dv * 1.6; if (dd < bd) { bd = dd; b = s; } } own[i] = b; }
  const out = x.createImageData(W, H); for (let v = 1; v < H - 1; v++) for (let u = 1; u < W - 1; u++) { const i = v * W + u; if (own[i] < 0) continue; const e = own[i + 1] >= 0 && own[i + 1] !== own[i] || own[i + W] >= 0 && own[i + W] !== own[i];
    if (e) for (const [du, dv] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]]) { const j = ((v + dv) * W + u + du) * 4; out.data[j] = 255; out.data[j + 1] = 226; out.data[j + 2] = 60; out.data[j + 3] = 255; } }
  x.clearRect(0, 0, W, H); x.putImageData(out, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
export async function study(T) { const M = mats(T), root = new T.Group(); root.name = 'study'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const W = 6, D = 5, H = 3; k.box(W, 0.1, D, S({ ...K.planks(T, { base: '#8a5a3a', n: 12, seed: 8 }), roughness: 0.8 }), 0, -0.05, 0, { r: 0 }).name = 'study floor';
  k.box(W, H, 0.12, M.panel, 0, H / 2, -D / 2, { r: 0 }).name = 'study wall'; for (const sx of [-1, 1]) k.box(0.12, H, D, M.panel, sx * W / 2, H / 2, 0, { r: 0 }).name = 'study wall';
  k.box(W, 0.12, D, M.cream, 0, H, 0, { r: 0 });
  // a tall window on the back wall (soft daylight), bookshelves either side, a rug, a desk with a lamp, framed maps
  const winT = canvasTex(T, 256, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9ac4ec'); g.addColorStop(1, '#e8f0f4'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#7aa06a'; x.fillRect(0, h * 0.78, w, h * 0.22); });
  const win = new T.Mesh(new T.PlaneGeometry(1.4, 1.9), new T.MeshBasicMaterial({ map: winT, toneMapped: false, fog: false })); win.position.set(-0.6, 1.6, -D / 2 + 0.07); win.userData.keep = win.userData.noCheck = true; root.add(win); skip.push(win);
  k.box(1.6, 0.1, 0.12, M.white, -0.6, 2.6, -D / 2 + 0.1, { r: 0.01 }); k.box(1.6, 0.1, 0.16, M.white, -0.6, 0.62, -D / 2 + 0.12, { r: 0.01 }); for (const dx of [-0.75, 0, 0.75]) k.box(0.07, 2.0, 0.1, M.white, -0.6 + dx, 1.6, -D / 2 + 0.1, { r: 0.01 }); k.box(1.5, 0.06, 0.08, M.white, -0.6, 1.6, -D / 2 + 0.1, { r: 0.01 });
  for (const x of [-2.4, 1.4]) { k.box(1.3, 2.4, 0.4, M.woodD, x, 1.2, -D / 2 + 0.26, { r: 0.02 }); const cols = ['#8a2a22', '#2a4a7a', '#4a6a3a', '#c8a050', '#5a3a6a', '#d8d0b8'];
    for (let s2 = 0; s2 < 5; s2++) for (let i = 0; i < 16; i++) { const hgt = 0.26 + ((i * 7 + s2) % 4) * 0.03; k.box(0.06, hgt, 0.26, S({ color: cols[(i * 3 + s2) % cols.length], roughness: 0.8 }), x - 0.56 + i * 0.075, 0.18 + s2 * 0.46 + hgt / 2, -D / 2 + 0.3, { r: 0.004, ink: 'none' }); } }
  k.cyl(1.6, 1.6, 0.02, S({ color: '#8a2a30', roughness: 0.9 }), 0.4, 0.01, 0.6, { seg: 40, ink: 'none' });
  k.box(1.6, 0.06, 0.8, M.woodD, 2.0, 0.76, -0.6, { r: 0.015 }); for (const [dx, dz] of [[-0.7, -0.33], [0.7, -0.33], [-0.7, 0.33], [0.7, 0.33]]) k.box(0.06, 0.74, 0.06, M.woodD, 2.0 + dx, 0.37, -0.6 + dz, { r: 0.01 });
  const mapT = canvasTex(T, 384, 256, (x, w, h) => { x.fillStyle = '#efe0b8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 3; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#9ab87a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(60 + i * 55, 90 + (i % 3) * 40, 40, 26, i, 0, TAU); x.fill(); } x.strokeStyle = 'rgba(200,40,40,.7)'; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(30, 200); x.lineTo(350, 60); x.stroke(); });
  k.box(1.2, 0.8, 0.03, S({ map: mapT, roughness: 0.8 }), W / 2 - 0.08, 1.7, 0.4, { r: 0.01, rot: [0, -Math.PI / 2, 0] });
  // the globe (triton1960 globe, route hidden), a borders overlay that lights up
  const G = TR6.globe(T, { R: 0.62 }); G.position.set(0.4, 0, 0.6); root.add(G); G.userData.set(0, { route: 0, ship: -1, sub: -1, glow: 0.4 });
  const ball = G.userData.ball, bt = borderTex(T, ball.material.map.image), bm = new T.MeshBasicMaterial({ map: bt, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false });
  const over = new T.Mesh(new T.SphereGeometry(G.userData.R * 1.006, 64, 40), bm); over.userData.keep = over.userData.noCheck = over.userData.noFit = true; over.userData.inkClass = 'hidden'; G.userData.spinG.add(over); skip.push(over);
  const glow = new T.PointLight('#ffe8a0', 0, 3, 1.5); glow.position.set(0.4, 1.4, 1.5); root.add(glow);
  const lamp = new T.PointLight('#ffd8a0', 1.4, 8, 1.4); lamp.position.set(1.8, 1.4, -0.4); root.add(lamp); lamp.userData.k = 1; lamps.push(lamp);
  { const m = await A.loadModel('desk_lamp', {}).catch(() => null); if (m) { m.position.set(2.5, 0.79, -0.75); m.rotation.y = -0.6; root.add(m); noChk(m); } }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { indoor: true, kind: 'study', light: JSON.parse(JSON.stringify(LIGHT_STUDY)), sunDir: V(-0.4, 1.1, 1).normalize(), lamps, skipTone: skip, fog: LIGHT_STUDY.env.fog, noClouds: true, noSky: true, sky: '#2a2030', globe: G,
    marks: { globe: V(0.4, TR6.GLOBE_Y, 0.6), floor: V(0, 0, 1.6) },
    borders(kk, t) { bm.opacity = clamp(kk) * (0.85 + 0.15 * Math.sin(t * 9)); glow.intensity = 1.2 * clamp(kk); },
    update(t, s = {}) { G.userData.set(t, { route: 0, ship: -1, sub: -1, glow: 0.5, spin: (s.spin0 ?? 0) + t * (s.spinV ?? 0.35) }); root.userData.borders(0, t); } };
  root.userData.update(0, {});
  return root; }

// ================================================================ THE CAPITAL (parade square) =========================
function inventedFlag(T, kind) { return cache(T, 'iflag' + kind, () => canvasTex(T, 256, 160, (x, w, h) => { const P = [['#2a5ab8', '#f6f2ea', '#2a5ab8'], ['#1f8a4a', '#ffd23a', '#c8302a'], ['#8a2a6a', '#f6f2ea', '#8a2a6a']][kind % 3];
  P.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h / 3, w, h / 3 + 1); }); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(w * 0.3, h / 2, 18, 0, TAU); x.fill(); })); }
export async function capital(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'capital'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], upd = [];
  const stone = S({ ...K.stoneTex(T, { base: '#c8c0b0', seed: 9 }), roughness: 0.9 }); stone.map.repeat.set(70, 60); stone.normalMap && stone.normalMap.repeat.set(70, 60);
  k.box(140, 0.2, 120, stone, 0, -0.1, -10, { r: 0 }).name = 'square paving';
  const B = await A.loadModel('public_building', {}).catch(() => null);  if (B) { B.position.set(0, 0, -34); root.add(B); noChk(B); keepAll(B); } else k.box(35, 25, 35, M.hut, 0, 12.5, -34, {});
  for (const [x, z] of [[-24, -40], [24, -40]]) { const s2 = await A.loadModel('apartments_stone', {}).catch(() => null); if (s2) { s2.position.set(x * 1.6, 0, z - 6); root.add(s2); noChk(s2); keepAll(s2); } }
  // flag poles in a row with invented flags (waving)
  const flags = []; for (let i = 0; i < 6; i++) { const x = -15 + i * 6; k.cyl(0.06, 0.08, 9, M.rail, x, 4.5, -12, { seg: 10 }); k.sph(0.12, M.brass, x, 9.05, -12, { seg: 10 }); const F = makeFlag(T, { kind: 'white', w: 2.0, h: 1.25, seed: i + 1 }); F.material.map = inventedFlag(T, i); F.root.position.set(x + 0.06, 8.8, -12); F.root.rotation.y = -0.2; root.add(F.root); keepAll(F.root); noChk(F.root); flags.push(F); }
  for (const x of [-20, 20]) { const L = await A.loadModel('street_lamp_old', {}).catch(() => null); if (L) { L.position.set(x, 0, -4); root.add(L); noChk(L); keepAll(L); } }
  for (let i = 0; i < 4; i++) { const b = await A.loadModel('road_barrier', {}).catch(() => null); if (b) { b.position.set(-21 + i * 2.2 + (i > 1 ? 36 : 0), 0, -9); root.add(b); noChk(b); keepAll(b); } }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'capital', skipTone: skip, fog: ['#c8dcf0', 120, 1800],
    marks: { square: V(0, 0, 0), front: V(0, 0, -16), march0: V(-14, 0, 2), march1: V(14, 0, 2) },
    update(t) { flags.forEach(F => F.update(t)); } };
  return root; }

// ================================================================ SMALL PROPS ========================================
// gavel on its block: origin at the block centre on the surface; userData.strike(k): 0 raised .. 1 down on the block
export function gavelSet(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'gavelSet'; const blk = new T.Group(); g.add(blk); const kb = makeKit(T, blk), sc = o.scale ?? 2.2;
  kb.lathe([[0, 0], [0.085 * sc, 0], [0.09 * sc, 0.008 * sc], [0.09 * sc, 0.022 * sc], [0.08 * sc, 0.03 * sc], [0, 0.03 * sc]], M.woodD, 0, 0, 0, { seg: 28 });
  const piv = new T.Group(); g.add(piv); const gv = PR.gavel(T, { block: false, scale: o.scale ?? 2.2 }); piv.add(gv); const s = o.scale ?? 2.2; piv.position.set(0, (0.03 + 0.035) * s, 0.23 * s); gv.position.set(0, -(0.035) * s, -0.23 * s);
  g.userData.strike = (k) => { piv.rotation.x = -(1 - clamp(k)) * 0.9; }; g.userData.blk = blk; g.userData.strike(1); noChk(g); return g; }
export function passport(T) { const M = mats(T), g = new T.Group(); g.name = 'passport'; const k = makeKit(T, g);
  const coverT = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#7a1a22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8c060'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#e8c060'; x.textAlign = 'center'; x.font = font(40); x.fillText('SEALAND', w / 2, 80); x.font = font(28); x.fillText('PASSPORT', w / 2, h - 50);
    x.beginPath(); x.arc(w / 2, h / 2, 52, 0, TAU); x.lineWidth = 6; x.stroke(); x.beginPath(); x.moveTo(w / 2 - 36, h / 2 + 36); x.lineTo(w / 2 + 36, h / 2 - 36); x.stroke(); });
  const pageT = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8b8d8'; x.fillRect(20, 40, 90, 110); x.fillStyle = '#17121c'; x.beginPath(); x.arc(65, 85, 22, 0, TAU); x.fill(); x.fillRect(40, 112, 50, 38); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(40,40,60,.5)'; x.fillRect(125, 50 + i * 20, 100, 6); } x.fillStyle = 'rgba(200,40,40,.7)'; x.beginPath(); x.arc(170, 270, 40, 0, TAU); x.lineWidth = 5; x.strokeStyle = 'rgba(200,40,40,.7)'; x.stroke(); });
  k.box(0.125, 0.012, 0.175, S({ map: pageT, roughness: 0.8 }), 0.0625, 0.006, 0, { r: 0.002 }); const lid = new T.Group(); g.add(lid); const kl = makeKit(T, lid); kl.box(0.125, 0.006, 0.175, S({ map: coverT, roughness: 0.6 }), 0.0625, 0.003, 0, { r: 0.002, rot: [0, 0, 0] });
  lid.position.set(0, 0.012, 0); g.userData.open = (kk) => { lid.rotation.z = Math.PI * 0.92 * clamp(kk); }; g.userData.open(0); noChk(g); return g; }
export function stampSheet(T) { const g = new T.Group(); g.name = 'stampSheet'; const tex = canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const u = 22 + i * 120, v = 20 + j * 120; x.fillStyle = ['#2a7ae0', '#e8402e', '#4ab04a'][j]; x.fillRect(u, v, 104, 104); x.fillStyle = '#f6f2e6'; x.fillRect(u + 8, v + 8, 88, 70); x.save(); x.beginPath(); x.rect(u + 8, v + 8, 88, 70); x.clip(); x.fillStyle = '#d8202a'; x.fillRect(u + 8, v + 8, 88, 70); x.fillStyle = '#18161a'; x.beginPath(); x.moveTo(u + 96, v + 8); x.lineTo(u + 96, v + 78); x.lineTo(u + 8, v + 78); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 14; x.beginPath(); x.moveTo(u + 4, v + 82); x.lineTo(u + 100, v + 4); x.stroke(); x.restore();
      x.fillStyle = '#fff'; x.font = font(16); x.textAlign = 'center'; x.fillText('SEALAND', u + 52, v + 96); x.strokeStyle = 'rgba(0,0,0,.25)'; x.setLineDash([3, 4]); x.lineWidth = 2; x.strokeRect(u - 4, v - 4, 112, 112); x.setLineDash([]); } });
  const m = new T.Mesh(new T.BoxGeometry(0.3, 0.003, 0.225), [0, 0, 1, 0, 0, 0].map(i => i ? S({ map: tex, roughness: 0.8 }) : S({ color: '#f6f2e6' }))); m.castShadow = true; g.add(m); noChk(g); return g; }
export function coin(T) { return cache(T, 'coinProto', () => { const tex = canvasTex(T, 256, 256, (x, w, h) => { const g = x.createRadialGradient(w * 0.4, h * 0.4, 10, w / 2, h / 2, w / 2); g.addColorStop(0, '#fff0b0'); g.addColorStop(1, '#c8902a'); x.fillStyle = g; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, TAU); x.fill();
    x.strokeStyle = '#8a5a1a'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 14, 0, TAU); x.stroke(); x.fillStyle = '#8a5a1a'; x.font = font(34); x.textAlign = 'center'; x.fillText('SEALAND', w / 2, 70); x.font = font(70); x.fillText('1', w / 2, 170); x.font = font(26); x.fillText('DOLLAR', w / 2, 210); });
  const side = S({ color: '#c8902a', roughness: 0.3, metalness: 0.7 }), face = S({ map: tex, roughness: 0.3, metalness: 0.5 }); return { geo: new T.CylinderGeometry(0.045, 0.045, 0.008, 28), mats: [side, face, face] }; }); }
export function coinMesh(T) { const P = coin(T), m = new T.Mesh(P.geo, P.mats); m.castShadow = true; m.userData.noCheck = true; const g = new T.Group(); g.add(m); g.name = 'coin'; return g; }
export function sash(T, text, col = '#c8202a') { const g = new T.Group(); g.name = 'sash'; const tex = canvasTex(T, 1024, 160, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.fillRect(0, 10, w, 10); x.fillRect(0, h - 20, w, 10); x.fillStyle = '#fffaf0'; x.font = font(92); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4); });
  const m = new T.Mesh(new T.PlaneGeometry(0.62, 0.11), new T.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 })); m.userData.noCheck = true; m.castShadow = false; g.add(m); g.userData.mesh = m; return g; }
export function pistol(T) { const M = mats(T), g = new T.Group(); g.name = 'pistol'; const k = makeKit(T, g); k.box(0.035, 0.11, 0.06, M.black, 0, -0.04, 0, { r: 0.01, rot: [0.25, 0, 0] }); k.box(0.035, 0.045, 0.2, M.black, 0, 0.03, 0.07, { r: 0.008 }); k.cyl(0.012, 0.012, 0.06, M.steel, 0, 0.035, 0.2, { rot: [Math.PI / 2, 0, 0], seg: 8 }); noChk(g); g.userData.muzzle = new T.Vector3(0, 0.035, 0.24); return g; }   // barrel along +z
export function headphones(T) { const M = mats(T), g = new T.Group(); g.name = 'headphones'; const k = makeKit(T, g); k.mesh(new T.TorusGeometry(0.11, 0.014, 8, 20, Math.PI), M.black, 0.11, 0, 0, { ink: 'none', rot: [0, 0, 0] }); for (const x of [0, 0.22]) k.cyl(0.055, 0.055, 0.04, M.black, x, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 16 }); noChk(g); return g; }   // a cup at the origin, the other 0.22 m along x
export function propTable(T) { const M = mats(T), g = new T.Group(); g.name = 'propTable'; const k = makeKit(T, g); k.box(1.4, 0.06, 0.8, M.wood, 0, 0.77, 0, { r: 0.015 }); for (const [x, z] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) k.box(0.06, 0.74, 0.06, M.woodD, x, 0.37, z, { r: 0.01 }); g.userData.top = 0.8; return g; }
export function card(T, text, o = {}) { const w = o.w ?? 1, h = o.h ?? 0.36, tex = canvasTex(T, 1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = o.bg ?? '#ffd23a'; x.strokeStyle = INK; x.lineWidth = 18; const r = 40; x.beginPath(); x.roundRect(10, 10, W - 20, H - 20, r); x.fill(); x.stroke(); x.fillStyle = o.col ?? INK; x.font = font(o.fs ?? Math.round(H * 0.55)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 6); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: o.depthTest ?? true, fog: false })); m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.renderOrder = 8; const g = new T.Group(); g.add(m); g.name = 'card'; return g; }
export function qmark(T) { const tex = canvasTex(T, 512, 640, (x, w, h) => { x.font = font(600); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 40; x.strokeStyle = INK; x.strokeText('?', w / 2, h / 2 + 30); x.fillStyle = '#ff3b30'; x.fillText('?', w / 2, h / 2 + 30); });
  const m = new T.Mesh(new T.PlaneGeometry(0.8, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, depthWrite: false })); m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.renderOrder = 9; const g = new T.Group(); g.add(m); g.name = 'qmark'; return g; }

// ================================================================ CAST SPECS =========================================
export const roySpec = (o = {}) => ({ bean: true, seed: 600, hat: 'none', hair: '#c8c6c0', hairStyle: 'side', brows: 'thick', browC: '#8a8884', wide: 1.06, costume: { base: '#1f2c48', coat: '#1f2c48', lapels: '#2a3a5a', buttons: '#e0b84a', collar: '#f4f2ec', trousers: '#262a34', seed: 600 }, sleeve: '#1f2c48', legC: '#262a34', shoe: '#1a1416', ...o });
export const joanSpec = (o = {}) => ({ bean: true, seed: 601, hat: 'bandana', hatC: '#d8402e', hair: '#6a3a1a', hairStyle: 'bob', costume: { base: '#f2e6c8', coat: '#3a7a6a', buttons: '#f4f2ec', trousers: '#2a3a4a', seed: 601 }, sleeve: '#3a7a6a', legC: '#2a3a4a', shoe: '#3a2a22', ...o });
export const michaelSpec = (o = {}) => ({ bean: true, seed: 602, hat: 'none', hair: '#3a2416', hairStyle: 'bowl', costume: { base: '#2a6ab0', collar: '#f4f2ec', stripes: '#f4f2ec', stripeN: 5, trousers: '#3a3a48', seed: 602 }, sleeve: '#2a6ab0', legC: '#3a3a48', shoe: '#1e1719', ...o });
export const crewSpec = (i = 0, o = {}) => ({ bean: true, seed: 610 + i, hat: 'beanie', hatC: i ? '#2a3a5a' : '#c8302a', hair: ['#5a3418', '#2a1a12'][i % 2], hairStyle: 'side', tache: i === 1, tacheC: '#2a1a12', costume: { base: '#f2c41e', buttons: '#2a2a2a', trousers: '#f2c41e', seed: 610 + i }, sleeve: '#f2c41e', legC: '#e8b818', shoe: '#1e1719', ...o });
export const soldierSpec = (i = 0, o = {}) => ({ bean: true, seed: 620 + i, hat: 'm1', hatC: '#4a5a3a', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#5a6a44', belt: '#3a2a1a', buttons: '#c8b070', trousers: '#4a583a', seed: 620 + i }, sleeve: '#5a6a44', legC: '#4a583a', shoe: '#1a1416', boots: '#1a1416', ...o });
