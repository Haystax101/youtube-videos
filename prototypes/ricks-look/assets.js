// Free model and sky libraries for the Ricks look (george, 30 Nov: "any free libraries that improve quality").
//
//   import * as A from '../../prototypes/ricks-look/assets.js';
//   const tree  = await A.loadModel('CommonTree_1', { height: 6 });          // a Group: base on y = 0, centred, shadows on
//   const wheel = await A.loadModel('ship_wheel', { height: 1.3 });          // FreeStylized if fetched, else our procedural wheel
//   const cube  = await A.skybox('fs09');                                    // CubeTexture or null (then keep K.skyDome)
//   A.applySky(scene, cube);                                                 // background + environment + fog colour
//   ...build the rest of the set...
//   await A.ready();  window.READY = true;                                   // every load started so far has settled
//
// Where the files come from (licences: see each folder's LICENSE.txt):
//   models/quaternius/   Quaternius Stylized Nature MegaKit subset, CC0, committed.
//   /assets/ext/kh_car_concept/, ph_dutch_ship_medium/   detailed imported models (28 Dec 2026, george: "@ancientzapp ... imports
//                        actually high fidelity car models"): Khronos Car Concept (CC-BY 4.0: put MODELS.car_concept.credit in the
//                        video description) and Poly Haven's Dutch galleon (CC0). Fetched like FreeStylized, glTF, our toon treatment.
//   /assets/ext/<id>/    FreeStylized models and skies ("may not be redistributed as-is"): NOT committed. tools/fetch_ext_assets.py
//                        downloads them (assets/ext-manifest.json; the set-render workflow runs it on every runner) and writes
//                        assets/ext/index.json. Anything not listed there is never requested: loadModel() returns the
//                        procedural fallback (or null) and skybox() returns null, so a page renders without them.
//
// Every loaded material becomes a MeshStandardMaterial in our painted look (roughness >= 0.7, no stray metal, sRGB maps,
// optional saturation lift), so tone.js's two-tone wrap (TN.wrapScene, or pass { tone: TN }) and the ink pass treat it like
// our own props. Meshes get userData.inkClass = 'world', castShadow and receiveShadow. Loads are cached: the file is
// fetched and converted once, and each loadModel() call returns a clone that shares geometry and materials.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { CATALOG } from './models/catalog.js';

const Q = new URL('./models/quaternius/', import.meta.url).href;
const PACK = new URL('./models/pack/', import.meta.url).href;
const EXT = new URL('../../assets/ext/', import.meta.url).href;
const FS_WHEEL = 'ship_wheel_M45/', FS_ANCHOR = 'anchor_01_M29/';

