// Studio finish for any Ricks-look set (george, 29 Dec 2026: "ours feel like a school kid's cartoon whilst his feel genuinely like a studio made it").
// Works on sets that already exist: no re-modelling, no baking. What it adds, in the order it matters:
//   1 uneven light: one real sun (through the windows indoors), soft window light that falls off into the room, coloured dark corners
//   2 real surfaces: photo-scanned relief, stains and scuffs over the flat paint (surfaces/*.jpg, ambientCG, CC0: no credit owed)
//   3 contact: soft darkening where things meet (from the ink pass's depth, no extra render)
//   4 glossy floors and worktops: a blurred mirror of the room, and the window's shape in shiny things
//   5 air: visible beams that people and props block, and drifting specks that light up inside them
//   6 thin, softer world ink with bright worn edges in place of heavy black lines (characters keep their ink)
// Everything is a pure function of time, so frames can be rendered in any order on any machine.
//
//   import { makeStudio } from '../../prototypes/ricks-look/studio.js';
//   const ST = await makeStudio(THREE, { L, scene, cam, sun, Pass, FullScreenQuad });      // before wrapping
//   ST.wrap(setGroup, { skip, classes: { wood: [mat, ...], ... } });                        // instead of TN.wrapScene for this set
//   per frame, once camera and sun are placed:  ST.frame(t, setGroup, LIGHT);  L.render();
// LIGHT (set's own coordinates): { sun: [r,g,b], dir: Vector3 (to the sun), windows: [{ c, u, v, n, w, h, col }], bounce: { p, col }, amb: [top, low],
//   haze, dust: { box: [min, max], n }, floorY }. No windows = open air: the sun is everywhere and only shadows cut the beams.
const N_WIN = 4;
const SURF = { wood: [1.1, 0.55, 0.5], wall: [0.8, 0.8, 0.34], paper: [2.2, 0.10, 0.07], stone: [0.7, 0.8, 0.8], grit: [1.2, 1.1, 0.9], cloth: [3.2, 0.7, 0.5], marble: [0.9, 0.35, 0.45], soil: [0.8, 1.4, 1.0], paint: [0.9, 0.22, 0.28], metal: [1.2, 0.5, 0.35] };   // repeats per metre, relief, colour change
const TEXOF = { paper: 'cloth', paint: 'wall', metal: 'scratch' };
const COMMON = /* glsl */`
uniform vec3 uSunDir, uSunCol; uniform int uNW; uniform vec3 uWC[${N_WIN}], uWU[${N_WIN}], uWV[${N_WIN}], uWN[${N_WIN}], uWCol[${N_WIN}]; uniform float uWOpen;
float winMask(vec3 p) { if (uNW == 0) return 1.0; float m = 0.0;
  for (int i = 0; i < ${N_WIN}; i++) { if (i >= uNW) break; float dn = dot(uSunDir, uWN[i]); if (dn > -0.02) continue; float t = dot(uWC[i] - p, uWN[i]) / dn; if (t < 0.0) continue;
    vec3 h = p + uSunDir * t - uWC[i]; float a = dot(h, uWU[i]) / dot(uWU[i], uWU[i]), b = dot(h, uWV[i]) / dot(uWV[i], uWV[i]); float s = 0.012 + 0.018 * t, sa = s / length(uWU[i]), sb = s / length(uWV[i]);
    m += smoothstep(1.0 + sa, 1.0 - sa, abs(a)) * smoothstep(1.0 + sb, 1.0 - sb, abs(b)); } return min(m, 1.0); }
`;
export async function makeStudio(THREE, { L, scene, cam, sun, Pass, FullScreenQuad, base = '../../prototypes/ricks-look/surfaces/' }) {
  const V3 = () => new THREE.Vector3(), arr = () => [...Array(N_WIN)].map(V3);
  const load = (n) => new Promise((ok, no) => new THREE.TextureLoader().load(base + n + '.jpg', t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; ok(t); }, undefined, no));
  const T = {}; await Promise.all(['wood', 'wall', 'stone', 'grit', 'cloth', 'marble', 'soil', 'worn', 'scratch'].map(async n => { T[n] = await load(n); }));
  const mirrorRT = new THREE.WebGLRenderTarget(432, 768, { type: THREE.HalfFloatType, generateMipmaps: false });
  const U = { uOrg: { value: V3() }, uSunDir: { value: V3() }, uSunCol: { value: V3() }, uNW: { value: 0 }, uWC: { value: arr() }, uWU: { value: arr() }, uWV: { value: arr() }, uWN: { value: arr() }, uWCol: { value: arr() }, uWOpen: { value: 0 },
    uAmbT: { value: V3() }, uAmbL: { value: V3() }, uBP: { value: V3() }, uBC: { value: V3() }, uWorn: { value: T.worn }, uMir: { value: mirrorRT.texture }, uMirM: { value: new THREE.Matrix4() }, uFloorY: { value: 0 }, uMirOn: { value: 0 }, uDirt: { value: 1 } };
  // ------------------------------------------------------------------ surfaces and light on every world material
  const DIR = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
  const LFB = THREE.ShaderChunk.lights_fragment_begin.replace(DIR, `float vis_ = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
    if ( UNROLLED_LOOP_INDEX == 0 ) { vis_ *= winMask(vSP); sunVis = vis_; } directLight.color *= vis_;`);
  if (LFB === THREE.ShaderChunk.lights_fragment_begin) throw new Error('studio.js: lights_fragment_begin changed (three version?)');
  const done = new WeakSet(), stats = {};
  function material(m, cls, mirror) {
    if (!m || done.has(m) || !m.isMeshStandardMaterial) return; done.add(m); stats[cls] = (stats[cls] || 0) + 1;
    const [rep, nk, ck] = SURF[cls] || SURF.paint, det = { value: T[TEXOF[cls] || cls] || T.wall }, prev = m.onBeforeCompile, hard = cls === 'metal' || cls === 'paint' || cls === 'marble';
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, U, { uDet: det });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uOrg; varying vec3 vSP, vSN;')
        .replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 q = vec4(transformed, 1.0); vec3 nn = objectNormal;
  #ifdef USE_INSTANCING
    q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
  #endif
    vSP = mat3(modelMatrix) * q.xyz + (modelMatrix[3].xyz - uOrg); vSN = mat3(modelMatrix) * nn; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSP, vSN; uniform sampler2D uDet, uWorn, uMir; uniform vec3 uAmbT, uAmbL, uBP, uBC; uniform float uFloorY, uMirOn, uDirt; uniform mat4 uMirM; ${COMMON}
