// node rend.cjs [TILE,TILE...] [query]   (default: all six contact-sheet tiles) e.g. node rend.cjs f34,side
// Renders each tile of index.html at 1080x1920 into out/TILE[_query].jpg, one page (one frame) at a time to keep memory low.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..'), PAGE = '/' + path.relative(ROOT, path.join(__dirname, 'index.html')).split(path.sep).join('/');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0);
(async () => {
  const [tiles = 'f34,side,r34,wheel,top,chains', extra = ''] = process.argv.slice(2); const out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
  for (const t of tiles.split(',')) {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const t0 = Date.now();
    let perr = null; p.on('pageerror', (e) => { perr = e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | '); console.log('ERR', t, perr); }); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[c]', t, m.text().slice(0, 200)); });
    try { await p.goto(`http://localhost:${server.address().port}${PAGE}?tile=${t}${extra ? '&' + extra : ''}`); await Promise.race([p.waitForFunction('window.READY', null, { timeout: 300000 }), new Promise((_, rej) => { const iv = setInterval(() => { if (perr) { clearInterval(iv); rej(new Error(perr)); } }, 200); })]);
      const name = t + (extra ? '_' + extra.replace(/[^a-z0-9]+/gi, '') : '') + '.jpg';
      await (await p.$('#stage')).screenshot({ path: path.join(out, name), type: 'jpeg', quality: 90, timeout: 300000 });
      console.log('wrote', name, JSON.stringify(await p.evaluate(() => window.INFO)), ((Date.now() - t0) / 1000).toFixed(0) + 's');
    } catch (e) { console.log('FAIL', t, e.message.slice(0, 300)); }
    await b.close();
  }
  server.close(); process.exit(0);
})();
