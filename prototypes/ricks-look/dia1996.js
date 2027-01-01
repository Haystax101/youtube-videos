// READY: stadium subBoard ball office phoneBox kit footPose   (also: PEOPLE castSpec loadCast person phone card photo contract pen stopwatch notes
//   rain earAt KITS)
// Ep 059 "The worst Premier League player ever got in with one phone call" (1996), part A sets, props and cast.
// Generic, NOT likenesses; NO real crests, sponsors, club or league marks: invented words only. 1 unit = 1 m, y up. Every update is a
// pure function of its arguments (frames render out of order on the runners).
//
//   import * as D from '../../prototypes/ricks-look/dia1996.js';      (shots_a.js registers it on X.P059.D)
// ---- SETS ----
//   D.stadium(T, o)  OUTDOOR. A 1990s English ground: pitch 105 x 68 centred on the origin, LENGTH ALONG X (goals at x = +-52.5),
//     touchlines at z = +-34; mown bands across the pitch; four roofed stands with pillars and an instanced crowd (shader-animated:
//     update(t, s) with s.crowd = { cheer 0..1, stand 0..1 } or fn(t)); the +x end is the away end (white / yellow / blue fans).
//     Main stand on +z with two dugouts (x = -9 / +9) and the fourth official's spot (x = 0, z = 35.3). Four corner floodlight pylons.
//     G.userData: score ({ set({ home, away, min }) }: board on the -x end roof, faces +x), goals [2] (x = -52.5, +52.5), crowd [4],
//       update(t, s).
//     marks: centre, fourth (fourth official, faces -z), dugout [2] (bench front), tunnel (x = -3, z = 37.4: players come on here),
//       scout (a spot near the halfway line on the -z touchline for the scouts' shot).
//   D.office(T, o) INDOOR (rainy daylight). The manager's office at the training ground PLUS the training pitch outside its window.
//     Room x -2.4..2.4, z -2.2..2.4, y 0..2.7. Window in the back wall (z = -2.2, x -1.9..0.1, y 0.9..2.25). Desk centred (-0.9, 0, -1.15)
//     (top y 0.79), manager's chair behind it (sits facing +z, mark chair), visitor's chair in front (sits facing -z, mark visitor).
//     The phone (D.phone) on the desk: userData.phone. A tactics board on the +x wall (faces -x): userData.board, its magnets
//     userData.magnets (only ONE striker magnet, two empty dashed striker spots). Fax, filing cabinet, trophy shelf, lamp, mug, coat
//     stand. Outside: a brick wall, the training pitch (z < -3), a goal, cones, a bench with an untouched stopwatch (mark bench), rain.
//     marks: chair, visitor, boardStand (manager standing at the board), boardC (board centre), deskPhone, outside (camera spot outside
//       the window), windowC, bench, stopwatch, contract (desk spot in front of the visitor), photo (desk spot), door.
//     userData.rain (rain volume), update(t).
//   D.phoneBox(T, o) INDOOR (night street, rain). A red phone box at the origin, door facing +z, on a pavement; road along x at z > 1.5;
//     a brick terrace behind (z = -3), a street lamp (x = 2.2, z = 1.1) and the box's own lamp. userData.box (the box group),
//     userData.handset (wall phone receiver group: userData.handset.userData.cradle() / .hold(worldPos, worldQuat)), update(t).
//     marks: caller (stands inside, faces -x toward the phone on the -x wall), hook (handset rest), walkFrom (just outside the door),
//       walkTo (12 m down the pavement into the dark, -x).
// ---- PROPS ----
//   D.ball(T)                   a white 1990s ball (r 0.11) with dark panels. userData.roll(dist, dir) spins it as it rolls.
//   D.subBoard(T)               the fourth official's LED board: userData.set({ off, on, k }) (k 0..1 LEDs lit; red OFF number on top,
//                               green ON number below). Origin at the handle bottom, face +z.  userData.grips: [l, r] local hand spots.
//   D.phone(T, o)               a chunky 1990s desk phone (curly cord): userData.receiver (group), userData.ring(t, on) rattles it,
//                               userData.lift(worldPos, worldQuat | null) puts the receiver there (null: back on the cradle); the cord follows.
//   D.card(T, text, o)          a flat caption card (canvas) with ink outline: userData.set(text), userData.pop(k).
//   D.photo(T)                  a player's photo card ("A. DIA") with a gold star: userData.star(k).
//   D.contract(T)               a contract sheet: userData.sign(k) writes the signature (0..1), userData.tear(k) (split for part B).
//   D.pen(T)                    a ballpoint pen, origin at the tip, along +y.
//   D.stopwatch(T)              a 1990s stopwatch (origin at its back centre, face +z).
//   D.notes(T, n)               falling banknotes (invented design): userData.set(t, k, pathFn(i, t) -> [x, y, z, spin]).
//   D.rain(T, o)                a rain volume (shader animated): userData.set(t).
// ---- CAST ----
//   D.PEOPLE role -> Rocketbox model. dia (Business_Male_05 in the kit, home #33), manager (Male_Adult_03, 90s suit jacket), star (Male_Adult_06,
//     home #7), mate [3] (home), leeds [3] (all white), ref (black), fourth (Business_Male_03, own suit), caller (Delivery_Male_01,
//     tinted to a silhouette), scout [2] (a suit, a cap and hoodie), keeper [2].  D.loadCast(T, P3, roles), D.person(T, makeSticky, P3, role, o)
//     (o.i index, o.kit / o.number override). Kits are painted by D.kit(T, person, side, number) (side 'home' | 'away' | 'ref' |
//     'keeper' | 'keeperAway'): red / white stripes and black shorts for home, all white away; numbers on the back.
//   D.footPose(c, t, mode, o)   football moves for a 3D person (people3d), re-applied after the page's setLight re-solve:
//     'run' / 'jog' / 'walk' (o.a, o.b world points, o.t0, o.t1: runs a -> b over [t0, t1]), 'kick' / 'miss' (o.k 0..1 swing phase, o.p, o.ry;
//     miss over-swings and stumbles back), 'limp' (walk a -> b, hand on the thigh), 'down' (crouched clutching the shin), 'celebrate'
//     (arms up), 'stand' (idle). Common: o.cam, o.expr, o.look (look3d), o.k2cam.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as A from './assets.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const INK = '#17121c';
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.ctx = x; t.userData.canvas = c; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
const put = async (root, name, x, y, z, ry = 0, o = {}) => { try { const m = await A.loadModel(name, { fallback: false, ...o }); if (m) { m.position.set(x, y, z); m.rotation.y = ry; m.userData.keep = !!o.keep; if (o.s) m.scale.setScalar(o.s); root.add(m); m.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return m; } } catch (e) { /* model missing: skip */ } return null; };

function mats(T) { T0 = T; return cache(T, 'mD', () => ({
  white: S({ color: '#f4f4ef', roughness: 0.45 }), black: S({ color: '#16161a', roughness: 0.5 }), dark: S({ color: '#26262c', roughness: 0.6 }), steel: S({ color: '#b8c0c8', roughness: 0.3, metalness: 0.7 }),
  concrete: S({ color: '#a7a9ac', roughness: 0.9 }), conDark: S({ color: '#6e7074', roughness: 0.9 }), roof: S({ color: '#4a5060', roughness: 0.7 }), roofU: S({ color: '#d9dde2', roughness: 0.7 }),
  red: S({ color: '#d8261c', roughness: 0.5 }), seatR: S({ color: '#c8201a', roughness: 0.55 }), seatW: S({ color: '#ece8e0', roughness: 0.55 }), blue: S({ color: '#2457c8', roughness: 0.5 }),
  lamp: new T.MeshBasicMaterial({ color: '#fffbea' }), glass: new T.MeshStandardMaterial({ color: '#cfe4f2', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }),
  paper: S({ color: '#fbfaf4', roughness: 0.9 }), wood: S({ color: '#8a5a34', roughness: 0.65 }), woodL: S({ color: '#b98a5a', roughness: 0.6 }), brick: S({ color: '#9a4a36', roughness: 0.9 }),
  grassL: S({ color: '#63b04a', roughness: 0.92 }), grassD: S({ color: '#4c9a3a', roughness: 0.92 }), line: S({ color: '#f6f6f0', roughness: 0.8 }), gold: S({ color: '#ffc632', roughness: 0.25, metalness: 0.6 }),
  plastic: S({ color: '#2a2a30', roughness: 0.35 }), cream: S({ color: '#e8e0cc', roughness: 0.45 }), rubber: S({ color: '#1a1a1c', roughness: 0.85 }), yellow: S({ color: '#ffd23a', roughness: 0.5 }),
})); }
export const kitOf = (T, root) => makeKit(T, root);

// ================================================================ CROWD ================================================================
// one InstancedMesh per stand: a seated fan (coat, scarf, head, two arms) animated in the vertex shader from uT / uCheer / uStand, so
// the CPU does nothing per frame (people3d steady re-poses every shot 16 times a frame).
function fanGeometry(T) { return cache(T, 'fanGeo', () => {
  const parts = [], add = (g, part) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count; g.setAttribute('aPart', new T.Float32BufferAttribute(new Float32Array(n).fill(part), 1)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'aPart'].includes(k)) g.deleteAttribute(k); parts.push(g); };
  const body = new T.BoxGeometry(0.42, 0.56, 0.28); body.translate(0, 0.57, 0); add(body, 0);
  const head = new T.IcosahedronGeometry(0.115, 1); head.translate(0, 1.0, 0.01); add(head, 1);
  for (const sd of [1, -1]) { const a = new T.BoxGeometry(0.1, 0.46, 0.1); a.translate(sd * 0.25, 0.8 - 0.23, 0.02); add(a, sd > 0 ? 2 : 3); }
  const sc = new T.BoxGeometry(0.3, 0.09, 0.3); sc.translate(0, 0.86, 0.0); add(sc, 4);
  const tail = new T.BoxGeometry(0.08, 0.26, 0.03); tail.translate(0.08, 0.7, 0.15); add(tail, 4);
  let n = 0; parts.forEach(g => (n += g.attributes.position.count)); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), prt = new Float32Array(n); let o = 0;
  for (const g of parts) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); prt.set(g.attributes.aPart.array, o); o += g.attributes.position.count; }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('aPart', new T.BufferAttribute(prt, 1)); return G; }); }
function crowd(T, seats, pal) { const n = seats.length, geo = fanGeometry(T).clone();
  const c0 = new Float32Array(n * 3), c1 = new Float32Array(n * 3), sk = new Float32Array(n * 3), hh = new Float32Array(n * 4), C = new T.Color();
  const skins = ['#f2d0b4', '#e0b090', '#c08a60', '#8a5a3a', '#f6dcc4', '#e8c0a0'];
  seats.forEach((s, i) => { const r = hash(i + s.x * 0.13, 3 + s.z * 0.07); C.set(pal.coats[Math.floor(r * pal.coats.length)]); c0.set([C.r, C.g, C.b], i * 3);
    C.set(pal.scarf[Math.floor(hash(i, 7 + s.y) * pal.scarf.length)]); c1.set([C.r, C.g, C.b], i * 3); C.set(skins[Math.floor(hash(i, 5) * skins.length)]); sk.set([C.r, C.g, C.b], i * 3);
    hh.set([hash(i, 19), hash(i, 11), hash(i, 13), hash(i, 17)], i * 4); });
  geo.setAttribute('aC0', new T.InstancedBufferAttribute(c0, 3)); geo.setAttribute('aC1', new T.InstancedBufferAttribute(c1, 3)); geo.setAttribute('aSk', new T.InstancedBufferAttribute(sk, 3)); geo.setAttribute('aH', new T.InstancedBufferAttribute(hh, 4));
  const U = { uT: { value: 0 }, uCheer: { value: 0.15 }, uStand: { value: 0 } };
  const mat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });
  mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute float aPart; attribute vec3 aC0; attribute vec3 aC1; attribute vec3 aSk; attribute vec4 aH; uniform float uT; uniform float uCheer; uniform float uStand; varying vec3 vFanC;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3( position );
{ float ch = step( aH.y, uCheer ), st = ch * step( aH.z, 0.35 + 0.65 * uStand ), f = 0.8 + 0.5 * aH.w, ph = aH.x * 6.2832;
  float bob = ch > 0.5 ? max( 0.0, sin( uT * 5.2 * f + ph ) ) * 0.07 : sin( uT * 1.3 * f + ph ) * 0.012;
  if ( aPart > 1.5 && aPart < 3.5 ) { float sd = aPart < 2.5 ? 1.0 : -1.0; float up = ch > 0.5 ? 2.55 + 0.35 * sin( uT * 5.6 * f + ph + sd ) : 0.12 + 0.05 * sin( uT + ph );
    vec3 pv = vec3( sd * 0.25, 0.8, 0.0 ); vec3 q = transformed - pv; float c = cos( -up ), s = sin( -up ); q = vec3( q.x, q.y * c - q.z * s, q.y * s + q.z * c );
    float a = sd * ( ch > 0.5 ? 0.3 : 0.1 ); float c2 = cos( a ), s2 = sin( a ); q = vec3( q.x * c2 - q.y * s2, q.x * s2 + q.y * c2, q.z ); transformed = pv + q; }
  transformed.y += bob + st * 0.45; float yw = sin( uT * 0.6 + ph ) * 0.18; transformed = vec3( transformed.x * cos( yw ) + transformed.z * sin( yw ), transformed.y, -transformed.x * sin( yw ) + transformed.z * cos( yw ) );
  vFanC = aPart > 0.5 && aPart < 1.5 ? aSk : aPart > 3.5 ? aC1 : aC0; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFanC;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vFanC;'); };
  mat.customProgramCacheKey = () => 'fan059';
  const m = new T.InstancedMesh(geo, mat, n); const M4 = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), Sc = new T.Vector3(1, 1, 1), Y = new T.Vector3(0, 1, 0);
  seats.forEach((s, i) => { const sz = 0.92 + 0.16 * hash(i, 23); M4.compose(P.set(s.x, s.y, s.z), Q.setFromAxisAngle(Y, s.ry ?? (hash(i, 29) - 0.5) * 0.3), Sc.set(sz, sz, sz)); m.setMatrixAt(i, M4); });
  m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.userData.noCheck = m.userData.noFit = m.userData.keep = true; m.userData.inkClass = 'hidden'; m.raycast = () => {};
  m.userData.set = (t, q = {}) => { U.uT.value = t; U.uCheer.value = q.cheer ?? 0.15; U.uStand.value = q.stand ?? 0; }; m.name = 'crowd'; return m; }

