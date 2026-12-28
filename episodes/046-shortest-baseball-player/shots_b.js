// Ep 046 shots, beats 7-14 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t.
// [7]  B1a (xf) the giant "50" cake rolls across the grass on a trailer, two groundsmen pushing, the camera tracking alongside,
//          the packed stands rising behind;  B1b closer, front three-quarter as it rolls to a stop (the lid trembles)
//      B1c on 'pops' the lid flies off, Eddie bursts up, arms high (flash, sparkle), the crowd cheers, the camera cranes up
//      B2  on 'number' Eddie turns to wave at the stands: the camera at his height sees "1/8" on his back
// [8]  B3  he struts to the plate with his toy bat, the camera tracking alongside at his height
//      B4a the umpire straightens up and holds up both hands on 'stops';  B4b Veeck walks in and hands over the contract on
//          'hands', the umpire reads it and shrugs
// [9]  B5  the pitcher on the mound doubled over laughing;  B6 side-on: Eddie crouched, the strike zone a glowing sliver,
//          four pitches sail over his head into the standing catcher's mitt, the BALL 1..4 counter flips
//      B7a Eddie trots down the line, a dotted path to first base, the camera tracking;  B7b he steps on the bag and tips
//          his cap, the crowd on its feet, hats thrown
// [10] B8  the empty batter's box, the toy bat in the dirt, a '?' on 'why', the cake wheeled away behind; the camera cranes
// [11] B9a (xf) a 1951 newspaper spins in: LEAGUE BANS LITTLE BATTER;  B9b the league office: VOID stamped on the contract on
//          'cancels';  B10a tracking along a long queue of players (the queue shuffles up);  B10b APPROVED on 'approved'
// [12] B11a (xf) a playground: the seeker counts at the tree while kids run to hide;  B11b he turns and searches, a tiny kid
//          pops out of his shirt pocket on 'pocket' and waves;  B11c the rules board stamps "4. NO HIDING IN POCKETS!"
// [13] B12a (xf) Eddie's giant baseball card spins in on the field, Eddie smiling inside;  B12b it flips to the stats, a gold
//          PERFECT stamp on 'perfect';  B12c closer: OUTS 0 ringed on 'out'
// [14] B13 (xf) Eddie on first base waving his cap to the lens, the crowd behind, GENIUS? / CHEATING? tags pop. Hold to the end.
// Sets: the ballpark and cast from agent A (X.P046, or prototypes/ricks-look/browns1951.js once READY; stand-ins from
// ballpark1938.js before that), my own sets and props in prototypes/ricks-look/browns1951b.js.
import * as BB from '../../prototypes/ricks-look/browns1951b.js';
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';
import { makeHat } from '../../prototypes/ricks-look/hats.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, wp, place, shot, fx, DUR, D2R, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const yawOf = (d) => Math.atan2(d.x, d.z);
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });

// ---------------- agent A's module (READY) / X.P046 / stand-ins ----------------
let A1 = null;
try { const src = await (await fetch('../../prototypes/ricks-look/browns1951.js', { cache: 'no-store' })).text(); if (/^\s*\/\/\s*READY:/.test(src.split('\n')[0] || '')) A1 = await import('../../prototypes/ricks-look/browns1951.js'); } catch (e) { A1 = null; }
const P = X.P046 || null, SB = (P && P.SB) || A1;
const pk = (...keys) => { for (const k of keys) { const v = k.split('.').reduce((o, q) => (o == null ? o : o[q]), P); if (v) return v; } return null; };

// ---------------- sets ----------------
let PARK = pk('sets.park', 'sets.ballpark', 'sets.full'), N_PARK = PARK ? Object.keys(X.SETS).find(n => X.SETS[n] === PARK) : null;
if (!PARK) { N_PARK = 'b_park'; PARK = X.addSet(N_PARK, A1 && A1.ballpark1951 ? A1.ballpark1951(THREE, {}) : BP.ballpark(THREE, {})); }
PARK.userData.cam = PARK.userData.cam || cam;
const OFF = X.addSet('b_office', BB.leagueOffice(THREE)), N_OFF = 'b_office';
const PLAY = X.addSet('b_play', BB.playground(THREE)), N_PLAY = 'b_play';
const PM = PARK.userData.marks || {};
const mkP = (n, d) => (PM[n] && PM[n].isVector3 ? PM[n].clone() : d.clone());
const HOME = mkP('home', V(0, 0, 0)), FIRST = mkP('first', V(19.4, 0, -19.4)), MOUND = mkP('mound', V(0, 0.25, -18.4)), BAT_M = mkP('batter', V(-0.95, 0.03, 0.05)), CATCH_M = mkP('catcher', V(0, 0.03, 1.15)), UMP_M = mkP('ump', V(0.15, 0.03, 2.05));
const PW = (x, y, z) => wp(PARK, V(x, y, z)), PV = (v) => wp(PARK, v);
const GY = (x, z) => (PARK.userData.groundY ? PARK.userData.groundY(x, z) : 0.0);   // set-local ground height (flat field)
const crowdQ = (q) => (t) => (typeof q === 'function' ? q(t) : q);

// ---------------- cast ----------------
const BROWN = '#5a3418', ORANGE = '#ff7a1a', WHITE = '#f8f6ee';
const kit = (c) => c;
const ES = 0.6;   // stand-in Eddie: a scaled player (3 ft 7 in)
const eddieStand = () => BP.playerSpec(0, { seed: 461, hat: 'flatcap', hatC: BROWN, hair: '#2a1a12', costume: { base: WHITE, collar: BROWN, buttons: ORANGE, belt: BROWN, buckle: '#d8c8a0', trousers: WHITE, seed: 461 }, sleeve: WHITE, legC: BROWN });
const mk = async (spec, o = {}) => { const c = X.addCast(makeSticky(THREE, spec)); if (o.scale) c.root.scale.setScalar(o.scale); return c; };
const EDDIE = pk('EDDIE', 'ED', 'cast.eddie') || await mk(A1 && A1.eddieSpec ? A1.eddieSpec() : eddieStand(), { scale: A1 && A1.eddieSpec ? 0 : ES });
const ESC = EDDIE.root.scale.x || 1;
if (!pk('EDDIE', 'ED', 'cast.eddie') && !(A1 && A1.eddieSpec)) { BP.uniform(THREE, EDDIE, { text: 'SL', color: BROWN, stroke: ORANGE, fs: 90, y: 190, pin: false }); paintBack(EDDIE, '1/8'); }
const VEECK = pk('VEECK', 'VE', 'cast.veeck') || await mk(A1 && A1.veeckSpec ? A1.veeckSpec() : { bean: true, seed: 612, hat: 'none', hair: '#a86a32', hairStyle: 'side', wide: 1.05, costume: { base: '#f2e6c8', collar: '#f2e6c8', buttons: '#8a6a4a', trousers: '#6a5a4a', seed: 612 }, sleeve: '#f2e6c8', legC: '#6a5a4a', shoe: '#3a2418' });
const PITCH = pk('PITCHER', 'PI', 'cast.pitcher') || await mk(A1 && A1.pitcherSpec ? A1.pitcherSpec() : BP.playerSpec(1, { seed: 620 }));
const CATCH = pk('CATCHER', 'CA', 'cast.catcher') || await mk(A1 && A1.catcherSpec ? A1.catcherSpec() : BP.playerSpec(3, { seed: 621 }));
const UMP = pk('UMP', 'UM', 'cast.ump') || await mk(A1 && A1.umpSpec ? A1.umpSpec() : BP.umpSpec(0));
const CREW = await Promise.all([0, 1].map(i => mk({ bean: true, seed: 630 + i, hat: 'flatcap', hatC: ['#2a5a3a', '#5a3418'][i], hair: '#3a2416', costume: { base: ['#e8dcc0', '#c8d8e8'][i], braces: '#7a4a2a', trousers: '#4a4a5a', seed: 630 + i }, sleeve: ['#e8dcc0', '#c8d8e8'][i], legC: '#4a4a5a', shoe: '#2a1a14' })));
const OFFICIAL = await mk({ bean: true, seed: 640, hat: 'none', hair: '#9a9a9a', hairStyle: 'side', glasses: true, tache: true, tacheC: '#8a8a8a', brows: 'thick', wide: 1.08, costume: { base: '#3a3e4a', collar: '#ffffff', cravat: '#c8202c', buttons: '#c8b070', trousers: '#3a3e4a', seed: 640 }, sleeve: '#3a3e4a', legC: '#3a3e4a', shoe: '#17121c' });
const KITS = [['#d8302a', '#ffffff'], ['#1f3a8a', '#ffd23a'], ['#2a7a3a', '#ffffff'], ['#b8bcc4', '#1f3a8a'], ['#6a2a8a', '#ffd23a'], ['#ff7a1a', '#17121c'], ['#f4f0e4', '#d8302a'], ['#17121c', '#ffd23a']];
const QUEUE = await Promise.all(KITS.map(([b, tr], i) => mk({ bean: true, seed: 650 + i, hat: 'flatcap', hatC: tr === '#ffffff' ? b : tr, hairStyle: 'side', hair: ['#3a2416', '#c8944a', '#1a1214', '#6a3a1e'][i % 4], tache: i % 3 === 1, costume: { base: b, collar: tr, buttons: tr, belt: tr, trousers: b, seed: 650 + i }, sleeve: b, legC: tr, shoe: '#17121c' })));
const kid = (i, o = {}) => ({ bean: true, seed: 670 + i, R: 0.25, top: o.top ?? 1.0, hip: o.hip ?? 0.5, hat: ['beanie', 'none', 'flatcap', 'none'][i % 4], hatC: ['#d8302a', '#000', '#2a68d0', '#000'][i % 4], hair: ['#8a5a2a', '#e8c060', '#3a2416', '#c86a2a'][i % 4], hairStyle: 'side',
  costume: { base: ['#ffd23a', '#2a68d0', '#e0322a', '#4ac06a'][i % 4], stripes: i % 2 ? '#ffffff' : null, trousers: ['#2a4a8a', '#5a4a3a', '#2a4a8a', '#7a5a3a'][i % 4], seed: 670 + i }, sleeve: ['#ffd23a', '#2a68d0', '#e0322a', '#4ac06a'][i % 4], legC: '#e8c8b0', shoe: '#5a3a22' });
