// Ep 069 shots, beats 6-12 (TB(6) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose and camera a pure function of t (frames render out of order).
// Flat Ricks characters lit by the scene (castLight in golf.html). Every hold has a linear camera move (arcC / lin) and something moving.
// [6]  B6a the leaderboard: FLITCROFT's plate rolls up and lands on 121 on 'twenty-one'    B6b ('Forty-nine') a red +49 plate slams on,
//      the crowd in front shakes their heads on 'over par'    B6c ('worst') Maurice on the green waves to the crowd, beaming
// [7]  B7a crossfade: the office: the official inks his stamp and slams BANNED FOR LIFE on the score card on 'banned'
//      B7b ('some') the partners at the SECRETARY hatch, one raps the counter on 'asked'   B7c ('entry') the notes come through the hatch
// [8]  B8a crossfade: the kitchen table, the entry form: AMATEUR lights up on 'amateurs', the handicap line is ringed on 'handicap'
//      B8b ('but') PROFESSIONAL lights up on 'professionals', "no handicap needed" ringed on "didn't"
//      B8c ('So') Maurice behind the table taps the pen to his temple, then the camera pushes down as he ticks PROFESSIONAL on 'professional'
// [9]  B9a crossfade: the clubhouse notice board: the official pins up BANNED with Maurice's face ('ban'), taps it on 'stop'
//      B9b ('kept') the door opens: a man in a flat cap slips in, dark glasses on 'back', the fake moustache pressed on on 'moustache'
//      B9c ('under') the visitors' book: Gene Paycheki, Gerrard Hoppy above, and the pen writes Arnold Palmtree ('names')
//      B9d ('Hello') at the sign-in desk: "Hello, I'm Arnold Palmtree." (mouth from mouth.json), the moustache slips on 'Palmtree', the official squints
// [10] B10a crossfade: a talent night, from the stage: a terrible singer in front, the judges wincing behind their table
//      B10b ('by') the sign-up sheet on the judges' table: he writes FAMOUS SINGER ('writing famous singer'), grins up on 'form'
// [11] B11a crossfade: a clubhouse today: a club golfer lifts the WORST PLAYER OF THE DAY trophy on 'trophies', members clap
//      B11b ('worst') close on the trophy, its silhouette golfer and plaque   B11c crossfade ('And') the cinema: THE WORST GOLFER lights up on 'film'
// [12] B12 crossfade: Maurice on the green at sunset, the flag blowing; he turns to the lens on 'Would' and gives a thumbs-up; held to the end
// Sets and props: prototypes/ricks-look/links1976b.js (mine). The links course, leaderboard and 1970s cast are agent A's (links1976.js on
// X.P069) when READY; stand-ins from links1976b.js until then.
import * as LB from '../../prototypes/ricks-look/links1976b.js';
import * as LK from '../../prototypes/ricks-look/links1976.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, fx, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P069 = X.P069 || {});
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { (window.B_WTMISS = window.B_WTMISS || []).push(b + ':' + w); const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const ss = (x) => x * x * (3 - 2 * x);
const bump = (a, b, t) => Math.sin(PI * clamp((t - a) / (b - a)));
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
// a straight dolly between two framings at constant speed (set-local)
const lin = (W, t, ta, tb, P0, L0, P1, L1, fov = 40) => { const k = clamp((t - ta) / (tb - ta)), m = (a, b) => W(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)); return { p: m(P0, P1), l: m(L0, L1), fov }; };
const orbit = (L, d, yaw, el) => [L[0] + d * Math.sin(yaw * PI / 180) * Math.cos(el * PI / 180), L[1] + d * Math.sin(el * PI / 180), L[2] + d * Math.cos(yaw * PI / 180) * Math.cos(el * PI / 180)];
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, arc: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const lensAt = (px, py, d = 1.6) => { const f = cam.getWorldDirection(V(0, 0, 0)), up = V(0, 1, 0).applyQuaternion(cam.quaternion), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), hh = d * Math.tan(cam.fov * PI / 360), hw = hh * X.W / X.H;
  return cam.position.clone().addScaledVector(f, d).addScaledVector(up, hh * (1 - 2 * py / X.H)).addScaledVector(rt, hw * (2 * px / X.W - 1)); };
const cardAt = (m, k01, p, s = 1) => { m.visible = k01 > 0.01; if (!m.visible) return; m.position.copy(p); m.quaternion.copy(cam.quaternion); m.scale.copy(m.userData.base).multiplyScalar(Math.max(0.001, k01) * s); m.scale.z = 1; m.updateMatrixWorld(true); };
const SW_ = (G) => (x, y, z) => wp(G, V(x, y, z));
X.INSIDE = X.INSIDE || [];
const MISS = (X.B_MISS = X.B_MISS || {}); window.B_MISS = MISS;   // QA: worst hand miss per character+side (m)

// ---------------- hands that really reach: iterate the local hand target until the hand is on the world point ----------------
const reach = (c, p, ry, pose, ex, t, o, goals) => {   // goals: { r: worldV, l: worldV } (either), o = place options (hl/hr = start guesses)
  const h = { l: o.hl ? o.hl.slice() : [-0.28, 1.0, 0.3], r: o.hr ? o.hr.slice() : [0.28, 1.0, 0.3] };
  const post = () => { if (o.lean !== undefined) c.body.rotation.x = o.lean; };   // a body lean applied inside the solve, so the hand still lands
  for (let i = 0; i < 4; i++) { c.place(cam, p, ry, pose, ex, t, { ...o, hl: h.l, hr: h.r }); post();
    for (const s of ['l', 'r']) { const G = goals[s]; if (!G) continue; const w = c.handWorld(s), e = G.clone().sub(w), y = c.root.rotation.y, lx = e.x * Math.cos(y) - e.z * Math.sin(y), lz = e.x * Math.sin(y) + e.z * Math.cos(y), sc = c.root.scale;
      h[s] = [h[s][0] + lx / 0.8 / sc.x, h[s][1] + e.y / sc.y, h[s][2] + lz / 0.55 / sc.z]; } }
  c.place(cam, p, ry, pose, ex, t, { ...o, hl: h.l, hr: h.r }); post();
  for (const s of ['l', 'r']) if (goals[s]) { const m = c.handWorld(s).distanceTo(goals[s]); const k = c.qaName + s; if (!(MISS[k] >= m)) MISS[k] = m; } };

// ---------------- A's pieces (links1976.js READY: the links course and office from shots_a.js; my own instances only if A's are missing) ----------------
const pickIn = (objs, ...ks) => { for (const o of objs) if (o) for (const k of ks) if (o[k]) return o[k]; return null; };
const AS = [PA.cast, PA.props, PA.helpers, PA];
const findSet = (f) => (Object.entries(X.SETS).find(([, g]) => g.userData && f(g.userData)) || [])[0];
let GPLACE = (PA.names && PA.names.links) || findSet(u => u.board && u.crowd && u.marks && u.marks.boardYaw !== undefined);
const OWNLINKS = !GPLACE; if (OWNLINKS) { GPLACE = 'b_links'; X.addSet(GPLACE, await LK.links(THREE)); }
let OPLACE = (PA.names && PA.names.office) || findSet(u => u.kind === 'office'); if (!OPLACE) { OPLACE = 'b_office'; X.addSet(OPLACE, LK.office(THREE)); }
const GRD = X.SETS[GPLACE], GU = GRD.userData, GMK = GU.marks, GW = SW_(GRD), gy = (x, z) => (LK.groundY ? LK.groundY(x, z) : 0);
const OFS = X.SETS[OPLACE], OFM = OFS.userData.marks, OW = SW_(OFS);