vec3 triW(vec3 n) { vec3 b = pow(abs(n), vec3(5.0)); return b / (b.x + b.y + b.z); }
vec3 gDet, gOff; float gWorn; vec3 gN;`)
        .replace('#include <map_fragment>', `#include <map_fragment>
  { gN = normalize(vSN) * (gl_FrontFacing ? 1.0 : -1.0); vec3 b = triW(gN), p = vSP * ${rep.toFixed(2)};
    vec3 dx = texture2D(uDet, p.zy).rgb, dy = texture2D(uDet, p.xz).rgb, dz = texture2D(uDet, p.xy).rgb; gDet = dx * b.x + dy * b.y + dz * b.z;
    vec2 ax = dx.xy * 2.0 - 1.0, ay = dy.xy * 2.0 - 1.0, az = dz.xy * 2.0 - 1.0; gOff = vec3(0.0, ax.y, ax.x) * b.x + vec3(ay.x, 0.0, -ay.y) * b.y + vec3(az.x, az.y, 0.0) * b.z;
    vec3 w = vSP * 0.42 + 0.37; gWorn = texture2D(uWorn, w.zy).b * b.x + texture2D(uWorn, w.xz).b * b.y + texture2D(uWorn, w.xy).b * b.z;
    vec3 q = vSP * 0.23; float big = texture2D(uDet, q.zy).b * b.x + texture2D(uDet, q.xz).b * b.y + texture2D(uDet, q.xy).b * b.z;   // broad uneven patches
    diffuseColor.rgb *= 1.0 + ${(cls === 'metal' ? 0 : ck).toFixed(2)} * ((gDet.b - 0.5) * 1.5 + (big - 0.5) * 0.9);
    ${cls === 'paper' ? '' : 'diffuseColor.rgb *= 1.0 - uDirt * 0.20 * gWorn;'}
    float low = ${cls === 'paper' ? '0.0' : '1.0'} * smoothstep(0.55, 0.0, vSP.y - uFloorY) * (1.0 - b.y); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.66, 0.60, 0.56), uDirt * low * (0.45 + 0.8 * big));   // grubby near the floor
  }`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor * ${(hard ? 0.72 : 1).toFixed(2)} + (0.5 - gDet.b) * 0.3 + gWorn * 0.35, 0.06, 1.0);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  normal = normalize(normal + mat3(viewMatrix) * gOff * ${nk.toFixed(2)});`)
        .replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  { vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz), alb = diffuseColor.rgb, vW = normalize((vec4(geometryViewDir, 0.0) * viewMatrix).xyz), rW = reflect(-vW, nW);
