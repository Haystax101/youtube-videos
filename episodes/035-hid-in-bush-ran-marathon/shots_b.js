// Ep 035 shots, beats 7-15 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB), every value a pure function of t.
// [7]  B1  running in the pack, you pull the hoodie off over your head (ponytail swings, black tank top) and toss it
//      B2  the roadside crowd goes wild: college girls jump and cheer with placards, the card crowd waves flags
// [8]  B3  low tracking CU of your new white boys' shoes; red blood spots bloom on 'bleeding'
//      B4  your wincing face, teeth gritted, you keep going; the MILE 20 marker passes behind you
// [9]  B5  (xf) the Boston finish: the race clock ticks to 3:21:40 as you cross the line, arms up
//      B6  just past the line you turn back, hands on hips, as the men stagger in behind you
// [10] B7a a puzzled runner scratches his head at you, "?" pops   B7b the race director, arms folded, shakes his head
// [11] B8  the office: the director stamps WOMEN: NO into the rule book, NEVER TESTED pops; B9 the chalkboard "CAN A
//      WOMAN RUN 26 MILES?" with an empty chart and a giant "?", a scientist points at it and shrugs
// [12] B10a the pond: an official plants a NO SWIMMING sign, a big fish pops up indignant; B10b CU the fish glares, fins
//      on hips, while the official writes on his clipboard with his back to the water
// [13] B11 (xf) the press scrum on the club steps, flashes; B12 the newsboy holds up the headline
// [14] B13a (xf) 2026 at the start line, modern runners jog past; B13b your bronze statue, a fan snaps a phone photo;
//      B14 glide from the statue to the yellow bush a few steps away
// [15] B15 (xf) 1966: you peek out of the yellow bush, hood up, grinning at the lens. Held to the end.
// Reusable sets / props: prototypes/ricks-look/boston1966b.js. Agent A's cast and start set (X.P035) are used when
// present; stand-ins otherwise (switches automatically).
import * as BB from '../../prototypes/ricks-look/boston1966b.js';
import * as HO from '../../prototypes/ricks-look/hospital.js';
import * as SS from '../../prototypes/ricks-look/seaswim.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, wp, place, shot, hold, fx, frame, DUR, S, D2R, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = X.P035 || null;
const END = DUR;
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const LABS = [];
const lab = (text, o = {}) => { const s = HO.label(THREE, text, { h: o.h ?? 0.3, fill: o.fill || '#17121c', bg: o.bg === undefined ? '#ffd23a' : o.bg, stroke: o.stroke }); s.material.depthTest = false; s.renderOrder = o.order ?? 40; X.addProp(s); const sh = HO.inkShield(THREE, s); X.addProp(sh); s.userData.shieldCard = sh; LABS.push(s); return s; };
const showLab = (s, pos, q) => { s.visible = q > 0.01; s.position.copy(pos); s.scale.copy(s.userData.base).multiplyScalar(Math.max(1e-3, q)); s.userData.shieldCard.visible = s.visible; };
const nameOf = (g) => Object.keys(X.SETS).find(k => X.SETS[k] === g);
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const add = (spec) => X.addCast(makeSticky(THREE, spec));
const setUpd = (G, t, s) => { if (G.userData.update) G.userData.update(t, s); };

// ---------------- cast ----------------
// A's module as the stand-in source when X.P035 is not registered yet (its specs, outfit and start village)
let BO = null; if (!PA) { try { BO = await import('../../prototypes/ricks-look/boston1966.js'); } catch (e) { BO = null; } }
let YOU = PA?.YOU || null, YH = null, YT = null, PONY = null;
if (!YOU && BO && BO.outfit) { YOU = add(BO.youSpec()); BO.outfit(THREE, YOU); }
if (!YOU) { YH = add(BB.youSpec('hoodie')); YT = add(BB.youSpec('tank')); PONY = P_(BB.ponytail(THREE)); X.PROPS.splice(X.PROPS.indexOf(PONY), 1); YT.head.add(PONY); PONY.position.set(0, 0.2, -0.1); PONY.visible = true; }
// youFig(look) -> the YOU figure to place; fitYOU(t, look, o) after every place / run (A's outfit: hood, ponytail, tank)
const youFig = (look) => YOU || (look === 'tank' ? YT : YH);
const fitYOU = (t, look, o = {}) => { if (PA?.dressYOU) PA.dressYOU(t, look, o); else if (YOU?.userData?.fit) YOU.userData.fit(t, look, o); };
const YOUS = YOU ? [YOU] : [YH, YT];
const FOCUSY = YOUS[YOUS.length - 1];
const mkRun = (i) => { if (BO && BO.runnerSpec) { const c = add(BO.runnerSpec(i)); if (BO.runnerKit) BO.runnerKit(THREE, c, i); return c; } return BB.bib(add(BB.runnerSpec(i)), [117, 342, 58, 209, 461, 88][i]); };
const RUN = (PA?.RUNNERS && PA.RUNNERS.length >= 6) ? PA.RUNNERS.slice(0, 6) : [0, 1, 2, 3, 4, 5].map(mkRun);
const fitR = (c, t) => { if (c.userData && typeof c.userData.fit === 'function') c.userData.fit(t); };
const DIR = PA?.DIRECTOR || add(BO?.directorSpec ? BO.directorSpec() : BB.directorSpec());
const OFF = PA?.OFFICIAL || add(BO?.officialSpec ? BO.officialSpec() : BB.officialSpec());
const GIRL = [0, 1, 2, 3].map(i => add(BB.girlSpec(i)));
const SCI = add(BB.scientistSpec());
const REP = [0, 1, 2].map(i => add(BB.reporterSpec(i)));
const PHO = [add(BB.reporterSpec(3, { hat: 'flatcap', hatC: '#3a3a44' })), add(BB.reporterSpec(4))];
const NEWS = add(BB.newsboySpec());
const MOD = [0, 1, 2, 3].map(i => add(BB.modernRunnerSpec(i)));
const FAN26 = add(BB.photographerSpec());
// blood on YOU's shoes: small spots on the normal shoes, and white canvas sneakers with spots for the CU (children of the
// shoes; switched off in every shot that doesn't set them)
const SPOTS = [], SNK = []; for (const Y of YOUS) for (const l of Y.legs) { if (!l.shoe) continue; const sp = BB.shoeSpots(THREE); l.shoe.add(sp); SPOTS.push(sp); const sn = BB.sneaker(THREE); l.shoe.add(sn); sn.position.set(0, -0.004, -0.01); sn.visible = false; SNK.push(sn); }
const spots = (k, cu = false) => { SPOTS.forEach(s => { s.visible = !cu; s.userData.set(k); }); SNK.forEach(s => { s.visible = cu; s.userData.set(k); }); };

