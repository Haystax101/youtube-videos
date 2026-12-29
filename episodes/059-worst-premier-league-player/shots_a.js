// Ep 059 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event is
// keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t. Every hold has a linear camera
// move (tracking, arc or push), so measure.py never counts it as still.
// [0] A1a frame 1: the new striker swings at the ball and misses it completely, front three-quarter, the ball rolling past his boot, a
//     white-shirted opponent and the crowd behind, the camera already arcing; A1b ('one') the office desk phone rattles on 'phone';
//     A1c ('Premier') high wide of the packed stadium; A1d ('sent') he jogs on past the fourth official's lit board (7 OFF / 33 ON).
// [1] A2a high flyover of the ground; A2b ('richest') banknotes flutter down over the pitch; A2c ('Clubs') scouts with clipboards and
//     stopwatches as a player sprints past; A2d ('every') close: the stopwatch clicks, a tick on the clipboard.
// [2] (1996) A3a the training ground in the rain, the office window; a blur flight in through it to the manager at his tactics board
//     (one striker magnet, two empty dashed spots); A3b ('Then') the phone rattles on the desk in front, he turns on 'rings'.
// [3] A4a the caller in a phone box at night (silhouette, face unseen); A4b ('best') closer, a "WORLD'S BEST PLAYER?" card pops;
//     A4c ('He') the manager listening, eyebrows up, a photo slides across the desk on 'cousin'; A4d ('Ali') insert: the photo, a gold
//     star pops on 'star'.
// [4] A5a the caller hangs up; A5b ('Nobody') he walks off into the dark rain, a "?" card over him; A5c ('But') the manager puts the
//     phone down and nods on 'believed'.
// [5] A6a the contract slides onto the desk, the new man signs it; A6b ('without') the empty training pitch, a stopwatch untouched.
// [6] (32 MIN) A7a the match against the white team, the star (7) on the ball; A7b ('the') he pulls up and goes down holding his leg on
//     'injured'; A7c ('And') the fourth official's board lights 7 OFF / 33 ON and the new man jogs on.
// Registered on X.P059 for shots_b.js: { D (module), G (stadium), OF (office), PB (phone box), cast { DIA, MANAGER, STAR, MATES [3],
//   LEEDS [3], REF, FOURTH, CALLER, SCOUTS [2] }, props { BALL, BOARD, CARD, QCARD, PHOTO, CONTRACT, PEN, NOTES, CLIPS [2], WATCHES [2] },
//   helpers { props0, raw, lin, arcC, loc, aim, pop, S_, GW, OW, PW, onBoard, fourthAt, diaJogOn, seatAt, phoneAtEar }, T, bounds }
import * as D from '../../prototypes/ricks-look/dia1996.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, FLY, fx } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P059 = X.P059 || {}; X.P059.D = D;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ws') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1; };
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38, dof: o.dof }; };
// a linear dolly: eye and look both slide from a to b across [ta, tb]
const aim = (W, t, ta, tb, pa, pb, la, lb, fov = 38, dof) => { const k = lin(ta, tb, t); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov, dof }; };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const DOF = X.CAM.DOFPX;

// ---------------- sets ----------------
const G = X.SETS.stadium || X.addSet('stadium', D.stadium(THREE)); G.userData.cam = cam;
const OF = X.SETS.office || X.addSet('office', await D.office(THREE));
const PB = X.SETS.pbox || X.addSet('pbox', D.phoneBox(THREE));
const GW = (x, y, z) => wp(G, V(x, y, z)), OW = (x, y, z) => wp(OF, V(x, y, z)), PW = (x, y, z) => wp(PB, V(x, y, z));
const GM = G.userData.marks, OM = OF.userData.marks, PM = PB.userData.marks, PH = OF.userData.phone, HS = PB.userData.handset;
Object.assign(X.P059, { G, OF, PB, names: { stadium: 'stadium', office: 'office', pbox: 'pbox' } });

// ---------------- cast ----------------
await D.loadCast(THREE, X.P3, ['dia', 'manager', 'star', 'mate:*', 'leeds:*', 'ref', 'fourth', 'caller', 'scout:*']);
const mkp = (role, o) => X.addCast(D.person(THREE, X.makeSticky, X.P3, role, o));
const DIA = mkp('dia'), MANAGER = mkp('manager'), STAR = mkp('star'), MATES = [0, 1, 2].map(i => mkp('mate', { i })), LEEDS = [0, 1, 2].map(i => mkp('leeds', { i })), REF = mkp('ref'), FOURTH = mkp('fourth'), CALLER = mkp('caller'), SCOUTS = [0, 1].map(i => mkp('scout', { i }));
const CAST = [DIA, MANAGER, STAR, ...MATES, ...LEEDS, REF, FOURTH, CALLER, ...SCOUTS];
X.P059.cast = { DIA, MANAGER, STAR, MATES, LEEDS, REF, FOURTH, CALLER, SCOUTS, all: CAST };

// ---------------- props ----------------
const BALL = X.addProp(D.ball(THREE)), BOARD = X.addProp(D.subBoard(THREE)), CARD = X.addProp(D.card(THREE, "WORLD'S BEST|PLAYER?", { px: 112, size: 0.21 })), QCARD = X.addProp(D.card(THREE, '?', { w: 300, h: 300, px: 230, size: 0.62 }));
const PHOTO = X.addProp(D.photo(THREE)), CONTRACT = X.addProp(D.contract(THREE)), PEN = X.addProp(D.pen(THREE)), NOTES = X.addProp(D.notes(THREE, 90));
const mkClip = () => { const g = new THREE.Group(); const k = D.kitOf(THREE, g); k.box(0.23, 0.31, 0.012, X.std('#6a4a2a', { roughness: 0.6 }), 0, 0, 0, { r: 0.004 }); k.box(0.21, 0.27, 0.004, X.std('#fbfaf4'), 0, -0.01, 0.008, { r: 0 }); k.box(0.08, 0.03, 0.02, X.std('#b8c0c8', { metalness: 0.7, roughness: 0.3 }), 0, 0.15, 0.01, { r: 0.004 });
  for (let i = 0; i < 6; i++) k.box(0.14, 0.008, 0.002, X.std('#8a8a90'), -0.02, 0.08 - i * 0.035, 0.011, { r: 0 }); g.traverse(q => (q.userData.noCheck = true)); return g; };
