// READY: arena1950 basketball office1950 mikanSpec lakerSpec pistonSpec coachSpec refSpec biasoneSpec (also: locker1950 street1950 foustSpec fanSpec kit chalkboard ruleBook magnifier shotClock label holdPose dribblePose dribbleBall shootPose passPose guardPose waveArms ballAt HOOK_CAM hookCam hookStage HOOK_LUNGE MIKAN_SCALE RIM_X RIM_Y)
// 1950 basketball sets, props and cast for the Ricks look (ep 047 "the most boring basketball game ever", part A).
// No real logos: the home side wears a LAKERS-STYLE royal blue kit with gold trim and an INVENTED "M"; the visitors a
// PISTONS-STYLE red kit with white trim and an invented "FW". Scoreboards carry city names only. Same kit as rink1959.js
// (painted canvas textures with relief, bevelled shapes with ink normals, MeshStandard materials that tone.js wraps).
// 1 unit = 1 m, y up. Every update is a pure function of its arguments (frames render out of order).
//
//   import * as CT from '../../prototypes/ricks-look/court1950.js';
// ---- SETS (Groups for X.addSet; set G.userData.cam = the page camera once: crowd cards turn to it and are culled near it) ----
//   CT.arena1950(T, o)  INDOOR (bright warm arena light): a 1950 auditorium. COURT centred at the origin, y = 0, long axis x
//     (x -14.33..14.33, z -7.62..7.62), maple floor with a painted 6 ft lane (the 1950 key), circles and a gold centre ring.
//     Baskets at x = +-CT.RIM_X (rim y 3.05) on pipe stanchions with white fan-shaped backboards and white nets. Team benches
//     (folding chairs) and the scorer's table on the +z side, a press row, steep wooden stands on all four sides packed
//     with a hat-and-coat card crowd, a balcony fascia with ads, roof girders, lamp rows, haze. TWO scoreboards with one face:
//     a four-sided board hanging over centre court (y ~9) and a big END-WALL board above the -x stands (marks.endBoard, faces
//     +x: shoot along -x and it sits behind the players). NO shot clock (o.modern adds them).
//     o.modern = true: a bright modern arena (glossy floor with a painted blue key, glass backboards with a SHOT CLOCK over
//       each basket, light-ribbon fascia, modern crowd in team colours, cool white light).
//     update(t, s): s.crowd = { cheer, boo, paper, bored, stand } (0..1 shares of the crowd, or fn(t) -> that). Rows: sitting /
//       cheering (arms and hats up) / BOOING (fists and thumbs down, mouths open) / reading NEWSPAPERS / bored (head on hand).
//       s.litter = 0..1 (or fn(t)): paper cups and programmes fly out of the stands and land on the court.
//     G.userData.score(left, right)  (left = FT WAYNE, right = MINNEAPOLIS; modern: AWAY / HOME)   G.userData.clock(sec)
//       (number -> "m:ss", or a string)   G.userData.text(str) (the bottom line, e.g. '4TH QTR' / 'FINAL')   G.userData.names(l, r)
//       G.userData.board({ ls, rs, clock, text, l, r }, k, from) (k < 1 with from = cross-fade the old face into the new)
//       G.userData.shot(sec) modern only: both shot clocks (number; null or -1 blanks them; 0 flashes red)
//     marks (set-local): centre, top (top of the -x key, where the hook holder stands), rimL / rimR (rim centres, y 3.05),
//       lane (foul line -x), bench [6] (+z folding-chair seats, y = seat; people face -z), benchFloor, table (scorer's table
//       top centre), standFront (front row +z), endBoard (end board face centre), hangBoard (hanging board centre), tunnel.
//   CT.office1950(T)  INDOOR (warm lamp + night window): a team owner's office (B: Danny Biasone): cream walls with a wood
//     dado, a big window over a night city, the desk (blotter, adding machine, box-score sheets, lamp, phone, pencil cup), a
//     chair, a bookshelf with bowling trophies and pins, a wall chalkboard (userData.board = a CT.chalkboard), pennants, a
//     NOV 1950 calendar. marks: desk (top centre), seat (chair: sit there facing +z; y = seat height), stand (behind the
//       desk, faces +z), front (in front of the desk, faces -z), board (chalkboard face centre), boardStand (floor spot left of the
//       board, faces +z), window, sheet (spot on the desk for a sheet of paper).
//   CT.locker1950(T)  INDOOR (warm bulbs): the visitors' dressing room: green lockers, a bench, hooks with red jerseys, a
//     wheeled chalkboard (userData.board), bulbs. marks: board (board face centre), coach (standing spot right of the board,
//     faces +z), bench [5] (seat spots, y = seat, sit facing -z toward the board), floor.
//   await CT.street1950(T)  OUTDOOR (env 'day'; 'golden' reads purple): a snowy downtown street outside the AUDITORIUM (brick facade, lit
//     marquee "TONIGHT  FT WAYNE vs MINNEAPOLIS", doors), a 1940s city bus (model, CC BY) at the kerb, lamps, parked cars.
//     update(t, s): s.bus = 0..1 (arrival: 0 far down the street, 1 stopped at the doors; or fn(t)); falling snow.
//     marks: door (the bus's front door, on the sidewalk), doors (auditorium doors), walk (sidewalk), busStop.
// ---- PROPS ----
//   CT.basketball(T) -> Group (r 0.12 tan-orange 1950 leather ball with dark seams). userData.fly(pos, vel, spin): place it and
//     stretch a soft motion streak behind it along -vel (null or 0 = no streak).
//   CT.chalkboard(T, o) -> Group (o.w 1.6 x o.h 1.1 board, face +z, origin at the board centre; o.stand: on a wheeled frame
//     (origin then on the floor)). userData.set(st) redraws when st changes:
//       st.mode 'plan': { fig 0..1 (the big "99" figure chalks on), x 0..1 (a big red X slashes over him), text 0..1 ("NO BALL ="
//         writes on, then "NO POINTS"), arrows 0..1 (little Pistons "o"s passing round him) }
//       st.mode 'lines': { lines: [{ t, k (0..1 writes on), red, circle (0..1), size }] } for maths (B).
//   CT.ruleBook(T) -> Group (as SB.ruleBook: origin at the spine bottom, lying flat, covers +-x). userData.set({ open, flip,
//     hi }) - the right page lists TIME LIMIT TO SHOOT with a BLANK; hi sweeps a highlight over the blank and pops a red "?".
//   CT.magnifier(T) -> Group (lens centre at the origin, lens facing +z, handle down -y; 0.16 m lens).
//   CT.shotClock(T) -> Group (a red-digit box 0.9 x 0.55, face +z). userData.set(sec) (number; null blanks; 0 flashes).
//   CT.label(T, text, o) (= SB.label: Sprite with userData.text(str)).   CT.whistle(T) small chrome whistle.
// ---- CAST (makeSticky specs; then ALWAYS CT.kit(T, c) once after makeSticky) ----
//   CT.mikanSpec() GEORGE MIKAN: 6 ft 10 (kit scales him to CT.MIKAN_SCALE), round glasses, dark side-parted hair, LAKERS-STYLE
//     blue tank top with an invented gold "M", number 99. CT.lakerSpec(i) other home players (numbers invented).
//   CT.pistonSpec(i) PISTONS-STYLE red players with an invented "FW" (i = 0 is the hook's ball-holder; CT.foustSpec() the
//     rookie who scores at the end, a big lad). CT.coachSpec() the Pistons coach (brown suit, trilby... a homburg, sly).
//   CT.refSpec() referee (striped shirt, black trousers, whistle on a cord). CT.fanSpec(i) 1950 fans (hats, coats).
//   CT.biasoneSpec() DANNY BIASONE: about 40, dark slicked hair, a grey suit, tie (owner).
//   CT.kit(T, c) paints the tank top (crest front, number back), shorts, white high-tops, Mikan's scale, the ref's whistle;
//     wraps c.pose so o.crouch (m, knees bend, feet stay down), o.lean (rad), o.tilt work in every place() / walkTo().
//   CT.MIKAN_SCALE (1.16).  CT.TEAMS { LAK, PIS, HOME, AWAY }.
// ---- POSES (place() options; body space: x right, y up from the floor, z forward) ----
//   CT.holdPose(t, o) ball hugged to the chest (o.k 0..1 clamps it tighter, o.side -1 / 1 swings it to a hip, o.ph).
//   CT.dribblePose(t, o) right-hand dribble (o.rate bounces / s, o.ph); CT.dribbleBall(c, t, o) -> the ball's world position.
//   CT.shootPose(k, o) a two-hand set shot / hook (k 0 load .. 0.5 release .. 1 follow through; o.hook: one-arm hook shot).
//   CT.passPose(k) a two-hand chest pass (k 0..1).   CT.guardPose(t, o) arms out wide, knees bent, shuffling (defence).
//   CT.waveArms(t, o) arms waving overhead (Mikan looming; o.rate, o.k).   CT.ballAt(c, o) world point between the hands.
// ---- HOOK (the A1 framing and staging; agent B reuses both for the loop ending) ----
//   CT.HOOK_CAM { tg: [x, y, z] set-local (arena), w, yaw, elev, fov }: frame 1 (along -x toward the end-wall board: the Pistons
//     holder hugging the ball at the top of the key, giant Mikan looming over him arms up, a Laker guard, a Piston teammate,
//     the ref, the booing crowd and the 17-18 board behind them).  CT.hookCam(G, tl) -> { tg (world), w, yaw, elev, fov }.
//   CT.hookStage(tl, ctx): stages the hook at time tl (seconds, 0 = frame 1): Mikan LUNGES for the ball at once (reaches at
//     CT.HOOK_LUNGE), the holder pivots away, Mikan straightens and waves his arms. ctx = { G, holder, mikan, ball, cam,
//     mate? (Piston), guard? (Laker), ref? }. Returns { ball: world pos }.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { label as sbLabel } from './browns1951.js';
import * as A from './assets.js';
export const label = sbLabel;

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INK = '#17121c';
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.ctx = x; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const pop = (k) => { const a = clamp(k); return a < 1 ? a * (1 + 0.25 * Math.sin(a * Math.PI)) : 1; };
const glowC = new Map();
const GL = (T, c, i = 1.4) => { const k = c + i; if (!glowC.has(k)) glowC.set(k, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 })); return glowC.get(k); };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export const COURT = { HX: 14.33, HZ: 7.62 };
export const RIM_X = 14.33 - 1.6, RIM_Y = 3.05, MIKAN_SCALE = 1.25;
// tank-top base, trim, crest, crest ink, shorts
export const TEAMS = {
  LAK: { base: '#1f4ab8', trim: '#ffc81c', crest: 'M', ink: '#ffc81c', shorts: '#1f4ab8', stripe: '#ffc81c' },
  PIS: { base: '#d8282a', trim: '#ffffff', crest: 'FW', ink: '#ffffff', shorts: '#d8282a', stripe: '#ffffff' },
  HOME: { base: '#6a2aa8', trim: '#ffd23a', crest: 'H', ink: '#ffd23a', shorts: '#6a2aa8', stripe: '#ffd23a' },
  AWAY: { base: '#f6f6f2', trim: '#18a058', crest: 'A', ink: '#18a058', shorts: '#f6f6f2', stripe: '#18a058' },
};

