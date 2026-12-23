/* Organisations, the Akatsuki inside, the Bingo Book */
import "./lands.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { JUTSU, MOVES, SPECIALTIES } from "../data/jutsu.js";
import { NAMED, freshName, newsItem } from "../data/shinobi.js";
import { isDead } from "./named.js";
import { chron, chronById } from "./chronicle.js";
import { landOf, landPayMult, landsTick } from "./lands.js";
import { addTitle, villageExists } from "./kagelines.js";
import { vName2 } from "./incidents.js";
import { P, cl, learn, money, pick, power, roll, rr } from "../core/helpers.js";
import { AKATSUKI_RINGS, bookName } from "../powers/arts.js";
import { ask } from "../systems/registry.js";


/* ============================ ORGANISATIONS ============================
   The world is not villages and missing-nin. There are samurai who owe
   nobody, merchants who own the roads, monks who take in anybody, companies
   that fight for whoever pays, syndicates that own the fences, seal-makers,
   spies, and a cell of former ANBU that officially does not exist. They have
   leaders, members, rivals and histories, and you can belong to one. */
export const ORG_DEFS = [
  { id: "samurai", n: "The Samurai of the Land of Iron", kind: "Samurai", leader: "Mifune", head: "General of the Samurai", str: 80, rival: "mercs",
    d: "Neutral, disciplined, and the only army on the continent that has never been hired.", req: (c) => !c.rogue && c.stats.tai >= 45, reqTxt: "No bounty, and Taijutsu at B",
    work: "Stand a watch on the Iron road", stances: [["neutral", "Strict neutrality"], ["escort", "Escort envoys of all five"]] },
  { id: "guild", n: "The Wave Country Shipping Guild", kind: "Merchant guild", head: "Master of the Guild", str: 60, rival: "syndicate",
    d: "Owns half the ships on the eastern coast and most of the harbour masters.", req: (c) => c.ryo >= 50000, reqTxt: "A stake of 50,000 ryo",
    work: "Run a cargo", stances: [["fair", "Fair prices"], ["gouge", "Charge what the war will bear"]] },
  { id: "stations", n: "The Bounty Stations", kind: "Hunter network", head: "Keeper of the Ledger", str: 55, rival: "syndicate",
    d: "Counting houses in every border town that pay for heads and ask no questions about the rest of the body.", req: () => true, reqTxt: "Anybody who can bring in a head",
    work: "Collect on a bounty", stances: [["open", "Pay anyone"], ["villages", "Only pay on village listings"]] },
  { id: "medics", n: "The Order of the Quiet Hand", kind: "Medical order", head: "First Hand", str: 45, rival: null,
    d: "Healers who cross every front and treat whoever is bleeding. Every village has shot at them and every village has used them.", req: (c) => c.stats.con >= 30 || (c.jutsu || []).some((j) => /Mystical Palm|Healing|Medical/.test(j)), reqTxt: "A healing technique, or a steady hand (Control at C)",
    work: "Tend a war zone", stances: [["all", "Treat every side"], ["civilians", "Civilians first"]] },
  { id: "monks", n: "The Fire Temple", kind: "Monastery", head: "Head Monk", str: 50, rival: null,
    d: "Warrior monks who guard a temple, a forest and the right of anybody fleeing a war to sleep inside their walls.", req: (c) => !c.akatsuki, reqTxt: "Anybody who is not in the Akatsuki",
    work: "Shelter refugees", stances: [["open", "Open gates"], ["closed", "Guard the temple only"]] },
  { id: "mercs", n: "The Red Rope Company", kind: "Mercenaries", head: "Captain of the Company", str: 50, rival: "samurai",
    d: "Two hundred blades that fight for whoever pays, and are famous for staying bought.", req: (c) => power(c) >= 40, reqTxt: "Power C",
    work: "Take a contract", stances: [["highest", "Fight for the highest bidder"], ["weaker", "Fight for the weaker side"]] },
  { id: "syndicate", n: "The Tanzaku Syndicate", kind: "Criminal syndicate", head: "Oyabun", str: 55, rival: "guild",
    d: "Gambling houses, fences, smugglers and the bridge tolls on four rivers. Not in the Bingo Book, because nobody can prove who runs it.", req: (c) => c.rogue || (c.infamy || 0) >= 20 || (c.darkDeeds || 0) >= 2, reqTxt: "A reputation (infamy 20) or no village",
    work: "Run a racket", stances: [["expand", "Expand into a new country"], ["low", "Lie low"]] },
  { id: "seals", n: "The Uzushio Seal Guild", kind: "Seal masters", head: "Grand Sealer", str: 35, rival: null,
    d: "What is left of the Uzumaki craft, sold by the scroll to anybody who can pay for it and read it.", req: (c) => c.stats.int >= 45, reqTxt: "Intellect at B",
    work: "Draft seals for sale", stances: [["sell", "Sell to anyone"], ["guard", "Sell only to villages"]] },
  { id: "network", n: "The Paper Lantern Network", kind: "Intelligence network", head: "The Lamplighter", str: 45, rival: "root",
    d: "Informants in every inn, teahouse and bathhouse on the continent, and a price list for what they hear.", req: (c) => c.stats.int >= 45, reqTxt: "Intellect at B",
    work: "Gather secrets", stances: [["sell", "Sell to the highest bidder"], ["court", "Sell only to the Iron Scales"]] },
  { id: "root", n: "Root", kind: "Former ANBU cell", leader: "Danzo Shimura", leaderId: "danzo", head: "Head of Root", str: 60, rival: "network", era: ["third", "naruto"], home: "konoha",
    d: "A division of ANBU that the Hokage officially disbanded. It did not notice.", req: (c) => !!c.anbu && c.village === "konoha", reqTxt: "ANBU of the Leaf",
    work: "Take an order that does not exist", stances: [["loyal", "Serve the village"], ["own", "Serve Root"]] },
];

