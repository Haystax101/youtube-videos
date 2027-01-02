// READY: velodrome homeBike carbonBike riderPose washer (also: TRACK trackAt loadCast person castSpec kit stamp kitchenFlat windLab hotelRoom
//   streamlines notes wallet sketchPad bearing)
// Ep 058 "This man broke a world record on a washing machine bike" (Graeme Obree, Hamar 1993), part A sets, props and cast.
// Generic, NOT likenesses; NO real logos (no UCI, team, sponsor, maker or museum marks: invented plain signage only). 1 unit = 1 m,
// y up. Every update is a pure function of its arguments (frames render out of order on the runners).
//
//   import * as OB from '../../prototypes/ricks-look/obree1993.js';     (shots_a.js registers it on X.P058.OB)
// ---- SETS ----
//   OB.velodrome(T, o) INDOOR (userData.indoor + light). A 250 m wooden board track, long axis z, ridden anticlockwise seen from
//     above (rider's left = infield). OB.TRACK { R, LS, W, L }: bends radius R round (0, +-LS/2), straights at x = -R (A, riders go
//     +z) and x = +R (C, riders go -z). OB.trackAt(u, v) -> { p, fwd, side (outward, horizontal), n (surface normal), bank } in
//     set-local coords: u = metres along the measuring line from the start of straight A (wraps), v = metres up the bank from the
//     inner edge (0 = the black measuring line, ~0.9 red line, 2.4 blue line, W = top; < 0 = the pale blue apron).
//     G.userData: track (= trackAt), board ({ set({ time, km, record, lap, note, flash }) }: big infield board facing straight A,
//       time a string like '60:00', km a number or string), clock ({ set(sec) } analog face beside the board), table (officials'
//       group), stamps [2] (Groups on the table; see OB.stamp), papers, update(t, s) (s.crowd = { cheer, fill, stand } or fn(t)).
//     marks (set-local): board, clock, table, official [2] (sit, faces -x toward straight A), startLine (u = 0), apronA (infield
//       edge of straight A, z = 0).
//   OB.kitchenFlat(T, o) INDOOR night: a small 1993 tenement kitchen / workshop: a table by the window, a front-loader washing
//     machine (OB.washer) under the worktop, tools, a hacksaw, tubes, the home-made bike in a vice, a sash window on the street side
//     (-z wall has an opening; the street outside: sandstone tenement facade, lamp post). marks: chair (sit, faces +z... see the
//     marks comment in the function), washer, vice, window, outside (a camera spot in the street).
//   OB.windLab(T, o) INDOOR bright: a rich team's wind tunnel: a square test section with a turntable and a carbon bike on rollers,
//     smoke rakes, a control desk with laptops, money notes (userData.notes(t, k)). marks: bike, desk, sci [2].
//   OB.hotelRoom(T, o) INDOOR: a small hotel room at night / morning: bed, bedside table with a flip clock (userData.clock.set(h, m)),
//     window with curtains; userData.morning(k) blends the light 0 night -> 1 morning. marks: bedEdge (sit), clock.
// ---- PROPS ----
//   OB.homeBike(T, o)   the odd home-made bike: narrow frame, no top tube, short steep nose, rear disc + solid 3-spoke front, narrow
//     bars close under the chest (o.bars 'tuck' | 'superman' | 'drop'). Origin on the ground midway between the wheel contacts, +z
//     forward. userData.ride(dist) spins wheels and cranks from metres travelled (pure); userData.crank(a) / .wheels(a) set them
//     directly; userData.geo = { saddle, bb, crankLen, qf, hands: { tuck, upright, superman } (each { l, r }), gear (m per crank rev) }.
//   OB.carbonBike(T, o) a sleek black team bike: aero frame, two discs, tri-bars. Same API.
//   OB.washer(T, o)     front-loading washing machine (0.6 x 0.85 x 0.6, plain, no brand): origin floor centre, door on +z.
//     userData.set({ door 0..1 (swings open on its left hinge), drum 0..1 (slides out forward), bearing 0..1 (lifts out of the drum
//     back) }); userData.bearingW(v) world pos of the bearing; userData.drumG / doorG groups.
//   OB.stamp(T, o)      a rubber stamp; OB.bannedSheet(T) a sheet that shows a red BANNED mark: userData.set(k 0..1, n 1|2).
//   OB.bearing(T), OB.wallet(T), OB.sketchPad(T), OB.notes(T, n) (money notes, userData.set(t, k, pathFn)).
//   OB.streamlines(T, o) wind lines over a rider: userData.set(t, k, riderBikeGroup) (solid ribbons, flowing dashes).
// ---- RIDERS ----
//   OB.riderPose(c, bike, t, mode, o)  puts a 3D person (people3d.js) on a bike: hips on the saddle, hands on the bars for the
//     mode ('upright' | 'tuck' | 'superman', or a blend { a, b, k }), feet on the pedals (IK, from the bike's crank angle, so set the
//     bike first), torso, head looking ahead (o.look 0..1 turns the face toward o.cam), o.drop 0..1 hangs the head (tired / failed),
//     o.expr. Calls c.place itself (o.cam is the page camera) and survives the page's setLight re-solve. Sets c.seat = bike (QA).
//   OB.ride(bike, G, u, v, t?) places a bike on the velodrome track at (u, v), leaning with the bank; returns the transform.
// ---- CAST ----
//   OB.PEOPLE role -> Rocketbox model: hero (Male_Adult_01, painted skinsuit), rival (Male_Adult_14), official [2] (Business_Male_02,
//     Business_Male_03), sci [2] (Business_Female_01, Business_Male_05), fan [2]. OB.loadCast(T, P3, roles), OB.person(T, makeSticky,
//     P3, role, o).
import * as K from './kit.js';
import { makeKit, mergeStatic, plasterTex } from './interiors.js';
import * as A from './assets.js';

const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INK = '#17121c';
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.ctx = x; t.userData.canvas = c; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });

function mats(T) { T0 = T; return cache(T, 'mOB', () => {
  const wood = canvasTex(T, 1024, 512, (x, w, h) => { const r = K.rng(7); const rows = 16;
    for (let i = 0; i < rows; i++) { const y = i * h / rows; x.fillStyle = sh('#d9a868', 0.9 + r() * 0.16); x.fillRect(0, y, w, h / rows);
      for (let j = 0; j < 40; j++) { x.fillStyle = `rgba(120,70,30,${0.05 + r() * 0.08})`; x.fillRect(r() * w, y + r() * h / rows, 40 + r() * 160, 1.5); }
      let xx = -r() * 300; while (xx < w) { x.fillStyle = 'rgba(80,45,20,.35)'; x.fillRect(xx, y, 2, h / rows); xx += 180 + r() * 260; }
      x.fillStyle = 'rgba(70,40,18,.45)'; x.fillRect(0, y, w, 1.6); } });
  wood.wrapS = wood.wrapT = T.RepeatWrapping;
  return {
    wood: S({ map: wood, roughness: 0.42, metalness: 0 }), apron: S({ color: '#6fb6e8', roughness: 0.5 }), infield: S({ color: '#3f7f5f', roughness: 0.8 }),
    lineK: S({ color: '#141418', roughness: 0.5 }), lineR: S({ color: '#d8261c', roughness: 0.5 }), lineB: S({ color: '#1f58d6', roughness: 0.5 }), lineW: S({ color: '#f4f4f0', roughness: 0.5 }),
    wall: S({ color: '#2c3a56', roughness: 0.7 }), wallL: S({ color: '#3d4f74', roughness: 0.7 }), panel: S({ color: '#e8eef6', roughness: 0.5 }), panelB: S({ color: '#2457c8', roughness: 0.5 }),
    seat: S({ color: '#c8352a', roughness: 0.5 }), seatB: S({ color: '#2a62c8', roughness: 0.5 }), concrete: S({ color: '#9aa0a8', roughness: 0.9 }), roofW: S({ color: '#b8875a', roughness: 0.6 }),
    roof: S({ color: '#1e2638', roughness: 0.8 }), steel: S({ color: '#b8c0c8', roughness: 0.3, metalness: 0.7 }), dark: S({ color: '#202228', roughness: 0.5 }), black: S({ color: '#121216', roughness: 0.4 }),
    lamp: new T.MeshBasicMaterial({ color: '#fff8e8' }), tableTop: S({ color: '#f2f2ee', roughness: 0.6 }), cloth: S({ color: '#24408a', roughness: 0.9 }), paper: S({ color: '#fbfaf4', roughness: 0.9 }),
    rubber: S({ color: '#1a1a1c', roughness: 0.85 }), chrome: S({ color: '#e0e4e8', roughness: 0.18, metalness: 0.9 }), white: S({ color: '#f6f6f2', roughness: 0.45 }), red: S({ color: '#d8261c', roughness: 0.45 }),
  }; }); }
export const kit = (T, root) => makeKit(T, root);

// ================================================================ TRACK ================================================================
export const TRACK = (() => { const R = 23, LS = 52.7, W = 7.2; return { R, LS, W, L: 2 * LS + TAU * R, Y0: 0.2, BS: 13, BB: 42, AP: 1.2 }; })();
// centre line (the measuring line) at u: position (x, z), direction, outward normal
function centre(u) { const { R, LS, L } = TRACK; u = ((u % L) + L) % L; const B = Math.PI * R;
  if (u < LS) return { x: -R, z: -LS / 2 + u, dx: 0, dz: 1, nx: -1, nz: 0 };
  if (u < LS + B) { const f = (u - LS) / R; return { x: -R * Math.cos(f), z: LS / 2 + R * Math.sin(f), dx: Math.sin(f), dz: Math.cos(f), nx: -Math.cos(f), nz: Math.sin(f) }; }
  if (u < 2 * LS + B) { const s = u - LS - B; return { x: R, z: LS / 2 - s, dx: 0, dz: -1, nx: 1, nz: 0 }; }
  const f = (u - 2 * LS - B) / R; return { x: R * Math.cos(f), z: -LS / 2 - R * Math.sin(f), dx: -Math.sin(f), dz: -Math.cos(f), nx: Math.cos(f), nz: -Math.sin(f) }; }
// banking (degrees): 13 on the straights, 42 in the bends, eased over 16 m round each junction
function bankDeg(u) { const { LS, L, R } = TRACK, B = Math.PI * R; u = ((u % L) + L) % L; const J = [0, LS, LS + B, 2 * LS + B, L]; let d = 1e9, inB = false;
  for (let i = 0; i < 4; i++) { if (u >= J[i] && u < J[i + 1]) inB = i % 2 === 1; }
  for (const j of J) d = Math.min(d, Math.abs(u - j)); const k = sstep(-8, 8, inB ? d : -d); return lerp(TRACK.BS, TRACK.BB, k); }
export function trackAt(u, v = 0.3) { const c = centre(u), th = bankDeg(u) * D2R, ap = v < 0, th2 = ap ? (v < -TRACK.AP ? 0 : 10 * D2R) : th;
  const va = Math.max(v, -TRACK.AP), hx = va * Math.cos(ap ? 10 * D2R : th) + (v - va), y = Math.max(0, TRACK.Y0 + va * Math.sin(ap ? 10 * D2R : th));
  return { p: [c.x + c.nx * hx, y, c.z + c.nz * hx], fwd: [c.dx, 0, c.dz], side: [c.nx, 0, c.nz], n: [-c.nx * Math.sin(th2), Math.cos(th2), -c.nz * Math.sin(th2)], bank: th2 }; }

function trackMesh(T, M, v0, v1, nv, mat, o = {}) { const N = o.n ?? 600, L = TRACK.L, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = (i / N) * L; for (let j = 0; j <= nv; j++) { const v = lerp(v0, v1, j / nv), q = trackAt(u, v), nn = q.n; const lift = o.lift || 0;
      pos.push(q.p[0] + nn[0] * lift, q.p[1] + nn[1] * lift, q.p[2] + nn[2] * lift); uv.push(u / (o.uu ?? 8), v * (o.vv ?? 0.625)); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.receiveShadow = true; m.castShadow = false; return m; }

// ---------- the big board (time, distance, record) ----------
const BW = 1024, BH = 640;
function drawBoard(x, st) { x.save(); x.fillStyle = '#0c1020'; x.fillRect(0, 0, BW, BH); x.strokeStyle = '#2457c8'; x.lineWidth = 12; x.strokeRect(12, 12, BW - 24, BH - 24);
  x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = FONT(54); x.fillStyle = '#9fb8ff'; x.fillText('TIME', 60, 120); x.fillText('KM', 60, 330);
  x.textAlign = 'right'; x.font = FONT(190); x.fillStyle = st.flash ? '#ffffff' : '#ffd23a'; x.fillText(st.time ?? '00:00', BW - 60, 130, 700);
  const km = typeof st.km === 'number' ? st.km.toFixed(3) : (st.km ?? '0.000'); x.fillStyle = st.kmCol || (st.flash ? '#ffffff' : '#ffd23a'); x.fillText(km, BW - 60, 340, 760);
  x.fillStyle = '#2457c8'; x.fillRect(40, 450, BW - 80, 6);
  if (st.record) { x.textAlign = 'left'; x.font = FONT(56); x.fillStyle = '#ff8a6a'; x.fillText('RECORD', 60, 540); x.textAlign = 'right'; x.fillText(st.record, BW - 60, 540); }
  if (st.note) { x.textAlign = 'center'; x.font = FONT(72); x.fillStyle = st.noteCol || '#7dff9a'; x.fillText(st.note, BW / 2, 540, BW - 100); }
  x.restore(); }
function boardFace(T) { const tex = canvasTex(T, BW, BH); let key = '';
  const set = (st = {}) => { const k = JSON.stringify(st); if (k === key) return; key = k; drawBoard(tex.userData.ctx, st); tex.needsUpdate = true; }; set({}); return { tex, set }; }
function clockFace(T) { return cache(T, 'clockOB', () => canvasTex(T, 512, 512, (x, w) => { x.fillStyle = '#fbfaf4'; x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 6, 0, TAU); x.fill(); x.lineWidth = 14; x.strokeStyle = '#1a1a22'; x.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r0 = i % 5 ? 214 : 190; x.lineWidth = i % 5 ? 4 : 12; x.beginPath(); x.moveTo(w / 2 + Math.sin(a) * r0, w / 2 - Math.cos(a) * r0); x.lineTo(w / 2 + Math.sin(a) * 232, w / 2 - Math.cos(a) * 232); x.stroke(); }
  x.fillStyle = '#1a1a22'; x.font = FONT(56); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [n, a] of [['60', 0], ['15', 0.25], ['30', 0.5], ['45', 0.75]]) x.fillText(n, w / 2 + Math.sin(a * TAU) * 140, w / 2 - Math.cos(a * TAU) * 140); })); }

