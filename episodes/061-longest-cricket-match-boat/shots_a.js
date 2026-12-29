// Ep 061 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB through wt(), with fractional fallbacks) and every animated value is a pure function of t.
// Every hold has a linear camera move (arc, push or track), and somebody or something moves in every shot.
// [0] A0a frame 1: the England batter at the crease plays shot after shot, front three-quarter, the scoreboard's DAY plate flipping over
//     behind him; A0b ('however') wide: he keeps batting while the sun races round (shadows sweep, a dip to night) and the DAY plate
//     keeps turning; A0c ('These') a big calendar on the grass tears off its pages, MARCH 3 to 14, on 'twelve days'; A0d ('and') the
//     batter looks round as an ocean liner glides behind the pavilion, its horn steams on 'boat'.
// [1] A1a ('Normally') a match in play, the calendar flips DAY 1 to DAY 5 on 'five days'; A1b ('If') the umpire lifts the bails, a
//     scorecard pops up and a DRAW stamp slams on 'draw'.
// [2] (1939) A2a the packed ground and the pavilion, the umpires walking out; A2b ('England') the two captains step up to the table on the
//     balcony; A2c ('agreed') they shake hands over the document, then the South African holds up NO TIME LIMIT on 'no time limit'.
// [3] A3a the umpire checks his pocket watch, shrugs on 'until' and throws it away on 'won' (it bounces on the grass); A3b ('Days')
//     the fielders sit down on the grass one by one on 'Days', 'weeks', 'whatever'.
// [4] (DAY 4) A4a South Africa's batter drives and runs, the board climbing to 530; A4b ('Then') England's batter cuts, 316; A4c
//     ('Then' 2) South Africa again, 481, the bowler slumps.
// [5] A5a rain pours, the players run off with sweaters over their heads, umbrellas go up; A5b ('heavy') three ground staff push the heavy
//     roller over the wet pitch; A5c ('So') the sun is back, the pitch shines flat, the batter taps it and grins.
// [6] (DAY 7) A6a the scoreboard: a scoreboard hand hangs TARGET, the red number rolls up to 696 on 'six hundred and ninety-six';
//     A6b ('No') the England batter's jaw drops and his bat slips.
// Registered on X.P061 for shots_b.js (before any shot code):
//   X.P061 = { DB (prototypes/ricks-look/durban1939.js), sets { GROUND }, names { ground: 'kingsmead' },
//     cast { BAT_E (England batter, speaker 'batter'), RUN_E (his partner), BAT_SA, RUN_SA, BOWLER (speaker 'bowler'), CAP_E (speaker
//       'captain'), CAP_SA, KEEP (SA keeper), FE [3] (England fielders), FSA [3] (SA fielders), UMP [2], STAFF [3], FANS [2], all },
//     props { BAT [3], BALL, CAL (calendar), LINER, WATCH, TABLE (balcony doc table), CARD (scorecard), STAMP, ROLLER, PLATE },
//     helpers { talkOn (re-arms the three speakers' mouth tracks), wt, lin, raw, arcC, S_, GW (ground-local -> world), hud, batIn, stroke, ballIn, ballAt, inHand, facing, reset, pop,
//       groundState, bowl(c, t, tRel, o), runBetween(c, t, t0, t1, dir, o), dayAt }, T (key times), bounds }
import * as DB from '../../prototypes/ricks-look/durban1939.js';
import * as DBb from '../../prototypes/ricks-look/durban1939b.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, fx, makeSticky } = X;
try { await document.fonts.load('800 100px Poppins'); await document.fonts.load('900 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P061 = X.P061 || {}; X.P061.DB = DB;
const PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ws') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, arc: 0, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };
// orbit of the eye P about the look point L (set coords via W): dAz radians across [ta, tb], push = share of the distance closed
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38, dof: o.dof }; };

// ---------------- the ground ----------------
const GROUND = X.SETS.kingsmead || X.addSet('kingsmead', await DB.kingsmead(THREE)); GROUND.userData.cam = cam; GROUND.userData.kind = 'kingsmead';
const GU = GROUND.userData, GM = GU.marks, GW = (x, y, z) => wp(GROUND, V(x, y, z)), H = DB.HALF;
Object.assign(X.P061, { sets: { GROUND }, names: { ground: 'kingsmead' } });

// ---------------- cast ----------------
const mk = (spec, name, kind) => { const c = X.addCast(makeSticky(THREE, spec)); c.qaName = name; if (kind) DB.dress(X, c, kind); return c; };
const BAT_E = mk(DB.batterSpec(), 'batE', 'bat'), RUN_E = mk(DB.batterSpec({ seed: 3906, hair: '#c8a060' }), 'runE', 'bat'), BAT_SA = mk(DB.saBatterSpec(), 'batSA', 'bat'), RUN_SA = mk(DB.saBatterSpec({ seed: 3907, tache: false, hair: '#6a3a1a' }), 'runSA', 'bat');
const BOWLER = mk(DB.bowlerSpec(), 'bowler'), CAP_E = mk(DB.engCaptainSpec(), 'capE', 'cap'), CAP_SA = mk(DB.saCaptainSpec(), 'capSA', 'cap'), KEEP = mk(DB.fielderSpec(5), 'keeper', 'keeper');
const FE = [0, 1, 2].map(i => mk(DB.batterSpec({ seed: 3950 + i, hair: ['#2a1a12', '#8a5a2a', '#4a2c18'][i], tache: i === 1, tacheC: '#4a2c18' }), 'fe' + i, 'cap'));
const FSA = [0, 1, 2].map(i => mk(DB.fielderSpec(i), 'fsa' + i, 'cap'));
const UMP = [0, 1].map(i => mk(DB.umpireSpec(i), 'ump' + i, 'ump')), STAFF = [0, 1, 2].map(i => mk(DB.staffSpec(i), 'staff' + i, 'cap')), FANS = [0, 1].map(i => mk(DB.fanSpec(i), 'fan' + i));
const ALL = [BAT_E, RUN_E, BAT_SA, RUN_SA, BOWLER, CAP_E, CAP_SA, KEEP, ...FE, ...FSA, ...UMP, ...STAFF, ...FANS];
// speakers (their lines are in B's beats): mouths follow mouth.json, or the timeline's word times until the mix exists
const talkOn = () => { BOWLER.setTalk(X.talk('bowler')); CAP_E.setTalk(X.talk('captain')); BAT_E.setTalk(X.talk('batter')); }; talkOn();   // shots never null these (B: call X.P061.helpers.talkOn() if you reset talk)
Object.assign(X.P061, { cast: { BAT_E, RUN_E, BAT_SA, RUN_SA, BOWLER, CAP_E, CAP_SA, KEEP, FE, FSA, UMP, STAFF, FANS, all: ALL } });

// ---------------- props ----------------
const P = (o) => X.addProp(o);
// the hook liner is agent B's procedural SS GOLDEN CAPE (DBb.linerSet's ship group, built here as our own copy so the two
// shots never share an object); funnel tops are ship-local. Falls back to the simpler DB.liner if B's module changes.
const bLiner = () => { try { const S = DBb.linerSet(THREE), sh = S.userData.ship; sh.removeFromParent(); sh.position.set(0, 0, 0); sh.userData.funnels = S.userData.marks.funnels.map(v => v.clone()); sh.userData.bLiner = true; return sh; } catch (e) { console.warn('bLiner fallback', e); return DB.liner(THREE); } };
const BAT = [0, 1, 2].map(() => P(DB.bat(X))), BALL = P(DB.ball(X, 0.07)), CAL = P(DB.calendar(THREE)), LINER = P(bLiner()), WATCH = P(DB.pocketWatch(THREE)), TABLE = P(DB.docTable(THREE));
const CARD = P(DB.scorecard(THREE)), STAMP = P(DB.stamp(THREE)), ROLLER = P(DB.roller(THREE)), PLATE = P((() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshStandardMaterial({ color: '#f6f2e6', roughness: 0.7, side: THREE.DoubleSide })); g.add(m); g.traverse(q => (q.userData.noCheck = true)); return g; })());
const SWEAT = [0, 1, 2].map(() => P((() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.42), new THREE.MeshStandardMaterial({ color: '#f2efe6', roughness: 0.9 })); g.add(m); g.traverse(q => (q.userData.noCheck = true)); return g; })()));
Object.assign(X.P061, { props: { BAT, BALL, CAL, LINER, WATCH, TABLE, CARD, STAMP, ROLLER, PLATE } });
X.INSIDE = X.INSIDE || [];

