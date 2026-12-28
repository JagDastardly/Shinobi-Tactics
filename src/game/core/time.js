/* A year, and who gets it. Duty is missions, war, office and the law. Your own time is training and study.
   People is family, friends, squads and students. Spare goes to whoever asks first.
   Duty eats into everything when it runs out, the way it does. People can have your own time. Training can only
   ever have its own and the spare: that is what stops a year of nothing else. */
export const TIME = { duty: ["Duty", "Missions, war, office and the law. When these run out, it uses the others."], own: ["Training", "Training and study. They use your Training actions first, and then the Spare ones."], people: ["People", "Family, friends, your squad, your students and the people in your village. They can use your Training actions too."], any: ["Spare", "Can be used for anything. They are taken when the actions of one kind have run out."] };
const ORDER = { duty: ["duty", "any", "own", "people"], own: ["own", "any"], people: ["people", "any", "own", "duty"], any: ["any", "duty", "own", "people"] };
/* how a year divides, from who you are. Nothing before four: there is nothing yet that a year could go on.
   Whatever is given here must have something to spend it on at that age. tests/years.cjs checks */
export function shareOf(c) {
  const home = (c.spouse && c.spouse.alive !== false ? 1 : 0) + ((c.kids || []).some((k) => !k.dead && k.age < 16) ? 1 : 0); const lead = c.rank >= 6 && !c.retired || c.founded || (c.iron && c.iron.seated);
  if (c.age < 4) return { duty: 0, own: 0, people: 0, any: 0 }; if (c.age < 6) return { duty: 0, own: 1, people: 1, any: 0 }; if (c.rank < 2 && c.age < 16) return { duty: 0, own: 3, people: 2, any: 0 };
  if (lead) return { duty: 4, own: 1, people: 3 + Math.min(1, home), any: 2 }; if (c.rogue) return { duty: 2, own: 2, people: 2 + Math.min(1, home), any: 2 };
  if (c.retired || c.age >= 65) return { duty: 1, own: 2, people: 4, any: 1 };
  /* players of 21 were always one action short of what they had wanted to do: people have more time for each other, and two actions go wherever they are needed */
  return { duty: c.rank >= 5 ? 3 : 2, own: 2, people: (c.rank >= 4 ? 4 : 3) + (home > 1 ? 1 : 0), any: 2 };
}
const sum = (t) => t.duty + t.own + t.people + t.any;
/* more time than the year gives everybody: (c) => { kind: n } or null. systems/masteries.js adds to it */
export const TIME_BONUS = [];
export const bonusOf = (c) => TIME_BONUS.reduce((a, f) => { const b = f(c); if (b) Object.keys(b).forEach((k) => { a[k] = (a[k] || 0) + b[k]; }); return a; }, {});
export function newYear(c) { c.time = shareOf(c); const b = bonusOf(c); Object.keys(b).forEach((k) => { c.time[k] += b[k]; }); c.actions = sum(c.time); c.timeFull = { ...c.time }; }
/* anything that set the count directly, an older save among them, still adds up */
export function timeOf(c) {
  const t = { duty: 0, own: 0, people: 0, any: 0, ...(c.time || {}) }; let d = Math.max(0, c.actions || 0) - sum(t); if (d > 0) t.any += d; for (const k of ["duty", "people", "own", "any"]) { if (d >= 0) break; const n = Math.min(t[k], -d); t[k] -= n; d += n; } return t;
}
/* which action it would take now, in words: Duty comes first for a mission, and Spare or another kind when there is none left */
export const costWord = (c, kind) => { const k = ORDER[kind || "duty"].find((q) => timeOf(c)[q] > 0); return k ? "1 " + TIME[k][0] + " action" : "No actions left"; };
export const hasTime = (c, kind) => !!(c.cheats && c.cheats.infActions) || ORDER[kind].some((k) => timeOf(c)[k] > 0);
export function spendTime(c, kind) { const t = timeOf(c), k = ORDER[kind || "duty"].find((q) => t[q] > 0); if (k) { t[k] -= 1; c.did = { ...(c.did || {}), [kind || "duty"]: ((c.did || {})[kind || "duty"] || 0) + 1 }; } c.time = t; c.actions = k ? sum(t) : (c.actions || 0) - (kind === "own" ? 0 : 1); return !!k; }
