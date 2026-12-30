// READY: links board kit shipyard beach cast1976
// 1976 golf (ep 069 "the worst golfer ever to play in the Open", part A): a British seaside links course with a live hand-painted
// leaderboard, the Barrow shipyard with a slewing dock crane, a pebbly beach, a town park with a street and a pillar box, an
// official's office, golf kit and the 1970s cast. Same kit as durban1939.js: painted canvas textures with relief (kit.js paint),
// bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up.
// Every update is a pure function of its arguments (frames render out of order). No real logos, crests or tournament branding.
// Grass, dune grass and gorse are SOLID geometry (no alpha cards); big near-camera surfaces have soft, unspeckled textures.
//
//   import * as LK from '../../prototypes/ricks-look/links1976.js';
// ---- SETS (Groups for X.addSet; each has userData { marks, update(t, s), fog, sunDir, skipTone }) ----
//   await LK.links(T)   OUTDOOR (env 'sea'): the FIRST TEE at the origin. Target line +x: the ball sits at marks.ball (0, 0, 0), a
//     right-handed golfer stands at marks.golfer (0, 0, -0.62) facing +z (ry 0), so the camera films him from +z. Mown tee (8 x 6 m)
//     with two red markers, rough with solid grass tufts that sway, the fairway (+x, light stripes) with pot bunkers, the 1st green far
//     down at marks.green1, a practice green with a pin at marks.green0, rolling dunes with marram clumps and gorse, the sea beyond
//     the dunes (+z far), ropes (white posts) round the tee, a 1970s CROWD behind them (behind the tee, z -7.3 .. -9.2, and along the fairway; none on the -x side) (instanced, moods), the wooden STARTER'S HUT
//     (-x, front faces +z) with an ENTRIES TABLE in front of it (marks.table: top centre; marks.desk: official's spot behind it, faces
//     +z; marks.front: the entrant's spot), the big LEADERBOARD (marks.board = face centre; faces marks.boardYaw), a white clubhouse.
//     G.userData.update(t, s): resets, then applies s.links = { crowd, mood, look, board, wind } (numbers / objects or fn(t)).
//     G.userData.crowd(level, mood, t, look)   mood 'idle' | 'clap' | 'laugh' | 'gasp' | 'cheer' | 'shake'; look = set-local point the
//       crowd turns its heads toward (default the golfer).
//     G.userData.board(o)  o = { title, rows: [{ name, score, to, flip 0..1, par, hi }] } (6 rows max). A row's score plate turns over
//       about its top edge with flip and shows `to` on its back. par is painted beside it (hi: red). Redraws only on change.
//     marks (set-local): ball, golfer, tee, markers [2], partner [2] (the playing partners' spots beside the tee, face +z), starter,
//       table, desk, front, board, boardYaw, green0 (+ pin0), green1 (+ pin1), rope (a front-row spot behind the ropes), clubhouse,
//       hutFront, fairway (a mid-fairway point), crowdBack (centre of the crowd behind the tee).
//     LK.groundY(x, z) set-local ground height (0 on the tee, fairway, greens and around the hut).
//   await LK.shipyard(T)  OUTDOOR (env 'sea'): a concrete QUAY along x (edge at z = 0, water y LK.DOCK_Y beyond), a ship hull being
//     fitted out alongside (z +12 .. +30), a slewing level-luffing DOCK CRANE on a portal (marks.crane foot at (0, 0, -7)), its cab
//     at the front of the turret; a second crane and big sheds behind, terraced houses on the hill, stacks of plates, drums, gulls.
//     U.crane({ slew, drop, sway, load }) sets it (slew rad, 0 = boom out over the ship (+z); drop = metres of cable below the boom tip;
//       load 0/1 a steel plate on chains). U.cabAt() -> { p: world standing spot inside the cab, ry: cab facing yaw, win: world window
//       centre, knob(i): world lever knob (0 = local -x, 1 = +x), group: the cab (use as c.seat) }; crane({ lever0, lever1 }) tilts the levers. U.tip() world boom tip. update(t, s): s.yard = { slew, drop, sway, load } (each may be fn(t)), gulls, water.
//     marks: crane, quay (front of the crane on the quay edge), worker [3] spots, ship (hull centre), plates.
//   await LK.beach(T)  OUTDOOR (env 'sea'): pebbly sand sloping into the sea (+z; the waterline near z 9), a pebble band, wooden
//     groynes, a promenade wall with railings and beach huts (-z), a headland and distant cranes. marks: spot (the practice spot, a
//     golfer there faces -x so his shots fly to +z, out to sea), book (where he stands reading), water (a point in the shallows).
//     update(t, s): sea, foam line, gulls.
//   await LK.park(T)  OUTDOOR (env 'day'): a town park (mown grass, trees that sway, a path, benches, lamp posts) with iron railings
//     and a gate at z -24, a pavement, a road and a terrace of red-brick houses behind, a red PILLAR BOX by the gate.
//     marks: spot (practice spot, golfer faces +z, shots fly +x), walk0 / walk1 (dog walker's path), postbox (box foot),
//     slot (world-ready local point of the posting slot centre), mailman (spot in front of the box, faces -z toward it).
//   LK.office(T)  INDOOR: an official's office (panelled walls, a window onto a links, a desk with an in-tray, ink pad, telephone,
//     lamp, shelves, a framed golf picture, filing cabinet, coat stand). marks: desk (desk top centre), official (spot behind the desk,
//     faces +z), visitor (in front of the desk), form (form spot on the desk top), window.
// ---- PROPS ----
//   LK.club(T, kind 'driver' | 'iron' | 'putter') -> Group: origin at the top of the grip, shaft along -y, head at userData.head
//     (local), userData.len. LK.holdClub(club, grip (world), dir (world unit vector from grip to head), side (world unit vector the face
//     points)). LK.ball(T) (r LK.BALL_R; userData.spin rotates). LK.trail(T) -> ribbon; trail.userData.set(points (world), cam).
//   LK.teePeg(T)  LK.bag(T) (thin canvas bag with a strap and five club heads; userData.top local)  LK.divot(T) (turf chunk)
//   LK.book(T) open golf book (userData.open(k), userData.flip(k): a page turning)   LK.card(T, text, o) flat text card
//   LK.handicapCard(T, n)   LK.envelope(T)   LK.form(T) (entry form with unreadable boxes; userData.stamp(k, text = 'ACCEPTED'))
//   LK.stamp(T) rubber stamp   LK.postbox(T) (also inside park)   LK.pockets(T) two white pocket linings (userData.out(k))
// ---- CAST (makeSticky specs; LK.dress(X, c) adds cap bills to flat caps after X.addCast) ----
//   LK.mauriceSpec() (thin, side-parted, maroon jumper, tie, fawn slacks; o.disguise: fake moustache, dark glasses, flat cap)
//   LK.partnerSpec(i) (0: white cap, sky-blue sweater, the one who shouts; 1: bare blond 70s hair, yellow shirt, white slacks)
//   LK.officialSpec() (navy blazer, tie, grey hair, moustache)  LK.playerSpec() (a neat amateur, green sweater, cap)
//   LK.fanSpec(i)  LK.workerSpec(i) (shipyard: overalls, flat caps)  LK.walkerSpec() (dog walker: headscarf, mac)
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { makeFlag } from './flags.js';
import * as CP from './cricket1981p.js';
import { capBill } from './ballpark1938.js';

const TAU = Math.PI * 2, PI = Math.PI, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const sh = K.shade;
const font = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const fitText = (x, s, maxW, px, w = 800) => { let f = px; do x.font = font(f--, w); while (x.measureText(s).width > maxW && f > 8); };
const val = (v, t) => (typeof v === 'function' ? v(t) : v);

export const BALL_R = 0.03, DOCK_Y = -2.6, CAB_Y = 13.2;

// ================================================================ MATERIALS ==========================================
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.78, ...o });
function mats(T) { T0 = T; return cache(T, 'mats', () => {
  const tex = (w, h, draw, o = {}) => { const p = K.paint(T, w, h, draw, o); return { map: p.map, normalMap: p.normalMap, normalScale: new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE) }; };
  const boards = (base, seed, n = 8) => tex(512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.92), sh(base, 1.06)], 0.05, 0.1, 30, 110);
    for (let i = 0; i <= n; i++) { const v = i * h / n; x.fillStyle = 'rgba(30,20,14,.28)'; x.fillRect(0, v, w, 3); hx.fillStyle = '#404040'; hx.fillRect(0, v, w, 4); } });
  const brick = (base, seed) => tex(512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.9), sh(base, 1.08)], 0.06, 0.1, 40, 120);
    for (let v = 0; v < h; v += 32) { x.fillStyle = 'rgba(230,220,200,.18)'; x.fillRect(0, v, w, 3); hx.fillStyle = '#505050'; hx.fillRect(0, v, w, 3); const o = (v / 32) % 2 ? 0 : 32; for (let u = o; u < w; u += 64) { x.fillRect(u, v, 3, 32); hx.fillRect(u, v, 3, 32); } } });
  const tin = (base, seed) => tex(512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 30, [sh(base, 0.9), sh(base, 1.08)], 0.05, 0.1, 40, 140);
    for (let u = 0; u < w; u += 32) { const g = x.createLinearGradient(u, 0, u + 32, 0); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(0.5, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(255,255,255,.1)'); x.fillStyle = g; x.fillRect(u, 0, 32, h);
      const q = hx.createLinearGradient(u, 0, u + 32, 0); q.addColorStop(0, '#c0c0c0'); q.addColorStop(0.5, '#404040'); q.addColorStop(1, '#c0c0c0'); hx.fillStyle = q; hx.fillRect(u, 0, 32, h); } });
  const soft = (base, seed, n = 30) => tex(512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, n, [sh(base, 0.93), sh(base, 1.05)], 0.05, 0.09, 50, 160); });
  // mown stripes, broad and soft (no speckle: big near-camera ground)
  const mown = (a, b, n = 6) => { const t = canvasTex(T, 512, 512, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(0, i * h / n, w, h / n + 1); } const r = K.rng(3); K.blotch(x, w, h, r, 20, [sh(a, 0.95), sh(a, 1.04)], 0.04, 0.07, 60, 180); });
    t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  return {
    tee: S({ map: mown('#86bf55', '#7bb34c'), roughness: 0.92 }), green: S({ map: mown('#8fca5e', '#86c056', 8), roughness: 0.9 }), sand: S({ ...soft('#e2d2a2', 11), roughness: 0.95 }), sandW: S({ ...soft('#c8b48a', 12), roughness: 0.6 }),
    terrain: S({ vertexColors: true, roughness: 0.95 }), tuft: S({ color: '#ffffff', roughness: 0.85 }), gorse: S({ color: '#3f6a34', roughness: 0.85, flatShading: true }), gorseY: S({ color: '#f2c63a', roughness: 0.7 }),
    wood: S({ ...boards('#a8784c', 3), roughness: 0.82 }), woodG: S({ ...boards('#3a6a4a', 4, 6), roughness: 0.8 }), woodW: S({ ...boards('#efe9dc', 6, 10), roughness: 0.8 }), woodD: S({ color: '#6a4228', roughness: 0.7 }),
    white: S({ color: '#f4f1e8', roughness: 0.6 }), cream: S({ color: '#efe2c0', roughness: 0.8 }), black: S({ color: '#1c1c20', roughness: 0.6 }), steel: S({ color: '#5a5e64', roughness: 0.45, metalness: 0.5 }),
    chrome: S({ color: '#d8dce2', roughness: 0.25, metalness: 0.85 }), red: S({ color: '#c8302a', roughness: 0.55 }), rope: S({ color: '#e6dcc4', roughness: 0.9 }), green2: S({ color: '#2f6a4a', roughness: 0.7 }),
    glass: S({ color: '#3a4e62', roughness: 0.12, metalness: 0.3, emissive: '#1a2a3a', emissiveIntensity: 0.3 }), roof: S({ color: '#a8443a', roughness: 0.8 }), slate: S({ color: '#4a4e5a', roughness: 0.7 }),
    wall: S({ ...soft('#f2ece0', 21), roughness: 0.85 }), brick: S({ ...brick('#a8523a', 22), roughness: 0.9 }), brickD: S({ ...brick('#8a4632', 23), roughness: 0.9 }),
    concrete: S({ ...soft('#a8a69e', 24, 24), roughness: 0.9 }), concreteD: S({ color: '#6e6c66', roughness: 0.9 }), tin: S({ ...tin('#8e969c', 25), roughness: 0.6, metalness: 0.2 }), tinB: S({ ...tin('#5a7088', 26), roughness: 0.6, metalness: 0.2 }),
    craneY: S({ color: '#e8b02a', roughness: 0.55 }), craneD: S({ color: '#3a3a40', roughness: 0.5 }), hull: S({ ...soft('#4a5058', 27, 20), roughness: 0.55, metalness: 0.2 }), hullR: S({ color: '#8a3a2a', roughness: 0.7 }),
    oxide: S({ ...soft('#9a4a30', 28, 20), roughness: 0.8 }), plate: S({ color: '#6a6a70', roughness: 0.5, metalness: 0.4 }), drum: S({ color: '#2a5a8a', roughness: 0.5 }), drumR: S({ color: '#b8402a', roughness: 0.5 }),
    pebble: S({ color: '#ffffff', roughness: 0.6 }), bark: S({ color: '#6a5242', roughness: 0.95 }), leaf: S({ color: '#4f8a3a', roughness: 0.85, flatShading: true }), leaf2: S({ color: '#6aa244', roughness: 0.85, flatShading: true }),
    hedge: S({ color: '#3f7a34', roughness: 0.9, flatShading: true }), grass: S({ map: mown('#79b24a', '#6fa844', 6), roughness: 0.92 }), path: S({ ...soft('#d6c49a', 29), roughness: 0.95 }), tarmac: S({ ...soft('#4a4a50', 30, 20), roughness: 0.9 }),
    pave: S({ ...soft('#b8b4aa', 31, 20), roughness: 0.9 }), iron: S({ color: '#22262a', roughness: 0.5, metalness: 0.4 }), postbox: S({ color: '#c8221c', roughness: 0.45 }),
    panel: S({ ...boards('#8a5a3a', 32, 4), roughness: 0.7 }), plaster: S({ ...soft('#efe6d2', 33), roughness: 0.9 }), carpet: S({ ...soft('#6a2a2e', 34), roughness: 0.95 }), leather: S({ color: '#3a2218', roughness: 0.5 }),
    brass: S({ color: '#d8a84a', roughness: 0.35, metalness: 0.6 }), paper: S({ color: '#f6f2e6', roughness: 0.85 }), huts: [0, 1, 2, 3, 4].map(i => S({ color: ['#e85a4a', '#4a8ad8', '#f2c63a', '#5ab87a', '#f2efe6'][i], roughness: 0.7 })) }; }); }

