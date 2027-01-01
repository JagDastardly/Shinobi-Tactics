/* An attack on your homes at night (Update 21), by one clan or by two that have agreed on it. It needs a reason: a feud or a quarrel that this world knows about, and it says which.
   There is always a sign and a decision first. If it goes wrong, people can die, and you find out later who was behind it (killer:who in systems/killers.js).
     c.contract.night   the year of the last one. It comes once in fifteen years at most */
import { P, cl, money, power, roll, rr } from "../core/helpers.js";
import { clanRelOf, setClanRel } from "../world/chronicle.js";
import { eraOf } from "../data/shinobi.js";
import { atWarWith } from "../world/lands.js";
import { F } from "./arcs.js";
import { dies } from "./cellScenes.js";
import { safer } from "./killers.js";
import { onYear, ask } from "./registry.js";
import { queueScene, scenes } from "./scenes.js";

const PRICE = 80000, at = (n, a, b) => Math.round(Math.max(a, Math.min(b, n))), born = (c) => !!c.clan && c.clan !== "Civilian-born", deal = (c) => c.contract || (c.contract = {});
const home = (c) => (c.kids || []).filter((k) => !k.dead && !k.estranged && !k.relative && k.age >= 1 && k.age < 18), grown = (c) => (c.kids || []).filter((k) => !k.dead && !k.estranged && !k.relative && k.age >= 18 && (k.bond || 0) >= 50);
/* everybody who has a reason, the worst quarrel first */
export const foesOf = (c) => (born(c) ? (c.clanRel || []).filter((r) => ["feud", "rivalry"].includes(r.kind) && [r.a, r.b].includes(c.clan)).map((r) => ({ n: r.a === c.clan ? r.b : r.a, kind: r.kind, since: r.since, why: r.why })).filter((x) => !(c.extinct || []).includes(x.n) && !(c.broken || []).includes(x.n)).sort((a, b) => (b.kind === "feud") - (a.kind === "feud") || a.since - b.since) : []);
const reason = (f) => "The " + f.n + " have " + (f.kind === "feud" ? "been in a feud with your clan" : "been rivals of your clan") + " since " + f.since + (f.why ? ", because of " + String(f.why).replace(/^because of /, "") : "") + ".";
const ready = (c) => (c.guarded >= c.year - 1 ? 12 : 0);
export const chance = { stay: (c, two) => at(40 + power(c) * 0.32 + grown(c).length * 4 + ready(c) - (two ? 16 : 0), 25, 90), guard: (c, two) => at(46 + (c.standing || 0) * 0.4 + ready(c) - (two ? 10 : 0), 30, 92), buy: (c) => at(48 + (c.stats.int || 0) * 0.4, 45, 90) };
function wrong(c, L, s) {
  const by = s.two ? "the " + s.by + " and the " + s.two : "the " + s.by, was = c.health; c.health = Math.max(5, was - rr(22, 42)); const lost = []; home(c).forEach((k) => { if (lost.length < 2 && roll(15)) lost.push(k); }); if (grown(c).length && lost.length < 2 && roll(12)) lost.push(grown(c)[0]);
  P(L, "They came before sunrise, and you could not stop them. " + (lost.length ? lost.map((k) => F(k) + " was killed at " + k.age).join(", and ") + ". " : "Everybody in your family lived. ") + "You were wounded. −" + (was - c.health) + " health.", "b"); ask("houseHit", c, L, by, s.two ? 3 : 2); lost.forEach((k) => dies(c, L, k, "in an attack on your house")); if (lost.length) deal(c).debt = { n: s.by, who: lost[0].name, y: c.year };
  if (born(c)) { setClanRel(c, c.clan, s.by, "feud", "an attack on the house of " + c.name); if (s.two) setClanRel(c, c.clan, s.two, "feud", "an attack on the house of " + c.name); }
}
const held = (c, L, s, t) => { c.standing = cl(c.standing + 5); deal(c).safe = c.year + 6; P(L, t, "e"); };
const choices = (c, s) => {
  const two = !!s.two, l = [
    { t: "Leave until spring", s: "Nobody is hurt. You have one action less this year, and nobody protects the house.", e: (c2, L, s2) => { c2.actions = Math.max(0, c2.actions - 1); P(L, "You spent the winter with relatives. When you came back, the door had been broken open.", "n"); ask("houseHit", c2, L, s2.two ? "the " + s2.by + " and the " + s2.two : "the " + s2.by, 1); } },
    { t: "Stay, and get ready", s: chance.stay(c, two) + "% that you drive them away. If not, you are wounded, and members of your family can die." + (ready(c) ? " The traps and seals around your house help you." : ""), e: (c2, L, s2) => { if (roll(chance.stay(c2, !!s2.two))) { c2.kills = (c2.kills || 0) + 2; held(c2, L, s2, "They came on the third night. You had been waiting for them" + (grown(c2).length ? " together with " + F(grown(c2)[0]) : "") + ", and drove them away before they reached the house. Two of them are dead."); } else wrong(c2, L, s2); } },
    { t: "Ask the village for guards", s: chance.guard(c, two) + "% that it is enough. The higher your standing, the more people come. It costs you 3 standing.", e: (c2, L, s2) => { const ok = roll(chance.guard(c2, !!s2.two)); c2.standing = cl(c2.standing - 3); if (ok) held(c2, L, s2, "The village sent eight guards. The attackers saw the lights, and turned around at the edge of the forest. One of them was caught, and said who had sent him."); else wrong(c2, L, s2); } }];
  if (two && c.ryo >= PRICE) l.push({ t: "Offer the " + s.two + " money to stay at home", s: chance.buy(c) + "% that they take the " + money(PRICE) + ". Then only one clan comes, and guards are waiting for it. If they refuse, you still have time to leave.", e: (c2, L, s2) => { if (roll(chance.buy(c2))) { c2.ryo -= PRICE; if (born(c2)) setClanRel(c2, c2.clan, s2.two, "rivalry", "money that was paid for a quiet night"); held(c2, L, s2, "The " + s2.two + " took the money and told you the night the " + s2.by + " wanted to come. Guards were waiting for them."); } else { c2.actions = Math.max(0, c2.actions - 1); P(L, "The " + s2.two + " refused, so you left with your whole family that same night. When you came back in spring, the door had been broken open.", "n"); ask("houseHit", c2, L, "the " + s2.by + " and the " + s2.two, 1); } } });
  return l;
};
scenes({
  "night:one": { who: false, urgent: true, head: "YOUR HOUSE", t: (c, s) => "An Attack by the " + s.by, d: (c, s) => "For three nights somebody has been standing at the edge of the forest and counting the people who go in and out of your house. Your neighbor has recognized one of them. " + reason(s.f), a: choices },
  "night:two": { who: false, urgent: true, head: "YOUR HOUSE", t: (c, s) => "An Attack by the " + s.by + " and the " + s.two, d: (c, s) => "A trader tells you that the " + s.by + " and the " + s.two + " have both bought oil and rope from him in the same week, and that both have asked how many people sleep in your house. " + reason(s.f) + " " + reason(s.g), a: choices },
});
export function peril(c) { if (c.watching || c.canonId || c.age < 18 || c.rank < 2 || c.rogue || c.jail) return 0; const D = c.contract || {}, l = foesOf(c); if (!l.length || (D.night && c.year - D.night < 15) || D.safe > c.year || !(l[0].kind === "feud" || eraOf(c).hideVillages)) return 0; /* an attack does not wait because there was another letter in the same year (urgent), so the number itself is what happens */ return (l[0].kind === "feud" ? 1.7 : 0.75) * (eraOf(c).hideVillages ? 2 : 1) * (atWarWith(c, c.village).length ? 1.4 : 1) * (c.rank >= 5 ? 1.3 : 1) * safer(c); }
onYear("an attack at night", (c) => { if (Math.random() * 100 >= peril(c)) return; const l = foesOf(c), two = l.length > 1 && roll(40); if (queueScene(c, two ? "night:two" : "night:one", { by: l[0].n, f: l[0], ...(two ? { two: l[1].n, g: l[1] } : {}) })) deal(c).night = c.year; });
void clanRelOf;
