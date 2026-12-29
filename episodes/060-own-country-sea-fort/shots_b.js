// Ep 060 shots, beats 7-13 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order,
// every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t. Flat Ricks characters.
// [7]  B1a crossfade into the 1960s Essex courtroom, a short flight down onto the dock: Roy and Michael standing in it
//      B1b the judge at the bench reads the file and looks up over his glasses on 'shots'
// [8]  B2a the judge raps the gavel on 'threw', the file flies off the bench on 'out' (label CASE THROWN OUT)
//      B2b Roy and Michael turn to each other in the dock and shake hands, grinning
//      B2c the map: a UK LAW arrow pushes out from the coast and stops dead at the dashed line on 'reach'; the fort beyond
// [9]  B3a the map wide (the coast, towns, the fort pulsing)   B3b the 3-MILE line draws out on 'stretched' / 'three miles'
//      B3c a glide to the fort: the red 7 MILES arrow grows from the coast on 'sat' .. 'seven'
// [10] B4a the yellow 12-MILE line sweeps out past the fort on 'stretched' .. 'twelve'
//      B4b crossfade: the fort today, rusty, a helipad on the deck, the flag still flying, a rising arc
// [11] B5a crossfade: a kid kneels on a treehouse platform hammering on 'building'
//      B5b the parents behind their fence, arms folded, glaring   B5c the kid holds up MY RULES on 'rules', points at the fence
// [12] B6a crossfade + flight into a modern kitchen: a woman at a laptop, a floating shop card, she clicks BUY on 'buy'
//      B6b the printer prints LORD OF SEALAND on 'lord'   B6c she holds it up; a paper crown drops onto her head on 'country'
// [13] B7 Roy on the fort deck at sunset by the flag turns to the lens on 'Genius', a slow arc held to the end
// Sets and props: prototypes/ricks-look/sealand1967b.js (mine). The fort, flag, Roy and Michael are agent A's (X.P060 from
// shots_a.js / sealand1967.js) when READY; stand-ins from sealand1967b.js until then.
import * as SB from '../../prototypes/ricks-look/sealand1967b.js';
import * as SL from '../../prototypes/ricks-look/sealand1967.js';
import * as PB from '../../prototypes/ricks-look/pepsi1996b.js';
import * as A from '../../prototypes/ricks-look/assets.js';
import * as FLY from '../../prototypes/ricks-look/flights.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, fx, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P060 = X.P060 || {};
const NB = X.TL.beats.length;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
// a camera point from a look point, distance, yaw (deg, 0 = from +z) and elevation (deg)
const orbit = (L, d, yaw, el) => [L[0] + d * Math.sin(yaw * Math.PI / 180) * Math.cos(el * Math.PI / 180), L[1] + d * Math.sin(el * Math.PI / 180), L[2] + d * Math.cos(yaw * Math.PI / 180) * Math.cos(el * Math.PI / 180)];
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, arc: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const lastShot = () => X.S[X.S.length - 1];
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); if (c.setTalk) c.setTalk(null); };
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
X.INSIDE = X.INSIDE || [];
{ const d = Object.getOwnPropertyDescriptor(window, 'QA'); if (!d || d.configurable) { let qa = window.QA; Object.defineProperty(window, 'QA', { configurable: true, get: () => qa, set: (v) => { qa = v; if (v && !v.inside) v.inside = () => X.INSIDE.flatMap(f => f()); } }); } }

// ---------------- sets ----------------
const COURT = X.addSet('b_court', SB.court67(THREE)), CM = COURT.userData.marks, CW = (x, y, z) => wp(COURT, V(x, y, z));
const MAP = X.addSet('b_map', SB.mapSet(THREE)), MM = MAP.userData.marks, MW = (x, y, z) => wp(MAP, V(x, y, z));
const GARD = X.addSet('b_garden', await SB.garden(THREE, A)), GM = GARD.userData.marks, GW = (x, y, z) => wp(GARD, V(x, y, z));
const ROOM = X.addSet('b_room', await SB.room60(THREE, A)), RM = ROOM.userData.marks, RW = (x, y, z) => wp(ROOM, V(x, y, z));
// the fort: agent A's seaFort (registered by shots_a.js; found by kind), else my own instance of A's export
let FPLACE = (Object.entries(X.SETS).find(([, g]) => g.userData && g.userData.kind === 'seaFort') || [])[0];
if (!FPLACE) { FPLACE = 'b_fort'; const g = await SL.seaFort(THREE); X.addSet(FPLACE, g); }
const FORT = X.SETS[FPLACE], FMK = FORT.userData.marks, FW = (x, y, z) => wp(FORT, V(x, y, z)); FORT.userData.cam = cam;
const DECK = FMK.deck.clone(), POLE = FMK.pole.clone(), RSPOT = FMK.roy.clone(), HPAD = DECK.clone().add(V(-3.5, 0, 1.5));
// my sets' every-frame update: the map graphic and the kitchen screen are set by the shots (pure), nothing to tick here

