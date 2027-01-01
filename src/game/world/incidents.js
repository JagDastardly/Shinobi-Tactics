/* Incidents, the broadcast, the yearly world tick */
import { akaCrew, akaIsThere, heardOf, here, lives } from "./figures.js";
import { ownPast } from "../core/made.js";
import { dice } from "../data/looks.js";
import { F_FIRST, M_FIRST } from "../data/names.js";
import { SURNAMES } from "../data/lore.js";
import "../war/greatwars.js"; /* load order: keep this line first */
import { BEASTS, VILLAGES, tailed } from "../data/villages.js";
import { NAMED, newsItem } from "../data/shinobi.js";
import { ORGS, isDead } from "./named.js";
import { isGone } from "./calendar.js";
import { namedName, villageExists } from "./kagelines.js";
import { joinList } from "../war/greatwars.js";
import "./village.js";
import { ask } from "../systems/registry.js";
import { P, cl, money, pick, randName, roll, rr } from "../core/helpers.js";


/* ============================ INCIDENTS & THE BROADCAST ============================ */
/* organizations do things. the world finds out about them the way the world finds out
   about anything — badly, at speed, from a correspondent who is too close to it. */
export const ORG_CELLS = {
  akatsuki: [
    { ids: ["hidan", "kakuzu"], tag: "the immortal pair" },
    { ids: ["itachi", "kisame"], tag: "two calm men, one of them with a huge wrapped sword" },
    { ids: ["deidara", "sasori"], tag: "the artists" },
    { ids: ["orochimaru", "sasori"], tag: "a tall man who smiled, and somebody who crept along beside him" },
    /* no: they are alone until that one has come. from: before that year they send others */
    { ids: ["kakuzu"], no: "hidan", tag: "one man, who took the money and nothing else" }, { ids: ["kisame"], no: "itachi", tag: "one man with a huge wrapped sword" },
    { ids: ["pain", "konan"], from: 998, tag: "the leadership itself" },
  ],
  kara: [{ ids: ["delta"], tag: "one of the Inners" }, { ids: ["koji"], tag: "an Inner nobody can place" }],
};

export const INCIDENT_TARGETS = [
  { id: "temple", n: "the Fire Temple", d: "a monastery of monks who can fight", dead: [12, 40], stab: 6, sacred: true },
  { id: "outpost", n: "a border outpost", d: "a post with a few Chunin and a Jonin who was about to go home", dead: [4, 18], stab: 5 },
  { id: "jin", n: "a jinchuriki", d: "a jinchuriki that the village keeps hidden", dead: [2, 9], stab: 12, beast: true },
  { id: "caravan", n: "a treasury caravan", d: "a caravan with the taxes of a whole season", dead: [3, 14], stab: 4 },
  { id: "lab", n: "a laboratory", d: "a laboratory that the village has never told anybody about", dead: [6, 22], stab: 7 },
  { id: "town", n: "a market town", d: "a town without walls, full of people on market day,", dead: [20, 90], stab: 9 },
];

/* which group attacks in these years. They go by the year, because an age is much longer than a group lives */
export const orgEraOK = (c) => (akaIsThere(c) ? "akatsuki" : c.year >= ORGS[1].from ? "kara" : null);

/* the world does not have a name until somebody survives to give it one */
export const INCIDENT_DESCS = {
  hidan: "somebody who took a wound and laughed about it", kakuzu: "somebody who did not seem to be only one person",
  itachi: "somebody who did not raise his voice", kisame: "somebody with something on the back that moved",
  orochimaru: "somebody with the eyes of a snake", deidara: "somebody who dropped something from above and called it art", sasori: "somebody who never came out of the shell",
  pain: "somebody with metal rods in the face", konan: "somebody with sheets of paper around her",
  obito: "somebody who could not be touched", delta: "somebody with eyes like a machine", koji: "somebody nobody could place",
};

/* whether people know who it was, or only what they looked like */
export const incidentKnown = (c, inc) => !!(inc.named || c.year >= 1000 || (c.akatsuki && inc.org === "the Akatsuki"));
export const incidentNames = (c, inc) => {
  if (!inc) return "";
  if (incidentKnown(c, inc)) return joinList(inc.ids.map((id) => namedName(c, id)));
  return joinList(inc.ids.map((id) => INCIDENT_DESCS[id] || "somebody nobody saw clearly"));
};

