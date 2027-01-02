// Bought-a-famous-domain props and drawn screens (2015: an ex-employee buys the company's own website name for $12 in its own domain shop).
// First used by Sluth dark/034. Every app, shop, panel and company here is invented and generic: no real logo, name, colours or UI. The only real
// name that appears is the web address itself, as plain text in an address bar or a list (the story). Palette: indigo / teal / coral, never a
// four-colour logo palette. 3D props are Groups, chunky and saturated to sit with the sticky cast and the Blender-baked apt2005 / helpdesk2023 sets.
// Everything is a pure function of its arguments (nothing keeps time), so frames render in any order.
//   screenCanvas(T, w, h, flipY)           canvas + CanvasTexture -> { c, x, t }
//   drawLaptop(x, w, h, st)                the laptop screen. st.mode: 'buy' | 'shop' | 'card' | 'panel' | 'inbox' | 'cancel' (see each drawer)
//   drawAlert(x, w, h, o)                  the engineer's monitors: calm graphs, then a red OWNERSHIP CHANGED alert. o { k 0..1, t, seed, big }
//   drawNightCity(x, w, h, o)              a night skyline for behind a window (lit windows, a few blinking masts)
//   drawShopBoard(x, w, h, o)              "You see" board 1: the company's own shop selling names. o { t, k 0..1 }
//   drawGlitchBoard(x, w, h, o)            board 2: the shop's list; google.com flickers TAKEN -> AVAILABLE. o { t, g 0..1 (glitch), free 0..1 }
//   drawChequePaper(x, w, h, o)            the same cheque face filling a paper prop; drawAdminScreen(x, w, h, o): the shop's list on a monitor
//   drawCheque(x, w, h, o)                 the reward. o { amt 0..1 (counting up), morph 0..1 (digits -> letters), squint 0..1, t }
//   drawCharity(x, w, h, o)                the charity box front. o { dbl 0..1, t }
//   drawCard(x, w, h, word, bg)            a CTA card, text measured to fit
//   laptop(T, o)                           modern laptop (hinge at the back edge, screen faces +z): userData { draw(key, fn), lid, scr, W, D }
//   lanyard(T), sandwich(T), plate(T), mug(T, col), splash(T), doorLeaf(T), mailbag(T), letters(T, n), charityBox(T), hood(T, col)
//   hoodie(c, o)                           turns a sticky figure's costume into a hoodie (kangaroo pocket, drawstrings, ribbed hem) + the hood roll
const INK = '#17121c', IND = '#3b3f9e', INDD = '#262a6e', TEAL = '#17a39a', CORAL = '#ff6a5a', GREEN = '#25b05a', RED = '#e0302a', YEL = '#ffd23a', PAPER = '#f4f2ec', GREY = '#8a90a2';
export const PAL = { INK, IND, INDD, TEAL, CORAL, GREEN, RED, YEL };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const font = (x, s, c = '#fff', wgt = 800) => { x.font = `${wgt} ${s}px Poppins`; x.fillStyle = c; };
const txt = (x, s, c, t, X0, Y0, al = 'left', wgt = 800) => { font(x, s, c, wgt); x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X0, Y0); };
const outl = (x, s, c, t, X0, Y0, al = 'center', lw = 0.16) => { font(x, s, c); x.textAlign = al; x.textBaseline = 'alphabetic'; x.lineWidth = s * lw; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(t, X0, Y0); x.fillText(t, X0, Y0); };
const rr = (x, X0, Y0, w, h, r, fill, stroke, lw = 4) => { x.beginPath(); x.roundRect(X0, Y0, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.lineWidth = lw; x.strokeStyle = stroke; x.stroke(); } };
const fit = (x, s, t, maxW, wgt = 800) => { font(x, s, '#000', wgt); const m = x.measureText(t).width; return m > maxW ? s * maxW / m : s; };
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.75, ...o });
const quiet = (g) => { g.traverse(q => { q.userData.noCheck = true; if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return g; };

export function screenCanvas(T, w, h, flipY = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.flipY = flipY; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, x, t }; }

// ------------------------------------------------------------------ icons
function globe(x, cx, cy, r, col = TEAL) { x.save(); x.lineWidth = r * 0.16; x.strokeStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.beginPath(); x.ellipse(cx, cy, r * 0.45, r, 0, 0, 7); x.stroke();
  x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.stroke(); x.beginPath(); x.moveTo(cx - r * 0.86, cy - r * 0.5); x.lineTo(cx + r * 0.86, cy - r * 0.5); x.moveTo(cx - r * 0.86, cy + r * 0.5); x.lineTo(cx + r * 0.86, cy + r * 0.5); x.stroke(); x.restore(); }
function lock(x, cx, cy, s, col = '#6a7088') { x.save(); x.fillStyle = col; x.strokeStyle = col; x.lineWidth = s * 0.16; x.beginPath(); x.arc(cx, cy - s * 0.15, s * 0.28, Math.PI, 0); x.stroke(); x.fillRect(cx - s * 0.4, cy - s * 0.15, s * 0.8, s * 0.6); x.restore(); }
function cursor(x, cx, cy, s, down = 0) { x.save(); x.translate(cx, cy); x.scale(1 - 0.15 * down, 1 - 0.15 * down); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, s); x.lineTo(s * 0.28, s * 0.74); x.lineTo(s * 0.5, s * 1.1); x.lineTo(s * 0.64, s * 1.02); x.lineTo(s * 0.44, s * 0.68); x.lineTo(s * 0.78, s * 0.66); x.closePath();
  x.fillStyle = '#fff'; x.fill(); x.lineWidth = s * 0.08; x.strokeStyle = INK; x.stroke(); x.restore(); }
function tick(x, cx, cy, s, col = '#fff') { x.save(); x.strokeStyle = col; x.lineWidth = s * 0.2; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx - s * 0.45, cy); x.lineTo(cx - s * 0.1, cy + s * 0.35); x.lineTo(cx + s * 0.5, cy - s * 0.4); x.stroke(); x.restore(); }
function envIcon(x, cx, cy, s, col = '#c8cce0') { x.save(); rr(x, cx - s * 0.5, cy - s * 0.34, s, s * 0.68, s * 0.06, col, null); x.strokeStyle = '#6a7088'; x.lineWidth = s * 0.07; x.beginPath(); x.moveTo(cx - s * 0.46, cy - s * 0.3); x.lineTo(cx, cy + s * 0.05); x.lineTo(cx + s * 0.46, cy - s * 0.3); x.stroke(); x.restore(); }

// ------------------------------------------------------------------ the browser frame (generic: three dots, one tab, an address bar with plain text)
function browser(x, w, h, url, tab = 'Domains', o = {}) { const u = h / 640;
  x.fillStyle = '#eef0f6'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#2a2d44'; x.fillRect(0, 0, w, 86 * u); ['#ff6a5a', '#ffc23a', '#4ad07a'].forEach((c, i) => { x.beginPath(); x.arc((22 + i * 22) * u, 22 * u, 7 * u, 0, 7); x.fillStyle = c; x.fill(); });
  rr(x, 90 * u, 8 * u, 230 * u, 30 * u, 8 * u, '#3c4060'); globe(x, 108 * u, 23 * u, 8 * u, '#8ad8d0'); txt(x, 15 * u, '#e8eaf4', tab, 124 * u, 29 * u, 'left', 600);
  rr(x, 20 * u, 46 * u, w - 40 * u, 32 * u, 16 * u, '#f6f7fb'); lock(x, 42 * u, 64 * u, 16 * u); txt(x, 19 * u, '#20223a', url, 60 * u, 69 * u, 'left', 600);
  if (o.caret) { font(x, 19 * u, '#000', 600); const mw = x.measureText(url).width; x.fillStyle = '#20223a'; x.fillRect(62 * u + mw, 52 * u, 2.5 * u, 20 * u); }
  return { top: 86 * u, u }; }
