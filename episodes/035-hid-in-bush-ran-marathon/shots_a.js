// Ep 035 shots, beats 0-6 (0 to TB(7)): the cold open (your hooded face peeking out of a yellow forsythia bush while the
// pack runs past; the stern official at the START banner scanning the road while you duck back in), 1966 (a dawn run on
// a country road, the BOSTON MARATHON poster on your bedroom wall), the director typing the letter, you reading it at
// the kitchen table, the coach crossing the desert and you in its window seat (DAY 4), race morning (you slip into
// the bush by the start; the brother's Bermuda shorts and the hoodie), the pack streaming past the bush, you burst out
// and join them, the two men beside you glance across, a thumbs up and a nod. Owner: agent A. build(X) pushes this
// part's shots with X.shot() in time order. Everything is keyed to words (WT / TB) and is a pure function of t.
// Sets: prototypes/ricks-look/boston1966.js startVillage -> X.SETS.start ('day'), countryRoad -> a_road ('golden'),
// bedroom -> a_bed, kitchen -> a_kitchen, office -> a_office (indoor), highway -> a_highway ('day') + the coach (prop).
// Registered for shots_b.js on X.P035 (built before any shot code) = {
//   BO (the module), sets { start, road, bed, kitchen, office, highway }, names { start: 'start', ... }, P(x, y, z) start
//   set-local -> world, bush (the forsythia Group in the start set; world position X.P035.bushPos),
//   YOU (hero, BO.outfit: call dressYOU(t, look, o) AFTER every place / walkTo / run: look 'hoodie' (hood up) |
//   'hoodieDown' | 'tank' | 'home'; o.swing ponytail 0..1, o.hood), DIRECTOR, OFFICIAL, PASSENGER, RUNNERS [14] (call
//   fitR(c) after posing a runner: shorts), CROWD [4 sticky 1966 spectators], props { CLIP, LETTER, TYPEW, BUS }, props0(),
//   TG (time the pack's front row crosses the start line), packPos(i, t, rowBase) -> { p (world), dist } for RUNNERS[i] on
//   slot (rowBase + floor(i / 5), i % 5), runR(i, t, rowBase, expr, o) poses RUNNERS[i] there, packSkip(rowBase, n)
//   (pass as shot.pack.skip so the cards leave those slots), youRun(t) -> { p (world), dist } the hero's place in the pack
//   after she joins (lane x 2.85 beside row YROW, from WT(5, 'jump')), YROW, run(c, p, dist, t, expr, o) any sticky
//   as a runner facing +z, look(c, yaw, pitch) head turn (after posing), lab/showLab/pop world labels }.
import * as BO from '../../prototypes/ricks-look/boston1966.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, hold, fx, cam, fromCam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }

// ---------------- sets ----------------
const ST = X.SETS.start || X.addSet('start', await BO.startVillage(THREE, {})); ST.userData.cam = cam;
const RD = X.SETS.a_road || X.addSet('a_road', await BO.countryRoad(THREE, {}));
const BED = X.SETS.a_bed || X.addSet('a_bed', BO.bedroom(THREE, {}));
const KIT = X.SETS.a_kitchen || X.addSet('a_kitchen', BO.kitchen(THREE, {}));
const OFF = X.SETS.a_office || X.addSet('a_office', BO.office(THREE, {}));
const HW = X.SETS.a_highway || X.addSet('a_highway', BO.highway(THREE, {}));
const P = (x, y, z) => wp(ST, V(x, y, z)), PR = (x, y, z) => wp(RD, V(x, y, z)), PB = (x, y, z) => wp(BED, V(x, y, z)), PK = (x, y, z) => wp(KIT, V(x, y, z)), PO = (x, y, z) => wp(OFF, V(x, y, z)), PH = (x, y, z) => wp(HW, V(x, y, z));
const BUSH = ST.userData.bush, BP = BUSH.getWorldPosition(V(0, 0, 0));

// ---------------- cast ----------------
const add = (spec) => X.addCast(makeSticky(THREE, spec));
const YOU = makeSticky(THREE, BO.youSpec()); BO.outfit(THREE, YOU); X.addCast(YOU);
const RUNNERS = [...Array(14)].map((_, i) => { const c = makeSticky(THREE, BO.runnerSpec(i)); BO.runnerKit(THREE, c, i); return X.addCast(c); });
const OFFICIAL = add(BO.officialSpec()), DIRECTOR = add(BO.directorSpec()), PASSENGER = add(BO.passengerSpec());
const CROWD = [0, 1, 2, 3].map(i => add(BO.spectatorSpec(i)));
const ALL = [YOU, ...RUNNERS, OFFICIAL, DIRECTOR, PASSENGER, ...CROWD];

