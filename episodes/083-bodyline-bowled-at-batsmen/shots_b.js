// Ep 083 shots, beats 6-11 (TB(6) to the end). Uses the cast, sets, props and helpers shots_a.js put on X.P083. Every act starts with reset()
// (through P.helpers.shot). Weight: walkers carry(), hits freeze then react (heavy), actions through act(). New here: the office cast
// (board official, two politicians), the telegram, phones and name plates (bodyline1933.js), the rule book, and the grass tennis court
// (wimbledon2010.js grassCourt with two flat 1930s players) for the analogy.
import { makeTurf } from '../../prototypes/ricks-look/turf.js';
import * as DB from '../../prototypes/ricks-look/durban1939.js';
import * as BL from '../../prototypes/ricks-look/bodyline1933.js';
import * as WB from '../../prototypes/ricks-look/wimbledon2010.js';
import { ring, fall, act, carry, heavy } from '../../prototypes/ricks-look/weight.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, TB, wp, fx, DUR, cam, makeSticky } = X;
const P = X.P083, PI = Math.PI, { GROUND, ROOM } = P.sets, GW = P.GW, RW = P.RW, GM = GROUND.userData.marks, RM = ROOM.userData.marks;
const { wt, lin, raw, arcC, snapIn, S_, shot, facing, batIn, ballAt, walk, crouch, keeper, batter, delivery, dropOff, legP, legTrap, BATW, gs, BOARD, STANCE, vn } = P.helpers;
const { BRAD, WOOD, OLD, LAR, JAR, FE, UMP } = P.cast, { BAT } = P.props, GFX = P.GFX, { pr, pill, ring2d } = P.gfx;

// ---------------------------------------------------------------- the tennis court and its light
Object.assign(X.LOOK, { court33: { base: 'day', sky: ['#2a62c0', '#5f98dc', '#b8d2ea', '#f4ecd8'], fog: ['#b8cadc', 80, 700], exp: 0.86, dir: vn(0.45, 0.7, 0.55), sun: [3.5, 3.1, 2.4], amb: [[0.46, 0.52, 0.72], [0.28, 0.26, 0.2]], haze: 0,
  cast: { tint: [0.99, 0.94, 0.86], amb: '#9c94c0', rim: '#ffe8b8', lit: [1.42, 1.3, 1.08], shade: [0.52, 0.47, 0.68], side: 0.3, form: 0.95 }, clouds: 'day', dust: 0, mist: '#ffffff' } });
X.makeEnv && X.makeEnv();
// the court's own grass (turf.js), worn brown behind both baselines, over the flat painted lawn
const WORN = (x, z) => clamp(1.25 - Math.hypot(x / 3.6, (Math.abs(z) - 11.9) / 1.25)), CTF = makeTurf(THREE, { size: 40, res: 2560, seed: 12, stripe: 2.4, height: 0.032, colA: '#3c5220', colB: '#4a622a', bare: (x, z) => Math.abs(x) > 9.5 || Math.abs(z) > 18.2 ? 1 : WORN(x, z),
  macro: (x, px, r, blob) => { for (const s of [-1, 1]) for (let i = 0; i < 90; i++) { const X = (r() + r() + r() - 1.5) * 2.6, Z = s * 11.9 + (r() + r() - 1) * 1.3; blob(X * px, Z * px, (0.25 + r() * 0.6) * px, r() < 0.5 ? 'rgba(168,132,82,1)' : 'rgba(132,100,58,1)', 0.35); } } });
const COURT = X.SETS.court33 || (() => { const g = WB.grassCourt(THREE); g.traverse(o => { if (o.geometry && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width > 19 && o.geometry.parameters.height > 36) o.visible = false; }); g.add(CTF.group); g.userData.classes = { ...g.userData.classes, soil: CTF.classes.soil, paper: CTF.classes.paper }; return X.addSet('court33', g); })(); COURT.userData.cam = cam; const CW = (x, y, z) => wp(COURT, V(x, y, z));
{ const up0 = COURT.userData.update; COURT.userData.update = (t, s) => { CTF.update(cam, COURT.position, t); if (up0) up0(t, { ...s, crowd: { cheer: 0.3, fill: 0.9 } }); if (COURT.userData.board && COURT.userData.board.set) COURT.userData.board.set({ names: ['HOME', 'AWAY'], sets: [1, 1], games: [4, 3], serve: 0, t }); }; }