// ================================================================ STADIUM ================================================================
function grassTex(T, base, seed) { const t = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const r = K.rng(seed);
  for (let i = 0; i < 9000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(20,60,10,${0.05 + r() * 0.08})` : `rgba(230,255,190,${0.04 + r() * 0.06})`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 3 + r() * 6); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 1); return t; }
function adTex(T, words) { return canvasTex(T, 2048, 128, (x, w, h) => { let xx = 0; let i = 0; const cols = [['#1f58d6', '#fff'], ['#ffd23a', '#17121c'], ['#f4f4ef', '#d8261c'], ['#17121c', '#ffd23a'], ['#d8261c', '#fff'], ['#2f8a4a', '#fff']];
  while (xx < w) { const [bg, fg] = cols[i % cols.length], wd = words[i % words.length], pw = 340 + 60 * (i % 3); x.fillStyle = bg; x.fillRect(xx, 0, pw, h); x.fillStyle = fg; x.font = FONT(72); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(wd, xx + pw / 2, h / 2 + 4, pw - 30); xx += pw; i++; } }); }
const SB_W = 1024, SB_H = 320;
function scoreFace(T) { const tex = canvasTex(T, SB_W, SB_H); let key = '';
  const set = (st = {}) => { const k = JSON.stringify(st); if (k === key) return; key = k; const x = tex.userData.ctx; x.fillStyle = '#0a0c12'; x.fillRect(0, 0, SB_W, SB_H); x.strokeStyle = '#3a3f4a'; x.lineWidth = 10; x.strokeRect(5, 5, SB_W - 10, SB_H - 10);
    x.textBaseline = 'middle'; x.font = FONT(84); x.textAlign = 'left'; x.fillStyle = '#ffd23a'; x.fillText(st.homeName ?? 'HOME', 40, 110); x.textAlign = 'right'; x.fillText(st.awayName ?? 'AWAY', SB_W - 40, 110);
    x.textAlign = 'center'; x.font = FONT(150); x.fillStyle = '#ffffff'; x.fillText(`${st.home ?? 0} - ${st.away ?? 0}`, SB_W / 2, 120); if (st.min != null) { x.font = FONT(70); x.fillStyle = '#7dff9a'; x.fillText(`${st.min} MIN`, SB_W / 2, 250); }
    tex.needsUpdate = true; }; set({}); return { tex, set }; }
function netTex(T) { return cache(T, 'netTex', () => { const t = canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(250,250,248,1)'; x.lineWidth = 4.5;
  for (let i = 0; i <= w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j <= h; j += 16) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); }
// a goal at the origin, mouth facing +x (posts at z = +-3.66, bar at 2.44), net 2 m deep behind (-x). Net: a blended, mipmapped canvas
// texture with fat strings (no alpha test: thin alpha-tested nets shimmer and trip qa vanish).
function goal(T, M) { const g = new T.Group(); g.name = 'goal'; const k = makeKit(T, g), R = 0.06, H = 2.44, Wd = 3.66, D = 2.0;
  k.cyl(R, R, H, M.white, 0, H / 2, Wd); k.cyl(R, R, H, M.white, 0, H / 2, -Wd); k.cyl(R, R, 2 * Wd + 2 * R, M.white, 0, H, 0, { rot: [Math.PI / 2, 0, 0] });
  for (const sz of [1, -1]) { k.cyl(0.025, 0.025, H, M.steel, -D, H / 2 - 0.1, sz * Wd, { s: [1, 0.92, 1] }); k.tube([[0, H, sz * Wd], [-D * 0.55, H - 0.05, sz * Wd], [-D, H * 0.86, sz * Wd]], 0.022, M.steel); k.cyl(0.02, 0.02, D, M.steel, -D / 2, 0.02, sz * Wd, { rot: [0, 0, Math.PI / 2] }); }
  const tx = netTex(T), nm = (rx, ry) => { const t = tx.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.9, side: T.DoubleSide, alphaTest: 0 }); };
  const pl = (w, h, mat, x, y, z, rot) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(...rot); m.castShadow = false; m.receiveShadow = false; m.userData.noCheck = true; m.userData.noFit = true; m.renderOrder = 2; g.add(m); return m; };
  pl(2 * Wd, H * 0.9, nm(2 * Wd / 0.12, H * 0.9 / 0.12), -D, H * 0.45, 0, [0, Math.PI / 2, 0]);
  pl(D, 2 * Wd, nm(D / 0.12, 2 * Wd / 0.12), -D / 2, H - 0.12, 0, [Math.PI / 2, 0, 0.0]).rotation.set(-Math.PI / 2 + 0.07, 0, 0);
  for (const sz of [1, -1]) pl(D, H, nm(D / 0.12, H / 0.12), -D / 2, H / 2, sz * Wd, [0, 0, 0]);
  return g; }
function pylon(T, M, k, x, z, ry) { const g = k.group(x, 0, z, ry); const kk = makeKit(T, g); const H = 36;
  kk.box(1.6, H, 1.6, M.steel, 0, H / 2, 0, { r: 0.02 }); for (let y = 3; y < H; y += 3) kk.box(1.9, 0.18, 1.9, M.steel, 0, y, 0, { r: 0.01 });
  const head = kk.group(0, H + 2.2, 0.6, 0); head.rotation.x = 0.45; const hk = makeKit(T, head); hk.box(7.2, 4.6, 0.5, M.dark, 0, 0, 0);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const d = hk.cyl(0.42, 0.42, 0.08, M.lamp, -2.9 + i * 1.16, -1.65 + j * 1.1, 0.27, { rot: [Math.PI / 2, 0, 0], seg: 14 }); d.castShadow = false; d.userData.inkClass = 'hidden'; }
  return g; }
// a stand along a pitch side. The stand's local frame: +z toward the pitch, rows rise toward -z. len: along x. Returns { group, seats }.
function stand(T, M, k, o) { const g = k.group(o.x, 0, o.z, o.ry); const kk = makeKit(T, g); const rows = o.rows ?? 22, len = o.len, depth = 0.8, rise = 0.42, h0 = 1.15, seats = [];
  // terrace steps (merged): concrete treads with a red seat strip on each riser
  for (let r = 0; r < rows; r++) { const y = h0 + r * rise, zz = -r * depth; kk.box(len, y, depth, r % 2 ? M.concrete : M.conDark, 0, y / 2, zz - depth / 2, { r: 0, cast: false });
    kk.box(len, 0.32, 0.08, o.seat || M.seatR, 0, y + 0.16, zz - depth + 0.12, { r: 0, cast: false }); }
  const top = h0 + rows * rise, back = -rows * depth;
  kk.box(len + 1, top + 3.5, 0.5, M.conDark, 0, (top + 3.5) / 2, back - 0.3, { r: 0 });                          // back wall
  for (const sx of [-1, 1]) kk.box(0.5, top + 3.5, rows * depth + 0.8, M.conDark, sx * (len / 2 + 0.25), (top + 3.5) / 2, back / 2, { r: 0 });   // end walls
  kk.box(len + 1, 1.0, 0.35, M.white, 0, h0 - 0.5, 0.18, { r: 0 });                                                    // front wall
  // roof: a sloping sheet on pillars at the front, a fascia with invented words
  const ry = top + 4.2, rf = kk.box(len + 2, 0.35, rows * depth + 4, M.roof, 0, ry, back / 2 + 1.6, { r: 0 }); rf.rotation.x = -0.05;
  for (let x = -len / 2 + 6; x <= len / 2 - 5; x += 14) kk.cyl(0.18, 0.18, ry, M.white, x, ry / 2, 1.2, { seg: 10 });
  if (o.fascia) { const ft = canvasTex(T, 2048, 128, (x, w, h) => { x.fillStyle = '#f4f4ef'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8261c'; x.font = FONT(84); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.fascia, w / 2, h / 2 + 4); });
    const fm = new T.Mesh(new T.PlaneGeometry(len + 2, 1.6), new T.MeshStandardMaterial({ map: ft, roughness: 0.6 })); fm.position.set(0, ry - 0.6, 3.62); g.add(fm); kk.box(len + 2, 1.7, 0.2, M.white, 0, ry - 0.6, 3.5, { r: 0 }); }
  // the people: one per seat at the chosen fill
  for (let r = 0; r < rows; r++) for (let x = -len / 2 + 0.4; x < len / 2 - 0.3; x += 0.6) { const i = seats.length; if (hash(x * 3.1 + r * 17.3, o.seed || 1) > (o.fill ?? 0.9)) continue;
    const p = new T.Vector3(x + (hash(i, 31) - 0.5) * 0.12, h0 + r * rise + 0.05, -r * depth - 0.45); seats.push(p); }
  return { g, seats, top, back }; }
export function stadium(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'stadium'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const L2 = 52.5, W2 = 34, marks = {}, crowds = [];
  // grass: mown bands across the pitch (light / dark), out to the boards
  { const tl = grassTex(T, '#63b04a', 3), td = grassTex(T, '#4e9c3c', 4); const ml = S({ map: tl, roughness: 0.93 }), md = S({ map: td, roughness: 0.93 }); const band = 105 / 18;
    for (let i = -11; i < 11; i++) { const x0 = i * band, w = band; const g = new T.PlaneGeometry(w, 84, 1, 1); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, (x0 + uv.getX(j) * w) / 4, uv.getY(j) * 84 / 4);
      const m = new T.Mesh(g, (i & 1) ? ml : md); m.position.set(x0 + w / 2, 0, 0); m.receiveShadow = true; m.name = 'grass'; m.userData.noCheck = true; root.add(m); } }
  // white lines (raised a few mm, no ink)
  { const lw = 0.12, ln = (x, z, w, d) => { const m = k.box(w, 0.01, d, M.line, x, 0.006, z, { r: 0, cast: false, ink: 'none' }); m.userData.noCheck = true; };
    ln(0, W2, 2 * L2 + lw, lw); ln(0, -W2, 2 * L2 + lw, lw); ln(L2, 0, lw, 2 * W2); ln(-L2, 0, lw, 2 * W2); ln(0, 0, lw, 2 * W2);
    for (const s of [1, -1]) { ln(s * (L2 - 16.5), 0, lw, 40.3); ln(s * (L2 - 8.25), 20.15, 16.5, lw); ln(s * (L2 - 8.25), -20.15, 16.5, lw); ln(s * (L2 - 5.5), 0, lw, 18.3); ln(s * (L2 - 2.75), 9.15, 5.5, lw); ln(s * (L2 - 2.75), -9.15, 5.5, lw); }
    const ring = (x, r, a0 = 0, a1 = TAU) => { const g = new T.RingGeometry(r - lw / 2, r + lw / 2, 96, 1, a0, a1 - a0); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, M.line); m.position.set(x, 0.007, 0); m.receiveShadow = true; m.userData.noCheck = true; root.add(m); };
    ring(0, 9.15); ring(0, 0.2); for (const s of [1, -1]) { ring(s * (L2 - 11), 0.2); const a = Math.acos(5.5 / 9.15); ring(s * (L2 - 11), 9.15, s > 0 ? Math.PI - a : -a, s > 0 ? Math.PI + a : a); } }
  // goals
  const goals = [-1, 1].map(s => { const g = goal(T, M); g.position.set(s * L2, 0, 0); g.rotation.y = s > 0 ? Math.PI : 0; root.add(g); return g; });
  // advertising boards (invented words)
  { const words = ['KESWICK TYRES', 'NORVAN', 'PELLOW PIES', 'GALE FIZZ', 'BRAMBLE BANK', 'OAKFIELD VANS', 'SUNDOWN', 'FERNWAY'];
    const tx = adTex(T, words), mk = (len, x, z, ry, off = 0) => { const t = tx.clone(); t.repeat.set(len / 24, 1); t.offset.x = off; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; const g = k.group(x, 0, z, ry); const kk = makeKit(T, g);
      kk.box(len, 0.9, 0.12, M.dark, 0, 0.45, -0.07, { r: 0 }); const m = new T.Mesh(new T.PlaneGeometry(len, 0.86), new T.MeshStandardMaterial({ map: t, roughness: 0.5 })); m.position.set(0, 0.45, 0.0); g.add(m); };
    mk(44, -33, 36.6, Math.PI, 0.1); mk(44, 33, 36.6, Math.PI, 0.4); mk(110, 0, -36.6, 0, 0.7); mk(70, -56.5, 0, Math.PI / 2, 0.2); mk(70, 56.5, 0, -Math.PI / 2, 0.55); }
  // stands: main (+z, faces -z), opposite (-z), ends (-x home end, +x away end)
  const HOMEPAL = { coats: ['#d8261c', '#d8261c', '#f4f4ef', '#1e1e28', '#2a2f45', '#5a5a62', '#8a6a4a', '#d8261c', '#3a3f55'], scarf: ['#d8261c', '#f4f4ef', '#d8261c'] };
  const AWAYPAL = { coats: ['#f4f4ef', '#f4f4ef', '#ffd23a', '#1f3a8a', '#1e1e28', '#5a5a62'], scarf: ['#ffd23a', '#1f3a8a', '#f4f4ef'] };
  const stands = [
    { x: 0, z: 39.3, ry: Math.PI, len: 118, rows: 20, pal: HOMEPAL, seed: 2, fascia: 'NORVAN   SUNDOWN   BRAMBLE BANK' },
    { x: 0, z: -39.3, ry: 0, len: 118, rows: 22, pal: HOMEPAL, seed: 3, fascia: 'KESWICK TYRES        PELLOW PIES        GALE FIZZ' },
    { x: -59, z: 0, ry: Math.PI / 2, len: 74, rows: 18, pal: HOMEPAL, seed: 4 },
    { x: 59, z: 0, ry: -Math.PI / 2, len: 74, rows: 18, pal: AWAYPAL, seed: 5, seat: M.seatW } ];
  for (const so of stands) { const st = stand(T, M, k, so); const cr = crowd(T, st.seats, so.pal); st.g.add(cr); crowds.push(cr); so.top = st.top; }
  // corners: concrete fillers and floodlight pylons
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { k.box(10, 4, 10, M.conDark, sx * 63, 2, sz * 44, { r: 0 }); pylon(T, M, k, sx * 66, sz * 47, Math.atan2(-sx, -sz)); }
  // dugouts on the main side, the fourth official's spot, the tunnel
  for (const dx of [-9, 9]) { const g = k.group(dx, 0, 37.9, Math.PI); const kk = makeKit(T, g); kk.box(5.4, 0.12, 1.6, M.concrete, 0, 0.06, 0, { r: 0 }); kk.box(5.4, 0.45, 0.5, M.blue, 0, 0.42, 0.45, { r: 0.02 });
    kk.box(5.4, 0.55, 0.12, M.blue, 0, 0.92, 0.72, { r: 0.02 }); const sh = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 5.6, 20, 1, true, -Math.PI / 2, Math.PI), M.dark); sh.rotation.z = Math.PI / 2; sh.position.set(0, 1.05, 0.25); sh.scale.set(1, 1, 1); g.add(sh); sh.material.side = T.DoubleSide;
    for (const sx of [-1, 1]) kk.box(0.06, 2.1, 1.6, M.dark, sx * 2.8, 1.05, 0.0, { r: 0 }); }
  k.box(3, 2.6, 2.0, M.dark, -3, 1.3, 38.6, { r: 0 }); k.box(3.4, 0.3, 2.4, M.white, -3, 2.75, 38.4, { r: 0 });
  marks.centre = V(0, 0, 0); marks.fourth = V(0, 0, 35.3); marks.dugout = [V(-9, 0, 36.9), V(9, 0, 36.9)]; marks.tunnel = V(-3, 0, 37.3); marks.scout = V(4, 0, -35.2);
  // the scoreboard on the home end roof, facing +x
  const SBF = scoreFace(T); { const g = k.group(-58.2, stands[2].top + 6.0, 0, Math.PI / 2); const kk = makeKit(T, g); kk.box(13, 4.4, 0.6, M.dark, 0, 0, -0.32, { r: 0 }); const m = new T.Mesh(new T.PlaneGeometry(12.4, 3.9), new T.MeshBasicMaterial({ map: SBF.tex, toneMapped: false })); m.position.z = 0.0; m.userData.inkClass = 'hidden'; g.add(m); kk.box(0.4, 6, 0.4, M.steel, -4, -4.5, -0.6, { r: 0 }); kk.box(0.4, 6, 0.4, M.steel, 4, -4.5, -0.6, { r: 0 }); }
  // houses beyond (tight English ground in a town): simple rows of roofs so wides don't end in void
  { const hm = [S({ color: '#9a5a44' }), S({ color: '#b07a5a' }), S({ color: '#8a8a90' })], rm = S({ color: '#4a4048', roughness: 0.8 });
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, R = 108 + 10 * hash(i, 2), x = Math.cos(a) * R * 1.15, z = Math.sin(a) * R * 0.8, g = k.group(x, 0, z, -a + Math.PI / 2);
      const kk = makeKit(T, g), w = 16 + 8 * hash(i, 4), h = 7 + 4 * hash(i, 5); kk.box(w, h, 8, hm[i % 3], 0, h / 2, 0, { r: 0 }); const rf = kk.box(w + 0.4, 0.3, 6.2, rm, 0, h + 1.4, 1.8, { r: 0 }); rf.rotation.x = 0.55; const rb = kk.box(w + 0.4, 0.3, 6.2, rm, 0, h + 1.4, -1.8, { r: 0 }); rb.rotation.x = -0.55; } }
  mergeStatic(T, root);
  root.userData = { marks, goals, crowd: crowds, score: SBF, L2, W2, cams: {},
    update(t, s) { const q = s && s.crowd ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : {}; crowds.forEach((c, i) => c.userData.set(t, i === 3 ? { cheer: (q.cheer ?? 0.15) * (q.away ?? 1), stand: q.stand } : q)); } };
  return root; }

// ================================================================ PROPS ================================================================
export function ball(T) { const g = new T.Group(); g.name = 'ball'; const geo = new T.SphereGeometry(0.11, 40, 28), dirs = [];
  { const ph = (1 + Math.sqrt(5)) / 2; for (const [a, b] of [[1, ph], [-1, ph], [1, -ph], [-1, -ph]]) { dirs.push([0, a, b], [a, b, 0], [b, 0, a]); } }
  const col = new Float32Array(geo.attributes.position.count * 3), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new T.Vector3(p.getX(i), p.getY(i), p.getZ(i)).normalize(); let best = 0; for (const d of dirs) { const dd = new T.Vector3(...d).normalize(); best = Math.max(best, v.dot(dd)); }
    const dark = best > 0.955; col.set(dark ? [0.03, 0.03, 0.05] : [0.92, 0.92, 0.9], i * 3); }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 })); m.castShadow = true; m.receiveShadow = true; m.position.y = 0.11; g.add(m);
  g.userData.spin = m; g.userData.roll = (dist, dir = 0) => { m.rotation.set(0, 0, 0); m.rotateOnWorldAxis(new T.Vector3(Math.cos(dir), 0, -Math.sin(dir)), dist / 0.11); };   // dir: yaw of travel
  return g; }

const LB_W = 512, LB_H = 384;
export function subBoard(T) { const M = mats(T), g = new T.Group(); g.name = 'subBoard'; const k = makeKit(T, g);
  const tex = canvasTex(T, LB_W, LB_H); let key = '';
  const draw = (st) => { const x = tex.userData.ctx, kk = st.k ?? 1; x.fillStyle = '#07080a'; x.fillRect(0, 0, LB_W, LB_H);
    const led = (txt, y, col, dim) => { x.font = FONT(170); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = dim; x.fillText(txt, LB_W / 2 + 40, y);
      if (kk > 0.02) { x.globalAlpha = kk; x.shadowColor = col; x.shadowBlur = 24; x.fillStyle = col; x.fillText(txt, LB_W / 2 + 40, y); x.shadowBlur = 0; x.globalAlpha = 1; }
      // dot matrix grille
      x.fillStyle = 'rgba(0,0,0,.55)'; for (let i = 0; i < LB_W; i += 8) x.fillRect(i, y - 95, 2, 190); for (let j = y - 95; j < y + 95; j += 8) x.fillRect(0, j, LB_W, 2); };
    led(String(st.off ?? ''), 100, '#ff3b30', '#2a0c0a'); led(String(st.on ?? ''), 290, '#3bff6a', '#0a2a12');
    // arrows: red down / green up
    const arr = (y, up, col) => { x.save(); x.globalAlpha = 0.25 + 0.75 * kk; x.fillStyle = col; x.beginPath(); const cx = 70; if (up) { x.moveTo(cx, y - 50); x.lineTo(cx + 40, y + 10); x.lineTo(cx - 40, y + 10); } else { x.moveTo(cx, y + 50); x.lineTo(cx + 40, y - 10); x.lineTo(cx - 40, y - 10); } x.fill(); x.fillRect(cx - 14, up ? y + 8 : y - 48, 28, 40); x.restore(); };
    arr(100, false, '#ff3b30'); arr(290, true, '#3bff6a'); tex.needsUpdate = true; };
  const set = (st = {}) => { const s2 = { off: st.off ?? 7, on: st.on ?? 33, k: Math.round((st.k ?? 1) * 20) / 20 }, kk = JSON.stringify(s2); if (kk === key) return; key = kk; draw(s2); };
  k.box(0.66, 0.52, 0.07, M.black, 0, 0.62, 0, { r: 0.015 }); k.cyl(0.022, 0.022, 0.42, M.dark, 0, 0.2, 0, { seg: 10 });
  for (const sz of [1, -1]) { const f = new T.Mesh(new T.PlaneGeometry(0.6, 0.45), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); f.position.set(0, 0.62, sz * 0.037); if (sz < 0) f.rotation.y = Math.PI; f.userData.inkClass = 'hidden'; f.userData.noCheck = true; g.add(f); }
  g.userData.set = set; g.userData.grips = [new T.Vector3(-0.31, 0.62, 0), new T.Vector3(0.31, 0.62, 0)]; set({}); noChk(g); return g; }

// a flat card with text (canvas) on an inked plate; userData.pop(k) scales it in with a small overshoot
export function card(T, text = '', o = {}) { const W = o.w ?? 1024, H = o.h ?? 300, tex = canvasTex(T, W, H); let key = '';
  const set = (s) => { if (s === key) return; key = s; const x = tex.userData.ctx; x.clearRect(0, 0, W, H); const r = 46; x.fillStyle = o.bg ?? '#ffd23a'; x.strokeStyle = INK; x.lineWidth = 18;
    x.beginPath(); x.roundRect(12, 12, W - 24, H - 24, r); x.fill(); x.stroke(); x.fillStyle = o.fg ?? INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(o.px ?? 120);
    const parts = String(s).split('|'); parts.forEach((p, i) => x.fillText(p, W / 2, H / 2 + (i - (parts.length - 1) / 2) * (o.px ?? 120) * 1.05 + 6, W - 70)); tex.needsUpdate = true; };
  set(text); const m = new T.Mesh(new T.PlaneGeometry((o.size ?? 1) * W / H, o.size ?? 1), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  m.userData.inkClass = 'hidden'; m.renderOrder = 5; const g = new T.Group(); g.add(m); g.name = 'card'; noChk(g);
  g.userData.set = set; g.userData.pop = (k) => { const s = k <= 0 ? 0.0001 : k < 1 ? k * (1 + 0.3 * Math.sin(k * Math.PI)) : 1; m.scale.setScalar(s); m.visible = k > 0; }; return g; }

// a photo card of the new player (a drawn portrait in the striped shirt, a name strip), and a gold star that pops on it
export function photo(T) { const M = mats(T), g = new T.Group(); g.name = 'photo'; const k = makeKit(T, g);
  const tex = canvasTex(T, 512, 640, (x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); const gr = x.createLinearGradient(0, 30, 0, 500); gr.addColorStop(0, '#6fa8e8'); gr.addColorStop(1, '#2457c8'); x.fillStyle = gr; x.fillRect(30, 30, w - 60, 470);
    x.save(); x.beginPath(); x.rect(30, 30, w - 60, 470); x.clip();
    // shoulders in red / white stripes
    x.beginPath(); x.moveTo(60, 500); x.quadraticCurveTo(80, 330, 256, 320); x.quadraticCurveTo(432, 330, 452, 500); x.closePath(); x.save(); x.clip(); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#f4f4ef' : '#d8261c'; x.fillRect(40 + i * 40, 300, 40, 220); } x.restore();
    const skin = (x0, y0, r) => { const g2 = x.createRadialGradient(x0 - r * 0.3, y0 - r * 0.35, r * 0.1, x0, y0, r * 1.1); g2.addColorStop(0, '#9a6440'); g2.addColorStop(0.6, '#6e4228'); g2.addColorStop(1, '#3e2414'); return g2; };
    x.fillStyle = skin(256, 300, 60); x.fillRect(224, 262, 64, 80);                                                  // neck
    x.fillStyle = skin(256, 210, 95); x.beginPath(); x.ellipse(168, 222, 16, 26, -0.2, 0, TAU); x.ellipse(344, 222, 16, 26, 0.2, 0, TAU); x.fill();   // ears
    x.beginPath(); x.moveTo(176, 190); x.bezierCurveTo(172, 270, 214, 312, 256, 314); x.bezierCurveTo(298, 312, 340, 270, 336, 190); x.bezierCurveTo(336, 120, 296, 96, 256, 96); x.bezierCurveTo(216, 96, 176, 120, 176, 190); x.fill();   // face
    x.fillStyle = '#16100c'; x.beginPath(); x.moveTo(174, 178); x.bezierCurveTo(170, 110, 214, 86, 256, 86); x.bezierCurveTo(298, 86, 342, 110, 338, 178); x.bezierCurveTo(320, 140, 290, 128, 256, 128); x.bezierCurveTo(222, 128, 192, 140, 174, 178); x.fill();   // short hair
    x.strokeStyle = '#1e140e'; x.lineWidth = 7; x.beginPath(); x.moveTo(206, 184); x.quadraticCurveTo(222, 176, 238, 184); x.moveTo(274, 184); x.quadraticCurveTo(290, 176, 306, 184); x.stroke();   // brows
    x.fillStyle = '#f4ece4'; x.beginPath(); x.ellipse(222, 205, 13, 7, 0, 0, TAU); x.ellipse(290, 205, 13, 7, 0, 0, TAU); x.fill(); x.fillStyle = '#24160e'; x.beginPath(); x.arc(223, 205, 6, 0, TAU); x.arc(289, 205, 6, 0, TAU); x.fill();
    x.fillStyle = 'rgba(40,20,10,.35)'; x.beginPath(); x.moveTo(256, 214); x.quadraticCurveTo(246, 246, 240, 252); x.quadraticCurveTo(256, 258, 272, 252); x.quadraticCurveTo(266, 246, 256, 214); x.fill();   // nose
    x.strokeStyle = '#3a1a10'; x.lineWidth = 6; x.beginPath(); x.moveTo(232, 276); x.quadraticCurveTo(256, 290, 280, 276); x.stroke();   // a small smile
    // white photo sheen
    const sh2 = x.createLinearGradient(30, 30, 480, 500); sh2.addColorStop(0, 'rgba(255,255,255,.22)'); sh2.addColorStop(0.4, 'rgba(255,255,255,0)'); x.fillStyle = sh2; x.fillRect(30, 30, w - 60, 470);
    x.restore();
    x.fillStyle = INK; x.font = FONT(78); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('A. DIA', w / 2, 568); });
  const m = new T.Mesh(new T.PlaneGeometry(0.2, 0.25), new T.MeshStandardMaterial({ map: tex, roughness: 0.5 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.receiveShadow = true; g.add(m);
  const back = k.box(0.204, 0.002, 0.254, M.paper, 0, 0.0005, 0, { r: 0 }); void back;
  // gold star (extruded five-point), on the photo's top-right corner
  const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.022 : 0.052; const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? sh.lineTo(px, py) : sh.moveTo(px, py); } sh.closePath();
  const star = k.ext(sh, 0.008, M.gold, 0.065, 0.012, -0.085, { bevel: 0.003 }); star.rotation.x = -Math.PI / 2; star.userData.inkClass = 'world';
  g.userData.star = (kk) => { const s = kk <= 0 ? 0.0001 : kk < 1 ? kk * (1 + 0.45 * Math.sin(kk * Math.PI)) : 1; star.scale.setScalar(s); star.visible = kk > 0; star.rotation.z = (1 - clamp(kk)) * 1.2; };
  g.userData.star(0); noChk(g); return g; }

// a contract: header, grey lines, "1 MONTH", a signature line; sign(k) writes the scribble; tear(k) pulls the halves apart (part B)
export function contract(T) { const g = new T.Group(); g.name = 'contract'; const tex = canvasTex(T, 512, 700); let key = '';
  const draw = (k) => { const x = tex.userData.ctx, w = 512, h = 700; x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.fillStyle = INK; x.font = FONT(56); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CONTRACT', w / 2, 70);
    x.fillStyle = '#d8261c'; x.font = FONT(44); x.fillText('1 MONTH', w / 2, 140); x.fillStyle = '#b8b8bc'; for (let i = 0; i < 10; i++) x.fillRect(60, 200 + i * 34, i % 3 === 2 ? 260 : 390, 12);
    x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(70, 610); x.lineTo(440, 610); x.stroke(); x.fillStyle = '#7a7a80'; x.font = FONT(24, 600); x.textAlign = 'left'; x.fillText('SIGNED', 70, 640);
    if (k > 0) { x.strokeStyle = '#1f3a9a'; x.lineWidth = 6; x.beginPath(); const N = 90, n = Math.floor(N * clamp(k)); for (let i = 0; i <= n; i++) { const u = i / N, px = 90 + u * 330, py = 585 - 22 * Math.sin(u * 23) * (0.5 + 0.5 * Math.sin(u * 5)) - 8 * Math.sin(u * 61); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    tex.needsUpdate = true; };
  const mat = new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide }), halves = [];
  for (const sd of [-1, 1]) { const geo = new T.PlaneGeometry(0.105, 0.297); geo.translate(sd * 0.0525, 0, 0); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, sd < 0 ? uv.getX(i) * 0.5 : 0.5 + uv.getX(i) * 0.5);
    const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.receiveShadow = true; m.castShadow = true; g.add(m); halves.push(m); }
  g.userData.sign = (k) => { const kk = Math.round(clamp(k) * 45) / 45; if (kk === key) return; key = kk; draw(kk); };
  g.userData.tear = (k) => { halves.forEach((m, i) => { const sd = i ? 1 : -1; m.position.set(sd * 0.05 * k, 0.002 + 0.02 * k, 0); m.rotation.set(-Math.PI / 2, sd * 0.25 * k, sd * 0.4 * k); }); };
  g.userData.halves = halves; draw(0); key = 0; noChk(g); return g; }
export function pen(T) { const M = mats(T), g = new T.Group(); g.name = 'pen'; const k = makeKit(T, g); k.cyl(0.0045, 0.0045, 0.13, M.blue, 0, 0.075, 0, { seg: 10 }); k.cyl(0.0045, 0.0008, 0.012, M.steel, 0, 0.005, 0, { seg: 10 }); k.cyl(0.005, 0.005, 0.03, M.white, 0, 0.13, 0, { seg: 10 }); noChk(g); return g; }
export function stopwatch(T) { const M = mats(T), g = new T.Group(); g.name = 'stopwatch'; const k = makeKit(T, g);
  const face = canvasTex(T, 256, 256, (x, w) => { x.fillStyle = '#fbfaf4'; x.beginPath(); x.arc(w / 2, w / 2, 120, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 6; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r0 = i % 5 ? 104 : 92; x.lineWidth = i % 5 ? 3 : 7; x.beginPath(); x.moveTo(w / 2 + Math.sin(a) * r0, w / 2 - Math.cos(a) * r0); x.lineTo(w / 2 + Math.sin(a) * 116, w / 2 - Math.cos(a) * 116); x.stroke(); }
    x.strokeStyle = '#d8261c'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, w / 2 + 16); x.lineTo(w / 2, w / 2 - 100); x.stroke(); x.fillStyle = INK; x.font = FONT(34); x.textAlign = 'center'; x.fillText('0.00', w / 2, w / 2 + 52); });
  k.cyl(0.03, 0.03, 0.016, M.steel, 0, 0, 0.008, { rot: [Math.PI / 2, 0, 0], seg: 28 }); const f = new T.Mesh(new T.CircleGeometry(0.027, 28), new T.MeshStandardMaterial({ map: face, roughness: 0.3 })); f.position.z = 0.0165; g.add(f);
  k.cyl(0.006, 0.006, 0.014, M.steel, 0, 0.036, 0.008, { seg: 10 }); k.cyl(0.009, 0.009, 0.006, M.steel, 0, 0.045, 0.008, { seg: 10 }); const ring = new T.Mesh(new T.TorusGeometry(0.009, 0.0025, 6, 14), M.steel); ring.position.set(0, 0.054, 0.008); g.add(ring);
  noChk(g); return g; }
// falling banknotes (invented design: big "50" and a wave pattern), one InstancedMesh; set(t, k, path) places them
export function notes(T, n = 60) { const g = new T.Group(); g.name = 'notes'; const tex = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#c97a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a3a14'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10);
    x.strokeStyle = 'rgba(255,230,180,.6)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); for (let u = 0; u <= w; u += 8) x.lineTo(u, 30 + i * 14 + 6 * Math.sin(u * 0.06 + i)); x.stroke(); }
    x.fillStyle = '#5a2a0c'; x.font = FONT(64); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('50', 16, h / 2); x.beginPath(); x.arc(w - 58, h / 2, 34, 0, TAU); x.fillStyle = 'rgba(255,240,210,.8)'; x.fill(); });
  const m = new T.InstancedMesh(new T.PlaneGeometry(0.16, 0.08), new T.MeshStandardMaterial({ map: tex, roughness: 0.7, side: T.DoubleSide }), n); m.frustumCulled = false; m.castShadow = true; m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; g.add(m);
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Sc = new T.Vector3(), Z = new T.Vector3(1e-4, 1e-4, 1e-4);
  g.userData.size = 1; g.userData.set = (t, k, path) => { const sz = g.userData.size, on = Math.round(n * clamp(k)); for (let i = 0; i < n; i++) { if (i >= on) { M4.compose(P.set(0, -50, 0), Q.identity(), Z); m.setMatrixAt(i, M4); continue; } const [x, y, z, sp] = path(i, t);
      E.set(t * (1.3 + hash(i, 2)) * (sp ?? 1) + i, t * (0.9 + hash(i, 3)) + i * 2.1, Math.sin(t * 2 + i) * 0.6); Q.setFromEuler(E); M4.compose(P.set(x, y, z), Q, Sc.set(sz, sz, sz)); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true; };
  noChk(g); return g; }
// rain: n thin streaks in a box (w x h x d) round the origin, falling in the vertex shader; set(t)
export function rain(T, o = {}) { const n = o.n ?? 2600, [w, h, d] = o.box ?? [16, 8, 16], geo = new T.PlaneGeometry(o.width ?? 0.011, o.len ?? 0.32); const off = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) off.set([(hash(i, 1) - 0.5) * w, hash(i, 2) * h, (hash(i, 3) - 0.5) * d], i * 3);
  const ig = new T.InstancedBufferGeometry(); ig.index = geo.index; ig.attributes.position = geo.attributes.position; ig.setAttribute('aOff', new T.InstancedBufferAttribute(off, 3)); ig.instanceCount = n;
  const U = { uT: { value: 0 }, uH: { value: h }, uV: { value: o.speed ?? 8.5 }, uCol: { value: new T.Color(o.color ?? '#dfe8f4') }, uOp: { value: o.opacity ?? 0.38 } };
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 aOff; uniform float uT; uniform float uH; uniform float uV;
void main(){ vec3 o = aOff; o.y = mod( o.y - uT * uV, uH ); vec4 mv = modelViewMatrix * vec4( o, 1.0 ); mv.xy += position.xy * vec2( 1.0, 1.0 ); mv.x += position.y * 0.06; gl_Position = projectionMatrix * mv;
#include <logdepthbuf_vertex>
}`,
    fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform vec3 uCol; uniform float uOp; void main(){\n#include <logdepthbuf_fragment>\n gl_FragColor = vec4( uCol, uOp ); }' });   // logdepth chunks: the look renders with a logarithmic depth buffer
  const m = new T.Mesh(ig, mat); m.frustumCulled = false; m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.raycast = () => {}; m.name = 'rain'; m.renderOrder = 3;
  m.userData.set = (t) => { U.uT.value = t; }; return m; }

// ---------------- the desk phone ----------------
export function phone(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'phone'; const k = makeKit(T, g), body = o.col === 'cream' ? M.cream : M.plastic, V = (x, y, z) => new T.Vector3(x, y, z);
  const base = k.box(0.2, 0.06, 0.22, body, 0, 0.03, 0, { r: 0.02 }); const slope = k.box(0.18, 0.03, 0.1, body, 0, 0.065, 0.045, { r: 0.012 }); slope.rotation.x = 0.28;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const b = k.box(0.03, 0.012, 0.018, M.white, -0.036 + j * 0.036, 0.083 - i * 0.006, 0.012 + i * 0.022, { r: 0.004 }); b.rotation.x = 0.28; }
  k.box(0.2, 0.03, 0.07, body, 0, 0.075, -0.07, { r: 0.012 }); for (const sx of [-1, 1]) k.box(0.03, 0.03, 0.05, body, sx * 0.075, 0.1, -0.07, { r: 0.008 });
  // receiver (handset): along x, ear cup at -x, mouth cup at +x; origin at its middle
  const rec = new T.Group(); rec.name = 'receiver'; g.add(rec); const rk = makeKit(T, rec);
  rk.box(0.16, 0.03, 0.04, body, 0, 0, 0, { r: 0.012 }); for (const sx of [-1, 1]) { const c = rk.box(0.06, 0.045, 0.055, body, sx * 0.085, -0.012, 0, { r: 0.016 }); c.rotation.z = sx * 0.25; }
  const REST = { p: V(0, 0.125, -0.07), q: new T.Quaternion() };
  // curly cord: from the base's left side to the receiver's mouth end
  const cordMat = body; let cord = null, ckey = '';
  const rebuild = () => { g.updateMatrixWorld(true); rec.updateMatrixWorld(true); const a = V(-0.1, 0.03, 0.06), bw = rec.localToWorld(V(0.11, -0.03, 0)), b = g.worldToLocal(bw.clone()), kk = [a, b].map(v => v.toArray().map(q => q.toFixed(3)).join()).join('|'); if (kk === ckey) return; ckey = kk;
    const D = a.distanceTo(b), sag = Math.max(0.03, 0.22 - D * 0.15), pts = [], N = 220, coils = Math.max(14, Math.round(D * 70)), r = 0.007;
    const C = (u) => { const p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u); p.x -= 0.04 * Math.sin(u * Math.PI); return p; };
    for (let i = 0; i <= N; i++) { const u = i / N, p = C(u), tng = C(Math.min(1, u + 0.01)).sub(C(Math.max(0, u - 0.01))).normalize(), n1 = new T.Vector3(0, 1, 0).cross(tng).normalize(), n2 = tng.clone().cross(n1); const ang = u * coils * TAU, e = Math.min(1, u * 12, (1 - u) * 12);
      pts.push(p.addScaledVector(n1, Math.cos(ang) * r * e).addScaledVector(n2, Math.sin(ang) * r * e)); }
    if (cord) { g.remove(cord); cord.geometry.dispose(); } cord = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), N * 2, 0.0022, 5, false), cordMat); cord.castShadow = true; cord.userData.noCheck = true; g.add(cord); };
  g.userData.receiver = rec;
  g.userData.lift = (wp, wq) => { if (!wp) { rec.position.copy(REST.p); rec.quaternion.copy(REST.q); } else { g.updateMatrixWorld(true); rec.position.copy(g.worldToLocal(wp.clone())); const gq = g.getWorldQuaternion(new T.Quaternion()); rec.quaternion.copy(gq.invert().multiply(wq)); } rebuild(); };
  // ring: a double ring (0.4 s on, 0.2 off, 0.4 on, 2 off) rattles the handset on its cradle, 11 Hz
  g.userData.ringAt = (t) => { const c = ((t % 3) + 3) % 3; return c < 0.4 || (c > 0.6 && c < 1.0) ? 1 : 0; };
  g.userData.ring = (t, on = 1) => { const r = on * g.userData.ringAt(t); rec.position.copy(REST.p); rec.quaternion.copy(REST.q); if (r > 0) { rec.position.y += 0.006 * Math.abs(Math.sin(t * TAU * 11)); rec.rotation.z = 0.06 * Math.sin(t * TAU * 11); rec.rotation.x = 0.03 * Math.sin(t * TAU * 13 + 1); } rebuild(); return r; };
  g.userData.lift(null); noChk(g); return g; }