// ---------------- cast ----------------
const mk = (spec) => X.addCast(X.makeSticky(THREE, spec));
const JUDGE = mk(SB.judgeSpec()), BAR = [mk(SB.barristerSpec(0)), mk(SB.barristerSpec(1))], CLERK = mk(SB.clerkSpec()), USHER = mk(SB.usherSpec());
const KID = mk(SB.kidSpec()), MUM = mk(SB.mumSpec()), DAD = mk(SB.dadSpec()), BUYER = mk(SB.buyerSpec());
KID.root.scale.setScalar(0.72);
Object.entries({ judge: JUDGE, bar0: BAR[0], bar1: BAR[1], clerk: CLERK, usher: USHER, kid: KID, mum: MUM, dad: DAD, buyer: BUYER }).forEach(([n, c]) => (c.qaName = c.qaName || n));
const PA = X.P060, pick = (...ks) => { for (const k of ks) { if (PA[k]) return PA[k]; if (PA.cast && PA.cast[k]) return PA.cast[k]; } return null; };
const ROY = pick('ROY', 'roy', 'Roy') || mk(SL.roySpec()), MICH = pick('MICHAEL', 'michael', 'MICH', 'Michael') || mk(SL.michaelSpec()); ROY.qaName = ROY.qaName || 'roy'; MICH.qaName = MICH.qaName || 'michael';

// ---------------- props ----------------
const GAV = P_(PB.gavel(THREE)), BLOCK = P_(PB.block(THREE)), FILE = P_(SB.file(THREE)), SIGN = P_(SB.sign(THREE)), HAM = P_(SB.hammer(THREE)), PLANK = P_((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.12), SB.MATS(THREE).plank); m.castShadow = true; g.add(m); return g; })());
const CERT = P_(SB.certificate(THREE)), SHOP = P_(SB.shopCard(THREE)), HELI = P_(SB.helipad(THREE));
const CROWN = SB.crown(THREE); BUYER.head.add(CROWN); CROWN.position.set(0, 0.27 * 0.78 + 0.04, -0.01); CROWN.visible = false;
const QM = P_(PB.qPop(THREE, '?', { h: 0.42 }));

// ---------------- helpers ----------------
// reach: pose c, then move one hand onto a world point (three corrections of the hand target in the figure's own frame)
const reach = (c, args, side, target, base) => { const [p, ry, pose, ex, t, o = {}] = args; let h = base.slice(); const key = side === 'r' ? 'hr' : 'hl';
  for (let i = 0; i < 3; i++) { c.place(cam, p, ry, pose, ex, t, { ...o, [key]: h }); const w = c.handWorld(side), e = target.clone().sub(w), y = c.root.rotation.y, lx = e.x * Math.cos(y) - e.z * Math.sin(y), lz = e.x * Math.sin(y) + e.z * Math.cos(y);
    h = [h[0] + lx / 0.8 / c.root.scale.x, h[1] + e.y / c.root.scale.y, h[2] + lz / 0.55 / c.root.scale.z]; }
  c.place(cam, p, ry, pose, ex, t, { ...o, [key]: h }); return h; };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const lensAt = (px, py, d = 1.6) => { const f = cam.getWorldDirection(V(0, 0, 0)), up = V(0, 1, 0).applyQuaternion(cam.quaternion), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), hh = d * Math.tan(cam.fov * Math.PI / 360), hw = hh * X.W / X.H;
  return cam.position.clone().addScaledVector(f, d).addScaledVector(up, hh * (1 - 2 * py / X.H)).addScaledVector(rt, hw * (2 * px / X.W - 1)); };
const mapSet = (q) => MAP.userData.set(q);

// ================================================================ [7] "Back on land, father and son were taken to court for the shots."
const T7 = TB(7), Tland = wt(7, 'land', 0.12), Tfather = wt(7, 'father', 0.2), Ttaken = wt(7, 'taken', 0.52), Tcourt = wt(7, 'court', 0.7), Tshots = wt(7, 'shots', 0.88), T8 = TB(8);
const DK0 = CM.dock[0], DK1 = CM.dock[1], JP = CM.judge;
const dockPair = (t, o = {}) => {   // Roy and Michael in the dock: Michael glances about, Roy stands firm
  P0(ROY); ROY.place(cam, CW(DK0.x, DK0.y, DK0.z), Math.PI - 0.15, o.royPose || 'idle', o.royEx || [[0, 'sceptical'], [Ttaken, 'smug']], t, { hl: o.royHl, hr: o.royHr });
  P0(MICH); MICH.place(cam, CW(DK1.x, DK1.y, DK1.z), Math.PI + 0.2 + 0.25 * Math.sin(t * 1.3), o.michPose || 'idle', o.michEx || [[0, 'worried'], [Tcourt, 'surprised']], t, {});
  P0(USHER); USHER.place(cam, CW(CM.usher.x, 0, CM.usher.z), -Math.PI / 2 - 0.4, 'attention', 'neutral', t, { calm: true }); };
