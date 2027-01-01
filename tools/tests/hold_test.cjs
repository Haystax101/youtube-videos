// Runs tools/check_hold.cjs on tools/tests/hold.html (one good or bad scene per second) and compares. Usage: NODE_PATH=$(npm root -g) node tools/tests/hold_test.cjs
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const html = path.join(__dirname, 'hold.html'), out = path.join(os.tmpdir(), `hold-${process.pid}.json`), r = spawnSync(process.execPath, [path.join(__dirname, '..', 'check_hold.cjs'), html, '--json', out], { encoding: 'utf8', env: process.env });
if (!fs.existsSync(out)) { console.log(r.stdout, r.stderr); process.exit(1); } const faults = JSON.parse(fs.readFileSync(out)).faults; fs.unlinkSync(out);
const cases = [...fs.readFileSync(html, 'utf8').matchAll(/^ {2}\['([^']+)', '([a-z]*)', \(/gm)].map((m) => [m[1], m[2]]); let bad = cases.length ? 0 : 1;
cases.forEach(([name, want], i) => { const f = faults.filter((x) => Math.floor(x.t) === i), got = f.length ? (f[0].level === 'LOOK' ? 'look' : /not held/.test(f[0].text) ? 'hold' : 'float') : ''; if (got !== want) bad++; console.log(`${got === want ? 'ok ' : 'BAD'} ${name}: want ${want || 'clean'}, got ${got || 'clean'}${f.length ? ' (' + f.map((x) => x.text).join('; ') + ')' : ''}`); });
process.exit(bad ? 1 : 0);
