// Ep 031 shots, beats 0-4 (0 to TB(5)): the cold open (a crate on a parachute over the camp), 1943 in the rain-soaked
// jungle camp, the plane and the drop, dragging and cracking the crate, the green piano and its tuning kit, the sheet
// music nobody can read, the cook who can play, and the sunset sing-along. Owner: agent A. build(X) pushes this part's
// shots with X.shot() in time order. Everything is keyed to words (WT / TB) and is a pure function of t.
// Set: prototypes/ricks-look/war.js jungleCamp, registered as X.SETS.camp (indoor-lit: its own sky dome, clouds, rain
//   and light). Origin = the clearing centre; the camera's "front" looks from +z toward -z (the mess hut at the back).
//   Shot options read by the set: sky (0 rain .. 1 sunset), rain (0..1, default 1 - sky), sun, lamps, hideCrates.
// Registered for shots_b.js on X.P031 = {
//   YOU (big-head GI, red neckerchief, M1 helmet), COOK (apron, cook's cap), GIs: [BUD1..BUD4, EX1..EX3] (GIs),
//   PIANO (WAR.armyPiano; stands at P031.PO facing +z after A9), STOOL (piano stool), CRATE (landed crate, open),
//   DROP (WAR.supplyDrop: crate on a parachute; DROP.userData.set(t, { at, swing, billow, collapse })),
//   PLANE (WAR.c47), NOTES (WAR.noteStream), WAR (the module), W (the camp set), P (set-local -> world), G (x, z -> world on
//   the ground), PO (piano spot, set-local), SEAT (cook's stool spot, set-local),
//   props: { MUG, CROWBAR, KIT, SHEET, SOCK, HELM }, props0 (hides hand props, resets head turns and hats; call it first
//   in every shot that uses this cast), reach (IK helper: reach(c, 'r'|'l', worldPoint, redo)), aimProp, singAlong(t, o)
//   (poses the whole sunset crowd round the piano at time t; o.cam for face2cam) }.
import * as WAR from '../../prototypes/ricks-look/war.js';
import { makeHat } from '../../prototypes/ricks-look/hats.js';
import { pourStream } from '../../prototypes/ricks-look/amazonia.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, place, shot, hold, fx, cam, fromCam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const W = X.SETS.camp || X.addSet('camp', WAR.jungleCamp(THREE, {})); W.userData.cam = cam;
const WU = W.userData, H = WU.heightAt, P = (x, y, z) => wp(W, V(x, y, z)), G = (x, z, dy = 0) => P(x, H(x, z) + dy, z);
const LAND = WU.marks.land, OPEN = WU.marks.open, PO = V(1.2, 0, 1.9), SEAT = V(1.2, 0, 1.9 + 0.78);

// ---------------- cast ----------------
const gi = (seed, o = {}) => X.addCast(makeSticky(THREE, WAR.giSpec(seed, o)));
const YOU = gi(21, { costume: { neckerchief: '#d8322a' } });
const COOK = X.addCast(makeSticky(THREE, WAR.cookSpec(24)));
const BUD1 = gi(27), BUD2 = gi(29, { color: '#748240' }), BUD3 = gi(33), BUD4 = gi(35, { color: '#66743a' });
const EX1 = gi(37, { color: '#7a8644' }), EX2 = gi(39), EX3 = gi(41, { helmet: false });
const GIs = [BUD1, BUD2, BUD3, BUD4, EX1, EX2, EX3], ALL = [YOU, COOK, ...GIs];

