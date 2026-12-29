// Ep 056 shots, beats 0-5 (0 to TB(6)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t.
// Cast: rigged 3D people (people3d.js) over invisible stickies; the page wraps every frame in P3.steady / P3.settle.
// [0] A1 hook (0 - 'points'): John on the school lawn holding up the giant $700,008.50 cheque, the grey jump jet descending behind
//     him (frame 1 moving); A1c ('points') close on John's grin, the cheque flapping; A1d ('and') he swaps to an open briefcase
//     stuffed with cash on "had the money".
// [1] A2a (xf, 1996) John's dorm: the CRT TV plays the cola advert (rings + POINTS), the camera glides to it; A2b ('Drink', xf) the
//     advert set: the teen swigs a blue can, "+ POINTS" bursts pop; A2c ('and') a T-shirt and sunglasses pop up on pedestals.
// [2] A3a (xf, 'Then') the school: students on the lawn, the jet roars in over the roof; A3b ('teenager') low: the jet descends,
//     papers fly; A3c ('fighter') close: it touches down, the canopy opens, the teen waves; A3d ('The', xf) the TV insert: the jet
//     and 7,000,000 POINTS pop on "Seven".
// [3] A4a John on his bed watching, the TV glow on him; A4b ('John') close: he leans in; A4c ('and') he grabs the catalogue, opens it.
// [4] A5a macro glide down the page; A5b ('short') John's face squinting at it; A5c ('buy') macro: the 10 CENTS line highlights and
//     lifts off the page.
// [5] A6a the calculator: 7000000 x .10 typed key by key; A6b ('is') push to the display, 700,000 rolls up; A7 ('And') the school
//     lawn: John with his cheque under the landed jet, a giant price tag swings in: $ TENS OF MILLIONS.
// Registered for shots_b.js on X.P056: { PJ, sets { school, dorm, studio }, names, JOHN, TEEN, STUDENTS, cast, props { JET, CHQ,
//   CAN, CAT, CALC, CASE, TAG, TEE, SHADES }, helpers { props0, cf, raw, S_, catPose, jetAt, jetStage, ... }, hook { cam(tl), act(tl),
//   shot(t0, T1) }, T }
import * as PJ from '../../prototypes/ricks-look/pepsi1996.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, P3 } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P056 = X.P056 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };

// ---------------- sets ----------------
const add = async (name, f) => X.SETS[name] || X.addSet(name, await f());
const SCH = await add('a_school', () => PJ.school1996(THREE));
const DORM = await add('a_dorm', () => PJ.dorm1996(THREE));
const STU = await add('a_studio', () => PJ.adStudio1996(THREE));
const P = (g, x, y, z) => wp(g, V(x, y, z));
const KW = (x, z, y = 0) => P(SCH, x, y, z), DW = (x, z, y = 0) => P(DORM, x, y, z), SW = (x, z, y = 0) => P(STU, x, y, z);
const SM = SCH.userData.marks, DM = DORM.userData.marks, TM = STU.userData.marks, TV = DORM.userData.tv;
Object.assign(X.P056, { PJ, sets: { school: SCH, dorm: DORM, studio: STU }, names: { school: 'a_school', dorm: 'a_dorm', studio: 'a_studio' } });

// ---------------- cast ----------------
await PJ.loadCast(THREE, P3, ['john', 'teen', 'student:*']);
const mkp = (role, o) => X.addCast(PJ.person(THREE, X.makeSticky, P3, role, o));
const JOHN = mkp('john'), TEEN = mkp('teen'), STUDENTS = [0, 1, 2, 3].map(i => mkp('student', { i }));
const ALL = [JOHN, TEEN, ...STUDENTS];
Object.assign(X.P056, { JOHN, TEEN, STUDENTS, cast: ALL });

// ---------------- props ----------------
const JET = X.addProp(PJ.jumpJet(THREE)), CHQ = X.addProp(PJ.cheque(THREE, { w: 1.1 })), CAN = X.addProp(PJ.colaCan(THREE)), CAT = X.addProp(PJ.catalogue(THREE));
const CALC = X.addProp(PJ.calculator(THREE)), CASE = X.addProp(PJ.briefcase(THREE)), TAG = X.addProp(PJ.priceTag(THREE, '$ TENS OF|MILLIONS', { w: 3.2 }));
const TEE = X.addProp(PJ.tshirt(THREE)), SHADES = X.addProp(PJ.sunglasses(THREE));
const BURSTS = [0, 1, 2].map(() => X.addProp(PJ.label(THREE, '+ POINTS', { h: 0.22, fill: '#ffd23a' })));
BURSTS.forEach(b => b.userData.text('+ POINTS'));
const TAGS2 = [0, 1].map(() => X.addProp(PJ.label(THREE, 'POINTS', { h: 0.13, fill: '#ffd23a' }))); TAGS2.forEach(b => b.userData.text('POINTS'));
const RESULT = X.addProp(PJ.label(THREE, '$700,000', { h: 0.05, fill: '#3ad86a' })); RESULT.userData.text('$700,000');
Object.assign(X.P056, { props: { JET, CHQ, CAN, CAT, CALC, CASE, TAG, TEE, SHADES } });

