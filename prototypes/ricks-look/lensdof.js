// Thin-lens depth of field for the ricks look (port of the study's depth/bench/lensdof.js, adapted from the tutorial's
// lensblur.ts, MIT). Half-resolution gather + full-resolution composite, so in-focus pixels stay exactly sharp.
// Depth comes from the ink pre-pass (ink.js: alpha = signed planar view distance in metres, 0 = sky / nothing = far),
// so there is no separate depth render.
//   CoC radius (px at output res) = cInf * |1 - focus / d|  (near side x nearScale), clamped to maxCoC.
//   cInf = blur-disc radius of things at infinity in OUTPUT px (calibration: cInf ~ 2 x the edge sigma you want).
//   cInf < 0.25 = the pass is a plain copy.
// Gather: farther samples never spread over a nearer pixel (subject silhouettes stay clean). nearOn = 1 also lets a
// blurred foreground prop spill over the sharper pixels behind it (+~20 % cost). Fixed per-pixel rotation: no shimmer.
//
//   const dof = makeLensDofPass(THREE, { Pass, FullScreenQuad }, { W, H, depthTex: ink.pre.texture });
//   composer.addPass(dof);  per frame: dof.set(focus, cInf, nearOn)
export function makeLensDofPass(THREE, { Pass, FullScreenQuad }, { W, H, depthTex, maxCoC = 24, taps = 40, nearTaps = 20 }) {
  const hw = Math.round(W / 2), hh = Math.round(H / 2);
  const half = new THREE.WebGLRenderTarget(hw, hh, { type: THREE.HalfFloatType, depthBuffer: false });
  const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const COMMON = /* glsl */`
    uniform sampler2D tDepth; uniform float focus, cInf, nearScale, maxCoC;
    float distAt(vec2 uv){ float a = texture2D(tDepth, uv).a; return a == 0.0 ? 1e5 : abs(a); }
    float cocAt(float d){ float c = cInf * (1.0 - focus / max(d, 1e-3)); if (c < 0.0) c *= nearScale; return clamp(c, -maxCoC, maxCoC); }`;
  // shared uniform objects: cInf and maxCoC are in HALF-res px inside both shaders (the composite's CoC is only a mask)
  const U = { focus: { value: 3 }, cInf: { value: 0 }, nearScale: { value: 1.2 }, maxCoC: { value: maxCoC / 2 }, nearOn: { value: 0 }, tDepth: { value: depthTex } };
  const gm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { ...U, tDiffuse: { value: null }, res: { value: new THREE.Vector2(hw, hh) } },
    vertexShader: VERT,
    fragmentShader: /* glsl */`uniform sampler2D tDiffuse; uniform vec2 res; uniform float nearOn; varying vec2 vUv;
      ${COMMON}
      #define TAPS ${taps}
      #define NEAR_TAPS ${nearTaps}
      #define GOLDEN 2.39996323
      float hash12(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec4 base = texture2D(tDiffuse, vUv);
        vec2 px = 1.0 / res;
        float d0 = distAt(vUv); float r0 = abs(cocAt(d0));
        float rot = hash12(floor(vUv * res)) * 6.2831853;
        vec3 acc = base.rgb; float wsum = 1.0;
        if (r0 > 0.5) {
          int nT = int(clamp(r0 * r0 * 1.2, 8.0, float(TAPS)));          // small discs need few taps
          for (int i = 0; i < TAPS; i++) { if (i >= nT) break;
            float rr = sqrt((float(i) + 0.5) / float(nT)) * r0; float a = float(i) * GOLDEN + rot;
            vec2 suv = vUv + vec2(cos(a), sin(a)) * rr * px;
            float ds = distAt(suv); float rs = abs(cocAt(ds));
            if (ds > d0) rs = min(rs, r0);                                // background never bleeds over a nearer pixel
            float w = clamp(rs - rr + 0.5, 0.0, 1.0);                     // does the sample's disc reach us?
            acc += texture2D(tDiffuse, suv).rgb * w; wsum += w;
          }
        }
        vec3 col = acc / wsum;
        if (nearOn > 0.5) {
          vec3 fg = vec3(0.0); float fw = 0.0, cov = 0.0;
          for (int i = 0; i < NEAR_TAPS; i++) {
            float rr = sqrt((float(i) + 0.5) / float(NEAR_TAPS)) * maxCoC; if (rr <= r0) continue;
            float a = float(i) * GOLDEN + rot + 1.0; vec2 suv = vUv + vec2(cos(a), sin(a)) * rr * px;
            float ds = distAt(suv); if (ds >= d0 * 0.97) continue;          // only things in front of us
            float rs = abs(cocAt(ds)); float w = clamp(rs - rr + 0.5, 0.0, 1.0);
            fg += texture2D(tDiffuse, suv).rgb * w; fw += w; cov += w * (maxCoC * maxCoC) / max(rs * rs, 1.0);
          }
          if (fw > 0.0) col = mix(col, fg / fw, clamp(cov / float(NEAR_TAPS), 0.0, 1.0));
        }
        gl_FragColor = vec4(col, base.a);
      }` });
  const cm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { ...U, tDiffuse: { value: null }, tBlur: { value: half.texture } },
    vertexShader: VERT,
    fragmentShader: /* glsl */`uniform sampler2D tDiffuse, tBlur; uniform float nearOn; varying vec2 vUv;
      ${COMMON}
      void main(){ vec4 base = texture2D(tDiffuse, vUv); if (cInf < 0.125) { gl_FragColor = base; return; }
        vec3 b = texture2D(tBlur, vUv).rgb; float r0 = abs(cocAt(distAt(vUv)));
        float k = smoothstep(0.3, 1.0, r0);                                 // half-res px: 0.6-2 full-res px
        if (nearOn > 0.5) { float dd = distance(b, base.rgb); k = max(k, smoothstep(0.02, 0.08, dd)); }   // blurred foreground spill
        gl_FragColor = vec4(mix(base.rgb, b, k), base.a); }` });
  const q1 = new FullScreenQuad(gm), q2 = new FullScreenQuad(cm);
  const p = new Pass();
  p.needsSwap = true;
  p.render = function (renderer, writeBuffer, readBuffer) {
    if (U.cInf.value >= 0.125) { gm.uniforms.tDiffuse.value = readBuffer.texture; renderer.setRenderTarget(half); q1.render(renderer); }
    cm.uniforms.tDiffuse.value = readBuffer.texture; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); q2.render(renderer);
  };
  /** focus: distance to the focal plane along the view axis (m); cInf: blur radius at infinity in output px; nearOn 0/1. */
  p.set = (focus, cInf, nearOn = 0) => { U.focus.value = focus; U.cInf.value = cInf / 2; U.nearOn.value = nearOn ? 1 : 0; };
  p.get = () => ({ focus: U.focus.value, cInf: U.cInf.value * 2, nearOn: U.nearOn.value });
  p.uniforms = U;
  p.dispose = () => { half.dispose(); gm.dispose(); cm.dispose(); q1.dispose(); q2.dispose(); };
  return p;
}
