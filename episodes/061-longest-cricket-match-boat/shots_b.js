// Ep 061 shots, beats 7-14 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order,
// every event keyed to words (WT / TB, with fractional fallbacks: the timeline is a Kokoro draft), every pose and camera a pure
// function of t (frames render out of order). Flat Ricks characters. Every hold has a linear camera move (arcC) and something moving.
// [7]  B1a the English bowler runs in and bowls      B1b ('seven') bowling again and again, the BALLS counter racing to 766
//      B1c ('I') close: arm dangling, wobbling: "I can't feel my arm."
// [8]  B2a the England batter hits a boundary on 'scoring'     B2b ('One') the EDRICH name plate ticks up to 219, the board boy frantic
//      B2c ('and') the two batters run between the wickets, the big board climbing behind them
// [9]  B3a the board: 654 for 5, "42 TO WIN" pops on 'forty-two', the batter looks up    B3b ('Then') rain sheets in, players run off
//      B3c ('captain') the pocket watch comes out, close-up      B3d ('Lads') the England captain on the balcony: "we've got a boat to catch."
// [10] B4 crossfade + flights over the map: Durban, Cape Town (the liner pops on 'ship' / 'Cape'), pull back: the 1000 MILES line draws
//      B4d ('away') crossfade to the 1939 platform, the steam train puffing, the guard with his whistle
// [11] B5a ('Miss') the team runs along the platform with suitcases, the train starts    B5b ('boat') the liner at Cape Town, horn steam
//      B5c ('So') the two captains shake hands in the rain, DRAW slams on 'draw'    B5d ('Twelve') the batter, arms out: "Twelve days, and nobody won?"
// [12] B6a crossfade: the living room board game, sleepy kids, the clock spins and the calendar flips FRI SAT SUN on 'weekend'
//      B6b ('then') mum in the doorway points at the clock    B6c ('bedtime') a kid flops face down onto the board, pieces jump
// [13] B7a crossfade: Kingsmead empty at dusk, the groundsman shuts the gates    B7b ('play') NO TIME LIMIT gets a red cross and falls off
// [14] B8 the batter on the liner's aft deck at sunset, the shore going away, turns to the lens on 'Would'; held to the end
// Sets and props: prototypes/ricks-look/durban1939b.js (mine). The ground, roller, rain, scoreboard and 1939 cast are agent A's
// (durban1939.js, on X.P061) when READY; stand-ins from durban1939b.js until then.
import * as DB from '../../prototypes/ricks-look/durban1939b.js';
import * as P from '../../prototypes/ricks-look/cricket1981p.js';
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, fx, DUR, cam, FLY } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P061 = X.P061 || {});
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const orbit = (L, d, yaw, el) => [L[0] + d * Math.sin(yaw * PI / 180) * Math.cos(el * PI / 180), L[1] + d * Math.sin(el * PI / 180), L[2] + d * Math.cos(yaw * PI / 180) * Math.cos(el * PI / 180)];
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, arc: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const lensAt = (px, py, d = 1.6) => { const f = cam.getWorldDirection(V(0, 0, 0)), up = V(0, 1, 0).applyQuaternion(cam.quaternion), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), hh = d * Math.tan(cam.fov * PI / 360), hw = hh * X.W / X.H;
  return cam.position.clone().addScaledVector(f, d).addScaledVector(up, hh * (1 - 2 * py / X.H)).addScaledVector(rt, hw * (2 * px / X.W - 1)); };
const faceCam = (o) => { o.quaternion.copy(cam.quaternion); o.updateMatrixWorld(true); };
X.INSIDE = X.INSIDE || [];

// ---------------- A's pieces (durban1939.js READY: X.P061 from shots_a.js; a stand-in ground only if A's is missing) ----------------
const pickIn = (objs, ...ks) => { for (const o of objs) if (o) for (const k of ks) if (o[k]) return o[k]; return null; };
const AS = [PA.cast, PA.props, PA.helpers, PA];
let GPLACE = (PA.names && PA.names.ground) || (Object.entries(X.SETS).find(([, g]) => g.userData && /kingsmead/i.test(g.userData.kind || '')) || [])[0];
const STANDIN = !GPLACE || !X.SETS[GPLACE]; if (STANDIN) { GPLACE = 'b_ground'; X.addSet(GPLACE, DB.groundStandIn(THREE)); }
const GRD = X.SETS[GPLACE], GU = GRD.userData, GMK = GU.marks || {}, GW = (x, y, z) => wp(GRD, V(x, y, z));
GU.cam = GU.cam || cam;
const mv = (m, d) => (m ? (m.isVector3 ? m.clone() : V(m[0] ?? m.x, m[1] ?? m.y, m[2] ?? m.z)) : d);
// the pitch: batter's stumps at BS (batter faces +z), bowler's at -BS.z
const BS = GMK.bat ? V(0, 0, GMK.bat.z - 1.25) : V(0, 0, -10), PZ = 1;
// the scoreboard face (centre, set-local) and its frame: FW_(u, v, w) = u right along the face, v up, w out toward the field
const BOARD = mv(GMK.board, V(-40, 7, -52)), BYAW = GU.boardYaw ?? Math.atan2(-BOARD.x, -BOARD.z), bf = V(Math.sin(BYAW), 0, Math.cos(BYAW)), br = V(Math.cos(BYAW), 0, -Math.sin(BYAW));
const FW_ = (u, v, w) => GW(BOARD.x + br.x * u + bf.x * w, BOARD.y + v, BOARD.z + br.z * u + bf.z * w);
const BALC = mv(GMK.balcony, V(30, 4, 55));
const GATE = STANDIN ? mv(GMK.gate, V(38, 0, -52)) : V(70 * Math.sin(172 * PI / 180), 0, 70 * Math.cos(172 * PI / 180));   // in the gap between the stands, right of the scoreboard
// ground state for a shot: A's set applies s.ground every frame before the act (rain, wet, crowd, umbrellas, board)
const G = (o = {}) => ({ ground: { crowd: 0.45, mood: 'idle', ...o } });
const ROWS = (runs) => [['EDRICH', runs]];
const bd = (total, wkts, o = {}) => ({ title: 'ENGLAND', total, wkts, target: 696, rows: ROWS(o.edrich ?? 219), day: 12, ...o });
// stand-in board (only without A's ground)
const SBOARD = STANDIN ? P_(DB.bigBoard(THREE)) : null;
const setBoard = (q) => { if (!SBOARD) return; showAt(SBOARD, GW(BOARD.x, 0, BOARD.z), 0, BYAW, 0, 1); SBOARD.userData.set({ runs: q.total, wkts: q.wkts, day: q.day }); };

// ---------------- my sets ----------------
const MAP = X.addSet('b_map', DB.mapSA(THREE)), MM = MAP.userData.marks, MW = (x, y, z) => wp(MAP, V(x, y, z));
const STN = X.addSet('b_station', await DB.station39(THREE, X.A)), SM = STN.userData.marks, SW = (x, y, z) => wp(STN, V(x, y, z));
const LIN = X.addSet('b_liner', DB.linerSet(THREE)), LM = LIN.userData.marks, LW = (x, y, z) => wp(LIN, V(x, y, z));
const LNG = X.addSet('b_lounge', await DB.lounge39(THREE, X.A)), NM = LNG.userData.marks, NW = (x, y, z) => wp(LNG, V(x, y, z));