// ================================================================ HELPERS ============================================
function paintedSign(T, s) { const tex = canvasTex(T, 1024, Math.round(1024 * s.h / s.w), (x, w, h) => { x.fillStyle = s.bg || '#2f6a4a'; x.fillRect(0, 0, w, h); x.strokeStyle = s.edge || '#f2e6c8'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20);
    x.fillStyle = s.fg || '#f6f2e6'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, s.text, w - 70, Math.round(h * 0.62)); x.fillText(s.text, w / 2, h / 2 + 4); });
  const m = new T.Mesh(new T.PlaneGeometry(s.w, s.h), new T.MeshStandardMaterial({ map: tex, roughness: 0.75 })); m.userData.noCheck = true; return m; }
// gulls: a body and two flapping wings each; the returned fn(t) places them (pure)
function gulls(T, root, seed, n, area) { const M = mats(T), r = K.rng(seed), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.12, 0.7, 0.05, 0.05, 0, 0, 0.16], 3)); wg.computeVertexNormals();
  const gm = cache(T, 'gullM', () => [S({ color: '#f6f6f2', roughness: 0.6, side: T.DoubleSide }), S({ color: '#9aa0a8', roughness: 0.6, side: T.DoubleSide })]);
  const bg = new T.SphereGeometry(0.13, 8, 6); bg.scale(1, 0.8, 2.4); const list = [];
  for (let i = 0; i < n; i++) { const g = new T.Group(); g.add(new T.Mesh(bg, gm[0])); const wl = new T.Mesh(wg, gm[1]), wr = new T.Mesh(wg, gm[1]); wr.scale.x = -1; g.add(wl, wr);
    g.traverse(q => { q.userData.keep = q.userData.noCheck = q.userData.noFit = true; q.castShadow = false; }); root.add(g);
    list.push({ g, wl, wr, cx: area[0] + (r() - 0.5) * area[2], cz: area[1] + (r() - 0.5) * area[3], R: 5 + r() * 10, y: area[4] + r() * area[5], w: (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.2), ph: r() * TAU, s: 1.4 + r() * 0.5 }); }
  return (t) => { for (const G of list) { const a = t * G.w + G.ph; G.g.position.set(G.cx + Math.cos(a) * G.R, G.y + Math.sin(t * 0.7 + G.ph) * 0.8, G.cz + Math.sin(a) * G.R); G.g.rotation.set(0, -a + (G.w > 0 ? 0 : PI), Math.sin(a) * 0.2 * Math.sign(G.w));
    const fl = Math.sin(t * 7 + G.ph * 3) * 0.6; G.wl.rotation.z = fl; G.wr.rotation.z = -fl; G.g.scale.setScalar(G.s); } }; }
// solid grass tufts (5 blades each, instanced) that sway in the wind: tufts(T, root, spots [[x, y, z, s]], colourFn) -> fn(t, wind)
function tufts(T, root, spots, col) { const M = mats(T), geo = (() => { const parts = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4, c = new T.ConeGeometry(0.035, 0.5 + (i % 3) * 0.12, 4, 1); c.translate(0, 0.25 + (i % 3) * 0.06, 0); c.rotateZ(0.22 * Math.cos(a)); c.rotateX(0.22 * Math.sin(a)); c.translate(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05); parts.push(c.toNonIndexed()); }
    const pos = [], nor = []; for (const q of parts) { pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g; })();
  const m = new T.InstancedMesh(geo, M.tuft, spots.length), c = new T.Color(), O = new T.Object3D(); spots.forEach((s, i) => { c.set(col(s, i)); m.setColorAt(i, c); });
  m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.userData.noCheck = m.userData.noFit = m.userData.keep = true; m.userData.inkClass = 'silhouette'; m.name = 'grass tufts'; m.userData.wade = true; root.add(m);
  return (t, wind = 1) => { spots.forEach((s, i) => { const a = Math.sin(t * 2.1 + s[0] * 0.31 + s[2] * 0.17) * 0.5 + 0.5; O.position.set(s[0], s[1], s[2]); O.rotation.set(0.1 * wind * a * 0.8, (i * 2.4) % TAU, 0.16 * wind * a + 0.05 * Math.sin(t * 5.3 + i)); O.scale.setScalar(s[3]); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; }; }

// ================================================================ CROWD (instanced 1970s spectators) ==================
const COATS = ['#c8782a', '#5a4a3a', '#2a3a5a', '#7a2a2a', '#4a6a3a', '#d8b04a', '#8a8a92', '#2a2a30', '#b85a3a', '#3a5a7a', '#e8e0cc', '#6a5a2a'];
const CAPS = ['#5a4632', '#3a3a42', '#8a7a5a', '#2a3a2a', '#6a2a2a', '#c8b48a'];
const SKIN = '#f3ece4';
function crowdMesh(T, spots) { const n = spots.length, g = new T.Group(); g.name = 'crowd';
  const mat = () => S({ color: '#ffffff', roughness: 0.8 });
  const legs = new T.InstancedMesh(new T.BoxGeometry(0.36, 0.82, 0.24), mat(), n), body = new T.InstancedMesh(new T.CapsuleGeometry(0.2, 0.32, 4, 10).scale(1.25, 1, 0.8), mat(), n);
  const head = new T.InstancedMesh(new T.SphereGeometry(0.135, 12, 10).scale(1, 1.08, 0.9), S({ color: SKIN, roughness: 0.7 }), n);
  const capG = (() => { const a = new T.SphereGeometry(0.15, 12, 6, 0, TAU, 0, PI / 2).scale(1, 0.55, 1.08), b = new T.BoxGeometry(0.2, 0.025, 0.12); b.translate(0, 0.0, 0.15); const pos = [], nor = []; for (const q of [a.toNonIndexed(), b.toNonIndexed()]) { pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); } const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return m; })();
  const cap = new T.InstancedMesh(capG, mat(), n), armG = new T.BoxGeometry(0.1, 0.52, 0.1); armG.translate(0, -0.24, 0); const armL = new T.InstancedMesh(armG, mat(), n), armR = new T.InstancedMesh(armG, mat(), n);
  const c = new T.Color(), r = K.rng(1976);
  spots.forEach((s, i) => { s.ph = r() * TAU; s.rate = 5 + r() * 3; s.join = r(); s.h = 0.94 + r() * 0.12; const coat = COATS[Math.floor(r() * COATS.length)]; c.set(coat); body.setColorAt(i, c); armL.setColorAt(i, c); armR.setColorAt(i, c);
    c.set(['#3a3a44', '#5a4a3a', '#2a2a30', '#6a6a72'][Math.floor(r() * 4)]); legs.setColorAt(i, c); s.capOn = r() < 0.6; c.set(CAPS[Math.floor(r() * CAPS.length)]); cap.setColorAt(i, c); });
  const parts = [legs, body, head, cap, armL, armR];
  for (const m of parts) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.userData.noCheck = true; m.userData.noFit = true; m.userData.keep = true; m.userData.inkClass = 'silhouette'; g.add(m); }
  const P = new T.Object3D(), A = new T.Object3D(), Mx = new T.Matrix4(), ZERO = new T.Matrix4().makeScale(0, 0, 0);
  // look: set-local point to turn heads toward; mood decides body bob / lean / arms (pure in t)
  g.userData.set = (level, mood, t, look) => { spots.forEach((s, i) => { const on = s.join < level, ph = s.ph, k = on ? 1 : 0.2; let y = 0, lean = 0, roll = 0.02 * Math.sin(t * 1.3 + ph), aL = 0.05, aR = -0.05, aX = 0, aXR = 0, hy = 0;
      const lk = look ? Math.atan2(look.x - s.x, look.z - s.z) : s.yaw; let yaw = s.yaw + clamp(((lk - s.yaw + 3 * PI) % TAU) - PI, -0.9, 0.9) * 0.7;
      if (mood === 'clap' && on) { const q = Math.sin(t * s.rate * 1.6 + ph); aX = aXR = -1.05; aL = -(0.22 + 0.2 * q); aR = -aL; y = 0.01 * q; }
      else if (mood === 'laugh' && on) { const q = Math.sin(t * 9 + ph); y = 0.035 * q * q; lean = -0.1 - 0.05 * q; aX = aXR = -0.5; aL = -0.35; aR = 0.35; hy = 0.08 * q; }
      else if (mood === 'gasp' && on) { lean = -0.14; aX = aXR = -2.3; aL = -0.25; aR = 0.25; }
      else if (mood === 'cheer' && on) { const q = Math.sin(t * s.rate + ph); y = 0.08 * q * q; aX = aXR = -2.9 + 0.2 * q; aL = 0.2; aR = -0.2; }
      else if (mood === 'shake' && on) { yaw += 0.22 * Math.sin(t * 8 + ph); aX = aXR = -0.3; lean = 0.04; }
      else { y = 0.008 * Math.sin(t * 1.4 + ph); yaw += 0.12 * Math.sin(t * 0.45 + ph * 2) * k; }
      P.position.set(s.x, s.y + y, s.z); P.rotation.set(lean, yaw, roll, 'YXZ'); P.scale.set(1, s.h, 1); P.updateMatrix();
      const put = (m, x, yy, z, rx = 0, rz = 0, ry = 0) => { A.position.set(x, yy, z); A.rotation.set(rx, ry, rz); A.scale.set(1, 1, 1); A.updateMatrix(); Mx.multiplyMatrices(P.matrix, A.matrix); m.setMatrixAt(i, Mx); };
      put(legs, 0, 0.41, 0); put(body, 0, 1.08, 0); put(head, 0, 1.6, 0, 0, 0, hy); if (s.capOn) put(cap, 0, 1.66, 0.0, -0.08, 0, hy); else cap.setMatrixAt(i, ZERO);
      put(armL, 0.27, 1.36, 0, aX, aL); put(armR, -0.27, 1.36, 0, aXR, aR); });
    for (const m of parts) m.instanceMatrix.needsUpdate = true; };
  g.userData.set(0.5, 'idle', 0, null); return g; }
// spectators along a line a -> b (set-local), rows deep away from `face` (they look toward it)
function crowdLine(spots, a, b, rows, face, r, o = {}) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / (o.gap ?? 0.62)), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
  let nx = -uz, nz = ux; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if ((face[0] - mx) * nx + (face[1] - mz) * nz > 0) { nx = -nx; nz = -nz; }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { if (r() < (o.empty ?? 0.12)) continue; const u = (i + 0.5 + (j % 2) * 0.4 + (r() - 0.5) * 0.25) / n;
    const x = a[0] + (b[0] - a[0]) * u + nx * (j * 0.62 + (r() - 0.5) * 0.12), z = a[1] + (b[1] - a[1]) * u + nz * (j * 0.62 + (r() - 0.5) * 0.12); spots.push({ x, y: (o.y ?? 0) + j * (o.rise ?? 0.08), z, yaw: Math.atan2(face[0] - x, face[1] - z) }); } }