// ---------------------------------------------------------------- more cast and props
const mk = (spec, name, kind) => { const c = X.addCast(makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; if (kind) DB.dress(X, c, kind); return c; };
const OFF = [0, 1, 2].map(i => mk(P.SU(BL.officialSpec(i)), 'official' + i)), TEN = [0, 1].map(i => mk({ ...BL.flannels(BL.tennisSpec(i), i ? ['#1f5a34', '#e8e0cc'] : ['#7a2248', '#d8a62c']), steam: false }, 'tennis' + i));
OFF[0].setTalk(X.talk('official'));
const Pr = (o) => X.addProp(o);
const GRAM = Pr(BL.telegram(THREE)), BOOK = Pr(BL.ruleBook(THREE)), PH = [0, 1].map(() => Pr(BL.phone(THREE))), PLATE = [Pr(BL.namePlate(THREE, 'CRICKET BOARD')), Pr(BL.namePlate(THREE, 'AUSTRALIA')), Pr(BL.namePlate(THREE, 'BRITAIN'))];
const RK = [0, 1].map(i => Pr(WB.racket(THREE, { frame: i ? '#c8a060' : '#b88a50', accent: '#6a2a1a' }))), TBALL = Pr(WB.tennisBall(THREE, { r: 0.05 }));
const put = (o, p, rot = [0, 0, 0], s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(...rot); o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const HV = new Map(), hv = (c) => { if (!HV.has(c)) HV.set(c, heavy(THREE, c)); return HV.get(c); };
const camSide = (p) => { const d = V(cam.position.x - p.x, 0, cam.position.z - p.z).normalize(); return { d, side: V(-d.z, 0, d.x) }; };   // side = toward the viewer's left
// hold the open rule book in both hands in front of the chest (heavy pose puts the hands on its covers)
const holdBook = (c, p, t, expr, o = {}) => { const { d, side } = camSide(p), up = o.up ?? 1.18, fwd = o.fwd ?? 0.36, s = o.s ?? 1, B = p.clone().add(V(0, up, 0)).addScaledVector(d, fwd);
  put(BOOK, B, [-(o.tilt ?? 0.5), 0, 0], s); BOOK.rotation.set(-(o.tilt ?? 0.5), Math.atan2(d.x, d.z), 0, 'YXZ'); BOOK.updateMatrixWorld(true); BOOK.userData.set(o.book || {});
  const L = B.clone().addScaledVector(side, -0.24 * s), R = o.free ? null : B.clone().addScaledVector(side, 0.24 * s);
  return hv(c).pose(cam, t, expr, { at: p, ry: Math.atan2(d.x, d.z), dy: o.dy || 0, fwd: o.lean || 0, tilt: o.tiltH || 0, nod: o.nod || 0, feet: [p.clone().addScaledVector(side, 0.15), p.clone().addScaledVector(side, -0.15)], hands: [L, R], o: { k2cam: 0.8, ...(o.free ? { hr: o.hr } : {}) } }); };

const T = {
  b6: TB(6), fractures6: wt(6, 'fractures', 0.1), Australias6: wt(6, "Australia's", 0.26), furious6: wt(6, 'furious', 0.4), London6: wt(6, 'London', 0.5), This6: wt(6, 'This', 0.53), unsp6: wt(6, 'unsportsmanlike', 0.66), Soon6: wt(6, 'Soon', 0.8),
  b7: TB(7), allowed7: wt(7, 'allowed', 0.7), b8: TB(8), rules8: wt(8, 'rules', 0.12), said8: wt(8, 'said', 0.16), stumps8: wt(8, 'stumps', 0.3), Bouncing8: wt(8, 'Bouncing', 0.37), fine8: wt(8, 'fine', 0.5), putting8: wt(8, 'putting', 0.6), side8: wt(8, 'side', 0.8), And8: wt(8, 'and', 0.86, 2), helmets8: wt(8, 'helmets', 0.92),
  b9: TB(9), court9: wt(9, 'court', 0.52), starts9: wt(9, 'starts', 0.69), serving9: wt(9, 'serving', 0.76), face9: wt(9, 'face', 0.9),
  b10: TB(10), England10: wt(10, 'England', 0.07), Bradmans10: wt(10, "Bradman's", 0.22), fell10: wt(10, 'fell', 0.3), fifty10: wt(10, 'fifty-six', 0.38), Then10: wt(10, 'Then', 0.48), changed10: wt(10, 'changed', 0.54), unfair10: wt(10, 'unfair', 0.7), only10: wt(10, 'only', 0.75), two10: wt(10, 'two', 0.78),
  b11: TB(11), Smart11: wt(11, 'Smart', 0.05), or11: wt(11, 'or', 0.45), cheating11: wt(11, 'cheating', 0.8) };
P.T2 = T;

// ================= BEAT 6: "The next day, a ball fractures the wicketkeeper's skull. Australia's cricket bosses send a furious telegram to London."
//   official: "This bowling is unsportsmanlike!"  "Soon even the two governments are arguing about it."
// B6a (beat start - "Australia's"): the next day, the Australian wicketkeeper batting: he swings to hook, the ball flies off the edge into
// the side of his head on 'fractures': a frozen beat, then he sinks to a crouch with both hands on his head, his bat dropping to the grass
const HIT6 = T.fractures6 + 0.05;
{ const t0 = T.b6, t1 = T.Australias6 - 0.08, BP = GM.bat, L0 = [BP.x + 0.1, 1.2, BP.z];
  shot(t0, 'adel', raw(t0, (t) => { const sk = ease(HIT6 + 0.55, HIT6 + 1.2, t); return arcC(GW, t, t0, t1, [L0[0] - 0.3 * sk, L0[1] - 0.15 * sk, L0[2] + 0.14 * sk], [BP.x + 1.15, 0.5 + 0.35 * sk, BP.z + 3.1 - 0.5 * ease(HIT6, HIT6 + 0.25, t)], -0.34, 0.14, { fov: 42 }); }, 'ms'),
    (u, t) => { const p = BATW(), { d, side } = camSide(p), head = p.clone().add(V(0, 1.62, 0)).addScaledVector(side, 0.12).addScaledVector(d, 0.1);
      if (t < HIT6 + 0.5) { batter(OLD, BAT[0], p, t < HIT6 ? t : HIT6, [[-99, 'focus'], [HIT6 - 0.03, 'shock']], { hits: [HIT6 + 0.02], lean: 0.04 * ring(t, HIT6, 6, 0.1) }); }
      else { const q = t - HIT6 - 0.5, sink = act(t, HIT6 + 0.62, 0, 1, { wind: 0.1, wt: 0.12, go: 0.22, over: 0.12, settle: 0.45 }), rock = 0.06 * Math.sin(q * 2.6) * sink;
        const Hh = p.clone().add(V(0, 1.6 - 0.24 * sink, 0)).addScaledVector(d, 0.1 + 0.08 * sink);
        hv(OLD).pose(cam, t, [[-99, 'shock'], [HIT6 + 0.5, 'pain']], { at: p, ry: 0, dy: -0.15 * sink, fwd: 0.3 * sink, lean: rock, tilt: 0.1 * sink + rock, nod: -0.1 * sink, feet: [p.clone().addScaledVector(side, 0.2), p.clone().addScaledVector(side, -0.2)],
          hands: [Hh.clone().addScaledVector(side, 0.2), Hh.clone().addScaledVector(side, -0.2)], o: { k2cam: 0.75 } }); DB.trackPads(OLD, cam);
        const s = t - HIT6 - 0.55, bp = p.clone().addScaledVector(side, -0.62).addScaledVector(d, 0.3); BAT[0].visible = true; const y = fall(s, 0.95, 0.05, [0.08]), ang = lerp(0.2, PI / 2, clamp(s / 0.42));
        const top = bp.clone().add(V(0, y, 0)), dir = V(0, -Math.cos(ang), 0).addScaledVector(side, -Math.sin(ang)); DB.holdBat(BAT[0], top, top.clone().add(dir), cam); BAT[0].updateMatrixWorld(true); }
      const at = t < HIT6 ? delivery(t, HIT6 - 0.7, HIT6 - 0.08, BP.z + 1.9, p.clone().add(V(0.3, 1.05, 0.5)), (s) => p.clone().add(V(0.3, 1.05, 0.5)).lerp(head, s / 0.08), HIT6 - 0.26) : t < HIT6 + 0.5 ? head : dropOff(head, d, t - HIT6 - 0.5, 0.072); if (at) ballAt(at, t * 30);
      keeper(t, { expr: t > HIT6 ? 'shock' : 'focus' }); crouch(FE[0], legP(0), t, [[-99, 'focus'], [HIT6 + 0.1, 'shock'], [HIT6 + 1, 'worried']], { ph: 0.6, up: ease(HIT6 + 0.2, HIT6 + 0.8, t) }); },
    S_('adel33', { focusOn: OLD, dofType: 'ms', xf: true, kicks: [[HIT6, 11]], ...gs({ crowd: 0.7, mood: (t) => (t > HIT6 + 0.6 ? 'stand' : 'idle'), board: BOARD({ total: 183, wkts: 6, rows: [['OLDFIELD', 41]], day: 3 }) }) }));
  X.im('turf', HIT6 - 0.26, () => GW(0.1, 0.03, GM.bat.z + 1.9), { dir: V(0, 0, -1), size: 1.7 }); X.im('thump', HIT6, () => BATW().add(V(0.1, 1.65, 0.2)), { size: 0.85 }); X.im('dust', HIT6 + 0.97, () => BATW().add(V(-0.4, 0.02, 0.4)), { size: 0.7 }); }
// B6b ("Australia's" - 'This'): the board room: the official at his desk writes the telegram in a fury; he slams his fist on 'furious'; on
// 'London' he snatches it up
const DK = RM.desk, offP = () => RW(DK.x - 0.05, 0, DK.z - 0.72);
const gramOnDesk = (k) => put(GRAM, RW(DK.x + 0.12, DK.y + 0.006, DK.z + 0.1), [-PI / 2, 0, 0.1], 1).userData.set(k);
{ const t0 = T.Australias6 - 0.08, t1 = T.This6 - 0.1, SLAM = T.furious6 - 0.05, UP = T.London6 - 0.1;
  shot(t0, 'room33', raw(t0, (t) => arcC(RW, t, t0, t1, [DK.x, 1.3, DK.z - 0.3], [DK.x + 0.5, 1.12, DK.z + 2.5], 0.24, 0.12, { fov: 40 }), 'ms'),
    (u, t) => { const p = offP(), sl = act(t, SLAM, 0, 1, { wind: 0.5, wt: 0.22, go: 0.09, over: 0.05, settle: 0.25 }), hit = ring(t, SLAM + 0.09, 5, 0.1), wr = Math.sin(t * 13) * (t < SLAM - 0.25 ? 1 : 0), lift = act(t, UP, 0, 1, { wind: 0.1, wt: 0.15, go: 0.2, over: 0.28, settle: 0.5 });
      put(PLATE[0], RW(DK.x - 0.5, DK.y, DK.z + 0.3));
      OFF[0].place(cam, p, facing(p, 0.2), 'idle', [[-99, 'stern'], [SLAM - 0.1, 'angry']], t, { k2cam: 0.8, still: true, hl: [lerp(-0.18, -0.34, sl), lerp(0.98, 0.86, sl) + 0.5 * Math.max(0, -sl), lerp(0.42, 0.5, sl)], hr: lift > 0.02 ? [0.3, lerp(0.98, 1.45, lift), lerp(0.42, 0.34, lift)] : [0.12 + 0.03 * wr, 0.96, 0.5] });
      OFF[0].body.rotation.x = 0.12 - 0.1 * lift + 0.04 * hit; OFF[0].head.rotation.z = 0.05 * Math.sin(t * 3) + 0.05 * hit;
      if (lift > 0.02) { const h = OFF[0].handWorld('r', V(0, 0, 0)); put(GRAM, h.clone().add(V(0, 0.09, 0.02)), [0, facing(h, 0), 0.15 * Math.sin(t * 5)]); GRAM.userData.set(1); } else gramOnDesk(lin(t0 + 0.2, SLAM, t));
      put(PH[0], RW(DK.x + 0.6, DK.y + 0.012 * Math.max(0, hit), DK.z - 0.05), [0, -0.5, 0]); },
    S_('room33', { focusOn: OFF[0], dofType: 'ms', xf: true, kicks: [[SLAM + 0.09, 8]] }));
   }
// B6c ('This' - 'Soon'): the official close, shouting it, shaking the telegram at the lens, a thump of the desk on 'unsportsmanlike'
{ const t0 = T.This6 - 0.1, t1 = T.Soon6 - 0.1, TH = T.unsp6 - 0.1;
  shot(t0, 'room33', raw(t0, (t) => arcC(RW, t, t0, t1, [DK.x - 0.05, 1.42, DK.z - 0.72], [DK.x + 0.3, 1.18, DK.z + 1.35], -0.2, 0.08, { fov: 40 }), 'cu'),
    (u, t) => { const p = offP(), sh = Math.sin(t * 9), th = act(t, TH, 0, 1, { wind: 0.4, wt: 0.25, go: 0.1, over: 0.08, settle: 0.3 });
      OFF[0].place(cam, p, facing(p, 0.1), 'idle', [[-99, 'angry'], [TH + 0.2, 'stern']], t, { k2cam: 0.85, still: true, hr: [0.32 + 0.04 * sh, 1.42 + 0.05 * sh, 0.38], hl: [-0.3, lerp(1.2, 0.86, th), 0.45] });
      OFF[0].body.rotation.x = 0.06 + 0.06 * th; OFF[0].head.rotation.z = 0.05 * sh;
      const h = OFF[0].handWorld('r', V(0, 0, 0)); put(GRAM, h.clone().add(V(0, 0.09, 0.03)), [0, facing(h, 0), 0.12 * sh]); GRAM.userData.set(1); put(PLATE[0], RW(DK.x - 0.5, DK.y, DK.z + 0.3)); },
    S_('room33', { focusOn: OFF[0], dofType: 'cu', kicks: [[TH + 0.1, 7]] })); }
// B6d ('Soon' - beat 7): the two governments: two politicians on either side of the desk behind their name plates, each on a telephone,
// shouting and jabbing fingers at each other
{ const t0 = T.Soon6 - 0.1, t1 = T.b7;
  shot(t0, 'room33', raw(t0, (t) => arcC(RW, t, t0, t1, [DK.x, 1.2, DK.z - 0.3], [DK.x - 0.3, 1.45, DK.z + 3.7], 0.16, 0.1, { fov: 54 }), 'fs'),
    (u, t) => { [[OFF[1], -0.58, 0], [OFF[2], 0.58, 1]].forEach(([c, x, i]) => { const p = RW(DK.x + x, 0, DK.z + 0.9), jab = Math.max(0, Math.sin(t * 7 + i * 1.6)), on = act(t, t0 + 0.15 + i * 0.35, 0, 1);
        c.place(cam, p, facing(p, i ? -0.5 : 0.5), 'idle', [[-99, 'angry'], [t0 + 0.9 + i * 0.3, i ? 'stern' : 'angry']], t, { k2cam: 0.7, still: true, hl: i ? [-0.32 - 0.25 * jab * on, 1.2 + 0.1 * jab, 0.42] : [-0.14, 1.52, 0.2], hr: i ? [0.14, 1.52, 0.2] : [0.32 + 0.25 * jab * on, 1.2 + 0.1 * jab, 0.42] });
        c.body.rotation.x = 0.1 * jab * on; c.body.rotation.z = (i ? -1 : 1) * 0.06 * jab; c.talkLevel(0.6 + 0.4 * Math.sin(t * 12 + i * 2));
        const h = c.handWorld(i ? 'r' : 'l', V(0, 0, 0)); put(PH[i], RW(DK.x + x * 0.9, DK.y, DK.z + 0.22)); const E_ = PH[i].userData.ear; E_.position.copy(PH[i].worldToLocal(h.clone().add(V(0, -0.03, 0.02)))); E_.rotation.set(0, 0, i ? 0.4 : -0.4); PH[i].updateMatrixWorld(true);
        put(PLATE[1 + i], RW(DK.x + x * 0.3, DK.y, DK.z + 0.3)); });
      gramOnDesk(1); },
    S_('room33', { focusOn: OFF[1], dofType: 'fs', xf: true })); }

// ================= BEAT 7: "So was any of this even allowed?"  B7: the umpire on the field with the laws open, scratching his head, a shrug on 'allowed'
const UPOS = () => GW(GM.umpire.x - 0.4, 0, GM.umpire.z - 1.0), UL = () => { const u = UPOS(); return [u.x - GROUND.position.x, u.z - GROUND.position.z]; };
{ const t0 = T.b7, t1 = T.b8, [ux, uz] = UL();
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1 + 0.4, [ux, 1.38, uz], [ux + 0.6, 1.5, uz + 2.3], 0.22, 0.08, { fov: 40 }), 'cu'),
    (u, t) => { const up = UPOS(), sc = Math.sin(t * 8) * (1 - ease(T.allowed7 - 0.1, T.allowed7 + 0.1, t)), shr = act(t, T.allowed7, 0, 1, { wind: 0.1, wt: 0.2, go: 0.15, over: 0.15, settle: 0.4 }) * (1 - ease(t1, t1 + 0.4, t));
      holdBook(UMP, up, t, [[-99, 'sceptical'], [T.allowed7 - 0.1, 'worried']], { book: { page: 'laws' }, free: true, hr: [0.18 + 0.04 * sc, 1.75 + 0.03 * sc, 0.05], tiltH: 0.08 * sc, dy: 0.04 * shr, s: 0.9 }); },
    S_('adel33', { focusOn: UMP, dofType: 'cu', xf: true, ...gs({ crowd: 0.5 }) })); }

