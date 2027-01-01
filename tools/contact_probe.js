// In-page half of tools/check_contact.cjs (see the header there). Mesh-exact tests against real triangles, not boxes:
//   contactProbe.legs(t)        limbs that pass through a surface, plus where every pair of legs is on screen
//   contactProbe.contents(t)    things inside a container that poke out through its side, bottom or lid
// Needs only window.renderFrame and window.QA { scene, camera, actors, inside? }.
(() => {
  const LEG_DEPTH = 0.05, ARM_DEPTH = 0.09, POKE = 0.015;   // metres a limb / an item may go in before it counts
  const Q = () => window.QA, eps = 1e-7;

  // ---------- triangles: one BVH per geometry, rebuilt when its vertices change ----------
  const cache = new WeakMap();
  function bvhOf(g) {
    const pa = g.attributes.position; if (!pa || !g.isBufferGeometry) return null;
    const ver = (pa.isInterleavedBufferAttribute ? pa.data.version : pa.version) + ':' + (g.index ? g.index.version : 0) + ':' + g.drawRange.count; const had = cache.get(g); if (had && had.ver === ver) return had;
    const ix = g.index, all = ix ? ix.count : pa.count, from = g.drawRange.start, to = Math.min(all, g.drawRange.start + g.drawRange.count), n = Math.floor((to - from) / 3); if (n < 1) return null;
    const P = new Float32Array(n * 9), I = new Uint32Array(n * 3);
    for (let i = 0; i < n * 3; i++) { const v = ix ? ix.getX(from + i) : from + i; I[i] = v; P[i * 3] = pa.getX(v); P[i * 3 + 1] = pa.getY(v); P[i * 3 + 2] = pa.getZ(v); }
    const order = new Uint32Array(n), C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { order[i] = i; for (let a = 0; a < 3; a++) C[i * 3 + a] = (P[i * 9 + a] + P[i * 9 + 3 + a] + P[i * 9 + 6 + a]) / 3; }
    const nodes = [];   // [min xyz, max xyz, left | -1, right | start, count]
    const build = (s, e) => { const b = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30], cb = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30];
      for (let i = s; i < e; i++) { const t = order[i]; for (let a = 0; a < 3; a++) { for (let k = 0; k < 3; k++) { const v = P[t * 9 + k * 3 + a]; if (v < b[a]) b[a] = v; if (v > b[a + 3]) b[a + 3] = v; } const c = C[t * 3 + a]; if (c < cb[a]) cb[a] = c; if (c > cb[a + 3]) cb[a + 3] = c; } }
      const id = nodes.length; nodes.push(null); let ax = 0; for (let a = 1; a < 3; a++) if (cb[a + 3] - cb[a] > cb[ax + 3] - cb[ax]) ax = a;
      const mid = (cb[ax] + cb[ax + 3]) / 2; let m = s; if (e - s > 6 && cb[ax + 3] - cb[ax] > 1e-9) for (let i = s; i < e; i++) if (C[order[i] * 3 + ax] < mid) { const q = order[i]; order[i] = order[m]; order[m++] = q; }
      if (m === s || m === e) { nodes[id] = [...b, -1, s, e - s]; return id; }
      const l = build(s, m), r = build(m, e); nodes[id] = [...b, l, r, 0]; return id; };
    build(0, n); const out = { ver, P, I, n, order, nodes, box: nodes[0].slice(0, 6), comp: null }; cache.set(g, out); return out;
  }
  // every hit of the segment a -> b (local space): [fraction, triangle, front face?]
  function segHits(B, a, b, out, first = false) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], inv = d.map((x) => 1 / (Math.abs(x) < 1e-12 ? 1e-12 : x)), st = [0]; let far = 1;
    while (st.length) { const N = B.nodes[st.pop()]; let t0 = 0, t1 = far;
      for (let k = 0; k < 3; k++) { let u = (N[k] - 1e-6 - a[k]) * inv[k], v = (N[k + 3] + 1e-6 - a[k]) * inv[k]; if (u > v) { const q = u; u = v; v = q; } if (u > t0) t0 = u; if (v < t1) t1 = v; } if (t0 > t1) continue;
      if (N[6] >= 0) { st.push(N[6], N[7]); continue; }
      for (let i = N[7]; i < N[7] + N[8]; i++) { const T = B.order[i], o = T * 9, P = B.P, e1 = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], e2 = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]];
        const px = d[1] * e2[2] - d[2] * e2[1], py = d[2] * e2[0] - d[0] * e2[2], pz = d[0] * e2[1] - d[1] * e2[0], det = e1[0] * px + e1[1] * py + e1[2] * pz; if (Math.abs(det) < 1e-14) continue;
        const f = 1 / det, s = [a[0] - P[o], a[1] - P[o + 1], a[2] - P[o + 2]], u = f * (s[0] * px + s[1] * py + s[2] * pz); if (u < -eps || u > 1 + eps) continue;
        const qx = s[1] * e1[2] - s[2] * e1[1], qy = s[2] * e1[0] - s[0] * e1[2], qz = s[0] * e1[1] - s[1] * e1[0], v = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (v < -eps || u + v > 1 + eps) continue;
        const t = f * (e2[0] * qx + e2[1] * qy + e2[2] * qz); if (t < 0 || t > far) continue; if (first) { far = t; out[0] = [t, T, det > 0]; } else out.push([t, T, det > 0]); } }
    return out;
  }
  // loose parts of a geometry (sets are merged by material, so one mesh can hold the crate, its lid and the lamp)
  function partsOf(B) {
    if (B.comp) return B.comp; const id = new Map(), up = []; const find = (x) => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; };
    const V = new Uint32Array(B.n * 3); for (let i = 0; i < B.n * 3; i++) { const k = `${Math.round(B.P[i * 3] * 5e3)},${Math.round(B.P[i * 3 + 1] * 5e3)},${Math.round(B.P[i * 3 + 2] * 5e3)}`; let v = id.get(k); if (v === undefined) { v = up.length; up.push(v); id.set(k, v); } V[i] = v; }
    for (let t = 0; t < B.n; t++) { const a = find(V[t * 3]); up[find(V[t * 3 + 1])] = a; up[find(V[t * 3 + 2])] = find(a); }
    const list = [], num = new Map(), of = new Uint32Array(B.n), edge = new Map();
    for (let t = 0; t < B.n; t++) { const r = find(V[t * 3]); let c = num.get(r); if (c === undefined) { c = list.length; num.set(r, c); list.push({ tris: [], box: [1e30, 1e30, 1e30, -1e30, -1e30, -1e30], open: false }); } of[t] = c; const L = list[c]; L.tris.push(t);
      for (let k = 0; k < 9; k++) { const v = B.P[t * 9 + k], a = k % 3; if (v < L.box[a]) L.box[a] = v; if (v > L.box[a + 3]) L.box[a + 3] = v; }
      for (let k = 0; k < 3; k++) { const p = V[t * 3 + k], q = V[t * 3 + (k + 1) % 3]; if (p === q) continue; const e = p < q ? p + '_' + q : q + '_' + p; edge.set(e, (edge.get(e) || 0) + 1); } }
    for (const [e, k] of edge) { const L = list[of2(e)]; L.ne = (L.ne || 0) + 1; if (k === 1) L.nb = (L.nb || 0) + 1; }
    for (const L of list) L.open = L.nb > 0 && L.nb / L.ne < 0.6;   // an open shell has a rim; where nearly every edge is loose the facets are just not joined up (leaves)
    function of2(e) { return num.get(find(+e.split('_')[0])); }
    return (B.comp = { list, of });
  }

  // ---------- what is in the shot ----------
  const vis = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const flag = (o, k) => { for (; o; o = o.parent) if (o.userData[k]) return true; return false; };
  const wades = (m) => /water|splash|snow|puddle|sea$/i.test(m.name) || flag(m, 'wade') || [].concat(Q().wade || []).some((w) => { for (let o = m; o; o = o.parent) if (o === w) return true; return false; });
  const M4 = () => new (Q().camera.matrixWorld.constructor)(), V3 = (...a) => new (Q().camera.position.constructor)(...a);
  const ap = (m, p) => { const e = m.elements; return [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]]; };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const wbox = (m, b) => { const o = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30]; for (let i = 0; i < 8; i++) { const p = ap(m, [b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]]); for (let a = 0; a < 3; a++) { o[a] = Math.min(o[a], p[a]); o[a + 3] = Math.max(o[a + 3], p[a]); } } return o; };
  const touch = (a, b, g = 0) => a[0] - g <= b[3] && b[0] - g <= a[3] && a[1] - g <= b[4] && b[1] - g <= a[4] && a[2] - g <= b[5] && b[2] - g <= a[5];
  const mat0 = (m) => (Array.isArray(m.material) ? m.material[0] : m.material);
  function actorsNow() { const q = Q(), a = (typeof q.actors === 'function' ? q.actors() : q.actors) || []; return a.filter((x) => x && x.root && vis(x.root)); }
  // solids: visible meshes as { m, B, mat (world), inv, box }, instanced meshes one entry per copy
  function solids(actors, near) {
    const own = new Set(actors.map((a) => a.root)), out = [], tmp = M4();
    const walk = (o) => { if (!o.visible || own.has(o) || o.userData.noContact) return; if (o.isMesh && !o.isSprite && !o.userData.ink && !o.isSkinnedMesh) add(o); for (const c of o.children) walk(c); };
    const add = (m) => { const mt = mat0(m); if (!mt || mt.visible === false || (mt.transparent && mt.opacity < 0.5) || mt.blending === 2 || mt.depthWrite === false || m.userData.noDepth || mt.isShaderMaterial && mt.side === 1) return; const B = bvhOf(m.geometry); if (!B) return;
      const one = (mw) => { const box = wbox(mw, B.box); if (near && !near.some((n) => touch(n, box))) return; out.push({ m, B, mat: mw, inv: mw.clone().invert(), box }); };
      if (m.isInstancedMesh) { for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, tmp); one(m.matrixWorld.clone().multiply(tmp)); } } else one(m.matrixWorld); };
    walk(Q().scene); return out;
  }
  const seg = (S, a, b, first) => segHits(S.B, ap(S.inv, a), ap(S.inv, b), [], first);
  function screen(p) { const c = Q().camera, v = V3(...p).project(c); return [v.x, v.y, v.z]; }
  const onScreen = (p, g = 0) => { const s = screen(p); return s[2] < 1 && Math.abs(s[0]) < 1 + g && Math.abs(s[1]) < 1 + g; };
  // is the world point p seen by the camera (nothing solid more than `slack` in front of it)?
  function seen(p, S, slack = 0.05) { if (!onScreen(p)) return false; const c = Q().camera.position.toArray(), d = dist(c, p), e = lerp(c, p, Math.max(0, 1 - slack / d)), bx = [0, 1, 2].map((i) => Math.min(c[i], e[i])).concat([0, 1, 2].map((i) => Math.max(c[i], e[i])));
    for (const s of S) if (touch(bx, s.box) && seg(s, c, e, true).length) return false; return true; }
  function name(s, part) { const m = s.m; let g = m.name && m.name !== 'merged' ? m.name : ''; for (let o = m.parent; !g && o; o = o.parent) if (o.name) g = o.name; const mt = mat0(m), b = part ? wbox(s.mat, part.box) : s.box;
    return `${g || 'object'} ${mt.color ? '#' + mt.color.getHexString() : ''} ${[0, 1, 2].map((i) => (b[i + 3] - b[i]).toFixed(2)).join('x')} m`; }

  // ---------- limbs ----------
  // each limb as a line of points from the hip / shoulder to the ankle / wrist
  function limbs(a) { const out = [], push = (kind, pts) => out.push({ kind, pts });
    const bones = {}; a.root.traverse((o) => { if (o.isBone || o.name.startsWith('Bip01')) bones[o.name.replace(/^Bip01[_ ]/, '')] = o; });
    if (bones.L_Thigh) { for (const s of ['L', 'R']) for (const [kind, ch] of [['leg', ['Thigh', 'Calf', 'Foot']], ['arm', ['UpperArm', 'Forearm', 'Hand']]]) { const p = ch.map((n) => bones[s + '_' + n]).filter(Boolean).map((b) => b.getWorldPosition(V3()).toArray()); if (p.length > 1) push(kind, p.flatMap((q, i) => i ? [lerp(p[i - 1], q, 0.5), q] : [q])); } return out; }
    if (a.limbs) { for (const l of a.limbs()) push(l.kind, l.pts.map((p) => (p.toArray ? p.toArray() : p))); return out; }
    // noodle tubes (sticky.js makeTube: 11 rings of 9 points): their centre line. Legs start below the shoulders.
    a.root.traverse((o) => { const T = o.userData.tube; if (!T || !vis(o)) return; const pa = T.geo.attributes.position, rad = 9, n = pa.count / rad; if (n !== 11) return; const pts = [];
      for (let i = 0; i < n; i++) { let c = [0, 0, 0]; for (let j = 0; j < rad - 1; j++) { const k = i * rad + j; c = [c[0] + pa.getX(k), c[1] + pa.getY(k), c[2] + pa.getZ(k)]; } pts.push(ap(o.matrixWorld, c.map((v) => v / (rad - 1)))); }
      const y0 = c0(T); push(y0 < 0.95 ? 'leg' : 'arm', pts); });
    function c0(T) { return T.geo.attributes.position.getY(0); }
    return out; }

  function legs(t) {
    window.NODRAW = 1; window.renderFrame(t); const q = Q(); q.scene.updateMatrixWorld(true); q.camera.updateMatrixWorld(true);
    const A = actorsNow(), L = A.map((a) => limbs(a)), near = [], view = [];
    A.forEach((a, i) => { for (const l of L[i]) { const b = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30]; for (const p of l.pts) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], p[k]); b[k + 3] = Math.max(b[k + 3], p[k]); } l.box = b; const sy = l.pts.map(screen); l.size = Math.hypot(sy[0][0] - sy[sy.length - 1][0], sy[0][1] - sy[sy.length - 1][1]) / 2; l.on = sy.some((q) => q[2] < 1 && Math.abs(q[0]) < 1 && Math.abs(q[1]) < 1) && l.size > 0.03; if (l.on) near.push(b); } });
    if (!near.length) return { hits: [], view };
    const S = solids(A, near), hits = []; let all = null; const world = () => (all = all || solids(A));
    A.forEach((a, i) => { const held = new Set(); for (const h of [].concat(a.touch || [])) h && h.traverse((o) => held.add(o));   // touch: things this person really holds or wears right now
      const lp = L[i].filter((l) => l.kind === 'leg' && l.on).flatMap((l) => l.pts).filter((p) => onScreen(p)).map(screen); if (lp.length) view.push({ who: a.name, x0: Math.min(...lp.map((p) => p[0])), x1: Math.max(...lp.map((p) => p[0])), y0: Math.min(...lp.map((p) => p[1])), y1: Math.max(...lp.map((p) => p[1])), near: S.length });
      for (const l of L[i]) { if (!l.on) continue; const cum = [0]; for (let k = 1; k < l.pts.length; k++) cum.push(cum[k - 1] + dist(l.pts[k - 1], l.pts[k])); const len = cum[cum.length - 1];
        for (const s of S) { if (held.has(s.m) || !touch(l.box, s.box) || wades(s.m) || Math.max(...[0, 1, 2].map((k) => s.box[k + 3] - s.box[k])) < 0.12) continue; const X = [];   // wade: water, long grass, snow; tiny loose bits (mud, coins, sparks) are not obstacles
          for (let k = 1; k < l.pts.length; k++) for (const [f, tri] of seg(s, l.pts[k - 1], l.pts[k])) X.push({ at: cum[k - 1] + f * dist(l.pts[k - 1], l.pts[k]), p: lerp(l.pts[k - 1], l.pts[k], f), tri });
          if (!X.length) continue; X.sort((x, y) => x.at - y.at);
          for (const x of X) { const end = len - x.at, lim = l.kind === 'arm' ? ARM_DEPTH : LEG_DEPTH; if (end < lim || x.at < (l.kind === 'arm' ? 0.03 : 0.05)) continue;   // a sole on the floor, a hand on a table, a hip on a seat
            if (!seen(x.p, world())) continue; hits.push({ who: a.name, kind: l.kind, size: l.size, what: name(s), key: `${a.name}|${l.kind}|${s.m.uuid}`, depth: Math.min(end, x.at), p: x.p, s: screen(x.p) }); break; } } } });
    return { hits, view }; }

  // ---------- containers and what is in them ----------
  const leafy = (m) => { const c = mat0(m).color; return !!c && c.g > c.r * 1.5 && c.g > c.b * 1.5; };
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]];
  const inOf = (o, root) => { for (; o; o = o.parent) if (o === root) return true; return false; };
  function contents(t, opt = {}) {
    window.NODRAW = 1; window.renderFrame(t); const q = Q(); q.scene.updateMatrixWorld(true); q.camera.updateMatrixWorld(true);
    const cam = q.camera, A = actorsNow(), S = solids(A), hits = [], px = (d) => 1 / Math.max(0.05, d * Math.tan(cam.fov * Math.PI / 360)), cp = cam.position.toArray();
    const pairs = ((typeof q.inside === 'function' ? q.inside() : q.inside) || []).filter((p) => p && p.item && p.container && vis(p.item) && vis(p.container));
    // edges of one loose part, in world space (long ones first, at most 500)
    const edgesOf = (s, part) => { if (!part.E) { const E = new Map(), P = s.B.P; for (const tr of part.tris) for (let k = 0; k < 3; k++) { const a = tr * 9 + k * 3, b = tr * 9 + ((k + 1) % 3) * 3, p = [P[a], P[a + 1], P[a + 2]], r = [P[b], P[b + 1], P[b + 2]], n = [p, r].map((v) => v.map((x) => Math.round(x * 5e3)).join()).sort().join('|'); if (!E.has(n)) E.set(n, [p, r]); } const L = [...E.values()].sort((x, y) => dist(...y) - dist(...x)), st = Math.max(1, Math.ceil(L.length / 500)); part.E = L.filter((_, i) => i % st === 0); }
      return part.E.map(([a, b]) => [ap(s.mat, a), ap(s.mat, b)]); };
    for (const s of S) { const d0 = Math.max(0.2, dist(cp, [0, 1, 2].map((i) => Math.max(s.box[i], Math.min(s.box[i + 3], cp[i]))))); if (d0 > 14) continue; const decl = pairs.filter((p) => inOf(s.m, p.item));
      if (s.B.n > 60000) continue; const parts = partsOf(s.B); if (parts.list.length > 4000) continue;
      for (const part of parts.list) { const b = wbox(s.mat, part.box), sz = [0, 1, 2].map((i) => b[i + 3] - b[i]), big = Math.max(...sz), c = [0, 1, 2].map((i) => (b[i] + b[i + 3]) / 2); if (big < 0.03 || big > 1.6 || part.tris.length < 2) continue;
        if (!onScreen(c, 0.1) || big * px(dist(cp, c)) < 0.05) continue;   // too small on screen to see
        const nearS = S.filter((o) => o !== s && o.m.material !== s.m.material && touch(b, o.box, 1.2)); let walls = new Map(), n = 0;   // boards of one crate share a material and overlap on purpose
        if (decl.length) { for (const o of nearS) if (decl.some((p) => inOf(o.m, p.container))) walls.set(o, null); }
        else { for (const d of DIRS) { const e = [0, 1, 2].map((i) => c[i] + d[i] * 1.0); let best = null;
            for (const o of nearS) for (const [f, tri, front] of seg(o, c, e)) { const cm = partsOf(o.B), pi = cm.of[tri]; if (o === s && cm.list[pi] === part) continue; if (!best || f < best.f) best = { f, o, pi, front, open: cm.list[pi].open }; }
            // the wall must face the item (an inner wall) or belong to an open shell: an item buried in a solid block is how sets are built
            if (best && (best.front || best.open)) { n++; if (!walls.has(best.o)) walls.set(best.o, new Set()); walls.get(best.o).add(best.pi); } }
          const ws = [...walls.keys()]; if (n < 5 || !ws.every((o) => o.m.parent === ws[0].m.parent || o.m.material === ws[0].m.material)) continue;   // one thing has to surround it on four sides and below
          const cb = [...walls].flatMap(([o, ps]) => [...ps].map((i) => wbox(o.mat, partsOf(o.B).list[i].box))).reduce((x, y) => x.map((v, i) => i < 3 ? Math.min(v, y[i]) : Math.max(v, y[i]))), cs = [0, 1, 2].map((i) => cb[i + 3] - cb[i]);
          if (cs.every((v, i) => Math.abs(v - sz[i]) < 0.12 * Math.max(v, sz[i]))) continue;   // twins wound round each other (rope strands, leaves)
          if (leafy(s.m) && ws.some((w) => leafy(w.m))) continue;   // leaves of one plant
          if (Math.min(...cs) < 0.06 || Math.max(...cs) > 2.5) continue;   // a leaf or a rope is not a container, nor is a room
          if (b[0] < cb[0] && b[3] > cb[3] && b[2] < cb[2] && b[5] > cb[5]) { if (sz[1] < cs[1] * 0.35) continue; }   // a rim, band or lid that goes all the way round it
          // a closed lid counts as a wall too
          if (c[1] < cb[4]) for (const o of nearS) { if (walls.has(o)) continue; const h = seg(o, c, [c[0], cb[4] + 0.06, c[2]], true)[0]; if (h) walls.set(o, new Set([partsOf(o.B).of[h[1]]])); } }
        let worst = null; for (const [p0, p1] of edgesOf(s, part)) { const D = dist(p0, p1); if (D < 1e-4) continue;
          for (const [o, ok] of walls) for (const [f, tri] of seg(o, p0, p1)) { if (ok && !ok.has(partsOf(o.B).of[tri])) continue; const x = lerp(p0, p1, f); 
            for (const end of [p0, p1]) { const out = dist(x, end); if (out < POKE || (worst && out <= worst.out)) continue; const tip = lerp(x, end, Math.min(1, 0.02 / out)); if (outside(end, c, o, ok) && seen(end, S, 0.004) ) worst = { out, x: tip, o, tri }; } } }
        if (worst) hits.push({ item: name(s, part), box: name(worst.o, partsOf(worst.o.B).list[partsOf(worst.o.B).of[worst.tri]]), key: `${s.m.uuid}|${s.B.comp.list.indexOf(part)}|${worst.o.m.uuid}`, out: worst.out, declared: decl.length > 0, p: worst.x, s: screen(worst.x) }); } }
    // the end point is on the far side of the wall from the middle of the item
    function outside(p, c, o, ok) { let k = 0; const cm = partsOf(o.B); for (const [, tri] of seg(o, c, p)) if (!ok || ok.has(cm.of[tri])) k++; return k % 2 === 1 || (k > 0 && !cm.list.some((x) => x.open)); }
    return { hits }; }
  window.contactProbe = { legs, contents, kit: { bvhOf, solids, seg, seen, onScreen, screen, actorsNow, limbs, wbox, touch, ap, lerp, dist, vis, flag, mat0, name, V3 } };   // kit: used by hold_probe.js
})();
