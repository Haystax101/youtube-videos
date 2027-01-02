// Ep 088 "He Won A Bike Race By Standing Still": every shot (beats 0-7). A MADE-UP sprint final: invented riders (red skinsuit "the hero", blue
// skinsuit "the rival"), an invented starter and commentator, no real people, no logos.
// build(X) pushes the shots with X.shot() in time order. Every event is keyed to words (wt with fractional fallbacks); every pose, camera and prop
// value is a pure function of t; every act starts with reset(). Weight (weight.js): riders sit on their bikes (X.SEAT), their bodies pitch and settle
// on every stop and push-off (act / ring / spring); the starter's whistle and bell swing and the commentator's desk slap go through act().
// Cinematic bar (083/085): cameras 0.3-0.8 m above the boards, 2.3-3.3 m away, push in on the key moments; splinter dust only where a tyre bites on
// a hard push (impact.js 'scuff'), camera kicks on the lunges and the finish; warm roof light with real darks (exp 0.8); no floating specks.
// Set: standstill_velodrome.js arena() (obree1993.js velodrome re-lit). Track coords: straight A at x = -23, riders go +z; u = metres along the
// black line from the start of straight A, v = metres up the bank. Finish line at u = 32.35 (z = +6).
import * as SV from '../../prototypes/ricks-look/standstill_velodrome.js';
import * as OB from '../../prototypes/ricks-look/obree1993.js';
import { flatify } from '../../prototypes/ricks-look/flatcast.js';
import { E as EZ, track, ring, act, spring, carry } from '../../prototypes/ricks-look/weight.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); await document.fonts.load('900 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PI = Math.PI, NB = X.TL.beats.length;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const spk = (b, who, fb) => { for (const w of X.WORDS) if (w.bi === b && w.speaker === who) return w.s; return fb; };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ms') => { const f = (sec) => { const c = fn(t0 + sec); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const snapIn = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };
const vn = (x, y, z) => V(x, y, z).normalize();

// ---------------------------------------------------------------- light: a night session, warm roof lamps raking from the infield side (exp 0.8: real darks)
Object.assign(X.LOOK, {
  velo: { base: 'night', sky: ['#07080e', '#0c0e18', '#151826', '#1c2030'], fog: ['#1a1c28', 60, 260], exp: 0.95, dir: vn(0.55, 0.78, 0.3), sun: [3.6, 2.9, 2.1], amb: [[0.34, 0.33, 0.44], [0.22, 0.18, 0.16]], haze: 0,
    cast: { tint: [1.34, 1.24, 1.12], amb: '#b4a8c8', rim: '#ffd9a0', lit: [1.26, 1.1, 0.9], shade: [0.55, 0.5, 0.7], side: 0.2, form: 0.6 }, clouds: 'night', dust: 0, mist: '#2a2a38' } });
X.makeEnv();

// ---------------------------------------------------------------- set
const G = X.SETS.velo88 || X.addSet('velo88', SV.arena(THREE)); G.userData.cam = cam;
const GU = G.userData, GM = GU.marks, gw = (x, y, z) => wp(G, V(x, y, z));
// a world point on the track at (u, v), h metres off the boards along the surface normal (h > 0 up)
const tp = (u, v, h = 0) => { const q = SV.trackAt(u, v); return wp(G, V(q.p[0] + q.n[0] * h, q.p[1] + q.n[1] * h, q.p[2] + q.n[2] * h)); };
const CLOCK = GU.clock, BELL = GU.bell;

// ---------------------------------------------------------------- cast (flat sticky people, rich faces, full sleeves and legs)
const mk = (spec, name) => { const c = flatify(THREE, X.makeSticky(THREE, { bean: true, rich: X.RICH, ...spec }), { cam }); c.qaName = name; return X.addCast(c); };
const SU = (sp, leg) => ({ ...sp, steam: false, limbC: '#dccac8', handR: 1.9, sleeveR: 0.036, sleeveTo: 0.6, trousers: { c: leg } });
const RED = '#d8261c', BLUE = '#2457c8';
const HERO = mk(SU({ seed: 8801, hat: 'none', hair: '#2a1a12', hairStyle: 'side', brows: 'thick', browC: '#1e120c', stubble: true, wide: 0.98, costume: { base: RED, collar: '#f4f2ea', trim: '#f4f2ea', seed: 8801 }, sleeve: RED, legC: '#2a1418', shoe: '#f2f2ec' }, '#2a1418'), 'hero');
const RIV = mk(SU({ seed: 8802, hat: 'none', hair: '#e0b060', hairStyle: 'bowl', brows: 'thick', browC: '#a87a30', wide: 1.06, costume: { base: BLUE, collar: '#ffd23a', trim: '#ffd23a', seed: 8802 }, sleeve: BLUE, legC: '#141a30', shoe: '#f2f2ec' }, '#141a30'), 'rival');
const STA = mk(SU({ seed: 8803, hat: 'none', hair: '#8a8680', hairStyle: 'side', brows: 'bushy', browC: '#6a6660', glasses: true, wide: 1.1, costume: { base: '#f4f2ea', coat: '#2a3450', lapels: '#1c2440', neckerchief: '#c8302e', buttons: '#d8c07a', seed: 8803 }, sleeve: '#2a3450', legC: '#2a2e3a', shoe: '#1a1416' }, '#2a2e3a'), 'starter');
const COM = mk(SU({ seed: 8804, hat: 'none', hair: '#d8d4cc', hairStyle: 'side', brows: 'bushy', browC: '#b8b4ac', tache: true, tacheC: '#c8c4bc', wide: 1.0, costume: { base: '#f4f2ea', coat: '#6a2a3a', lapels: '#4a1c28', neckerchief: '#ffd23a', buttons: '#d8c07a', seed: 8804 }, sleeve: '#6a2a3a', legC: '#2a2230', shoe: '#1a1416' }, '#2a2230'), 'commentator');
const ALL = [HERO, RIV, STA, COM];
RIV.setTalk(X.talk('rival')); COM.setTalk(X.talk('commentator'));