// where an ear is: the world point just beside a 3D person's head on side 'l' | 'r' (the person's own left / right), and a handset quaternion
export function earAt(T, c, side = 'r') { c.root.updateMatrixWorld(true); const B = c.bones, h = B.Head.getWorldPosition(new T.Vector3()), yaw = c.root.rotation.y, sg = side === 'l' ? 1 : -1;
  const left = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), fwd = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const ear = h.clone().addScaledVector(left, sg * 0.1).addScaledVector(fwd, 0.02).add(new T.Vector3(0, 0.02, 0));
  // handset along the jaw: ear cup (-x local) at the ear, mouth end forward and down
  const xdir = fwd.clone().multiplyScalar(-1).add(new T.Vector3(0, 0.9, 0)).normalize(), zdir = left.clone().multiplyScalar(sg), ydir = zdir.clone().cross(xdir).normalize(), z2 = xdir.clone().cross(ydir);
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xdir, ydir, z2)); const centre = ear.clone().addScaledVector(xdir, -0.075).addScaledVector(zdir, 0.025);
  return { ear, centre, q }; }

// ================================================================ ROOMS ================================================================
const LIGHT_OFFICE = { tone: { lit: [1.42, 1.36, 1.26], shade: [0.5, 0.52, 0.66], lift: [0.025, 0.025, 0.035], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.3 }, head: [1, 0.95, 0.9],
  env: { hemi: ['#e8eef8', '#5a4a40', 1.15], sun: ['#f2f4ff', 2.1], fill: 0.4, lamps: 1, envI: 0.3, fog: ['#a8b4c4', 18, 140], exp: 1.0 } };
