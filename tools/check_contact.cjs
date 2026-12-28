// Contact check for 3D pages: how legs and arms meet the things around them, and whether what is put into something stays inside it.
// george, 28 Dec 2026: "you often miss how legs interact with objects - like bedsheets, chairs or walls ... sometimes objects placed
// into things then stick out of that container which looks bad". check_overlap.cjs only knows heads and bodies as balls against boxes, and
// skips a seated person's seat (often the whole room) and everything marked noCheck. This one tests real triangles and skips neither.
//   LEG       a leg goes more than 5 cm into or through a seat, sheet, wall, floor... and the camera sees it          -> FAIL
//   DECLARED  an item listed in window.QA.inside pokes through the wall, bottom or lid of its container               -> FAIL
//   ARM       the same as LEG for arms (9 cm); a hug or a carried crate can be fine                                   -> look
//   CONTENTS  the same as DECLARED for things the check worked out for itself are inside something                    -> look
//
// The page needs window.QA { scene, camera, actors } (tools/check_overlap.cjs header), window.renderFrame, window.DURATION. Optional:
//   QA.inside: () => [{ item: cashGroup, container: bagGroup }]   everything the story puts into something: ALWAYS list these
//   QA.wade: [waterMesh] or mesh.userData.wade = true             water, deep snow, long grass: legs may go in (meshes named *water*, *snow*,
//                                                                 *splash*, *puddle* are known)
//   actor.touch: [prop]                                           a prop this person's own limbs go through on purpose (a sleeve, a splint)
// Sitting: place(..., 'sit', ..., { seat: height, edge: hips to the front of the seat }). In bed: { tuck: true } hides legs that are under a sheet.
//
// Usage: node tools/check_contact.cjs PAGE.html [--json out.json] [--from s] [--to s]
// Exit 0 = nothing that fails (may list things to look at), 1 = faults, 2 = page has no window.QA. Fixtures: tools/tests/contact_test.cjs
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const REPO = path.resolve(__dirname, '..'), a = process.argv.slice(2), opt = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d), page = path.resolve(a[0]), STEP = 0.2, WORKERS = 3;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const p = path.join(REPO, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0);

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`http://localhost:${server.address().port}/${path.relative(REPO, page).split(path.sep).join('/')}`); await p.waitForFunction('window.READY', null, { timeout: 300000, polling: 200 }); await p.addScriptTag({ path: path.join(__dirname, 'contact_probe.js') }); return p; };
  const end = async (code) => { await b.close(); server.close(); process.exit(code); };
  const p0 = await open(), info = await p0.evaluate(() => ({ qa: !!window.QA, dur: window.DURATION, shots: window.SHOTS || [] }));
  if (!info.qa) { console.log('page has no window.QA (see tools/check_overlap.cjs header)'); return end(2); }
  const from = +opt('--from', 0), to = Math.min(+opt('--to', info.dur), info.dur), shotOf = (t) => info.shots.filter((s) => s <= t + 1e-6).length;
  const legT = [], boxT = new Set(); for (let t = from + 0.05; t < to; t += STEP) legT.push(+t.toFixed(3));
  const cuts = [...new Set([from, ...info.shots.filter((s) => s > from && s < to), to])].sort((x, y) => x - y);
  for (let i = 0; i + 1 < cuts.length; i++) { const s = cuts[i], d = cuts[i + 1] - s, n = Math.max(2, Math.ceil(d / 1.5)); for (let k = 0; k <= n; k++) boxT.add(+(s + 0.05 + Math.max(0, d - 0.1) * k / n).toFixed(3)); }
  const jobs = [...legT.map((t) => ['legs', t]), ...[...boxT].map((t) => ['contents', t])].sort((x, y) => x[1] - y[1]), got = [], N = 12, chunks = []; for (let i = 0; i < jobs.length; i += N) chunks.push(jobs.slice(i, i + N));
  // neighbouring times go to one page; each worker takes the next chunk when it is free
  const work = async (p) => { for (let c; (c = chunks.shift());) got.push(...await p.evaluate((J) => J.map(([m, t]) => ({ m, t, ...window.contactProbe[m](t) })), c)); };
  await Promise.all([work(p0), ...Array.from({ length: WORKERS - 1 }, async () => work(await open()))]);
  got.sort((x, y) => x.t - y.t); const G = new Map(), views = {};
  for (const r of got) { const si = shotOf(r.t);
    for (const v of r.view || []) { const sz = (v.y1 - v.y0) * (v.near ? 2 : 1), o = views[si]; if (!o || sz > o.sz) views[si] = { ...v, t: r.t, sz }; }
    for (const h of r.hits) { const k = [r.m, si, h.who || '', h.kind || '', h.key].join('|'), d = h.depth ?? h.out; let g = G.get(k); if (!g) G.set(k, (g = { mode: r.m, t0: r.t, n: 0, d: 0 })); g.n++; g.t1 = r.t; if (d > g.d) Object.assign(g, { d, h, t: r.t }); } }
  const faults = []; for (const g of G.values()) { const h = g.h, level = g.mode === 'legs' ? (h.kind === 'leg' && (g.n > 1 || g.d > 0.12) ? 'FAIL' : 'LOOK') : (h.declared ? 'FAIL' : 'LOOK');
    const text = g.mode === 'legs' ? `${h.who}'s ${h.kind} goes through ${h.what}, ${Math.round(g.d * 100)} cm in` : `${h.item} sticks out through ${h.box} by ${Math.round(g.d * 100)} cm`;
    faults.push({ level, t0: g.t0, t1: g.t1, t: g.t, x: h.s[0], y: h.s[1], text }); }
  // one line per person, shot and kind of thing: the deepest first
  faults.sort((x, y) => (x.level === y.level ? x.t0 - y.t0 : x.level === 'FAIL' ? -1 : 1));
  for (const f of faults) console.log(`${f.level} ${f.t0.toFixed(1).padStart(6)}-${f.t1.toFixed(1).padStart(6)}  ${f.text}`);
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ faults, views: Object.values(views).map(({ sz, ...v }) => v) }, null, 1));
  const bad = faults.filter((f) => f.level === 'FAIL').length; for (const e of new Set(errs)) console.log('page error:', e);
  console.log(`${bad} contact fault(s), ${faults.length - bad} to look at`); await end(bad ? 1 : 0);
})().catch((e) => { console.log('contact check crashed:', e.message.split('\n')[0]); process.exit(3); });
