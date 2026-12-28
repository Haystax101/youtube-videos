// Loads a set baked by bset.py (set.glb + <atlas>_albedo.webp + <atlas>_light.webp) into the Ricks-look renderer.
//   const G = await loadBakedSet(THREE, '../sets/dressing1959/');  scene.add(G);      // Group, three axes (y up, front +z)
// Paint, soft shadows and bounced light are in the textures, so a frame costs one texture lookup per pixel. The page's sun only adds
// the live shadows of characters and moving props (the set itself never casts). G.userData.lit.value scales the whole set's light
// (dim the room), G.userData.tint.value (Color) colours it.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const GLOW = { bulb: ['#fff0c4', 2.6], bulbc: ['#eaf4ff', 2.4], redl: ['#ff4a32', 1.7] };
export async function loadBakedSet(T, dir, o = {}) {
  const base = new URL(dir, import.meta.url).href, tl = new T.TextureLoader(), lit = { value: o.lit ?? 1 }, tint = { value: new T.Color(o.tint ?? '#ffffff') }, shade = { value: new T.Color(o.shade ?? '#6c6480') };
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base + 'set.glb'), root = new T.Group(), mats = {};
  const tex = async (n, srgb) => { const t = await tl.loadAsync(base + n + '.webp'); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; return t; };
  const mat = async (k) => { const [map, light] = await Promise.all([tex(k + '_albedo', true), tex(k + '_light', false)]);
    const m = new T.MeshStandardMaterial({ map, roughness: 1, metalness: 0, side: T.DoubleSide }); m.name = 'baked_' + k; m.envMapIntensity = 0;
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { tLight: { value: light }, uLit: lit, uTint: tint, uShade: shade });
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tLight; uniform float uLit; uniform vec3 uTint; uniform vec3 uShade;')
        .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { vec3 l_ = texture2D(tLight, vMapUv).rgb; l_ = 1.06 * pow(l_ * l_ * 4.0, vec3(0.74)); l_ = mix(l_, 0.72 + 0.3 * (1.0 - exp(-(l_ - 0.72) / 0.3)), step(0.72, l_)); reflectedLight.directDiffuse = diffuseColor.rgb * l_ * uTint * uLit * mix(uShade, vec3(1.0), getShadowMask());
            reflectedLight.indirectDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0); }`); };
    m.customProgramCacheKey = () => 'bakedset3'; return m; };
  for (const c of [...g.scene.children]) { const n = c.name;
    if (n.startsWith('glow_')) { const [, k] = n.split('_'), [col, i] = GLOW[k] || GLOW.bulb; c.traverse(q => { if (q.isMesh) { q.material = new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(i) }); } }); }
    else { const k = n.replace('atlas_', ''); mats[k] = await mat(k); c.traverse(q => { if (q.isMesh) { q.material = mats[k]; q.receiveShadow = true; } }); }
    c.traverse(q => { q.castShadow = false; q.userData.inkClass = 'world'; q.userData.noCheck = true; }); root.add(c); }
  Object.assign(root.userData, { lit, tint, shade, mats }); return root; }