// ---------------------------------------------------------------- props
const BH = X.addProp(SV.sprintBike(THREE, { col: '#f4f2ea', accent: RED })), BR = X.addProp(SV.sprintBike(THREE, { col: '#22242c', accent: BLUE }));
const WIND = X.addProp(OB.streamlines(THREE, { n: 9 }));
const WATCH = X.addProp((() => { const g = new THREE.Group(); g.name = 'stopwatch'; const m1 = new THREE.MeshStandardMaterial({ color: '#c8ccd4', roughness: 0.3, metalness: 0.7 }), m2 = new THREE.MeshStandardMaterial({ color: '#f8f6ee', roughness: 0.5 });
  const a = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 24), m1); a.rotation.x = PI / 2; g.add(a); const f = new THREE.Mesh(new THREE.CircleGeometry(0.038, 24), m2); f.position.z = 0.011; g.add(f);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8), m1); b.position.y = 0.055; g.add(b); g.traverse(q => { q.userData.noCheck = true; }); return g; })());
const MYPROPS = [BH, BR, WIND, WATCH];

// ---------------------------------------------------------------- helpers
const reset = () => { for (const c of ALL) { c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); } BELL.userData.ring(99, 0); };
const shot = (t0, env, camf, fn, o) => shot0(t0, env, camf, (u, t) => { reset(); return fn(u, t); }, o);
const S_ = (o = {}) => ({ place: 'velo88', noFit: true, noDutch: true, live: 0, dofType: 'ms', ...o });
const fc = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const stand = (c, p, t, ex, o = {}) => { c.place(cam, p, o.ry ?? fc(p, o.off ?? 0), o.pose || 'idle', E(ex), t, { k2cam: 0.7, ...o }); if (o.fwd) c.body.rotation.x += o.fwd; if (o.nod) c.head.rotation.x += o.nod; if (o.tilt) c.body.rotation.z += o.tilt; c.root.updateMatrixWorld(true); return c; };
// cranks level for a track stand, with a small rocking (never backwards past level by much)
const LEVEL = 9.1 / 4;
// a rider on a bike at (u, v): o = { dist, roll, stand, sway, mode, expr, look, wave, raise, raiseK, headYaw, drop }
const ride = (c, bike, t, u, v, o = {}) => { const q = SV.place(bike, G, u, v, { dist: o.dist ?? u, roll: o.roll || 0 });
  SV.sprintRide(c, bike, t, o.mode || 'tuck', { cam, expr: E(o.expr || 'focus'), stand: o.stand ?? 0, sway: o.sway ?? 0, look: o.look ?? 1, wave: o.wave, raise: o.raise, raiseK: o.raiseK, headYaw: o.headYaw, drop: o.drop, hands: o.hands });
  X.SEAT.set(c, bike); c.qaTouch = [bike]; return q; };   // legs pass the chainring and cranks beside the frame (a flat leg is a tube from the hip to the pedal)
// track-stand balance: a slow sway of bike and body, in opposite phase, plus a small crank rock
const balance = (t, ph = 0, amp = 1) => ({ roll: amp * (0.035 * Math.sin(t * 2.3 + ph) + 0.015 * Math.sin(t * 5.1 + ph * 2)), sway: -amp * 0.06 * Math.sin(t * 2.3 + ph + 0.4), dist: LEVEL + amp * 0.05 * Math.sin(t * 1.7 + ph) });
const crowdAt = (lv, md) => (typeof lv === 'function' ? lv : () => [lv, md]);

// ---------------------------------------------------------------- overlay graphics (2D canvas, anchored to world points)
const GFX = [];
const pr = (w) => { const v = w.clone().project(cam); return [(v.x * 0.5 + 0.5) * X.W, (-v.y * 0.5 + 0.5) * X.H, v.z]; };
const pill = (ctx, s, x, y, k, col = '#ffffff', fg = '#17121c') => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const sc = 0.5 + 0.5 * Math.min(1, k * 1.25) + 0.08 * Math.sin(Math.min(1, k) * PI); ctx.scale(sc, sc); ctx.font = '800 72px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const w = ctx.measureText(s).width + 80; ctx.fillStyle = col; ctx.strokeStyle = '#17121c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-w / 2, -56, w, 112, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.fillText(s, 0, 4); ctx.restore(); };
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); for (const g of GFX) if (t >= g.a && t < g.b) { const k = clamp((t - g.a) / 0.25) * clamp((g.b - t) / 0.15); g.draw(ctx, k, t); } }; }

// ================================================================ words
const T = {
  b0: TB(0), fastest0: wt(0, 'fastest', 0.2), in0: wt(0, 'in', 0.45), stopped0: wt(0, 'stopped', 0.8), dead0: wt(0, 'dead', 0.9),
  b1: TB(1), gold1: wt(1, 'gold', 0.25), rival1: wt(1, 'rival', 0.4), dead1: wt(1, 'dead', 0.6), waiting1: wt(1, 'waiting', 0.9),
  b2: TB(2), rules2: wt(2, 'rules', 0.05), thirty2: wt(2, 'thirty', 0.15), so2: wt(2, 'so', 0.3), out2: wt(2, 'out', 0.45), roll2: wt(2, 'roll', 0.6), front2: wt(2, 'front', 0.7),
  b3: TB(3), crawls3: wt(3, 'crawls', 0.05), begging3: wt(3, 'begging', 0.2), but3: wt(3, 'but', 0.4), follows3: wt(3, 'follows', 0.5), grinning3: wt(3, 'grinning', 0.55), slowest3: wt(3, 'slowest', 0.7),
  b4: TB(4), one4: wt(4, 'one', 0.05), stops4: wt(4, 'stops', 0.18), this4: wt(4, 'this', 0.35), wobbles4: wt(4, 'wobbles', 0.5), pedal4: wt(4, 'pedal', 0.65), past4: wt(4, 'past', 0.7),
  b5: TB(5), front5: wt(5, 'front', 0.15), shove5: wt(5, 'shove', 0.25), and5: wt(5, 'and', 0.5), behind5: wt(5, 'behind', 0.55), wake5: wt(5, 'wake', 0.7), less5: wt(5, 'less', 0.85),
  b6: TB(6), bend6: wt(6, 'bend', 0.2), swings6: wt(6, 'swings', 0.3), slingshots6: wt(6, 'slingshots', 0.45), wins6: wt(6, 'wins', 0.7), half6: wt(6, 'half', 0.8), wheel6: wt(6, 'wheel', 0.9),
  b7: TB(7), Genius7: wt(7, 'Genius', 0.05), boring7: wt(7, 'boring', 0.5) };
