// one framing per second (t = index + 0.5): 0-9 village, 10-15 lounge, 16-23 alley
import * as CB from '../cricket1981b.js';
export async function build(X) {
  const { THREE, V, place, S } = X, only = window.ONLY; const T0 = performance.now(), sets = {};
  for (const [n, f] of [['village', 'villageGreen'], ['lounge', 'lounge'], ['alley', 'alley']]) { const t = performance.now(); sets[n] = X.addSet(n, await CB[f](X)); let tri = 0, calls = 0; sets[n].traverse(o => { if (o.isMesh) { const g = o.geometry; calls++; tri += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1); } }); console.error(n, Math.round(performance.now() - t), 'ms', Math.round(tri), 'tris', calls, 'meshes'); }
  const mk = (o) => X.addCast(X.makeSticky(THREE, o));
  const bat = mk({ costume: { base: '#f4ecd8', vest: '#c8402e' }, limbs: '#f4ecd8', hat: 'none', hair: '#8a4a22' }), bow = mk({ costume: { base: '#5a7ac0' }, hat: 'none', hair: '#2a1a14' });
  const pm = mk({ costume: { base: '#2a3a6a', shirt: '#ffffff' }, limbs: '#2a3a6a', hat: 'none', hair: '#8a8a94' }), bb = mk({ costume: { base: '#ffffff', vstripes: '#c8302e' }, limbs: '#ffffff', hat: 'none', hair: '#3a2416' });
  const N = (set, env, p, l, fov, act, o = {}) => { const g = sets[set], w = (a) => V(...a).add(g.position); X.shot(S.length, env, () => ({ p: w(p), l: w(l), fov }), (u, t) => act && act(g, w, t), { place: set, noFit: true, dofType: o.d || 'ws', ...o }); };
  const vg = (g, w, t) => { place(bat, w([0.45, 0, -3]), 0.3, 'idle', 'neutral', t); place(bow, w([-0.4, 0, 4]), Math.PI - 0.1, 'idle', 'neutral', t); }, v1 = (g, w, t) => place(bat, w([0.45, 0, -3]), 0.3, 'idle', 'neutral', t);
  N('village', 'day', [-0.3, 1.5, 3], [0.2, 1.7, -4], 42, v1);          // 0
  N('village', 'day', [1.6, 0.9, 8], [-0.4, 2.2, -4], 44, vg);          // 1
  N('village', 'day', [-7, 1.6, 1], [8, 2.0, 0], 44, vg);               // 2
  N('village', 'day', [0.5, 0.35, -2.1], [0.05, 0.42, -4], 36, null, { d: 'cu' });   // 3 wicket
  N('village', 'day', [-4, 2.2, 6], [5, 2.6, -12], 44, v1);             // 4 pub
  N('village', 'day', [3, 5.5, 11], [0, 1.6, -6], 50, vg);              // 5 crane
  N('village', 'day', [4, 1.5, -6], [-3.4, 1.4, -12.6], 40);              // 6 villagers close
  N('village', 'day', [5, 1.5, -1], [14, 1.6, 2.5], 42);                // 7 cart
  N('village', 'day', [0, 1.5, -8], [0.2, 1.6, 5], 42, vg);             // 8 toward +z
  N('village', 'day', [7, 1.6, 0], [-9, 2.2, -2], 44, vg);              // 9 toward -x
  const lg = (g, w, t) => place(pm, w([0, 0, -1]), 0, 'hips', 'angry', t);
  N('lounge', 'in', [0.15, 1.45, 4.2], [-0.1, 1.2, -1], 42, lg);        // 10 wide
  N('lounge', 'in', [0.1, 1.55, 1.9], [0, 1.5, -1], 40, lg, { d: 'ms' });   // 11 mid
  N('lounge', 'in', [1.4, 1.5, 2.4], [-0.55, 1.05, -0.9], 42, lg);      // 12 three-quarter with the tv
  N('lounge', 'in', [-0.2, 0.95, 0.85], [-0.86, 0.76, -0.3], 34, null, { d: 'insert' }); // 13 tv close
  N('lounge', 'in', [-1.3, 1.5, 2.2], [0.6, 1.2, -1.6], 44, lg);        // 14 from the left
  N('lounge', 'in', [0.2, 1.2, 0.6], [0.95, 0.8, -1.6], 40);            // 15 tea
  const al = (g, w, t) => { place(bb, w([0.4, 0, -2]), 0, 'idle', 'neutral', t); g.userData.roll(0.05, 1.4 - (t % 1) * 2); };
  N('alley', 'in', [-0.2, 0.5, 3.2], [0.2, 1.25, -3], 44, al);          // 16 low
  N('alley', 'in', [1.5, 1.5, 2.4], [0.1, 1.2, -3], 46, al);            // 17 three-quarter
  N('alley', 'in', [0, 0.35, -8], [0, 0.5, -12], 40, (g) => g.userData.roll(0.05, -10.4)); // 18 pins
  N('alley', 'in', [0, 0.35, -8], [0, 0.5, -12], 40, (g, w, t) => { g.userData.strike((t % 1) * 0.7); }); // 19 strike
  N('alley', 'in', [0.6, 1.5, 6.2], [-0.2, 1.3, -4], 48, al);           // 20 wide
  N('alley', 'in', [0.3, 1.3, 4.6], [-1.2, 0.6, 2.6], 44);              // 21 ball return
  N('alley', 'in', [-1.7, 1.3, 1.6], [1.0, 1.3, -3.4], 44, al);         // 22 from the left
  N('alley', 'in', [0.2, 0.18, 1.2], [0.3, 0.9, -3], 46, al);           // 23 lane level
  for (let i = 0; i < 2; i++) S.push({ ...S[i ? 16 : 1], t: S.length, camf: ((f, j) => (u) => { const c = f(u); const d = u * 0.6; c.p.x += d; c.l.x += d; return c; })(S[i ? 16 : 1].camf, i) });  // 24, 25 glides (shimmer check)
}
