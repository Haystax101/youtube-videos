// Ep 077 shots, beats 5-10 (TB(5) = 24.43 s to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and prop value a pure function of t (frames render out of
// order, and P3.steady samples the frames around t), every act starts from a clean cast (resetAll: head/body rotation, talk, seat, turn).
// 3D people (people3d.js), studio finish, castLight via the page. Every hold has a camera move AND a person or prop moving.
// [5]  B5  (crossfade) HQ at dusk: the MANAGER behind his desk, phone in hand, the wall screen behind him filling with tattoo photos; he
//      looks up at us on 'beg' (snap in), jaw drops; "?" pops over him on 'pizza'
// [6]  B6a (crossfade) the cost hall: THE CUSTOMER shows his tattoo and drops ONE coin in the jar on 'once' ("x1 TATTOO" pops)
//      B6b ('But') the hero column of pizza boxes stacks up week by week, the COST board races, he laughs and points at it
//      B6c ('for') crane up and back: 349 more columns shoot up to the ceiling, one per person
// [7]  B7a (crossfade, chip DAY 5) HQ: the calendar tears from DAY 4 to DAY 5, the manager slams the big red STOP button on 'shut', the wall
//      screen turns to OFFER CLOSED.  B7b ('at') insert on the TATTOOS counter: 343 ... 350 on 'fifty', frozen red; the manager behind it.
//      B7c ('We', his own voice) close: "We need to stop this!", hands up, slaps the desk on 'this'
// [8]  B8a (crossfade) A's tattoo studio: the OFFER CLOSED sign drops onto the back wall; a new customer in the chair grins anyway, fist up
//      B8b ('even') low and close over the fresh tattoo on the arm board: the artist lifts the machine away, he laughs and pumps his fist
// [9]  B9a (crossfade) the bakery: FREE CAKE FOR CLOWNS; the baker lifts a cake to us on 'cake'
//      B9b ('who') from behind the counter: the door opens, the bell rings, one clown walks in, waving
//      B9c ('and') pull back: the blinds fly up and the door swings open on the whole circus outside (tent, elephant, jugglers, ringmaster)
// [10] B10 (crossfade) THE CUSTOMER holds a pizza box and shows his tattoo to the lens; chip SMART OR SILLY?
// Sets and props: prototypes/ricks-look/pizza2018b.js (mine). THE CUSTOMER, the artist, the tattoo decal, the logo, the studio and the boxes come
// from agent A (X.P077, prototypes/ricks-look/pizza2018.js) when they exist; stand-ins here until then.
import * as PB from '../../prototypes/ricks-look/pizza2018b.js';
import * as Z from '../../prototypes/ricks-look/pizza2018.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam, P3 } = X;
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P077 = X.P077 || {});
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T0, t, d = 0.18) => { const k = ease(T0 - 0.04, T0 + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T0 - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const mixCam = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k) });
const snapIn = (c, t, w, d = 5) => { c.fov = (c.fov ?? 40) - d * ease(w - 0.06, w + 0.1, t); return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, arc: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), RIGHT = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // a person's own right
const fz = (h) => (h && h[2] > 0.02 ? [h[0], h[1], h[2] * 0.55] : h);   // seated: people3d reads the sticky's flat hand depth (x 1/0.55)
// hl / hr are the sticky's 'l' / 'r': for a person facing +z, 'l' is their own right (camera-left). side(P, Y, +1, ...) is the 'l' side.
const side = (P, Y, sg, w, y, f = 0) => P.clone().addScaledVector(RIGHT(Y), sg * w).addScaledVector(FWD(Y), f).add(V(0, y, 0));
const toCam = (p) => cam.position.clone().sub(p).normalize();
const faceCam = (o) => { o.parent && o.parent.updateMatrixWorld(true); o.quaternion.copy(cam.quaternion); if (o.parent && o.parent !== X.scene) o.quaternion.premultiply(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert()); o.updateMatrixWorld(true); };
const W3 = (W, v) => W(v.x, v.y, v.z);
X.INSIDE = X.INSIDE || [];
if (X.LOOK) { const L = PB.lookFor(THREE); for (const [k, q] of Object.entries(L)) if (!X.LOOK[k]) X.LOOK[k] = q; if (X.makeEnv) X.makeEnv(); }
const ENV = (k, alt) => (X.LOOK && X.LOOK[k] ? k : alt);
const logo = (x, cx, cy, r) => Z.drawLogo(x, cx, cy, r);   // A's invented PIZZA ROCKET badge