const CLIPS = [0, 1].map(() => X.addProp(mkClip())), WATCHES = [0, 1].map(() => X.addProp(D.stopwatch(THREE)));
const TICK = X.addProp((() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#1f9a3a'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(10, 34); x.lineTo(26, 50); x.lineTo(54, 12); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), transparent: true, depthWrite: false })); g.add(m); m.userData.inkClass = 'hidden'; g.traverse(q => (q.userData.noCheck = true)); return g; })());
X.P059.props = { BALL, BOARD, CARD, QCARD, PHOTO, CONTRACT, PEN, NOTES, CLIPS, WATCHES, TICK };

// ---------------- helpers ----------------
const props0 = () => { for (const c of CAST) { c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); }
  PH.userData.lift(null); HS.userData.cradle(); PB.userData.door.rotation.y = 0; PHOTO.userData.star(0); CONTRACT.userData.sign(0); CONTRACT.userData.tear(0); CARD.userData.pop(1); QCARD.userData.pop(1);
  BOARD.userData.set({ off: 7, on: 33, k: 1 }); G.userData.score.set({ home: 0, away: 0 }); };
const foot = (c, t, mode, o = {}) => D.footPose(c, t, mode, { cam, ...o });
// a run a -> b (set-local points of G), passing the shot at the given speed; returns the walkTo arguments
const runner = (a, b, t0, v) => { const A = GW(...a), B = GW(...b), d = A.distanceTo(B); return { a: A, b: B, t0, t1: t0 + d / v }; };
// the fourth official at his spot holding the board up (k 0..1 raise), LEDs lit by `lit`
const fourthAt = (t, o = {}) => { const p = wp(G, GM.fourth), yaw = o.yaw ?? Math.PI + 0.25, up = o.raise ?? 1;
  const bc = p.clone().add(V(Math.sin(yaw) * 0.36, lerp(1.1, 1.72, up), Math.cos(yaw) * 0.36));
  BOARD.visible = true; BOARD.position.copy(bc).add(V(0, -0.62, 0)); BOARD.rotation.set(0, yaw, 0); BOARD.updateMatrixWorld(true); BOARD.userData.set({ off: o.off ?? 7, on: o.on ?? 33, k: o.lit ?? 1 });
  const gl = BOARD.localToWorld(BOARD.userData.grips[0].clone()), gr = BOARD.localToWorld(BOARD.userData.grips[1].clone());
  // the board's local -x grip is on the official's right (he faces +z of the board)
  FOURTH.place(cam, p, yaw, 'idle', o.expr || 'neutral', t, { k2cam: 0, look3d: o.look ?? 0.2, hl: loc(p, yaw, gl), hr: loc(p, yaw, gr), grip: 0.85 });
  // the board sits in his palms
  const m = FOURTH.handWorld('l').add(FOURTH.handWorld('r')).multiplyScalar(0.5); BOARD.position.add(m.sub(gl.clone().add(gr).multiplyScalar(0.5))); BOARD.updateMatrixWorld(true); };
const ballAt = (p, dist, dir) => { BALL.visible = true; BALL.position.copy(p); BALL.userData.roll(dist, dir); };
// the manager sat at his desk; o.phone: the receiver at his right ear (right hand), o.hands: free hands rest on the desk
const SEAT = 0.47;
const phoneAtEar = (c) => { const e = D.earAt(THREE, c, 'r'); PH.userData.lift(e.centre, e.q); return e; };
const seatAt = (t, o = {}) => { const p = wp(OF, OM.chair), yaw = 0; const deskL = OW(OM.chair.x + 0.22, 0.81, OM.chair.z + 0.46), deskR = OW(OM.chair.x - 0.22, 0.81, OM.chair.z + 0.46);
  MANAGER.place(cam, p, yaw, 'sit', o.expr || 'neutral', t, { seat: SEAT, k2cam: o.k2cam ?? 0.1, look3d: o.look ?? 0.4, still: true, ...(o.extra || {}) }); MANAGER.seat = OM.chairObj;
  if (o.phone) { const e = phoneAtEar(MANAGER); D.reach(MANAGER, { l: e.centre.clone().add(V(0, -0.02, 0)), r: deskL }, { grip: 0.6, pole: { l: [0.9, -1, -0.1] } }); phoneAtEar(MANAGER); }
  else D.reach(MANAGER, { l: deskR, r: deskL }, { grip: 0.3 }); };
const nod = (c, t, t0, n = 2, amp = 0.16) => { if (c.puppet.head) c.puppet.head.rotation.x += amp * Math.max(0, Math.sin(clamp((t - t0) / (0.42 * n)) * Math.PI * n)); };

// ---------------- key times ----------------
const T = { b0: 0, one0: wt(0, 'one', 0.31), phone0: wt(0, 'phone', 0.34), Premier0: wt(0, 'Premier', 0.53), sent0: wt(0, 'sent', 0.81), pitch0: wt(0, 'pitch', 0.95),
  b1: TB(1), richest1: wt(1, 'richest', 0.23), Clubs1: wt(1, 'Clubs', 0.52), millions1: wt(1, 'millions', 0.6), checking1: wt(1, 'checking', 0.67), every1: wt(1, 'every', 0.75), sign1: wt(1, 'sign', 0.93),
  b2: TB(2), November2: wt(2, 'November', 0.04), manager2: wt(2, 'manager', 0.22), short2: wt(2, 'short', 0.54), Then2: wt(2, 'Then', 0.73), phone2: wt(2, 'phone', 0.84), rings2: wt(2, 'rings', 0.9),
  b3: TB(3), says3: wt(3, 'says', 0.12), best3: wt(3, 'best', 0.35), He3: wt(3, 'He', 0.58), cousin3: wt(3, 'cousin', 0.68), Ali3: wt(3, 'Ali', 0.76), star3: wt(3, 'star', 0.94),
  b4: TB(4), Weah4: wt(4, 'Weah', 0.14), Nobody4: wt(4, 'Nobody', 0.24), knows4: wt(4, 'knows', 0.36), But4: wt(4, 'But', 0.68), believed4: wt(4, 'believed', 0.84),
  b5: TB(5), contract5: wt(5, 'contract', 0.39), without5: wt(5, 'without', 0.56), trial5: wt(5, 'trial', 0.88),
  b6: TB(6), Leeds6: wt(6, 'Leeds', 0.23), the6: wt(6, 'the', 0.3), injured6: wt(6, 'injured', 0.51), And6: wt(6, 'And', 0.66), on6: wt(6, 'on', 0.7), comes6: wt(6, 'comes', 0.75), Ali6: wt(6, 'Ali', 0.84), b7: TB(7) };
X.P059.T = T;
const MIN = 1.2, fit = (b) => { const r = b.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = Math.max(r[i], r[i - 1] + MIN); for (let i = r.length - 2; i > 0; i--) r[i] = Math.min(r[i], r[i + 1] - MIN); return r; };
const B0 = fit([0, T.one0 - 0.05, T.Premier0 - 0.05, T.sent0 - 0.05, T.b1]), B1 = fit([T.b1, T.richest1 - 0.05, T.Clubs1 - 0.05, T.every1 - 0.05, T.b2]), B2 = fit([T.b2, T.Then2 - 0.05, T.b3]);
const B3 = fit([T.b3, T.best3 - 0.3, T.He3 - 0.05, T.Ali3 - 0.05, T.b4]), B4 = fit([T.b4, T.Nobody4 - 0.05, T.But4 - 0.05, T.b5]), B5 = fit([T.b5, T.without5 - 0.05, T.b6]), B6 = fit([T.b6, T.the6 - 0.05, T.And6 - 0.05, T.b7]);
X.P059.bounds = { B0, B1, B2, B3, B4, B5, B6 };

// ================= BEAT 0: "This man couldn't really play football, but one phone call put him in the Premier League. And then they actually sent him onto the pitch."
// A1a (0 - 'one'): FRAME 1. He swings at the ball and misses it: the right boot sails over it as it rolls on toward the lens; arms out,
// he wobbles back and looks after it. Front three-quarter, an opponent in white behind, the main stand behind; the camera arcing round.
const DP = [18, 0, -14], DYAW = Math.PI / 2 - 0.35;   // he faces +x, a little toward -z... toward the camera side
const missK = (t) => clamp(0.42 + t / 0.62);
const hookBall = (t) => { const tt = t + 0.12, v0 = 3.4, a = 1.1, s = v0 * tt - 0.5 * a * tt * tt, dir = DYAW - 0.08; return { p: GW(DP[0] + 0.1 + Math.sin(dir) * s - 0.18 * Math.cos(dir), 0, DP[2] + Math.cos(dir) * s + 0.18 * Math.sin(dir)), s, dir }; };
{ const t0 = B0[0], t1 = B0[1], L = [DP[0] + 0.4, 1.0, DP[2]], P = [DP[0] + 4.3, 1.32, DP[2] - 1.0];
  const leedsRun = runner([DP[0] - 8.0, 0, DP[2] - 3.0], [DP[0] - 7.0, 0, DP[2] + 3.0], -0.6, 2.0);
  shot(t0, 'nov', raw(t0, (t) => arcC(GW, t, t0 - 0.3, t1 + 0.4, L, P, 0.8, 0.24, { fov: 38, dof: DOF.ms, dl: [0.3, 0.05, 0] }), 'ms'),
    (u, t) => { props0(); const k = missK(t), dazed = ease(0.55, 1.2, t);
      foot(DIA, t, 'miss', { p: GW(...DP), ry: DYAW, k, expr: [[0, 'focus'], [0.35, 'surprised'], [1.0, 'worried']], look: lerp(0.1, 0.55, dazed), k2cam: 0.0 });
      if (DIA.puppet.head) { DIA.puppet.head.rotation.y = 0; }
      const b = hookBall(t); ballAt(b.p, b.s, b.dir);
      foot(LEEDS[0], t, 'jog', { ...leedsRun, expr: [[0, 'focus'], [0.9, 'laugh']], look: 0.2 });
      foot(MATES[0], t, 'jog', { ...runner([DP[0] - 14, 0, DP[2] - 6], [DP[0] - 6, 0, DP[2] - 3], -0.4, 2.4), expr: 'focus', look: 0.1 }); },
    S_('stadium', { focusOn: DIA, dofType: 'ms', crowd: { cheer: 0.25, stand: 0 } })); }
// A1b ('one' - 'Premier'): the office desk phone rattles on 'phone' (UK double ring); a slow arc round it, the rainy window behind
{ const t0 = B0[1], t1 = B0[2], ph = OM.deskPhone;
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.2, t1 + 0.2, [ph.x, ph.y + 0.08, ph.z], [ph.x + 0.38, ph.y + 0.3, ph.z + 0.52], 1.5, 0.35, { fov: 40, dof: DOF.cu }), 'cu'),
    (u, t) => { props0(); PH.userData.ring(t - T.phone0, 1); },
    S_('office', { xf: true, dofType: 'cu' }));
  fx(T.phone0 + 0.02, 'impact', () => wp(OF, OM.deskPhone).add(V(0.05, 0.2, 0)), 0.1); fx(T.phone0 + 0.62, 'impact', () => wp(OF, OM.deskPhone).add(V(0.05, 0.2, 0)), 0.1); }
