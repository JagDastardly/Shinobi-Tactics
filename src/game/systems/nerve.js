/* How hard somebody takes it. Nothing is rolled: it follows from how strong they are next to the other one, from what their life has made of them, from their temper, and from what is between the two (data/nerve.js has the faces).
     levelOf(c, who, s)    how strong somebody in a scene is. who: null for you. Nothing, when nobody knows it
     fearIn(c, who, s)     0 to 1, for anybody in a scene. The other side is you, or whoever stands across from you
     huntedBy(c, H)        how you take it that hunter-nin are here. H: c.hunt (systems/hunt.js)   what noticed() in data/nerve.js gives back */
import { power } from "../core/helpers.js";
import { fearAt, noticed } from "../data/nerve.js";
import { cruelTo } from "../data/runFaces.js";
import { heartOf } from "./feelings.js";

const num = (v) => (typeof v === "number" ? v : undefined);
export function levelOf(c, who, s) { if (!who) return power(c); const e = (s || {}).e || {}; return num(who.lvl) || num(who.pw) || (e.lvl && [e.n, e.name].includes(who.name) ? e.lvl : undefined); }
/* how old they are, how often they have been through this, and whether they can hardly stand */
const more = (c, who) => (who ? { age: num(who.age) || (num(who.b) ? c.year - who.b : 30) } : { age: c.age || 20, wins: c.huntersBeaten || 0, hurt: (c.health || 100) < 40 });
export function fearIn(c, who, s, other) {
  const h = heartOf(c, who, 0.5), mine = levelOf(c, who, s), theirs = who ? power(c) : levelOf(c, other || { name: "" }, s);
  if (mine === undefined && who) return undefined; /* for you there is always an answer: against somebody whom nobody knows it is who you are */ return fearAt(h, mine - (theirs === undefined ? mine : theirs), more(c, who));
}
export function huntedBy(c, H) {
  const e = (H || {}).e || {}, why = ((e.h || {}).why || {}).k, tie = (H || {}).tie || "stranger", h = heartOf(c, null, 0.6), near = ["nemesis", "rival"].includes(tie) || ["nemesis", "rival"].includes(why) ? "enemy" : !["stranger", "hunter", "home"].includes(tie) || ["left", "taught"].includes(why) ? "dear" : why === "killed" ? "stained" : null;
  return noticed({ ...h, cruel: cruelTo(c, null), fear: fearAt(h, power(c) - (e.lvl || 50), more(c, null)) }, near);
}
