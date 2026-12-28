// The test clip: a 1910s ballplayer walks out, calls his shot, runs the bases, crouches at the bag and celebrates.
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';
export const DUR = 13;
export function extendFaces(P3) {
  const S2 = (k, v) => ({ [k + 'Left']: v, [k + 'Right']: v });   // a laugh without the raised inner brows, which read as worry on this face
  P3.FACES.joy = { ...S2('MouthSmile', 1.0), ...S2('CheekSquint', 0.6), ...S2('EyeSquint', 0.45), ...S2('MouthUpperUp', 0.4), ...S2('BrowOuterUp', 0.2), BrowInnerUp: 0.45, JawOpen: 0.32 };
}
export async function build(X) {
  const { THREE, V, wp, clamp, hold, shot, lerp } = X, G = X.addSet('park', BP.ballpark(THREE, {})); G.userData.cam = X.cam;
  await X.P3.load(THREE, ['Ballplayer_1910']); const A = X.addCast(X.P3.person(THREE, X.makeSticky(THREE, {}), 'Ballplayer_1910', { seed: 1 }));
  extendFaces(X.P3);
  const P = (x, z, y = 0.03) => wp(G, V(x, y, z)), up = (p, y) => p.clone().add(V(0, y, 0)), D = Math.PI / 180;
  const BAT = X.addProp(BP.bat(THREE)); BAT.scale.setScalar(1.05);
  // the bat rides in the right hand, resting back on the shoulder
  const carry = () => { const h = A.handWorld('l', V(0, 0, 0)), r = A.root.rotation.y; BAT.visible = true; BAT.position.copy(h); const d = V(-0.12, 0.72, -0.68).normalize().applyAxisAngle(V(0, 1, 0), r); BAT.quaternion.setFromUnitVectors(V(0, 1, 0), d); BAT.position.addScaledVector(d, -0.12); };
  // 1. walks out to the plate, bat on his shoulder
  const a = P(0.35, -6.4), b = P(0, -2.4), yaw1 = Math.atan2(b.x - a.x, b.z - a.z);
  shot(0, 'day', hold(0, { tg: up(b, 1.0), w: 2.1, yaw: 6, elev: 4, fov: 34 }, [{ at: 1.5, f: 34, w: 1.35, tg: up(b, 1.1) }], { type: 'fs' }),
    (u, t) => { X.walkTo(A, a, b, t / 3.0, 0, 1, 0.1, 'idle', [[0, 'neutral'], [1.7, 'smug']], t, { hl: [-0.27, 1.31, 0.27], ry0: yaw1, grip: 1.1 }); carry(); }, { place: 'park', focusOn: A });
  // 2. calls his shot
  shot(3.3, 'day', hold(3.3, { tg: up(b, 1.42).add(V(0.16, 0, 0)), w: 1.6, yaw: 10, elev: 2, fov: 32 }, [{ at: 1.3, f: 28, w: 0.62, tg: up(b, 1.62) }], { type: 'ms' }),
    (u, t) => X.place(A, b, 0.05, 'idle', [[3, 'smug'], [4.8, 'joy']], t, { k2cam: 0.4, ...(t >= 3.75 ? { hr: [0.62, 1.74, 0.26], grip: 0.12 } : {}) }), { place: 'park', focusOn: A });
  // 3. runs the bases
  const r0 = P(2.5, -16.9), r1 = P(18.4, -18.8 + 0.4), T3 = 5.7, L3 = 2.6, ru = (t) => (t - T3) / 4.2 + 0.18, at3 = (t) => r0.clone().lerp(r1, X.ease(0, 1, ru(t)));
  { const base = hold(T3, { tg: V(0, 0, 0), w: 2.5, yaw: 28, elev: 5, fov: 34 }, [], { type: 'fs' }), f = (s) => { const c = base(s), o = at3(T3 + s).add(V(0.35, 0.95, 0)); c.p.add(o); c.l.add(o); return c; }; f.sec = true; f.type = 'fs';
    shot(T3, 'day', f, (u, t) => X.walkTo(A, r0, r1, ru(t), 0, 1, 1.4, 'run', [[5, 'grit']], t, { k2cam: 0, run: true, clip: 'sprint' }), { place: 'park', focusOn: A }); }
  // 4. crouched at the bag, ready to go
  const c = P(-3, -30);
  shot(8.3, 'day', hold(8.3, { tg: up(c, 0.66), w: 1.45, yaw: 34, elev: 7, fov: 34 }, [{ at: 0.9, f: 26, w: 1.05, tg: up(c, 0.8) }], { type: 'ms' }),
    (u, t) => X.place(A, c, 0.25, 'kneel', [[8, 'focus'], [9.5, 'surprised']], t, { k2cam: 0.3 }), { place: 'park', focusOn: A });
  // 5. they won: the crowd behind him, both arms up (the hardest bend for a shirt)
  const e = P(0, -4), OFF = -2.1, y5 = (t) => 1.5 + 0.42 * X.ease(11.4, 11.9, t) + 0.03 * Math.sin(t * 11);   // OFF: start the clip where the arms are already going up
  shot(10.4, 'day', hold(10.4, { tg: up(e, 1.14), w: 1.7, yaw: 192, elev: -1, fov: 34 }, [{ at: 0.9, f: 30, w: 1.12, tg: up(e, 1.5) }], { type: 'fs' }),
    (u, t) => X.place(A, e, Math.PI, 'cheer', [[8, 'joy']], t + OFF, { k2cam: 0.3, ...(t > 11.4 ? { hl: [-0.4, y5(t), 0.16], hr: [0.4, y5(t), 0.16], grip: 2.0 } : {}) }), { place: 'park', focusOn: A, crowd: { cheer: 0.9, stand: 1 } });
}
