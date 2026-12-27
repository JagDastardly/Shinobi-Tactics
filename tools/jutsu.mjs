/* npm run jutsu: how many techniques people know at each age, and how well they do them, by the way they spend their time.
   node tools/jutsu.mjs [lives per row]   exits with 1 when a number is outside LIMITS */
import { g, born } from "./paths.mjs";
const R = () => Math.random(), N = +process.argv[2] || 60, { Pr, Pc, Tm, MOVES } = g, AGES = [12, 14, 16, 20, 25, 30, 40, 55];
/* how the Training actions of a year are used: learn, drill, skill. fights: how often they fight in a year. shop: buys a scroll in some years */
const WAYS = { "Learns a lot": { learn: 0.6, drill: 0.15, fights: 3, shop: 0.4 }, "Perfects a few": { learn: 0.2, drill: 0.6, fights: 3, shop: 0.1 }, "A bit of everything": { learn: 0.35, drill: 0.3, fights: 3, shop: 0.2 }, "Fights and never trains them": { learn: 0.1, drill: 0, fights: 5, shop: 0.1 }, "Has no plan": { learn: 0.2, drill: 0.2, fights: 1.5, shop: 0.05, use: 0.5 } };
export function life(o, clan) {
  const c = born({}, clan || "Civilian-born"), L = []; c.at = {}; c.jl = {}; c.specialty = null; c.team = [{ name: "Aiko Mori", rel: 60, alive: true }, { name: "Ren Sato", rel: 60, alive: true }]; c.sensei = { name: "Goro Abe", rel: 60, alive: true };
  for (let y = 5; y <= 55; y++) {
    c.age = y; c.year += 1; c.yr = {}; c.rank = y < 6 ? 0 : y < 12 ? 1 : y < 15 ? 2 : y < 22 ? 3 : 4; if (y === 13) c.specialty = "nin"; if (y === 8 && !c.natures.length) c.natures = ["Fire"]; if (y === 18) c.natures = [...new Set(c.natures.concat(["Wind"]))]; g.KEYS.forEach((k) => { const top = 20 + Math.min(1, (y - 5) / 25) * (["nin", "con", "cha"].includes(k) ? 50 : 32); c.stats[k] = Math.round(top); });
    Tm.newYear(c); const own = c.time.own + (R() < 0.6 ? c.time.any : 0); g.runYearly(c, L); c.scenes = [];
    if (c.rank >= 1) { if (!c.study) { const l = g.Kn.open(c, {}).map((q) => q[0]).filter((n) => ["nin", "gen", "buff"].includes(MOVES[n].kind) || R() < 0.3); if (l.length) c.study = { name: l[(R() * l.length) | 0], put: c.spare_study || 0, since: c.year }; } }
    for (let i = 0; i < own; i++) { if (R() > (o.use || 0.9)) continue; const r = R(); if (r < o.learn && c.rank >= 1) { const l = g.Kn.open(c, {}).map((q) => q[0]); const n = c.study ? c.study.name : l[(R() * l.length) | 0]; if (n) Pr.studyOn(c, L, n, 1); } else if (r < o.learn + o.drill) { const l = g.loadOf(c), n = l.slice(0, 3).filter((q) => Pc.nextAt(q, Pc.levelOf(c, q)) && Pc.levelOf(c, q) < Pc.capOf(c, q))[0] || l[0]; if (n) Pr.drill(c, L, n); } }
    if (c.rank >= 2) { for (let i = 0; i < o.fights; i++) { const l = g.loadOf(c), cast = {}; for (let k = 0; k < 3; k++) { const n = l[(R() * R() * l.length) | 0]; if (n) cast[n] = (cast[n] || 0) + 1; } Pr.fromFight(c, L, { win: true, cast, e: { lvl: 45 } }); if (R() < 0.6) Pr.scrollFrom(c, L, ["D", "C", "B", "A"][Math.min(3, c.rank - 1)], "x"); while ((c.scrolls || []).length) { if (Pr.canRead(c, c.scrolls[0].n)) Pr.readScroll(c, L, 0); else c.scrolls.shift(); } }
      if (R() < 0.5) Pr.withSquad(c, L, g.loadOf(c), c.team, () => {}, () => []); if (R() < o.shop) { const l = g.Kn.open(c, {}).map((q) => q[0]); if (l.length) c.jutsu.push(l[(R() * l.length) | 0]); } }
    (c.jutsu || []).forEach((n) => { while (Pc.waiting(c, n)) { const l = Pc.upgradesOf(n).filter((u) => !(Pc.rowOf(c, n).u || []).includes(u)); if (!Pc.choose(c, n, l[(R() * l.length) | 0])) break; } });
    if (AGES.includes(y)) { const k = [...new Set(c.jutsu || [])].filter((n) => MOVES[n]), lv = k.map((n) => Pc.levelOf(c, n)); c.at[y] = [k.length, lv.filter((q) => q >= 3).length, lv.filter((q) => q >= 5).length, Math.max(0, ...g.loadOf(c).map((n) => Pc.levelOf(c, n)))]; }
  } return c;
}
/* known at 12, 16, 20 and 30: [least, most] for the row in the middle. The reasons are in docs/V22.md */
const LIMITS = { 12: [3, 9], 16: [6, 16], 20: [10, 24], 30: [18, 42] };
if (process.argv[1] && process.argv[1].endsWith("jutsu.mjs")) {
  const bad = [], mid = (l) => l.sort((a, b) => a - b)[l.length >> 1]; console.log("known / skilled / perfected at the age of".padEnd(42) + AGES.map((a) => String(a).padEnd(12)).join(""));
  for (const [n, o] of Object.entries(WAYS)) { const l = Array.from({ length: N }, () => life(o)); console.log(n.padEnd(42) + AGES.map((a) => [0, 1, 2].map((i) => mid(l.map((c) => c.at[a][i]))).join(" / ").padEnd(12)).join("")); if (n === "A bit of everything") Object.entries(LIMITS).forEach(([a, [x, y]]) => { const m = mid(l.map((c) => c.at[a][0])); if (m < x || m > y) bad.push(m + " techniques at " + a + ", should be " + x + " to " + y); }); }
  if (bad.length) { console.log("\nOUTSIDE THE LIMITS\n  " + bad.join("\n  ")); process.exit(1); } console.log("\nall inside the limits");
}
