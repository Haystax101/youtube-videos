// Ep 086 "Why This Defender Lies Down At Every Free Kick": every shot (beats 0-8). A MADE-UP cup final: HARBOUR (red, defending, 1-0 up) v
// ROVERS (sky blue). Nobody in it is a real person; the real 2018 case (beat 7) is shown with plain navy / grey kits and generic figures.
// build(X) pushes the shots in time order. Every event is keyed to words (wt with fractional fallbacks); every pose, camera and prop value is a pure
// function of t; every act starts with reset(). Weight (weight.js): run-ups go through carry(); the kicks, the wall jumps, the drop to the grass, the
// keeper's dive and the captain's storm go through act() / track() / spring(); every hit freezes a beat (hitT), then the reaction.
// Cinematic bar (083/085): cameras 0.3-0.8 m high, 2.3-3.3 m away, push in on the strikes; turf where a boot or the ball tears the grass, a thump on a
// body hit, a trail on the low drive; low warm sun from the goal end, exp 0.8; no floating specks.
// Set: freekick2018.js pitch() (dia1996 stadium, drawn card crowd, turf with painted lines). Set coords: goal x -52.5 (mouth +x), ball spot
// (-30.1, 1.2), wall x -39.25 z 0.3..2.25 facing +x, the lying man (-40.2, 1.25), keeper (-51.9, -0.9).
import * as FK from '../../prototypes/ricks-look/freekick2018.js';
import * as RB from '../../prototypes/ricks-look/rugby.js';
import { E as EZ, track, ring, act, spring, carry } from '../../prototypes/ricks-look/weight.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); await document.fonts.load('900 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PI = Math.PI, NB = X.TL.beats.length;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const spk = (b, who, fb) => { for (const w of X.WORDS) if (w.bi === b && w.speaker === who) return w.s; return fb; };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ms') => { const f = (sec) => { const c = fn(t0 + sec); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const snapIn = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };

// ---------------------------------------------------------------- light, set
Object.assign(X.LOOK, FK.looks(V)); X.makeEnv();
const G = await FK.pitch(X); G.userData.cam = cam; const M = G.userData.marks;
const pw = (x, y, z) => wp(G, V(x, y, z)), mw = (v, dx = 0, dy = 0, dz = 0) => wp(G, v.clone().add(V(dx, dy, dz)));
const CUP = X.addProp(FK.cup(THREE)); CUP.userData.cls = 'metal';
const CUPAT = V(-55.2, 0, -8.2);   // presentation plinth behind the goal line, beside the near post

// ---------------------------------------------------------------- cast (rugby.js people: shirt, number, shorts, socks; rich faces)
await RB.init(X);
const P = (team, i, num, name, o = {}) => { const c = RB.person(FK.kitSpec(team, i, { rich: X.RICH, ...o }), { num, prop: name }); c.qaName = name; return c; };
const DEF = P('harbour', 2, 4, 'defender', { hairStyle: 'side', hair: '#c8944a', browC: '#8a5a2a', wide: 0.96 });
const CAPT = P('harbour', 1, 5, 'captain', { hair: '#3a2416', beard: '#3a2416', browC: '#2a1a12', wide: 1.12 });
const W1 = P('harbour', 0, 6, 'wall1'), W2 = P('harbour', 4, 8, 'wall2', { hairStyle: 'side' }), W3 = P('harbour', 6, 3, 'wall3');
const STR = P('rovers', 3, 9, 'striker', { hairStyle: 'side', hair: '#1a1214', browC: '#1a1214', stubble: true });
const KEEP = P('keeper', 5, 1, 'keeper', { hairStyle: 'side' });
const REF = RB.person(FK.kitSpec('ref', 7, { rich: X.RICH, hairStyle: 'side', hair: '#6a6460', sleeveTo: 0.42 }), { prop: 'ref' }); REF.qaName = 'ref';
const NV = [0, 1, 2].map(i => P('navy', i + 3, [6, 14, 20][i], 'navy' + i)), NVL = P('navy', 2, 77, 'navylie', { hairStyle: 'side', hair: '#2a1a12' }), TAK = P('navyB', 6, 10, 'taker');
const WALL = [W1, CAPT, W2, W3], ALL = [DEF, ...WALL, STR, KEEP, REF, ...NV, NVL, TAK];
STR.setTalk(X.talk('striker')); CAPT.setTalk(X.talk('captain')); DEF.setTalk(X.talk('defender'));
// captain's armband: a yellow band round the left sleeve
{ const band = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd23a', side: THREE.DoubleSide })); band.userData.noCheck = band.userData.noInk = true; CAPT.body.add(band); CAPT.userData.band = band; }
const bandOn = () => { const a = CAPT.arms.l, p = a.hand.position, s = a.sh; const b = CAPT.userData.band; b.position.set(lerp(s.x, p.x, 0.3), lerp(s.y, p.y, 0.3), lerp(s.z, p.z, 0.3)); b.lookAt(CAPT.body.localToWorld(V(p.x, p.y, p.z))); b.rotateX(PI / 2); };
const BALL = X.addProp(FK.ball(THREE)), SPR = X.addProp(FK.spray(THREE));
const CAN = X.addProp((() => { const g = new THREE.Group(), k = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 14), new THREE.MeshStandardMaterial({ color: '#e8e8ec', roughness: 0.35, metalness: 0.4 })); k.position.y = 0.1; g.add(k);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.04, 10), new THREE.MeshStandardMaterial({ color: '#2a72d8', roughness: 0.4 })); cap.position.y = 0.22; g.add(cap); g.traverse(q => { q.userData.noCheck = true; }); return g; })());
const MYPROPS = [BALL, SPR, CAN, CUP];

// ---------------------------------------------------------------- helpers
const reset = () => { RB.clean(); for (const c of ALL) { c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); } SPR.userData.set(1); };
const shot = (t0, env, camf, fn, o) => shot0(t0, env, camf, (u, t) => { reset(); const r = fn(u, t); if (CAPT.root.visible) bandOn(); return r; }, o);
const S_ = (o = {}) => ({ place: G.name, noFit: true, noDutch: true, live: 0, dofType: 'ms', ...o });
const YW = PI / 2;   // the wall faces +x (toward the ball)
const FACE_GOAL = -PI / 2;
const score = (min, o = {}) => G.userData.score.set({ homeName: 'HARBOUR', awayName: 'ROVERS', home: 1, away: 0, min, ...o });
const Q = (c, q, ex, t, o) => RB.act(c, q, ex, t, o);
const stand = (c, p, face, ex, t, o = {}) => Q(c, { ...RB.standQ(p, V(Math.sin(face), 0, Math.cos(face))), ...(o.q || {}) }, ex, t, o);
const spot = () => mw(M.ball);
// the wall: jump at time J (peak), each man a touch apart; exprs
const JUMP = 0.9;
const wall = (t, J = null, ex = null, o = {}) => { X.touch(WALL.filter(c => !(o.skip && o.skip.includes(c)))); WALL.forEach((c, i) => { if (o.skip && o.skip.includes(c)) return; const off = [0.03, -0.02, 0.0, 0.05][i]; const ph = J == null ? 0 : lin(J + off - 0.48 * JUMP, J + off + 0.52 * JUMP, t);
  const e = ex ? ex[i] : [[-99, ['focus', 'stern', 'worried', 'focus'][i]], ...(J != null ? [[J - 0.5, 'panic'], [J + 0.5, ['worried', 'stern', 'focus', 'worried'][i]]] : [])];
  const wq = FK.wallQ(THREE, mw(M.wall[i]), YW + (o.look ? o.look[i] || 0 : 0), ph, t, { ph: i * 1.3 }); if (o.mod) o.mod(c, i, wq); Q(c, wq, e, t, { k2cam: o.k2cam ?? 0.55 }); if (o.after) o.after(c, i); }); };