// ---------------- cast ----------------
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, spec)); c.qaName = name; return c; };
const capB = (c, col) => { try { BP.capBill(THREE, c, { color: col, y: -0.09 }); } catch (e) {} return c; };
const aC = (keys, spec, name, cap, pads) => { const c = pickIn(AS, ...keys); if (c) return c; const n = mk(spec, name); if (cap) capB(n, cap); if (pads) { try { P.pads(X, n); P.gloves(X, n, '#e2ddd0', 0.05); } catch (e) {} } return n; };
const BOWLER = aC(['BOWLER'], DB.bowlerSpec(), 'bowler', '#1f2f5a');
const BATTER = aC(['BAT_E'], DB.batterSpec(), 'batE', '#1f2f5a', true);
const PARTNER = aC(['RUN_E'], DB.englandSpec(1), 'runE', '#1f2f5a', true);
const CAPT = aC(['CAP_E'], DB.captainSpec(), 'capE', '#1f2f5a');
const SACAP = aC(['CAP_SA'], DB.saCaptainSpec(), 'capSA', '#1f6a3a');
const FE = pickIn(AS, 'FE') || [0, 2, 3].map(i => capB(mk(DB.englandSpec(i), 'fe' + i), '#1f2f5a'));
const STAFF = pickIn(AS, 'STAFF') || [0, 1, 2].map(i => mk(DB.groundsmanSpec(), 'staff' + i));
const TEAM = [FE[0], FE[1]];
const GUARD = mk(DB.guardSpec(), 'guard'), GMAN = STAFF[0];
const KIDS = [0, 1, 2].map(i => mk(DB.kidSpec(i), 'kid' + i)); KIDS.forEach(c => c.root.scale.setScalar(0.72)); const MUM = mk(DB.mumSpec(), 'mum');
const ALLB = [BOWLER, BATTER, PARTNER, CAPT, SACAP, ...FE, ...STAFF, GUARD, ...KIDS, MUM];
// the three speakers' mouths follow their own voices (mouth.json, else the timeline's word times); 0 outside their words
for (const [c, w] of [[BOWLER, 'bowler'], [CAPT, 'captain'], [BATTER, 'batter']]) if (c.setTalk && X.talk) c.setTalk(X.talk(w));
const reset = () => { for (const c of ALLB) { c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); } };
const talkOn = (c, who) => { if (c.setTalk && X.talk) c.setTalk(X.talk(who)); };
const pads = () => { for (const c of [BATTER, PARTNER]) if (c.root.visible) try { P.trackPads(c, cam); } catch (e) {} };

// ---------------- props ----------------
const BAT = P_(P.bat(X)), BAT2 = P_(P.bat(X)), BALL = P_(P.ball(X, 0.075));
const CNT = P_(DB.ballCounter(THREE)), WATCH = P_(DB.watch(THREE)), STAMP = P_(DB.stamp(THREE)), GATEP = P_(DB.gate(THREE));
const CASES = ['#7a4a2a', '#2a4a6a', '#6a2a2a', '#3a5a3a', '#5a3a1a'].map(c => P_(DB.suitcase(THREE, c)));
const L42 = P_(DB.label(THREE, '42 TO WIN', { fill: '#ffffff', bg: '#d8261c', h: 1.0 }));
const WHISTLE = P_((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), DB.MATS(THREE).brass); m.rotation.z = PI / 2; g.add(m); return g; })());
// smoke: the loco's chimney, the liner's funnels (sprites; registered as props so other shots hide them)
const smoke = (o) => { const s = X.FX.smokeColumn(o); s.parts.forEach(p => X.PROPS.push(p.s)); return s; };
const LOCOSM = smoke({ n: 8, size: 1.2, rise: 9, P: 2.2, dark: 0.15, seed: 7, wind: V(-0.9, 0, 0.2) });
const FUNSM = [0, 1].map(i => smoke({ n: 8, size: 7, rise: 46, P: 5.5, dark: 0.45, seed: 11 + i, wind: V(-1.4, 0, 0.4) }));
const HORN = smoke({ n: 5, size: 1.5, rise: 6, P: 1.0, dark: 0.0, seed: 19, wind: V(-0.4, 0, 0) });

// ---------------- helpers ----------------
const camR = V(0, 0, 0), UPV = V(0, 1, 0);
const batIn = (b, c, side, ang, near = 0.07) => { const v1 = c.handWorld(side); camR.setFromMatrixColumn(cam.matrixWorld, 0); const dir = camR.clone().multiplyScalar(Math.sin(ang)).addScaledVector(UPV, -Math.cos(ang)); const to = cam.position.clone().sub(v1).normalize(); const top = v1.clone().addScaledVector(dir, -0.13).addScaledVector(to, near); P.holdBat(b, top, top.clone().add(dir), cam); };
const ballAt = (p, spin = 0) => { BALL.visible = true; BALL.position.copy(p); BALL.userData.spin.rotation.x = spin; BALL.scale.setScalar(1.2); };
// overarm bowling: k 0..1 through one delivery (bound, windmill, follow-through), in the bowler's own frame (+z = toward the batter)
const bowlOpts = (k) => { const a = k < 0.3 ? -2.5 : k < 0.72 ? lerp(-2.5, 2.4, smooth(0.3, 0.72, k)) : 2.4 + 0.3 * smooth(0.72, 1, k), R = 0.62;
  const hr = [0.25, 1.42 + R * Math.cos(a), R * Math.sin(a)], hl = [-0.22, lerp(1.95, 0.95, smooth(0.35, 0.75, k)), lerp(0.42, 0.05, smooth(0.35, 0.8, k))];
  const st = Math.sin(PI * clamp((k - 0.2) / 0.6)); return { hr, hl, fl: [-0.1, 0.05 + 0.12 * Math.sin(PI * clamp(k / 0.35)), 0.1 + 0.3 * st], fr: [0.12, 0.05 + 0.2 * st, -0.1 - 0.3 * st], still: true, k2cam: 0.3 }; };
const bowlBody = (c, k) => { c.body.rotation.x = lerp(-0.12, 0.38, smooth(0.45, 0.8, k)); c.body.position.y = 0.06 * Math.sin(PI * clamp((k - 0.05) / 0.3)); };

// ================================================================ [7] "One English bowler sent down seven hundred and sixty-six balls in this one match. / I can't feel my arm."
const T7 = TB(7), Tseven = wt(7, 'seven', 0.25), Tsixty = wt(7, 'sixty-six', 0.44), TI = wt(7, 'I', 0.76), Tfeel = wt(7, 'feel', 0.84), T8 = TB(8);
const Bz = (d) => BS.z + PZ * d;   // a point d metres from the batter's stumps toward the bowler
// B1a: side-on, the bowler's last strides, bound and delivery; the ball skids off down the pitch
{ const t0 = T7 - 0.05, rel = Tseven - 0.25, L = [BS.x + 0.6, 1.3, Bz(17.5)];
  shot(t0, 'day', camT(t0, (t) => { const c = arcC(GW, t, t0 - 0.2, Tseven + 0.2, L, [L[0] + 7.2, 1.5, L[2] - PZ * 1.0], 0.2, 0.15, { fov: 40 }), dz = PZ * lerp(5.6, -0.4, clamp((t - t0) / (Tseven + 0.2 - t0))); c.p.z += dz; c.l.z += dz; return c; }, 'ms'),
    (u, t) => { reset(); const run = clamp((t - t0) / (rel - 0.32 - t0)), k = clamp((t - (rel - 0.32)) / 0.62), z = lerp(Bz(24), Bz(18.6), run) + (k > 0 ? -PZ * 0.5 * smooth(0, 0.6, k) : 0);
      const ry = PZ > 0 ? PI : 0; if (k <= 0) BOWLER.place(cam, GW(BS.x + 0.3, 0, z), ry, 'run', [[0, 'focus']], t, { run: true, dist: run * 5.4, dir: 0, still: true, k2cam: 0.3 });
      else { BOWLER.place(cam, GW(BS.x + 0.3, 0, z), ry, 'idle', [[0, 'focus'], [rel, 'angry']], t, bowlOpts(k)); bowlBody(BOWLER, k); }
      if (t < rel) { const h = BOWLER.handWorld('r'); ballAt(h.add(V(0, 0.03, 0)), 0); } else { const q = (t - rel) / 0.5, p = GW(BS.x + 0.25, Math.max(0.1, 2.2 - 2.1 * q + (q > 0.7 ? 0.4 * Math.sin(PI * (q - 0.7) / 0.6) : 0)), Bz(18.2) - PZ * 12 * q); ballAt(p, t * 20); } },
    O({ place: GPLACE, focusOn: BOWLER, ...G({ board: bd(380, 6, { title: 'SOUTH AFRICA', target: undefined, rows: [], day: 10 }) }) }));
  fx(rel - 0.05, 'dust', () => GW(BS.x + 0.3, 0.05, Bz(18.1)), 0.6); }
