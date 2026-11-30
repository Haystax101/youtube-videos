// Renderer + post stack for the ricks look (started as a copy of smol-look/look.js; the defaults below still give the
// old smol/sticky chain exactly, so pages that don't opt in render as approved).
// Glitch-safe by construction (see make-set-video "No glitching in motion"): log depth, MSAA composer, no grain.
//
//   import { makeLook } from '../../prototypes/ricks-look/look.js';
//   const L = makeLook(THREE, { canvas, W, H, scene, cam, addons: { EffectComposer, RenderPass, ShaderPass, UnrealBloomPass } });
//   ricks chain: makeLook(THREE, { ..., addons: { ..., OutputPass }, srgb: true, ink: true, lens: true, grade: 'day' })
//   per frame: L.dof(...);  L.whip(dx, dy);  L.render();
//
// Opt-in options (the measured rebuild, /tmp study light + colour + ink + depth reports):
//   srgb: true   the composer buffers hold LINEAR light (they always did; the old chain wrote them to the canvas raw,
//                ~gamma 2.2 too dark and over-saturated). Chain: RenderPass -> InkPass -> lens DOF -> bloom -> OutputPass
//                (three's, when the page passes addons.OutputPass; else an identical built-in pass: tone map with
//                renderer.toneMappingExposure, so ENV exp works again, then sRGB encode) -> display grade (whip blur,
//                lift/gain/gamma, sat by zone, split tone, vignette; L.setGrade(name | array | obj | 'off')).
//                Bloom only on HDR emissives (linear luminance > bloomThreshold, default 1.5).
//                toneMap: 'neutral' (default: Khronos PBR Neutral, rolls off sails and white heads) | 'none' (linear,
//                exposure only, clips) | 'aces'.  Lights must be about HALF the old chain's (see GRADES).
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
// (the colour study's fit.py parameter order, applied AFTER the OutputPass). Fitted 30 Nov with fit.py targets on the
// fixed chain (OutputPass Neutral, ink gammaBlend 1) of the 021 set with its lights at 0.5x (sun 1.4, hemi .8, fill .4):
//   day: stills 2, 9.5, 20, 31.5;  night: still 12 (one frame only: refit when there are more night shots).
// dawn / storm are not fitted yet: they use the day fit, softened. 'neutral' = identity; setGrade('off') skips the maths.
export const GRADES = {
  neutral: [0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0],
  day: [0.165, 0.014, 0.099, 1.105, 0.848, 0.503, 1.599, 1.599, -0.044, 0.033, 0.0995, -0.054, -0.0515, -0.065, 0.249],
  night: [0.0005, 0.0018, 0.199, 0.970, 0.902, 0.866, 1.511, 0.500, -0.020, 0.009, -0.046, -0.099, -0.036, 0.099, 0.059],
  dawn: [0.12, 0.02, 0.08, 1.07, 0.9, 0.7, 1.4, 1.3, -0.02, 0.02, 0.06, 0, -0.03, -0.06, 0.2],
  storm: [0.10, 0.03, 0.09, 1.05, 0.9, 0.7, 1.2, 1.1, -0.03, 0.02, 0.07, -0.03, -0.03, -0.02, 0.22],
};

