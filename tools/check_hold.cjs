// Holding and floating check for 3D pages. george, 1 Jan 2027: "characters not holding things properly, things floating".
// Every 0.1 s it takes each small loose thing (under 1.3 m) the camera can see and asks what keeps it there:
//   a hand     a stick figure's hand ball within 3 cm of it, or a 3D person's thumb AND a finger on it
//   the set    it touches something else within 2 cm (a table, a wall, a pile), or someone's body (a hat, a lap)
//   flight     it moves faster than a hover (0.6 m/s) through the air and not along with a hand
// Anything else for 0.3 s or more floats -> FAIL. "near NAME's hand" means the hand should be holding it and is not.
// A piece of the set that hangs there without ever moving, with no hand near it (a flag a little off its string), is only listed: LOOK.
// So is a thing that slides along a table while the nearest hand is beside it and not on it.
// The page needs window.QA { scene, camera, actors } like check_contact.cjs. Optional: QA.flying: () => [obj] for what really hovers in the story (a balloon,
// a kite, smoke), obj.userData.graphic = true for a label, arrow or diagram, obj.userData.propRoot = true on a group that is one prop.
// Blender Shorts have their own: prototypes/real-person-test/hold.py.
// Usage: node tools/check_hold.cjs PAGE.html [--json out.json] [--from s] [--to s]     Exit 0 clean, 1 faults, 2 no window.QA, 3 crashed. Test: tools/tests/hold_test.cjs
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const REPO = path.resolve(__dirname, '..'), a = process.argv.slice(2), opt = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d), page = path.resolve(a[0]), STEP = 0.1, HOVER = 0.6, LONG = 3, WORKERS = 3;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const p = path.join(REPO, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0);
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(`http://localhost:${server.address().port}/${path.relative(REPO, page).split(path.sep).join('/')}`);
    await p.waitForFunction('window.READY', null, { timeout: 300000, polling: 200 }); for (const f of ['contact_probe.js', 'hold_probe.js']) await p.addScriptTag({ path: path.join(__dirname, f) }); return p; };
  const end = async (code) => { await b.close(); server.close(); process.exit(code); };
  const p0 = await open(), info = await p0.evaluate(() => ({ qa: !!window.QA, dur: window.DURATION, shots: window.SHOTS || [] })); if (!info.qa) { console.log('page has no window.QA (see tools/check_overlap.cjs header)'); return end(2); }
  const from = +opt('--from', 0), to = Math.min(+opt('--to', info.dur), info.dur), shotOf = (t) => info.shots.filter((s) => s <= t + 1e-6).length, T = []; for (let t = from + 0.05; t < to; t += STEP) T.push(+t.toFixed(3));
  // whole stretches go to one page, because things are told apart by an id that only that page knows; stretches end at cuts
  const chunks = []; for (const t of T) { const c = chunks[chunks.length - 1]; if (c && shotOf(c[0]) === shotOf(t) && c.length < 40) c.push(t); else chunks.push([t]); } const got = [];
  const work = async (p) => { for (let c; (c = chunks.shift());) { const k = got.length; got.push(null); got[k] = { c, r: await p.evaluate((J) => J.map((t) => window.holdProbe(t)), c) }; } };
  await Promise.all([work(p0), ...Array.from({ length: Math.min(WORKERS, chunks.length) - 1 }, async () => work(await open()))]);
  const faults = []; for (const { c, r } of got) { const run = new Map(), slides = new Map(), close = (id) => { const g = run.get(id); run.delete(id); if (g && g.n >= LONG && g.vis > 0.3) faults.push(g); };
    c.forEach((t, i) => { const now = new Map(r[i].things.map((x) => [x.id, x])), was = i ? new Map(r[i - 1].things.map((x) => [x.id, x])) : new Map();
      for (const id of [...run.keys()]) if (!now.has(id)) close(id);
      for (const x of now.values()) { const p = was.get(x.id), v = p ? dist(x.c, p.c) / STEP : 0, along = p && p.hand && x.hand && p.hand.who === x.hand.who && x.hand.gap < 0.35 && Math.abs(dist(x.c, x.hand.c) - dist(p.c, p.hand.c)) / STEP < 0.25 && dist(x.hand.c, p.hand.c) / STEP > 0.3;
        if (x.by === 'set' && p && p.by === 'set' && v > 0.08 && v < 1.2 && x.hand && x.hand.gap > 0.03 && x.hand.gap < 0.2) { const k = slides.get(x.id) || { t0: t, n: 0, moved: false, slide: true, name: x.name || 'prop ' + x.label, t, x: x.s[0], y: x.s[1], hand: x.hand }; k.n++; k.t1 = t; slides.set(x.id, k); }
        if (x.by || (v > HOVER && !along)) { close(x.id); continue; } const g = run.get(x.id) || { t0: t, n: 0, vis: 0, name: x.name, c0: x.c, moved: false }; g.n++; if (dist(x.c, g.c0) > 0.01 || (x.hand && x.hand.gap < 0.2)) g.moved = true; g.t1 = t; g.vis = Math.max(g.vis, x.vis); if (x.vis >= (g.best ?? -1)) Object.assign(g, { best: x.vis, t, x: x.s[0], y: x.s[1], hand: x.hand }); run.set(x.id, g); } });
    for (const id of [...run.keys()]) close(id); for (const k of slides.values()) if (k.n >= LONG) faults.push(k); }
  faults.sort((x, y) => x.t0 - y.t0); const text = (f) => f.slide ? `${f.name} slides with ${f.hand.who}'s hand ${Math.round(f.hand.gap * 100)} cm away, not on it` : `${f.name} ${f.hand && f.hand.gap < 0.2 ? `is not held: ${Math.round(f.hand.gap * 100)} cm from ${f.hand.who}'s hand` : 'floats: nothing touches it'}`;
  for (const f of faults) console.log(`${f.moved ? 'FAIL' : 'LOOK'} ${f.t0.toFixed(1).padStart(6)}-${f.t1.toFixed(1).padStart(6)}  ${text(f)}`);
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ faults: faults.map((f) => ({ level: f.moved ? 'FAIL' : 'LOOK', t0: f.t0, t1: f.t1, t: f.t, x: f.x, y: f.y, text: text(f) })) }, null, 1));
  for (const e of new Set(errs)) console.log('page error:', e); const bad = faults.filter((f) => f.moved).length; console.log(`${bad} holding or floating fault(s), ${faults.length - bad} to look at`); await end(bad ? 1 : 0);
})().catch((e) => { console.log('hold check crashed:', e.message.split('\n')[0]); process.exit(3); });