// ================================================================ MATERIALS =========================================
function woodTex(T, base = '#b98048', seed = 5, n = 4, hor = false) { return cache(T, 'cw' + base + seed + n + hor, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const L = hor ? h : w, u = i * L / n, Sz = L / n; x.fillStyle = sh(base, 0.9 + r() * 0.2); hor ? x.fillRect(0, u, w, Sz) : x.fillRect(u, 0, Sz, h);
    for (let k = 0; k < 14; k++) { x.strokeStyle = `rgba(60,30,10,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = u + r() * Sz; if (hor) { x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 3); } else { x.moveTo(s, 0); x.bezierCurveTo(s + 6, h * 0.3, s - 6, h * 0.6, s + 3, h); } x.stroke(); }
    x.fillStyle = 'rgba(40,20,10,.5)'; hx.fillStyle = '#303030'; if (hor) { x.fillRect(0, u, w, 3); hx.fillRect(0, u, w, 4); } else { x.fillRect(u, 0, 3, h); hx.fillRect(u, 0, 4, h); } } }, { strength: 1.1 })); }
// the court: maple strips along x with butt joints, painted lines; 1950: a narrow 6 ft lane, a gold centre ring; modern: wide blue key
function courtTex(T, modern) { return cache(T, 'court' + (modern ? 'm' : ''), () => K.paint(T, 2048, 1152, (x, hx, w, h) => { const r = K.rng(50), HX = 16.33, HZ = 9.2, sx = w / (2 * HX), sz = h / (2 * HZ);
  const X = (m) => (m + HX) * sx, Z = (m) => (m + HZ) * sz;
  x.fillStyle = modern ? '#e2b47a' : '#d9a066'; x.fillRect(0, 0, w, h);
  for (let j = 0; j < h / 9; j++) { const y = j * 9; let u = -r() * 200; while (u < w) { const L = 140 + r() * 260; x.fillStyle = sh(modern ? '#e2b47a' : '#d9a066', 0.86 + r() * 0.24); x.fillRect(u, y, L, 9); x.fillStyle = 'rgba(80,40,10,.22)'; x.fillRect(u, y, 2, 9); hx.fillStyle = '#5a5a5a'; hx.fillRect(u, y, 2, 9); u += L; }
    x.fillStyle = 'rgba(70,35,10,.28)'; x.fillRect(0, y, w, 1.5); hx.fillStyle = '#606060'; hx.fillRect(0, y, w, 1.5); }
  for (let i = 0; i < 900; i++) { x.strokeStyle = `rgba(90,45,15,${0.03 + r() * 0.05})`; x.lineWidth = 1; x.beginPath(); const y = r() * h, u = r() * w; x.moveTo(u, y); x.lineTo(u + 30 + r() * 90, y + (r() - 0.5) * 2); x.stroke(); }
  // apron outside the court lines: a darker stain
  x.fillStyle = modern ? 'rgba(20,40,120,.85)' : 'rgba(110,50,20,.45)'; x.fillRect(0, 0, w, Z(-COURT.HZ)); x.fillRect(0, Z(COURT.HZ), w, h - Z(COURT.HZ)); x.fillRect(0, 0, X(-COURT.HX), h); x.fillRect(X(COURT.HX), 0, w - X(COURT.HX), h);
  const LW = modern ? 0.07 : 0.06, line = modern ? '#ffffff' : '#f6f2e6';
  x.strokeStyle = line; x.lineWidth = LW * sx; x.strokeRect(X(-COURT.HX), Z(-COURT.HZ), 2 * COURT.HX * sx, 2 * COURT.HZ * sz);
  x.beginPath(); x.moveTo(X(0), Z(-COURT.HZ)); x.lineTo(X(0), Z(COURT.HZ)); x.stroke();
  // centre circle(s)
  if (modern) { x.fillStyle = '#1f3aa8'; x.beginPath(); x.ellipse(X(0), Z(0), 1.83 * sx, 1.83 * sz, 0, 0, TAU); x.fill(); x.strokeStyle = line; x.stroke(); x.fillStyle = '#ffd23a'; x.font = FONT(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('24', X(0), Z(0) + 6); }
  else { x.fillStyle = '#c88a3a'; x.beginPath(); x.ellipse(X(0), Z(0), 1.83 * sx, 1.83 * sz, 0, 0, TAU); x.fill(); x.lineWidth = 0.16 * sx; x.strokeStyle = '#2a4ab0'; x.stroke(); x.lineWidth = LW * sx; x.strokeStyle = line; x.beginPath(); x.ellipse(X(0), Z(0), 0.61 * sx, 0.61 * sz, 0, 0, TAU); x.stroke();
    x.fillStyle = '#2a4ab0'; x.font = FONT(120); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', X(0), Z(0) + 8); }
  // the lane (1950: 6 ft wide = 1.83 m; modern: 16 ft = 4.88 m) to the foul line 4.6 m from the backboard, the circle at its top
  for (const sd of [-1, 1]) { const bx = sd * (COURT.HX - 1.22), fl = bx - sd * 4.6, hw = (modern ? 4.88 : 1.83) / 2;
    if (modern) { x.fillStyle = '#2a52c8'; x.fillRect(Math.min(X(sd * COURT.HX), X(fl)), Z(-hw), Math.abs(X(sd * COURT.HX) - X(fl)), 2 * hw * sz); }
    x.strokeStyle = line; x.lineWidth = LW * sx; x.strokeRect(Math.min(X(sd * COURT.HX), X(fl)), Z(-hw), Math.abs(X(sd * COURT.HX) - X(fl)), 2 * hw * sz);
    x.beginPath(); x.ellipse(X(fl), Z(0), 1.83 * sx, 1.83 * sz, 0, sd > 0 ? Math.PI / 2 : -Math.PI / 2, sd > 0 ? Math.PI * 1.5 : Math.PI / 2); x.stroke();
    if (modern) { x.beginPath(); x.ellipse(X(sd * (COURT.HX - 1.6)), Z(0), 7.24 * sx, 7.24 * sz, 0, sd > 0 ? Math.PI / 2 + 0.2 : -Math.PI / 2 + 0.2, sd > 0 ? Math.PI * 1.5 - 0.2 : Math.PI / 2 - 0.2); x.stroke(); } }
  if (!modern) { x.fillStyle = 'rgba(255,240,210,.9)'; x.font = FONT(64); x.textAlign = 'center'; for (const sd of [-1, 1]) { x.save(); x.translate(X(sd * 7.2), Z(COURT.HZ + 0.9)); x.fillText('AUDITORIUM', 0, 0); x.restore(); } }
  hx.fillStyle = 'rgba(0,0,0,0)'; }, { strength: 0.5 })); }
function textTex(T, txt, o = {}) { return canvasTex(T, o.w ?? 1024, o.h ?? 192, (x, w, h) => { x.fillStyle = o.bg ?? '#f8f4e6'; x.fillRect(0, 0, w, h); x.fillStyle = o.ink ?? INK; x.font = FONT(o.fs ?? 100); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 4, w - 40); }); }
const ADS = [['ACE COLA', '#d8282a', '#ffffff'], ['NORTH STAR GAS', '#1f4ab0', '#ffffff'], ['GOLD TOP MILK', '#2a7a3a', '#ffd23a'], ['POP CORN 10c', '#ff7a1a', '#ffffff'], ['LAKE BEER', '#ffffff', '#c8202c'], ['CHIEF RADIO', '#22222a', '#ffd23a'], ['ZIPPO GUM', '#ffd23a', '#1f4ab0'], ['TWIN CITY BUS', '#f6f4ee', '#2a52c8']];
function adTex(T, i, modern) { i = ((Math.round(i) % 8) + 8) % 8; const [txt, bg, fg] = modern ? [['SPORTS NOW', '#1f2f8a', '#ffd23a'], ['FIZZ', '#e0302a', '#ffffff'], ['24/7 BANK', '#18a058', '#ffffff'], ['GO TEAM', '#ff7a1a', '#ffffff']][i % 4] : ADS[i % ADS.length];
  return cache(T, 'cad' + i + (modern ? 'm' : ''), () => textTex(T, txt, { bg, ink: fg, w: 1024, h: 160, fs: 96 })); }
function netTex(T) { return cache(T, 'cnet', () => { const t = canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 7; for (let i = -8; i <= 16; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8 - w / 2, h); x.stroke(); x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8 + w / 2, h); x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 1); return t; }); }
function mats(T) { T0 = T; return cache(T, 'm', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  return {
    standA: X(woodTex(T, '#b8622c', 6, 3), { roughness: 0.6 }), standB: X(woodTex(T, '#2a4a9a', 7, 3), { roughness: 0.6 }), standD: X(woodTex(T, '#6a3a24', 8, 3), { roughness: 0.7 }),
    wood: X(woodTex(T, '#b98048', 9), { roughness: 0.6 }), woodD: X(woodTex(T, '#7a4a26', 10), { roughness: 0.65 }), woodL: X(woodTex(T, '#d8a868', 12), { roughness: 0.6 }), panel: X(woodTex(T, '#9a6238', 21, 5), { roughness: 0.5 }),
    wall: S({ color: '#4a3236', roughness: 0.85 }), wallL: S({ color: '#7a5448', roughness: 0.85 }), girder: S({ color: '#6a6a78', roughness: 0.55, metalness: 0.3 }), girderD: S({ color: '#3a3a46', roughness: 0.6, metalness: 0.3 }),
    red: S({ color: '#d8282a', roughness: 0.4 }), white: S({ color: '#f6f4ee', roughness: 0.5 }), cream: S({ color: '#f2e8d0', roughness: 0.6 }), plaster: S({ color: '#efe2c4', roughness: 0.85 }), greenW: S({ color: '#9ac0a0', roughness: 0.8 }),
    navy: S({ color: '#1f2f5a', roughness: 0.5 }), blue: S({ color: '#1f4aa8', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }), black: S({ color: '#1e1e24', roughness: 0.4 }), dark: S({ color: '#2a2a32', roughness: 0.5 }),
    steel: S({ color: '#b8c0c8', roughness: 0.3, metalness: 0.6 }), chrome: S({ color: '#e4eaf0', roughness: 0.15, metalness: 0.85 }), floor: S({ color: '#6a5a50', roughness: 0.9 }), rim: S({ color: '#ff6a1a', roughness: 0.35, metalness: 0.3 }),
    board: S({ color: '#fbfaf4', roughness: 0.4 }), glass: S({ color: '#e8f6ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }), padB: S({ color: '#1f3aa8', roughness: 0.6 }),
    locker: S({ color: '#4a8a6a', roughness: 0.45, metalness: 0.2 }), lockerD: S({ color: '#2f6a4a', roughness: 0.5, metalness: 0.2 }), paper: S({ color: '#f6f0de', roughness: 0.85 }), slate: S({ color: '#2a3a34', roughness: 0.9 }),
    brick: X(K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(3); x.fillStyle = '#8a3a2a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#c0c0c0'; hx.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const u = i * 64 + (j % 2) * 32, v = j * 32; x.fillStyle = sh('#9a4430', 0.82 + r() * 0.3); x.fillRect(u + 2, v + 2, 60, 28); hx.fillStyle = '#e0e0e0'; hx.fillRect(u + 2, v + 2, 60, 28); } x.fillStyle = 'rgba(220,210,190,.6)'; for (let j = 0; j < 16; j++) x.fillRect(0, j * 32, w, 2); }, { strength: 1.4 }), { roughness: 0.85 }),
    stone: S({ color: '#d8ccb4', roughness: 0.8 }), snow: S({ color: '#f4f8ff', roughness: 0.9 }), road: S({ color: '#5a5a62', roughness: 0.95 }),
  }; }); }

// ================================================================ CROWD CARDS =======================================
// atlas 8 variants x 5 rows: 0 sitting / clapping, 1 cheering (arms and hats up), 2 BOOING (fists up, thumbs down, open mouth,
// angry brows), 3 NEWSPAPER (an open paper held up, eyes over the top), 4 bored (head on a hand, droopy eyes). cell 128 x 256.
const NR = 5;
const FANS50 = [
  { body: '#3a3a48', hat: 'fedora', hatC: '#5a5a66', tie: '#c8202c' }, { body: '#7a4a32', hat: 'fedora', hatC: '#3a2a22', tie: '#1f3f8a' }, { body: '#f2f0ea', hat: 'flatcap', hatC: '#8a7a5a', tie: '#2a7a3a', shirt: true },
  { body: '#5a7ad8', hat: 'cloche', hatC: '#d8282a', dress: true }, { body: '#2a3a5a', hat: 'fedora', hatC: '#8a6a4a', tie: '#ffd23a' }, { body: '#c8a050', hat: 'none', hair: '#3a2416', tie: '#c8202c' },
  { body: '#d8402e', hat: 'cloche', hatC: '#2a3a6a', dress: true }, { body: '#4a5a3a', hat: 'flatcap', hatC: '#3a3a44', tie: '#f6f2ea' }];
const FANSMOD = [
  { body: '#6a2aa8', hat: 'cap', hatC: '#ffd23a' }, { body: '#ffd23a', hat: 'none', hair: '#3a2416' }, { body: '#f6f6f2', hat: 'cap', hatC: '#6a2aa8' }, { body: '#6a2aa8', hat: 'none', hair: '#8a4a22', dress: true },
  { body: '#18a058', hat: 'cap', hatC: '#f6f6f2' }, { body: '#ff7a1a', hat: 'none', hair: '#1a1214' }, { body: '#ff7a9a', hat: 'cap', hatC: '#ffffff', dress: true }, { body: '#1f4ab0', hat: 'cap', hatC: '#ffd23a' }];
function crowdAtlas(T, modern) { return cache(T, 'crowd50' + (modern ? 'm' : ''), () => canvasTex(T, 1024, 256 * NR, (x) => { const VAR = modern ? FANSMOD : FANS50;
  for (let v = 0; v < 8; v++) for (let row = 0; row < NR; row++) { const Sv = VAR[v]; x.save(); x.translate(v * 128, row * 256);
    const limb = (pts) => { x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = '#a28a96'; x.lineWidth = 6; x.stroke(); };
    const fist = (a, b, down) => { x.fillStyle = '#efe6ee'; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.arc(a, b, 9, 0, TAU); x.fill(); x.stroke(); if (down) { x.beginPath(); x.roundRect(a - 4, b + 4, 8, 16, 4); x.fill(); x.stroke(); } };
    const up = row === 1, boo = row === 2, paper = row === 3, bored = row === 4;
    limb([[54, 244], [56, 180]]); limb([[74, 244], [72, 180]]);
    if (Sv.dress) { x.beginPath(); x.moveTo(36, 150); x.lineTo(92, 150); x.lineTo(102, 214); x.lineTo(26, 214); x.closePath(); x.fillStyle = Sv.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
    x.beginPath(); x.ellipse(64, 150, 30, 52, 0, Math.PI, 0); x.lineTo(30, 186); x.lineTo(98, 186); x.closePath(); x.fillStyle = Sv.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (!Sv.dress && !modern) { x.fillStyle = Sv.shirt ? '#f6f2ea' : '#ffffff'; x.beginPath(); x.moveTo(50, 100); x.lineTo(64, 132); x.lineTo(78, 100); x.closePath(); x.fill(); x.fillStyle = Sv.tie; x.fillRect(60, 104, 8, 26); }
    if (modern && !Sv.dress) { x.fillStyle = 'rgba(255,255,255,.9)'; x.font = FONT(28); x.textAlign = 'center'; x.fillText(String(10 + v * 3), 64, 160); }
    x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(74, 110, 20, 74);
    // arms behind the head (cheer, boo) are drawn now; arms in front of the body after the head
    if (up) { limb([[40, 118], [26, 80], [22, 46]]); limb([[88, 118], [104, 80], [108, 46]]); }
    if (boo) { limb([[40, 118], [22, 96], [24, 66]]); limb([[88, 118], [106, 96], [104, 66]]); fist(24, 60, true); fist(104, 60, true); }
    // head
    x.beginPath(); x.ellipse(64, 84, 36, 33, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (Sv.hair && Sv.hat === 'none') { x.fillStyle = Sv.hair; x.beginPath(); x.ellipse(64, 66, 34, 16, 0, Math.PI, 0); x.fill(); x.stroke(); }
    x.fillStyle = INK; x.strokeStyle = INK;
    if (bored) { x.lineWidth = 4; for (const s2 of [-1, 1]) { x.beginPath(); x.moveTo(64 + s2 * 12 - 6, 88); x.lineTo(64 + s2 * 12 + 6, 88); x.stroke(); } x.beginPath(); x.moveTo(56, 103); x.lineTo(72, 101); x.stroke(); }
    else { const ey = paper ? 76 : 86; for (const s2 of [-1, 1]) { x.beginPath(); x.ellipse(64 + s2 * 12, ey, 4.5, 6, 0, 0, TAU); x.fill(); } }
    if (boo) { x.lineWidth = 5; for (const s2 of [-1, 1]) { x.beginPath(); x.moveTo(64 + s2 * 22, 70); x.lineTo(64 + s2 * 6, 76); x.stroke(); } x.beginPath(); x.ellipse(64, 104, 10, 11, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.lineWidth = 4; x.stroke(); }
    x.lineWidth = 4; x.beginPath(); if (up) { x.ellipse(64, 103, 8, 7, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); } else if (!boo && !bored && !paper) { x.moveTo(54, 100); x.quadraticCurveTo(64, 108, 74, 100); x.stroke(); }
    if (v % 4 === 1 && !Sv.dress) { x.fillStyle = '#3a2a22'; x.beginPath(); x.ellipse(64, 96, 13, 4, 0, 0, TAU); x.fill(); }
    // front arms
    if (!up && !boo && !paper && !bored) { limb([[42, 120], [44, 160], [60, 168]]); limb([[86, 120], [84, 160], [68, 168]]); }
    if (bored) { limb([[42, 120], [44, 160], [60, 168]]); limb([[86, 122], [96, 150], [86, 112]]); x.fillStyle = '#efe6ee'; x.beginPath(); x.ellipse(86, 110, 10, 8, 0, 0, TAU); x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); }
    if (paper) { limb([[40, 120], [30, 130], [26, 104]]); limb([[88, 120], [98, 130], [102, 104]]);
      x.save(); x.translate(64, 120); x.rotate((v % 3 - 1) * 0.06); x.fillStyle = '#f4efe0'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.rect(-46, -36, 92, 62); x.fill(); x.stroke();
      x.fillStyle = INK; x.font = FONT(15); x.textAlign = 'center'; x.fillText('NEWS', 0, -22); x.fillRect(-40, -14, 80, 4); x.fillStyle = 'rgba(30,30,40,.5)'; for (let i = 0; i < 4; i++) { x.fillRect(-40, -4 + i * 7, 36, 3); x.fillRect(4, -4 + i * 7, 36, 3); }
      x.fillStyle = '#9aa0aa'; x.fillRect(6, -6, 34, 16); x.beginPath(); x.moveTo(0, -36); x.lineTo(0, 26); x.lineWidth = 2; x.stroke(); x.restore(); }
    // hats (held up in the cheering row for the men)
    x.lineWidth = 5; x.strokeStyle = INK; const lift = up && !Sv.dress && Sv.hat !== 'cap', hy = lift ? -34 : 0, hx = lift ? 40 : 0;
    x.save(); x.translate(hx, hy);
    if (Sv.hat === 'fedora') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 60, 42, 9, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(40, 60); x.lineTo(44, 36); x.quadraticCurveTo(64, 28, 84, 36); x.lineTo(88, 60); x.closePath(); x.fill(); x.stroke(); x.fillStyle = INK; x.fillRect(42, 50, 44, 7); }
    if (Sv.hat === 'flatcap') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(60, 58, 38, 18, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(78, 62, 26, 7, 0, 0, TAU); x.fill(); x.stroke(); }
    if (Sv.hat === 'cloche') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 66, 40, 34, 0, Math.PI, 0); x.lineTo(104, 72); x.lineTo(24, 72); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ffffff'; x.fillRect(28, 60, 72, 6); }
    if (Sv.hat === 'cap') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 62, 36, 26, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(84, 64, 26, 6, 0, 0, TAU); x.fill(); x.stroke(); }
    x.restore(); x.restore(); } })); }
function crowdCards(T, list, o = {}) { const geo = new T.PlaneGeometry(0.9, 1.8); geo.translate(0, 0.9, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas(T, o.modern), alphaTest: 0.5, side: T.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, ${(NR - 1).toFixed(1)} - aCell.y)) * vec2(0.125, ${(1 / NR).toFixed(6)});`); };
  m.customProgramCacheKey = () => 'crowd1950' + (o.modern ? 'm' : '');
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), Sc = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3();
  mesh.userData.update = (t, camW, q = {}) => { mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert(); if (camW) lc.copy(camW).applyMatrix4(inv); else lc.set(0, 3, 40);
    const paper = q.paper ?? 0, bored = q.bored ?? 0, boo = q.boo ?? 0, cheer = q.cheer ?? 0.15, stand = q.stand ?? 0;
    list.forEach((p, i) => { const c = p.c; let row = 0; let a = paper; if (c < a) row = 3; else if (c < (a += bored * (1 - paper))) row = 4; else if (c < (a += boo * (1 - a))) row = 2; else if (c < a + cheer * (1 - a)) row = 1;
      const act = row === 1 || row === 2; const j = row === 1 ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.12 : row === 2 ? Math.abs(Math.sin(t * 5.5 * p.f + p.ph)) * 0.09 : Math.sin(t * 1.4 * p.f + p.ph) * 0.012;
      const st = act ? clamp(stand * 1.3 - c * 0.3 + (row === 2 ? 0.25 : 0)) : 0, sink = -0.5 * (1 - st);
      const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), dc = Math.hypot(lc.x - p.x, lc.z - p.z), roll = row === 2 ? Math.sin(t * 5.5 * p.f + p.ph) * 0.07 : row === 4 ? 0.1 * Math.sin(t * 0.7 + p.ph) : Math.sin(t * 2.2 * p.f + p.ph) * (0.03 + 0.05 * (act ? 1 : 0));
      E.set(0, yaw, roll); Q.setFromEuler(E);
      P.set(p.x, p.y + j + sink, p.z); const s = dc < 3.5 ? 1e-4 : p.s; Sc.set(s * (p.flip ? -1 : 1), s, s); M4.compose(P, Q, Sc); mesh.setMatrixAt(i, M4); cell.setXY(i, p.v, row); });
    mesh.instanceMatrix.needsUpdate = true; cell.needsUpdate = true; };
  mesh.userData.update(0, null, {}); return mesh; }
