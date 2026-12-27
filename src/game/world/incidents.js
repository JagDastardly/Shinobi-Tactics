/* Incidents, the broadcast, the yearly world tick */
import "../war/greatwars.js"; /* load order: keep this line first */
import { BEASTS, VILLAGES } from "../data/villages.js";
import { NAMED, NAMED_ERA, TT, eraIndex, newsItem } from "../data/shinobi.js";
import { isDead, livingRoster } from "./named.js";
import { isGone } from "./calendar.js";
import { cap, namedName, villageExists } from "./kagelines.js";
import { joinList } from "../war/greatwars.js";
import { headOf, liveClans } from "./village.js";
import { ask } from "../systems/registry.js";
import { P, cl, money, pick, randName, roll, rr } from "../core/helpers.js";


/* ============================ INCIDENTS & THE BROADCAST ============================ */
/* organisations do things. the world finds out about them the way the world finds out
   about anything — badly, at speed, from a correspondent who is too close to it. */
export const ORG_CELLS = {
  akatsuki: [
    { ids: ["hidan", "kakuzu"], tag: "the immortal pair" },
    { ids: ["itachi", "kisame"], tag: "the two who do not raise their voices" },
    { ids: ["deidara", "sasori"], tag: "the artists" },
    { ids: ["pain", "konan"], tag: "the leadership itself" },
  ],
  kara: [{ ids: ["delta"], tag: "one of the Inners" }, { ids: ["koji"], tag: "an Inner nobody can place" }],
};

export const INCIDENT_TARGETS = [
  { id: "temple", n: "the Fire Temple", d: "a monastery of fighting monks with no village behind it", dead: [12, 40], stab: 6, sacred: true },
  { id: "outpost", n: "a border outpost", d: "a garrison of chunin and one jonin who was due to rotate home", dead: [4, 18], stab: 5 },
  { id: "jin", n: "a jinchuriki", d: "a host who was being kept quiet and kept close", dead: [2, 9], stab: 12, beast: true },
  { id: "caravan", n: "a treasury caravan", d: "the season's tax shipment and the guard detail on it", dead: [3, 14], stab: 4 },
  { id: "lab", n: "a research annexe", d: "a sealed facility the village has never publicly acknowledged", dead: [6, 22], stab: 7 },
  { id: "town", n: "a market town", d: "no garrison, no walls, and a market day crowd", dead: [20, 90], stab: 9 },
];

export const orgEraOK = (c) => {
  const e = c.era;
  if (e === "boruto") return "kara";
  if (e === "third" || e === "naruto" || e === "sannin") return "akatsuki";
  return null;
};

/* the world does not have a name until somebody survives to give it one */
export const INCIDENT_DESCS = {
  hidan: "somebody who took a wound and laughed about it", kakuzu: "somebody who did not seem to be only one person",
  itachi: "somebody who did not raise his voice", kisame: "somebody with something on the back that moved",
  deidara: "somebody who dropped something from above and called it art", sasori: "somebody who never came out of the shell",
  pain: "somebody with metal rods in the face", konan: "somebody with sheets of paper around her",
  obito: "somebody who could not be touched", delta: "somebody whose eyes were not eyes", koji: "somebody nobody could place",
};

export const incidentNames = (c, inc) => {
  if (!inc) return "";
  const known = inc.named || c.year >= 1000 || (c.akatsuki && inc.org === "the Akatsuki");
  if (known) return joinList(inc.ids.map((id) => namedName(c, id)));
  return joinList(inc.ids.map((id) => INCIDENT_DESCS[id] || "somebody whom nobody saw clearly"));
};

