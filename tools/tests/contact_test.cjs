// Runs tools/check_contact.cjs on tools/tests/contact.html (one good or bad scene per second) and compares with the expected answers.
// Usage: NODE_PATH=$(npm root -g) node tools/tests/contact_test.cjs
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const html = path.join(__dirname, 'contact.html'), out = path.join(os.tmpdir(), `contact-${process.pid}.json`);
const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'check_contact.cjs'), html, '--json', out], { encoding: 'utf8', env: process.env });
if (!fs.existsSync(out)) { console.log(r.stdout, r.stderr); process.exit(1); }
const faults = JSON.parse(fs.readFileSync(out)).faults; fs.unlinkSync(out);
const cases = [...fs.readFileSync(html, 'utf8').matchAll(/^ {2}\['([^']+)', '([a-z]*)', \(\)/gm)].map((m) => [m[1], m[2]]); let bad = cases.length ? 0 : 1;
cases.forEach(([name, want], i) => { const f = faults.filter((x) => Math.floor(x.t) === i && !/'s arm/.test(x.text)), got = f.length ? (/'s leg/.test(f[0].text) ? 'legs' : 'contents') : ''; if (got !== want) bad++; console.log(`${got === want ? 'ok ' : 'BAD'} ${name}: want ${want || 'clean'}, got ${got || 'clean'}`); });
process.exit(bad ? 1 : 0);
