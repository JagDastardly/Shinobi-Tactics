/* How far a person can go, and how fast. Aptitude says what comes naturally; walls stand between the grades;
   breakthroughs break them. grow() is the one gate every gain passes through. */
import { CLANS } from "../data/villages.js";
import { APT, POWERS, TRAITS, discFx, perkFx } from "../data/gifts.js";
import { houseFx, levels } from "../data/house.js";
import { NINDO } from "../data/nindo.js";
import { GRADES, gradeIdx, gradeTop } from "./grades.js";

export const KEYS = ["nin", "tai", "gen", "cha", "con", "spd", "str", "int"];
/* what a clan has said it is for */
export const CALLING_FX = { war: { atk: 4, def: 3 }, seal: { study: 0.12, learn: { int: 0.08 } } };
/* nobody in the family before you. A clan of your own wears it off over four generations: hard for whoever founds
   it, fair for their children, and gone after that */
export const common = (c) => (c.canonId ? 0 : c.clan === "Civilian-born" ? 1 : c.myClan && c.myClan.good && c.clan === c.myClan.name ? Math.max(0, 0.85 - (c.myClan.heirs || 0) * 0.3) : 0);
const halfOf = (c, k, of) => ((c.kin || {}).half && c.kin.half !== c.clan ? Math.round(of(c.kin.half) * 0.45) : 0);
/* what a clan is good at without trying. A clan of your own is good at what you said it would be */
export function bloodOf(c, k) { const own = c.myClan && c.clan === c.myClan.name && c.myClan.good; const half = (c.kin || {}).half, hx = half ? (CLANS.find((q) => q.n === half) || {}).b : null, add = hx ? Math.round((hx[k] || 0) * 0.45) : 0; if (own) return add + (own[0] === k ? 3 + Math.min(3, c.myClan.heirs || 0) * 2 : own[1] === k ? 2 + Math.min(3, c.myClan.heirs || 0) * 1.5 : 0) + (own.includes(k) ? 2 * (c.myClan.kg.ways || []).filter((w) => w === "wide").length : 0); const of = (n) => { const x = CLANS.find((q) => q.n === n); return x && x.b ? x.b[k] || 0 : 0; }; return of(c.clan) + halfOf(c, k, of); }
/* everything your traits, your house and your clan add up to */
export function fxOf(c) {
  const o = { pot: {}, learn: {}, study: 0, bear: 0, luck: 0, heal: 0, shun: 0, bond: 0, pay: 0, under: 0, late: false, fate: false }; const way = c.nindo && !c.nindo.broken && NINDO[c.nindo.id];
  (c.traits || []).map((t) => TRAITS[t.id] && TRAITS[t.id].fx[t.lv]).concat(houseFx(c), perkFx(c), discFx(c), way ? way.fx : null, CALLING_FX[(c.myClan || {}).doctrine]).forEach((f) => { if (!f) return; Object.entries(f).forEach(([k, v]) => { if (v && typeof v === "object") Object.entries(v).forEach(([q, n]) => { o[k][q] = (o[k][q] || 0) + n; }); else if (typeof v === "number") o[k] = (o[k] || 0) + v; else o[k] = v; }); });
  const near = bonds(c); if (near) { o.learn.all = (o.learn.all || 0) + Math.min(6, near) * 0.025; o.poise = (o.poise || 0) + Math.min(6, near); }
  return o;
}
/* the people who would come for you. They make you better, which is not why you keep them */
export function bonds(c) { const live = (p, n) => p && p.alive !== false && !p.dead && (p.rel || p.bond || 0) >= n; return (c.team || []).filter((t) => live(t, 70)).length + (live(c.sensei, 70) ? 1 : 0) + (live(c.rival, 70) ? 1 : 0) + (live(c.spouse, 60) ? 1 : 0) + (c.kids || []).filter((k) => live(k, 70)).length; }
export const aptOf = (c, k) => Math.max(-1, Math.min(3, (c.apt || {})[k] || 0));
export const COMMON = { reach: 8, pace: 0.12 };
/* how far a stat goes before it stops coming naturally */
export function potential(c, k, fx) {
  const f = fx || fxOf(c); const blood = Math.min(16, bloodOf(c, k) * 0.9) - Math.round(COMMON.reach * common(c));
  return Math.round(Math.max(18, Math.min(100, APT[aptOf(c, k)][2] + blood + (f.pot.all || 0) + (f.pot[k] || 0) + (aptOf(c, k) <= 0 ? f.under : 0) + (c.kin && c.kin.pot ? c.kin.pot : 0) - Math.min(24, Math.max(0, (c.age || 0) - primeEnds(c, k, f)) * 0.7))));
}
/* ---- age ----
   The body goes first, then the well, and the mind last of all. Work, a strong constitution and old blood
   slow it; doing nothing hurries it. The better you were, the more there is to lose. */