const LIGHT_NIGHT = { tone: { lit: [1.25, 0.95, 0.75], shade: [0.26, 0.3, 0.58], lift: [0.02, 0.025, 0.06], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.35 }, head: [0.9, 0.85, 0.95],
  env: { hemi: ['#5a6aa8', '#1a1a2a', 0.7], sun: ['#ffb070', 2.0], fill: 0.25, lamps: 1.2, envI: 0.2, fog: ['#141a30', 8, 40], exp: 1.05 } };
function backdrop(T, r, top, bot) { const g = new T.SphereGeometry(r, 32, 16), c = new Float32Array(g.attributes.position.count * 3), A0 = new T.Color(top), B0 = new T.Color(bot);
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / r, k = clamp(y * 1.6 + 0.3), C = B0.clone().lerp(A0, k); c.set([C.r, C.g, C.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false })); m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.raycast = () => {}; return m; }
function tacticsBoard(T, M) { const g = new T.Group(); g.name = 'tacticsBoard'; const k = makeKit(T, g);
  const tex = canvasTex(T, 1024, 680, (x, w, h) => { x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a9a3c'; x.fillRect(40, 40, w - 80, h - 80); x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(60, 60, w - 120, h - 120);
    x.beginPath(); x.moveTo(60, h / 2); x.lineTo(w - 60, h / 2); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 70, 0, TAU); x.stroke(); x.strokeRect(w / 2 - 170, 60, 340, 110); x.strokeRect(w / 2 - 170, h - 170, 340, 110);
    // empty striker spots: dashed red circles with a "?"
    x.setLineDash([14, 12]); x.strokeStyle = '#d8261c'; x.lineWidth = 7; for (const sx of [-1, 1]) { x.beginPath(); x.arc(w / 2 + sx * 110, 200, 40, 0, TAU); x.stroke(); } x.setLineDash([]);
    x.fillStyle = '#d8261c'; x.font = FONT(56); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const sx of [-1, 1]) x.fillText('?', w / 2 + sx * 110, 203);
    x.fillStyle = '#17121c'; x.font = FONT(40); x.fillText('STRIKERS', w / 2, 120); });
  k.box(1.5, 1.0, 0.04, M.steel, 0, 0, -0.02, { r: 0.01 }); const f = new T.Mesh(new T.PlaneGeometry(1.44, 0.95), new T.MeshStandardMaterial({ map: tex, roughness: 0.35 })); f.position.z = 0.002; g.add(f);
  k.box(1.5, 0.04, 0.08, M.steel, 0, -0.52, 0.03, { r: 0.01 });
  // magnets: 4-4-1, red, board coords (u, v) in metres from the centre; the lone striker near the top
  const mags = []; const spots = [[0, -0.36], [-0.45, -0.2], [-0.15, -0.22], [0.15, -0.22], [0.45, -0.2], [-0.45, 0.02], [-0.15, 0.0], [0.15, 0.0], [0.45, 0.02], [0.0, 0.2]];
  spots.forEach(([u, v], i) => { const m = k.cyl(0.03, 0.03, 0.018, i ? M.red : M.yellow, u, v, 0.012, { rot: [Math.PI / 2, 0, 0], seg: 16 }); mags.push(m); });
  g.userData.magnets = mags; g.userData.emptySpots = [[-0.155, 0.27], [0.155, 0.27]]; return g; }