// the wall men bounce on their toes while they wait (small hops, each on his own beat), used as wall(..., { after: hop(t, a, b) })
const hop = (t, a, b) => (c, i) => { const w = ease(a, a + 0.3, t) * (1 - ease(b - 0.3, b, t)); c.root.position.y += w * 0.05 * Math.max(0, Math.sin(t * 7.5 + i * 1.9)); };
// the defender: lying behind the wall (head +z, front toward the goal)
const LIEP = () => mw(M.lie);
const lieQ = (o = {}) => FK.lieQ(THREE, LIEP(), 0, FACE_GOAL, o);
const standBehind = () => ({ ...RB.standQ(mw(M.lie, 0.15, 0, -0.1), V(1, 0, 0)), hands: [[0.05, -0.45, 0.1], [0.1, -0.44, 0.08]] });
// drop to the grass over [T0, T0 + 0.42]: knees first, then flat (the last part too late: gravity), a ring on the landing
const dropK = (t, T0) => track([[T0, 0], [T0 + 0.18, 0.35, EZ.in], [T0 + 0.42, 1.04, EZ.in], [T0 + 0.6, 1.0]])(t);
const defDrop = (t, T0, ex, o = {}) => { const k = dropK(t, T0); const q = RB.mixQ(standBehind(), lieQ({ prop: o.prop ?? 0.45 }), clamp(k)); q.p = q.p.clone(); q.p.y += 0.02 * ring(t, T0 + 0.42, 3, 0.12); return Q(DEF, q, ex, t, { k2cam: 0.7 }); };
const defLie = (t, ex, o = {}) => Q(DEF, lieQ({ prop: (o.prop ?? 0.45) + 0.04 * Math.sin(t * 1.9), curl: o.curl || 0, up: o.up || 0, q: o.q }), ex, t, { k2cam: o.k2cam ?? 0.72 });
// the striker: runs in from his mark and strikes at time K toward direction dir (world), with a planted kick (kickQ) in the last 0.45 s
const RUNUP = 0.95;
const strike = (t, K, dir, ex, o = {}) => { const b = spot(), plant = b.clone().addScaledVector(dir, -0.28).add(V(0, 0, 0.12)), start = mw(M.striker);
  const k = 0.5 + (t - K) / 0.9;
  if (t < K - RUNUP) { stand(STR, start, Math.atan2(b.x - start.x, b.z - start.z), ex, t, { k2cam: 0.6 }); carry(STR, t, () => ({ x: start.x, z: start.z })); return; }
  if (k < 0.12) { const kr = lin(K - RUNUP, K - 0.34, t), p = start.clone().lerp(plant, EZ.in(kr) * 0.55 + kr * 0.45); RB.run(STR, p, plant.clone().sub(start), kr * start.distanceTo(plant), ex, t, { lean: 0.22, k2cam: 0.6 });
    carry(STR, t, (q) => { const kk = lin(K - RUNUP, K - 0.34, q), pp = start.clone().lerp(plant, EZ.in(kk) * 0.55 + kk * 0.45); return { x: pp.x, z: pp.z }; }); return; }
  Q(STR, FK.kickQ(THREE, plant, dir, clamp(k)), ex, t, { k2cam: 0.6 }); STR.body.rotation.x += 0.05 * ring(t, K, 2.5, 0.25); };
const hitT = (t, T0, d = 0.42) => (t > T0 && t < T0 + d ? T0 + 0.001 : t);   // a hit: the world freezes a beat, then the reaction
// the ball on a keyed path: keys [[t, x, y, z], ...] (set coords), spin along the travel
const ballAt = (keys, t) => { if (t <= keys[0][0]) return V(keys[0][1], keys[0][2], keys[0][3]); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, ...p] = keys[i - 1], [b, ...q] = keys[i], k = (t - a) / (b - a), e = keys[i][4] || ((u) => u);
    return V(lerp(p[0], q[0], k), lerp(p[1], q[1], e(k)), lerp(p[2], q[2], k)); } const L = keys.at(-1); return V(L[1], L[2], L[3]); };
const putBall = (p, spin = 0, yaw = 0) => { BALL.visible = true; BALL.position.copy(wp(G, V(p.x, p.y - 0.11, p.z))); BALL.userData.roll(spin, yaw); BALL.updateMatrixWorld(true); };
const keeperStand = (t, ex, o = {}) => { const p = mw(M.keeper, 0, 0, o.dz || 0); const sway = 0.06 * Math.sin(t * 2.4); Q(KEEP, { ...RB.standQ(p.clone().add(V(0, 0, sway)), V(1, 0, 0)), hy: 0.72, hands: [[0.15, -0.3, 0.32], [0.15, -0.3, -0.32]], feet: [[0.05, 0, 0.28], [0.05, 0, -0.28]] }, ex, t, { k2cam: 0.6 }); carry(KEEP, t, (q) => ({ x: p.x, z: p.z + 0.06 * Math.sin(q * 2.4) })); };
const cupOn = () => { CUP.visible = true; CUP.position.copy(wp(G, CUPAT)); CUP.rotation.y = 0.6; CUP.updateMatrixWorld(true); };
const sprayOn = (k = 1, len = 1) => { SPR.visible = true; SPR.position.copy(mw(M.wall[0], 0.75, 0, 1.0)); SPR.scale.set(1, 1, 1); SPR.children[0].scale.set(1, 1, clamp(len)); SPR.children[0].position.z = -2.1 * (1 - clamp(len)); SPR.userData.ring.position.set(M.ball.x - (M.wall[0].x + 0.75), 0.031, M.ball.z - 1.3); SPR.userData.set(k); SPR.updateMatrixWorld(true); };
const others = (t, o = {}) => { if (!o.noRef) { const rp = mw(M.ball, -3.5, 0, -4.2); stand(REF, rp, Math.atan2(-1, 0.6), 'stern', t, { k2cam: 0.5 }); } };

// ---------------------------------------------------------------- overlay graphics (2D canvas, anchored to world points)
const GFX = [];
const pr = (w) => { const v = w.clone().project(cam); return [(v.x * 0.5 + 0.5) * X.W, (-v.y * 0.5 + 0.5) * X.H, v.z]; };
const pill = (ctx, s, x, y, k, col = '#ffffff', fg = '#17121c') => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const sc = 0.5 + 0.5 * Math.min(1, k * 1.25) + 0.08 * Math.sin(Math.min(1, k) * PI); ctx.scale(sc, sc); ctx.font = '800 72px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const w = ctx.measureText(s).width + 80; ctx.fillStyle = col; ctx.strokeStyle = '#17121c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-w / 2, -56, w, 112, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.fillText(s, 0, 4); ctx.restore(); };
const curve = (ctx, pts, col, k, w = 22, head = true) => { if (k <= 0 || pts.length < 2) return; const n = Math.max(2, Math.round(pts.length * k)), P = pts.slice(0, n);
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#17121c'; ctx.lineWidth = w + 14; ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  if (head) { const [x1, y1] = P.at(-1), [x0, y0] = P.at(-2), an = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x1, y1); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-22, -34); ctx.lineTo(-22, 34); ctx.closePath(); ctx.lineWidth = 12; ctx.strokeStyle = '#17121c'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); } ctx.restore(); };
const ringG = (ctx, x, y, rx, ry, k, col = '#ffd23a') => { if (k <= 0) return; ctx.save(); ctx.lineWidth = 26; ctx.strokeStyle = '#17121c'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, -PI / 2, -PI / 2 + TAU * Math.min(1, k)); ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); };
const TAU = PI * 2;
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); for (const g of GFX) if (t >= g.a && t < g.b) { const k = clamp((t - g.a) / 0.25) * clamp((g.b - t) / 0.15); g.draw(ctx, k, t); } }; }