// ---------- crowd: instanced little people (solid; no alpha cards) ----------
function crowd(T, seats) { const n = seats.length, g = new T.Group(); g.name = 'crowd';
  const torso = new T.CylinderGeometry(0.17, 0.21, 0.62, 8); torso.translate(0, 0.31, 0); const head = new T.SphereGeometry(0.13, 10, 8); const arm = new T.BoxGeometry(0.09, 0.5, 0.09); arm.translate(0, -0.22, 0);
  const mk = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.userData.noCheck = m.userData.noFit = m.userData.keep = true; m.userData.inkClass = 'hidden'; m.castShadow = false; m.receiveShadow = false; m.raycast = () => {}; g.add(m); return m; };
  const mt = S({ color: '#ffffff', roughness: 0.8 }), mh = S({ color: '#ffffff', roughness: 0.7 });
  const BT = mk(torso, mt), HD = mk(head, mh), AL = mk(arm, mt), AR = mk(arm, mt);
  const shirts = ['#d8261c', '#2457c8', '#f4f4f0', '#ffd23a', '#2f8a4a', '#e86a9a', '#1e1e28', '#ff8a2a', '#7a4ac8', '#4ab8e8'], skins = ['#f2d0b4', '#e0b090', '#c08a60', '#8a5a3a', '#f6dcc4'];
  const C = new T.Color(); seats.forEach((s, i) => { const r = hash(i, 3); C.set(shirts[Math.floor(r * shirts.length)]); BT.setColorAt(i, C); AL.setColorAt(i, C); AR.setColorAt(i, C); C.set(skins[Math.floor(hash(i, 5) * skins.length)]); HD.setColorAt(i, C); });
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), P2 = new T.Vector3(), Sc = new T.Vector3(1, 1, 1), Z = new T.Vector3(1e-4, 1e-4, 1e-4), X = new T.Vector3(1, 0, 0);
  const update = (t, q = {}) => { const cheer = q.cheer ?? 0.1, fill = q.fill ?? 0.85, stand = q.stand ?? 0;
    seats.forEach((s, i) => { const r = hash(i, 9), on = r < fill, ch = hash(i, 11) < cheer, st = ch && hash(i, 13) < 0.4 + stand * 0.6;
      if (!on) { M4.compose(P.set(s.x, s.y, s.z), Q.identity(), Z); BT.setMatrixAt(i, M4); HD.setMatrixAt(i, M4); AL.setMatrixAt(i, M4); AR.setMatrixAt(i, M4); return; }
      const f = 0.8 + 0.5 * hash(i, 17), ph = hash(i, 19) * TAU, bob = ch ? Math.max(0, Math.sin(t * 6.5 * f + ph)) * 0.08 : Math.sin(t * 1.3 * f + ph) * 0.01, y = s.y + (st ? 0.42 : 0) + bob;
      E.set(0, s.ry + Math.sin(t * 0.7 + ph) * 0.15, ch ? Math.sin(t * 3 * f + ph) * 0.06 : 0); Q.setFromEuler(E);
      M4.compose(P.set(s.x, y, s.z), Q, Sc); BT.setMatrixAt(i, M4); P2.set(0, 0.72, 0).applyQuaternion(Q).add(P); M4.compose(P2, Q, Sc); HD.setMatrixAt(i, M4);
      for (const [A, sd] of [[AL, 1], [AR, -1]]) { const up = ch ? 2.6 + 0.4 * Math.sin(t * 7 * f + ph + sd) : 0.15; Q2.setFromAxisAngle(X.set(0, 0, 1), sd * (ch ? 0.35 : 0.12)); const Q3 = Q.clone().multiply(Q2).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -up));
        P2.set(sd * 0.22, 0.56, 0).applyQuaternion(Q).add(P); M4.compose(P2, Q3, Sc); A.setMatrixAt(i, M4); } });
    for (const m of [BT, HD, AL, AR]) m.instanceMatrix.needsUpdate = true; };
  for (const m of [BT, HD, AL, AR]) m.instanceColor.needsUpdate = true; update(0); g.userData.update = update; return g; }

const LIGHT_ARENA = { tone: { lit: [1.45, 1.42, 1.34], shade: [0.55, 0.56, 0.68], lift: [0.02, 0.022, 0.03], term: 0.18, lambert: 0.3, sideK: 0.85, spec: 0.35 }, head: [1, 0.98, 0.95],
  env: { hemi: ['#f4f6ff', '#8a6a50', 1.25], sun: ['#fff4e0', 2.5], fill: 0.45, lamps: 1, envI: 0.35, fog: ['#3a4660', 60, 420], exp: 1.0 } };

// ================================================================ VELODROME ================================================================
export function velodrome(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'velodrome'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const { R, LS, W, Y0, AP } = TRACK, light = JSON.parse(JSON.stringify(LIGHT_ARENA)), sunDir = V(-0.35, 0.85, 0.25).normalize(), lamps = [], skip = [];
  // track boards, the pale blue apron, painted lines (raised a few mm along the surface normal)
  const tr = trackMesh(T, M, 0, W, 10, M.wood); tr.name = 'track'; root.add(tr);
  const ap = trackMesh(T, M, -AP, 0, 2, M.apron, { lift: 0.002 }); ap.name = 'apron'; root.add(ap);
  for (const [v, w, m] of [[0.0, 0.07, M.lineK], [0.88, 0.07, M.lineR], [2.45, 0.07, M.lineB]]) { const ln = trackMesh(T, M, v - w / 2, v + w / 2, 1, m, { lift: 0.006 }); ln.name = 'line'; ln.userData.noCheck = true; root.add(ln); }
  // finish line across straight A (z = +6) and the 200 m line marks: white bands across the boards
  { const band = (u, col) => { const g = new T.BufferGeometry(), pts = []; for (const [a, b] of [[0, W]]) for (let j = 0; j <= 8; j++) { const v = lerp(a, b, j / 8); for (const du of [-0.04, 0.04]) { const q = trackAt(u + du, v); pts.push(q.p[0] + q.n[0] * 0.008, q.p[1] + q.n[1] * 0.008, q.p[2] + q.n[2] * 0.008); } }
      const idx = []; for (let j = 0; j < 8; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, col); m.userData.noCheck = true; root.add(m); };
    band(LS / 2 + 6, M.lineW); band(LS / 2 + 6.1, M.lineK); }
  // infield floor
  { const sh2 = new T.Shape(); const pts = []; for (let i = 0; i <= 120; i++) { const q = trackAt(i / 120 * TRACK.L, -AP); pts.push(new T.Vector2(q.p[0], -q.p[2])); } sh2.setFromPoints(pts);
    const g = new T.ShapeGeometry(sh2, 2); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, M.infield); m.position.y = 0.0; m.receiveShadow = true; m.name = 'infield'; root.add(m); }
  // outer barrier along the top of the boards: blue / white panels and a steel rail
  { const N = 220, pos = [], idx = [], uv = []; for (let i = 0; i <= N; i++) { const q = trackAt(i / N * TRACK.L, W); for (const h of [0, 1.05]) { pos.push(q.p[0] + q.side[0] * 0.05, q.p[1] + h, q.p[2] + q.side[2] * 0.05); uv.push(i / N * 60, h); } }
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const tx = canvasTex(T, 256, 64, (x, w, h) => { x.fillStyle = '#2457c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8eef6'; x.fillRect(w / 2, 0, w / 2, h); x.fillStyle = '#ffd23a'; x.fillRect(0, h - 8, w, 8); }); tx.wrapS = T.RepeatWrapping;
    const m = new T.Mesh(g, S({ map: tx, side: T.DoubleSide, roughness: 0.5 })); m.name = 'barrier'; root.add(m);
    const rail = []; for (let i = 0; i <= N; i++) { const q = trackAt(i / N * TRACK.L, W); rail.push([q.p[0] + q.side[0] * 0.05, q.p[1] + 1.1, q.p[2] + q.side[2] * 0.05]); } k.tube(rail, 0.035, M.steel, { segs: 400, closed: true, radial: 6 }); }
  // stands: rows of seats behind the barrier round the whole oval, then a back wall
  const seats = []; { const rows = 12, N = 260;
    for (let r = 0; r < rows; r++) { const pos = [], idx = []; for (let i = 0; i <= N; i++) { const u = i / N * TRACK.L, q = trackAt(u, W), off = 1.6 + r * 0.85, y = q.p[1] + 0.6 + r * 0.48;
        const px = q.p[0] + q.side[0] * off, pz = q.p[2] + q.side[2] * off; pos.push(px, y, pz, px + q.side[0] * 0.85, y, pz + q.side[2] * 0.85, px + q.side[0] * 0.85, y + 0.48, pz + q.side[2] * 0.85);
        if (i % 2 === 0 && i < N) seats.push({ x: px + q.side[0] * 0.42, y: y + 0.02, z: pz + q.side[2] * 0.42, ry: Math.atan2(-q.side[0], -q.side[2]), u, r }); }
      for (let i = 0; i < N; i++) { const a = i * 3, b = a + 3; idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, r % 2 ? M.seat : M.seatB); m.name = 'stand'; m.receiveShadow = true; m.material = S({ color: r % 3 === 0 ? '#2a62c8' : '#c8352a', roughness: 0.55, side: T.DoubleSide }); root.add(m); }
    // seat backs as one instanced block per seat
    { const g = new T.BoxGeometry(0.44, 0.34, 0.06), im = new T.InstancedMesh(g, S({ color: '#d8dde6', roughness: 0.5 }), seats.length), m4 = new T.Matrix4(), q = new T.Quaternion();
      seats.forEach((s, i) => { q.setFromAxisAngle(V(0, 1, 0), s.ry); const back = V(-Math.sin(s.ry), 0, -Math.cos(s.ry)).multiplyScalar(0.3); m4.compose(V(s.x + back.x, s.y + 0.2, s.z + back.z), q, V(1, 1, 1)); im.setMatrixAt(i, m4); });
      im.userData.noCheck = im.userData.keep = true; im.userData.inkClass = 'hidden'; im.castShadow = false; root.add(im); }
    const CR = crowd(T, seats); root.add(CR); root.userData.crowd = CR; }
  // hall: walls, a timber-ribbed roof (great curved beams), rows of lamps
  const HX = R + W + 16, HZ = LS / 2 + R + W + 14, HH = 26;
  k.box(2 * HX, HH, 0.5, M.wall, 0, HH / 2, -HZ, { r: 0 }); k.box(2 * HX, HH, 0.5, M.wall, 0, HH / 2, HZ, { r: 0 }); k.box(0.5, HH, 2 * HZ, M.wallL, -HX, HH / 2, 0, { r: 0 }); k.box(0.5, HH, 2 * HZ, M.wallL, HX, HH / 2, 0, { r: 0 });
  k.box(2 * HX, 0.2, 2 * HZ, M.concrete, 0, -0.11, 0, { r: 0 });
  for (let i = -6; i <= 6; i++) { const z = i * HZ / 6.5, pts = []; for (let j = 0; j <= 16; j++) { const a = j / 16, x = lerp(-HX, HX, a); pts.push([x, 14 + 12 * Math.sin(a * Math.PI), z]); } k.tube(pts, 0.55, M.roofW, { segs: 40, radial: 8 }); }
  { const g = new T.PlaneGeometry(2 * HX, 2 * HZ, 1, 1); g.rotateX(Math.PI / 2); const m = new T.Mesh(g, M.roof); m.position.y = HH + 0.5; root.add(m); }
  for (let i = -4; i <= 4; i++) for (const x of [-14, 0, 14]) { const l = k.box(3.2, 0.25, 1.1, M.lamp, x, 22.5, i * 10, { r: 0, cast: false }); l.userData.noCheck = true; skip.push(l); }
  for (const [x, z] of [[-10, -20], [10, -20], [-10, 20], [10, 20], [0, 0]]) { const L = new T.PointLight('#fff4e0', 60, 70, 1.2); L.position.set(x, 18, z); L.userData.k = 60; root.add(L); lamps.push(L); }
  // infield: the big board on legs facing straight A, an analog clock beside it, the officials' table near the finish line
  const BX = -R + 7.5, BZ = -16, BY = 4.4, bf = boardFace(T);
  { const g = k.group(BX, 0, BZ, -Math.PI / 2); g.name = 'board'; const kk = makeKit(T, root);
    kk.box(6.6, 4.3, 0.4, M.black, 0, BY, 0, { p: g }); const face = new T.Mesh(new T.PlaneGeometry(6.2, 3.875), new T.MeshBasicMaterial({ map: bf.tex, toneMapped: false })); face.position.set(0, BY, 0.21); face.userData.noCheck = true; g.add(face); skip.push(face);
    for (const x of [-2.4, 2.4]) kk.box(0.3, BY - 2.1, 0.3, M.steel, x, (BY - 2.1) / 2, -0.1, { p: g });
    const cg = new T.Group(); cg.position.set(4.6, BY + 0.4, 0.1); g.add(cg); kk.cyl(1.05, 1.05, 0.2, M.black, 0, 0, -0.05, { p: cg, rot: [Math.PI / 2, 0, 0], seg: 32 });
    const cf = new T.Mesh(new T.CircleGeometry(0.95, 40), new T.MeshBasicMaterial({ map: clockFace(T), toneMapped: false })); cf.position.z = 0.06; cf.userData.noCheck = true; cg.add(cf); skip.push(cf);
    const hand = new T.Group(); hand.userData.keep = true; hand.position.z = 0.09; cg.add(hand); kk.box(0.07, 0.82, 0.03, M.red, 0, 0.36, 0, { p: hand, r: 0 }); kk.cyl(0.07, 0.07, 0.04, M.black, 0, 0, 0.02, { p: hand, rot: [Math.PI / 2, 0, 0] });
    for (const x of [4.6]) kk.box(0.18, BY + 0.4 - 1.05, 0.18, M.steel, x, (BY + 0.4 - 1.05) / 2, 0, { p: g });
    root.userData.clock = { set: (sec) => { hand.rotation.z = -(((sec / 60) % 60) / 60) * TAU; }, group: cg }; }
  root.userData.board = bf;
  // officials' table on the apron edge of straight A (they sit on its +x side and face -x, toward the riders)
  const TX = -R + 3.3, TZ = 7.5, tg = k.group(TX, 0, TZ, -Math.PI / 2); tg.name = 'officialsTable'; const chairs = [];
  { const kk = makeKit(T, root); kk.box(2.6, 0.06, 0.9, M.tableTop, 0, 0.76, 0, { p: tg }); kk.box(2.6, 0.62, 0.04, M.cloth, 0, 0.44, 0.43, { p: tg, r: 0.005 });
    for (const x of [-1.2, 1.2]) for (const z of [-0.38, 0.38]) kk.cyl(0.025, 0.025, 0.74, M.steel, x, 0.37, z, { p: tg, seg: 8 });
    for (const x of [-0.6, 0.6]) { const ch = new T.Group(); ch.userData.keep = true; tg.add(ch); chairs.push(ch); kk.box(0.46, 0.05, 0.44, M.dark, x, 0.46, -0.62, { p: ch }); kk.box(0.46, 0.5, 0.05, M.dark, x, 0.72, -0.86, { p: ch }); for (const dx of [-0.2, 0.2]) for (const dz of [-0.42, -0.82]) kk.cyl(0.015, 0.015, 0.45, M.steel, x + dx, 0.225, dz, { p: ch, seg: 6 }); }
    for (const [x, z, r] of [[-0.75, 0.05, 0.1], [0.3, -0.05, -0.15], [0.95, 0.1, 0.3]]) kk.box(0.3, 0.008, 0.42, M.paper, x, 0.795, z, { p: tg, rot: [0, r, 0], r: 0 }); }
  const stamps = [stamp(T), stamp(T)]; stamps.forEach((s, i) => { s.userData.keep = true; s.position.set(i ? 0.95 : -0.2, 0.79, i ? -0.15 : 0.1); tg.add(s); });
  root.userData.table = tg; root.userData.stamps = stamps; root.userData.chairs = chairs;   // chairs[i] (keep) = official[i]'s seat
  mergeStatic(T, root);
  const marks = { board: V(BX - 0.2, BY, BZ), clock: V(BX - 0.1, BY + 0.4, BZ + 4.6), table: V(TX, 0.79, TZ), official: [V(TX + 0.62, 0, TZ + 0.6), V(TX + 0.62, 0, TZ - 0.6)], startLine: V(-R, Y0, -LS / 2), apronA: V(-R + AP, 0, 0) };
  const update = (t, s = {}) => { const q = typeof s.crowd === 'function' ? s.crowd(t) : s.crowd || {}; root.userData.crowd.userData.update(t, q); };
  Object.assign(root.userData, { kind: 'velodrome', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, marks, track: trackAt });
  return root; }

