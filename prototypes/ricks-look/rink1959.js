// READY: rink dressingRoom puck mask planteSpec blakeSpec shooterSpec mateSpec
// 1950s ice hockey sets, props and cast for the Ricks look (ep 045 "this goalie refused to play without a mask", part A).
// No real team names or logos: MONTREAL-style red sweaters carry an invented "M" in a circle, NEW YORK-style blue sweaters an
// invented "NY", the Detroit-style team an invented "D". Same kit as ballpark1938.js (painted canvas textures with relief,
// bevelled shapes with ink normals, MeshStandard materials that tone.js wraps). 1 unit = 1 m, y up. Every update is a pure
// function of its arguments (frames render out of order).
//
//   import * as RK from '../../prototypes/ricks-look/rink1959.js';
// ---- SETS (Groups for X.addSet; set G.userData.cam = the page camera once: crowd cards turn to it and are culled near it) ----
//   RK.rink(T, o)  INDOOR (bright arena light): a 1950s arena at night. ICE centred at the origin, y = 0 (RK.ICE_Y), long axis x
//     (x -30..30, z -13..13, corners r 8.5). HOME goal (Plante's) at x = -26.6, its mouth facing +x; away goal at +26.6 facing -x.
//     Red centre line, blue lines x = +-7.6, red goal lines, painted faceoff circles, a red goal crease. White boards 1.07 m tall
//     with invented ads, a players' bench behind the boards on the +z side (x -10..-2) with a gate and a tunnel into the stands
//     at x -12, steep stands all round packed with a hat-and-coat card crowd, roof girders, hanging lamp rows, haze glow, and a
//     four-sided hanging clock / scoreboard over centre ice (y ~10.5).
//     o.practice = true: the same rink as an empty daylit practice rink (no crowd, high bright windows, pucks on the ice).
//     o.home / o.away: scoreboard team names (default 'MONTREAL' / 'NEW YORK').
//     update(t, s): crowd: s.crowd = { cheer 0..1, hush 0..1, stand 0..1 } or fn(t); lamps shimmer (no flicker).
//     G.userData.score(home, away)   G.userData.text(str) (the board's bottom line, e.g. '1ST PERIOD')   G.userData.clock(str)
//       (e.g. '3:00')   G.userData.names(home, away). Calls are cheap when nothing changed (the canvas redraws only on change).
//       For a 0.25 s fade between two states, call G.userData.board({ ... }, k) with k 0..1 (cross-fades the old and new face).
//     marks (set-local): crease (goalie's skates in the HOME crease, faces +x: ry = Math.PI / 2), homeGoal, awayGoal, awayCrease,
//       centre, slot (a shooter's spot ~9 m out in front of the home goal), wing (left wing on the +z side), bench [7] (seat
//       spots, y = seat height, people face -z toward the ice), benchFloor (y of the bench floor), gate (in the boards),
//       tunnel (in the stands behind the gate, facing -z), clock (scoreboard centre), boardZ (13), standFront (front row centre, +z side).
//   RK.dressingRoom(T)  INDOOR (warm bulb): painted block walls (cream over red), wooden benches round the walls with coat hooks
//     and hanging red sweaters, a trainer's table, a mirror, a bare bulb, a stick rack, a NOV 1959 calendar, the pale mask on a
//     hook (marks.hook; RK.mask() hangs there), and a door into a CORRIDOR under the stands (block walls, pipes, bulbs, a TO ICE sign).
//     marks: plante (stands centre-left facing +z), blake (centre-right facing +z), bench [5] (seats on the back wall, y = seat),
//       table (top centre), hook (the mask hook, world-free set-local point where the mask's back hangs), mirror, calendar,
//       door, corridor0 (corridor far end, by the ice), corridor1 (corridor near end, at the door), corridorYaw.
// ---- PROPS ----
//   RK.puck(T) -> Group (black vulcanised disc, r 0.055: a bit big so it reads at phone size; origin at its centre).
//     userData.fly(pos, vel) places it and stretches a soft motion streak behind it along -vel (|vel| in m/s; 0 hides the streak).
//   await RK.mask(T, o) -> Group: A.loadModel('goalie_mask_vintage') in pale cream fibreglass (procedural fallback), sized for a
//     Ricks head, front toward +z, origin at the face centre. RK.wearMask(c, m, on) puts it on a sticky's face (or takes it off).
//   RK.stick(T, o) -> Group: a 1950s wooden stick (blade taped), heel at the origin. RK.holdStick(stick, hand, heel, bladeDir).
//   RK.spray(T) -> Points pool of ice-spray flakes. userData.set(t, bursts, camPos) with bursts [{ t0, p (world), d (world dir),
//     n, s (speed), life }]: flakes fly out and fall, a pure function of t. Flakes within 1.5 m of the camera are hidden.
//   RK.trophy(T) a silver cup on a base (procedural); RK.qmark(T) a big "?" sprite; RK.needle(T) a needle-and-thread icon
//     sprite; RK.plaster(T) a nose plaster for a sticky face (RK.wearPlaster(c, p, on)).
// ---- CAST (makeSticky specs; then ALWAYS RK.kit(T, c) once after makeSticky) ----
//   RK.planteSpec({ mask }) PLANTE: lean, about 30, dark slicked hair, red MONTREAL-style sweater (blue band, white stripes,
//     invented "M" crest), tan leather goalie pads, brown trapper glove (left hand) and blocker (right hand), skates.
//     With mask: true, RK.kit puts the pale mask on (c.userData.mask(on) toggles it later; await RK.kitAsync for the model).
//   RK.blakeSpec() COACH TOE BLAKE: stocky, about 47, grey homburg ("fedora"), dark overcoat over a suit, tie.
//   RK.shooterSpec(i) a NEW YORK-style skater (blue sweater, invented NY), RK.mateSpec(i) a Montreal-style skater,
//   RK.goalieSpec(team, i) any bare-faced goalie in a team's colours (RK.TEAMS: MTL, NY, DET, BOS, CHI, TOR, GRN, ORG, PUR, TEAL),
//   RK.trainerSpec() a trainer in white with a cap, RK.refSpec() a referee in a striped sweater.
//   RK.kit(T, c) dresses by role: sweater paint, skates (raise skaters by RK.SKATE_H: use RK.onIce(p)), pads and gloves for
//     goalies. It wraps c.pose so pads follow the legs and extra pose options work everywhere (place / walkTo pass them through):
//       o.crouch (m: knees bend, feet stay on the ice), o.lean (rad forward), o.fl / o.fr (feet, body space, before the crouch).
//   RK.skatePose(t, speed, o) -> place() options for a gliding stride (feet push out alternately, crouch, lean, arm swing).
//     speed in m/s (0 = coasting); o.stick: hands low in front holding a stick; o.ph phase.
//   RK.goalieStance(t, o) -> place() options for the goalie's ready crouch (pads together, glove out, stick down); o.k shuffles.
// ---- HOOK (the A1 framing and staging; agent B reuses both for the loop ending) ----
//   RK.HOOK_CAM: { tg: [x, y, z] set-local (rink), w, yaw, elev, fov }: the hook's frame-1 camera (pass through X.wp(G, V(...tg)) to
//     X.hold or X.frame). RK.hookCam(G, tl) -> { tg (world), w, yaw, elev, fov } for local hook time tl (a slow orbit; tl = 0 is frame 1).
//   RK.hookStage(tl, ctx): stages the hook at local time tl (seconds; tl = 0 is the first frame of the video, the glove save
//     lands at tl = RK.HOOK_SAVE = 0.38; tl < 0 is the puck's flight before frame 1, from the shooter's stick at tl = -0.75).
//     ctx = { G (the rink set), goalie (a kitted bare-faced goalie), puck (RK.puck), cam, spray? (RK.spray), shooter? (skater,
//     seen far off in negative tl), stick? (goalie's RK.stick) }. Returns { puck: world pos, saved: bool }.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { crowdCards } from './ballpark1938.js';
import * as A from './assets.js';
export const label = labelSprite;

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INK = '#17121c';
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
const cloneTex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = T0.RepeatWrapping; c.repeat.set(rx, ry); return c; };
const glowC = new Map();
const GL = (T, c, i = 1.4) => { const k = c + i; if (!glowC.has(k)) glowC.set(k, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 })); return glowC.get(k); };
export const ICE_Y = 0, SKATE_H = 0.06, HOOK_SAVE = 0.38;
export const onIce = (p) => p.clone().setY(p.y + SKATE_H);

// ================================================================ TEAMS =============================================
// base sweater, band (chest band and sleeve rings), stripe (thin edging), crest text, crest colours
export const TEAMS = {
  MTL: { base: '#d42a2a', band: '#1f3a9a', stripe: '#ffffff', crest: 'M', ring: true, crestBg: '#ffffff', crestInk: '#d42a2a', socks: '#d42a2a' },
  NY: { base: '#2a52c8', band: '#d42a2a', stripe: '#ffffff', crest: 'NY', diag: true, crestInk: '#ffffff', socks: '#2a52c8' },
  DET: { base: '#d42a2a', band: '#ffffff', stripe: '#d42a2a', crest: 'D', ring: true, crestBg: '#ffffff', crestInk: '#d42a2a', socks: '#d42a2a' },
  WHT: { base: '#f4f2ec', band: '#d42a2a', stripe: '#1f3a9a', crest: 'M', ring: true, crestBg: '#d42a2a', crestInk: '#ffffff', socks: '#f4f2ec' },
  BOS: { base: '#ffcf2a', band: '#22222a', stripe: '#ffffff', crest: 'B', ring: true, crestBg: '#22222a', crestInk: '#ffcf2a', socks: '#22222a' },
  CHI: { base: '#e8e4dc', band: '#c8202c', stripe: '#22222a', crest: 'C', ring: true, crestBg: '#c8202c', crestInk: '#ffffff', socks: '#c8202c' },
  TOR: { base: '#1f4ab0', band: '#ffffff', stripe: '#1f4ab0', crest: 'T', ring: true, crestBg: '#ffffff', crestInk: '#1f4ab0', socks: '#1f4ab0' },
  GRN: { base: '#2a9a4a', band: '#ffd23a', stripe: '#ffffff', crest: 'G', ring: true, crestBg: '#ffd23a', crestInk: '#1f5a2a', socks: '#2a9a4a' },
  ORG: { base: '#ff7a1a', band: '#22222a', stripe: '#ffffff', crest: 'F', ring: true, crestBg: '#ffffff', crestInk: '#ff7a1a', socks: '#22222a' },
  PUR: { base: '#7a3ac8', band: '#ffd23a', stripe: '#ffffff', crest: 'K', ring: true, crestBg: '#ffd23a', crestInk: '#4a1a8a', socks: '#7a3ac8' },
  TEAL: { base: '#1aa8a8', band: '#22222a', stripe: '#ffffff', crest: 'S', ring: true, crestBg: '#ffffff', crestInk: '#0a6a6a', socks: '#1aa8a8' },
};

