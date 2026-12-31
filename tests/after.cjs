/* What the story, the Chronicle and the paper say about people, in whole lives without a browser:
     nobody does anything in the years after having died, and nobody whom the story names for the first time is only a name (systems/introduce.js) */
const { load, person, runner, fails } = require('./lib/years.cjs');
let pass = 0, fail = 0; const T = (n, ok, x) => { if (ok) pass += 1; else fail += 1; console.log(n + ': ' + (ok ? 'PASS' : 'FAIL') + ' ' + JSON.stringify(x === undefined ? '' : x).slice(0, 900)); };
/* a dead person may be spoken of */
const SPOKEN = /told you something about|This is what it is about|death of|killer|was killed|has died|is dead|killed by|needs a new|had wanted|lost |who had |died in the prison|never did|found dead|years ago, in [0-9]|is gone\. Now |got the place of /i;
/* the line itself says who that is */
const SAID = /\b([Yy]our|of your|from your|who |friend|teammate|classmate|sensei|student|cousin|uncle|aunt|sister|brother|mother|father|wife|husband|daughter|son|grand|married|cook|teacher|smith|soldier|medic|merchant|guard|apprentice|(?:runs|works|trades|teaches|lives|stands|sits) (?:the|at|in|outside)|a child of|have a (?:son|daughter))/;
(async () => {
  const g = await load('export { everybody } from "./systems/people.js"; export { NAMED } from "./data/shinobi.js";'), famous = new Set(Object.values(g.NAMED).map((n) => n.name)), odd = [], bare = []; let lines = 0, first = 0, i = 0;
  for (const [era, year, village, clan] of [['warring', 880, 'konoha', 'Uchiha'], ['naruto', 966, 'konoha', 'Civilian-born'], ['naruto', 975, 'konoha', 'Hyuga'], ['naruto', 985, 'iwa', 'Civilian-born'], ['naruto', 990, 'suna', 'Civilian-born'], ['naruto', 970, 'kiri', 'Hozuki'], ['founding', 925, 'konoha', 'Nara'], ['naruto', 960, 'kumo', 'Yotsuki']]) {
    const c = person(g, { era, year, village, age: 4, rank: 0, i: i++ }); Object.assign(c, { clan, rank: 0, rankName: 'Child' }); const r = runner(g, c, true), known = new Set([c.name]), old = new Set((c.chron || []).map((e) => e.txt)); let at = 0;
    for (let k = 0; k < 36 && c.alive !== false; k++) {
      [[12, 2, 'Genin'], [16, 3, 'Chunin'], [24, 4, 'Jonin']].forEach(([a, n, w]) => { if (c.age >= a && c.rank < n) { c.rank = n; c.rankName = w; } }); c.health = 100; c.scenes = []; c.dilemma = null; r.year();
      const A = Object.values(g.everybody(c)).filter((x) => !x.id && !x.line && x.n.includes(' ') && !famous.has(x.n)), dead = A.filter((x) => !x.alive && x.died && x.died < c.year), now = r.logs.slice(at).map((l) => l.txt), more = (c.chron || []).map((e) => e.txt).filter((t) => !old.has(t)).concat((c.news || []).map((e) => (typeof e === 'string' ? e : e.t || e.txt || '')).filter((t) => t && !old.has(t))); at = r.logs.length; more.forEach((t) => old.add(t)); lines += now.length + more.length;
      now.concat(more).forEach((t) => dead.forEach((x) => { if (t.includes(x.n) && !SPOKEN.test(t)) odd.push([x.died, c.year, t]); }));
      now.forEach((t) => A.forEach((x) => { const j = t.indexOf(x.n); if (j < 0 || known.has(x.n)) return; known.add(x.n); first += 1; if (!SAID.test(t.slice(Math.max(0, j - 46), j + x.n.length + 46).replace(x.n, ''))) bare.push(t); }));
    }
  }
  T('A1 nobody does anything after having died', !odd.length, [lines, odd.slice(0, 5)]);
  T('A2 whoever the story names for the first time is more than a name', first > 60 && bare.length / first < 0.12, [first, bare.length, bare.slice(0, 4)]);
  T('A3 nothing failed quietly', !fails.length, fails.slice(0, 3));
  console.log('SUMMARY pass=' + pass + ' fail=' + fail); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('A0 ran: FAIL ' + e.stack.slice(0, 900)); process.exit(1); });
