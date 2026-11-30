// node probe_t.cjs 19.3,20.6 -> per time: visible actors' head centre in screen fractions (x, y) and head height fraction
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), PAGE = '/' + path.relative(ROOT, path.join(__dirname, 'ricks.html')).split(path.sep).join('/');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0);
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); });
  await p.addInitScript(() => { window.NODRAW = 1; });
  await p.goto(`http://localhost:${server.address().port}${PAGE}`); await p.waitForFunction('window.READY', null, { timeout: 180000 });
  console.log('SHOTS', JSON.stringify(await p.evaluate(() => window.SHOTS.map(x => +x.toFixed(3))))); const ts = process.argv[2].split(',').map(Number); const out = [];
  for (const t of ts) out.push(await p.evaluate((t) => { window.renderFrame(t); const { camera: c, THREE, actors } = window.QA; c.updateMatrixWorld(true);
    return { t, roll: +(window.CAMROLL ?? 0).toFixed(2), heads: actors().map(a => { const hp = a.head.getWorldPosition(new THREE.Vector3()); const q = hp.clone().project(c);
      const top = hp.clone().add(new THREE.Vector3(0, 0.3, 0)).project(c); return { n: a.name, x: +((q.x + 1) / 2).toFixed(3), y: +((1 - q.y) / 2).toFixed(3), hh: +Math.abs(top.y - q.y).toFixed(3), z: +q.z.toFixed(3) }; })
      .filter(h => h.x > -0.1 && h.x < 1.1 && h.y > -0.1 && h.y < 1.1 && h.z < 1) }; }, t));
  console.log(JSON.stringify(out)); await b.close(); server.close(); })();
