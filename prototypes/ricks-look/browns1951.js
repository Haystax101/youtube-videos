// READY: ballpark1951 office1951 strikeZone baseball bat cake eddieSpec veeckSpec pitcherSpec catcherSpec umpSpec (also: eddieSuitSpec batterSpec fanSpec kit zoneOf HOOK_CAM hookCam hookStage pitchPose holdBat basePath ruleBook contract pen bulb label)
// 1951 St. Louis baseball sets, props and cast for the Ricks look (ep 046 "the shortest player in baseball history", part A).
// No real team logos: the home side wears a Browns-STYLE white kit with brown and orange trim and an INVENTED "SL" crest; the
// visitors a Detroit-STYLE grey road kit with an invented "D". Scoreboard and dugout signs use city names only. Built on
// ballpark1938.js (field, grandstand, crowd cards, outfield fence, dugout) with the same kit (painted canvas textures with relief,
// bevelled shapes with ink normals, MeshStandard materials that tone.js wraps). 1 unit = 1 m, y up. Every update is a pure
// function of its arguments (frames render out of order).
//
//   import * as SB from '../../prototypes/ricks-look/browns1951.js';
// ---- SETS (Groups for X.addSet; set G.userData.cam = the page camera once: crowd cards turn to it and are culled near it) ----
//   SB.ballpark1951(T, o)  OUTDOOR (env 'day'): BP.ballpark's field (HOME PLATE at the origin, the mound top (0, 0.25, -18.4),
//     1B (19.4, 0, -19.4), fair territory toward -z, the grandstand wrapping behind home), restyled for 1951: red-white-blue
//     bunting along the stand front, extra flags, a new centre-field scoreboard face (city names, inning runs, BALL / STRIKE /
//     OUT lamps, a message line), ST. LOUIS dugout sign. Two crowds: packed (default) and a sparse "empty park" one.
//     update(t, s): flags, bunting, crowd. s.crowd = { cheer, hush, stand, empty (true = the sparse crowd) } or fn(t) -> that;
//       s.litter = true: paper sheets tumble across the infield (pure function of t).
//     G.userData.board({ away, home, a: [runs by inning], h: [...], balls, strikes, outs, msg })  (merges with the current state;
//       redraws only on change)   G.userData.text(msg) (the message line)   G.userData.balls(n)
//     marks (set-local): home, mound, rubber, first, second, third, batter (RH batter's feet, faces +x, looks -z), catcher, ump,
//       dugout, dugoutYaw, deck, standFront, scoreboard (board face centre), aisle (a front-row aisle spot behind home).
//   SB.office1951(T)  INDOOR (warm lamp + window light): the owner's office: wood-panelled walls, a big window over the park (painted
//     view), the desk (blotter, lamp, phone, papers, the rule book's spot), a leather chair, bookshelf with trophies, framed photos,
//     a pennant wall, an AUG 1951 calendar, a ceiling fan (turns), a door in the right wall (x = +3.4) to a corridor, and a height
//     chart on the back wall by the door (feet 0..7, a red 3'7" marker).
//     update(t, s): fan spins; s.door 0..1 (open; or fn(t)); s.chart 0..1 (the 3'7" marker and its tag pop in).
//     marks: desk (desk top centre, y = top), veeck (standing behind the desk, faces +z), front (in front of the desk, faces -z),
//       book (rule book spot on the desk), contract (contract spot on the desk, near the front edge), door (doorway, floor),
//       doorOut (corridor spot outside the door), chart (floor point in front of the height chart, back to the wall: faces +z),
//       floor (open floor centre for the crouch practice), window.
// ---- PROPS ----
//   SB.strikeZone(T, o)  -> Group (origin on the ground at the plate centre). A glowing translucent box with bright edges.
//     userData.set({ y0 (knees), y1 (chest), w (0.5), d (0.43), glow 0..1 (0 hides), fill (box alpha scale), pulse 0..1,
//       label 0..1 ("STRIKE ZONE" tag), tags 0..1 ("KNEES" / "CHEST" tags with dotted guides toward -x, the batter),
//       count (0..4 balls shown: "BALL n" plate above), countK 0..1 (its pop), strike 0..1 ("STRIKE!" flash),
//       ruler 0..1 (a ruler beside the box reading rulerText, default '1.5 IN'), tagS (scale for tags and the counter), chestTag 0..1
//       (the CHEST tag's own reveal, capped by tags), cam (camera, so the ruler faces it) }).
//   SB.baseball(T) -> Group (r 0.045 white ball with red seams). userData.fly(pos, vel, spin): place it and stretch a soft motion
//     streak behind it along -vel (|vel| m/s; null or 0 = no streak).
//   SB.bat(T, { scale }) -> BP.bat (knob at the origin, barrel along +y, 0.86 m x scale). Eddie's toy bat: scale 0.55.
//   SB.basePath(T) -> Group: a dotted glowing path from home to first base (set-local: put it in the park at the origin).
//     userData.set(k) reveals the dashes to fraction k (0 hides).
//   SB.ruleBook(T) -> Group (origin at the spine bottom centre, lying flat, opens about the spine (local z axis), covers +-x).
//     userData.set({ open 0..1, flip (0..n: page turns, fractional = a page mid-turn), hi 0..1 (yellow highlight sweeps over
//     the HEIGHT line and a red "?" pops) }).
//   SB.contract(T) -> Group (a sheet 0.22 x 0.3 lying flat, origin at its centre, top edge toward -z). userData.set({ sign 0..1
//     (the signature writes on), stamp 0..1 (a red VOID stamp; for B), approved 0..1 (green APPROVED) }).
//   SB.pen(T) -> Group (fountain pen, nib at the origin, along +y).
//   SB.bulb(T) -> Sprite (an idea lightbulb with rays). userData.set(k) (0 hides; pops with an overshoot; glow).
//   SB.cake(T) -> Group: the giant 7 ft papier-mache "50" birthday cake on a 4-wheel trailer (origin on the ground at the trailer
//     centre, front +z, hitch toward +z). Hollow: the walls are tubes; the top tier is a lid. userData.set({ lid 0..1 (0 shut,
//     1 popped up and tipped back), wheel (rad) }). marks: inside (floor of the cavity, local), top (the lid opening centre),
//     hitch. userData.parts.{lid, walls} for QA.inside. Height 0.55 (trailer) + 1.62 (cake) = 2.17 m.
//   SB.label(T, text, o) -> Sprite with userData.text(str) (redraws on change); o = { h (world height), fill, bg, stroke }.
// ---- CAST (makeSticky specs; then ALWAYS SB.kit(T, c) once after makeSticky) ----
//   SB.eddieSpec()   EDDIE GAEDEL: adult, 3 ft 7 in (kit scales him to SB.EDDIE_SCALE), slicked dark hair, home kit "SL", number
//     "1/8" on the back, brown cap. SB.eddieSuitSpec(): Eddie in a little purple suit, red tie and homburg (signing day). SB.veeckSpec() BILL VEECK: open-collar sports shirt, curly-ish hair, no hat, big grin.
//   SB.pitcherSpec() BOB CAIN-style: Detroit-style grey road kit, invented "D", navy cap.  SB.catcherSpec(): grey road kit with a
//     chest protector and a mask (kit adds them; c.userData.mask(on)).  SB.umpSpec(): black suit, cap, chest protector.
//   SB.batterSpec(i) a normal-size home batter (for the explainer).  SB.managerSpec() the home manager.  SB.fanSpec(i) 1951 fans.
//   SB.kit(T, c) paints the jersey (crest front, number back), adds the cap bill, catcher / ump gear and Eddie's scale.
//   SB.EDDIE_SCALE (0.59: 1.09 m / 1.85 m).  SB.ZONE: { y0, y1 } knee / chest heights for a normal batter (world metres);
//   SB.zoneOf(c, crouch) -> { y0, y1 } for a kitted character (scaled), crouch 0..1.
// ---- HOOK (the A1 framing and staging; agent B reuses both for the loop ending) ----
//   SB.HOOK_CAM: { tg: [x, y, z] set-local (park), w, yaw, elev, fov }: frame 1 (a long-lens centre-field view over the pitcher's
//     shoulder at tiny Eddie at the plate, the catcher and umpire behind him, the packed stand behind them).
//   SB.hookCam(G, tl) -> { tg (world), w, yaw, elev, fov }: the hook camera at local hook time tl (a slow drift; tl = 0 frame 1).
//   SB.hookStage(tl, ctx): stages the hook at time tl (pitcher mid wind-up at tl = 0, release at SB.HOOK_REL, the ball sails HIGH
//     over Eddie into the catcher's raised mitt at SB.HOOK_CATCH). ctx = { G, eddie, pitcher, catcher, ump, ball, bat (Eddie's),
//     cam }. Returns { ball: world pos }.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as BP from './ballpark1938.js';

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
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const pop = (k) => { const a = clamp(k); return a < 1 ? a * (1 + 0.25 * Math.sin(a * Math.PI)) : 1; };

export const BROWN = '#5a3220', ORANGE = '#f07a1a', HOMEW = '#f7f4ec', ROADG = '#b9bcc2', DNAVY = '#1c2a52';

// ================================================================ TEXT SPRITES =======================================
export function label(T, text = '', o = {}) { const W = o.cw ?? 1024, H = o.ch ?? 256, tex = canvasTex(T, W, H), x = tex.userData.ctx;
  const m = new T.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }); const s = new T.Sprite(m); s.renderOrder = 20;
  const h = o.h ?? 0.3; s.scale.set(h * W / H, h, 1); s.center.set(o.cx ?? 0.5, o.cy ?? 0.5); hidden(s); s.userData.cur = null;
  s.userData.text = (str, oo = {}) => { const key = str + '|' + (oo.fill || o.fill || '') + '|' + (oo.bg || o.bg || ''); if (s.userData.cur === key) return s; s.userData.cur = key; x.clearRect(0, 0, W, H);
    const fs = oo.fs ?? o.fs ?? Math.round(H * 0.62), bg = oo.bg ?? o.bg, fill = oo.fill ?? o.fill ?? '#ffffff', st = oo.stroke ?? o.stroke ?? INK;
    x.font = FONT(fs); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    if (bg) { const tw = Math.min(W - 20, x.measureText(str).width + fs * 0.9); x.fillStyle = bg; x.strokeStyle = st; x.lineWidth = H * 0.07; x.beginPath(); x.roundRect((W - tw) / 2, H * 0.08, tw, H * 0.84, H * 0.2); x.fill(); x.stroke(); x.fillStyle = fill; x.fillText(str, W / 2, H * 0.53, W - 40); }
    else { x.strokeStyle = st; x.lineWidth = fs * 0.2; x.strokeText(str, W / 2, H * 0.53, W - 40); x.fillStyle = fill; x.fillText(str, W / 2, H * 0.53, W - 40); }
    tex.needsUpdate = true; return s; };
  s.userData.text(text); return s; }