// ---------------- props ----------------
const hp = (o, c, s = 'r') => { o.traverse(m => (m.userData.noCheck = true)); c.hand(s).add(o); o.visible = false; return o; };
const PIANO = X.addProp(WAR.armyPiano(THREE)), STOOL = X.addProp(WAR.pianoStool(THREE)); STOOL.traverse(m => (m.userData.noCheck = true));   // sat on (the seated body dips into the cushion)
const CRATE = X.addProp(WAR.crate(THREE)), DROP = X.addProp(WAR.supplyDrop(THREE)), PLANE = X.addProp(WAR.c47(THREE));
const SPLASH = X.addProp(WAR.mudSplash(THREE, { seed: 3 })), SPL2 = X.addProp(WAR.mudSplash(THREE, { seed: 7 })), SPL3 = X.addProp(WAR.mudSplash(THREE, { seed: 11 }));
const NOTES = X.addProp(WAR.noteStream(THREE, { n: 9 })), DRIPS = X.addProp(WAR.drips(THREE, { n: 30 })), DRIP2 = X.addProp(WAR.drips(THREE, { n: 26, seed: 4 }));
const POUR = X.addProp(pourStream(THREE, { dark: '#5a8cc0', mid: '#a8d0ee', light: '#eef8ff', foam: '#f4fbff', ring: '#ffffff', emissive: '#2a4a70', opacity: 0.8 }));
const SEATBOX = X.addProp((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.4), new THREE.MeshStandardMaterial({ color: '#6c7a36', roughness: 0.6 })); m.position.y = 0.21; g.add(m);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.44), new THREE.MeshStandardMaterial({ color: '#56632c', roughness: 0.6 })); lid.position.y = 0.43; g.add(lid); g.traverse(m => (m.userData.noCheck = true)); return g; })());   // sat on
// hand props (hang on the cast; props0 hides them)
const MUG = hp(WAR.tinMug(THREE), BUD3); MUG.scale.setScalar(1.6);
const MUGW = X.addProp(WAR.tinMug(THREE)); MUGW.scale.setScalar(1.6);
const CROWBAR = hp((() => { const g = new THREE.Group(), b = WAR.crowbar(THREE); b.rotation.x = Math.PI / 2; b.position.z = 0.0; g.add(b); g.scale.setScalar(1.25); return g; })(), YOU);
const KIT = X.addProp(WAR.tuningKit(THREE)); KIT.traverse(m => (m.userData.noCheck = true)); KIT.scale.setScalar(1.5);
const SHEET = X.addProp(WAR.sheetMusic(THREE)); SHEET.scale.setScalar(1.25);
const SOCK = hp(WAR.sock(THREE), YOU); SOCK.scale.setScalar(1.4);
const HELM = hp(makeHat(THREE, 'm1', { color: '#5e6c34', flat: true }), BUD1); HELM.scale.set(1.15, 1.15, 1.15);
const ROPES = [0, 1, 2, 3].map(() => { const r = X.addProp(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#c4a46a', roughness: 0.9 }))); r.userData.noCheck = true; return r; });
const props0 = () => { for (const o of [MUG, CROWBAR, KIT, SOCK, HELM]) o.visible = false; for (const c of ALL) { c.head.rotation.y = 0; if (c.hat) c.hat.visible = true; c.turn = null; } };

// ---------------- helpers ----------------
const S_ = (o) => ({ place: 'camp', noFit: true, ...o });
const kick = (k) => { X.S.at(-1).kicks = k; };
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);   // expressions as sequences: deterministic (no continuous-time blink detection)
const pl = (c, p, ry, pose, ex, t, o) => place(c, p, ry, pose, E(ex), t, o);
const look = (c, x = 0, y = 0) => { c.head.rotation.x = x; c.head.rotation.y = clamp(y, -0.5, 0.5); c.root.updateMatrixWorld(true); };   // SET head turns (never add)
const invY = (Y) => (Y > 1.27 ? Y + 0.13 : Y > 0.92 ? (Y - 0.29) / 0.7 : Y);
function reach(c, s, Wp, redo, extra = {}) { redo(extra); const L = c.body.worldToLocal(Wp.clone()), sg = s === 'r' ? 1 : -1; redo({ ...extra, [s === 'r' ? 'hr' : 'hl']: [(L.x - sg * 0.045) / 0.8, invY(L.y), L.z / 0.55] }); }
function reach2(c, R, L, redo, extra = {}) { redo(extra); const hv = (Wp, sg) => { const q = c.body.worldToLocal(Wp.clone()); return [(q.x - sg * 0.045) / 0.8, invY(q.y), q.z / 0.55]; }; redo({ ...extra, hr: hv(R, 1), hl: hv(L, -1) }); }
const aimProp = (o, dir, side) => { const z = dir.clone().normalize(), x = side.clone().sub(z.clone().multiplyScalar(side.dot(z))).normalize(), y = z.clone().cross(x);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); o.parent.updateMatrixWorld(true); const pq = o.parent.getWorldQuaternion(new THREE.Quaternion()); o.quaternion.copy(pq.invert().multiply(q)); o.updateMatrixWorld(true); };
const rope = (R, a, b, sag = 0.08) => { R.visible = true; R.geometry.dispose(); const m = a.clone().lerp(b, 0.5); m.y -= sag; R.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 8, 0.022, 6, false); };
const pianoAt = (p, ry = 0) => { PIANO.visible = true; PIANO.position.copy(p); PIANO.rotation.set(0, ry, 0); PIANO.updateMatrixWorld(true); };
const crateAt = (p, open, o = {}) => { CRATE.visible = true; CRATE.position.copy(p); CRATE.rotation.set(0, 0, 0); CRATE.userData.open(open); CRATE.userData.sling(!!o.sling); CRATE.userData.splinters(o.spl ?? -1); CRATE.updateMatrixWorld(true); };
const sway = (c, t, a = 1, ph = 0) => { const s = Math.sin(t * 2.4 + ph); c.body.rotation.z += s * 0.09 * a; c.body.position.x += s * 0.03 * a; c.root.updateMatrixWorld(true); };
const shoulder = (c, s) => c.root.localToWorld(V(s * 0.2, 1.36, 0.02));
const sing = (t, ph) => 0.35 + 0.65 * Math.abs(Math.sin(t * 7.5 + ph));
// rain levels and the sky through the beat: heavy rain, easing after the reveal, sunset at the sing-along
const RAIN = { sky: 0, rain: 1 };

// ---------------- key times ----------------
const T = { pianos: WT(0, 'pianos'), soldiers: WT(0, 'soldiers'), war: WT(0, 'war'), a0: WT(0, 'middle'), para0: WT(0, 'parachute'),
  b1: TB(1), youre: WT(1, "You're"), muddy: WT(1, 'muddy'), and1: WT(1, 'and'), stopped: WT(1, 'stopped'), raining: WT(1, 'raining'), weeks: WT(1, 'weeks'),
  b2: TB(2), plane: WT(2, 'plane'), roars: WT(2, 'roars'), overhead: WT(2, 'overhead'), and2: WT(2, 'and'), huge: WT(2, 'huge'), crate: WT(2, 'crate'), floats: WT(2, 'floats'), down: WT(2, 'down'), parachute: WT(2, 'parachute'),
  b3: TB(3), four: WT(3, 'Four'), drag: WT(3, 'drag'), mud: WT(3, 'mud'), and3: WT(3, 'and'), crack: WT(3, 'crack'), open: WT(3, 'open'), inside: WT(3, 'Inside'), green: WT(3, 'green'), piano: WT(3, 'piano'), with: WT(3, 'with'), tuning: WT(3, 'tuning'), kit: WT(3, 'kit'),
  b4: TB(4), read: WT(4, 'read'), music: WT(4, 'music'), but: WT(4, 'but'), cook: WT(4, 'cook'), play: WT(4, 'play'), by: WT(4, 'By'), sunset: WT(4, 'sunset'), whole: WT(4, 'whole'), singing: WT(4, 'singing'), b5: TB(5) };
const TL_ = T.parachute + 0.06;                    // the crate hits the mud
const crateY = (t) => Math.max(0, 12.5 * (TL_ - t) / (TL_ - T.and2) * (1 - 0.0) );   // crate bottom height above the landing spot (beat 2)
const dragK = (t) => ease(T.drag - 0.05, T.mud, t), crateZ = (t) => lerp(LAND.z, OPEN.z, dragK(t));