const SEEK = await mk(kid(0, { top: 1.12, hip: 0.58 })), HIDERS = await Promise.all([1, 2].map(i => mk(kid(i)))), TINY = await mk(kid(3), { scale: 0.2 });
function paintBack(c, txt) { let tm = null; c.body.traverse(q => { if (!tm && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) tm = q; }); if (!tm) return;
  const cv = tm.material.map.image, x = cv.getContext('2d'), S2 = cv.width; x.save(); x.font = '800 120px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = ORANGE; x.fillStyle = BROWN;
  for (const cx of [0, S2]) { x.strokeText(txt, cx, 230); x.fillText(txt, cx, 230); } x.restore(); tm.material.map.needsUpdate = true; }

// ---------------- props ----------------
const CAKE_A = !!(SB && SB.cake), CAKE = pk('props.CAKE', 'props.cake') || X.addProp(CAKE_A ? SB.cake(THREE) : BB.cakeB(THREE));
const cakeSet = (q) => CAKE.userData.set({ ...q, wheel: (q.roll || 0) / 0.3 });
CAKE.traverse(q => { q.userData.noCheck = true; });
const CM_ = CAKE.userData.marks || {}, CAKE_BED = CM_.inside ? CM_.inside.y : 0.62, CAKE_TOP = CM_.top ? (CM_.top.isVector3 ? CM_.top.y : CM_.top) : 2.46;
const CAKE_YAW = CAKE_A ? Math.PI / 2 : 0, CAKE_BACK = CAKE_A && CM_.hitch ? Math.abs(CM_.hitch.z) - 0.4 : 1.75, cakeLid = () => (CAKE.userData.parts && CAKE.userData.parts.lid) || CAKE.userData.lid;
const RISER = X.addProp((() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1, 20), new THREE.MeshStandardMaterial({ color: '#d8d0c0', roughness: 0.7 })); const g = new THREE.Group(); m.position.y = -0.5; g.add(m); return g; })());
const mkBat = () => P_(SB && SB.bat ? SB.bat(THREE, { scale: 0.55 }) : (() => { const b = BP.bat(THREE); b.scale.setScalar(0.6); const g = new THREE.Group(); g.add(b); return g; })());
const BAT = pk('props.BAT') || mkBat(), BAT2 = mkBat();
const BALLS = pk('props.BALLS') || [0, 1, 2, 3].map(() => P_(BP.baseball(THREE)));
const ZONE_A = pk('props.ZONE'), ZONE = ZONE_A || X.addProp(BB.zoneB(THREE)), COUNT = X.addProp(BB.countBoard(THREE)), PATH = pk('props.PATH');
const QM = X.addProp(BB.qPop(THREE, '?', { h: 0.62 })); const QSH = X.addProp(BB.inkShield(THREE, QM));
const showQ = (pos, q, h = 1) => { QM.visible = q > 0.01; QM.position.copy(pos); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q * h)); QSH.visible = QM.visible; };
const PAPER = P_(BB.newspaper(THREE)), CONTRACT = P_(BB.paper(THREE)), CONTRACT2 = P_(BB.paper(THREE)), FORM = P_(BB.paper(THREE, { title: 'PLAYER APPROVAL', name: 'NEW PLAYER' })), STAMPER = P_(BB.stamper(THREE));
const CARD = X.addProp(BB.bigCard(THREE));
const HATS = [...Array(12)].map((_, i) => P_(BB.hatProp(THREE, i)));
const CAPH = P_((() => { const g = new THREE.Group(); const h = makeHat(THREE, 'flatcap', { color: BROWN, hatC: BROWN }); h.scale.setScalar(0.62); g.add(h); return g; })());
const POCKET = X.addProp((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.03), new THREE.MeshStandardMaterial({ color: '#ffe680', roughness: 0.6 })); m.position.y = -0.11; g.add(m); g.traverse(q => { q.userData.noCheck = true; }); return g; })());
const DOTS = P_((() => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.09, 14), m); d.rotation.x = -Math.PI / 2; d.userData.inkClass = 'hidden'; g.add(d); } return g; })());
const TAGS = ['GENIUS?', 'CHEATING?'].map((s, i) => { const sp = BB.label(THREE, s, { fill: i ? '#ff4a3a' : '#4af07a', h: 0.17, strokeW: 34 }); sp.material.depthTest = false; sp.renderOrder = 9; return X.addProp(sp); });
const tagShow = (sp, pos, q) => { sp.visible = q > 0.01; sp.position.copy(pos); sp.scale.copy(sp.userData.base).multiplyScalar(Math.max(1e-3, q)); };

// ---------------- moves ----------------
const scaleOf = (c) => c.root.scale.x || 1;
const stroll = (c, p, yaw, dist, t, expr, o = {}) => { c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw, 0); c.face2cam(cam, o.k2cam ?? 0.55);
  c.pose(o.run ? 'run' : 'walk', t, { dir: 0, dist: dist / scaleOf(c), step: o.step, ...o }); c.face(expr, t, 0, o); c.root.updateMatrixWorld(true); };
const holdBat = (c, B, t, o = {}) => { B.visible = true; c.root.updateMatrixWorld(true); const h = c.hand(o.side || 'r'); h.getWorldPosition(B.position); B.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); B.rotateX(o.rx ?? -0.35); B.rotateZ(o.rz ?? -0.5); };
const inHand = (c, obj, s, off = V(0, 0, 0), rot = null) => { obj.visible = true; c.root.updateMatrixWorld(true); obj.position.copy(hw(c, s)).add(off); obj.quaternion.copy(c.root.getWorldQuaternion(new THREE.Quaternion())); if (rot) obj.rotateX(rot[0]), obj.rotateY(rot[1]), obj.rotateZ(rot[2]); };
const flyBall = (b, a, z, t0, t1, t, arc = 0.6) => { if (t < t0 || t > t1 + 0.06) { b.visible = false; return; } const k = clamp((t - t0) / (t1 - t0)), p = a.clone().lerp(z, k); p.y += arc * Math.sin(Math.PI * k);
  if (b.userData.fly) b.userData.fly(p, k < 1 ? z.clone().sub(a).multiplyScalar(1 / (t1 - t0)) : null, t * 40); else { b.visible = true; b.position.copy(p); if (b.userData.set) b.userData.set({ spin: t * 40 }); } };

