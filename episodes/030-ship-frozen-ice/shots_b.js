// Ep 030 shots, beats 5-11 (TB(5) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
// The mystery (YOU puzzled on the floe at night, crane up to the lone ship under the aurora), "You see": the Arctic globe
// with the Transpolar Drift, wind and currents, the conveyor belt; the analogy (a rubber duck dropped in a river, the duck
// is the ship); 3,000+ km on the globe; the payoff (1893: Nansen and the Fram, the round hull squeezed up); the irony
// (the modern ship following the wooden ship's route) and the CTA (YOU and Nansen side by side).
// Reusable sets: prototypes/ricks-look/fram.js (globe, conveyor, riverbank, duck, Fram, hull section, icebreaker sets,
// Nansen). Agent A's cast (X.P030.YOU) is reused when present; otherwise a fallback YOU in a red parka.
// Every event is keyed to a word with WT / TB (timeline from Chatterbox).
import * as FR from '../../prototypes/ricks-look/fram.js';
import { labelSprite } from '../../prototypes/ricks-look/amazonia.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, mk, wp, place, walkTo, shot, hold, fx, headOf, DUR, S } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const kick = (T, g = 1) => { S.at(-1).kicks = [...(S.at(-1).kicks || []), [T, g]]; };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const END = DUR;

// ---------------- sets ----------------
const GLB = X.addSet('b_globe', FR.arcticGlobe(THREE, {}));
const BELT = X.addSet('b_belt', FR.conveyor(THREE, {}));
const RIV = X.addSet('b_river', FR.riverbank(THREE, {}));
const FRS = X.addSet('b_fram', FR.framSet(THREE, { clear: [3.2, 9.8] }));
const SEC = X.addSet('b_section', FR.hullSection(THREE, {}));
const GU = GLB.userData, G = (v) => wp(GLB, v);

// ---------------- cast ----------------
const PA = X.P030;
// the ice camp + icebreaker: agent A's set ('ice', sky option 2 night / 0 day) when present, else fram.js's own pair
const NIGHT = PA ? PA.W : X.addSet('b_night', FR.iceShipSet(THREE, { night: true, seed: 12 }));
const DAY = PA ? PA.W : X.addSet('b_day', FR.iceShipSet(THREE, { night: false, seed: 14 }));
const ON = (night, o = {}) => PA ? { place: 'ice', noFit: true, sky: night ? 2 : 0, crack: [1, 1.2], ...o } : { place: night ? 'b_night' : 'b_day', ...o };
const updIce = (G, t) => { if (!PA) G.userData.update(t); };
const YOU = PA?.YOU || X.addCast(makeSticky(THREE, { seed: 7, hat: 'furhood', hatC: '#e8502a', costume: { base: '#e8502a', coat: '#d83a1c', buttons: '#f2d27a', seed: 7 }, legC: '#2a2230', boots: '#2a2a32' }));
const YOUS = X.addCast(makeSticky(THREE, { seed: 7, hat: 'straw', costume: { base: '#2ab0e8', belt: '#7a4a2a', trousers: '#e8b040', seed: 8 }, legC: '#3a2a30' }));   // YOU in summer clothes
const NAN = X.addCast(FR.nansen(THREE, makeSticky, { seed: 41 }));
const bare = (frost = 0) => { if (PA) { PA.props0(); PA.FROST.state.k = frost; } };

// ---------------- props ----------------
const Q = X.addProp(FR.questionSprite(THREE, { h: 0.7 }));
const DUCK = X.addProp(FR.rubberDuck(THREE, { size: 0.42 }));
const RINGS = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false })); m.userData.noDepth = true; m.userData.inkClass = 'hidden'; return X.addProp(m); });
const SQL = X.addProp(labelSprite(THREE, 'SQUEEZED UP!', { h: 1.0, fill: '#17121c', bg: '#7ef09a' }));
const KM = X.addProp(labelSprite(THREE, '3,000+ KM', { h: 1.0, fill: '#17121c', bg: '#ffd23a' }));
const rings = (c, t, t0, n = 3, R = 1.2) => RINGS.forEach((m, i) => { const a = (t - t0 - i * 0.22) / 0.9; m.visible = i < n && a > 0 && a < 1; if (!m.visible) return; m.position.copy(c).add(V(0, 0.02, 0)); m.scale.setScalar(0.12 + a * R); m.material.opacity = 0.85 * (1 - a); });

