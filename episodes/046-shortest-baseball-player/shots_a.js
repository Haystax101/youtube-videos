// Ep 046 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order;
// every event is keyed to words (WT / TB, with fractional fallbacks) and every animated value is a pure function of t.
// [0] A1  hook: long-lens centre-field view over the pitcher's shoulder: tiny Eddie at the plate (bat up), the catcher and the
//         umpire towering behind him, the packed stand; the pitcher already in his wind-up, the ball sails high over Eddie into the
//         catcher's raised mitt; on "too small" a smooth zoom to Eddie's determined face. A1b ('pitch'): low reverse from Eddie's
//         height: the pitcher on the mound frowns and squints, leans in, rolls the ball in his glove.
// [1] A2a ('the'): a side truck along the third-base line with the ball: the pitcher throws to a normal batter on "throw";
//     A2b ('box'): centre-field view: the glowing strike-zone box draws itself over the plate on "box", the STRIKE ZONE tag on
//         "strike", a pitch zips through it: STRIKE!; A2c ('from'): front three-quarter on the batter: KNEES / CHEST tags with
//         dotted guides to his knees and chest on the words.
// [2] A3a centre-field: BALL 1, BALL 2 (high, low; the counter flips); A3b ('and'): low behind the plate: BALL 3, BALL 4 wide,
//     BALL 4 pops, the batter drops his bat; A3c ('walk'): tracking alongside as he strolls to first base on a dotted glowing path.
// [3] A4a (xf, 1951) the scoreboard: DETROIT's runs keep flipping up, ST. LOUIS 0, paper blowing; A4b ('Browns'): a home batter
//     swings, misses, spins and sits down hard, the near-empty stand behind; A4c ('and'): a glide along the empty stand: a few fans,
//     one asleep, a dog trotting along the front, paper tumbling.
// [4] A5a (xf) the office: Veeck strides past the window to his desk, the camera trucking with him; A5b ('reads'): over the desk:
//     he flips the rule book's pages fast; A5c ('nobody'): close: he stops, eyebrows up, a lightbulb pops, a sly grin.
// [5] A6a Eddie opens the office door and walks in, the camera at his height; A6b ('how'): insert: the PLAYER RULES page, the
//     HEIGHT line highlights and a red "?" pops; A7a ('So'): Veeck slides the contract across, Eddie signs on tiptoe;
//     A7b ('who'): Eddie by the height chart (3 FT 7 IN marker pops), Veeck stoops to shake his hand.
// [6] A8a Veeck demonstrates a deep crouch beside a practice plate, Eddie copies on "crouch", the strike-zone box over the plate
//     shrinks with him; A8b ('his'): closer: the box squashes to a sliver; A8c ('one'): the ruler pops: 1.5 IN; Eddie grins.
// Registered for shots_b.js on X.P046 (before any shot code):
//   X.P046 = { SB (the module), ED (Eddie), PI (pitcher), CA (catcher), UM (umpire), VE (Veeck), BA (normal batter), FANS [2], DOG,
//     cast (all), sets { park, office }, names { park: 'a_park', office: 'a_office' }, props { BALL, BALLS [4], BAT (Eddie's toy bat),
//     BAT2 (full size), ZONE (strike zone, park scale), PATH (dotted path home -> first, in the park), BOOK, CONTRACT, PEN, BULB, MAT },
//     helpers { props0() (call first in every act), cf(t0, fn, type), P(set, x, y, z), pitchAt(t, rel) (place the pitcher on the
//       mound delivering a pitch released at rel), batterStance(c, t, o), crouchPose(k) },
//     hook: { cam(tl), act(tl) (stages Eddie, pitcher, catcher, ump, ball, bat at hook time tl; tl = t - DUR for a loop ending),
//       shot(t0) (pushes the hook shot from t0 to the end) } }
import * as SB from '../../prototypes/ricks-look/browns1951.js';
import { makeDog } from '../../prototypes/sticky-look/animals.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, fx, cam, DUR } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P046 = X.P046 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };

// ---------------- sets ----------------
const add = (name, f) => X.SETS[name] || X.addSet(name, f());
const PARK = add('a_park', () => SB.ballpark1951(THREE, {})); PARK.userData.cam = cam;
const OFF = add('a_office', () => SB.office1951(THREE, {})); OFF.userData.cam = cam;
const P = (g, x, y, z) => wp(g, V(x, y, z));
const KW = (x, z, y = 0) => P(PARK, x, y, z), OW = (x, z, y = 0) => P(OFF, x, y, z);
const PM = PARK.userData.marks, OM = OFF.userData.marks;
Object.assign(X.P046, { SB, sets: { park: PARK, office: OFF }, names: { park: 'a_park', office: 'a_office' } });

// ---------------- cast ----------------
const mk = (spec) => { const c = X.addCast(makeSticky(THREE, spec)); SB.kit(THREE, c); return c; };
const ED = mk(SB.eddieSpec()), ES = mk(SB.eddieSuitSpec()), PI = mk(SB.pitcherSpec()), CA = mk(SB.catcherSpec()), UM = mk(SB.umpSpec()), VE = mk(SB.veeckSpec()), BA = mk(SB.batterSpec(0));
const FANS = [mk(SB.fanSpec(0)), mk(SB.fanSpec(2))];
const DOGA = makeDog(THREE, { fur: '#c8843a', seed: 5 }), DOG = X.addBeast(DOGA.root);
const ALL = [ED, ES, PI, CA, UM, VE, BA, ...FANS];
Object.assign(X.P046, { ED, ES, PI, CA, UM, VE, BA, FANS, DOG, cast: ALL });

// ---------------- props ----------------
const BALL = X.addProp(SB.baseball(THREE)), BALLS = [0, 1, 2, 3].map(() => X.addProp(SB.baseball(THREE)));
const BAT = X.addProp(SB.bat(THREE, { scale: 0.55 })), BAT2 = X.addProp(SB.bat(THREE, { scale: 1 }));
const ZONE = X.addProp(SB.strikeZone(THREE, { tagH: 0.2, countH: 0.32 })), PATH = X.addProp(SB.basePath(THREE));
const BOOK = X.addProp(SB.ruleBook(THREE)), CONTRACT = X.addProp(SB.contract(THREE)), PEN = X.addProp(SB.pen(THREE)), BULB = X.addProp(SB.bulb(THREE));
const MAT = X.addProp((() => { const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-0.22, 0.22); s.lineTo(0.22, 0.22); s.lineTo(0.22, 0); s.lineTo(0, -0.22); s.lineTo(-0.22, 0); s.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f6f4ee', roughness: 0.5 })); g.add(m); g.traverse(q => { q.userData.noCheck = true; }); return g; })());
Object.assign(X.P046, { props: { BALL, BALLS, BAT, BAT2, ZONE, PATH, BOOK, CONTRACT, PEN, BULB, MAT } });

// ---------------- helpers ----------------
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const props0 = () => { for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); }
  if (CA.userData.mask) CA.userData.mask(false); ZONE.userData.set({ glow: 0, label: 0, tags: 0, count: 0, countK: 0, strike: 0, ruler: 0, pulse: 0, fill: 1 }); PATH.userData.set(0); BULB.userData.set(0); };