// flying litter: paper cups, programmes, sheets: thrown from the front rows onto the court (a pure function of t)
function litterPool(T, srcs, o = {}) { const N = o.n ?? 70, geo = new T.PlaneGeometry(0.26, 0.2); const cols = ['#f6f2e6', '#fff6c8', '#f6d0d0', '#e8eef6', '#ffffff'];
  const mat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: T.DoubleSide, vertexColors: false });
  const mesh = new T.InstancedMesh(geo, mat, N); mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); const cc = new T.Color();
  for (let i = 0; i < N; i++) { cc.set(cols[i % cols.length]); mesh.setColorAt(i, cc); }
  mesh.frustumCulled = false; mesh.castShadow = false; hidden(mesh); mesh.raycast = () => {};
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Sc = new T.Vector3(), PER = 4.0;
  mesh.userData.set = (t, k = 0) => { for (let i = 0; i < N; i++) { const ph = hash(i, 1), cyc = Math.floor(t / PER + ph), u = t / PER + ph - cyc, on = k > hash(i, 7);
      if (!on) { Sc.set(1e-4, 1e-4, 1e-4); M4.compose(P.set(0, -10, 0), Q.identity(), Sc); mesh.setMatrixAt(i, M4); continue; }
      const src = srcs[Math.floor(hash(i, cyc * 3.1) * srcs.length)], ff = lerp(0.6, 0.85, hash(i, cyc + 0.3)), tx = src.x * ff + lerp(-2.5, 2.5, hash(i, cyc + 0.5)), tz = src.z * ff + lerp(-1, 1, hash(i, cyc + 0.7)), fl = 0.4;
      if (u < fl) { const a = u / fl; P.set(lerp(src.x, tx, a), lerp(src.y, 0.02, a) + 1.6 * Math.sin(a * Math.PI), lerp(src.z, tz, a)); E.set(t * 2.4 + i, t * 1.9 + i * 2, t * 2.1 + i); }
      else { const a = (u - fl) / (1 - fl); P.set(tx + 0.4 * sstep(0, 0.3, a) * (hash(i, 9) - 0.5), 0.012, tz); E.set(-Math.PI / 2, 0, i); }
      Q.setFromEuler(E); const s = Math.max(1e-4, (0.7 + 0.6 * hash(i, 4)) * sstep(0, 0.04, u) * (1 - sstep(0.9, 1, u))); Sc.set(s, s * (0.6 + 0.6 * hash(i, 5)), s); M4.compose(P, Q, Sc); mesh.setMatrixAt(i, M4); }
    mesh.instanceMatrix.needsUpdate = true; };
  mesh.userData.set(0, 0); return mesh; }

// ================================================================ SCOREBOARD ========================================
function drawBoard(x, w, h, b) { const modern = b.modern; x.fillStyle = modern ? '#0c0c14' : '#17171e'; x.fillRect(0, 0, w, h); x.strokeStyle = modern ? '#6a2aa8' : '#e8c84a'; x.lineWidth = 14; x.strokeRect(8, 8, w - 16, h - 16);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f6f2e6'; x.font = FONT(56); x.fillText(b.l, w * 0.22, 66, w * 0.4); x.fillText(b.r, w * 0.78, 66, w * 0.4);
  x.fillStyle = modern ? '#ff3a2a' : '#ffb03a'; x.font = FONT(200); x.fillText(String(b.ls), w * 0.22, 220); x.fillText(String(b.rs), w * 0.78, 220);
  x.fillStyle = '#ffffff'; x.font = FONT(96); x.fillText(b.clock, w / 2, 190); x.fillStyle = '#9ad8ff'; x.font = FONT(46); x.fillText(b.text, w / 2, 300, w * 0.34);
  // bulb grid look
  x.fillStyle = 'rgba(0,0,0,.18)'; for (let u = 0; u < w; u += 12) x.fillRect(u, 0, 3, h); for (let v = 0; v < h; v += 12) x.fillRect(0, v, w, 3); }