// B1b: front three-quarter at the bowler's end: delivery after delivery, faster and faster; the BALLS counter races to 766 on 'sixty-six'
const NCYC = 6;
{ const t0 = Tseven - 0.05, t1 = TI - 0.12, L = [BS.x + 0.3, 1.35, Bz(18.4)], cyc = (t) => { const x = clamp((t - t0) / (t1 - t0)); return x * (0.6 + 0.4 * x) * NCYC; };
  shot(t0, 'day', camT(t0, (t) => arcC(GW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 5.2, PZ > 0 ? 200 : 20, 6), 0.42, 0.25, { fov: 40 }), 'ms', 0),
    (u, t) => { reset(); const c = cyc(t), k = c - Math.floor(c), z = Bz(18.6) - PZ * 0.35 * Math.sin(PI * k), ry = PZ > 0 ? PI : 0;
      BOWLER.place(cam, GW(BS.x + 0.3, 0, z), ry, 'idle', [[0, 'focus'], [Tsixty, 'pain']], t, bowlOpts(k)); bowlBody(BOWLER, k);
      if (k < 0.62) { const h = BOWLER.handWorld('r'); ballAt(h.add(V(0, 0.03, 0))); } else { const q = (k - 0.62) / 0.38; ballAt(GW(BS.x + 0.25, 2.2 - 1.6 * q, Bz(18.2) - PZ * 9 * q), t * 20); }
      const n = Math.round(766 * Math.pow(smooth(t0 + 0.1, Tsixty + 0.35, t), 0.8)); CNT.userData.set(Math.max(1, n)); const ck = pop(t0 + 0.08, t) * (1 + 0.08 * Math.max(0, Math.sin(PI * k * 2)) * (n < 766 ? 1 : 0)); CNT.visible = true; CNT.position.copy(lensAt(420, 500, 3.2)); faceCam(CNT); CNT.scale.setScalar(Math.max(0.01, ck * 0.62)); },
    O({ place: GPLACE, focusOn: BOWLER, ...G({ board: bd(380, 6, { title: 'SOUTH AFRICA', target: undefined, rows: [], day: 10 }) }) }));
  for (let i = 1; i <= NCYC; i++) { let a = t0, b = t1; for (let j = 0; j < 30; j++) { const m = (a + b) / 2, x = clamp((m - t0) / (t1 - t0)); if (x * (0.6 + 0.4 * x) * NCYC < i - 0.4) a = m; else b = m; } if (a < t1 - 0.1) fx(a, 'dust', () => GW(BS.x + 0.3, 0.05, Bz(18.3)), 0.45); }
  fx(Tsixty + 0.3, 'sparkle', () => lensAt(420, 470, 3.2), 0.4); }
// B1c: close: the arm hangs limp and swings, he wobbles: "I can't feel my arm."
{ const t0 = TI - 0.12, L = [BS.x + 0.3, 1.5, Bz(18.6)];
  shot(t0, 'day', camT(t0, (t) => arcC(GW, t, t0 - 0.2, T8 + 0.2, L, orbit(L, 2.9, PZ > 0 ? 165 : -15, 3), -0.28, 0.22, { fov: 38 }), 'ms'),
    (u, t) => { reset(); talkOn(BOWLER, 'bowler'); const sw = Math.sin((t - t0) * 5.5), wob = Math.sin((t - t0) * 3.1);
      BOWLER.place(cam, GW(BS.x + 0.3 + 0.03 * wob, 0, Bz(18.6)), (PZ > 0 ? PI : 0) + 0.25, 'idle', [[0, 'pain'], [Tfeel, 'sleepy']], t, { still: true, k2cam: 0.85, hr: [0.36 + 0.06 * sw, 0.32, 0.08 + 0.12 * sw], hl: [0.12, 0.98, 0.3] });
      BOWLER.body.rotation.z = -0.12 + 0.07 * wob; BOWLER.body.rotation.x = 0.06; BOWLER.head.rotation.z = 0.1 * wob; },
    O({ place: GPLACE, focusOn: BOWLER, ...G({ board: bd(380, 6, { title: 'SOUTH AFRICA', target: undefined, rows: [], day: 10 }) }) }));
  fx(TI + 0.05, 'sparkle', () => BOWLER.head.getWorldPosition(V(0, 0, 0)).add(V(0.1, 0.3, 0)), 0.3); fx(Tfeel + 0.1, 'sparkle', () => BOWLER.handWorld('r').add(V(0, 0.05, 0)), 0.3); }

// ================================================================ [8] "But England kept scoring. One batter made two hundred and nineteen, and they crept closer and closer."
const Tscoring = wt(8, 'scoring', 0.18), TOne8 = wt(8, 'One', 0.28), Ttwo = wt(8, 'two', 0.42), Tnineteen = wt(8, 'nineteen', 0.57), Tand8 = wt(8, 'and', 0.69, 2), Tcrept = wt(8, 'crept', 0.75), Tcloser2 = wt(8, 'closer', 0.92, 2), T9 = TB(9);
const batterAt = V(BS.x - 0.35, 0, Bz(1.2)), bry = PZ > 0 ? 0 : PI;
const stance = (c, b, t, k, ex, o = {}) => { // k = stroke 0 (back lift) .. 1 (follow through); the bat drawn from the right hand
  c.place(cam, GW(batterAt.x + (o.dx || 0), 0, batterAt.z + (o.dz || 0)), bry + (o.ry || 0.5), 'idle', ex, t, { still: true, k2cam: 0.75, hr: [lerp(0.45, -0.42, k), lerp(1.6, 1.75, k) - 0.75 * Math.sin(k * PI), 0.38], hl: [lerp(0.3, -0.5, k), lerp(1.66, 1.6, k) - 0.7 * Math.sin(k * PI), 0.34] });
  batIn(b, c, 'r', lerp(2.5, -2.6, k)); };
