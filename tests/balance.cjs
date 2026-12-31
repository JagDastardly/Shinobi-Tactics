/* the seeded balance run (tools/balance.mjs), small enough for every test run. Same seed, same answer: a failure
   here means the rules changed, not the dice. `npm run balance` is the long version. */
const { spawnSync } = require('child_process'); const path = require('path');
const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'tools', 'balance.mjs'), 'all', process.env.BALANCE_N || '100'], { encoding: 'utf8', env: process.env, timeout: 1200000 });
process.stdout.write(r.stdout || ''); if (r.stderr) process.stdout.write(r.stderr.slice(0, 400));
const ok = r.status === 0; console.log('BAL everything is inside its limits: ' + (ok ? 'PASS' : 'FAIL')); console.log((ok ? 1 : 0) + ' passed, ' + (ok ? 0 : 1) + ' failed'); console.log('SUMMARY pass=' + (ok ? 1 : 0) + ' fail=' + (ok ? 0 : 1)); process.exitCode = ok ? 0 : 1;
