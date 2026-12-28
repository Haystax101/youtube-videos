// Ep 045 shots, beats 7-14 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t.
// [7]  B1a (xf) the arena: Plante skates out of the tunnel in the pale mask, the camera tracking backwards ahead of him
//      B1b orbit round the masked face as he glides toward the goal (sparkle on 'fibreglass')
//      B1c the crowd stares: fans behind the boards, hands to mouths, heads turning, the camera trucking along them
//      B2  in front of the goal: a glove save on 'Montreal', teammates mob him on 'wins', the end board flips to 3-1, then
// [8]      (same shot) the board turns into GAMES UNBEATEN and counts 1..11 while they celebrate
//      B3b the board: the digits race on to 18 on 'Eighteen', the crowd cheering below
// [9]  B4a Blake at the bench boards, arms folded, scowling while the bench and the crowd celebrate; '?' on 'why'
//      B4b closer: he jabs a finger toward the goal on 'mask', wags it on 'gone' (steam puff)
// [10] B5a Blake squints toward the goal, a hand shading his eyes ('thinks')
//      B5b the blind-spot diagram: dotted sight lines from the mask down to the ice, the red hidden wedge at the skates, the
//          puck slides into it on 'puck', the camera cranes down to the skates; '?' on 'feet'
//      B6a (xf) one night in March: Plante skates along the boards to the bench (tracking), the end board reads DETROIT
//      B6b at the bench: Blake points, Plante lifts the mask off on 'take' and hands it over on 'off'
// [11] B7a (xf) a sunny building site: the builder pushes a barrow of bricks, the foreman walks beside him, tapping his hat
//      B7b the builder takes the hard hat off on 'hat'; a brick drops from the scaffold and lands beside him on 'down' (dust, no hit)
// [12] B8a (xf) the arena: a Detroit shooter tracked skating in, the slap shot on 'loses'
//      B8b in front of the goal: the puck beats the bare-faced Plante into the net, the board flips to 0-3 on 'three'
//      B9  (xf) the dressing room: Plante snaps the mask back on on 'back', Blake sheepish behind him
// [13] B10a (xf) a line of goalies in many colours, all masked; the camera tracks along it (vintage -> painted)
//      B10b continuing, lower and closer: painted -> modern masks, ending on the newest
// [14] B11 (xf) today: a modern goalie in the modern mask in a bright arena, the camera orbiting, saves on 'play' / 'without'
//      B12 (xf) 'Back then': back to the 1950s rink: agent A's hook camera and staging, timed so the last frame IS frame 1.
// Sets / props: prototypes/ricks-look/rink1959b.js (modern + 70s arenas, building site, end board, blind-spot diagram, hard hat,
// brick, barrow, modern mask); agent A's rink1959.js through X.P045 (shots_a.js runs first: rink, dressing room, cast, mask,
// hook). Without X.P045 the module's stand-ins are used. Positions on the 1950s rink are written in "my" frame (goal at
// z -26.6, mouth toward +z, the bench / tunnel side toward +x) and swapped into A's frame (long axis x, bench on +z) by SW().
import * as RB from '../../prototypes/ricks-look/rink1959b.js';
import { fanSpec } from '../../prototypes/ricks-look/ballpark1938.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, wp, place, shot, fx, DUR, S, D2R, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const P = X.P045 && X.P045.RK && X.P045.PL ? X.P045 : null, RK = P ? P.RK : null;
const FPS = 30, T_LAST = (Math.round(DUR * FPS) - 1) / FPS;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));
const mkw = (G, n) => wp(G, G.userData.marks[n]);
const setUpd = (G, t, s, q) => { if (G.userData.update) G.userData.update(t, s, q); };
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const QM = X.addProp(RB.qPop(THREE, '?', { h: 0.62 })); const QSH = X.addProp(RB.inkShield(THREE, QM));
const showQ = (pos, q, h = 1) => { QM.visible = q > 0.01; QM.position.copy(pos); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q * h)); QSH.visible = QM.visible; };
const EX = X.addProp(RB.qPop(THREE, '!', { h: 0.55, fill: '#ff4a3a' })); const EXSH = X.addProp(RB.inkShield(THREE, EX));
const showEx = (pos, q) => { EX.visible = q > 0.01; EX.position.copy(pos); EX.scale.copy(EX.userData.base).multiplyScalar(Math.max(1e-3, q)); EXSH.visible = EX.visible; };

// ---------------- sets ----------------
const RINK = P ? P.sets.arena : X.addSet('b_rink', RB.arena(THREE, {})), N_RINK = P ? P.names.arena : 'b_rink';
RINK.userData.cam = RINK.userData.cam || cam;
const ROOM = P ? P.sets.room : X.addSet('b_room', RB.lockerRoom(THREE)), N_ROOM = P ? P.names.room : 'b_room';
const MOD = X.addSet('b_modern', RB.arena(THREE, { modern: true })); MOD.userData.cam = cam;
const R70 = X.addSet('b_arena70', RB.arena(THREE, { seatCols: ['#ff7a1a', '#ffb02a'], seed: 70 })); R70.userData.cam = cam;
const SITE = X.addSet('b_site', RB.buildingSite(THREE));
// my frame <-> A's frame (a swap of x and z: its own inverse)
const SW = (v) => (RK ? V(v.z, v.y, v.x) : v.clone());
const RL = (x, y, z) => wp(RINK, SW(V(x, y, z))), DL = (x, y, z) => SW(V(x, y, z));
const YW = (y) => (RK ? Math.PI / 2 - y : y), MS = RK ? -1 : 1;
const RMk = RINK.userData.marks, mine = (v) => SW(v);
const CR_m = RK ? mine(RMk.crease) : RMk.crease.clone(), CREASE = RL(CR_m.x, 0, CR_m.z);
const TUN_m = RK ? mine(RMk.tunnel) : RMk.tunnel.clone();
const BF = RK ? RMk.benchFloor : 0.1, BOARDX = RK ? RMk.boardZ : 13.08;
const SEATS_m = RK ? [2, 3, 4].map(i => mine(RMk.bench[i])) : [1, 2, 3].map(i => V(RMk.bench[i].x, 0.55, RMk.bench[i].z));
const COACH_m = V(BOARDX + 0.66, BF, SEATS_m[1].z), COACH = RL(COACH_m.x, BF, COACH_m.z);
let BOARD_AT = RL(0, 6.6, -31.4);   // re-aimed below onto the front-of-goal camera's line of sight
const onIce = (p) => (RK ? RK.onIce(p) : p);

