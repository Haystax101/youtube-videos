// Ep 062 shots, beats 6-14 (TB(6) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order,
// every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t.
// [6]  B6a (crossfade) the airline's back office at night: a crane up the calculator tape from the floor to the investigator punching keys
//      B6b the red $1,000,000 bar shoots up off the chart and through the ceiling, two colleagues gasp
// [7]  B7a (crossfade) the boardroom: three of them stare at THIS TICKET IS GOOD FOREVER   B7b he scrubs at it with an eraser: nothing
// [8]  B8a (crossfade) the investigator bends over the contract with a magnifying glass   B8b over his shoulder: the glass glides down the
//      small print to one clause, which lights up: FRAUD    B8c digging in the filing cabinet, paper flying    B8d the pinboard, red strings
//      B8e (crossfade) the cabin: he sits happily beside an EMPTY seat with its belt done up   B8f crew serve it champagne: a "?" name tag
// [9]  B9 the same seat: his plump leather bag, strapped in; on 'Bag' the name tag spins round to MR BAG
// [10] B10a (crossfade + BLUR FLIGHT) 2008: from the apron over the nose of the airliner through the glass to the check-in desk
//      B10b the clerk hands him the envelope, he reads, his face falls   B10c the clerk speaks and snips the golden ticket in two on 'cancelled'
// [11] B11a (crossfade) an all-you-can-eat buffet, a towering plate   B11b the manager marches him out of the door, still eating
// [12] B12a (crossfade) court: he unrolls 21 years of bookings, every one ticked OK   B12b the airline's lawyer squirms   B12c the two argue, gavel
//      B12d (crossfade) both walk into a side room and the doors close: PRIVATE
// [13] B13a (crossfade) the cabin: one after another, other passengers raise their own golden tickets   B13b (crossfade) the airliner sweeps past,
//      golden tickets in every window
// [14] B14a (crossfade) on the terminal bench he offers YOU a golden ticket   B14b he spins a globe, a finger hovering; held to the end
// Sets and props: prototypes/ricks-look/airpass1987b.js (mine) and airpass1987.js (agent A: cabin, ticket, airliner, cast).
import * as AP from '../../prototypes/ricks-look/airpass1987.js';
import * as AB from '../../prototypes/ricks-look/airpass1987b.js';
import * as PB from '../../prototypes/ricks-look/pepsi1996b.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, fx, DUR, cam, P3, FLY } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P062 = X.P062 || {}; const PA = X.P062, SA = PA.sets || {}, NA = PA.names || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords), constant speed from ta to tb (see 058)
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const fz = (h) => (h && h[2] > 0.02 ? [h[0], h[1], h[2] * 0.55] : h);   // seated: people3d reads the sticky's flat hand depth
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), yawOf = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.puppet.head.rotation.set(0, 0, 0); };
const Y_ = (o, p, rx = 0, ry = 0, rz = 0) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz, 'YXZ'); };
const stand = (c, p, yaw, ex, t, o = {}) => { P0(c); if (o.nod) c.puppet.head.rotation.x = o.nod; if (o.turn) c.puppet.head.rotation.y = o.turn; if (o.tilt) c.puppet.head.rotation.z = o.tilt; const w = {}; if (o.hl) w.hl = Array.isArray(o.hl) ? o.hl : loc(p, yaw, o.hl); if (o.hr) w.hr = Array.isArray(o.hr) ? o.hr : loc(p, yaw, o.hr);
  c.place(cam, p, yaw, o.pose || 'idle', ex, t, { k2cam: 0, look3d: o.look ?? 0.6, grip: o.grip, clip: o.clip, still: true, ...w }); };
// a seated person's hand lands lower and nearer than the asked spot: place, measure the palm, correct the ask (twice), so props meet the hand
const reachTo = (c, yaw, want, put) => { const ask = {}; for (const h of ['hl', 'hr']) if (want[h]) ask[h] = want[h].clone().add(V(0, 0.28, 0)); put(ask); for (let n = 0; n < 3; n++) { for (const h in ask) { const e = want[h].clone().sub(c.handWorld(h[1])); if (e.length() > 0.012) ask[h].add(e.multiplyScalar(0.9)); const d = ask[h].clone().sub(want[h]); if (d.length() > 0.6) ask[h].copy(want[h]).add(d.setLength(0.6)); } put(ask); } };
const sit = (c, p, yaw, ex, t, o = {}) => reachTo(c, yaw, o, (a) => { P0(c); if (o.nod) c.puppet.head.rotation.x = o.nod; if (o.turn) c.puppet.head.rotation.y = o.turn; if (o.lean) c.body.rotation.x = o.lean; const w = {}; if (a.hl) w.hl = loc(p, yaw, a.hl); if (a.hr) w.hr = loc(p, yaw, a.hr);
  c.place(cam, p, yaw, 'sit', ex, t, { seat: o.seat ?? 0.47, edge: o.edge ?? 0.24, k2cam: 0, look3d: o.look ?? 0.5, grip: o.grip, still: true, ...w }); if (o.lean) c.body.rotation.x = o.lean; c.seat = o.on || null; });
X.INSIDE = X.INSIDE || [];

// ---------------- cast (agent A's people; the same ones when shots_a.js made them) ----------------
await AP.loadCast(THREE, P3, ['traveller', 'traveller08', 'crew', 'crew2', 'clerk', 'investigator:*', 'lawyer:0', 'manager', 'passenger:*', 'friend', 'stranger']);
const mk = (role, o) => X.addCast(AP.person(THREE, X.makeSticky, P3, role, o));
const HERO = PA.HERO || mk('traveller'), OLD = mk('traveller08'), CREW = PA.CREW && !Array.isArray(PA.CREW) ? PA.CREW : mk('crew'), CLERK = PA.CLERK || mk('clerk'), INV = [0, 1, 2].map(i => mk('investigator', { i }));
const LAW = mk('lawyer', { i: 0 }), BOSS = mk('manager', { paint: AP.suit('#9a1f2a', '#ffd23a'), tag: 'mgr' }), PAXB = [0, 1, 2, 3, 4].map(i => mk('passenger', { i, tag: 'b' })), FR = PA.FRIEND || mk('friend'), JUDGE = PAXB[4];

// ---------------- sets ----------------
const OFF = X.addSet('b_office', AB.auditOffice(THREE)), BRD = X.addSet('b_board', AB.boardroomSky(THREE)), TER = X.addSet('b_terminal', AB.terminal2008(THREE)), BUF = X.addSet('b_buffet', AB.buffet(THREE)), COURT = X.addSet('b_court', PB.courtroom(THREE)), PRV = X.addSet('b_private', AB.privateRoom(THREE)), SKYW = X.addSet('b_sky', AB.skyway(THREE));
const CAB = SA.cabin || X.addSet('b_cabin', AP.cabin(THREE)), CABN = NA.cabin || 'b_cabin';
const W_ = (g) => (x, y, z) => wp(g, V(x, y, z)), OW = W_(OFF), BW = W_(BRD), TW = W_(TER), FW = W_(BUF), CW = W_(COURT), RW = W_(PRV), KW = W_(CAB), SW = W_(SKYW);
COURT.traverse((m) => { const tx = m.isMesh && m.material && m.material.map; if (tx && tx.image && tx.image.width === 400 && tx.image.height === 400) { m.material = m.material.clone(); m.material.alphaTest = 0.5; } });   // the round seals: cut the black corners off
const OM = OFF.userData.marks, TM = TER.userData.marks, SEAT = CAB.userData.seats;