// B2a: the batter drives on 'scoring': the ball goes for four
{ const t0 = T8 - 0.05, hit = Tscoring, L = [batterAt.x, 1.2, batterAt.z];
  shot(t0, 'day', camT(t0, (t) => arcC(GW, t, t0 - 0.2, TOne8 + 0.2, L, orbit(L, 4.0, PZ > 0 ? 28 : 208, 4), 0.62, 0.34, { fov: 40 }), 'ms'),
    (u, t) => { reset(); const k = t < hit - 0.4 ? 0.06 * Math.sin((t - t0) * 6) : ease(hit - 0.16, hit + 0.14, t); stance(BATTER, BAT, t, clamp(k), [[0, 'focus'], [hit + 0.05, 'grin']]);
      const q = (t - hit) / 0.6; if (q < 0) { const a = clamp(1 + (t - hit) / 0.4); ballAt(GW(batterAt.x + 0.3, 0.3 + 0.6 * a * (1 - a) + 0.35 * a, batterAt.z + PZ * lerp(9, 0.5, a)), t * 20); } else ballAt(GW(batterAt.x + 0.3 - 14 * q, 0.7 + 3 * q - 2 * q * q, batterAt.z + PZ * (0.5 + 10 * q)), t * 25); pads(); },
    O({ place: GPLACE, focusOn: BATTER, ...G({ board: bd(560, 4, { edrich: 130 }), crowd: 0.7, mood: (t) => t > hit ? 'cheer' : 'idle' }) }));
  fx(hit + 0.02, 'impact', () => GW(batterAt.x + 0.25, 0.75, batterAt.z + PZ * 0.5), 0.7); }
// B2b: the big scoreboard: the hand on the ladder hangs plate after plate, EDRICH ticks up to 219 on 'nineteen', the total climbs too
const EDR = (t) => Math.round(lerp(132, 219, smooth(Ttwo - 0.2, Tnineteen + 0.25, t)));
{ const t0 = TOne8 - 0.1, L = [1.4, -0.9, 0];
  shot(t0, 'day', camT(t0, (t) => arcC(FW_, t, t0 - 0.2, Tand8 + 0.2, L, [-1.0, -3.8, 31], -0.3, 0.4, { fov: 38 }), 'ws'),
    (u, t) => { reset(); setBoard(bd(560 + EDR(t) - 132, 4)); const st = GU.ladderStep ? GU.ladderStep(5.6) : null, hand = Math.sin((t - t0) * 12), fast = 0.4 + 0.6 * smooth(Ttwo, Tnineteen, t);
      const sp = st ? GW(st.x, st.y, st.z) : FW_(5.2, -3.0, 0.8); STAFF[1].place(cam, sp, BYAW + PI + 0.3, 'climb', [[0, 'focus'], [Tnineteen + 0.2, 'grin']], t, { k2cam: 0.35, still: true, hl: [-0.24 - 0.2 * fast * Math.max(0, hand), 1.75 + 0.2 * hand * fast, 0.2], hr: [0.45 + 0.12 * fast * Math.max(0, -hand), 1.85 - 0.2 * hand * fast, 0.25], fl: [-0.12, 0.05, 0.05], fr: [0.12, 0.38, 0.12] }); STAFF[1].seat = GRD;
      STAFF[2].place(cam, FW_(-2.5, -BOARD.y, 8), BYAW, 'cheer', [[0, 'happy'], [Tnineteen, 'laugh']], t, { k2cam: 0.6 }); },
    O({ place: GPLACE, focusOn: STAFF[1], dofType: 'ws', ...G({ board: (t) => bd(560 + EDR(t) - 132, 4, { edrich: EDR(t) }), crowd: 0.7, mood: (t) => t > Tnineteen ? 'cheer' : 'idle' }) }));
  fx(Tnineteen + 0.15, 'sparkle', () => FW_(3.4, -2.0, 0.6), 1.4); }
// B2c: the two batters run between the wickets, the board total climbing behind
const TOT = (t) => bd(Math.round(lerp(612, 640, smooth(Tcrept - 0.2, Tcloser2 + 0.3, t))), 4);
{ const t0 = Tand8 - 0.1, L = [BS.x, 1.2, Bz(10)], runT = (t) => clamp((t - t0) / (T9 - t0 + 0.1));
  shot(t0, 'day', camT(t0, (t) => arcC(GW, t, t0 - 0.2, T9 + 0.2, L, orbit(L, 11, PZ > 0 ? 60 : 240, 5), 0.25, 0.1, { fov: 40 }), 'ws'),
    (u, t) => { reset(); const k = runT(t), za = lerp(Bz(1.5), Bz(18), k), zb = lerp(Bz(18), Bz(1.5), k), d = k * 16.5;
      BATTER.place(cam, GW(BS.x - 0.6, 0, za), bry, 'run', [[0, 'focus']], t, { run: true, dist: d, dir: 0, still: true, k2cam: 0.4 }); batIn(BAT, BATTER, 'r', 0.6);
      PARTNER.place(cam, GW(BS.x + 0.6, 0, zb), bry + PI, 'run', [[0, 'grin']], t, { run: true, dist: d, dir: 0, still: true, k2cam: 0.4 }); batIn(BAT2, PARTNER, 'r', -0.6);
      setBoard(TOT(t)); pads(); },
    O({ place: GPLACE, focusOn: BATTER, dofType: 'ws', ...G({ board: TOT, crowd: 0.8, mood: 'cheer' }) })); }

// ================================================================ [9] "They were just forty-two runs from winning. Then it rained again, and the captain checked his watch. / Lads, we've got a boat to catch."
const Tforty = wt(9, 'forty-two', 0.1), Twin9 = wt(9, 'winning', 0.24), TThen = wt(9, 'Then', 0.32), Trained = wt(9, 'rained', 0.38), Tcapt = wt(9, 'captain', 0.55), Tchecked = wt(9, 'checked', 0.6), Twatch = wt(9, 'watch', 0.69), TLads = wt(9, 'Lads', 0.74), Tboat9 = wt(9, 'boat', 0.88), T10 = TB(10);
const B42 = bd(654, 5, { rows: [['EDRICH', 219], ['TO WIN', 42]] });
// B3a: the board: 654 for 5; 42 TO WIN pops on 'forty-two'; the batter in front looks up, then grins at us
{ const t0 = T9 - 0.05, fwd = bf, L = [-0.4, -1.2, 0], BP0 = FW_(0.2, -BOARD.y, 10.8), bry2 = BYAW + PI;
  shot(t0, 'day', camT(t0, (t) => arcC(FW_, t, t0 - 0.2, TThen + 0.2, L, [0.6, -BOARD.y + 1.3, 21], 0.24, 0.36, { fov: 44, dl: [0, 0.6, 0] }), 'ws'),
    (u, t) => { reset(); setBoard(B42); const lk = smooth(Twin9, Twin9 + 0.35, t);
      BATTER.place(cam, BP0, bry2 + 0.25 * lk, 'idle', [[0, 'worried'], [Twin9, 'grin']], t, { still: true, k2cam: 0.1, hl: [-0.28, 0.9, 0.15], hr: [lerp(0.3, 0.4, lk), lerp(0.9, 1.95, lk), lerp(0.2, 0.1, lk)] }); BATTER.head.rotation.x = -0.25; BATTER.body.rotation.z = 0.05 * lk * Math.sin((t - Twin9) * 9); BAT.visible = false; pads();
      const kk = pop(Tforty, t, 0.22); L42.visible = kk > 0.01; if (L42.visible) { L42.position.copy(FW_(0, 5.3, 1.2)); L42.scale.copy(L42.userData.base).multiplyScalar(Math.max(0.01, kk) * 1.15); } },
    O({ place: GPLACE, focusOn: BATTER, dofType: 'ws', ...G({ board: B42, crowd: 0.6, mood: (t) => t > Tforty ? 'stand' : 'idle' }) }));
  fx(Tforty + 0.05, 'sparkle', () => FW_(0, 6.2, 1.5), 1.2); }