// ---------------- cast ----------------
const kitted = async (spec) => { const c = X.addCast(makeSticky(THREE, spec)); if (RK) await RK.kitAsync(THREE, c); return c; };
const PL = P ? P.PL : await kitted(RB.planteSpec()), BL = P ? P.BL : await kitted(RB.blakeSpec());
const MATES = P ? P.MATES.slice(0, 3) : await Promise.all([0, 1, 2].map(i => kitted(RB.mateSpec(i))));
const SHOT = RK ? await kitted(RK.mateSpec(5, { seed: 641, _rk: { role: 'skater', team: 'DET', num: 7 } })) : await kitted(RB.shooterSpec({ team: 'DET' }));
const FANS = await Promise.all([0, 1, 2, 3].map(i => kitted(fanSpec(i + 1))));
const FORE = await kitted(RB.foremanSpec()), BUILD = await kitted(RB.builderSpec());
let GOALIES;
if (P) { const extra = []; for (const [i, tm] of ['TEAL', 'ORG', 'PUR'].entries()) extra.push(await kitted(RK.goalieSpec(RK.TEAMS[tm] ? tm : 'WHT', 10 + i))); const G5 = P.GOALIES; GOALIES = [G5[1], G5[3], G5[0], G5[2], extra[1], G5[4], extra[0], extra[2]]; }
else GOALIES = await Promise.all([...Array(8)].map((_, i) => kitted(RB.goalieSpec(i))));
const MODG = await kitted(RK ? RK.goalieSpec('NY', 20) : RB.modernGoalieSpec());
if (!RK) { RB.gear(THREE, PL); GOALIES.forEach((c, i) => RB.gear(THREE, c, { padColor: ['#e8c088', '#f4f2ec', '#e8c088', '#ffffff', '#d8262c', '#ffffff', '#2048b8', '#f4f2ec'][i] })); RB.gear(THREE, MODG, { padColor: '#ffffff', trimColor: '#2048b8', gloveColor: '#ffffff' }); }
const syncGear = (c) => { if (!RK && c.userData && c.userData.gear) c.userData.gear.sync(); };

// ---------------- props ----------------
const PUCKS = [0, 1, 2].map(() => P_(RK ? RK.puck(THREE) : RB.puck(THREE)));
const putPuck = (pk, p, vel) => { pk.visible = true; if (RK && pk.userData.fly) { pk.userData.fly(p, vel || V(0, 0, 0)); return; } pk.position.copy(p); if (pk.userData.streak) pk.userData.streak(!!vel && vel.length() > 1, vel ? Math.min(0.9, vel.length() * 0.06) : 0, vel); };
const sticks = new Map(); const giveStick = (c, o = {}) => { const s = RB.stick(THREE, o); c.hand('r').add(s); sticks.set(c, s); s.visible = false; return s; };
const stickOf = (c) => sticks.get(c);
[PL, ...MATES, SHOT, ...GOALIES, MODG].forEach(c => giveStick(c, { goalie: c === PL || GOALIES.includes(c) || c === MODG }));
// masks
const MON = RK ? RK.MASK_ON : { y: -0.035, z: 0.1, s: 1.55, sz: 1 };
let SAMASK = null; if (!RK) { SAMASK = await RB.loadMask(THREE, 'vintage'); PL.head.add(SAMASK); SAMASK.position.set(0, MON.y, MON.z); SAMASK.scale.setScalar(MON.s); SAMASK.visible = false; }
const plMask = (on) => { if (RK) PL.userData.mask(on); else SAMASK.visible = on; };
const plMaskObj = () => (RK ? PL.userData._mask : SAMASK);
const LOOSE = RK ? P.props.MASKH : P_(await RB.loadMask(THREE, 'vintage'));
const looseScale = () => { if (RK) LOOSE.scale.set(MON.s, MON.s, MON.s * MON.sz); else LOOSE.scale.setScalar(MON.s); };
const MYMASKS = [];
const wearOn = (c, m, o) => { c.head.add(m); m.position.set(0, o.y, o.z); m.rotation.set(0.04, 0, 0); m.scale.set(o.s, o.s, o.s * (o.sz ?? 1)); m.visible = false; MYMASKS.push(m); return m; };
const paintMask = async (color, stripe) => { const m = RK ? await RK.mask(THREE) : await RB.loadMask(THREE, 'vintage', { color });
  if (RK) { const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4 }); m.traverse(q => { if (q.isMesh && q.material && q.material.color && (q.material.color.r + q.material.color.g + q.material.color.b) / 3 > 0.3) q.material = mat; });
    if (stripe) { const sb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.92, 0.12), new THREE.MeshStandardMaterial({ color: stripe, roughness: 0.4 })); sb.position.set(0, 0.02, 0.36); sb.userData.noCheck = true; m.add(sb); } }
  return m; };
const MODERN_ON = { y: MON.y + 0.02, z: MON.z - 0.02, s: RK ? 1.5 : 1.35, sz: RK ? 0.6 : 1 };
const GM = [['v'], ['p', '#f6f2ea'], ['p', '#ffffff', '#d8262c'], ['p', '#ffd23a', '#2048b8'], ['p', '#ff7a1a', '#1e1e24'], ['m', '#f4f4f0'], ['m', '#16a0c8'], ['m', '#d8262c']];
const GMASKS = [];
for (let i = 0; i < 8; i++) { const [k, c1, c2] = GM[i];
  if (k === 'm') GMASKS.push(wearOn(GOALIES[i], await RB.loadMask(THREE, 'modern', { color: c1 }), MODERN_ON));
  else GMASKS.push(wearOn(GOALIES[i], await paintMask(c1 || '#f4ead6', c2), RK ? MON : { ...MON })); }
const MMASK = wearOn(MODG, await RB.loadMask(THREE, 'modern', { color: '#2048b8' }), MODERN_ON);
const BOARD = P_(RB.endBoard(THREE, {})), BOARDM = P_(RB.endBoard(THREE, { modern: true, home: 'HOME', away: 'AWAY' }));
const CONE = X.addProp(RB.blindCone(THREE, {}));
const HAT = P_(RB.hardHat(THREE)), BRICK = P_(RB.brick(THREE)), BARROW = P_(RB.wheelbarrow(THREE));
const showBoard = (B, at, f, s = 1, ry = RK ? Math.PI / 2 : 0) => { B.visible = true; B.position.copy(at); B.rotation.set(0, ry, 0); B.scale.setScalar(s); f(B.userData); };

// ---------------- moves ----------------
const showStick = (c, rz = 0.5) => { const s = stickOf(c); if (s) { s.visible = true; s.rotation.set(0, 0, rz); } };
const skate = (c, p, yaw, dist, t, expr, o = {}) => { if (RK) c.place(cam, onIce(p), yaw, 'idle', expr, t, { ...RK.skatePose(t, o.speed ?? 4.5, { stick: true, ph: o.ph || 0, k2cam: o.k2cam ?? 0.55 }), ...(o.extra || {}) });
  else { RB.glide(c, cam, p, yaw, dist, t, expr, o); syncGear(c); } showStick(c, RK ? 0.25 : 0.5); c.root.updateMatrixWorld(true); };