// ---------------- helpers ----------------
const props0 = () => { for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); } };
const cf = (t0, fn, type = 'ms') => { const f = (sec) => { const b = fn(t0 + sec); return X.frame(b.tg, b.w, b.yaw, b.elev ?? 4, b.fov ?? 40); }; f.sec = true; f.type = type; return f; };
const raw = (t0, fn, type = 'insert') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };   // fn(t) -> { p, l, fov }
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const Q = (ax, ay, az, a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(ax, ay, az), a);
const loc = (c, x, y, z) => c.root.localToWorld(V(x, y, z));
const pop = (T0, t, d = 0.2) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1; };
const lab = (L, p, h, k, aspect = 4) => { L.visible = true; L.position.copy(p); L.scale.set(h * aspect * k, h * k, 1); };
// the hook (B reuses it for a loop ending)
const hookCtx = { G: SCH, john: JOHN, jet: JET, cheque: CHQ, cam };
const hookAct = (tl, o = {}) => { props0(); PJ.hookStage(tl, { ...hookCtx, ...o }); };
const HOOKW = { wind: 0.55, windAt: V(3, 0, 2) };
X.P056.hook = { cam: (tl) => PJ.hookCam(SCH, tl), act: hookAct, ctx: hookCtx,
  shot(t0, T1 = DUR) { shot(t0, 'day', cf(t0, (t) => PJ.hookCam(SCH, t - T1), 'ms'), (u, t) => hookAct(t - T1), S_('a_school', { focusOn: JOHN, dofType: 'ws', ...HOOKW })); } };

// ---------------- key times ----------------
const T = { with0: wt(0, 'with', 0.3), points0: wt(0, 'points', 0.42), one0: wt(0, 'One', 0.5), and0: wt(0, 'and', 0.75), had0: wt(0, 'had', 0.8), money0: wt(0, 'money', 0.9),
  b1: TB(1), drink: wt(1, 'Drink', 0.33), collect: wt(1, 'collect', 0.48), points1: wt(1, 'points', 0.56), and1: wt(1, 'and', 0.62), tshirts: wt(1, 'T-shirts', 0.78), sun1: wt(1, 'sunglasses', 0.85),
  b2: TB(2), aTeen: wt(2, 'a', 0.25, 2), teenager: wt(2, 'teenager', 0.27), lands: wt(2, 'lands', 0.35), fighter2: wt(2, 'fighter', 0.44), outside: wt(2, 'outside', 0.53), school2: wt(2, 'school', 0.6), the2: wt(2, 'The', 0.67, 2), seven2: wt(2, 'Seven', 0.8),
  b3: TB(3), called3: wt(3, 'called', 0.37), it3: wt(3, 'it', 0.66), john3: wt(3, 'John', 0.45), watches: wt(3, 'watches', 0.6), and3: wt(3, 'and', 0.7), reads: wt(3, 'reads', 0.78),
  b4: TB(4), short4: wt(4, 'short', 0.35), buy4: wt(4, 'buy', 0.68), ten4: wt(4, 'ten', 0.82), cents4: wt(4, 'cents', 0.88),
  b5: TB(5), at5: wt(5, 'at', 0.2), ten5: wt(5, 'ten', 0.24), is5: wt(5, 'is', 0.32), dollars5: wt(5, 'dollars', 0.56), and5: wt(5, 'And', 0.66), tens5: wt(5, 'tens', 0.82), b6: TB(6) };
X.P056.T = T;