// marks
const NY = PA ? PA.P(12, 0, -21) : mk(NIGHT, 'you'), NS = PA ? PA.P(0, 0, -50) : mk(NIGHT, 'ship'), DY = PA ? PA.P(12, 0, -21) : mk(DAY, 'you'), DS = PA ? PA.P(0, 0, -50) : mk(DAY, 'ship');
const RD = mk(RIV, 'drop'), RF = RIV.userData.marks.follow.map(p => wp(RIV, p));
const duckAt = (k, t) => wp(RIV, RIV.userData.duckPath(k, t));
const FN = mk(FRS, 'nansen');

// ===================================================================================================================
// [5] "So why would anyone trap a ship in the ice and let it go?"
// B1a: night on the floe: YOU, hood up, hand on chin, puzzled; the floodlit ship big behind
{ const t0 = TB(5), Ta = WT(5, 'anyone'), t1 = WT(5, 'ship');
shot(t0, 'in', hold(t0, { tg: NY.clone().add(V(0.2, 1.85, 0)), w: 2.4, yaw: 10, elev: -13, fov: 56 }, [{ T: Ta - 0.03, f: 12, wMul: 0.88 }], { push: 0.002, type: 'ms' }),
  (u, t) => { bare(0.7); place(YOU, NY, 0, 'chin', [[t0, 'sceptical'], [Ta, 'worried']], t, { accents: [Ta] }); updIce(NIGHT, t); },
  ON(true, { xf: true, dofType: 'ms', focusOn: YOU, toneYaw: 120, sunEl: 35 }));
  fx(t0 + 0.2, 'steam', () => headOf(YOU)().add(V(0.42, -0.22, 0.3)), 0.3); }
// B1b: crane up and back from YOU to the lone ship in the endless ice under the aurora; a "?" pops on 'go'
{ const t0 = WT(5, 'ship'), Tl = WT(5, 'let'), Tg = WT(5, 'go'), t1 = TB(6);
shot(t0, 'in', hold(t0, { tg: NY.clone().add(V(0, 1.6, 0)), w: 3.2, yaw: 12, elev: 6, fov: 40 }, [{ T: t0 + 0.12, dur: 1.15, tg: NS.clone().add(V(0, 10, 8)), w: 84, elev: 13, yaw: 8 }], { push: 0.001, type: 'ws' }),
  (u, t) => { bare(0.7); place(YOU, NY, 0, t > Tl ? 'shrug' : 'chin', [[t0, 'sceptical'], [Tl, 'surprised']], t, {}); updIce(NIGHT, t);
    const q = ease(Tg - 0.08, Tg + 0.12, t); Q.visible = q > 0.01; Q.position.copy(NS).add(V(0, 46, 0)); Q.scale.copy(Q.userData.base).multiplyScalar(22 * q * (1 + 0.05 * Math.sin(t * 7))); },
  ON(true, { dofType: 'ws', noFit: true, toneYaw: 120, sunEl: 35 }));
  fx(Tg + 0.05, 'sparkle', () => NS.clone().add(V(12, 50, 0)), 6); }

// ===================================================================================================================
// [6] "You see, Arctic ice never stands still. Wind and currents carry it across the ocean like a slow conveyor belt."
// B2: the globe from above: Siberia top, Greenland bottom, the ice cap; on 'never' the yellow drift chevrons stream from
// Siberia over the pole to the Atlantic gap; the ship token rides along
{ const t0 = TB(6), Tn = WT(6, 'never'), Ts = WT(6, 'still'), t1 = WT(6, 'Wind');
shot(t0, 'day', hold(t0, { tg: G(V(0, 0, -0.6)), w: 10.5, yaw: 0, elev: 82, fov: 40 }, [{ T: Tn - 0.04, f: 14, wMul: 0.86 }, { T: Ts, f: 14, wMul: 0.92, tg: G(V(-0.25, 0, 0.1)) }], { push: 0.0015, type: 'ws' }),
  (u, t) => { GU.update(t, null, { flow: ease(Tn - 0.1, Tn + 0.35, t), drift: 0.6, ship: lerp(0.05, 0.22, ease(t0, t1, t)), you: 1 }); },
  { place: 'b_globe', xf: true, dofType: 'ws', noFit: true, toneYaw: 30, sunEl: 72, noDutch: true });
  fx(Tn + 0.05, 'sparkle', () => G(V(0, 0.6, 0)), 0.9); }