// name -> definition. height: default target height in metres (fit: the axis that height measures). rot: applied before
// measuring (FBX files come in lying down). paint: material tweaks for our look. fallback: procedural builder used when the
// files are missing.
export const MODELS = {
  // ---- Quaternius Stylized Nature MegaKit (CC0) ----
  CommonTree_1: { url: Q + 'CommonTree_1.gltf', height: 5.5, licence: 'CC0 (Quaternius)', paint: { sat: 0.12, glow: 0.22 } },
  Bush_Common_Flowers: { url: Q + 'Bush_Common_Flowers.gltf', height: 0.9, licence: 'CC0 (Quaternius)', paint: { sat: 0.12, glow: 0.22 } },
  Fern_1: { url: Q + 'Fern_1.gltf', height: 0.6, licence: 'CC0 (Quaternius)', paint: { sat: 0.12, glow: 0.22 } },
  Rock_Medium_1: { url: Q + 'Rock_Medium_1.gltf', height: 0.6, licence: 'CC0 (Quaternius)', paint: { sat: 0.05 } },
  Plant_1_Big: { url: Q + 'Plant_1_Big.gltf', height: 1.2, licence: 'CC0 (Quaternius)', paint: { sat: 0.12, glow: 0.22 } },
  Grass_Common_Tall: { url: Q + 'Grass_Common_Tall.gltf', height: 0.35, licence: 'CC0 (Quaternius)', paint: { sat: 0.1 } },
  // ---- FreeStylized (fetched, not committed) ----
  ship_wheel: { ext: 'fs_ship_wheel_m45', file: FS_WHEEL + 'source/ship_wheel_lod0.fbx', height: 1.3, rot: [Math.PI / 2, 0, 0], licence: 'FreeStylized',
    tex: { map: FS_WHEEL + 'textures/ship_wheel_Base_color.png', normalMap: FS_WHEEL + 'textures/ship_wheel_Normal_GL.png',
      roughnessMap: FS_WHEEL + 'textures/ship_wheel_Roughness.png', aoMap: FS_WHEEL + 'textures/ship_wheel_Mixed_AO.png' },
    paint: { sat: 0.1, bright: 0.04, roughness: 1 }, fallback: () => procWheel() },
  anchor: { ext: 'fs_anchor_01_m29', file: FS_ANCHOR + 'source/anchor_01_lod0.fbx', height: 1.6, licence: 'FreeStylized',
    tex: { map: FS_ANCHOR + 'textures/anchor_01_Base_color.png', roughnessMap: FS_ANCHOR + 'textures/anchor_01_Roughness.png',
      metalnessMap: FS_ANCHOR + 'textures/anchor_01_Metallic.png', aoMap: FS_ANCHOR + 'textures/anchor_01_Mixed_AO.png' },
    paint: { sat: 0.1, roughness: 1, metalness: 0.45 }, fallback: () => procAnchor() },
  // ---- detailed imported models (fetched; see sets-test tiles car_toon, ship_ph_look) ----
  // car: 4.6 m long, nose toward +x. paint.car: body to paint.color, glass tinted see-through, near-black parts lifted, rims light
  car_concept: { ext: 'kh_car_concept', gltf: true, file: 'CarConcept.glb', fit: 'x', height: 4.6, rot: [0, Math.PI / 2, 0],
    licence: 'CC-BY 4.0', credit: 'Car Concept by Eric Chadwick / Darmstadt Graphics Group, CC BY 4.0',
    paint: { car: true, color: '#e0303a', roughness: 0.6 } },
  // Dutch galleon, 24 m long along x, ~25 m tall, full rigging and sails; hull sits ~1.2 m below the base line
  galleon: { ext: 'ph_dutch_ship_medium', gltf: true, file: 'dutch_ship_medium_1k.gltf', fit: 'x', height: 24, licence: 'CC0 (Poly Haven)',
    paint: { sat: 0.35, bright: 0.35 } },
};
// ---- the model pack (george, 28 Dec: "models for storefronts, vehicles, props, literally ANYTHING would help improve our
// fidelity"): ~165 CC-BY / CC0 models at real size in metres, base on y = 0, front toward +z (vehicles: nose toward +x).
// Browse prototypes/ricks-look/models-gallery/ (README there). loadModel(name, { color }) repaints the body of the ones that have
// a `body` pattern. creditLines() returns the credits the video description must carry for what the page loaded.
for (const [k, c] of Object.entries(CATALOG)) MODELS[k] = { url: PACK + k + '.glb', height: c.size[1], size: c.size, group: c.group,
  body: c.body, licence: c.licence, credit: c.credit, paint: { sat: 0.15, bright: c.group === 'buildings' ? 0.45 : 0.15, roughness: 0.55, lift: true } };
MODELS.tree = MODELS.CommonTree_1; MODELS.bush = MODELS.Bush_Common_Flowers; MODELS.fern = MODELS.Fern_1; MODELS.rock = MODELS.Rock_Medium_1;
MODELS.plant = MODELS.Plant_1_Big; MODELS.grass = MODELS.Grass_Common_Tall; MODELS.ship_wheel_m45 = MODELS.ship_wheel; MODELS.anchor_01_m29 = MODELS.anchor;

// FreeStylized painted skies (cube faces, 512 px each: soft, fine for a background; no 4k version exists)
export const SKIES = {
  fs09: { ext: 'fs_sky_clouds_09', dir: 'sky_09_cubemap_2k/' },
  fs104: { ext: 'fs_sky_104', dir: 'sky_104_cubemap_2k/' },
};
SKIES.sky_clouds_09 = SKIES.fs09; SKIES.sky_104 = SKIES.fs104;

