// World ink for the ricks look (ported from /tmp study ink/recipe/ink.js, itself an MIT port of
// claude-animated-shorts templates/bridge/ink.ts): black lines on the 3D WORLD's silhouettes, depth jumps, convex creases
// and contacts, screen-constant width (thins a little with distance), applied BEFORE the depth of field so the DOF
// blurs them with the background. No bare imports: THREE and the addons' Pass / FullScreenQuad are passed in.
//   - one RGBA HalfFloat pre-pass target: rgb = view normal, a = signed planar view distance (0 = sky / nothing; works with
//     the logarithmic depth buffer). look.js's lens DOF reads the same buffer (abs(a)), so there is no separate depth pass.
//   - classes (inkClass): 'world' (default: silhouettes + creases), 'silhouette' (foliage, sails, ropes, room shells:
//     outline only), 'occluder' (characters, sea: hide the world behind them and get no world ink themselves),
//     'hidden' (sky, clouds, smoke, fx cards: not in the pre-pass). Sprites, points, lines, transparent or
//     depthWrite:false materials, userData.ink hulls and userData.noDepth objects are always hidden.
//   - bakeInkNormals(geo, 'box'|'cyl') before merging a part: bevels then ink as one sharp crease.
//
//   import { makeInkPass, inkClass, bakeInkNormals } from '../../prototypes/ricks-look/ink.js';
//   (look.js does this for you: makeLook({ ink: true, inkOpts }) -> L.ink)

const DEF = {
  color: '#0b0a0c', strength: 1.0,          // near-black, neutral (reference cores luma 0-20 in focus)
  widthNear: 2.6, widthFar: 1.8,            // px at 1080x1920 for silhouettes / depth jumps, at distNear / distFar (replica fit of
  distNear: 3, distFar: 40,                 //   Ricks short12: 2.6 px near, 1.8 px from 40 m; the study's first port used 3.4 / 2.2 at 4 / 60 m)
  creaseScale: 0.55,                        // crease width / silhouette width (replica .55; reference 2.2 / 3.1 = .7 by FWHM)
  aa: 0,                                    // 0 = crisp coverage edge (edge sigma ~.5 px like Ricks); 1 = old 1-2-1 tent (sigma ~.8, soft)
  depthLo: 0.015, depthHi: 0.04,            // relative 1/z jump where depth lines start / are full
  angleLo: 40, angleHi: 55,                 // crease angle (deg) start / full
  concaveGain: 0.6,                         // contacts and inner corners (0 indoors for room-shell joins)
  farOpacity: 0.8, fadeNear: 120, fadeFar: 400,
  fogInk: 0.35,                             // fully fogged ink moves 35 % toward the fog colour
  gammaBlend: 1,                            // 1 = blend in display space over a LINEAR buffer (look.js srgb:true); 0 = buffer already display-referred
};