// ---------------- props ----------------
const CLIP = X.addProp(BO.clipboard(THREE)), LETTER = X.addProp(BO.letter(THREE)), TYPEW = X.addProp(BO.typewriter(THREE)), BUS = X.addProp(BO.bus(THREE));
const lab = (text, o = {}) => { const s = BO.label(THREE, text, { h: o.h ?? 0.3, fill: o.fill || '#ffffff', bg: o.bg, stroke: o.stroke }); s.material.depthTest = false; s.renderOrder = o.order ?? 40; X.addProp(s); const sh = BO.inkShield(THREE, s); X.addProp(sh); s.userData.shieldCard = sh; return s; };
const showLab = (s, pos, q) => { s.visible = q > 0.01; s.position.copy(pos); s.scale.copy(s.userData.base).multiplyScalar(Math.max(1e-3, q)); s.userData.shieldCard.visible = s.visible; };
const pop = (T0, t, d = 0.18) => { const k = ease(T0 - 0.04, T0 + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T0 - d) * 7) * (k >= 1 ? 1 : 0)); };
const HID = []; const unhide = () => { while (HID.length) HID.pop().visible = true; };
// hideBody(c): only the head shows (for a face peeking out of the bush): hides the body parts and the ground shadow
const hideBody = (c) => { for (const ch of c.body.children) if (ch !== c.head && ch.visible) { ch.visible = false; HID.push(ch); } for (const ch of c.root.children) if (ch !== c.body && ch.visible) { ch.visible = false; HID.push(ch); } };
const props0 = () => { unhide(); for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); } };

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const dressYOU = (t, look2 = 'hoodie', o = {}) => YOU.userData.fit(t, look2, o);
const fitR = (c) => { if (c.userData.fit) c.userData.fit(); };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const inHand = (o, c, s = 'r', off = [0, 0, 0], rot = [0, 0, 0]) => { o.visible = true; o.position.copy(hw(c, s)).add(V(...off)); o.rotation.set(...rot); o.updateMatrixWorld(true); };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const run = (c, p, dist, t, expr, o = {}) => BO.runCast(c, cam, p, o.yaw ?? 0, dist, t, E(expr), o);
// the pack: front row crosses the start line at TG; the hero joins beside row YROW (lane x 2.85) at WT(5, 'jump')
const T_JUMP = WT(5, 'jump'), YROW = 27, TG = T_JUMP - (8.5 + YROW * BO.PACK.rowGap) / BO.PACK.v;
const packPos = (i, t, rowBase, tg = TG) => { const q = BO.slot(rowBase + Math.floor(i / 5), i % 5, t, tg); return { p: P(q.x, 0, q.z), dist: q.dist }; };
const runR = (i, t, rowBase, expr = 'focus', o = {}) => { const q = packPos(i, t, rowBase, o.tg ?? TG); run(RUNNERS[i], q.p, q.dist, t, expr, o); fitR(RUNNERS[i]); return q.p; };
const packSkip = (rowBase, n = 14) => (rw, ln) => rw >= rowBase && rw < rowBase + 3 && (rw - rowBase) * 5 + ln < n;
// the hero's run after the jump: out of the bush (x 4.75) across to the lane beside the pack, accelerating to pack speed
const youRun = (t) => { const a = t - T_JUMP, v = BO.PACK.v, acc = 0.55; const d = a <= 0 ? 0 : a < acc ? v * a * a / (2 * acc) : v * (a - acc / 2);
  const zPath = 8.5 + 0.2 + d, zRow = BO.slot(YROW, 4, t, TG).z + 0.05, k = ease(T_JUMP + 0.5, T_JUMP + 1.4, t), x = lerp(4.75, BO.PACK.youLane, ease(T_JUMP + 0.05, T_JUMP + 0.85, t));
  return { p: P(x, 0, lerp(zPath, zRow, k)), dist: d + 0.3 }; };

X.P035 = { BO, sets: { start: ST, road: RD, bed: BED, kitchen: KIT, office: OFF, highway: HW }, names: { start: 'start', road: 'a_road', bed: 'a_bed', kitchen: 'a_kitchen', office: 'a_office', highway: 'a_highway' },
  P, bush: BUSH, bushPos: BP, YOU, DIRECTOR, OFFICIAL, PASSENGER, RUNNERS, CROWD, props: { CLIP, LETTER, TYPEW, BUS }, props0, dressYOU, fitR,
  TG, YROW, packPos, runR, packSkip, youRun, run, look, lab, showLab, pop, inHand };