const stance = (c, p, yaw, t, expr, o = {}) => { const sv = o.reach || 0; const hl = o.hl || [-0.44 - 0.12 * sv, 0.98 + 0.5 * sv, 0.34 + 0.1 * sv], hr = o.hr || [0.3, 0.8, 0.4];
  if (RK) c.place(cam, onIce(p), yaw, 'idle', expr, t, { ...RK.goalieStance(t, { k2cam: o.k2cam ?? 0.6, hl, hr, k: o.still ? 0.1 : 0.3, ph: o.ph }), accents: o.accents });
  else { place(c, p, yaw, 'idle', expr, t, { k2cam: o.k2cam ?? 0.55, look: 0.15, still: true, hl, hr, fl: [-0.2, 0.05, 0.02], fr: [0.2, 0.05, 0.02] }); syncGear(c); }
  showStick(c, 0.25); c.root.updateMatrixWorld(true); };
const flyPuck = (pk, a, b, t0, t1, t, o = {}) => { const k = clamp((t - t0) / (t1 - t0)), p = a.clone().lerp(b, k); p.y += (o.arc ?? 0.25) * Math.sin(Math.PI * k);
  if (t < t0 && !o.pre) { pk.visible = false; return; }
  if (t > t1 && o.after) putPuck(pk, o.after(t)); else putPuck(pk, p, k > 0 && k < 1 ? b.clone().sub(a).multiplyScalar(1 / (t1 - t0)) : null); pk.rotation.y = t * 9; };
const orbitCam = (c, r, y0, y1, elev, ta, tb, fov = 40, ly = 0) => (t) => { const a = lerp(y0, y1, smooth(ta, tb, t)) * D2R, e = elev * D2R; return { p: c.clone().add(V(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r)), l: c.clone().add(V(0, ly, 0)), fov }; };
const saveHands = (saves, t) => { let hl, hr; for (const [Ts, s] of saves) { const kk = ease(Ts - 0.22, Ts, t) * (1 - ease(Ts + 0.15, Ts + 0.45, t)); if (kk > 0.01) { if (s === 'l') hl = [-0.44 - 0.2 * kk, 0.98 + 0.5 * kk, 0.34 + 0.14 * kk]; else hr = [0.3 + 0.3 * kk, 0.8 + 0.5 * kk, 0.4 + 0.1 * kk]; } } return { hl, hr }; };

// ===================================================================================================================
// [7] "Plante skates back out in a pale fibreglass mask, the crowd stares, and Montreal wins."
const zT = TUN_m.z;
const ROUTE = new THREE.CatmullRomCurve3([V(TUN_m.x - 0.6, 0, zT), V(BOARDX + 0.3, 0, zT), V(BOARDX - 2.0, 0, zT - 0.7), V(BOARDX - 5.2, 0, zT - 2.8), V(lerp(BOARDX - 5.2, 0.5, 0.5), 0, lerp(zT - 2.8, CR_m.z + 0.6, 0.55)), V(1.2, 0, CR_m.z + 1.6), V(0.2, 0, CR_m.z + 0.2)].map(v => RL(v.x, 0, v.z)));
const RLEN = ROUTE.getLength();
const T7 = TB(7), dist7 = (t) => { const tau = Math.max(0, t - T7); return tau <= 1.5 ? 2.0 * tau + 1.1 * tau * tau : 5.475 + 5.3 * (tau - 1.5) - 1.15 * (tau - 1.5) ** 2; };
const routeAt = (d) => { const u = clamp(d / RLEN, 0, 0.999); return { p: ROUTE.getPointAt(u), dir: ROUTE.getTangentAt(u) }; };
const plOut = (t, expr) => { const d = dist7(t), { p, dir } = routeAt(d); skate(PL, p, Math.atan2(dir.x, dir.z), d, t, expr, { k2cam: 0.55, speed: 5 }); plMask(true); return { p, dir, d }; };
const crowd7 = (t) => ({ cheer: 0.1, hush: ease(wt(7, 'crowd', 0.6) - 0.3, wt(7, 'stares', 0.65), t) * 0.85 * (1 - ease(wt(7, 'and', 0.75), wt(7, 'wins', 0.9), t)), stand: 0.3 });
// B1a: tracking backwards ahead of him out of the tunnel
{ const t0 = T7;
  shot(t0, 'in', camT(t0, (t) => { const d = dist7(t), a = routeAt(d + 3.0), b = routeAt(d); const side = V(-b.dir.z, 0, b.dir.x); return { p: a.p.clone().addScaledVector(side, -0.8 * MS).add(V(0, 1.5, 0)), l: b.p.clone().add(V(0, 1.35, 0)) }; }, 'fs'),
    (u, t) => { setUpd(RINK, t, { crowd: crowd7(t) }); plOut(t, [[t0, 'focus'], [wt(7, 'out', 0.2), 'smug']]); },
    { place: N_RINK, xf: true, dofType: 'ms', focusOn: PL, noDutch: true, noFit: true }); }
// B1b: orbit round the masked face as he glides on
{ const t0 = wt(7, 'a', 0.25), Tf = wt(7, 'fibreglass', 0.4), t1 = wt(7, 'mask', 0.5) + 0.1;
  shot(t0, 'in', camT(t0, (t) => { const d = dist7(t), b = routeAt(d), yaw = Math.atan2(b.dir.x, b.dir.z), a = yaw + MS * lerp(48, -24, smooth(t0, t1 + 0.2, t)) * D2R, r = 1.95;
      const c = b.p.clone().add(V(0, 1.55, 0)); return { p: c.clone().add(V(Math.sin(a) * r, 0.12, Math.cos(a) * r)), l: c.clone().add(V(0, -0.14, 0)) }; }, 'ms'),
    (u, t) => { setUpd(RINK, t, { crowd: crowd7(t) }); plOut(t, [[t0, 'smug'], [Tf, 'focus']]); },
    { place: N_RINK, dofType: 'ms', focusOn: PL, noDutch: true, noFit: true });
  fx(Tf + 0.05, 'sparkle', () => plMaskObj().getWorldPosition(V(0, 0, 0)).add(V(0.12, 0.2, 0.1)), 0.5); }
// B1c: the crowd stares: four fans behind the boards (the far side of the tunnel), hands to mouths, heads turning
const FANP = [0, 1, 2, 3].map(i => RL(BOARDX + 0.95 + (i % 2) * 0.22, 0, zT - 2.2 - i * 1.15));
{ const t0 = wt(7, 'mask', 0.5) + 0.1, Tc = wt(7, 'crowd', 0.6), Ts = wt(7, 'stares', 0.65), t1 = wt(7, 'and', 0.75);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.3, t), z = lerp(zT - 6.4, zT - 3.4, k); return { p: RL(BOARDX - 3.3, 1.85, z), l: RL(BOARDX + 0.95, 1.6, z + 0.6) }; }, 'ms'),
    (u, t) => { setUpd(RINK, t, { crowd: crowd7(t) }); plOut(t, 'focus');
      FANS.forEach((c, i) => { const turn = smooth(t0 + 0.15 * i, Ts + 0.2 + 0.1 * i, t); const pose = i === 2 ? 'point' : 'cover';
        place(c, FANP[i], YW(-Math.PI / 2) + MS * lerp(0.7, -0.5, turn), pose, [[t0, 'surprised'], [Ts + 0.05 * i, i % 2 ? 'shock' : 'surprised']], t, { k2cam: 0.35, look: 0.2, ph: i, accents: [Tc, Ts] }); }); },
    { place: N_RINK, dofType: 'ms', focusOn: FANS[1], noDutch: true, noFit: true }); }
