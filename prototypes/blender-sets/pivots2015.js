// Moving parts of sets baked with bake2015.py (suv2015_cabin wheel / wipers / pedal, highway2015 gantry / overpass, traffic2015 vehicles and wheels).
// pack.py quantizes the meshes and folds that into the node transforms, so each part's pivot pose is kept in pivots.json. This puts every part
// under a Group at its pivot: turn it about the part's own axis (that Group's local +Z) or move it.
//   const G = await loadBakedSet(THREE, './sets/suv2015_cabin/');  const P = await pivotParts(THREE, G, './sets/suv2015_cabin/');
//   P.w.userData.turn(0.6)      steering wheel 0.6 rad to the left (counter-clockwise seen by the driver)
//   P.l.userData.turn(1.6)      driver-side wiper swept up (0 = parked)      P.g.userData.turn(0.3)   accelerator pressed
//   P.gantry.position.x = 80    (highway2015: place the gantry / overpass anywhere along the road)
// dir is resolved like loadBakedSet's (relative to this file's folder).
export async function pivotParts(T, G, dir) {
  const url = new URL(dir, import.meta.url).href, piv = await (await fetch(url + 'pivots.json')).json(), out = {};
  for (const [k, p] of Object.entries(piv)) {
    const n = G.getObjectByName('atlas_' + k); if (!n) continue;
    const g = new T.Group(); g.name = 'pivot_' + k; g.position.fromArray(p.origin); g.quaternion.fromArray(p.quat); g.updateMatrix();
    n.updateMatrix(); n.matrix.premultiply(g.matrix.clone().invert()); n.matrix.decompose(n.position, n.quaternion, n.scale);
    (n.parent || G).add(g); g.add(n);
    const q0 = g.quaternion.clone(), z = new T.Vector3(0, 0, 1), qa = new T.Quaternion();
    Object.assign(g.userData, { axis: p.axis, origin: p.origin, turn: (a) => { g.quaternion.copy(q0).multiply(qa.setFromAxisAngle(z, a)); } });
    out[k] = g;
  }
  return out;
}
// A copy of a pivot part (e.g. one wheel per axle end) with its own turn(): the template stays where it was baked (traffic2015's wheels
// float at y 30: hide them, P.wsuv.visible = false).   const w = clonePart(T, P.wsuv, car, [1.35, 0.36, -0.8]);  w.userData.turn(dist / 0.36)
export function clonePart(T, g, parent, pos) {
  const c = g.clone(); c.visible = true; c.position.fromArray(pos); parent.add(c);
  const q0 = c.quaternion.clone(), z = new T.Vector3(0, 0, 1), qa = new T.Quaternion();
  c.userData = { ...g.userData, turn: (a) => { c.quaternion.copy(q0).multiply(qa.setFromAxisAngle(z, a)); } }; return c;
}
