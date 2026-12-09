// Ep 032 shots, beats 7-12 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
// [7] the mystery: the snapped rope on the grass, the crowd puzzled; the referee holds up the frayed end, scratching his head.
// [8] "You see": two big hands hold a nylon rope that turns into a red rubber band and stretches; a rope with two teams
//     pouring energy (yellow chevrons) into it, glowing hotter; it breaks and both halves fly back with speed lines.
// [9] a whole town hauls back a giant Y slingshot on a hill, then lets go: the ball flies off over the town.
// [10] the operating theatre (surgeons, lamps, monitor, a wall clock spinning fast); a giant needle stitching the seam;
//      the ward: both men in bed with bandages and slings, Yang wiggles the fingers of his sewn-on hand.
// [11] the park at golden hour, fireworks over the river; the ward at dusk: the men raise their arms and high-five.
// [12] the referee holds out a fresh coil of rope to the lens: would you play again?
// Reusable sets and props: prototypes/ricks-look/hospital.js. Agent A's park and cast (X.P032) are reused when present,
// with fallbacks. Every event is keyed to a word with WT / TB; every value is a pure function of t.
import * as HO from '../../prototypes/ricks-look/hospital.js';
import * as PR from '../../prototypes/ricks-look/props.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, mk, wp, place, walkTo, shot, hold, fx, headOf, DUR, S, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const kick = (T, g = 1) => { S.at(-1).kicks = [...(S.at(-1).kicks || []), [T, g]]; };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const END = DUR;
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const lab = (text, o = {}) => { const s = HO.label(THREE, text, { h: o.h ?? 0.3, fill: o.fill || '#17121c', bg: o.bg || '#ffd23a' }); s.material.depthTest = false; s.renderOrder = o.order ?? 40; X.addProp(s); const sh = HO.inkShield(THREE, s); X.addProp(sh); s.userData.shieldCard = sh; return s; };
const showLab = (s, pos, q) => { s.visible = q > 0.01; s.position.copy(pos); s.scale.copy(s.userData.base).multiplyScalar(Math.max(1e-3, q)); const sh = s.userData.shieldCard; sh.visible = s.visible; };
const PA = X.P032 || null;
const bare = () => { if (PA && PA.props0) PA.props0(); };

// ---------------- sets ----------------
const OR = X.addSet('b_theatre', HO.theatre(THREE, {}));
const WD = X.addSet('b_ward', HO.ward(THREE, {}));
const ST = X.addSet('b_studio', HO.studio(THREE, {}));
const SH = X.addSet('b_hill', HO.slingHill(THREE, {}));
const OU = OR.userData, WU = WD.userData, SU = SH.userData;
// the park: agent A's set when present, else a plain stand-in field
let PARK = PA && PA.W ? PA.W : X.SETS.park || null, PARKN;
if (!PARK) { PARK = X.addSet('b_park', parkStandIn()); }
PARKN = Object.keys(X.SETS).find(k => X.SETS[k] === PARK);
const G = (x, z) => (PA && PA.G ? PA.G(x, z) : wp(PARK, V(x, 0, z)));
function parkStandIn() { const g = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({ color: '#5ab83a', roughness: 0.9 });
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), gm); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; g.add(gr);
  const rv = new THREE.Mesh(new THREE.PlaneGeometry(300, 30), new THREE.MeshStandardMaterial({ color: '#3aa0e0', roughness: 0.2 })); rv.rotation.x = -Math.PI / 2; rv.position.set(0, 0.02, -40); g.add(rv);
  for (let i = 0; i < 20; i++) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 0), new THREE.MeshStandardMaterial({ color: '#2f8a3a' })); t.position.set(-40 + i * 4.2, 2.2, -20 - (i % 3) * 3); g.add(t); }
  g.userData = { marks: {}, cams: {}, update: () => {} }; g.traverse(o => { o.userData.noCheck = true; }); return g; }

// ---------------- cast ----------------
const YSPEC = { seed: 5, hat: 'none', hair: '#1a1416', hairStyle: 'side', costume: { base: '#2a6ad8', collar: '#f4f4f4' }, legC: '#3a3a4a' };
const CSPEC = { seed: 6, hat: 'none', hair: '#1a1416', hairStyle: 'bowl', glasses: true, costume: { base: '#ffc81c', collar: '#ffffff' }, legC: '#3a3a4a' };
const REF = PA?.REF || X.addCast(makeSticky(THREE, { seed: 8, hat: 'flatcap', hatC: '#1a1a1a', costume: { base: '#f6f6f6', vstripes: '#1a1a1a', trousers: '#2a2a2a', seed: 8 }, legC: '#2a2a2a' }));
const CROWD = (PA?.CROWD && PA.CROWD.length >= 4 ? PA.CROWD.filter(c => c !== PA.YANG && c !== PA.CHEN && c !== REF).slice(0, 6) : null) ||
  [[21, '#e0402a', 'beanie'], [22, '#3ab86a', 'none'], [23, '#ff8ac0', 'flatcap'], [24, '#8a4ad8', 'none'], [25, '#ff9a1c', 'beanie'], [26, '#2ab0c8', 'flatcap']].map(([s, c, h]) =>
    X.addCast(makeSticky(THREE, { seed: s, hat: h, hair: h === 'none' ? '#1a1416' : null, hairStyle: s % 2 ? 'bob' : 'side', costume: { base: c, collar: '#ffffff', seed: s } })));
