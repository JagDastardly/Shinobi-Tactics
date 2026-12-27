/* How much you can carry in your head: techniques, habits, and one that is yours alone. */
import { cl, power } from "./helpers.js";
import { strLevel } from "../data/house.js";

/* people without a rank worth the name are measured by what they can do */
export const standing = (c) => { const p = power(c), by = p >= 74 ? 6 : p >= 66 ? 5 : p >= 54 ? 4 : p >= 40 ? 3 : p >= 26 ? 2 : 1; return cl(c.rogue || c.rank < 2 && c.age >= 16 ? Math.max(c.rank || 0, by) : c.rank || 0, 0, 6); };
const BY_RANK = [4, 5, 6, 8, 10, 11, 12], HABITS = [0, 0, 1, 2, 3, 3, 4];
export const MOST = 18;
/* who holds more than their rank says, and why. Each line is shown to the player */
const LEARNERS = { prodigy: 0, genius: 0, quick: 1, scholar: 1, drilled: 1 };
const CLANS = { Sarutobi: [2, "A Sarutobi is expected to know a little of everything"], Senju: [2, "They called the Senju the clan of a thousand skills"], Hatake: [1, "A Hatake never forgets what they have seen done"] };
export function slotWhy(c) {
  const o = [[BY_RANK[standing(c)], standing(c) > (c.rank || 0) ? "What you have shown you can do" : "Rank"]]; const t = (c.traits || []).filter((x) => LEARNERS[x.id] !== undefined && (x.lv || 0) >= LEARNERS[x.id]).length;
  if (t) o.push([Math.min(2, t), "How quickly you learn"]);
  if (c.clan && CLANS[c.clan.n || c.clan]) o.push(CLANS[c.clan.n || c.clan]);
  if (c.eye && c.eye.t === "Sharingan" && (c.eye.lv || 0) >= 1) o.push([1, "The Sharingan copies what it sees"]);
  const wit = (c.stats || {}).int || 0; if (wit >= 60) o.push([wit >= 85 ? 2 : 1, "A clear head: your Intellect"]);
  if (Object.values(c.gear || {}).some((g) => g && g.perk === "carry")) o.push([1, "The scroll case that you wear"]);
  { const S = !c.rogue && c.disc && c.disc.V ? c.disc.V[c.village] : null; if (S && (S.got["Storage Scrolls"] || S.got["Ninja Tools for Everybody"])) o.push([1, "What your village carries on missions"]); }
  if (strLevel(c, "arts") >= 6) o.push([1, "The arts of your family"]);
  if (c.specialty === "nin") o.push([1, "Ninjutsu specialist"]);
  return o;
}
export const techSlots = (c) => Math.min(MOST, slotWhy(c).reduce((a, [n]) => a + n, 0));
export const habitSlots = (c) => HABITS[standing(c)] + ((c.traits || []).some((t) => (t.id === "drilled" || t.id === "steady") && (t.lv || 0) >= 1) ? 1 : 0);
export const canSign = (c) => standing(c) >= 4;
/* the next rank that would let you carry more, for the window that shows this */
export const nextSlots = (c) => { const s = standing(c); return s < 6 ? { rank: s + 1, n: BY_RANK[s + 1] - BY_RANK[s], habits: HABITS[s + 1] - HABITS[s] } : null; };