export function makeIncident(c) {
  const org = orgEraOK(c);
  if (!org) return null;
  const cells = ORG_CELLS[org].filter((x) => x.ids.every((id) => NAMED[id] && !isDead(c, id) && (NAMED_ERA[id] === undefined || NAMED_ERA[id] <= eraIndex(c))));
  if (!cells.length) return null;
  const cell = pick(cells);
  const all = existing(c).length ? existing(c) : VILLAGES, away = cell.ids.some((id) => ask("owes", c, id)) ? all.filter((v) => v.id !== c.village) : all; const where = pick(away.length ? away : all);
  const mine = where.id === c.village;
  const t = pick(INCIDENT_TARGETS.filter((x) => !x.beast || c.year >= 995));
  return {
    org: org === "kara" ? "Kara" : "the Akatsuki",
    ids: cell.ids, tag: cell.tag, target: t.id, targetName: t.n, targetDesc: t.d,
    vid: where.id, vName: villageExists(c, where.id) ? where.name : "the " + where.land, land: where.land,
    mine, dead: rr(t.dead[0], t.dead[1]), stab: t.stab, year: c.year, answered: false,
    site: pick(["the eastern approach", "the temple road", "the lower valley", "the river gate", "the old pilgrim path", "the trade crossing"]),
  };
}

export function incidentTick(c, L) {
  if (c.broadcast) return;
  if (c.akatsuki) {
    /* the others are working while you are. the count goes up without you. */
    if (roll(14) && c.world) {
      const left = BEASTS.filter((b) => !(c.world.akTaken || []).includes(b.id) && !yoursBeast(c, b.id));
      if (left.length) {
        const got = pick(left);
        c.world.akTaken = (c.world.akTaken || []).concat([got.id]);
        const h = c.world.hosts[got.id]; if (h && !h.you) h.alive = false;
        P(L, "Another pair brought one in. That is " + c.world.akTaken.length + " of nine and you were not asked to help.", "n");
        newsItem(c, "A jinchuriki has gone missing. That is " + c.world.akTaken.length + " of the nine now and the villages have stopped pretending it is a coincidence.", "THE BEASTS", true);
      }
    }
    return;   /* it is your organisation. you already knew. */
  }
  if (!orgEraOK(c)) return;
  const suppressed = c.orgSuppressed && c.year < c.orgSuppressed;
  if (!roll(suppressed ? 4 : c.era === "naruto" ? 16 : 11)) return;
  const inc = makeIncident(c);
  if (!inc) return;
  c.broadcast = inc;
  const who = incidentNames(c, inc);
  newsItem(c, "Two of " + inc.org + " have hit " + inc.targetName + " in the " + inc.land + ": " + who + ". " + inc.dead + " dead and the bodies are still being counted.", "WAR", true);
  if (c.world && c.world.stability) c.world.stability[inc.vid] = cl((c.world.stability[inc.vid] || 50) - inc.stab);
  P(L, "Word came in from " + inc.site + " in the " + inc.land + ". It is bad enough that the Kage's office is broadcasting it.", "b");
}

/* filler is what makes a newspaper feel like a newspaper. these run alongside the events that matter. */
export const TIMES_GOODS = ["chakra paper", "soldier pills", "sealing ink", "steel for kunai", "medical herbs", "explosive tags", "summoning contracts", "rice", "salt", "smoke bombs"];

export const TIMES_TRADES = ["a blacksmith", "a seal-maker", "an apothecary", "a scroll-copyist", "a ration merchant", "a weapons broker", "a bathhouse keeper", "an innkeeper on the border road"];


