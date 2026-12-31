/* Who is who, behind the scenes. Everybody in a life has a number, and nobody is ever taken for somebody else because they are called the same.
     c.ids           { n: the last number that was given, k: a key of this life, of: { name: number } }. Handed on to an heir with the rest of the world
     openIds(c, l, soft)  once a year and when a life is opened: everybody in the list l has a number from now on, and every name that was ever given stays taken.
                     The names in soft (rolls, wanted lists) are only taken as long as they are there
     isTaken(n)      does anybody here, or in the histories, have this name
     own(n)          the name for somebody new. If it is taken, their number goes into the name itself, in signs that nobody can see. It reads the same everywhere, and
                     every place in the game that looks for somebody by name finds the right one
     plain(n)        the name without the number: for searching, for files, and for first names (core/text.js)
     idOf(c, n)      the number of somebody
     apart(c)        two people in an old life who already share a name get names of their own (systems/apart.js) */
const SIGNS = "\u2060\u2061\u2062\u2063", HIDDEN = /[\u2060-\u2063]+/g;
export const plain = (n) => (typeof n === "string" ? n.replace(HIDDEN, "") : n);
const write = (k) => { let s = ""; for (let x = k + 1; x > 0; x = Math.floor(x / 4)) s = SIGNS[x % 4] + s; return s; };
export const hiddenIn = (n) => { const m = typeof n === "string" && n.match(/[\u2060-\u2063]+/); return m ? [...m[0]].reduce((a, q) => a * 4 + SIGNS.indexOf(q), 0) - 1 : null; };
const story = new Set(), now = { k: null, n: 0, of: new Map(), stay: new Set() };
/* the names of the histories. Only the people they belong to have them (data/shinobi.js) */
export const keepFor = (l) => l.forEach((n) => { if (n) story.add(n); });
export const inStory = (n) => story.has(plain(n));
export const isTaken = (n) => now.of.has(n) || story.has(n);
/* somebody who is written down where openIds() does not look: a commander, a daimyo */
export const stay = (n) => { now.stay.add(n); return n; };
export const number = (n) => { if (!now.of.has(n)) { now.n += 1; now.of.set(n, now.n); } return now.of.get(n); };
export function own(n) {
  if (typeof n !== "string" || !n) return n; const p = plain(n); if (!isTaken(p)) { number(p); return p; }
  now.n += 1; const m = write(now.n), i = p.indexOf(" "), full = i < 0 ? p + m : p.slice(0, i) + m + p.slice(i); now.of.set(full, now.n); return full;
}
export function openIds(c, l, soft) {
  const o = c.ids && typeof c.ids === "object" && c.ids.of ? c.ids : { n: 0, k: Math.random().toString(36).slice(2, 9), of: {} };
  if (now.k !== o.k) { now.k = o.k; now.n = o.n || 0; now.of = new Map(Object.entries(o.of)); now.stay = new Set(Object.keys(o.of)); (c.usedNames || []).forEach((n) => { number(n); stay(n); }); delete c.usedNames; }
  l.forEach((n) => { if (typeof n === "string" && n) { number(n); stay(n); } }); (soft || []).forEach((n) => { if (typeof n === "string" && n) number(n); }); now.n = Math.max(now.n, o.n || 0); /* names that are not kept use up no number, unless it is written into them */ let last = o.n || 0; now.of.forEach((v, n) => { if (now.stay.has(n)) last = Math.max(last, v); const h = hiddenIn(n); if (h !== null) last = Math.max(last, h); }); c.ids = { n: last, k: o.k, of: Object.fromEntries([...now.stay].filter((n) => now.of.has(n)).map((n) => [n, now.of.get(n)])) };
}
export const idOf = (c, n) => ((c.ids || {}).of || {})[n] || null;