// ===================================================================================================================
// [7] "On game day, a giant birthday cake rolls onto the field, and out pops Eddie, wearing number one eighth."
const T7 = TB(7), Tstop = wt(7, 'out', 0.55) - 0.3, Tpop = wt(7, 'out', 0.55) + 0.06, Ted = wt(7, 'Eddie', 0.66), Tnum = wt(7, 'number', 0.8), T8 = TB(8);
const CZ = -3.6, CX0 = -15.5, CX1 = -3.4;
const cakeX = (t) => { const k = clamp((t - T7 + 0.9) / (Tstop - T7 + 0.9)); return CX1 - (CX1 - CX0) * (1 - k) * (1 - k); };
const cakeAt = (t) => PW(cakeX(t), GY(cakeX(t), CZ), CZ);
const crowd7 = (t) => ({ cheer: 0.2 + 0.75 * ease(Tpop - 0.1, Tpop + 0.4, t), stand: lerp(0.15, 0.7, ease(T7, Tstop, t)) + 0.3 * ease(Tpop, Tpop + 0.5, t), hush: 0 });
// Eddie inside the cake: hidden on the bed, then a riser lifts him so his chest clears the rim
const eddieY = (t) => lerp(CAKE_BED, CAKE_TOP - 0.42 * ESC / 0.6, smooth(Tpop - 0.02, Tpop + 0.2, t));
const stageCake = (t, o = {}) => { const c = cakeAt(t); CAKE.visible = true; CAKE.position.copy(c); CAKE.rotation.set(0, CAKE_YAW, 0); cakeSet({ lid: clamp((t - Tpop + 0.05) / 0.5), roll: cakeX(t) - CX0 });
  if (t < Tpop - 0.02 && cakeLid()) cakeLid().rotation.z = 0.06 * Math.sin(t * 40) * ease(Tstop - 0.1, Tpop, t);
  // groundsmen pushing at the back (the -x end)
  const moving = t < Tstop; CREW.forEach((cr, i) => { const p = c.clone().add(V(-CAKE_BACK, 0, i ? 0.5 : -0.5)); if (moving) stroll(cr, p, Math.PI / 2, cakeX(t) - CX0, t, 'focus', { k2cam: 0.3, hl: [-0.2, 1.0, 0.45], hr: [0.2, 1.0, 0.45], step: 0.55 });
    else place(cr, p.clone().add(V(-0.3 * ease(Tstop, Tstop + 0.6, t), 0, 0)), Math.PI / 2 - (i ? 0.6 : -0.6) * ease(Tstop, Tpop, t), t > Tpop ? 'cheer' : 'idle', t > Tpop ? 'laugh' : 'happy', t, { k2cam: 0.5, ph: i }); });
  RISER.visible = true; const ey = eddieY(t); RISER.position.copy(c).add(V(0, ey, 0)); RISER.scale.set(1, Math.max(0.01, ey - CAKE_BED), 1);
  return c; };
const eddieInCake = (t, yaw, pose, expr, o = {}) => { const c = CAKE.position; place(EDDIE, V(c.x, c.y + eddieY(t), c.z), yaw, pose, expr, t, { k2cam: 0.55, ph: 0.3, ...o }); EDDIE.root.visible = t > Tpop - 0.05; };
// B1a: tracking alongside the rolling cake, the stands behind
const Tcake = wt(7, 'cake', 0.3);
{ const t0 = T7, t1 = Tcake;
  shot(t0, 'day', camT(t0, (t) => { const c = cakeAt(t), k = smooth(t0, t1, t); return { p: c.clone().add(V(lerp(3.6, 2.8, k), 1.25, -7.6)), l: c.clone().add(V(lerp(0.4, 0.1, k), 1.35, 0)) }; }, 'fs'),
    (u, t) => { stageCake(t); }, O({ place: N_PARK, xf: true, dofType: 'fs', crowd: crowd7 })); }
// B1b: closer, front three-quarter as it rolls to a stop (the lid trembles)
{ const t0 = Tcake, t1 = wt(7, 'and', 0.52);
  shot(t0, 'day', camT(t0, (t) => { const c = cakeAt(t), k = smooth(t0, t1 + 0.2, t); return { p: c.clone().add(V(lerp(3.6, 3.0, k), lerp(0.9, 1.05, k), lerp(-6.0, -5.3, k))), l: c.clone().add(V(0.2, 1.25, 0)) }; }, 'fs'),
    (u, t) => { stageCake(t); }, O({ place: N_PARK, dofType: 'fs', crowd: crowd7 }));
  fx(Tstop + 0.02, 'dust', () => CAKE.position.clone().add(V(0.8, 0.15, -0.9)), 0.8); }
// B1c+B2: the lid pops, Eddie bursts up, arms high (the camera cranes up), then on 'number' he turns to wave at the stands
// while the camera swings round behind him: "1/8" on his back, the crowd roaring beyond
{ const t0 = wt(7, 'and', 0.52), t1 = T8 + 0.17, Tturn = Tnum - 0.15;
  shot(t0, 'day', camT(t0, (t) => { const c = cakeAt(t), k = smooth(t0, Tpop + 0.5, t), o = smooth(Tturn - 0.1, t1, t);
      const tg = c.clone().add(V(0, lerp(CAKE_TOP - 0.1, eddieY(t) + 0.66 * ESC / 0.6, k), 0)), a = lerp(125, 205, o) * D2R, r = lerp(lerp(5.4, 4.2, k), 2.9, o), y = lerp(lerp(0.1, 0.0, k), -0.25, o);
      return { p: tg.clone().add(V(Math.sin(a) * r, y, Math.cos(a) * r)), l: tg.clone().add(V(0, 0.1 * (1 - o), 0)) }; }, 'ms'),
    (u, t) => { stageCake(t); const turn = smooth(Tturn, Tturn + 0.5, t); eddieInCake(t, lerp(2.6, 0.2, turn), turn > 0.05 ? 'wave' : 'cheer', [[t0, 'happy'], [Ted, 'grin'], [Tturn + 0.3, 'laugh']], { still: true, k2cam: lerp(0.5, 0, turn) }); },
    O({ place: N_PARK, dofType: 'ms', focusOn: EDDIE, crowd: crowd7 }));
  fx(Tpop + 0.02, 'flash', () => CAKE.position.clone().add(V(0, CAKE_TOP + 0.2, 0)), 1.0); fx(Ted, 'sparkle', () => headW(EDDIE).add(V(0.25, 0.25, -0.1)), 0.7);
  fx(wt(7, 'eighth', 0.95) + 0.05, 'sparkle', () => EDDIE.root.localToWorld(V(0.0, 1.15, -0.25)), 0.5); }

// ===================================================================================================================
// [8] "Then he walks up to bat for real. The umpire stops the game, but Veeck hands over the contract."
const E8a = PW(-2.4, 0, -1.5), E8b = BAT_M.clone().add(V(-0.05, 0, -0.1)); const E8b_w = PV(E8b);
const Tw8 = wt(8, 'he', 0.08), Tbox = wt(8, 'The', 0.4);
const ed8 = (t) => { const k = smooth(Tw8 - 0.25, Tbox, t), p = E8a.clone().lerp(E8b_w, k); return { p, k, d: k * E8a.distanceTo(E8b_w), yaw: yawOf(E8b_w.clone().sub(E8a)) }; };
const BATYAW = Math.PI / 2;   // a right-handed batter faces +x (the plate), looking toward the mound (-z)
const homeTeam = (t, o = {}) => { // catcher crouched behind the plate, umpire behind him
  place(CATCH, PV(CATCH_M), Math.PI, o.cpose || 'kneel', o.cexpr || 'neutral', t, { k2cam: 0.4, ph: 1.1 });
  if (!o.noUmp) place(UMP, PV(UMP_M), Math.PI, 'idle', 'sceptical', t, { k2cam: 0.4, ph: 2.1 }); };