// ---------------- helpers ----------------
const reset = () => { for (const c of ALL) { c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); } BALL.scale.setScalar(1); BALL.userData.spin.rotation.set(0, 0, 0); };
const facing = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const camDir = V(0, 0, 0), camR = V(0, 0, 0), camU = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), UPV = V(0, 1, 0);
const hud = (m, sx, sy, wFrac, k = 1, o = {}) => { if (k <= 0) { m.visible = false; return m; } const d = o.d ?? 2.2, vh = 2 * d * Math.tan(cam.fov * PI / 360), vw = vh * X.W / X.H; cam.getWorldDirection(camDir); camR.set(1, 0, 0).applyQuaternion(cam.quaternion); camU.set(0, 1, 0).applyQuaternion(cam.quaternion);
  m.visible = true; m.position.copy(cam.position).addScaledVector(camDir, d).addScaledVector(camR, (sx / 1080 - 0.5) * vw).addScaledVector(camU, (0.5 - sy / 1920) * vh); m.quaternion.copy(cam.quaternion); if (o.rot) m.rotateZ(o.rot);
  const w0 = o.w0 ?? 1; m.scale.setScalar(wFrac * vw * k / w0); m.traverse(q => { q.userData.noDepth = true; }); m.updateMatrixWorld(true); return m; };
const SQ = new THREE.Quaternion(), SE = new THREE.Euler();
const inHand = (c, side, m, o = {}) => { c.root.updateMatrixWorld(true); m.visible = true; const h = c.handWorld(side); m.position.copy(h); if (o.off) m.position.add(o.off); c.root.getWorldQuaternion(m.quaternion); if (o.rot) m.quaternion.multiply(SQ.setFromEuler(SE.set(...o.rot))); if (o.s) m.scale.setScalar(o.s); m.updateMatrixWorld(true); return m; };
// a bat in a hand (052): ang 0 = blade straight down, + = blade out to the viewer's right, PI = up
const right = () => camR.setFromMatrixColumn(cam.matrixWorld, 0);
const batIn = (b, c, side, ang, near = 0.07) => { c.handWorld(side, v1); right(); const dir = v2.copy(camR).multiplyScalar(Math.sin(ang)).addScaledVector(UPV, -Math.cos(ang)); const to = V(0, 0, 0).copy(cam.position).sub(v1).normalize(); const top = v1.clone().addScaledVector(dir, -0.13).addScaledVector(to, near); DB.holdBat(b, top, top.clone().add(dir), cam); b.updateMatrixWorld(true); };
const batFree = (b, p, ang) => { right(); const dir = V(0, 0, 0).copy(camR).multiplyScalar(Math.sin(ang)).addScaledVector(UPV, -Math.cos(ang)); const top = p.clone().addScaledVector(dir, -0.46); DB.holdBat(b, top, top.clone().add(dir), cam); b.updateMatrixWorld(true); };
const ballAt = (p, turn = 0) => { BALL.visible = true; BALL.position.copy(p); BALL.userData.spin.rotation.x = turn; BALL.updateMatrixWorld(true); };
const ballIn = (c, side) => { BALL.visible = true; c.handWorld(side, BALL.position); v2.copy(cam.position).sub(BALL.position).normalize(); BALL.position.addScaledVector(v2, 0.06); BALL.updateMatrixWorld(true); };
// one stroke: the bat angle and the hands for a hit at tHit (stance -> backlift -> swing through -> follow-through -> back to the stance)
const STANCE = 0.42;
const strokeAng = (t, tHit, o = {}) => { const u = t - tHit, back = o.back ?? 2.35, thru = o.thru ?? -1.85;
  if (u < -0.55 || u > 1.2) return STANCE + 0.06 * Math.sin(t * 5.2);
  if (u < -0.14) return lerp(STANCE, back, ease(-0.55, -0.14, u)); if (u < 0.22) return lerp(back, thru, ease(-0.14, 0.22, u)); return lerp(thru, STANCE, ease(0.5, 1.2, u)); };
const handsFor = (ang, t) => { const up = Math.max(0, (1 - Math.cos(ang)) / 2), x = 0.1 + 0.27 * Math.sin(ang), y = 0.93 + 0.46 * up + 0.01 * Math.sin(t * 2.1);
  return { hr: [x, y, 0.3], hl: [x - 0.06 * Math.cos(ang) - 0.02, y + 0.09 * Math.cos(ang) + 0.04, 0.29] }; };
// the batter at the crease: stance taps, strokes at the times in hits[], bat in the right hand
const stroke = (c, b, p, ry, t, hits, expr, o = {}) => { let ang = STANCE + 0.06 * Math.sin(t * 5.2); for (const h of hits) if (t > h - 0.6 && t < h + 1.25) ang = strokeAng(t, h, o); const hd = handsFor(ang, t);
  const lean = 0.08 * Math.sin(clamp(ang - STANCE, -1, 1) * 1.2); c.place(cam, p, ry, 'idle', expr, t, { still: true, k2cam: o.k2cam ?? 0.7, ...hd, fl: [-0.16, 0.05, 0.02], fr: [0.16, 0.05, -0.02], ...(o.place || {}) }); c.body.rotation.z = -lean;
  DB.trackPads(c, cam); batIn(b, c, 'r', ang); return ang; };
// the ball for a hit at tHit: from the bowler's hand (z +H), bounce, onto the bat, then away along dir (world unit vector, metres a second)
const ballFor = (t, tHit, batP, dir, o = {}) => { const u = t - tHit, sp = o.speed ?? 24, rel = GW(-0.3, 2.15, H - 1.0), bnc = GW(batP.x - GROUND.position.x + 0.05, 0.04, batP.z + 3.4), hit = batP.clone().add(V(0.25, 0.55, 0.45));
  const d1 = rel.distanceTo(bnc), d2 = bnc.distanceTo(hit), T1 = d1 / sp, T2 = d2 / (sp * 0.85), tb = -T2 - T1;
  if (u < tb) return null; if (u < -T2) { const k = (u - tb) / T1; return rel.clone().lerp(bnc, k); } if (u < 0) { const k = (u + T2) / T2; const q = bnc.clone().lerp(hit, k); q.y += 0.35 * Math.sin(k * PI) * 0.5; return q; }
  if (u > (o.fly ?? 1.2)) return null; const q = hit.clone().addScaledVector(dir, u * (o.out ?? 22)); q.y += (o.up ?? 9) * u - 4.9 * u * u; if (q.y < 0.07) q.y = 0.07 + Math.abs(Math.sin(u * 7)) * 0.3 * Math.exp(-u * 2); return q; };
// the bowler's action: run in from the end of his run-up over [tRel - 1.6, tRel], deliver at tRel, follow through
const bowl = (c, t, tRel, o = {}) => { const a = GW(-0.6, 0, H + 9), b = GW(-0.4, 0, H + 0.4), u = t - tRel, ex = o.expr || 'focus';
  if (u < -0.35) { c.walkTo(cam, a, b, t, tRel - 1.9, tRel - 0.05, PI, 'idle', ex, t, { run: true, k2cam: 0.6, ry0: PI }); return; }
  const k = clamp((u + 0.35) / 0.55), arm = k < 0.6 ? lerp(-0.4, 3.0, k / 0.6) : lerp(3.0, 5.2, (k - 0.6) / 0.4), s = Math.sin(arm), cc = Math.cos(arm);
  const p = b.clone().add(V(0, 0, -0.8 * ease(-0.2, 0.6, u))); c.place(cam, p, PI, 'idle', ex, t, { still: true, k2cam: 0.55, hr: [0.18 + 0.5 * s * 0.6, 1.4 - 0.62 * cc, 0.25], hl: [-0.4, 1.3 + 0.3 * (1 - k), 0.25], fl: [-0.14, 0.05, 0.1], fr: [0.14, 0.05 + 0.2 * Math.max(0, Math.sin(k * PI)), -0.1] }); c.body.rotation.x = 0.25 * Math.sin(k * PI);
  if (u < 0) ballIn(c, 'r'); };
