// Close-ups of worn things on our characters at five head turns. Make a copy of an episode page whose shot import is this file
// (episodes/045-goalie-mask/mask.html: sed 's#./shots.js#../../prototypes/ricks-look/fit-test.js#; s#</style>##cap,#lab,#chip{visibility:hidden}</style>#' > fit.html), then render stills:
//   PAGE=fit.html node rend.cjs stills 0.5,1.5,2.5   one still per ITEMS row (row n at n + 0.5 s)
import { fitWorn, wear } from './fit.js';
import * as A from './assets.js';
import * as H from './hockey1959.js';
import * as BP from './ballpark1938.js';
export const ITEMS = [
  ['own mask', (T) => H.makeMask(T), 'neutral'], ['own mask, wide eyes', (T) => H.makeMask(T), 'shock'], ['own mask, bored', (T) => H.makeMask(T), 'bored'],
  ['goalie_mask_vintage', async (T) => fitWorn(T, await A.loadModel('goalie_mask_vintage'), { kind: 'mask', eye: [0.26, 0.47], mouth: 0.21, crown: 0.88 }), 'neutral'],
  ['goalie_mask_modern', async (T) => { const g = new T.Group(), m = await A.loadModel('goalie_mask_modern'); m.rotation.y = Math.PI / 2; g.add(m); return fitWorn(T, g, { kind: 'helmet', eye: [0.16, 0.54], cutBack: 0.4 }); }, 'neutral'],
  ['glasses (human-sized)', async (T) => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#2a1c16' }), add = (q, x, y, z) => { const o = new T.Mesh(q, m); o.position.set(x, y, z); g.add(o); }; for (const s of [-1, 1]) { add(new T.TorusGeometry(0.026, 0.003, 8, 32), s * 0.033, 0, 0); add(new T.BoxGeometry(0.01, 0.005, 0.005), s * 0.064, 0.008, 0); add(new T.BoxGeometry(0.005, 0.005, 0.13), s * 0.069, 0.008, -0.065); } add(new T.BoxGeometry(0.016, 0.004, 0.004), 0, 0.006, 0); return fitWorn(T, g, { kind: 'glasses', eye: [0.033 / 0.143, 0.5], depth: 0.02 }); }, 'neutral'],
  ['bowler (human-sized)', async (T) => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#5a3420', side: T.DoubleSide }), P = [[0, 0.13], [0.05, 0.125], [0.08, 0.1], [0.09, 0.05], [0.092, 0.01], [0.13, 0.005], [0.145, 0.018]].map(([a, b]) => new T.Vector2(a, b)); g.add(new T.Mesh(new T.LatheGeometry(P, 40), m)); return fitWorn(T, g, { kind: 'hat', rim: 0.06 }); }, 'neutral']];
export async function build(X) { const { THREE, V, shot, hold, makeSticky } = X, G = new THREE.Group(); const w = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: '#7fa6c8' })); w.position.set(0, 2, -1); G.add(w); Object.assign(G.userData, { indoor: true, noClouds: true, noSky: true, marks: {}, sunDir: V(-1.6, 5, 4).normalize(), fog: ['#1a2a55', 60, 200], light: { ...BP.LIGHT_UMP } }); X.addSet('t', G);
  const C = [0, 1, 2, 3, 4, 5].map(i => X.addCast(makeSticky(THREE, H.goalieSpec({ seed: 611 + i })))), at = (x, y) => V(x + G.position.x, y, 0);
  for (let n = 0; n < ITEMS.length; n++) { const [, make, ex] = ITEMS[n], M = []; for (let i = 0; i < (6); i++) M.push(X.addProp(await make(THREE)));
    shot(n, 'in', hold(n, { tg: at(0, 1.2), w: 1.5, yaw: 0, elev: 0, fov: 30 }, [], { push: 0, type: 'ws' }), (u, t) => {
      C.forEach((c, i) => { c.turn = [0, 0.5, 1, -0.5, -1, 0.25][i]; X.place(c, at([-0.36, 0.36][i % 2], [0.55, -0.15, -0.85][i >> 1]), 0, 'idle', [[-99, ex]], t, { still: true }); c.face([[-99, ex]], t); c.legs.forEach(l => { for (const k in l) if (l[k] && l[k].isObject3D) l[k].visible = false; }); c.root.updateMatrixWorld(true); wear(c, M[i]); }); }, { place: 't', noFit: true, xf: 0 }); } }