// ---------------- readiness ----------------
const PENDING = new Set();
const track = (p) => { PENDING.add(p); p.finally(() => PENDING.delete(p)).catch(() => {}); return p; };
// Resolves once every load started so far (and any it started) has settled. Await it before window.READY = true.
export async function ready() { while (PENDING.size) await Promise.allSettled([...PENDING]); }

// ---------------- the ext index (what tools/fetch_ext_assets.py installed) ----------------
let INDEX = null;
export function extIndex() {
  if (!INDEX && globalThis.ASSETS_NO_EXT) INDEX = Promise.resolve({});   // test switch: behave as if nothing was fetched
  if (!INDEX) INDEX = track(fetch(EXT + 'index.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
  return INDEX;
}
async function hasExt(id, files) { const ix = await extIndex(); const e = ix[id]; return !!e && files.every((f) => e.files.includes(f)); }
// true when a model or sky's files are present (CC0 models always are)
export async function available(name) {
  const d = MODELS[name] || SKIES[name]; if (!d) return false; if (!d.ext) return true;
  return d.dir ? hasExt(d.ext, FACES.map((f) => d.dir + f)) : hasExt(d.ext, [d.file, ...Object.values(d.tex || {})]);
}

// ---------------- textures ----------------
const TL = new THREE.TextureLoader();
const TEX = new Map();
// load a texture; srgb for colour maps; maxPx downsizes big maps (SwiftShader memory); sat/bright lift colour maps toward
// the reference's saturated painted look. Resolves null on failure.
function texture(url, { srgb = true, maxPx = 1024, sat = 0, bright = 0 } = {}) {
  const key = [url, srgb, maxPx, sat, bright].join('|');
  if (!TEX.has(key)) TEX.set(key, track(new Promise((res) => TL.load(url, (t) => {
    const img = t.image, s = Math.min(1, maxPx / Math.max(img.width, img.height));
    if (s < 1 || (srgb && (sat || bright))) {
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const x = c.getContext('2d'); if (srgb && (sat || bright)) x.filter = `saturate(${1 + sat}) brightness(${1 + bright})`;
      x.drawImage(img, 0, 0, c.width, c.height); t.dispose(); t = new THREE.CanvasTexture(c);
    }
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; res(t);
  }, undefined, () => res(null)))));
  return TEX.get(key);
}

// a copy of a loaded texture with its colours lifted (works on the ImageBitmaps GLTFLoader makes; keeps flipY, wrap, uv channel)
const LIFTED = new WeakMap();
function lift(t, sat, bright) {
  if (LIFTED.has(t)) return LIFTED.get(t);
  const img = t.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.filter = `saturate(${1 + sat}) brightness(${1 + bright})`; x.drawImage(img, 0, 0);
  const o = new THREE.CanvasTexture(c); for (const k of ['flipY', 'wrapS', 'wrapT', 'channel', 'magFilter', 'minFilter']) o[k] = t[k];
  o.repeat.copy(t.repeat); o.offset.copy(t.offset); o.colorSpace = THREE.SRGBColorSpace; o.anisotropy = 8; LIFTED.set(t, o); return o;
}

// ---------------- materials into our look ----------------
const LOOKED = new WeakMap();
// Turn any loaded material into a MeshStandardMaterial in our painted look. paint: { sat, bright, roughness (min), metalness (max),
// color }. tone: a tone.js makeTone() object (optional): wraps the material in the two-tone sun now.
export async function toLook(m, { paint = {}, tone = null, texs = null } = {}) {
  if (LOOKED.has(m)) return LOOKED.get(m);
  let out = m;
  if (!m.isMeshStandardMaterial) {
    out = new THREE.MeshStandardMaterial({ color: m.color ? m.color.clone() : 0xffffff, map: m.map || null, normalMap: m.normalMap || null,
      alphaMap: m.alphaMap || null, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, vertexColors: m.vertexColors });
    out.name = m.name;
  }
  if (paint.car) { // imported car: our flat saturated paint, no chrome (see MODELS.car_concept)
    const n = (m.name || '').toLowerCase();
    if (n === 'glass' || m.transmission > 0) { out = new THREE.MeshStandardMaterial({ color: '#1c2430', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.7, name: m.name }); LOOKED.set(m, out); return out; }
    if (n.includes('paint 1')) out.color.set(paint.color || '#e0303a');
    else { const h = {}; out.color.getHSL(h); if (h.l < 0.05) out.color.setHSL(h.h, h.s, 0.06); if (n.includes('rim')) out.color.set('#c8ccd4'); }
  }
  if (!paint.car && (m.transmission > 0 || (m.transparent && /_glass$/i.test(m.name || '')))) { out = new THREE.MeshStandardMaterial({ color: '#eaf4ff', roughness: 0.1, metalness: 0, transparent: true, opacity: 0.14, depthWrite: false, name: m.name }); LOOKED.set(m, out); return out; }   // clock and lamp glass
  if (texs) { // FBX: the file's own texture paths are useless; use the files we know
    out.color.set(0xffffff);
    for (const [slot, t] of Object.entries(texs)) if (t) out[slot] = t;
    if (out.metalnessMap) out.metalness = 1;
  }
  if (out.map) {
    out.map.colorSpace = THREE.SRGBColorSpace;
    if ((paint.sat || paint.bright) && !texs && out.map.image) out.map = lift(out.map, paint.sat || 0, paint.bright || 0);
  }
  out.roughness = Math.max(out.roughness ?? 1, paint.roughness ?? 0.7);
  out.metalness = Math.min(out.metalness ?? 0, paint.metalness ?? 0);
  if (paint.color && !paint.car) out.color.set(paint.color);
  if (paint.lift) { const h = {}; out.color.getHSL(h); if (h.l < 0.07 && !out.map) out.color.setHSL(h.h, h.s, 0.07); }   // pure black paint swallows the ink lines
  if (paint.bodyColor && paint.body && new RegExp(paint.body, 'i').test(m.name || '')) out.color.set(paint.bodyColor);
  // foliage glow: cut-out leaves face every way, so many sit in the flat shade tone and go muddy; a little of their own
  // colour as emission keeps canopies bright and readable like the reference's trees
  if (paint.glow && out.alphaTest > 0 && out.map) { out.emissive.set(0xffffff); out.emissiveMap = out.map; out.emissiveIntensity = paint.glow; }
  if (out.alphaTest > 0) { out.transparent = false; out.depthWrite = true; }   // cut-out leaves: sorted like solid geometry
  if (tone) tone.twoTone(out, { env: 0.25 });
  out.needsUpdate = true; LOOKED.set(m, out); return out;
}

// ---------------- loaders ----------------
// FBX files name their textures with absolute paths from the artist's disk: answer those requests with a blank pixel.
const BLANK = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
const fbxManager = new THREE.LoadingManager(); fbxManager.setURLModifier((u) => (/\.(png|jpe?g|tga|tif|bmp|psd)$/i.test(u) && !u.startsWith(EXT) ? BLANK : u));
const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), fbxLoader = new FBXLoader(fbxManager);
const loadFile = (loader, url) => new Promise((res, rej) => loader.load(url, res, undefined, rej));

const PROTO = new Map();
// a normalised prototype: 1 m tall along fit axis, base at y = 0, centred in x/z; null when the files are missing
function proto(name, def, tone, color) {
  const key = name + (tone ? '|tone' : '') + (color ? '|' + color : ''), paint = color ? { ...def.paint, body: def.body, bodyColor: color } : def.paint;
  if (PROTO.has(key)) return PROTO.get(key);
  const p = track((async () => {
    let root;
    if (def.ext && !def.gltf) {
      if (!(await available(name))) return null;
      const base = EXT + def.ext + '/';
      const obj = await loadFile(fbxLoader, base + def.file);
      const texs = {}; for (const [slot, f] of Object.entries(def.tex || {}))
        texs[slot] = await texture(base + f, { srgb: slot === 'map', sat: slot === 'map' ? def.paint?.sat || 0 : 0, bright: slot === 'map' ? def.paint?.bright || 0 : 0 });
      const mats = new Map();
      for (const o of collect(obj)) { const list = [].concat(o.material);
        for (let i = 0; i < list.length; i++) { if (!mats.has(list[i])) mats.set(list[i], await toLook(list[i], { paint: def.paint, tone, texs })); list[i] = mats.get(list[i]); }
        o.material = Array.isArray(o.material) ? list : list[0]; }
      root = obj;
    } else {
      if (def.ext && !(await available(name))) return null;
      const g = await loadFile(gltfLoader, def.ext ? EXT + def.ext + '/' + def.file : def.url); root = g.scene;
      const mats = new Map();
      for (const o of collect(root)) { const list = [].concat(o.material);
        for (let i = 0; i < list.length; i++) { if (!mats.has(list[i])) mats.set(list[i], await toLook(list[i], { paint, tone })); list[i] = mats.get(list[i]); }
        o.material = Array.isArray(o.material) ? list : list[0]; }
    }
    if (def.rot) root.rotation.set(...def.rot);
    return normalise(root, def.fit || 'y');
  })().catch((e) => { console.warn(`assets.js: ${name} failed (${e.message || e}); using fallback`); return null; }));
  PROTO.set(key, p); return p;
}
const collect = (root) => { const a = []; root.traverse((o) => { if (o.isMesh) a.push(o); }); return a; };
const BOX = new THREE.Box3(), SIZE = new THREE.Vector3(), CEN = new THREE.Vector3();
function normalise(obj, fit) {
  const holder = new THREE.Group(); holder.add(obj); holder.updateMatrixWorld(true);
  BOX.setFromObject(obj, true); BOX.getSize(SIZE); const s = 1 / (SIZE[fit] || 1);
  const inner = new THREE.Group(); inner.add(obj); inner.scale.setScalar(s); inner.updateMatrixWorld(true);
  BOX.setFromObject(inner, true); BOX.getCenter(CEN); inner.position.set(-CEN.x, -BOX.min.y, -CEN.z);
  const out = new THREE.Group(); out.add(inner); return out;
}
function finish(o, { inkClass = 'world', shadows = true } = {}) {
  o.traverse((m) => { m.userData.inkClass = inkClass; if (m.isMesh) { m.castShadow = m.receiveShadow = shadows; } });
  return o;
}

// loadModel(name, { height, inkClass, shadows, tone, fallback }) -> Promise<Group | null>
//   height: target size in metres along the model's fit axis (MODELS[name].fit, default 'y'). The Group's own transform is identity:
//   set its position / rotation / scale as usual. fallback: false = return null when files are missing (default: the
//   procedural stand-in, where one exists). color: body colour for models with a `body` pattern (cars, van, trucks, golf cart). tone: a tone.js makeTone() object to two-tone wrap the materials now.
const USED = new Set();
// credits (CC-BY) for every model this page has loaded, one per line: paste into the video description
export const creditLines = () => [...new Set([...USED].map((n) => MODELS[n].credit).filter(Boolean))];
export async function loadModel(name, o = {}) {
  const def = MODELS[name]; if (!def) throw new Error(`assets.js: unknown model ${name}`);
  const p = await proto(name, def, o.tone || null, def.body ? o.color : null); if (p) USED.add(name);
  let inner;
  if (p) inner = p.children[0].clone(true);
  else if (o.fallback !== false && (o.fallback || def.fallback)) { inner = normalise((o.fallback || def.fallback)(), def.fit || 'y').children[0]; }
  else return null;
  const g = new THREE.Group(); g.name = name; inner.scale.multiplyScalar(o.height ?? def.height ?? 1); inner.position.multiplyScalar(o.height ?? def.height ?? 1);
  g.add(inner); g.userData.asset = { name, source: p ? (def.ext || 'quaternius') : 'procedural', licence: p ? def.licence : 'ours' };
  return finish(g, o);
}
// start loading now (e.g. at the top of a page) so later awaits are instant
export function preload(names) { return Promise.all(names.map((n) => (MODELS[n] ? proto(n, MODELS[n], null) : skybox(n)))); }

// ---------------- skies ----------------
const FACES = ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png'];
const SKYC = new Map();
// skybox(name) -> Promise<CubeTexture | null>. cube.userData.horizon / .zenith: average colours (THREE.Color) for fog and hemi.
export function skybox(name) {
  const def = SKIES[name]; if (!def) return Promise.resolve(null);
  if (!SKYC.has(name)) SKYC.set(name, track((async () => {
    if (!(await available(name))) return null;
    const base = EXT + def.ext + '/' + def.dir;
    const cube = await new Promise((res, rej) => new THREE.CubeTextureLoader().setPath(base).load(FACES, res, undefined, rej));
    cube.colorSpace = THREE.SRGBColorSpace; cube.generateMipmaps = true; cube.minFilter = THREE.LinearMipmapLinearFilter;
    const avg = (imgs, y0, y1) => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d', { willReadFrequently: true }); let r = 0, g = 0, b = 0, n = 0;
      for (const im of imgs) { x.clearRect(0, 0, 16, 16); x.drawImage(im, 0, 0, 16, 16); const d = x.getImageData(0, Math.floor(y0 * 16), 16, Math.max(1, Math.floor((y1 - y0) * 16))).data;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } }
      return new THREE.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace); };
    const side = [cube.images[0], cube.images[1], cube.images[4], cube.images[5]];
    cube.userData = { name, horizon: avg(side, 0.47, 0.53), zenith: avg([cube.images[2]], 0.4, 0.6) };
    return cube;
  })().catch((e) => { console.warn(`assets.js: sky ${name} failed (${e.message || e})`); return null; })));
  return SKYC.get(name);
}
// put a skybox on the scene: background, reflections (environment) and fog colour from its horizon. Returns false (and
// changes nothing) when cube is null, so `if (!A.applySky(scene, cube)) keep the kit sky dome`.
export function applySky(scene, cube, { environment = true, envIntensity = null, fog = true, rotationY = 0 } = {}) {
  if (!cube) return false;
  scene.background = cube; scene.backgroundRotation.set(0, rotationY, 0);
  if (environment) { scene.environment = cube; scene.environmentRotation.set(0, rotationY, 0); if (envIntensity != null) scene.environmentIntensity = envIntensity; }
  if (fog && scene.fog && cube.userData.horizon) scene.fog.color.copy(cube.userData.horizon);
  return true;
}