// the made-up shop's header bar under the browser chrome
function shopHead(x, w, top, u, title = 'NameShop') { x.fillStyle = IND; x.fillRect(0, top, w, 56 * u); globe(x, 36 * u, top + 28 * u, 14 * u, '#9af0e6'); txt(x, 24 * u, '#ffffff', title, 60 * u, top + 37 * u); txt(x, 15 * u, '#c8cbf4', 'Website names for sale', w - 24 * u, top + 35 * u, 'right', 600); return top + 56 * u; }
const SALE = ['pizzaplanet.com', 'sleepybear.net', 'moonbakery.com', 'quietcoffee.org', 'bluefox.io', 'tinyrobot.com', 'catnapstudio.com', 'redkettle.net', 'paperboat.org', 'mintgarden.com', 'owlhouse.io', 'lazyriver.com', 'brightdesk.net', 'sandwichking.com'];
function buyButton(x, X0, Y0, bw, bh, u, label, press = 0, col = CORAL) { const d = 5 * u * (1 - press); rr(x, X0, Y0 + 5 * u, bw, bh, bh * 0.3, '#a8342c'); rr(x, X0, Y0 + 5 * u - d, bw, bh, bh * 0.3, col); const s = fit(x, bh * 0.5, label, bw * 0.86); txt(x, s, '#fff', label, X0 + bw / 2, Y0 + 5 * u - d + bh * 0.5 + s * 0.36, 'center'); }
// st: { mode, t, ...}. Modes:
//  'buy'    { paid 0..1, press 0..1, cur [x,y] 0..1 } big name, $12, BUY; then PURCHASED
//  'shop'   { scroll (rows), q (typed text), avail 0..1, caret }
//  'card'   { digits 0..16, press 0..1, ok 0..1 (payment OK) }
//  'panel'  { k 0..1 (opening), msgs n }
//  'inbox'  { n (messages, float) }
//  'cancel' { k 0..1 (ORDER CANCELLED), refund 0..1 }
export function drawLaptop(x, w, h, st = {}) { const t = st.t ?? 0, mode = st.mode || 'shop';
  if (mode === 'inbox') return drawInbox(x, w, h, st);
  if (mode === 'panel' || mode === 'cancel') return drawPanel(x, w, h, st);
  const url = mode === 'shop' ? 'nameshop.example/search' : 'nameshop.example/checkout';
  const { top, u } = browser(x, w, h, mode === 'buy' || mode === 'card' ? 'nameshop.example/buy/google.com' : url, 'NameShop');
  let y = shopHead(x, w, top, u);
  if (mode === 'shop') {
    // search box
    rr(x, 24 * u, y + 18 * u, w - 48 * u, 54 * u, 27 * u, '#ffffff', IND, 3 * u); globe(x, 54 * u, y + 45 * u, 11 * u, GREY);
    const q = st.q ?? ''; txt(x, 26 * u, '#1c1e34', q || 'Search for a website name', 76 * u, y + 55 * u, 'left', q ? 800 : 500); if (!q) { x.fillStyle = 'rgba(255,255,255,0.45)'; x.fillRect(76 * u, y + 30 * u, 360 * u, 34 * u); }
    if (st.caret && Math.floor(t * 3) % 2 === 0) { font(x, 26 * u, '#000', 800); const mw = q ? x.measureText(q).width : 0; x.fillStyle = IND; x.fillRect(78 * u + mw, y + 30 * u, 3 * u, 32 * u); }
    y += 92 * u;
    const av = st.avail ?? 0;
    if (av > 0) {   // the one result: google.com  AVAILABLE  $12.00  BUY
      const k = sm(0, 0.35, av), pop = 1 + 0.18 * Math.sin(Math.PI * cl(av / 0.5)) * (av < 0.5 ? 1 : 0);
      rr(x, 24 * u, y, w - 48 * u, 170 * u, 18 * u, '#ffffff', '#d4d8ea', 2 * u); const s = fit(x, 46 * u, 'google.com', w * 0.5); txt(x, s, '#1c1e34', 'google.com', 48 * u, y + 66 * u);
      x.save(); x.translate(48 * u + 110 * u, y + 116 * u); x.scale(pop * k, pop * k); rr(x, -110 * u, -26 * u, 220 * u, 52 * u, 26 * u, GREEN); txt(x, 28 * u, '#fff', 'AVAILABLE', 0, 10 * u, 'center'); x.restore();
      txt(x, 40 * u, '#1c1e34', '$12', w - 250 * u, y + 70 * u, 'left'); txt(x, 16 * u, GREY, 'per year', w - 250 * u, y + 94 * u, 'left', 600);
      buyButton(x, w - 250 * u, y + 104 * u, 200 * u, 50 * u, u, 'BUY', 0);
      y += 190 * u; x.globalAlpha = 0.5 * k; }
    // the list of names for sale, scrolling
    const sc = st.scroll ?? 0, rowH = 58 * u; x.save(); x.beginPath(); x.rect(0, y, w, h - y); x.clip();
    for (let i = -1; i < 12; i++) { const j = i + Math.floor(sc), yy = y + (i - (sc % 1)) * rowH; if (yy > h) break; const nm = SALE[((j % SALE.length) + SALE.length) % SALE.length], tk = hash(j + 3) < 0.45;
      rr(x, 24 * u, yy + 6 * u, w - 48 * u, rowH - 10 * u, 12 * u, i % 2 ? '#ffffff' : '#f7f8fc', '#e0e3ee', 1.5 * u); txt(x, 22 * u, '#24263e', nm, 48 * u, yy + 38 * u, 'left', 700);
      rr(x, w - 330 * u, yy + 16 * u, 110 * u, 28 * u, 14 * u, tk ? '#f2d6d4' : '#d4f2de'); txt(x, 14 * u, tk ? '#b0302a' : '#1f8a48', tk ? 'TAKEN' : 'FOR SALE', w - 275 * u, yy + 35 * u, 'center');
      txt(x, 20 * u, '#24263e', tk ? '-' : '$' + (9 + Math.floor(hash(j) * 30)), w - 190 * u, yy + 38 * u, 'left', 700); if (!tk) buyButton(x, w - 120 * u, yy + 12 * u, 80 * u, 30 * u, u, 'BUY'); }
    x.restore(); x.globalAlpha = 1; return; }
  if (mode === 'buy') {   // the hook screen: huge name, $12, the BUY button pressed, then PURCHASED
    const paid = st.paid ?? 0, pr = st.press ?? 0;
    rr(x, 30 * u, y + 20 * u, w - 60 * u, h - y - 40 * u, 22 * u, '#ffffff', '#d4d8ea', 2 * u);
    const s = fit(x, 86 * u, 'google.com', w - 120 * u); txt(x, s, '#1c1e34', 'google.com', w / 2, y + 118 * u, 'center');
    rr(x, w / 2 - 95 * u, y + 140 * u, 190 * u, 44 * u, 22 * u, GREEN); txt(x, 24 * u, '#fff', 'AVAILABLE', w / 2, y + 171 * u, 'center');
    txt(x, 92 * u, '#1c1e34', '$12', w / 2, y + 290 * u, 'center');
    if (paid < 1) buyButton(x, w / 2 - 190 * u, y + 318 * u, 380 * u, 92 * u, u, 'BUY NOW', pr);
    if (paid > 0) { const k = sm(0, 0.4, paid), pop = 1 + 0.12 * Math.sin(Math.PI * cl(paid / 0.45)) * (paid < 0.45 ? 1 : 0); x.save(); x.translate(w / 2, y + 362 * u); x.scale(k * pop, k * pop);
      rr(x, -240 * u, -56 * u, 480 * u, 112 * u, 30 * u, GREEN, '#136a34', 5 * u); tick(x, -176 * u, 0, 52 * u); txt(x, 54 * u, '#fff', 'PURCHASED', 30 * u, 19 * u, 'center'); x.restore(); }
    if (st.cur) { const [cx, cy] = st.cur; cursor(x, cx * w, cy * h, 46 * u, pr); }
    return; }
  if (mode === 'card') {   // checkout: card number fills in, PAY $12 pressed, then Payment successful
    const dg = Math.floor(st.digits ?? 0), pr = st.press ?? 0, ok = st.ok ?? 0;
    rr(x, 30 * u, y + 16 * u, w - 60 * u, h - y - 30 * u, 20 * u, '#ffffff', '#d4d8ea', 2 * u);
    txt(x, 22 * u, GREY, 'Checkout', 60 * u, y + 56 * u, 'left', 600); txt(x, 38 * u, '#1c1e34', 'google.com', 60 * u, y + 98 * u); txt(x, 38 * u, '#1c1e34', '$12.00', w - 60 * u, y + 98 * u, 'right');
    const fld = (lab, val, yy, on) => { txt(x, 15 * u, GREY, lab, 60 * u, yy, 'left', 600); rr(x, 60 * u, yy + 8 * u, w - 120 * u, 48 * u, 10 * u, '#f6f7fb', on ? IND : '#cfd3e4', on ? 3 * u : 2 * u); txt(x, 24 * u, '#1c1e34', val, 78 * u, yy + 42 * u, 'left', 700); };
    let num = ''; for (let i = 0; i < 16; i++) { num += i < dg ? (i < 12 ? '\u2022' : '4821'[i - 12]) : ''; if (i % 4 === 3 && i < dg && i < 15) num += '  '; }
    fld('Card number', num + (dg < 16 && Math.floor(st.t * 3) % 2 === 0 ? '|' : ''), y + 128 * u, dg < 16); fld('Name on card', dg > 4 ? 'S. V.' : '', y + 212 * u, false); fld('Expiry', dg > 8 ? '09 / 18' : '', y + 296 * u, false);
    buyButton(x, 60 * u, y + 380 * u, w - 120 * u, 66 * u, u, 'PAY $12', pr);
    if (ok > 0) { x.fillStyle = `rgba(30,34,70,${0.55 * sm(0, 0.3, ok)})`; x.fillRect(0, top, w, h - top); const k = sm(0, 0.35, ok); x.save(); x.translate(w / 2, h * 0.58); x.scale(k, k);
      rr(x, -300 * u, -90 * u, 600 * u, 180 * u, 30 * u, '#ffffff', GREEN, 6 * u); x.beginPath(); x.arc(-200 * u, 0, 52 * u, 0, 7); x.fillStyle = GREEN; x.fill(); tick(x, -200 * u, 0, 56 * u); txt(x, 40 * u, '#1c1e34', 'Payment', -120 * u, -8 * u); txt(x, 40 * u, GREEN, 'successful', -120 * u, 44 * u); x.restore(); }
    if (st.cur) { const [cx, cy] = st.cur; cursor(x, cx * w, cy * h, 46 * u, pr); }
    return; } }