// ---------------- my sets ----------------
const CLUB = X.addSet('b_club', LB.clubhouse76(THREE)), CM = CLUB.userData.marks, CW = SW_(CLUB);
const KIT = X.addSet('b_kitchen', LB.kitchen76(THREE)), KM = KIT.userData.marks, KW = SW_(KIT);
const STG = X.addSet('b_stage', LB.talentStage(THREE)), TM = STG.userData.marks, TW = SW_(STG);
const CIN = X.addSet('b_cinema', await LB.cinemaStreet(THREE, X.A)), NM = CIN.userData.marks, NW = SW_(CIN);

// ---------------- cast ----------------
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, spec)); c.qaName = name; return c; };
const aC = (keys, spec, name) => { const c = pickIn(AS, ...keys); if (c) return c; return mk(spec, name); };
const dress = (c) => { try { LK.dress(X, c); } catch (e) { /* no bill */ } return c; };
const MAURICE = pickIn(AS, 'MAURICE', 'maurice') || dress(mk(LK.mauriceSpec(), 'maurice'));
const PARTNERS = (PA.cast && PA.cast.P0 && PA.cast.P1) ? [PA.cast.P0, PA.cast.P1] : [dress(mk(LK.partnerSpec(0), 'partner0')), dress(mk(LK.partnerSpec(1), 'partner1'))];
const OFFICIAL = pickIn(AS, 'OFFICIAL', 'official') || dress(mk(LK.officialSpec(), 'official'));
const FANS = (PA.cast && PA.cast.FANS) || [];
const DS = { glasses: 0, tache: 0, slip: 0 };   // the disguise state, set by each shot before posing
const MAU_D = dress(mk(LB.disguise(LK.mauriceSpec(), DS), 'mauriceD'));
const GOLFER = mk(LB.golferSpec(), 'golfer'), MEMBERS = [0, 1].map(i => mk(LB.memberSpec(i), 'member' + i));
const SINGER = mk(LB.singerSpec(), 'singer'), JUDGES = [0, 1].map(i => mk(LB.judgeSpec(i), 'judge' + i)), QUEUE = [0, 1, 2, 3].map(i => dress(mk(LB.queueSpec(i), 'queue' + i)));
const ALLB = [MAURICE, ...PARTNERS, OFFICIAL, ...FANS, MAU_D, GOLFER, ...MEMBERS, SINGER, ...JUDGES, ...QUEUE];
if (MAU_D.setTalk && X.talk) MAU_D.setTalk(X.talk('maurice'));
// every act starts from a clean state: rotations zeroed, seat cleared, talk sources re-applied (no leftovers from A's acts or render order)
const TALK_M = X.talk ? X.talk('maurice') : null;
const reset = () => { for (const c of ALLB) { c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.seat = null;
    if (c.puppet) { c.puppet.body && c.puppet.body.rotation.set(0, 0, 0); c.puppet.head && c.puppet.head.rotation.set(0, 0, 0); } }
  if (MAU_D.setTalk) MAU_D.setTalk(TALK_M); if (PA.helpers && PA.helpers.talkOn) PA.helpers.talkOn();
  DS.glasses = 0; DS.tache = 0; DS.slip = 0; };

// ---------------- props ----------------
const STAMP = P_(LB.rubberStamp(THREE)), BANP = P_(LB.banPaper(THREE)), FORM = P_(LB.entryForm(THREE)), PEN = P_(LB.pen(THREE)), PEN2 = P_(LB.pen(THREE, '#c0261c'));
const NOTES = P_(LB.notes(THREE)), BOOK = P_(LB.book(THREE)), TROPHY = P_(LB.trophy(THREE)), SFORM = P_(LB.signForm(THREE)), MIC = P_(LB.mic(THREE));
const BANCARD = P_(LB.card(THREE, 'BANNED FOR LIFE', { size: 120, fill: '#ffffff', bg: '#d8261c', h: 0.2, rot: -0.06 }));
// the leaderboard (A's): rows { name, score, to, flip 0..1, par, hi }; FLITCROFT is the last row (A's helpers.boardRows), else these.
const HB = PA.helpers && PA.helpers.boardRows, FROW = HB ? HB().length - 1 : 3;
const ROWS = (last) => (HB ? HB(last) : [{ name: 'J. HARRIS', score: 74, par: '+3' }, { name: 'T. COLE', score: 76, par: '+5' }, { name: 'P. BAXTER', score: 79, par: '+8' }, { name: 'M. FLITCROFT', par: '', ...last }]);
const BOARDC = GMK.board, BYAW = GMK.boardYaw, bfw = V(Math.sin(BYAW), 0, Math.cos(BYAW)), brt = V(Math.cos(BYAW), 0, -Math.sin(BYAW));
const BWl = (u, v, w) => GW(BOARDC.x + brt.x * u + bfw.x * w, v, BOARDC.z + brt.z * u + bfw.z * w);   // u right along the face, v height, w out of it
const plateW = () => GW(...GMK.plate(FROW).toArray());
const GREEN = GMK.green0.clone(), PIN = GMK.pin0.clone();

// ---------------- helpers ----------------
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw));
const toCam = (p) => { const d = cam.position.clone().sub(p); d.y = 0; return d.normalize(); };
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));

// ================================================================ [6] "He finished on one hundred and twenty-one. Forty-nine over par, the worst score the Open has ever seen."
const T6 = TB(6), Tone = wt(6, 'one', 0.17), T121 = wt(6, 'twenty-one', 0.32), T49 = wt(6, 'Forty-nine', 0.43), Tover = wt(6, 'over', 0.5), Tpar = wt(6, 'par', 0.57), Tworst6 = wt(6, 'worst', 0.66), Tseen = wt(6, 'seen', 0.93), T7 = TB(7);
// the plate rolls: a quick run of flips, each turning one number over to the next, landing on 121 on 'twenty-one'
const ROLL = [72, 80, 88, 95, 102, 108, 113, 117, 121];
const flitRow = (t) => { const a = Tone - 0.12, b = T121 + 0.03, n = ROLL.length - 1, k = clamp((t - a) / (b - a)) * n, j = Math.min(n - 1, Math.floor(k)), par = t >= T49 + 0.02 ? '+49' : '', hi = !!par;
  if (t >= b) return { score: 121, par, hi }; if (t < a) return { score: ROLL[0], par, hi }; return { score: ROLL[j], to: ROLL[j + 1], flip: k - j, par, hi }; };
const board6 = (t) => ({ rows: ROWS(flitRow(t)) });
// B6a: tight on FLITCROFT's row of the leaderboard: the plate flips over and over and lands on 121 on 'twenty-one'
{ const t0 = T6 - 0.05, t1 = T49 - 0.12;
  shot(t0, 'sea', camT(t0, (t) => arcC(BWl, t, t0 - 0.2, t1 + 0.2, [2.2, 2.85, 0], [1.4, 2.55, 6.0], 0.32, 0.26, { fov: 40 }), 'ws'),
    (u, t) => { reset(); },
    O({ place: GPLACE, focusOn: null, dofType: 'ws', links: { crowd: 0.7, mood: (t) => (t > T121 ? 'gasp' : 'idle'), look: GMK.board, board: board6 } }));
  fx(T121 + 0.05, 'impact', () => plateW().addScaledVector(bfw, 0.3).add(V(0, -0.25, 0)), 1.0); fx(T121 + 0.1, 'sparkle', () => plateW().addScaledVector(bfw, 0.35).add(V(0, 0.2, 0)), 0.9); }
