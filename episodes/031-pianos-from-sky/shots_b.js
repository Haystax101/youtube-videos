// Ep 031 shots, beats 5-10 (TB(5) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
// [5] the mystery: a general in the HQ tent weighs a model plane against a model piano beside a heap of scrap metal.
// [6] "You see": YOU on a cot at night with a photo of home and a thought bubble (family round a piano); the camp
//     sing-along cheering at sunset. [7] the 1940s New York piano works: the olive G.I. piano with STEINWAY in gold; the
//     cut-away metal diagram (nine of ten bars fly away, 1/10 METAL); a bucket of water splashes off; a pump sprayer
//     and fleeing bugs. [8] mum tapes up a huge care parcel; the balance scale (three GIs hop on until it levels).
// [9] 1942: an official stamps BANNED on a piano drawing and padlocks the boss's piano; the factory builds a glider wing
//     and coffins. [10] the boss with the olive piano, then the crate on a parachute over the jungle and YOU saluting it.
// Reusable sets and props: prototypes/ricks-look/piano.js. Agent A's cast (X.P031: YOU, GIs, ...) and sets are reused
// when present, with fallbacks. Every event is keyed to a word with WT / TB; every value is a pure function of t.
import * as PI from '../../prototypes/ricks-look/piano.js';
import * as PR from '../../prototypes/ricks-look/props.js';
import * as WAR from '../../prototypes/ricks-look/war.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, mk, wp, place, walkTo, shot, hold, fx, headOf, DUR, S } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const kick = (T, g = 1) => { S.at(-1).kicks = [...(S.at(-1).kicks || []), [T, g]]; };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const END = DUR;
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };

// ---------------- sets ----------------
const HQ = X.addSet('b_hq', PI.hqTent(THREE, { noSteps: true }));
const COT = X.addSet('b_cot', PI.cotTent(THREE, {}));
const WK = X.addSet('b_works', PI.works(THREE, {}));
const DG = X.addSet('b_diag', PI.metalDiagram(THREE, {}));
const KT = X.addSet('b_kitchen', PI.kitchen(THREE, {}));
const CAMP = X.SETS.camp || X.addSet('b_camp', WAR.jungleCamp(THREE, {})); CAMP.userData.cam = X.cam; const CAMPN = Object.keys(X.SETS).find(k => X.SETS[k] === CAMP);
const HU = HQ.userData, WU = WK.userData, DU = DG.userData, KU = KT.userData;
const hqUpd = (t, tilt = 0.2) => { HU.update(t, null, { tilt }); HU.piano.rotation.y = 0; };

// ---------------- cast ----------------
const PA = X.P031 || null;
const giSpec = (seed) => WAR.giSpec(seed, {});
const YOU = PA?.YOU || X.addCast(makeSticky(THREE, giSpec(7)));
const GIs = (PA?.GIs && PA.GIs.length >= 3 ? PA.GIs.filter(c => c !== YOU && c !== PA?.COOK).slice(0, 3) : null) || [11, 12, 13].map(s => X.addCast(makeSticky(THREE, giSpec(s))));
const GEN = X.addCast(PI.general(THREE, makeSticky, {}));
const W1 = X.addCast(PI.worker(THREE, makeSticky, { seed: 61, shirt: '#3a7ac8', cap: '#5a6a8a' }));
const W2 = X.addCast(PI.worker(THREE, makeSticky, { seed: 62, shirt: '#d8603a', cap: '#3a4a5a', apron: '#a87a50' }));
const COOK = PA?.COOK || X.addCast(makeSticky(THREE, WAR.cookSpec(21, {})));
const BOSS = X.addCast(PI.boss(THREE, makeSticky, {}));
const OFF = X.addCast(PI.official(THREE, makeSticky, {}));
const MUM = X.addCast(PI.mum(THREE, makeSticky, {}));
const bare = () => { if (PA && PA.props0) PA.props0(); };

// ---------------- props ----------------
const Q = X.addProp(PI.questionSprite(THREE, { h: 0.5 }));
const PLANE = X.addProp(PI.modelPlane(THREE));
const MPIANO = X.addProp(PI.modelPiano(THREE));
const PHOTO = X.addProp(PI.photo(THREE));
const BUB = X.addProp(PI.thoughtBubble(THREE, { h: 0.8 }));
// the thought bubble is drawn flat on the page's overlay canvas (#ovl): as a 3D sprite the lens blurred it with the wall
// behind and the world line art crossed it. Every shot clears the overlay first (wrapped at the end of build).
const OVL = document.getElementById('ovl'), OCX = OVL.getContext('2d');
const ovlBubble = (anchor, sizeM, q) => { if (q <= 0.01) return; const c = X.cam, a = anchor.clone().project(c), b = anchor.clone().add(V(0, sizeM, 0)).project(c);
  const ax = (a.x + 1) / 2 * X.W, ay = (1 - a.y) / 2 * X.H, S = Math.abs(b.y - a.y) / 2 * X.H * q, img = BUB.material.map.image;
  OCX.drawImage(img, ax - 0.1 * S, ay - 0.95 * S, S, S); };
