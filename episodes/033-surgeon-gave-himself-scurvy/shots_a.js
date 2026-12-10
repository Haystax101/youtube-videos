// Ep 033 shots, beats 0-7 (0 to TB(8)): the cold open (you sweep the fruit bowl into the bin, push the VITAMIN C jar
// away, thumbs up), Boston City Hospital 1939, the doctors at the blackboard, the bandaged patient, the red X through the
// fruit and veg, the teenagers sign up and get caught with orange juice, crackers / cheese / eggs / chocolate, the
// operating theatre, the VITAMIN C gauge falls to zero, "you feel fine", the first back cut and how it heals, the
// tiredness, the treadmill collapse, rough skin and the red dots round the hairs. Owner: agent A. build(X) pushes this
// part's shots with X.shot() in time order. Everything is keyed to words (WT / TB) and is a pure function of t.
// Sets: prototypes/ricks-look/clinic1939.js (a_ext outdoor 'day'; a_docs, a_cafe, a_lab, a_or, a_fat indoor).
// Registered for shots_b.js on X.P033 = {
//   CL (the module), YOU (white coat, red bow tie), YOU_GOWN (patient gown), YOU_OR (mint gown, cap, mask), YOU_TIRED
//   (eye rings), YOU_RUN (shirt, shorts, bow tie), COLLEAGUE (white coat, round glasses), COLLEAGUE_OR (white gown, mask,
//   glasses), NURSE (white dress and cap), NURSE2, DOC1 (grey hair, moustache), DOC2 (head mirror), PATIENT (gown),
//   TEEN1 (lanky boy, blue sweater vest), TEEN2 (girl, bob, red cardigan),
//   sets { exterior, doctors, cafeteria, cafe, lab, theatre, exam (= theatre: marks stool / behind / mirror / mirrorC),
//          fatigue }, names { ... set name strings for shot o.place },
//   props { TRAY, OJ1, OJ2, SCALPEL, BACKCUT, BOWL, BIN, JAR, CHART, TUBE, CLIP, FORM, HANDG (gloved cartoon hand),
//           ORANGE, CHOCBAR } (free props: set .visible and position them each frame; props0 hides them),
//   props0() (hides every prop above and the fits that come and go, resets head turns, turn cheats and hidden legs; call
//   first in every shot that uses this cast), reach(c, side, worldPoint, redo), reach2(c, R, L, redo), look(c, x, y),
//   backCutShot(t0, o) and backCU(t0, o): the two halves of the back-cut staging (see below) }.
import * as CL from '../../prototypes/ricks-look/clinic1939.js';
import * as HO from '../../prototypes/ricks-look/hospital.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, hold, fx, cam, fromCam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }

// ---------------- sets ----------------
const EXT = X.addSet('a_ext', CL.exterior(THREE, {})), DOCS = X.addSet('a_docs', CL.doctorsRoom(THREE, {})), CAFE = X.addSet('a_cafe', CL.cafeteria(THREE, {}));
const LAB = X.addSet('a_lab', CL.lab(THREE, {})), OR = X.addSet('a_or', CL.theatre1939(THREE, {})), FAT = X.addSet('a_fat', CL.fatigueLab(THREE, {}));
const P = (G, x, y, z) => wp(G, V(x, y, z)), MK = (G, n) => wp(G, G.userData.marks[n]);

// ---------------- cast ----------------
const add = (spec) => X.addCast(makeSticky(THREE, spec));
const YOU = add(CL.youSpec()), YOU_TIRED = add(CL.tiredSpec(CL.youSpec())), YOU_GOWN = add(HO.gownSpec(CL.youSpec(), { gown: '#9fd0f0' }));
const YOU_RUN = add(CL.youSpec({ costume: { base: '#f8f6f0', collar: '#ffffff', trousers: '#2a3a7a', seed: 33 }, sleeve: null, legC: '#2a3a7a' }));
const YOU_OR = add({ ...HO.surgeonSpec(33, { scrubs: '#5cc4a0', cap: '#2fa078' }), hair: '#1a1214' });
const COLLEAGUE = add(CL.colleagueSpec()), COLLEAGUE_OR = add({ ...HO.surgeonSpec(47, { scrubs: '#eef4f2', cap: '#ffffff', gloves: '#e8d8b8' }), glasses: true });
const NURSE = add(CL.nurseSpec()), NURSE2 = add(CL.nurseSpec({ seed: 75, hair: '#e8c060' })), DOC1 = add(CL.doc1Spec()), DOC2 = add(CL.doc2Spec());
const PATIENT = add(CL.patientSpec()), TEEN1 = add(CL.teen1Spec()), TEEN2 = add(CL.teen2Spec());
const ALL = [YOU, YOU_TIRED, YOU_GOWN, YOU_RUN, YOU_OR, COLLEAGUE, COLLEAGUE_OR, NURSE, NURSE2, DOC1, DOC2, PATIENT, TEEN1, TEEN2];
for (const c of [YOU, YOU_TIRED, YOU_RUN]) CL.bowTie(THREE).userData.fit(c);
for (const c of [NURSE, NURSE2]) CL.nurseCap(THREE).userData.fit(c);
const MOUTH = CL.mouthpiece(THREE); MOUTH.userData.fit(YOU_RUN);
const PBAND = HO.bandage(THREE); X.addProp(PBAND); PBAND.scale.setScalar(1.6);

// ---------------- props (free, positioned per frame) ----------------
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const BOWL = P_(CL.fruitBowl(THREE)), BIN = P_(CL.bin(THREE)), JAR = P_(CL.vitJar(THREE)), CHART = P_(CL.foodChart(THREE)), FORM = P_(CL.form(THREE));
const TRAY = P_(CL.tray(THREE)), OJ1 = P_(CL.ojGlass(THREE, { s: 1.35 })), OJ2 = P_(CL.ojGlass(THREE, { s: 1.35 })), TUBE = P_(CL.testTube(THREE)), SCALPEL = P_(CL.scalpel(THREE));
const BACKCUT = P_(CL.backCut(THREE, {})), ARM = P_(CL.roughArm(THREE, {})), LEGR = P_(CL.leg(THREE, { rolled: true })), LEGL = P_(CL.leg(THREE, {}));
const HOSE = P_(CL.hose(THREE, {})), CLIP = P_(CL.clipboard(THREE)), DRAPE = P_(CL.drape(THREE, { d: 1.25 }));
const HANDG = P_(HO.cartoonHand(THREE, { s: 0.42, side: 1, cuff: '#eef4f2', color: '#e8d8b8' })), HANDS = P_(HO.cartoonHand(THREE, { s: 0.36, side: -1, cuff: '#f8f6f0', color: '#e0aaa8' }));
const stick = (len, r, col) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); m.position.y = len / 2; g.add(m); return P_(g); };
const POINTER = stick(0.7, 0.012, '#8a5230'), CRAYON = stick(0.14, 0.014, '#e81a14'), PEN = stick(0.14, 0.008, '#2a2024');
const bite = (geo, col, o = {}) => { const g = new THREE.Group(); const m = new THREE.Mesh(geo, o.mat || new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); g.add(m); return P_(g); };
const CRK = bite(new THREE.BoxGeometry(0.09, 0.015, 0.09), '#f2c878'), CHS = bite(new THREE.BoxGeometry(0.08, 0.06, 0.06), '#ffd23a');
const EGG = bite((() => { const g = new THREE.SphereGeometry(0.035, 14, 12); g.scale(1, 1.3, 1); return g; })(), '#fbf4e4'), CHOCBAR = bite(new THREE.BoxGeometry(0.16, 0.06, 0.022), '#d8262a');
const ORANGE = bite(new THREE.SphereGeometry(0.075, 18, 14), '#ff8a14');
const FORCEPS = stick(0.16, 0.008, '#e8eef4');
const PROPS = [BOWL, BIN, JAR, CHART, FORM, TRAY, OJ1, OJ2, TUBE, SCALPEL, BACKCUT, ARM, LEGR, LEGL, HOSE, CLIP, DRAPE, HANDG, HANDS, POINTER, CRAYON, PEN, CRK, CHS, EGG, CHOCBAR, ORANGE, FORCEPS, PBAND];
// world-space labels: depthTest off, fixed renderOrder, inkShield
const lab = (text, o = {}) => { const s = CL.label(THREE, text, { h: o.h ?? 0.3, fill: o.fill || '#ffffff', bg: o.bg, stroke: o.stroke }); s.material.depthTest = false; s.renderOrder = o.order ?? 40; X.addProp(s); const sh = CL.inkShield(THREE, s); X.addProp(sh); s.userData.shieldCard = sh; return s; };
const showLab = (s, pos, q) => { s.visible = q > 0.01; s.position.copy(pos); s.scale.copy(s.userData.base).multiplyScalar(Math.max(1e-3, q)); s.userData.shieldCard.visible = s.visible; };
const pop = (T0, t, d = 0.18) => { const k = ease(T0 - 0.04, T0 + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T0 - d) * 7) * (k >= 1 ? 1 : 0)); };
const QM = lab('?', { h: 0.42 }), ZZ = lab('Z z z', { h: 0.22, fill: '#ffffff' });
const LABS = [QM, ZZ];