// ================================================================ BIKES ================================================================
// a solid disc wheel / a solid three-spoke wheel (no thin alpha spokes: they shimmer under moving cameras)
function wheel(T, M, kind, r = 0.335, col = '#16161a', acc = '#ffd23a') { const g = new T.Group(), k = makeKit(T, g), spin = new T.Group(); g.add(spin);
  const tyre = new T.Mesh(new T.TorusGeometry(r - 0.012, 0.012, 8, 48), M.rubber); spin.add(tyre); tyre.castShadow = true;
  const rim = new T.Mesh(new T.TorusGeometry(r - 0.032, 0.012, 6, 48), S({ color: col, roughness: 0.35 })); spin.add(rim);
  if (kind === 'disc') { const d = new T.Mesh(new T.CylinderGeometry(r - 0.03, r - 0.03, 0.018, 48), S({ color: col, roughness: 0.3 })); d.rotation.x = Math.PI / 2; spin.add(d); d.castShadow = true;
    for (const s of [-1, 1]) { const a = new T.Mesh(new T.RingGeometry(r * 0.5, r * 0.62, 40, 1, 0, Math.PI * 1.3), S({ color: acc, roughness: 0.4, side: T.DoubleSide })); a.position.z = s * 0.0095; if (s < 0) a.rotation.y = Math.PI; spin.add(a); } }
  else { for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(0.034, r - 0.05, 0.016), S({ color: col, roughness: 0.3 })); b.geometry.translate(0, (r - 0.05) / 2 + 0.02, 0); b.rotation.z = i * TAU / 3; spin.add(b); b.castShadow = true; }
    const st = new T.Mesh(new T.BoxGeometry(0.03, 0.05, 0.017), S({ color: acc, roughness: 0.4 })); st.position.y = r * 0.55; spin.add(st); }
  const hub = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.1, 16), M.chrome); hub.rotation.x = Math.PI / 2; spin.add(hub);
  g.rotation.y = Math.PI / 2; g.userData.spin = spin; return g; }
function bikeBase(T, o, M, frameMat, accMat) { const g = new T.Group(), k = makeKit(T, g), V = (x, y, z) => new T.Vector3(x, y, z);
  const r = 0.335, WB = o.wb ?? 0.98, RZ = -WB / 2 + (o.rearShift ?? 0), FZ = WB / 2, BB = V(0, 0.27, o.bbZ ?? -0.02), SADDLE = V(0, o.saddleY ?? 0.97, o.saddleZ ?? -0.2), CL = 0.17, QF = o.qf ?? 0.11;
  const rear = wheel(T, M, 'disc', r, o.wheelCol, o.accent), front = wheel(T, M, o.front ?? 'tri', r, o.wheelCol, o.accent); rear.position.set(0, r, RZ); front.position.set(0, r, FZ); g.add(rear, front);
  // cranks: chainring on the right (-x side), arms 180 apart, pedals
  const crank = new T.Group(); crank.position.copy(BB); g.add(crank); { const kk = makeKit(T, crank);
    const ring = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.006, 36), M.chrome); ring.rotation.z = Math.PI / 2; ring.position.x = -0.045; crank.add(ring);
    const teeth = new T.Mesh(new T.TorusGeometry(0.106, 0.004, 4, 52), M.dark); teeth.rotation.y = Math.PI / 2; teeth.position.x = -0.045; crank.add(teeth);
    kk.cyl(0.02, 0.02, 0.13, M.chrome, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 12 });
    for (const s of [-1, 1]) { const arm = kk.box(0.014, CL + 0.03, 0.03, M.chrome, s * 0.065, s * CL / 2, 0, { r: 0.006 }); const ped = kk.box(0.09, 0.022, 0.07, M.black, s * (0.065 + 0.055), s * CL, 0, { r: 0.006 }); ped.name = s < 0 ? 'pedalR' : 'pedalL'; } }
  const ctr = (a, b) => [a.x, a.y, a.z, b.x, b.y, b.z];
  const tubeAB = (a, b, rad, mat, flat = 1) => { const d = b.clone().sub(a), L = d.length(), m = new T.Mesh(new T.CylinderGeometry(rad, rad, L, 12), mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); if (flat !== 1) m.scale.set(flat, 1, 1); m.castShadow = true; g.add(m); return m; };
  return { g, k, V, r, RZ, FZ, BB, SADDLE, CL, QF, rear, front, crank, tubeAB }; }
function finishBike(T, b, o) { const { g, rear, front, crank, BB, SADDLE, CL, QF, r } = b;
  const dev = o.gear ?? 9.1;   // metres per crank turn (a big track gear)
  g.userData.crank = (a) => { crank.rotation.x = a; }; g.userData.wheels = (a) => { rear.userData.spin.rotation.z = a; front.userData.spin.rotation.z = a; };
  g.userData.ride = (dist) => { g.userData.wheels(dist / r); g.userData.crank(dist / dev * TAU); g.userData.crankA = dist / dev * TAU; };
  g.userData.crankA = 0; g.userData.ride(0);
  // the pedal centre for a side ('l' = +x, the rider's left; 'r' = -x) at crank angle a (bike-local)
  g.userData.pedal = (side, a = g.userData.crankA) => side === 'l' ? new T.Vector3(0.12, BB.y + CL * Math.cos(a), BB.z + CL * Math.sin(a)) : new T.Vector3(-0.12, BB.y - CL * Math.cos(a), BB.z - CL * Math.sin(a));
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
  g.userData.geo = Object.assign({ saddle: SADDLE.clone(), bb: BB.clone(), crankLen: CL, qf: QF, gear: dev, wheelR: r }, g.userData.geo || {});
  return g; }

// the home-made bike: a narrow frame with no top tube (seat tube, a long down tube to a short steep head), rear disc, solid 3-spoke
// front, narrow tuck bars right behind the head, a big chainring. Painted in a plain colour (o.col), no maker's marks.
export function homeBike(T, o = {}) { const M = mats(T), col = o.col ?? '#2a6ed8', fm = S({ color: col, roughness: 0.32, metalness: 0.15 }), acc = S({ color: o.accent ?? '#ffd23a', roughness: 0.4 });
  const b = bikeBase(T, { ...o, wheelCol: '#1c1c22', accent: o.accent ?? '#ffd23a', saddleY: o.saddleY ?? 0.99, saddleZ: o.saddleZ ?? -0.13 }, M, fm, acc), { g, k, V, r, RZ, FZ, BB, SADDLE, tubeAB } = b; g.name = 'homeBike';
  const HT0 = V(0, 0.62, FZ - 0.1), HT1 = V(0, 0.78, FZ - 0.15);   // short steep head tube
  tubeAB(BB, HT0, 0.022, fm);                    // down tube (the only main tube in front of the rider: no top tube)
  tubeAB(BB, SADDLE.clone().add(V(0, -0.09, -0.02)), 0.02, fm);   // seat tube
  tubeAB(HT0.clone().add(V(0, -0.02, 0.01)), HT1, 0.024, fm);
  for (const s of [-1, 1]) { tubeAB(BB.clone().add(V(s * 0.012, 0, 0)), V(s * 0.05, r, RZ), 0.011, fm); tubeAB(SADDLE.clone().add(V(s * 0.01, -0.11, -0.02)), V(s * 0.05, r, RZ), 0.009, fm);   // narrow stays
    tubeAB(HT0.clone().add(V(s * 0.012, -0.01, 0.0)), V(s * 0.045, r, FZ), 0.012, fm); }   // fork blades
  k.box(0.05, 0.03, 0.05, fm, 0, BB.y, BB.z, { r: 0.01 });
  // saddle and post
  tubeAB(SADDLE.clone().add(V(0, -0.1, -0.02)), SADDLE.clone().add(V(0, -0.02, 0)), 0.012, b.k && S({ color: '#c0c6cc', roughness: 0.25, metalness: 0.8 }));
  { const sg = new T.Shape(); sg.moveTo(-0.075, -0.12); sg.quadraticCurveTo(-0.08, 0.02, -0.025, 0.08); sg.lineTo(-0.018, 0.14); sg.lineTo(0.018, 0.14); sg.lineTo(0.025, 0.08); sg.quadraticCurveTo(0.08, 0.02, 0.075, -0.12); sg.quadraticCurveTo(0, -0.15, -0.075, -0.12);
    const m = k.ext(sg, 0.035, M.black, SADDLE.x, SADDLE.y - 0.015, SADDLE.z, { bevel: 0.008, rot: [Math.PI / 2, 0, 0] }); m.name = 'saddle'; }
  // bars: tuck bars (narrow, close behind the head, grips forward); superman: a long stem out over the front wheel
  const stemTop = HT1.clone().add(V(0, 0.04, -0.01)); tubeAB(HT1, stemTop, 0.016, fm);
  const bars = o.bars ?? 'tuck', hands = {};
  if (bars === 'superman') { const tip = V(0, 0.84, FZ + 0.52); tubeAB(stemTop, tip, 0.016, fm); tubeAB(tip.clone().add(V(-0.09, 0, 0)), tip.clone().add(V(0.09, 0, 0)), 0.014, M.black); hands.superman = { l: tip.clone().add(V(0.07, 0.02, 0)), r: tip.clone().add(V(-0.07, 0.02, 0)) }; }
  { const bc = stemTop.clone().add(V(0, 0.02, -0.06)); tubeAB(stemTop, bc, 0.014, fm); tubeAB(bc.clone().add(V(-0.085, 0, 0)), bc.clone().add(V(0.085, 0, 0)), 0.013, M.black);
    for (const s of [-1, 1]) { const a = bc.clone().add(V(s * 0.085, 0, 0)), z = a.clone().add(V(0, 0.01, 0.1)); tubeAB(a, z, 0.015, M.black); }
    hands.tuck = { l: bc.clone().add(V(0.06, 0.03, 0.04)), r: bc.clone().add(V(-0.06, 0.03, 0.04)) }; hands.upright = { l: bc.clone().add(V(0.085, 0.02, 0.08)), r: bc.clone().add(V(-0.085, 0.02, 0.08)) };
    if (!hands.superman) hands.superman = { l: V(0.08, 0.86, FZ + 0.45), r: V(-0.08, 0.86, FZ + 0.45) }; }
  // the bearings at the bottom bracket: a bright ring each side (the washing-machine part)
  for (const s of [-1, 1]) { const ring = new T.Mesh(new T.TorusGeometry(0.03, 0.008, 8, 24), M.chrome); ring.rotation.y = Math.PI / 2; ring.position.set(s * 0.028, BB.y, BB.z); g.add(ring); }
  // chain (static loop chainring -> cog)
  { const pts = []; const c0 = BB, c1 = V(0, r, RZ), rr0 = 0.105, rr1 = 0.04; for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 + i / 24 * Math.PI; pts.push([-0.045, c0.y + Math.sin(a) * rr0, c0.z + Math.cos(a) * rr0 * -1]); }
    for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI; pts.push([-0.045, c1.y + Math.sin(a) * rr1, c1.z - Math.cos(a) * rr1]); } k.tube(pts, 0.005, M.dark, { closed: true, segs: 80, radial: 4 }); }
  g.userData.geo = { hands, headTop: HT1.clone() };
  return finishBike(T, b, o); }

