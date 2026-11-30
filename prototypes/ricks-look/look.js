// Renderer + post stack for the ricks look (started as a copy of smol-look/look.js; the defaults below still give the
// old smol/sticky chain exactly, so pages that don't opt in render as approved).
// Glitch-safe by construction (see make-set-video "No glitching in motion"): log depth, MSAA composer, no grain.
//
//   import { makeLook } from '../../prototypes/ricks-look/look.js';
//   const L = makeLook(THREE, { canvas, W, H, scene, cam, addons: { EffectComposer, RenderPass, ShaderPass, UnrealBloomPass } });
//   per frame: L.dof(...);  L.whip(dx, dy);  L.render();
//
// Opt-in options (the measured rebuild, /tmp study light + colour + ink + depth reports):
//   srgb: true   the composer buffers hold LINEAR light (they always did; the old chain wrote them to the canvas raw,
//                ~gamma 2.2 too dark and over-saturated). The last pass now does: whip blur (linear) -> tone map
//                (renderer.toneMappingExposure is live again, so ENV exp works) -> sRGB encode -> display grade
//                (lift/gain/gamma, sat by zone, split tone, vignette; L.setGrade). Bloom only on HDR emissives
//                (linear luminance > bloomThreshold, default 1.0).
//                toneMap: 'neutral' (default: Khronos PBR Neutral, rolls off sails and white heads) | 'none' | 'aces'.
//   ink: true    world ink pass (ink.js) right after the RenderPass, before the DOF: L.ink.set({...}); classes via
//                inkClass(root, 'world'|'silhouette'|'occluder'|'hidden') (re-exported here), bakeInkNormals(geo).
//   lens: true   thin-lens DOF (lensdof.js, half-res gather) that reads the ink pre-pass depth instead of its own depth
//                render; replaces the old 40-tap full-res DOF. Then L.dof(focusDist, cInf, nearOn):
//                focusDist = distance to the focal plane along the view axis (m), cInf = blur-disc radius at infinity in
//                output px (0 = off; cInf ~ 2 x the edge sigma wanted: MS 13, CU 16, insert 18), nearOn = 1 lets a
//                blurred foreground prop spill over the subject. Without lens the old L.dof(focus, amount, zone) stays.
//   Objects with userData.noDepth (sprites, points, glows) are hidden from the depth / ink pre-pass.
import { makeInkPass, inkClass, bakeInkNormals } from './ink.js';
import { makeLensDofPass } from './lensdof.js';
export { inkClass, bakeInkNormals };

// Display-space grades: [liftR, liftG, liftB, gain, gamma, satShadow, satMid, satHigh, tintS rgb, tintH rgb, vignette]
// (the colour study's fit.py parameter order, applied after tone map + sRGB encode). 'neutral' = identity.
export const GRADES = {
  neutral: [0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0],
  day: [0.06, 0.035, 0.07, 1.0, 1.0, 0.85, 1.12, 1.05, 0.0, -0.004, 0.012, 0.012, 0.008, -0.012, 0.14],
  night: [0.035, 0.02, 0.09, 1.0, 1.0, 0.9, 1.15, 1.0, -0.01, -0.01, 0.04, 0.0, 0.0, 0.0, 0.2],
};

