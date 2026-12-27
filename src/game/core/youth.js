/* Looking younger than you are. In the story Tsunade does it: the face is a technique, and it is gone when her chakra is.
     TECH            what you have to know. Healers can learn it, and everybody of the Senju
     c.youth         { on, as }: kept up all year, and how old you want to look. It costs a little of your chakra in every fight, and it breaks when you are badly hurt
     shownAge(c)     how old you look today
     yearsOf(u)      somebody else: { real, shows }. Some healers, some Senju and some very strong people do it as well, and the vain ones more often.
                     It is always the same for the same name. Whoever feels or sees chakra well can tell (combat/insight.js, modals/inspect.jsx)
   No imports from systems, because pictures ask here */
export const TECH = "Face of Youth", YOUNGEST = 18, COST = 0.06, BREAKS = 25;
const hash = (s) => { let h = 5381; for (const x of String(s)) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
export const canHide = (c) => (c.jutsu || []).includes(TECH) && c.age > YOUNGEST + 7;
export const hides = (c) => !!(c && c.youth && c.youth.on && canHide(c) && !((c.health === undefined ? 100 : c.health) < BREAKS));
export const shownAge = (c) => (hides(c) ? Math.max(YOUNGEST, Math.min(c.age, Number.isFinite(c.youth.as) ? c.youth.as : 25)) : c.age);
export const chakraFor = (c) => (hides(c) ? 1 - COST : 1);
/* temperaments that care about what others think of them */
const VAIN = ["charming", "jealous", "greedy"], KNOWN = { tsunade: { born: 945, shows: 26 } };
/* p: { name, age, clan, spec, temper, lvl }. How old they look, or null if they do not hide it */
export function hiddenAge(p) {
  if (!p || !p.name || !(p.age >= 40)) return null; const last = String(p.name).split(" ").pop(), able = p.clan === "Senju" || last === "Senju" || /med/i.test(p.spec || "") || (p.lvl || 0) >= 74; if (!able) return null;
  const n = hash("youth:" + p.name) % 100, vain = VAIN.includes(p.temper); return n < (vain ? 55 : 16) ? 22 + (hash("as:" + p.name) % 12) : null;
}
/* somebody in a fight. Whoever is in the histories has their own years (data/ages.js) */
export function yearsOf(u, year, ages) {
  const k = u.key || u.look, K = KNOWN[k]; if (K && year) return { real: Math.max(8, year - K.born), shows: year - K.born >= 40 ? K.shows : Math.max(8, year - K.born) }; if (ages && ages[k]) return { real: ages[k], shows: ages[k] };
  const l = u.lvl || 30, r = hash("years of " + u.name) % 100 / 100, [a, b] = l < 28 ? [13, 18] : l < 45 ? [16, 30] : l < 62 ? [20, 44] : l < 76 ? [24, 56] : [28, 66], real = Math.round(a + (b - a) * r * (0.6 + r * 0.4)), h = hiddenAge({ name: u.name, age: real, spec: u.style === "guardian" || (u.kit || []).some((m) => m && m.kind === "heal") ? "med" : "", temper: u.temper, lvl: l }); return { real, shows: h || real };
}
export const about = (n) => (n < 20 ? String(n) : "about " + Math.round(n / 5) * 5);