// the rival's / the rich team's bike: deep aero tubes in black carbon, two discs, tri-bars far forward
export function carbonBike(T, o = {}) { const M = mats(T), fm = S({ color: o.col ?? '#18181e', roughness: 0.25, metalness: 0.2 }), acc = S({ color: o.accent ?? '#ff3b30', roughness: 0.35 });
  const b = bikeBase(T, { ...o, front: 'disc', wheelCol: '#101014', accent: o.accent ?? '#ff3b30', saddleY: o.saddleY ?? 0.99, saddleZ: o.saddleZ ?? -0.17 }, M, fm, acc), { g, k, V, r, RZ, FZ, BB, SADDLE, tubeAB } = b; g.name = 'carbonBike';
  const HT0 = V(0, 0.6, FZ - 0.12), HT1 = V(0, 0.8, FZ - 0.17);
  tubeAB(BB, HT0, 0.024, fm, 0.5).scale.set(0.55, 1, 1.9); tubeAB(BB, SADDLE.clone().add(V(0, -0.08, 0)), 0.022, fm).scale.set(0.55, 1, 1.9);
  tubeAB(SADDLE.clone().add(V(0, -0.14, 0.0)), HT1.clone().add(V(0, -0.03, 0)), 0.02, fm).scale.set(0.55, 1, 1.6);
  tubeAB(HT0, HT1, 0.026, fm).scale.set(0.6, 1, 1.6);
  for (const s of [-1, 1]) { tubeAB(BB.clone().add(V(s * 0.015, 0, 0)), V(s * 0.05, r, RZ), 0.012, fm); tubeAB(SADDLE.clone().add(V(s * 0.012, -0.14, 0)), V(s * 0.05, r, RZ), 0.011, fm); tubeAB(HT0.clone().add(V(s * 0.02, 0, 0)), V(s * 0.045, r, FZ), 0.014, fm).scale.set(0.6, 1, 1.8); }
  const sp = k.box(0.08, 0.03, 0.26, M.black, SADDLE.x, SADDLE.y - 0.015, SADDLE.z, { r: 0.012 }); sp.name = 'saddle';
  // tri-bars: base bar + two extensions with arm pads
  const top = HT1.clone().add(V(0, 0.03, 0.02)); tubeAB(HT1, top, 0.016, fm);
  tubeAB(top.clone().add(V(-0.2, 0, 0)), top.clone().add(V(0.2, 0, 0)), 0.014, fm).scale.set(1, 1, 2);
  const hands = {}; for (const s of [-1, 1]) { const a = top.clone().add(V(s * 0.06, 0.04, -0.05)), z = a.clone().add(V(0, 0.06, 0.34)); tubeAB(a, z, 0.012, M.black); k.box(0.08, 0.02, 0.12, M.black, a.x, a.y + 0.02, a.z + 0.02, { r: 0.008 }); hands[s > 0 ? 'l' : 'r'] = z; }
  g.userData.geo = { hands: { tuck: { l: hands.l.clone().add(V(0, 0, -0.05)), r: hands.r.clone().add(V(0, 0, -0.05)) }, upright: { l: top.clone().add(V(0.19, 0.02, 0.02)), r: top.clone().add(V(-0.19, 0.02, 0.02)) }, superman: { l: hands.l.clone(), r: hands.r.clone() } }, aero: true, headTop: HT1.clone() };
  return finishBike(T, b, o); }

// place a bike on the velodrome at (u, v): wheels on the boards, upright = the surface normal (riders lean with the bank).
export function ride(bike, G, u, v = 0.3, dist = null) { const T = bike.position.constructor, q = trackAt(u, v), f = new T(...q.fwd), n = new T(...q.n), x = new T().crossVectors(n, f).normalize(), f2 = new T().crossVectors(x, n);
  const m = bike.matrix.clone().makeBasis(x, n, f2); bike.quaternion.setFromRotationMatrix(m); bike.position.copy(G.localToWorld(new T(...q.p)));
  bike.quaternion.premultiply(G.getWorldQuaternion(bike.quaternion.clone().identity())); bike.visible = true; if (dist !== null) bike.userData.ride(dist); bike.updateMatrixWorld(true); return q; }

// ================================================================ RIDER POSE ================================================================
// IK on the Rocketbox skeleton after people3d's own solve (which runs in place() and again in setLight()): the wrapper re-applies it.
const MODES = {
  upright: { pitch: 0.78, curl: 0.12, hands: 'upright', look: 0.22, hipZ: 0.0, elbow: [1, -0.6, -0.4] },
  tuck: { pitch: 1.42, curl: 0.18, hands: 'tuck', look: 0.95, hipZ: 0.04, elbow: [0.35, -1, -0.9] },
  superman: { pitch: 1.36, curl: 0.06, hands: 'superman', look: 0.85, hipZ: 0.02, elbow: [0.6, -1, 0.1] } };
// While riding, the person's root is parented to the bike at identity: people3d's steady-motion average then sees a still root (a
// root moving at 14 m/s, averaged over a window cut off at a shot start, would slide off the saddle).
function wrapRider(c) { if (c._riderWrapped) return; c._riderWrapped = true; const P = c.place, Wk = c.walkTo, SL = c.setLight; c._home = c.root.parent;
  const home = () => { if (c.root.parent !== c._home && c._home) c._home.add(c.root); };
  c.place = function (...a) { c._ride = null; home(); return P.apply(this, a); }; c.walkTo = function (...a) { c._ride = null; home(); return Wk.apply(this, a); };
  c.setLight = function (...a) { const r = c._ride; const out = SL.apply(this, a); if (r) { applyRide(c, r); c._ride = r; } return out; }; }
export function riderPose(c, bike, t, mode = 'tuck', o = {}) { wrapRider(c); const T = c.root.position.constructor;
  bike.updateMatrixWorld(true);
  c.place(o.cam || null, bike.getWorldPosition(new T()), 0, 'sit', o.expr || 'focus', t, { seat: 0.9, k2cam: 0, look3d: 0, still: true });
  if (c.root.parent !== bike) bike.add(c.root);
  const r = { mw: bike.matrixWorld.clone(), geo: bike.userData.geo, pedL: bike.userData.pedal('l'), pedR: bike.userData.pedal('r'), crankA: bike.userData.crankA, mode, o, t };
  applyRide(c, r); c._ride = r; c.seat = bike; return c; }
function modeOf(m) { if (typeof m === 'string') return MODES[m]; const A = MODES[m.a], B = MODES[m.b], k = m.k; const o = {}; for (const key of Object.keys(A)) o[key] = typeof A[key] === 'number' ? lerp(A[key], B[key], k) : Array.isArray(A[key]) ? A[key].map((v, i) => lerp(v, B[key][i], k)) : A[key]; o._mix = m; return o; }
function applyRide(c, r) { const T = c.root.position.constructor, Q = c.root.quaternion.constructor, B = c.bones, root = c.root, o = r.o, md = modeOf(r.mode), geo = r.geo;
  const V = (x = 0, y = 0, z = 0) => new T(x, y, z), W = (v) => v.clone().applyMatrix4(r.mw);
  // root = the bike frame (yaw, lean with the bank)
  const pos = V(), qb = new Q(), sc = V(); r.mw.decompose(pos, qb, sc); root.position.set(0, 0, 0); root.quaternion.identity(); root.updateMatrixWorld(true);
  const fwd = V(0, 0, 1).applyQuaternion(qb), up = V(0, 1, 0).applyQuaternion(qb), right = V(-1, 0, 0).applyQuaternion(qb), lx = right.clone().negate();   // right: the rider's right (-x local); + angles about lx bend forward
  const turn = (bone, dq) => { const qc = bone.parent.getWorldQuaternion(new Q()); bone.quaternion.premultiply(qc.clone().invert().multiply(dq).multiply(qc)); bone.updateWorldMatrix(false, true); };
  const wpos = (b) => b.getWorldPosition(V());
  const aim = (bone, tip, target) => { const a = wpos(bone), d1 = wpos(tip).sub(a).normalize(), d2 = target.clone().sub(a).normalize(); turn(bone, new Q().setFromUnitVectors(d1, d2)); };
  const ik = (A, Bn, C, target, pole) => { const S = wpos(A), a = wpos(Bn).distanceTo(S), b = wpos(C).distanceTo(wpos(Bn)), d = target.clone().sub(S), D = clamp(d.length(), Math.abs(a - b) + 0.02, (a + b) * 0.999); d.normalize();
    const x = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - x * x)), pp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    aim(A, Bn, S.clone().addScaledVector(d, x).addScaledVector(pp, h)); aim(Bn, C, S.clone().addScaledVector(d, D)); };
  // 1. pitch the whole body forward about the hips (the sit clip is upright), 2. hips onto the saddle
  const hipMid = () => wpos(B.L_Thigh).add(wpos(B.R_Thigh)).multiplyScalar(0.5);
  { const h0 = hipMid(); turn(B.Bip01, new Q().setFromAxisAngle(lx, md.pitch)); const h1 = hipMid(), want = W(geo.saddle.clone().add(V(0, 0.075, -0.02 + md.hipZ)));
    const d = want.sub(h1), par = B.Bip01.parent, lp = par.worldToLocal(wpos(B.Bip01).add(d)); B.Bip01.position.copy(lp); B.Bip01.updateWorldMatrix(false, true); void h0; }
  // 3. a little spine curl, and the tired / failed head drop
  for (const n of ['Spine', 'Spine1', 'Spine2']) if (B[n]) turn(B[n], new Q().setFromAxisAngle(lx, md.curl / 3));
  // 4. legs to the pedals: the ankle sits above and a little behind the pedal axle; knees point forward and slightly out
  for (const [s, ped] of [['L', r.pedL], ['R', r.pedR]]) { const sg = s === 'L' ? -1 : 1, pw = W(ped), ankle = pw.clone().addScaledVector(up, 0.085).addScaledVector(fwd, -0.055);
    const pole = fwd.clone().multiplyScalar(1).addScaledVector(up, 0.25).addScaledVector(right, sg * 0.12);
    ik(B[s + '_Thigh'], B[s + '_Calf'], B[s + '_Foot'], ankle, pole);
    const toe = B[s + '_Toe0'] || B[s + '_Toe']; if (toe) { const ca = r.crankA + (s === 'R' ? Math.PI : 0), ank = 0.15 + 0.12 * Math.sin(ca); aim(B[s + '_Foot'], toe, wpos(B[s + '_Foot']).addScaledVector(fwd, 0.14).addScaledVector(up, -0.14 * Math.tan(ank))); } }
  // 5. arms to the bars
  const H = geo.hands[o.hands || md.hands] || geo.hands.upright, raise = o.raise || null, rk = o.raiseK ?? 1;
  for (const [s, side] of [['L', 'l'], ['R', 'r']]) { const sg = s === 'L' ? -1 : 1, tw = W(H[side]); const el = md.elbow, pole = right.clone().multiplyScalar(sg * el[0]).addScaledVector(up, el[1]).addScaledVector(fwd, el[2]);
    if (B[s + '_Clavicle'] && md.hands === 'tuck') turn(B[s + '_Clavicle'], new Q().setFromAxisAngle(fwd, sg * -0.12));
    if (raise === side && rk > 0) { const sh2 = wpos(B[s + '_UpperArm']), d0 = tw.clone().sub(sh2), d1 = up.clone().multiplyScalar(0.5).addScaledVector(fwd, 0.12).addScaledVector(right, sg * 0.1), L0 = d0.length(), L1 = d1.length();
      const q0 = new Q().setFromUnitVectors(d0.clone().normalize(), d1.clone().normalize()), dq = new Q().slerp(q0, sstep(0, 1, rk)); tw.copy(sh2).add(d0.normalize().applyQuaternion(dq).multiplyScalar(lerp(L0, L1, rk))); pole.copy(right).multiplyScalar(sg).addScaledVector(up, -0.3); }
    ik(B[s + '_UpperArm'], B[s + '_Forearm'], B[s + '_Hand'], tw, pole);
    const hd = B[s + '_Hand'], f1 = B[s + '_Finger2'] || B[s + '_Finger1']; if (f1) aim(hd, f1, wpos(hd).addScaledVector(fwd, 0.1).addScaledVector(right, sg * -0.02));
    for (let f = 1; f < 5; f++) for (const j of ['', '1', '2']) { const b = B[`${s}_Finger${f}${j}`]; if (b) b.rotateZ(j ? 0.95 : 0.7); } hd.updateWorldMatrix(false, true); }
  // 6. head: look ahead (eyes up the track), a share toward the camera, o.drop hangs it
  {
    const look = o.look ?? 0, cam = o.cam, hp = wpos(B.Head), drop = o.drop ?? 0;
    let want = fwd.clone().multiplyScalar(Math.cos(0.12 * (1 - drop) - 0.9 * drop)).addScaledVector(up, Math.sin(0.12 * (1 - drop) - 0.9 * drop));
    if (cam && look > 0) want.lerp(cam.position.clone().sub(hp).normalize(), look).normalize();
    // face direction of the head bone: Rocketbox heads look along local +x? find it as the direction from the neck to the nose bone
    const nose = c.root.getObjectByName ? (c._nose ||= (() => { let n = null; root.traverse(q => { if (q.name === 'Bip01_MNose') n = q; }); return n; })()) : null;
    const face = () => nose ? wpos(nose).sub(wpos(B.Head)).addScaledVector(up, 0).normalize() : fwd.clone();
    const neckUp = () => wpos(B.Head).sub(wpos(B.Neck)).normalize();
    for (const [bone, k2] of [[B.Neck, 0.45], [B.Head, 1]]) { const f = face(), q = new Q().setFromUnitVectors(f, want), full = new Q(); full.slerp(q, k2); turn(bone, full); } }
  // the head marker people3d uses (DOF focus, overlap check) follows the head bone
  root.updateMatrixWorld(true); c.head.position.copy(root.worldToLocal(B.Head.localToWorld(V(9, 3, 0)))); c.head.updateMatrixWorld(true); }