// B6b: wider: three spectators in front of the board turn to each other shaking their heads; +49 goes up in red beside 121 on 'Forty-nine'
{ const t0 = T49 - 0.12, t1 = Tworst6 - 0.1, FP = [[2.0, 3.0], [3.0, 2.7], [4.0, 3.1]];
  shot(t0, 'sea', camT(t0, (t) => arcC(BWl, t, t0 - 0.2, t1 + 0.2, [3.0, 2.0, 0], [2.4, 2.15, 6.6], -0.34, 0.24, { fov: 42, dl: [0, 0.1, 0] }), 'ws'),
    (u, t) => { reset(); const sk = smooth(Tover - 0.15, Tover + 0.15, t);
      FANS.slice(0, 3).forEach((f, i) => { const p = BWl(FP[i][0], 0, FP[i][1]); f.place(cam, p, BYAW + [0.9, 0, -0.9][i], 'idle', [[0, 'surprised'], [Tover, ['sad', 'sceptical', 'stern'][i]]], t, { k2cam: 0.6, still: true,
          hl: [-0.27, lerp(0.74, i === 1 ? 1.0 : 0.74, sk), lerp(0.05, i === 1 ? 0.3 : 0.05, sk)], hr: [0.27, lerp(0.74, i === 1 ? 1.0 : 0.74, sk), lerp(0.05, i === 1 ? 0.3 : 0.05, sk)] });
        f.head.rotation.y = sk * 0.4 * Math.sin((t - Tover) * 9 + i * 1.4); f.body.rotation.z = 0.03 * Math.sin(t * 2 + i); }); },
    O({ place: GPLACE, focusOn: FANS[1] || null, dofType: 'ws', links: { crowd: 0.9, mood: (t) => (t > Tover - 0.1 ? 'shake' : 'gasp'), look: GMK.golfer, board: board6 } }));
  fx(T49 + 0.08, 'impact', () => plateW().add(brt.clone().multiplyScalar(1.4)).addScaledVector(bfw, 0.3).add(V(0, -0.25, 0)), 1.0); }
// B6c: Maurice on the practice green, beaming, waving both arms; behind him a partner holds his head; the crowd beyond shakes theirs
{ const t0 = Tworst6 - 0.1, t1 = T7 - 0.05, M0 = V(GREEN.x - 1.2, 0, GREEN.z + 0.8), L = [M0.x, 1.45, M0.z];
  shot(t0, 'sea', camT(t0, (t) => arcC(GW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 3.3, 200, 4), 0.34, 0.24, { fov: 40 }), 'ms'),
    (u, t) => { reset(); const w = Math.sin((t - t0) * 7);
      MAURICE.place(cam, GW(M0.x, gy(M0.x, M0.z), M0.z), PI + 0.3, 'idle', [[0, 'grin'], [Tseen - 0.2, 'happy']], t, { still: true, k2cam: 0.85, hl: [-0.5 - 0.06 * w, 1.75 + 0.05 * w, 0.15], hr: [0.5 + 0.06 * w, 1.75 - 0.05 * w, 0.15] });
      MAURICE.body.rotation.z = 0.04 * w; MAURICE.body.position.y = 0.02 * Math.max(0, w);
      const P0 = PARTNERS[0], q = V(M0.x - 0.6, 0, M0.z + 2.2); P0.place(cam, GW(q.x, gy(q.x, q.z), q.z), PI - 0.5, 'idle', [[0, 'sad']], t, { still: true, k2cam: 0.6, hl: [-0.22, 1.62, 0.18], hr: [0.22, 1.62, 0.18] }); P0.head.rotation.z = 0.12 * Math.sin((t - t0) * 2.4); P0.body.rotation.x = 0.08; },
    O({ place: GPLACE, focusOn: MAURICE, links: { crowd: 0.9, mood: 'shake', look: M0, board: board6 } }));
  fx(Tworst6 + 0.1, 'sparkle', () => headW(MAURICE).add(V(0.25, 0.3, 0)), 0.4); }

// ================================================================ [7] "The organisers banned him for life, and some of the other players asked for their entry fees back."
const Torg = wt(7, 'organisers', 0.04), Tban = wt(7, 'banned', 0.2), Tlife = wt(7, 'life', 0.36), Tsome = wt(7, 'some', 0.43), Tplayers = wt(7, 'players', 0.63), Tasked = wt(7, 'asked', 0.67), Tentry = wt(7, 'entry', 0.82), Tfees = wt(7, 'fees', 0.89), Tback7 = wt(7, 'back', 0.94), T8 = TB(8);
const OFP = V(OFM.official.x + 0.1, 0, OFM.official.z + 0.03), DTOP = OFM.desk.y, PAPER = V(OFM.desk.x + 0.02, DTOP, OFM.desk.z - 0.17), INK = V(0.46, 0.822, OFM.desk.z - 0.18);
// B7a: crossfade to the office (A's, where his entry was stamped ACCEPTED): the official dabs the stamp on the ink pad and slams it onto
//      Maurice's score card on 'banned'; BANNED FOR LIFE pops
{ const t0 = T7 - 0.05, t1 = Tsome - 0.24, L = [OFP.x + 0.05, 1.12, OFP.z + 0.38];
  shot(t0, 'in', camT(t0, (t) => arcC(OW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 2.5, 28, 9), 0.42, 0.28, { fov: 40 }), 'ms'),
    (u, t) => { reset(); BANP.userData.set(t >= Tban ? 1 : 0); showAt(BANP, OW(PAPER.x, PAPER.y + 0.001, PAPER.z), 0, 0.08, 0, 1);
      // the stamp's foot: over the pad, a dab on it, up, over the paper, down hard on 'banned', up again
      const ink = OW(INK.x, INK.y, INK.z), pap = OW(PAPER.x + 0.01, PAPER.y + 0.002, PAPER.z + 0.03), dab = bump(Torg + 0.05, Torg + 0.35, t), mvk = smooth(Torg + 0.35, Tban - 0.25, t);
      const lift = t < Tban ? lerp(0.2 - 0.2 * dab, 0.3, mvk) * (1 - smooth(Tban - 0.12, Tban, t)) : 0.3 * smooth(Tban + 0.14, Tban + 0.45, t);
      const foot = ink.clone().lerp(pap, mvk).add(V(0, Math.max(0, lift), 0)), handG = foot.clone().add(V(0, STAMP.userData.foot, 0));
      reach(OFFICIAL, OW(OFP.x, 0, OFP.z), 0.1, 'idle', [[0, 'stern'], [Tban - 0.1, 'angry'], [Tlife + 0.1, 'smug']], t, { still: true, k2cam: 0.6, hl: [-0.3, 0.95, 0.35], hr: [0.25, 1.1, 0.45], lean: 0.16 + 0.08 * smooth(Tban - 0.2, Tban, t) * (1 - smooth(Tban + 0.2, Tban + 0.5, t)) }, { r: handG, l: OW(OFP.x - 0.34, DTOP + 0.03, OFP.z + 0.45) });
      showAt(STAMP, OFFICIAL.handWorld('r'), 0, 0.1, 0, 1);
      cardAt(BANCARD, pop(Tban + 0.02, t, 0.14) * (1 - smooth(Tlife + 0.15, Tlife + 0.35, t)), lensAt(540, 880, 1.5), 0.85); },
    O({ place: OPLACE, xf: true, focusOn: OFFICIAL }));
  fx(Tban + 0.01, 'impact', () => OW(PAPER.x, PAPER.y + 0.05, PAPER.z + 0.05), 0.45); fx(Tban + 0.04, 'dust', () => OW(PAPER.x, PAPER.y + 0.02, PAPER.z), 0.3); }
// the hatch: the official inside, the two partners outside; the counter ledge between
const HT = CM.hatch, HIN = HT.in, HO = HT.out, LEDGE = HT.ledge;
const partnersAt = (t, o = {}) => { const [A0, A1] = PARTNERS;
  const p0 = CW(0.12, 0, HT.z + 0.6), p1 = CW(-0.45, 0, HT.z + 0.95);
  if (o.rap !== undefined) { const r = o.rap, g = CW(0.0, HT.counter + 0.06 + 0.14 * Math.max(0, Math.sin((t - r) * 14)) * (t > r - 0.1 && t < r + 0.6 ? 1 : 0) + (t < r - 0.1 ? 0.12 : 0), HT.z + 0.18);
    reach(A0, p0, PI - 0.7, 'idle', [[0, 'angry']], t, { still: true, k2cam: 0.55, hl: [-0.3, 0.98, 0.0] }, { r: g }); }
  else if (o.take) o.take(A0, p0);
  A1.place(cam, p1, PI - 0.3, 'hips', [[0, 'angry'], [o.calm ?? 99, 'sceptical']], t, { k2cam: 0.6 }); A1.head.rotation.z = 0.06 * Math.sin(t * 5); };