// ================================================================ words
const T = {
  b0: TB(0), kick0: wt(0, 'kick', 0.15), so0: wt(0, 'so', 0.45), why0: wt(0, 'why', 0.5), defender0: wt(0, 'defender', 0.65), lying0: wt(0, 'lying', 0.75), grass0: wt(0, 'grass', 0.92),
  b1: TB(1), leads1: wt(1, 'leads', 0.2), final1: wt(1, 'final', 0.3), and1: wt(1, 'and', 0.5), goal1: wt(1, 'goal', 0.6), throw1: wt(1, 'throw', 0.75), cup1: wt(1, 'cup', 0.9),
  b2: TB(2), striker2: wt(2, 'striker', 0.05), curls2: wt(2, 'curls', 0.1), jumping2: wt(2, 'jumping', 0.2), wall2: wt(2, 'wall', 0.25), keeper2: wt(2, 'keeper', 0.3), tips2: wt(2, 'tips', 0.38), wide2: wt(2, 'wide', 0.45), never2: wt(2, 'never', 0.55), moves2: wt(2, 'moves', 0.6),
  b3: TB(3), two3: wt(3, 'two', 0.05), win3: wt(3, 'win', 0.2), free3: wt(3, 'free', 0.3), down3: wt(3, 'down', 0.4), smacks3: wt(3, 'smacks', 0.55), wall3: wt(3, 'wall', 0.62), What3: wt(3, 'What', 0.8),
  b4: TB(4), ten4: wt(4, 'ten', 0.05), smirks4: wt(4, 'smirks', 0.3), man4: wt(4, 'man', 0.4), aims4: wt(4, 'aims', 0.6), low4: wt(4, 'low', 0.65),
  b5: TB(5), jumps5: wt(5, 'jumps', 0.2), over5: wt(5, 'over', 0.35), but5: wt(5, 'but', 0.4), gap5: wt(5, 'gap', 0.5), feet5: wt(5, 'feet', 0.6), So5: wt(5, 'So', 0.64), low5: wt(5, 'low', 0.75), lying5: wt(5, 'lying', 0.85), fills5: wt(5, 'fills', 0.9),
  b6: TB(6), fires6: wt(6, 'fires', 0.1), under6: wt(6, 'under', 0.2), wall6: wt(6, 'wall', 0.35), smacks6: wt(6, 'smacks', 0.45), back6: wt(6, 'back', 0.6), sleeping6: wt(6, 'sleeping', 0.85),
  b7: TB(7), real7: wt(7, 'real', 0.1), blocked7: wt(7, 'blocked', 0.4), but7: wt(7, 'but', 0.65), lost7: wt(7, 'lost', 0.85),
  b8: TB(8), Genius8: wt(8, 'Genius', 0.1), lazy8: wt(8, 'lazy', 0.8) };
T.str2 = spk(2, 'striker', wt(2, 'Ha', 0.75)); T.capt3 = spk(3, 'captain', wt(3, 'Get', 0.72)); T.str4 = spk(4, 'striker', wt(4, 'Sleep', 0.8)); T.def6 = spk(6, 'defender', wt(6, "Who's", 0.8));
X.P086 = { T, THUMB: null };

// ---------------------------------------------------------------- the countdown chip: time left, shrinking through the three kicks
{ const prev = X.chipFn; X.chipFn = (t) => { const seg = [[T.b2, T.b3, '*3 MIN* LEFT'], [T.b3, T.b4, '*2 MIN* LEFT'], [T.b4, T.b5, '*10 SEC* LEFT']];
    for (const [a, b, s] of seg) if (t > a - 0.02 && t < b - 0.02) return [s, clamp((t - a + 0.02) / 0.15) * clamp((b - 0.02 - t) / 0.12)]; return prev ? prev(t) : null; }; }

// ---------------------------------------------------------------- the three kicks (times and ball paths, set coords)
const B0 = M.ball;
const K1 = T.curls2 + 0.05, K1tip = K1 + 0.95;
const path1 = [[K1, B0.x, 0.11, B0.z], [K1 + 0.45, -39.9, 2.9, -0.6], [K1tip, -51.95, 1.75, -3.15, EZ.out], [K1tip + 0.55, -54.6, 2.6, -6.4], [K1tip + 1.2, -56.0, 0.11, -7.8, EZ.in]];
const K2 = T.smacks3 - 0.42, K2hit = T.smacks3 + 0.03;
const path2 = [[K2, B0.x, 0.11, B0.z], [K2hit, -39.05, 1.22, 1.6], [K2hit + 0.35, -36.6, 1.0, 2.7, EZ.out], [K2hit + 0.75, -34.8, 0.11, 3.4, EZ.in], [K2hit + 1.2, -33.6, 0.5, 3.9, EZ.out], [K2hit + 1.6, -32.8, 0.11, 4.3, EZ.in]];
const K3hit = T.smacks6 + 0.02, K3 = K3hit - 0.55;
const path3 = [[K3, B0.x, 0.11, B0.z], [K3hit - 0.08, -38.4, 0.16, 0.86], [K3hit, -39.85, 0.2, 0.82], [K3hit + 0.42, -39.85, 0.2, 0.82], [K3hit + 0.75, -38.9, 1.45, 1.6, EZ.out], [K3hit + 1.15, -37.4, 0.11, 2.8, EZ.in], [K3hit + 1.5, -36.6, 0.42, 3.2, EZ.out], [K3hit + 1.8, -36.0, 0.11, 3.5, EZ.in]];
const J1 = K1 + 0.4, J2 = K2 + 0.3, J3 = K3 + 0.42;
const dirTo = (x, z) => { const d = V(x - B0.x, 0, z - B0.z); return d.normalize(); };
const D1 = dirTo(-52, -2.5), D2 = dirTo(-39, 1.6), D3 = dirTo(-40, 0.82);
const spin = (keys, t) => { const a = ballAt(keys, t - 0.03), b = ballAt(keys, t + 0.03); return { d: (t - keys[0][0]) * 14, yaw: Math.atan2(-(b.z - a.z), b.x - a.x) }; };
const ballK = (keys, t) => { const p = ballAt(keys, t), s = spin(keys, t); putBall(p, t > keys[0][0] ? s.d : 0, s.yaw); return p; };

// ================================================================ BEAT 0 "The free kick is seconds away, so why is this defender lying down on the grass?"
// A0a (0 - 'so'): FRAME 1: low on the goal side, the defender already dropping to the grass behind the wall's heels; flat by 0.42 s (turf kicks up where
// he lands), he pats the grass and grins at us. The wall's legs behind him; the striker at the ball far beyond. The camera sinks and pushes in.
const D0 = -0.05;
{ const t0 = 0, t1 = T.so0 - 0.05;
  shot(t0, 'final', raw(t0, (t) => { const k = EZ.io(lin(0, t1, t)); return snapIn({ p: mw(M.lie, lerp(-3.0, -2.35, k), lerp(0.62, 0.42, k), lerp(0.9, 0.55, k)), l: mw(M.lie, 0.2, lerp(0.62, 0.42, k), 0.15), fov: 44 }, t, 0.42, 4, 0.16); }, 'ms'),
    (u, t) => { score(88); defDrop(t, D0, [[-99, 'focus'], [D0 + 0.5, 'smug'], [1.3, 'scheme'], [T.so0 - 0.6, 'grin']]); DEF.body.rotation.z += 0.02 * Math.sin(t * 7) * lin(0.6, 1.2, t);
      wall(t); strike(t, 99, D1, 'smug'); putBall(V(B0.x, 0.11, B0.z)); sprayOn(); keeperStand(t, 'focus'); },
    S_({ focusOn: DEF, crowd: { cheer: 0.25 }, kicks: [[0.42, 3]] }));
  X.im('turf', 0.4, () => mw(M.lie, 0.2, 0.02, -0.2), { dir: V(0.6, 0.3, 0.8).normalize(), size: 0.75 });
  X.im('dust', 0.42, () => mw(M.lie, 0, 0.05, 0.3), { size: 0.6 }); }