// ================= BEAT 0: "Try paying for a fighter jet with soda points. One student actually did, and he had the money."
// A1 (0 - 'points'): frame 1. The jet already descending behind John, nozzles blazing, papers swirling; a slow push and arc.
{ const t0 = 0; shot(t0, 'day', cf(t0, (t) => PJ.hookCam(SCH, t), 'ms'), (u, t) => hookAct(t), S_('a_school', { focusOn: JOHN, dofType: 'ws', ...HOOKW })); }
// A1c ('points' - 'and'): close on John's grin, the cheque flapping at the bottom of frame; a slow push.
{ const t0 = T.points0 - 0.05, t1 = T.and0 - 0.05;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(3.0, 2.05, lerp(1.45, 1.5, k)), w: lerp(1.25, 1.0, k), yaw: lerp(100, 108, k), elev: -5, fov: 32 }; }, 'ms'),
  (u, t) => hookAct(t, { expr: [[0, 'grin'], [T.one0 + 0.5, 'smug']] }), S_('a_school', { focusOn: JOHN, dofType: 'ms', ...HOOKW })); }
// A1d ('and' - beat 1): he holds out an open briefcase stuffed with cash; the lid flips open on "had".
{ const t0 = T.and0 - 0.05, t1 = T.b1;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(3.0, 2.15, lerp(1.25, 1.3, k)), w: lerp(1.6, 1.4, k), yaw: lerp(110, 102, k), elev: -4, fov: 32 }; }, 'ms'),
  (u, t) => { props0(); PJ.hookStage(t, { ...hookCtx, cheque: null }); const pj = KW(3.0, 2.0), up = ease(T.had0 - 0.35, T.had0, t), bob = 0.015 * Math.sin(t * 5);
    const y = lerp(0.95, 1.08, up) + bob; JOHN.place(cam, pj, PJ.HOOK.ry, 'idle', [[0, 'smug'], [T.had0, 'grin']], t, { still: true, k2cam: 0.5, hl: [-0.25, y, 0.36], hr: [0.25, y, 0.36], grip: 0.4 });
    CASE.visible = true; CASE.position.copy(loc(JOHN, 0, y - 0.06, 0.38)); CASE.quaternion.copy(JOHN.root.quaternion).multiply(Q(1, 0, 0, lerp(0.2, 0.95, up))); CASE.userData.set({ open: ease(T.had0 - 0.05, T.had0 + 0.3, t) }); },
  S_('a_school', { focusOn: JOHN, dofType: 'ms', ...HOOKW })); }

// ================= BEAT 1: "Pepsi has a new TV advert. Drink Pepsi, collect points, and swap them for T-shirts and sunglasses."
// A2a (xf, beat 1 - 'Drink'): the dorm, daylight; the CRT TV plays the cola advert; the camera glides in toward the screen.
{ const t0 = T.b1, t1 = T.drink - 0.05, tv = DM.tv;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.2, t); return { tg: DW(tv.x, tv.z, tv.y - 0.05), w: lerp(1.9, 0.95, k), yaw: lerp(195, 186, k), elev: lerp(10, 4, k), fov: 40 }; }, 'ms'),
  (u, t) => { props0(); TV.userData.screen((x, w, h) => PJ.tvAd(x, w, h, { mode: 'logo', t, k: ease(t0, t0 + 0.6, t) })); }, S_('a_dorm', { xf: true, dofType: 'fs' })); }
// A2b (xf, 'Drink' - 'and'): the advert set: the teen swigs a blue can; "+ POINTS" bursts pop off it on "collect" and "points".
const teenAt = SW(TM.teen.x, TM.teen.z);
const teenDrink = (t, tSip, o = {}) => { const sip = ease(tSip - 0.25, tSip + 0.1, t) * (1 - ease(tSip + 0.75, tSip + 1.05, t));
  const hr = o.hr || [lerp(0.2, 0.07, sip), lerp(1.08, 1.5, sip), lerp(0.3, 0.16, sip)];
  TEEN.place(cam, teenAt, 0, 'idle', o.ex || [[0, 'happy'], [tSip + 0.9, 'grin']], t, { still: true, k2cam: o.k2cam ?? 0.6, hr, hl: o.point, grip: 0.6 });
  CAN.visible = true; CAN.position.copy(loc(TEEN, hr[0], hr[1] - 0.07, hr[2] + 0.03)); CAN.quaternion.copy(TEEN.root.quaternion).multiply(Q(1, 0, 0, -1.9 * sip)); return sip; };
{ const t0 = T.drink - 0.05, t1 = T.and1 - 0.05;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: SW(0.05, 0.3, lerp(1.35, 1.42, k)), w: lerp(1.6, 1.3, k), yaw: lerp(-14, -4, k), elev: 2, fov: 34 }; }, 'ms'),
  (u, t) => { props0(); teenDrink(t, T.drink + 0.05);
    [T.collect, T.points1, T.points1 + 0.3].forEach((tb, i) => { const k = pop(tb, t, 0.18); if (k <= 0) return; const r = ease(tb, tb + 0.9, t);
      lab(BURSTS[i], SW([0.38, -0.4, 0.42][i], 0.75, [1.35, 1.6, 1.85][i] + 0.25 * r), 0.2, k); BURSTS[i].material.opacity = 1 - ease(tb + 0.7, tb + 1.0, t); }); },
  S_('a_studio', { xf: true, focusOn: TEEN, dofType: 'fs' })); }