// B3b: the rain sheets in: players run for the pavilion with their hands over their heads
{ const t0 = TThen - 0.05, L = [BS.x, 1.4, Bz(8)];
  shot(t0, 'rain', camT(t0, (t) => arcC(GW, t, t0 - 0.2, Tcapt + 0.2, L, orbit(L, 12, -78, 6), -0.24, 0.14, { fov: 42 }), 'ws'),
    (u, t) => { reset(); const k = clamp((t - t0) / (Tcapt - t0 + 0.3));
      const run = (c, x0, z0, side, ph) => { const a = GW(BS.x + x0, 0, Bz(z0)), b = GW(BS.x + x0 + side * 11, 0, Bz(z0 - 3)); c.place(cam, a.clone().lerp(b, k), Math.atan2(b.x - a.x, b.z - a.z), 'run', [[0, 'shock']], t, { run: true, dist: k * 11.4 + ph, dir: 0, still: true, k2cam: 0.5, hl: [-0.1, 1.95, 0.1], hr: [0.1, 1.95, 0.1] }); };
      run(BATTER, -0.6, 7, -1, 0); run(PARTNER, 1.8, 8.6, -1, 0.3); run(TEAM[0], 4.5, 7.4, -1, 0.6); run(SACAP, 3.0, 9.4, -1, 0.1);
      BAT.visible = false; pads(); },
    O({ place: GPLACE, focusOn: BATTER, dofType: 'ws', ...G({ board: B42, rain: (t) => smooth(TThen - 0.05, Trained + 0.1, t), wet: (t) => 0.3 + 0.7 * smooth(TThen, Tcapt, t), umb: (t) => smooth(TThen, Trained + 0.3, t), crowd: 0.7, mood: 'leave' }) })); }
// B3c: the captain's pocket watch comes out of his blazer, close-up: the second hand ticks
const capRy = STANDIN ? Math.atan2(-BALC.x, -BALC.z) : PI / 2, capAt = () => GW(BALC.x + (STANDIN ? 0 : 0.5), BALC.y, BALC.z + (STANDIN ? 0 : -1.7));   // A's balcony faces +x; the doc table (hidden here) stands at z +1
const balc = () => {};
{ const t0 = Tcapt - 0.1;
  shot(t0, 'rain', camT(t0, (t) => { const c = capAt(), f = V(Math.sin(capRy), 0, Math.cos(capRy)), rt = V(Math.cos(capRy), 0, -Math.sin(capRy)), u = clamp((t - t0) / (TLads - t0)); const l = c.clone().add(V(0, 1.12, 0)).addScaledVector(f, 0.32).addScaledVector(rt, -0.12);
      return { p: l.clone().addScaledVector(f, lerp(0.75, 0.6, u)).addScaledVector(rt, lerp(-0.1, 0.12, u)).add(V(0, 0.08, 0)), l, fov: 36 }; }, 'cu'),
    (u, t) => { reset(); balc(); const up = smooth(t0, Tchecked + 0.15, t), op = smooth(Twatch - 0.1, Twatch + 0.15, t);
      CAPT.place(cam, capAt(), capRy, 'idle', [[0, 'worried'], [Twatch, 'shock']], t, { still: true, k2cam: 0.2, hl: [-0.12, lerp(0.95, 1.13, up), lerp(0.22, 0.34, up)], hr: [0.3, 0.7, 0.1] });
      const h = CAPT.handWorld('l'); showAt(WATCH, h.add(V(0, 0.04, 0)), -0.25, capRy + 0.1 + 0.15 * (1 - up), 0.05 * Math.sin(t * 2), 2.4); WATCH.userData.set(t * 3, { hours: 4.3 + op * 0.05 }); },
    O({ place: GPLACE, focusOn: CAPT, dofType: 'cu', ...G({ board: B42, rain: 1, wet: 1, umb: 1, crowd: 0.5 }) })); }
// B3d: the captain on the balcony in the rain, watch in hand, thumb over his shoulder: "Lads, we've got a boat to catch."
{ const t0 = TLads - 0.12;
  shot(t0, 'rain', camT(t0, (t) => { const c = capAt(), L = [0, 1.45, 0], W = (x, y, z) => { const cs = Math.cos(capRy), sn = Math.sin(capRy); return c.clone().add(V(x * cs + z * sn, y, -x * sn + z * cs)); }; return arcC(W, t, t0 - 0.2, T10 + 0.2, L, orbit(L, 2.9, -25, 4), 0.38, 0.24, { fov: 38 }); }, 'ms'),
    (u, t) => { reset(); balc(); talkOn(CAPT, 'captain'); const th = smooth(Tboat9 - 0.4, Tboat9 - 0.1, t);
      CAPT.place(cam, capAt(), capRy, 'idle', [[0, 'stern'], [Tboat9, 'grin']], t, { still: true, k2cam: 0.8, hl: [-0.2, 1.1, 0.32], hr: th > 0 ? [lerp(0.3, 0.22, th), lerp(0.9, 1.62, th), lerp(0.2, -0.12, th)] : [0.3, 0.9 + 0.05 * Math.sin(t * 6), 0.25] });
      CAPT.body.rotation.z = 0.03 * Math.sin(t * 3.1); const h = CAPT.handWorld('l'); showAt(WATCH, h.add(V(0, 0.03, 0.02)), -0.2, capRy, 0.1 * Math.sin(t * 2.4), 1.8); WATCH.userData.set(t * 3); },
    O({ place: GPLACE, focusOn: CAPT, ...G({ board: B42, rain: 1, wet: 1, umb: 1, crowd: 0.5 }) })); }

// ================================================================ [10] "You see, the team's ship home left from Cape Town. And Cape Town was a thousand miles away by train."
const Tship = wt(10, 'ship', 0.2), TCape = wt(10, 'Cape', 0.37), TAnd10 = wt(10, 'And', 0.47), Tthou = wt(10, 'thousand', 0.66), Taway = wt(10, 'away', 0.81), Tby = wt(10, 'by', 0.89), T11 = TB(11);
const Dm = MM.durban, Cm = MM.cape;
{ const f0 = Tship - 0.05, f1 = Math.min(f0 + 0.8, TCape - 0.1), g0 = TAnd10 - 0.1, g1 = Math.min(g0 + 0.8, Tthou - 0.15);
  const LA = [Dm.x - 0.6, 0.4, Dm.z], LB = [Cm.x + 0.4, 0.4, Cm.z - 0.4], LC = [0.2, 0.3, 3.0];
  const camA = (t) => { const c = arcC(MW, t, T10 - 0.3, f1 + 0.2, LA, orbit(LA, 9.0, 12, 54), 0.3, 0.22, { fov: 40 }); return { p: c.p, l: c.l, fov: 40, dof: 0 }; };
  const camB = (t) => { const c = arcC(MW, t, f0, g1, LB, orbit(LB, 9.4, -8, 52), -0.3, 0.2, { fov: 40 }); return { p: c.p, l: c.l, fov: 40, dof: 0 }; };
  const camC = (t) => { const c = arcC(MW, t, g0, Taway + 0.3, LC, orbit(LC, 17, 90, 62), 0.22, 0.12, { fov: 40 }); return { p: c.p, l: c.l, fov: 40, dof: 0 }; };
  const PATH = FLY.flightPath({ holds: [camA, camB, camC], flights: [{ t0: f0, t1: f1, lift: 1.2, shape: 'arc' }, { t0: g0, t1: g1, lift: 1.5, shape: 'arc' }] });
  shot(T10 - 0.05, 'in', camT(T10 - 0.05, (t) => PATH.camAt(t), 'ws'), (u, t) => { const dr = smooth(Tthou - 0.3, Taway + 0.15, t);
      MAP.userData.set({ t, route: dr, train: dr > 0.02 ? dr * 0.98 : -1, lab: pop(Tthou, t), ship: pop(Tship + 0.1, t), pd: 1 - smooth(TCape - 0.5, TCape, t) * 0.7, pc: smooth(TCape - 0.3, TCape, t), names: pop(T10 + 0.1, t) }); },
    O({ place: 'b_map', xf: true, fly: PATH, focusOn: null, dofType: 'ws' }));
  fx(TCape + 0.05, 'sparkle', () => MW(Cm.x, 1.2, Cm.z), 0.9); fx(Tthou + 0.05, 'sparkle', () => MW(MM.mid.x, 1.6, MM.mid.z), 1.0); }