// ================================================================ FLAT RIDER (World of How: stick figures only) ================================================================
// OB.flatRide(c, bike, t, mode, o): the same call as riderPose for a flat makeSticky figure wrapped by flatcast.js. The figure sits
// square on the bike (root = the bike's frame, leaning with the bank), hips on the saddle, the torso pitched forward about the hips
// (tuck / superman far, upright a little), the ankles on the pedals (planted every frame from the crank angle), the hands on the bars
// (solved by flatcast's settle), and only the head turned toward the lens so the painted face reads from the side. Same o: { cam, look,
// drop, expr, raise ('l' | 'r': that fist punched up), raiseK, hands (bar set) }. c.seat = bike.
const FMODE = { upright: { lean: 0.32, hands: 'upright' }, tuck: { lean: 0.9, hands: 'tuck' }, superman: { lean: 1.2, hands: 'superman' } };
export function flatRide(c, bike, t, mode = 'tuck', o = {}) { const T = c.root.position.constructor, Q = c.root.quaternion.constructor, V = (x = 0, y = 0, z = 0) => new T(x, y, z);
  bike.updateMatrixWorld(true); const geo = bike.userData.geo, mw = bike.matrixWorld, W = (v) => v.clone().applyMatrix4(mw), cam = o.cam;
  const md = typeof mode === 'string' ? FMODE[mode] : { lean: lerp(FMODE[mode.a].lean, FMODE[mode.b].lean, mode.k), hands: mode.k < 0.5 ? FMODE[mode.a].hands : FMODE[mode.b].hands };
  const pos = V(), qb = new Q(), sc = V(); mw.decompose(pos, qb, sc); const fwd = V(0, 0, 1).applyQuaternion(qb), up = V(0, 1, 0).applyQuaternion(qb), yaw = Math.atan2(fwd.x, fwd.z);
  const sad = geo.saddle, rootL = V(0, 0, sad.z + 0.1), rootW = W(rootL), seat = sad.y + 0.01;   // flat legs are plain tubes from the hips: perch on the nose so the thighs drop in front of the saddle, not through it
  // the painted face's turn: a 3/4 cheat toward the lens (the head itself is turned to it below)
  if (cam) { const to = Math.atan2(cam.position.x - rootW.x, cam.position.z - rootW.z), d = Math.atan2(Math.sin(yaw - to), Math.cos(yaw - to)); c.turn = Math.abs(d) > 2.2 ? 0 : 0.35 * Math.sin(d) / Math.max(0.3, Math.abs(Math.sin(d))) * Math.min(1, Math.abs(d) * 2); }
  c.place(cam || null, rootW, yaw, 'sit', o.expr || 'focus', t, { seat, k2cam: 0, fk: 0, still: true });
  const root = c.root, body = c.body, head = c.head; root.position.copy(rootW); root.quaternion.copy(qb); root.updateMatrixWorld(true);
  const hipY = c.legs[0].hip.y, a = md.lean * (1 - 0.35 * (o.drop ?? 0));
  const bend = () => { body.rotation.x += a; body.position.y += hipY * (1 - Math.cos(a)); body.position.z -= hipY * Math.sin(a); head.rotation.x -= a * 0.75 - 0.5 * (o.drop ?? 0); root.updateMatrixWorld(true);
    if (cam) { const lc = body.worldToLocal(cam.position.clone()).sub(head.position); head.rotation.y = clamp(Math.atan2(lc.x, lc.z), -1.35, 1.35) * 0.92; } root.updateMatrixWorld(true); };
  bend();
  // ankles onto the pedals (body space, the sticky's foot depth is stored / 0.55), then the same pose again with them
  const foot = (side) => { const b = body.worldToLocal(W(bike.userData.pedal(side)).addScaledVector(up, 0.035)); return [b.x, b.y + 0.028, b.z / 0.55]; };
  const fa = foot('l'), fb = foot('r'), fl = fa[0] < fb[0] ? fa : fb, fr = fa[0] < fb[0] ? fb : fa;
  c.pose('sit', t, { seat, fl, fr, still: true }); bend();
  // hands on the bars (or one fist punched up), world points: flatcast's settle solves them after the act
  const H = geo.hands[o.hands || md.hands] || geo.hands.upright || geo.hands.tuck, hw = [W(H.l), W(H.r)], rk = o.raiseK ?? 1;
  let L = hw[0].clone(), R = hw[1].clone(); { const lb = body.worldToLocal(L.clone()), rb = body.worldToLocal(R.clone()); if (lb.x > rb.x) { const q = L; L = R; R = q; } }
  if (o.raise && rk > 0) { const s = o.raise === 'l' ? 'l' : 'r', sh = body.localToWorld(c.arms[s].sh.clone()), top = sh.clone().addScaledVector(up, 0.55).addScaledVector(fwd, 0.1);
    if (s === 'l') L.lerp(top, sstep(0, 1, rk)); else R.lerp(top, sstep(0, 1, rk)); }
  c._hw = { L, R }; c.seat = bike; return c; }

// ================================================================ PROPS ================================================================
export function stamp(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'stamp'; const k = makeKit(T, g);
  k.box(0.1, 0.025, 0.065, S({ color: '#6a3a20', roughness: 0.6 }), 0, 0.0125, 0, { r: 0.006 }); k.box(0.094, 0.008, 0.06, S({ color: '#b01818', roughness: 0.8 }), 0, 0.004, 0, { r: 0.002 });
  k.cyl(0.012, 0.016, 0.07, S({ color: '#3a2416', roughness: 0.5 }), 0, 0.06, 0, { seg: 12 }); k.sph(0.026, S({ color: '#d8261c', roughness: 0.4 }), 0, 0.105, 0, { seg: 14 });
  noChk(g); return g; }
export function bannedSheet(T) { const g = new T.Group(); g.name = 'bannedSheet'; const tex = canvasTex(T, 512, 700); let key = '';
  const m = new T.Mesh(new T.PlaneGeometry(0.21, 0.29), S({ map: tex, roughness: 0.9 })); m.rotation.x = -Math.PI / 2; g.add(m); noChk(g);
  const draw = (k, n) => { const x = tex.userData.ctx; x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 512, 700); x.fillStyle = '#9aa0aa'; for (let i = 0; i < 16; i++) x.fillRect(50, 70 + i * 34, 300 + 100 * hash(i, 2), 10);
    for (let j = 0; j < n; j++) { const kk = j === n - 1 ? k : 1; if (kk <= 0) continue; x.save(); x.translate(256 + (j ? 30 : 0), 330 + (j ? 170 : 0)); x.rotate(j ? 0.2 : -0.22); x.globalAlpha = Math.min(1, kk * 1.5); const s = 1.4 - 0.4 * kk; x.scale(s, s);
      x.strokeStyle = '#d8261c'; x.lineWidth = 16; x.strokeRect(-220, -70, 440, 140); x.fillStyle = '#d8261c'; x.font = FONT(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BANNED', 0, 6, 410); x.restore(); }
    tex.needsUpdate = true; };
  g.userData.set = (k = 0, n = 1) => { const kk = +clamp(k).toFixed(2), key2 = kk + '|' + n; if (key2 === key) return; key = key2; draw(kk, n); }; g.userData.set(0, 1); return g; }
export function bearing(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'bearing'; const s = o.s ?? 1;
  const outer = new T.Mesh(new T.TorusGeometry(0.03 * s, 0.009 * s, 10, 32), M.chrome), inner = new T.Mesh(new T.TorusGeometry(0.016 * s, 0.006 * s, 10, 24), M.chrome); g.add(outer, inner);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, b = new T.Mesh(new T.SphereGeometry(0.0065 * s, 10, 8), S({ color: '#f2f4f6', roughness: 0.12, metalness: 0.95 })); b.position.set(Math.cos(a) * 0.023 * s, Math.sin(a) * 0.023 * s, 0); g.add(b); }
  const race = new T.Mesh(new T.RingGeometry(0.017 * s, 0.03 * s, 32), S({ color: '#3a3e44', roughness: 0.4, metalness: 0.6, side: T.DoubleSide })); race.position.z = -0.004 * s; g.add(race); noChk(g); return g; }
export function wallet(T) { const M = mats(T), g = new T.Group(); g.name = 'wallet'; const k = makeKit(T, g), lea = S({ color: '#5a3a22', roughness: 0.8 });
  k.box(0.2, 0.01, 0.1, lea, 0, 0.005, 0, { r: 0.004 }); const flap = new T.Group(); flap.position.set(-0.1, 0.01, 0); g.add(flap); k.box(0.2, 0.008, 0.1, lea, 0.1, 0, 0, { p: flap, r: 0.004 });
  k.box(0.17, 0.003, 0.085, S({ color: '#3a2414', roughness: 0.9 }), 0, 0.011, 0, { r: 0.001 });
  g.userData.open = (kk) => { flap.rotation.z = clamp(kk) * Math.PI * 0.97; }; g.userData.open(1); noChk(g); return g; }
export function sketchPad(T) { const g = new T.Group(); g.name = 'sketchPad'; const tex = canvasTex(T, 512, 360); let key = '';
  const m = new T.Mesh(new T.BoxGeometry(0.34, 0.006, 0.24), [S({ color: '#e8e4d8' }), S({ color: '#e8e4d8' }), S({ map: tex, roughness: 0.95 }), S({ color: '#e8e4d8' }), S({ color: '#e8e4d8' }), S({ color: '#e8e4d8' })]); g.add(m);
  // the drawing grows with k: a bike with no top tube, a narrow bottom bracket, arrows
  const draw = (k) => { const x = tex.userData.ctx; x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, 512, 360); x.strokeStyle = '#b8c8e8'; x.lineWidth = 2; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(0, 30 * i); x.lineTo(512, 30 * i); x.stroke(); }
    x.strokeStyle = '#1a2a6a'; x.lineWidth = 7; const seg = [[() => { x.beginPath(); x.arc(130, 250, 70, 0, TAU); x.stroke(); }], [() => { x.beginPath(); x.arc(390, 250, 70, 0, TAU); x.stroke(); }], [() => { x.beginPath(); x.moveTo(240, 250); x.lineTo(345, 115); x.stroke(); }],
      [() => { x.beginPath(); x.moveTo(240, 250); x.lineTo(215, 105); x.stroke(); }], [() => { x.beginPath(); x.moveTo(240, 250); x.lineTo(130, 250); x.lineTo(205, 120); x.stroke(); }], [() => { x.beginPath(); x.moveTo(345, 115); x.lineTo(390, 250); x.stroke(); x.beginPath(); x.moveTo(190, 100); x.lineTo(240, 100); x.stroke(); x.beginPath(); x.moveTo(335, 108); x.lineTo(372, 112); x.stroke(); }],
      [() => { x.strokeStyle = '#d8261c'; x.beginPath(); x.arc(240, 250, 16, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(270, 300); x.lineTo(250, 268); x.stroke(); x.font = FONT(30); x.fillStyle = '#d8261c'; x.fillText('NARROW!', 262, 330); }]];
    const n = Math.floor(k * seg.length + 1e-6); for (let i = 0; i < n; i++) seg[i][0](); tex.needsUpdate = true; };
  g.userData.set = (k) => { const kk = Math.floor(clamp(k) * 7) / 7; if (kk === key) return; key = kk; draw(kk); }; g.userData.set(1); noChk(g); return g; }
