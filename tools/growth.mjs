/* npm run growth: whole lives of people with different starts, using the time the game really gives, to see how strong an
   ordinary person gets and what a clan, a teacher and hard work add.
   node tools/growth.mjs [lives per row] [seed]   exits with 1 when a number is outside LIMITS */
import { g, born } from "./paths.mjs";
const { Na } = g, K = g.KEYS, R = () => Math.random(), N = +process.argv[2] || 200;
const act = (c, fn) => { const was = JSON.parse(JSON.stringify(c)), L = []; fn(L); Na.after(was, c, L); };
/* one more technique, from what is really open to them that year */
const learned = (c) => { const l = g.Kn.open(c); if (l.length) c.jutsu.push(l[(R() * l.length) | 0][0]); };
/* o.use: how much of the year they really use. o.sharp: 0 trains whatever, 1 always what pays best. o.mentor, o.house, o.set */
export function life(o) {
  const c = born(o.draft || {}, o.clan); c.at = {}; if (o.start) o.start(c); const fav = K.slice().sort((a, b) => g.potential(c, b) - g.potential(c, a)).slice(0, 3); c.specialty = null;
  for (let y = 1; y <= 60; y++) {
    c.year += 1; c.health = Math.max(c.health, 70);
    act(c, (L) => { c.age = y; if (y >= 6 && c.rank < 1) c.rank = 1; if (y >= 12 && c.rank < 2) c.rank = 2; if (y >= 15 && c.rank < 3 && g.power(c) >= 28 && R() < 0.5) c.rank = 3; if (y >= 20 && c.rank === 3 && g.power(c) >= 50 && R() < 0.3) c.rank = 4; if (y === 14) c.specialty = o.spec || "nin"; g.aging(c); if (o.mentor && y >= 12) c.sensei = { name: "Old Abe", rel: 80, alive: true }; else if (y === 12) c.sensei = { name: "A Teacher", rel: 45, alive: true }; if (c.clan !== "Civilian-born" && !c.myClan) c.clanRole = y < 16 ? "Untested" : y < 22 ? "Blooded" : o.sharp < 0.8 || y < 30 ? "Warrior" : "War Captain"; if (c.myClan) c.house = { rooms: { hearth: 1, dojo: Math.min(3, 1 + (c.myClan.heirs || 0)), wall: 1, archive: Math.min(3, c.myClan.heirs || 0) }, log: [], own: true, hurt: {} }; if (o.set) o.set(c, y); g.runYearly(c, L); });
    c.scenes = []; c.eyeAwake = null; c.dilemma = null; g.Tm.newYear(c); const t = c.time; let own = t.own + t.any, duty = t.duty; if (y < 4) { own = 0; duty = 0; }
    for (let i = 0; i < own; i++) { if (R() > o.use) continue; act(c, () => { const goal = R() < 0.55 + 0.4 * o.sharp ? fav : K, cand = goal.filter((k) => !g.atWall(c, k)), k = (cand.length ? cand : K)[(R() * (cand.length || 8)) | 0]; const l = g.REGIMENS.filter((q) => q.s[k] && q.min <= c.rank && !!q.kid === g.small(c) && (!q.spec || q.spec === c.specialty)).sort((p, q) => g.trainGain(c, q, k) - g.trainGain(c, p, k)); const r = l[o.sharp > R() ? 0 : (R() * l.length) | 0]; if (!r) return; c.yr = c.yr || {}; c.yr.reg = { ...(c.yr.reg || {}), [r.id]: ((c.yr.reg || {})[r.id] || 0) + 1 }; Object.keys(r.s).forEach((q) => { c.stats[q] = Math.min(100, c.stats[q] + g.trainGain(c, r, q) * (R() < 0.12 ? 2 : 1)); }); }); }
    if (c.rank >= 2) for (let i = 0; i < duty; i++) { if (R() > o.use) continue; act(c, () => { const pw = g.power(c), lvl = pw + (R() * 24 - 14), win = R() < 1 / (1 + Math.exp((lvl - pw) / 7 - 1.2)); Na.battleNote(c, { win, fled: !win && R() < 0.4, p: { hp: R() * 100, max: 100 }, e: { lvl } }); if (win) { c.wins += 1; c.missions += 1; const k = K[(R() * 8) | 0]; c.stats[k] = Math.min(100, c.stats[k] + 2 + ((R() * 3) | 0)); } }); }
    if (c.rank >= 2 && R() < 0.3 * o.use) learned(c); if (o.mentor && y > 12 && y < 26 && R() < 0.5) learned(c);
    for (let i = 0; i < 9; i++) { const k = fav.concat(K).find((q) => g.atWall(c, q) && g.wallCost(c, q) <= c.bt.n); if (!k) break; g.breakWall(c, k); } c.at[y] = g.power(c); c.top = c.top || {}; c.top[y] = Math.max(...K.map((q) => c.stats[q]));
  }
  return c;
}
const own = (gen) => (c) => { c.clan = "Mori"; c.myClan = { name: "Mori", good: ["nin", "spd"], heirs: gen - 1, kg: { name: "Mori Release", ways: [], stage: 1 }, members: [] }; c.kin = { pot: Math.min(12, (gen - 1) * 3) }; };
/* middle power at 40, [least, most], and how many in a hundred may ever reach A, S and SS */
const LIMITS = { "nobody, easygoing": [30, 44, 5, 0, 0], "nobody, ordinary": [40, 53, 18, 1, 0], "nobody, all in": [48, 60, 65, 3, 0], "nobody, with a mentor": [46, 60, 45, 3, 0], "old clan, ordinary": [55, 68, 100, 22, 0], "old clan, all in": [62, 75, 100, 60, 2], "old clan, all in, mentor": [66, 80, 100, 85, 4], "own clan, founder": [52, 66, 100, 20, 0], "own clan, 3rd generation": [62, 76, 100, 60, 2], "own clan, 5th, mentor": [70, 84, 100, 100, 20], "own clan, 8th, a great power": [76, 95, 100, 100, 85] }; const bad = [];
export const PEOPLE = {
  "nobody, easygoing": { use: 0.45, sharp: 0.2 }, "nobody, ordinary": { use: 0.75, sharp: 0.5 }, "nobody, all in": { use: 1, sharp: 1 }, "nobody, with a mentor": { use: 0.75, sharp: 0.5, mentor: 1 },
  "old clan, ordinary": { use: 0.75, sharp: 0.5, clan: "Hyuga" }, "old clan, all in": { use: 1, sharp: 1, clan: "Uchiha" }, "old clan, all in, mentor": { use: 1, sharp: 1, clan: "Uchiha", mentor: 1 }, "own clan, founder": { use: 1, sharp: 1, start: own(1) }, "own clan, 3rd generation": { use: 1, sharp: 1, start: own(3) }, "own clan, 5th, mentor": { use: 1, sharp: 1, start: own(5), mentor: 1 }, "own clan, 8th, a great power": { use: 1, sharp: 1, start: own(8), mentor: 1, set: (c, y) => { if (y === 28) { c.sage = true; c.stats.cha = Math.min(100, c.stats.cha + 10); c.stats.con = Math.min(100, c.stats.con + 6); } } },
};
if (process.argv[1] && process.argv[1].endsWith("growth.mjs")) {
  const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * p)], pc = (a, n) => Math.round((a.filter((x) => x >= n).length / a.length) * 100);
  console.log("who".padEnd(26), "power at 16, 20, 30, 40, 55 (middle)".padEnd(46), "best tenth at 40".padEnd(18), "ever A, S, SS, SSS");
  for (const [n, o] of Object.entries(PEOPLE).filter(([n]) => !process.env.ONLY || n.includes(process.env.ONLY))) { const l = Array.from({ length: N }, () => life(o)), at = (y) => l.map((c) => c.at[y]), best = l.map((c) => Math.max(...Object.values(c.at))); console.log(n.padEnd(26), [16, 20, 30, 40, 55].map((y) => (q(at(y), 0.5) + " " + g.grade(q(at(y), 0.5))).padEnd(8)).join(" ").padEnd(46), (q(at(40), 0.9) + " " + g.grade(q(at(40), 0.9))).padEnd(18), [60, 75, 88, 96].map((v) => pc(best, v) + "%").join("  "), "  best skill at 40:", g.grade(q(l.map((c) => c.top[40]), 0.5)));
    { const Q = LIMITS[n], m = q(at(40), 0.5); if (Q && (m < Q[0] || m > Q[1])) bad.push(n + ": " + m + " at 40, should be " + Q[0] + " to " + Q[1]); if (Q) [60, 75, 88].forEach((v, i) => { if (pc(best, v) > Q[2 + i]) bad.push(n + ": " + pc(best, v) + "% reach " + g.grade(v) + ", should be at most " + Q[2 + i] + "%"); }); } }
  if (bad.length) { console.log("\nOUTSIDE THE LIMITS\n  " + bad.join("\n  ")); process.exit(1); } console.log("\nall inside the limits");
}