// ---------------------------------------------------------------- cast: A's customer (and artist), my own people
// models A does not use (pizza2018.js PEOPLE): no face appears as two different people
const FB = { manager: 'Business_Male_02', baker: 'Business_Female_03', clown: 'Gardener_Male_01', jug1: 'Business_Male_01', jug2: 'Business_Female_04', ring: 'Business_Male_05' };
const AC = PA.cast || {};
const findCast = (re) => X.CAST.find(c => re.test(c.qaName || '') || re.test(c.role || ''));
const theirCustomer = AC.CUSTOMER || AC.customer || findCast(/^customer$/i);
await P3.load(THREE, Object.values(FB)); if (!theirCustomer) await Z.loadCast(THREE, P3, ['customer']);
let seedN = 7700;
const mine = (role, model, o = {}) => { const seed = ++seedN; const c = X.addCast(P3.person(THREE, X.makeSticky(THREE, { bean: true, seed, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#3f5a7a' } }), model, { seed, scale: o.scale ?? 1, tint: o.tint })); c.role = role; c.qaName = 'b_' + role; return c; };
const CUSTOMER = theirCustomer || (() => { const c = X.addCast(Z.person(THREE, X.makeSticky, P3, 'customer')); c.qaName = 'b_customer'; return c; })();
const ARTIST = AC.ARTIST || AC.artist || findCast(/^artist$/i) || null;
const MANAGER = mine('manager', FB.manager), BAKER = mine('baker', FB.baker, { tint: { body: '#fff0f4' } }), CLOWN = mine('clown', FB.clown, { tint: { body: '#ffb0d0' } });
const JUG = [mine('juggler1', FB.jug1, { tint: { body: '#a8e0ff' } }), mine('juggler2', FB.jug2, { tint: { body: '#ffe08a' } })], RING = mine('ringmaster', FB.ring, { tint: { body: '#ff8a80' } });
PB.clownKit(THREE, CLOWN); PB.topHat(THREE, RING);
const MINE = [CUSTOMER, MANAGER, BAKER, CLOWN, ...JUG, RING].concat(ARTIST ? [ARTIST] : []);
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); };
resetAll = () => { if (PA.helpers && PA.helpers.reset) PA.helpers.reset(); for (const c of MINE) { P0(c); c.seat = null; if (c.setTalk) c.setTalk(null); c.turn = null; } };
const pose = (c, P, Y, ps, ex, t, o = {}) => { c.place(cam, P, Y, ps, ex, t, { k2cam: 0, look3d: 0.6, grip: 0.55, ...o }); return c; };
// walks: people3d learns each walk's pace from two calls; prime it with two fixed calls so the gait never depends on the first frame a chunk draws
const walkLin = (c, A_, B_, f, ry, ex, t, o = {}) => { const q = { k2cam: 0.3, ...o }, d = 0.01, ilin = clamp(f);
  c.walkTo(cam, A_, B_, 0.5, 0, 1, ry, 'walk', ex, -1000, q); c.walkTo(cam, A_, B_, 0.5 + d * (o.vel || 1), 0, 1, ry, 'walk', ex, -1000 + d * (o.dur || 1), q); c.walkTo(cam, A_, B_, ilin, 0, 1, ry, 'walk', ex, t, q); };
// THE CUSTOMER's logo on his left forearm: A paints it (Z.skin) on A's customer; on the stand-in, I paint the healed tattoo once (stat)
if (!theirCustomer) { const S = Z.skin(THREE, CUSTOMER); S.add({ bone: 'L_Forearm', at: 0.55, size: 0.085, dir: [0, -1, 0.5], art: Z.logoArt, k: 1, stat: true }); }

// ---------------------------------------------------------------- sets
const HQ = X.addSet('b_hq', await PB.hq(THREE, { logo })), HW = (x, y, z) => wp(HQ, V(x, y, z)), HM = HQ.userData.marks;
const COST = X.addSet('b_cost', await PB.costStage(THREE, { logo })), CW = (x, y, z) => wp(COST, V(x, y, z)), CM = COST.userData.marks;
const BAK = X.addSet('b_bakery', await PB.bakery(THREE, { logo })), BW = (x, y, z) => wp(BAK, V(x, y, z)), BM = BAK.userData.marks;
// A's sets for beats 8 and 10 (the tattoo studio, the pizzeria); my own instances only if A's are missing
const STUDIO = (PA.sets && PA.sets.STUDIO) || X.SETS.studio77 || X.addSet('studio77', await Z.studio(THREE, X.A)), TW = (x, y, z) => wp(STUDIO, V(x, y, z)), TM = STUDIO.userData.marks, STN = Object.keys(X.SETS).find(k => X.SETS[k] === STUDIO);
const PIZZ = (PA.sets && PA.sets.PIZZ) || X.SETS.pizzeria77 || X.addSet('pizzeria77', await Z.pizzeria(THREE, X.A)), ZW = (x, y, z) => wp(PIZZ, V(x, y, z)), ZM = PIZZ.userData.marks, PZN = Object.keys(X.SETS).find(k => X.SETS[k] === PIZZ);
const ENV_ST = ENV('tattoo', 'room'), ENV_PZ = ENV('pizzeria', 'room');

// ---------------------------------------------------------------- props
const PHONE = P_((() => { const g = new THREE.Group(), k = new THREE.MeshStandardMaterial({ color: '#1c1c24', roughness: 0.4 }); const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.009), k); b.castShadow = true; g.add(b);
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#f4f2f6'; x.fillRect(0, 0, 128, 256); for (let i = 0; i < 8; i++) { x.fillStyle = ['#e8b898', '#d8a888', '#c89070'][i % 3]; x.fillRect(6 + (i % 2) * 60, 20 + Math.floor(i / 2) * 58, 56, 54); x.fillStyle = '#d8261c'; x.beginPath(); x.arc(34 + (i % 2) * 60, 47 + Math.floor(i / 2) * 58, 12, 0, 7); x.fill(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.136), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); s.position.z = 0.0048; s.userData.noInk = true; g.add(s); return g; })());
const QM = P_(PB.qmark(THREE)), COIN = P_(PB.coin(THREE)); COIN.scale.setScalar(1.6); const COINS = 1.6, SIGN = P_(PB.closedSign(THREE)), CAKE = P_(await PB.cakePlate(THREE));
const PBOX = P_(Z.pizzaBox(THREE)), PILL350 = P_(PB.pill(THREE, '\u00d7350 PEOPLE', '#ffffff', '#d8261c', 0.3));
const BALLS = [P_(PB.balls(THREE, 3)), P_(PB.balls(THREE, 3))];
X.INSIDE.push(() => (COIN.visible && COIN.userData.inJar ? { item: COIN, container: COST } : null));

// chips: mine first, then A's / the page's labels
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, s] of CHIPS) if (t >= a - 0.05 && t < b) return [s, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }

// ================================================================ the manager, shared by beats 5 and 7
const MP = W3(HW, HM.manager), MY = 0, DY = HM.deskY, BTN = W3(HW, HM.button);
const T5 = TB(5), t5 = { why: wt(5, 'why', 0.07), beg: wt(5, 'beg', 0.33), people: wt(5, 'people', 0.42), stop: wt(5, 'stop', 0.54), free: wt(5, 'free', 0.78), pizza: wt(5, 'pizza', 0.84) }, T6 = TB(6);
const T7 = TB(7), t7 = { After: wt(7, 'After', 0.02), five: wt(7, 'five', 0.07), days: wt(7, 'days', 0.12), shut: wt(7, 'shut', 0.21), offer: wt(7, 'offer', 0.29), at: wt(7, 'at', 0.38), three: wt(7, 'three', 0.4), fifty: wt(7, 'fifty', 0.52), people: wt(7, 'people', 0.58), We: wt(7, 'We', 0.68), need: wt(7, 'need', 0.71), stop: wt(7, 'stop', 0.8), this: wt(7, 'this', 0.89) }, T8 = TB(8);
const HIT = t7.shut + 0.01;
// the TATTOOS count: climbing through beat 5, then 300s, then the last few after the slam, frozen at 350 on 'fifty'
const countAt = (t) => t < T7 ? 180 + 110 * smooth(T5 - 0.5, T6, t) : t < HIT ? 296 + 40 * clamp((t - T7) / (HIT - T7)) : 336 + Math.floor(14 * Math.pow(clamp((t - HIT) / (t7.fifty - HIT)), 0.8));
const hqSet = (t) => HQ.userData.set({ t, feed: t < T7 ? 0.25 + 0.75 * smooth(T5 - 0.2, t5.pizza, t) : 1, closed: smooth(HIT + 0.02, HIT + 0.3, t), press: t < HIT - 0.03 ? 0 : 1 - smooth(HIT + 0.45, HIT + 0.75, t), glow: smooth(HIT - 0.02, HIT + 0.05, t) * (1 - smooth(T8 - 0.4, T8, t)) * 0.8,
  n: countAt(t), red: t >= t7.fifty + 0.02 ? 1 : 0, day: t < T7 ? 4 : 4 + smooth(T7 + 0.08, t7.five + 0.15, t) });

// ================================================================ [5] the manager sees the feed
{ const a = T5 - 0.02, b = T6 - 0.02;
  shot(a, ENV('hq18', 'room'), camT(a, (t) => snapIn(arcC(HW, t, a, b, [0.0, 1.45, -1.7], [0.42, 1.62, 0.55], 0.22, 0.12, { fov: 40 }), t, t5.beg, 6), 'ms'), (u, t) => {
    hqSet(t); const up = smooth(t5.beg - 0.12, t5.beg + 0.12, t), buzz = 0.006 * Math.sin(t * 90) * (1 - up) * (Math.sin(t * 7) > 0 ? 1 : 0);
    MANAGER.puppet.head.rotation.x = 0.42 * (1 - up); MANAGER.puppet.head.rotation.y = 0.28 * Math.sin((t - t5.pizza) * 2 * PI * 1.6) * smooth(t5.pizza + 0.05, t5.pizza + 0.25, t);   // a stunned head shake after 'pizza'
    const ph = side(MP, MY, 1, 0.1, lerp(1.24, 1.1, up) + buzz, lerp(0.36, 0.3, up)), thumb = side(MP, MY, -1, 0.06, lerp(1.13, 1.05, up), 0.33).add(V(0.01 * Math.sin(t * 9), 0.012 * Math.sin(t * 7), 0));
    const qk = smooth(t5.free - 0.1, t5.pizza + 0.1, t), hrP = thumb.clone().lerp(side(MP, MY, -1, 0.32, 1.48 + 0.05 * Math.sin(t * 9) * qk, 0.28), qk);   // the free hand comes up, palm out: "why?"
    pose(MANAGER, MP, MY, 'idle', [[0, 'focus'], [t5.why, 'sceptical'], [t5.beg - 0.04, 'shock'], [t5.people + 0.1, 'surprised'], [t5.stop, 'worried'], [t5.pizza, 'shock']], t, { look3d: lerp(0.15, 0.9, up), grip: 0.7, hl: loc(MP, MY, ph), hr: loc(MP, MY, hrP) });
    const qp = pop(t5.pizza + 0.02, t); QM.visible = qp > 0.01; if (QM.visible) { showAt(QM, MP.clone().add(V(-0.38, 2.05 + 0.03 * Math.sin(t * 5), 0.15)), 0, 0, 0.12 * Math.sin(t * 4), Math.max(0.01, qp)); faceCam(QM); }
  }, O({ place: 'b_hq', xf: true, focusOn: MANAGER, post: (t) => { const up = smooth(t5.beg - 0.12, t5.beg + 0.12, t), h = MANAGER.handWorld('l'); showAt(PHONE, h.clone().add(V(0.01, 0.03, 0.03)), lerp(-0.95, -0.4, up), PI - 0.2, 0); } }));
}

// ================================================================ [6] one coin against a hall of boxes
const t6 = { tattoo: wt(6, 'tattoo', 0.06), costs: wt(6, 'costs', 0.13), once: wt(6, 'once', 0.21), But: wt(6, 'But', 0.29), hundred: wt(6, 'hundred', 0.33), pizza: wt(6, 'pizza', 0.44), company: wt(6, 'company', 0.56), every: wt(6, 'every', 0.63), week: wt(6, 'week', 0.71), for: wt(6, 'for', 0.79), every2: wt(6, 'every', 0.83, 2), person: wt(6, 'person', 0.92) };
const PER = CM.per, CP = W3(CW, CM.customer), CY_ = -0.35, JAR = W3(CW, CM.jar);
const heroAt = (t) => { const a = t6.But + 0.1, m = t6.for, z = t6.person; if (t < a) return 0; if (t < m) return 34 * Math.pow((t - a) / (m - a), 1.25); return 34 + (PER - 34) * smooth(m, z + 0.1, t); };
const costAt = (t) => t < t6.for ? 10000 * Math.pow(clamp((t - t6.But) / (t6.for - t6.But)), 1.1) : 10000 + 3490000 * Math.pow(smooth(t6.for, t6.person + 0.25, t), 1.4);
const costSet = (t) => COST.userData.set({ t, hero: heroAt(t), rest: smooth(t6.for - 0.05, t6.person + 0.3, t), cost: costAt(t), week: 1 + 5199 * Math.pow(smooth(t6.But, t6.person, t), 1.2), once: pop(t6.once + 0.02, t) });
// the coin: in his left hand ('r') from the start, let go just before 'once', into the jar by 'once'
const coinAt = (t) => { const rel = t6.once - 0.2, inn = t6.once; if (t < rel) return null; const k = clamp((t - rel) / (inn - rel)); const from = side(CP, CY_, -1, 0.0, 0, 0), p = JAR.clone().add(V(0.0, 0.22 * (1 - k * k) - 0.18 * k * k, 0)); void from; return p; };
// his left forearm ('r' hand, +x) carries the tattoo: up to the lens on 'tattoo'; his right hand ('l') drops the coin in the jar on his right
const custCost = (t, o = {}) => { const Y = o.yaw ?? CY_, show = smooth(T6 - 0.1, t6.tattoo - 0.05, t) * (1 - smooth(t6.costs + 0.1, t6.costs + 0.45, t)) * (o.show ?? 1), drop = smooth(t6.costs - 0.1, t6.once - 0.25, t) * (1 - smooth(t6.once + 0.2, t6.once + 0.6, t)) * (o.coin ?? 1);
  const point = o.point ?? 0;
  const armUp = side(CP, Y, -1, 0.12, 1.38, 0.38), restR = side(CP, Y, -1, 0.24, 0.95 + 0.02 * Math.sin(t * 3), 0.12), ptAt = o.at ? side(CP, Y, -1, 0.22, 1.5, 0.45).lerp(o.at, 0.2) : armUp;
  const hr = restR.clone().lerp(armUp, show).lerp(ptAt, point);
  const over = JAR.clone().add(V(0.0, 0.2, 0.02)), restL = side(CP, Y, 1, 0.24, 0.98, 0.16), hl = restL.clone().lerp(over, drop).add(V(0, 0.03 * Math.sin(t * 2.2) * (1 - drop), 0));
  pose(CUSTOMER, CP, Y, 'idle', o.ex || [[0, 'happy']], t, { look3d: o.look ?? 0.8, grip: 0.6, hl: loc(CP, Y, hl), hr: loc(CP, Y, hr) });
  return { show, drop }; };
// the coin rides in his right hand until just before 'once', then falls into the jar (placed on the settled pose)
const coinPost = (t) => { if (t < t6.once - 0.2) { const h = CUSTOMER.handWorld('l'), d = toCam(h); showAt(COIN, h.clone().add(V(0, 0.015, 0.0)), 0, Math.atan2(d.x, d.z), 0, COINS); COIN.userData.inJar = false; }
  else { showAt(COIN, coinAt(t), PI / 2 * clamp((t - t6.once + 0.2) / 0.2), 0, 0.4, COINS); COIN.userData.inJar = t >= t6.once; } };
{ const a = T6 - 0.02, b = t6.But - 0.02;
  shot(a, ENV('cost18', 'stage'), camT(a, (t) => arcC(CW, t, a, b, [-0.74, 1.42, 0.65], [-0.5, 1.5, 3.15], 0.24, 0.1, { fov: 42 }), 'ms'), (u, t) => {
    costSet(t); custCost(t, { ex: [[0, 'happy'], [t6.tattoo, 'grin'], [t6.costs, 'smug'], [t6.once, 'laugh']] });
  }, O({ place: 'b_cost', xf: true, focusOn: CUSTOMER, post: coinPost }));
  fx(t6.once + 0.02, 'sparkle', () => JAR.clone().add(V(0, 0.12, 0)), 0.6); }
{ const a = t6.But - 0.02, b = t6.for - 0.02, H = W3(CW, CM.hero);
  shot(a, ENV('cost18', 'stage'), camT(a, (t) => { const k = smooth(a, b, t); return { p: CW(lerp(-1.75, -1.95, k), lerp(1.5, 1.6, k), lerp(2.65, 2.95, k)), l: CW(lerp(0.55, 0.75, k), lerp(1.75, 2.3, k), lerp(-0.25, -0.4, k)), fov: 50 }; }, 'ms'), (u, t) => {
    costSet(t); const pt = smooth(t6.company - 0.25, t6.company + 0.05, t);
    custCost(t, { yaw: -0.3, show: 0, coin: 0, point: pt, at: H.clone().add(V(0, 1.6, 0)), ex: [[0, 'laugh'], [t6.hundred, 'surprised'], [t6.pizza, 'grin'], [t6.company, 'laugh'], [t6.week, 'grin']], look: lerp(0.6, 0.9, pt) });
  }, O({ place: 'b_cost', focusOn: CUSTOMER, post: coinPost }));
  fx(t6.week + 0.05, 'dust', () => H.clone().add(V(0, Math.min(PER, heroAt(t6.week)) * PB.BOX.h, 0.2)), 0.6); }
{ const a = t6.for - 0.02, b = T7 - 0.02;
  shot(a, ENV('cost18', 'stage'), camT(a, (t) => { const k = smooth(a - 0.05, b, t); return { p: CW(lerp(-0.1, 4.6, k), lerp(1.9, 3.3, k), lerp(3.6, 7.8, k)), l: CW(lerp(0.5, -0.2, k), lerp(2.1, 1.8, k), lerp(-0.6, -9, k)), fov: lerp(46, 54, k) }; }, 'wide'), (u, t) => {
    costSet(t); custCost(t, { yaw: -0.3, show: 0, coin: 0, ex: [[0, 'grin'], [t6.every2, 'surprised'], [t6.person, 'laugh']], look: 0.6 });
    const pk = pop(t6.person + 0.02, t); PILL350.visible = pk > 0.01; if (PILL350.visible) { showAt(PILL350, CW(0.6, 3.5 + 0.04 * Math.sin(t * 4), -4.0), 0, 0, 0, Math.max(0.01, pk)); faceCam(PILL350); }
  }, O({ place: 'b_cost', focusOn: null, dofType: 'wide', live: 0, half: 14, post: coinPost })); }

// ================================================================ [7] DAY 5: STOP
{ const a = T7 - 0.02, b = t7.at - 0.02;
  shot(a, ENV('hq18', 'room'), camT(a, (t) => arcC(HW, t, a, b, [-0.2, 1.38, -1.4], [0.35, 1.48, 1.0], -0.22, 0.1, { fov: 42 }), 'ms'), (u, t) => {
    hqSet(t); const look = smooth(T7, t7.five, t) * (1 - smooth(t7.days + 0.05, t7.days + 0.3, t));
    MANAGER.puppet.head.rotation.y = 0.5 * look;
    const raise = smooth(t7.days + 0.05, HIT - 0.12, t), slam = smooth(HIT - 0.12, HIT, t), lift = smooth(HIT + 0.45, HIT + 0.8, t);
    const restL = side(MP, MY, 1, 0.26, 0.95, 0.15), high = BTN.clone().add(V(0.02, 0.42, 0.06)), on = BTN.clone().add(V(0, 0.035 - 0.035 * (t >= HIT - 0.03 ? 1 : 0), 0));
    const hl = restL.clone().lerp(high, raise).lerp(on, slam).lerp(on.clone().add(V(0.02, 0.2, 0.1)), lift);
    const hr = side(MP, MY, -1, 0.26, DY + 0.06, 0.38).add(V(0, 0.02 * Math.sin(t * 3), 0));
    pose(MANAGER, MP, MY, 'idle', [[0, 'worried'], [t7.five, 'sad'], [t7.days + 0.1, 'grit'], [HIT - 0.04, 'angry'], [HIT + 0.3, 'worried']], t, { look3d: lerp(0.85, 0.2, look) * (1 - 0.4 * slam * (1 - lift)), grip: 0.95, hl: loc(MP, MY, hl), hr: loc(MP, MY, hr) });
  }, O({ place: 'b_hq', xf: true, focusOn: MANAGER, kicks: [[HIT, 0.6]] }));
  fx(HIT + 0.01, 'impact', () => BTN.clone().add(V(0, 0.05, 0)), 0.6); }
{ const a = t7.at - 0.02, b = t7.We - 0.04, CN = W3(HW, HM.counter);
  shot(a, ENV('hq18', 'room'), camT(a, (t) => { const k = smooth(a, b, t); return { p: CN.clone().add(V(lerp(0.1, -0.06, k), lerp(0.16, 0.2, k), lerp(1.2, 1.05, k))), l: CN.clone().add(V(-0.03, 0.17, -0.3)), fov: 40 }; }, 'insert'), (u, t) => {
    hqSet(t); const lean = smooth(t7.three - 0.2, t7.fifty, t);
    const hl = BTN.clone().add(V(0, 0.01, 0)), hr = side(MP, MY, -1, 0.24, DY + 0.05, 0.45).lerp(side(MP, MY, -1, 0.1, 1.48, 0.3), smooth(t7.fifty - 0.1, t7.fifty + 0.2, t));   // his free hand flies up to his chin on 'fifty'
    pose(MANAGER, MP, MY, 'idle', [[0, 'worried'], [t7.three, 'focus'], [t7.fifty + 0.05, 'shock'], [t7.people + 0.1, 'fever']], t, { look3d: 0.5 + 0.3 * lean, grip: 0.9, hl: loc(MP, MY, hl), hr: loc(MP, MY, hr) });
  }, O({ place: 'b_hq', focusOn: null, dofSeq: [[a, 'insert'], [t7.fifty + 0.3, 'ms']] })); }
{ const a = t7.We - 0.04, b = T8 - 0.02, SLAP = t7.this + 0.06;
  MANAGER.setTalk && MANAGER.setTalk(null);
  shot(a, ENV('hq18', 'room'), camT(a, (t) => snapIn(arcC(HW, t, a, b, [0.0, 1.62, -1.68], [-0.3, 1.66, -0.35], -0.3, 0.12, { fov: 40 }), t, t7.stop, 4), 'cu'), (u, t) => {
    hqSet(t); MANAGER.setTalk(X.talk('manager'));
    const up = smooth(t7.We - 0.1, t7.need, t) * (1 - smooth(SLAP - 0.3, SLAP - 0.12, t)), sh = 0.035 * Math.sin((t - a) * 2 * PI * 3.4) * up;
    const down = smooth(SLAP - 0.12, SLAP, t);
    const hl = side(MP, MY, 1, 0.32, 1.42 + sh, 0.34).lerp(side(MP, MY, 1, 0.3, DY + 0.06, 0.45), down).lerp(side(MP, MY, 1, 0.26, 0.95, 0.15), 0), hr = side(MP, MY, -1, 0.32, 1.42 - sh, 0.34).lerp(side(MP, MY, -1, 0.3, DY + 0.06, 0.45), down);
    const rest = (h, sg) => h.lerp(side(MP, MY, sg, 0.27, 0.98, 0.2), 1 - Math.max(up, down));
    pose(MANAGER, MP, MY, 'idle', [[0, 'shock'], [t7.need, 'worried'], [t7.stop - 0.05, 'angry'], [SLAP, 'grit'], [SLAP + 0.3, 'worried']], t, { look3d: 0.95, grip: 0.4 + 0.5 * down, hl: loc(MP, MY, rest(hl, 1)), hr: loc(MP, MY, rest(hr, -1)) });
  }, O({ place: 'b_hq', focusOn: MANAGER, dofType: 'cu', kicks: [[SLAP, 0.35]] })); }

// ================================================================ [8] OFFER CLOSED, and they keep coming
const t8 = { people: wt(8, 'people', 0.05), kept: wt(8, 'kept', 0.13), tattoo: wt(8, 'tattoo', 0.3), anyway: wt(8, 'anyway', 0.43), even: wt(8, 'even', 0.6), after: wt(8, 'after', 0.66), deal: wt(8, 'deal', 0.76), over: wt(8, 'over', 0.89) }, T9 = TB(9);
// the sitter: one of A's queue people with no tattoo of his own yet (QUEUE[5]); his left-forearm logo is painted into his skin by me. It goes
// through A's X.inkFrame (PA.INKS) with a wrapper that reads the frame time: no tattoo before beat 8, inked during it, healed after
const SITTER = (AC.QUEUE && AC.QUEUE[5]) || mine('sitter', 'Business_Male_03');   // QUEUE[5]: short sleeves, bare forearms
MINE.push(SITTER);
const SKB = Z.skin(THREE, SITTER, { res: 1024 }), TB8 = SKB.add({ bone: 'L_Forearm', at: 0.5, size: 0.082, dir: [1, 0, 0] });
let INKT = -1; { const prev = X.inkFrame; X.inkFrame = (t, si) => { INKT = t; if (prev) prev(t, si); else { SKB.set(TB8, inkB8(t)); SKB.fresh(TB8, freshB8(t)); SKB.flush(); } }; }
const inkB8 = (t) => (t < T8 - 0.05 ? 0 : t < t8.anyway ? 0.35 + 0.65 * smooth(T8, t8.anyway, t) : 1), freshB8 = (t) => (t < T8 - 0.05 ? 0 : 1 - 0.4 * smooth(t8.over, T9 + 2, t));
if (PA.INKS) PA.INKS.push({ name: 'b8sitter', S: { set: (id) => SKB.set(id, inkB8(INKT)), fresh: (id) => SKB.fresh(id, freshB8(INKT)), flush: () => SKB.flush() }, id: TB8 });
const CH = TW(TM.chairA.x, 0, TM.chairA.z), SEATY = TM.seatY, CHAIR = STUDIO.userData.chairA, ASP = TW(TM.stool.x, 0, TM.stool.z), AY = Math.atan2(0.4 - TM.stool.x, -0.72 - TM.stool.z); const AST = TW(1.08, 0, -0.8), AYS = Math.atan2(0.4 - 1.08, -0.72 + 0.8);
const sitH = (PA.helpers && PA.helpers.sit) || ((c, p, yaw, seat, ex, t, o = {}) => { const q = { seat, k2cam: 0, look3d: o.look ?? 0.6, grip: o.grip ?? 0.45 }; if (o.L) q.hl = loc(p, yaw, o.L); if (o.R) q.hr = loc(p, yaw, o.R); c.place(cam, p, yaw, 'sit', ex, t, q); if (o.seatObj) { c.seat = o.seatObj; X.SEAT.set(c, o.seatObj); } });
const machineOn = PA.helpers && PA.helpers.machineOn;
// the sitter in chair A: left forearm on the arm board (R: his left hand), right hand free (L): resting, then a thumbs-up on 'anyway'
const sitter = (t, ex, o = {}) => { const thumb = o.thumb ?? 0, arm = TW(0.41, 0.99 + 0.006 * Math.sin(t * 3), -0.5);   // his left forearm flat on the arm board, as A's customer
  const rh = TW(-0.1, 0.78, -0.62).lerp(TW(-0.16, 1.3 + 0.05 * Math.sin(t * 9), -0.42), thumb);   // from his lap, a fist pump forward of the armrest
  if (PA.helpers && PA.helpers.sit) PA.helpers.sit(SITTER, CH, 0, SEATY, ex, t, { R: arm, L: rh, look: o.look ?? 0.75, grip: thumb > 0.5 ? 0.95 : 0.3, seatObj: CHAIR });
  else { SITTER.place(cam, CH, 0, 'sit', ex, t, { seat: SEATY, k2cam: 0, still: true, look3d: o.look ?? 0.75, grip: thumb > 0.5 ? 0.95 : 0.3, hr: fz(loc(CH, 0, arm)), hl: fz(loc(CH, 0, rh)) }); SITTER.seat = CHAIR; X.SEAT.set(SITTER, CHAIR); } };
// the artist on his stool inking the sitter's logo (A's artistInk, on my skin): the needle on the tattoo's ink front, the other hand stretching the skin
const inkIt = (t, k, ex, o = {}) => { if (!ARTIST || !machineOn) return; const a = -PI / 2 + 2 * PI * clamp(k < 0.6 ? k / 0.6 : (k - 0.6) / 0.4), rr = k < 0.6 ? 0.44 : 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t * 13));
  const q = SKB.at(TB8, rr * Math.cos(a), -rr * Math.sin(a)); if (!q) return; const toA = AST.clone().add(V(0, 1.3, 0)).sub(q.p).normalize(), axis = q.n.clone().multiplyScalar(0.75).addScaledVector(toA, 0.65).add(V(0, 0.25, 0));
  const lifted = o.lift ?? 0, tip = q.p.clone().addScaledVector(q.n, 0.002 + 0.0015 * Math.abs(Math.sin(t * 40)) + 0.12 * lifted), grip = machineOn(tip, axis, t, (o.buzz ?? 1) * (1 - lifted)), st = SKB.at(TB8, 0, -0.85);
  const R = st.p.clone().addScaledVector(st.n, 0.03 + 0.15 * lifted).add(V(0, 0.1 * lifted, 0));   // standing beside the board, as in A's A0 (a seated reach falls 0.36 m short)
  if (PA.helpers && PA.helpers.stand) PA.helpers.stand(ARTIST, AST, AYS, 'idle', ex, t, { L: grip, R, look: o.look ?? 0.25, grip: 0.7 });
  else sitH(ARTIST, ASP, AY, TM.stoolY, ex, t, { L: grip, R, look: o.look ?? 0.25, grip: 0.7, seatObj: STUDIO.userData.stools[0] }); };