const T8 = TB(8), T18 = wt(8, 'Eighteen', 0.4);
const games = (t) => {
  if (t < T18 - 0.1) { const x = clamp((t - T8) / (T18 - 0.1 - T8)) * 10, n = 1 + Math.floor(x); return { n: Math.min(11, n), nPrev: Math.max(1, Math.min(11, n) - 1), k: n > 1 ? clamp((x - Math.floor(x)) / 0.6) : 1 }; }
  const x = clamp((t - (T18 - 0.1)) / 0.35) * 7, n = 11 + Math.min(7, Math.floor(x) + 1); return { n: Math.min(18, n), nPrev: Math.min(18, n) - 1, k: n >= 18 && x >= 7 ? 1 : clamp((x - Math.floor(x)) / 0.7) }; };
// B2: in front of the goal: glove save on 'Montreal', the mates mob him on 'wins', the end board flips to 3-1
const FRONT = (k = 0) => ({ p: RL(1.4 - 0.4 * k, 1.05 + 0.1 * k, CR_m.z + 5.6 - 0.5 * k), l: RL(0, 1.95, CR_m.z) });
{ const f = FRONT(0.5), d = f.l.clone().sub(f.p).setY(0).normalize(); BOARD_AT = f.l.clone().addScaledVector(d, 5.2).setY(RINK.position.y + 5.3); }
{ const t0 = wt(7, 'and', 0.75), Tm = wt(7, 'Montreal', 0.82), Tw = wt(7, 'wins', 0.9), t1 = wt(8, 'Eighteen', 0.4), T8b = TB(8);
  const A0 = RL(-3.2, 0.25, CR_m.z + 10);
  shot(t0, 'in', camT(t0, (t) => FRONT(smooth(t0, t1, t)), 'fs'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.25 + 0.7 * ease(Tw - 0.1, Tw + 0.3, t), stand: ease(Tw - 0.1, Tw + 0.4, t) } }); plMask(true);
      const reach = ease(Tm - 0.25, Tm, t) * (1 - 0.5 * ease(Tw, Tw + 0.4, t)), up = ease(Tw, Tw + 0.3, t);
      stance(PL, CREASE, YW(0), t, [[t0, 'focus'], [Tw, 'happy']], { reach, hr: up > 0 ? [0.36, lerp(0.8, 1.75, up), 0.3] : undefined, k2cam: 0.6 });
      flyPuck(PUCKS[0], A0, hw(PL, 'l'), Tm - 0.32, Tm, t, { arc: 0.3, after: () => hw(PL, 'l').add(V(0, 0.02, 0)) });
      [[-1, 0], [1, 1]].forEach(([sx, i]) => { const a = RL(sx * 4.6, 0, CR_m.z + 4.4), b = RL(sx * 0.95, 0, CR_m.z + 0.75 + 0.2 * i), k = smooth(Tw - 0.45, Tw + 0.25, t), p = a.clone().lerp(b, k);
        if (k < 1) skate(MATES[i], p, Math.atan2(b.x - a.x, b.z - a.z), k * a.distanceTo(b), t, 'happy', { k2cam: 0.6, ph: i });
        else { place(MATES[i], onIce(b), YW(-sx * 0.7), 'cheer', 'laugh', t, { k2cam: 0.65, ph: i * 1.3 }); showStick(MATES[i], -2.6); } });
      showBoard(BOARD, BOARD_AT, (B) => (t < T8b + 0.1 ? B.score({ home: 'MONTREAL', away: 'NEW YORK', h: 3, hPrev: 2, a: 1, k: ease(Tw - 0.05, Tw + 0.2, t), period: 3, clock: '0:00' }) : B.counter({ ...games(t), title: 'GAMES UNBEATEN' })), 0.75); },
    { place: N_RINK, dofType: 'fs', focusOn: PL, noDutch: true, noFit: true });
  fx(Tm + 0.01, 'impact', () => hw(PL, 'l').add(V(0, 0, 0.1)), 0.35); fx(Tw + 0.1, 'sparkle', () => BOARD_AT.clone().add(DL(-1.4, 0.4, 0.3)), 1.0); }

// ===================================================================================================================
// [8] "Then they keep winning. Eighteen games without a loss."
// B3b: the board, the digits racing on to 18 on 'Eighteen', the crowd on its feet below; the camera rises toward it
{ const t0 = T18, t1 = TB(9);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: RL(lerp(-1.4, 0.8, k), lerp(4.4, 5.2, k), lerp(-14.5, -17.0, k)), l: BOARD_AT.clone().add(V(0, -0.9 + 0.4 * k, 0)) }; }, 'fs'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 1, stand: 1 } }); stance(PL, CREASE, YW(0), t, 'grin', { hr: [0.4, 1.7 + 0.04 * Math.sin(t * 8), 0.3] }); plMask(true);
      showBoard(BOARD, BOARD_AT, (B) => B.counter({ ...games(t), title: 'GAMES UNBEATEN' })); },
    { place: N_RINK, dofType: 'fs', focusOn: null, noDutch: true, noFit: true });
  fx(T18 + 0.27, 'sparkle', () => BOARD_AT.clone().add(DL(1.6, 1.0, 0.4)), 1.6); fx(T18 + 0.4, 'sparkle', () => BOARD_AT.clone().add(DL(-1.8, -0.6, 0.4)), 1.3); }

// ===================================================================================================================
// [9] "So why would a winning coach still want the mask gone?"   Blake at the bench boards, the bench and crowd celebrating
const BYAW = YW(-Math.PI / 2);
const benchMates = (t, o = {}) => MATES.forEach((c, i) => { const s = SEATS_m[i], p = RL(s.x, BF, s.z), a = t * 6 + i * 1.7, up = o.cheer ?? 1;
  place(c, p, BYAW, 'sit', o.expr || 'laugh', t, { seat: s.y - BF, edge: 0.2, k2cam: 0.5, ph: i, hl: [-0.42, lerp(1.0, 1.75 + 0.06 * Math.sin(a), up), 0.12], hr: [0.42, lerp(1.0, 1.75 - 0.06 * Math.sin(a), up), 0.12] }); });
