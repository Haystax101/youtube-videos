// Characters lit by the scene they stand in (study of flat characters in detailed 3D, 29 Dec 2026; own code and look).
// A ricks-look sticky figure already has a small side shade and a tint. sceneLight() adds what makes a flat drawing sit in a 3D set:
//   1 a thin RIM line just outside the ink on the side the light comes from, in the light's colour
//   2 FORM shading: the white head darkens softly round its shadow edge (a ball, not a disc), the bean gets lit / shade colours
//   3 DEPTH in the limbs: the far arm and leg are lighter and hazier than the near ones
//   4 real cast shadows from head, body and limbs, at the same angle as the set's shadows, plus the small foot contacts
//   5 local lights (fire, headlights, lightning) that move the tint, the rim and the shade direction frame by frame
// Most pages only need castLight() at the bottom of this file. By hand: const SL = sceneLight(THREE, c); every frame after place(): SL.set({ dir, tint, amb, rim, rimK, lit, shade, side, form, shadow })
export function sceneLight(THREE, c, { width = 0.012, taper = false } = {}) {
  const U = { uDir: { value: new THREE.Vector3(0, 1, 0) }, uRim: { value: new THREE.Color('#ffffff') }, uK: { value: 1 } };
  const FU = { uForm: { value: 0.3 }, uAmb: { value: new THREE.Color('#8890c0') }, uSD: { value: new THREE.Vector2(1, 0.4) }, uHR: { value: c.R } };
  const rims = [];
  // --- 1a. rim on 3D parts: a second back-face hull, wider than the ink hull, kept only on the lit side
  const hull = (inkW, px, kw = 0.55, back = 1.012) => { const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, toneMapped: false, userData: { edge: { w: inkW + width * kw, px, th: 0.18, dir: U.uDir.value } },
    vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
    varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec3 p = position + normalize(normal) * ${(inkW + width * kw).toFixed(5)};
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); vec2 d = normalize((normalMatrix * normal).xy + 1e-5); gl_Position.xy += d * vec2(${(2 * px / 1080).toFixed(5)}, ${(2 * px / 1920).toFixed(5)}) * gl_Position.w; 
#include <logdepthbuf_vertex>
 vFragDepth *= ${back.toFixed(4)}; }`,
    fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
    uniform vec3 uDir, uRim; uniform float uK; varying vec3 vN; void main(){
#include <logdepthbuf_fragment>
 if (uK < 0.02 || dot(normalize(vN), normalize(uDir)) < 0.18) discard; gl_FragColor = vec4(uRim * uK, 1.0); }` }); return m; };
  const HB = hull(0.0125, 0.8), HL = hull(0.0026, 0.5);
  const limb = new Set([...c.legs.map(l => l.tube), c.arms.l.tube, c.arms.r.tube, c.arms.l.hand, c.arms.r.hand]);
  const HH = hull(0.0125, 0.4, 0.3, 1.05), inHat = (o) => { for (; o; o = o.parent) if (o.userData.isHat) return true; return false; };
  const targets = []; c.body.traverse(o => { if (o.isMesh && o.userData.ink && o.parent && o.parent.isMesh) targets.push(o.parent); });
  for (const m of targets) { if (inHat(m) && /Torus|Box|Cylinder/.test(m.geometry.type)) continue; const h = new THREE.Mesh(m.geometry, limb.has(m) ? HL : inHat(m) ? HH : HB); h.userData.noInk = h.userData.noCheck = true; h.userData.inkClass = 'occluder'; h.userData.edge = h.material.userData.edge; h.frustumCulled = false; m.add(h); rims.push(h); }
  // --- 1b. rim on the painted head layers: the same silhouette, a little bigger, behind, lit side only
  const heads = []; c.head.traverse(o => { if (o.isMesh && o.customDepthMaterial) heads.push(o); });
  const HM = new THREE.ShaderMaterial({ uniforms: { ...U, uSD: FU.uSD }, side: THREE.DoubleSide, toneMapped: false,
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nuniform vec2 uSD; varying vec2 vP; void main(){ vP = position.xy; vec3 rp = position;' + (taper ? ' rp.xy *= mix(1.0 / ' + (1 + (width * 0.75) / c.R).toFixed(5) + ', 1.0, smoothstep(0.1, 0.85, dot(normalize(position.xy + 1e-5), normalize(uSD))));' : '') + ' gl_Position = projectionMatrix * modelViewMatrix * vec4(rp, 1.0);\n#include <logdepthbuf_vertex>\n vFragDepth *= 1.012; }',
    fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform vec3 uRim; uniform float uK; uniform vec2 uSD; varying vec2 vP; void main(){\n#include <logdepthbuf_fragment>\n if (uK < 0.02 || dot(normalize(vP), normalize(uSD)) < 0.25) discard; gl_FragColor = vec4(uRim * uK, 1.0); }' });
  for (const m of heads) { const k = 1 + (width * 0.75) / c.R, h = new THREE.Mesh(m.geometry, HM); h.scale.set(k, k, 1);  h.userData.noInk = h.userData.noCheck = true; h.userData.inkClass = 'occluder'; h.userData.edge = { w: 0, px: 0, th: 0.25, dir: FU.uSD.value, flat: true }; m.add(h); rims.push(h); }
  // --- 2. form shading on the painted head (every layer that takes the head light)
  const layers = new Set(heads); layers.add(c.decal);
  for (const m of layers) { const mt = m.material, prev = mt.onBeforeCompile; mt.onBeforeCompile = (sh, r) => { prev(sh, r); Object.assign(sh.uniforms, FU);
      sh.fragmentShader = sh.fragmentShader.replace('uniform vec2 uSun;', 'uniform vec2 uSun; uniform float uForm, uHR; uniform vec3 uAmb; uniform vec2 uSD;')
        .replace('#include <alphatest_fragment>', `{ vec2 q = vHP / (uHR * 1.02); vec2 s = normalize(uSD); float a = dot(q, s); float f = smoothstep(0.45, -1.05, a) * (0.45 + 0.55 * smoothstep(0.3, 1.25, length(q - s * 0.35)));
    diffuseColor.rgb *= mix(vec3(1.0), uAmb, clamp(f * uForm, 0.0, 1.0)); }\n#include <alphatest_fragment>`); };
    mt.customProgramCacheKey = () => 'sceneLitHead'; mt.needsUpdate = true; }
  // --- 3. near and far limbs
  const legM = c.spec?.trousers ? c.arms.l.tube.material : c.legs[0].tube.material; const tone = (k, mix) => { const m = legM.clone(); m.onBeforeCompile = legM.onBeforeCompile; m.customProgramCacheKey = legM.customProgramCacheKey; m.color.multiplyScalar(k).lerp(new THREE.Color('#8a86a8'), mix); return m; };
  const near = tone(0.62, 0), far = tone(1.08, 0.3);
  const q = new THREE.Quaternion(), v = new THREE.Vector3(), col = new THREE.Color(), A0 = { dir: new THREE.Vector3(0.6, 0.6, 0.5), tint: [1, 1, 1], amb: '#a8a4c8', rim: '#ffffff', rimK: 1, side: 0.2, top: 0.12, form: 0.75, lit: [1.5, 1.42, 1.3], shade: [0.62, 0.55, 0.8], shadow: true };
  return { on(v) { rims.forEach(h => (h.visible = v)); },
    set(o) { const L = { ...A0, ...o }; c.setLight(L.tint, { sun: L.dir, side: L.side, top: L.top, cardShadow: L.shadow, blob: L.blob ?? 0 });
      c.TTU.uLit.value.setRGB(...L.lit); c.TTU.uShade.value.setRGB(...L.shade); U.uDir.value.copy(L.dir).normalize(); col.set(L.rim); U.uRim.value.copy(col); U.uK.value = L.rimK; FU.uForm.value = L.form; FU.uAmb.value.set(L.amb);
      c.head.getWorldQuaternion(q).invert(); v.copy(L.dir).normalize().applyQuaternion(q); const l = Math.hypot(v.x, v.y) || 1; FU.uSD.value.set(v.x / l, v.y / l);
      const farS = Math.sin(c.turn ?? 0) >= 0 ? 'l' : 'r', fl = L.far ?? farS;   // which side is further from the camera
      if (!c.spec?.trousers) c.legs.forEach(g => { const f = (g.s < 0 ? 'l' : 'r') === fl; g.tube.material = f ? far : near; }); for (const s of ['l', 'r']) { c.arms[s].tube.material = c.arms[s].hand.material = s === fl ? far : near; } } };
}
// How each kind of light falls on a character: tint of the whites, colour of the shadow side, bright edge, lit and shaded body.
export const LIGHTS = {
  day: { tint: [0.99, 0.97, 0.92], amb: '#a9a6cc', rim: '#fff3cf', lit: [1.48, 1.4, 1.26], shade: [0.6, 0.55, 0.78], side: 0.22, form: 0.85 },
  golden: { tint: [1.0, 0.86, 0.66], amb: '#c092a8', rim: '#ffd890', lit: [1.5, 1.12, 0.78], shade: [0.6, 0.42, 0.66], side: 0.3, form: 0.95 },
  dusk: { tint: [0.92, 0.74, 0.86], amb: '#9c84c0', rim: '#ffb48a', lit: [1.35, 1.0, 1.05], shade: [0.45, 0.36, 0.7], side: 0.28, form: 0.95 },
  night: { tint: [0.70, 0.74, 0.98], amb: '#8d8fd0', rim: '#b4ccff', lit: [0.95, 1.0, 1.5], shade: [0.34, 0.33, 0.66], side: 0.3, form: 0.95 },
  storm: { tint: [0.84, 0.88, 0.95], amb: '#8088a4', rim: '#e8f2ff', lit: [1.15, 1.18, 1.22], shade: [0.55, 0.57, 0.72], side: 0.24, form: 0.9 },
  interior: { tint: [0.97, 0.91, 0.83], amb: '#a892b4', rim: '#ffe2ac', lit: [1.42, 1.26, 1.08], shade: [0.56, 0.48, 0.66], side: 0.26, form: 0.9 },
};
// One call for a whole cast, in place of the page's CAST.forEach(c => c.setLight(...)) line:
//   const lightCast = castLight(THREE);  ...every frame, after posing:  lightCast(CAST, 'day', sunDir, { shadow: true, blob: 0.12 })
// name: a key of LIGHTS or your own { tint, amb, rim, lit, shade, side, form }.
// castLight(THREE, { width: 0.008, taper: true }): a finer edge that thins out to nothing at both ends (studio finish)
export function castLight(THREE, opts = {}) {
  const made = new WeakMap();
  return (cast, name, sun, o = {}) => { const P = typeof name === 'string' ? (LIGHTS[name] || LIGHTS.day) : name;
    for (const c of cast) { if (!c.root.visible || c.is3d) continue; if (!made.has(c)) made.set(c, sceneLight(THREE, c, opts)); made.get(c).set({ ...P, dir: sun, ...o }); } };
}