#if NUM_DIR_LIGHTS > 0
    reflectedLight.directDiffuse -= sunVis * max(dot(geometryNormal, directionalLights[0].direction), 0.0) * directionalLights[0].color * BRDF_Lambert(diffuseColor.rgb);
#endif
    float nl = max(dot(nW, uSunDir), 0.0); vec3 E = uSunCol * sunVis * (0.12 + 0.88 * nl);
    E += mix(uAmbL, uAmbT, 0.5 + 0.5 * nW.y);
    vec3 spec = vec3(0.0); float ro = max(roughnessFactor, 0.08);
    for (int i = 0; i < ${N_WIN}; i++) { if (i >= uNW) break; vec3 d = uWC[i] - vSP; float r2 = dot(d, d), A = 4.0 * length(uWU[i]) * length(uWV[i]); vec3 l = d / sqrt(r2);
      float cs = max(dot(-l, uWN[i]), 0.0) * 0.85 + 0.15, cr = max(dot(nW, l) * 0.8 + 0.2, 0.0); E += uWCol[i] * cs * cr * A / (r2 + A * 0.6);
      float dn = dot(rW, uWN[i]); if (dn < -0.01) { float t = dot(uWC[i] - vSP, uWN[i]) / dn; if (t > 0.0) { vec3 h = vSP + rW * t - uWC[i]; float a = dot(h, uWU[i]) / dot(uWU[i], uWU[i]), b = dot(h, uWV[i]) / dot(uWV[i], uWV[i]); float s = 0.04 + ro * 1.6;
        spec += uWCol[i] * smoothstep(1.0 + s, 1.0 - s, abs(a)) * smoothstep(1.0 + s, 1.0 - s, abs(b)) / (1.0 + ro * ro * 14.0); } } }
    { vec3 d = uBP - vSP; float r2 = dot(d, d) + 0.35; vec3 l = d / sqrt(r2); E += uBC * max(dot(nW, l) * 0.7 + 0.3, 0.0) / r2; }
    float fr = 0.04 + 0.96 * pow(1.0 - max(dot(nW, vW), 0.0), 5.0); vec3 F = mix(vec3(fr), max(alb, vec3(fr)), metalnessFactor);
    reflectedLight.directDiffuse = max(reflectedLight.directDiffuse, vec3(0.0)) + alb * E; reflectedLight.indirectDiffuse = vec3(0.0);
    reflectedLight.directSpecular *= 0.6; reflectedLight.indirectSpecular *= 0.35; reflectedLight.indirectSpecular += spec * F * 1.6;