const ARMS = { hl: [0.12, 1.12, 0.3], hr: [-0.12, 1.16, 0.31] };
{ const t0 = TB(9), Tw = wt(9, 'why', 0.08), Tc = wt(9, 'coach', 0.4);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, Tc + 0.3, t); return { p: RL(BOARDX - 2.6, 1.95, COACH_m.z + lerp(1.2, 0.4, k)), l: COACH.clone().add(V(0, 1.35, 0)).add(DL(0, 0, lerp(0.35, 0.1, k))) }; }, 'ms'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 1, stand: 1 } }); benchMates(t);
      place(BL, COACH, BYAW, 'idle', [[t0, 'angry'], [Tw, 'sceptical']], t, { k2cam: 0.6, look: 0.2, accents: [Tw], ...ARMS });
      showQ(headW(BL).add(V(0, 0.62, 0)), pop(Tw, t) * (1 + 0.04 * Math.sin(t * 9)) * (1 - ease(Tc + 0.05, Tc + 0.2, t)), 0.8); },
    { place: N_RINK, dofType: 'ms', focusOn: BL, noDutch: true, noFit: true }); }
{ const t0 = wt(9, 'coach', 0.4), Tm = wt(9, 'mask', 0.85), Tg = wt(9, 'gone', 0.95), t1 = TB(10);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: RL(BOARDX - lerp(1.6, 1.3, k), 1.92, COACH_m.z - lerp(1.6, 1.3, k)), l: COACH.clone().add(V(0, 1.5, 0)) }; }, 'ms'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.9, stand: 1 } }); benchMates(t, { cheer: 0.8 });
      const pt = ease(Tm - 0.2, Tm, t), wg = ease(Tg - 0.1, Tg + 0.05, t);
      if (wg > 0) place(BL, COACH, BYAW, 'wag', [[t0, 'angry']], t, { k2cam: 0.6, look: 0.2 });
      else if (pt > 0) place(BL, COACH, BYAW, 'idle', [[t0, 'sceptical'], [Tm, 'angry']], t, { k2cam: 0.6, look: 0.2, hr: [lerp(-0.12, 0.5, pt), lerp(1.16, 1.42, pt), lerp(0.31, 0.5, pt)], hl: ARMS.hl });
      else place(BL, COACH, BYAW, 'idle', 'sceptical', t, { k2cam: 0.6, look: 0.2, ...ARMS }); },
    { place: N_RINK, dofType: 'ms', focusOn: BL, noDutch: true, noFit: true });
  fx(wt(9, 'gone', 0.95) + 0.05, 'steam', () => headW(BL).add(V(0, 0.4, 0)), 0.5); }

// ===================================================================================================================
// [10] "You see, Blake thinks the mask hides the puck at Plante's feet. So one night in March, he makes him take it off."
{ const t0 = TB(10), Tth = wt(10, 'thinks', 0.15), t1 = wt(10, 'hides', 0.22);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: RL(BOARDX - lerp(1.9, 1.4, k), 1.9, COACH_m.z - lerp(2.0, 1.6, k)), l: COACH.clone().add(V(0, 1.55, 0)) }; }, 'ms'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.4, stand: 0.5 } }); benchMates(t, { cheer: 0.0, expr: 'happy' });
      place(BL, COACH, BYAW - 0.5 * MS, 'brow', [[t0, 'sceptical'], [Tth, 'focus']], t, { k2cam: 0.55, look: 0.15, accents: [Tth] }); },
    { place: N_RINK, dofType: 'ms', focusOn: BL, noDutch: true, noFit: true }); }
// B5b: the blind-spot diagram on Plante in the crease; the camera cranes down from the mask to the skates
{ const t0 = wt(10, 'hides', 0.22), Tp = wt(10, 'puck', 0.31), Tf = wt(10, 'feet', 0.44) - 0.05;
  const PK0 = RL(1.6, 0, CR_m.z + 4.2), PK1 = RL(0.1, 0, CR_m.z + 0.5);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, Tf + 0.15, t), a = YW(38 * D2R), r = lerp(2.9, 2.3, k); const tg = CREASE.clone().add(V(0, lerp(1.3, 0.55, k), 0)).add(DL(0.1, 0, lerp(0.2, 0.6, k)));
      return { p: tg.clone().add(V(Math.sin(a) * r, lerp(0.35, 0.6, k), Math.cos(a) * r)), l: tg }; }, 'ms'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.2 } }); plMask(true); stance(PL, CREASE, YW(0), t, 'focus', { still: true, k2cam: 0.35 });
      const eye = headW(PL).add(DL(0, -0.02, 0.12)); CONE.visible = true; CONE.position.copy(eye); CONE.rotation.set(0, YW(0), 0); CONE.userData.set({ k: ease(t0 + 0.05, t0 + 0.55, t), red: ease(Tp - 0.1, Tp + 0.25, t) });
      const kk = smooth(t0 + 0.1, Tp + 0.3, t); putPuck(PUCKS[0], PK0.clone().lerp(PK1, kk).add(V(0, RK ? 0.03 : 0, 0)), kk > 0.02 && kk < 0.98 ? PK1.clone().sub(PK0) : null);
      showQ(PK1.clone().add(V(0, 0.45, 0)).add(DL(0, 0, 0.1)), pop(Tf, t), 0.55); },
    { place: N_RINK, dofType: 'ms', focusOn: PL, noDutch: true, noFit: true }); }
// B6a: (xf) one night in March: Plante skates along the boards toward the bench; the end board reads DETROIT
const R6a = RL(BOARDX - 4.4, 0, COACH_m.z - 10.5), R6b = RL(BOARDX - 1.0, 0, COACH_m.z - 1.2);
const pl6 = (t, t0, t1) => { const k = smooth(t0, t1, t), p = R6a.clone().lerp(R6b, k), d = R6b.clone().sub(R6a); return { p, yaw: Math.atan2(d.x, d.z), dist: k * d.length() }; };
{ const t0 = wt(10, 'feet', 0.44) + 0.12, t1 = wt(10, 'makes', 0.8), t2 = t1 + 0.7;
  shot(t0, 'in', camT(t0, (t) => { const { p } = pl6(t, t0, t2); return { p: p.clone().add(DL(-2.6, 1.7, 2.9)), l: p.clone().add(V(0, 1.2, 0)) }; }, 'fs'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.15 } }); const { p, yaw, dist } = pl6(t, t0, t2); skate(PL, p, yaw, dist, t, 'focus'); plMask(true);
      place(BL, COACH, BYAW, 'wave', 'sceptical', t, { k2cam: 0.5 }); benchMates(t, { cheer: 0, expr: 'neutral' });
      showBoard(BOARD, BOARD_AT, (B) => B.score({ home: 'MONTREAL', away: 'DETROIT', h: 0, a: 0, period: 1, clock: '20:00' })); },
    { place: N_RINK, xf: true, dofType: 'fs', focusOn: PL, noDutch: true, noFit: true }); }