// B4d: crossfade to the platform: the steam train puffs, the guard lifts his whistle
const PLY = SM.platformY;
{ const t0 = Taway - 0.05, L = [8, 2.0, 2.2];
  shot(t0, 'day', camT(t0, (t) => arcC(SW, t, t0 - 0.2, T11 + 0.2, L, [L[0] + 9, 2.5, 2.2], 0.16, 0.14, { fov: 42 }), 'ws'),
    (u, t) => { reset(); const ch = SW(...STN.userData.train(14).toArray()); LOCOSM.at.copy(ch); LOCOSM.update(t, true); const w = smooth(Tby - 0.1, Tby + 0.15, t);
      GUARD.place(cam, SW(SM.guard.x + 4, PLY, SM.guard.z + 0.8), PI / 2 + 0.5, 'idle', [[0, 'stern']], t, { still: true, k2cam: 0.6, hl: [-0.25, 0.95, 0.15], hr: [0.15, lerp(1.0, 1.5, w), lerp(0.25, 0.3, w)] });
      const hh = GUARD.handWorld('r'); showAt(WHISTLE, hh.add(V(0, 0.03, 0.02)), 0, 0, 0, 1.2); },
    O({ place: 'b_station', xf: true, focusOn: GUARD, dofType: 'ws' }));
  fx(Tby + 0.2, 'steam', () => GUARD.head.getWorldPosition(V(0, 0, 0)).add(V(0.2, 0.1, 0.2)), 0.35); }

// ================================================================ [11] "Miss that train, and they'd miss the boat. So the two captains shook hands and called it a draw. / Twelve days, and nobody won?"
const TMiss = wt(11, 'Miss', 0.0), Ttrain11 = wt(11, 'train', 0.07), Tboat = wt(11, 'boat', 0.27), Tshook = wt(11, 'shook', 0.44), Tdraw = wt(11, 'draw', 0.75), TTwelve = wt(11, 'Twelve', 0.8), Tnobody = wt(11, 'nobody', 0.9), Twon = wt(11, 'won', 0.96), T12 = TB(12);
// B5a: the team runs along the platform with suitcases; the train begins to pull away
{ const t0 = TMiss - 0.05, t1 = Tboat - 0.3, L = [-6, 1.3, 2.2];
  shot(t0, 'day', camT(t0, (t) => arcC(SW, t, t0 - 0.2, t1 + 0.2, L, [3.2, 1.7, 2.3], -0.34, 0.36, { fov: 42, dl: [2.5, 0, 0] }), 'ws'),
    (u, t) => { reset(); const mvx = 14 + 4.5 * Math.pow(smooth(Ttrain11 - 0.1, t1 + 1.0, t), 1.6); const ch = SW(...STN.userData.train(mvx).toArray()); LOCOSM.at.copy(ch); LOCOSM.update(t, true);
      const k = clamp((t - t0) / (t1 - t0 + 0.2)), runners = [CAPT, BATTER, BOWLER, TEAM[0], TEAM[1]];
      runners.forEach((c, i) => { const a = SW(-12 - i * 1.6, PLY, 1.8 + (i % 2) * 0.9), b = a.clone().add(V(9.5, 0, -0.1)); c.place(cam, a.clone().lerp(b, k), PI / 2, 'run', [[0, i % 2 ? 'shock' : 'worried']], t, { run: true, dist: k * 9.5 + i * 0.37, dir: 0, still: true, k2cam: 0.55, hr: [0.46, 0.66, 0.0] });
        const hc = c.handWorld('r'); showAt(CASES[i], hc.add(V(0, 0.02, 0)), 0, 0.1 * Math.sin(t * 9 + i), 0.08 * Math.sin(t * 10 + i * 2), 1); });
      BAT.visible = false; pads();
      GUARD.place(cam, SW(SM.guard.x - 4.2, PLY, SM.guard.z - 0.45), -PI / 2 + 0.7, 'idle', [[0, 'stern']], t, { still: true, k2cam: 0.6, hr: [0.15, 1.5, 0.3], hl: [-0.5, 1.6 + 0.1 * Math.sin(t * 8), 0.2] }); showAt(WHISTLE, GUARD.handWorld('r').add(V(0, 0.03, 0.02)), 0, 0, 0, 1.2); },
    O({ place: 'b_station', focusOn: BATTER, dofType: 'ws' })); }
// B5b: crossfade to the liner at the Cape Town quay: the horn blows a jet of steam on 'boat', smoke from both funnels
{ const t0 = Tboat - 0.3, L = [20, 18, 0];
  shot(t0, 'day', camT(t0, (t) => arcC(LW, t, t0 - 0.2, Tshook - 0.1, L, [95, 9, 105], 0.2, 0.16, { fov: 40, rise: 3 }), 'ws'),
    (u, t) => { reset(); LIN.userData.shore(0); LM.funnels.forEach((f, i) => { FUNSM[i].at.copy(LW(f.x, f.y, f.z)); FUNSM[i].update(t + i * 1.7, true); }); const hk = t > Tboat - 0.08 && t < Tboat + 0.9; HORN.at.copy(LW(LM.horn.x, LM.horn.y, LM.horn.z)); HORN.update(t - Tboat, hk); },
    O({ place: 'b_liner', xf: true, focusOn: null, dofType: 'ws' })); }
