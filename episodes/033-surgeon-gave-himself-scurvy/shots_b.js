// Ep 033 shots, beats 8-14 (TB(8) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
// [8]  MONTH 6: the colleague cuts your back again (you on a stool, him behind with the scalpel); ten days later the
//      mirror shows the seam still gaping, the colleague and nurse lean in frowning.
// [9]  you at the mirror, looking over your shoulder at the open cut, scratching your head; a big "?".
// [10] "You see": the explainer stage: a giant skin cross-section with a gap; twisted collagen ropes weave across and
//      pull it shut (COLLAGEN); the cell factory that needs the orange VITAMIN C key: the key pops out, the conveyor
//      stops and the ropes come out floppy and broken.
// [11] you in overalls dry-stack a brick wall (NO MORTAR); it wobbles and topples gently.
// [12] DAY 192: the ward: a 1940 glass bottle of vitamin C drips into your arm, the nurse adjusts it; ten days later
//      the mirror shows the seam closing into a neat line and you cheer.
// [13] the cafeteria in golden light: the two teenagers raise big glasses of orange juice, smug, and clink.
// [14] you hold up an orange and a chocolate bar like scales: genius or reckless?
// Reusable explainer props: prototypes/ricks-look/collagen.js. Agent A's cast, sets and props (X.P033) are used when
// present, with stand-ins otherwise. Every event is keyed to a word with WT / TB; every value is a pure function of t.
import * as HO from '../../prototypes/ricks-look/hospital.js';
import * as CO from '../../prototypes/ricks-look/collagen.js';
import { makeKit } from '../../prototypes/ricks-look/interiors.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, mk, wp, place, shot, hold, fx, headOf, DUR, S } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const END = DUR;
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const lab = (text, o = {}) => { const s = HO.label(THREE, text, { h: o.h ?? 0.3, fill: o.fill || '#17121c', bg: o.bg || '#ffd23a', stroke: o.stroke }); s.material.depthTest = false; s.renderOrder = o.order ?? 40; X.addProp(s); const sh = HO.inkShield(THREE, s); X.addProp(sh); s.userData.shieldCard = sh; return s; };
const showLab = (s, pos, q) => { s.visible = q > 0.01; s.position.copy(pos); s.scale.copy(s.userData.base).multiplyScalar(Math.max(1e-3, q)); const sh = s.userData.shieldCard; sh.visible = s.visible; };
const nameOf = (g) => Object.keys(X.SETS).find(k => X.SETS[k] === g);
const PA = X.P033 || null;
const bare = () => { if (PA && PA.props0) PA.props0(); };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });

// ---------------- cast (A's when present) ----------------
const YSPEC = { seed: 11, hat: 'none', hair: '#1a1416', hairStyle: 'side', costume: { base: '#f6f6f2', collar: '#ffffff', cravat: '#d8261c', seed: 11 }, legC: '#3a3a4a' };
const YOU = PA?.YOU || X.addCast(makeSticky(THREE, YSPEC));
const YB = PA?.YOU?.spec || YSPEC;
const COLL = PA?.COLLEAGUE || X.addCast(HO.surgeon(THREE, makeSticky, { seed: 44, scrubs: '#eef2f2', cap: '#ffffff', gloves: '#e8d8b8' }));
const NURSE = PA?.NURSE || X.addCast(makeSticky(THREE, HO.nurseSpec(52, { scrubs: '#f8f8f4', cap: '#ffffff' })));
const TEEN1 = PA?.TEEN1 || X.addCast(makeSticky(THREE, { seed: 61, hat: 'none', hair: '#7a4a1a', hairStyle: 'side', costume: { base: '#f4f0e6', vest: '#c8382a', seed: 61 }, legC: '#3a3a4a' }));
const TEEN2 = PA?.TEEN2 || X.addCast(makeSticky(THREE, { seed: 62, hat: 'none', hair: '#2a1a12', hairStyle: 'bob', costume: { base: '#3a9a6a', collar: '#ffffff', buttons: '#f4e0a0', seed: 62 }, legC: '#c8a890' }));
// my own variants of YOU: a builder in denim bib overalls (the analogy) and a patient in a gown (the ward)
const YBUILD = X.addCast(makeSticky(THREE, { ...YB, hat: 'flatcap', hatC: '#3a5a9a', costume: { ...(YB.costume || {}), base: '#f4f0e6', apron: '#3a6ad8', trousers: '#3a6ad8', coat: null, vest: null } }));
const YGOWN = PA?.YOU_GOWN || X.addCast(makeSticky(THREE, HO.gownSpec(YB, { gown: '#9fd0f0' })));