// ================= BEAT 8: "You see, nothing in the rules said a bowler had to aim at the stumps. Bouncing it at the batsman was fine, and so was putting most of your fielders on one side. And there were no helmets yet."
// B8a (beat start - 'Bouncing'): close on the book in the umpire's hands: he turns from the title to THE BOWLER on 'rules'; the page asks AIM WHERE?
{ const t0 = T.b8, t1 = T.Bouncing8 - 0.1;
  shot(t0, 'adel', raw(t0, (t) => { const up = UPOS(), { d } = { d: V(0, 0, 1) }, b = up.clone().add(V(0.1, 1.15, 0.4)); return { p: b.clone().add(V(0.3, 0.42 - 0.06 * lin(t0, t1, t), 1.6 - 0.2 * lin(t0, t1, t))), l: b.clone().add(V(0, 0.22, 0)), fov: 40 }; }, 'insert'),
    (u, t) => { const flip = lin(T.rules8 - 0.1, T.rules8 + 0.25, t); holdBook(UMP, UPOS(), t, [[-99, 'sceptical'], [T.stumps8, 'surprised']], { book: { page: flip > 0.5 ? 'bowler' : 'laws' }, tilt: 0.55 + 0.25 * Math.sin(flip * PI), s: 0.9, nod: 0.12 }); },
    S_('adel33', { focusOn: UMP, dofType: 'insert', expMul: 0.86, ...gs({ crowd: 0.45 }) }));
  GFX.push({ a: T.said8, b: t1, draw: (ctx, k) => { pill(ctx, 'AIM AT THE STUMPS?', X.W / 2, 190, k, '#ffffff'); pill(ctx, 'NOT IN THE RULES', X.W / 2, 330, clamp(k * 1.5 - 0.5), '#ffd23a', '#17121c', 'no'); } }); }