// ---------------- key times ----------------
const T = { sneaking: WT(0, 'sneaking'), marathon0: WT(0, 'marathon'), banned: WT(0, 'banned'), hiding: WT(0, 'hiding'), bush0: WT(0, 'bush'), start0: WT(0, 'start'),
  b1: TB(1), sixty: WT(1, 'sixty'), you1: WT(1, 'you'), dream: WT(1, 'dream'), running: WT(1, 'running'), boston1: WT(1, 'Boston'),
  b2: TB(2), director: WT(2, 'director'), writes: WT(2, 'writes'), back2: WT(2, 'back'), women: WT(2, 'Women'), physically: WT(2, 'physically'), able: WT(2, 'able'), far: WT(2, 'far'),
  b3: TB(3), bus: WT(3, 'bus'), country: WT(3, 'country'), four: WT(3, 'four'), anyway: WT(3, 'anyway'),
  b4: TB(4), hide: WT(4, 'hide'), bush4: WT(4, 'bush'), start4: WT(4, 'start'), in2: WT(4, 'in', 2), shorts: WT(4, 'shorts'), hoodie4: WT(4, 'hoodie'),
  b5: TB(5), half: WT(5, 'half'), men5: WT(5, 'men'), past: WT(5, 'past'), you5: WT(5, 'you'), jump: T_JUMP, join: WT(5, 'join'), them: WT(5, 'them'),
  b6: TB(6), men6: WT(6, 'men'), notice: WT(6, 'notice'), promise: WT(6, 'promise'), nobody: WT(6, 'nobody'), throw: WT(6, 'throw'), out6: WT(6, 'out'), b7: TB(7) };

// the bush: YOU hidden in it (head peeks out of the flowers toward the lens). peek 0 = hidden, 1 = head clear of the
// flowers; side = unit set-local direction from the bush centre toward where she peeks
const inBush = (t, peek, sd, o = {}) => { const s = sd.clone().setY(0).normalize(), R = BUSH.userData.R * 0.82, h = o.h ?? 1.3;
  const head = P(5.9 + s.x * (R * 0.55 + peek * R * 0.62), h - 0.35 * (1 - peek), 8.5 + s.z * (R * 0.55 + peek * R * 0.62));
  const root = head.clone().sub(V(0, 1.62, 0)); pl(YOU, root, Math.atan2(s.x, s.z), 'idle', o.expr || [[0, 'focus']], t, { still: true, k2cam: 0.9, hl: o.hl || [-0.25, 1.15, 0.3], hr: o.hr || [0.25, 1.15, 0.3] });
  dressYOU(t, 'hoodie'); if (o.hide !== false) hideBody(YOU); return head; };

// ================= BEAT 0: "Try sneaking into a marathon you're banned from, by hiding in a bush at the start." ========
// A1 (0 - 'banned'): the cold open: the yellow forsythia fills the frame, your hooded face peeks out of the flowers with
// a cheeky grin and glances at the road behind you, where the pack streams past (blurred numbers and singlets).
{ const t0 = 0, t1 = T.banned, rb = 13, tgH = -5.0, side = V(Math.sin(0.44), 0, Math.cos(0.44));
  const head0 = P(5.9 + side.x * 1.07 * 1.17, 1.3, 8.5 + side.z * 1.07 * 1.17);
  shot(t0, 'day', hold(t0, { tg: head0.clone().add(V(0, 0.05, 0)), w: 1.3, yaw: 25, elev: 3, fov: 40 }, [{ T: T.marathon0 - 0.03, f: 10, w: 1.1 }], { push: 0.0016, type: 'cu' }),
  (u, t) => { props0(); const pk = ease(0.05, 0.45, t);
    inBush(t, pk, side, { expr: [[0, 'focus'], [T.sneaking, 'grin'], [T.marathon0 + 0.25, 'smug']] }); look(YOU, t < T.sneaking + 0.3 ? 0 : t < T.marathon0 ? -0.45 : 0.1);
    for (let i = 0; i < 9; i++) runR(i, t, rb, 'focus', { tg: tgH }); },
  S_('start', { focusOn: YOU, dofType: 'cu', crowd: 0.7, pack: { tg: tgH, rows: [0, 40], skip: packSkip(rb, 9) }, bushShake: (t) => 0.5 * (1 - ease(0.1, 0.5, t)) }));
  fx(T.sneaking + 0.05, 'sparkle', () => YOU.head.getWorldPosition(V(0, 0, 0)).add(V(0.25, 0.32, 0.25)), 0.4); }