// A2c ('and' - beat 2): a T-shirt pops up on the left pedestal on "T-shirts", sunglasses on the right on "sunglasses", each with a
// POINTS tag; the teen points at each in turn; a slow arc.
{ const t0 = T.and1 - 0.05, t1 = T.b2;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: SW(0, 0.1, 1.2), w: lerp(2.5, 2.2, k), yaw: lerp(8, -6, k), elev: 4, fov: 34 }; }, 'fs'),
  (u, t) => { props0(); const pt = ease(T.tshirts - 0.3, T.tshirts, t) * (1 - ease(T.sun1 - 0.3, T.sun1, t)), ps = ease(T.sun1 - 0.3, T.sun1, t);
    teenDrink(t, -9, { point: pt > 0.01 ? [lerp(-0.2, -0.55, pt), lerp(0.95, 1.3, pt), lerp(0.12, 0.3, pt)] : undefined, hr: [lerp(0.2, 0.5, ps), lerp(1.08, 1.3, ps), lerp(0.3, 0.32, ps)], ex: [[0, 'happy'], [T.tshirts, 'grin']], k2cam: 0.5 });
    const kt = pop(T.tshirts, t, 0.25), ks = pop(T.sun1, t, 0.25), spin = t * 1.6;
    if (kt > 0) { TEE.visible = true; TEE.position.copy(SW(TM.pedL.x, TM.pedL.z, TM.pedL.y + 0.36)); TEE.rotation.set(0, Math.sin(spin) * 0.5, 0); TEE.scale.setScalar(kt); lab(TAGS2[0], SW(TM.pedL.x, TM.pedL.z + 0.3, TM.pedL.y + 0.85), 0.13, kt); }
    if (ks > 0) { SHADES.visible = true; SHADES.position.copy(SW(TM.pedR.x, TM.pedR.z, TM.pedR.y + 0.25)); SHADES.rotation.set(0, Math.sin(spin + 1) * 0.6, 0); SHADES.scale.setScalar(2.6 * ks); lab(TAGS2[1], SW(TM.pedR.x, TM.pedR.z + 0.3, TM.pedR.y + 0.85), 0.13, ks); } },
  S_('a_studio', { focusOn: TEEN, dofType: 'fs' })); }

// ================= BEAT 2: "Then, as a joke at the end, a teenager lands a real fighter jet outside his school. The price? Seven million points."
// the jet's approach and landing (school-local), one pure function of t for all three shots
const PAD = SM.pad, T_IN = T.b2 - 0.2, T_HOVER = T.teenager + 0.2, T_DOWN = T.outside + 0.05, T_OPEN = T_DOWN + 0.2;
const jetAt = (t) => { const a = ease(T_IN, T_HOVER, t), d = ease(T_HOVER + 0.1, T_DOWN, t);
  const x = lerp(34, PAD.x, a), z = lerp(-26, PAD.z, a), y = lerp(lerp(17, 9, a), 0, d) + 0.15 * Math.sin(t * 2.4) * (1 - d);
  return { p: KW(x, z, y), yaw: lerp(-2.2, -0.35, ease(T_IN, T_HOVER + 0.4, t)), roll: 0.25 * (1 - a) * a * 4, noz: ease(T_IN + 0.3, T_HOVER, t), gear: ease(T_HOVER, T_HOVER + 0.6, t), glow: 1 - ease(T_DOWN + 0.2, T_DOWN + 0.8, t), d }; };