export function makeIncident(c) {
  const org = orgEraOK(c);
  if (!org) return null;
  const crew = org === "akatsuki" ? akaCrew(c) : null, cells = ORG_CELLS[org].filter((x) => x.ids.every((id) => NAMED[id] && !isDead(c, id) && here(c, id) && (!crew || crew.includes(id))) && !(x.no && crew && crew.includes(x.no)) && (!x.from || c.year >= x.from));
  if (!cells.length) return null;
  const cell = pick(cells);
  const all = existing(c).length ? existing(c) : VILLAGES, away = cell.ids.some((id) => ask("owes", c, id)) ? all.filter((v) => v.id !== c.village) : all; const where = pick(away.length ? away : all);
  const mine = where.id === c.village;
  const t = pick(INCIDENT_TARGETS.filter((x) => (!x.beast || c.year >= 995) && (!x.sacred || where.id === "konoha")));
  return {
    org: org === "kara" ? "Kara" : "the Akatsuki",
    ids: cell.ids, tag: cell.tag, target: t.id, targetName: t.n, targetDesc: t.d,
    vid: where.id, vName: villageExists(c, where.id) ? where.name : "the " + where.land, land: where.land,
    mine, dead: rr(t.dead[0], t.dead[1]), stab: t.stab, year: c.year, answered: false,
    site: pick(["the eastern approach", "the temple road", "the lower valley", "the river gate", "the old pilgrim path", "the trade crossing"]),
  };
}

export function incidentTick(c, L) {
  /* an attack is over after a while, whether or not somebody went there */
  if (c.broadcast) { const b = c.broadcast; if (c.year <= (b.year || 0)) return; c.broadcast = null; if (c.rank >= 2 || c.rogue) P(L, "Nobody stopped the attack on " + b.targetName + " in the " + b.land + ". The attackers were gone before help came.", "n"); }
  if (c.akatsuki) {
    /* the others are working while you are. the count goes up without you. */
    if (roll(14) && c.world) {
      const left = BEASTS.filter((b) => !yoursBeast(c, b.id) && ask("mayTake", c, b.id));
      if (left.length) {
        const got = pick(left);
        ask("intoStatue", c, got.id);
        P(L, "Two other members have caught the jinchuriki of the " + tailed(got.tails) + ". The Akatsuki has " + c.world.akTaken.length + " of the nine now.", "n");
        newsItem(c, "The jinchuriki of the " + tailed(got.tails) + " has disappeared. " + (c.world.akTaken.length > 1 ? "It has happened to " + c.world.akTaken.length + " of the nine so far, and the villages believe that somebody is collecting them." : "Nobody knows who did it."), "THE BEASTS", true);
      }
    }
    return;   /* it is your organization. you already knew. */
  }
  if (!orgEraOK(c)) return;
  const suppressed = c.orgSuppressed && c.year < c.orgSuppressed;
  if (!roll(suppressed ? 4 : c.era === "naruto" ? 16 : 11)) return;
  const inc = makeIncident(c);
  if (!inc) return;
  c.broadcast = inc;
  const who = incidentNames(c, inc);
  const two = inc.ids.length > 1, known = incidentKnown(c, inc);
  newsItem(c, (known ? who + " of " + inc.org : (two ? "Two members of " : "Somebody from ") + inc.org) + (two ? " have" : " has") + " attacked " + inc.targetName + " in the " + inc.land + ". " + (known ? "" : "People saw " + inc.ids.map((id) => INCIDENT_DESCS[id] || "somebody nobody could describe").join(", and ") + ". ") + inc.dead + " people are dead.", "WAR", true);
  if (c.world && c.world.stability) c.world.stability[inc.vid] = cl((c.world.stability[inc.vid] || 50) - inc.stab);
  P(L, "There has been an attack near " + inc.site + " in the " + inc.land + ". " + inc.dead + " people are dead. The Kage's office is looking for people who go there.", "b");
}