// ---------------- procedural stand-ins (used when the fetched files are missing) ----------------
const wood = () => new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.75 });
const iron = () => new THREE.MeshStandardMaterial({ color: '#2e3036', roughness: 0.5, metalness: 0.4 });
// a ship's wheel standing upright, facing +z: rim, 8 spokes with turned handles, brass hub (about 1.3 m tall)
export function procWheel() {
  const g = new THREE.Group(), W = wood(), B = new THREE.MeshStandardMaterial({ color: '#d8a640', roughness: 0.35, metalness: 0.7 });
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  add(new THREE.TorusGeometry(0.42, 0.045, 10, 48), W); add(new THREE.TorusGeometry(0.3, 0.025, 8, 40), W);
  add(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 24).rotateX(Math.PI / 2), B); add(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 16).rotateX(Math.PI / 2), W);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, s = add(new THREE.CylinderGeometry(0.022, 0.028, 0.6, 8), W);
    s.position.set(Math.cos(a) * 0.37, Math.sin(a) * 0.37, 0); s.rotation.z = a - Math.PI / 2;
    const h = add(new THREE.CapsuleGeometry(0.03, 0.12, 4, 8), W); h.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0); h.rotation.z = a - Math.PI / 2; }
  return g;
}
// an iron anchor standing on its crown: shank, ring, wooden stock, curved arms with flukes (about 1.6 m tall)
export function procAnchor() {
  const g = new THREE.Group(), I = iron(), W = wood();
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.05, 0.065, 1.3, 12), I, 0, 0.8, 0);
  add(new THREE.TorusGeometry(0.12, 0.028, 10, 28), I, 0, 1.55, 0);
  const st = add(new THREE.BoxGeometry(0.9, 0.09, 0.1), W, 0, 1.3, 0); st.rotation.y = Math.PI / 2;
  const arm = add(new THREE.TorusGeometry(0.48, 0.05, 10, 36, Math.PI * 0.86), I, 0, 0.62, 0); arm.rotation.z = Math.PI + Math.PI * 0.07;
  for (const s of [-1, 1]) { const f = add(new THREE.ConeGeometry(0.11, 0.26, 4), I, s * 0.5, 0.72, 0); f.rotation.z = -s * 0.5; f.scale.z = 0.35; }
  add(new THREE.SphereGeometry(0.07, 12, 10), I, 0, 0.14, 0);
  return g;
}