// running between the wickets: from end `from` (0 = batter's end) to the other over [t0, t1], bat carried forward
const runBetween = (c, b, t, t0, t1, from, o = {}) => { const A0 = GW(o.x ?? 0.55, 0, from ? H - 1.4 : -H + 1.4), B0 = GW(o.x ?? 0.55, 0, from ? -H + 1.4 : H - 1.4), ry = from ? PI : 0;
  c.walkTo(cam, A0, B0, t, t0, t1, ry, 'idle', o.expr || 'focus', t, { run: true, k2cam: 0.55, step: 0.95, hr: [0.3, 0.95, 0.35], ry0: ry, still: true }); DB.trackPads(c, cam); if (b) batIn(b, c, 'r', 1.25); };
// scoreboard and ground state for a shot (each value a number / object or fn(t))
const gs = (o = {}) => ({ ground: { crowd: 0.45, mood: 'idle', ...o } });
const dayAt = (t, t0, t1, d0, d1) => { const x = d0 + (d1 - d0) * clamp((t - t0) / (t1 - t0)), d = Math.floor(x), f = x - d; return { day: Math.min(d, d1), dayNext: Math.min(d + 1, d1), flip: d >= d1 ? 0 : clamp((f - 0.45) / 0.5) }; };
X.P061.helpers = { talkOn, wt, lin, raw, arcC, S_, GW, hud, batIn, batFree, stroke, ballFor, ballIn, ballAt, inHand, facing, reset, pop, gs, bowl, runBetween, dayAt };

// ---------------- key times ----------------
const T = { b0: 0, however0: wt(0, 'however', 0.34), These0: wt(0, 'These', 0.52), twelve0: wt(0, 'twelve', 0.67), days0: wt(0, 'days', 0.7), and0: wt(0, 'and', 0.75), boat0: wt(0, 'boat', 0.83),
  b1: TB(1), stops1: wt(1, 'stops', 0.33), five1: wt(1, 'five', 0.45), days1: wt(1, 'days', 0.5), If1: wt(1, 'If', 0.56), won1: wt(1, 'won', 0.73), draw1: wt(1, 'draw', 0.93),
  b2: TB(2), England2: wt(2, 'England', 0.28), agreed2: wt(2, 'agreed', 0.5), no2: wt(2, 'no', 0.77), limit2: wt(2, 'limit', 0.84),
  b3: TB(3), carry3: wt(3, 'carry', 0.1), until3: wt(3, 'until', 0.26), won3: wt(3, 'won', 0.47), Days3: wt(3, 'Days', 0.56), weeks3: wt(3, 'weeks', 0.64), whatever3: wt(3, 'whatever', 0.72),
  b4: TB(4), Then4: wt(4, 'Then', 0.34), Then4b: wt(4, 'Then', 0.58, 2), again4: wt(4, 'again', 0.9),
  b5: TB(5), heavy5: wt(5, 'heavy', 0.25), roller5: wt(5, 'roller', 0.32), flattening5: wt(5, 'flattening', 0.43), So5: wt(5, 'So', 0.64), perfect5: wt(5, 'perfect', 0.76), batting5: wt(5, 'batting', 0.88),
  b6: TB(6), six6: wt(6, 'six', 0.13), ninety6: wt(6, 'ninety-six', 0.27), runs6: wt(6, 'runs', 0.4), No6: wt(6, 'No', 0.5), scored6: wt(6, 'scored', 0.68), innings6: wt(6, 'innings', 0.9), b7: TB(7) };
X.P061.T = T;
const MIN = 1.2, fit = (b) => { const r = b.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = Math.max(r[i], r[i - 1] + MIN); for (let i = r.length - 2; i > 0; i--) r[i] = Math.min(r[i], r[i + 1] - MIN); return r; };
const B0 = fit([0, T.however0 - 0.12, T.These0 - 0.1, T.and0 - 0.08, T.b1 + 0.05]);
const B1 = fit([B0.at(-1), T.If1 - 0.1, T.b2 - 0.05]);
const B2 = fit([B1.at(-1), T.England2 - 0.1, T.agreed2 - 0.12, T.b3]);
const B3 = fit([T.b3, T.Days3 - 0.15, T.b4 - 0.05]);
const B4 = fit([B3.at(-1), T.Then4 - 0.08, T.Then4b - 0.08, T.b5 - 0.05]);
const B5 = fit([B4.at(-1), Math.max(T.heavy5 - 0.1, T.b5 + 1.25), T.So5 - 0.1, T.b6 - 0.05]);
const B6 = fit([B5.at(-1), T.No6 - 0.12, T.b7]);
X.P061.bounds = { B0, B1, B2, B3, B4, B5, B6 };

// ---------------- shared staging ----------------
const BATP = GM.bat, batW = () => GW(BATP.x, 0, BATP.z), KEEPW = () => GW(GM.keeper.x, 0, GM.keeper.z);
const keeper = (t, o = {}) => { const p = KEEPW(), k = 0.5 + 0.5 * Math.sin(t * 1.7); KEEP.place(cam, p, 0, 'idle', o.expr || 'focus', t, { still: true, k2cam: 0.5, hl: [-0.2, 0.75 + 0.05 * k, 0.4], hr: [0.2, 0.75 + 0.05 * k, 0.4], fl: [-0.22, 0.27, 0.05], fr: [0.22, 0.27, 0.05] }); KEEP.body.position.y = -0.22; KEEP.body.rotation.x = 0.25; DB.trackPads(KEEP, cam); };
const umpireAt = (c, p, t, pose = 'idle', expr = 'neutral', o = {}) => { c.place(cam, p, o.ry ?? facing(p, o.off ?? 0.2), pose, expr, t, { k2cam: 0.7, ...o }); };
const fielder = (c, i, t, o = {}) => { const m = GM.field[i], p = GW(m.x, 0, m.z), cr = 0.5 + 0.5 * Math.sin(t * 1.9 + i); c.place(cam, p, o.ry ?? facing(p, 0.3), o.pose || 'idle', o.expr || 'focus', t, o.still === false ? {} : { k2cam: 0.6, hl: [-0.24, 0.85 + 0.06 * cr, 0.3], hr: [0.24, 0.85 + 0.06 * cr, 0.3] }); if (!o.pose) { c.body.rotation.x = 0.18; c.body.position.y = -0.05; } };
const board0 = (o) => (t) => ({ title: 'SOUTH AFRICA v ENGLAND', total: 0, wkts: 0, day: 1, ...(typeof o === 'function' ? o(t) : o) });
const cdn = (n) => String(Math.round(n));

// ================= BEAT 0: "Try playing one cricket match until somebody wins, however long it takes. These players kept going for twelve days, and then a boat got in the way."
const HITS0 = [0.42, 1.75, 3.05, 4.3];   // the batter's strokes (absolute; the first one lands inside the first half second)
const DAYS0 = (t) => dayAt(t, 0.15, T.days0 + 0.2, 1, 12);
const BOARD0 = board0((t) => { const d = DAYS0(t); return { title: 'ENGLAND BATTING', total: cdn(lerp(12, 654, clamp(t / (T.days0 + 0.2)))), wkts: Math.min(5, Math.floor(clamp(t / (T.days0 + 0.2)) * 6)), ...d }; });
const SUNYAW = (t0) => (t) => 105 + (t - t0) * 160, NIGHT = (t0, t1) => (t) => 1 - 0.45 * Math.pow(Math.sin(PI * clamp((t - t0) / (t1 - t0))), 2);
const clock0 = (t) => 9 + t * 3.5;
const hookBat = (t, o = {}) => { const p = batW(); stroke(BAT_E, BAT[0], p, 0, t, HITS0, o.expr || [[0, 'focus'], [0.5, 'grin'], [2.0, 'focus'], [3.2, 'grin']], { k2cam: 0.72 }); keeper(t);
  let bp = null; for (const h of HITS0) { const q = ballFor(t, h, p, V(0.55, 0, 0.83).normalize(), { up: 7 }); if (q) bp = q; } if (bp) ballAt(bp, t * 30); };