// the made-up "Webmaster tools" control panel for the site he now owns; 'cancel' greys it and stamps ORDER CANCELLED, then $12 REFUNDED
function drawPanel(x, w, h, st) { const t = st.t ?? 0, k = st.mode === 'panel' ? (st.k ?? 1) : 1; const { top, u } = browser(x, w, h, 'tools.example/site/google.com', 'Webmaster tools');
  x.fillStyle = '#20233c'; x.fillRect(0, top, 210 * u, h - top); txt(x, 20 * u, '#ffffff', 'Webmaster', 24 * u, top + 40 * u); txt(x, 20 * u, '#9af0e6', 'tools', 24 * u, top + 64 * u);
  ['Dashboard', 'Messages', 'Search traffic', 'Site settings', 'Owners'].forEach((s, i) => { const yy = top + 110 * u + i * 52 * u; if (i === 0) rr(x, 12 * u, yy - 30 * u, 186 * u, 44 * u, 10 * u, '#3b3f9e'); txt(x, 17 * u, i === 0 ? '#fff' : '#b8bcd8', s, 28 * u, yy, 'left', 600);
    if (i === 1) { const n = Math.floor(st.msgs ?? 0); if (n > 0) { rr(x, 150 * u, yy - 20 * u, 44 * u, 26 * u, 13 * u, CORAL); txt(x, 15 * u, '#fff', String(n), 172 * u, yy - 1 * u, 'center'); } } });
  const X0 = 236 * u, Wm = w - X0 - 24 * u, op = sm(0, 0.5, k); x.globalAlpha = op;
  txt(x, 16 * u, GREY, 'Property', X0, top + 38 * u, 'left', 600); const s = fit(x, 44 * u, 'google.com', Wm * 0.62); txt(x, s, '#1c1e34', 'google.com', X0, top + 86 * u);
  rr(x, X0 + Wm - 220 * u, top + 52 * u, 220 * u, 44 * u, 22 * u, GREEN); tick(x, X0 + Wm - 192 * u, top + 74 * u, 20 * u); txt(x, 19 * u, '#fff', 'Owner: you', X0 + Wm - 100 * u, top + 81 * u, 'center');
  // traffic graph
  rr(x, X0, top + 112 * u, Wm, 250 * u, 16 * u, '#ffffff', '#dde0ec', 2 * u); txt(x, 16 * u, GREY, 'Visitors today', X0 + 20 * u, top + 142 * u, 'left', 600); txt(x, 34 * u, '#1c1e34', '1,000,000,000+', X0 + 20 * u, top + 184 * u);
  x.strokeStyle = TEAL; x.lineWidth = 5 * u; x.beginPath(); for (let i = 0; i <= 40; i++) { const gx = X0 + 20 * u + i / 40 * (Wm - 40 * u), gy = top + 340 * u - (60 + 80 * i / 40 + 22 * Math.sin(i * 0.9 + t * 2)) * u; i ? x.lineTo(gx, gy) : x.moveTo(gx, gy); } x.stroke();
  // settings tiles
  ['Change address', 'Add owner', 'Remove site'].forEach((s, i) => { const tw = (Wm - 24 * u) / 3, tx = X0 + i * (tw + 12 * u); rr(x, tx, top + 380 * u, tw, 90 * u, 14 * u, '#ffffff', '#dde0ec', 2 * u); txt(x, fit(x, 18 * u, s, tw - 24 * u), '#2a2d44', s, tx + tw / 2, top + 432 * u, 'center', 700); });
  x.globalAlpha = 1;
  if (st.mode === 'cancel') { const c = st.k ?? 0, r = st.refund ?? 0; if (c > 0) { x.fillStyle = `rgba(40,42,60,${0.62 * sm(0, 0.3, c)})`; x.fillRect(210 * u, top, w, h - top);
      const kk = sm(0, 0.3, c), pop = 1 + 0.14 * Math.sin(Math.PI * cl(c / 0.4)) * (c < 0.4 ? 1 : 0); x.save(); x.translate(w * 0.6, top + 190 * u); x.rotate(-0.06); x.scale(kk * pop, kk * pop);
      rr(x, -290 * u, -62 * u, 580 * u, 124 * u, 18 * u, RED, '#7a1410', 6 * u); txt(x, fit(x, 50 * u, 'ORDER CANCELLED', 540 * u), '#fff', 'ORDER CANCELLED', 0, 18 * u, 'center'); x.restore(); }
    if (r > 0) { const kk = sm(0, 0.3, r), pop = 1 + 0.14 * Math.sin(Math.PI * cl(r / 0.4)) * (r < 0.4 ? 1 : 0); x.save(); x.translate(w * 0.6, top + 360 * u); x.scale(kk * pop, kk * pop);
      rr(x, -230 * u, -50 * u, 460 * u, 100 * u, 50 * u, '#ffffff', GREEN, 6 * u); txt(x, 44 * u, GREEN, '$12 REFUNDED', 0, 15 * u, 'center'); x.restore(); } }
  if (st.mode === 'panel' && k < 1) { x.fillStyle = `rgba(238,240,246,${1 - sm(0.2, 0.7, k)})`; x.fillRect(210 * u, top, w, h - top); } }
// his new inbox: message after message for the site's owners
const SUBJ = ['Webmaster messages for google.com', 'New owner added to google.com', 'Search traffic report: google.com', 'Crawl errors found on google.com', 'Security check for google.com', 'Site settings changed: google.com', 'Weekly summary for google.com', 'Verify your ownership of google.com'];
function drawInbox(x, w, h, st) { const t = st.t ?? 0, n = st.n ?? 0; const { top, u } = browser(x, w, h, 'mail.example/inbox', 'Inbox');
  x.fillStyle = '#20233c'; x.fillRect(0, top, 190 * u, h - top); txt(x, 22 * u, '#fff', 'Mail', 24 * u, top + 42 * u); rr(x, 12 * u, top + 66 * u, 166 * u, 44 * u, 10 * u, IND); txt(x, 18 * u, '#fff', 'Inbox', 28 * u, top + 95 * u, 'left', 700);
  const cnt = Math.floor(n); rr(x, 118 * u, top + 74 * u, 52 * u, 28 * u, 14 * u, CORAL); txt(x, 16 * u, '#fff', String(cnt), 144 * u, top + 94 * u, 'center');
  ['Sent', 'Drafts', 'Spam'].forEach((s, i) => txt(x, 17 * u, '#9ea2c0', s, 28 * u, top + 150 * u + i * 44 * u, 'left', 600));
  const X0 = 190 * u, rowH = 64 * u; x.save(); x.beginPath(); x.rect(X0, top, w - X0, h - top); x.clip();
  // newest at the top: each new one slides in and pushes the rest down
  const sl = n - cnt; for (let i = 0; i < Math.min(cnt + 1, 11); i++) { const id = cnt - i, isNew = i === 0; if (id < 0) break; const yy = top + (i - 1 + sm(0, 0.35, sl)) * rowH + (isNew ? 0 : 0); if (isNew && sl <= 0) continue;
    const al = isNew ? sm(0, 0.35, sl) : 1; x.globalAlpha = al; rr(x, X0 + 10 * u, yy + 6 * u, w - X0 - 20 * u, rowH - 8 * u, 10 * u, i < 3 ? '#fff6e6' : '#ffffff', '#e0e3ee', 1.5 * u);
    envIcon(x, X0 + 44 * u, yy + 36 * u, 34 * u, i < 3 ? YEL : '#c8cce0'); txt(x, 15 * u, GREY, 'Webmaster team', X0 + 76 * u, yy + 28 * u, 'left', 600);
    const sj = SUBJ[id % SUBJ.length]; txt(x, fit(x, 19 * u, sj, w - X0 - 190 * u, 800), '#1c1e34', sj, X0 + 76 * u, yy + 52 * u, 'left', 800); txt(x, 14 * u, GREY, 'now', w - 34 * u, yy + 28 * u, 'right', 600); }
  x.globalAlpha = 1; x.restore(); }

