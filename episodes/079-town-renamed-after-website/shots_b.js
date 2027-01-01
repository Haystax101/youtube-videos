// Ep 079 shots, beats 6-10 (TB(6) = 26.41 s to the end). Owner: builder B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and prop value a pure function of t (frames render out of
// order), every act starts from a clean cast (resetAll: head/body rotation, talk, seat, turn). FLAT CAST (World of How is stick figures only,
// george 1 Jan 2027): makeSticky with rich faces (BSPEC below), hands aimed at world points through A's stand(); studio finish, castLight via the page. Every hold has a camera move AND a person or prop moving.
// [6]  B6  (crossfade) the new HALF.COM sign on the road into town: THE FARMER under it scratches his head, looks up at it, back at us; "?" on 'why'
// [7]  B7a (crossfade) a city street: the kiosk seller snaps open the paper to the lens on 'newspapers': TOWN BECOMES WEBSITE
//      B7b ('shows', crossfade) a TV news studio: the anchor behind her desk, the town on the monitors behind her, the ticker running; arms wide
//      on 'everywhere'.  B7c ('every') crane back and up: every monitor on the wall switches on, one city each, all showing the town; the FREE
//      ADVERTS counter races; she points up at it; it flashes on 'free'
// [8]  B8a (crossfade) outside TOM'S SHOES: the owner pays his friend (a banknote changes hands on 'paying'); the friend's forehead reads
//      TOM'S SHOES; snap in as he taps it on 'forehead'.  B8b ('then') he strolls down the sidewalk at us; passers-by turn, stare, "?" on 'ask'
// [9]  B9a (crossfade, chip SIX MONTHS LATER) the giant glass tower of the invented BIGGER CO.: crane up from the plaza walkers to the crown mark
//      B9b ('bought') the exec holds up the giant cheque; $300,000,000+ rolls up on 'three hundred million', SOLD slams on 'dollars'
//      B9c ('And', crossfade) the county records room: the clerk turns the page of the state book, a red ring draws round HALFWAY on the
//      official map on 'never', she taps HALFWAY in the book on 'legally' and shakes her head
// [10] B10 (crossfade) the painter with his brush at the sign looks at us; chip WOULD YOU RENAME YOURS?
// Sets and props: prototypes/ricks-look/halfway1999b.js (mine). The farmer, the painter and the town sign come from builder A (X.P079,
// prototypes/ricks-look/halfway1999.js) when they exist; stand-ins here until then.
import * as HB from '../../prototypes/ricks-look/halfway1999b.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P079 = X.P079 || {});
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T0, t, d = 0.18) => { const k = ease(T0 - 0.04, T0 + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T0 - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const mixCam = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k) });
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, arc: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), RIGHT = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // a person's own right
// hl / hr are the sticky's 'l' / 'r': for a person facing +z, 'l' is their own right (camera-left). side(P, Y, +1, ...) is the 'l' side.
const side = (P, Y, sg, w, y, f = 0) => P.clone().addScaledVector(RIGHT(Y), sg * w).addScaledVector(FWD(Y), f).add(V(0, y, 0));
const faceCam = (o) => { o.parent && o.parent.updateMatrixWorld(true); o.quaternion.copy(cam.quaternion); if (o.parent && o.parent !== X.scene) o.quaternion.premultiply(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert()); o.updateMatrixWorld(true); };
const W3 = (W, v) => W(v.x, v.y, v.z);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
X.INSIDE = X.INSIDE || [];
if (X.LOOK) { const L = HB.lookFor(THREE); for (const [k, q] of Object.entries(L)) if (!X.LOOK[k]) X.LOOK[k] = q; if (X.makeEnv) X.makeEnv(); }
const ENV = (k, alt) => (X.LOOK && X.LOOK[k] ? k : alt);