// B3: lower, over Siberia toward Greenland: wind swirls blow across on 'Wind', cyan currents under the ice on 'currents',
// the floes slide on 'carry'
{ const t0 = WT(6, 'Wind'), Tc = WT(6, 'currents'), Tk = WT(6, 'carry'), t1 = WT(6, 'like');
shot(t0, 'day', hold(t0, { tg: G(V(0, -0.2, -1.4)), w: 11, yaw: 0, elev: 52, fov: 40 }, [{ T: Tc - 0.03, f: 14, wMul: 0.88 }, { T: Tk, dur: t1 - Tk, tg: G(V(-0.8, -0.3, 0.4)) }], { push: 0.0015, type: 'ws' }),
  (u, t) => { const th = 1 - ease(Tk - 0.15, Tk + 0.25, t); GU.update(t, null, { flow: 0.75, flowSide: 0.75 * th, wind: ease(t0 - 0.05, t0 + 0.3, t) * (0.25 + 0.75 * th), current: ease(Tc - 0.05, Tc + 0.3, t) * (0.2 + 0.8 * th), drift: lerp(0.6, 2.2, ease(Tk - 0.1, Tk + 0.3, t)), ship: lerp(0.22, 0.45, ease(t0, t1, t)), you: 1 }); },
  { place: 'b_globe', dofType: 'ws', noFit: true, toneYaw: 40, sunEl: 60, noDutch: true });
   }
// B4: cut-in: the ice field as a conveyor belt with rollers, the little icebreaker riding a slab
{ const t0 = WT(6, 'like'), Tc = WT(6, 'conveyor'), t1 = TB(7);
  const SP = () => BELT.userData.ship.position.clone().add(BELT.position);
shot(t0, 'day', hold(t0, { tg: wp(BELT, V(0, 3.2, 0)), w: 13, yaw: 22, elev: 12, fov: 40 }, [{ T: Tc - 0.03, f: 14, wMul: 0.82 }], { push: 0.002, type: 'ws' }),
  (u, t) => { BELT.userData.update(t, null, { speed: 1.2 }); },
  { place: 'b_belt', xf: true, dofType: 'ws', noFit: true });
  fx(Tc + 0.05, 'dust', () => wp(BELT, V(-5, 2.6, 2.4)), 0.8); }