// B7b: the partners at the SECRETARY hatch demanding their money back; one raps the counter on 'asked'; the official shrinks back
{ const t0 = Tsome - 0.24, t1 = Tentry - 0.45, L = [0.05, 1.42, HT.z + 0.35];
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 3.3, 44, 4), -0.62, 0.3, { fov: 40 }), 'ms'),
    (u, t) => { reset(); partnersAt(t, { rap: Tasked });
      OFFICIAL.place(cam, CW(HIN.x + 0.05, 0, HIN.z + 0.05), 0.2, 'idle', [[0, 'worried'], [Tasked + 0.1, 'shock']], t, { still: true, k2cam: 0.6, hl: [-0.42, 1.05 + 0.25 * smooth(Tasked, Tasked + 0.2, t), 0.25], hr: [0.42, 1.05 + 0.25 * smooth(Tasked, Tasked + 0.2, t), 0.25] }); OFFICIAL.body.rotation.x = -0.08 * smooth(Tasked, Tasked + 0.2, t); },
    O({ place: 'b_club', focusOn: PARTNERS[0] }));
  fx(Tasked + 0.03, 'impact', () => CW(0.0, HT.counter + 0.08, HT.z + 0.2), 0.3); }
// B7c: tighter: the official pushes a fan of notes across the ledge on 'entry'; the partner snatches it on 'fees' and grins on 'back'
{ const t0 = Tentry - 0.45, t1 = T8 - 0.05, L = [0.08, 1.3, HT.z + 0.2], Tg = Tfees - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 2.45, 52, 20), -0.4, 0.26, { fov: 40 }), 'ms'),
    (u, t) => { reset(); const out = smooth(Tentry - 0.2, Tg, t), give = CW(0.02, LEDGE.y + 0.28, HT.z + lerp(-0.25, 0.12, out));
      const back = smooth(Tg + 0.08, Tback7, t);
      OFFICIAL.place(cam, CW(HIN.x, 0, HIN.z + 0.08), 0.15, 'idle', [[0, 'worried'], [Tg, 'sad']], t, { still: true, k2cam: 0.6, hl: [-0.3, 0.95, 0.2] });
      if (t < Tg) { reach(OFFICIAL, CW(HIN.x, 0, HIN.z + 0.08), 0.15, 'idle', [[0, 'worried']], t, { still: true, k2cam: 0.6, hl: [-0.3, 0.95, 0.2] }, { r: give }); showAt(NOTES, OFFICIAL.handWorld('r').add(V(0, 0.01, 0)), 0, 0.3, 0, 1.6); }
      else reach(OFFICIAL, CW(HIN.x, 0, HIN.z + 0.08), 0.15, 'idle', [[0, 'sad']], t, { still: true, k2cam: 0.6, hl: [-0.3, 0.95, 0.2] }, { r: give.clone().add(V(0, -0.02 * back, -0.25 * back)) });
      partnersAt(t, { calm: Tback7, take: (A0, p0) => { const reachK = smooth(Tentry, Tg, t) * (1 - back), g = give.clone().lerp(CW(0.05, 1.25, HT.z + 0.55), t < Tg ? 1 - reachK : back);
        if (t < Tg) g.copy(CW(0.05, 1.05, HT.z + 0.5).lerp(give.clone().add(V(-0.05, 0.02, 0.06)), reachK));
        reach(A0, p0, PI - 0.7, 'idle', [[0, 'angry'], [Tg, 'grin']], t, { still: true, k2cam: 0.55, hl: [-0.3, 0.98, 0.0] }, { r: g });
        if (t >= Tg) { const fan = Math.sin((t - Tg) * 10) * 0.15; showAt(NOTES, A0.handWorld('r').add(V(0, 0.01, 0)), fan, -0.4, 0.2, 1.6); } } }); },
    O({ place: 'b_club', focusOn: PARTNERS[0] }));
  fx(Tback7 + 0.05, 'sparkle', () => PARTNERS[0].handWorld('r').add(V(0, 0.1, 0)), 0.35); }

// ================================================================ [8] "You see, amateurs needed a handicap, but professionals didn't. So Maurice simply said he was a professional."
const Tsee = wt(8, 'see', 0.04), Tam = wt(8, 'amateurs', 0.09), Thand = wt(8, 'handicap', 0.29), Tbut = wt(8, 'but', 0.4), Tpro = wt(8, 'professionals', 0.43), Tdidnt = wt(8, "didn't", 0.57), TSo = wt(8, 'So', 0.62), Tsimply = wt(8, 'simply', 0.71), Tsaid = wt(8, 'said', 0.76), Tpro2 = wt(8, 'professional', 0.87), T9 = TB(9);
const FORMP = V(KM.form.x + 0.2, KM.form.y, KM.form.z - 0.32), FORMY = 0.05, MAUK = V(KM.maurice.x, 0, KM.maurice.z + 0.06);
const formOn = (q) => { showAt(FORM, KW(FORMP.x, FORMP.y, FORMP.z), 0, FORMY, 0, 1); FORM.userData.set(q); };
const fspot = (u, v, h = 0) => FORM.localToWorld(FORM.userData.spot(u, v)).add(V(0, h, 0));
const penTo = (P, c, tip, t, ex, o = {}) => { // the pen held upright-ish in the right hand, its tip on `tip`
  const hand = tip.clone().add(V(-0.012, PEN.userData.tip, 0.02));
  reach(c, KW(MAUK.x, 0, MAUK.z), o.ry ?? 0.05, 'idle', ex, t, { still: true, k2cam: o.k2 ?? 0.75, hl: [-0.3, 0.86, 0.32], lean: o.lean ?? 0.22 }, { r: hand, ...(o.l ? { l: o.l } : {}) });
  showAt(P, c.handWorld('r'), -0.2, 0, -0.12, 1); };
const FA = FORM.userData;
const fq = (t) => ({ hiA: smooth(Tam - 0.05, Tam + 0.5, t), ringA: smooth(Thand - 0.05, Thand + 0.4, t), hiP: smooth(Tpro - 0.05, Tpro + 0.6, t), ringP: smooth(Tdidnt - 0.08, Tdidnt + 0.3, t), tick: clamp((t - (Tpro2 - 0.08)) / 0.32) });
// B8a: crossfade to the kitchen table, looking down on the entry form: Maurice's pen runs along AMATEUR, the handicap line gets ringed
{ const t0 = T8 - 0.05, t1 = Tbut - 0.27;
  shot(t0, 'in', camT(t0, (t) => { formOn(fq(t)); const L = fspot(450, 700); const Lc = [L.x, L.y, L.z].map((v, i) => v - [KIT.position.x, KIT.position.y, KIT.position.z][i]);
      return arcC(KW, t, t0 - 0.2, t1 + 0.2, Lc, [Lc[0] + 0.1, Lc[1] + 0.5, Lc[2] + 0.34], 0.3, 0.14, { fov: 40, dl: [0.04, 0, 0.0] }); }, 'insert', 0),
    (u, t) => { reset(); const q = fq(t); formOn(q); const a = smooth(Tam - 0.15, Tam + 0.55, t), sw = 0.008 * Math.sin((t - t0) * 9);
      const tip = t < Thand - 0.15 ? fspot(lerp(230, 700, a), FA.lineA[1] + 20, 0.006 + sw) : fspot(lerp(700, 380, smooth(Thand - 0.15, Thand + 0.4, t)), FA.lineA[1] + 60, 0.012);
      penTo(PEN, MAURICE, tip, t, [[0, 'focus']]); },
    O({ place: 'b_kitchen', xf: true, focusOn: null, dofType: 'insert' })); }
