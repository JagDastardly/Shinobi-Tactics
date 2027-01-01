/* Years that something has taken off a life: the sixth and the seventh Gate, forbidden techniques, old damage that nobody has treated.
     c.lifespan   below zero by as many years as are gone      c.lostTo   what has taken them: { "the Gates": 3, "Baryon Mode": 6 }
   Nobody falls over dead because of it. Old age, and everything that comes with it, only begins that much earlier: whatever asks how old a body is asks bodyAge(c), and everything else asks c.age */
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const yearsWord = (n) => (n === 1 ? "a year" : (WORD[n] || n) + " years");
/* what using something costs, as it stands on its button. A part of a year adds up: 0.25 is a year for every four times */
export const costWord = (n) => (n >= 1 ? yearsWord(n) + " off your life, every time" : "a year off your life for every " + (WORD[Math.round(1 / n)] || Math.round(1 / n)) + " times you use it");
export const lostYears = (c) => Math.max(0, -((c && c.lifespan) || 0));
export const bodyAge = (c) => ((c && c.age) || 0) + lostYears(c);
/* of: what has done it, as it stands in a sentence ("the Gates") */
export function loseYears(c, n, of) { if (!(n > 0)) return; c.lifespan = Math.min(0, c.lifespan || 0) - n; if (of) c.lostTo = { ...(c.lostTo || {}), [of]: ((c.lostTo || {})[of] || 0) + n }; }
/* the same for something that only wears a body down: the parts of a year are kept in c.wornBy until they make a whole one. Returns how many whole years that was */
export function wearYears(c, n, of) { const W = { ...(c.wornBy || {}) }, all = (W[of] || 0) + n, whole = Math.floor(all + 1e-6), rest = Math.max(0, all - whole); if (rest > 1e-6) W[of] = rest; else delete W[of]; if (Object.keys(W).length) c.wornBy = W; else delete c.wornBy; loseYears(c, whole, of); return whole; }
/* some of them can be won back, by resting or with a good medic */
export function gainYears(c, n, of) { const k = Math.min(n, lostYears(c)); c.lifespan = -(lostYears(c) - k) || 0; if (of && c.lostTo && c.lostTo[of]) { const left = Math.max(0, c.lostTo[of] - k); c.lostTo = { ...c.lostTo, [of]: left }; if (!left) delete c.lostTo[of]; } return k; }
/* what has taken them, as a list for a sentence. Lives from before know only that it was something forbidden */
export function lostTo(c) { const l = Object.entries(c.lostTo || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]), known = l.reduce((a, q) => a + q[1], 0); if (lostYears(c) > known) l.push(["forbidden techniques", lostYears(c) - known]); return l; }
