/* How strong somebody who is not you can be at their age. One rule for everybody: your children, your students, the people of
   your clan, and the names on the village roll. Before 19.1 each of those counted up to 99 on its own, and a student of
   fourteen could end up above every Kage.
     shareAt(age)     how much of a whole life's strength somebody has by then, 0 to 1
     primeOf(p, o)    what they come to in the end. Most people come to about A or a little under, one in twelve to S, one in a
                      hundred to SS. It is settled by their name, so it never changes.  o.clan: raised in one. o.by: the power of whoever teaches them
     topAt, lift      the most they can be now, and a gain that stops there
     mostAt(age, ahead)   the most that anybody can be at that age, whoever they are and however it came about: you, your children,
                      a famous name, a stranger in court. Under 12 that is C, at 12 B, at 14 A, S from 17, SS from 19, SSS from 21
     aheadOf(p)       the exception, 0 to 5 years. A Generational Prodigy, a Jinchuriki, a great Destiny, old celestial blood, a late
                      era and plain chance each put a child some way ahead of their age. It takes several of them for an S at
                      fourteen, which is meant to be the story of a whole family. Never a five-year-old: it counts less the younger they are
     skillAt(age, ahead)  the same limit for one skill, which may be a grade ahead of the rest of them */
const YEARS = [[0, 0.05], [4, 0.13], [6, 0.2], [9, 0.33], [12, 0.45], [15, 0.59], [18, 0.71], [22, 0.83], [30, 0.95], [45, 1]];
export function shareAt(age) { const a = Math.max(0, age || 0); for (let i = 1; i < YEARS.length; i++) { const [x0, y0] = YEARS[i - 1], [x1, y1] = YEARS[i]; if (a <= x1) return y0 + ((a - x0) / (x1 - x0)) * (y1 - y0); } return 1; }
/* 0 to 1, the same for the same name every time */
export function talentOf(p) { let h = 2166136261; for (const ch of String((p && p.name) || "somebody")) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function primeOf(p, o = {}) { const q = talentOf(p), over = (from, most) => Math.max(0, (q - from) / (1 - from)) * most; return Math.min(96, 42 + 21 * q + over(0.85, 12) + over(0.985, 14) + (o.clan ? 4 : 0) + Math.min(5, (o.by || 0) / 18)); }
const MOST = [[0, 6], [4, 16], [6, 24], [9, 36], [11, 44], [12, 50], [13, 56], [14, 62], [16, 73], [17, 78], [18, 86], [19, 91], [20, 95], [21, 100]];
const along = (T, a) => { for (let i = 1; i < T.length; i++) { const [x0, y0] = T[i - 1], [x1, y1] = T[i]; if (a <= x1) return y0 + ((a - x0) / (x1 - x0)) * (y1 - y0); } return T[T.length - 1][1]; };
const older = (age, ahead) => { const a = Math.max(0, age), n = Math.max(0, Math.min(5, ahead || 0)); return a + n * Math.min(1, a / 12); };
export const mostAt = (age, ahead) => (typeof age !== "number" ? 100 : Math.round(along(MOST, older(age, ahead))));
export const skillAt = (age, ahead) => { if (typeof age !== "number" || age >= 20) return 100; const a = older(age, ahead); if (age < 18 && a >= 18) return Math.min(95, a >= 19 ? 95 : 91); return a >= 20 ? 100 : a >= 19 ? 95 : a >= 18 ? 91 : Math.min(87, Math.round(along(MOST, a)) + 14); };
/* what is known by now makes the young better than their grandparents were: nothing before 1010, then a little, then a little more */
export const lateBy = (year) => ((year || 0) >= 1120 ? 1.5 : year >= 1060 ? 1 : year >= 1010 ? 0.5 : 0);
export function aheadOf(p) {
  if (!p) return 0; let n = 0; const has = (l) => (l || []).some((t) => (t.id || t) === "prodigy"); if (p.beast || p.host) n += 1 + (((p.beast || {}).stage || 0) >= 2 ? 0.5 : 0); if (p.rareBorn) n += 2; if (has(p.traits) || has((p.gift || {}).traits)) n += 1.5;
  if (p.stats) { n += (p.clan === "Otsutsuki" ? 1.5 : 0) + ((p.destiny || 50) >= 97 ? 1 : (p.destiny || 50) >= 90 ? 0.5 : 0) + ((p.kin || {}).pot >= 9 ? 0.5 : 0) + (p.canonId ? 2 : 0) + lateBy(p.year); }
  else { const q = talentOf(p); n += (q > 0.9995 ? 5 : q > 0.998 ? 3.5 : q > 0.985 ? 1 : 0) + (/ Otsutsuki$/.test(p.name || "") ? 1.5 : 0) + (p.late || 0); }
  return Math.min(5, n);
}
/* how much of their best the exceptional ones have already: the names people write books about are there at twenty. by: the age it is all there */
const RISE = [[0, 0.05], [6, 0.24], [9, 0.4], [12, 0.6], [13, 0.68], [15, 0.8], [17, 0.9], [20, 1]];
export const riseAt = (age, by) => along(RISE, (Math.max(0, age || 0) * 20) / (by || 20));
export const topAt = (p, age, o) => { const n = aheadOf(p); return Math.min(mostAt(age, n), Math.round(primeOf(p, o) * shareAt(n && age < 20 ? older(age, n) : age))); };
/* what somebody has learned at the Academy counts here (p.gift, systems/school.js) */
export function lift(p, n, age, o) { const top = Math.min(mostAt(age, aheadOf(p)), Math.round(topAt(p, age, o) * (typeof p.gift === "number" ? p.gift : 1))), was = p.pw || 0; p.pw = was > top + 4 ? top : Math.max(was, Math.min(top, was + n)); return p.pw; }
/* a student is twelve when you are given them. Anybody who was written down with an age has that one */
export const studentAge = (c, st) => (typeof st.age === "number" ? st.age : st.year ? 17 + Math.max(0, c.year - st.year) : 12 + (c.studentYears || 0));