// A0a frame 1 (0 - 'however'): front three-quarter mid-shot, the batter drives, the board behind his shoulder flipping DAY plates; slow arc
{ const t0 = B0[0], t1 = B0[1], L0 = [BATP.x - 0.1, 1.3, BATP.z - 0.3];
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1 + 0.4, L0, [L0[0] + 1.3, 1.45, L0[2] + 3.6], 0.34, 0.1, { fov: 40, dof: 0, dl: [0, 0.25, 0] }), 'ms'),
    (u, t) => { reset(); hookBat(t); }, S_('kingsmead', { focusOn: BAT_E, dofType: 'ms', ...gs({ board: BOARD0, clock: clock0, crowd: 0.7, mood: 'cheer' }) }));
  for (const h of HITS0.slice(0, 2)) fx(h + 0.01, 'impact', () => batW().add(V(0.3, 0.6, 0.5)), 0.35); }
// A0b ('however' - 'These'): wide and low from cover: the batter keeps batting while the sun races round (shadows sweep, a quick dip to
// night) and the DAY plate keeps turning; crane up a little toward the board
{ const t0 = B0[1], t1 = B0[2];
  shot(t0, 'day', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(lerp(8.0, 5.4, k), lerp(1.0, 3.0, k), BATP.z + lerp(8.8, 6.9, k)), l: GW(lerp(-8.0, -8.9, k), lerp(2.0, 4.8, k), BATP.z - 16), fov: 46, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); hookBat(t, { expr: 'focus' }); umpireAt(UMP[0], GW(GM.umpire.x, 0, GM.umpire.z), t, 'idle', 'bored'); fielder(FSA[0], 2, t); fielder(FSA[1], 5, t); },
    S_('kingsmead', { focusOn: BAT_E, dofType: 'ws', toneYaw: SUNYAW(t0), expMul: NIGHT(t0 + 0.2, t1 - 0.1), xf: true, ...gs({ board: BOARD0, clock: (t) => clock0(t) + (t - t0) * 6, crowd: 0.6, mood: 'cheer' }) })); }
// A0c ('These' - 'and'): the calendar on its easel on the grass, the game going on behind it; its pages tear off MARCH 3, 4 ... 14
const CALC = [6.5, 1.6, 0.5], CALP = [4.26, 0, -4.52];
const calDay = (i) => ['MARCH', String(3 + i)];
{ const t0 = B0[2], t1 = B0[3], tA = t0 + 0.05, tB = T.days0 + 0.25;
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, [3.15, 1.5, -5.02], CALC, -0.22, 0.12, { fov: 42, dof: 0, dl: [0, 0.1, 0] }), 'ms'),
    (u, t) => { reset(); const x = 11 * clamp((t - tA) / (tB - tA)), i = Math.floor(x), f = x - i; CAL.visible = true; CAL.position.copy(GW(...CALP)); CAL.scale.setScalar(0.8); CAL.rotation.set(0, facing(CAL.position, 0), 0); CAL.userData.show(calDay, Math.min(11, i + (f > 0.02 ? 1 : 0)), i >= 11 ? 1 : f < 0.02 ? 1 : f * 1.4); CAL.updateMatrixWorld(true);
      hookBat(t, { expr: 'focus' }); fielder(FSA[0], 0, t); },
    S_('kingsmead', { dofType: 'ms', ...gs({ board: BOARD0, clock: clock0, crowd: 0.6 }) }));
  fx(T.twelve0 + 0.05, 'sparkle', () => GW(CALP[0], 2.2, CALP[2] + 0.2), 0.5); }
// A0d ('and' - beat 1): from the field the batter looks round over his shoulder; behind the pavilion an ocean liner glides past and
// sounds its horn (steam from the funnel) on 'boat'; he gapes. Craning up slowly so the funnels rise over the pavilion roof
const LINER_X = -300, LINER_S = 3.0, linerAt = (t) => { LINER.visible = true; LINER.scale.setScalar(LINER.userData.bLiner ? 2.4 : LINER_S); LINER.position.copy(GW(LINER_X, LINER.userData.bLiner ? 3 : -2, lerp(60, -30, clamp((t - T.and0 + 0.4) / 2.8)))); LINER.rotation.set(0, PI / 2, 0); LINER.updateMatrixWorld(true); };
const funnel = (i) => LINER.localToWorld(LINER.userData.funnels[i].clone());
{ const t0 = B0[3], t1 = B0[4], BP = [BATP.x, 0, BATP.z];
  shot(t0, 'day', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(BP[0] + lerp(2.9, 2.5, k), lerp(1.35, 1.6, k), BP[2] + lerp(0.35, 0.65, k)), l: GW(-60, lerp(5.5, 8.0, k), BP[2] + lerp(-5, -11, k)), fov: 44, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); linerAt(t); const p = batW(), look = ease(T.and0 - 0.1, T.and0 + 0.3, t);
      BAT_E.place(cam, p, facing(p, lerp(0.2, -0.55, look)), 'idle', [[0, 'focus'], [T.boat0 + 0.05, 'shock']], t, { still: true, k2cam: 0.6, hr: [0.14, 0.95, 0.3], hl: [0.06, 1.05, 0.28] }); BAT_E.head.rotation.z = 0.08 * look; DB.trackPads(BAT_E, cam); batIn(BAT[0], BAT_E, 'r', lerp(STANCE, 0.1, look)); keeper(t, { expr: 'surprised' }); },
    S_('kingsmead', { focusOn: BAT_E, dofType: 'ws', ...gs({ board: BOARD0, clock: clock0, crowd: 0.8, mood: 'stand' }) }));
  for (const [dt, i] of [[0, 0], [0.12, 1]]) fx(T.boat0 + dt, 'steam', () => funnel(i).add(V(0, 6, 0)), 9); fx(T.boat0 + 0.5, 'steam', () => funnel(0).add(V(0, 14, 0)), 12); }

// ================= BEAT 1: "Normally a big cricket match stops after five days. If nobody has won by then, it's a draw."
// A1a (beat 1 - 'If'): a match in play beyond the calendar on its easel; the bowler bowls, the batter blocks; the pages flip DAY 1 .. 5
const CAL1 = [6.8, 0, 4.4], calNum = (i) => ['DAY', String(i + 1)];
const BOARD1 = (t) => ({ title: 'SOUTH AFRICA v ENGLAND', total: cdn(lerp(160, 410, lin(T.b1, T.days1 + 0.3, t))), wkts: 3, ...dayAt(t, T.stops1 - 0.1, T.days1 + 0.25, 1, 5) });
{ const t0 = B1[0], t1 = B1[1], tR = t0 + 1.05, tH = tR + 0.72;
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, [3.2, 1.7, -1.5], [10.5, 2.2, 8.5], -0.14, 0.12, { fov: 44, dof: 0, dl: [0, 0.2, 0] }), 'ws'),
    (u, t) => { reset(); const x = 4 * clamp((t - T.stops1 + 0.1) / (T.five1 + 0.08 - T.stops1 + 0.1)), i = Math.floor(x), f = x - i; CAL.visible = true; CAL.position.copy(GW(...CAL1)); CAL.scale.setScalar(0.75); CAL.rotation.set(0, facing(CAL.position, 0.1), 0); CAL.userData.show(calNum, Math.min(4, i + (f > 0.02 ? 1 : 0)), i >= 4 ? 1 : f < 0.02 ? 1 : f * 1.4); CAL.updateMatrixWorld(true);
      bowl(BOWLER, t, tR); const p = batW(); stroke(BAT_SA, BAT[1], p, 0, t, [tH], 'focus', { back: 1.2, thru: -0.3 }); keeper(t); umpireAt(UMP[0], GW(GM.umpire.x, 0, GM.umpire.z), t, 'idle', 'neutral');
      const q = ballFor(t, tH, p, V(0.2, 0, 1).normalize(), { up: 1, out: 6 }); if (q) ballAt(q, t * 30); fielder(FE[0], 1, t); fielder(FE[1], 0, t); },
    S_('kingsmead', { dofType: 'ws', xf: true, ...gs({ board: BOARD1, crowd: 0.5 }) })); }