/* extra colour so the paper does not repeat itself across a long life */
export const EXTRA_LINES = [
  (c, v, o) => [cap(v.name) + " has closed its gates to travellers for the season. The stated reason is illness and nobody in the trade believes it.", "THE ROAD"],
  (c, v, o) => ["A genin team out of " + v.name + " came back from a D-rank with something in a box. The box has been taken by the Kage's office.", "THE VILLAGES"],
  (c, v, o) => ["The " + v.land + " has had no rain since spring. Two villages are quietly buying the same water rights.", "THE MARKETS"],
  (c, v, o) => ["An archivist in " + v.name + " has been arrested for what they were copying rather than what they were stealing.", "NOTICES"],
  (c, v, o) => [cap(v.name) + " and " + o.name + " have exchanged prisoners at a bridge neither will name.", "THE COURTS"],
  (c, v, o) => ["A jonin of " + v.name + " has refused a mission in writing. The Kage's office has not published the reason and the jonin has not withdrawn it.", "THE VILLAGES"],
  (c, v, o) => ["Somebody has been leaving food at the memorial stone in " + v.name + ". It is gone by morning and nobody has admitted to either half of it.", "NOTICES"],
  (c, v, o) => ["The " + v.land + " has raised the price of chakra paper by a third. Every Academy in three countries has noticed.", "THE MARKETS"],
  (c, v, o) => ["A caravan guard on the " + v.land + " road killed four bandits alone and then declined a village posting. They have been offered it twice more since.", "THE ROAD"],
  (c, v, o) => ["Two teams from " + v.name + " and " + o.name + " met on the same mission and neither will say who was hired first.", "THE COURTS"],
  (c, v, o) => ["A bloodline child in the " + v.land + " has been taken into protective custody, which is the phrase being used.", "THE VILLAGES"],
  (c, v, o) => ["The hot springs at the " + v.land + " border have been booked out by somebody who paid in gold and gave no name.", "THE ROAD"],
  (c, v, o) => [cap(v.name) + " has quietly stopped issuing S-rank contracts. The last three are unaccounted for.", "THE MARKETS"],
  (c, v, o) => ["An old shinobi in " + v.name + " has published a memoir. The Kage's office has bought every copy and the second printing is already circulating.", "NOTICES"],
  (c, v, o) => ["A shrine on the " + v.land + " road has started collecting headbands. There are forty on the wall and the priest will not discuss it.", "THE ROAD"],
];

export function clanEraNews(c) {
  const live = liveClans(c).filter((x) => x !== "Civilian-born");
  if (live.length < 2) return null;
  const a = pick(live), b = pick(live.filter((x) => x !== a));
  const land = pick(VILLAGES).land, land2 = pick(VILLAGES).land;
  const opts = [
    () => [headOf(c, a) + " has taken " + rr(20, 90) + " fighters into the " + land + " on a contract nobody will name. The " + a + " are not saying who is paying.", "THE COURTS"],
    () => ["The price of " + pick(TIMES_GOODS) + " has doubled in the " + land + ". Every clan in the country is buying and none of them are saying why.", "THE MARKETS"],
    () => [pick(TIMES_TRADES).replace(/^a[n]? /, "A ") + " in the " + land + " has refused to sell to the " + a + " and has not been seen since.", "THE MARKETS"],
    () => ["Two " + a + " children were taken off the road to the " + land2 + ". The " + b + " deny it and are not being believed.", "THE ROAD"],
    () => ["The " + a + " have stopped burying their dead where anyone can find them. Grave-robbing for bloodline samples is being blamed.", "NOTICES"],
    () => ["A wandering swordsman put down four " + a + " fighters at a crossing in the " + land + " and walked on without giving a name.", "THE ROAD"],
    () => [headOf(c, a) + " has married a daughter of the " + b + ". Both clans are calling it peace. The " + a + " have not disarmed.", "NOTICES"],
    () => ["Winter came early in the " + land + ". The " + a + " are eating their seed rice and the " + b + " know it.", "THE MARKETS"],
    () => ["A shrine in the " + land + " has been burned with a hundred names carved into what is left of the door.", "THE ROAD"],
    () => ["The " + a + " are said to be teaching a technique that kills the user as often as the target. Three of their own are dead proving it.", "NOTICES"],
    () => ["A daimyo of the " + land + " has stopped paying the " + a + " and started paying the " + b + ". The " + a + " are still in his country.", "THE COURTS"],
    () => ["Bandits in the " + land + " have started wearing " + a + " colours. The " + a + " are hunting them harder than anyone.", "THE ROAD"],
    () => ["A child of the " + a + " walked out of a burning house at " + rr(4, 9) + " and is being called a prodigy by people who should know better.", "NOTICES"],
    () => ["Mercenary rates in the " + land + " have hit " + money(rr(30000, 180000)) + " a season. Farmers cannot hire anyone and are arming themselves.", "THE MARKETS"],
    () => ["Someone has been leaving the " + a + " dead face-down with a single tag pinned to the collar. Nine so far, no name attached to it.", "OBITUARIES"],
  ];
  return pick(opts)();
}