T.riv2 = spk(2, 'rival', wt(2, 'Off', 0.75)); T.com3 = spk(3, 'commentator', wt(3, 'This', 0.6)); T.riv4 = spk(4, 'rival', wt(4, 'Oh', 0.8));
X.P088 = { T, THUMB: null };

// ---------------------------------------------------------------- the standstill clocks and the laps (board + chip)
const SS1 = [0.38, T.out2], SS2 = [T.stops4 + 0.25, T.stops4 + 0.25 + (T.out2 - 0.38)];
const secAt = (t, [a, b]) => 30 * (1 - clamp((t - a) / (b - a)));
const board = (t) => { if (t < SS1[0]) return { sec: 30, laps: 3, state: 'run' }; if (t < SS1[1]) return { sec: secAt(t, SS1), laps: 3, state: 'run' };
  if (t < T.roll2 + 0.3) return { sec: 0, laps: 3, state: Math.floor((t - SS1[1]) * 4) % 2 ? 'zero' : 'off' }; if (t < T.b4) return { sec: 30, laps: 2, state: 'off' };
  if (t < SS2[0]) return { sec: 30, laps: 1, state: 'off' }; if (t < T.pedal4) return { sec: secAt(t, SS2), laps: 1, state: 'run' }; return { sec: 0, laps: 1, state: 'off' }; };
{ const prev = X.chipFn; X.chipFn = (t) => {
    if (t > T.b2 + 0.02 && t < T.riv2 - 0.15) { const b = board(t), s = b.state === 'run' ? `0:${String(Math.ceil(b.sec)).padStart(2, '0')}` : '0:00'; return [`STANDSTILL: *${s}*`, clamp((t - T.b2) / 0.15) * clamp((T.riv2 - 0.15 - t) / 0.2)]; }
    if (t > T.b3 + 0.02 && t < T.b3 + 1.9) return ['LAPS LEFT: *2*', clamp((t - T.b3) / 0.15) * clamp((T.b3 + 1.9 - t) / 0.2)];
    if (t > T.b4 + 0.02 && t < T.stops4 - 0.05) return ['LAPS LEFT: *1*', clamp((t - T.b4) / 0.15) * clamp((T.stops4 - 0.05 - t) / 0.15)];
    if (t > T.stops4 && t < T.pedal4) { const b = board(t); return [`LAST STANDSTILL: *0:${String(Math.ceil(b.sec)).padStart(2, '0')}*`, clamp((t - T.stops4) / 0.15) * clamp((T.pedal4 - t) / 0.15)]; }
    if (t > T.wins6 && t < T.b7) return ['*GOLD*', clamp((t - T.wins6) / 0.15) * clamp((T.b7 - t) / 0.15)];
    if (t > T.b1 && t < T.b1 + 1.6) return ['FINAL: *GOLD*', clamp((t - T.b1) / 0.15) * clamp((T.b1 + 1.6 - t) / 0.2)];
    return ['', 0]; }; }
X.afterAct = [...(X.afterAct || []), (t) => { CLOCK.userData.set(board(t)); }];

// ================================================================ STAGE (where everyone is, as functions of time)
// Standstill 1 on straight A, up the bank: the hero at u 20, the rival a bike-and-a-half behind. The hero rolls to a stop by 0.38 s.
const U1 = 20, V1 = 3.4, UR1 = 18.1, VR1 = 3.7;
const uH1 = track([[0, U1 - 1.5], [0.38, U1, EZ.out]]), uR1 = track([[0, UR1 - 2.2], [0.75, UR1, EZ.out]]);
// the push-off when the clock runs out: slow, heavy, the hero first and the rival tucked behind
const go1 = (t, u0, t0, d = 0) => u0 + (t < t0 ? 0 : 0.5 * 0.9 * Math.min(t - t0, 2.2) ** 2 + (t - t0 > 2.2 ? 2.0 * (t - t0 - 2.2) : 0)) + d;

// ================================================================ BEAT 0 "He's one of the fastest cyclists in the world, and he's just stopped dead."
// A0a (0 - 'in'): FRAME 1: low on the boards ahead of him: the hero in red rolls in and stops dead in the first half second; his body pitches over the
// bars with the stop, then settles into a track stand, out of the saddle, cranks level, swaying to balance. The camera pushes in.
{ const t0 = 0, t1 = T.in0 - 0.07, stopT = 0.38;
  shot(t0, 'velo', raw(t0, (t) => { const u = uH1(t), k = ease(0.1, 1.4, t); return snapIn({ p: tp(u + lerp(3.0, 2.5, k), V1 - lerp(1.5, 1.25, k), lerp(0.75, 0.8, k)), l: tp(u + 0.3, V1, 1.45), fov: 46 }, t, 0.42, 4, 0.16); }, 'ms'),
    (u, t) => { const b = balance(t, 0, ease(stopT, stopT + 0.6, t)), pitch = 0.22 * ring(t, stopT - 0.05, 1.4, 0.32) + 0.12 * (1 - ease(0, stopT, t));
      ride(HERO, BH, t, uH1(t), V1, { ...b, dist: t < stopT ? lerp(LEVEL - 1.5, LEVEL, EZ.out(t / stopT)) : b.dist, stand: ease(0.15, 0.5, t), sway: b.sway, expr: [[-99, 'focus'], [0.5, 'scheme'], [1.1, 'smug']], look: lerp(0.4, 1, ease(0.3, 0.8, t)) });
      HERO.body.rotation.x += pitch; },
    S_({ focusOn: HERO, crowd2: crowdAt(0.5, 'shock'), kicks: [[stopT, 2.5]] }));
  X.im('scuff', stopT - 0.08, () => tp(U1 + 0.45, V1, 0.02), { dir: V(0, 0.3, 1), size: 0.55 }); }