// ------------------------------------------------------------------ the company's monitors
export function drawAlert(x, w, h, o = {}) { const k = o.k ?? 0, t = o.t ?? 0, sd = o.seed ?? 0, u = Math.min(w, h) / 320;
  x.fillStyle = '#0e1224'; x.fillRect(0, 0, w, h);
  // calm graphs underneath
  x.strokeStyle = '#1f2a48'; x.lineWidth = 1 * u; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, h * i / 8); x.lineTo(w, h * i / 8); x.stroke(); }
  [['#2fd0c0', 0.35], ['#7a8aff', 0.6], ['#ffb03a', 0.8]].forEach(([c, b], j) => { x.strokeStyle = c; x.lineWidth = 2.5 * u; x.beginPath(); for (let i = 0; i <= 50; i++) { const gx = i / 50 * w, gy = h * (b - 0.12 * Math.sin(i * 0.5 + t * (1 + j * 0.4) + sd + j) - 0.05 * hash(i + j * 50 + sd)); i ? x.lineTo(gx, gy) : x.moveTo(gx, gy); } x.stroke(); });
  txt(x, 14 * u, '#8a94c0', 'SITE STATUS', 10 * u, 20 * u, 'left', 700); txt(x, 14 * u, '#4ad07a', 'OK', w - 10 * u, 20 * u, 'right', 800);
  if (k > 0) { const fl = 0.55 + 0.45 * (Math.sin(t * 11) > 0 ? 1 : 0.35), a = sm(0, 0.25, k);
    x.fillStyle = `rgba(200,24,20,${a * (0.35 + 0.25 * fl)})`; x.fillRect(0, 0, w, h);
    x.save(); x.globalAlpha = a; rr(x, w * 0.06, h * 0.22, w * 0.88, h * 0.56, 10 * u, `rgba(${Math.round(190 + 60 * fl)},30,26,1)`, '#ffffff', 3 * u);
    const s1 = fit(x, (o.big ? 44 : 30) * u, 'ALERT', w * 0.7); txt(x, s1, '#fff', 'ALERT', w / 2, h * 0.22 + s1 * 1.2, 'center');
    const l2 = 'OWNER CHANGED'; const s2 = fit(x, 22 * u, l2, w * 0.8); txt(x, s2, '#fff', l2, w / 2, h * 0.5 + s2 * 0.4, 'center');
    const l3 = 'google.com'; const s3 = fit(x, 20 * u, l3, w * 0.7); txt(x, s3, '#ffe0a0', l3, w / 2, h * 0.68, 'center', 700); x.restore(); } }

// ------------------------------------------------------------------ night view for a window
export function drawNightCity(x, w, h, o = {}) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#060a1e'); g.addColorStop(0.55, '#121a40'); g.addColorStop(1, '#2a2a58'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * hash(i + 9)})`; x.fillRect(hash(i) * w, hash(i + 70) * h * 0.4, 2, 2); }
  let bx = -20; let i = 0; while (bx < w) { const bw = 60 + hash(i + 3) * 120, bh = h * (0.25 + 0.5 * hash(i + 11)), by = h - bh; x.fillStyle = ['#161a34', '#1c2040', '#12162c'][i % 3]; x.fillRect(bx, by, bw, bh);
    for (let yy = by + 14; yy < h - 10; yy += 18) for (let xx = bx + 8; xx < bx + bw - 10; xx += 16) if (hash(xx * 0.37 + yy * 1.7 + i) < 0.42) { x.fillStyle = hash(xx + yy) < 0.7 ? '#ffd890' : '#bfe0ff'; x.globalAlpha = 0.55 + 0.45 * hash(xx * 3 + yy); x.fillRect(xx, yy, 8, 10); x.globalAlpha = 1; }
    bx += bw + 6; i++; }
  // the street below: a row of warm street lamps
  x.fillStyle = '#0c0e1c'; x.fillRect(0, h * 0.9, w, h * 0.1); for (let xx = 30; xx < w; xx += 160) { const gg = x.createRadialGradient(xx, h * 0.9, 0, xx, h * 0.9, 70); gg.addColorStop(0, 'rgba(255,200,120,0.6)'); gg.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gg; x.fillRect(xx - 70, h * 0.82, 140, h * 0.18); } }

// ------------------------------------------------------------------ boards
function boardBg(x, w, h, t) { const g = x.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.45, h * 0.7); g.addColorStop(0, '#2a2f74'); g.addColorStop(1, '#0c0f2c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(140,160,255,0.08)'; x.lineWidth = 2; const o = (t * 14) % 60; for (let i = -1; i < w / 60 + 1; i++) { x.beginPath(); x.moveTo(i * 60 + o, 0); x.lineTo(i * 60 + o, h); x.stroke(); } for (let j = -1; j < h / 60 + 1; j++) { x.beginPath(); x.moveTo(0, j * 60 + o); x.lineTo(w, j * 60 + o); x.stroke(); }
  // faint address bars and cursors tucked in the background, drifting slowly (drawn detail so the board is never an empty flat colour)
  const u = w / 1080; x.save(); x.globalAlpha = 0.13; x.fillStyle = '#9fb0ff'; x.strokeStyle = '#9fb0ff'; x.lineWidth = 4 * u;
  for (let i = 0; i < 14; i++) { const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1; const bx = r(1) * w, by = (r(2) * h + t * (8 + 10 * r(3)) * u) % h, bw = (180 + 220 * r(4)) * u, bh = 46 * u;
    x.save(); x.translate(bx, by); x.rotate((r(5) - 0.5) * 0.3); x.beginPath(); x.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2); x.stroke(); x.beginPath(); x.arc(-bw / 2 + bh / 2, 0, 9 * u, 0, 7); x.fill();
    for (let k = 0; k < 3; k++) x.fillRect(-bw / 2 + bh + k * bw * 0.22, -5 * u, bw * 0.18, 10 * u); x.restore(); }
  x.restore(); }
// the company sells website names itself: a shop front (awning, the made-up globe sign) with name tags on its shelves; tags slide in on k
export function drawShopBoard(x, w, h, o = {}) { const t = o.t ?? 0, k = o.k ?? 1, u = w / 1080; boardBg(x, w, h, t);
  outl(x, 74 * u, '#ffffff', 'THE COMPANY', w / 2, 250 * u); outl(x, 74 * u, YEL, 'SELLS NAMES TOO', w / 2, 340 * u);
  // shop front
  const sx = 110 * u, sy = 420 * u, sw = w - 220 * u, sh = 900 * u; rr(x, sx, sy, sw, sh, 24 * u, '#f2ede2', INK, 8 * u);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : TEAL; x.beginPath(); x.moveTo(sx + i * sw / 8, sy); x.lineTo(sx + (i + 1) * sw / 8, sy); x.lineTo(sx + (i + 1) * sw / 8, sy + 110 * u); x.arc(sx + (i + 0.5) * sw / 8, sy + 110 * u, sw / 16, 0, Math.PI); x.closePath(); x.fill(); }
  x.lineWidth = 6 * u; x.strokeStyle = INK; x.strokeRect(sx, sy, sw, 110 * u);
  globe(x, w / 2 - 190 * u, sy + 210 * u, 44 * u, IND); outl(x, 64 * u, IND, 'NameShop', w / 2 + 40 * u, sy + 232 * u, 'center', 0.08);
  // shelves of tags
  for (let r = 0; r < 3; r++) { const yy = sy + 330 * u + r * 190 * u; x.fillStyle = '#b07a44'; x.fillRect(sx + 40 * u, yy + 120 * u, sw - 80 * u, 18 * u);
    for (let c = 0; c < 2; c++) { const i = r * 2 + c, kk = sm(i * 0.1, i * 0.1 + 0.3, k), tx = sx + 80 * u + c * (sw - 160 * u) / 2 + (1 - kk) * (c ? 300 : -300) * u, nm = SALE[(i * 3 + 1) % SALE.length];
      x.save(); x.globalAlpha = kk; x.translate(tx + 190 * u, yy + 60 * u); x.rotate(0.03 * Math.sin(t * 2 + i)); rr(x, -180 * u, -54 * u, 360 * u, 108 * u, 18 * u, '#ffffff', INK, 5 * u); x.beginPath(); x.arc(-150 * u, -26 * u, 10 * u, 0, 7); x.fillStyle = INK; x.fill();
      txt(x, fit(x, 34 * u, nm, 300 * u), INK, nm, 0, 0, 'center'); txt(x, 30 * u, GREEN, '$' + (9 + i * 3), 0, 38 * u, 'center'); x.restore(); } }
  x.globalAlpha = 1; }