// A2 ('banned' - beat 1): before the gun: the stern OFFICIAL in a homburg stands under the START banner with his
// clipboard, scanning the road; behind him the yellow bush on the verge, your hood peeking out; on "hiding" he turns
// toward it and you duck back into the flowers.
{ const t0 = T.banned, t1 = T.b1, turnT = T.hiding - 0.1, OP = P(4.0, 0, 1.6);
  shot(t0, 'day', hold(t0, { tg: OP.clone().add(V(0.3, 1.55, 0)), w: 2.5, yaw: -170, elev: 2, fov: 40 }, [{ T: T.bush0 - 0.03, f: 12, w: 2.2, tg: OP.clone().add(V(0.6, 1.5, 0)) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); const tk = ease(turnT, turnT + 0.3, t);
    pl(OFFICIAL, OP, RY(-170 + 35 * tk), 'hold', [[0, 'sceptical'], [T.hiding, 'angry']], t, { k2cam: 0.8, hl: [-0.12, 1.12, 0.35], hr: [0.16, 1.16, 0.35] });
    look(OFFICIAL, t < turnT ? 0.35 * Math.sin((t - t0) * 2.4) : -0.45 * tk);
    inHand(CLIP, OFFICIAL, 'l', [0.08, 0.05, 0.05], [-0.5, OFFICIAL.root.rotation.y, 0.1]);
    const dk = ease(T.hiding, T.hiding + 0.25, t); inBush(t, 0.95 * (1 - dk), V(0.45, 0, -1), { expr: [[0, 'grin'], [T.hiding, 'shock']] });
    // two men warming up near the line
    pl(RUNNERS[3], P(1.2, 0, 0.6), RY(170), 'hips', [[0, 'focus']], t, { k2cam: 0.7 }); fitR(RUNNERS[3]);
    pl(RUNNERS[6], P(-0.4, 0, -1.2), RY(200), 'idle', [[0, 'neutral']], t, { k2cam: 0.7, hl: [-0.5, 1.7 + 0.1 * Math.sin(t * 5), 0.1], hr: [0.5, 1.7 - 0.1 * Math.sin(t * 5), 0.1] }); fitR(RUNNERS[6]); },
  S_('start', { focusOn: OFFICIAL, dofType: 'fs', crowd: 0.2, pack: { stand: true, rows: [0, 30] }, bushShake: (t) => 0.8 * ease(T.hiding, T.hiding + 0.1, t) * (1 - ease(T.hiding + 0.3, T.hiding + 0.8, t)) })); }

// ================= BEAT 1: "It's nineteen sixty six, and you dream of running the Boston Marathon." (1966) ==========
// A3 (beat 1 - 'you'): dawn, a country road between dry-stone walls: you run toward the lens in your hoodie (hood down,
// ponytail swinging), the low sun behind you, a red barn and the fields; the camera dollies back with you.
{ const t0 = T.b1, t1 = T.you1, v = 3.2, zf = (t) => -6 + v * (t - t0), xf = 0.7;
  const camf = (u) => { const t = t0 + u; return hold(t0, { tg: PR(xf, 1.45, zf(t)), w: 2.4, yaw: 18, elev: 4, fov: 40 }, [{ T: T.sixty - 0.03, f: 12, w: 2.05 }], { push: 0.0012, type: 'ms' })(u); }; camf.sec = true; camf.type = 'ms';
  shot(t0, 'day', camf, (u, t) => { props0(); run(YOU, PR(xf, 0, zf(t)), v * (t - t0), t, [[0, 'focus'], [T.sixty, 'happy']], { step: 0.78 }); dressYOU(t, 'hoodieDown', { swing: 1 }); },
  S_('a_road', { xf: true, focusOn: YOU, dofType: 'ms', toneYaw: 160 })); }
// A4 ('you' - beat 2): your bedroom: you stand at the wall gazing up at your BOSTON MARATHON poster; on "Boston" you
// turn to the lens with a big grin (sparkle).
{ const t0 = T.you1, t1 = T.b2, PM = BED.userData.marks, SP = PB(PM.poster.x + 0.85, 0, PM.stand.z + 0.1), POS = wp(BED, PM.poster.clone());
  shot(t0, 'in', hold(t0, { tg: PB(PM.poster.x + 0.45, 1.5, PM.stand.z - 0.4), w: 2.3, yaw: 10, elev: 2, fov: 40 }, [{ T: T.boston1 - 0.03, f: 12, w: 1.95, tg: PB(PM.poster.x + 0.6, 1.55, PM.stand.z - 0.3) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const tk = ease(T.boston1 - 0.1, T.boston1 + 0.2, t);
    pl(YOU, SP, RY(-45 + 40 * tk), 'hold', [[0, 'happy'], [T.running, 'kind'], [T.boston1, 'grin']], t, { k2cam: 0.55 + 0.3 * tk, hl: [-0.1, 1.15, 0.32], hr: [0.1, 1.15, 0.32] }); dressYOU(t, 'home');
    look(YOU, -0.5 * (1 - tk), -0.12 * (1 - tk)); },
  S_('a_bed', { xf: true, focusOn: YOU, dofType: 'ms' }));
  fx(T.boston1 + 0.05, 'sparkle', () => wp(BED, BED.userData.marks.poster.clone()).add(V(0.35, 0.45, 0.1)), 0.5); }

// ================= BEAT 2: "But the race director writes back. Women aren't physically able to run that far." (REJECTED)
// A5 (beat 2 - 'Women'): the race director, grey hair and glasses, at his big desk under the trophies, hammering out the
// letter on a typewriter, stern; on "back" he rips the sheet out of the machine.
{ const t0 = T.b2, t1 = T.women, OM = OFF.userData.marks, SEAT = PO(OM.seat.x, 0, OM.seat.z), rip = (t) => ease(T.back2 - 0.05, T.back2 + 0.25, t);
  shot(t0, 'in', hold(t0, { tg: PO(OM.desk.x + 0.05, 1.3, OM.desk.z - 0.25), w: 1.75, yaw: -20, elev: 7, fov: 40 }, [{ T: T.writes - 0.03, f: 10, w: 1.5 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const k = rip(t), typing = k < 0.05, ty = Math.sin(t * 26), ty2 = Math.sin(t * 23 + 1.3);
    TYPEW.visible = true; TYPEW.position.copy(PO(OM.typewriter.x, OM.typewriter.y, OM.typewriter.z)); TYPEW.rotation.set(0, 0, 0); TYPEW.userData.carriage.position.x = 0.12 - 0.24 * (((t - t0) * 0.45) % 1); TYPEW.userData.paper.position.y = 0.04 * k + 0.002 * Math.floor((t - t0) * 2); TYPEW.updateMatrixWorld(true);
        pl(DIRECTOR, SEAT, 0, 'sit', [[0, 'angry'], [T.back2, 'smug']], t, { still: true, k2cam: 0.55, seat: 0.52,
      hl: typing ? [-0.16, 1.02 + Math.max(0, ty) * 0.05, 0.62] : [-0.2, 1.05, 0.6], hr: typing ? [0.16, 1.02 + Math.max(0, ty2) * 0.05, 0.62] : [0.3, lerp(1.05, 1.55, k), lerp(0.6, 0.55, k)] });
    look(DIRECTOR, 0.1, 0.18 * (1 - k)); },
  S_('a_office', { focusOn: DIRECTOR, dofType: 'ms' })); }
// A6 ('Women' - beat 3): the kitchen table: you hold the letter up in both hands; its big lines read WOMEN ARE NOT ABLE TO
// RUN THAT FAR. Your face falls on "physically", then sets hard on "far" (push in to your face).
{ const t0 = T.women, t1 = T.b3, KM = KIT.userData.marks, SEAT = PK(KM.seat.x, 0, KM.seat.z - 0.05);
  shot(t0, 'in', hold(t0, { tg: PK(KM.seat.x, 1.3, KM.seat.z + 0.25), w: 1.35, yaw: 8, elev: 10, fov: 40 }, [{ T: T.able - 0.03, f: 14, w: 1.1, tg: PK(KM.seat.x, 1.45, KM.seat.z + 0.25) }], { push: 0.0016, type: 'cu' }),
  (u, t) => { props0(); const hv = Math.sin(t * 1.7) * 0.01;
    pl(YOU, SEAT, 0, 'sitHold', [[0, 'happy'], [T.physically, 'shock'], [T.able + 0.15, 'sad'], [T.far, 'angry']], t, { still: true, k2cam: 0.9, seat: 0.48, hl: [-0.17, 1.0 + hv, 0.48], hr: [0.17, 1.0 + hv, 0.48] }); dressYOU(t, 'home');
    LETTER.visible = true; const c = hw(YOU, 'l').lerp(hw(YOU, 'r'), 0.5); LETTER.position.copy(c).add(V(0, 0.08, 0.04)); LETTER.rotation.set(-0.35, YOU.root.rotation.y, 0); LETTER.updateMatrixWorld(true);
    look(YOU, 0, t < T.far ? 0.12 : -0.02); },
  S_('a_kitchen', { xf: true, focusOn: YOU, dofType: 'ms' }));
  fx(T.far + 0.05, 'impact', () => YOU.head.getWorldPosition(V(0, 0, 0)).add(V(0.35, 0.25, 0.1)), 0.35); }

// ================= BEAT 3: "So you ride a bus across the country for four days anyway." (DAY 4) ======================
const BV = 24, busX = (t) => -300 + BV * (t - T.b3), BZ = 1.85;
const busAt = (t) => { BUS.visible = true; BUS.position.copy(PH(busX(t), 0, BZ)); BUS.rotation.set(0, 0, 0); BUS.userData.drive(busX(t), t); BUS.updateMatrixWorld(true); };
// A7 (beat 3 - 'country'): the silver coach barrels along a straight desert highway toward the lens, mesas behind,
// telephone poles ticking past, a BOSTON 2840 sign; the camera tracks ahead of it and it catches up.
{ const t0 = T.b3, t1 = T.country;
  const camf = (u) => { const t = t0 + u, xb = busX(t); return hold(t0, { tg: PH(xb + 1.5, 1.8, BZ), w: 8, yaw: 66 - 8 * clamp(u / 2), elev: 4, fov: 40 }, [{ T: T.bus - 0.03, f: 14, w: 6.8 }], { push: 0.0012, type: 'fs' })(u); }; camf.sec = true; camf.type = 'fs';
  shot(t0, 'day', camf, (u, t) => { props0(); busAt(t); }, S_('a_highway', { xf: true, dofType: 'fs', toneYaw: -40 }));
  fx(T.bus + 0.1, 'dust', () => BUS.localToWorld(V(-6.4, 0.4, 0)), 1.1); }
// A8 ('country' - beat 4): inside the coach: you in the front window seat, chin on your hand, tired but determined, the
// desert streaming past the window; an old man asleep across the aisle (DAY 4).
{ const t0 = T.country, t1 = T.b4, BD = BUS.userData;
  const camf = (u) => { const t = t0 + u; busAt(t); const head = BUS.localToWorld(V(BD.seatX(0) + 0.08, BD.FY + 1.38, 0.98)); const c = hold(t0, { tg: head, w: 1.3, yaw: 0, elev: 0, fov: 50 }, [{ T: T.four - 0.03, f: 12, w: 1.1 }], { push: 0.0014, type: 'cu' })(u);
    const p = BUS.localToWorld(V(BD.seatX(0) + 2.2, BD.FY + 1.55, 0.1)), d = p.clone().sub(head), dist = Math.min(2.0, Math.max(0.8, c.p.distanceTo(c.l))); c.p.copy(head).addScaledVector(d.normalize(), dist); c.l.copy(head); return c; }; camf.sec = true; camf.type = 'cu';
  shot(t0, 'day', camf, (u, t) => { props0(); busAt(t); const body = BD.body;
    const sp = body.localToWorld(V(BD.seatX(0) + 0.05, BD.FY, 0.98)); pl(YOU, sp, Math.PI / 2, 'sit', [[0, 'sleepy'], [T.four, 'focus']], t, { still: true, k2cam: 0.6, seat: 0.5, hr: [0.18, 1.42, 0.38], hl: [-0.1, 1.0, 0.35] }); dressYOU(t, 'hoodieDown', { swing: 0.15 });
    look(YOU, -0.3, 0.06);
    const pp = body.localToWorld(V(BD.seatX(1) + 0.05, BD.FY, -0.46)); pl(PASSENGER, pp, Math.PI / 2, 'sit', [[0, 'sleepy']], t, { still: true, k2cam: 0.4, seat: 0.5 }); PASSENGER.head.rotation.z = 0.25 + Math.sin(t * 1.3) * 0.03; },
  S_('a_highway', { focusOn: YOU, dofType: 'cu', toneYaw: 60 })); }

// ================= BEAT 4: "On race day you hide in a bush by the start, in your brother's shorts and a hoodie." =====
// A9 (beat 4 - 'in' #2): race morning at the start: the START banner, the church steeple, the pack milling behind the
// line; you (hood up) hurry along the verge toward the lens and on "bush" duck into the yellow forsythia.
{ const t0 = T.b4, t1 = T.in2, A = P(4.65, 0, 3.4), B = P(5.05, 0, 7.6), duck = (t) => ease(T.bush4 - 0.2, T.bush4 + 0.35, t);
  shot(t0, 'day', hold(t0, { tg: P(5.0, 1.2, 6.6), w: 3.4, yaw: -30, elev: 5, fov: 40 }, [{ T: T.hide - 0.03, f: 14, w: 2.9, tg: P(5.3, 1.2, 7.5) }], { push: 0.0012, type: 'fs' }),
  (u, t) => { props0(); const k = (t - t0) / (T.bush4 - 0.2 - t0), d = duck(t);
    if (d <= 0) { X.walkTo(YOU, A, B, clamp(k), 0, 1, RY(10), 'idle', [[0, 'worried'], [T.hide, 'focus']], t, { step: 0.42, hl: [-0.3, 1.0, 0.2] }); look(YOU, -0.35 + 0.2 * Math.sin(t * 3)); }
    else { const p = B.clone().lerp(P(5.7, -0.9, 8.3), d); pl(YOU, p, RY(40 + 60 * d), 'idle', [[0, 'focus']], t, { still: true, k2cam: 0.8 }); YOU.body.rotation.x = 0.5 * d; YOU.root.updateMatrixWorld(true); }
    dressYOU(t, 'hoodie');
    pl(CROWD[0], P(-5.6, 0, 3.2), RY(150), 'idle', [[0, 'neutral']], t, { k2cam: 0.7 }); pl(CROWD[1], P(-6.5, 0, 4.4), RY(160), 'wave', [[0, 'happy']], t, { k2cam: 0.7 }); },
  S_('start', { xf: true, focusOn: YOU, dofType: 'fs', crowd: 0.25, pack: { stand: true, rows: [0, 40] }, bushShake: (t) => 1.0 * ease(T.bush4, T.bush4 + 0.1, t) * (1 - ease(T.bush4 + 0.4, T.bush4 + 1.0, t)) }));
  fx(T.bush4 + 0.1, 'dust', () => P(5.6, 0.25, 7.9), 0.6); }
// A10 ('in' #2 - beat 5): behind the bush on the garden side: you crouch half out of the flowers; the camera starts on
// your brother's baggy Bermuda shorts on "shorts" and glides up to the hood as you tug it tight on "hoodie".
{ const t0 = T.in2, t1 = T.b5, SP = P(6.95, 0, 9.75), tug = (t) => ease(T.hoodie4 - 0.15, T.hoodie4 + 0.2, t);
  shot(t0, 'day', hold(t0, { tg: SP.clone().add(V(-0.15, 0.95, 0)), w: 1.8, yaw: 70, elev: 6, fov: 40 }, [{ T: T.hoodie4 - 0.08, f: 16, w: 1.6, tg: SP.clone().add(V(-0.1, 1.45, 0)) }], { push: 0.0012, type: 'ms' }),
  (u, t) => { props0(); const k = tug(t);
    pl(YOU, SP, RY(40), 'idle', [[0, 'focus'], [T.hoodie4, 'smug']], t, { k2cam: 0.75, hl: [lerp(-0.25, -0.1, k), lerp(1.0, 1.55, k), lerp(0.1, 0.3, k)], hr: [lerp(0.28, 0.12, k), lerp(0.85, 1.57, k), lerp(0.1, 0.3, k)] }); dressYOU(t, 'hoodie');
    look(YOU, t < T.shorts ? -0.45 : -0.2 + 0.2 * k); },
  S_('start', { focusOn: YOU, dofType: 'ms', crowd: 0.2, pack: { stand: true, rows: [0, 40] } }));
  fx(T.shorts + 0.05, 'sparkle', () => P(6.95, 0.75, 9.75).add(V(0.3, 0, 0.3)), 0.4); }

// ================= BEAT 5: "When half the men have run past, you jump out and join them." (GO) ======================
// A11 (beat 5 - 'you'): the gun has gone: the pack streams toward the lens past the yellow bush, singlets and paper
// numbers, arms pumping; your eyes peek out of the flowers on the right, watching them go by.
const RB11 = 20;
{ const t0 = T.b5, t1 = T.you5;
  shot(t0, 'day', hold(t0, { tg: P(3.9, 1.35, 8.6), w: 4.6, yaw: 8, elev: 6, fov: 40 }, [{ T: T.men5 - 0.03, f: 12, w: 4.0 }], { push: 0.0012, type: 'fs' }),
  (u, t) => { props0(); for (let i = 0; i < 14; i++) runR(i, t, RB11, i % 3 ? 'focus' : 'neutral');
    inBush(t, 0.55 + 0.1 * Math.sin(t * 2), V(-1, 0, 0.35), { expr: [[0, 'focus'], [T.past, 'grin']] }); look(YOU, 0.3 * Math.sin((t - t0) * 2.5)); },
  S_('start', { focusOn: RUNNERS[11], dofType: 'fs', crowd: 0.9, pack: { tg: TG, rows: [0, 55], skip: packSkip(RB11) } })); }
// A12 ('you' - beat 6): you burst out of the bush on "jump" (petals flying away from the lens, a puff of dust), and run
// straight into the stream of men on "join", hood up, arms pumping; the camera backs away with the pack.
const RB12 = 26;
{ const t0 = T.you5, t1 = T.b6, jump = T.jump;
  const camf = (u) => { const t = t0 + u, z = youRun(t).p; const base = { tg: V(lerp(P(4.4, 0, 0).x, z.x, 0.3), 1.3, Math.max(P(0, 0, 8.6).z, z.z - 0.4) ), w: 2.9, yaw: 28, elev: 5, fov: 40 }; return hold(t0, base, [{ T: T.join - 0.03, f: 12, w: 2.5 }], { push: 0.0012, type: 'fs' })(u); }; camf.sec = true; camf.type = 'fs';
  shot(t0, 'day', camf, (u, t) => { props0(); for (let i = 0; i < 14; i++) runR(i, t, RB12, 'focus');
    if (t < jump) { inBush(t, 0.6, V(-0.75, 0, 0.66), { expr: [[0, 'focus']] }); }
    else { const q = youRun(t), k = ease(jump, jump + 0.25, t); run(YOU, q.p.clone().add(V(0, 0.35 * Math.sin(Math.PI * clamp((t - jump) / 0.45)), 0)), q.dist, t, [[0, 'angry'], [T.join, 'grin']], { step: 0.8 }); dressYOU(t, 'hoodie', { swing: 0 }); } },
  S_('start', { focusOn: YOU, dofType: 'fs', crowd: 1, pack: { tg: TG, rows: [0, 55], skip: packSkip(RB12) }, bushShake: (t) => ease(jump - 0.05, jump + 0.05, t) * (1 - ease(jump + 0.3, jump + 0.9, t)) }));
  X.S.at(-1).act0 = null;
  fx(jump + 0.05, 'dust', () => P(4.9, 0.3, 8.9), 0.7); }
// petals: a world-space burst off the bush, flung away from the lens (the bush's own update draws them)
{ const s = X.S.at(-1), act = s.act; s.act = (u, t) => { act(u, t); const cp = ST.worldToLocal(cam.position.clone()), dir = V(5.9, 0, 8.5).sub(cp).setY(0).normalize(); BUSH.userData.burst(t, T.jump, dir); }; }

// ================= BEAT 6: "The men notice, but they promise nobody will throw you out." ===========================
// A13 (beat 6 - 'nobody'): tracking ahead of you in the pack: the man beside you and the one just ahead glance across,
// surprised to see a woman ("men notice"); you keep your eyes on the road.
const RB13 = 26;
{ const t0 = T.b6, t1 = T.nobody;
  const camf = (u) => { const t = t0 + u, y = youRun(t).p; return hold(t0, { tg: y.clone().add(V(-0.6, 1.5, 0.1)), w: 2.9, yaw: 32, elev: 3, fov: 40 }, [{ T: T.notice - 0.03, f: 12, w: 2.5 }], { push: 0.0012, type: 'ms' })(u); }; camf.sec = true; camf.type = 'ms';
  shot(t0, 'day', camf, (u, t) => { props0(); const q = youRun(t); run(YOU, q.p, q.dist, t, [[0, 'focus'], [T.notice + 0.3, 'worried']], { step: 0.8 }); dressYOU(t, 'hoodie', { swing: 0 });
    for (let i = 0; i < 14; i++) { const ex = (i === 9 || i === 3) ? [[0, 'focus'], [T.men6, 'surprised'], [T.notice + 0.2, 'shock']] : 'focus'; runR(i, t, RB13, ex); }
    look(RUNNERS[9], 0.45 * ease(T.men6 - 0.1, T.men6 + 0.15, t)); look(RUNNERS[3], 0.5 * ease(T.notice - 0.1, T.notice + 0.15, t));
    look(YOU, -0.2 * ease(T.promise - 0.3, T.promise, t)); },
  S_('start', { focusOn: YOU, dofType: 'ms', crowd: 0.8, pack: { tg: TG, rows: [0, 55], skip: packSkip(RB13) } })); }
// A14 ('nobody' - beat 7): closer: the man beside you grins, gives you a thumbs up and says something (mouth moving);
// the one ahead nods; you break into a smile.
{ const t0 = T.nobody, t1 = T.b7;
  const camf = (u) => { const t = t0 + u, y = youRun(t).p; return hold(t0, { tg: y.clone().add(V(-0.55, 1.6, 0.15)), w: 2.2, yaw: 28, elev: 2, fov: 40 }, [{ T: T.throw - 0.03, f: 12, w: 1.95 }], { push: 0.0012, type: 'ms' })(u); }; camf.sec = true; camf.type = 'ms';
  shot(t0, 'day', camf, (u, t) => { props0(); const q = youRun(t); run(YOU, q.p, q.dist, t, [[0, 'worried'], [T.throw, 'happy'], [T.out6, 'grin']], { step: 0.8 }); dressYOU(t, 'hoodie', { swing: 0 }); look(YOU, -0.3);
    const up = ease(T.nobody, T.nobody + 0.25, t);
    for (let i = 0; i < 14; i++) { if (i === 9) { runR(i, t, RB13, [[0, 'grin']], { hr: up > 0 ? [0.36, lerp(1.0, 1.62, up), 0.32] : undefined, talk: t > T.nobody + 0.1 && t < T.out6 + 0.2 ? 0.25 + 0.3 * Math.abs(Math.sin(t * 13)) : 0 }); look(RUNNERS[9], 0.5); }
      else if (i === 3) { runR(i, t, RB13, [[0, "happy"]]); look(RUNNERS[3], 0.45, Math.max(0, Math.sin((t - t0) * 7)) * 0.16); }
      else runR(i, t, RB13, 'focus'); } },
  S_('start', { focusOn: YOU, dofType: 'ms', crowd: 0.8, pack: { tg: TG, rows: [0, 55], skip: packSkip(RB13) } }));
  fx(T.nobody + 0.25, 'sparkle', () => RUNNERS[9].handWorld('r', V(0, 0, 0)).add(V(0, 0.12, 0)), 0.4); }
}
