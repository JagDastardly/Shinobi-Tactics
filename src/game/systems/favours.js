/* What people do for you when you have earned it. Each kind of person gives one thing nobody else does, and will not
   be asked twice in three years. A favour is a year of people time spent on being helped, which is harder. */
import { P, cl, learn, money, pick, rr } from "../core/helpers.js";
import { atWall } from "../core/growth.js";
import { timeOf } from "../core/time.js";
import { GEAR_BONUS } from "./registry.js";
import { STAT_N, teachable } from "./nature.js";

export const EVERY = 3;
const first = (p) => p.name.split(" ")[0];
export const FAVOURS = {
  mate: { n: (p) => "Ask " + first(p) + " to watch your back", d: "For a year you go into every fight with more health and steadier hands.", go: (c, L, p) => { c.fav = { k: "back", y: c.year, who: p.name }; P(L, first(p) + " did not ask what for. For a year, whenever you turned round, somebody was there.", "e"); } },
  sensei: { n: (p) => "Ask " + first(p) + " to be shown something", d: "A technique you are ready for.", can: (c) => teachable(c, Math.max(2, c.rank)).length > 0, go: (c, L, p) => { const l = teachable(c, Math.max(2, c.rank)); learn(c, L, pick(l), first(p) + " showed you twice, and the second time was slower."); } },
  rival: { n: (p) => "Ask " + first(p) + " for a real one", d: "No witnesses. Whatever you are closest to getting better at, you will.", can: (c) => ["tai", "spd", "nin", "str", "cha"].some((k) => !atWall(c, k)), go: (c, L, p) => { const k = ["tai", "spd", "nin", "str", "cha"].filter((q) => !atWall(c, q)).sort((a, b) => c.stats[b] - c.stats[a])[0]; c.stats[k] = cl(c.stats[k] + 9); c.health = cl(c.health - 8, 1); P(L, "It lasted until neither of you could stand. " + STAT_N[k] + " will never be the same, and nor will the fence. “Same time in three years,” " + first(p) + " said, from the ground.", "e"); } },
  home: { n: (p) => "Let " + first(p) + " run everything for a year", d: "Two more actions of your own this year.", go: (c, L, p) => { const t = timeOf(c); t.own += 2; c.time = t; c.actions += 2; P(L, first(p) + " took the letters, the door and the diary. You did not know there was this much morning in a morning.", "e"); } },
  blood: { n: (p) => "Go and stay with " + first(p), d: "You come back well.", go: (c, L, p) => { c.health = cl(c.health + 35); P(L, "Three weeks in " + first(p) + "'s spare room, being told what you were like when you were six. You came back walking properly.", "e"); } },
  pupil: { n: (p) => "Let " + first(p) + " take the job", d: "They do the work and bring you the money.", go: (c, L, p) => { const n = rr(70, 170) * 1000; c.ryo += n; P(L, first(p) + " did it in half the time you had allowed, and put " + money(n) + " on your table with a full report. You taught them that. You had hoped they were not listening.", "e"); } },
  child: { n: (p) => "Let " + first(p) + " speak for you", d: "Your standing goes up.", go: (c, L, p) => { c.standing = cl(c.standing + 10); P(L, "You were not in the room. You heard about it from three people, and each of them had started standing up straighter.", "e"); } },
};
/* everybody who would, and when: [kind, person, bond, needs] */
export function friends(c) {
  const live = (p) => p && p.alive !== false && !p.dead && !p.estranged; const out = []; const add = (k, p, n, at) => { if (live(p)) out.push({ k, p, bond: n || 0, need: at, ready: (n || 0) >= at && c.year - ((c.asked || {})[p.name] || -99) >= EVERY, wait: Math.max(0, EVERY - (c.year - ((c.asked || {})[p.name] || -99))) }); };
  if (c.spouse) add("home", c.spouse, c.spouse.rel, 60); (c.team || []).forEach((t) => add("mate", t, t.rel, 70)); add("sensei", c.sensei, (c.sensei || {}).rel, 70); add("rival", c.rival, (c.rival || {}).rel, 65); if (c.sibling && live(c.sibling)) add("blood", c.sibling, c.sibling.rel === undefined ? 70 : c.sibling.rel, 60);
  (c.formerStudents || []).slice(-3).forEach((s) => add("pupil", s, s.rel === undefined ? s.bond === undefined ? 72 : s.bond : s.rel, 65)); (c.kids || []).filter((k) => k.age >= 18 && k.path !== "civilian").forEach((k) => add("child", k, k.bond, 70)); return out;
}
export function favour(c, L, name) { const f = friends(c).find((x) => x.p.name === name); if (!f || !f.ready || c.rogue && f.k === "child") return false; const D = FAVOURS[f.k]; if (D.can && !D.can(c)) return false; c.asked = { ...(c.asked || {}), [name]: c.year }; D.go(c, L, f.p); return true; }
GEAR_BONUS.push((c, stat) => (c.fav && c.fav.k === "back" && c.fav.y === c.year ? ({ hp: 28, poise: 9, def: 3 })[stat] || 0 : 0));