const glide = (a, b, t0, t1, t) => a.clone().lerp(b, clamp((t - t0) / (t1 - t0)));
const hw = (c, s) => c.handWorld(s, V(0, 0, 0));
const yawOf = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const cf = (t0, fn, type = 'ms') => { const f = (sec) => { const b = fn(t0 + sec); return X.frame(b.tg, b.w, b.yaw, b.elev ?? 4, b.fov ?? 40); }; f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k; };
// the pitcher on the mound delivering a pitch released at rel (facing home; k2cam: cheat toward the lens)
const pitchAt = (t, rel, o = {}) => { const pp = SB.pitchPose(t, rel); pp.k2cam = o.k2cam ?? 0; PI.place(cam, KW(PM.mound.x - 0.05, PM.mound.z + 0.15, PM.mound.y), o.ry ?? 0, 'idle', o.ex || 'focus', t, pp);
  PI.body.rotation.y += -0.35 * pp.wind + 0.3 * pp.thr; PI.root.updateMatrixWorld(true); return pp; };
// a normal right-handed batter in his stance beside the plate, bat up (o.wig: bat waggle; o.drop: bat dropped)
const batterStance = (c, t, o = {}) => { const wig = Math.sin(t * 6 + (o.ph || 0)) * 0.03, p = o.p || KW(PM.batter.x, PM.batter.z);
  c.place(cam, p, o.ry ?? Math.PI / 2 - 0.3, 'idle', o.ex || 'focus', t, { still: true, k2cam: o.k2cam ?? 0.6, hr: [0.2 + wig, 1.5, 0.14], hl: [0.06 + wig, 1.38, 0.18], fl: [-0.2, 0.12, 0.02], fr: [0.2, 0.12, -0.02] });
  c.body.position.y -= 0.05; c.root.updateMatrixWorld(true);
  if (o.bat) { const h = hw(c, 'r').lerp(hw(c, 'l'), 0.5); SB.holdBat(o.bat, h, V(-0.35 + wig, 1, -0.45).applyQuaternion(c.root.quaternion)); } };
const catcherCrouch = (t, o = {}) => { const reach = o.reach || 0, rise = o.rise || 0;
  const cB = lerp(0.42, 0.1, rise); CA.place(cam, KW(PM.catcher.x, PM.catcher.z), Math.PI, 'idle', o.ex || 'focus', t, { still: true, k2cam: o.k2cam ?? 0.7, hl: o.hl || [-0.3, lerp(1.0, 1.8, reach), 0.4], hr: [0.3, 0.9, 0.3], fl: [-0.3, 0.07 + cB, 0.3], fr: [0.3, 0.07 + cB, 0.3] });
  CA.body.position.y -= cB; if (CA.userData.mask) CA.userData.mask(true); CA.root.updateMatrixWorld(true); };
const umpLean = (t, o = {}) => { UM.place(cam, KW(PM.ump.x + 0.3, PM.ump.z), Math.PI, o.pose || 'idle', o.ex || 'focus', t, { still: true, k2cam: o.k2cam ?? 0.7, hl: o.hl || [-0.25, 0.98, 0.3], hr: o.hr || [0.25, 0.98, 0.3], fl: [-0.12, 0.15, 0.05], fr: [0.12, 0.15, 0.05] }); UM.body.rotation.x += 0.18; UM.body.position.y -= 0.08; UM.root.updateMatrixWorld(true); };
// a ball flying from a to b between t0 and t1 with an arc (pure function of t); before t0 hidden unless o.hold, after t1 at b
const flyBall = (b, t, t0, t1, a, z, o = {}) => { if (t < t0) { if (o.hold) b.userData.fly(o.hold, null, 0); else b.visible = false; return; } const k = clamp((t - t0) / (t1 - t0)), p = a.clone().lerp(z, k); p.y += (o.arc || 0) * 4 * k * (1 - k);
  if (t > t1 && o.after) { o.after(b, t - t1); return; } b.userData.fly(p, t < t1 ? z.clone().sub(a).multiplyScalar(1 / (t1 - t0)) : null, t * 30); };
// walking on the spot of a path: at p facing yaw, legs phased by the distance walked
const walkAt = (c, p, yaw, dist, ex, t, o = {}) => { c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw, 0); c.face2cam(cam, o.k2cam ?? 0.8); const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y));
  c.pose(o.run ? 'run' : 'walk', t, { ...o, dir, dist: Math.max(0, dist) }); c.face(ex, t, 0, o); c.root.updateMatrixWorld(true); };
// QA: everything put into something (the page's QA object is created after build; attach on set)
X.INSIDE = X.INSIDE || [];
if (!Object.getOwnPropertyDescriptor(window, 'QA') || Object.getOwnPropertyDescriptor(window, 'QA').configurable) {
  let qa = window.QA; Object.defineProperty(window, 'QA', { configurable: true, get: () => qa, set: (v) => { qa = v; if (v && !v.inside) v.inside = () => X.INSIDE.flatMap(f => f()); } }); }

// ---------------- the hook (A1; reused by B for the loop ending) ----------------
const hookCtx = { G: PARK, eddie: ED, pitcher: PI, catcher: CA, ump: UM, ball: BALL, bat: BAT, cam };
const hookAct = (tl) => { props0(); SB.hookStage(tl, hookCtx); };
const hookCamB = (tl) => SB.hookCam(PARK, tl);
const HOOK_CROWD = { cheer: 0.45, stand: 0.35 };
X.P046.helpers = { props0, cf, P, pitchAt, batterStance, catcherCrouch, umpLean, flyBall, glide, look };
X.P046.hook = { cam: hookCamB, act: hookAct, ctx: hookCtx, crowd: HOOK_CROWD,
  shot(t0) { const T1 = DUR; shot(t0, 'day', cf(t0, (t) => hookCamB(t - T1), 'ws'), (u, t) => hookAct(t - T1), S_('a_park', { focusOn: ED, dofType: 'ws', crowd: HOOK_CROWD })); } };

// ---------------- key times ----------------
const T = { nobody0: wt(0, 'nobody', 0.35), him: wt(0, 'him', 0.64), allowed: wt(0, 'allowed', 0.88),
  b1: TB(1), the1: wt(1, 'the', 0.15), pitcher1: wt(1, 'pitcher', 0.18), throw1: wt(1, 'throw', 0.28), box1: wt(1, 'box', 0.45), strike1: wt(1, 'strike', 0.6), zone1: wt(1, 'zone', 0.63), from1: wt(1, 'from', 0.67), knees: wt(1, 'knees', 0.8), chest: wt(1, 'chest', 0.95),
  b2: TB(2), miss: wt(2, 'Miss', 0.0), four2: wt(2, 'four', 0.15), and2: wt(2, 'and', 0.33), batter2: wt(2, 'batter', 0.42), walk2: wt(2, 'walk', 0.6), first2: wt(2, 'first', 0.7), free2: wt(2, 'free', 0.85),
  b3: TB(3), browns: wt(3, 'Browns', 0.36), worst: wt(3, 'worst', 0.5), and3: wt(3, 'and', 0.66), almost: wt(3, 'almost', 0.85), empty: wt(3, 'empty', 0.92),
  b4: TB(4), veeck: wt(4, 'Veeck', 0.25), reads: wt(4, 'reads', 0.3), book4: wt(4, 'book', 0.4), spots: wt(4, 'spots', 0.5), nobody: wt(4, 'nobody', 0.66), wrote: wt(4, 'wrote', 0.84),
  b5: TB(5), rule5: wt(5, 'rule', 0.1), how5: wt(5, 'how', 0.2), tall5: wt(5, 'tall', 0.24), so5: wt(5, 'So', 0.45), secretly: wt(5, 'secretly', 0.5), signs: wt(5, 'signs', 0.6), eddie5: wt(5, 'Eddie', 0.64), who5: wt(5, 'who', 0.75), three5: wt(5, 'three', 0.82), seven5: wt(5, 'seven', 0.9),
  b6: TB(6), crouch: wt(6, 'crouch', 0.24), his6: wt(6, 'his', 0.4), strike6: wt(6, 'strike', 0.45), one6: wt(6, 'one', 0.6), zone6: wt(6, 'zone', 0.5), half6: wt(6, 'half', 0.75), inches: wt(6, 'inches', 0.82), b7: TB(7) };
