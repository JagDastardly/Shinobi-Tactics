/* People who owe you something. A debt begins when you let somebody go, get them out, keep quiet for them or stand by them: p.owes is the year.
   remember(c, name, "You …", 9, 1) writes down both, what they remember and that they owe you. It is paid back once, and then it is gone:
     when you ask      askBack(c, name) opens the decision "owed:ask", from the page of the person or from the people you can ask
     when you need it  once a year at most somebody sees that you are badly hurt, hunted, poor or talked about, and does something about it
     when you would have died in a fight     saves(c, L, cause) is asked by die() in actions/lifecycle.js. Whoever comes says what they remember
   owing(c)            everybody who could still pay something back: [{ p, n, y, q }]. q: what they remember, as they say it themselves
   Nobody interferes in a duel, and nobody comes out of a prison. An heir takes over what people owed the family, and hears whom it was about. */
import { P, cl, money, roll, rr } from "../core/helpers.js";
import { folkOf, inClan } from "../core/clanfolk.js";
import { note } from "../core/facts.js";
import { leanOf } from "../core/lean.js";
import { says } from "../data/voices.js";
import { chron, relOf } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { F, bond, them, they } from "./arcs.js";
import { bitterOf } from "./bitter.js";
import { web } from "../core/web.js";
import { isWoman } from "../data/looks.js";
import { NAMED_ID_BY_NAME } from "../data/shinobi.js";
import { BORN_YEAR, lvlOf } from "../world/calendar.js";
import { isDead, namedClan, namedVillage } from "../world/named.js";
import { everywhere } from "./cast.js";
import { everyPeer, jot, living } from "./peers.js";
import { onYear, provide } from "./registry.js";
import { scenes } from "./scenes.js";

const up = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1), SHUT = ["held", "lost", "down"];
/* what they remember, in their own words. If it was somebody before you who did it, they say so */
function said(c, n) {
  const m = ((c.mem || {})[n] || []).filter((q) => q.w > 0 && /^You /.test(q.t)).sort((a, b) => b.w - a.w || b.y - a.y)[0]; if (!m) return ""; const t = m.t.replace(/[.]$/, ""); if (!m.by || m.by === c.name) return t;
  const who = relOf(c, m.by), she = /mother|sister|aunt|daughter|niece/.test(who || ""); return !who ? "" : "Your " + who + t.slice(3).replace(/ that you were /g, " that " + (she ? "she" : "he") + " was ").replace(/ your /g, she ? " her " : " his ").replace(/ you /g, she ? " she " : " he ");
}
/* a family does not keep accounts */
const home = (c) => [(c.parents || {}).m, (c.parents || {}).f, c.spouse, c.sibling].concat(c.sibs || [], c.kids || []).filter(Boolean).map((p) => p.name);
/* somebody of the story who is in none of your lists gets a place among the people you know of, so that the debt can be asked for */
const known = (c, n) => { const id = NAMED_ID_BY_NAME[n]; if (!id || everywhere(c, n).length || isDead(c, id)) return; web(c).p[n] = { name: n, g: isWoman(n) ? "f" : "m", gender: isWoman(n) ? "f" : "m", b: BORN_YEAR[id] || c.year - 40, vid: namedVillage(id) || c.village, clan: namedClan(id) || null, temper: ["blunt", "patient", "loyal", "stubborn", "gentle", "curious"][n.length % 6], rank: 4, lvl: lvlOf(c, id), alive: true, st: "", rel: 44, story: id }; };
provide("owe", (c, n) => { if (home(c).includes(n)) return; known(c, n); everywhere(c, n).forEach((p) => { p.owes = c.year; }); });
export function owing(c) {
  const had = new Set([c.name].concat(home(c))); return everyPeer(c).concat(c.team || [], c.foes || [], c.gone || [], c.strays || [], c.formerStudents || [], inClan(c) ? folkOf(c) : [], Object.values((c.web || {}).p || {})).filter((p) => p && p.owes && living(p) && !SHUT.includes(p.st) && !had.has(p.name) && had.add(p.name)).map((p) => ({ p, n: p.name, y: p.owes, q: said(c, p.name) }));
}
const paid = (c, p, how) => { everywhere(c, p.name).concat(p).forEach((q) => { if (q.owes) { q.owes = null; q.paidY = c.year; } }); jot(c, p, how, "help"); };
const far = (c, p) => !!(p.st === "rogue" || p.rogue || p.st === "away" || c.rogue || (p.vid && p.vid !== c.village)), hunter = (c) => bitterOf(c, "nemesis").sort((a, b) => b.rv.heat - a.rv.heat)[0] || null;
const purse = (p) => (40 + Math.min(5, Math.max(0, p.rank || Math.round((p.lvl || 30) / 20))) * 15) * 1000;
/* the wrong track: whoever is looking for you looks somewhere else for two years */
const mislead = (c, h) => { h.rv.last = c.year + 1; };