// ---------------- props ----------------
const CALC = P_(AB.calculator(THREE, { edge: 0.52 })), CON = P_(AB.contract(THREE, { w: 1.0 })), ERA = P_(AB.eraser(THREE)), PAGE = P_(AB.finePage(THREE)), MAG = P_(AB.magnifier(THREE)), SHEETS = [...Array(10)].map((_, i) => P_(AB.sheet(THREE, i)));
const BAG = P_(AB.leatherBag(THREE)), BELT = P_(AB.belt(THREE, { w: 0.6, h: 0.2, d: 0.36 })), BELTB = P_(AB.belt(THREE, { w: 0.62, h: 0.075, d: 0.4 })), TAGQ = P_(AB.tagCard(THREE, '?', { w: 0.44 })), TAGB = P_(AB.tagCard(THREE, 'BAG', { w: 0.44 })), FLUTE = P_(AP.champagne(THREE)), FLUTE2 = P_(AP.champagne(THREE)), TRAY = P_(AP.tray(THREE));
const TKT = [0, 1, 2, 3, 4].map(() => P_(AP.goldTicket(THREE, { w: 0.4 }))), ENV = P_(AB.envelope(THREE)), LET = P_(AB.letter(THREE)), SCI = P_(AB.scissors(THREE)), PLANE = P_(AP.airliner(THREE)), PLANEB = P_(AP.airliner(THREE, { big: 8 }));
const PLATE = P_(AB.plateTower(THREE)), DRUM = P_(AB.drumstick(THREE)), SCR = P_(AB.scroll(THREE)), GAV = P_(PB.gavel(THREE)), BLOCK = P_(PB.block(THREE)), GLOBE = P_(AB.deskGlobe(THREE, { R: 0.2 }));
let letIn = false; X.INSIDE.push(() => (letIn && LET.visible && ENV.visible ? [{ item: LET, container: ENV }] : []));

// =====================================================================================================================
// [6] "Then somebody at the airline does the maths. He's costing them a million dollars a year."
const T6 = TB(6), T7 = TB(7), Tair = wt(6, 'airline', 0.27), Tmaths = wt(6, 'maths', 0.43), THes = wt(6, "He's", 0.5), Tcost = wt(6, 'costing', 0.54), Tmil = wt(6, 'million', 0.7), Tdol = wt(6, 'dollars', 0.79), Tyear = wt(6, 'year', 0.92);
const CALCP = OW(0.1, 0.76, -0.04), ISEAT = OW(0, 0, -0.8);
{ const t0 = T6, t1 = THes - 0.05;
  shot(t0, 'in', camT(t0, (t) => { const q = clamp((t - t0 + 0.1) / (t1 - t0 + 0.2)), k = 0.35 * q + 0.65 * smooth(t0 - 0.2, Tmaths + 0.1, t); return { p: OW(lerp(-0.35, 0.62, k), lerp(0.62, 1.62, k), lerp(2.25, 1.25, k)), l: OW(lerp(-0.02, 0.03, k), lerp(0.42, 1.24, k), lerp(0.4, -0.55, k)), fov: 42 }; }, 'ms'),
    (u, t) => { const q = clamp((t - t0) / (Tmaths - t0)); Y_(CALC, CALCP, 0, 0.0, 0); CALC.userData.set({ k: 0.72 + 0.28 * q, scroll: Math.min(t, Tmaths) * 1.1 });
      const stop = t > Tmaths, tap = (ph) => (stop ? 0.02 : 0.035 * Math.max(0, Math.sin((t - t0) * 15 + ph))), key = (x, ph) => CALCP.clone().add(V(x + (stop ? 0 : 0.03 * Math.sin((t - t0) * 6.1 + ph)), 0.11 + tap(ph), 0.03)).add(V(0, 0.02, -0.26).multiplyScalar(smooth(Tmaths - 0.05, Tmaths + 0.25, t))), back = smooth(Tmaths - 0.05, Tmaths + 0.25, t);
      sit(INV[0], ISEAT, 0, [[0, 'focus'], [Tmaths - 0.05, 'shock']], t, { seat: 0.52, on: OFF, look: lerp(0.4, 0.85, back), nod: lerp(0.12, 0, back), lean: lerp(0.1, -0.04, back), hl: key(-0.05, 0), hr: key(0.09, Math.PI) }); },
    O({ place: 'b_office', xf: true, focusOn: INV[0], dofSeq: [[t0, 'ws'], [Tair, 'ms']] })); }
// B6b: the bar
const barK = (t) => (t < Tcost ? 0.05 * ease(THes - 0.1, Tcost, t) : 0.05 + 0.5 * smooth(Tcost, Tmil + 0.12, t) + 0.45 * Math.pow(clamp((t - Tmil - 0.05) / (Tdol + 0.12 - Tmil - 0.05)), 1.6));
let Tbang = Tdol; for (let q = Tcost; q < T7; q += 1 / 60) if (OM.bar.y + lerp(0.1, 3.1, barK(q)) >= OM.ceil) { Tbang = q; break; }
{ const t0 = THes - 0.05, t1 = T7, HX = OM.chart.x;
  shot(t0, 'in', camT(t0, (t) => { const k = clamp((t - t0 + 0.1) / (t1 - t0 + 0.2)), b = 0.3 * k + 0.7 * smooth(Tcost + 0.1, Tbang + 0.25, t); return { p: OW(HX + lerp(0.75, -0.55, k), lerp(1.35, 1.2, b), lerp(1.85, 1.0, k)), l: OW(HX + lerp(0.02, 0, k), lerp(1.42, 1.78, b) + 0.1 * k, -1.95), fov: 46 }; }, 'fs'),
    (u, t) => { const top = OFF.userData.bar(barK(t), t - Tbang), y = OM.bar.y + lerp(0.1, 3.1, barK(t)), up = -0.55 * clamp((y - 1.4) / 1.6), g = smooth(Tmil - 0.1, Tmil + 0.2, t); void top;
      const A = OW(HX - 0.52, 0, -1.72), B = OW(HX + 0.52, 0, -1.74); stand(INV[1], A, 0.45, [[0, 'worried'], [Tmil - 0.1, 'shock']], t, { look: 0.45, nod: up, turn: 0.25, hl: A.clone().add(V(lerp(-0.2, -0.02, g), lerp(0.95, 1.36, g), 0.26)), hr: A.clone().add(V(lerp(0.2, 0.16, g), lerp(0.95, 1.34, g), 0.24)) });
      stand(INV[2], B, -0.45, [[0, 'surprised'], [Tmil, 'shock']], t, { look: 0.45, nod: up * 0.9, turn: -0.25, hl: B.clone().add(V(-0.2, lerp(1.0, 1.3, g), 0.3)), hr: B.clone().add(V(lerp(0.22, 0.2, g), lerp(0.95, 1.85, g), 0.1)) }); },
    O({ place: 'b_office', focusOn: INV[1], dofType: 'fs' }));
  fx(Tbang, 'impact', () => OW(OM.chart.x, OM.ceil - 0.05, -1.85), 0.7); fx(Tbang + 0.06, 'dust', () => OW(OM.chart.x, OM.ceil - 0.15, -1.8), 0.6); }

