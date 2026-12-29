// face2.js: the richer face (test, 29 Dec 2026). Turn it on per character with makeSticky(THREE, { ..., rich: drawRichFace }).
// Same frame as sticky.js (1 unit = 1 radian of the head, +y down). Every feature is a number (lids, brow bends, mouth
// corners, jaw), so a change of expression moves through a blink, overshoots a little and settles instead of swapping drawings.
// An expression can be a name from RICH, or an object { ...RICH.shock, brow: [...] } registered with addRich(name, {...}).
const INK = '#17131a', MOUTH = '#4a1420', TONGUE = '#ee8476', TEETH = '#fffdf4';
const EX = 0.285, EY = 0.04, MY = 0.38, EW = 0.1, EH = 0.14, SPAN = 0.76 * Math.PI;
// per side [viewer's left, viewer's right]: lid 0..1 from the top, slope (+ = inner end lower), low 0..1 lower lid pushed up by the cheek
// size 0 = black oval, 1 = white circle with a small pupil; arc 0..1 = the eye closes into a smile; look [x, y]
// brow: [[inner y, middle y, outer y] left, [...] right] (minus = up)
// mouth: w half width, l / r corner height (minus = up), top / bot middle of the upper / lower lip, x sideways, wave, teeth 0..1 (upper row), clench 0..1, tongue 0..1
const B0 = { lid: [0, 0], slope: [0, 0], low: [0, 0], size: 0, pupil: 1, arc: 0, look: [0, 0], brow: [[0, -0.03, 0.01], [0, -0.03, 0.01]], w: 0.09, l: 0, r: 0, top: 0.02, bot: 0.02, x: 0, wave: 0, teeth: 0, clench: 0, tongue: 0, fold: 0, crease: 0, frown: 0, sweat: 0, coin: 0 };
export const RICH = {
  neutral: { lid: [0.1, 0.1], brow: [[0.01, -0.03, 0.01], [0, -0.045, 0]] },
  smug: { lid: [0.5, 0.44], slope: [0.12, 0.02], low: [0.12, 0.16], look: [0.02, 0.01], brow: [[0.05, 0.01, 0], [-0.06, -0.13, -0.05]], w: 0.15, l: 0.02, r: -0.075, top: 0.03, bot: 0.03, x: 0.02, fold: 0.7 },
  bored: { lid: [0.58, 0.54], brow: [[0.03, 0.02, 0.05], [0.02, 0.0, 0.04]], w: 0.09, l: 0.02, r: 0.01, top: 0.01, bot: 0.01, look: [0, 0.02] },
  sceptical: { lid: [0.56, 0.16], slope: [0.2, -0.05], low: [0.14, 0], look: [0.035, 0], brow: [[0.08, 0.04, 0.02], [-0.07, -0.17, -0.07]], w: 0.13, l: 0.025, r: -0.02, top: 0.0, bot: 0.0, x: 0.05, crease: 0.8, frown: 0.4 },
  happy: { arc: 1, brow: [[-0.05, -0.1, -0.02], [-0.05, -0.1, -0.02]], w: 0.21, l: -0.065, r: -0.07, top: 0.012, bot: 0.15, teeth: 1, tongue: 0.6, fold: 0.6 },
  kind: { arc: 1, brow: [[-0.09, -0.08, 0.01], [-0.09, -0.08, 0.01]], w: 0.15, l: -0.035, r: -0.035, top: 0.05, bot: 0.05, fold: 0.5 },
  grin: { lid: [0.12, 0.06], low: [0.24, 0.24], brow: [[-0.06, -0.12, -0.03], [-0.08, -0.15, -0.04]], w: 0.27, l: -0.085, r: -0.095, top: 0.02, bot: 0.15, teeth: 1, clench: 0.75, fold: 1 },
  scheme: { lid: [0.42, 0.3], slope: [0.42, 0.32], low: [0.3, 0.26], look: [0.03, 0.02], brow: [[0.13, 0.02, -0.06], [0.05, -0.09, -0.1]], w: 0.25, l: -0.03, r: -0.13, top: 0.0, bot: 0.115, x: 0.015, teeth: 1, clench: 1, fold: 1, frown: 0.5 },
  laugh: { arc: 1, brow: [[-0.07, -0.14, -0.03], [-0.07, -0.14, -0.03]], w: 0.24, l: -0.08, r: -0.08, top: -0.005, bot: 0.235, teeth: 1, tongue: 1, fold: 1 },
  worried: { lid: [0.2, 0.2], slope: [-0.45, -0.45], brow: [[-0.14, -0.07, 0.05], [-0.14, -0.07, 0.05]], w: 0.13, l: 0.03, r: 0.025, top: 0.01, bot: 0.01, wave: 1, crease: 1, sweat: 1 },
  sad: { lid: [0.32, 0.32], slope: [-0.5, -0.5], look: [0, 0.03], brow: [[-0.13, -0.06, 0.06], [-0.13, -0.06, 0.06]], w: 0.11, l: 0.06, r: 0.06, top: -0.005, bot: -0.005, crease: 0.7 },
  shock: { size: 1, pupil: 0.8, brow: [[-0.1, -0.17, -0.07], [-0.1, -0.17, -0.07]], w: 0.075, l: 0.05, r: 0.05, top: -0.045, bot: 0.16, tongue: 0.5, crease: 1 },
  panic: { size: 1, pupil: 0.55, brow: [[-0.18, -0.15, -0.02], [-0.18, -0.15, -0.02]], w: 0.17, l: 0.05, r: 0.05, top: -0.05, bot: 0.22, teeth: 0.8, tongue: 1, crease: 1, sweat: 1 },
  surprised: { size: 0.72, pupil: 1, brow: [[-0.09, -0.15, -0.06], [-0.09, -0.16, -0.07]], w: 0.055, l: 0.03, r: 0.03, top: -0.012, bot: 0.085, crease: 0.6 },
  realise: { size: 0.5, pupil: 1.15, lid: [0, 0], brow: [[-0.05, -0.12, -0.05], [-0.1, -0.2, -0.1]], w: 0.1, l: 0.0, r: -0.03, top: 0.0, bot: 0.06, x: 0.02, teeth: 0.6, crease: 0.5 },
  angry: { lid: [0.38, 0.38], slope: [0.75, 0.75], low: [0.12, 0.12], brow: [[0.17, 0.05, -0.08], [0.17, 0.05, -0.08]], w: 0.17, l: 0.05, r: 0.05, top: -0.04, bot: 0.085, teeth: 1, clench: 1, frown: 1 },
  focus: { lid: [0.36, 0.36], slope: [0.25, 0.25], low: [0.14, 0.14], look: [0, 0.035], brow: [[0.09, 0.02, 0], [0.08, 0.01, -0.01]], w: 0.08, l: 0.01, r: 0.0, top: -0.005, bot: 0.0, x: 0.03, frown: 0.7 },
  stern: { lid: [0.28, 0.36], slope: [0.2, 0.2], brow: [[0.08, 0.02, 0], [0.0, -0.08, -0.03]], w: 0.12, l: 0.045, r: 0.04, top: -0.005, bot: -0.005, frown: 0.6 },
  sleepy: { lid: [0.8, 0.76], brow: [[0, 0, 0.03], [0, 0, 0.03]], w: 0.08, l: 0.01, r: 0.01, top: 0.01, bot: 0.01 },
  resigned: { lid: [1, 1], brow: [[-0.05, 0, 0.05], [-0.05, 0, 0.05]], w: 0.12, l: 0.04, r: 0.04, top: 0, bot: 0 },
  pain: { lid: [0.97, 0.97], slope: [0.7, 0.7], low: [0.3, 0.3], brow: [[0.12, 0.04, -0.03], [0.12, 0.04, -0.03]], w: 0.17, l: 0.04, r: 0.04, top: -0.04, bot: 0.08, teeth: 1, clench: 1, frown: 1, sweat: 1 },
  greedy: { size: 1, coin: 1, brow: [[-0.05, -0.13, -0.04], [-0.05, -0.13, -0.04]], w: 0.25, l: -0.1, r: -0.1, top: 0.01, bot: 0.15, teeth: 1, clench: 0.6, fold: 1 },
};
RICH.fever = { ...RICH.worried, lid: [0.55, 0.55] };
export const addRich = (name, e) => { RICH[name] = e; };
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k;
const full = (n) => ({ ...B0, ...(RICH[n] || RICH.neutral) });
// frames since the change -> how far the new expression is in (overshoots, settles by frame 9)
const SPRING = [0, 0, 0.35, 0.85, 1.14, 1.1, 1.0, 0.96, 0.99, 1];
export const CHANGE = SPRING.length;
const SHUT = [0.35, 0.8, 1, 0.75, 0.25, 0];
const TALK = [{ w: 0.09, top: 0.0, bot: 0.03, teeth: 0 }, { w: 0.13, top: -0.01, bot: 0.075, teeth: 1 }, { w: 0.095, top: -0.03, bot: 0.12, teeth: 0.3, tongue: 0.5 }, { w: 0.18, top: -0.03, bot: 0.17, teeth: 1, tongue: 1 }];
const c01 = (v) => Math.max(0, Math.min(1, v));
export function drawRichFace(x, S, spec, expr, t = 0, talk = 0, lv = {}) {
  const fr = lv.from ? Math.min(CHANGE - 1, Math.max(0, lv.frames ?? 99)) : CHANGE - 1, k = SPRING[fr], A = lv.from ? full(lv.from) : null, Z = full(expr), F = {};
  for (const n in B0) F[n] = A ? mix(A[n], Z[n], ['size', 'arc', 'coin', 'teeth', 'clench', 'tongue'].includes(n) ? (k > 0.5 ? 1 : 0) : k) : Z[n];
  const shut = Math.max(lv.blink || 0, A && fr < SHUT.length ? SHUT[fr] : 0), u = S / SPAN, skin = spec.skin || '#fbfbf8', FL = 0.042;
  if (talk > 0.05) { const m = TALK[talk < 0.2 ? 0 : talk < 0.45 ? 1 : talk < 0.7 ? 2 : 3]; Object.assign(F, { w: m.w, top: m.top, bot: m.bot, teeth: m.teeth, tongue: m.tongue || 0, clench: 0, wave: 0, l: F.l * (F.l + F.r < -0.06 ? 0.85 : 0.5), r: F.r * (F.l + F.r < -0.06 ? 0.85 : 0.5), ...(F.l + F.r < -0.06 ? { w: Math.max(m.w, 0.13 + 0.06 * talk), top: Math.max(m.top, 0) } : {}) }); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, S, S); x.setTransform(u, 0, 0, u, S / 2, S / 2); x.lineCap = 'round'; x.lineJoin = 'round';
  const line = (f, w, c = INK) => { x.beginPath(); f(); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }, fill = (f, c) => { x.beginPath(); f(); x.fillStyle = c; x.fill(); };
  // soft form: cheeks that lift with a smile, eye sockets
  const blob = (cx, cy, rx, ry, c) => { x.save(); x.translate(cx, cy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${c})`); g.addColorStop(1, `rgba(${c.replace(/[^,]+$/, '0')})`); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); };
  for (const d of [-1, 1]) { blob(d * EX, EY - 0.03, 0.24, 0.24, '120,98,150,.13'); blob(d * 0.47, 0.25 - 0.03 * F.fold, 0.17, 0.12, '236,120,104,.15'); }
  if (F.crease > 0.05) for (const i of [0, 1]) line(() => { const y = -0.45 - i * 0.065, w = 0.2 - i * 0.05; x.moveTo(-w, y + 0.018); x.quadraticCurveTo(0, y - 0.03, w, y + 0.018); }, 0.015, `rgba(70,52,84,${0.5 * c01(F.crease)})`);
  if (F.frown > 0.05) for (const d of [-1, 1]) line(() => { x.moveTo(d * 0.035, -0.2); x.quadraticCurveTo(d * 0.02, -0.15, d * 0.045, -0.1); }, 0.017, `rgba(60,40,70,${0.75 * c01(F.frown)})`);
  for (const i of [0, 1]) { const d = i ? 1 : -1, ex = d * EX, wide = F.size > 0.3, w = wide ? 0.13 + 0.11 * F.size : EW, h = wide ? 0.15 + 0.105 * F.size : EH, gx = (lv.gx || 0) + F.look[0], gy = (lv.gy || 0) + F.look[1];
    const cx = wide ? ex : ex + gx, cy = wide ? EY : EY + gy, lid = c01(Math.max(F.lid[i], shut)), low = c01(F.low[i]), LW = Math.max(w * 1.25, 0.165);
    let top = EY - h;
    if (F.arc > 0.5 && shut < 0.7) { line(() => { x.moveTo(ex - 0.135, EY + 0.055); x.quadraticCurveTo(ex, EY - 0.16, ex + 0.135, EY + 0.055); }, FL * 1.15); top = EY - 0.08; }
    else if (lid > 0.93) { const s = F.slope[i] * 0.05 * d; line(() => { x.moveTo(ex - 0.15, EY + 0.02 - s); x.quadraticCurveTo(ex, EY + 0.085, ex + 0.15, EY + 0.02 + s * -1 + 2 * s * 0); }, FL * 1.15); top = EY - 0.05; }
    else {
      const oval = () => x.ellipse(cx, cy, w, h, 0, 0, 7);
      if (wide) { fill(oval, '#ffffff'); x.save(); x.beginPath(); oval(); x.clip(); blob(cx, cy - h, w * 1.3, h * 0.7, '110,96,150,.35');
        if (F.coin > 0.5) { fill(() => x.arc(cx, cy, w * 0.86, 0, 7), '#ffc62e'); line(() => x.arc(cx, cy, w * 0.68, 0, 7), 0.016, '#a8690c'); x.fillStyle = '#7a4606'; x.font = `900 ${w * 1.25}px Poppins, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', cx, cy + 0.012); }
        else { const pr = 0.074 * F.pupil; fill(() => x.arc(cx + gx * 1.5, cy + 0.01 + gy * 1.5, pr, 0, 7), INK); }
        x.restore(); line(oval, 0.032); }
      else fill(oval, INK);
      if (low > 0.03) { const y = cy + h - 2 * h * low * 0.62; x.save(); x.beginPath(); x.ellipse(cx, cy, w * 1.2, h * 1.12, 0, 0, 7); x.clip(); fill(() => { x.moveTo(ex - LW * 1.3, y + 0.05); x.quadraticCurveTo(cx, y - 0.035, ex + LW * 1.3, y + 0.05); x.lineTo(ex + LW * 1.3, y + 0.5); x.lineTo(ex - LW * 1.3, y + 0.5); }, skin); x.restore();
        line(() => { x.moveTo(ex - LW * 0.72, y + 0.028); x.quadraticCurveTo(cx, y - 0.02, ex + LW * 0.72, y + 0.028); }, 0.018, 'rgba(50,36,60,.8)'); }
      if (lid > (wide ? 0.08 : 0.02)) { const y = cy - h + 2 * h * lid, s = F.slope[i] * (wide ? 0.04 : 0.1), yi = y + s, yo = y - s, hw = wide ? w * Math.sqrt(Math.max(0.05, 1 - (2 * lid - 1) ** 2)) : LW, xi = ex - d * hw * 0.98, xo = ex + d * hw;   // on a round eye the lid spans only the eye, so it never crosses glasses   // the lid: skin above, then a solid wedge, thick at the outer end
        x.save(); x.beginPath(); x.ellipse(cx, cy, w * 1.18, h * 1.14, 0, 0, 7); x.clip(); fill(() => { x.moveTo(xi, yi); x.lineTo(xo, yo); x.lineTo(xo, EY - h * 2); x.lineTo(xi, EY - h * 2); }, skin); blob(ex, y - 0.05, LW, 0.09, '150,120,160,.3'); x.restore();
        line(() => { x.moveTo(xi, yi); x.quadraticCurveTo(ex, (yi + yo) / 2 - 0.022, xo, yo); }, 0.046);
        if (lid > 0.25) line(() => { x.moveTo(ex - LW * 0.62, (d < 0 ? yo : yi) - 0.062); x.quadraticCurveTo(ex, (yi + yo) / 2 - 0.105, ex + LW * 0.62, (d < 0 ? yi : yo) - 0.062); }, 0.014, 'rgba(70,52,84,.5)'); top = Math.min(top + h * lid, y - 0.02); } }
    // brow: a brush stroke with three heights, thick at the inner end
    const B = F.brow[i], by = Math.min(EY - (wide ? h : EH) - 0.075, -0.13) - (lv.lift || 0), th = (spec.brows === 'thin' ? 0.028 : spec.brows === 'bushy' || spec.wig ? 0.075 : 0.05), xi = ex - d * 0.175, xo = ex + d * 0.19, xm = ex + d * 0.03;
    if (spec.brows !== 'none') fill(() => { const yi = by + B[0], ym = by + B[1] * 0.95, yo = by + B[2]; x.moveTo(xi, yi - th * 0.55); x.quadraticCurveTo(xm, ym * 2 - (yi + yo) / 2 - th * 0.75, xo, yo); x.quadraticCurveTo(xm, ym * 2 - (yi + yo) / 2 + th * 0.75, xi, yi + th * 0.55); x.quadraticCurveTo(xi - d * th * 0.55, yi, xi, yi - th * 0.55); }, spec.browC || INK); }
  // nose
  line(() => { const n = (lv.turn || 0) * 0.03 + 0.02; x.moveTo(n, 0.155); x.quadraticCurveTo(n + 0.055, 0.2, n - 0.012, 0.213); }, 0.02, 'rgba(60,42,66,.72)');
  if (spec.glasses) { for (const d of [-1, 1]) { x.save(); x.beginPath(); x.arc(d * EX, EY, 0.212, 0, 7); x.clip(); x.fillStyle = 'rgba(255,255,255,.15)'; x.beginPath(); const gx = d * EX - 0.11; x.moveTo(gx, EY - 0.24); x.lineTo(gx + 0.06, EY - 0.24); x.lineTo(gx - 0.05, EY + 0.0); x.lineTo(gx - 0.11, EY + 0.0); x.fill(); x.restore(); line(() => x.arc(d * EX, EY, 0.215, 0, 7), 0.03, '#3a241a'); line(() => x.arc(d * EX, EY, 0.222, 3.5, 4.9), 0.012, '#b98a5a'); }
    line(() => { x.moveTo(-EX + 0.21, EY - 0.02); x.quadraticCurveTo(0, EY - 0.07, EX - 0.21, EY - 0.02); }, 0.03, '#3a241a'); for (const d of [-1, 1]) line(() => { x.moveTo(d * (EX + 0.215), EY - 0.02); x.lineTo(d * 0.8, EY - 0.06); }, 0.026, '#3a241a'); }
  // mouth
  { const mx = F.x, w = F.w * (lv.mw || 1), yl = MY + F.l, yr = MY + F.r, yt = MY + F.top, yb = MY + F.bot, open = yb - yt > 0.02;
    if (F.fold > 0.05) for (const [d, y] of [[-1, yl], [1, yr]]) line(() => { const q = mx + d * (w + 0.045); x.moveTo(q - d * 0.012, y - 0.06); x.quadraticCurveTo(q + d * 0.035, y, q - d * 0.008, y + 0.05); }, 0.02, `rgba(50,34,58,${0.8 * c01(F.fold)})`);
    const T = 2 * yt - (yl + yr) / 2, Bm = 2 * yb - (yl + yr) / 2;
    const p = () => { if (w < 0.1 && F.teeth < 0.5 && open) { x.ellipse(mx, (yt + yb) / 2, w, Math.max(0.03, (yb - yt) / 2 + 0.012), 0, 0, 7); return; } x.moveTo(mx - w, yl); x.quadraticCurveTo(mx, T, mx + w, yr); const sm = yb > (yl + yr) / 2 + 0.08 && F.l + F.r < -0.03, K = sm ? [0.86, 0.62, 0.5] : [0.92, 1.02, 0.55];   // a smile narrows from its corners to a round chin side: square sides looked like a bucket (george, 29 Dec 2026)
      x.bezierCurveTo(mx + w * K[0], yr + (yb - yr) * K[1], mx + w * K[2], yb + 0.012, mx, yb + 0.012); x.bezierCurveTo(mx - w * K[2], yb + 0.012, mx - w * K[0], yl + (yb - yl) * K[1], mx - w, yl); x.closePath(); };
    if (F.wave > 0.4) line(() => { x.moveTo(mx - w, yl); for (let i = 1; i <= 24; i++) { const q = i / 24; x.lineTo(mx - w + 2 * w * q, yl + (yr - yl) * q + Math.sin(q * 15.7 + t * 9) * 0.018 - 0.02 * Math.sin(q * 3.14)); } }, FL * 0.85);
    else if (!open) line(() => { x.moveTo(mx - w, yl); x.quadraticCurveTo(mx, T, mx + w, yr); }, FL * 0.95);
    else { fill(p, MOUTH); x.save(); x.beginPath(); p(); x.clip();
      if (F.tongue > 0.05) { fill(() => x.ellipse(mx, yb + 0.03, w * 0.62, 0.085 * F.tongue + 0.03, 0, 0, 7), TONGUE); line(() => { x.moveTo(mx, yb - 0.02); x.lineTo(mx, yb + 0.02); }, 0.01, 'rgba(150,50,60,.6)'); }
      if (F.teeth > 0.05) { const H = yb - Math.min(yl, yr, yt), th = F.clench > 0.4 ? H * 1.2 : Math.min(0.062, H * 0.45) * F.teeth, q = (o) => { x.moveTo(mx - w * 1.1, yl - 0.1); x.lineTo(mx - w * 1.1, yl + o); x.quadraticCurveTo(mx, T + o, mx + w * 1.1, yr + o); x.lineTo(mx + w * 1.1, yr - 0.1); };
        fill(() => q(th), TEETH); if (F.clench <= 0.4) line(() => { x.moveTo(mx - w * 1.1, yl + th); x.quadraticCurveTo(mx, T + th, mx + w * 1.1, yr + th); }, 0.012);
        const n = Math.max(4, Math.round(w / 0.045)); for (let i = 1; i < n; i++) { const xx = mx - w + 2 * w * i / n; line(() => { x.moveTo(xx, yt - 0.14); x.lineTo(xx + (xx - mx) * -0.05, F.clench > 0.4 ? yb + 0.05 : yt + th + (Math.abs(xx - mx) / w) * 0.02); }, 0.009, 'rgba(60,40,60,.38)'); }
        if (F.clench > 0.4) { const m = 0.5; line(() => { x.moveTo(mx - w, yl); x.quadraticCurveTo(mx, T + (Bm - T) * m, mx + w, yr); }, 0.012, 'rgba(50,30,50,.6)'); } 
        blob(mx, yt - 0.0, w * 1.05, 0.05, '90,60,100,.35'); }
      x.restore(); line(p, FL * 0.85);
      line(() => { x.moveTo(mx - 0.05, yb + 0.062); x.quadraticCurveTo(mx, yb + 0.076, mx + 0.05, yb + 0.062); }, 0.014, 'rgba(70,50,80,.45)'); } }
  if (F.sweat > 0.4) { const sy = -0.24 + ((t * 0.16) % 0.14), sx = 0.62; fill(() => { x.moveTo(sx, sy - 0.12); x.quadraticCurveTo(sx + 0.075, sy, sx, sy + 0.04); x.quadraticCurveTo(sx - 0.075, sy, sx, sy - 0.12); }, '#a5dcfa'); line(() => { x.moveTo(sx, sy - 0.12); x.quadraticCurveTo(sx + 0.075, sy, sx, sy + 0.04); x.quadraticCurveTo(sx - 0.075, sy, sx, sy - 0.12); }, 0.014, '#2f5f86'); fill(() => x.arc(sx - 0.014, sy - 0.02, 0.012, 0, 7), '#fff'); }
  x.setTransform(1, 0, 0, 1, 0, 0);
}