/* ---------- when you ask ---------- */
export const askBack = (c, n) => { const x = owing(c).find((q) => q.n === n); if (!x) return false; c.scenes = [{ k: "owed:ask", y: c.year, name: n, q: x.q, since: x.y, away: far(c, x.p) ? 1 : 0 }].concat((c.scenes || []).filter((s) => s.k !== "owed:ask").slice(0, 1)); return true; };
scenes({
  "owed:ask": {
    head: "SOMETHING OWED", ok: (c, s) => owing(c).some((q) => q.n === s.name), t: (c, s, p) => "What do you want from " + F(p) + "?",
    d: (c, s, p) => (s.away ? "You met " + p.name + " at night, far away from any road." : p.name + " came to your house in the evening.") + " " + (s.q ? "“" + s.q + ",” " + they(p) + " said. “What do you need?”" : "“What do you need?” " + they(p) + " asked."),
    a: (c, s, p) => { const h = hunter(c), n = purse(p); return [
      h && h.name !== p.name ? { t: "“Get " + F(h) + " off my back.”", s: F(h) + " will not find you for two years.", e: (c2, L, s2, q) => { const h2 = hunter(c2); paid(c2, q, "led " + (h2 ? h2.name : "somebody") + " away from " + c2.name); if (h2) mislead(c2, h2); P(L, (h2 ? F(q) + " told " + h2.name + " that you had gone to another country, and left a few false tracks there. " + F(h2) + " will be looking for you in the wrong place for two years." : F(q) + " asked around, and nobody is looking for you anymore.") + " " + F(q) + " does not owe you anything now.", "g"); } } : null,
      !s.away && (c.standing || 0) < 92 ? { t: "“Speak for me.”", s: "Your standing improves.", e: (c2, L, s2, q) => { paid(c2, q, "spoke for " + c2.name); c2.standing = cl((c2.standing || 0) + 10); P(L, F(q) + " spoke well of you wherever people listened, and your standing has improved. " + F(q) + " does not owe you anything now.", "g"); } }
        : { t: "“Come with me this year.”", s: "You begin every fight of this year with more health.", e: (c2, L, s2, q) => { paid(c2, q, "went with " + c2.name + " for a year"); c2.fav = { k: "back", y: c2.year, who: q.name }; P(L, F(q) + " goes with you this year, and stays a few steps behind you on every road. You begin every fight with more health. " + F(q) + " does not owe you anything now.", "g"); } },
      { t: "“I need money.”", s: money(n), e: (c2, L, s2, q) => { paid(c2, q, "gave " + c2.name + " the money that " + they(q) + " owed"); c2.ryo = (c2.ryo || 0) + n; P(L, "It took " + F(q) + " three weeks to get " + money(n) + " together, and " + they(q) + (s2.away ? " left it under a stone where the two of you had met. " : " counted it out on your table. ") + F(q) + " does not owe you anything now.", "g"); } },
      { t: "“You don't owe me anything.”", s: F(p) + " will not forget it.", lean: { kind: 0.8 }, e: (c2, L, s2, q) => { paid(c2, q, "was told by " + c2.name + " that there was nothing to pay back"); bond(q, 16); remember(c2, q.name, "You did not want anything back", 8); P(L, F(q) + " did not know what to say to that. The two of you talked " + (s2.away ? "by a small fire until the morning" : "until the lamp went out") + ", and you are closer than before.", "e"); } },
      { t: "“Not now.”", s: F(p) + " still owes you something.", e: (c2, L, s2, q) => { P(L, "You did not ask " + F(q) + " for anything, and " + they(q) + " still owes you something.", "n"); } },
    ].filter(Boolean); },
  },
});

