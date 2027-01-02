// Flat cast drop-in for pages that were built on rigged 3D people (people3d.js). World of How is stick figures only (george, 1 Jan 2027).
// Same pattern as 075 (flatify), kept in one place for the 057 / 058 / 065 remakes:
//   const c = flatify(THREE, X.makeSticky(THREE, { bean: true, rich: drawRichFace, ...spec }), { cam })
//   every existing call keeps working: c.place(cam, p, ry, pose, expr, t, { hl, hr, k2cam, ... }) and c.walkTo(...)
//   o.hl / o.hr mean what they meant for people3d: a point in the person's own (true metric) frame, the frame the 3D person stood in
//   (yaw ry turned o.k2cam of the way to the lens). c.toW3(v) turns such a point into a world point (use it for props held in the hand).
//   The flat figure itself is cheated c.k2 (0.75) toward the lens so its painted face reads, and its hands are solved onto those world
//   points by settle(CAST) (call it once per frame after the shot's act, where the page called P3.settle): the pose is run again with
//   the sticky's hand targets from inv() plus three corrections on the measured hand, keeping any lean / head turn the act added after
//   place(). c.miss = worst hand miss (m), c.reachMiss() for window.QA. c.puppet = c, so old `c.puppet.head` lines still work.
import { inv } from './brawn2009.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// the yaw a figure at p facing ry ends up with after face2cam(cam, k) (sticky's and people3d's formula)
export const cheatYaw = (cam, p, ry, k) => { if (!cam || !k) return ry; const to = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); let base = to, d = wrap(ry - to);
  if (Math.abs(d) > 2.2) { base = to + Math.PI; d = wrap(ry - base); } return base + d * (1 - k); };

