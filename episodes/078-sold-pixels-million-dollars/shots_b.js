// Ep 078 shots, beats 7-12 (TB(7) = 29.67 s to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and prop value a pure function of t (frames render out of
// order), every act starts from a clean cast (resetAll: head/body/root rotation, talk, seat, turn). Flat stick-figure cast (agent A's
// flat()/flatify(): makeSticky, rich faces, hands solved onto world points), studio finish, castLight via the page. Every hold has a camera
// move AND a person or prop moving.
// [7]  B7a (crossfade) the WORLD MAP room: THE STUDENT in front of the dot map; speech bubbles pop over the cities on 'talking', he points up at
//      the page over England on 'page'.  B7b ('So') push up onto the map: streams of pixels fly in from everywhere on 'millions', the
//      VISITORS counter races.  B7c ('and', crossfade) his room: the wall screen zoomed in on the adverts, cursors click squares, he points
// [8]  B8a (crossfade) the playground: a kid holds up his school bag covered in stickers to us; a second kid waits with a coin
//      B8b ('one') a girl presses ONE more sticker on, the coin goes into his hand; pull back on 'while': the world walks past the railing
// [9]  B9a (crossfade) his room: the GOING GONE auction on the wall screen, THE LAST 1,000 PIXELS, the bid climbing; he waits with the gavel
//      B9b ('for') closer: the bid hits $38,100 and the gavel bangs on 'dollars': SOLD
// [10] B10a (crossfade) the HACKER in his dark room, hood up, typing; PAY UP comes up on the wall screen behind him on 'demanded'
//      B10b ('or', crossfade) the student's room: the page blinks out square by square, OFFLINE; he turns, shocked
//      B10c (crossfade, his own voice) close on the hacker: "Pay up, or your page goes dark!", pointing at us
//      B10d ('He', crossfade) the student shakes his head, palm out: no. The page flickers back on 'came'; he pumps his fists
// [11] B11a (crossfade) THUMBNAIL: close on his amazed face, the TOTAL $1,037,100 racing up on the screen beside him, hands to his head
//      B11b ('Then', crossfade) the university: the big doors swing open, he strides out with his laptop, waving goodbye
// [12] B12 ('Would') close: he holds ONE glowing pixel up to us on his fingertip; chip WOULD YOU BUY ONE?
// Sets and props: prototypes/ricks-look/pixels2005b.js (mine). THE STUDENT and the page painter come from agent A (X.P078,
// prototypes/ricks-look/pixels2005.js) when they exist; stand-ins here until then.
import * as PX from '../../prototypes/ricks-look/pixels2005b.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
let resetAll = () => {};
// screens are drawn once a frame in post: an act hands its screen call to later(), post runs the last one
let pend = null; const later = (f) => { pend = f; };
const shot = (t0, env, camf, act, opts = {}) => { const up = opts.post; return shot0(t0, env, camf, (u, t) => { resetAll(); pend = null; return act(u, t); }, { ...opts, post: (t) => { if (pend) { const f = pend; pend = null; f(); } if (up) up(t); } }); };
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
let Z = null; try { Z = await import('../../prototypes/ricks-look/pixels2005.js'); } catch (e) { Z = null; }
const PA = (X.P078 = X.P078 || {});
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T0, t, d = 0.18) => { const k = ease(T0 - 0.04, T0 + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T0 - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const lerpCam = (W, t, a, b, P0, L0, P1, L1, f0, f1, e = smooth) => { const k = e(a, b, t); return { p: W(lerp(P0[0], P1[0], k), lerp(P0[1], P1[1], k), lerp(P0[2], P1[2], k)), l: W(lerp(L0[0], L1[0], k), lerp(L0[1], L1[1], k), lerp(L0[2], L1[2], k)), fov: lerp(f0, f1, k) }; };
const snapIn = (c, t, w, d = 5) => { c.fov = (c.fov ?? 40) - d * ease(w - 0.06, w + 0.1, t); return c; };
// flat heads are about twice the size of the 3D ones: close framings pull back along the same move (k) and lift (dy); dx slides the lens sideways, py lifts the lens only
const pullC = (c, k = 1, dy = 0, dx = 0, py = 0) => { c.p.sub(c.l).multiplyScalar(k).add(c.l); c.p.y += dy + py; c.l.y += dy; c.p.x += dx; return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, arc: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), RIGHT = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // a person's own right
// hl / hr are the sticky's 'l' / 'r': for a person facing +z, 'l' is their own right (camera-left). side(P, Y, +1, ...) is the 'l' side.
const side = (P, Y, sg, w, y, f = 0) => P.clone().addScaledVector(RIGHT(Y), sg * w).addScaledVector(FWD(Y), f).add(V(0, y, 0));
const faceCam = (o) => { o.parent && o.parent.updateMatrixWorld(true); o.quaternion.copy(cam.quaternion); if (o.parent && o.parent !== X.scene) o.quaternion.premultiply(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert()); o.updateMatrixWorld(true); };
const W3 = (W, v) => W(v.x, v.y, v.z);
X.INSIDE = X.INSIDE || [];
if (X.LOOK) { const L = PX.lookFor(THREE); for (const [k, q] of Object.entries(L)) if (!X.LOOK[k]) X.LOOK[k] = q; if (X.makeEnv) X.makeEnv(); }
const ENV = (k, alt) => (X.LOOK && X.LOOK[k] ? k : alt);
// the playground, darker (check_bright, 1 Jan: the wide bag shot read washed out): lower exposure, deeper shade and ambient, so the asphalt
// and walls drop and real darks come back under the people
if (X.LOOK && X.LOOK.yard05 && !X.LOOK.yard05d) { const Y = X.LOOK.yard05, m = (c, k) => c.map(v => v * k);
  X.LOOK.yard05d = { ...Y, key: undefined, exp: 0.8, amb: [m(Y.amb[0], 0.72), m(Y.amb[1], 0.6)], sun: m(Y.sun, 0.92), cast: { ...Y.cast, shade: m(Y.cast.shade, 0.85) }, dust: 0 }; if (X.makeEnv) X.makeEnv(); }
// the hacker's room for the wide B10a only, a touch lifted: at 1.06 over 60 % of the frame sat under luma 22 (qa black/dark check)
if (X.LOOK && X.LOOK.hack05 && !X.LOOK.hack05w) { const H = X.LOOK.hack05, m = (c, k) => c.map(v => v * k);
  X.LOOK.hack05w = { ...H, key: undefined, exp: 1.3, fog: ['#11241c', 8, 34], amb: [m(H.amb[0], 2.4), m(H.amb[1], 2.6)] }; if (X.makeEnv) X.makeEnv(); }
// A's page painter (the GRID), so every screen of mine shows the same page as A's
const painter = PA.page || (Z && Z.pagePainter) || null; if (painter) PX.setPage(painter);

// ---------------------------------------------------------------- cast: A's student, my own people
// my own people as flat figures (same recipe as agent A's FLATSPEC): the bag owner and his two schoolmates (children, scaled 0.72), the hacker
// (dark hoodie, hood up), four passers-by
const FBSPEC = {
  owner: { seed: 7851, hat: 'none', hair: '#7a4a2c', hairStyle: 'bowl', brows: 'thick', wide: 1.0, costume: { base: '#2a4a8a', collar: '#f4f2ea', neckerchief: '#d8322e', seed: 7851 }, sleeve: '#2a4a8a', legC: '#3a3a44', shoe: '#1a1416' },
  buyer: { seed: 7852, hat: 'none', hair: '#2a1a14', hairStyle: 'bun', brows: 'thick', wide: 0.94, costume: { base: '#2a4a8a', collar: '#f4f2ea', neckerchief: '#d8322e', seed: 7852 }, sleeve: '#2a4a8a', legC: '#5a5a66', shoe: '#1a1416' },
  kid3: { seed: 7853, hat: 'none', hair: '#d8b070', hairStyle: 'side', brows: 'thick', wide: 1.02, costume: { base: '#2a4a8a', collar: '#f4f2ea', neckerchief: '#d8322e', seed: 7853 }, sleeve: '#2a4a8a', legC: '#3a3a44', shoe: '#2a1e1a' },
  hacker: { seed: 7854, hat: 'beanie', hatC: '#18191e', hair: '#1a1214', hairStyle: 'side', brows: 'bushy', browC: '#1a1214', stubble: true, wide: 1.04, costume: { base: '#2c2e36', patch: '#3a3e4a', seed: 7854 }, sleeve: '#2c2e36', legC: '#22242a', shoe: '#1a1a1e' },
  walker0: { seed: 7855, hat: 'none', hair: '#a8582a', hairStyle: 'bob', brows: 'thick', wide: 0.94, costume: { base: '#2c8c8a', coat: '#257a78', lapels: '#1c605e', buttons: '#e8d8a0', seed: 7855 }, sleeve: '#257a78', legC: '#2a2a34', shoe: '#2a1e1a' },
  walker1: { seed: 7856, hat: 'flatcap', hatC: '#3a3a40', hair: '#8a8a88', hairStyle: 'side', tache: true, tacheC: '#7a7470', brows: 'thick', wide: 1.1, costume: { base: '#4a6a3a', coat: '#3e5a30', lapels: '#2e4424', buttons: '#2a2a2a', seed: 7856 }, sleeve: '#3e5a30', legC: '#3a3440', shoe: '#2a1e1a' },
  walker2: { seed: 7857, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.04, costume: { base: '#c84a3a', vstripes: '#a83a2c', seed: 7857 }, sleeve: '#c84a3a', legC: '#3a4458', shoe: '#eeeee8' },
  walker3: { seed: 7858, hat: 'none', hair: '#3a2416', hairStyle: 'bun', brows: 'thick', wide: 0.96, costume: { base: '#f2c230', coat: '#e0a828', lapels: '#b88a1c', buttons: '#3a2a1a', seed: 7858 }, sleeve: '#e0a828', legC: '#2a2a34', shoe: '#2a1e1a' } };
const AC = PA.cast || {};
const findCast = (re) => X.CAST.find(c => re.test(c.qaName || '') || re.test(c.role || ''));
const theirStudent = AC.STUDENT || AC.student || findCast(/^student$/i);
const flatify = PA.flatify || ((c) => c);
const mine = (role, o = {}) => { const c = X.addCast(flatify(X.makeSticky(THREE, { bean: true, rich: X.RICH, ...FBSPEC[role] }))); c.role = role; c.qaName = 'b_' + role; if (o.scale) c.root.scale.setScalar(o.scale); return c; };
const STUDENT = theirStudent || (PA.flat ? PA.flat('student') : X.addCast(X.makeSticky(THREE, { bean: true, rich: X.RICH, seed: 7801 })));
const OWNER = mine('owner', { scale: 0.72 }), BUYER = mine('buyer', { scale: 0.72 }), KID3 = mine('kid3', { scale: 0.72 }), HACKER = mine('hacker');
const WALKERS = [0, 1, 2, 3].map(i => mine('walker' + i));
const MINE = [STUDENT, OWNER, BUYER, KID3, HACKER, ...WALKERS];
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); };
resetAll = () => { if (PA.helpers && PA.helpers.reset) PA.helpers.reset(); for (const c of MINE) { P0(c); c.seat = null; if (c.setTalk) c.setTalk(null); c.turn = null; } };
const pose = (c, P, Y, ps, ex, t, o = {}) => { c.place(cam, P, Y, ps, ex, t, { k2cam: 0, look3d: 0.6, grip: 0.55, still: true, ...o }); return c; };
const stand = (c, P, Y, ex, t, o = {}) => { const q = { look3d: o.look ?? 0.7, grip: o.grip ?? 0.5, ...o }; if (o.L) q.hl = loc(P, Y, o.L); if (o.R) q.hr = loc(P, Y, o.R); delete q.L; delete q.R; delete q.look; return pose(c, P, Y, o.pose || 'idle', ex, t, q); };
// sitting and walking: agent A's flat helpers (hands on world points; walks with legs from the distance covered, ending feet together)
const sit = (c, p, yaw, seat, ex, t, o = {}) => PA.helpers.sit(c, p, yaw, seat, ex, t, o);
const walkLin = (c, A_, B_, f, vel, ry, ex, t, o = {}) => PA.helpers.walkLin(c, A_, B_, f, vel, ry, ex, t, o);