/* who actually carries each beast, and when. the histories name most of them. */
export const CANON_HOSTS = {
  /* who actually carried each beast, and until when. the ones the Akatsuki took during
     the hunt stop being hosts at that point rather than standing there forever. */
  1: [{ n: "Bunpuku", from: 890, to: 946 }, { n: "a shinobi of Sunagakure", from: 946, to: 983 }, { n: "Gaara", from: 983, to: 1000, id: "gaara" }],
  2: [{ n: "Yugito Nii", from: 972, to: 1000 }],
  3: [{ n: "Rin Nohara", from: 971, to: 972, id: "rin" }, { n: "Yagura Karatachi", from: 980, to: 992, id: "yagura", free: 1000 }],
  4: [{ n: "Roshi", from: 966, to: 1000 }],
  5: [{ n: "Han", from: 966, to: 1000 }],
  6: [{ n: "Utakata", from: 984, to: 1000 }],
  7: [{ n: "Fu", from: 986, to: 1000 }],
  8: [{ n: "Blue B", from: 940, to: 972 }, { n: "Killer B", from: 972, id: "killerb" }],
  9: [{ n: "Mito Uzumaki", from: 890, to: 952, id: "mito" }, { n: "Kushina Uzumaki", from: 952, to: 983, id: "kushina" }, { n: "Naruto Uzumaki", from: 983, id: "naruto" }],
};