// B8b: the pen slides down to PROFESSIONAL; it lights up; "No handicap needed" gets a green ring on "didn't"
{ const t0 = Tbut - 0.27, t1 = TSo - 0.1;
  shot(t0, 'in', camT(t0, (t) => { formOn(fq(t)); const L = fspot(470, 930); const Lc = [L.x - KIT.position.x, L.y - KIT.position.y, L.z - KIT.position.z];
      return arcC(KW, t, t0 - 0.2, t1 + 0.2, Lc, [Lc[0] - 0.2, Lc[1] + 0.48, Lc[2] + 0.26], -0.3, 0.16, { fov: 40 }); }, 'insert', 0),
    (u, t) => { reset(); formOn(fq(t)); const a = smooth(Tpro - 0.2, Tpro + 0.6, t), sw = 0.006 * Math.sin((t - t0) * 8);
      const tip = t < Tpro - 0.2 ? fspot(380, lerp(FA.lineA[1] + 60, FA.lineP[1] + 30, smooth(t0, Tpro - 0.2, t)), 0.012) : fspot(lerp(380, 720, a), FA.lineP[1] + 30, 0.008 + sw);
      penTo(PEN, MAURICE, tip, t, [[0, 'focus']]); },
    O({ place: 'b_kitchen', focusOn: null, dofType: 'insert' })); }
// B8c: Maurice behind his kitchen table taps the pen on his temple (smug), then the camera dollies down onto the form as he ticks PROFESSIONAL
{ const t0 = TSo - 0.1, t1 = T9 - 0.05, Tdown = Tpro2 - 0.45;
  const M0 = [MAUK.x + 0.05, 1.42, MAUK.z + 0.1], P0 = orbit(M0, 2.3, 12, 2);
  shot(t0, 'in', camT(t0, (t) => { formOn(fq(t)); const B = fspot(FA.boxP[0] + 40, FA.boxP[1]); const L1 = [B.x - KIT.position.x, B.y - KIT.position.y, B.z - KIT.position.z], P1 = [L1[0] + 0.12, L1[1] + 0.55, L1[2] + 0.42];
      return lin(KW, t, t0 - 0.1, t1 + 0.1, P0, M0, P1, L1, 40); }, 'ms'),
    (u, t) => { reset(); formOn(fq(t)); const tap = Math.max(0, Math.sin((t - Tsimply) * 16)) * (t > Tsimply && t < Tsaid ? 1 : 0), down = smooth(Tsaid - 0.05, Tdown, t);
      const temple = headW(MAURICE).add(V(0.2, 0.06, 0.05)).addScaledVector(toCam(headW(MAURICE)), 0.05);
      const P = FA.boxP, tk = clamp((t - (Tpro2 - 0.08)) / 0.32), a = clamp(tk / 0.35), b = clamp((tk - 0.35) / 0.65);
      const tickPx = tk <= 0 ? [P[0] - 33, P[1] - 6] : tk < 0.35 ? [lerp(P[0] - 33, P[0] - 9, a), lerp(P[1] - 6, P[1] + 30, a)] : [lerp(P[0] - 9, P[0] + 57, b), lerp(P[1] + 30, P[1] - 70, b)];
      const tipT = fspot(tickPx[0], tickPx[1], tk > 0 && tk < 1 ? 0.002 : 0.012);
      if (down <= 0) { MAURICE.place(cam, KW(MAUK.x, 0, MAUK.z), 0.05, 'idle', [[0, 'sceptical'], [Tsimply - 0.1, 'smug']], t, { still: true, k2cam: 0.85, hl: [-0.3, 0.86, 0.3], hr: [0.3, 0.95, 0.3] });
        const c0 = MAURICE.handWorld('r'); reach(MAURICE, KW(MAUK.x, 0, MAUK.z), 0.05, 'idle', [[0, 'sceptical'], [Tsimply - 0.1, 'smug']], t, { still: true, k2cam: 0.85, hl: [-0.3, 0.86, 0.3], hr: [0.3, 1.5, 0.3] }, { r: c0.lerp(temple, smooth(TSo, Tsimply - 0.05, t)).add(V(0, 0.03 * tap, 0)) });
        showAt(PEN, MAURICE.handWorld('r'), 0.3, 0, 0.6, 1); }
      else { const hov = fspot(P[0] - 33, P[1] - 6, 0.06 * (1 - down) + 0.012), fromT = temple.clone().sub(V(-0.012, PEN.userData.tip, 0.02)), tip = tk > 0 ? tipT : fromT.lerp(hov, down);   // the hand travels from the temple down to the form, no jump
        penTo(PEN, MAURICE, tip, t, [[0, 'smug'], [Tpro2 + 0.2, 'grin']], { lean: 0.22 * down, k2: 0.85 }); showAt(PEN, MAURICE.handWorld('r'), lerp(0.3, -0.2, down), 0, lerp(0.6, -0.12, down), 1); } },
    O({ place: 'b_kitchen', focusOn: MAURICE, dofSeq: [[Tdown, 'insert']] }));
  fx(Tpro2 + 0.3, 'sparkle', () => fspot(FA.boxP[0], FA.boxP[1] - 40, 0.05), 0.25); }

// ================================================================ [9] "And the ban didn't stop him. He kept coming back in a fake moustache, under made-up names. / Hello, I'm Arnold Palmtree."
const Tban9 = wt(9, 'ban', 0.07), Tstop = wt(9, 'stop', 0.14), Tkept = wt(9, 'kept', 0.25), Tback9 = wt(9, 'back', 0.34), Tfake = wt(9, 'fake', 0.43), Tmous = wt(9, 'moustache', 0.46), Tunder = wt(9, 'under', 0.53), Tnames = wt(9, 'names', 0.66), THello = wt(9, 'Hello', 0.73), TIm = wt(9, "I'm", 0.83), TArnold = wt(9, 'Arnold', 0.86), TPalm = wt(9, 'Palmtree', 0.93), T10 = TB(10);
const NBm = CM.notice, SD = CM.signDesk, DOORm = CM.door, DIN = CM.doorIn;
// B9a: crossfade: the clubhouse notice board; the official slides the BANNED notice up into place on 'ban' and jabs the pin in on 'stop'
{ const t0 = T9 - 0.05, t1 = Tkept - 0.06, OP = V(NBm.x - 0.26, 0, NBm.z + 0.48), L = [NBm.x - 0.2, 1.5, NBm.z + 0.3];
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 2.9, 56, 3), 0.3, 0.22, { fov: 40 }), 'ms'),
    (u, t) => { reset(); const n = smooth(t0 + 0.1, Tban9 + 0.05, t); CLUB.userData.set({ notice: n, door: 0 });
      const ntc = CW(NBm.x - 0.02 - 0.2, NBm.y - 0.05 + 0.25 * (1 - ss(n)) - 0.1, NBm.z + 0.03 + 0.12 * (1 - n) + 0.03), pin = CW(NBm.x - 0.06, NBm.y + 0.02, NBm.z + 0.07);
      const jab = bump(Tstop - 0.12, Tstop + 0.2, t), after = smooth(Tstop + 0.2, Tstop + 0.5, t);
      OFFICIAL.place(cam, CW(OP.x, 0, OP.z), PI - 0.95, 'idle', [[0, 'smug']], t, { still: true, k2cam: 0.72, hl: [-0.28, 0.9, 0.1] }); const rest = OFFICIAL.handWorld('r');   // where the free hand hangs
      const gR = t < Tstop - 0.15 ? ntc : pin.clone().add(V(0.02, 0.05 * (1 - jab), 0.1 * (1 - jab) + 0.2 * after)).lerp(rest, smooth(Tstop + 0.3, Tstop + 0.75, t));
      reach(OFFICIAL, CW(OP.x, 0, OP.z), PI - 0.95, 'idle', [[0, 'stern'], [Tstop, 'smug']], t, { still: true, k2cam: 0.72, hl: [-0.28, 0.9, 0.1] }, { r: gR }); },
    O({ place: 'b_club', xf: true, focusOn: OFFICIAL }));
  fx(Tstop + 0.03, 'impact', () => CW(NBm.x - 0.06, NBm.y + 0.02, NBm.z + 0.08), 0.25); }
