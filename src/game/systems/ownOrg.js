/* An organization of your own. The groups that are there already can be joined (world/organizations.js), and whoever has a name, some money and two people who would follow them can found another one.
   It works like the others: it has members, strength and money, it has rivals, and the world deals with it (world/consequences.js). What it does for a living is taken from the group it is like.
     KINDS                      what it can be for: { k: { n, like: an organization in ORG_DEFS whose work and choices it has, head, d } }
     foundBlock(c)              why you cannot found one, or null            followers(c)   who would come along
     foundOwn(c, L, o)          o: { n, k, u: the uniform (data/uniforms.js), who: [names] }
     askIn(c, L, n), wearIt(c), redress(c, u)      somebody else joins, you wear the clothes or not, and new clothes for everybody
   o.own: who founded it. o.folk: [names] of those you know. It goes on when you are gone: your heir begins in it as one of the trusted */
import { P, cl, money, power } from "../core/helpers.js";
import { hasTime, spendTime } from "../core/time.js";
import { hasDied } from "../core/records.js";
import { firstName } from "../core/text.js";
import { freshName, newsItem } from "../data/shinobi.js";
import { chron } from "../world/chronicle.js";
import { remember } from "../world/memory.js";
import { circle } from "./party.js";
import { trustOf } from "./cell.js";
import { orgDef } from "../world/organizations.js";
import { onHeir, onYear } from "./registry.js";
import { oddsWord, tryOdds } from "./scenes.js";