/* the same, in a world without the people of the story: somebody made up carries it in the same years. A world with a past of its own has no list at all */
export function hostRows(c, bid) {
  const rows = CANON_HOSTS[bid] || []; if (!c || !c.noStory) return rows; if (ownPast(c)) return [];
  /* nobody has collected them in such a world: whoever carries one in the year 1000 goes on doing it */
  return rows.map((r0, i) => { const r = r0.to === 1000 ? { ...r0, to: undefined } : r0; if (r.id && lives(c, r.id)) return r; const d = dice("host:" + (c.birthYear || 0) + ":" + bid + ":" + i), w = d.p(50); return { n: d.of(w ? F_FIRST : M_FIRST) + " " + d.of(SURNAMES), from: r.from, to: r.to || 9999, ...(r.free ? { free: r.free } : {}) }; });
}
export function canonHost(c, bid) {
  const rows = hostRows(c, bid);
  if (!rows.length) return null;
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
  const hosts = {}, loose = [];
  BEASTS.forEach((b) => {
    const mine = (c.beast && c.beast.id === b.id) || (c.beastsSealed || []).includes(b.name);
    const canon = canonHost(c, b.id), rows = hostRows(c, b.id);
    /* since the last of the great wars nobody carries most of them anymore */ if (!mine && !canon && rows.length && !c.noStory && c.year >= (rows[rows.length - 1].to || 9999) && !rows[rows.length - 1].free) { hosts[b.id] = { name: null, village: b.v, alive: false, loose: true, everTaken: true }; loose.push(b.id); return; }
    hosts[b.id] = mine
      ? { name: c.name, village: c.village, alive: true, you: true }
      : canon
        ? { name: canon.n, village: b.v, alive: true, loose: false, named: canon.id || null, canon: true }
        : { name: randName(Math.random() < 0.5 ? "m" : "f"), village: b.v, alive: true, loose: false };
  });
  return {
    hosts, loose, wars: [], firstUser: {}, known: {},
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

export const beastLabel = (c, b) => (b ? (beastKnown(c, b) ? b.name : "the " + tailed(b.tails) + "") : "the beast");

export function revealBeast(c, id) { if (!c.knownBeasts) c.knownBeasts = []; if (!c.knownBeasts.includes(id)) c.knownBeasts.push(id); }


/* a beast you are holding is off the board — the world cannot kill its host or seal it into a child somewhere else */
export const yoursBeast = (c, id) => {
  const n = +id;
  if ((c.beast && c.beast.id === n && !c.beast.ended) || (c.sealing && c.sealing.id === n) || (c.jars || []).some((j) => j.id === n)) return true;
  const b = BEASTS.find((x) => x.id === n), h = ((c.world || {}).hosts || {})[n];
  /* whoever you have sealed it into carries it, and not you */
  if (h && (h.byYou || h.loose || h.gone)) return false;
  return !!(b && (c.beastsSealed || []).includes(b.name));
};

export function claimBeast(c, id) {
  if (!c.world) return;
  const w = c.world;
  w.loose = (w.loose || []).filter((x) => x !== id);
  const h = w.hosts[id] || {}; if (w.akTaken) w.akTaken = w.akTaken.filter((x) => +x !== +id); ["gone", "roam"].forEach((k) => { if (w[k]) delete w[k][id]; });
  w.hosts[id] = { name: c.name, village: c.village, alive: true, you: true, since: h.you ? h.since : c.year, ...(h.line ? { line: h.line } : {}) };
}

/* keep the world's ledger honest about anything you are carrying, and about who the histories say holds the rest */
export function syncBeasts(c) {
  if (!c.world) return;
  BEASTS.forEach((b) => {
    if (yoursBeast(c, b.id)) { claimBeast(c, b.id); return; }
    const h = c.world.hosts[b.id];
    if (!h || h.you || h.byYou || h.wait) return;
    const canon = canonHost(c, b.id);
    /* it went with its host, and is not there for some years (world/hosts.js) */
    if (h.gone && !(canon && (h.canon || h.everTaken === false))) return;
    if ((c.world.akTaken || []).includes(b.id)) { h.taken = true; h.alive = false; h.loose = false; h.name = null; return; }
    /* a beast that is loose has no host. do not quietly put a name back on it. */
    if (canon && (h.everTaken === false || (h.gone && h.canon)) && (h.gone || h.loose) && !(c.hunt9 && c.hunt9.id === b.id)) { /* the one that the histories name comes now */ } else if (h.loose || (c.world.loose || []).includes(b.id) || h.alive === false) {
      h.loose = true; h.alive = false; h.name = null;
      return;
    }
    /* the hunt: once the histories say a host is gone and no successor is named,
       the beast is in the statue, not in somebody new */
    const rows = hostRows(c, b.id);
    const ended = rows.length && !canon && c.year >= (rows[rows.length - 1].to || 9999);
    if (ended && h.canon) {
      const last = rows[rows.length - 1];
      if (last.free && c.year < last.free) { const r = ask("setFree", c, b.id, { how: "lost", from: h.name, v: b.v }); if (r) { r.until = last.free; newsItem(c, h.name + " is dead, and the " + tailed(b.tails) + " is free. " + vName2(b.v) + " does not say how it happened.", "THE BEASTS", true); } return; }
      ask("intoStatue", c, b.id);
      return;
    }
    if (canon && h.name !== canon.n && (h.canon || !h.everTaken)) {
      const was = h.name, line = h.line; ["gone", "roam"].forEach((k) => { if (c.world[k]) delete c.world[k][b.id]; });
      c.world.hosts[b.id] = { name: canon.n, village: b.v, alive: true, loose: false, named: canon.id || null, canon: true, ...(line ? { line } : {}) };
      c.world.loose = (c.world.loose || []).filter((x) => x !== b.id);
      if (was && was !== canon.n && c.year > (c.birthYear || 0) + 1 && canon.id !== "kushina") { /* it stands in the obituary of Mito already */
        newsItem(c, canon.id === "naruto" ? "The Nine-Tails has been sealed into a newborn child. In " + vName2(b.v) + " it is forbidden to talk about it when children can hear it." : (canon.id && NAMED[canon.id] ? NAMED[canon.id].name : canon.n) + " carries the " + tailed(b.tails) + " for " + vName2(b.v) + " now.", "THE BEASTS", true);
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
/* nobody outside Amegakure is told who has taken Hanzo's place. Whoever lives there, or reads the secret files, knows it */
export const seatHidden = (c, vid) => { const k = (c.kages || {})[vid]; return !!(k && k.named) && c.village !== vid && !heardOf(c, k.named); };
export const ledBy = (c, v) => { const k = (c.kages || {})[v.id] || {}; return v.land + (seatHidden(c, v.id) ? ". Nobody outside knows who leads it" : k.name ? ", led by " + k.name : ". Nobody holds the seat right now"); };
/* the names of the attackers as far as you know them */
export const calledNow = (c, id) => (heardOf(c, id) ? namedName(c, id) : INCIDENT_DESCS[id] || "somebody nobody saw clearly");
/* what became of one that was annexed */
export const annexedLine = (c, vid) => { const ln = (c.line && c.line[vid]) || {}, y = ln.annexedYear || ((c.kages || {})[vid] || {}).annexedYear, by = ln.annexedBy; return "Annexed" + (by ? " by " + by : "") + (y ? " in " + y : "") + ". It has no leader of its own anymore."; };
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
