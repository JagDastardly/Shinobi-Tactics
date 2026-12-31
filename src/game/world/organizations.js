/* Organizations, the Akatsuki inside, the Bingo Book */
import { noteError } from "../core/errors.js";
import "./lands.js"; /* load order: keep this line first */
import { akaCrew, lives, storyOn } from "./figures.js";
import { VILLAGES } from "../data/villages.js";
import { MOVES } from "../data/jutsu.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { isDead } from "./named.js";
import { chron, chronById } from "./chronicle.js";
import { landOf, landPayMult, landsTick } from "./lands.js";
import { knowSteal } from "./institutions.js";
import { addTitle, villageExists } from "./kagelines.js";
import { vName2, there } from "./incidents.js";
import { P, cl, learn, money, pick, power, roll, rr } from "../core/helpers.js";
import { bookName } from "../powers/arts.js";
import { ask } from "../systems/registry.js";
import { open } from "../core/know.js";
import { placeOf } from "../core/facts.js";
import { hasDied } from "../core/records.js";
import { likeFolk } from "./friction.js";
import { overBounty } from "./wanted.js";
import { leads } from "../core/leads.js";


/* ============================ ORGANIZATIONS ============================
   The world is not villages and missing-nin. There are samurai who owe
   nobody, merchants who own the roads, monks who take in anybody, companies
   that fight for whoever pays, syndicates that own the fences, seal-makers,
   spies, and a cell of former ANBU that officially does not exist. They have
   leaders, members, rivals and histories, and you can belong to one. */
export const ORG_DEFS = [
  { id: "samurai", since: [800, 850], n: "The Samurai of the Land of Iron", kind: "Samurai", leader: "Mifune", head: "General of the Samurai", str: 80, rival: "mercs",
    d: "Neutral, disciplined, and the only army on the continent that has never been hired.", req: (c) => !c.rogue && c.stats.tai >= 45, reqTxt: "No bounty, and Taijutsu at B",
    work: "Stand a watch on the Iron road", stances: [["neutral", "Strict neutrality"], ["escort", "Escort envoys of all five"]] },
  { id: "guild", since: [893, 905], n: "The Shipping Guild of Waves", kind: "Merchant guild", head: "Master of the Guild", str: 60, rival: "syndicate",
    d: "Owns half the ships on the eastern coast and most of the harbor masters.", req: (c) => c.ryo >= 50000, reqTxt: "A stake of 50,000 ryo",
    work: "Run a cargo", stances: [["fair", "Fair prices"], ["gouge", "Charge what the war will bear"]] },
  { id: "stations", since: [902, 912], n: "The Bounty Stations", kind: "Hunter network", head: "Keeper of the Ledger", str: 55, rival: "syndicate",
    d: "Offices in every border town that pay for wanted people, dead or alive.", req: () => true, reqTxt: "Anybody who can bring in a head",
    work: "Collect on a bounty", stances: [["open", "Pay anyone"], ["villages", "Only pay on village listings"]] },
  { id: "medics", since: [929, 941], n: "The Order of the Quiet Hand", kind: "Medical order", head: "First Hand", str: 45, rival: null,
    d: "Healers who cross every front and treat whoever is bleeding. Every village has asked them for help at some time.", req: (c) => c.stats.con >= 30 || (c.jutsu || []).some((j) => /Mystical Palm|Healing|Medical/.test(j)), reqTxt: "A healing technique, or a steady hand (Control at C)",
    work: "Tend a war zone", stances: [["all", "Treat every side"], ["civilians", "Civilians first"]] },
  { id: "monks", since: [780, 840], n: "The Fire Temple", kind: "Monastery", head: "Head Monk", str: 50, rival: null,
    d: "Warrior monks who guard a temple, a forest and the right of anybody fleeing a war to sleep inside their walls.", req: (c) => !c.akatsuki, reqTxt: "Anybody who is not in the Akatsuki",
    work: "Shelter refugees", stances: [["open", "Open gates"], ["closed", "Guard the temple only"]] },
  { id: "mercs", since: [941, 948], n: "The Red Rope Company", kind: "Mercenaries", head: "Captain of the Company", str: 50, rival: "samurai",
    d: "Two hundred fighters who work for whoever pays. They have never changed sides before a contract was over.", req: (c) => power(c) >= 40, reqTxt: "Power C",
    work: "Take a contract", stances: [["highest", "Fight for the highest bidder"], ["weaker", "Fight for the weaker side"]] },
  { id: "syndicate", since: [880, 900], n: "The Tanzaku Syndicate", kind: "Criminal syndicate", head: "Oyabun", str: 55, rival: "guild",
    d: "Gambling houses, fences, smugglers and the bridge tolls on four rivers. Not in the Bingo Book, because nobody can prove who runs it.", req: (c) => c.rogue || (c.infamy || 0) >= 20 || (c.darkDeeds || 0) >= 2, reqTxt: "A reputation (infamy 20) or no village",
    work: "Run a racket", stances: [["expand", "Expand into a new country"], ["low", "Lie low"]] },
  { id: "seals", since: [947, 955], n: "The Uzushio Seal Guild", kind: "Seal masters", head: "Grand Sealer", str: 35, rival: null,
    d: "What is left of the Uzumaki craft, sold by the scroll to anybody who can pay for it and read it.", req: (c) => c.stats.int >= 45, reqTxt: "Intellect at B",
    work: "Draft seals for sale", stances: [["sell", "Sell to anyone"], ["guard", "Sell only to villages"]] },
  { id: "network", since: [903, 925], n: "The Paper Lantern Network", kind: "Intelligence network", head: "The Lamplighter", str: 45, rival: "root",
    d: "Informants in every inn, teahouse and bathhouse on the continent, and a price list for what they hear.", req: (c) => c.stats.int >= 45, reqTxt: "Intellect at B",
    work: "Gather secrets", stances: [["sell", "Sell to the highest bidder"], ["court", "Sell only to the Iron Scales"]] },
  { id: "root", since: [951, 958], till: 1000, n: "Root", kind: "Former ANBU cell", leader: "Danzo Shimura", leaderId: "danzo", head: "Head of Root", str: 60, rival: "network", home: "konoha",
    d: (c) => (c.year >= 991 ? "A division of ANBU that the Hokage has disbanded, and that works on in secret." : "A division of ANBU that takes its orders from the head of Root, and not from the Hokage."), req: (c) => !!c.anbu && c.village === "konoha", reqTxt: "ANBU of the Leaf",
    work: "Take an order that does not exist", stances: [["loyal", "Serve the village"], ["own", "Serve Root"]] },
];