// A1b ('If' - beat 2): the umpire lifts the bails off at the end; a scorecard pops up and a DRAW stamp comes down on it on 'draw'
const UB = [0.12, 0, H + 0.55];
{ const t0 = B1[1], t1 = B1[2], tL = T.won1 - 0.15, tC = clamp(T.won1 + 0.35, t0 + 0.4, T.draw1 - 0.35);
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, [UB[0] - 0.47, 1.25, UB[2] - 0.17], [UB[0] + 0.73, 1.5, UB[2] - 3.57], -0.3, 0.12, { fov: 42, dof: 0, dl: [0, 0.2, 0] }), 'ms'),
    (u, t) => { reset(); const p = GW(...UB), k = ease(tL - 0.3, tL + 0.05, t), up = ease(tL + 0.05, tL + 0.45, t);
      umpireAt(UMP[0], p, t, 'idle', [[0, 'neutral'], [tL + 0.2, 'smug']], { ry: facing(p, 0.1), still: true, hr: [0.1 + 0.36 * up, lerp(0.95, 0.78, k) + 1.15 * up, lerp(0.3, 0.5, k) - 0.2 * up], hl: [-0.1 - 0.36 * up, lerp(0.95, 0.78, k) + 1.15 * up, lerp(0.3, 0.5, k) - 0.2 * up] });
      const S1 = GU.stumps[1]; if (up > 0) { S1.updateMatrixWorld(true); const inv = S1.matrixWorld.clone().invert(); S1.userData.bails.forEach((bl, i) => { const h = UMP[0].handWorld(i ? 'r' : 'l'); bl.position.copy(h.applyMatrix4(inv)); bl.position.y += 0.03; bl.rotation.set(0, 0, 0); }); }
      const kc = pop(tC, t, 0.2); hud(CARD, 800, 860, 0.34, kc, { w0: 0.42, rot: -0.05 }); CARD.userData.stamp(t < T.draw1 ? 0 : ease(T.draw1, T.draw1 + 0.12, t));
      const sd = ease(T.draw1 - 0.3, T.draw1, t) * (1 - ease(T.draw1 + 0.15, T.draw1 + 0.45, t)); hud(STAMP, 815, lerp(560, 810, sd), 0.24, kc > 0 ? clamp((t - tC - 0.1) * 5) : 0, { w0: 0.36, d: 2.1 }); },
    S_('kingsmead', { focusOn: UMP[0], dofType: 'ms', ...gs({ board: { title: 'SOUTH AFRICA v ENGLAND', total: 410, wkts: 3, day: 5 }, crowd: 0.4 }) }));
  fx(T.draw1 + 0.01, 'impact', () => { cam.getWorldDirection(camDir); return cam.position.clone().addScaledVector(camDir, 2.0); }, 0.25); }

// ================= BEAT 2 (1939): "But in nineteen thirty-nine, England and South Africa agreed their final match would have no time limit at all."
// A2a (beat 2 - 'England'): the packed ground and the pavilion, flag flying, crowd up; the two umpires walk out of the gate onto the grass
{ const t0 = B2[0], t1 = B2[1], G0 = GM.gate;
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, [-68, 6.0, 1.5], [-33, 7.0, 18], 0.34, 0.16, { fov: 46, dof: 0, rise: -1.5 }), 'ws'),
    (u, t) => { reset(); UMP.forEach((c, i) => { const a = GW(G0.x + 0.5, 0, G0.z + (i ? -0.7 : 0.7)), b = GW(G0.x + 6.5, 0, G0.z + (i ? -1.6 : 1.6)); c.walkTo(cam, a, b, t, t0 - 0.6, t1 + 1.5, PI / 2, 'idle', 'neutral', t, { k2cam: 0.6, step: 0.62 }); }); },
    S_('kingsmead', { dofType: 'ws', xf: true, ...gs({ board: { title: 'SOUTH AFRICA v ENGLAND', total: 0, wkts: 0, day: 1 }, crowd: 0.9, mood: 'cheer' }) })); }
// the balcony: the table between two posts (z 1.05), the captains behind it; camera outside the rail, high enough to see over it
const TBZ = 1.05, TBX = -DB.PAV_X + 1.1, BY = DB.BAL_Y, tableOn = () => { TABLE.visible = true; TABLE.position.copy(GW(TBX, BY, TBZ)); TABLE.rotation.set(0, PI / 2, 0); TABLE.updateMatrixWorld(true); };
const CPX = TBX - 0.75, capE0 = GW(CPX, BY, TBZ + 0.46), capS0 = GW(CPX, BY, TBZ - 0.46);
const docRest = () => { const d = TABLE.userData.doc; d.position.set(0, 0.794, 0.05); d.rotation.set(-PI / 2, 0, 0); d.scale.setScalar(1); };
// A2b ('England' - 'agreed'): the two captains stride in from either side to the table
{ const t0 = B2[1], t1 = B2[2];
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, [CPX + 0.3, BY + 1.15, TBZ], [TBX + 4.6, BY + 2.9, TBZ + 0.2], 0.09, 0.07, { fov: 48, dof: 0 }), 'ms'),
    (u, t) => { reset(); tableOn(); docRest();
      CAP_E.walkTo(cam, GW(CPX, BY, TBZ + 2.0), capE0, t, t0 - 0.25, t1 - 0.15, PI / 2 + 0.5, 'idle', [[0, 'neutral'], [t1 - 0.3, 'happy']], t, { k2cam: 0.7, step: 0.6 });
      CAP_SA.walkTo(cam, GW(CPX, BY, TBZ - 2.0), capS0, t, t0 - 0.15, t1 - 0.1, PI / 2 - 0.5, 'idle', [[0, 'neutral'], [t1 - 0.3, 'happy']], t, { k2cam: 0.7, step: 0.6 }); },
    S_('kingsmead', { dofType: 'ms', xf: true, ...gs({ crowd: 0.7, mood: 'cheer' }) })); }
// A2c ('agreed' - beat 3): they shake hands over the document; on 'no' the South African lifts it up to the lens: NO TIME LIMIT
{ const t0 = B2[2], t1 = B2[3], tUp = T.no2 - 0.3;
  shot(t0, 'day', raw(t0, (t) => { const c = arcC(GW, t, t0, t1, [CPX + 0.35, BY + 1.25, TBZ], [TBX + 4.0, BY + 2.5, TBZ - 0.1], -0.2, 0.1, { fov: 46, dof: 0 }); const z = ease(tUp, tUp + 0.6, t); c.l.lerp(GW(CPX + 0.45, BY + 1.4, TBZ - 0.2), z * 0.35); return c; }, 'ms'),
    (u, t) => { reset(); tableOn(); const sh = t < tUp - 0.05 ? 0.05 * Math.sin((t - t0) * 13) : 0, up = ease(tUp, tUp + 0.35, t), dn = ease(tUp - 0.25, tUp, t);
      CAP_E.place(cam, capE0, PI / 2 + 0.5, 'idle', [[0, 'happy'], [tUp + 0.2, 'grin']], t, { still: true, k2cam: 0.65, hr: [lerp(0.43, 0.2, dn), lerp(1.12 + sh, 0.95, dn), lerp(0.32, 0.3, dn)], ...(dn > 0.5 ? { pose: 'idle' } : {}) });
      CAP_SA.place(cam, capS0, PI / 2 - 0.5, 'idle', [[0, 'happy'], [T.no2, 'smug']], t, { still: true, k2cam: 0.65, hl: [lerp(-0.43, -0.17, up), lerp(1.12 + sh, 0.95, up), lerp(0.32, 0.42, up)], hr: [lerp(0.25, 0.17, up), lerp(0.95, 0.95, up), lerp(0.2, 0.42, up)] });
      const d = TABLE.userData.doc; d.scale.setScalar(1); if (up <= 0) docRest(); else { CAP_SA.root.updateMatrixWorld(true); const a = CAP_SA.handWorld('l'), b = CAP_SA.handWorld('r'), m = a.clone().add(b).multiplyScalar(0.5); const restW = TABLE.localToWorld(V(0, 0.794, 0.05)), w = restW.lerp(m.add(V(0, 0.06, 0)), up);
        TABLE.updateMatrixWorld(true); d.position.copy(TABLE.worldToLocal(w.clone())); const q = new THREE.Quaternion(); TABLE.getWorldQuaternion(q); const wq = new THREE.Quaternion().setFromRotationMatrix(cam.matrixWorld); d.quaternion.copy(q.invert().multiply(wq)); d.scale.setScalar(1 + 0.4 * up); if (up < 1) d.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0)), 1 - up); } },
    S_('kingsmead', { focusOn: CAP_SA, dofType: 'ms', ...gs({ crowd: 0.7, mood: 'cheer' }) }));
  fx(T.no2 + 0.05, 'sparkle', () => TABLE.userData.doc.getWorldPosition(V(0, 0, 0)), 0.45); }