// ---------------------------------------------------------------- sets
const MAP = X.addSet('b_map', await PX.mapRoom(THREE, {})), MW = (x, y, z) => wp(MAP, V(x, y, z)), MM = MAP.userData.marks;
const YARD = X.addSet('b_yard', await PX.playground(THREE, {})), YW = (x, y, z) => wp(YARD, V(x, y, z)), YM = YARD.userData.marks;
const ROOM = X.addSet('b_room', await PX.pageRoom(THREE, {})), RW = (x, y, z) => wp(ROOM, V(x, y, z)), RM = ROOM.userData.marks;
const HACK = X.addSet('b_hack', await PX.hackerRoom(THREE, {})), HW = (x, y, z) => wp(HACK, V(x, y, z)), HM = HACK.userData.marks;
const UNI = X.addSet('b_uni', await PX.university(THREE, {})), UW = (x, y, z) => wp(UNI, V(x, y, z)), UM = UNI.userData.marks;

// ---------------------------------------------------------------- props
const GAVEL = P_(PX.gavel(THREE)), BAG = P_(PX.schoolBag(THREE)), STK = P_(PX.sticker(THREE, 8)), COIN = P_(PX.coin(THREE)), LAP = P_(PX.laptop(THREE)), PIX = P_(PX.pixel(THREE));
COIN.scale.setScalar(1.3);
// chips: mine first, then A's / the page's labels
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, s] of CHIPS) if (t >= a - 0.05 && t < b) return [s, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }

