/* npm run children: how strong the young ones get, for ordinary people and for the most extreme ones we can build.
   node tools/children.mjs [lives per row]   exits with 1 when anybody is above what their age allows */
import { born, g } from "./paths.mjs";
import { life, PEOPLE } from "./growth.mjs";
const N = +process.argv[2] || 120, AGES = [6, 9, 12, 14, 16, 18, 20, 22];
/* somebody who was given everything at birth, has every teacher, and never rests */
const gifts = (c) => { g.KEYS.forEach((k) => { c.apt[k] = 3; c.stats[k] = Math.max(c.stats[k], 30); }); c.bt = c.bt || { n: 0, done: {}, open: {}, told: {} }; c.bt.n = 60; c.kin = { ...(c.kin || {}), pot: 14 }; };
const WHO = { ...Object.fromEntries(["nobody, ordinary", "old clan, all in", "old clan, all in, mentor"].map((n) => [n, PEOPLE[n]])),
  "every gift there is": { use: 1, sharp: 1, clan: "Uchiha", mentor: 1, start: gifts }, "every gift, and a host": { use: 1, sharp: 1, clan: "Uchiha", mentor: 1, start: (c) => { gifts(c); c.destiny = 98; c.beast = { id: 9, name: "x", tails: 9, stage: 3, rel: 80 }; if (!c.traits.some((t) => t.id === "prodigy")) c.traits.push({ id: "prodigy", lv: 1, xp: 0, y: 0, from: "birth" }); } }, "every gift, Otsutsuki": { use: 1, sharp: 1, clan: "Otsutsuki", mentor: 1, start: gifts } };
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))]; const bad = [];
console.log("overall power, middle life and strongest life (best single skill of any life)\n" + "who".padEnd(26) + AGES.map((a) => String(a).padStart(14)).join(""));
for (const [n, o] of Object.entries(WHO)) {
  const l = Array.from({ length: N }, () => life(o));
  console.log(n.padEnd(26) + AGES.map((a) => { const p = l.map((c) => c.at[a]), t = Math.max(...l.map((c) => c.top[a])), hi = Math.max(...p); if (l.some((c) => c.at[a] > g.Gr.mostAt(a, g.Gr.aheadOf(c) + 1.5))) bad.push(n + " at " + a + ": " + hi); if (l.some((c) => c.top[a] > Math.max(g.Gr.skillAt(a, g.Gr.aheadOf(c) + 1.5), 45))) bad.push(n + " at " + a + ", one skill: " + t); return (q(p, 0.5) + g.grade(q(p, 0.5)) + " " + hi + g.grade(hi) + " (" + t + ")").padStart(14); }).join(""));
}
console.log("the most, with no gift".padEnd(26) + AGES.map((a) => (g.Gr.mostAt(a) + g.grade(g.Gr.mostAt(a)) + " (" + g.Gr.skillAt(a) + ")").padStart(14)).join(""));
/* and how often it really happens: ordinary births, everybody trained as hard as they can be */
{ const M = N * 300; let far = 0, early = [], n = 0; for (let i = 0; i < M; i++) { const c = born({}, "Uchiha"); if (c.later) c.traits.push({ id: c.later.id, lv: 1 }); if (Math.random() < 0.02) c.beast = { stage: 1 }; if (g.Gr.aheadOf(c) < 3) continue; far += 1; if (n >= 400) continue; n += 1; const keep = { d: c.destiny, r: c.rareBorn, b: c.beast, t: c.traits, a: c.apt, s: c.stats }; const x = life({ use: 1, sharp: 1, clan: "Uchiha", mentor: 1, start: (q) => { q.destiny = keep.d; q.rareBorn = keep.r; q.beast = keep.b ? { id: 9, name: "x", tails: 9, stage: 1, rel: 60 } : null; q.traits = keep.t; q.apt = keep.a; q.stats = keep.s; } }); const a = Object.keys(x.at).map(Number).find((y) => x.at[y] >= 75); if (a && a < 17) early.push(a); }
  const rate = (early.length / Math.max(1, n)) * (far / M); console.log("\nborn three years ahead or more: " + (far / M * 100).toFixed(2) + " in 100 births. S before 17: " + (rate * 1000).toFixed(2) + " in 1,000, at " + (early.sort().join(", ") || "no age")); if (rate > 0.004) bad.push("S before 17 is too common: " + rate);
  const kid = [14, 16].map((a) => { let k = 0; for (let i = 0; i < 100000; i++) if (g.Gr.topAt({ name: "Aki " + i }, a, { clan: 1, by: 88 }) >= 75) k += 1; return a + ": " + k / 100; }).concat([14, 16].map((a) => { let k = 0; for (let i = 0; i < 100000; i++) if (g.Gr.topAt({ name: "Aki " + i, late: 1.5 }, a, { clan: 1, by: 88 }) >= 75) k += 1; return a + " after 1120: " + k / 100; })); console.log("students who could be S, in 1,000, by age  " + kid.join("   ")); }
if (bad.length) { console.log("\nTOO STRONG FOR THEIR AGE\n  " + bad.join("\n  ")); process.exit(1); } console.log("\nnobody is above what their age allows");