export const ORG_RANKS = ["Member", "Trusted", "Lieutenant"];

export const orgDef = (id) => ORG_DEFS.find((o) => o.id === id);
/* what a group is and does. One that a player has founded works like the group it is like (systems/ownOrg.js) */
export const defOf = (o) => { if (!o) return null; const d = orgDef(o.id); if (d) return d; const like = o.like && orgDef(o.like); return like ? { ...like, id: o.id, n: o.n, head: o.head || like.head, d: "Founded by " + (o.own || o.leader) + " in " + o.founded + ".", req: () => false, reqTxt: "Whoever " + o.leader + " asks" } : { head: "Leader", d: "A band of people with nowhere else to go.", stances: [["hide", "Stay hidden"]], work: "Help", req: () => false, reqTxt: "They choose their members themselves" }; };

export const orgStr = (c, id) => { const o = c.orgs && c.orgs.find((x) => x.id === id); return o && !o.gone ? o.str : 0; };

/* somebody from the story leads a group only where the people of the story live */
const led = (c, d) => (d.leaderId && NAMED[d.leaderId] && !isDead(c, d.leaderId) && lives(c, d.leaderId) ? { leader: NAMED[d.leaderId].name, leaderId: d.leaderId } : { leader: storyOn(c) && d.leader ? d.leader : freshName(c, null), leaderId: storyOn(c) ? d.leaderId || null : null });
/* a group exists from the time in which it was founded, and what it came from has happened by then. since: the years in which that can be, till: the year in which it ends in the history of the series */
const isThere = (c, d) => c.year >= d.since[0] && !(d.till && storyOn(c) && c.year > d.till), born = (d, y) => rr(d.since[0], Math.max(d.since[0], Math.min(d.since[1], y))), wasFounded = (c, d) => c.year >= d.since[1] || born(d, d.since[1]) <= c.year;
const newOrg = (c, d, o) => ({ id: d.id, n: d.n, kind: d.kind, ...led(c, d), members: rr(40, 400), str: d.str + rr(-8, 8), wealth: rr(30, 70), founded: born(d, c.year), stance: d.stances[0][0], rival: d.rival, gone: null, hist: [], ...(o || {}) });
export const orgSays = (c, d) => (typeof d.d === "function" ? d.d(c) : d.d);
export const orgsInit = (c) => ORG_DEFS.filter((d) => isThere(c, d) && wasFounded(c, d)).map((d) => newOrg(c, d));