// money notes (plain invented notes: a big "£" sign? no: just a green note with a "50"): instanced flat quads, solid
export function notes(T, n = 40) { const g = new T.Group(); g.name = 'notes'; const tex = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#5aa86a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a6a3a'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#e8f4e0'; x.beginPath(); x.ellipse(w / 2, h / 2, 34, 40, 0, 0, TAU); x.fill(); x.fillStyle = '#1f4a2a'; x.font = FONT(44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('50', 44, 36); x.fillText('50', w - 44, h - 34); });
  const geo = new T.PlaneGeometry(0.16, 0.08), m = new T.InstancedMesh(geo, S({ map: tex, side: T.DoubleSide, roughness: 0.8 }), n); m.frustumCulled = false; m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.castShadow = false; m.raycast = () => {}; g.add(m);
  const M4 = new T.Matrix4(), Qn = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Sc = new T.Vector3();
  // set(t, k, path): path(i, t) -> [x, y, z] in the group's space (the caller's flow); k 0..1 how many are flying
  g.userData.set = (t, k = 1, path) => { for (let i = 0; i < n; i++) { const on = hash(i, 3) < k; const p = path(i, t); E.set(t * (3 + 4 * hash(i, 5)) + i, t * (2 + 3 * hash(i, 7)), t * (4 + 2 * hash(i, 9)) + i * 2); Qn.setFromEuler(E);
      M4.compose(P.set(p[0], p[1], p[2]), Qn, on ? Sc.set(1, 1, 1) : Sc.set(1e-4, 1e-4, 1e-4)); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; };
  g.userData.set(0, 0, () => [0, 0, 0]); return g; }

// wind lines over a rider: ribbons in the bike's frame that follow a profile over the head and back, with dashes flowing backward
export function streamlines(T, o = {}) { const g = new T.Group(); g.name = 'streamlines'; const n = o.n ?? 7, lines = [];
  const tex = canvasTex(T, 256, 8, (x, w, h) => { x.clearRect(0, 0, w, h); const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, 'rgba(255,255,255,1)'); gr.addColorStop(0.65, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  tex.wrapS = T.RepeatWrapping;
  for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) / ((n - 1) / 2), pts = [];
    // profile (bike-local, metres): in front of the head, over the curved back, off the hips
    const prof = o.profile || [[0, 1.12, 1.6], [0, 1.22, 0.9], [0, 1.42, 0.5], [0, 1.44, 0.12], [0, 1.36, -0.25], [0, 1.18, -0.6], [0, 1.05, -1.3]];
    for (const [x, y, z] of prof) pts.push(new T.Vector3(x + off * 0.3, y + 0.06 * (1 - off * off) + 0.04 * Math.abs(off) * (z > 0.2 ? 1 : 0.4) - 0.1 * off * off, z));
    const curve = new T.CatmullRomCurve3(pts), geo = new T.TubeGeometry(curve, 60, 0.008, 5, false);
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9, color: '#e8f6ff', toneMapped: false }); mat.map = tex.clone(); mat.map.needsUpdate = true; mat.map.repeat.set(2.2, 1);
    const m = new T.Mesh(geo, mat); m.userData.noCheck = m.userData.noFit = m.userData.noDepth = true; m.userData.inkClass = 'hidden'; m.castShadow = false; m.renderOrder = 5; g.add(m); lines.push({ m, ph: hash(i, 4) }); }
  g.userData.set = (t, k = 1) => { lines.forEach(({ m, ph }) => { m.material.map.offset.x = -(t * 2.6 + ph) % 1; m.material.opacity = 0.9 * k; m.visible = k > 0.01; }); };
  g.userData.set(0, 1); return g; }

// ================================================================ WASHER ================================================================
export function washer(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'washer'; const k = makeKit(T, g), V = (x, y, z) => new T.Vector3(x, y, z);
  const Wd = 0.6, Hh = 0.85, Dd = 0.58, body = S({ color: o.col ?? '#f4f4f0', roughness: 0.35 }), grey = S({ color: '#c8ccd2', roughness: 0.4 }), dark = S({ color: '#2a2c32', roughness: 0.5 });
  // cabinet: sides, top, back, a front panel with a round hole (the drum's mouth), a control strip with knobs (no brand)
  k.box(0.02, Hh, Dd, body, -Wd / 2 + 0.01, Hh / 2, 0, { r: 0.006 }); k.box(0.02, Hh, Dd, body, Wd / 2 - 0.01, Hh / 2, 0, { r: 0.006 }); k.box(Wd, 0.03, Dd, body, 0, Hh - 0.015, 0, { r: 0.006 }); k.box(Wd, Hh, 0.02, body, 0, Hh / 2, -Dd / 2 + 0.01, { r: 0 });
  k.box(Wd, 0.06, Dd, body, 0, 0.03, 0, { r: 0.004 });
  { const s = new T.Shape(); s.moveTo(-Wd / 2, 0); s.lineTo(Wd / 2, 0); s.lineTo(Wd / 2, Hh - 0.16); s.lineTo(-Wd / 2, Hh - 0.16); s.lineTo(-Wd / 2, 0); const hole = new T.Path(); hole.absarc(0, 0.42, 0.2, 0, TAU, true); s.holes.push(hole);
    const m = k.ext(s, 0.02, body, 0, 0, Dd / 2 - 0.01, { bevel: 0.003, curve: 32 }); m.name = 'washerFront'; }
  k.box(Wd - 0.04, 0.14, 0.03, grey, 0, Hh - 0.09, Dd / 2 - 0.005, { r: 0.006 });   // between the side panels
  for (const [x, r] of [[-0.2, 0.03], [0.17, 0.035], [0.08, 0.018]]) k.cyl(r, r, 0.03, dark, x, Hh - 0.09, Dd / 2 + 0.02, { rot: [Math.PI / 2, 0, 0], seg: 18 });
  k.box(0.14, 0.05, 0.02, S({ color: '#4a8ad8', roughness: 0.3 }), -0.04, Hh - 0.09, Dd / 2 + 0.012, { r: 0.004 });
  k.box(0.12, 0.05, 0.02, grey, -0.2, 0.1, Dd / 2 + 0.002, { r: 0.004 });   // filter flap
  // the drum (slides out on +z): steel cylinder with a perforated look, paddles, and the bearing on its back boss
  const drumG = new T.Group(); drumG.position.set(0, 0.42, -0.02); g.add(drumG); { const kk = makeKit(T, drumG);
    const dt = canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#c4cad2'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a7078'; for (let i = 0; i < 26; i++) for (let j = 0; j < 12; j++) { x.beginPath(); x.arc((i + (j % 2) * 0.5) * w / 26, (j + 0.5) * h / 12, 3.2, 0, TAU); x.fill(); } }); dt.wrapS = T.RepeatWrapping;
    const steel = S({ map: dt, roughness: 0.25, metalness: 0.75, side: T.DoubleSide });
    const cyl = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.4, 36, 1, true), steel); cyl.rotation.x = Math.PI / 2; drumG.add(cyl); cyl.castShadow = true;
    kk.cyl(0.19, 0.19, 0.012, M.chrome, 0, 0, -0.2, { rot: [Math.PI / 2, 0, 0], seg: 36 });
    const lip = new T.Mesh(new T.TorusGeometry(0.19, 0.012, 8, 40), M.chrome); lip.position.z = 0.2; drumG.add(lip);
    for (let i = 0; i < 3; i++) { const p = kk.box(0.03, 0.05, 0.36, grey, 0, -0.16, 0, { r: 0.01 }); const pg = new T.Group(); pg.rotation.z = i * TAU / 3; pg.add(p); drumG.add(pg); }
    kk.cyl(0.035, 0.035, 0.06, M.chrome, 0, 0, -0.235, { rot: [Math.PI / 2, 0, 0], seg: 16 }); }
  const brg = bearing(T, { s: 1.6 }); brg.position.set(0, 0, -0.272); drumG.add(brg);
  // door: a round porthole (chrome ring, dark glass) hinged on the left (-x) edge of the hole
  const doorG = new T.Group(); doorG.position.set(-0.235, 0.42, Dd / 2 + 0.02); g.add(doorG); { const kk = makeKit(T, doorG);
    const ring = new T.Mesh(new T.TorusGeometry(0.205, 0.03, 10, 40), S({ color: '#dfe3e8', roughness: 0.25, metalness: 0.6 })); ring.position.set(0.235, 0, 0.02); doorG.add(ring);
    const gl = new T.Mesh(new T.SphereGeometry(0.2, 32, 12, 0, TAU, 0, 0.5), S({ color: '#3a5a7a', roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.55 })); gl.rotation.x = Math.PI / 2; gl.scale.set(1, 0.35, 1); gl.position.set(0.235, 0, 0.0); doorG.add(gl);
    kk.box(0.03, 0.08, 0.03, dark, 0.45, 0, 0.04, { r: 0.008 }); kk.box(0.04, 0.06, 0.04, grey, 0.01, 0, -0.005, { r: 0.006 }); }
  g.userData.drumG = drumG; g.userData.doorG = doorG; g.userData.bearingG = brg;
  g.userData.set = (q = {}) => { const d = q.door ?? 0, dr = q.drum ?? 0, b = q.bearing ?? 0; doorG.rotation.y = -d * 1.9;
    drumG.position.set(0, 0.42 + 0.0 * dr, -0.02 + dr * 0.62); drumG.rotation.x = 0; drumG.position.y = 0.42 - dr * 0.0;
    brg.position.set(0, b * 0.08, -0.272 - b * 0.12); brg.rotation.set(0, b * 0.8, 0); };
  g.userData.bearingW = (v = V()) => brg.getWorldPosition(v);
  g.userData.set({}); return g; }

// ================================================================ CAST ================================================================
export const PEOPLE = { hero: 'Male_Adult_01', rival: 'Male_Adult_14', official: ['Business_Male_02', 'Business_Male_03'], sci: ['Business_Female_01', 'Business_Male_05'], fan: ['Female_Adult_01', 'Male_Adult_06'] };
const SEEDS = { hero: 581, rival: 582, official: 583, sci: 586, fan: 590 };
const SCALE = { hero: 1.0, rival: 1.02 };
const PAINT = { hero: '#2457c8', rival: '#1e1e26', sci: '#f2f4f6' };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 610) + i, hat: 'none', hair: '#3a2a22', hairStyle: 'side', costume: { base: '#f4f4f0' } });
const modelOf = (role, i = 0) => { const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, model = modelOf(role, i);
  const c = P3.person(T, makeSticky(T, castSpec(role, i)), model, { seed: (SEEDS[role] || 610) + i, scale: o.scale ?? SCALE[role], tint: o.tint, look3d: o.look3d }); c.role = role; c.qaName = role + (i ? i : '');
  const paint = o.paint ?? PAINT[role]; if (paint) repaint(T, c, paint, model); return c; }
// clothes in one colour, keeping the fabric shading (a skinsuit for the riders, lab white for the scientists)
export function repaint(T, c, colour, key = '') { const col = new T.Color(colour), cr = col.r, cg = col.g, cb = col.b;
  c.root.traverse(o => { if (!o.isSkinnedMesh || o.material.name !== 'body' || !o.material.map) return; const m = o.material, src = m.map;
    const tex = cache(T, 'paintOB|' + key + '|' + colour, () => { const img = src.image, w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, w, h), p = d.data, light = cr + cg + cb > 2.4;
      for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2]; if (r + g + b < 24) continue;
        const hue = r > g && g >= b ? 60 * (g - b) / Math.max(1, r - b) : 99, skin = r > 55 && r - b > 30 && hue < 27 && g > r * 0.45; if (skin) continue;
        const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255, s = light ? 0.8 + 0.2 * Math.sqrt(l) : 0.55 + 0.6 * Math.sqrt(l);
        p[i] = Math.min(255, cr * 255 * s); p[i + 1] = Math.min(255, cg * 255 * s); p[i + 2] = Math.min(255, cb * 255 * s); }
      x.putImageData(d, 0, 0); const t = new T.CanvasTexture(cv); t.colorSpace = src.colorSpace; t.flipY = src.flipY; t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.anisotropy = 8; return t; });
    m.map = tex; m.needsUpdate = true; });
  return c; }

// ================================================================ ROOMS ================================================================
const put = async (root, name, x, y, z, ry = 0, o = {}) => { try { const m = await A.loadModel(name, { fallback: false, ...o }); if (m) { m.position.set(x, y, z); m.rotation.y = ry; m.userData.keep = true; if (o.s) m.scale.setScalar(o.s); root.add(m); m.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return m; } } catch (e) { /* model missing: skip */ } return null; };
const LIGHT_FLAT = { tone: { lit: [1.5, 1.22, 0.92], shade: [0.42, 0.4, 0.62], lift: [0.03, 0.025, 0.05], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.3 }, head: [1, 0.9, 0.8],
  env: { hemi: ['#ffe0b8', '#3a3050', 1.0], sun: ['#ffd8a0', 2.4], fill: 0.35, lamps: 1, envI: 0.25, fog: ['#1a2036', 12, 80], exp: 1.0 } };
// a tool: hacksaw (origin at the handle, blade along +x)
export function hacksaw(T) { const M = mats(T), g = new T.Group(); g.name = 'hacksaw'; const k = makeKit(T, g), fr = S({ color: '#2a6ad8', roughness: 0.4, metalness: 0.3 });
  k.box(0.05, 0.11, 0.03, S({ color: '#d8261c', roughness: 0.5 }), 0, -0.02, 0, { r: 0.012 }); k.box(0.32, 0.012, 0.012, fr, 0.17, 0.06, 0, { r: 0.004 }); k.box(0.012, 0.09, 0.012, fr, 0.33, 0.015, 0, { r: 0.004 });
  k.box(0.012, 0.05, 0.012, fr, 0.02, 0.035, 0, { r: 0.004 }); k.box(0.32, 0.016, 0.002, M.chrome, 0.17, -0.03, 0, { r: 0 }); noChk(g); return g; }
export function vice(T) { const M = mats(T), g = new T.Group(); g.name = 'vice'; const k = makeKit(T, g), iron = S({ color: '#3a6a4a', roughness: 0.5, metalness: 0.4 });
  k.box(0.2, 0.06, 0.14, iron, 0, 0.03, 0); k.box(0.06, 0.12, 0.13, iron, -0.06, 0.12, 0); k.box(0.06, 0.12, 0.13, iron, 0.06, 0.12, 0); k.cyl(0.012, 0.012, 0.3, M.chrome, 0.16, 0.12, 0, { rot: [0, 0, Math.PI / 2], seg: 8 }); return g; }

