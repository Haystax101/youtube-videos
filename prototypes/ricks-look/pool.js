// Olympic aquatics hall + underwater view for the Ricks look (ep 029 "The sport that keeps kicking people in the head").
// 1 unit = 1 m, y up. WATER LEVEL y = 0, deck top y = DECK_Y (0.12). MeshStandard + baked ink normals (interiors.js
// makeKit) so tone.js wraps the set; water, glass, crowd cards, rays and bubbles are MeshBasic / sprites in skipTone.
//
//   import * as PL from '../../prototypes/ricks-look/pool.js';
//
// ---- SETS (indoor: userData.indoor/light/sunDir/lamps/skipTone/fog/noClouds/update/marks/cams, ready for X.addSet) ----
//   const HALL = X.addSet('pool', PL.poolHall(THREE, {}))        the aquatics hall (shots_a.js registers it as SETS.pool;
//                                                                 shots_b.js should REUSE X.SETS.pool, not build a 2nd copy)
//   const UNDER = X.addSet('poolUnder', PL.poolUnder(THREE, {}))  the same basin seen from below the surface (SETS.poolUnder)
//   Pool basin (both sets, set-local): x -12.5 .. 12.5 (25 m, lanes run along x), z -15 .. 0, floor y = -3 (POOL).
//   Near deck z 0 .. 7 (camera side), near stands z 7.5 .. 17 (rising to +z, facing -z); far deck z -15 .. -19,
//   far stands z -19.5 .. -31 (rising to -z, facing +z), scoreboard + windows on the far wall; glass end walls at x = +-19.
//   Routine area (no lane ropes): x -6 .. 6, z -1 .. -8. Lane ropes only at z < -9 (userData.ropes, a Group).
//   Shadows: the page puts the indoor sun at the set origin, shadow box +-9 m, so stage the action near (0, 0, -3).
//
//   HALL.userData:
//     update(t, shot)            water time, crowd, clock, flags. Per-shot options read from the SHOT object:
//                                  shot.poolSun  Vector3 toward the light (default PL.HALL_SUN), shot.crowd 0..1 (cheer
//                                  level; or a fn(t)), shot.clock (pace-clock speed multiplier, default 1),
//                                  shot.clockAt (set-local Vector3: move the 2nd pace clock there for this shot; shot.clockYaw)
//     water                      the water mesh; water.userData.rings(list) each frame: list of [x, z, r, a] SET-LOCAL foam
//                                rings round swimmers (max 12; r ~0.25 for a head, a 0..1). PL.ringsFor(set, cast) helps.
//     setCrowd(k)                cheer level 0..1 (arms up, jumping) for this frame (update() resets from shot.crowd)
//     clock                      the pace clock group (userData.update(t, speed))
//     ropes                      lane ropes group;  board: the scoreboard mesh;  judges: judges'-table group
//     marks (set-local Vector3; add HALL.position or use X.mk(HALL, name)):
//       routine (0, 0, -3.5) centre of the routine in the water; you (0.6, 0, -2.4) "you" in the water (y = water);
//       deckEdge (0, DECK_Y, 0.55) near deck at the pool edge; deckIn (-9, DECK_Y, 4.5) where "you" walks in from;
//       coach (-2.6, DECK_Y, 1.6); bench (-4.0, DECK_Y, 2.6) team bench seat centre (sit at y 0.47);
//       doctor (-3.2, DECK_Y, 2.2); judgeSeats [3 x Vector3] seat points (sit height 0.47) facing -z; judgeTable (6, DECK_Y, 3.2);
//       clock (pace clock face centre, on the far deck), board (scoreboard centre)
//     cams ({p, l} set-local): wide (establishing over the pool from the near stands), deck (near deck, front 3/4 on
//       the routine), low (just above the water looking at the routine), judges (from over the water looking +z at the
//       judges' table and the near stands), bench (front 3/4 on the team bench / doctor spot)
//
//   UNDER.userData:
//     update(t, shot)            caustics, rays, bubbles, sway. shot.under = { sway: 1 } scales the gentle camera-free sway
//                                of rays and particles.
//     bubbles                    PL.bubbles emitter: bubbles.emit(p, t0, { n, spread, rise, size }) with p a SET-LOCAL
//                                Vector3; register bursts while building shots (absolute times); bubbles.trail(fn,
//                                t0, t1, rate) a steady stream from fn() (set-local) between t0 and t1
//     marks: routine (0, -1.2, -3.5) (mid-water), you (0.6, -1.2, -2.4), floor (0, -3, -3.5); cams: front (eye level
//       at -1.2 m, front 3/4 on the routine), up (from below looking up at the surface), wide
//
// ---- SWIMMERS (makeSticky helpers) ----
//   const c = makeSticky(THREE, PL.swimmerSpec(seed, { cap, capC, hair, suit }))      suit: index into PL.SUITS (default 0 = team)
//   PL.dressSwimmer(THREE, c, { suit, clip: true, headpiece: true })   repaints the torso as a sequinned swimsuit, adds a
//       jewelled headpiece on the gelatin bun, a nose clip (c.pool.clip) and puffed cheeks (c.pool.cheeks, hidden). It
//       patches c.face so face props follow the sliding face: nothing to call per frame. c.pool.clip.visible / cheeks.visible.
//       Call BEFORE X.addCast(c).
//   PL.legPose(c, fl, fr)        thick tapered legs with pointed toes aimed at body-space foot targets (null = noodles back)
//   PL.hideShadows(c, hide=true) drop (or bring back) the contact / foot shadow blobs (people in water)
//   PL.eggbeater(t, ph, amp)     -> { fl, fr } pose overrides: treading-water leg circles (vertical in water)
//   PL.scull(t, ph, amp, y)      -> { hl, hr } sculling hands at the waist (or at y)
//   PL.flip(c, k)                after place(): rotate the figure head-down by k (0..1) about its waist; returns the
//                                world y offset applied (root moved so the waist stays put)
//   PL.inWater(p, depth)         world Vector3 for a swimmer root so the head centre is `depth` above the water (head
//                                centre is 1.60 m over the root): inWater(V(x, 0, z), 0.3) = chin at the waterline
//   PL.ringsFor(set, list)       [x, z, r, a] set-local foam rings from characters (heads' world xz) for water.rings()
//   PL.faceXY(c)                 face-frame -> metres helper (where the face currently sits on the head; x slides with turn)
//
// ---- PROPS (all Groups, ink-ready, every mesh userData.noCheck) ----
//   PL.noseClip(T), PL.gelatinJar(T), PL.gelBrush(T), PL.whistle(T) (with lanyard loop, wear on c.body at (0, 1.22, 0.16)),
//   PL.clipboard(T), PL.penlight(T) (userData.tip: local point of the light), PL.towel(T, { color, stripe }) (drape round
//   the shoulders: c.body.add(towel); towel.position.set(0, 1.0, 0)), PL.towelFolded(T), PL.icePack(T), PL.scoreCard(T, text),
//   PL.headpiece(T), PL.swimCapProp(T, color), PL.kickboard(T, color)
//   PL.splash(T) -> Group; splash.userData.set(k 0..1, size): a 3D water crown + droplets (use instead of fx 'splash')
//   PL.bubbles(T, n) -> emitter (see UNDER.userData.bubbles)
//   PL.paceClock(T), PL.scoreboard(T), PL.crowdStand(T, o), PL.judgesTable(T)
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { addInk } from '../smol-look/bighead.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
export const DECK_Y = 0.12, WATER_Y = 0;
export const POOL = { x0: -12.5, x1: 12.5, z0: -15, z1: 0, depth: 3 };
const LANES = 6, LANE_W = 2.5;

// ================================================================ textures / materials =================================
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
// small square tiles, 1 m per texture repeat (n tiles across)
function tileTex(T, { base = '#bfeaf0', grout = '#eaf8fa', n = 4, seed = 3, vary = 0.04 } = {}) {
  return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = K.jitter(base, 1 + (r() - 0.5) * vary * 2, (r() - 0.5) * 4); x.fillRect(i * s, j * s, s, s);
      const g = x.createLinearGradient(i * s, j * s, i * s + s, j * s + s); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.04)'); x.fillStyle = g; x.fillRect(i * s, j * s, s, s); }
    x.fillStyle = grout; hx.fillStyle = '#4a4a4a'; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 3, 0, 6, h); x.fillRect(0, i * s - 3, w, 6); hx.fillRect(i * s - 3, 0, 6, h); hx.fillRect(0, i * s - 3, w, 6); } }, { strength: 1.6 });
}
function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o });
  const X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS, ...o });
  const deck = tileTex(T, { base: '#eae6dc', grout: '#d2cdc0', n: 4, seed: 5, vary: 0.03 }), poolT = tileTex(T, { base: '#a6e4ee', grout: '#dcf6fa', n: 6, seed: 7 });
  const wallP = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9); x.fillStyle = '#eef1f4'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(220,226,232)', 'rgb(250,252,255)'], 0.05, 0.1, 20, 80);
    for (let i = 0; i <= 2; i++) { x.fillStyle = 'rgba(90,100,120,.25)'; x.fillRect(0, i * h / 2 - 2, w, 4); x.fillRect(i * w / 2 - 2, 0, 4, h); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, i * h / 2 - 2, w, 4); hx.fillRect(i * w / 2 - 2, 0, 4, h); } }, { strength: 1.4 });
  return { deck: X(deck, { roughness: 0.55 }), poolTile: X(poolT, { roughness: 0.3 }), wall: X(wallP, { roughness: 0.8 }),
    white: S({ color: '#f4f6f8', roughness: 0.45 }), steel: S({ color: '#d8dee6', roughness: 0.35, metalness: 0.3 }), chrome: S({ color: '#e8eef4', roughness: 0.18, metalness: 0.7 }),
    navy: S({ color: '#1f3f8a', roughness: 0.5 }), blue: S({ color: '#2a7ae0', roughness: 0.45 }), teal: S({ color: '#1fb0b8', roughness: 0.45 }), aqua: S({ color: '#5ad8e6', roughness: 0.4 }),
    red: S({ color: '#e0302a', roughness: 0.45 }), yellow: S({ color: '#ffc81e', roughness: 0.45 }), orange: S({ color: '#ff7a1e', roughness: 0.45 }), green: S({ color: '#2ab86a', roughness: 0.5 }),
    pink: S({ color: '#ff5aa0', roughness: 0.45 }), purple: S({ color: '#8a4ae0', roughness: 0.5 }), dark: S({ color: '#30343e', roughness: 0.55 }), black: S({ color: '#24262c', roughness: 0.4 }),
    grate: S({ color: '#f2f4f2', roughness: 0.5 }), coping: S({ color: '#f6f4ee', roughness: 0.4 }), rubber: S({ color: '#3a3e48', roughness: 0.9 }), wood: S({ color: '#c89a62', roughness: 0.7 }),
    cloth: S({ color: '#2a5ad0', roughness: 0.9 }), glassF: S({ color: '#7ac8f0', roughness: 0.1, emissive: '#3a8ac0', emissiveIntensity: 0.25 }) }; }); }
const noCheck = (o) => { o.traverse(q => (q.userData.noCheck = true)); return o; };
const hideInk = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; }); return o; };

// ================================================================ caustics GLSL =========================================
const CAUS = /* glsl */`
float causP(vec2 p, float t) { vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++) { float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten))); }
  c /= 4.0; c = 1.17 - pow(c, 1.4); return clamp(pow(abs(c), 8.0), 0.0, 2.0); }
float caus(vec2 p, float t) { return causP(mod(p, 6.2831853) , t); }
float causU(vec2 p, float t) { return causP(mod(p, 6.2831853) - 250.0, t); }
`;