export function villageEraNews(c, others) {
  if (!others.length) return null;
  const v = pick(others), o = pick(others.filter((x) => x.id !== v.id)) || v;
  const dm = c.daimyo && c.daimyo[v.id] ? c.daimyo[v.id].name : "the daimyo";
  const roster = livingRoster(c);
  const nm = roster.length ? NAMED[pick(roster)] : null;
  const opts = [
    () => ["Mission rates out of " + v.name + " have been cut again. D-ranks now pay " + money(rr(3000, 9000)) + " and the genin are noticing.", "THE MARKETS"],
    () => [v.name + " has raised its price on A-rank contracts to " + money(rr(200000, 700000)) + ". " + o.name + " undercut them the same week.", "THE MARKETS"],
    () => ["A caravan out of the " + v.land + " carrying " + pick(TIMES_GOODS) + " was taken on the border road. The escort was " + v.name + " chunin and none of them came back.", "THE ROAD"],
    () => ["The road between the " + v.land + " and the " + o.land + " has been closed by " + pick(["flooding", "a rockslide nobody believes was natural", "a barrier seal of unknown make", "bandits with military-grade tags"]) + ".", "THE ROAD"],
    () => ["An inn on the " + v.land + " border burned down with " + rr(2, 11) + " inside. Two of the dead were carrying " + o.name + " papers.", "THE ROAD"],
    () => [v.name + " has opened its records to " + o.name + " for the first time since the founding. Both councils are being asked what they wanted from it.", "THE COURTS"],
    () => [dm + " of the " + v.land + " has taken a second wife and named neither son as heir. " + v.name + " is watching the court closely.", "THE COURTS"],
    () => ["The " + v.land + " has begun taxing shinobi contracts directly. " + v.name + " has not publicly objected and has quietly raised its rates.", "THE MARKETS"],
    () => [pick(TIMES_TRADES).replace(/^a[n]? /, "A ") + " in " + v.name + " has been arrested for selling technique scrolls across the border.", "NOTICES"],
    () => ["A team of " + v.name + " genin came back from a C-rank with an A-rank story and one fewer member.", "OBITUARIES"],
    () => [v.name + " has begun a census of bloodline families. The families are being told it is for medical records.", "THE VILLAGES"],
    () => ["Three " + v.name + " jonin have requested transfer to border duty in the same month. Nobody at the Kage's office will say what they saw.", "THE VILLAGES"],
    () => ["A funeral in " + v.name + " drew " + rr(200, 4000) + " people for a shinobi the village will not name.", "OBITUARIES"],
    () => ["Weddings are up in " + v.name + " for the third year running. The Academy is projecting an intake it cannot house.", "NOTICES"],
    () => ["A retired " + v.name + " jonin has opened a dango stand by the gate and is teaching taijutsu to anyone who buys two sticks.", "NOTICES"],
    () => ["Somebody has been leaving flowers at the memorial stone in " + v.name + " for a name that was struck off it.", "NOTICES"],
    () => ["The hot springs in the " + v.land + " are full for the season. Two Kage are rumoured to be there under other names.", "THE ROAD"],
    () => [v.name + " has quietly doubled its hunter-nin roll. The stated reason is poaching.", "THE VILLAGES"],
    () => ["A merchant house in the " + v.land + " has begun insuring caravans against shinobi attack. The premiums are being read as a map of where the danger is.", "THE MARKETS"],
    () => ["A jutsu scroll sold at auction in the " + v.land + " for " + money(rr(400000, 2400000)) + ". The buyer sent a proxy in a mask.", "THE MARKETS"],
    () => nm ? [namedName(c, pick(roster)) + " was seen crossing the " + v.land + " alone and in no hurry. Nobody approached.", "THE ROAD"] : null,
    () => pick(EXTRA_LINES)(c, v, o),
    () => pick(EXTRA_LINES)(c, v, o),
    () => pick(EXTRA_LINES)(c, v, o),
    () => nm ? ["A technique attributed to " + nm.name + " is being taught badly in three villages at once. Two students are dead of it.", "NOTICES"] : null,
  ];
  for (let i = 0; i < 6; i++) { const r = pick(opts)(); if (r) return r; }
  return null;
}