// ================================================================ key times (cut on words, every shot >= 1.2 s)
const T7 = TB(7), T8 = TB(8), T9 = TB(9), T10 = TB(10), T11 = TB(11), T12 = TB(12);
const t7 = { everyone: wt(7, 'everyone', 0.08), talking: wt(7, 'talking', 0.16), page: wt(7, 'page', 0.27), So: wt(7, 'So', 0.37), millions: wt(7, 'millions', 0.41), people: wt(7, 'people', 0.48), look: wt(7, 'look', 0.57), and: wt(7, 'and', 0.65),
  every: wt(7, 'every', 0.68), square: wt(7, 'square', 0.72), advert: wt(7, 'advert', 0.82), click: wt(7, 'click', 0.93) };
const t8 = { like: wt(8, 'like', 0.04), selling: wt(8, 'selling', 0.08), school: wt(8, 'school', 0.26), bag: wt(8, 'bag', 0.32), one: wt(8, 'one', 0.4), sticker: wt(8, 'sticker', 0.44), time: wt(8, 'time', 0.55), while: wt(8, 'while', 0.66), whole: wt(8, 'whole', 0.72), world: wt(8, 'world', 0.76), walks: wt(8, 'walks', 0.82), past: wt(8, 'past', 0.89) };
const t9 = { sold: wt(9, 'sold', 0.05), last: wt(9, 'last', 0.14), thousand: wt(9, 'thousand', 0.2), pixels: wt(9, 'pixels', 0.3), online: wt(9, 'online', 0.46), auction: wt(9, 'auction', 0.57), for: wt(9, 'for', 0.65), thirty: wt(9, 'thirty-eight', 0.7), thousand2: wt(9, 'thousand', 0.78, 2), dollars: wt(9, 'dollars', 0.86) };
const t10 = { hackers: wt(10, 'hackers', 0.03), demanded: wt(10, 'demanded', 0.09), money: wt(10, 'money', 0.15), or: wt(10, 'or', 0.21), knock: wt(10, 'knock', 0.25), page: wt(10, 'page', 0.3), offline: wt(10, 'offline', 0.35), Pay: wt(10, 'Pay', 0.43),
  up: wt(10, 'up', 0.47), or2: wt(10, 'or', 0.53, 2), your: wt(10, 'your', 0.54), page2: wt(10, 'page', 0.56, 2), goes: wt(10, 'goes', 0.61), dark: wt(10, 'dark', 0.65), He: wt(10, 'He', 0.73), refused: wt(10, 'refused', 0.75), and: wt(10, 'and', 0.83), came: wt(10, 'came', 0.9), back: wt(10, 'back', 0.94) };
const t11 = { total: wt(11, 'total', 0.06), made: wt(11, 'made', 0.17), just: wt(11, 'just', 0.22), million: wt(11, 'million', 0.36), dollars: wt(11, 'dollars', 0.45), Then: wt(11, 'Then', 0.62), quit: wt(11, 'quit', 0.7), university: wt(11, 'university', 0.75), anyway: wt(11, 'anyway', 0.9) };
const t12 = { Would: wt(12, 'Would', 0.03), bought: wt(12, 'bought', 0.37), pixel: wt(12, 'pixel', 0.58) };

// ================================================================ [7] the world talks about the page
const SP = W3(MW, MM.student), SY = 0, PG = W3(MW, MM.page);
const mapSet = (t) => later(() => MAP.userData.set({ t, flow: t < t7.So ? 0.12 + 0.1 * smooth(T7, t7.So, t) : 0.22 + 0.78 * smooth(t7.millions - 0.15, t7.look, t), talk: smooth(t7.everyone - 0.1, t7.page + 0.2, t),
  visitors: t < t7.millions - 0.1 ? 0 : 1000 + 2480000 * Math.pow(smooth(t7.millions - 0.1, t7.and + 0.3, t), 1.6), click: smooth(t7.people, t7.look + 0.3, t), page: 1 + 0.25 * smooth(t7.millions, t7.look + 0.4, t) }));