// ---------------- sets ----------------
const ROAD = X.addSet('b_road', BB.roadCourse(THREE, {})); ROAD.userData.cam = cam;
const FIN = X.addSet('b_finish', BB.finishSet(THREE, {})); FIN.userData.cam = cam;
const ROOM = X.addSet('b_room', BB.rulesRoom(THREE, {}));
const POND = X.addSet('b_pond', BB.pondSet(THREE, {}));
const R = (x, y, z) => wp(ROAD, V(x, y, z)), F = (x, y, z) => wp(FIN, V(x, y, z)), RM = (x, y, z) => wp(ROOM, V(x, y, z)), PD = (x, y, z) => wp(POND, V(x, y, z));
// the start: A's start village (registered, or built here from A's module as a stand-in), else a stretch of my road with
// a forsythia bush. BUSHP bush centre (world, ground), SD road direction (runners), SN unit from the road toward the bush
// side, SL the start-line point (road centre)
let START = PA?.sets?.start || null, BUSH_OWN = null, BANNER_OWN = null;
if (!START && BO && BO.startVillage) { try { START = X.addSet('b_start', await BO.startVillage(THREE, {})); START.userData.cam = cam; } catch (e) { START = null; } }
let BUSHP, SD, SN, SL;
if (START && START.userData.kind === 'startVillage') { START.userData.cam = START.userData.cam || cam; const mk = START.userData.marks; const q = START.getWorldQuaternion(new THREE.Quaternion());
  SD = V(0, 0, 1).applyQuaternion(q); SN = V(1, 0, 0).applyQuaternion(q); SL = wp(START, mk.start); BUSHP = wp(START, mk.bush); }
else { START = ROAD; SD = V(1, 0, 0); SN = V(0, 0, -1); SL = R(-100, 0, 0); BUSHP = SL.clone().addScaledVector(SD, 8.5).addScaledVector(SN, 5.9); BUSH_OWN = P_(BB.bushProp(THREE, { s: 1.15 })); BANNER_OWN = P_(BB.startBanner(THREE, {})); }
const START_N = nameOf(START);
const SR = SD.clone().cross(V(0, 1, 0)).normalize();   // to the runners' right
const yawOf = (v) => Math.atan2(v.x, v.z);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

// ---------------- props ----------------
const QM = X.addProp(HO.label(THREE, '?', { h: 0.62, fill: '#ffffff', stroke: '#17121c' })); QM.material.depthTest = false; QM.renderOrder = 41;
const QSH = X.addProp(HO.inkShield(THREE, QM));
const L_NT = lab('NEVER TESTED', { h: 0.075, bg: '#ffd23a' });
const HOOD = P_(BB.hoodie(THREE));
const PLAC = [P_(BB.placard(THREE, 'GO GIRL!', { fg: '#d8261c' })), P_(BB.placard(THREE, 'RUN!', { fg: '#1f4ac8' }))];
const STAMPER = P_(BB.rubberStamp(THREE));
const SIGN = P_(BB.noSwimSign(THREE));
const FISH = P_(BB.fish(THREE)); FISH.scale.setScalar(1.6);
const CLIP = P_(BB.clipboard(THREE)), CLIP2 = P_(BB.clipboard(THREE));
const PADS = REP.map(() => P_(SS.notepad(THREE)));
const CAMS = PHO.map(() => P_(BB.pressCamera(THREE)));
const PAPER = P_(BB.newspaper(THREE, { w: 0.92 }));
const PHONE = P_(BB.phone(THREE));
const STAT = BB.statue(THREE, makeSticky); X.addProp(STAT.root); STAT.fig.root.visible = true;
const MODG = P_(BB.modernDressing(THREE, {}));
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const holdAt = (o, c, s, off = V(0, 0, 0), rot = null) => { o.visible = true; o.position.copy(hw(c, s)).add(off); if (rot) o.rotation.set(...rot); else o.rotation.set(0, c.root.rotation.y, 0); };

// ---------------- running helpers (the road set) ----------------
const VR = 4.3;   // race pace on screen (m/s)
// put c at world p running along the world direction dir (radians yaw), legs scissoring by distance, arms pumping
const runAt = (c, p, yaw, expr, t, o = {}) => { place(c, p, yaw, "idle", expr, t, { still: true, k2cam: o.k2cam ?? 0.6, ...(o.po || {}) });
  const dir = wrapA(yaw - c.root.rotation.y); c.pose('run', t, { dist: o.dist ?? 0, dir, step: o.step ?? 1.05, ph: o.ph || 0, hl: o.hl, hr: o.hr, fl: o.fl, fr: o.fr }); if (!YOUS.includes(c)) fitR(c, t); };
const placeR = (c, p, ry, pose, expr, t, o = {}) => { place(c, p, ry, pose, expr, t, o); fitR(c, t); };
// camera-relative pack: a = metres further from the camera along the view ray, b = metres to screen right
const packOff = (camYaw, a, b) => { const y = camYaw * D2R, back = V(-Math.sin(y), 0, -Math.cos(y)), right = V(Math.cos(y), 0, -Math.sin(y)); return back.multiplyScalar(a).addScaledVector(right, b); };
const RY_X = Math.PI / 2;   // running toward +x on the road / finish sets