const eddieAtBat = (t, expr = 'focus', o = {}) => { const c = o.crouch || 0, wig = Math.sin(t * 6) * 0.03 * (o.still ? 0.3 : 1);
  place(EDDIE, E8b_w, BATYAW - 0.3 + (o.turn || 0), 'idle', expr, t, { k2cam: o.k2cam ?? 0.55, still: true, hr: [0.2 + wig, 1.5 - 0.22 * c, 0.14 + 0.05 * c], hl: [0.06 + wig, 1.38 - 0.22 * c, 0.18 + 0.05 * c], fl: [-0.22, 0.05 + 0.34 * c, 0.06], fr: [0.22, 0.05 + 0.34 * c, -0.02] });
  EDDIE.body.position.y -= 0.05 + 0.26 * c; EDDIE.body.rotation.x += 0.22 * c; EDDIE.root.updateMatrixWorld(true);
  const h = hw(EDDIE, 'r').lerp(hw(EDDIE, 'l'), 0.5), dir = V(-0.35 + wig, 1, -0.45).applyQuaternion(EDDIE.root.quaternion); if (SB && SB.holdBat) SB.holdBat(BAT, h, dir); else holdBat(EDDIE, BAT, t, { rx: -0.2, rz: 0.55 }); };
const batOnShoulder = (t) => { const h = hw(EDDIE, 'r'), dir = V(0.1, 0.8, -0.9).applyQuaternion(EDDIE.root.quaternion); if (SB && SB.holdBat) SB.holdBat(BAT, h, dir); else holdBat(EDDIE, BAT, t, { rx: -0.25, rz: 0.4 }); };
// B3: he struts to the plate with his toy bat, the camera tracking alongside at his height
{ const t0 = Tw8, t1 = Tbox;
  shot(t0, 'day', camT(t0, (t) => { const { p, yaw } = ed8(t), f = V(Math.sin(yaw), 0, Math.cos(yaw)), sd = V(f.z, 0, -f.x); return { p: p.clone().addScaledVector(f, 1.9).addScaledVector(sd, -1.25).add(V(0, 0.82, 0)), l: p.clone().addScaledVector(f, 0.2).add(V(0, 0.66, 0)) }; }, 'ms'),
    (u, t) => { const { p, d, yaw, k } = ed8(t); if (k < 0.999) stroll(EDDIE, p, yaw, d, t, [[t0, 'smug'], [wt(8, 'real', 0.3), 'grin']], { k2cam: 0.55, step: 0.95, hl: [-0.2, 0.9, 0.2], hr: [0.24, 1.42, 0.12] }); else eddieAtBat(t, 'grin');
      if (k < 0.999) batOnShoulder(t); homeTeam(t); place(PITCH, PV(MOUND), 0, 'idle', 'neutral', t, { k2cam: 0.3 }); },
    O({ place: N_PARK, dofType: 'ms', focusOn: EDDIE, crowd: () => ({ cheer: 0.55, stand: 0.6 }) })); }
// B4a: the umpire straightens up and holds up both hands on 'stops'
const Tst = wt(8, 'stops', 0.55), Tbut = wt(8, 'but', 0.65), Thand = wt(8, 'hands', 0.72), Tcon = wt(8, 'contract', 0.85), T9 = TB(9);
const UMP2 = PV(UMP_M.clone().add(V(0.9, 0, -0.35)));
const umpUp = (t) => smooth(Tst - 0.95, Tst - 0.05, t);
{ const t0 = Tbox, t1 = Tbut;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: UMP2.clone().add(V(lerp(1.0, 0.6, k), 1.3, lerp(-3.6, -3.1, k))), l: UMP2.clone().add(V(0.15, 1.15, -0.2)) }; }, 'fs'),
    (u, t) => { eddieAtBat(t, [[t0, 'focus'], [Tst + 0.1, 'surprised']], { turn: 0.5 * ease(Tst, Tst + 0.4, t) }); homeTeam(t, { noUmp: true, cexpr: t > Tst ? 'surprised' : 'neutral' });
      const ku = umpUp(t), p = PV(UMP_M).lerp(UMP2, ku), yaw = Math.PI + 0.55 * ku;
      if (ku > 0.02 && ku < 0.98) stroll(UMP, p, yaw, ku * 1.0, t, 'sceptical', { k2cam: 0.5, step: 0.75 }); else place(UMP, p, yaw, ku >= 0.98 ? 'stop' : 'idle', [[t0, 'sceptical'], [Tst, 'angry']], t, { k2cam: 0.55, accents: [Tst + 0.1], ...(ku >= 0.98 ? { hl: [-0.36, 1.62 + 0.04 * Math.sin(t * 10), 0.45], hr: [0.36, 1.62 - 0.04 * Math.sin(t * 10), 0.45] } : {}) }); },
    O({ place: N_PARK, dofType: 'fs', focusOn: UMP, crowd: (t) => ({ cheer: 0.5 * (1 - ease(Tst, Tst + 0.5, t)), hush: 0.5 * ease(Tst, Tst + 0.5, t), stand: 0.6 }) })); }
// B4b: Veeck walks in and hands over the contract; the umpire reads it and shrugs
const VE1 = PV(UMP_M.clone().add(V(1.85, 0, -0.9))), VE0 = VE1.clone().add(V(1.3, 0, -0.5));
const Tread = Tcon - 0.05, Tshrug = Math.min(T9 - 0.3, Tcon + 0.42);
{ const t0 = Tbut, t1 = T9;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1, t), m = UMP2.clone().lerp(VE1, 0.5); return { p: m.clone().add(V(lerp(0.9, 0.5, k), 1.5, lerp(-3.9, -3.4, k))), l: m.clone().add(V(0.05, 1.3, 0)) }; }, 'ms'),
    (u, t) => { const kv = smooth(t0 - 0.55, Thand - 0.15, t), vp = VE0.clone().lerp(VE1, kv), vy = yawOf(UMP2.clone().sub(VE1));
      if (kv < 0.995) stroll(VEECK, vp, yawOf(VE1.clone().sub(VE0)), kv * VE0.distanceTo(VE1), t, 'grin', { k2cam: 0.6, step: 0.75 });
      else place(VEECK, VE1, vy - 0.35, ease(Thand - 0.15, Thand + 0.1, t) < 1 || t < Tread ? 'offer' : 'hips', [[t0, 'grin'], [Tshrug, 'smug']], t, { k2cam: 0.55, k: ease(Thand - 0.2, Thand + 0.05, t), accents: [Thand] });
      place(UMP, UMP2, Math.PI + 0.55 + 0.45 * ease(t0, Thand, t), t > Tshrug ? 'shrug' : t > Tread ? 'hold' : 'stop', [[t0, 'angry'], [Thand, 'sceptical'], [Tread + 0.1, 'surprised'], [Tshrug, 'neutral']], t, { k2cam: 0.55, accents: [Thand, Tshrug] });
      // the contract: in Veeck's hand, across on 'hands', then held up to read
      const give = ease(Thand - 0.05, Tread, t); const a = hw(VEECK, 'l').add(V(0, 0.12, 0)), b = hw(UMP, 'l').clone().lerp(hw(UMP, 'r'), 0.5).add(V(0, 0.16, 0)); CONTRACT.visible = true; CONTRACT.userData.set({});
      CONTRACT.position.copy(a.lerp(b, give)); CONTRACT.rotation.set(0, UMP.root.rotation.y + Math.PI + (1 - give) * 0.8, 0); CONTRACT.rotateX(-0.25); CONTRACT.scale.setScalar(0.7);
      eddieAtBat(t, 'smug'); },
    O({ place: N_PARK, dofType: 'ms', focusOn: UMP, crowd: () => ({ cheer: 0.2, hush: 0.2, stand: 0.5 }) })); }

// ===================================================================================================================
// [9] "The pitcher can't stop laughing. Four throws, all too high. Eddie walks to first, and the crowd goes wild."
const Tlaugh = wt(9, 'laughing', 0.2), Tfour = wt(9, 'Four', 0.3), Thigh = wt(9, 'high', 0.5), Tewalk = wt(9, 'Eddie', 0.55), Tcrowd = wt(9, 'crowd', 0.82), T10 = TB(10);
const MOUNDW = PV(MOUND);
// B5: the pitcher on the mound doubled over laughing; the camera low from the plate side, pushing in
{ const t0 = T9, t1 = Tfour;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: MOUNDW.clone().add(V(lerp(1.9, 1.5, k), lerp(1.3, 1.4, k), lerp(3.8, 3.2, k))), l: MOUNDW.clone().add(V(0, 1.38, 0)) }; }, 'ms'),
    (u, t) => { const bend = 0.32 + 0.08 * Math.sin(t * 13); place(PITCH, MOUNDW, 0.35, 'clutch', 'laugh', t, { k2cam: 0.6, still: true, hl: [-0.12, 1.05 + 0.03 * Math.sin(t * 13), 0.3], hr: [0.14, 1.08, 0.28] });
      PITCH.body.rotation.x = (0.2 + bend) * ease(t0 - 0.25, Tlaugh - 0.1, t); PITCH.head.rotation.z = 0.08 * Math.sin(t * 6.5); PITCH.root.updateMatrixWorld(true); },
    O({ place: N_PARK, xf: false, dofType: 'ms', focusOn: PITCH, crowd: () => ({ cheer: 0.55, stand: 0.6 }) }));
  fx(Tlaugh + 0.1, 'steam', () => headW(PITCH).add(V(0.35, 0.3, 0)), 0.4); }
