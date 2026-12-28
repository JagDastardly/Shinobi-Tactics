/* The Academy of a village, and what it makes of the children who are in it.
   How good it is moves with what happens: a law that sends children out at nine, a war that needs the teachers, a reform, a fire, money, and people who help. Whoever learned there in good years is stronger for the rest of their life, and fewer of them are left without a squad (systems/beginnings.js).
     c.school = { [village]: { q: 0 to 100, y: { year: q }, why: [{ y, n, t, me }] } }. A village in which nothing has happened is not in it, and stands at an ordinary level
     schoolOf(c, vid)       how good it is now, 0 to 100            wordOf(q)    in one word
     classOf(c, vid, b)     what the children born in that year have had from it, -1 to 1: the mean of the years in which they were six to eleven
     giftOf(c, vid, b)      by how much it changes their strength: 0.93 to 1.07
     raise(c, vid, n, t, me)   something has changed it. me: you did            pullsOf(c, vid)   what pulls it up or down every year
     kidsThere(c)           the children there whom you know            helpOut, giveMoney   what you can do (modals/school.jsx)
   A child whom you have taught or helped can be among the three Genin whom you are given years later (systems/pupils.js), and brings along what they have learned */
import { VILLAGE_FOUNDED } from "../data/founded.js";
import { P, cl, money, pick } from "../core/helpers.js";
import { hasTime, spendTime } from "../core/time.js";
import { recordsOf } from "../core/records.js";
import { talentOf } from "../core/grown.js";
import { tie, web } from "../core/web.js";
import { firstName } from "../core/text.js";
import { eraOf } from "../data/shinobi.js";
import { greatWarAt } from "../world/kagelines.js";
import { instOf } from "../world/institutions.js";
import { atWarWith } from "../world/lands.js";
import { remember } from "../world/memory.js";
import { ageWord, gradAge } from "./gradlaw.js";
import { ask, onHeir, onYear, provide } from "./registry.js";