// the student in front of the map: hands low, then his right hand points up at the page on 'page', then both arms up as the streams arrive
const studentMap = (t, o = {}) => { const pt = smooth(t7.page - 0.35, t7.page, t) * (1 - (o.drop ?? 0)), up = o.up ?? 0, Y = o.yaw ?? 0.25;
  const restL = side(SP, Y, 1, 0.24, 0.9 + 0.02 * Math.sin(t * 2.1), 0.14), restR = side(SP, Y, -1, 0.24, 0.92 + 0.02 * Math.sin(t * 2.5), 0.14);
  const open = smooth(T7 - 0.1, T7 + 0.45, t) * (1 - smooth(t7.talking, t7.page - 0.35, t)) * (1 - (o.drop ?? 0)); restL.lerp(side(SP, Y, 1, 0.42, 1.2 + 0.04 * Math.sin(t * 6), 0.3), open); restR.lerp(side(SP, Y, -1, 0.42, 1.2 + 0.04 * Math.sin(t * 6 + 2), 0.3), open);
  if (!o.drop) STUDENT.turn = 0.9 * (1 - smooth(T7 - 0.05, T7 + 0.5, t));
  const point = side(SP, Y, 1, 0.34, 1.86, 0.12); const hl = restL.clone().lerp(point, pt).lerp(side(SP, Y, 1, 0.36, 1.82 + 0.05 * Math.sin(t * 9), 0.15), up), hr = restR.clone().lerp(side(SP, Y, -1, 0.36, 1.82 + 0.05 * Math.sin(t * 9 + 1), 0.15), up);
  stand(STUDENT, SP, Y, o.ex || [[0, 'happy']], t, { L: hl, R: hr, look: o.look ?? 0.85, grip: 0.3 }); };
{ const a = T7 - 0.02, b = t7.So - 0.04;
  shot(a, ENV('map05', 'night'), camT(a, (t) => arcC(MW, t, a, b, [-0.25, 1.9, -2.0], [0.25, 1.5, 0.55], 0.2, 0.1, { fov: 42 }), 'ms'), (u, t) => {
    mapSet(t); studentMap(t, { ex: [[0, 'surprised'], [t7.everyone, 'happy'], [t7.talking, 'grin'], [t7.page, 'laugh']] });
  }, O({ place: 'b_map', xf: true, focusOn: STUDENT }));
  fx(t7.page + 0.03, 'sparkle', () => PG.clone().add(V(0, 0, 0.1)), 0.7); }
{ const a = t7.So - 0.04, b = t7.and - 0.04;
  shot(a, ENV('map05', 'night'), camT(a, (t) => lerpCam(MW, t, a - 0.1, b + 0.2, [0.3, 1.5, 0.6], [-0.3, 1.9, -2.2], [-0.02, 1.7, 0.05], [-0.22, 2.2, -2.95], 42, 46), 'ms'), (u, t) => {
    mapSet(t); studentMap(t, { drop: 1, up: 0.55 * smooth(t7.millions, t7.people + 0.1, t), yaw: 0.3, look: 0.6, ex: [[0, 'laugh'], [t7.millions, 'shock'], [t7.look, 'grin']] });
  }, O({ place: 'b_map', focusOn: null, dofType: 'wide' })); }

// ================================================================ the student's room (beats 7c, 9, 10, 11)
const RP0 = W3(RW, RM.student), BLK = W3(RW, RM.block), DYR = RM.deskY;
const roomSet = (t, u) => later(() => ROOM.userData.set({ t, ...u }));
// [7c] the adverts being clicked on the wall behind him: he looks back at them over his shoulder and points
{ const a = t7.and - 0.04, b = T8 - 0.02, P = RW(-0.3, 0, -1.6), Y = 0.2;
  shot(a, ENV('room05', 'room'), camT(a, (t) => snapIn(arcC(RW, t, a, b, [-0.02, 1.62, -1.9], [0.35, 1.5, 0.75], -0.18, 0.1, { fov: 44 }), t, t7.click, 5), 'ms'), (u, t) => {
    roomSet(t, { mode: 'click', zoom: 6, clicks: 0.35 + 0.65 * smooth(t7.every, t7.advert, t) });
    const pt = smooth(t7.square - 0.3, t7.square + 0.05, t), tap = 0.07 * Math.max(0, Math.sin((t - t7.square) * 2 * PI * 1.6)) * pt, aim = side(P, Y, -1, 0.44 + 0.12 * Math.sin(t * 3.1), 1.6 + tap, 0.08 + 0.08 * Math.sin(t * 2.3));
    const hr = side(P, Y, -1, 0.3, 1.1 + 0.08 * Math.sin(t * 5), 0.25).lerp(aim, pt), hl = side(P, Y, 1, 0.28, 1.0 + 0.06 * Math.sin(t * 4.2), 0.22);
    STUDENT.turn = clamp(-0.75 * smooth(t7.every - 0.2, t7.every + 0.15, t) * (1 - smooth(t7.advert, t7.click - 0.05, t)), -1, 1);
    stand(STUDENT, P, Y + 0.22 * Math.sin((t - a) * 2.6), [[0, 'grin'], [t7.every, 'focus'], [t7.advert, 'happy'], [t7.click, 'laugh']], t, { L: hl, R: hr, look: 0.85, grip: 0.3 });
  }, O({ place: 'b_room', xf: true, focusOn: STUDENT, dofType: 'wide' }));
  fx(t7.click + 0.05, 'sparkle', () => RW(0.45, 1.95, -2.45), 0.7); }

// ================================================================ [8] the school bag
const OP = W3(YW, YM.owner), OY = -0.25, BP = YW(0.6, 0, 0.55), BYW = -1.35, QP = W3(YW, YM.queue[0]), QY = 0.9;
const PRESS = t8.sticker + 0.22, HAND = t8.time + 0.02;
const bagN = (t) => 8 + smooth(PRESS - 0.06, PRESS + 0.04, t);
// the owner holds the bag up beside him by its loop in his left hand (hr, camera-right); his right hand (hl) shows it off, then takes the coin
const bagHand = (t) => side(OP, OY, -1, 0.3, 1.1 + 0.012 * Math.sin(t * 2.3), 0.2);
const HANDOVER = (t) => OP.clone().lerp(QP, 0.5).add(V(0.02, 0.86 + 0.01 * Math.sin(t * 3), 0.24));
const coinWho = (t) => (t < HAND + 0.15 ? 'kid3' : 'owner');
const placeBag = (t) => { const h = bagHand(t); showAt(BAG, h.clone().add(V(0, 0.01, 0)), 0.06 * Math.sin(t * 3.1), 0.1 + 0.15 * Math.sin(t * 2.3), 0.1 * Math.sin(t * 3.7)); BAG.userData.set({ n: bagN(t) }); };
const owner = (t, ex) => { placeBag(t); const show = smooth(t8.selling - 0.25, t8.selling + 0.05, t) * (1 - smooth(t8.bag + 0.1, t8.one, t)), take = smooth(HAND - 0.35, HAND, t) * (1 - smooth(HAND + 0.6, HAND + 0.95, t));
  const restL = side(OP, OY, 1, 0.2, 0.75 + 0.015 * Math.sin(t * 2), 0.1), showP = side(OP, OY, 1, 0.12, 0.98 + 0.03 * Math.sin(t * 6), 0.32);
  const hl = restL.clone().lerp(showP, show).lerp(HANDOVER(t).add(V(0, -0.02, 0)), take);
  stand(OWNER, OP, OY, ex, t, { L: hl, R: bagHand(t), look: 0.9, grip: 0.8 }); };