// ================================================================ MATERIALS =========================================
function iceTex(T, o = {}) { return cache(T, 'ice' + (o.practice ? 'p' : ''), () => K.paint(T, 2048, 1024, (x, hx, w, h) => { const r = K.rng(59), sx = w / 60, sz = h / 26;
  const X = (m) => (m + 30) * sx, Z = (m) => (m + 13) * sz;
  x.fillStyle = '#f2f7fb'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 120, ['rgb(222,236,248)', 'rgb(250,252,255)', 'rgb(214,230,246)'], 0.15, 0.3, 30, 140);
  // the lines are painted under the ice: slightly soft
  const line = (m, col, wd) => { x.fillStyle = col; x.fillRect(X(m) - wd * sx / 2, 0, wd * sx, h); };
  line(0, '#d8262c', 0.3); x.fillStyle = '#ffffff'; for (let z = -13; z < 13; z += 0.6) x.fillRect(X(0) - 0.06 * sx, Z(z), 0.12 * sx, 0.25 * sz);
  for (const s of [-1, 1]) { line(s * 7.6, '#1f4ab8', 0.3); line(s * 26.6, '#d8262c', 0.06); }
  const circ = (cx, cz, rad, col, lw = 0.06) => { x.strokeStyle = col; x.lineWidth = lw * sx; x.beginPath(); x.ellipse(X(cx), Z(cz), rad * sx, rad * sz, 0, 0, TAU); x.stroke(); };
  const dot = (cx, cz, rad, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(X(cx), Z(cz), rad * sx, rad * sz, 0, 0, TAU); x.fill(); };
  circ(0, 0, 4.5, '#1f4ab8', 0.08); dot(0, 0, 0.18, '#1f4ab8');
  for (const s of [-1, 1]) for (const zz of [-6.7, 6.7]) { circ(s * 20, zz, 4.5, '#d8262c', 0.07); dot(s * 20, zz, 0.32, '#d8262c'); for (const q of [-1, 1]) { x.fillStyle = '#d8262c'; x.fillRect(X(s * 20) - 0.9 * sx, Z(zz + q * 4.45) - 0.03 * sz, 1.8 * sx, 0.06 * sz); } }
  for (const s of [-1, 1]) for (const zz of [-6.7, 6.7]) dot(s * 5.6, zz, 0.3, '#d8262c');
  // goal creases: 1950s rectangles (red outline, pale blue fill)
  for (const s of [-1, 1]) { const gx = s * 26.6; x.fillStyle = 'rgba(120,170,235,.45)'; x.fillRect(Math.min(X(gx), X(gx - s * 1.2)), Z(-1.2), 1.2 * sx, 2.4 * sz); x.strokeStyle = '#d8262c'; x.lineWidth = 0.06 * sx; x.strokeRect(Math.min(X(gx), X(gx - s * 1.2)), Z(-1.2), 1.2 * sx, 2.4 * sz); }
  // skate scratches and snow (relief too)
  for (let i = 0; i < (o.practice ? 900 : 2600); i++) { const u = r() * w, v = r() * h, l = 20 + r() * 120, a = r() * TAU, c = 0.5 * (r() - 0.5);
    x.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.4})`; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(a + c) * l / 2, v + Math.sin(a + c) * l / 2, u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke();
    hx.strokeStyle = r() < 0.5 ? '#9a9a9a' : '#6a6a6a'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(u, v); hx.quadraticCurveTo(u + Math.cos(a + c) * l / 2, v + Math.sin(a + c) * l / 2, u + Math.cos(a) * l, v + Math.sin(a) * l); hx.stroke(); }
  for (let i = 0; i < 60; i++) { const u = r() * w, v = r() * h, rr = 20 + r() * 70, g = x.createRadialGradient(u, v, 0, u, v, rr); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(u - rr, v - rr, rr * 2, rr * 2); }
}, { strength: 0.5, blur: 1.5 })); }
function woodTex(T, base = '#b98048', seed = 5, n = 4) { return cache(T, 'wood' + base + seed + n, () => K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i <= n; i++) { const u = i * w / n; x.fillStyle = 'rgba(30,15,5,.4)'; x.fillRect(u - 2, 0, 4, h); hx.fillStyle = '#202020'; hx.fillRect(u - 3, 0, 6, h); }
  for (let i = 0; i < 50; i++) { const u = r() * w; x.strokeStyle = `rgba(${r() < 0.5 ? '40,20,5' : '255,240,210'},${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + (r() - 0.5) * 16, h / 3, u + (r() - 0.5) * 16, h * 2 / 3, u + (r() - 0.5) * 8, h); x.stroke(); } }, { strength: 0.9 })); }
function blockTex(T, base, low, band) { return cache(T, 'blk' + base + low, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(4); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  x.fillStyle = low; x.fillRect(0, h * 0.6, w, h * 0.4); if (band) { x.fillStyle = band; x.fillRect(0, h * 0.585, w, h * 0.03); } x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, h * 0.6, w, 5);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const u = (i + (j % 2) * 0.5) * w / 4, v = j * h / 8; x.strokeStyle = 'rgba(60,50,40,.2)'; x.lineWidth = 3; x.strokeRect(u, v, w / 4, h / 8); hx.strokeStyle = '#3a3a3a'; hx.lineWidth = 5; hx.strokeRect(u, v, w / 4, h / 8); }
  K.blotch(x, w, h, r, 40, [sh(base, 0.92), sh(base, 1.04)], 0.05, 0.1, 20, 80); }, { strength: 0.9 })); }
function textTex(T, lines, o = {}) { return canvasTex(T, o.w ?? 1024, o.h ?? 256, (x, w, h) => { x.fillStyle = o.bg ?? '#f8f4e6'; x.fillRect(0, 0, w, h); if (o.border !== false) { const b = o.bw ?? 14; x.strokeStyle = o.ink ?? INK; x.lineWidth = b; x.strokeRect(b, b, w - 2 * b, h - 2 * b); }
  const L = Array.isArray(lines) ? lines : [lines], fs = o.fs ?? Math.min(h * 0.62 / L.length, 200); x.fillStyle = o.ink ?? INK; x.font = FONT(fs); x.textAlign = 'center'; x.textBaseline = 'middle';
  L.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * fs * 1.08, w * 0.9)); }); }
const ADS = [['ACE COLA', '#d8282a', '#ffffff'], ['MAPLE TIRES', '#ffd23a', '#1f2f5a'], ['RED BEAR ALE', '#ffffff', '#c8202c'], ['NORTH STAR GAS', '#1f4ab0', '#ffffff'], ['POP CORN 10c', '#ff7a1a', '#ffffff'], ['GOLD TOP MILK', '#2a7a3a', '#ffd23a'], ['ZIPPO GUM', '#ffffff', '#1f4ab0'], ['CHIEF RADIO', '#22222a', '#ffd23a']];
function adTex(T, i) { const [txt, bg, fg] = ADS[i % ADS.length]; return cache(T, 'ad' + i, () => textTex(T, txt, { bg, ink: fg, w: 1024, h: 192, fs: 104, bw: 10, border: false })); }
function netTex(T) { return cache(T, 'net', () => { const t = canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 5; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8 - w / 16, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8 + h / 16); x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); }
function mats(T) { T0 = T; return cache(T, 'm', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  return {
    board: S({ color: '#f6f4ee', roughness: 0.45 }), rail: S({ color: '#e8c84a', roughness: 0.4 }), kick: S({ color: '#3a3a44', roughness: 0.5 }),
    standR: X(woodTex(T, '#b8322c', 6, 3), { roughness: 0.6 }), standB: X(woodTex(T, '#2a4a9a', 7, 3), { roughness: 0.6 }), standD: X(woodTex(T, '#7a2a24', 8, 3), { roughness: 0.7 }),
    wood: X(woodTex(T, '#b98048', 9), { roughness: 0.65 }), woodD: X(woodTex(T, '#7a4a26', 10), { roughness: 0.7 }), woodL: X(woodTex(T, '#d8a868', 12), { roughness: 0.65 }),
    wall: S({ color: '#3a2a2e', roughness: 0.85 }), wallL: S({ color: '#6a4a3e', roughness: 0.85 }), girder: S({ color: '#5a5a66', roughness: 0.55, metalness: 0.3 }), girderD: S({ color: '#3a3a44', roughness: 0.6, metalness: 0.3 }),
    red: S({ color: '#d8282a', roughness: 0.4 }), redP: S({ color: '#e0302a', roughness: 0.3, metalness: 0.2 }), white: S({ color: '#f6f4ee', roughness: 0.5 }), cream: S({ color: '#f2e8d0', roughness: 0.6 }),
    navy: S({ color: '#1f2f5a', roughness: 0.5 }), blue: S({ color: '#1f4aa8', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }), black: S({ color: '#1e1e24', roughness: 0.4 }), dark: S({ color: '#2a2a32', roughness: 0.5 }),
    steel: S({ color: '#c0c8d0', roughness: 0.25, metalness: 0.7 }), chrome: S({ color: '#e4eaf0', roughness: 0.15, metalness: 0.85 }), floor: S({ color: '#6a6a70', roughness: 0.9 }), rubber: S({ color: '#2a2a30', roughness: 0.85 }),
    leather: S({ color: '#c89a5a', roughness: 0.55 }), leatherD: S({ color: '#7a4a26', roughness: 0.55 }), tape: S({ color: '#f2f2ee', roughness: 0.8 }),
  }; }); }

// ================================================================ RINK ==============================================
// the boards path: a rounded rectangle (half sizes HX, HZ, corner radius RC), points every ~1 m with outward normals
const RINK = { HX: 30, HZ: 13, RC: 8.5 };
function boardPath(off = 0, step = 1) { const { HX, HZ, RC } = RINK, pts = [], hx = HX - RC, hz = HZ - RC, rc = RC + off;
  const push = (x, z, nx, nz) => pts.push({ x, z, nx, nz });
  const seg = (x0, z0, x1, z1, nx, nz) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / step)); for (let i = 0; i < n; i++) push(lerp(x0, x1, i / n), lerp(z0, z1, i / n), nx, nz); };
  // go round counter-clockwise seen from above (+y): +z side from -x to +x, right end, -z side, left end
  seg(-hx, HZ + off, hx, HZ + off, 0, 1); arcCW(hx, hz, Math.PI / 2, 0); seg(HX + off, hz, HX + off, -hz, 1, 0); arcCW(hx, -hz, 0, -Math.PI / 2);
  seg(hx, -HZ - off, -hx, -HZ - off, 0, -1); arcCW(-hx, -hz, -Math.PI / 2, -Math.PI); seg(-HX - off, -hz, -HX - off, hz, -1, 0); arcCW(-hx, hz, Math.PI, Math.PI / 2);
  function arcCW(cx, cz, a0, a1) { const n = Math.max(2, Math.round(rc * Math.PI / 2 / step)); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n); push(cx + Math.cos(a) * rc, cz + Math.sin(a) * rc, Math.cos(a), Math.sin(a)); } }
  return pts; }
// is a set-local point inside the rink (on the ice)?
export function onRink(x, z, m = 0) { const { HX, HZ, RC } = RINK, ax = Math.abs(x), az = Math.abs(z); if (ax > HX - m || az > HZ - m) return false; if (ax < HX - RC || az < HZ - RC) return true; return Math.hypot(ax - (HX - RC), az - (HZ - RC)) < RC - m; }