// A0b ('in' - beat 1): THUMBNAIL SHOT. Close on his face over the bars, balanced dead still; on 'stopped' he slides his eyes back over his shoulder
const THUMB = T.in0 + 0.42; X.P088.THUMB = THUMB;
{ const t0 = T.in0 - 0.07, t1 = T.b1;
  shot(t0, 'velo', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: tp(U1 + 2.8 - 0.2 * k, V1 - 1.15, 1.4 + 0.05 * k), l: tp(U1 + 0.75, V1 - 0.1, 1.7), fov: 42 }; }, 'cu'),
    (u, t) => { const held = t > THUMB - 0.25 && t < THUMB + 0.3, tt = held ? THUMB - 0.2 : t, b = balance(tt, 0);
      ride(HERO, BH, tt, U1, V1, { ...b, stand: 1, expr: [[-99, 'smug'], [T.stopped0 - 0.1, 'scheme']], headYaw: t > THUMB + 0.3 ? 0.9 * ease(T.stopped0 - 0.15, T.stopped0 + 0.25, t) : 0, look: 1 });
      ride(RIV, BR, tt, UR1, VR1, { ...balance(tt, 2), stand: 1, expr: 'grin', look: 0.6 }); },
    S_({ focusOn: HERO, crowd2: crowdAt(0.3, 'shock'), dofType: 'cu' })); }

// ================================================================ BEAT 1 "It's the final for gold, and his rival has stopped dead right behind him, waiting."
// B1a (beat 1 - 'rival'): low from the infield edge: the two of them frozen on the banking, the hero in front, the stands packed behind; the crowd murmurs
{ const t0 = T.b1, t1 = T.rival1 - 0.06;
  shot(t0, 'velo', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: tp(U1 + 3.4 - 0.5 * k, -0.6, 0.75 + 0.05 * k), l: tp(U1 - 0.9, V1 + 0.1, 1.45), fov: 44 }; }, 'ms'),
    (u, t) => { ride(HERO, BH, t, U1, V1, { ...balance(t, 0), stand: 1, expr: [[-99, 'scheme'], [T.gold1, 'focus']], headYaw: 0.5 * Math.sin(t * 1.3), look: 0.7 });
      ride(RIV, BR, t, UR1, VR1, { ...balance(t, 2), stand: 1, expr: 'grin', look: 0.8 }); },
    S_({ focusOn: HERO, crowd2: crowdAt(0.6, 'shock'), xf: false })); }
// B1b ('rival' - beat 2): close on the rival behind: rocking on his pedals, grinning, drumming his fingers on the bars ('waiting')
{ const t0 = T.rival1 - 0.06, t1 = T.b2;
  shot(t0, 'velo', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: tp(UR1 + 2.8 - 0.15 * k, VR1 - 1.2, 1.4), l: tp(UR1 + 0.4, VR1, 1.72), fov: 40 }, t, T.dead1, 4, 0.14); }, 'cu'),
    (u, t) => { const b = balance(t, 2, 1.3), tap = T.waiting1 - 0.1;
      ride(RIV, BR, t, UR1, VR1, { ...b, stand: 1, expr: [[-99, 'grin'], [T.dead1, 'smug'], [tap, 'scheme']], look: 1 });
      RIV.head.rotation.z += 0.06 * Math.sin(t * 3); RIV.body.rotation.x += 0.05 * ring(t, T.dead1, 2, 0.4);
      ride(HERO, BH, t, U1, V1, { ...balance(t, 0), stand: 1, expr: 'focus', look: 0.2 }); },
    S_({ focusOn: RIV, crowd2: crowdAt(0.4, 'shock'), dofType: 'cu' })); }

// ================================================================ BEAT 2 "But the rules only allow thirty seconds, so when the clock runs out, he has to roll on in front." / rival
// C2a (beat 2 - 'so'): the infield: the starter in his blazer holds up a stopwatch under the big STANDSTILL board, which races down; riders behind
const SP = gw(-23 + 3.2, 0.0, -1.2);
{ const t0 = T.b2, t1 = T.so2 - 0.05, lift = T.thirty2 - 0.1;
  shot(t0, 'velo', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: gw(-23 + 0.6 - 0.25 * k, 1.1 + 0.02 * k, -3.4 + 0.2 * k), l: gw(-23 + 3.9, 1.95, -0.2), fov: 48 - 2 * k }; }, 'ms'),
    (u, t) => { const a = act(t, lift, 0, 1, { settle: 0.35 });
      stand(STA, SP, t, [[-99, 'stern'], [lift + 0.2, 'sceptical']], { ry: fc(SP, 0.35), still: true, hr: [0.3, lerp(1.0, 1.55, a) + 0.02 * Math.sin(t * 4), lerp(0.3, 0.45, a)], hl: [-0.22, 1.0, 0.3] });
      STA.body.rotation.y = 0.05 * Math.sin(t * 1.5); const h = STA.handWorld('r', V(0, 0, 0)); WATCH.visible = true; WATCH.position.copy(h).add(V(0, 0.05, 0)); WATCH.lookAt(cam.position); WATCH.updateMatrixWorld(true);
      ride(HERO, BH, t, U1, V1, { ...balance(t, 0), stand: 1, expr: 'focus', look: 0.3 }); ride(RIV, BR, t, UR1, VR1, { ...balance(t, 2), stand: 1, expr: 'grin', look: 0.3 }); },
    S_({ focusOn: STA, crowd2: crowdAt(0.4, 'shock') })); }
// C2b ('so' - 'roll'): close on the starter: on 'out' the board hits 0:00 (red), he blows the whistle and flings his arm down the track (act)
{ const t0 = T.so2 - 0.05, t1 = T.roll2 - 0.08, blow = T.out2 - 0.12;
  shot(t0, 'velo', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: gw(-23 + 1.5 + 0.2 * k, 1.35, -2.7 + 0.15 * k), l: gw(-23 + 3.2, 1.55, -1.2), fov: 44 }, t, blow, 5, 0.12); }, 'cu'),
    (u, t) => { const w = act(t, blow - 0.25, 0, 1, { wind: 0.08, wt: 0.1, go: 0.12, over: 0.1, settle: 0.3 }), fl = act(t, blow + 0.05, 0, 1, { wind: 0.15, wt: 0.12, go: 0.12, over: 0.15, settle: 0.35 });
      stand(STA, SP, t, [[-99, 'sceptical'], [blow - 0.3, 'stern'], [blow + 0.05, 'angry'], [blow + 0.6, 'stern']], { ry: fc(SP, 0.3), still: true, hl: [lerp(-0.2, -0.04, w), lerp(1.0, 1.42, w), lerp(0.3, 0.24, w)], hr: [lerp(0.3, 0.6, fl), lerp(1.2, 1.35, fl), lerp(0.35, -0.25, fl)], fwd: 0.08 * fl });
      STA.body.rotation.y = -0.25 * fl; WATCH.visible = false; },
    S_({ focusOn: STA, crowd2: crowdAt(0.5, 'angry'), dofType: 'cu', kicks: [[blow + 0.05, 1.5]] })); }