// the shop's own list: every famous name TAKEN, then google.com glitches to AVAILABLE
export function drawGlitchBoard(x, w, h, o = {}) { const t = o.t ?? 0, g = o.g ?? 0, fr = o.free ?? 0, u = w / 1080; boardBg(x, w, h, t);
  outl(x, 70 * u, '#ffffff', 'A GLITCH IN', w / 2, 250 * u); outl(x, 70 * u, YEL, 'ITS OWN SHOP', w / 2, 336 * u);
  const rows = ['sleepybear.net', 'moonbakery.com', 'google.com', 'bluefox.io', 'paperboat.org'], X0 = 90 * u, RW = w - 180 * u, scroll = 14 * u * Math.sin(t * 0.9);
  rr(x, X0 - 20 * u, 430 * u, RW + 40 * u, 880 * u, 30 * u, '#eef0f6', INK, 8 * u);
  rows.forEach((nm, i) => { const yy = 470 * u + i * 164 * u + scroll, hero = i === 2; const flick = hero && g > 0 && g < 1 ? (Math.sin(t * 37) + Math.sin(t * 23 + 1) > 0.2) : hero && g >= 1;
    const sc = hero ? 1 + 0.06 * sm(0, 0.3, g) : 1; x.save(); x.translate(w / 2, yy + 64 * u); x.scale(sc, sc); x.translate(-w / 2, -(yy + 64 * u));
    rr(x, X0, yy, RW, 128 * u, 20 * u, hero ? '#ffffff' : '#f7f8fc', hero ? IND : '#d4d8ea', hero ? 7 * u : 3 * u);
    if (hero && g > 0 && g < 1) { for (let b = 0; b < 4; b++) { const by = yy + hash(b + Math.floor(t * 20)) * 110 * u; x.fillStyle = b % 2 ? 'rgba(255,60,200,0.35)' : 'rgba(40,220,255,0.35)'; x.fillRect(X0 + (hash(b * 7 + Math.floor(t * 20)) - 0.5) * 30 * u, by, RW, 10 * u); } }
    txt(x, fit(x, 50 * u, nm, RW * 0.5), '#1c1e34', nm, X0 + 36 * u, yy + 82 * u);
    const av = hero ? flick : false, label = av ? 'AVAILABLE' : 'TAKEN'; rr(x, X0 + RW - 330 * u, yy + 30 * u, 300 * u, 68 * u, 34 * u, av ? GREEN : '#c8342c'); txt(x, fit(x, 36 * u, label, 260 * u), '#fff', label, X0 + RW - 180 * u, yy + 78 * u, 'center');
    if (hero && fr > 0) { const k = sm(0, 0.3, fr); x.save(); x.globalAlpha = k; x.translate(X0 + RW - 180 * u, yy - 10 * u); x.rotate(-0.08); x.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); rr(x, -110 * u, -40 * u, 220 * u, 80 * u, 16 * u, YEL, INK, 5 * u); txt(x, 48 * u, INK, '$12', 0, 17 * u, 'center'); x.restore(); }
    x.restore(); }); }
// the reward cheque: the amount counts up, then each digit turns into a letter (6 G, 0 O, 0 O, 6 G, 1 L, 3 E) under a squint
const GL = { '6': 'G', '0': 'O', '1': 'L', '3': 'E' };
export function drawCheque(x, w, h, o = {}) { const t = o.t ?? 0, amt = o.amt ?? 1, mo = o.morph ?? 0, sq = o.squint ?? 0, u = w / 1080; boardBg(x, w, h, t);
  outl(x, 72 * u, '#ffffff', 'THE REWARD', w / 2, 300 * u);
  x.save(); x.translate(w / 2, 900 * u); x.rotate(-0.04 + 0.01 * Math.sin(t * 1.3)); chequeFace(x, 940 * u, 480 * u, u, o, true);
  x.filter = 'none'; x.restore();
  if (sq > 0) { const k = sm(0, 0.3, sq) * (1 - sm(0.6, 1, mo)); x.save(); x.globalAlpha = k; x.translate(w / 2, 1236 * u); x.scale(0.84, 0.84); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(0, 0, 80 * u, 0, 7); x.fill(); x.lineWidth = 7 * u; x.strokeStyle = INK; x.stroke();
    x.lineWidth = 9 * u; x.lineCap = 'round'; for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * 46 * u, -14 * u); x.lineTo(sd * 18 * u, -4 * u); x.stroke(); } x.beginPath(); x.arc(0, 30 * u, 20 * u, 0.2, Math.PI - 0.2); x.stroke(); x.restore(); outl(x, 48 * u, '#ffffff', 'SQUINT...', w / 2, 1346 * u); }
  if (mo > 0.6) { const k = sm(0.6, 1, mo); x.save(); x.globalAlpha = k; outl(x, 64 * u, YEL, '= GOOGLE', w / 2, 1400 * u); x.restore(); } }
export function drawCharity(x, w, h, o = {}) { const d = o.dbl ?? 0, t = o.t ?? 0; x.fillStyle = '#e8402a'; x.fillRect(0, 0, w, h); x.lineWidth = w * 0.03; x.strokeStyle = INK; x.strokeRect(w * 0.03, h * 0.04, w * 0.94, h * 0.92);
  const hx = w / 2, hy = h * 0.3, s = h * 0.16 * (1 + 0.05 * Math.sin(t * 6)); x.save(); x.translate(hx, hy); x.beginPath(); x.moveTo(0, s * 0.9); x.bezierCurveTo(-s * 1.6, -s * 0.1, -s * 0.7, -s * 1.2, 0, -s * 0.4); x.bezierCurveTo(s * 0.7, -s * 1.2, s * 1.6, -s * 0.1, 0, s * 0.9); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = s * 0.12; x.strokeStyle = INK; x.stroke(); x.restore();
  const s1 = fit(x, h * 0.2, 'CHARITY', w * 0.84); outl(x, s1, '#ffffff', 'CHARITY', w / 2, h * 0.66, 'center', 0.12);
  const amt = d < 0.5 ? '$6,006.13' : '$12,012.26'; const s2 = fit(x, h * 0.15, amt, w * 0.84); const pop = 1 + 0.2 * Math.sin(Math.PI * cl((d - 0.5) / 0.3)) * (d > 0.5 && d < 0.8 ? 1 : 0); x.save(); x.translate(w / 2, h * 0.86); x.scale(pop, pop); outl(x, s2, d < 0.5 ? '#ffffff' : YEL, amt, 0, 0, 'center', 0.12); x.restore(); }
export function drawCard(x, w, h, word, bg = GREEN) { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.lineWidth = w * 0.035; x.strokeStyle = INK; x.strokeRect(w * 0.04, h * 0.06, w * 0.92, h * 0.88);
  const parts = word.split(' '), n = parts.length; let s = h * 0.34; for (const p of parts) s = Math.min(s, fit(x, h * 0.34, p, w * 0.8)); parts.forEach((p, i) => outl(x, s, '#ffffff', p, w / 2, h * (0.5 + (i - (n - 1) / 2) * 0.38) + s * 0.36, 'center', 0.13)); }
