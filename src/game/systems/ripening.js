/* Two releases that a family has had side by side for generations can grow together in somebody, without anybody planning it. Whoever it happens to decides what becomes of it.
   When that is possible: ripe() in core/clanRel.js. Finding one by years of work is systems/releases.js; it can happen to anybody, also in the first generation. */
import { ripe } from "../core/clanRel.js";
import { DEPTHS, FINDABLE } from "../core/relblood.js";
import { P, roll } from "../core/helpers.js";
import { matchLine, partsOf } from "../data/natures.js";
import { registerClanKG } from "../clans/founding.js";
import { chron } from "../world/chronicle.js";
import { note } from "../core/facts.js";
import { queueScene, scenes } from "./scenes.js";
import { onHeir, onYear } from "./registry.js";

const own = (c) => (c.myClan && c.clan === c.myClan.name ? c.myClan.kg : null), and = (l) => l.join(" and ");
/* what could come out of it in this person: both parts have to be there */
export const ripeIn = (c) => ripe(own(c)).filter((n) => FINDABLE.includes(n) && partsOf(n).every((p) => (c.natures || []).includes(p)));
scenes({
  "clan:ripe": { who: false, head: "THE CHAKRA OF YOUR FAMILY", ok: (c, s) => ripeIn(c).some((n) => partsOf(n).join() === s.of), t: (c, s) => s.of.split(",").join(" and ") + " do not stay apart in you",
    d: (c, s) => { const [a, b] = s.of.split(","), n = Math.min(...[a, b].map((x) => (own(c).hold || {})[x] || 0)); return "Your teacher asked for " + a + " Release, and what came out of your hands was not only " + a + ". The " + c.clan + " have had " + a + " and " + b + " side by side for " + n + " generations, and your body no longer keeps a line between them. If you practice this, it becomes a kekkei genkai, and your children can be born with it. If you do not, it goes away by itself."; },
    a: (c, s) => ripeIn(c).filter((n) => partsOf(n).join() === s.of).slice(0, 3).map((n) => ({ t: "Let it become " + n, lean: { bold: 1 }, s: matchLine(n) + " It will be new, and weaker than in an old clan.", e: (c2, L) => join(c2, L, n) }))
      .concat([{ t: "Keep the two apart", lean: { wait: 1 }, s: "You practice until each of them comes when you want it. It can happen again to one of your children.", e: (c2, L) => { c2.stats.con = Math.min(100, (c2.stats.con || 0) + 2); P(L, "You practiced every morning until " + s.of.split(",").join(" and ") + " came one at a time again. Your control is better than before. +2 Control.", "g"); } }]) },
});
function join(c, L, n) {
  const kg = own(c); kg.rel = n; c.blood = { ...(c.blood || {}), [n]: 0 }; if (!c.natures.includes(n)) c.natures = c.natures.concat([n]); registerClanKG(c); note(c, "bound", { what: n });
  P(L, and(partsOf(n)) + " have become " + n + " in you. It is a kekkei genkai of the " + c.clan + " now, and it is " + DEPTHS[0][0].toLowerCase() + ". It grows stronger when somebody works on it, and when both parents have it.", "e");
  chron(c, { cat: "people", line: c.name, big: true, txt: "The " + c.clan + " have a kekkei genkai: " + n + ". It showed for the first time in " + c.name + ", after " + and(partsOf(n)) + " Release had been in the family for generations." });
}
onYear("two releases of a family grow together", (c) => {
  if (c.watching || c.canonId || c.age < 11 || c.age > 26 || c.ripened) return; const l = ripeIn(c); if (!l.length || !roll(c.age < 16 ? 16 : 9)) return;
  if (queueScene(c, "clan:ripe", { of: partsOf(l[Math.floor(Math.random() * l.length)]).join() })) c.ripened = c.year;
});
onHeir("two releases of a family", (old, nc) => { nc.ripened = 0; });