const SPRAY = X.addProp(PI.sprayer(THREE));
const BUGS = X.addProp(PI.bugs(THREE, { n: 8, h: 0.26 }));
const SPL = X.addProp(PI.splash(THREE));
const BUCKET = X.addProp(PR.bucket(THREE, { water: true })); BUCKET.traverse(q => { q.userData.noCheck = true; });   // swung prop in hand
const WPL = X.addProp(PI.label(THREE, 'WATERPROOF!', { h: 0.15, fill: '#17121c', bg: '#7ad8ff' }));
const BUGL = X.addProp(PI.label(THREE, 'BUG SPRAY', { h: 0.17, fill: '#17121c', bg: '#9cf07a' }));
const KG = X.addProp(PI.label(THREE, '206 KG', { h: 0.34, fill: '#17121c', bg: '#ffd23a' }));
const STAMP = X.addProp(PI.stamp(THREE));
const IMP = X.addProp(PI.imprint(THREE));
const LOCK = X.addProp(PI.padlock(THREE));
const TAPE = X.addProp((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.025, 10, 20), new THREE.MeshStandardMaterial({ color: '#e8c888', roughness: 0.45 })); g.add(m); g.traverse(q => { q.userData.noCheck = true; }); return g; })());
const WING = X.addProp(PI.gliderWing(THREE)); WING.scale.setScalar(0.75);
const WINGL = X.addProp(PI.label(THREE, 'GLIDER WING', { h: 0.2, fill: '#17121c', bg: '#ffd23a' }));
const MALLET = X.addProp((() => { const g = new THREE.Group(); const k = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.11), new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.6 })); k.position.y = 0.26; g.add(k);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.32, 8), new THREE.MeshStandardMaterial({ color: '#e2b878', roughness: 0.6 })); h.position.y = 0.12; g.add(h); g.traverse(q => { q.castShadow = true; q.userData.noCheck = true; }); return g; })());
const DROP = X.addProp(WAR.supplyDrop(THREE, {}));
const CPIANO = PA ? null : X.addProp(WAR.armyPiano(THREE, {}));
const NOTES = PA ? null : X.addProp(WAR.noteStream(THREE, { n: 10, seed: 31 }));
// marks
const PG = mk(HQ, 'general'), PT = mk(HQ, 'table'), PSC = mk(HQ, 'scrap');
const PCOT = mk(COT, 'cot'), SEAT = COT.userData.marks.seat;
const PPI = mk(WK, 'piano'), PW1 = mk(WK, 'w1'), PW2 = mk(WK, 'w2'), PDESK = mk(WK, 'desk'), POFF = mk(WK, 'official'), PBOSS = mk(WK, 'boss'), PBL = mk(WK, 'black'), PLOCK = mk(WK, 'lock'), LN = WU.marks.lockN;
const PWA = mk(WK, 'wingA'), PWB = mk(WK, 'wingB'), PCOF = mk(WK, 'coffins');
const PMUM = mk(KT, 'mum'), PPAR = mk(KT, 'parcel');
const STEPS = HU.marks.steps.map(v => wp(HQ, v));
const PAN = (sd, tilt) => wp(HQ, HU.pan(sd, tilt));
const keysOf = (pi) => pi.localToWorld(pi.userData.keys.clone());