// B6: side-on: Eddie crouched, the zone a glowing sliver; four pitches sail over his head into the catcher's raised mitt
const PITCHES = [0, 1, 2, 3].map(i => lerp(Tfour + 0.22, Thigh + 0.2, i / 3));
const nBalls = (t) => PITCHES.filter(T => t >= T).length;
const catcherUp = (t) => ease(PITCHES[0] - 0.42, PITCHES[0] - 0.1, t);
const stageCatcher = (t) => { const up = catcherUp(t), reach = PITCHES.reduce((m, T) => Math.max(m, ease(T - 0.3, T - 0.02, t) * (1 - ease(T + 0.12, T + 0.3, t))), 0);
  if (up < 0.5) place(CATCH, PV(CATCH_M), Math.PI, 'kneel', 'focus', t, { k2cam: 0.4, still: true });
  else place(CATCH, PV(CATCH_M), Math.PI, 'idle', [[PITCHES[0], 'surprised'], [PITCHES[2], 'laugh']], t, { k2cam: 0.45, still: true, hl: [-0.25, lerp(1.55, 2.05, reach), 0.42], hr: [0.25, 1.1, 0.3] });
  CATCH.root.updateMatrixWorld(true); };
{ const t0 = Tfour, t1 = Tewalk - 0.06;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1, t), h = PV(HOME); return { p: h.clone().add(V(lerp(2.4, 2.1, k), 1.2, lerp(-3.2, -2.9, k))), l: h.clone().add(V(-0.45, 1.1, 0.5)) }; }, 'fs'),
    (u, t) => { eddieAtBat(t, [[t0, 'focus'], [PITCHES[1], 'grin']], { still: true, crouch: ease(t0 - 0.3, t0 + 0.1, t) }); stageCatcher(t); place(UMP, PV(UMP_M), Math.PI, 'idle', 'focus', t, { k2cam: 0.35 });
      if (t >= PITCHES[3] + 0.05) place(UMP, PV(UMP_M), Math.PI - 0.6, 'point', 'happy', t, { k2cam: 0.4 });
      // the zone: a sliver from Eddie's knees to his chest
      ZONE.visible = true; ZONE.position.copy(PV(HOME)); ZONE.rotation.set(0, 0, 0); const n = nBalls(t), Tn = PITCHES[Math.max(0, n - 1)], nk = n ? clamp((t - Tn) / 0.25) : 1;
      if (ZONE_A) { const z = SB.zoneOf(EDDIE, 1); ZONE.userData.set({ ...z, w: 0.5, d: 0.43, glow: 1, pulse: 0.5 + 0.5 * Math.sin(t * 9), fill: 1, count: n, countK: nk, cam, label: 0, tags: 0, strike: 0, ruler: 0 }); }
      else ZONE.userData.set({ y0: 0.3 * ESC / 0.6, h: 0.038, glow: 0.7 + 0.3 * Math.sin(t * 9), th: 0.02 });
      const mitt = hw(CATCH, 'l'); PITCHES.forEach((T, i) => flyBall(BALLS[i], MOUNDW.clone().add(V(0.3, 1.8, 0.6)), mitt, T - 0.42, T, t, 0.35));
      if (!ZONE_A) { COUNT.visible = true; COUNT.position.copy(PV(HOME)).add(V(-0.3, 2.85, 0.1)); COUNT.quaternion.copy(cam.quaternion); COUNT.userData.set({ n, k: nk }); } },
    O({ place: N_PARK, dofType: 'fs', focusOn: EDDIE, crowd: (t) => ({ cheer: 0.3 + 0.2 * nBalls(t), stand: 0.6 }) }));
  PITCHES.forEach((T, i) => fx(T + 0.01, 'impact', () => hw(CATCH, 'l'), 0.28 + 0.04 * i)); }
// B7: Eddie trots down the line on the glowing dotted path, the camera tracking alongside from the infield; the 1B-side stand
// behind him; on 'crowd' he waves his cap and the fans throw their hats
const HW = PV(HOME), FW = PV(FIRST), LINE = FW.clone().sub(HW), LLEN = LINE.length(), LDIR = LINE.clone().normalize(), LSIDE = V(LDIR.z, 0, -LDIR.x);
const BAGW = FW.clone();
const runD = (t) => { const a = Tewalk - 0.06; const tau = Math.max(0, t - a); return 1.0 + Math.min(tau, 0.3) ** 2 * 3.3 + Math.max(0, tau - 0.3) * 2.2; };
const DOT_N = DOTS.children.length;
const showDots = (t, from) => { DOTS.visible = true; DOTS.position.set(0, 0, 0); DOTS.children.forEach((d, i) => { const s = (i + 0.5) / DOT_N * (LLEN - 1.2) + 0.6, k = ease(from + i * 0.015, from + i * 0.015 + 0.15, t); d.visible = k > 0.01; d.position.copy(HW).addScaledVector(LDIR, s).add(V(0, 0.025, 0)); d.scale.setScalar(Math.max(0.01, k)); }); };
const HATS_T = (i) => Tcrowd + 0.02 + i * 0.05;
const hatsFly = (t, c) => HATS.forEach((h, i) => { const T0 = HATS_T(i); if (t < T0) { h.visible = false; return; } const th = lerp(28, 70, (i * 0.618) % 1) * D2R, R0 = 17.4 + (i % 3) * 0.9;
  const a = PW(Math.sin(th) * R0, 2.2 + (i % 3) * 0.45, Math.cos(th) * R0), vel = V(-Math.sin(th) * (1.2 + (i % 4) * 0.3), 4.6 + (i % 3) * 0.8, -Math.cos(th) * (1.2 + (i % 4) * 0.3)), tau = t - T0;
  h.visible = true; h.position.copy(a).addScaledVector(vel, tau).add(V(0, -4.9 * tau * tau, 0)); if (h.position.y < 0.05) h.position.y = 0.05; h.rotation.set(tau * 5 + i, tau * 7, tau * 3); h.scale.setScalar(1.5); });
{ const t0 = Tewalk - 0.06, t1 = T10, Tcap = Tcrowd - 0.05;
  shot(t0, 'day', camT(t0, (t) => { const d = runD(t), p = HW.clone().addScaledVector(LDIR, d), k = smooth(t0, t1, t); return { p: p.clone().addScaledVector(LDIR, lerp(2.2, 1.2, k)).addScaledVector(LSIDE, lerp(-1.9, -2.4, k)).add(V(0, lerp(0.85, 1.0, k), 0)), l: p.clone().addScaledVector(LDIR, 0.25).add(V(0, lerp(0.72, 0.95, k), 0)) }; }, 'ms'),
    (u, t) => { const d = runD(t), p = HW.clone().addScaledVector(LDIR, d), cap = ease(Tcap - 0.15, Tcap + 0.15, t);
      stroll(EDDIE, p, yawOf(LDIR), d, t, [[t0, 'grin'], [t0 + 0.6, 'laugh']], { k2cam: 0.6, run: true, step: 1.15, hl: [-0.3, 1.1, 0.25], hr: cap > 0 ? [0.3, lerp(1.05, 1.95, cap), lerp(0.25, 0.1, cap)] : [0.3, 1.05, 0.25] });
      if (cap > 0.5) { if (EDDIE.hat) EDDIE.hat.visible = false; inHand(EDDIE, CAPH, 'r', V(0, 0.04, 0), [0, 0, 0.35 * Math.sin(t * 9)]); }
      if (PATH) { PATH.visible = true; PATH.position.copy(PARK.position); PATH.rotation.set(0, 0, 0); PATH.userData.set(ease(t0 - 0.2, t0 + 0.5, t)); } else showDots(t, t0 - 0.3);
      hatsFly(t); },
    O({ place: N_PARK, dofType: 'ms', focusOn: EDDIE, crowd: (t) => ({ cheer: lerp(0.7, 1, ease(Tcrowd - 0.2, Tcrowd + 0.2, t)), stand: lerp(0.7, 1, ease(Tcrowd - 0.2, Tcrowd + 0.2, t)) }) }));
  fx(Tcrowd + 0.1, 'sparkle', () => headW(EDDIE).add(V(0.2, 0.35, 0)), 0.5); }

