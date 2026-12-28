/* The graduation age. Every village sets its own, and it moves: what the Academy believes,
   whether there is a war on, what people march for, and who is wearing the hat. */
import { P, cl, pick, roll } from "../core/helpers.js";
import { VILLAGES } from "../data/villages.js";
import { eraOf, newsItem } from "../data/shinobi.js";
import { greatWarAt } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { villageExists } from "../world/kagelines.js";
import { atWarWith } from "../world/lands.js";
import { instOf } from "../world/institutions.js";
import { chron } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { earlyOf } from "../core/early.js";
import { onYear } from "./registry.js";
import { stand } from "../core/outlook.js";

export const GRAD_MIN = 6, GRAD_MAX = 16, GRAD_USUAL = 12;
const words = ["six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen"];
export const ageWord = (n) => words[n - 6] || String(n);

const atWar = (c, vid) => atWarWith(c, vid).length > 0 || (!!c.war && vid === c.village) || !!greatWarAt(c.year);
const kageOf = (c, vid) => { const ln = c.line && c.line[vid]; return (ln && ln.current && ln.current.name) || (c.kages && c.kages[vid] && c.kages[vid].name) || "the Kage's office"; };

/* where a village's law is heading, and why */
function pull(c, vid) {
  const I = instOf(c, vid, true); const creed = I && I.academy ? I.academy.p : 1;
  const war = atWar(c, vid);
  const to = (creed === 0 ? 9 : creed === 2 ? 14 : 12) - (war ? 2 : 0);
  const up = to > ((c.gradLaw || {})[vid] || { age: GRAD_USUAL }).age;
  const why = war ? "there is a war, and there are not enough shinobi" : creed === 0 ? (up ? "the war is over" : "the village needs more shinobi") : creed === 2 ? "the Academy wants to teach them to think first" : up ? "too many Genin have died" : "the parents had asked for it";
  return { to, why };
}

export function gradLaw(c, vid) {
  const v = vid || c.village;
  const all = c.gradLaw || {};
  return all[v] || { age: GRAD_USUAL, since: null, by: null, why: null };
}
/* the age at which you may sit it, here and now. Before the villages there was no law, only the war */
export function gradAge(c, vid) {
  if (eraOf(c).hideVillages) return c.war || greatWarAt(c.year) ? 9 : 11;
  return gradLaw(c, vid).age;
}
/* what the law says, and the exception that every village makes for somebody who is far ahead of the others. In Kirigakure nobody was let in earlier while the last exam was fought */
export function ownGradAge(c) { const g = gradAge(c), n = c.village === "kiri" && c.year < 965 ? 0 : earlyOf(c).n; return n >= 3 ? Math.min(g, Math.max(7, g - (n - 1))) : g; }
export const gradEarly = (c) => (ownGradAge(c) < gradAge(c) ? "The Academy makes an exception for you, because " + earlyOf(c).why.slice(0, 3).join(", ").replace(/, ([^,]*)$/, " and $1") + "." : "");
/* the Chunin Exams follow it: two years a genin, or twelve, whichever comes first */
export const chuninAge = (c) => Math.min(12, ownGradAge(c) + 2);

export function gradLine(c, vid) {
  const v = vid || c.village; const g = gradLaw(c, v);
  if (eraOf(c).hideVillages) return "There is no law about it yet. The clan sends you when you are " + ageWord(gradAge(c)) + (c.war ? ", because there is a war on." : ".");
  return vName2(v) + " graduates its students at " + ageWord(g.age) + (g.by ? ". " + g.by + " set it in " + g.since + " AH, because " + g.why + "." : ".");
}

export function setGradLaw(c, L, vid, age, by, why) {
  if (!c.gradLaw) c.gradLaw = {};
  const old = gradLaw(c, vid).age; const to = cl(age, GRAD_MIN, GRAD_MAX);
  if (old === to) return false;
  const down = to < old; const own = vid === c.village;
  const txt = by + " has " + (down ? "lowered" : "raised") + " the graduation age in " + vName2(vid) + " from " + ageWord(old) + " to " + ageWord(to) + ", because " + why + ".";
  const id = chron(c, { cat: "villages", big: own || to <= 8, line: by === c.name ? c.name : null, txt });
  c.gradLaw[vid] = { age: to, since: c.year, by, why, id };
  newsItem(c, txt + (to <= 8 ? " " + pick(["The Academy has ordered smaller uniforms.", "The smallest headband in the storeroom does not fit any of them.", "A teacher resigned the same afternoon and gave no reason."]) : ""), "THE VILLAGES");
  if (own && L && !c.rogue && c.rank <= 1 && c.age >= 5) {
    P(L, c.age >= to ? "The law has changed, and you are old enough to graduate now." : down ? "The law has changed. You can graduate at " + ageWord(to) + " now." : "The law has changed, and you cannot graduate before you are " + ageWord(to) + ".", down ? "e" : "n");
  }
  return true;
}