// ================================================================ LEADERBOARD ========================================
function leaderboard(T, k, M) { const g = k.group(0, 0, 0, 0), kk = makeKit(T, g), BW = 9, BH = 5, Y0 = 2.4, NR = 6;
  for (const x of [-4, -1.3, 1.3, 4]) kk.box(0.24, Y0 + BH, 0.24, M.woodD, x, (Y0 + BH) / 2, -0.25, { r: 0.03 });
  kk.box(BW + 0.5, BH + 0.5, 0.25, M.green2, 0, Y0 + BH / 2, 0, { r: 0.04 }); kk.box(BW + 1.0, 0.35, 0.7, M.white, 0, Y0 + BH + 0.4, 0.05, { r: 0.03 });
  for (const x of [-4.3, 4.3]) { const b = kk.box(0.12, 2.6, 0.12, M.woodD, x, 1.3, -1.2, { r: 0.01 }); b.rotation.x = 0.45; }
  const tex = canvasTex(T, 2048, 1138, () => {}), cv = tex.userData.canvas, x = cv.getContext('2d');
  const face = new T.Mesh(new T.PlaneGeometry(BW, BH), new T.MeshStandardMaterial({ map: tex, roughness: 0.75, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.1 })); face.position.set(0, Y0 + BH / 2, 0.14); g.add(face); face.userData.noCheck = face.userData.keep = true;
  const rowY = (i) => 250 + i * 145, PX = 1560, PW = 300, PH = 118, u2m = BW / 2048;
  const plates = [...Array(NR)].map((_, i) => { const tx = [0, 1].map(() => canvasTex(T, 256, 100, () => {})), pg = new T.Group(); pg.position.set((PX - 1024) * u2m, Y0 + BH - (rowY(i) - PH / 2) * u2m, 0.18); g.add(pg);
    const geo = new T.PlaneGeometry(PW * u2m, PH * u2m); geo.translate(0, -PH * u2m / 2, 0); const mf = (t_) => new T.MeshStandardMaterial({ map: t_, roughness: 0.7, emissive: '#ffffff', emissiveMap: t_, emissiveIntensity: 0.1 });
    const pf = new T.Mesh(geo, mf(tx[0])), pb = new T.Mesh(geo.clone(), mf(tx[1])); pf.position.z = 0.006; pb.position.z = -0.006; pb.rotation.x = PI; pg.add(pf, pb); keepAll(pg); noChk(pg); return { pg, pf, pb, tx, key: ['', ''] }; });
  const plateTxt = (q, s, red) => { const w = 256, h = 100; q.clearRect(0, 0, w, h); q.fillStyle = '#1c1c20'; q.fillRect(0, 0, w, h); q.fillStyle = red ? '#d8261c' : '#fbf8ee'; q.fillRect(6, 6, w - 12, h - 12);
    q.fillStyle = red ? '#fff6e8' : '#17121c'; q.textAlign = 'center'; q.textBaseline = 'middle'; fitText(q, String(s), w - 30, 78, 900); q.fillText(String(s), w / 2, h / 2 + 4); };
  let lastKey = '';
  const draw = (o) => { const W_ = 2048, H_ = 1138; x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, W_, H_); x.fillStyle = '#2f6a4a'; x.fillRect(0, 0, W_, 160); x.fillStyle = '#f6f2e6'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const ti = o.title ?? 'QUALIFYING  ROUND ONE'; fitText(x, ti, W_ - 120, 108); x.fillText(ti, W_ / 2, 86);
    x.fillStyle = '#2f6a4a'; x.font = font(46); x.textAlign = 'left'; x.fillText('PLAYER', 80, 196); x.textAlign = 'center'; x.fillText('SCORE', PX, 196); x.fillText('PAR', 1880, 196);
    (o.rows || []).slice(0, NR).forEach((rw, i) => { const y = rowY(i); x.fillStyle = i % 2 ? '#ece6d4' : '#f6f2e6'; x.fillRect(40, y - 64, W_ - 80, 128); x.fillStyle = '#1c1c20'; x.fillRect(60, y - 56, 1300, 112);
      x.fillStyle = '#fbf8ee'; x.textAlign = 'left'; fitText(x, String(rw.name ?? ''), 1240, 84); x.fillText(String(rw.name ?? ''), 96, y + 4);
      if (rw.par !== undefined && rw.par !== null && rw.par !== '') { x.textAlign = 'center'; x.fillStyle = rw.hi ? '#d8261c' : '#1c1c20'; fitText(x, String(rw.par), 230, 92, 900); x.fillText(String(rw.par), 1880, y + 4); } });
    tex.needsUpdate = true; };
  g.userData.set = (o = {}) => { const rows = o.rows || []; const key = JSON.stringify([o.title, rows.map(r => [r.name, r.par, r.hi])]); if (key !== lastKey) { lastKey = key; draw(o); }
    plates.forEach((P, i) => { const rw = rows[i]; P.pg.visible = !!rw && rw.score !== undefined && rw.score !== null; if (!P.pg.visible) return; const a = String(rw.score), b = String(rw.to ?? rw.score);
      if (P.key[0] !== a + rw.hi) { P.key[0] = a + rw.hi; plateTxt(P.tx[0].userData.canvas.getContext('2d'), a, rw.hi); P.tx[0].needsUpdate = true; }
      if (P.key[1] !== b + rw.hi) { P.key[1] = b + rw.hi; plateTxt(P.tx[1].userData.canvas.getContext('2d'), b, rw.hi); P.tx[1].needsUpdate = true; }
      const th = PI * sstep(0, 1, clamp(rw.flip ?? 0)); P.pg.rotation.x = -th; P.pg.position.z = 0.18 + 0.5 * Math.sin(th); }); };
  g.userData.set({ rows: [] });
  return { g, faceLocal: new T.Vector3(0, Y0 + BH / 2, 0.15), plateLocal: (i) => new T.Vector3((PX - 1024) * u2m, Y0 + BH - rowY(i) * u2m, 0.2) }; }

// ================================================================ THE LINKS ==========================================
const FW = (x) => 7 * Math.sin(x / 85);                                    // fairway centre line z(x)
function flatK(x, z) { // 1 = flat playing ground, 0 = free dunes
  const apron = Math.max(Math.abs(x + 5) - 42, Math.abs(z + 6) - 36), fair = x > -10 && x < 420 ? Math.abs(z - FW(x)) - 24 : 99, green = Math.hypot(x - 330, z - FW(330)) - 30;
  const d = Math.min(apron, fair, green); return 1 - sstep(0, 22, d); }
export function groundY(x, z) { const f = flatK(x, z), dune = 3.2 + 2.6 * Math.sin(x * 0.045 + z * 0.031) + 2.2 * Math.sin(x * 0.11 - z * 0.072 + 1) + 1.4 * Math.sin(x * 0.23 + z * 0.19) + 4.5 * sstep(50, 120, z) * (1 - sstep(170, 230, z));
  const sea = -7 * sstep(200, 250, z); return Math.max(0, dune) * (1 - f) + sea; }
export async function links(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'links'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 69), skip = [], upd = [];
  // terrain: one vertex-coloured mesh (fairway stripes, rough, marram dunes, sand faces), smooth colours, no speckle
  { const g = new T.PlaneGeometry(900, 680, 300, 230); g.rotateX(-PI / 2); g.translate(190, 0, 30); const P = g.attributes.position, cl = new Float32Array(P.count * 3), c = new T.Color(), cs = {
      fa: new T.Color('#7fb64f'), fb: new T.Color('#74aa47'), ro: new T.Color('#5f9440'), ro2: new T.Color('#6a9a44'), du: new T.Color('#9aa46a'), dr: new T.Color('#b8b07e'), sd: new T.Color('#d8c99a') };
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = groundY(x, z), f = flatK(x, z); P.setY(i, y);
      const fair = x > 6 && x < 400 && Math.abs(z - FW(x)) < 17; if (fair) c.copy(Math.floor(x / 14) % 2 ? cs.fa : cs.fb); else c.copy(cs.ro).lerp(cs.ro2, 0.5 + 0.5 * Math.sin(x * 0.07 + z * 0.05));
      if (!fair) c.lerp(cs.du, sstep(0.5, 4, y) * 0.8).lerp(cs.dr, sstep(4, 9, y) * 0.6); if (y < -0.4) c.copy(cs.sd);
      cl.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(cl, 3)); g.computeVertexNormals();
    // sandy faces where the dunes are steep
    const N = g.attributes.normal; for (let i = 0; i < P.count; i++) if (N.getY(i) < 0.8 && P.getY(i) > 1) { c.setRGB(cl[i * 3], cl[i * 3 + 1], cl[i * 3 + 2]).lerp(cs.sd, sstep(0.8, 0.55, N.getY(i))); cl.set([c.r, c.g, c.b], i * 3); }
    const ter = new T.Mesh(g, M.terrain); ter.name = 'links ground'; ter.receiveShadow = true; ter.userData.keep = true; ter.userData.inkClass = 'silhouette'; root.add(ter); }
  // the sea beyond the dunes (+z)
  { const sea = K.makeSea(T, { size: 3000, color: '#4f86a2', deep: '#3a6a8a', crestC: '#e8f0f2', seed: 9 }); sea.position.set(200, -1.2, 1650); sea.name = 'sea water'; sea.userData.keep = sea.userData.noCheck = sea.userData.noFit = true; sea.userData.inkClass = 'hidden'; root.add(sea); skip.push(sea); upd.push((t) => { sea.userData.U.uT.value = t; }); }
  // the tee: mown rectangle, two red markers; the practice green and the 1st green with pins and flags
  const TEE = k.box(8, 0.02, 6, M.tee, 0.5, 0.0, 0.2, { r: 0, ink: 'none', cast: false }); TEE.name = 'tee'; TEE.userData.keep = true; M.tee.map.repeat.set(1, 1);
  const markers = [V(0.55, 0, -2.3), V(0.55, 0, 2.5)]; for (const p of markers) { k.sph(0.085, M.red, p.x, 0.05, p.z, { seg: 12, seg2: 8 }); k.box(0.05, 0.02, 0.05, M.white, p.x, 0.015, p.z, { r: 0 }); }
  const FLAGS = [];
  const green = (cx, cz, R, pinX, pinZ, col) => { const gm = k.mesh(new T.CircleGeometry(R, 48).rotateX(-PI / 2), M.green, cx, groundY(cx, cz) + 0.015, cz, { ink: 'none', cast: false }); gm.name = 'green'; gm.userData.keep = true; M.green.map.repeat.set(1, 1);
    k.mesh(new T.CircleGeometry(0.06, 16).rotateX(-PI / 2), M.black, pinX, 0.02, pinZ, { ink: 'none', cast: false });
    k.cyl(0.012, 0.012, 2.2, M.white, pinX, 1.1, pinZ, { seg: 8 }); const F = makeFlag(T, { kind: 'white', w: 0.6, h: 0.42, seg: [12, 6], wind: 1.2, seed: FLAGS.length + 3 }); F.material.color.set(col); F.root.position.set(pinX, 2.18, pinZ); root.add(F.root); keepAll(F.root); noChk(F.root); FLAGS.push(F); };
  green(24, -15, 9, 25.5, -14, '#f2c63a'); green(330, FW(330), 16, 333, FW(330) + 2, '#d8261c');
  // pot bunkers: sand floors with a raised turf lip
  for (const [x, z, R] of [[64, FW(64) + 9, 2.6], [96, FW(96) - 11, 3.2], [150, FW(150) + 4, 2.4], [205, FW(205) - 8, 3.4], [312, FW(312) + 13, 3.0], [17, -7, 2.0]]) {
    k.mesh(new T.CircleGeometry(R, 32).rotateX(-PI / 2), M.sand, x, 0.02, z, { ink: 'none', cast: false }).name = 'bunker sand';
    k.mesh(new T.TorusGeometry(R + 0.15, 0.28, 6, 36).rotateX(-PI / 2).scale(1, 1, 0.6), S({ color: '#6a9a44', roughness: 0.9 }), x, 0.02, z, { ink: 'none', cast: false }); }
  // ropes round the tee: white posts, sagging ropes
  const ropeLine = (pts) => { for (let i = 0; i < pts.length; i++) { const [x, z] = pts[i]; k.cyl(0.04, 0.05, 1.0, M.white, x, 0.5, z, { seg: 8 });
      if (i) { const [x0, z0] = pts[i - 1], seg = []; for (let j = 0; j <= 8; j++) { const u = j / 8; seg.push([lerp(x0, x, u), 0.92 - 0.12 * Math.sin(u * PI), lerp(z0, z, u)]); } k.tube(seg, 0.018, M.rope, { segs: 12, radial: 5, cast: false }); } } };
  const lineP = (a, b, step = 3) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)), out = []; for (let i = 0; i <= n; i++) out.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); return out; };
  ropeLine(lineP([-12, 7], [-12, -6.5])); ropeLine(lineP([-12, -6.5], [9, -6.5])); ropeLine(lineP([9, -6.5], [60, -14])); ropeLine(lineP([6, 7.5], [60, 15]));
  // the crowd behind the ropes (they look at the golfer by default)
  const spots = [], face = [0, -0.6];
  crowdLine(spots, [-11.4, -7.3], [8.6, -7.3], 4, face, r);   // (no crowd on the -x side: the leaderboard and the hut are there) crowdLine(spots, [9.6, -7.4], [58, -14.8], 2, [20, 0], r, { empty: 0.35 }); crowdLine(spots, [7, 8.4], [58, 15.8], 2, [20, 0], r, { empty: 0.35 });
  const CROWD = crowdMesh(T, spots); root.add(CROWD);
  // starter's hut with the entries table in front of it
  const HUT = V(-8.4, 0, -4.6);
  { const hg = k.group(HUT.x, 0, HUT.z, 0), q = makeKit(T, hg); q.box(3.2, 2.5, 2.4, M.wood, 0, 1.25, 0, { r: 0.03 }); q.box(3.0, 0.1, 0.06, M.white, 0, 2.5, 1.22, { r: 0.01 });
    const roofL = q.box(3.6, 0.1, 1.55, M.slate, 0, 2.86, -0.62, { r: 0.01 }); roofL.rotation.x = -0.45; const roofR = q.box(3.6, 0.1, 1.55, M.slate, 0, 2.86, 0.62, { r: 0.01 }); roofR.rotation.x = 0.45;
    for (const s of [-1, 1]) { const gs = new T.Shape(); gs.moveTo(-1.2, 0); gs.lineTo(1.2, 0); gs.lineTo(0, 0.6); gs.closePath(); q.ext(gs, 0.08, M.woodW, s * 1.58, 2.5, 0, { rot: [0, PI / 2, 0] }); }
    q.box(1.5, 0.9, 0.05, M.glass, -0.5, 1.6, 1.21, { r: 0.01 }); q.box(1.7, 0.1, 0.3, M.woodW, -0.5, 1.1, 1.3, { r: 0.01 }); q.box(0.8, 2.0, 0.05, M.woodG, 0.95, 1.0, 1.21, { r: 0.01 });
    const sg = paintedSign(T, { text: 'STARTER', w: 1.6, h: 0.34 }); sg.position.set(-0.4, 2.25, 1.24); hg.add(sg);
    q.box(1.6, 0.06, 0.4, M.woodG, 1.9, 0.45, 0.2, { r: 0.01 }); for (const dx of [-0.7, 0.7]) q.box(0.06, 0.45, 0.36, M.iron, 1.9 + dx, 0.22, 0.2, { r: 0.01 }); }
  const TABLE = V(-7.6, 0, -1.9);
  { const tg = k.group(TABLE.x, 0, TABLE.z, 0), q = makeKit(T, tg); q.box(1.8, 0.05, 0.8, M.woodD, 0, 0.76, 0, { r: 0.01 }); q.box(1.84, 0.4, 0.02, S({ color: '#2f6a4a', roughness: 0.9 }), 0, 0.58, 0.41, { r: 0 });
    for (const [x, z] of [[-0.82, -0.34], [0.82, -0.34], [-0.82, 0.34], [0.82, 0.34]]) q.box(0.05, 0.74, 0.05, M.woodD, x, 0.37, z, { r: 0.01 });
    for (let i = 0; i < 5; i++) q.box(0.21, 0.004, 0.3, M.paper, -0.55 + (i % 2) * 0.03, 0.79 + i * 0.005, -0.12 + (i % 3) * 0.01, { r: 0, ink: 'none', rot: [0, 0.1 * (i - 2), 0] });
    q.box(0.24, 0.1, 0.16, M.woodD, 0.6, 0.83, -0.15, { r: 0.01 }); const sg = paintedSign(T, { text: 'ENTRIES', w: 0.9, h: 0.22, bg: '#f6f2e6', fg: '#2f6a4a', edge: '#2f6a4a' }); sg.position.set(0, 0.62, 0.43); tg.add(sg); }
  // leaderboard behind the tee, facing the tee / camera side
  const LB = leaderboard(T, k, M), BOARD_P = V(-17.5, 0, -14.5), BOARD_Y = 0.52; LB.g.position.copy(BOARD_P); LB.g.rotation.y = BOARD_Y; LB.g.updateMatrixWorld(true);
  // clubhouse, flagpole, a fence and a car park far behind; gorse bushes and marram clumps on the dunes
  { const cg = k.group(-62, 0, -66, 0.35), q = makeKit(T, cg); q.box(34, 7, 12, M.wall, 0, 3.5, 0, { r: 0.05 }); q.box(36, 0.4, 14, M.white, 0, 7.2, 0, { r: 0.03 }); const rf = new T.Shape(); rf.moveTo(-7.5, 0); rf.lineTo(7.5, 0); rf.lineTo(0, 3.4); rf.closePath(); q.ext(rf, 35, M.roof, 0, 7.4, 0, { rot: [0, PI / 2, 0], bevel: 0.05 });
    for (let i = -7; i <= 7; i++) { q.box(1.4, 1.6, 0.08, M.glass, i * 2.2, 4.6, 6.02, { r: 0.02 }); q.box(1.4, 1.6, 0.08, M.glass, i * 2.2, 1.8, 6.02, { r: 0.02 }); }
    q.box(4, 0.25, 3, M.white, 0, 3.0, 7.4, { r: 0.02 }); for (const dx of [-1.8, 1.8]) q.box(0.2, 3, 0.2, M.white, dx, 1.5, 8.8, { r: 0.02 }); q.cyl(0.08, 0.1, 12, M.white, 20, 6, 9, { seg: 8 });
    const F = makeFlag(T, { kind: 'white', w: 2.4, h: 1.4, seg: [16, 8], wind: 1.1, seed: 9 }); F.material.color.set('#2a4a8a'); F.root.position.set(20, 11.8, 9); cg.add(F.root); keepAll(F.root); noChk(F.root); FLAGS.push(F); }
  const gorseG = new T.IcosahedronGeometry(1, 0), gN = 70, gI = new T.InstancedMesh(gorseG, M.gorse, gN * 3), yI = new T.InstancedMesh(new T.IcosahedronGeometry(0.12, 0), M.gorseY, gN * 30), O = new T.Object3D(); let gi = 0, yi = 0;
  for (let i = 0; i < gN; i++) { let x, z; for (let tries = 0; tries < 30; tries++) { x = -60 + r() * 420; z = -70 + r() * 200; if (flatK(x, z) < 0.15 && !(Math.abs(x) < 30 && z > -30 && z < 20)) break; } const y = groundY(x, z), s = 0.7 + r() * 1.0;
    for (let j = 0; j < 3; j++) { O.position.set(x + (j - 1) * s * 0.9, y + s * 0.45, z + (r() - 0.5) * s); O.rotation.set(r() * 3, r() * 3, r() * 3); O.scale.set(s * (0.9 + r() * 0.3), s * 0.7, s); O.updateMatrix(); gI.setMatrixAt(gi++, O.matrix); }
    for (let j = 0; j < 30; j++) { const a = r() * TAU, b = r() * 1.2; O.position.set(x + Math.cos(a) * s * 1.6 * (0.3 + 0.7 * r()), y + s * (0.5 + 0.55 * Math.sin(b)), z + Math.sin(a) * s * 0.9); O.rotation.set(0, 0, 0); O.scale.setScalar(0.8 + r() * 0.6); O.updateMatrix(); yI.setMatrixAt(yi++, O.matrix); } }
  for (const m of [gI, yI]) { m.castShadow = m === gI; m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'silhouette'; root.add(m); }
  // solid grass tufts: thick round the tee and the rough near the camera, marram clumps on the dunes
  const tS = []; for (let i = 0; i < 900; i++) { const x = -14 + r() * 80, z = -12 + r() * 32; if (Math.abs(x - 0.5) < 4.4 && Math.abs(z - 0.2) < 3.4) continue; if (x > 6 && Math.abs(z - FW(x)) < 17) continue; if (Math.hypot(x - 24, z + 15) < 9.5) continue; if (x < -6.5 && x > -10.5 && z > -6.5 && z < -0.8) continue; if (z < -6.2 && z > -13) continue; if (x < -11.5) continue; if (x > 6 && (z > 7 || z < -6)) continue; if (Math.hypot(x - 17, z + 7) < 2.8) continue; tS.push([x, groundY(x, z), z, 0.55 + r() * 0.5]); }
  for (let i = 0; i < 1300; i++) { const x = -60 + r() * 380, z = -60 + r() * 180, y = groundY(x, z); if (y < 0.8) continue; tS.push([x, y, z, 1.1 + r() * 0.9]); }
  const TUFT = tufts(T, root, tS, (s) => s[1] > 0.8 ? ['#a8a870', '#b8b07a', '#8a9a5a'][Math.abs(Math.floor(s[0] * 7 + s[2] * 3)) % 3] : ['#5a8a3a', '#6a9a44', '#4f7f34'][Math.abs(Math.floor(s[0] * 5 + s[2] * 11)) % 3]);
  mergeStatic(T, root); root.traverse(q => { if (q.isMesh && /^merged/.test(q.name || '')) q.userData.noCheck = true; });
  const U = root.userData; U.marks = {
    ball: V(0, 0, 0), golfer: V(-0.05, 0, -0.62), tee: V(0.5, 0, 0.2), markers, partner: [V(2.6, 0, -2.6), V(3.8, 0, -1.7)], starter: V(HUT.x + 2.2, 0, HUT.z + 1.6),
    table: V(TABLE.x, 0.79, TABLE.z), desk: V(TABLE.x, 0, TABLE.z - 0.78), front: V(TABLE.x + 0.1, 0, TABLE.z + 0.85), hutFront: V(HUT.x, 0, HUT.z + 1.3),
    board: LB.g.localToWorld(LB.faceLocal.clone()), boardYaw: BOARD_Y, plate: (i) => root.worldToLocal(LB.g.localToWorld(LB.plateLocal(i))), green0: V(24, 0, -15), pin0: V(25.5, 0, -14), green1: V(330, 0, FW(330)), pin1: V(333, 0, FW(330) + 2),
    rope: V(-2, 0, -7.4), clubhouse: V(-62, 0, -66), fairway: V(80, 0, FW(80)), crowdBack: V(-1.5, 0, -8.4) };
  U.skipTone = skip; U.fog = ['#c2d0da', 120, 1500]; U.sunDir = new T.Vector3(0.45, 0.62, 0.62).normalize(); U.cam = null;
  U.crowd = (level, mood, t, look) => CROWD.userData.set(level, mood || 'idle', t, look || U.marks.golfer);
  U.board = (b) => LB.g.userData.set(b);
  U.update = (t, s = {}) => { const L = s.links || {}; const w = val(L.wind, t) ?? 1; FLAGS.forEach(F => { F.wind = 1.1 * w; F.update(t); }); TUFT(t, w); upd.forEach(f => f(t));
    U.crowd(val(L.crowd, t) ?? 0.5, val(L.mood, t) || 'idle', t, val(L.look, t)); U.board(val(L.board, t) || { rows: [] }); };
  U.update(0, {});
  return root; }

