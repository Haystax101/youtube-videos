// Ep 087 "The Greatest Goalkeeper Cheat Sheet Was A Water Bottle": every shot (beats 0-7). The Euro 2024 quarter-final shoot-out, England v
// Switzerland, in its real order: (Palmer 1-0), Akanji saved, (Bellingham 2-0), Schar scores, (Saka 3-1), Shaqiri scores, (Toney 4-2), Amdouni
// scores, Alexander-Arnold wins it 5-3. Plain invented kits in the countries' colours, no badges or logos; the people are stick figures, no likenesses.
// build(X) pushes the shots with X.shot() in time order. Every event is keyed to words (wt with fractional fallbacks); every pose, camera and prop
// value is a pure function of t; every act starts with reset(). Weight (weight.js): runners and walkers get carry(); the keeper's set stance,
// dives, landings and get-ups go through heavy().pose; kicks through act(); every save/goal gets a short frozen beat, then the reaction.
// Cinematic bar (083/085): cameras 0.3-0.9 m high, 2.3-3.5 m from the face, push in on the hits; turf clods where a boot or a diving keeper tears
// the ground (impact.js 'turf'/'scuff'); camera kicks on the hits; a low evening sun raking across from behind the goal; no floating specks.
// Set: penalty2024.js stadium (goal line z GZ -20, goal x +-3.66, spot z -9; keeper faces +z, HIS left is +x).
import * as PN from '../../prototypes/ricks-look/penalty2024.js';
import { E as EZ, track, ring, act, spring, carry, heavy, fall } from '../../prototypes/ricks-look/weight.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); await document.fonts.load('900 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PI = Math.PI, NB = X.TL.beats.length, GZ = PN.GZ, GW = PN.GW;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const spk = (b, who, fb) => { for (const w of X.WORDS) if (w.bi === b && w.speaker === who) return w.s; return fb; };
const spkEnd = (b, who, fb) => { let e = null; for (const w of X.WORDS) if (w.bi === b && w.speaker === who) e = w.e; return e ?? fb; };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ms') => { const f = (sec) => { const c = fn(t0 + sec); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const snapIn = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };
const vn = (x, y, z) => V(x, y, z).normalize();

// ---------------------------------------------------------------- light: a July evening, a low warm sun raking in over the stand behind the goal's left
Object.assign(X.LOOK, {
  pen: { base: 'day', sky: ['#3468b4', '#7aa2d6', '#d8d0c4', '#ffd8a0'], fog: ['#a8acb8', 90, 900], exp: 0.80, dir: vn(-0.62, 0.42, -0.66), sun: [4.0, 2.95, 1.85], amb: [[0.30, 0.36, 0.60], [0.20, 0.19, 0.16]], haze: 0,
    cast: { tint: [1.34, 1.24, 1.12], amb: '#b2aed2', rim: '#ffd698', lit: [1.24, 1.08, 0.88], shade: [0.54, 0.52, 0.74], side: 0.2, form: 0.6 }, clouds: 'golden', dust: 0, mist: '#ffffff' },
  stand: { base: 'day', sky: ['#3468b4', '#7aa2d6', '#d8d0c4', '#ffd8a0'], fog: ['#a8acb8', 90, 900], exp: 0.86, dir: vn(0.35, 0.55, 0.76), sun: [3.4, 2.6, 1.8], amb: [[0.30, 0.34, 0.56], [0.2, 0.18, 0.16]], haze: 0,
    cast: { tint: [1.3, 1.2, 1.1], amb: '#a8a4cc', rim: '#ffd698', lit: [1.2, 1.05, 0.86], shade: [0.52, 0.5, 0.72], side: 0.22, form: 0.6 }, clouds: 'golden', dust: 0, mist: '#ffffff' } });
X.makeEnv();

// ---------------------------------------------------------------- set
const G = X.SETS.pen24 || X.addSet('pen24', await PN.stadium(X)); G.userData.cam = cam;
const GU = G.userData, GM = GU.marks, pw = (x, y, z) => wp(G, V(x, y, z)), SPZ = PN.SPOT[2];

// ---------------------------------------------------------------- cast (flat sticky people, rich faces, long sleeves, shorts and socks)
const mk = (spec, kit, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; if (kit) PN.dressKit(THREE, c, kit); else c.userData = c.userData || {}; c.userData.fit ??= () => {}; return c; };
const KEEP = mk(PN.kitSpec('engGK', 0, { seed: 8701, hair: '#5a3a1e', hairStyle: 'side', stubble: true, brows: 'thick', wide: 1.04 }), 'engGK', 'keeper');
const SUI = [1, 2, 3, 4].map(i => mk(PN.kitSpec('sui', i, { seed: 8710 + i, hair: ['#1a1214', '#3a2416', '#2a1a12', '#1a1214'][i - 1], hairStyle: ['side', 'bowl', 'side', 'bob'][i - 1], stubble: i === 3 }), 'sui', 'sui' + i));
const ENG5 = mk(PN.kitSpec('eng', 5, { seed: 8720, hair: '#2a1a12', hairStyle: 'bowl' }), 'eng', 'eng5');
const SWK = mk(PN.kitSpec('suiGK', 6, { seed: 8730, hair: '#c8944a', hairStyle: 'side', brows: 'thick', browC: '#8a5a2a' }), 'suiGK', 'suiGK');
const FANW = (base, o) => ({ bean: true, seed: o.seed, hat: o.hat || 'none', hatC: o.hatC, hair: o.hair, hairStyle: 'side', brows: 'thick', browC: '#2a1a12', wide: o.wide || 1,
  costume: { base, trim: o.trim, seed: o.seed }, sleeve: base, sleeveR: 0.036, sleeveTo: 0.88, limbC: '#dccac8', handR: 1.9, trousers: { c: o.legs || '#2e3444' }, legC: o.legs || '#2e3444', shoe: '#1e1a1e', steam: false });
const FANS = mk(FANW('#c8182a', { seed: 8740, hair: '#1a1214', trim: '#f4f2ee', wide: 1.1, legs: '#3a3a44' }), null, 'swissFan');
const FANE = mk(FANW('#f3f1ec', { seed: 8741, hair: '#c8944a', trim: '#1b2a5c', legs: '#2a3040' }), null, 'englandFan');
FANS.setTalk(X.talk('swiss_fan')); FANE.setTalk(X.talk('england_fan'));
const ALL = [KEEP, ...SUI, ENG5, SWK, FANS, FANE];

// ---------------------------------------------------------------- props
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const BALL = P_(PN.ball(THREE)), BOT = P_(PN.bottle(THREE)); BOT.userData.cls = 'paper';
const MYPROPS = [BALL, BOT];

// ---------------------------------------------------------------- helpers
const reset = () => { for (const c of ALL) { c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.head.position.x = 0; }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); } BOT.userData.hi(null); };
const shot = (t0, env, camf, fn, o) => shot0(t0, env, camf, (u, t) => { reset(); const r = fn(u, t); for (const c of ALL) if (c.root.visible) c.userData.fit(); return r; }, o);
const fc = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const HV = new Map(), H = (c) => { if (!HV.has(c)) HV.set(c, heavy(THREE, c)); return HV.get(c); };
const stand = (c, p, t, ex, o = {}) => { c.place(cam, p, o.ry ?? fc(p, o.off ?? 0), o.pose || 'idle', E(ex), t, { k2cam: 0.7, ...o }); if (o.fwd) c.body.rotation.x += o.fwd; if (o.nod) c.head.rotation.x += o.nod; if (o.tilt) c.body.rotation.z += o.tilt; c.root.updateMatrixWorld(true); return c; };
const walk = (c, a, b, t0, t1, t, ex, o = {}) => { const d = b.clone().sub(a), yaw = Math.atan2(d.x, d.z); c.walkTo(cam, a, b, t, t0, t1, o.ryEnd ?? yaw, o.pose || 'idle', E(ex), t, { ry0: o.ry0 ?? yaw, k2cam: 0.6, ...(o.w || {}) });
  carry(c, t, (q) => { const k = ease(t0, t1, q); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k) }; }, { gain: o.gain ?? 1 }); return c; };