export function flatify(THREE, c, opts = {}) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), place0 = c.place, walk0 = c.walkTo, pose0 = c.pose, hand0 = c.handWorld;
  c.puppet = c; c.k2 = opts.k2 ?? 0.75; c.miss = 0; c.reachMiss = () => c.miss; c.isFlat = true;
  const F3 = { p: V(0, 0, 0), yaw: 0 };
  c.toW3 = (v) => { const a = Array.isArray(v) ? v : [v.x, v.y, v.z], cs = Math.cos(F3.yaw), sn = Math.sin(F3.yaw); return V(F3.p.x + a[0] * cs + a[2] * sn, F3.p.y + a[1], F3.p.z - a[0] * sn + a[2] * cs); };
  c.dirW3 = (v) => c.toW3(v).sub(F3.p);
  const strip = (o) => { const q = { ...o }; for (const k of ['hl', 'hr', 'L', 'R', 'look3d', 'grip', 'fk']) delete q[k]; return q; };
  const want = (o) => { c._hw = (o.hl || o.hr || o.L || o.R) ? { L: o.L || (o.hl ? c.toW3(o.hl) : null), R: o.R || (o.hr ? c.toW3(o.hr) : null) } : null; };
  // every pose the sticky runs is recorded (name, t, options without hands) so settle() can run it again with solved hands
  // c.handWorld() read in an act before the page's settle solves the hands first (props that follow a palm stay in it)
  c.handWorld = (s, v) => { if (c._dirty && c._hw) c.settle(); return hand0.call(c, s, v); };
  c.pose = (name, t = 0, o = {}) => { const q = strip(o); c._req = { name, t, o: q }; c._dirty = true; pose0.call(c, name, t, q);
    c._base = { br: c.body.rotation.clone(), bp: c.body.position.clone(), hr: c.head.rotation.clone(), hp: c.head.position.clone() }; };
  c.place = (cam, p, ry = 0, ps = 'idle', ex = 'neutral', t = 0, o = {}) => { F3.p.copy(p); F3.yaw = cheatYaw(cam, p, ry, o.k2cam ?? 0.8); want(o);
    const q = strip(o); q.still = o.still ?? true; q.k2cam = o.fk ?? c.k2; if (o.seat !== undefined) { const k = c.root.scale.y; q.seat = o.seat / k; if (ps === 'sit' && k !== 1) q.edge = (o.edge ?? 0.26) / k + 0.05 * (1 / k - 1); } place0.call(c, cam, p, ry, ps, ex, t, q); };   // seat heights are world metres
  c.walkTo = (cam, a, b, u, u0, u1, ry, ps, ex, t, o = {}) => { const moving = u > u0 && u < u1;
    // standing at either end: a 'walk' / 'run' pose with no distance would step in place, so it stands ('idle') unless o.inPlace
    if (!moving) return walk0.call(c, cam, a, b, u, u0, u1, ry, (ps === 'walk' || ps === 'run') && !o.inPlace ? 'idle' : ps, ex, t, o);   // stands: goes through c.place above
    // moving: the stride is fitted to a whole number of half-cycles, and the swing foot's lift fades over the first and last half
    // stride, so a walk starts and ends feet together and flat (no one-frame foot drop into the stand)
    const d = b.clone().sub(a), yaw = Math.atan2(d.x, d.z), D = Math.hypot(d.x, d.z), run = !!o.run, SL = o.step ?? D / Math.max(1, Math.round(D / (run ? 0.75 : 0.5)));
    const o2 = { ...strip(o), step: SL }; walk0.call(c, cam, a, b, u, u0, u1, ry, ps, ex, t, o2);
    if (!o.fl && !o.fr) { const dist = Math.hypot(c.root.position.x - a.x, c.root.position.z - a.z), sK = Math.min(1, Math.min(dist, D - dist) / (SL * 0.5));
      if (sK < 1) { const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y)), dx = Math.sin(dir), dz = Math.cos(dir), A = SL / 2, ag = Math.PI * dist / SL + (o.ph || 0);
        const by = (run ? -0.06 : -0.045) + Math.abs(Math.cos(ag)) * (run ? 0.09 : 0.06), ft = [0, 1].map((i) => { const ai = ag + (i ? Math.PI : 0), cc = (2 / Math.PI) * Math.asin(Math.max(-1, Math.min(1, Math.sin(ai)))), up = Math.max(0, Math.cos(ai)) * (run ? 0.16 : 0.10) * sK;
          return [(i ? -1 : 1) * -0.09 + cc * A * dx, 0.05 + up - by, cc * A * dz / 0.55]; });
        walk0.call(c, cam, a, b, u, u0, u1, ry, ps, ex, t, { ...o2, fl: ft[0], fr: ft[1] }); } }
    F3.p.copy(c.root.position); F3.yaw = cheatYaw(cam, F3.p, yaw, o.k2cam ?? 0.8); want(o); };
  c.settle = () => { c.miss = 0; c._dirty = false; const hw = c._hw, R = c._req; if (!hw || !R || !c.root.visible) return;
    const B = c._base, dbr = c.body.rotation.clone(), dbp = c.body.position.clone().sub(B.bp), dhr = c.head.rotation.clone(), dhp = c.head.position.clone().sub(B.hp);
    dbr.set(dbr.x - B.br.x, dbr.y - B.br.y, dbr.z - B.br.z); dhr.set(dhr.x - B.hr.x, dhr.y - B.hr.y, dhr.z - B.hr.z);
    // back to the recorded base first: the sticky's pose leaves some channels alone (head yaw...), and adding the act's delta on top of
    // a value that already holds it would double it every settle (and drift from frame to frame)
    const redo = (q) => { const b = c.body, h = c.head; b.rotation.copy(B.br); b.position.copy(B.bp); h.rotation.copy(B.hr); h.position.copy(B.hp); pose0.call(c, R.name, R.t, q); b.rotation.set(b.rotation.x + dbr.x, b.rotation.y + dbr.y, b.rotation.z + dbr.z); b.position.add(dbp);
      h.rotation.set(h.rotation.x + dhr.x, h.rotation.y + dhr.y, h.rotation.z + dhr.z); h.position.add(dhp); c.root.updateMatrixWorld(true); };
    c.root.updateMatrixWorld(true); let l = hw.L, r = hw.R;
    for (let i = 0; i < 4; i++) { const q = { ...R.o }; if (l) q.hl = inv(c, l); if (r) q.hr = inv(c, r); redo(q); if (i === 3) break;
      if (l) l = l.clone().add(hw.L.clone().sub(hand0.call(c, 'l'))); if (r) r = r.clone().add(hw.R.clone().sub(hand0.call(c, 'r'))); }
    c.miss = Math.max(hw.L ? hw.L.distanceTo(hand0.call(c, 'l')) : 0, hw.R ? hw.R.distanceTo(hand0.call(c, 'r')) : 0); };
  return c;
}
// once per frame after the act: solve every visible flat figure's hands (and forget the request, so a figure the next frame does not
// place keeps no stale hands)
export function settle(cast) { for (const c of cast) if (c.settle) { c.settle(); c._hw = null; } }
