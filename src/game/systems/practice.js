/* Practice in a life: after a fight, over a year, with the squad, and what a mission can bring home (core/practice.js has the rules) */
import { P, cl, learn, money, pick, roll } from "../core/helpers.js";
import { fit } from "../core/know.js";
import { studyPace } from "../core/growth.js";
import { LEVELS, SESSION, capOf, depthOf, giftFor, levelOf, practice, skillFor, studyBase, studyNeed, waiting } from "../core/practice.js";
import { JUTSU, MOVES } from "../data/jutsu.js";
import { SCROLL_PRICE } from "../powers/arts.js";
import { chron } from "../world/chronicle.js";
import { vName2 } from "../world/incidents.js";
import { newsItem } from "../data/shinobi.js";
import { onYear } from "./registry.js";
import { firstName } from "../core/text.js";

const told = (L, n, r, c) => { if (r && r.up && r.now >= 6) { P(L, n + " is unrivaled now. Nobody alive does it better than you.", "e"); chron(c, { cat: "people", line: c.name, big: true, txt: c.name + " takes " + n + " further than anybody before." }); newsItem(c, "Shinobi from several countries talk about " + c.name + " of " + vName2(c.village) + ", who does " + n + " better than anybody they have ever seen.", "THE VILLAGES"); return; } if (r && r.up && r.now === 2 && giftFor(c, n)) P(L, "You have a gift for " + n + ". You learn it faster than anything else, and you can take it further than other people.", "e"); if (r && r.up) P(L, n + " is " + LEVELS[r.now].toLowerCase() + " now." + (waiting(c, n) ? " You can choose how it changes, under Skills." : r.now >= 4 ? " It is stronger, and costs less chakra." : ""), "e"); };
/* after a fight: whatever you used, up to three of them. A fight that was hard teaches more */
export function fromFight(c, L, b) {
  const did = b && (b.cast || (b.p || {}).cast); if (!did) return; const free = ["proving"].includes((b.ctx || {}).type), hard = b.e && (b.e.lvl || 0) >= 40;
  Object.entries(did).filter(([n]) => (c.jutsu || []).includes(n)).sort((x, y) => y[1] - x[1]).slice(0, 3).forEach(([n, k]) => told(L, n, practice(c, n, free ? 0.4 : (k > 1 ? 1.5 : 1) + (hard ? 0.5 : 0)), c));
}
/* one Training action on a technique that you know. The skill behind it grows a little as well */
export function drill(c, L, n) {
  const was = levelOf(c, n), r = practice(c, n, SESSION + (c.sensei && c.sensei.alive !== false && c.rank === 2 ? 1 : 0)); if (!r) return; const k = skillFor(MOVES[n]), g = Math.max(1, Math.round(2.4 * (1 - (c.stats[k] || 0) / 130))); c.stats[k] = cl(c.stats[k] + g);
  if (r.up) told(L, n, r, c); else P(L, "You practiced " + n + ". " + (was >= capOf(c, n) && was >= depthOf(c, n).n + 1 || was >= 6 ? "Nobody around you could teach you anything about it." : was >= capOf(c, n) ? "To get better at it, you have to improve your " + SKILL[k] + " first." : "It is on the way from " + LEVELS[was].toLowerCase() + " to " + LEVELS[was + 1].toLowerCase() + "."), "g");
}
export const SKILL = { nin: "Ninjutsu", tai: "Taijutsu", gen: "Genjutsu", con: "Chakra Control", cha: "Chakra", int: "Intellect", spd: "Speed", str: "Strength" };
/* what you are learning now. What you had begun before is kept, and goes on where it stopped */
export function aim(c, name) { if (c.study && c.study.name === name) return; const half = { ...(c.half || {}) }; if (c.study) half[c.study.name] = c.study.put; const put = (half[name] || 0) + (c.spare_study || 0); delete half[name]; c.half = half; c.spare_study = 0; c.study = { name, put, since: c.year }; }
/* work on a new technique. share: 1 for a Training action, less for what somebody does beside everything else. What is left over goes into the next one */
export function studyOn(c, L, name, share) {
  const m = MOVES[name]; if (!m) return false; aim(c, name);
  const notes = !!(c.legacy && (c.legacy.jutsu || []).includes(name)); c.study.put += Math.round(studyBase(c, m) * (notes ? 1.9 : (c.shown || {})[name] ? 1.25 : 1) * studyPace(c) * share * 10) / 10; const need = studyNeed(name); if (c.study.put < need) return false;
  const y = c.year - (c.study.since || c.year); c.spare_study = Math.min(need * 0.4, Math.round((c.study.put - need) * 10) / 10); c.study = null; if (c.shown) delete c.shown[name];
  learn(c, L, name, notes ? "You had the notes of " + c.legacy.from + " about it, and learned " + name + " in half the time." : "You have learned " + name + (y > 1 ? " after " + y + " years." : ".")); c.stats.int = cl(c.stats.int + 1); return true;
}
onYear("practice", (c, L) => {
  if (c.alive === false || c.age < 6) return; if (c.study && MOVES[c.study.name]) studyOn(c, L, c.study.name, 0.4);
  if (c.focus && (c.jutsu || []).includes(c.focus)) told(L, c.focus, practice(c, c.focus, 3), c);
  /* Training actions that were left when the year ended are not lost: half of each goes into what you are learning, or into what you practice */
  for (let i = Math.min(4, (c.yr || {}).leftOwn || 0); i > 0; i--) { if (c.study && MOVES[c.study.name]) studyOn(c, L, c.study.name, 0.5); else { const n = c.focus && (c.jutsu || []).includes(c.focus) ? c.focus : null; if (n) told(L, n, practice(c, n, SESSION / 2), c); } }
});
/* with the squad: everything that you bring to a fight gets a little better, and sometimes a teammate shows you something */
export function withSquad(c, L, load, mates, show, teachable) {
  (load || []).slice(0, 6).forEach((n) => told(L, n, practice(c, n, 1.5), c)); const mate = pick(mates); if (!mate || !roll(30 + (mate.rel || 40) * 0.2)) return; const nat = (mate.mind || {}).nature || mate.nature, l = teachable(c, Math.max(2, c.rank)).filter((n) => !(c.shown || {})[n]), own = l.filter((n) => (MOVES[n] || {}).nature === nat), n = pick(own.length ? own : l); if (n) show(c, L, n, mate.name, firstName(mate.name) + " showed you how " + n + " begins.");
}
/* a scroll as part of the reward. Harder missions have better ones. What you cannot use yourself can be sold */
const ODDS = { D: 8, C: 12, B: 16, A: 20, S: 26 };
export function scrollFrom(c, L, rank, from) {
  if (c.rank < 2 || (c.scrolls || []).length >= 6 || !roll(ODDS[rank] || 12)) return; const top = { D: 1, C: 2, B: 3, A: 4, S: 4 }[rank] || 2, pools = ["general", "Fire", "Water", "Wind", "Earth", "Lightning"], have = new Set((c.jutsu || []).concat((c.scrolls || []).map((s) => s.n)));
  const l = pools.flatMap((p) => (JUTSU[p] || []).filter(([n, t]) => t <= top && t >= top - 1 && MOVES[n] && !have.has(n)).map(([n]) => n)), mine = l.filter((n) => fit(c, n) === 1 && (!MOVES[n].nature || (c.natures || []).includes(MOVES[n].nature))), n = pick(mine.length && roll(70) ? mine : l); if (!n) return;
  c.scrolls = (c.scrolls || []).concat([{ n, y: c.year, from: from || null }]); P(L, "Part of the reward is a scroll about " + n + ". You can read it under Skills, or sell it.", "e");
}
export const canRead = (c, n) => fit(c, n) > 0 && (!(MOVES[n] || {}).nature || ["Fire", "Water", "Wind", "Earth", "Lightning"].indexOf(MOVES[n].nature) < 0 || (c.natures || []).includes(MOVES[n].nature));
export function readScroll(c, L, i) { const s = (c.scrolls || [])[i]; if (!s || !canRead(c, s.n)) return false; c.scrolls = c.scrolls.filter((_, j) => j !== i); if (!(c.jutsu || []).includes(s.n)) { learn(c, L, s.n, "You read the scroll and practiced for some weeks. You have learned " + s.n + "."); } return true; }
export const scrollWorth = (n) => Math.round((SCROLL_PRICE[(MOVES[n] || {}).tier || 1] || 20000) * 0.4);
export function sellScroll(c, L, i) { const s = (c.scrolls || [])[i]; if (!s) return; c.scrolls = c.scrolls.filter((_, j) => j !== i); c.ryo += scrollWorth(s.n); P(L, "You sold the scroll about " + s.n + " for " + money(scrollWorth(s.n)) + ".", "n"); }