X.P046.T = T;

// ================= BEAT 0: "This baseball player was so small, nobody could throw the ball to him. And it was totally allowed."
// A1 (0 - 'nobody'): the hook. The long centre-field lens: tiny Eddie near the centre (bat up), the pitcher's back beside him (never
// in front of him), the catcher and umpire towering behind; the ball released at 0.42 sails high over Eddie into the mitt. Slow push.
{ const t0 = 0, t1 = T.nobody0 - 0.05;
  shot(t0, 'day', cf(t0, (t) => hookCamB(t), 'ws'), (u, t) => hookAct(t), S_('a_park', { focusOn: ED, dofType: 'ws', crowd: HOOK_CROWD }));
  fx(SB.HOOK_CATCH + 0.01, 'impact', () => hw(CA, 'l').add(V(0, 0.08, -0.05)), 0.35); }
// A1b ('nobody' - 'him'): low reverse from Eddie's height: the pitcher on the mound frowns and squints down at the tiny batter, leans in,
// rolls the ball in his glove. A slow push.
{ const t0 = T.nobody0 - 0.05, t1 = T.him - 0.2;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.4, t); return { tg: KW(0.1, -18.3, lerp(1.5, 1.62, k)), w: lerp(2.1, 1.75, k), yaw: lerp(-8, -14, k), elev: -6, fov: 26 }; }, 'ms'),
  (u, t) => { props0(); const lean = ease(t0, t0 + 0.5, t);
    PI.place(cam, KW(PM.mound.x - 0.05, PM.mound.z + 0.15, PM.mound.y), 0, 'idle', [[0, 'sceptical'], [t0 + 0.45, 'angry']], t, { still: true, k2cam: 0.45, hl: [-0.08, 1.12, 0.38], hr: [0.08 + 0.03 * Math.sin(t * 7), 1.1, 0.4], lean: 0.18 * lean });
    PI.head.rotation.x = 0.12 * lean; PI.head.rotation.z = 0.06 * Math.sin(t * 2.2); PI.root.updateMatrixWorld(true);
    BALL.userData.fly(hw(PI, 'r').add(V(0, 0.03, 0.03)), null, t * 4); },
  S_('a_park', { focusOn: PI, dofType: 'ms', crowd: { cheer: 0.5, stand: 0.3 } })); }
// A1c ('him' - beat 1 'the'): behind and beside Eddie at his own height, long lens: his determined face (cheated round to us) and tiny bat
// big in the frame, the pitcher towering on the mound behind him; a slow push and a small arc; a sly smile on "allowed".
{ const t0 = T.him - 0.2, t1 = T.the1 - 0.05;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(PM.batter.x + 0.1, PM.batter.z, lerp(0.86, 0.9, k)), w: lerp(1.15, 0.98, k), yaw: lerp(-6.5, -5.5, k), elev: -2, fov: 8.2 }; }, 'ms'),
  (u, t) => { props0(); hookAct(t); const ex = [[0, 'focus'], [T.allowed - 0.05, 'smug']]; ED.face(ex, t, 0, {}); look(ED, 0, -0.05);
    PI.place(cam, KW(PM.mound.x - 0.05, PM.mound.z + 0.15, PM.mound.y), 0, 'idle', [[0, 'angry'], [T.allowed, 'sceptical']], t, { still: true, k2cam: 0.5, hl: [-0.08, 1.12, 0.38], hr: [0.1 + 0.03 * Math.sin(t * 7), 1.1, 0.4], lean: 0.15 });
    BALL.userData.fly(hw(PI, 'r').add(V(0, 0.03, 0.03)), null, t * 4); },
  S_('a_park', { focusOn: ED, dofType: 'ws', crowd: { cheer: 0.5, stand: 0.35 } })); }

// ================= BEAT 1: "In baseball, the pitcher must throw the ball through a box called the strike zone, from the batter's knees up to his chest."
// A2a ('the' - 'box'): a side truck along the third-base side: the pitcher throws on "throw", the camera tracks the ball to a normal
// batter at the plate; the catcher catches.
const REL1 = T.throw1 + 0.05, ARR1 = REL1 + 0.55;
{ const t0 = T.the1 - 0.05, t1 = T.box1 - 0.25;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(REL1 - 0.1, ARR1 + 0.05, t), k0 = ease(t0, REL1, t); return { tg: KW(lerp(0.1, -0.4, k), lerp(-17.6 + 0.6 * k0, -0.8, k), lerp(1.45, 1.05, k)), w: lerp(2.6, 3.4, k), yaw: lerp(150, 165, k), elev: 5, fov: 34 }; }, 'ws'),
  (u, t) => { props0(); pitchAt(t, REL1, { k2cam: 0.3, ex: 'focus' }); batterStance(BA, t, { bat: BAT2, k2cam: 0.5 }); catcherCrouch(t, { reach: ease(REL1, ARR1, t) * 0.4 }); umpLean(t);
    flyBall(BALL, t, REL1, ARR1, KW(0, -17.2, 1.9), hw(CA, 'l'), { hold: hw(PI, 'r'), arc: 0.15, after: (b) => b.userData.fly(hw(CA, 'l'), null, 0) }); },
  S_('a_park', { focusOn: PI, dofType: 'ws', crowd: { cheer: 0.4, stand: 0.2 } }));
  fx(ARR1 + 0.01, 'impact', () => hw(CA, 'l'), 0.3); }
// A2b ('box' - 'from'): centre-field long lens: the box draws itself over the plate (knees to chest of the batter) on "box", the STRIKE
// ZONE tag on "strike", a pitch zips through the middle of it: STRIKE! (scoreboard-style flash).
const REL2 = T.zone1 + 0.0, ARR2 = REL2 + 0.42;
{ const t0 = T.box1 - 0.25, t1 = T.from1 - 0.05, Z = SB.zoneOf(BA);
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.4, t); return { tg: KW(-0.35, -0.3, lerp(1.0, 0.95, k)), w: lerp(2.7, 2.3, k), yaw: 182.5, elev: 2.2, fov: 3.6 }; }, 'ws'),
  (u, t) => { props0(); pitchAt(t, REL2); batterStance(BA, t, { bat: BAT2, k2cam: 0.75 }); catcherCrouch(t, { reach: 0.3 * ease(REL2, ARR2, t) }); umpLean(t);
    const draw = ease(T.box1 - 0.05, T.box1 + 0.35, t); ZONE.position.copy(KW(0, 0)); ZONE.rotation.set(0, 0, 0);
    ZONE.userData.set({ y0: Z.y0, y1: lerp(Z.y0 + 0.01, Z.y1, draw), glow: draw, label: ease(T.strike1 - 0.05, T.strike1 + 0.2, t), strike: ease(ARR2, ARR2 + 0.15, t), pulse: Math.max(0, 1 - Math.abs(t - ARR2) * 4), cam });
    flyBall(BALL, t, REL2, ARR2, KW(0, -17.2, 1.9), hw(CA, 'l'), { hold: hw(PI, 'r'), arc: 0.05, after: (b) => b.userData.fly(hw(CA, 'l'), null, 0) }); },
  S_('a_park', { focusOn: BA, dofType: 'ws', crowd: { cheer: 0.5, stand: 0.3 } }));
  fx(ARR2 - 0.1, 'sparkle', () => KW(0, 0.0, (Z.y0 + Z.y1) / 2), 0.45); }
