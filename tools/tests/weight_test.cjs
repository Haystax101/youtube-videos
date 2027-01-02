// Runs tools/check_weight.cjs on tools/tests/weight.html and on the clip george approved (first half: no weight, second half: with). Usage: node tools/tests/weight_test.cjs
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), ROOT = path.join(__dirname, '../..'); let bad = 0;
const run = (html, ...o) => { const out = path.join(os.tmpdir(), `weight-${process.pid}.json`), r = spawnSync(process.execPath, [path.join(ROOT, 'tools/check_weight.cjs'), path.join(ROOT, html), '--json', out, ...o], { encoding: 'utf8' }); if (!fs.existsSync(out)) { console.log(r.stdout, r.stderr); process.exit(1); } const j = JSON.parse(fs.readFileSync(out)); fs.unlinkSync(out); return j; };
const say = (name, ok, got) => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${name}: ${got}`); };
const cases = [...fs.readFileSync(path.join(__dirname, 'weight.html'), 'utf8').matchAll(/^ {2}\['([^']+)', (\d), \(/gm)], f = run('tools/tests/weight.html').faults; if (!cases.length) bad++;
cases.forEach(([, name, want], i) => { const n = f.filter((x) => Math.floor(x.t / 2) === i).length; say(name, (n > 0) === (want > 0), `${n} dead stop(s)`); });
const clip = 'prototypes/weight-timing/weight.html', A = run(clip, '--to', '6.2'), B = run(clip, '--from', '6.2'); say('clip, before', A.level === 'FAIL', `${A.faults.length} of ${A.moves}`); say('clip, after', B.level === 'PASS', `${B.faults.length} of ${B.moves}`);
process.exit(bad ? 1 : 0);