// the cheque itself, centred on the origin (cw x ch, u = size unit): used by the board and by the paper cheque in his hands
function chequeFace(x, cw, ch, u, o = {}, shadow = false) { const amt = o.amt ?? 1, mo = o.morph ?? 0, sq = o.squint ?? 0;
  if (shadow) rr(x, -cw / 2 + 10 * u, -ch / 2 + 16 * u, cw, ch, 24 * u, 'rgba(0,0,0,0.35)'); rr(x, -cw / 2, -ch / 2, cw, ch, 24 * u, '#f6f0da', INK, 8 * u);
  x.strokeStyle = 'rgba(23,163,154,0.35)'; x.lineWidth = 3 * u; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(-cw / 2 + 20 * u, -ch / 2 + 40 * u + i * 48 * u); x.bezierCurveTo(-cw / 4, -ch / 2 + 20 * u + i * 48 * u, cw / 4, -ch / 2 + 60 * u + i * 48 * u, cw / 2 - 20 * u, -ch / 2 + 40 * u + i * 48 * u); x.stroke(); }
  txt(x, 30 * u, '#4a4a5a', 'PAY TO THE FINDER', -cw / 2 + 40 * u, -ch / 2 + 70 * u, 'left', 700); txt(x, 26 * u, '#4a4a5a', 'REWARD', cw / 2 - 40 * u, -ch / 2 + 70 * u, 'right', 700);
  x.fillStyle = '#4a4a5a'; x.fillRect(-cw / 2 + 40 * u, ch / 2 - 90 * u, 360 * u, 4 * u); txt(x, 22 * u, '#6a6a7a', 'signed: the company', -cw / 2 + 40 * u, ch / 2 - 56 * u, 'left', 600);
  const full = 6006.13, v = full * sm(0, 1, amt), s = '$' + Math.floor(v).toLocaleString('en-US') + '.' + String(Math.round((v % 1) * 100)).padStart(2, '0');
  const show = amt >= 1 ? '$6,006.13' : s; const chars = show.split(''); font(x, 150 * u, '#000');
  const goneOf = (c) => GL[c] ? 0 : sm(0.1, 0.5, mo), widths = chars.map(c => x.measureText(GL[c] && mo > 0.3 ? GL[c] : c).width * (1 - goneOf(c))), TW = widths.reduce((a, b) => a + b, 0); let cx = -TW / 2;
  const blur = sq * (1 - sm(0.2, 0.7, mo)); if (blur > 0.01) x.filter = `blur(${(8 * blur * u).toFixed(1)}px)`;
  chars.forEach((c, i) => { const L = GL[c], k = L ? sm(i * 0.08, i * 0.08 + 0.4, mo) : 0, gone = goneOf(c), wc = widths[i];
    x.save(); x.translate(cx + wc / 2, 70 * u); x.globalAlpha = 1 - gone; if (k < 1) { x.save(); x.scale(1, 1 - k); txt(x, 150 * u, INK, c, 0, 52 * u, 'center'); x.restore(); }
    if (L && k > 0) { x.globalAlpha = 1; x.save(); x.scale(1, k); txt(x, 150 * u, '#d8261c', L, 0, 52 * u, 'center'); x.restore(); } x.restore(); cx += wc; });
  x.filter = 'none'; }
// the paper cheque in his hands: the same face filling the canvas (canvas about 2:1). o as drawCheque
export function drawChequePaper(x, w, h, o = {}) { const u = w / 940; x.fillStyle = '#f6f0da'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.scale(1, h / (480 * u)); chequeFace(x, 940 * u, 480 * u, u, o); x.restore(); }
// the company's own shop, on the engineer's big monitor: its list of names for sale. google.com flickers TAKEN -> AVAILABLE on g, then a $12 tag on free
//   o { t, scroll (px wobble), g 0..1 (glitch), free 0..1 }
export function drawAdminScreen(x, w, h, o = {}) { const t = o.t ?? 0, g = o.g ?? 0, fr = o.free ?? 0; const { top, u } = browser(x, w, h, 'nameshop.example/admin/names-for-sale', 'NameShop admin');
  rr(x, 0, top, w, 70 * u, 0, INDD); globe(x, 40 * u, top + 35 * u, 16 * u, '#8ad8d0'); txt(x, 30 * u, '#ffffff', 'NameShop', 66 * u, top + 46 * u, 'left', 800); txt(x, 22 * u, '#c8ccf0', 'Names for sale', w - 30 * u, top + 44 * u, 'right', 700);
  const rows = [['sleepybear.net', 9], ['moonbakery.com', 12], ['google.com', 0], ['bluefox.io', 11], ['paperboat.org', 14]], X0 = 24 * u, RW = w - 48 * u, RH = (h - top - 90 * u) / rows.length, y0 = top + 80 * u + (o.scroll ?? 0) * u;
  rows.forEach(([nm, pr], i) => { const yy = y0 + i * RH, hero = nm === 'google.com'; const flick = hero && g > 0 && g < 1 ? (Math.sin(t * 37) + Math.sin(t * 23 + 1) > 0.2) : hero && g >= 1;
    rr(x, X0, yy + 4 * u, RW, RH - 10 * u, 14 * u, hero ? '#ffffff' : (i % 2 ? '#ffffff' : '#f4f5fa'), hero ? IND : '#d4d8ea', hero ? 5 * u : 2 * u);
    if (hero && g > 0 && g < 1) { for (let b = 0; b < 4; b++) { const by = yy + hash(b + Math.floor(t * 20)) * (RH - 14 * u); x.fillStyle = b % 2 ? 'rgba(255,60,200,0.35)' : 'rgba(40,220,255,0.35)'; x.fillRect(X0 + (hash(b * 7 + Math.floor(t * 20)) - 0.5) * 24 * u, by, RW, 8 * u); } }
    const ty = yy + RH / 2 + 14 * u; txt(x, fit(x, 40 * u, nm, RW * 0.3), '#1c1e34', nm, X0 + 20 * u, ty); const PX = X0 + RW * 0.36;
    const av = hero ? flick : true, lab = hero ? (av ? 'AVAILABLE' : 'TAKEN') : 'FOR SALE', col = hero ? (av ? GREEN : '#c8342c') : '#d4f2de';
    rr(x, PX, yy + RH / 2 - 28 * u, 230 * u, 52 * u, 26 * u, col); txt(x, fit(x, 28 * u, lab, 206 * u), hero ? '#fff' : '#1f8a48', lab, PX + 115 * u, yy + RH / 2 + 10 * u, 'center');
    if (!hero) txt(x, 30 * u, '#24263e', '$' + pr, PX + 250 * u, ty, 'left', 800);
    if (hero && fr > 0) { const k = sm(0, 0.3, fr); x.save(); x.globalAlpha = k; x.translate(PX + 300 * u, yy + RH / 2); x.rotate(-0.1); x.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); rr(x, -54 * u, -30 * u, 108 * u, 60 * u, 12 * u, YEL, INK, 4 * u); txt(x, 34 * u, INK, '$12', 0, 12 * u, 'center'); x.restore(); } }); }
export function drawEnvelope(x, w, h, o = {}) { x.fillStyle = '#f6f1e4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8bca0'; x.lineWidth = w * 0.02; x.strokeRect(w * 0.01, h * 0.01, w * 0.98, h * 0.98);
  x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, h * 0.5); x.lineTo(w, 0); x.stroke(); rr(x, w * 0.78, h * 0.1, w * 0.16, h * 0.26, 2, '#d8402a'); x.fillStyle = '#3a3a4a'; x.fillRect(w * 0.3, h * 0.6, w * 0.42, h * 0.05); x.fillRect(w * 0.3, h * 0.72, w * 0.32, h * 0.05);
  txt(x, h * 0.16, '#24264a', 'google.com', w * 0.3, h * 0.55, 'left', 700); }