// A2c ('from' - beat 2): front three-quarter on the batter from the first-base side: the box over the plate in front of him; KNEES
// and CHEST tags with dotted guides to his knees and chest on the words; he waggles his bat. A slow arc.
{ const t0 = T.from1 - 0.05, t1 = T.b2 - 0.04, Z = SB.zoneOf(BA);
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(-0.4, 0.1, 0.95), w: lerp(2.7, 2.4, k), yaw: lerp(96, 106, k), elev: 3, fov: 30 }; }, 'ms'),
  (u, t) => { props0(); batterStance(BA, t, { bat: BAT2, k2cam: 0.35, ex: [[0, 'focus'], [T.chest + 0.2, 'smug']] }); catcherCrouch(t, { k2cam: 0.4 }); umpLean(t, { k2cam: 0.4 });
    ZONE.position.copy(KW(0, 0)); ZONE.rotation.set(0, 0, 0); ZONE.userData.set({ y0: Z.y0, y1: Z.y1, glow: 1, label: 0, tags: ease(T.knees - 0.1, T.knees + 0.25, t), chestTag: ease(T.chest - 0.1, T.chest + 0.2, t), tagS: 1.6, pulse: 0.5 + 0.5 * Math.sin(t * 6), tagX: -0.75, cam }); },
  S_('a_park', { focusOn: BA, dofType: 'ms', crowd: { cheer: 0.35, stand: 0.2 } })); }

// ================= BEAT 2: "Miss that box four times, and the batter gets to walk to first base for free."
// four pitches, all misses: BALL 1 (high), BALL 2 (low, in the dirt) in the centre-field view; BALL 3 (wide), BALL 4 (high and wide)
// from the first-base side; the counter flips on each arrival.
const ARRS = [0, 1, 2, 3].map(i => lerp(T.b2 + 0.15, T.batter2, i / 3)), RELS = ARRS.map(a => a - 0.4);
const MISS = [[0.05, 0.62], [0.0, -0.28], [0.55, 0.15], [-0.5, 0.5]];   // [x offset, y offset above the chest (or below the knees)] for each ball at the plate
const pitches = (t, o = {}) => { // the pitcher delivering the nearest of RELS (blended between deliveries)
  let i = 0; for (let j = 0; j < RELS.length; j++) if (t > RELS[j] - 0.45) i = j; const a = SB.pitchPose(t, RELS[i]); if (i > 0) { const b = SB.pitchPose(t, RELS[i - 1]), k = ease(RELS[i] - 0.45, RELS[i] - 0.2, t); for (const key of ['hr', 'hl', 'fl', 'fr']) a[key] = a[key].map((v, n) => lerp(b[key][n], v, k)); a.lean = lerp(b.lean, a.lean, k); a.wind = lerp(b.wind, a.wind, k); a.thr = lerp(b.thr, a.thr, k); }
  a.k2cam = o.k2cam ?? 0; PI.place(cam, KW(PM.mound.x - 0.05, PM.mound.z + 0.15, PM.mound.y), 0, 'idle', o.ex || 'focus', t, a); PI.body.rotation.y += -0.35 * a.wind + 0.3 * a.thr; PI.root.updateMatrixWorld(true); };
const ballsAt = (t, Z) => { let n = 0; ARRS.forEach(a => { if (t >= a) n++; }); return n; };
const pitchBalls = (t, Z) => { const mitt = hw(CA, 'l'); BALLS.forEach((b, i) => { const r0 = RELS[i], a0 = ARRS[i], plate = KW(MISS[i][0], 0, i === 1 ? Z.y0 + MISS[i][1] : Z.y1 + MISS[i][1]);
    if (t < r0 || t > a0 + 0.5) { b.visible = false; return; } const k = (t - r0) / (a0 - r0), src = KW(0, -17.2, 1.9);
    if (k <= 1) { const p = src.clone().lerp(plate, k); if (i === 1) p.y = lerp(1.9, plate.y, k) ; b.userData.fly(p, plate.clone().sub(src).multiplyScalar(1 / (a0 - r0)), t * 30); }
    else { const k2 = clamp((t - a0) / 0.22), end = i === 1 ? KW(0.1, 1.0, 0.04) : mitt; const p = plate.clone().lerp(end, k2); if (i === 1) p.y = Math.max(0.05, plate.y + (end.y - plate.y) * k2 + 0.25 * Math.sin(Math.PI * k2)); b.userData.fly(p, k2 < 1 ? end.clone().sub(plate).multiplyScalar(4) : null, t * 30); } }); };
// A3a (beat 2 - 'and'): centre-field: BALL 1 high, BALL 2 low; the box glows; the catcher reaches up, then down.
const CUT3 = ARRS[2] - 0.12;
{ const t0 = T.b2 - 0.04, t1 = CUT3, Z = SB.zoneOf(BA);
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(-0.3, -0.3, 1.0), w: lerp(2.5, 2.3, k), yaw: 182.5, elev: 2.2, fov: 3.6 }; }, 'ws'),
  (u, t) => { props0(); pitches(t); batterStance(BA, t, { bat: BAT2, k2cam: 0.75, ex: [[0, 'focus'], [ARRS[0] + 0.1, 'smug']] });
    const want = ARRS.findIndex(a => a > t - 0.3), ti = want < 0 ? 3 : want, tgt = KW(MISS[ti][0], 0, ti === 1 ? Z.y0 + MISS[ti][1] : Z.y1 + MISS[ti][1]);
    catcherCrouch(t, { reach: ti === 1 ? 0 : 0.6 * ease(RELS[ti], ARRS[ti], t), hl: ti === 1 ? [-0.3, 0.6, 0.55] : undefined }); umpLean(t);
    const n = ballsAt(t); ZONE.position.copy(KW(0, 0)); ZONE.rotation.set(0, 0, 0); ZONE.userData.set({ y0: Z.y0, y1: Z.y1, glow: 1, count: n, countK: n ? ease(ARRS[n - 1], ARRS[n - 1] + 0.15, t) : 0, cam });
    pitchBalls(t, Z); },
  S_('a_park', { focusOn: BA, dofType: 'ws', crowd: { cheer: 0.45, stand: 0.25 } })); }
