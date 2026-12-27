/* The clothes and masks of the hunter-nin (data/hunters.js, ui/hunterMask.js) */
const T = (n, ok, x) => console.log(n + ': ' + (ok ? 'PASS' : 'FAIL ' + JSON.stringify(x)));
(async () => {
  const path = require('path'), { build } = require('esbuild'), out = path.join(require('os').tmpdir(), 'hunt-' + process.pid + '.cjs');
  await build({ stdin: { contents: 'export * as H from "./data/hunters.js"; export * as L from "./data/looks.js"; export { CULTURE } from "./data/customs.js"; export { hunterMask, isHunt } from "./ui/hunterMask.js";', resolveDir: path.join(__dirname, '../src/game'), loader: 'js' }, bundle: true, format: 'cjs', platform: 'node', outfile: out, logLevel: 'error' });
  const { H, L, CULTURE, hunterMask, isHunt } = require(out); require('fs').unlinkSync(out); const P = Object.values(L).find((o) => o && o.hairF && o.coat && Array.isArray(o.coat)), has = (k, v) => !P[k] || P[k].some((x) => (x.id || x.k || x[0]) === v), V = Object.keys(H.HUNTERS);
  T('H1 every village has hunters of its own', Object.keys(CULTURE).every((v) => H.HUNTERS[v]), Object.keys(CULTURE).filter((v) => !H.HUNTERS[v]));
  const bad = []; V.forEach((v) => ['base', ...Object.keys(H.KINDS)].forEach((k) => { if (!H.HUNTERS[v][k]) bad.push(v + k); Object.entries(H.HUNTERS[v][k] || {}).forEach(([a, b]) => { if (!/C$/.test(a) && !has(a, b)) bad.push([v, k, a, b].join(' ')); if (/C$/.test(a) && !/^#[0-9a-f]{6}$/.test(b)) bad.push([v, k, a, b].join(' ')); }); }));
  T('H2 every piece exists in the wardrobe', !bad.length && !!P, bad);
  T('H3 no two villages have the same mask', new Set(V.map((v) => JSON.stringify([H.HUNTERS[v].mask.art, H.HUNTERS[v].mask.c]))).size === V.length);
  let n = 0, err = []; V.forEach((v) => { let c = 0; try { hunterMask('hunt-' + v, { C: () => { c++; }, I: () => { c++; }, bar: () => { c++; }, A: -0.145, B: 0.2, Y: 0.09, sign: () => { c++; } }); } catch (e) { err.push(v + e.message); } if (c > 4) n++; }); T('H4 every mask can be drawn', n === V.length && !err.length, err);
  T('H5 only hunters have these masks', isHunt('hunt-kiri') && !isHunt('cat') && !isHunt('hunt-nobody') && !isHunt(undefined));
  T('H6 a village that a player has made gets a mask from its land', H.hunterLook({}, 'v-mine', 'blade', 'desert').mask === 'hunt-suna' && H.hunterLook({}, 'v-mine', 'blade').mask === 'hunt-konoha'); T('H7 the steps rise', H.STEPS.every((s, i) => !i || s[0] > H.STEPS[i - 1][0])); T('H8 somebody else is not changed', (() => { const o = { hat: 'band' }; H.hunterLook(o, 'kiri', 'blade'); return o.hat === 'band' && Object.keys(o).length === 1; })());
})().catch((e) => { console.log('ERRORS 1\n' + e.stack); process.exit(1); });