// pre-pass: normal + signed distance. Includes the log-depth chunks so it z-tests like the main render.
const PRE_VERT = /* glsl */`
#include <common>
#include <logdepthbuf_pars_vertex>
uniform mat3 cutUv; uniform vec2 grow; uniform float edgeOn;   // scene-light bright edges (scenelight.js) swell and are cut to the lit side in their own shader: do the same here, so the lens blur knows where they are
varying vec3 vEdge;
attribute vec3 inkN;   // optional baked 'snapped' normal (bakeInkNormals): bevels then ink as one sharp crease
varying vec3 vN; varying vec3 vV; varying vec2 vCut; varying vec3 vInkN;
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
void main() {
  vInkN = inkN;                                     // missing attribute reads (0,0,0): fragment keeps the real normal
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  vN = transformedNormal;
  vCut = (cutUv * vec3(uv, 1.0)).xy;
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vEdge = edgeOn > 1.5 ? position : normalize(mat3(modelMatrix) * normal);
  if (grow.x > 0.0) { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(normal) * grow.x, 1.0); vec2 gd = normalize((normalMatrix * normal).xy + 1e-5); gl_Position.xy += gd * grow.y * vec2(2.0 / 1080.0, 2.0 / 1920.0) * gl_Position.w; }
  #include <logdepthbuf_vertex>
  vV = mvPosition.xyz;
}`;
const PRE_FRAG = /* glsl */`
#include <logdepthbuf_pars_fragment>
uniform sampler2D tCut; uniform float cut; uniform float occ; uniform float flatN;
uniform mat3 normalMatrix;    // same program uniform as the vertex stage (not exact for InstancedMesh: don't bake those)
varying vec3 vN; varying vec3 vV; varying vec2 vCut; varying vec3 vInkN;
uniform float edgeOn, edgeTh; uniform vec3 edgeDir; varying vec3 vEdge;
void main() {
  if (edgeOn > 1.5 ? dot(normalize(vEdge.xy), normalize(edgeDir.xy)) < edgeTh : (edgeOn > 0.5 && dot(normalize(vEdge), normalize(edgeDir)) < edgeTh)) discard;
  #include <logdepthbuf_fragment>
  if (cut > 0.0 && texture2D(tCut, vCut).a < cut) discard;
  vec3 n = dot(vN, vN) < 1e-8 ? normalize(cross(dFdx(vV), dFdy(vV))) : normalize(vN);
  float L = length(vInkN);
  if (L > 0.3) {   // baked snap normal, snapped PER FRAGMENT so a bevel flips face exactly at its middle (a hard crease)
    vec3 o = vInkN, a = abs(o), s;
    if (L > 1.2) s = abs(o.y) > length(o.xz) ? vec3(0.0, sign(o.y), 0.0) : normalize(vec3(o.x, 0.0, o.z));   // 'cyl' (stored x2)
    else s = a.x >= a.y && a.x >= a.z ? vec3(sign(o.x), 0.0, 0.0) : (a.y >= a.z ? vec3(0.0, sign(o.y), 0.0) : vec3(0.0, 0.0, sign(o.z)));
    n = normalize(normalMatrix * s);
  }
  n *= gl_FrontFacing ? 1.0 : -1.0;
  if (flatN > 0.5) n = vec3(0.0, 0.0, 1.0);   // 'silhouette' class (foliage, sails, rope): outline only, no inner creases
  float d = -vV.z;                            // planar view depth (m): the 2nd difference of 1/d is 0 on planes
  gl_FragColor = vec4(n, occ > 0.5 ? -d : d);  // occluders: negative distance
}`;

const FS_VERT = /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const MASK_FRAG = /* glsl */`
uniform sampler2D tPre; uniform vec2 texel;
uniform float wNear, wFar, dNear, dFar, creaseScale, depthLo, depthHi, cosLo, cosHi, concaveGain;
uniform float farOpacity, fadeNear, fadeFar, strength, pxScale, p00, p11; uniform vec2 fogRange;
varying vec2 vUv;
#define RMAX 6
const vec2 STEP[4] = vec2[4](vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 1.0), vec2(1.0, -1.0));
const float SLEN[4] = float[4](1.0, 1.0, 1.41421, 1.41421);
vec4 P(vec2 uv) { return textureLod(tPre, uv, 0.0); }
// distance of an empty (sky) sample = very far; occluders keep their (positive) distance for the depth test
float Z(vec4 s) { return s.a == 0.0 ? 1e5 : abs(s.a); }
vec3 viewPos(vec2 uv, float d) { vec2 n = uv * 2.0 - 1.0; return vec3(n.x * d / p00, n.y * d / p11, -d); }
float crease(vec3 n0, vec3 P0, float zc, vec2 uq) {
  vec4 q = P(uq);
  if (q.a <= 0.0) return 0.0;                                   // sky or occluder: never a crease
  float zq = q.a; if (abs(zq - zc) > zc * depthLo) return 0.0;   // depth jump, handled by the depth term
  float k = 1.0 - smoothstep(cosHi, cosLo, dot(n0, q.xyz));
  if (dot(viewPos(uq, zq) - P0, n0) > 0.0) k *= concaveGain;    // concave fold (contact, inner corner)
  return k;
}
void main() {
  vec4 c = P(vUv);
  if (c.a <= 0.0) { gl_FragColor = vec4(0.0); return; }        // sky / occluder pixel: no world ink here
  float zc = c.a;
  float t = clamp(log(zc / dNear) / log(dFar / dNear), 0.0, 1.0);
  float w = mix(wNear, wFar, t) * pxScale;                       // line width (px) at this distance
  float hc = 0.5 * w * creaseScale;
  // early-out: 8 taps at the line radius; flat, same-depth neighbourhoods skip the loop
  float R = ceil(w) + 1.0; bool any = false;
  for (int a = 0; a < 4; a++) {
    vec2 o = STEP[a] * texel * R;
    vec4 s1 = P(vUv - o), s2 = P(vUv + o);
    float z1 = Z(s1), z2 = Z(s2);
    if (abs(z1 - zc) > zc * depthLo * 0.5 || abs(z2 - zc) > zc * depthLo * 0.5 || s1.a <= 0.0 || s2.a <= 0.0
        || dot(c.xyz, s1.xyz) < cosLo || dot(c.xyz, s2.xyz) < cosLo) { any = true; break; }
  }
  if (!any) { gl_FragColor = vec4(0.0); return; }
  float Wc = 1.0 / zc; vec3 n0 = c.xyz; vec3 P0 = viewPos(vUv, zc);
  float eD = 0.0, eN = 0.0;
  for (int a = 0; a < 4; a++) {
    for (int r = 1; r <= RMAX; r++) {
      vec2 o = STEP[a] * texel * float(r);
      float d = (float(r) - 0.5) * SLEN[a];
      float cw = clamp(w + 0.5 - d, 0.0, 1.0), ch = clamp(hc + 0.5 - d, 0.0, 1.0);
      if (cw <= 0.0 && ch <= 0.0) break;
      float z1 = Z(P(vUv - o)), z2 = Z(P(vUv + o));
      float s = (1.0 / z1 + 1.0 / z2 - 2.0 * Wc) / Wc;          // signed 2nd difference of 1/z: 0 on planes
      eD = max(eD, smoothstep(depthLo, depthHi, -s) * cw);         // only the NEAR side of a jump is inked
      if (ch > 0.0) eN = max(eN, max(crease(n0, P0, zc, vUv - o), crease(n0, P0, zc, vUv + o)) * ch);
    }
  }
  float ink = max(eD, eN) * strength * mix(1.0, farOpacity, t) * (1.0 - smoothstep(fadeNear, fadeFar, zc));
  float fogK = fogRange.y > fogRange.x ? clamp((zc - fogRange.x) / (fogRange.y - fogRange.x), 0.0, 1.0) : 0.0;
  gl_FragColor = vec4(ink, fogK, 0.0, 1.0);
}`;