export async function office(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'office'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], marks = {};
  const X0 = -2.4, X1 = 2.4, Z0 = -2.2, Z1 = 2.4, HH = 2.7;
  const wallM = S({ color: '#e9dcc0', roughness: 0.85 }), wall2 = S({ color: '#d8c8a8', roughness: 0.85 }), carpet = S({ color: '#5a6a8a', roughness: 0.95 }), ceil = S({ color: '#f2efe8', roughness: 0.9 }), frameM = S({ color: '#f4f4ef', roughness: 0.4 });
  // floor, ceiling, walls (back wall with the window opening)
  k.box(X1 - X0, 0.05, Z1 - Z0, carpet, 0, -0.025, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(X1 - X0, 0.05, Z1 - Z0, ceil, 0, HH + 0.025, (Z0 + Z1) / 2, { r: 0, cast: false });
  const wx0 = -1.9, wx1 = 0.1, wy0 = 0.9, wy1 = 2.25, T_ = 0.16;
  k.box(wx0 - X0, HH, T_, wallM, (X0 + wx0) / 2, HH / 2, Z0 - T_ / 2, { r: 0 }); k.box(X1 - wx1, HH, T_, wallM, (wx1 + X1) / 2, HH / 2, Z0 - T_ / 2, { r: 0 });
  k.box(wx1 - wx0, wy0, T_, wallM, (wx0 + wx1) / 2, wy0 / 2, Z0 - T_ / 2, { r: 0 }); k.box(wx1 - wx0, HH - wy1, T_, wallM, (wx0 + wx1) / 2, (HH + wy1) / 2, Z0 - T_ / 2, { r: 0 });
  k.box(T_, HH, Z1 - Z0, wall2, X0 - T_ / 2, HH / 2, (Z0 + Z1) / 2, { r: 0 }); k.box(T_, HH, Z1 - Z0, wall2, X1 + T_ / 2, HH / 2, (Z0 + Z1) / 2, { r: 0 }); k.box(X1 - X0 + 0.3, HH, T_, wallM, 0, HH / 2, Z1 + T_ / 2, { r: 0 });
  k.box(X1 - X0, 0.1, 0.03, S({ color: '#7a5a3a' }), 0, 0.05, Z1 - 0.02, { r: 0 }); k.box(0.03, 0.1, Z1 - Z0, S({ color: '#7a5a3a' }), X0 + 0.015, 0.05, (Z0 + Z1) / 2, { r: 0 }); k.box(0.03, 0.1, Z1 - Z0, S({ color: '#7a5a3a' }), X1 - 0.015, 0.05, (Z0 + Z1) / 2, { r: 0 });
  // window frame: white uPVC, two panes, sill; blinds half up
  { const fx = (wx0 + wx1) / 2, fz = Z0 - 0.02; k.box(wx1 - wx0, 0.06, 0.1, frameM, fx, wy0, fz, { r: 0 }); k.box(wx1 - wx0, 0.06, 0.1, frameM, fx, wy1, fz, { r: 0 }); for (const x of [wx0, fx, wx1]) k.box(0.06, wy1 - wy0, 0.1, frameM, x, (wy0 + wy1) / 2, fz, { r: 0 });
    k.box(wx1 - wx0 + 0.2, 0.04, 0.22, frameM, fx, wy0 - 0.03, Z0 + 0.06, { r: 0 }); const gl = new T.Mesh(new T.PlaneGeometry(wx1 - wx0, wy1 - wy0), M.glass); gl.position.set(fx, (wy0 + wy1) / 2, fz); gl.userData.noCheck = gl.userData.noFit = true; root.add(gl);
    for (let i = 0; i < 6; i++) k.box(wx1 - wx0 - 0.08, 0.012, 0.05, S({ color: '#e8e4d8' }), fx, wy1 - 0.06 - i * 0.035, Z0 + 0.05, { r: 0, cast: false }); }
  // desk (catalogue metal desk) and chairs
  const DX = -0.9, DZ = -1.15; marks.desk = await put(root, 'office_desk', DX, 0, DZ, Math.PI, { keep: true });
  { const g = k.group(DX, 0, DZ - 0.75, 0); const kk = makeKit(T, g), lea = S({ color: '#2a2226', roughness: 0.55 }); kk.box(0.5, 0.1, 0.5, lea, 0, 0.47, 0, { r: 0.04 }); kk.box(0.5, 0.65, 0.1, lea, 0, 0.85, -0.25, { r: 0.04 }); kk.cyl(0.03, 0.03, 0.4, M.steel, 0, 0.24, 0, { seg: 10 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; kk.box(0.3, 0.03, 0.04, M.dark, Math.sin(a) * 0.15, 0.04, Math.cos(a) * 0.15, { r: 0, rot: [0, a + Math.PI / 2, 0] }); } marks.chairObj = g; g.userData.keep = true; }
  const visitor = await put(root, 'school_chair', DX + 0.15, 0, DZ + 0.95, Math.PI, { keep: true });
  marks.chair = V(DX, 0, DZ - 0.75); marks.visitor = V(DX + 0.15, 0, DZ + 0.95); marks.visitorObj = visitor;
  // the desk top: phone, papers, lamp, mug, blotter; the contract / photo spots
  const PH = phone(T); PH.position.set(DX + 0.55, 0.788, DZ + 0.05); PH.rotation.y = -0.35; root.add(PH); PH.userData.keep = true; marks.deskPhone = V(DX + 0.55, 0.788, DZ + 0.05);
  k.box(0.55, 0.006, 0.38, S({ color: '#2f5a3a', roughness: 0.8 }), DX, 0.79, DZ + 0.1, { r: 0, cast: false });
  for (let i = 0; i < 4; i++) { const p = k.box(0.21, 0.004, 0.297, M.paper, DX - 0.62 + i * 0.006, 0.792 + i * 0.004, DZ - 0.05 + i * 0.01, { r: 0 }); p.rotation.y = 0.2 - i * 0.12; }
  await put(root, 'desk_lamp', DX - 0.75, 0.788, DZ - 0.25, 0.6, { keep: true });
  { const mug = k.cyl(0.04, 0.036, 0.095, M.red, DX - 0.45, 0.84, DZ - 0.02, { seg: 16 }); void mug; }
  marks.contract = V(DX + 0.1, 0.79, DZ + 0.22); marks.photo = V(DX - 0.05, 0.79, DZ + 0.12);
  // fax machine + side table, filing cabinet, trophy shelf, coat stand, plant, clock
  { const tg = k.group(-2.05, 0, 0.4, Math.PI / 2); const kk = makeKit(T, tg); kk.box(0.9, 0.04, 0.5, M.woodL, 0, 0.72, 0, { r: 0.01 }); for (const [x, z] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) kk.box(0.04, 0.72, 0.04, M.dark, x, 0.36, z, { r: 0 });
    kk.box(0.36, 0.14, 0.3, M.cream, -0.15, 0.81, 0, { r: 0.03 }); kk.box(0.24, 0.01, 0.2, M.paper, -0.15, 0.885, -0.06, { r: 0 }); const ps = kk.box(0.21, 0.003, 0.25, M.paper, -0.15, 0.9, 0.12, { r: 0 }); ps.rotation.x = -0.5; kk.box(0.2, 0.04, 0.1, M.dark, -0.15, 0.85, 0.12, { r: 0.01 }); }
  { const g = k.group(-2.1, 0, -1.6, Math.PI / 2); const kk = makeKit(T, g), gm = S({ color: '#8a929a', roughness: 0.4, metalness: 0.4 }); kk.box(0.47, 1.32, 0.62, gm, 0, 0.66, 0, { r: 0.01 }); for (let i = 0; i < 4; i++) { kk.box(0.43, 0.005, 0.01, M.dark, 0, 0.33 * i + 0.03, 0.31, { r: 0 }); kk.box(0.12, 0.025, 0.03, M.steel, 0, 0.33 * i + 0.24, 0.32, { r: 0.005 }); } }
  { const g = k.group(-0.2, 1.75, 2.3, Math.PI); const kk = makeKit(T, g); kk.box(1.6, 0.04, 0.28, M.wood, 0, 0, 0, { r: 0.005 }); }
  for (const [x, s] of [[-0.75, 0.9], [-0.25, 0.7], [0.35, 0.8]]) await put(root, 'trophy', x, 1.77, 2.28, Math.PI, { s, keep: false });
  { const g = k.group(1.9, 0, 2.0, 0); const kk = makeKit(T, g); kk.cyl(0.02, 0.02, 1.75, M.wood, 0, 0.88, 0, { seg: 10 }); kk.cyl(0.22, 0.25, 0.03, M.wood, 0, 0.015, 0, { seg: 16 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; kk.cyl(0.012, 0.012, 0.2, M.wood, Math.sin(a) * 0.08, 1.68, Math.cos(a) * 0.08, { rot: [Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9], seg: 8 }); }
    kk.box(0.4, 0.9, 0.12, S({ color: '#1f3a6a', roughness: 0.8 }), 0, 1.25, 0.08, { r: 0.05 }); }
  await put(root, 'potted_plant', 2.0, 0, -1.8, 0.4, { keep: false, s: 0.9 });
  { const cf = canvasTex(T, 256, 256, (x, w) => { x.fillStyle = '#fbfaf4'; x.beginPath(); x.arc(w / 2, w / 2, 120, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 10; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2 + Math.sin(a) * 95, w / 2 - Math.cos(a) * 95); x.lineTo(w / 2 + Math.sin(a) * 112, w / 2 - Math.cos(a) * 112); x.stroke(); }
      x.lineWidth = 9; x.beginPath(); x.moveTo(w / 2, w / 2); x.lineTo(w / 2 + 50, w / 2 - 30); x.moveTo(w / 2, w / 2); x.lineTo(w / 2 - 10, w / 2 - 85); x.stroke(); });
    const c = new T.Mesh(new T.CircleGeometry(0.17, 32), new T.MeshStandardMaterial({ map: cf, roughness: 0.4 })); c.position.set(-1.1, 2.4, Z1 - 0.01); c.rotation.y = Math.PI; root.add(c); }
  // the tactics board on the +x wall, facing -x
  const BD = tacticsBoard(T, M); BD.position.set(X1 - 0.03, 1.5, -0.35); BD.rotation.y = -Math.PI / 2; root.add(BD); BD.userData.keep = true;
  marks.boardC = V(X1 - 0.03, 1.5, -0.35); marks.boardStand = V(X1 - 0.75, 0, 0.15);
  // ceiling lights (fluorescent panels) and the desk lamp glow
  for (const [x, z] of [[-1.0, -0.6], [1.0, -0.6], [0, 1.3]]) { const p = k.box(1.2, 0.04, 0.3, M.lamp, x, HH - 0.03, z, { r: 0, cast: false }); p.userData.inkClass = 'hidden'; }
  { const l = new T.PointLight('#ffe8c0', 1.2, 7, 1.6); l.position.set(0, 2.3, 0); l.userData.k = 1.2; root.add(l); lamps.push(l); const l2 = new T.PointLight('#fff0d8', 0.8, 3.5, 1.8); l2.position.set(DX - 0.6, 1.25, DZ); l2.userData.k = 0.8; root.add(l2); lamps.push(l2); }
  // ---- outside: the brick wall of the block, a gutter, the training pitch, a goal, cones, a bench with a stopwatch ----
  { const bt = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#8a8478'; x.fillRect(0, 0, w, h); const r = K.rng(9); for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const bx = i * 64 + (j % 2) * 32, by = j * 32; x.fillStyle = K.shade('#a3503a', 0.85 + r() * 0.3); x.fillRect(bx + 3, by + 3, 58, 26); } });
    bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(6, 3); const bm = S({ map: bt, roughness: 0.9 }); const ow = new T.Mesh(new T.PlaneGeometry(14, 3.4), bm); ow.position.set(-0.9, 1.7, Z0 - T_ - 0.005); ow.rotation.y = Math.PI; ow.receiveShadow = true; root.add(ow);
    // cut a hole for the window: cover with four strips instead of one wall plane
    root.remove(ow); const strip = (x0, x1, y0, y1) => { const m = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), bm); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, Z0 - T_ - 0.005); m.rotation.y = Math.PI; m.receiveShadow = true; root.add(m); };
    strip(-7.9, wx0, 0, 3.4); strip(wx1, 6.1, 0, 3.4); strip(wx0, wx1, 0, wy0); strip(wx0, wx1, wy1, 3.4);
    k.box(14, 0.2, 0.4, M.conDark, -0.9, 3.45, Z0 - 0.35, { r: 0 }); k.box(14, 0.05, 1.2, M.concrete, -0.9, 0.0, Z0 - 0.8, { r: 0, cast: false }); }
  { const tl = grassTex(T, '#5fa848', 7), td = grassTex(T, '#4b963a', 8), ml = S({ map: tl, roughness: 0.93 }), md = S({ map: td, roughness: 0.93 });
    for (let i = 0; i < 12; i++) { const z0 = Z0 - 1.4 - i * 5, g = new T.PlaneGeometry(60, 5); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 15, uv.getY(j) * 1.25); const m = new T.Mesh(g, i & 1 ? ml : md); m.position.set(-0.9, -0.01, z0 - 2.5); m.receiveShadow = true; m.userData.noCheck = true; root.add(m); }
    const lw = 0.1; for (const [x, z, w, d] of [[-0.9, -12, 40, lw], [-0.9, -50, 40, lw], [-20.9, -31, lw, 38], [19.1, -31, lw, 38], [-0.9, -31, 40, lw]]) { const m = k.box(w, 0.01, d, M.line, x, 0.002, z, { r: 0, cast: false, ink: 'none' }); m.userData.noCheck = true; }
    const gg = goal(T, M); gg.scale.setScalar(0.7); gg.position.set(-0.9, 0, -12.3); gg.rotation.y = -Math.PI / 2; root.add(gg); gg.userData.keep = true;
    for (let i = 0; i < 8; i++) { const c = k.cyl(0.02, 0.12, 0.2, S({ color: '#ff7a1a', roughness: 0.6 }), -6 + i * 1.6, 0.1, -17 - (i % 2) * 1.5, { seg: 12 }); void c; }
    // the bench and the untouched stopwatch
    const bg = k.group(3.2, 0, -6.4, -0.3); const bk = makeKit(T, bg); bk.box(1.8, 0.05, 0.4, M.wood, 0, 0.45, 0, { r: 0.01 }); bk.box(1.8, 0.3, 0.05, M.wood, 0, 0.75, -0.2, { r: 0.01 }); for (const sx of [-0.8, 0.8]) { bk.box(0.05, 0.45, 0.35, M.dark, sx, 0.225, 0, { r: 0 }); bk.box(0.05, 0.6, 0.05, M.dark, sx, 0.6, -0.2, { r: 0 }); }
    const SW = stopwatch(T); SW.position.set(0.15, 0.475, 0.02); SW.rotation.set(-Math.PI / 2, 0, 0.5); bg.add(SW); bg.userData.keep = true;
    const clip = k.box(0.24, 0.012, 0.32, S({ color: '#6a4a2a' }), -0.45, 0.48, 0.0, { r: 0.004, p: bg }); clip.rotation.y = 0.3; k.box(0.21, 0.004, 0.28, M.paper, -0.45, 0.488, 0.0, { r: 0, p: bg }).rotation.y = 0.3;
    marks.bench = V(3.2, 0, -6.4); marks.stopwatch = V(3.2 + 0.15 * Math.cos(-0.3), 0.49, -6.4 - 0.15 * Math.sin(-0.3)); marks.SW = SW; marks.benchG = bg;
    // trees and a fence at the far side, a grey sky dome
    const tm = S({ color: '#3a6a3a', roughness: 0.9 }), trunk = S({ color: '#5a4030' }); for (let i = 0; i < 14; i++) { const x = -22 + i * 3.4 + hash(i, 3) * 1.5, z = -54 - hash(i, 4) * 4; k.cyl(0.18, 0.25, 3, trunk, x, 1.5, z, { seg: 8 }); k.sph(2 + hash(i, 5), tm, x, 4.2, z, { seg: 10, seg2: 8 }); }
    for (let i = 0; i < 20; i++) k.box(0.06, 1.6, 0.06, M.dark, -22 + i * 2.2, 0.8, -51, { r: 0 }); k.box(44, 0.04, 0.04, M.dark, -0.9, 1.55, -51, { r: 0 }); k.box(44, 0.04, 0.04, M.dark, -0.9, 0.8, -51, { r: 0 }); }
  root.add(backdrop(T, 90, '#8e9cb0', '#c8d0d8'));
  const RN = rain(T, { n: 4000, box: [18, 6, 18], len: 0.34, opacity: 0.4 }); RN.position.set(-0.9, 0, -12.5); root.add(RN); RN.userData.keep = true;
  const RN2 = rain(T, { n: 900, box: [4, 3, 1.6], len: 0.22, opacity: 0.5 }); RN2.position.set(-0.9, 0.2, Z0 - 1.2); root.add(RN2); RN2.userData.keep = true;
  marks.outside = V(-0.9, 1.6, -9.5); marks.windowC = V((wx0 + wx1) / 2, (wy0 + wy1) / 2, Z0); marks.door = V(1.6, 0, 2.3);
  mergeStatic(T, root);
  root.userData = { marks, indoor: true, light: JSON.parse(JSON.stringify(LIGHT_OFFICE)), sunDir: V(0.3, 0.7, -0.65).normalize(), lamps, noClouds: true, phone: PH, board: BD, magnets: BD.userData.magnets, rain: [RN, RN2], cams: {},
    update(t) { RN.userData.set(t); RN2.userData.set(t); } };
  return root; }