export const ORG_RANKS = ["Member", "Trusted", "Lieutenant"];

export const orgDef = (id) => ORG_DEFS.find((o) => o.id === id);

export const orgStr = (c, id) => { const o = c.orgs && c.orgs.find((x) => x.id === id); return o && !o.gone ? o.str : 0; };

export function orgsInit(c) {
  return ORG_DEFS.filter((d) => !d.era || d.era.includes(c.era)).map((d) => ({
    id: d.id, n: d.n, kind: d.kind, leader: d.leaderId && NAMED[d.leaderId] && !isDead(c, d.leaderId) ? NAMED[d.leaderId].name : d.leader || freshName(c, null), leaderId: d.leaderId || null,
    members: rr(40, 400), str: d.str + rr(-8, 8), wealth: rr(30, 70), founded: c.year - rr(20, 140), stance: d.stances[0][0], rival: d.rival, gone: null, hist: [],
  }));
}

export function orgTick(c, L) {
  if (!c.orgs) c.orgs = orgsInit(c);
  ORG_DEFS.forEach((d) => { if (d.era && d.era.includes(c.era) && !c.orgs.some((o) => o.id === d.id)) c.orgs.push({ id: d.id, n: d.n, kind: d.kind, leader: d.leaderId && NAMED[d.leaderId] && !isDead(c, d.leaderId) ? NAMED[d.leaderId].name : d.leader || freshName(c, null), leaderId: d.leaderId || null, members: rr(40, 200), str: d.str, wealth: 50, founded: c.year, stance: d.stances[0][0], rival: d.rival, gone: null, hist: [] }); });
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
      if (o.id === "root") { o.gone = c.year; note("Root dies with " + o.leader + ". What is left of it is folded quietly back into ANBU.", true); if (c.org && c.org.id === "root") { c.org = null; if (L) P(L, "Root is gone. Nobody told you in words; your orders simply stopped arriving.", "n"); } return; }
      o.leaderId = null; const old = o.leader; o.leader = freshName(c, null); note(o.n + " has a new " + d.head + ", " + o.leader + ", after the death of " + old + ".");
    } else if (!o.leaderId && o.leader !== c.name && roll(4)) {
      const old = o.leader; o.leader = freshName(c, null);
      note(pick([old + ", " + d.head + " of " + o.n + ", has died. " + o.leader + " takes their place.", old + " has been pushed out of " + o.n + ". " + o.leader + " runs it now.", old + " has retired from " + o.n + " to a house by the sea. " + o.leader + " succeeds them."]));
    }
    /* rivals */
    const rv = o.rival && c.orgs.find((x) => x.id === o.rival && !x.gone);
    if (rv && roll(7)) {
      const win = o.str + rr(-15, 15) >= rv.str ? o : rv; const lose = win === o ? rv : o;
      win.str = cl(win.str + 4); lose.str = cl(lose.str - 6);
      note(win.n + " and " + lose.n + " clash " + pick(["over a harbour", "over a road", "in a gambling house in Tanzaku", "over who gets paid for the same head", "over a courier and what he was carrying"]) + ". " + win.n + " comes out ahead.");
      if (c.org && (c.org.id === lose.id) && L) P(L, lose.n + " took a beating from " + win.n + " this year. The mood inside is not good.", "b");
    }
    /* what each of them does to the world */
    if (o.id === "mercs" && wars.length && roll(40)) {
      const w = pick(wars); const side = o.stance === "weaker" ? ((W.stability || {})[w.a] || 50) < ((W.stability || {})[w.b] || 50) ? w.a : w.b : roll(50) ? w.a : w.b;
      if (w.line == null) w.line = 50; w.line = cl(w.line + (side === w.a ? 6 : -6));
      note(o.n + " signs on with " + vName2(side) + " in its war with " + vName2(side === w.a ? w.b : w.a) + ".");
    }
    if (o.id === "guild" && o.stance === "gouge" && wars.length && W.lands) Object.values(W.lands).forEach((Ld) => { Ld.price = Math.min(260, Ld.price + 2); });
    if (o.id === "syndicate" && o.stance === "expand" && roll(25)) { const v = pick(VILLAGES.filter((x) => villageExists(c, x.id))); if (v && W.stability) { W.stability[v.id] = cl((W.stability[v.id] || 50) - rr(3, 7)); note(o.n + " has moved into the " + v.land + ". The gambling houses opened the same week as the new tax office."); } }
    if (o.id === "network" && roll(10)) note(o.n + " is said to have sold " + pick(["a Kage's travel schedule", "the minutes of a council meeting", "the name of an ANBU captain", "a map of a border fort"]) + ". Nobody will say to whom.");
  });
}