// A3b ('and' - 'walk'): from the first-base side, front three-quarter on the batter: BALL 3 and BALL 4 whizz wide past the box into the
// catcher's mitt, BALL 4 pops big; he grins, drops his bat and sets off.
const DROP = ARRS[3] + 0.3, WALK0 = T.walk2 - 0.15;
{ const t0 = CUT3, t1 = T.walk2 - 0.2, Z = SB.zoneOf(BA);
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(-0.3, 0.1, 1.05), w: lerp(3.2, 2.9, k), yaw: lerp(100, 108, k), elev: 3, fov: 30 }; }, 'ws'),
  (u, t) => { props0(); pitches(t, { k2cam: 0.3 }); const dk = ease(DROP, DROP + 0.25, t);
    if (t < DROP) batterStance(BA, t, { bat: BAT2, k2cam: 0.45, ex: [[0, 'smug'], [ARRS[3], 'grin']] });
    else { BA.place(cam, KW(PM.batter.x + 0.15 * dk, PM.batter.z), Math.PI / 2 - 0.3 + 0.6 * dk, 'idle', 'grin', t, { still: true, k2cam: 0.5, hr: [lerp(0.2, 0.42, dk), lerp(1.5, 0.8, dk), lerp(0.14, 0.2, dk)], hl: [-0.28, 0.98, 0.05] });
      const bk = ease(DROP, DROP + 0.4, t), b0 = hw(BA, 'r'), rest = KW(PM.batter.x + 0.55, PM.batter.z + 0.35, 0.03); BAT2.visible = true; BAT2.position.copy(b0.clone().lerp(rest, bk)); BAT2.position.y = Math.max(0.03, BAT2.position.y); BAT2.rotation.set(lerp(0, Math.PI / 2, bk), 0.6, lerp(0, 0.4, bk)); BAT2.updateMatrixWorld(true); }
    const want = ARRS.findIndex(a => a > t - 0.3), ti = want < 0 ? 3 : want; catcherCrouch(t, { k2cam: 0.4, reach: 0.4 + 0.3 * ease(RELS[ti], ARRS[ti], t), hl: [MISS[ti][0] < 0 ? 0.1 : -0.55, 1.3 + 0.35 * ease(RELS[ti], ARRS[ti], t), 0.45] }); umpLean(t, { k2cam: 0.4, pose: t > ARRS[3] + 0.15 ? 'idle' : 'idle', hl: t > ARRS[3] + 0.15 ? [-0.5, 1.4, 0.25] : undefined });
    const n = ballsAt(t); ZONE.position.copy(KW(0, 0)); ZONE.rotation.set(0, 0, 0); ZONE.userData.set({ y0: Z.y0, y1: Z.y1, glow: 1, count: n, countK: n ? ease(ARRS[n - 1], ARRS[n - 1] + 0.15, t) * (n === 4 ? 1.35 : 1) : 0, tagS: 1.4, pulse: n === 4 ? Math.max(0, 1 - (t - ARRS[3]) * 3) : 0, cam });
    pitchBalls(t, Z); },
  S_('a_park', { focusOn: BA, dofType: 'ws', crowd: { cheer: 0.6, stand: 0.4 } }));
  fx(ARRS[3] + 0.02, 'sparkle', () => ZONE.position.clone().add(V(0, 1.9, 0)), 0.5); }
// A3c ('walk' - beat 3): tracking alongside as he strolls toward first base on the dotted glowing path, tipping his cap on "free";
// the path runs on ahead to the base, the first-base stand behind.
{ const t0 = T.walk2 - 0.2, t1 = T.b3, dir = V(Math.SQRT1_2, 0, -Math.SQRT1_2), p0 = KW(PM.batter.x + 0.5, PM.batter.z - 0.3), SP = 1.6;
  const pos = (t) => p0.clone().addScaledVector(dir, SP * Math.max(0, t - WALK0));
  shot(t0, 'day', cf(t0, (t) => { const p = pos(t); return { tg: p.clone().add(V(0, 0.95, 0)).addScaledVector(dir, 0.5), w: 2.7, yaw: lerp(118, 128, ease(t0, t1, t)), elev: 4, fov: 34 }; }, 'ms'),
  (u, t) => { props0(); const p = pos(t), tip = ease(T.free2 - 0.25, T.free2 + 0.1, t) * (1 - ease(T.free2 + 0.5, T.free2 + 0.8, t));
    walkAt(BA, p, Math.atan2(dir.x, dir.z), (t - WALK0) * SP, 'happy', t, { k2cam: 0.45, hr: tip > 0.01 ? [0.2, lerp(0.8, 1.9, tip), 0.25] : undefined });
    if (BA.hat) BA.hat.position.y += 0.06 * tip; PATH.position.copy(KW(0, 0)); PATH.userData.set(ease(t0, t0 + 0.6, t));
    BAT2.visible = true; BAT2.position.copy(KW(PM.batter.x + 0.55, PM.batter.z + 0.35, 0.03)); BAT2.rotation.set(Math.PI / 2, 0.6, 0.4); BAT2.updateMatrixWorld(true); },
  S_('a_park', { focusOn: BA, dofType: 'ms', crowd: { cheer: 0.7, stand: 0.5 } })); }

// ================= BEAT 3: "Nineteen fifty one. The Saint Louis Browns are the worst team in the league, and their stadium is almost empty." (1951)
// A4a (xf, beat 3 - 'Browns'): the centre-field scoreboard in a near-empty park: DETROIT's runs keep flipping up inning by inning,
// ST. LOUIS 0 0 0; the camera cranes down the board.
const RUNS = [3, 2, 0, 4, 1, 2, 0, 3, 1];
{ const t0 = T.b3, t1 = T.browns - 0.1;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0 - 0.2, t1 + 0.3, t); return { tg: KW(0, -100.6, lerp(9.0, 7.0, k)), w: lerp(19, 17.2, k), yaw: 0, elev: lerp(4, 1, k), fov: 30 }; }, 'ws'),
  (u, t) => { props0(); const n = 4 + Math.floor(clamp((t - t0) / (t1 - t0)) * 4.99); PARK.userData.board({ a: RUNS.map((v, i) => (i < n ? v : null)), h: RUNS.map((v, i) => (i < n - 1 ? 0 : null)), balls: 0, strikes: 2, outs: 2, msg: 'ST. LOUIS LOSES AGAIN' }); },
  S_('a_park', { xf: true, dofType: 'ws', crowd: { empty: true, cheer: 0.0, hush: 0.4 }, litter: true })); }
// A4b ('Browns' - 'and'): a home batter swings at a pitch, misses by a mile, spins right round and sits down hard; the bat flies; the
// near-empty stand behind him. Front three-quarter from the field side.
const SW = T.worst - 0.05;
{ const t0 = T.browns - 0.1, t1 = T.and3 - 0.05;
  shot(t0, 'day', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: KW(-0.7, 0.1, lerp(1.0, 0.8, k)), w: lerp(3.0, 3.4, k), yaw: lerp(128, 138, k), elev: 5, fov: 32 }; }, 'ms'),
  (u, t) => { props0(); PARK.userData.board({ a: RUNS, h: RUNS.map(() => 0), strikes: 2, outs: 2, msg: 'ST. LOUIS LOSES AGAIN' });
    const sw = ease(SW - 0.12, SW + 0.12, t), spin = ease(SW, SW + 0.55, t), sit = ease(SW + 0.45, SW + 0.75, t), base = Math.PI / 2 - 0.3;
    if (sit < 0.5) { BA.place(cam, KW(PM.batter.x, PM.batter.z), base + spin * Math.PI * 2 * 0.9, 'idle', [[0, 'focus'], [SW + 0.1, 'shock']], t, { still: true, k2cam: lerp(0.6, 0.2, Math.sin(Math.PI * spin)), hr: [lerp(0.2, -0.5, sw), lerp(1.5, 1.1, sw), lerp(0.14, 0.4, sw)], hl: [lerp(0.06, -0.4, sw), lerp(1.38, 1.05, sw), lerp(0.18, 0.4, sw)], fl: [-0.2, 0.12 + 0.3 * sit + 0.1 * Math.sin(Math.PI * spin), 0.02], fr: [0.2, 0.12 + 0.3 * sit, -0.02] });
      BA.body.position.y -= 0.05 + 0.3 * sit; BA.root.updateMatrixWorld(true); }
    else BA.place(cam, KW(PM.batter.x + 0.1, PM.batter.z + 0.15), base + 0.4, 'sit', [[0, 'shock'], [SW + 1.0, 'sad']], t, { seat: 0.16, edge: 0.2, still: true, k2cam: 0.6, hl: [-0.32, 0.5, 0.1], hr: [0.32, 0.5, 0.1] });
    // the bat: in his hands until the end of the swing, then it flies off and lands
    const fly = clamp((t - (SW + 0.2)) / 0.6); if (fly <= 0) { const h = hw(BA, 'r').lerp(hw(BA, 'l'), 0.5); SB.holdBat(BAT2, h, V(lerp(-0.35, 1, sw), lerp(1, 0.2, sw), lerp(-0.45, 0.3, sw)).applyQuaternion(BA.root.quaternion)); }
    else { const a = KW(PM.batter.x, PM.batter.z, 1.0), b = KW(PM.batter.x + 2.6, PM.batter.z - 1.2, 0.03); BAT2.visible = true; BAT2.position.copy(a.lerp(b, fly)); BAT2.position.y += 1.2 * Math.sin(Math.PI * fly); BAT2.rotation.set(fly * 9, 0.4, fly * 4); BAT2.updateMatrixWorld(true); }
    catcherCrouch(t, { k2cam: 0.5, reach: 0.3 }); umpLean(t, { k2cam: 0.5, hl: t > SW + 0.3 ? [-0.5, 1.85, 0.2] : undefined, ex: t > SW + 0.3 ? 'grin' : 'focus' });
    flyBall(BALL, t, SW - 0.3, SW + 0.12, KW(0, -6, 1.3), hw(CA, 'l'), { after: (b) => b.userData.fly(hw(CA, 'l'), null, 0) }); },
  S_('a_park', { focusOn: BA, dofType: 'ms', crowd: { empty: true, cheer: 0.0, hush: 0.5 }, litter: true }));
  fx(SW + 0.75, 'dust', () => KW(PM.batter.x + 0.1, PM.batter.z + 0.15, 0.05), 0.5); fx(SW + 0.08, 'impact', () => hw(CA, 'l'), 0.25); }