// ---------------- the phone box at night ----------------
export function phoneBox(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'phoneBox'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], marks = {};
  const red = S({ color: '#c8201a', roughness: 0.35 }), asphalt = S({ color: '#1e2026', roughness: 0.35, metalness: 0.1 }), slab = S({ color: '#6a6c72', roughness: 0.55 }), kerb = S({ color: '#8a8c90', roughness: 0.7 });
  // pavement and road
  { const st = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#62646a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3e4046'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); }
      const r = K.rng(3); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(20,24,40,${0.15 + r() * 0.2})`; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 60, 8 + r() * 20, r() * 3, 0, TAU); x.fill(); } });
    st.wrapS = st.wrapT = T.RepeatWrapping; st.repeat.set(12, 1.5); const pm = S({ map: st, roughness: 0.3, metalness: 0.05 }); const pv = new T.Mesh(new T.PlaneGeometry(48, 4.6), pm); pv.rotation.x = -Math.PI / 2; pv.position.set(-8, 0.0, -0.8); pv.receiveShadow = true; pv.userData.noCheck = true; root.add(pv);
    k.box(48, 0.14, 0.25, kerb, -8, -0.05, 1.55, { r: 0 }); const rd = new T.Mesh(new T.PlaneGeometry(48, 8), asphalt); rd.rotation.x = -Math.PI / 2; rd.position.set(-8, -0.12, 5.6); rd.receiveShadow = true; rd.userData.noCheck = true; root.add(rd);
    for (let i = 0; i < 10; i++) k.box(1.6, 0.005, 0.12, M.line, -26 + i * 4.5, -0.115, 5.0, { r: 0, cast: false, ink: 'none' }); }
  // the terrace behind: brick, a closed shop, windows (a few lit)
  { const bt = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#3a2a2a'; x.fillRect(0, 0, w, h); const r = K.rng(5); for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const bx = i * 64 + (j % 2) * 32, by = j * 32; x.fillStyle = K.shade('#7a3a2c', 0.75 + r() * 0.35); x.fillRect(bx + 3, by + 3, 58, 26); } });
    bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(14, 3); const bm = S({ map: bt, roughness: 0.85 }); k.box(48, 8, 0.4, bm, -8, 4, -3.3, { r: 0 });
    const win = (x, y, lit) => { k.box(1.1, 1.4, 0.1, S({ color: '#e8e4dc' }), x, y, -3.08, { r: 0 }); const g = k.box(0.95, 1.25, 0.04, lit ? new T.MeshBasicMaterial({ color: '#ffcf7a' }) : S({ color: '#141824', roughness: 0.1, metalness: 0.3 }), x, y, -3.03, { r: 0, cast: false }); if (lit) g.userData.inkClass = 'hidden'; };
    for (let i = 0; i < 10; i++) { win(-24 + i * 3.6, 5.6, hash(i, 9) < 0.3); } k.box(5, 2.8, 0.15, S({ color: '#5a5e66', roughness: 0.5, metalness: 0.4 }), -4.2, 1.5, -3.05, { r: 0 }); for (let i = 0; i < 14; i++) k.box(5, 0.02, 0.17, M.dark, -4.2, 0.2 + i * 0.2, -3.0, { r: 0, cast: false });
    const sg = canvasTex(T, 1024, 128, (x, w, h) => { x.fillStyle = '#17121c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.font = FONT(86); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ROWAN NEWS', w / 2, h / 2 + 4); });
    const sm = new T.Mesh(new T.PlaneGeometry(5, 0.62), new T.MeshStandardMaterial({ map: sg, roughness: 0.6 })); sm.position.set(-4.2, 3.25, -3.04); root.add(sm);
    k.box(2.2, 2.2, 0.15, S({ color: '#2a3a5a' }), 3.4, 1.1, -3.05, { r: 0 }); }
  // the box: 0.92 square, 2.5 tall, door on +z; glazing bars; lit TELEPHONE signs under the domed roof
  const BX = new T.Group(); BX.name = 'box'; root.add(BX); BX.userData.keep = true; const bk = makeKit(T, BX), Wb = 0.92, Hb = 2.42;
  bk.box(Wb + 0.08, 0.12, Wb + 0.08, red, 0, 0.06, 0, { r: 0.01 });
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bk.box(0.09, Hb, 0.09, red, sx * Wb / 2, Hb / 2, sz * Wb / 2, { r: 0.01 });
  const glassM = new T.MeshStandardMaterial({ color: '#ffe0a8', roughness: 0.1, transparent: true, opacity: 0.12, depthWrite: false });
  const side = (ry, par = BX) => { const g = new T.Group(); g.rotation.y = ry; par.add(g); const kk = makeKit(T, g), z = Wb / 2; kk.box(Wb, 0.6, 0.05, red, 0, 0.42, z, { r: 0.005 });
    for (let i = 0; i <= 3; i++) kk.box(0.035, 1.5, 0.05, red, -Wb / 2 + 0.05 + i * (Wb - 0.1) / 3, 1.47, z, { r: 0 }); for (let j = 0; j <= 6; j++) kk.box(Wb - 0.1, 0.035, 0.05, red, 0, 0.72 + j * 0.25, z, { r: 0 });
    const gl = new T.Mesh(new T.PlaneGeometry(Wb - 0.1, 1.5), glassM); gl.position.set(0, 1.47, z); gl.userData.noCheck = gl.userData.noFit = true; g.add(gl);
    kk.box(Wb, 0.3, 0.06, red, 0, 2.35, z + 0.01, { r: 0.005 }); const sg = canvasTex(T, 512, 96, (x, w, h) => { x.fillStyle = '#fff6dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#17121c'; x.font = FONT(62, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TELEPHONE', w / 2, h / 2 + 3); });
    const s = new T.Mesh(new T.PlaneGeometry(Wb - 0.16, 0.16), new T.MeshBasicMaterial({ map: sg, toneMapped: false })); s.position.set(0, 2.35, z + 0.045); s.userData.inkClass = 'hidden'; s.userData.noCheck = true; g.add(s); };
  const DOOR = bk.group(Wb / 2 - 0.04, 0, Wb / 2, 0); { const inner = new T.Group(); inner.position.set(-(Wb / 2 - 0.04), 0, -Wb / 2); DOOR.add(inner); side(0, inner); DOOR.userData.keep = true; }
  for (let i = 1; i < 4; i++) side(i * Math.PI / 2);
  { const top = bk.box(Wb + 0.14, 0.12, Wb + 0.14, red, 0, 2.55, 0, { r: 0.02 }); void top; const dome = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 1, 4), red); void dome;
    const sh = new T.Mesh(new T.SphereGeometry(0.62, 24, 10, 0, TAU, 0, Math.PI / 2), red); sh.scale.set(1, 0.32, 1); sh.position.y = 2.6; sh.castShadow = true; BX.add(sh); bk.box(0.3, 0.06, 0.3, red, 0, 2.82, 0, { r: 0.01 }); }
  // interior: the phone unit on the -x wall (black box, coin slot), the handset on its hook, a shelf; a warm lamp
  const unit = bk.group(-Wb / 2 + 0.07, 1.3, 0, Math.PI / 2); const uk = makeKit(T, unit); uk.box(0.24, 0.34, 0.1, M.black, 0, 0, 0, { r: 0.01 }); uk.box(0.16, 0.08, 0.02, M.steel, 0, 0.08, 0.055, { r: 0.005 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) uk.box(0.025, 0.02, 0.012, M.steel, -0.03 + j * 0.03, -0.02 - i * 0.026, 0.055, { r: 0.003 }); uk.box(0.04, 0.06, 0.04, M.steel, 0.15, 0.08, 0.03, { r: 0.004 });
  bk.box(0.45, 0.03, 0.25, M.black, -Wb / 2 + 0.17, 0.95, 0.15, { r: 0.005 });
  const HS = new T.Group(); HS.name = 'handset'; root.add(HS); const hk = makeKit(T, HS); hk.box(0.16, 0.03, 0.04, M.black, 0, 0, 0, { r: 0.012 }); for (const sx of [-1, 1]) { const c = hk.box(0.06, 0.045, 0.055, M.black, sx * 0.085, -0.012, 0, { r: 0.016 }); c.rotation.z = sx * 0.25; }
  const HOOK = { p: V(-Wb / 2 + 0.12, 1.42, 0.17), q: new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, Math.PI / 2)) };
  let cord = null, ckey = ''; const cordA = V(-Wb / 2 + 0.13, 1.2, 0.05);
  const record = () => { root.updateMatrixWorld(true); HS.updateMatrixWorld(true); const b = root.worldToLocal(HS.localToWorld(V(0.11, -0.03, 0))), kk = b.toArray().map(q => q.toFixed(3)).join(); if (kk === ckey) return; ckey = kk; const a = cordA, pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, p = a.clone().lerp(b, u); p.y -= 0.18 * 4 * u * (1 - u); pts.push(p); } if (cord) { root.remove(cord); cord.geometry.dispose(); } cord = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.006, 5), M.steel); cord.userData.noCheck = true; root.add(cord); };
  HS.userData.cradle = () => { HS.position.copy(HOOK.p); HS.quaternion.copy(HOOK.q); record(); };
  HS.userData.hold = (wp, wq) => { root.updateMatrixWorld(true); HS.position.copy(root.worldToLocal(wp.clone())); HS.quaternion.copy(root.getWorldQuaternion(new T.Quaternion()).invert().multiply(wq)); record(); };
  HS.userData.cradle(); noChk(HS); HS.userData.keep = true;
  { const l = new T.PointLight('#ffd89a', 1.6, 3.2, 1.6); l.position.set(0, 2.2, 0); l.userData.k = 1.6; root.add(l); lamps.push(l); const pn = bk.box(0.3, 0.03, 0.3, M.lamp, 0, 2.38, 0, { r: 0, cast: false }); pn.userData.inkClass = 'hidden'; }
  // street lamp (catalogue) with a sodium glow
  { const g = k.group(2.4, 0, 1.15, -Math.PI / 2); put(g, 'street_lamp_old', 0, 0, 0, 0, { keep: true }); const l = new T.PointLight('#ffa860', 3.2, 12, 1.4); l.position.set(2.4, 3.6, 1.15); l.userData.k = 3.2; root.add(l); lamps.push(l);
    const gl = new T.Mesh(new T.SphereGeometry(0.16, 12, 8), new T.MeshBasicMaterial({ color: '#ffc27a' })); gl.position.set(2.4, 3.55, 1.15); gl.userData.inkClass = 'hidden'; gl.userData.noCheck = true; root.add(gl); }
  { const l = new T.PointLight('#8aa8ff', 0.9, 30, 1.2); l.position.set(-6, 6, 6); l.userData.k = 0.9; root.add(l); lamps.push(l); }
  // a bin, a bollard; rain; a dark sky dome
  k.cyl(0.25, 0.22, 0.85, S({ color: '#1a3a2a', roughness: 0.6 }), 1.4, 0.43, -2.6, { seg: 14 }); k.cyl(0.08, 0.08, 0.9, M.black, 1.8, 0.45, 1.25, { seg: 10 });
  root.add(backdrop(T, 60, '#0a0e22', '#1a1c34'));
  const RN = rain(T, { n: 3200, box: [18, 7, 10], len: 0.36, color: '#c8d4f0', opacity: 0.32 }); RN.position.set(-3, 0, 1.5); root.add(RN); RN.userData.keep = true;
  marks.caller = V(0.02, 0.06, 0.0); marks.hook = HOOK.p.clone(); marks.walkFrom = V(0.1, 0, 1.0); marks.walkTo = V(-12, 0, 0.6);
  mergeStatic(T, root);
  root.userData = { marks, indoor: true, light: JSON.parse(JSON.stringify(LIGHT_NIGHT)), sunDir: V(0.6, 0.65, 0.4).normalize(), lamps, noClouds: true, box: BX, door: DOOR, handset: HS, rain: RN, cams: {}, update(t) { RN.userData.set(t); } };
  return root; }

// ================================================================ CAST / KITS ================================================================
export const PEOPLE = { dia: 'Business_Male_05', manager: 'Male_Adult_03', star: 'Male_Adult_06', mate: ['Male_Adult_09', 'Male_Adult_01', 'Gardener_Male_01'], leeds: ['Male_Adult_14', 'Business_Male_01', 'Wood_Male_01'],
  ref: 'Business_Male_02', fourth: 'Business_Male_03', caller: 'Delivery_Male_01', scout: ['Business_Male_04', 'Male_Adult_17'], keeper: ['Male_Adult_09', 'Male_Adult_14'] };
const SEEDS = { dia: 591, manager: 592, star: 593, mate: 594, leeds: 598, ref: 602, fourth: 603, caller: 604, scout: 605, keeper: 608 };
const KITROLE = { dia: ['home', 33], star: ['home', 7], mate: [['home', 4], ['home', 11], ['home', 2]], leeds: [['away', 5], ['away', 8], ['away', 10]], ref: ['ref', 0], keeper: [['keeper', 1], ['keeperAway', 1]] };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 620) + i, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#f4f4f0' } });
const modelOf = (role, i = 0) => { const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, model = modelOf(role, i);
  const SIL = '#0b0b10', tint = role === 'caller' ? { body: SIL, head: SIL, opacity: SIL } : o.tint;
  const c = P3.person(T, makeSticky(T, castSpec(role, i)), model, { seed: (SEEDS[role] || 620) + i, scale: o.scale, tint, look3d: o.look3d }); c.role = role; c.qaName = role + (i ? i : '');
  let kr = KITROLE[role]; if (kr && Array.isArray(kr[0])) kr = kr[i % kr.length]; const side = o.kit ?? (kr && kr[0]), num = o.number ?? (kr && kr[1]);
  if (side) kit(T, c, side, num, { key: model }); if (role === 'caller') c.root.traverse(q => { if (q.isMesh && q.material) { q.material.roughness = 1; q.material.metalness = 0; q.material.envMapIntensity = 0; } });
  return c; }
export const KITS = {
  home: { a: '#d8261c', b: '#f4f4ef', stripe: 9, sleeve: '#d8261c', shorts: '#141418', socks: '#f4f4ef', sockTop: '#d8261c', boot: '#121214', num: '#141418', numOut: '#f4f4ef' },
  away: { a: '#f6f6f2', b: '#f6f6f2', stripe: 0, sleeve: '#f6f6f2', shorts: '#f6f6f2', socks: '#f6f6f2', sockTop: '#1f3a8a', boot: '#121214', num: '#1f3a8a', numOut: '#ffd23a' },
  ref: { a: '#18181c', b: '#18181c', stripe: 0, sleeve: '#18181c', shorts: '#18181c', socks: '#18181c', sockTop: '#f4f4ef', boot: '#121214', num: '#f4f4ef', numOut: '#18181c' },
  keeper: { a: '#2f9a4a', b: '#2f9a4a', stripe: 0, sleeve: '#2f9a4a', shorts: '#141418', socks: '#2f9a4a', sockTop: '#141418', boot: '#121214', num: '#141418', numOut: '#f4f4ef' },
  keeperAway: { a: '#ffd23a', b: '#ffd23a', stripe: 0, sleeve: '#ffd23a', shorts: '#ffd23a', socks: '#ffd23a', sockTop: '#141418', boot: '#121214', num: '#141418', numOut: '#f4f4ef' } };
// the cloth mask (r = cloth, g = cloth shading) and the average skin colour of a Rocketbox body texture
function clothMask(T, key, src) { return cache(T, 'kitMask|' + key, () => { const img = src.image, w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, w, h), p = d.data; let sr = 0, sg = 0, sb = 0, sn = 0;
  for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2]; if (p[i + 3] < 10) { p[i] = 0; p[i + 1] = 0; continue; }
    const hue = r > g && g >= b ? 60 * (g - b) / Math.max(1, r - b) : 99, skin = r > 55 && r - b > 30 && hue < 27 && g > r * 0.45; if (skin) { sr += r; sg += g; sb += b; sn++; p[i] = 0; p[i + 1] = 0; p[i + 2] = 0; continue; }
    const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255; p[i] = 255; p[i + 1] = Math.round(255 * Math.sqrt(l)); p[i + 2] = 0; p[i + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new T.CanvasTexture(cv); t.colorSpace = T.NoColorSpace; t.flipY = src.flipY; t.wrapS = src.wrapS; t.wrapT = src.wrapT;
  const skin = sn ? new T.Color().setRGB(sr / sn / 255, sg / sn / 255, sb / sn / 255, T.SRGBColorSpace) : new T.Color('#c08a60'); return { tex: t, skin }; }); }
function numTex(T, n, col, out) { return cache(T, 'kitNum|' + n + col + out, () => canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); if (!n) return; x.font = FONT(n > 9 ? 190 : 220); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 22; x.strokeStyle = out; x.strokeText(String(n), w / 2, h / 2 + 12); x.fillStyle = col; x.fillText(String(n), w / 2, h / 2 + 12); })); }
// paint a 3D person in a football kit: cloth pixels of the body texture take the kit colour by region of the BIND pose (Rocketbox:
// centimetres, z up, front = -y): boots < 11, socks < 46 (a band on top), skin to 56 (knees), shorts < 99, shirt above (vertical stripes
// on the torso, short sleeves to |x| 30, then skin); the number on the back. Skin keeps the texture.
export function kit(T, c, side = 'home', number = 0, o = {}) { const K0 = KITS[side] || KITS.home;
  c.root.traverse(q => { if (!q.isSkinnedMesh || q.material.name !== 'body' || !q.material.map) return; const m = q.material, mk = clothMask(T, o.key || m.map.uuid, m.map);
    const U = { uKM: { value: mk.tex }, uA: { value: new T.Color(K0.a) }, uB: { value: new T.Color(K0.b) }, uSl: { value: new T.Color(K0.sleeve) }, uSh: { value: new T.Color(K0.shorts) }, uSo: { value: new T.Color(K0.socks) }, uSt: { value: new T.Color(K0.sockTop) },
      uBo: { value: new T.Color(K0.boot) }, uSk: { value: mk.skin.clone() }, uStripe: { value: K0.stripe }, uNum: { value: numTex(T, number, K0.num, K0.numOut) }, uHasNum: { value: number ? 1 : 0 }, uLong: { value: o.long ? 1 : 0 } };
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBind; uniform sampler2D uKM; uniform sampler2D uNum; uniform vec3 uA; uniform vec3 uB; uniform vec3 uSl; uniform vec3 uSh; uniform vec3 uSo; uniform vec3 uSt; uniform vec3 uBo; uniform vec3 uSk; uniform float uStripe; uniform float uHasNum; uniform float uLong;
vec3 kitCol( vec3 b ) { float z = b.z, ax = abs( b.x );
  if ( z < 11.0 ) return uBo; if ( z < 40.0 ) return uSo; if ( z < 46.0 ) return uSt; if ( z < 55.0 ) return uSk; if ( z < 99.0 ) return uSh;
  if ( ax > 21.0 && z > 108.0 ) { if ( ax > 31.0 && uLong < 0.5 ) return uSk; return uSl; }
  vec3 c = uStripe > 0.0 ? ( mod( floor( ( b.x + 200.0 ) / uStripe ), 2.0 ) < 0.5 ? uA : uB ) : uA;
  if ( uHasNum > 0.5 && b.y > 2.0 && ax < 15.0 && z > 110.0 && z < 140.0 ) { vec4 n = texture2D( uNum, vec2( ( 15.0 - b.x ) / 30.0, ( z - 110.0 ) / 30.0 ) ); c = mix( c, n.rgb, n.a ); }
  return c; }`).replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_MAP
{ vec4 km = texture2D( uKM, vMapUv ); if ( km.r > 0.5 ) { vec3 kc = kitCol( vBind ); float sh = 0.66 + 0.5 * km.g; diffuseColor.rgb = kc * sh; } }
#endif`); };
    const pk = m.customProgramCacheKey && m.customProgramCacheKey !== T.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
    m.customProgramCacheKey = () => 'kit059|' + (pk ? pk() : ''); m.userData.kit = U; m.needsUpdate = true; });
  c.kit = side; c.number = number; return c; }