// B6b: at the bench: Blake points; Plante lifts the mask off on 'take' and hands it over on 'off'
{ const t0 = wt(10, 'makes', 0.8), Tm = wt(10, 'makes', 0.8) + 0.05, Tt = wt(10, 'take', 0.9), To = wt(10, 'off', 0.97), t1 = TB(11);
  const PP = RL(BOARDX - 0.85, 0, COACH_m.z - 0.45);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: RL(BOARDX - lerp(3.7, 3.3, k), 1.78, COACH_m.z + lerp(2.4, 2.0, k)), l: RL(BOARDX - 0.55, 1.45, COACH_m.z - 0.3) }; }, 'ms'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.15 } }); benchMates(t, { cheer: 0, expr: 'worried' });
      const lift = ease(Tt - 0.15, Tt + 0.2, t), give = ease(To - 0.15, To + 0.2, t);
      const Qd = COACH.clone().lerp(cam.position, 0.6).sub(PP); place(PL, onIce(PP), Math.atan2(Qd.x, Qd.z), 'idle', [[t0, 'sceptical'], [Tt + 0.15, 'sad']], t, { k2cam: 0.6, look: 0.15, hr: [lerp(0.3, 0.1, lift) + 0.25 * give, lerp(0.95, 1.55, lift) - 0.25 * give, lerp(0.3, 0.42, lift) + 0.25 * give], hl: lift < 0.5 ? [-0.1, lerp(0.95, 1.55, lift), 0.4] : [-0.3, 0.95, 0.2] });
      syncGear(PL);
      place(BL, COACH, BYAW, give > 0.3 ? 'grab' : 'point', [[t0, 'angry'], [To, 'smug']], t, { k2cam: 0.55, look: 0.15, k: give, accents: [Tm] });
      PL.root.updateMatrixWorld(true); BL.root.updateMatrixWorld(true);
      plMask(true); const mo = plMaskObj(); const onFace = mo.getWorldPosition(V(0, 0, 0)), q0 = mo.getWorldQuaternion(new THREE.Quaternion());
      if (lift > 0.02) { plMask(false); const inH = hw(PL, 'r').add(V(0, 0.06, 0)), toB = hw(BL, 'r').add(V(0, 0.06, 0)), p = onFace.clone().lerp(inH, lift).lerp(toB, give);
        LOOSE.visible = true; looseScale(); LOOSE.position.copy(p); LOOSE.quaternion.copy(q0); LOOSE.rotateY(-0.6 * lift + 1.2 * give); } },
    { place: N_RINK, dofType: 'ms', focusOn: PL, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [11] "It's like telling a builder his hard hat is slowing him down."
const SM = (n) => mkw(SITE, n), BA = SM('barrowA'), BB = SM('barrowB'), FM = SM('foreman'), DROP = SM('drop'), BTOP = SM('brickTop'), BLD = SM('builder');
const hatOn = (c) => { HAT.visible = true; HAT.scale.setScalar(1); c.root.updateMatrixWorld(true); const h = c.head; HAT.position.copy(h.localToWorld(V(0, (c.R || 0.27) * 0.55, -0.01))); HAT.quaternion.copy(h.getWorldQuaternion(new THREE.Quaternion())); };
{ const t0 = TB(11), Tb = wt(11, 'builder', 0.3), t1 = wt(11, 'hard', 0.5);
  const walk = (t) => smooth(t0 - 0.2, t1 + 0.15, t), d = BB.clone().sub(BA), yaw = Math.atan2(d.x, d.z);
  shot(t0, 'day', camT(t0, (t) => { const p = BA.clone().lerp(BB, walk(t)); return { p: p.clone().add(V(0.6, 1.75, 5.8)), l: p.clone().add(V(-0.2, 1.0, 0.4)) }; }, 'fs'),
    (u, t) => { setUpd(SITE, t); const k = walk(t), p = BA.clone().lerp(BB, k);
      RB.glide(BUILD, cam, p, yaw, k * d.length(), t, [[t0, 'focus'], [Tb, 'grit']], { step: 0.55, lean: 0.12, k2cam: 0.2, hl: [-0.26, 0.62, 0.55], hr: [0.26, 0.62, 0.55] }); hatOn(BUILD);
      BARROW.visible = true; BARROW.position.copy(BUILD.root.localToWorld(V(0, 0, 1.37))); BARROW.position.y = p.y; BARROW.rotation.set(-0.08, BUILD.root.rotation.y, 0);
      const fa = BA.clone().add(V(0.4, 0, 1.3)), fb = BB.clone().add(V(0.3, 0, 1.3));
      X.walkTo(FORE, fa, fb, k, 0, 1, 0.7, 'idle', [[t0, 'sceptical'], [Tb, 'smug']], t, { k2cam: 0.6, look: 0.2, accents: [Tb], hr: [0.24, 1.95 + 0.03 * Math.sin(t * 10), 0.18], hl: [-0.25, 0.98, 0.05] }); },
    { place: 'b_site', xf: true, dofType: 'fs', focusOn: BUILD, noDutch: true, noFit: true, toneYaw: 30, sunEl: 50 }); }
{ const t0 = wt(11, 'hard', 0.5), Th = wt(11, 'hat', 0.6), Td = wt(11, 'down', 0.92), t1 = TB(12);
  const Tfall = Td - 0.74;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: BLD.clone().add(V(lerp(0.2, 0.0, k), lerp(1.7, 1.6, k), lerp(5.0, 4.5, k))), l: BLD.clone().add(V(0.15, lerp(1.45, 1.35, k), -0.2)) }; }, 'fs'),
    (u, t) => { setUpd(SITE, t); const off = ease(Th - 0.2, Th + 0.15, t), jump = ease(Td, Td + 0.12, t) * (1 - ease(Td + 0.3, Td + 0.6, t));
      place(BUILD, BLD.clone().add(V(0, 0.12 * jump, 0)), 0.2, 'idle', [[t0, 'happy'], [Th + 0.1, 'smug'], [Td + 0.02, 'shock']], t, { k2cam: 0.65, look: 0.2, accents: [Th],
        hr: off < 1 ? [lerp(0.2, 0.05, off), lerp(1.95, 2.1, off), lerp(0.2, 0.25, off)] : [0.42, 1.25, 0.3], hl: jump > 0 ? [-0.5, 1.6, 0.2] : [-0.25, 0.98, 0.05], still: true });
      BUILD.root.updateMatrixWorld(true);
      if (t < Th) hatOn(BUILD); else { HAT.visible = true; HAT.scale.setScalar(0.85); HAT.position.copy(hw(BUILD, 'r').add(V(0.02, 0.04, 0.05))); HAT.rotation.set(-0.6, 0.3, 0.25 + 0.1 * Math.sin(t * 3)); }
      const fk = clamp((t - Tfall) / (Td - Tfall)); BRICK.visible = true; BRICK.position.set(lerp(BTOP.x, DROP.x, fk), lerp(BTOP.y, DROP.y, fk * fk), lerp(BTOP.z, DROP.z, fk)); BRICK.rotation.set(t < Td ? fk * 2.6 : 0, 0.4, 0);
      place(FORE, BLD.clone().add(V(-1.25, 0, 0.7)), 0.5, 'idle', [[t0, 'smug'], [Td, 'surprised']], t, { k2cam: 0.6, look: 0.2, hr: [0.42, 1.34, 0.48], hl: [-0.25, 0.98, 0.05] });
      showEx(headW(BUILD).add(V(0.35, 0.55, 0)), pop(Td + 0.02, t)); },
    { place: 'b_site', dofType: 'fs', focusOn: BUILD, noDutch: true, noFit: true, toneYaw: 30, sunEl: 50 });
  fx(Td + 0.01, 'dust', () => DROP.clone().add(V(0, 0.05, 0.1)), 0.8); }

