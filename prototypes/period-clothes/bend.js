// Bend test: every clip that bends the clothes hard, front, side and back. One second per pose.
import * as BP from '../../prototypes/ricks-look/ballpark1938.js';
const POSES = [['idle', 25], ['cheer', 0, { clip: 'cheer' }], ['run', 90, { clip: 'sprint' }], ['run', 215, { clip: 'run' }], ['kneel', 60], ['kneel', 150], ['sit', 50], ['idle', 20, { clip: 'laugh' }], ['point', 30], ['hips', 15], ['idle', 180, { clip: 'cheer' }], ['chin', 330]];
export const DUR = POSES.length;
export async function build(X) {
  const { THREE, V, wp } = X, G = X.addSet('park', BP.ballpark(THREE, {})); G.userData.cam = X.cam;
  await X.P3.load(THREE, ['Ballplayer_1910']); const A = X.addCast(X.P3.person(THREE, X.makeSticky(THREE, {}), 'Ballplayer_1910', { seed: 1 })), p = wp(G, V(0, 0.03, -8));
  POSES.forEach(([pose, yaw, o = {}], i) => X.shot(i, 'day', X.hold(i, { tg: p.clone().add(V(0, 0.98, 0)), w: 1.5, yaw, elev: 6, fov: 34 }, [], { type: 'fs' }), (u, t) => X.place(A, p, 0, pose, [[-99, i % 2 ? 'grin' : 'neutral']], t, { k2cam: 0, ...o }), { place: 'park' }));
}
