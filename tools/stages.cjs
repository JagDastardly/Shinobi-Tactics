/* npm run stages: how much comes to somebody by itself at each time of a life, and how much of it is only there at that time.
   Whole years without a browser (tests/lib/years.cjs), every question is answered. Hunts and what somebody does on their own are not counted.
   node tools/stages.cjs [lives per row] */
const { load, person, runner } = require('../tests/lib/years.cjs'), LIVES = +process.argv[2] || 20, YEARS = 20, V = ['konoha', 'kiri', 'kumo', 'suna', 'iwa'];
(async () => {
  const g = await load('export * as Sc from "./systems/scenes.js"; export { initVillage } from "./world/village.js"; export { buildLine, kageOrdinal, kageWordFor } from "./world/kagelines.js"; export { leave } from "./systems/darkCalls.js";'); console.warn = () => {};
  const seat = (c) => { const v = g.VILLAGES.find((q) => q.id === c.village), ln = c.line[c.village] || (c.line[c.village] = g.buildLine(c, c.village)); if (ln.current) ln.past.push({ ...ln.current, to: c.year - 1 }); ln.current = { id: null, name: c.name, from: c.year, term: 999, player: true }; c.rank = 6; c.rankName = g.kageOrdinal(ln) + ' ' + g.kageWordFor(c, c.village); c.vil = null; g.initVillage(c, v.name, g.kageWordFor(c, c.village)); c.kages[c.village] = { named: null, name: c.name, title: c.rankName }; };
  /* [name, first age, how many years, rank, what has happened first, what stays true] */
  const STAGES = [
    ['a child of 6 to 11', 6, 6, 1], ['a Genin of 12 to 15', 12, 4, 2], ['a Chunin of 16 to 22', 16, 7, 3], ['a Jonin of 25 to 34', 25, 10, 4], ['a Jonin of 40 to 49', 40, 10, 4], ['a Jonin Commander', 35, 10, 5],
    ['a Kage', 35, 10, 4, seat, (c) => { c.standing = Math.max(80, c.standing); }], ['a missing-nin', 25, 10, 4, (c) => g.leave(c, [], 'They had refused an order.', {}), (c) => { c.rogue = true; }], ['somebody of 55 to 64', 55, 10, 4], ['somebody of 70 to 79', 70, 10, 4],
  ];
  const live = (i, [, from, span, rank, first, stays], K) => {
    const c = person(g, { era: 'naruto', year: 950 + (i * 7) % 50, village: V[i % 5], age: from, rank, i }), r = runner(g, c, 1); if (first) first(c);
    for (let y = 0; y < YEARS; y++) {
      Object.assign(c, { health: 95, dilemma: null, jail: null, alive: true, age: from + (y % span) }); c.birthYear = c.year - c.age; if (stays) stays(c); r.year(); c.alive = true;
      for (let n = 0; n < 5; n++) { const s = g.Sc.currentScene(c); if (!s) break; const k = s.k.replace(/:?\d+$/, ''), l = g.Sc.answersOf(c, s, g.Sc.personOf(c, s.name)); K[k] = (K[k] || 0) + 1; g.Sc.answerScene(c, [], s, l.length ? (y + n) % l.length : 0); c.sceneOut = null; c.feudCall = null; c.fightCall = null; }
      c.scenes = [];
    }
  };
  const all = STAGES.map((s) => { const K = {}; for (let i = 0; i < LIVES; i++) live(i, s, K); return K; }), sum = (K) => Object.values(K).reduce((a, b) => a + b, 0);
  console.log(''.padEnd(24), 'questions a year'.padEnd(18), 'kinds'.padEnd(7), 'only at this time');
  STAGES.forEach((s, j) => { const K = all[j], own = Object.keys(K).filter((k) => !all.some((q, i) => i !== j && q[k])); console.log(s[0].padEnd(24), (sum(K) / YEARS / LIVES).toFixed(2).padEnd(18), String(Object.keys(K).length).padEnd(7), Math.round(100 * own.reduce((a, k) => a + K[k], 0) / Math.max(1, sum(K))) + '%', own.sort((a, b) => K[b] - K[a]).slice(0, 6).join(', ')); });
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