// A0b ('so' - beat 1): low along the back of the wall from the +z end: four red shirts shoulder to shoulder, the defender flat behind their heels;
// the wall's end man looks down over his shoulder at him, baffled, on 'lying'; the defender gives him a thumbs-up
{ const t0 = T.so0 - 0.05, t1 = T.b1;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.lie, lerp(-2.7, -1.2, k), 0.55, lerp(4.0, 3.6, k)), l: mw(M.lie, 0.55, 0.75, 0.2), fov: 46 }; }, 'ms'),
    (u, t) => { score(88); const lk = act(t, T.lying0 - 0.2, 0, 1, { settle: 0.35 }), th = act(t, T.grass0 - 0.25, 0, 1, { settle: 0.3 });
      wall(t, null, [[[-99, 'focus']], [[-99, 'stern']], [[-99, 'worried']], [[-99, 'focus'], [T.lying0 - 0.1, 'sceptical'], [T.grass0, 'surprised']]], { look: [0, 0, 0, -2.0 * lk], k2cam: 0.5, after: hop(t, t0 - 0.3, t1 + 0.3) });
      W3.head.rotation.x += 0.25 * lk; defLie(t, [[-99, 'grin'], [T.grass0 - 0.2, 'smug']], { q: th > 0.02 ? { hands: [{ h: [0.55, -0.2, 0.18] }, { h: [lerp(0.45, 0.2, th), lerp(0.15, 0.6, th), lerp(0.28, 0.45, th)] }] } : undefined }); sprayOn(); keeperStand(t, 'focus'); },
    S_({ focusOn: DEF, crowd: { cheer: 0.25 } })); }

// ================================================================ BEAT 1 "Because his team leads the final one nil, and one goal now would throw the whole cup away."
// B1a (beat 1 - 'and'): knee-high behind the ball: the striker sets the ball down (crouch, place, settle) and stares at the wall; over the wall the
// keeper, the goal and the scoreboard: HARBOUR 1 - 0 ROVERS, 88 MIN
{ const t0 = T.b1, t1 = T.and1 - 0.05, set = T.leads1 + 0.1;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(B0, lerp(-2.9, -2.5, k), lerp(0.62, 0.7, k), lerp(-1.3, -1.1, k)), l: mw(B0, 0.4, lerp(0.75, 0.9, k), 0.3), fov: 46 }; }, 'ms'),
    (u, t) => { score(88); const b = mw(B0), sp = b.clone().add(V(0.72, 0, 0.42)), ex = [[-99, 'focus'], [set + 0.5, 'smug']];
      const poseS = (tt) => { const c = act(tt, set - 0.55, 0, 1, { wind: 0.05, wt: 0.15, go: 0.4, over: 0.06, settle: 0.3 }) * (1 - act(tt, set + 0.3, 0, 1, { go: 0.45, settle: 0.35 }));
        Q(STR, { ...RB.standQ(sp, V(-1, 0, -0.3)), hy: lerp(0.795, 0.47, c), roll: 0.62 * c, hands: [[0.24 + 0.34 * c, -0.47 + 0.05 * c, 0.12], [0.24 + 0.34 * c, -0.47 + 0.05 * c, -0.12]] }, ex, tt, { k2cam: 0.5 }); };
      const mid = () => STR.handWorld('r', V(0, 0, 0)).lerp(STR.handWorld('l', V(0, 0, 0)), 0.5).add(V(0, -0.12, 0));
      poseS(set); const hr = mid(); poseS(t); BALL.visible = true;
      if (t < set) BALL.position.copy(mid()); else { const y0 = Math.max(0.001, hr.y - b.y), tf = Math.sqrt(2 * y0 / 9.8), dt = t - set;
        if (dt < tf) { BALL.position.copy(hr.clone().lerp(b, dt / tf)); BALL.position.y = b.y + y0 - 4.9 * dt * dt; }
        else { BALL.position.copy(b); BALL.position.y += Math.abs(0.04 * Math.sin((dt - tf) * 16)) * Math.exp(-(dt - tf) * 8); } }
      BALL.updateMatrixWorld(true);
      wall(t); defLie(t, 'smug'); keeperStand(t, [[-99, 'focus'], [T.final1, 'angry']]); sprayOn(); others(t); },
    S_({ focusOn: STR, crowd: { cheer: 0.3 }, dofType: 'wide' })); }
// B1b ('and' - beat 2): a long lens from behind the cup on its plinth by the goal: the captain in the wall glances back at it on 'cup', then glares at
// the man on the grass
{ const t0 = T.and1 - 0.05, t1 = T.b2, gl = T.cup1 - 0.35;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: pw(CUPAT.x - 4.54 + 0.2 * k, 1.7, CUPAT.z - 2.11 + 0.1 * k), l: mw(M.wall[1], 0, 1.4, 0), fov: 15 - 1.5 * k }, t, gl + 0.1, 2, 0.15); }, 'cu'),
    (u, t) => { score(88); cupOn(); const lk = act(t, gl, 0, 1, { go: 0.32, settle: 0.4 }), back = act(t, gl + 0.75, 0, 1, { settle: 0.4 });
      wall(t, null, [[[-99, 'focus']], [[-99, 'stern'], [gl, 'worried'], [gl + 0.7, 'angry']], [[-99, 'worried']], [[-99, 'focus']]], { look: [0, -2.6 * lk * (1 - back) - 0.9 * back, 0, 0], k2cam: 0.35, after: hop(t, t0 - 0.3, gl + 0.2) });
      defLie(t, 'sleepy'); keeperStand(t, 'stern'); },
    S_({ focusOn: CAPT, crowd: { cheer: 0.3 }, dofType: 'cu', half: 14 })); }

// ================================================================ BEAT 2 "So the striker curls it over the jumping wall, the keeper just tips it wide, and he never even moves." / striker
// C2a (beat 2 - 'wall'): low behind and beside the striker: three steps, the strike on 'curls' (turf kicks up off the boot), the ball climbs and
// bends over the wall as it jumps; the camera pushes in on the strike
{ const t0 = T.b2, t1 = K1 + 0.4;
  shot(t0, 'final', raw(t0, (t) => { const k = ease(K1 - 0.2, K1 + 0.3, t); return { p: mw(B0, lerp(5.6, 4.2, k), lerp(0.6, 0.65, k), lerp(1.3, 0.9, k)), l: mw(B0, lerp(-2.5, -5, k), lerp(0.95, 1.4, k), lerp(-0.2, -0.5, k)), fov: lerp(48, 44, k) }; }, 'ms'),
    (u, t) => { score(88); strike(t, K1, D1, [[-99, 'focus'], [K1 - 0.1, 'angry'], [K1 + 0.4, 'grin']]); ballK(path1, t); wall(t, J1); defLie(t, 'smug'); keeperStand(t, 'focus'); sprayOn(1 - lin(K1, K1 + 0.2, t) * 0.3); others(t); },
    S_({ focusOn: STR, crowd: (t) => ({ cheer: 0.3 + 0.5 * ease(K1, K1 + 0.5, t), stand: 0.3 * ease(K1, K1 + 0.6, t) }), kicks: [[K1, 3]] }));
  X.im('turf', K1, () => mw(B0, 0.15, 0, 0.05), { dir: D1.clone().add(V(0, 0.6, 0)).normalize(), size: 0.9 });
  X.trail({ a: K1, b: t1, pos: (t) => wp(G, ballAt(path1, t)), w: 0.05, len: 0.2 }); }