function goal(T, k, M, x, face) { const g = k.group(x, 0, 0, face > 0 ? Math.PI / 2 : -Math.PI / 2);   // local +z = the mouth direction (toward centre ice)
  const W = 1.83, H = 1.22, D = 1.0, r = 0.03;
  for (const s of [-1, 1]) k.cyl(r, r, H, M.redP, s * W / 2, H / 2, 0, { p: g, seg: 10 });
  k.cyl(r, r, W, M.redP, 0, H, 0, { p: g, seg: 10, rot: [0, 0, Math.PI / 2] });
  // base frame: a rounded loop on the ice behind the mouth, and a back hoop
  const loop = new T.CatmullRomCurve3([[-W / 2, 0.02, 0], [-W / 2 - 0.1, 0.02, -D * 0.6], [0, 0.02, -D], [W / 2 + 0.1, 0.02, -D * 0.6], [W / 2, 0.02, 0]].map(p => new T.Vector3(...p)));
  k.mesh(new T.TubeGeometry(loop, 24, 0.022, 6, false), M.redP, 0, 0, 0, { p: g, ink: 'none' });
  const hoop = new T.CatmullRomCurve3([[-W / 2, H, 0], [-W / 2 + 0.1, H * 0.85, -D * 0.45], [0, H * 0.6, -D * 0.6], [W / 2 - 0.1, H * 0.85, -D * 0.45], [W / 2, H, 0]].map(p => new T.Vector3(...p)));
  k.mesh(new T.TubeGeometry(hoop, 24, 0.018, 6, false), M.white, 0, 0, 0, { p: g, ink: 'none' });
  // the white net: a back panel and two sides (alpha-tested mesh texture)
  const nm = new T.MeshStandardMaterial({ map: netTex(T), alphaTest: 0.4, side: T.DoubleSide, color: '#ffffff', roughness: 0.8 });
  const back = new T.Mesh(new T.CylinderGeometry(W / 2 + 0.05, W / 2 + 0.12, H, 20, 1, true, Math.PI / 2, Math.PI), nm); back.scale.set(1, 1, D / (W / 2 + 0.1)); back.position.set(0, H / 2, 0);
  back.material.map = cloneTex(netTex(T), 6, 3); back.userData.noCheck = true; back.userData.inkClass = 'hidden'; back.castShadow = false; back.userData.keep = true; g.add(back);
  const top = new T.Mesh(new T.CircleGeometry(W / 2 + 0.05, 20, 0, Math.PI), nm); top.rotation.x = -Math.PI / 2; top.scale.set(1, D / (W / 2 + 0.1), 1); top.position.y = H; top.userData.noCheck = true; top.userData.inkClass = 'hidden'; top.castShadow = false; top.userData.keep = true; g.add(top);
  return g; }

export function rink(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = o.practice ? 'rink59p' : 'rink59'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 59), skip = [], upd = [], lamps = [], P = !!o.practice;
  // ---- ice: one painted plane (the lines are in the texture), clipped to the rounded rink by a ShapeGeometry ----
  { const it = iceTex(T, o), sh2 = new T.Shape(), { HX, HZ, RC } = RINK;
    sh2.moveTo(-HX + RC, -HZ); sh2.lineTo(HX - RC, -HZ); sh2.absarc(HX - RC, -HZ + RC, RC, -Math.PI / 2, 0); sh2.lineTo(HX, HZ - RC); sh2.absarc(HX - RC, HZ - RC, RC, 0, Math.PI / 2); sh2.lineTo(-HX + RC, HZ); sh2.absarc(-HX + RC, HZ - RC, RC, Math.PI / 2, Math.PI); sh2.lineTo(-HX, -HZ + RC); sh2.absarc(-HX + RC, -HZ + RC, RC, Math.PI, Math.PI * 1.5);
    const g = new T.ShapeGeometry(sh2, 24); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + HX) / (2 * HX), 1 - (p.getY(i) + HZ) / (2 * HZ)); g.rotateX(-Math.PI / 2);
    it.map.flipY = true;
    const ice = k.mesh(g, S({ map: it.map, normalMap: it.normalMap, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.22, metalness: 0.0, envMapIntensity: 1.3 }), 0, ICE_Y, 0, { ink: 'none', cast: false, keep: true });
    ice.userData.inkClass = 'silhouette'; ice.name = 'ice';
    // the concrete floor round the rink (bench area, aisles)
    k.box(90, 0.1, 60, M.floor, 0, -0.06, 0, { r: 0, cast: false, cls: 'silhouette' }).userData.noCheck = true; }
  // ---- boards: white panels round the path, a yellow cap rail, a dark kick plate, ads on the inner face ----
  const BH = 1.07, path = boardPath(0, 1.0), GATE = { x: -11.5, w: 1.1 };
  path.forEach((p, i) => { const q = path[(i + 1) % path.length], L = Math.hypot(q.x - p.x, q.z - p.z), mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, yaw = Math.atan2(q.x - p.x, q.z - p.z) - Math.PI / 2, nx = (p.nx + q.nx) / 2, nz = (p.nz + q.nz) / 2;
    if (Math.abs(mz - RINK.HZ) < 0.2 && Math.abs(mx - GATE.x) < GATE.w / 2) return;   // the gate opening to the bench / tunnel
    const cx = mx + nx * 0.06, cz = mz + nz * 0.06;
    k.box(L + 0.03, BH, 0.1, M.board, cx, BH / 2, cz, { r: 0, rot: [0, yaw, 0], cls: 'silhouette' });
    k.box(L + 0.04, 0.07, 0.2, M.rail, cx + nx * 0.03, BH + 0.03, cz + nz * 0.03, { r: 0.01, rot: [0, yaw, 0] });
    k.box(L + 0.03, 0.22, 0.02, M.kick, mx - nx * 0.006, 0.11, mz - nz * 0.006, { r: 0, rot: [0, yaw, 0], ink: 'none', cast: false });
    if (!P && i % 3 === 0 && Math.abs(nz) > 0.9) { const pm = k.mesh(new T.PlaneGeometry(L * 2.8, 0.5), S({ map: adTex(T, (i / 3) % ADS.length), roughness: 0.6 }), mx - nx * 0.005, 0.62, mz - nz * 0.005, { ink: 'none', rot: [0, yaw + Math.PI, 0], cast: false }); pm.userData.noCheck = true; } });
  // ---- goals ----
  goal(T, k, M, -26.6, 1); goal(T, k, M, 26.6, -1);
  // ---- the players' bench (behind the +z boards, x -10..-2), a raised floor, the gate, a tunnel into the stands ----
  const BZ = RINK.HZ + 0.12, BF = 0.12, SEATY = 0.5;
  { k.box(9.5, BF, 2.2, M.woodD, -6, BF / 2, BZ + 1.1, { r: 0, cls: 'silhouette' });
    k.box(9.0, 0.07, 0.42, M.woodL, -6, BF + SEATY - 0.035, BZ + 1.45, { r: 0.012 });
    for (const x of [-10, -7.5, -5, -2.5]) k.box(0.08, SEATY - 0.07, 0.36, M.woodD, x + 0.5, BF + (SEATY - 0.07) / 2, BZ + 1.45, { r: 0.01 });
    k.box(9.6, 1.25, 0.15, M.standD, -6, BF + 0.62, BZ + 1.85, { r: 0.01, cls: 'silhouette' });   // bench back wall (front of the stands)
    for (const sd of [-1, 1]) k.box(0.12, 1.25, 2.0, M.standD, -6 + sd * 4.8, 0.62, BZ + 1.0, { r: 0.01 });
    // tunnel: a dark arch in the stands behind the gate
    k.box(2.0, 2.6, 0.3, M.wall, GATE.x, 1.3, BZ + 5.5, { r: 0, cls: 'silhouette' });
    for (const sd of [-1, 1]) k.box(0.3, 2.8, 4.6, M.standD, GATE.x + sd * 1.15, 1.4, BZ + 3.2, { r: 0.01 });
    k.box(2.6, 0.4, 4.6, M.standD, GATE.x, 2.9, BZ + 3.2, { r: 0.01 });
    k.box(2.0, 0.1, 5.0, M.floor, GATE.x, 0.05, BZ + 3.0, { r: 0, cast: false }).userData.noCheck = true; }
  // ---- stands: stepped rows behind the boards all round (a gap for the tunnel), extruded along the path ----
  const SR = { N: 16, D: 0.82, DY: 0.46, Y0: 1.5, OFF: 2.4 };
  { const prof = new T.Shape(); prof.moveTo(0, 0); for (let i = 0; i < SR.N; i++) { const y = SR.Y0 + i * SR.DY; prof.lineTo(i * SR.D, y); prof.lineTo((i + 1) * SR.D, y); }
    const RE = SR.N * SR.D, YT = SR.Y0 + (SR.N - 1) * SR.DY; prof.lineTo(RE, YT + 3); prof.lineTo(RE + 0.4, YT + 3); prof.lineTo(RE + 0.4, 0); prof.closePath();
    const sp = boardPath(SR.OFF, 2.0);
    sp.forEach((p, i) => { const q = sp[(i + 1) % sp.length], L = Math.hypot(q.x - p.x, q.z - p.z) + 0.25, mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, nx = (p.nx + q.nx) / 2, nz = (p.nz + q.nz) / 2;
      if (Math.abs(mz - (RINK.HZ + SR.OFF)) < 0.5 && Math.abs(mx - GATE.x) < 1.6) return;
      if (Math.abs(mz - (RINK.HZ + SR.OFF)) < 0.5 && mx > -10.6 && mx < -1.4) { /* bench in front: stands start behind it */ }
      const g = new T.ExtrudeGeometry(prof, { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2);
      const m = k.mesh(g, i % 2 ? M.standR : M.standB, mx, 0, mz, { rot: [0, Math.atan2(nx, nz) - Math.PI / 2, 0], ink: 'box' }); m.userData.inkClass = 'silhouette';
      const uv = g.attributes.uv; for (let qq = 0; qq < uv.count; qq++) uv.setXY(qq, uv.getX(qq) / 2, uv.getY(qq) / 2); });
    // the front wall of the stands (between the boards and the first row): a dark rail wall
    // the arena shell: dark walls behind the top row, roof girders and hanging lamps
    const top = YT + 3; k.box(100, 0.4, 70, M.girderD, 0, top + 9, 0, { r: 0, cast: false, cls: 'silhouette' });
    for (const [w, d, x, z] of [[100, 0.4, 0, -RINK.HZ - SR.OFF - RE - 1], [100, 0.4, 0, RINK.HZ + SR.OFF + RE + 1], [0.4, 70, -RINK.HX - SR.OFF - RE - 1, 0], [0.4, 70, RINK.HX + SR.OFF + RE + 1, 0]]) k.box(w, top + 9, d, P ? M.wallL : M.wall, x, (top + 9) / 2, z, { r: 0, cast: false, cls: 'silhouette' });
    for (let x = -30; x <= 30; x += 6) { k.box(0.35, 0.9, 52, M.girder, x, top + 6.5, 0, { r: 0.01, cast: false }); }
    for (let z = -16; z <= 16; z += 8) k.box(64, 0.3, 0.25, M.girder, 0, top + 6.1, z, { r: 0.01, cast: false });
    // lamp rows over the ice: green enamel shades with bright bulbs (glowing), point lights for the warm pool
    for (let x = -24; x <= 24; x += 8) for (const z of [-7, 0, 7]) { const ly = top + 3.2; k.cyl(0.01, 0.01, 2.6, M.black, x, ly + 1.4, z, { seg: 4, cast: false });
      k.cyl(0.12, 0.75, 0.45, S({ color: P ? '#6a7a8a' : '#2f6a4a', roughness: 0.4, side: T.DoubleSide }), x, ly, z, { seg: 18, open: true, cast: false }); const b = k.sph(0.32, GL(T, '#fff6dc', 3.0), x, ly - 0.2, z, { cast: false }); b.userData.noCheck = true; }
    // high windows (practice: daylight panels on the long walls)
    if (P) for (const sd of [-1, 1]) for (let x = -36; x <= 36; x += 8) { const wz = sd * (RINK.HZ + SR.OFF + RE + 0.75);
      const wm = k.mesh(new T.PlaneGeometry(5.6, 4.2), new T.MeshBasicMaterial({ color: '#e8f4ff', fog: false, toneMapped: false }), x, YT + 1.8, wz, { ink: 'none', rot: [0, sd > 0 ? Math.PI : 0, 0], cast: false }); hidden(wm); skip.push(wm);
      for (const dx of [-1.4, 0, 1.4]) k.box(0.1, 4.2, 0.1, M.dark, x + dx, YT + 1.8, wz - sd * 0.05, { r: 0, cast: false }); k.box(5.6, 0.1, 0.1, M.dark, x, YT + 1.8, wz - sd * 0.05, { r: 0, cast: false }); }
    // banners hanging from the girders (invented pennant colours)
    if (!P) for (let i = 0; i < 8; i++) { const x = -21 + i * 6, z = RINK.HZ + SR.OFF + RE - 0.2; const c = ['#d8282a', '#1f4ab0', '#ffd23a', '#f6f4ee'][i % 4];
      k.box(1.6, 3.2, 0.05, S({ color: c, roughness: 0.7, side: T.DoubleSide }), x, top + 4, z, { r: 0, cast: false, ink: 'none' }); }
    root.userData._RE = RE; root.userData._YT = YT; }
  // ---- the four-sided hanging clock / scoreboard over centre ice ----
  const CLK = { y: 10.5 }, faces = [];
  const board = { home: o.home ?? 'MONTREAL', away: o.away ?? 'NEW YORK', hs: 0, as: 0, clock: '20:00', text: '1ST PERIOD' };
  const drawBoard = (x, w, h, b) => { x.fillStyle = '#17171e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8c84a'; x.lineWidth = 12; x.strokeRect(8, 8, w - 16, h - 16);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f6f2e6'; x.font = FONT(54); x.fillText(b.home, w * 0.24, 70, w * 0.42); x.fillText(b.away, w * 0.76, 70, w * 0.42);
    x.fillStyle = '#ffb03a'; x.font = FONT(170); x.fillText(String(b.hs), w * 0.24, 205); x.fillText(String(b.as), w * 0.76, 205);
    x.fillStyle = '#ffffff'; x.font = FONT(110); x.fillText(b.clock, w / 2, 200); x.fillStyle = '#9ad8ff'; x.font = FONT(44); x.fillText(b.text, w / 2, 320, w * 0.8); };
  if (!P) { const g = k.group(0, CLK.y, 0, 0); g.userData.keep = true; k.box(3.4, 1.9, 3.4, M.dark, 0, 0, 0, { p: g, r: 0.06 }); k.box(3.6, 0.2, 3.6, M.rail, 0, 1.0, 0, { p: g, r: 0.02 }); k.box(3.6, 0.2, 3.6, M.rail, 0, -1.0, 0, { p: g, r: 0.02 });
    for (const sd of [-1, 1]) for (const sd2 of [-1, 1]) k.cyl(0.02, 0.02, 9, M.black, sd * 1.4, 5.5, sd2 * 1.4, { p: g, seg: 4, cast: false });
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 384; const ctx = cv.getContext('2d'); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const cv2 = document.createElement('canvas'); cv2.width = 1024; cv2.height = 384; const ctx2 = cv2.getContext('2d'); const tex2 = new T.CanvasTexture(cv2); tex2.colorSpace = T.SRGBColorSpace;
    const fm = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.5 }), fm2 = new T.MeshStandardMaterial({ map: tex2, emissive: '#ffffff', emissiveMap: tex2, emissiveIntensity: 0.85, roughness: 0.5, transparent: true, opacity: 0, depthWrite: false });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, f = new T.Mesh(new T.PlaneGeometry(3.2, 1.2), fm); f.position.set(Math.sin(a) * 1.71, 0, Math.cos(a) * 1.71); f.rotation.y = a; f.userData.noCheck = true; f.userData.inkClass = 'hidden'; g.add(f); skip.push(f); faces.push(f);
      const f2 = new T.Mesh(new T.PlaneGeometry(3.2, 1.2), fm2); f2.position.set(Math.sin(a) * 1.72, 0, Math.cos(a) * 1.72); f2.rotation.y = a; f2.userData.noCheck = true; f2.userData.inkClass = 'hidden'; f2.renderOrder = 3; g.add(f2); skip.push(f2); }
    let key = '', key2 = '';
    const redraw = (b) => { const kk = JSON.stringify(b); if (kk === key) return; key = kk; drawBoard(ctx, 1024, 384, b); tex.needsUpdate = true; };
    const redraw2 = (b) => { const kk = JSON.stringify(b); if (kk === key2) return; key2 = kk; drawBoard(ctx2, 1024, 384, b); tex2.needsUpdate = true; };
    redraw(board);
    root.userData.score = (h, a) => { board.hs = h; board.as = a; fm2.opacity = 0; redraw(board); };
    root.userData.text = (s) => { board.text = s; fm2.opacity = 0; redraw(board); };
    root.userData.clock = (s) => { board.clock = s; fm2.opacity = 0; redraw(board); };
    root.userData.names = (h, a) => { board.home = h; board.away = a; fm2.opacity = 0; redraw(board); };
    root.userData.board = (b, kf = 1, from = null) => { if (from && kf < 1) { redraw({ ...board, ...from }); redraw2({ ...board, ...b }); fm2.opacity = clamp(kf); } else { Object.assign(board, b); redraw(board); fm2.opacity = 0; } }; }
  else { root.userData.score = root.userData.text = root.userData.clock = root.userData.names = root.userData.board = () => {}; }
  // practice: a few pucks on the ice and a bucket of pucks by the net
  if (P) { for (let i = 0; i < 14; i++) { const pk = puckMesh(T); pk.position.set(-18 + r() * 10, 0.015, -6 + r() * 12); pk.rotation.y = r() * 3; keepAll(pk); noChk(pk); root.add(pk); }
    k.cyl(0.22, 0.18, 0.36, M.woodD, -24.5, 0.18, 3.2, { seg: 14 }); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  // ---- crowd cards ----
  let CROWD = null;
  if (!P) { const list = [], RE = root.userData._RE;
    for (let i = 0; i < SR.N; i++) { const off = SR.OFF + (i + 0.55) * SR.D, y = SR.Y0 + i * SR.DY - 0.2, rp = boardPath(off, 0.74);
      for (const p of rp) { if (r() > 0.92) continue; if (Math.abs(p.z - (RINK.HZ + off)) < 0.5 && Math.abs(p.x - GATE.x) < 1.6) continue;
        list.push({ x: p.x + (r() - 0.5) * 0.1, y, z: p.z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.95 + r() * 0.12, flip: r() < 0.5, sit: true }); } }
    CROWD = crowdCards(T, list, {}); root.add(CROWD); skip.push(CROWD); }
  const LIGHT = P ? LIGHT_PRACTICE : LIGHT_ARENA;
  const marks = { crease: V(-25.75, ICE_Y, 0), homeGoal: V(-26.6, 0, 0), awayGoal: V(26.6, 0, 0), awayCrease: V(25.75, ICE_Y, 0), centre: V(0, 0, 0), slot: V(-17, 0, 0), wing: V(-14, 0, 7),
    bench: [-9.5, -8.2, -6.9, -5.6, -4.3, -3.0, -1.9].map(x => V(x + 0.1, BF + SEATY, BZ + 1.45)), benchFloor: BF, gate: V(GATE.x, 0, RINK.HZ), tunnel: V(GATE.x, 0, BZ + 4.6), clock: V(0, CLK.y, 0), boardZ: RINK.HZ, standFront: V(0, SR.Y0, RINK.HZ + SR.OFF + 0.5) };
  root.userData = Object.assign(root.userData, { indoor: true, light: JSON.parse(JSON.stringify(LIGHT)), sunDir: new T.Vector3(0.35, 0.9, 0.45).normalize(), lamps, skipTone: skip, fog: LIGHT.env.fog, noClouds: true, marks, cam: null, crowd: CROWD, kind: 'rink59',
    update(t, s = {}) { const cam = root.userData.cam; const q = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd || {}); if (CROWD) { CROWD.visible = !s.crowdOff; if (CROWD.visible) CROWD.userData.update(t, cam ? cam.position : null, q); } for (const f of upd) f(t, s); } });
  return root; }