const AGE = { tai: 40, spd: 38, str: 42, nin: 54, cha: 56, con: 64, gen: 64, int: 70 }, LONG = { Uzumaki: 14, Senju: 8, Otsutsuki: 60 };
export const primeEnds = (c, k, fx) => AGE[k] + (LONG[c.clan] || 0) + Math.max(-6, Math.min(6, Math.round(((fx || fxOf(c)).heal || 0) * 1.5)));
/* points a year this stat loses at this age, living like this */
export function fading(c, k, fx) {
  const f = fx || fxOf(c), over = (c.age || 0) - primeEnds(c, k, f); if (over < 0) return 0; const y = c.yr || {}; let d = Math.min(2.2, 0.35 + over * 0.055); d *= 0.55 + (c.stats[k] || 0) / 110;
  if (((y.t || {})[k] || 0) >= 3) d *= 0.45; else if (!y.work && (y.left === undefined || y.left >= 3)) d *= 1.35; if (c.health < 45) d *= 1.2; return d;
}
/* one year of it. Returns the stats that fell a grade */
export function ageing(c) {
  const f = fxOf(c), fell = []; c.wear = c.wear || {}; KEYS.forEach((k) => { if (typeof c.stats[k] !== "number") return; const d = fading(c, k, f); if (!d) return; const at = (c.wear[k] || 0) + d, n = Math.floor(at); c.wear[k] = at - n; if (!n) return; const g = gradeIdx(c.stats[k]); c.stats[k] = Math.max(8, c.stats[k] - n); if (gradeIdx(c.stats[k]) < g) fell.push([k, GRADES[gradeIdx(c.stats[k])][0]]); }); return fell;
}
/* the rules a player may switch off, under More, Settings */
export const RULES = { fade: true };

/* the highest grade that is open: what you have broken through, what you already are, and what school opens for everybody */
export function openTo(c, k) { const b = c.bt || {}; const school = c.rank >= 2 || c.age >= 16 ? 2 : c.rank >= 1 || c.age >= 6 ? 1 : 0; return Math.max(school, (b.open || {})[k] || 0, gradeIdx(c.stats[k] || 0)); }
export const wallOf = (c, k) => gradeTop(openTo(c, k));
export const atWall = (c, k) => openTo(c, k) < GRADES.length - 1 && c.stats[k] >= wallOf(c, k);
const COST = [0, 0, 1, 1, 2, 3, 4, 6];
export function wallCost(c, k, fx) { const to = openTo(c, k) + 1; if (to >= GRADES.length) return 0; const base = COST[to]; return base + (GRADES[to][1] > potential(c, k, fx) + 4 ? Math.ceil(base / 2) : 0) + (to >= 4 && common(c) && levels(c) < 6 ? 1 : 0); }
/* n: what something would have given. Returns what it does give, before walls */
export function paceOf(c, k, fx) {
  const f = fx || fxOf(c); let m = 0.7 * Math.max(0.35, 1 + (f.learn.all || 0) + (f.learn[k] || 0) + aptOf(c, k) * 0.1); m *= 1 - COMMON.pace * common(c); if (f.late) m *= c.age < 20 ? 0.72 : 1.32;
  m *= c.age < 12 ? 0.85 : c.age <= 22 ? 1.35 : c.age <= 38 ? 1 : c.age <= 55 ? 0.85 : 0.7; const over = c.stats[k] - potential(c, k, f); if (over > 0) m *= Math.max(0.22, 0.55 - over * 0.012); return m;
}
/* how it is going, in a word */
export function paceWord(c, k) { const m = paceOf(c, k); return m >= 1.05 ? "Coming quickly" : m >= 0.68 ? "Coming steadily" : m >= 0.4 ? "Coming slowly" : "Coming very slowly"; }
export const studyPace = (c) => Math.max(0.5, 1 + fxOf(c).study);