${mirror ? `    if (uMirOn > 0.5 && nW.y > 0.6) { vec4 mq = uMirM * vec4(vSP, 1.0); vec2 uv = mq.xy / mq.w + nW.xz * 0.05; vec3 acc = vec3(0.0); float ws = 0.0; float rad = 0.004 + 0.022 * ro;
      for (int i = 0; i < 14; i++) { float f = float(i) + 0.5, a = f * 2.39996; vec2 o = vec2(cos(a) * 0.75, sin(a) * 1.25) * sqrt(f / 14.0) * rad; acc += min(texture2D(uMir, uv + o).rgb, vec3(4.0)); ws += 1.0; }
      reflectedLight.indirectSpecular += acc / ws * clamp(fr * 1.4 + 0.10, 0.0, 0.62) * (1.0 - 0.6 * gWorn); }` : ''}
  }`); };
    m.customProgramCacheKey = () => `studio|${cls}|${mirror ? 1 : 0}|${prev ? prev.toString().length : 0}`; m.needsUpdate = true;
  }
  const guess = (m) => { if (m.metalness > 0.3) return 'metal'; const n = (m.name || '').toLowerCase(); for (const k of Object.keys(SURF)) if (n.includes(k)) return k; return m.map ? 'wall' : 'paint'; };
  /** classes: { wood: [materials], wall: [...], cloth, stone, grit, marble, soil, metal, paint, paper }; cls: one class for everything (hand props: 'paper'); mirror: [materials] that act as a glossy floor */
  function wrap(root, { skip = [], classes = {}, mirror = [], cls = null } = {}) { const S = new Set(skip.filter(Boolean)), C = new Map(); for (const [k, l] of Object.entries(classes)) l.forEach(m => m && C.set(m, k)); const Mi = new Set(mirror);
    const walk = (o) => { if (S.has(o) || o.userData.noTone) return; if (o.isMesh) for (const m of [].concat(o.material)) if (m && !m.transparent) { material(m, C.get(m) || cls || guess(m), Mi.has(m)); if (Mi.has(m)) o.userData.mirrorFloor = true; } o.children.forEach(walk); }; walk(root); return stats; }

  // ------------------------------------------------------------------ passes: contact shade, then beams (both read the ink pre-pass)
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', pre = L.ink.pre.texture, HW = 540, HH = 960;
  const rt = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }), aoA = rt(HW, HH), aoB = rt(HW, HH), beA = rt(HW / 2, HH / 2), beB = rt(HW / 2, HH / 2);
  const mk = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false });
  const PU = { tPre: { value: pre }, p00: { value: 1 }, p11: { value: 1 } }, HEAD = 'varying vec2 vUv; uniform sampler2D tPre; uniform float p00, p11; vec3 vp(vec2 u, float d){ vec2 n = u * 2.0 - 1.0; return vec3(n.x * d / p00, n.y * d / p11, -d); } float dz(vec2 u){ float a = texture2D(tPre, u).a; return a == 0.0 ? 60.0 : abs(a); }\n';
  const aoM = mk({ ...PU, uR: { value: 0.34 } }, HEAD + `uniform float uR; float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec4 c = texture2D(tPre, vUv); if (c.a <= 0.0) { gl_FragColor = vec4(1.0, dz(vUv), 0.0, 1.0); return; } vec3 P = vp(vUv, c.a), n = c.xyz; float rot = h12(gl_FragCoord.xy) * 6.2831, o1 = 0.0, o2 = 0.0;
      for (int i = 0; i < 20; i++) { float f = (float(i) + 0.5) / 20.0, a = float(i) * 2.39996 + rot, R = i % 2 == 0 ? uR : uR * 3.2; vec2 o = vec2(cos(a), sin(a)) * sqrt(f) * R / c.a * 0.5 * vec2(p00, p11); vec2 u = vUv + o; if (u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) continue;
        vec3 q = vp(u, dz(u)) - P; float r2 = dot(q, q), nd = max(dot(q, n) / sqrt(r2 + 1e-5) - 0.12, 0.0), w = nd / (1.0 + r2 / (R * R) * 2.0) * step(r2, R * R * 9.0); if (i % 2 == 0) o1 += w; else o2 += w; }
      gl_FragColor = vec4(clamp(1.0 - (o1 * 0.16 + o2 * 0.13), 0.0, 1.0), c.a, 0.0, 1.0); }`);
  const blM = mk({ tA: { value: null }, d: { value: new THREE.Vector2() } }, `varying vec2 vUv; uniform sampler2D tA; uniform vec2 d; void main(){ vec4 c = texture2D(tA, vUv); vec4 s = c; float w = 1.0; for (int i = -4; i <= 4; i++) { if (i == 0) continue; vec4 q = texture2D(tA, vUv + d * float(i)); float k = exp(-float(i * i) * 0.09) * step(abs(q.y - c.y), 0.04 * c.y + 0.01); s += q * k; w += k; } gl_FragColor = vec4(s.x / w, c.y, 0.0, 1.0); }`);
  const beM = mk({ ...PU, ...U, tSh: { value: null }, shM: { value: new THREE.Matrix4() }, camW: { value: new THREE.Matrix4() }, uT: { value: 0 }, uHaze: { value: 0 }, uFar: { value: 7 } }, '#include <common>\n#include <packing>\n' + HEAD + `uniform sampler2D tSh; uniform mat4 shM, camW; uniform vec3 uOrg; uniform float uT, uFar; ${COMMON}
    float hn(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); } float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hn(i), hn(i + vec3(1,0,0)), f.x), mix(hn(i + vec3(0,1,0)), hn(i + vec3(1,1,0)), f.x), f.y), mix(mix(hn(i + vec3(0,0,1)), hn(i + vec3(1,0,1)), f.x), mix(hn(i + vec3(0,1,1)), hn(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){ float D = min(dz(vUv), uFar); vec3 e = vp(vUv, 1.0), r = mat3(camW) * e, o = camW[3].xyz; float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), acc = 0.0; const int N = 26;
      for (int i = 0; i < N; i++) { vec3 p = o + r * D * (float(i) + j) / float(N), l = p; float m = winMask(l); if (m < 0.01) continue; vec4 s = shM * vec4(p, 1.0); float v = step(s.z / s.w - 0.0004, unpackRGBAToDepth(texture2D(tSh, s.xy / s.w))); acc += m * v * (0.55 + 0.9 * vn(l * 2.6 + vec3(uT * 0.10, -uT * 0.05, uT * 0.06))); }
      float ph = 0.5 + 0.5 * pow(max(dot(normalize(r), uSunDir), 0.0), 3.0); gl_FragColor = vec4(acc / float(N) * D * ph, dz(vUv), 0.0, 1.0); }`);
  const coM = mk({ tDiffuse: { value: null }, tAO: { value: aoB.texture }, tBe: { value: beB.texture }, tPre: { value: pre }, uHaze: { value: 0 }, uBeam: { value: V3() }, uAOc: { value: new THREE.Vector3(0.20, 0.12, 0.22) }, uAO: { value: 1 }, uSun: U.uSunCol }, `varying vec2 vUv; uniform sampler2D tDiffuse, tAO, tBe, tPre; uniform float uHaze, uAO; uniform vec3 uBeam, uAOc;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float a = texture2D(tPre, vUv).a; if (a > 0.0) { float o = pow(texture2D(tAO, vUv).r, 1.5 * uAO); float y = dot(c.rgb, vec3(0.3, 0.59, 0.11)); o = mix(o, 1.0, 0.45 * smoothstep(0.7, 1.8, y)); c.rgb *= mix(uAOc, vec3(1.0), o); }
      c.rgb += uBeam * uHaze * texture2D(tBe, vUv).r; gl_FragColor = c; }`);
  const quad = new FullScreenQuad(aoM), pass = new Pass(); pass.needsSwap = true; let cur = null;
  pass.render = function (r, wb, rb) { const ac = r.autoClear; r.autoClear = false; const run = (m, target) => { quad.material = m; r.setRenderTarget(target); quad.render(r); }; const e = cam.projectionMatrix.elements; PU.p00.value = e[0]; PU.p11.value = e[5];
    run(aoM, aoA); blM.uniforms.tA.value = aoA.texture; blM.uniforms.d.value.set(1 / HW, 0); run(blM, aoB); blM.uniforms.tA.value = aoB.texture; blM.uniforms.d.value.set(0, 1 / HH); run(blM, aoA); coM.uniforms.tAO.value = aoA.texture;
    if (cur && cur.haze > 0 && sun.shadow.map) { beM.uniforms.tSh.value = sun.shadow.map.texture; const org = U.uOrg.value, mv = new THREE.Matrix4().makeTranslation(org); beM.uniforms.shM.value.copy(sun.shadow.matrix).multiply(mv); beM.uniforms.camW.value.copy(cam.matrixWorld); beM.uniforms.camW.value.elements[12] -= org.x; beM.uniforms.camW.value.elements[13] -= org.y; beM.uniforms.camW.value.elements[14] -= org.z;
      run(beM, beA); blM.uniforms.tA.value = beA.texture; blM.uniforms.d.value.set(2 / HW, 0); run(blM, beB); blM.uniforms.tA.value = beB.texture; blM.uniforms.d.value.set(0, 2 / HH); run(blM, beA); coM.uniforms.tBe.value = beA.texture; coM.uniforms.uHaze.value = cur.haze; coM.uniforms.uBeam.value.copy(U.uSunCol.value); } else coM.uniforms.uHaze.value = 0;
    coM.uniforms.tDiffuse.value = rb.texture; run(coM, this.renderToScreen ? null : wb); r.autoClear = ac; };
  const at = L.composer.passes.indexOf(L.ink); L.composer.insertPass(pass, at + 1);

  // ------------------------------------------------------------------ specks in the air
  const DN = 260, dg = new THREE.BufferGeometry(); { const a = new Float32Array(DN * 3), b = new Float32Array(DN * 4); let q = 77; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < DN; i++) { a.set([r(), r(), r()], i * 3); b.set([r(), r(), r(), r()], i * 4); } dg.setAttribute('position', new THREE.BufferAttribute(a, 3)); dg.setAttribute('rnd', new THREE.BufferAttribute(b, 4)); }
  const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uT: { value: 0 }, bA: { value: V3() }, bB: { value: V3() }, uFoc: { value: 3 }, uAp: { value: 14 }, uBase: { value: 0.05 }, uK: { value: 1 } },
    vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec4 rnd; uniform float uT, uFoc, uAp, uBase; uniform vec3 bA, bB; varying float vI, vS; ${COMMON}
void main(){ vec3 s = bB - bA, p = position * s + vec3(0.05 * sin(uT * (0.3 + rnd.x * 0.5) + rnd.y * 6.3), -uT * (0.012 + 0.02 * rnd.z), 0.05 * cos(uT * (0.25 + rnd.w * 0.5) + rnd.x * 6.3)) + vec3(uT * 0.03 * (rnd.y - 0.3), 0.0, 0.0); p = bA + mod(p, s);
  vI = uBase + winMask(p) * (0.55 + 0.45 * sin(uT * (1.5 + rnd.z * 2.5) + rnd.w * 6.3)); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z; float core = (0.0022 + 0.0034 * rnd.x * rnd.x) * projectionMatrix[1][1] * 960.0 / d * 2.0, bl = uAp * abs(1.0 - uFoc / d); vS = max(core, 2.4) + bl; vI *= min(1.0, pow(max(core, 2.4) / vS, 1.2)) * smoothstep(0.35, 0.8, d); gl_PointSize = vS + 1.5;
#include <logdepthbuf_vertex>
}`, fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
uniform vec3 uSunCol; uniform float uK; varying float vI, vS; void main(){
#include <logdepthbuf_fragment>
 float r = length(gl_PointCoord - 0.5) * (vS + 1.5); float a = smoothstep(vS * 0.5 + 0.6, vS * 0.5 - 0.9 - vS * 0.12, r); gl_FragColor = vec4(uSunCol * vI * uK, a); }` });
  const dust = new THREE.Points(dg, dm); dust.frustumCulled = false; Object.assign(dust.userData, { noTone: true, noInk: true, noCheck: true, noFit: true, noDepth: true, inkClass: 'hidden' }); scene.add(dust); dust.visible = false;

  // ------------------------------------------------------------------ mirror under a glossy floor
  const vc = new THREE.PerspectiveCamera(), n0 = new THREE.Vector3(0, 1, 0), tmp = V3(), look = V3();
  function mirror(root, y) { const r = L.renderer, floors = []; root.traverse(o => { if (o.userData.mirrorFloor && o.visible) { floors.push(o); o.visible = false; } }); const yw = U.uOrg.value.y + y;
    vc.copy(cam, false); vc.position.set(cam.position.x, 2 * yw - cam.position.y, cam.position.z); cam.getWorldDirection(look); look.y *= -1; tmp.copy(n0).applyQuaternion(cam.quaternion); tmp.y *= -1; vc.up.copy(tmp).negate(); vc.lookAt(vc.position.clone().add(look)); vc.updateMatrixWorld(true); vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    const org = new THREE.Matrix4().makeTranslation(U.uOrg.value); U.uMirM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse).multiply(org);
    const sa = r.shadowMap.autoUpdate, on = U.uMirOn.value, dv = dust.visible; U.uMirOn.value = 0; dust.visible = false; r.setRenderTarget(mirrorRT); r.clear(); r.render(scene, vc); r.setRenderTarget(null); r.shadowMap.autoUpdate = false; dust.visible = dv; floors.forEach(o => (o.visible = true)); U.uMirOn.value = 1; return () => { r.shadowMap.autoUpdate = sa; }; }
  /** once a frame, after the camera, the sun and everybody's pose are set and before L.render() */
  function frame(t, root, P, { focus = 3 } = {}) { cur = P; const o = root.getWorldPosition(U.uOrg.value); U.uSunDir.value.copy(P.dir).normalize(); U.uSunCol.value.set(...P.sun); const w = P.windows || []; U.uNW.value = w.length;
    w.forEach((q, i) => { U.uWC.value[i].set(...q.c); U.uWU.value[i].set(...(q.u || [1, 0, 0])).normalize().multiplyScalar(q.w / 2); U.uWV.value[i].set(...(q.v || [0, 1, 0])).normalize().multiplyScalar(q.h / 2); U.uWN.value[i].set(...(q.n || [0, 0, 1])).normalize(); U.uWCol.value[i].set(...q.col); });
    U.uAmbT.value.set(...P.amb[0]); U.uAmbL.value.set(...P.amb[1]); U.uBP.value.set(...(P.bounce?.p || [0, 0, 0])); U.uBC.value.set(...(P.bounce?.col || [0, 0, 0])); U.uFloorY.value = P.floorY ?? 0; U.uDirt.value = P.dirt ?? 1; coM.uniforms.uAO.value = P.ao ?? 1; if (P.aoCol) coM.uniforms.uAOc.value.set(...P.aoCol);
    dust.visible = !!P.dust; if (P.dust) { dust.position.copy(o); dust.updateMatrixWorld(true); dm.uniforms.uT.value = t; dm.uniforms.bA.value.set(...P.dust.box[0]); dm.uniforms.bB.value.set(...P.dust.box[1]); dm.uniforms.uFoc.value = focus; dm.uniforms.uAp.value = P.dust.blur ?? 14; dm.uniforms.uK.value = P.dust.k ?? 1; dm.uniforms.uBase.value = P.dust.base ?? 0.05; dg.setDrawRange(0, P.dust.n ?? 200); } beM.uniforms.uT.value = t;
    U.uMirOn.value = 0; if (P.mirror !== false) mirror(root, U.uFloorY.value)(); }
  return { wrap, frame, U, pass, dust, stats };
}