// the 1993 kitchen / workshop at night. Room 4.2 x 3.4 x 2.6, floor at y = 0, window in the -z wall (street side, centre x = -0.6).
// marks: chair (sit spot, faces -z toward the window; table between), washer (front-loader under the worktop along +x, door faces -x),
//   kneel (in front of the washer, faces +x), bench (workbench along -x with the vice; stand spot faces -x), outside (street camera spot),
//   windowC (centre of the window opening), bikeVice (where the frame is clamped)
export async function kitchenFlat(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'kitchenFlat'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = JSON.parse(JSON.stringify(LIGHT_FLAT)), sunDir = V(0.35, 0.8, 0.45).normalize();
  const WX = 2.1, WZ = 1.7, H = 2.6, wall = S({ map: plasterTex(T, '#e8d6a8', 4).map, roughness: 0.9 }), tile = S({ color: '#d8e4d0', roughness: 0.4 }), lino = canvasTex(T, 512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#b8452e' : '#e8dcc0'; x.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); } });
  lino.wrapS = lino.wrapT = T.RepeatWrapping; lino.repeat.set(4, 3.3);
  k.box(2 * WX, 0.05, 2 * WZ, S({ map: lino, roughness: 0.6 }), 0, -0.025, 0, { r: 0 });
  k.box(2 * WX, 0.05, 2 * WZ, S({ color: '#f2ece0', roughness: 0.9 }), 0, H + 0.025, 0, { r: 0 });
  k.box(0.1, H, 2 * WZ, wall, WX + 0.05, H / 2, 0, { r: 0 }); k.box(0.1, H, 2 * WZ, wall, -WX - 0.05, H / 2, 0, { r: 0 }); k.box(2 * WX, H, 0.1, wall, 0, H / 2, WZ + 0.05, { r: 0 });
  // window wall with an opening (0.6 .. 1.65 wide x 0.95 .. 2.2 high), sash frame, open lower sash
  const WCX = -0.6, ww = 1.1, wy0 = 0.95, wy1 = 2.2, wz = -WZ - 0.06;
  k.box(WX + WCX - ww / 2 + 0.0, H, 0.12, wall, (-WX + (WCX - ww / 2)) / 2, H / 2, wz, { r: 0 }); k.box(WX - (WCX + ww / 2), H, 0.12, wall, (WX + WCX + ww / 2) / 2, H / 2, wz, { r: 0 });
  k.box(ww, wy0, 0.12, wall, WCX, wy0 / 2, wz, { r: 0 }); k.box(ww, H - wy1, 0.12, wall, WCX, (H + wy1) / 2, wz, { r: 0 });
  const wf = S({ color: '#f4f2ea', roughness: 0.5 }); for (const x of [-ww / 2, ww / 2]) k.box(0.06, wy1 - wy0, 0.14, wf, WCX + x, (wy0 + wy1) / 2, wz); k.box(ww + 0.06, 0.06, 0.2, wf, WCX, wy0, wz + 0.03); k.box(ww + 0.06, 0.06, 0.14, wf, WCX, wy1, wz);
  k.box(ww - 0.04, 0.05, 0.06, wf, WCX, (wy0 + wy1) / 2 + 0.25, wz - 0.03); k.box(0.03, 0.5, 0.04, wf, WCX, (wy0 + wy1) / 2 + 0.5, wz - 0.03);
  // curtains either side
  for (const sd of [-1, 1]) k.box(0.22, 1.5, 0.05, S({ color: '#c8402e', roughness: 0.95 }), WCX + sd * (ww / 2 + 0.16), 1.55, -WZ + 0.06, { r: 0.02 });
  // the table by the window, two chairs, the lamp hanging over it
  const TX = WCX, TZ = -1.05; k.box(1.0, 0.04, 0.75, S({ color: '#e8e2d2', roughness: 0.5 }), TX, 0.74, TZ); k.box(0.96, 0.04, 0.71, S({ color: '#b8452e', roughness: 0.5 }), TX, 0.705, TZ, { r: 0.004 });
  for (const x of [-0.45, 0.45]) for (const z of [-0.32, 0.32]) k.cyl(0.018, 0.018, 0.72, M.chrome, TX + x, 0.36, TZ + z, { seg: 8 });
  const chair = (x, z, ry) => { const g2 = k.group(x, 0, z, ry); const kk = makeKit(T, root); kk.box(0.42, 0.04, 0.42, S({ color: '#c8402e', roughness: 0.6 }), 0, 0.45, 0, { p: g2 }); kk.box(0.42, 0.42, 0.04, S({ color: '#c8402e', roughness: 0.6 }), 0, 0.72, -0.2, { p: g2 });
    for (const dx of [-0.18, 0.18]) for (const dz of [-0.18, 0.18]) kk.cyl(0.013, 0.013, 0.45, M.chrome, dx, 0.225, dz, { p: g2, seg: 6 }); return g2; };
  const CHAIR = chair(TX, -0.32, Math.PI); chair(TX + 0.75, TZ, -Math.PI / 2);
  { const cord = k.cyl(0.006, 0.006, 0.9, M.black, TX, H - 0.45, TZ + 0.1, { seg: 6 }); const shade = k.lathe([[0.02, 0], [0.2, -0.16], [0.21, -0.17]], S({ color: '#f0b040', roughness: 0.5, side: T.DoubleSide }), TX, H - 0.9, TZ + 0.1, { seg: 24 });
    const bulb = k.sph(0.05, M.lamp, TX, H - 1.02, TZ + 0.1); bulb.userData.noCheck = true; skip.push(bulb);
    const L = new T.PointLight('#ffcf8a', 6, 7, 1.4); L.position.set(TX, H - 1.1, TZ + 0.1); L.userData.k = 6; root.add(L); lamps.push(L); }
  // worktop along +x with the washer under it, a sink, a kettle, cupboards, tiles
  const KX = WX - 0.32; k.box(0.62, 0.04, 2.6, S({ color: '#d8d2c0', roughness: 0.5 }), KX, 0.9, 0.35); k.box(0.02, 0.6, 2.6, tile, WX - 0.01, 1.22, 0.35, { r: 0 });
  for (const z of [-0.65, 1.3]) k.box(0.58, 0.86, 0.6, S({ color: '#6a9a5a', roughness: 0.6 }), KX + 0.01, 0.43, z);
  for (const z of [-0.65, 0.35, 1.3]) k.box(0.36, 0.6, 0.62, S({ color: '#6a9a5a', roughness: 0.6 }), WX - 0.2, 1.9, z);
  const WASH = washer(T); WASH.position.set(KX + 0.02, 0, 0.35); WASH.rotation.y = -Math.PI / 2; root.add(WASH);
  k.box(0.4, 0.03, 0.4, S({ color: '#e0e4e8', roughness: 0.18, metalness: 0.9 }), KX, 0.915, 1.3, { r: 0.01 });   // own material: not merged with the table legs
  await put(root, 'stove', KX, 0, -1.25, -Math.PI / 2);
  // workbench along -x: a vice, the home-made bike frame clamped in it, tubes, tools, a pegboard
  const BX = -WX + 0.32; k.box(0.6, 0.06, 1.7, S({ color: '#a8743e', roughness: 0.7 }), BX, 0.86, 0.6); for (const z of [-0.2, 1.4]) for (const x of [-0.24, 0.24]) k.box(0.06, 0.84, 0.06, S({ color: '#7a5430', roughness: 0.8 }), BX + x, 0.42, z);
  k.box(0.02, 0.9, 1.7, S({ color: '#c8a070', roughness: 0.8 }), -WX + 0.01, 1.5, 0.6, { r: 0 });
  for (let i = 0; i < 7; i++) k.box(0.02, 0.24 + 0.1 * hash(i), 0.03, i % 2 ? M.steel : S({ color: '#d8261c' }), -WX + 0.04, 1.4 + 0.2 * hash(i, 2), 0.0 + i * 0.2, { r: 0.004 });
  const VI = vice(T); VI.position.set(BX + 0.1, 0.89, 0.9); root.add(VI);
  for (let i = 0; i < 4; i++) k.cyl(0.014, 0.014, 0.8 + 0.2 * i, M.steel, BX - 0.05, 0.9 + 0.015, 0.1 + i * 0.05, { rot: [Math.PI / 2, 0, 0], seg: 10 });
  const SAW = hacksaw(T); root.add(SAW); SAW.position.set(BX + 0.2, 0.9, 0.35); SAW.rotation.set(-Math.PI / 2, 0, 0.3);
  // the half-built bike on its side, clamped by the seat tube; the drum (out of an old machine) on the floor beside the washer
  const FRAME = homeBike(T, { col: '#8a9aa8' }); FRAME.scale.setScalar(1); FRAME.position.set(BX + 0.05, 0.98, 1.0); FRAME.rotation.set(0, Math.PI / 2, 0); root.add(FRAME);
  FRAME.traverse(q => { if (q.isMesh && /Torus|Cylinder/.test(q.geometry.type) && q.geometry.parameters && q.geometry.parameters.radius > 0.25) q.visible = false; });
  // a rug, a radiator, a calendar ("1993" invented), pictures
  k.box(1.4, 0.008, 0.9, S({ color: '#4a6a9a', roughness: 0.95 }), 0.3, 0.005, 0.4, { r: 0 }).userData.noCheck = true;
  k.box(0.8, 0.5, 0.08, S({ color: '#f2f2ec', roughness: 0.4 }), 0.6, 0.4, -WZ + 0.06);
  { const tx = canvasTex(T, 256, 320, (x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a6ad8'; x.fillRect(0, 0, w, 110); x.fillStyle = '#fff'; x.font = FONT(64); x.textAlign = 'center'; x.fillText('1993', w / 2, 80);
      x.fillStyle = '#556'; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) x.fillRect(18 + j * 33, 130 + i * 36, 24, 24); });
    const m = new T.Mesh(new T.PlaneGeometry(0.32, 0.4), S({ map: tx })); m.position.set(1.2, 1.6, WZ - 0.0); m.rotation.y = Math.PI; root.add(m); m.userData.noCheck = true; }
  // the street outside: a sandstone tenement front (this wall's outside face and its neighbours), lit and dark windows, a lamp post
  { const stone = S({ map: plasterTex(T, '#b89a78', 9).map, roughness: 0.95 }), fz = -WZ - 0.13;
    k.box(30, 4.0, 0.12, stone, 0, -2.0, fz, { r: 0 }); k.box(30, 3.6, 0.12, stone, 0, H + 1.8 + 0.2, fz, { r: 0 }); k.box(WX + WCX - ww / 2 + 12, H + 0.2, 0.06, stone, (-WX - 12 + WCX - ww / 2 + 0) / 2 - 0.0 + (-WX + WX) * 0, H / 2, fz - 0.02, { r: 0 });
    k.box(12 + WX - (WCX + ww / 2), H + 0.2, 0.06, stone, (WCX + ww / 2 + 12 + WX) / 2, H / 2, fz - 0.02, { r: 0 });
    const glow = new T.MeshBasicMaterial({ color: '#ffcf7a' }), dark = S({ color: '#1a2236', roughness: 0.3 });
    for (const [x, y, lit] of [[-4.2, 1.5, 1], [3.2, 1.5, 0], [6.4, 1.5, 1], [-7.4, 1.5, 0], [-4.2, -2.4, 0], [-0.6, -2.4, 1], [3.2, -2.4, 0], [-0.6, 5.2, 0], [-4.2, 5.2, 1], [3.2, 5.2, 0]]) {
      const w2 = k.box(1.05, 1.3, 0.04, lit ? glow : dark, x, y, fz - 0.05, { r: 0, cast: false }); w2.userData.noCheck = true; if (lit) skip.push(w2);
      for (const sx of [-0.55, 0.55]) k.box(0.07, 1.38, 0.08, wf, x + sx, y, fz - 0.07); k.box(1.2, 0.08, 0.14, stone, x, y - 0.7, fz - 0.09); }
    k.box(30, 0.2, 6, S({ color: '#4a4a52', roughness: 0.9 }), 0, -4.1, fz - 3.2, { r: 0 }); k.box(30, 0.24, 1.8, S({ color: '#8a8478', roughness: 0.9 }), 0, -3.98, fz - 1.0, { r: 0 });
    const sky = new T.Mesh(new T.PlaneGeometry(80, 40), new T.MeshBasicMaterial({ color: '#141c38' })); sky.position.set(0, 4, fz - 18); root.add(sky); skip.push(sky); sky.userData.noCheck = true;
    await put(root, 'street_lamp_old', 2.2, -3.86, fz - 1.4, 0, { s: 1.15 });
    const sl = new T.PointLight('#ffb860', 4, 9, 1.5); sl.position.set(2.2, 0.6, fz - 1.6); sl.userData.k = 4; root.add(sl); lamps.push(sl); }
  for (const o of [WASH, VI, SAW, FRAME, CHAIR]) o.userData.keep = true;
  mergeStatic(T, root);
  const marks = { chair: V(TX, 0, -0.32), table: V(TX, 0.76, TZ), washer: V(KX + 0.02, 0, 0.35), kneel: V(KX - 0.92, 0, 0.35), bench: V(BX + 0.62, 0, 0.75), outside: V(WCX + 0.6, 1.45, -WZ - 5.5), windowC: V(WCX, (wy0 + wy1) / 2, -WZ - 0.06), bikeVice: V(BX + 0.05, 0.98, 1.0) };
  Object.assign(root.userData, { kind: 'kitchenFlat', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, marks, washer: WASH, frame: FRAME, saw: SAW, vice: VI, chair: CHAIR, update: () => {} });
  return root; }

// a rich team's wind tunnel: test section along z (fan at -z), turntable at the origin, control desk at +x behind glass
const LIGHT_LAB = { tone: { lit: [1.35, 1.42, 1.5], shade: [0.5, 0.58, 0.72], lift: [0.02, 0.026, 0.034], term: 0.18, lambert: 0.28, sideK: 0.86, spec: 0.4 }, head: [0.98, 1, 1.02],
  env: { hemi: ['#eef6ff', '#5a6a80', 1.2], sun: ['#f4faff', 2.4], fill: 0.45, lamps: 1, envI: 0.35, fog: ['#c8dcf0', 20, 140], exp: 1.0 } };