onYear("graduation age", (c, L) => {
  if (eraOf(c).hideVillages) return;
  if (!c.gradLaw) {
    /* a village starts where its Academy already stands */
    c.gradLaw = {};
    VILLAGES.forEach((v) => { if (!villageExists(c, v.id)) return; const t = pull(c, v.id); c.gradLaw[v.id] = { age: t.to, since: null, by: null, why: null }; });
    /* a student already past twelve in an old save is not sent back to wait */
    if (c.rank === 1 && c.age >= GRAD_USUAL && c.gradLaw[c.village]) c.gradLaw[c.village].age = Math.min(GRAD_USUAL, c.gradLaw[c.village].age);
  }
  const mine = c.rank >= 6 && !c.rogue;
  VILLAGES.forEach((v) => {
    if (!villageExists(c, v.id)) return;
    if (!c.gradLaw[v.id]) { c.gradLaw[v.id] = { age: pull(c, v.id).to, since: null, by: null, why: null }; return; }
    if (mine && v.id === c.village) return; /* that one is yours to sign */
    const g = c.gradLaw[v.id];
    /* a march that won its point is law, whatever the tower thinks */
    const won = ((c.world || {}).movements || []).find((m) => m.vid === v.id && m.kind === "academy" && m.outcome === "won" && m.done === c.year);
    if (won && g.age < 12) { setGradLaw(c, L, v.id, 12, kageOf(c, v.id), won.n.replace(/^The /, "the ") + " marched until it was"); return; }
    if (g.since && c.year - g.since < 4) return;
    const t = pull(c, v.id);
    if (Math.abs(t.to - g.age) >= 1 && roll(atWar(c, v.id) && t.to < g.age ? 24 : 9)) {
      const step = Math.max(1, Math.min(3, Math.abs(t.to - g.age)));
      setGradLaw(c, L, v.id, g.age + (t.to > g.age ? step : -step), kageOf(c, v.id), t.why);
    }
  });
  /* what a low age costs the village that keeps it, and what a high one buys */
  if (mine && c.vil) {
    const a = gradAge(c);
    if (a <= 9) { c.vil.shinobi += (10 - a) * 12; c.vil.morale = cl(c.vil.morale - (10 - a)); if (roll((10 - a) * 6)) P(L, pick(["A squad of " + ageWord(a) + "-year-olds was killed at the border. It was your decision to let them graduate so young.", "A mother stood in front of the Kage's office all day with the headband of her child, who is dead."]), "b"); }
    if (a >= 13) { c.vil.morale = cl(c.vil.morale + 1); c.vil.shinobi = Math.max(40, c.vil.shinobi - (a - 12) * 6); }
  }
});

/* the Kage's pen. The council has to agree; a big change is a hard sell */
export function gradVote(c, to) {
  const from = gradAge(c); const gap = Math.abs(to - from);
  const loyal = c.vil && c.vil.council && c.vil.council.length ? c.vil.council.reduce((a, m) => a + m.loyalty, 0) / c.vil.council.length : 55;
  return Math.round(cl(loyal * 0.7 + c.stats.int * 0.35 + 12 - gap * 7 + (to < from && c.war ? 18 : 0) - (to < 9 && !c.war ? 14 : 0), 5, 95));
}
export function signGradLaw(c, L, to) {
  const from = gradAge(c); if (to === from) return;
  if (!roll(gradVote(c, to))) { P(L, "The council read your law and voted against it. " + (to < from ? "One of them asked how old your own children are." : "One of them asked who will guard the border while they are still at school."), "b"); return; }
  const why = to < from ? (c.war ? "the war will not wait for them to grow up" : "the village needs shinobi") : "children are worth more than headbands";
  setGradLaw(c, L, c.village, to, c.name, why);
  if (c.vil) c.vil.morale = cl(c.vil.morale + (to < from ? -4 : 5));
  stand(c, { mercy: to < from ? -8 : 8 }, "The graduation age: you " + (to < from ? "lowered" : "raised") + " it to " + ageWord(to));
  remember(c, "the Kage's office", to < from ? "You lowered the age they send children out" : "You kept children in school longer", to < from ? -3 : 3);
  P(L, "It is law. From this year " + vName2(c.village) + " graduates its students at " + ageWord(to) + ".", to < from ? "n" : "g");
}