// ================= BEAT 3: "It would carry on until one team won. Days, weeks, whatever it took."
// A3a (beat 3 - 'Days'): the umpire takes out his pocket watch on 'carry', looks, shrugs on 'until', and throws it away on 'won'
const U3 = [1.3, 0, H + 2.3], TH = (t) => t - T.won3 + 0.05;   // TH: seconds since the watch left his hand
const watchFly = (t) => { const u = TH(t), r0 = GW(U3[0] - 0.05, 1.95, U3[2] - 0.05); if (u < 0.75) return r0.clone().add(V(-1.0 * u, 1.6 * u - 4.9 * u * u, -1.3 * u));
  const v = u - 0.75, p0 = r0.clone().add(V(-0.75, 1.2 - 2.76, -0.98)); const bounce = Math.abs(Math.sin(v * 7.5)) * 0.32 * Math.exp(-v * 3.2); return V(p0.x - 0.8 * (1 - Math.exp(-v * 2)), Math.max(GROUND.position.y + 0.06, GROUND.position.y + 0.06 + bounce), p0.z - 1.0 * (1 - Math.exp(-v * 2))); };
{ const t0 = B3[0], t1 = B3[1];
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, [U3[0] - 0.35, 1.3, U3[2] - 0.4], [U3[0] + 1.6, 1.55, U3[2] - 3.9], 0.28, 0.08, { fov: 42, dof: 0, dl: [-0.1, -0.15, -0.2] }), 'ms'),
    (u, t) => { reset(); const p = GW(...U3), out = ease(T.carry3 - 0.2, T.carry3 + 0.15, t), shr = t > T.until3 - 0.05 && t < T.won3 - 0.4, thr = t >= T.won3 - 0.4, k = ease(T.won3 - 0.4, T.won3 + 0.15, t);
      if (thr) umpireAt(UMP[0], p, t, 'throw', [[0, 'bored'], [T.won3 - 0.2, 'grin']], { still: true, k, ry: facing(p, 0.2) });
      else if (shr) umpireAt(UMP[0], p, t, 'shrug', 'bored', { still: true, ry: facing(p, 0.2) });
      else umpireAt(UMP[0], p, t, 'idle', [[0, 'neutral'], [T.carry3 + 0.2, 'focus']], { still: true, ry: facing(p, 0.2), hr: [lerp(0.25, 0.14, out), lerp(0.8, 1.42, out), lerp(0.05, 0.34, out)] });
      WATCH.userData.hands(t * 20); if (TH(t) < 0) { inHand(UMP[0], 'r', WATCH, { off: V(0, 0.06, 0), s: 1.6 }); WATCH.quaternion.copy(cam.quaternion); WATCH.updateMatrixWorld(true); } else { WATCH.visible = true; WATCH.position.copy(watchFly(t)); WATCH.rotation.set(TH(t) * 9, TH(t) * 5, 0); WATCH.scale.setScalar(1.6); WATCH.updateMatrixWorld(true); }
      fielder(FE[2], 5, t); },
    S_('kingsmead', { focusOn: UMP[0], dofType: 'ms', xf: true, ...gs({ crowd: 0.5 }) }));
  fx(T.won3 + 0.7, 'dust', () => watchFly(T.won3 + 0.75), 0.3); }
// A3b ('Days' - beat 4): three fielders in a row on the grass sit down one by one on 'Days', 'weeks', 'whatever'; the last lies back
const SIT3 = [[5.55, 0, 2.1], [6.6, 0, 2.6], [7.65, 0, 3.1]], SITT = [T.Days3, T.weeks3, T.whatever3];
{ const t0 = B3[1], t1 = B3[2];
  shot(t0, 'day', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(lerp(5.7, 7.4, k), lerp(1.05, 0.9, k), lerp(8.9, 8.4, k)), l: GW(lerp(6.1, 7.1, k), 0.8, 2.6), fov: 44, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); FSA.forEach((c, i) => { const p = GW(...SIT3[i]), k = ease(SITT[i] - 0.05, SITT[i] + 0.3, t), ry = facing(p, 0.35 - 0.25 * i);
      if (k <= 0) c.place(cam, p, ry, 'idle', [[0, 'bored']], t, { k2cam: 0.7 });
      else { const lie = i === 2 ? ease(T.whatever3 + 0.55, T.whatever3 + 0.95, t) : 0; c.place(cam, p, ry, lie > 0 ? 'lie' : 'sit', [[0, 'bored'], [SITT[i] + 0.3, i === 2 ? 'sleepy' : 'bored']], t, lie > 0 ? { lie: lerp(0.2, 1.35, lie), seat: 0.2, chin: 0.2, k2cam: 0.6 } : { seat: lerp(0.9, 0.22, k), edge: 0.2, k2cam: 0.7, hl: [-0.24, lerp(0.8, 0.5, k), 0.36], hr: [0.24, lerp(0.8, 0.5, k), 0.36] }); } });
      umpireAt(UMP[1], GW(14, 0, -3), t, 'idle', 'bored', { calm: true }); },
    S_('kingsmead', { dofType: 'ws', ...gs({ crowd: 0.35 }) }));
  SITT.forEach((tt, i) => fx(tt + 0.3, 'dust', () => GW(SIT3[i][0], 0.05, SIT3[i][2]), 0.35)); }

// ================= BEAT 4 (DAY 4): "South Africa batted for days. Then England batted. Then South Africa batted all over again."
const SA_BOARD = (from, to, t0, t1, wk) => (t) => ({ title: 'SOUTH AFRICA BATTING', total: cdn(lerp(from, to, lin(t0, t1, t))), wkts: wk, day: 4 });
// A4a (beat 4 - 'Then'): ahead of South Africa's batter, looking back down the pitch to the board: he drives and runs at the lens, the
// camera backing away with him, the total climbing to 530 behind him; a fielder chases
{ const t0 = B4[0], t1 = B4[1], tH = t0 + 0.5, r0 = tH + 0.32, r1 = tH + 2.7, zs = (t) => lerp(-H + 1.4, H - 1.4, ease(r0, r1, t));
  shot(t0, 'day', raw(t0, (t) => { const z = Math.max(zs(t), BATP.z + 0.2), k = lin(t0, t1, t); return { p: GW(lerp(3.6, 1.9, k), lerp(1.4, 1.75, k), z + lerp(5.6, 4.9, k)), l: GW(lerp(-0.6, -3.4, k), 1.35, z - 5), fov: 42, dof: 0 }; }, 'ms'),
    (u, t) => { reset(); const p = batW(); if (t < r0) stroke(BAT_SA, BAT[1], p, 0, t, [tH], [[0, 'focus'], [tH, 'grin']], { back: 2.4, thru: -2.0 }); else runBetween(BAT_SA, BAT[1], t, r0, r1, 0, { x: 0.05, expr: 'grin' });
      keeper(t); const q = ballFor(t, tH, p, V(-0.62, 0, 0.78).normalize(), { up: 4, out: 20, fly: 2 }); if (q) ballAt(q, t * 30);
      FE[0].walkTo(cam, GW(-4, 0, -3), GW(-12, 0, 6), t, tH + 0.2, tH + 2.6, -PI / 4, 'idle', 'focus', t, { run: true, k2cam: 0.55 }); },
    S_('kingsmead', { focusOn: BAT_SA, dofType: 'ms', xf: true, ...gs({ board: SA_BOARD(409, 530, t0, t1, 4), crowd: 0.75, mood: 'cheer' }) }));
  fx(tH + 0.01, 'impact', () => batW().add(V(0.25, 0.6, 0.45)), 0.4); }
