// Clean thumbnail stills: the video's own frame at a given time, without the spoken-word caption or the yellow chip.
//   node tools/thumb_still.cjs EP 4.5,12,43.2 [--label] [--out DIR]     -> DIR/t_4.5.png (1080x1920)
//   node tools/thumb_still.cjs EP 4.5 --save /mnt/project-files/gary-tries-it/thumbnails/NNN-slug-thumbnail.jpg   the finished picture
// --label keeps the headline / speech label of the opening. Default DIR: EP/stills. Page: the folder's only .html, or --page x.html
const { chromium } = require('playwright'), gl = require('../pipeline/browser.cjs'); gl.reexecUnderXvfb();
const http = require('http'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), EP = path.resolve(args[0]), REPO = path.resolve(__dirname, '..');
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const OUT = path.resolve(opt('out', path.join(EP, 'stills'))); fs.mkdirSync(OUT, { recursive: true });
const PAGE = '/' + path.relative(REPO, path.join(EP, opt('page', fs.readdirSync(EP).filter(f => f.endsWith('.html'))[0])));
if (!fs.existsSync(path.join(REPO, 'node_modules/three'))) { console.error('run: npm ci (three.js is missing)'); process.exit(1); }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const p = path.join(REPO, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!p.startsWith(REPO) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
(async () => {
  const b = await gl.launch(chromium), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.setDefaultTimeout(240000); let ready = false;
  p.on('pageerror', e => { console.error('ERR', e.message); if (!ready) process.exit(1); });   // e.g. a model that is not on this machine
  await p.goto(`http://localhost:${server.address().port}${PAGE}`); await p.waitForFunction('window.READY', null, { timeout: 240000 });
  ready = true; await p.addStyleTag({ content: `#cap,#chip${args.includes('--label') ? '' : ',#lab'}{visibility:hidden!important}` });
  for (const t of args[1].split(',')) { await p.evaluate(x => window.renderFrame(x), +t);
    const f = opt('save') ? path.resolve(opt('save')) : path.join(OUT, `t_${t}.png`); fs.mkdirSync(path.dirname(f), { recursive: true });
    await (await p.$('#stage')).screenshot(/\.jpe?g$/.test(f) ? { path: f, type: 'jpeg', quality: 95 } : { path: f, type: 'png' }); console.log(f); }
  await b.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