// ===================================================================================================================
// [12] "That night, Montreal loses three nil. The mask goes straight back on, for good."
const SH0 = RL(5.4, 0, CR_m.z + 14.5), SH1 = RL(2.6, 0, CR_m.z + 7.2);
const Tl = wt(12, 'loses', 0.25), Trel = Tl - 0.1, T8B = Tl + 0.15, NET = RL(-0.6, 0.55, CR_m.z - 0.6);
const blade = () => SHOT.root.localToWorld(V(0.35, 0, 0.7)).setY(CREASE.y + 0.03);
{ const t0 = TB(12);
  const sp = (t) => SH0.clone().lerp(SH1, smooth(t0 - 0.3, Trel + 0.25, t));
  shot(t0, 'in', camT(t0, (t) => { const p = sp(t); return { p: p.clone().add(DL(2.7, 2.05, -2.5)), l: p.clone().add(V(0, 1.85, 0)) }; }, 'fs'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.3, hush: 0.2 } }); const p = sp(t), d = SH1.clone().sub(SH0), yaw = Math.atan2(d.x, d.z);
      const wind = ease(Trel - 0.4, Trel - 0.1, t), hit = ease(Trel - 0.08, Trel + 0.05, t);
      if (t < Trel - 0.4) skate(SHOT, p, yaw, p.distanceTo(SH0), t, 'grit', { k2cam: 0.6, speed: 6 });
      else { place(SHOT, onIce(p), yaw, 'idle', 'grit', t, { k2cam: 0.6, still: true, hr: [lerp(0.35, 0.5, wind) - 0.7 * hit, lerp(0.9, 1.7, wind) - 1.0 * hit, 0.2 + 0.3 * hit], hl: [lerp(0.1, 0.3, wind) - 0.4 * hit, lerp(1.0, 1.4, wind) - 0.4 * hit, 0.3] }); showStick(SHOT, lerp(0.5, 2.4, wind) - 2.6 * hit); }
      SHOT.root.updateMatrixWorld(true);
      if (t < Trel) putPuck(PUCKS[0], blade()); else flyPuck(PUCKS[0], blade(), NET, Trel, Trel + 0.3, t, { arc: 0.05 });
      plMask(false); stance(PL, CREASE, YW(0), t, 'worried', { k2cam: 0.3 }); },
    { place: N_RINK, xf: true, dofType: 'fs', focusOn: SHOT, noDutch: true, noFit: true });
  fx(Trel + 0.01, 'impact', () => blade().add(V(0, 0.1, 0)), 0.4); }
{ const t0 = T8B, T3 = wt(12, 'three', 0.35), t1 = wt(12, 'goes', 0.6);
  shot(t0, 'in', camT(t0, (t) => FRONT(smooth(t0, t1, t)), 'fs'),
    (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.1, hush: 0.55 * ease(Tl, T3, t) } }); const dive = ease(Tl, Tl + 0.25, t); plMask(false);
      stance(PL, CREASE, YW(0), t, [[t0, 'shock'], [T3, 'sad']], { hl: [-0.44 - 0.3 * dive, 0.98 + 0.2 * dive, 0.34], k2cam: 0.55 });
      const a = SH1.clone().add(V(0, 0.4, 0)).lerp(NET, 0.55); flyPuck(PUCKS[0], a, NET, t0, t0 + 0.16, t, { arc: 0.0, pre: true, after: () => NET.clone().add(V(0, -0.45, 0)).add(DL(0, 0, -0.2)) });
      showBoard(BOARD, BOARD_AT, (B) => B.score({ home: 'MONTREAL', away: 'DETROIT', h: 0, a: 3, aPrev: 2, k: ease(T3 - 0.05, T3 + 0.2, t), period: 3, clock: '0:00' }), 0.75); },
    { place: N_RINK, dofType: 'fs', focusOn: PL, noDutch: true, noFit: true });
  fx(Tl + 0.17, 'impact', () => NET.clone(), 0.4); }
// B9: (xf) the dressing room: Plante snaps the mask back on on 'back'; Blake sheepish behind him
{ const t0 = wt(12, 'goes', 0.6), Tb = wt(12, 'back', 0.75), Tg = wt(12, 'good', 0.95), t1 = TB(13);
  const PR = mkw(ROOM, 'plante'), BR = mkw(ROOM, 'blake');
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t), M2 = PR.clone().lerp(BR, 0.5); return { p: M2.clone().add(V(lerp(-0.3, 0.1, k), 1.62, lerp(5.3, 4.8, k))), l: M2.clone().add(V(0, 1.4, 0)) }; }, 'ms'),
    (u, t) => { setUpd(ROOM, t); const on = ease(Tb - 0.35, Tb, t);
      place(PL, PR, 0.15, 'idle', [[t0, 'focus'], [Tb + 0.05, 'smug'], [Tg, 'grin']], t, { k2cam: 0.7, look: 0.2, accents: [Tg], still: on < 1 && on > 0,
        hl: on < 1 ? [-0.12, lerp(1.25, 1.6, on), lerp(0.45, 0.36, on)] : [-0.25, 0.98, 0.05], hr: on < 1 ? [0.12, lerp(1.25, 1.6, on), lerp(0.45, 0.36, on)] : [0.3, 1.0 + 0.6 * ease(Tg - 0.1, Tg + 0.1, t), 0.2] });
      syncGear(PL); PL.root.updateMatrixWorld(true);
      if (on >= 1) plMask(true); else { plMask(false); const face = PL.head.localToWorld(V(0, MON.y, MON.z)), q = PL.head.getWorldQuaternion(new THREE.Quaternion()); const hand = hw(PL, 'l').lerp(hw(PL, 'r'), 0.5).add(V(0, 0.05, 0.12));
        LOOSE.visible = true; looseScale(); LOOSE.position.copy(hand.lerp(face, on)); LOOSE.quaternion.copy(q); }
      place(BL, BR, -0.35, 'shrug', [[t0, 'worried'], [Tg, 'sad']], t, { k2cam: 0.6, look: 0.2, accents: [Tb] }); },
    { place: N_ROOM, xf: true, dofType: 'ms', focusOn: PL, noDutch: true, noFit: true });
  fx(Tb + 0.02, 'impact', () => PL.head.localToWorld(V(0.18, 0.12, 0.2)), 0.3); fx(Tg + 0.05, 'sparkle', () => plMaskObj().getWorldPosition(V(0, 0, 0)).add(V(0.15, 0.25, 0.1)), 0.45); }