// ===================================================================================================================
// [10] "So why has no team ever tried this again?"   The empty batter's box, the toy bat in the dirt, a '?'
const Twhy = wt(10, 'why', 0.08);
{ const t0 = T10, t1 = TB(11), BOX = E8b_w.clone();
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: BOX.clone().add(V(lerp(1.0, 2.0, k), lerp(0.5, 1.8, k), lerp(-1.4, -3.4, k))), l: BOX.clone().add(V(0.2, lerp(0.25, 0.75, k), 0.3)) }; }, 'ms'),
    (u, t) => { BAT2.visible = true; BAT2.position.copy(E8b_w).add(V(0.25, 0.03, -0.15)); BAT2.rotation.set(0, 0.4, Math.PI / 2);
      showQ(BOX.clone().add(V(0.15, 0.62, 0.1)), pop(Twhy, t) * (1 + 0.04 * Math.sin(t * 9)), 0.9);
      // the cake wheeled away behind, lid back on
      const k = (t - t0) / (t1 - t0), cp = PW(lerp(-2.0, 3.5, k), 0, 6.2); CAKE.visible = true; CAKE.position.copy(cp); CAKE.rotation.set(0, CAKE_YAW, 0); cakeSet({ lid: 0, roll: k * 5.5 });
      CREW.forEach((cr, i) => stroll(cr, cp.clone().add(V(-CAKE_BACK, 0, i ? 0.5 : -0.5)), Math.PI / 2, k * 5.5, t, 'neutral', { k2cam: 0.2, hl: [-0.2, 1.0, 0.45], hr: [0.2, 1.0, 0.45], step: 0.5 })); },
    O({ place: N_PARK, dofType: 'ms', crowd: () => ({ cheer: 0.1, stand: 0.2 }) })); }

// ===================================================================================================================
// [11] "You see, the very next day, the league cancels Eddie's contract, and from then on, every new player has to be approved first."
const OM = OFF.userData.marks, OW = (v) => wp(OFF, v), OFFI = OW(OM.official), SLOT = OW(V(0.12, 0.787, -1.02));
const Tleague = wt(11, 'league', 0.2), Tcanc = wt(11, 'cancels', 0.25) + 0.08, Tand = wt(11, 'and', 0.5), Tevery = wt(11, 'every', 0.62), Tappr = wt(11, 'approved', 0.85) + 0.04, T12 = TB(12);
const stampY = (t, T) => { const up = ease(T - 0.42, T - 0.18, t), down = ease(T - 0.12, T, t), lift = ease(T + 0.2, T + 0.45, t); return 0.0 + 0.32 * up * (1 - down) + 0.24 * lift; };
const official = (t, T, expr) => { const sy = stampY(t, T), hr = [0.12, 0.84 + sy, 0.62]; place(OFFICIAL, OFFI, 0, 'idle', expr, t, { k2cam: 0.5, still: true, hr, hl: [-0.28, 0.83, 0.5] });
  OFFICIAL.root.updateMatrixWorld(true); STAMPER.visible = true; STAMPER.position.copy(SLOT).add(V(0, sy + 0.002, 0)); STAMPER.rotation.set(0, 0, 0); };
// B9a: the newspaper spins in toward the lens over the office
{ const t0 = TB(11), t1 = Tleague, Tland = t0 + 0.6;
  const C0 = OW(V(0.3, 1.55, 3.6)), L0 = OW(V(0, 1.5, -1.0));
  shot(t0, 'in', camT(t0, (t) => ({ p: C0.clone().add(V(0, 0, -0.18 * smooth(t0, t1, t))), l: L0, fov: 40 }), 'insert'),
    (u, t) => { const k = smooth(t0, Tland, t), d = C0.clone().sub(L0).normalize(); PAPER.visible = true;
      PAPER.position.copy(C0).addScaledVector(d, -lerp(9, 2.65, k)).add(V(0, lerp(0.6, -0.02, k), 0)); PAPER.lookAt(C0.clone().add(V(0, 0, 0))); PAPER.rotateZ(lerp(-4 * Math.PI, 0.06, k) + 0.015 * Math.sin(t * 3)); PAPER.scale.setScalar(1);
      official(t, 99, 'neutral'); STAMPER.visible = false; },
    O({ place: N_OFF, xf: true, dofType: 'cu', focusOn: null, noFit: true })); }
// B9b: VOID stamped on Eddie's contract on 'cancels'
{ const t0 = Tleague, t1 = Tand;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: SLOT.clone().add(V(lerp(0.8, 0.65, k), lerp(0.95, 0.88, k), lerp(1.45, 1.25, k))), l: SLOT.clone().add(V(-0.05, lerp(0.88, 0.8, k), -0.35)) }; }, 'ms'),
    (u, t) => { official(t, Tcanc, [[t0, 'sceptical'], [Tcanc, 'angry']]); CONTRACT.visible = true; CONTRACT.scale.setScalar(1); CONTRACT.position.copy(SLOT).add(V(-0.02, 0.0, 0)); CONTRACT.rotation.set(-Math.PI / 2, 0, 0.08); CONTRACT.userData.set({ stamp: 'VOID', k: ease(Tcanc - 0.01, Tcanc + 0.06, t), name: 'EDWARD GAEDEL' });
      if (t > Tcanc + 0.2) STAMPER.position.add(V(0.12 * ease(Tcanc + 0.2, Tcanc + 0.45, t), 0, -0.06 * ease(Tcanc + 0.2, Tcanc + 0.45, t))); },
    O({ place: N_OFF, dofType: 'ms', focusOn: OFFICIAL }));
  fx(Tcanc + 0.01, 'impact', () => SLOT.clone().add(V(0, 0.05, 0)), 0.45); }
// the queue: players line up toward +z and shuffle one place forward after each stamp
const QADV = [Tevery - 0.35, Tappr + 0.35];
const qSlot = (i, t) => { const adv = QADV.reduce((s, T) => s + smooth(T, T + 0.55, t), 0); return { s: i - adv, moving: QADV.some(T => t > T && t < T + 0.55) }; };
const queuePos = (s) => OW(OM.queue(Math.max(0, s))).add(V(0, 0, s < 0 ? s * 0.92 : 0));
const stageQueue = (t, o = {}) => QUEUE.forEach((c, i) => { const { s, moving } = qSlot(i + 1, t); if (s < -0.6) { c.root.visible = false; return; }
  const p = s >= 0 ? queuePos(s) : OW(V(lerp(0.0, 2.2, -s), 0, lerp(-0.12, 0.5, -s)));
  if (moving) stroll(c, p, s >= 0 ? Math.PI : Math.PI / 2, (1 - s) * 0.92, t, 'neutral', { k2cam: 0.5, step: 0.45, hl: [-0.11, 1.04, 0.3], hr: [0.11, 1.04, 0.3] });
  else place(c, p, Math.PI + (i % 2 ? 0.25 : -0.2), i === 0 && s < 0.2 ? 'hold' : 'idle', s < 0.2 ? (o.firstExpr ? o.firstExpr(t) : 'smug') : ['bored', 'neutral', 'sceptical', 'sleepy'][i % 4], t, { k2cam: 0.55, ph: i * 1.3, calm: true }); });
// B10a: tracking along the long queue toward the desk
{ const t0 = Tand, t1 = Tevery + 0.95, X0 = OM.camLine;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.3, t1 + 0.4, t), z = lerp(2.2, 0.6, k); return { p: OW(V(lerp(1.9, 1.6, k), 1.55, z)), l: OW(V(-0.15, 1.2, z + 3.2)) }; }, 'fs'),
    (u, t) => { official(t, 99, 'sceptical'); STAMPER.visible = false; stageQueue(t); },
    O({ place: N_OFF, dofType: 'fs', focusOn: QUEUE[2] })); }