export const LIGHT_ARENA = { tone: { lit: [1.58, 1.52, 1.4], shade: [0.66, 0.64, 0.78], lift: [0.04, 0.04, 0.05], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.98, 0.95],
  env: { hemi: ['#fff4e4', '#9aa8c8', 1.55], sun: ['#fff0d8', 2.4], fill: 0.6, lamps: 1, envI: 0.45, fog: ['#c8b8a8', 40, 160], exp: 0.95 } };
export const LIGHT_PRACTICE = { tone: { lit: [1.5, 1.5, 1.48], shade: [0.66, 0.68, 0.8], lift: [0.04, 0.04, 0.05], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 1, 1],
  env: { hemi: ['#eef6ff', '#9ab0c8', 1.6], sun: ['#ffffff', 2.4], fill: 0.6, lamps: 1, envI: 0.5, fog: ['#d8e4ee', 40, 160], exp: 0.95 } };
export const LIGHT_ROOM = { tone: { lit: [1.6, 1.44, 1.16], shade: [0.6, 0.54, 0.66], lift: [0.03, 0.025, 0.035], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.38 }, head: [1, 0.95, 0.88],
  env: { hemi: ['#ffe8cc', '#6a5a6a', 1.45], sun: ['#ffe6c0', 2.6], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#5a4a40', 20, 90], exp: 1.0 } };

// ================================================================ DRESSING ROOM + CORRIDOR =========================
export function dressingRoom(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'dressing59'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 77), skip = [], lamps = [];
  const W = 8, ZB = -2.8, D = 7.5, H = 3.0;
  const wt = blockTex(T, '#efe6cf', '#c8352c', '#f6f2e6'), wallM = S({ map: cloneTex(wt.map, 1, 1), normalMap: cloneTex(wt.normalMap, 1, 1), normalScale: new T.Vector2(0.4, 0.4), roughness: 0.8 });
  const fl = K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#8a8a8c'; x.fillRect(0, 0, w, h); const r2 = K.rng(3); K.blotch(x, w, h, r2, 60, ['rgb(120,120,124)', 'rgb(150,150,150)'], 0.1, 0.2, 20, 90); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(30,30,30,.25)'; x.fillRect(0, i * h / 4, w, 3); x.fillRect(i * w / 4, 0, 3, h); } }, { strength: 0.6 });
  const floorM = S({ map: cloneTex(fl.map, 4, 4), normalMap: cloneTex(fl.normalMap, 4, 4), roughness: 0.85 });
  k.box(W, 0.1, D, floorM, 0, -0.05, ZB + D / 2, { r: 0, cls: 'silhouette' });
  k.box(W, H, 0.2, wallM, 0, H / 2, ZB, { r: 0, cls: 'silhouette', uv: 3 }); k.box(0.2, H, D, wallM, -W / 2, H / 2, ZB + D / 2, { r: 0, cls: 'silhouette', uv: 3 });
  // right wall with a door gap (z 0.4..1.6) into the corridor
  const DZ0 = 0.3, DZ1 = 1.7; k.box(0.2, H, DZ0 - ZB, wallM, W / 2, H / 2, (ZB + DZ0) / 2, { r: 0, cls: 'silhouette', uv: 3 }); k.box(0.2, H, ZB + D - DZ1, wallM, W / 2, H / 2, (DZ1 + ZB + D) / 2, { r: 0, cls: 'silhouette', uv: 3 }); k.box(0.2, H - 2.3, DZ1 - DZ0, wallM, W / 2, 2.3 + (H - 2.3) / 2, (DZ0 + DZ1) / 2, { r: 0, cls: 'silhouette' });
  for (const z of [DZ0, DZ1]) k.box(0.26, 2.3, 0.08, M.woodD, W / 2, 1.15, z, { r: 0.01 });
  k.box(W, 0.12, D, S({ color: '#e8e2d2', roughness: 0.8 }), 0, H + 0.06, ZB + D / 2, { r: 0, cls: 'silhouette' });
  for (let z = ZB + 0.5; z < ZB + D; z += 1.2) k.box(W, 0.18, 0.16, M.wood, 0, H - 0.09, z, { r: 0.01, cast: false });
  // benches round the back and left walls, coat hooks and hanging red sweaters above
  const SEAT = 0.46, benchZ = ZB + 0.38;
  k.box(W - 0.6, 0.07, 0.42, M.woodL, 0, SEAT - 0.035, benchZ, { r: 0.012 }); for (const x of [-3.2, -1.1, 1.1, 3.2]) k.box(0.08, SEAT - 0.07, 0.36, M.woodD, x, (SEAT - 0.07) / 2, benchZ, { r: 0.01 });
  k.box(0.42, 0.07, 4.4, M.woodL, -W / 2 + 0.31, SEAT - 0.035, ZB + 2.8, { r: 0.012 }); for (const z of [ZB + 1.0, ZB + 2.8, ZB + 4.6]) k.box(0.36, SEAT - 0.07, 0.08, M.woodD, -W / 2 + 0.31, (SEAT - 0.07) / 2, z, { r: 0.01 });
  k.box(W - 0.4, 0.12, 0.06, M.wood, 0, 1.9, ZB + 0.13, { r: 0.01 });
  const hookX = [-3.0, -2.0, -1.0, 0.6, 1.6, 2.6, 3.4];
  hookX.forEach((x, i) => { k.cyl(0.012, 0.012, 0.12, M.chrome, x, 1.88, ZB + 0.22, { seg: 6, rot: [Math.PI / 2, 0, 0] });
    if (i === 0 || i === 6) { const sw = new T.Group(); const c = i % 3 === 2 ? '#f4f2ec' : '#d42a2a'; const b = k.box(0.5, 0.62, 0.06, S({ color: c, roughness: 0.85 }), 0, -0.36, 0, { p: sw, r: 0.03 }); k.box(0.52, 0.09, 0.065, S({ color: '#1f3a9a', roughness: 0.85 }), 0, -0.3, 0.001, { p: sw, r: 0.01, ink: 'none' });
      for (const s2 of [-1, 1]) k.box(0.14, 0.4, 0.05, S({ color: c, roughness: 0.85 }), s2 * 0.3, -0.3, 0, { p: sw, r: 0.02, rot: [0, 0, s2 * 0.35] }); sw.position.set(x, 1.9, ZB + 0.2); root.add(sw); } });
  // the mask hook (centre of the back wall, at head height), with a nameplate
  const HOOK = V(0.1, 1.62, ZB + 0.12); k.cyl(0.014, 0.014, 0.1, M.chrome, HOOK.x, HOOK.y + 0.1, ZB + 0.16, { seg: 6, rot: [Math.PI / 2, 0, 0] });
  // mirror (left of the hook), calendar, stick rack (right), a first-aid box, the trainer's table (left-front)
  { const mi = k.group(-1.5, 1.55, ZB + 0.12, 0); k.box(0.7, 0.9, 0.04, M.woodD, 0, 0, 0, { p: mi, r: 0.01 }); k.mesh(new T.PlaneGeometry(0.6, 0.8), S({ color: '#cfe2ec', roughness: 0.05, metalness: 0.7 }), 0, 0, 0.025, { p: mi, ink: 'none' }).userData.noCheck = true; }
  { const cal = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#fbf6e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8282a'; x.fillRect(0, 0, w, 100); x.fillStyle = '#ffffff'; x.font = FONT(42); x.textAlign = 'center'; x.fillText('NOV', w / 2, 44); x.fillText('1959', w / 2, 88); x.fillStyle = INK; x.font = FONT(22, 600);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const d = j * 7 + i + 1; if (d <= 30) x.fillText(String(d), 24 + i * 34, 140 + j * 44); } x.strokeStyle = '#d8282a'; x.lineWidth = 4; x.beginPath(); x.arc(24, 134, 16, 0, TAU); x.stroke(); });
    k.mesh(new T.PlaneGeometry(0.42, 0.6), S({ map: cal, roughness: 0.7 }), 1.2, 1.5, ZB + 0.11, { ink: 'none' }).userData.noCheck = true; }
  for (let i = 0; i < 6; i++) { const st = stick(T); st.position.set(2.5 + i * 0.16, 0.02, ZB + 0.25); st.rotation.set(-0.1, Math.PI / 2, 0.02 * (i - 3)); st.scale.setScalar(0.95); keepAll(st); noChk(st); root.add(st); }
  k.box(0.38, 0.26, 0.16, S({ color: '#f6f4ee', roughness: 0.5 }), -3.2, 1.3, ZB + 0.12, { r: 0.02 }); k.box(0.2, 0.06, 0.01, S({ color: '#d8282a', roughness: 0.5 }), -3.2, 1.3, ZB + 0.2, { r: 0, ink: 'none' }); k.box(0.06, 0.2, 0.01, S({ color: '#d8282a', roughness: 0.5 }), -3.2, 1.3, ZB + 0.205, { r: 0, ink: 'none' });
  const TBL = { x: -2.6, z: 1.6, y: 0.82 }; k.box(1.9, 0.1, 0.7, S({ color: '#e8e2d2', roughness: 0.6 }), TBL.x, TBL.y - 0.05, TBL.z, { r: 0.03 }); for (const [dx, dz] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]]) k.box(0.06, TBL.y - 0.1, 0.06, M.steel, TBL.x + dx, (TBL.y - 0.1) / 2, TBL.z + dz, { r: 0.01 });
  k.box(0.5, 0.08, 0.3, S({ color: '#f6f4ee', roughness: 0.8 }), TBL.x - 0.6, TBL.y + 0.04, TBL.z, { r: 0.03 });
  // a skate pile and a towel bin on the floor
  k.cyl(0.25, 0.22, 0.5, S({ color: '#8a6a4a', roughness: 0.8 }), 3.4, 0.25, 2.6, { seg: 16 }); k.sph(0.22, S({ color: '#f6f4ee', roughness: 0.9 }), 3.4, 0.5, 2.6, { seg: 12 });
  // the bare bulb
  { const bz = 0.4; k.cyl(0.006, 0.006, 0.8, M.black, 0, H - 0.4, bz, { seg: 5, cast: false }); k.sph(0.08, GL(T, '#fff2c8', 2.8), 0, H - 0.86, bz, { cast: false });
    const L = new T.PointLight('#ffe2b0', 2.6, 12, 1.2); L.position.set(0, H - 1.0, bz + 0.4); L.userData.k = 2.6; root.add(L); lamps.push(L); }
  // ---- the corridor: from the door (x = W/2) along +x, 2.4 wide, block walls, pipes, bulbs, a TO ICE sign at the far end ----
  const CX0 = W / 2, CL = 14, CZ = (DZ0 + DZ1) / 2, CW = 2.4;
  { const ct = blockTex(T, '#e8e2d4', '#6a7a8a', null), cm = S({ map: cloneTex(ct.map, 1, 1), normalMap: cloneTex(ct.normalMap, 1, 1), normalScale: new T.Vector2(0.4, 0.4), roughness: 0.85 });
    k.box(CL, 0.1, CW, floorM, CX0 + CL / 2, -0.05, CZ, { r: 0, cls: 'silhouette' });
    for (const sd of [-1, 1]) k.box(CL, H, 0.2, cm, CX0 + CL / 2, H / 2, CZ + sd * (CW / 2 + 0.1), { r: 0, cls: 'silhouette', uv: 3 });
    k.box(CL, 0.12, CW + 0.4, S({ color: '#d8d2c2', roughness: 0.8 }), CX0 + CL / 2, H + 0.06, CZ, { r: 0, cls: 'silhouette' });
    for (const y of [H - 0.25, H - 0.45]) k.cyl(0.05, 0.05, CL, M.steel, CX0 + CL / 2, y, CZ - CW / 2 + 0.12, { seg: 10, rot: [0, 0, Math.PI / 2] });
    for (let x = CX0 + 2; x < CX0 + CL; x += 3.5) { k.sph(0.07, GL(T, '#fff2c8', 2.6), x, H - 0.25, CZ + 0.3, { cast: false }); const L = new T.PointLight('#ffe8c0', 1.4, 7, 1.4); L.position.set(x, H - 0.5, CZ); L.userData.k = 1.4; root.add(L); lamps.push(L); }
    // the far end: bright rink light and a TO ICE sign
    const fe = k.mesh(new T.PlaneGeometry(CW, H), new T.MeshBasicMaterial({ color: '#f4f8ff', fog: false, toneMapped: false }), CX0 + CL - 0.05, H / 2, CZ, { ink: 'none', rot: [0, -Math.PI / 2, 0], cast: false }); hidden(fe); skip.push(fe);
    k.mesh(new T.PlaneGeometry(1.2, 0.36), S({ map: textTex(T, 'TO ICE  >', { bg: '#d8282a', ink: '#ffffff', w: 512, h: 160, fs: 90, bw: 8 }), roughness: 0.5 }), CX0 + 6, 2.2, CZ - CW / 2 + 0.01, { ink: 'none', cast: false }).userData.noCheck = true;
    k.mesh(new T.PlaneGeometry(0.9, 0.3), S({ map: textTex(T, 'TRAINER', { bg: '#f6f2e6', ink: '#1f3a9a', w: 512, h: 160, fs: 90, bw: 8 }), roughness: 0.5 }), CX0 + 2.0, 2.15, CZ + CW / 2 - 0.01, { ink: 'none', rot: [0, Math.PI, 0], cast: false }).userData.noCheck = true;
    const L2 = new T.PointLight('#e8f0ff', 2.0, 10, 1.3); L2.position.set(CX0 + CL - 1.5, 2, CZ); L2.userData.k = 2.0; root.add(L2); lamps.push(L2); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { plante: V(-0.7, 0, 0.6), blake: V(0.9, 0, 0.7), bench: [-2.4, -1.2, 0, 1.2, 2.4].map(x => V(x, SEAT, benchZ)), table: V(TBL.x, TBL.y, TBL.z), hook: HOOK, mirror: V(-1.5, 1.55, ZB + 0.14), calendar: V(1.2, 1.5, ZB + 0.12),
    door: V(W / 2, 0, CZ), corridor0: V(CX0 + CL - 2.0, 0, CZ), corridor1: V(CX0 + 1.0, 0, CZ), corridorYaw: -Math.PI / 2, zb: ZB };
  root.userData = { indoor: true, light: JSON.parse(JSON.stringify(LIGHT_ROOM)), sunDir: new T.Vector3(-0.3, 0.85, 0.5).normalize(), lamps, skipTone: skip, fog: LIGHT_ROOM.env.fog, noClouds: true, marks, update() {}, cam: null, kind: 'dressing59' };
  return root; }