// B1a: crossfade in high over the counsel desks, a short flight down to the dock
const Tf0 = T7 + 0.35, Tf1 = Math.min(Tf0 + 0.55, Tfather - 0.05);
{ const LA = [1.2, 1.5, 2.4], LB = [1.85, 1.78, 2.55];
  const camA = (t) => { const c = arcC(CW, t, T7 - 0.2, Tf1 + 0.3, LA, orbit(LA, 6.2, 196, 26), 0.12, 0.1); return { p: c.p, l: c.l, fov: 44 }; };
  const camB = (t) => { const c = arcC(CW, t, Tf1 - 0.3, Ttaken + 0.2, LB, orbit(LB, 4.4, 200, 4), -0.36, 0.26); return { p: c.p, l: c.l, fov: 40 }; };
  const PATH = FLY.flightPath({ holds: [camA, camB], flights: [{ t0: Tf0, t1: Tf1, lift: 0.4, shape: 'arc' }] });
  shot(T7 - 0.05, 'in', camT(T7 - 0.05, (t) => PATH.camAt(t)), (u, t) => { dockPair(t);
      P0(BAR[0]); BAR[0].place(cam, CW(CM.bar[0].x, 0, CM.bar[0].z), 0.5, 'idle', 'sceptical', t, { calm: true }); P0(CLERK); CLERK.place(cam, CW(CM.clerk.x, 0, CM.clerk.z), Math.PI * 0.95, 'hold', 'neutral', t, {}); },
    O({ place: 'b_court', xf: true, fly: PATH, focusOn: ROY })); }
// B1b: the judge at the bench reads the file, looks up on 'shots'
const judgeSit = (t, ex, o = {}) => { P0(JUDGE); const p = CW(JP.x, JP.y, JP.z); if (o.target) return reach(JUDGE, [p, 0, 'sit', ex, t, { seat: CM.seat, edge: 0.2, still: true, hl: o.hl }], 'r', o.target, o.hr || [0.28, 1.0, 0.36]); JUDGE.place(cam, p, 0, 'sit', ex, t, { seat: CM.seat, edge: 0.2, hl: o.hl, hr: o.hr, still: !!(o.hl || o.hr) }); };
const BT = CM.benchTop, BZ = CM.benchZ;
const GA = CM.gavelAt, blockOn = () => { showAt(BLOCK, CW(GA.x, BT, GA.z)); };
{ const t0 = Ttaken - 0.05, L = [0.05, 2.0, -3.45];
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, T8 + 0.2, L, orbit(L, 2.6, 14, 4), 0.32, 0.22, { dl: [0, 0.05, 0] }), 'ms'),
    (u, t) => { const up = smooth(Tshots - 0.15, Tshots + 0.15, t), fp = CW(0.0, BT + 0.06 + 0.05 * (1 - up), -3.2);
      judgeSit(t, [[0, 'focus'], [Tshots, 'sceptical']], { hl: [-0.2, 0.9 + 0.06 * (1 - up), 0.4], hr: [0.2, 0.9 + 0.06 * (1 - up), 0.4] }); JUDGE.head.rotation.x = 0.18 * (1 - up);
      showAt(FILE, fp, -0.45 * (1 - up) - 0.05, 0, 0); FILE.userData.fan(0.25 * (1 - up), t); blockOn(); showAt(GAV, CW(GA.x + 0.2, BT + 0.045, GA.z + 0.08), 0, 0.5, 0); },
    O({ place: 'b_court', focusOn: JUDGE })); }