const jetStage = (t) => { const j = jetAt(t); JET.visible = true; JET.position.copy(j.p); JET.rotation.set(0, j.yaw, j.roll); JET.userData.set({ nozzle: j.noz, glow: j.glow, gear: j.gear, canopy: ease(T_OPEN - 0.1, T_OPEN + 0.4, t), t }); return j; };
const STU_P = [[1.6, -6.6, 0.3], [3.3, -6.0, -0.2], [5.0, -6.8, 0.1], [-0.6, -7.2, 0.4]];
const studentsAt = (t, o = {}) => STUDENTS.forEach((c, i) => { const [x, z, r] = STU_P[i], look = ease(T_IN + 0.3 + 0.1 * i, T_IN + 0.8 + 0.1 * i, t), duck = o.duck ? ease(T_HOVER + 0.2 * i, T_HOVER + 0.4 + 0.2 * i, t) : 0;
  const papers = i % 2 === 0; c.place(cam, KW(x, z), r - 0.7 * look, 'idle', [[0, 'happy'], [T_IN + 0.5 + 0.12 * i, 'surprised'], [T_HOVER + 0.3, 'shock']], t, { still: true, k2cam: 0.35, look3d: 0.4,
    hl: papers ? [-0.18, lerp(1.0, 1.25, duck), 0.3] : undefined, hr: duck > 0.01 && !papers ? [0.2, lerp(1.0, 1.7, duck), 0.15] : undefined });
  c.head.rotation.x = -0.35 * look; c.head.rotation.y = -0.4 * look; });
const WIND2 = (t) => ease(T_HOVER - 0.6, T_HOVER + 0.2, t) * (1 - ease(T_DOWN + 0.4, T_DOWN + 1.2, t));
// A3a (xf, beat 2 - 'a teenager'): low on the lawn toward the school: students by the steps look up as the jet roars in over the
// roof, turning and slowing; the camera tilts up with it.
{ const t0 = T.b2, t1 = T.aTeen - 0.05;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.2, t); return { tg: KW(lerp(6, 1, k), -6, lerp(4.5, 4.0, k)), w: lerp(13, 12, k), yaw: lerp(-8, -14, k), elev: lerp(6, 2, k), fov: 40 }; }, 'ws'),
  (u, t) => { props0(); jetStage(t); studentsAt(t); }, S_('a_school', { xf: true, dofType: 'ws', wind: WIND2, windAt: V(PAD.x, 0, PAD.z) })); }
// A3b ('a teenager' - 'fighter'): low beside the students: the jet hovers down onto the lawn, nozzles blazing, papers fly.
{ const t0 = T.aTeen - 0.05, t1 = T.fighter2 - 0.05;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(lerp(-1.5, -2.2, k), lerp(-3, -2.8, k), lerp(4.0, 3.0, k)), w: lerp(13, 11.5, k), yaw: lerp(-6, 2, k), elev: -3, fov: 46 }; }, 'ws'),
  (u, t) => { props0(); jetStage(t); studentsAt(t, { duck: true }); }, S_('a_school', { dofType: 'ws', wind: WIND2, windAt: V(PAD.x, 0, PAD.z) })); }
// A3c ('fighter' - 'The'): front three-quarter on the cockpit: it touches down, the canopy swings up, the teen inside waves.
// the teen stands up in the open cockpit (legs inside the fuselage) and waves
const teenCockpit = (t) => { if (t < T_OPEN + 0.25) return; const j = jetAt(t), up = ease(T_OPEN + 0.25, T_OPEN + 0.6, t), floor = JET.localToWorld(V(0, lerp(0.75, 1.3, up), 4.0)); const w = ease(T_OPEN + 0.45, T_OPEN + 0.7, t), wave = Math.sin((t - T_OPEN) * 9) * 0.12 * w;
  TEEN.place(cam, floor, j.yaw, 'idle', [[0, 'focus'], [T_OPEN + 0.3, 'grin']], t, { still: true, k2cam: 0.5, hr: [lerp(0.25, 0.4, w) + wave, lerp(1.0, 1.85, w), lerp(0.2, 0.12, w)], hl: [-0.3, 1.1, 0.2], look3d: 0.85 }); };
{ const t0 = T.fighter2 - 0.05, t1 = T.the2 - 0.05;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t), j = jetAt(t); const z = ease(T_OPEN, T_OPEN + 0.7, t), ck = KW(PAD.x, PAD.z, 0).add(V(Math.sin(j.yaw) * 3.8, j.p.y + lerp(2.4, 2.75, z), Math.cos(j.yaw) * 3.8)); return { tg: ck, w: lerp(lerp(4.6, 4.2, k), 2.3, z), yaw: lerp(j.yaw / X.D2R + 56, j.yaw / X.D2R + 44, k), elev: lerp(8, 6, k), fov: 36 }; }, 'fs'),
  (u, t) => { props0(); jetStage(t); teenCockpit(t); studentsAt(t, { duck: true }); }, S_('a_school', { focusOn: TEEN, dofType: 'fs', wind: WIND2, windAt: V(PAD.x, 0, PAD.z) })); }