// A4c ('and' - beat 4): a glide along the almost-empty grandstand from the field: rows of empty seats, a few fans, one asleep with
// his hat over his eyes; a dog trots along the front of the stand; paper tumbles.
{ const t0 = T.and3 - 0.05, t1 = T.b4, R0 = 17, D = 0.85, Y0 = 1.5, DY = 0.45, D2 = Math.PI / 180;
  const seat = (th, i) => { const rad = R0 + i * D + 0.26; return KW(Math.sin(th * D2) * rad, Math.cos(th * D2) * rad, Y0 + (i - 1) * DY); };
  shot(t0, 'day', cf(t0, (t) => { const k = (t - t0) / (t1 - t0), th = lerp(28, 6, k); return { tg: KW(Math.sin(th * D2) * 17.8, Math.cos(th * D2) * 17.8, 1.9), w: 5.2, yaw: th + 180 + 8, elev: 5, fov: 36 }; }, 'ws'),
  (u, t) => { props0();
    const s1 = seat(14, 2), s2 = seat(4, 4);
    FANS[0].place(cam, s1, 14 * D2 + Math.PI, 'sit', 'sleepy', t, { seat: DY, edge: 0.26, still: true, k2cam: 0.5, hl: [-0.12, 1.0, 0.3], hr: [0.12, 1.0, 0.3] }); FANS[0].head.rotation.z = 0.25 + 0.04 * Math.sin(t * 1.6); FANS[0].head.rotation.x = 0.2; FANS[0].root.updateMatrixWorld(true);
    FANS[1].place(cam, s2, 4 * D2 + Math.PI, 'sit', [[0, 'bored'], [t0 + 1.0, 'sad']], t, { seat: DY, edge: 0.26, still: true, k2cam: 0.6, hl: [-0.1, 1.45, 0.35], hr: [0.25, 1.0, 0.25] });
    const dk = (t - t0) / (t1 - t0), dth = lerp(32, 2, dk), dp = KW(Math.sin(dth * D2) * 15.6, Math.cos(dth * D2) * 15.6, 0); DOG.visible = true; DOG.position.copy(dp); DOG.rotation.y = (dth - 90) * D2; DOGA.pose('trot', t, {}); if (DOGA.face) DOGA.face('happy', t); DOGA.face2cam(cam); DOG.updateMatrixWorld(true); },
  S_('a_park', { dofType: 'ws', crowd: { empty: true, cheer: 0.0, hush: 0.2 }, litter: true }));
  fx(t0 + 0.5, 'steam', () => FANS[0].head.getWorldPosition(V(0, 0, 0)).add(V(0.2, 0.3, 0)), 0.3); }

// ================= BEAT 4: "Their new owner, Bill Veeck, reads the rule book and spots something nobody ever wrote down."
// A5a (xf, beat 4 - 'reads'): the office: Veeck strides past the big window to his desk, grinning, the camera trucking with him.
{ const t0 = T.b4, t1 = T.reads - 0.05, a = OW(-1.9, -2.3), b = OW(OM.veeck.x, OM.veeck.z);
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0 - 0.1, t1 + 0.2, t), p = a.clone().lerp(b, k); return { tg: p.add(V(0, 1.25, 0)), w: 2.9, yaw: lerp(14, 4, k), elev: 4, fov: 36 }; }, 'ms'),
  (u, t) => { props0(); const k = ease(t0 - 0.1, t1 - 0.15, t), moving = k < 0.999;
    VE.walkTo(cam, a, b, k, 0, 1, 0, 'idle', [[0, 'grin'], [T.veeck, 'happy']], t, { k2cam: 0.6 });
    BOOK.visible = true; BOOK.position.copy(OW(OM.book.x - 0.3, OM.book.z - 0.05, OM.book.y)); BOOK.rotation.set(0, 0.3, 0); BOOK.userData.set({ open: 0 }); },
  S_('a_office', { xf: true, focusOn: VE, dofType: 'ms' })); }
// A5b ('reads' - 'nobody'): over the desk: Veeck leans in and flips the thick rule book's pages fast, eyes scanning; the camera pushes.
{ const t0 = T.reads - 0.05, t1 = T.nobody - 0.12;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: OW(0, OM.desk.z - 0.3, lerp(1.15, 1.08, k)), w: lerp(2.1, 1.7, k), yaw: lerp(-14, -6, k), elev: lerp(14, 10, k), fov: 34 }; }, 'ms'),
  (u, t) => { props0(); const op = ease(t0, t0 + 0.3, t);
    BOOK.visible = true; BOOK.position.copy(OW(OM.book.x, OM.book.z, OM.book.y)); BOOK.rotation.set(0, Math.PI, 0); BOOK.userData.set({ open: op, flip: Math.max(0, (t - t0 - 0.3) * 5.5) });
    const bp = BOOK.position.clone(), fl = Math.sin(t * 34.5);
    VE.place(cam, OW(OM.veeck.x, OM.veeck.z - 0.05), 0, 'idle', [[0, 'focus'], [t0 + 0.7, 'sceptical']], t, { still: true, k2cam: 0.6, lean: 0.0, hl: [-0.3, 0.86, 0.5], hr: [0.12 + 0.08 * fl, 0.86 + 0.04 * Math.abs(fl), 0.55] });
    VE.body.rotation.x += 0.12; VE.head.rotation.x = 0.22; VE.head.rotation.y = 0.12 * Math.sin(t * 9); VE.root.updateMatrixWorld(true); },
  S_('a_office', { focusOn: VE, dofType: 'ms' })); }