export function orgTick(c, L) {
  if (!c.orgs) c.orgs = orgsInit(c);
  ORG_DEFS.forEach((d) => { const o = c.orgs.find((q) => q.id === d.id);
    /* founded while you live: it is in the paper. A life from before 23 has years in which nobody could have founded it */
    if (!o && isThere(c, d) && (c.year >= d.since[1] || roll(100 / (d.since[1] - d.since[0] + 1)))) { const n = newOrg(c, d, { members: rr(20, 60), str: d.str - 12, founded: Math.min(c.year, d.since[1]) }); c.orgs.push(n); if (n.founded === c.year) chron(c, { cat: "villages", txt: n.n + (many(n.n) ? " have" : " has") + " been founded, and " + n.leader + " leads " + (many(n.n) ? "them" : "it") + "." }); }
    else if (o && !o.splitFrom && !o.mine && typeof o.founded === "number" && (o.founded < d.since[0] || o.founded > Math.max(d.since[1], c.birthYear || 0))) o.founded = born(d, c.year); });
  const W = c.world || {};
  const wars = (W.wars || []).filter((w) => w.years > 0);
  c.orgs.forEach((o) => {
    if (o.gone) return;
    const d = orgDef(o.id) || { head: "Leader", str: 45, stances: [] };
    const note = (t, big) => { o.hist = (o.hist || []).concat([{ y: c.year, t }]).slice(-12); chron(c, { cat: "villages", big: !!big, txt: t }); };
    const base = (d && d.str) || 45;
    o.str = cl(o.str + (wars.length && ["mercs", "medics", "monks", "stations"].includes(o.id) ? 1 : 0) + (!wars.length && o.id === "guild" ? 1 : 0) + rr(-2, 2)
      + (o.str > base + 15 ? -3 : o.str < base - 15 ? 3 : 0), 5, 95);
    o.members = Math.max(12, Math.min(900, Math.round(o.members * (1 + (o.str - base) / 900) + rr(-3, 3))));
    o.wealth = cl(o.wealth + rr(-3, 4));
    /* a leader with a name in the histories goes when the histories say; anybody else, when their luck does */
    if (o.leaderId && isDead(c, o.leaderId)) {
      if (o.id === "root") { o.gone = c.year; note("Root ended with the death of " + o.leader + ". Those who are left have gone back to ANBU.", true); if (c.org && c.org.id === "root") { c.org = null; if (L) P(L, "Root does not exist anymore. Nobody told you, but you have had no orders for months.", "n"); } return; }
      o.leaderId = null; const old = o.leader; o.leader = freshName(c, null); note(o.n + " has a new " + d.head + ", " + o.leader + ", after the death of " + old + ".");
    } else if (!o.leaderId && o.leader && o.leader !== c.name && hasDied(c, o.leader)) { /* somebody whom others know can lead a group, and such a person can die elsewhere */
      const old = o.leader; o.leader = freshName(c, null); note(o.n + " has a new " + d.head + ", " + o.leader + ", after the death of " + old + ".");
    } else if (!o.leaderId && o.id !== "samurai" && o.leader !== c.name && roll(4)) { /* Mifune leads the samurai, and his court speaks with his name */
      const old = o.leader, q = ["mercs", "syndicate", "network"].includes(o.id) ? ask("outlaw", c, { lvl: 38 }) : null; o.leader = q ? q.name : freshName(c, null);
      if (q) { q.p.org = o.id; note(old + ", who led " + o.n + ", is gone. " + q.name + (q.from ? ", who once left " + vName2(q.from) + "," : "") + " has taken over.", true); } else note(pick([old + ", who led " + o.n + ", has died. " + o.leader + " has taken over.", old + " has been pushed out of " + o.n + ". " + o.leader + " has taken over.", old + " has left " + o.n + " for a house by the sea. " + o.leader + " has taken over."]));
    }
    /* rivals */
    const rv = o.rival && c.orgs.find((x) => x.id === o.rival && !x.gone);
    if (rv && roll(3)) {
      const win = o.str + rr(-15, 15) >= rv.str ? o : rv; const lose = win === o ? rv : o;
      win.str = cl(win.str + 4); lose.str = cl(lose.str - 6);
      note(win.n + " and " + lose.n + " have fought, because " + pick(["both of them wanted to use the same harbor", "one of them took a toll on the road of the other", "both wanted the reward for the same man", "both had been hired for the same quarrel, on different sides", "a letter had been stolen"]) + ". " + win.n + (many(win.n) ? " have" : " has") + " won.");
      if (c.org && (c.org.id === lose.id) && L) P(L, lose.n + " was beaten by " + win.n + ". Several members have left this year.", "b");
    }
    /* what each of them does to the world */
    if (o.id === "mercs" && wars.length && roll(40)) {
      const w = pick(wars); const side = o.stance === "weaker" ? ((W.stability || {})[w.a] || 50) < ((W.stability || {})[w.b] || 50) ? w.a : w.b : roll(50) ? w.a : w.b;
      if (w.line == null) w.line = 50; w.line = cl(w.line + (side === w.a ? 6 : -6));
      note(o.n + " fights for " + vName2(side) + " in its war with " + vName2(side === w.a ? w.b : w.a) + ".");
    }
    if (o.id === "guild" && o.stance === "gouge" && wars.length && W.lands) Object.values(W.lands).forEach((Ld) => { Ld.price = Math.min(260, Ld.price + 2); });
    if (o.id === "syndicate" && o.stance === "expand" && roll(12)) { o.lands = o.lands || []; const v = pick(VILLAGES.filter((x) => there(c, x.id) && !o.lands.includes(x.id))); if (v && W.stability) { o.lands.push(v.id); W.stability[v.id] = cl((W.stability[v.id] || 50) - rr(3, 7)); note(o.n + " has opened three gambling houses in the " + v.land + ", and lends money to people who lose."); } }
    if (o.id === "network" && roll(o.stance === "sell" ? 16 : 5)) { const l = VILLAGES.filter((x) => there(c, x.id)).map((x) => x.id), a = pick(l), b = pick(l.filter((x) => x !== a)); if (a && b) knowSteal(c, a, b, "stolen", o.n, L); }
  });
}