// ===================================================================================================================
// [13] "Within fifteen years, nearly every goalie in the league wears one."   The line-up of masked goalies
const LINE = [...Array(8)].map((_, i) => wp(R70, V(-5.6 + i * 1.6, 0, -14)));
const lineUp = (t) => GOALIES.forEach((c, i) => { const ph = i * 1.37, a = Math.sin(t * 3.2 + ph), mv = i % 3;
  const o = mv === 0 ? { hl: [-0.5, 1.15 + 0.15 * a, 0.35] } : mv === 1 ? { hr: [0.38 + 0.1 * a, 0.95 + 0.25 * Math.max(0, a), 0.34] } : { hl: [-0.45 - 0.05 * a, 1.0 + 0.1 * a, 0.4], hr: [0.3, 0.8 + 0.08 * a, 0.4] };
  stance(c, LINE[i], 0.12 * Math.sin(t * 0.9 + ph), t, ['focus', 'smug', 'grin', 'happy'][i % 4], { ...o, k2cam: 0.6, ph }); if (RK) c.userData.mask(false); GMASKS[i].visible = true; });
const trackX = (t, t0, t1, x0, x1) => lerp(x0, x1, (t - t0) / (t1 - t0));
{ const T13 = TB(13), Te = wt(13, 'every', 0.4), T14 = TB(14);
  shot(T13, 'in', camT(T13, (t) => { const x = trackX(t, T13, T14, -6.2, 5.0); return { p: wp(R70, V(x - 0.2, 1.55, -9.2)), l: wp(R70, V(x + 0.3, 1.25, -14)) }; }, 'fs'),
    (u, t) => { setUpd(R70, t, { crowd: { cheer: 0.6, stand: 0.6 } }); lineUp(t); },
    { place: 'b_arena70', xf: true, dofType: 'ms', focusOn: null, noDutch: true, noFit: true });
  shot(Te, 'in', camT(Te, (t) => { const x = trackX(t, T13, T14, -6.2, 5.0) + 0.5; return { p: wp(R70, V(x - 0.1, 1.45, -10.2)), l: wp(R70, V(x + 0.3, 1.35, -14)) }; }, 'ms'),
    (u, t) => { setUpd(R70, t, { crowd: { cheer: 0.8, stand: 0.8 } }); lineUp(t); },
    { place: 'b_arena70', dofType: 'ms', focusOn: null, noDutch: true, noFit: true });
  fx(wt(13, 'wears', 0.85) + 0.05, 'sparkle', () => GMASKS[7].getWorldPosition(V(0, 0, 0)).add(V(0.15, 0.25, 0.1)), 0.45); }

// ===================================================================================================================
// [14] "Today, you can't play goal without one. Back then, the rule was simple."
const MCREASE = wp(MOD, V(0, 0, -26.05));
{ const t0 = TB(14), Tp = wt(14, 'play', 0.35), Tw = wt(14, 'without', 0.5), t1 = wt(14, 'Back', 0.6);
  const C = MCREASE.clone().add(V(0, 1.35, 0)), saves = [[Tp, 'l', V(-3.2, 0.7, -19)], [Tw, 'r', V(3.0, 0.4, -19.5)]];
  shot(t0, 'in', camT(t0, orbitCam(C, 3.2, -40, 26, -2, t0, t1 + 0.2, 40, 0.15), 'fs'),
    (u, t) => { setUpd(MOD, t, { crowd: { cheer: 0.6, stand: 0.6 } }); if (RK) MODG.userData.mask(false); MMASK.visible = true; const { hl, hr } = saveHands(saves, t);
      stance(MODG, MCREASE, 0, t, 'focus', { hl, hr, still: true });
      saves.forEach(([Ts, s, a], i) => { const pk = PUCKS[i]; const tgt = () => hw(MODG, s); if (t < Ts + 0.28) flyPuck(pk, wp(MOD, a), tgt(), Ts - 0.3, Ts, t, { arc: 0.2, after: (tt) => tgt().add(V(s === 'l' ? -1 : 1, -0.8, 1.4).multiplyScalar(ease(Ts, Ts + 0.28, tt))) }); else pk.visible = false; });
      showBoard(BOARDM, wp(MOD, V(0, 7.6, -31.4)), (B) => B.score({ home: 'HOME', away: 'AWAY', h: 2, a: 1, period: 3, clock: '4:12' }), 0.75, 0); },
    { place: 'b_modern', xf: true, dofType: 'fs', focusOn: MODG, noDutch: true, noFit: true });
  saves.forEach(([Ts, s]) => fx(Ts + 0.01, 'impact', () => hw(MODG, s), 0.3)); }
// B12: (xf) back to the 1950s rink: A's hook camera and staging at hook time tl = t - T_LAST, so the last frame is frame 1
{ const t0 = wt(14, 'Back', 0.6), tH = (t) => t - T_LAST;
  if (P && P.hook) { const H = P.hook;
    shot(t0, 'in', (() => { const f = (s) => { const b = H.cam(tH(t0 + s)); return X.frame(b.tg, b.w, b.yaw, b.elev ?? 4, b.fov ?? 40); }; f.sec = true; f.type = 'ms'; return f; })(),
      (u, t) => H.act(tH(t)), { place: N_RINK, xf: true, focusOn: PL, dofType: 'ms', crowd: H.crowd, noFit: true, noDutch: true });
  } else {
    const FACE = () => headW(PL).add(V(0, -0.05, 0.2)), P0 = RL(-1.6, 1.25, CR_m.z + 6.4);
    shot(t0, 'in', camT(t0, () => ({ p: CREASE.clone().add(V(0.85, 1.72, 1.7)), l: CREASE.clone().add(V(-0.12, 1.6, 0.1)) }), 'cu'),
      (u, t) => { setUpd(RINK, t, { crowd: { cheer: 0.3 } }); const h = tH(t); plMask(false);
        stance(PL, CREASE, 0, t, h > -0.5 ? 'shock' : 'focus', { k2cam: 0.6, still: true });
        const k = clamp((h + 1.2) / 1.6); putPuck(PUCKS[0], P0.clone().lerp(FACE(), k), FACE().sub(P0)); },
      { place: N_RINK, xf: true, dofType: 'cu', focusOn: PL, noDutch: true, noFit: true });
  } }

// reset what other shots may have changed on shared props / cast before each act; hide my attachments in A's shots
const MINE = new Set(S.filter(s => s.t >= TB(7) - 1e-6));
const MYCAST = [PL, BL, ...MATES, SHOT, ...FANS, FORE, BUILD, ...GOALIES, MODG];
const hideMine = () => { MYMASKS.forEach(m => (m.visible = false)); for (const s of sticks.values()) s.visible = false; };
const LASTSHOT = S[S.length - 1];
for (const sh of S) { const f = sh.act;
  if (!MINE.has(sh) || (sh === LASTSHOT && P && P.hook)) { sh.act = (u, t) => { hideMine(); f(u, t); }; continue; }
  sh.act = (u, t) => { hideMine(); if (RK) { plMask(false); GOALIES.forEach(c => c.userData.mask && c.userData.mask(false)); }
    for (const c of MYCAST) { c.head.rotation.set(0, 0, 0); c.body.scale.set(1, 1, 1); c.turn = null; }
    QM.visible = QSH.visible = false; EX.visible = EXSH.visible = false; CONE.visible = false; f(u, t); }; }
}