// A5c ('nobody' - beat 5): close on Veeck: he stops dead, eyebrows up, a lightbulb pops over his head, then a sly grin.
{ const t0 = T.nobody - 0.12, t1 = T.b5;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t), h = VE.head.getWorldPosition(V(0, 0, 0)); return { tg: h.add(V(0, 0.12, 0)), w: lerp(1.5, 1.3, k), yaw: lerp(-8, 2, k), elev: 3, fov: 34 }; }, 'cu'),
  (u, t) => { props0(); const up = ease(t0, t0 + 0.15, t);
    BOOK.visible = true; BOOK.position.copy(OW(OM.book.x, OM.book.z, OM.book.y)); BOOK.rotation.set(0, Math.PI, 0); BOOK.userData.set({ open: 1, flip: 0 });
    VE.place(cam, OW(OM.veeck.x, OM.veeck.z - 0.05), 0, 'idle', [[0, 'surprised'], [T.wrote - 0.1, 'smug']], t, { still: true, k2cam: 0.7, hl: [-0.3, 0.86, 0.5], hr: [lerp(0.2, 0.36, up), lerp(0.86, 1.5, up), lerp(0.5, 0.3, up)] });
    VE.body.rotation.x += lerp(0.12, 0.02, up); VE.head.rotation.x = lerp(0.18, -0.08, up); VE.root.updateMatrixWorld(true);
    BULB.position.copy(VE.head.getWorldPosition(V(0, 0, 0)).add(V(0.05, 0.62, 0))); BULB.userData.h = 0.5; BULB.userData.set(ease(T.nobody + 0.05, T.nobody + 0.3, t)); },
  S_('a_office', { focusOn: VE, dofType: 'cu' }));
  fx(T.nobody + 0.12, 'sparkle', () => VE.head.getWorldPosition(V(0, 0, 0)).add(V(0.05, 0.62, 0.05)), 0.5); }

// ================= BEAT 5: "There's no rule about how tall a player has to be. So he secretly signs Eddie Gaedel, who is three foot seven." (3 FT 7 IN)
// A6b (beat 5 - 'tall'): insert: the rule book open at PLAYER RULES; from "rule" a yellow highlight sweeps the empty HEIGHT line and on
// "tall" a red "?" pops; the camera drifts down over the page.
{ const t0 = T.b5, t1 = T.tall5 + 0.1;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: OW(OM.book.x + 0.02, OM.book.z + 0.0, OM.book.y + 0.03), w: lerp(0.6, 0.5, k), yaw: lerp(8, -4, k), elev: lerp(60, 68, k), fov: 30 }; }, 'insert'),
  (u, t) => { props0(); BOOK.visible = true; BOOK.position.copy(OW(OM.book.x, OM.book.z, OM.book.y)); BOOK.rotation.set(0, 0, 0); BOOK.userData.set({ open: 1, flip: Math.max(0, 0.999 - (t - t0) * 2.5), hi: ease(T.rule5, T.tall5 + 0.1, t) }); },
  S_('a_office', { dofType: 'insert' })); }
// A6a ('tall' - 'So'): the door swings open and Eddie, in his little suit and homburg, strides in; the camera at his height, tracking.
{ const t0 = T.tall5 + 0.1, t1 = T.so5 + 0.25, a = OW(OM.doorOut.x - 0.4, OM.doorOut.z), b = OW(1.75, 0.6), DOOR0 = t0 - 0.25;
  shot(t0, 'in', cf(t0, (t) => { const p = a.clone().lerp(b, ease(t0 - 0.15, t1 + 0.25, t)); return { tg: p.add(V(0, 0.6, 0)), w: 1.55, yaw: lerp(-56, -66, ease(t0, t1, t)), elev: 2, fov: 36 }; }, 'ms'),
  (u, t) => { props0(); const k = ease(t0 - 0.15, t1 + 0.25, t); ES.walkTo(cam, a, b, k, 0, 0.999, -Math.PI / 2, 'idle', [[0, 'focus'], [t0 + 0.6, 'smug']], t, { k2cam: 0.55 }); },
  S_('a_office', { focusOn: ES, dofType: 'ms', door: (t) => ease(DOOR0, DOOR0 + 0.4, t) })); }
// A7a ('So' - 'who'): at the end of the desk: Veeck glances round (secretly), slides the contract over; Eddie, on tiptoe at the desk end,
// signs with a flourish on "signs".
{ const t0 = T.so5 + 0.25, t1 = T.who5 - 0.05, SLIDE0 = t0 - 0.1, SLIDE1 = t0 + 0.35, SIGN0 = T.signs - 0.05, SIGN1 = T.eddie5 + 0.45, DZ = OM.desk.z;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: OW(0.85, DZ + 0.1, lerp(0.92, 0.86, k)), w: lerp(1.6, 1.4, k), yaw: lerp(26, 16, k), elev: 6, fov: 40 }; }, 'ms'),
  (u, t) => { props0(); const sl = ease(SLIDE0, SLIDE1, t), sg = clamp((t - SIGN0) / (SIGN1 - SIGN0)), lk = Math.sin(clamp((t - t0 + 0.3) / 0.8) * Math.PI * 2) * 0.45 * (1 - ease(SIGN0 - 0.3, SIGN0, t));
    const cp = OW(lerp(0.1, 0.72, sl), DZ + lerp(-0.12, 0.12, sl), OM.desk.y + 0.004); CONTRACT.visible = true; CONTRACT.position.copy(cp); CONTRACT.rotation.set(0, lerp(0.4, Math.PI / 2 + 0.15, sl), 0); CONTRACT.userData.set({ sign: sg });
    VE.place(cam, OW(0.3, OM.veeck.z - 0.05), 0.35, 'idle', [[0, 'smug'], [SIGN0, 'grin']], t, { still: true, k2cam: 0.6, hr: [0.2 + 0.25 * (1 - sl), 0.84 + 0.05 * Math.sin(t * 3), 0.45 + 0.1 * sl], hl: [-0.3, 0.86, 0.4] });
    VE.body.rotation.x += 0.1; VE.head.rotation.y = lk; VE.root.updateMatrixWorld(true);
    const tip = ease(SIGN0 - 0.4, SIGN0 - 0.1, t), wr = Math.sin(t * 22) * 0.05 * (sg > 0 && sg < 1 ? 1 : 0);
    ES.place(cam, OW(1.2, DZ + 0.12), -Math.PI / 2, 'idle', [[0, 'focus'], [SIGN1, 'happy']], t, { still: true, k2cam: 0.55, hr: [0.12 + wr, lerp(1.0, 1.45, tip), lerp(0.2, 0.55, tip)], hl: [-0.22, lerp(0.98, 1.38, tip), lerp(0.1, 0.45, tip)], fl: [-0.1, 0.05 + 0.1 * tip, 0.0], fr: [0.1, 0.05 + 0.1 * tip, 0.0] });
    ES.body.position.y += 0.1 * tip; ES.root.updateMatrixWorld(true);
    PEN.visible = true; if (t < SIGN0 - 0.35) { PEN.position.copy(OW(0.55, DZ + 0.3, OM.desk.y + 0.008)); PEN.rotation.set(Math.PI / 2, 0, 1.2); }
    else { const nib = cp.clone().add(V(0.09, 0.004, 0.1 - 0.17 * sg)); const h = hw(ES, 'r'); PEN.position.copy(t < SIGN0 ? OW(0.55, DZ + 0.3, OM.desk.y + 0.008).lerp(nib, ease(SIGN0 - 0.35, SIGN0, t)) : nib); PEN.lookAt(h); PEN.rotateX(Math.PI / 2); }
    PEN.updateMatrixWorld(true); },
  S_('a_office', { focusOn: ES, dofType: 'ms' }));
  fx(SIGN1 - 0.05, 'sparkle', () => OW(0.72, DZ + 0.12, OM.desk.y + 0.08), 0.3); }