const kid3 = (t, ex) => { const give = smooth(HAND - 0.45, HAND - 0.05, t) * (1 - smooth(HAND + 0.2, HAND + 0.6, t)), wv = smooth(T8 - 0.2, T8 + 0.15, t) * (1 - smooth(t8.one - 0.3, t8.one, t)), rest = side(QP, QY, 1, 0.18, 0.78 + 0.03 * Math.sin(t * 3), 0.2).lerp(side(QP, QY, 1, 0.26, 1.28 + 0.08 * Math.sin(t * 11), 0.2), wv);
  stand(KID3, QP, QY, ex, t, { L: rest.clone().lerp(HANDOVER(t), give), R: side(QP, QY, -1, 0.2, 0.72, 0.08), look: 0.7, grip: 0.7 }); };
// the buyer presses the sticker on with her right hand (hl)
const buyer = (t, ex, o = {}) => { placeBag(t); const reach = smooth(t8.one - 0.1, PRESS - 0.04, t) * (1 - smooth(PRESS + 0.25, PRESS + 0.6, t)), slot = BAG.localToWorld(BAG.userData.slot(8).clone()).add(V(0, 0, 0.03 * (1 - smooth(PRESS - 0.12, PRESS, t))));
  const hl = side(BP, BYW, 1, 0.18, 0.8, 0.22).lerp(slot, reach), hr = side(BP, BYW, -1, 0.2, 0.72 + 0.02 * Math.sin(t * 2.7), 0.06);
  stand(BUYER, BP, BYW, ex, t, { L: hl, R: hr, look: o.look ?? 0.75, grip: 0.6 }); };
const yardProps = (t) => { placeBag(t); const who = coinWho(t), h = who === 'kid3' ? KID3.handWorld('l') : OWNER.handWorld('l'); showAt(COIN, h.clone().add(V(0, 0.02, 0.01)), 0, 0.5, 0, 1.3);
  if (t < PRESS) { const hb = BUYER.handWorld('l'); showAt(STK, hb.clone().add(V(0, 0.0, 0.03)), 0, 0.2, 0); } };
// the world walking past behind the railing (pure functions of t)
const WK = [[-3.2, 1.2, -3.8], [2.6, -1.0, -5.15], [-5.0, 1.5, -4.0], [4.6, -0.6, -5.0]].map(([x0, x1, z], i) => ({ A: YW(x0, 0, z), B: YW(x0 + Math.sign(x1 - x0) * 5, 0, z), i }));
const walkers = (t) => { WK.forEach((w, i) => { const f = clamp((t - (T8 - 0.2)) / 4.8), ry = Math.atan2(w.B.x - w.A.x, w.B.z - w.A.z); walkLin(WALKERS[i], w.A, w.B, f, 5 / 4.8, ry, [[0, i % 2 ? 'happy' : 'neutral']], t, { k2cam: 0.15, look3d: 0.3 }); }); };
{ const a = T8 - 0.02, b = t8.one - 0.04;
  shot(a, ENV('yard05', 'day'), camT(a, (t) => pullC(snapIn(arcC(YW, t, a, b, [0.12, 1.0, 0.15], [0.25, 1.05, 1.95], 0.22, 0.12, { fov: 42 }), t, t8.bag, 4), 1.4, 0.1), 'ms'), (u, t) => {
    YARD.userData.set({ t }); walkers(t);
    owner(t, [[0, 'happy'], [t8.selling, 'grin'], [t8.school, 'smug'], [t8.bag, 'laugh']]); kid3(t, [[0, 'happy'], [t8.bag, 'grin']]); buyer(t, [[0, 'kind'], [t8.bag, 'happy']], { look: 0.5 });
  }, O({ place: 'b_yard', xf: true, focusOn: OWNER, post: yardProps })); }
{ const a = t8.one - 0.04, b = T9 - 0.02;
  shot(a, ENV('yard05d', 'day'), camT(a, (t) => pullC(lerpCam(YW, t, t8.while - 0.15, t8.past, [0.42, 1.0, 1.6], [0.3, 0.92, 0.3], [0.45, 1.55, 4.3], [0.05, 1.2, -2.6], 40, 46), 1.3, 0.1), 'ms'), (u, t) => {
    YARD.userData.set({ t }); walkers(t);
    owner(t, [[0, 'laugh'], [PRESS, 'grin'], [HAND, 'happy'], [t8.world, 'smug']]); kid3(t, [[0, 'happy'], [HAND, 'grin']]); buyer(t, [[0, 'focus'], [PRESS, 'grin'], [t8.while, 'happy']]);
  }, O({ place: 'b_yard', focusOn: OWNER, dofSeq: [[a, 'ms'], [t8.while + 0.2, 'wide']], post: yardProps }));
  fx(PRESS + 0.02, 'sparkle', () => BAG.localToWorld(BAG.userData.slot(8).clone()).add(V(0, 0, 0.05)), 0.55); }

// ================================================================ [9] the auction and the gavel
const GX = BLK.clone().add(V(0, 0.0, 0)), RY9 = 0;
// the gavel in his right hand (hl): a hover above the block, lifted, then the bang on 'dollars'
const BANG = t9.dollars + 0.03;
const gavelAt = (t) => { const lift = smooth(t9.for - 0.1, BANG - 0.2, t) * (1 - smooth(BANG - 0.16, BANG, t)), rest = t < BANG ? 0 : smooth(BANG + 0.35, BANG + 0.7, t), tap = t < t9.for ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
  const ang = lerp(0.35 + 0.15 * tap, 1.15, lift) * (t < BANG - 0.16 ? 1 : 1 - smooth(BANG - 0.16, BANG, t)) + 0.5 * rest, D0 = V(-0.15, 0, 1).normalize();
  const hand = GX.clone().add(V(0, 0.072, 0)).addScaledVector(D0, -0.235).add(V(0, 0.1 * lift + 0.04 * rest, 0)), dir = V(-0.15, Math.sin(ang), Math.cos(ang)).normalize(); return { hand, dir }; };