// B8b ('Bouncing' - 'putting'): from square: a bouncer rears past Bradman's chin as he sways away; BOUNCERS: OK
{ const t0 = T.Bouncing8 - 0.1, t1 = T.putting8 - 0.12, HB = T.fine8 - 0.25, BP = GM.bat;
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, [BP.x + 0.1, 1.2, BP.z + 0.2], [BP.x + 1.9, 0.4, BP.z + 3.0], 0.22, 0.14, { fov: 44 }), 'fs'),
    (u, t) => { const p = BATW(), sway = act(t, HB - 0.15, 0, 1, { wind: 0.05, wt: 0.1, go: 0.14, over: 0.2, settle: 0.5 }) * (1 - ease(HB + 0.7, HB + 1.2, t));
      batter(BRAD, BAT[0], p, t, [[-99, 'focus'], [HB - 0.25, 'panic'], [HB + 0.5, 'worried']], { ang: lerp(STANCE, 1.4, sway), lean: 0.2 * sway, place: { k2cam: 0.6 } }); BRAD.body.position.x = -0.16 * sway;
      const to = p.clone().add(V(0.28, 1.6, 0.1)), q = delivery(t, HB - 0.7, HB, BP.z + 1.8, to, (s) => (s > 0.8 ? null : to.clone().add(V(0.2 * s, 0.9 * s - 2 * s * s, -15 * s))), HB - 0.18); if (q) ballAt(q, t * 30);
      keeper(t, { expr: t > HB ? 'surprised' : 'focus' }); legTrap(t, 'focus', { skip: [3, 4] }); },
    S_('adel33', { focusOn: BRAD, dofType: 'fs', kicks: [[HB - 0.18, 4]], ...gs({ crowd: 0.7 }) }));
  X.im('turf', HB - 0.18, () => GW(0.15, 0.03, GM.bat.z + 1.8), { dir: V(0, 0, -1), size: 1.8 }); X.trail({ a: HB - 0.7, b: HB + 0.3, pos: (t) => { const to = BATW().add(V(0.28, 1.6, 0.1)); return delivery(t, HB - 0.7, HB, GM.bat.z + 1.8, to, (s) => to.clone().add(V(0.2 * s, 0.9 * s - 2 * s * s, -15 * s)), HB - 0.18); }, w: 0.05, len: 0.08, col: '#ffe2cf' });
  GFX.push({ a: T.fine8 - 0.15, b: t1, draw: (ctx, k) => pill(ctx, 'BOUNCERS', X.W / 2, 350, k, '#ffffff', '#17121c', 'ok') }); }
