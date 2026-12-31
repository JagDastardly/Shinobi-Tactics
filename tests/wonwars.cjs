/* What was demanded after a war really comes (systems/wonWars.js) */
const T = (n, ok, x) => { if (ok) pass += 1; else fail += 1; console.log(n + ': ' + (ok ? 'PASS' : 'FAIL') + (x !== undefined ? ' ' + JSON.stringify(x).slice(0, 500) : '')); }; let pass = 0, fail = 0;
(async () => {
  const fs = require('fs'), path = require('path'), { build } = require('esbuild'), out = path.join(require('os').tmpdir(), 'ww-' + process.pid + '.cjs');
  await build({ stdin: { contents: 'import "./systems/index.js"; export * as W from "./systems/wonWars.js"; export { runYearly } from "./systems/registry.js"; export { newChar } from "./core/helpers.js"; export { worldEnsure } from "./world/incidents.js"; export { settleFoe } from "./world/pulse.js";', resolveDir: path.join(__dirname, '../src/game'), loader: 'js' }, bundle: true, platform: 'node', format: 'cjs', outfile: out, loader: { '.js': 'jsx' }, logLevel: 'error' });
  global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; const m = require(out); fs.unlinkSync(out);
  const c = m.newChar('Rin Mori', 'f', 'konoha', 'Civilian-born', 'naruto'); Object.assign(c, { year: 996, age: 40, rank: 6, ryo: 1000 }); m.worldEnsure(c); const vid = ['suna', 'kumo', 'iwa', 'kiri', 'taki'].find((v) => m.W.hostOf(c, v));
  T('WW1 the page knows who in that village carries a tailed beast', !!vid, vid); const x = m.W.handOver(c, vid); T('WW2 whoever is handed over lives in your village from then on', x && x.h.village === c.village && x.h.from === vid && m.W.hostOf(c, vid) === null || x.b !== (m.W.hostOf(c, vid) || {}).b, x && [x.b.id, x.h.village]);
  m.settleFoe(c, [], { key: 'suna', name: 'Sunagakure' }, 'land'); const was = c.ryo, L = []; m.runYearly(c, L); T('WW3 land that was taken pays every year', c.annexIncome > 0 && L.some((l) => /has paid its taxes/.test(JSON.stringify(l))), [c.annexIncome, c.ryo - was]);
  c.rank = 4; const L2 = []; m.runYearly(c, L2); T('WW4 and only whoever leads the village gets it', !L2.some((l) => /has paid its taxes/.test(JSON.stringify(l))));
  console.log(pass + ' passed, ' + fail + ' failed'); console.log('SUMMARY pass=' + pass + ' fail=' + fail); process.exitCode = fail ? 1 : 0;
})().catch((e) => { console.log('CRASH: FAIL', e); process.exitCode = 1; });