// A1c ('Premier' - 'sent'): high over the -z corner: the whole packed ground, a slow lateral crane; players small on the pitch
const fieldPlayers = (t, o = {}) => { // a few players spread over the pitch, jogging slowly (wides only)
  const spots = [[MATES[1], [-8, 0, 6], [-2, 0, 9]], [MATES[2], [-20, 0, -12], [-15, 0, -8]], [LEEDS[1], [5, 0, 2], [10, 0, -2]], [LEEDS[2], [14, 0, 14], [8, 0, 12]], [REF, [-2, 0, -4], [3, 0, -6]]];
  for (const [c, a, b] of spots) foot(c, t, 'jog', { ...runner(a, b, (o.t0 ?? 0) - 1, 1.9), expr: 'focus', look: 0 }); };
{ const t0 = B0[2], t1 = B0[3];
  shot(t0, 'nov', raw(t0, (t) => aim(GW, t, t0 - 0.2, t1 + 0.2, [50, 28, -27], [22, 24, -37], [-10, 0, 12], [-20, 0, 12], 36, 0), 'ws'),
    (u, t) => { props0(); fieldPlayers(t, { t0 }); ballAt(GW(lerp(6, 9, lin(t0, t1, t)), 0, lerp(1, -1, lin(t0, t1, t))), t * 3, 0); G.userData.score.set({ home: 0, away: 0 }); },
    S_('stadium', { xf: true, dofType: 'ws', crowd: { cheer: 0.55, stand: 0.1 } })); }
