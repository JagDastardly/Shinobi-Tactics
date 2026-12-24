/* Who you might marry, and what would come with them. Everybody has a clan and a nature of their own; you can see
   part of it, and learn the rest by knowing them. Their half goes to the children (childOf in nature.js). */
import { P, cl, givenName, money, pick, power, randName, roll, rr } from "../core/helpers.js";
import { CLANS } from "../data/villages.js";
import { clanAt, others } from "../clans/realm.js";
import { TRAITS, perk } from "../data/gifts.js";
import { rollGifts } from "./nature.js";
import { onYear } from "./registry.js";

/* what a person carries, whether or not you ever find out. best: at least one gift */
export function natureOf(best) { let g; for (let i = 0; i < 12; i++) { g = rollGifts(50, !best); if (!best || g.traits.some((id) => TRAITS[id].kind === "gift")) break; } return { traits: g.traits.filter((id) => id !== "host" && id !== "prodigy").slice(0, 3), apt: g.apt }; }
const clanless = "Civilian-born";
export const clanOf = (p) => (p && p.clan) || clanless;
const alive = (c, n) => others(c).includes(n);
export function suitors(c) {
  const g = () => (roll(50) ? "m" : "f"); const list = []; const blood = CLANS.filter((x) => x.n !== clanless && !x.celestial && x.n !== c.clan && alive(c, x.n));
  const near = (() => { const s = g(); return { kind: "near", name: randName(s), clan: clanless, rel: rr(44, 60), cost: 0, gift: natureOf(roll(45)), d: "You met by accident, twice." }; })(); list.push(near);
  if (!c.rogue && blood.length) { const k = blood.find((x) => x.n === c.promised) || pick(blood), s = g(), kn = clanAt(c, k.n); list.push({ kind: "clan", name: givenName(s) + " " + k.n, clan: k.n, rel: rr(30, 44), cost: Math.round((90 + (k.kg ? 130 : 30) + rr(0, 60)) * (0.5 + kn.p / 100) * (1 - Math.max(-0.5, Math.min(0.6, kn.op / 100)))) * (c.promised === k.n ? 0 : 1) * (1 - perk(c, "match") * 0.2) * 1000, need: kn.op >= 30 || c.promised === k.n ? 0 : 45, gift: natureOf(true), d: c.promised === k.n ? "It was in the treaty. You have both been told to be polite." : kn.op <= -25 ? "The two clans are not speaking. The two of you have been, for some time." : "The matchmaker knows a cousin of the family. The family knows what it is worth." }); }
  const s = g(); const far = natureOf(true); if (!far.traits.some((id) => TRAITS[id].kind === "flaw") && roll(70)) { const f = pick(Object.keys(TRAITS).filter((id) => TRAITS[id].kind === "flaw" && TRAITS[id].born && !TRAITS[id].need && !far.traits.some((q) => ((TRAITS[q].un) || []).includes(id)))); if (f) far.traits.push(f); } const k = roll(40) && blood.length ? pick(blood).n : clanless;
  list.push({ kind: "far", name: k === clanless ? randName(s) : givenName(s) + " " + k, clan: k, rel: rr(24, 38), cost: 0, gift: { ...far, traits: far.traits.slice().sort((a, b) => (TRAITS[b].kind === "flaw" ? 1 : 0) - (TRAITS[a].kind === "flaw" ? 1 : 0)) }, d: "You were on opposite sides of something, once. Neither of you has said which." });
  for (let i = 0; i < perk(c, "match"); i++) { const s2 = g(); list.push({ kind: "near", name: randName(s2), clan: clanless, rel: rr(46, 62), cost: 0, gift: natureOf(true), d: "Your family knew their family. Somebody arranged for you both to be early." }); }
  return list;
}
/* new faces once a year */
export function askAround(c) { if (!c.suitors || c.suitors.y !== c.year) c.suitors = { y: c.year, list: suitors(c) }; return c.suitors.list; }
export const seen = (p) => { const t = ((p || {}).gift || {}).traits || []; return t.slice(0, p.married || p.since || p.rel >= 75 ? 9 : p.rel >= 60 ? 2 : 1); };
export const whyNot = (c, p) => (p.need && c.standing < p.need ? "Not with your standing" : p.cost > c.ryo ? "You cannot pay it" : null);
export function court(c, L, i) {
  const p = ((c.suitors || {}).list || [])[i]; if (!p || c.crush || c.spouse || whyNot(c, p)) return false; c.ryo -= p.cost; c.crush = { name: p.name, rel: p.rel, clan: p.clan, gift: p.gift }; c.suitors.list = []; if (p.kind === "clan") c.promised = null;
  P(L, p.cost ? money(p.cost) + ", in an envelope nobody mentioned. " + p.name + " looked at you over the tea for some time. “Well,” " + p.name.split(" ")[0] + " said, “you are not what they told me.”" : "You started spending time with " + p.name + ". It is going somewhere.", "g"); return true;
}
/* anybody met before this, or by some other road */
export function settle(p) { if (p && !p.gift) p.gift = natureOf(roll(50)); if (p && !p.clan) { const w = p.name.split(" ").pop(); p.clan = CLANS.some((x) => x.n === w) ? w : clanless; } return p; }
onYear("the match", (c, L) => { settle(c.crush); settle(c.spouse); const s = c.spouse; if (s && s.gift && !s.shown && c.year - (s.since || c.year) >= 1) { s.shown = 1; const t = s.gift.traits.map((id) => TRAITS[id].n.toLowerCase()); if (t.length) P(L, "You know " + s.name.split(" ")[0] + " properly now: " + t.join(", ") + ".", "n"); } void cl; void power; });