// [7] "But they sold him forever. So how do you take forever back?"
const TSo7 = wt(7, 'So', 0.45), Tforever = wt(7, 'forever', 0.24), Ttake = wt(7, 'take', 0.67), Tfor2 = wt(7, 'forever', 0.73, 2), Tback = wt(7, 'back', 0.89), T8 = TB(8);
const CONP = BW(0, 1.02, -0.02), CRX = -0.95, onCon = (u, v, h = 0) => CONP.clone().add(V(u, v, h).applyAxisAngle(V(1, 0, 0), CRX));
const BP = [BW(-0.52, 0, -0.74), BW(0.02, 0, -0.86), BW(0.55, 0, -0.76)];
{ const t0 = T7, t1 = TSo7 - 0.03;
  shot(t0, 'in', camT(t0, (t) => arcC(BW, t, t0 - 0.1, t1 + 0.1, [0.03, 1.24, -0.3], [0.26, 1.78, 2.98], 0.4, 0.16), 'fs'),
    (u, t) => { Y_(CON, CONP, CRX, 0, 0); const k = smooth(Tforever - 0.1, Tforever + 0.25, t);
      stand(INV[0], BP[0], 0.22, [[0, 'focus'], [Tforever, 'worried']], t, { look: lerp(0.15, 0.5, k), nod: lerp(0.35, 0.05, k), turn: 0.3 * k, hl: onCon(-0.46, 0.335, 0.03), hr: onCon(-0.28, 0.345, 0.03) });
      stand(INV[1], BP[1], 0, [[0, 'focus'], [Tforever, 'surprised']], t, { look: lerp(0.15, 0.6, k), nod: lerp(0.35, 0.0, k), hl: BP[1].clone().add(V(-0.05, 1.32, 0.24)), hr: BP[1].clone().add(V(0.14, 1.08, 0.24)) });
      stand(INV[2], BP[2], -0.22, [[0, 'sceptical'], [Tforever, 'worried']], t, { look: lerp(0.15, 0.5, k), nod: lerp(0.35, 0.05, k), turn: -0.3 * k, hl: onCon(0.28, 0.345, 0.03), hr: onCon(0.46, 0.335, 0.03) }); },
    O({ place: 'b_board', xf: true, focusOn: INV[1], dofType: 'fs' })); }
// B7b: the eraser
const crumbs = [...Array(9)].map((_, i) => P_(new THREE.Mesh(new THREE.SphereGeometry(0.008 + (i % 3) * 0.003, 8, 6), new THREE.MeshStandardMaterial({ color: '#ff8ab8', roughness: 0.9 }))));
{ const t0 = TSo7 - 0.03, t1 = T8, stop = Tfor2 + 0.12;
  shot(t0, 'in', camT(t0, (t) => arcC(BW, t, t0 - 0.1, t1 + 0.1, [0.0, 1.2, -0.3], [-0.4, 1.86, 2.0], -0.34, 0.14), 'ms'),
    (u, t) => { Y_(CON, CONP, CRX, 0, 0); const on = 1 - smooth(stop, stop + 0.2, t), w = 0.15 * Math.sin((Math.min(t, stop) - t0) * 17), e = onCon(0.04 + w, 0.05 + 0.02 * Math.sin((Math.min(t, stop) - t0) * 5) - 0.0, lerp(0.16, 0.045, on)); Y_(ERA, e, CRX, 0, 0.12 * Math.sin((Math.min(t, stop) - t0) * 17));
      crumbs.forEach((c, i) => { const born = t0 + 0.12 + i * 0.16; c.visible = t > born; const q = clamp((t - born) / 0.25), s = i % 2 ? 1 : -1; c.position.copy(onCon(0.04 + s * (0.17 + 0.05 * (i % 4)) * (0.6 + 0.4 * q), -0.06 - 0.035 * (i % 3), 0.012 + 0.06 * Math.sin(Math.PI * q))); });
      const k = smooth(stop, stop + 0.25, t), C = BW(-0.04, 0, -0.62);
      stand(INV[0], C, -0.05, [[0, 'grit'], [stop, 'worried'], [Tback, 'sad']], t, { look: lerp(0.2, 0.85, k), nod: lerp(0.25, 0, k), hl: onCon(-0.36, 0.3, 0.03), hr: e.clone().add(V(0, 0.045, -0.02)) });
      stand(INV[1], BW(-0.72, 0, -1.35), 0.35, [[0, 'worried'], [Ttake, 'sceptical']], t, { look: 0.25, nod: 0.12 }); stand(INV[2], BW(0.66, 0, -1.4), -0.35, [[0, 'worried']], t, { look: 0.25, nod: 0.12, hl: BW(0.6, 1.36, -1.16) }); },
    O({ place: 'b_board', focusOn: INV[0], dofType: 'ms' })); }

// [8] "You see, the contract had one way out. Fraud. So the airline digs through his bookings, and says he's been saving the seat next to him for people who don't exist."
const Tone = wt(8, 'one', 0.17), Tway = wt(8, 'way', 0.2), Tout = wt(8, 'out', 0.22), Tfraud = wt(8, 'Fraud', 0.26), TSo8 = wt(8, 'So', 0.36), Tdigs = wt(8, 'digs', 0.45), Tbook = wt(8, 'bookings', 0.52), Tbeen = wt(8, 'been', 0.65), Tsave = wt(8, 'saving', 0.68), Tseat = wt(8, 'seat', 0.74), Tfor8 = wt(8, 'for', 0.84), Tpeople = wt(8, 'people', 0.86), Tdont = wt(8, "don't", 0.91), T9 = TB(9);
// the page lies on the desk with its top toward +z, so he (behind the desk) and a camera over his shoulder both read it
const FLATQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0))), PGP = OW(0.0, 0.79, -0.08);
const onPage = (u, v, h = 0) => PGP.clone().add(V((u - 0.5) * AB.PAGE.w, (v - 0.5) * AB.PAGE.h, h).applyQuaternion(FLATQ));
const lensUV = (t) => { const k = smooth(T8 - 0.3, Tout + 0.05, t); return { u: AB.FRAUD_U + 0.035 * Math.sin((t - T8) * 3.2) * (1 - smooth(Tway, Tout, t)), v: lerp(0.66, AB.FRAUD_V, k) }; };
const layPage = (t, h) => { const q = lensUV(t), lit = t >= Tfraud - 0.02; PAGE.visible = true; PAGE.position.copy(PGP); PAGE.quaternion.copy(FLATQ); PAGE.userData.set({ hl: lit ? 1 : 0 }); MAG.visible = true; MAG.position.copy(onPage(q.u, q.v, h)); MAG.quaternion.copy(FLATQ); MAG.userData.set({ u: q.u, v: q.v, lit: lit ? 1 : 0 }); return MAG.position.clone().add(MAG.userData.grip.clone().applyQuaternion(FLATQ)); };
{ const t0 = T8, t1 = Tone - 0.1;
  shot(t0, 'in', camT(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [0.1, 1.2, -0.42], [-0.2, 1.7, 1.46], 0.34, 0.2), 'ms'),
    (u, t) => { OFF.userData.bar(0, -1); const g = layPage(t, 0.1); g.y += 0.015; sit(INV[0], ISEAT, 0, [[0, 'focus'], [t0 + 0.7, 'sceptical']], t, { seat: 0.52, on: OFF, look: 0.5, nod: 0.1, lean: 0.08, hl: g, hr: onPage(0.1, 0.2, 0.03) });
      },
    O({ place: 'b_office', xf: true, focusOn: INV[0], dofType: 'ms' })); }
{ const t0 = Tone - 0.1, t1 = TSo8 - 0.03;
  shot(t0, 'in', camT(t0, (t) => { const k = clamp((t - t0 + 0.1) / (t1 - t0 + 0.2)), z = smooth(Tfraud - 0.12, Tfraud + 0.3, t), v = lensUV(t).v, tz = PGP.z - OFF.position.z + (v - 0.5) * AB.PAGE.h; return { p: OW(lerp(-0.16, 0.12, k), lerp(1.68, 1.46, 0.3 * k + 0.7 * z), lerp(tz - 0.52, tz - 0.42, k)), l: OW(0.0, 0.79, tz - 0.0 - 0.02), fov: 42, dof: 0 }; }, 'insert'),
    (u, t) => { const g = layPage(t, 0.05); sit(INV[0], ISEAT.clone().add(V(0.34, 0, -0.05)), 0, 'focus', t, { seat: 0.52, on: OFF, look: 0, nod: 0.2, hl: g.add(V(0, 0.03, 0)), lean: 0.02 }); INV[0].root.visible = true; },
    O({ place: 'b_office', focusOn: null, dofType: 'ws' }));
  fx(Tfraud, 'sparkle', () => onPage(0.72, AB.FRAUD_V + 0.06, 0.1), 0.35); }