// A1d ('sent' - beat 1): the touchline: the fourth official holds the board up, 7 OFF / 33 ON lit, and he jogs past it onto the pitch,
// toward the lens; the camera on the pitch drifting back with him
const diaJogOn = (t, tStart, o = {}) => { const a = [GM.tunnel.x + 1.6, 0, 36.1], b = [a[0] + 5.2, 0, 29.6]; foot(DIA, t, 'jog', { ...runner(a, b, tStart, 2.6), expr: o.expr || [[0, 'focus'], [tStart + 0.8, 'happy']], look: o.look ?? 0.35, k2cam: 0.1 }); };
{ const t0 = B0[3], t1 = B0[4], f = GM.fourth;
  shot(t0, 'nov', raw(t0, (t) => aim(GW, t, t0 - 0.2, t1 + 0.2, [f.x + 3.4, 1.4, 30.0], [f.x + 6.4, 1.25, 28.2], [f.x + 0.4, 1.3, 34.4], [f.x + 2.2, 1.15, 33.0], 36, DOF.fs), 'fs'),
    (u, t) => { props0(); fourthAt(t, { lit: 1, look: 0.1 }); diaJogOn(t, t0 - 0.9); foot(STAR, t, 'limp', { ...runner([f.x + 4.2, 0, 33.6], [f.x + 1.0, 0, 36.6], t0 - 1.8, 0.9), expr: 'pain', look: 0 }); },
    S_('stadium', { xf: true, focusOn: DIA, dofType: 'fs', crowd: { cheer: 0.4, stand: 0 } })); }

// ================= BEAT 1: "The Premier League is the richest football league on Earth. Clubs spend millions checking every player they sign."
// A2a (beat 1 - 'richest'): the flyover: high over the home end, sweeping toward the pitch
{ const t0 = B1[0], t1 = B1[1];
  shot(t0, 'nov', raw(t0, (t) => aim(GW, t, t0 - 0.2, t1 + 0.2, [-108, 64, 50], [-88, 54, 38], [0, 0, 0], [6, 0, -2], 36, 0), 'ws'),
    (u, t) => { props0(); fieldPlayers(t, { t0 }); },
    S_('stadium', { xf: true, dofType: 'ws', crowd: { cheer: 0.45, stand: 0 } })); }
// A2b ('richest' - 'Clubs'): banknotes flutter down over the pitch in front of the main stand, the camera rising slowly through them
const noteRain = (cx, cy, cz, spread = 9, fall = 1.1) => (i, tt) => { const h = (n) => { const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); };
  const H = 9, y = cy + H - ((tt * fall * (0.7 + 0.6 * h(1)) + h(2) * H) % H); return [cx + (h(3) - 0.5) * spread + 0.4 * Math.sin(tt * 1.7 + i), y, cz + (h(4) - 0.5) * spread * 0.6 + 0.3 * Math.cos(tt * 1.3 + i * 2), 1]; };
{ const t0 = B1[1], t1 = B1[2];
  shot(t0, 'nov', raw(t0, (t) => aim(GW, t, t0 - 0.2, t1 + 0.2, [-4.4, 1.5, 21.6], [-2.0, 3.3, 23.0], [2, 4.0, 38], [4, 5.4, 38], 40, DOF.fs), 'fs'),
    (u, t) => { props0(); NOTES.visible = true; NOTES.position.copy(GW(0, 0, 0)); NOTES.userData.size = 1.9; NOTES.userData.set(t, 1, noteRain(-2.6, -1.2, 25.7, 2.8, 1.0)); },
    S_('stadium', { dofType: 'fs', crowd: { cheer: 0.7, stand: 0.3 } })); }
// A2c ('Clubs' - 'every'): the far touchline: two scouts with clipboards and stopwatches; a player sprints past between us and them
const SC0 = [GM.scout.x, 0, GM.scout.z], SC1 = [GM.scout.x + 1.25, 0, GM.scout.z - 0.15];
const scoutAt = (t, i, o = {}) => { const c = SCOUTS[i], p = GW(...(i ? SC1 : SC0)), yaw = o.yaw ?? (i ? -0.35 : 0.25);
  // clipboard in the left hand (sticky 'r'), stopwatch in the right (sticky 'l'), both in front of the chest
  const fw = V(Math.sin(yaw), 0, Math.cos(yaw)), lf = V(Math.cos(yaw), 0, -Math.sin(yaw)), up = o.click ?? 0;
  const clipW = p.clone().addScaledVector(fw, 0.32).addScaledVector(lf, 0.12).add(V(0, 1.12, 0)), watchW = p.clone().addScaledVector(fw, 0.3 + 0.08 * up).addScaledVector(lf, -0.2).add(V(0, 1.12 + 0.3 * up, 0));
  c.place(cam, p, yaw, 'idle', o.expr || 'focus', t, { k2cam: 0, look3d: o.look ?? 0.2, still: true, hr: loc(p, yaw, clipW), hl: loc(p, yaw, watchW), grip: 0.7 });
  const cw = CLIPS[i], ww = WATCHES[i]; cw.visible = ww.visible = true; cw.position.copy(c.handWorld('r')).addScaledVector(fw, 0.04); cw.rotation.set(-1.0, yaw, 0, 'YXZ'); ww.position.copy(c.handWorld('l')).addScaledVector(fw, 0.03); ww.rotation.set(0, yaw, 0); ww.lookAt(cam.position); };
{ const t0 = B1[2], t1 = B1[3];
  // a sprint at ~6 m/s: walkTo's own easing (eased: true, u = t, so people3d's pace estimate is the same in any frame order) over a long
  // span centred on the moment he passes the scouts (smoothstep's middle is near linear: speed 1.5 D / span)
  const tc = t0 + 0.25, spr = { a: GW(GM.scout.x - 24 + 2.0, 0, GM.scout.z + 3.3), b: GW(GM.scout.x + 24 + 2.0, 0, GM.scout.z + 3.5), t0: tc - 6, t1: tc + 6, eased: true };
  shot(t0, 'nov', raw(t0, (t) => aim(GW, t, t0 - 0.2, t1 + 0.2, [GM.scout.x + 3.6, 1.55, GM.scout.z + 5.2], [GM.scout.x + 2.6, 1.5, GM.scout.z + 4.7], [GM.scout.x + 0.3, 1.3, GM.scout.z], [GM.scout.x + 0.6, 1.3, GM.scout.z], 38, DOF.ms), 'ms'),
    (u, t) => { props0(); const ck = ease(T.checking1 - 0.1, T.checking1 + 0.15, t); scoutAt(t, 0, { click: ck, look: 0.15, expr: 'focus' }); scoutAt(t, 1, { look: 0.25, expr: 'sceptical' });
      foot(MATES[1], t, 'run', { ...spr, expr: 'grit', look: 0 }); },
    S_('stadium', { focusOn: SCOUTS[0], dofType: 'ms', crowd: { cheer: 0.2, stand: 0 } })); }