// A4b ('Then' - 'Then' 2): front three-quarter on England's batter: a crisp cut, the board behind him climbing to 316
{ const t0 = B4[1], t1 = B4[2], tH = t0 + 0.42, L0 = [BATP.x - 0.2, 1.25, BATP.z - 0.6];
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, L0, [L0[0] + 2.2, 1.1, L0[2] + 5.0], -0.3, 0.1, { fov: 46, dof: 0, dl: [-0.3, 0.4, 0] }), 'ms'),
    (u, t) => { reset(); const p = batW(); stroke(BAT_E, BAT[0], p, 0, t, [tH], [[0, 'focus'], [tH + 0.1, 'grin']], { back: 2.2, thru: 1.0 }); keeper(t, { expr: [[0, 'focus'], [tH + 0.1, 'worried']] });
      const q = ballFor(t, tH, p, V(0.95, 0, -0.3).normalize(), { up: 2, out: 24, fly: 1.4 }); if (q) ballAt(q, t * 30); fielder(FSA[0], 2, t); },
    S_('kingsmead', { focusOn: BAT_E, dofType: 'ms', ...gs({ board: (t) => ({ title: 'ENGLAND BATTING', total: cdn(lerp(268, 316, lin(t0, t1, t))), wkts: 8, day: 5 }), crowd: 0.6, mood: 'cheer' }) }));
  fx(tH + 0.01, 'impact', () => batW().add(V(0.3, 0.6, 0.45)), 0.4); }
// A4c ('Then' 2 - beat 5): low beside the bowler: South Africa's batter lofts him over his head, 481 on the board; the bowler slumps
{ const t0 = B4[2], t1 = B4[3], tH = t0 + 0.75, tR = tH - 0.72;
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, [-1.2, 1.7, H - 4], [2.1, 2.0, H + 12], 0.16, 0.06, { fov: 32, dof: 0, dl: [-1.2, 0.6, 0] }), 'ws'),
    (u, t) => { reset(); const p = batW(); if (t < tH + 0.25) bowl(BOWLER, t, tR, { expr: 'focus' }); else { const bp = GW(-0.4, 0, H - 0.4), k = ease(tH + 0.25, tH + 0.7, t); BOWLER.place(cam, bp, facing(bp, 0.5), k > 0.5 ? 'slump' : 'idle', [[0, 'focus'], [tH + 0.5, 'sad']], t, { still: true, k2cam: 0.7 }); BOWLER.head.rotation.x = 0.25 * k; }
      stroke(BAT_SA, BAT[1], p, 0, t, [tH], [[0, 'focus'], [tH + 0.1, 'grin']], { back: 2.6, thru: -2.3 }); keeper(t);
      const q = ballFor(t, tH, p, V(-0.15, 0, 1).normalize(), { up: 16, out: 18, fly: 2.2 }); if (q) ballAt(q, t * 30); fielder(FE[1], 0, t, { pose: t > tH + 0.4 ? 'head' : undefined, expr: t > tH + 0.4 ? 'shock' : 'focus' }); },
    S_('kingsmead', { focusOn: BOWLER, dofType: 'ws', ...gs({ board: SA_BOARD(392, 481, t0, t1, 4), crowd: (t) => t > t0 + 1 ? 1 : 0.6, mood: 'cheer' }) }));
  fx(tH + 0.01, 'impact', () => batW().add(V(0.25, 0.65, 0.45)), 0.4); }

// ================= BEAT 5: "Rain kept falling, and the heavy roller kept flattening the pitch. So it stayed perfect for batting."
const RAINF = ['#8e9aaa', 70, 900];
// A5a (beat 5 - 'heavy'): rain pours, the fielders and an umpire run off toward the pavilion with sweaters held over their heads, umbrellas up in the stands
{ const t0 = B5[0], t1 = B5[1], RUN = [[FE[0], 4.5, 1.0, 0], [FE[1], 6.4, 2.4, 0.15], [UMP[1], 8.0, 1.2, 0.3]];
  shot(t0, 'rain', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(lerp(7.0, 3.0, k), 1.7, 9.4), l: GW(lerp(5.8, 1.6, k), 1.25, 1.4), fov: 46, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); RUN.forEach(([c, x0, z, d], i) => { const a = GW(x0, 0, z), b = GW(x0 - 9, 0, z - 1.2); c.walkTo(cam, a, b, t, t0 - 0.3 + d, t1 + 1.8 + d, -PI / 2, 'idle', 'shock', t, { run: true, k2cam: 0.55, step: 0.85, hl: [-0.18, 1.92, 0.12], hr: [0.18, 1.92, 0.12] });
        if (i < 2) { c.root.updateMatrixWorld(true); const m = SWEAT[i]; m.visible = true; m.position.copy(c.head.getWorldPosition(V(0, 0, 0))).add(V(0, 0.36, 0)); m.rotation.set(0.1 * Math.sin(t * 9 + i), c.root.rotation.y, 0.12); m.updateMatrixWorld(true); } }); },
    S_('kingsmead', { dofType: 'ws', xf: true, fog: RAINF, ...gs({ rain: (t) => ease(t0 - 0.1, t0 + 0.4, t), wet: (t) => lerp(0.25, 0.6, lin(t0, t1, t)), umb: (t) => ease(t0, t0 + 0.6, t), crowd: 0.6, board: { title: 'SOUTH AFRICA BATTING', total: 481, wkts: 4, day: 6 } }) })); }
// A5b ('heavy' - 'So'): three ground staff push the heavy roller down the wet, shining pitch; low front three-quarter tracking with it
const rollZ = (t) => -4 + 1.25 * (t - B5[1]);
{ const t0 = B5[1], t1 = B5[2];
  shot(t0, 'rain', raw(t0, (t) => { const z = rollZ(t), k = lin(t0, t1, t); const a = lerp(0.62, 0.3, k), c = [0, 1.15, z - 2.3]; return { p: GW(c[0] + 5.0 * Math.sin(a), 2.65, c[2] + 5.0 * Math.cos(a)), l: GW(...c), fov: 48, dof: 0 }; }, 'ms'),
    (u, t) => { reset(); const z = rollZ(t); ROLLER.userData.at(GW(0, 0, z), 0, z + 4); ROLLER.updateMatrixWorld(true);
      STAFF.forEach((c, i) => { const g = ROLLER.userData.grips[i], wpt = ROLLER.localToWorld(g.clone()), p = V(wpt.x, GROUND.position.y + 0.03, wpt.z - 0.55), dist = z + 4 + i * 0.21; c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, 0, 0); c.face2cam(cam, 0.25);
        const dir = Math.atan2(Math.sin(-c.root.rotation.y), Math.cos(-c.root.rotation.y)); c.pose('walk', t, { dir, dist, step: 0.55, hl: [-0.16, 1.22, 0.42], hr: [0.16, 1.22, 0.42] }); c.face([[0, 'focus']], t, 0, {}); c.body.rotation.x = 0.22; c.root.updateMatrixWorld(true); });
      umpireAt(UMP[0], GW(3.2, 0, z - 6), t, 'idle', 'bored', { calm: true }); },
    S_('kingsmead', { dofType: 'ms', fog: RAINF, ...gs({ rain: 0.55, wet: 1, umb: 1, crowd: 0.5, board: { title: 'SOUTH AFRICA BATTING', total: 481, wkts: 4, day: 6 } }) }));
  fx(T.roller5 + 0.05, 'splash', () => GW(0.6, 0.1, rollZ(T.roller5) + 0.7), 0.6); fx(T.flattening5 + 0.1, 'splash', () => GW(-0.6, 0.1, rollZ(T.flattening5) + 0.7), 0.6); }