// ---------------------------------------------------------------- cast: A's farmer and painter, my own people
// flat stick figures in modern clothes, invented people (no likenesses); A's farmer and painter when they exist
const BSPEC = {
  // the TV anchor: red blazer, white blouse, dark bob
  anchor: { hat: 'none', hair: '#1a1214', hairStyle: 'bob', brows: 'thick', wide: 0.94, costume: { base: '#f4f2ea', coat: '#c8302e', lapels: '#a02420', buttons: '#f2d27a' }, sleeve: '#c8302e', legC: '#22283a', shoe: '#1a1416' },
  // the newspaper seller: green gilet over a grey hoodie, beanie
  seller: { hat: 'beanie', hatC: '#2a6a3a', hair: '#3a2416', hairStyle: 'side', brows: 'bushy', stubble: true, wide: 1.06, costume: { base: '#8a9098', apron: '#2a6a3a' }, sleeve: '#8a9098', legC: '#3a3a44', shoe: '#2a2226' },
  // the shoe-shop owner: mustard cardigan, glasses, moustache
  owner: { hat: 'none', hair: '#6a4028', hairStyle: 'side', brows: 'thick', glasses: true, tache: true, tacheC: '#5a3420', wide: 1.08, costume: { base: '#e8a62a', coat: '#d8921c', lapels: '#b87a14', buttons: '#5a3a1a' }, sleeve: '#d8921c', legC: '#3a3440', shoe: '#4a2a1a' },
  // his friend (the walking advert): white tee, denim jacket, no hat (the forehead must show)
  friend: { hat: 'none', hair: '#1a1214', hairStyle: 'bowl', brows: 'thick', wide: 1.0, costume: { base: '#f4f2ea', coat: '#4a6a9a', lapels: '#3a5680', buttons: '#d8d8d0' }, sleeve: '#4a6a9a', legC: '#2a2a34', shoe: '#f0f0ea' },
  ask0: { hat: 'flatcap', hatC: '#3a3a40', hair: '#8a8a88', hairStyle: 'side', brows: 'bushy', browC: '#6a6a68', wide: 1.1, costume: { base: '#4a5a7a', coat: '#3e4c68', lapels: '#2e3a52', buttons: '#2a2a2a' }, sleeve: '#3e4c68', legC: '#2a2a30', shoe: '#2a1e1a' },
  ask1: { hat: 'none', hair: '#d8b070', hairStyle: 'bun', brows: 'thick', wide: 0.94, costume: { base: '#3ab0a0', collar: '#f4f2ea' }, sleeve: '#3ab0a0', legC: '#3a4a6a', shoe: '#f2f2ec' },
  ask2: { hat: 'none', hair: '#2a1a12', hairStyle: 'side', brows: 'thick', stubble: true, wide: 1.04, costume: { base: '#b8502a', patch: '#f2c230' }, sleeve: '#b8502a', legC: '#2a2a34', shoe: '#2a1e1a' },
  // the BIGGER CO. exec: charcoal suit, white shirt, blue tie, slicked hair
  exec: { hat: 'none', hair: '#2a1a12', hairStyle: 'side', brows: 'thick', wide: 1.04, costume: { base: '#f4f2ea', coat: '#3a3e48', lapels: '#2a2e38', neckerchief: '#2f6fd0', buttons: '#2a2a2e' }, sleeve: '#3a3e48', legC: '#2a2e38', shoe: '#1a1416' },
  // the county clerk: lilac cardigan, grey hair in a bun, glasses
  clerk: { hat: 'none', hair: '#b8b4ac', hairStyle: 'bun', brows: 'thick', browC: '#8a8680', glasses: true, wide: 0.98, costume: { base: '#f4f2ea', coat: '#8a6aa8', lapels: '#6a4e88', buttons: '#f2f2ea' }, sleeve: '#8a6aa8', legC: '#3a3440', shoe: '#2a1e1a' },
  walker0: { hat: 'none', hair: '#a8582a', hairStyle: 'bob', brows: 'thick', wide: 0.94, costume: { base: '#e86a8a' }, sleeve: '#e86a8a', legC: '#2a2a34', shoe: '#f2f2ec' },
  walker1: { hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', wide: 1.04, costume: { base: '#3a7ad8' }, sleeve: '#3a7ad8', legC: '#3a3a48', shoe: '#2a1e1a' },
  farmer: { hat: 'straw', hatC: '#c89a50', hair: '#b8b4ac', hairStyle: 'side', tache: true, wide: 1.1, costume: { base: '#c84a3a', vstripes: '#a83a2c', apron: '#3c5478' }, sleeve: '#c84a3a', legC: '#3c5478', shoe: '#4a3020' },
  painter: { hat: 'none', hair: '#a8582a', hairStyle: 'side', stubble: true, wide: 1.04, costume: { base: '#f4f2ea', apron: '#3a6ab8' }, sleeve: '#f4f2ea', legC: '#3a6ab8', shoe: '#2a1e1a' } };
const AC = PA.cast || {};
const findCast = (re) => X.CAST.find(c => re.test(c.qaName || '') || re.test(c.role || ''));
const theirFarmer = AC.FARMER || AC.farmer || findCast(/farmer/i), theirPainter = AC.PAINTER || AC.painter || findCast(/painter/i);
let seedN = 7900;
const mine = (role) => { const seed = ++seedN, sp = BSPEC[role]; const c = X.addCast(X.makeSticky(THREE, { bean: true, rich: X.RICH, seed, ...sp, costume: { seed, ...sp.costume } })); c.role = role; c.qaName = 'b_' + role; c.miss = 0; c.reachMiss = () => c.miss; c.pose('idle'); return c; };
const FARMER = theirFarmer || mine('farmer'), PAINTER = theirPainter || mine('painter');
const ANCHOR = mine('anchor'), SELLER = mine('seller'), OWNER = mine('owner'), FRIEND = mine('friend');
const ASK = [mine('ask0'), mine('ask1'), mine('ask2')];
const EXEC = mine('exec'), CLERK = mine('clerk'), WALK = [mine('walker0'), mine('walker1')];
const MINE = [FARMER, PAINTER, ANCHOR, SELLER, OWNER, FRIEND, ...ASK, EXEC, CLERK, ...WALK];
// the shop name painted across his flat forehead: a text card on the head layer, above the brows (it turns and nods with the head)
{ const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d'), txt = "TOM'S SHOES"; let px = 96; x.font = `800 ${px}px Poppins`; while (x.measureText(txt).width > 470 && px > 30) { px -= 2; x.font = `800 ${px}px Poppins`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = 'rgba(255,255,255,.95)'; x.strokeText(txt, 256, 68); x.fillStyle = '#d8261c'; x.fillText(txt, 256, 68);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.105), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.renderOrder = 4; m.position.set(0, 0.118, 0.066);
  m.userData.noInk = m.userData.noCheck = m.userData.noContact = m.userData.noFit = m.userData.noDepth = true; FRIEND.head.add(m); FRIEND.foreheadTag = m; }
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.hrot = null; c.miss = 0; };
resetAll = () => { if (PA.helpers && PA.helpers.reset) PA.helpers.reset(); for (const c of MINE) { P0(c); c.seat = null; if (c.setTalk) c.setTalk(null); c.turn = null; } };
// a person-local offset (loc()'s frame) back to the world point it came from
const toW = (p, yaw, l) => { const c = Math.cos(yaw), s = Math.sin(yaw); return V(p.x + l[0] * c + l[2] * s, p.y + l[1], p.z - l[0] * s + l[2] * c); };
// stand at P facing Y with the hands on world points (A's stand: aimed and measured); c.hrot = [x, y, z] head turn kept through every pose pass
const pose = (c, P, Y, ps, ex, t, o = {}) => { const H = PA.helpers, adj = c.hrot ? (q) => { q.head.rotation.x += c.hrot[0]; q.head.rotation.y = c.hrot[1]; q.head.rotation.z += c.hrot[2]; } : null;
  return H.stand(c, P, Y, ps, ex, t, { L: o.hl && toW(P, Y, o.hl), R: o.hr && toW(P, Y, o.hr), adj, k2cam: o.k2cam }); };
// walks: A's walkLin (feet planted by distance, the step fitted so the walk ends feet together); f past 0..1 stands at the end
const walkLin = (c, A_, B_, f, ry, ex, t, o = {}) => PA.helpers.walkLin(c, A_, B_, f, o.vel || 1, ry, ex, t, {});