/* before and after one action: every rise is slowed, stopped at the wall, and what is left over is kept */
export function grow(was, c, say) {
  if (!was || !was.stats || !c.stats || was.name !== c.name) return;
  let f = null; c.bt = c.bt || { n: 0, done: {}, open: {}, told: {} }; const B = c.bt; B.frac = B.frac || {}; B.strain = B.strain || {}; B.told = B.told || {}; B.open = B.open || {};
  KEYS.forEach((k) => {
    const a = was.stats[k] || 0, raw = (c.stats[k] || 0) - a; if (raw <= 0) { return; }
    f = f || fxOf(c); c.yr = c.yr || {}; c.yr.t = c.yr.t || {}; c.yr.t[k] = (c.yr.t[k] || 0) + raw; c.stats[k] = a; const wall = wallOf(c, k); const real = raw * paceOf(c, k, f) + (B.frac[k] || 0); const n = Math.floor(real); B.frac[k] = real - n;
    const to = Math.min(wall, a + n); c.stats[k] = Math.max(a, to); const left = a + n - c.stats[k]; if (left > 0) B.strain[k] = Math.min(9, (B.strain[k] || 0) + left);
    if (atWall(c, k) && B.told[k] !== wall) { B.told[k] = wall; if (openTo(c, k) >= 2 && say) say(k, wallCost(c, k, f)); }
  });
}
export function breakWall(c, k) {
  const B = c.bt; if (!B || !atWall(c, k)) return null; const cost = wallCost(c, k); if ((B.n || 0) < cost) return null; const to = openTo(c, k) + 1;
  B.n -= cost; B.used = (B.used || 0) + cost; B.open = B.open || {}; B.open[k] = to; const got = 1 + Math.floor(((B.strain || {})[k] || 0) * 0.7); if (B.strain) B.strain[k] = 0; c.stats[k] = Math.min(gradeTop(to), Math.max(c.stats[k] + 1, GRADES[to][1]) + got - 1); return { to: GRADES[to][0], cost };
}

/* ---- powers ---- */
export const powersOf = (c) => Object.keys(POWERS).map((id) => [id, POWERS[id].has(c)]).filter(([, v]) => v);
export const destinyOf = (c) => Math.max(1, Math.min(100, (c.destiny || 50) + fxOf(c).luck));
export function capacity(c) { const d = destinyOf(c), f = fxOf(c); return Math.max(1, Math.min(5, Math.max(c.bear0 || 0, 2 + (d >= 84 ? 1 : 0) + (d >= 97 ? 1 : 0) + Math.min(1, f.bear) + ((c.kin || {}).vessel || 0)))); }
/* can this body take one more? "full", "fate" or null when it can */
export function refuses(c, id) { if (c.canonId || POWERS[id].has(c)) return null; if (powersOf(c).length >= capacity(c)) return "full"; const need = POWERS[id].need || 0; if (need && destinyOf(c) < need && !c.oldFate && !(c.clan === "Otsutsuki" && id !== "six")) return "fate"; return null; }
/* every failure teaches something: the next attempt goes better */
export const worn = (c, id, odds) => Math.min(92, odds * (1 + 0.15 * Math.min(4, (c.tries || {})[id] || 0)));
export const tried = (c, id) => { c.tries = c.tries || {}; c.tries[id] = (c.tries[id] || 0) + 1; };
const NO = {
  full: { any: "It would not go in. There is no wall, and no pain, only the plain feeling of a full cup. Whatever you are already carrying is all you can carry.",
    beast: "The seal closed and slid straight off you. There is no room left in there.", sage: "The stillness came, stood at the edge of you, and found somebody already living there.", curse: "The mark flared, found no purchase, and faded like a burn.", gates: "The Fourth Gate is there. You can feel the shape of it. Your body has nothing left to pay with." },
  fate: { any: "Nothing answered. You understood, without being told, that nothing was ever going to.", eye: "The eyes stayed exactly as they were. Four people in history have had the others. You will not be the fifth.", six: "They are in you, and they are quiet, and that is all. Whatever the Sage had, it has not come looking for you.", tree: "It did not grow. It does not grow for everybody." },
};
/* ask before giving anybody a power. Says why not, once, and remembers */
export function door(c, L, id, quiet) {
  const why = refuses(c, id); if (!why) return true;
  if (!quiet && L) L.push({ txt: NO[why][id] || NO[why].any, k: "b" }); if (!quiet) c.refused = { ...(c.refused || {}), [id]: why }; return false;
}
