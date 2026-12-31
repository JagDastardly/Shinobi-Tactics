/* The paper everything is written on (next/papers.js): every color that words can have can be read on every paper, also where a cloud makes it darker */
const path = require('path'), os = require('os'), fs = require('fs'); let pass = 0, fail = 0;
const T = (n, ok, x) => { if (ok) pass += 1; else fail += 1; console.log(n + ': ' + (ok ? 'PASS' : 'FAIL') + (x !== undefined ? ' ' + JSON.stringify(x).slice(0, 900) : '')); };
(async () => {
  const { build } = require('esbuild'), out = path.join(os.tmpdir(), 'papers-' + process.pid + '.cjs');
  await build({ stdin: { contents: 'export * as P from "./next/papers.js"; export * as Th from "./core/theme.js";', resolveDir: path.join(__dirname, '..', 'src', 'game'), loader: 'js' }, bundle: true, platform: 'node', outfile: out, loader: { '.js': 'jsx' }, logLevel: 'error' });
  const g = require(out); fs.unlinkSync(out); const { P, Th } = g;
  const lin = (c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }, L = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16))).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0), cr = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const bad = [], WORDS = ['text', 'soft', 'dim', 'gold', 'blood', 'good', 'bad', 'epic', 'ck']; Object.keys(P.PAPERS).forEach((id) => { P.usePaper(id); Th.applyTheme('rice'); const Q = P.PAPERS[id], C = Q.grain ? Q.grain.cloud : 0; WORDS.forEach((k) => [[Q.paper, 4.5], [Q.card, 4.5], [Th.T.panel, 4.5], /* three clouds on top of each other */ [mix(Q.paper, '#785622', Math.min(0.3, C * 3)), 4]].forEach(([b, n]) => { const x = cr(Th.T[k], b); if (x < n) bad.push([id, k, Th.T[k], b, Math.round(x * 100) / 100]); })); });
  T('P1 every color of words can be read on every paper', !bad.length, { papers: Object.keys(P.PAPERS), bad });
  P.usePaper('old'); Th.applyTheme('rice'); const day = Th.T.ink; Th.applyTheme('lamp'); const night = Th.T.ink; Th.applyTheme('rice'); T('P2 the night has its own paper, and the day gets its paper back', day === P.PAPERS.old.paper && night === Th.THEMES.find((t) => t.id === 'lamp').p.ink && Th.T.ink === day, { day, night });
  P.usePaper('nothing'); T('P3 a paper that does not exist changes nothing', P.paperNow() === 'old' && !!P.PAPERS[P.PAPER]);
  console.log('SUMMARY pass=' + pass + ' fail=' + fail); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('X', e.stack.slice(0, 900)); process.exit(1); });