// ---------------------------------------------------------------- sets
const NEWS = X.addSet('b_news', HB.newsroom(THREE)), NW = (x, y, z) => wp(NEWS, V(x, y, z)), NM = NEWS.userData.marks;
const STR = X.addSet('b_street', await HB.street(THREE)), SW = (x, y, z) => wp(STR, V(x, y, z)), SM = STR.userData.marks;
const TOW = X.addSet('b_tower', await HB.tower(THREE)), TW = (x, y, z) => wp(TOW, V(x, y, z)), TM = TOW.userData.marks;
const REC = X.addSet('b_records', HB.records(THREE)), RW = (x, y, z) => wp(REC, V(x, y, z)), RM = REC.userData.marks;
// A's town sign for beats 6 and 10 (the road into town); my stand-in field only if A's is missing
const AZ = PA.sets && PA.sets.VAL && PA.props && PA.props.NEW && PA.helpers && PA.helpers.painterOnLadder ? PA : null;   // A's valley with both signs, the tractor and the painter's ladder
const SIGNSET = AZ ? AZ.sets.VAL : X.addSet('b_signfield', HB.signField(THREE)), SIGNN = Object.keys(X.SETS).find(k => X.SETS[k] === SIGNSET), GW = (x, y, z) => wp(SIGNSET, V(x, y, z)), GM = SIGNSET.userData.marks || {};
const ENV_SIGN = AZ ? ENV('valley', 'day') : 'day';

// ---------------------------------------------------------------- props
const QM = [0, 1, 2, 3].map(() => P_(HB.qmark(THREE))), PAPER = P_(HB.paper(THREE, 0)), NOTE = P_(HB.note(THREE)), CHEQUE = P_(HB.cheque(THREE));
const BRUSH = AZ ? null : P_(HB.brush(THREE));

// chips: mine first, then A's / the page's labels
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, s] of CHIPS) if (t >= a - 0.05 && t < b) return [s, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; return prev ? prev(t) : null; }; }

// ================================================================ [6] why would a website pay a whole town?
const T6 = TB(6), t6 = { why: wt(6, 'why', 0.07), website: wt(6, 'website', 0.22), pay: wt(6, 'pay', 0.38), town: wt(6, 'town', 0.55), change: wt(6, 'change', 0.7), name: wt(6, 'name', 0.83) }, T7 = TB(7);
// A's valley: the new sign (board up on its posts), the tractor parked beside it where A5b left it; the farmer has climbed down, under the sign
{ const a = T6 - 0.02, b = T7 - 0.02, NS = AZ ? GM.newSign : V(0, 0, -0.53), FP = AZ ? GW(NS.x + 0.35, 0, NS.z + 1.3) : W3(GW, GM.farmer), FY = AZ ? -0.32 : -0.2;
  const L = [FP.x - SIGNSET.position.x, 1.8, FP.z - SIGNSET.position.z];
  const signUp = () => { if (!AZ) return; const NEW = AZ.props.NEW, NB_ = NEW.userData.board; NB_.position.y = NEW.userData.CY; NB_.rotation.z = 0; NEW.updateMatrixWorld(true); };
  const tractor = (t) => { if (!AZ || !AZ.props.TRACTOR) return; const TR = AZ.props.TRACTOR; TR.position.copy(GW(NS.x + 3.2, 0.03 + 0.006 * Math.sin(t * 31), NS.z + 2.4)); TR.rotation.set(0, PI / 2, 0.004 * Math.sin(t * 27)); TR.updateMatrixWorld(true); };
  shot(a, ENV_SIGN, camT(a, (t) => arcC(GW, t, a, b, L, [L[0] - 0.15, 1.22, L[2] + 2.75], 0.34, 0.12, { fov: 48, dl: [0, 0.15, 0] }), 'ms'), (u, t) => {
    signUp(); tractor(t);
    const turn = smooth(a + 0.05, t6.website, t), Y = FY - 0.85 * (1 - turn);   // he turns from the sign to us
    const sc = smooth(t6.website - 0.2, t6.website + 0.05, t) * (1 - smooth(t6.town - 0.2, t6.town, t)), wide = smooth(t6.town - 0.15, t6.town + 0.12, t), up = wide * (1 - smooth(t6.name - 0.15, t6.name + 0.1, t));
    FARMER.hrot = [-0.42 * up + 0.12 * sc * Math.sin(t * 9), -0.2 * up + 0.28 * Math.sin((t - t6.name) * 2 * PI * 1.6) * smooth(t6.name - 0.05, t6.name + 0.12, t), 0.14 * sc * Math.sin(t * 6)];
    const ph = (t - t6.website) * 2 * PI * 3, scr = side(FP, Y, 1, 0.15 + 0.05 * Math.cos(ph), 1.76 + 0.05 * Math.sin(ph), -0.04), rest = side(FP, Y, 1, 0.26, 1.02, 0.02), hip = side(FP, Y, -1, 0.26, 1.02, 0.02);
    const bob = 0.05 * Math.sin((t - t6.town) * 2 * PI * 2.2), oL = side(FP, Y, 1, 0.46, 1.32 + bob, 0.28), oR = side(FP, Y, -1, 0.46, 1.32 - bob, 0.28);
    pose(FARMER, FP, Y, 'idle', [[0, 'sceptical'], [t6.why, 'surprised'], [t6.pay, 'focus'], [t6.town, 'shock'], [t6.name, 'sceptical']], t, { look3d: 0.85 * (1 - up) * turn, grip: 0.3, hl: loc(FP, Y, rest.clone().lerp(scr, sc).lerp(oL, wide)), hr: loc(FP, Y, hip.clone().lerp(oR, wide)) });
    const qp = pop(t6.why + 0.02, t); QM[0].visible = qp > 0.01; if (QM[0].visible) { showAt(QM[0], FP.clone().add(V(0.46, 2.12 + 0.03 * Math.sin(t * 5), 0.1)), 0, 0, 0.12 * Math.sin(t * 4), Math.max(0.01, qp)); faceCam(QM[0]); }
  }, O({ place: SIGNN, xf: true, focusOn: FARMER, half: 5 })); }

