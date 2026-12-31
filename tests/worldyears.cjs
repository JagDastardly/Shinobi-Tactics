/* The world goes on without the player: quarrels between villages, wars that have a reason, deaths that are answered, civil wars, and the names that people give to their years.
   Whole years, run without a browser (tests/lib/years.cjs) */
const { load, person, runner, fails } = require('./lib/years.cjs'); let pass = 0, fail = 0;
const T = (n, ok, x) => { if (ok) pass += 1; else fail += 1; console.log(n + ': ' + (ok ? 'PASS' : 'FAIL') + (x !== undefined ? ' ' + JSON.stringify(x).slice(0, 1200) : '')); };
const BAD = /undefined|NaN|\[object|\bnull\b|\{\w+\}|  |\.\.|,\.|\b[Tt]he [Tt]he\b|because the (death|killing|attack on|war that|case of)/, TEXT = (x) => x.text || x.t || x.txt || '';
(async () => {
  const g = await load('export * as Ag from "./world/ages.js"; export * as Fr from "./world/friction.js"; export * as Bk from "./world/book.js";');
  const ERAS = [['sannin', 935, 'konoha', 34], ['naruto', 974, 'suna', 27], ['boruto', 1001, 'kumo', 40]], bad = new Set(), rate = {}, W2 = { most: 0, none: [], said: 0 }, blood = { n: 0, again: 0, wrong: [] }, ages = { n: 0, wrong: [], kinds: {} }, civil = { n: 0, wrong: [], kinds: {} }; let errs = 0, years = 0, first = '';
  for (const [era, start, village, span] of ERAS) { rate[era] = 0; for (let i = 0; i < 12; i++) {
    const c = person(g, { era, year: start, village, i }), r = runner(g, c), seen = new Set(), dead = new Set();
    for (let k = 0; k < span; k++) {
      const known = Object.fromEntries(Object.values(c.notable || {}).flat().map((p) => [p.name, p.did]));
      try { r.year(); } catch (e) { errs += 1; first = first || String(e.stack).split('\n').slice(0, 3).join(' | '); } years += 1;
      const N = (c.news || []).filter((x) => x.year === c.year), C = (c.chron || []).filter((x) => x.y === c.year); N.concat(C).concat(r.logs.splice(0)).forEach((x) => { if (BAD.test(TEXT(x))) bad.add(TEXT(x).slice(0, 220)); });
      const now = ((c.world || {}).wars || []).filter((w) => !w.great && w.years > 0); W2.most = Math.max(W2.most, now.length);
      now.forEach((w) => { if (w.seen) return; w.seen = 1; rate[era] += 1 / 12; if (!(w.why || []).length) W2.none.push(w.a + w.b); if (C.some((x) => /go to war, because/.test(x.txt))) W2.said += 1; });
      /* somebody was killed between two villages */
      N.forEach((x) => { const m = TEXT(x).match(/^(.+?) of (\S+?gakure), who (.+?), has been killed near (.+?) by (.+?) of (\S+?gakure)\. (.*)$/); if (!m || seen.has(TEXT(x))) return; seen.add(TEXT(x)); blood.n += 1; const [, dn, dv, was, , wn, wv, end] = m, back = /had been looking for/.test(end); if (back) blood.again += 1;
        if (dead.has(dn)) blood.wrong.push('twice ' + dn); dead.add(dn); if (known[dn] && known[dn] !== was && !new RegExp('^killed ').test(was)) blood.wrong.push(dn + ' was ' + known[dn]); if (back !== (was.startsWith('killed ') && was.includes(' of ' + wv + ' '))) blood.wrong.push(TEXT(x));
        const w = Object.values(c.notable || {}).flat().find((p) => p.name === wn); if (w && w.alive !== false && !w.did.startsWith('killed ')) blood.wrong.push(wn + ' is not known for it'); if (Object.values(c.notable || {}).flat().some((p) => p.name === dn && p.alive !== false)) blood.wrong.push(dn + ' is still there'); });
    }
    (c.ages || []).forEach((a, j, l) => { ages.n += 1; ages.kinds[a.k] = (ages.kinds[a.k] || 0) + 1; if (!a.k || !a.n || !a.why || BAD.test(a.why) || (a.to && a.to < a.from) || (!a.to && j !== l.length - 1) || (j && l[j - 1].k === a.k && a.from - l[j - 1].to < 1) || (a.k === 'war' && !/ at war with /.test(a.why)) || a.by) ages.wrong.push(a); });
    const V = {}; (((c.ag || {}).civil) || []).forEach((x) => { civil.n += 1; civil.kinds[x.k] = (civil.kinds[x.k] || 0) + 1; const p = V[x.vid]; if (p && x.y - p.done < 12) civil.wrong.push(x.n + ' ' + x.y + ' after ' + p.done); if (x.k === 'masks' && !(p && ((p.k === 'anbu' && p.win === 'a') || (p.k === 'masks' && p.win === 'b')))) civil.wrong.push('masks without a reason'); if (!(x.why || []).length) civil.wrong.push('no reason'); V[x.vid] = x; });
  } }
  T('Y1 a world goes on for ' + years + ' years without an error and without a broken sentence', !errs && !fails.length && !bad.size, { errs, first: first || undefined, fails: fails.slice(0, 2), bad: [...bad].slice(0, 5) });
  Object.keys(rate).forEach((k) => { rate[k] = Math.round(rate[k] * 100) / 100; });
  T('Y2 villages go to war without the player: often in the age of the great wars, now and then later, and never more than two wars at once', rate.sannin >= 2 && rate.sannin <= 7 && rate.naruto >= 0.25 && rate.naruto <= 2.6 && rate.boruto <= 2.2 && /* a handful of lives can have none at all in the latest time */ rate.naruto + rate.boruto >= 0.4 && W2.most <= 2, { ...rate, most: W2.most });
  T('Y3 every one of these wars has a reason that can be read', !W2.none.length && W2.said > 0, W2);
  T('Y4 whoever is killed between two villages was somebody, the other one is known for it, and revenge is only called revenge when it is', blood.n > 20 && blood.again > 1 && !blood.wrong.length, { ...blood, wrong: blood.wrong.slice(0, 4) });
  T('Y5 years get a name when something goes on for long, with the reason, one at a time', ages.n > 12 && Object.keys(ages.kinds).length >= 3 && !ages.wrong.length, { ...ages, wrong: ages.wrong.slice(0, 3) });
  T('Y6 a civil war is about what is wrong in that village, and none follows another within twelve years', civil.n > 8 && Object.keys(civil.kinds).length >= 3 && !civil.wrong.length, { ...civil, wrong: civil.wrong.slice(0, 4) });
  /* reasons that were never true, in lives from before 23 */
  { const c = person(g, { era: 'naruto', year: 990, i: 1 }); c.ages = [{ n: 'The Years of the Four-Way War', from: 976, to: 982, why: 'Aiko Ota has led the village for a long time, and has always stood for the same things.', by: 'Aiko Ota' }, { n: 'The Age of Fractured Peace', from: 983, to: 986, why: 'Two civil wars in fifteen years: x.', by: null }, { n: 'The Years of Honesty', from: 987, to: null, why: 'Aiko Ota has led the village for a long time.', by: 'Aiko Ota' }]; c.agePend = { n: 'The Ashen Age', since: 989 }; g.Ag.mendAges(c);
    T('Y7 old names keep their years and get a reason that is true', c.ages[0].k === 'war' && !c.ages[0].by && /at war/.test(c.ages[0].why) && c.ages[1].k === 'crisis' && !/civil/.test(c.ages[1].why) && c.ages[2].by === 'Aiko Ota' && !c.agePend && c.ages.map((a) => a.n).join().includes('Four-Way'), c.ages.map((a) => a.why)); }
  /* what you did gives the years a name only when you did it */
  { const c = person(g, { era: 'naruto', year: 990, i: 1, age: 45, rank: 6 }); c.warLog = '1' + '0'.repeat(24); c.line = c.line || {}; c.line.konoha = { past: [], queue: [], current: { id: null, name: c.name, from: 989, player: true } }; const a = g.Ag.ageNow(c); c.line.konoha.current.from = 978; const b = g.Ag.ageNow(c);
    c.ag = c.ag || {}; c.world.wars = [{ a: 'suna', b: 'iwa', years: 2 }, { a: 'kiri', b: 'kumo', years: 1 }]; const w = g.Ag.ageNow(c); c.world.wars[1] = { a: 'iwa', b: 'kumo', years: 1 }; const w3 = g.Ag.ageNow(c) || {};
    T('Y8 a long peace is only yours if you led the village for most of it, and a war says who fought whom', a.n === 'The Quiet Years' && !a.by && b.n === 'The Long Peace' && b.by === c.name && w.n === 'The Years of the Two Wars' && w.why === 'Sunagakure was at war with Iwagakure, and Kirigakure with Kumogakure, all in the same years.' && w3.k !== 'war', { a, b, w, w3 }); }
  /* a year without a name is called what the calendar calls it */
  { const c = person(g, { era: 'naruto', year: 990 }); c.ages = []; const n = g.Ag.calledNow(c); c.ages = [{ k: 'war', n: 'The Years of the Two Wars', from: 988, to: null, why: 'x' }]; T('Y9 years without a name are called what the calendar calls them', n === 'The Interwar Period' && g.Ag.calledNow(c) === 'The Years of the Two Wars', n); }
  T('Y10 a reason fits into a sentence', g.Fr.because('the death of Jin Ota near Moya village') === 'because of the death of Jin Ota near Moya village' && g.Fr.because("Konohagakure's teams cross the Land of Rain without asking").startsWith("because Konohagakure's") && g.Fr.because('the best mine in the north has an entrance in each of the two lands').startsWith('because the best'));
  console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('FAIL ' + e.stack); process.exit(1); });