// A2d ('every' - beat 2): close on the second scout: a tick on the clipboard on 'player', a nod; the camera arcs in
{ const t0 = B1[3], t1 = B1[4], p = SC1;
  shot(t0, 'nov', raw(t0, (t) => arcC(GW, t, t0 - 0.2, t1 + 0.2, [p[0] + 0.05, 1.45, p[2] + 0.1], [p[0] + 0.9, 1.6, p[2] + 1.5], -0.45, 0.2, { fov: 40, dof: DOF.cu }), 'cu'),
    (u, t) => { props0(); scoutAt(t, 1, { look: 0.45, expr: [[0, 'focus'], [T.sign1 - 0.1, 'smug']], yaw: -0.25 }); nod(SCOUTS[1], t, T.sign1 - 0.25, 1, 0.14);
      const cw = CLIPS[1]; TICK.visible = t > T.sign1 - 0.2; TICK.position.copy(cw.localToWorld(V(0.05, 0.0, 0.012))); TICK.quaternion.copy(cw.quaternion); TICK.scale.setScalar(Math.max(0.001, pop(T.sign1 - 0.2, t, 0.2))); },
    S_('stadium', { focusOn: SCOUTS[1], dofType: 'cu', crowd: { cheer: 0.15, stand: 0 } })); }

// ================= BEAT 2: "One November, a manager at Southampton is short of strikers. Then his phone rings."
// A3a (beat 2 - 'Then', 1996): the training ground in the rain, the office window lit; a blur flight in through it to the manager at the
// tactics board, hand on his chin: one striker magnet, two empty dashed spots.
const atBoard = (t, o = {}) => { const p = wp(OF, OM.boardStand), yaw = o.yaw ?? Math.PI + 0.45;
  MANAGER.place(cam, p, yaw, o.pose || 'chin', o.expr || 'worried', t, { k2cam: 0, look3d: o.look ?? 0, still: true });
  if (MANAGER.puppet.head) MANAGER.puppet.head.rotation.y = o.head ?? -0.3; };
{ const t0 = B2[0], t1 = B2[1], O = OM.outside, WC = OM.windowC, Tf0 = clamp(T.manager2 - 0.35, t0 + 0.8, t1 - 1.6), Tf1 = Tf0 + 0.62;
  const hold0 = (t) => { const k = lin(t0 - 0.3, Tf0 + 0.3, t); return { p: OW(O.x + lerp(-0.4, -0.15, k), lerp(1.45, 1.6, k), lerp(O.z, O.z + 2.2, k)), l: OW(WC.x, WC.y - 0.05, WC.z), fov: 40, dof: 0 }; };
  const hold1 = (t) => { const k = lin(Tf1 - 0.3, t1 + 0.3, t); return { p: OW(lerp(-0.1, 0.55, k), lerp(1.56, 1.5, k), lerp(-1.7, -1.1, k)), l: OW(lerp(1.95, 1.85, k), 1.38, lerp(-0.15, 0.05, k)), fov: 42, dof: DOF.ms }; };
  const PATH = FLY.flightPath({ holds: [hold0, hold1], flights: [{ t0: Tf0, t1: Tf1, lift: 0.05, shape: 'arc', fov: 2, dip: 0.02 }] });
  shot(t0, 'in', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'ms'; return f; })(),
    (u, t) => { props0(); atBoard(t, { expr: [[0, 'worried'], [T.short2, 'sad']] }); },
    S_('office', { xf: true, fly: PATH, sunT: t0, dofType: 'ws', dofSeq: [[Tf1, 'ms']], focusOn: MANAGER })); }
// A3b ('Then' - beat 3): from the desk, on him at the board; the phone rattles (off frame, heard) and he spins toward it on 'rings', startled
{ const t0 = B2[1], t1 = B2[2], m = OM.boardStand;
  shot(t0, 'in', raw(t0, (t) => aim(OW, t, t0 - 0.2, t1 + 0.2, [0.05, 1.5, -0.75], [0.35, 1.5, -0.55], [m.x, 1.38, m.z], [m.x, 1.4, m.z], 40, DOF.ms), 'ms'),
    (u, t) => { props0(); PH.userData.ring(t - T.phone2, 1); const tn = ease(T.rings2 - 0.08, T.rings2 + 0.32, t);
      atBoard(t, { pose: tn > 0.3 ? 'idle' : 'chin', yaw: Math.PI + 0.45 + 0.6 * tn, head: lerp(-0.3, 0, tn), expr: [[0, 'sad'], [T.rings2, 'surprised']], look: 0.5 * tn }); },
    S_('office', { focusOn: MANAGER, dofType: 'ms' })); }