// B10b: at the desk: APPROVED stamped on the first player's form on 'approved'; he grins and steps away
{ const t0 = Tevery + 0.95, t1 = T12;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: OW(V(lerp(1.9, 1.7, k), 1.78, lerp(0.15, -0.05, k))), l: OW(V(-0.3, 1.2, -1.45)) }; }, 'ms'),
    (u, t) => { official(t, Tappr, [[t0, 'sceptical'], [Tappr, 'happy']]); stageQueue(t, { firstExpr: (tt) => (tt > Tappr ? 'grin' : 'worried') });
      FORM.visible = true; FORM.scale.setScalar(1); FORM.position.copy(SLOT).add(V(-0.02, 0.0, 0)); FORM.rotation.set(-Math.PI / 2, 0, -0.05); FORM.userData.set({ stamp: 'APPROVED', k: ease(Tappr - 0.01, Tappr + 0.06, t), name: 'NEW PLAYER' }); },
    O({ place: N_OFF, dofType: 'ms', focusOn: OFFICIAL }));
  fx(Tappr + 0.01, 'impact', () => SLOT.clone().add(V(0, 0.05, 0)), 0.4); fx(Tappr + 0.08, 'sparkle', () => SLOT.clone().add(V(0.1, 0.25, 0.1)), 0.4); }

// ===================================================================================================================
// [12] "It's like winning hide and seek by hiding inside the seeker's pocket. Clever, but never again."
const GM = PLAY.userData.marks, GW = (v) => wp(PLAY, v), TREE = GW(GM.tree), SEEKP = GW(GM.seeker);
const Thide = wt(12, 'hiding', 0.4) - 0.1, Tpocket = wt(12, 'pocket', 0.7), Tclever = wt(12, 'Clever', 0.75) - 0.1, Tnever = wt(12, 'never', 0.85);
const SEEKYAW = Math.PI;   // facing the tree (-z)
const seeker = (t, mode) => { if (mode === 'count') place(SEEK, SEEKP, SEEKYAW + 0.35, 'head', 'sleepy', t, { k2cam: 0.35, still: true, hl: [-0.2, 1.42, 0.3], hr: [0.2, 1.42, 0.3] });
  else { const turn = smooth(Thide - 0.05, Thide + 0.4, t), yaw = SEEKYAW + 0.35 + (Math.PI - 0.35 - 0.3) * turn + 0.35 * Math.sin((t - Thide) * 2.6) * ease(Thide + 0.4, Thide + 0.8, t);
    place(SEEK, SEEKP.clone().add(V(0, 0, 0.35 * turn)), yaw, turn < 0.5 ? 'head' : 'brow', [[Thide, 'surprised'], [Thide + 0.5, 'sceptical']], t, { k2cam: 0.5, still: true }); }
  SEEK.root.updateMatrixWorld(true); POCKET.visible = true; POCKET.position.copy(SEEK.body.localToWorld(V(0.11, 0.93, 0.2))); POCKET.quaternion.copy(SEEK.body.getWorldQuaternion(new THREE.Quaternion())); };
const tinyKid = (t, show) => { const up = smooth(Tpocket - 0.15, Tpocket + 0.1, t); TINY.root.visible = show; if (!show) return;
  const base = POCKET.position.clone(), q = POCKET.quaternion.clone(); place(TINY, base.clone().add(V(0, -0.29 + 0.12 * up, 0).applyQuaternion(q)), 0, 'wave', 'grin', t, { k2cam: 0.0, still: true }); TINY.root.quaternion.copy(q); TINY.root.updateMatrixWorld(true); };
// B11a: the seeker counts at the tree; two kids run off to hide behind the slide and the bush
{ const t0 = T12, t1 = Thide;
  const H0 = [GW(V(0.9, 0, -0.6)), GW(V(-0.7, 0, -0.4))], H1 = [GW(GM.bush).add(V(0.2, 0, 0.25)), GW(GM.slide).add(V(-0.2, 0, -0.1))];
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: TREE.clone().add(V(lerp(3.4, 2.7, k), 1.55, lerp(5.6, 4.9, k))), l: TREE.clone().add(V(-0.2, 1.05, 1.0)) }; }, 'fs'),
    (u, t) => { setUpd(PLAY, t); seeker(t, 'count'); TINY.root.visible = false;
      HIDERS.forEach((c, i) => { const k = smooth(t0 - 0.3 + 0.12 * i, t1 - 0.1, t), p = H0[i].clone().lerp(H1[i], k); if (k < 0.99) stroll(c, p, yawOf(H1[i].clone().sub(H0[i])), k * H0[i].distanceTo(H1[i]), t, 'grin', { run: true, k2cam: 0.5, step: 0.6 }); else place(c, p, 0, 'cover', 'grin', t, { k2cam: 0.5 }); }); },
    O({ place: N_PLAY, xf: true, dofType: 'fs', focusOn: SEEK })); }
// B11b: he turns and searches; the tiny kid pops out of his shirt pocket and waves
{ const t0 = Thide, t1 = Tclever;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, Tpocket + 0.15, t), s = SEEKP.clone().add(V(0, 0, 0.35)); return { p: s.clone().add(V(lerp(0.9, 0.55, k), lerp(1.35, 1.2, k), lerp(2.6, 1.5, k))), l: s.clone().add(V(0.05, lerp(1.25, 1.12, k), 0)) }; }, 'ms'),
    (u, t) => { setUpd(PLAY, t); seeker(t, 'search'); tinyKid(t, t > Tpocket - 0.2); HIDERS.forEach(c => (c.root.visible = false)); },
    O({ place: N_PLAY, dofType: 'ms', focusOn: SEEK })); }
// B11c: the rules board: "4. NO HIDING IN POCKETS!" stamps on on 'never'; the seeker points at it, the tiny kid sulks
{ const t0 = Tclever, t1 = TB(13), B = GW(GM.board), BY = GM.boardYaw;
  const fwd = V(Math.sin(BY), 0, Math.cos(BY)), sd = V(fwd.z, 0, -fwd.x), sp = B.clone().addScaledVector(fwd, 0.75).addScaledVector(sd, -0.85);
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: B.clone().addScaledVector(fwd, lerp(4.4, 3.9, k)).addScaledVector(sd, lerp(-1.0, -0.75, k)).add(V(0, 1.25, 0)), l: B.clone().add(V(0, 1.05, 0)).addScaledVector(sd, -0.45) }; }, 'fs'),
    (u, t) => { PLAY.userData.rule(ease(Tnever - 0.05, Tnever + 0.12, t));
      place(SEEK, sp, BY + 0.5, t > Tnever ? 'point' : 'shrug', [[t0, 'sceptical'], [Tnever, 'grin']], t, { k2cam: 0.6, accents: [Tnever] });
      SEEK.root.updateMatrixWorld(true); POCKET.visible = true; POCKET.position.copy(SEEK.body.localToWorld(V(0.11, 0.93, 0.2))); POCKET.quaternion.copy(SEEK.body.getWorldQuaternion(new THREE.Quaternion()));
      place(TINY, sp.clone().addScaledVector(sd, 0.42).addScaledVector(fwd, 0.15), BY - 0.2, 'hips', t > Tnever ? 'sad' : 'smug', t, { k2cam: 0.6 }); TINY.root.scale.setScalar(0.5); HIDERS.forEach(c => (c.root.visible = false)); },
    O({ place: N_PLAY, dofType: 'fs', focusOn: SEEK }));
  fx(Tnever + 0.05, 'impact', () => GW(GM.board).add(V(0, 1.0, 0)).addScaledVector(fwd, 0.1), 0.5); }