/* stories that are about you, without you doing anything */
export function playerNews(c) {
  const opts = [];
  if (c.infamy >= 40) opts.push(() => ["The bounty on " + c.name + " has been raised to " + money(rr(200000, 2000000)) + ". Two hunters have already been paid for failing.", "BINGO BOOK"]);
  if (c.infamy >= 70) opts.push(() => ["Parents in three countries are using " + c.name + "'s name to frighten children into staying off the road at night.", "NOTICES"]);
  if (c.standing >= 70 && !c.rogue) opts.push(() => [c.name + " is being named in the " + (c.founded ? c.founded.name : vName2(c.village)) + " tower as somebody the village will be relying on. They have not been asked.", "THE VILLAGES"]);
  if (c.rank >= 4) opts.push(() => ["A squad leader in " + vName2(c.village) + " has been copying " + c.name + "'s formations wholesale and getting results with them.", "NOTICES"]);
  if (c.kills >= 10) opts.push(() => ["A count is being kept of the dead attributed to " + c.name + ". It stands at " + c.kills + " and the person keeping it is not from your village.", "BINGO BOOK"]);
  if (c.titles.length >= 3) opts.push(() => ["A storyteller in the " + pick(VILLAGES).land + " is making a living on " + c.name + "'s war. Most of it is wrong and all of it is flattering.", "NOTICES"]);
  if (c.spouse) opts.push(() => ["A gossip sheet in " + vName2(c.village) + " has run a piece on " + c.name + "'s marriage. It is inaccurate and widely read.", "NOTICES"]);
  if (c.kids && c.kids.length) opts.push(() => ["Instructors at " + TT(c, "school") + " have been told to expect a great deal of " + c.kids[0].name + ". The child is " + c.kids[0].age + ".", "NOTICES"]);
  if (c.beast) opts.push(() => ["Somebody in " + vName2(c.village) + " has written to the Kage's office again about what is sealed inside " + c.name + ". The letter was filed and not answered.", "THE VILLAGES"]);
  if (c.jutsu.length >= 12) opts.push(() => [c.name + " is credited with " + c.jutsu.length + " techniques in the village registry. Two of them nobody else can perform.", "NOTICES"]);
  if (!opts.length) return null;
  return pick(opts)();
}


export function timesTick(c) {
  const others = existing(c);
  if (!c.newsCd) c.newsCd = {};
  const fresh = (key, gap) => {
    if (c.newsCd[key] !== undefined && c.year - c.newsCd[key] < (gap || 9)) return false;
    c.newsCd[key] = c.year; return true;
  };
  const rolls = 1 + (roll(45) ? 1 : 0);
  for (let i = 0; i < rolls; i++) {
    let out = null;
    if (roll(22)) { const p2 = playerNews(c); if (p2 && fresh("p:" + p2[1] + p2[0].slice(0, 18), 14)) out = p2; }
    if (!out) {
      const g = others.length ? villageEraNews(c, others) : clanEraNews(c);
      if (g && fresh("g:" + g[1] + g[0].slice(0, 18))) out = g;
    }
    if (out) newsItem(c, out[0], out[1]);
  }
}