/* a fugitive with enough friends stops being a fugitive and starts being an organisation */
export const FUGITIVE_ORGS = ["The Ashen Circle", "The Last Lantern", "The Hollow Hand", "The Children of the Burned Village", "The Unlisted", "The Grey Rain"];

export function foundOrg(c, e) {
  const n = pick(FUGITIVE_ORGS.filter((x) => !(c.orgs || []).some((o) => o.n === x)));
  if (!n) return null;
  const o = { id: "f" + ((c.orgs || []).length + 1) + "_" + c.year, n, kind: "Fugitive band", leader: e.name, leaderId: e.named || null, members: (e.allies || 2) * rr(3, 8), str: cl(30 + (e.pw || 60) / 3), wealth: 25, founded: c.year, stance: "hide", rival: null, gone: null, hist: [], custom: true };
  c.orgs = (c.orgs || []).concat([o]);
  e.org = o.id;
  chron(c, { cat: "outlaws", big: true, txt: e.name + ", listed in the Bingo Book, founds " + n + " with " + e.allies + " others who have nowhere else to go." });
  newsItem(c, e.name + " has not been caught. They have, instead, founded something: " + n + ". It has members now, and a flag.", "BINGO BOOK", true);
  return o;
}

export function orgAct(c, L, kind, arg, val) {
  const o = (c.orgs || []).find((x) => x.id === (arg || (c.org && c.org.id)) && !x.gone);
  const d = o && (orgDef(o.id) || { head: "Leader", stances: [["hide", "Stay hidden"]], work: "Help", req: () => false });
  if (!o) return;
  if (kind === "join") {
    if (c.org) { P(L, "You already belong to " + ((c.orgs.find((x) => x.id === c.org.id) || {}).n || "somebody") + ".", "n"); return; }
    if (!d.req(c)) { P(L, o.n + " looked you over and said no. They were polite about it.", "b"); return; }
    if (o.id === "guild") c.ryo = Math.max(0, c.ryo - 50000);
    c.org = { id: o.id, rank: 0, rep: 5, since: c.year };
    o.members += 1;
    P(L, "You are a member of " + o.n + ". " + o.leader + ", the " + d.head + ", shook your hand and forgot your name within the hour.", "e");
    chron(c, { cat: "villages", line: c.name, txt: c.name + " joins " + o.n + "." });
    return;
  }
  if (!c.org || c.org.id !== o.id) return;
  const M = c.org;
  if (kind === "work") {
    M.rep = (M.rep || 0) + rr(6, 12); o.str = cl(o.str + 1);
    const W = c.world || {};
    const out = {
      samurai: () => { c.stats.tai = cl(c.stats.tai + 2); c.ryo += rr(20000, 45000); return "A month on the Iron road in grey, checking passes and turning back two squads who thought a neutral road meant an empty one."; },
      guild: () => { const g = Math.round(rr(40000, 120000) * landPayMult(c)); c.ryo += g; return "A cargo of " + pick(["lacquer", "salt fish", "iron nails", "silk", "medicine"]) + " up the coast and back. +" + money(g) + "."; },
      stations: () => { const g = rr(60000, 160000); c.ryo += g; c.kills += 1; c.infamy = cl((c.infamy || 0) + 2); return "You brought in a head. The keeper weighed it, checked the page, and paid you " + money(g) + " without looking up."; },
      medics: () => { c.stats.con = cl(c.stats.con + 2); c.standing = cl(c.standing + 3); const war = (W.wars || []).find((w) => w.years > 0); if (war && W.lands && W.lands[war.a]) W.lands[war.a].pop += 2; return war ? "A season behind the lines between " + vName2(war.a) + " and " + vName2(war.b) + ", treating whoever was carried in. You stopped asking which side." : "A season in a fever town, with no war to blame it on."; },
      monks: () => { let n = 0; if (W.refugees) W.refugees.filter((r) => !r.settled).slice(0, 2).forEach((r) => { const k = Math.min(r.n, rr(1, 4)); r.n -= k; n += k; }); c.stats.cha = cl(c.stats.cha + 2); return n ? "You opened the temple gates and kept them open. " + (n * 1000).toLocaleString() + " people slept inside the walls this winter who would have slept on the road." : "There was nobody at the gates this year. You swept the courtyard and trained until your hands bled."; },
      mercs: () => { const g = rr(80000, 220000); c.ryo += g; c.kills += rr(1, 4); c.health = cl(c.health - rr(4, 14)); return "A contract, a fight, a purse of " + money(g) + ". Nobody asked you whose side it was."; },
      syndicate: () => { const g = rr(90000, 260000); c.ryo += g; c.infamy = cl((c.infamy || 0) + 4); c.darkDeeds = (c.darkDeeds || 0) + (roll(30) ? 1 : 0); return "A racket on a river toll. " + money(g) + " came in, and a man who did not pay does not walk right any more."; },
      seals: () => { c.stats.int = cl(c.stats.int + 2); c.ryo += rr(30000, 70000); if (roll(30)) { const mv = pick(["Five Elements Seal", "Barrier Seal", "Chakra Suppression Seal", "Sealing Scroll"].filter((m) => MOVES[m] && !c.jutsu.includes(m))); if (mv) learn(c, L, mv, "You drafted it a hundred times for customers and the hundred-and-first was for you."); } return "A season drafting seals by lamplight. Your hand is steadier than it has ever been."; },
      network: () => { c.stats.int = cl(c.stats.int + 2); c.ryo += rr(40000, 90000); if (c.iron && c.iron.seated) { c.iron.legit = cl((c.iron.legit || 50) + 1); } return "You spent a season in bathhouses and teahouses, listening. You know three things now that three Kage would pay to keep quiet."; },
      root: () => { c.stats.spd = cl(c.stats.spd + 2); c.kills += 1; c.darkDeeds = (c.darkDeeds || 0) + 1; return "An order that does not exist, carried out by somebody who was not there. You burned the scroll afterwards, as you were told to."; },
    }[o.id] || (() => "You helped. Nobody wrote it down.");
    P(L, out(), "n");
    return;
  }
  if (kind === "rise") {
    const need = 30 * (M.rank + 1), pw = 40 + M.rank * 15;
    if ((M.rep || 0) < need || power(c) < pw) { P(L, "Not yet. " + o.leader + " said it kindly.", "n"); return; }
    if (M.rank < 2) { M.rank += 1; P(L, "You are " + ORG_RANKS[M.rank] + " in " + o.n + " now. People who used to ignore you now report to you, which is also a way of ignoring you.", "e"); return; }
    if (o.leaderId && NAMED[o.leaderId] && !isDead(c, o.leaderId)) { P(L, o.leader + " is not going anywhere, and nobody inside " + o.n + " will move against them.", "n"); return; }
    const old = o.leader; o.leader = c.name; o.leaderId = null; M.rank = 3;
    addTitle(c, d.head + " of " + o.n);
    chron(c, { cat: "villages", line: c.name, big: true, txt: c.name + " becomes " + d.head + " of " + o.n + ", succeeding " + old + "." });
    newsItem(c, c.name + " is the new " + d.head + " of " + o.n + ".", "THE VILLAGES", true);
    P(L, "You are the " + d.head + " of " + o.n + ". " + old + " handed you the " + pick(["seal", "ledger", "keys", "old sword", "lantern"]) + " and did not wish you luck.", "e");
    return;
  }
  if (kind === "stance") {
    if (o.leader !== c.name) return;
    const st = (d.stances || []).find((x) => x[0] === val);
    if (!st) return;
    o.stance = st[0];
    chron(c, { cat: "villages", line: c.name, txt: o.n + ", under " + c.name + ", resolves to: " + st[1].toLowerCase() + "." });
    P(L, o.n + ": " + st[1].toLowerCase() + ", from now on, because you said so.", "n");
    return;
  }
  if (kind === "leave") {
    c.org = null; o.members = Math.max(1, o.members - 1);
    if (o.leader === c.name) { o.leader = freshName(c, null); chron(c, { cat: "villages", txt: c.name + " steps down as " + d.head + " of " + o.n + ". " + o.leader + " succeeds them." }); }
    if (["syndicate", "root"].includes(o.id) && roll(45)) { c.health = cl(c.health - rr(10, 30)); P(L, "Nobody leaves " + o.n + ". They sent somebody to explain that, at length, in an alley.", "b"); }
    else P(L, "You left " + o.n + ". They let you, which you will think about for a long time.", "n");
  }
}