/* groups whose name is a plural: "The Bounty Stations have won" */
export const many = (n) => /Stations$|^The Samurai|^The (Reformed|Free|Old|True|Black|Second) Waves$|^The Children of/.test(n) || (/[a-z]s$/.test(n) && !/(ss|us)$/.test(n) && !/ (of|at|with|for|in|on|and) /.test(n)); /* The Magpies are, The House of a Thousand Knots is */

/* a fugitive with enough friends stops being a fugitive and starts being an organization */
export const FUGITIVE_ORGS = ["The Ashen Circle", "The Last Lantern", "The Hollow Hand", "The Children of the Burned Village", "The Unlisted", "The Gray Rain"];

export function foundOrg(c, e) {
  const n = pick(FUGITIVE_ORGS.filter((x) => !(c.orgs || []).some((o) => o.n === x)));
  if (!n) return null;
  const o = { id: "f" + ((c.orgs || []).length + 1) + "_" + c.year, n, kind: "Fugitive band", leader: e.name, leaderId: e.named || null, members: (e.allies || 2) * rr(3, 8), str: cl(30 + (e.pw || 60) / 3), wealth: 25, founded: c.year, stance: "hide", rival: null, gone: null, hist: [], custom: true };
  c.orgs = (c.orgs || []).concat([o]);
  e.org = o.id;
  chron(c, { cat: "outlaws", big: true, txt: e.name + ", who is listed in the Bingo Book, has founded " + n + " together with " + e.allies + " others." });
  newsItem(c, e.name + " has not been caught, and has founded a group: " + n + ". It already has members.", "BINGO BOOK", true);
  return o;
}