// ================= BEAT 0: "Why would an army in the middle of a war parachute pianos to its soldiers?" =================
// A1a (0 - 'a'): low wide-lens angle from the clearing up into the bright rainy sky: the crate swings under its parachute
// over the jungle; YOU in the foreground looks up, mouth open, and points at it; two GIs behind shade their eyes.
const A1drop = (t) => P(1.2, 8.6 - 0.5 * t, -5);
{ const t0 = 0, YP = G(0.15, 7.4);
  shot(t0, 'in', hold(t0, fromCam(W, { p: V(0.45, 1.05, 10.7), l: V(0.5, 2.5, 4.9) }, 65), [], { push: 0.0016, type: 'ws' }),
  (u, t) => { props0(); DROP.visible = true; DROP.userData.crate.visible = true; DROP.userData.set(t, { at: A1drop(t) });
    pl(YOU, YP, RY(18), 'idle', [[0, 'shock'], [T.war, 'grin']], t, { hl: [-0.42, 2.0 + Math.sin(t * 5) * 0.03, 0.3], still: true }); look(YOU, -0.28, 0.12);
    pl(BUD1, G(1.75, 4.6), RY(-14), 'brow', 'surprised', t); look(BUD1, -0.25); pl(BUD2, G(-1.1, 4.2), RY(16), 'pointup', 'shock', t); look(BUD2, -0.25); },
  S_({ focusOn: YOU, ...RAIN, dofType: 'ws' }));
  }