// C2b ('wall' - 'never'): low beside the near post looking out: the ball bends over the jumping wall, the keeper flies (dive: wind, stretch, land),
// fingertips it round the post on 'tips' (a thump, the net shivers), lands hard (turf); the man on the grass behind the wall hasn't moved
{ const t0 = K1 + 0.4, t1 = T.never2 - 0.08, dv = K1tip - 0.42;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: pw(-45.9 + 0.3 * k, 1.05, -3.9 - 0.2 * k), l: pw(-51.8, 0.95, -3.2), fov: 50 }, t, K1tip, 5, 0.14); }, 'ms'),
    (u, t) => { score(88); const k = lin(dv, dv + 0.9, t); const tt = hitT(t, K1tip, 0.12);
      if (t < dv) keeperStand(t, [[-99, 'focus'], [dv - 0.3, 'panic']]); else Q(KEEP, FK.diveQ(THREE, mw(M.keeper), V(0, 0, -1), track([[dv, 0], [K1tip, 0.45, EZ.out], [K1tip + 0.12, 0.5], [dv + 1.0, 1.0, EZ.in]])(tt), { hi: 0.55 }), [[-99, 'panic'], [K1tip, 'shock'], [K1tip + 0.5, 'pain']], t, { k2cam: 0.5 }); const land = dv + 1.0; if (t > land) { KEEP.root.position.z -= 0.22 * act(t, land, 0, 1, { wind: 0, wt: 0.01, go: 0.35, over: 0.2, settle: 0.5 }) - 0.08 * act(t, land + 0.45, 0, 1, { go: 0.35, over: 0.2, settle: 0.4 }); KEEP.root.position.y += Math.abs(0.07 * ring(t, land, 3, 0.15)); }
      ballK(path1, t); wall(t, J1); defLie(t, [[-99, 'smug'], [K1tip, 'sleepy']]); sprayOn(0.7); },
    S_({ focusOn: KEEP, crowd: (t) => ({ cheer: 0.8, stand: 0.6 * ease(K1tip, K1tip + 0.4, t) }), kicks: [[K1tip, 5]] }));
  X.im('thump', K1tip, () => wp(G, V(-51.95, 1.75, -3.15)), { size: 0.6 });
  X.im('turf', K1tip + 0.55, () => mw(M.keeper, 0.1, 0.02, -1.6), { dir: V(0.3, 0.5, -0.8).normalize(), size: 1.1 }); }
// C2c ('never' - striker): close on the man on the grass: his eyes follow the ball round the post; he doesn't move a muscle, just settles his cheek
// on his hand; behind him the wall lands and turns to look at him
{ const t0 = T.never2 - 0.08, t1 = T.str2 - 0.12;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.lie, lerp(-1.95, -1.7, k), 0.38, lerp(0.6, 0.45, k)), l: mw(M.lie, 0.1, 0.42, 0.25), fov: 42 }; }, 'cu'),
    (u, t) => { score(88); defLie(t, [[-99, 'bored'], [T.moves2 - 0.1, 'sleepy']], { prop: 0.7 }); DEF.head.rotation.z += 0.12 * Math.sin(lin(t0, t0 + 0.7, t) * PI);
      wall(t, J1, [[[-99, 'sceptical']], [[-99, 'angry']], [[-99, 'sceptical']], [[-99, 'surprised']]], { look: [-1.6, -2.2, -1.2, -1.8].map(v => v * ease(t0 + 0.2, t0 + 0.8, t)) }); },
    S_({ focusOn: DEF, crowd: { cheer: 0.5 }, dofType: 'cu' })); }
// C2d (striker line - beat 3): the striker, hands on his hips, doubles up laughing and points at the man on the grass
{ const t0 = T.str2 - 0.12, t1 = T.b3, p = mw(B0, -1.6, 0, -0.4);
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: p.clone().add(V(-2.4 + 0.3 * k, 1.05, 1.5 - 0.2 * k)), l: p.clone().add(V(0, 1.45, 0)), fov: 40 }, t, T.str2, 4, 0.12); }, 'cu'),
    (u, t) => { score(89); const pt = act(t, T.str2 + 0.35, 0, 1, { settle: 0.3 }), bob = Math.abs(Math.sin((t - t0) * 9)) * (1 - pt * 0.5);
      Q(STR, { ...RB.standQ(p, V(-1, 0, 0.25)), roll: 0.1 * bob, hands: pt > 0.02 ? [[0.1, -0.35, 0.2], [lerp(0.1, 0.62, pt), lerp(-0.35, 0.02, pt), lerp(0.1, 0.25, pt)]] : [[0.02, -0.32, 0.2], [0.02, -0.32, -0.2]], headRoll: 0.08 * Math.sin(t * 10) }, [[-99, 'laugh'], [T.str2 + 0.9, 'grin'], [T.str2 + 1.3, 'laugh']], t, { k2cam: 0.8 });
      carry(STR, t, () => ({ x: p.x, z: p.z })); },
    S_({ focusOn: STR, crowd: { cheer: 0.35 }, dofType: 'cu' })); }

// ================================================================ BEAT 3 "But with two minutes left they win another free kick, so down he goes again, and it smacks off the wall." / captain
// D3a (beat 3 - 'down'): the referee walks along in front of the wall spraying a fresh white line (the can in his hand, the foam growing);
// the defender stands behind the wall, then on 'down' he drops flat again (D3b)
const D3T = T.down3 - 0.1;
{ const t0 = T.b3, t1 = T.down3 + 0.12, b = mw(M.wall[0], 0.75, 0, -0.9), a = mw(M.wall[3], 0.75, 0, 0.6);
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.wall[1], lerp(3.3, 2.9, k), 0.62, lerp(-2.6, -2.2, k)), l: mw(M.wall[1], 0.4, 0.95, 0.9), fov: 46 }; }, 'ms'),
    (u, t) => { score(89); const w0 = t0 + 0.1, w1 = t1 + 0.2; walk(REF, a, b, w0, w1, t, [[-99, 'stern']]); const h = REF.handWorld('r', V(0, 0, 0)); CAN.visible = true; CAN.position.copy(h).add(V(0, -0.2, 0)); CAN.rotation.set(0, 0, PI); CAN.updateMatrixWorld(true);
      sprayOn(1, 1); SPR.children[0].scale.set(1, 1, clamp(lin(w0, w1, t))); SPR.children[0].position.z = 2.1 * (1 - clamp(lin(w0, w1, t))); wall(t); if (t < D3T) Q(DEF, standBehind(), [[-99, 'focus'], [T.free3, 'scheme']], t, { k2cam: 0.6 }); else defDrop(t, D3T, [[-99, 'scheme'], [D3T + 0.5, 'smug']]);
      BALL.visible = true; putBall(V(B0.x, 0.11, B0.z)); },
    S_({ focusOn: REF, crowd: { cheer: 0.3 }, xf: true }));
  X.im('turf', D3T + 0.4, () => mw(M.lie, 0.25, 0.02, -0.2), { dir: V(0.7, 0.3, 0.6).normalize(), size: 0.75 }); }
// walk helper (weight: carry after walkTo)
function walk(c, a, b, t0, t1, t, ex) { const d = b.clone().sub(a), yaw = Math.atan2(d.x, d.z), u = lin(t0, t1, t); c.walkTo(cam, a, b, u, 0, 1, yaw, 'idle', ex, t, { ry0: yaw, k2cam: 0.6 });
  carry(c, t, (q) => { const k = EZ.io(lin(t0, t1, q)); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k) }; }); }
// D3b ('down' - 'smacks'): low on the goal side, the captain turns round in disbelief at the man flat on the grass again
{ const t0 = T.down3 + 0.12, t1 = K2 + 0.15;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.lie, -2.5 + 0.3 * k, 0.75, -1.2 + 0.2 * k), l: mw(M.wall[1], -0.5, 0.95, 0), fov: 44 }; }, 'ms'),
    (u, t) => { score(89); defDrop(t, D3T, [[-99, 'smug'], [t0 + 0.6, 'scheme']]); const lk = act(t, t0 + 0.15, 0, 1, { go: 0.3, settle: 0.35 });
      wall(t, t > K2 ? J2 : null, [[[-99, 'focus']], [[-99, 'sceptical'], [t0 + 0.35, 'angry']], [[-99, 'worried']], [[-99, 'focus']]], { look: [0, 2.4 * lk * (1 - lin(K2 - 0.35, K2, t)), 0, 0], k2cam: 0.45 }); sprayOn(); keeperStand(t, 'focus'); },
    S_({ focusOn: CAPT, crowd: { cheer: 0.35 } })); }