// ================================================================ [7] newspapers and TV shows everywhere
const t7 = { see: wt(7, 'see', 0.03), newspapers: wt(7, 'newspapers', 0.07), TV: wt(7, 'TV', 0.18), shows: wt(7, 'shows', 0.23), everywhere: wt(7, 'everywhere', 0.3), told: wt(7, 'told', 0.38), story: wt(7, 'story', 0.43),
  every: wt(7, 'every', 0.58), single: wt(7, 'single', 0.62), one: wt(7, 'one', 0.69), said: wt(7, 'said', 0.72), name: wt(7, 'name', 0.86), free: wt(7, 'free', 0.93) }, T8 = TB(8);
// B7a the kiosk: the seller snaps the paper open to the lens
{ const a = T7 - 0.02, b = t7.shows - 0.02, SP = W3(SW, SM.seller), SY = 0.18, L = [SM.seller.x, 1.42, SM.seller.z];
  shot(a, ENV('street79', 'day'), camT(a, (t) => arcC(SW, t, a, b, L, [L[0] - 0.2, 1.5, L[2] + 2.35], -0.16, 0.14, { fov: 40 }), 'ms'), (u, t) => {
    STR.userData.set({ t, car: lerp(26, -30, clamp((t - a) / 3.2)) });
    const up = smooth(t7.newspapers - 0.2, t7.newspapers + 0.08, t), shake = 0.012 * Math.sin(t * 20) * smooth(t7.TV - 0.1, t7.TV + 0.1, t);
    const C = side(SP, SY, 0, 0, lerp(1.0, 1.2, up) + shake, lerp(0.3, 0.4, up));
    showAt(PAPER, C, lerp(-0.75, -0.06, up), SY, 0, lerp(0.86, 1, up));
    const gl = PAPER.localToWorld(PAPER.userData.grip[0].clone()), gr = PAPER.localToWorld(PAPER.userData.grip[1].clone());   // grip[0] is the paper's -x edge: the seller's own right ('l') for a person facing +z
    pose(SELLER, SP, SY, 'idle', [[0, 'happy'], [t7.newspapers, 'grin'], [t7.TV, 'laugh']], t, { look3d: 0.9, grip: 0.9, hl: loc(SP, SY, gl), hr: loc(SP, SY, gr) });
  }, O({ place: 'b_street', xf: true, focusOn: SELLER })); }
// the studio, shared by B7b and B7c
const AP = W3(NW, NM.anchor), AY = 0, DYN = NM.deskY;
const newsSet = (t) => NEWS.userData.set({ t, tick: t, wall: t < t7.every - 0.05 ? 0.25 : 0.25 + 0.75 * smooth(t7.every - 0.05, t7.one + 0.25, t), n: t < t7.shows ? 0 : Math.floor(2400 * Math.pow(clamp((t - t7.shows) / (t7.free - t7.shows)), 1.6) + (t > t7.free ? 180 * (t - t7.free) * 10 : 0)),
  glow: smooth(t7.free - 0.03, t7.free + 0.05, t) * (1 - smooth(t7.free + 0.25, t7.free + 0.6, t)) });
const anchorAt = (t, o = {}) => { const wide = o.wide ?? 0, pt = o.point ?? 0;
  const deskL = side(AP, AY, 1, 0.24, DYN + 0.03, 0.36).add(V(0, 0.01 * Math.sin(t * 2.6), 0)), deskR = side(AP, AY, -1, 0.24, DYN + 0.03, 0.36);
  const wL = side(AP, AY, 1, 0.5, 1.28 + 0.03 * Math.sin(t * 5), 0.3), wR = side(AP, AY, -1, 0.5, 1.28 + 0.03 * Math.sin(t * 5 + 1), 0.3), up = side(AP, AY, -1, 0.3, 1.56 + 0.025 * Math.sin(t * 6), 0.2);
  const hl = deskL.clone().lerp(wL, wide), hr = deskR.clone().lerp(wR, wide).lerp(up, pt);
  pose(ANCHOR, AP, AY, 'idle', o.ex || [[0, 'happy']], t, { look3d: o.look ?? 0.9, grip: 0.3 + 0.5 * pt, hl: loc(AP, AY, hl), hr: loc(AP, AY, hr) }); };
// B7b the anchor, the town on the monitors behind her; arms wide on 'everywhere'
{ const a = t7.shows - 0.02, b = t7.every - 0.02;
  shot(a, ENV('news79', 'stage'), camT(a, (t) => arcC(NW, t, a, b, [0, 1.52, -1.7], [0.3, 1.58, 0.55], 0.2, 0.1, { fov: 40 }), 'ms'), (u, t) => {
    newsSet(t); const wide = smooth(t7.everywhere - 0.15, t7.everywhere + 0.1, t) * (1 - smooth(t7.story - 0.1, t7.story + 0.3, t));
    anchorAt(t, { wide, ex: [[0, 'happy'], [t7.shows, 'grin'], [t7.everywhere, 'surprised'], [t7.told + 0.05, 'happy'], [t7.story, 'grin']] });
  }, O({ place: 'b_news', xf: true, focusOn: ANCHOR })); }
// B7c crane back and up: every monitor switches on, the counter races; she points up at it
{ const a = t7.every - 0.02, b = T8 - 0.02;
  shot(a, ENV('news79', 'stage'), camT(a, (t) => { const k = smooth(a - 0.1, b + 0.25, t); return { p: NW(lerp(0.3, 0.45, k), lerp(1.6, 1.88, k), lerp(0.55, 3.5, k)), l: NW(0, lerp(1.55, 1.78, k), lerp(-1.7, -3.0, k)), fov: lerp(40, 48, k) }; }, 'wide'), (u, t) => {
    newsSet(t); const pt = smooth(t7.said - 0.45, t7.said + 0.2, t) * (1 - smooth(t7.free - 0.45, t7.free + 0.05, t)), wd = smooth(t7.free - 0.3, t7.free + 0.1, t);
    anchorAt(t, { point: pt, wide: wd, ex: [[0, 'grin'], [t7.single, 'surprised'], [t7.said, 'laugh'], [t7.free, 'grin']], look: 0.9 });
  }, O({ place: 'b_news', focusOn: ANCHOR, dofSeq: [[a, 'ms'], [t7.one, 'wide']], live: 0 }));
  fx(t7.free + 0.02, 'sparkle', () => W3(NW, NM.counter).add(V(0.9, 0, 0.1)), 0.9); }