// A3d (xf, 'The' - beat 3): the dorm TV insert: the advert's last frame, the jet hovering, "7,000,000 POINTS" pops on "Seven"; a slow pull back.
{ const t0 = T.the2 - 0.05, t1 = T.b3, tv = DM.tv;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.2, t); return { tg: DW(tv.x, tv.z, tv.y), w: lerp(0.62, 0.8, k), yaw: 187, elev: 2, fov: 36 }; }, 'insert'),
  (u, t) => { props0(); TV.userData.screen((x, w, h) => PJ.tvAd(x, w, h, { mode: 'jet', t, k: ease(T.seven2 - 0.05, T.seven2 + 0.25, t) })); }, S_('a_dorm', { xf: true, dofType: 'fs' })); }

// ================= BEAT 3: "A twenty one year old student called John Leonard watches it, and reads the small print."
const BEDP = DW(DM.bedFloor.x, DM.bedFloor.z), BED_Y = DM.bed.y;
// the catalogue on the bed beside him, then in his hands at reading height (body space), as one pure function of t
const grabK = (t) => ease(T.and3 - 0.05, T.and3 + 0.45, t), openK = (t) => ease(T.reads - 0.05, T.reads + 0.45, t);
const READ = { y: 0.9, z: 0.36, tilt: -0.8 };
const catPose = (t) => { const g = grabK(t), q = JOHN.root.quaternion.clone(); const pBed = loc(JOHN, -0.42, BED_Y + 0.004, 0.1), pRead = loc(JOHN, 0, READ.y, READ.z);
  const qBed = q.clone().multiply(Q(1, 0, 0, -Math.PI / 2)).multiply(Q(0, 0, 1, 0.3)), qRead = q.clone().multiply(Q(0, 1, 0, Math.PI)).multiply(Q(1, 0, 0, READ.tilt));
  return { p: pBed.lerp(pRead, g), q: qBed.slerp(qRead, g), g }; };
const johnBed = (t, o = {}) => { const g = grabK(t), lean = o.lean ?? 0, g2 = clamp((g - 0.35) / 0.65);
  const hl = g < 0.01 ? [-0.25, 0.62, 0.2] : [lerp(-0.34, -0.19, g), lerp(BED_Y + 0.06, READ.y + 0.06, g), lerp(0.16, READ.z + 0.04, g)], hr = [lerp(0.25, 0.19, g2), lerp(0.62, READ.y + 0.06, g2), lerp(0.22, READ.z + 0.04, g2)];
  JOHN.place(cam, BEDP, 0, 'sit', o.ex || 'neutral', t, { still: true, seat: BED_Y, edge: 0.12, k2cam: 0, hl, hr, grip: 0.35, look3d: o.look3d ?? 0.5 });
  if (lean) JOHN.body.rotation.x = lean; if (o.down) JOHN.head.rotation.x = o.down;
  const c = catPose(t); CAT.visible = true; CAT.position.copy(c.p); CAT.quaternion.copy(c.q); CAT.userData.set({ open: openK(t), hi: o.hi || 0, zoom: o.zoom || 0 }); };
const tvGlow = (t) => TV.userData.screen((x, w, h) => PJ.tvAd(x, w, h, { mode: 'jet', t, k: 1 }));
// A4a (beat 3 - 'called'): from beside the TV: John on the edge of his bed, watching, the TV light flickering on him; a slow push.
{ const t0 = T.b3, t1 = T.called3 - 0.05;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: DW(0.05, -0.95, lerp(0.95, 1.0, k)), w: lerp(2.3, 1.9, k), yaw: lerp(22, 16, k), elev: 4, fov: 44 }; }, 'fs'),
  (u, t) => { props0(); tvGlow(t); johnBed(t, { ex: [[0, 'focus']], down: -0.12, look3d: 0.4 }); }, S_('a_dorm', { focusOn: JOHN, dofType: 'fs' })); }