export async function windLab(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'windLab'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = JSON.parse(JSON.stringify(LIGHT_LAB)), sunDir = V(0.3, 0.9, 0.3).normalize();
  const HW = 3.2, HH = 3.6, Z0 = -6, Z1 = 7, pan = S({ color: '#e8eef4', roughness: 0.4 }), dk = S({ color: '#2a3442', roughness: 0.5 });
  k.box(2 * HW + 6, 0.1, Z1 - Z0 + 2, S({ color: '#3a4656', roughness: 0.4, metalness: 0.2 }), 2, -0.05, (Z0 + Z1) / 2, { r: 0 });
  k.box(0.1, HH, Z1 - Z0, pan, -HW, HH / 2, (Z0 + Z1) / 2, { r: 0 }); k.box(2 * HW + 6, 0.1, Z1 - Z0 + 2, pan, 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0 });
  for (let z = Z0 + 1; z < Z1; z += 2) { k.box(0.16, HH, 0.16, dk, -HW + 0.05, HH / 2, z); k.box(2 * HW, 0.16, 0.16, dk, 0, HH - 0.05, z); }
  // the glass wall to the control room on +x (frame only; open between mullions) and the control room floor behind
  for (let z = Z0 + 1; z < Z1; z += 2) k.box(0.12, HH, 0.12, dk, HW, HH / 2, z); k.box(0.14, 0.9, Z1 - Z0, dk, HW, 0.45, (Z0 + Z1) / 2);
  k.box(6, HH, 0.1, S({ color: '#d8e2ec', roughness: 0.6 }), HW + 3, HH / 2, Z0 - 0.2, { r: 0 }); k.box(0.1, HH, Z1 - Z0 + 2, S({ color: '#d8e2ec', roughness: 0.6 }), HW + 6, HH / 2, (Z0 + Z1) / 2, { r: 0 });
  // the fan: a huge round housing at -z with a honeycomb ring and blades that spin (userData.fan)
  k.box(2 * HW, HH, 0.3, dk, 0, HH / 2, Z0 - 0.1, { r: 0 });
  const fanG = new T.Group(); fanG.position.set(0, HH / 2, Z0 + 0.15); root.add(fanG); { const kk = makeKit(T, fanG); const ring = new T.Mesh(new T.TorusGeometry(1.55, 0.12, 10, 48), M.steel); fanG.add(ring);
    const hub = kk.cyl(0.3, 0.3, 0.3, M.dark, 0, 0, 0, { rot: [Math.PI / 2, 0, 0] }); const blades = new T.Group(); blades.userData.keep = true; fanG.add(blades);
    for (let i = 0; i < 7; i++) { const b = kk.box(0.34, 1.25, 0.04, S({ color: '#5a6a7a', roughness: 0.4, metalness: 0.5 }), 0, 0.85, 0, { p: blades, r: 0.02 }); const pg = new T.Group(); pg.rotation.z = i * TAU / 7; pg.add(b); b.rotation.y = 0.4; blades.add(pg); }
    for (let i = 0; i < 8; i++) kk.box(0.04, 3.3, 0.04, M.steel, 0, 0, 0.25, { p: fanG, rot: [0, 0, i * Math.PI / 8] }); fanG.userData.blades = blades; }
  // turntable + rollers on a low plinth; a smoke rake (a bar of nozzles) in front at head height
  k.cyl(1.3, 1.3, 0.12, S({ color: '#8a9aaa', roughness: 0.3, metalness: 0.5 }), 0, 0.06, 0, { seg: 48 }); k.cyl(1.32, 1.32, 0.02, S({ color: '#ffd23a', roughness: 0.4 }), 0, 0.121, 0, { seg: 48 });
  for (const z of [-0.49, 0.49]) for (const dz of [-0.09, 0.09]) k.cyl(0.05, 0.05, 0.34, M.chrome, 0, 0.17, z + dz, { rot: [0, 0, Math.PI / 2], seg: 16 });
  k.box(0.08, 1.6, 0.08, M.steel, 0, 0.8, -2.2); k.box(0.9, 0.06, 0.06, M.steel, 0, 1.25, -2.2); for (let i = 0; i < 7; i++) k.cyl(0.015, 0.015, 0.08, M.dark, -0.39 + i * 0.13, 1.25, -2.14, { rot: [Math.PI / 2, 0, 0], seg: 6 });
  // the control room: a desk along the glass with laptops and a monitor wall of graphs
  const DX = HW + 1.2; k.box(0.8, 0.05, 4.2, S({ color: '#f4f4f0', roughness: 0.4 }), DX, 0.76, 0.2); for (const z of [-1.8, 2.2]) k.box(0.7, 0.74, 0.05, dk, DX, 0.37, z);
  const graph = (seed) => canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = '#0c1424'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3aff9a'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 40; i++) { const yy = h * (0.75 - 0.5 * (i / 40) + 0.1 * Math.sin(i * 0.9 + seed)); i ? x.lineTo(i * w / 40, yy) : x.moveTo(0, yy); } x.stroke(); x.fillStyle = '#ffd23a'; x.fillRect(12, 12, 60, 10); });
  const laps = []; for (const [z, sd] of [[-1.0, 1], [0.4, 2], [1.6, 3]]) { const lp = await put(root, 'laptop_1990s', DX, 0.785, z, -Math.PI / 2, { s: 0.8 }); if (lp) laps.push(lp);
    const scr = new T.Mesh(new T.PlaneGeometry(0.32, 0.2), new T.MeshBasicMaterial({ map: graph(sd), toneMapped: false })); scr.position.set(DX + 0.05, 1.02, z); scr.rotation.y = -Math.PI / 2; scr.rotation.x = 0; root.add(scr); scr.userData.noCheck = true; skip.push(scr); }
  for (let i = 0; i < 3; i++) { const scr = new T.Mesh(new T.PlaneGeometry(1.4, 0.85), new T.MeshBasicMaterial({ map: graph(i * 3 + 7), toneMapped: false })); scr.position.set(HW + 5.9, 2.0, -1.6 + i * 1.6); scr.rotation.y = -Math.PI / 2; root.add(scr); skip.push(scr); scr.userData.noCheck = true; }
  for (let z = Z0 + 1; z < Z1; z += 3) { const l = k.box(0.5, 0.06, 1.6, M.lamp, 0, HH - 0.12, z, { r: 0, cast: false }); l.userData.noCheck = true; skip.push(l); }
  { const L = new T.PointLight('#f4faff', 20, 18, 1.2); L.position.set(0, 3, 0); L.userData.k = 20; root.add(L); lamps.push(L); }
  mergeStatic(T, root);
  const marks = { bike: V(0, 0.12, 0), desk: V(DX, 0.78, 0.2), sci: [V(DX - 0.65, 0, -0.5), V(DX - 0.65, 0, 1.0)], rake: V(0, 1.25, -2.2), fan: V(0, HH / 2, Z0 + 0.2) };
  const update = (t) => { fanG.userData.blades.rotation.z = -t * 9; };
  Object.assign(root.userData, { kind: 'windLab', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, marks, update });
  return root; }

// a small hotel room in Norway: bed against the +x wall (head at -z), a bedside table with a digital clock, a window at -z with curtains
const LIGHT_NIGHT = { tone: { lit: [0.95, 1.0, 1.35], shade: [0.3, 0.34, 0.6], lift: [0.03, 0.03, 0.07], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.3 }, head: [0.85, 0.88, 1.0],
  env: { hemi: ['#8a9ad8', '#2a2a44', 0.9], sun: ['#9ab0ff', 1.4], fill: 0.3, lamps: 0.6, envI: 0.2, fog: ['#1a2040', 10, 60], exp: 1.0 } };
const LIGHT_MORN = { tone: { lit: [1.55, 1.3, 0.98], shade: [0.5, 0.46, 0.62], lift: [0.03, 0.025, 0.04], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.3 }, head: [1, 0.94, 0.86],
  env: { hemi: ['#fff0d8', '#6a5a50', 1.25], sun: ['#ffe0a8', 2.8], fill: 0.4, lamps: 0.2, envI: 0.3, fog: ['#e8d8c0', 10, 60], exp: 1.0 } };
export function hotelRoom(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'hotelRoom'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = JSON.parse(JSON.stringify(LIGHT_NIGHT)), sunDir = V(-0.3, 0.6, -0.75).normalize(), WX = 1.8, WZ = 2.0, H = 2.5, wall = S({ map: plasterTex(T, '#dfe6ee', 6).map, roughness: 0.9 });
  k.box(2 * WX, 0.05, 2 * WZ, S({ color: '#6a7a8a', roughness: 0.95 }), 0, -0.025, 0, { r: 0 }); k.box(2 * WX, 0.05, 2 * WZ, wall, 0, H, 0, { r: 0 });
  k.box(0.1, H, 2 * WZ, wall, WX, H / 2, 0, { r: 0 }); k.box(0.1, H, 2 * WZ, wall, -WX, H / 2, 0, { r: 0 }); k.box(2 * WX, H, 0.1, wall, 0, H / 2, WZ, { r: 0 });
  k.box(2 * WX, 0.9, 0.1, wall, 0, 0.45, -WZ, { r: 0 }); k.box(2 * WX, 0.4, 0.1, wall, 0, H - 0.2, -WZ, { r: 0 }); for (const x of [-WX + 0.4, WX - 0.4]) k.box(0.8, H, 0.1, wall, x, H / 2, -WZ, { r: 0 });
  const winM = new T.MeshBasicMaterial({ color: '#2a3a70' }); const win = new T.Mesh(new T.PlaneGeometry(2 * WX - 1.6, H - 1.3), winM); win.position.set(0, 0.9 + (H - 1.3) / 2, -WZ - 0.06); root.add(win); skip.push(win); win.userData.noCheck = true;
  for (const sd of [-1, 1]) k.box(0.5, H - 0.6, 0.06, S({ color: '#e8c880', roughness: 0.95 }), sd * (WX - 0.95), (H - 0.3) / 2 + 0.15, -WZ + 0.12, { r: 0.02 });
  // bed: head against -z... long axis along z on the +x side
  const BX = WX - 0.85; k.box(1.5, 0.3, 2.05, S({ color: '#7a5a3a', roughness: 0.6 }), BX, 0.2, 0.15); k.box(1.46, 0.2, 2.0, S({ color: '#f4f4f0', roughness: 0.9 }), BX, 0.45, 0.15);
  k.box(1.5, 0.95, 0.08, S({ color: '#7a5a3a', roughness: 0.6 }), BX, 0.6, -0.9); for (const x of [-0.4, 0.4]) k.box(0.6, 0.14, 0.38, S({ color: '#ffffff', roughness: 0.9 }), BX + x, 0.62, -0.62, { r: 0.06 });
  const duvet = k.box(1.48, 0.08, 1.35, S({ color: '#3a6ab8', roughness: 0.95 }), BX, 0.58, 0.45, { r: 0.03 });
  // bedside table with a digital clock (canvas face: HH:MM)
  const NX = -WX + 0.75 + 0.0, NZ = -0.75; const ntx = BX - 1.05; k.box(0.45, 0.5, 0.4, S({ color: '#7a5a3a', roughness: 0.6 }), ntx, 0.25, NZ);
  const ctex = canvasTex(T, 256, 128); const clk = new T.Group(); clk.position.set(ntx, 0.5, NZ); root.add(clk); { const kk = makeKit(T, clk); kk.box(0.2, 0.09, 0.08, M.black, 0, 0.045, 0, { p: clk, r: 0.01 });
    const f = new T.Mesh(new T.PlaneGeometry(0.17, 0.065), new T.MeshBasicMaterial({ map: ctex, toneMapped: false })); f.position.set(0, 0.046, 0.0405); clk.add(f); skip.push(f); f.userData.noCheck = true; }
  let ck = ''; const clock = { group: clk, set: (h, m) => { const s2 = String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor(m)).padStart(2, '0'); if (s2 === ck) return; ck = s2; const x = ctex.userData.ctx; x.fillStyle = '#100808'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#ff3a2a'; x.font = FONT(96); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s2, 128, 68); ctex.needsUpdate = true; } }; clock.set(23, 58);
  const lampL = new T.PointLight('#ffc880', 2, 5, 1.6); lampL.position.set(ntx, 1.0, NZ); lampL.userData.k = 2; root.add(lampL); lamps.push(lampL);
  k.lathe([[0.05, 0], [0.12, 0.18], [0.0, 0.18]], S({ color: '#f0e0c0', roughness: 0.8, side: T.DoubleSide }), ntx - 0.12, 0.72, NZ - 0.08, { seg: 16 }); k.cyl(0.01, 0.01, 0.22, M.chrome, ntx - 0.12, 0.61, NZ - 0.08, { seg: 6 });
  // a holdall with a bike wheel leaning on the wall
  k.box(0.6, 0.3, 0.3, S({ color: '#2a2a32', roughness: 0.8 }), -1.0, 0.15, 1.4, { r: 0.08 });
  mergeStatic(T, root);
  const marks = { bedEdge: V(BX - 0.62, 0, 0.1), clock: V(ntx, 0.55, NZ), window: V(0, 1.5, -WZ) };
  const morning = (kk) => { const a = LIGHT_NIGHT, b = LIGHT_MORN, L = (x, y) => x.map((v, i) => lerp(v, y[i], kk)), C = (x, y) => '#' + new T.Color(x).lerp(new T.Color(y), kk).getHexString();
    light.tone = { ...a.tone, lit: L(a.tone.lit, b.tone.lit), shade: L(a.tone.shade, b.tone.shade), lift: L(a.tone.lift, b.tone.lift) }; light.head = L(a.head, b.head);
    light.env = { hemi: [C(a.env.hemi[0], b.env.hemi[0]), C(a.env.hemi[1], b.env.hemi[1]), lerp(a.env.hemi[2], b.env.hemi[2], kk)], sun: [C(a.env.sun[0], b.env.sun[0]), lerp(a.env.sun[1], b.env.sun[1], kk)], fill: lerp(a.env.fill, b.env.fill, kk), lamps: lerp(a.env.lamps, b.env.lamps, kk), envI: lerp(a.env.envI, b.env.envI, kk), fog: [C(a.env.fog[0], b.env.fog[0]), 10, 60], exp: 1.0 };
    winM.color.set(C('#2a3a70', '#ffe6b8')); root.userData.light = light; };
  morning(0);
  Object.assign(root.userData, { kind: 'hotelRoom', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, marks, clock, morning, duvet, update: () => {} });
  return root; }