// ================================================================ PROPS =============================================
function puckMesh(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); k.cyl(0.055, 0.055, 0.03, S({ color: '#1c1c22', roughness: 0.35 }), 0, 0, 0, { seg: 24 }); k.cyl(0.0555, 0.0555, 0.012, S({ color: '#34343c', roughness: 0.6 }), 0, 0, 0, { seg: 24, ink: 'none' }); return g; }
export function puck(T) { mats(T); const g = new T.Group(); g.name = 'puck'; const disc = puckMesh(T); g.add(disc);
  const sm = new T.MeshBasicMaterial({ color: '#2a2a36', transparent: true, opacity: 0.3, depthWrite: false, fog: false });
  const cg = new T.ConeGeometry(0.05, 1, 16, 1, true); cg.translate(0, -0.5, 0);   // apex at the puck, opening backwards: we flip
  const streak = new T.Mesh(cg, sm); streak.userData.inkClass = 'hidden'; streak.castShadow = false; g.add(streak);
  g.traverse(q => { q.userData.noCheck = true; q.userData.keep = true; }); disc.traverse(q => { if (q.isMesh) q.castShadow = true; });
  const Y = new T.Vector3(0, 1, 0), vv = new T.Vector3();
  g.userData.fly = (p, v, spin = 0) => { g.visible = true; g.position.copy(p); const s = v ? v.length() : 0; disc.rotation.set(0, spin, 0);
    if (s > 0.5) { vv.copy(v).normalize().negate(); streak.visible = true; streak.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), vv); const L = clamp(s * 0.04, 0.1, 0.8); streak.scale.set(0.8, L, 0.8); sm.opacity = 0.16 + 0.08 * clamp(s / 20); disc.rotation.x = 0.9; }
    else streak.visible = false; g.updateMatrixWorld(true); };
  g.userData.fly(new T.Vector3(), null); return g; }