// the OFFER CLOSED sign drops onto its hook on the back wall, behind the chair, swings and settles
const SG = TW(-1.05, 2.05, -2.9);
const signOn = (t) => { const k = smooth(T8 - 0.1, T8 + 0.28, t), sw = 0.32 * Math.exp(-2.4 * Math.max(0, t - T8 - 0.28)) * Math.sin((t - T8) * 7.5) * k; showAt(SIGN, SG.clone().add(V(0, 0.75 * (1 - k), 0)), 0, 0, 0); SIGN.userData.set({ swing: sw + 0.03 * Math.sin(t * 1.6) }); };
{ const a = T8 - 0.02, b = t8.even - 0.02;
  shot(a, ENV_ST, camT(a, (t) => { const k = smooth(a, t8.kept + 0.1, t), c0 = { p: SG.clone().add(V(0.3, -0.35, 1.75)), l: SG.clone().add(V(0.15, -0.3, 0)), fov: 40 }, c1 = arcC(TW, t, a, b + 0.5, [0.12, 1.02, -0.85], [0.55, 1.3, 1.25], 0.2, 0.1, { fov: 42 }); return mixCam(c0, c1, k); }, 'ms'), (u, t) => {
    signOn(t); sitter(t, [[0, 'pain'], [t8.people, 'focus'], [t8.kept, 'grin'], [t8.anyway, 'laugh'], [t8.anyway + 0.45, 'smug']], { thumb: smooth(t8.anyway - 0.25, t8.anyway, t) });
    inkIt(t, inkB8(t), [[0, 'focus'], [t8.anyway, 'happy']], { look: 0.2 + 0.4 * smooth(t8.anyway, t8.anyway + 0.3, t) });
  }, O({ place: STN, xf: true, focusOn: SITTER, dofSeq: [[a, 'insert'], [t8.kept, 'ms']]}));
  fx(T8 + 0.3, 'dust', () => SG.clone().add(V(0, -0.2, 0.05)), 0.5); }
{ const a = t8.even - 0.02, b = T9 - 0.02;
  shot(a, ENV_ST, camT(a, (t) => snapIn(arcC(TW, t, a, b, [0.22, 1.02, -0.66], [0.62, 1.12, 0.42], -0.3, 0.1, { fov: 42 }), t, t8.deal, 4), 'cu'), (u, t) => {
    signOn(t); const lift = smooth(t8.even - 0.05, t8.after + 0.15, t); sitter(t, [[0, 'smug'], [t8.deal, 'laugh'], [t8.over, 'grin']], { thumb: smooth(t8.deal - 0.2, t8.deal + 0.1, t), look: 0.9 });
    inkIt(t, 1, [[0, 'happy'], [t8.deal, 'laugh']], { lift, look: 0.5 });
  }, O({ place: STN, focusOn: SITTER, dofType: 'cu' })); }