const COMP_FRAG = /* glsl */`
uniform sampler2D tDiffuse; uniform sampler2D tMask; uniform vec2 texel; uniform vec3 inkColor; uniform vec3 fogColor;
uniform float fogInk; uniform float gammaBlend; uniform float aa; uniform int debug; varying vec2 vUv;
float m(float x, float y) { return texture2D(tMask, vUv + vec2(x, y) * texel).r; }
void main() {
  float a0 = m(0.0, 0.0);
  float a = aa < 0.01 ? a0 : mix(a0, (4.0 * a0 + 2.0 * (m(1.0, 0.0) + m(-1.0, 0.0) + m(0.0, 1.0) + m(0.0, -1.0))
    + m(1.0, 1.0) + m(-1.0, 1.0) + m(1.0, -1.0) + m(-1.0, -1.0)) / 16.0, aa);   // optional 1-2-1 tent (softer anti-aliasing)
  vec4 c = texture2D(tDiffuse, vUv);
  if (debug == 1) { gl_FragColor = vec4(vec3(1.0 - a), 1.0); return; }
  float fk = texture2D(tMask, vUv).g;
  vec3 ic = mix(inkColor, fogColor, fk * fogInk);
  // blend in DISPLAY space like Canvas2D (the characters' strokes), so coverage width = visible width. In look.js the
  // composer buffers already hold display values (no OutputPass / colour-space encode on the way to the canvas), so the
  // blend is a plain mix there (gammaBlend 0). Use gammaBlend 1 behind an OutputPass that encodes linear -> sRGB.
  if (gammaBlend > 0.5) { vec3 g = pow(max(c.rgb, 0.0), vec3(1.0 / 2.2)); gl_FragColor = vec4(pow(mix(g, pow(ic, vec3(1.0 / 2.2)), a), vec3(2.2)), c.a); }
  else gl_FragColor = vec4(mix(c.rgb, ic, a), c.a);
}`;

/** Bake snapped normals for the ink pre-pass into attribute 'inkN' (call on a part's own geometry BEFORE it is merged or
 *  transformed, e.g. in props.js board() / cooper()). 'box': snap to the dominant local axis, so a 0.01-0.04 m bevel
 *  inks as one crease along its middle (smooth bevel normals turn only ~4 deg per pixel and never fire the crease test).
 *  'cyl': caps vs sides (snap y when |ny| > 0.707, else horizontal radial), so barrel / mug / post rims ink. */