// B8c ('putting' - 'And'): high over the batter's end: the fielders crowded on the leg side; the ring; ONE SIDE: OK
{ const t0 = T.putting8 - 0.12, t1 = T.And8 - 0.08;
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(lerp(-1.6, 0.4, k), lerp(4.6, 3.4, k), lerp(-1.6, -2.4, k)), l: GW(lerp(0.9, 1.15, k), 0.6, -9.4), fov: 48 }; }, 'ws'),
    (u, t) => { batter(BRAD, BAT[0], BATW(), t, 'worried'); legTrap(t, [[-99, 'focus'], [T.side8, 'smug']]); keeper(t); JAR.place(cam, GW(-0.9, 0, -11.6), facing(GW(-0.9, 0, -11.6), 0.4), 'hips', 'smug', t, { k2cam: 0.5 }); },
    S_('adel33', { focusOn: FE[0], dofType: 'ws', ...gs({ crowd: 0.5 }) }));
  GFX.push({ a: T.side8 - 0.55, b: t1, draw: (ctx, k) => { const A = pr(GW(1.9, 0.5, -9.6)); ring2d(ctx, [A[0], A[1]], 290, 240, k); pill(ctx, 'ONE SIDE', X.W / 2, 350, k, '#ffffff', '#17121c', 'ok'); } }); }