// the disguised man's hands to his face: glasses on (both hands at the temples), moustache pressed on (one finger under the nose)
const faceSpot = (c, dx, dy, out = 0.12) => headW(c).add(V(0, dy, 0)).addScaledVector(toCam(headW(c)), out).add(V(dx, 0, 0));
// B9b: the clubhouse door swings open; a man in a flat cap steps in, slips dark glasses on on 'back' and presses a fake moustache on on 'moustache'
{ const t0 = Tkept - 0.06, t1 = Tmous + 0.24, A0 = V(DOORm.x, 0, DOORm.z - 0.7), A1 = V(DIN.x - 0.1, 0, DIN.z + 0.15), L = [DIN.x - 0.1, 1.5, DIN.z + 0.2];
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 2.6, -22, 3), -0.55, 0.42, { fov: 40, dl: [0, 0, 0] }), 'ms'),
    (u, t) => { reset(); CLUB.userData.set({ notice: 1, door: 0.6 + 0.4 * smooth(t0 - 0.2, t0 + 0.15, t) });
      const wk = smooth(t0 + 0.12, Tback9 - 0.25, t), p = CW(lerp(A0.x, A1.x, wk), 0, lerp(A0.z, A1.z, wk));
      DS.glasses = t >= Tback9 ? 1 : 0; DS.tache = t >= Tmous - 0.06 ? 1 : 0;
      if (wk < 1) MAU_D.place(cam, p, 0.1, 'walk', [[0, 'focus']], t, { dist: wk * 1.0, dir: 0, still: true, k2cam: 0.8 });
      else { const g1 = bump(Tback9 - 0.25, Tback9 + 0.25, t), g2 = bump(Tmous - 0.3, Tmous + 0.25, t), look = Math.sin((t - Tback9) * 3.5) * smooth(Tback9 + 0.2, Tback9 + 0.4, t) * (1 - g2);
        MAU_D.place(cam, p, 0.1 + 0.35 * look, 'idle', [[0, 'focus'], [Tmous + 0.1, 'smug']], t, { still: true, k2cam: 0.8, hl: [-0.28, 0.86, 0.15], hr: [0.28, 0.86, 0.15] });
        if (g1 > 0.02) { const L0 = MAU_D.handWorld('l'), R0 = MAU_D.handWorld('r'); reach(MAU_D, p, 0.1, 'idle', [[0, 'focus']], t, { still: true, k2cam: 0.8, hl: [-0.28, 1.4, 0.3], hr: [0.28, 1.4, 0.3] }, { l: L0.lerp(faceSpot(MAU_D, -0.21, 0.04), g1), r: R0.lerp(faceSpot(MAU_D, 0.21, 0.04), g1) }); }
        else if (g2 > 0.02) { const R0 = MAU_D.handWorld('r'); reach(MAU_D, p, 0.1, 'idle', [[0, 'focus'], [Tmous + 0.1, 'smug']], t, { still: true, k2cam: 0.8, hl: [-0.28, 0.86, 0.15], hr: [0.28, 1.4, 0.3] }, { r: R0.lerp(faceSpot(MAU_D, 0.02, -0.12, 0.14), g2) }); }
        MAU_D.head.rotation.z = 0.05 * look; } },
    O({ place: 'b_club', focusOn: MAU_D }));
  fx(Tback9 + 0.02, 'sparkle', () => faceSpot(MAU_D, 0.15, 0.1, 0.2), 0.25); fx(Tmous + 0.02, 'sparkle', () => faceSpot(MAU_D, 0.0, -0.1, 0.2), 0.25); }
// B9c: the visitors' book: Gene Paycheki and Gerrard Hoppy already in it; his pen writes Arnold Palmtree ('names')
const BOOKP = V(SD.book.x, SD.top + 0.0, SD.book.z + 0.11), BOOKY = PI / 2;   // turned so it reads from the camera's side
const bookOn = (k01) => { showAt(BOOK, CW(BOOKP.x, BOOKP.y, BOOKP.z), 0, BOOKY, 0, 1); BOOK.userData.set({ write: k01 }); };
const DPOS = V(SD.front.x, 0, SD.front.z - 0.1);
{ const t0 = Tmous + 0.24, t1 = THello + 0.05, Tw0 = Tunder + 0.05, Tw1 = Tnames + 0.3;
  shot(t0, 'in', camT(t0, (t) => { bookOn(0); const B = BOOK.localToWorld(BOOK.userData.spot(BOOK.userData.line[0] + 100, BOOK.userData.line[1] - 120)), Lc = [B.x - CLUB.position.x, B.y, B.z - CLUB.position.z];
      return arcC(CW, t, t0 - 0.2, t1 + 0.2, Lc, [Lc[0] + 0.55, Lc[1] + 0.52, Lc[2] - 0.08], 0.3, 0.15, { fov: 40 }); }, 'insert', 0),
    (u, t) => { reset(); DS.glasses = 1; DS.tache = 1; const k = smooth(Tw0, Tw1, t); bookOn(k); BOOK.userData.set({ write: k });
      const tp = BOOK.userData.tipPx || BOOK.userData.line, wig = 0.004 * Math.sin((t - t0) * 40) * (k > 0 && k < 1 ? 1 : 0), tip = BOOK.localToWorld(BOOK.userData.spot(tp[0] + 6, tp[1] - 16)).add(V(0, 0.004 + Math.abs(wig) + (k >= 1 ? 0.02 * smooth(Tw1, Tw1 + 0.2, t) : 0), 0));
      const hand = tip.clone().add(V(0.015, PEN2.userData.tip, 0.025));
      reach(MAU_D, CW(DPOS.x, 0, DPOS.z), PI + 0.15, 'idle', [[0, 'focus']], t, { still: true, k2cam: 0.3, hl: [-0.3, 0.9, 0.3], lean: 0.25 }, { r: hand });
      showAt(PEN2, MAU_D.handWorld('r'), 0.25, PI, -0.1, 1); },
    O({ place: 'b_club', focusOn: null, dofType: 'insert' })); }
// B9d: at the sign-in desk: "Hello, I'm Arnold Palmtree." He tips his cap; the moustache slips on 'Palmtree'; the official leans in and squints
{ const t0 = THello + 0.05, t1 = T10 - 0.05, OP = V(SD.official.x, 0, SD.official.z), L = [lerp(DPOS.x, OP.x, 0.36), 1.45, lerp(DPOS.z, OP.z, 0.36)];
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 4.1, 66, 3), 0.42, 0.3, { fov: 40, dl: [0.1, 0, 0.1] }), 'ms'),
    (u, t) => { reset(); DS.glasses = 1; DS.tache = 1; DS.slip = smooth(TPalm - 0.05, TPalm + 0.25, t); bookOn(1);
      const tip = bump(THello - 0.05, TIm, t), cap = headW(MAU_D).add(V(0.12, 0.2, 0)).addScaledVector(toCam(headW(MAU_D)), 0.12), sl = smooth(TPalm + 0.05, TPalm + 0.3, t);
      MAU_D.place(cam, CW(DPOS.x, 0, DPOS.z), PI - 1.0, 'idle', [[0, 'smug'], [TPalm + 0.15, 'worried']], t, { still: true, k2cam: 0.8, hl: [-0.3, 0.9, 0.25], hr: [0.3, 0.9, 0.25] });
      const R0 = MAU_D.handWorld('r'); reach(MAU_D, CW(DPOS.x, 0, DPOS.z), PI - 1.0, 'idle', [[0, 'smug'], [TPalm + 0.15, 'worried']], t, { still: true, k2cam: 0.8, hl: [-0.3, 0.9, 0.25], hr: [0.3, 1.5, 0.3] },
        { r: R0.lerp(cap, tip).lerp(faceSpot(MAU_D, 0.02, -0.12, 0.14), sl) });
      MAU_D.body.rotation.z = 0.03 * Math.sin(t * 3.3);
      const lean = smooth(TIm, TArnold + 0.2, t); OFFICIAL.place(cam, CW(OP.x, 0, OP.z), 0.35, 'idle', [[0, 'stern'], [TIm, 'sceptical'], [TPalm + 0.15, 'focus']], t, { still: true, k2cam: 0.6, hl: [-0.3, lerp(0.9, 0.82, lean), lerp(0.25, 0.45, lean)], hr: [0.3, lerp(0.9, 0.82, lean), lerp(0.25, 0.45, lean)] });
      OFFICIAL.body.rotation.x = 0.22 * lean; OFFICIAL.head.rotation.z = 0.06 * lean; },
    O({ place: 'b_club', focusOn: MAU_D }));
  fx(TPalm + 0.12, 'sparkle', () => faceSpot(MAU_D, 0.15, -0.1, 0.2), 0.25); }