// ================================================================ [8] your shop's name on his forehead
const t8 = { like: wt(8, 'like', 0.03), paying: wt(8, 'paying', 0.07), friend: wt(8, 'friend', 0.19), wear: wt(8, 'wear', 0.26), shops: wt(8, "shop's", 0.34), name: wt(8, 'name', 0.41), forehead: wt(8, 'forehead', 0.5),
  then: wt(8, 'then', 0.63), waiting: wt(8, 'waiting', 0.67), everyone: wt(8, 'everyone', 0.78), ask: wt(8, 'ask', 0.88), why: wt(8, 'why', 0.93) }, T9 = TB(9);
// B8a outside TOM'S SHOES: the owner pays his friend; snap in on the painted forehead
{ const a = T8 - 0.02, b = t8.then - 0.02, OP = SW(-0.42, 0, SM.shopZ + 2.2), OY = 0.75, FP = SW(0.36, 0, SM.shopZ + 1.6), FYw = -0.3;
  const M = OP.clone().lerp(FP, 0.5).add(V(0.02, 1.12, 0.12)), GIVE = t8.paying + 0.2, TAKE = GIVE + 0.18;
  const c0 = (t) => arcC(SW, t, a, b, [-0.02, 1.45, SM.shopZ + 1.9], [0.12, 1.5, SM.shopZ + 4.95], -0.18, 0.06, { fov: 44 }), c1 = (t) => ({ p: FP.clone().add(V(-0.28, 1.66, 1.35)), l: FP.clone().add(V(0.0, 1.68, 0)), fov: 34 });
  shot(a, ENV('street79', 'day'), camT(a, (t) => mixCam(c0(t), c1(t), smooth(t8.forehead - 0.32, t8.forehead + 0.04, t)), 'ms'), (u, t) => {
    STR.userData.set({ t, car: null });
    // a passer-by strolls along the shop windows behind them (the same street as B8b)
    { const A_ = SW(-3.2, 0, SM.shopZ + 0.85), B_ = SW(3.6, 0, SM.shopZ + 0.95), d0 = a - 1.2, d1 = d0 + A_.distanceTo(B_) / 1.3; walkLin(ASK[1], A_, B_, (t - d0) / (d1 - d0), yawTo(A_, B_), [[0, 'happy']], t, { vel: 1.3, dur: d1 - d0, k2cam: 0.1, look3d: 0.2 }); }
    const give = smooth(t8.paying - 0.3, GIVE, t) * (1 - smooth(TAKE + 0.05, TAKE + 0.45, t)), thumb = smooth(t8.forehead - 0.35, t8.forehead - 0.05, t);
    const oRest = side(OP, OY, -1, 0.24, 0.98 + 0.015 * Math.sin(t * 2.1), 0.14), oThumb = side(OP, OY, -1, 0.3, 1.38 + 0.04 * Math.sin(t * 9), 0.32);
    const oArm = smooth(a, a + 0.35, t) * (1 - smooth(t8.paying - 0.35, t8.paying - 0.1, t)), oWave = side(OP, OY, 1, 0.36, 1.35 + 0.05 * Math.sin(t * 11), 0.28);   // hails his friend first
    pose(OWNER, OP, OY + 0.25 * (1 - smooth(a, t8.paying, t)), 'idle', [[0, 'happy'], [t8.paying, 'smug'], [t8.wear, 'grin'], [t8.forehead, 'laugh']], t, { look3d: lerp(0.25, 0.75, smooth(t8.wear, t8.name, t)), grip: 0.85,
      hr: loc(OP, OY, oRest.clone().lerp(M, give).lerp(oThumb, thumb)), hl: loc(OP, OY, side(OP, OY, 1, 0.24, 0.98, 0.12).lerp(oWave, oArm)) });
    const take = smooth(GIVE - 0.2, TAKE, t), look = smooth(TAKE + 0.05, TAKE + 0.35, t) * (1 - smooth(TAKE + 0.75, TAKE + 1.0, t)), pocket = smooth(TAKE + 0.8, TAKE + 1.1, t), down = smooth(TAKE + 1.2, TAKE + 1.5, t);
    const fRest = side(FP, FYw, 1, 0.24, 0.98 + 0.015 * Math.sin(t * 2.4), 0.12), fEye = side(FP, FYw, 1, 0.16, 1.52 + 0.02 * Math.sin(t * 7), 0.34), fChest = side(FP, FYw, 1, 0.12, 1.28, 0.2);
    const flourish = smooth(t8.shops - 0.3, t8.shops, t) * (1 - smooth(t8.forehead - 0.35, t8.forehead - 0.15, t)), tap = smooth(t8.forehead - 0.3, t8.forehead - 0.05, t), tapY = 0.015 * Math.max(0, Math.sin((t - t8.forehead) * 24)) * (t > t8.forehead ? 1 : 0);
    const tada = smooth(t8.forehead + 0.22, t8.forehead + 0.5, t), fTada = side(FP, FYw, -1, 0.5, 1.45 + 0.04 * Math.sin(t * 9), 0.3);
    FRIEND.hrot = [0.13 * Math.sin((t - t8.forehead) * 2 * PI * 2.2) * smooth(t8.forehead + 0.1, t8.forehead + 0.3, t), 0, 0];
    const fTemple = side(FP, FYw, -1, 0.14, 1.78 + tapY, 0.06), fRestR = side(FP, FYw, -1, 0.24, 0.98 + 0.015 * Math.sin(t * 2.0 + 1), 0.12), fShow = side(FP, FYw, -1, 0.42, 1.55 + 0.05 * Math.sin(t * 8), 0.3);   // presents his forehead, then taps it
    const Yf = FYw + 0.5 * (1 - smooth(a, t8.paying - 0.1, t));   // he turns from the window to his friend
    pose(FRIEND, FP, Yf, 'idle', [[0, 'happy'], [t8.paying, 'surprised'], [TAKE, 'grin'], [TAKE + 0.3, 'laugh'], [t8.shops, 'smug'], [t8.forehead, 'laugh']], t, { look3d: lerp(0.5, 0.95, smooth(t8.wear, t8.name, t)), grip: 0.85,
      hl: loc(FP, Yf, fRest.clone().lerp(M, take).lerp(fEye, look).lerp(fChest, pocket).lerp(fRest, down)), hr: loc(FP, Yf, fRestR.clone().lerp(fShow, flourish).lerp(fTemple, tap).lerp(fTada, tada)) });
  }, O({ place: 'b_street', xf: true, focusOn: FRIEND, dofSeq: [[a, 'ms'], [t8.forehead - 0.1, 'cu']], post: (t) => { const hand = t < TAKE ? OWNER.handWorld('r') : FRIEND.handWorld('l'); if (t > TAKE + 1.1) { NOTE.visible = false; return; }
    const d = cam.position.clone().sub(hand); showAt(NOTE, hand.clone().add(V(0, 0.02, 0)), -0.2, Math.atan2(d.x, d.z), 0.5); } }));
  fx(TAKE + 0.02, 'sparkle', () => M.clone().add(V(0, 0.06, 0.05)), 0.6); }