// ================================================================ [8] "But the judge threw the case out. The fort was outside British waters, so British law didn't reach it."
const Tthrew = wt(8, 'threw', 0.14), Tout = wt(8, 'out', 0.28), TThe = wt(8, 'The', 0.36, 3), Toutside = wt(8, 'outside', 0.47), Tso = wt(8, 'so', 0.7), Tlaw = wt(8, 'law', 0.82), Treach = wt(8, 'reach', 0.9), T9 = TB(9);
// B2a: gavel raised, rapped on 'threw'; the file swept off the bench on 'out', pages fanning as it falls
{ const t0 = T8 - 0.05, L = [0.1, 1.98, -3.4], hit = Tthrew;
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, TThe + 0.2, L, orbit(L, 3.0, -10, 6), -0.5, 0.36, { dl: [0, 0.04, 0] }), 'ms'),
    (u, t) => { blockOn(); const raise = smooth(t0, hit - 0.25, t), down = t < hit - 0.12 ? 0 : t < hit ? smooth(hit - 0.12, hit, t) : 1 - 0.8 * smooth(hit + 0.12, hit + 0.45, t), h = 0.06 + 0.42 * raise * (1 - down);
      const gp = CW(GA.x, BT + 0.06 + h, GA.z); showAt(GAV, gp, 0, 0.4, 0.5 * raise * (1 - down)); const grip = GAV.localToWorld(V(0, 0, -0.2));
      const sw = smooth(Tout - 0.25, Tout, t), hl = [lerp(-0.2, 0.15, sw), 0.98, lerp(0.34, 0.5, sw)];
      judgeSit(t, [[0, 'sceptical'], [hit - 0.15, 'angry'], [Tout + 0.2, 'smug']], { target: grip, hl });
      // the file: on the bench, swept off on 'out', tumbling down to the well
      const fk = clamp((t - Tout) / 0.75), fl = CW(lerp(-0.25, -1.2, fk), BT + 0.05 + 0.5 * Math.sin(Math.PI * Math.min(1, fk * 1.3)) * (1 - fk) - (BT - 0.02) * fk * fk, lerp(-3.2, -2.0, fk));
      showAt(FILE, fl, -Math.PI * 1.6 * fk, 0.7 * fk, 0.9 * fk); FILE.userData.fan(Math.min(1, fk * 2.2) * (1 - 0.4 * fk), t); },
    O({ place: 'b_court', focusOn: JUDGE }));
  fx(hit, 'impact', () => CW(GA.x, BT + 0.06, GA.z), 0.5); fx(Tout + 0.05, 'dust', () => CW(-0.4, BT + 0.1, BZ + 0.2), 0.4); }
// B2b: in the dock, Roy and Michael turn to each other and shake hands on 'outside'
{ const t0 = TThe - 0.05, L = [1.82, 1.74, 2.5], meet = CW(1.82, 1.66, 2.28);
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, Tso + 0.2, L, orbit(L, 4.0, 186, 3), 0.6, 0.32), 'ms'),
    (u, t) => { const tw = smooth(t0 + 0.05, Toutside - 0.15, t), sh = t > Toutside - 0.1 ? 0.05 * Math.sin((t - Toutside) * 12) * Math.exp(-(t - Toutside) * 1.5) : 0, m = meet.clone().add(V(0, sh, 0)), k = smooth(Toutside - 0.35, Toutside, t);
      const ry0 = CW(DK0.x, DK0.y, DK0.z), ry1 = CW(DK1.x, DK1.y, DK1.z), R0 = lerp(Math.PI - 0.15, Math.PI * 0.62, tw), R1 = lerp(Math.PI + 0.2, Math.PI * 1.38, tw);
      P0(ROY); const rest0 = CW(DK0.x + 0.22, DK0.y + 1.0, DK0.z - 0.2), rest1 = CW(DK1.x - 0.22, DK1.y + 1.0, DK1.z - 0.2);
      if (k > 0.01) reach(ROY, [ry0, R0, 'idle', [[0, 'smug'], [Toutside, 'laugh']], t, { still: true }], 'r', rest0.clone().lerp(m, k), [0.25, 1.0, 0.25]); else ROY.place(cam, ry0, R0, 'idle', [[0, 'smug'], [Toutside, 'laugh']], t, {});
      P0(MICH); if (k > 0.01) reach(MICH, [ry1, R1, 'idle', [[0, 'surprised'], [Toutside, 'grin']], t, { still: true }], 'l', rest1.clone().lerp(m, k), [-0.25, 1.0, 0.25]); else MICH.place(cam, ry1, R1, 'idle', [[0, 'surprised'], [Toutside, 'grin']], t, {});
      P0(USHER); USHER.place(cam, CW(CM.usher.x, 0, CM.usher.z), -Math.PI / 2 - 0.4, 'attention', [[0, 'neutral'], [Toutside + 0.2, 'sceptical']], t, { calm: true }); },
    O({ place: 'b_court', focusOn: ROY })); }
// B2c: the map. UK LAW pushes out from the coast and stops dead at the 3-mile line on 'reach'; the fort sits beyond it
{ const t0 = Tso - 0.05, L = [0.7, 0, -1.3];
  shot(t0, 'in', camT(t0, (t) => arcC(MW, t, t0 - 0.2, T9 + 0.2, L, orbit(L, 14.5, 8, 58), 0.3, 0.16, { fov: 40 }), 'ws'),
    (u, t) => { const go = smooth(Tlaw - 0.2, Treach + 0.02, t), bump = clamp((t - Treach) / 0.35);
      mapSet({ t, k3: 1, lab3: 0, d: 3, band: 0.6, law: go, bump: t > Treach ? bump : 0, pulse: 1, bw: 0 }); },
    O({ place: 'b_map', xf: true, focusOn: null, dofType: 'ws' })); }