export function orgAct(c, L, kind, arg, val) {
  const o = (c.orgs || []).find((x) => x.id === (arg || (c.org && c.org.id)) && !x.gone);
  const d = defOf(o);
  if (!o) return;
  if (kind === "join") {
    if (c.org) { P(L, "You already belong to " + ((c.orgs.find((x) => x.id === c.org.id) || {}).n || "somebody") + ".", "n"); return; }
    if (!d.req(c)) { P(L, o.n + " said no, and was polite about it.", "b"); return; }
    if (o.id === "guild") c.ryo = Math.max(0, c.ryo - 50000);
    c.org = { id: o.id, rank: 0, rep: 5, since: c.year };
    o.members += 1;
    P(L, "You are a member of " + o.n + ". " + o.leader + ", the " + d.head + ", shook your hand and told you where to report.", "e");
    chron(c, { cat: "villages", line: c.name, txt: c.name + " joins " + o.n + "." });
    return;
  }
  if (!c.org || c.org.id !== o.id) return;
  const M = c.org;
  if (kind === "work") {
    M.rep = (M.rep || 0) + rr(6, 12); o.str = cl(o.str + 1);
    const W = c.world || {};
    const out = {
      samurai: () => { c.stats.tai = cl(c.stats.tai + 2); c.ryo += rr(20000, 45000); return "You spent a month on the Iron road, checked passes, and turned back two squads who were not allowed to use it."; },
      guild: () => { const g = Math.round(rr(40000, 120000) * landPayMult(c)); c.ryo += g; const l = VILLAGES.filter((v) => there(c, v.id) && v.id !== c.village), v = l.length ? pick(l) : null; if (v) likeFolk(c, v.id, 2, "your ship came with what people needed"); return "You sailed to the " + (v ? v.land : "next harbor") + " with a cargo of " + pick(["lacquer", "salt fish", "iron nails", "silk", "medicine"]) + " and came back. It earned you " + money(g) + "."; },
      stations: () => { const l = (c.bounties || []).filter((b) => b.lvl <= power(c) + 8), b = l.length ? pick(l) : null; if (!b) { c.ryo += 24000; return "There was nobody on the list you could have brought in. You helped the clerk with the old pages, and were paid " + money(24000) + "."; } const g = Math.round(b.pay * 0.7 / 1000) * 1000; c.ryo += g; c.bounties = c.bounties.filter((x) => x !== b); overBounty(c, b, "taken"); c.infamy = cl((c.infamy || 0) + 1); return "You brought in " + b.name + ", who was wanted" + (b.who ? " and whom you knew" : "") + ". The clerk compared the face with the page and paid you " + money(g) + ". The station has kept its share."; },
      medics: () => { c.stats.con = cl(c.stats.con + 2); c.standing = cl(c.standing + 3); const war = (W.wars || []).find((w) => w.years > 0); if (war && W.lands && W.lands[war.a]) W.lands[war.a].pop += 2; return war ? "You spent a season behind the lines between " + vName2(war.a) + " and " + vName2(war.b) + ", and treated the injured from both sides." : "You spent a season in a town where most people had a fever."; },
      monks: () => { let n = 0; if (W.refugees) W.refugees.filter((r) => !r.settled).slice(0, 2).forEach((r) => { const k = Math.min(r.n, rr(1, 4)); r.n -= k; n += k; }); c.stats.con = cl(c.stats.con + 2); return n ? "You opened the temple gates and kept them open. " + (n * 1000).toLocaleString() + " people slept inside the walls this winter, and not on the road." : "There was nobody at the gates this year. You swept the courtyard and trained in the evenings."; },
      mercs: () => { const w = (W.wars || []).find((x) => x.years > 0), g = w ? rr(120000, 240000) : rr(50000, 90000); c.ryo += g; if (!w) return "There was no war this year. You rode beside other people's wagons for a season, and were paid " + money(g) + "."; const f = roll(50) ? [w.a, w.b] : [w.b, w.a]; c.kills += rr(1, 4); c.health = cl(c.health - rr(4, 14)); likeFolk(c, f[1], -5, "you fought against them for money"); return "You fought for " + vName2(f[0]) + " against " + vName2(f[1]) + " for a season, although it was not your quarrel, and were paid " + money(g) + "."; },
      syndicate: () => { const g = rr(90000, 260000); c.ryo += g; c.infamy = cl((c.infamy || 0) + 4); c.darkDeeds = (c.darkDeeds || 0) + (roll(30) ? 1 : 0); if (c.village) likeFolk(c, c.village, -3, "you took money at a bridge that does not belong to you"); return "You took a toll at the bridge near " + placeOf(c) + ", which does not belong to you. It brought in " + money(g) + ". A man who did not want to pay has a broken leg."; },
      seals: () => { c.stats.int = cl(c.stats.int + 2); c.ryo += rr(30000, 70000); if (roll(30)) { const mv = pick(["Five Elements Seal", "Barrier Seal", "Chakra Suppression Seal", "Sealing Scroll"].filter((m) => MOVES[m] && !c.jutsu.includes(m))); if (mv) learn(c, L, mv, "After you had drawn it for a hundred customers, you knew it by heart."); } return "You drew seals for customers for a whole season. Your hand has become steadier."; },
      network: () => { c.stats.int = cl(c.stats.int + 2); c.ryo += rr(40000, 90000); if (c.iron && c.iron.seated) { c.iron.legit = cl((c.iron.legit || 50) + 1); } const s = ask("overheard", c), l = VILLAGES.filter((v) => there(c, v.id) && v.id !== c.village), v = l.length ? pick(l) : null, a = v && ask("aimOf", c, v.id); return "You spent a season in bathhouses and teahouses, and sold what you heard. " + (a ? a.who + " in " + v.name + " has a plan: \u201c" + a.t + "\u201d. " : "") + (s || ""); },
      root: () => { c.stats.spd = cl(c.stats.spd + 2); c.kills += 1; c.darkDeeds = (c.darkDeeds || 0) + 1; return "You carried out an order that nobody will admit to, and burned the scroll afterward."; },
    }[o.like || o.id] || (() => "You helped, and it was not written down anywhere.");
    P(L, out(), "n");
    return;
  }
  if (kind === "rise") {
    const need = 30 * (M.rank + 1), pw = 40 + M.rank * 15;
    if ((M.rep || 0) < need || power(c) < pw) { P(L, o.leader + " said that it is too early for you, and was friendly about it.", "n"); return; }
    if (M.rank < 2) { M.rank += 1; P(L, "You are " + ORG_RANKS[M.rank] + " in " + o.n + " now. Others report to you.", "e"); return; }
    if (o.leaderId && NAMED[o.leaderId] && !isDead(c, o.leaderId)) { P(L, o.leader + " leads it well, and nobody inside " + o.n + " wants somebody else.", "n"); return; }
    const old = o.leader; o.leader = c.name; o.leaderId = null; M.rank = 3;
    addTitle(c, d.head + " of " + o.n);
    chron(c, { cat: "villages", line: c.name, big: true, txt: c.name + " is the new " + d.head + " of " + o.n + ", after " + old + "." });
    newsItem(c, c.name + " is the new " + d.head + " of " + o.n + ".", "THE VILLAGES", true);
    P(L, "You are the " + d.head + " of " + o.n + ". " + old + " handed you the " + pick(["seal", "ledger", "keys", "old sword", "lantern"]) + ".", "e");
    return;
  }
  if (kind === "stance") {
    if (o.leader !== c.name) return;
    const st = (d.stances || []).find((x) => x[0] === val);
    if (!st) return;
    o.stance = st[0];
    chron(c, { cat: "villages", line: c.name, txt: c.name + " has decided what " + o.n + " will do from now on: " + st[1].toLowerCase() + "." });
    P(L, "You have decided what " + o.n + " will do from now on: " + st[1].toLowerCase() + ".", "n");
    return;
  }
  if (kind === "leave") {
    c.org = null; o.members = Math.max(1, o.members - 1);
    if (o.leader === c.name) { o.leader = (o.folk || []).find((n) => ask("relTo", c, n) !== null) || freshName(c, null); chron(c, { cat: "villages", txt: c.name + " does not lead " + o.n + " anymore. " + o.leader + " has taken over." }); }
    if (["syndicate", "root"].includes(o.id) && roll(45)) { c.health = cl(c.health - rr(10, 30)); P(L, "Nobody leaves " + o.n + ". They sent two people after you, and you got away with a broken arm.", "b"); }
    else P(L, "You left " + o.n + ". They let you go.", "n");
  }
}


