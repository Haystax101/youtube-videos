// In-page half of tools/check_hold.cjs (see the header there): what every small loose thing in the picture touches at time t. Needs contact_probe.js.
(() => {
  const K = window.contactProbe.kit, { dist, touch, lerp } = K, BIG = 1.3, NEAR = 0.02, GRIP = 0.03, FAR = 9;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  function onTri(p, a, b, c) {   // nearest point of a triangle (Ericson)
    const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return a;
    const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b; const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return add(a, ab, d1 / (d1 - d3));
    const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c; const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return add(a, ac, d2 / (d2 - d6));
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return add(b, sub(c, b), (d4 - d3) / (d4 - d3 + d5 - d6)); const q = 1 / (va + vb + vc); return add(add(a, ab, vb * q), ac, vc * q); }
  // distance from a world point to a mesh's surface, if it is under `max`
  function gapTo(S, p, max) { const P = S.B.P, N = S.B.nodes; let best = max; const st = [0], e = S.mat.elements, sc = Math.hypot(e[0], e[1], e[2]) || 1, l = K.ap(S.inv, p), L = () => best / sc;
    while (st.length) { const n = N[st.pop()]; let d = 0; for (let k = 0; k < 3; k++) { const q = Math.max(n[k] - l[k], 0, l[k] - n[k + 3]); d += q * q; } if (d > L() * L() * 4) continue; if (n[6] >= 0) { st.push(n[6], n[7]); continue; }
      for (let i = n[7]; i < n[7] + n[8]; i++) { const o = S.B.order[i] * 9, t = onTri(l, [P[o], P[o + 1], P[o + 2]], [P[o + 3], P[o + 4], P[o + 5]], [P[o + 6], P[o + 7], P[o + 8]]), D = dist(K.ap(S.mat, t), p); if (D < best) best = D; } } return best; }
  // hands: rigged people by their finger bones (thumb apart from the rest), stick figures by the ball at the end of the arm
  function hands(a) { const out = [], b = {}; a.root.traverse((o) => { if (o.isBone || o.name.startsWith('Bip01')) b[o.name.replace(/^Bip01[_ ]/, '')] = o; }); const at = (o) => o.getWorldPosition(K.V3()).toArray();
    if (b.L_Hand) { for (const s of ['L', 'R']) { const f = (i) => ['', '1', '2'].map((j) => b[`${s}_Finger${i}${j}`]).filter(Boolean).map(at); out.push({ s, c: at(b[s + '_Finger2'] || b[s + '_Hand']), thumb: f(0), fingers: [1, 2, 3, 4].flatMap(f), r: 0.012 }); } return out; }
    for (const l of K.limbs(a)) if (l.kind === 'arm') { const c = l.pts[l.pts.length - 1]; out.push({ s: '', c, ball: true, r: 0.045 }); } return out; }
  const rootOf = (m, A) => { let g = m; for (let o = m; o && o !== window.QA.scene; o = o.parent) { if (A.has(o)) return null; if (o.userData.propRoot) return o; const q = boxOf(o); if (q && Math.max(q[3] - q[0], q[4] - q[1], q[5] - q[2]) < BIG) g = o; else break; } return g; };
  let bx = new Map(); function boxOf(o) { if (bx.has(o)) return bx.get(o); let b = null; o.traverseVisible((m) => { if (!m.isMesh || m.userData.ink || m.isSkinnedMesh) return; const B = K.bvhOf(m.geometry); if (!B) return; const w = K.wbox(m.matrixWorld, B.box); b = b ? b.map((v, i) => (i < 3 ? Math.min(v, w[i]) : Math.max(v, w[i]))) : w; }); bx.set(o, b); return b; }
  const ids = new WeakMap(); let nid = 0; const idOf = (o) => { if (!ids.has(o)) ids.set(o, ++nid); return ids.get(o); };
  const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  function points(L, most) { const out = []; for (const s of L) { const P = s.B.P, n = s.B.n, st = Math.max(1, Math.floor(n * L.length / most)); for (let i = 0; i < n; i += st) { const o = i * 9, v = [0, 3, 6].map((k) => K.ap(s.mat, [P[o + k], P[o + k + 1], P[o + k + 2]])); out.push(v[0], [0, 1, 2].map((k) => (v[0][k] + v[1][k] + v[2][k]) / 3)); } } return out; }
  const near = (pts, S) => pts.some((p) => { for (const s of S) { const b = s.box; if (p[0] < b[0] - NEAR || p[0] > b[3] + NEAR || p[1] < b[1] - NEAR || p[1] > b[4] + NEAR || p[2] < b[2] - NEAR || p[2] > b[5] + NEAR) continue; if (gapTo(s, p, NEAR) < NEAR) return true; } return false; });
  const label = (g, L) => { let n = g.name; for (let o = g; !n && o; o = o.parent) n = o.userData.name || o.name; const big = L.reduce((x, y) => (x.B.n > y.B.n ? x : y)), m = K.mat0(big.m), b = boxOf(g); return `${n || 'thing'} ${m.color ? '#' + m.color.getHexString() : ''} ${[0, 1, 2].map((i) => Math.round((b[i + 3] - b[i]) * 100)).join('x')} cm`; };
  // pictures laid over the scene (labels, arrows, count numbers) are not things: unlit and always on top, or marked userData.graphic
  const graphic = (g) => K.flag(g, 'graphic') || K.flag(g, 'noHold') || (() => { let all = true, n = 0; g.traverseVisible((m) => { if (!m.isMesh) return; n++; const t = K.mat0(m); if (!(t && (t.depthTest === false || m.renderOrder >= 900))) all = false; }); return n > 0 && all; })();
  function hold(t) {
    window.NODRAW = 1; window.renderFrame(t); const Q = window.QA; Q.scene.updateMatrixWorld(true); Q.camera.updateMatrixWorld(true); bx = new Map();
    const A = K.actorsNow(), own = new Set(A.map((a) => a.root)), S = K.solids(A), G = new Map(), fly = new Set([].concat((typeof Q.flying === 'function' ? Q.flying() : Q.flying) || []).filter(Boolean)), out = [], cam = Q.camera.position.toArray();
    for (const s of S) { if (s.m.isInstancedMesh) continue; const g = rootOf(s.m, own); if (!g) continue; const b = boxOf(g); if (!b || Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) >= BIG) continue; if (!G.has(g)) G.set(g, []); G.get(g).push(s); }
    // what may hold a thing up: everything drawn, also what the contact check leaves out (ropes, glass, glow); only the sky is not
    const U = []; Q.scene.traverseVisible((m) => { if (!m.isMesh || m.isSkinnedMesh || m.userData.ink) return; for (let o = m; o; o = o.parent) if (own.has(o)) return; const B = K.bvhOf(m.geometry); if (!B || B.n > 400000) return;
      const put = (w) => { const q = K.wbox(w, B.box); if (q[4] - q[1] < 60) U.push({ m, B, mat: w, inv: w.clone().invert(), box: q }); }; if (m.isInstancedMesh) { const k = m.matrixWorld.clone(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, k); put(m.matrixWorld.clone().multiply(k)); } } else put(m.matrixWorld); });
    const H = A.flatMap((a) => hands(a).map((h) => ({ ...h, a }))), bodies = [];
    for (const a of A) { let sk = false; a.root.traverseVisible((m) => { if (m.isSkinnedMesh) sk = true; }); const B = []; if (sk) a.root.traverse((o) => { if (/(Spine|Pelvis|Head|Neck|Thigh|Calf|UpperArm|Forearm)/.test(o.name)) B.push([o.getWorldPosition(K.V3()).toArray(), /Forearm/.test(o.name) ? 0.06 : /UpperArm|Calf/.test(o.name) ? 0.08 : /Thigh/.test(o.name) ? 0.11 : 0.16]); });
      const M = []; a.root.traverseVisible((m) => { if (!m.isMesh || m.isSkinnedMesh || m.userData.ink) return; const q = K.bvhOf(m.geometry); if (q) M.push({ m, B: q, mat: m.matrixWorld, inv: m.matrixWorld.clone().invert(), box: K.wbox(m.matrixWorld, q.box) }); }); bodies.push({ a, B, M }); }
    for (const [g, L] of G) { const b = boxOf(g), c = [0, 1, 2].map((i) => (b[i] + b[i + 3]) / 2), size = Math.max(...[0, 1, 2].map((i) => b[i + 3] - b[i])), D = dist(cam, c); if (size < 0.04 || D > FAR || !K.onScreen(c) || size / (D * Math.tan(Q.camera.fov * Math.PI / 360)) < 0.07) continue;
      if (fly.has(g) || [...fly].some((f) => { for (let o = g; o; o = o.parent) if (o === f) return true; return false; }) || graphic(g)) continue;
      const pts = points(L, 90), others = U.filter((s) => { for (let o = s.m; o; o = o.parent) if (o === g) return false; return touch(s.box, b, NEAR); }); let by = '', hand = null, hg = 9;
      for (const h of H) { if (dist(h.c, c) > size + 0.35) continue; const d = (P) => Math.min(9, ...P.map((p) => Math.min(...L.map((s) => gapTo(s, p, 0.6))))); let gap, grip;
        if (h.ball) { gap = Math.max(0, d([h.c]) - h.r); grip = gap < GRIP || inside(L, h.c); if (grip) gap = 0; } else { const th = d(h.thumb), fi = d(h.fingers); gap = Math.max(0, Math.max(th, fi) - h.r); grip = gap < GRIP; }
        if (grip) by = by || 'hand'; if (gap < hg) { hg = gap; hand = { who: h.a.name, c: h.c }; } }
      if (!by && others.length && (near(pts, others) || near(points(others.filter((o) => o.B.n < 4000), 300).filter((p) => p.every((v, i) => v > b[i] - NEAR && v < b[i + 3] + NEAR)), L))) by = 'set';
      if (!by) for (const q of bodies) { if (near(pts, q.M.filter((s) => touch(s.box, b, NEAR))) || q.B.some(([p, r]) => L.some((s) => gapTo(s, p, r) < r))) { by = 'body'; break; } }
      const see = pts.filter((_, i) => i % Math.ceil(pts.length / 12) === 0), vis = by ? 1 : see.filter((p) => K.seen(p, S, 0.02)).length / see.length;
      out.push({ id: idOf(g), by, c, hand: hand && { ...hand, gap: hg }, vis, name: by ? '' : label(g, L), label: label(g, L), on: window.HOLDWHY && by === 'set' ? others.filter((o) => near(pts, [o])).map((o) => `${o.m.name || o.m.parent.name || o.m.type} ${o.B.n} ${K.mat0(o.m).type} op${K.mat0(o.m).opacity}`).join(' + ') : '', s: K.screen(c) }); }
    return { things: out }; }
  function inside(L, p) { let k = 0; for (const s of L) k += K.seg(s, p, [p[0] + 0.013, p[1] + 3, p[2] + 0.007]).length; return k % 2 === 1; }
  window.holdProbe = hold;
})();