// ===================================================================================================================
// [7] "It's like dropping a rubber duck in a river to see where the water goes. Your ship is the duck."
// B5a: a sunny riverbank: YOU in summer clothes holds up a rubber duck and drops it into the stream on 'dropping'
const TDROP = WT(7, 'dropping');
const duckDrop = (t) => { const H = hw(YOUS), W = duckAt(0, t); const k = ease(TDROP, TDROP + 0.32, t); if (k <= 0) return H.add(V(0.14, 0.06, 0.32)); const p = H.clone().add(V(0.14, 0.06, 0.32)).lerp(W, k); p.y = lerp(H.y + 0.12, W.y, k * k); return p; };
{ const t0 = TB(7), Tr = WT(7, 'rubber'), t1 = WT(7, 'river');
shot(t0, 'day', hold(t0, { tg: RD.clone().add(V(0.25, 1.05, 0.8)), w: 2.3, yaw: 14, elev: 6, fov: 40 }, [{ T: Tr - 0.03, f: 12, wMul: 0.9, tg: RD.clone().add(V(0.25, 0.95, 0.9)) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { RIV.userData.update(t); const drop = t > TDROP + 0.05;
    place(YOUS, RD, 0, drop ? 'point' : 'raise', [[t0, 'grin'], [TDROP + 0.1, 'surprised'], [Tr + 0.2, 'happy']], t, drop ? { hr: [0.36, 1.1, 0.55] } : { hr: [0.56, 1.3, 0.6] });
    DUCK.visible = true; DUCK.userData.setFunnel(0); const p = duckDrop(t); DUCK.position.copy(p); DUCK.rotation.set(0, 0.6 + (t > TDROP + 0.32 ? 0.2 * Math.sin(t * 3) : -0.4), t > TDROP + 0.32 ? 0.06 * Math.sin(t * 4) : 0.3);
    if (t > TDROP + 0.32) DUCK.position.copy(duckAt(DK0(t) * 0.65 + 0.08, t));
    rings(duckAt(0, t), t, TDROP + 0.3); },
  { place: 'b_river', xf: true, dofType: 'ms', focusOn: YOUS, noFit: true });
  fx(TDROP + 0.32, 'impact', () => duckAt(0, TDROP).add(V(0, 0.15, 0)), 0.45); }
// B5b: "in a river to see where the water goes": the duck bobs away downstream; YOU follows along the bank, pointing
const DK0 = (t) => ease(TDROP + 0.3, WT(7, 'Your') + 0.6, t) * 0.62 + (t > WT(7, 'Your') ? (t - WT(7, 'Your')) * 0.01 : 0);
{ const t0 = WT(7, 'river'), Tw = WT(7, 'water'), t1 = WT(7, 'Your');
  const WEND = RD.clone().lerp(RF[0], 0.45);   // a short stroll (about 1.7 m): slow strides, no leg flicker at 30 fps
shot(t0, 'day', hold(t0, { tg: wp(RIV, V(-0.4, 0.85, -1.4)), w: 2.9, yaw: 12, elev: 6, fov: 40 }, [{ T: t0 + 0.1, dur: t1 - t0 - 0.1, tg: wp(RIV, V(0.7, 0.85, -1.2)) }, { T: Tw - 0.03, f: 12, wMul: 0.92 }], { push: 0.0012, type: 'fs' }),
  (u, t) => { RIV.userData.update(t); const uu = clamp((t - t0) / (t1 - t0)); walkTo(YOUS, RD, WEND, uu, 0.02, 0.97, 0, 'point', [[t0, 'happy'], [Tw, 'grin']], t, { hr: [0.46, 1.3, 0.5], step: 0.7 });
    DUCK.visible = true; DUCK.userData.setFunnel(0); const k = DK0(t0) * 0.65 + 0.08 + (DK0(t) - DK0(t0)) * 0.28; DUCK.position.copy(duckAt(k, t)); DUCK.rotation.set(0, 0.25 * Math.sin(t * 2.2), 0.08 * Math.sin(t * 3.1)); rings(duckAt(k, t), t, t0 - 0.2, 2, 0.8); },
  { place: 'b_river', dofType: 'fs', focusOn: YOUS, noFit: true });
   }
// B6: "Your ship is the duck": close on the duck in the water; a little red ship's funnel grows on its back on 'ship',
// a puff of steam and a snap in on 'duck'
{ const t0 = WT(7, 'Your'), Tsh = WT(7, 'ship'), Td = WT(7, 'duck', 2), t1 = TB(8);
  const k0 = DK0(t0) * 0.65 + 0.08, DP = (t) => duckAt(k0 + (t - t0) * 0.012, t);
shot(t0, 'day', hold(t0, { tg: DP(t0).add(V(0, 0.22, 0)), w: 1.25, yaw: 18, elev: 9, fov: 40 }, [{ T: Td - 0.04, f: 10, wMul: 0.78, tg: DP(Td).add(V(0, 0.26, 0)) }], { push: 0.002, type: 'cu' }),
  (u, t) => { RIV.userData.update(t); DUCK.visible = true; DUCK.userData.setFunnel(ease(Tsh - 0.05, Tsh + 0.25, t) * (1 + 0.15 * Math.max(0, Math.sin((t - Tsh) * 18)) * Math.exp(-(t - Tsh) * 4)));
    DUCK.position.copy(DP(t)); DUCK.rotation.set(0, 0.35 + 0.15 * Math.sin(t * 2.2), 0.08 * Math.sin(t * 3.1)); rings(DP(t), t, t0 - 0.1, 3, 0.7); },
  { place: 'b_river', dofType: 'cu', noFit: true });
  fx(Td + 0.02, 'steam', () => DUCK.position.clone().add(V(-0.05, 0.55, 0)), 0.26); }

// ===================================================================================================================
// [8] "By the end, the ice has carried you more than three thousand kilometres." (DAY 389)
// B7a: the globe: the red zig-zag drift line draws on from the start past the pole toward Greenland, the ship token on its tip
const LINE = (t) => ease(WT(8, 'carried') - 0.1, WT(8, 'kilometres') + 0.3, t);
{ const t0 = TB(8), Tc = WT(8, 'carried'), t1 = WT(8, 'more');
shot(t0, 'day', hold(t0, { tg: G(V(-0.6, 0, -0.4)), w: 10.5, yaw: 0, elev: 80, fov: 40 }, [{ T: Tc - 0.03, f: 14, wMul: 0.9 }], { push: 0.0015, type: 'ws' }),
  (u, t) => { const L = LINE(t); GU.update(t, null, { flow: 0.4, drift: 0.8, line: L, ship: L, you: 1, hideL: ['CANADA', 'SIBERIA'] }); },
  { place: 'b_globe', xf: true, dofType: 'ws', noFit: true, toneYaw: 30, sunEl: 72, noDutch: true }); }
// B7b: tilted closer over the route: the line reaches Fram Strait, a yellow 3,000+ KM label pops over it on 'three'
{ const t0 = WT(8, 'more'), Tt = WT(8, 'three'), t1 = TB(9);
  const MID = G(GU.marks.mid);
shot(t0, 'day', hold(t0, { tg: MID.clone().add(V(-0.3, 0, 0.8)), w: 9.5, yaw: -10, elev: 58, fov: 40 }, [{ T: Tt - 0.03, f: 12, wMul: 0.86 }], { push: 0.0018, type: 'ws' }),
  (u, t) => { const L = LINE(t); GU.update(t, null, { flow: 0.3, drift: 0.8, line: L, ship: L, you: 1, poleL: 0, hideL: ['CANADA', 'GREENLAND', 'SIBERIA'] });
    const k = ease(Tt - 0.05, Tt + 0.15, t); KM.visible = k > 0.01; KM.position.copy(G(GU.at(71, 128, 2.4))); KM.scale.copy(KM.userData.base).multiplyScalar(0.85 * k * (1 + 0.25 * Math.exp(-(t - Tt) * 6))); },
  { place: 'b_globe', dofType: 'ws', noFit: true, toneYaw: 30, sunEl: 66, noDutch: true });
  fx(Tt + 0.08, 'impact', () => G(GU.at(71, 150, 1.4)), 0.9); }

// ===================================================================================================================
// [9] "And the trick is old. In eighteen ninety three, Fridtjof Nansen did it first, in a wooden ship with a round
// hull, so the ice squeezed it up." (1893)
// B8a: 1893: the Fram beset in the pack ice, golden light, windmill turning, flag flapping
{ const t0 = TB(9), To = WT(9, 'old'), t1 = WT(9, 'In');
  const SH = mk(FRS, 'ship');
shot(t0, 'golden', hold(t0, { tg: SH.clone().add(V(1, 7, 2)), w: 32, yaw: 28, elev: 6, fov: 40 }, [{ T: To - 0.03, f: 14, wMul: 0.88 }], { push: 0.0015, type: 'ws' }),
  (u, t) => { FRS.userData.update(t, null, { lift: 0 }); },
  { place: 'b_fram', xf: true, dofType: 'ws', noFit: true, toneYaw: 120, sunEl: 22 });
   }
// B8b: Nansen on the ice in front of his ship: low front three-quarter MS, the black planked hull and the masts rising
// behind him; fur ushanka, fair moustache, hands on hips; snap in on 'Nansen'
FRS.updateMatrixWorld(true);
{ const t0 = WT(9, 'In'), Tn = WT(9, 'Nansen'), t1 = WT(9, 'did');
  const P = FRS.userData.stand(4.5, 5.2).p;
shot(t0, 'golden', hold(t0, { tg: P.clone().add(V(0.1, 1.95, 0)), w: 2.7, yaw: 4, elev: -15, fov: 40 }, [{ T: Tn - 0.03, f: 12, wMul: 0.84, tg: P.clone().add(V(0.05, 1.95, 0)) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { FRS.userData.update(t, null, { lift: 0 }); place(NAN, P, 0.05, 'hips', [[t0, 'smug'], [Tn, 'grin']], t, { accents: [WT(9, 'eighteen'), Tn] }); },
  { place: 'b_fram', dofType: 'fs', focusOn: NAN, toneYaw: 70, sunEl: 24 });
  fx(Tn + 0.05, 'sparkle', () => headOf(NAN)().add(V(0.45, 0.4, 0)), 0.3); }
// B8c: "did it first, in a wooden ship": Nansen right beside the hull, side to the planks, knocks on them with his
// knuckles on 'wooden' (three raps, an impact flash on the planks), the hull receding behind him, masts above
{ const t0 = WT(9, 'did'), Tw = WT(9, 'wooden'), t1 = WT(9, 'with');
  const ST = FRS.userData.stand(6.5, 0.82, 1.45), P = ST.p, KN = ST.hull.clone().addScaledVector(ST.n, 0.08);
shot(t0, 'golden', hold(t0, { tg: P.clone().addScaledVector(ST.n, -0.25).add(V(0, 1.7, 0)), w: 2.6, yaw: -52, elev: -8, fov: 40 }, [{ T: Tw - 0.03, f: 12, wMul: 0.82 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { FRS.userData.update(t, null, { lift: 0 }); const r = t - (Tw - 0.06), kn = r > 0 && r < 0.6 ? Math.pow(Math.abs(Math.sin(r * Math.PI / 0.2)), 0.6) : 0;
    place(NAN, P, -0.75, t > Tw - 0.3 ? 'point' : 'hips', [[t0, 'grin'], [Tw, 'happy']], t, { hr: [-0.95 + 0.22 * kn, 1.5, 0.05], accents: [t0 + 0.1, Tw] }); },
  { place: 'b_fram', dofType: 'ms', focusOn: NAN, toneYaw: 40, sunEl: 26 });
  fx(Tw - 0.02, 'impact', () => KN.clone(), 0.45); fx(Tw + 0.38, 'impact', () => KN.clone().add(V(0, 0.05, 0)), 0.35); }
// B9-B10: the hull cut-away: on 'round' the round bottom glows yellow; on 'so' the ice slabs press in (PUSH arrows), on
// 'squeezed' they slide under it and the hull rises up onto the ice (green UP arrow), camera kick on the squeeze
{ const t0 = WT(9, 'with'), Tr = WT(9, 'round'), Tso = WT(9, 'so'), Tq = WT(9, 'squeezed'), Tu = WT(9, 'up'), t1 = TB(10);
shot(t0, 'day', hold(t0, { tg: wp(SEC, V(0, 0.6, 1.2)), w: 15, yaw: 0, elev: 3, fov: 40 }, [{ T: Tr - 0.03, f: 12, wMul: 0.86 }, { T: Tq, dur: Tu - Tq + 0.3, wMul: 1.12, tg: wp(SEC, V(0, 0.8, 1.2)) }], { push: 0.0015, type: 'ws' }),
  (u, t) => { const sq = ease(Tso - 0.05, Tq + 0.05, t) * 0.36 + ease(Tq, Tu + 0.25, t) * 0.64; SEC.userData.update(t, null, { squeeze: sq, glow: ease(Tr - 0.05, Tr + 0.15, t) * (1 - ease(Tq, Tq + 0.3, t) * 0.6), arrows: ease(Tso - 0.05, Tso + 0.15, t) });
    const k = ease(Tq + 0.05, Tq + 0.25, t); SQL.visible = k > 0.01; SQL.position.copy(wp(SEC, V(0, 6.6 + SEC.userData.marks.lift(sq) * 0.5, 1.6))); SQL.scale.copy(SQL.userData.base).multiplyScalar(0.85 * k * (1 + 0.25 * Math.exp(-(t - Tq - 0.05) * 6))); },
  { place: 'b_section', xf: true, dofType: 'ws', noFit: true, toneYaw: 60, sunEl: 40, noDutch: true });
  kick(Tq + 0.05, 0.8); fx(Tq + 0.05, 'impact', () => wp(SEC, V(-3.9, 0.3, 1.6)), 0.8);   }

// ===================================================================================================================
// [10] "The most high tech Arctic expedition ever was following a wooden ship."
// B11a: daylight on the floe: YOU in front of the huge modern icebreaker, arm sweeping up at it, proud
{ const t0 = TB(10), Th = WT(10, 'high'), Te = WT(10, 'expedition'), t1 = WT(10, 'ever');
shot(t0, 'day', hold(t0, { tg: DY.clone().add(V(0, 1.6, 0)), w: 1.95, yaw: -8, elev: -12, fov: 46 }, [{ T: Th - 0.03, f: 12, wMul: 0.9 }, { T: Te - 0.03, f: 12, wMul: 0.82 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); updIce(DAY, t); place(YOU, DY, 0, t > Th ? 'cheer' : 'hips', [[t0, 'smug'], [Th, 'grin']], t, { accents: [Te] }); },
  ON(false, { xf: true, dofType: 'ms', focusOn: YOU, toneYaw: 110, sunEl: 30 }));
   }
// B11b: the globe: the brown dashed route of 1893 lies ahead; the ghost Fram sails it, the red modern token follows behind
// in its wake; snap in on 'wooden'
{ const t0 = WT(10, 'ever'), Tf = WT(10, 'following'), Tw = WT(10, 'wooden'), t1 = TB(11);
shot(t0, 'day', hold(t0, { tg: G(V(-0.4, 0, -1.6)), w: 10, yaw: 0, elev: 72, fov: 40 }, [{ T: Tw - 0.04, f: 12, wMul: 0.7, tg: G(GU.framRoute(0.62)).add(V(0, 0.3, 0)) }], { push: 0.0015, type: 'ws' }),
  (u, t) => { const k = ease(t0, t1, t); GU.update(t, null, { flow: 0.25, drift: 0.6, fram: ease(t0 - 0.05, Tf + 0.1, t), framTok: lerp(0.38, 0.64, k), framP: 0.75 + 0.2 * Math.sin(t * 5), line: 0, ship: lerp(0.06, 0.3, ease(Tf - 0.2, t1, t)), you: 0.8, poleL: t < Tw - 0.05 ? 1 : 0, hideL: ['CANADA', 'GREENLAND'] }); },
  { place: 'b_globe', xf: true, dofType: 'ws', noFit: true, toneYaw: 30, sunEl: 70, noDutch: true });
  fx(Tw + 0.05, 'sparkle', () => G(GU.framRoute(0.6)).add(V(0.6, 1.2, 0)), 0.6); }

// ===================================================================================================================
// [11] "Comment what you want to know next." YOU and Nansen side by side on the floe, grinning; Nansen salutes; slow push
{ const t0 = TB(11), Tk = WT(11, 'know');
  const PY = DY.clone().add(V(-0.75, 0, 0)), PN = DY.clone().add(V(0.75, 0, -0.1));
shot(t0, 'day', hold(t0, { tg: DY.clone().add(V(0, 1.75, 0)), w: 3.2, yaw: 8, elev: -13, fov: 58 }, [], { push: 0.0024, type: 'ms' }),
  (u, t) => { bare(1); updIce(DAY, t); place(YOU, PY, 0.15, 'wave', [[t0, 'grin'], [Tk, 'happy']], t, {}); place(NAN, PN, -0.15, 'salute', [[t0, 'grin'], [Tk + 0.1, 'kind']], t, { accents: [Tk] }); },
  ON(false, { xf: true, dofType: 'ms', focusOn: YOU, toneYaw: 110, sunEl: 30 }));
  fx(Tk, 'sparkle', () => headOf(YOU)().add(V(-0.4, 0.35, 0)), 0.3); }
}