const studentDesk = (t, ex, o = {}) => { const P = o.P || RP0, Y = o.yaw ?? 0, g = o.gavel ? gavelAt(t) : null;
  const hl = g ? g.hand : (o.L || side(P, Y, 1, 0.26, DYR + 0.06 + 0.01 * Math.sin(t * 2), 0.42)), hr = o.R || side(P, Y, -1, 0.26, DYR + 0.06 + 0.01 * Math.sin(t * 2.4 + 1), 0.42);
  stand(STUDENT, P, Y, ex, t, { L: hl, R: hr, look: o.look ?? 0.85, grip: o.grip ?? (g ? 0.9 : 0.4) }); return g; };
const gavelPost = (t) => { const g = gavelAt(t), h = STUDENT.handWorld('l'); GAVEL.visible = true; GAVEL.position.copy(h); GAVEL.quaternion.setFromUnitVectors(V(1, 0, 0), g.dir); GAVEL.updateMatrixWorld(true); };
const bidAt = (t) => t < t9.for ? 1000 + 29000 * Math.pow(smooth(T9 - 0.2, t9.auction + 0.2, t), 1.3) : 30000 + 8100 * smooth(t9.for, t9.thousand2, t);
const bidsAt = (t) => Math.floor(3 + 40 * smooth(T9 - 0.2, t9.thousand2, t));
const P9 = RW(-0.35, 0, -1.55);
{ const a = T9 - 0.02, b = t9.for - 0.04;
  shot(a, ENV('room05', 'room'), camT(a, (t) => arcC(RW, t, a, b, [0.08, 1.25, -1.6], [0.15, 1.3, 1.3], -0.2, 0.1, { fov: 46 }), 'ms'), (u, t) => {
    roomSet(t, { mode: 'auction', bid: bidAt(t), bids: bidsAt(t), left: smooth(T9, t9.for, t) * 0.6, sold: 0, hole: 0.5 + 0.5 * Math.sin(t * 10) });
    const look = smooth(t9.online - 0.2, t9.online + 0.1, t) * (1 - smooth(t9.auction + 0.05, t9.auction + 0.3, t)); STUDENT.turn = clamp(-0.9 * look, -1, 1);
    const pt = smooth(t9.last - 0.2, t9.last + 0.1, t) * (1 - smooth(t9.pixels + 0.2, t9.online, t)), R = side(P9, 0, -1, 0.3, DYR + 0.06, 0.42).lerp(side(P9, 0, -1, 0.42, 1.55 + 0.03 * Math.sin(t * 8), 0.05), pt);
    studentDesk(t, [[0, 'focus'], [t9.sold, 'smug'], [t9.last, 'grin'], [t9.online, 'focus'], [t9.auction, 'surprised']], { P: P9, gavel: true, R });
  }, O({ place: 'b_room', xf: true, focusOn: STUDENT, dofType: 'wide', post: gavelPost })); }
{ const a = t9.for - 0.04, b = T10 - 0.02;
  shot(a, ENV('room05', 'room'), camT(a, (t) => snapIn(arcC(RW, t, a, b, [-0.42, 1.08, -1.1], [0.0, 1.22, 0.55], 0.2, 0.1, { fov: 46 }), t, BANG, 5), 'ms'), (u, t) => {
    roomSet(t, { mode: 'auction', bid: bidAt(t), bids: bidsAt(t), left: 0.6 + 0.4 * smooth(t9.for, BANG, t), sold: smooth(BANG - 0.02, BANG + 0.2, t), hole: t < BANG ? 0.5 + 0.5 * Math.sin(t * 10) : 0 });
    const cheer = smooth(BANG + 0.15, BANG + 0.45, t), R = side(P9, 0, -1, 0.28, DYR + 0.06, 0.42).lerp(side(P9, 0, -1, 0.34, 1.62 + 0.04 * Math.sin(t * 10), 0.12), cheer);
    studentDesk(t, [[0, 'focus'], [t9.thirty, 'surprised'], [BANG - 0.05, 'grit'], [BANG + 0.1, 'laugh']], { P: P9, gavel: true, R });
  }, O({ place: 'b_room', focusOn: STUDENT, kicks: [[BANG, 0.55]], post: gavelPost }));
  fx(BANG + 0.01, 'impact', () => BLK.clone().add(V(0, 0.04, 0)), 0.6); }

// ================================================================ [10] the hackers
const HP = W3(HW, HM.hacker), HY = 0, KEYS = W3(HW, HM.keys), SEATH = HM.seatY, CHAIR = HACK.userData.chair;
const hackSet = (t) => later(() => HACK.userData.set({ t, pay: smooth(t10.demanded - 0.05, t10.money + 0.2, t), glitch: 0.6 * smooth(t10.dark - 0.2, t10.dark, t) * (1 - smooth(t10.dark + 0.4, t10.dark + 0.8, t)), dark: smooth(t10.knock, t10.offline, t) }));
// typing: both hands on the keyboard, fingers pattering; o.point lifts his right hand (hl) at the lens
const hacker = (t, ex, o = {}) => { const ty = (s) => 0.012 * Math.max(0, Math.sin(t * 26 + s)) , kl = KEYS.clone().add(V(-0.11, 0.025 + ty(0), -0.02)), kr = KEYS.clone().add(V(0.11, 0.025 + ty(2), -0.02)), pt = o.point ?? 0;
  const aim = HP.clone().add(V(-0.14 + 0.03 * Math.sin(t * 11) * (o.wag ?? 0), 1.24, 0.48));
  HACKER.setTalk && HACKER.setTalk(o.talk ? X.talk('hacker') : null);
  sit(HACKER, HP, HY, SEATH, ex, t, { L: kl.clone().lerp(aim, pt), R: kr, look: o.look ?? 0.8, grip: lerp(0.45, 0.85, pt), seatObj: CHAIR }); };
{ const a = T10 - 0.02, b = t10.or - 0.04;
  shot(a, ENV('hack05w', 'night'), camT(a, (t) => arcC(HW, t, a, b, [0.15, 1.45, -1.4], [0.6, 1.1, 1.5], 0.18, 0.12, { fov: 44 }), 'ms'), (u, t) => {
    hackSet(t); hacker(t, [[0, 'focus'], [t10.demanded, 'smug'], [t10.money, 'grit']], { look: lerp(0.3, 0.9, smooth(t10.demanded, t10.money, t)) });
  }, O({ place: 'b_hack', xf: true, focusOn: HACKER })); }