export function makeLook(THREE, { canvas, W, H, scene, cam, addons, exposure = 1.0, sat = 1.06, warm = 0.0, bloom = 0.22,
  srgb = false, toneMap = 'neutral', grade: gradeP = 'day', bloomThreshold, ink = false, inkOpts = {}, lens = false }) {
  const { EffectComposer, RenderPass, ShaderPass, UnrealBloomPass } = addons;
  // Pass base class and FullScreenQuad: from the addons if given, else taken off ShaderPass (no extra page imports)
  const Pass = addons.Pass || Object.getPrototypeOf(ShaderPass);
  const FullScreenQuad = addons.FullScreenQuad || new ShaderPass({ uniforms: {}, vertexShader: 'void main(){gl_Position=vec4(0.0);}', fragmentShader: 'void main(){}' }).fsQuad.constructor;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
  renderer.setSize(W, H, false); renderer.toneMapping = srgb ? THREE.NoToneMapping : THREE.NeutralToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }));
  composer.addPass(new RenderPass(scene, cam));
  const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';

  // ---- world ink + its pre-pass (normal + view distance; also the lens DOF's depth) ----
  let inkPass = null;
  if (ink || lens) {
    inkPass = makeInkPass(THREE, { Pass, FullScreenQuad }, scene, cam, { gammaBlend: srgb ? 1 : 0, ...inkOpts });
    inkPass.inkOn = !!ink; composer.addPass(inkPass);
  }

  // ---- depth of field ----
  let depthRT = null, depthMat = null, dofPass, lensPass = null;
  if (lens) { lensPass = makeLensDofPass(THREE, { Pass, FullScreenQuad }, { W, H, depthTex: inkPass.pre.texture }); composer.addPass(lensPass); }
  else {
    // the old DOF: linear view distance from its own half-res depth render (works with the log depth buffer)
    depthRT = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType, samples: 0 });
    depthMat = new THREE.ShaderMaterial({
      vertexShader: `#include <common>
        #include <logdepthbuf_pars_vertex>
        varying float vDist; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv;
        #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `#include <logdepthbuf_pars_fragment>
        varying float vDist; void main(){
        #include <logdepthbuf_fragment>
        gl_FragColor = vec4(vDist, 0.0, 0.0, 1.0); }`, side: THREE.DoubleSide });
    dofPass = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, tDepth: { value: depthRT.texture }, focus: { value: 3 }, zone: { value: 0.6 }, amount: { value: 0 }, res: { value: new THREE.Vector2(W, H) } },
      vertexShader: VERT,
      fragmentShader: `uniform sampler2D tDiffuse, tDepth; uniform float focus, zone, amount; uniform vec2 res; varying vec2 vUv;
        float coc(float d){ return clamp(max(abs(d - focus) - zone, 0.0) / max(d, 0.05) * 1.6, 0.0, 1.0); }
        void main(){
          vec4 base = texture2D(tDiffuse, vUv); if (amount < 0.001) { gl_FragColor = base; return; }
          float dc = texture2D(tDepth, vUv).r; float c0 = coc(dc); if (c0 < 0.02) { gl_FragColor = base; return; }
          float maxR = amount * 26.0;
          vec3 acc = base.rgb; float wsum = 1.0;
          for (int i = 1; i < 40; i++) { float fi = float(i); float r = sqrt(fi / 40.0) * maxR; float a = fi * 2.39996;
            vec2 off = vec2(cos(a), sin(a)) * r / res; float ds = texture2D(tDepth, vUv + off).r; float cs = coc(ds);
            float reach = (ds > dc + 0.3 ? min(cs, c0) : cs) * maxR; float w = smoothstep(r - 2.0, r, max(reach, c0 * maxR * step(dc - 0.5, ds)));
            acc += texture2D(tDiffuse, vUv + off).rgb * w; wsum += w; }
          gl_FragColor = vec4(acc / wsum, base.a); }` });
    dofPass.uniforms.tDepth.value = depthRT.texture;   // ShaderPass clones its uniforms: re-link the render target's texture
    composer.addPass(dofPass);
  }

  // ---- bloom ----
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), bloom, 0.5, bloomThreshold ?? (srgb ? 1.5 : 0.88)); composer.addPass(bloomPass);

  // ---- final pass ----
  let grade;
  if (srgb) {
    const TM = { none: 0, neutral: 1, aces: 2 }[toneMap] ?? 1;
    grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, blur: { value: new THREE.Vector2() }, exposure: { value: exposure }, tm: { value: TM },
      lift: { value: new THREE.Vector3() }, gain: { value: 1 }, gam: { value: 1 }, satS: { value: 1 }, satM: { value: 1 }, satH: { value: 1 },
      tintS: { value: new THREE.Vector3() }, tintH: { value: new THREE.Vector3() }, vig: { value: 0 }, satAll: { value: 1 } },
      vertexShader: VERT,
      fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform vec2 blur; uniform float exposure, gain, gam, satS, satM, satH, vig, satAll; uniform int tm;
        uniform vec3 lift, tintS, tintH; varying vec2 vUv;
        vec3 neutralTM(vec3 c){   // Khronos PBR Neutral (three's NeutralToneMapping)
          float x = min(c.r, min(c.g, c.b)); float off = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= off;
          float peak = max(c.r, max(c.g, c.b)); if (peak < 0.76) return c;
          float d = 0.24; float np = 1.0 - d * d / (peak + d - 0.76); c *= np / peak;
          float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0); return mix(c, vec3(np), g); }
        vec3 acesTM(vec3 c){ c *= 0.6; return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); }
        vec3 enc(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
        void main(){ vec3 c = vec3(0.0);
          if (length(blur) > 0.0005) { for (int i = -8; i <= 8; i++) c += texture2D(tDiffuse, vUv + blur * float(i) / 8.0).rgb; c /= 17.0; } else c = texture2D(tDiffuse, vUv).rgb;
          c = max(c, 0.0) * exposure;
          if (tm == 1) c = neutralTM(c); else if (tm == 2) c = acesTM(c);
          c = enc(c);                                                     // display space from here on
          c = lift + (gain - lift) * c;                                   // lift / gain (black point never pure black)
          c = pow(max(c, 0.0), vec3(1.0 / gam));
          float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float wS = 1.0 - smoothstep(0.0, 0.55, y), wH = smoothstep(0.45, 1.0, y), wM = 1.0 - wS - wH;
          float s = (satM + (satS - satM) * wS + (satH - satM) * wH) * satAll;
          c = y + s * (c - y);
          c += wS * tintS + wH * tintH;                                   // split tone
          vec2 d = vUv * 2.0 - 1.0; c *= 1.0 - vig * smoothstep(0.45, 1.0, length(d) * 0.70710678);
          gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }` });
  } else {
    grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: sat }, warm: { value: warm }, blur: { value: new THREE.Vector2() } },
      vertexShader: VERT,
      fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, warm; uniform vec2 blur; varying vec2 vUv;
        void main(){ vec3 c = vec3(0.0);
          if (length(blur) > 0.0005) { for (int i = -8; i <= 8; i++) c += texture2D(tDiffuse, vUv + blur * float(i) / 8.0).rgb; c /= 17.0; } else c = texture2D(tDiffuse, vUv).rgb;
          float l = dot(c, vec3(0.2126,0.7152,0.0722)); c = mix(vec3(l), c, sat);
          c += vec3(warm, warm * 0.4, -warm * 0.6) * (1.0 - l);
          c = (c - 0.5) * 1.04 + 0.5; vec2 d = vUv - 0.5; c *= 1.0 - dot(d, d) * 0.42;
          gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }` });
  }
  composer.addPass(grade);

  /** srgb only: a GRADES name, a 15-number array (fit.py order) or { lift:[r,g,b], gain, gamma, satS, satM, satH, tintS, tintH, vig, sat } */
  function setGrade(g) {
    if (!srgb) return; const u = grade.uniforms; if (typeof g === 'string') g = GRADES[g] || GRADES.neutral;
    if (Array.isArray(g)) g = { lift: g.slice(0, 3), gain: g[3], gamma: g[4], satS: g[5], satM: g[6], satH: g[7], tintS: g.slice(8, 11), tintH: g.slice(11, 14), vig: g[14] };
    if (g.lift) u.lift.value.fromArray(g.lift); if (g.gain != null) u.gain.value = g.gain; if (g.gamma != null) u.gam.value = g.gamma;
    for (const k of ['satS', 'satM', 'satH', 'vig']) if (g[k] != null) u[k].value = g[k];
    if (g.tintS) u.tintS.value.fromArray(g.tintS); if (g.tintH) u.tintH.value.fromArray(g.tintH); if (g.sat != null) u.satAll.value = g.sat;
  }
  setGrade(gradeP);

  const hidden = [];
  return {
    renderer, composer, grade, bloomPass, dofPass: dofPass || lensPass, lensPass, depthRT, ink: inkPass, setGrade, srgb,
    dof: lens
      ? (focus, cInf = 0, nearOn = 0) => lensPass.set(Math.max(0.05, focus), cInf, nearOn)
      : (focus, amount, zone = 0.6) => { dofPass.uniforms.focus.value = focus; dofPass.uniforms.amount.value = amount; dofPass.uniforms.zone.value = zone; },
    whip(dx, dy) { grade.uniforms.blur.value.set(dx, dy); },
    render() {
      if (srgb) grade.uniforms.exposure.value = renderer.toneMappingExposure;   // pages set this per ENV
      if (inkPass) inkPass.active = !!ink || lensPass.uniforms.cInf.value >= 0.125;   // pre-pass only when something reads it
      if (!lens && dofPass.uniforms.amount.value > 0.001) {
        hidden.length = 0; scene.traverse((o) => { if (o.visible && (o.isSprite || o.isPoints || o.userData.noDepth)) { hidden.push(o); o.visible = false; } });
        const bg = scene.background, fog = scene.fog; scene.background = new THREE.Color(1000, 0, 0); scene.fog = null; scene.overrideMaterial = depthMat;
        renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
        scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; hidden.forEach((o) => (o.visible = true));
      }
      composer.render();
    },
  };
}

// One word at a time, white with a dark outline, centred low-middle (the reference's caption style).
export function captionCSS() { return `#cap{position:absolute;left:0;right:0;top:63%;text-align:center;font:900 92px/1 'Poppins','Arial Black',sans-serif;color:#fff;
  -webkit-text-stroke:14px #15101a;paint-order:stroke fill;letter-spacing:1px;text-shadow:0 6px 0 rgba(0,0,0,.35);transform-origin:50% 60%}`; }