/* ============================ INSIDE THE AKATSUKI ============================
   Ten rings used to be a job board. It is an organisation now: a leader who
   may not be the one in charge, members who like and loathe each other, and
   factions that want different things from the same nine beasts. */
export const AKA_FACTIONS = {
  leader: { n: "The Leader's Hand", d: "Loyal to whoever wears the Zero ring, and to the plan as it has been explained to them." },
  treasury: { n: "The Treasury", d: "Kakuzu's view: the organisation is a business, and the beasts are its most valuable stock." },
  art: { n: "The Artists", d: "Deidara and Sasori, who agree on nothing except that everybody else is doing it wrong." },
  shadow: { n: "The Mask's Circle", d: "The ones who have worked out that the man behind the leader is the real leader." },
};

export const AKA_HOME = { pain: "leader", konan: "leader", kakuzu: "treasury", hidan: "treasury", deidara: "art", sasori: "art", obito: "shadow", zetsu: "shadow", itachi: null, kisame: "shadow" };

export function akaMembers(c) { return AKATSUKI_RINGS.map((r) => r.who).filter((w) => w && NAMED[w] && !isDead(c, w) && !(c.held || []).includes(w)).concat(NAMED.zetsu && !isDead(c, "zetsu") ? ["zetsu"] : []).filter((x, i, a) => a.indexOf(x) === i); }