// ================================================================ FOOT POSES ================================================================
// re-applied after the page's setLight() re-solve, like obree1993 riderPose
function wrapFoot(c) { if (c._footW) return; c._footW = true; const P = c.place, Wk = c.walkTo, SL = c.setLight;
  c.place = function (...a) { c._foot = null; return P.apply(this, a); }; c.walkTo = function (...a) { c._foot = null; return Wk.apply(this, a); };
  c.setLight = function (...a) { const f = c._foot; const out = SL.apply(this, a); if (f) { f(); c._foot = f; } return out; }; }
const ez = (a, b, x) => { const k = clamp((x - a) / (b - a)); return 0.5 - 0.5 * Math.cos(k * Math.PI); };   // cosine ease: zero speed at both ends
// a piecewise eased curve through [[k, v], ...]
const curve = (pts, k) => { if (k <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (k <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], ez(pts[i - 1][0], pts[i][0], k)); return pts.at(-1)[1]; };
function turnB(bone, axis, ang) { if (!bone || !ang) return; const Q = bone.quaternion.constructor, dq = new Q().setFromAxisAngle(axis, ang), qc = bone.parent.getWorldQuaternion(new Q()); bone.quaternion.premultiply(qc.clone().invert().multiply(dq).multiply(qc)); bone.updateWorldMatrix(false, true); }
function applyFoot(c, mode, o) { const T = c.root.position.constructor, B = c.bones; c.root.updateMatrixWorld(true); const yaw = c.root.rotation.y;
  const left = new T(Math.cos(yaw), 0, -Math.sin(yaw)), fwd = new T(Math.sin(yaw), 0, Math.cos(yaw)), up = new T(0, 1, 0);
  if (mode === 'kick' || mode === 'miss') { const k = clamp(o.k ?? 0), miss = mode === 'miss';
    // right leg: back-swing, through, follow (a miss over-swings high); calf bends on the back-swing, straight through the ball
    const th = curve(miss ? [[0, 0], [0.28, 0.6], [0.52, -1.25], [0.72, -1.55], [1, -0.35]] : [[0, 0], [0.28, 0.6], [0.52, -1.0], [0.75, -0.7], [1, 0]], k);
    const ca = curve([[0, 0.1], [0.28, 1.45], [0.5, 0.12], [0.75, 0.18], [1, 0.25]], k);
    const lean = miss ? curve([[0, 0], [0.4, 0.05], [0.75, -0.42], [1, -0.3]], k) : curve([[0, 0], [0.4, 0.12], [0.6, -0.1], [1, 0]], k);
    const arms = curve([[0, 0.25], [0.45, 0.9], [0.8, miss ? 1.25 : 0.7], [1, miss ? 1.0 : 0.3]], k), twist = (miss ? 0.35 : 0.15) * Math.sin(k * Math.PI);
    for (const n of ['Spine', 'Spine1', 'Spine2']) { turnB(B[n], left, lean / 3); turnB(B[n], up, twist / 3); }
    turnB(B.R_Thigh, left, th); turnB(B.R_Calf, left, ca); turnB(B.R_Foot, left, -0.25 * Math.sin(k * Math.PI));
    turnB(B.L_Calf, left, 0.25); turnB(B.L_Thigh, left, -0.12);
    turnB(B.L_UpperArm, fwd, -arms); turnB(B.R_UpperArm, fwd, arms); turnB(B.L_Forearm, fwd, -0.3 * arms); turnB(B.R_Forearm, fwd, 0.3 * arms); }
  if (mode === 'limp') { turnB(B.R_Calf, left, -0.25); for (const n of ['Spine', 'Spine1']) turnB(B[n], left, 0.12); }
  if (mode === 'down') { for (const n of ['Spine', 'Spine1', 'Spine2']) turnB(B[n], left, 0.15); }
  if (mode === 'jog' || mode === 'run') { if (o.lean) for (const n of ['Spine', 'Spine1']) turnB(B[n], left, o.lean / 2); }
  c.root.updateMatrixWorld(true); c.head.position.copy(c.root.worldToLocal(B.Head.localToWorld(new T(9, 3, 0)))); c.head.updateMatrixWorld(true); }
