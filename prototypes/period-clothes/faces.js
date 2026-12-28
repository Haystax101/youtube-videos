// Face and hand check: every expression used in the clip, close up. One second each.
import * as BP from '../../prototypes/ricks-look/ballpark1938.js'; import { extendFaces } from './shots.js';
const L = ['neutral', 'smug', 'joy', 'grit', 'focus', 'surprised', 'happy', 'FIST'];
export const DUR = L.length;
export async function build(X) {
  const { THREE, V, wp } = X, G = X.addSet('park', BP.ballpark(THREE, {})); G.userData.cam = X.cam; extendFaces(X.P3);
  await X.P3.load(THREE, ['Ballplayer_1910']); const A = X.addCast(X.P3.person(THREE, X.makeSticky(THREE, {}), 'Ballplayer_1910', { seed: 1 })), p = wp(G, V(0, 0.03, -8));
  L.forEach((e, i) => { const f = e === 'FIST'; X.shot(i, 'day', X.hold(i, { tg: p.clone().add(V(0, f ? 1.75 : 1.72, 0)), w: f ? 1.0 : 0.42, yaw: 12, elev: 2, fov: 30 }, [], { type: 'cu' }), (u, t) => X.place(A, p, 0, 'idle', [[-99, f ? 'joy' : e]], t, { k2cam: 0, ...(f ? { hl: [-0.36, 1.9, 0.16], hr: [0.36, 1.9, 0.16], grip: 2.0 } : {}) }), { place: 'park', focusOn: A }); });
}