// ================================================================ [9] free cake for clowns; the whole circus
const t9 = { like: wt(9, 'like', 0.03), promising: wt(9, 'promising', 0.07), free: wt(9, 'free', 0.18), cake: wt(9, 'cake', 0.23), anyone: wt(9, 'anyone', 0.32), who: wt(9, 'who', 0.38), turns: wt(9, 'turns', 0.41), clown: wt(9, 'clown', 0.54), suit: wt(9, 'suit', 0.61), and: wt(9, 'and', 0.7), whole: wt(9, 'whole', 0.74), circus: wt(9, 'circus', 0.8), arrives: wt(9, 'arrives', 0.88) }, T10 = TB(10);
const BKP = W3(BW, BM.baker), BKY = 0, CYB = BM.counterY, CIN = W3(BW, BM.clownIn), CAT = W3(BW, BM.clownAt), DOOR = W3(BW, BM.door);
const DOOR_OPEN = t9.who - 0.05, WALK0 = t9.who + 0.05, WALK1 = t9.and + 0.15, BURST = t9.whole - 0.04;
const bakSet = (t) => BAK.userData.set({ t, door: smooth(DOOR_OPEN, DOOR_OPEN + 0.3, t) * (1 - smooth(WALK0 + 0.75, WALK0 + 1.05, t)) + smooth(BURST, BURST + 0.25, t), blind: smooth(BURST - 0.02, BURST + 0.22, t), ring: t < BURST ? DOOR_OPEN : BURST, trunk: smooth(t9.arrives - 0.3, t9.arrives + 0.2, t), circus: t >= BURST - 0.1 ? 1 : 0 });
const clownWalk = (t, o = {}) => { const A_ = CIN, B_ = CAT, f = clamp((t - WALK0) / (WALK1 - WALK0)), ry = Math.atan2(B_.x - A_.x, B_.z - A_.z);
  if (t < WALK0) { pose(CLOWN, A_, ry, 'idle', [[0, 'happy']], t, { look3d: 0.4 }); return; }
  if (f < 1) { const wave = smooth(WALK0 + 0.3, t9.clown, t), hr = side(CLOWN.root.position.clone(), ry, -1, 0.35, 1.62 + 0.06 * Math.sin(t * 13), 0.18);
    walkLin(CLOWN, A_, B_, f, ry, [[0, 'happy'], [t9.clown, 'grin']], t, { vel: B_.distanceTo(A_) / (WALK1 - WALK0), dur: 1, k2cam: 0.5, hr: wave > 0.05 ? loc(CLOWN.root.position.clone(), ry, hr) : undefined, look3d: 0.7 }); return; }
  const ry2 = ry + 0.35 * smooth(WALK1, WALK1 + 0.5, t), P = B_, hr = side(P, ry2, -1, 0.35, 1.62 + 0.07 * Math.sin(t * 13), 0.2), hl = side(P, ry2, 1, 0.3, 1.0 + 0.4 * smooth(t9.circus, t9.arrives, t), 0.3);
  pose(CLOWN, P, ry2, 'idle', o.ex || [[0, 'grin'], [t9.circus, 'laugh']], t, { look3d: 0.85, grip: 0.4, hr: loc(P, ry2, hr), hl: loc(P, ry2, hl) }); };