// B8d ('And' - beat 9): Bradman close: he knocks on the cloth of his cap with his knuckles on 'helmets' and gulps
{ const t0 = T.And8 - 0.08, t1 = T.b9, BP = GM.bat;
  shot(t0, 'adel', raw(t0, (t) => snapIn(arcC(GW, t, t0, t1 + 0.5, [BP.x + 0.05, 1.42, BP.z], [BP.x + 0.6, 1.62, BP.z + 2.3], 0.2, 0.05, { fov: 40 }), t, T.helmets8, 5, 0.12), 'cu'),
    (u, t) => { const p = BATW(), kn = Math.max(0, Math.sin((t - T.helmets8 + 0.2) * 14)) * (t > T.helmets8 - 0.2 && t < T.helmets8 + 0.5 ? 1 : 0), raise = ease(T.helmets8 - 0.5, T.helmets8 - 0.2, t) * (1 - ease(t1 - 0.2, t1 + 0.3, t));
      BRAD.place(cam, p, 0, 'idle', [[-99, 'worried'], [T.helmets8 + 0.3, 'panic']], t, { still: true, k2cam: 0.8, hl: [lerp(-0.2, -0.12, raise), lerp(1.0, 1.92, raise) + 0.04 * kn, lerp(0.3, 0.12, raise)], hr: [0.22, 0.92, 0.3] }); DB.trackPads(BRAD, cam); batIn(BAT[0], BRAD, 'r', 0.25);
      BRAD.head.rotation.z = 0.03 * kn + 0.04 * Math.sin(t * 2); BRAD.body.rotation.x = 0.03 * Math.sin(t * 3); },
    S_('adel33', { focusOn: BRAD, dofType: 'cu', ...gs({ crowd: 0.45 }) }));
  GFX.push({ a: T.helmets8 - 0.05, b: t1, draw: (ctx, k) => pill(ctx, 'NO HELMETS', X.W / 2, 1560, k, '#ffffff', '#17121c', 'no') }); }

// ================= BEAT 9: "It's like a tennis player who stops aiming at the court, and starts serving at your face."
// B9a (beat start - 'starts'): the server at the baseline bounces the ball, looks at the court, then turns his racket on the other man with a grin
const SRV = [0.7, 0, -11.2], RCV = [-0.6, 0, 7.2];
{ const t0 = T.b9, t1 = T.starts9 - 0.1;
  shot(t0, 'court33', raw(t0, (t) => arcC(CW, t, t0, t1, [SRV[0], 1.3, SRV[2]], [SRV[0] + 1.1, 0.7, SRV[2] + 3.0], 0.3, 0.12, { fov: 40 }), 'ms'),
    (u, t) => { const p = CW(...SRV), bn = Math.abs(Math.sin((t - t0) * 4.2)), turn = ease(T.court9 - 0.1, T.court9 + 0.4, t), aim = act(t, T.court9 + 0.2, 0, 1);
      TEN[0].place(cam, p, facing(p, 0.3 - 0.5 * turn), 'idle', [[-99, 'focus'], [T.court9, 'scheme']], t, { k2cam: 0.75, still: true, hl: [-0.28, 0.95, 0.3], hr: [lerp(0.32, 0.45, aim), lerp(1.0, 1.35, aim), lerp(0.2, 0.5, aim)] }); TEN[0].body.rotation.x = 0.05 * Math.sin(t * 2.5);
      carry(TEN[0], t, (q) => ({ x: p.x + 0.08 * act(q, T.court9 + 0.2, 0, 1), z: p.z }));
      const g = TEN[0].handWorld('r', V(0, 0, 0)); WB.holdRacket(RK[0], g, V(0, 1, 0).lerp(V(0, 0.3, 1), aim).normalize(), V(0, 0, 1)); RK[0].visible = true; RK[0].updateMatrixWorld(true);
      const hl = TEN[0].handWorld('l', V(0, 0, 0)); TBALL.visible = true; const yb = t < T.court9 ? 0.05 + (hl.y - 0.1 - 0.05) * bn : hl.y + 0.06; TBALL.position.set(hl.x, t < T.court9 ? Math.min(hl.y - 0.05, yb + 0.0) : yb, hl.z + 0.03); TBALL.updateMatrixWorld(true); },
    S_('court33', { focusOn: TEN[0], dofType: 'ms', xf: true })); }