export function akaLeader(c) {
  const ak = c.akatsuki; if (ak && ak.leads) return { id: null, name: c.name };
  const m = akaMembers(c);
  const id = ["pain", "obito", "konan"].find((x) => m.includes(x));
  return id ? { id, name: NAMED[id].name } : { id: null, name: (ak && ak.newLeader) || "nobody anybody has met" };
}

export function akaTick(c, L) {
  const ak = c.akatsuki; if (!ak) return;
  if (ak.leads) {
    if (ak.aim === "sell") { const g = rr(200000, 500000); c.ryo += g; c.infamy = cl(c.infamy - 2); if (L && roll(40)) P(L, "The villages paid the Akatsuki " + money(g) + " this year for work they will never admit to ordering.", "n"); }
    else if (ak.aim === "war") { const v = pick(VILLAGES.filter((x) => villageExists(c, x.id))); if (v && c.world && c.world.stability) { c.world.stability[v.id] = cl((c.world.stability[v.id] || 50) - rr(4, 9)); chron(c, { cat: "outlaws", line: c.name, txt: "The Akatsuki strikes at " + v.name + " under its new leader." }); } }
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
    chron(c, { cat: "outlaws", line: c.name, txt: lead.name + " orders the elimination of " + c.name + ", who wears the ring " + ak.ring + "." });
    if (L) P(L, lead.name + " has ordered your elimination. You heard it from " + (NAMED[ak.partnerId] ? NAMED[ak.partnerId].name : ak.partner) + ", who was supposed to be the one to do it.", "b");
    return;
  }
  if (!roll(30)) return;
  const ev = pick(["offer", "offer", "betray", "rift", "leave"]);
  if (ev === "offer") {
    const fac = pick(Object.keys(AKA_FACTIONS).filter((f) => f !== ak.faction && mem.some((m) => AKA_HOME[m] === f)));
    if (!fac) return;
    const from = pick(mem.filter((m) => AKA_HOME[m] === fac));
    ak.offer = { fac, from, year: c.year };
    if (L) P(L, NAMED[from].name + " has offered you a place in " + AKA_FACTIONS[fac].n + ". It was not phrased as an offer.", "n");
  } else if (ev === "betray" && mem.length >= 3) {
    const a = pick(mem.filter((m) => m !== lead.id)), b = pick(mem.filter((m) => m !== a && m !== lead.id));
    if (!a || !b) return;
    chron(c, { cat: "outlaws", txt: NAMED[a].name + " sells out " + NAMED[b].name + "'s whereabouts to a village for money. Neither of them is still pretending to be friends." });
    if (L) P(L, NAMED[a].name + " sold " + NAMED[b].name + "'s location to a village. " + NAMED[b].name + " survived it and knows exactly who did it.", "n");
    if (ak.trust[a] != null) ak.trust[a] = cl(ak.trust[a] - 5);
  } else if (ev === "rift") {
    const f1 = pick(Object.keys(AKA_FACTIONS)), f2 = pick(Object.keys(AKA_FACTIONS).filter((f) => f !== f1));
    chron(c, { cat: "outlaws", txt: AKA_FACTIONS[f1].n + " and " + AKA_FACTIONS[f2].n + " are no longer speaking inside the Akatsuki. Meetings in the cave are shorter." });
    if (L && (ak.faction === f1 || ak.faction === f2)) P(L, "Your faction and " + AKA_FACTIONS[ak.faction === f1 ? f2 : f1].n + " have stopped speaking. You are expected to take sides in rooms where people can see you.", "n");
  } else if (ev === "leave") {
    if ((ak.recruits || []).length) {
      const r2 = ak.recruits.pop();
      chron(c, { cat: "outlaws", line: c.name, txt: r2 + ", whom " + c.name + " brought into the Akatsuki, walks away from the organisation." });
      if (L) P(L, r2 + ", the one you vouched for, took their ring off and left. The leader looked at you for a long time afterwards.", "b");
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
    if (!e.alias && roll(5)) { e.alias = freshName(c, null); chron(c, { cat: "outlaws", txt: e.name + " is believed to be living as “" + e.alias + "”." }); }
    if (roll(10)) { e.allies = (e.allies || 0) + rr(1, 3); e.pw = Math.min(99, (e.pw || 60) + 1); }
    if (!e.hidden && roll(7)) e.hidden = c.year;
    if (!e.org && roll(4)) { const o = pick((c.orgs || []).filter((x) => !x.gone && ["mercs", "syndicate"].includes(x.id))); if (o) { e.org = o.id; o.members += 1; chron(c, { cat: "outlaws", txt: e.name + ", wanted in the Bingo Book, has joined " + o.n + "." }); } }
    if (!e.org && (e.allies || 0) >= 4 && (e.pw || 0) >= 70 && roll(3)) foundOrg(c, e);
    /* they know who has been hunting them */
    if ((c.huntedBy || []).includes(e.name) && roll(8) && c.alive !== false) {
      const win = roll(cl(50 + (power(c) - (e.pw || 60)) * 2.2, 8, 92));
      if (win) { e.dead = true; c.kills += 1; ask("ownBeaten", c, e.name, true); if (L) P(L, e.name + " came for you in the night, which is what you would have done. You were awake. Their page is closed.", "e"); chron(c, { cat: "outlaws", line: c.name, big: true, txt: e.name + " ambushes " + c.name + ", who has been hunting them, and dies in the attempt." }); }
      else { c.health = cl(c.health - rr(15, 35)); if (L) P(L, e.name + " came for you in the night. You lived, just, and they walked away with your blood on their blade and their page still open.", "b"); chron(c, { cat: "outlaws", line: c.name, txt: e.name + " ambushes " + c.name + ", who has been hunting them, and gets away." }); }
    }
  });
}