const cakeHold = (t, o = {}) => { const lift = o.lift ?? 0, CK0 = BW(-0.15, CYB + 0.004, -1.42), CK1 = side(BKP, BKY, 0, 0, 1.24 + 0.02 * Math.sin(t * 3), 0.45), p = CK0.clone().lerp(CK1, lift);
  showAt(CAKE, p, 0, 0.4 + 0.3 * lift, 0); const gl = CAKE.localToWorld(CAKE.userData.grip[0].clone()), gr = CAKE.localToWorld(CAKE.userData.grip[1].clone());
  const reach = o.reach ?? smooth(t9.free - 0.35, t9.free, t), hL = side(BKP, BKY, 1, 0.24, 1.0, 0.2).lerp(gl.x < gr.x ? gl : gr, reach), hR = side(BKP, BKY, -1, 0.24, 1.0, 0.2).lerp(gl.x < gr.x ? gr : gl, reach);
  return { hl: hL, hr: hR }; };
const bakerAt = (t, o = {}) => { const h = o.hands || { hl: side(BKP, BKY, 1, 0.24, 1.02 + 0.02 * Math.sin(t * 2.4), 0.25), hr: side(BKP, BKY, -1, 0.24, 1.02, 0.25) }, yaw = o.yaw ?? BKY;
  pose(BAKER, BKP, yaw, 'idle', o.ex || [[0, 'kind']], t, { look3d: o.look ?? 0.8, grip: 0.3, hl: loc(BKP, yaw, h.hl), hr: loc(BKP, yaw, h.hr) }); };