const side = (ry) => V(Math.cos(ry), 0, -Math.sin(ry));   // the person's own +x (their LEFT when facing +z at ry 0)
// the keeper's set stance on his line: knees bent, gloves out, bouncing on the balls of his feet
const ready = (c, p, t, ex, o = {}) => { const b = 0.5 + 0.5 * Math.sin(t * 6.2 + (o.ph || 0)), ry = o.ry ?? 0, sx = side(ry), sp = 0.26 + (o.wide || 0);
  H(c).pose(cam, t, E(ex), { at: p, ry, dy: -0.11 - 0.035 * b + (o.dy || 0), fwd: 0.17 + (o.fwd || 0), lean: o.lean || 0, nod: -0.1, tilt: 0.05 * Math.sin(t * 1.7), feet: [p.clone().addScaledVector(sx, sp), p.clone().addScaledVector(sx, -sp)],
    o: { k2cam: o.k2cam ?? 0.5, hl: o.hl || [0.44, 1.02 + 0.05 * b, 0.32], hr: o.hr || [-0.44, 1.02 + 0.05 * b, 0.32] } }); };
// a dive toward s (+1 his left, +x; -1 his right) from p at T0 (take-off). land ~0.42 s later, on his side. o.reach: world point his gloves go to
// (the ball at the save); o.up: time he scrambles back up (null: stays down). Returns the landing point of his shoulder (for turf)
const DIVE_T = 0.44;
const dive = (c, p, t, T0, s, ex, o = {}) => { const u = t - T0; if (u < -0.1) { ready(c, p, t, ex, o); return null; }
  const k = clamp((u + 0.1) / (DIVE_T + 0.1)), up = o.up != null ? act(t, o.up, 0, 1, { wind: 0.05, wt: 0.1, go: 0.35, over: 0.08, settle: 0.4 }) : 0, fl = EZ.out(k) * (1 - up);
  const at = p.clone().add(V(s * (0.55 * EZ.io(k) + 0.25 * ease(0.9, 1, k)) * (1 - up) + s * 0.6 * up, 0, 0.06 * k));
  const hop = Math.sin(PI * clamp(k * 1.05)) * 0.42 * (1 - up), lean = -s * 1.44 * fl, dy = lerp(-0.12, 0.17, fl) + hop + 0.2 * Math.sin(PI * Math.min(1, up * 1.15));
  // after the ball the gloves drift from the ball point to where the pose puts them (over his head along his body), then let go: no pop
  // after the ball the gloves drift from the ball point to where the pose itself puts them (posed once without hands to find that), then let go: no pop
  const rel = ease(DIVE_T + 0.02, DIVE_T + 0.3, u), hold = o.reach && u > 0.05 && u < DIVE_T + 0.3 && !up;
  const P = (hands) => H(c).pose(cam, t, E(ex), { at, ry: 0, dy, lean, fwd: 0.08 * (1 - fl), nod: 0.1 * fl, tilt: -s * 0.2 * fl, hands,
    o: { k2cam: 0.4, hl: [0.3 + 0.2 * fl * (s > 0 ? 1 : 0.4), lerp(1.05, 1.82, fl), 0.28], hr: [-0.3 - 0.2 * fl * (s < 0 ? 1 : 0.4), lerp(1.05, 1.8, fl), 0.28], fl: [0.18, lerp(0.05, 0.18, fl), 0.0], fr: [-0.18, lerp(0.05, 0.1, fl), 0.0] } });
  if (!hold) P([null, null]);
  else { let nat = [null, null]; if (rel > 0) { P([null, null]); c.root.updateMatrixWorld(true); nat = [c.handWorld('l', V()), c.handWorld('r', V())]; }
    const hand = (sg, i) => { const r = o.reach.clone().add(V(0, 0.05 * sg, 0.04)); return nat[i] ? r.lerp(nat[i], rel) : r; }; P([hand(1, 0), hand(-1, 1)]); }
  return p.clone().add(V(s * 1.5, 0, 0.1)); };
// the taker: a short run from behind the ball, plant, the right foot through act(), the follow-through; returns the contact time
const RUN = 0.9;
const kick = (c, t, TK, ex, o = {}) => { const ball = pw(o.bx ?? 0, 0, SPZ), a = ball.clone().add(V(-1.6, 0, 3.0)), b = ball.clone().add(V(-0.42, 0, 0.32)), ry = PI + 0.12, t0 = TK - RUN, t1 = TK - 0.2;
  if (t < t1) { if (t < t0) stand(c, a, t, ex, { ry, still: true, fwd: 0.08 * Math.sin(t * 3), tilt: 0.06 * Math.sin(t * 4.2), nod: 0.06 * Math.sin(t * 2.5), hl: [-0.3, 0.9 + 0.08 * Math.sin(t * 4.2), 0.1], hr: [0.3, 0.9 - 0.08 * Math.sin(t * 4.2), 0.1] }); else walk(c, a, b, t0, t1, t, ex, { ryEnd: ry, ry0: Math.atan2(b.x - a.x, b.z - a.z), w: { run: true, step: 0.95, k2cam: 0.5 }, gain: 1.1 }); return; }
  const sw = act(t, TK, 0, 1, { wind: 0.35, wt: 0.2, go: 0.1, over: 0.25, settle: 0.4 }), fol = ease(TK, TK + 0.5, t);
  c.place(cam, b, ry, 'idle', E(ex), t, { still: true, k2cam: 0.5, fl: [-0.14, 0.05, 0.05], fr: [0.12, 0.08 + 0.32 * Math.max(0, sw) * (1 - fol * 0.5), lerp(-0.45, 0.62, clamp(sw))], hl: [-0.5, 1.2 + 0.1 * sw, 0.2], hr: [0.45, 1.0, -0.1] });
  c.body.rotation.x = -0.14 * sw + 0.1 * fol; c.body.rotation.z = 0.08 * sw;
  carry(c, t, (q) => { const kk = ease(t0, t1, q); return { x: lerp(a.x, b.x, kk), z: lerp(a.z, b.z, kk) }; }, { gain: 1.1 }); };
// the ball: on the spot until TK, then a straight fast flight to `to` at TK + dur (a slight rise), then after(s) or it rests in the net
const ballOn = (t, TK, to, dur = 0.42, after = null, o = {}) => { const s0 = pw(o.bx ?? 0, 0.11, SPZ); BALL.visible = true; if (t < TK) { BALL.position.copy(s0); BALL.rotation.set(0, 0, 0); return s0; }
  const k = (t - TK) / dur; if (k <= 1) { BALL.position.copy(s0).lerp(to, k); BALL.position.y += (o.rise ?? 0.15) * Math.sin(PI * k); BALL.rotation.set(-k * 14, k * 3, 0); return BALL.position; }
  if (after) BALL.position.copy(after(t - TK - dur)); else BALL.position.copy(to); BALL.rotation.set(-14 - (t - TK - dur) * 4, 3, 0); return BALL.position; };
// the ball into the net at `to` (set-local x, y on the back of the goal): it drops down the bulged net
const inNet = (to) => (s) => { const p = to.clone(); p.z -= 0.55 * clamp(s / 0.12) - 0.2 * clamp((s - 0.12) / 0.4); p.y = Math.max(0.11, to.y - 4.9 * Math.max(0, s - 0.08) ** 2); return p; };
const BS = 1.8;   // the bottle is drawn big enough to read beside the big heads
const bottleIn = (c, sideH = 'r', o = {}) => { const h = c.handWorld(sideH, V(0, 0, 0)); BOT.visible = true; BOT.scale.setScalar(o.s ?? BS); BOT.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0); BOT.position.copy(h).add(V(0, -0.035 * (o.s ?? BS), 0)); BOT.updateMatrixWorld(true); };
// close-ups: the bottle stands at a fixed point (base bp) and his gloves go to it (base and cap), so the camera can be built from bp
const bottleAt = (bp, ry = 0, rx = 0) => { BOT.visible = true; BOT.scale.setScalar(BS); BOT.rotation.set(rx, ry, 0); BOT.position.copy(bp); BOT.updateMatrixWorld(true); };
const holdAt = (c, p, bp, t, ex, o = {}) => { const ry = o.ry ?? 0, sx = side(ry); bottleAt(bp, o.bry ?? ry, o.brx ?? 0);
  H(c).pose(cam, t, E(ex), { at: p, ry, dy: o.dy || 0, fwd: o.fwd || 0, nod: o.nod ?? 0.12, tilt: o.tilt || 0, feet: [p.clone().addScaledVector(sx, 0.2), p.clone().addScaledVector(sx, -0.2)],
    hands: [o.free ? null : bp.clone().add(V(-0.1 * BS, 0.2 * BS, 0.0)).addScaledVector(sx, 0), bp.clone().add(V(0.02, 0.01, 0))], o: { k2cam: o.k2cam ?? 0.5, hl: o.hl } }); };