// ================= BEAT 3: "The caller says he's George Weah, the best player in the world. He says his cousin, Ali Dia, is a star."
// the caller in the box, the handset at his ear (his left), facing the phone on the box's -x wall
const callerIn = (t, o = {}) => { const p = wp(PB, PM.caller), yaw = -Math.PI / 2 + (o.turn ?? 0.35);
  CALLER.place(cam, p, yaw, 'idle', 'neutral', t, { k2cam: 0, look3d: 0, still: true });
  if (o.hung) { const hk = HS.localToWorld(V(0.11, 0, 0)); HS.userData.cradle(); CALLER.place(cam, p, yaw, 'idle', 'neutral', t, { k2cam: 0, look3d: 0, still: true, hr: loc(p, yaw, HS.getWorldPosition(V(0, 0, 0)).lerp(hk, 0.2)), grip: 0.7 }); CALLER.seat = PB.userData.box; return; }
  for (let i = 0; i < 2; i++) { const e = D.earAt(THREE, CALLER, 'l'), h = e.centre.clone(); HS.userData.hold(e.centre, e.q); CALLER.place(cam, p, yaw, 'idle', 'neutral', t, { k2cam: 0, look3d: 0, still: true, hr: loc(p, yaw, h), grip: 0.75 }); }
  const e = D.earAt(THREE, CALLER, 'l'); HS.userData.hold(e.centre, e.q); CALLER.seat = PB.userData.box; };
// A4a (beat 3 - 'best'): the box from across the wet pavement, rain, a slow push; inside, a dark figure on the phone
{ const t0 = B3[0], t1 = B3[1];
  shot(t0, 'in', raw(t0, (t) => aim(PW, t, t0 - 0.2, t1 + 0.2, [3.1, 1.3, 5.2], [1.5, 1.45, 3.1], [-0.1, 1.45, 0], [-0.25, 1.5, 0], 40, DOF.fs), 'fs'),
    (u, t) => { props0(); callerIn(t); },
    S_('pbox', { xf: true, dofType: 'fs', focusOn: CALLER })); }
// A4b ('best' - 'He'): closer, arcing round the box; the card "WORLD'S BEST PLAYER?" pops beside him on 'best'
{ const t0 = B3[1], t1 = B3[2];
  shot(t0, 'in', raw(t0, (t) => arcC(PW, t, t0 - 0.2, t1 + 0.2, [0.0, 1.75, 0], [1.9, 1.8, 2.7], -0.75, 0.22, { fov: 40, dof: DOF.ms }), 'ms'),
    (u, t) => { props0(); callerIn(t); CARD.visible = true; CARD.position.copy(PW(0.62, 2.0, 0.9)); CARD.lookAt(cam.position); CARD.userData.pop(pop(T.best3 - 0.05, t, 0.25)); },
    S_('pbox', { dofType: 'ms', focusOn: CALLER })); }
// A4c ('He' - 'Ali'): the manager at his desk, the receiver at his ear, eyebrows up; on 'cousin' a photo slides across the desk to him
const photoPath = (t) => { const k = ease(T.cousin3 - 0.1, T.cousin3 + 0.45, t), a = OW(OM.photo.x - 0.75, 0.792, OM.photo.z + 0.12), b = OW(OM.photo.x, 0.792, OM.photo.z); return { p: a.lerp(b, k), r: lerp(0.9, 0.12, k), k }; };
{ const t0 = B3[2], t1 = B3[3], C = OM.chair;
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.2, t1 + 0.2, [C.x, 1.12, C.z + 0.35], [C.x + 0.75, 1.32, C.z + 2.15], 0.3, 0.16, { fov: 42, dof: DOF.ms, dl: [0, -0.04, 0.12] }), 'ms'),
    (u, t) => { props0(); seatAt(t, { phone: true, expr: [[0, 'neutral'], [t0 + 0.15, 'surprised']], look: 0.5, k2cam: 0.2 }); const q = photoPath(t); PHOTO.visible = q.k > 0.001 || t > T.cousin3; PHOTO.position.copy(q.p); PHOTO.rotation.set(0, q.r, 0); },
    S_('office', { xf: true, focusOn: MANAGER, dofType: 'ms' })); }
// A4d ('Ali' - beat 4): insert from above: the photo on the desk ("A. DIA"); a gold star pops onto it on 'star'
{ const t0 = B3[3], t1 = B3[4], P0 = OM.photo;
  shot(t0, 'in', raw(t0, (t) => aim(OW, t, t0 - 0.2, t1 + 0.2, [P0.x + 0.1, 1.36, P0.z + 0.42], [P0.x + 0.05, 1.24, P0.z + 0.3], [P0.x, 0.79, P0.z - 0.02], [P0.x, 0.79, P0.z - 0.03], 34, DOF.insert), 'insert'),
    (u, t) => { props0(); seatAt(t, { phone: true, expr: 'surprised', look: 0.2 }); PHOTO.visible = true; PHOTO.position.copy(OW(P0.x, 0.792, P0.z)); PHOTO.rotation.set(0, 0.12, 0); PHOTO.userData.star(clamp((t - T.star3 + 0.05) / 0.3)); },
    S_('office', { dofType: 'insert' }));
  fx(T.star3 + 0.12, 'sparkle', () => PHOTO.localToWorld(V(0.065, 0.02, -0.085)), 0.35); }

// ================= BEAT 4: "It wasn't Weah. Nobody knows for sure who made the call. But the manager believed it."
// A5a (beat 4 - 'Nobody'): the caller puts the handset back on its hook (on 'wasn't'); the camera arcs from the side
{ const t0 = B4[0], t1 = B4[1], hang = T.b4 + 0.3;
  shot(t0, 'in', raw(t0, (t) => arcC(PW, t, t0 - 0.2, t1 + 0.2, [-0.1, 1.3, 0], [3.5, 1.45, 3.5], 0.62, 0.25, { fov: 40, dof: DOF.ms }), 'ms'),
    (u, t) => { props0(); const k = ease(hang - 0.2, hang + 0.35, t); if (k < 0.5) callerIn(t, { turn: 0.35 }); else callerIn(t, { hung: true, turn: lerp(0.35, 0.9, ease(hang + 0.2, t1, t)) }); },
    S_('pbox', { xf: true, dofType: 'ms', focusOn: CALLER })); }