// ================================================================ [9] "You see, back then, a country's waters only stretched three miles out to sea. The fort sat at about seven."
const Tonly = wt(9, 'only', 0.35), Tstr = wt(9, 'stretched', 0.42), Tthree = wt(9, 'three', 0.5), TThe9 = wt(9, 'The', 0.73), Tsat = wt(9, 'sat', 0.79), Tseven = wt(9, 'seven', 0.92), T10 = TB(10);
{ const t0 = T9 - 0.05, L = [0, 0, -1.0];
  shot(t0, 'in', camT(t0, (t) => arcC(MW, t, t0 - 0.2, Tonly + 0.2, L, orbit(L, 15.5, -10, 52), -0.32, 0.18, { fov: 40 }), 'ws'),
    (u, t) => { mapSet({ t, k3: 0, d: 0, band: 0, pulse: 1 }); }, O({ place: 'b_map', focusOn: null, dofType: 'ws' })); }
{ const t0 = Tonly - 0.05, L = [1.2, 0, 0.2];
  shot(t0, 'in', camT(t0, (t) => arcC(MW, t, t0 - 0.2, TThe9 + 0.2, L, orbit(L, 11.5, 12, 50), 0.3, 0.2, { fov: 40 }), 'ws'),
    (u, t) => { const kd = smooth(Tstr - 0.05, Tthree + 0.1, t); mapSet({ t, k3: kd, d: 3 * kd, band: kd, lab3: pop(Tthree, t), pulse: 0.6, bw: pop(Tthree + 0.35, t) }); },
    O({ place: 'b_map', focusOn: null, dofType: 'ws' })); }
{ const t0 = TThe9 - 0.05, L = [1.4, 0, -1.6];
  shot(t0, 'in', camT(t0, (t) => arcC(MW, t, t0 - 0.2, T10 + 0.2, L, orbit(L, 10.5, -6, 46), -0.34, 0.24, { fov: 40, dl: [0, 0, -0.6] }), 'ws'),
    (u, t) => { const ka = smooth(Tsat - 0.1, Tseven + 0.05, t); mapSet({ t, k3: 1, d: 3, band: 1, lab3: 1 - smooth(Tsat - 0.3, Tsat, t), arrow: ka, lab7: pop(Tseven, t), pulse: 1 }); },
    O({ place: 'b_map', focusOn: null, dofType: 'ws' }));
  fx(Tseven, 'sparkle', () => MW(MM.fort.x, 1.0, MM.fort.z), 0.9); }

// ================================================================ [10] "Britain later stretched its waters to twelve miles. But Sealand was still there, and it still is."
const Tstr10 = wt(10, 'stretched', 0.15), Ttw = wt(10, 'twelve', 0.36), TBut = wt(10, 'But', 0.5), Tstill = wt(10, 'still', 0.68), Tand10 = wt(10, 'and', 0.8), T11 = TB(11);
{ const t0 = T10 - 0.05, L = [1.0, 0, -2.6];
  shot(t0, 'in', camT(t0, (t) => arcC(MW, t, t0 - 0.2, TBut + 0.2, L, orbit(L, 15.5, 10, 55), 0.3, -0.16, { fov: 40 }), 'ws'),
    (u, t) => { const s = smooth(Tstr10 - 0.05, Ttw + 0.12, t), d = lerp(3, 12, s); mapSet({ t, k3: 1, d, band: 1, d12: s > 0.01 ? d : 0, k12: 1.7 * pop(Ttw + 0.05, t), lab3: 1.6 * (1 - s), arrow: 1, lab7: 0, pulse: 1 }); },
    O({ place: 'b_map', focusOn: null, dofType: 'ws' })); }
// B4b: the fort today: rusty, a helipad on the deck, the flag still flying; a rising arc, a push on 'still'
{ const t0 = TBut - 0.05, L = [POLE.x, DECK.y - 3, POLE.z], P = orbit(L, 46, 25, 16);
  shot(t0, 'sea', camT(t0, (t) => arcC(FW, t, t0 - 0.2, T11 + 0.2, L, P, 0.45, 0.3, { rise: 6, fov: 40 }), 'ws'),
    (u, t) => { showAt(HELI, FW(HPAD.x, HPAD.y + 0.03, HPAD.z), 0, 0.3, 0); if (FORT.userData.flag) FORT.userData.flag.root.visible = true; },
    O({ place: FPLACE, xf: true, focusOn: null, dofType: 'ws' })); }