export function bakeInkNormals(geo, mode = 'box') {
  const n = geo.attributes.normal, out = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { let x = n.getX(i), y = n.getY(i), z = n.getZ(i); const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
    if (mode === 'cyl') { if (ay > 0.7071) { x = 0; z = 0; y = Math.sign(y); } else { const l = Math.hypot(x, z) || 1; x /= l; z /= l; y = 0; } }
    else if (ax >= ay && ax >= az) { x = Math.sign(x); y = 0; z = 0; } else if (ay >= az) { y = Math.sign(y); x = 0; z = 0; } else { z = Math.sign(z); x = 0; y = 0; }
    const k = mode === 'cyl' ? 2 : 1;   // 'cyl' is stored at length 2 so the fragment knows which rule to use
    out[i * 3] = x * k; out[i * 3 + 1] = y * k; out[i * 3 + 2] = z * k; }
  if (n.isInterleavedBufferAttribute) throw new Error('bakeInkNormals: bake the part before it is interleaved');
  geo.setAttribute('inkN', new n.constructor(out, 3)); return geo;
}

/** Mark a subtree: 'world' (default: silhouettes + creases), 'silhouette' (foliage, sails, ropes: outline only),
 *  'occluder' (characters, sea: hide the world, never inked), 'hidden' (sky, clouds, smoke, fx cards: not in the pre-pass). */
export function inkClass(root, cls) { root.traverse((o) => { o.userData.inkClass = cls; }); }

/** makeInkPass(THREE, { Pass, FullScreenQuad }, scene, camera, options): an EffectComposer pass (reads readBuffer,
 *  writes writeBuffer). p.inkOn = false keeps only the pre-pass (depth for the DOF) and passes the image through
 *  untouched; p.active = false skips everything. p.set({...}) changes any DEF option live; p.pre is the pre-pass target. */
