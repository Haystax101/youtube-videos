// Two-tone sun shading + lighting presets for the Ricks look (study: light/REPORT.md, textures/REPORT.md, depth/REPORT.md).
//
// MiloQ / Ricks worlds are lit in two tones: a lit plateau, a soft terminator and a FLAT coloured shadow (day shadow / lit
// ~ .52), never three's continuous Lambert falloff into near-black. tone.js replaces the SUN's diffuse and the ambient
// (hemi / env) diffuse on the materials you wrap with
//     albedo * mix(SHADE, LIT * mix(1, n.l, lambert), sunVisibility * smoothstep(0, term, n.l)) * skyK + lift * (1 - sunTerm)
// Point / spot lights (lanterns, lamps) and specular stay physical and add on top. Shadows still come from the sun's
// shadow map, so the sun keeps its direction and castShadow; its colour only matters for specular and for materials you
// do NOT wrap (sea, characters, glass, sky, ink).
//
//   import * as TONE from '../../prototypes/ricks-look/tone.js';
//   const TN = TONE.makeTone(THREE);
//   TN.wrapScene(scene, { skip: [SEA, SKY, CLOUDS, ...CAST.map(c => c.root)] });  // once, after the set is built
//   per shot:  const P = TONE.PRESETS[s.tone || 'day'];  TN.set(P);
//              const dir = TONE.sunDir(THREE, cam.position, lookAt, P, { yaw: s.sunYaw, el: s.sunEl, side: s.sunSide });
//              TONE.applyShadow(sun, P, half);   ENV values (sky, fog, sea, clouds, hemi) in P.env
//
// Requires three r170 (the lights_fragment_begin patch throws if the chunk changes). Render cost: none measurable (a few
// ALU ops per fragment; no extra passes).

export function makeTone(THREE) {
  const U = {
    uLit: { value: new THREE.Vector3(1.54, 1.47, 1.35) }, uShade: { value: new THREE.Vector3(0.80, 0.71, 1.10) },
    uLift: { value: new THREE.Vector3(0, 0, 0) }, uLambert: { value: 0.35 }, uSpec: { value: 1.0 }, uSideK: { value: 0.82 }, uTerm: { value: 0.2 }, uAlbSat: { value: 1.0 },
  };
  const DIR = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
  const LFB = THREE.ShaderChunk.lights_fragment_begin.replace(DIR,
    'float vis_ = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tif ( UNROLLED_LOOP_INDEX == 0 ) sunVis = vis_;\n\t\tdirectLight.color *= vis_;');
  if (LFB === THREE.ShaderChunk.lights_fragment_begin) throw new Error('tone.js: lights_fragment_begin changed (three version?)');
  const TWO = /* glsl */`
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float ndl = max( dot( geometryNormal, sunV ), 0.0 );
  // remove three's own sun diffuse (irradiance * albedo / PI); lanterns and point lights stay
  reflectedLight.directDiffuse -= sunVis * ndl * directionalLights[ 0 ].color * BRDF_Lambert( diffuseColor.rgb );
  vec3 alb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, uAlbSat );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );
  float skyK = mix( uSideK, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) );
  vec3 lit = uLit * mix( 1.0, ndl, uLambert );
  vec3 shadeC = uShade;
#ifdef TONE_WARM
  // thin cloth (sails, awnings) glows warm in shade: pull the violet shade toward a warm grey of the same level
  shadeC = mix( uShade, vec3( dot( uShade, vec3( 0.3333 ) ) ) * vec3( 1.1, 1.0, 0.86 ) * 1.12, TONE_WARM );
#endif
  reflectedLight.directDiffuse = max( reflectedLight.directDiffuse, vec3( 0.0 ) ) + alb * mix( shadeC, lit, sunTerm ) * skyK + uLift * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse = vec3( 0.0 );
  // painted look: damp the sun's and the sky's specular sheen (it greys painted wood at grazing angles)
  reflectedLight.directSpecular *= uSpec; reflectedLight.indirectSpecular *= uSpec;
}
#endif
`;
  const wrapped = new WeakSet();
  // wrap one Standard / Physical / Lambert / Phong material (idempotent). envMapIntensity: reflections on wood / stone.
  // m.userData.toneWarm (0-1, set before wrapping): warm shade for thin cloth such as sails (Ricks sails in shade are beige,
  // not violet). The preset's spec (0-1) damps specular sheen on every wrapped material.
  function twoTone(m, { env } = {}) {
    if (!m || wrapped.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return m;
    wrapped.add(m);
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey && m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
    const warm = m.userData.toneWarm;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, U);
      sh.fragmentShader = (warm ? `#define TONE_WARM ${(+warm).toFixed(3)}\n` : '') + sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uLit; uniform vec3 uShade; uniform vec3 uLift; uniform float uLambert; uniform float uSpec; uniform float uSideK; uniform float uTerm; uniform float uAlbSat;')
        .replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + TWO); };
    m.customProgramCacheKey = () => 'twoTone2|' + (warm || 0) + '|' + (prevKey ? prevKey() : '') + '|' + (prev ? prev.toString().length : '');
    if (env != null && m.isMeshStandardMaterial) m.envMapIntensity = env;
    m.userData.twoTone = true; m.needsUpdate = true; return m;
  }
  // wrap every eligible material under root, except subtrees in skip (objects or a predicate) and objects with
  // userData.noTone. Transparent materials (glass, water films, foam) are left physical unless transparent: true.
  function wrapScene(root, { skip = [], env = 0.25, test = null, transparent = false } = {}) {
    const S = new Set(skip.filter(Boolean)); let n = 0;
    const walk = (o) => { if (S.has(o) || o.userData.noTone) return;
      if (o.isMesh || o.isInstancedMesh) for (const m of [].concat(o.material)) { if (!m || (m.transparent && !transparent) || (test && !test(m, o))) continue; if (!wrapped.has(m)) { twoTone(m, { env }); n++; } }
      o.children.forEach(walk); };
    walk(root); return n;
  }
  function set(P) { const T = P.tone || P; U.uLit.value.set(...T.lit); U.uShade.value.set(...T.shade); U.uLift.value.set(...(T.lift || [0, 0, 0]));
    U.uLambert.value = T.lambert ?? 0.35; U.uSpec.value = T.spec ?? 1.0; U.uSideK.value = T.sideK ?? 0.82; U.uTerm.value = T.term ?? 0.2; U.uAlbSat.value = T.albSat ?? 1.0; }
  return { U, twoTone, wrapScene, set, isWrapped: (m) => wrapped.has(m) };
}

