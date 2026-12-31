/* Who you might marry, and what would come with them. Everybody has a clan and a nature of their own; you can see
   part of it, and learn the rest by knowing them. Their half goes to the children (childOf in nature.js). */
import { BEASTS, CHOOSABLE } from "../data/beasts.js";
import { asHuman, wearMore } from "../core/genesMore.js";
import { freshLook } from "../core/home.js";
import { couldLove, other } from "../core/drawn.js";
import { P, cl, money, pick, power, randName, roll, rr, clanName } from "../core/helpers.js";
import { CLANS } from "../data/villages.js";
import { clanAt, others } from "../clans/realm.js";
import { TRAITS, perk } from "../data/gifts.js";
import { rollGifts } from "./nature.js";
import { ask, onYear } from "./registry.js";
import { line } from "./lines.js";
import { placeOf } from "../core/facts.js";
import "../data/lines/years.js";
import { firstName } from "../core/text.js";

/* what a person carries, whether or not you ever find out. best: at least one gift */
export function natureOf(best) { let g; for (let i = 0; i < 12; i++) { g = rollGifts(50, !best); if (!best || g.traits.some((id) => TRAITS[id].kind === "gift")) break; } return { traits: g.traits.filter((id) => id !== "host" && id !== "prodigy").slice(0, 3), apt: g.apt }; }
const clanless = "Civilian-born";
export const clanOf = (p) => (p && p.clan) || clanless;
const alive = (c, n) => others(c).includes(n);
/* now and then somebody from a family with the blood of an animal, who lives far from any village. Their children can have it as well */
function wild(c, p, sex) {
  if ((c.art || 0) < 3 || p.clan !== clanless || !roll(8)) return p; const k = pick(CHOOSABLE), B = BEASTS[k], b = { k, much: roll(65) ? 1 : 0, color: pick(Object.keys(B.colors)) }, l = asHuman(freshLook(p.name, { vid: (c.cult || {}).vid || c.village, gender: sex, age: c.age }));
  return { ...p, look: wearMore(l, { beast: b }, l.skin, p.name), d: "One of the " + B.people + ". The family comes from " + B.home + ", and there are not many of them left." };
}
export function suitors(c) {
  /* whoever comes to you is somebody who could love you */
  const g = () => (roll(96) ? other(c.gender) : c.gender === "f" ? "f" : "m"), named = (s, sur) => { let n = ""; for (let i = 0; i < 60; i++) { n = sur ? clanName(s, sur) : randName(s); if (couldLove(n, s, c.gender)) break; } return n; }; const list = []; const blood = CLANS.filter((x) => x.n !== clanless && !x.celestial && x.n !== c.clan && alive(c, x.n));
  /* somebody you know already, or whom your people know, comes before every stranger */
  (ask("singles", c) || []).slice(0, 2).forEach((x) => list.push({ kind: "near", known: 1, name: x.n, gender: x.g, clan: x.p.clan || clanless, rel: Math.max(30, typeof x.p.rel === "number" ? x.p.rel : 30), cost: 0, gift: natureOf(roll(60)), ...(x.p.look ? { look: x.p.look } : {}), d: ask("whoIs", c, x.n) || "You have known each other for a long time." }));
  if (list.length < 2) { const s = g(), n = named(s); list.push({ kind: "near", name: n, gender: s, clan: clanless, rel: rr(44, 60), cost: 0, gift: natureOf(roll(45)), d: line(c, "meet", { n: firstName(n) }) }); }
  if (!c.rogue && blood.length) { const k = blood.find((x) => x.n === c.promised) || pick(blood), s = g(), kn = clanAt(c, k.n); list.push({ kind: "clan", name: named(s, k.n), gender: s, clan: k.n, rel: rr(30, 44), cost: Math.round((90 + (k.kg ? 130 : 30) + rr(0, 60)) * (0.5 + kn.p / 100) * (1 - Math.max(-0.5, Math.min(0.6, kn.op / 100)))) * (c.promised === k.n ? 0 : 1) * (1 - perk(c, "match") * 0.2) * 1000, need: kn.op >= 30 || c.promised === k.n ? 0 : 45, gift: natureOf(true), d: c.promised === k.n ? "Your clans agreed on this marriage in a treaty." : kn.op <= -25 ? "Your clans do not talk to each other, but the two of you have been writing letters for a while." : "A matchmaker has suggested it. The family would agree if the present is good enough." }); }
  const s = g(); const far = natureOf(true); if (!far.traits.some((id) => TRAITS[id].kind === "flaw") && roll(70)) { const f = pick(Object.keys(TRAITS).filter((id) => TRAITS[id].kind === "flaw" && TRAITS[id].born && !TRAITS[id].need && !far.traits.some((q) => ((TRAITS[q].un) || []).includes(id)))); if (f) far.traits.push(f); } const k = roll(40) && blood.length ? pick(blood).n : clanless;
  list.push(wild(c, { kind: "far", name: k === clanless ? named(s) : named(s, k), gender: s, clan: k, rel: rr(24, 38), cost: 0, gift: { ...far, traits: far.traits.slice().sort((a, b) => (TRAITS[b].kind === "flaw" ? 1 : 0) - (TRAITS[a].kind === "flaw" ? 1 : 0)) }, d: "You once fought on opposite sides near " + placeOf(c) + ", and met again at an inn years later." }, s));
  for (let i = 0; i < perk(c, "match"); i++) { const s2 = g(); list.push({ kind: "near", name: named(s2), gender: s2, clan: clanless, rel: rr(46, 62), cost: 0, gift: natureOf(true), d: "Your families know each other, and somebody made sure that both of you came an hour too early." }); }
  return list;
}
/* new faces once a year */
export function askAround(c) { if (!c.suitors || c.suitors.y !== c.year) c.suitors = { y: c.year, list: suitors(c) }; return c.suitors.list; }
export const seen = (p) => { const t = ((p || {}).gift || {}).traits || []; return t.slice(0, p.married || p.since || p.rel >= 75 ? 9 : p.rel >= 60 ? 2 : 1); };
export const whyNot = (c, p) => (p.need && c.standing < p.need ? "Not with your standing" : p.cost > c.ryo ? "You cannot pay it" : null);
export function court(c, L, i) {
  const p = ((c.suitors || {}).list || [])[i]; if (!p || c.crush || c.spouse || whyNot(c, p)) return false; c.ryo -= p.cost; /* a grown-up gets to know them first (systems/courting.js). Two families who have agreed on it are quicker */ if (c.age >= 18 && ask("suitor", c, p)) { c.suitors.list = []; if (p.kind === "clan") c.promised = null; P(L, p.cost ? "Your present was worth " + money(p.cost) + ", and both families have agreed. " + p.name + " looked at you over the tea for a while. “You aren't what they told me,” said " + firstName(p.name) + "." : c.crush ? "Both families have agreed. You and " + p.name + " are together now." : "You had tea with " + p.name + ", and want to see " + (p.gender === "f" ? "her" : "him") + " again.", "g"); return true; } if (p.known) { ask("courtKnown", c, L, p.name); if (!c.crush) return false; } else c.crush = { name: p.name, rel: p.rel, clan: p.clan, gift: p.gift, gender: p.gender, ...(p.look ? { look: p.look } : {}) }; c.suitors.list = []; if (p.kind === "clan") c.promised = null;
  P(L, p.cost ? "Your present was worth " + money(p.cost) + ". " + p.name + " looked at you over the tea for a while. “You aren't what they told me,” said " + firstName(p.name) + "." : "You and " + p.name + " are seeing each other now.", "g"); return true;
}
/* anybody met before this, or by some other road */
export function settle(p) { if (p && !p.gift) p.gift = natureOf(roll(50)); if (p && !p.clan) { const w = p.name.split(" ").pop(); p.clan = CLANS.some((x) => x.n === w) ? w : clanless; } return p; }
onYear("the match", (c, L) => { settle(c.crush); settle(c.spouse); const s = c.spouse; if (s && s.gift && !s.shown && c.year - (s.since || c.year) >= 1) { s.shown = 1; const t = s.gift.traits.map((id) => TRAITS[id].n.toLowerCase()); if (t.length) P(L, "You know " + firstName(s.name) + " properly now: " + t.join(", ") + ".", "n"); } void cl; void power; });
