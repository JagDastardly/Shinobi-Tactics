/* Who comes to the funeral: people who are alive, free, at home and close enough. Somebody who hated you may stand at the gate.
     mourners(c)   { l: [the people, closest first], n: how many come, foe, t: what is said about it }
   It is worked out from the life as it is, so it says the same whenever the page is opened (screens/farewell.jsx) */
import { firstName } from "../core/text.js";
import { NAMED } from "../data/shinobi.js";
import { everybody } from "./people.js";

const GONE = ["held", "away", "lost", "rogue", "down", "dead"], hash = (t) => [...String(t)].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7);
const CLOSE = [[/^Your (wife|husband)/, 130], [/^Your former (wife|husband)$/, 40], [/^Your (son|daughter)$/, 118], [/^Your (mother|father)$/, 88], [/-in-law$/, 44], [/^Your (brother|sister)$/, 80], [/teammate|sensei/, 34], [/student/i, 30], [/^Your crush$|rival/, 26], [/friend/i, 24]];
const relOf = (x) => (typeof x.p.rel === "number" ? x.p.rel : typeof x.p.bond === "number" ? x.p.bond : null);
const list = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
export function mourners(c) {
  const F = firstName(c.name), all = Object.values(everybody(c)).filter((x) => x.alive && !x.line && !x.court && x.p && x.n !== c.name && (x.age === null || x.age >= 4) && !GONE.includes(x.p.st || x.st || "") && !(x.p.rogue && !c.rogue) && (x.vid || c.village) === c.village);
  const hates = (x) => x.p.rv && x.p.rv.k === "nemesis" && !x.p.rv.over, worth = (x) => { const r = relOf(x), a = Math.max(0, ...CLOSE.filter(([q]) => (x.as || []).some((t) => q.test(t))).map(([, n]) => n), x.fam ? (x.far ? 34 : 70) : 0); return a + (r === null ? 6 : (r - 30) * 0.62); };
  const l = all.filter((x) => !hates(x)).map((x) => [worth(x), x]).filter(([w, x]) => w >= (c.rogue ? 74 : 40) && !(relOf(x) !== null && relOf(x) < 20 && !x.fam)).sort((a, b) => b[0] - a[0]).map(([, x]) => x).slice(0, c.rogue ? 2 : 60);
  const foe = Object.values(everybody(c)).filter((x) => x.alive && x.p && hates(x) && !["held", "down"].includes(x.p.st || "")).sort((a, b) => (b.p.rv.heat || 0) - (a.p.rv.heat || 0))[0] || null, at = foe && !c.rogue && hash(c.name + foe.n) % 100 < 45 ? foe : null;
  const n = l.length, first = l.slice(0, 3).map((x) => (Object.values(NAMED).some((z) => z.name === x.n) || !x.fam ? x.n : firstName(x.n))), pet = !c.rogue && (c.keep || {}).dog && (c.keep || {}).sp === "dog" ? c.keep.dog : null;
  const t = c.rogue ? (n ? "There was no funeral. " + list(first.slice(0, 2)) + " came to the grave at night, when nobody could see it." : "There was no funeral, and nobody knows who put the stone there.")
    : n && ((c.rank || 0) >= 6 || c.founded) ? list(first) + " stood in the first row at the funeral of " + F + ". Behind them stood so many people that the street was closed until the evening."
    : !n ? "Nobody came to the funeral of " + F + "." : n <= 3 ? list(first) + " came to the funeral of " + F + "." : list(first) + " stood in the first row, and " + (n - first.length) + " " + (n - first.length === 1 ? "other person" : "others") + " came to the funeral of " + F + " as well.";
  return { l, n, foe: at, t: t + (pet && n ? " " + pet.n + " lay next to the stone until it was dark." : "") + (at ? " " + at.n + " stood at the gate, and left before it was over." : "") };
}