// ================================================================ [11] "It's like building a treehouse just past your parents' fence, and telling them their rules stop at the fence."
const Tbuild = wt(11, 'building', 0.08), Ttree = wt(11, 'treehouse', 0.2), Tparents = wt(11, 'parents', 0.39), Tfence = wt(11, 'fence', 0.47), Ttell = wt(11, 'telling', 0.58), Ttheir = wt(11, 'their', 0.67), Trules = wt(11, 'rules', 0.72), Tstop = wt(11, 'stop', 0.8), Tfence2 = wt(11, 'fence', 0.93, 2), T12 = TB(12);
const KP = GW(GM.kid.x, GM.kid.y, GM.kid.z), MP = GW(GM.mum.x, 0, GM.mum.z), DP = GW(GM.dad.x, 0, GM.dad.z);
const fold = { hl: [0.14, 1.2, 0.26], hr: [-0.14, 1.17, 0.27] };
const parents = (t, ex, o = {}) => { P0(MUM); MUM.place(cam, MP, o.ry ?? Math.PI + 0.15, 'idle', ex, t, { ...fold, still: true }); MUM.body.rotation.z = 0.04 * Math.sin(t * 1.7); MUM.head.rotation.z = 0.05 * Math.sin(t * 2.1 + 1);
  P0(DAD); if (o.tap) DAD.place(cam, DP, o.ry ?? Math.PI - 0.15, 'point', ex, t, { hr: [0.3, 1.18 + 0.05 * Math.abs(Math.sin(t * 9)), 0.42] }); else DAD.place(cam, DP, o.ry ?? Math.PI - 0.15, 'idle', ex, t, { ...fold, still: true }); DAD.body.rotation.z = -0.035 * Math.sin(t * 1.5 + 2); };
// B5a: on the treehouse platform the kid nails a board to the corner post: hammer hits on 'building' / 'treehouse'
const HITS = [Tbuild, Tbuild + 0.3, Ttree, Ttree + 0.28, Ttree + 0.56].filter(h => h < Tparents - 0.15);
{ const t0 = T11 - 0.05, PST = GW(GM.post.x, GM.post.y, GM.post.z), BD = PST.clone().add(V(-0.12, 0.78, 0.09)), L = [GM.kid.x + 0.2, GM.plat + 0.85, GM.kid.z];
  shot(t0, 'day', camT(t0, (t) => arcC(GW, t, t0 - 0.2, Tparents + 0.2, L, orbit(L, 3.3, 22, 8), 0.34, 0.22), 'ms'),
    (u, t) => { let sw = 1; for (const h of HITS) { const d = t - h; if (d > -0.2 && d < 0.14) sw = Math.min(sw, d < 0 ? (-d) / 0.2 : d / 0.14); }
      showAt(PLANK, BD, Math.PI / 2, 0, 0.06); const nail = BD.clone().add(V(0.16, 0, 0.05)), hand = nail.clone().add(V(0.02, 0.06 + 0.3 * sw, 0.12 + 0.1 * sw));
      P0(KID); const hl0 = [-0.1, 1.2, 0.4]; reach(KID, [KP, 0.75, 'idle', [[0, 'focus'], [Ttree + 0.1, 'grin']], t, { still: true, hl: hl0 }], 'r', hand, [0.3, 1.3, 0.4]);
      const hw = KID.handWorld('r'); showAt(HAM, hw.clone().add(V(0, 0.06, 0)), 0, 0.75, -1.3 * sw + 0.15); KID.body.rotation.x = 0.04 * (1 - sw); },
    O({ place: 'b_garden', xf: true, focusOn: KID }));
  HITS.forEach(h => fx(h, 'impact', () => BD.clone().add(V(0.16, 0.02, 0.08)), 0.25)); }
// B5b: over the fence: the parents, arms folded, glaring at it; Dad raps the fence top on 'fence'
{ const t0 = Tparents - 0.05, L = [0.3, 1.5, 0.78];
  shot(t0, 'day', camT(t0, (t) => arcC(GW, t, t0 - 0.2, Ttheir + 0.2, L, orbit(L, 3.1, 222, 3), 0.78, 0.34), 'ms'),
    (u, t) => { parents(t, [[0, 'sceptical'], [Tfence, 'angry']], { tap: t > Tfence - 0.15 && t < Tfence + 0.55 }); },
    O({ place: 'b_garden', focusOn: MUM })); }
// B5c: the parents' view, low behind their own fence: the kid holds up MY RULES on 'rules', points down at the fence on 'stop'
{ const t0 = Ttheir - 0.05, L = [0.75, 3.05, -1.5];
  shot(t0, 'day', camT(t0, (t) => arcC(GW, t, t0 - 0.2, T12 + 0.2, L, orbit(L, 4.4, 12, -12), -0.52, 0.24, { fov: 44 }), 'ms'),
    (u, t) => { const up = smooth(Trules - 0.3, Trules, t), pt = smooth(Tstop - 0.15, Tstop + 0.05, t);
      P0(KID); const sp = KP.clone().add(V(-0.3, 0, 0.05)); KID.place(cam, sp, 0.1, 'idle', [[0, 'smug'], [Trules, 'laugh']], t, { still: true, hl: [-0.2, lerp(1.0, 2.1, up), 0.3], hr: pt > 0 ? [0.4, lerp(2.0, 1.1, pt), 0.48] : [0.2, lerp(1.0, 2.1, up), 0.3] });
      const a = KID.handWorld('l'), b = pt > 0 ? a.clone().add(V(-0.25 * KID.root.scale.x, 0, 0)) : KID.handWorld('r'), c = a.clone().lerp(b, 0.5).add(V(0, 0.12, 0.04));
      showAt(SIGN, c, 0, KID.root.rotation.y, 0.05 * Math.sin(t * 5) - (pt > 0 ? 0.12 : 0), 0.9); SIGN.visible = up > 0.02; SIGN.scale.setScalar(0.9 * Math.max(0.01, up));
      },
    O({ place: 'b_garden', focusOn: KID })); }