// ===================================================================================================================
// [5] "So why would an army that's short of metal waste a plane on a piano?"
// B1a: HQ tent: the general behind the map table, hand on chin; on 'short' he turns to the SCRAP heap and points at it
{ const t0 = TB(5), Ts = WT(5, 'short'), Tm = WT(5, 'metal'), t1 = WT(5, 'waste');
shot(t0, 'day', hold(t0, { tg: PG.clone().add(V(-0.6, 1.42, 0.5)), w: 2.5, yaw: 8, elev: 2, fov: 40 }, [{ T: Tm - 0.04, f: 12, wMul: 0.88, tg: PG.clone().add(V(-0.8, 1.4, 0.5)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { hqUpd(t); const pt = t > Ts - 0.1; place(GEN, PG, pt ? -0.35 : 0.1, pt ? 'point' : 'chin', [[t0, 'sceptical'], [Ts, 'worried']], t, pt ? { hl: [-0.5, 1.3, 0.45], hr: [0.25, 0.98, 0.05], accents: [Ts, Tm] } : { accents: [t0 + 0.4] }); },
  { place: 'b_hq', xf: true, dofType: 'ms', focusOn: GEN, toneYaw: 115, sunEl: 40, noDutch: true });
  }
// B1b: closer: he weighs a model plane (left hand) against a model piano (right hand), hands bobbing; "?" on 'piano'
{ const t0 = WT(5, 'waste'), Tp = WT(5, 'plane'), Tpi = WT(5, 'piano'), t1 = TB(6);
shot(t0, 'day', hold(t0, { tg: PG.clone().add(V(0.0, 1.58, 0.2)), w: 1.55, yaw: -10, elev: 3, fov: 40 }, [{ T: Tpi - 0.04, f: 12, wMul: 0.9 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { hqUpd(t); const b = Math.sin((t - t0) * 7.5) * 0.09;
    place(GEN, PG, 0, 'hold', [[t0, 'sceptical'], [Tpi, 'worried']], t, { hl: [-0.44, 1.28 + b, 0.38], hr: [0.44, 1.28 - b, 0.38], accents: [Tp, Tpi] });
    PLANE.visible = true; PLANE.position.copy(hw(GEN, 'l')).add(V(0, 0.07, 0.03)); PLANE.rotation.set(0, Math.PI * 0.5 + 0.25, -0.15);
    MPIANO.visible = true; MPIANO.position.copy(hw(GEN, 'r')).add(V(0, 0.03, 0.03)); MPIANO.rotation.set(0, -0.3, 0);
    const q = pop(Tpi, t); Q.visible = q > 0.01; Q.position.copy(headOf(GEN)()).add(V(0.05, 0.62, 0)); Q.scale.copy(Q.userData.base).multiplyScalar(q * (1 + 0.04 * Math.sin(t * 7))); },
  { place: 'b_hq', dofType: 'ms', focusOn: GEN, toneYaw: 115, sunEl: 40, noDutch: true });
  }

// ===================================================================================================================
// [6] "You see, the army knew homesick soldiers needed a piece of home, and nothing lifts a crowd like a sing along."
// B2a: night, the cot tent: YOU sits on the cot under the lamp, holding a photo of home, sighing
const photoInHands = (t) => { const a = hw(YOU, 'l'), b = hw(YOU, 'r'); PHOTO.visible = true; PHOTO.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, 0.1, 0.04)); PHOTO.lookAt(X.cam.position); PHOTO.scale.setScalar(1.35); };
{ const t0 = TB(6), Th = WT(6, 'homesick'), t1 = WT(6, 'soldiers');
shot(t0, 'in', hold(t0, { tg: PCOT.clone().add(V(0.05, 1.28, 0.2)), w: 1.6, yaw: 14, elev: 4, fov: 40 }, [{ T: Th - 0.04, f: 14, wMul: 0.88 }], { push: 0.002, type: 'ms' }),
  (u, t) => { COT.userData.update(t); bare(); const sg = 0.5 + 0.5 * Math.sin((t - t0) * 2.4);
    place(YOU, PCOT, 0.1, 'sitHold', [[t0, 'sad'], [Th, 'sad']], t, { seat: SEAT, hl: [-0.13, 1.08 + 0.03 * sg, 0.34], hr: [0.13, 1.08 + 0.03 * sg, 0.34] }); YOU.head.rotation.z += 0.06 * sg; photoInHands(t); },
  { place: 'b_cot', xf: true, dofType: 'ms', focusOn: YOU, noDutch: true });
  }
// B2b: closer: the photo by his chest; on 'piece' a big thought bubble (about a third of the frame) pops beside his head:
// his family singing round the piano at home. YOU sits left of centre so the bubble has room on the right.
{ const t0 = WT(6, 'soldiers'), Tpc = WT(6, 'piece'), Tho = WT(6, 'home'), t1 = WT(6, 'and');
  const RGT = V(0, 0, 0), UPV = V(0, 1, 0);
shot(t0, 'in', hold(t0, { tg: PCOT.clone().add(V(0.45, 1.62, 0.2)), w: 1.85, yaw: -12, elev: 3, fov: 40 }, [], { push: 0.0012, type: 'cu' }),
  (u, t) => { COT.userData.update(t); bare(); const sg = 0.5 + 0.5 * Math.sin((t - t0) * 2.0);
    place(YOU, PCOT, 0.18, 'sitHold', [[t0, 'sad'], [Tho, 'kind']], t, { seat: SEAT, hl: [-0.16, 1.2 + 0.02 * sg, 0.36], hr: [0.16, 1.2 + 0.02 * sg, 0.36] }); YOU.head.rotation.z += 0.05 * sg; YOU.head.rotation.x += -0.12 * ease(Tpc - 0.1, Tpc + 0.2, t); photoInHands(t);
    RGT.set(1, 0, 0).applyQuaternion(X.cam.quaternion); const q = pop(Tpc, t, 0.22); BUB.visible = false; X.cam.updateMatrixWorld(true);
    ovlBubble(headOf(YOU)().addScaledVector(RGT, 0.15).addScaledVector(UPV, 0.06), 1.28, q * (1 + 0.015 * Math.sin(t * 3))); },
  { place: 'b_cot', dofType: 'cu', focusOn: YOU, noDutch: true });
  }
// B3: "nothing lifts a crowd like a sing along": the camp at sunset after the rain: the cook pounds the olive piano,
// the crowd in front jumps and cheers on 'lifts', notes stream up; YOU big in front, front three-quarter
const OPEN = mk(CAMP, 'open');
const campPiano = (t, lvl) => { CPIANO.visible = true; CPIANO.position.copy(OPEN); CPIANO.rotation.set(0, 0, 0); CPIANO.userData.play(t, lvl, 3); };
{ const t0 = WT(6, 'and'), Tl = WT(6, 'lifts'), Tsg = WT(6, 'sing'), t1 = TB(7);
  const jump = (c, t, i) => { const p = c.root.position.clone(), ry = c.root.rotation.y, up = t > Tl - 0.08 + i * 0.07, j = up ? Math.max(0, Math.sin((t - Tl - i * 0.07) * 7.5)) * 0.16 : 0;
    if (up) place(c, p.add(V(0, j, 0)), ry, 'cheer', [[t0, 'happy'], [Tl, 'laugh']], t, { ph: i * 1.3, k2cam: 0, still: true }); };
  if (PA && PA.singAlong) {   // agent A's sunset sing-along staging (the crowd round the piano, the cook playing), seen from beside the piano
    PA.singAlong(t0); const YP = YOU.root.position.clone(), crowd = [YOU, ...PA.GIs];
const AC = X.fromCam(CAMP, { p: V(1.45, 1.78, -0.9), l: V(1.45, 1.5, 3.2) }, 40);
shot(t0, 'in', hold(t0, { tg: YP.clone().add(V(-0.1, 1.45, 0)), w: 1.9, yaw: -8, elev: 4, fov: 46 }, [{ T: Tl - 0.05, dur: 0.45, w: 2.35, tg: YP.clone().add(V(-0.3, 1.45, -0.3)) }, { T: Tsg - 0.04, f: 12, wMul: 0.92 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { PA.props0(); PA.singAlong(t); crowd.forEach((c, i) => jump(c, t, i)); },
  { place: CAMPN, sky: 1, rain: 0, sun: V(-0.2, 0.22, 1).normalize(), dofType: 'ms', focusOn: YOU, noDutch: true }); }
  else { const SEATP = OPEN.clone().add(V(-0.95, 0, 0.75)), pos = [V(0.75, 0, 2.0), V(1.85, 0, 1.4), V(0.2, 0, 0.9), V(2.6, 0, 0.45)];
shot(t0, 'in', hold(t0, { tg: OPEN.clone().add(V(0.3, 1.55, 1.3)), w: 3.4, yaw: -4, elev: 4, fov: 40 }, [{ T: Tl - 0.04, f: 12, wMul: 0.9 }, { T: Tsg - 0.04, f: 12, wMul: 0.92 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); campPiano(t, 1); place(COOK, SEATP, 0.9, 'point', [[t0, 'laugh']], t, { hl: [0.15 + 0.06 * Math.sin(t * 15), 0.95, 0.45], hr: [0.45 + 0.06 * Math.sin(t * 13), 0.95, 0.45], accents: [Tl, Tsg] });
    [YOU, ...GIs].forEach((c, i) => { place(c, OPEN.clone().add(pos[i]), i === 0 ? -0.2 : (i % 2 ? -0.4 : -0.6), 'sway', 'happy', t, { ph: i * 1.3 }); jump(c, t, i); });
    NOTES.visible = true; NOTES.userData.update(t, OPEN.clone().add(V(0, 1.2, 0.2)), 1, { rise: 1.6, spread: 1.4, size: 0.22 }); },
  { place: CAMPN, xf: true, sky: 0.8, rain: 0, hideCrates: true, dofType: 'ms', focusOn: YOU, noDutch: true }); }
  }

// ===================================================================================================================
// [7] "So Steinway built a tough little piano, with a tenth of the normal metal, waterproof glue, and bug spray in the wood."
// B4: the New York piano works: two craftsmen at the olive G.I. piano, one knocking with a mallet on 'built'; snap in to
// the gold STEINWAY nameboard on 'tough'
{ const t0 = TB(7), Tb = WT(7, 'built'), Tt = WT(7, 'tough'), t1 = WT(7, 'with');
  const KY = keysOf(WU.piano);
shot(t0, 'in', hold(t0, { tg: PPI.clone().add(V(0, 1.38, 0.3)), w: 2.5, yaw: 6, elev: 4, fov: 40 }, [{ T: Tt - 0.04, f: 14, wMul: 0.62, tg: KY.clone().add(V(0, 0.22, 0)) }], { push: 0.0015, type: 'ms' }),
  (u, t) => { const r = t - Tb, kn = r > 0 && r < 0.9 ? Math.abs(Math.sin(r * Math.PI / 0.3)) : 0;
    place(W1, PW1, 0.5, 'point', [[t0, 'focus'], [Tb, 'grin']], t, { hr: [0.42, 1.22 + 0.2 * kn, 0.3], accents: [Tb] });
    MALLET.visible = true; MALLET.position.copy(hw(W1, 'r')).add(V(0, -0.1, 0)); MALLET.rotation.set(0, 0, -0.9 - 0.5 * kn);
    place(W2, PW2, -0.45, t > Tt - 0.1 ? 'hips' : 'point', [[t0, 'happy'], [Tt, 'smug']], t, { hr: [-0.2, 1.05, 0.45], accents: [Tt] }); },
  { place: 'b_works', xf: true, dofType: 'ms', focusOn: W1, noDutch: true });
  fx(Tb + 0.06, 'impact', () => wp(WK, V(-0.55, 1.2, 0.0)), 0.35); }
// B5: the metal diagram: NORMAL (black, gold plate, ten bars) next to G.I. (olive, ten bars); on 'tenth' nine G.I. bars
// fly away, "1/10 METAL" pops on 'normal', the normal piano's metal glows on 'normal'
{ const t0 = WT(7, 'with'), Tt = WT(7, 'tenth'), Tn = WT(7, 'normal'), Tm = WT(7, 'metal'), t1 = WT(7, 'waterproof');
shot(t0, 'in', hold(t0, { tg: wp(DG, V(0.22, 1.2, 0)), w: 3.3, yaw: 0, elev: 3, fov: 40 }, [{ T: Tt - 0.04, f: 12, wMul: 0.94 }, { T: Tm - 0.04, f: 14, wMul: 1.0, tg: wp(DG, V(0.45, 1.15, 0)) }], { push: 0.0012, type: 'ws' }),
  (u, t) => { DU.update(t, null, { fly: clamp((t - Tt + 0.02) / 0.75), label: pop(Tn, t, 0.2), glow: ease(Tn - 0.1, Tn + 0.15, t) * (1 - ease(Tm + 0.3, Tm + 0.6, t)) }); },
  { place: 'b_diag', xf: true, dofType: 'ws', noFit: true, noDutch: true });
  kick(Tt + 0.04, 0.5); fx(Tt + 0.05, 'dust', () => wp(DG, V(0.95, 1.0, 0.2)), 0.6); }
// B6a: back at the bay: the orange-shirted worker throws a bucket of water at the piano on 'waterproof'; it splashes and
// beads off; a WATERPROOF! tag pops on 'glue'
const TW = WT(7, 'waterproof');
{ const t0 = TW, Tg = WT(7, 'glue'), t1 = WT(7, 'bug');
  const P2 = PPI.clone().add(V(1.25, 0, 0.75)), HIT = PPI.clone().add(V(0.2, 0.62, 0.5)), ts = TW - 0.19;   // the cut lands just before 'waterproof' (B6a >= 1.2 s)
shot(ts, 'in', hold(ts, { tg: PPI.clone().add(V(0.5, 1.35, 0.4)), w: 2.7, yaw: -16, elev: 4, fov: 40 }, [{ T: Tg - 0.04, f: 12, wMul: 0.97, tg: PPI.clone().add(V(0.28, 1.35, 0.4)) }], { push: 0.0015, type: 'ms' }),
  (u, t) => { const k = clamp((t - t0 + 0.12) / 0.9);
    place(W2, P2, -0.7, 'throw', [[t0, 'grin'], [t0 + 0.6, 'happy']], t, { k: clamp((t - t0 + 0.15) / 0.5) });
    place(W1, PPI.clone().add(V(-1.15, 0, 0.75)), 0.6, 'hips', [[t0, 'surprised'], [Tg, 'grin']], t, { accents: [t0 + 0.4, Tg] });
    BUCKET.visible = true; const hb = hw(W2, 'r'); BUCKET.position.copy(hb).add(V(-0.05, -0.2, 0)); BUCKET.rotation.set(0, 0, 0.3 + 1.6 * ease(t0 - 0.05, t0 + 0.3, t));
    SPL.visible = true; SPL.userData.update(k, hb.clone().add(V(-0.15, 0.05, 0)), HIT, V(0, 0, 1));
    const q = pop(Tg, t); WPL.visible = q > 0.01; WPL.position.copy(PPI).add(V(0.36, 1.98, 0.5)); WPL.scale.copy(WPL.userData.base).multiplyScalar(q); },
  { place: 'b_works', xf: true, dofType: 'ms', focusOn: W2, noDutch: true }); }
// B6b: 'bug spray in the wood': the blue-shirted worker pumps a sprayer at the piano's side; cartoon bugs scatter
{ const t0 = WT(7, 'bug'), Tsp = WT(7, 'spray'), Tw = WT(7, 'wood'), t1 = TB(8);
  const PS = PPI.clone().add(V(-1.25, 0, 0.55)), SIDE = PPI.clone().add(V(-0.72, 0.62, 0.1)), ts = t0 - 0.06;   // cut just before 'bug' (B6b >= 1.2 s)
shot(ts, 'in', hold(ts, { tg: PS.clone().add(V(0.55, 1.42, 0)), w: 2.15, yaw: 18, elev: 3, fov: 40 }, [{ T: Tw - 0.04, f: 12, wMul: 0.9 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { const pump = t > Tsp - 0.1 ? Math.sin((t - Tsp) * 16) : 0;
    place(W1, PS, 0.9, 'point', [[t0, 'focus'], [Tsp, 'grin']], t, { hr: [0.36 + 0.06 * pump, 1.12, 0.36], hl: [0.1, 1.1, 0.4], accents: [Tsp] });
    SPRAY.visible = true; SPRAY.position.copy(hw(W1, 'r')); SPRAY.rotation.set(0, 0.15, 0.05); SPRAY.userData.handle.position.x = -0.05 * pump;
    const k = clamp((t - Tsp + 0.05) / 0.9); BUGS.visible = true; BUGS.userData.update(t, k, SIDE);
    const q = pop(Tw, t); BUGL.visible = q > 0.01; BUGL.position.copy(PPI).add(V(-0.55, 1.35, 0.5)); BUGL.scale.copy(BUGL.userData.base).multiplyScalar(q); },
  { place: 'b_works', dofType: 'ms', focusOn: W1, noDutch: true });
  fx(Tsp + 0.02, 'steam', () => hw(W1, 'r').add(V(0.45, 0.05, 0.05)), 0.35); }

// ===================================================================================================================
// [8] "It's like a care package from your mum, except it weighs as much as three grown men."
// B7: a 1940s kitchen: mum folds the flaps of a huge parcel shut on 'package' and runs the tape across on 'mum'
{ const t0 = TB(8), Tc = WT(8, 'care'), Tpk = WT(8, 'package'), Tm = WT(8, 'mum'), t1 = WT(8, 'except');
  const T0 = WT(8, 'from') - 0.05, T1 = Tm + 0.3;
shot(t0, 'in', hold(t0, { tg: PMUM.clone().add(V(0.0, 1.4, 0.5)), w: 1.9, yaw: 10, elev: 15, fov: 40 }, [{ T: Tpk - 0.04, f: 12, wMul: 0.92 }, { T: Tm - 0.04, f: 12, wMul: 0.92 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { const fl = ease(Tpk - 0.2, Tpk + 0.35, t), tk = ease(T0, T1, t);
    const end = KU.tapeEnd(0.02 + 0.98 * tk), hx = (end.x - PMUM.x) / 0.8;
    place(MUM, PMUM, 0, t < T0 - 0.05 ? 'hold' : 'point', [[t0, 'happy'], [Tc, 'kind'], [Tm, 'grin']], t, t < T0 - 0.05 ? { hl: [-0.45, 1.3 + 0.12 * Math.sin(fl * Math.PI), 1.0], hr: [0.45, 1.3 + 0.12 * Math.sin(fl * Math.PI), 1.0], accents: [Tc] } : { hr: [hx, 1.36, 1.1], hl: [-0.35, 1.3, 1.0], accents: [Tm] });
    KU.update(t, null, { flaps: fl, tape: tk > 0 ? 0.02 + 0.98 * tk : 0 });
    TAPE.visible = t > T0 - 0.05; TAPE.position.copy(end).add(V(0, 0.05, 0)); TAPE.rotation.set(Math.PI / 2, 0, 0); },
  { place: 'b_kitchen', xf: true, noFit: true, dofType: 'ms', focusOn: MUM, noDutch: true });
  }
// B8: the balance scale in the clearing, front three-quarter from the GIs' side so both pans read big in one frame: the
// olive piano (turned toward us) sits low on the left pan with "206 KG" over it; three GIs wait on the crate steps at the
// right, then hop onto the near pan one per word ("three", "grown", "men") and the beam levels on "men"
{ const t0 = WT(8, 'except'), Tw = WT(8, 'weighs'), Tth = WT(8, 'three'), Tgr = WT(8, 'grown'), Tmen = WT(8, 'men'), t1 = TB(9);
  const YAW = 64, ry = YAW * Math.PI / 180, LAT = V(Math.cos(ry), 0, -Math.sin(ry)), FWD = V(Math.sin(ry), 0, Math.cos(ry));
  const HOPS = [Tth, Tgr, Tmen].map(h => h - 0.24), HD = 0.3, SPOT = [LAT.clone().multiplyScalar(-0.42).addScaledVector(FWD, -0.4), FWD.clone().multiplyScalar(0.35), LAT.clone().multiplyScalar(0.5).addScaledVector(FWD, -0.4)];
  const WAIT = [0, 1, 2].map(i => PAN(1, 0).setY(wp(HQ, V(0, 0, 0)).y).addScaledVector(LAT, 1.3 + 0.1 * i).addScaledVector(FWD, 0.9 - 0.9 * i));
  const tiltAt = (t) => { let k = 0; HOPS.forEach((h) => { k += ease(h + 0.2, h + 0.32, t); }); const bounce = HOPS.reduce((a, h) => a + (t > h + 0.32 ? 0.03 * Math.sin((t - h - 0.32) * 18) * Math.exp(-(t - h - 0.32) * 6) : 0), 0); return 0.2 * (1 - k / 3) + bounce; };
  const mid = (k, dy) => PAN(1, 0).lerp(PAN(-1, 0), k).add(V(0, dy, 0));
shot(t0, 'day', hold(t0, { tg: mid(0.42, 1.1), w: 3.4, yaw: YAW, elev: 9, fov: 40 }, [], { push: 0.0004, type: 'fs' }),
  (u, t) => { const tilt = tiltAt(t); hqUpd(t, tilt); HU.piano.rotation.y = ry * 0.75; bare();
    GIs.forEach((c, i) => { const h = HOPS[i], st = WAIT[i], land = PAN(1, tilt).add(SPOT[i]), k = clamp((t - h) / HD);
      if (k <= 0) place(c, st, ry - 0.15, 'hips', [[t0, 'grin'], [h - 0.3, 'focus']], t, { ph: i });
      else if (k < 1) { const p = st.clone().lerp(land, k); p.y = lerp(st.y, land.y, Math.sin(k * Math.PI / 2)) + Math.sin(k * Math.PI) * 0.25; place(c, p, ry, 'cheer', 'surprised', t, { still: true }); }
      else place(c, land, ry + (i - 1) * 0.12, t > Tmen + 0.1 ? 'cheer' : 'hips', [[h, 'grin'], [Tmen + 0.1, 'laugh']], t, { ph: i * 1.1, accents: [Tmen + 0.1] }); });
    const q = pop(Tw, t); KG.visible = q > 0.01; KG.position.copy(PAN(-1, tilt)).add(V(0.12, 1.45, 0.3)); KG.scale.copy(KG.userData.base).multiplyScalar(1.3 * q); },
  { place: 'b_hq', xf: true, dofType: 'fs', noFit: true, toneYaw: 110, sunEl: 42, noDutch: true });
  fx(HOPS[2] + HD + 0.02, 'dust', () => PAN(1, 0).add(SPOT[2]).add(V(0, 0.1, 0.2)), 0.4); kick(HOPS[2] + HD + 0.02, 0.4); }

// ===================================================================================================================
// [9] "And the twist? When the war began, the government banned Steinway from making pianos, so its factory built
// glider wings and coffins." (1942)
// B9a: the office corner of the works: the boss proudly at his polished black upright; the official in a homburg walks
// in from the right on 'war began'; the boss turns, surprised
{ const t0 = TB(9), Tt = WT(9, 'twist'), Twr = WT(9, 'war'), t1 = WT(9, 'the', 3);
  const PB = PBL.clone().add(V(-0.55, 0, 0.9)), OA = PB.clone().add(V(2.6, 0, 0.4)), OB = PB.clone().add(V(1.25, 0, 0.25));
shot(t0, 'in', hold(t0, { tg: PB.clone().add(V(0.55, 1.42, 0)), w: 2.7, yaw: -6, elev: 3, fov: 40 }, [{ T: Tt - 0.04, f: 12, wMul: 0.9 }], { push: 0.0015, type: 'ms' }),
  (u, t) => { const tw = t > Twr - 0.1; place(BOSS, PB, tw ? 0.55 : -0.2, tw ? 'hips' : 'point', tw ? [[Twr, 'surprised']] : [[t0, 'smug'], [Tt, 'grin']], t, tw ? { accents: [Twr] } : { hr: [0.45, 1.05, 0.45], accents: [Tt] });
    const uu = clamp((t - t0) / (t1 - t0)); walkTo(OFF, OA, OB, uu, (Twr - 0.5 - t0) / (t1 - t0), 0.97, -0.5, 'hold', [[t0, 'bored'], [t1 - 0.2, 'smug']], t, { hl: [-0.2, 1.0, 0.3], hr: [0.2, 1.0, 0.3], step: 0.55 }); },
  { place: 'b_works', xf: true, dofType: 'ms', focusOn: BOSS, noDutch: true });
  }
// B9b: at the desk: the official raises a big rubber stamp and slams it down on the piano drawing on 'banned': a red
// BANNED mark; the boss gapes
const TBAN = WT(9, 'banned');
{ const t0 = WT(9, 'the', 3), Tg = WT(9, 'government'), t1 = WT(9, 'from');
  const PO = POFF.clone().add(V(0.15, 0, 0.35)), PB2 = PBOSS.clone().add(V(0.15, 0, 0.35));
shot(t0, 'in', hold(t0, { tg: PDESK.clone().add(V(0.4, 0.62, 0.1)), w: 2.55, yaw: 4, elev: 14, fov: 40 }, [{ T: TBAN + 0.04, f: 9, tg: PDESK.clone().add(V(0.05, 0.42, 0.0)), w: 1.45, elev: 28 }], { push: 0.0012, type: 'ms' }),
  (u, t) => { const up = ease(Tg - 0.1, TBAN - 0.25, t), dn = ease(TBAN - 0.12, TBAN, t), hy = 1.0 + 0.6 * up * (1 - dn) + 0.0 * dn;
    place(OFF, PO, 0.15, 'grab', [[t0, 'smug'], [TBAN, 'angry']], t, { k: 1, hr: [0.3, hy + (dn > 0 ? -0.08 * dn : 0), 0.62], hl: [-0.3, 1.0, 0.4], still: t > TBAN - 0.3 && t < TBAN + 0.3 });
    STAMP.visible = true; STAMP.position.copy(hw(OFF, 'r')).add(V(0, -0.33, 0)); if (STAMP.position.y < PDESK.y + 0.005) STAMP.position.y = PDESK.y + 0.005; STAMP.rotation.set(0, 0.1, 0);
    const k = t > TBAN ? 1 : 0; IMP.visible = k > 0; IMP.position.copy(PDESK).add(V(0.0, 0.006, 0.05)); IMP.rotation.set(0, 0.12, 0); IMP.scale.setScalar(0.85 * (1 + 0.15 * Math.exp(-(t - TBAN) * 12)));
    if (t > TBAN + 0.12) { STAMP.position.add(V(0, 0.4 * ease(TBAN + 0.12, TBAN + 0.4, t), 0)); }
    place(BOSS, PB2, -0.3, t > TBAN ? 'head' : 'hips', [[t0, 'worried'], [TBAN, 'shock']], t, { accents: [TBAN] }); },
  { place: 'b_works', xf: false, dofType: 'ms', focusOn: OFF, noDutch: true });
  kick(TBAN + 0.02, 1); fx(TBAN + 0.02, 'impact', () => PDESK.clone().add(V(0.25, 0.1, 0.2)), 0.6); }
// B9c: at the black piano: the official snaps a big padlock and chain shut across the fallboard on 'pianos'; the boss
// clutches his head
{ const t0 = WT(9, 'from'), Tpi = WT(9, 'pianos'), t1 = WT(9, 'factory');
  const ry = -0.35, PO = PLOCK.clone().addScaledVector(LN, 0.6).add(V(0.8, -PLOCK.y, 0.05)), PB3 = PLOCK.clone().addScaledVector(LN, 0.75).add(V(-0.95, -PLOCK.y, 0.25));
shot(t0, 'in', hold(t0, { tg: PLOCK.clone().add(V(0.0, 0.45, 0.3)), w: 2.6, yaw: -8, elev: 5, fov: 40 }, [{ T: Tpi - 0.04, f: 10, wMul: 0.85, tg: PLOCK.clone().add(V(-0.05, 0.3, 0.2)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { const sh = ease(Tpi - 0.08, Tpi + 0.04, t);
    place(OFF, PO, -0.6, 'point', [[t0, 'smug'], [Tpi, 'angry']], t, { hr: [-0.25, 1.0 - 0.05 * sh, 0.6], accents: [Tpi] });
    LOCK.visible = true; LOCK.position.copy(PLOCK).addScaledVector(LN, 0.05); LOCK.rotation.set(0, ry, 0); LOCK.userData.setShut(sh); LOCK.scale.setScalar(1.25);
    place(BOSS, PB3, 0.4, 'head', [[t0, 'shock'], [Tpi, 'sad']], t, { accents: [Tpi] }); },
  { place: 'b_works', dofType: 'ms', focusOn: OFF, noDutch: true });
  kick(Tpi + 0.03, 0.6); fx(Tpi + 0.03, 'impact', () => PLOCK.clone().addScaledVector(LN, 0.15), 0.4); }
// B10: the war floor: two workers carry a big wooden glider wing across on 'glider wings'; the camera glides on to a
// stack of plain coffins and snaps in on 'coffins'
{ const t0 = WT(9, 'factory'), Tgl = WT(9, 'glider'), Tc = WT(9, 'coffins'), t1 = TB(10);
  const ry = 0;
shot(t0, 'in', hold(t0, { tg: PWA.clone().add(V(0.3, 1.2, 0.3)), w: 3.0, yaw: 30, elev: 16, fov: 40 }, [{ T: t0 + 0.1, dur: Tc - t0 - 0.6, tg: PWA.clone().add(V(1.8, 1.2, 0.3)) }, { T: Tc - 0.45, dur: 0.5, tg: PCOF.clone().add(V(0.0, 1.0, 0.6)), w: 3.0, yaw: 4, elev: 14 }, { T: Tc + 0.05, f: 10, wMul: 0.8 }], { push: 0.0012, type: 'fs' }),
  (u, t) => { const k = clamp((t - t0) / (Tc - t0 + 0.1)), A = PWA.clone().add(V(0.3, 0, 0)), B = A.clone().add(V(2.0, 0, 0)), o = { hr: [0.36, 1.1, 0.3], hl: [-0.36, 1.1, 0.3], step: 0.6 };
    walkTo(W1, A.clone().add(V(-1.05, 0, 0)), B.clone().add(V(-1.05, 0, 0)), k, 0, 1, 0.3, 'hold', [[t0, 'focus'], [Tgl, 'grin']], t, o);
    walkTo(W2, A.clone().add(V(1.05, 0, 0)), B.clone().add(V(1.05, 0, 0)), k, 0, 1, 0.3, 'hold', [[t0, 'grin']], t, { ...o, ph: 1.5 });
    WING.visible = true; WING.position.copy(hw(W1, 'r')).add(hw(W2, 'l')).multiplyScalar(0.5).add(V(0, 0.06, 0.72)); const q = pop(Tgl, t); WINGL.visible = q > 0.01 && t < Tc - 0.4; WINGL.position.copy(WING.position).add(V(0, 1.15, 0.3)); WINGL.scale.copy(WINGL.userData.base).multiplyScalar(q);
    WING.rotation.set(0.12, 0, 0.02 * Math.sin(t * 6)); },
  { place: 'b_works', xf: true, dofType: 'fs', noDutch: true });
  fx(Tc + 0.06, 'dust', () => PCOF.clone().add(V(0, 0.2, 1.2)), 0.6); }

// ===================================================================================================================
// [10] "The company banned from making pianos for the war ended up parachuting them into it."
// B11a: the bay: the boss beside the olive G.I. piano (the padlocked black one behind him); he shrugs on 'banned' and
// grins, pointing at the army piano, on 'war'
{ const t0 = TB(10), Tb = WT(10, 'banned'), Tw = WT(10, 'war'), t1 = WT(10, 'ended');
  const PB = PPI.clone().add(V(1.05, 0, 0.75));
shot(t0, 'in', hold(t0, { tg: PPI.clone().add(V(0.55, 1.42, 0.6)), w: 2.4, yaw: -10, elev: 3, fov: 40 }, [{ T: Tw - 0.04, f: 12, wMul: 0.88 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { const w = t > Tw - 0.08; place(BOSS, PB, -0.4, w ? 'point' : t > Tb - 0.08 ? 'shrug' : 'hips', [[t0, 'sceptical'], [Tb, 'bored'], [Tw, 'grin']], t, w ? { hr: [-0.5, 1.2, 0.45], accents: [Tw] } : { accents: [Tb] });
    place(W1, PPI.clone().add(V(-1.1, 0, 0.6)), 0.5, 'hips', [[t0, 'happy']], t, { accents: [Tw + 0.2] }); },
  { place: 'b_works', xf: true, dofType: 'ms', focusOn: BOSS, noDutch: true });
  }
// B11b: sunset over the jungle camp: YOU big in the foreground (front three-quarter, about 45 % of the frame), points up
// at the crate swinging down under its parachute far behind and above him, then salutes it, grinning, on 'parachuting';
// snap in on 'into'
{ const t0 = WT(10, 'ended'), Tpa = WT(10, 'parachuting'), Ti = WT(10, 'into'), t1 = END;
  const C0 = OPEN.clone().add(V(0.4, 0, 3.2)), YAW = 12, ry = YAW * Math.PI / 180, DIRc = V(Math.sin(ry), 0, Math.cos(ry)), LATc = V(Math.cos(ry), 0, -Math.sin(ry));
  const SKY0 = C0.clone().addScaledVector(DIRc, -14).addScaledVector(LATc, -3.2).add(V(0, 5.9, 0));
shot(t0, 'in', hold(t0, { tg: C0.clone().add(V(0, 2.1, 0)).addScaledVector(LATc, -0.4), w: 2.45, yaw: YAW, elev: -12, fov: 40 }, [{ T: Ti + 0.02, f: 9, wMul: 0.9, tg: C0.clone().add(V(0, 2.2, 0)).addScaledVector(LATc, -0.4) }], { push: 0.001, type: 'ms' }),
  (u, t) => { bare(); place(YOU, C0, ry + 0.3, t > Tpa - 0.1 ? 'salute' : 'pointup', [[t0, 'surprised'], [Tpa - 0.1, 'grin']], t, { accents: [Tpa, Ti] });
    DROP.visible = true; const k = (t - t0) / (t1 - t0); DROP.userData.set(t, { at: SKY0.clone().add(V(0.5 * k, -1.0 * k, 0)), swing: 0.5, billow: 1, collapse: 0 }); },
  { place: CAMPN, xf: true, sky: 0.8, rain: 0, hideCrates: true, dofType: 'ws', focusOn: YOU, noDutch: true }); }
// clear the overlay canvas at the start of every shot (both files' shots), so the bubble only shows in its own shot
for (const sh of S) { const f = sh.act; if (f.ovlWrapped) continue; sh.act = (u, t) => { OCX.clearRect(0, 0, OVL.width, OVL.height); f(u, t); }; sh.act.ovlWrapped = true; }
}