// D3c (kick - captain line): low beside the wall: the ball smacks into the number 8's chest on 'smacks' (thump, a kick of the camera, a frozen beat),
// then he doubles over and the ball bounces away
{ const t0 = K2 + 0.15, t1 = T.capt3 - 0.12;
  shot(t0, 'final', raw(t0, (t) => { const k = ease(K2hit - 0.1, K2hit + 0.4, t); return { p: mw(M.wall[2], 2.9 - 0.6 * k, 0.7, -2.2 + 0.4 * k), l: mw(M.wall[2], 0, 1.05, 0), fov: 44 }; }, 'ms'),
    (u, t) => { score(89); const tt = hitT(t, K2hit); ballK(path2, t < K2hit + 0.42 && t > K2hit ? K2hit : t); const ow = ease(K2hit + 0.42, K2hit + 0.75, t);
      wall(tt, J2, [[[-99, 'focus']], [[-99, 'stern'], [K2hit + 0.4, 'angry']], [[-99, 'panic'], [K2hit, 'shock'], [K2hit + 0.42, 'pain']], [[-99, 'focus']]], { skip: ow > 0 ? [W2] : [] });
      if (ow > 0) Q(W2, { ...RB.standQ(mw(M.wall[2]), V(1, 0, 0)), hy: 0.795 - 0.2 * ow, roll: 0.55 * ow, hands: [[0.3, -0.2, 0.06], [0.3, -0.22, -0.06]], headTilt: 0.2 * ow }, 'pain', t, { k2cam: 0.55 });
      defLie(t, 'smug'); sprayOn(0.9); },
    S_({ focusOn: W2, crowd: (t) => ({ cheer: 0.6 * ease(K2hit, K2hit + 0.3, t), hush: 0.4 * ease(K2hit, K2hit + 0.2, t) }), kicks: [[K2hit, 6]] }));
  X.im('thump', K2hit, () => mw(M.wall[2], 0.15, 1.22, 0), { size: 0.9 }); }
// D3d (captain line - beat 4): the captain storms over (two stamping steps), stands over him screaming and pointing down; the defender looks up, calm
{ const t0 = T.capt3 - 0.12, t1 = T.b4, a = mw(M.wall[1]), b = mw(M.lie, 0.2, 0, -0.9);
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: mw(M.lie, -3.1 + 0.35 * k, 0.55, -1.2 + 0.2 * k), l: mw(M.lie, 0.05, 0.8, -0.25), fov: 52 }, t, T.What3, 4, 0.14); }, 'ms'),
    (u, t) => { score(89); const w1 = t0 + 0.45; const wm = t0 + 0.15, m = mw(M.wall[1], -0.75, 0, 0); if (t < wm) walk(CAPT, a, m, t0 - 0.15, wm, t, [[-99, 'angry']]); else if (t < w1) walk(CAPT, m, b, wm, w1, t, [[-99, 'angry']]);
      else { const pt = act(t, T.What3 - 0.1, 0, 1, { settle: 0.35 }), shake = 0.1 * Math.sin(t * 10) * lin(w1, w1 + 0.2, t); Q(CAPT, { ...RB.standQ(b, V(-0.3, 0, 1)), roll: 0.18 + 0.08 * pt, hands: [[lerp(0.2, 0.55, pt) + 0.6 * Math.abs(shake), lerp(-0.2, -0.1, pt) + shake, 0.3], [0.32, -0.05 + shake, -0.35]], headRoll: 0.06 * Math.sin(t * 8) }, 'angry', t, { k2cam: 0.75 }); }
      defLie(t, [[-99, 'bored'], [T.What3, 'smug']], { prop: 0.8, k2cam: 0.6 }); wall(t, null, null, { skip: [CAPT] }); },
    S_({ focusOn: CAPT, crowd: { cheer: 0.3 }, dofType: 'cu' })); }

// ================================================================ BEAT 4 "So with ten seconds left, the striker smirks at the man on the grass and aims low." / striker
// E4a (beat 4 - 'smirks'): wide and low from the far side of the D: the clock board says 90 MIN, the striker places the ball and steps back three
// paces, the wall lines up, the ref blows (hand up)
{ const t0 = T.b4, t1 = T.smirks4 - 0.1, p0 = mw(B0, 0.5, 0, 0.3), p1 = mw(M.striker);
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(B0, lerp(6.8, 6.3, k), 1.2, lerp(3.6, 3.3, k)), l: mw(B0, -6, 0.9, -0.5), fov: 46 }; }, 'wide'),
    (u, t) => { score(90); walk(STR, p0, p1, t0 + 0.05, t1 + 0.1, t, [[-99, 'focus']]); wall(t); defLie(t, 'smug'); keeperStand(t, 'stern'); sprayOn(); BALL.visible = true; putBall(V(B0.x, 0.11, B0.z)); others(t); },
    S_({ focusOn: STR, crowd: { cheer: 0.45, stand: 0.3 }, xf: true })); }
// E4b ('smirks' - 'aims'): close on the striker: his eyes slide to the man on the grass, a slow smirk
{ const t0 = T.smirks4 - 0.1, t1 = T.aims4 - 0.08, p = mw(M.striker);
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: p.clone().add(V(-2.2 + 0.25 * k, 1.35, -1.2 + 0.7 * k)), l: p.clone().add(V(0, 1.5, 0)), fov: 38 - 2 * k }; }, 'cu'),
    (u, t) => { score(90); stand(STR, p, -PI / 2 - 0.35, [[-99, 'focus'], [T.smirks4 + 0.1, 'smug'], [T.man4 + 0.2, 'scheme']], t, { k2cam: 0.85 }); STR.head.rotation.z += 0.06 * ease(T.smirks4, T.smirks4 + 0.4, t); carry(STR, t, () => ({ x: p.x, z: p.z })); STR.root.position.y += 0.035 * Math.abs(Math.sin(t * 6.5)); },
    S_({ focusOn: STR, crowd: { cheer: 0.45 }, dofType: 'cu' })); }
// E4c ('aims' - striker line): the grass's-eye view from just behind the ball: the wall's boots in a row, and through the gap under them, the man lying
// behind; the wall bounces on its toes
{ const t0 = T.aims4 - 0.08, t1 = T.str4 - 0.1;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(B0, 0.9 - 0.5 * k, 0.17, -0.42), l: mw(M.lie, 0, 0.35, 0.3), fov: 30 - 3 * k }; }, 'insert'),
    (u, t) => { score(90); wall(t, null, null, { k2cam: 0.2 }); WALL.forEach((c, i) => { c.root.position.y += 0.07 * Math.max(0, Math.sin(t * 7 + i)); }); defLie(t, 'smug', { k2cam: 0.2 }); BALL.visible = true; putBall(V(B0.x, 0.11, B0.z)); keeperStand(t, 'focus'); sprayOn(); },
    S_({ focusOn: DEF, crowd: { cheer: 0.45 }, dofType: 'insert' })); }
// E4d (striker line - beat 5): the striker, sing-song, blows the man on the grass a kiss and waves
{ const t0 = T.str4 - 0.1, t1 = T.b5, p = mw(M.striker);
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: p.clone().add(V(-2.5, 1.2, 0.9)), l: p.clone().add(V(0, 1.45, 0)), fov: 38 - 2 * k }, t, T.str4, 4, 0.12); }, 'cu'),
    (u, t) => { score(90); const kiss = act(t, T.str4 + 0.05, 0, 1, { settle: 0.3 }), wave = lin(T.str4 + 0.6, T.str4 + 0.8, t);
      Q(STR, { ...RB.standQ(p, V(-1, 0, -0.35)), hands: [[0.02, -0.5, 0.06], wave > 0 ? [0.3 + 0.08 * Math.sin(t * 12), 0.15, 0.25] : [lerp(0.02, 0.35, kiss), lerp(-0.5, 0.25, kiss), lerp(0.06, 0.1, kiss)]], headRoll: -0.08 * Math.sin(t * 4) }, [[-99, 'smug'], [T.str4 + 0.2, 'scheme'], [T.str4 + 0.7, 'grin']], t, { k2cam: 0.85 });
      carry(STR, t, () => ({ x: p.x, z: p.z })); },
    S_({ focusOn: STR, crowd: { cheer: 0.45 }, dofType: 'cu' })); }