/* who actually carries each beast, and when. the histories name most of them. */
export const CANON_HOSTS = {
  /* who actually carried each beast, and until when. the ones the Akatsuki took during
     the hunt stop being hosts at that point rather than standing there forever. */
  1: [{ n: "Bunpuku", from: 890, to: 946 }, { n: "a priest of Sunagakure", from: 946, to: 988 }, { n: "Gaara", from: 988, id: "gaara" }],
  2: [{ n: "Yugito Nii", from: 972, to: 1000 }],
  3: [{ n: "Rin Nohara", from: 978, to: 980 }, { n: "Yagura Karatachi", from: 980, to: 992, id: "yagura" }],
  4: [{ n: "Roshi", from: 966, to: 1000 }],
  5: [{ n: "Han", from: 966, to: 1000 }],
  6: [{ n: "Utakata", from: 984, to: 1000 }],
  7: [{ n: "Fu", from: 986, to: 1000 }],
  8: [{ n: "Blue B", from: 940, to: 972 }, { n: "Killer B", from: 972, id: "killerb" }],
  9: [{ n: "Mito Uzumaki", from: 890, to: 955 }, { n: "Kushina Uzumaki", from: 955, to: 983, id: "kushina" }, { n: "Naruto Uzumaki", from: 983, id: "naruto" }],
};

export function canonHost(c, bid) {
  const rows = CANON_HOSTS[bid];
  if (!rows) return null;
  /* if you are carrying it, nobody in the histories is */
  if (c && ((c.beast && c.beast.id === bid) || (c.beastsSealed || []).includes((BEASTS.find((b) => b.id === bid) || {}).name))) return null;
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (c.year < r.from) continue;
    if (r.to && c.year >= r.to) continue;
    if (r.id && isGone(c, r.id)) continue;
    return r;
  }
  return null;
}

export function worldInit(c) {
  const hosts = {};
  BEASTS.forEach((b) => {
    const mine = (c.beast && c.beast.id === b.id) || (c.beastsSealed || []).includes(b.name);
    const canon = canonHost(c, b.id);
    hosts[b.id] = mine
      ? { name: c.name, village: c.village, alive: true, you: true }
      : canon
        ? { name: canon.n, village: b.v, alive: true, loose: false, named: canon.id || null, canon: true }
        : { name: randName(Math.random() < 0.5 ? "m" : "f"), village: b.v, alive: true, loose: false };
  });
  return {
    hosts, loose: [], wars: [], firstUser: {}, known: {},
    stability: VILLAGES.reduce((a, v) => { a[v.id] = rr(50, 78); return a; }, {}),
  };
}

/* some systems start c.world as an empty object if they run before the first year does.
   A world found half-built is finished here instead of trusted, so the year tick never
   meets one without its wars, hosts or stability (and a save stuck that way mends itself). */
export function worldEnsure(c) {
  if (!c.world) c.world = worldInit(c);
  else if (!c.world.wars || !c.world.hosts || !c.world.stability) {
    const base = worldInit(c);
    Object.keys(base).forEach((k) => { if (c.world[k] == null) c.world[k] = base[k]; });
  }
  return c.world;
}


/* nobody outside a seal knows what these things are called. until a host says it out loud,
   or you carry one yourself, the world only knows how many tails it has. */
export const beastKnown = (c, b) => {
  if (!b) return false;
  if (c.beast && c.beast.id === b.id) return true;
  if ((c.beastsSealed || []).includes(b.name)) return true;
  if ((c.knownBeasts || []).includes(b.id)) return true;
  return c.year >= 1000;   /* after the Fourth War every name is public */
};

export const beastLabel = (c, b) => (b ? (beastKnown(c, b) ? b.name : "the " + b.tails + "-Tails") : "the beast");

export function revealBeast(c, id) { if (!c.knownBeasts) c.knownBeasts = []; if (!c.knownBeasts.includes(id)) c.knownBeasts.push(id); }


/* a beast you are holding is off the board — the world cannot kill its host or seal it into a child somewhere else */
export const yoursBeast = (c, id) => {
  const n = +id;
  if (c.beast && c.beast.id === n) return true;
  const b = BEASTS.find((x) => x.id === n);
  return !!(b && (c.beastsSealed || []).includes(b.name));
};

export function claimBeast(c, id) {
  if (!c.world) return;
  const w = c.world;
  w.loose = (w.loose || []).filter((x) => x !== id);
  w.hosts[id] = { name: c.name, village: c.village, alive: true, you: true };
}