const hash = (s) => { let h = 7; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
/* an ordinary year: every village has better and worse decades, and a great war takes the teachers away */
export const usual = (vid, y) => { if (y < (VILLAGE_FOUNDED[vid] || 0)) return 40; const g = greatWarAt(y); return 50 + (hash(vid + Math.floor(y / 10)) % 17) - 8 - (g && g.sides.flat().includes(vid) ? 14 : 0); };
export const schoolOf = (c, vid) => { const s = (c.school || {})[vid || c.village]; return s ? s.q : usual(vid || c.village, c.year); };
export const inYear = (c, vid, y) => { const s = (c.school || {})[vid]; return s && s.y && s.y[y] !== undefined ? s.y[y] : usual(vid, y); };
export function classOf(c, vid, b) { let n = 0, t = 0; for (let y = b + 6; y <= b + 11 && y <= c.year; y++) { t += inYear(c, vid, y); n += 1; } return n ? Math.max(-1, Math.min(1, (t / n - 50) / 50)) : 0; }
export const giftOf = (c, vid, b) => 1 + classOf(c, vid, b) * 0.07;
export const wordOf = (q) => (q < 26 ? "Falling apart" : q < 42 ? "Poor" : q < 58 ? "Ordinary" : q < 76 ? "Good" : "Excellent");
export function pullsOf(c, vid) {
  const v = vid || c.village, out = [], age = gradAge(c, v), I = instOf(c, v, true), creed = I && I.academy ? I.academy.p : 1, g = greatWarAt(c.year), war = atWarWith(c, v).length > 0 || (v === c.village && !!c.war) || !!(g && g.sides.flat().includes(v));
  if (age < 11) out.push({ n: (age - 12) * 5, t: "Children have to graduate at " + ageWord(age) }); else if (age > 12) out.push({ n: (age - 12) * 5, t: "Nobody graduates before they are " + ageWord(age) }); if (creed === 2) out.push({ n: 6, t: "The teachers want children to think first" }); if (creed === 0) out.push({ n: -5, t: "The village wants soldiers, and quickly" });
  if (war) out.push({ n: -12, t: "Many teachers are in the war" }); if (v === c.village && c.vil && (c.vil.decrees || []).includes("academy")) out.push({ n: 10, t: "Your reform" }); return out;
}
const goal = (c, v) => cl(usual(v, c.year) + (greatWarAt(c.year) && greatWarAt(c.year).sides.flat().includes(v) ? 14 : 0) + pullsOf(c, v).reduce((s, q) => s + q.n, 0));
export function stand(c, vid) { const S = (c.school = c.school || {}), v = vid || c.village; return S[v] || (S[v] = { q: Math.round(goal(c, v)), y: {}, why: [] }); }
export function raise(c, vid, n, t, me) { const v = vid || c.village; if (!v || eraOf(c).hideVillages) return 0; const s = stand(c, v), was = s.q; s.q = Math.round(cl(s.q + n * (n > 0 ? Math.max(0.25, (104 - s.q) / 60) : 1)) * 10) / 10; s.y[c.year] = Math.round(s.q); s.why = (s.why || []).concat([{ y: c.year, n: Math.round((s.q - was) * 10) / 10, t, ...(me ? { me: 1 } : {}) }]).slice(-14); return s.q - was; }
provide("school", (c, vid, n, t, me) => raise(c, vid, n, t, me));
/* what has moved it lately, the newest first */
export const whyOf = (c, vid) => { const s = (c.school || {})[vid || c.village]; return ((s && s.why) || []).filter((q) => c.year - q.y <= 8).slice().reverse(); };

/* ---------- the children ---------- */
/* o: { n, g, age, r: their record, x: who they are to you }. A: everybody (systems/people.js) */
export function kidsThere(c, A) {
  const top = Math.max(11, gradAge(c) - 1); return Object.values(A || ask("everybody", c) || {}).filter((x) => x.alive && !x.id && !x.line && !x.court && typeof x.age === "number" && x.age >= 6 && x.age <= top && (x.vid || c.village) === c.village).map((x) => { const r = recordsOf(c, x.n)[0]; return r && !(r.rank >= 2) && r.path !== "civilian" && !r.plain && !r.trade && !r.job && !r.grad && !(typeof r.rank === "number" && r.rank < 1) ? { n: x.n, g: x.g, age: x.age, r, x } : null; }).filter(Boolean).sort((a, b) => Number(!!b.x.fam) - Number(!!a.x.fam) || (b.r.help || 0) - (a.r.help || 0) || b.age - a.age);
}
const howOf = (c, k) => talentOf({ name: k.n }) * 72 + classOf(c, c.village, c.year - k.age) * 18 + (k.r.help || 0) * 9 + 6;
export const HOW = [[74, "Far ahead of the others"], [48, "Does well"], [24, "Keeps up with the others"], [-99, "Finds it hard"]];
export const doing = (c, k) => { const v = howOf(c, k); return HOW.find((q) => v >= q[0])[1]; };
/* how much stronger help makes somebody, for good */
const helped = (c, k) => { const r = k.r; r.help = (r.help || 0) + 1; if (k.x.fam && r.trained !== undefined) r.lift = Math.min(1.1, (r.lift || 1) + 0.015); else r.gift = Math.min(1.12, (typeof r.gift === "number" ? r.gift : 1) + 0.015); };
const HELPED = [["had been practicing the seals in the wrong order", "how to split the breath for a clone"], ["could not throw straight, because the knives were too heavy", "how to hold a lighter one"], ["was afraid of the water, and did not want to say so", "how to stand on it"], ["had stopped asking questions, because the others laughed", "how to read a scroll without help"], ["had never won at sparring", "how to fall without getting hurt"]];
export const helpBlock = (c) => (c.rank < 2 ? "You are at the Academy yourself" : (c.yr || {}).school === c.year ? "Once a year" : !hasTime(c, "people") ? "No People actions left this year" : null);
export function helpOut(c, L, n, A) {
  if (helpBlock(c)) return false; spendTime(c, "people"); (c.yr = c.yr || {}).school = c.year; raise(c, c.village, 2.4, "You helped there", 1); let l = kidsThere(c, A), k = l.find((q) => q.n === n) || null;
  if (!k && !l.length) { const x = ask("newKid", c); if (x) { l = kidsThere(c); k = l.find((q) => q.n === x) || null; } } if (!k) k = l.length ? pick(l) : null; if (!k) { P(L, "You helped at the Academy for a week, with the lessons that nobody else wants to give.", "g"); return true; }
  const [was, now] = pick(HELPED), he = k.g === "f" ? "She" : "He", again = (k.r.help || 0) > 0; helped(c, k); k.r.rel = cl((typeof k.r.rel === "number" ? k.r.rel : 45) + 8); if (typeof k.r.bond === "number") k.r.bond = cl(k.r.bond + 5); remember(c, k.n, "You helped me at the Academy", 7); if (!k.x.fam && web(c)) tie(c, c.name, k.n, "teacher", "You helped " + (k.g === "f" ? "her" : "him") + " at the Academy", { y: c.year });
  P(L, "You helped at the Academy for a week. " + (again ? firstName(k.n) + " was waiting for you at the door, and has learned a lot since the last time." : k.n + ", who is " + k.age + ", " + was + ". " + he + " knows now " + now + "."), "g"); return true;
}
export const GIFTS = [[100000, 2.5, "The Academy has bought new practice weapons with your money, and mended the roof."], [500000, 7, "The Academy has hired a second teacher for every class with your money."], [2000000, 15, "The Academy has a library, a second yard and four new teachers now, all of it paid by you."]];
export const giftBlock = (c, i) => ((c.yr || {}).schoolGift === c.year ? "Once a year" : (c.ryo || 0) < GIFTS[i][0] ? "You do not have that much" : null);
export function giveMoney(c, L, i) { if (giftBlock(c, i)) return false; const [n, q, t] = GIFTS[i]; (c.yr = c.yr || {}).schoolGift = c.year; c.ryo -= n; raise(c, c.village, q, "You gave " + money(n), 1); c.standing = cl((c.standing || 0) + 1 + i * 2); P(L, t, "g"); return true; }

/* ---------- from year to year ---------- */
onYear("the Academy", (c, L) => {
  if (!c.stats || c.watching || typeof c.year !== "number" || !c.village || eraOf(c).hideVillages || c.year < (VILLAGE_FOUNDED[c.village] || 0)) return; stand(c);
  Object.entries(c.school).forEach(([v, s]) => { s.q = Math.round((s.q + (goal(c, v) - s.q) * 0.18) * 10) / 10; s.y[c.year] = Math.round(s.q); Object.keys(s.y).forEach((y) => { if (c.year - Number(y) > 26) delete s.y[y]; }); s.why = (s.why || []).filter((q) => c.year - q.y <= 12); });
  /* your own children learn there as well */
  (c.kids || []).forEach((k) => { if (!k.dead && !k.sch && k.age === 12 && k.path !== "civilian") { k.sch = 1; k.lift = Math.min(1.12, (k.lift || 1) * giftOf(c, c.village, c.year - 12)); } });
  /* what your help has come to, once in some years */
  const mine = (c.school[c.village].why || []).filter((q) => q.me && c.year - q.y <= 6).length, b = c.year - gradAge(c), now = classOf(c, c.village, b), was = classOf(c, c.village, b - 6); if (mine >= 2 && now >= 0.14 && now > was + 0.05 && !(c.schoolTold && c.year - c.schoolTold < 5)) { c.schoolTold = c.year; P(L, "The class that has finished the Academy this year is the best in a long time. You helped there while they were in it, and the headmaster has mentioned you in the speech.", "e"); c.standing = cl((c.standing || 0) + 3); }
});
onHeir("the Academy", (old, nc) => { if (old.school) nc.school = JSON.parse(JSON.stringify(old.school)); });