// B9b ('starts' - beat 10): the other end: the serve comes straight at the receiver's face, he ducks on 'face' and it whistles over his head
{ const t0 = T.starts9 - 0.1, t1 = T.b10, SV = T.serving9 - 0.05, DUCK = T.face9 - 0.15;
  shot(t0, 'court33', raw(t0, (t) => arcC(CW, t, t0, t1, [RCV[0], 1.25, RCV[2]], [RCV[0] + 1.2, 0.7, RCV[2] - 3.2], -0.22, 0.08, { fov: 42 }), 'fs'),
    (u, t) => { const p = CW(...RCV), dk = act(t, DUCK, 0, 1, { wind: 0.05, wt: 0.1, go: 0.15, over: 0.18, settle: 0.5 }) * (1 - ease(t1 - 0.2, t1 + 0.4, t));
      hv(TEN[1]).pose(cam, t, [[-99, 'focus'], [SV + 0.1, 'shock'], [DUCK + 0.5, 'panic']], { at: p, ry: PI, dy: -0.26 * dk, fwd: 0.3 * dk, nod: -0.1 * dk, feet: [p.clone().add(V(0.22, 0, 0)), p.clone().add(V(-0.22, 0, 0))], o: { k2cam: 0.8, hl: [-0.3 + 0.1 * dk, 0.95 + 0.9 * dk, 0.3], hr: [0.3 - 0.1 * dk, 0.95 + 0.9 * dk, 0.3] } });
      const g = TEN[1].handWorld('r', V(0, 0, 0)); WB.holdRacket(RK[1], g, V(1, 0.5, 0).normalize(), V(0, 0, 1)); RK[1].visible = true; RK[1].updateMatrixWorld(true);
      const s0 = CW(SRV[0] + 0.3, 2.6, SRV[2]), face = p.clone().add(V(0, 1.62, 0)), k = clamp((t - SV) / (DUCK + 0.15 - SV)); if (t > SV) { TBALL.visible = true; const q = t < DUCK + 0.15 ? s0.clone().lerp(face, k) : face.clone().add(V(0, 0.25 * (t - DUCK - 0.15), 14 * (t - DUCK - 0.15))); q.y += 0.6 * Math.sin(k * PI) * (t < DUCK + 0.15 ? 1 : 0); TBALL.position.copy(q); TBALL.updateMatrixWorld(true); }
      const sp = CW(...SRV); TEN[0].place(cam, sp, facing(sp, 0), 'idle', 'scheme', t, { k2cam: 0.7, hr: [0.4, 1.0 + 0.9 * act(t, SV, 0, 1) * (1 - ease(SV + 0.5, SV + 1.0, t)), 0.3] }); const g0 = TEN[0].handWorld('r', V(0, 0, 0)); WB.holdRacket(RK[0], g0, V(0, 1, 0), V(0, 0, 1)); RK[0].visible = true; RK[0].updateMatrixWorld(true); },
    S_('court33', { focusOn: TEN[1], dofType: 'fs', kicks: [[SV, 5], [DUCK + 0.1, 6]] })); }

// ================= BEAT 10: "It worked. England won four matches to one, and Bradman's average fell from about a hundred to fifty-six.
//   Then the rules changed. Aiming at the body became unfair, and only two fielders could stand behind the batsman on that side."
// B10a (beat start - "Bradman's"): in front of the scoreboard (THE ASHES: ENGLAND 4 AUSTRALIA 1) the England team celebrate
const BD = GM.board, BDW = (x, y, z) => GW(BD.x + x, y, BD.z + z);
const BOARD10 = () => ({ title: 'THE ASHES 1932-33', total: 4, wkts: 1, rows: [['ENGLAND', 4], ['AUSTRALIA', 1]], day: 5 });
{ const t0 = T.b10, t1 = T.Bradmans10 - 0.1, team = [JAR, LAR, FE[0], FE[1], FE[2]];
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: BDW(1.6 - 1.2 * k, 0.45, 21.4 - 0.9 * k), l: BDW(0.1, 2.15, 14), fov: 50 }; }, 'fs'),
    (u, t) => { team.forEach((c, i) => { const p = BDW(-2.6 + i * 1.3, 0, 15.4 + (i % 2) * 0.9), j = act(t, t0 + 0.35 + i * 0.12, 0, 1, { over: 0.28, settle: 0.5 }), hop = Math.max(0, Math.sin((t - t0 - 0.5 - i * 0.1) * 7)) * 0.18 * j;
        c.place(cam, p.clone().add(V(0, hop, 0)), facing(p), 'idle', i === 0 ? 'smug' : 'laugh', t, { k2cam: 0.85, still: true, hl: [-0.36, lerp(1.0, 1.95, j), 0.2], hr: [0.36, lerp(1.0, 1.95, j) + 0.05 * Math.sin(t * 9 + i), 0.2] }); c.body.rotation.z = 0.06 * Math.sin(t * 5 + i) + 0.08 * ring(t, t0 + 0.55 + i * 0.12, 1.4, 0.4); c.body.rotation.x = -0.1 * ring(t, t0 + 0.6 + i * 0.12, 1.2, 0.4); }); },
    S_('adel33', { focusOn: JAR, dofType: 'fs', xf: true, ...gs({ crowd: 0.85, mood: 'cheer', board: BOARD10 }) }));
  GFX.push({ a: T.England10 + 0.2, b: t1, draw: (ctx, k) => pill(ctx, 'ENGLAND 4  AUSTRALIA 1', X.W / 2, 350, k, '#ffd23a') }); }
// B10b ("Bradman's" - 'Then'): Bradman alone in front of the board looks up as his average on the overlay falls from 100 to 56 on 'fell';
// he slumps, the bat sagging
{ const t0 = T.Bradmans10 - 0.1, t1 = T.Then10 - 0.1, F0 = T.fell10, F1 = T.fifty10 + 0.3;
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, [BD.x + 1.5, 1.5, BD.z + 14], [BD.x + 2.4, 0.8, BD.z + 17.0], 0.2, 0.1, { fov: 40, dl: [0, 0.2, 0] }), 'ms'),
    (u, t) => { const p = BDW(1.5, 0, 14), sl = act(t, F1 - 0.2, 0, 1, { wind: 0.1, wt: 0.2, go: 0.3, over: 0.12, settle: 0.5 }), look = ease(t0, t0 + 0.5, t);
      BRAD.place(cam, p, facing(p, -0.6 * look), 'idle', [[-99, 'focus'], [F0, 'worried'], [F1, 'sad']], t, { still: true, k2cam: 0.6, hr: [0.3, 0.92 - 0.12 * sl, 0.2], hl: [-0.3, 0.95 - 0.1 * sl, 0.15] }); BRAD.body.rotation.x = 0.2 * sl; BRAD.head.rotation.x = -0.15 * look * (1 - sl) + 0.15 * sl; DB.trackPads(BRAD, cam); batIn(BAT[0], BRAD, 'r', lerp(0.35, 0.05, sl)); },
    S_('adel33', { focusOn: BRAD, dofType: 'ms', ...gs({ crowd: 0.4, board: BOARD10 }) }));
  GFX.push({ a: T.Bradmans10 + 0.1, b: t1, draw: (ctx, k, t) => { const n = Math.round(lerp(100, 56, ease(F0, F1, t))); pill(ctx, 'AVERAGE  ' + n, X.W / 2, 350, k, n < 100 ? '#ff6a4a' : '#ffffff'); } }); }
