// Weight check for 3D pages: do people stop like people, or like sliding pictures? george, 1 Jan 2027, on the weight and timing clip:
// "that's way better. let's set this quality of heavy animation as standard from now on".
// It plays every frame without drawing and follows each person's head. A big move is 15 cm or more one way. When it ends inside the shot, on screen,
// something has to give: an overshoot, a sway back, a knee bend, the next step. If the person runs out of an ease and freezes, that is a DEAD STOP.
//   FAIL  over half of the big moves end in a dead stop (and at least 2 do)      WARN  over a fifth
// Limits: it sees heads, not hands or props, so a chest that floats down or a hit with no reaction still has to be seen by eye.
// Fix: prototypes/ricks-look/weight.js ("Movement with weight" in prototypes/ricks-look/README.md).
// The page needs window.QA { scene, camera, actors } (tools/check_overlap.cjs header), renderFrame, DURATION, SHOTS. People with a `seat`, and the actor names
// listed in window.QA.carried = () => ['driver'] (moved by a car, a lift, a boat), are skipped.
// Usage: node tools/check_weight.cjs PAGE.html [--json out.json] [--from s] [--to s]     Exit 0 = PASS or WARN, 1 = FAIL, 2 = no window.QA. Test: tools/tests/weight_test.cjs
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const REPO = path.resolve(__dirname, '..'), a = process.argv.slice(2), opt = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d), page = path.resolve(a[0]), FPS = 30, WORKERS = 3, BIG = 0.15;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const p = path.join(REPO, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
// one-way trips along one axis, split at every turn of more than 6 mm
function trips(x) { const tp = [0]; let d = 0, e = 0; for (let i = 1; i < x.length; i++) { if ((d >= 0 && x[i] > x[e]) || (d <= 0 && x[i] < x[e])) { if (!d) d = x[i] > x[e] ? 1 : -1; e = i; } else if (Math.abs(x[i] - x[e]) > 0.006) { tp.push(e); d = -d; e = i; } }
  tp.push(x.length - 1); return tp.slice(1).map((j, k) => [tp[k], j]).filter(([i, j]) => Math.abs(x[j] - x[i]) >= BIG); }
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = new Set(), end = async (c) => { await b.close(); server.close(); process.exit(c); };
  const open = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => errs.add(e.message)); await p.goto(`http://localhost:${server.address().port}/${path.relative(REPO, page).split(path.sep).join('/')}`); await p.waitForFunction('window.READY', null, { timeout: 300000, polling: 200 }); return p; };
  const p0 = await open(), info = await p0.evaluate(() => ({ qa: !!window.QA, dur: window.DURATION, shots: window.SHOTS || [0] })); if (!info.qa) { console.log('page has no window.QA (see tools/check_overlap.cjs header)'); return end(2); }
  const from = +opt('--from', 0), to = Math.min(+opt('--to', info.dur), info.dur), cuts = [...new Set([from, ...info.shots.filter((s) => s > from && s < to), to])].sort((x, y) => x - y), jobs = cuts.slice(1).map((e, i) => [cuts[i], e]), faults = []; let moves = 0;
  const work = async (p) => { for (let j; (j = jobs.shift());) { const [s, e] = j, f0 = Math.ceil(s * FPS + 0.5), n = Math.floor(e * FPS - 0.5) - f0; if (n < 15) continue;
    const F = await p.evaluate(([f0, n, FPS]) => { window.NODRAW = 1; const o = []; for (let f = 0; f <= n; f++) { renderFrame((f0 + f) / FPS); const skip = new Set(QA.carried ? QA.carried() : []), A = {}, all = QA.actors(), roots = new Set(all.map((a) => a.root)); QA.camera.updateMatrixWorld(true);
      // some pages list the people someone touches as seats: those don't count
      for (const a of all) { if ([a.seat].flat().some((q) => q && !roots.has(q)) || skip.has(a.name)) continue; a.root.updateWorldMatrix(true, true); const v = a.head.position.clone().setFromMatrixPosition(a.head.matrixWorld), h = v.toArray(); v.project(QA.camera); A[a.root.uuid] = [...h, Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1, v.x, v.y, a.name]; } o.push(A); } return o; }, [f0, n, FPS]);
    for (const id of Object.keys(F[0])) { if (F.some((A) => !A[id])) continue; const P = F.map((A) => A[id]), who = P[0][6], stops = [];
      for (let ax = 0; ax < 3; ax++) { const x = P.map((q) => q[ax]); for (const [i, k] of trips(x)) { const D = x[k] - x[i]; let z = i; while (z < k && Math.abs(x[k] - x[z]) > Math.min(0.02, 0.02 * Math.abs(D) + 0.005)) z++;   // z: where it arrives
        if (z + 9 >= x.length || !P[z][3]) continue; let back = 0; for (let q = k; q < Math.min(x.length, k + 13); q++) back = Math.max(back, (x[k] - x[q]) * Math.sign(D)); stops.push({ z, D: Math.abs(D), dead: back < Math.max(0.012, Math.min(0.04, 0.04 * Math.abs(D))) && Math.hypot(...[0, 1, 2].map((m) => P[z + 9][m] - P[z + 2][m])) < 0.04 });   // the last part: frozen, not turning off another way
        } }
      stops.sort((p, q) => p.z - q.z); const groups = []; for (const q of stops) { const g = groups.at(-1); if (g && q.z - g[0].z < 9) g.push(q); else groups.push([q]); }
      for (const g of groups) { moves++; if (g.every((q) => q.dead)) { const q = g.reduce((m, v) => (v.D > m.D ? v : m)); faults.push({ t: +((f0 + q.z) / FPS).toFixed(2), who, cm: Math.round(q.D * 100), x: P[q.z][4], y: P[q.z][5] }); } } } } };
  await Promise.all([work(p0), ...Array.from({ length: Math.min(WORKERS, jobs.length + 1) - 1 }, async () => work(await open()))]);
  faults.sort((p, q) => p.t - q.t); const share = moves ? faults.length / moves : 0, level = faults.length >= 2 && share > 0.5 ? 'FAIL' : faults.length >= 2 && share > 0.2 ? 'WARN' : 'PASS';
  for (const f of faults) console.log(`${f.t.toFixed(2).padStart(7)}  ${f.who} moves ${f.cm} cm and stops dead`); for (const e of errs) console.log('page error:', e);
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ level, moves, share: +share.toFixed(2), faults }, null, 1)); console.log(`${level}: ${faults.length} of ${moves} big moves end in a dead stop`); await end(level === 'FAIL' ? 1 : 0);
})().catch((e) => { console.log('weight check crashed:', e.message.split('\n')[0]); process.exit(3); });