// B5c: back at the ground in the rain: the two captains shake hands; DRAW slams onto the frame on 'draw'
{ const t0 = Tshook - 0.3, M0 = [BS.x + 3, 0, Bz(9)], L = [M0[0], 1.5, M0[2]];
  shot(t0, 'rain', camT(t0, (t) => arcC(GW, t, t0 - 0.2, TTwelve + 0.2, L, orbit(L, 3.8, PZ > 0 ? 90 : 270, 4), 0.55, 0.36, { fov: 40 }), 'ms'),
    (u, t) => { reset(); const m = GW(M0[0], 1.08, M0[2]), k = smooth(Tshook - 0.3, Tshook, t), sh = t > Tshook ? 0.06 * Math.sin((t - Tshook) * 13) * Math.exp(-(t - Tshook) * 1.2) : 0;
      const pa = GW(M0[0], 0, M0[2] - 0.55), pb = GW(M0[0], 0, M0[2] + 0.55), hand = m.clone().add(V(0, sh, 0));
      const reachTo = (c, p, ry, side, ex) => { let h = side === 'r' ? [0.28, 0.95, 0.3] : [-0.28, 0.95, 0.3]; const key = side === 'r' ? 'hr' : 'hl';
        for (let i = 0; i < 3; i++) { c.place(cam, p, ry, 'idle', ex, t, { still: true, k2cam: 0.45, [key]: h }); const w = c.handWorld(side), e = hand.clone().sub(w).multiplyScalar(k), y = c.root.rotation.y, lx = e.x * Math.cos(y) - e.z * Math.sin(y), lz = e.x * Math.sin(y) + e.z * Math.cos(y); h = [h[0] + lx / 0.8 / c.root.scale.x, h[1] + e.y / c.root.scale.y, h[2] + lz / 0.55 / c.root.scale.z]; }
        c.place(cam, p, ry, 'idle', ex, t, { still: true, k2cam: 0.45, [key]: h }); };
      reachTo(CAPT, pa, 0, 'r', [[0, 'sad'], [Tdraw, 'kind']]); reachTo(SACAP, pb, PI, 'r', [[0, 'sad'], [Tdraw, 'kind']]);
      const sk = pop(Tdraw, t, 0.12); STAMP.visible = sk > 0.01; if (STAMP.visible) { STAMP.position.copy(lensAt(540, 520, 1.5)); faceCam(STAMP); STAMP.scale.setScalar(lerp(2.2, 0.62, clamp((t - Tdraw + 0.04) / 0.16)) * Math.max(0.01, clamp(sk * 3))); } },
    O({ place: GPLACE, focusOn: CAPT, ...G({ board: B42, rain: 1, wet: 1, umb: 1, crowd: 0.5 }) }));
  fx(Tdraw + 0.04, 'impact', () => lensAt(540, 520, 1.6), 0.4); }
// B5d: the batter, pads on, arms out in the rain: "Twelve days, and nobody won?"
{ const t0 = TTwelve - 0.12, L = [BS.x - 1.2, 1.5, Bz(6)];
  shot(t0, 'rain', camT(t0, (t) => arcC(GW, t, t0 - 0.2, T12 + 0.2, L, orbit(L, 2.8, PZ > 0 ? 25 : 205, 3), -0.38, 0.28, { fov: 38 }), 'ms'),
    (u, t) => { reset(); talkOn(BATTER, 'batter'); const o = smooth(TTwelve - 0.1, TTwelve + 0.25, t), sh = smooth(Tnobody - 0.1, Twon, t);
      BATTER.place(cam, GW(L[0], 0, L[2]), bry + 0.2, 'idle', [[0, 'surprised'], [Tnobody, 'shock']], t, { still: true, k2cam: 0.85, hl: [lerp(-0.28, -0.62, o), lerp(0.85, 1.35 + 0.1 * sh, o), 0.25], hr: [lerp(0.28, 0.62, o), lerp(0.85, 1.35 + 0.1 * sh, o), 0.25] });
      BATTER.body.rotation.z = 0.04 * Math.sin(t * 4); BATTER.head.rotation.z = 0.08 * sh * Math.sin(t * 7); BAT.visible = false; pads(); },
    O({ place: GPLACE, focusOn: BATTER, ...G({ board: B42, rain: 1, wet: 1, umb: 1, crowd: 0.5 }) })); }

// ================================================================ [12] "It's like a board game that's lasted all weekend, and then your mum says it's bedtime."
const Tgame = wt(12, 'game', 0.2), Tlasted = wt(12, 'lasted', 0.3), Tweekend = wt(12, 'weekend', 0.45), Tand12 = wt(12, 'and', 0.57), Tsays = wt(12, 'says', 0.77), Tits = wt(12, "it's", 0.82, 2), Tbed = wt(12, 'bedtime', 0.87), T13 = TB(13);
const KP = NM.kid, TT = NM.tableTop;
const kidsPose = (t, o = {}) => { const fl = o.flop || 0;
  KIDS[0].place(cam, NW(KP[0].x, 0, KP[0].z), PI - 0.5, 'idle', [[0, 'sleepy']], t, { still: true, k2cam: 0.7, hl: [-0.2, 0.62, 0.32], hr: [0.2, 0.6 + (o.roll ? 0.1 * Math.max(0, Math.sin((t - o.roll) * 9)) : 0), 0.36] }); KIDS[0].head.rotation.z = 0.12 * Math.sin(t * 1.3); KIDS[0].head.rotation.x = 0.15 + 0.08 * Math.max(0, Math.sin(t * 0.9));
  if (fl > 0) { KIDS[1].place(cam, NW(KP[1].x, 0, KP[1].z), PI + 0.8, 'idle', [[0, 'sleepy']], t, { still: true, k2cam: 0.7, hl: [-0.35, lerp(0.6, 0.75, fl), lerp(0.3, 0.2, fl)], hr: [0.35, lerp(0.6, 0.85, fl), lerp(0.3, 0.2, fl)] }); KIDS[1].body.rotation.z = 0.85 * fl; KIDS[1].head.rotation.z = 0.3 * fl; }
  else { KIDS[1].place(cam, NW(KP[1].x, 0, KP[1].z), PI + 0.8, 'idle', [[0, 'sleepy']], t, { still: true, k2cam: 0.7, hl: [-0.2, 0.62, 0.3], hr: [0.22, 0.66 + 0.04 * Math.sin(t * 2), 0.3] }); KIDS[1].head.rotation.z = -0.1 * Math.sin(t * 1.1 + 1); KIDS[1].body.rotation.z = 0.05 * Math.sin(t * 0.8); }
  KIDS[2].place(cam, NW(KP[2].x, 0, KP[2].z), 0.1, 'sit', [[0, 'sleepy']], t, { seat: NM.sofaSeat, edge: 0.2, still: true, k2cam: 0.7, hl: [-0.25, 0.75, 0.25], hr: [0.25, 0.75, 0.25] }); KIDS[2].head.rotation.z = 0.25 + 0.06 * Math.sin(t * 1.4); KIDS[2].seat = LNG; };
// B6a: the board game marathon: a kid rolls the dice on 'game'; on 'lasted all weekend' the clock hands race and the calendar flips FRI SAT SUN
{ const t0 = T12 - 0.05, L = [0.1, 0.75, 0.6];
  shot(t0, 'in', camT(t0, (t) => arcC(NW, t, t0 - 0.2, Tand12 + 0.2, L, orbit(L, 3.4, 18, 22), 0.34, 0.22, { fov: 42, dl: [0.3, 0.2, -0.5] }), 'ms'),
    (u, t) => { reset(); const cl = smooth(Tlasted - 0.1, Tweekend + 0.4, t); LNG.userData.set({ t, clock: 9 + 50 * cl, cal: 2 * smooth(Tlasted, Tweekend + 0.3, t), roll: clamp((t - Tgame + 0.1) / 0.5) }); kidsPose(t, { roll: Tgame - 0.1 }); },
    O({ place: 'b_lounge', xf: true, focusOn: KIDS[0] }));
  fx(Tgame + 0.35, 'sparkle', () => NW(0.24, TT + 0.1, 0.42), 0.3); }
// B6b: mum in the doorway, hands on hips, then points at the clock on 'says'
{ const t0 = Tand12 - 0.1, L = [NM.mum.x - 0.2, 1.55, NM.mum.z + 0.4];
  shot(t0, 'in', camT(t0, (t) => arcC(NW, t, t0 - 0.2, Tits + 0.2, L, orbit(L, 3.3, -12, 0), -0.36, 0.24, { fov: 40 }), 'ms'),
    (u, t) => { reset(); LNG.userData.set({ t, clock: 11.5 + 0.02 * (t - t0), cal: 2 }); kidsPose(t); const pt = smooth(Tsays - 0.25, Tsays, t);
      MUM.place(cam, NW(NM.mum.x, 0, NM.mum.z + 0.42), 0.2, pt > 0 ? 'idle' : 'hips', [[0, 'stern'], [Tsays, 'angry']], t, pt > 0 ? { still: true, k2cam: 0.75, hr: [lerp(0.3, 0.6, pt), lerp(0.9, 1.55, pt), lerp(0.1, 0.35, pt)], hl: [-0.3, 0.95, 0.05] } : { k2cam: 0.75 });
      MUM.head.rotation.z = pt * 0.08 * Math.sin((t - Tsays) * 8); },
    O({ place: 'b_lounge', focusOn: MUM })); }