// ================================================================ THE SHIPYARD =======================================
function truss(T, q, M, L, w, h, mat) { // a solid box truss along +z from 0 to L: four chords, solid diagonals (no thin alpha)
  for (const [x, y] of [[-w / 2, 0], [w / 2, 0], [-w / 2, h], [w / 2, h]]) q.box(0.22, 0.22, L, mat, x, y, L / 2, { r: 0.02 });
  const n = Math.round(L / 2.2); for (let i = 0; i < n; i++) { const z0 = i * L / n, z1 = (i + 1) * L / n, zc = (z0 + z1) / 2, d = Math.hypot(z1 - z0, h), a = Math.atan2(h, z1 - z0) * (i % 2 ? 1 : -1);
    for (const x of [-w / 2, w / 2]) { const b = q.box(0.12, 0.12, d, mat, x, h / 2, zc, { r: 0.01 }); b.rotation.x = -a; } q.box(w, 0.12, 0.12, mat, 0, 0, z0, { r: 0.01 }); q.box(w, 0.12, 0.12, mat, 0, h, z0, { r: 0.01 }); } }
export async function shipyard(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'shipyard'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(1976), skip = [];
  // quay, its edge face, bollards, rails; the yard behind; water
  const Q = k.box(240, 3, 70, M.concrete, 0, -1.5, -35, { r: 0.05 }); Q.name = 'quay'; k.box(240, 0.4, 0.6, M.concreteD, 0, 0.0, -0.3, { r: 0.04 });
  for (let x = -100; x <= 100; x += 12) { k.cyl(0.22, 0.28, 0.6, M.black, x, 0.3, -0.9, { seg: 12 }); k.sph(0.26, M.black, x, 0.62, -0.9, { seg: 10, seg2: 6 }); }
  for (const z of [-3.2, -10.8]) k.box(240, 0.08, 0.14, M.steel, 0, 0.04, z, { r: 0 });
  { const sea = K.makeSea(T, { size: 1600, color: '#3a5e6e', deep: '#2a4a5a', crestC: '#c8d8dc', seed: 4, patches: 0.4 }); sea.position.set(0, DOCK_Y, 400); sea.name = 'dock water'; sea.userData.keep = sea.userData.noCheck = sea.userData.noFit = true; sea.userData.inkClass = 'hidden'; root.add(sea); skip.push(sea); root.userData.sea = sea; }
  // the ship being fitted out: a long steel hull with red boot topping, a part-built superstructure in scaffolding
  { const sg = k.group(-6, 0, 21, 0), q = makeKit(T, sg), L = 120, B = 18, hs = new T.Shape(); hs.moveTo(-L / 2, -6); hs.lineTo(L / 2 - 16, -6); hs.quadraticCurveTo(L / 2, -5, L / 2 + 4, 6); hs.lineTo(-L / 2 + 1, 6); hs.quadraticCurveTo(-L / 2 - 3, 2, -L / 2, -6);
    q.ext(hs, B, M.hull, 0, 0, 0, { bevel: 0.3, curve: 12 }); const bt = q.ext(hs, B + 0.1, M.hullR, 0, -2.2, 0, { bevel: 0.15 }); bt.scale.set(1, 0.3, 1);
    q.box(L - 20, 0.4, B - 1, M.oxide, -4, 6.2, 0, { r: 0.05 }); q.box(26, 8, B - 5, M.white, -32, 10.4, 0, { r: 0.1 }); q.box(18, 4, B - 8, M.oxide, -32, 16.4, 0, { r: 0.1 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) q.box(0.12, 12, 0.12, M.steel, -46 + i * 3.6, 12, -7.5 + j * 5, { r: 0.01 }); for (let y = 8; y <= 18; y += 2.5) for (const z of [-7.6, 7.6]) q.box(30, 0.08, 0.5, M.wood, -32, y, z, { r: 0.01 });
    for (const x of [10, 26, 42]) { q.box(7, 0.6, 6, M.oxide, x, 6.7, 0, { r: 0.05 }); } q.cyl(0.25, 0.25, 14, M.steel, 22, 13, 0, { seg: 8 });
    const nm = paintedSign(T, { text: 'YARD No 1062', w: 9, h: 1.0, bg: '#4a5058', fg: '#f2efe6', edge: '#4a5058' }); nm.position.set(36, 2.6, -B / 2 - 0.45); nm.rotation.y = PI; sg.add(nm); }
  // the dock crane: portal on rails, a slewing turret with machinery house and cab, a lattice boom, cable, hook and load
  const CRANE = V(0, 0, -7);
  { const pg = k.group(CRANE.x, 0, CRANE.z, 0), q = makeKit(T, pg); for (const [x, z] of [[-4, -3.8], [4, -3.8], [-4, 3.8], [4, 3.8]]) { q.box(0.7, 10, 0.7, M.craneY, x, 5, z, { r: 0.05 }); q.box(1.6, 0.6, 1.2, M.craneD, x, 0.3, z, { r: 0.05 }); }
    q.box(9, 1.0, 9, M.craneY, 0, 10.2, 0, { r: 0.05 }); for (const z of [-3.8, 3.8]) for (const s2 of [-1, 1]) { const b = q.box(9.4, 0.32, 0.32, M.craneY, 0, 5.4, z, { r: 0.03 }); b.rotation.z = s2 * 0.95; } q.cyl(2.6, 2.6, 0.8, M.craneD, 0, 11.1, 0, { seg: 24 }); }
  const TUR = new T.Group(); TUR.position.set(CRANE.x, 11.5, CRANE.z); root.add(TUR);
  { const q = makeKit(T, TUR); q.box(6, 4.4, 7, M.craneY, 0, 2.2, -1.5, { r: 0.08 }); q.box(6.4, 0.3, 7.4, M.craneD, 0, 4.5, -1.5, { r: 0.04 }); q.box(5.5, 2.6, 2.2, M.craneD, 0, 1.3, -5.6, { r: 0.05 });
    const sg = paintedSign(T, { text: 'SAFE LOAD 30 TONS', w: 4.6, h: 0.5, bg: '#1c1c20', fg: '#f2c63a', edge: '#f2c63a' }); sg.scale.setScalar(0.62); sg.position.set(1.5, 3.6, 2.02); TUR.add(sg);
    // the cab: front-left of the turret, an open window (no glass) so the driver can be seen; floor at y CAB_Y (world, set-local)
    const cg = new T.Group(); cg.position.set(-2.1, CAB_Y - 11.5, 2.9); TUR.add(cg); cg.name = 'crane cab'; const c = makeKit(T, cg);
    c.box(2.6, 0.12, 2.4, M.craneD, 0, -0.06, 0, { r: 0.02 }); c.box(2.6, 1.0, 0.1, M.craneY, 0, 0.5, 1.2, { r: 0.02 }); c.box(2.6, 0.35, 0.1, M.craneY, 0, 2.25, 1.2, { r: 0.02 }); for (const x of [-1.27, 1.27]) c.box(0.1, 2.4, 2.4, M.craneY, x, 1.2, 0, { r: 0.02 });
    for (const x of [-1.25, 1.25]) c.box(0.08, 1.5, 0.08, M.craneD, x, 1.4, 1.2, { r: 0.01 }); c.box(2.6, 2.4, 0.1, M.craneY, 0, 1.2, -1.2, { r: 0.02 }); c.box(2.8, 0.14, 2.6, M.craneD, 0, 2.48, 0, { r: 0.02 });
    c.box(1.3, 0.9, 0.35, M.craneD, 0.1, 0.45, 0.95, { r: 0.03 }); c.box(0.06, 0.04, 0.06, M.red, 0.1, 0.92, 1.0, { r: 0 }); c.box(0.4, 0.45, 0.4, M.leather, 0.1, 0.25, -0.5, { r: 0.04 });
    cg.userData.levers = [0, 1].map(i => { const lg = new T.Group(); lg.position.set(i ? 0.42 : -0.22, 0.9, 0.95); cg.add(lg); const lk = makeKit(T, lg); lk.cyl(0.015, 0.015, 0.36, M.steel, 0, 0.18, 0, { seg: 6 }); lk.sph(0.035, M.black, 0, 0.37, 0, { seg: 8, seg2: 6 }); keepAll(lg); noChk(lg); return lg; });
    TUR.userData.cab = cg; keepAll(cg);
    // the boom: pivot at the turret front, rising toward +z (turret-local)
    const BG = new T.Group(); BG.position.set(0, 3.2, 1.6); BG.rotation.x = -0.42; TUR.add(BG); const bq = makeKit(T, BG); truss(T, bq, M, 36, 1.4, 1.2, M.craneY); bq.box(1.8, 1.6, 1.2, M.craneD, 0, 0.6, 36.2, { r: 0.05 }); TUR.userData.boom = BG; TUR.userData.tipL = new T.Vector3(0, 0, 36.6);
    // counter-jib at the back
    q.box(2.4, 1.6, 3.4, M.concreteD, 0, 2.8, -6.6, { r: 0.05 }); }
  keepAll(TUR);
  const CABLE = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 1, 6), M.black); CABLE.geometry.translate(0, -0.5, 0); root.add(CABLE); CABLE.userData.keep = CABLE.userData.noCheck = true; CABLE.castShadow = true;
  const HOOK = new T.Group(); root.add(HOOK); { const q = makeKit(T, HOOK); q.box(0.7, 0.9, 0.4, M.craneY, 0, 0.0, 0, { r: 0.08 }); q.mesh(new T.TorusGeometry(0.22, 0.07, 8, 16, PI * 1.4), M.steel, 0, -0.7, 0, { ink: 'none', rot: [0, 0, PI * 0.8] });
    const LOAD = new T.Group(); LOAD.position.y = -2.6; HOOK.add(LOAD); const lq = makeKit(T, LOAD); lq.box(5.5, 0.35, 2.4, M.plate, 0, 0, 0, { r: 0.03 }); for (const [x, z] of [[-2.4, -1], [2.4, -1], [-2.4, 1], [2.4, 1]]) { const ch = lq.cyl(0.03, 0.03, Math.hypot(x, 1.85, z), M.steel, x / 2, 0.95, z / 2, { seg: 5 }); ch.lookAt(new T.Vector3(0, 1.9, 0)); ch.rotateX(PI / 2); }
    HOOK.userData.load = LOAD; } keepAll(HOOK); noChk(HOOK);
  // a second crane, big sheds with sawtooth roofs, a chimney, stacked plates, drums, a hill of terraces behind
  { const cg = k.group(-58, 0, -7, 0.9), q = makeKit(T, cg); for (const [x, z] of [[-4, -3.8], [4, -3.8], [-4, 3.8], [4, 3.8]]) q.box(0.7, 10, 0.7, M.craneY, x, 5, z, { r: 0.05 }); q.box(9, 1, 9, M.craneY, 0, 10.2, 0, { r: 0.05 }); q.box(6, 4.4, 7, M.craneY, 0, 13.4, -1.5, { r: 0.08 });
    const bg = q.group(0, 14.5, 1.6, 0); bg.rotation.x = -0.65; truss(T, makeKit(T, bg), M, 32, 1.4, 1.2, M.craneY); }
  for (let i = 0; i < 4; i++) { const sg = k.group(-75 + i * 42, 0, -52, 0), q = makeKit(T, sg); q.box(38, 16, 28, i % 2 ? M.tin : M.tinB, 0, 8, 0, { r: 0.05 });
    for (let j = 0; j < 6; j++) { const sw = new T.Shape(); sw.moveTo(-3.2, 0); sw.lineTo(3.2, 0); sw.lineTo(3.2, 3.2); sw.closePath(); q.ext(sw, 28, M.slate, -15.8 + j * 6.3, 16, 0, { rot: [0, PI / 2, 0], bevel: 0.03 }); }
    q.box(8, 10, 0.2, M.concreteD, 0, 5, 14.1, { r: 0.02 }); }
  k.cyl(1.6, 2.0, 34, M.brickD, 70, 17, -70, { seg: 16 });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) k.box(5.5, 0.25, 2.4, M.plate, 18 + (i % 3) * 6.5, 0.13 + j * 0.27, -16 - Math.floor(i / 3) * 3.2, { r: 0.02, rot: [0, (r() - 0.5) * 0.08, 0] });
  for (let i = 0; i < 9; i++) { const x = -22 + (i % 3) * 0.9, z = -14 - Math.floor(i / 3) * 0.9; k.cyl(0.3, 0.3, 0.9, i % 2 ? M.drum : M.drumR, x, 0.45, z, { seg: 14 }); }
  { const hill = new T.Mesh(new T.PlaneGeometry(900, 300, 60, 20).rotateX(-PI / 2), S({ color: '#6a8a5a', roughness: 0.95, flatShading: true })); const P = hill.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i); P.setY(i, Math.max(0, (-z - 20) * 0.22) + 6 * Math.sin(P.getX(i) * 0.02)); }
    hill.geometry.computeVertexNormals(); hill.position.set(0, -0.2, -160); hill.userData.keep = hill.userData.noCheck = hill.userData.noFit = true; hill.userData.inkClass = 'silhouette'; root.add(hill);
    const nH = 220, hw = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), M.brick, nH), hr = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), M.slate, nH), O = new T.Object3D(); let n = 0;
    for (let row = 0; row < 8; row++) for (let i = 0; i < 28; i++) { const x = -300 + i * 22 + row * 7, z = -205 - row * 22, y = Math.max(0, (-(z + 160) - 20) * 0.22) + 6 * Math.sin(x * 0.02) - 0.4; if (n >= nH) break; O.position.set(x, y + 3.5, z); O.rotation.set(0, 0, 0); O.scale.set(20, 7, 8); O.updateMatrix(); hw.setMatrixAt(n, O.matrix); O.position.y = y + 7.6; O.rotation.set(PI / 4, 0, 0); O.scale.set(20, 4.2, 4.2); O.updateMatrix(); hr.setMatrixAt(n, O.matrix); n++; }
    for (const m of [hw, hr]) { m.count = n; m.castShadow = false; m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'silhouette'; root.add(m); } }
  const GULLS = gulls(T, root, 7, 10, [0, 6, 70, 40, 9, 10]);
  mergeStatic(T, root); root.traverse(q => { if (q.isMesh && /^merged/.test(q.name || '')) q.userData.noCheck = true; });
  const U = root.userData, TIP = new T.Vector3(), cabW = new T.Vector3();
  U.crane = (o = {}) => { TUR.rotation.y = o.slew ?? 0; TUR.updateMatrixWorld(true); U.tipW(TIP); const drop = o.drop ?? 9, sway = o.sway ?? 0;
    CABLE.position.copy(root.worldToLocal(TIP.clone())); CABLE.scale.set(1, drop, 1); CABLE.rotation.set(sway, 0, sway * 0.4); CABLE.updateMatrix();
    const end = new T.Vector3(0, -drop, 0).applyEuler(CABLE.rotation).add(CABLE.position); HOOK.position.copy(end); HOOK.rotation.set(sway, TUR.rotation.y, sway * 0.4); HOOK.userData.load.visible = (o.load ?? 1) > 0;
    const lv = TUR.userData.cab.userData.levers; lv[0].rotation.x = o.lever0 ?? 0; lv[1].rotation.x = o.lever1 ?? 0; root.updateMatrixWorld(true); };
  U.tipW = (v = new T.Vector3()) => { TUR.updateMatrixWorld(true); return TUR.userData.boom.localToWorld(v.copy(TUR.userData.tipL)); };
  U.tip = () => U.tipW(new T.Vector3());
  U.cabAt = () => { const cg = TUR.userData.cab; cg.updateMatrixWorld(true); return { p: cg.localToWorld(new T.Vector3(0.1, 0, 0.45)), knob: (i) => cg.userData.levers[i].localToWorld(new T.Vector3(0, 0.37, 0)), ry: TUR.rotation.y + root.rotation.y, win: cg.localToWorld(new T.Vector3(0, 1.45, 1.2)), group: cg }; };
  U.marks = { crane: CRANE, quay: V(0, 0, -1.6), worker: [V(-5.5, 0, -2.2), V(6.5, 0, -3.0), V(10, 0, -12)], ship: V(-6, 0, 21), plates: V(24, 0, -17) };
  U.skipTone = skip; U.fog = ['#b8c4cc', 90, 1200]; U.sunDir = new T.Vector3(-0.35, 0.6, 0.7).normalize();
  U.update = (t, s = {}) => { const y = s.yard || {}; U.crane({ slew: val(y.slew, t) ?? 0.2 * Math.sin(t * 0.3), drop: val(y.drop, t) ?? 9, sway: val(y.sway, t) ?? 0.05 * Math.sin(t * 1.6), load: val(y.load, t) ?? 1, lever0: val(y.lever0, t) ?? 0, lever1: val(y.lever1, t) ?? 0 });
    GULLS(t); U.sea.userData.U.uT.value = t; };
  U.sea = root.userData.sea; U.update(0, {});
  return root; }