const props0 = () => { for (const o of PROPS) o.visible = false; for (const s of LABS) { s.visible = false; s.userData.shieldCard.visible = false; }
  MOUTH.visible = false; for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.legs.forEach(l => { l.tube.visible = true; l.shoe.visible = true; if (l.boot) l.boot.visible = true; }); } };

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
const look = (c, x = 0, y = 0) => { c.head.rotation.x = x; c.head.rotation.y = clamp(y, -0.5, 0.5); c.root.updateMatrixWorld(true); };
const invY = (Y) => (Y > 1.27 ? Y + 0.13 : Y > 0.92 ? (Y - 0.29) / 0.7 : Y);
function reach(c, s, Wp, redo, extra = {}) { redo(extra); const L = c.body.worldToLocal(Wp.clone()), sg = s === 'r' ? 1 : -1; redo({ ...extra, [s === 'r' ? 'hr' : 'hl']: [(L.x - sg * 0.045) / 0.8, invY(L.y), L.z / 0.55] }); }
function reach2(c, R, L, redo, extra = {}) { redo(extra); const hv = (Wp, sg) => { const q = c.body.worldToLocal(Wp.clone()); return [(q.x - sg * 0.045) / 0.8, invY(q.y), q.z / 0.55]; }; redo({ ...extra, hr: hv(R, 1), hl: hv(L, -1) }); }
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const inHand = (o, c, s = 'r', off = [0, 0, 0], rot = [0, 0, 0]) => { o.visible = true; o.position.copy(hw(c, s)).add(V(...off)); o.rotation.set(...rot); o.updateMatrixWorld(true); };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const kick = (k) => { X.S.at(-1).kicks = k; };
const upd = (G, t, q) => G.userData.update && G.userData.update(t, null, q);

// ---------------- key times ----------------
const T = { surgeon: WT(0, 'surgeon'), boston: WT(0, 'Boston'), and0: WT(0, 'and'), give: WT(0, 'give'), scurvy0: WT(0, 'scurvy'), on0: WT(0, 'on'), purpose: WT(0, 'purpose'),
  b1: TB(1), nineteen: WT(1, 'nineteen'), doctors: WT(1, 'Doctors'), know: WT(1, 'know'), vitamin1: WT(1, 'vitamin'), but1: WT(1, 'but'), healing: WT(1, 'healing'), wound: WT(1, 'wound'),
  b2: TB(2), cut2: WT(2, 'cut'), every: WT(2, 'every'), fruit: WT(2, 'fruit'), veg: WT(2, 'vegetable'), two: WT(2, 'Two'), teens: WT(2, 'teenagers'), sign: WT(2, 'sign'), up: WT(2, 'up'), then2: WT(2, 'then'), caught: WT(2, 'caught'), sneaking: WT(2, 'sneaking'), orange2: WT(2, 'orange'),
  b3: TB(3), crackers: WT(3, 'crackers'), cheese: WT(3, 'cheese'), eggs: WT(3, 'eggs'), chocolate: WT(3, 'chocolate'), bars: WT(3, 'bars'), and3b: WT(3, 'and', 2), operating: WT(3, 'operating'), patients: WT(3, 'patients'),
  b4: TB(4), forty: WT(4, 'forty'), no4: WT(4, 'no'), left4: WT(4, 'left'), blood: WT(4, 'blood'), but4: WT(4, 'But'), feel: WT(4, 'feel'), fine: WT(4, 'fine'),
  b5: TB(5), colleague: WT(5, 'colleague'), cuts: WT(5, 'cuts'), back5: WT(5, 'back'), ten5: WT(5, 'Ten'), it5: WT(5, 'it'), healed5: WT(5, 'healed'), perfectly: WT(5, 'perfectly'),
  b6: TB(6), tiredness: WT(6, 'tiredness'), hits: WT(6, 'hits'), treadmill: WT(6, 'treadmill'), test6: WT(6, 'test'), collapse: WT(6, 'collapse'), pass: WT(6, 'pass'), out6: WT(6, 'out'),
  b7: TB(7), skin: WT(7, 'skin'), rough: WT(7, 'rough'), sandpaper: WT(7, 'sandpaper'), and7: WT(7, 'and'), tiny: WT(7, 'tiny'), bleeds: WT(7, 'bleeds'), appear: WT(7, 'appear'), hairs: WT(7, 'hairs'), legs: WT(7, 'legs'), b8: TB(8) };

