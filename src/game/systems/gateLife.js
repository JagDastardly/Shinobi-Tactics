/* Somebody has opened the eighth Gate and is still alive (systems/toll.js). A few weeks later they wake up, and have to decide what comes now.
     gatelife        the scene. s.name: whoever has brought them home, s.won
     cameFor(c, X)   whoever comes when it is over: first those who were in the fight, and then everybody who is close. X: c.last
   What they lost stays lost, apart from what a year of hard work brings back. Every answer changes something that the rest of the life uses */
import { P, cl, rr } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { note } from "../core/facts.js";
import { moved } from "../core/mind.js";
import { INJURIES } from "../life/wholelife.js";
import { mourners } from "./mourners.js";
import { personOf, scenes } from "./scenes.js";

export function cameFor(c, X) { let l = []; try { l = mourners(c).l.map((x) => x.p).filter((p) => p && p.name); } catch (e) { l = []; } const s = new Set(); return ((X || {}).with || []).map((n) => personOf(c, n)).filter((p) => p && p.alive !== false && !p.dead).concat(l).filter((p) => !s.has(p.name) && s.add(p.name)); }

const bond = (p, n) => { if (!p) return; if (typeof p.rel === "number") p.rel = cl(p.rel + n); else if (typeof p.bond === "number") p.bond = cl(p.bond + n); };
/* whoever could learn it from you: a student first, and then a child who is old enough */
const pupil = (c) => (c.students || []).concat(c.formerStudents || []).filter((p) => p && p.alive !== false && !p.dead && (p.age || 14) >= 10).sort((a, b) => (b.rel || b.bond || 0) - (a.rel || a.bond || 0))[0] || (c.kids || []).filter((k) => k && k.alive !== false && !k.dead && (k.age || 0) >= 10).sort((a, b) => b.age - a.age)[0] || null;
const family = (c) => [c.spouse].concat(c.kids || [], c.sibling || [], (c.parents || {}).m, (c.parents || {}).f, (c.team || []).slice(0, 4)).filter((p) => p && p.alive !== false && !p.dead);
scenes({
  gatelife: { urgent: true, head: "AFTER THE EIGHTH GATE", t: "You Can Move Your Fingers", who: false,
    d: (c, s, p) => "You have slept for three weeks. Every muscle in your legs and your back is burned, and the medic says that you can be glad if you walk again. All eight Gates are shut for good. " + (p ? p.name + " has been here every day." : "Nobody knows what to say to you."),
    a: (c) => { const q = pupil(c); return [
      { t: "“I'm going to walk again.”", s: "A year of hard work. You get back about half of what you have lost.", felt: "me resolved", e: (c2, L, s, p) => { const I = INJURIES.find((x) => x.id === "gate"), x = (c2.injuries || []).find((y) => y.id === "gate" && !y.treated); if (I) Object.entries(I.fx).forEach(([k, v]) => { if (c2.stats[k] != null) c2.stats[k] = cl(c2.stats[k] - Math.round(v * 0.5)); }); if (x) x.half = c2.year; bond(p, 4); moved(c2, "wait", 1, "You learned to walk again"); P(L, "You fell down in the corridor of the hospital every day for four months. After a year you can walk and run again. You are not as fast as you were, but you are faster than anybody expected.", "g"); } },
      { t: q ? "“" + firstName(q.name) + " should know how it's done.”" : "Teach somebody how it is done", s: q ? q.name + " becomes stronger, and learns from you where to stop." : "You need a student, or a child of ten or older.", can: !!q, felt: "me content", e: (c2, L) => { const r = pupil(c2); if (!r) return; if (typeof r.pw === "number") r.pw = cl(r.pw + rr(8, 12)); else if (typeof r.power === "number") r.power = cl(r.power + rr(8, 12)); else if (typeof r.lvl === "number") r.lvl += rr(5, 8); bond(r, 14); r.trained = (r.trained || 0) + 1; note(c2, "gatesTaught", { who: r.name }); moved(c2, "kind", 1, "You taught " + firstName(r.name) + " what the Gates are"); P(L, "You cannot show " + r.name + " anything anymore, so you explain it from a chair. " + firstName(r.name) + " opens the first two Gates before the year is over, and had to promise you to stop at the fifth.", "g"); } },
      { t: "“I want to be at home for a while.”", s: "Everybody who is close to you is glad about it. Health +20. You do not get any of your strength back.", felt: "me relieved", e: (c2, L, s, p) => { family(c2).forEach((q2) => bond(q2, 8)); if (p && !family(c2).includes(p)) bond(p, 8); c2.health = cl(c2.health + 20); moved(c2, "kind", 0.6, "You went home after the eighth Gate"); P(L, "You went home. In the first weeks somebody had to help you up the stairs. Now you sit outside in the evening, and there is nearly always somebody who sits down next to you.", "g"); } },
      { t: "“Don't tell anybody that they're shut.”", s: "The village goes on counting on you. Standing +8, Health −10.", felt: "me guarded", e: (c2, L) => { c2.standing = cl((c2.standing || 0) + 8); c2.health = Math.max(1, cl(c2.health - 10)); note(c2, "gatesHidden", {}); moved(c2, "trust", -1, "You hid that your Gates are shut"); P(L, "Only the medic knows it. You walk without a stick when somebody is looking, and lie down when nobody is. In other countries they say that you could do it again at any time.", "n"); } },
    ]; } },
});