const YB = PA?.YANG?.spec || YSPEC, CB = PA?.CHEN?.spec || CSPEC;
const YANG2 = X.addCast(makeSticky(THREE, HO.gownSpec(YB, { gown: '#9fd0f0' })));
const CHEN2 = X.addCast(makeSticky(THREE, HO.gownSpec(CB, { gown: '#b8e0a8' })));
const SURG = [X.addCast(HO.surgeon(THREE, makeSticky, { seed: 41 })), X.addCast(HO.surgeon(THREE, makeSticky, { seed: 44, scrubs: '#3a9ad0', cap: '#2a7ab8' }))];
const PULL = [31, 32, 33, 34, 35, 36, 37, 38, 39, 40].map((s, i) => X.addCast(makeSticky(THREE, { seed: s, hat: ['flatcap', 'beanie', 'none', 'bowler', 'none'][i % 5], hair: i % 5 === 2 || i % 5 === 4 ? '#1a1416' : null,
  costume: { base: ['#e0402a', '#2a6ad8', '#ffc81c', '#3ab86a', '#ff8ac0', '#8a4ad8', '#ff9a1c', '#2ab0c8', '#f4f4f4', '#d8302a'][i], collar: '#ffffff', seed: s } })));

// ---------------- props ----------------
const ROPE_A = X.addProp(HO.frayedRope(THREE, { len: 7, r: 0.055 })), ROPE_B = X.addProp(HO.frayedRope(THREE, { len: 7, r: 0.055 }));
const REND = X.addProp(HO.frayedRope(THREE, { len: 1.1, r: 0.06 }));
const Q = X.addProp((() => { const s = HO.label(THREE, '?', { h: 0.5, fill: '#ffffff', stroke: '#17121c' }); return s; })());
const HL = X.addProp(HO.cartoonHand(THREE, { s: 1.6, side: 1, cuff: '#2a6ad8' })), HR = X.addProp(HO.cartoonHand(THREE, { s: 1.6, side: -1, cuff: '#ffc81c' }));
const NROPE = X.addProp(HO.energyRope(THREE, { len: 2.4, r: 0.07 }));
const BAND = X.addProp(HO.rubberBand(THREE, {}));
const NYL = lab('NYLON ROPE', { h: 0.28 });
const ER = X.addProp(HO.energyRope(THREE, { len: 9, r: 0.08 }));
const STITCH = X.addProp(HO.stitchArm(THREE, {}));
const DRAPE = X.addProp(HO.drape(THREE, { w: 0.78, d: 1.0 }));
const BANDS = [X.addProp(HO.bandage(THREE)), X.addProp(HO.bandage(THREE))];
const SLINGS = [X.addProp(HO.sling(THREE)), X.addProp(HO.sling(THREE, { color: '#5ac88a' }))];
const FHAND = X.addProp(HO.cartoonHand(THREE, { s: 0.5, side: -1, cuff: false }));
const FW = X.addProp(HO.fireworks(THREE, { n: 7, spread: [60, 18], seed: 41 }));
const CONF = X.addProp(HO.confetti(THREE, { n: 70, w: 7, d: 4, h: 4.5 }));
const COIL = X.addProp((() => { const g = new THREE.Group(); const c = PR.ropeCoil(THREE, { color: '#fff4dc' }); c.scale.setScalar(0.9); g.add(c); g.traverse(q => { q.userData.noCheck = true; }); return g; })());

