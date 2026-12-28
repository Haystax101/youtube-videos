// Glitch check for rigged 3D people (prototypes/ricks-look/people3d.js). george, 28 Dec 2026: "there was a bit of glitching on the
// 3d realistic humans". Steps through every frame without drawing and reports, inside each shot:
//   - a joint that jumps: an arm, head or body that changes speed by more than JUMP metres in one frame
//   - a hand that ends well short of the prop or spot the shot gave it (actors' `miss: c.reachMiss()` in window.QA)
//   - legs that whirr: more than STEPS footfalls a second
//   - a pose that depends on the order frames are rendered in (it would flash where two render runners' parts meet)
// The page needs window.QA (tools/check_overlap.cjs header), window.SHOTS, window.DURATION and the window.NODRAW early return.
// Usage: NODE_PATH=$(npm root -g) node tools/check_steady.cjs PAGE.html [from=0] [to=end]
// Exit 0 = clean, 1 = glitches found, 2 = no rigged people on the page.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '..'), page = path.resolve(process.argv[2]), JUMP = 0.12, STEPS = 4.6, FPS = 30, WORKERS = 3;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const p = path.join(REPO, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0);
const JOINTS = ['Head', 'Spine2', 'L_Forearm', 'R_Forearm', 'L_Hand', 'R_Hand', 'L_Calf', 'R_Calf', 'L_Foot', 'R_Foot'];

// runs inside the page: joint positions of every visible rigged person at each frame
function probe({ frames, joints, fps }) {
  window.NODRAW = 1; const Q = window.QA, out = {};
  for (const f of frames) { window.renderFrame(f / fps); const o = {}; const actors = (typeof Q.actors === 'function' ? Q.actors() : Q.actors) || [];
    for (const a of actors) { let vis = true; for (let n = a.root; n; n = n.parent) vis = vis && n.visible; if (!vis) continue; const j = {}; a.root.updateMatrixWorld(true);
      a.root.traverse((n) => { const k = n.name.replace(/^Bip01[_ ]/, ''); if (n.name.startsWith('Bip01') && !n.isMesh && joints.includes(k)) { const m = n.matrixWorld.elements; j[k] = [m[12], m[13], m[14]]; } });
      if (Object.keys(j).length) { o[a.name] = j; if (a.miss > 0.1) (out.miss = out.miss || []).push([f, a.name, a.miss]); } }
    out[f] = o; }
  return out; }

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async () => { const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', (e) => { console.log('page error:', e.message); process.exit(1); });
    await p.goto(`http://localhost:${server.address().port}/${path.relative(REPO, page).split(path.sep).join('/')}`); await p.waitForFunction('window.READY', null, { timeout: 180000 }); return p; };
  const p0 = await open(), info = await p0.evaluate(() => ({ dur: window.DURATION, shots: window.SHOTS || [], qa: !!window.QA }));
  if (!info.qa || !/people3d\.js/.test(fs.readFileSync(page, 'utf8'))) { console.log('no rigged people on this page'); process.exit(2); }
  const F0 = Math.round(+(process.argv[3] || 0) * FPS), F1 = Math.min(Math.round((+process.argv[4] || info.dur) * FPS), Math.floor(info.dur * FPS)), frames = []; for (let f = F0; f < F1; f++) frames.push(f);
  const pages = [p0, ...await Promise.all(Array.from({ length: WORKERS - 1 }, open))], per = Math.ceil(frames.length / WORKERS), got = await Promise.all(pages.map((p, i) => p.evaluate(probe, { frames: frames.slice(i * per, (i + 1) * per), joints: JOINTS, fps: FPS }))), misses = got.flatMap((g) => g.miss || []), P = Object.assign({}, ...got); delete P.miss;
  const issues = [], dist = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
  // order: the same frames again, shuffled, on a page that has been elsewhere
  const again = frames.filter((f) => f % 25 === 0).sort((x, y) => Math.sin(x * 99.7) - Math.sin(y * 99.7)), R = await pages[WORKERS - 1].evaluate(probe, { frames: again, joints: JOINTS, fps: FPS });
  for (const f of again) for (const n in P[f]) for (const k in P[f][n]) { const e = R[f][n] ? dist(R[f][n][k], P[f][n][k]) : 9; if (e > 0.01) { issues.push([f, n, `${k} is ${e.toFixed(2)} m elsewhere when frames render in another order`]); break; } }
  const shot = (f) => info.shots.filter((s) => s <= f / FPS + 1e-6).length;
  { let prev = null; for (const [f, n, m] of misses) { if (!prev || prev[1] !== n || f - prev[0] > 3) issues.push([f, n, `a hand stops ${m.toFixed(2)} m short of what it should hold: move the target, or the person, closer`]); prev = [f, n]; } }
  let people = 0;
  for (const f of frames) for (const n in P[f]) { people++; const a = P[f - 1] && P[f - 1][n], c = P[f + 1] && P[f + 1][n], m = P[f][n]; if (!a || !c || shot(f - 1) !== shot(f + 1)) continue;
    let worst = 0, who = ''; for (const k in m) { if (/Foot|Calf/.test(k)) continue; const d = Math.hypot(...[0, 1, 2].map((i) => a[k][i] - 2 * m[k][i] + c[k][i])); if (d > worst) { worst = d; who = k; } }
    if (worst > JUMP) issues.push([f, n, `${who} jumps ${worst.toFixed(2)} m in one frame`]); }
  // cadence: how often the left foot passes the right one, along the way the person is going, in any one second
  const names = new Set(frames.flatMap((f) => Object.keys(P[f])));
  for (const n of names) { let prev = 0, ps = -1, hits = []; for (const f of frames) { const m = P[f][n], q = P[f - 1] && P[f - 1][n]; if (!m || !q || shot(f) !== ps) { prev = 0; hits = []; ps = shot(f); if (!m || !q) continue; }
      const d = [m.Spine2[0] - q.Spine2[0], m.Spine2[2] - q.Spine2[2]]; if (Math.hypot(...d) * FPS < 0.4) { prev = 0; hits = []; continue; }
      const s = Math.sign((m.L_Foot[0] - m.R_Foot[0]) * d[0] + (m.L_Foot[2] - m.R_Foot[2]) * d[1]); if (prev && s && s !== prev) { hits.push(f); const k = hits.length - 4; if (k >= 0 && 3 * FPS / (f - hits[k]) > STEPS) { issues.push([f, n, `legs whirr at ${(3 * FPS / (f - hits[k])).toFixed(1)} steps a second: slow the walk down or give it longer`]); hits = []; } } if (s) prev = s; } }
  await b.close(); server.close();
  if (!people) { console.log('no rigged people in this range'); process.exit(2); }
  issues.sort((x, y) => x[0] - y[0]); for (const [f, n, m] of issues) console.log(`${(f / FPS).toFixed(2)}s  ${n}: ${m}`);
  console.log(`${issues.length} glitch(es) in ${people} person-frames`); process.exit(issues.length ? 1 : 0);
})();