// B8b he strolls down the sidewalk at us; the passers-by turn and stare, "?" on 'ask'
{ const a = t8.then - 0.02, b = T9 - 0.02, WA = SW(7.4, 0, 0.55), WB = SW(0.9, 0, 0.75), W0 = t8.then - 0.55, W1 = W0 + 5.0, RY = yawTo(WA, WB);
  const SPOT = [[SW(5.3, 0, -0.35), PI - 0.2], [SW(6.8, 0, 1.5), 0.9], [SW(4.0, 0, 1.55), 2.6]], EXA = [['sceptical', 'surprised'], ['surprised', 'sceptical'], ['surprised', 'laugh']];
  shot(a, ENV('street79', 'day'), camT(a, (t) => { const k = smooth(a, b, t); return { p: SW(lerp(0.25, 0.55, k), lerp(1.42, 1.5, k), lerp(0.85, 0.6, k)), l: SW(lerp(5.6, 4.3, k), lerp(1.45, 1.5, k), lerp(0.55, 0.62, k)), fov: 36 }; }, 'ms'), (u, t) => {
    const f = (t - W0) / (W1 - W0), here = WA.clone().lerp(WB, clamp(f));
    walkLin(FRIEND, WA, WB, f, RY, [[0, 'smug'], [t8.everyone, 'grin'], [t8.why, 'laugh']], t, { vel: WA.distanceTo(WB) / (W1 - W0), dur: W1 - W0, k2cam: 0.9, look3d: 0.9 });
    SPOT.forEach(([P, Y0], i) => { const T0 = i === 0 ? t8.then + 0.05 : t8.everyone - 0.1 + i * 0.11, k = smooth(T0, T0 + 0.35, t), Y = Y0 + k * Math.atan2(Math.sin(yawTo(P, here) - Y0), Math.cos(yawTo(P, here) - Y0)) * 0.85, ask = smooth(t8.ask - 0.1 + i * 0.07, t8.ask + 0.15 + i * 0.07, t);
      const hr = side(P, Y, -1, 0.24, 0.98 + 0.015 * Math.sin(t * 2 + i), 0.12).lerp(side(P, Y, -1, 0.34, 1.32 + 0.03 * Math.sin(t * 7 + i), 0.34), ask), hl = side(P, Y, 1, 0.24, 0.98 + 0.015 * Math.sin(t * 2.2 + i), 0.12);
      pose(ASK[i], P, Y, 'idle', [[0, 'neutral'], [T0 + 0.1, EXA[i][0]], [t8.ask + i * 0.07, EXA[i][1]]], t, { look3d: 0.3 + 0.5 * k, grip: 0.3, hl: loc(P, Y, hl), hr: loc(P, Y, hr) });
      const q = pop(t8.ask + 0.02 + i * 0.07, t), Q = QM[i + 1]; Q.visible = q > 0.01; if (Q.visible) { showAt(Q, P.clone().add(V(0, 2.08 + 0.03 * Math.sin(t * 5 + i), 0)), 0, 0, 0.12 * Math.sin(t * 4 + i), Math.max(0.01, q) * 0.8); faceCam(Q); } });
  }, O({ place: 'b_street', focusOn: FRIEND })); }

// ================================================================ [9] six months later: sold; and the name never changed
const t9 = { Six: wt(9, 'Six', 0.01), later: wt(9, 'later', 0.08), much: wt(9, 'much', 0.15), bigger: wt(9, 'bigger', 0.18), company: wt(9, 'company', 0.22), bought: wt(9, 'bought', 0.27), over: wt(9, 'over', 0.44), three: wt(9, 'three', 0.47),
  million: wt(9, 'million', 0.54), dollars: wt(9, 'dollars', 0.58), And: wt(9, 'And', 0.68), never: wt(9, 'never', 0.79), legally: wt(9, 'legally', 0.83), changed: wt(9, 'changed', 0.89), all: wt(9, 'all', 0.98) }, T10 = TB(10);
CHIPS.push([t9.Six - 0.02, t9.bought - 0.1, 'SIX MONTHS <b>LATER</b>']);
const towerSet = (t) => TOW.userData.set({ t, cradle: 0.35 + 0.08 * (t - T9) });
// B9a crane up the glass tower from the plaza
{ const a = T9 - 0.02, b = t9.bought - 0.02, D = TM.door, PATHS = [[TW(-5.5, 0, 23.5), TW(2.5, 0, 21.5), 0.3], [TW(3.5, 0, 17.0), TW(-4.5, 0, 18.8), 0.35]];
  shot(a, ENV('tower79', 'dusk'), camT(a, (t) => { const k = smooth(a - 0.2, t9.company + 0.2, t); return { p: TW(lerp(-3.2, -5.5, k), lerp(1.25, 1.1, k), lerp(27.5, 31, k)), l: TW(lerp(-0.6, 0, k), lerp(1.6, 118, Math.pow(k, 1.3)), lerp(18, D.z, Math.pow(k, 0.5))), fov: lerp(44, 50, k) }; }, 'wide'), (u, t) => {
    towerSet(t);
    PATHS.forEach(([A_, B_, f0], i) => { const dur = A_.distanceTo(B_) / 1.35, d0 = a - f0 * dur, d1 = d0 + dur, f = (t - d0) / (d1 - d0); walkLin(WALK[i], A_, B_, f, yawTo(A_, B_), [[0, i ? 'happy' : 'focus']], t, { vel: 1.35, dur: d1 - d0, k2cam: 0.2, look3d: 0.3 }); });
  }, O({ place: 'b_tower', xf: true, focusOn: WALK[0], dofType: 'wide', live: 0, half: 30 })); }