export function stick(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'stick'; const k = makeKit(T, g), L = o.L ?? 1.25, goalie = !!o.goalie;
  // heel at the origin; the shaft runs up +y (a little back), the blade along +x
  k.box(0.035, L, 0.022, M.woodL, 0, L / 2, 0, { r: 0.008 }); if (goalie) k.box(0.075, 0.5, 0.024, M.woodL, 0, 0.25, 0, { r: 0.008 });
  k.box(0.04, 0.12, 0.026, M.black, 0, L - 0.06, 0, { r: 0.006, ink: 'none' });
  const BL = goalie ? 0.36 : 0.3, BH = goalie ? 0.09 : 0.065; k.box(BL, BH, 0.02, M.woodL, BL / 2 - 0.02, BH / 2, 0, { r: 0.006 }); k.box(BL * 0.7, BH * 0.9, 0.024, M.black, BL * 0.55, BH / 2, 0, { r: 0.004, ink: 'none' });
  noChk(g); keepAll(g); g.userData.L = L; return g; }
// orient a stick: shaft from heel (world, on the ice) up through the hand (world); blade toward bladeDir (world, horizontal)
export function holdStick(st, hand, heel, bladeDir) { const T = st.userData._T || null; const Yv = hand.clone().sub(heel), L = Yv.length(); Yv.normalize(); const Xv = bladeDir.clone(); Xv.addScaledVector(Yv, -Xv.dot(Yv)).normalize(); const Zv = Xv.clone().cross(Yv).normalize();
  st.matrix.makeBasis(Xv, Yv, Zv); st.quaternion.setFromRotationMatrix(st.matrix); st.position.copy(heel); st.visible = true; st.updateMatrixWorld(true); return L; }