/* sometimes the name in the book is yours, and it should not be */
export const WRONG_WHYS = ["the murder of a border official you never met", "selling village maps to a foreign power", "the theft of a forbidden scroll from the archive", "the poisoning of a merchant envoy"];

export function wrongfulTick(c, L) {
  if (c.rogue || c.wrongful || c.age < 16 || c.rank < 2 || (c.standing || 0) >= 85) return;
  if (!roll(1)) return;
  const why = pick(WRONG_WHYS);
  const real = freshName(c, null);
  c.wrongful = { year: c.year, why, real, tries: 0 };
  c.bingo = c.bingo || "B"; c.bounty = Math.max(c.bounty || 0, 160000);
  c.standing = cl(c.standing - 15);
  const id = chron(c, { cat: "outlaws", line: c.name, big: true, txt: c.name + " is entered in the Bingo Book for " + why + ".", truth: real + " did it, and " + c.name + " was framed", reported: c.name + " did it", revealed: false });
  c.wrongful.entry = id;
  newsItem(c, c.name + " has been listed B-rank in the Bingo Book for " + why + ". Their village says it is “looking into it”.", "BINGO BOOK", true);
  if (L) P(L, "You are in the Bingo Book this morning, for " + why + ". You did not do it. You know who did, roughly, and nobody is asking you.", "b");
}