// the circus outside: two jugglers (three balls each, a shower pattern), the ringmaster with his cane up, all standing in groups
const circusAt = (t) => { if (t < BURST - 0.1) return; JUG.forEach((c, i) => { const P = W3(BW, BM.jugglers[i]), Y = PI + (i ? 0.25 : -0.2), ph = t * 2 * PI * 1.25 + i;
    const hl = side(P, Y, 1, 0.22, 1.12 + 0.07 * Math.max(0, Math.sin(ph)), 0.38), hr = side(P, Y, -1, 0.22, 1.12 + 0.07 * Math.max(0, Math.sin(ph + PI)), 0.38);
    pose(c, P, Y, 'idle', [[0, 'happy'], [t9.arrives, 'grin']], t, { look3d: 0.4, grip: 0.4, hl: loc(P, Y, hl), hr: loc(P, Y, hr) });
    const B = BALLS[i]; B.visible = true; B.children.forEach((m, j) => { const u = ((t * 1.25 + j / 3 + i * 0.17) % 1 + 1) % 1, a = hl.clone().lerp(hr, u), up = Math.sin(u * PI) * 0.62; m.position.copy(a).add(V(0, up, 0)); }); B.position.set(0, 0, 0); B.updateMatrixWorld(true); });
  const RP = W3(BW, BM.ringmaster), RY = PI - 0.35, cane = side(RP, RY, -1, 0.3, 1.75 + 0.06 * Math.sin(t * 6), 0.25);
  pose(RING, RP, RY, 'idle', [[0, 'grin'], [t9.arrives, 'laugh']], t, { look3d: 0.6, grip: 0.9, hr: loc(RP, RY, cane), hl: loc(RP, RY, side(RP, RY, 1, 0.24, 0.98, 0.2)) }); };
{ const a = T9 - 0.02, b = t9.who - 0.02;
  shot(a, ENV('bakery18', 'room'), camT(a, (t) => snapIn(arcC(BW, t, a, b, [-0.13, 1.74, -1.75], [0.22, 1.68, 0.45], 0.26, 0.12, { fov: 42 }), t, t9.cake, 4), 'ms'), (u, t) => {
    bakSet(t); const lift = smooth(t9.cake - 0.3, t9.cake + 0.1, t); bakerAt(t, { hands: cakeHold(t, { lift }), ex: [[0, 'kind'], [t9.promising, 'happy'], [t9.cake, 'grin'], [t9.anyone, 'happy']], look: 0.9 });
  }, O({ place: 'b_bakery', xf: true, focusOn: BAKER }));
  fx(t9.free + 0.03, 'sparkle', () => BW(-0.05, 2.45, -2.4), 0.7); }
{ const a = t9.who - 0.02, b = t9.and - 0.02;
  shot(a, ENV('bakery18', 'room'), camT(a, (t) => arcC(BW, t, a, b, [0.4, 1.35, 0.8], [-0.95, 1.36, -2.2], -0.18, 0.08, { fov: 44 }), 'ms'), (u, t) => {
    bakSet(t); clownWalk(t); const turn = smooth(t9.who, t9.turns + 0.2, t);
    showAt(CAKE, BW(-0.15, CYB + 0.004, -1.42), 0, 0.7, 0);
    bakerAt(t, { yaw: BKY + 0.45 * turn, ex: [[0, 'happy'], [t9.turns, 'surprised'], [t9.clown, 'laugh']], look: 0.35 });
  }, O({ place: 'b_bakery', focusOn: CLOWN })); }
{ const a = t9.and - 0.02, b = T10 - 0.02;
  shot(a, ENV('bakery18', 'room'), camT(a, (t) => { const k = smooth(BURST - 0.1, t9.arrives, t); return { p: BW(lerp(-0.95, -0.95, k), lerp(1.36, 1.32, k), lerp(-2.2, -2.3, k)), l: BW(lerp(0.4, 0.05, k), lerp(1.35, 1.6, k), lerp(0.8, 2.5, k)), fov: lerp(44, 52, k) }; }, 'wide'), (u, t) => {
    bakSet(t); clownWalk(t); circusAt(t);
    bakerAt(t, { yaw: BKY + 0.45, ex: [[0, 'laugh'], [BURST + 0.05, 'shock'], [t9.arrives, 'surprised']], look: 0.55 });
  }, O({ place: 'b_bakery', focusOn: null, dofType: 'wide', live: 0 }));
  fx(BURST + 0.05, 'dust', () => DOOR.clone().add(V(0, 0.4, -0.3)), 0.7); }