// B6c: the sleepy kid flops face down onto the board on 'bedtime'; the pieces jump
{ const t0 = Tits - 0.25, L = [0.5, 0.62, 0.5];
  shot(t0, 'in', camT(t0, (t) => arcC(NW, t, t0 - 0.2, T13 + 0.2, L, orbit(L, 2.5, 250, 26), 0.36, 0.24, { fov: 40 }), 'ms'),
    (u, t) => { reset(); const fl = smooth(Tbed - 0.25, Tbed + 0.05, t); LNG.userData.set({ t, clock: 11.55, cal: 2, flop: clamp((t - Tbed + 0.05) / 0.6) }); kidsPose(t, { flop: fl }); },
    O({ place: 'b_lounge', focusOn: KIDS[1] }));
  fx(Tbed + 0.05, 'dust', () => NW(0.3, TT + 0.05, 0.45), 0.5); fx(Tbed + 0.1, 'impact', () => NW(0.25, TT + 0.15, 0.5), 0.35); }

// ================================================================ [13] "And after that, nobody ever dared to play a match with no time limit again."
const Tnobody13 = wt(13, 'nobody', 0.2), Tdared = wt(13, 'dared', 0.4), Tplay = wt(13, 'play', 0.5), Tmatch = wt(13, 'match', 0.6), Tno = wt(13, 'no', 0.7), Tlimit = wt(13, 'limit', 0.8), Tagain = wt(13, 'again', 0.88), T14 = TB(14);
const gry = Math.atan2(-GATE.x, -GATE.z), gf = V(Math.sin(gry), 0, Math.cos(gry)), gr = V(Math.cos(gry), 0, -Math.sin(gry));
const GTW = (x, y, z) => GW(GATE.x + x * gr.x + z * gf.x, GATE.y + y, GATE.z + x * gr.z + z * gf.z);
const gateOn = (q) => { showAt(GATEP, GW(GATE.x, GATE.y, GATE.z), 0, gry, 0, 1); GATEP.userData.set(q); };
// B7a: the empty ground at dusk; the groundsman walks out through the gates and swings them shut
{ const t0 = T13 - 0.05, L = [0, 1.8, 0];
  shot(t0, 'dusk', camT(t0, (t) => arcC(GTW, t, t0 - 0.2, Tplay + 0.2, L, [3.5, 2.4, 11.5], 0.6, 0.5, { fov: 42 }), 'ws'),
    (u, t) => { reset(); const k = clamp((t - t0) / (Tnobody13 - t0 + 0.3)), cl = smooth(Tnobody13, Tdared + 0.2, t); gateOn({ open: 1 - cl, sign: 0, lock: 0 });
      if (k < 1) GMAN.place(cam, GTW(0, 0, -3).lerp(GTW(0.2, 0, 1.6), k), gry, 'walk', [[0, 'neutral']], t, { dist: k * 4.6, dir: 0, still: true, k2cam: 0.6 });
      else GMAN.place(cam, GTW(0.2 + 0.5 * cl, 0, 1.6), gry + PI - 0.4, 'idle', [[0, 'neutral'], [Tdared, 'sad']], t, { still: true, k2cam: 0.6, hr: [0.45, 1.05, 0.4], hl: [-0.3, 0.9, 0.2] });
      setBoard(B42); },
    O({ place: GPLACE, xf: true, focusOn: GMAN, dofType: 'ws', ...G({ board: bd(654, 5), crowd: 0, wet: 0.4 }) })); }
// B7b: close on the gate: the groundsman snaps the padlock; a red cross strikes NO TIME LIMIT on 'match', it drops off on 'limit'
{ const t0 = Tplay - 0.2, L = [0.1, 1.75, 0.2];
  shot(t0, 'dusk', camT(t0, (t) => arcC(GTW, t, t0 - 0.2, T14 + 0.2, L, [1.5, 1.7, 4.8], -0.3, 0.2, { fov: 40, dl: [0, -0.6, 0] }), 'ms'),
    (u, t) => { reset(); gateOn({ open: 0, lock: t > Tplay + 0.15 ? 1 : 0, cross: smooth(Tmatch - 0.1, Tno + 0.1, t), sign: smooth(Tlimit - 0.15, Tagain + 0.25, t) });
      GMAN.place(cam, GTW(0.9, 0, 0.75), gry + PI * 0.15, 'idle', [[0, 'neutral'], [Tlimit, 'sad']], t, { still: true, k2cam: 0.6, hl: [-0.35, lerp(1.08, 0.95, smooth(Tplay, Tplay + 0.3, t)), 0.35], hr: [0.25, 0.9, 0.2] }); },
    O({ place: GPLACE, focusOn: GMAN, ...G({ board: bd(654, 5), crowd: 0, wet: 0.4 }) }));
  fx(Tplay + 0.15, 'impact', () => GTW(0.05, 1.1, 0.15), 0.3); fx(Tagain + 0.25, 'dust', () => GTW(0.3, 0.05, 0.4), 0.6); }

// ================================================================ [14] "Would you have missed the boat to finish it?"
const TWould = wt(14, 'Would', 0.02), Tfinish = wt(14, 'finish', 0.65);
{ const t0 = T14 - 0.05, RX = -56, rp = LM.rail(RX, 1), BP2 = V(rp.x, LM.deckY, rp.z - 0.55), L = [BP2.x, BP2.y + 1.45, BP2.z];
  shot(t0, 'sunset', camT(t0, (t) => arcC(LW, t, t0 - 0.1, DUR + 0.3, L, [BP2.x + 3.2, BP2.y + 1.7, BP2.z - 1.3], 0.42, 0.3, { fov: 40, rise: 0.3 }), 'ms'),
    (u, t) => { reset(); LIN.userData.shore(240 + 9 * (t - t0), 0.35); LM.funnels.forEach((f, i) => { FUNSM[i].at.copy(LW(f.x, f.y, f.z)); FUNSM[i].update(t + i * 1.7, true); });
      const turn = smooth(TWould - 0.25, TWould + 0.3, t);
      BATTER.place(cam, LW(BP2.x, BP2.y, BP2.z), lerp(0.2, PI * 0.5 + 0.4, turn), 'idle', [[0, 'sad'], [TWould, 'neutral'], [Tfinish, 'smug']], t, { still: true, k2cam: lerp(0.15, 0.85, turn), hl: turn < 0.5 ? [-0.3, 1.1, 0.35] : [-0.25, 0.95, 0.05], hr: turn < 0.5 ? [0.3, 1.1, 0.35] : [0.4, 1.12 + 0.03 * Math.sin(t * 4), 0.36] });
      BATTER.body.rotation.z = 0.02 * Math.sin(t * 1.3); BAT.visible = false; pads(); },
    O({ place: 'b_liner', xf: true, focusOn: BATTER, sunYaw: 1 })); }

X.P061.B = { MAP, STN, LIN, LNG, GPLACE, STANDIN };
}