// ================================================================ [12] "Today you can buy a Sealand title online, and become a lord or lady of a country nobody recognises."
const Tbuy = wt(12, 'buy', 0.13), Tonline = wt(12, 'online', 0.29), Tand12 = wt(12, 'and', 0.37), Tlord = wt(12, 'lord', 0.5), Tof = wt(12, 'of', 0.61), Tcountry = wt(12, 'country', 0.69), Tnobody = wt(12, 'nobody', 0.76), T13 = TB(13);
const BP = RW(RM.buyer.x, 0, RM.buyer.z), TOP = RM.top;
// B6a: crossfade + flight down from the window side to the island: the shop card floats by her, she clicks BUY on 'buy'
const Tg0 = T12 + 0.08, Tg1 = Math.min(Tg0 + 0.5, Tbuy - 0.3);
{ const LA = [-0.2, 1.1, -0.2], LB = [0.05, 1.28, -0.35];
  const camA = (t) => { const c = arcC(RW, t, T12 - 0.2, Tg1 + 0.3, LA, [-2.8, 2.6, 5.0], 0.1, 0.08); return { p: c.p, l: c.l, fov: 42 }; };
  const camB = (t) => { const c = arcC(RW, t, Tg1 - 0.3, Tand12 + 0.2, LB, orbit(LB, 3.4, -24, 6), 0.3, 0.2); return { p: c.p, l: c.l, fov: 40 }; };
  const PATH = FLY.flightPath({ holds: [camA, camB], flights: [{ t0: Tg0, t1: Tg1, lift: 0.3, shape: 'arc' }] });
  shot(T12 - 0.05, 'in', camT(T12 - 0.05, (t) => PATH.camAt(t)), (u, t) => { const cur = smooth(Tg1, Tbuy - 0.05, t), page = t < Tbuy ? 0 : t < Tbuy + 0.3 ? 1 : 2;
      ROOM.userData.set({ page, cursor: cur }); SHOP.userData.set({ page, cursor: cur });
      P0(BUYER); CROWN.visible = false; const tap = t > Tbuy - 0.12 && t < Tbuy + 0.1 ? 0.03 : 0; BUYER.place(cam, BP, 0.1, 'idle', [[0, 'focus'], [Tbuy + 0.25, 'grin']], t, { still: true, hl: [-0.18, 0.98, 0.42], hr: [0.08, 0.98 - tap, 0.48] }); BUYER.head.rotation.x = 0.1;
      const sk = pop(Tg1 - 0.05, t) * (1 + 0.08 * Math.sin(Math.PI * clamp((t - Tbuy) / 0.25))); SHOP.visible = sk > 0.01; if (SHOP.visible) { SHOP.position.copy(RW(0.36, 1.7, 0.1)); SHOP.quaternion.copy(cam.quaternion); SHOP.scale.setScalar(0.42 * Math.max(0.01, sk)); } },
    O({ place: 'b_room', xf: true, fly: PATH, focusOn: BUYER }));
  fx(Tbuy, 'sparkle', () => RW(0.44, 1.55, 0.12), 0.35); }