export function clearName(c, L, how) {
  const w = c.wrongful; if (!w) return;
  w.tries += 1;
  const odds = how === "won" ? 100 : how === "scales" ? cl(40 + (c.standing || 0) / 3 + (c.iron && c.iron.npcArbiter ? 10 : 0), 20, 85) : how === "trial" ? 55 : cl(50 + (power(c) - 60) * 2, 15, 90);
  if (roll(odds)) {
    c.wrongful = null; c.bingo = c.rogue ? c.bingo : null; c.bounty = c.rogue ? c.bounty : 0; if (!c.rogue) c.bountyLog = null; c.standing = cl(c.standing + 12);
    const x = chronById(c, w.entry); if (x) x.revealed = c.year;
    bookName(c, { name: w.real, rank: "Missing-nin", tier: "B", why: w.why, by: "the Iron Scales", pw: rr(55, 72) });
    chron(c, { cat: "courts", cause: w.entry, line: c.name, big: true, txt: c.name + "'s name is cleared. The real culprit, " + w.real + ", is listed in their place." });
    newsItem(c, c.name + " has been cleared of " + w.why + ". The Bingo Book has been corrected and " + w.real + " listed in their place.", "BINGO BOOK", true);
    P(L, how === "scales" ? "The Iron Scales heard it and struck your page. " + w.real + " is in the book now, where they belong." : how === "trial" ? "You walked into the tribunal and let them try you. They acquitted you, and found out who did it while they were at it." : "You found " + w.real + " yourself and dragged them in. Your page is struck; theirs is open.", "e");
  } else {
    c.standing = cl(c.standing - 3);
    P(L, how === "scales" ? "The Scales heard it and would not decide it. Not enough to go on, they said." : how === "trial" ? "They tried you and could not agree. You are still in the book." : "You went after " + w.real + " and they were gone before you got there.", "b");
  }
}