const SHEET = (bp) => bp.clone().add(V(0, 0.115 * BS, 0));
const bottleDown = () => { BOT.visible = true; BOT.scale.setScalar(1.4); BOT.position.copy(pw(GM.bottle.x, 0, GM.bottle.z)); BOT.rotation.set(0, -0.6, 0); BOT.updateMatrixWorld(true); };

// ---------------------------------------------------------------- overlay graphics (2D canvas, anchored to world points)
const GFX = [];
const pr = (w) => { const v = w.clone().project(cam); return [(v.x * 0.5 + 0.5) * X.W, (-v.y * 0.5 + 0.5) * X.H, v.z]; };
const pill = (ctx, s, x, y, k, col = '#ffffff', fg = '#17121c') => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const sc = 0.5 + 0.5 * Math.min(1, k * 1.25) + 0.08 * Math.sin(Math.min(1, k) * PI); ctx.scale(sc, sc); ctx.font = '800 72px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const w = ctx.measureText(s).width + 80; ctx.fillStyle = col; ctx.strokeStyle = '#17121c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-w / 2, -56, w, 112, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.fillText(s, 0, 4); ctx.restore(); };
const arrow = (ctx, A, B, col, k, w = 24) => { if (k <= 0) return; const N = 24, pts = []; for (let i = 0; i <= N; i++) { const u = (i / N) * k; pts.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u)]); }
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#17121c'; ctx.lineWidth = w + 14; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  const [x1, y1] = pts.at(-1), [x0, y0] = pts.at(-3), an = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x1, y1); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-22, -34); ctx.lineTo(-22, 34); ctx.closePath(); ctx.lineWidth = 12; ctx.strokeStyle = '#17121c'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); };
// the homework card: a small goal with three dots where a taker's last penalties went, all in the left corner
const goalCard = (ctx, k, t) => { if (k <= 0) return; ctx.save(); ctx.translate(X.W / 2, 600); const sc = 0.6 + 0.4 * Math.min(1, k * 1.3); ctx.scale(sc, sc); ctx.lineJoin = 'round';
  ctx.fillStyle = '#fbf8f0'; ctx.strokeStyle = '#17121c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-330, -190, 660, 380, 36); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3f7a2a'; ctx.fillRect(-300, 90, 600, 70); ctx.strokeStyle = '#17121c'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-250, 100); ctx.lineTo(-250, -120); ctx.lineTo(250, -120); ctx.lineTo(250, 100); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,40,60,.25)'; ctx.lineWidth = 3; for (let i = -240; i < 250; i += 30) { ctx.beginPath(); ctx.moveTo(i, -112); ctx.lineTo(i, 96); ctx.stroke(); }
  [[-190, 40], [-170, -10], [-205, 60]].forEach(([x, y], i) => { const q = clamp(k * 3 - i * 0.6); if (q <= 0) return; ctx.beginPath(); ctx.arc(x, y, 26 * q, 0, 7); ctx.fillStyle = '#ff3b30'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#17121c'; ctx.stroke(); });
  ctx.font = '800 56px Poppins'; ctx.textAlign = 'center'; ctx.fillStyle = '#17121c'; ctx.fillText('WHERE HE SHOOTS', 0, -140 - 0); ctx.restore(); };
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); for (const g of GFX) if (t >= g.a && t < g.b) { const k = clamp((t - g.a) / 0.25) * clamp((g.b - t) / 0.15); g.draw(ctx, k, t); } }; }

// ================================================================ words
const T = {
  b0: TB(0), single0: wt(0, 'single', 0.2), goalkeeper0: wt(0, 'goalkeeper', 0.4), reads0: wt(0, 'reads', 0.6), water0: wt(0, 'water', 0.85),
  b1: TB(1), Pickford1: wt(1, 'Pickford', 0.3), quarter1: wt(1, 'quarter', 0.45), one1: wt(1, 'one', 0.7), dive1: wt(1, 'dive', 0.8), home1: wt(1, 'home', 0.95),
  b2: TB(2), score2: wt(2, 'score', 0.08), first2: wt(2, 'first', 0.15, 2), walks2: wt(2, 'walks', 0.25), checks2: wt(2, 'checks', 0.32), bottle2: wt(2, 'bottle', 0.38),
  It2: wt(2, 'It', 0.62), dive2: wt(2, 'dive', 0.72), so2: wt(2, 'so', 0.8, 2), dives2: wt(2, 'dives', 0.85), saves2: wt(2, 'saves', 0.95),
  b3: TB(3), next3: wt(3, 'next', 0.15), dives3: wt(3, 'dives', 0.25), right3: wt(3, 'right', 0.32), flies3: wt(3, 'flies', 0.5), left3: wt(3, 'left', 0.62),
  b4: TB(4), two4: wt(4, 'two', 0.08), kicks4: wt(4, 'kicks', 0.2), past4: wt(4, 'past', 0.3), so4: wt(4, 'so', 0.38), English4: wt(4, 'English', 0.5), win4: wt(4, 'win', 0.62),
  b5: TB(5), never5: wt(5, 'never', 0.15), study5: wt(5, 'study', 0.32), shoot5: wt(5, 'shoot', 0.5), And5: wt(5, 'And', 0.55), second5: wt(5, 'second', 0.65), said5: wt(5, 'said', 0.72), listen5: wt(5, 'listen', 0.95),
  b6: TB(6), last6: wt(6, 'last', 0.1), smashes6: wt(6, 'smashes', 0.3), corner6: wt(6, 'corner', 0.55), win6: wt(6, 'win', 0.75), five6: wt(6, 'five', 0.85),
  b7: TB(7), trust7: wt(7, 'trust', 0.4), bottle7: wt(7, 'bottle', 0.85) };
T.fanS2 = spk(2, 'swiss_fan', wt(2, 'Ha', 0.45)); T.fanS2e = spkEnd(2, 'swiss_fan', T.It2 - 0.1);
T.fanS3 = spk(3, 'swiss_fan', wt(3, 'useless', 0.75)); T.fanE4 = spk(4, 'england_fan', wt(4, 'look', 0.75));
X.P087 = { T, THUMB: null };

// the score through the shoot-out (what the screen and the chip show at time t)
const KICK1 = T.saves2 - 0.55, KICK2 = T.right3 - 0.2, KICK3 = T.two4 + 0.15, KICK4 = T.past4 + 0.05, KICK5 = T.smashes6 - 0.05;
const scoreAt = (t) => { const P = [['e', 1]]; if (t > KICK1 + 0.45) P.push(['s', 0]); if (t > T.b3) P.push(['e', 1]); if (t > KICK2 + 0.45) P.push(['s', 1]); if (t > T.b4) P.push(['e', 1]); if (t > KICK3 + 0.45) P.push(['s', 1]); if (t > KICK4 - 0.6) P.push(['e', 1]); if (t > KICK4 + 0.45) P.push(['s', 1]); if (t > KICK5 + 0.45) P.push(['e', 1]);
  return { eng: P.filter(p => p[0] === 'e' && p[1]).length, sui: P.filter(p => p[0] === 's' && p[1]).length, pens: P }; };
{ const prev = X.chipFn; X.chipFn = (t) => { const a = T.b2 + 0.05, z = DUR; if (t > T.b1 - 0.05 && t < T.b1 + 1.9) return ['QUARTER-FINAL *SHOOT-OUT*', clamp((t - T.b1 + 0.05) / 0.15) * clamp((T.b1 + 1.9 - t) / 0.2)];
    if (t > T.b4 + 0.2 && t > T.so4 - 0.1 && t < T.b5 - 0.1) return ['ONE KICK *TO WIN*', clamp((t - T.so4 + 0.1) / 0.15) * clamp((T.b5 - 0.1 - t) / 0.2)];
    if (t > a && t < T.b5 - 0.1 || t > KICK5 + 0.4 && t < T.b7) { const s = scoreAt(t); return [`ENG *${s.eng} - ${s.sui}* SUI`, clamp((t - a) / 0.15)]; } return prev ? prev(t) : null; }; }
