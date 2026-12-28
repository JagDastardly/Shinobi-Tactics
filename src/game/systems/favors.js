/* What people do for you when you have earned it. Each kind of person gives one thing nobody else does, and will not
   be asked twice in three years. A favor is a year of people time spent on being helped, which is harder. */
import { sibsOf } from "../core/kin.js";
import { P, cl, learn, money, pick, rr } from "../core/helpers.js";
import { atWall } from "../core/growth.js";
import { timeOf } from "../core/time.js";
import { GEAR_BONUS } from "./registry.js";
import { STAT_N, teachable } from "./nature.js";
import { firstName } from "../core/text.js";

export const EVERY = 3;
const first = (p) => firstName(p.name);
export const FAVORS = {
  mate: { n: (p) => "Ask " + first(p) + " to watch your back", d: "For one year you begin every fight with more health, and hit more often.", go: (c, L, p) => { c.fav = { k: "back", y: c.year, who: p.name }; P(L, first(p) + " agreed without asking what it was for, and will watch your back for a year.", "e"); } },
  sensei: { n: (p) => "Ask " + first(p) + " for a technique", d: "You learn one that you are ready for.", can: (c) => teachable(c, Math.max(2, c.rank)).length > 0, go: (c, L, p) => { const l = teachable(c, Math.max(2, c.rank)); learn(c, L, pick(l), first(p) + " showed it to you twice, and more slowly the second time."); } },
  rival: { n: (p) => "Ask " + first(p) + " for a hard fight", d: "Nobody watches. You lose some health, and what you are best at improves a great deal.", can: (c) => ["tai", "spd", "nin", "str", "cha"].some((k) => !atWall(c, k)), go: (c, L, p) => { const k = ["tai", "spd", "nin", "str", "cha"].filter((q) => !atWall(c, q)).sort((a, b) => c.stats[b] - c.stats[a])[0]; c.stats[k] = cl(c.stats[k] + 9); c.health = cl(c.health - 8, 1); P(L, "You fought until neither of you could stand up, and you learned a lot from it. " + STAT_N[k] + " has improved a great deal. “We should do this again in three years,” " + first(p) + " said, from the ground.", "e"); } },
  home: { n: (p) => "Let " + first(p) + " run everything for a year", d: "You have two more Training actions this year.", go: (c, L, p) => { const t = timeOf(c); t.own += 2; c.time = t; c.actions += 2; P(L, first(p) + " is looking after your letters, your visitors and your appointments for a year. You have a lot more time now.", "e"); } },
  blood: { n: (p) => "Go and stay with " + first(p), d: "You recover from most of your wounds.", go: (c, L, p) => { c.health = cl(c.health + 35); P(L, "You spent three weeks in " + first(p) + "'s spare room and did nothing. You have recovered completely.", "e"); } },
  pupil: { n: (p) => "Give " + first(p) + " one of your missions", d: "The pay is yours.", go: (c, L, p) => { const n = rr(70, 170) * 1000; c.ryo += n; P(L, first(p) + " did the job in half the time you had expected, and put " + money(n) + " on your table with a full report.", "e"); } },
  child: { n: (p) => "Let " + first(p) + " speak for you", d: "Your standing improves.", go: (c, L, p) => { c.standing = cl(c.standing + 10); P(L, "You were not in the room, but three people have told you how well it went. They are treating you with more respect.", "e"); } },
};
/* everybody who would, and when: [kind, person, bond, needs] */
export function friends(c) {
  const live = (p) => p && p.alive !== false && !p.dead && !p.estranged; const out = []; const add = (k, p, n, at) => { if (live(p)) out.push({ k, p, bond: n || 0, need: at, ready: (n || 0) >= at && c.year - ((c.asked || {})[p.name] || -99) >= EVERY, wait: Math.max(0, EVERY - (c.year - ((c.asked || {})[p.name] || -99))) }); };
  if (c.spouse) add("home", c.spouse, c.spouse.rel, 60); (c.team || []).forEach((t) => add("mate", t, t.rel, 70)); add("sensei", c.sensei, (c.sensei || {}).rel, 70); add("rival", c.rival, (c.rival || {}).rel, 65); sibsOf(c, 12).forEach((s) => add("blood", s, s.rel === undefined ? 70 : s.rel, 60));
  (c.formerStudents || []).slice(-3).forEach((s) => add("pupil", s, s.rel === undefined ? s.bond === undefined ? 72 : s.bond : s.rel, 65)); (c.kids || []).filter((k) => k.age >= 18 && k.path !== "civilian").forEach((k) => add("child", k, k.bond, 70)); return out;
}
export function favor(c, L, name) { const f = friends(c).find((x) => x.p.name === name); if (!f || !f.ready || c.rogue && f.k === "child") return false; const D = FAVORS[f.k]; if (D.can && !D.can(c)) return false; c.asked = { ...(c.asked || {}), [name]: c.year }; D.go(c, L, f.p); return true; }
GEAR_BONUS.push((c, stat) => (c.fav && c.fav.k === "back" && c.fav.y === c.year ? ({ hp: 28, poise: 9, def: 3 })[stat] || 0 : 0));