// B8c: digging in the drawer: paper everywhere
const DR = OM.drawer;
{ const t0 = TSo8 - 0.03, t1 = Tbook - 0.08;
  shot(t0, 'in', camT(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [DR.x + 0.22, 1.42, -1.36], [DR.x - 0.75, 1.62, 0.62], 0.36, 0.2, { dl: [0, 0.03, 0] }), 'ms'),
    (u, t) => { OFF.userData.bar(0, -1); OFF.userData.drawer(ease(t0 - 0.3, t0 + 0.12, t)); const p = OW(DR.x + 0.56, 0, -1.32), yaw = -1.05, f = (t - t0) * 9.5, dig = (ph) => OW(DR.x + 0.14 + 0.07 * Math.cos(ph), 1.38 + 0.16 * Math.max(0, Math.sin(f + ph)), -1.4 - 0.07 * Math.cos(ph));
      stand(INV[1], p, yaw, [[0, 'grit'], [Tdigs + 0.2, 'grin']], t, { look: 0.6, nod: 0.1, hl: dig(0), hr: dig(Math.PI) });
      SHEETS.forEach((s, i) => { const born = t0 - 0.35 + i * 0.19, q = t - born; s.visible = q > 0 && q < 1.5; if (!s.visible) return; const a = [-0.55, -0.12, -0.9, -0.3, -0.7, -0.05, -0.45, -0.8, -0.2, -0.6][i]; Y_(s, OW(DR.x + 0.05 + a * q, 1.35 + (2.3 + 0.25 * (i % 3)) * q - 2.1 * q * q, -1.6 + (0.25 + 0.2 * (i % 4)) * q), 0.5 + 3.5 * q * (i % 2 ? 1 : -1), 0.6 * a + 2 * q, 1.8 * q * (i % 3 - 1)); s.scale.setScalar(0.85); }); },
    O({ place: 'b_office', focusOn: INV[1], dofType: 'ms' })); }
// B8d: the pinboard
{ const t0 = Tbook - 0.08, t1 = Tbeen - 0.06, hub = OM.hub;
  shot(t0, 'in', camT(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [hub.x + 0.2, 1.5, -2.2], [hub.x + 0.42, 1.58, -0.12], -0.36, 0.2, { fov: 46 }), 'fs'),
    (u, t) => { const k = clamp((t - t0 + 0.25) / (t1 - 0.45 - t0)); OFF.userData.pins(k); OFF.userData.bar(0, -1); const p = OW(hub.x + 0.5, 0, -2.0), jab = smooth(t1 - 0.62, t1 - 0.4, t), hd = hub.clone().add(OFF.position).add(V(0.15, 0.02 + 0.12 * (1 - jab), lerp(0.22, 0.06, jab)));
      stand(INV[2], p, -0.75, [[0, 'focus'], [t0 + 0.3, 'grin']], t, { look: 0.75, hl: hd, hr: p.clone().add(V(0.16, 1.02, 0.2)) }); },
    O({ place: 'b_office', focusOn: INV[2], dofType: 'fs' })); }

// ---- the cabin: he has the window seat 0a, the aisle seat 0b is EMPTY and belted; the crew stand in the aisle
const SWV = -0.38, held = (c, side, dy = -0.15) => c.handWorld(side).clone().add(V(0, dy, 0));
const cabin0 = (t, sky) => { CAB.userData.reset(); CAB.userData.set({ sky, scroll: t * 2.2, side: false }); };
const seatA = SEAT['0a'], seatB = SEAT['0b'];
const onSeat = (ch, x, y, z) => { const w = ch.getWorldPosition(V(0, 0, 0)), yaw = (ch.userData.yaw0 || 0) + (ch.userData.swivel || 0); return w.add(V(x, y, z).applyAxisAngle(V(0, 1, 0), yaw)); }, seatYaw = (ch) => (ch.userData.yaw0 || 0) + (ch.userData.swivel || 0);
const onChair = (o, ch, x, y, z, rx = 0, dy = 0) => Y_(o, onSeat(ch, x, y, z), rx, seatYaw(ch) + dy, 0);
const inChair = (c, ch, t, ex, o = {}) => { const w = onSeat(ch, 0, 0, 0.17), yaw = seatYaw(ch); reachTo(c, yaw, o, (a) => AP.seated(cam, c, ch, t, { expr: ex, look3d: o.look ?? 0.6, turn: o.turn || 0, nod: o.nod || 0, hl: a.hl ? loc(w, yaw, a.hl) : fz([-0.3, 0.72, 0.2]), hr: a.hr ? loc(w, yaw, a.hr) : fz([0.32, 0.72, 0.2]) })); };
const heroIn = (t, ex, o = {}) => inChair(HERO, seatA, t, ex, o);
{ const t0 = Tbeen - 0.06, t1 = Tfor8 - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(KW, t, t0 - 0.1, t1 + 0.1, [0.1, 0.96, -1.3], [2.55, 1.5, 0.62], 0.36, 0.16, { fov: 46 }), 'fs'),
    (u, t) => { cabin0(t, 0); seatA.userData.set({ swivel: SWV }); seatB.userData.set({ swivel: SWV }); onChair(BELT, seatB, 0, 0.47, 0.08); const k = smooth(Tseat - 0.2, Tseat + 0.12, t), f = onSeat(seatA, -0.3, 1.12 + 0.05 * k, 0.5);
      heroIn(t, [[0, 'happy'], [Tseat, 'grin']], { look: lerp(0.6, 0.35, k), turn: 0.35 * k, hl: onSeat(seatA, lerp(-0.34, -0.56, k), lerp(0.8, 1.02, k) + 0.03 * Math.sin((t - t0) * 8) * k, 0.3), hr: onSeat(seatA, 0.24, 1.1, 0.42) }); void f; Y_(FLUTE, held(HERO, 'r'), 0, 0, 0); },
    O({ place: CABN, xf: true, focusOn: HERO, dofType: 'fs' })); }