/* ============================ INSIDE THE AKATSUKI ============================
   Ten rings used to be a job board. It is an organization now: a leader who
   may not be the one in charge, members who like and loathe each other, and
   factions that want different things from the same nine beasts. */
export const AKA_FACTIONS = {
  leader: { n: "The Leader's Hand", d: "Those who obey the leader, and believe in the plan that he has told them." },
  treasury: { n: "The Treasury", d: "For Kakuzu the organization is a business, and the tailed beasts are what it sells." },
  art: { n: "The Artists", d: "Deidara and Sasori, who argue about what art is, and look down on everybody else." },
  shadow: { n: "The Mask's Circle", d: "Those who know that somebody else gives orders to the leader." },
};

export const AKA_HOME = { pain: "leader", konan: "leader", kakuzu: "treasury", hidan: "treasury", deidara: "art", sasori: "art", obito: "shadow", zetsu: "shadow", itachi: null, kisame: "shadow" };

export const akaMembers = (c) => akaCrew(c);
/* one of them wears a mask, and calls himself by another name until the last war. Whoever belongs to his circle knows that he gives the leader orders */
export const akaName = (c, id) => (id === "obito" && c.year < 1000 ? "Tobi" : NAMED[id].name);
export const akaInside = (c) => (c.akatsuki || {}).faction === "shadow";
export const akaHome = (c, id) => (AKA_HOME[id] === "shadow" && !akaInside(c) ? null : AKA_HOME[id] || null);

export function akaLeader(c) {
  const ak = c.akatsuki; if (ak && ak.leads) return { id: null, name: c.name };
  const m = akaMembers(c);
  const id = ["pain", "obito", "konan"].find((x) => m.includes(x));
  return id ? { id, name: akaName(c, id) } : { id: null, name: (ak && ak.head) || "somebody whose name nobody tells you" };
}

export function akaTick(c, L) {
  const ak = c.akatsuki; if (!ak) return;
  if (ak.leads) {
    if (ak.aim === "sell") { const g = rr(200000, 500000); c.ryo += g; c.infamy = cl(c.infamy - 2); if (L && roll(40)) P(L, "The villages paid the Akatsuki " + money(g) + " this year, for work that no village admits to.", "n"); }
    else if (ak.aim === "war") { const v = pick(VILLAGES.filter((x) => there(c, x.id))); if (v && c.world && c.world.stability) { c.world.stability[v.id] = cl((c.world.stability[v.id] || 50) - rr(4, 9)); chron(c, { cat: "outlaws", line: c.name, txt: "Under its new leader, the Akatsuki has attacked " + v.name + "." }); } }
    return;
  }
  const mem = akaMembers(c);
  if (!ak.trust) { ak.trust = {}; }
  mem.forEach((id) => { if (ak.trust[id] == null) ak.trust[id] = rr(38, 62) + (id === ak.partnerId ? 12 : 0); });
  Object.keys(ak.trust).forEach((id) => { if (!mem.includes(id)) delete ak.trust[id]; else ak.trust[id] = cl(ak.trust[id] + (ak.trust[id] < 50 ? 1 : 0) + ((ak.jobsThisYear || 0) ? 1 : 0) - (ak.faction && AKA_HOME[id] && AKA_HOME[id] !== ak.faction && AKA_HOME[id] !== null ? 1 : 0)); });
  ak.jobsThisYear = 0;
  const lead = akaLeader(c);
  if (ak.order || ak.offer) return;
  if (!ak.leads && lead.id && (ak.trust[lead.id] || 50) < 25 && roll(45)) {
    ak.order = { by: lead.id, year: c.year, sent: pick(mem.filter((x) => x !== lead.id && x !== ak.partnerId)) || ak.partnerId || lead.id };
    chron(c, { cat: "outlaws", line: c.name, txt: lead.name + " has given the order to kill " + c.name + ", who wears the ring " + ak.ring + "." });
    if (L) P(L, lead.name + " has given the order to kill you. You heard it from " + (NAMED[ak.partnerId] ? akaName(c, ak.partnerId) : ak.partner) + ", who was supposed to do it.", "b");
    return;
  }
  if (!roll(30)) return;
  const ev = pick(["offer", "offer", "betray", "rift", "leave"]);
  if (ev === "offer") {
    const fac = pick(Object.keys(AKA_FACTIONS).filter((f) => f !== ak.faction && mem.some((m) => AKA_HOME[m] === f)));
    if (!fac) return;
    const from = pick(mem.filter((m) => AKA_HOME[m] === fac));
    ak.offer = { fac, from, year: c.year };
    if (L) P(L, akaName(c, from) + " has offered you a place in " + AKA_FACTIONS[fac].n + ". You were not asked whether you wanted it.", "n");
  } else if (ev === "betray" && mem.length >= 3) {
    const a = pick(mem.filter((m) => ["kakuzu", "orochimaru", "deidara", "hidan"].includes(m))), b = pick(mem.filter((m) => m !== a && m !== lead.id && !["konan", "obito", "zetsu"].includes(m))); /* the others would never do that */
    if (!a || !b) return;
    chron(c, { cat: "outlaws", txt: akaName(c, a) + " has told a village where to find " + akaName(c, b) + ", and was paid for it. The two are enemies now." });
    if (L) P(L, akaName(c, a) + " has told a village where to find " + akaName(c, b) + ". " + akaName(c, b) + " got away, and knows who it was.", "n");
    if (ak.trust[a] != null) ak.trust[a] = cl(ak.trust[a] - 5);
  } else if (ev === "rift") {
    const f1 = pick(Object.keys(AKA_FACTIONS)), f2 = pick(Object.keys(AKA_FACTIONS).filter((f) => f !== f1));
    chron(c, { cat: "outlaws", txt: AKA_FACTIONS[f1].n + " and " + AKA_FACTIONS[f2].n + " do not speak to each other in the Akatsuki anymore." });
    if (L && (ak.faction === f1 || ak.faction === f2)) P(L, "Your faction and " + AKA_FACTIONS[ak.faction === f1 ? f2 : f1].n + " do not speak to each other anymore. Everybody expects you to choose a side.", "n");
  } else if (ev === "leave") {
    if ((ak.recruits || []).length) {
      const r2 = ak.recruits.pop();
      chron(c, { cat: "outlaws", line: c.name, txt: r2 + ", whom " + c.name + " had brought into the Akatsuki, has left it." });
      if (L) P(L, "You had vouched for " + r2 + ", who has left the Akatsuki now. The leader holds you responsible.", "b");
      if (lead.id && ak.trust[lead.id] != null) ak.trust[lead.id] = cl(ak.trust[lead.id] - 10);
    }
  }
}