// A5b ('Nobody' - 'But'): he walks away down the wet pavement into the dark, back to us; a "?" pops over him; the door swings shut
{ const t0 = B4[1], t1 = B4[2], a = wp(PB, PM.walkFrom), b = wp(PB, PM.walkTo), v = 1.35, wk = { a, b, t0: t0 - 0.35, t1: t0 - 0.35 + a.distanceTo(b) / v };
  const at = (t) => a.clone().lerp(b, clamp((t - wk.t0) / (wk.t1 - wk.t0)));
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0, t1, t), q = at(t); return { p: q.clone().add(V(lerp(2.6, 2.2, k), 1.0, lerp(1.9, 1.6, k))), l: q.clone().add(V(-0.4, 1.0, 0)), fov: 40, dof: DOF.fs }; }, 'fs'),
    (u, t) => { props0(); foot(CALLER, t, 'walk', { ...wk, ry: -Math.PI / 2, expr: 'neutral', look: 0 }); PB.userData.door.rotation.y = 1.1 * (1 - ease(t0, t0 + 0.9, t));
      QCARD.visible = true; QCARD.position.copy(CALLER.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.55, 0))); QCARD.lookAt(cam.position); QCARD.userData.pop(pop(T.knows4 - 0.1, t, 0.25)); },
    S_('pbox', { dofType: 'fs', focusOn: CALLER })); }
// A5c ('But' - beat 5): the manager puts the receiver down and nods twice on 'believed', convinced, a smile
{ const t0 = B4[2], t1 = B4[3], C = OM.chair;
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.2, t1 + 0.2, [C.x, 1.1, C.z + 0.3], [C.x - 0.85, 1.28, C.z + 2.05], -0.32, 0.16, { fov: 42, dof: DOF.ms }), 'ms'),
    (u, t) => { props0(); const down = ease(t0 + 0.05, t0 + 0.55, t); if (down < 0.5) seatAt(t, { phone: true, expr: 'neutral', look: 0.4 }); else seatAt(t, { expr: [[0, 'neutral'], [T.believed4 - 0.15, 'happy']], look: 0.55, k2cam: 0.25 });
      nod(MANAGER, t, T.believed4 - 0.1, 2, 0.17); PHOTO.visible = true; PHOTO.position.copy(OW(OM.photo.x, 0.792, OM.photo.z)); PHOTO.rotation.set(0, 0.12, 0); PHOTO.userData.star(1); },
    S_('office', { xf: true, focusOn: MANAGER, dofType: 'ms' })); }

// ================= BEAT 5: "So Dia gets a one month contract, without a proper trial."
// A6a (beat 5 - 'without'): the contract slides onto the desk in front of the new man; he signs it on 'contract'; the manager beams
const SIGN0 = (t) => ease(T.contract5 - 0.1, T.contract5 + 0.75, t);
// hips forward on the seat and a little higher: knees clear its front edge (qa contact, 28.9 s)
const visitorSit = (t, o = {}) => { const p = wp(OF, OM.visitor).add(V(0, 0, -0.05)), yaw = Math.PI; const ct = wp(OF, OM.contract);
  const sk = o.sign ?? 0, penTip = ct.clone().add(V(lerp(-0.068, 0.067, sk), 0.004 + 0.006 * Math.abs(Math.sin(sk * 40)), 0.11 - 0.012 * Math.sin(sk * 23)));
  DIA.place(cam, p, yaw, 'sit', o.expr || 'happy', t, { seat: 0.5, k2cam: 0.1, look3d: o.look ?? 0.3, still: true }); DIA.seat = OM.visitorObj;
  if (DIA.puppet.head) DIA.puppet.head.rotation.x = o.down ?? 0.25;
  D.reach(DIA, { l: penTip.clone().add(V(0.0, 0.1, 0.05)), r: ct.clone().add(V(-0.12, 0.03, 0.1)) }, { grip: 0.8 });
  PEN.visible = true; const hw = DIA.handWorld('l'); PEN.position.copy(penTip); PEN.up.set(0, 1, 0); PEN.lookAt(hw); PEN.rotateX(Math.PI / 2); };
{ const t0 = B5[0], t1 = B5[1], C = OM.chair, ct = OM.contract;
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.2, t1 + 0.2, [ct.x + 0.05, 1.0, ct.z + 0.5], [ct.x + 0.95, 1.48, ct.z - 0.8], 0.8, 0.26, { fov: 42, dof: DOF.ms }), 'ms'),
    (u, t) => { props0(); const sl = ease(t0, t0 + 0.45, t), sg = SIGN0(t); CONTRACT.visible = true; CONTRACT.position.copy(OW(ct.x - 0.5 * (1 - sl), 0.792, ct.z - 0.3 * (1 - sl))); CONTRACT.rotation.set(0, 0.0, 0); CONTRACT.userData.sign(sg);
      visitorSit(t, { sign: sg, expr: [[0, 'happy'], [T.contract5, 'focus'], [T.contract5 + 0.8, 'grin']], down: lerp(0.15, 0.4, ease(T.contract5 - 0.3, T.contract5, t)) * (1 - ease(T.contract5 + 0.8, T.contract5 + 1.1, t)) + 0.05, look: 0.35 });
      seatAt(t, { expr: 'happy', look: 0.15, k2cam: 0 }); if (MANAGER.puppet.head) MANAGER.puppet.head.rotation.y = 0.15; },
    S_('office', { focusOn: DIA, dofType: 'ms' })); }
// A6b ('without' - beat 6): out on the empty training pitch in the rain: a stopwatch on the bench, untouched; a low push in
{ const t0 = B5[1], t1 = B5[2], sw = OM.stopwatch;
  shot(t0, 'in', raw(t0, (t) => aim(OW, t, t0 - 0.2, t1 + 0.2, [sw.x - 0.2, 0.82, sw.z + 0.5], [sw.x - 0.12, 0.74, sw.z + 0.34], [sw.x, 0.48, sw.z], [sw.x, 0.48, sw.z], 38, DOF.cu), 'cu'),
    (u, t) => { props0(); },
    S_('office', { xf: true, dofType: 'cu' })); }

