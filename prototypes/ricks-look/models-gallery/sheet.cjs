// node sheet.cjs OUT.jpg [name,name...]    contact sheet of the model pack (../models/pack), labelled with name and size
// node sheet.cjs OUT.jpg --raw ID[@nodeRegex],...   the same for downloaded sources (assets/ext/<ID>/scene.gltf)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../..'), PACK = 'prototypes/ricks-look/models/pack';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
(async () => {
  const [out, a, b] = process.argv.slice(2), raw = a === '--raw', list = raw ? b.split(',') : a ? a.split(',') : fs.readdirSync(path.join(ROOT, PACK)).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), url = `http://localhost:${srv.address().port}`; const cells = Array(list.length); let k = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { const p = await br.newPage(); await p.goto(url + '/prototypes/ricks-look/models-gallery/index.html'); await p.waitForFunction('window.READY');
    while (k < list.length) { const i = k++, [id, node] = list[i].split('@'); try { cells[i] = [list[i], ...(await p.evaluate(([u, n]) => shoot(u, n), [raw ? `/assets/ext/${id}/scene.gltf` : `/${PACK}/${id}.glb`, node]))]; } catch (e) { cells[i] = [list[i] + ' FAIL ' + e.message.slice(0, 60), '', '']; } } }));
  const p = await br.newPage({ viewport: { width: 1800, height: 100 } }); await p.setContent('<style>body{margin:0;background:#222;color:#fff;font:bold 13px sans-serif;display:grid;grid-template-columns:repeat(8,1fr)}img{width:100%;display:block}</style>' + cells.map((c) => `<div>${c[0]} <small>${c[2]}</small><img src="${c[1]}"></div>`).join(''));
  await p.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 85 }); await br.close(); srv.close(); console.log('wrote', out, list.length);
})();