export function makeInkPass(THREE, { Pass, FullScreenQuad }, scene, camera, options = {}) {
 class InkPass extends Pass {
  constructor(scene, camera, options = {}) {
    super();
    this.inkOn = true; this.active = true;
    const o = { ...DEF, ...options };
    this.scene = scene; this.camera = camera; this.debug = 0; this.needsSwap = true;
    this.pre = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, samples: 0 });
    this.mask = new THREE.WebGLRenderTarget(1, 1, { type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    this.preMat = new THREE.ShaderMaterial({ vertexShader: PRE_VERT, fragmentShader: PRE_FRAG, side: THREE.DoubleSide,
      uniforms: { tCut: { value: null }, cut: { value: 0 }, occ: { value: 0 }, flatN: { value: 0 }, grow: { value: new THREE.Vector2() }, edgeOn: { value: 0 }, edgeTh: { value: 0 }, edgeDir: { value: new THREE.Vector3() }, cutUv: { value: new THREE.Matrix3() } } });
    // per object: occluder flag and the material's alpha cut-out (painted heads, leaves, rope cards keep their shape)
    this.preMat.onBeforeRender = (_r, _s, _c, _g, obj, group) => {
      const mat = obj.material, src = Array.isArray(mat) ? mat[group?.materialIndex ?? 0] : mat, u = this.preMat.uniforms;
      const map = src && src.alphaTest > 0 ? src.map : null;
      u.tCut.value = map; u.cut.value = map ? (src.userData.preCut ?? src.alphaTest) : 0; if (map) { map.updateMatrix(); u.cutUv.value.copy(map.matrix); }
      u.occ.value = obj.userData.inkClass === 'occluder' ? 1 : 0; u.flatN.value = obj.userData.inkClass === 'silhouette' ? 1 : 0;
      const ed = obj.userData.edge; u.grow.value.set(ed ? ed.w : 0, ed ? ed.px : 0); u.edgeOn.value = ed ? (ed.flat ? 2 : 1) : 0; if (ed) { u.edgeTh.value = ed.th; u.edgeDir.value.set(ed.dir.x, ed.dir.y, ed.dir.z || 0); }
      this.preMat.uniformsNeedUpdate = true;
    };
    const texel = new THREE.Vector2(1, 1);
    this.maskMat = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: MASK_FRAG, depthTest: false, depthWrite: false, uniforms: {
      tPre: { value: this.pre.texture }, texel: { value: texel }, p00: { value: 1 }, p11: { value: 1 }, pxScale: { value: 1 },
      wNear: { value: o.widthNear }, wFar: { value: o.widthFar }, dNear: { value: o.distNear }, dFar: { value: o.distFar },
      creaseScale: { value: o.creaseScale }, depthLo: { value: o.depthLo }, depthHi: { value: o.depthHi },
      cosLo: { value: Math.cos(o.angleLo * Math.PI / 180) }, cosHi: { value: Math.cos(o.angleHi * Math.PI / 180) },
      concaveGain: { value: o.concaveGain }, farOpacity: { value: o.farOpacity }, fadeNear: { value: o.fadeNear }, fadeFar: { value: o.fadeFar },
      strength: { value: o.strength }, fogRange: { value: new THREE.Vector2() } } });
    this.compMat = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: COMP_FRAG, depthTest: false, depthWrite: false, uniforms: {
      tDiffuse: { value: null }, tMask: { value: this.mask.texture }, texel: { value: texel }, inkColor: { value: new THREE.Color(o.color) },
      fogColor: { value: new THREE.Color() }, fogInk: { value: o.fogInk }, gammaBlend: { value: o.gammaBlend }, aa: { value: o.aa }, debug: { value: 0 } } });
    this.quad = new FullScreenQuad(this.maskMat);
    this.hidden = []; this.clear = new THREE.Color();
  }
  set(opts) { const u = this.maskMat.uniforms; const k = { widthNear: 'wNear', widthFar: 'wFar', distNear: 'dNear', distFar: 'dFar' };
    for (const [n, v] of Object.entries(opts)) { if (n === 'color') this.compMat.uniforms.inkColor.value.set(v); else if (n === 'angleLo') u.cosLo.value = Math.cos(v * Math.PI / 180);
      else if (n === 'angleHi') u.cosHi.value = Math.cos(v * Math.PI / 180); else if (n === 'fogInk' || n === 'aa' || n === 'gammaBlend') this.compMat.uniforms[n].value = v; else if (u[k[n] || n]) u[k[n] || n].value = v; } }
  setSize(w, h) { this.pre.setSize(w, h); this.mask.setSize(w, h); this.maskMat.uniforms.texel.value.set(1 / w, 1 / h); this.maskMat.uniforms.pxScale.value = h / 1920; }
  render(renderer, writeBuffer, readBuffer) {
    this.needsSwap = this.active && this.inkOn;
    if (!this.active) return;
    const scene = this.scene, cam = this.camera, H = this.hidden; H.length = 0;
    // 1) pre-pass (world + occluders; hidden things off). One traversal, like look.js's depth pass.
    scene.traverse((x) => { if (!x.visible) return; const m = x.material;
      if (x.userData.inkClass === 'hidden' || x.userData.ink || x.userData.noDepth || x.isSprite || x.isPoints || x.isLine
        || (m && !Array.isArray(m) && (m.transparent || m.depthWrite === false))) { H.push(x); x.visible = false; } });
    const bg = scene.background, ov = scene.overrideMaterial, shadowAuto = renderer.shadowMap.autoUpdate, ac = renderer.autoClear;
    renderer.getClearColor(this.clear); const ca = renderer.getClearAlpha();
    scene.background = null; scene.overrideMaterial = this.preMat; renderer.shadowMap.autoUpdate = false; renderer.autoClear = false;
    renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(this.pre); renderer.clear(true, true, false); renderer.render(scene, cam);
    scene.background = bg; scene.overrideMaterial = ov; renderer.shadowMap.autoUpdate = shadowAuto; renderer.setClearColor(this.clear, ca);
    H.forEach((x) => { x.visible = true; });
    if (!this.inkOn) { renderer.autoClear = ac; return; }   // depth-only (DOF without ink): image untouched, no swap
    // 2) mask
    const u = this.maskMat.uniforms, e = cam.projectionMatrix.elements; u.p00.value = e[0]; u.p11.value = e[5];
    const fog = scene.fog; if (fog && fog.isFog) { u.fogRange.value.set(fog.near, fog.far); this.compMat.uniforms.fogColor.value.copy(fog.color); } else u.fogRange.value.set(0, 0);
    this.quad.material = this.maskMat; renderer.setRenderTarget(this.mask); this.quad.render(renderer);
    // 3) composite readBuffer + ink -> writeBuffer
    this.compMat.uniforms.tDiffuse.value = readBuffer.texture; this.compMat.uniforms.debug.value = this.debug;
    this.quad.material = this.compMat; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
    renderer.autoClear = ac;
  }
  dispose() { this.pre.dispose(); this.mask.dispose(); this.preMat.dispose(); this.maskMat.dispose(); this.compMat.dispose(); this.quad.dispose(); }
 }
 return new InkPass(scene, camera, options);
}
