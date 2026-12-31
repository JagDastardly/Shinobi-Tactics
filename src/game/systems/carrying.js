/* What you carry (data/accessories.js), as far as your life has to do with it.
     Every year:   somebody who has learned enough for something new is told about it, in one line. It is never put on by itself
     carry:jar     somebody who has learned to move sand for the first time chooses a jar for it. From then on they never go without one (core/accessories.js)
   c.gearSeen: what you have been told about. c.jarAsk: the year in which you chose */
import { P } from "../core/helpers.js";
import { GEAR, SAND_JARS, isJar, sandOf } from "../data/accessories.js";
import { jarOf, openTo, taste } from "../core/accessories.js";
import { lookFor } from "../data/looks.js";
import { likeOf } from "../core/where.js";
import { whoMe } from "../core/wearer.js";
import { onYear } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

const low = (id) => GEAR[id].n.toLowerCase();
scenes({
  "carry:jar": {
    who: false, once: true, ok: (c) => !!sandOf(c), head: "A POTTER", t: "Something to keep the sand in",
    d: (c) => "The sand does what you want now. When you sleep it needs a place to stay, or the wind takes it away. " + (likeOf(c, c.village) === "suna" ? "An old potter has made the jars for everybody before you who could do this. She has put four of them on a cloth. When you ask what they cost, she says that the village has paid for them." : "A trader from the desert has put four jars on a cloth in front of you. She has carried them over two borders, because somebody told her that there is a person here who needs one."),
    a: (c, s) => s.of.map((id) => ({ t: "Take the " + low(id), s: GEAR[id].d, e: (c2, L) => { c2.look = { ...lookFor(c2), carry: id }; s.end = "home"; s.jar = id; P(L, "You carried the " + low(id) + " home with both arms. In the evening the sand went in by itself, and the lid closed. If you want another one some day, you will find all of them under Appearance, Gear.", "g"); } })),
  },
});
/* the one that suits you best, the next two, and one that nobody would have expected */
const four = (c) => { const w = whoMe(c), first = jarOf(w), l = SAND_JARS.map((x) => x.id).filter((id) => id !== first).sort((a, b) => taste(GEAR[b], w) - taste(GEAR[a], w)); return [first, l[0], l[1], l[l.length - 1]]; };
onYear("what you carry", (c, L) => {
  if (c.watching || c.alive === false || c.canonId) return;
  if (sandOf(c) && !c.jarAsk && !c.jail && (c.age || 0) >= 6) { if (isJar((c.look || {}).carry)) c.jarAsk = c.year; else if (/* it comes even in a full year (once): nobody who can move sand goes without it for long */ queueScene(c, "carry:jar", { of: four(c), ...Object.fromEntries(four(c).map((id, i) => ["j" + i, id])) })) c.jarAsk = c.year; }
  if (!((c.rank || 0) >= 2 || c.rogue)) return; const now = openTo(c), was = c.gearSeen || [], fresh = now.filter((id) => !was.includes(id)); if (!fresh.length) return; c.gearSeen = was.concat(fresh);
  const n = fresh.slice(0, 3).map(low), more = fresh.length - n.length; P(L, "You have learned enough to carry something new: " + (n.length + (more ? 1 : 0) > 1 ? n.concat(more ? [more + " more"] : []).reduce((a, x, i, all) => a + (i ? (i === all.length - 1 ? " and " : ", ") : "") + x, "") : n[0]) + ". You find " + (fresh.length > 1 ? "them" : "it") + " under Appearance, Gear.", "n");
});