export const KINDS = {
  blades: { n: "Fight for Pay", like: "mercs", head: "Captain", d: "You take contracts in wars and on the road, and keep to them until they are over." },
  healers: { n: "Heal People", like: "medics", head: "First Healer", d: "You go where people are hurt, and ask nobody which side they are on." },
  traders: { n: "Trade", like: "guild", head: "Master", d: "You carry goods from one country to the next, and get better known in every harbor." },
  listeners: { n: "Know Things", like: "network", head: "Listener", d: "You have ears in every inn, and sell what they hear." },
  guards: { n: "Take People In", like: "monks", head: "Keeper", d: "You have a house with an open door, for everybody who runs from a war." },
  hunters: { n: "Hunt the Wanted", like: "stations", head: "First Hunter", d: "You bring in people nobody else dares to look for." },
  sealers: { n: "Make Seals", like: "seals", head: "Master Sealer", d: "You draw seals for whoever can pay, and teach others how it is done." },
  thieves: { n: "Take What Others Have", like: "syndicate", head: "Boss", d: "You take a share of everything that crosses the bridges you have chosen." },
};
export const COST = 300000;
export const mineOf = (c) => (c.org ? (c.orgs || []).find((o) => o.id === c.org.id && !o.gone) || null : null);
export const leads = (c) => { const o = mineOf(c); return !!o && o.leader === c.name; };
/* people who trust you enough to leave something behind for you. The ones who love you, teach you or are your children come along in another way */
export const followers = (c) => circle(c).filter((m) => ["squad", "friend", "rival", "pupil", "blood", "wed"].includes(m.k) && trustOf(m.p) >= 58 && !m.p.hostage && !(m.p.age && m.p.age < 15) && !((mineOf(c) || {}).folk || []).includes(m.p.name)).sort((a, b) => trustOf(b.p) - trustOf(a.p));
export function foundBlock(c) {
  if (c.org) return "You belong to an organization already"; if (c.akatsuki) return "You wear a ring of the Akatsuki"; if (c.rank >= 6) return "You lead a village already"; if ((c.age || 0) < 18) return "You have to be eighteen"; if (!c.rogue && c.rank < 3) return "You have to be a Chunin, or without a village";
  if (power(c) < 46) return "You have to be stronger first: Power B"; if ((c.ryo || 0) < COST) return "It costs " + money(COST); if (followers(c).length < 2) return "Two people have to trust you enough to come along"; return null;
}
export function foundOwn(c, L, q) {
  if (foundBlock(c) || !KINDS[q.k] || !String(q.n || "").trim()) return false; const K = KINDS[q.k], n = String(q.n).trim().slice(0, 40), who = followers(c).filter((m) => (q.who || []).includes(m.p.name)).slice(0, 5); if (who.length < 2) return false; c.ryo -= COST;
  const o = { id: "own" + ((c.orgs || []).length + 1) + "_" + c.year, n, kind: K.n, k: q.k, like: K.like, head: K.head, leader: c.name, leaderId: null, members: 6 + who.length * 3, str: Math.round(cl(14 + power(c) * 0.3 + who.length * 3)), wealth: 20, founded: c.year, stance: ((orgDef(K.like) || {}).stances || [[null]])[0][0], rival: null, gone: null, hist: [], custom: true, own: c.name, founder: c.name, folk: who.map((m) => m.p.name), u: { ...q.u } };
  c.orgs = (c.orgs || []).concat([o]); c.org = { id: o.id, rank: 3, rep: 10, since: c.year, wear: 1 }; who.forEach((m) => { m.p.org = o.id; remember(c, m.p.name, "You asked me to be there when you founded " + n, 7); });
  const names = who.map((m) => m.p.name), list = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0]; chron(c, { cat: "villages", line: c.name, big: true, txt: c.name + " founds " + n + ", together with " + list + "." }); newsItem(c, "There is a new organization: " + n + ". It was founded by " + c.name + ".", "THE VILLAGES", true);
  P(L, "You have founded " + n + ", together with " + list + ". The first " + o.members + " members were there that evening, and all of them wore the same clothes.", "e"); return true;
}
/* somebody else you know joins. It depends on how much they trust you, and on what the group does */
export const askOdds = (c, p) => Math.round(cl((trustOf(p) - 40) * 1.5 + 18, 5, 95));
export const askWord = (c, p) => oddsWord(askOdds(c, p));
export function askIn(c, L, n) {
  const o = mineOf(c), m = followers(c).find((x) => x.p.name === n); if (!o || !leads(c) || !m || !hasTime(c, "people")) return false; spendTime(c, "people"); const f = firstName(n);
  if (tryOdds(askOdds(c, m.p))) { o.folk = (o.folk || []).concat([n]); m.p.org = o.id; o.members += 1; o.str = cl(o.str + 3); remember(c, n, "You asked me to join " + o.n, 5); P(L, n + " is a member of " + o.n + " now, and looks good in your colors.", "g"); } else P(L, f + " thought about it for a week, and said no. “It's yours. I'd only be somebody who came later,” " + (m.p.g === "f" || m.p.gender === "f" ? "she" : "he") + " said.", "n"); return true;
}
export function wearIt(c) { if (c.akatsuki) { c.akatsuki.wear = c.akatsuki.wear ? 0 : 1; return; } if (c.org) c.org.wear = c.org.wear ? 0 : 1; }
export function redress(c, u) { const o = mineOf(c); if (!o || !o.u || o.leader !== c.name) return false; o.u = { ...o.u, ...u }; return true; }
/* the people you know in it make it stronger, as long as they are there */
onYear("your organization", (c) => { const o = mineOf(c); if (!o || !o.own || c.watching) return; o.folk = (o.folk || []).filter((n) => !hasDied(c, n)); if (o.leader === c.name) { o.str = Math.round(cl(o.str + (o.folk.length * 2 + power(c) * 0.06 - 6) * 0.35)); const more = (o.members * (o.str - 30)) / 230 * Math.max(0, 1 - o.members / 420); o.members = Math.max(3, o.members + (more > 0 ? Math.max(1, Math.round(more)) : Math.round(more))); } });
onHeir("an organization of the family", (old, nc) => {
  const o = (nc.orgs || []).find((x) => x.own && x.leader === old.name && !x.gone); if (!o) return; const l = (o.folk || []).filter((n) => !hasDied(old, n) && n !== nc.name), grown = nc.age >= 15; o.leader = l[0] || freshName(nc, null); if (grown) nc.org = { id: o.id, rank: 1, rep: 30, since: nc.year };
  chron(nc, { cat: "villages", line: old.name, txt: o.leader + " leads " + o.n + ", which " + old.name + " had led before." + (grown ? " " + nc.name + " belongs to it." : "") });
});