// ================================================================ [10] "It's like getting onto a talent show by writing famous singer on the form."
const Tgetting = wt(10, 'getting', 0.1), Ttalent = wt(10, 'talent', 0.36), Tshow = wt(10, 'show', 0.46), Tby = wt(10, 'by', 0.5), Twriting = wt(10, 'writing', 0.55), Tfamous = wt(10, 'famous', 0.64), Tsinger = wt(10, 'singer', 0.73), Tform = wt(10, 'form', 0.91), T11 = TB(11);
const SY = TM.stageY, JS = TM.judges;
const judgeAt = (c, i, t, wince) => { const p = TW(JS[i].x, 0, JS[i].z), w = wince; c.place(cam, p, PI + (i ? -0.25 : 0.25), 'sit', [[0, 'neutral'], [Tgetting + 0.1 + i * 0.15, i ? 'pain' : 'shock']], t, { seat: 0.47, edge: 0.18, still: true, k2cam: 0.7,
  hl: [lerp(-0.3, -0.27, w), lerp(0.95, 1.62, w), lerp(0.3, 0.02, w)], hr: [lerp(0.3, 0.27, w), lerp(0.95, 1.62, w), lerp(0.3, 0.02, w)] }); c.seat = STG; c.head.rotation.z = w * 0.08 * Math.sin(t * 6 + i); };
// B10a: crossfade to a talent night, from behind the judges' table: the singer belts into his mic under the TALENT NIGHT sign;
//       in the foreground the two judges clap their hands over their ears and shake their heads
{ const t0 = T10 - 0.05, t1 = Tby - 0.02, L = [0.05, 1.85, -0.6];
  shot(t0, 'in', camT(t0, (t) => arcC(TW, t, t0 - 0.2, t1 + 0.2, L, [0.5, 1.72, 4.1], 0.16, 0.16, { fov: 40, dl: [0, 0.1, 0] }), 'ms'),
    (u, t) => { reset(); STG.userData.set({ t, sign: smooth(t0, Ttalent, t) }); const belt = Math.sin((t - t0) * 5.5), w = smooth(Tgetting - 0.1, Tgetting + 0.3, t);
      SINGER.place(cam, TW(0.0, SY, -0.7), 0.0, 'idle', [[0, 'shock'], [Ttalent, 'pain']], t, { still: true, k2cam: 0.8, hl: [-0.6 - 0.05 * belt, 1.55 + 0.1 * belt, 0.3], hr: [0.12, 1.42, 0.3] });
      SINGER.body.rotation.x = -0.1 - 0.05 * belt; SINGER.head.rotation.z = 0.12 * belt;
      const h = SINGER.handWorld('r'); showAt(MIC, h, 0.2, 0, 0.15, 1.0);
      JUDGES.forEach((c, i) => { judgeAt(c, i, t, w); c.head.rotation.y = 0.25 * w * Math.sin((t - t0) * 7 + i * 2); }); },
    O({ place: 'b_stage', xf: true, focusOn: SINGER }));
  fx(Tgetting + 0.1, 'impact', () => SINGER.handWorld('r').add(V(0.1, 0.15, 0.1)), 0.35); fx(Ttalent + 0.05, 'sparkle', () => TW(0, SY + 3.1, -2.5), 0.9); }
// B10b: the sign-up sheet on the judges' table: he leans over from the stage side and writes FAMOUS SINGER; grins up at us on 'form'
const SFP = V(0.28, TM.jtop + 0.0, TM.jtable.z - 0.22), SFY = 0, SGP = V(0.3, 0, TM.jtable.z - 0.78);
{ const t0 = Tby - 0.02, t1 = T11 - 0.05, Tw0 = Twriting, Tw1 = Tsinger + 0.25;
  shot(t0, 'in', camT(t0, (t) => { showAt(SFORM, TW(SFP.x, SFP.y, SFP.z), 0, SFY, 0, 1); const B = SFORM.localToWorld(SFORM.userData.spot(470, 560)), Lc = [B.x - STG.position.x, B.y + 0.18, B.z - STG.position.z];
      return arcC(TW, t, t0 - 0.2, t1 + 0.2, [Lc[0] - 0.02, Lc[1] + 0.3, Lc[2] - 0.4], [Lc[0] + 0.22, Lc[1] + 0.95, Lc[2] + 1.35], -0.3, 0.14, { fov: 42 }); }, 'ms'),
    (u, t) => { reset(); STG.userData.set({ t, sign: 1 }); const k = smooth(Tw0, Tw1, t); showAt(SFORM, TW(SFP.x, SFP.y, SFP.z), 0, SFY, 0, 1); SFORM.userData.set(k);
      const tp = SFORM.userData.tipPx || SFORM.userData.line, up = smooth(Tw1, Tform - 0.05, t), tip = SFORM.localToWorld(SFORM.userData.spot(tp[0] + 8, tp[1] - 22)).add(V(0, 0.004 + 0.08 * up, 0));
      reach(SINGER, TW(SGP.x, 0, SGP.z), 0.05, 'idle', [[0, 'focus'], [Tform - 0.1, 'grin']], t, { still: true, k2cam: 0.8, hl: [-0.32, 0.85, 0.35], lean: lerp(0.3, 0.12, up) }, { r: tip.clone().add(V(-0.015, PEN.userData.tip, -0.02)), l: TW(SGP.x - 0.3, TM.jtop + 0.03, SGP.z + 0.48) });
      SINGER.head.rotation.x = lerp(0.25, -0.05, up); showAt(PEN, SINGER.handWorld('r'), 0.2, 0, 0.12, 1); },
    O({ place: 'b_stage', focusOn: SINGER }));
  fx(Tsinger + 0.3, 'sparkle', () => SFORM.localToWorld(SFORM.userData.spot(620, 520)).add(V(0, 0.05, 0)), 0.3); }

// ================================================================ [11] "Today there are golf trophies named after him, for the worst player of the day. And a film about his life."
const TToday = wt(11, 'Today', 0.0), Ttroph = wt(11, 'trophies', 0.17), Tafter = wt(11, 'after', 0.3), Tworst11 = wt(11, 'worst', 0.48), Tday = wt(11, 'day', 0.6), TAnd11 = wt(11, 'And', 0.68), Tfilm = wt(11, 'film', 0.77), Tlife11 = wt(11, 'life', 0.94), T12 = TB(12);
const TSP = CM.trophySpot;
const holdTrophy = (c, p, ry, tp, t, ex, o = {}) => { // both hands on the trophy's sides
  TROPHY.visible = true; TROPHY.position.copy(tp); TROPHY.rotation.set(o.tilt || 0, o.tyaw ?? 0, 0); TROPHY.updateMatrixWorld(true);
  const L = TROPHY.localToWorld(V(-0.105, 0.11, 0.0)), R = TROPHY.localToWorld(V(0.105, 0.11, 0.0));
  reach(c, p, ry, 'idle', ex, t, { still: true, k2cam: o.k2 ?? 0.85, hl: [-0.2, 1.1, 0.35], hr: [0.2, 1.1, 0.35], lean: o.lean }, { l: L, r: R }); };