// two-bone arm IK after the people3d solve (seated people: people3d takes seated hand targets from the flat puppet, which can't reach
// an ear or a desk spot). tg.l / tg.r: world points for the palm (sticky naming: 'l' = the person's RIGHT hand, 'r' = the LEFT).
// Call after place() / footPose(); re-applied after the page's setLight re-solve.
const wpos = (b) => b.getWorldPosition(new b.position.constructor());
function turnQ(bone, dq) { const Q = bone.quaternion.constructor, qc = bone.parent.getWorldQuaternion(new Q()); bone.quaternion.premultiply(qc.clone().invert().multiply(dq).multiply(qc)); bone.updateWorldMatrix(false, true); }
function aimB(bone, tip, target) { const Q = bone.quaternion.constructor, a = wpos(bone), d1 = wpos(tip).sub(a).normalize(), d2 = target.clone().sub(a).normalize(); turnQ(bone, new Q().setFromUnitVectors(d1, d2)); }
function armIK(c, tg, o) { const T = c.root.position.constructor, B = c.bones; c.root.updateMatrixWorld(true); const yaw = c.root.rotation.y, left = new T(Math.cos(yaw), 0, -Math.sin(yaw)), fwd = new T(Math.sin(yaw), 0, Math.cos(yaw));
  for (const [side, s] of [['l', 'R'], ['r', 'L']]) { const target = tg[side]; if (!target) continue; const U = B[s + '_UpperArm'], F = B[s + '_Forearm'], H = B[s + '_Hand'], sg = s === 'L' ? 1 : -1;
    for (let it = 0; it < 2; it++) { const S0 = wpos(U), a = wpos(F).distanceTo(S0), b = wpos(H).distanceTo(wpos(F)), palm = H.localToWorld(new T(8.5, 0, 0)), hk = palm.distanceTo(wpos(H));
      const wrist = target.clone().addScaledVector(S0.clone().sub(target).normalize(), hk), d = wrist.clone().sub(S0), D = clamp(d.length(), Math.abs(a - b) + 0.02, (a + b) * 0.999); d.normalize();
      const pl = (o.pole && o.pole[side]) || [0.55, -1, -0.35], pole = left.clone().multiplyScalar(sg * pl[0]).add(new T(0, pl[1], 0)).addScaledVector(fwd, pl[2]); pole.addScaledVector(d, -pole.dot(d)).normalize();
      const x = (a * a - b * b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, a * a - x * x)); aimB(U, F, S0.clone().addScaledVector(d, x).addScaledVector(pole, h)); aimB(F, H, S0.clone().addScaledVector(d, D)); }
    if (o.grip) for (let f = 1; f < 5; f++) for (const j of ['', '1', '2']) { const bn = B[`${s}_Finger${f}${j}`]; if (bn) { bn.rotateZ(o.grip * (j ? 0.6 : 0.4)); bn.updateWorldMatrix(false, true); } } }
  c.root.updateMatrixWorld(true); c.head.position.copy(c.root.worldToLocal(B.Head.localToWorld(new T(9, 3, 0)))); c.head.updateMatrixWorld(true); }
export function reach(c, tg = {}, o = {}) { wrapFoot(c); const prev = c._foot; const f = () => { if (prev) prev(); armIK(c, tg, o); }; armIK(c, tg, o); c._foot = f; return c; }
// people3d's pace() learns a walk's speed from the first two walkTo calls it sees for an (a, b, u0, u1) key, so the stride
// depended on which frame rendered first (qa.py renders out of order). Prime each key once with a fixed pair at the
// middle, du/dt = 1 (1.3 for runs), so the speed is always D / (t1 - t0) and every pose is a pure function of t.
const PRIMED = new Set();
function primePace(c, cam, o, ry, expr, opt) { const key = [o.a.x, o.a.z, o.b.x, o.b.z, o.t0, o.t1].map((x) => x.toFixed(3)).join(); if (PRIMED.has(key)) return; PRIMED.add(key);
  const um = (o.t0 + o.t1) / 2, d = Math.min(0.01, (o.t1 - o.t0) / 10); c.walkTo(cam, o.a, o.b, um, o.t0, o.t1, ry, 'walk', expr, -1e4, opt); c.walkTo(cam, o.a, o.b, um + d * (opt.run ? 1.3 : 1), o.t0, o.t1, ry, 'walk', expr, -1e4 + d, opt); }   // runs: 1.3x stride, so cadence stays well under the 4.6 steps/s whirr limit
export function footPose(c, t, mode = 'stand', o = {}) { wrapFoot(c); const cam = o.cam || null, expr = o.expr || 'focus', base = { k2cam: o.k2cam ?? 0, look3d: o.look ?? 0.3, ...(o.extra || {}) };
  if (mode === 'run' || mode === 'jog' || mode === 'limp' || mode === 'walk') { const ry = o.ry ?? Math.atan2(o.b.x - o.a.x, o.b.z - o.a.z);
    const f = clamp((t - o.t0) / (o.t1 - o.t0)), u = o.eased ? t : f <= 0 ? o.t0 : f >= 1 ? o.t1 : o.t0 + (o.t1 - o.t0) * (0.5 - Math.sin(Math.asin(1 - 2 * f) / 3));   // sticky walkTo eases a -> b (smoothstep): invert it, so the run is at constant speed
    const opt = { ...base, run: mode === 'run' || mode === 'jog', ...(mode === 'limp' ? { hl: [-0.12, 0.62, 0.12], grip: 0.6 } : {}) };
    primePace(c, cam, o, ry, expr, opt);
    c.walkTo(cam, o.a, o.b, u, o.t0, o.t1, ry, 'walk', expr, t, { ...base, run: mode === 'run' || mode === 'jog', ...(mode === 'limp' ? { hl: [-0.12, 0.62, 0.12], grip: 0.6 } : {}) }); }
  else if (mode === 'down') c.place(cam, o.p, o.ry ?? 0, 'kneel', expr, t, { ...base, hl: [-0.1, 0.32, 0.36], hr: [-0.02, 0.36, 0.3], grip: 0.8 });
  else if (mode === 'celebrate') c.place(cam, o.p, o.ry ?? 0, 'cheer', expr, t, base);
  else c.place(cam, o.p, o.ry ?? 0, o.pose || 'idle', expr, t, { ...base, still: o.still ?? false });
  if (!c.bones) return c;   // a flat (sticky) figure has no bones: the pose above is the whole job
  const f = () => applyFoot(c, mode, o); f(); c._foot = f; return c; }