// A7b ('who' - beat 6): Eddie backs up to the height chart: the red 3 FT 7 IN marker pops level with the top of his head on "three";
// Veeck comes round and stoops to shake his hand. Camera at Eddie's height.
{ const t0 = T.who5 - 0.05, t1 = T.b6;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: OW(OM.chart.x - 0.3, OM.chart.z + 0.1, 0.82), w: lerp(2.3, 2.0, k), yaw: lerp(-10, 4, k), elev: 1, fov: 34 }; }, 'ms'),
  (u, t) => { props0(); const sh = ease(T.seven5 - 0.25, T.seven5 + 0.05, t), pump = Math.sin(t * 16) * 0.04 * sh;
    ES.place(cam, OW(OM.chart.x, OM.chart.z - 0.12), 0, 'idle', [[0, 'happy'], [T.three5, 'grin']], t, { still: true, k2cam: 0.5, hr: [0.24 + 0.08 * sh, lerp(0.8, 1.3, sh) + pump * 3, lerp(0.1, 0.45, sh)], hl: [-0.28, 0.92, 0.05] });
    const vp = OW(OM.chart.x - 0.9, OM.chart.z + 0.15); VE.place(cam, vp, 0.9, 'idle', [[0, 'happy'], [T.seven5, 'grin']], t, { still: true, k2cam: 0.55, hl: [-0.28, 0.98, 0.0], hr: [0.3, lerp(0.95, 0.8, sh) + pump, lerp(0.2, 0.55, sh)] });
    VE.body.rotation.x += 0.28 * sh; VE.head.rotation.x = 0.1 * sh; VE.root.updateMatrixWorld(true); },
  S_('a_office', { focusOn: ES, dofType: 'ms', chart: (t) => ease(T.three5 - 0.05, T.three5 + 0.2, t) }));
  fx(T.three5 + 0.05, 'sparkle', () => OW(OM.chart.x + 0.3, OM.chart.z - 0.4, 1.12), 0.35); }

// ================= BEAT 6: "He teaches Eddie to crouch, until his strike zone is just one and a half inches tall." (*1.5 INCHES*)
// practice in the office: a home-plate mat on the carpet; Eddie (now in his kit, toy bat) beside it; the box over the mat shrinks with
// his crouch.
const MATP = OW(OM.floor.x + 0.5, OM.floor.z), EDP = OW(OM.floor.x - 0.38, OM.floor.z + 0.02);
const CR0 = T.crouch - 0.1, CR1 = T.crouch + 0.35;
const crouchO = (k, t, o = {}) => { const d = 0.5 * k, wig = Math.sin(t * 6) * 0.02 * (1 - k); return { still: true, k2cam: o.k2cam ?? 0.55, hr: [0.26 + wig, lerp(1.22, 1.08, k), lerp(0.14, 0.34, k)], hl: [0.12 + wig, lerp(1.14, 1.02, k), lerp(0.2, 0.38, k)], fl: [-0.26, 0.08 + d, 0.3 * k], fr: [0.26, 0.08 + d, 0.2 * k], _d: d, _lean: 0.28 * k }; };
const edCrouch = (t, k, ex, o = {}) => { const co = crouchO(k, t, o); ED.place(cam, EDP, Math.PI / 2 - 0.25, 'idle', ex, t, co); ED.body.position.y -= co._d; ED.body.rotation.x += co._lean; ED.head.rotation.x = -0.3 * k; ED.root.updateMatrixWorld(true);
  const h = hw(ED, 'r').lerp(hw(ED, 'l'), 0.5); SB.holdBat(BAT, h, V(0.3, 1, -0.35).applyQuaternion(ED.root.quaternion)); };
const zoneEd = (k) => { const Z = SB.zoneOf(ED, k); ZONE.position.copy(MATP); ZONE.rotation.set(0, 0, 0); return Z; };
const matOn = () => { MAT.visible = true; MAT.position.copy(MATP).add(V(0, 0.008, 0)); MAT.rotation.set(0, Math.PI / 2, 0); MAT.scale.setScalar(0.8); MAT.updateMatrixWorld(true); };
// A8a (beat 6 - 'strike'): Veeck shows a deep crouch, hands on knees; Eddie copies on "crouch"; the glowing box over the mat sinks with him.
{ const t0 = T.b6, t1 = T.strike6 - 0.06;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: OW(OM.floor.x - 0.2, OM.floor.z - 0.1, 0.62), w: lerp(2.4, 2.0, k), yaw: lerp(-6, 6, k), elev: 4, fov: 34 }; }, 'ms'),
  (u, t) => { props0(); matOn(); const vk = ease(T.b6 + 0.1, T.b6 + 0.5, t), k = ease(CR0, CR1, t);
    VE.place(cam, OW(OM.floor.x - 1.2, OM.floor.z - 0.5), 0.5, 'idle', [[0, 'grin'], [CR1, 'happy']], t, { still: true, k2cam: 0.55, hl: [-0.24, lerp(0.98, 0.62, vk), lerp(0.05, 0.35, vk)], hr: [0.24, lerp(0.98, 0.62, vk), lerp(0.05, 0.35, vk)], fl: [-0.22, 0.14 + 0.32 * vk, 0.08 + 0.2 * vk], fr: [0.22, 0.14 + 0.32 * vk, 0.08 + 0.2 * vk] });
    VE.body.position.y -= 0.32 * vk; VE.body.rotation.x += 0.2 * vk; VE.root.updateMatrixWorld(true);
    edCrouch(t, k, [[0, 'focus'], [CR1, 'smug']]); const Z = zoneEd(k); ZONE.userData.set({ y0: Z.y0, y1: Z.y1, glow: 1, pulse: k * (1 - k) * 4, label: 0, cam }); },
  S_('a_office', { focusOn: ED, dofType: 'ms' }));
  fx(CR1, 'dust', () => EDP.clone().add(V(0, 0.03, 0)), 0.3); }
// A8c ('strike' - beat 7): closer at the mat: the box is a thin pulsing sliver; the ruler pops beside it on "one": 1.5 IN; Eddie looks up
// at the lens and grins; Veeck gives a thumbs-up behind.
{ const t0 = T.strike6 - 0.06, t1 = T.b7;
  shot(t0, 'in', cf(t0, (t) => { const k = ease(t0, t1 + 0.3, t); return { tg: MATP.clone().lerp(EDP, 0.4).add(V(0, lerp(0.42, 0.36, k), 0)), w: lerp(1.45, 1.1, k), yaw: lerp(4, 14, k), elev: 6, fov: 34 }; }, 'ms'),
  (u, t) => { props0(); matOn(); edCrouch(t, 1, [[0, 'smug'], [T.inches, 'grin']], { k2cam: 0.7 }); look(ED, 0.2 * ease(T.one6, T.one6 + 0.3, t), -0.3 - 0.15 * ease(T.one6, T.one6 + 0.3, t)); const Z = zoneEd(1);
    ZONE.userData.set({ y0: Z.y0, y1: Z.y1, glow: 1, pulse: 0.5 + 0.5 * Math.sin(t * 8), ruler: ease(T.one6 - 0.02, T.one6 + 0.25, t), rulerText: '1.5 IN', cam });
    VE.place(cam, OW(OM.floor.x - 1.3, OM.floor.z - 1.0), 0.6, 'idle', 'grin', t, { still: true, k2cam: 0.6, hr: [0.34, lerp(0.98, 1.5, ease(T.one6, T.one6 + 0.3, t)) + 0.03 * Math.sin(t * 8), 0.3], hl: [-0.25, 0.98, 0.05] }); },
  S_('a_office', { focusOn: ED, dofType: 'ms' }));
  fx(T.one6 + 0.15, 'sparkle', () => MATP.clone().add(V(-0.3, 0.4, 0.1)), 0.35); }

X.A_END = T.b7;
}