/* ============================ THE LIVING BINGO BOOK ============================
   A name in the book used to sit still and wait for you. They run now. */
export function threatOf(e) {
  const pw = e.pw || 60;
  const t = e.tier || (pw >= 88 ? "S" : pw >= 74 ? "A" : pw >= 55 ? "B" : "C");
  const diff = pw + (e.allies || 0) * 3 + (e.hidden ? 12 : 0) + (e.org ? 8 : 0);
  return { tier: t, diff: diff >= 105 ? "Extreme" : diff >= 88 ? "Severe" : diff >= 70 ? "High" : diff >= 55 ? "Moderate" : "Low" };
}

export function fugitiveTick(c, L) {
  const lands = VILLAGES.filter((v) => villageExists(c, v.id)).map((v) => v.land);
  (c.booked || []).forEach((e) => {
    if (e.dead || e.captured || e.pardoned || e.withdrawn) return;
    if (e.loc == null) { e.loc = e.from ? landOf(e.from) : pick(lands); e.locs = 1; e.seen = e.year || c.year; e.allies = e.allies || 0; }
    if (roll(40)) { e.seen = c.year; if (roll(50)) e.locs = (e.locs || 1) + 1; }
    if (roll(14)) { const to = pick(lands.filter((x) => x !== e.loc)); if (to) { e.loc = to; e.locs = (e.locs || 1) + 1; if ((e.tier === "S" || e.tier === "A") && roll(40)) chron(c, { cat: "outlaws", txt: e.name + ", listed " + e.tier + "-rank, is seen crossing into the " + to + "." }); } }
    if (!e.alias && roll(5)) { e.alias = freshName(c, null); chron(c, { cat: "outlaws", txt: e.name + " is said to be living under another name: “" + e.alias + "”." }); }
    if (roll(10)) { e.allies = (e.allies || 0) + rr(1, 3); e.pw = Math.min(99, (e.pw || 60) + 1); }
    if (!e.hidden && roll(7)) e.hidden = c.year;
    if (!e.org && roll(4)) { const o = pick((c.orgs || []).filter((x) => !x.gone && ["mercs", "syndicate"].includes(x.id))); if (o) { e.org = o.id; o.members += 1; chron(c, { cat: "outlaws", txt: e.name + ", wanted in the Bingo Book, has joined " + o.n + "." }); } }
    if (!e.org && (e.allies || 0) >= 4 && (e.pw || 0) >= 70 && roll(3)) foundOrg(c, e);
    /* they know who has been hunting them */
    if ((c.huntedBy || []).includes(e.name) && roll(8) && c.alive !== false) {
      const win = roll(cl(50 + (power(c) - (e.pw || 60)) * 2.2, 8, 92));
      if (win) { e.dead = true; c.kills += 1; ask("ownBeaten", c, e.name, true); if (L) P(L, e.name + " came for you at night. You were awake, and you won.", "e"); chron(c, { cat: "outlaws", line: c.name, big: true, txt: e.name + " attacks " + c.name + ", who has been hunting them, and is killed." }); }
      else { c.health = cl(c.health - rr(15, 35)); if (L) P(L, e.name + " came for you in the night. You survived, and they got away.", "b"); chron(c, { cat: "outlaws", line: c.name, txt: e.name + " attacks " + c.name + ", who has been hunting them, and gets away." }); }
    }
  });
}

