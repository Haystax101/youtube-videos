// Raw Sketchfab glTF (assets/ext/<id>/scene.gltf, git-ignored) into the Ricks look, for trying a model before it goes into the pack.
//   const E = makeExt(THREE, GLTFLoader, inkClass);  const jet = await E.load('v_seaharrier', 14.2, { ry: Math.PI / 2 });
// load(id, len, o): long side = len metres along x, nose +x, base on y 0. o: ry (turn first), hide (regex on mesh / parent / material names),
// paint { regex: colour }, plain (drop the map of painted ones), rough / metal (limits), glass (opacity).
export function makeExt(THREE, GLTFLoader, inkClass) {
  const GL = new GLTFLoader(), V = () => new THREE.Vector3();
  const fitX = (obj, len) => { const w = new THREE.Group(); w.add(obj); w.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(w), s = len ? len / (b.max.x - b.min.x) : 1, c = b.getCenter(V());
    w.scale.setScalar(s); w.position.set(-c.x * s, -b.min.y * s, -c.z * s); const g = new THREE.Group(); g.add(w); return g; };
  async function load(id, len, o = {}) {
    const r = (await new Promise((res, rej) => GL.load('/assets/ext/' + id + '/scene.gltf', res, undefined, rej))).scene, kill = [];
    r.traverse((m) => { if (!m.isMesh) return; if (o.hide && o.hide.test([m.name, m.parent?.name, [].concat(m.material)[0].name].join(' '))) { kill.push(m); return; }
      m.castShadow = m.receiveShadow = true;
      const conv = (x) => { const n = x.name || '', tr = x.transparent || x.opacity < 1 || x.transmission > 0 || (/glass/i.test(n) && !/Lights/i.test(n));
        const y = new THREE.MeshStandardMaterial({ name: n, color: x.color?.clone() || '#fff', map: x.map, normalMap: x.normalMap, emissive: x.emissive, emissiveMap: x.emissiveMap, emissiveIntensity: x.emissiveIntensity ?? 1, alphaTest: x.alphaTest, side: x.side, vertexColors: x.vertexColors,
          roughness: Math.max(x.roughness ?? 1, o.rough ?? 0.45), metalness: Math.min(x.metalness ?? 0, o.metal ?? 0.25) });
        if (tr) { y.transparent = true; y.opacity = o.glass ?? Math.max(0.45, x.opacity); y.depthWrite = false; }
        for (const k in (o.paint || {})) if (new RegExp(k, 'i').test(n)) { y.color.set(o.paint[k]); if (o.plain) y.map = null; } return y; };
      m.material = Array.isArray(m.material) ? m.material.map(conv) : conv(m.material); inkClass(m, o.ink || 'world'); m.userData.noCheck = true; });
    kill.forEach((m) => m.parent.remove(m)); if (o.ry) { const w = new THREE.Group(); r.rotation.y = o.ry; w.add(r); return fitX(w, len); } return fitX(r, len); }
  return { load };
}