// B9b the exec and the giant cheque: the amount rolls up, SOLD slams on
{ const a = t9.bought - 0.02, b = t9.And - 0.04, EP = W3(TW, TM.exec), SOLD = t9.dollars + 0.02;
  const BEH = [[TW(-4.5, 0, TM.exec.z - 3.2), TW(4.5, 0, TM.exec.z - 4.0)], [TW(3.8, 0, TM.exec.z - 5.0), TW(-4.2, 0, TM.exec.z - 4.6)]];   // the plaza walkers cross behind him
  shot(a, ENV('tower79', 'dusk'), camT(a, (t) => { const c = arcC(TW, t, a, b, [TM.exec.x, 1.38, TM.exec.z], [TM.exec.x + 0.18, 1.08, TM.exec.z + 2.85], -0.26, 0.14, { fov: 46, dl: [0, 0.05, 0] }); c.fov -= 6 * ease(SOLD - 0.06, SOLD + 0.1, t); return c; }, 'ms'), (u, t) => {
    towerSet(t); const lift = smooth(a, t9.bought + 0.35, t), pump = smooth(t9.over - 0.1, t9.over + 0.1, t) * (1 - smooth(SOLD - 0.12, SOLD - 0.02, t)), after = smooth(SOLD + 0.05, SOLD + 0.35, t);
    const EY = 0.22 * Math.sin((t - a) * 2 * PI * 0.7) * (1 - after) + 0.12 * after * Math.sin((t - SOLD) * 2 * PI * 1.2);   // he swings the cheque round to show it off
    const C = side(EP, EY, 0, 0, lerp(0.9, 1.06, lift) + 0.07 * pump * Math.sin((t - t9.over) * 2 * PI * 2.2) + 0.08 * after * Math.max(0, Math.sin((t - SOLD) * 2 * PI * 1.4)), lerp(0.24, 0.33, lift));
    showAt(CHEQUE, C, lerp(-0.35, -0.05, lift), EY, 0.08 * after * Math.sin((t - SOLD) * 2 * PI * 1.4));
    CHEQUE.userData.set({ n: smooth(t9.over - 0.05, t9.million + 0.15, t), sold: clamp((t - SOLD + 0.06) / 0.12) });
    const gl = CHEQUE.localToWorld(CHEQUE.userData.grip[0].clone()), gr = CHEQUE.localToWorld(CHEQUE.userData.grip[1].clone());
    pose(EXEC, EP, EY, 'idle', [[0, 'smug'], [t9.bought, 'grin'], [t9.three, 'surprised'], [SOLD, 'laugh']], t, { look3d: 0.95, grip: 0.9, hl: loc(EP, EY, gl), hr: loc(EP, EY, gr) });
    BEH.forEach(([A_, B_], i) => { const dur = A_.distanceTo(B_) / 1.3, d0 = a - (0.15 + 0.3 * i) * dur, f = (t - d0) / dur; walkLin(WALK[i], A_, B_, f, yawTo(A_, B_), [[0, 'happy']], t, { vel: 1.3, dur, k2cam: 0.1, look3d: 0.2 }); });
  }, O({ place: 'b_tower', focusOn: EXEC, kicks: [[SOLD, 0.5]] }));
  fx(SOLD + 0.02, 'impact', () => side(EP, 0, -1, 0.5, 1.42, 0.4), 0.45); }
// B9c the county records room: the page turns, HALFWAY ringed on the map, tapped in the book
{ const a = t9.And - 0.04, b = T10 - 0.02, CP = W3(RW, RM.clerk), CY = 0, BK = W3(RW, RM.book), LN = W3(RW, RM.line), TURN0 = a + 0.08, TURN1 = a + 0.62;
  const pageAt = (t) => smooth(TURN0, TURN1, t), edge = (t) => { const ang = PI * ease(0, 1, pageAt(t)); return BK.clone().add(V(0.3 * Math.cos(ang), 0.064 + 0.3 * Math.sin(ang), -0.08)); };
  shot(a, ENV('records79', 'room'), camT(a, (t) => arcC(RW, t, a, b + 0.2, [0.35, 1.28, -1.6], [-0.2, 1.2, 1.0], 0.2, 0.1, { fov: 48, dl: [-0.2, -0.05, 0] }), 'ms'), (u, t) => {
    REC.userData.set({ t, page: pageAt(t), circle: smooth(t9.never - 0.05, t9.never + 0.45, t), glow: smooth(t9.legally - 0.1, t9.legally + 0.1, t) * (0.6 + 0.4 * Math.sin((t - t9.legally) * 9)) });
    const turning = smooth(TURN0 - 0.25, TURN0, t) * (1 - smooth(TURN1, TURN1 + 0.3, t)), rest = side(CP, CY, -1, 0.22, DYN + 0.03, 0.34).add(V(0, 0.01 * Math.sin(t * 2), 0));
    const pt = smooth(t9.legally + 0.25, t9.changed - 0.05, t), mapPt = side(CP, CY, -1, 0.36, 1.5 + 0.03 * Math.sin(t * 7), 0.14);   // then she points up over her shoulder at the map
    const spread = smooth(t9.all - 0.15, t9.all + 0.2, t), sL = side(CP, CY, 1, 0.46, 1.25 + 0.04 * Math.sin(t * 8), 0.3), sR = side(CP, CY, -1, 0.46, 1.25 + 0.04 * Math.sin(t * 8 + 1), 0.3);   // then: "told you", both hands out
    const hr = rest.clone().lerp(mapPt, pt).lerp(sR, spread);   // the page turns toward her right (-x): her right hand ('l') turns it
    const tap = smooth(t9.never - 0.1, t9.legally - 0.05, t) * (1 - smooth(t9.changed + 0.1, t9.changed + 0.45, t)), tY = 0.02 * Math.max(0, Math.sin((t - t9.legally) * 18)) * (t > t9.legally ? 1 : 0) * (1 - smooth(t9.changed + 0.2, t9.changed + 0.5, t));
    const hl = side(CP, CY, 1, 0.24, RM.deskY + 0.03, 0.32).lerp(edge(t), turning).lerp(LN.clone().add(V(0, 0.025 + tY, 0)), tap).lerp(sL, spread);
    CLERK.hrot = [0, 0, 0]; CLERK.hrot[1] = 0.32 * Math.sin((t - t9.changed) * 2 * PI * 1.7) * smooth(t9.changed - 0.05, t9.changed + 0.15, t) * (1 - smooth(t9.all + 0.1, t9.all + 0.35, t));
    pose(CLERK, CP, CY, 'idle', [[0, 'focus'], [t9.never, 'sceptical'], [t9.legally, 'smug'], [t9.changed + 0.1, 'happy']], t, { look3d: lerp(0.35, 0.9, smooth(t9.never - 0.2, t9.never + 0.1, t)), grip: 0.5, hl: loc(CP, CY, hl), hr: loc(CP, CY, hr), k2cam: 0.6 });
  }, O({ place: 'b_records', xf: true, focusOn: CLERK }));
  fx(t9.never + 0.5, 'sparkle', () => W3(RW, RM.map).add(V(0.22, 0.1, 0.05)), 0.6); }