// A4b ('called' - 'it'): close: he leans in toward the screen, eyes widening.
{ const t0 = T.called3 - 0.05, t1 = T.it3 - 0.05;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: DW(0.0, -0.9, lerp(1.22, 1.2, k)), w: lerp(1.05, 0.85, k), yaw: lerp(10, 6, k), elev: 2, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); tvGlow(t); johnBed(t, { ex: [[0, 'focus'], [T.watches, 'surprised']], lean: 0.12 * ease(t0 + 0.1, T.watches + 0.2, t), down: -0.5, look3d: 0.7 }); }, S_('a_dorm', { focusOn: JOHN, dofType: 'ms' })); }
// A4c ('it' - beat 4): medium: he grabs the catalogue off the bed and flips it open to read.
{ const t0 = T.it3 - 0.05, t1 = T.b4;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: DW(-0.05, -0.8, lerp(0.98, 1.05, k)), w: lerp(1.4, 1.25, k), yaw: lerp(-24, -16, k), elev: 12, fov: 46 }; }, 'ms'),
  (u, t) => { props0(); tvGlow(t); johnBed(t, { ex: [[0, 'focus']], lean: 0.1, down: 0.25 * grabK(t), look3d: 0.2 }); }, S_('a_dorm', { focusOn: JOHN, dofType: 'ms' })); }

// ================= BEAT 4: "Buried in the rules: if you're short of points, you can just buy them, for ten cents each."
// macro on the open page (camera along the page normal), from the items down to the small print
const pageCam = (t, a, b, k, dist) => { const c = catPose(t), W = 0.21, H = 0.28; const pt = (u, v) => V(u * W, v * H, 0).applyQuaternion(c.q).add(c.p);
  const n = V(0, 0, 1).applyQuaternion(c.q), l = pt(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); return { p: l.clone().addScaledVector(n, dist), l, fov: 34 }; };
const HI_V = CAT.userData.hiY / 0.28;
// A5a (beat 4 - 'short'): a slow glide down the right-hand page from the prize pictures to the dense small print.
{ const t0 = T.b4, t1 = T.short4 - 0.05;
  shot(t0, 'in', raw(t0, (t) => pageCam(t, [0.5, 0.62], [0.42, HI_V + 0.06], ease(t0, t1 + 0.2, t), lerp(0.3, 0.2, ease(t0, t1 + 0.2, t)))),
  (u, t) => { props0(); johnBed(t, { lean: 0.1, down: 0.25 }); }, S_('a_dorm', { dofType: 'ws' })); }
// A5b ('short' - 'buy'): low and close on his face over the open catalogue: he squints, then his eyebrows shoot up.
{ const t0 = T.short4 - 0.05, t1 = T.buy4 - 0.05;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: DW(0.0, -0.85, lerp(1.12, 1.15, k)), w: lerp(0.95, 0.8, k), yaw: lerp(-8, -3, k), elev: -6, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); johnBed(t, { ex: [[0, 'focus'], [T.buy4 - 0.25, 'surprised']], lean: 0.1, down: 0.22, look3d: 0.15 }); }, S_('a_dorm', { focusOn: JOHN, dofType: 'ms' })); }
// A5c ('buy' - beat 5): macro: a yellow highlight sweeps along the line on "buy"; on "ten" the line lifts off the page, enlarged.
{ const t0 = T.buy4 - 0.05, t1 = T.b5;
  shot(t0, 'in', raw(t0, (t) => pageCam(t, [0.47, HI_V], [0.5, HI_V + 0.05], ease(t0, t1, t), lerp(0.24, 0.5, ease(T.ten4 - 0.15, T.ten4 + 0.35, t)))),
  (u, t) => { props0(); johnBed(t, { lean: 0.1, down: 0.25, hi: ease(T.buy4, T.buy4 + 0.5, t), zoom: ease(T.ten4 - 0.05, T.ten4 + 0.35, t) }); }, S_('a_dorm', { dofType: 'ws' })); }

// ================= BEAT 5: "Seven million points, at ten cents, is seven hundred thousand dollars. And the jet is worth tens of millions."
const CALCP = DW(DM.calc.x, DM.calc.z, DM.calc.y), CALC_YAW = Math.PI / 2 + 0.25, CE = new THREE.Euler(0, CALC_YAW, 0);
const KEYS = { '7': 0, '0': 16, '.': 17, 'x': 3, '1': 12, '=': 18 };   // key index = row * 4 + col (row 0: 7 8 9 x ... row 4: 0 . = +)
const typeSeq = (() => { const s = [], a = T.b5 + 0.05, b = T.at5 - 0.05; '7000000'.split('').forEach((ch, i) => s.push([lerp(a, b, i / 6), ch]));
  s.push([T.at5 + 0.05, 'x']); ['.', '1', '0'].forEach((ch, i) => s.push([T.ten5 - 0.05 + i * 0.13, ch])); s.push([T.is5, '=']); return s; })();
