// The shot, acted twice: a man heaves a heavy chest, staggers, and drops it on his foot. s = seconds since the version began.
import * as P from '../ricks-look/pudding1999.js';
import * as Q from '../ricks-look/pudding1999b.js';
import * as A from '../ricks-look/assets.js';
import { addRich, RICH } from '../ricks-look/face2.js';
import { E, track, ring, drag, fall, fallTime, strain, footPlan } from '../ricks-look/weight.js';
addRich('strain', { ...RICH.pain, brow: [[0.14, 0.05, -0.02], [0.14, 0.05, -0.02]], teeth: 1, clench: 1, frown: 1, sweat: 1 });
export const LEN = 6.2;
export async function build(X) {
  const { THREE: T3, V, clamp, lerp, ease, wp, shot, hold, makeSticky, fx } = X;
  const KI = X.addSet('b_kitchen', await Q.kitchen(T3, A)), K = (x, y, z) => wp(KI, V(x, y, z));
  const DA = P.dressDavid(T3, X.addCast(makeSticky(T3, { ...P.davidSpec({ seed: 901 }), ...X.DAVID })));
  const CH = X.addProp(new T3.Group()), cm = await A.loadModel('treasure_chest'); cm.scale.multiplyScalar(0.78); CH.add(cm); CH.userData.h = 0.48; CH.userData.hw = 0.37;
  const Z = 1.25, ZC = Z + 0.24, GRIP = V(0.375, 0.24, 0.0);   // the man's plane, the chest just in front of him, its side handles
  const inv = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x), x = ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, y = p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13; return [x, y, p.z / 0.55]; };
  const invF = (c, w) => { const p = c.body.worldToLocal(w.clone()); return [p.x, p.y + 0.028, p.z / 0.55]; };
  const grip = (sg) => { CH.updateMatrixWorld(true); return CH.localToWorld(V(sg * GRIP.x, GRIP.y, GRIP.z)); };
  const chest = (x, y, rot = 0, z = ZC) => { CH.visible = true; CH.position.copy(K(x, y, z)); CH.rotation.set(0, 0, rot); };
  const DBG = window.WT = {};
  // whole-body pose: p = { x, dy, lean (screen roll), fwd, tilt, nod, hx, hy, feet: [[x, y, z], ...], L, R (world), turn }
  const figure = (t, ex, p) => { const c = DA, base = K(p.x, 0, Z), o = { still: true };
    X.place(c, base, 0, 'attention', ex, t, o);
    const set = () => { c.body.position.set(p.bx || 0, p.dy || 0, 0); c.body.rotation.set(p.fwd || 0, 0, p.lean || 0); c.head.position.x = p.hx || 0; c.head.position.y += p.hy || 0; c.head.rotation.z = (p.tilt || 0); c.head.rotation.x = p.nod || 0; c.root.updateMatrixWorld(true); };
    set(); const q = { ...o }; const FW = p.feet.map(f => K(f[0], f[1] + 0.022, f[2])); q.fl = invF(c, FW[0]); q.fr = invF(c, FW[1]); if (p.L) q.hl = inv(c, p.L); if (p.R) q.hr = inv(c, p.R);
    c.pose('attention', t, q); set();
    c.legs.forEach((l, i) => { const w = l.shoe.getWorldPosition(V(0, 0, 0)), r = c.root.worldToLocal(w.clone()); l.shadow.position.set(r.x, 0.006, r.z); l.shadow.material.opacity = 0.42 * clamp(1 - Math.max(0, r.y - 0.01) * 4); l.shoe.rotation.z = -(p.lean || 0); });
    DBG.pts = { head: c.head.getWorldPosition(V(0, 0, 0)).toArray(), hl: c.handWorld('l', V(0, 0, 0)).toArray(), hr: c.handWorld('r', V(0, 0, 0)).toArray(), fl: c.legs[0].shoe.getWorldPosition(V(0, 0, 0)).toArray(), fr: c.legs[1].shoe.getWorldPosition(V(0, 0, 0)).toArray(), chest: CH.position.toArray() }; DBG.miss = { fl: c.legs[0].shoe.getWorldPosition(V(0, 0, 0)).distanceTo(FW[0]), fr: c.legs[1].shoe.getWorldPosition(V(0, 0, 0)).distanceTo(FW[1]), hl: p.L ? c.handWorld('l', V(0, 0, 0)).distanceTo(p.L) : 0, hr: p.R ? c.handWorld('r', V(0, 0, 0)).distanceTo(p.R) : 0 };
    return c; };
  const side = (x, sg, y = 0.8) => K(x + sg * 0.3, y, Z + 0.03);
  const HIT = 3.72, Y1 = 0.66;   // both versions drop the chest on the same frame, from the same height

  // ================= BEFORE: eased moves between poses, the way our pages are written now =================
  const before = (s, t) => { const b = ease(0.25, 0.7, s), up = ease(1.25, 1.75, s), w = ease(1.95, 3.1, s), dr = ease(HIT - 0.33, HIT, s), hop = s > HIT + 0.1, kn = hop ? ease(HIT + 0.1, HIT + 0.4, s) : 0, x = lerp(-0.5, 0.05, w) - 0.14 * kn;
    chest(lerp(lerp(-0.5, 0.05, w), 0.54, dr), lerp(0.66 * up, 0.0, dr), 0, lerp(ZC, Z + 0.1, dr));
    const k = (s - 1.95) / 1.15, walk = s > 1.95 && s < 3.1, a = walk ? w * 3 * Math.PI : 0, st = (i) => 0.06 * Math.max(0, Math.sin(a + i * Math.PI)) * (walk ? 1 : 0);
    const h = hop ? Math.abs(Math.sin((s - HIT - 0.1) * 7)) * 0.09 : 0, held = s > 0.6 && s < HIT - 0.33;
    const d = lerp(0, -0.38, b) * (1 - up) + (walk ? 0.02 * Math.abs(Math.cos(a)) : 0) - 0.03 * up + h, fr = [x + 0.15 - 0.05 * kn, st(1) + 0.5 * kn + h, Z + 0.3 * kn];
    const g = ease(0.35, 0.7, s), rel = ease(HIT - 0.33, HIT - 0.1, s);
    figure(t, s < 0.7 ? 'focus' : s < 1.3 ? 'focus' : s < HIT - 0.3 ? 'stern' : s < HIT ? 'surprised' : 'pain', { x, dy: d, fwd: 0.3 * b * (1 - up), lean: 0, tilt: 0.03 * Math.sin(t * 4), feet: [[x - 0.15, st(0) + h, Z], fr],
      L: side(x, -1).lerp(grip(-1), g * (1 - rel)), R: side(x, 1).lerp(K(x + 0.2, 0.68 + h, Z + 0.2), kn).lerp(grip(1), g * (1 - rel)) }); };

  // ================= AFTER: the same story with weight =================
  // feet: wide stance, then five heavy uneven steps, the last one too late
  const plan = footPlan([{ a: 0.1, b: 0.3, i: 0, x: -0.72, up: 0.05 }, { a: 0.28, b: 0.46, i: 1, x: -0.27, up: 0.05 }, { a: 2.0, b: 2.2, i: 1, x: -0.162 }, { a: 2.28, b: 2.46, i: 0, x: -0.42 }, { a: 2.52, b: 2.68, i: 1, x: 0.04, up: 0.09 }, { a: 2.72, b: 2.88, i: 0, x: -0.2, up: 0.09 }, { a: 2.98, b: 3.16, i: 1, x: 0.21, up: 0.05 }], [-0.65, -0.35]);
  const LAND = [2.2, 2.46, 2.68, 2.88, 3.16], HO = HIT + 0.5;   // HO: the hit is held for half a second before the pain arrives
  const T_ = fallTime(Y1, 0.085), LET = HIT - T_;
  const bodyX = track([[0, -0.5], [1.9, -0.5], [2.02, -0.538], [2.28, -0.35], [2.5, -0.29], [2.72, -0.125], [2.92, -0.072], [3.2, -0.027], [LET, -0.05], [HO, -0.05], [HO + 0.12, -0.095, E.out], [5.0, -0.215], [6.2, -0.275]]);
  const bodyY = track([[0, 0], [0.12, 0.0], [0.3, 0.03, E.out], [0.58, -0.44, E.in], [0.7, -0.42], [0.95, -0.4, E.out3], [1.2, -0.41], [1.42, -0.45], [1.78, -0.03], [1.97, -0.14], [LET, -0.12], [LET + 0.13, 0.0, E.out], [HIT, -0.02], [HO - 0.07, -0.02], [HO, -0.1, E.out], [HO + 0.1, 0.0, E.out]]);
  const lean = track([[0, 0], [0.3, 0.04], [0.6, 0], [1.9, 0], [2.05, 0.13], [2.3, -0.1], [2.5, 0.08], [2.72, -0.15], [2.95, 0.06], [3.2, -0.12], [LET, -0.09], [LET + 0.12, 0.13, E.out], [HIT, 0.1], [HO, 0.1], [HO + 0.14, 0.2, E.out], [HO + 0.5, 0.1]]);
  const fwd = track([[0, 0], [0.3, -0.05], [0.58, 0.36, E.in], [0.95, 0.2], [1.42, 0.4], [1.68, -0.08, E.out], [1.9, 0.02], [LET, 0.06], [LET + 0.15, -0.05], [HIT, 0.1], [HO, 0.1], [HO + 0.14, 0.34, E.out], [HO + 0.5, 0.28]]);
  const loadY = track([[0, 0], [1.48, 0], [1.8, 0.66], [1.98, 0.56], [2.12, 0.61], [3.1, 0.63], [LET, Y1]]);
  const loadX = (s) => 0.9 * drag(bodyX, s, 0.12) + 0.1 * bodyX(s);   // the load follows the man, it does not move with him
  const hopN = 0.34, hops = (s) => { const q = (s - HO - 0.06) / hopN; if (q < 0) return 0; const n = Math.floor(q), f = q - n, H = 0.17 * Math.pow(0.8, n); return n > 5 ? 0 : H * 4 * f * (1 - f); };
  const hopX = (s, x0) => { const q = (s - HO - 0.06) / hopN, at = (n) => (n <= 0 ? x0 : bodyX(HO + 0.06 + hopN * Math.min(n, 6)) - 0.02); if (q <= 0) return x0; const n = Math.floor(q); return lerp(at(n), at(n + 1), q - n); };   // the standing foot only travels while it is in the air
  const after = (s, t) => { const F = plan(s), imp = LAND.reduce((a, T) => a + ring(s, T, 3.2, 0.1), 0), pain = s > HO, h = hops(s);
    const held = s >= 0.6 && s < LET, jerk = strain(s, 0.72, 1.3, 0.012);
    // chest: stuck at first (only its near end lifts), then up late, swings behind him, tips, falls with gravity, rocks, lies still
    const cx0 = s < 1.5 ? -0.5 : loadX(s) + 0.05 * clamp((s - 2.9) / 0.35), sw = s > 1.5 && s < LET + 0.001 ? 0.9 * (drag(lean, s, 0.14)) : 0, tipK = E.in(clamp((s - 3.05) / (LET - 3.05)));
    if (s < LET) chest(cx0, loadY(s) - 0.035 * imp * (s > 1.9 ? 1 : 0) + (s < 1.4 ? 0.02 * clamp((s - 0.72) / 0.12) * clamp((1.34 - s) / 0.06) : 0), sw - 0.13 * tipK + (s < 1.4 ? 0.05 * clamp((s - 0.72) / 0.12) * clamp((1.34 - s) / 0.06) + jerk : 0));
    else { const q = s - LET, x0 = loadX(LET) + 0.05, r0 = 0.9 * drag(lean, LET, 0.14) - 0.13; const onFoot = 0.085, off = s > HO + 0.1;
      const y = off ? fall(s - HO - 0.1, 0.04, 0, [0.07]) : 0.04 * clamp(q / T_) ** 4 + (fall(q, Y1, 0.0, [0.1]) ) * (q < T_ ? 1 : 0.35), r = off ? lerp(-0.1, 0, E.in(clamp((s - HO - 0.1) / 0.09))) : lerp(r0, -0.1, clamp(q / T_)) + 0.03 * ring(s, HIT, 5, 0.1);
      chest(lerp(x0, 0.54, clamp(q / T_)), y, r, lerp(ZC, Z + 0.1, clamp(q / T_))); }
    const R0 = F.x[1], pull = E.out(clamp((s - HO) / 0.12)), lift = pain ? pull : 0;
    const x = bodyX(s) + 0, dy = bodyY(s) - 0.045 * imp * (s < LET ? 1 : 0) + (pain ? h - 0.05 * Math.max(0, 1 - h / 0.05) : 0) + jerk * 0.6, L = lean(s) + (pain ? 0.1 * Math.sin((s - HO) * 9.2) * Math.exp(-(s - HO) / 1.6) : 0);
    const ft0 = [pain ? hopX(s, F.x[0]) : F.x[0], F.y[0] + h, Z];
    const knee = [x + 0.1, 0.6 + h, Z + 0.34], ft1 = [lerp(R0, knee[0], lift), lerp(F.y[1], knee[1], lift), lerp(Z, knee[2], lift)];
    const reach = E.in(clamp((s - 0.34) / 0.26)), open = clamp((s - LET) / 0.1), hold2 = E.out(clamp((s - HO - 0.05) / 0.14));
    const fling = (sg) => K(x + sg * (0.3 + 0.2 * E.out(open) * (1 - 0.35 * clamp((s - LET - 0.15) / 0.3))), 0.85 + 0.38 * E.out(open) - 0.28 * E.io(clamp((s - LET - 0.15) / 0.35)) , Z + 0.1);
    const grabF = (sg) => K(ft1[0] + sg * 0.05, ft1[1] + 0.08, ft1[2] - 0.02);
    const hand = (sg) => { const idle = K(x + sg * (0.3 + 0.05 * Math.sin(clamp(s / 0.34) * Math.PI)), 0.8 + 0.2 * Math.sin(clamp(s / 0.4) * Math.PI), Z + 0.04); if (s < LET) return idle.lerp(grip(sg), reach); return grip(sg).lerp(fling(sg), E.out(open)).lerp(grabF(sg), hold2); };
    const ex = [[0, 'focus'], [0.72, 'strain'], [1.36, 'worried'], [1.55, 'strain'], [1.85, 'smug'], [2.28, 'worried'], [2.72, 'panic'], [LET + 0.04, 'shock'], [HO, 'pain'], [HO + 1.15, 'angry']].map(([a, e]) => [a + t - s, e]);
    figure(t, ex, { x, dy, fwd: fwd(s), lean: L, tilt: 0.9 * (drag(lean, s, 0.16) - lean(s)) * -1 + 0.03 * imp + (pain ? 0.14 * Math.sin((s - HO) * 9.2 - 0.9) * Math.exp(-(s - HO) / 1.6) : 0), nod: 0.7 * (drag(fwd, s, 0.12)) + (s > HIT && s < HO ? 0.14 * clamp((s - HIT - 0.28) / 0.08) : 0), hx: -0.35 * (bodyX(s) - drag(bodyX, s, 0.1)), hy: -0.05 * drag((q) => (bodyY(q) - bodyY(q - 0.05)) * 6, s, 0.05), feet: [ft0, ft1], L: hand(-1), R: hand(1) }); };

  for (const [i, f] of [before, after].entries()) { const a = i * LEN;
    shot(a, 'in', hold(a, { tg: K(0.0, 0.98, Z), w: 2.1, yaw: -3, elev: 7, fov: 36 }, [], { push: 0.0002, type: 'ms' }), (u, t) => f(t - a, t), { place: 'b_kitchen', noFit: true, live: 0, focusOn: DA, dofType: 'fs', noDutch: true, kicks: i ? [[a + HIT, 5]] : [[a + HIT, 3]] });
    fx(a + HIT, 'dust', () => K(0.5, 0.04, ZC + 0.16), i ? 0.75 : 0.5); if (i) { fx(a + HIT, 'impact', () => K(0.2, 0.14, ZC + 0.2), 0.4); fx(a + 2.68, 'dust', () => K(0.04, 0.02, Z + 0.1), 0.46); } }
}