// A1b ('middle' - 'pianos'): up in the rain beside the crate: it swings under the canopy, lines taut; snap zoom on
// "parachute" (re-keyed for the Chatterbox timing so every shot runs at least 1.2 s).
const T2 = T.pianos;
{ const t0 = T.a0, C0 = V(0.8, 9.0, -15);
  const at = (t) => P(C0.x, C0.y - 0.6 * (t - t0), C0.z);
  shot(t0, 'in', hold(t0, { tg: P(0.8, 9.0 + 1.6 - 0.6 * 0.6, -15), w: 4.6, yaw: 18, elev: -10, fov: 40 }, [{ T: T.para0, f: 8, w: 3.1, tg: P(0.8, 9.0 + 0.9 - 0.6 * (T.para0 - t0 + 0.2), -15) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); DROP.visible = true; DROP.userData.crate.visible = true; DROP.userData.set(t, { at: at(t) }); },
  S_({ ...RAIN, dofType: 'ms' }));
  fx(T.para0 + 0.04, 'sparkle', () => at(T.para0).add(V(0.5, 1.3, 0.5)), 0.9); }
// A2 ('pianos' - beat 1): three GIs look up together, helmets tilting back; the front one drops his tin mug on "soldiers"
// (it falls and splashes in the mud).
{ const t0 = T2, Tm = T.soldiers + 0.02, BP = G(0.55, 6.3), B1 = G(-0.45, 5.75), B2 = G(-1.4, 6.25);
  const pose3 = (t) => { pl(BUD3, BP, RY(-14), 'idle', [[0, 'surprised'], [Tm - 0.1, 'shock']], t, t < Tm ? { hr: [0.18, 1.3, 0.34], still: true } : { hr: [0.3, 1.0, 0.36], still: true }); look(BUD3, -lerp(0.05, 0.3, ease(t0, t0 + 0.3, t))); };
  const mug0 = (() => { pose3(Tm); return BUD3.handWorld('r', V(0, 0, 0)).add(V(0, -0.05, 0.05)); })();
  shot(t0, 'in', hold(t0, { tg: P(-0.35, 1.35, 6.1), w: 2.55, yaw: 6, elev: -3, fov: 40 }, [], { push: 0.0022, type: 'ms' }),
  (u, t) => { props0(); pose3(t); MUG.visible = t < Tm;
    pl(BUD1, B1, RY(8), 'brow', [[0, 'focus'], [t0 + 0.25, 'surprised']], t); look(BUD1, -lerp(0.0, 0.32, ease(t0 + 0.05, t0 + 0.35, t)));
    pl(BUD2, B2, RY(18), 'idle', [[0, 'neutral'], [t0 + 0.35, 'shock']], t, { hl: [-0.42, 1.62, 0.24] }); look(BUD2, -lerp(0.0, 0.3, ease(t0 + 0.12, t0 + 0.42, t)));
    if (t >= Tm) { const dt = t - Tm, y = Math.max(H(mug0.x, mug0.z) + 0.02, mug0.y - 4.9 * dt * dt); MUGW.visible = true; MUGW.position.set(mug0.x + dt * 0.25, y, mug0.z + dt * 0.3); MUGW.rotation.set(dt * 7, 0, dt * 4); }
    const tl = Tm + Math.sqrt(Math.max(0, mug0.y - H(mug0.x, mug0.z)) / 4.9); SPL3.visible = t >= tl; SPL3.position.set(mug0.x + (tl - Tm) * 0.25, H(mug0.x, mug0.z), mug0.z + (tl - Tm) * 0.3); SPL3.userData.set(t - tl, 0.28); },
  S_({ focusOn: BUD3, ...RAIN }));
  fx(Tm + 0.32, 'impact', () => mug0.clone().setY(H(mug0.x, mug0.z) + 0.1), 0.25); }

// ================= BEAT 1: "It's nineteen forty three. You're a soldier in a muddy jungle camp, and it hasn't stopped raining for weeks." (1943)
// A3 (beat 1 - "You're"): the camp in the rain from a raised angle: tents down both sides, the mess hut, palms and the
// jungle wall; YOU and a buddy trudge up the duckboards toward the lens.
{ const t0 = T.b1, t1 = T.youre;
  shot(t0, 'in', hold(t0, fromCam(W, { p: V(0.7, 1.85, 15.2), l: V(0.35, 1.6, 3.5) }, 40), [], { push: 0.0014, type: 'ws' }),
  (u, t) => { props0(); X.walkTo(YOU, G(0.0, 8.2), G(0.0, 9.6), u, 0, 1, 0, 'idle', 'sad', t, { step: 0.5 }); X.walkTo(BUD1, G(1.1, 7.5), G(1.1, 8.9), u, 0, 1, 0, 'idle', 'sad', t, { step: 0.5 });
    pl(BUD4, G(-4.3, 2.4), RY(70), 'idle', 'bored', t); },
  S_({ focusOn: YOU, xf: true, ...RAIN, dofType: 'ws' })); }
// A4a ("You're" - 'and'): YOU slogs toward the lens through ankle-deep mud beside the duckboards, miserable; mud splashes at
// his boots.
{ const t0 = T.youre, t1 = T.and1, A = G(1.6, 3.4), B = G(1.6, 5.0);
  const at = (t) => A.clone().lerp(B, clamp((t - t0) / (t1 - t0)));
  shot(t0, 'in', hold(t0, { tg: A.clone().add(V(0.05, 1.2, 0.2)), w: 2.15, yaw: 8, elev: 3, fov: 40 }, [{ at: 0.02, dur: t1 - t0, tg: B.clone().add(V(0.05, 1.2, 0.2)), w: 2.0 }, { T: T.muddy, f: 8, w: 1.75, tg: B.clone().add(V(0.05, 0.85, 0.2)) }], { push: 0.001, type: 'ms' }),
  (u, t) => { props0(); X.walkTo(YOU, A, B, u, 0, 1, 0, 'idle', [[0, 'sad'], [T.muddy, 'pain']], t, { step: 0.5 }); YOU.body.position.y -= 0.06; YOU.root.updateMatrixWorld(true);
    pl(BUD2, G(-0.5, 1.0), RY(30), 'hips', 'bored', t); },
  S_({ focusOn: YOU, ...RAIN }));
}
// mud splashes at the boots (geometry, not the fx sprite)
{ const s = X.S.at(-1), f = s.act, A = G(1.6, 3.4), B = G(1.6, 5.0), at = (t) => A.clone().lerp(B, clamp((t - T.youre) / (T.and1 - T.youre)));
  const k1 = lerp(T.youre, T.and1, 0.28), k2 = lerp(T.youre, T.and1, 0.62);
  s.act = (u, t) => { f(u, t); const p1 = at(k1).add(V(-0.12, 0, 0.12)), p2 = at(k2).add(V(0.12, 0, 0.12));
    SPLASH.visible = true; SPLASH.position.copy(p1); SPLASH.userData.set(t - k1, 0.3); SPL2.visible = true; SPL2.position.copy(p2); SPL2.userData.set(t - k2, 0.3); }; }
// A4b ('and' - beat 2): under the tent fly: YOU sits on an ammo box wringing out a sock, rain pouring off his helmet brim
// and the fly edge; beside him a buddy tips the water out of his helmet.
{ const t0 = T.and1, YP = P(-3.55, 0, 6.85), BPp = P(-3.65, 0, 5.55);
  shot(t0, 'in', hold(t0, { tg: P(-3.6, 1.28, 6.2), w: 2.7, yaw: 82, elev: 4, fov: 40 }, [{ T: T.raining, f: 8, w: 2.3, tg: P(-3.6, 1.25, 6.3) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); SEATBOX.visible = true; SEATBOX.position.copy(YP).add(V(0, 0, -0.05)); SEATBOX.rotation.y = RY(90);
    const tw = Math.sin(t * 6) * 0.9, sq = 0.04 * Math.sin(t * 6);
    pl(YOU, YP, RY(90), 'sit', [[0, 'sad'], [T.raining, 'pain'], [T.weeks, 'sad']], t, { seat: 0.47, hl: [-0.1, 1.18 + sq, 0.34], hr: [0.1, 1.34 - sq, 0.34], still: true }); look(YOU, 0.12);
    SOCK.visible = true; SOCK.position.set(0, 0, 0); SOCK.rotation.set(0, 0, 0); SOCK.userData.twist(tw);
    // the buddy: helmet off, upside down, tipped forward on "stopped" to pour the water out
    const tip = ease(T.and1 + 0.25, T.stopped, t);
    pl(BUD1, BPp, RY(80), 'idle', [[0, 'bored'], [T.stopped, 'sceptical']], t, { hr: [0.42, 0.98 + 0.08 * tip, 0.36], hl: [0.12, 0.95 + 0.08 * tip, 0.4], still: true }); look(BUD1, 0.12, -0.25);
    if (BUD1.hat) BUD1.hat.visible = false; HELM.visible = true; HELM.position.set(-0.1, 0.05, 0.12); HELM.rotation.set(Math.PI + tip * 1.25, 0, 0.2);
    BUD1.root.updateMatrixWorld(true); const lip = HELM.localToWorld(V(0, 0.05, 0.3));
    POUR.visible = tip > 0.6; if (POUR.visible) POUR.userData.update(t, lip, V(lip.x + 0.05, H(lip.x, lip.z) + 0.01, lip.z + 0.06), { k: clamp((tip - 0.6) * 3), r0: 0.03, r1: 0.04, ripR: 0.22, speed: 3 });
    // drips: YOU's helmet brim and the sock; the fly edge in front
    const hw = (x, y, z) => YOU.head.localToWorld(V(x, y, z)), sk = YOU.handWorld('r', V(0, 0, 0)).add(V(0.02, -0.42, 0.04));
    DRIPS.visible = true; DRIPS.userData.update(t, [hw(-0.3, 0.12, 0.1), hw(0.3, 0.12, 0.1), hw(0, 0.12, 0.32), hw(-0.18, 0.1, 0.28), hw(0.2, 0.1, 0.28), sk, sk], 1, { fall: 0.9, size: 0.016 });
    const FE = []; for (let i = 0; i < 13; i++) FE.push(P(-2.95, 1.62, 4.6 + i * 0.27)); DRIP2.visible = true; DRIP2.userData.update(t, FE, 1, { fall: 1.6, size: 0.014, jx: 0.02, jz: 0.06 }); },
  S_({ focusOn: YOU, ...RAIN, sun: V(0.6, 0.7, 0.3) })); }

// ================= BEAT 2: "Then a plane roars overhead, and a huge wooden crate floats down on a parachute." =============
// A5 (beat 2 - 'and'): low in the mud looking up past YOU: the twin-engine olive cargo plane roars across the sky in
// profile, low over the clearing, filling the frame; YOU looks up, then ducks on "roars" (camera kick).
{ const t0 = T.b2, xAt = (t) => -16 + 30 * (t - t0), YP = G(0.0, 5.2);
  shot(t0, 'in', hold(t0, fromCam(W, { p: V(0.55, 1.0, 9.2), l: V(0.57, 3.44, 3.72) }, 52), [], { push: 0.0005, type: 'ws' }),
  (u, t) => { props0(); PLANE.visible = true; PLANE.position.copy(P(xAt(t), 28 - 0.04 * xAt(t), -30)); PLANE.rotation.set(0, Math.PI / 2, 0); PLANE.rotateZ(0.6 + 0.03 * Math.sin(t * 1.3)); PLANE.rotateX(-0.04); PLANE.userData.update(t);
    const duck = ease(T.roars - 0.05, T.roars + 0.2, t) * (1 - 0.6 * ease(T.overhead + 0.25, T.and2, t));
    pl(YOU, YP, RY(14), duck > 0.5 ? 'head' : 'pointup', [[0, 'surprised'], [T.roars - 0.05, 'shock']], t, { still: true }); YOU.body.position.y -= 0.1 * duck; YOU.body.rotation.x = 0.15 * duck; YOU.root.updateMatrixWorld(true); look(YOU, -0.32 * (1 - duck) + 0.05 * duck, 0.15); },
  S_({ ...RAIN, dofType: 'ws' }));
  kick([[T.overhead + 0.1, 0.7]]); }   // no kick on 'roars' (a plane passing is not an impact; its sign-flip frame read as a one-frame pop in QA)
// A6a ('and' - 'down'): up by the palm crowns: the big wooden crate swings under the canopy, sinking past the treetops
// through the rain.
{ const t0 = T.and2, t1 = T.down;
  const at = (t) => P(LAND.x, crateY(t), LAND.z);
  shot(t0, 'in', hold(t0, { tg: at(t0).add(V(0, 2.4, 0)), w: 4.6, yaw: 22, elev: -6, fov: 40 }, [{ at: 0.02, dur: t1 - t0, tg: at(t1).add(V(0, 2.1, 0)), w: 4.2 }, { T: T.crate, f: 8, w: 3.6 }], { push: 0.001, type: 'ms' }),
  (u, t) => { props0(); DROP.visible = true; DROP.userData.crate.visible = true; DROP.userData.set(t, { at: at(t) }); },
  S_({ ...RAIN, dofType: 'ms' }));
  fx(T.crate + 0.05, 'sparkle', () => at(T.crate).add(V(0.7, 1.4, 0.5)), 0.9); }
// A6b ('down' - beat 3): ground level behind YOU's shoulder: the crate drops into frame and slams into the mud on
// "parachute" (mud crown, blobs, splat, kick); the canopy sags and slides down beside it. YOU flinches back toward us.
{ const t0 = T.down, YP = G(-0.25, -2.0);
  const at = (t) => P(LAND.x, crateY(t), LAND.z), col = (t) => ease(TL_ + 0.12, TL_ + 1.1, t);
  shot(t0, 'in', hold(t0, { tg: P(0.65, 1.35, -2.3), w: 3.1, yaw: 8, elev: 3, fov: 40 }, [{ T: TL_, f: 6, w: 2.8, tg: P(0.6, 1.15, -2.3) }], { push: 0.0016, type: 'fs' }),
  (u, t) => { props0(); DROP.visible = true; DROP.userData.crate.visible = true; DROP.userData.set(t, { at: at(t), swing: 1 - ease(t0, TL_, t), collapse: col(t) });
    const jb = ease(TL_, TL_ + 0.25, t);
    pl(YOU, YP.clone().add(V(-0.12 * jb, 0, 0.3 * jb)), RY(22), jb > 0.1 ? 'clutch' : 'brow', [[0, 'surprised'], [TL_ - 0.02, 'shock']], t, { still: true }); look(YOU, -0.2 * (1 - jb), 0.2 * (1 - jb));
    SPLASH.visible = true; SPLASH.position.copy(G(LAND.x, LAND.z + 0.2)); SPLASH.userData.set(t - TL_, 1.7); },
  S_({ focusOn: YOU, ...RAIN, dofType: 'fs' }));
  kick([[TL_ + 0.01, 1.8]]); fx(TL_ + 0.01, 'impact', () => G(LAND.x + 0.9, LAND.z + 0.5, 0.3), 0.8); }

// ================= BEAT 3: "Four of you drag it out of the mud and crack it open. Inside is an army green piano, with a tuning kit."
// A7 (beat 3 - 'mud'+): four GIs haul the crate toward the lens on ropes over their shoulders, leaning into it; the crate
// ploughs out of the mud; the collapsed parachute lies behind.
const T8 = T.mud;   // A8 starts on 'mud' (A7 >= 1.2 s)
const HAUL = [[YOU, 0.42, 2.45, 0], [BUD1, -0.5, 1.95, 1.3], [BUD2, 1.3, 1.85, 2.1], [BUD3, -1.35, 1.45, 0.6]];
{ const t0 = T.b3;
  shot(t0, 'in', hold(t0, { tg: P(LAND.x + 0.1, 1.05, LAND.z + 1.9), w: 2.75, yaw: -8, elev: 14, fov: 40 }, [{ T: T.drag, dur: T8 - T.drag, tg: P(LAND.x + 0.1, 1.05, crateZ(T8) + 2.0), w: 2.6 }], { push: 0.0012, type: 'ms' }),
  (u, t) => { props0(); DROP.visible = true; DROP.userData.crate.visible = false; DROP.userData.set(t, { at: G(LAND.x, LAND.z), swing: 0, collapse: 1 });
    const cz = crateZ(t); crateAt(G(LAND.x, cz), 0, { sling: true }); const pull = Math.sin(t * 7) * 0.04, k = dragK(t);
    HAUL.forEach(([c, dx, dz, ph], i) => { const p = G(LAND.x + dx, cz + dz);
      pl(c, p, RY(-4 + dx * 4), 'idle', i === 0 ? [[0, 'focus'], [T.drag, 'pain']] : [[0, 'focus'], [T.drag + 0.1 * i, 'pain']], t, { still: true, hl: [-0.2, 1.46 + pull, -0.02], hr: [0.16, 1.4 + pull, 0.0], fl: [-0.12, 0.05 + Math.max(0, Math.sin(t * 5 + ph)) * 0.08 * k, 0.12], fr: [0.12, 0.05 + Math.max(0, -Math.sin(t * 5 + ph)) * 0.08 * k, -0.1] });
      c.body.rotation.x = 0.2 + 0.12 * k + Math.sin(t * 7 + ph) * 0.04; c.root.updateMatrixWorld(true);
      const a = CRATE.localToWorld(V(dx * 0.35, 1.25, 0.43)); rope(ROPES[i], a, c.handWorld('l', V(0, 0, 0)), 0.05); }); },
  S_({ focusOn: YOU, ...RAIN }));
  fx(T.drag + 0.15, 'dust', () => G(LAND.x, crateZ(T.drag + 0.15) + 0.5, 0), 0.6); }
{ const s = X.S.at(-1), f = s.act; s.act = (u, t) => { f(u, t); const k1 = T.drag + 0.1, k2 = T.mud - 0.2;
    SPLASH.visible = true; SPLASH.position.copy(G(LAND.x - 0.6, crateZ(k1) + 0.5)); SPLASH.userData.set(t - k1, 0.55); SPL2.visible = true; SPL2.position.copy(G(LAND.x + 0.7, crateZ(k2) + 0.5)); SPL2.userData.set(t - k2, 0.55); }; }
// A8 ('mud' - 'is'): at the crate's front corner YOU heaves on a crowbar: the lid edge cracks (splinters, impact, kick)
// on "crack", then the whole front panel falls away flat into the mud on "open" (slam, splash). YOU hops back.
const Tslam = T.open + 0.34, openK = (t) => clamp((t - T.open) / 0.42);
{ const t0 = T8, C = () => CRATE.localToWorld(V(-0.72, 1.22, 0.45)), YP = G(OPEN.x - 1.25, OPEN.z + 0.85);
  const th = (t) => lerp(1.0, 0.25, ease(T.crack - 0.25, T.crack + 0.05, t)) + (t > T.crack ? -0.1 * ease(T.crack, T.crack + 0.2, t) : 0);
  shot(t0, 'in', hold(t0, { tg: P(OPEN.x - 0.45, 1.1, OPEN.z + 0.45), w: 2.6, yaw: -10, elev: 6, fov: 40 }, [{ T: T.crack, f: 6, w: 2.05, tg: P(OPEN.x - 0.6, 1.2, OPEN.z + 0.4) }, { T: T.open + 0.1, f: 12, w: 2.75, tg: P(OPEN.x - 0.6, 1.0, OPEN.z + 0.5) }], { push: 0.001, type: 'ms' }),
  (u, t) => { props0(); DROP.visible = true; DROP.userData.crate.visible = false; DROP.userData.set(t, { at: G(LAND.x, LAND.z), swing: 0, collapse: 1 });
    crateAt(G(OPEN.x, OPEN.z), openK(t), { spl: t - T.crack }); PIANO.visible = true; pianoAt(G(OPEN.x, OPEN.z - 0.08, 0.07));
    const back = ease(T.open, T.open + 0.3, t), c = C(), ang = th(t), dir = V(-Math.cos(ang), Math.sin(ang), 0.32).normalize(), grip = c.clone().addScaledVector(dir, 0.62);
    const redo = (o) => pl(YOU, YP.clone().add(V(-0.12 * back, 0, 0.3 * back)), RY(40), 'idle', [[0, 'focus'], [T.crack - 0.1, 'pain'], [T.open + 0.05, 'shock']], t, { still: true, k2cam: 0.35, ...o });
    if (t < T.open + 0.05) { reach2(YOU, grip, grip.clone().addScaledVector(dir, 0.2), redo); CROWBAR.visible = true; aimProp(CROWBAR, dir.clone().negate(), V(0, 0, 1)); }
    else redo({ hl: [-0.45, 1.3, 0.25], hr: [0.45, 1.3, 0.25] });
    SPL2.visible = true; SPL2.position.copy(G(OPEN.x, OPEN.z + 1.2)); SPL2.userData.set(t - Tslam, 0.75); },
  S_({ focusOn: YOU, rain: 0.9 }));
  kick([[T.crack + 0.02, 1.0], [Tslam, 1.4]]); fx(T.crack + 0.01, 'impact', () => C(), 0.45); fx(Tslam + 0.01, 'dust', () => G(OPEN.x, OPEN.z + 1.0, 0.05), 0.9); }
// A9a ('is' - just before 'with'): the reveal: an olive-drab upright piano standing in the open crate (sparkle); YOU and the others
// gape. Snap zoom onto the piano on "piano" (STEINWAY on the fallboard).
{ const t0 = WT(3, 'is');
  shot(t0, 'in', hold(t0, { tg: P(OPEN.x + 0.3, 1.15, OPEN.z + 0.3), w: 2.7, yaw: 6, elev: 6, fov: 40 }, [{ T: T.piano, f: 9, w: 1.75, tg: P(OPEN.x + 0.05, 0.85, OPEN.z) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); crateAt(G(OPEN.x, OPEN.z), 1); pianoAt(G(OPEN.x, OPEN.z - 0.08, 0.07));
    pl(YOU, G(OPEN.x + 1.12, OPEN.z + 0.95), RY(-22), 'idle', [[0, 'surprised'], [T.inside + 0.15, 'shock'], [T.green, 'grin']], t, { hl: [-0.36, 1.25, 0.28], hr: [0.36, 1.25, 0.28] });
    pl(BUD1, G(OPEN.x - 0.85, OPEN.z - 0.85), RY(14), 'idle', [[0, 'surprised'], [T.inside + 0.25, 'shock']], t, { hl: [-0.08, 1.48, 0.36], hr: [0.08, 1.46, 0.36] });
    pl(BUD2, G(OPEN.x + 0.5, OPEN.z - 1.25), RY(-8), 'head', [[0, 'shock']], t); pl(BUD3, G(OPEN.x - 1.75, OPEN.z + 0.1), RY(24), 'idle', [[0, 'shock'], [T.piano, 'grin']], t); },
  S_({ focusOn: YOU, rain: 0.75 }));
  fx(WT(3, 'is') + 0.08, 'sparkle', () => G(OPEN.x - 0.4, OPEN.z + 0.2, 1.05), 1.0); }
// A9b (just before 'with' - beat 4): close on YOU holding the tuning-kit tin: the lid pops open on "tuning" (hammer, felt mutes, booklet).
{ const t0 = T.with - 0.15, YP = G(OPEN.x + 1.6, OPEN.z + 1.6), lid = (t) => ease(T.tuning - 0.05, T.tuning + 0.25, t);
  shot(t0, 'in', hold(t0, { tg: YP.clone().add(V(0, 1.3, 0.1)), w: 1.6, yaw: -6, elev: 8, fov: 40 }, [{ T: T.tuning, f: 8, w: 1.3, tg: YP.clone().add(V(0, 1.2, 0.25)) }], { push: 0.0018, type: 'cu' }),
  (u, t) => { props0(); crateAt(G(OPEN.x, OPEN.z), 1); pianoAt(G(OPEN.x, OPEN.z - 0.08, 0.07));
    pl(YOU, YP, RY(-6), 'idle', [[0, 'surprised'], [T.tuning + 0.1, 'grin']], t, { hl: [-0.22, 0.98, 0.5], hr: [0.22, 0.98, 0.5], still: true }); look(YOU, 0.12 + 0.1 * lid(t));
    YOU.root.updateMatrixWorld(true); KIT.visible = true; KIT.position.copy(YOU.handWorld('l', V(0, 0, 0)).lerp(YOU.handWorld('r', V(0, 0, 0)), 0.5).add(V(0, -0.06, 0.04)));
    KIT.rotation.set(0, 0, 0); KIT.rotateY(RY(-6)); KIT.rotateX(1.0); KIT.userData.lid(lid(t)); KIT.updateMatrixWorld(true); },
  S_({ focusOn: YOU, rain: 0.6, dofType: 'cu' }));
  }

// ================= BEAT 4: "Nobody can read music, but the cook can play. By sunset, the whole camp is singing." (WEEK 1) ===
// the piano now stands out of its crate on the boards (PO), its stool in front; the rain is easing.
// A10 (beat 4 - just before 'but'): YOU squints at the sheet music, upside down; on "music" he turns it the right way up, still lost;
// the two buddies shrug.
{ const t0 = T.b4, YP = G(2.45, 3.25), rot = (t) => Math.PI * (1 - ease(T.music - 0.05, T.music + 0.28, t));
  shot(t0, 'in', hold(t0, { tg: P(2.15, 1.3, 3.2), w: 2.2, yaw: -14, elev: 4, fov: 40 }, [{ T: T.read, f: 9, w: 1.6, tg: P(2.42, 1.42, 3.3) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); crateAt(G(OPEN.x, OPEN.z), 1); pianoAt(G(PO.x, PO.z)); STOOL.visible = true; STOOL.position.copy(G(SEAT.x, SEAT.z));
    pl(YOU, YP, RY(-4), 'idle', [[0, 'focus'], [T.music + 0.12, 'sceptical']], t, { hl: [-0.22, 1.0, 0.45], hr: [0.22, 1.0, 0.45], still: true }); look(YOU, 0.22);
    YOU.root.updateMatrixWorld(true); SHEET.visible = true; SHEET.position.copy(YOU.handWorld('l', V(0, 0, 0)).lerp(YOU.handWorld('r', V(0, 0, 0)), 0.5).add(V(0, 0.1, 0.06))); SHEET.rotation.set(-0.5, 0, rot(t));
    pl(BUD1, G(3.2, 2.55), RY(-18), t > T.read ? 'shrug' : 'idle', [[0, 'neutral'], [T.read, 'sceptical']], t);
    pl(BUD2, G(1.45, 3.65), RY(16), t > T.music - 0.1 ? 'shrug' : 'chin', [[0, 'focus'], [T.music, 'bored']], t); },
  S_({ focusOn: YOU, sky: 0.15, rain: 0.45 })); }
// A11 (just before 'but' - 'sunset'): from behind the piano: the cook in his apron and cap cracks his knuckles on "cook", then his hands hit
// the keys on "play" and notes fly up.
{ const t0 = T.but - 0.08, CP = G(SEAT.x, SEAT.z), Tk = T.cook, Tpl = T.play - 0.08;
  shot(t0, 'in', hold(t0, fromCam(W, { p: V(-1.45, 1.75, 4.6), l: V(1.15, 1.4, 2.35) }, 40), [{ T: Tpl, f: 8, w: 1.6 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); crateAt(G(OPEN.x, OPEN.z), 1); pianoAt(G(PO.x, PO.z)); STOOL.visible = true; STOOL.position.copy(CP);
    const playing = t >= Tpl, kn = ease(Tk - 0.1, Tk + 0.12, t) * (1 - ease(Tpl - 0.15, Tpl, t));
    const redo = (o) => pl(COOK, CP, RY(180 + 35), 'sit', [[0, 'smug'], [Tk, 'grin'], [Tpl, 'happy']], t, { seat: 0.52, still: true, k2cam: 0.5, ...o });
    if (!playing) redo({ hl: [-0.05 - 0.05 * kn, 1.22 + 0.06 * kn, 0.36 + 0.12 * kn], hr: [0.05 + 0.05 * kn, 1.22 + 0.06 * kn, 0.36 + 0.12 * kn] });
    else { const b = (ph) => 0.03 * Math.max(0, Math.sin(t * 16 + ph)), m = PIANO.userData.marks, L = PIANO.localToWorld(m.handL.clone().add(V(Math.sin(t * 3) * 0.08, b(0), 0))), R = PIANO.localToWorld(m.handR.clone().add(V(Math.sin(t * 2.3 + 1) * 0.08, b(1.6), 0)));
      reach2(COOK, R, L, redo); }
    look(COOK, playing ? 0.15 : 0, 0); PIANO.userData.play(t, playing ? 1 : 0, 2);
    NOTES.visible = playing; if (playing) NOTES.userData.update(t - Tpl, G(PO.x, PO.z, 1.15), clamp((t - Tpl) * 4), { rise: 0.9, spread: 0.55, size: 0.2, rate: 0.9 });
    pl(BUD4, G(2.3, 1.2), RY(-40), 'hips', [[0, 'bored'], [Tpl, 'surprised']], t); },
  S_({ focusOn: COOK, sky: 0.3, rain: 0.3, sun: V(-0.5, 0.6, -0.6) }));
  }

// A12 ('sunset' - beat 5, crossfade lands on "sunset"): golden sunset after the rain, puddles glowing: the whole camp gathered round the
// piano (behind it and at its sides, facing us and the low sun), arms over shoulders, swaying and singing; the cook plays
// with his back to us; YOU front three-quarter at the piano's right end; notes fly from the piano.
const CROWD = [[YOU, 2.5, 2.35, 0.0, -18], [BUD1, -0.15, 2.3, 0.6, 22], [BUD2, 2.75, 1.25, 1.1, -12], [BUD3, 0.55, 1.0, 1.7, 8], [BUD4, 1.6, 0.9, 2.3, -4],
  [EX1, -0.45, 1.25, 2.9, 14], [EX2, 1.05, -0.05, 3.5, 4], [EX3, 2.1, 0.05, 4.1, -8]];
function singAlong(t, o = {}) { const CP = G(SEAT.x, SEAT.z);
  pianoAt(G(PO.x, PO.z)); STOOL.visible = true; STOOL.position.copy(CP);
  const b = (ph) => 0.03 * Math.max(0, Math.sin(t * 16 + ph)), m = PIANO.userData.marks, Lk = PIANO.localToWorld(m.handL.clone().add(V(Math.sin(t * 3) * 0.08, b(0), 0))), Rk = PIANO.localToWorld(m.handR.clone().add(V(Math.sin(t * 2.3 + 1) * 0.08, b(1.6), 0)));
  const redo = (oo) => pl(COOK, CP, RY(180), 'sit', [[0, 'laugh']], t, { seat: 0.52, still: true, k2cam: 0.25, talk: sing(t, 0.3) * 0.8, ...oo });
  reach2(COOK, Rk, Lk, redo); sway(COOK, t, 0.5);
  PIANO.userData.play(t, 1, 3);
  // first place everyone (swaying in unison), then hook arms over the neighbours' shoulders
  CROWD.forEach(([c, x, z, ph, ry], i) => { pl(c, G(x, z), RY(ry), 'idle', [[0, i % 3 ? 'happy' : 'grin']], t, { still: true, talk: sing(t, ph), k2cam: 0.85 }); sway(c, t, 1, 0); });
  const pairs = [[BUD3, BUD4, 'r'], [EX2, EX3, 'r'], [EX1, BUD3, 'r']];
  for (const [a, bb, s] of pairs) { const sp = shoulder(bb, s === 'l' ? 1 : -1); const row = CROWD.find(q => q[0] === a); const redoA = (oo) => { pl(a, G(row[1], row[2]), RY(row[4]), 'idle', [[0, 'grin']], t, { still: true, talk: sing(t, row[3]), k2cam: 0.85, ...oo }); sway(a, t, 1, 0); };
    reach(a, s, sp, redoA, s === 'l' ? { hr: [0.3, 1.0 + 0.6 * Math.max(0, Math.sin(t * 4.8)), 0.2] } : { hl: [-0.3, 1.0 + 0.6 * Math.max(0, Math.sin(t * 4.8 + row[3])), 0.2] }); }
  // YOU pumps a fist in time
  { const r = CROWD[0]; pl(YOU, G(r[1], r[2]), RY(r[4]), 'idle', [[0, 'grin']], t, { still: true, talk: sing(t, 0), k2cam: 0.85, hr: [0.38, 1.55 + 0.35 * Math.max(0, Math.sin(t * 4.8)), 0.2], hl: [-0.3, 1.05, 0.15] }); sway(YOU, t, 1, 0); }
  NOTES.visible = true; NOTES.userData.update(t, G(PO.x, PO.z, 1.1), 1, { rise: 1.4, spread: 0.9, size: 0.24, rate: 0.7 }); }
{ const t0 = T.sunset;
  shot(t0, 'in', hold(t0, fromCam(W, { p: V(1.9, 2.1, 8.4), l: V(1.85, 1.35, 1.4) }, 40), [{ T: T.whole, f: 14, w: 3.0 }, { T: T.singing, f: 8, w: 2.2, tg: P(2.2, 1.55, 2.2) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); singAlong(t); },
  S_({ focusOn: YOU, xf: true, sky: 1, rain: 0, sun: V(-0.2, 0.22, 1).normalize() }));
  fx(T.sunset + 0.1, 'glow', () => G(PO.x, PO.z, 1.4), 1.6); }

X.P031 = { YOU, COOK, GIs, BUD1, BUD2, BUD3, BUD4, EX1, EX2, EX3, PIANO, STOOL, CRATE, DROP, PLANE, NOTES, WAR, W, P, G, PO, SEAT, OPEN, LAND,
  props: { MUG, CROWBAR, KIT, SHEET, SOCK, HELM }, props0, reach, reach2, aimProp, singAlong, sway };
}