// ================================================================ BEAT 5 "You see, the wall always jumps to stop a shot going over, but that opens a gap under their feet. So clever takers go low, and one man lying down fills the gap."
// F5a (beat 5 - 'but'): side-on and chest high from the +z touchline side: the wall jumps on 'jumps', a yellow arrow arcs over their heads toward the goal
const J5a = T.jumps5 + 0.2, J5b = T.gap5 + 0.15, J5c = T.low5 + 0.1;
{ const t0 = T.b5, t1 = T.but5 - 0.08;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.wall[1], lerp(2.6, 2.2, k), 1.0, 5.6 - 0.4 * k), l: mw(M.wall[1], -0.9, 1.25, 0.5), fov: 48 }; }, 'ms'),
    (u, t) => { score(90); wall(t, J5a, null, { k2cam: 0.4 }); defLie(t, 'smug', { k2cam: 0.4 }); sprayOn(); BALL.visible = true; putBall(V(B0.x, 0.11, B0.z)); },
    S_({ focusOn: CAPT, crowd: { cheer: 0.3 }, xf: true }));
  GFX.push({ a: T.jumps5 + 0.35, b: t1, draw: (ctx, k) => { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(pr(pw(lerp(-35.5, -45.5, u), 0.5 + 3.4 * Math.sin(PI * u) + 0.6 * u, lerp(1.2, 0.6, u)))); } curve(ctx, pts, '#ffd23a', k * 1.4); } });
  GFX.push({ a: T.jumps5 - 0.1, b: t1, draw: (ctx, k) => pill(ctx, 'THE WALL JUMPS', X.W / 2, 560, k, '#ffffff') }); }
// F5b ('but' - 'So'): ground level right in front of the wall: on 'gap' they jump again and daylight opens under their boots: a red bracket and GAP
{ const t0 = T.but5 - 0.08, t1 = T.So5 - 0.08;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.wall[1], lerp(3.2, 2.8, k), 0.2, 0.35), l: mw(M.wall[1], 0, 0.45, 0.35), fov: 50 }; }, 'ms'),
    (u, t) => { score(90); wall(t, J5b, null, { k2cam: 0.3 }); defLie(t, 'smug', { k2cam: 0.3 }); sprayOn(); },
    S_({ focusOn: W2, crowd: { cheer: 0.3 } }));
  GFX.push({ a: J5b - 0.15, b: J5b + 0.9, draw: (ctx, k, t) => { const a = pr(mw(M.wall[0], 0, 0.08, -0.35)), b = pr(mw(M.wall[3], 0, 0.08, 0.35)), up = pr(mw(M.wall[1], 0, 0.5, 0)); const y0 = a[1], y1 = up[1];
      ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); ctx.lineWidth = 22; ctx.strokeStyle = '#17121c'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(a[0], y1); ctx.lineTo(a[0], y0); ctx.lineTo(b[0], y0); ctx.lineTo(b[0], y1); ctx.stroke(); ctx.lineWidth = 11; ctx.strokeStyle = '#ff3b30'; ctx.stroke(); ctx.restore(); pill(ctx, 'GAP', (a[0] + b[0]) / 2, y0 + 130, k, '#ff3b30', '#ffffff'); } }); }
// F5c ('So' - beat 6): low from the ball side: a red arrow skims along the grass under the jumping wall and stops in the man lying behind: a yellow ring on 'fills'
{ const t0 = T.So5 - 0.08, t1 = T.b6;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(B0, lerp(-3.2, -4.4, k), 0.42, lerp(-1.3, -1.0, k)), l: mw(M.lie, 0.3, 0.35, 0.2), fov: 40 }; }, 'ms'),
    (u, t) => { score(90); wall(t, J5c, null, { k2cam: 0.35 }); defLie(t, [[-99, 'smug'], [T.fills5, 'grin']], { k2cam: 0.45 }); sprayOn(); BALL.visible = true; putBall(V(B0.x, 0.11, B0.z)); },
    S_({ focusOn: DEF, crowd: { cheer: 0.3 } }));
  GFX.push({ a: T.low5 - 0.1, b: t1, draw: (ctx, k) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(pr(pw(lerp(B0.x - 1.5, -39.6, u), 0.2, lerp(B0.z, 1.3, u)))); } curve(ctx, pts, '#ff3b30', k * 1.6); } });
  GFX.push({ a: T.fills5 - 0.15, b: t1, draw: (ctx, k) => { const c = pr(mw(M.lie, 0, 0.35, 0.15)); ringG(ctx, c[0], c[1], 250, 120, k * 1.5); } }); }

// ================================================================ BEAT 6 "The ball fires under the jumping wall, and smacks straight into his back." / defender
// G6a (beat 6 - 'wall'): ankle-high behind the striker: a low drive on 'fires', turf flies off the boot, the ball skims (a trail) toward the wall as it jumps
{ const t0 = T.b6, t1 = K3 + 0.22, K = K3;
  shot(t0, 'final', raw(t0, (t) => { const k = ease(K - 0.2, K + 0.25, t); return { p: mw(B0, lerp(5.2, 3.9, k), lerp(0.45, 0.4, k), lerp(1.2, 0.8, k)), l: mw(B0, lerp(-2.5, -6, k), lerp(0.6, 0.5, k), lerp(-0.1, 0.0, k)), fov: lerp(48, 42, k) }; }, 'ms'),
    (u, t) => { score(90); strike(t, K, D3, [[-99, 'focus'], [K - 0.1, 'angry'], [K + 0.5, 'smug']]); ballK(path3, t); wall(t, J3); defLie(t, 'focus'); keeperStand(t, 'panic'); sprayOn(0.8); },
    S_({ focusOn: STR, crowd: (t) => ({ cheer: 0.4 + 0.4 * ease(K, K + 0.4, t), stand: 0.5 * ease(K, K + 0.4, t) }), kicks: [[K, 3]] }));
  X.im('turf', K, () => mw(B0, 0.1, 0, 0.0), { dir: D3.clone().add(V(0, 0.4, 0)).normalize(), size: 1.0 });
  X.trail({ a: K, b: K3 + 0.22, pos: (t) => wp(G, ballAt(path3, t)), w: 0.06, len: 0.3 }); }
// G6b ('wall' - defender line): THUMBNAIL SHOT. Goal side, high and looking down past his face: the wall's boots behind him, the ball comes
// under their boots and smacks into his back on 'smacks': thump, camera kick, the world freezes (his face: eyes wide), then the ball pops up and away,
// and his face turns to a huge grin
const THUMB = K3hit + 0.22; X.P086.THUMB = THUMB;
{ const t0 = K3 + 0.22, t1 = T.def6 - 0.12;
  shot(t0, 'final', raw(t0, (t) => { const tt = hitT(t, K3hit), k = ease(t0, K3hit, tt); return { p: mw(M.lie, lerp(-2.0, -1.75, k), lerp(2.0, 1.85, k), lerp(0.2, 0.1, k)), l: mw(M.lie, 0.45, 0.2, -0.25), fov: 48 }; }, 'ms'),
    (u, t) => { score(90); const tt = hitT(t, K3hit); ballK(path3, tt); wall(tt, J3); const jolt = t > K3hit ? 0.06 * Math.exp(-(t - K3hit) * 9) : 0;
      defLie(tt, [[-99, 'focus'], [K3hit - 0.02, 'shock'], [K3hit + 0.42, 'pain'], [K3hit + 0.75, 'grin']], { curl: 0.5 * ease(K3hit, K3hit + 0.08, t) * (1 - ease(K3hit + 0.6, K3hit + 1.1, t)), prop: 0.5 }); DEF.root.position.x += jolt; sprayOn(0.8); keeperStand(tt, 'panic'); },
    S_({ focusOn: DEF, crowd: (t) => ({ cheer: 0.8, stand: 0.7, hush: t > K3hit && t < K3hit + 0.42 ? 0.5 : 0 }), kicks: [[K3hit, 7]] }));
  X.im('thump', K3hit, () => mw(M.lie, 0.25, 0.3, -0.43), { size: 1.0 });
  X.im('turf', K3hit + 0.02, () => mw(M.lie, 0.45, 0.02, -0.4), { dir: V(0.3, 0.7, 0.4).normalize(), size: 0.8 }); }