// ================================================================ water (seen from above) ==============================
// Opaque MeshBasic: the floor tiles, lane stripes and caustics are traced in the shader (refracted view ray to the floor
// or wall), deepening with distance, a fresnel ceiling reflection, ripple glints and foam rings round swimmers.
export function poolWater(T, o = {}) {
  const P = { ...POOL, ...(o.pool || {}) }, Wd = P.x1 - P.x0, Dd = P.z1 - P.z0;
  const geo = new T.PlaneGeometry(Wd, Dd, 1, 1).rotateX(-Math.PI / 2); geo.translate((P.x0 + P.x1) / 2, 0, (P.z0 + P.z1) / 2);
  const m = new T.MeshBasicMaterial({ color: '#ffffff' });
  const U = { uT: { value: 0 }, uO: { value: new T.Vector3() }, uBox: { value: new T.Vector4(P.x0, P.x1, P.z0, P.z1) }, uD: { value: P.depth },
    uTileA: { value: new T.Color('#bdeef4') }, uTileB: { value: new T.Color('#e6fbfd') }, uLane: { value: new T.Color('#14306e') }, uDeep: { value: new T.Color('#0a8fd0') }, uShal: { value: new T.Color('#3fe0e8') },
    uRefl: { value: new T.Color('#f2fbff') }, uReflH: { value: new T.Color('#bfe6ff') }, uFoam: { value: new T.Color('#ffffff') }, uR: { value: Array.from({ length: 12 }, () => new T.Vector4(0, 0, 0, 0)) } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vWP; uniform float uT, uD; uniform vec3 uO; uniform vec4 uBox; uniform vec3 uTileA, uTileB, uLane, uDeep, uShal, uRefl, uReflH, uFoam; uniform vec4 uR[12];
${CAUS}
float tiles(vec2 q, float n) { vec2 f = abs(fract(q * n) - 0.5); return smoothstep(0.43, 0.47, max(f.x, f.y)); }
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 { vec3 p = vWP - uO, cam = cameraPosition - uO; vec3 d = normalize(p - cam);
   // ripples: small travelling waves + rings round swimmers
   vec2 q = p.xz; float t = uT;
   vec2 rn = vec2(sin(q.x * 3.1 + t * 1.6) * 0.5 + sin(q.y * 2.3 - t * 1.2 + q.x * 0.7) * 0.5, cos(q.y * 2.7 + t * 1.4) * 0.5 + sin((q.x + q.y) * 4.3 - t * 2.1) * 0.4) * 0.06;
   float foam = 0.0, rip = 0.0;
   for (int i = 0; i < 12; i++) { vec4 R = uR[i]; if (R.w <= 0.0) continue; vec2 dv = q - R.xy; float dd = length(dv), a = atan(dv.y, dv.x);
     float edge = R.z + 0.035 * sin(a * 7.0 + t * 4.0) + 0.02 * sin(a * 13.0 - t * 6.0);
     foam = max(foam, R.w * (1.0 - smoothstep(0.0, 0.07, abs(dd - edge))) * step(0.0, dd - R.z * 0.55));
     foam = max(foam, R.w * 0.85 * (1.0 - smoothstep(0.0, 0.035, abs(dd - edge - 0.12 - 0.03 * sin(a * 5.0 + t * 3.0)))) * smoothstep(0.4, 0.9, sin(a * 9.0 + t * 2.0) * 0.5 + 0.5));
     float w = sin((dd - t * 0.55) * 22.0) * exp(-max(0.0, dd - R.z) * 2.2) * R.w * step(R.z, dd);
     rip += w; rn += normalize(dv + 1e-4) * w * 0.05; }
   vec3 n = normalize(vec3(rn.x, 1.0, rn.y));
   vec3 r = refract(d, n, 1.0 / 1.33);
   // trace to the floor (y = -uD) or the nearest wall
   float sF = (-uD - p.y) / min(r.y, -1e-3);
   float sX = r.x > 0.0 ? (uBox.y - p.x) / r.x : (uBox.x - p.x) / min(r.x, -1e-5);
   float sZ = r.z > 0.0 ? (uBox.w - p.z) / r.z : (uBox.z - p.z) / min(r.z, -1e-5);
   float s = min(sF, min(sX, sZ)); vec3 h = p + r * s;
   vec3 col; float lane = 0.0;
   if (s == sF) { col = mix(uTileA, uTileB, tiles(h.xz, 4.0));
     // lane stripes along x at lane centres, a T bar 2 m from each end wall
     float zc = (uBox.w - h.z) / ${LANE_W.toFixed(2)}; float fz = abs(fract(zc) - 0.5) * ${LANE_W.toFixed(2)};
     float inX = step(uBox.x + 2.0, h.x) * step(h.x, uBox.y - 2.0);
     lane = (1.0 - smoothstep(0.12, 0.14, fz)) * inX;
     float tbar = (1.0 - smoothstep(0.5, 0.52, fz)) * ((1.0 - smoothstep(0.12, 0.14, abs(h.x - uBox.x - 2.0))) + (1.0 - smoothstep(0.12, 0.14, abs(h.x - uBox.y + 2.0))));
     lane = max(lane, tbar * step(zc, ${LANES.toFixed(1)}));
   } else { vec2 wq = s == sX ? h.zy : h.xy; col = mix(uTileA, uTileB, tiles(wq, 4.0)) * 0.92;
     float wl = (1.0 - smoothstep(0.12, 0.14, abs(fract((uBox.w - h.z) / ${LANE_W.toFixed(2)}) - 0.5) * ${LANE_W.toFixed(2)})) * step(h.y, -0.3) * step(-1.3, h.y) * float(s == sX);
     lane = wl; }
   col = mix(col, uLane, lane * 0.9);
   float cs = caus(h.xz * 0.9 + vec2(h.y * 0.3), t * 0.55);
   col *= 0.78 + 0.55 * cs;
   float fogK = 1.0 - exp(-s * 0.28);
   col = mix(col * uShal * 1.35, uDeep, fogK * 0.82);
   // fresnel reflection of the bright hall
   float fr = 0.03 + 0.85 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);
   vec3 refl = mix(uReflH, uRefl, smoothstep(-0.05, 0.4, reflect(d, n).y));
   col = mix(col, refl, fr);
   // glints on ripple crests
   float gl = smoothstep(0.78, 0.95, sin(q.x * 9.0 + t * 2.3 + sin(q.y * 7.0 - t * 1.7) * 1.4) * sin(q.y * 8.0 - t * 1.9));
   col += vec3(0.5, 0.6, 0.6) * gl * (0.35 + 0.65 * fr) * (1.0 - smoothstep(6.0, 22.0, length(p - cam)));
   col += vec3(0.25, 0.32, 0.34) * clamp(rip, 0.0, 1.0);
   col = mix(col, uFoam, clamp(foam, 0.0, 1.0));
   diffuseColor.rgb = col; }`); };
  m.customProgramCacheKey = () => 'poolWater1';
  const mesh = new T.Mesh(geo, m); mesh.receiveShadow = false; mesh.castShadow = false; mesh.name = 'poolWater'; mesh.userData.noCheck = true; mesh.userData.inkClass = 'silhouette'; mesh.userData.U = U;
  mesh.userData.rings = (list = []) => { for (let i = 0; i < 12; i++) { const v = list[i]; U.uR.value[i].set(...(v ? [v[0], v[1], v[2] ?? 0.25, v[3] ?? 1] : [0, 0, 0, 0])); } };
  return mesh;
}

// ================================================================ crowd cards ==========================================
// one atlas, 8 people x (arms down | arms up), drawn in the Ricks style (white oval head, small eyes, bean torso)
const CROWD_COLS = ['#e8402e', '#2a7ae0', '#ffc81e', '#2ab86a', '#ff5aa0', '#8a4ae0', '#ff8a1e', '#f4f2ec'];
function crowdAtlas(T) { return cache(T, 'crowdAtlas', () => canvasTex(T, 1024, 512, (x) => {
  const INK = '#17121c'; x.lineJoin = 'round'; x.lineCap = 'round';
  for (let v = 0; v < 8; v++) for (let up = 0; up < 2; up++) { const ox = v * 128, oy = up * 256; x.save(); x.translate(ox, oy);
    const shirt = CROWD_COLS[v], hair = ['#3a2416', '#6a3a1a', '#1a1414', '#c08a3a', '#2a1a12', '#8a5a2a', '#141010', '#5a3418'][v];
    // arms
    x.lineWidth = 11; x.strokeStyle = INK;
    const arm = (a, b, c, d) => { x.strokeStyle = INK; x.lineWidth = 13; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.strokeStyle = '#9a7a88'; x.lineWidth = 7; x.stroke(); };
    if (up) { arm(40, 150, 20, 70); arm(88, 150, 108, 70); if (v % 3 === 0) { x.fillStyle = ['#e8402e', '#2a7ae0', '#ffc81e'][v % 3 === 0 ? (v / 3) % 3 : 0]; x.strokeStyle = INK; x.lineWidth = 4; x.fillRect(104, 40, 22, 16); x.strokeRect(104, 40, 22, 16); } }
    else { arm(38, 160, 30, 215); arm(90, 160, 98, 215); }
    // torso (bean)
    x.beginPath(); x.ellipse(64, 196, 36, 56, 0, Math.PI, 0); x.lineTo(100, 252); x.lineTo(28, 252); x.closePath(); x.fillStyle = shirt; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(78, 150, 22, 100);
    // head
    x.beginPath(); x.ellipse(64, 104, 40, 36, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (v % 4 !== 3) { x.beginPath(); x.ellipse(64, 84, 40, 20, 0, Math.PI, 0); x.fillStyle = hair; x.fill(); x.lineWidth = 5; x.stroke(); }
    else { x.fillStyle = ['#e8402e', '#2a7ae0'][v % 2]; x.beginPath(); x.ellipse(64, 80, 38, 18, 0, Math.PI, 0); x.fill(); x.lineWidth = 5; x.stroke(); x.fillRect(64, 76, 44, 8); }
    x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(64 + s * 13, 106, 4.5, 6, 0, 0, TAU); x.fill(); }
    x.lineWidth = 4; x.beginPath(); if (up) x.ellipse(64, 122, 9, 7, 0, 0, TAU); else { x.moveTo(54, 120); x.quadraticCurveTo(64, 128, 74, 120); } x.stroke(); if (up) { x.fillStyle = '#7a2a3a'; x.fill(); }
    x.restore(); } })); }
// rows of seated spectators on stepped stands. o: { x0, x1, z0, dz (row step, sign = rising direction), y0, dy, rows,
// face (0 = facing +z, PI = facing -z), fill 0..1, seed }. update(t, k) bobs them (k 0..1 cheer: arms up, jumping)
export function crowdStand(T, o = {}) {
  const r = K.rng(o.seed ?? 11), rows = o.rows ?? 10, x0 = o.x0 ?? -17, x1 = o.x1 ?? 17, sp = o.sp ?? 0.62, list = [];
  for (let j = 0; j < rows; j++) for (let x = x0; x <= x1; x += sp) { if (r() > (o.fill ?? 0.86)) continue;
    list.push({ x: x + (r() - 0.5) * 0.12, y: (o.y0 ?? 0.5) + j * (o.dy ?? 0.5), z: (o.z0 ?? 8) + j * (o.dz ?? 0.85), v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, cheer: r() }); }
  const geo = new T.PlaneGeometry(0.62, 1.24); geo.translate(0, 0.62, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas(T), alphaTest: 0.5, side: T.DoubleSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute vec2 aCell;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vMapUv + aCell) * vec2(0.125, 0.5);'); };
  m.customProgramCacheKey = () => 'crowdCard';
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false;
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), S3 = new T.Vector3(1, 1, 1), P3 = new T.Vector3(), E = new T.Euler();
  const update = (t, k = 0) => { list.forEach((p, i) => { const up = p.cheer < 0.25 + 0.7 * k ? 1 : 0, j = up ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.16 * k : Math.sin(t * 1.3 * p.f + p.ph) * 0.012;
      P3.set(p.x, p.y + j, p.z); E.set(0, (o.face ?? 0) + Math.sin(t * 0.7 + p.ph) * 0.12, Math.sin(t * 2 * p.f + p.ph) * (0.03 + 0.06 * k * up)); Q.setFromEuler(E); M4.compose(P3, Q, S3); mesh.setMatrixAt(i, M4);
      cell.setXY(i, p.v, up); });
    mesh.instanceMatrix.needsUpdate = true; cell.needsUpdate = true; };
  update(0, 0); mesh.userData.update = update; mesh.userData.count = list.length; return mesh;
}

// ================================================================ hall pieces ==========================================
export function scoreboard(T, o = {}) { const g = new T.Group(), k = makeKit(T, g), M = mats(T), W = o.w ?? 9, H = o.h ?? 4.2;
  const tex = canvasTex(T, 1024, 480, (x, w, h) => { x.fillStyle = '#0c1020'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1fb0e8'; x.fillRect(0, 0, w, 78); x.fillStyle = '#ffffff'; x.font = '800 54px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText(o.title ?? 'ARTISTIC SWIMMING', w / 2, 58);
    const rows = o.rows ?? [['1', 'TEAM FREE', '96.40'], ['2', 'TEAM TECH', '94.85'], ['3', 'DUET', '93.20'], ['4', 'SOLO', '91.75']];
    x.font = '800 50px Poppins, sans-serif';
    rows.forEach((rw, i) => { const y = 150 + i * 82; x.fillStyle = i ? '#ffd23a' : '#ff9a2a'; x.textAlign = 'left'; x.fillText(rw[0], 40, y); x.fillStyle = '#f2f6ff'; x.fillText(rw[1], 110, y); x.textAlign = 'right'; x.fillStyle = '#5aff8a'; x.fillText(rw[2], w - 40, y);
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(30, y + 18, w - 60, 3); });
    // LED dot grid
    x.fillStyle = 'rgba(0,0,0,.28)'; for (let yy = 0; yy < h; yy += 6) x.fillRect(0, yy, w, 2); for (let xx = 0; xx < w; xx += 6) x.fillRect(xx, 0, 2, h); });
  k.box(W + 0.4, H + 0.4, 0.4, M.black, 0, 0, -0.2, { r: 0.05, cast: false });
  const scr = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, toneMapped: true })); scr.position.z = 0.02; scr.userData.inkClass = 'hidden'; g.add(scr);
  k.box(W + 0.6, 0.25, 0.5, M.blue, 0, -H / 2 - 0.3, -0.15, { r: 0.04, cast: false }); g.userData.screen = scr; return noCheck(g); }

export function paceClock(T, o = {}) { const g = new T.Group(), k = makeKit(T, g), M = mats(T), R = o.r ?? 0.75;
  const tex = canvasTex(T, 512, 512, (x, w) => { const c = w / 2; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(c, c, c - 4, 0, TAU); x.fill();
    const q = ['#e8402e', '#2a7ae0', '#2ab86a', '#ffc81e']; for (let i = 0; i < 4; i++) { x.fillStyle = q[i]; x.beginPath(); x.moveTo(c, c); x.arc(c, c, c - 30, -Math.PI / 2 + i * Math.PI / 2, -Math.PI / 2 + (i + 1) * Math.PI / 2); x.closePath(); x.globalAlpha = 0.16; x.fill(); x.globalAlpha = 1; }
    x.strokeStyle = '#17121c'; x.lineWidth = 14; x.beginPath(); x.arc(c, c, c - 10, 0, TAU); x.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU - Math.PI / 2, L = i % 5 ? 18 : 40; x.lineWidth = i % 5 ? 4 : 9; x.beginPath(); x.moveTo(c + Math.cos(a) * (c - 24), c + Math.sin(a) * (c - 24)); x.lineTo(c + Math.cos(a) * (c - 24 - L), c + Math.sin(a) * (c - 24 - L)); x.stroke(); }
    x.fillStyle = '#17121c'; x.font = '800 54px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - Math.PI / 2; x.fillText(String(i * 5), c + Math.cos(a) * (c - 112), c + Math.sin(a) * (c - 112)); } });
  k.cyl(R + 0.08, R + 0.08, 0.14, M.navy, 0, 0, -0.04, { rot: [Math.PI / 2, 0, 0], seg: 40, cast: false });
  const face = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshStandardMaterial({ map: tex, roughness: 0.4 })); face.position.z = 0.035; g.add(face);
  const hands = [['#e8402e', 0.92, 0.035], ['#17121c', 0.66, 0.05]].map(([c, L, w], i) => { const h = new T.Group(); h.position.z = 0.05 + i * 0.012; g.add(h);
    k.box(w, R * L, 0.02, new T.MeshStandardMaterial({ color: c, roughness: 0.4 }), 0, R * L / 2 - 0.06, 0, { p: h, r: 0.006, cast: false }); return h; });
  k.cyl(0.05, 0.05, 0.04, M.chrome, 0, 0, 0.08, { rot: [Math.PI / 2, 0, 0], cast: false });
  // stand: a pole on a weighted base (the far deck); o.wall = true hangs it instead
  if (!o.wall) { k.cyl(0.06, 0.06, 2.2, M.steel, 0, -1.3, -0.1, { seg: 12 }); k.cyl(0.4, 0.45, 0.12, M.navy, 0, -2.36, -0.1, { seg: 24 }); }
  g.userData.update = (t, speed = 1) => { hands[0].rotation.z = -t * speed * TAU / 60; hands[1].rotation.z = -t * speed * TAU / 3600; };
  g.userData.face = face; return noCheck(g); }

export function scoreCard(T, text = '9.5', o = {}) { const g = new T.Group(), k = makeKit(T, g), M = mats(T);
  const tex = canvasTex(T, 256, 192, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = o.rim ?? '#1f3f8a'; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#17121c'; x.font = '800 120px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 6); });
  const Wc = o.w ?? 0.34, Hc = Wc * 0.75;
  k.box(Wc + 0.02, Hc + 0.02, 0.012, M.navy, 0, 0.2 + Hc / 2, 0, { r: 0.004 });
  const f = new T.Mesh(new T.PlaneGeometry(Wc, Hc), new T.MeshBasicMaterial({ map: tex })); f.position.set(0, 0.2 + Hc / 2, 0.008); f.userData.inkClass = 'hidden'; g.add(f);
  const b = f.clone(); b.rotation.y = Math.PI; b.position.z = -0.008; g.add(b);
  k.cyl(0.012, 0.012, 0.24, M.wood, 0, 0.1, 0, { seg: 8 });
  return noCheck(g); }   // held by the handle: hand at the group origin, card above it

export function judgesTable(T, o = {}) { const g = new T.Group(), k = makeKit(T, g), M = mats(T), L = o.len ?? 4.2;
  // long table (front faces -z, toward the pool), a printed skirt, papers, bottles, monitors, three chairs behind
  k.box(L, 0.06, 0.9, M.white, 0, 0.76, 0, { r: 0.015 });
  const skirt = canvasTex(T, 1024, 192, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#1f3f8a'); gr.addColorStop(0.5, '#1fa0e0'); gr.addColorStop(1, '#1f3f8a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 10; for (let i = 0; i < 3; i++) { x.beginPath(); for (let u = 0; u <= w; u += 16) x.lineTo(u, 120 + i * 22 + Math.sin(u * 0.02 + i) * 10); x.stroke(); }
    x.fillStyle = '#ffffff'; x.font = '800 92px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('JUDGES', w / 2, 100); });
  const sk = new T.Mesh(new T.PlaneGeometry(L, 0.7), new T.MeshStandardMaterial({ map: skirt, roughness: 0.8 })); sk.position.set(0, 0.38, -0.46); sk.rotation.y = Math.PI; g.add(sk);
  for (const sx of [-1, 1]) k.box(0.05, 0.72, 0.85, M.white, sx * (L / 2 - 0.05), 0.37, 0, { r: 0.01 });
  for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.3;
    k.box(0.36, 0.005, 0.26, M.white, x + 0.2, 0.795, -0.05, { r: 0, rot: [0, 0.2, 0] }); k.box(0.3, 0.004, 0.22, new T.MeshStandardMaterial({ color: '#ffe9a8', roughness: 0.9 }), x - 0.25, 0.795, 0.0, { r: 0 });
    k.cyl(0.035, 0.035, 0.2, new T.MeshStandardMaterial({ color: '#5ac8ff', roughness: 0.15 }), x - 0.5, 0.89, -0.2, { seg: 10 }); k.cyl(0.02, 0.02, 0.03, M.blue, x - 0.5, 1.005, -0.2, { seg: 8 });
    // chair (seat at 0.47, set back from the table edge)
    const c = k.group(x, 0, 0.62); k.box(0.48, 0.07, 0.46, M.navy, 0, 0.44, 0, { p: c, r: 0.02 }); k.box(0.46, 0.5, 0.06, M.navy, 0, 0.75, 0.22, { p: c, r: 0.02 });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.02, 0.02, 0.42, M.steel, a * 0.2, 0.21, b * 0.18, { p: c, seg: 6 }); }
  // a little name plate per judge
  for (let i = 0; i < 3; i++) k.box(0.36, 0.1, 0.06, M.navy, (i - 1) * 1.3, 0.84, -0.36, { r: 0.01, rot: [-0.3, 0, 0] });
  g.userData.seats = [-1, 0, 1].map(i => new T.Vector3(i * 1.3, 0.47, 0.62));
  return noCheck(g); }

// simple painted national-style flags for hanging banners (stripes and discs only)
function bannerTex(T, i) { return cache(T, 'banner' + i, () => canvasTex(T, 256, 384, (x, w, h) => {
  const F = [() => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8202a'; x.beginPath(); x.arc(w / 2, h / 2, 62, 0, TAU); x.fill(); },
    () => { const c = ['#1f8a3a', '#ffffff', '#d8202a']; for (let j = 0; j < 3; j++) { x.fillStyle = c[j]; x.fillRect(0, j * h / 3, w, h / 3 + 1); } },
    () => { const c = ['#17121c', '#d8202a', '#ffc81e']; for (let j = 0; j < 3; j++) { x.fillStyle = c[j]; x.fillRect(j * w / 3, 0, w / 3 + 1, h); } },
    () => { x.fillStyle = '#1f9a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(w / 2, 40); x.lineTo(w - 20, h / 2); x.lineTo(w / 2, h - 40); x.lineTo(20, h / 2); x.closePath(); x.fill(); x.fillStyle = '#1f3f9a'; x.beginPath(); x.arc(w / 2, h / 2, 58, 0, TAU); x.fill(); },
    () => { const c = ['#1f5ab8', '#ffffff', '#d8202a']; for (let j = 0; j < 3; j++) { x.fillStyle = c[j]; x.fillRect(0, j * h / 3, w, h / 3 + 1); } },
    () => { x.fillStyle = '#d8202a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(w / 2 - 26, 50, 52, h - 100); x.fillRect(40, h / 2 - 26, w - 80, 52); },
    () => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8202a'; x.fillRect(0, 0, 64, h); x.fillRect(w - 64, 0, 64, h); x.fillStyle = '#d8202a'; x.beginPath(); x.moveTo(w / 2, h / 2 - 60); x.lineTo(w / 2 + 40, h / 2 + 30); x.lineTo(w / 2 - 40, h / 2 + 30); x.closePath(); x.fill(); },
    () => { for (let j = 0; j < 9; j++) { x.fillStyle = j % 2 ? '#ffffff' : '#1f5ab8'; x.fillRect(0, j * h / 9, w, h / 9 + 1); } }];
  F[i % F.length](); const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(0.5, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.15)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#17121c'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); })); }

// backstroke pennants: a line of triangles across the pool
function pennantLine(T, k, x, z0, z1, y, M) { const g = new T.Group(); g.position.set(x, 0, 0); const cols = ['#e8402e', '#ffffff', '#2a7ae0', '#ffc81e'];
  k.tube([[0, y + 0.05, z0], [0, y - 0.05, (z0 + z1) / 2], [0, y + 0.05, z1]], 0.008, M.dark, { p: g, segs: 24, cast: false });
  const n = Math.floor(Math.abs(z1 - z0) / 0.36); for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * (z1 - z0) / n, s = new T.Shape(); s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.lineTo(0, -0.34); s.closePath();
    const dip = -0.1 * Math.sin(Math.PI * (i + 0.5) / n); k.ext(s, 0.01, new T.MeshStandardMaterial({ color: cols[i % 4], roughness: 0.7, side: T.DoubleSide }), 0, y + dip + 0.04 * Math.abs(2 * (i + 0.5) / n - 1), z, { p: g, rot: [0, Math.PI / 2, 0], bevel: 0.002, cast: false }); }
  return g; }

function laneRope(T, x0, x1, z, n = 180) { const geo = new T.CylinderGeometry(0.065, 0.065, 0.1, 12).rotateZ(Math.PI / 2), m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 });
  const L = x1 - x0, cnt = Math.floor(L / 0.13), mesh = new T.InstancedMesh(geo, m, cnt), M4 = new T.Matrix4(), C = new T.Color();
  for (let i = 0; i < cnt; i++) { const x = x0 + (i + 0.5) * L / cnt, u = (x - x0) / L; M4.makeTranslation(x, 0.02, z); mesh.setMatrixAt(i, M4);
    C.set(u < 0.2 || u > 0.8 ? (i % 2 ? '#e8302a' : '#ffffff') : (i % 2 ? '#1f6fe0' : (i % 6 < 3 ? '#ffffff' : '#ffc81e'))); mesh.setColorAt(i, C); }
  mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.noCheck = true; return mesh; }

function startingBlock(T, k, p, lane, M) { const g = k.group(p.x, DECK_Y, p.z, Math.PI / 2, p.parent);
  k.box(0.5, 0.06, 0.55, M.white, 0, 0.72, 0.05, { p: g, r: 0.02, rot: [-0.18, 0, 0] }); k.box(0.48, 0.02, 0.5, M.rubber, 0, 0.765, 0.05, { p: g, r: 0.01, rot: [-0.18, 0, 0] });
  k.box(0.4, 0.7, 0.4, M.navy, 0, 0.35, 0.02, { p: g, r: 0.03 }); for (const sx of [-1, 1]) k.cyl(0.018, 0.018, 0.5, M.chrome, sx * 0.2, 0.75, 0.32, { p: g, seg: 8, rot: [0.3, 0, 0] });
  const num = canvasTex(T, 128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3f8a'; x.font = '800 96px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(lane), w / 2, h / 2 + 6); });
  const pl = new T.Mesh(new T.PlaneGeometry(0.3, 0.3), new T.MeshStandardMaterial({ map: num, roughness: 0.5 })); pl.position.set(0, 0.4, 0.225); g.add(pl);
  return g; }

// stepped stand: tiers (concrete risers), coloured seat rows, a front rail. Rises along dz sign. Returns the tier group.
function stand(T, k, M, { x0 = -17, x1 = 17, z0, dz, y0 = 0.5, dy = 0.5, rows = 10, seed = 2 }) {
  const g = new T.Group(); k.root.add(g); const Wd = x1 - x0, sg = Math.sign(dz), seatC = ['#1fa0e0', '#1f6fd0', '#22b8c8', '#ffc81e'];
  const step = new T.MeshStandardMaterial({ color: '#dde3ea', roughness: 0.8 });
  for (let j = 0; j < rows; j++) { const y = y0 + j * dy, z = z0 + j * dz;
    k.box(Wd + 1, y + 0.02, Math.abs(dz), step, (x0 + x1) / 2, (y + 0.02) / 2 - 0.0, z + dz * 0.1, { p: g, r: 0, uv: 2, cls: 'silhouette' });
    // seat row (a long bench of moulded seats, back on the rising side)
    k.box(Wd, 0.1, 0.42, new T.MeshStandardMaterial({ color: seatC[(j + seed) % seatC.length], roughness: 0.45 }), (x0 + x1) / 2, y + 0.42, z + sg * 0.05, { p: g, r: 0.03, cast: false });
    k.box(Wd, 0.36, 0.08, new T.MeshStandardMaterial({ color: seatC[(j + seed + 1) % seatC.length], roughness: 0.45 }), (x0 + x1) / 2, y + 0.62, z + sg * 0.26, { p: g, r: 0.03, cast: false }); }
  // glass front balustrade + rail
  const zf = z0 - dz * 0.55; k.box(Wd + 1, 0.06, 0.08, M.steel, (x0 + x1) / 2, y0 + 1.0, zf, { p: g, r: 0.02, cast: false });
  const gl = new T.Mesh(new T.PlaneGeometry(Wd + 1, 0.85), new T.MeshStandardMaterial({ color: '#cfefff', roughness: 0.05, transparent: true, opacity: 0.25 })); gl.position.set((x0 + x1) / 2, y0 + 0.55, zf); gl.userData.noCheck = true; g.add(gl);
  k.box(Wd + 1, y0 + 0.1, 0.25, M.blue, (x0 + x1) / 2, (y0 + 0.1) / 2, zf, { p: g, r: 0.01, cast: false });
  return g; }

// ================================================================ the hall ============================================
export const HALL_SUN = [0.32, 0.82, 0.48];
export function poolHall(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'poolHall'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], upd = [];
  const P = POOL, sunDir = V(...HALL_SUN).normalize();
  const light = { tone: { lit: [1.5, 1.46, 1.38], shade: [0.82, 0.84, 0.98], lift: [0.02, 0.02, 0.03], term: 0.22, lambert: 0.2, sideK: 0.9, spec: 0.4 }, head: [1, 0.99, 0.97],
    env: { hemi: ['#eaf4ff', '#9ab8c8', 1.25], sun: ['#fff8ec', 2.4], fill: 0.5, lamps: 1, envI: 0.3, fog: ['#e2eef8', 70, 420], exp: 1.0 } };
  // ---- water + rim ----
  const water = poolWater(T, {}); water.userData.keep = true; root.add(water); skip.push(water);
  // deck (with a hole for the pool): four slabs
  const DY = DECK_Y, xa = -20, xb = 20;
  for (const [x0, x1, z0, z1] of [[xa, xb, P.z1, 7.5], [xa, xb, -19.5, P.z0], [xa, P.x0, P.z0, P.z1], [P.x1, xb, P.z0, P.z1]]) k.box(x1 - x0, 0.3, z1 - z0, M.deck, (x0 + x1) / 2, DY - 0.15, (z0 + z1) / 2, { r: 0, uv: 1, cls: 'silhouette' });
  // the visible pool wall between the water and the deck, gutter grates and white coping
  for (const [w, d, x, z] of [[P.x1 - P.x0, 0.05, 0, P.z1 + 0.025], [P.x1 - P.x0, 0.05, 0, P.z0 - 0.025], [0.05, P.z1 - P.z0, P.x0 - 0.025, (P.z0 + P.z1) / 2], [0.05, P.z1 - P.z0, P.x1 + 0.025, (P.z0 + P.z1) / 2]])
    k.box(w, 0.4, d, M.poolTile, x, -0.2, z, { r: 0, uv: 1, cls: 'silhouette', cast: false });
  { const gr = K.paint(T, 256, 64, (x, hx, w, h) => { x.fillStyle = '#f4f6f4'; x.fillRect(0, 0, w, h); for (let u = 4; u < w; u += 12) { x.fillStyle = '#9aa8b0'; x.fillRect(u, 6, 5, h - 12); hx.fillStyle = '#2a2a2a'; hx.fillRect(u, 6, 5, h - 12); } }, { strength: 2 });
    const gm = new T.MeshStandardMaterial({ map: gr.map, normalMap: gr.normalMap, roughness: 0.5 }); gm.map.repeat.set(30, 1); gm.normalMap.repeat.set(30, 1);
    for (const [w, d, x, z, ry] of [[P.x1 - P.x0 + 0.6, 0.3, 0, P.z1 + 0.15, 0], [P.x1 - P.x0 + 0.6, 0.3, 0, P.z0 - 0.15, 0]]) k.box(w, 0.02, d, gm, x, DY + 0.005, z, { r: 0, rot: [0, ry, 0], cast: false });
    for (const sx of [-1, 1]) k.box(0.3, 0.02, P.z1 - P.z0, gm, sx > 0 ? P.x1 + 0.15 : P.x0 - 0.15, DY + 0.005, (P.z0 + P.z1) / 2, { r: 0, cast: false }); }
  // coloured edge tiles at the end walls (the turn targets) and a blue deck band behind the gutter
  for (const z of [P.z1 + 0.42, P.z0 - 0.42]) k.box(P.x1 - P.x0 + 1, 0.012, 0.24, M.blue, 0, DY + 0.006, z, { r: 0, cast: false });
  // ---- lane ropes (far half only), backstroke pennants, starting blocks ----
  const ropes = new T.Group(); root.add(ropes); for (let i = 4; i < LANES; i++) ropes.add(laneRope(T, P.x0 + 0.2, P.x1 - 0.2, P.z1 - i * LANE_W));
  for (const x of [P.x0 + 5, P.x1 - 5]) { const pl = pennantLine(T, k, x, P.z0 - 1, P.z1 + 1, 1.9, M); root.add(pl);
    for (const z of [P.z0 - 1.05, P.z1 + 1.05]) k.cyl(0.03, 0.03, 2.0, M.steel, x, DY + 1.0, z, { seg: 8 }); }
  for (let i = 0; i < LANES; i++) startingBlock(T, k, { x: P.x0 - 0.45, z: P.z1 - (i + 0.5) * LANE_W, parent: root }, i + 1, M);
  // pool ladders (chrome rails) on the near side
  for (const x of [-10.5, 10.5]) { for (const s of [-0.25, 0.25]) k.tube([[x + s, DY, P.z1 + 0.35], [x + s, DY + 0.75, P.z1 + 0.32], [x + s, DY + 0.8, P.z1 - 0.02], [x + s, 0.3, P.z1 - 0.1], [x + s, -0.6, P.z1 - 0.12]], 0.028, M.chrome, { segs: 20 }); }
  // ---- near deck furniture: team bench, kickboard stacks, towels, speaker, lifeguard chair, judges' table ----
  const BENCH = V(-4.0, DY, 2.6);
  { const b = k.group(BENCH.x, DY, BENCH.z); k.box(3.2, 0.08, 0.5, M.wood, 0, 0.44, 0, { p: b, r: 0.02 }); for (const sx of [-1.4, 0, 1.4]) k.box(0.08, 0.42, 0.42, M.steel, sx, 0.21, 0, { p: b, r: 0.01 });
    k.box(3.2, 0.5, 0.06, M.wood, 0, 0.9, 0.3, { p: b, r: 0.02 }); for (const sx of [-1.4, 1.4]) k.box(0.06, 0.9, 0.06, M.steel, sx, 0.68, 0.3, { p: b, r: 0.01 });
    const tc = ['#ff5aa0', '#ffc81e', '#1fb0e8', '#2ab86a'];
    for (let i = 0; i < 4; i++) { const t = towelFolded(T, { color: tc[i] }); t.position.set(-1.2 + i * 0.75, 0.48, -0.05); t.rotation.y = (i - 1.5) * 0.15; b.add(t); }
    for (let i = 0; i < 3; i++) { const bag = k.group(-1.1 + i * 1.1, 0, 0.62, 0.2 * i, b); k.box(0.5, 0.3, 0.28, new T.MeshStandardMaterial({ color: ['#e8402e', '#1f3f8a', '#8a4ae0'][i], roughness: 0.7 }), 0, 0.15, 0, { p: bag, r: 0.08 }); k.mesh(new T.TorusGeometry(0.13, 0.015, 6, 14, Math.PI), M.dark, 0, 0.3, 0, { p: bag, ink: 'none' }); } }
  for (const [x, z, n] of [[-9.2, 1.4, 6], [-8.6, 1.5, 4], [9.4, 1.5, 5]]) for (let i = 0; i < n; i++) { const kb = kickboard(T, ['#ffc81e', '#1fb0e8', '#ff5aa0', '#2ab86a', '#ff7a1e', '#8a4ae0'][i % 6]); kb.position.set(x, DY + 0.02 + i * 0.042, z); kb.rotation.y = 0.2 + (i % 2) * 0.12; root.add(kb); }
  { const s = k.group(-1.6, DY, 5.6, 0.3); k.cyl(0.03, 0.03, 1.3, M.dark, 0, 0.65, 0, { p: s, seg: 8 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.cyl(0.015, 0.015, 0.7, M.dark, Math.cos(a) * 0.22, 0.3, Math.sin(a) * 0.22, { p: s, seg: 6, rot: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4] }); }
    k.box(0.55, 0.85, 0.45, M.black, 0, 1.7, 0, { p: s, r: 0.04 }); for (const [y, r] of [[1.9, 0.16], [1.5, 0.1]]) { k.cyl(r, r, 0.03, M.dark, 0, y, 0.23, { p: s, rot: [Math.PI / 2, 0, 0], seg: 20 }); k.cyl(r * 0.4, r * 0.4, 0.035, M.steel, 0, y, 0.235, { p: s, rot: [Math.PI / 2, 0, 0], seg: 12 }); } }
  { const lc = k.group(11.5, DY, 3.2, -0.4); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.035, 0.035, 2.0, M.white, a * 0.35, 1.0, b * 0.3, { p: lc, seg: 8 });
    k.box(0.85, 0.08, 0.7, M.red, 0, 1.9, 0, { p: lc, r: 0.03 }); k.box(0.85, 0.6, 0.08, M.red, 0, 2.25, 0.32, { p: lc, r: 0.03 }); for (let i = 0; i < 4; i++) k.box(0.7, 0.04, 0.06, M.white, 0, 0.35 + i * 0.4, -0.32, { p: lc, r: 0.01 });
    const buoy = k.group(0.5, 1.2, -0.4, 0, lc); k.box(0.12, 0.6, 0.06, M.red, 0, 0, 0, { p: buoy, r: 0.03 }); }
  const JT = V(6, DY, 3.2), judges = judgesTable(T, {}); judges.position.copy(JT); root.add(judges);
  // ---- stands with crowd ----
  stand(T, k, M, { z0: 8.2, dz: 0.85, y0: 0.6, dy: 0.5, rows: 10, seed: 0 });
  stand(T, k, M, { z0: -20.3, dz: -0.85, y0: 0.6, dy: 0.55, rows: 12, seed: 2 });
  const crowdN = crowdStand(T, { z0: 8.42, dz: 0.85, y0: 0.6 + DY - 0.12, dy: 0.5, rows: 10, face: 0, seed: 5 }), crowdF = crowdStand(T, { z0: -20.52, dz: -0.85, y0: 0.6 + DY - 0.12, dy: 0.55, rows: 12, face: 0, seed: 9 });
  // the near crowd faces -z (toward the pool): flip its cards
  crowdN.userData.faceY = Math.PI; root.add(crowdN, crowdF); skip.push(crowdN, crowdF);
  // the far crowd's card faces +z already; near crowd cards are double-sided, so mirror with a 180 rotation by the update
  // ---- walls, windows, roof ----
  const H = 16, WX = 19, Z0 = -31.5, Z1 = 17.5;
  { const wm = M.wall; k.box(2 * WX, H, 0.3, wm, 0, H / 2, Z0, { r: 0, uv: 3, cls: 'silhouette', cast: false }); k.box(2 * WX, H, 0.3, wm, 0, H / 2, Z1, { r: 0, uv: 3, cls: 'silhouette', cast: false });
    // a wave mural band along the far wall under the scoreboard
    const mural = canvasTex(T, 2048, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#1f6fd0'); g.addColorStop(0.5, '#1fc0d8'); g.addColorStop(1, '#1f6fd0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { x.strokeStyle = `rgba(255,255,255,${0.25 + i * 0.12})`; x.lineWidth = 16; x.beginPath(); for (let u = 0; u <= w; u += 20) x.lineTo(u, 60 + i * 50 + Math.sin(u * 0.006 + i * 1.3) * 26); x.stroke(); } });
    const mm = new T.Mesh(new T.PlaneGeometry(2 * WX, 2.2), new T.MeshStandardMaterial({ map: mural, roughness: 0.7 })); mm.position.set(0, 8.6, Z0 + 0.17); root.add(mm);
    // high clerestory windows on both long walls
    const winM = new T.MeshBasicMaterial({ color: '#cfeaff' }); for (const [z, ry] of [[Z0 + 0.17, 0], [Z1 - 0.17, Math.PI]]) for (let i = 0; i < 9; i++) { const x = -16 + i * 4;
      const w = new T.Mesh(new T.PlaneGeometry(3.2, 2.6), winM); w.position.set(x, 12.6, z); w.rotation.y = ry; w.userData.inkClass = 'hidden'; root.add(w); skip.push(w); k.box(3.4, 0.15, 0.2, M.white, x, 11.25, z, { r: 0.02, cast: false }); k.box(0.12, 2.8, 0.2, M.white, x, 12.6, z, { r: 0.01, cast: false }); } }
  // glass end walls with a sunny view (painted card) behind mullions
  const view = canvasTex(T, 1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4f9ae8'); g.addColorStop(0.65, '#bfe2fa'); g.addColorStop(1, '#e8f2e0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const r = K.rng(4); x.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 7; i++) { const cx = r() * w, cy = 60 + r() * 120; for (let j = 0; j < 5; j++) { x.beginPath(); x.ellipse(cx + j * 26 - 50, cy + Math.sin(j) * 8, 40, 24, 0, 0, TAU); x.fill(); } }
    x.fillStyle = '#9ab0c8'; for (let i = 0; i < 12; i++) { const bw = 40 + r() * 60, bh = 80 + r() * 160; x.fillRect(i * 90 + r() * 20, h * 0.72 - bh, bw, bh); }
    for (let i = 0; i < 30; i++) { x.fillStyle = ['#2f7a3a', '#4f9a3a', '#3a8a4a'][i % 3]; x.beginPath(); x.arc(i * 36 + r() * 10, h * 0.74 + r() * 10, 30 + r() * 20, 0, TAU); x.fill(); }
    x.fillStyle = '#c8d8c0'; x.fillRect(0, h * 0.8, w, h * 0.2); });
  for (const sx of [-1, 1]) { const vw = new T.Mesh(new T.PlaneGeometry(Z1 - Z0, H - 1), new T.MeshBasicMaterial({ map: view, fog: false })); vw.position.set(sx * (WX + 1.5), H / 2, (Z0 + Z1) / 2); vw.rotation.y = -sx * Math.PI / 2; vw.userData.inkClass = 'hidden'; root.add(vw); skip.push(vw);
    for (let i = 0; i <= 12; i++) k.box(0.18, H, 0.25, M.white, sx * WX, H / 2, Z0 + i * (Z1 - Z0) / 12, { r: 0.02, cast: false });
    for (const y of [3.2, 6.8, 10.4, 14]) k.box(0.15, 0.14, Z1 - Z0, M.white, sx * WX, y, (Z0 + Z1) / 2, { r: 0.02, cast: false }); }
  // roof: white trusses spanning z, skylight strips between them
  { const rm = new T.MeshStandardMaterial({ color: '#f2f4f8', roughness: 0.6 }); k.box(2 * WX + 1, 0.3, Z1 - Z0, rm, 0, H + 0.15, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette' });
    const sky = new T.MeshBasicMaterial({ color: '#f4fbff' });
    for (let i = 0; i < 10; i++) { const x = -WX + 2 + i * 4; k.box(0.35, 1.1, Z1 - Z0, M.white, x, H - 0.6, (Z0 + Z1) / 2, { r: 0.03, cast: false });
      if (i < 9) { const s = new T.Mesh(new T.PlaneGeometry(2.4, Z1 - Z0 - 6).rotateX(Math.PI / 2), sky); s.position.set(x + 2, H - 0.01, (Z0 + Z1) / 2); s.userData.inkClass = 'hidden'; root.add(s); skip.push(s); }
      for (let j = 0; j < 8; j++) { const z = Z0 + 3 + j * (Z1 - Z0 - 6) / 7; k.box(0.12, 0.9, 0.12, M.white, x, H - 1.6, z, { r: 0.01, cast: false }); } }
    // hanging banner flags over the far stands and a row over the near stands
    for (let i = 0; i < 8; i++) for (const [z, ry] of [[-26, 0], [13, Math.PI]]) { const f = new T.Mesh(new T.PlaneGeometry(2.0, 3.0, 6, 6), new T.MeshStandardMaterial({ map: bannerTex(T, i + (z > 0 ? 3 : 0)), roughness: 0.85, side: T.DoubleSide }));
      const pp = f.geometry.attributes.position; for (let q = 0; q < pp.count; q++) pp.setZ(q, Math.sin(pp.getX(q) * 2.4 + i) * 0.08); f.geometry.computeVertexNormals();
      f.position.set(-15.75 + i * 4.5, 11.6, z); f.rotation.y = ry; f.castShadow = false; f.userData.keep = true; f.userData.inkClass = 'silhouette'; root.add(f); k.cyl(0.02, 0.02, 2.4, M.dark, -15.75 + i * 4.5, 13.15, z, { rot: [0, 0, Math.PI / 2], seg: 6, cast: false }); } }
  // scoreboard on the far wall, a second one at the -x end over the starting blocks
  const board = scoreboard(T, {}); board.position.set(0, 12.2, Z0 + 0.6); root.add(board);
  { const b2 = scoreboard(T, { title: 'TEAM FREE  FINAL', w: 6, h: 2.8, rows: [['1', 'START', '17:00'], ['2', 'ROUTINE', '3:30'], ['3', 'LANE', '1-6']] }); b2.position.set(-WX + 0.5, 6.5, -6); b2.rotation.y = Math.PI / 2; root.add(b2); }
  // pace clock on the far deck (pole) facing +z, plus one on the near deck facing -z (for reverse shots)
  const clock = paceClock(T, {}); clock.position.set(-3.2, DY + 2.45, -16.6); clock.userData.keep = true; root.add(clock);
  const clock2 = paceClock(T, {}); const CLOCK2 = V(-1.2, DY + 2.45, 6.2); clock2.position.copy(CLOCK2); clock2.rotation.y = Math.PI; clock2.userData.keep = true; root.add(clock2);
  // a few stadium light pods hanging from the trusses (bright discs) and lamps for a soft fill
  const lamps = []; for (const [x, z] of [[-6, -6], [6, -6], [0, 2], [-6, 4], [6, 4], [0, -12]]) { const L = new T.PointLight('#fff6e8', 14, 40, 1.4); L.position.set(x, 10, z); L.userData.k = 1; root.add(L); lamps.push(L);
    const d = new T.Mesh(new T.CircleGeometry(0.45, 20).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#fffbe8' })); d.position.set(x, H - 1.2, z); d.userData.inkClass = 'hidden'; root.add(d); skip.push(d); k.cyl(0.55, 0.5, 0.25, M.dark, x, H - 1.05, z, { seg: 20, cast: false }); }
  root.updateMatrixWorld(true); mergeStatic(T, root);
  root.traverse(q => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.includes(q) || skip.push(q); });
  // mark the big shell pieces noCheck (characters stand on the deck / in the water)
  root.traverse(q => { if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; });
  let crowdK = 0; const setCrowd = (kk) => { crowdK = kk; };
  const update = (t, shot) => { root.updateMatrixWorld(true); water.userData.U.uT.value = t; water.userData.U.uO.value.setFromMatrixPosition(root.matrixWorld);
    if (shot) { sunDir.set(...(shot.poolSun ? [shot.poolSun.x, shot.poolSun.y, shot.poolSun.z] : HALL_SUN)).normalize(); const c = shot.crowd; crowdK = typeof c === 'function' ? c(t) : (c ?? 0.15); }
    crowdN.userData.update(t, crowdK); crowdF.userData.update(t, crowdK);
    // near crowd faces -z
    { const m4 = new T.Matrix4(), rot = new T.Matrix4().makeRotationY(Math.PI); for (let i = 0; i < crowdN.count; i++) { crowdN.getMatrixAt(i, m4); m4.multiply(rot); crowdN.setMatrixAt(i, m4); } crowdN.instanceMatrix.needsUpdate = true; }
    if (shot) { if (shot.clockAt) clock2.position.copy(shot.clockAt); else clock2.position.copy(CLOCK2); clock2.rotation.y = shot.clockYaw ?? Math.PI; }
    clock.userData.update(t, shot && shot.clock != null ? shot.clock : 1); clock2.userData.update(t, shot && shot.clock != null ? shot.clock : 1); water.userData.rings([]); };
  const routine = V(0, 0, -3.5);
  root.userData = { kind: 'poolHall', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, water, setCrowd, clock, clock2, ropes, board, judges, crowd: [crowdN, crowdF],
    marks: { routine, you: V(0.6, 0, -2.4), deckEdge: V(0, DY, 0.55), deckIn: V(-9, DY, 4.5), coach: V(-2.6, DY, 1.6), bench: BENCH.clone(), doctor: V(-3.2, DY, 2.2),
      judgeTable: JT.clone(), judgeSeats: judges.userData.seats.map(s => s.clone().add(JT).setY(DY)), clock: clock.position.clone(), board: board.position.clone() },
    cams: { wide: { p: V(4, 7.5, 12), l: V(0, 0.5, -5) }, deck: { p: V(1.5, 1.6, 2.6), l: V(0, 0.4, -3.5) }, low: { p: V(0.8, 0.35, 0.9), l: V(0, 0.5, -3.5) },
      judges: { p: V(5.2, 1.3, 0.2), l: V(6, 1.3, 3.6) }, bench: { p: V(-2.9, 1.4, -1.6), l: V(-3.9, 1.0, 2.8) } } };
  update(0, null); return root;
}

// ================================================================ underwater ===========================================
// The basin seen from below the surface: tiled floor and walls with lane stripes and moving caustics, the surface from
// below (bright, rippling, Snell's window), slanting light rays, drifting specks and bubbles, blue fog.
export function poolUnder(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'poolUnder'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], P = POOL;
  const sunDir = V(0.15, 1, 0.25).normalize();
  const light = { tone: { lit: [0.86, 1.14, 1.32], shade: [0.2, 0.42, 0.78], lift: [0.0, 0.02, 0.04], term: 0.3, lambert: 0.25, sideK: 0.9, spec: 0.3, albSat: 1.1 }, head: [0.98, 1.04, 1.1],
    env: { hemi: ['#8fe0ff', '#06305e', 0.85], sun: ['#e8fbff', 2.0], fill: 0.3, lamps: 1, envI: 0.12, fog: ['#07468e', 0.6, 13.5], exp: 1.0 } };
  const U = { uT: { value: 0 }, uO: { value: new T.Vector3() } };
  // floor + walls: tiles with lane stripes painted into the floor texture, caustics added after lighting
  const floorT = K.paint(T, 1024, 1024, (x, hx, w, h) => { const n = 8, s = w / n, r = K.rng(21);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = K.jitter('#5ab2d8', 1 + (r() - 0.5) * 0.06); x.fillRect(i * s, j * s, s, s); }
    x.fillStyle = '#9ad8ee'; hx.fillStyle = '#3a3a3a'; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 3, 0, 6, h); x.fillRect(0, i * s - 3, w, 6); hx.fillRect(i * s - 3, 0, 6, h); hx.fillRect(0, i * s - 3, w, 6); } }, { strength: 1.6 });
  const causify = (m, amt = 0.9) => { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vCWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = `varying vec3 vCWP; uniform float uT; uniform vec3 uO;\n${CAUS}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 cp = vCWP - uO; float cz = smoothstep(0.12, 0.55, causU(cp.xz * 0.8 + vec2(cp.y * 0.3), uT * 0.55)); float dk = smoothstep(-3.2, 0.0, cp.y); outgoingLight *= mix(0.55, 1.0, dk); outgoingLight += vec3(0.75, 1.0, 1.0) * cz * ${amt.toFixed(2)} * mix(0.7, 1.0, dk) * step(cp.y, -0.05); }\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'causifyU' + amt; return m; };
  const tileM = causify(new T.MeshStandardMaterial({ map: floorT.map, normalMap: floorT.normalMap, normalScale: new T.Vector2(0.5, 0.5), roughness: 0.35 }), 1.5);
  const wallM = causify(new T.MeshStandardMaterial({ map: floorT.map, normalMap: floorT.normalMap, normalScale: new T.Vector2(0.5, 0.5), roughness: 0.35, color: '#c8e8ff' }), 0.45);
  const laneM = causify(new T.MeshStandardMaterial({ color: '#16306a', roughness: 0.4 }), 0.5);
  const Wd = P.x1 - P.x0, Dd = P.z1 - P.z0, D = P.depth;
  k.box(Wd, 0.2, Dd, tileM, (P.x0 + P.x1) / 2, -D - 0.1, (P.z0 + P.z1) / 2, { r: 0, uv: 1, cls: 'silhouette', cast: false });
  for (const [w, h, d, x, z] of [[Wd, D + 0.5, 0.2, 0, P.z0 - 0.1], [Wd, D + 0.5, 0.2, 0, P.z1 + 0.1], [0.2, D + 0.5, Dd, P.x0 - 0.1, (P.z0 + P.z1) / 2], [0.2, D + 0.5, Dd, P.x1 + 0.1, (P.z0 + P.z1) / 2]])
    k.box(w, h, d, wallM, x, -D / 2 + 0.25, z, { r: 0, uv: 1, cls: 'silhouette', cast: false });
  // lane stripes + T bars on the floor, wall targets, an underwater camera window and speakers
  for (let i = 0; i < LANES; i++) { const z = P.z1 - (i + 0.5) * LANE_W; k.box(Wd - 4, 0.012, 0.25, laneM, 0, -D + 0.006, z, { r: 0, cast: false });
    for (const x of [P.x0 + 2, P.x1 - 2]) k.box(0.25, 0.012, 1.0, laneM, x, -D + 0.006, z, { r: 0, cast: false });
    for (const x of [P.x0 + 0.005, P.x1 - 0.005]) { k.box(0.01, 1.0, 0.25, laneM, x, -0.8, z, { r: 0, cast: false }); k.box(0.01, 0.25, 0.5, laneM, x, -0.4, z, { r: 0, cast: false }); } }
  { const wnd = new T.Mesh(new T.PlaneGeometry(1.6, 0.9), new T.MeshStandardMaterial({ color: '#10304a', roughness: 0.05, emissive: '#0a2a40', emissiveIntensity: 0.6 })); wnd.position.set(-4, -1.4, P.z0 + 0.01); root.add(wnd); k.box(1.8, 1.1, 0.06, M.steel, -4, -1.4, P.z0 + 0.0, { r: 0.02, cast: false });
    for (const x of [3, 8]) { k.cyl(0.18, 0.2, 0.08, M.dark, x, -1.6, P.z0 + 0.04, { rot: [Math.PI / 2, 0, 0], seg: 20, cast: false }); k.cyl(0.12, 0.12, 0.09, M.steel, x, -1.6, P.z0 + 0.05, { rot: [Math.PI / 2, 0, 0], seg: 16, cast: false }); } }
  // the surface seen from below
  const surfM = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, fog: false });
  surfM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vWP; uniform float uT; uniform vec3 uO;\n${CAUS}\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   { vec3 p = vWP - uO, cam = cameraPosition - uO; vec3 d = normalize(p - cam); float up = clamp(d.y, 0.0, 1.0);
     float win = smoothstep(0.62, 0.72, up);                       // Snell's window (~49 deg cone)
     float cz = caus(p.xz * 0.7, uT * 0.6), cz2 = caus(p.xz * 1.6 + 3.0, uT * 0.8);
     vec3 deep = vec3(0.02, 0.2, 0.45), bright = vec3(0.6, 0.95, 1.0);
     vec3 col = mix(deep * (0.85 + 0.5 * cz), bright * (0.92 + 0.25 * cz2), win);
     col += vec3(0.6, 0.85, 0.9) * smoothstep(0.55, 1.3, cz) * 0.5;
     float dist = length(p - cam); col = mix(col, vec3(0.01, 0.12, 0.38), smoothstep(4.0, 14.0, dist));
     diffuseColor.rgb = col; }`); };
  surfM.customProgramCacheKey = () => 'poolSurfUnder2';
  const surf = new T.Mesh(new T.PlaneGeometry(Wd, Dd).rotateX(Math.PI / 2), surfM); surf.position.set((P.x0 + P.x1) / 2, 0, (P.z0 + P.z1) / 2); surf.userData.noCheck = true; surf.userData.keep = true; surf.userData.inkClass = 'silhouette'; root.add(surf); skip.push(surf);
  // light rays: additive slanted planes hanging from the surface
  const rayTex = canvasTex(T, 64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.6, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); });
  const rays = [], r = K.rng(o.seed ?? 7);
  for (let i = 0; i < 12; i++) { const m = new T.MeshBasicMaterial({ map: rayTex, color: '#a8f0ff', transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: true });
    const w = 0.35 + r() * 0.7, hgt = 3.2 + r() * 1.5, g = new T.PlaneGeometry(w, hgt); g.translate(0, -hgt / 2, 0); const ry = new T.Mesh(g, m);
    ry.position.set(-9 + r() * 18, 0, -0.3 - r() * 9); ry.rotation.set(0, r() * Math.PI, 0.32); ry.userData = { noCheck: true, noDepth: true, inkClass: 'hidden', ph: r() * TAU, base: 0.2 + r() * 0.15, z0: ry.rotation.z }; ry.renderOrder = 3; ry.userData.keep = true; root.add(ry); rays.push(ry); skip.push(ry); }
  // floating specks (sprites)
  const speckTex = canvasTex(T, 32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  const specks = []; for (let i = 0; i < 90; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: speckTex, transparent: true, opacity: 0.5, depthWrite: false, fog: true })); s.userData = { noCheck: true, noDepth: true, p: V(-8 + r() * 16, -2.8 + r() * 2.6, -0.5 - r() * 10), ph: r() * TAU }; s.scale.setScalar(0.025 + r() * 0.03); root.add(s); specks.push(s); }
  const bub = bubbles(T, 160); root.add(bub);
  root.updateMatrixWorld(true); mergeStatic(T, root);
  root.traverse(q => { if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.includes(q) || skip.push(q); });
  const update = (t, shot) => { root.updateMatrixWorld(true); U.uT.value = t; U.uO.value.setFromMatrixPosition(root.matrixWorld); const sw = shot && shot.under ? (shot.under.sway ?? 1) : 1;
    for (const ry of rays) { const d = ry.userData; ry.material.opacity = d.base * (0.6 + 0.4 * Math.sin(t * 0.9 + d.ph)); ry.rotation.z = d.z0 + Math.sin(t * 0.4 + d.ph) * 0.05 * sw; }
    for (const s of specks) { const d = s.userData; s.position.copy(d.p).add(V(Math.sin(t * 0.3 + d.ph) * 0.15 * sw, Math.sin(t * 0.2 + d.ph * 2) * 0.1 + ((t * 0.03 + d.ph) % 1) * 0.2, Math.cos(t * 0.25 + d.ph) * 0.12 * sw)); }
    bub.userData.update(t); };
  root.userData = { kind: 'poolUnder', indoor: true, light, sunDir, lamps: [], skipTone: skip, fog: light.env.fog, noClouds: true, update, bubbles: bub, rays, surface: surf,
    marks: { routine: V(0, -1.2, -3.5), you: V(0.6, -1.2, -2.4), floor: V(0, -D, -3.5) },
    cams: { front: { p: V(0.6, -1.1, -0.4), l: V(0.3, -1.0, -3.5) }, up: { p: V(0.4, -2.6, -1.0), l: V(0.2, -0.3, -4.5) }, wide: { p: V(2.5, -1.4, -0.3), l: V(0, -1.4, -5) } } };
  update(0, null); return root;
}

// ================================================================ bubbles =============================================
// sprite bubbles (white ring with a highlight, thin ink) rising and wobbling. emit(p, t0, { n, spread, rise, size, life })
// adds a burst (set-local start point p); trail(fn, t0, t1, rate) a steady stream from fn() (set-local). update(t).
export function bubbles(T, n = 160) { const g = new T.Group(); g.name = 'bubbles';
  const tex = cache(T, 'bubbleTex', () => canvasTex(T, 64, 64, (x) => { x.beginPath(); x.arc(32, 32, 26, 0, TAU); x.fillStyle = 'rgba(220,250,255,.35)'; x.fill(); x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.95)'; x.stroke();
    x.lineWidth = 2; x.strokeStyle = 'rgba(23,18,28,.55)'; x.beginPath(); x.arc(32, 32, 29, 0, TAU); x.stroke(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(23, 22, 7, 5, -0.6, 0, TAU); x.fill(); }));
  const pool = []; for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); s.visible = false; s.userData.noCheck = true; s.userData.noDepth = true; s.renderOrder = 4; g.add(s); pool.push(s); }
  const ev = [];   // { p, t0, life, n, spread, rise, size, seed } bursts; trails: { fn, t0, t1, rate }
  const tr = [];
  const rnd = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  g.userData.emit = (p, t0, o = {}) => ev.push({ p: p.clone(), t0, life: o.life ?? 1.6, n: o.n ?? 14, spread: o.spread ?? 0.25, rise: o.rise ?? 1.4, size: o.size ?? 0.07, seed: ev.length * 13 + 1 });
  g.userData.trail = (fn, t0, t1, rate = 8, o = {}) => tr.push({ fn, t0, t1, rate, size: o.size ?? 0.05, rise: o.rise ?? 1.2, life: o.life ?? 1.3, spread: o.spread ?? 0.08 });
  g.userData.clear = () => { ev.length = 0; tr.length = 0; };
  g.userData.update = (t) => { let k = 0;
    const put = (x, y, z, sz) => { if (k >= pool.length || y > -0.02) return; const s = pool[k++]; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(sz); };
    for (const e of ev) { const a = t - e.t0; if (a < 0 || a > e.life + 0.4) continue;
      for (let i = 0; i < e.n; i++) { const d = rnd(e.seed + i) * 0.4, u = a - d; if (u < 0 || u > e.life) continue; const ang = rnd(e.seed + i * 3.1) * TAU, rr = e.spread * (0.3 + rnd(e.seed + i * 7.7)) * Math.min(1, u * 3);
        put(e.p.x + Math.cos(ang) * rr + Math.sin(u * 9 + i) * 0.03, e.p.y + u * e.rise * (0.7 + 0.6 * rnd(e.seed + i * 5.3)), e.p.z + Math.sin(ang) * rr, e.size * (0.5 + rnd(e.seed + i * 2.3)) * (1 + u * 0.3)); } }
    for (const q of tr) { if (t < q.t0 || t > q.t1 + q.life) continue; const n = Math.ceil(q.life * q.rate);
      for (let i = 0; i < n; i++) { const born = Math.floor(t * q.rate) / q.rate - i / q.rate, u = t - born; if (born < q.t0 || born > q.t1 || u < 0 || u > q.life) continue; const p = q.fn(born), sd = born * 91.7;
        put(p.x + (rnd(sd) - 0.5) * q.spread + Math.sin(u * 8 + sd) * 0.025, p.y + u * q.rise, p.z + (rnd(sd + 1) - 0.5) * q.spread, q.size * (0.6 + rnd(sd + 2) * 0.8)); } }
    for (; k < pool.length; k++) pool[k].visible = false; };
  g.emit = g.userData.emit; g.trail = g.userData.trail; g.clear = g.userData.clear;   // callable as bubbles.emit(...) too
  return g; }

// ================================================================ splash (3D) =========================================
// a crown of white petals and droplets thrown up from the surface. set(k 0..1 progress, size): 0 = nothing, the crown
// rises to ~0.35 k, droplets arc out and fall. Put it at the water point (y = 0). Every mesh noCheck, cast no shadow.
export function splash(T, o = {}) { const g = new T.Group(); g.name = 'splash'; const r = K.rng(o.seed ?? 3), n = o.petals ?? 14;
  const pm = new T.MeshStandardMaterial({ color: '#f4feff', roughness: 0.2, emissive: '#bff4ff', emissiveIntensity: 0.35 });
  const dm = new T.MeshStandardMaterial({ color: '#e8fcff', roughness: 0.1, emissive: '#9fe8ff', emissiveIntensity: 0.3 });
  const petals = [], drops = [];
  for (let i = 0; i < n; i++) { const pg = new T.ConeGeometry(0.07, 0.5, 6); pg.translate(0, 0.25, 0); const m = new T.Mesh(pg, pm); m.userData.a = i / n * TAU + r() * 0.2; m.userData.h = 0.7 + r() * 0.6; g.add(m); petals.push(m); }
  for (let i = 0; i < 22; i++) { const m = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), dm); m.userData = { a: r() * TAU, v: 1.2 + r() * 1.6, vy: 2.2 + r() * 2.4, s: 0.6 + r() * 0.8 }; g.add(m); drops.push(m); }
  const ring = new T.Mesh(new T.RingGeometry(0.3, 0.42, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false })); ring.position.y = 0.012; g.add(ring);
  addInk(T, g, 0.006);
  g.traverse(q => { q.userData.noCheck = true; if (q.isMesh) q.castShadow = false; });
  g.userData.set = (k, size = 1) => { g.visible = k > 0 && k < 1; if (!g.visible) return; g.scale.setScalar(size);
    const up = Math.sin(Math.min(1, k * 2.2) * Math.PI / 2), dn = sstep(0.45, 1, k);
    for (const p of petals) { const a = p.userData.a, rr = 0.22 + 0.35 * up; p.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); p.scale.set(1 - dn * 0.6, Math.max(0.01, p.userData.h * up * (1 - dn)), 1 - dn * 0.6);
      p.rotation.set(0, 0, 0); p.rotateOnWorldAxis(new T.Vector3(-Math.sin(a), 0, Math.cos(a)), -0.5 - 0.35 * up); }
    const tt = k * 0.9; for (const d of drops) { const u = d.userData; const y = u.vy * tt - 4.9 * tt * tt; d.visible = y > -0.05; d.position.set(Math.cos(u.a) * u.v * tt * 0.6, Math.max(0, y), Math.sin(u.a) * u.v * tt * 0.6); d.scale.setScalar(u.s * (1 - 0.5 * k)); }
    ring.scale.setScalar(1 + 2.5 * k); ring.material.opacity = 0.9 * (1 - k); };
  g.visible = false; return g; }

// ================================================================ props ================================================
const prop = (T, f) => { const g = new T.Group(), k = makeKit(T, g); f(k, g, mats(T)); return noCheck(g); };
export function noseClip(T) { return prop(T, (k, g) => { const m = new T.MeshStandardMaterial({ color: '#26282e', roughness: 0.35 }), pad = new T.MeshStandardMaterial({ color: '#3a3e48', roughness: 0.6 });
  k.tube([[-0.028, -0.012, 0], [-0.03, 0.02, 0.004], [0, 0.036, 0.01], [0.03, 0.02, 0.004], [0.028, -0.012, 0]], 0.0075, m, { p: g, segs: 20, radial: 8 });
  for (const s of [-1, 1]) k.sph(0.017, pad, s * 0.03, -0.016, 0.002, { p: g, s: [0.8, 1.15, 0.7] });
  k.sph(0.008, new T.MeshStandardMaterial({ color: '#e8eef4', roughness: 0.2, metalness: 0.6 }), 0, 0.036, 0.016, { p: g }); }); }
export function headpiece(T, o = {}) { return prop(T, (k, g) => { const gold = new T.MeshStandardMaterial({ color: '#ffd23a', roughness: 0.25, metalness: 0.5, emissive: '#8a5a00', emissiveIntensity: 0.3 });
  const gem = new T.MeshStandardMaterial({ color: o.gem ?? '#ff3aa0', roughness: 0.1, emissive: o.gem ?? '#ff3aa0', emissiveIntensity: 0.45 });
  const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? 0.035 : 0.08; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, -Math.sin(a) * rr); } s.closePath();
  k.ext(s, 0.02, gold, 0, 0, 0, { p: g, bevel: 0.006 }); k.sph(0.026, gem, 0, 0, 0.02, { p: g, s: [1, 1, 0.6] });
  for (const [x, y] of [[-0.09, -0.03], [0.09, -0.03], [-0.06, 0.05], [0.06, 0.05]]) k.sph(0.014, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, emissive: '#bfe8ff', emissiveIntensity: 0.6 }), x, y, 0.01, { p: g }); }); }
export function gelatinJar(T) { return prop(T, (k, g) => { const glass = new T.MeshStandardMaterial({ color: '#e8f6ff', roughness: 0.08, transparent: true, opacity: 0.45 });
  const gel = new T.MeshStandardMaterial({ color: '#ffcf4a', roughness: 0.15, emissive: '#c88a10', emissiveIntensity: 0.25 });
  k.cyl(0.052, 0.052, 0.09, gel, 0, 0.05, 0, { seg: 18, p: g }); k.cyl(0.06, 0.058, 0.13, glass, 0, 0.065, 0, { seg: 20, p: g, cast: false });
  k.cyl(0.064, 0.064, 0.025, new T.MeshStandardMaterial({ color: '#e8402e', roughness: 0.4 }), 0, 0.14, 0, { seg: 20, p: g });
  const lab = canvasTex(T, 256, 96, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8402e'; x.fillRect(0, 0, w, 16); x.fillRect(0, h - 16, w, 16); x.fillStyle = '#17121c'; x.font = '800 44px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GELATIN', w / 2, h / 2 + 2); });
  const l = new T.Mesh(new T.CylinderGeometry(0.0615, 0.0615, 0.055, 24, 1, true, -Math.PI / 2, Math.PI), new T.MeshStandardMaterial({ map: lab, roughness: 0.6 })); l.position.y = 0.07; g.add(l); }); }
export function gelBrush(T) { return prop(T, (k, g) => { k.cyl(0.011, 0.009, 0.2, new T.MeshStandardMaterial({ color: '#d8322a', roughness: 0.4 }), 0, 0.1, 0, { p: g, seg: 10 });
  k.cyl(0.014, 0.012, 0.03, new T.MeshStandardMaterial({ color: '#d8dee6', roughness: 0.3, metalness: 0.5 }), 0, 0.215, 0, { p: g, seg: 10 });
  k.box(0.045, 0.06, 0.016, new T.MeshStandardMaterial({ color: '#f2d080', roughness: 0.9 }), 0, 0.26, 0, { p: g, r: 0.006 });
  k.box(0.047, 0.022, 0.018, new T.MeshStandardMaterial({ color: '#ffcf4a', roughness: 0.1, emissive: '#c88a10', emissiveIntensity: 0.3 }), 0, 0.282, 0, { p: g, r: 0.008 }); }); }   // bristles at the top (+y)
export function whistle(T) { return prop(T, (k, g) => { const y = new T.MeshStandardMaterial({ color: '#ffd23a', roughness: 0.3, emissive: '#7a5a00', emissiveIntensity: 0.2 });
  k.cyl(0.024, 0.024, 0.04, y, 0, 0, 0, { p: g, seg: 16, rot: [0, 0, Math.PI / 2] }); k.box(0.05, 0.022, 0.026, y, 0.035, 0.01, 0, { p: g, r: 0.006 });
  k.tube([[-0.02, 0.02, 0], [-0.08, 0.12, -0.02], [-0.06, 0.3, -0.05], [0, 0.36, -0.06], [0.06, 0.3, -0.05], [0.08, 0.12, -0.02], [0.02, 0.02, 0]], 0.005, new T.MeshStandardMaterial({ color: '#1f6fe0', roughness: 0.7 }), { p: g, segs: 24 }); }); }
export function clipboard(T) { return prop(T, (k, g) => { k.box(0.24, 0.32, 0.012, new T.MeshStandardMaterial({ color: '#b8845a', roughness: 0.7 }), 0, 0, 0, { p: g, r: 0.008 });
  const pap = canvasTex(T, 192, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3f8a'; x.font = '800 22px Poppins, sans-serif'; x.fillText('ROUTINE', 14, 40); x.strokeStyle = '#9aa8c0'; x.lineWidth = 3;
    for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(14, 70 + i * 26); x.lineTo(w - 14, 70 + i * 26); x.stroke(); } x.strokeStyle = '#e8402e'; x.lineWidth = 5; x.beginPath(); x.arc(140, 160, 26, 0, TAU); x.stroke(); });
  const p = new T.Mesh(new T.PlaneGeometry(0.21, 0.27), new T.MeshStandardMaterial({ map: pap, roughness: 0.9 })); p.position.set(0, -0.015, 0.0075); g.add(p);
  k.box(0.1, 0.035, 0.02, new T.MeshStandardMaterial({ color: '#d8dee6', roughness: 0.25, metalness: 0.7 }), 0, 0.145, 0.012, { p: g, r: 0.006 }); }); }
export function penlight(T) { const g = prop(T, (k, g) => { k.cyl(0.009, 0.009, 0.14, new T.MeshStandardMaterial({ color: '#2a2e38', roughness: 0.3, metalness: 0.4 }), 0, 0.07, 0, { p: g, seg: 10 });
  k.cyl(0.0095, 0.0095, 0.012, new T.MeshStandardMaterial({ color: '#d8dee6', roughness: 0.2, metalness: 0.7 }), 0, 0.14, 0, { p: g, seg: 10 }); k.box(0.004, 0.05, 0.006, new T.MeshStandardMaterial({ color: '#d8dee6', roughness: 0.2, metalness: 0.7 }), 0.011, 0.04, 0, { p: g, r: 0.001 });
  const tip = new T.Mesh(new T.SphereGeometry(0.009, 10, 8), new T.MeshBasicMaterial({ color: '#fffbe0' })); tip.position.y = 0.149; tip.userData.inkClass = 'hidden'; g.add(tip); });
  g.userData.tip = new T.Vector3(0, 0.15, 0); return g; }
export function towel(T, o = {}) { return prop(T, (k, g) => { const tex = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = o.color ?? '#ff5aa0'; x.fillRect(0, 0, w, h); x.fillStyle = o.stripe ?? '#ffffff'; for (const v of [0.2, 0.28, 0.72, 0.8]) x.fillRect(0, v * h, w, 10);
      for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.06})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    const m = new T.MeshStandardMaterial({ map: tex, roughness: 0.95, side: T.DoubleSide });
    // a cape round the shoulders: an open cylinder slice, wider at the hem, front open
    const geo = new T.CylinderGeometry(0.2, 0.27, 0.5, 24, 4, true, Math.PI * 0.3, Math.PI * 1.4); geo.translate(0, -0.25, 0); const pp = geo.attributes.position;
    for (let i = 0; i < pp.count; i++) { const y = pp.getY(i); pp.setX(i, pp.getX(i) * (1 + Math.sin(i * 1.7) * 0.03)); pp.setZ(i, pp.getZ(i) * 0.62 + (y < -0.4 ? Math.sin(i) * 0.01 : 0)); } geo.computeVertexNormals();
    const c = new T.Mesh(geo, m); g.add(c);
    k.mesh(new T.TorusGeometry(0.2, 0.045, 8, 24, Math.PI * 1.5), m, 0, 0.0, 0, { p: g, rot: [Math.PI / 2, 0, Math.PI * 0.75], s: [1, 0.62, 1], ink: 'none' }); }); }
function towelFolded(T, o = {}) { return prop(T, (k, g) => { const m = new T.MeshStandardMaterial({ color: o.color ?? '#1fb0e8', roughness: 0.95 }), w = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 });
  k.box(0.5, 0.1, 0.34, m, 0, 0.05, 0, { p: g, r: 0.04 }); k.box(0.5, 0.012, 0.05, w, 0, 0.1, -0.08, { p: g, r: 0.004 }); }); }
export { towelFolded };
export function icePack(T) { return prop(T, (k, g) => { k.box(0.2, 0.04, 0.15, new T.MeshStandardMaterial({ color: '#5ac8ff', roughness: 0.15, emissive: '#1a6ab0', emissiveIntensity: 0.2 }), 0, 0, 0, { p: g, r: 0.018 });
  k.box(0.12, 0.002, 0.07, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), 0, 0.021, 0, { p: g, r: 0 }); }); }
export function kickboard(T, color = '#ffc81e') { return prop(T, (k, g) => { const s = new T.Shape(); s.moveTo(-0.22, -0.3); s.lineTo(0.22, -0.3); s.lineTo(0.22, 0.18); s.quadraticCurveTo(0.22, 0.3, 0, 0.3); s.quadraticCurveTo(-0.22, 0.3, -0.22, 0.18); s.closePath();
  k.ext(s, 0.035, new T.MeshStandardMaterial({ color, roughness: 0.75 }), 0, 0.018, 0, { p: g, rot: [-Math.PI / 2, 0, 0], bevel: 0.01 }); }); }
export function swimCapProp(T, color = '#ff5aa0') { return prop(T, (k, g) => { k.sph(0.1, new T.MeshStandardMaterial({ color, roughness: 0.3 }), 0, 0, 0, { p: g, s: [1, 0.7, 1], seg: 16, seg2: 10 }); }); }

// ================================================================ swimmers ============================================
// team suit palettes (synchro teams wear one design): base, sweep (diagonal panel), trim (sequin lines), gem
export const SUITS = [
  { base: '#e8237a', sweep: '#7a2ad8', trim: '#ffd23a', gem: '#ffffff' },     // 0 team: magenta + violet sweep, gold sequins
  { base: '#1f8ae0', sweep: '#20d0c8', trim: '#ffffff', gem: '#ffd23a' },     // 1 blue / aqua
  { base: '#ff7a1e', sweep: '#ffd23a', trim: '#ffffff', gem: '#e8237a' },     // 2 orange / gold
  { base: '#16306a', sweep: '#1fb0e8', trim: '#ffd23a', gem: '#ffffff' },     // 3 navy (coach tracksuit-friendly)
];
function makeupExtra(x, S) { const k = S / 512, cx = S / 2 - 4 * k, cy = S * 0.55;   // rosy cheeks + a sparkle at the eye corner (old 512 face frame)
  x.fillStyle = 'rgba(255,90,140,0.32)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 112 * k, cy + 52 * k, 38 * k, 22 * k, 0, 0, 7); x.fill(); }
  x.fillStyle = '#ffd23a'; x.strokeStyle = 'rgba(23,18,28,.8)'; x.lineWidth = 3 * k; const st = (px, py, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, rr = i % 2 ? r * 0.35 : r; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.closePath(); x.fill(); x.stroke(); };
  st(cx + 150 * k, cy - 36 * k, 14 * k); st(cx - 150 * k, cy - 36 * k, 10 * k); }
export function swimmerSpec(seed, o = {}) { const cap = o.cap ? 'beanie' : 'none';
  return { seed, costume: { base: SUITS[o.suit ?? 0].base }, hair: o.hair ?? ['#3a2416', '#1a1414', '#5a3418', '#2a1a12'][seed % 4], hairStyle: 'bun', hat: cap, hatC: o.capC ?? '#ffffff', brows: 'thin', drawExtra: o.makeup === false ? undefined : makeupExtra, legC: '#86707a', ...(o.spec || {}) }; }
// repaint the torso as a sparkly swimsuit
function suitCanvas(cv, s) { const x = cv.getContext('2d'), S = cv.width, cx = S / 2; let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  x.fillStyle = s.base; x.fillRect(0, 0, S, S);
  // diagonal sweep panel and a lightning trim line
  x.fillStyle = s.sweep; x.beginPath(); x.moveTo(cx - 170, S); x.lineTo(cx + 40, 0); x.lineTo(cx + 150, 0); x.lineTo(cx - 40, S); x.closePath(); x.fill();
  x.strokeStyle = s.trim; x.lineWidth = 12; x.beginPath(); x.moveTo(cx + 150, 0); x.lineTo(cx - 40, S); x.stroke(); x.beginPath(); x.moveTo(cx + 40, 0); x.lineTo(cx - 170, S); x.stroke();
  // sequins: dense small dots, brighter on the panel, plus rhinestone stars on the chest
  for (let i = 0; i < 1300; i++) { const px = r() * S, py = r() * S; x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.55)' : s.trim; x.globalAlpha = 0.35 + r() * 0.5; x.beginPath(); x.arc(px, py, 2 + r() * 3, 0, TAU); x.fill(); }
  x.globalAlpha = 1;
  const star = (px, py, R) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? R * 0.42 : R; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.closePath(); x.fillStyle = s.gem; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(23,18,28,.6)'; x.stroke(); };
  star(cx + 60, 150, 34); star(cx - 70, 230, 22); star(cx + 20, 300, 16); star(cx - 110, 120, 14);
  // neckline (a sweetheart line) and the hip cut
  x.strokeStyle = 'rgba(23,18,28,.55)'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 120, 20); x.quadraticCurveTo(cx - 60, 70, cx, 40); x.quadraticCurveTo(cx + 60, 70, cx + 120, 20); x.stroke();
  // the same painted edge shading as sticky.js costumes
  const band = (x0, x1, a0) => { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(20,16,30,0)'); g.addColorStop(1, `rgba(20,16,30,${a0})`); x.fillStyle = g; x.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), S); };
  band(S * 0.6, S * 0.72, 0.2); band(S * 0.4, S * 0.28, 0.07); band(S * 0.72, S * 0.82, 0.2); band(S * 0.28, S * 0.18, 0.07);
  const gh = x.createLinearGradient(0, S * 0.84, 0, S); gh.addColorStop(0, 'rgba(20,16,30,0)'); gh.addColorStop(1, 'rgba(20,16,30,.28)'); x.fillStyle = gh; x.fillRect(0, S * 0.84, S, S * 0.16); }
const SPAN = 0.76 * Math.PI, RK = 1.08;
// where the face currently sits on the head (metres in the head's flat frame): fx(u) maps a face-frame x (0 = centre) to
// metres after the 3/4 slide; sy(v) maps face-frame y (down +) to metres (up +)
export function faceXY(c) { const tex = c.decal.material.map, rp = tex.repeat.x, off = tex.offset.x, Wf = SPAN * RK * c.R;
  return { fx: (u) => ((0.5 - off) / rp - 0.5) * Wf + u * RK * c.R / rp, sy: (v) => -v * RK * c.R, sq: 1 / rp }; }
export function dressSwimmer(T, c, o = {}) { const s = SUITS[o.suit ?? 0];
  // the torso: the body's lathe mesh with a 512 canvas map
  let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; });
  if (torso && o.suitPaint !== false) { suitCanvas(torso.material.map.image, s); torso.material.map.needsUpdate = true; }
  const pool = { clip: null, cheeks: null, headpiece: null };
  if (o.clip !== false) { pool.clip = noseClip(T); addInk(T, pool.clip, 0.004); c.head.add(pool.clip); }
  pool.legs = thickLegs(T, c);
  if (o.headpiece !== false && !(c.spec.hat && c.spec.hat !== 'none')) { pool.headpiece = headpiece(T, { gem: s.gem === '#ffffff' ? '#ff3aa0' : s.gem }); addInk(T, pool.headpiece, 0.004); pool.headpiece.scale.setScalar(0.9); c.head.add(pool.headpiece); }
  { const cm = new T.MeshBasicMaterial({ color: '#ffb0c8' }), g = new T.Group(); for (const sx of [-1, 1]) { const d = new T.Mesh(new T.CircleGeometry(0.05, 20), cm); d.position.x = sx; d.userData.sx = sx; g.add(d); } addInk(T, g, 0.004); g.visible = false; c.head.add(g); pool.cheeks = g; }
  noCheck(c.head);   // head-mounted bits never count as overlaps (the head sphere still does)
  const fit = () => { const F = faceXY(c), z = 0.055 + 0.012;
    if (pool.clip) { pool.clip.position.set(F.fx(0), F.sy(0.17), z); pool.clip.scale.set(0.85 * F.sq, 0.85, 0.85); }
    if (pool.cheeks) pool.cheeks.children.forEach(d => { if (d.userData.sx) d.position.set(F.fx(d.userData.sx * 0.3) - F.fx(0) + F.fx(0), F.sy(0.25), z - 0.004); });
    if (pool.headpiece) pool.headpiece.position.set(F.fx(0.12) * 0.4 + 0.07, c.R * 0.82, 0.055 + 0.03); };
  const face0 = c.face.bind(c); c.face = (...a) => { const r = face0(...a); fit(); return r; };
  fit(); c.pool = pool; return c; }
// thick swimmer legs (readable out of the water, where the Ricks noodle legs read as poles): two tapered legs with
// pointed toes hung from the hips. legPose(c, fl, fr) aims them at the same body-space foot targets as place()'s o.fl / o.fr
// and hides the noodle legs; legPose(c, null) brings the noodles back. dressSwimmer() builds them (c.pool.legs).
function thickLegs(T, c) { const g = new T.Group(); g.visible = false; c.body.add(g); const m = new T.MeshBasicMaterial({ color: '#b8a0ac' }), L = 0.8;
  const prof = [[0.0, 0], [0.034, 0.0], [0.046, 0.06], [0.05, 0.18], [0.04, 0.38], [0.036, 0.46], [0.03, 0.66], [0.022, L - 0.02], [0.0, L]].reverse().map(([r, y]) => new T.Vector2(r, -y));
  const legs = [-1, 1].map(sd => { const piv = new T.Group(); piv.position.set(sd * 0.065, 0.81, 0); g.add(piv);
    const leg = new T.Mesh(new T.LatheGeometry(prof, 14), m); piv.add(leg);
    const foot = new T.Mesh(new T.ConeGeometry(0.026, 0.13, 10), m); foot.position.set(0, -L + 0.02, 0.03); foot.rotation.x = Math.PI / 2 + 0.5; piv.add(foot); return piv; });
  addInk(T, g, 0.006); g.traverse(q => { q.userData.noCheck = true; if (q.isMesh) q.castShadow = false; });
  const A = new T.Vector3(), D = new T.Vector3(0, -1, 0);
  g.userData.set = (fl, fr) => { legs.forEach((piv, i) => { const f = i ? fr : fl; A.set(f[0], f[1], f[2] * 0.55).sub(piv.position); const len = A.length(); A.normalize(); piv.quaternion.setFromUnitVectors(D, A); piv.scale.set(1, len / L, 1); }); };
  return g; }
export function legPose(c, fl, fr) { const g = c.pool && c.pool.legs; if (!g) return; const on = !!fl; g.visible = on; for (const l of c.legs) { l.tube.visible = !on; l.shoe.visible = !on; } if (on) g.userData.set(fl, fr); }
// contact-shadow blobs off (people in the water)
export function hideShadows(c, hide = true) { for (const l of c.legs) l.shadow.visible = !hide; c.root.children.forEach(q => { if (q.isGroup && q !== c.body && q.children[0] && q.children[0].geometry && q.children[0].geometry.parameters && q.children[0].geometry.parameters.width === 0.62) q.visible = !hide; }); }
// treading water: legs circle (eggbeater), knees out; vertical swimmer
export function eggbeater(t, ph = 0, amp = 1) { const a = t * 9 + ph, b = a + Math.PI;
  return { fl: [-0.18 - 0.08 * Math.cos(a) * amp, 0.32 + 0.12 * Math.sin(a) * amp, 0.18 + 0.12 * Math.cos(a) * amp], fr: [0.18 + 0.08 * Math.cos(b) * amp, 0.32 + 0.12 * Math.sin(b) * amp, 0.18 + 0.12 * Math.cos(b) * amp] }; }
export function scull(t, ph = 0, amp = 1, y = 0.98) { const a = Math.sin(t * 7 + ph) * amp;
  return { hl: [-0.42 - 0.1 * a, y, 0.22 + 0.12 * a], hr: [0.42 + 0.1 * a, y, 0.22 - 0.12 * a] }; }
// after place(): rotate head-down about the waist (k 0..1). Returns the root's world y shift.
export function flip(c, k = 1, waist = 0.8) { if (!k) return 0; const a = Math.PI * k, ry = c.root.rotation.y;
  c.root.rotation.set(0, ry, 0); c.root.rotateZ(a); const dy = waist - waist * Math.cos(a), dx = -waist * Math.sin(a);
  c.root.position.y += dy; c.root.position.x += dx * Math.cos(ry); c.root.position.z -= dx * Math.sin(ry); c.root.updateMatrixWorld(true); return dy; }
export function inWater(p, depth = 0.3) { return p.clone().setY((p.y || 0) + depth - 1.6); }
export function ringsFor(set, list, r = 0.26, a = 1) { set.updateMatrixWorld(true); return list.map(it => { const w = it.isVector3 ? it : (it.head ? it.head.getWorldPosition(new it.head.position.constructor()) : it); const l = set.worldToLocal(w.clone()); return [l.x, l.z, it.r ?? r, it.a ?? a]; }); }