const clap = (c, p, ry, t, ph, ex) => { const a = Math.abs(Math.sin((t + ph) * 9)); c.place(cam, p, ry, 'idle', ex, t, { still: true, k2cam: 0.7, hl: [-0.05 - 0.12 * a, 1.2, 0.36], hr: [0.05 + 0.12 * a, 1.2, 0.36] }); };
// B11a: crossfade to the clubhouse today: a club golfer hoists the trophy over his head on 'trophies'; two members clap
{ const t0 = T11 - 0.05, t1 = Tworst11 - 0.72, P = V(TSP.x, 0, TSP.z), L = [TSP.x, 1.5, TSP.z + 0.1];
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 3.4, -12, 2), -0.32, 0.22, { fov: 40, rise: 0.15 }), 'ms'),
    (u, t) => { reset(); CLUB.userData.set({ notice: 0, door: 0 }); const up = smooth(Ttroph - 0.3, Ttroph + 0.15, t), bob = 0.04 * Math.sin((t - Ttroph) * 8) * up;
      const tp = CW(P.x + 0.02, lerp(0.98, 1.66, up) + bob, P.z + lerp(0.32, 0.22, up));
      holdTrophy(GOLFER, CW(P.x, 0, P.z), 0.0, tp, t, [[0, 'happy'], [Ttroph, 'grin']], { lean: -0.06 * up });
      clap(MEMBERS[0], CW(P.x - 1.05, 0, P.z + 0.45), 0.6, t, 0, [[0, 'happy'], [Ttroph, 'laugh']]); clap(MEMBERS[1], CW(P.x + 1.1, 0, P.z + 0.35), -0.6, t, 0.13, [[0, 'kind']]); },
    O({ place: 'b_club', xf: true, focusOn: GOLFER }));
  fx(Ttroph + 0.12, 'sparkle', () => TROPHY.localToWorld(V(0, 0.45, 0.05)), 0.5); }
// B11b: closer on the trophy: the silhouette golfer on top, WORST PLAYER OF THE DAY on the plaque; he gives it a proud little shake
{ const t0 = Tworst11 - 0.72, t1 = TAnd11 - 0.08, P = V(TSP.x, 0, TSP.z);
  shot(t0, 'in', camT(t0, (t) => { const L = [P.x, 1.32, P.z + 0.4]; return arcC(CW, t, t0 - 0.2, t1 + 0.2, L, orbit(L, 1.35, 16, 4), 0.34, 0.2, { fov: 40 }); }, 'ms'),
    (u, t) => { reset(); CLUB.userData.set({ notice: 0, door: 0 }); const sh = 0.03 * Math.sin((t - t0) * 7), kiss = bump(Tday - 0.1, Tday + 0.5, t);
      const tp = CW(P.x + sh, 1.02 + 0.05 * kiss, P.z + 0.36 - 0.05 * kiss);
      holdTrophy(GOLFER, CW(P.x, 0, P.z), 0.0, tp, t, [[0, 'grin'], [Tday, 'happy']], { tilt: -0.1 * kiss, tyaw: 0.12 * Math.sin((t - t0) * 2.2) }); GOLFER.head.rotation.z = 0.06 * Math.sin((t - t0) * 3); },
    O({ place: 'b_club', focusOn: GOLFER }));
  fx(Tworst11 + 0.04, 'sparkle', () => TROPHY.localToWorld(V(0.05, 0.12, 0.1)), 0.3); fx(Tday + 0.05, 'sparkle', () => TROPHY.localToWorld(V(-0.03, 0.48, 0.05)), 0.3); }
// B11c: crossfade to a cinema at dusk: the marquee letters light up THE WORST GOLFER on 'film'; the queue shuffles forward, one points up
{ const t0 = TAnd11 - 0.08, t1 = T12 - 0.05, L = [-0.6, 2.6, 0.3];
  shot(t0, 'dusk', camT(t0, (t) => arcC(NW, t, t0 - 0.2, t1 + 0.2, L, [1.6, 1.1, 8.6], 0.2, 0.16, { fov: 42, dl: [0, 0.3, 0] }), 'ws'),
    (u, t) => { reset(); const lit = smooth(Tfilm - 0.15, Tfilm + 0.5, t); CIN.userData.set({ t, lit });
      QUEUE.forEach((c, i) => { const q = NM.queue[i], sh = 0.25 * smooth(t0, t1, t), p = NW(q.x - sh, q.y, q.z);
        if (i === 3) { const pt = smooth(Tfilm, Tfilm + 0.25, t); c.place(cam, p, -0.6, 'idle', [[0, 'neutral'], [Tfilm + 0.1, 'grin']], t, { still: true, k2cam: 0.7, hl: [-0.28, 0.85, 0.15], hr: [lerp(0.28, 0.35, pt), lerp(0.85, 1.95, pt), lerp(0.15, 0.3, pt)] }); c.head.rotation.x = -0.15 * pt; }
        else c.walkTo(cam, p.clone().add(V(0.12, 0, 0)), p, smooth(t0 + 0.1 * i, t1, t), 0, 1, -PI / 2 - 0.4, 'idle', [[0, i % 2 ? 'happy' : 'neutral']], t, { k2cam: 0.6, calm: true }); }); },
    O({ place: 'b_cinema', xf: true, focusOn: QUEUE[3], dofType: 'ws' }));
  fx(Tfilm + 0.45, 'sparkle', () => NW(1.5, 4.3, 0.3), 0.9); }

// ================================================================ [12] "Would you have let him play?"
const TWould = wt(12, 'Would', 0.02), Tyou = wt(12, 'you', 0.15), Tplay = wt(12, 'play', 0.7);
// B12: crossfade to the green at sunset, the flag blowing; Maurice looks down the course, turns to the lens on 'Would', thumbs up on 'you'
{ const t0 = T12 - 0.05, M0 = V(PIN.x - 0.9, 0, PIN.z + 0.7), L = [M0.x + 0.3, 1.4, M0.z - 0.2];
  shot(t0, 'sunset', camT(t0, (t) => arcC(GW, t, t0 - 0.1, DUR + 0.3, L, orbit(L, 3.6, 18, 4), 0.38, 0.24, { fov: 40, rise: 0.2 }), 'ms'),
    (u, t) => { reset(); const turn = smooth(TWould - 0.25, TWould + 0.2, t), th = smooth(Tyou - 0.15, Tyou + 0.15, t);
      MAURICE.place(cam, GW(M0.x, gy(M0.x, M0.z), M0.z), lerp(PI * 0.55, -0.25, turn), 'idle', [[0, 'kind'], [TWould, 'grin'], [Tplay, 'smug']], t, { still: true, k2cam: lerp(0.1, 0.85, turn), hl: [-0.28, 0.9, 0.15], hr: [lerp(0.28, 0.32, th), lerp(0.9, 1.5, th) + 0.02 * Math.sin(t * 5), lerp(0.15, 0.42, th)] });
      MAURICE.body.rotation.z = 0.02 * Math.sin(t * 1.3); },
    O({ place: GPLACE, xf: true, focusOn: MAURICE, sunYaw: 1, links: { crowd: 0, mood: 'idle', board: board6, wind: 1.3 } }));
  fx(Tyou + 0.12, 'sparkle', () => MAURICE.handWorld('r').add(V(0, 0.12, 0.05)), 0.3); }

X.P069.B = { CLUB, KIT, STG, CIN, GPLACE, OPLACE, OWNLINKS };
}
