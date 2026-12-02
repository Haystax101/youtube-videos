// node prototypes/sticky-look/animals-test/rend.cjs out.jpg
const { chromium } = require('playwright'); const B = require('../../../pipeline/browser.cjs'); B.reexecUnderXvfb && B.reexecUnderXvfb();
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0);
(async () => { const b = await (B.launch ? B.launch(chromium) : chromium.launch()); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); }); p.on('console', m => { if (m.type() === 'error') console.log('[c]', m.text()); });
  await p.goto(`http://localhost:${server.address().port}/prototypes/sticky-look/animals-test/index.html`); await p.waitForFunction('window.READY', null, { timeout: 180000 });
  await p.evaluate(() => window.renderFrame()); await (await p.$('#stage')).screenshot({ path: process.argv[2] || path.join(__dirname, 'out.jpg'), type: 'jpeg', quality: 88, timeout: 300000 });
  await b.close(); server.close(); console.log('ok'); })();
