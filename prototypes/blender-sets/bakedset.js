// Loads a set baked by bset.py (set.glb + <atlas>_albedo.webp + <atlas>_light.webp) into the Ricks-look renderer.
//   const G = await loadBakedSet(THREE, '../sets/dressing1959/');  scene.add(G);      // Group, three axes (y up, front +z)
// Paint, soft shadows and bounced light are in the textures, so a frame costs one texture lookup per pixel. The page's sun only adds
// the live shadows of characters and moving props (the set itself never casts). G.userData.lit.value scales the whole set's light
// (dim the room), G.userData.tint.value (Color) colours it. o.albedo swaps the paint of single atlases: { albedo: { e: 'club_e' } } reads club_e_albedo.webp.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const GLOW = { bulb: ['#fff0c4', 2.6], bulbc: ['#eaf4ff', 2.4], redl: ['#ff4a32', 1.7] };
export async function loadBakedSet(T, dir, o = {}) {
  const base = new URL(dir, import.meta.url).href, tl = new T.TextureLoader(), lit = { value: o.lit ?? 1 }, tint = { value: new T.Color(o.tint ?? '#ffffff') }, shade = { value: new T.Color(o.shade ?? '#6c6480') };
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(base + 'set.glb'), root = new T.Group(), mats = {};
  const tex = async (n, srgb) => { const t = await tl.loadAsync(base + n + '.webp'); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; return t; };
  const mat = async (k) => { const [map, light] = await Promise.all([tex((o.albedo?.[k] ?? k) + '_albedo', true), tex(k + '_light', false)]);
    const m = new T.MeshStandardMaterial({ map, roughness: 1, metalness: 0, side: T.DoubleSide }); m.name = 'baked_' + k; m.envMapIntensity = 0;
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { tLight: { value: light }, uLit: lit, uTint: tint, uShade: shade });
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tLight; uniform float uLit; uniform vec3 uTint; uniform vec3 uShade;')
        .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { vec3 l_ = texture2D(tLight, vMapUv).rgb; l_ = 1.06 * pow(l_ * l_ * 4.0, vec3(0.74)); l_ = mix(l_, 0.72 + 0.3 * (1.0 - exp(-(l_ - 0.72) / 0.3)), step(0.72, l_)); reflectedLight.directDiffuse = diffuseColor.rgb * l_ * uTint * uLit * mix(uShade, vec3(1.0), getShadowMask());
            reflectedLight.indirectDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0); }`); };
    m.customProgramCacheKey = () => 'bakedset3'; return m; };
  const vars = {}, seats = g.scene.children.some(c => c.name.startsWith('var_')) ? await (await fetch(base + 'crowd.json')).json() : null;
  for (const c of [...g.scene.children]) { const n = c.name; if (n.startsWith('var_')) { vars[n.slice(4)] = c; continue; }
    if (n.startsWith('glow_')) { const [, k] = n.split('_'), [col, i] = GLOW[k] || GLOW.bulb; c.traverse(q => { if (q.isMesh) { q.material = new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(i) }); } }); }
    else { const k = n.replace('atlas_', ''); mats[k] = await mat(k); c.traverse(q => { if (q.isMesh) { q.material = mats[k]; q.receiveShadow = true; } }); }
    c.traverse(q => { q.castShadow = false; q.userData.inkClass = 'world'; q.userData.noCheck = true; }); root.add(c); }
  if (seats) await seatCrowd(T, root, vars, seats, mat, mats);
  if (seats?.signs) await hangSigns(T, root, seats.signs);
  Object.assign(root.userData, { lit, tint, shade, mats }); return root; }
// Sets with 'var_<atlas>_<nnn>' meshes + crowd.json (cpubake.py): each person / grass tuft is baked once and repeated here. Everybody of one
// atlas ends up under one Group called 'atlas_<k>' (move it to bob half the crowd, as in episode 045); inside it four 'bob' groups can move
// on their own: root.userData.crowd(t, wild 0..1) bobs all eight at different phases, more and faster when wild.
async function seatCrowd(T, root, vars, seats, mat, mats) {
  const A = seats.atlases, bins = new Map(), bobs = [];
  seats.at.forEach((s, i) => { const [a, , x, , z] = s, live = A[a] !== 'n', key = [a, live ? (i * 7 + (i >> 3)) % 4 : 0, Math.floor(x / 9), Math.floor(z / 9)].join(); (bins.get(key) || bins.set(key, []).get(key)).push(s); });
  const G = {}; for (const k of A) { mats[k] = await mat(k); mats[k].vertexColors = true; G[k] = new T.Group(); G[k].name = 'atlas_' + k; root.add(G[k]); if (k !== 'n') for (let b = 0; b < 4; b++) { const g = new T.Group(); g.name = `bob_${k}${b}`; g.userData.ph = bobs.length * 2.4; G[k].add(g); bobs.push(g); } }
  const src = {}; for (const [n, c] of Object.entries(vars)) { c.updateWorldMatrix(true, true); const q = []; c.traverse(o => { if (o.isMesh) { const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, m = o.matrixWorld, nm = new T.Matrix3().getNormalMatrix(m), v = new T.Vector3(), l = P.count, p = new Float32Array(l * 3), nn = new Float32Array(l * 3), u = new Float32Array(l * 2);
    for (let i = 0; i < l; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m).toArray(p, i * 3); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nn, i * 3); u[i * 2] = U.getX(i); u[i * 2 + 1] = U.getY(i); } q.push({ p, n: nn, u, ix: g.index.array, l }); } }); src[n] = q; }
  for (const [key, L] of bins) { const [a, b] = key.split(',').map(Number), k = A[a], parts = L.map(s => src[`${k}_${String(s[1]).padStart(3, '0')}`]); let nv = 0, ni = 0; for (const q of parts) for (const e of q) { nv += e.l; ni += e.ix.length; }
    const p = new Float32Array(nv * 3), n = new Int8Array(nv * 3), u = new Float32Array(nv * 2), c = new Uint8Array(nv * 3), ix = new Uint32Array(ni); let o = 0, w = 0;
    L.forEach((s, j) => { const [, , x, y, z, ry, sc, r, g, bl] = s, fl = sc < 0 ? -1 : 1, S = Math.abs(sc), cs = Math.cos(ry), sn = Math.sin(ry);
      for (const e of parts[j]) { for (let i = 0; i < e.l; i++) { const X = e.p[i * 3] * fl, Y = e.p[i * 3 + 1], Z = e.p[i * 3 + 2], q = (o + i) * 3; p[q] = x + S * (X * cs + Z * sn); p[q + 1] = y + S * Y; p[q + 2] = z + S * (Z * cs - X * sn);
          const a1 = e.n[i * 3] * fl, c1 = e.n[i * 3 + 2]; n[q] = 127 * (a1 * cs + c1 * sn); n[q + 1] = 127 * e.n[i * 3 + 1]; n[q + 2] = 127 * (c1 * cs - a1 * sn); c[q] = Math.min(255, 247 * r); c[q + 1] = Math.min(255, 247 * g); c[q + 2] = Math.min(255, 247 * bl); u[(o + i) * 2] = e.u[i * 2]; u[(o + i) * 2 + 1] = e.u[i * 2 + 1]; }
        for (let i = 0; i < e.ix.length; i += 3) { ix[w++] = o + e.ix[i]; ix[w++] = o + e.ix[i + (fl < 0 ? 2 : 1)]; ix[w++] = o + e.ix[i + (fl < 0 ? 1 : 2)]; } o += e.l; } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3, true)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(ix, 1));
    const m = new T.Mesh(g, mats[k]); m.name = 'people_' + key; m.receiveShadow = k === 'n'; m.castShadow = false; m.userData.inkClass = k === 'n' ? 'occluder' : 'world'; m.userData.noCheck = m.userData.noFit = true; (k === 'n' ? G[k] : G[k].children[b]).add(m); }
  root.userData.crowd = (t, wild = 0.2) => bobs.forEach((g, i) => { g.position.y = 0.09 * (0.25 + 0.75 * wild) * Math.abs(Math.sin(t * (2.6 + 3.6 * wild) + g.userData.ph)); g.position.x = 0.02 * Math.sin(t * 1.9 + i * 1.7); });
}
// RUGBY signs (crowd.json 'signs'): sharp lettering with a ball on each side, a few mm in front of the baked panel; lit = the bake's light there.
async function hangSigns(T, root, L) {
  await document.fonts?.load('800 100px Poppins').catch(() => 0);
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = '800 400px Poppins, sans-serif'; const m = x.measureText('RUGBY'), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent; x.fillText('RUGBY', 1024, 256 + (up - dn) / 2, 1130);
  for (const q of [-1, 1]) { x.save(); x.translate(1024 + q * 800, 256); x.rotate(-0.42); x.beginPath(); x.ellipse(0, 0, 205, 124, 0, 0, 7); x.fill(); x.clip(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 17; x.beginPath(); x.moveTo(-105, 0); x.lineTo(105, 0); for (const k of [-66, -22, 22, 66]) { x.moveTo(k, -27); x.lineTo(k, 27); } x.stroke(); x.lineWidth = 20; for (const k of [-1, 1]) { x.beginPath(); x.ellipse(k * 262, 0, 118, 150, 0, 0, 7); x.stroke(); } x.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; const cap = (up + dn) / 512;
  for (const s of L) { const h = s.flat ? s.h : s.h / cap, w = s.flat ? s.w : h * 4, g = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: new T.Color().setRGB(...s.lit.map(v => v * 0.95)) }));
    g.position.set(...s.at); g.rotation.set(s.flat ? -Math.PI / 2 : 0, s.flat ? 0 : s.ry, 0); g.name = 'sign'; g.castShadow = false; Object.assign(g.userData, { noInk: true, noDepth: true, noCheck: true, noFit: true, inkClass: 'hidden' }); root.add(g); }
}