const TAGP = (y = 1.24) => [0, y, 0.0];
{ const t0 = Tfor8 - 0.05, t1 = T9;
  shot(t0, 'in', camT(t0, (t) => arcC(KW, t, t0 - 0.1, t1 + 0.1, [0.12, 1.1, -0.42], [3.2, 1.5, 0.35], -0.38, 0.18, { fov: 43 }), 'ms'),
    (u, t) => { cabin0(t, 0); seatA.userData.set({ swivel: SWV }); seatB.userData.set({ swivel: SWV }); onChair(BELT, seatB, 0, 0.47, 0.08); const q = pop(Tpeople, t, 0.16); onChair(TAGQ, seatB, ...TAGP(), -0.12); TAGQ.scale.setScalar(Math.max(0.001, q)); TAGQ.visible = q > 0.01;
      const k = smooth(t0 - 0.1, Tpeople, t), cp = KW(0.5, 0, 0.08), g = KW(lerp(0.95, 0.88, k), lerp(1.26, 1.16, k), lerp(-0.2, -0.36, k));
      stand(CREW, cp, Math.PI / 2 + 0.25, [[0, 'happy'], [Tdont, 'sceptical']], t, { look: 0.6, turn: 0.28 * smooth(Tpeople, Tdont, t), nod: 0.05, hl: KW(0.78, 1.05, 0.3), hr: g }); Y_(FLUTE, held(CREW, 'r'), 0, 0, 0); heroIn(t, [[0, 'grin'], [Tdont, 'smug']], { look: 0.7 }); },
    O({ place: CABN, focusOn: CREW, dofType: 'fs' })); }

// [9] "One passenger's first name was Bag."
const Tbag = wt(9, 'Bag', 0.8), Tfirst = wt(9, 'first', 0.45), T10 = TB(10) + 0.22;   // the bag shot holds a beat past its word
{ const t0 = T9, t1 = T10;
  shot(t0, 'in', camT(t0, (t) => { const b = arcC(KW, t, t0 - 0.1, t1 + 0.1, [0.1, 0.9, -1.2], [2.45, 1.36, 0.5], 0.44, 0.1, { fov: 45 }); const z = smooth(Tfirst - 0.15, Tbag, t), B = KW(0.1, 0.8, -0.86); b.p.add(B.clone().sub(b.l).multiplyScalar(z)); b.l.lerp(B, z); b.p.lerp(b.l, 0.26 * z + 0.05 * clamp((t - Tbag) / 0.6)); return b; }, 'ms'),
    (u, t) => { cabin0(t, 0); seatA.userData.set({ swivel: SWV }); seatB.userData.set({ swivel: SWV }); const hop = 0.02 * Math.sin((t - t0) * 7) ** 2; onChair(BAG, seatB, 0, 0.47 + hop * 0, 0.06); BAG.scale.set(1.14 + hop, 1.14 - hop, 1.14 + hop); BAG.rotation.z = 0.03 * Math.sin((t - t0) * 3.1); onChair(BELTB, seatB, 0, 0.47, 0.06);
      const r = clamp((t - (Tbag - 0.24)) / 0.26), a = Math.PI * r, back = r > 0.5, tg = back ? TAGB : TAGQ, s = 1 + 0.18 * pop(Tbag, t) * (t > Tbag - 0.05 ? 1 : 0); onChair(tg, seatB, ...TAGP(), -0.12, back ? a - Math.PI : a); tg.scale.setScalar(s); (back ? TAGQ : TAGB).visible = false;
      heroIn(t, [[0, 'smug'], [Tbag, 'laugh']], { look: 0.8, hl: onSeat(seatA, -0.52, 1.0 + 0.03 * Math.sin((t - t0) * 7), 0.28), hr: onSeat(seatA, 0.24, 1.1, 0.42) }); Y_(FLUTE, held(HERO, 'r'), 0, 0, 0); },
    O({ place: CABN, focusOn: HERO, dofType: 'fs' }));
  fx(Tbag + 0.02, 'sparkle', () => onSeat(seatB, 0.26, 1.42, 0.1), 0.4); }

// [10] "So one day he turns up to fly, and they hand him a letter." clerk: "Sorry, sir. Your ticket's been cancelled."
X.LABELAT = { ...(X.LABELAT || {}), 10: T10 + 0.1 };   // the 2008 chip waits for the airport
const Tand10 = wt(10, 'and', 0.3), Thand = wt(10, 'hand', 0.37), Tletter = wt(10, 'letter', 0.48), Tsorry = wt(10, 'Sorry', 0.58), Tticket = wt(10, "ticket's", 0.76), Tcan = wt(10, 'cancelled', 0.87), T11 = TB(11);
X.LABELEND = { ...(X.LABELEND || {}), 10: Tand10 - 0.02 };
CLERK.setTalk && CLERK.setTalk((await import('../../prototypes/ricks-look/sticky.js')).wordsTrack(X.TL.beats.flatMap(b => b.words), 'clerk'));
const CLP = TW(-0.42, 0, TM.deskZ - 0.72), PXP = TW(0.12, 0, TM.deskZ + 0.72);
const parked = (z = -13) => { Y_(PLANE, TW(-17.2, -0.1, z), 0, 0, 0); };
{ const t0 = T10, t1 = Tand10 - 0.02, f0 = t0 + 0.25, f1 = f0 + 0.55;
  const A = (t) => { const k = clamp((t - t0) / 1.2); return { p: TW(lerp(3.2, 1.6, k), lerp(5.2, 4.6, k), lerp(-37, -34.5, k)), l: TW(lerp(-1.6, -1.2, k), 4.4, -6), fov: 44, dof: 0 }; };
  const B = (t) => { const k = clamp((t - f1 + 0.3) / (t1 - f1 + 0.5)); return { p: TW(lerp(0.75, 0.42, k), lerp(1.66, 1.62, k), lerp(1.55, 1.95, k)), l: TW(lerp(0.1, 0.1, k), 1.46, lerp(5.2, TM.deskZ + 0.9, k)), fov: 42, dof: X.CAM.DOFPX.ms }; };
  const PATH = FLY.flightPath({ holds: [A, B], flights: [{ t0: f0, t1: f1, lift: 0.6, shape: 'arc' }] }); PATH.report && PATH.report();
  shot(t0, 'in', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'ms'; return f; })(),
    (u, t) => { parked(); const a = TW(0.25, 0, TM.deskZ + 2.1); P0(OLD); OLD.walkTo(cam, a, PXP, clamp((t - t0 - 0.2) / (Tand10 - 0.35 - t0 - 0.2)), 0.0001, 0.9999, Math.PI, 'idle', [[0, 'happy'], [t0 + 1, 'grin']], t, { k2cam: 0, look3d: 0.5 });
      stand(CLERK, CLP, 0.35, 'neutral', t, { look: 0, turn: 0.2, hr: TW(-0.15, 1.08, TM.deskZ - 0.3) }); },
    O({ place: 'b_terminal', xf: true, fly: PATH, focusOn: OLD, dofType: 'ms' })); }
// B10b: the envelope, the letter, the face
{ const t0 = Tand10 - 0.02, t1 = Tsorry - 0.1, Tg = Thand + 0.12;
  shot(t0, 'in', camT(t0, (t) => arcC(TW, t, t0 - 0.1, t1 + 0.1, [0.08, 1.33, TM.deskZ + 0.7], [0.56, 1.56, TM.deskZ - 1.0], -0.34, 0.24), 'ms'),
    (u, t) => { const k = smooth(t0 - 0.1, Tg, t), up = smooth(Tg, Tg + 0.25, t), c0 = TW(-0.32, 1.12, TM.deskZ - 0.25), h0 = TW(0.19, 1.14, TM.deskZ + 0.4), e = c0.clone().lerp(h0, k).add(V(0, 0.03 * up, 0.02 * up)), op = smooth(Tg + 0.05, Tg + 0.28, t), out = smooth(Tletter - 0.25, Tletter + 0.02, t);
      Y_(ENV, e, 0.25, Math.PI, 0); ENV.userData.set({ open: op }); letIn = false; LET.visible = out > 0.01; Y_(LET, e.clone().add(V(0, 0.02 + 0.13 * out, 0.012 - 0.12 * out)), -0.2, Math.PI, 0); LET.visible = out > 0.03;
      const drop = smooth(Tletter, Tletter + 0.25, t); stand(OLD, PXP, Math.PI, [[0, 'grin'], [Tletter - 0.12, 'surprised'], [Tletter + 0.2, 'shock']], t, { look: lerp(0.65, 0.25, op) + 0.3 * drop, nod: 0.22 * op * (1 - 0.6 * drop), hl: k > 0.6 ? e.clone().add(V(0.15, 0, 0)) : TW(0.42, 1.08, TM.deskZ + 0.3), hr: k > 0.75 || out > 0 ? e.clone().add(V(-0.15, 0.0 + 0.12 * out, 0)) : TW(-0.06, 1.08, TM.deskZ + 0.34) });
      const cb = smooth(Tg, Tg + 0.3, t); stand(CLERK, CLP, 0.45, 'kind', t, { look: 0, hr: c0.clone().lerp(h0, k * (1 - cb)).add(V(-0.13, 0, -0.04)) }); },
    O({ place: 'b_terminal', focusOn: OLD, dofType: 'ms' })); }