const S_ = (o = {}) => ({ place: 'pen24', noFit: true, noDutch: true, live: 0, dofType: 'ms', ground: { score: scoreAt, crowd: o.crowd || { eng: [0.45, 'idle'], sui: [0.45, 'idle'] }, net: o.net }, ...o });
const crowdT = (list) => (t) => { let c = { eng: [0.4, 'idle'], sui: [0.4, 'idle'] }; for (const [tt, q] of list) if (t >= tt) c = { ...c, ...q }; return c; };
const LINE = () => pw(0, 0, GZ + 0.2);
const KFAR = pw(20.2, 0, GZ + 0.3);   // where the keeper waits while England kick (goal line meets the box line)

// ================================================================ BEAT 0 "Before every single penalty, this goalkeeper stops and reads the side of his water bottle."
// A0a (0 - 'reads'): FRAME 1: low in front of the keeper on his line; by 0.4 s he has whipped the bottle up to his face and squints at it, turning it
{ const t0 = 0, t1 = T.reads0 - 0.05, up = 0.18;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t), p = LINE(); return { p: p.clone().add(V(0.9 - 0.35 * k, 1.05 + 0.08 * k, 2.55 - 0.45 * k)), l: p.clone().add(V(0.05, 1.5, 0)), fov: 42 - 2 * k }; }, 'cu'),
    (u, t) => { const p = LINE(), a = act(t, up, 0, 1, { wind: 0.1, wt: 0.12, go: 0.16, over: 0.12, settle: 0.3 }), tw = 0.35 * Math.sin((t - 0.6) * 2.4) * ease(0.5, 0.8, t);
      stand(KEEP, p, t, [[-99, 'focus'], [0.35, 'sceptical'], [1.4, 'focus'], [2.3, 'sceptical']], { ry: fc(p, 0.1), still: true, k2cam: 0.8, hr: [lerp(0.2, 0.16, a), lerp(0.95, 1.5, a), lerp(0.3, 0.42, a)], hl: [lerp(-0.2, -0.1, a), lerp(0.95, 1.38, a), lerp(0.3, 0.44, a)], nod: 0.12 * a, fwd: 0.05 * a });
      bottleIn(KEEP, 'r', { ry: fc(p, 0) + tw, rz: 0.12 * a, rx: -0.15 * a }); },
    S_({ focusOn: KEEP, dofType: 'cu', half: 4, crowd: { eng: [0.5, 'idle'], sui: [0.5, 'idle'] } })); }
const BPA = pw(0.08, 1.18, GZ + 0.62);
// A0b ('reads' - beat 1): over his shoulder, close on the sheet: the names and notes, his glove runs down them; the camera pushes in
{ const t0 = T.reads0 - 0.05, t1 = T.b1;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t), b = SHEET(BPA); return { p: b.clone().add(V(0.16 - 0.08 * k, 0.12, 0.85 - 0.2 * k)), l: b.clone().add(V(0, 0.0, 0)), fov: 40 }; }, 'insert'),
    (u, t) => { const run = lin(t0 + 0.2, t1 - 0.1, t); holdAt(KEEP, LINE(), BPA.clone().add(V(0, 0.01 * Math.sin(t * 2), 0)), t, [[-99, 'focus'], [t0 + 0.6, 'scheme']], { bry: 0.05 * Math.sin(t * 1.3) - 0.1 * run, nod: 0.18, k2cam: 0.3 }); },
    S_({ focusOn: null, dofType: 'insert', half: 3 })); }

// ================================================================ BEAT 1 "Because he's Jordan Pickford, in a quarter-final shoot-out, and one wrong dive sends England home."
// B1a (beat 1 - 'one'): ankle-high beside the ball on the spot, the keeper on his line beyond it bouncing and slapping his gloves; the full end behind him
{ const t0 = T.b1, t1 = T.one1 - 0.1, slap = T.Pickford1 + 0.1;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(0.6 - 0.25 * k, 0.5 + 0.1 * k, GZ + 6.2 - 1.3 * k), l: pw(0.0, 1.05, GZ + 0.2), fov: 44 - 3 * k }; }, 'ms'),
    (u, t) => { BALL.visible = true; BALL.position.copy(pw(0, 0.11, SPZ)); const s1 = act(t, slap, 0, 1, { settle: 0.25 }) * (1 - act(t, slap + 0.45, 0, 1, { settle: 0.3 }));
      ready(KEEP, LINE(), t, [[-99, 'focus'], [slap, 'angry'], [slap + 0.6, 'focus']], { hl: [0.12 + 0.3 * (1 - s1), 1.1 + 0.2 * s1, 0.36], hr: [-0.12 - 0.3 * (1 - s1), 1.1 + 0.2 * s1, 0.36], k2cam: 0.7 }); bottleDown(); },
    S_({ focusOn: KEEP, half: 8, dofK: 0.12, crowd: { eng: [0.6, 'cheer'], sui: [0.5, 'idle'] } }));
  GFX.push({ a: T.Pickford1 - 0.2, b: T.quarter1 + 0.5, draw: (ctx, k) => pill(ctx, 'JORDAN PICKFORD', X.W / 2, 560, k, '#f2a51e') }); }
// B1b ('one' - beat 2): up in the stand behind the goal, the England fan in her white shirt, hands over her mouth on 'home'; the crowd round her
{ const t0 = T.one1 - 0.1, t1 = T.b2, p = pw(GM.fanE.x, GM.Y0, GM.fanE.z);
  shot(t0, 'stand', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: p.clone().add(V(-0.6 + 0.8 * k, 1.5 + 0.1 * k, 2.9 - 0.7 * k)), l: p.clone().add(V(0, 1.45, 0)), fov: 40 }; }, 'cu'),
    (u, t) => { const c = act(t, T.home1 - 0.1, 0, 1, { settle: 0.35 }); stand(FANE, p, t, [[-99, 'worried'], [T.dive1, 'panic']], { ry: 0, still: true, k2cam: 0.7, hl: [-0.12 + 0.02 * Math.sin(t * 9), lerp(1.2, 1.48, c), 0.32], hr: [0.12, lerp(1.0, 1.46, c), 0.3], fwd: 0.05 * c + 0.05 * Math.sin(t * 5), tilt: 0.05 * Math.sin(t * 3.3) });
      X.SEAT.set(FANE, null); },
    S_({ focusOn: FANE, dofType: 'cu', half: 4, crowd: { eng: [0.6, 'shock'], sui: [0.4, 'idle'] } })); }

// ================================================================ BEAT 2 "So England score first, and as the first Swiss taker walks up, he checks his bottle again." / fan / "It says two words..."
// C2a (beat 2 - 'walks'): low by the keeper at the corner of the box (England's kick done): he claps his gloves, the England end roars, the screen reads 1 - 0
{ const t0 = T.b2, t1 = T.walks2 - 0.15, cl = T.score2 + 0.05;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: KFAR.clone().add(V(-2.3 + 0.3 * k, 0.7, 1.9 - 0.2 * k)), l: KFAR.clone().add(V(0.3, 1.6, -1.2)), fov: 44 }; }, 'ms'),
    (u, t) => { const c1 = Math.max(0, Math.sin((t - cl) * 11)) * ease(cl - 0.1, cl, t) * (1 - ease(cl + 0.9, cl + 1.1, t));
      stand(KEEP, KFAR, t, [[-99, 'focus'], [cl - 0.05, 'grin'], [cl + 1.0, 'focus']], { ry: fc(KFAR, 0.3), still: true, k2cam: 0.7, hl: [-0.08 - 0.12 * c1, 1.25, 0.4], hr: [0.08 + 0.12 * c1, 1.25, 0.4], fwd: 0.04 * c1 }); carry(KEEP, t, () => ({ x: KFAR.x, z: KFAR.z })); },
    S_({ focusOn: KEEP, half: 6, crowd: crowdT([[-99, { eng: [0.6, 'idle'] }], [cl - 0.1, { eng: [0.95, 'cheer'], sui: [0.5, 'idle'] }]]) })); }