// ===================================================================================================================
// [7] "So you pull off the hoodie, and the crowd goes wild."
// B1: tracking front three-quarter MS: you run beside the pack, cross your arms and drag the hoodie up over your head
//     on 'pull' / 'off'; the black tank top and the ponytail appear on 'hoodie'; you fling the bundle off to the verge on 'and'
{ const t0 = TB(7), Tp = WT(7, 'pull'), To = WT(7, 'off'), Th = WT(7, 'hoodie'), Ta = WT(7, 'and'), t1 = Ta - 0.05;
  const CY = 58, X0 = -40, xAt = (t) => X0 + VR * (t - t0), YP = (t) => R(xAt(t), 0, 0.9);
  const MEN = [[1.9, -0.95, 0.3], [3.6, 0.85, 1.1], [5.6, -0.25, 1.9], [7.4, 1.25, 0.7]];
  shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0); return frame(YP(t).add(V(0, 1.42, 0)), lerp(2.15, 1.95, un), CY, 5, 40); },
    (u, t) => { setUpd(ROAD, t, { crowd: 0.5 }); spots(0);
      const up = ease(Tp - 0.12, To + 0.1, t), off = t >= Th - 0.05, down = ease(Th, Th + 0.3, t), toss = clamp((t - Ta + 0.05) / 0.55);
      const look = off ? 'tank' : 'hoodie', Y = youFig(look), dist = xAt(t) - X0;
      // arms: at the hem -> crossed up over the head (hoodie) -> right hand holds the bundle out -> flings it
      const hl = !off ? [lerp(-0.2, -0.12, up), lerp(0.75, 2.05, up), lerp(0.25, 0.12, up)] : [lerp(-0.12, -0.3, down), lerp(2.05, 0.8, down), 0.1];
      const hr = !off ? [lerp(0.2, 0.12, up), lerp(0.75, 2.08, up), lerp(0.25, 0.12, up)] : [lerp(0.12, 0.5, down), lerp(2.08, 1.65, down), lerp(0.12, 0.1, down)];
      const armsOn = up > 0.02 || off;
      runAt(Y, YP(t), RY_X, [[t0, 'focus'], [Th, 'grin']], t, { dist, hl: armsOn ? hl : undefined, hr: armsOn ? hr : undefined, k2cam: 0.65 }); fitYOU(t, look, { swing: 1 });
      MEN.forEach(([a, b, ph], i) => { const p = YP(t).add(packOff(CY, a, b)); runAt(RUN[i], p, RY_X, [[t0, i % 2 ? 'happy' : 'focus'], [Th + 0.1 * i, i % 2 ? 'grin' : 'surprised']], t, { dist: dist + ph, k2cam: 0.5 }); });
      // the hoodie bundle: in the right hand once it is off, then flung off to screen left (the far verge, away from the lens)
      if (off) { HOOD.visible = true; const h = hw(Y, 'r'); if (toss <= 0) HOOD.position.copy(h).add(V(0, 0.05, 0));
        else { const fly = packOff(CY, 2.4, -3.2).multiplyScalar(toss); HOOD.position.copy(h).add(fly).add(V(0, 0.05 + 2.4 * toss * (1 - toss) - 0.9 * toss * toss, 0)); }
        HOOD.rotation.set(0.3 + toss * 4, Y.root.rotation.y, toss * 3); HOOD.userData.set(t); } },
    { place: 'b_road', dofType: 'ms', focusOn: FOCUSY, noDutch: true, noFit: true, crowd: 0.5 }); }
// B2: the far verge: four college girls jump and scream, two wave placards, the card crowd behind throws its arms up,
//     bunting and flags; the camera on the road looks across at them, a slow push in
{ const t0 = WT(7, 'and') - 0.05, Tc = WT(7, 'crowd'), Tw = WT(7, 'wild'), t1 = TB(8);
  const XG = -18, GP = [[-1.6, -4.55], [-0.52, -4.35], [0.56, -4.58], [1.64, -4.38]].map(([x, z]) => R(XG + x, 0, z));
  const ctr = R(XG, 1.5, -4.45);
  shot(t0, 'day', hold(t0, { tg: ctr, w: 3.9, yaw: 18, elev: 4, fov: 40 }, [{ T: Tw - 0.04, f: 12, wMul: 0.9 }], { push: 0.002, type: 'ms' }),
    (u, t) => { setUpd(ROAD, t, { crowd: (tt) => 0.55 + 0.45 * ease(Tc - 0.2, Tc + 0.2, tt) }); spots(0);
      GIRL.forEach((c, i) => { const hop = Math.max(0, Math.sin(t * 8.6 + i * 1.7)) * 0.13 * ease(Tc - 0.3, Tc, t); const p = GP[i].clone(); p.y += hop;
        const pose = i === 1 || i === 3 ? 'signPoint' : 'cheer';
        place(c, p, 0.2 * (i - 1.5), pose, [[t0, 'happy'], [Tc + 0.06 * i, i % 2 ? 'grin' : 'laugh']], t, { accents: [Tc, Tw], look: 0.5, ph: i * 1.3,
          hl: pose === 'signPoint' ? [-0.36, 1.85 + Math.sin(t * 9 + i) * 0.06, 0.14] : undefined });
        if (pose === 'signPoint') { const P = PLAC[i === 1 ? 0 : 1]; P.visible = true; P.position.copy(hw(c, 'l')).add(V(0, 0.02, 0.02)); P.rotation.set(0, c.root.rotation.y, Math.sin(t * 9 + i) * 0.12); } }); },
    { place: 'b_road', dofType: 'ms', focusOn: GIRL[1], noDutch: true, crowd: 0.9 });
  fx(Tc + 0.08, 'sparkle', () => R(XG - 0.2, 2.45, -4.3), 0.9); }

// ===================================================================================================================
// [8] "Your new boys' shoes rip your feet into bleeding blisters, but you keep going."
// B3: low tracking CU of the white canvas boys' sneakers slapping the road (the camera at ankle height alongside);
//     blood spots bloom through the canvas on 'bleeding'
{ const t0 = TB(8), Tb = WT(8, 'bleeding'), Tr = WT(8, 'rip'), t1 = WT(8, 'blisters');
  const CY = 74, X0 = 20, V3 = VR * 0.8, xAt = (t) => X0 + V3 * (t - t0), YP = (t) => R(xAt(t), 0, 0.9);
  shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0); return frame(YP(t).add(V(0, 0.14, 0)), lerp(0.64, 0.58, un), CY, 7, 40); },
    (u, t) => { setUpd(ROAD, t, { crowd: 0.3 }); const Y = youFig('tank');
      spots(clamp((t - Tb + 0.1) / 0.6), true);
      runAt(Y, YP(t), RY_X, [[t0, 'focus'], [Tr, 'pain']], t, { dist: xAt(t) - X0, step: 0.8, k2cam: 0.55 }); fitYOU(t, 'tank'); },
    { place: 'b_road', dofType: 'insert', focusOn: null, noDutch: true, noFit: true, crowd: 0.3 }); }