// ------------------------------------------------------------------ 3D props
// a modern laptop: base W x D on y 0 (front edge toward +z), lid hinged at the back edge, screen toward +z (the user) when open
export function laptop(T, o = {}) { const g = new T.Group(); g.name = 'laptop'; const W = o.w ?? 0.34, D = o.d ?? 0.235, th = 0.016, body = C(T, o.col || '#8a90a0', { metalness: 0.45, roughness: 0.42 }), dark = C(T, '#1a1c24', { roughness: 0.5 });
  const base = new T.Mesh(new T.BoxGeometry(W, th, D), body); base.position.y = th / 2; g.add(base);
  const kb = screenCanvas(T, 512, 352, true); kb.x.fillStyle = '#2a2c36'; kb.x.fillRect(0, 0, 512, 352); kb.x.fillStyle = '#121318';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) { kb.x.beginPath(); kb.x.roundRect(22 + c * 36.5, 18 + r * 36, 31, 30, 4); kb.x.fill(); } kb.x.beginPath(); kb.x.roundRect(110, 200, 290, 24, 4); kb.x.fill();
  kb.x.fillStyle = '#3a3d4a'; kb.x.beginPath(); kb.x.roundRect(170, 244, 172, 96, 8); kb.x.fill(); kb.t.needsUpdate = true;
  const deck = new T.Mesh(new T.PlaneGeometry(W * 0.94, D * 0.9), new T.MeshStandardMaterial({ map: kb.t, roughness: 0.6 })); deck.rotation.x = -Math.PI / 2; deck.position.set(0, th + 0.0008, 0); g.add(deck);
  const lid = new T.Group(); lid.position.set(0, th, -D / 2); g.add(lid);
  const shell = new T.Mesh(new T.BoxGeometry(W, D * 0.98, 0.008), body); shell.position.set(0, D * 0.49, -0.004); lid.add(shell);
  const bez = new T.Mesh(new T.PlaneGeometry(W * 0.98, D * 0.96), dark); bez.position.set(0, D * 0.49, 0.0005); lid.add(bez);
  const scr = screenCanvas(T, o.px ?? 1024, Math.round((o.px ?? 1024) * 0.625), true); const sm_ = new T.MeshBasicMaterial({ map: scr.t, toneMapped: false, color: new T.Color(1, 1, 1).multiplyScalar(o.k ?? 1.0) });
  const SW = W * 0.92, SH = SW * 0.625; const sp = new T.Mesh(new T.PlaneGeometry(SW, SH), sm_); sp.position.set(0, D * 0.5, 0.0012); sp.userData.noInk = true; lid.add(sp);
  const setOpen = (a) => { lid.rotation.x = -(a ?? 1.9) + Math.PI / 2; }; setOpen(o.open ?? 1.92);
  let last = null; g.userData = { lid, scr, screen: sp, mat: sm_, W, D, SH, setOpen, draw(key, fn) { if (key === last) return; last = key; fn(scr.x, scr.c.width, scr.c.height); scr.t.needsUpdate = true; } };
  quiet(g); sp.castShadow = false; return g; }
// an old staff lanyard on a wall hook: blank badge, no logo
export function lanyard(T) { const g = new T.Group(); g.name = 'lanyard'; const hook = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.05, 10), C(T, '#c8ccd4', { metalness: 0.6, roughness: 0.3 })); hook.rotation.x = Math.PI / 2; hook.position.z = 0.025; g.add(hook);
  const strap = C(T, '#e84a3a'); for (const s of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(0.018, 0.3, 0.003), strap); m.position.set(s * 0.05, -0.14, 0.045); m.rotation.z = -s * 0.32; g.add(m); }
  const badge = screenCanvas(T, 160, 220, true); const bx = badge.x; bx.fillStyle = '#ffffff'; bx.fillRect(0, 0, 160, 220); bx.fillStyle = '#e84a3a'; bx.fillRect(0, 0, 160, 44); bx.fillStyle = '#9fd0ff'; bx.fillRect(40, 60, 80, 80); bx.fillStyle = '#5a3a22'; bx.beginPath(); bx.arc(80, 92, 24, Math.PI, 0); bx.fill(); bx.fillStyle = '#f0d0b0'; bx.beginPath(); bx.arc(80, 104, 20, 0, 7); bx.fill();
  bx.fillStyle = '#3a3a4a'; bx.fillRect(30, 160, 100, 12); bx.fillRect(44, 182, 72, 10); badge.t.needsUpdate = true;
  const card = new T.Mesh(new T.BoxGeometry(0.065, 0.09, 0.003), [C(T, '#eee'), C(T, '#eee'), C(T, '#eee'), C(T, '#eee'), new T.MeshStandardMaterial({ map: badge.t, roughness: 0.6 }), C(T, '#ddd')]); card.position.set(0, -0.32, 0.048); g.add(card);
  g.userData.swing = (t, k = 1) => { g.rotation.z = 0.03 * k * Math.sin(t * 2.2); }; return quiet(g); }
export function plate(T) { const p = new T.Mesh(new T.CylinderGeometry(0.11, 0.085, 0.014, 28), C(T, '#f2f2ee', { roughness: 0.4 })); p.position.y = 0.007; const g = new T.Group(); g.add(p); return quiet(g); }
// a cut sandwich (one half), crust down on y 0 when lying; userData.half is the piece he lifts
export function sandwich(T) { const g = new T.Group(); g.name = 'sandwich'; const tri = (th, col, y, s = 1) => { const sh = new T.Shape(); sh.moveTo(-0.06 * s, -0.05 * s); sh.lineTo(0.06 * s, -0.05 * s); sh.lineTo(-0.06 * s, 0.07 * s); sh.closePath();
    const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2 }), C(T, col, { roughness: 0.85 })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
  g.add(tri(0.012, '#e8c07a', 0), tri(0.005, '#5ab03a', 0.015, 1.06), tri(0.005, '#e8402a', 0.021, 0.98), tri(0.004, '#ffd23a', 0.027, 1.04), tri(0.012, '#e8c07a', 0.032));
  g.children.forEach(m => m.position.z += 0.0); return quiet(g); }
export function mug(T, col = '#2f6fff') { const g = new T.Group(); g.name = 'mug'; const m = C(T, col, { roughness: 0.4 }); const b = new T.Mesh(new T.CylinderGeometry(0.042, 0.038, 0.1, 22, 1, true), m); b.position.y = 0.05; g.add(b);
  const bot = new T.Mesh(new T.CircleGeometry(0.038, 22), m); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.002; g.add(bot);
  const cof = new T.Mesh(new T.CircleGeometry(0.039, 22), C(T, '#4a2a16', { roughness: 0.2 })); cof.rotation.x = -Math.PI / 2; cof.position.y = 0.085; g.add(cof); g.userData.coffee = cof;
  const h = new T.Mesh(new T.TorusGeometry(0.026, 0.008, 8, 16), m); h.position.set(0.048, 0.05, 0); g.add(h); m.side = T.DoubleSide; return quiet(g); }
// spilt coffee: drops thrown up and out from the landing point, then a puddle that spreads. set(t, T0, at (Vector3 world), dir (Vector3)) ; pure function of t
export function splash(T) { const g = new T.Group(); g.name = 'splash'; const N = 26, mat = C(T, '#5a321a', { roughness: 0.15 }), geo = new T.SphereGeometry(1, 8, 6);
  const drops = new T.InstancedMesh(geo, mat, N); drops.castShadow = true; g.add(drops); const pud = new T.Mesh(new T.CircleGeometry(1, 28), C(T, '#4a2810', { roughness: 0.1, metalness: 0.1 })); pud.rotation.x = -Math.PI / 2; g.add(pud);
  const O = new T.Object3D(); g.userData.set = (t, T0, at, dir, floorY = 0) => { const u = t - T0; g.visible = u >= 0; if (u < 0) return; const d = dir.clone().setY(0).normalize(), sd = new T.Vector3(-d.z, 0, d.x);
    pud.position.set(at.x + d.x * 0.08, floorY + 0.002, at.z + d.z * 0.08); const r = 0.05 + 0.2 * (1 - Math.exp(-u / 0.35)); pud.scale.set(r * 1.3, r, 1); pud.rotation.z = Math.atan2(d.x, d.z);
    let n = 0; for (let i = 0; i < N; i++) { const a = (hash(i) - 0.5) * 2.2, sp = 0.9 + 1.6 * hash(i + 9), vy = 1.2 + 1.8 * hash(i + 21), tt = u, y = at.y + vy * tt - 4.9 * tt * tt; if (y < floorY) continue;
      const hz = sp * Math.cos(a), hx = sp * Math.sin(a); O.position.set(at.x + (d.x * hz + sd.x * hx) * tt, y, at.z + (d.z * hz + sd.z * hx) * tt); const s = 0.006 + 0.01 * hash(i + 40); O.scale.set(s, s * (1 + 0.8 * Math.min(1, tt * 3)), s); O.updateMatrix(); drops.setMatrixAt(n++, O.matrix); }
    drops.count = n; drops.instanceMatrix.needsUpdate = true; };
  g.traverse(q => { q.userData.noCheck = q.userData.noFit = true; }); return g; }