// ================================================================ [10] SMART OR SILLY?
const t10 = { Smart: wt(10, 'Smart', 0.0), customers: wt(10, 'customers', 0.15), or: wt(10, 'or', 0.5), silly: wt(10, 'silly', 0.6) };
CHIPS.push([t10.Smart - 0.02, DUR + 1, 'SMART OR <b>SILLY?</b>']);
// the pizzeria: back to the counter, a box of free pizza flat on his right palm, his left forearm (the tattoo) up to the lens; the cook waves behind
{ const a = T10 - 0.02, b = DUR, P = ZW(ZM.buyer.x, 0, ZM.buyer.z + 0.25), Y = -0.22, STF = AC.STAFF && AC.STAFF[1], SP2 = W3(ZW, ZM.staff[1]);
  const custBox = (t) => { const up = smooth(a, a + 0.45, t), tray = side(P, Y, 1, 0.3, lerp(1.0, 1.3, up), 0.3), arm = side(P, Y, -1, lerp(0.24, 0.06, up), lerp(0.95, 1.42, up) + 0.02 * Math.sin(t * 4), lerp(0.12, 0.42, up));
    pose(CUSTOMER, P, Y, 'idle', [[0, 'happy'], [t10.Smart, 'smug'], [t10.or, 'grin'], [t10.silly, 'laugh']], t, { look3d: 0.9, grip: 0.1, hl: loc(P, Y, tray), hr: loc(P, Y, arm) }); };
  shot(a, ENV_PZ, camT(a, (t) => arcC(ZW, t, a, b + 0.3, [ZM.buyer.x - 0.14, 1.42, ZM.buyer.z + 0.25], [ZM.buyer.x + 0.12, 1.5, ZM.buyer.z + 2.25], 0.14, 0.1, { fov: 42 }), 'ms'), (u, t) => {
    custBox(t); COIN.visible = false;
    if (STF) { const w = smooth(a + 0.2, a + 0.6, t); pose(STF, SP2, -0.3, 'idle', [[0, 'happy'], [t10.silly, 'laugh']], t, { look3d: 0.6, grip: 0.4, hr: loc(SP2, -0.3, side(SP2, -0.3, -1, 0.35, lerp(1.0, 1.65, w) + 0.06 * Math.sin(t * 12) * w, 0.2)) }); }
  }, O({ place: PZN, xf: true, live: 0, focusOn: CUSTOMER, post: (t) => { const h = CUSTOMER.handWorld('l'); showAt(PBOX, h.clone().add(V(0, 0.022, 0)), 0, Y + 0.25, 0); } })); }
PA.B = { PB, HQ, COST, BAK, cast: { MANAGER, BAKER, CLOWN, JUG, RING, SITTER } };
}