// B4: tracking MS on your face: wincing, teeth gritted, then set and determined on 'keep going'; the MILE 20 board slides
//     past behind you on the far verge
{ const t0 = WT(8, 'blisters'), Tk = WT(8, 'keep'), Tg = WT(8, 'going'), t1 = TB(9);
  const CY = 58, MX = ROAD.userData.marks.mile.x, xK = MX + 8.0, xAt = (t) => xK + VR * (t - Tk), YP = (t) => R(xAt(t), 0, 0.9);
  shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0); return frame(YP(t).add(V(0, 1.45, 0)), lerp(1.95, 1.75, un), CY, 5, 40); },
    (u, t) => { setUpd(ROAD, t, { crowd: 0.55 }); spots(1); const Y = youFig('tank');
      runAt(Y, YP(t), RY_X, [[t0, 'pain'], [Tk, 'angry'], [Tg + 0.2, 'focus']], t, { dist: xAt(t) - xK, k2cam: 0.65 }); fitYOU(t, 'tank');
      runAt(RUN[3], YP(t).add(packOff(CY, 3.4, -0.9)), RY_X, 'focus', t, { dist: xAt(t) - xK + 0.4, k2cam: 0.5 }); },
    { place: 'b_road', dofType: 'ms', focusOn: FOCUSY, noDutch: true, noFit: true, crowd: 0.55 }); }