// ================================================================ [10] would you rename your town?
const t10 = { Would: wt(10, 'Would', 0.0), rename: wt(10, 'rename', 0.2), town: wt(10, 'town', 0.45), website: wt(10, 'website', 0.75) };
CHIPS.push([t10.Would - 0.02, DUR + 1, 'WOULD YOU <b>RENAME</b> YOURS?']);
// A's painter on his step-ladder at the old sign (fully HALF.COM now): brush raised by his shoulder, a little flourish, a shrug, a grin to us
{ const a = T10 - 0.02, b = DUR;
  if (AZ) { const H = AZ.helpers, SIGN = AZ.props.SIGN, LADY = -0.62, M0 = GM.sign;
    shot(a, ENV_SIGN, camT(a, (t) => arcC(GW, t, a, b + 0.3, [M0.x + 0.55, 2.36, M0.z + 0.3], [M0.x + 0.3, 2.28, M0.z + 3.15], -0.16, 0.1, { fov: 46 }), 'ms'), (u, t) => {
      SIGN.userData.set({ cover: 1, com: 1 });
      const lad = GW(M0.x + 0.98, 0, M0.z + 0.44), yaw = LADY + 0.32 + 0.12 * Math.sin((t - a) * 2 * PI * 0.8), P = lad.clone().add(V(0, AZ.props.LADDER.userData.top, 0)), fl = 1 - smooth(t10.town, t10.town + 0.3, t), sh = smooth(t10.town - 0.1, t10.town + 0.25, t);
      const brushAt = P.clone().add(V(0, 1.52 + 0.09 * fl * Math.sin((t - a) * 2 * PI * 1.6) + 0.1 * sh, 0)).addScaledVector(H.rightOf(yaw), 0.3 + 0.15 * fl * Math.sin((t - a) * 2 * PI * 1.2) + 0.12 * sh).addScaledVector(H.fwdOf(yaw), 0.24);
      const potAt = P.clone().add(V(0, 0.92 + 0.3 * sh + 0.02 * Math.sin(t * 2.1), 0)).addScaledVector(H.rightOf(yaw), -0.26 - 0.18 * sh).addScaledVector(H.fwdOf(yaw), 0.1 + 0.12 * sh);   // the tin hand opens out: a shrug
      H.painterOnLadder(t, null, [[0, 'happy'], [t10.rename, 'grin'], [t10.town, 'smug'], [t10.website, 'laugh']], { yaw, look: 0.95, brushAt, potAt, spin: 0.3 * Math.sin(t * 3) });
    }, O({ place: SIGNN, xf: true, live: 0, focusOn: PAINTER, half: 4 }));
    fx(t10.rename + 0.05, 'sparkle', () => GW(M0.x + 0.3, 2.6, M0.z + 0.5), 0.5);
  } else { const PP = W3(GW, GM.painter || V(-1.9, 0, 0.0)), PY = 0.35, L = [PP.x - SIGNSET.position.x, 1.62, PP.z - SIGNSET.position.z];
    shot(a, ENV_SIGN, camT(a, (t) => arcC(GW, t, a, b + 0.3, L, [L[0] + 0.55, 1.5, L[2] + 2.3], -0.16, 0.1, { fov: 42 }), 'ms'), (u, t) => {
      const lift = smooth(a, a + 0.4, t), dab = 0.02 * Math.sin(t * 8), br = side(PP, PY, 1, 0.3, lerp(1.05, 1.5, lift) + dab, lerp(0.15, 0.32, lift)), sh = smooth(t10.town - 0.2, t10.town + 0.1, t);
      const hr = side(PP, PY, -1, 0.24, 0.98, 0.12).lerp(side(PP, PY, -1, 0.34, 1.2, 0.3), sh);
      pose(PAINTER, PP, PY, 'idle', [[0, 'happy'], [t10.rename, 'grin'], [t10.town, 'smug'], [t10.website, 'laugh']], t, { look3d: 0.95, grip: 0.9, hl: loc(PP, PY, br), hr: loc(PP, PY, hr) });
    }, O({ place: SIGNN, xf: true, live: 0, focusOn: PAINTER, post: (t) => { const h = PAINTER.handWorld('l'); showAt(BRUSH, h.clone(), 0.5, PY, 0.25); } })); }
}
PA.B = { HB, NEWS, STR, TOW, REC, cast: { ANCHOR, SELLER, OWNER, FRIEND, ASK, EXEC, CLERK, WALK } };
}