/* sometimes the name in the book is yours, and it should not be */
export const WRONG_WHYS = ["the murder of a border official you never met", "selling village maps to a foreign power", "the theft of a forbidden scroll from the archive", "the poisoning of a merchant envoy"];

export function wrongfulTick(c, L) {
  if (c.rogue || c.wrongful || leads(c) || c.age < 16 || c.rank < 2 || (c.standing || 0) >= 85) return;
  if (!roll(1)) return;
  const why = pick(WRONG_WHYS);
  const real = freshName(c, null);
  c.wrongful = { year: c.year, why, real, tries: 0 }; c.framed = { y: c.year, why, real, n: ((c.framed || {}).n || 0) + 1, over: null };
  c.bingo = c.bingo || "B"; ask("priceTick", c, L);
  c.standing = cl(c.standing - 15);
  const id = chron(c, { cat: "outlaws", line: c.name, big: true, txt: c.name + " is in the Bingo Book for " + why + ". The village says that it is looking into it.", truth: real + " did it, and " + c.name + " was accused of it.", reported: c.name + " did it.", revealed: false });
  c.wrongful.entry = id;
  newsItem(c, c.name + " is in the Bingo Book for " + why + ". The village says that it is looking into it.", "BINGO BOOK", true);
  if (L) P(L, "You are in the Bingo Book for " + why + ". You did not do it. You think you know who did, but nobody has asked you.", "b");
}

export function clearName(c, L, how) {
  const w = c.wrongful; if (!w) return;
  w.tries += 1;
  const odds = how === "won" || how === "office" ? 100 : how === "scales" ? cl(40 + (c.standing || 0) / 3 + (c.iron && c.iron.npcArbiter ? 10 : 0), 20, 85) : how === "trial" ? 55 : cl(50 + (power(c) - 60) * 2, 15, 90);
  if (roll(odds)) {
    c.wrongful = null; if (c.framed) c.framed.over = c.year; c.bingo = c.rogue ? c.bingo : null; if (!c.rogue) { c.bounty = 0; c.price = null; } c.standing = cl(c.standing + 12);
    const x = chronById(c, w.entry); if (x) x.revealed = c.year;
    bookName(c, { name: w.real, rank: "Missing-nin", tier: "B", why: w.why, by: "the Iron Scales", pw: rr(55, 72) });
    chron(c, { cat: "courts", cause: w.entry, line: c.name, big: true, txt: c.name + " has been cleared. It was " + w.real + " who did it, and who is in the Bingo Book now." });
    newsItem(c, c.name + " has been cleared of " + w.why + ". It was " + w.real + ", who is in the Bingo Book now.", "BINGO BOOK", true);
    P(L, how === "office" ? "Before you took office, the council had your old case looked into. It was " + w.real + " who had done it, and your page has been taken out of the Bingo Book." : how === "scales" ? "The Iron Scales heard it and struck your page. " + w.real + " is in the book now, as it should have been from the beginning." : how === "trial" ? "You went to the tribunal of your own accord. It cleared you, and found out who had really done it." : "You found " + w.real + ", and brought them before the tribunal. You are not in the Bingo Book anymore, and they are.", "e");
  } else {
    c.standing = cl(c.standing - 3);
    P(L, how === "scales" ? "The Iron Scales listened to you, and said that there was not enough evidence." : how === "trial" ? "The tribunal could not agree. You are still in the Bingo Book." : "You went after " + w.real + ", who had left before you got there.", "b");
  }
}

export function wrongfulHunt(c, L) {
  /* whoever leads the village is not hunted because of a mistake in its own book */
  if (c.wrongful && leads(c)) { clearName(c, L, "office"); return; }
  if (!c.wrongful || !roll(20)) return;
  if (roll(cl(50 + (power(c) - 55) * 2, 15, 90))) { P(L, pick(["Hunter-nin found you, because of something in the Bingo Book that you did not do. You beat them and let them live.", "Two hunter-nin were waiting for you on the road, because of " + c.wrongful.why + ". You beat them, and told them who had really done it."]), "n"); }
  else { c.health = cl(c.health - rr(8, 22)); P(L, pick(["Hunter-nin found you, because of something in the Bingo Book that you did not do. You got away with injuries.", "Hunter-nin attacked you on the road, because of " + c.wrongful.why + ". They did not want to hear that it was not you. You got away with injuries."]), "b"); }
}

/* each of these is its own system; a fault in one must never cost the player the year */
export function safeTick(fn, c, L) { try { fn(c, L); } catch (err) { noteError("year, " + (fn.name || "?"), err); if (typeof console !== "undefined") console.warn("tick failed: " + (fn.name || "?"), err); } }

export function world2Tick(c, L) {
  [landsTick, orgTick, akaTick, fugitiveTick, wrongfulTick, wrongfulHunt].forEach((fn) => safeTick(fn, c, L));
}



/* what could be learned from here, for code that lives outside the component */
export const studyableJutsu = (c) => open(c).map((x) => x[0]);