// ===================================================================================================================
// [7] "So how can a rope pulled by people tear off a grown man's arm?"
// B1a: back at the park: the two snapped halves lie on the grass, frayed ends apart; three people stand over them puzzled
const P1 = G(5, 3);
const ropesDown = () => { ROPE_A.visible = ROPE_B.visible = true; ROPE_A.position.copy(P1).add(V(-0.35, 0.055, 0.25)); ROPE_A.rotation.set(0, 0.15, 0); ROPE_B.position.copy(P1).add(V(0.4, 0.055, 0.1)); ROPE_B.rotation.set(0, Math.PI - 0.1, 0); };
{ const t0 = TB(7), Th = WT(7, 'how'), Tr = WT(7, 'rope'), t1 = WT(7, 'people');
shot(t0, 'day', hold(t0, { tg: P1.clone().add(V(0, 1.0, 0.0)), w: 3.6, yaw: 6, elev: 12, fov: 40 }, [{ T: Tr - 0.04, f: 14, wMul: 0.88 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); ropesDown();
    place(CROWD[0], P1.clone().add(V(-1.3, 0, -0.6)), 0.3, t > Th ? 'chin' : 'hips', [[t0, 'sceptical'], [Th, 'worried']], t, { accents: [Th, Tr] });
    place(CROWD[1], P1.clone().add(V(0.1, 0, -1.2)), 0, 'shrug', [[t0, 'surprised'], [Tr, 'sceptical']], t, { accents: [Tr] });
    place(CROWD[2], P1.clone().add(V(1.4, 0, -0.5)), -0.3, 'head', [[t0, 'shock'], [Tr, 'worried']], t, {}); },
  { place: PARKN, xf: true, dofType: 'ms', focusOn: CROWD[1], noDutch: true });
  }
// B1b: the referee holds the frayed end up to his face, scratching his head; snap in on 'tear off'
{ const t0 = WT(7, 'people'), Tt = WT(7, 'tear'), Ta = WT(7, 'arm'), t1 = TB(8);
  const PR0 = P1.clone().add(V(0.3, 0, 0.6));
shot(t0, 'day', hold(t0, { tg: PR0.clone().add(V(0.1, 1.6, 0)), w: 1.9, yaw: -8, elev: 3, fov: 40 }, [{ T: Tt + 0.02, f: 10, wMul: 0.78, tg: PR0.clone().add(V(0.15, 1.7, 0)) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { bare(); ropesDown(); const sc = Math.sin(t * 14) * 0.03;
    place(REF, PR0, 0, 'hold', [[t0, 'sceptical'], [Tt, 'shock'], [Ta, 'worried']], t, { hr: [0.36, 1.42, 0.4], hl: [-0.3 + sc, 1.85, 0.12], accents: [Tt] });
    REND.visible = true; REND.position.copy(hw(REF, 'r')).add(V(0.0, 0.08, 0.05)); REND.rotation.set(0, -0.9, 0.95);
    const q = pop(Ta, t); Q.visible = q > 0.01; Q.position.copy(headOf(REF)()).add(V(0.42, 0.42, 0)); Q.scale.copy(Q.userData.base).multiplyScalar(q); },
  { place: PARKN, dofType: 'ms', focusOn: REF, noDutch: true });
  fx(Tt + 0.03, 'sparkle', () => hw(REF, 'r').add(V(0.1, 0.2, 0.1)), 0.6); }

// ===================================================================================================================
// [8] "You see, a nylon rope stretches like a giant rubber band. Sixteen hundred people pour their strength into it,
// and when it breaks, it all flies back at once."
const SC = mk(ST, 'centre');
const handsAt = (t, xl, xr, y, curl = 0.75) => { const b = Math.sin(t * 3) * 0.02;
  HL.visible = HR.visible = true; HL.position.copy(SC).add(V(xl, y + b - 0.62, 0)); HR.position.copy(SC).add(V(xr, y - b - 0.62, 0)); HL.rotation.set(0, 0.25, 0.35); HR.rotation.set(0, -0.25, -0.35);
  HL.userData.pose({ curl: [0.9, curl, curl, curl, curl], pinch: 0.6 }); HR.userData.pose({ curl: [0.9, curl, curl, curl, curl], pinch: 0.6 }); };
// B2a: the explainer stage: two big hands hold a short thick nylon rope; NYLON ROPE pops on 'nylon'
{ const t0 = TB(8), Tn = WT(8, 'nylon'), t1 = WT(8, 'stretches');
shot(t0, 'in', hold(t0, { tg: SC.clone().add(V(0, 1.5, 0)), w: 2.7, yaw: 0, elev: 2, fov: 40 }, [{ T: Tn - 0.04, f: 12, wMul: 0.9 }], { push: 0.0016, type: 'ws' }),
  (u, t) => { handsAt(t, -1.05, 1.05, 1.45); NROPE.visible = true; NROPE.position.copy(SC).add(V(0, 1.45 - 0.17, 0.14)); NROPE.userData.set(t, {});
    showLab(NYL, SC.clone().add(V(0, 1.95, 0.3)), pop(Tn, t)); },
  { place: 'b_studio', xf: true, dofType: 'ms', noFit: true, noDutch: true });
  }
// B2b: on 'stretches' it becomes a red rubber band and the hands pull it out long; snap in on 'band'
{ const t0 = WT(8, 'stretches'), Tg = WT(8, 'giant'), Tb = WT(8, 'band'), t1 = WT(8, 'sixteen');
shot(t0, 'in', hold(t0, { tg: SC.clone().add(V(0, 1.5, 0)), w: 4.2, yaw: 0, elev: 2, fov: 40 }, [{ T: Tb - 0.04, f: 12, wMul: 0.92 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { const k = ease(t0 + 0.05, Tb + 0.1, t), xr = lerp(1.0, 2.05, k), y = 1.45; handsAt(t, -xr, xr, y, 0.8);
    BAND.visible = true; const a = SC.clone().add(V(-xr + 0.12, y - 0.17, 0.14)), b = SC.clone().add(V(xr - 0.12, y - 0.17, 0.14)); BAND.userData.set(a, b, lerp(0.05, 0.026, k), lerp(0.16, 0.08, k)); },
  { place: 'b_studio', dofType: 'ms', noFit: true, noDutch: true });
   }
// B3a: a rope across the stage, a team of pullers at each end leaning back; yellow chevrons flow in from both ends
const teams = (t, q = {}) => { const tum = q.tumble ?? -1;
  PULL.forEach((c, i) => { const sd = i < 5 ? -1 : 1, j = i % 5, x = sd * (1.0 + j * 0.82), p = SC.clone().add(V(x, 0, -0.32 - (j % 2) * 0.08)); const tb = tum >= 0 ? clamp((t - tum) / 0.35) : 0;
    const hy = 1.0 + 0.03 * Math.sin(t * 6 + i), h = [-sd * 0.12 + 0.0, hy, 0.42];
    if (tb > 0) { place(c, p.clone().add(V(sd * 0.5 * (1 + j * 0.6) * tb, 0, 0)), sd * 0.2, 'sit', [[tum, 'shock']], t, { seat: lerp(0.45, 0.12, tb), hl: [-0.5, 1.5, 0.2], hr: [0.5, 1.55, 0.2] }); c.body.rotation.x = -0.25 * tb; return; }
    place(c, p, sd * 0.35, 'hold', [[0, i % 3 ? 'angry' : 'focus']], t, { still: true, hl: [h[0] - 0.08, h[1], h[2]], hr: [h[0] + 0.08, h[1], h[2]], ph: i, k2cam: 0.85 });
    c.body.rotation.z = -sd * (0.22 + 0.04 * Math.sin(t * 5 + i)); c.body.rotation.x = -0.12; }); };
{ const t0 = WT(8, 'sixteen'), Tp = WT(8, 'pour'), t1 = WT(8, 'strength');
shot(t0, 'in', hold(t0, { tg: SC.clone().add(V(0, 1.3, 0)), w: 4.4, yaw: 32, elev: 9, fov: 40 }, [{ T: Tp - 0.04, f: 14, wMul: 0.88 }], { push: 0.0014, type: 'ws' }),
  (u, t) => { teams(t); ER.visible = true; ER.position.copy(SC).add(V(0, 0.98, 0.1)); ER.userData.set(t, { flow: ease(t0, t0 + 0.4, t), glow: 0.15 + 0.4 * ease(Tp - 0.2, t1, t) }); },
  { place: 'b_studio', dofType: 'ws', noFit: true, noDutch: true });
  }
// B3b: in close on the middle of the rope: the chevrons pile in and it glows hotter and hotter, trembling
{ const t0 = WT(8, 'strength'), Ti = WT(8, 'into'), t1 = WT(8, 'when');
shot(t0, 'in', hold(t0, { tg: SC.clone().add(V(0, 1.15, 0)), w: 3.4, yaw: 0, elev: 6, fov: 40 }, [{ T: Ti - 0.04, f: 12, wMul: 0.88 }], { push: 0.002, type: 'ms' }),
  (u, t) => { teams(t); ER.visible = true; const g = 0.55 + 0.45 * ease(t0, t1, t); ER.position.copy(SC).add(V(0.008 * Math.sin(t * 60) * g, 0.98, 0.1)); ER.userData.set(t, { flow: 1, glow: g }); },
  { place: 'b_studio', dofType: 'ms', noFit: true, noDutch: true });
  fx(Ti + 0.02, 'glow', () => SC.clone().add(V(0, 1.0, 0.3)), 1.4); }
// B4: 'when it breaks': the rope parts in the middle, both halves fly back with speed lines, the teams tumble
const TBRK = WT(8, 'breaks');
{ const t0 = WT(8, 'when'), Tf = WT(8, 'flies'), t1 = TB(9);
shot(t0, 'in', hold(t0, { tg: SC.clone().add(V(0, 1.3, 0)), w: 4.0, yaw: 0, elev: 7, fov: 40 }, [{ T: TBRK + 0.02, f: 9, wMul: 1.15 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { const b = t >= TBRK, fly = b ? ease(TBRK, TBRK + 0.55, t) : 0; teams(t, { tumble: TBRK + 0.12 });
    ER.visible = true; ER.position.copy(SC).add(V(b ? 0 : 0.01 * Math.sin(t * 70), 0.98, 0.1)); ER.userData.set(t, { flow: b ? 0 : 1, glow: b ? 0.9 * (1 - fly) : 1, brk: b ? 1 : 0, fly }); },
  { place: 'b_studio', dofType: 'ws', noFit: true, noDutch: true });
  kick(TBRK + 0.02, 1.2); fx(TBRK + 0.02, 'impact', () => SC.clone().add(V(0, 1.0, 0.4)), 1.3); fx(TBRK + 0.4, 'dust', () => SC.clone().add(V(-4.2, 0.1, 0.2)), 0.9);  }

// ===================================================================================================================
// [9] "It's like a whole town pulling back one slingshot, then letting go."
const HP = (i, pull) => wp(SH, SU.haul(i, pull));
const TREL = WT(9, 'letting') + 0.05;
const haulers = (t, pull, rel) => { PULL.slice(0, 6).forEach((c, i) => { const g = HP(i, pull), sd = i % 2 ? 1 : -1, p = g.clone().add(V(sd * 0.6, 0, -0.1)); p.y = wp(SH, V(0, SU.groundY(p.x - SH.position.x, p.z - SH.position.z), 0)).y;
    const tb = rel !== null && t > rel ? clamp((t - rel - 0.05 - i * 0.04) / 0.3) : 0;
    if (tb > 0) { place(c, p.clone().add(V(0, 0, -0.5 * tb)), Math.PI, 'sit', [[rel, 'shock']], t, { seat: lerp(0.5, 0.1, tb), hl: [-0.5, 1.55, 0.2], hr: [0.5, 1.6, 0.2] }); return; }
    const lh = g.y - p.y; place(c, p, Math.PI + sd * 0.4, 'hold', [[0, i % 2 ? 'angry' : 'focus']], t, { still: true, hl: [-sd * 0.3, lh + 0.05, 0.35], hr: [-sd * 0.3 + 0.1, lh, 0.45], ph: i, k2cam: 0.85 });
    c.body.rotation.x = -0.28 - 0.05 * Math.sin(t * 6 + i); }); };
// B5a: the slope behind the slingshot: a line of townsfolk hauls the band back, the giant Y looming behind them
{ const t0 = TB(9), Tw = WT(9, 'whole'), Tp = WT(9, 'pulling'), t1 = WT(9, 'one');
  const A0 = HP(1, 0.6);
shot(t0, 'day', hold(t0, { tg: HP(5, 0.6).add(V(0.3, 0.9, 0)), w: 3.6, yaw: 160, elev: 6, fov: 40 }, [{ T: Tp - 0.04, f: 14, wMul: 0.9 }], { push: 0.0014, type: 'ws' }),
  (u, t) => { const pull = 0.45 + 0.4 * ease(t0, t1 + 0.5, t); SU.set(t, { pull }); haulers(t, pull, null); },
  { place: 'b_hill', xf: true, dofType: 'ws', noFit: true, toneYaw: 70, sunEl: 40, noDutch: true });
  }
// B5b: wide on the slingshot from the side: fully drawn, then on 'letting go' the pouch snaps forward and the ball
// shoots off over the town; the haulers tumble
{ const t0 = WT(9, 'one'), t1 = TB(10);
  const Y0 = mk(SH, 'sling');
shot(t0, 'day', hold(t0, { tg: Y0.clone().add(V(0, 3.6, -1.5)), w: 10.5, yaw: 78, elev: 8, fov: 40 }, [{ T: TREL + 0.1, dur: 0.9, tg: Y0.clone().add(V(0, 6.0, 3.0)), w: 13 }], { push: 0.0012, type: 'ws' }),
  (u, t) => { const pull = 0.85 + 0.15 * ease(t0, TREL - 0.2, t); SU.set(t, { pull, release: TREL }); haulers(t, pull, TREL); },
  { place: 'b_hill', dofType: 'ws', noFit: true, toneYaw: 70, sunEl: 40, noDutch: true });
  kick(TREL + 0.02, 0.8); fx(TREL + 0.02, 'impact', () => mk(SH, 'ball').add(V(0, 0, 0.6)), 2.2); fx(TREL + 0.4, 'dust', () => HP(1, 1), 1.2); }

// ===================================================================================================================
// [10] "Surgeons spend seven hours sewing the arms back on, and expect both men to get most of their use back."
const TABLE = mk(OR, 'table'), SA = mk(OR, 'surgA'), SB = mk(OR, 'surgB');
const T7 = WT(10, 'seven');
const clockRate = (t) => 600 + 9000 * ease(T7 - 0.1, T7 + 0.4, t);
const patient = (t) => { place(YANG2, TABLE.clone().add(V(0, -TABLE.y, 0.55)), 0, 'lie', 'sleepy', t, { seat: TABLE.y + 0.1, lie: 1.05, chin: 0.15 }); DRAPE.visible = true; DRAPE.position.copy(TABLE).add(V(0, -TABLE.y + 0.12, 0.75)); };
// B6: the bright operating theatre: two masked surgeons over the patient, big lamps, the monitor beeping, the clock
// spinning fast from 'seven'
{ const t0 = TB(10), Ts = WT(10, 'spend'), t1 = WT(10, 'sewing');
shot(t0, 'in', hold(t0, { tg: TABLE.clone().add(V(0, 0.95, -0.4)), w: 3.6, yaw: 0, elev: 9, fov: 40 }, [{ T: T7 - 0.04, f: 14, wMul: 0.9, tg: TABLE.clone().add(V(0, 1.2, -0.6)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { OU.update(t, null, { clockRate: clockRate(t), clockT0: t0 }); patient(t); const w = Math.sin(t * 9) * 0.05;
    place(SURG[0], SA, 0.45, 'hold', [[t0, 'focus']], t, { hl: [0.25, 1.1 + w, 0.5], hr: [0.45, 1.12 - w, 0.45], accents: [Ts] });
    place(SURG[1], SB, -0.45, 'hold', [[t0, 'focus'], [T7, 'happy']], t, { hl: [-0.45, 1.1 - w, 0.45], hr: [-0.2, 1.12 + w, 0.5], accents: [T7] }); },
  { place: 'b_theatre', xf: true, dofType: 'ms', focusOn: SURG[0], noDutch: true });
   }
// B7: CU: a giant needle and thread stitch a dotted seam round the upper arm; the clock blurs round behind
{ const t0 = WT(10, 'sewing'), Tb = WT(10, 'back'), t1 = WT(10, 'and', 1);
  const CU = mk(OR, 'cu').add(V(-0.45, -0.05, 0.1));
shot(t0, 'in', hold(t0, { tg: CU.clone().add(V(0.42, 0.05, 0)), w: 1.35, yaw: 0, elev: 28, fov: 40 }, [{ T: Tb - 0.04, f: 12, wMul: 0.9 }], { push: 0.0018, type: 'cu' }),
  (u, t) => { OU.update(t, null, { clockRate: clockRate(t), clockT0: TB(10) }); STITCH.visible = true; STITCH.position.copy(CU); STITCH.rotation.set(0, 0, 0); STITCH.scale.setScalar(0.72); STITCH.userData.set(0.05 + 0.95 * ease(t0, t1 - 0.1, t), t);
    STITCH.userData.hand.userData.pose({ curl: [0.3, 0.4, 0.45, 0.5, 0.55] }); },
  { place: 'b_theatre', dofType: 'cu', noFit: true, noDutch: true });
   }
// the ward: both men in bed in gowns, bandaged shoulders and slings
const BA = mk(WD, 'bedA'), BB = mk(WD, 'bedB'), SEAT = WU.marks.seat;
const dress = (i, c, slingOn = true) => { BANDS[i].userData.fit(c, 'l'); if (slingOn) SLINGS[i].userData.fit(c, 'l'); else SLINGS[i].visible = false; };
// B8a: (xf) the ward: both men sit up in bed with slings, the surgeon (mask down) points at them on 'both men'
{ const t0 = WT(10, 'and', 1), Tb = WT(10, 'both'), t1 = WT(10, 'get');
shot(t0, 'in', hold(t0, { tg: V(0, 1.25, 0).add(BA.clone().lerp(BB, 0.5)), w: 3.6, yaw: 0, elev: 9, fov: 40 }, [{ T: Tb - 0.04, f: 12, wMul: 0.92 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { WU.update(t, null, {});
    place(YANG2, BA.clone().add(V(0, 0, 0.1)), 0.25, 'sit', [[t0, 'happy'], [Tb, 'grin']], t, { seat: SEAT, hl: [0.05, 1.08, 0.36], hr: [0.3, 1.0, 0.2], accents: [Tb] }); dress(0, YANG2);
    place(CHEN2, BB.clone().add(V(0, 0, 0.1)), -0.25, 'sit', [[t0, 'kind'], [Tb, 'happy']], t, { seat: SEAT, hl: [0.05, 1.08, 0.36], hr: [0.3, 1.0, 0.2], accents: [Tb + 0.2] }); dress(1, CHEN2); },
  { place: 'b_ward', xf: true, dofType: 'ms', focusOn: YANG2, noDutch: true });
   }
// B8b: CU Yang: he holds up his sewn-on hand and wiggles the fingers, grinning; laughs on 'use back'
{ const t0 = WT(10, 'get'), Tu = WT(10, 'use'), t1 = TB(11);
shot(t0, 'in', hold(t0, { tg: BA.clone().add(V(0.15, 1.55, 0.1)), w: 1.6, yaw: 8, elev: 3, fov: 40 }, [{ T: Tu - 0.04, f: 12, wMul: 0.9 }], { push: 0.0018, type: 'cu' }),
  (u, t) => { WU.update(t, null, {}); place(YANG2, BA.clone().add(V(0, 0, 0.1)), 0.15, 'sit', [[t0, 'surprised'], [t0 + 0.5, 'grin'], [Tu, 'laugh']], t, { seat: SEAT, hl: [0.32, 1.38, 0.42], hr: [0.3, 1.0, 0.2], accents: [Tu] });
    BANDS[0].userData.fit(YANG2, 'l'); SLINGS[0].visible = false;
    YANG2.arms.l.hand.visible = false; FHAND.visible = true; FHAND.position.copy(hw(YANG2, 'l')).add(V(0, -0.04, 0.03)); FHAND.rotation.set(0, 0.2, -0.15);
    const w = (j) => 0.5 + 0.5 * Math.sin(t * 13 + j * 1.3); FHAND.userData.pose({ curl: [0.2 * w(0), 0.75 * w(1), 0.75 * w(2), 0.75 * w(3), 0.75 * w(4)], spread: 0.1 }); },
  { place: 'b_ward', dofType: 'cu', focusOn: YANG2, noDutch: true });
  fx(Tu + 0.05, 'sparkle', () => hw(YANG2, 'l').add(V(0.15, 0.25, 0.1)), 0.5); }

// ===================================================================================================================
// [11] "The party was for the day Taiwan got itself back, and it ended with two men getting their arms back too."
const P9 = G(5, 4);
const cheerers = (t, t0, T) => { CROWD.slice(0, 5).forEach((c, i) => { const x = (i - 2) * 1.05, z = -Math.abs(i - 2) * 0.6 - (i % 2) * 0.3; const j = Math.max(0, Math.sin((t - i * 0.13) * 7)) * 0.12;
  place(c, P9.clone().add(V(x, j, z)), -x * 0.12, t > T - 0.1 ? 'cheer' : 'wave', [[t0, 'happy'], [T, 'laugh']], t, { ph: i * 1.3 }); }); };
const fwAt = (t, on) => { const f = X.cam.getWorldDirection(V(0, 0, 0)); f.y = 0; f.normalize(); FW.visible = true; FW.position.copy(X.cam.position).addScaledVector(f, 45).setY(X.cam.position.y + 11); FW.lookAt(X.cam.position); FW.scale.setScalar(1.8); FW.userData.set(t, on); };
// B9a: (xf) the park at golden hour: a row of revellers cheering and waving, lanterns behind
{ const t0 = TB(11), Tp = WT(11, 'party'), t1 = WT(11, 'Taiwan');
shot(t0, 'golden', hold(t0, { tg: P9.clone().add(V(0, 1.45, -0.4)), w: 5.4, yaw: 0, elev: 4, fov: 40 }, [{ T: Tp - 0.04, f: 12, wMul: 0.92 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { bare(); cheerers(t, t0, Tp); CONF.userData.set(t, P9.clone().add(V(0, 0, -0.3)), 1, X.cam); },
  { place: PARKN, xf: true, dofType: 'ms', focusOn: CROWD[2], noDutch: true });
  }
// B9b: low angle: fireworks burst over the river above the cheering crowd on 'Taiwan got itself back'
{ const t0 = WT(11, 'Taiwan'), Tb = WT(11, 'back', 1), t1 = WT(11, 'and');
shot(t0, 'golden', hold(t0, { tg: P9.clone().add(V(0, 3.2, -0.4)), w: 6.0, yaw: 10, elev: -10, fov: 40 }, [{ T: Tb - 0.04, f: 14, wMul: 1.08 }], { push: 0.001, type: 'ws' }),
  (u, t) => { bare(); cheerers(t, t0, t0); X.cam.updateMatrixWorld(true); fwAt(t, 1); CONF.userData.set(t, P9.clone().add(V(0, 0, -0.3)), 1, X.cam); },
  { place: PARKN, dofType: 'ws', focusOn: CROWD[2], noDutch: true });
  fx(Tb + 0.02, 'sparkle', () => P9.clone().add(V(0.8, 3.8, -2)), 1.2); }
// B10a: (xf) the ward at dusk, fireworks through the window: both men sitting on their beds raise their stitched arms
const T2 = WT(11, 'two');
{ const t0 = WT(11, 'and'), t1 = WT(11, 'getting');
shot(t0, 'in', hold(t0, { tg: V(0, 1.4, 0).add(BA.clone().lerp(BB, 0.5)), w: 3.7, yaw: 0, elev: 8, fov: 40 }, [{ T: T2 - 0.04, f: 12, wMul: 0.92 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { WU.update(t, null, { dusk: 1, fireworks: 1 }); const up = ease(T2 - 0.1, T2 + 0.3, t), wv = Math.sin(t * 8) * 0.06 * up;
    for (const [c, P, i] of [[YANG2, BA, 0], [CHEN2, BB, 1]]) { place(c, P.clone().add(V(0, 0, 0.1)), i ? -0.25 : 0.25, 'sit', [[t0, 'happy'], [T2, 'grin']], t, { seat: SEAT, hl: [lerp(0.05, -0.42, up) + wv, lerp(1.08, 1.9, up), lerp(0.36, 0.15, up)], hr: [0.3, 1.0, 0.2], accents: [T2] });
      c.arms.l.hand.visible = true; BANDS[i].userData.fit(c, 'l'); SLINGS[i].visible = false; } },
  { place: 'b_ward', xf: true, dofType: 'ms', focusOn: YANG2, noDutch: true });
  }
// B10b: they stand between the beds and high-five with their sewn-on left hands on 'arms'; sparkles
{ const t0 = WT(11, 'getting'), Ta = WT(11, 'arms'), t1 = TB(12);
  const MID = mk(WD, 'between').add(V(0, 0, 0.6));
shot(t0, 'in', hold(t0, { tg: MID.clone().add(V(0, 1.55, 0)), w: 2.9, yaw: 0, elev: 3, fov: 40 }, [{ T: Ta + 0.02, f: 10, wMul: 0.86 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { WU.update(t, null, { dusk: 1, fireworks: 1 }); const k = ease(t0 + 0.1, Ta, t), hit = Math.exp(-Math.max(0, t - Ta) * 8) * (t > Ta ? 1 : 0);
    const wv = Math.sin(t * 9) * 0.05;   // Yang (right) high-fives Chen (left) with his sewn-on left hand; Chen waves his left high
    place(YANG2, MID.clone().add(V(0.5, 0, 0)), -0.35, 'hold', [[t0, 'grin'], [Ta, 'laugh']], t, { hl: [lerp(-0.28, -0.5, k), lerp(1.0, 1.95, k) - hit * 0.04, lerp(0.1, 0.3, k)], hr: [0.25, 0.98, 0.05], accents: [Ta] });
    place(CHEN2, MID.clone().add(V(-0.5, 0, 0)), 0.35, 'hold', [[t0, 'grin'], [Ta, 'laugh']], t, { hr: [lerp(0.28, 0.5, k), lerp(1.0, 1.95, k) - hit * 0.04, lerp(0.1, 0.3, k)], hl: [-0.45 + wv, lerp(1.0, 1.9, k), 0.15], accents: [Ta] });
    YANG2.arms.l.hand.visible = CHEN2.arms.l.hand.visible = true; BANDS[0].userData.fit(YANG2, 'l'); BANDS[1].userData.fit(CHEN2, 'l'); SLINGS[0].visible = SLINGS[1].visible = false; },
  { place: 'b_ward', dofType: 'ms', focusOn: YANG2, noDutch: true });
  fx(Ta + 0.02, 'impact', () => MID.clone().add(V(0, 2.0, 0.2)), 0.7);  }

// ===================================================================================================================
// [12] "Would you ever play tug of war again?"
// B11: golden hour at the park: the referee holds a fresh coil of rope out toward the lens, eyebrows up; the crowd behind
{ const t0 = TB(12), Tp = WT(12, 'play'), Ta = WT(12, 'again'), t1 = END;
  const PR1 = P9.clone().add(V(0.2, 0, 1.6));
shot(t0, 'golden', hold(t0, { tg: PR1.clone().add(V(0.15, 1.55, 0)), w: 2.0, yaw: -6, elev: 2, fov: 40 }, [{ T: Ta - 0.04, f: 12, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); const k = ease(t0, Tp, t);
    place(REF, PR1, 0, 'offer', [[t0, 'grin'], [Tp, 'sceptical'], [Ta, 'grin']], t, { k: 1, hl: [-0.14, 1.05, 0.55], hr: [0.2, 1.05, lerp(0.35, 0.6, k)], accents: [Tp, Ta] });
    COIL.visible = true; COIL.position.copy(hw(REF, 'l')).lerp(hw(REF, 'r'), 0.5).add(V(0, -0.22, 0.14)); COIL.rotation.set(1.3, 0, 0);
    cheerers(t, t0, t0 + 0.4); },
  { place: PARKN, dofType: 'ms', focusOn: REF, noDutch: true });
  }
// reset hand visibility for this file's ward cast in every one of this file's shots (B8b hides Yang's ball hand)
const mine = S.filter(s => s.t >= TB(7)); for (const sh of mine) { const f = sh.act; sh.act = (u, t) => { YANG2.arms.l.hand.visible = true; CHEN2.arms.l.hand.visible = true; f(u, t); }; }
}