// B10c: the clerk speaks, face to the lens, and cuts the golden ticket on 'cancelled'
{ const t0 = Tsorry - 0.1, t1 = T11, C2 = TW(-0.3, 0, TM.deskZ - 0.72), Tcut = Tcan + 0.1;
  shot(t0, 'in', camT(t0, (t) => { const b = arcC(TW, t, t0 - 0.1, t1 + 0.1, [-0.27, 1.39, TM.deskZ - 0.6], [-0.05, 1.6, TM.deskZ + 1.4], 0.3, 0.14); return b; }, 'ms'),
    (u, t) => { parked(-24); PLANE.position.x += 9; const lift = smooth(Tticket - 0.35, Tticket + 0.1, t), T_ = TKT[0], tp = C2.clone().add(V(lerp(0.1, 0.07, lift), lerp(1.315, 1.335, lift), 0.36)); T_.userData.cut(clamp((t - Tcut) / 0.5)); Y_(T_, tp, -0.08, 0.12, 0); T_.scale.setScalar(0.84);
      const op = t < Tcut - 0.28 ? smooth(Tticket, Tticket + 0.3, t) : 1 - smooth(Tcut - 0.12, Tcut, t); SCI.userData.set({ open: op }); const sp = tp.clone().add(V(0.005, lerp(-0.24, -0.2, smooth(Tticket + 0.1, Tcut - 0.25, t)) - 0.02, 0.025)); Y_(SCI, sp, 0, 0.0, Math.PI / 2); SCI.visible = t > Tticket - 0.3; SCI.updateMatrixWorld(true); const gr = SCI.localToWorld(SCI.userData.grips[0].clone().add(SCI.userData.grips[1]).multiplyScalar(0.5));
      stand(CLERK, C2, 0.12, [[0, 'kind'], [Tsorry + 0.5, 'worried'], [Tcan + 0.3, 'kind']], t, { look: 0.95, hl: tp.clone().add(V(-0.155, -0.05, -0.015)), hr: SCI.visible ? gr : tp.clone().add(V(0.155, -0.05, -0.015)) });
      },
    O({ place: 'b_terminal', focusOn: CLERK, dofType: 'ms' }));
  fx(Tcut, 'impact', () => TKT[0].position.clone().add(V(0, 0.02, 0.06)), 0.35); }

// [11] "It's like an all you can eat buffet throwing you out, for eating all you can."
const Tbuf = wt(11, 'buffet', 0.36), Tthrow = wt(11, 'throwing', 0.45), Tout11 = wt(11, 'out', 0.6), Teat2 = wt(11, 'eating', 0.72), T12 = TB(12), EAT = PAXB[1];
{ const t0 = T11, t1 = Tthrow - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(FW, t, t0 - 0.1, t1 + 0.1, [0.02, 1.55, -4.5], [-0.05, 1.5, -0.5], 0.24, 0.2, { fov: 46 }), 'fs'),
    (u, t) => { BUF.userData.door(0); BUF.userData.wallSign(true); const p = FW(-0.12, 0, -3.2), pl = FW(0.22, 1.1, -2.78); Y_(PLATE, pl, 0, 0.3, 0); PLATE.scale.setScalar(1.12); PLATE.userData.set({ t: t, amp: 1 }); const k = smooth(t0 + 0.1, Tbuf - 0.35, t), top = pl.clone().add(V(0.01, PLATE.userData.top * 1.12 + 0.07, 0)), from = FW(0.5, 1.15, -2.8), d = from.clone().lerp(top, k); d.y += 0.18 * Math.sin(Math.PI * k); Y_(DRUM, d, 0, 0, lerp(-1.6, 1.2, k)); DRUM.scale.setScalar(1.25);
      const rel = smooth(Tbuf - 0.2, Tbuf + 0.1, t); stand(EAT, p, 0.12, [[0, 'focus'], [t0 + 0.4, 'happy'], [Tbuf, 'laugh']], t, { look: 0.75, hr: d.clone().add(V(0.05, -0.05, 0)).lerp(FW(0.36, 1.5, -2.85), rel), hl: pl.clone().add(V(-0.13, -0.04, 0.0)) }); },
    O({ place: 'b_buffet', xf: true, focusOn: EAT, dofType: 'fs' })); }
{ const t0 = Tthrow - 0.05, t1 = T12, a = FW(1.05, 0, -0.75), b = FW(0.78, 0, 1.75), a2 = FW(1.3, 0, -1.35), b2 = FW(1.12, 0, 1.2);
  shot(t0, 'in', camT(t0, (t) => { const k = clamp((t - t0) / (t1 - t0)); return { p: FW(lerp(-0.7, 1.1, k), 1.5, lerp(5.2, 4.25, k)), l: FW(lerp(0.98, 0.9, k), lerp(1.66, 1.6, k), lerp(-0.2, 1.2, k)), fov: 44 }; }, 'fs'),
    (u, t) => { BUF.userData.door(1); BUF.userData.wallSign(false); const w = clamp((t - t0 + 0.15) / (t1 - 0.35 - t0 + 0.15)), pos = (A, B) => A.clone().lerp(B, w), e = pos(a, b), yaw = 0.0, m = pos(a2, b2);
      const pl = e.clone().add(V(-0.21, 1.05, 0.43)); Y_(PLATE, pl, 0, 0.3, 0); PLATE.scale.setScalar(1.0); PLATE.userData.set({ t: t, amp: 1.7 });
      const bite = 0.5 + 0.5 * Math.sin((t - Tout11) * 7), dr = e.clone().add(V(0.2 - 0.05 * bite, 1.52 - 0.1 * (1 - bite), 0.32)); Y_(DRUM, dr, 0.2, 0, 0.9); DRUM.scale.setScalar(1.25);
      P0(EAT); EAT.walkTo(cam, a, b, w, 0.0001, 0.9999, yaw, 'idle', [[0, 'surprised'], [Tout11 + 0.2, 'happy'], [Teat2, 'grin']], t, { k2cam: 0, look3d: 0.55, hl: loc(e, yaw, pl.clone().add(V(-0.13, -0.03, -0.06))), hr: loc(e, yaw, dr.clone().add(V(0.02, -0.09, 0))) });
      P0(BOSS); BOSS.walkTo(cam, a2, b2, w, 0.0001, 0.9999, -0.15, 'idle', [[0, 'angry'], [Tout11, 'grit'], [Teat2, 'angry']], t, { k2cam: 0, look3d: 0.5, hl: loc(m, -0.15, e.clone().add(V(0.2, 1.4, -0.1))), hr: loc(m, -0.15, m.clone().add(V(0.5, 1.42 + 0.06 * Math.sin((t - t0) * 9), 0.36))) }); },
    O({ place: 'b_buffet', focusOn: EAT, dofType: 'fs' })); }