const calcState = (t) => { let shown = '0', key = -1, cur = '', last = -9;
  for (const [tt, ch] of typeSeq) { if (t < tt) break; last = tt; key = KEYS[ch]; if (ch === 'x') { cur = ''; shown = '7000000'; } else if (ch === '=') cur = ''; else { cur += ch; shown = cur; } }
  if (t - last > 0.1) key = -1;
  if (t >= T.is5) { const k = ease(T.is5 + 0.1, T.dollars5, t); shown = String(Math.round(700000 * k / 10) * 10); }
  return { text: shown, key }; };
const calcStage = (t) => { CALC.visible = true; CALC.position.copy(CALCP); CALC.rotation.copy(CE); CALC.userData.set(calcState(t)); };
const calcPt = (x, y, z) => V(x, y, z).applyEuler(CE).add(CALCP);
// A6a (beat 5 - 'is'): the calculator on the desk, keys clicking down as 7000000 x .10 goes in; a slow glide over it.
{ const t0 = T.b5, t1 = T.is5 - 0.05;
  shot(t0, 'in', raw(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { p: calcPt(lerp(0.06, -0.02, k), lerp(0.3, 0.25, k), lerp(0.24, 0.2, k)), l: calcPt(0, 0.01, -0.005), fov: 36 }; }),
  (u, t) => { props0(); calcStage(t); }, S_('a_dorm', { dofType: 'ws' })); }
// A6b ('is' - 'And'): push in to the display: the answer rolls up to 700000, and "$700,000" pops above it.
{ const t0 = T.is5 - 0.05, t1 = T.and5 - 0.05;
  shot(t0, 'in', raw(t0, (t) => { const k = ease(t0, t1, t); return { p: calcPt(0, lerp(0.24, 0.18, k), lerp(0.1, 0.05, k)), l: calcPt(0, 0.02, -0.045), fov: 36 }; }),
  (u, t) => { props0(); calcStage(t); const k = pop(T.dollars5 - 0.05, t, 0.2); if (k > 0) lab(RESULT, calcPt(0, 0.05, -0.1), 0.028, k); },
  S_('a_dorm', { dofType: 'ws' })); }
// A7 ('And' - beat 6): the school lawn: John holding up his cheque under the landed jet; on "tens" a giant price tag swings in on
// its string from the nose: "$ TENS OF MILLIONS". A slow low orbit.
{ const t0 = T.and5 - 0.05, t1 = T.b6, JY = -0.35, jpos = KW(PAD.x, PAD.z), nose = () => JET.localToWorld(V(0, 1.0, 6.2));
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(PAD.x + 0.6, PAD.z + 6.6, lerp(2.6, 2.9, k)), w: lerp(6.4, 5.8, k), yaw: lerp(-8, -22, k), elev: lerp(-9, -7, k), fov: 44 }; }, 'ws'),
  (u, t) => { props0(); JET.visible = true; JET.position.copy(jpos); JET.rotation.set(0, JY, 0); JET.userData.set({ nozzle: 1, glow: 0, gear: 1, canopy: 0, t });
    const pj = KW(PAD.x + 0.4, PAD.z + 8.6); JOHN.place(cam, pj, -0.25, 'idle', [[0, 'grin'], [T.tens5 + 0.2, 'worried']], t, { still: true, k2cam: 0.6, hl: [-0.42, 1.12, 0.32], hr: [0.42, 1.14, 0.32], grip: 0.2 });
    CHQ.visible = true; CHQ.position.copy(loc(JOHN, 0, 1.13, 0.35)); CHQ.quaternion.copy(JOHN.root.quaternion); CHQ.userData.set({ flap: 0.3, t });
    JOHN.head.rotation.x = -0.25 * ease(T.tens5, T.tens5 + 0.4, t);
    const k = ease(T.tens5 - 0.25, T.tens5 + 0.15, t); if (k > 0) { TAG.visible = true; const sw = t > T.tens5 ? Math.sin((t - T.tens5) * 5) * 0.35 * Math.exp(-(t - T.tens5) * 1.5) : 0, len = lerp(0.3, 2.4, k);
      TAG.position.copy(KW(PAD.x - 1.2, PAD.z + 5.0, 7.2)); TAG.rotation.set(0, Math.atan2(cam.position.x - TAG.position.x, cam.position.z - TAG.position.z), sw); const s = TAG.userData.string; s.scale.y = len; s.position.y = -len / 2; TAG.children[0].position.y = -len - 0.65; TAG.children[0].material.opacity = clamp(k * 2); } },
  S_('a_school', { focusOn: JOHN, dofType: 'ws' })); }
X.P056.helpers = { props0, cf, raw, S_, catPose, jetAt, jetStage, studentsAt, johnBed, teenDrink, loc, pop, lab };
}