// [10b] the page goes out square by square
const darkAt = (t) => t < t10.He ? smooth(t10.knock - 0.05, t10.offline + 0.1, t) : (t < t10.came - 0.05 ? 1 : Math.max(0, 1 - smooth(t10.came - 0.05, t10.back + 0.05, t)) * (Math.sin((t - t10.came) * 60) > 0.2 ? 1 : 0.3));
{ const a = t10.or - 0.04, b = t10.Pay - 0.1;
  shot(a, ENV('room05', 'room'), camT(a, (t) => arcC(RW, t, a, b, [0.0, 1.55, -1.9], [-0.55, 1.35, 0.95], 0.2, 0.12, { fov: 42 }), 'ms'), (u, t) => {
    roomSet(t, { mode: 'page', fill: 1, money: 999000, dark: darkAt(t), glitch: smooth(T10 + 0.8, t10.knock, t) * (1 - smooth(t10.offline - 0.1, t10.offline + 0.2, t)) });
    const turn = smooth(t10.knock - 0.15, t10.page, t) * (1 - smooth(t10.offline + 0.05, t10.offline + 0.3, t)); STUDENT.turn = clamp(1.0 * turn, -1, 1);
    const shock = smooth(t10.offline, t10.offline + 0.2, t), L = side(RP0, 0, 1, 0.26, DYR + 0.06, 0.42).lerp(side(RP0, 0, 1, 0.12, 1.62, 0.28), shock), R = side(RP0, 0, -1, 0.26, DYR + 0.06, 0.42).lerp(side(RP0, 0, -1, 0.12, 1.62, 0.28), shock);
    studentDesk(t, [[0, 'happy'], [t10.or, 'focus'], [t10.knock, 'worried'], [t10.offline, 'shock']], { L, R, look: lerp(0.9, 0.3, turn) });
  }, O({ place: 'b_room', xf: true, focusOn: STUDENT })); }
{ const a = t10.Pay - 0.1, b = t10.He - 0.04;
  shot(a, ENV('hack05', 'night'), camT(a, (t) => pullC(snapIn(arcC(HW, t, a, b, [0.0, 1.26, -0.85], [0.12, 1.3, 0.4], -0.2, 0.1, { fov: 40 }), t, t10.dark, 5), 1.9, 0.1), 'cu'), (u, t) => {
    hackSet(t); const pt = smooth(t10.Pay - 0.15, t10.up, t);
    hacker(t, [[0, 'smug'], [t10.Pay, 'angry'], [t10.your, 'grit'], [t10.dark, 'angry'], [t10.dark + 0.35, 'smug']], { talk: true, point: pt, wag: smooth(t10.goes, t10.dark, t), look: 0.95 });
  }, O({ place: 'b_hack', xf: true, focusOn: HACKER, dofType: 'cu', kicks: [[t10.dark, 0.3]] }));
  fx(t10.dark + 0.02, 'flash', () => HW(0, 1.75, -2.1), 0.6); }
// [10d] he refuses; the page comes back
{ const a = t10.He - 0.04, b = T11 - 0.02;
  shot(a, ENV('room05', 'room'), camT(a, (t) => arcC(RW, t, a, b, [0.0, 1.5, -1.7], [0.45, 1.42, 0.85], -0.2, 0.1, { fov: 42 }), 'ms'), (u, t) => {
    roomSet(t, { mode: 'page', fill: 1, money: 999000, dark: darkAt(t), glitch: 0.5 * smooth(t10.came - 0.1, t10.came, t) * (1 - smooth(t10.back, t10.back + 0.25, t)) });
    const no = smooth(t10.He - 0.1, t10.refused, t) * (1 - smooth(t10.came - 0.15, t10.came + 0.05, t)), shake = Math.sin((t - t10.He) * 2 * PI * 2.6) * smooth(t10.He, t10.refused, t) * (1 - smooth(t10.refused + 0.35, t10.refused + 0.6, t));
    STUDENT.turn = clamp(0.32 * shake, -1, 1);
    const pump = smooth(t10.came + 0.05, t10.back + 0.05, t), bob = 0.05 * Math.sin((t - t10.back) * 2 * PI * 2.2) * pump;
    const L = side(RP0, 0, 1, 0.26, DYR + 0.06, 0.42).lerp(side(RP0, 0, 1, 0.1 + 0.1 * Math.sin((t - t10.He) * 2 * PI * 1.8), 1.35 + 0.03 * Math.sin(t * 7), 0.45), no).lerp(side(RP0, 0, 1, 0.34, 1.72 + bob, 0.15), pump);
    const R = side(RP0, 0, -1, 0.26, DYR + 0.06 + 0.01 * Math.sin(t * 2), 0.42).lerp(side(RP0, 0, -1, 0.2, 1.15 + 0.03 * Math.sin(t * 5), 0.35), smooth(t10.refused, t10.and + 0.1, t) * (1 - pump)).lerp(side(RP0, 0, -1, 0.34, 1.72 - bob, 0.15), pump);
    studentDesk(t, [[0, 'grit'], [t10.refused, 'sceptical'], [t10.came, 'surprised'], [t10.back, 'laugh']], { L, R, look: 0.95, grip: lerp(0.15, 0.95, pump) });
  }, O({ place: 'b_room', xf: true, focusOn: STUDENT }));
  fx(t10.came + 0.08, 'sparkle', () => RW(0.9, 2.2, -2.4), 0.8); }