// ---------------- sets ----------------
// exam room: A's when present (sets.exam / sets.lab / sets.theatre), else hospital.js theatre as a stand-in
const PS = PA?.sets || {};
let EXAM = PS.exam || PS.backcut || PS.theatre1939 || PS.theatre || PS.doctorsRoom || null; const EXAM_OWN = !EXAM;
if (!EXAM) EXAM = X.addSet('b_exam', HO.theatre(THREE, {}));
let WARD = PS.ward || null; const WARD_OWN = !WARD; if (!WARD) WARD = X.addSet('b_ward', HO.ward(THREE, {}));
let CAFE = PS.cafeteria || PS.cafe || null; const CAFE_OWN = !CAFE; if (!CAFE) CAFE = X.addSet('b_cafe', cafeStandIn());
const ST = X.addSet('b_studio', HO.studio(THREE, { a: '#36a6e8', b: '#5cc6f6', floor: '#2a86d0' }));
const EXN = nameOf(EXAM), WAN = nameOf(WARD), CAN = nameOf(CAFE);
// anchor points (A may expose marks: exam.marks.stool / mirror, ward.marks.bed, cafeteria.marks.table)
const EM = EXAM.userData.marks || {}, WM = WARD.userData.marks || {}, CM = CAFE.userData.marks || {};
const E0 = EM.stool ? mk(EXAM, 'stool') : wp(EXAM, V(3.4, 0, -2.0));          // YOU's stool
const MIR0 = EM.mirror ? mk(EXAM, 'mirror') : wp(EXAM, V(2.2, 0, -2.95));     // foot of the wall mirror
const BED = WM.bed ? mk(WARD, 'bed') : WM.bedA ? mk(WARD, 'bedA') : wp(WARD, V(-1.05, 0, -0.75));
const SEAT = WM.seat ?? 0.72;
const TAB = CM.table ? mk(CAFE, 'table') : CM.t1 ? mk(CAFE, 't1') : wp(CAFE, V(0, 0, 0));

function cafeStandIn() { const g = new THREE.Group(); const k = makeKit(THREE, g);
  const tile = mat('#f6ecd0', { roughness: 0.4 }), band = mat('#3aa88a', { roughness: 0.4 }), wood = mat('#b8783e', { roughness: 0.6 }), cloth = mat('#f8f4ea', { roughness: 0.8 }), red = mat('#d8402a', { roughness: 0.5 }), chrome = mat('#e0e8f0', { roughness: 0.15, metalness: 0.8 });
  k.box(14, 0.1, 12, mat('#e8d8b8', { roughness: 0.5 }), 0, -0.05, 1, { r: 0, cls: 'silhouette' });
  for (let i = -7; i < 7; i++) for (let j = -5; j < 7; j++) if ((i + j) % 2 === 0) k.box(1, 0.005, 1, mat('#2a6a5a', { roughness: 0.5 }), i + 0.5, 0.003, j + 0.5, { r: 0, ink: 'none', cast: false });
  k.box(14, 4, 0.2, tile, 0, 2, -2.4, { r: 0, cls: 'silhouette' }); k.box(14, 0.18, 0.24, band, 0, 1.2, -2.28, { r: 0.01 });
  // a serving counter with a coffee urn and pies, a big sunny window
  k.box(4.5, 1.0, 0.7, wood, -1.0, 0.5, -1.9, { r: 0.03 }); k.box(4.6, 0.06, 0.8, chrome, -1.0, 1.02, -1.9, { r: 0.01 });
  k.cyl(0.2, 0.22, 0.6, chrome, -2.4, 1.35, -1.95, { seg: 18 }); k.sph(0.1, red, -2.4, 1.72, -1.95, {});
  for (let i = 0; i < 4; i++) { k.cyl(0.18, 0.16, 0.06, mat(['#f4c048', '#d8602a', '#f8e0a0', '#a83a5a'][i]), -1.4 + i * 0.5, 1.08, -1.85, { seg: 16 }); }
  const win = k.box(2.6, 1.6, 0.05, mat('#ffe6a0', { emissive: new THREE.Color('#ffd070'), emissiveIntensity: 0.6 }), 2.6, 2.1, -2.27, { r: 0, ink: 'none' });
  for (const [w, h, x, y] of [[2.8, 0.12, 2.6, 2.9], [2.8, 0.12, 2.6, 1.3], [0.12, 1.6, 1.3, 2.1], [0.12, 1.6, 3.9, 2.1], [0.08, 1.6, 2.6, 2.1], [2.6, 0.08, 2.6, 2.1]]) k.box(w, h, 0.12, mat('#ffffff'), x, y, -2.24, { r: 0.01 });
  // the table (top at 0.76) with a checked cloth, two chairs behind it
  k.box(1.9, 0.06, 0.9, wood, 0, 0.74, 0, { r: 0.02 }); k.box(1.94, 0.012, 0.94, cloth, 0, 0.775, 0, { r: 0.004 }); for (const sx of [-0.85, 0.85]) for (const sz of [-0.38, 0.38]) k.cyl(0.03, 0.03, 0.74, wood, sx, 0.37, sz, { seg: 8 });
  for (const x of [-0.55, 0.55]) { k.box(0.48, 0.05, 0.45, red, x, 0.46, -0.62, { r: 0.02 }); k.box(0.48, 0.5, 0.05, red, x, 0.74, -0.86, { r: 0.02 }); for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) k.cyl(0.018, 0.018, 0.46, chrome, x + sx, 0.23, -0.62 + sz, { seg: 6 }); }
  // background tables with diners' plates
  for (const [x, z] of [[-3.2, -0.6], [3.2, -0.4]]) { k.box(1.4, 0.06, 0.8, wood, x, 0.74, z, { r: 0.02 }); k.box(1.42, 0.012, 0.82, cloth, x, 0.775, z, { r: 0.004 }); for (const sx of [-0.6, 0.6]) k.cyl(0.03, 0.03, 0.74, wood, x + sx, 0.37, z, { seg: 8 }); k.cyl(0.12, 0.12, 0.02, mat('#ffffff'), x - 0.3, 0.79, z, { seg: 16 }); }
  const light = JSON.parse(JSON.stringify(WARD.userData.light)); light.env.sun = ['#ffd49a', 3.0]; light.env.hemi = ['#fff0d8', '#a07850', 1.05]; light.env.fog = ['#f4dcb0', 30, 160];
  g.userData = { kind: 'cafe', indoor: true, light, sunDir: new THREE.Vector3(0.6, 0.55, 0.6).normalize(), lamps: [], skipTone: [], fog: light.env.fog, noClouds: true, update: () => {}, marks: { table: V(0, 0, 0) }, cams: {} };
  g.traverse(o => { o.userData.noCheck = true; }); return g; }