// C2b ('walks' - 'checks'): behind the goal line low, looking out: the first Swiss taker walks in from the halfway line with the ball, sets it on the spot
{ const t0 = T.walks2 - 0.15, t1 = T.checks2 - 0.1, a = pw(1.6, 0, SPZ + 7), b = pw(0.35, 0, SPZ + 0.55), set = t1 - 0.5;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(0.9 - 0.2 * k, 0.9, SPZ - 4.4 + 0.6 * k), l: pw(0.3, 1.05, SPZ + 1.5), fov: 42 }; }, 'ms'),
    (u, t) => {
      const bend = act(t, set, 0, 1, { settle: 0.3 }) * (1 - act(t, set + 0.35, 0, 1, { settle: 0.3 }));
      if (t >= set) H(SUI[0]).pose(cam, t, [[-99, 'focus']], { at: b, ry: PI + 0.15, dy: -0.12 * bend, fwd: 0.55 * bend, nod: 0.3 * bend, feet: [b.clone().add(V(-0.16, 0, 0)), b.clone().add(V(0.16, 0, 0))], o: { k2cam: 0.6, hl: [-0.12, lerp(1.0, 0.45, bend), lerp(0.42, 0.6, bend)], hr: [0.12, lerp(1.0, 0.45, bend), lerp(0.42, 0.6, bend)] } });
      else walk(SUI[0], a, b, t0 - 0.9, set, t, [[-99, 'stern'], [set - 0.5, 'focus']], { w: { k2cam: 0.7, hl: [-0.1, 1.0, 0.3], hr: [0.1, 1.0, 0.3] } });
      const h = SUI[0].handWorld('l', V()).lerp(SUI[0].handWorld('r', V()), 0.5); BALL.visible = true; { const hb = h.clone().add(V(0, 0.02, -0.12)), dr = ease(set + 0.2, set + 0.38, t); BALL.position.copy(hb.lerp(pw(0, 0.11, SPZ), dr)); } BALL.rotation.set(0, t * 0.2, 0); },
    S_({ focusOn: SUI[0], half: 6, crowd: { eng: [0.5, 'idle'], sui: [0.7, 'cheer'] } })); }
// C2c ('checks' - fan): low by his right post: the keeper crouches to the bottle on the grass, snatches it up and reads it, frowning
{ const t0 = T.checks2 - 0.1, t1 = T.fanS2 - 0.12, p = pw(GW - 0.6, 0, GZ + 0.25), grab = t0 + 0.35;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(GW - 2.4 + 0.3 * k, 0.75 + 0.2 * k, GZ + 2.6 - 0.2 * k), l: pw(GW - 0.3, lerp(0.9, 1.35, ease(grab, grab + 0.5, t)), GZ - 0.1), fov: 42 }; }, 'ms'),
    (u, t) => { const dn = act(t, t0 + 0.05, 0, 1, { wind: 0.05, settle: 0.2 }) * (1 - act(t, grab + 0.1, 0, 1, { wind: 0.05, settle: 0.35 })), bp = pw(GM.bottle.x, 0.12, GM.bottle.z), read = ease(grab + 0.15, grab + 0.5, t);
      H(KEEP).pose(cam, t, [[-99, 'focus'], [grab + 0.4, 'sceptical']], { at: p, ry: fc(p, 0.7), dy: -0.1 * dn, fwd: 0.62 * dn, nod: 0.25 * dn + 0.15 * read, feet: [p.clone().add(V(0.2, 0, 0.05)), p.clone().add(V(-0.2, 0, -0.05))], hands: [null, t < grab ? bp : null],
        o: { k2cam: 0.6, hr: [0.2, lerp(0.7, 1.45, read), 0.42], hl: [-0.1, lerp(0.9, 1.35, read), 0.45] } });
      if (t < grab) bottleDown(); else bottleIn(KEEP, 'r', { ry: fc(p, 0) - 0.3, s: lerp(1.4, BS, ease(grab + 0.2, grab + 0.6, t)) }); },
    S_({ focusOn: KEEP, half: 5, crowd: { eng: [0.45, 'idle'], sui: [0.6, 'idle'] } })); }
// C2d (fan line "Ha ha, he's reading his drink!"): the Swiss fan in the front row left of the goal, doubled up laughing, pointing at the keeper
{ const t0 = T.fanS2 - 0.12, t1 = T.It2 - 0.1, p = pw(GM.fanS.x, GM.Y0, GM.fanS.z);
  shot(t0, 'stand', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: p.clone().add(V(0.45 - 0.3 * k, 1.5, 2.55 - 0.25 * k)), l: p.clone().add(V(0, 1.5, 0)), fov: 40 }, t, T.fanS2 + 0.05, 4, 0.14); }, 'cu'),
    (u, t) => { const pt = ease(T.fanS2, T.fanS2 + 0.25, t), lf = Math.abs(Math.sin(t * 8)); stand(FANS, p, t, [[-99, 'grin'], [T.fanS2, 'laugh']], { ry: 0.15, still: true, k2cam: 0.8, hr: [lerp(0.25, 0.55, pt), lerp(1.0, 1.5, pt), lerp(0.3, 0.6, pt)], hl: [-0.3, 1.0 + 0.05 * lf, 0.35], fwd: 0.12 * lf * pt }); FANS.head.rotation.z += 0.08 * Math.sin(t * 9) * pt; },
    S_({ focusOn: FANS, dofType: 'cu', half: 4, crowd: { eng: [0.4, 'idle'], sui: [0.8, 'cheer'] } })); }
// C2e ('It' - 'so'): the sheet, close: AKANJI: DIVE LEFT lights up yellow; an arrow to his left
{ const t0 = T.It2 - 0.1, t1 = T.so2 - 0.08;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t), b = SHEET(BPA); return { p: b.clone().add(V(-0.3 + 0.4 * k, 0.16 - 0.1 * k, 0.8 - 0.25 * k)), l: b.clone().add(V(0, 0.0, 0)), fov: 38 }; }, 'insert'),
    (u, t) => { holdAt(KEEP, LINE(), BPA, t, [[-99, 'focus'], [T.dive2, 'grin']], { bry: -0.06 + 0.12 * Math.sin((t - t0) * 2.2), nod: 0.2, k2cam: 0.3 }); BOT.userData.hi(t > T.dive2 - 0.15 ? 0 : null); },
    S_({ focusOn: null, dofType: 'insert', half: 3 }));
  GFX.push({ a: T.dive2 - 0.1, b: T.so2 - 0.08, draw: (ctx, k) => { pill(ctx, 'DIVE LEFT', X.W / 2, 1480, k, '#ffd23a'); } }); }
// C2f ('so' - 'dives'): low behind the taker's right shoulder: his run-up and the strike; the keeper beyond already moving
{ const t0 = T.so2 - 0.08, t1 = KICK1 + 0.12, tk = KICK1;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(0.8, 1.8 - 0.1 * k, SPZ + 10.5 - 1.0 * k), l: pw(-2.0, 1.0, GZ + 1), fov: 38 - 1 * k }; }, 'ms'),
    (u, t) => { kick(SUI[0], t, tk, [[-99, 'focus'], [tk - 0.1, 'angry']]); ballOn(t, tk, pw(2.55, 0.45, GZ + 0.35), 0.44); dive(KEEP, LINE(), t, tk - 0.05, 1, 'focus', { reach: pw(2.55, 0.45, GZ + 0.35) }); },
    S_({ focusOn: SUI[0], half: 8, dofK: 0.12, crowd: { eng: [0.6, 'shock'], sui: [0.6, 'shock'] } }));
  X.im('scuff', tk - 0.02, () => pw(-0.3, 0.02, SPZ + 0.2), { dir: V(0.3, 0, -1), size: 1.0 }); }