// the front door leaf (0.9 x 2.05), hinge at its local x 0, closing across +x; brass letterbox with a flap; open(a) swings it (radians, + = into the room), flap(k)
export function doorLeaf(T, o = {}) { const g = new T.Group(); g.name = 'door'; const W = o.w ?? 0.9, H = o.h ?? 2.05, th = 0.045, m = C(T, o.col || '#e8772a', { roughness: 0.55 }), brass = C(T, '#d9a63c', { metalness: 0.7, roughness: 0.3 });
  const leaf = new T.Group(); g.add(leaf); const slab = new T.Mesh(new T.BoxGeometry(W, H, th), m); slab.position.set(W / 2, H / 2, 0); leaf.add(slab);
  for (const [py, ph] of [[0.5, 0.6], [1.45, 0.75]]) for (const sd of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(W * 0.34, ph, 0.012), C(T, o.col2 || '#f08a3a', { roughness: 0.55 })); p.position.set(W / 2 + sd * W * 0.2, py, sd > 0 ? th / 2 + 0.004 : th / 2 + 0.004); leaf.add(p);
    const p2 = p.clone(); p2.position.z = -th / 2 - 0.004; leaf.add(p2); }
  const fz = o.face ?? 1;   // which face carries the letterbox (+1: local +z, -1: local -z)
  const plateM = new T.Mesh(new T.BoxGeometry(0.3, 0.075, 0.012), brass); plateM.position.set(W / 2, 1.02, fz * (th / 2 + 0.006)); leaf.add(plateM);
  const slot = new T.Mesh(new T.BoxGeometry(0.24, 0.03, 0.014), C(T, '#1a1410')); slot.position.set(W / 2, 1.02, fz * (th / 2 + 0.008)); leaf.add(slot);
  const flapG = new T.Group(); flapG.position.set(W / 2, 1.035, fz * (th / 2 + 0.014)); leaf.add(flapG); const flap = new T.Mesh(new T.BoxGeometry(0.25, 0.034, 0.006), brass); flap.position.y = -0.017; flapG.add(flap);
  const knob = new T.Mesh(new T.SphereGeometry(0.032, 14, 10), brass); knob.position.set(W - 0.08, 1.0, th / 2 + 0.04); leaf.add(knob); const knob2 = knob.clone(); knob2.position.z = -th / 2 - 0.04; leaf.add(knob2);
  g.userData = { leaf, W, H, open(a) { leaf.rotation.y = a; }, flap(k) { flapG.rotation.x = 1.3 * fz * cl(k); }, slotWorld(v) { return flapG.localToWorld(v.set(0, -0.017, 0)); } };
  return quiet(g); }
// a postman's satchel: body + flap + strap, letters poking out of the top
export function mailbag(T) { const g = new T.Group(); g.name = 'mailbag'; const m = C(T, '#8a3a2a', { roughness: 0.8 }), d = C(T, '#5a2418'), W = 0.36, H = 0.3, D = 0.12;
  const body = new T.Mesh(new T.BoxGeometry(W, H, D), m); body.position.y = -H / 2; g.add(body); const fl = new T.Mesh(new T.BoxGeometry(W * 1.02, H * 0.42, D * 1.08), d); fl.position.set(0, -H * 0.2, 0.004); g.add(fl);
  const env = C(T, '#f6f1e4'); for (let i = 0; i < 7; i++) { const e = new T.Mesh(new T.BoxGeometry(0.15, 0.1, 0.004), env); e.position.set(-0.13 + i * 0.043, 0.03 + 0.02 * hash(i), -0.02 + 0.008 * i); e.rotation.z = (hash(i + 4) - 0.5) * 0.5; g.add(e); }
  const tag = screenCanvas(T, 256, 96, true); tag.x.fillStyle = '#f4e2a0'; tag.x.fillRect(0, 0, 256, 96); txt(tag.x, 46, INK, 'POST', 128, 64, 'center'); tag.t.needsUpdate = true;
  const tg = new T.Mesh(new T.PlaneGeometry(0.2, 0.075), new T.MeshStandardMaterial({ map: tag.t })); tg.position.set(0, -H * 0.62, D / 2 + 0.002); g.add(tg); return quiet(g); }
// envelopes: n instanced quads; set(list) with list = [{ p: Vector3, r: [x, y, z], s }] (the page works out where each one is)
export function letters(T, n = 60) { const tex = screenCanvas(T, 256, 160, true); drawEnvelope(tex.x, 256, 160); tex.t.needsUpdate = true;
  const im = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.1, 0.003), [C(T, '#eee6d4'), C(T, '#eee6d4'), C(T, '#eee6d4'), C(T, '#eee6d4'), new T.MeshStandardMaterial({ map: tex.t, roughness: 0.8 }), C(T, '#e8e0cc')], n);
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.userData.noCheck = im.userData.noFit = true; const O = new T.Object3D();
  im.userData.set = (list) => { let k = 0; for (const e of list) { if (k >= n) break; O.position.copy(e.p); O.rotation.set(...e.r); O.scale.setScalar(e.s ?? 1); O.updateMatrix(); im.setMatrixAt(k++, O.matrix); } im.count = k; im.instanceMatrix.needsUpdate = true; im.visible = k > 0; };
  return im; }
export function charityBox(T) { const g = new T.Group(); g.name = 'charitybox'; const W = 0.5, H = 0.6, D = 0.38; const front = screenCanvas(T, 512, 614, true); drawCharity(front.x, 512, 614, {}); front.t.needsUpdate = true;
  const fm = new T.MeshStandardMaterial({ map: front.t, roughness: 0.7, emissive: '#ffffff', emissiveMap: front.t, emissiveIntensity: 0.12 }), side = C(T, '#d8362a');
  const box = new T.Mesh(new T.BoxGeometry(W, H, D), [side, side, C(T, '#c82e22'), side, fm, side]); box.position.y = H / 2; g.add(box);
  const slot = new T.Mesh(new T.BoxGeometry(0.34, 0.006, 0.05), C(T, '#1a1012')); slot.position.y = H + 0.002; g.add(slot);
  let last = null; g.userData = { H, draw(key, o) { if (key === last) return; last = key; drawCharity(front.x, 512, 614, o); front.t.needsUpdate = true; }, slot: V3 => V3.set(0, H, 0) }; return quiet(g); }
// the hood of a hoodie, lying rolled round the back of the neck (attach to c.body at the neck, as jam2020's scarf)
export function hood(T, col = '#2a6ab0') { const g = new T.Group(); g.name = 'hood'; const m = C(T, col, { roughness: 0.9 });
  const cord = C(T, '#f4f2ec'); for (const s of [-1, 1]) { const c = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.2, 6), cord); c.position.set(s * 0.06, -0.1, 0.17); g.add(c); const tip = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.025, 6), C(T, '#c8ccd4')); tip.position.set(s * 0.06, -0.21, 0.17); g.add(tip); }
  g.traverse(q => { q.userData.noCheck = true; q.castShadow = true; }); return g; }
// paint a hoodie onto a sticky figure's torso texture: kangaroo pocket, ribbed cuffs/hem band, a zip-less front seam; then add the hood roll
export function hoodie(T, c, o = {}) { let done = false; c.body.traverse(q => { if (done || !q.isMesh || !q.material || !q.material.map || !q.material.map.image || q.material.map.image.width !== 512) return; const cv = q.material.map.image; if (!cv.getContext) return; const x = cv.getContext('2d'), S = 512, cx = S / 2;
    x.fillStyle = 'rgba(0,0,0,0.16)'; x.beginPath(); x.moveTo(cx - 120, 300); x.lineTo(cx + 120, 300); x.lineTo(cx + 150, 430); x.lineTo(cx - 150, 430); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(20,16,30,0.5)'; x.lineWidth = 5; x.stroke(); x.beginPath(); x.moveTo(cx - 120, 300); x.quadraticCurveTo(cx - 150, 360, cx - 150, 430); x.moveTo(cx + 120, 300); x.quadraticCurveTo(cx + 150, 360, cx + 150, 430); x.stroke();
    x.fillStyle = 'rgba(0,0,0,0.14)'; x.fillRect(0, S - 56, S, 56); x.strokeStyle = 'rgba(0,0,0,0.18)'; x.lineWidth = 3; for (let u = 0; u < S; u += 12) { x.beginPath(); x.moveTo(u, S - 56); x.lineTo(u, S); x.stroke(); }
    if (o.print) { x.fillStyle = o.print; x.fillRect(cx - 70, 150, 140, 14); x.fillRect(cx - 50, 176, 100, 10); }
    q.material.map.needsUpdate = true; done = true; });
  const h = hood(T, o.col || '#2a6ab0'); c.body.add(h); h.position.set(0, o.y ?? 1.31, -0.02); return h; }