// ===================================================================================================================
// [13] "Eddie never played again. But he retired with a perfect record. He never once got out."
const T13 = TB(13), Tbut13 = wt(13, 'But', 0.28), Tperf = wt(13, 'perfect', 0.5), THe = wt(13, 'He', 0.7, 2), Tonce = wt(13, 'once', 0.8), Tout = wt(13, 'out', 0.95), T14 = TB(14);
const CARDP = PW(5.5, 0, -9.0), CARDY = yawOf(HW.clone().sub(CARDP)) - 0.0;
const cardYaw = (t) => { const spin = smooth(T13 - 0.15, T13 + 0.5, t), flip = smooth(Tbut13 - 0.05, Tbut13 + 0.55, t); return CARDY + lerp(-2.6 * Math.PI, 0, spin) + Math.PI * flip + 0.06 * Math.sin(t * 1.3); };
const stageCard = (t) => { CARD.visible = true; const rise = smooth(T13 - 0.15, T13 + 0.5, t); CARD.position.copy(CARDP).add(V(0, lerp(1.6, 0.15, rise) + 0.04 * Math.sin(t * 2), 0)); CARD.rotation.set(0, cardYaw(t), 0); CARD.scale.setScalar(lerp(0.4, 1, rise));
  CARD.updateMatrixWorld(true); CARD.userData.set({ perfect: ease(Tperf - 0.04, Tperf + 0.16, t), outs: ease(Tonce, Tout + 0.05, t) });
  const inFront = t < Tbut13 + 0.4; EDDIE.root.visible = false;
  if (inFront) { const s = CARD.localToWorld(CARD.userData.marks.stand.clone()); place(EDDIE, s, CARD.rotation.y, 'wave', [[T13, 'grin'], [T13 + 0.7, 'happy']], t, { k2cam: 0.2, still: true }); EDDIE.root.scale.setScalar(ESC * CARD.scale.x); }
  return inFront; };
const cardC = () => CARDP.clone().add(V(0, 1.6, 0)), toCamDir = HW.clone().sub(CARDP).setY(0).normalize(), cardSd = V(toCamDir.z, 0, -toCamDir.x);
// B12a: the card spins in, Eddie smiling in its window
{ const t0 = T13, t1 = Tbut13;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1, t), c = cardC(); return { p: c.clone().addScaledVector(toCamDir, lerp(6.4, 5.6, k)).addScaledVector(cardSd, lerp(0.8, 0.4, k)).add(V(0, -0.45, 0)), l: c.clone().add(V(0, -0.05, 0)) }; }, 'fs'),
    (u, t) => { stageCard(t); }, O({ place: N_PARK, xf: true, dofType: 'fs', focusOn: EDDIE, crowd: () => ({ cheer: 0.6, stand: 0.6 }) }));
  fx(T13 + 0.78, 'sparkle', () => cardC().add(V(0, 1.3, 0)).addScaledVector(toCamDir, 0.3), 0.8); }
// B12b: it flips to the stats; the gold PERFECT stamp on 'perfect'
{ const t0 = Tbut13, t1 = THe;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1, t), c = cardC(); return { p: c.clone().addScaledVector(toCamDir, lerp(5.2, 4.3, k)).addScaledVector(cardSd, lerp(0.5, 0.15, k)).add(V(0, lerp(-0.2, -0.35, k), 0)), l: c.clone().add(V(0, lerp(0.0, -0.25, k), 0)) }; }, 'fs'),
    (u, t) => { stageCard(t); }, O({ place: N_PARK, dofType: 'ws', focusOn: null, crowd: () => ({ cheer: 0.7, stand: 0.7 }) }));
  fx(Tperf + 0.12, 'sparkle', () => cardC().add(V(0, -0.95, 0)).addScaledVector(toCamDir, 0.35), 1.1); fx(Tperf + 0.3, 'sparkle', () => cardC().add(V(0.6, -0.7, 0)).addScaledVector(toCamDir, 0.35), 0.7); }
// B12c: closer on the stats: OUTS 0 ringed on 'out'
{ const t0 = THe, t1 = T14;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1, t), c = cardC().add(V(0, 0.1, 0)).addScaledVector(cardSd, 0.32); const f = cardC().add(V(0, -0.1, 0)).addScaledVector(toCamDir, 0.27); return { p: f.clone().addScaledVector(toCamDir, lerp(4.9, 4.5, k)).addScaledVector(cardSd, lerp(-0.2, -0.1, k)), l: f }; }, 'ws'),
    (u, t) => { stageCard(t); }, O({ place: N_PARK, dofType: 'ws', focusOn: null, crowd: () => ({ cheer: 0.7, stand: 0.7 }) })); }

// ===================================================================================================================
// [14] "Genius move or cheating? Tell me in the comments."   Eddie on first base waving his cap to the lens; tags pop
{ const t0 = T14, Tg = wt(14, 'Genius', 0.1), Tc = wt(14, 'cheating', 0.4);
  const camP = BAGW.clone().addScaledVector(LDIR, 2.7).addScaledVector(LSIDE, -0.6).add(V(0, 0.85, 0)), toC = yawOf(camP.clone().sub(BAGW));
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, DUR, t); return { p: camP.clone().addScaledVector(LDIR, -0.55 * k).addScaledVector(LSIDE, 0.25 * k), l: BAGW.clone().add(V(0, lerp(0.78, 0.72, k), 0)) }; }, 'ms'),
    (u, t) => { place(EDDIE, BAGW.clone().add(V(0, 0.06, 0)), toC, 'raise', [[t0, 'grin'], [Tc, 'smug']], t, { k2cam: 0.7, accents: [Tg, Tc] }); if (EDDIE.hat) EDDIE.hat.visible = false; inHand(EDDIE, CAPH, 'r', V(0, 0.05, 0), [0, 0, 0.35 * Math.sin(t * 7)]);
      const up = V(0, 1, 0), right = V(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize(), hd = BAGW.clone().add(V(0, 1.22, 0));
      tagShow(TAGS[0], hd.clone().addScaledVector(right, -0.12).add(V(0, 0.36, 0)), 0.7 * pop(Tg, t) * (1 + 0.03 * Math.sin(t * 8)));
      tagShow(TAGS[1], hd.clone().addScaledVector(right, 0.14).add(V(0, 0.16, 0)), 0.7 * pop(Tc, t) * (1 + 0.03 * Math.sin(t * 8 + 1))); },
    O({ place: N_PARK, xf: true, dofType: 'fs', focusOn: EDDIE, crowd: () => ({ cheer: 1, stand: 1 }) })); }

// ---------------- per-shot reset of shared state; QA ----------------
function setUpd(G, t, s) { if (G.userData.update && G !== PARK && G !== OFF) { /* set update is called by the page; nothing extra */ } }
const MINE = new Set(S_mine()); function S_mine() { return X.S.filter(s => s.t >= TB(7) - 1e-6); }
const MYCAST = [EDDIE, VEECK, PITCH, CATCH, UMP, ...CREW, OFFICIAL, ...QUEUE, SEEK, ...HIDERS, TINY];
const isA = (c) => !!(P && [pk('EDDIE', 'ED', 'cast.eddie'), pk('VEECK', 'VE', 'cast.veeck'), pk('PITCHER', 'PI', 'cast.pitcher'), pk('CATCHER', 'CA', 'cast.catcher'), pk('UMP', 'UM', 'cast.ump')].includes(c));
for (const sh of X.S) { const f = sh.act; if (!MINE.has(sh)) continue;
  sh.act = (u, t) => { if (P && P.helpers && P.helpers.props0) P.helpers.props0(); if (CATCH.userData && CATCH.userData.mask) CATCH.userData.mask(true); for (const c of MYCAST) { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.hat) c.hat.visible = true; }
    EDDIE.root.scale.setScalar(ESC); TINY.root.scale.setScalar(0.2); CAKE.traverse(q => { q.userData.noCheck = true; }); POCKET.traverse(q => { q.userData.noCheck = true; }); QM.visible = QSH.visible = false; f(u, t); }; }
const mineInside = () => [...(EDDIE.root.visible && CAKE.visible && RISER.visible ? [{ item: EDDIE.root, container: (CAKE.userData.parts && CAKE.userData.parts.walls) || CAKE }] : []), ...(TINY.root.visible && POCKET.visible && TINY.root.scale.x < 0.3 ? [{ item: TINY.root, container: POCKET }] : [])];
if (X.INSIDE) X.INSIDE.push(mineInside); else setTimeout(() => { const Q = window.QA; if (!Q) return; const prev = Q.inside; Q.inside = () => [...(typeof prev === 'function' ? prev() : (prev || [])), ...mineInside()]; }, 0);
X.B046 = { CAKE, CARD, EDDIE }; window.B046 = X.B046;
if (window.BDBG) { const M = X.S.filter(s => s.t >= TB(7) - 1e-6); console.error('BSHOTS ' + M.map((s, i) => s.t.toFixed(2) + '+' + (((M[i + 1] ? M[i + 1].t : DUR) - s.t).toFixed(2))).join(' ')); }
}