// ---------------- props ----------------
const SC = mk(ST, 'centre');
const SKIN = X.addProp(CO.skinSection(THREE, { w: 2.7, gap: 0.8, hk: 1.9, d: 1.0 }));
const FACT = X.addProp(CO.cellFactory(THREE, {}));
const WALL = X.addProp(CO.brickWall(THREE, { cols: 4, rows: 9, seed: 8 }));
const HELD = X.addProp((() => { const g = new THREE.Group(); const k = makeKit(THREE, g); k.box(0.44, 0.2, 0.22, mat('#d8402a', { roughness: 0.75 }), 0, 0, 0, { r: 0.025 }); g.traverse(o => { o.userData.noCheck = true; }); return g; })());
const PILE = X.addProp((() => { const g = new THREE.Group(); const k = makeKit(THREE, g); for (let i = 0; i < 6; i++) k.box(0.44, 0.2, 0.22, mat(['#d8402a', '#c8382a', '#e0503a'][i % 3], { roughness: 0.75 }), (i % 3 - 1) * 0.46, 0.1 + Math.floor(i / 3) * 0.21, (i % 2) * 0.04, { r: 0.025 }); g.traverse(o => { o.userData.noCheck = true; }); return g; })());
const IV = X.addProp(CO.ivStand(THREE, {})); IV.scale.setScalar(1.25);
const MIRROR = X.addProp(CO.backMirror(THREE, {}));
const MIRROR2 = X.addProp(CO.backMirror(THREE, { stand: true }));
const OJ1 = X.addProp(CO.ojGlass(THREE, { s: 1.5 })), OJ2 = X.addProp(CO.ojGlass(THREE, { s: 1.5 }));
const ORANGE = X.addProp(CO.orange(THREE, { r: 0.1 })), CHOC = X.addProp(CO.chocBar(THREE, { s: 2.0 }));
const STOOL = X.addProp((() => { const g = new THREE.Group(); const k = makeKit(THREE, g), ch = mat('#e0e8f0', { roughness: 0.15, metalness: 0.8 }); k.cyl(0.2, 0.2, 0.06, mat('#2a2a32'), 0, 0.5, 0, { seg: 20 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; k.cyl(0.015, 0.02, 0.5, ch, Math.cos(a) * 0.14, 0.25, Math.sin(a) * 0.14, { seg: 6, rot: [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2] }); } g.traverse(o => { o.userData.noCheck = true; }); return g; })());
const SCALPEL = PA?.props?.SCALPEL || X.addProp((() => { const g = new THREE.Group(); const k = makeKit(THREE, g); k.box(0.016, 0.12, 0.01, mat('#c8d0d8', { roughness: 0.2, metalness: 0.8 }), 0, -0.04, 0, { r: 0.003 });
  k.box(0.012, 0.06, 0.004, mat('#f4f8ff', { roughness: 0.05, metalness: 0.95 }), 0.002, 0.05, 0, { r: 0.001 }); g.scale.setScalar(2.2); g.traverse(o => { o.userData.noCheck = true; }); return g; })());
const TRAY = X.addProp((() => { const g = new THREE.Group(); const k = makeKit(THREE, g); k.box(0.42, 0.03, 0.28, mat('#eef4f6', { roughness: 0.25 }), 0, 0, 0, { r: 0.01 }); k.cyl(0.08, 0.06, 0.025, mat('#ffffff'), -0.1, 0.03, 0, { seg: 14 }); for (let i = 0; i < 3; i++) k.box(0.14, 0.008, 0.012, mat('#c8d0d8', { metalness: 0.8, roughness: 0.2 }), 0.08, 0.02, -0.06 + i * 0.05, { r: 0.002 }); g.traverse(o => { o.userData.noCheck = true; }); return g; })());
const QM = X.addProp(HO.label(THREE, '?', { h: 0.55, fill: '#ffffff', stroke: '#17121c' }));
const L_COLL = lab('COLLAGEN', { h: 0.2, bg: '#ffd23a' });
const L_NOMOR = lab('NO MORTAR', { h: 0.3, bg: '#ff5a4a', fill: '#ffffff' });
const L_NOC = lab('NO VITAMIN C', { h: 0.17, bg: '#ff5a4a', fill: '#ffffff' });
const sit = (c, p, ry, expr, t, o = {}) => place(c, p, ry, 'sit', expr, t, { seat: o.seat ?? 0.5, ...o });

// ===================================================================================================================
// [8] "At six months, they cut your back again. Ten days later, it hasn't healed at all."  (MONTH 6)
// B1: the exam room: you on a stool facing us, the masked colleague behind you draws the scalpel down your back on 'cut';
//     you wince; the nurse at the side holds the instrument tray.
const MP = MIR0, YM = MP.clone().add(V(0.8, 0, 0.9)), CMP = MP.clone().add(V(1.8, 0, 0.75)), NMP = MP.clone().add(V(-0.95, 0, 0.85));
const mirrorOn = (gap, t) => { MIRROR.visible = true; MIRROR.position.copy(MP); MIRROR.rotation.set(0, 0, 0); MIRROR.userData.set({ gap, stitches: 1, t }); };
if (X.P033 && X.P033.backCutShot && X.P033.backCU) {
  // B1 (lead rewrite): A's back-cut staging, then A's CU insert where the fresh cut stays open over "ten days later".
  const Tc = WT(8, 'cut'), Tt = WT(8, 'ten'), Th = WT(8, 'hasn\'t');
  X.P033.backCutShot(TB(8), { xf: true, cutAt: Tc, nurse: true, expr: [[0, 'worried'], [Tc, 'pain']], cexpr: [[0, 'focus']], nexpr: [[0, 'worried']], bursts: [{ T: Tc - 0.03, f: 6, wMul: 0.84 }] });
  X.P033.backCU(Tt - 0.05, { len: () => 1, state: () => 0, gap: (t) => ease(Tt + 0.2, Th, t), hand: () => 0, bursts: [{ T: Th - 0.02, f: 12, w: 0.8 }] });
} else {
{ const t0 = TB(8), Tc = WT(8, 'cut'), Tb = WT(8, 'back'), t1 = WT(8, 'ten');
  const P = E0, PC = P.clone().add(V(0.85, 0, -0.7)), PN = P.clone().add(V(-0.95, 0, -0.3));
shot(t0, 'in', hold(t0, { tg: P.clone().add(V(-0.05, 1.35, -0.3)), w: 2.75, yaw: -6, elev: 6, fov: 40 }, [{ T: Tc - 0.04, f: 12, wMul: 0.88 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); const k = ease(Tc - 0.1, Tb + 0.2, t);
    STOOL.visible = true; STOOL.position.copy(P);
    sit(YOU, P, 0.1, [[t0, 'worried'], [Tc, 'pain'], [Tb + 0.5, 'worried']], t, { accents: [Tc], hl: [-0.2, 1.0, 0.3], hr: [0.2, 1.0, 0.3] });
    place(COLL, PC, -0.25, 'hold', [[t0, 'focus']], t, { hr: [0.22, 1.05, 0.3], hl: [lerp(-0.5, -0.62, k), lerp(1.5, 1.1, k), 0.5], accents: [Tc] });
    SCALPEL.visible = true; SCALPEL.position.copy(hw(COLL, 'l')).add(V(0, 0.06, 0.02)); SCALPEL.rotation.set(0.2, 0, -0.5);
    place(NURSE, PN, 0.25, 'hold', [[t0, 'worried']], t, { hl: [-0.18, 1.08, 0.36], hr: [0.18, 1.08, 0.36] });
    TRAY.visible = true; TRAY.position.copy(hw(NURSE, 'l')).lerp(hw(NURSE, 'r'), 0.5).add(V(0, 0.02, 0.06)); TRAY.rotation.set(0, 0.25, 0);
  },
  { place: EXN, dofType: 'ms', focusOn: YOU, noDutch: true });
}
// B2: ten days later: the wall mirror shows your back, the seam still gaping; glide back on 'hasn't' to you between
//     the frowning colleague and nurse who lean in to look
{ const t0 = WT(8, 'ten'), Th = WT(8, 'hasn\'t'), Ta = WT(8, 'all'), t1 = TB(9);
  const SEAM = MIRROR.userData.seamWorld; mirrorOn(1, t0); MIRROR.updateMatrixWorld(true); const SW = SEAM();
shot(t0, 'in', hold(t0, { tg: SW.clone().add(V(0.05, 0.02, 0)), w: 1.05, yaw: 0, elev: 2, fov: 40 }, [{ T: Th - 0.02, dur: 0.7, tg: YM.clone().add(V(-0.35, 1.45, 0)), w: 2.6, yaw: -4, elev: 5 }, { T: Ta - 0.04, f: 10, wMul: 0.9 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { bare(); mirrorOn(lerp(0.85, 1, ease(t0, Th, t)), t);
    place(YOU, YM, -0.35, 'hips', [[t0, 'worried'], [Ta, 'sad']], t, { accents: [Th] });
    place(COLL, CMP, -0.45, 'lean', [[t0, 'focus'], [Th, 'worried']], t, { accents: [Ta] });
  },
  { place: EXN, dofType: 'ms', focusOn: null, noDutch: true });
}

}
// ===================================================================================================================
// [9] "So why would one missing vitamin stop a cut from closing?"
// B3: CU you at the mirror, glancing back over your shoulder at the open seam, scratching your head; a big "?" pops
{ const t0 = TB(9), Tw = WT(9, 'why'), Tm = WT(9, 'missing'), Tcl = WT(9, 'closing'), t1 = TB(10);
shot(t0, 'in', hold(t0, { tg: YM.clone().add(V(-0.38, 1.55, 0)), w: 1.75, yaw: -8, elev: 3, fov: 40 }, [{ T: Tm - 0.04, f: 12, wMul: 0.88 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); mirrorOn(1, t); const sc = Math.sin(t * 16) * 0.035;
    place(YOU, YM, -0.42, 'idle', [[t0, 'sceptical'], [Tm, 'worried'], [Tcl, 'surprised']], t, { hr: [0.2 + sc, 1.92, 0.1], hl: [-0.24, 0.98, 0.05], accents: [Tw, Tm], look: 0.5 });
    const q = pop(Tw, t) * (1 + 0.25 * ease(Tcl - 0.05, Tcl + 0.15, t)); QM.visible = q > 0.01; QM.position.copy(headOf(YOU)()).add(V(-0.52, 0.42, 0.1)); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q)); },
  { place: EXN, dofType: 'ms', focusOn: YOU, noDutch: true });
}

// ===================================================================================================================
// [10] "You see, your body glues a cut shut with a protein called collagen, and it can't make collagen without vitamin C."
const SKP = SC.clone().add(V(0, 0, 0.2));
const skinAt = (t, weave, pull) => { SKIN.visible = true; SKIN.position.copy(SKP); SKIN.rotation.set(0, 0, 0); SKIN.userData.set({ weave, pull, t }); };
const TWV0 = WT(10, 'body'), TSH = WT(10, 'shut');
// B4a: (xf) the explainer stage: the giant skin cross-section with a gap; collagen ropes weave across on 'glues' and
//      start to pull it shut on 'shut'
{ const t0 = TB(10), Tg = WT(10, 'glues'), t1 = WT(10, 'with');
shot(t0, 'in', hold(t0, { tg: SKP.clone().add(V(0, 1.6, 0.4)), w: 3.1, yaw: 0, elev: 8, fov: 40 }, [{ T: Tg - 0.04, f: 12, wMul: 0.9 }], { push: 0.0016, type: 'ws' }),
  (u, t) => { skinAt(t, ease(TWV0, TSH, t), ease(TSH - 0.05, TSH + 0.75, t)); },
  { place: 'b_studio', xf: true, dofType: 'ms', noFit: true, noDutch: true });
}
// B4b: in close on the gap: the twisted ropes haul the two sides together until the cut is a closed seam; COLLAGEN pops
{ const t0 = WT(10, 'with'), Tp = WT(10, 'protein'), Tc = WT(10, 'collagen', 1), t1 = WT(10, 'it');
shot(t0, 'in', hold(t0, { tg: SKP.clone().add(V(0, 1.95, 0.5)), w: 1.95, yaw: 8, elev: 10, fov: 40 }, [{ T: Tc - 0.04, f: 12, wMul: 0.9 }], { push: 0.0018, type: 'cu' }),
  (u, t) => { skinAt(t, 1, ease(TSH - 0.05, TSH + 0.75, t)); showLab(L_COLL, SKP.clone().add(V(0, 2.78, 0.75)), pop(Tc, t)); },
  { place: 'b_studio', dofType: 'cu', noFit: true, noDutch: true });
  fx(TSH + 0.72, 'glow', () => SKP.clone().add(V(0, 1.86, 0.7)), 1.2); }
// B5: the cell factory: the orange VITAMIN C key in its lock, the belt turning out collagen ropes on 'make collagen';
//     on 'without' the key pops out, the lamp goes red, the belt grinds to a stop and the ropes come out floppy, broken
const FP = SC.clone().add(V(-0.3, 0, -0.2));
{ const t0 = WT(10, 'it'), Tm = WT(10, 'make'), Tw = WT(10, 'without'), Tv = WT(10, 'vitamin'), t1 = TB(11);
  FACT.position.copy(FP); FACT.updateMatrixWorld(true);
shot(t0, 'in', hold(t0, { tg: FP.clone().add(V(-0.3, 1.05, 0.3)), w: 2.75, yaw: -24, elev: 12, fov: 40 }, [{ T: Tw - 0.02, f: 14, wMul: 0.86, tg: FP.clone().add(V(-0.55, 1.0, 0.35)) }], { push: 0.0014, type: 'ws' }),
  (u, t) => { FACT.visible = true; FACT.position.copy(FP); FACT.userData.set(t, { t0: t0 - 2, keyOut: Tw + 0.02 });
    showLab(L_NOC, FACT.userData.plateWorld().add(V(0.35, 0.5, 0.3)), pop(Tv, t) * (t > Tv - 0.05 ? 1 : 0)); },
  { place: 'b_studio', dofType: 'ws', noFit: true, noDutch: true });
  fx(Tw + 0.08, 'sparkle', () => FACT.userData.keyWorld(), 0.8); }

// ===================================================================================================================
// [11] "It's like building a brick wall with no mortar. The bricks are there, but nothing holds."
const WP = SC.clone().add(V(-0.45, 0, 0.1)), BUILD = WP.clone().add(V(1.35, 0, 0.35)), NB = WALL.userData.count;
const builder = (t, t0, t1, n0, n1, expr) => { // a pure cycle: pick a brick off the pile, lift it to the wall, set it down
  const nb = Math.max(1, n1 - n0), per = (t1 - t0) / nb, ph = clamp((t - t0) / per - Math.floor(clamp((t - t0) / per, 0, nb - 1e-6)));
  const lift = ease(0.15, 0.6, ph), back = ease(0.82, 1.0, ph), reach = lift * (1 - back);
  const y = lerp(0.95, 1.55, reach), x = lerp(-0.12, -0.5, reach);
  place(YBUILD, BUILD, -0.35, 'hold', expr, t, { hl: [x - 0.12, y, 0.3], hr: [x + 0.12, y + 0.02, 0.32], still: true });
  YBUILD.body.rotation.x = 0.12 * (1 - reach); const holding = ph > 0.12 && ph < 0.82;
  HELD.visible = holding; if (holding) { HELD.position.copy(hw(YBUILD, 'l')).lerp(hw(YBUILD, 'r'), 0.5).add(V(0, 0.05, 0.06)); HELD.rotation.set(0, -0.2, 0); }
  PILE.visible = true; PILE.position.copy(BUILD).add(V(0.55, 0, 0.2));
  const done = Math.floor(clamp((t - t0) / per, 0, nb)) + ease(0.72, 0.86, ph) * (t < t1 ? 1 : 0); return n0 + Math.min(nb, done); };
// B6a: (same stage) you in denim overalls stack a red brick wall, brick by brick, no mortar in the gaps; NO MORTAR pops
{ const t0 = TB(11), Tbr = WT(11, 'brick'), Tmo = WT(11, 'mortar'), t1 = WT(11, 'the');
shot(t0, 'in', hold(t0, { tg: WP.clone().add(V(0.45, 1.2, 0.2)), w: 3.05, yaw: -10, elev: 5, fov: 40 }, [{ T: Tbr - 0.04, f: 12, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { const n = builder(t, t0, t1 + 0.4, NB - 9, NB - 2, [[t0, 'focus'], [Tmo, 'grin']]);
    WALL.visible = true; WALL.position.copy(WP); WALL.userData.set({ n, t });
    showLab(L_NOMOR, WP.clone().add(V(0, WALL.userData.height + 0.42, 0.3)), pop(Tmo, t)); },
  { place: 'b_studio', xf: false, dofType: 'ms', focusOn: YBUILD, noFit: true, noDutch: true });
}
// B6b: the finished wall sways on 'bricks are there'; on 'nothing holds' the top rows tip back and tumble down gently;
//      you step back clutching your head
{ const t0 = WT(11, 'the'), Tb = WT(11, 'bricks'), Tn = WT(11, 'nothing'), Th = WT(11, 'holds'), t1 = TB(12);
shot(t0, 'in', hold(t0, { tg: WP.clone().add(V(0.45, 1.2, 0.2)), w: 3.4, yaw: 6, elev: 6, fov: 40 }, [{ T: Tn - 0.04, f: 12, wMul: 1.08 }], { push: 0.0012, type: 'ms' }),
  (u, t) => { const top = ease(Tn, Tn + 0.95, t);
    WALL.visible = true; WALL.position.copy(WP); WALL.userData.set({ n: NB - 1 + ease(t0, t0 + 0.3, t), wobble: ease(Tb - 0.1, Tb + 0.3, t) * (1 - top * 0.7), topple: top, t, fromRow: 3 });
    PILE.visible = true; PILE.position.copy(BUILD).add(V(0.55, 0, 0.2));
    const back = ease(Tn, Tn + 0.4, t);
    place(YBUILD, BUILD.clone().add(V(0.2 * back, 0, 0.15 * back)), -0.3, t > Tn ? 'head' : 'hips', [[t0, 'smug'], [Tb + 0.3, 'worried'], [Tn, 'shock']], t, { accents: [Tb, Tn] });
    showLab(L_NOMOR, WP.clone().add(V(0, WALL.userData.height + 0.42, 0.3)), 1 - ease(Tn - 0.1, Tn + 0.15, t)); },
  { place: 'b_studio', dofType: 'ms', focusOn: YBUILD, noFit: true, noDutch: true });
  fx(Tn + 0.75, 'dust', () => WP.clone().add(V(0.2, 0.15, -0.5)), 1.1); }

// ===================================================================================================================
// [12] "So they drip vitamin C into your veins, and ten days later, the cut is healing normally."  (DAY 192)
const IVP = BED.clone().add(V(-0.85, 0, 0.35)), NURW = BED.clone().add(V(-1.4, 0, 1.0));
// B7: (xf) the ward: you sit up in bed in a gown, the glass VITAMIN C bottle on its stand drips into the red tube to
//     your arm; the nurse reaches up and adjusts the bottle on 'drip'
{ const t0 = TB(12), Td = WT(12, 'drip'), Tv = WT(12, 'veins'), t1 = WT(12, 'and');
shot(t0, 'in', hold(t0, { tg: BED.clone().add(V(-0.72, 1.6, 0.45)), w: 2.4, yaw: 6, elev: 5, fov: 40 }, [{ T: Td - 0.04, f: 12, wMul: 0.88, tg: BED.clone().add(V(-0.5, 1.75, 0.35)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); if (WARD.userData.update) WARD.userData.update(t, null, {});
    place(YGOWN, BED.clone().add(V(0, 0, 0.1)), 0.2, 'sit', [[t0, 'sleepy'], [Tv, 'happy']], t, { seat: SEAT, hl: [-0.3, 1.0, 0.3], hr: [0.25, 1.0, 0.2], accents: [Tv] });
    IV.visible = true; IV.position.copy(IVP); IV.rotation.set(0, 0, 0); YGOWN.root.updateMatrixWorld(true);
    IV.userData.set(t, { to: hw(YGOWN, 'l').add(V(0.02, 0.04, 0)), level: 0.85, rate: 1.8 });
    const adj = ease(t0 + 0.1, Td, t) * (1 - ease(Tv + 0.2, Tv + 0.6, t));
    place(NURSE, NURW, 0.5, 'hold', [[t0, 'kind']], t, { hr: [lerp(0.2, 0.42, adj), lerp(1.05, 1.62, adj), lerp(0.3, 0.2, adj)], hl: [-0.2, 1.0, 0.25], accents: [Td] }); },
  { place: WAN, xf: true, dofType: 'ms', focusOn: YGOWN, noDutch: true });
  fx(Td + 0.1, 'sparkle', () => IV.userData.dropWorld(), 0.45); }
// B8: ten days later, by the standing mirror: the seam in the reflection closes into a neat line on 'healing', you
//     glance back at it and cheer
const M2 = BED.clone().add(V(-1.5, 0, 1.0)), YM2 = M2.clone().add(V(0.85, 0, 0.75));
{ const t0 = WT(12, 'and'), Tt = WT(12, 'ten'), Th = WT(12, 'healing'), Tn = WT(12, 'normally'), t1 = TB(13);
  MIRROR2.position.copy(M2); MIRROR2.rotation.set(0, 0.35, 0); MIRROR2.updateMatrixWorld(true); const SW = MIRROR2.userData.seamWorld();
shot(t0, 'in', hold(t0, { tg: SW.clone().lerp(headOf(YOU)(), 0).add(V(0.38, 0.12, 0)), w: 2.0, yaw: 6, elev: 3, fov: 40 }, [{ T: Th - 0.04, f: 12, wMul: 0.86, tg: SW.clone().add(V(0.15, 0.05, 0)) }, { T: Tn + 0.12, dur: 0.45, tg: YM2.clone().add(V(-0.45, 1.45, 0)), w: 2.35 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { bare(); if (WARD.userData.update) WARD.userData.update(t, null, {});
    MIRROR2.visible = true; MIRROR2.position.copy(M2); MIRROR2.rotation.set(0, 0.35, 0); const g = 1 - ease(Tt, Tn + 0.1, t); MIRROR2.userData.set({ gap: g, stitches: 1, t });
    const ch = t > Tn ? 1 : 0;
    place(YGOWN, YM2, -0.35, ch ? 'cheer' : 'hips', [[t0, 'worried'], [Th, 'surprised'], [Tn, 'laugh']], t, { accents: [Th, Tn] }); },
  { place: WAN, dofType: 'ms', focusOn: null, noDutch: true });
  fx(Tn + 0.02, 'sparkle', () => MIRROR2.userData.seamWorld().add(V(0.05, 0.1, 0.1)), 0.6); }

// ===================================================================================================================
// [13] "The two teenagers caught with orange juice had the right idea all along."
const T1P = CM.seat1a ? mk(CAFE, 'seat1a') : TAB.clone().add(V(-0.55, 0, -0.62)), T2P = CM.seat1b ? mk(CAFE, 'seat1b') : TAB.clone().add(V(0.55, 0, -0.62));
const teens = (t, raise, clink, expr) => {
  sit(TEEN1, T1P, 0.15, expr, t, { seat: 0.5, hl: [-0.2, 0.95, 0.38], hr: [lerp(0.25, 0.4, clink), lerp(1.0, 1.35, raise), lerp(0.4, 0.45, raise)], accents: [] });
  sit(TEEN2, T2P, -0.15, expr, t, { seat: 0.5, hr: [0.2, 0.95, 0.38], hl: [lerp(-0.25, -0.4, clink), lerp(1.0, 1.35, raise), lerp(0.4, 0.45, raise)], accents: [] });
  OJ1.visible = OJ2.visible = true; OJ1.position.copy(hw(TEEN1, 'r')).add(V(0, -0.1, 0.03)); OJ2.position.copy(hw(TEEN2, 'l')).add(V(0, -0.1, 0.03));
  OJ1.rotation.set(0, 0, -0.12 * clink); OJ2.rotation.set(0, 0, 0.12 * clink); OJ1.userData.set({ level: 0.85 }); OJ2.userData.set({ level: 0.8 }); };
// B9a: (xf) the cafeteria in golden afternoon light: the two teenagers at their table lift big glasses of orange juice
//      toward us, smug
{ const t0 = TB(13), Tt = WT(13, 'teenagers'), To = WT(13, 'orange'), t1 = WT(13, 'had');
shot(t0, 'in', hold(t0, { tg: TAB.clone().add(V(0, 1.25, -0.4)), w: 2.5, yaw: 0, elev: 5, fov: 40 }, [{ T: To - 0.04, f: 12, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); teens(t, ease(Tt, To + 0.1, t), 0, [[t0, 'smug'], [To, 'grin']]); },
  { place: CAN, xf: true, dofType: 'ms', focusOn: TEEN1, noDutch: true, sunYaw: 1 });
}
// B9b: closer: they clink the glasses together on 'right idea', smug grins
{ const t0 = WT(13, 'had'), Tr = WT(13, 'right'), t1 = TB(14);
shot(t0, 'in', hold(t0, { tg: TAB.clone().add(V(0, 1.38, -0.4)), w: 1.9, yaw: 4, elev: 3, fov: 40 }, [{ T: Tr - 0.02, f: 10, wMul: 0.9 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { bare(); const c = ease(t0 + 0.1, Tr, t), hit = Math.exp(-Math.max(0, t - Tr) * 9) * (t > Tr ? 1 : 0); teens(t, 1, c - hit * 0.05, [[t0, 'smug'], [Tr, 'laugh'], [Tr + 0.6, 'smug']]); },
  { place: CAN, dofType: 'ms', focusOn: TEEN1, noDutch: true, sunYaw: 1 });
  fx(Tr + 0.02, 'sparkle', () => TAB.clone().add(V(0, 1.6, -0.15)), 0.7); }

// ===================================================================================================================
// [14] "Genius or reckless? Tell me in the comments."
// B10: you in your white coat in the cafeteria, an orange in one hand and a chocolate bar in the other, weighing them
//      like scales toward us, eyebrows up; the teenagers sip behind you
{ const t0 = TB(14), Tg = WT(14, 'genius'), Tr = WT(14, 'reckless'), Tt = WT(14, 'tell'), t1 = END;
  const PY = TAB.clone().add(V(0.15, 0, 1.25));
shot(t0, 'in', hold(t0, { tg: PY.clone().add(V(0.05, 1.5, 0)), w: 1.95, yaw: -4, elev: 3, fov: 40 }, [{ T: Tt - 0.04, f: 14, wMul: 0.9 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { bare(); const a = ease(Tg - 0.1, Tg + 0.2, t) - ease(Tr - 0.1, Tr + 0.2, t), b = ease(Tr - 0.1, Tr + 0.2, t) - ease(Tt - 0.1, Tt + 0.3, t), wob = Math.sin(t * 4) * 0.03 * ease(Tt, Tt + 0.3, t);
    place(YOU, PY, 0, 'hold', [[t0, 'sceptical'], [Tg, 'grin'], [Tr, 'worried'], [Tt, 'sceptical']], t, { hl: [-0.42, 1.25 + 0.3 * a - 0.12 * b + wob, 0.32], hr: [0.42, 1.25 + 0.3 * b - 0.12 * a - wob, 0.32], accents: [Tg, Tr, Tt] });
    ORANGE.visible = true; ORANGE.position.copy(hw(YOU, 'l')).add(V(0, 0.1, 0.04));
    CHOC.visible = true; CHOC.position.copy(hw(YOU, 'r')).add(V(0, 0.06, 0.05)); CHOC.rotation.set(1.25, 0, 0.25);
    sit(TEEN1, T1P, 0.15, 'smug', t, { seat: 0.5, hl: [-0.2, 0.95, 0.38], hr: [0.25, 1.3, 0.42] }); sit(TEEN2, T2P, -0.15, 'smug', t, { seat: 0.5, hr: [0.2, 0.95, 0.38], hl: [-0.25, 1.3, 0.42] });
    OJ1.visible = OJ2.visible = true; OJ1.position.copy(hw(TEEN1, 'r')).add(V(0, -0.1, 0.03)); OJ2.position.copy(hw(TEEN2, 'l')).add(V(0, -0.1, 0.03)); OJ1.rotation.set(0, 0, 0); OJ2.rotation.set(0, 0, 0); },
  { place: CAN, dofType: 'ms', focusOn: YOU, noDutch: true, sunYaw: 1 });
  fx(Tg + 0.05, 'sparkle', () => hw(YOU, 'l').add(V(0, 0.25, 0.1)), 0.45); }
// keep label shields in step with their sprites in every one of my shots
const mine = S.filter(s => s.t >= TB(8) - 1e-6); for (const sh of mine) { const f = sh.act; sh.act = (u, t) => { YBUILD.body.rotation.x = 0; f(u, t); for (const L of [L_COLL, L_NOMOR, L_NOC]) L.userData.shieldCard.visible = L.visible; }; }
}