// ===================================================================================================================
// [9] "You finish in three hours twenty one, ahead of two thirds of the men."
const CLOCK0 = 3 * 3600 + 21 * 60 + 40;
const TCROSS = WT(9, 'three') + 0.15;
const clockAt = (t) => CLOCK0 + Math.floor(t - TCROSS);
// B5: (xf) Boston: you sprint for the line under the FINISH banner, the big race clock behind you ticks onto 3:21:40 as
//     you cross on 'three', arms flung up; the crowd behind the sawhorses roars
{ const t0 = TB(9), t1 = WT(9, 'ahead');
  const xAt = (t) => t < TCROSS ? -VR * (TCROSS - t) : 2.2 * (1 - Math.exp(-(t - TCROSS) * 1.8));
  const YP = (t) => F(xAt(t), 0, -1.3);
  shot(t0, 'day', hold(t0, { tg: F(0.2, 1.9, -1.4), w: 3.3, yaw: 45, elev: 3, fov: 40 }, [{ T: TCROSS - 0.05, f: 12, wMul: 0.97, tg: F(0.45, 2.05, -1.4) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(FIN, t, { crowd: (tt) => 0.6 + 0.4 * ease(TCROSS - 0.3, TCROSS + 0.1, tt) }); FIN.userData.setClock(clockAt(t)); spots(1);
      const Y = youFig('tank'), arms = ease(TCROSS - 0.25, TCROSS + 0.1, t);
      runAt(Y, YP(t), RY_X, [[t0, 'focus'], [TCROSS, 'laugh']], t, { dist: xAt(t) + 30, k2cam: 0.7, step: t < TCROSS ? 1.05 : 0.7,
        hl: arms > 0.01 ? [lerp(-0.27, -0.55, arms), lerp(0.74, 1.95, arms), 0.12] : undefined, hr: arms > 0.01 ? [lerp(0.27, 0.55, arms), lerp(0.74, 1.95, arms), 0.12] : undefined }); fitYOU(t, 'tank'); },
    { place: 'b_finish', xf: true, dofType: 'ms', focusOn: FOCUSY, noDutch: true, crowd: 0.8 });
  fx(TCROSS + 0.05, 'sparkle', () => F(0.4, 2.4, -1.3), 1.0); }
// B6: just past the line you turn back toward the course, hands on hips, grinning, while the men stagger in behind you:
//     one walks with his hands on his head, one bent double, two still jogging in
{ const t0 = WT(9, 'ahead'), Tw = WT(9, 'two'), Tm = WT(9, 'men'), t1 = TB(10);
  const YPOS = F(2.4, 0, -0.9);
  const MEN = [{ x0: 0.0, z: -2.6, v: 0.7, pose: 'head' }, { x0: -5.0, z: -0.3, v: 2.6, run: true }, { x0: -8.5, z: -1.9, v: 3.0, run: true }, { x0: -1.6, z: 0.9, v: 0.25, pose: 'slump' }];
  shot(t0, 'day', hold(t0, { tg: F(1.0, 1.75, -1.0), w: 3.6, yaw: 56, elev: 4, fov: 40 }, [{ T: Tw - 0.04, dur: 0.8, tg: F(0.9, 1.6, -1.0), w: 4.1 }], { push: 0.0014, type: 'ms' }),
    (u, t) => { setUpd(FIN, t, { crowd: 0.6 }); FIN.userData.setClock(clockAt(t)); spots(1);
      const Y = youFig('tank'); place(Y, YPOS, 0.2, 'hips', [[t0, 'grin'], [Tw, 'smug']], t, { accents: [Tw, Tm], look: 0.6 }); fitYOU(t, 'tank', { swing: 0.3 });
      MEN.forEach((m, i) => { const c = RUN[i + 1], x = m.x0 + m.v * (t - t0), p = F(x, 0, m.z);
        if (m.run) runAt(c, p, RY_X, [[t0, 'worried'], [Tm, 'shock']], t, { dist: x + 5, k2cam: 0.5, step: 0.9 });
        else placeR(c, p, RY_X - 0.3, m.pose, [[t0, m.pose === 'slump' ? 'sleepy' : 'worried']], t, { look: 0.4 }); }); },
    { place: 'b_finish', dofType: 'ms', focusOn: FOCUSY, noDutch: true, crowd: 0.6 }); }

// ===================================================================================================================
// [10] "So how did you beat most of the men in a race women supposedly couldn't run?"
// B7a: a runner just over the line stares at you and scratches his head; "?" pops on 'how'; you grin back behind him
{ const t0 = TB(10), Th = WT(10, 'how'), Tb = WT(10, 'beat'), t1 = WT(10, 'in');
  const MP = F(3.4, 0, 0.4), YP2 = F(1.2, 0, -2.6);
  shot(t0, 'day', hold(t0, { tg: MP.clone().add(V(-0.3, 1.62, -0.4)), w: 2.5, yaw: 52, elev: 5, fov: 40 }, [{ T: Tb - 0.04, f: 12, wMul: 0.88, tg: MP.clone().add(V(-0.1, 1.68, -0.2)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(FIN, t, { crowd: 0.45 }); FIN.userData.setClock(clockAt(t)); spots(1);
      const sc = Math.sin(t * 13) * 0.03;
      placeR(RUN[0], MP, -0.45, 'idle', [[t0, 'sceptical'], [Th, 'surprised'], [Tb, 'sceptical']], t, { accents: [Th, Tb], look: 0.4, hr: [0.2, 1.86 + sc, 0.1], hl: [-0.26, 0.8, 0.06] });
      const Y = youFig('tank'); place(Y, YP2, 0.9, 'hips', [[t0, 'grin'], [Tb, 'smug']], t, { calm: true }); fitYOU(t, 'tank', { swing: 0.2 });
      const q = pop(Th, t); QM.visible = q > 0.01; QM.position.copy(MP).add(V(0.25, 2.5, 0)); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q * (1 + 0.08 * Math.sin(t * 6)))); QSH.visible = QM.visible; },
    { place: 'b_finish', dofType: 'ms', focusOn: RUN[0], noDutch: true, crowd: 0.45 }); }
// B7b: the race director under the race clock, arms folded, glowering; he shakes his head on 'women' and wags a finger on 'couldn't'
{ const t0 = WT(10, 'in'), Tw = WT(10, 'women'), Tc = WT(10, "couldn't"), Tr = WT(10, 'run'), t1 = TB(11);
  const DP = F(-4.6, 0, -5.3);
  shot(t0, 'day', hold(t0, { tg: DP.clone().add(V(0.62, 2.05, -0.6)), w: 3.3, yaw: 44, elev: 2, fov: 40 }, [{ T: Tc - 0.04, f: 14, wMul: 0.86, tg: DP.clone().add(V(0, 1.68, 0)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(FIN, t, { crowd: 0.3 }); FIN.userData.setClock(clockAt(t)); spots(0);
      const wag = t > Tc - 0.05; const shk = t > Tw && t < Tc ? Math.sin((t - Tw) * 15) * 0.18 : 0;
      place(DIR, DP, 0.65, wag ? 'wag' : 'idle', [[t0, 'angry'], [Tw, 'sceptical'], [Tc, 'angry']], t, { accents: [Tw, Tc], look: 0.4, ...(wag ? {} : { hl: [0.13, 1.12, 0.32], hr: [-0.13, 1.16, 0.33] }), talk: (t > Tc - 0.05 && t < Tr + 0.3) ? 0.5 + 0.5 * Math.sin(t * 17) : 0 });
      DIR.head.rotation.z += shk * 0.6; DIR.head.position.x += shk * 0.05; },
    { place: 'b_finish', dofType: 'ms', focusOn: DIR, noDutch: true, noFit: true, crowd: 0.3 }); }

// ===================================================================================================================
// [11] "You see, that rule was never tested. Nobody had actually let a woman try."
const DS = ROOM.userData.marks.deskSeat, DSW = RM(DS.x, 0, DS.z), BM = ROOM.userData.marks.book, BOOKW = RM(BM.x, BM.y, BM.z);
// the director's stamping arm (body space): resting -> raised -> thumped onto the right page on 'rule' -> lifted away
const TSTAMP = WT(11, 'rule');
const stampArm = (t) => { const up = ease(TSTAMP - 0.55, TSTAMP - 0.2, t), dn = ease(TSTAMP - 0.12, TSTAMP, t), lift = ease(TSTAMP + 0.35, TSTAMP + 0.7, t);
  const y = 1.0 + 0.5 * up - 0.5 * dn + 0.4 * lift; return [0.3 + 0.25 * lift, y, 0.62 + 0.1 * up - 0.2 * lift]; };
// B8: the race office: the director at his desk thumps the rubber stamp down on 'rule': WOMEN: NO on the open rule book;
//     the camera glides down onto the page and NEVER TESTED pops on 'never'
{ const t0 = TB(11), Tn = WT(11, 'never'), t1 = WT(11, 'nobody');
  shot(t0, 'in', hold(t0, { tg: DSW.clone().lerp(BOOKW, 0.5).add(V(0, 0.55, 0)), w: 1.9, yaw: 4, elev: 20, fov: 40 }, [{ T: TSTAMP + 0.3, dur: 0.6, tg: BOOKW.clone().add(V(0, 0.18, 0.02)), w: 1.05, elev: 40 }], { push: 0.0012, type: 'ms' }),
    (u, t) => { setUpd(ROOM, t); spots(0);
      place(DIR, DSW, 0, 'sit', [[t0, 'angry'], [TSTAMP, 'smug']], t, { seat: 0.5, still: true, k2cam: 0.2, hr: stampArm(t), hl: [-0.24, 1.0, 0.5] });
      STAMPER.visible = true; STAMPER.position.copy(hw(DIR, 'r')).add(V(0, -0.15, 0.0)); STAMPER.rotation.set(0, 0, 0);
      ROOM.userData.setStamp(ease(TSTAMP - 0.02, TSTAMP + 0.12, t));
      showLab(L_NT, BOOKW.clone().add(V(0.0, 0.36, -0.12)), pop(Tn, t)); },
    { place: 'b_room', dofType: 'ms', focusOn: DIR, noDutch: true });
  fx(TSTAMP + 0.02, 'impact', () => BOOKW.clone().add(V(0.17, 0.06, 0.02)), 0.35); }
// B9: the chalkboard: CAN A WOMAN RUN 26 MILES? / an empty RESULTS chart / NONE / a giant "?"; a scientist in a lab coat
//     points at the empty chart on 'nobody', then turns to us and shrugs on 'try'
{ const t0 = WT(11, 'nobody'), Tl = WT(11, 'let'), Tw = WT(11, 'woman'), Ttr = WT(11, 'try'), t1 = TB(12);
  const BMk = ROOM.userData.marks, BP = RM(BMk.board.x, 0, BMk.board.z), BC = RM(BMk.boardC.x, BMk.boardC.y, BMk.boardC.z);
  shot(t0, 'in', hold(t0, { tg: V((BC.x + BP.x) / 2 + 0.25, 1.75, BC.z + 0.3), w: 3.7, yaw: 6, elev: 2, fov: 40 }, [{ T: Ttr - 0.05, f: 10, wMul: 0.92 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(ROOM, t); spots(0);
      const sh = t > Ttr - 0.1; place(SCI, BP, sh ? 0.1 : 0.75, sh ? 'shrug' : 'point', [[t0, 'sceptical'], [Tw, 'worried'], [Ttr, 'sad']], t, { accents: [Tl, Ttr], look: 0.4, k2cam: 0.7 }); },
    { place: 'b_room', dofType: 'ms', focusOn: SCI, noDutch: true }); }

// ===================================================================================================================
// [12] "It's like banning fish from swimming because you've never seen one in water."
const PMk = POND.userData.marks, OFP = PD(PMk.official.x + 0.5, 0, PMk.official.z - 0.2), SGP = PD(PMk.sign.x, 0, PMk.sign.z), FSP = PD(PMk.fish.x - 0.35, PMk.fish.y, PMk.fish.z + 0.4);
const TPLANT = WT(12, 'banning'), TFISH = WT(12, 'fish');
const signAt = (t) => { SIGN.visible = true; const k = ease(TPLANT - 0.1, TPLANT + 0.25, t); SIGN.position.copy(SGP).add(V(0, 0.42 * (1 - k), 0)); SIGN.rotation.set(0, 0.12, 0.06 * (1 - k)); };
const fishAt = (t, ry, s) => { FISH.visible = true; FISH.position.copy(FSP); FISH.rotation.set(0, ry, 0); FISH.scale.set(1.3, 1.3, -1.3); FISH.userData.set(t, s); };
// B10a: the pond: the official in his blazer plants the NO SWIMMING sign at the water's edge on 'banning'; a big carp
//      bursts up beside it on 'fish' and glares at him
{ const t0 = TB(12), Ts = WT(12, 'swimming'), t1 = WT(12, 'because');
  shot(t0, 'day', hold(t0, { tg: SGP.clone().lerp(FSP, 0.4).add(V(-0.25, 0.95, 0.5)), w: 3.1, yaw: 4, elev: 10, fov: 40 }, [{ T: TFISH + 0.05, f: 10, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(POND, t); spots(0); signAt(t);
      const k = ease(TPLANT - 0.1, TPLANT + 0.25, t);
      placeR(OFF, OFP, 0.55, 'idle', [[t0, 'smug'], [TFISH + 0.3, 'surprised']], t, { accents: [TPLANT, Ts], look: 0.3, hl: [0.1, 1.32 - 0.25 * k, 0.48], hr: [0.24, 1.42 - 0.25 * k, 0.48] });
      fishAt(t, Math.PI - 0.1, { rise: ease(TFISH - 0.05, TFISH + 0.3, t), anger: ease(TFISH + 0.1, TFISH + 0.4, t), look: 1, tilt: 0.35 });
      POND.userData.water.userData.rings([[FSP.x, FSP.z, 0.9, 1.4]], t); },
    { place: 'b_pond', xf: true, dofType: 'ms', focusOn: OFF, noDutch: true, noFit: true });
  fx(TPLANT + 0.22, 'dust', () => SGP.clone().add(V(0, 0.05, 0.1)), 0.45); }
// B10b: low by the water: the carp CU glares and mouths off; behind it the official writes on his clipboard with his back
//      half-turned to the water: he has never looked in
{ const t0 = WT(12, 'because'), Tn = WT(12, 'never'), Tsn = WT(12, 'seen'), Tw = WT(12, 'water'), t1 = TB(13);
  shot(t0, 'day', hold(t0, { tg: FSP.clone().lerp(OFP, 0.56).add(V(0, 1.1, 0.2)), w: 3.0, yaw: 12, elev: 8, fov: 40 }, [{ T: Tw - 0.04, f: 12, wMul: 0.88 }], { push: 0.0018, type: 'ms' }),
    (u, t) => { setUpd(POND, t); spots(0); signAt(t);
      placeR(OFF, OFP, 0.35, 'hold', [[t0, 'smug'], [Tn, 'bored']], t, { calm: true, look: 0.3, k2cam: 0.35, hl: [-0.12, 1.12, 0.32], hr: [0.08, 1.14 + Math.sin(t * 10) * 0.02, 0.36] });
      holdAt(CLIP, OFF, 'l', V(0, 0.08, 0.02), [-0.7, OFF.root.rotation.y, 0]);
      fishAt(t, Math.PI + 0.21, { rise: 1, anger: 1, look: 1, tilt: 0.25, talk: (t > Tn - 0.05 && t < Tw + 0.3) ? 1 : 0 });
      POND.userData.water.userData.rings([[FSP.x, FSP.z, 0.7, 1.5]], t); },
    { place: 'b_pond', dofType: 'ms', focusOn: null, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [13] "The director still tells the papers there's no such thing as a marathon for a woman."
const PRS = F(FIN.userData.marks.press.x, FIN.userData.marks.press.y, FIN.userData.marks.press.z);
// B11: (xf) the club steps: the director holds forth to the press, reporters scribble, two press cameras flash on
//      'papers' and 'there's'
{ const t0 = TB(13), Tt = WT(13, 'tells'), Tp = WT(13, 'papers'), Tth = WT(13, "there's"), t1 = WT(13, 'no');
  const RP = [[-1.3, 0.8, 0], [1.3, 0.8, 0], [-2.25, 0.0, 0]], CP = [[2.25, 0.0, 0], [-2.0, 1.6, 0]];
  shot(t0, 'day', hold(t0, { tg: PRS.clone().add(V(0.0, 1.3, 0.5)), w: 2.8, yaw: -4, elev: 6, fov: 40 }, [{ T: Tth - 0.04, f: 12, wMul: 0.88, tg: PRS.clone().add(V(0, 1.62, 0.3)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(FIN, t, { crowd: 0.2 }); FIN.userData.setClock(clockAt(t)); spots(0);
      place(DIR, PRS, 0.1, t > Tth - 0.1 ? 'pointup' : 'stop', [[t0, 'smug'], [Tth, 'angry']], t, { accents: [Tt, Tp, Tth], look: 0.3, talk: (t > Tt - 0.1) ? 0.5 + 0.5 * Math.sin(t * 16) : 0 });
      const lowY = PRS.y - 0.6;
      RP.forEach(([dx, dz, ry], i) => { const p = PRS.clone().add(V(dx, 0, dz)); p.y = lowY; const c = REP[i];
        place(c, p, yawTo(p, PRS) * 0.55 + 0.45 * 0.14, 'hold', [[t0, 'focus']], t, { k2cam: 0.45, look: 0.3, hl: [-0.12, 1.15, 0.32], hr: [0.06 + (Math.sin(t * 9 + i) > 0.2 ? 0.03 : 0), 1.18, 0.36] });
        PADS[i].visible = true; PADS[i].position.copy(hw(c, 'l')).add(V(0, 0.08, 0.02)); PADS[i].rotation.set(-0.6, c.root.rotation.y, 0); PADS[i].userData.pencil.position.copy(PADS[i].worldToLocal(hw(c, 'r'))).add(V(0, 0.05, 0.03)); });
      CP.forEach(([dx, dz, ry], i) => { const p = PRS.clone().add(V(dx, 0, dz)); p.y = lowY; const c = PHO[i];
        place(c, p, yawTo(p, PRS) * 0.7, 'telescope', [[t0, 'focus']], t, { k2cam: 0.3, still: true, hr: [0.16, 1.55, 0.36], hl: [-0.12, 1.5, 0.36] });
        CAMS[i].visible = true; CAMS[i].position.copy(hw(c, 'r').lerp(hw(c, 'l'), 0.5)).add(V(0, 0.03, 0)); CAMS[i].rotation.set(0, c.root.rotation.y, 0);
        const T0 = i ? Tth : Tp; CAMS[i].userData.flash(clamp(1 - Math.abs(t - T0 - 0.04) / 0.1)); }); },
    { place: 'b_finish', xf: true, dofType: 'ms', focusOn: DIR, noDutch: true, crowd: 0.2 });
  fx(WT(13, 'papers') + 0.03, 'flash', () => CAMS[0].localToWorld(V(-0.12, 0.2, 0.06)), 0.6);
  fx(WT(13, "there's") + 0.03, 'flash', () => CAMS[1].localToWorld(V(-0.12, 0.2, 0.06)), 0.6); }
// B12: the corner newsstand: the newsboy holds up the evening paper, its headline "NO SUCH THING AS A MARATHON FOR A
//      WOMAN" big in frame, and shouts it
{ const t0 = WT(13, 'no'), Tm = WT(13, 'marathon'), Tw = WT(13, 'woman'), t1 = TB(14);
  const NP = F(FIN.userData.marks.newsboy.x, 0, FIN.userData.marks.newsboy.z);
  shot(t0, 'day', hold(t0, { tg: NP.clone().add(V(0, 1.22, 0.3)), w: 1.6, yaw: 10, elev: 3, fov: 40 }, [{ T: Tm - 0.04, f: 10, wMul: 0.92 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(FIN, t, { crowd: 0.2 }); FIN.userData.setClock(clockAt(t)); spots(0);
      place(NEWS, NP, 0.15, 'idle', [[t0, 'grin'], [Tw, 'shock']], t, { still: true, k2cam: 0.85, hl: [-0.46, 1.1, 0.5], hr: [0.46, 1.1, 0.5], talk: 0.6 + 0.4 * Math.sin(t * 15) });
      PAPER.visible = true; const a = hw(NEWS, 'l'), b = hw(NEWS, 'r'); PAPER.position.copy(a).lerp(b, 0.5).add(V(0, 0.05, 0.06)); PAPER.rotation.set(-0.06, NEWS.root.rotation.y, Math.sin(t * 3) * 0.02); },
    { place: 'b_finish', dofType: 'ms', focusOn: NEWS, noDutch: true, crowd: 0.2 }); }

// ===================================================================================================================
// [14] "Sixty years later, your statue stands at the starting line, a few steps from the bush you hid in."
// statue: on the bush's verge between the start line and the bush (~4 m from it), running toward the course, turned to the road
const STP = SL.clone().addScaledVector(SD, 4.2).addScaledVector(SN, 5.6), STF = SD.clone().multiplyScalar(0.55).addScaledVector(SN, -0.83).normalize(), STY = yawOf(STF);
const modernOn = (t) => { MODG.visible = true; MODG.position.copy(SL).addScaledVector(SN, -7.3).addScaledVector(SD, 2); MODG.rotation.set(0, yawOf(SD) + Math.PI / 2, 0);
  STAT.root.visible = true; STAT.root.position.copy(STP); STAT.root.rotation.set(0, STY, 0); STAT.set(t, null);
  if (BUSH_OWN) { BUSH_OWN.visible = true; BUSH_OWN.position.copy(BUSHP); } if (BANNER_OWN) { BANNER_OWN.visible = false; } };
const oldOn = () => { if (BUSH_OWN) { BUSH_OWN.visible = true; BUSH_OWN.position.copy(BUSHP); } if (BANNER_OWN) { BANNER_OWN.visible = true; BANNER_OWN.position.copy(SL); BANNER_OWN.rotation.set(0, yawOf(SD) - Math.PI / 2, 0); } };
const startUpd = (t, era) => { const e = era === 2026 ? 'modern' : '1966'; if (START.userData.setEra) START.userData.setEra(e); if (START.userData.update) START.userData.update(t, { crowd: 0.35, era: e, crowdOff: era === 2026 }); };
// modern runners jogging along the road past the statue (pure: distance from t)
const jog = (t, i, base) => { const v = 2.6 + 0.25 * i, d = (t - base) * v + [-1.5, -3.2, -5.2, -0.2][i], lat = [1.7, 0.4, 2.7, -0.9][i];
  const p = SL.clone().addScaledVector(SD, d).addScaledVector(SN, lat); runAt(MOD[i], p, yawOf(SD), [[0, i % 2 ? 'happy' : 'grin']], t, { dist: d + i, k2cam: 0.5, step: 0.85 }); };
// B13a: (xf) the start line in 2026, bright sun: modern runners in bright tech tees jog over the painted line toward us;
//      the statue and the bush on the verge
{ const t0 = TB(14), t1 = WT(14, 'statue');
  const tg = SL.clone().addScaledVector(SD, 2.5).addScaledVector(SN, 1.6).add(V(0, 1.5, 0));
  shot(t0, 'day', hold(t0, { tg, w: 3.9, yaw: yawOf(SD.clone().multiplyScalar(0.85).addScaledVector(SN, -0.5)) / D2R, elev: 5, fov: 40 }, [], { push: 0.0022, type: 'ws' }),
    (u, t) => { startUpd(t, 2026); spots(0); modernOn(t); for (let i = 0; i < 4; i++) jog(t, i, t0); },
    { place: START_N, xf: true, dofType: 'ws', focusOn: MOD[0], noDutch: true, crowd: 0.35 }); }
// B13b: your bronze statue mid-stride on its granite plinth (1966 plaque); a fan in a beanie beside it holds up her phone
//      and snaps a photo on 'stands'; a runner jogs by behind
{ const t0 = WT(14, 'statue'), Tst = WT(14, 'stands'), t1 = WT(14, 'few');
  const fanP = STP.clone().addScaledVector(SD, -1.25).addScaledVector(SN, -1.45);
  const cdir = STF.clone().multiplyScalar(0.8).addScaledVector(SD, 0.35).normalize();
  shot(t0, 'day', hold(t0, { tg: STP.clone().lerp(fanP, 0.36).add(V(0, 1.75, 0)), w: 3.7, yaw: yawOf(cdir) / D2R, elev: 5, fov: 40 }, [{ T: Tst - 0.04, f: 12, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { startUpd(t, 2026); spots(0); modernOn(t); jog(t, 1, t0 - 2.6);
      place(FAN26, fanP, yawOf(STP.clone().sub(fanP)), 'idle', [[t0, 'happy'], [Tst + 0.1, 'grin']], t, { still: true, k2cam: 0.5, hr: [0.2, 1.62, 0.46], hl: [-0.1, 1.3, 0.4] });
      holdAt(PHONE, FAN26, 'r', V(0, 0.07, 0), [0.1, FAN26.root.rotation.y, 0]); },
    { place: START_N, dofType: 'ms', focusOn: null, noDutch: true, crowd: 0.35 });
  fx(WT(14, 'stands') + 0.05, 'sparkle', () => PHONE.position.clone().add(V(0, 0.1, 0)), 0.45); }
// B14: a slow glide from the statue along the verge to the bright yellow forsythia bush a few steps away
{ const t0 = WT(14, 'few'), Tb = WT(14, 'bush'), t1 = TB(15);
  const A = STP.clone().add(V(0, 1.8, 0)), B = BUSHP.clone().add(V(0, 1.05, 0)), vy = yawOf(SN.clone().negate().addScaledVector(SD, 0.3)) / D2R;
  shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0), k = ease(t0 + 0.1, Tb + 0.1, t); return frame(A.clone().lerp(B, k), lerp(3.3, 3.1, k), vy, 6, 40); },
    (u, t) => { startUpd(t, 2026); spots(0); modernOn(t); jog(t, 2, t0 - 4.2); },
    { place: START_N, dofType: 'ms', focusOn: null, noDutch: true, crowd: 0.35 }); }

// ===================================================================================================================
// [15] "Rule breaker or hero? Tell me in the comments."
// B15: (xf) back to 1966: you peek out of the side of the yellow bush, hood up, look straight into the lens and grin; a
//      little nod on 'hero'. Held to the end.
{ const t0 = TB(15), Th = WT(15, 'hero'), Tc = WT(15, 'comments'), t1 = END;
  const camDir = SN.clone().negate().addScaledVector(SD, -0.35).normalize(), vy = yawOf(camDir) / D2R;
  const side = SD.clone().negate();   // peek out on the start-line side of the bush
  const peekP = BUSHP.clone().addScaledVector(side, 1.05).addScaledVector(camDir, 0.1); peekP.y -= 0.36;
  shot(t0, 'day', hold(t0, { tg: BUSHP.clone().addScaledVector(side, 0.7).add(V(0, 1.2, 0)).addScaledVector(camDir, 0.3), w: 2.3, yaw: vy, elev: 4, fov: 40 }, [{ T: Th - 0.04, f: 10, wMul: 0.9 }], { push: 0.0014, type: 'ms' }),
    (u, t) => { startUpd(t, 1966); spots(0); oldOn();
      if (PA?.peek) { PA.peek(t, { look: 'lens', expr: [[t0, 'smug'], [Th, 'grin']] }); return; }
      const Y = youFig('hoodie'); const rise = ease(t0 - 0.1, t0 + 0.4, t); const p = peekP.clone(); p.y += 0.12 * rise;
      place(Y, p, vy * D2R, 'kneel', [[t0, 'smug'], [Th, 'grin']], t, { accents: [Th, Tc], look: 0.25, k2cam: 0.9, hl: [-0.3, 0.9, 0.35], hr: [0.32, 0.95, 0.35] }); fitYOU(t, 'hoodie');
      Y.head.rotation.x += 0.08 * Math.max(0, Math.sin((t - Th) * 12)) * (t > Th && t < Th + 0.3 ? 1 : 0); Y.head.rotation.z += 0.12; },
    { place: START_N, xf: true, dofType: 'ms', focusOn: YOUS[0], noDutch: true, noFit: true, crowd: 0.35 });
  fx(Th + 0.05, 'sparkle', () => BUSHP.clone().addScaledVector(side, 1.1).add(V(0, 2.0, 0)).addScaledVector(camDir, 0.5), 0.6); }

// keep label shields in step; in every other shot (A's included) switch off my blood spots / sneakers, and put A's start
// village back in 1966 (my present-day shots set it to 'modern')
// A's hideBody() (face-only peeks in A's shots) hides YOU's body parts and only unhides them in A's own shots: restore
// the parts that were visible at build time before each of my shots (place / fit then set their own state)
const BODY0 = []; for (const c of YOUS) { for (const ch of c.body.children) if (ch !== c.head && ch.visible) BODY0.push(ch); for (const ch of c.root.children) if (ch !== c.body && ch.visible) BODY0.push(ch); }
const mine = new Set(S.filter(s => s.t >= TB(7) - 1e-6));
for (const sh of S) { const f = sh.act; if (!mine.has(sh)) { const onStart = sh.place === START_N; sh.act = (u, t) => { spots(0); if (onStart && START.userData.setEra) START.userData.setEra('1966'); f(u, t); }; continue; }
  sh.act = (u, t) => { for (const ch of BODY0) ch.visible = true; f(u, t); for (const L of LABS) L.userData.shieldCard.visible = L.visible; QSH.visible = QM.visible; }; }
}