const mmss = (s) => typeof s === 'string' ? s : `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
function scoreFaces(T, root, skip, o) { const board = { l: o.modern ? 'AWAY' : 'FT WAYNE', r: o.modern ? 'HOME' : 'MINNEAPOLIS', ls: 0, rs: 0, clock: '12:00', text: '1ST QTR', modern: !!o.modern };
  const mk = () => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 360; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; return { ctx: cv.getContext('2d'), tex }; };
  const A1 = mk(), A2 = mk();
  const fm = new T.MeshStandardMaterial({ map: A1.tex, emissive: '#ffffff', emissiveMap: A1.tex, emissiveIntensity: 0.9, roughness: 0.5 }), fm2 = new T.MeshStandardMaterial({ map: A2.tex, emissive: '#ffffff', emissiveMap: A2.tex, emissiveIntensity: 0.9, roughness: 0.5, transparent: true, opacity: 0, depthWrite: false });
  let key = '', key2 = '';
  const redraw = (b) => { const kk = JSON.stringify(b); if (kk === key) return; key = kk; drawBoard(A1.ctx, 1024, 360, b); A1.tex.needsUpdate = true; };
  const redraw2 = (b) => { const kk = JSON.stringify(b); if (kk === key2) return; key2 = kk; drawBoard(A2.ctx, 1024, 360, b); A2.tex.needsUpdate = true; };
  redraw(board);
  const face = (parent, w, h, x, y, z, ry) => { for (const [m, dz, ro] of [[fm, 0, 0], [fm2, 0.012, 3]]) { const f = new T.Mesh(new T.PlaneGeometry(w, h), m); f.position.set(x + Math.sin(ry) * dz, y, z + Math.cos(ry) * dz); f.rotation.y = ry; f.userData.noCheck = true; f.userData.inkClass = 'hidden'; f.renderOrder = ro; f.castShadow = false; parent.add(f); skip.push(f); } };
  Object.assign(root.userData, {
    score: (l, r) => { board.ls = l; board.rs = r; fm2.opacity = 0; redraw(board); }, text: (s) => { board.text = s; fm2.opacity = 0; redraw(board); },
    clock: (s) => { board.clock = mmss(s); fm2.opacity = 0; redraw(board); }, names: (l, r) => { board.l = l; board.r = r; fm2.opacity = 0; redraw(board); },
    board: (b, kf = 1, from = null) => { const bb = { ...b }; if (bb.clock != null) bb.clock = mmss(bb.clock); if (from && kf < 1) { const ff = { ...from }; if (ff.clock != null) ff.clock = mmss(ff.clock); redraw({ ...board, ...ff }); redraw2({ ...board, ...bb }); fm2.opacity = clamp(kf); } else { Object.assign(board, bb); redraw(board); fm2.opacity = 0; } } });
  return face; }
// a standalone red-digit shot clock box (face +z)
export function shotClock(T) { mats(T); const g = new T.Group(); g.name = 'shotClock'; const k = makeKit(T, g), M = mats(T);
  k.box(0.95, 0.6, 0.3, M.black, 0, 0, -0.15, { r: 0.03 }); const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const x = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const fm = new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 1.2, roughness: 0.4 }); const f = new T.Mesh(new T.PlaneGeometry(0.86, 0.52), fm); f.position.z = 0.005; hidden(f); g.add(f);
  let key = null; g.userData.set = (sec) => { const n = sec == null || sec < 0 ? null : Math.ceil(sec - 1e-6), kk = n === null ? 'x' : n; if (kk === key) return; key = kk; x.fillStyle = n === 0 ? '#7a0c0a' : '#120808'; x.fillRect(0, 0, 256, 160);
    if (n !== null) { x.fillStyle = '#ff2a1a'; x.font = FONT(130); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 128, 86); x.fillStyle = 'rgba(0,0,0,.25)'; for (let u = 0; u < 256; u += 8) x.fillRect(u, 0, 2, 160); } tex.needsUpdate = true; };
  g.userData.set(24); noChk(g); keepAll(g); return g; }

// ================================================================ ARENA =============================================
function basket(T, k, M, sd, modern) { const g = k.group(sd * RIM_X, 0, 0, sd > 0 ? -Math.PI / 2 : Math.PI / 2); g.userData.keep = false;   // local +z = toward centre court
  const BZ = -0.38;   // backboard face, rim centre at local z 0
  // stanchion: pipe frame from the floor behind the baseline up and over to the board
  const PZ = -2.4; for (const sx of [-0.5, 0.5]) { k.cyl(0.05, 0.05, 3.4, M.steel, sx, 1.7, PZ, { p: g, seg: 10 }); }
  k.cyl(0.05, 0.05, 1.0, M.steel, 0, 3.4, PZ, { p: g, seg: 10, rot: [0, 0, Math.PI / 2] }); k.box(1.4, 0.18, 1.0, modern ? M.padB : M.dark, 0, 0.09, PZ, { p: g, r: 0.03 });
  k.cyl(0.05, 0.05, Math.abs(PZ - BZ) - 0.06, M.steel, 0, 3.4, (PZ + BZ) / 2 - 0.03, { p: g, seg: 10, rot: [Math.PI / 2, 0, 0] });
  for (const sx of [-0.5, 0.5]) { const a = new T.Vector3(sx, 0.2, PZ + 0.1), b = new T.Vector3(0, 3.0, BZ - 0.1), d = b.clone().sub(a), L = d.length(); const m = k.cyl(0.03, 0.03, L, M.steel, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, { p: g, seg: 8 }); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
  if (modern) { k.box(1.83, 1.07, 0.04, M.glass, 0, RIM_Y + 0.45, BZ, { p: g, r: 0.01, ink: 'none' }).userData.noCheck = true; for (const [w, h, x, y] of [[1.85, 0.05, 0, RIM_Y + 0.98], [1.85, 0.05, 0, RIM_Y - 0.08], [0.05, 1.07, -0.9, RIM_Y + 0.45], [0.05, 1.07, 0.9, RIM_Y + 0.45], [0.59, 0.03, 0, RIM_Y + 0.15], [0.03, 0.45, -0.29, RIM_Y + 0.37], [0.03, 0.45, 0.29, RIM_Y + 0.37], [0.59, 0.03, 0, RIM_Y + 0.6]]) k.box(w, h, 0.05, M.white, x, y, BZ + 0.02, { p: g, r: 0.005 }); }
  else { // the white FAN-shaped board (1940s-50s): flat bottom, round top
    const s = new T.Shape(), R = 0.9; s.moveTo(-R, 0); s.lineTo(R, 0); s.absarc(0, 0.12, R, -0.13, Math.PI + 0.13, false); s.closePath();
    k.ext(s, 0.05, M.board, 0, RIM_Y - 0.12, BZ, { p: g, bevel: 0.012 }); const s2 = new T.Shape(); s2.absarc(0, 0, R + 0.03, 0, Math.PI, false); s2.lineTo(-R - 0.03, 0); const ring = new T.Shape(); ring.absarc(0, 0, R + 0.06, 0, Math.PI, false); ring.lineTo(R - 0.04, 0); ring.absarc(0, 0, R - 0.04, Math.PI, 0, true);
    k.ext(ring, 0.06, M.red, 0, RIM_Y, BZ + 0.01, { p: g, bevel: 0.005 }); k.box(0.6, 0.45, 0.01, S({ color: '#f6f4ee', roughness: 0.4 }), 0, RIM_Y + 0.3, BZ + 0.03, { p: g, r: 0, ink: 'none' }); for (const [w, h, x, y] of [[0.6, 0.04, 0, RIM_Y + 0.08], [0.6, 0.04, 0, RIM_Y + 0.52], [0.04, 0.44, -0.3, RIM_Y + 0.3], [0.04, 0.44, 0.3, RIM_Y + 0.3]]) k.box(w, h, 0.02, M.red, x, y, BZ + 0.04, { p: g, r: 0, ink: 'none' }); }
  // rim (orange ring), bracket, net
  const rim = k.mesh(new T.TorusGeometry(0.23, 0.017, 8, 32), M.rim, 0, RIM_Y, 0, { p: g, rot: [Math.PI / 2, 0, 0], ink: 'none' }); rim.userData.noCheck = true;
  k.box(0.16, 0.06, 0.18, M.rim, 0, RIM_Y - 0.02, BZ + 0.08, { p: g, r: 0.01 });
  const nm = new T.MeshStandardMaterial({ map: netTex(T), alphaTest: 0.4, side: T.DoubleSide, color: '#ffffff', roughness: 0.8 }); const net = new T.Mesh(new T.CylinderGeometry(0.23, 0.14, 0.42, 20, 1, true), nm); net.position.set(0, RIM_Y - 0.22, 0); net.userData.noCheck = true; net.userData.inkClass = 'hidden'; net.castShadow = false; net.userData.keep = true; g.add(net);
  g.userData.net = net; return g; }
export const LIGHT_ARENA = { tone: { lit: [1.6, 1.52, 1.38], shade: [0.68, 0.64, 0.76], lift: [0.045, 0.04, 0.05], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.98, 0.94],
  env: { hemi: ['#fff0dc', '#a89078', 1.6], sun: ['#ffeed4', 2.4], fill: 0.6, lamps: 1, envI: 0.45, fog: ['#d8c0a0', 45, 170], exp: 0.98 } };
export const LIGHT_MODERN = { tone: { lit: [1.6, 1.58, 1.56], shade: [0.66, 0.68, 0.84], lift: [0.04, 0.04, 0.06], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.45 }, head: [1, 1, 1],
  env: { hemi: ['#f4f8ff', '#8a98c8', 1.7], sun: ['#ffffff', 2.6], fill: 0.7, lamps: 1, envI: 0.55, fog: ['#28305a', 50, 190], exp: 0.98 } };
export function arena1950(T, o = {}) {
  const M = mats(T), modern = !!o.modern, root = new T.Group(); root.name = modern ? 'arenaMod' : 'arena1950'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 50), skip = [], upd = [], lamps = [];
  // ---- floor: one painted plane (court + apron), a concrete surround ----
  { const ct = courtTex(T, modern), m = S({ map: ct.map, normalMap: ct.normalMap, normalScale: new T.Vector2(0.3, 0.3), roughness: modern ? 0.18 : 0.32, envMapIntensity: modern ? 1.4 : 1.1 });
    const f = k.mesh(new T.PlaneGeometry(32.66, 18.4), m, 0, 0, 0, { ink: 'none', rot: [-Math.PI / 2, 0, 0], cast: false, keep: true }); f.userData.inkClass = 'silhouette'; f.name = 'court';
    k.box(90, 0.1, 70, M.floor, 0, -0.06, 0, { r: 0, cast: false, cls: 'silhouette' }).userData.noCheck = true; }
  basket(T, k, M, -1, modern); basket(T, k, M, 1, modern);
  // ---- the stands: straight stepped blocks on four sides, fronted by a painted wall with ads ----
  const SD = { HZ: 10.4, HX: 18.2, N: 18, NE: 7, D: 0.8, DY: 0.5, Y0: 1.25 };
  const standBlock = (cx, cz, nx, nz, L, N, mat) => { const prof = new T.Shape(); prof.moveTo(0, 0); for (let i = 0; i < N; i++) { const y = SD.Y0 + i * SD.DY; prof.lineTo(i * SD.D, y); prof.lineTo((i + 1) * SD.D, y); }
    const RE = N * SD.D, YT = SD.Y0 + (N - 1) * SD.DY; prof.lineTo(RE, YT + 2.4); prof.lineTo(RE + 0.4, YT + 2.4); prof.lineTo(RE + 0.4, 0); prof.closePath();
    const g = new T.ExtrudeGeometry(prof, { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2); const uv = g.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) / 2, uv.getY(q) / 2);
    const m = k.mesh(g, mat, cx, 0, cz, { rot: [0, Math.atan2(nx, nz) - Math.PI / 2, 0], ink: 'box' }); m.userData.inkClass = 'silhouette';
    // front wall with ads
    const fw = k.box(L, 1.12, 0.12, modern ? M.navy : M.standD, cx - nx * 0.08, 0.56, cz - nz * 0.08, { r: 0.01, rot: [0, Math.atan2(nx, nz), 0], cls: 'silhouette' });
    const nAd = Math.floor(L / 4.2); for (let i = 0; i < nAd; i++) { const u = (i + 0.5) / nAd - 0.5, tx = -nz, tz = nx, px = cx + tx * u * L - nx * 0.15, pz = cz + tz * u * L - nz * 0.15;
      const pm = k.mesh(new T.PlaneGeometry(3.6, 0.56), S({ map: adTex(T, i + Math.round(cx + cz), modern), roughness: 0.6, emissive: modern ? '#ffffff' : '#000000', emissiveMap: modern ? adTex(T, i + Math.round(cx + cz), modern) : null, emissiveIntensity: modern ? 0.5 : 0 }), px, 0.62, pz, { ink: 'none', rot: [0, Math.atan2(-nx, -nz), 0], cast: false }); pm.userData.noCheck = true; }
    return { RE, YT }; };
  const sideL = 2 * SD.HX - 0.4, endL = 2 * SD.HZ - 0.4;
  standBlock(0, SD.HZ, 0, 1, sideL, SD.N, modern ? M.navy : M.standA); standBlock(0, -SD.HZ, 0, -1, sideL, SD.N, modern ? M.navy : M.standB);
  standBlock(SD.HX, 0, 1, 0, endL, SD.NE, modern ? M.navy : M.standB); const EB = standBlock(-SD.HX, 0, -1, 0, endL, SD.NE, modern ? M.navy : M.standA);
  const YTS = SD.Y0 + (SD.N - 1) * SD.DY, RES = SD.N * SD.D, YTE = SD.Y0 + (SD.NE - 1) * SD.DY, REE = SD.NE * SD.D;
  // corner fill (dark tunnels) and the shell: walls, balcony fascia over the side stands, roof girders, lamps, banners
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.box(2.4, YTE + 1.6, 2.4, M.wall, sx * (SD.HX + 1.2), (YTE + 1.6) / 2, sz * (SD.HZ + 1.2), { r: 0, cls: 'silhouette' }); k.box(1.6, 2.4, 0.2, M.black, sx * (SD.HX + 0.4), 1.2, sz * (SD.HZ - 0.02), { r: 0, ink: 'none' }); }
  const top = YTS + 2.4, roofY = top + 9;
  k.box(110, 0.4, 80, M.girderD, 0, roofY, 0, { r: 0, cast: false, cls: 'silhouette' });
  for (const [w, d, x, z] of [[110, 0.4, 0, -SD.HZ - RES - 0.6], [110, 0.4, 0, SD.HZ + RES + 0.6], [0.4, 80, -SD.HX - REE - 0.6, 0], [0.4, 80, SD.HX + REE + 0.6, 0]]) k.box(w, roofY, d, modern ? M.navy : M.wall, x, roofY / 2, z, { r: 0, cast: false, cls: 'silhouette' });
  // the end walls above the low end stands: cream plaster with a band of pennants (the end-wall board hangs on the -x one)
  for (const sx of [-1, 1]) { const ex = sx * (SD.HX + REE + 0.35); k.box(0.3, roofY - YTE - 2.4, 2 * SD.HZ + 4, modern ? M.navy : M.wallL, ex, YTE + 2.4 + (roofY - YTE - 2.4) / 2, 0, { r: 0, cast: false, cls: 'silhouette' });
    if (!modern) for (let i = 0; i < 9; i++) { const z = -8 + i * 2; const pc = ['#d8282a', '#1f4ab0', '#ffd23a', '#f6f4ee'][i % 4]; const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(1.4, 0); s.lineTo(0.7, -2.0); s.closePath(); const pm = k.mesh(new T.ShapeGeometry(s), S({ color: pc, roughness: 0.7, side: T.DoubleSide }), ex - sx * 0.2, roofY - 1.2, z - 0.7, { rot: [0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0], cast: false, ink: 'none' }); pm.userData.noCheck = true; } }
  // balcony fascia above the side stands (a lit band of ads)
  for (const sz of [-1, 1]) { const fz = sz * (SD.HZ + RES - 1.0); k.box(2 * SD.HX + 4, 1.0, 0.3, modern ? M.black : M.standD, 0, top + 1.4, fz, { r: 0.02, cast: false });
    for (let i = 0; i < 9; i++) { const x = -16 + i * 4; const pm = k.mesh(new T.PlaneGeometry(3.6, 0.7), S({ map: adTex(T, i + 3 + (sz > 0 ? 0 : 4), modern), roughness: 0.6, emissive: '#ffffff', emissiveMap: adTex(T, i + 3 + (sz > 0 ? 0 : 4), modern), emissiveIntensity: 0.35 }), x, top + 1.4, fz - sz * 0.16, { ink: 'none', rot: [0, sz > 0 ? Math.PI : 0, 0], cast: false }); pm.userData.noCheck = true; }
    // a second, upper crowd tier behind the fascia is suggested by dark rows of cards (crowd list below)
  }
  for (let x = -30; x <= 30; x += 6) k.box(0.35, 1.0, 2 * (SD.HZ + RES), M.girder, x, roofY - 1.5, 0, { r: 0.01, cast: false });
  for (let z = -16; z <= 16; z += 8) k.box(64, 0.3, 0.25, M.girder, 0, roofY - 2.0, z, { r: 0.01, cast: false });
  for (let x = -16; x <= 16; x += 6.4) for (const z of [-6, 0, 6]) { const ly = roofY - 4.4; k.cyl(0.01, 0.01, 3.5, M.black, x, ly + 1.9, z, { seg: 4, cast: false });
    k.cyl(0.14, 0.8, 0.45, S({ color: modern ? '#d8dce8' : '#2f6a4a', roughness: 0.4, side: T.DoubleSide }), x, ly, z, { seg: 18, open: true, cast: false }); const b = k.sph(0.34, GL(T, '#fff6dc', 3.0), x, ly - 0.2, z, { cast: false }); b.userData.noCheck = true; }
  if (!modern) for (let i = 0; i < 10; i++) { const x = -20 + i * 4.4, z = SD.HZ + RES + 0.3; const c = ['#d8282a', '#1f4ab0', '#ffd23a', '#f6f4ee'][i % 4]; k.box(1.6, 3.0, 0.05, S({ color: c, roughness: 0.7, side: T.DoubleSide }), x, top + 4.6, z, { r: 0, cast: false, ink: 'none' }); }
  if (modern) for (const sz of [-1, 1]) { const rb = k.mesh(new T.PlaneGeometry(2 * SD.HX, 0.3), basic(T, '#ff3a6a'), 0, top + 0.6, sz * (SD.HZ + RES - 1.1) - sz * 0.01, { ink: 'none', rot: [0, sz > 0 ? Math.PI : 0, 0], cast: false }); hidden(rb); skip.push(rb); }
  // ---- courtside: benches (folding chairs) and the scorer's table on +z, press row ----
  const BZ = COURT.HZ + 1.3, SEAT = 0.46;
  const benchX = [-9.6, -8.8, -8.0, -7.2, -6.4, -5.6, 5.6, 6.4, 7.2, 8.0, 8.8, 9.6];
  for (const bx of benchX) { const c = k.group(bx, 0, BZ, Math.PI); k.box(0.44, 0.04, 0.42, modern ? M.black : M.woodD, 0, SEAT - 0.02, 0, { p: c, r: 0.01 }); k.box(0.44, 0.42, 0.04, modern ? M.black : M.woodD, 0, SEAT + 0.24, -0.2, { p: c, r: 0.01 });
    for (const sx of [-0.19, 0.19]) for (const sz of [-0.17, 0.17]) k.cyl(0.012, 0.012, SEAT, M.steel, sx, SEAT / 2, sz, { p: c, seg: 6 }); }
  { const tz = COURT.HZ + 1.25, th = 0.76; k.box(5.0, 0.06, 0.8, M.woodL, 0, th, tz, { r: 0.01 }); k.box(5.0, 0.7, 0.05, modern ? M.navy : M.red, 0, th - 0.38, tz - 0.38, { r: 0.01 });
    const tm = k.mesh(new T.PlaneGeometry(4.2, 0.5), S({ map: textTex(T, modern ? 'OFFICIAL SCORER' : 'OFFICIAL SCORER', { bg: modern ? '#1f2f5a' : '#d8282a', ink: '#ffffff' }), roughness: 0.6 }), 0, th - 0.36, tz - 0.41, { ink: 'none', rot: [0, Math.PI, 0], cast: false }); tm.userData.noCheck = true;
    for (const sx of [-2.3, 2.3]) k.box(0.06, th, 0.7, M.woodD, sx, th / 2, tz, { r: 0.01 });
    // table props: a big brass bell/horn, a timer clock, score book, a typewriter-ish box
    k.cyl(0.12, 0.16, 0.06, M.yellow, -1.6, th + 0.04, tz, { seg: 16 }); k.sph(0.1, M.chrome, -1.6, th + 0.14, tz, { seg: 14 }); k.box(0.36, 0.26, 0.2, M.dark, 1.2, th + 0.16, tz + 0.05, { r: 0.02 });
    const ck = k.cyl(0.13, 0.13, 0.04, M.white, 1.2, th + 0.2, tz - 0.06, { seg: 20, rot: [Math.PI / 2, 0, 0] }); ck.userData.noCheck = true; k.box(0.3, 0.02, 0.22, M.paper, -0.7, th + 0.04, tz, { r: 0.004 }); }
  // ---- scoreboards: one hanging over centre court, one big on the -x end wall ----
  const face = scoreFaces(T, root, skip, { modern });
  const HB = { y: 9.0 };
  { const g = k.group(0, HB.y, 0, 0); g.userData.keep = true; k.box(3.6, 1.6, 3.6, M.dark, 0, 0, 0, { p: g, r: 0.06 }); k.box(3.8, 0.18, 3.8, modern ? M.blue : M.yellow, 0, 0.88, 0, { p: g, r: 0.02 }); k.box(3.8, 0.18, 3.8, modern ? M.blue : M.yellow, 0, -0.88, 0, { p: g, r: 0.02 });
    for (const sd of [-1, 1]) for (const sd2 of [-1, 1]) k.cyl(0.02, 0.02, roofY - HB.y, M.black, sd * 1.5, (roofY - HB.y) / 2, sd2 * 1.5, { p: g, seg: 4, cast: false });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; face(g, 3.4, 1.2, Math.sin(a) * 1.81, 0, Math.cos(a) * 1.81, a); } }
  const EBX = -(SD.HX + REE - 0.3), EBY = YTE + 2.0, EBZ = -3.2;
  { const g = k.group(EBX, EBY, EBZ, Math.PI / 2); g.userData.keep = true; k.box(6.3, 2.9, 0.4, M.dark, 0, 0, -0.2, { p: g, r: 0.06 }); k.box(6.6, 0.24, 0.5, modern ? M.blue : M.yellow, 0, 1.53, -0.15, { p: g, r: 0.02 }); k.box(6.6, 0.24, 0.5, modern ? M.blue : M.yellow, 0, -1.53, -0.15, { p: g, r: 0.02 });
    face(g, 6.0, 2.11, 0, 0, 0.02, 0); const tl = k.mesh(new T.PlaneGeometry(4, 0.5), S({ map: textTex(T, modern ? 'ARENA' : 'AUDITORIUM', { bg: '#17171e', ink: '#ffd23a', fs: 110 }), roughness: 0.6 }), 0, 1.95, 0.0, { p: g, ink: 'none', cast: false }); tl.userData.noCheck = true;
    k.box(6.6, 0.5, 0.5, modern ? M.black : M.standD, 0, 1.95, -0.26, { p: g, r: 0.02 }); }
  // ---- modern: shot clocks over both backboards ----
  const SC = []; if (modern) for (const sd of [-1, 1]) { const s = shotClock(T); s.position.set(sd * (RIM_X + 0.36), RIM_Y + 1.42, 0); s.rotation.y = sd > 0 ? -Math.PI / 2 : Math.PI / 2; root.add(s); SC.push(s); k.box(0.1, 0.4, 0.1, M.steel, sd * (RIM_X + 0.38), RIM_Y + 1.0, 0, { r: 0 }); }
  root.userData.shot = (sec) => SC.forEach(s => s.userData.set(sec)); root.userData.shotClocks = SC;
  mergeStatic(T, root); root.updateMatrixWorld(true);
  // ---- crowd cards ----
  const list = [], srcs = [];
  const rowPts = (nx, nz, L, N, off0) => { for (let i = 0; i < N; i++) { const off = off0 + (i + 0.55) * SD.D, y = SD.Y0 + i * SD.DY - 0.2, n = Math.floor(L / 0.74);
      for (let j = 0; j < n; j++) { if (r() > 0.94) continue; const u = (j + 0.5) / n - 0.5, x = nx ? nx * off : u * L, z = nz ? nz * off : u * L; list.push({ x: x + (r() - 0.5) * 0.1, y, z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.95 + r() * 0.12, flip: r() < 0.5 });
        if (i < 3 && j % 3 === 0) srcs.push(new T.Vector3(x, y + 1.4, z)); } } };
  rowPts(0, 1, sideL - 0.6, SD.N, SD.HZ); rowPts(0, -1, sideL - 0.6, SD.N, SD.HZ); rowPts(1, 0, endL - 0.6, SD.NE, SD.HX); rowPts(-1, 0, endL - 0.6, SD.NE, SD.HX);
  // the press row / courtside fans on the -z apron (folding chairs are implied by the cards)
  for (let j = 0; j < 30; j++) { const x = -11 + j * 0.76; list.push({ x, y: -0.15, z: -(COURT.HZ + 1.6), v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 1.0, flip: r() < 0.5 }); }
  const CROWD = crowdCards(T, list, { modern }); root.add(CROWD); skip.push(CROWD);
  const LIT = litterPool(T, srcs); root.add(LIT); skip.push(LIT);
  const LIGHT = modern ? LIGHT_MODERN : LIGHT_ARENA;
  const marks = { centre: V(0, 0, 0), top: V(-(RIM_X - 4.6 - 1.2), 0, 0), rimL: V(-RIM_X, RIM_Y, 0), rimR: V(RIM_X, RIM_Y, 0), lane: V(-(COURT.HX - 1.22 - 4.6), 0, 0),
    bench: benchX.slice(0, 6).map(x => V(x, SEAT, BZ)), benchFloor: 0, table: V(0, 0.79, COURT.HZ + 1.25), standFront: V(0, SD.Y0, SD.HZ + 0.5), endBoard: V(EBX + 0.25, EBY, EBZ), hangBoard: V(0, HB.y, 0), tunnel: V(-(SD.HX + 0.4), 0, SD.HZ - 0.2), endStandTop: V(-(SD.HX + REE), YTE, 0) };
  root.userData = Object.assign(root.userData, { indoor: true, light: JSON.parse(JSON.stringify(LIGHT)), sunDir: new T.Vector3(0.35, 0.9, 0.45).normalize(), lamps, skipTone: skip, fog: LIGHT.env.fog, noClouds: true, marks, cam: null, crowd: CROWD, litter: LIT, kind: 'arena1950', modern,
    update(t, s = {}) { const cam = root.userData.cam; const q = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd || {}); if (CROWD) { CROWD.visible = !s.crowdOff; if (CROWD.visible) CROWD.userData.update(t, cam ? cam.position : null, q); }
      const lk = typeof s.litter === 'function' ? s.litter(t) : (s.litter || 0); LIT.visible = lk > 0.001; if (LIT.visible) LIT.userData.set(t, lk); for (const f of upd) f(t, s); } });
  root.userData.score(0, 0); root.userData.clock(12 * 60);
  return root; }

// ================================================================ PROPS =============================================
function ballTex(T) { return cache(T, 'bballT', () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#c86a2a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { const u = r() * w, v = r() * h; x.fillStyle = r() < 0.5 ? 'rgba(255,210,160,.12)' : 'rgba(80,30,10,.12)'; x.fillRect(u, v, 2, 2); hx.fillStyle = r() < 0.5 ? '#9a9a9a' : '#6a6a6a'; hx.fillRect(u, v, 2, 2); }
  x.strokeStyle = '#2a1610'; x.lineWidth = 7; hx.strokeStyle = '#202020'; hx.lineWidth = 9;
  for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); for (const u of [w * 0.25, w * 0.75]) { c.beginPath(); c.moveTo(u, 0); c.lineTo(u, h); c.stroke(); }
    for (const u0 of [0, w / 2]) { c.beginPath(); for (let i = 0; i <= 40; i++) { const v = i / 40 * h, u = u0 + w * 0.25 + Math.sin(i / 40 * Math.PI) * w * 0.13 * (u0 ? -1 : 1); i ? c.lineTo(u, v) : c.moveTo(u, v); } c.stroke(); } } }, { strength: 1.6 })); }
export function basketball(T) { mats(T); const g = new T.Group(); g.name = 'basketball'; const bt = ballTex(T);
  const m = new T.Mesh(new T.SphereGeometry(0.12, 28, 20), new T.MeshStandardMaterial({ map: bt.map, normalMap: bt.normalMap, roughness: 0.6 })); m.castShadow = true; m.userData.inkClass = 'world'; g.add(m);
  const st = new T.Mesh(new T.PlaneGeometry(1, 0.2), new T.MeshBasicMaterial({ color: '#ffe0b0', transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false, side: T.DoubleSide })); st.geometry.translate(0.5, 0, 0); hidden(st); g.add(st);
  noChk(g); keepAll(g);
  g.userData.fly = (pos, vel, spin = 0) => { g.visible = true; g.position.copy(pos); m.rotation.set(spin * 0.7, spin, 0); const v = vel ? vel.length() : 0;
    if (v > 2) { st.visible = true; const L = Math.min(1.2, v * 0.045); st.scale.set(L, 1, 1); const d = vel.clone().normalize().negate(); st.position.set(0, 0, 0); st.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), d); st.material.opacity = 0.3; } else st.visible = false;
    g.updateMatrixWorld(true); };
  g.userData.fly(new T.Vector3(0, 0.12, 0), null); return g; }
export function whistle(T) { const g = new T.Group(); const k = makeKit(T, g), M = mats(T); k.cyl(0.018, 0.018, 0.05, M.chrome, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 12 }); k.box(0.03, 0.012, 0.02, M.chrome, 0.035, 0.008, 0, { r: 0.003 }); noChk(g); keepAll(g); return g; }
export function magnifier(T) { const M = mats(T), g = new T.Group(); g.name = 'magnifier'; const k = makeKit(T, g);
  k.mesh(new T.TorusGeometry(0.08, 0.009, 10, 40), S({ color: '#1e1e24', roughness: 0.3, metalness: 0.4 }), 0, 0, 0, { ink: 'none' });
  const lens = new T.Mesh(new T.CircleGeometry(0.078, 32), new T.MeshStandardMaterial({ color: '#dff4ff', roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false })); hidden(lens); g.add(lens);
  const gl = new T.Mesh(new T.CircleGeometry(0.025, 16), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false })); gl.position.set(-0.03, 0.03, 0.002); gl.scale.set(1.6, 0.7, 1); gl.rotation.z = 0.7; hidden(gl); g.add(gl);
  k.cyl(0.012, 0.012, 0.03, M.chrome, 0, -0.095, 0, { seg: 10 }); k.cyl(0.016, 0.014, 0.13, S({ color: '#7a3a1e', roughness: 0.5 }), 0, -0.17, 0, { seg: 12 });
  noChk(g); keepAll(g); return g; }
// rule book (as SB.ruleBook, basketball pages: the right page has TIME LIMIT TO SHOOT .... with nothing after it)
function pageTex(T, kind) { return cache(T, 'cpage' + kind, () => canvasTex(T, 512, 640, (x, w, h) => { x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, w, h); const r = K.rng(kind.length * 7 + 3);
  x.fillStyle = INK; x.font = FONT(36); x.textAlign = 'left'; x.textBaseline = 'middle';
  if (kind === 'rules') { x.fillText('RULE 10  PLAY', 46, 60); x.fillStyle = 'rgba(30,30,40,.55)'; for (let i = 0; i < 4; i++) x.fillRect(40, 116 + i * 32, 300 + r() * 120, 12);
    x.fillStyle = INK; x.font = FONT(36); x.fillText('DRIBBLE ....... YES', 46, 290); x.fillText('PASS ............ YES', 46, 356); x.font = FONT(38); x.fillText('TIME TO SHOOT:', 46, 440); x.strokeStyle = 'rgba(30,30,40,.35)'; x.lineWidth = 3; x.setLineDash([6, 8]); x.beginPath(); x.moveTo(384, 458); x.lineTo(490, 458); x.stroke(); x.setLineDash([]); x.fillStyle = 'rgba(30,30,40,.55)'; for (let i = 0; i < 3; i++) x.fillRect(40, 512 + i * 32, 260 + r() * 140, 12); }
  else { x.fillText(kind === 'L' ? 'RULE 9' : 'RULE 11', 40, 60); x.fillStyle = 'rgba(30,30,40,.55)'; for (let i = 0; i < 15; i++) x.fillRect(40, 108 + i * 34, 330 + r() * 110, 12); }
  x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(kind === 'L' ? w - 30 : 0, 0, 30, h); })); }
export function ruleBook(T) { const M = mats(T), g = new T.Group(); g.name = 'ruleBook50'; const W = 0.2, D = 0.27, TH = 0.05;
  const coverTex = cache(T, 'crbCover', () => canvasTex(T, 512, 690, (x, w, h) => { x.fillStyle = '#b8262c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f0d070'; x.lineWidth = 14; x.strokeRect(24, 24, w - 48, h - 48); x.fillStyle = '#f0d070'; x.font = FONT(60); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('OFFICIAL', w / 2, 190); x.fillText('BASKETBALL', w / 2, 280, w - 80); x.fillText('RULES', w / 2, 370); x.font = FONT(56); x.fillText('1950', w / 2, 520); }));
  const covM = new T.MeshStandardMaterial({ map: coverTex, roughness: 0.5 }), insideM = new T.MeshStandardMaterial({ color: '#b8262c', roughness: 0.5 });
  const half = (sd) => { const h = new T.Group(); const kk = makeKit(T, h); kk.box(W, 0.006, D, covM, sd * W / 2, 0.003, 0, { r: 0.002 }); kk.box(W - 0.01, TH / 2 - 0.006, D - 0.012, M.paper, sd * (W / 2 - 0.004), (TH / 2) / 2 + 0.003, 0, { r: 0.003 });
    kk.mesh(new T.PlaneGeometry(W - 0.012, D - 0.014), new T.MeshStandardMaterial({ map: pageTex(T, sd < 0 ? 'L' : 'rules'), roughness: 0.8 }), sd * (W / 2 - 0.004), TH / 2 + 0.0015, 0, { rot: [-Math.PI / 2, 0, 0], ink: 'none', cast: false }); return h; };
  const L = half(-1), R = half(1); g.add(L, R); const spine = new T.Mesh(new T.CylinderGeometry(TH / 2, TH / 2, D, 12, 1, false, 0, Math.PI), insideM); spine.rotation.set(Math.PI / 2, 0, 0); spine.position.y = TH / 2; g.add(spine);
  const flipG = new T.Group(); flipG.position.y = TH / 2 + 0.003; g.add(flipG); const fp = new T.Mesh(new T.PlaneGeometry(W - 0.012, D - 0.014).translate((W - 0.012) / 2, 0, 0), new T.MeshStandardMaterial({ map: pageTex(T, 'R2'), roughness: 0.8, side: T.DoubleSide })); fp.rotation.x = -Math.PI / 2; flipG.add(fp);
  const hiM = new T.MeshBasicMaterial({ color: '#ffe04a', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }); const hi = new T.Mesh(new T.PlaneGeometry(1, 0.03).translate(0.5, 0, 0), hiM); hi.rotation.x = -Math.PI / 2; R.add(hi);
  const q = label(T, '?', { h: 0.1, fill: '#ff3b30', cw: 256, ch: 256 }); R.add(q);
  noChk(g); keepAll(g); g.traverse(o2 => { if (o2.isMesh) o2.castShadow = true; });
  g.userData.blank = () => R.localToWorld(new T.Vector3(W * 0.81, TH / 2, -(D - 0.014) / 2 + (440 / 640) * (D - 0.014)));
  g.userData.set = ({ open = 1, flip = 0, hi: hk = 0 } = {}) => { const a = (1 - clamp(open)) * Math.PI / 2 * 0.98; L.rotation.z = -a; R.rotation.z = a; spine.visible = open > 0.02 && open < 0.9;
    const f = flip % 1, n = Math.floor(flip); flipG.visible = flip > 0 && f > 0.01 && f < 0.99 && open > 0.9; flipG.rotation.z = Math.PI * sstep(0, 1, f); fp.material.map = pageTex(T, n % 2 ? 'L' : 'R2');
    const y = TH / 2 + 0.002, zz = -(D - 0.014) / 2 + (440 / 640) * (D - 0.014), x0 = 0.012 + (W - 0.024) * 0.72; hi.visible = hk > 0.01; hi.position.set(x0, y, zz); hi.scale.set(Math.max(0.001, (W - 0.03 - x0 + 0.012) * clamp(hk * 1.4)), 1, 1);
    q.visible = hk > 0.6; q.position.set(W * 0.81, y + 0.06, zz); q.scale.set(0.1, 0.1, 1).multiplyScalar(Math.max(0.001, pop((hk - 0.6) / 0.4))); };
  g.userData.set({ open: 0 }); return g; }
// chalkboard: a slate in a wooden frame (wall or wheeled); userData.set(st) redraws on change
function chalkFig(x, cx, cy, s, k, num, col = '#f4f4ee') { // a tall stick player with glasses and a number, chalked on progressively (k 0..1)
  x.strokeStyle = col; x.lineWidth = 9 * s; const seg = (a, b, c, d, k0, k1) => { const q = clamp((k - k0) / (k1 - k0)); if (q <= 0) return; x.beginPath(); x.moveTo(cx + a * s, cy + b * s); x.lineTo(cx + lerp(a, c, q) * s, cy + lerp(b, d, q) * s); x.stroke(); };
  if (k > 0) { x.beginPath(); x.arc(cx, cy - 160 * s, 34 * s, 0, TAU * clamp(k / 0.2)); x.stroke(); }
  if (k > 0.2) { x.lineWidth = 5 * s; for (const d of [-1, 1]) { x.beginPath(); x.arc(cx + d * 14 * s, cy - 162 * s, 10 * s, 0, TAU); x.stroke(); } x.lineWidth = 9 * s; }
  seg(0, -126, 0, 30, 0.2, 0.4); seg(0, 30, -36, 150, 0.4, 0.5); seg(0, 30, 36, 150, 0.45, 0.55); seg(0, -90, -70, -170, 0.55, 0.65); seg(0, -90, 70, -170, 0.6, 0.7);
  if (k > 0.75) { x.fillStyle = col; x.font = FONT(64 * s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = clamp((k - 0.75) / 0.2); x.fillText(num, cx, cy - 40 * s); x.globalAlpha = 1; } }
function chalkText(x, txt, cx, cy, size, k, col) { if (k <= 0) return; x.save(); x.font = FONT(size); x.textAlign = 'left'; x.textBaseline = 'middle'; const w = x.measureText(txt).width; x.beginPath(); x.rect(cx - w / 2 - 10, cy - size, (w + 20) * clamp(k), size * 2); x.clip(); x.fillStyle = col; x.fillText(txt, cx - w / 2, cy); x.restore(); }
export function chalkboard(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'chalkboard'; const k = makeKit(T, g), W = o.w ?? 1.6, H = o.h ?? 1.1, Y = o.stand ? 1.25 : 0;
  k.box(W + 0.12, H + 0.12, 0.05, M.woodD, 0, Y, -0.03, { r: 0.01 }); k.box(W + 0.1, 0.05, 0.1, M.woodD, 0, Y - H / 2 - 0.05, 0.03, { r: 0.01 });
  if (o.stand) { for (const sx of [-1, 1]) { k.box(0.06, Y + H / 2, 0.06, M.woodD, sx * (W / 2 + 0.06), (Y + H / 2) / 2, -0.05, { r: 0.01 }); k.box(0.06, 0.06, 0.7, M.woodD, sx * (W / 2 + 0.06), 0.1, -0.05, { r: 0.01 }); for (const sz of [-0.3, 0.2]) k.cyl(0.04, 0.04, 0.03, M.black, sx * (W / 2 + 0.06), 0.04, sz, { seg: 10, rot: [0, 0, Math.PI / 2] }); } }
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * H / W); const x = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const face = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.9 })); face.position.set(0, Y, 0.0); face.userData.inkClass = 'hidden'; face.userData.noCheck = true; g.add(face);
  let key = '';
  const draw = (st) => { const w = cv.width, h = cv.height; x.fillStyle = '#2f4a3e'; x.fillRect(0, 0, w, h); const r = K.rng(4); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; x.beginPath(); x.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, r() * 3, 0, TAU); x.fill(); }
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (st.mode === 'plan') { chalkFig(x, w * 0.3, h * 0.55, 1.25, st.fig || 0, '99');
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4, q = clamp((st.arrows || 0) * 4 - i); if (q <= 0) continue; const px = w * 0.3 + Math.cos(a) * 230, py = h * 0.55 + Math.sin(a) * 150; x.strokeStyle = '#f4f4ee'; x.lineWidth = 7; x.beginPath(); x.arc(px, py, 22, 0, TAU * q); x.stroke(); }
      const xk = st.x || 0; if (xk > 0) { x.strokeStyle = '#ff4a3a'; x.lineWidth = 26; const c0 = [w * 0.3 - 150, h * 0.2], c1 = [w * 0.3 + 150, h * 0.88], c2 = [w * 0.3 + 150, h * 0.2], c3 = [w * 0.3 - 150, h * 0.88];
        const q1 = clamp(xk * 2), q2 = clamp(xk * 2 - 1); x.beginPath(); x.moveTo(...c0); x.lineTo(lerp(c0[0], c1[0], q1), lerp(c0[1], c1[1], q1)); x.stroke(); if (q2 > 0) { x.beginPath(); x.moveTo(...c2); x.lineTo(lerp(c2[0], c3[0], q2), lerp(c2[1], c3[1], q2)); x.stroke(); } }
      const tk = st.text || 0; chalkText(x, 'NO BALL', w * 0.73, h * 0.3, 92, clamp(tk * 2.2), '#f4f4ee'); chalkText(x, '=', w * 0.73, h * 0.5, 100, clamp(tk * 2.2 - 1), '#ffe04a'); chalkText(x, 'NO POINTS', w * 0.73, h * 0.7, 92, clamp(tk * 2.2 - 1.2), '#ffe04a'); }
    else if (st.mode === 'lines') { const L = st.lines || []; const n = L.length; L.forEach((l, i) => { const size = l.size || 96, cy = h * (n === 1 ? 0.5 : 0.18 + 0.64 * i / Math.max(1, n - 1)); chalkText(x, l.t, w / 2, cy, size, l.k ?? 1, l.red ? '#ff6a4a' : l.yellow ? '#ffe04a' : '#f4f4ee');
        if (l.circle > 0) { x.save(); x.font = FONT(size); const tw = x.measureText(l.t).width; x.strokeStyle = '#ff4a3a'; x.lineWidth = 12; x.beginPath(); x.ellipse(w / 2, cy, tw / 2 + 50, size * 0.85, -0.05, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(l.circle)); x.stroke(); x.restore(); } }); }
    tex.needsUpdate = true; };
  g.userData.set = (st = {}) => { const kk = JSON.stringify(st, (k2, v) => (typeof v === 'number' ? Math.round(v * 60) / 60 : v)); if (kk === key) return; key = kk; draw(st); };
  g.userData.set({ mode: 'plan' }); g.userData.faceY = Y; noChk(g); return g; }

// ================================================================ ROOMS ==============================================
const LIGHT_ROOM = { tone: { lit: [1.62, 1.46, 1.2], shade: [0.6, 0.54, 0.66], lift: [0.03, 0.025, 0.035], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.38 }, head: [1, 0.95, 0.88],
  env: { hemi: ['#ffeccc', '#6a5a6a', 1.5], sun: ['#ffe6c0', 2.7], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#5a4a40', 20, 90], exp: 1.0 } };
export const LIGHTS = { arena: LIGHT_ARENA, modern: LIGHT_MODERN, room: LIGHT_ROOM };
function cityTex(T) { return cache(T, 'city50', () => canvasTex(T, 1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a2250'); g.addColorStop(0.6, '#3a3a7a'); g.addColorStop(1, '#c86a5a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = K.rng(8); for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(r() * w, r() * h * 0.4, 2, 2); }
  for (let i = 0; i < 18; i++) { const bw = 40 + r() * 70, bh = 120 + r() * 260, bx = i * 60 - 20; x.fillStyle = sh('#2a2a40', 0.8 + r() * 0.4); x.fillRect(bx, h - bh, bw, bh); for (let wy = h - bh + 12; wy < h - 10; wy += 22) for (let wx = bx + 8; wx < bx + bw - 8; wx += 16) if (r() < 0.55) { x.fillStyle = r() < 0.7 ? '#ffd870' : '#fff2c0'; x.fillRect(wx, wy, 7, 10); } }
  x.fillStyle = '#ffd23a'; x.font = FONT(30); x.fillText('BOWL', 820, h - 300); })); }
function calTex(T) { return cache(T, 'cal50', () => canvasTex(T, 256, 320, (x, w, h) => { x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8202c'; x.fillRect(0, 0, w, 70); x.fillStyle = '#ffffff'; x.font = FONT(38); x.textAlign = 'center'; x.fillText('NOV 1950', w / 2, 48); x.fillStyle = INK; x.font = FONT(20);
  for (let i = 0; i < 30; i++) { const c = (i + 3) % 7, rr = Math.floor((i + 3) / 7); x.fillText(String(i + 1), 24 + c * 34, 100 + rr * 44); } x.strokeStyle = '#c8202c'; x.lineWidth = 4; x.beginPath(); x.arc(24 + 3 * 34, 100 + 3 * 44 - 8, 17, 0, TAU); x.stroke(); })); }
export function office1950(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'office50'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const XL = -3.4, XR = 3.4, ZB = -2.6, ZF = 3.6, HC = 3.0;
  k.box(XR - XL + 6, 0.1, ZF - ZB + 6, M.wood, 0, -0.05, (ZB + ZF) / 2, { r: 0, cls: 'silhouette', uv: 1.5 });
  k.box(XR - XL + 6, 0.12, ZF - ZB + 8, M.plaster, 0, HC + 0.06, (ZB + ZF + 8) / 2, { r: 0 });
  const WX0 = -2.9, WX1 = -0.5, WY0 = 1.0, WY1 = 2.5;
  k.box(WX0 - XL, HC, 0.14, M.plaster, (XL + WX0) / 2, HC / 2, ZB - 0.07, { r: 0, cls: 'silhouette' }); k.box(XR - WX1, HC, 0.14, M.plaster, (WX1 + XR) / 2, HC / 2, ZB - 0.07, { r: 0, cls: 'silhouette' });
  k.box(WX1 - WX0, WY0, 0.14, M.plaster, (WX0 + WX1) / 2, WY0 / 2, ZB - 0.07, { r: 0 }); k.box(WX1 - WX0, HC - WY1, 0.14, M.plaster, (WX0 + WX1) / 2, (WY1 + HC) / 2, ZB - 0.07, { r: 0 });
  for (const sx of [XL, XR]) k.box(0.14, HC, ZF - ZB, M.plaster, sx + Math.sign(sx) * 0.07, HC / 2, (ZB + ZF) / 2, { r: 0, cls: 'silhouette' });
  k.box(XR - XL, 1.0, 0.04, M.panel, 0, 0.5, ZB + 0.02, { r: 0, uv: 1.2 }); k.box(XR - XL, 0.07, 0.07, M.woodD, 0, 1.02, ZB + 0.05, { r: 0.01 });
  for (const sx of [XL, XR]) { k.box(0.04, 1.0, ZF - ZB, M.panel, sx - Math.sign(sx) * 0.02, 0.5, (ZB + ZF) / 2, { r: 0, uv: 1.2 }); k.box(0.07, 0.07, ZF - ZB, M.woodD, sx - Math.sign(sx) * 0.05, 1.02, (ZB + ZF) / 2, { r: 0.01 }); }
  { const cx = (WX0 + WX1) / 2, cy = (WY0 + WY1) / 2, ww = WX1 - WX0, wh = WY1 - WY0; for (const [w, h, x, y] of [[ww + 0.16, 0.1, cx, WY0 - 0.02], [ww + 0.16, 0.1, cx, WY1 + 0.02], [0.1, wh, WX0 - 0.03, cy], [0.1, wh, WX1 + 0.03, cy], [0.05, wh, cx, cy], [ww, 0.05, cx, cy]]) k.box(w, h, 0.12, M.white, x, y, ZB - 0.02, { r: 0.01 });
    const vw = k.mesh(new T.PlaneGeometry(ww * 2.2, wh * 1.9), basic(T, '#ffffff', { map: cityTex(T) }), cx, cy, ZB - 2.0, { ink: 'none', cast: false, keep: true }); hidden(vw); skip.push(vw);
    for (const sx of [-1, 1]) k.box(0.4, wh + 0.5, 0.08, S({ color: '#2a5a8a', roughness: 0.9 }), cx + sx * (ww / 2 + 0.28), cy + 0.1, ZB + 0.1, { r: 0.04 }); }
  // wall chalkboard (right of the window) and a calendar, pennants, framed photo
  const board = chalkboard(T, { w: 1.9, h: 1.15 }); board.position.set(1.35, 1.75, ZB + 0.05); root.add(board); board.userData.set({ mode: 'lines', lines: [] });
  { const c = k.mesh(new T.PlaneGeometry(0.4, 0.5), S({ map: calTex(T), roughness: 0.8 }), XR - 0.04, 1.75, -1.2, { ink: 'none', rot: [0, -Math.PI / 2, 0], cast: false }); c.userData.noCheck = true; }
  for (let i = 0; i < 3; i++) { const s = new T.Shape(); s.moveTo(0, 0.14); s.lineTo(0.9, 0); s.lineTo(0, -0.14); s.closePath(); const pm = k.mesh(new T.ShapeGeometry(s), S({ color: ['#ff7a1a', '#1f4ab0', '#d8282a'][i], roughness: 0.7, side: T.DoubleSide }), XL + 0.03, 2.35 - i * 0.36, 0.4 + i * 0.25, { rot: [0, Math.PI / 2, 0], cast: false, ink: 'none' }); pm.userData.noCheck = true; }
  // desk (front faces +z), chair behind it
  const DZ = -0.9, DT = 0.78, DX = 0.2;
  k.box(1.9, 0.06, 0.9, M.woodD, DX, DT - 0.03, DZ, { r: 0.012 }); for (const sx of [-0.8, 0.8]) k.box(0.36, DT - 0.06, 0.82, M.wood, DX + sx, (DT - 0.06) / 2, DZ, { r: 0.01 });
  k.box(1.3, DT - 0.1, 0.03, M.woodD, DX, (DT - 0.1) / 2 + 0.04, DZ + 0.4, { r: 0.005 });
  k.box(0.9, 0.006, 0.55, S({ color: '#2a6a3a', roughness: 0.8 }), DX, DT + 0.003, DZ + 0.03, { r: 0, ink: 'none' });
  // adding machine
  { const am = k.group(DX - 0.62, DT, DZ - 0.05, 0.25); k.box(0.3, 0.12, 0.34, M.dark, 0, 0.06, 0, { p: am, r: 0.02 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.cyl(0.014, 0.014, 0.02, M.white, -0.08 + i * 0.05, 0.13, 0.02 + j * 0.035, { p: am, seg: 8 }); k.box(0.06, 0.08, 0.02, M.chrome, 0.14, 0.18, -0.05, { p: am, r: 0.005 });
    k.box(0.09, 0.22, 0.004, M.paper, -0.02, 0.2, -0.15, { p: am, r: 0, rot: [-0.3, 0, 0] }); }
  // lamp, phone, pencil cup, sheets
  { k.cyl(0.08, 0.1, 0.03, M.brass, DX + 0.75, DT + 0.015, DZ - 0.25, { seg: 16 }); k.cyl(0.012, 0.012, 0.4, M.brass, DX + 0.75, DT + 0.22, DZ - 0.25, { seg: 8 }); k.cyl(0.07, 0.15, 0.14, S({ color: '#2a7a4a', roughness: 0.4, side: T.DoubleSide }), DX + 0.75, DT + 0.44, DZ - 0.18, { seg: 16, open: true, rot: [0.4, 0, 0] });
    const lb = k.sph(0.05, GL(T, '#fff2cc', 2.4), DX + 0.75, DT + 0.4, DZ - 0.15, { cast: false }); lb.userData.noCheck = true;
    k.box(0.2, 0.07, 0.24, M.black, DX + 0.55, DT + 0.035, DZ + 0.15, { r: 0.02 }); k.box(0.24, 0.05, 0.06, M.black, DX + 0.55, DT + 0.1, DZ + 0.15, { r: 0.02 });
    k.cyl(0.04, 0.035, 0.1, M.brass, DX - 0.3, DT + 0.05, DZ - 0.3, { seg: 12 }); for (let i = 0; i < 4; i++) k.cyl(0.004, 0.004, 0.16, M.yellow, DX - 0.31 + i * 0.01, DT + 0.12, DZ - 0.3, { seg: 5, rot: [0.1 * (i - 1.5), 0, 0.12 * (i - 1.5)] });
    for (let i = 0; i < 4; i++) k.box(0.22, 0.004, 0.3, M.paper, DX - 0.05 + i * 0.05, DT + 0.004 + i * 0.003, DZ - 0.12, { r: 0, rot: [0, 0.2 - i * 0.15, 0], ink: 'none' }); }
  // chair (seat 0.48) behind the desk
  const SEAT = 0.48, CZ = DZ - 0.75;
  { const c = k.group(DX, 0, CZ, 0); k.box(0.52, 0.08, 0.5, S({ color: '#6a2a1e', roughness: 0.4 }), 0, SEAT - 0.04, 0, { p: c, r: 0.03 }); k.box(0.52, 0.6, 0.08, S({ color: '#6a2a1e', roughness: 0.4 }), 0, SEAT + 0.32, -0.24, { p: c, r: 0.03 }); k.cyl(0.03, 0.03, SEAT - 0.08, M.chrome, 0, (SEAT - 0.08) / 2, 0, { p: c, seg: 8 }); k.cyl(0.25, 0.25, 0.04, M.dark, 0, 0.02, 0, { p: c, seg: 5 }); }
  // bookshelf on the left wall with bowling trophies and pins
  { const bx = XL + 0.22, bz = 1.0; k.box(0.4, 2.0, 1.4, M.woodD, bx, 1.0, bz, { r: 0.01 }); for (let i = 0; i < 4; i++) k.box(0.42, 0.04, 1.42, M.wood, bx + 0.02, 0.4 + i * 0.5, bz, { r: 0.005 });
    const r = K.rng(9); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { if (i === 3 && j > 3) continue; const hh = 0.28 + r() * 0.1; k.box(0.2, hh, 0.07, S({ color: ['#7a2a22', '#1f3a6a', '#2a5a3a', '#c8a050'][(i + j) % 4], roughness: 0.6 }), bx + 0.05, 0.42 + i * 0.5 + hh / 2, bz - 0.55 + j * 0.09, { r: 0.005 }); }
    for (let j = 0; j < 3; j++) { k.cyl(0.04, 0.07, 0.04, M.brass, bx + 0.05, 1.94 + 0.02, bz + 0.25 + j * 0.2, { seg: 12 }); k.lathe([[0, 0], [0.04, 0.0], [0.05, 0.05], [0.035, 0.12], [0.02, 0.15], [0.03, 0.2], [0, 0.22]], M.white, bx + 0.05, 1.96, bz - 0.35 + j * 0.12, { seg: 12 }); } }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { desk: V(DX, DT, DZ), seat: V(DX, SEAT, CZ + 0.05), stand: V(DX, 0, CZ), front: V(DX, 0, DZ + 0.9), board: V(1.35, 1.75, ZB + 0.06), boardStand: V(0.15, 0, ZB + 0.55), window: V((WX0 + WX1) / 2, (WY0 + WY1) / 2, ZB), sheet: V(DX + 0.05, DT + 0.01, DZ + 0.12) };
  root.userData = Object.assign(root.userData, { indoor: true, light: JSON.parse(JSON.stringify(LIGHT_ROOM)), sunDir: new T.Vector3(-0.4, 0.85, 0.5).normalize(), lamps, skipTone: skip, fog: LIGHT_ROOM.env.fog, noClouds: true, marks, board, kind: 'office1950', update() {} });
  return root; }
export function locker1950(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'locker50'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const XL = -4, XR = 4, ZB = -3, ZF = 4, HC = 3.0;
  k.box(XR - XL + 6, 0.1, ZF - ZB + 6, M.floor, 0, -0.05, (ZB + ZF) / 2, { r: 0, cls: 'silhouette' });
  { const c = k.mesh(new T.PlaneGeometry(7.8, 6.8), S({ color: '#8a6a5a', roughness: 0.9 }), 0, 0.004, 0.5, { rot: [-Math.PI / 2, 0, 0], ink: 'none', cast: false }); c.userData.noCheck = true; }
  k.box(XR - XL + 6, 0.12, ZF - ZB + 8, M.plaster, 0, HC + 0.06, (ZB + ZF + 8) / 2, { r: 0 });
  k.box(XR - XL, HC, 0.14, M.greenW, 0, HC / 2, ZB - 0.07, { r: 0, cls: 'silhouette' }); for (const sx of [XL, XR]) k.box(0.14, HC, ZF - ZB, M.greenW, sx + Math.sign(sx) * 0.07, HC / 2, (ZB + ZF) / 2, { r: 0, cls: 'silhouette' });
  k.box(XR - XL, 1.2, 0.03, M.cream, 0, 0.6, ZB + 0.02, { r: 0 });
  // lockers along the back wall with red jerseys hanging on hooks between them
  for (let i = 0; i < 12; i++) { const x = XL + 0.45 + i * 0.6; if (Math.abs(x) < 1.3) continue; k.box(0.56, 1.9, 0.45, i % 2 ? M.locker : M.lockerD, x, 0.95, ZB + 0.25, { r: 0.01 }); for (let j = 0; j < 3; j++) k.box(0.3, 0.02, 0.01, M.dark, x, 1.6 + j * 0.05, ZB + 0.48, { r: 0, ink: 'none' }); k.box(0.04, 0.12, 0.02, M.chrome, x + 0.2, 1.05, ZB + 0.48, { r: 0.005 }); }
  // the wheeled chalkboard (centre) faces +z
  const board = chalkboard(T, { w: 1.8, h: 1.15, stand: true }); board.position.set(0, 0, ZB + 1.0); root.add(board);
  // benches (seat 0.45) facing the board
  for (const bz of [0.9, 2.1]) { k.box(4.6, 0.06, 0.36, M.woodL, 0, 0.42, bz, { r: 0.01 }); for (const sx of [-2, 0, 2]) k.box(0.06, 0.4, 0.3, M.woodD, sx, 0.2, bz, { r: 0.01 }); }
  // side wall hooks with red jerseys and towels, a bulb row, a calendar, a sign
  for (let i = 0; i < 6; i++) { const z = -1.8 + i * 0.9; k.box(0.05, 0.05, 0.05, M.chrome, XL + 0.05, 1.7, z, { r: 0.01 }); const s = new T.Shape(); s.moveTo(-0.22, 0); s.lineTo(0.22, 0); s.lineTo(0.2, -0.6); s.lineTo(-0.2, -0.6); s.closePath(); const j = k.mesh(new T.ShapeGeometry(s), S({ color: i % 3 === 2 ? '#f6f4ee' : '#d8282a', roughness: 0.8, side: T.DoubleSide }), XL + 0.09, 1.72, z, { rot: [0, Math.PI / 2, 0], cast: false, ink: 'none' }); j.userData.noCheck = true; }
  { const c = k.mesh(new T.PlaneGeometry(0.4, 0.5), S({ map: calTex(T), roughness: 0.8 }), XR - 0.04, 1.75, 0, { ink: 'none', rot: [0, -Math.PI / 2, 0], cast: false }); c.userData.noCheck = true;
    const sg = k.mesh(new T.PlaneGeometry(1.6, 0.36), S({ map: textTex(T, 'VISITORS', { bg: '#d8282a', ink: '#ffffff', fs: 110 }), roughness: 0.6 }), 0, 2.6, ZB + 0.01, { ink: 'none', cast: false }); sg.userData.noCheck = true; }
  for (const x of [-2.4, 0, 2.4]) { k.cyl(0.01, 0.01, 0.4, M.black, x, HC - 0.2, 0.6, { seg: 4, cast: false }); const b = k.sph(0.09, GL(T, '#fff2cc', 2.6), x, HC - 0.45, 0.6, { cast: false }); b.userData.noCheck = true; }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { board: V(0, 1.25, ZB + 1.01), coach: V(1.25, 0, ZB + 1.25), bench: [-1.6, -0.8, 0.0, 0.8, 1.6].map(x => V(x, 0.45, 0.9)), bench2: [-1.6, -0.8, 0.0, 0.8, 1.6].map(x => V(x, 0.45, 2.1)), floor: V(0, 0, 0.5) };
  root.userData = Object.assign(root.userData, { indoor: true, light: JSON.parse(JSON.stringify(LIGHT_ROOM)), sunDir: new T.Vector3(0.4, 0.85, 0.5).normalize(), lamps, skipTone: skip, fog: LIGHT_ROOM.env.fog, noClouds: true, marks, board, kind: 'locker1950', update() {} });
  return root; }
function marqueeTex(T) { return cache(T, 'marq', () => canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#fff4d8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8282a'; x.font = FONT(64); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TONIGHT', w / 2, 58); x.fillStyle = INK; x.font = FONT(78); x.fillText('FT WAYNE vs MINNEAPOLIS', w / 2, 168, w - 60); })); }
export async function street1950(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'street50'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [];
  // street along x; the auditorium on the -z side; sidewalk z -6..-3; road z -3..5
  k.box(160, 0.1, 60, M.road, 0, -0.05, 0, { r: 0, cls: 'silhouette' }).userData.noCheck = true;
  k.box(160, 0.16, 4, M.stone, 0, 0.08, -5, { r: 0.01, cls: 'silhouette' }); k.box(160, 0.16, 4, M.stone, 0, 0.08, 7, { r: 0.01, cls: 'silhouette' });
  for (const z of [-3.02, 5.02]) { const sn = k.box(160, 0.06, 0.5, M.snow, 0, 0.19, z + (z < 0 ? -0.3 : 0.3), { r: 0.03, cast: false }); sn.name = 'snow'; }
  // the auditorium: brick, a stone base, tall windows, columns, a marquee with bulbs over the doors
  { const F = -7.0; k.box(44, 14, 1.0, M.brick, 0, 7, F - 0.5, { r: 0, cls: 'silhouette', uv: 0.4 }); k.box(44, 1.6, 1.2, M.stone, 0, 0.8, F - 0.4, { r: 0.01 }); k.box(44.6, 1.0, 1.6, M.stone, 0, 14.2, F - 0.4, { r: 0.02 });
    for (let i = -5; i <= 5; i++) { if (Math.abs(i) <= 1) continue; const x = i * 3.6; k.box(1.6, 4.2, 0.1, S({ color: '#ffe0a0', emissive: '#ffcf70', emissiveIntensity: 0.6, roughness: 0.4 }), x, 8.2, F + 0.02, { r: 0, ink: 'none' }); k.box(1.8, 0.2, 0.3, M.stone, x, 6.0, F + 0.1, { r: 0.01 }); }
    for (const x of [-5.4, -1.8, 1.8, 5.4]) k.cyl(0.4, 0.45, 9.6, M.stone, x, 5.6, F + 0.5, { seg: 16 });
    const ws = k.mesh(new T.PlaneGeometry(14, 1.6), S({ map: textTex(T, 'AUDITORIUM', { bg: '#d8ccb4', ink: '#5a3a2a', fs: 120 }), roughness: 0.8 }), 0, 12.4, F + 0.01, { ink: 'none', cast: false }); ws.userData.noCheck = true;
    for (const x of [-3.6, 0, 3.6]) { k.box(2.4, 3.0, 0.1, S({ color: '#4a2a1a', roughness: 0.5 }), x, 1.5, F + 0.02, { r: 0 }); k.box(1.0, 2.6, 0.05, S({ color: '#ffe4a8', emissive: '#ffc860', emissiveIntensity: 0.8 }), x - 0.6, 1.4, F + 0.08, { r: 0, ink: 'none' }); k.box(1.0, 2.6, 0.05, S({ color: '#ffe4a8', emissive: '#ffc860', emissiveIntensity: 0.8 }), x + 0.6, 1.4, F + 0.08, { r: 0, ink: 'none' }); }
    const mq = k.group(0, 3.8, F + 1.4, 0); k.box(11, 1.4, 2.4, M.white, 0, 0, 0, { p: mq, r: 0.04 }); const mf = k.mesh(new T.PlaneGeometry(10.2, 1.2), S({ map: marqueeTex(T), emissive: '#ffffff', emissiveMap: marqueeTex(T), emissiveIntensity: 0.55, roughness: 0.5 }), 0, 0, 1.22, { p: mq, ink: 'none', cast: false }); mf.userData.noCheck = true;
    for (let i = 0; i < 26; i++) { const b = k.sph(0.07, GL(T, '#fff0b0', 2.8), -5.2 + i * 0.416, 0.76, 1.22, { p: mq, cast: false }); b.userData.noCheck = true; const b2 = k.sph(0.07, GL(T, '#fff0b0', 2.8), -5.2 + i * 0.416, -0.76, 1.22, { p: mq, cast: false }); b2.userData.noCheck = true; }
    const sn2 = k.box(11.2, 0.12, 2.5, M.snow, 0, 0.74, 0, { p: mq, r: 0.05, cast: false }); sn2.name = 'snow'; }
  // neighbours, lamps, parked car, the bus
  const loads = []; const put = async (name, x, z, ry, o2 = {}) => { try { const m = await A.loadModel(name, { fallback: false, ...o2 }); if (m) { m.position.set(x, 0, z); m.rotation.y = ry; root.add(m); keepAll(m); noChk(m); return m; } } catch (e) { /* missing model */ } return null; };
  await put('brownstone_row_shop', -38, -16, 0); await put('brownstone_row', 38, -16, 0); await put('tenement_shops', 6, 22, Math.PI);
  for (const x of [-14, -6, 18]) await put('street_lamp_old', x, -3.6, Math.PI / 2);
  await put('car_1938', -16, -2.0, 0); await put('sedan_green', 20, 4.2, Math.PI);
  const bus = await put('city_bus_1940s', 0, -1.6, 0);
  const busG = new T.Group(); root.add(busG); if (bus) { root.remove(bus); bus.position.set(0, 0, 0); busG.add(bus); } else { const kb = makeKit(T, busG); kb.box(8.1, 2.5, 2.6, S({ color: '#2a7a4a', roughness: 0.4 }), 0, 1.45, 0, { r: 0.3 }); for (let i = 0; i < 6; i++) kb.box(0.9, 0.7, 2.62, S({ color: '#bfe0f0', roughness: 0.1 }), -3 + i * 1.2, 1.9, 0, { r: 0.02 }); }
  busG.userData.keep = true; noChk(busG);
  // falling snow
  const N = 600, geo = new T.BufferGeometry(), pos = new Float32Array(N * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const snow = new T.Points(geo, new T.PointsMaterial({ color: '#ffffff', size: 0.09, transparent: true, opacity: 0.9, depthWrite: false })); snow.frustumCulled = false; hidden(snow); root.add(snow); skip.push(snow);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const BUS_STOP = V(1.0, 0, -1.6);
  const marks = { busStop: BUS_STOP, door: V(BUS_STOP.x + 3.2, 0, -3.6), doors: V(0, 0.16, -6.6), walk: V(4, 0.16, -4.6) };
  root.userData = Object.assign(root.userData, { indoor: false, fog: ['#c8a8a8', 30, 200], marks, skipTone: skip, bus: busG, kind: 'street1950',
    update(t, s = {}) { const bk = typeof s.bus === 'function' ? s.bus(t) : (s.bus ?? 1), e = 1 - Math.pow(1 - clamp(bk), 3); busG.position.set(lerp(-40, BUS_STOP.x, e), 0, BUS_STOP.z); busG.updateMatrixWorld(true);
      const cam = root.userData.cam, c = cam ? root.worldToLocal(cam.position.clone()) : V(0, 2, 10); for (let i = 0; i < N; i++) { const fx = hash(i, 1), fz = hash(i, 2), fy = hash(i, 3), sp = 0.6 + hash(i, 4) * 0.5;
        const y = 12 - ((fy * 12 + t * sp) % 12); pos[i * 3] = c.x - 12 + fx * 24 + 0.3 * Math.sin(t + i); pos[i * 3 + 1] = y; pos[i * 3 + 2] = c.z - 16 + fz * 18; } geo.attributes.position.needsUpdate = true; } });
  return root; }

// ================================================================ CAST ===============================================
const HAIR = ['#3a2416', '#c8944a', '#1a1214', '#6a3a1e', '#e8c060', '#2a1a12', '#8a5a2a'];
const NUMS = { LAK: [99, 12, 17, 4, 15, 8], PIS: [10, 6, 14, 18, 5, 11] };
export const mikanSpec = (o = {}) => ({ bean: true, seed: 701, hat: 'none', hair: '#2a1a12', hairStyle: 'side', glasses: true, wide: 0.92, brows: 'thick', costume: { base: TEAMS.LAK.base, trousers: TEAMS.LAK.shorts, seed: 701 }, legC: '#e8d8c8', shoe: '#f4f2ec', _ct: { role: 'player', team: 'LAK', num: 99, scale: MIKAN_SCALE }, ...o });
export const lakerSpec = (i = 0, o = {}) => ({ bean: true, seed: 710 + i, hat: 'none', hair: HAIR[(i + 1) % HAIR.length], hairStyle: 'side', tache: i % 4 === 2, tacheC: HAIR[(i + 1) % HAIR.length], costume: { base: TEAMS.LAK.base, trousers: TEAMS.LAK.shorts, seed: 710 + i }, legC: '#e8d8c8', shoe: '#f4f2ec', _ct: { role: 'player', team: 'LAK', num: NUMS.LAK[1 + (i % 5)], scale: 1.04 }, ...o });
export const pistonSpec = (i = 0, o = {}) => ({ bean: true, seed: 720 + i, hat: 'none', hair: HAIR[(i + 3) % HAIR.length], hairStyle: 'side', tache: i % 4 === 3, tacheC: HAIR[(i + 3) % HAIR.length], brows: i === 0 ? 'thick' : undefined, wide: i === 0 ? 1.04 : 1, costume: { base: TEAMS.PIS.base, trousers: TEAMS.PIS.shorts, seed: 720 + i }, legC: '#e8d8c8', shoe: '#f4f2ec', _ct: { role: 'player', team: 'PIS', num: NUMS.PIS[i % 6], scale: 0.95 }, ...o });
export const foustSpec = (o = {}) => pistonSpec(2, { seed: 729, hair: '#6a3a1e', wide: 1.08, _ct: { role: 'player', team: 'PIS', num: 14, scale: 1.08 }, ...o });
export const coachSpec = (o = {}) => ({ bean: true, seed: 731, hat: 'homburg', hatC: '#6a4a32', hair: '#5a4a3a', hairStyle: 'side', tache: true, tacheC: '#4a3a2a', wide: 1.1, brows: 'thick', costume: { base: '#f4f2ec', coat: '#6a4a32', collar: '#ffffff', cravat: '#d8282a', buttons: '#2a1a12', trousers: '#5a3e2a', seed: 731 }, sleeve: '#6a4a32', legC: '#5a3e2a', shoe: '#2a1a14', _ct: { role: 'coach' }, ...o });
export const refSpec = (o = {}) => ({ bean: true, seed: 732, hat: 'none', hair: '#3a2a22', hairStyle: 'side', costume: { base: '#f6f4ee', vstripes: '#17121c', trousers: '#22222a', seed: 732 }, sleeve: '#f6f4ee', legC: '#22222a', shoe: '#1a1414', _ct: { role: 'ref' }, ...o });
export const biasoneSpec = (o = {}) => ({ bean: true, seed: 733, hat: 'none', hair: '#1a1214', hairStyle: 'side', wide: 1.06, brows: 'thick', costume: { base: '#f4f2ec', coat: '#6a6e7a', collar: '#ffffff', cravat: '#2a4ab0', buttons: '#1a1a20', trousers: '#5a5e6a', seed: 733 }, sleeve: '#6a6e7a', legC: '#5a5e6a', shoe: '#1a1414', _ct: { role: 'owner' }, ...o });
const FANSP = [['fedora', '#5a5a66', '#3a3a48'], ['homburg', '#3a2a22', '#6a4a3a'], ['flatcap', '#8a7a5a', '#4a5a3a'], ['fedora', '#8a6a4a', '#2a3a5a'], ['bowler', '#2a2a30', '#7a4a32'], ['flatcap', '#3a3a44', '#c8a050']];
export const fanSpec = (i = 0, o = {}) => { const [hat, hatC, coat] = FANSP[i % FANSP.length]; return { bean: true, seed: 740 + i, hat, hatC, hair: HAIR[i % HAIR.length], hairStyle: 'side', tache: i % 3 === 1, tacheC: HAIR[i % HAIR.length], costume: { base: '#f4f2ec', coat, collar: '#ffffff', cravat: ['#c8202c', '#1f3f8a', '#2a7a3a'][i % 3], buttons: '#1a1a20', trousers: coat, seed: 740 + i }, sleeve: coat, legC: '#3a3a44', shoe: '#1a1414', _ct: { role: 'fan' }, ...o }; };

function torsoOf(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
// paint a tank top on the torso canvas (front = u 0.5): trim at the neck and armholes, a crest, the number on the back, stripe on the shorts
export function jersey(T, c, team = 'LAK', o = {}) { const tm = torsoOf(c); if (!tm) return c; const Tm = typeof team === 'string' ? TEAMS[team] : team, cv = tm.material.map.image, x = cv.getContext('2d'), S2 = cv.width;
  // neckline: a scoop of skin-ish lining at the front top and the armhole trim at the sides
  x.fillStyle = Tm.trim; x.beginPath(); x.ellipse(S2 / 2, 0, 92, 70, 0, 0, Math.PI); x.fill(); x.fillStyle = '#e8d8c8'; x.beginPath(); x.ellipse(S2 / 2, 0, 76, 54, 0, 0, Math.PI); x.fill();
  x.fillStyle = Tm.trim; x.beginPath(); x.ellipse(0, 0, 72, 54, 0, 0, Math.PI); x.fill(); x.beginPath(); x.ellipse(S2, 0, 72, 54, 0, 0, Math.PI); x.fill();
  for (const u of [S2 * 0.25, S2 * 0.75]) { x.fillStyle = Tm.trim; x.fillRect(u - 34, 0, 68, 40); x.fillStyle = Tm.base; x.fillRect(u - 24, 0, 48, 30); }
  // shorts band (y 420..): a side stripe and a waistband
  x.fillStyle = Tm.trim; x.fillRect(0, 414, S2, 14); for (const u of [S2 * 0.25, S2 * 0.75]) x.fillRect(u - 9, 428, 18, S2 - 428);
  // crest
  x.save(); x.translate(S2 / 2, 205); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = FONT(Tm.crest.length > 1 ? 104 : 128); x.lineWidth = 14; x.strokeStyle = INK; x.strokeText(Tm.crest, 0, 0); x.fillStyle = Tm.ink; x.fillText(Tm.crest, 0, 0);
  if (o.num != null) { x.font = FONT(64); x.lineWidth = 10; x.strokeText(String(o.num), 0, 100); x.fillText(String(o.num), 0, 100); } x.restore();
  if (o.num != null) { x.save(); x.font = FONT(150); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = INK; x.fillStyle = Tm.ink; for (const u of [0.0, 1.0]) { x.strokeText(String(o.num), u * S2, 250, 230); x.fillText(String(o.num), u * S2, 250, 230); } x.restore(); }
  x.fillStyle = 'rgba(20,20,40,.08)'; for (let u = 0; u < S2; u += 16) x.fillRect(u, 0, 2, 410);
  tm.material.map.needsUpdate = true; return c; }
export function kit(T, c, o = {}) { mats(T); const ct = { ...(c.spec._ct || {}), ...o }; c.userData = c.userData || {}; c.userData.ct = ct;
  if (ct.role === 'player') jersey(T, c, ct.team || 'LAK', { num: ct.num });
  const flatM = (col, e = 0.75) => { const cc = new T.Color(col); return new T.MeshToonMaterial({ color: cc.clone().multiplyScalar(0.45), emissive: cc.clone().multiplyScalar(e) }); };
  // white high-top canvas sneakers with a dark sole (players); a whistle on a cord (ref)
  if (ct.role === 'player') for (const l of c.legs) { const g = new T.Group(); const top = new T.Mesh(new T.CylinderGeometry(0.045, 0.05, 0.09, 12), flatM('#f6f4ee', 0.85)); top.position.set(0, 0.06, -0.005); const sole = new T.Mesh(new T.BoxGeometry(0.09, 0.02, 0.15), flatM('#3a2a22', 0.5)); sole.position.set(0, -0.012, 0.01);
    for (const m of [top, sole]) { m.castShadow = false; m.userData.noCheck = true; g.add(m); } l.shoe.add(g); }
  if (ct.role === 'ref') { const w = whistle(T); w.position.set(0.0, 1.18, 0.2); c.body.add(w); const cord = new T.Mesh(new T.TorusGeometry(0.1, 0.004, 4, 20, Math.PI), flatM('#1a1a1a', 0.3)); cord.position.set(0, 1.26, 0.17); cord.rotation.set(0, 0, Math.PI); cord.userData.noCheck = true; c.body.add(cord); c.userData.whistle = w; }
  if (ct.scale) c.root.scale.setScalar(ct.scale);
  const orig = c.pose.bind(c);
  c.pose = (name, t = 0, oo = {}) => { const d = oo.crouch || 0; let o2 = oo;
    if (d) { const fl = oo.fl || [-0.12, 0.05, 0.02], fr = oo.fr || [0.12, 0.05, 0.02]; o2 = { ...oo, fl: [fl[0], fl[1] + d, fl[2]], fr: [fr[0], fr[1] + d, fr[2]] }; }
    orig(name, t, o2); if (d) c.body.position.y -= d; if (oo.lean) c.body.rotation.x += oo.lean; if (oo.tilt) c.body.rotation.z += oo.tilt; if (oo.twist) c.body.rotation.y += oo.twist; };
  return c; }

// ---- poses (place() options) ----
export function holdPose(t, o = {}) { const k = o.k ?? 1, sd = o.side ?? 0, br = 0.012 * Math.sin(t * 2.1 + (o.ph || 0)), cy = 1.04 + br, cx = 0.17 * sd, cz = 0.3 - 0.06 * k - 0.04 * Math.abs(sd);
  return { still: true, k2cam: o.k2cam ?? 0.7, hl: [cx - 0.14, cy, cz], hr: [cx + 0.14, cy + 0.01, cz], fl: [-0.15, 0.05, 0.02], fr: [0.15, 0.05, -0.02], crouch: o.crouch ?? 0.06, lean: o.lean ?? 0.08, twist: o.twist ?? 0 }; }
export function dribblePose(t, o = {}) { const rate = o.rate ?? 2.2, a = (t * rate + (o.ph || 0)) % 1, down = Math.sin(a * Math.PI);
  return { hr: [0.3, 0.86 - 0.14 * down, 0.4], hl: [-0.34, 0.98, 0.25], crouch: o.crouch ?? 0.1, lean: o.lean ?? 0.18, _a: a }; }
export function dribbleBall(c, t, o = {}) { const rate = o.rate ?? 2.2, a = (t * rate + (o.ph || 0)) % 1; const hand = c.root.localToWorld(new c.root.position.constructor(0.3, 0.68, 0.46));
  const floorY = c.root.position.y + 0.12; return hand.setY(floorY + (hand.y - floorY) * Math.abs(Math.cos(a * Math.PI))); }
export function shootPose(k, o = {}) { const ld = sstep(0, 0.45, k), rel = sstep(0.45, 0.6, k), ff = sstep(0.6, 1, k);
  if (o.hook) return { still: true, hr: [lerp(0.3, 0.62, ld) - 0.3 * rel, lerp(1.1, 2.05, ld) + 0.1 * rel, lerp(0.2, 0.0, ld) + 0.1 * rel], hl: [-0.36, lerp(1.0, 1.3, ld), 0.35], lean: -0.06 * ld, tilt: -0.18 * ld, k2cam: o.k2cam ?? 0.6 };
  return { still: true, hl: [-0.12, lerp(1.04, 1.86, ld) + 0.08 * rel, lerp(0.3, 0.2, ld) + 0.18 * rel], hr: [0.12, lerp(1.05, 1.88, ld) + 0.1 * rel, lerp(0.3, 0.22, ld) + 0.24 * rel + 0.06 * ff], crouch: 0.16 * (1 - ld) * (1 - rel), lean: -0.05 * ld, k2cam: o.k2cam ?? 0.6 }; }
export function passPose(k) { const p = Math.sin(clamp(k) * Math.PI); return { still: true, hl: [-0.12, 1.06, 0.3 + 0.32 * p], hr: [0.12, 1.07, 0.3 + 0.32 * p], lean: 0.12 * p, crouch: 0.06 }; }
export function guardPose(t, o = {}) { const s = Math.sin(t * (o.rate ?? 3) + (o.ph || 0)), k = o.k ?? 1;
  return { still: true, hl: [-0.62, 1.32 + 0.06 * s * k, 0.22], hr: [0.62, 1.32 - 0.06 * s * k, 0.22], fl: [-0.24 + 0.04 * s * k, 0.05, 0.05], fr: [0.24 + 0.04 * s * k, 0.05, -0.05], crouch: o.crouch ?? 0.16, lean: 0.12, k2cam: o.k2cam ?? 0.6 }; }
export function waveArms(t, o = {}) { const r = o.rate ?? 5, k = o.k ?? 1, a = Math.sin(t * r + (o.ph || 0)), b = Math.sin(t * r + (o.ph || 0) + 2.2);
  return { still: true, hl: [-0.56 - 0.12 * a * k, 2.08 + 0.16 * a * k, 0.2], hr: [0.56 + 0.12 * b * k, 2.08 + 0.16 * b * k, 0.2], fl: [-0.2, 0.05, 0.05], fr: [0.2, 0.05, -0.04], crouch: o.crouch ?? 0.06, lean: o.lean ?? 0.06, k2cam: o.k2cam ?? 0.6 }; }
export function ballAt(c, o = {}) { const a = c.handWorld('l'), b = c.handWorld('r'), m = a.clone().lerp(b, 0.5); const f = new a.constructor(0, 0, 1).applyQuaternion(c.root.quaternion); return m.addScaledVector(f, (o.fwd ?? 0.03) * c.root.scale.x); }

// ================================================================ HOOK ===============================================
// frame 1: along -x from the +x side of the -x half: the holder at the top of the -x key, Mikan looming camera-left of him
export const HOOK_CAM = { tg: [-7.8, 1.5, -0.2], w: 2.9, yaw: 80, elev: -3.5, fov: 34 };
export const HOOK_LUNGE = 0.28;
export function hookCam(G, tl) { const Vc = G.position.constructor, k = clamp(tl / 3.0, -1, 1);
  return { tg: G.localToWorld(new Vc(HOOK_CAM.tg[0] - 0.05 * k, HOOK_CAM.tg[1] - 0.05 * k, HOOK_CAM.tg[2] + 0.1 * k)), w: HOOK_CAM.w - 0.45 * k, yaw: HOOK_CAM.yaw + 9 * k, elev: HOOK_CAM.elev + 0.5 * k, fov: HOOK_CAM.fov }; }
export const HOOK_POS = { holder: [-7.5, 0, 0.35], mikan: [-8.25, 0, -0.95], mate: [-11.8, 0, 1.6], guard: [-11.3, 0, 2.3], ref: [-11.2, 0, -3.6] };
export function hookStage(tl, ctx) { const { G, holder: H, mikan: Mk, ball, cam } = ctx, Vc = G.position.constructor, W = (a) => G.localToWorld(new Vc(a[0], a[1], a[2]));
  const ph = W(HOOK_POS.holder), pm0 = W(HOOK_POS.mikan), yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  // Mikan lunges in at once (frame 1 already moving), swipes low at HOOK_LUNGE, straightens and waves his arms from ~0.7
  const lun = sstep(0.0, HOOK_LUNGE, tl) * (1 - sstep(HOOK_LUNGE + 0.12, 0.72, tl)), before = tl < HOOK_LUNGE;
  const pm = pm0.clone().lerp(ph, 0.14 * lun);
  const ry = yawTo(pm, ph);
  // arms up looming (waving) whenever he is not swiping; the swipe pulls both hands down and forward at the ball
  const mo = waveArms(tl, { k: 1, rate: 5.2, k2cam: 0.75 });
  { const hl0 = mo.hl, hr0 = mo.hr; mo.hl = [lerp(hl0[0], -0.05, lun), lerp(hl0[1], 1.0, lun), lerp(hl0[2], 0.68, lun)]; mo.hr = [lerp(hr0[0], 0.28, lun), lerp(hr0[1], 1.04, lun), lerp(hr0[2], 0.7, lun)];
    mo.lean = 0.24 * lun + 0.04; mo.crouch = 0.07 * lun + 0.03; mo.fr = [0.17, 0.05, 0.04 + 0.16 * lun]; mo.fl = [-0.18, 0.05, -0.08]; }
  Mk.place(cam, pm, ry, 'idle', [[-9, 'angry'], [0.75, 'focus']], tl, mo);
  // the holder: pivots away from Mikan as he lunges (turns his shoulder, swings the ball to the far hip), then clamps it, stubborn
  const piv = sstep(0.0, 0.42, tl), back = sstep(0.9, 1.5, tl) * 0.35;
  const hry = yawTo(ph, cam.position) * 0.0 + Math.atan2(1, -0.3) + lerp(0, 0.55, piv) - back * 0.6;
  H.place(cam, ph, hry, 'idle', [[-9, 'focus'], [0.5, 'smug']], tl, holdPose(tl, { k: 1, side: lerp(0, 0.9, piv) * (1 - back * 2), crouch: 0.05 + 0.1 * piv * (1 - back), lean: 0.1, twist: 0.3 * piv * (1 - back * 2), k2cam: 0.75 }));
  const bp = ballAt(H, { fwd: 0.02 }); ball.userData.fly(bp, null, 0.2 * piv);
  if (ctx.mate) ctx.mate.place(cam, W(HOOK_POS.mate), yawTo(W(HOOK_POS.mate), ph), 'idle', 'bored', tl, { still: true, k2cam: 0.6, hl: [-0.2, 0.98, 0.12], hr: [0.2, 0.98, 0.12], fl: [-0.12, 0.05, 0.0], fr: [0.14, 0.05, 0.02] });
  if (ctx.guard) ctx.guard.place(cam, W(HOOK_POS.guard), yawTo(W(HOOK_POS.guard), W(HOOK_POS.mate)), 'idle', 'angry', tl, guardPose(tl, { k: 0.6, crouch: 0.12 }));
  if (ctx.ref) ctx.ref.place(cam, W(HOOK_POS.ref), yawTo(W(HOOK_POS.ref), ph), 'idle', 'sceptical', tl, { still: true, k2cam: 0.6, hl: [-0.28, 1.0, -0.05], hr: [0.28, 1.0, -0.05] });
  return { ball: bp }; }