// C2g ('dives' - beat 3): THE SAVE: low in the goalmouth to his left: he flies at the lens, palms the ball away; freeze, then he lands in a burst of turf,
// springs up and roars at the Swiss end
const SAVE = KICK1 + 0.44;
// time warp through the save: the speed eases from 1 down to 0.15 and back over SW seconds (no dead stop)
const SW = 0.6, SW0 = SAVE - 0.15, SLOW = (t) => { const x = clamp((t - SW0) / SW); return t - 0.85 * SW * (x / 2 - Math.sin(2 * PI * x) / (4 * PI)); };
{ const t0 = KICK1 + 0.12, t1 = T.b3, reach = pw(2.55, 0.45, GZ + 0.35), up = SAVE + 0.75;
  shot(t0, 'pen', raw(t0, (t) => { const k = ease(SAVE - 0.05, SAVE + 0.25, t), d = ease(SAVE + 0.3, t1, t); return snapIn({ p: pw(5.6 - 0.4 * k + 0.9 * d, 1.2 + 0.5 * d, GZ + 1.9 - 0.2 * k + 0.8 * d), l: pw(2.1 - 0.4 * d, 0.45 + 0.35 * d, GZ - 0.5), fov: 50 - 3 * k }, t, SAVE, 5, 0.18); }, 'ms'),
    (u, t) => { const tt = SLOW(t);   // a short eased slow-motion beat on the hit
      dive(KEEP, LINE(), tt, KICK1 - 0.05, 1, [[-99, 'focus'], [SAVE - 0.05, 'shock'], [up, 'angry']], { reach, up });
      if (t > up + 0.35) { const k = ease(up + 0.35, up + 0.6, t); KEEP.body.rotation.x -= 0.1 * k; }
      { const rb = clamp((t - SAVE - 0.02) / 0.32); if (rb > 0 && rb < 1) { KEEP.root.position.x -= 0.08 * Math.sin(PI * rb) * (1 - 0.4 * rb); KEEP.root.updateMatrixWorld(true); } }   // the ball's push: he gives a few cm back on the hit
      ballOn(tt, KICK1, reach, 0.44, (s) => { const q = reach.clone().add(V(2.4 * s, 0, 3.0 * s)); q.y = fall(s, 0.35 + 0.6 * Math.min(s, 0.2), 0.11, [0.3, 0.12]); return q; }); },
    S_({ focusOn: KEEP, half: 5, kicks: [[SAVE, 6]], crowd: crowdT([[-99, { eng: [0.6, 'shock'], sui: [0.6, 'shock'] }], [SAVE + 0.3, { eng: [1, 'cheer'], sui: [0.8, 'angry'] }]]) }));
  X.im('thump', SAVE, () => reach.clone(), { dir: V(1, 0, 1), size: 1.0 }); X.im('turf', SAVE + 0.33, () => pw(2.2, 0.02, GZ + 0.4), { dir: V(1, 0, 0.6), size: 1.6 }); X.im('scuff', up + 0.1, () => pw(1.5, 0.02, GZ + 0.3), { dir: V(-1, 0, 0.5), size: 0.9 }); }

// ================================================================ BEAT 3 "But on the very next kick he dives right instead, and the ball flies in to his left." / fan "Your bottle is useless, goalie!"
// D3a (beat 3 - 'dives'): the second Swiss taker on the spot, low behind the ball: a long stare at the keeper, the run, the strike
{ const t0 = T.b3, t1 = KICK2 + 0.1, tk = KICK2;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(-1.15, 1.25, SPZ + 9.6 - 1.2 * k), l: pw(-0.55, 0.95, GZ + 1), fov: 32 - 1 * k }; }, 'ms'),
    (u, t) => { kick(SUI[1], t, tk, [[-99, 'stern'], [tk - 0.3, 'angry']]); ballOn(t, tk, pw(2.1, 0.6, GZ - 0.3), 0.42); dive(KEEP, LINE(), t, tk - 0.02, -1, 'focus'); bottleDown(); },
    S_({ focusOn: SUI[1], half: 8, dofK: 0.12, crowd: { eng: [0.5, 'idle'], sui: [0.6, 'idle'] } }));
  X.im('scuff', tk - 0.02, () => pw(-0.3, 0.02, SPZ + 0.2), { dir: V(0.3, 0, -1), size: 1.0 }); }
// D3b ('dives' - fan): low in front of the goal: he throws himself to his right (screen left) and the ball flies past into the other side of the net
const GOAL2 = KICK2 + 0.42;
{ const t0 = KICK2 + 0.1, t1 = T.fanS3 - 0.12, to = pw(2.1, 0.6, GZ - 0.3);
  shot(t0, 'pen', raw(t0, (t) => { const k = ease(GOAL2 - 0.1, GOAL2 + 0.3, t), d = ease(GOAL2 + 0.3, t1, t); return { p: pw(-7.2 + 0.3 * k + 1.4 * d, 1.9 + 0.3 * d, GZ + 1.2 - 0.1 * k + 1.2 * d), l: pw(0.0 - 0.9 * d, 0.5, GZ + 0.25), fov: 44 - 3 * k }; }, 'ms'),
    (u, t) => { const x2 = clamp((t - GOAL2 + 0.1) / 0.6), tt = t - 0.85 * 0.6 * (x2 / 2 - Math.sin(2 * PI * x2) / (4 * PI));   // eased slow motion as the ball hits the net
      dive(KEEP, LINE(), tt, KICK2 - 0.02, -1, [[-99, 'focus'], [GOAL2, 'shock'], [GOAL2 + 0.5, 'pain']], { up: GOAL2 + 2.6 }); ballOn(tt, KICK2, to, 0.42, inNet(to)); BALL.visible = true;
      if (t > GOAL2 + 0.6) { const w = ease(GOAL2 + 0.6, GOAL2 + 0.9, t); KEEP.body.rotation.x += 0.12 * w * Math.sin(t * 4.5); KEEP.head.rotation.z += 0.15 * w * Math.sin(t * 3.1); }
      { const rb = clamp((t - (KICK2 + 0.42)) / 0.35); if (rb > 0 && rb < 1) { KEEP.root.position.x += 0.08 * Math.sin(PI * rb) * (1 - 0.4 * rb); KEEP.root.updateMatrixWorld(true); } } },
    S_({ focusOn: KEEP, half: 6, kicks: [[GOAL2, 4]], net: (t) => ({ at: [2.1, 0.6], k: t < GOAL2 ? 0 : ring(t, GOAL2, 2.2, 0.35) * 0.4 + 0.6 * (1 - ease(GOAL2 + 0.1, GOAL2 + 1.2, t)) }),
      crowd: crowdT([[-99, { eng: [0.5, 'shock'], sui: [0.5, 'idle'] }], [GOAL2 + 0.1, { eng: [0.6, 'angry'], sui: [1, 'cheer'] }]]) }));
  X.im('turf', KICK2 + 0.43, () => pw(-1.6, 0.02, GZ + 0.3), { dir: V(-1, 0, 0.7), size: 1.4 }); }
// D3c (fan line): the Swiss fan howling, holding up his own water bottle and shaking it
{ const t0 = T.fanS3 - 0.12, t1 = T.b4, p = pw(GM.fanS.x, GM.Y0, GM.fanS.z);
  shot(t0, 'stand', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: p.clone().add(V(-0.5 + 0.3 * k, 1.45, 2.5 - 0.3 * k)), l: p.clone().add(V(0.05, 1.55, 0)), fov: 40 }, t, T.fanS3 + 0.05, 4, 0.14); }, 'cu'),
    (u, t) => { const sh = Math.sin(t * 13) * ease(T.fanS3, T.fanS3 + 0.2, t); stand(FANS, p, t, [[-99, 'laugh'], [T.fanS3 + 0.5, 'grin'], [T.fanS3 + 0.8, 'laugh']], { ry: -0.15, still: true, k2cam: 0.8, hr: [0.34 + 0.04 * sh, 1.62 + 0.06 * sh, 0.35], hl: [-0.28, 1.05, 0.35], fwd: 0.06 * Math.abs(Math.sin(t * 7)) });
      bottleIn(FANS, 'r', { rz: 0.3 * sh }); FANS.head.rotation.z += 0.07 * Math.sin(t * 10); KEEP.root.visible = false; },
    S_({ focusOn: FANS, dofType: 'cu', half: 4, crowd: { eng: [0.4, 'idle'], sui: [0.9, 'cheer'] } })); }