// ================= BEAT 6: "Days later, against Leeds, the team's best player gets injured. And on comes Ali Dia."
// A7a (beat 6 - 'the'): the match: the star (7) runs with the ball, two players in white chasing; tracking alongside, the stand behind
const SPD = 4.2, MP0 = [-14, 0, -6];
const starRun = (t, t0) => { const s = (t - t0) * SPD; return GW(MP0[0] + s, 0, MP0[2]); };
{ const t0 = B6[0], t1 = B6[1];
  const sr = runner(MP0, [MP0[0] + 40, 0, MP0[2]], t0, SPD), l1 = runner([MP0[0] - 3.2, 0, MP0[2] + 2.2], [MP0[0] + 36, 0, MP0[2] + 1.6], t0, SPD * 0.97), l2 = runner([MP0[0] - 6, 0, MP0[2] - 3], [MP0[0] + 34, 0, MP0[2] - 1.4], t0, SPD * 0.95);
  shot(t0, 'nov', raw(t0, (t) => { const k = lin(t0, t1, t), s = (t - t0) * SPD; return { p: GW(MP0[0] + s + lerp(2.6, 1.0, k), 1.8, MP0[2] + 5.2), l: GW(MP0[0] + s + 0.3, 0.95, MP0[2] - 0.6), fov: 38, dof: DOF.fs }; }, 'fs'),
    (u, t) => { props0(); foot(STAR, t, 'run', { ...sr, expr: 'grit', look: 0.1 }); foot(LEEDS[1], t, 'run', { ...l1, expr: 'grit', look: 0 }); foot(LEEDS[2], t, 'run', { ...l2, expr: 'focus', look: 0 });
      const sp = starRun(t, t0), dir = Math.PI / 2; ballAt(sp.clone().add(V(0.55 + 0.15 * Math.sin((t - t0) * 7.5), 0, 0.12)), (t - t0) * SPD, dir); G.userData.score.set({ home: 0, away: 0, min: 32 }); },
    S_('stadium', { xf: true, focusOn: STAR, dofType: 'fs', crowd: { cheer: 0.5, stand: 0.1 } })); }
// A7b ('the' - 'And'): closer, front three-quarter: he pulls up, limps two steps and goes down holding his leg on 'injured'; a white
// shirt runs on past; the camera keeps tracking, slowing with him
{ const t0 = B6[1], t1 = B6[2], tI = T.injured6, p0 = [MP0[0] + (t0 - B6[0]) * SPD, 0, MP0[2]];
  const xAt = (t) => { const s = t - t0, sv = tI - 0.55 - t0; return s < sv ? p0[0] + SPD * s : p0[0] + SPD * sv + SPD * 0.5 * Math.min(0.7, s - sv) * (1 - Math.min(0.7, s - sv) / 1.4) * 2; };
  const xEnd = xAt(t1 + 1), A0 = [p0[0], 0, p0[2]];
  shot(t0, 'nov', raw(t0, (t) => { const k = lin(t0, t1, t), x = xAt(t); return { p: GW(x + lerp(4.8, 3.6, k), 1.35, MP0[2] + lerp(1.6, 2.4, k)), l: GW(x + 0.4, lerp(1.0, 0.75, ease(tI - 0.3, tI + 0.4, t)), MP0[2]), fov: 38, dof: DOF.ms }; }, 'ms'),
    (u, t) => { props0(); const x = xAt(t), down = t > tI - 0.05;
      if (t < tI - 0.55) foot(STAR, t, 'run', { a: GW(...A0), b: GW(xEnd + 30, 0, MP0[2]), t0, t1: t0 + (xEnd + 30 - A0[0]) / SPD, expr: 'grit', look: 0.1 });
      else if (!down) foot(STAR, t, 'limp', { a: GW(x - 0.01, 0, MP0[2]), b: GW(x + 0.6, 0, MP0[2]), t0: t - 0.01, t1: t + 0.6, ry: Math.PI / 2, expr: 'pain', look: 0.2 });
      else foot(STAR, t, 'down', { p: GW(xAt(tI - 0.05), 0, MP0[2]), ry: Math.PI / 2 + 0.5, expr: 'pain', look: 0.35 });
      foot(LEEDS[1], t, 'run', { ...runner([p0[0] - 4, 0, MP0[2] + 2.4], [p0[0] + 30, 0, MP0[2] + 2.0], t0, SPD * 1.05), expr: 'focus', look: 0 });
      ballAt(GW(Math.min(x + 0.7, xAt(tI - 0.6) + 0.7) + Math.max(0, t - tI + 0.6) * 2.2, 0, MP0[2] + 0.3 + Math.max(0, t - tI + 0.6) * 0.4), (t - t0) * SPD, Math.PI / 2); G.userData.score.set({ home: 0, away: 0, min: 32 }); },
    S_('stadium', { focusOn: STAR, dofType: 'ms', crowd: (t) => ({ cheer: t > tI ? 0.05 : 0.4, stand: 0 }) })); }
// A7c ('And' - beat 7): the touchline: the board lights 7 OFF / 33 ON on 'on'; the new man jogs past it onto the pitch on 'comes'; the
// camera low on the pitch, tracking with him as he comes
{ const t0 = B6[2], t1 = B6[3], f = GM.fourth, tS = T.comes6 - 0.55;
  shot(t0, 'nov', raw(t0, (t) => aim(GW, t, t0 - 0.2, t1 + 0.2, [f.x + 2.3, 1.0, 30.7], [f.x + 4.7, 1.15, 29.1], [f.x + 0.2, 1.45, 34.6], [f.x + 1.8, 1.3, 33.2], 40, DOF.fs), 'fs'),
    (u, t) => { props0(); fourthAt(t, { lit: ease(T.on6 - 0.08, T.on6 + 0.05, t), raise: ease(t0 - 0.2, t0 + 0.4, t), look: 0.15 }); diaJogOn(t, tS, { expr: [[0, 'focus'], [T.Ali6, 'happy']], look: 0.4 }); },
    S_('stadium', { xf: true, focusOn: DIA, dofType: 'fs', crowd: { cheer: 0.35, stand: 0 } }));
  fx(T.on6 + 0.03, 'flash', () => BOARD.localToWorld(V(0, 0.62, 0.05)), 0.4); }

X.P059.helpers = { props0, raw, lin, arcC, loc, aim, pop, S_, GW, OW, PW, foot, runner, fourthAt, diaJogOn, seatAt, phoneAtEar, atBoard, callerIn, visitorSit, scoutAt, fieldPlayers, ballAt, noteRain, nod, wt };
}