// G6c (defender line - beat 7): he pops up onto his knees and roars, fists up; the captain grabs his shoulder; the striker behind, hands on his head
{ const t0 = T.def6 - 0.12, t1 = T.b7, sp = mw(B0, -3.5, 0, 0.6);
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: mw(M.lie, -2.5 + 0.3 * k, 0.75, 0.9 - 0.2 * k), l: mw(M.lie, 0.1, 0.9, 0.3), fov: 46 }, t, T.def6, 4, 0.14); }, 'ms'),
    (u, t) => { score(90); const upk = track([[t0, 0], [t0 + 0.35, 1.0, EZ.out]])(t), fist = act(t, T.def6 + 0.05, 0, 1, { settle: 0.35 }), pump = t > T.def6 + 0.45 ? 0.14 * Math.sin((t - T.def6 - 0.45) * 9) * Math.min(1, (t - T.def6 - 0.45) * 5) : 0;
      Q(DEF, { ...FK.lieQ(THREE, LIEP(), 0, FACE_GOAL, { up: upk, prop: 0.5 }), hands: fist > 0.02 ? [[lerp(0.1, 0.3, fist), lerp(-0.4, 0.45, fist) + pump, 0.25], [lerp(0.1, 0.3, fist), lerp(-0.4, 0.5, fist) + pump, -0.25]] : undefined }, [[-99, 'shock'], [t0 + 0.15, 'grin'], [T.def6, 'laugh']], t, { k2cam: 0.75 });
      DEF.body.rotation.x -= 0.08 * fist; wall(t, null, [[[-99, 'happy']], [[-99, 'surprised'], [T.def6 + 0.4, 'laugh']], [[-99, 'laugh']], [[-99, 'happy']]], { look: [-1.5, -2.0, -1.4, -1.8] });
      Q(STR, { ...RB.standQ(sp, V(-1, 0, 0)), hands: [[0.0, 0.42, 0.28], [0.0, 0.42, -0.28]] }, 'shock', t, { k2cam: 0.6 }); },
    S_({ focusOn: DEF, crowd: { cheer: 0.95, stand: 0.9 } })); }

// ================================================================ BEAT 7 "And it's real: Marcelo Brozovic blocked Luis Suarez like this, but Inter still lost two nil."
// H7a (beat 7 - 'but'): crossfade to a floodlit night (a real match, generic figures in plain navy and grey): a navy man lies behind his wall; on
// 'blocked' a low shot thumps into his back
{ const t0 = T.b7, t1 = T.but7 - 0.08, Kb = T.blocked7 - 0.25, Hb = T.blocked7 + 0.12;
  const pathB = [[Kb, -31.5, 0.11, 1.0], [Hb, -39.85, 0.2, 0.82], [Hb + 0.4, -38.6, 1.2, 1.7, EZ.out], [Hb + 0.8, -37.2, 0.11, 2.8, EZ.in]];
  shot(t0, 'night18', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.lie, -2.9 + 0.4 * k, 0.55, 1.6 - 1.0 * k), l: mw(M.lie, 0.4, 0.6, 0.1), fov: 46 }; }, 'ms'),
    (u, t) => { G.userData.score.set({ homeName: 'BARCELONA', awayName: 'INTER', home: 1, away: 0, min: 60 }); const tt = hitT(t, Hb, 0.3);
      NV.forEach((c, i) => { const q = FK.wallQ(THREE, mw(M.wall[i]).add(V(0, 0, 0.2)), YW, lin(Kb + 0.05, Kb + 0.95, tt), tt, { ph: i }); Q(c, q, [[-99, 'focus'], [Kb + 0.2, 'panic']], tt, { k2cam: 0.5 }); hop(tt, t0 - 0.3, Kb - 0.15)(c, i); });
      Q(NVL, { ...FK.lieQ(THREE, LIEP(), 0, FACE_GOAL, { prop: 0.5, curl: 0.4 * ease(Hb, Hb + 0.1, t) * (1 - ease(Hb + 0.5, Hb + 1.0, t)) }) }, [[-99, 'focus'], [Hb, 'shock'], [Hb + 0.35, 'happy']], tt, { k2cam: 0.7 });
      if (t > Kb - 0.05) { const p = ballAt(pathB, tt); putBall(p, (tt - Kb) * 14, PI); } },
    S_({ focusOn: NVL, crowd: { cheer: 0.6, stand: 0.4 }, xf: true, kicks: [[T.blocked7 + 0.12, 5]] }));
  X.im('thump', Hb, () => mw(M.lie, 0.25, 0.3, -0.43), { size: 0.9 });
  GFX.push({ a: T.b7 + 0.05, b: T.but7 - 0.15, draw: (ctx, k) => pill(ctx, '2018: A REAL MATCH', X.W / 2, 560, k, '#ffffff') }); }
// H7b ('but' - beat 8): the scoreboard at the end: 2 - 0; the navy man sits up on the grass and his shoulders drop (heavy slump)
{ const t0 = T.but7 - 0.08, t1 = T.b8, lo = T.lost7 - 0.1;
  shot(t0, 'night18', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.lie, -2.6 + 0.3 * k, 1.0, -1.3 + 0.2 * k), l: mw(M.lie, 0.2, 0.75, 0.2), fov: 46 }; }, 'ms'),
    (u, t) => { const two = t > lo; G.userData.score.set({ homeName: 'BARCELONA', awayName: 'INTER', home: two ? 2 : 1, away: 0, min: 90 }); const sl = act(t, lo, 0, 1, { wind: 0.05, go: 0.3, settle: 0.5 });
      Q(NVL, { ...FK.lieQ(THREE, LIEP(), 0, FACE_GOAL, { up: 0.55 }), roll: lerp(0.55, 0.8, sl), headTilt: 0.35 * sl, hands: [[0.2, -0.5, 0.15], [0.2, -0.5, -0.1]] }, [[-99, 'happy'], [lo, 'sad']], t, { k2cam: 0.7 });
      NV.forEach((c, i) => { const a = mw(M.wall[i], 0.2 - 0.2 * i, 0, 0.5 * i), b = a.clone().add(V(2.4, 0, 0.3 + 0.2 * i)), w0 = t0 + 0.15 + 0.3 * i; if (t < w0) stand(c, a, Math.atan2(b.x - a.x, b.z - a.z), 'sad', t, { k2cam: 0.5 }); else walk(c, a, b, w0, t1 + 1.6, t, 'sad'); }); },
    S_({ focusOn: NVL, crowd: { cheer: 0.2, hush: 0.3 } }));
  GFX.push({ a: T.lost7 - 0.15, b: T.b8 - 0.05, draw: (ctx, k) => pill(ctx, 'THEY STILL LOST 2-0', X.W / 2, 560, k, '#ff5a4a', '#ffffff') }); }

// ================================================================ BEAT 8 "Genius, or just lazy?"
// I8 (beat 8 - end): back to the final: full time, our man lies back down on the grass, hands behind his head, and winks; the cup beside him
{ const t0 = T.b8, t1 = DUR;
  shot(t0, 'final', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: mw(M.lie, -2.2 + 0.3 * k, 0.5, 0.7 - 0.1 * k), l: mw(M.lie, 0.2, 0.5, 0.35), fov: 42 - 3 * k }; }, 'cu'),
    (u, t) => { score(90, { min: null }); const sh = act(t, T.lazy8 - 0.15, 0, 1, { settle: 0.4 });
      defLie(t, [[-99, 'smug'], [T.Genius8, 'scheme'], [T.lazy8, 'grin']], { prop: 0.35, q: { hands: [{ h: [0.62, 0.05, 0.02] }, { h: [lerp(0.55, 0.62, sh), lerp(0.12, 0.35, sh), lerp(0.3, 0.2, sh)] }] } }); },
    S_({ focusOn: DEF, crowd: { cheer: 0.6, stand: 0.5 }, dofType: 'cu', xf: true }));
  GFX.push({ a: T.Genius8 - 0.05, b: t1 + 0.1, draw: (ctx, k) => pill(ctx, 'GENIUS OR LAZY?', X.W / 2, 560, k, '#ffd23a') }); }
}