// C2c ('roll' - rival line): low ahead of the hero: he sags, groans and shoves down on the pedal; the bike lurches off, heavy and slow (act + ring)
{ const t0 = T.roll2 - 0.08, t1 = T.riv2 - 0.1, push = T.roll2 + 0.05;
  shot(t0, 'velo', raw(t0, (t) => { const u = go1(t, U1, push), k = lin(t0, t1, t); return { p: tp(u + 2.8 - 0.3 * k, V1 - 1.3, 0.78), l: tp(u + 0.3, V1, 1.45), fov: 44 }; }, 'ms'),
    (u, t) => { const uh = go1(t, U1, push), shove = act(t, push - 0.1, 0, 1, { wind: 0.12, wt: 0.1, go: 0.15, over: 0.1, settle: 0.4 }), b = balance(t, 0, 1 - ease(push, push + 0.5, t));
      ride(HERO, BH, t, uh, V1, { ...b, dist: LEVEL + (uh - U1), stand: 1 - 0.5 * ease(push + 0.3, push + 0.9, t), expr: [[-99, 'resigned'], [push - 0.1, 'angry'], [push + 0.5, 'resigned']], look: 0.8 });
      HERO.body.rotation.x += 0.25 * shove - 0.1 * ring(t, push + 0.25, 1.3, 0.4);
      const ur = go1(t, UR1, push + 0.35); ride(RIV, BR, t, ur, VR1, { ...balance(t, 2, 1 - ease(push + 0.35, push + 0.9, t)), dist: LEVEL + (ur - UR1), stand: 1, expr: 'grin', look: 0.5 }); },
    S_({ focusOn: HERO, crowd2: crowdAt(0.5, 'laugh'), kicks: [[push + 0.05, 1.5]] }));
  X.im('scuff', push + 0.08, () => tp(U1 + 0.5, V1, 0.02), { dir: V(0, 0.2, -1), size: 0.6 }); }
// C2d (rival line): close on the rival rolling behind him, laughing, waving him on ('Off you go, then, mate!')
{ const t0 = T.riv2 - 0.1, t1 = T.b3, push = T.roll2 + 0.05;
  shot(t0, 'velo', raw(t0, (t) => { const u = go1(t, UR1, push + 0.35); return { p: tp(u + 2.8, VR1 - 1.15, 1.4), l: tp(u + 0.4, VR1, 1.72), fov: 40 }; }, 'cu'),
    (u, t) => { const ur = go1(t, UR1, push + 0.35), wv = ease(T.riv2 - 0.05, T.riv2 + 0.2, t) * (1 - ease(t1 - 0.35, t1, t));
      ride(RIV, BR, t, ur, VR1, { dist: LEVEL + (ur - UR1), stand: 0.3, expr: [[-99, 'laugh'], [T.riv2 + 0.5, 'grin'], [T.riv2 + 0.75, 'laugh']], look: 1, wave: wv });
      RIV.head.rotation.z += 0.08 * Math.sin(t * 10) * wv; RIV.body.rotation.x += 0.06 * Math.abs(Math.sin(t * 7)) * wv;
      const uh = go1(t, U1, push); ride(HERO, BH, t, uh, V1, { dist: LEVEL + (uh - U1), stand: 0.4, expr: 'resigned', look: 0 }); },
    S_({ focusOn: RIV, crowd2: crowdAt(0.6, 'laugh'), dofType: 'cu' })); }

// ================================================================ BEAT 3 "So he crawls up the steep bank, begging his rival to go past, but the rival just follows, grinning." / commentator
// D3a (beat 3 - 'but'): in the first bend, camera low on the steep boards: the hero crawls up the banking toward the rail, twisting round and waving
// the rival past ('begging'); the rival creeps up behind. The bank tilts the whole frame.
const UB = 66, uH3 = (t) => UB + 1.1 * (t - T.b3), vH3 = (t) => lerp(1.2, 6.0, ease(T.b3, T.follows3 + 0.8, t)), uR3 = (t) => uH3(t) - 1.9, vR3 = (t) => lerp(0.9, 5.4, ease(T.b3 + 0.5, T.grinning3 + 1.0, t));
{ const t0 = T.b3, t1 = T.but3 - 0.06;
  shot(t0, 'velo', raw(t0, (t) => { const u = uH3(t), v = vH3(t); return { p: tp(u + 3.3, v - 1.4, 0.65), l: tp(u - 0.5, v - 0.2, 1.5), fov: 48 }; }, 'ms'),
    (u, t) => { const wv = ease(T.begging3 - 0.2, T.begging3 + 0.1, t);
      ride(HERO, BH, t, uH3(t), vH3(t), { roll: 0.03 * Math.sin(t * 2.2), stand: 0.6, expr: [[-99, 'focus'], [T.begging3 - 0.2, 'worried'], [T.begging3 + 0.4, 'angry']], headYaw: 0.9 * wv, look: 1, wave: wv });
      ride(RIV, BR, t, uR3(t), vR3(t), { roll: 0.03 * Math.sin(t * 2.0 + 1), stand: 0.6, expr: 'grin', look: 0.5 }); },
    S_({ focusOn: HERO, crowd2: crowdAt(0.5, 'laugh') })); }
// D3b ('but' - commentator): ahead of the rival, low: he follows straight up behind, grinning, and gives a little wave back
{ const t0 = T.but3 - 0.06, t1 = T.com3 - 0.12;
  shot(t0, 'velo', raw(t0, (t) => { const u = uR3(t), v = vR3(t), k = lin(t0, t1, t); return snapIn({ p: tp(u + 2.9 - 0.2 * k, v - 1.2, 1.4), l: tp(u + 0.4, v, 1.72), fov: 42 }, t, T.grinning3, 4, 0.14); }, 'cu'),
    (u, t) => { const wv = ease(T.grinning3, T.grinning3 + 0.25, t) * (1 - ease(t1 - 0.3, t1, t));
      ride(RIV, BR, t, uR3(t), vR3(t), { roll: 0.03 * Math.sin(t * 2.0 + 1), stand: 0.6, expr: [[-99, 'smug'], [T.follows3, 'grin'], [T.grinning3 + 0.2, 'laugh']], look: 1, wave: wv });
      RIV.head.rotation.z += 0.05 * Math.sin(t * 4); ride(HERO, BH, t, uH3(t), vH3(t), { stand: 0.6, expr: 'angry', look: 0.2 }); },
    S_({ focusOn: RIV, crowd2: crowdAt(0.6, 'laugh'), dofType: 'cu' })); }