// ================================================================ MATERIALS =========================================
function woodTex(T, base, seed, o = {}) { return cache(T, 'w51' + base + seed + (o.n ?? 6) + (o.hor ? 'h' : ''), () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  const n = o.n ?? 6, hor = !!o.hor; for (let i = 0; i < n; i++) { const u = i * (hor ? h : w) / n, Sz = (hor ? h : w) / n; x.fillStyle = sh(base, 0.9 + r() * 0.2); if (hor) x.fillRect(0, u, w, Sz); else x.fillRect(u, 0, Sz, h);
    for (let k = 0; k < 16; k++) { x.strokeStyle = `rgba(60,30,10,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = u + r() * Sz; if (hor) { x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 3); } else { x.moveTo(s, 0); x.bezierCurveTo(s + 8, h * 0.3, s - 8, h * 0.6, s + 4, h); } x.stroke(); }
    x.fillStyle = 'rgba(40,20,10,.55)'; hx.fillStyle = '#303030'; if (hor) { x.fillRect(0, u, w, 4); hx.fillRect(0, u, w, 5); } else { x.fillRect(u, 0, 4, h); hx.fillRect(u, 0, 5, h); } } }, { strength: 1.2 })); }
function carpetTex(T) { return cache(T, 'carpet51', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = '#7a2a2a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  x.strokeStyle = '#d8a84a'; x.lineWidth = 10; x.strokeRect(30, 30, w - 60, h - 60); x.lineWidth = 4; x.strokeRect(52, 52, w - 104, h - 104);
  for (let i = 0; i < 6000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,220,200,.06)' : 'rgba(40,0,0,.08)'; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = r() < 0.5 ? '#a0a0a0' : '#606060'; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.6 })); }
function mats(T) { T0 = T; return cache(T, 'm51', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  return {
    panel: X(woodTex(T, '#9a6238', 21, { n: 5 }), { roughness: 0.5 }), wood: X(woodTex(T, '#7a4426', 22, { n: 4 }), { roughness: 0.45 }), woodL: X(woodTex(T, '#c88a52', 23, { n: 4, hor: true }), { roughness: 0.55 }),
    floor: X(woodTex(T, '#a86a3a', 24, { n: 8, hor: true }), { roughness: 0.5 }), carpet: X(carpetTex(T), { roughness: 0.95 }),
    plaster: S({ color: '#efe2c4', roughness: 0.85 }), cream: S({ color: '#f4ecd8', roughness: 0.5 }), white: S({ color: '#f6f4ee', roughness: 0.5 }), paper: S({ color: '#f6f0de', roughness: 0.85 }),
    leather: S({ color: '#7a2e1e', roughness: 0.38 }), leatherD: S({ color: '#4a1e14', roughness: 0.42 }), green: S({ color: '#1f6a3a', roughness: 0.4 }), greenG: S({ color: '#2a9a5a', roughness: 0.1, transparent: true, opacity: 0.85 }),
    brass: S({ color: '#e0a83a', roughness: 0.28, metalness: 0.6 }), chrome: S({ color: '#e4eaf0', roughness: 0.15, metalness: 0.85 }), black: S({ color: '#1e1e24', roughness: 0.4 }), dark: S({ color: '#2a2a32', roughness: 0.5 }),
    red: S({ color: '#d8282a', roughness: 0.45 }), blue: S({ color: '#1f4aa8', roughness: 0.45 }), orange: S({ color: ORANGE, roughness: 0.45 }), brown: S({ color: BROWN, roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }),
    glass: S({ color: '#e8f6ff', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.12, depthWrite: false }),
    rubber: S({ color: '#26242a', roughness: 0.8 }), steel: S({ color: '#aab4c0', roughness: 0.32, metalness: 0.6 }), trailer: S({ color: '#d8302a', roughness: 0.4 }),
    frost: S({ color: '#fff6f0', roughness: 0.55 }), pink: S({ color: '#ff9ab8', roughness: 0.5 }), cakeY: S({ color: '#ffe08a', roughness: 0.55 }), cakeB: S({ color: '#7ad0f0', roughness: 0.5 }),
    lampW: basic(T, '#fff6dc'), flame: basic(T, '#ffb43a'),
  }; }); }

// ================================================================ BALLPARK 1951 ======================================
const STAND = { R0: 17, D: 0.85, N: 14, Y0: 1.5, DY: 0.45, A0: -122, A1: 122 };
function boardDraw(x, w, h, B) { x.fillStyle = '#1f4a32'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f6f2e6'; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24);
  x.fillStyle = '#f6f2e6'; x.font = FONT(40); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 1; i <= 9; i++) x.fillText(String(i), 300 + (i - 1) * 64, 66); x.fillText('R', 920, 66);
  x.textAlign = 'left'; x.font = FONT(48); x.fillText(B.away, 34, 150, 240); x.fillText(B.home, 34, 250, 240); x.textAlign = 'center';
  const row = (arr, y) => { let tot = 0; for (let i = 0; i < 9; i++) { x.fillStyle = '#10261a'; x.fillRect(300 + i * 64 - 26, y - 34, 52, 68); const v = arr[i]; if (v != null) { tot += v; x.fillStyle = '#ffffff'; x.font = FONT(46); x.fillText(String(v), 300 + i * 64, y + 2); } }
    x.fillStyle = '#10261a'; x.fillRect(920 - 40, y - 38, 80, 76); x.fillStyle = '#ffd23a'; x.font = FONT(52); x.fillText(String(tot), 920, y + 2); };
  row(B.a, 150); row(B.h, 250);
  // BALL / STRIKE / OUT lamps
  const lamps = (lab, n, max, x0, col) => { x.fillStyle = '#f6f2e6'; x.font = FONT(34); x.textAlign = 'left'; x.fillText(lab, x0, 340); for (let i = 0; i < max; i++) { x.beginPath(); x.arc(x0 + 12 + i * 40, 384, 15, 0, TAU); x.fillStyle = i < n ? col : '#10261a'; x.fill(); x.strokeStyle = '#f6f2e6'; x.lineWidth = 3; x.stroke(); } };
  lamps('BALL', B.balls, 4, 60, '#7af07a'); lamps('STRIKE', B.strikes, 3, 380, '#ff5a3a'); lamps('OUT', B.outs, 3, 690, '#ffd23a');
  x.textAlign = 'center'; x.fillStyle = '#ffd23a'; x.font = FONT(52); x.fillText(B.msg || '', w / 2, 462, w - 60); }
function bunting(T, w) { const g = new T.Group(), cols = ['#d8282a', '#ffffff', '#1f4ab0'], N = 3;
  for (let i = 0; i < N; i++) { const r1 = w / 2 * (1 - i * 0.22), sh2 = new T.Shape(); sh2.moveTo(-w / 2, 0); sh2.absarc(0, 0, w / 2, Math.PI, TAU, false); sh2.lineTo(-w / 2, 0);
    const geo = new T.ShapeGeometry(sh2, 16); geo.scale(r1 / (w / 2), 0.5 * r1 / (w / 2), 1); const m = new T.Mesh(geo, S({ color: cols[i], side: T.DoubleSide, roughness: 0.8 })); m.position.z = 0.01 * i; m.castShadow = false; g.add(m); }
  return g; }
export function ballpark1951(T, o = {}) {
  const M = mats(T), base = BP.ballpark(T, { seed: o.seed ?? 51 }), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 51), D2R = Math.PI / 180;
  const at = (th, rad, y = 0) => V(Math.sin(th * D2R) * rad, y, Math.cos(th * D2R) * rad);
  base.name = 'ballpark51'; const add = new T.Group(); add.name = 'park51add'; base.add(add); const k = makeKit(T, add), upd = [], skip = base.userData.skipTone;
  // ---- bunting along the stand front rail, every segment ----
  for (let th = STAND.A0 + 4; th < STAND.A1 - 2; th += 6) { const p = at(th, STAND.R0 - 0.05, STAND.Y0 + 0.42), b = bunting(T, 2.2); b.position.copy(p); b.rotation.y = th * D2R + Math.PI; keepAll(b); noChk(b); add.add(b); const ph = th * 0.2; upd.push((t) => { b.rotation.x = 0.06 * Math.sin(t * 1.8 + ph); }); }
  // ---- extra flags on the roof line (waving pennants) ----
  for (let th = -100; th <= 100; th += 25) { const p = at(th, STAND.R0 + STAND.N * STAND.D - 0.6, STAND.Y0 + (STAND.N - 1) * STAND.DY + 3.8); k.cyl(0.035, 0.035, 3.2, M.white, p.x, p.y + 1.6, p.z, { seg: 6, cast: false });
    const pn = BP.pennant(T, { color: ['#ff7a1a', '#ffffff', '#5a3220', '#ffd23a'][Math.abs(Math.round(th / 25)) % 4], w: 1.8, h: 0.7, ph: th * 0.05 }); pn.position.set(p.x, p.y + 3.0, p.z); pn.rotation.y = th * D2R + 0.8; add.add(pn); upd.push((t) => pn.userData.update(t)); }
  // ---- new scoreboard face (in front of the old one at z ~ -100.69) ----
  const sbTex = canvasTex(T, 1024, 512), B = { away: 'DETROIT', home: 'ST. LOUIS', a: [0, 0, 0, 0, 0, 0, 0, null, null], h: [0, 0, 0, 0, 0, 0, 0, null, null], balls: 0, strikes: 0, outs: 0, msg: 'SPORTSMAN\'S PARK' };
  let bKey = ''; const board = (q = {}) => { Object.assign(B, q); const key = JSON.stringify(B); if (key === bKey) return; bKey = key; const x = sbTex.userData.ctx; boardDraw(x, 1024, 512, B); sbTex.needsUpdate = true; };
  board({}); { const pl = k.mesh(new T.PlaneGeometry(16.4, 8.2), new T.MeshStandardMaterial({ map: sbTex, roughness: 0.6, emissive: '#ffffff', emissiveMap: sbTex, emissiveIntensity: 0.25 }), 0, 7.5, -100.62, { ink: 'none', cast: false, keep: true }); pl.userData.noCheck = true; }
  // ---- dugout sign: ST. LOUIS (over the old one) ----
  { const dg = k.group(14.2, 0, -1.6, -135 * D2R); const sg = k.mesh(new T.PlaneGeometry(2.6, 0.5), S({ map: canvasTex(T, 1024, 200, (x, w, h) => { x.fillStyle = BROWN; x.fillRect(0, 0, w, h); x.strokeStyle = ORANGE; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#ffffff'; x.font = FONT(130); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ST. LOUIS', w / 2, h / 2 + 6, w - 60); }), roughness: 0.5 }), 0, 2.6, 1.3, { p: dg, ink: 'none', cast: false, keep: true }); sg.userData.noCheck = true; }
  // ---- a hot-dog stand roof by the first-base end of the stand, a light pole or two ----
  for (const th of [-128, 128]) { const p = at(th, 22, 0); k.cyl(0.18, 0.22, 24, M.steel, p.x, 12, p.z, { seg: 8 }); const hd = k.group(p.x, 24, p.z, th * D2R + Math.PI); k.box(5, 2.4, 0.4, M.dark, 0, 0.8, 0, { p: hd, r: 0.04 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) k.cyl(0.3, 0.3, 0.2, M.lampW, -2.0 + j * 0.8, 0.1 + i * 0.75, 0.22, { p: hd, seg: 10, rot: [Math.PI / 2, 0, 0], ink: 'none', cast: false }); }
  add.updateMatrixWorld(true); mergeStatic(T, add);
  // ---- crowds: packed and sparse ----
  base.userData.crowd.visible = false;
  const seats = []; for (let i = 0; i < STAND.N; i++) { const rad = STAND.R0 + (i + 0.55) * STAND.D, y = STAND.Y0 + i * STAND.DY - 0.2, step = 0.74 / rad / D2R;
    for (let th = STAND.A0 + 1; th < STAND.A1 - 1; th += step) { const p = at(th + (r() - 0.5) * step * 0.3, rad + (r() - 0.5) * 0.1, y); seats.push({ x: p.x, y, z: p.z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.92 + r() * 0.12, flip: r() < 0.5, sit: true, occ: r(), th, row: i }); } }
  for (let i = 0; i < 9; i++) { const rad = 98.6 + (i + 0.55) * 0.8, y = 3.4 + i * 0.45 - 0.2; for (let th = 139; th < 221; th += 0.9 / rad / D2R) { if (Math.abs(th - 180) < 9) continue; const p = at(th, rad, y); seats.push({ x: p.x, y, z: p.z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 1, flip: r() < 0.5, sit: true, occ: r(), th, row: i, bleach: true }); } }
  const packed = BP.crowdCards(T, seats.filter(s => s.occ < 0.96)), sparse = BP.crowdCards(T, seats.filter(s => s.occ < 0.035 && !s.bleach && s.row < 9).map(s => ({ ...s, c: s.c * 0.3 })));
  add.add(packed, sparse); skip.push(packed, sparse);
  // ---- litter: paper sheets tumbling across the infield (pure function of t) ----
  const LIT = []; { const pt = canvasTex(T, 128, 160, (x, w, h) => { x.fillStyle = '#f4efe0'; x.fillRect(4, 4, w - 8, h - 8); x.strokeStyle = INK; x.lineWidth = 5; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = 'rgba(30,30,40,.5)'; for (let i = 0; i < 7; i++) x.fillRect(16, 22 + i * 18, w - 32 - (i % 3) * 14, 6); });
    for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.28, 0.36), S({ map: pt, side: T.DoubleSide, roughness: 0.9 })); m.castShadow = true; hidden(m); m.visible = false; add.add(m); LIT.push({ m, z0: -2 - r() * 30, x0: -30 + r() * 20, sp: 2.2 + r() * 1.6, ph: r() * 40, s: 0.8 + r() * 0.6 }); } }
  const litter = (t, on) => LIT.forEach((L, i) => { L.m.visible = !!on; if (!on) return; const d = ((t * L.sp + L.ph) % 60), hop = Math.abs(Math.sin(t * 2.4 + i)) * 0.45;
    L.m.position.set(L.x0 + d, 0.05 + hop, L.z0 + Math.sin(t * 0.7 + i) * 2); L.m.rotation.set(t * 3.1 + i, t * 1.7, t * 2.3 + i * 2); L.m.scale.setScalar(L.s); });
  const marks = { ...base.userData.marks, scoreboard: V(0, 7.5, -100.6), aisle: at(8, STAND.R0 + 0.6, STAND.Y0) };
  const baseUpd = base.userData.update.bind(base.userData);
  Object.assign(base.userData, { kind: 'ballpark51', marks, board, text: (m) => board({ msg: m }), balls: (n) => board({ balls: n }), packed, sparse, seats,
    update(t, s = {}) { baseUpd(t, { ...s, crowdOff: true }); const cam = base.userData.cam; const q = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd || {});
      const empty = !!q.empty; packed.visible = !empty && !s.crowdOff; sparse.visible = empty && !s.crowdOff; const cr = empty ? sparse : packed; if (cr.visible) cr.userData.update(t, cam ? cam.position : null, q);
      for (const f of upd) f(t, s); litter(t, s.litter); } });
  return base; }

// ================================================================ OFFICE 1951 ========================================
const LIGHT_OFFICE = { tone: { lit: [1.62, 1.48, 1.26], shade: [0.6, 0.52, 0.62], lift: [0.03, 0.025, 0.03], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.96, 0.9],
  env: { hemi: ['#fff2dc', '#7a5a4a', 1.3], sun: ['#fff0d0', 2.8], fill: 0.5, lamps: 1, envI: 0.32, fog: ['#f2e2c8', 30, 160], exp: 1.0 } };
export const LIGHTS = { office: LIGHT_OFFICE };
function parkViewTex(T) { return cache(T, 'pview', () => canvasTex(T, 1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h * 0.45); g.addColorStop(0, '#4a8ae8'); g.addColorStop(1, '#bcdcf6'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(120 + i * 170, 60 + (i % 2) * 30, 70, 22, 0, 0, TAU); x.fill(); }
  x.fillStyle = '#9aa0a8'; for (let i = 0; i < 14; i++) x.fillRect(i * 80, h * 0.34 - (i % 3) * 14, 70, 40);   // city rooftops
  x.fillStyle = '#2a6a46'; x.fillRect(0, h * 0.4, w, h * 0.08);   // outfield fence
  for (let i = 0; i < 9; i++) { x.fillStyle = ['#d8282a', '#ffd23a', '#ffffff', '#1f4ab0'][i % 4]; x.fillRect(30 + i * 115, h * 0.42, 80, 16); }
  x.fillStyle = '#4fae3a'; x.fillRect(0, h * 0.48, w, h * 0.52); x.fillStyle = 'rgba(255,255,220,.12)'; for (let i = 0; i < 12; i++) x.fillRect(i * 90, h * 0.48, 45, h);
  x.fillStyle = '#c98a52'; x.beginPath(); x.moveTo(w / 2, h * 0.98); x.lineTo(w * 0.86, h * 0.7); x.quadraticCurveTo(w / 2, h * 0.5, w * 0.14, h * 0.7); x.closePath(); x.fill();
  x.fillStyle = '#4fae3a'; x.beginPath(); x.moveTo(w / 2, h * 0.9); x.lineTo(w * 0.7, h * 0.72); x.lineTo(w / 2, h * 0.6); x.lineTo(w * 0.3, h * 0.72); x.closePath(); x.fill();
  x.fillStyle = '#ffffff'; for (const [u, v] of [[0.5, 0.9], [0.7, 0.72], [0.5, 0.6], [0.3, 0.72]]) x.fillRect(u * w - 8, v * h - 6, 16, 12); x.fillStyle = '#c98a52'; x.beginPath(); x.ellipse(w / 2, h * 0.74, 26, 10, 0, 0, TAU); x.fill(); })); }
function chartTex(T) { return cache(T, 'chart', () => canvasTex(T, 256, 1024, (x, w, h) => { x.fillStyle = '#fbf6e4'; x.fillRect(0, 0, w, h); x.strokeStyle = INK; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  const ft = (f) => h - 20 - f * (h - 40) / 7.5; x.font = FONT(44); x.textAlign = 'left'; x.textBaseline = 'middle';
  for (let i = 0; i <= 90; i++) { const y = h - 20 - i * (h - 40) / 90, big = i % 12 === 0; x.fillStyle = INK; x.fillRect(5, y - (big ? 3 : 1.5), big ? 90 : (i % 6 === 0 ? 55 : 30), big ? 6 : 3); if (big && i > 0) x.fillText(`${i / 12} FT`, 110, y); }
  x.fillStyle = '#d8282a'; x.font = FONT(36); x.fillText('HOW TALL?', 30, 40); })); }
export function office1951(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'office51'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [], r = K.rng(7);
  const XL = -3.4, XR = 3.4, ZB = -2.8, ZF = 3.4, HC = 3.0;
  // shell: floor, carpet, ceiling, walls (back wall with a big window), panelled dado
  k.box(XR - XL + 6, 0.1, ZF - ZB + 6, M.floor, 0, -0.05, (ZB + ZF + 6) / 2, { r: 0, cls: 'silhouette', uv: 1.5 });
  { const c = k.mesh(new T.PlaneGeometry(4.4, 3.2), M.carpet, 0, 0.006, -0.3, { rot: [-Math.PI / 2, 0, 0], ink: 'none', cast: false }); c.userData.noCheck = true; }
  k.box(XR - XL + 0.4, 0.12, ZF - ZB + 0.4, M.plaster, 0, HC + 0.06, (ZB + ZF) / 2, { r: 0 });
  const WX0 = -2.1, WX1 = 1.1, WY0 = 1.05, WY1 = 2.55;   // window in the back wall
  k.box(WX0 - XL, HC, 0.14, M.plaster, (XL + WX0) / 2, HC / 2, ZB - 0.07, { r: 0, cls: 'silhouette' }); k.box(XR - WX1, HC, 0.14, M.plaster, (WX1 + XR) / 2, HC / 2, ZB - 0.07, { r: 0, cls: 'silhouette' });
  k.box(WX1 - WX0, WY0, 0.14, M.plaster, (WX0 + WX1) / 2, WY0 / 2, ZB - 0.07, { r: 0 }); k.box(WX1 - WX0, HC - WY1, 0.14, M.plaster, (WX0 + WX1) / 2, (WY1 + HC) / 2, ZB - 0.07, { r: 0 });
  for (const sx of [XL, XR]) k.box(0.14, HC, ZF - ZB, M.plaster, sx + Math.sign(sx) * 0.07, HC / 2, (ZB + ZF) / 2, { r: 0, cls: 'silhouette' });
  // dado panelling and rails
  k.box(WX0 - XL, 1.0, 0.04, M.panel, (XL + WX0) / 2, 0.5, ZB + 0.02, { r: 0, uv: 1.2 }); k.box(XR - WX1, 1.0, 0.04, M.panel, (WX1 + XR) / 2, 0.5, ZB + 0.02, { r: 0, uv: 1.2 }); k.box(WX1 - WX0, 1.0, 0.04, M.panel, (WX0 + WX1) / 2, 0.5, ZB + 0.02, { r: 0, uv: 1.2 });
  k.box(XR - XL, 0.07, 0.07, M.wood, 0, 1.02, ZB + 0.05, { r: 0.01 }); k.box(XR - XL, 0.12, 0.05, M.wood, 0, HC - 0.1, ZB + 0.04, { r: 0.01 });
  k.box(0.04, 1.0, ZF - ZB, M.panel, XL + 0.02, 0.5, (ZB + ZF) / 2, { r: 0, uv: 1.2 }); k.box(0.07, 0.07, ZF - ZB, M.wood, XL + 0.05, 1.02, (ZB + ZF) / 2, { r: 0.01 });
  for (const [z0, z1] of [[ZB, 0.36], [1.39, ZF]]) { k.box(0.04, 1.0, z1 - z0, M.panel, XR - 0.02, 0.5, (z0 + z1) / 2, { r: 0, uv: 1.2 }); k.box(0.07, 0.07, z1 - z0, M.wood, XR - 0.05, 1.02, (z0 + z1) / 2, { r: 0.01 }); }
  // window frame, mullions, glass, and the painted view of the park beyond
  { const wm = M.white, cx = (WX0 + WX1) / 2, cy = (WY0 + WY1) / 2, ww = WX1 - WX0, wh = WY1 - WY0;
    for (const [w, h, x, y] of [[ww + 0.16, 0.1, cx, WY0 - 0.02], [ww + 0.16, 0.1, cx, WY1 + 0.02], [0.1, wh, WX0 - 0.03, cy], [0.1, wh, WX1 + 0.03, cy], [0.05, wh, cx - ww / 6, cy], [0.05, wh, cx + ww / 6, cy], [ww, 0.05, cx, cy]]) k.box(w, h, 0.12, wm, x, y, ZB - 0.02, { r: 0.01 });
    k.box(ww + 0.3, 0.06, 0.26, wm, cx, WY0 - 0.06, ZB + 0.08, { r: 0.01 });
    const g = k.mesh(new T.PlaneGeometry(ww, wh), M.glass, cx, cy, ZB - 0.05, { ink: 'none', cast: false }); g.userData.noCheck = true; hidden(g);
    const vw = k.mesh(new T.PlaneGeometry(ww * 2.2, wh * 1.9), basic(T, '#ffffff', { map: parkViewTex(T) }), cx, cy - 0.15, ZB - 2.2, { ink: 'none', cast: false, keep: true }); hidden(vw); skip.push(vw);
    // curtains
    for (const sx of [-1, 1]) { const cu = k.box(0.42, wh + 0.5, 0.08, S({ color: '#c8402e', roughness: 0.9 }), cx + sx * (ww / 2 + 0.3), cy + 0.1, ZB + 0.1, { r: 0.04 }); } }
  // the desk (front faces +z), blotter, lamp, phone, papers, pen stand, a ball on a stand
  const DZ = -1.35, DT = 0.78;
  { const dg = k.group(0, 0, DZ, 0); k.box(1.9, 0.06, 0.92, M.wood, 0, DT - 0.03, 0, { p: dg, r: 0.02 });
    for (const sx of [-1, 1]) { k.box(0.5, DT - 0.06, 0.86, M.wood, sx * 0.68, (DT - 0.06) / 2, 0, { p: dg, r: 0.02 }); for (let j = 0; j < 3; j++) { k.box(0.44, 0.2, 0.02, M.woodL, sx * 0.68, 0.14 + j * 0.24, 0.44, { p: dg, r: 0.01 }); k.box(0.1, 0.025, 0.03, M.brass, sx * 0.68, 0.18 + j * 0.24, 0.46, { p: dg, r: 0.008 }); } }
    k.box(0.86, 0.5, 0.03, M.panel, 0, 0.42, 0.4, { p: dg, r: 0.01 });   // modesty panel
    k.box(0.9, 0.008, 0.55, M.green, 0, DT + 0.004, 0.02, { p: dg, r: 0 });
    // banker's lamp
    k.cyl(0.07, 0.08, 0.03, M.brass, -0.72, DT + 0.015, -0.25, { p: dg, seg: 14 }); k.cyl(0.012, 0.012, 0.3, M.brass, -0.72, DT + 0.17, -0.25, { p: dg, seg: 8 });
    const sh2 = k.cyl(0.1, 0.13, 0.08, M.greenG, -0.72, DT + 0.34, -0.2, { p: dg, seg: 16, rot: [0.3, 0, 0] }); k.sph(0.04, M.lampW, -0.72, DT + 0.31, -0.2, { p: dg, seg: 8 }).userData.noCheck = true;
    // telephone
    k.box(0.18, 0.07, 0.2, M.black, 0.7, DT + 0.035, -0.22, { p: dg, r: 0.03 }); k.box(0.22, 0.04, 0.05, M.black, 0.7, DT + 0.1, -0.22, { p: dg, r: 0.02 }); for (const sx of [-1, 1]) k.sph(0.035, M.black, 0.7 + sx * 0.1, DT + 0.1, -0.22, { p: dg, seg: 10 });
    // paper stacks, an in-tray, a pen stand, a baseball on a stand, a name plate
    for (let i = 0; i < 4; i++) k.box(0.22, 0.012, 0.3, M.paper, 0.46 + (i % 2) * 0.02, DT + 0.006 + i * 0.012, 0.14 + (i % 2) * 0.01, { p: dg, r: 0, rot: [0, (r() - 0.5) * 0.2, 0] });
    k.box(0.3, 0.06, 0.24, M.woodL, -0.42, DT + 0.03, -0.28, { p: dg, r: 0.01 }); k.box(0.24, 0.02, 0.2, M.paper, -0.42, DT + 0.06, -0.28, { p: dg, r: 0 });
    k.cyl(0.05, 0.05, 0.03, M.brass, 0.3, DT + 0.015, -0.3, { p: dg, seg: 12 }); k.cyl(0.035, 0.035, 0.022, M.brass, -0.1, DT + 0.011, -0.33, { p: dg, seg: 12 }); k.sph(0.037, M.white, -0.1, DT + 0.058, -0.33, { p: dg, seg: 12 });
    const np = k.mesh(new T.PlaneGeometry(0.34, 0.07), S({ map: canvasTex(T, 512, 100, (x, w, h) => { x.fillStyle = '#2a2a32'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0b04a'; x.font = FONT(60); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE OWNER', w / 2, h / 2 + 3); }), roughness: 0.4, metalness: 0.3 }), 0.1, DT + 0.04, 0.4, { p: dg, ink: 'none', rot: [-0.5, 0, 0] }); np.userData.noCheck = true;
    k.box(0.36, 0.08, 0.05, M.wood, 0.1, DT + 0.03, 0.38, { p: dg, r: 0.01, rot: [-0.5, 0, 0] }); }
  // leather chair behind the desk (pushed back), a visitor's chair in front
  { const cg = k.group(1.05, 0, DZ - 0.95, -0.4); k.box(0.62, 0.12, 0.58, M.leather, 0, 0.48, 0, { p: cg, r: 0.05 }); k.box(0.62, 0.7, 0.14, M.leather, 0, 0.9, -0.24, { p: cg, r: 0.06 }); for (const sx of [-1, 1]) k.box(0.1, 0.24, 0.5, M.leatherD, sx * 0.31, 0.64, 0, { p: cg, r: 0.04 });
    k.cyl(0.04, 0.04, 0.36, M.chrome, 0, 0.24, 0, { p: cg, seg: 8 }); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; k.box(0.32, 0.03, 0.04, M.chrome, Math.sin(a) * 0.15, 0.04, Math.cos(a) * 0.15, { p: cg, r: 0.01, rot: [0, a + Math.PI / 2, 0] }); } }
  // bookshelf on the left wall with books, trophies, a signed ball, framed photos above
  { const bg = k.group(XL + 0.22, 0, -0.4, Math.PI / 2); k.box(1.6, 2.1, 0.36, M.wood, 0, 1.05, 0, { p: bg, r: 0.02 }); const BC = ['#c8402e', '#2a5ac8', '#e0b04a', '#2a7a3a', '#5a3220', '#f6f2ea', '#8a2a6a'];
    for (let j = 0; j < 4; j++) { k.box(1.5, 0.03, 0.32, M.woodL, 0, 0.3 + j * 0.48, 0.02, { p: bg, r: 0 }); let x0 = -0.7; while (x0 < 0.6) { const bw = 0.04 + r() * 0.05, bh = 0.24 + r() * 0.14; if (j === 3 && x0 > 0) break; k.box(bw, bh, 0.24, S({ color: BC[Math.floor(r() * BC.length)], roughness: 0.6 }), x0 + bw / 2, 0.315 + j * 0.48 + bh / 2, 0.04, { p: bg, r: 0.005 }); x0 += bw + 0.008; } }
    for (const [x, y, s] of [[0.35, 1.76, 1], [0.6, 1.76, 0.8]]) { k.cyl(0.06 * s, 0.08 * s, 0.05, M.dark, x, y, 0.04, { p: bg, seg: 12 }); k.lathe([[0, 0], [0.03, 0], [0.02, 0.1], [0.09, 0.2], [0.1, 0.3], [0, 0.3]].map(([a, b]) => [a * s, b * s]), M.brass, x, y + 0.03, 0.04, { p: bg, seg: 16 }); } }
  const frame = (x, y, z, ry, w, h, draw) => { const g = k.group(x, y, z, ry); k.box(w + 0.08, h + 0.08, 0.04, M.wood, 0, 0, 0, { p: g, r: 0.01 }); const pm = k.mesh(new T.PlaneGeometry(w, h), S({ map: canvasTex(T, 256, Math.round(256 * h / w), draw), roughness: 0.5 }), 0, 0, 0.022, { p: g, ink: 'none', cast: false }); pm.userData.noCheck = true; return g; };
  const photo = (seed) => (x, w, h) => { const rr = K.rng(seed); x.fillStyle = '#d8ccb0'; x.fillRect(0, 0, w, h); x.fillStyle = '#8a7a62'; x.fillRect(0, h * 0.62, w, h * 0.38); for (let i = 0; i < 3; i++) { const cx = w * (0.25 + i * 0.25), cy = h * 0.42; x.fillStyle = '#5a4a3a'; x.fillRect(cx - 18, cy, 36, h * 0.4); x.fillStyle = '#efe4cc'; x.beginPath(); x.ellipse(cx, cy - 8, 18, 20, 0, 0, TAU); x.fill(); x.fillStyle = '#3a2a22'; x.fillRect(cx - 20, cy - 32, 40, 10); } x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 8; x.strokeRect(0, 0, w, h); };
  frame(XL + 0.03, 2.4, -1.5, Math.PI / 2, 0.5, 0.38, photo(1)); frame(XL + 0.03, 2.45, 0.7, Math.PI / 2, 0.42, 0.52, photo(2));
  // pennant wall: right of the window on the back wall, flags (static, a little sway)
  const PENS = []; { const shp = new T.Shape(); shp.moveTo(0, -0.12); shp.lineTo(0.75, 0); shp.lineTo(0, 0.12); shp.closePath();
    const PT = [['ST. LOUIS', BROWN, ORANGE], ['WORLD SERIES', '#1f4ab0', '#ffffff'], ['BALLPARK', '#d8282a', '#ffffff'], ['GO TEAM', ORANGE, BROWN], ['1951', '#2a7a3a', '#ffd23a'], ['FANS!', '#ffd23a', '#d8282a']];
    PT.forEach(([txt, bg, fg], i) => { const tex = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = FONT(64); x.textBaseline = 'middle'; x.fillText(txt, 30, h / 2 + 3, w * 0.72); });
      const geo = new T.ShapeGeometry(shp); const uv = geo.attributes.uv, p = geo.attributes.position; for (let j = 0; j < uv.count; j++) uv.setXY(j, p.getX(j) / 0.75, (p.getY(j) + 0.12) / 0.24);
      const pm = new T.Mesh(geo, S({ map: tex, roughness: 0.85, side: T.DoubleSide })); pm.position.set(XL + 0.6 + (i % 2) * 0.95, 2.62 - Math.floor(i / 2) * 0.0, 0); keepAll(pm); noChk(pm); PENS.push(pm); });
    PENS.forEach((pm, i) => { pm.position.set(1.4 + (i % 3) * 0.62, 2.55 - Math.floor(i / 3) * 0.32, ZB + 0.03); pm.rotation.z = -0.08; root.add(pm); }); }
  // calendar on the right part of the back wall, a clock
  { const cal = frame(-2.75, 1.85, ZB + 0.03, 0, 0.42, 0.55, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8282a'; x.fillRect(0, 0, w, h * 0.28); x.fillStyle = '#ffffff'; x.font = FONT(44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AUG 1951', w / 2, h * 0.14);
      x.fillStyle = INK; x.font = FONT(22); for (let i = 0; i < 31; i++) { const c = i % 7, rw = Math.floor(i / 7); x.fillText(String(i + 1), 22 + c * 35, h * 0.36 + rw * 40); } x.strokeStyle = '#d8282a'; x.lineWidth = 5; x.beginPath(); x.arc(22 + 4 * 35, h * 0.36 + 2 * 40, 18, 0, TAU); x.stroke(); }); }
  const clockG = new T.Group(); { const cg = k.group(-1.55, 2.7, ZB + 0.04, 0); k.cyl(0.17, 0.17, 0.05, M.wood, 0, 0, 0, { p: cg, seg: 24, rot: [Math.PI / 2, 0, 0] }); const f = k.cyl(0.145, 0.145, 0.052, M.cream, 0, 0, 0.004, { p: cg, seg: 24, rot: [Math.PI / 2, 0, 0], ink: 'none' }); }
  // the door (right wall, hinge at the -z jamb, opens into the room) and a corridor beyond
  const DZ0 = 0.4, DW = 0.95, DH = 2.15; const doorP = k.group(XR, 0, DZ0, 0); keepAll(doorP);
  { const leaf = new T.Group(); doorP.add(leaf); const dk = makeKit(T, leaf); dk.box(0.05, DH, DW, M.wood, 0, DH / 2, DW / 2, { r: 0.01 }); for (const [y, h] of [[0.55, 0.7], [1.5, 0.9]]) dk.box(0.07, h, DW - 0.25, M.panel, 0, y, DW / 2, { r: 0.01 });
    const glass = dk.box(0.06, 0.4, DW - 0.3, S({ color: '#e8e0c0', roughness: 0.2, transparent: true, opacity: 0.6 }), 0, 1.65, DW / 2, { r: 0 }); glass.userData.noCheck = true;
    const lt = dk.mesh(new T.PlaneGeometry(DW - 0.32, 0.36), S({ map: canvasTex(T, 512, 200, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#2a2a32'; x.font = FONT(64); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PRIVATE', w / 2, h / 2); }), transparent: true, roughness: 0.4 }), -0.04, 1.65, DW / 2, { ink: 'none', rot: [0, -Math.PI / 2, 0], cast: false }); lt.userData.noCheck = true;
    dk.sph(0.035, M.brass, -0.06, 1.0, DW - 0.1, { seg: 10 }); doorP.userData.leaf = leaf; }
  // jambs and the wall around the doorway (the side wall above was solid: cut a hole by rebuilding that wall in pieces)
  root.remove(root.children.find(m => m.position.x > XR && Math.abs(m.position.y - HC / 2) < 0.01) || new T.Object3D());
  k.box(0.14, HC, DZ0 - ZB, M.plaster, XR + 0.07, HC / 2, (ZB + DZ0) / 2, { r: 0, cls: 'silhouette' }); k.box(0.14, HC, ZF - DZ0 - DW, M.plaster, XR + 0.07, HC / 2, (DZ0 + DW + ZF) / 2, { r: 0, cls: 'silhouette' }); k.box(0.14, HC - DH, DW, M.plaster, XR + 0.07, (DH + HC) / 2, DZ0 + DW / 2, { r: 0 });
  for (const z of [DZ0 - 0.04, DZ0 + DW + 0.04]) k.box(0.2, DH + 0.06, 0.08, M.wood, XR + 0.02, (DH + 0.06) / 2, z, { r: 0.01 }); k.box(0.2, 0.08, DW + 0.16, M.wood, XR + 0.02, DH + 0.04, DZ0 + DW / 2, { r: 0.01 });
  { const c0 = XR + 0.14; k.box(3, 0.1, 2.4, M.floor, c0 + 1.5, -0.05, DZ0 + DW / 2, { r: 0 }); k.box(3, HC, 0.1, S({ color: '#d8c8a0', roughness: 0.8 }), c0 + 1.5, HC / 2, DZ0 + DW / 2 - 1.2, { r: 0 }); k.box(3, HC, 0.1, S({ color: '#d8c8a0', roughness: 0.8 }), c0 + 1.5, HC / 2, DZ0 + DW / 2 + 1.2, { r: 0 }); k.box(0.1, HC, 2.4, S({ color: '#c8b890', roughness: 0.8 }), c0 + 3, HC / 2, DZ0 + DW / 2, { r: 0 }); }
  // height chart on the back wall, right part, by the door
  const CHX = 2.7; { const ch = k.mesh(new T.PlaneGeometry(0.36, 7.5 * 0.3048 * 1.0 * (1024 / (1024 - 40)) * 0.97), S({ map: chartTex(T), roughness: 0.7 }), CHX, 1.17, ZB + 0.035, { ink: 'none', cast: false }); ch.userData.noCheck = true; }
  const ft37 = (3 + 7 / 12) * 0.3048; const chMark = new T.Group(); { const bar = new T.Mesh(new T.BoxGeometry(0.5, 0.025, 0.01), basic(T, '#ff3b30')); chMark.add(bar); const tg = label(T, '3 FT 7 IN', { h: 0.16, bg: '#ffd23a', fill: '#d8261c', cw: 640, ch: 200 }); tg.position.set(0.46, 0, 0.02); tg.material.depthTest = true; chMark.add(tg); chMark.position.set(CHX, ft37, ZB + 0.05); hidden(chMark); root.add(chMark); }
  // ceiling fan
  const fan = new T.Group(); { fan.position.set(0.3, HC - 0.32, 0.2); const fk = makeKit(T, fan); fk.cyl(0.015, 0.015, 0.25, M.brass, 0, 0.2, 0, { seg: 6 }); fk.cyl(0.09, 0.11, 0.12, M.brass, 0, 0, 0, { seg: 14 }); for (let i = 0; i < 4; i++) { const b = fk.box(0.7, 0.012, 0.14, M.wood, Math.cos(i * TAU / 4) * 0.42, -0.02, Math.sin(i * TAU / 4) * 0.42, { r: 0.004, rot: [0, -i * TAU / 4, 0.06] }); } keepAll(fan); noChk(fan); root.add(fan); }
  // a coat stand by the door with a hat and coat, a potted plant, a water cooler
  { const cs = k.group(XR - 0.4, 0, DZ0 + DW + 0.5, 0); k.cyl(0.025, 0.03, 1.8, M.wood, 0, 0.9, 0, { p: cs, seg: 8 }); for (let i = 0; i < 3; i++) k.box(0.3, 0.02, 0.03, M.wood, 0, 0.02, 0, { p: cs, r: 0.005, rot: [0, i * TAU / 3, 0] }); k.cyl(0.13, 0.16, 0.12, S({ color: '#6a5a4a', roughness: 0.7 }), 0, 1.86, 0, { p: cs, seg: 14 }); k.cyl(0.25, 0.25, 0.015, S({ color: '#6a5a4a', roughness: 0.7 }), 0, 1.8, 0, { p: cs, seg: 18 });
    const pl = k.group(XL + 0.45, 0, 1.6, 0); k.cyl(0.18, 0.14, 0.34, S({ color: '#c8643a', roughness: 0.7 }), 0, 0.17, 0, { p: pl, seg: 14 }); for (let i = 0; i < 9; i++) { const a = i * 0.7; k.mesh(new T.IcosahedronGeometry(0.16, 0), S({ color: i % 2 ? '#3a8a3a' : '#5aaa4a', roughness: 0.8, flatShading: true }), Math.cos(a) * 0.15, 0.5 + (i % 3) * 0.18, Math.sin(a) * 0.15, { p: pl, ink: 'none' }); } }
  const lampL = new T.PointLight('#ffd8a0', 0, 6); lampL.position.set(-0.72, 1.3, DZ - 0.2); lampL.userData.k = 2; root.add(lampL); lamps.push(lampL);
  root.updateMatrixWorld(true); mergeStatic(T, root);
  // overlap QA: merged meshes span the room, so their boxes swallow people standing behind / beside the desk (the triangle contact check still sees them)
  { const sp = []; for (let x = -1.9; x <= 1.9; x += 0.4) for (const z of [-2.3, -2.0, -1.75]) for (const y of [0.5, 1.0, 1.5]) sp.push(V(x, y, z)); for (let x = -1.9; x <= 1.9; x += 0.4) sp.push(V(x, 1.35, -1.6), V(x, 1.6, -1.6)); for (const [x, z] of [[1.2, -1.23], [1.0, -0.6], [0.3, -0.5]]) for (const y of [0.4, 0.8]) sp.push(V(x, y, z));
    root.updateMatrixWorld(true); root.traverse((m) => { if (!m.isMesh || m.userData.keep) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld), sz = bb.getSize(new T.Vector3());
      if ([sz.x, sz.y, sz.z].filter((d) => d > 0.6).length >= 2 && sp.some((p) => bb.containsPoint(root.localToWorld(p.clone())))) m.userData.noCheck = true; }); }
  const marks = { desk: V(0, DT, DZ), veeck: V(0.05, 0, DZ - 0.75), front: V(0.15, 0, DZ + 1.05), book: V(-0.15, DT + 0.012, DZ + 0.05), contract: V(0.2, DT + 0.004, DZ + 0.22),
    door: V(XR - 0.1, 0, DZ0 + DW / 2), doorOut: V(XR + 1.6, 0, DZ0 + DW / 2), chart: V(CHX, 0, ZB + 0.45), floor: V(0.6, 0, 1.2), window: V((WX0 + WX1) / 2, (WY0 + WY1) / 2, ZB) };
  const update = (t, s = {}) => { fan.rotation.y = t * 2.4; const dk = typeof s.door === 'function' ? s.door(t) : (s.door ?? 0); doorP.userData.leaf.rotation.y = -1.7 * clamp(dk);
    const ck = typeof s.chart === 'function' ? s.chart(t) : (s.chart ?? 0); chMark.visible = ck > 0.001; chMark.scale.setScalar(Math.max(0.001, pop(ck))); PENS.forEach((p, i) => { p.rotation.z = -0.08 + 0.02 * Math.sin(t * 1.3 + i); }); };
  update(0, {});
  root.userData = { kind: 'office51', indoor: true, light: JSON.parse(JSON.stringify(LIGHT_OFFICE)), sunDir: new T.Vector3(-0.3, 0.75, 0.6).normalize(), lamps, skipTone: skip, fog: LIGHT_OFFICE.env.fog, noClouds: true, update, marks, chartTop: (ft) => V(CHX, ft * 0.3048, ZB + 0.05) };
  return root; }

// ================================================================ PROPS ==============================================
// the strike zone: a glowing translucent box with bright edge bars, tags, a BALL counter, a STRIKE! flash and a ruler
export function strikeZone(T, o = {}) { const g = new T.Group(); g.name = 'strikeZone'; const col = o.color ?? '#ffd23a';
  const fillM = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  const fill = new T.Mesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), fillM); fill.renderOrder = 5; g.add(fill);
  const edgeM = new T.MeshBasicMaterial({ color: '#fff4b0', toneMapped: false, transparent: true, depthWrite: false }), bars = [];
  for (let i = 0; i < 12; i++) { const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), edgeM); b.renderOrder = 6; g.add(b); bars.push(b); }
  const glowM = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending }), halo = new T.Mesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), glowM); halo.renderOrder = 4; g.add(halo);
  const tag = label(T, 'STRIKE ZONE', { h: o.tagH ?? 0.2, bg: '#ffd23a', fill: INK, cw: 1024, ch: 220 }), knees = label(T, 'KNEES', { h: (o.tagH ?? 0.2) * 0.75, bg: '#ffffff', fill: INK, cw: 640, ch: 220 }), chest = label(T, 'CHEST', { h: (o.tagH ?? 0.2) * 0.75, bg: '#ffffff', fill: INK, cw: 640, ch: 220 });
  const count = label(T, 'BALL 1', { h: o.countH ?? 0.32, bg: '#ffffff', fill: '#1f6a3a', cw: 900, ch: 240 }), strike = label(T, 'STRIKE!', { h: o.countH ?? 0.32, bg: '#d8261c', fill: '#ffffff', stroke: INK, cw: 900, ch: 240 });
  const ruler = new T.Group(); { const tex = canvasTex(T, 128, 512, (x, w, h) => { x.fillStyle = '#ffe08a'; x.fillRect(0, 0, w, h); x.strokeStyle = INK; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = INK; for (let i = 0; i <= 16; i++) { const y = h - 8 - i * (h - 16) / 16; x.fillRect(4, y - 2, i % 4 === 0 ? 70 : 36, 4); } });
    const rm = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), new T.MeshBasicMaterial({ map: tex, toneMapped: false, depthTest: false, transparent: true })); rm.renderOrder = 21; ruler.add(rm); ruler.userData.m = rm;
    const rl = label(T, '1.5 IN', { h: o.rulerH ?? 0.12, bg: '#ff3b30', fill: '#ffffff', cw: 700, ch: 220 }); ruler.add(rl); ruler.userData.l = rl; }
  g.add(tag, knees, chest, count, strike, ruler);
  const dots = []; const dotM = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true, depthWrite: false }); for (let i = 0; i < 24; i++) { const d = new T.Mesh(new T.SphereGeometry(1, 8, 6), dotM); d.renderOrder = 6; g.add(d); dots.push(d); }
  hidden(g); g.traverse(q => { q.castShadow = false; q.receiveShadow = false; });
  const st = { y0: 0.5, y1: 1.2, w: 0.5, d: 0.43, glow: 1, fill: 1, pulse: 0, label: 0, tags: 0, count: 0, countK: 0, strike: 0, ruler: 0, rulerText: '1.5 IN', t: o.t ?? 0.018, tagX: -0.7, tagS: 1, chestTag: 1, cam: null };
  g.userData.set = (q = {}) => { Object.assign(st, q); const { y0, w, d, glow } = st, h = Math.max(0.004, st.y1 - st.y0), on = glow > 0.001; g.visible = on; if (!on) return;
    const pulse = 1 + 0.25 * st.pulse; fill.scale.set(w, h, d); fill.position.y = y0; fillM.opacity = 0.26 * glow * st.fill * pulse;
    halo.scale.set(w + 0.06, h + 0.06, d + 0.06); halo.position.y = y0 - 0.03; glowM.opacity = 0.18 * glow * pulse * st.fill;
    const t = st.t; edgeM.opacity = glow; let i = 0; const B = (sx, sy, sz, x, y, z) => { const b = bars[i++]; b.scale.set(sx, sy, sz); b.position.set(x, y, z); };
    for (const sy of [0, 1]) for (const sz of [-1, 1]) B(w + t, t, t, 0, y0 + sy * h, sz * d / 2);
    for (const sy of [0, 1]) for (const sx of [-1, 1]) B(t, t, d + t, sx * w / 2, y0 + sy * h, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(t, h + t, t, sx * w / 2, y0 + h / 2, sz * d / 2);
    const lk = st.label; tag.visible = lk > 0.01; tag.material.opacity = clamp(lk * 2); const ts = pop(lk); tag.scale.set(tag.userData.w0 ??= tag.scale.x, tag.userData.h0 ??= tag.scale.y, 1); tag.scale.multiplyScalar(Math.max(0.001, ts * st.tagS)); tag.position.set(w / 2 + 0.04, st.y1 + 0.16, 0); tag.center.set(0.1, 0.5);
    const tk = st.tags; for (const [lb, yy, kk] of [[knees, y0, tk], [chest, st.y1, Math.min(tk, st.chestTag)]]) { lb.visible = kk > 0.01; lb.userData.w0 ??= lb.scale.x; lb.userData.h0 ??= lb.scale.y; lb.scale.set(lb.userData.w0, lb.userData.h0, 1).multiplyScalar(Math.max(0.001, pop(kk) * st.tagS)); lb.position.set(w / 2 + 0.05, yy, 0); lb.center.set(0, 0.5); }
    dots.forEach((dd, j) => { const row = j < 12 ? y0 : st.y1, f = (j % 12) / 12; dd.visible = (j < 12 ? tk : Math.min(tk, st.chestTag)) > 0.01 && f < (j < 12 ? tk : Math.min(tk, st.chestTag)); dd.scale.setScalar(0.014); dd.position.set(-w / 2 - f * Math.abs(st.tagX), row, 0); });
    count.visible = st.count > 0 && st.countK > 0.01; if (count.visible) { count.userData.text(`BALL ${st.count}`); count.userData.w0 ??= count.scale.x; count.userData.h0 ??= count.scale.y; count.scale.set(count.userData.w0, count.userData.h0, 1).multiplyScalar(Math.max(0.001, pop(st.countK) * st.tagS)); count.position.set(0, st.y1 + (o.countY ?? 0.55), 0); }
    strike.visible = st.strike > 0.01; if (strike.visible) { strike.userData.w0 ??= strike.scale.x; strike.userData.h0 ??= strike.scale.y; strike.scale.set(strike.userData.w0, strike.userData.h0, 1).multiplyScalar(Math.max(0.001, pop(st.strike))); strike.position.set(0, st.y1 + (o.countY ?? 0.55), 0); strike.material.opacity = clamp(st.strike * 3); }
    ruler.visible = st.ruler > 0.01; if (ruler.visible) { const rk = pop(st.ruler), rh = Math.max(0.03, h) * 1.0; ruler.userData.m.scale.set(rh * 0.28 + 0.03, rh, 1); ruler.position.set(-w / 2 - 0.08, y0, d / 2 + 0.02); ruler.scale.setScalar(Math.max(0.001, rk));
      ruler.userData.l.userData.text(st.rulerText); ruler.userData.l.position.set(-0.05, rh + 0.1, 0); ruler.userData.l.center.set(0.8, 0.5); if (st.cam) ruler.quaternion.copy(st.cam.quaternion); } };
  g.userData.set({}); return g; }
// a baseball with a motion streak
export function baseball(T, o = {}) { const g = new T.Group(); g.name = 'baseball51'; const R = o.r ?? 0.045, spin = new T.Group(); g.add(spin);
  const tex = cache(T, 'ballTex', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8261c'; x.lineWidth = 7; for (const s of [0, 1]) { x.beginPath(); for (let i = 0; i <= 64; i++) { const u = i / 64, y = h / 2 + Math.sin(u * TAU * 2 + s * Math.PI) * h * 0.28; i ? x.lineTo(u * w + s * w / 4, y) : x.moveTo(u * w + s * w / 4, y); } x.stroke(); }
    x.lineWidth = 3; for (let i = 0; i < 64; i++) { const u = i / 64, y = h / 2 + Math.sin(u * TAU * 2) * h * 0.28; x.beginPath(); x.moveTo(u * w - 5, y - 6); x.lineTo(u * w + 5, y + 6); x.stroke(); } }));
  const b = new T.Mesh(new T.SphereGeometry(R, 20, 14), new T.MeshStandardMaterial({ map: tex, roughness: 0.45 })); b.castShadow = true; b.userData.inkClass = 'world'; spin.add(b);
  const stM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }); const streak = new T.Mesh(new T.CylinderGeometry(R * 0.95, 0.002, 1, 12, 1, true).translate(0, -0.5, 0), stM); streak.renderOrder = 3; g.add(streak);
  noChk(g); g.userData.r = R; const up = new T.Vector3(0, 1, 0), Vd = new T.Vector3();
  g.userData.fly = (pos, vel, sp = 0) => { g.visible = true; g.position.copy(pos); spin.rotation.set(sp, sp * 0.3, 0); const v = vel ? vel.length() : 0;
    streak.visible = v > 1; if (streak.visible) { Vd.copy(vel).normalize(); streak.quaternion.setFromUnitVectors(up, Vd.clone().negate()); streak.scale.set(1, Math.min(1.6, v * 0.05), 1); streak.quaternion.setFromUnitVectors(up, Vd.negate()); } g.updateMatrixWorld(true); };
  return g; }
export function bat(T, o = {}) { const b = BP.bat(T); const s = o.scale ?? 1; b.scale.setScalar(s); b.userData.len = 0.86 * s; const g = new T.Group(); g.add(b); g.name = 'bat51'; g.userData.len = 0.86 * s; noChk(g); return g; }
// a held bat: knob at the hand, pointing along dir (world)
export function holdBat(b, hand, dir) { const T = b.position.constructor; b.visible = true; b.position.copy(hand); const up = new T(0, 1, 0); b.quaternion.setFromUnitVectors(up, dir.clone().normalize()); b.updateMatrixWorld(true); }
// a dotted glowing path from home to first base
export function basePath(T) { const g = new T.Group(); g.name = 'basePath'; const N = 34, m = new T.MeshBasicMaterial({ color: '#ffe04a', toneMapped: false }), dashes = [];
  for (let i = 0; i < N; i++) { const d = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.01, 12), m); const f = (i + 0.5) / N; d.position.set(19.4 * f, 0.04, -19.4 * f); g.add(d); dashes.push(d); }
  const arrow = new T.Mesh(new T.ConeGeometry(0.35, 0.8, 3).rotateX(-Math.PI / 2).rotateZ(0), m); arrow.rotation.set(-Math.PI / 2, 0, Math.PI / 4 + Math.PI); arrow.position.set(18.6, 0.05, -18.6); g.add(arrow);
  hidden(g); g.traverse(q => { q.castShadow = false; });
  g.userData.set = (k) => { g.visible = k > 0.001; dashes.forEach((d, i) => { const f = (i + 0.5) / N; d.visible = f < k; d.scale.setScalar(clamp((k - f) * 20)); }); arrow.visible = k > 0.97; }; g.userData.set(0); return g; }
// the rule book
function pageTex(T, kind) { return cache(T, 'page' + kind, () => canvasTex(T, 512, 640, (x, w, h) => { x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, w, h); const r = K.rng(kind.length * 7 + 3);
  x.fillStyle = INK; x.font = FONT(36); x.textAlign = 'left'; x.textBaseline = 'middle';
  if (kind === 'rules') { x.fillText('PLAYER RULES', 40, 60); x.fillStyle = 'rgba(30,30,40,.55)'; for (let i = 0; i < 4; i++) x.fillRect(40, 120 + i * 34, 300 + r() * 120, 12);
    x.fillStyle = INK; x.font = FONT(34); x.fillText('AGE ............ ANY', 40, 300); x.fillText('WEIGHT ...... ANY', 40, 370); x.fillText('HEIGHT ....... ', 40, 440); x.fillStyle = 'rgba(30,30,40,.55)'; for (let i = 0; i < 3; i++) x.fillRect(40, 510 + i * 34, 260 + r() * 140, 12); }
  else { x.fillText(kind === 'L' ? 'RULE 2' : 'RULE 7', 40, 60); x.fillStyle = 'rgba(30,30,40,.55)'; for (let i = 0; i < 15; i++) x.fillRect(40, 110 + i * 34, 330 + r() * 110, 12); }
  x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(kind === 'L' ? w - 30 : 0, 0, 30, h); })); }
export function ruleBook(T) { const M = mats(T), g = new T.Group(); g.name = 'ruleBook'; const W = 0.2, D = 0.27, TH = 0.05;
  const coverTex = cache(T, 'rbCover', () => canvasTex(T, 512, 690, (x, w, h) => { x.fillStyle = '#1f3a8a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0b04a'; x.lineWidth = 14; x.strokeRect(24, 24, w - 48, h - 48); x.fillStyle = '#e0b04a'; x.font = FONT(64); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('OFFICIAL', w / 2, 200); x.fillText('BASEBALL', w / 2, 290); x.fillText('RULES', w / 2, 380); x.beginPath(); x.arc(w / 2, 520, 60, 0, TAU); x.lineWidth = 8; x.stroke(); }));
  const covM = new T.MeshStandardMaterial({ map: coverTex, roughness: 0.5 }), insideM = new T.MeshStandardMaterial({ color: '#1f3a8a', roughness: 0.5 }), blockM = M.paper;
  // two halves hinged on the spine (z axis at x 0): each a cover board + a page block; pages lie on the block tops
  const half = (sd) => { const h = new T.Group(); const kk = makeKit(T, h); const cv = kk.box(W, 0.006, D, covM, sd * W / 2, 0.003, 0, { r: 0.002 }); const bl = kk.box(W - 0.01, TH / 2 - 0.006, D - 0.012, blockM, sd * (W / 2 - 0.004), (TH / 2) / 2 + 0.003, 0, { r: 0.003 });
    const pg = kk.mesh(new T.PlaneGeometry(W - 0.012, D - 0.014), new T.MeshStandardMaterial({ map: pageTex(T, sd < 0 ? 'L' : 'rules'), roughness: 0.8 }), sd * (W / 2 - 0.004), TH / 2 + 0.0015, 0, { rot: [-Math.PI / 2, 0, 0], ink: 'none', cast: false }); h.userData.pg = pg; return h; };
  const L = half(-1), R = half(1); g.add(L, R); const spine = new T.Mesh(new T.CylinderGeometry(TH / 2, TH / 2, D, 12, 1, false, 0, Math.PI), insideM); spine.rotation.set(Math.PI / 2, 0, 0); spine.position.y = TH / 2; g.add(spine);
  // a flipping page (a thin plane hinged at the spine)
  const flipG = new T.Group(); flipG.position.y = TH / 2 + 0.003; g.add(flipG); const fp = new T.Mesh(new T.PlaneGeometry(W - 0.012, D - 0.014).translate((W - 0.012) / 2, 0, 0), new T.MeshStandardMaterial({ map: pageTex(T, 'R2'), roughness: 0.8, side: T.DoubleSide })); fp.rotation.x = -Math.PI / 2; flipG.add(fp);
  // highlight sweep and "?" on the HEIGHT line of the right page (page-local: the line is at v = 440 / 640)
  const hiM = new T.MeshBasicMaterial({ color: '#ffe04a', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }); const hi = new T.Mesh(new T.PlaneGeometry(1, 0.026).translate(0.5, 0, 0), hiM); hi.rotation.x = -Math.PI / 2; R.add(hi);
  const q = label(T, '?', { h: 0.09, fill: '#ff3b30', cw: 256, ch: 256 }); R.add(q);
  noChk(g); keepAll(g); g.traverse(o2 => { if (o2.isMesh) o2.castShadow = true; });
  g.userData.set = ({ open = 1, flip = 0, hi: hk = 0 } = {}) => { const a = (1 - clamp(open)) * Math.PI / 2 * 0.98; L.rotation.z = -a; R.rotation.z = a; spine.visible = open > 0.02;
    const f = flip % 1, n = Math.floor(flip); flipG.visible = flip > 0 && f > 0.01 && f < 0.99 && open > 0.9; flipG.rotation.z = Math.PI * sstep(0, 1, f); fp.material.map = pageTex(T, n % 2 ? 'L' : 'R2');
    const y = TH / 2 + 0.002, zz = -(D - 0.014) / 2 + (440 / 640) * (D - 0.014); hi.visible = hk > 0.01; hi.position.set(0.012, y, zz); hi.scale.set(Math.max(0.001, (W - 0.03) * clamp(hk * 1.4)), 1, 1);
    q.visible = hk > 0.6; q.position.set(W - 0.035, y + 0.05, zz); q.scale.set(0.09, 0.09, 1).multiplyScalar(Math.max(0.001, pop((hk - 0.6) / 0.4))); };
  g.userData.set({ open: 0 }); return g; }
// the contract sheet
export function contract(T) { const g = new T.Group(); g.name = 'contract'; const W = 0.22, D = 0.3;
  const tex = canvasTex(T, 512, 700), x = tex.userData.ctx; let key = '';
  const draw = (sign, stamp, appr) => { const k2 = `${sign.toFixed(2)}|${stamp > 0.5}|${appr > 0.5}`; if (k2 === key) return; key = k2; const w = 512, h = 700; x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28);
    x.fillStyle = INK; x.font = FONT(50); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PLAYER', w / 2, 80); x.fillText('CONTRACT', w / 2, 140); x.fillStyle = 'rgba(30,30,40,.5)'; const r = K.rng(3); for (let i = 0; i < 10; i++) x.fillRect(50, 210 + i * 30, 330 + r() * 80, 11);
    x.fillStyle = INK; x.fillRect(60, 590, 390, 5); x.font = FONT(24); x.textAlign = 'left'; x.fillText('SIGNED', 60, 620);
    if (sign > 0) { x.strokeStyle = '#1f3a9a'; x.lineWidth = 7; x.beginPath(); const N = Math.floor(80 * sign); for (let i = 0; i <= N; i++) { const u = i / 80, px = 80 + u * 340, py = 560 + Math.sin(u * 28) * 18 * (1 - u * 0.4) - u * 10 + (u > 0.55 ? Math.sin(u * 60) * 8 : 0); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    const st = (txt, col) => { x.save(); x.translate(w / 2, 330); x.rotate(-0.3); x.strokeStyle = col; x.lineWidth = 14; x.strokeRect(-200, -70, 400, 140); x.fillStyle = col; x.font = FONT(110); x.textAlign = 'center'; x.fillText(txt, 0, 8); x.restore(); };
    if (stamp > 0.5) st('VOID', '#d8261c'); if (appr > 0.5) st('OK', '#1f8a3a'); tex.needsUpdate = true; };
  const m = new T.Mesh(new T.BoxGeometry(W, 0.002, D), [null, null, new T.MeshStandardMaterial({ map: tex, roughness: 0.8 }), null, null, null].map(q => q || new T.MeshStandardMaterial({ color: '#efe8d4' }))); m.castShadow = true; g.add(m); noChk(g);
  g.userData.set = ({ sign = 0, stamp = 0, approved = 0 } = {}) => draw(sign, stamp, approved); g.userData.set({}); return g; }
export function pen(T) { const M = mats(T), g = new T.Group(); g.name = 'pen'; const k = makeKit(T, g); k.cyl(0.006, 0.0075, 0.13, M.black, 0, 0.075, 0, { seg: 10 }); k.cyl(0.0078, 0.0078, 0.02, M.brass, 0, 0.12, 0, { seg: 10 }); k.cyl(0.001, 0.005, 0.014, M.brass, 0, 0.007, 0, { seg: 8 }); noChk(g); keepAll(g); return g; }
export function bulb(T) { const tex = cache(T, 'bulbT', () => canvasTex(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.translate(w / 2, h / 2 + 20); x.strokeStyle = '#ffd23a'; x.lineWidth = 16; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * 0.36; if (Math.abs(i - 4.5) > 4) continue; x.beginPath(); x.moveTo(Math.cos(a) * 140, Math.sin(a) * 140 - 40); x.lineTo(Math.cos(a) * 210, Math.sin(a) * 210 - 40); x.stroke(); }
  x.fillStyle = '#fff07a'; x.strokeStyle = INK; x.lineWidth = 14; x.beginPath(); x.arc(0, -40, 100, Math.PI * 0.78, Math.PI * 2.22); x.lineTo(40, 100); x.lineTo(-40, 100); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#9aa0aa'; x.fillRect(-42, 100, 84, 50); x.strokeRect(-42, 100, 84, 50); x.beginPath(); x.moveTo(-42, 125); x.lineTo(42, 125); x.stroke();
  x.strokeStyle = '#e8a01a'; x.lineWidth = 8; x.beginPath(); x.moveTo(-25, 60); x.lineTo(-15, -20); x.lineTo(0, 10); x.lineTo(15, -20); x.lineTo(25, 60); x.stroke(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.ellipse(-45, -80, 18, 30, 0.5, 0, TAU); x.fill(); }));
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true, toneMapped: false })); s.renderOrder = 22; hidden(s); s.userData.h = 0.5;
  s.userData.set = (k) => { s.visible = k > 0.001; const sc = s.userData.h * Math.max(0.001, pop(k)); s.scale.set(sc, sc, 1); }; s.userData.set(0); return s; }
// the giant 50 cake on a trailer
export function cake(T) { const M = mats(T), g = new T.Group(); g.name = 'cake50'; const k = makeKit(T, g), TY = 0.55;
  // trailer: deck, frame, 4 wheels, hitch bar toward +z
  const wheels = []; k.box(2.6, 0.12, 2.6, M.trailer, 0, TY - 0.06, 0, { r: 0.03 }); k.box(2.7, 0.14, 0.12, M.white, 0, TY - 0.1, 1.33, { r: 0.02 }); k.box(2.7, 0.14, 0.12, M.white, 0, TY - 0.1, -1.33, { r: 0.02 });
  for (const sx of [-1, 1]) for (const sz of [-0.85, 0.85]) { const w = new T.Group(); w.position.set(sx * 1.36, 0.26, sz); g.add(w); const wk = makeKit(T, w); wk.cyl(0.26, 0.26, 0.16, M.rubber, 0, 0, 0, { seg: 20, rot: [0, 0, Math.PI / 2] }); wk.cyl(0.14, 0.14, 0.17, M.white, 0, 0, 0, { seg: 14, rot: [0, 0, Math.PI / 2] }); for (let i = 0; i < 4; i++) wk.box(0.172, 0.04, 0.24, M.red, 0, 0, 0, { r: 0, rot: [i * Math.PI / 4, 0, 0] }); keepAll(w); wheels.push(w); }
  k.box(0.1, 0.08, 1.2, M.dark, 0, 0.42, 1.9, { r: 0.02 }); k.cyl(0.06, 0.06, 0.08, M.steel, 0, 0.42, 2.5, { seg: 12 });
  // hollow tiers (open tubes) with frosting rims; ledges between tiers; the top tier is the lid
  const tiers = [[1.1, 0.8, M.pink], [0.86, 0.5, M.cakeY]], walls = new T.Group(); g.add(walls); const wk = makeKit(T, walls); let y = TY;
  for (const [R, H, m] of tiers) { wk.mesh(new T.CylinderGeometry(R, R, H, 40, 1, true), m, 0, y + H / 2, 0, { ink: 'box' }); wk.mesh(new T.CylinderGeometry(R - 0.06, R - 0.06, H, 40, 1, true), M.cakeY, 0, y + H / 2, 0, { ink: 'none' }).material.side = T.BackSide;
    wk.mesh(new T.TorusGeometry(R, 0.06, 8, 40).rotateX(Math.PI / 2), M.frost, 0, y + H, 0, { ink: 'none' }); wk.mesh(new T.TorusGeometry(R, 0.05, 8, 40).rotateX(Math.PI / 2), M.frost, 0, y + 0.03, 0, { ink: 'none' });
    for (let i = 0; i < 18; i++) { const a = i * TAU / 18; const d = wk.sph(0.055, M.frost, Math.sin(a) * (R + 0.01), y + H - 0.08 - (i % 3) * 0.04, Math.cos(a) * (R + 0.01), { seg: 8 }); d.scale.set(1, 1.6, 0.6); d.lookAt(0, d.position.y, 0); }
    y += H; }
  // ledge rings between tiers (annulus from the upper tier radius to the lower) and the cavity floor
  { const ring = (r0, r1, yy, m) => { const geo = new T.RingGeometry(r0, r1, 40).rotateX(-Math.PI / 2); wk.mesh(geo, m, 0, yy, 0, { ink: 'none' }).material.side = T.DoubleSide; };
    ring(0.86, 1.1, TY + 0.8, M.frost); ring(0.6, 0.86, TY + 1.3, M.frost); wk.mesh(new T.CircleGeometry(1.05, 32).rotateX(-Math.PI / 2), M.cakeY, 0, TY + 0.005, 0, { ink: 'none' }); }
  // "50" on the front of the bottom tier, candy dots
  { const tx = canvasTex(T, 1024, 384, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = FONT(330); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 34; x.strokeStyle = INK; x.strokeText('50', w / 2, h / 2 + 20); x.fillStyle = '#ffd23a'; x.fillText('50', w / 2, h / 2 + 20); x.lineWidth = 10; x.strokeStyle = '#ffffff'; x.strokeText('50', w / 2, h / 2 + 20); x.fillStyle = '#ff3b30'; x.fillText('50', w / 2, h / 2 + 20); });
    const geo = new T.CylinderGeometry(1.115, 1.115, 0.62, 40, 1, true, -0.75, 1.5); const m = wk.mesh(geo, new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.5, depthWrite: false }), 0, TY + 0.42, 0, { ink: 'none', cast: false }); m.userData.noCheck = true;
    for (let i = 0; i < 26; i++) { const a = i * TAU / 26 + 0.12, yy = TY + 0.15 + (i % 2) * 0.55; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.8 && yy > TY + 0.3) continue; wk.sph(0.045, [M.cakeB, M.red, M.yellow, M.white][i % 4], Math.sin(a) * 1.115, yy, Math.cos(a) * 1.115, { seg: 8 }); } }
  // the lid: the top tier (closed top) + candles, hinged at the back edge (-z)
  const LR = 0.6, LH = 0.32, LY = TY + 1.3, lidP = new T.Group(); lidP.position.set(0, LY, -LR); g.add(lidP); const lid = new T.Group(); lid.position.set(0, 0, LR); lidP.add(lid); const lk = makeKit(T, lid);
  lk.cyl(LR, LR, LH, M.cakeB, 0, LH / 2, 0, { seg: 40 }); lk.mesh(new T.TorusGeometry(LR, 0.05, 8, 40).rotateX(Math.PI / 2), M.frost, 0, LH, 0, { ink: 'none' }); lk.mesh(new T.TorusGeometry(LR, 0.045, 8, 40).rotateX(Math.PI / 2), M.frost, 0, 0.02, 0, { ink: 'none' });
  const flames = []; for (let i = 0; i < 7; i++) { const a = i * TAU / 7, rr = i === 6 ? 0 : 0.36, cx = Math.sin(a) * rr, cz = Math.cos(a) * rr; lk.cyl(0.03, 0.03, 0.26, [M.red, M.white, M.yellow][i % 3], cx, LH + 0.13, cz, { seg: 8 }); const f = lk.sph(0.035, M.flame, cx, LH + 0.3, cz, { seg: 8 }); f.scale.set(1, 1.7, 1); flames.push(f); }
  keepAll(lidP); walls.updateMatrixWorld(true);
  g.updateMatrixWorld(true); const merged = new T.Group(); noChk(g);
  // the container surfaces for QA (walls + floor + lid shell) should be checked: re-enable noCheck=false on the tier walls and lid
  walls.traverse(q => { if (q.isMesh) q.userData.noCheck = false; }); lid.traverse(q => { if (q.isMesh) q.userData.noCheck = false; });
  const marks = { inside: new T.Vector3(0, TY + 0.01, 0), top: new T.Vector3(0, LY, 0), hitch: new T.Vector3(0, 0.42, 2.5) };
  g.userData = { kind: 'cake50', marks, parts: { lid, walls }, height: LY + LH,
    set({ lid: lk2 = 0, wheel = 0, t = 0 } = {}) { const a = sstep(0, 1, lk2); lidP.rotation.x = -1.9 * a; lidP.position.y = LY + 0.25 * Math.sin(Math.PI * clamp(lk2)); wheels.forEach(w => { w.rotation.x = wheel; }); flames.forEach((f, i) => { f.scale.set(1 + 0.15 * Math.sin(t * 17 + i), 1.7 + 0.3 * Math.sin(t * 23 + i * 2), 1); }); } };
  g.userData.set({}); return g; }

// ================================================================ CAST ===============================================
export const EDDIE_SCALE = 0.59;
export const eddieSpec = (o = {}) => ({ bean: true, seed: 701, hat: 'flatcap', hatC: BROWN, hair: '#1a1214', hairStyle: 'side', brows: 'thick', costume: { base: HOMEW, collar: BROWN, buttons: BROWN, belt: BROWN, buckle: ORANGE, trousers: HOMEW, seed: 701 }, sleeve: HOMEW, legC: BROWN, shoe: '#17121c', _sb: { role: 'player', side: 'home', num: '1/8', scale: EDDIE_SCALE }, ...o });
export const eddieSuitSpec = (o = {}) => ({ bean: true, seed: 701, hat: 'homburg', hatC: '#4a3a5a', hair: '#1a1214', hairStyle: 'side', brows: 'thick', costume: { base: '#5a4a7a', shirt: '#ffffff', cravat: '#d8282a', buttons: '#2a2236', trousers: '#5a4a7a', seed: 701 }, sleeve: '#5a4a7a', legC: '#3a3050', shoe: '#17121c', _sb: { role: 'civvy', scale: EDDIE_SCALE }, ...o });
export const veeckSpec = (o = {}) => ({ bean: true, seed: 702, hat: 'none', hair: '#a86a32', hairStyle: 'bowl', wide: 1.04, brows: 'thick', costume: { base: '#f2d27a', shirt: '#fbf3d6', collar: '#fbf3d6', trousers: '#6a5a4a', belt: '#3a2a22', buckle: '#e0b04a', seed: 702 }, sleeve: '#f2d27a', legC: '#6a5a4a', shoe: '#3a2418', _sb: { role: 'owner' }, ...o });
export const pitcherSpec = (o = {}) => ({ bean: true, seed: 703, hat: 'flatcap', hatC: DNAVY, hair: '#5a3a22', hairStyle: 'side', wide: 1.08, brows: 'thick', costume: { base: ROADG, collar: DNAVY, buttons: DNAVY, belt: DNAVY, buckle: '#d8c8a0', trousers: ROADG, seed: 703 }, sleeve: ROADG, legC: DNAVY, shoe: '#17121c', _sb: { role: 'player', side: 'road', num: '17', scale: 1.06 }, ...o });
export const catcherSpec = (o = {}) => ({ bean: true, seed: 704, hat: 'flatcap', hatC: DNAVY, hair: '#3a2416', hairStyle: 'side', wide: 1.12, costume: { base: ROADG, collar: DNAVY, buttons: DNAVY, belt: DNAVY, trousers: ROADG, seed: 704 }, sleeve: ROADG, legC: DNAVY, shoe: '#17121c', _sb: { role: 'catcher', side: 'road', num: '9' }, ...o });
export const umpSpec = (o = {}) => ({ bean: true, seed: 705, hat: 'flatcap', hatC: '#1a1a22', hair: '#6a4a2a', hairStyle: 'side', tache: true, tacheC: '#5a3a22', brows: 'thick', wide: 1.1, costume: { base: '#22232c', collar: '#ffffff', cravat: '#17121c', buttons: '#c8b070', trousers: '#2a2a34', seed: 705 }, sleeve: '#22232c', legC: '#2a2a34', shoe: '#17121c', _sb: { role: 'ump' }, ...o });
export const batterSpec = (i = 0, o = {}) => ({ bean: true, seed: 710 + i, hat: 'flatcap', hatC: BROWN, hair: ['#c8944a', '#3a2416', '#1a1214'][i % 3], hairStyle: 'side', tache: i % 3 === 1, tacheC: '#6a3a1e', costume: { base: HOMEW, collar: BROWN, buttons: BROWN, belt: BROWN, buckle: ORANGE, trousers: HOMEW, seed: 710 + i }, sleeve: HOMEW, legC: BROWN, shoe: '#17121c', _sb: { role: 'player', side: 'home', num: String([7, 24, 5][i % 3]) }, ...o });
export const managerSpec = (o = {}) => batterSpec(1, { seed: 715, tache: true, wide: 1.1, _sb: { role: 'player', side: 'home', num: '2' }, ...o });
const FANS51 = [{ hat: 'homburg', hatC: '#5a5a66', costume: { base: '#3a3a48', collar: '#ffffff', cravat: '#c8202c' } }, { hat: 'straw', hatC: '#e8c878', costume: { base: '#f2f0ea', collar: '#ffffff', cravat: '#1f3f8a' } }, { hat: 'flatcap', hatC: '#8a7a5a', costume: { base: '#6a8ac8', braces: '#c8202c' } }, { hat: 'bowler', hatC: '#2a2628', costume: { base: '#8a4a2a', collar: '#ffffff', cravat: '#ffd23a' } }];
export const fanSpec = (i = 0, o = {}) => { const F = FANS51[i % FANS51.length]; return { bean: true, seed: 720 + i, hair: '#3a2a22', hairStyle: 'side', tache: i % 3 === 1, hat: F.hat, hatC: F.hatC, costume: { trousers: '#4a4a58', seed: 720 + i, ...F.costume }, sleeve: F.costume.base, legC: '#4a4a58', shoe: '#2a1a14', ...o }; };
function torsoOf(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
// jersey: trim stripes down the button line, an invented crest on the chest, a number on the back (seen at u 0 / 1)
export function jersey(T, c, o = {}) { const tm = torsoOf(c); if (!tm) return c; const cv = tm.material.map.image, x = cv.getContext('2d'), S2 = cv.width, home = o.side !== 'road';
  const trim = home ? BROWN : DNAVY, trim2 = home ? ORANGE : '#d8282a', crest = o.crest ?? (home ? 'SL' : 'D');
  x.fillStyle = trim2; x.fillRect(S2 / 2 - 22, 0, 8, 380); x.fillRect(S2 / 2 + 14, 0, 8, 380);
  x.save(); x.translate(S2 / 2 + 92, 150); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (home) { x.font = FONT(78); x.lineWidth = 12; x.strokeStyle = trim2; x.strokeText(crest, 0, 0); x.fillStyle = trim; x.fillText(crest, 0, 0); }
  else { x.font = FONT(96); x.lineWidth = 10; x.strokeStyle = '#ffffff'; x.strokeText(crest, 0, 0); x.fillStyle = trim; x.fillText(crest, 0, 0); }
  x.restore();
  if (o.num) { x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const fs = o.num.length > 2 ? 92 : 130; x.font = FONT(fs); x.lineWidth = 14; x.strokeStyle = trim2; x.fillStyle = trim;
    for (const u of [0.0, 1.0]) { x.strokeText(o.num, u * S2, 240, 220); x.fillText(o.num, u * S2, 240, 220); } x.restore(); }
  x.fillStyle = 'rgba(20,20,40,.1)'; for (let u = 0; u < S2; u += 24) x.fillRect(u, 0, 2, S2);   // pinstripe-ish weave
  tm.material.map.needsUpdate = true; return c; }
// gear: chest protectors (catcher, ump), a catcher's mask and mitt, a mitt for the pitcher
export function kit(T, c, o = {}) { mats(T); const sb = { ...(c.spec._sb || {}), ...o }; c.userData = c.userData || {}; c.userData.sb = sb;
  if (sb.role === 'player' || sb.role === 'catcher') jersey(T, c, { side: sb.side, num: sb.num });
  if (c.hat && sb.role !== 'owner' && sb.role !== 'civvy') BP.capBill(T, c, { color: c.spec.hatC });
  const flatM = (col, e = 0.7) => { const cc = new T.Color(col); return new T.MeshToonMaterial({ color: cc.clone().multiplyScalar(0.45), emissive: cc.clone().multiplyScalar(e) }); };
  const gear = (m) => { m.castShadow = false; m.userData.noCheck = true; return m; };
  if (sb.role === 'catcher' || sb.role === 'ump') { const cp = gear(new T.Mesh(new T.SphereGeometry(1, 18, 12, 0, TAU, 0, Math.PI), flatM(sb.role === 'ump' ? '#3a3a46' : '#2a3a6a', 0.55))); cp.scale.set(0.2, 0.24, 0.07); cp.position.set(0, 1.12, 0.16); c.body.add(cp);
    for (let i = 0; i < 3; i++) { const rib = gear(new T.Mesh(new T.BoxGeometry(0.3, 0.012, 0.02), flatM('#c8c8d0', 0.6))); rib.position.set(0, 1.0 + i * 0.1, 0.225); c.body.add(rib); } }
  if (sb.role === 'catcher' || sb.role === 'player') { const mitt = gear(new T.Mesh(new T.SphereGeometry(sb.role === 'catcher' ? 0.11 : 0.085, 16, 12), new T.MeshStandardMaterial({ color: '#8a5a2a', roughness: 0.5 }))); mitt.scale.set(1, 1.1, 0.55); mitt.userData.inkClass = 'world'; c.arms.l.hand.add(mitt); c.userData.mitt = mitt; mitt.visible = sb.role === 'catcher' || !!sb.mitt; }
  if (sb.role === 'catcher') { const mk = new T.Group(); const bars = flatM('#2a2a32', 0.3); for (let i = 0; i < 3; i++) { const b = gear(new T.Mesh(new T.TorusGeometry(0.2, 0.01, 6, 20, Math.PI), bars)); b.position.set(0, -0.1 + i * 0.1, 0.0); b.scale.set(1, 0.5, 1); mk.add(b); }
    for (const sx of [-1, 1]) { const v = gear(new T.Mesh(new T.BoxGeometry(0.014, 0.32, 0.014), bars)); v.position.set(sx * 0.08, 0, 0.01); mk.add(v); } const pad = gear(new T.Mesh(new T.TorusGeometry(0.23, 0.02, 6, 24), flatM('#3a3a44', 0.4))); pad.scale.set(1, 1.15, 0.5); mk.add(pad);
    mk.position.set(0, -0.05, 0.075); c.head.add(mk); c.userData.maskG = mk; c.userData.mask = (on) => { mk.visible = !!on; }; mk.visible = false; }
  if (sb.scale) c.root.scale.setScalar(sb.scale);
  return c; }
export const ZONE = { y0: 0.5, y1: 1.18 };
// strike-zone heights (world metres) for a kitted character: knees and chest (armpits); crouch 0..1 squashes toward Eddie's 1.5 in
export function zoneOf(c, crouch = 0) { const s = (c.userData && c.userData.sb && c.userData.sb.scale) || 1; const y0 = 0.5 * s, y1 = 1.18 * s, y1c = y0 + 0.038; return { y0: lerp(y0, y0 - 0.06 * s, crouch), y1: lerp(y1, y1c - 0.06 * s, crouch) }; }

// ================================================================ HOOK ===============================================
// Frame 1: a long-lens centre-field view over the pitcher's shoulder: the big pitcher (back three-quarter, mid wind-up) on the
// right, tiny Eddie at the plate (front, bat up) left of centre, the crouched catcher and the standing umpire towering behind him,
// the packed grandstand filling the background. The ball leaves the hand at HOOK_REL and sails high over Eddie at HOOK_CATCH.
export const HOOK_CAM = { tg: [-0.6, 1.3, -0.6], w: 2.5, yaw: 176.2, elev: 2.2, fov: 3.6 };
export const HOOK_REL = 0.42, HOOK_CATCH = 0.95;
export function hookCam(G, tl) { const Vc = G.position.constructor, k = clamp(tl / 2.4, -1, 1);
  return { tg: G.localToWorld(new Vc(HOOK_CAM.tg[0] + 0.05 * k, HOOK_CAM.tg[1] - 0.02 * k, HOOK_CAM.tg[2])), w: HOOK_CAM.w - 0.25 * k, yaw: HOOK_CAM.yaw - 0.6 * k, elev: HOOK_CAM.elev, fov: HOOK_CAM.fov }; }
// pitcher's wind-up and delivery: o.k-free, a pure function of tl (release at rel); returns place() options
export function pitchPose(tl, rel = HOOK_REL) { const a = tl - rel; const wind = sstep(-0.9, -0.25, a) * (1 - sstep(-0.12, 0.0, a)), thr = sstep(-0.12, 0.06, a), fol = sstep(0.0, 0.35, a) * (1 - sstep(0.9, 1.4, a));
  const leg = sstep(-0.7, -0.3, a) * (1 - sstep(-0.15, 0.0, a));
  return { still: true, k2cam: 0, hr: [lerp(0.28, 0.42, wind) + 0.1 * thr - 0.25 * fol, lerp(0.95, 1.9, wind) - 0.4 * thr - 0.5 * fol, lerp(0.05, -0.45, wind) + 0.9 * thr + 0.1 * fol], hl: [lerp(-0.25, -0.32, wind) - 0.1 * thr, lerp(1.0, 1.4, wind) - 0.3 * thr, lerp(0.25, 0.45, wind) - 0.4 * thr],
    fl: [-0.12, 0.05 + 0.45 * leg, 0.05 + 0.35 * leg + 0.35 * thr], fr: [0.14, 0.05, -0.08 - 0.15 * thr], lean: -0.12 * wind + 0.3 * thr * (1 - 0.5 * fol), tilt: 0.1 * wind - 0.05 * thr, wind, thr, fol }; }
export function hookStage(tl, ctx) { const { G, eddie: E, pitcher: P, catcher: C, ump: U, ball, cam } = ctx, Vc = G.position.constructor, V = (x, y, z) => new Vc(x, y, z), W = (x, y, z) => G.localToWorld(V(x, y, z)), ms = G.userData.marks;
  // pitcher on the mound, facing home (+z)
  const pp = pitchPose(tl); P.place(cam, W(ms.mound.x - 0.05, ms.mound.y, ms.mound.z + 0.15), 0, 'idle', [[-9, 'focus'], [HOOK_REL + 0.25, 'sceptical']], tl, pp); P.body.rotation.y += -0.35 * pp.wind + 0.3 * pp.thr; P.root.updateMatrixWorld(true);
  // Eddie: batting stance on the 3B side of the plate, facing +x, cheated toward the long lens; bat up over his right shoulder
  const duck = sstep(HOOK_REL + 0.2, HOOK_REL + 0.42, tl) * (1 - sstep(HOOK_CATCH + 0.1, HOOK_CATCH + 0.5, tl)), wig = Math.sin(tl * 9) * 0.03 * (1 - duck);
  E.place(cam, W(ms.batter.x + 0.1, 0.0, ms.batter.z), Math.PI / 2 - 0.35, 'idle', [[-9, 'focus'], [2.05, 'smug']], tl, { still: true, k2cam: 0.75, hr: [0.26 + wig, 1.22 - 0.06 * duck, 0.14], hl: [0.12 + wig, 1.14 - 0.06 * duck, 0.2], fl: [-0.19, 0.08 + 0.06 + 0.05 * duck, 0.02], fr: [0.2, 0.08 + 0.06 + 0.05 * duck, -0.02] });
  E.body.position.y -= 0.06 + 0.05 * duck; E.body.rotation.x += 0.08 * duck; E.root.updateMatrixWorld(true);
  if (ctx.bat) { const h = E.handWorld('r', V(0, 0, 0)).lerp(E.handWorld('l', V(0, 0, 0)), 0.5); holdBat(ctx.bat, h, V(0.3 + wig, 1, -0.35).applyQuaternion(E.root.quaternion)); }
  // catcher crouched behind the plate, mitt up to the high ball; umpire leaning over him
  const reach = sstep(HOOK_REL + 0.1, HOOK_CATCH - 0.05, tl), cRise = sstep(HOOK_REL + 0.25, HOOK_CATCH, tl) * (1 - sstep(HOOK_CATCH + 0.6, HOOK_CATCH + 1.2, tl));
  const cB = lerp(0.42, 0.1, cRise); C.place(cam, W(ms.catcher.x, 0, ms.catcher.z), Math.PI, 'idle', 'focus', tl, { still: true, k2cam: 0.7, hl: [-0.3, lerp(1.0, 1.85, reach), lerp(0.4, 0.3, reach)], hr: [0.3, 0.9, 0.3], fl: [-0.3, 0.07 + cB, 0.3], fr: [0.3, 0.07 + cB, 0.3] });
  C.body.position.y -= cB; if (C.userData.mask) C.userData.mask(true); C.root.updateMatrixWorld(true);
  U.place(cam, W(ms.ump.x + 0.3, 0, ms.ump.z), Math.PI, 'idle', [[-9, 'focus'], [HOOK_CATCH + 0.1, 'surprised']], tl, { still: true, k2cam: 0.7, hl: [-0.25, 0.98, 0.3], hr: [0.25, 0.98, 0.3], fl: [-0.12, 0.15, 0.05], fr: [0.12, 0.15, 0.05] }); U.body.rotation.x += 0.18; U.body.position.y -= 0.08; U.root.updateMatrixWorld(true);
  // the ball: in the hand until release, then a flat fast line, high over Eddie's head into the raised mitt
  const hand = P.handWorld('r', V(0, 0, 0)), mitt = C.handWorld('l', V(0, 0, 0)); let bp, bv = null;
  if (tl < HOOK_REL) bp = hand; else if (tl < HOOK_CATCH) { const k = (tl - HOOK_REL) / (HOOK_CATCH - HOOK_REL), a = W(0, 1.9, -17.2); bp = a.clone().lerp(mitt, k); bp.y += 0.35 * 4 * k * (1 - k); bv = mitt.clone().sub(a).multiplyScalar(1 / (HOOK_CATCH - HOOK_REL)); } else bp = mitt;
  if (ball) ball.userData.fly(bp, bv, tl * 30);
  return { ball: bp }; }