// ================================================================ [11] a million dollars; he walks out of university
const P11 = RW(0.15, 0, -1.55);
const totalAt = (t) => 999000 + 38100 * Math.pow(smooth(t11.total - 0.05, t11.million + 0.1, t), 0.9);
{ const a = T11 - 0.02, b = t11.Then - 0.04;
  shot(a, ENV('room05', 'room'), camT(a, (t) => arcC(RW, t, a, b, [0.0, 1.85, -1.9], [0.25, 1.6, 0.55], 0.1, 0.06, { fov: 44 }), 'ms'), (u, t) => {
    roomSet(t, { mode: 'total', total: totalAt(t), glow: smooth(t11.million - 0.1, t11.dollars, t), cx: 800, cy: 190 });
    const amaze = smooth(t11.million - 0.25, t11.million + 0.05, t), cheer = smooth(t11.dollars + 0.22, t11.Then, t), bob = 0.05 * Math.sin((t - t11.dollars) * 2 * PI * 2.4) * cheer;
    const L = side(P11, 0, 1, 0.26, DYR + 0.06, 0.4).lerp(side(P11, 0, 1, 0.13, 1.66, 0.12), amaze).lerp(side(P11, 0, 1, 0.34, 1.78 + bob, 0.15), cheer), R = side(P11, 0, -1, 0.26, DYR + 0.06 + 0.01 * Math.sin(t * 3), 0.4).lerp(side(P11, 0, -1, 0.13, 1.66, 0.12), amaze).lerp(side(P11, 0, -1, 0.34, 1.78 - bob, 0.15), cheer);
    STUDENT.turn = clamp(-0.45 * smooth(t11.total, t11.made, t) * (1 - smooth(t11.just, t11.million - 0.1, t)), -1, 1);
    studentDesk(t, [[0, 'happy'], [t11.total, 'focus'], [t11.million - 0.05, 'shock'], [t11.dollars + 0.15, 'surprised'], [t11.dollars + 0.3, 'laugh']], { P: P11, L, R, look: lerp(0.6, 1.0, amaze), grip: 0.2 });
  }, O({ place: 'b_room', xf: true, focusOn: STUDENT, dofType: 'wide' })); }
// the doors open and he strides out, laptop in his left hand, waving goodbye with his right
const UIN = UW(0.3, 0, -4.7), UOUT = UW(0.3, 0, -2.55), WALK0 = t11.Then + 0.02, WALK1 = T12 - 0.12, UYW = PI * 0 + 0.0;
const uniSet = (t) => UNI.userData.set({ t, door: smooth(t11.Then - 0.12, t11.Then + 0.35, t) });
const walkOut = (t) => { const f = clamp((t - WALK0) / (WALK1 - WALK0)), P = UIN, wave = smooth(t11.university - 0.1, t11.university + 0.2, t);
  const lap = (p) => side(p, UYW, -1, 0.24, 0.82, 0.02), wv = (p) => side(p, UYW, 1, 0.36, 1.66 + 0.07 * Math.sin(t * 13), 0.12);
  if (t < WALK0) { stand(STUDENT, UIN, UYW, [[0, 'happy']], t, { R: lap(UIN), look: 0.6, grip: 0.9 }); return; }
  if (f < 1) { walkLin(STUDENT, UIN, UOUT, f, UIN.distanceTo(UOUT) / (WALK1 - WALK0), UYW, [[0, 'happy'], [t11.university, 'grin']], t, { k2cam: 0.4, look3d: 0.8, grip: 0.9, hr: loc(P, UYW, lap(P)), hl: wave > 0.05 ? loc(P, UYW, wv(P)) : undefined }); return; }
  stand(STUDENT, UOUT, UYW, [[0, 'grin'], [t11.anyway, 'laugh']], t, { L: wv(UOUT), R: lap(UOUT), look: 0.9, grip: 0.9 }); };
const LAPQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(-1, 0, 0), V(0, -1, 0)));
const lapPost = (t, yaw = UYW) => { const h = STUDENT.handWorld('r'), q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw).multiply(LAPQ); LAP.visible = true; LAP.quaternion.copy(q); LAP.scale.setScalar(1); LAP.position.copy(h).sub(LAP.userData.grip.clone().applyQuaternion(q)).add(V(0, -0.01, 0)); LAP.updateMatrixWorld(true); };
{ const a = t11.Then - 0.04, b = T12 - 0.02;
  shot(a, ENV('uni05', 'day'), camT(a, (t) => lerpCam(UW, t, a - 0.1, b + 0.1, [1.2, 1.6, 7.5], [0.2, 4.2, -3.9], [0.8, 1.5, 2.2], [0.3, 1.45, -2.6], 50, 44), 'ms'), (u, t) => {
    uniSet(t); walkOut(t);
  }, O({ place: 'b_uni', xf: true, focusOn: STUDENT, post: lapPost }));
  fx(t11.Then + 0.25, 'dust', () => UW(0, 0.3, -3.6), 0.6); }

// ================================================================ [12] WOULD YOU BUY ONE?
CHIPS.push([t12.Would - 0.02, DUR + 1, 'WOULD YOU <b>BUY</b> ONE?']);
{ const a = T12 - 0.02, b = DUR, P = UOUT, Y = -0.12;
  const finger = () => { const B = STUDENT.bones && (STUDENT.bones.R_Finger12 || STUDENT.bones.R_Finger11 || STUDENT.bones.R_Finger1); return B ? B.getWorldPosition(V(0, 0, 0)) : STUDENT.handWorld('l').add(V(0, 0.08, 0)); };
  shot(a, ENV('uni05', 'day'), camT(a, (t) => pullC(arcC(UW, t, a, b + 0.3, [0.28, 1.56, -2.5], [0.34, 1.6, -1.25], 0.16, 0.1, { fov: 38 }), 1.8, 0.05), 'ms'), (u, t) => {
    uniSet(t); const up = smooth(a, a + 0.45, t), hl = side(P, Y, 1, 0.28, 0.95, 0.15).lerp(side(P, Y, 1, -0.02, 1.2 + 0.015 * Math.sin(t * 4), 0.45), up);
    stand(STUDENT, P, Y, [[0, 'happy'], [t12.Would, 'smug'], [t12.bought, 'grin'], [t12.pixel, 'happy']], t, { L: hl, R: side(P, Y, -1, 0.24, 0.82, 0.02), look: 0.95, grip: 0.05 });
  }, O({ place: 'b_uni', xf: true, live: 0, focusOn: STUDENT, post: (t) => { lapPost(t, Y); const f = finger(); showAt(PIX, f.clone().add(V(0, 0.028, 0.012)), 0, 0, 0); PIX.userData.set({ t, k: smooth(T12, T12 + 0.4, t) }); } }));
  fx(T12 + 0.35, 'sparkle', () => finger().add(V(0, 0.05, 0)), 0.5); }
PA.B = { PX, MAP, YARD, ROOM, HACK, UNI, cast: { OWNER, BUYER, KID3, HACKER, WALKERS } };
}