// D3c (commentator line): the commentary desk on the infield: the old commentator cracks up, slaps the desk on 'slowest', points at the riders;
// the far straight and the far stands are behind him
const CP = gw(GM.comm.x, 0.1, GM.comm.z);
{ const t0 = T.com3 - 0.12, t1 = T.b4, slap = T.slowest3 - 0.08;
  shot(t0, 'velo', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: CP.clone().add(V(-2.7 + 0.3 * k, 1.75, -1.2 + 0.15 * k)), l: CP.clone().add(V(0, 1.45, 0)), fov: 42 }, t, slap + 0.05, 4, 0.14); }, 'cu'),
    (u, t) => { const s1 = act(t, slap, 0, 1, { wind: 0.2, wt: 0.2, go: 0.1, over: 0.2, settle: 0.3 }), pt = ease(slap + 0.6, slap + 0.85, t);
      stand(COM, CP, t, [[-99, 'laugh'], [slap + 0.05, 'grin'], [slap + 0.3, 'laugh']], { ry: GM.commYaw - 0.35, still: true, k2cam: 0.8, hl: [-0.28, lerp(1.2, 1.02, s1) + 0.04 * Math.sin(t * 8), lerp(0.35, 0.55, s1)], hr: pt > 0.02 ? [lerp(0.3, 0.5, pt), lerp(1.2, 1.6, pt), lerp(0.35, 0.6, pt)] : [0.28, 1.15 + 0.06 * Math.sin(t * 8 + 1), 0.35], fwd: 0.1 * s1 + 0.04 * Math.abs(Math.sin(t * 7)) });
      COM.head.rotation.z += 0.07 * Math.sin(t * 9); },
    S_({ focusOn: COM, expMul: 1.2, crowd2: crowdAt(0.7, 'laugh'), dofType: 'cu', kicks: [[slap + 0.02, 1.5]] })); }

// ================================================================ BEAT 4 "So with one lap left, he stops dead again, and this time the rival wobbles and has to pedal past." / rival
// E4a (beat 4 - 'stops'): the bell: low on the infield edge at the finish line, the starter swings the bell for the last lap as the two creep past
const U2 = 14, V2 = 3.2, UR2 = 12.1, VR2 = 3.5;
const uH4 = track([[T.b4 - 2, U2 - 3.4], [T.stops4 + 0.2, U2, EZ.out]]), uR4 = track([[T.b4 - 2, UR2 - 3.6], [T.stops4 + 0.55, UR2, EZ.out]]);
const BLP = gw(-23 + 2.6, 0, 7.2);
{ const t0 = T.b4, t1 = T.stops4 - 0.08, hit = T.b4 + 0.12;
  shot(t0, 'velo', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: gw(-23 + 4.6 - 0.2 * k, 1.05, 9.6 - 0.2 * k), l: gw(-23 + 1.6, 2.0, 6.2), fov: 48 }; }, 'ms'),
    (u, t) => { const sw = act(t, hit - 0.15, 0, 1, { wind: 0.1, wt: 0.1, go: 0.1, over: 0.15, settle: 0.3 }) * (1 - act(t, hit + 0.45, 0, 1, { settle: 0.3 })) + 0.35 * Math.max(0, Math.sin((t - hit) * 12)) * ease(hit, hit + 0.1, t) * (1 - ease(hit + 0.4, hit + 0.8, t));
      stand(STA, BLP, t, [[-99, 'stern'], [hit, 'focus']], { ry: -PI / 2 + 0.6, still: true, hr: [lerp(0.3, 0.55, sw), lerp(1.3, 1.75, sw), lerp(0.2, 0.05, sw)], hl: [-0.24, 1.0, 0.32] });
      BELL.userData.ring(hit, t); ride(HERO, BH, t, uH4(t) + 18, V2, { dist: uH4(t), stand: 0.5, expr: 'scheme', look: 0.3 }); ride(RIV, BR, t, uR4(t) + 18, VR2, { dist: uR4(t), stand: 0.5, expr: 'focus', look: 0.3 }); },
    S_({ focusOn: STA, crowd2: crowdAt(0.5, 'cheer') })); }
// E4b ('stops' - 'the'): ahead of the hero on straight A: he stops dead again (pitch and settle), out of the saddle, and smirks back at the rival
{ const t0 = T.stops4 - 0.08, t1 = T.this4 + 0.35, st = T.stops4 + 0.2;
  shot(t0, 'velo', raw(t0, (t) => { const u = uH4(t), k = lin(t0, t1, t); return snapIn({ p: tp(u + 2.6 - 0.3 * k, V2 - 1.3, 0.78), l: tp(u + 0.3, V2, 1.45), fov: 44 }, t, st, 4, 0.14); }, 'ms'),
    (u, t) => { const b = balance(t, 0.7, ease(st, st + 0.5, t)); ride(HERO, BH, t, uH4(t), V2, { ...b, dist: t < st ? LEVEL - (U2 - uH4(t)) : b.dist, stand: ease(st - 0.3, st, t) * 0.5 + 0.5, expr: [[-99, 'focus'], [st + 0.2, 'scheme'], [st + 0.6, 'smug']], headYaw: 0.8 * ease(st + 0.5, st + 0.9, t), look: 1 });
      HERO.body.rotation.x += 0.2 * ring(t, st - 0.05, 1.4, 0.32);
      ride(RIV, BR, t, uR4(t), VR2, { ...balance(t, 2.2, ease(st + 0.3, st + 0.8, t)), dist: t < st + 0.35 ? LEVEL - (UR2 - uR4(t)) : LEVEL, stand: 0.8, expr: 'worried', look: 0.4 }); },
    S_({ focusOn: HERO, crowd2: crowdAt(0.5, 'shock'), kicks: [[st, 2]] })); }