// B6b: the printer pushes out the certificate on 'lord'; she reaches for it
{ const t0 = Tand12 - 0.05, L = [0.32, 1.17, -0.18], PRW = RW(RM.printer.x, RM.printer.y, RM.printer.z), PRY = ROOM.userData.printer.rotation.y;
  shot(t0, 'in', camT(t0, (t) => arcC(RW, t, t0 - 0.2, Tof + 0.2, L, orbit(L, 2.5, 22, 13), 0.36, 0.2), 'ms'),
    (u, t) => { ROOM.userData.set({ page: 2, cursor: 1 }); const pk = smooth(Tlord - 0.3, Tlord + 0.25, t), fw = V(Math.sin(PRY), 0, Math.cos(PRY)), cp = PRW.clone().add(V(0, 0.07, 0)).addScaledVector(fw, 0.05 + 0.2 * pk);
      const grab = smooth(Tlord + 0.35, Tof - 0.05, t), hold = cp.clone().lerp(RW(0.15, 1.18, -0.2), grab);
      showAt(CERT, hold, lerp(-Math.PI / 2 + 0.1, -0.15, grab), PRY * (1 - grab), 0); CERT.visible = pk > 0.02;
      P0(BUYER); CROWN.visible = false; if (t > Tlord + 0.2) reach(BUYER, [BP, 0.3, 'idle', [[0, 'happy'], [Tlord, 'surprised'], [Tlord + 0.4, 'grin']], t, { still: true, hl: [-0.2, 0.98, 0.32] }], 'r', hold.clone().add(V(0.05, -0.02, 0)), [0.3, 1.0, 0.4]);
      else BUYER.place(cam, BP, 0.3, 'idle', [[0, 'happy'], [Tlord, 'surprised']], t, { still: true, hl: [-0.2, 0.98, 0.32], hr: [0.2, 0.98, 0.32] }); },
    O({ place: 'b_room', focusOn: BUYER, dofType: 'ws' })); }
// B6c: she holds it up to us; a paper crown drops onto her head on 'country', she bounces, grinning
{ const t0 = Tof - 0.05, L = [-0.1, 1.42, -0.62];
  shot(t0, 'in', camT(t0, (t) => arcC(RW, t, t0 - 0.2, T13 + 0.2, L, orbit(L, 2.4, -12, 4), -0.36, 0.26), 'ms'),
    (u, t) => { ROOM.userData.set({ page: 2, cursor: 1 }); const dr = smooth(Tcountry - 0.4, Tcountry, t), bo = t > Tcountry ? 0.035 * Math.abs(Math.sin((t - Tcountry) * 7)) * Math.exp(-(t - Tcountry) * 1.6) : 0;
      P0(BUYER); BUYER.place(cam, BP.clone().add(V(0, bo, 0)), 0.05, 'idle', [[0, 'grin'], [Tcountry, 'laugh'], [Tnobody + 0.2, 'smug']], t, { still: true, hl: [-0.17, 1.22, 0.42], hr: [0.17, 1.22, 0.42] });
      const a = BUYER.handWorld('l'), b = BUYER.handWorld('r'); showAt(CERT, a.clone().lerp(b, 0.5).add(V(0, 0.07, 0.035)), 0, BUYER.root.rotation.y, 0.04 * Math.sin(t * 3));
      CROWN.visible = dr > 0.01; CROWN.position.set(0, 0.27 * 0.78 + 0.04 + 0.6 * (1 - dr), -0.01); CROWN.rotation.set(0, 0, 0.12 * (1 - dr));
      const qk = pop(Tnobody + 0.1, t); QM.visible = qk > 0.01; if (QM.visible) { QM.position.copy(BUYER.head.getWorldPosition(V(0, 0, 0))).add(V(0.36, 0.3, 0.1)); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(0.01, qk)); } },
    O({ place: 'b_room', focusOn: BUYER }));
  fx(Tcountry, 'sparkle', () => BUYER.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.3, 0)), 0.5); }

// ================================================================ [13] "Genius, or totally mad?"  B7: Roy at sunset on the deck by the flag, turns to the lens; held to the end
const Tgen = wt(13, 'Genius', 0.02), Tor = wt(13, 'or', 0.3), Tmad = wt(13, 'mad', 0.85);
{ const t0 = T13 - 0.05, RP = POLE.clone().add(V(0.9, 0, -7.0)), L = [RP.x, RP.y + 1.45, RP.z];
  shot(t0, 'sunset', camT(t0, (t) => arcC(FW, t, t0 - 0.1, DUR + 0.3, L, orbit(L, 3.7, 186, -2), 0.5, 0.36, { fov: 40, dl: [0.6, 0.1, 0], rise: 0.5 }), 'ms'),
    (u, t) => { const turn = smooth(t0 + 0.05, Tgen + 0.35, t); showAt(HELI, FW(HPAD.x, HPAD.y + 0.03, HPAD.z), 0, 0.3, 0); if (FORT.userData.flag) FORT.userData.flag.root.visible = true;
      P0(ROY); ROY.place(cam, FW(RP.x, RP.y, RP.z), lerp(0.4, Math.PI + 0.25, turn), 'idle', [[0, 'neutral'], [Tgen, 'smug'], [Tor, 'grin'], [Tmad, 'laugh']], t, { k2cam: lerp(0.1, 0.85, turn), hl: [-0.25, 0.98, 0.0], hr: t > Tor - 0.1 ? [0.36, 1.12 + 0.03 * Math.sin(t * 4), 0.36] : undefined }); },
    O({ place: FPLACE, xf: true, focusOn: ROY, sunYaw: 1 })); }

X.P060.B = { COURT, MAP, GARD, ROOM, FORT, JUDGE, KID, MUM, DAD, BUYER };
}