// [12] "He says they'd known for years and never minded. He takes them to court, and they settle it in private."
const Tknown = wt(12, 'known', 0.13), Tyears = wt(12, 'years', 0.21), Tand12 = wt(12, 'and', 0.26), Tminded = wt(12, 'minded', 0.38), THe2 = wt(12, 'He', 0.48, 2), Tcourt = wt(12, 'court', 0.66), Tand122 = wt(12, 'and', 0.72, 2), Tsettle = wt(12, 'settle', 0.79), Tpriv = wt(12, 'private', 0.9), T13 = TB(13);
{ const t0 = T12, t1 = Tand12 + 0.02;
  const p = CW(-0.55, 0, 0.95); shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.1, t1 + 0.1, [-0.38, 1.42, 1.1], [-0.75, 1.5, 3.25], 0.48, 0.22), 'fs'),
    (u, t) => { const k = smooth(Tknown - 0.35, Tyears + 0.1, t), top = p.clone().add(V(0.36, 1.86, 0.34)); Y_(SCR, top, 0, -0.1, 0); SCR.userData.set({ k: lerp(0.18, 1, k), t }); SCR.scale.setScalar(0.92);
      stand(OLD, p, 0.1, [[0, 'angry'], [Tknown, 'sceptical'], [Tyears, 'smug']], t, { look: 0.85, hl: p.clone().add(V(lerp(-0.2, 0.08, k), lerp(1.15, 1.36, k), 0.36)), hr: top.clone().add(V(0.02, 0.0, 0.02)) });
      stand(JUDGE, CW(0, 0.4, -3.35), 0, 'sceptical', t, { look: 0.2, hl: CW(-0.3, 1.28, -2.9), hr: CW(0.3, 1.28, -2.9) }); },
    O({ place: 'b_court', xf: true, focusOn: OLD, dofType: 'fs' })); }
{ const t0 = Tand12 + 0.02, t1 = THe2 - 0.05, p = CW(1.35, 0, 1.05);
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.1, t1 + 0.1, [1.3, 1.48, 1.0], [0.55, 1.58, 3.0], -0.34, 0.24), 'ms'),
    (u, t) => { const k = smooth(t0 - 0.1, Tminded - 0.25, t), w = Math.sin((t - t0) * 8) * 0.02; stand(LAW, p, -0.2, [[0, 'surprised'], [t0 + 0.35, 'worried'], [Tminded, 'sad']], t, { look: 0.7, turn: 0.18 * Math.sin((t - t0) * 3.5), hl: p.clone().add(V(lerp(-0.2, -0.02, k) + w, lerp(1.1, 1.47, k), 0.2)), hr: p.clone().add(V(0.3, 1.1, 0.26)) });
      },
    O({ place: 'b_court', focusOn: LAW, dofType: 'ms' })); }
{ const t0 = THe2 - 0.05, t1 = Tand122 - 0.03, A = CW(-0.46, 0, 0.75), B = CW(0.46, 0, 0.75), BZ = COURT.userData.marks.benchZ, BT = COURT.userData.marks.benchTop;
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.1, t1 + 0.1, [0, 1.5, 0.3], [0.08, 1.5, 3.95], 0.2, 0.16, { fov: 42 }), 'fs'),
    (u, t) => { const j = (ph) => 0.05 * Math.sin((t - t0) * 9 + ph); stand(OLD, A, Math.PI / 2 - 0.62, [[0, 'angry']], t, { look: 0.28, hr: CW(-0.1, 1.4 + j(0), 1.02), hl: A.clone().add(V(-0.12, 1.02, 0.25)) }); stand(LAW, B, -Math.PI / 2 + 0.62, [[0, 'angry']], t, { look: 0.28, hl: CW(0.12, 1.28 + j(2), 1.08), hr: B.clone().add(V(0.14, 1.02, 0.25)) });
      const bang = Tcourt + 0.05, raise = smooth(t0 - 0.1, bang - 0.25, t), dn = t < bang - 0.12 ? 0 : t < bang ? smooth(bang - 0.12, bang, t) : 1 - 0.5 * smooth(bang + 0.08, bang + 0.3, t), gp = CW(0.24, BT + 0.08 + 0.5 * raise * (1 - dn), BZ + 0.02); Y_(GAV, gp, 0, 0.5, 0.4 * raise * (1 - dn)); Y_(BLOCK, CW(0.24, BT, BZ + 0.02)); GAV.updateMatrixWorld(true); const grip = GAV.localToWorld(V(-0.18, 0, 0)); stand(JUDGE, CW(0, 0.4, -3.3), 0, [[0, 'angry']], t, { look: 0.6, hr: grip, hl: CW(-0.25, BT + 0.03, BZ) }); },
    O({ place: 'b_court', focusOn: OLD, dofType: 'ws' }));
  fx(Tcourt + 0.05, 'impact', () => CW(0.24, BT + 0.1, BZ + 0.05), 0.35); }
{ const t0 = Tand122 - 0.03, t1 = T13, Tc = Tpriv + 0.12;
  shot(t0, 'in', camT(t0, (t) => { const k = clamp((t - t0) / (t1 - t0)); return { p: RW(lerp(0.75, -0.25, k), 1.55, lerp(4.75, 4.2, k)), l: RW(0, lerp(1.42, 1.4, k), 0), fov: 42 }; }, 'fs'),
    (u, t) => { const cl = smooth(Tc - 0.42, Tc, t); PRV.userData.doors(0.92 * (1 - cl)); const w = clamp((t - t0 + 0.25) / (Tc - 0.45 - t0 + 0.25)); for (const [c, s, ex] of [[OLD, -1, 'angry'], [LAW, 1, 'angry']]) { const a = RW(s * 0.42, 0, 0.35), b = RW(s * 0.46, 0, -1.7); P0(c); c.puppet.head.rotation.y = -s * 0.75; c.walkTo(cam, a, b, w, 0.0001, 0.9999, Math.PI, 'idle', ex, t, { k2cam: 0, look3d: 0 }); if (cl > 0.995) c.root.visible = false; } },
    O({ place: 'b_private', xf: true, focusOn: null, dofType: 'ws' }));
  fx(Tc, 'dust', () => RW(0, 0.12, 0.25), 0.45); }