// E4c ('this' - 'pedal'): close on the rival: the sway grows, his arms flail, panic; he tips, and has to stamp on the pedal (a lunge forward)
{ const t0 = T.this4 + 0.35, t1 = T.pedal4 + 0.15, lunge = T.pedal4 - 0.05, uR = (t) => UR2 + (t < lunge ? 0 : 0.5 * 2.4 * (t - lunge) ** 2);
  shot(t0, 'velo', raw(t0, (t) => { const u = uR(t), k = lin(t0, t1, t); return { p: tp(UR2 + 4.0 + Math.max(0, u - UR2) * 0.85 - 0.3 * k, VR2 - 1.6, 1.25), l: tp(u + 0.3, VR2, 1.5), fov: 47 }; }, 'cu'),
    (u, t) => { const g = ease(t0, T.wobbles4 + 0.5, t), amp = 1 + 1.5 * g, fl = act(t, T.wobbles4 + 0.05, 0, 1, { settle: 0.3 }), b = balance(t * 1.5, 2.2, amp);
      ride(RIV, BR, t, uR(t), VR2, { ...b, roll: b.roll + 0.08 * g * Math.sin(t * 7), sway: b.sway * 1.1, dist: LEVEL + Math.max(0, uR(t) - UR2), stand: 1, expr: [[-99, 'worried'], [T.wobbles4, 'panic'], [lunge, 'shock']], look: 1, wave: fl * (1 - ease(lunge - 0.2, lunge, t)) });
      RIV.body.rotation.x += 0.3 * act(t, lunge, 0, 1, { wind: 0.08, wt: 0.05, go: 0.12, over: 0.1, settle: 0.35 }) - 0.3 * ease(lunge + 0.4, lunge + 0.6, t) * 0; },
    S_({ focusOn: RIV, crowd2: crowdAt(0.7, 'shock'), dofType: 'cu', kicks: [[lunge + 0.05, 3]] }));
  X.im('scuff', T.pedal4, () => tp(UR2 + 0.55, VR2, 0.02), { dir: V(0, 0.2, -1), size: 0.8 }); }
// E4d (rival line - beat 5): low from the infield, tracking: the rival rolls past the hero in a panic ('Oh no, not now!'); the hero grins and drops in
// behind him
const uR4d = (t) => UR2 + 0.5 * 2.4 * Math.max(0, t - (T.pedal4 - 0.05)) ** 2, uH4d = (t) => U2 + 0.5 * 0.9 * Math.max(0, t - (T.riv4 + 0.3)) ** 2;
{ const t0 = T.pedal4 + 0.15, t1 = T.b5;
  shot(t0, 'velo', raw(t0, (t) => { const u = lerp(uR4d(t), uH4d(t), 0.5), k = lin(t0, t1, t); return { p: tp(u + 2.8, -0.2, 0.75 + 0.05 * k), l: tp(u - 0.3, V2, 1.45), fov: 46 }; }, 'ms'),
    (u, t) => { const vr = lerp(VR2, V2 + 1.05, ease(t0 - 0.3, T.riv4, t));
      ride(RIV, BR, t, uR4d(t), vr, { dist: LEVEL + uR4d(t), stand: 0.6, expr: [[-99, 'panic'], [T.riv4 + 0.5, 'angry']], look: 1, mode: 'upright' });
      RIV.head.rotation.z += 0.05 * Math.sin(t * 11);
      const vh = lerp(V2, V2 + 1.05, ease(T.riv4, t1, t)); ride(HERO, BH, t, uH4d(t), vh, { ...balance(t, 0.7, 1 - ease(T.riv4 - 0.2, T.riv4 + 0.2, t)), dist: LEVEL + (uH4d(t) - U2), stand: 0.7, expr: [[-99, 'smug'], [T.riv4, 'grin']], look: 0.7, headYaw: -0.3 }); },
    S_({ focusOn: RIV, crowd2: crowdAt(0.8, 'cheer') })); }

// ================================================================ BEAT 5 "You see, the rider in front has to shove the air aside, and the one behind rides in his wake, doing far less work."
// F5a (beat 5 - 'and'): the sprint: a camera racing alongside from the infield, low: the rival in front punching through the air (white air lines
// bending round him), the hero tucked in behind his back wheel
const VS = 17, uR5 = (t) => 118 + VS * (t - T.b5), uH5 = (t) => uR5(t) - 2.05, V5 = 0.6;
const windOn = (bike, t, k) => { bike.updateMatrixWorld(true); WIND.visible = k > 0.01; WIND.position.copy(bike.position); WIND.quaternion.copy(bike.quaternion); WIND.updateMatrixWorld(true); WIND.userData.set(t, k); };
{ const t0 = T.b5, t1 = T.and5 - 0.05;
  shot(t0, 'velo', raw(t0, (t) => { const u = uR5(t), k = lin(t0, t1, t); return { p: tp(u + 3.6 - 0.4 * k, V5 - 2.5, 0.7), l: tp(u - 0.7, V5, 1.4), fov: 46 }; }, 'ms'),
    (u, t) => { ride(RIV, BR, t, uR5(t), V5, { mode: 'tuck', expr: [[-99, 'angry'], [T.shove5, 'pain']], look: 0.55 }); RIV.body.rotation.x += 0.04 * Math.sin(t * 16);
      ride(HERO, BH, t, uH5(t), V5, { mode: 'tuck', expr: [[-99, 'focus'], [T.shove5 + 0.3, 'smug']], look: 0.55 });
      windOn(BR, t, ease(T.front5 - 0.1, T.shove5, t)); },
    S_({ focusOn: RIV, crowd2: crowdAt(0.9, 'cheer'), xf: true }));
  GFX.push({ a: T.shove5 - 0.1, b: t1, draw: (ctx, k) => pill(ctx, 'FRONT: PUSHES THE AIR', X.W / 2, 560, k, '#ffffff') }); }
// F5b ('and' - beat 6): close on the hero in the rival's wake: the air lines peel off the rival's back and pass him by; he's calm, smiling, fresh
{ const t0 = T.and5 - 0.05, t1 = T.b6;
  shot(t0, 'velo', raw(t0, (t) => { const u = uH5(t), k = lin(t0, t1, t); return { p: tp(u + 2.6 + 0.2 * k, V5 - 1.6, 1.4), l: tp(u + 0.5, V5, 1.72), fov: 44 }; }, 'cu'),
    (u, t) => { ride(HERO, BH, t, uH5(t), V5, { mode: 'tuck', expr: [[-99, 'focus'], [T.wake5, 'smug'], [T.less5, 'grin']], look: 0.75 });
      ride(RIV, BR, t, uR5(t), V5, { mode: 'tuck', expr: 'pain', look: 0 }); RIV.body.rotation.x += 0.04 * Math.sin(t * 16); windOn(BR, t, 1); },
    S_({ focusOn: HERO, crowd2: crowdAt(0.9, 'cheer'), dofType: 'cu' }));
  GFX.push({ a: T.behind5 - 0.05, b: t1, draw: (ctx, k) => pill(ctx, 'BEHIND: FAR LESS WORK', X.W / 2, 560, k, '#ffd23a') }); }