// ================= BEAT 0: "You're a surgeon in Boston, and you're about to give yourself scurvy, on purpose." =========
// A1 (0 - 'give'): the cold open in the lab: YOU in his white coat and red bow tie behind the island bench, grinning,
// sweeps the bowl of oranges, lemons, an apple, a lime and a banana across the bench into the bin.
const ISL = MK(LAB, 'island'), BOWLP = ISL.clone().add(V(0.5, 0, 0.08)), BINP = P(LAB, 1.62, 0, 0.18), JARP0 = ISL.clone().add(V(-0.38, 0, 0.12)), YOUL = P(LAB, 0.3, 0, -0.76);
const sweepX = (t) => lerp(BOWLP.x - 0.32, ISL.x + 1.15, ease(0.5, 1.45, t));
const EDGE = ISL.x + 1.26;
const crossT = (off) => { let a = 0.5, b = 1.45; if (sweepX(b) + off < EDGE) return 99; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (sweepX(m) + off < EDGE) a = m; else b = m; } return b; };
const FR = BOWL.userData.fruits.map((f, i) => { const off = 0.14 + 0.05 * (i % 3); return { f, off, tc: crossT(off), i }; });
const fruitAt = (t) => { BOWL.visible = true; BOWL.position.copy(BOWLP); BOWL.rotation.set(0, 0, 0); BOWL.updateMatrixWorld(true);
  for (const q of FR) { const home = q.f.home.clone().add(BOWLP), m = q.f.m; let p;
    if (t < q.tc) { const x = Math.max(home.x, sweepX(t) + q.off), k = clamp((x - home.x) / 0.25); p = V(x, lerp(home.y, ISL.y + 0.08, k), lerp(home.z, home.z * 0.6 + BOWLP.z * 0.4, k)); m.rotation.set(0, 0, -(x - home.x) * 6); }
    else { const k = clamp((t - q.tc) / 0.34), dst = BINP.clone().add(V((q.i % 3 - 1) * 0.06, 0.36 + Math.floor(q.i / 3) * 0.05, ((q.i * 7) % 3 - 1) * 0.05));
      const a = V(EDGE, ISL.y + 0.08, lerp(home.z, BOWLP.z, 0.4)); p = a.clone().lerp(dst, k); p.y += Math.sin(k * Math.PI) * 0.12 - 0.02 * k; m.rotation.set(k * 3, 0, -2 - k * 5); }
    m.position.copy(p.sub(BOWLP)); } };
{ const t0 = 0, t1 = T.give;
  shot(t0, 'in', hold(t0, { tg: P(LAB, 0.8, 1.08, -0.3), w: 2.4, yaw: -12, elev: 12, fov: 40 }, [{ T: T.and0, f: 12, w: 2.05, tg: P(LAB, 0.8, 1.12, -0.35) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); fruitAt(t); BIN.visible = true; BIN.position.copy(BINP); BIN.rotation.set(0, -0.3, 0); JAR.visible = true; JAR.position.copy(JARP0); JAR.rotation.set(0, 0.3, 0);
    const redo = (o) => pl(YOU, YOUL, RY(-8), 'idle', [[0, 'grin'], [T.boston, 'happy'], [T.and0 + 0.1, 'grin']], t, { still: true, k2cam: 0.85, hl: [-0.3, 0.95, 0.25], talk: 0, ...o });
    reach(YOU, 'r', V(sweepX(t) + 0.02, ISL.y + 0.1, BOWLP.z + 0.02), redo); look(YOU, 0.1 * ease(0.4, 0.9, t) * (1 - ease(1.6, 2.0, t)), 0.12 * (1 - ease(1.6, 2.0, t))); },
  S_('a_lab', { focusOn: YOU, dofType: 'ms' }));
  fx(FR.reduce((a, q) => Math.max(a, q.tc), 0) + 0.34, 'dust', () => BINP.clone().add(V(0, 0.5, 0.05)), 0.45); }
// A2 ('give' - beat 1): CU: YOU slides the VITAMIN C jar away on "scurvy", then a fist up and a big grin to camera on "purpose".
{ const t0 = T.give, push = (t) => ease(T.scurvy0 - 0.05, T.scurvy0 + 0.35, t);
  shot(t0, 'in', hold(t0, { tg: P(LAB, -0.35, 1.3, -0.35), w: 1.85, yaw: -4, elev: 6, fov: 40 }, [{ T: T.purpose - 0.03, f: 8, w: 1.35, tg: P(LAB, 0.15, 1.55, -0.6) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); fruitAt(99); BIN.visible = true; BIN.position.copy(BINP); BIN.rotation.set(0, -0.3, 0);
    const jp = JARP0.clone().add(V(-0.36 * push(t), 0, -0.05 * push(t))); JAR.visible = true; JAR.position.copy(jp); JAR.rotation.set(0, 0.3 + push(t) * 0.6, 0);
    const up = ease(T.purpose - 0.12, T.purpose + 0.12, t);
    const redo = (o) => pl(YOU, YOUL, RY(-6), 'idle', [[0, 'smug'], [T.scurvy0, 'grin'], [T.purpose, 'happy']], t, { still: true, k2cam: 0.9, hr: [lerp(0.3, 0.36, up), lerp(0.95, 1.62, up), lerp(0.25, 0.34, up)], ...o });
    if (t < T.purpose - 0.1) reach(YOU, 'l', jp.clone().add(V(0.1, 0.1, 0.02)), redo); else redo({ hl: [-0.3, 0.95, 0.25] });
    look(YOU, -0.04, 0); },
  S_('a_lab', { focusOn: YOU, dofType: 'cu' }));
  fx(T.purpose + 0.06, 'sparkle', () => hw(YOU, 'r').add(V(0.08, 0.12, 0.05)), 0.55); }

// ================= BEAT 1: "It's nineteen thirty nine. Doctors know scurvy comes from missing vitamin C, but not what it
// does to a healing wound." (1939)
// A3 (beat 1 - 'Doctors'): establishing: Boston City Hospital 1939: red brick, the limestone portico and the copper dome,
// a red sedan at the kerb; two nurses stroll by on the pavement, a doctor the other way; a slow crane up.
{ const t0 = T.b1, t1 = WT(1, 'know') - 0.05;
  shot(t0, 'day', hold(t0, fromCam(EXT, { p: V(5.5, 1.7, 24), l: V(-0.3, 8.2, -8) }, 40), [{ at: 0.05, dur: t1 - t0, elev: 15, tg: P(EXT, -0.3, 8.8, -8) }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0();
    X.walkTo(NURSE, P(EXT, -3.4, 0, 1.9), P(EXT, -1.2, 0, 1.9), u, 0, 1, RY(90), 'idle', 'happy', t, { step: 0.55 });
    X.walkTo(NURSE2, P(EXT, -4.4, 0, 2.7), P(EXT, -2.2, 0, 2.7), u, 0, 1, RY(90), 'idle', 'grin', t, { step: 0.55 });
    X.walkTo(DOC1, P(EXT, 3.6, 0, 0.8), P(EXT, 1.6, 0, 0.8), u, 0, 1, RY(-90), 'idle', 'neutral', t, { step: 0.55 }); },
  S_('a_ext', { xf: true, dofType: 'ws', spectK: 0.5 })); }
// A4 ('Doctors' - 'but'): two senior doctors at the big blackboard (SCURVY = NO VITAMIN C), the moustached one taps it
// with his hand on "vitamin"; the one with the head mirror nods. Snap in on "vitamin".
const BC = MK(DOCS, 'boardC');
{ const t0 = WT(1, 'know') - 0.05, t1 = T.but1, tap = (t) => Math.max(0, Math.sin(clamp((t - (T.vitamin1 - 0.15)) / 0.5) * Math.PI));
  shot(t0, 'in', hold(t0, { tg: P(DOCS, -1.15, 1.72, -2.1), w: 3.2, yaw: 0, elev: 4, fov: 40 }, [{ T: T.vitamin1 - 0.04, f: 8, w: 2.75, tg: P(DOCS, -1.15, 1.78, -2.2) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0();
    const p1 = P(DOCS, -2.3, 0, -2.3), tgt = BC.clone().add(V(-0.55, 0.0, 0.05)), rest = [0.3, 0.98, 0.1];
    const redo = (o) => pl(DOC1, p1, RY(25), 'idle', [[0, 'focus'], [T.know, 'smug']], t, { still: true, k2cam: 0.8, hl: [-0.25, 0.98, 0.02], ...o });
    redo({}); const L1 = DOC1.body.worldToLocal(tgt.clone()), hT = [(L1.x - 0.045) / 0.8, invY(L1.y), L1.z / 0.55], k = Math.max(ease(T.know - 0.2, T.know + 0.25, t) * (1 - ease(T.vitamin1 + 0.5, T.vitamin1 + 0.8, t)), 0);
    redo({ hr: [lerp(rest[0], hT[0], k), lerp(rest[1], hT[1], k) - 0.06 * tap(t), lerp(rest[2], hT[2], k) + 0.08 * tap(t)] }); look(DOC1, 0, 0.1);
    pl(DOC2, P(DOCS, -0.05, 0, -2.1), RY(-20), 'nod', [[0, 'neutral'], [T.vitamin1, 'happy']], t, { k2cam: 0.8 }); },
  S_('a_docs', { xf: true, focusOn: DOC1, dofType: 'ms' }));
  fx(T.vitamin1 + 0.08, 'impact', () => BC.clone().add(V(-0.55, 0.02, 0.15)), 0.35); }
// A5 ('but' - beat 2): a patient on the exam couch holds up his bandaged arm; the two doctors on either side lean in, then
// shrug at each other on "healing wound"; a big "?" pops over them.
const COUCH = MK(DOCS, 'couch');
{ const t0 = T.but1, t1 = T.b2, sh = (t) => t > T.healing - 0.05;
  shot(t0, 'in', hold(t0, { tg: COUCH.clone().add(V(0.0, 1.38, 0.15)), w: 2.7, yaw: 6, elev: 5, fov: 40 }, [{ T: T.healing - 0.04, f: 10, w: 2.4 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0();
    pl(PATIENT, COUCH, RY(0), 'sit', [[0, 'worried'], [T.wound, 'sad']], t, { seat: 0.66, k2cam: 0.85, hl: [-0.38, 1.38 + 0.04 * Math.sin(t * 3), 0.3], hr: [0.25, 0.85, 0.25] }); PBAND.visible = true; PBAND.userData.fit(PATIENT, 'l', 0.45); PBAND.scale.setScalar(1.0);
    pl(DOC1, COUCH.clone().add(V(-1.15, 0, 0.3)), RY(35), sh(t) ? 'shrug' : 'lean', [[0, 'focus'], [T.healing, 'sceptical']], t, { k2cam: 0.8 }); look(DOC1, 0, sh(t) ? 0.25 : 0.15);
    pl(DOC2, COUCH.clone().add(V(1.1, 0, 0.32)), RY(-35), sh(t) ? 'shrug' : 'chin', [[0, 'focus'], [T.healing + 0.1, 'worried']], t, { k2cam: 0.8 }); look(DOC2, 0, sh(t) ? -0.25 : -0.12);
    showLab(QM, COUCH.clone().add(V(0.0, 2.22, 0.3)), pop(T.wound, t)); },
  S_('a_docs', { focusOn: PATIENT, dofType: 'ms' })); }

// ================= BEAT 2: "So you cut out every fruit and vegetable. Two teenagers sign up too, then get caught sneaking
// orange juice." (DAY 1)
// A6 (beat 2 - 'Two'): YOU at a food chart on an easel (MY DIET: orange, apple, lemon, carrot, cabbage, tomato) strikes a
// big red X through the fruit and veg with a red crayon, then grins.
const EAS = MK(DOCS, 'easel');
{ const t0 = T.b2, t1 = T.two, xk = (t) => ease(T.cut2 - 0.02, T.veg + 0.2, t);
  shot(t0, 'in', hold(t0, { tg: EAS.clone().add(V(0.45, 1.42, 0.2)), w: 2.3, yaw: -6, elev: 4, fov: 40 }, [{ T: T.every - 0.03, f: 10, w: 1.95, tg: EAS.clone().add(V(0.45, 1.42, 0.2)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); CHART.visible = true; CHART.position.copy(EAS); CHART.rotation.set(0, 0.12, 0); CHART.userData.set(xk(t)); CHART.updateMatrixWorld(true);
    const tip = CHART.userData.tip(xk(t)), pY = EAS.clone().add(V(0.62, 0, 0.42));
    const redo = (o) => pl(YOU, pY, RY(-30), 'idle', [[0, 'focus'], [T.veg + 0.15, 'grin']], t, { still: true, k2cam: 0.75, hr: [0.28, 0.95, 0.08], ...o });
    if (t < T.veg + 0.35) reach(YOU, 'l', tip.clone().add(V(0.02, -0.02, 0.04)), redo); else redo({ hl: [-0.35, 1.3, 0.25] });
    inHand(CRAYON, YOU, 'l', [0, 0, 0], [-1.2, 0, 0.4]); look(YOU, 0.02, t < T.veg + 0.2 ? -0.3 : 0); },
  S_('a_docs', { xf: true, focusOn: YOU, dofType: 'ms' })); }
// A7 ('Two' - 'then'): at the desk: the lanky boy in the blue sweater vest signs the VOLUNTEERS sheet on "sign up"; YOU,
// seated, shakes hands with the girl in the red cardigan.
const DESK = MK(DOCS, 'desk'), DTOP = MK(DOCS, 'deskTop');
{ const t0 = T.two, t1 = T.then2, shake = (t) => (t > T.up - 0.1 ? Math.sin((t - T.up) * 16) * 0.035 * (1 - ease(T.then2 - 0.4, T.then2, t)) : 0);
  const FP = DTOP.clone().add(V(-0.55, 0.004, 0.12)), MEET = DESK.clone().add(V(0.62, 1.0, -0.32));
  shot(t0, 'in', hold(t0, { tg: DESK.clone().add(V(0.0, 1.22, -0.25)), w: 3.1, yaw: 0, elev: 8, fov: 40 }, [{ T: T.sign - 0.03, f: 9, w: 2.75, tg: DESK.clone().add(V(0.0, 1.2, -0.25)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); FORM.visible = true; FORM.position.copy(FP); FORM.rotation.set(0, 0.25, 0);
    const wr = t > T.sign - 0.1 ? V(0.03 * Math.sin(t * 22), 0, 0.02 * Math.cos(t * 11)) : V(0, 0.06 * (1 - ease(T.teens, T.sign - 0.1, t)), 0);
    const redo1 = (o) => pl(TEEN1, DESK.clone().add(V(-1.15, 0, 0.05)), RY(40), 'idle', [[0, 'happy'], [T.sign, 'focus'], [T.up + 0.3, 'grin']], t, { still: true, k2cam: 0.75, hl: [-0.28, 0.95, 0.05], ...o });
    reach(TEEN1, 'r', FP.clone().add(V(0.02, 0.03, 0.02)).add(wr), redo1); TEEN1.body.rotation.x += 0.12; TEEN1.root.updateMatrixWorld(true); inHand(PEN, TEEN1, 'r', [0, -0.03, 0], [0.6, 0, 0.3]);
    const m = MEET.clone().add(V(0, shake(t), 0)), hk = ease(T.teens, T.sign, t);
    const redoY = (o) => pl(YOU, MK(DOCS, 'deskSeat'), RY(10), 'sit', [[0, 'happy'], [T.up, 'grin']], t, { seat: 0.47, still: true, k2cam: 0.85, hl: [-0.2, 1.0, 0.3], ...o });
    redoY({}); { const L = YOU.body.worldToLocal(m.clone()), hT = [(L.x - 0.045) / 0.8, invY(L.y), L.z / 0.55]; redoY({ hr: [lerp(0.25, hT[0], hk), lerp(1.0, hT[1], hk), lerp(0.3, hT[2], hk)] }); }
    const redo2 = (o) => pl(TEEN2, DESK.clone().add(V(1.12, 0, 0.05)), RY(-40), 'idle', [[0, 'grin'], [T.up, 'happy']], t, { still: true, k2cam: 0.75, hr: [0.28, 0.95, 0.05], ...o });
    redo2({}); { const L = TEEN2.body.worldToLocal(m.clone().add(V(0.05, 0, 0))), hT = [(L.x + 0.045) / 0.8, invY(L.y), L.z / 0.55]; redo2({ hl: [lerp(-0.28, hT[0], hk), lerp(0.95, hT[1], hk), lerp(0.05, hT[2], hk)] }); }
    TEEN2.root.position.y += Math.max(0, Math.sin(t * 7)) * 0.025 * (t > T.up ? 1 : 0); TEEN2.root.updateMatrixWorld(true); },
  S_('a_docs', { focusOn: TEEN1, dofType: 'ms' })); }
// A8 ('then' - beat 3): the cafeteria: the two teenagers hunched over their table, sipping big glasses of orange juice;
// YOU strides in behind them on "caught", hands on hips; they freeze, glasses down, guilty faces.
const T1 = MK(CAFE, 't1'), TY = CAFE.userData.marks.tableY;
const teensAtTable = (t, caughtAt, o = {}) => { const ck = caughtAt != null ? ease(caughtAt, caughtAt + 0.18, t) : 0;
  for (const [c, seat, G, ph, sd] of [[TEEN1, 'seat1a', OJ1, 0, 1], [TEEN2, 'seat1b', OJ2, 1.3, -1]]) {
    const sip = 0.5 + 0.5 * Math.sin(t * 3.2 + ph), hr = ck < 0.5 ? [0.1, 1.38 - 0.06 * sip, 0.33] : [0.12, 1.22, 0.42];
    pl(c, MK(CAFE, seat), RY(sd * 12), 'sit', o.ex ? o.ex(c) : [[0, 'smug'], [caughtAt ?? 99, 'shock']], t, { seat: 0.47, still: true, k2cam: 0.85, hr, hl: [-0.2, 1.0, 0.38] });
    c.body.rotation.x = 0.2 * (1 - ck); c.head.rotation.x = 0.12 * (1 - ck) - 0.12 * ck; c.head.rotation.y = sd * -0.25 * ck; c.root.updateMatrixWorld(true);
    inHand(G, c, 'r', [0, -0.12, 0.02], [0, 0, 0]); } };
{ const t0 = T.then2, t1 = T.b3, BH = MK(CAFE, 'behind1');
  shot(t0, 'in', hold(t0, { tg: T1.clone().add(V(0, 1.28, -0.35)), w: 2.75, yaw: 0, elev: 5, fov: 40 }, [{ T: T.caught - 0.02, f: 7, w: 2.35, tg: T1.clone().add(V(0, 1.38, -0.45)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); teensAtTable(t, T.caught + 0.05);
    const a = BH.clone().add(V(1.45, 0, 0)), uu = clamp((t - t0) / (T.caught - t0));
    if (t < T.caught) X.walkTo(YOU, a, BH, uu, 0, 1, 0, 'hips', 'angry', t, { step: 0.85 }); else pl(YOU, BH, 0, 'hips', [[T.caught, 'angry'], [T.orange2, 'sceptical']], t, { still: true, k2cam: 0.9 }); },
  S_('a_cafe', { xf: true, focusOn: TEEN1, dofType: 'ms' }));
  fx(T.caught + 0.05, 'impact', () => T1.clone().add(V(0, 1.95, -0.9)), 0.4); }

// ================= BEAT 3: "You live on crackers, cheese, eggs and chocolate bars, and you keep operating on patients." ==
// A9 (beat 3 - second 'and'): YOU alone at a cafeteria table with a tray: crackers, a cheese wedge, eggs, chocolate bars;
// he picks up each one on its word and munches.
const T2 = MK(CAFE, 't2');
{ const t0 = T.b3, t1 = T.and3b, TRP = T2.clone().add(V(0.0, TY, 0.08)), items = [[T.crackers, CRK, [-0.2, 0.07, 0.0]], [T.cheese, CHS, [-0.06, 0.08, 0.08]], [T.eggs, EGG, [0.12, 0.1, -0.12]], [T.chocolate, CHOCBAR, [0.22, 0.07, 0.05]]];
  shot(t0, 'in', hold(t0, { tg: T2.clone().add(V(0, 1.0, 0.0)), w: 1.75, yaw: 0, elev: 22, fov: 40 }, [{ T: T.crackers - 0.03, f: 9, w: 1.55, tg: T2.clone().add(V(-0.1, 1.02, 0.1)) }, { T: T.chocolate - 0.03, f: 10, w: 1.5, tg: T2.clone().add(V(0.12, 1.02, 0.1)) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); TRAY.visible = true; TRAY.position.copy(TRP); TRAY.rotation.set(0, 0, 0); TRAY.scale.setScalar(1.5); TRAY.updateMatrixWorld(true);
    let cur = -1; items.forEach(([w], i) => { if (t >= w - 0.12) cur = i; });
    const chew = cur >= 0 ? 0.45 * Math.abs(Math.sin(t * 11)) : 0;
    const redo = (o) => pl(YOU, MK(CAFE, 'seat2a'), 0, 'sit', [[0, 'happy'], [T.crackers, 'grin'], [T.chocolate + 0.2, 'happy']], t, { seat: 0.47, still: true, k2cam: 0.9, hl: [-0.22, 1.0, 0.36], talk: chew, ...o });
    if (cur < 0) redo({ hr: [0.25, 1.0, 0.4] });
    else { const [w, it, off] = items[cur], src = TRAY.localToWorld(V(...off)), k = ease(w - 0.12, w + 0.18, t), mouth = YOU.head.getWorldPosition(V(0, 0, 0)).add(V(0.08, -0.16, 0.25));
      redo({}); const mo = YOU.head.getWorldPosition(V(0, 0, 0)).add(V(0.06, -0.2, 0.28)); reach(YOU, 'r', src.clone().lerp(mo, k), redo); void mouth;
      inHand(it, YOU, 'r', [0, 0.02, 0.02], [0.3, 0.4, 0]); } },
  S_('a_cafe', { xf: true, focusOn: YOU, dofType: 'ms' })); }
// A10 (second 'and' - beat 4): the 1939 operating theatre: YOU in a mint gown, cap and mask works over a draped patient
// under the big dome lamp; the nurse hands him forceps on "patients".
{ const t0 = T.and3b, t1 = T.b4, TB_ = MK(OR, 'table');
  shot(t0, 'in', hold(t0, { tg: TB_.clone().add(V(0, 0.4, -0.25)), w: 2.75, yaw: 0, elev: 13, fov: 40 }, [{ T: T.operating - 0.03, f: 9, w: 2.25, tg: TB_.clone().add(V(-0.2, 0.42, -0.3)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0();
    pl(PATIENT, TB_.clone().add(V(0, -0.01, 0.42)), 0, 'lie', 'sleepy', t, { seat: 0.08, lie: 1.42, chin: 0.2, still: true }); PBAND.visible = false;
    DRAPE.visible = true; DRAPE.position.copy(TB_).add(V(0, -0.02, 0.38)); DRAPE.rotation.set(0, 0, 0);
    const wk = (ph) => V(0.04 * Math.sin(t * 9 + ph), 0.03 * Math.abs(Math.sin(t * 7 + ph)), 0.03 * Math.cos(t * 6 + ph));
    const site = TB_.clone().add(V(0.0, 0.12, -0.05));
    const redoY = (o) => pl(YOU_OR, MK(OR, 'surgL'), RY(30), 'idle', [[0, 'focus']], t, { still: true, k2cam: 0.8, ...o }); reach2(YOU_OR, site.clone().add(V(-0.05, 0.02, 0.05)).add(wk(0)), site.clone().add(V(-0.25, 0.04, 0.12)).add(wk(2)), redoY);
    look(YOU_OR, 0.18, 0.15); inHand(SCALPEL, YOU_OR, 'r', [0, -0.02, 0.02], [1.2, 0, 0]);
    const hand = ease(T.patients - 0.25, T.patients + 0.05, t) * (1 - ease(T.patients + 0.45, T.patients + 0.7, t));
    const redoN = (o) => pl(NURSE, MK(OR, 'surgR'), RY(-30), 'idle', [[0, 'focus'], [T.patients, 'happy']], t, { still: true, k2cam: 0.8, hl: [-0.2, 1.0, 0.32], ...o });
    reach(NURSE, 'l', site.clone().add(V(0.2, 0.25, 0.0)).lerp(MK(OR, 'surgR').add(V(-0.3, 1.05, 0.3)), 1 - hand), redoN); inHand(FORCEPS, NURSE, 'l', [0, 0, 0.02], [1.3, 0, 0.3]); },
  S_('a_or', { xf: true, focusOn: YOU_OR, dofType: 'ms' })); }

// ================= BEAT 4: "By day forty one, there's no vitamin C left in your blood. But you feel fine." (DAY 41) =====
// A11 (beat 4 - 'blood'): the lab: the nurse holds a test tube of your blood up by the big VITAMIN C IN BLOOD gauge, YOU
// peers in, hand on chin; the needle sweeps down and hits 0 on "no" (snap in on the gauge), then back out.
const GZ = MK(LAB, 'gauge');
{ const t0 = T.b4, t1 = T.blood - 0.2, tn = T.no4 + 0.12;
  const need = (t) => { const v = lerp(0.58, 0, ease(T.forty, tn, t)); return t < tn ? v : 0.05 * Math.exp(-(t - tn) * 7) * Math.abs(Math.sin((t - tn) * 22)); };
  shot(t0, 'in', hold(t0, { tg: GZ.clone().add(V(-0.05, -0.28, 0.95)), w: 2.65, yaw: 0, elev: 3, fov: 40 }, [{ T: T.no4 - 0.02, f: 8, w: 1.75, tg: GZ.clone().add(V(0.3, -0.05, 0.45)) }, { T: T.left4, f: 14, w: 2.4, tg: GZ.clone().add(V(-0.05, -0.25, 0.9)) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); LAB.userData.gaugeSet(need(t));
    const redoN = (o) => pl(NURSE, MK(LAB, 'nurse'), RY(25), 'idle', [[0, 'focus'], [tn, 'surprised']], t, { still: true, k2cam: 0.8, hl: [-0.25, 0.98, 0.05], ...o });
    reach(NURSE, 'r', GZ.clone().add(V(-0.62, -0.12, 0.45)).add(V(0, 0.02 * Math.sin(t * 3), 0)), redoN); inHand(TUBE, NURSE, 'r', [0, -0.02, 0.02], [0, 0, 0.15]); TUBE.scale.setScalar(1.8);
    pl(YOU, MK(LAB, 'you2'), RY(-30), 'chin', [[0, 'focus'], [tn, 'shock'], [T.blood, 'worried']], t, { k2cam: 0.8 }); look(YOU, 0.0, -0.2); },
  S_('a_lab', { xf: true, focusOn: YOU, dofType: 'ms', dofSeq: [[T.no4, 'insert'], [T.left4 + 0.2, 'ms']] }));
  fx(tn, 'impact', () => GZ.clone().add(V(-0.29, -0.2, 0.06)), 0.4); }
// A12 ('blood' - beat 5): "But you feel fine": YOU flexes both arms and jogs on the spot, grinning; the nurse laughs.
{ const t0 = T.blood - 0.2, t1 = T.b5, PY = P(LAB, -2.7, 0, -1.0);
  shot(t0, 'in', hold(t0, { tg: PY.clone().add(V(0.35, 1.4, -0.1)), w: 2.5, yaw: 8, elev: 4, fov: 40 }, [{ T: T.fine - 0.03, f: 8, w: 1.9, tg: PY.clone().add(V(0.1, 1.55, 0)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const fl = 0.5 + 0.5 * Math.sin(t * 6);
    pl(YOU, PY, RY(5), 'jig', [[0, 'grin'], [T.fine, 'happy']], t, { still: true, k2cam: 0.9, hl: [-0.5, 1.45 + 0.12 * fl, 0.18], hr: [0.5, 1.45 + 0.12 * (1 - fl), 0.18] });
    pl(NURSE, PY.clone().add(V(1.2, 0, -0.6)), RY(-25), 'idle', [[0, 'happy'], [T.fine, 'laugh']], t, { k2cam: 0.8, hl: [-0.08, 1.2 + 0.04 * Math.sin(t * 12), 0.32], hr: [0.08, 1.2 - 0.04 * Math.sin(t * 12), 0.32] }); look(NURSE, 0, -0.2); },
  S_('a_lab', { focusOn: YOU, dofType: 'ms' }));
  fx(T.fine + 0.05, 'sparkle', () => YOU.head.getWorldPosition(V(0, 0, 0)).add(V(0.38, 0.2, 0.1)), 0.6); }

// ================= BEAT 5: "On day ninety, a colleague cuts into your back. Ten days later, it has healed perfectly." (DAY 90)
// Back-cut staging (shared with shots_b.js through X.P033.backCutShot / backCU):
//   backCutShot(t0, o): YOU in a patient gown on the round stool facing the lens, the masked colleague (round glasses)
//     behind his shoulder with a scalpel at his back. o: { cutAt (time the blade goes in; YOU winces), expr (YOU's
//     expression sequence), cexpr (colleague's), ok (time the colleague raises an OK hand), cam: { w, yaw, elev, dy },
//     bursts: [...], xf, nurse: bool (the nurse stands at the left), nexpr }.
//   backCU(t0, o): CU insert of the back (BACKCUT, gown edges both sides): o: { len: fn(t) 0..1 (cut drawn so far),
//     state: fn(t) 0 fresh .. 1 healed, gap: fn(t) 0..1, hand: fn(t) 0..1 (the gloved hand with the scalpel, 0 =
//     out of frame), bursts, xf }.
const STOOL = MK(OR, 'stool'), STY = OR.userData.marks.stoolY;
function stageBackCut(t, o = {}) {
  pl(YOU_GOWN, STOOL, RY(-12), 'sit', E(o.expr || 'worried'), t, { seat: STY, still: true, k2cam: 0.85, hl: [-0.3, 0.72, 0.25], hr: o.hr || [0.3, 0.72, 0.25] }); if (o.look) look(YOU_GOWN, ...o.look);
  const back = YOU_GOWN.root.localToWorld(V(0.12, 1.08, -0.16)), cutK = o.cutAt != null ? ease(o.cutAt - 0.1, o.cutAt + 0.3, t) : 0;
  const okK = o.ok != null ? ease(o.ok - 0.15, o.ok + 0.1, t) : 0;
  const redoC = (q) => pl(COLLEAGUE_OR, MK(OR, 'behind'), RY(-35), 'idle', E(o.cexpr || 'focus'), t, { still: true, k2cam: 0.75, hl: [-0.2, 1.0, 0.25], ...q });
  if (okK > 0.01) { redoC({ hr: [0.42, lerp(1.1, 1.72, okK), 0.32] }); inHand(HANDG, COLLEAGUE_OR, 'r', [0.02, 0.05, 0.03], [0, -0.3, 0]); HANDG.scale.setScalar(0.8); HANDG.userData.pose({ curl: [0.7, 0.75, 0, 0, 0], pinch: 0.9 }); }
  else { reach(COLLEAGUE_OR, 'r', back.clone().add(V(0.0 - 0.18 * cutK, 0.04, -0.02)), redoC); inHand(SCALPEL, COLLEAGUE_OR, 'r', [0, 0, 0], [0.4, 0.9, 1.0]); }
  look(COLLEAGUE_OR, 0.15, -0.2);
  if (o.nurse) pl(NURSE, STOOL.clone().add(V(-1.05, 0, -0.45)), RY(30), 'hold', E(o.nexpr || 'focus'), t, { k2cam: 0.8 }); }
function backCutShot(t0, o = {}) { const c = o.cam || {};
  shot(t0, 'in', hold(t0, { tg: STOOL.clone().add(V(0.32, 1.28 + (c.dy || 0), -0.32)), w: c.w ?? 2.2, yaw: c.yaw ?? -10, elev: c.elev ?? 5, fov: 40 }, o.bursts || [], { push: 0.0016, type: 'ms' }),
    (u, t) => { props0(); stageBackCut(t, o); if (o.act) o.act(u, t); }, S_('a_or', { xf: !!o.xf, focusOn: YOU_GOWN, dofType: 'ms' })); }
const BCP = P(OR, 1.2, 1.2, 1.7);
function backCU(t0, o = {}) {
  shot(t0, 'in', hold(t0, { tg: BCP.clone(), w: 0.95, yaw: 0, elev: 2, fov: 40 }, o.bursts || [], { push: 0.0018, type: 'insert' }),
    (u, t) => { props0(); BACKCUT.visible = true; BACKCUT.position.copy(BCP); BACKCUT.rotation.set(0, 0, 0); BACKCUT.scale.setScalar(0.56); BACKCUT.updateMatrixWorld(true);
      const len = o.len ? o.len(t) : 1; BACKCUT.userData.set(o.state ? o.state(t) : 0, o.gap ? o.gap(t) : 0, len);
      const hk = o.hand ? o.hand(t) : 0; if (hk > 0.01) { const tip = BACKCUT.localToWorld(BACKCUT.userData.cutLine(len)); HANDG.visible = true; HANDG.scale.setScalar(0.42);
        HANDG.position.copy(tip).add(V(0.05 + 0.55 * (1 - hk), 0.06 + 0.25 * (1 - hk), 0.06)); HANDG.rotation.set(0, 0, 0.9); HANDG.userData.pose({ curl: [0.6, 0.7, 0.8, 0.9, 0.9], pinch: 0.8 });
        SCALPEL.visible = true; SCALPEL.position.copy(tip).add(V(0.02 + 0.55 * (1 - hk), 0.03 + 0.25 * (1 - hk), 0.03)); SCALPEL.rotation.set(0, 0, 0.6); SCALPEL.rotation.order = 'YXZ'; SCALPEL.rotation.set(-1.25, 0, 0); SCALPEL.scale.setScalar(1.6); }
      if (o.act) o.act(u, t); }, S_('a_or', { xf: !!o.xf, dofType: 'insert', noFit: true })); }
// A13 (beat 5 - just after 'cuts'): YOU on the stool in a gown, worried; the masked colleague behind him puts the scalpel
// to his back on "cuts": YOU winces.
backCutShot(T.b5, { xf: true, cutAt: T.cuts, expr: [[0, 'worried'], [T.cuts, 'pain']], cexpr: [[0, 'focus']], bursts: [{ T: T.cuts - 0.03, f: 6, wMul: 0.84 }] });
// A13b ('cuts' - 'it'): CU of the back: the gloved hand draws the neat cut with the scalpel, stitches; over "ten days
// later" the red line fades to a pale healed seam.
backCU(T.cuts + 0.16, { len: (t) => ease(T.cuts + 0.1, T.cuts + 0.6, t), state: (t) => ease(T.ten5 + 0.05, T.it5 - 0.1, t), hand: (t) => 1 - ease(T.back5 + 0.2, T.ten5, t),
  bursts: [{ T: T.ten5, f: 14, w: 0.82 }] });
// A14 ('it' - beat 6): back on the stool: YOU grins at the lens, the colleague raises an OK hand on "healed perfectly".
backCutShot(T.it5 - 0.08, { ok: T.healed5, expr: [[0, 'happy'], [T.healed5, 'grin']], cexpr: [[0, 'focus'], [T.healed5, 'happy']], hr: [0.44, 1.5, 0.3], cam: { w: 2.2, yaw: 8 }, bursts: [{ T: T.perfectly - 0.03, f: 8, wMul: 0.86 }] });
fx(T.healed5 + 0.05, 'sparkle', () => hw(COLLEAGUE_OR, 'r').add(V(0.05, 0.15, 0.05)), 0.6);

// ================= BEAT 6: "Then the tiredness hits. On a treadmill test, you collapse and pass out." =================
// A15 (beat 6 - 'treadmill'): YOU (dark rings under his eyes) slumped at his desk, head propped on a hand, yawns on
// "tiredness"; coffee steams beside him.
{ const t0 = T.b6, t1 = T.treadmill, yawn = (t) => Math.sin(clamp((t - T.tiredness + 0.05) / 0.75) * Math.PI);
  shot(t0, 'in', hold(t0, { tg: MK(DOCS, 'deskSeat').add(V(0.05, 1.18, 0.2)), w: 1.9, yaw: 10, elev: 7, fov: 40 }, [{ T: T.tiredness - 0.03, f: 10, w: 1.6 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); const y = yawn(t);
    const redo = (o) => pl(YOU_TIRED, MK(DOCS, 'deskSeat'), RY(8), 'sit', [[0, 'sleepy']], t, { seat: 0.47, still: true, k2cam: 0.9, hr: [0.12, 1.32, 0.36], hl: [-0.22, 1.0, 0.4], talk: 0, ...o });
    redo({}); YOU_TIRED.body.rotation.x = 0.2 - 0.1 * y; YOU_TIRED.head.rotation.z = 0.16 * (1 - y) + 0.03 * Math.sin(t * 1.3); YOU_TIRED.head.rotation.x = 0.12 - 0.2 * y; YOU_TIRED.root.updateMatrixWorld(true);
    if (y > 0.01) { const mo = YOU_TIRED.head.getWorldPosition(V(0, 0, 0)).add(V(0.02, -0.17, 0.3)), rest = YOU_TIRED.handWorld('r', V(0, 0, 0)); const bx = YOU_TIRED.body.rotation.x, hz = YOU_TIRED.head.rotation.z, hx = YOU_TIRED.head.rotation.x;
      reach(YOU_TIRED, 'r', rest.lerp(mo, ease(0, 0.35, y)), redo); YOU_TIRED.body.rotation.x = bx; YOU_TIRED.head.rotation.z = hz; YOU_TIRED.head.rotation.x = hx; YOU_TIRED.root.updateMatrixWorld(true); } },
  S_('a_docs', { xf: true, focusOn: YOU_TIRED, dofType: 'ms' }));
  fx(T.b6 + 0.15, 'steam', () => MK(DOCS, 'deskTop').add(V(-0.25, 0.12, 0.15)), 0.45); }
// A16 ('treadmill' - beat 7): the Harvard Fatigue Lab: YOU (shirt, shorts, bow tie) runs on the belt breathing through a
// mouthpiece on a hose, the scientist with a clipboard watches the dials; on "collapse" his knees go, he falls back on
// the moving belt (kick) and it carries him off the back onto the blue mat, out cold ("Z z z").
const BELT = MK(FAT, 'belt'), BY = FAT.userData.beltY, SPD = 1.9;
{ const t0 = T.treadmill, t1 = T.b7, tc = T.collapse, tf = tc + 0.3;
  const zAt = (t) => Math.max(-2.05, 0.15 - SPD * Math.max(0, t - tf) - 0.25 * ease(tc, tf, t));
  shot(t0, 'in', hold(t0, { tg: BELT.clone().add(V(0.05, 1.3, -0.1)), w: 2.0, yaw: 28, elev: 6, fov: 40 }, [{ T: tc + 0.02, f: 14, w: 3.2, tg: BELT.clone().add(V(0, 0.75, -0.95)), yaw: 15, elev: 22 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); upd(FAT, t, { belt: SPD }); const fk = ease(tc, tf, t), z = zAt(t);
    if (t < tc) { pl(YOU_RUN, BELT, 0, 'run', [[0, 'focus'], [T.test6, 'fever']], t, { still: true, k2cam: 0.85, dist: t * SPD, step: 0.8, dir: 0 }); }
    else { const drop = clamp((-1.32 - z) / 0.3), yy = lerp(BY, 0.12, drop), hy = 0.81;
      const p = V(BELT.x, 0, 0).add(V(0, 0, 0)); p.copy(BELT); p.y = yy; p.z = wp(FAT, V(0, 0, z)).z;
      pl(YOU_RUN, p, 0, 'lie', [[tc, 'shock'], [T.pass, 'sleepy']], t, { still: true, lie: lerp(0, 1.5, fk), seat: lerp(hy, 0.07, fk), chin: 0.3, hl: [-0.45, lerp(1.0, 1.55, fk), 0.3], hr: [0.45, lerp(1.0, 1.6, fk), 0.3] }); }
    const mOn = t < tc + 0.12; MOUTH.visible = mOn; YOU_RUN.root.updateMatrixWorld(true);
    const top = MK(FAT, 'hose'), end = mOn ? MOUTH.userData.tip(V(0, 0, 0)) : top.clone().add(V(0.08, -1.0, 0.15)); HOSE.visible = true; HOSE.userData.set(top, end, mOn ? 0.3 : 0.12);
    pl(DOC1, P(FAT, -1.4, 0, -0.6), RY(35), t < tc + 0.1 ? 'idle' : 'head', [[0, 'focus'], [tc + 0.1, 'shock']], t, { k2cam: 0.8, ...(t < tc + 0.1 ? { hl: [-0.12, 1.15, 0.33], hr: [0.1, 1.05, 0.35] } : {}) });
    if (t < tc + 0.1) { inHand(CLIP, DOC1, 'l', [0.06, 0.1, 0.03], [-0.5, 0.3, 0]); inHand(PEN, DOC1, 'r', [0, 0, 0], [0.8, 0, 0.3]); }
    showLab(ZZ, YOU_RUN.head.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.42 + 0.05 * Math.sin(t * 4), 0.1)), pop(T.pass + 0.1, t)); },
  S_('a_fat', { xf: true, focusOn: YOU_RUN, dofType: 'ms' }));
  kick([[tf + 0.01, 1.4]]); fx(tf + 0.02, 'impact', () => YOU_RUN.root.getWorldPosition(V(0, 0, 0)).add(V(0, 0.45, 0)), 0.5); }

// ================= BEAT 7: "Your skin goes rough like sandpaper, and tiny bleeds appear around the hairs on your legs." (DAY 161)
// A17 (beat 7 - 'and'): CU of YOU's forearm (white sleeve rolled back) resting on the exam couch: the skin goes bumpy and
// rough on "rough"; his other hand rubs it.
{ const t0 = T.b7, t1 = T.and7, AP = MK(DOCS, 'couch').add(V(0.15, 0.71, 0.25));
  shot(t0, 'in', hold(t0, { tg: AP.clone().add(V(0.02, 0.05, 0)), w: 0.82, yaw: 0, elev: 28, fov: 40 }, [{ T: T.sandpaper - 0.03, f: 10, w: 0.66, tg: AP.clone().add(V(0.0, 0.04, 0)) }], { push: 0.0018, type: 'insert' }),
  (u, t) => { props0(); ARM.visible = true; ARM.position.copy(AP).add(V(-0.25, 0.04, 0)); ARM.rotation.set(0, -0.15, 0); ARM.scale.setScalar(0.33); ARM.userData.set(ease(T.rough - 0.05, T.rough + 0.45, t)); ARM.updateMatrixWorld(true);
    const rub = Math.sin(t * 9) * 0.06 * ease(T.rough, T.rough + 0.2, t); HANDS.visible = true; HANDS.position.copy(AP).add(V(-0.02 + rub, 0.1, 0.05)); HANDS.rotation.set(-1.2, 0, -0.3); HANDS.userData.pose({ curl: [0.2, 0.35, 0.4, 0.45, 0.5] }); },
  S_('a_docs', { xf: true, dofType: 'insert' })); }
// A18 ('and' - beat 8): YOU sits on the exam couch with his legs out, one trouser leg rolled up: CU of the hairy shin, tiny
// red dots pop round the hairs on "tiny bleeds appear"; on "hairs" the camera cranes back to his worried face.
{ const t0 = T.and7, t1 = T.b8, CP = MK(DOCS, 'couch').add(V(0.82, 0, 0.0));
  const placeYou = (t) => { pl(YOU, CP, RY(-55), 'sit', [[0, 'worried'], [T.legs, 'sad']], t, { seat: 0.72, still: true, k2cam: 0.7, hl: [-0.3, 0.8, 0.3], hr: [0.32, 0.78, 0.25] }); YOU.legs.forEach(l => { l.tube.visible = false; l.shoe.visible = false; });
    look(YOU, 0.3, -0.25); };
  const legsAt = () => { const hip = CP.clone().add(V(-0.1, 0.74, 0)); for (const [L, dz] of [[LEGR, 0.1], [LEGL, -0.1]]) { L.visible = true; L.position.copy(hip).add(V(0, 0, dz)); L.rotation.set(0, -Math.PI / 2, 0); L.updateMatrixWorld(true); } };
  const FOC = { root: { visible: false }, head: YOU.head }; legsAt(); const SM = LEGR.localToWorld(LEGR.userData.shinMid.clone());
  shot(t0, 'in', hold(t0, { tg: SM.clone(), w: 0.52, yaw: 18, elev: 26, fov: 40 }, [{ T: T.hairs - 0.05, dur: 0.7, w: 2.1, tg: CP.clone().add(V(-0.35, 1.05, 0.05)), yaw: 22, elev: 9 }], { push: 0.0016, type: 'insert' }),
  (u, t) => { props0(); placeYou(t); legsAt(); FOC.root.visible = t > T.hairs + 0.3; LEGR.userData.set(ease(T.tiny - 0.05, T.appear + 0.35, t), 0.55); },
  S_('a_docs', { focusOn: FOC, dofType: 'insert', dofSeq: [[T.hairs + 0.3, 'ms']] })); }

X.P033 = { CL, YOU, YOU_GOWN, YOU_OR, YOU_TIRED, YOU_RUN, COLLEAGUE, COLLEAGUE_OR, NURSE, NURSE2, DOC1, DOC2, PATIENT, TEEN1, TEEN2,
  sets: { exterior: EXT, doctors: DOCS, cafeteria: CAFE, cafe: CAFE, lab: LAB, theatre: OR, exam: OR, fatigue: FAT },
  names: { exterior: 'a_ext', doctors: 'a_docs', cafeteria: 'a_cafe', lab: 'a_lab', theatre: 'a_or', exam: 'a_or', fatigue: 'a_fat' },
  props: { TRAY, OJ1, OJ2, SCALPEL, BACKCUT, BOWL, BIN, JAR, CHART, TUBE, CLIP, FORM, HANDG, ORANGE, CHOCBAR },
  props0, reach, reach2, look, backCutShot, backCU, stageBackCut, teensAtTable };
}