/* keep the world's ledger honest about anything you are carrying, and about who the histories say holds the rest */
export function syncBeasts(c) {
  if (!c.world) return;
  BEASTS.forEach((b) => {
    if (yoursBeast(c, b.id)) { claimBeast(c, b.id); return; }
    const h = c.world.hosts[b.id];
    if (!h || h.you) return;
    /* a beast that is loose has no host. do not quietly put a name back on it. */
    if (h.loose || (c.world.loose || []).includes(b.id) || h.alive === false) {
      h.loose = true; h.alive = false; h.name = null;
      return;
    }
    if ((c.world.akTaken || []).includes(b.id)) { h.taken = true; h.alive = false; h.name = null; return; }
    const canon = canonHost(c, b.id);
    /* the hunt: once the histories say a host is gone and no successor is named,
       the beast is in the statue, not in somebody new */
    const rows = CANON_HOSTS[b.id] || [];
    const ended = rows.length && !canon && c.year >= (rows[rows.length - 1].to || 9999);
    if (ended && h.canon) {
      h.taken = true; h.alive = false; h.name = null; h.canon = false;
      if (c.world) c.world.akTaken = (c.world.akTaken || []).concat([b.id]).filter((x, i2, a2) => a2.indexOf(x) === i2);
      return;
    }
    if (canon && h.name !== canon.n && (h.canon || !h.everTaken)) {
      const was = h.name;
      c.world.hosts[b.id] = { name: canon.n, village: b.v, alive: true, loose: false, named: canon.id || null, canon: true };
      c.world.loose = (c.world.loose || []).filter((x) => x !== b.id);
      if (was && was !== canon.n && c.year > (c.birthYear || 0) + 1) {
        newsItem(c, (canon.id && NAMED[canon.id] ? NAMED[canon.id].name : canon.n) + " carries the " + b.tails + "-Tails now, and " + vName2(b.v) + " is not discussing how it was done.", "THE BEASTS", true);
      }
    }
  });
}

/* a village that has been annexed is a district, not a country. it stops turning up in
   wars, envoys, trade pacts, successions and everything else the world does to villages. */
export const isAnnexed = (c, vid) => !!((c.annexed || []).includes(vid)
  || (c.line && c.line[vid] && c.line[vid].annexedYear)
  || (c.kages && c.kages[vid] && c.kages[vid].annexed));

/* a village that is still a village of its own: founded, not destroyed, not annexed */
export const there = (c, vid) => villageExists(c, vid) && !isAnnexed(c, vid) && !(c.razed || []).includes((VILLAGES.find((v) => v.id === vid) || {}).name);
/* the land, and who leads it. A seat can be empty for a while */
export const ledBy = (c, v) => { const k = (c.kages || {})[v.id] || {}; return v.land + (k.name ? ", led by " + k.name : ". Nobody holds the seat right now"); };
/* what became of one that was annexed */
export const annexedLine = (c, vid) => { const ln = (c.line && c.line[vid]) || {}, y = ln.annexedYear || ((c.kages || {})[vid] || {}).annexedYear, by = ln.annexedBy; return "Annexed" + (by ? " by " + by : "") + (y ? " in " + y : "") + ". It has no leader of its own any more."; };
export const existing = (c) => VILLAGES.filter((v) => villageExists(c, v.id) && !c.razed.includes(v.name) && !isAnnexed(c, v.id));

/* what to call the place you are from, in an age that may not have villages in it */
export function homeName(c) {
  if (c.founded) return c.founded.name;
  if (villageExists(c, c.village)) return vName2(c.village);
  const v = VILLAGES.find((x) => x.id === c.village);
  return c.clan && c.clan !== "Civilian-born" ? "the " + c.clan : v ? "the " + v.land : "the border country";
}

export function vName2(id) { const v = VILLAGES.find((x) => x.id === id); return v ? v.name : "an unknown village"; }


export const WARRING_CLANS = ["Senju", "Uchiha", "Hagoromo", "Kaguya", "Hozuki", "Yuki", "Kurama", "Fuma", "Chinoike", "Tsuchigumo", "Shimura", "Kamizuru"];