// A5c ('So' - beat 6): the sun is back; low over the shining flat pitch, South Africa's batter strolls out, taps it with his bat and grins on 'perfect', a practice drive on 'batting'
{ const t0 = B5[2], t1 = B5[3];
  shot(t0, 'day', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(lerp(2.0, 0.1, k), lerp(0.8, 1.0, k), lerp(1.2, -2.4, k)), l: GW(0.1, lerp(0.95, 1.25, k), -H + 1.8), fov: 42, dof: 0 }; }, 'ms'),
    (u, t) => { reset(); const a = GW(0.5, 0, -H - 2.6), b = GW(0.1, 0, BATP.z), tap = t > T.perfect5 - 0.6 && t < T.perfect5 + 0.1, tp = Math.max(0, Math.sin((t - T.perfect5) * 14));
      if (t < T.perfect5 - 0.6) { BAT_SA.walkTo(cam, a, b, t, t0 - 0.5, T.perfect5 - 0.65, 0, 'idle', 'happy', t, { k2cam: 0.7, step: 0.62, hr: [0.3, 0.98, 0.3] }); DB.trackPads(BAT_SA, cam); batIn(BAT[1], BAT_SA, 'r', 0.9); }
      else stroke(BAT_SA, BAT[1], b, 0, t, [T.batting5 + 0.15], [[0, 'happy'], [T.perfect5, 'grin']], { back: 1.8, thru: -1.4, place: tap ? { hr: [0.12, 0.88 - 0.06 * tp, 0.34], hl: [0.06, 0.98 - 0.06 * tp, 0.32] } : {} });
      ROLLER.userData.at(GW(4.5, 0, 6 + 1.0 * (t - t0)), 0, 6 + 1.0 * (t - t0)); STAFF.slice(0, 2).forEach((c, i) => { const g = ROLLER.userData.grips[[0, 2][i]], wpt = ROLLER.localToWorld(g.clone()), p = V(wpt.x, 0, wpt.z - 0.55); c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, 0, 0); c.face2cam(cam, 0.2); c.pose('walk', t, { dir: -c.root.rotation.y, dist: t - t0 + i * 0.3, step: 0.5, hl: [-0.16, 1.22, 0.42], hr: [0.16, 1.22, 0.42] }); c.face('focus', t, 0, {}); c.body.rotation.x = 0.22; c.root.updateMatrixWorld(true); }); },
    S_('kingsmead', { focusOn: BAT_SA, dofType: 'ms', xf: true, ...gs({ wet: 0.7, crowd: 0.6, board: { title: 'SOUTH AFRICA BATTING', total: 481, wkts: 4, day: 6 } }) }));
  fx(T.perfect5 + 0.02, 'sparkle', () => GW(0.1, 0.12, -H + 2.6), 0.5); }

// ================= BEAT 6 (DAY 7): "England were set six hundred and ninety-six runs to win. No team had ever scored that many in a last innings."
// A6a (beat 6 - 'No'): the scoreboard; a scoreboard hand up the ladder turns the DAY plate to 7, TARGET rolls up to 696 in red on 'six hundred and ninety-six'
const TGT = (t) => { const k = ease(T.six6 - 0.05, T.ninety6 + 0.55, t); return k <= 0 ? null : cdn(696 * k); };
const BOARD6 = (t) => ({ title: 'ENGLAND 2ND INNINGS', total: 0, wkts: 0, target: TGT(t) ?? undefined, hi: 'target', day: 6, dayNext: 7, flip: ease(T.b6 + 0.15, T.b6 + 0.75, t) });
{ const t0 = B6[0], t1 = B6[1], BD = GM.board;
  shot(t0, 'day', raw(t0, (t) => { const k = lin(t0, t1, t), L = [BD.x + 2.5 + lerp(0.9, -0.9, k) * 0.955, BD.y + 0.3, BD.z - 0.7 - lerp(0.9, -0.9, k) * 0.296], d = lerp(47, 34, k); return { p: GW(L[0] + 0.37 * d + 0.0, 3.4, L[2] + 0.93 * d), l: GW(...L), fov: 36, dof: 0 }; }, 'ws'),
    (u, t) => { reset(); const st = GU.ladderStep(6.4), p = GW(st.x + 0.296 * 0.22, st.y, st.z + 0.955 * 0.22), reach = Math.sin(clamp((t - T.b6) / 0.8) * PI);
      STAFF[1].place(cam, p, PI + 0.3, 'climb', [[0, 'focus'], [T.ninety6, 'shock']], t, { k2cam: 0.35, still: true, hl: [-0.24, 1.75 + 0.1 * Math.sin(t * 3), 0.2], hr: [0.45 + 0.1 * reach, 1.9 + 0.15 * reach, 0.25], fl: [-0.12, 0.05, -0.06], fr: [0.12, 0.3, -0.02] }); STAFF[1].seat = GROUND;
      STAFF[2].place(cam, GW(BD.x - 5, 0, BD.z + 9), PI * 0.9, 'point', [[0, 'focus'], [T.ninety6, 'shock']], t, { k2cam: 0.6 }); },
    S_('kingsmead', { dofType: 'ws', xf: true, ...gs({ board: BOARD6, crowd: (t) => 0.5 + 0.5 * ease(T.ninety6, T.ninety6 + 0.5, t), mood: (t) => t > T.ninety6 ? 'stand' : 'idle', wet: 0.15 }) }));
  fx(T.ninety6 + 0.5, 'impact', () => GW(GM.board.x - 1.5, GM.board.y - 0.4, GM.board.z + 0.8), 2.2); }
// A6b ('No' - beat 7): England's batter at the crease looks up at it: his jaw drops on 'No', the bat slips out of his hands on 'scored', hands to his head on 'innings'
{ const t0 = B6[1], t1 = B6[2], L0 = [BATP.x - 0.05, 1.35, BATP.z];
  shot(t0, 'day', raw(t0, (t) => arcC(GW, t, t0, t1, L0, [L0[0] + 1.5, 0.9, L0[2] + 3.4], 0.48, 0.24, { fov: 44, dof: 0, dl: [0, 0.2, 0] }), 'ms'),
    (u, t) => { reset(); const p = batW(), drop = t > T.scored6 - 0.05, head = t > T.innings6 - 0.15, k = ease(T.scored6 - 0.05, T.scored6 + 0.45, t);
      BAT_E.place(cam, p, facing(p, 0.3), head ? 'head' : 'idle', [[0, 'focus'], [T.No6 - 0.05, 'shock'], [T.innings6, 'pain']], t, head ? { still: true, k2cam: 0.7 } : { still: true, k2cam: 0.7, hr: [0.14, drop ? 0.95 + 0.12 * k : 0.95, 0.3], hl: [0.06, drop ? 1.05 + 0.15 * k : 1.05, 0.28] });
      BAT_E.head.rotation.x = -0.18 * ease(T.No6 - 0.2, T.No6 + 0.1, t); DB.trackPads(BAT_E, cam);
      if (!drop) batIn(BAT[0], BAT_E, 'r', STANCE); else { const tip = GW(BATP.x + 0.35, 0.02, BATP.z + 0.45), top = tip.clone().add(V(0, 0.9, 0)); right(); const fall = ease(0, 1, k); const dir = V(0, 0, 0).copy(camR).multiplyScalar(Math.sin(fall * 1.45)).addScaledVector(UPV, -Math.cos(fall * 1.45)); const t2 = tip.clone().addScaledVector(dir, -0.9); DB.holdBat(BAT[0], t2, tip, cam); BAT[0].updateMatrixWorld(true); }
      keeper(t, { expr: 'surprised' }); },
    S_('kingsmead', { focusOn: BAT_E, dofType: 'ms', ...gs({ board: (t) => ({ title: 'ENGLAND 2ND INNINGS', total: 0, wkts: 0, target: 696, hi: 'target', day: 7 }), crowd: 0.8, mood: 'stand', wet: 0.1 }) }));
  fx(T.scored6 + 0.45, 'dust', () => GW(BATP.x + 0.5, 0.05, BATP.z + 0.5), 0.35); }
}