export function wrongfulHunt(c, L) {
  if (!c.wrongful || !roll(20)) return;
  if (roll(cl(50 + (power(c) - 55) * 2, 15, 90))) { c.kills += 1; P(L, "Hunter-nin found you, on the strength of a page that is wrong about you. You left them alive, which is more than the page would have done.", "n"); }
  else { c.health = cl(c.health - rr(8, 22)); P(L, "Hunter-nin found you, on the strength of a page that is wrong about you. You got away, bleeding.", "b"); }
}

/* each of these is its own system; a fault in one must never cost the player the year */
export function safeTick(fn, c, L) { try { fn(c, L); } catch (err) { if (typeof console !== "undefined") console.warn("tick failed: " + (fn.name || "?"), err); } }

export function world2Tick(c, L) {
  [landsTick, orgTick, akaTick, fugitiveTick, wrongfulTick, wrongfulHunt].forEach((fn) => safeTick(fn, c, L));
}



/* what could be learned from here, for code that lives outside the component */
export function studyableJutsu(c) {
  const tierMax = c.rank >= 4 ? 4 : c.rank >= 3 ? 3 : c.rank >= 2 ? 2 : 1;
  const pools = ["general"].concat(c.natures || []);
  if (c.rogue || c.akatsuki) pools.push("rogue");
  const sp = c.specialty && SPECIALTIES.find((x) => x.id === c.specialty); if (sp) pools.push(sp.pool);
  if (c.eye) pools.push(c.eye.t);
  if (c.kg && JUTSU[c.kg]) pools.push(c.kg);
  const out = [];
  pools.forEach((p) => (JUTSU[p] || []).forEach(([nm, t]) => { const mv = MOVES[nm]; if (t <= tierMax && (!mv || mv.tier < 6) && !c.jutsu.includes(nm)) out.push(nm); }));
  return out;
}
