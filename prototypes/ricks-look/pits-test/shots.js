// pits1998 test shots, one every 2 s. A plain box stands in for the car.
export async function build(X) { const { THREE: T, V, PITS } = X;
  const G = X.addSet('pits', await PITS.buildPits(X)), m = G.userData.marks; window.PITSG = G;
  const mk = (i, base, coat, o = {}) => X.addCast(X.makeSticky(T, { seed: 40 + i, hat: 'none', costume: { base, ...(coat ? { coat } : {}) }, ...o }));
  const RED = mk(1, '#dc1f26', null, { hair: '#3a2416' }), RED2 = mk(2, '#dc1f26', null, { hair: '#1f1a22' }), OFF = mk(3, '#f4f3ef', '#1c2f73', { hair: '#c8c4bc' }), SIL = mk(4, '#c3ccd8', null, { hair: '#e0a83a' });
  const car = (c) => { const g = new T.Group(), M = (k) => new T.MeshStandardMaterial({ color: k, roughness: 0.5 }), b = (w, h, d, x, y, z, k) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), M(k)); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); }; b(3.4, 0.4, 0.8, 0, 0.42, 0, c); b(0.5, 0.06, 1.7, 2.0, 0.2, 0, '#ffffff'); b(0.4, 0.5, 1.0, -2, 0.8, 0, c); for (const x of [-1.5, 1.4]) for (const z of [-0.75, 0.75]) { const w = new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 0.36, 24).rotateX(Math.PI / 2), M('#26262e')); w.position.set(x, 0.33, z); w.castShadow = true; g.add(w); } return X.addProp(g); };
  const A = car('#dc1f26'), B = car('#c3ccd8');
  const put = (c, x, z, ry, pose, ex, t, y = 0) => X.place(c, X.wp(G, V(x, y, z)), ry, pose, ex, t), at = (o, x, z, ry = 0) => { o.visible = true; o.position.copy(X.wp(G, V(x, 0, z))); o.rotation.y = ry; };
  const S = [
    ['laneR', V(-9, 1.0, 8.4), V(3, 1.7, 7.4), 42, (t) => { at(A, 3.5, 6.2); put(RED, 1.9, 9.6, -2, 'idle', 'grin', t); put(RED2, -3.6, 9.9, 0.6, 'idle', 'neutral', t); }],
    ['laneLow', V(-4.6, 0.32, 7.2), V(3, 0.95, 7.0), 46, (t) => { at(A, 5.2, 6.4); put(RED, 3.2, 9.2, -1.6, 'idle', 'shock', t); }],
    ['laneBack', V(11, 1.5, 8.6), V(-2, 1.4, 7.2), 42, (t) => { at(A, 1.6, 6.3); put(OFF, 3.4, 9.7, 1.5, 'idle', 'neutral', t); }],
    ['track', V(-9, 1.2, -5.6), V(4, 2.2, 1.0), 48, (t) => { at(B, 2.4, -3.2); at(A, 7, 6.2); }],
    ['hero', V(12.6, 1.7, 5.6), V(12, 1.75, 14), 44, (t) => { put(RED, 10.9, 10.6, 3.3, 'idle', 'grin', t); put(RED2, 13.3, 11.2, 2.9, 'idle', 'neutral', t); }],
    ['wall', V(9.6, 1.75, 9.4), V(12.6, 1.45, 3.6), 42, (t) => { put(RED, 11.35, 4.25, 2.8, 'idle', 'neutral', t, 0.13); put(RED2, 14.6, 5.2, -0.4, 'idle', 'shock', t); }],
    ['high', V(-13, 15, -13), V(2.4, 0, 3.6), 42, (t) => { at(A, 2.4, 6.4); at(B, 5.5, -3.4); put(RED, 4, 9.6, -1, 'idle', 'grin', t); }],
    ['top', V(0.01, 25, 3.2), V(0, 0, 2.6), 42, (t) => { G.userData.gantry(false); at(A, 1.8, 6.4); at(B, -5.5, -3.2); put(RED, 3.4, 9.4, 0, 'idle', 'grin', t); }],
    ['stand', V(-3, 1.8, 2.2), V(3, 3.6, -20), 48, (t) => { at(B, 3.0, -4.2); }],
    ['wide', V(-26, 7.2, 1.2), V(4, 1.2, 3.8), 46, (t) => { at(A, -12, 6.2); at(B, -8, -3.4); }],
    ['entry', V(-32, 9, -4), V(-66, 0, 2.5), 48, (t) => { at(A, -50, 5.4); at(B, -70, -4); }],
    ['inside', V(13.6, 1.6, 16.8), V(8.6, 1.3, 5), 50, (t) => { put(RED, 11.4, 13.6, 0.4, 'idle', 'grin', t, 0.03); at(A, 10.4, 9.0); }],
    ['garage', V(11.0, 1.6, 12.2), V(13.4, 1.3, 17.6), 50, (t) => { put(RED2, 12.4, 15.2, 3.4, 'idle', 'neutral', t, 0.03); }],
    ['box', V(6.4, 1.5, 10.4), V(13.5, 1.5, 9.2), 44, (t) => { at(A, 12, 9.4); put(RED, 9.9, 10.9, -1.5, 'idle', 'grin', t); put(RED2, 9.8, 8.0, -1.4, 'idle', 'neutral', t); }],
    ['back2', V(16.5, 1.5, 9.8), V(1, 2.4, 6.6), 46, (t) => { G.userData.setClock('0:25'); G.userData.setLights(3); at(A, 11.6, 9.4); put(RED, 9.2, 7.6, 1.6, 'idle', 'shock', t); }],
    ['far', V(-6, 1.6, -3.2), V(70, 3.6, -3.4), 40, (t) => { at(B, 14, -4.4); }],
  ];
  S.forEach(([n, p, l, fov, act], i) => X.shot(i * 2, 'rain', () => ({ p: X.wp(G, p), l: X.wp(G, l), fov }), (u, t) => { act(t); if (n !== 'top') G.userData.gantry(true); }, { place: 'pits', noFit: true }));
}