/* ---------- when you need it ---------- */
const NEEDS = [
  { k: "hurt", if: (c) => c.health < 32, go: (c, p) => { c.health = cl(c.health + 25); return ["sent " + c.name + " a medic", "has heard how badly you were hurt, and sent you a medic, who had been paid in advance. +25 health."]; } },
  { k: "hunted", if: (c, p) => { const h = hunter(c); return !!h && h.name !== p.name && h.rv.heat >= 60 && c.year - h.rv.last >= 1; }, go: (c) => { const h = hunter(c); mislead(c, h); return ["led " + h.name + " away from " + c.name, "has found out that " + h.name + " was looking for you, and told " + them(h) + " that you had gone to another country. " + F(h) + " will not find you for two years."]; } },
  { k: "poor", if: (c) => c.age >= 16 && (c.ryo || 0) < 8000, go: (c, p) => { const n = Math.round(purse(p) * 0.6 / 5000) * 5000; c.ryo = (c.ryo || 0) + n; return ["sent " + c.name + " money", "has heard that you had no money left, and sent you " + money(n) + "."]; } },
  { k: "talk", if: (c, p) => !far(c, p) && c.age >= 12 && (c.standing || 0) < 25, go: (c) => { c.standing = cl((c.standing || 0) + 8); return ["spoke for " + c.name, "spoke for you when others talked badly about you. Your standing has improved."]; } },
];
onYear("what people owe you", (c, L) => {
  if (c.watching || c.alive === false || (c.age || 0) < 8) return; const l = owing(c).filter((x) => c.year - x.y >= 1).sort((a, b) => a.y - b.y); for (const x of l) { const N = NEEDS.find((q) => q.if(c, x.p)); if (!N || !roll(N.k === "hunted" ? 65 : 45)) continue;
    const [log, t] = N.go(c, x.p); paid(c, x.p, log); bond(x.p, 4); P(L, x.n + " " + t + " " + (x.q ? "“" + x.q + ",” " + (N.k === "talk" ? they(x.p) + " said, when somebody asked why. " : "the letter said. ") : "") + F(x.p) + " does not owe you anything anymore.", "g"); return; }
});

/* ---------- when you would have died ---------- */
const FIGHT = /^(was killed|was brought down|died of the wounds)/, DUEL = /single combat|trial by combat|both had signed|own court|Kage Summit/;
const DOWN = [(n) => "You could not get up anymore, and would have died there. Somebody put an arm around you and dragged you away. It was " + n + ".", (n) => "You were lying on the ground, and the next blow would have killed you. It never came. " + n + " had stopped it, and got you away from there.", (n) => "You had lost too much blood to stand, and would have died there. Then there was smoke everywhere, and " + n + " carried you out of it."];
export const savesOdds = (c, p) => { const l = leanOf({ temper: p.temper }); return Math.round(cl(34 + (l.trust || 0) * 5 + (l.kind || 0) * 4 + ((typeof p.rel === "number" ? p.rel : 40) - 40) * 0.3, 12, 70)); };
/* whoever comes into a fight for you has to be able to fight */
const fights = (p) => !!p.rogue || (p.rank || 0) >= 2 || (p.lvl || p.pw || 0) >= 34;
export function saves(c, L, cause) {
  if (c.canonId || c.watching || !FIGHT.test(cause) || DUEL.test(cause)) return false; const x = owing(c).filter((q) => fights(q.p) && !new RegExp("by " + q.n.replace(/[^A-Za-z ]/g, ".")).test(cause)).sort((a, b) => savesOdds(c, b.p) - savesOdds(c, a.p))[0]; if (!x || !roll(savesOdds(c, x.p))) return false;
  const p = x.p; c.health = rr(6, 12); paid(c, p, "pulled " + c.name + " out of a fight that " + (c.gender === "f" ? "she" : "he") + " would not have survived"); bond(p, 12); note(c, "saved", { who: p.name });
  P(L, DOWN[rr(0, DOWN.length - 1)](p.name) + " " + (x.q ? "“" + x.q + ",” " + they(p) + " said. " : "") + says(p.temper, "even") + " You are alive, and can hardly stand. " + up(they(p)) + " does not owe you anything anymore.", "e");
  chron(c, { cat: "people", line: c.name, big: true, txt: p.name + " pulls " + c.name + " out of a fight, and pays back an old debt with it." }); return true;
}