// B10c ('Then' - 'only'): the umpire with the new laws: DIRECT ATTACK, and he slaps the red UNFAIR stamp onto the page on 'unfair'
{ const t0 = T.Then10 - 0.1, t1 = T.only10 - 0.1, ST = T.unfair10 - 0.08, [ux, uz] = UL();
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, [ux + 0.05, 1.3, uz + 0.2], [ux + 0.55, 1.55, uz + 2.2], -0.24, 0.1, { fov: 40 }), 'cu'),
    (u, t) => { const sl = act(t, ST, 0, 1, { wind: 0.6, wt: 0.3, go: 0.08, over: 0.04, settle: 0.2 });
      holdBook(UMP, UPOS(), t, [[-99, 'stern'], [ST, 'angry'], [ST + 0.5, 'smug']], { book: { page: t > T.changed10 - 0.2 ? 'new' : 'laws', stamp: ease(ST + 0.05, ST + 0.12, t) }, free: true, hr: [lerp(0.15, 0.05, sl), lerp(1.55, 1.3, sl), lerp(0.3, 0.42, sl)], s: 0.9, tilt: 0.35 }); },
    S_('adel33', { focusOn: UMP, dofType: 'cu', expMul: 0.88, kicks: [[ST + 0.08, 9]], ...gs({ crowd: 0.45 }) }));
   }
// B10d ('only' - beat 11): high over the batter's end: three of the five leg-side fielders trudge away to the off side on 'only two';
// two stay behind square; the ring round them
{ const t0 = T.only10 - 0.1, t1 = T.b11, GO = T.two10;
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(lerp(-1.4, -0.4, k), lerp(2.2, 3.6, k), lerp(-3.2, -2.4, k)), l: GW(1.05, 0.8, -9.6), fov: 48 }; }, 'ws'),
    (u, t) => { batter(WOOD, BAT[1], BATW(), t, [[-99, 'focus'], [GO + 0.6, 'smug']]); keeper(t);
      FE.forEach((c, i) => { if (i === 2 || i === 4) { crouch(c, legP(i), t, 'sad', { ph: i }); return; } const a = legP(i), b = GW(4.5 + i * 1.2, 0, -3.5 + i * 1.6); walk(c, a, b, t, GO + i * 0.2, GO + 2.6 + i * 0.2, -PI / 2, 'sad', { step: 0.85 }); }); },
    S_('adel33', { focusOn: FE[2], dofType: 'ws', ...gs({ crowd: 0.5 }) }));
  GFX.push({ a: T.two10 + 0.3, b: t1, draw: (ctx, k) => { const A = pr(GW(2.1, 0.2, -12.0)); ring2d(ctx, [A[0], A[1]], 150, 90, k); pill(ctx, 'ONLY 2 BEHIND', X.W / 2, 350, k, '#ffd23a'); } }); }

// ================= BEAT 11: "Smart tactics, or just plain cheating?"  B11a Jardine close, smug, tapping his temple; B11b Woodfull close, glaring
{ const t0 = T.b11, t1 = T.or11 - 0.08, jp = [-1.7, 0, -12.6];
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1 + 0.3, [jp[0], 1.44, jp[2]], [jp[0] + 0.7, 1.62, jp[2] + 2.3], 0.24, 0.06, { fov: 40 }), 'cu'),
    (u, t) => { const p = GW(...jp), tap = act(t, T.Smart11 + 0.05, 0, 1), k2 = Math.max(0, Math.sin((t - T.Smart11) * 12)) * (t > T.Smart11 + 0.2 ? 1 : 0);
      JAR.place(cam, p, facing(p, 0.3), 'idle', [[-99, 'smug'], [T.Smart11 + 0.3, 'scheme']], t, { k2cam: 0.85, still: true, hr: [lerp(0.3, 0.2, tap), lerp(0.95, 1.7, tap) + 0.03 * k2, lerp(0.2, 0.15, tap)], hl: [-0.3, 0.95, 0.2] }); JAR.head.rotation.z = 0.06 * Math.sin(t * 2.2); },
    S_('adel33', { focusOn: JAR, dofType: 'cu', xf: true, ...gs({ crowd: 0.4 }) })); }
{ const t0 = T.or11 - 0.08, t1 = DUR;
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, [GM.gate.x + 1.6, 1.44, GM.gate.z + 0.5], [GM.gate.x + 2.3, 1.62, GM.gate.z + 2.9], -0.22, 0.06, { fov: 40 }), 'cu'),
    (u, t) => { const p = GW(GM.gate.x + 1.6, 0, GM.gate.z + 0.5), fold = act(t, t0 + 0.2, 0, 1);
      WOOD.place(cam, p, facing(p, -0.2), 'idle', [[-99, 'stern'], [T.cheating11 - 0.1, 'angry']], t, { k2cam: 0.85, still: true, hl: [lerp(-0.3, 0.12, fold), lerp(0.95, 1.12, fold), 0.35], hr: [lerp(0.3, -0.1, fold), lerp(0.95, 1.08, fold), 0.38] }); WOOD.head.rotation.z = 0.05 * Math.sin(t * 2.6); WOOD.body.rotation.x = -0.04 * fold; DB.trackPads(WOOD, cam); },
    S_('adel33', { focusOn: WOOD, dofType: 'cu', ...gs({ crowd: 0.5, mood: 'stand' }) })); }
}