// [13] "But he wasn't the only one who bought that ticket. And the others still work today."
const Tonly = wt(13, 'only', 0.18), Tbought = wt(13, 'bought', 0.35), Ttkt = wt(13, 'ticket', 0.45), Tand13 = wt(13, 'And', 0.57), Tstill = wt(13, 'still', 0.76), Ttoday = wt(13, 'today', 0.86), T14 = TB(14);
{ const t0 = T13, t1 = Tand13 - 0.05, WHO = [[PAXB[0], '0b', Tonly - 0.15], [FR, '0a', Tonly + 0.2], [PAXB[2], '1b', Tbought - 0.12], [PAXB[3], '1a', Tbought + 0.18], [PAXB[1], '2b', Ttkt - 0.05]];
  shot(t0, 'in', camT(t0, (t) => { const k = clamp((t - t0 + 0.1) / (t1 - t0 + 0.2)); return { p: KW(lerp(2.55, 2.95, k), lerp(1.5, 2.1, k), lerp(-0.25, 1.0, k)), l: KW(lerp(0.0, -0.7, k), lerp(1.16, 1.12, k), lerp(-1.1, -1.42, k)), fov: 45 }; }, 'fs'),
    (u, t) => { cabin0(t, 0.0); WHO.forEach(([c, s, T], i) => { const ch = SEAT[s]; ch.userData.set({ swivel: -0.25 }); const k = smooth(T - 0.22, T + 0.12, t), side = -1, tp = onSeat(ch, side * lerp(0.3, i === 2 ? 0.3 : 0.38, k), lerp(0.72, i === 1 || i === 3 ? 1.36 : i ? 1.26 : 1.2, k) + 0.02 * Math.sin((t - T) * 6) * k, lerp(0.42, 0.4, k)), w = onSeat(ch, 0, 0, 0.17), yaw = seatYaw(ch);
        void w; void yaw; inChair(c, ch, t, [[0, 'happy'], [T - 0.15, 'grin'], [T + 0.5, i % 2 ? 'laugh' : 'grin']], { look: lerp(0.55, 0.85, k), hl: tp.clone().add(V(0, -0.1, 0)) }); const T_ = TKT[i]; T_.userData.cut(0); T_.scale.setScalar(0.8); Y_(T_, tp, -0.1, Math.atan2(cam.position.x - tp.x, cam.position.z - tp.z) * 1.0, side * -0.08); T_.visible = k > 0.02; }); },
    O({ place: CABN, xf: true, focusOn: PAXB[0], dofType: 'fs' }));
  fx(Tonly + 0.02, 'sparkle', () => onSeat(SEAT['0b'], -0.2, 1.52, 0.45), 0.35); fx(Ttkt, 'sparkle', () => onSeat(SEAT['1b'], -0.2, 1.55, 0.45), 0.35); }
// B13b: over the clouds: the airliner sweeps past, a golden ticket held up in every window
const PANES = (PLANEB.userData.windows || []).map((w, i) => { const g = AB.goldPane(THREE, 0.86, 0.47); PLANEB.add(g); g.userData.noCheck = true; g.userData.w = w; return g; });
{ const t0 = Tand13 - 0.05, t1 = T14;
  shot(t0, 'day', camT(t0, (t) => { const k = clamp((t - t0) / (t1 - t0)); return { p: SW(lerp(21, 20, k), lerp(5.6, 4.6, k), lerp(12.5, 11, k)), l: SW(lerp(6.5, 7.5, k), lerp(3.6, 5.2, k), 0), fov: 46 }; }, 'ws'),
    (u, t) => { const k = (t - t0) / (t1 - t0); Y_(PLANEB, SW(lerp(-3, 3.5, k), lerp(-0.6, 1.2, k) + 0.15 * Math.sin(t * 1.7), 0), 0, 0, 0); PLANEB.rotation.set(0.1 + 0.03 * Math.sin(t * 1.3), 0.0, 0.2); PLANEB.userData.gear && PLANEB.userData.gear(false);
      PANES.forEach((g, i) => { const w = g.userData.w, p = w && (w.pos || w.position || w); if (!p || p.x === undefined) { g.visible = false; return; } g.visible = true; const s = Math.sign(p.z) || 1; g.position.set(p.x + 0.05 * Math.sin(t * 7 + i), p.y + 0.05 * Math.sin(t * 6 + i * 1.7), p.z + s * 0.05); g.rotation.set(-s * 0.2, s > 0 ? 0 : Math.PI, 0.12 * Math.sin(t * 5 + i * 2)); }); },
    O({ place: 'b_sky', xf: true, focusOn: null, dofType: 'ws', sunYaw: 1 })); }

// [14] "So would you have bought it? And where would you fly first?"
const Tbought14 = wt(14, 'bought', 0.28), Tand14 = wt(14, 'And', 0.46), Twhere = wt(14, 'where', 0.54), Tyou14 = wt(14, 'you', 0.72, 2), Tfirst14 = wt(14, 'first', 0.9);
const BN = TM.bench.clone().add(TER.position).add(V(0.08, 0, 0.08)), GB = TM.table.clone().add(TER.position);
const bench14 = (t) => { Y_(PLANE, TW(-9.5, -0.1, -20), 0, 0, 0); Y_(BAG, BN.clone().add(V(-0.72, 0.455, -0.06)), 0, 0.15, 0); BAG.scale.setScalar(1); };
{ const t0 = T14, t1 = Tand14 - 0.03;
  shot(t0, 'in', camT(t0, (t) => arcC(TW, t, t0 - 0.1, t1 + 0.1, [TM.bench.x + 0.14, 1.04, TM.bench.z + 0.2], [TM.bench.x - 0.35, 1.28, TM.bench.z + 2.45], 0.34, 0.2), 'ms'),
    (u, t) => { bench14(t); Y_(GLOBE, GB.clone().add(V(0.12, 0, -0.04))); GLOBE.userData.set({ spin: 2.6 + t * 0.25 }); const k = smooth(t0 + 0.1, Tbought14 - 0.05, t), tp = BN.clone().add(V(lerp(0.17, 0.19, k), lerp(0.94, 1.06, k), lerp(0.36, 0.42, k))); TKT[0].userData.cut(0); TKT[0].scale.setScalar(0.85); Y_(TKT[0], tp, -0.12, -0.12, 0.05 * Math.sin(t * 4));
      sit(OLD, BN, 0, [[0, 'neutral'], [t0 + 0.2, 'happy'], [Tbought14, 'grin']], t, { seat: TM.seat, on: TER, look: lerp(0.5, 0.9, k), hr: tp.clone().add(V(0.02, -0.1, -0.02)), hl: BN.clone().add(V(-0.24, 0.62, 0.34)) }); },
    O({ place: 'b_terminal', xf: true, focusOn: OLD, dofType: 'ms' })); }
{ const t0 = Tand14 - 0.03, t1 = DUR + 0.2;
  shot(t0, 'in', camT(t0, (t) => arcC(TW, t, t0 - 0.1, t1 + 0.1, [TM.bench.x + 0.24, 1.0, TM.bench.z + 0.3], [TM.bench.x + 0.55, 1.3, TM.bench.z + 2.65], -0.46, 0.24), 'ms'),
    (u, t) => { bench14(t); const pull = smooth(t0 - 0.05, Twhere + 0.1, t), g = GB.clone().add(V(lerp(0.08, -0.12, pull), 0, lerp(0.0, -0.08, pull))), s0 = t - Twhere, sp = s0 > 0 ? 9 * (1 - Math.exp(-s0 * 1.5)) / 1.5 : 0; Y_(GLOBE, g); GLOBE.userData.set({ spin: 2.6 + t0 * 0.25 + sp });
      const cy = g.clone().add(V(0, GLOBE.userData.cy, 0)), fl = smooth(Twhere + 0.12, Tyou14, t), side = cy.clone().add(V(-0.12, 0.14, 0.09)), hov = cy.clone().add(V(-0.09, 0.27 + 0.025 * Math.sin(t * 5), 0.09)), hd = side.clone().add(V(0.12 * clamp(s0 / 0.12) * (1 - fl), 0, 0)).lerp(hov, fl);
      sit(OLD, BN, 0, [[0, 'happy'], [Twhere, 'grin'], [Tfirst14 - 0.1, 'happy']], t, { seat: TM.seat, on: TER, look: lerp(0.4, 0.85, smooth(Tyou14 - 0.1, Tfirst14, t)), hr: hd, hl: BN.clone().add(V(-0.24, 0.62, 0.34)) }); },
    O({ place: 'b_terminal', focusOn: OLD, dofType: 'ms' })); }
}