export function spray(T, o = {}) { const N = o.n ?? 320, geo = new T.BufferGeometry(), pos = new Float32Array(N * 3), al = new Float32Array(N); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('alpha', new T.BufferAttribute(al, 1));
  const tex = cache(T, 'flake', () => canvasTex(T, 64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(240,248,255,.9)'); g.addColorStop(1, 'rgba(230,240,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
  const m = new T.PointsMaterial({ map: tex, size: o.size ?? 0.07, sizeAttenuation: true, transparent: true, depthWrite: false, color: '#ffffff', fog: false });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute float alpha; varying float vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA = alpha;'); s.fragmentShader = 'varying float vA;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= vA;'); };
  const pts = new T.Points(geo, m); pts.frustumCulled = false; pts.userData.noCheck = pts.userData.noFit = true; pts.userData.inkClass = 'hidden'; pts.renderOrder = 4; pts.raycast = () => {};
  const h = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  pts.userData.set = (t, bursts = [], camPos = null) => { let j = 0;
    for (let b = 0; b < bursts.length && j < N; b++) { const B = bursts[b], age = t - B.t0, life = B.life ?? 0.6; if (age < 0 || age > life + 0.2) continue; const n = Math.min(B.n ?? 40, N - j), sp = B.s ?? 3, d = B.d;
      for (let i = 0; i < n; i++, j++) { const ti = age - h(i, 3) * 0.12; if (ti < 0 || ti > life) { al[j] = 0; pos[j * 3 + 1] = -99; continue; }
        const ax = d.x + (h(i, 1) - 0.5) * 1.1, ay = Math.abs(d.y) + 0.3 + h(i, 2) * 0.8, az = d.z + (h(i, 4) - 0.5) * 1.1, v = sp * (0.4 + 0.8 * h(i, 5)), dr = Math.exp(-ti * 2.5);
        const px = B.p.x + ax * v * (1 - dr) / 2.5, py = Math.max(B.p.y, B.p.y + ay * v * (1 - dr) / 2.5 - 2.2 * ti * ti), pz = B.p.z + az * v * (1 - dr) / 2.5;
        pos[j * 3] = px; pos[j * 3 + 1] = py; pos[j * 3 + 2] = pz; let a = (1 - ti / life) * 0.95; if (camPos && Math.hypot(px - camPos.x, py - camPos.y, pz - camPos.z) < 1.5) a = 0; al[j] = a; } }
    for (; j < N; j++) { al[j] = 0; pos[j * 3 + 1] = -99; } geo.attributes.position.needsUpdate = true; geo.attributes.alpha.needsUpdate = true; pts.visible = true; };
  return pts; }
export function trophy(T) { const M = mats(T), g = new T.Group(); g.name = 'trophy'; const k = makeKit(T, g), sil = S({ color: '#e4eaf0', roughness: 0.18, metalness: 0.85 });
  k.cyl(0.2, 0.24, 0.12, M.woodD, 0, 0.06, 0, { seg: 24 }); k.lathe([[0, 0], [0.08, 0], [0.04, 0.05], [0.035, 0.2], [0.07, 0.26], [0.18, 0.34], [0.22, 0.5], [0.2, 0.52], [0, 0.44]], sil, 0, 0.12, 0, { seg: 32 });
  for (const s of [-1, 1]) k.mesh(new T.TorusGeometry(0.07, 0.014, 8, 16, Math.PI * 1.2), sil, s * 0.22, 0.52, 0, { ink: 'none', rot: [0, 0, s > 0 ? -1.2 : Math.PI + 1.2] });
  keepAll(g); return noChk(g); }
export function qmark(T, o = {}) { return labelSprite(T, o.text ?? '?', { h: o.h ?? 0.7, fill: o.fill ?? '#ffd23a', depthTest: false }); }
export function needle(T) { const tex = cache(T, 'needleT', () => canvasTex(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.translate(w / 2, h / 2); x.rotate(-0.7);
    x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 46; x.beginPath(); x.moveTo(-170, 0); x.lineTo(170, 0); x.stroke(); x.strokeStyle = '#dfe6ee'; x.lineWidth = 26; x.stroke();
    x.fillStyle = INK; x.beginPath(); x.ellipse(-130, 0, 22, 9, 0, 0, TAU); x.fill(); x.rotate(0.7);
    x.strokeStyle = INK; x.lineWidth = 22; x.beginPath(); x.moveTo(-95, 80); x.bezierCurveTo(-200, 180, 60, 220, 120, 130); x.stroke(); x.strokeStyle = '#ff4a6a'; x.lineWidth = 11; x.stroke(); }));
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); s.renderOrder = 7; s.scale.set(0.5, 0.5, 1); hidden(s); return s; }
export function plaster(T) { const tex = cache(T, 'plasterT', () => canvasTex(T, 256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = INK; x.beginPath(); x.roundRect(6, 30, w - 12, h - 60, 30); x.fill(); x.fillStyle = '#f2d2a8'; x.beginPath(); x.roundRect(14, 38, w - 28, h - 76, 24); x.fill();
    x.fillStyle = '#e8b88a'; x.fillRect(w / 2 - 30, 40, 60, h - 80); x.fillStyle = 'rgba(120,70,40,.4)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(40 + (i % 6) * 36, 52 + Math.floor(i / 6) * 22, 3, 0, TAU); x.fill(); } }));
  const m = new T.Mesh(new T.PlaneGeometry(0.22, 0.11), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.renderOrder = 3; m.userData.noCheck = m.userData.noInk = m.userData.noDepth = true; m.castShadow = false; return m; }
// on a sticky face: across the nose (head-local, in front of the face decal); tilted a little
export function wearPlaster(c, p, on = true) { if (p.parent !== c.head) { c.head.add(p); p.position.set(0.02, -0.03, 0.055 + 0.012); p.rotation.set(0, 0, -0.35); } p.visible = !!on; }
let MASKP = null;
export async function mask(T, o = {}) { mats(T);
  if (!MASKP) MASKP = (async () => { let m = null; try { m = await A.loadModel('goalie_mask_vintage', { height: 1, fallback: false }); } catch (e) { m = null; }
    if (m) { const pale = new T.MeshStandardMaterial({ color: '#f4ead6', roughness: 0.45 }); m.traverse(q => { if (q.isMesh) { const c0 = q.material && q.material.color ? q.material.color : null, l = c0 ? (c0.r + c0.g + c0.b) / 3 : 1;
          q.material = l < 0.12 ? new T.MeshStandardMaterial({ color: '#2a2224', roughness: 0.6 }) : pale; q.userData.inkClass = 'world'; } }); return m; }
    return null; })();
  const proto = await MASKP, g = new T.Group(); g.name = 'mask59';
  if (proto) { const m = proto.clone(true); const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()); m.position.sub(c); const inner = new T.Group(); inner.add(m); inner.scale.setScalar(1 / s.y); g.add(inner); g.userData.source = 'model'; }
  else { // fallback: a pale fibreglass shell with eye holes and breathing holes
    const sm = new T.MeshStandardMaterial({ color: '#f4ead6', roughness: 0.45, side: T.DoubleSide }); const shell = new T.Mesh(new T.SphereGeometry(0.5, 32, 24, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.08, Math.PI * 0.8), sm); shell.rotation.y = Math.PI; shell.scale.set(0.82, 1.0, 0.5); shell.position.z = -0.12; g.add(shell);
    const hm = new T.MeshBasicMaterial({ color: '#2a2224' }); for (const s2 of [-1, 1]) { const e = new T.Mesh(new T.CircleGeometry(0.07, 16), hm); e.scale.set(1.3, 0.8, 1); e.position.set(s2 * 0.15, 0.08, 0.13); g.add(e); }
    for (let i = 0; i < 6; i++) { const hh = new T.Mesh(new T.CircleGeometry(0.018, 8), hm); hh.position.set((i % 3 - 1) * 0.07, -0.18 - Math.floor(i / 3) * 0.06, 0.12); g.add(hh); } g.userData.source = 'fallback'; }
  g.traverse(q => { q.userData.noCheck = true; q.userData.keep = true; if (q.isMesh) q.castShadow = true; });
  g.scale.setScalar(o.h ?? 0.5); return g; }
// put a mask on a sticky's face (head-local; the head card faces the camera, so the mask does too). on = false hides it.
export const MASK_ON = { y: -0.04, z: 0.12, s: 0.46, sz: 0.55 };
export function wearMask(c, m, on = true) { if (on) { if (m.parent !== c.head) c.head.add(m); m.position.set(0, MASK_ON.y, MASK_ON.z); m.rotation.set(0.04, 0, 0); m.scale.set(MASK_ON.s, MASK_ON.s, MASK_ON.s * MASK_ON.sz); m.visible = true; }
  else if (m.parent === c.head) m.visible = false; c.root.updateMatrixWorld(true); }

// ================================================================ CAST ===============================================
export const planteSpec = (o = {}) => ({ bean: true, seed: 591, hat: 'none', hair: '#1a1214', hairStyle: 'side', wide: 0.96, brows: 'thick', costume: { base: TEAMS.MTL.base, seed: 591 }, sleeve: TEAMS.MTL.base, legC: '#d42a2a', shoe: '#2a1a14', _rk: { role: 'goalie', team: 'MTL', mask: !!o.mask }, ...o });
export const blakeSpec = (o = {}) => ({ bean: true, seed: 592, hat: 'homburg', hatC: '#7a7a82', hair: '#8a8a8a', hairStyle: 'side', wide: 1.16, brows: 'thick', costume: { base: '#f4f2ec', coat: '#2e3040', collar: '#ffffff', cravat: '#b02a2a', buttons: '#1a1a20', trousers: '#2e3040', seed: 592 }, sleeve: '#2e3040', legC: '#2e3040', shoe: '#1a1414', _rk: { role: 'coach' }, ...o });
const SKH = ['#3a2416', '#c8944a', '#1a1214', '#6a3a1e', '#e8c060', '#2a1a12', '#8a5a2a'];
export const shooterSpec = (i = 0, o = {}) => ({ bean: true, seed: 600 + i, hat: 'none', hair: SKH[(i + 2) % SKH.length], hairStyle: 'side', tache: i % 3 === 2, tacheC: SKH[(i + 2) % SKH.length], costume: { base: TEAMS.NY.base, seed: 600 + i }, sleeve: TEAMS.NY.base, legC: '#2a52c8', shoe: '#1a1414', _rk: { role: 'skater', team: 'NY', num: [9, 17, 4, 21, 12][i % 5] }, ...o });
export const mateSpec = (i = 0, o = {}) => ({ bean: true, seed: 610 + i, hat: 'none', hair: SKH[i % SKH.length], hairStyle: 'side', tache: i % 4 === 1, tacheC: SKH[i % SKH.length], costume: { base: TEAMS.MTL.base, seed: 610 + i }, sleeve: TEAMS.MTL.base, legC: '#d42a2a', shoe: '#1a1414', _rk: { role: 'skater', team: 'MTL', num: [9, 4, 12, 16, 2, 19][i % 6] }, ...o });
export const goalieSpec = (team = 'MTL', i = 0, o = {}) => ({ bean: true, seed: 620 + i, hat: 'none', hair: SKH[(i + 4) % SKH.length], hairStyle: 'side', costume: { base: TEAMS[team].base, seed: 620 + i }, sleeve: TEAMS[team].base, legC: TEAMS[team].socks, shoe: '#2a1a14', _rk: { role: 'goalie', team, mask: !!o.mask }, ...o });
export const trainerSpec = (o = {}) => ({ bean: true, seed: 630, hat: 'flatcap', hatC: '#f4f2ec', hair: '#5a3a22', hairStyle: 'side', tache: true, tacheC: '#5a3a22', costume: { base: '#fbfbf8', buttons: '#c8c8c0', trousers: '#fbfbf8', seed: 630 }, sleeve: '#fbfbf8', legC: '#fbfbf8', shoe: '#1a1414', _rk: { role: 'trainer' }, ...o });
export const refSpec = (o = {}) => ({ bean: true, seed: 631, hat: 'none', hair: '#3a2a22', hairStyle: 'side', costume: { base: '#f6f4ee', vstripes: '#17121c', seed: 631 }, sleeve: '#f6f4ee', legC: '#22222a', shoe: '#1a1414', _rk: { role: 'ref' }, ...o });

function torsoOf(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
// paint a hockey sweater on the torso canvas (front = u 0.5): chest band with stripes, hem band, crest
export function sweater(T, c, team = 'MTL', o = {}) { const tm = torsoOf(c); if (!tm) return c; const Tm = typeof team === 'string' ? TEAMS[team] : team, cv = tm.material.map.image, x = cv.getContext('2d'), S2 = cv.width;
  const band = (y0, hgt) => { x.fillStyle = Tm.stripe; x.fillRect(0, y0 - 10, S2, hgt + 20); x.fillStyle = Tm.band; x.fillRect(0, y0, S2, hgt); };
  if (!Tm.diag) band(150, 70); band(410, 40);
  x.save(); x.translate(S2 / 2, Tm.diag ? 190 : 185); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (Tm.ring) { x.fillStyle = Tm.crestBg; x.strokeStyle = Tm.band; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 62, 0, TAU); x.fill(); x.stroke(); x.fillStyle = Tm.crestInk; x.font = FONT(84); x.fillText(Tm.crest, 0, 5); }
  else { x.rotate(-0.25); x.font = FONT(80); x.lineWidth = 12; x.strokeStyle = Tm.band; x.strokeText(Tm.crest, 0, 0); x.fillStyle = Tm.crestInk; x.fillText(Tm.crest, 0, 0); }
  x.restore();
  // the back: a big number (seen on the back card)
  if (o.num != null) { x.save(); x.font = FONT(120); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = Tm.band; x.fillStyle = Tm.stripe; for (const u of [0.02, 0.98]) { x.strokeText(String(o.num), u * S2, 290); x.fillText(String(o.num), u * S2, 290); } x.restore(); }
  x.fillStyle = 'rgba(20,20,40,.12)'; for (let u = 0; u < S2; u += 18) x.fillRect(u, 0, 2, S2);   // knit
  tm.material.map.needsUpdate = true; return c; }
// ---- per-role gear and the pose wrapper ----
const leatherTex = (T) => cache(T, 'padT', () => K.paint(T, 128, 256, (x, hx, w, h) => { x.fillStyle = '#c8945a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 1; i < 4; i++) { const u = i * w / 4; x.fillStyle = 'rgba(90,50,20,.55)'; x.fillRect(u - 2, 0, 4, h); hx.fillStyle = '#303030'; hx.fillRect(u - 3, 0, 6, h); }
  x.fillStyle = '#8a5a2a'; x.fillRect(0, h * 0.62, w, 10); x.fillRect(0, h * 0.3, w, 10); x.fillStyle = 'rgba(255,240,210,.25)'; x.fillRect(4, 0, 6, h); x.strokeStyle = '#5a3418'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); }, { strength: 1.4 }));
export function kit(T, c, o = {}) { mats(T); const rk = { ...(c.spec._rk || {}), ...o }; c.userData = c.userData || {}; c.userData.rk = rk; const sticky = c.spec;
  const hockey = rk.role === 'goalie' || rk.role === 'skater', skates = hockey || rk.role === 'ref';
  if (hockey) sweater(T, c, rk.team || 'MTL', { num: rk.role === 'skater' ? rk.num : 1 });
  const parts = []; const mk = (m) => { m.castShadow = false; m.userData.noCheck = true; m.userData.noInk = false; parts.push(m); return m; };
  const flatM = (col, e = 0.75) => { const cc = new T.Color(col); return new T.MeshToonMaterial({ color: cc.clone().multiplyScalar(0.45), emissive: cc.clone().multiplyScalar(e) }); };
  // skates (black boots, steel blades) under the shoes
  if (skates) for (const l of c.legs) { const g = new T.Group(); const boot = new T.Mesh(new T.BoxGeometry(0.075, 0.07, 0.13), flatM(rk.role === 'goalie' ? '#3a2a22' : '#1e1e24', 0.5)); boot.position.set(0, 0.02, 0.005);
    const blade = new T.Mesh(new T.BoxGeometry(0.008, 0.028, 0.17), flatM('#dfe6ee', 0.95)); blade.position.set(0, -0.03, 0.005); g.add(mk(boot), mk(blade)); l.shoe.add(g); l.skate = g; }
  // goalie: pads in front of the shins, a trapper on the left hand, a blocker on the right
  const pads = [];
  if (rk.role === 'goalie') { const pt = leatherTex(T), pm = new T.MeshStandardMaterial({ map: pt.map, normalMap: pt.normalMap, roughness: 0.55, color: '#ffffff' });
    for (const l of c.legs) { const p = new T.Mesh(new RoundedBoxGeo(T, 0.19, 0.56, 0.085, 0.035), pm); p.userData.inkClass = 'world'; p.castShadow = true; p.userData.noCheck = true; c.body.add(p); pads.push({ l, p }); }
    const trap = new T.Group(); { const pal = new T.Mesh(new T.SphereGeometry(0.1, 18, 14), new T.MeshStandardMaterial({ color: '#8a5a2a', roughness: 0.5 })); pal.scale.set(1.05, 1.15, 0.55);
      const cuff = new T.Mesh(new T.CylinderGeometry(0.06, 0.065, 0.08, 14), new T.MeshStandardMaterial({ color: '#c89a5a', roughness: 0.5 })); cuff.position.set(0, -0.1, 0); const web = new T.Mesh(new T.BoxGeometry(0.12, 0.08, 0.02), new T.MeshStandardMaterial({ color: '#5a3418', roughness: 0.6 })); web.position.set(0.02, 0.1, 0.03);
      for (const m of [pal, cuff, web]) { m.userData.inkClass = 'world'; m.userData.noCheck = true; m.castShadow = true; trap.add(m); } }
    c.arms.l.hand.add(trap); c.userData.trapper = trap;
    const blk = new T.Group(); { const b = new T.Mesh(new RoundedBoxGeo(T, 0.17, 0.23, 0.045, 0.02), new T.MeshStandardMaterial({ color: '#c89a5a', roughness: 0.55 })); b.position.set(0.04, 0.0, 0.03);
      const gl = new T.Mesh(new T.SphereGeometry(0.06, 14, 10), new T.MeshStandardMaterial({ color: '#8a5a2a', roughness: 0.5 })); gl.scale.set(1, 0.9, 0.8);
      for (const m of [b, gl]) { m.userData.inkClass = 'world'; m.userData.noCheck = true; m.castShadow = true; blk.add(m); } }
    c.arms.r.hand.add(blk); c.userData.blocker = blk; }
  else if (rk.role === 'skater') { for (const s of ['l', 'r']) { const gv = new T.Mesh(new T.SphereGeometry(0.05, 14, 10), new T.MeshStandardMaterial({ color: '#6a4a2a', roughness: 0.5 })); gv.scale.set(1, 1.1, 0.9); gv.userData.inkClass = 'world'; gv.userData.noCheck = true; c.arms[s].hand.add(gv); } }
  // pose wrapper: crouch, lean, pads follow the legs
  const orig = c.pose.bind(c), up = new T.Vector3(), mid = new T.Vector3(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  c.pose = (name, t = 0, oo = {}) => { const d = oo.crouch || 0; let o2 = oo;
    if (d) { const fl = oo.fl || [-0.12, 0.05, 0.02], fr = oo.fr || [0.12, 0.05, 0.02]; o2 = { ...oo, fl: [fl[0], fl[1] + d, fl[2]], fr: [fr[0], fr[1] + d, fr[2]] }; }
    orig(name, t, o2); if (d) c.body.position.y -= d; if (oo.lean) c.body.rotation.x += oo.lean; if (oo.tilt) c.body.rotation.z += oo.tilt;
    for (const { l, p } of pads) { const s = l.shoe.position; up.copy(l.hip).sub(s); const L = up.length(); up.normalize(); mid.copy(s).addScaledVector(up, 0.3); p.position.set(mid.x + l.s * 0.012, mid.y, mid.z + 0.05); q.setFromUnitVectors(Y, up); p.quaternion.copy(q); p.visible = !oo.tuck; } };
  c.userData.parts = parts;
  // a mask, if the spec wants one (async model: await kitAsync, or the fallback appears until the model is in)
  c.userData.mask = (on) => { if (c.userData._mask) wearMask(c, c.userData._mask, on); };
  return c; }
export async function kitAsync(T, c, o = {}) { kit(T, c, o); const rk = c.userData.rk; if (rk.role === 'goalie') { c.userData._mask = await mask(T); wearMask(c, c.userData._mask, !!rk.mask); } return c; }
function RoundedBoxGeo(T, w, h, d, r) { const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.absarc(x, -y, r, -Math.PI / 2, 0); s.lineTo(w / 2, y); s.absarc(x, y, r, 0, Math.PI / 2); s.lineTo(-x, h / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.lineTo(-w / 2, -y); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: r * 0.5, bevelSize: r * 0.4, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -d / 2); return g; }

// ---- skating and stance helpers (place() options) ----
export function skatePose(t, speed = 4, o = {}) { const rate = 1.1 + speed * 0.16, a = t * rate * TAU + (o.ph || 0), push = Math.sin(a), pl = Math.max(0, push), pr = Math.max(0, -push), coast = speed < 0.5;
  const sw = coast ? 0 : 0.18, crouch = (o.crouch ?? 0.11) + (coast ? 0 : 0.02 * Math.abs(push));
  const fl = coast ? [-0.13, 0.05, 0.05] : [-0.1 - 0.2 * pl, 0.05 + 0.05 * pl * pl, 0.02 - 0.22 * pl], fr = coast ? [0.13, 0.05, -0.05] : [0.1 + 0.2 * pr, 0.05 + 0.05 * pr * pr, 0.02 - 0.22 * pr];
  let hl, hr; if (o.stick) { hl = [0.02, 1.08 + 0.02 * push, 0.42]; hr = [0.24, 0.86, 0.4 + 0.04 * push]; } else { hl = [-0.3 + sw * pl * 0.5, 0.92 + 0.1 * pr, 0.1 + sw * push]; hr = [0.3 - sw * pr * 0.5, 0.92 + 0.1 * pl, 0.1 - sw * push]; }
  return { still: true, fl, fr, hl, hr, crouch, lean: (o.lean ?? 0.2) + (coast ? -0.05 : 0.03 * Math.abs(push)), tilt: coast ? 0 : 0.05 * push, k2cam: o.k2cam ?? 0.6 }; }
export function goalieStance(t, o = {}) { const sh = Math.sin(t * (o.rate ?? 3.2) + (o.ph || 0)) * (o.k ?? 0.3);
  return { still: true, crouch: o.crouch ?? 0.2, lean: o.lean ?? 0.18, fl: [-0.16 + 0.02 * sh, 0.05, 0.04], fr: [0.16 + 0.02 * sh, 0.05, 0.04], hl: o.hl || [-0.46, 0.98 + 0.02 * sh, 0.32], hr: o.hr || [0.26, 0.74, 0.42], k2cam: o.k2cam ?? 0.8 }; }

// ================================================================ HOOK ===============================================
// The first frame of the video (and the last, for the loop): close front three-quarter on the bare-faced goalie in the home
// crease; a puck already flying in from camera-left at his face, the trapper snaps it out of the air at HOOK_SAVE.
export const HOOK_CAM = { tg: [-25.62, 1.22, 0.2], w: 1.9, yaw: 58, elev: 3, fov: 40 };
// the hook camera at local time tl: a slow push in and a slow orbit toward his glove side (continuous for tl < 0 as well)
export function hookCam(G, tl) { const Vc = G.position.constructor, tg = G.localToWorld(new Vc(HOOK_CAM.tg[0], HOOK_CAM.tg[1] + 0.04 * clamp(tl / 2.2, -1, 1), HOOK_CAM.tg[2]));
  return { tg, w: HOOK_CAM.w - 0.22 * clamp(tl / 2.2, -1, 1), yaw: HOOK_CAM.yaw + 7 * clamp(tl / 2.2, -1, 1), elev: HOOK_CAM.elev, fov: HOOK_CAM.fov }; }
export const HOOK_RY = Math.PI / 2 - 0.42;   // the goalie's facing: toward the slot, cheated toward the hook camera
export const HOOK_PUCK = { v: 6.5, yawOff: 6, rise: -0.03 };   // m/s on screen (a cheat), path angle left of the camera axis (deg), path slope
const hookPose = (tl) => { const sv = HOOK_SAVE, reach = sstep(-0.1, sv, tl), back = sstep(sv - 0.02, sv + 0.12, tl) * (1 - sstep(sv + 0.5, sv + 1.0, tl)), drop = sstep(0.85, 1.05, tl);
  const kick = sstep(1.2, 1.32, tl) * (1 - sstep(1.55, 1.9, tl));
  const st = goalieStance(tl, { k: 0.25, crouch: 0.2 - 0.06 * back, lean: 0.18 - 0.3 * back, k2cam: 0 });
  const hl = [lerp(-0.5, -0.44, reach) + 0.06 * drop, lerp(0.98, 1.62, reach) - 0.5 * drop, lerp(0.3, 0.46, reach) - 0.1 * drop];
  const fl = [-0.16 - 0.3 * kick, 0.05 + 0.06 * kick, 0.04 + 0.12 * kick];
  return { o: { ...st, hl, fl, tilt: 0.06 * kick }, back, kick }; };
export function hookStage(tl, ctx) { const { G, goalie: c, puck: pk, cam } = ctx, T = G.position.constructor, V = (x, y, z) => new T(x, y, z), W = (x, y, z) => G.localToWorld(V(x, y, z));
  const ms = G.userData.marks, P = W(ms.crease.x, ICE_Y + SKATE_H, ms.crease.z), sv = HOOK_SAVE;
  // the trapper's spot at the save (independent of the camera: k2cam 0, fixed facing)
  const hp = hookPose(sv); c.place(cam, P, HOOK_RY, 'idle', 'shock', sv, hp.o); const target = c.handWorld('l', V(0, 0, 0)).add(V(0, 0.01, 0));
  // the goalie now: ready crouch, glove out; at the save the trapper snaps up to the puck and he flinches back; then he
  // drops the puck at his skates (~1.3) and kicks out a pad at a second puck (~1.55)
  const H = hookPose(tl), ex = tl < sv - 0.04 ? 'shock' : tl < sv + 0.6 ? 'pain' : tl < 1.15 ? 'surprised' : 'focus';
  c.place(cam, P, HOOK_RY, 'idle', ex, tl, H.o); c.head.rotation.x = -0.12 * H.back; c.head.rotation.z = 0.08 * H.back; c.root.updateMatrixWorld(true);
  // the puck: in along a line just left of the camera axis, rising a little, at HOOK_PUCK.v
  const ya = (HOOK_CAM.yaw + HOOK_PUCK.yawOff) * Math.PI / 180, din = V(Math.sin(ya), -HOOK_PUCK.rise, Math.cos(ya)).normalize().applyQuaternion(G.quaternion);
  let ppos, vel = null; const saved = tl >= sv, glove = c.handWorld('l', V(0, 0, 0));
  if (tl < sv) { const s = HOOK_PUCK.v * (sv - tl); ppos = target.clone().addScaledVector(din, s); ppos.y = Math.max(G.position.y + 0.03, ppos.y); vel = din.clone().multiplyScalar(-HOOK_PUCK.v); }
  else if (tl < 0.95) ppos = glove.clone().add(V(0, 0.01, 0));
  else { const k = clamp((tl - 0.95) / 0.25), rest = P.clone().add(V(0.45, 0.015 - SKATE_H, 0.3).applyQuaternion(G.quaternion)); ppos = glove.clone().lerp(rest, k * k); }
  pk.userData.fly(ppos, vel, tl * 20);
  if (ctx.puck2) { const p2 = ctx.puck2, b = P.clone().add(V(0.3, 0.16 - SKATE_H, 0.22).applyQuaternion(G.quaternion)), d2 = V(0.95, -0.02, -0.3).normalize().applyQuaternion(G.quaternion), s0 = 1.28;
    if (tl < s0 - 0.5 || tl > 2.8) p2.visible = false; else if (tl < s0) { p2.userData.fly(b.clone().addScaledVector(d2, 14 * (s0 - tl)), d2.clone().multiplyScalar(-14), tl * 30); }
    else { const k = tl - s0, rv = V(6, 0, -7).applyQuaternion(G.quaternion); const p = b.clone().addScaledVector(rv, (1 - Math.exp(-k * 2)) / 2); p.y = Math.max(G.position.y + 0.03, b.y + 2.4 * k - 5 * k * k); p2.userData.fly(p, rv.clone().multiplyScalar(Math.exp(-k * 2)), tl * 25); } }
  if (ctx.spray) ctx.spray.userData.set(tl, [{ t0: sv - 0.02, p: P.clone().add(V(0.1, -SKATE_H, -0.15)), d: V(0.5, 0.4, -0.8).applyQuaternion(G.quaternion), n: 70, s: 3.0, life: 0.7 }, { t0: 1.22, p: P.clone().add(V(0.15, -SKATE_H, 0.3)), d: V(0.8, 0.3, 0.6).applyQuaternion(G.quaternion), n: 60, s: 3.4, life: 0.7 }], cam.position);
  if (ctx.stick) { const hr = c.handWorld('r', V(0, 0, 0)); holdStick(ctx.stick, hr, c.root.localToWorld(V(0.05, 0, 0.62)).setY(G.position.y + 0.004), V(-1, 0, 0).applyQuaternion(c.root.quaternion)); }
  return { puck: ppos, saved }; }