// ================================================================ THE BEACH ==========================================
export async function beach(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'beach'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(77), skip = [];
  const bY = (x, z) => -0.06 * Math.max(0, z) - 0.002 * z * Math.max(0, z) * 0 + 0.25 * Math.sin(x * 0.05) * sstep(-10, 4, -z) + (z < -14 ? (-14 - z) * 0.25 : 0);
  { const g = new T.PlaneGeometry(400, 120, 160, 60); g.rotateX(-PI / 2); g.translate(0, 0, 20); const P = g.attributes.position, cl = new Float32Array(P.count * 3), c = new T.Color(), A = new T.Color('#e2d0a0'), B_ = new T.Color('#c8b488'), Pb = new T.Color('#a8a092'), Wt = new T.Color('#9a8a6a');
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = bY(x, z); P.setY(i, y); c.copy(A).lerp(B_, 0.5 + 0.5 * Math.sin(x * 0.03 + z * 0.08)).lerp(Pb, sstep(3, 7, z) * (1 - sstep(10, 14, z))).lerp(Wt, sstep(9, 13, z)); cl.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(cl, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, M.terrain); m.name = 'beach sand'; m.receiveShadow = true; m.userData.keep = true; m.userData.inkClass = 'silhouette'; root.add(m); }
  const sea = K.makeSea(T, { size: 3000, color: '#4a7e96', deep: '#3a6a88', crestC: '#eef4f4', seed: 12 }); sea.position.set(0, -0.62, 1510); sea.name = 'sea water'; sea.userData.keep = sea.userData.noCheck = sea.userData.noFit = true; sea.userData.inkClass = 'hidden'; root.add(sea); skip.push(sea);
  // the surf: a broken white band that runs up and back (pure in t)
  const foamT = canvasTex(T, 1024, 64, (x, w, h) => { const rr = K.rng(5); for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${0.5 + rr() * 0.5})`; x.beginPath(); x.ellipse(rr() * w, h / 2 + (rr() - 0.5) * h * 0.5, 6 + rr() * 30, 3 + rr() * 8, 0, 0, TAU); x.fill(); } }); foamT.wrapS = T.RepeatWrapping; foamT.repeat.set(8, 1);
  const FOAM = new T.Mesh(new T.PlaneGeometry(400, 1.6).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: foamT, transparent: true, depthWrite: false, opacity: 0.9 })); FOAM.name = 'surf splash'; FOAM.userData.keep = FOAM.userData.noCheck = FOAM.userData.noFit = true; FOAM.userData.inkClass = 'hidden'; FOAM.renderOrder = 2; root.add(FOAM); skip.push(FOAM);
  // pebbles (solid, instanced) in a band above the waterline and scattered on the sand
  { const n = 2400, pm = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), M.pebble, n), O = new T.Object3D(), c = new T.Color(); let i = 0;
    while (i < n) { const x = -60 + r() * 120, z = -6 + r() * 17, band = sstep(2, 5, z) * (1 - sstep(9.5, 11, z)); if (r() > 0.12 + band * 0.88) continue; const s = 0.03 + r() * 0.05; O.position.set(x, bY(x, z) + s * 0.3, z); O.rotation.set(r() * 3, r() * 3, r() * 3); O.scale.set(s * 1.3, s * 0.6, s); O.updateMatrix(); pm.setMatrixAt(i, O.matrix); c.set(['#b8b0a2', '#8a8478', '#d8d0c0', '#9a8a7a', '#6e6a66'][Math.floor(r() * 5)]); pm.setColorAt(i, c); i++; }
    pm.castShadow = false; pm.receiveShadow = true; pm.userData.keep = pm.userData.noCheck = pm.userData.noFit = true; pm.userData.inkClass = 'hidden'; pm.name = 'pebbles'; root.add(pm); }
  // groynes: timber posts and planks running down into the sea
  for (const gx of [-26, 24]) for (let z = -6; z <= 22; z += 1.1) { const y = bY(gx, z); k.box(0.26, 1.3, 0.26, M.woodD, gx, y + 0.45, z, { r: 0.03 }); if (z < 16) k.box(0.12, 0.7, 1.1, M.wood, gx + 0.18, y + 0.3, z + 0.55, { r: 0.02 }); }
  // promenade wall, railings, beach huts, lamp posts; a headland and the shipyard cranes far off
  k.box(300, 2.2, 1.2, M.concrete, 0, bY(0, -15) + 1.1 - 0.4, -15.5, { r: 0.05 }); const PY = bY(0, -15) + 1.8; k.box(300, 0.1, 8, M.pave, 0, PY - 0.05, -20, { r: 0 });
  for (let x = -140; x <= 140; x += 2) k.box(0.05, 0.9, 0.05, M.iron, x, PY + 0.45, -15.3, { r: 0 }); for (const y of [0.85, 0.45]) k.box(280, 0.05, 0.05, M.iron, 0, PY + y, -15.3, { r: 0 });
  for (let i = 0; i < 14; i++) { const x = -40 + i * 3.2, hg = k.group(x, PY, -21, 0), q = makeKit(T, hg); q.box(2.4, 2.2, 2.2, M.huts[i % 5], 0, 1.1, 0, { r: 0.03 }); const rf = new T.Shape(); rf.moveTo(-1.35, 0); rf.lineTo(1.35, 0); rf.lineTo(0, 0.7); rf.closePath(); q.ext(rf, 2.5, M.white, 0, 2.2, 0, { rot: [0, 0, 0], bevel: 0.02 }); q.box(1.0, 1.7, 0.05, M.white, 0, 0.9, 1.12, { r: 0.01 }); }
  for (let x = -60; x <= 60; x += 15) { k.cyl(0.07, 0.09, 4, M.iron, x, PY + 2, -16.2, { seg: 8 }); k.sph(0.2, M.white, x, PY + 4.1, -16.2, { seg: 10, seg2: 8 }); }
  { const hd = new T.Mesh(new T.IcosahedronGeometry(1, 2), S({ color: '#6a8a5a', roughness: 0.95, flatShading: true })); hd.scale.set(260, 40, 120); hd.position.set(380, -12, 260); hd.userData.keep = hd.userData.noCheck = hd.userData.noFit = true; hd.userData.inkClass = 'silhouette'; root.add(hd);
    for (const [x, z] of [[-420, 300], [-470, 340]]) { const cg = k.group(x, 0, z, 0.6), q = makeKit(T, cg); q.box(2, 32, 2, M.craneY, 0, 16, 0, { r: 0.1, cast: false }); const b = q.box(1.4, 1.4, 40, M.craneY, 0, 32, 12, { r: 0.1, cast: false }); b.rotation.x = -0.35; } }
  const GULLS = gulls(T, root, 9, 8, [0, 8, 60, 30, 5, 8]);
  mergeStatic(T, root); root.traverse(q => { if (q.isMesh && /^merged/.test(q.name || '')) q.userData.noCheck = true; });
  const U = root.userData; U.marks = { spot: V(0, bY(0, 1), 1), book: V(-3.2, bY(-3.2, -1.5), -1.5), water: V(0, -0.6, 17) }; U.groundY = bY;
  U.skipTone = skip; U.fog = ['#c8d4dc', 120, 1600]; U.sunDir = new T.Vector3(-0.5, 0.55, 0.65).normalize();
  U.update = (t) => { sea.userData.U.uT.value = t; const run = Math.sin(t * 0.9) * 0.5 + 0.5; FOAM.position.set(0, bY(0, 10) + 0.07 + 0.02 * run, 10.2 - 1.6 * run); FOAM.material.opacity = 0.5 + 0.4 * run; foamT.offset.x = t * 0.01; GULLS(t); };
  U.update(0); return root; }

// ================================================================ THE PARK + STREET ==================================
export function postbox(T) { const M = mats(T), g = new T.Group(); g.name = 'pillar box'; const k = makeKit(T, g);
  k.cyl(0.3, 0.32, 1.25, M.postbox, 0, 0.625, 0, { seg: 28 }); k.cyl(0.34, 0.34, 0.08, M.postbox, 0, 1.28, 0, { seg: 28 }); k.lathe([[0.0, 0.0], [0.33, 0.0], [0.3, 0.1], [0.18, 0.2], [0.0, 0.23]], M.postbox, 0, 1.32, 0, { seg: 28 });
  k.cyl(0.34, 0.36, 0.08, M.black, 0, 0.04, 0, { seg: 28 }); k.box(0.3, 0.06, 0.08, M.black, 0, 1.1, 0.29, { r: 0.01 });   // the slot (dark)
  const pl = canvasTex(T, 128, 96, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(30,30,40,.5)'; for (let i = 0; i < 5; i++) x.fillRect(14, 16 + i * 15, 100 - (i % 2) * 30, 6); });
  const p = new T.Mesh(new T.PlaneGeometry(0.2, 0.15), new T.MeshStandardMaterial({ map: pl, roughness: 0.7 })); p.position.set(0, 0.9, 0.305); g.add(p); p.userData.noCheck = true;
  g.userData.slot = new T.Vector3(0, 1.1, 0.32); return g; }
export async function park(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'park'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(1966), trees = [];
  const G = k.box(200, 0.1, 120, M.grass, 0, -0.05, 30, { r: 0, ink: 'none', cast: false }); G.name = 'park grass'; M.grass.map.repeat.set(12, 1);
  { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, x = -60 + u * 120; pts.push(new T.Vector3(x, 0.012, -12 + 5 * Math.sin(u * 4))); } const shp = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 1.4, 4).scale(1, 0.01, 1), M.path); shp.name = 'path'; shp.receiveShadow = true; shp.userData.keep = true; root.add(shp); }
  const tree = (x, z, s) => { const g = new T.Group(); g.position.set(x, 0, z); root.add(g); const q = makeKit(T, g); q.cyl(0.25 * s, 0.38 * s, 4.2 * s, M.bark, 0, 2.1 * s, 0, { seg: 10 }); const crown = new T.Group(); crown.position.y = 4.6 * s; g.add(crown); const qc = makeKit(T, crown);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = i ? 1.5 * s : 0; const m = qc.mesh(new T.IcosahedronGeometry((1.5 + r() * 0.6) * s, 1), i % 2 ? M.leaf : M.leaf2, Math.cos(a) * rr, (i ? 0.2 : 1.0) * s + r() * 0.6 * s, Math.sin(a) * rr, { ink: 'none' }); m.castShadow = true; }
    keepAll(g); noChk(crown); trees.push({ crown, ph: r() * TAU }); };
  for (const [x, z, s] of [[-14, -4, 1.1], [12, -6, 1.0], [-22, 12, 1.2], [26, 10, 1.15], [-6, 26, 1.0], [16, 30, 1.25], [40, -2, 1.1], [-40, 4, 1.2], [-30, -16, 0.9], [34, -16, 0.95]]) tree(x, z, s);
  for (const [x, z, ry] of [[-6, -14.6, 0], [9, -9.6, PI], [-24, -10.5, 0.2]]) { const bg = k.group(x, 0, z, ry), q = makeKit(T, bg); q.box(1.6, 0.06, 0.42, M.woodG, 0, 0.46, 0, { r: 0.01 }); q.box(1.6, 0.36, 0.05, M.woodG, 0, 0.72, -0.2, { r: 0.01 }); for (const dx of [-0.7, 0.7]) q.box(0.06, 0.46, 0.44, M.iron, dx, 0.23, 0, { r: 0.01 }); }
  for (let x = -50; x <= 50; x += 16) { k.cyl(0.07, 0.1, 3.6, M.iron, x, 1.8, -15.5, { seg: 8 }); k.box(0.32, 0.4, 0.32, M.glass, x, 3.75, -15.5, { r: 0.03 }); k.box(0.4, 0.06, 0.4, M.iron, x, 4.0, -15.5, { r: 0.01 }); }
  for (let x = -60; x <= 60; x += 2.4) if (Math.abs(x + 3) > 3) k.box(2.2, 1.0, 0.9, M.hedge, x, 0.5, -22.6, { r: 0.2 });
  // iron railings and gate, pavement, kerb, road, a terrace of red-brick houses
  for (let x = -60; x <= 60; x += 0.16) if (Math.abs(x + 3) > 1.4) k.box(0.025, 1.2, 0.025, M.iron, x, 0.6, -24, { r: 0, cast: false }); for (const y of [1.05, 0.2]) k.box(120, 0.04, 0.04, M.iron, 0, y, -24, { r: 0 }); for (const s of [-1, 1]) k.box(0.12, 1.5, 0.12, M.iron, -3 + s * 1.45, 0.75, -24, { r: 0.02 });
  k.box(200, 0.15, 4, M.pave, 0, 0.075, -26.2, { r: 0 }).name = 'pavement'; k.box(200, 0.16, 0.25, M.concreteD, 0, 0.08, -28.25, { r: 0.02 }); k.box(200, 0.04, 9, M.tarmac, 0, 0.02, -32.8, { r: 0 }).name = 'road';
  for (let x = -80; x <= 80; x += 2.4) k.box(1.0, 0.012, 0.12, M.white, x, 0.045, -32.8, { r: 0, ink: 'none' });
  k.box(200, 0.15, 3, M.pave, 0, 0.075, -38.8, { r: 0 });
  for (let i = -9; i <= 9; i++) { const x = i * 6.2, hg = k.group(x, 0, -44.5, 0), q = makeKit(T, hg); q.box(6.2, 7.2, 8, i % 2 ? M.brick : M.brickD, 0, 3.6, 0, { r: 0.02 }); const rf = new T.Shape(); rf.moveTo(-4.2, 0); rf.lineTo(4.2, 0); rf.lineTo(0, 3.0); rf.closePath(); q.ext(rf, 6.25, M.slate, 0, 7.2, 0, { rot: [0, PI / 2, 0], bevel: 0.02 });
    q.box(0.9, 1.4, 0.9, M.brickD, 2.4, 10.4, -0.5, { r: 0.02 }); for (const [wx, wy] of [[-1.5, 1.6], [-1.5, 5.0], [1.2, 5.0]]) { q.box(1.5, 1.5, 0.08, M.glass, wx, wy, 4.02, { r: 0.02 }); q.box(1.7, 0.12, 0.18, M.white, wx, wy - 0.8, 4.05, { r: 0.01 }); }
    q.box(1.0, 2.1, 0.08, [M.woodG, M.red, M.huts[1], M.black][(i + 9) % 4], 1.4, 1.05, 4.02, { r: 0.02 }); q.box(1.2, 0.1, 0.3, M.white, 1.4, 2.2, 4.1, { r: 0.01 }); q.box(1.4, 0.15, 0.5, M.concrete, 1.4, 0.07, 4.25, { r: 0.01 }); }
  const PB = postbox(T), PBP = V(-0.6, 0.15, -26.6); PB.position.copy(PBP); root.add(PB); PB.rotation.y = 0; keepAll(PB);
  mergeStatic(T, root); root.traverse(q => { if (q.isMesh && /^merged/.test(q.name || '')) q.userData.noCheck = true; });
  const U = root.userData; U.marks = { spot: V(2, 0, 2), walk0: V(-12, 0, 4.2), walk1: V(14, 0, 3.0), postbox: PBP, slot: PBP.clone().add(PB.userData.slot), mailman: V(-0.55, 0.15, -25.75), gate: V(-3, 0, -24) };
  U.postbox = PB; U.skipTone = []; U.fog = ['#c8d8e8', 120, 1600]; U.sunDir = new T.Vector3(0.5, 0.65, 0.55).normalize();
  U.update = (t) => { trees.forEach(q => { q.crown.rotation.z = 0.03 * Math.sin(t * 1.3 + q.ph); q.crown.rotation.x = 0.025 * Math.sin(t * 1.1 + q.ph * 2); }); };
  U.update(0); return root; }

// ================================================================ THE OFFICE (indoor) ================================
export const LIGHT_OFFICE = { tone: { lit: [1.45, 1.34, 1.14], shade: [0.6, 0.52, 0.6], lift: [0.03, 0.025, 0.03], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.4 }, head: [1, 0.95, 0.9],
  env: { hemi: ['#fff2dc', '#5a4434', 1.25], sun: ['#ffe8c4', 2.5], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#3a3038', 30, 140], exp: 1.0 } };
export function office(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'office'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const W = 6.4, D = 5.2, H = 3.0; k.box(W, 0.1, D, M.carpet, 0, -0.05, 0.4, { r: 0 }).name = 'office floor';
  k.box(W, H, 0.12, M.plaster, 0, H / 2, -D / 2 + 0.4, { r: 0 }).name = 'office wall'; for (const sx of [-1, 1]) k.box(0.12, H, D, M.plaster, sx * W / 2, H / 2, 0.4, { r: 0 }).name = 'office wall'; k.box(W, 0.12, D, M.cream, 0, H, 0.4, { r: 0 });
  const BZ = -D / 2 + 0.47; k.box(W - 0.1, 1.0, 0.05, M.panel, 0, 0.5, BZ, { r: 0.01 }); k.box(W - 0.1, 0.06, 0.08, M.woodD, 0, 1.02, BZ + 0.02, { r: 0.01 }); for (const sx of [-1, 1]) k.box(0.05, 1.0, D - 0.2, M.panel, sx * (W / 2 - 0.08), 0.5, 0.4, { r: 0.01 });
  // the window onto a links (painted, self-lit), its frame and sill
  const winT = canvasTex(T, 384, 320, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8ab4dc'); g.addColorStop(0.55, '#d8e4ec'); g.addColorStop(0.56, '#9ab86a'); g.addColorStop(1, '#6a9a44'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#a8a870'; x.beginPath(); x.moveTo(0, h * 0.62); x.quadraticCurveTo(w * 0.3, h * 0.45, w * 0.55, h * 0.6); x.quadraticCurveTo(w * 0.8, h * 0.5, w, h * 0.6); x.lineTo(w, h * 0.66); x.lineTo(0, h * 0.68); x.fill();
    x.fillStyle = '#f6f2e6'; x.fillRect(w * 0.7, h * 0.48, 3, h * 0.12); x.fillStyle = '#f2c63a'; x.fillRect(w * 0.7 + 3, h * 0.48, 14, 9); });
  const win = new T.Mesh(new T.PlaneGeometry(1.8, 1.45), new T.MeshBasicMaterial({ map: winT, toneMapped: false, fog: false })); win.position.set(-1.1, 1.75, BZ - 0.03); win.userData.keep = win.userData.noCheck = true; root.add(win); skip.push(win);
  k.box(2.0, 0.1, 0.14, M.white, -1.1, 2.5, BZ, { r: 0.01 }); k.box(2.1, 0.08, 0.26, M.white, -1.1, 1.0, BZ + 0.06, { r: 0.01 }); for (const dx of [-0.95, 0, 0.95]) k.box(0.07, 1.5, 0.1, M.white, -1.1 + dx, 1.75, BZ, { r: 0.01 }); k.box(1.9, 0.05, 0.08, M.white, -1.1, 1.75, BZ, { r: 0.01 });
  // the desk, chair behind it, in-tray, ink pad, telephone, lamp
  const DZ = -0.2; k.box(1.9, 0.07, 0.9, M.woodD, 0, 0.76, DZ, { r: 0.015 }); k.box(1.86, 0.6, 0.04, M.woodD, 0, 0.42, DZ + 0.43, { r: 0.01 }); for (const sx of [-1, 1]) k.box(0.5, 0.72, 0.86, M.woodD, sx * 0.68, 0.36, DZ, { r: 0.01 });
  k.box(1.5, 0.006, 0.6, S({ color: '#2f5a3a', roughness: 0.9 }), 0, 0.797, DZ, { r: 0, ink: 'none' });
  k.box(0.34, 0.06, 0.26, M.woodD, -0.72, 0.83, DZ - 0.2, { r: 0.01 }); for (let i = 0; i < 4; i++) k.box(0.21, 0.004, 0.3, M.paper, -0.72, 0.86 + i * 0.005, DZ - 0.2, { r: 0, ink: 'none' });
  k.box(0.14, 0.02, 0.1, M.black, 0.46, 0.81, DZ - 0.18, { r: 0.005 });
  { const pg = k.group(0.72, 0.8, DZ - 0.22, -0.4), q = makeKit(T, pg); q.box(0.22, 0.08, 0.2, M.black, 0, 0.04, 0, { r: 0.02 }); q.cyl(0.05, 0.05, 0.02, M.white, 0, 0.09, 0.02, { seg: 14 }); q.box(0.24, 0.05, 0.06, M.black, 0, 0.13, -0.04, { r: 0.02 }); }
  { const lg = k.group(-0.4, 0.8, DZ - 0.3, 0), q = makeKit(T, lg); q.cyl(0.08, 0.09, 0.03, M.brass, 0, 0.015, 0, { seg: 14 }); q.cyl(0.012, 0.012, 0.4, M.brass, 0, 0.22, 0, { seg: 8 }); q.cyl(0.04, 0.13, 0.14, M.green2, 0, 0.44, 0.04, { seg: 16, rot: [0.4, 0, 0] }); }
  { const cg = k.group(0, 0, DZ - 1.38, 0), q = makeKit(T, cg); q.box(0.6, 0.08, 0.55, M.leather, 0, 0.47, 0, { r: 0.03 }); q.box(0.6, 0.7, 0.08, M.leather, 0, 0.9, -0.3, { r: 0.03 }); q.cyl(0.03, 0.03, 0.42, M.iron, 0, 0.22, 0, { seg: 8 }); q.box(0.5, 0.04, 0.04, M.iron, 0, 0.03, 0, { r: 0.01 }); }
  // shelves with books and a small cup, a filing cabinet, a framed golf picture, a coat stand, a wall clock
  { const x0 = 1.9; k.box(1.3, 2.2, 0.36, M.woodD, x0, 1.1, BZ + 0.22, { r: 0.02 }); const cols = ['#8a2a22', '#2a4a7a', '#4a6a3a', '#c8a050', '#5a3a6a', '#d8d0b8'];
    for (let s2 = 0; s2 < 4; s2++) for (let i = 0; i < 15; i++) { const hgt = 0.26 + ((i * 7 + s2) % 4) * 0.03; k.box(0.06, hgt, 0.24, S({ color: cols[(i * 3 + s2) % cols.length], roughness: 0.8 }), x0 - 0.53 + i * 0.075, 0.2 + s2 * 0.52 + hgt / 2, BZ + 0.24, { r: 0.004, ink: 'none' }); }
    k.lathe([[0, 0], [0.06, 0], [0.04, 0.03], [0.03, 0.1], [0.08, 0.2], [0, 0.2]], M.brass, x0, 2.21, BZ + 0.25, { seg: 16 }); }
  k.box(0.5, 1.3, 0.6, M.steel, -2.75, 0.65, -1.2, { r: 0.02 }); for (let i = 0; i < 4; i++) k.box(0.34, 0.03, 0.02, M.chrome, -2.75 + 0.26, 0.25 + i * 0.3, -1.2, { r: 0.005, rot: [0, PI / 2, 0] });
  const picT = canvasTex(T, 320, 256, (x, w, h) => { x.fillStyle = '#efe4c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#8ab46a'; x.fillRect(0, h * 0.62, w, h); x.fillStyle = '#c8dcec'; x.fillRect(0, 0, w, h * 0.62); x.strokeStyle = INK; x.lineWidth = 6;
    x.beginPath(); x.arc(150, 70, 14, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(150, 84); x.lineTo(146, 150); x.lineTo(130, 200); x.moveTo(146, 150); x.lineTo(168, 200); x.moveTo(150, 100); x.lineTo(196, 70); x.lineTo(250, 30); x.stroke(); });
  { const pg = k.group(3.1, 1.9, 0.6, -PI / 2), q = makeKit(T, pg); q.box(0.96, 0.8, 0.05, M.brass, 0, 0, 0, { r: 0.02 }); const p = new T.Mesh(new T.PlaneGeometry(0.84, 0.68), new T.MeshStandardMaterial({ map: picT, roughness: 0.8 })); p.position.z = 0.03; pg.add(p); p.userData.noCheck = true; }
  { const cg = k.group(-2.6, 0, 1.6, 0), q = makeKit(T, cg); q.cyl(0.03, 0.03, 1.8, M.woodD, 0, 0.9, 0, { seg: 8 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const f = q.cyl(0.02, 0.02, 0.5, M.woodD, Math.cos(a) * 0.2, 0.18, Math.sin(a) * 0.2, { seg: 6 }); f.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); }
    q.box(0.5, 0.8, 0.2, S({ color: '#4a4a3a', roughness: 0.9 }), 0.0, 1.35, 0.12, { r: 0.08 }); }
  const clockT = canvasTex(T, 128, 128, (x, w) => { x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(64, 64, 62, 0, TAU); x.fill(); x.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.fillRect(64 + Math.sin(a) * 50 - 3, 64 - Math.cos(a) * 50 - 3, 6, 6); } x.lineWidth = 6; x.strokeStyle = INK; x.beginPath(); x.moveTo(64, 64); x.lineTo(64, 24); x.moveTo(64, 64); x.lineTo(92, 74); x.stroke(); });
  { const c = new T.Mesh(new T.CircleGeometry(0.22, 28), new T.MeshStandardMaterial({ map: clockT, roughness: 0.6 })); c.position.set(0.7, 2.4, BZ + 0.02); root.add(c); c.userData.noCheck = true; k.cyl(0.24, 0.24, 0.04, M.woodD, 0.7, 2.4, BZ, { rot: [PI / 2, 0, 0], seg: 28 }); }
  const lamp = new T.PointLight('#ffd8a0', 1.3, 8, 1.4); lamp.position.set(-0.4, 1.6, 0.4); root.add(lamp); lamp.userData.k = 1; lamps.push(lamp);
  mergeStatic(T, root); root.traverse(q => { if (q.isMesh && /^merged/.test(q.name || '')) q.userData.noCheck = true; }); root.updateMatrixWorld(true);
  root.userData = { indoor: true, kind: 'office', light: JSON.parse(JSON.stringify(LIGHT_OFFICE)), sunDir: V(-0.5, 1.0, 1).normalize(), lamps, skipTone: skip, fog: LIGHT_OFFICE.env.fog, noClouds: true, noSky: true, sky: '#3a3038',
    marks: { desk: V(0, 0.8, DZ), official: V(0, 0, DZ - 0.66), visitor: V(0.1, 0, DZ + 1.05), form: V(0.1, 0.802, DZ - 0.17), stamp: V(0.42, 0.8, DZ - 0.1), window: V(-1.1, 1.75, BZ) }, update() {} };
  return root; }

// ================================================================ PROPS ==============================================
export function club(T, kind = 'driver') { const M = mats(T), g = new T.Group(); g.name = 'club ' + kind; const k = makeKit(T, g), L = kind === 'putter' ? 0.82 : kind === 'iron' ? 0.92 : 1.0;
  k.cyl(0.016, 0.014, 0.24, S({ color: '#2a2422', roughness: 0.7 }), 0, -0.12, 0, { seg: 10 }); k.cyl(0.011, 0.007, L - 0.24, M.chrome, 0, -0.24 - (L - 0.24) / 2, 0, { seg: 8 });
  const H = new T.Group(); H.position.set(0, -L, 0); g.add(H); const q = makeKit(T, H);
  if (kind === 'driver') { q.sph(0.06, S({ color: '#7a4a24', roughness: 0.4 }), 0.03, 0.02, 0, { s: [1.2, 0.62, 0.95], seg: 16, seg2: 12 }); q.box(0.07, 0.03, 0.005, M.chrome, 0.04, 0.01, 0.055, { r: 0.003 }); }
  else if (kind === 'iron') q.box(0.08, 0.05, 0.016, M.chrome, 0.04, 0.02, 0, { r: 0.006, rot: [0.3, 0, 0] });
  else q.box(0.11, 0.025, 0.03, M.chrome, 0.03, 0.012, 0, { r: 0.006 });
  noChk(g); g.userData.len = L; g.userData.head = new T.Vector3(0.04, -L + 0.02, 0); return g; }
// place a club: grip top at `grip`, shaft toward `dir` (unit), face turned toward `side` (unit, roughly perpendicular)
export function holdClub(c, grip, dir, side) { const T = T0; c.visible = true; c.position.copy(grip); const d = dir.clone().normalize(), yAx = d.clone().negate(), xAx = side ? side.clone().addScaledVector(yAx, -side.dot(yAx)).normalize() : new T.Vector3(1, 0, 0), zAx = new T.Vector3().crossVectors(xAx, yAx).normalize();
  if (!isFinite(xAx.x) || xAx.lengthSq() < 0.5) xAx.set(1, 0, 0); const m = new T.Matrix4().makeBasis(xAx, yAx, zAx); c.quaternion.setFromRotationMatrix(m); c.updateMatrixWorld(true); return c; }
export function ball(T) { const g = new T.Group(); g.name = 'golf ball'; const spin = new T.Group(); g.add(spin); const m = new T.Mesh(new T.SphereGeometry(BALL_R, 20, 14), new T.MeshStandardMaterial({ color: '#fbfbf6', roughness: 0.35 })); m.castShadow = true; spin.add(m);
  const dot = new T.Mesh(new T.SphereGeometry(BALL_R * 0.28, 8, 6).scale(1, 1, 0.3), new T.MeshStandardMaterial({ color: '#2a3a6a', roughness: 0.5 })); dot.position.z = BALL_R * 0.95; spin.add(dot); g.userData.spin = spin; noChk(g); return g; }
// a ball trail: a ribbon through world points (newest last), facing the camera, fading toward the tail
export function trail(T, n = 24) { const geo = new T.BufferGeometry(), pos = new Float32Array(n * 2 * 3), col = new Float32Array(n * 2 * 4), idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 4)); geo.setIndex(idx);
  const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, fog: false });
  const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.userData.noCheck = m.userData.noDepth = true; m.userData.inkClass = 'hidden'; m.renderOrder = 4; m.name = 'ball trail';
  const g = new T.Group(); g.add(m); noChk(g); const a = new T.Vector3(), b = new T.Vector3(), sd = new T.Vector3();
  g.userData.set = (pts, cam, w = 0.035) => { const N = Math.min(n, pts.length); g.visible = N > 1; if (!g.visible) return;
    for (let i = 0; i < n; i++) { const j = Math.min(N - 1, i), p = pts[j], q = pts[Math.min(N - 1, j + 1)], p0 = pts[Math.max(0, j - 1)]; a.copy(q).sub(p0); b.copy(cam.position).sub(p); sd.crossVectors(a, b).normalize().multiplyScalar(w * (0.2 + 0.8 * j / Math.max(1, N - 1)));
      pos.set([p.x + sd.x, p.y + sd.y, p.z + sd.z], i * 6); pos.set([p.x - sd.x, p.y - sd.y, p.z - sd.z], i * 6 + 3); const f = i < N ? j / Math.max(1, N - 1) : 0; col.set([1, 0.98, 0.9, 0.85 * f * f, 1, 0.98, 0.9, 0.85 * f * f], i * 8); }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; };
  return g; }
export function teePeg(T) { const g = new T.Group(); g.name = 'tee peg'; const k = makeKit(T, g); k.cyl(0.012, 0.003, 0.05, S({ color: '#e8d8b0', roughness: 0.6 }), 0, -0.025, 0, { seg: 8 }); k.cyl(0.016, 0.012, 0.006, S({ color: '#e8d8b0', roughness: 0.6 }), 0, 0.0, 0, { seg: 10 }); noChk(g); return g; }
export function bag(T) { const M = mats(T), g = new T.Group(); g.name = 'golf bag'; const k = makeKit(T, g); k.cyl(0.1, 0.09, 0.86, S({ color: '#c8b48a', roughness: 0.85 }), 0, 0.43, 0, { seg: 16 }); k.cyl(0.11, 0.11, 0.06, M.leather, 0, 0.86, 0, { seg: 16 }); k.cyl(0.1, 0.1, 0.05, M.leather, 0, 0.02, 0, { seg: 16 });
  k.box(0.05, 0.5, 0.02, M.leather, 0, 0.55, 0.1, { r: 0.01 }); k.tube([[0, 0.8, 0.1], [0.02, 0.6, 0.2], [0, 0.3, 0.1]], 0.015, M.leather, { segs: 10 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05; k.cyl(0.007, 0.007, 0.22, M.chrome, x, 0.97, z, { seg: 6 }); if (i % 2) k.sph(0.04, S({ color: '#7a4a24', roughness: 0.4 }), x, 1.1, z, { s: [1.2, 0.7, 1], seg: 10, seg2: 8 }); else k.box(0.07, 0.045, 0.016, M.chrome, x + 0.02, 1.09, z, { r: 0.005 }); }
  noChk(g); g.userData.top = new T.Vector3(0, 0.9, 0); return g; }
export function divot(T) { const g = new T.Group(); g.name = 'divot'; const k = makeKit(T, g); k.box(0.24, 0.035, 0.13, S({ color: '#6a4a2a', roughness: 0.95 }), 0, 0, 0, { r: 0.01 }); k.box(0.25, 0.02, 0.14, S({ color: '#6aa244', roughness: 0.9 }), 0, 0.025, 0, { r: 0.008 }); noChk(g); return g; }
// the instruction book, open: two pages (a stick golfer through the swing, grey text), a page that turns over with flip(k)
const pageT = (T, i) => cache(T, 'page' + i, () => canvasTex(T, 384, 512, (x, w, h) => { x.fillStyle = '#f8f2e0'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(40,40,50,.35)'; for (let j = 0; j < 7; j++) x.fillRect(30, 330 + j * 22, w - 60 - (j % 3) * 50, 8);
  x.fillStyle = '#c8261c'; x.font = font(30); x.textAlign = 'center'; x.fillText(['THE GRIP', 'THE SWING', 'FOLLOW THROUGH', 'THE STANCE'][i % 4], w / 2, 42); x.strokeStyle = INK; x.lineWidth = 7;
  const fig = (cx, ang) => { x.beginPath(); x.arc(cx, 110, 16, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(cx, 126); x.lineTo(cx, 210); x.moveTo(cx, 210); x.lineTo(cx - 22, 280); x.moveTo(cx, 210); x.lineTo(cx + 22, 280); x.moveTo(cx, 150); x.lineTo(cx + Math.sin(ang) * 40, 150 + Math.cos(ang) * 40); x.stroke();
    x.lineWidth = 4; x.beginPath(); x.moveTo(cx + Math.sin(ang) * 40, 150 + Math.cos(ang) * 40); x.lineTo(cx + Math.sin(ang) * 120, 150 + Math.cos(ang) * 120); x.stroke(); x.lineWidth = 7; };
  if (i % 2) { fig(110, 2.6); fig(270, -2.2); } else fig(w / 2, 0.15); }));
export function book(T) { const M = mats(T), g = new T.Group(); g.name = 'golf book'; const W = 0.2, H = 0.27, cover = S({ color: '#2a5a3a', roughness: 0.7 });
  const half = (s, i) => { const h = new T.Group(); g.add(h); const c = new T.Mesh(new T.BoxGeometry(W, H, 0.006), cover); c.position.set(s * W / 2, 0, -0.003); h.add(c); const p = new T.Mesh(new T.PlaneGeometry(W - 0.012, H - 0.012), new T.MeshStandardMaterial({ map: pageT(T, i), roughness: 0.85 })); p.position.set(s * W / 2, 0, 0.004); h.add(p); return h; };
  const L = half(-1, 0), R = half(1, 1); const pg = new T.Group(); g.add(pg); const tp = new T.Mesh(new T.PlaneGeometry(W - 0.012, H - 0.012), new T.MeshStandardMaterial({ map: pageT(T, 2), roughness: 0.85, side: T.DoubleSide })); tp.geometry.translate((W - 0.012) / 2, 0, 0); tp.position.z = 0.006; pg.add(tp);
  noChk(g); g.userData.open = (kk) => { const a = (1 - clamp(kk)) * PI * 0.48; L.rotation.y = -a; R.rotation.y = a; };
  g.userData.flip = (kk) => { const u = clamp(kk); pg.visible = u > 0.01 && u < 0.99; pg.rotation.y = -PI * sstep(0, 1, u); tp.position.z = 0.006 + 0.02 * Math.sin(u * PI); };
  g.userData.open(1); g.userData.flip(0); return g; }
export function card(T, text, o = {}) { const w = o.w ?? 1, h = o.h ?? 0.36, tex = canvasTex(T, 1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = o.bg ?? '#ffd23a'; x.strokeStyle = INK; x.lineWidth = 18; x.beginPath(); x.roundRect(12, 12, W - 24, H - 24, 30); x.fill(); x.stroke();
    x.fillStyle = o.fg ?? INK; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, text, W - 90, o.fs ?? Math.round(H * 0.6)); x.fillText(text, W / 2, H / 2 + 6); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 6; m.userData.noCheck = true; const g = new T.Group(); g.add(m); g.userData.mesh = m; return g; }
export function handicapCard(T, n = 4) { const g = new T.Group(); g.name = 'handicap card'; const tex = canvasTex(T, 512, 330, (x, w, h) => { x.fillStyle = '#fbf6e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f6a4a'; x.fillRect(0, 0, w, 70); x.fillStyle = '#fbf6e4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(40); x.fillText('HANDICAP', w / 2, 38);
    x.fillStyle = '#17121c'; x.font = font(170, 900); x.fillText(String(n), w / 2, 196); x.fillStyle = 'rgba(40,40,50,.4)'; x.fillRect(40, 290, 180, 8); x.fillRect(292, 290, 180, 8); x.strokeStyle = '#2f6a4a'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); });
  const m = new T.Mesh(new T.PlaneGeometry(0.2, 0.13), new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide })); g.add(m); noChk(g); return g; }
export function envelope(T) { const g = new T.Group(); g.name = 'envelope'; const tex = canvasTex(T, 512, 300, (x, w, h) => { x.fillStyle = '#f2ecdc'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(40,40,60,.55)'; for (let i = 0; i < 4; i++) x.fillRect(170, 130 + i * 32, 260 - i * 30, 10); x.fillStyle = '#c8302a'; x.fillRect(w - 92, 22, 64, 78); x.fillStyle = '#f2ecdc'; x.fillRect(w - 84, 30, 48, 62); x.fillStyle = '#c8302a'; x.fillRect(w - 78, 40, 36, 42); });
  const m = new T.Mesh(new T.BoxGeometry(0.22, 0.12, 0.004), [0, 1, 2, 3].map(() => new T.MeshStandardMaterial({ color: '#efe8d6', roughness: 0.85 })).concat([new T.MeshStandardMaterial({ map: tex, roughness: 0.85 }), new T.MeshStandardMaterial({ color: '#e8e0cc', roughness: 0.85 })])); g.add(m); noChk(g); return g; }
export function form(T) { const g = new T.Group(); g.name = 'entry form'; const tex = canvasTex(T, 512, 700, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f4a3a'; x.textAlign = 'center'; x.font = font(44); x.fillText('ENTRY FORM', w / 2, 70);
    x.fillStyle = 'rgba(40,40,60,.42)'; for (let i = 0; i < 6; i++) { x.fillRect(50, 130 + i * 56, 170 - (i % 2) * 40, 10); x.fillRect(250, 128 + i * 56, 210, 14); } for (let i = 0; i < 3; i++) { x.strokeStyle = 'rgba(40,40,60,.5)'; x.lineWidth = 4; x.strokeRect(60, 480 + i * 56, 32, 32); x.fillRect(110, 492 + i * 56, 200 - i * 30, 10); } });
  const m = new T.Mesh(new T.PlaneGeometry(0.21, 0.29), new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide })); g.add(m);
  const stT = new Map(), st = new T.Mesh(new T.PlaneGeometry(0.19, 0.075), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); st.position.set(0, -0.02, 0.002); st.rotation.z = 0.2; st.renderOrder = 5; g.add(st); st.visible = false; noChk(g);
  g.userData.stamp = (kk, text = 'ACCEPTED', col = '#d3202a') => { st.visible = kk > 0; if (!st.visible) return; const key = text + col; if (!stT.has(key)) stT.set(key, canvasTex(T, 800, 320, (x, w, h) => { x.strokeStyle = x.fillStyle = col; x.lineWidth = 24; x.strokeRect(22, 22, w - 44, h - 44); x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, text, w - 110, 170, 900); x.fillText(text, w / 2, h / 2 + 10); }));
    if (st.material.map !== stT.get(key)) { st.material.map = stT.get(key); st.material.needsUpdate = true; } const s = kk < 1 ? 1.6 - 0.6 * sstep(0, 1, kk) : 1; st.scale.setScalar(s); st.material.opacity = clamp(kk * 3); };
  return g; }
export const stamp = (T) => { const g = CP.stampTool({ THREE: T }); noChk(g); return g; };
export function pockets(T) { const g = new T.Group(); g.name = 'pocket linings'; const m = S({ color: '#f4f0e6', roughness: 0.85 }); const P = [-1, 1].map(s => { const q = new T.Mesh(new T.SphereGeometry(0.07, 10, 8).scale(1, 1.4, 0.4), m); q.position.set(s * 0.19, 0.86, 0.1); g.add(q); return q; });
  g.userData.out = (kk) => P.forEach((q, i) => { q.scale.setScalar(Math.max(0.001, clamp(kk))); q.position.y = 0.86 - 0.06 * clamp(kk); }); noChk(g); return g; }

// ================================================================ CAST ===============================================
export const mauriceSpec = (o = {}) => ({ bean: true, seed: 6901, wide: 0.9, hat: o.disguise ? 'flatcap' : 'none', hatC: '#5a4a3a', hair: '#6a4a2a', hairStyle: 'side', brows: 'thick', browC: '#4a3220',
  ...(o.disguise ? { tache: true, tacheC: '#2a1a12', glasses: true } : {}), costume: { base: '#7a2a2e', collar: '#f4f0e6', cravat: '#2a3a5a', buttons: '#7a2a2e', trousers: '#9a8a62', seed: 6901 }, sleeve: '#7a2a2e', legC: '#9a8a62', shoe: '#3a2a20', ...o });
export const partnerSpec = (i = 0, o = {}) => (i ? { bean: true, seed: 6911, hat: 'none', hair: '#d8b060', hairStyle: 'bob', tache: true, tacheC: '#b88a40', costume: { base: '#f2c84a', collar: '#ffffff', buttons: '#f2efe6', trousers: '#f2efe6', seed: 6911 }, sleeve: '#f2c84a', legC: '#f2efe6', shoe: '#f6f4ee', ...o }
  : { bean: true, seed: 6910, hat: 'flatcap', hatC: '#f4f2ec', hair: '#3a2416', hairStyle: 'side', brows: 'thick', costume: { base: '#5a9ad8', collar: '#ffffff', buttons: '#f4f2ec', trousers: '#2a2a3a', seed: 6910 }, sleeve: '#5a9ad8', legC: '#2a2a3a', shoe: '#1a1416', ...o });
export const officialSpec = (o = {}) => ({ bean: true, seed: 6920, hat: 'none', hair: '#c9c6c0', hairStyle: 'side', tache: true, tacheC: '#b8b4ac', brows: 'thick', browC: '#a8a49c', wide: 1.06,
  costume: { base: '#1f2c48', coat: '#1f2c48', lapels: '#2a3a5a', buttons: '#e0b84a', collar: '#f4f2ec', cravat: '#8a2a2a', trousers: '#4a4a52', seed: 6920 }, sleeve: '#1f2c48', legC: '#4a4a52', shoe: '#1a1416', ...o });
export const playerSpec = (o = {}) => ({ bean: true, seed: 6930, hat: 'flatcap', hatC: '#6a5a4a', hair: '#4a2c18', hairStyle: 'side', costume: { base: '#2f6a4a', collar: '#f4f2ec', buttons: '#2f6a4a', trousers: '#4a4a56', seed: 6930 }, sleeve: '#2f6a4a', legC: '#4a4a56', shoe: '#2a1e16', ...o });
export const fanSpec = (i = 0, o = {}) => { const C = ['#c8782a', '#4a6a3a', '#7a2a2a', '#2a3a5a'][i % 4]; return { bean: true, seed: 6940 + i, hat: ['flatcap', 'knit', 'none', 'flatcap'][i % 4], hatC: ['#5a4632', '#2a5aa8', '#3a3a42', '#8a7a5a'][i % 4], hair: ['#3a2416', '#c8a060', '#6a3a1a', '#2a1a12'][i % 4], hairStyle: i % 4 === 2 ? 'bob' : 'side',
  costume: { base: C, coat: C, collar: '#f4f2ec', buttons: '#d8c890', trousers: '#3a3a44', seed: 6940 + i }, sleeve: C, legC: '#3a3a44', shoe: '#1a1416', ...o }; };
export const workerSpec = (i = 0, o = {}) => ({ bean: true, seed: 6950 + i, hat: 'flatcap', hatC: ['#3a3a42', '#5a4632', '#2a2a30'][i % 3], hair: '#2a1a12', hairStyle: 'side', tache: i === 1, tacheC: '#2a1a12', costume: { base: ['#2a4a7a', '#3a5a8a', '#4a4a3a'][i % 3], belt: '#2a2a2a', buttons: '#c8c8c0', trousers: ['#2a4a7a', '#3a5a8a', '#4a4a3a'][i % 3], seed: 6950 + i }, sleeve: ['#2a4a7a', '#3a5a8a', '#4a4a3a'][i % 3], legC: ['#2a4a7a', '#3a5a8a', '#4a4a3a'][i % 3], shoe: '#1a1416', boots: '#1a1416', ...o });
export const walkerSpec = (o = {}) => ({ bean: true, seed: 6960, hat: 'bandana', hatC: '#c8402a', hair: '#8a5a3a', hairStyle: 'bob', costume: { base: '#c8b48a', coat: '#c8b48a', buttons: '#5a4632', belt: '#8a6a4a', trousers: '#4a4a52', seed: 6960 }, sleeve: '#c8b48a', legC: '#4a4a52', shoe: '#3a2a22', ...o });
export function dress(X, c) { const T = X.THREE || X; if (c.hat && c.spec && c.spec.hat === 'flatcap') capBill(T, c, { color: c.spec.hatC }); return c; }
