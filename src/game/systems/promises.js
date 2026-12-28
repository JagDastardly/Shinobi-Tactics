/* What the game has announced, and what comes of it (Update 23). Each of these was written down once and never read again, so the sentence that announced it was empty.
     c.summitGrudge   two villages have left a summit and want to make a deal without you: a year later they have one
     c.hostages       after a peace somebody from the other village lives with you: they go home when their time is over, and if there is war before that, you decide what becomes of them
     c.refusedVessel  { y, tails } you have said no to a tailed beast for your child: a year later you hear who carries it (systems/keeps/seals.js)
   What a beast remembers that you have let go is in systems/sealing.js */
import { P, cl, randName } from "../core/helpers.js";
import { VILLAGES, tailed } from "../data/villages.js";
import { isWoman } from "../data/looks.js";
import { newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { fighting, likeFolk, press } from "../world/friction.js";
import { there, vName2 } from "../world/incidents.js";
import { remember } from "../world/memory.js";
import { bond } from "./arcs.js";
import { everywhere } from "./cast.js";
import { hates } from "./ops.js";
import { everybody } from "./people.js";
import { onYear } from "./registry.js";
import { oddsWord, queueScene, scenes, tryOdds } from "./scenes.js";

const real = (c, k) => VILLAGES.some((v) => v.id === k) && there(c, k), W = (n) => (isWoman(n) ? { he: "she", He: "She", him: "her", his: "her", kin: "brother" } : { he: "he", He: "He", him: "him", his: "his", kin: "sister" }), F = (n) => String(n || "").split(" ")[0];
/* the two who left the table */
function deal(c, L) {
  const l = (c.summitGrudge || []).filter((k) => real(c, k) && k !== c.village); delete c.summitGrudge; if (l.length < 2 || c.rogue) return; const [a, b] = l, A = vName2(a), B = vName2(b), H = vName2(c.village);
  press(c, a, b, -14, A + " and " + B + " signed a treaty after the summit", { grave: 1 }); press(c, c.village, a, 7, A + " made a deal with " + B + " behind the back of " + vName2(c.village)); press(c, c.village, b, 7, B + " made a deal with " + A + " behind the back of " + vName2(c.village));
  P(L, A + " and " + B + " have signed a treaty of their own, as they had said when they left the summit. They trade without tolls now, and " + H + " was not asked.", "b"); newsItem(c, A + " and " + B + " have signed a treaty. " + H + " was not invited. The two of them had left the last summit early.", "THE COURTS", true); chron(c, { cat: "villages", txt: A + " and " + B + " signed a treaty of their own after a summit that failed." });
}
/* somebody who has to live with the winner */
const gone = (c, h) => { c.hostages = (c.hostages || []).filter((x) => x !== h); };
function hostages(c, L) {
  (c.hostages || []).slice().forEach((h) => {
    if (!real(c, h.from) || c.rogue) { gone(c, h); return; }
    if (!h.asked && c.rank >= 6 && fighting(c, c.village, h.from) && queueScene(c, "peace:hostage", { n: h.name, g: isWoman(h.name) ? "f" : "m", vid: h.from, since: h.since || null })) { h.asked = c.year; return; }
    if (c.year >= (h.until || 0) && !fighting(c, c.village, h.from)) { const w = W(h.name), V = vName2(h.from); gone(c, h); press(c, c.village, h.from, -9, "the hostage came home in good health", { grave: 1 }); P(L, h.name + ", who had to live in " + vName2(c.village) + " because of the peace with " + V + ", has gone home. " + w.He + " speaks like somebody from here now, and " + V + " is less angry with your village.", "g"); newsItem(c, h.name + " has come home to " + V + " after years as a hostage in " + vName2(c.village) + ".", "THE VILLAGES"); }
  });
}
/* the child who carries it now. Somebody whom you know, if there is a child of that age */
function vessel(c, L) {
  const r = c.refusedVessel, y = typeof r === "number" ? r : (r || {}).y; if (!y || c.year <= y || (r || {}).told) return; const t = (r || {}).tails ? "the " + tailed(r.tails) + "" : "the tailed beast"; c.refusedVessel = { ...(typeof r === "object" ? r : {}), y, told: c.year }; if (c.rogue) return;
  const l = Object.values(everybody(c)).filter((x) => x.alive && !x.fam && !x.id && !x.line && x.p && (x.age || 99) >= 4 && x.age <= 11 && (x.vid || c.village) === c.village), x = l[Math.floor(Math.random() * l.length)];
  if (!x) { P(L, "The council has found another child for " + t + ". It is an orphan of five, so there was no family that they had to ask.", "b"); return; }
  const w = x.g === "f" ? { He: "She", his: "her" } : { He: "He", his: "his" }; everywhere(c, x.n).forEach((p) => bond(p, -10)); remember(c, x.n, "The council came to my family because you had said no", -5); P(L, x.n + " carries " + t + " now. " + w.He + " is " + x.age + " years old. The council had asked " + w.his + " family after you had said no, and " + w.his + " mother does not greet you anymore.", "b");
}
onYear("what was announced", (c, L) => { if (c.watching || c.alive === false || c.canonId) return; if (c.summitGrudge) deal(c, L); if ((c.hostages || []).length) hostages(c, L); if (c.refusedVessel) vessel(c, L); });

const st = (c, n) => { c.standing = cl((c.standing || 50) + n); }, push = (c, n) => { if (c.war) c.war.momentum = cl((c.war.momentum === undefined ? 50 : c.war.momentum) + n); }, one = (c, s) => (c.hostages || []).find((h) => h.name === s.n);
scenes({ "peace:hostage": { who: false, once: true, head: "THE HOSTAGE", ok: (c, s) => !!one(c, s), t: (c, s) => "Your village is at war with " + F(s.n) + "'s home", d: (c, s) => { const w = W(s.n), V = vName2(s.vid); return s.n + " has lived in " + vName2(c.village) + (s.since ? " since " + s.since : " for years") + ", because of the last peace with " + V + ". " + w.He + " was sent here so that nobody would begin another war, and the treaty says that " + w.he + " dies if somebody does. Now there is a war, and the council wants to know what becomes of " + w.him + "."; },
  a: (c, s) => { const w = W(s.n), V = vName2(s.vid), H = vName2(c.village), o = Math.round(cl(26 + (c.stats.int || 0) * 0.45 + (c.war ? ((c.war.momentum || 50) - 50) * 0.3 : 0), 10, 82)); return [
    { t: "Send " + w.him + " home", lean: { kind: 1, trust: 0.4 }, e: (c2, L) => { gone(c2, one(c2, s)); press(c2, c2.village, s.vid, -10, "you sent the hostage home, although there was war", { by: c2.name, grave: 1 }); likeFolk(c2, s.vid, 8, "you sent a hostage home in the middle of a war"); st(c2, -5); P(L, s.n + " was brought to the border under a white flag, and is back home. " + V + " is less angry with your village than before. In " + H + " people say that you have given away the only thing that kept " + V + " careful.", "g"); } },
    { t: "Keep " + w.him + " here", s: "Then " + V + " has to be careful.", lean: { wait: 0.3, trust: -0.3 }, e: (c2, L) => { push(c2, 4); P(L, F(s.n) + " lives in the same room as before, and two guards stand at the door now. " + V + " stays away from " + H + " as long as " + w.he + " is here, and the war goes a little better for your side.", "n"); } },
    { t: "Demand something for " + w.him, s: oddsWord(o), lean: { bold: 0.4, kind: -0.4 }, e: (c2, L) => { if (tryOdds(o)) { gone(c2, one(c2, s)); push(c2, 10); P(L, V + " has given up two outposts for " + w.him + ", and " + F(s.n) + " is back home. The war goes better for your side than before.", "e"); } else { press(c2, c2.village, s.vid, 9, "you wanted to sell a hostage", { by: c2.name, grave: 1 }); P(L, V + " did not answer. Its shinobi carry a white ribbon for " + F(s.n) + " now, and fight harder than before. " + w.He + " is still here.", "b"); } } },
    { t: "Have " + w.him + " executed", s: "As the treaty says.", lean: { kind: -2 }, breaks: "life", e: (c2, L) => { gone(c2, one(c2, s)); c2.darkDeeds = (c2.darkDeeds || 0) + 1; st(c2, -12); press(c2, c2.village, s.vid, 32, "you had a hostage executed", { by: c2.name, grave: 1 }); newsItem(c2, s.n + ", who had lived in " + H + " as a hostage, has been executed there on the order of " + c2.name + ". " + V + " says that there will be no peace as long as " + c2.name + " is alive.", "THE COURTS", true); const g = w.kin === "sister" ? "f" : "m", n = randName(g).split(" ")[0] + " " + String(s.n).split(" ").slice(1).join(" "), p = hates(c2, L, { n, g, vid: s.vid }, "You had " + F(s.n) + ", who lived with you as a hostage, executed", "You had my " + (isWoman(s.n) ? "sister" : "brother") + " executed"); P(L, s.n + " was executed in the morning. " + V + " will never forgive you for it, and people in " + H + " do not look at you in the street." + (p ? " " + p.name + ", who is " + F(s.n) + "'s " + w.kin + ", has sworn to kill you." : ""), "b"); } },
  ]; } } });