// ================================================================ BEAT 6 "So on the final bend he swings out, slingshots past, and wins by half a wheel."
// G6a (beat 6 - 'slingshots'): the last bend, camera low on the banking ahead: the hero swings out of the wake, up the bank, level with the rival
const uR6 = (t) => 196 + VS * (t - T.b6), uH6 = (t) => uR6(t) - 2.05 + 1.4 * ease(T.swings6, T.slingshots6 + 0.2, t), vH6 = (t) => lerp(V5, V5 + 1.1, ease(T.swings6 - 0.1, T.swings6 + 0.35, t));
{ const t0 = T.b6, t1 = T.slingshots6 - 0.05;
  shot(t0, 'velo', raw(t0, (t) => { const u = uR6(t) - 0.8, k = ease(T.swings6, T.swings6 + 0.4, t); return snapIn({ p: tp(u + 5.0, V5 - 3.4 + 0.3 * k, 0.6), l: tp(u - 1.0, V5 + 0.6 * k, 1.45), fov: 48 }, t, T.swings6 + 0.1, 5, 0.15); }, 'ms'),
    (u, t) => { ride(RIV, BR, t, uR6(t), V5, { mode: 'tuck', expr: [[-99, 'pain'], [T.swings6 + 0.2, 'shock']], look: 0.6 });
      ride(HERO, BH, t, uH6(t), vH6(t), { mode: 'tuck', roll: -0.08 * ease(T.swings6 - 0.1, T.swings6 + 0.2, t) * (1 - ease(T.swings6 + 0.3, T.swings6 + 0.7, t)), expr: [[-99, 'smug'], [T.swings6 - 0.1, 'angry']], look: 0.5 }); },
    S_({ focusOn: HERO, crowd2: crowdAt(1, 'cheer'), kicks: [[T.swings6 + 0.15, 3]] }));
  X.im('scuff', T.swings6 + 0.05, () => tp(uH6(T.swings6 + 0.05) + 0.5, vH6(T.swings6 + 0.05), 0.02), { dir: V(0, 0.2, -1), size: 0.9 }); }
// G6b ('slingshots' - beat 7): the finish line, low on the infield edge: they come at the line side by side, the hero slings past and takes it by half a
// wheel; a white flash, the camera kicks, the crowd goes up
const FU = GM.finishU + SV.TRACK.L, tWin = T.half6 + 0.02, uH7 = (t) => FU + 17 * (t - tWin) - 3 * Math.max(0, t - tWin) ** 2, uR7 = (t) => uH7(t) - (0.35 + 0.6 * (t - tWin));
{ const t0 = T.slingshots6 - 0.05, t1 = T.b7;
  shot(t0, 'velo', raw(t0, (t) => { const k = ease(t0, tWin, t), fu = Math.min(uH7(t), FU + 1.5); return { p: tp(fu + lerp(4.8, 3.6, k), -2.1, 0.6), l: tp(fu + 0.1, 1.4, 1.45), fov: 50 }; }, 'ms'),
    (u, t) => { const vr = V5, vh = V5 + 1.1;
      ride(HERO, BH, t, uH7(t), vh, { mode: 'tuck', expr: [[-99, 'angry'], [tWin + 0.1, 'happy'], [tWin + 0.4, 'grin']], look: 0.7, raise: t > tWin + 0.3 ? 'r' : null, raiseK: ease(tWin + 0.3, tWin + 0.6, t) });
      ride(RIV, BR, t, uR7(t), vr, { mode: 'tuck', expr: [[-99, 'pain'], [tWin + 0.1, 'shock'], [tWin + 0.5, 'sad']], look: 0.5, drop: ease(tWin + 0.4, tWin + 0.9, t) }); },
    S_({ focusOn: HERO, crowd2: (t) => [t > tWin ? 1 : 0.9, 'cheer'], kicks: [[tWin, 4]] }));
  X.STRIKES.push([tWin, 0.5, 0.2]);
  GFX.push({ a: tWin + 0.05, b: t1, draw: (ctx, k) => pill(ctx, 'HALF A WHEEL', X.W / 2, 560, k, '#ffd23a') }); }

// ================================================================ BEAT 7 "Genius, or the most boring race in sport?"
// H7 (beat 7 - end): the lap of honour: the hero rolls along the boards, fist up, beaming; the rival behind, head down; the crowd on its feet
{ const t0 = T.b7, t1 = DUR, uh = (t) => FU + 40 + 4 * (t - t0), ur = (t) => uh(t) - 3.2;
  shot(t0, 'velo', raw(t0, (t) => { const u = uh(t), k = lin(t0, t1, t); return { p: tp(u + 2.9 - 0.3 * k, 0.3 - 1.2, 1.4), l: tp(u + 0.2, 1.2, 1.72), fov: 42 - 3 * k }; }, 'cu'),
    (u, t) => { const g = act(t, T.Genius7 - 0.1, 0, 1, { settle: 0.35 });
      ride(HERO, BH, t, uh(t), 1.2, { expr: [[-99, 'grin'], [T.Genius7, 'scheme'], [T.boring7, 'smug']], look: 1, raise: 'r', raiseK: 0.6 + 0.4 * g + 0.05 * Math.sin(t * 6), stand: 0.2 });
      HERO.head.rotation.z += 0.08 * Math.sin(t * 3);
      ride(RIV, BR, t, ur(t), 1.0, { expr: 'sad', look: 0.3, drop: 0.8 }); },
    S_({ focusOn: HERO, crowd2: crowdAt(1, 'cheer'), dofType: 'cu', xf: true }));
  GFX.push({ a: T.Genius7 - 0.05, b: t1 + 0.1, draw: (ctx, k) => pill(ctx, 'GENIUS OR BORING?', X.W / 2, 560, k, '#ffd23a') }); }
}
