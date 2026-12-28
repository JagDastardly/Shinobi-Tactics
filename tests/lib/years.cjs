/* Whole years without a browser: ageUp from actions/lifecycle.js with an empty screen around it. A hundred years of a world take about two seconds.
     const g = await load('export …')     everything the game has, plus what you export yourself (paths from src/game)
     const c = person(g, { era, year, village, age, rank, i })     somebody in a world that has been set up
     const r = runner(g, c); r.year()     one year. Decisions are left unanswered, and the person neither dies nor grows old. r.logs: every line of the log */
const path = require('path'), os = require('os'), fs = require('fs'); const SRC = path.join(__dirname, '..', '..', 'src', 'game');
async function load(extra) {
  const { build } = require('esbuild'), out = path.join(os.tmpdir(), 'years-' + process.pid + '.cjs');
  await build({ stdin: { contents: 'import "./systems/index.js"; export * as K from "./core/helpers.js"; export { ageUp } from "./actions/lifecycle.js"; export { tidy } from "./core/text.js"; export { early } from "./core/oldwords.js"; export { own as __own } from "./core/leads.js"; export { worldEnsure } from "./world/incidents.js"; export { VILLAGES } from "./data/villages.js"; export { EVENTS } from "./data/events.js"; export { introduce as __introduce } from "./systems/introduce.js"; export { everybody as __everybody } from "./systems/people.js"; ' + (extra || ''), resolveDir: SRC, loader: 'js' },
    bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'silent', loader: { '.jsx': 'jsx' }, jsx: 'transform' });
  const st = {}; global.localStorage = { getItem: (k) => (k in st ? st[k] : null), setItem: (k, v) => { st[k] = String(v); }, removeItem: (k) => { delete st[k]; } }; global.window = global; global.requestAnimationFrame = () => 0;
  global.document = global.document || { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {}, body: {} }; const g = require(out); fs.unlinkSync(out); return g;
}
function person(g, o) {
  const f = (o.i || 0) % 2, c = g.K.newChar(f ? 'Aiko Ota' : 'Sora Ota', f ? 'f' : 'm', o.village || 'konoha', 'Civilian-born', o.era || 'naruto'), age = o.age || 20;
  Object.assign(c, { year: o.year, birthYear: o.year - age, age, rank: o.rank || 3, rankName: 'Chunin' }); g.worldEnsure(c); return c;
}
/* a part of the year that breaks does not stop the year: safeTick only writes it down. Here it counts */
const fails = []; const warn = console.warn; console.warn = (...a) => { if (/tick failed/.test(String(a[0]))) fails.push(a.map((x) => (x && x.stack ? x.stack.split('\n').slice(0, 3).join(' | ') : String(x))).join(' ').slice(0, 400)); else warn(...a); };
function runner(g, c, keep) {
  const logs = [], own = {}, game = new Proxy(own, { get: (t, k) => { if (k in t) return t[k]; if (k === 'c') return c; if (k === 'V') return g.VILLAGES.find((v) => v.id === c.village) || {}; if (k === 'EVENTS') return g.EVENTS; if (k === 'cRef') return { current: c }; if (k === 'ui') return 'life'; if (k === 'isLeader') return (x) => x.rank >= 6 && !x.rogue; if (k === 'tourAsk') return 'never'; return () => undefined; }, set: (t, k, v) => { t[k] = v; return true; } });
  own.commit = (f) => { const L = [], T = global.setTimeout, A = g.__everybody(c); global.setTimeout = () => 0; try { f(c, L); } finally { global.setTimeout = T; } g.__introduce(() => A, c, L); logs.push(...L.map((x) => ({ y: c.year, ...x, txt: g.__own(c, g.early(c, g.tidy(x.txt))) }))); }; own.setC = () => {}; own.endWar = (x) => { if (x.war) x.war = null; };
  return { game, logs, year() { if (!keep) { c.age = Math.min(c.age, 40); c.birthYear = c.year - c.age; } if (!keep) { c.health = 100; c.scenes = []; c.dilemma = null; } c.watching = null; c.scene = null; g.ageUp(game); } };
}
module.exports = { load, person, runner, fails };