// ================================================================ BEAT 4 "Then two more Swiss kicks fly past him, so one more English goal will win it." / England fan "I can't look, I can't look!"
// E4a (beat 4 - KICK4): the third taker: keeper dives to his left, the ball screams into the top corner above his gloves
const GOAL3 = KICK3 + 0.38, GOAL4 = KICK4 + 0.5;
{ const t0 = T.b4, t1 = KICK4 - 0.35, to = pw(3.1, 2.15, GZ - 0.2);
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(-0.9 + 0.2 * k, 0.6, GZ + 4.6 - 0.6 * k), l: pw(0.9, 1.1, GZ), fov: 48 }; }, 'ms'),
    (u, t) => { const tt = t > GOAL3 && t < GOAL3 + 0.25 ? GOAL3 : t > GOAL3 + 0.25 ? t - 0.25 : t; kick(SUI[2], tt, KICK3, [[-99, 'stern'], [KICK3, 'angry']], {}); dive(KEEP, LINE(), tt, KICK3 - 0.05, 1, [[-99, 'focus'], [GOAL3, 'shock']]); ballOn(tt, KICK3, to, 0.38, inNet(to), { rise: 0.6 }); },
    S_({ focusOn: KEEP, half: 7, kicks: [[GOAL3, 4]], net: (t) => ({ at: [3.1, 2.1], k: t < GOAL3 ? 0 : 0.8 * (1 - ease(GOAL3 + 0.1, GOAL3 + 0.9, t)) }), crowd: crowdT([[-99, { eng: [0.5, 'idle'] }], [GOAL3 + 0.05, { eng: [0.6, 'angry'], sui: [1, 'cheer'] }]]) }));
  X.im('turf', KICK3 + 0.44, () => pw(1.7, 0.02, GZ + 0.35), { dir: V(1, 0, 0.6), size: 1.3 }); }
// E4b (KICK4 - 'so'): the fourth taker rolls it down the middle as the keeper goes left
{ const t0 = KICK4 - 0.35, t1 = T.so4 - 0.1, to = pw(0.1, 0.11, GZ - 1.2);
  shot(t0, 'pen', raw(t0, (t) => { const k = ease(GOAL4 - 0.2, GOAL4 + 0.2, t); return { p: pw(0.3 - 0.3 * k, 0.45, GZ + 3.2 - 0.3 * k), l: pw(0.3, 0.7, GZ - 0.4), fov: 50 - 3 * k }; }, 'ms'),
    (u, t) => { dive(KEEP, LINE(), t, KICK4 + 0.05, 1, [[-99, 'focus'], [GOAL4, 'pain']]); ballOn(t, KICK4, to, 0.5, inNet(to), { rise: 0.02 }); BALL.visible = true; },
    S_({ focusOn: KEEP, half: 6, net: (t) => ({ at: [0.1, 0.3], k: t < GOAL4 ? 0 : 0.6 * (1 - ease(GOAL4 + 0.1, GOAL4 + 0.9, t)) }), crowd: crowdT([[-99, { eng: [0.5, 'shock'] }], [GOAL4, { eng: [0.5, 'angry'], sui: [1, 'cheer'] }]]) }));
  X.im('turf', KICK4 + 0.5, () => pw(1.6, 0.02, GZ + 0.35), { dir: V(1, 0, 0.6), size: 1.2 }); }
// E4c ('so' - England fan): the last England taker walks up, ball under his arm, past the lens toward the spot; the Swiss keeper bouncing on the line
{ const t0 = T.so4 - 0.1, t1 = T.fanE4 - 0.12, a = pw(-1.2, 0, SPZ + 5.5), b = pw(-0.2, 0, SPZ + 0.8);
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(0.55, 1.35, SPZ - 2.7 + 0.5 * k), l: pw(-0.75 + 0.35 * k, 1.2, SPZ + 4.0 - 2.4 * k), fov: 40 }; }, 'cu'),
    (u, t) => { walk(ENG5, a, b, t0 - 0.3, t1 + 0.4, t, [[-99, 'stern'], [t0 + 0.8, 'focus']], { ryEnd: PI, w: { k2cam: 0.8, hl: [-0.18, 1.02, 0.32], hr: [0.18, 1.02, 0.32] } }); const h = ENG5.handWorld('l', V()).lerp(ENG5.handWorld('r', V()), 0.5); BALL.visible = true; BALL.position.copy(h).add(V(0, 0.04, 0)); ready(SWK, LINE(), t, 'stern', { ph: 1.3 }); },
    S_({ focusOn: ENG5, dofType: 'cu', half: 5, crowd: { eng: [0.8, 'idle'], sui: [0.6, 'idle'] } })); }
// E4d (England fan line): the England fan with both hands over her eyes, peeping, rocking
{ const t0 = T.fanE4 - 0.12, t1 = T.b5, p = pw(GM.fanE.x, GM.Y0, GM.fanE.z);
  shot(t0, 'stand', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: p.clone().add(V(0.35 - 0.3 * k, 1.5, 2.45 - 0.3 * k)), l: p.clone().add(V(0, 1.5, 0)), fov: 40 }, t, T.fanE4 + 0.05, 4, 0.14); }, 'cu'),
    (u, t) => { const rk = Math.sin(t * 5), peep = 0.5 + 0.5 * Math.sin(t * 4); stand(FANE, p, t, [[-99, 'panic'], [T.fanE4 + 0.6, 'worried'], [T.fanE4 + 1.0, 'panic']], { ry: 0.1, still: true, k2cam: 0.75, hl: [-0.12, 1.72 + 0.04 * peep, 0.36], hr: [0.12 + 0.06 * peep, 1.7 - 0.08 * peep, 0.36], fwd: 0.06 * rk, tilt: 0.05 * rk }); },
    S_({ focusOn: FANE, dofType: 'cu', half: 4, crowd: { eng: [0.6, 'shock'], sui: [0.5, 'idle'] } })); }

// ================================================================ BEAT 5 "You see, the bottle was never useless, because England study where every taker likes to shoot." "And for that second kick..."
// F5a (beat 5 - 'And'): by the box line, the keeper turns the bottle in his gloves; the homework card: a goal with three dots in the left corner
{ const t0 = T.b5, t1 = T.And5 - 0.1;
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: KFAR.clone().add(V(-1.7 + 1.3 * k, 1.15 + 0.2 * k, 2.4 - 0.6 * k)), l: KFAR.clone().add(V(0, 1.45, 0)), fov: 42 - 2 * k }; }, 'cu'),
    (u, t) => { const tw = 0.4 * Math.sin((t - t0) * 1.8); stand(KEEP, KFAR, t, [[-99, 'focus'], [T.never5, 'scheme'], [T.study5, 'focus']], { ry: fc(KFAR, 0.25), still: true, k2cam: 0.8, hr: [0.15, 1.35 + 0.06 * Math.sin(t * 2.3), 0.42], hl: [-0.1 + 0.08 * Math.sin(t * 1.7), 1.3, 0.44], nod: 0.1 + 0.08 * Math.sin(t * 2.6), tilt: 0.06 * Math.sin(t * 1.9), fwd: 0.04 * Math.sin(t * 1.3) }); bottleIn(KEEP, 'r', { ry: fc(KFAR, 0) + tw, rx: -0.15 }); },
    S_({ focusOn: KEEP, dofType: 'cu', half: 4, xf: true, crowd: { eng: [0.6, 'idle'], sui: [0.5, 'idle'] } }));
  GFX.push({ a: T.study5 - 0.15, b: t1, draw: (ctx, k) => goalCard(ctx, k) }); }