// ---------------------------------------------------------------- presets ----------------------------------------
// sunYaw: degrees round the subject measured from the camera: 0 = sun behind the camera (front light, flat), 90 = side,
// 180 = straight backlight. Ricks day: side-back (~105); golden: backlit, low (165, el 9). 021 was front-lit in 26/27 shots.
// tone: the two-tone uniforms. Day lit / shade and the day fog are the replica agent's values fitted to a Ricks deck frame
// (study/replica: deck albedo #aa835e under lit [1.54,1.47,1.35], shade [.55,.48,.62]; fog #aebfd6 40-1100 m).
// env: what the page's setEnv() needs (sky dome stops from colour/REPORT.md: day #4f86dc / #7fb2ee / #e9e4d8, fog matched to the horizon, sea near/far, clouds lit/mid/under, hemi and
//      sun for the materials that are NOT wrapped (sea, characters), lamp level, envMap intensity for wrapped materials).
// shadow: shadow-camera minimum half size and bias rules.
export const PRESETS = {
  day: {
    tone: { lit: [1.54, 1.47, 1.35], shade: [0.55, 0.48, 0.62], term: 0.2, lambert: 0.35, sideK: 0.82, spec: 0.3 }, head: [1, 0.97, 0.96],
    sunYaw: 105, sunEl: 48,
    env: { top: '#4f86dc', mid: '#7fb2ee', horizon: '#e9e4d8', glow: '#fff1c8', fog: ['#aebfd6', 40, 1100], sea: ['#2f8fd8', '#3a6fd0'], seaCrest: '#eef8ff',
      clouds: { lit: '#fbf5ea', mid: '#ece7ee', under: '#d3cadf', rim: '#fffaf0' }, hemi: ['#d4e6ff', '#c09a6a', 1.5], sun: ['#ffffff', 2.4], fill: 0.4, exp: 1.0, envI: 0.25, seaEnv: 0.9, lamps: 0 },
    shadow: { half: 9, bias: -0.0003, normalBias: 0.025 },
  },
  golden: {
    tone: { lit: [1.42, 0.79, 0.48], shade: [0.176, 0.206, 0.72], lift: [0.035, 0.03, 0.075], term: 0.07, lambert: 0.35, sideK: 0.82 }, head: [1, 0.85, 0.68],
    sunYaw: 165, sunEl: 9,
    env: { top: '#6a4f8c', mid: '#d99d83', horizon: '#f7a27e', glow: '#ffb060', fog: ['#facda3', 20, 600], sea: ['#262246', '#3153d6'], seaCrest: '#ffd6a8',
      clouds: { lit: '#ffd2a6', mid: '#e8a0a0', under: '#8a6aa8', rim: '#fff0c8' }, hemi: ['#ffc8b0', '#5a4a6a', 1.2], sun: ['#ffb070', 2.2], fill: 0.3, exp: 1.0, envI: 0.25, seaEnv: 1.0, lamps: 0.3 },
    shadow: { half: 16, bias: -0.0006, normalBias: 0.03 },
  },
  night: {
    tone: { lit: [0.30, 0.33, 0.75], shade: [0.09, 0.085, 0.26], lift: [0.008, 0.004, 0.022], term: 0.2, albSat: 0.5 }, head: [0.72, 0.70, 0.92],
    sunYaw: 120, sunEl: 40,
    env: { top: '#1c1f78', mid: '#2b3f9e', horizon: '#4b55a8', glow: '#b8c8ff', fog: ['#445a92', 15, 500], sea: ['#1d2f66', '#14204a'], seaCrest: '#a8b8ec',
      clouds: { lit: '#6a78a8', mid: '#4a5888', under: '#2e3868', rim: '#c8d4ff' }, hemi: ['#8a9ee0', '#3a3048', 1.2], sun: ['#c4d2ff', 1.2], fill: 0.3, exp: 1.0, envI: 0.2, seaEnv: 0.6, lamps: 1 },
    shadow: { half: 9, bias: -0.0003, normalBias: 0.025 },
  },
  storm: {
    tone: { lit: [0.85, 0.90, 1.0], shade: [0.42, 0.44, 0.55], term: 0.35, albSat: 0.7 }, head: [0.92, 0.94, 0.98],
    sunYaw: 100, sunEl: 55,
    env: { top: '#3e4c60', mid: '#5f6e82', horizon: '#818c9c', glow: '#d0d8e0', fog: ['#818c9c', 10, 300], sea: ['#3d6a80', '#2a4658'], seaCrest: '#e4ecf2',
      clouds: { lit: '#a4acb8', mid: '#868e9c', under: '#5c6474' }, hemi: ['#c8d4e4', '#4a4a50', 1.3], sun: ['#e0e8f4', 1.4], fill: 0.4, exp: 1.0, envI: 0.2, seaEnv: 0.7, lamps: 0.45 },
    shadow: { half: 9, bias: -0.0003, normalBias: 0.025 },
  },
  interior: {
    tone: { lit: [1.45, 1.30, 1.05], shade: [0.62, 0.52, 0.60], term: 0.2 }, head: [1, 0.95, 0.88],
    sunYaw: 100, sunEl: 40,
    env: { top: '#5a86cc', mid: '#e8c8a8', horizon: '#f0d8b8', glow: '#ffe0a0', fog: ['#e8d0b0', 30, 400], sea: ['#2f8fd8', '#3a6fd0'], seaCrest: '#eef8ff',
      clouds: { lit: '#fbf8f1', mid: '#e1e5f3', under: '#c3cbe9' }, hemi: ['#ffe8d0', '#8a6a50', 1.2], sun: ['#ffe8c8', 2.0], fill: 0.3, exp: 1.0, envI: 0.25, seaEnv: 0.9, lamps: 0.6 },
    shadow: { half: 9, bias: -0.0003, normalBias: 0.025 },
  },
};
PRESETS.dawn = PRESETS.golden; PRESETS.dusk = PRESETS.golden; PRESETS.sunset = PRESETS.golden;

// the sun's direction (unit vector from the subject toward the sun) for a shot, from the camera position and look-at
// point: yaw round the subject from the camera (preset default, override per shot), elevation, and side (+1 / -1: which
// side of the frame the light comes from; alternate it between neighbouring shots of the same scene only when the
// geography allows, keep it fixed inside a scene).
export function sunDir(THREE, camPos, look, P, { yaw, el, side = 1 } = {}) {
  const D = Math.PI / 180, cv = camPos.clone().sub(look), az = Math.atan2(cv.x, cv.z) + side * (yaw ?? P.sunYaw ?? 105) * D, e = (el ?? P.sunEl ?? 40) * D;
  return new THREE.Vector3(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e));
}
// shadow camera: golden hour needs a bigger frustum (long shadows) and more bias; normal bias scales with texel size
export function applyShadow(sun, P, half) {
  const S = P.shadow || {}, h = Math.max(half, S.half || 0), sc = sun.shadow.camera;
  if (sc.right !== h) { sc.left = sc.bottom = -h; sc.right = sc.top = h; sc.updateProjectionMatrix(); }
  sun.shadow.bias = S.bias ?? -0.0003; sun.shadow.normalBias = (S.normalBias ?? 0.025) * h / 9; return h;
}