// Lens DOF by shot type (depth report DOFPX, re-calibrated 30 Nov on the 021 deck so the background reads sigma ~6-9 px at
// 1080 in MS / CU / inserts; the sky and clouds sit at infinity and get the full cInf). cInf = blur radius at infinity, px.
export const DOFPX = { insert: 30, cu: 28, ms: 26, ots: 26, fs: 12, ws: 0, ews: 0, establishing: 0 };
/** shot type from the width (m) the frame shows across: <=1.4 CU, <=3 MS, <=6 FS, else WS (depth report autoType) */
export const shotType = (w) => (w <= 1.4 ? 'cu' : w <= 3 ? 'ms' : w <= 6 ? 'fs' : 'ws');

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

  // ---- final passes ----
  // srgb: OutputPass (tone map + sRGB encode, exactly three's; the page passes addons.OutputPass, else an equivalent
  // ShaderPass is built here) then the display-space grade (whip blur, lift/gain/gamma, sat by zone, split tone, vignette).
  let grade, outPass = null;
  if (srgb) {
    renderer.toneMapping = { none: THREE.LinearToneMapping, neutral: THREE.NeutralToneMapping, aces: THREE.ACESFilmicToneMapping }[toneMap] ?? THREE.NeutralToneMapping;
    if (addons.OutputPass) outPass = new addons.OutputPass();
    else {
      outPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, exposure: { value: exposure }, tm: { value: 0 } }, vertexShader: VERT,
        fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform float exposure; uniform int tm; varying vec2 vUv;
        vec3 neutralTM(vec3 c){ float x = min(c.r, min(c.g, c.b)); float off = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= off;
          float peak = max(c.r, max(c.g, c.b)); if (peak < 0.76) return c;
          float d = 0.24; float np = 1.0 - d * d / (peak + d - 0.76); c *= np / peak;
          float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0); return mix(c, vec3(np), g); }
        vec3 acesTM(vec3 c){ c *= exposure / 0.6; mat3 i = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
          mat3 o = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
          c = i * c; vec3 a = c * (c + 0.0245786) - 0.000090537; vec3 b = c * (0.983729 * c + 0.4329510) + 0.238081; return clamp(o * (a / b), 0.0, 1.0); }
        vec3 enc(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
        void main(){ vec3 c = max(texture2D(tDiffuse, vUv).rgb, 0.0);
          if (tm == 2) c = acesTM(c); else { c *= exposure; if (tm == 1) c = neutralTM(c); }
          gl_FragColor = vec4(enc(c), 1.0); }` });
      outPass.uniforms.tm.value = { none: 0, neutral: 1, aces: 2 }[toneMap] ?? 1;
    }
    composer.addPass(outPass);
    grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, blur: { value: new THREE.Vector2() }, on: { value: 1 },
      lift: { value: new THREE.Vector3() }, gain: { value: 1 }, gam: { value: 1 }, satS: { value: 1 }, satM: { value: 1 }, satH: { value: 1 },
      tintS: { value: new THREE.Vector3() }, tintH: { value: new THREE.Vector3() }, vig: { value: 0 }, satAll: { value: 1 } },
      vertexShader: VERT,
      fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform vec2 blur; uniform float on, gain, gam, satS, satM, satH, vig, satAll;
        uniform vec3 lift, tintS, tintH; varying vec2 vUv;
        void main(){ vec3 c = vec3(0.0);
          if (length(blur) > 0.0005) { for (int i = -8; i <= 8; i++) c += texture2D(tDiffuse, vUv + blur * float(i) / 8.0).rgb; c /= 17.0; } else c = texture2D(tDiffuse, vUv).rgb;
          if (on < 0.5) { gl_FragColor = vec4(c, 1.0); return; }
          c = lift + (gain - lift) * c;                                   // lift / gain (black point never pure black)
          c = pow(max(c, 0.0), vec3(1.0 / gam));
          float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float wS = 1.0 - smoothstep(0.0, 0.55, y), wH = smoothstep(0.45, 1.0, y);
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
    if (!srgb) return; const u = grade.uniforms;
    if (g === false || g === null || g === 'off') { u.on.value = 0; return; } u.on.value = 1; if (typeof g === 'string') g = GRADES[g] || GRADES.neutral;
    if (Array.isArray(g)) g = { lift: g.slice(0, 3), gain: g[3], gamma: g[4], satS: g[5], satM: g[6], satH: g[7], tintS: g.slice(8, 11), tintH: g.slice(11, 14), vig: g[14] };
    if (g.lift) u.lift.value.fromArray(g.lift); if (g.gain != null) u.gain.value = g.gain; if (g.gamma != null) u.gam.value = g.gamma;
    for (const k of ['satS', 'satM', 'satH', 'vig']) if (g[k] != null) u[k].value = g[k];
    if (g.tintS) u.tintS.value.fromArray(g.tintS); if (g.tintH) u.tintH.value.fromArray(g.tintH); if (g.sat != null) u.satAll.value = g.sat;
  }
  setGrade(gradeP);

  const hidden = [], _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();
  return {
    renderer, composer, grade, outPass, bloomPass, dofPass: dofPass || lensPass, lensPass, depthRT, ink: inkPass, setGrade, srgb,
    dof: lens
      ? (focus, cInf = 0, nearOn = 0) => lensPass.set(Math.max(0.05, focus), cInf, nearOn)
      : (focus, amount, zone = 0.6) => { dofPass.uniforms.focus.value = focus; dofPass.uniforms.amount.value = amount; dofPass.uniforms.zone.value = zone; },
    /** lens only: default-on DOF for a shot. eye = the speaking character's eyes (Vector3 or an Object3D such as
     *  char.head); type = 'insert'|'cu'|'ms'|'ots'|'fs'|'ws'|... or omit and give width (m across the frame);
     *  k scales the blur (1 = DOFPX); nearOn 1 lets a blurred foreground prop spill. Call after the camera is placed. */
    dofShot({ eye, type, width, k = 1, nearOn = 0 } = {}) {
      if (!lensPass || !eye) return 0; const p = eye.isObject3D ? eye.getWorldPosition(_v1) : _v1.copy(eye);
      cam.getWorldDirection(_v2); const focus = Math.max(0.3, p.sub(cam.position).dot(_v2));
      const c = (DOFPX[type ?? (width != null ? shotType(width) : 'ms')] ?? 0) * k; lensPass.set(focus, c, nearOn); return c;
    },
    whip(dx, dy) { grade.uniforms.blur.value.set(dx, dy); },
    render() {
      if (outPass && outPass.uniforms.tm) outPass.uniforms.exposure.value = renderer.toneMappingExposure;   // pages set this per ENV (three's OutputPass reads it itself)
      if (inkPass) inkPass.active = !!ink || (!!lensPass && lensPass.uniforms.cInf.value >= 0.125);   // pre-pass only when something reads it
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