// F5b ('And' - beat 6): THUMBNAIL SHOT. Close on his face beside the bottle: SCHAR: FAKE RIGHT - DIVE LEFT lights up; his eyes go wide, then he winces
const THUMB = T.said5 + 0.2; X.P087.THUMB = THUMB;
{ const t0 = T.And5 - 0.1, t1 = T.b6;
  shot(t0, 'pen', raw(t0, (t) => { const k = ease(t0, THUMB - 0.2, t), d = ease(THUMB + 0.35, t1, t); return { p: KFAR.clone().add(V(-0.75 + 0.2 * k + 0.35 * d, 1.5 + 0.08 * d, 1.75 - 0.15 * k - 0.3 * d)), l: KFAR.clone().add(V(0.1, 1.5, 0)), fov: 42 }; }, 'cu'),
    (u, t) => { const held = t > THUMB - 0.25 && t < THUMB + 0.3, tt = held ? THUMB - 0.05 : t, w = ease(T.listen5 - 0.1, T.listen5 + 0.2, tt);
      stand(KEEP, KFAR, tt, [[-99, 'focus'], [T.second5, 'sceptical'], [T.said5 - 0.05, 'shock'], [T.listen5, 'pain']], { ry: fc(KFAR, 0.2), still: true, k2cam: 0.85, hr: [0.26, 1.52, 0.38], hl: [-0.2 - 0.15 * w, 1.35 + 0.35 * w, 0.4], nod: -0.05 - 0.1 * w, tilt: 0.06 * w });
      bottleIn(KEEP, 'r', { ry: fc(KFAR, 0) - 0.15, rx: -0.05 }); BOT.userData.hi(tt > T.second5 ? 1 : null); },
    S_({ focusOn: KEEP, dofType: 'cu', half: 4, crowd: { eng: [0.5, 'idle'], sui: [0.5, 'idle'] } })); }

// ================================================================ BEAT 6 "So the last English taker smashes it into the top corner, and England win, five three."
// G6a (beat 6 - 'win'): low in front of the goal: the run, the strike into the top corner, the Swiss keeper the wrong way, the net balloons
const GOAL5 = KICK5 + 0.36;
{ const t0 = T.b6, t1 = T.win6 - 0.15, tc = KICK5 + 0.08, to = pw(-3.05, 2.1, GZ - 0.2);
  const A6 = (u, t) => { const tt = t > GOAL5 && t < GOAL5 + 0.25 ? GOAL5 : t > GOAL5 + 0.25 ? t - 0.25 : t; kick(ENG5, tt, KICK5, [[-99, 'focus'], [KICK5, 'angry'], [GOAL5 + 0.2, 'grin']]); dive(SWK, LINE(), tt, KICK5 - 0.05, 1, 'focus'); ballOn(tt, KICK5, to, 0.36, inNet(to), { rise: 0.5 }); if (t > GOAL5 + 0.7) { const w = ease(GOAL5 + 0.7, GOAL5 + 1.0, t); SWK.body.rotation.x += 0.12 * w * Math.sin(t * 4); SWK.head.rotation.z += 0.18 * w * Math.sin(t * 2.7); } };
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, tc, t); return { p: pw(-0.8 + 0.3 * k, 1.8 - 0.3 * k, SPZ + 11.5 - 2.5 * k), l: pw(-1.3, 1.1, GZ + 1), fov: 38 - 1 * k }; }, 'ms'), A6,
  S_({ focusOn: ENG5, half: 9, dofK: 0.1, kicks: [[GOAL5, 7]], net: (t) => ({ at: [-3.05, 2.1], k: t < GOAL5 ? 0 : ring(t, GOAL5, 2.5, 0.3) * 0.3 + 0.9 * (1 - ease(GOAL5 + 0.15, GOAL5 + 1.2, t)) }), crowd: crowdT([[-99, { eng: [0.7, 'shock'], sui: [0.6, 'shock'] }], [GOAL5 + 0.05, { eng: [1, 'cheer'], sui: [0.8, 'shock'] }]]) }));
  shot(tc, 'pen', raw(tc, (t) => { const k = ease(GOAL5 - 0.1, GOAL5 + 0.4, t), d = ease(GOAL5 + 0.4, t1, t); return snapIn({ p: pw(7.4 - 0.4 * k - 1.2 * d, 1.9 + 0.4 * d, GZ + 1.2 - 0.1 * k + 1.6 * d), l: pw(-0.3 - 0.5 * k + 0.8 * d, 0.8 + 0.2 * k, GZ + 0.2), fov: 46 - 2 * k }, t, GOAL5, 4, 0.16); }, 'ms'), A6,
  S_({ focusOn: SWK, half: 9, dofK: 0.1, kicks: [[GOAL5, 7]], net: (t) => ({ at: [-3.05, 2.1], k: t < GOAL5 ? 0 : ring(t, GOAL5, 2.5, 0.3) * 0.3 + 0.9 * (1 - ease(GOAL5 + 0.15, GOAL5 + 1.2, t)) }), crowd: crowdT([[-99, { eng: [0.7, 'shock'], sui: [0.6, 'shock'] }], [GOAL5 + 0.05, { eng: [1, 'cheer'], sui: [0.8, 'shock'] }]]) }));
  X.im('scuff', KICK5 - 0.02, () => pw(-0.3, 0.02, SPZ + 0.2), { dir: V(0.3, 0, -1), size: 1.1 }); X.im('turf', KICK5 + 0.45, () => pw(1.6, 0.02, GZ + 0.35), { dir: V(1, 0, 0.6), size: 1.2 }); }
// G6b ('win' - beat 7): the keeper sprints out from the box line roaring, bottle in his fist, the England end on its feet; tracking with him
{ const t0 = T.win6 - 0.15, t1 = T.b7, a = KFAR.clone(), b = KFAR.clone().add(V(-5.5, 0, 5.5));
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t), q = a.clone().lerp(b, ease(t0, t1 + 0.3, t)); return { p: q.clone().add(V(-2.8, 0.75, 1.6)), l: q.clone().add(V(0.2, 1.35, -0.2)), fov: 44 }; }, 'ms'),
    (u, t) => { walk(KEEP, a, b, t0 - 0.1, t1 + 0.3, t, [[-99, 'grin'], [t0 + 0.3, 'angry'], [t0 + 1.0, 'laugh']], { w: { run: true, step: 1.0, k2cam: 0.7, hl: [-0.35, 1.75 + 0.05 * Math.sin(t * 9), 0.2], hr: [0.38, 1.8 + 0.05 * Math.sin(t * 9 + 1), 0.2] }, gain: 1.2 }); bottleIn(KEEP, 'r', { rz: 0.4 }); },
    S_({ focusOn: KEEP, half: 6, crowd: { eng: [1, 'cheer'], sui: [0.8, 'shock'] } }));
  for (let q = t0 + 0.1; q < t1; q += 0.3) { const qq = q; X.im('scuff', qq, () => a.clone().lerp(b, ease(t0, t1 + 0.3, qq)).add(V(0, 0.02, 0)), { dir: V(1, 0, -1), size: 0.8 }); } }

// ================================================================ BEAT 7 "Would you trust a water bottle?"
// H7 (beat 7 - end): the keeper, close, holds the bottle up beside his grin and taps it; WOULD YOU TRUST IT?
{ const t0 = T.b7, t1 = DUR, p = KFAR.clone().add(V(-5.5, 0, 5.5));
  shot(t0, 'pen', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: p.clone().add(V(-0.85 + 0.2 * k, 1.35, 2.4 - 0.3 * k)), l: p.clone().add(V(0, 1.42, 0)), fov: 40 - 2 * k }; }, 'cu'),
    (u, t) => { const tap = act(t, T.trust7, 0, 1, { settle: 0.3 }) * (1 - act(t, T.trust7 + 0.35, 0, 1, { settle: 0.3 })); stand(KEEP, p, t, [[-99, 'laugh'], [t0 + 0.3, 'grin'], [T.trust7, 'scheme']], { ry: fc(p, 0.1), still: true, k2cam: 0.85, hr: [0.34, 1.3, 0.35], hl: [lerp(-0.2, 0.15, tap), 1.45 + 0.1 * tap, 0.4], tilt: 0.05 });
      bottleIn(KEEP, 'r', { ry: fc(p, 0) }); },
    S_({ focusOn: KEEP, dofType: 'cu', half: 4, xf: true, crowd: { eng: [0.9, 'cheer'], sui: [0.5, 'idle'] } }));
  GFX.push({ a: T.trust7 - 0.1, b: t1 + 0.1, draw: (ctx, k) => pill(ctx, 'WOULD YOU TRUST IT?', X.W / 2, 560, k, '#ffd23a') }); }

}
