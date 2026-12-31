/* Chains, rumors, agendas, secrets, disasters, movements */
import { akaIsThere, lives, renew } from "./figures.js";
import "../life/wholelife.js"; /* load order: keep this line first */
import { ask } from "../systems/registry.js";
import { queueScene } from "../systems/scenes.js";
import { CLANS, VILLAGES, tailed } from "../data/villages.js";
import { ERAS, NAMED, freshName, newsItem } from "../data/shinobi.js";
import { isDead } from "./named.js";
import { DEATH_YEAR, howDied } from "./calendar.js";
import { buildIronCase, ironNations } from "../law/scales.js";
import { ECHOES, chron, chronById, echo, familyOf, isAncestor, lifeRecord, relOf } from "./chronicle.js";
import { SETTLEMENT_NAMES, atWarWith, landAt, landOf } from "./lands.js";
import { many, safeTick } from "./organizations.js";
import { decisionsOf, grudgeOf, kageDecide, legacyStats, memoryOf, remember } from "./memory.js";
import { dossierV12 } from "./legacy.js";
import { AGELESS, GREAT_WARS, historicOf, VILLAGE_FOUNDED, addTitle, advanceLines, cap, eraAtYear, kageWordFor,
  livingAge, villageExists } from "./kagelines.js";
import { vName2, there } from "./incidents.js";
import { gradAge, setGradLaw } from "../systems/gradlaw.js";
import { shortTxt } from "./memory.js";
import { BEASTS } from "../data/villages.js";
import { worldTick } from "../clans/feuds.js";
import { ORDINALS, greatWarTick } from "./village.js";
import { P, R, cl, money, pick, roll, rr, familyName } from "../core/helpers.js";
import { isPlayerNamed } from "./court.js";
import { isWoman } from "../data/looks.js";
import { lordOf } from "../core/leads.js";
/* ============================================================
   V11 — THE GREAT SHINOBI LIFE UPDATE
   Everything below reads from and writes to the same Chronicle. A disaster
   starts a chain, the chain names a crisis, the crisis shows up in the Times,
   the Times prints a rumor, the rumor is somebody's hidden agenda, and the
   agenda is in that person's file. None of it is decoration: every entry has
   an id, a cause, and the people, villages, clans and organizations it is
   about, so any of them can be looked up later.
   ============================================================ */

/* ---- what an entry is about ---- */
export const SUBJ_SKIP_CLANS = ["Civilian-born", "Otsutsuki"];

export function chronSubjects(c, txt, y) {
  const s = { v: [], p: [], cl: [], o: [], w: null };
  if (!txt) return s;
  VILLAGES.forEach((v) => { if (txt.includes(v.name) || (v.land && txt.includes(v.land))) s.v.push(v.id); });
  Object.keys(NAMED).forEach((id) => { const n = NAMED[id]; if (n && n.name && n.name.length > 3 && txt.includes(n.name) && !s.p.includes(n.name)) s.p.push(n.name); });
  if (c) {
    [c.name].concat((c.ancestors || []).map((a) => a.name)).forEach((nm) => { if (nm && txt.includes(nm) && !s.p.includes(nm)) s.p.push(nm); });
    (c.orgs || []).forEach((o) => { if (o.n && txt.includes(o.n)) s.o.push(o.id); });
  }
  CLANS.forEach((k) => { if (!SUBJ_SKIP_CLANS.includes(k.n) && new RegExp("\\b" + k.n + "\\b").test(txt) && !s.cl.includes(k.n)) s.cl.push(k.n); });
  const g = GREAT_WARS.find((w) => y >= w.from && (w.to == null || y <= w.to));
  if (g) s.w = g.no;
  return s;
}

/* entries written before V11 get their subjects worked out the first time anybody asks */
export function subjOf(c, x) {
  if (!x.subj) x.subj = chronSubjects(c, x.txt, x.y);
  return x.subj;
}

export function chronAbout(c, k, id) {
  return (c.chron || []).filter((x) => {
    const s = subjOf(c, x);
    if (k === "v") return s.v.includes(id);
    if (k === "p") return s.p.includes(id) || x.line === id;
    if (k === "cl") return s.cl.includes(id);
    if (k === "o") return s.o.includes(id);
    if (k === "w") return s.w === id;
    if (k === "era") return eraAtYear(x.y) === id;
    if (k === "dec") return Math.floor(x.y / 10) * 10 === id;
    if (k === "court") return x.cat === "courts";
    return true;
  });
}

/* the whole causal chain one entry sits in: everything upstream, and everything it led to */
export function chronChain(c, id) {
  const up = []; let x = chronById(c, id); const seen = {};
  while (x && x.cause && !seen[x.cause]) { seen[x.cause] = 1; const p = chronById(c, x.cause); if (!p) break; up.unshift(p); x = p; }
  const down = []; const q = [id]; const seen2 = { [id]: 1 };
  while (q.length && down.length < 40) {
    const cur = q.shift();
    (c.chron || []).forEach((y) => { if (y.cause === cur && !seen2[y.id]) { seen2[y.id] = 1; down.push(y); q.push(y.id); } });
  }
  return { up, down };
}

/* how many things in the record trace back to somebody */
export function impactOf(c, name) {
  const roots = (c.chron || []).filter((x) => x.line === name).map((x) => x.id);
  const all = {};
  roots.forEach((r) => { all[r] = 1; chronChain(c, r).down.forEach((d) => { all[d.id] = 1; }); });
  const ids = Object.keys(all).map(Number);
  const direct = roots.length;
  const led = ids.length - direct;
  const conseq = (c.chron || []).filter((x) => all[x.id] && x.line !== name).sort((a, b) => b.y - a.y).slice(0, 6);
  return { total: ids.length, direct, led, conseq };
}


/* ---- consequences that come in stages ---- */
export const CHAIN_NAMES = { vendetta: (d) => "The " + d.fam + " Affair", hunger: (d) => "The " + d.season + " Border Crisis", schism: (d) => "The Split of " + String(d.org).replace(/^The /, "the ") };

export function chainStart(c, kind, data, root) {
  if (!c.chains) c.chains = [];
  if (c.chains.filter((x) => !x.done).length >= 6) return null;
  const ch = { id: (c.chainNo = (c.chainNo || 0) + 1), kind, data: data || {}, stage: 0, next: c.year + rr(1, 3), last: root || null, ids: root ? [root] : [], done: null, y: c.year };
  ch.name = CHAIN_NAMES[kind] ? CHAIN_NAMES[kind](ch.data) : "The Unnamed Affair"; if (c.chains.some((x) => !x.done && x.name === ch.name)) return null; /* two at once with one name would look like the same thing twice */
  c.chains.push(ch);
  return ch;
}

export function chainStep(c, ch, txt, opts) {
  const id = chron(c, { cat: (opts && opts.cat) || "villages", cause: (opts && opts.cause) || ch.last, txt, big: !!(opts && opts.big), line: (opts && opts.line) || null });
  if (id) { if (!(opts && opts.aside)) ch.last = id; ch.ids.push(id); }
  return id;
}

export const CHAIN_STAGES = {
  /* a famous death does not stay a death */
  vendetta: [
    (c, L, ch, d) => {
      const o = (c.orgs || []).find((x) => !x.gone && ["mercs", "syndicate"].includes(x.id)) || (c.orgs || []).find((x) => !x.gone && x.custom);
      d.org = o ? o.n : "a band of mercenaries"; d.orgId = o ? o.id : null;
      if (o) { o.str = cl(o.str + 4); o.members += rr(10, 40); }
      chainStep(c, ch, d.rel + ", " + d.relWord + " of " + d.victim + ", has joined " + d.org + ", and tells everybody that it is because of that death.", { cat: "outlaws" });
      rumor(c, d.rel + " is said to be paying " + d.org + " with everything that " + d.victim + " left behind.", "rumored", d.rel);
    },
    (c, L, ch, d) => {
      const Ld = landAt(c, d.killerVid);
      if (Ld) { Ld.prosper = cl(Ld.prosper - rr(3, 7)); }
      chainStep(c, ch, cap(d.org) + " has attacked " + (d.hit = pick(["a supply caravan", "a border outpost", "a ferry", "a convoy with taxes"])) + " in the " + landOf(d.killerVid) + ". " + d.rel + " led the attack.", { cat: "war" });
      newsItem(c, cap(d.org) + " has attacked " + d.hit + " in the " + landOf(d.killerVid) + ". Survivors say that the attackers shouted the name of " + d.victim + ".", "WAR");
    },
    (c, L, ch, d) => {
      const other = d.victimVid && d.victimVid !== d.killerVid && villageExists(c, d.victimVid) ? d.victimVid : pick(VILLAGES.filter((v) => there(c, v.id) && v.id !== d.killerVid).map((v) => v.id));
      if (!other) return false;
      d.other = other;
      chainStep(c, ch, vName2(d.killerVid) + " accuses " + vName2(other) + " of hiding " + d.org + ". " + vName2(other) + " answers that it began with the death of " + d.victim + ", and that " + vName2(d.killerVid) + " is to blame for that.", { cat: "war" });
      const W = c.world;
      if (W && W.stability) { W.stability[other] = cl((W.stability[other] || 50) - 3); W.stability[d.killerVid] = cl((W.stability[d.killerVid] || 50) - 3); }
    },
    (c, L, ch, d) => {
      const ln = c.line && c.line[d.other];
      const who = ln && ln.current ? ln.current.name : "the " + kageWordFor(c, d.other);
      chainStep(c, ch, who + " of " + vName2(d.other) + " speaks about the death of " + d.victim + " before the council, and doubles the garrisons at the border.", { cat: "villages" });
      kageDecide(c, d.other, "accepted", "doubled the border garrisons over the death of " + d.victim);
    },
    (c, L, ch, d) => {
      const mine = d.killer === c.name || isAncestor(c, d.killer);
      if (!mine) return true;
      if (!c.dilemma && c.age >= 14) { c.dilemma = "vendettameet"; c.dilemmaCtx = { chain: ch.id }; }
      else if (L) P(L, "A stranger in the market asked three people where your family lives. It was " + d.rel + ", " + d.relWord + " of " + d.victim + ", whom " + (d.killer === c.name ? "you" : "your " + relOf(c, d.killer)) + " killed.", "b");
      chainStep(c, ch, d.rel + " has found the family of " + d.killer + ", " + (c.year - ch.y) + " years after " + d.victim + " died.", { cat: "outlaws", line: c.name });
    },
    (c, L, ch, d) => {
      if (ch.peace) { chainStep(c, ch, ch.name + " is over. " + d.rel + " has given up the revenge for " + d.victim + ".", { cat: "villages", big: true }); momentOf(c, ch.name + " is over", d.rel + " has given up the revenge for " + d.victim + ".", "good"); return; }
      const o = d.orgId && (c.orgs || []).find((x) => x.id === d.orgId);
      if (o) o.str = cl(o.str + 6);
      chainStep(c, ch, ch.name + ": because of the death of " + d.victim + ", " + d.org + " has burned a garrison on the border of the " + landOf(d.killerVid) + ". " + vName2(d.killerVid) + " and " + vName2(d.other) + " have called their envoys home.", { cat: "war", big: true });
      newsItem(c, ch.name + ": " + vName2(d.killerVid) + " and " + vName2(d.other) + " have called their envoys home. It began with the death of " + d.victim + ".", "WAR", true);
      if (d.killer === c.name || isAncestor(c, d.killer)) momentOf(c, ch.name, "It began when " + (d.killer === c.name ? "you" : "your " + relOf(c, d.killer)) + " killed " + d.victim + ".", "blood");
    },
  ],
  /* hunger moves people, and people moving is a border problem */
  hunger: [
    (c, L, ch, d) => {
      const to = pick(VILLAGES.filter((v) => there(c, v.id) && v.id !== d.vid).map((v) => v.id));
      if (!to) return false; d.to = to;
      const n = rr(4, 14);
      const W = c.world || {}; if (W.refugees) W.refugees.push({ from: d.vid, to, n, year: c.year });
      chainStep(c, ch, (n * 1000).toLocaleString() + " people left the " + landOf(d.vid) + " because of the " + d.what + ", and walked to the " + landOf(to) + ".", { cat: "villages" });
    },
    (c, L, ch, d) => {
      chainStep(c, ch, vName2(d.to) + " has closed its border to the " + landOf(d.vid) + ". More and more people are waiting on the other side.", { cat: "villages" });
      rumor(c, "The guards of the " + landOf(d.to) + " are said to turn back everybody from the " + landOf(d.vid) + " who has no papers.", "suspected");
    },
    (c, L, ch, d) => {
      const mv = movementStart(c, "open", d.to, ch.last);
      if (mv) chainStep(c, ch, "In " + vName2(d.to) + ", " + mv.leader + " has founded " + lowerThe(mv.n) + ". The group wants the border opened again.", { cat: "villages" });
      else return true;
    },
    (c, L, ch, d) => {
      const ok = (ch.calm || 0) >= 2 || roll(40 + (ch.calm || 0) * 25); /* systems/affairs.js: what you did about it */
      const W = c.world || {};
      if (ok) {
        const nm = pick(SETTLEMENT_NAMES.filter((x) => !(W.settlements || []).some((s2) => s2.name === x))) || "New Crossing";
        (W.settlements || (W.settlements = [])).push({ name: nm, land: landOf(d.to), founded: c.year, from: d.vid, pop: rr(3, 9) });
        chainStep(c, ch, ch.name + " is over. The people who had fled the " + landOf(d.vid) + " have founded a town in the " + landOf(d.to) + " and called it " + nm + ".", { cat: "villages", big: true, cause: ch.help });
      } else {
        chainStep(c, ch, ch.name + ": guards of " + vName2(d.to) + " have shot at a camp of people from the " + landOf(d.vid) + ". At least " + (d.dead = rr(11, 40)) + " are dead.", { cat: "war", big: true });
        newsItem(c, ch.name + ": guards of " + vName2(d.to) + " have shot at people at the border. At least " + d.dead + " are dead, and the camp is empty.", "WAR", true);
      }
      if (d.to === c.village || d.vid === c.village) momentOf(c, ch.name, ok ? "It is over. There is a new town in the " + landOf(d.to) + "." : "At least " + d.dead + " people were shot at the border.", ok ? "gold" : "blood");
    },
  ],
  /* an organization has split in two */
  schism: [
    (c, L, ch, d) => chainStep(c, ch, "Members of " + d.org + " and " + d.split + " have fought in the street in " + pick(["Tanzaku", "the Wave harbor", "a border town", "Otafuku Gai"]) + ". Four are dead.", { cat: "outlaws" }),
    (c, L, ch, d) => {
      const v = pick(VILLAGES.filter((x) => there(c, x.id)));
      if (!v) return false;
      const W = c.world; if (W && W.stability) W.stability[v.id] = cl((W.stability[v.id] || 50) - 4);
      chainStep(c, ch, "Both " + d.org + " and " + d.split + " try to hire Genin from " + v.name + ". Two squads have fought each other because of it.", { cat: "villages" });
    },
    (c, L, ch, d) => {
      const a = (c.orgs || []).find((o) => o.n === d.org && !o.gone), b = (c.orgs || []).find((o) => o.n === d.split && !o.gone);
      if (!a || !b) { chainStep(c, ch, ch.name + " is over, because one of the two groups does not exist anymore.", { cat: "villages", big: true }); return; }
      const win = a.str + rr(-12, 12) >= b.str ? a : b, lose = win === a ? b : a;
      lose.gone = c.year; win.members += Math.round(lose.members / 2); win.str = cl(win.str + 6);
      chainStep(c, ch, ch.name + " is over. " + win.n + (many(win.n) ? " have" : " has") + " won, and " + lose.n + (many(lose.n) ? " do" : " does") + " not exist anymore.", { cat: "villages", big: true });
      if (c.org && c.org.id === lose.id) { c.org = null; if (L) P(L, lose.n + " does not exist anymore, and so you are not a member of a group now.", "b"); }
    },
  ],
};

export function chainTick(c, L) {
  (c.chains || []).forEach((ch) => {
    if (ch.done || c.year < ch.next) return;
    const fn = (CHAIN_STAGES[ch.kind] || [])[ch.stage];
    if (!fn) { ch.done = c.year; return; }
    let r;
    try { r = fn(c, L, ch, ch.data); } catch (e) { r = false; }
    if (r === false) { ch.done = c.year; ch.fizzled = true; return; }
    ch.stage += 1; ch.next = c.year + rr(1, 3);
    if (ch.stage >= (CHAIN_STAGES[ch.kind] || []).length) ch.done = c.year;
  });
  if ((c.chains || []).length > 40) c.chains = c.chains.filter((x) => !x.done || c.year - x.done < 60).slice(-40);
}


/* ---- a moment on screen, for the things that deserve one ---- */
export function momentOf(c, t, sub, tone) { c.moment = { t, sub, tone: tone || "gold", y: c.year }; }


/* ---- rumors: what people say, and how sure anybody is ---- */
export const RUMOR_STATUS = { confirmed: "CONFIRMED", suspected: "SUSPECTED", rumored: "RUMORED", classified: "CLASSIFIED" };

export function rumor(c, t, s, about) {
  if (!c.rumors) c.rumors = [];
  if (c.rumors.some((r) => r.t === t)) return;
  c.rumors.unshift({ y: c.year, t, s: s || "rumored", about: about || null, src: s === "classified" ? "An ANBU leak" : s === "confirmed" ? "The Shinobi Times" : s === "suspected" ? pick(["A border guard", "A clerk in the Kage's office", "Somebody who was there"]) : pick(["Teahouse talk", "The bathhouses", "A merchant on the east road", "Children repeating their parents"]) });
  if (c.rumors.length > 50) c.rumors.pop();
}

/* What people tell each other. Every rumor has something real behind it, although nobody knows all of it: a seat that has been filled, stolen plans, a beast without a seal, a poor country, an old battlefield.
   Each of these gives a sentence, or null while there is nothing to talk about */
const lately = (c, n) => VILLAGES.filter((v) => there(c, v.id)).map((v) => ({ v, ln: (c.line || {})[v.id] })).find((x) => x.ln && x.ln.current && !x.ln.current.player && (x.ln.past || []).length && c.year - (x.ln.current.from || 0) <= n && c.year > (x.ln.current.from || 0));
export const HEARSAY = [
  (c) => { const x = lately(c, 3); return x ? "Before " + x.ln.current.name + " became the leader of " + x.v.name + ", somebody else is said to have been asked first, and to have said no." : null; },
  (c) => { const l = Object.entries((c.disc || {}).V || {}).flatMap(([v, S]) => Object.entries(S.got).filter(([, g]) => g.how === "stolen" && c.year - g.y <= 3).map(([n, g]) => [v, n, g.from])), x = pick(l); return x ? "Somebody in Tanzaku is selling the plans for " + x[1] + ", which " + vName2(x[0]) + " has stolen from " + vName2(x[2]) + "." : null; },
  (c) => { const id = ((c.world || {}).loose || [])[0], b = BEASTS.find((q) => q.id === id); return b ? "The " + tailed(b.tails) + " is said to be roaming the " + pick(VILLAGES.filter((v) => there(c, v.id))).land + ". No village admits that it has lost a beast." : null; },
  (c) => { const l = Object.entries((c.world || {}).lands || {}).filter(([v, x]) => there(c, v) && x.prosper < 30 && !lordOf(c, v)), x = pick(l); return x ? "The daimyo of the " + landOf(x[0]) + " has not been seen in public since the taxes were raised." : null; },
  (c) => { const x = ((c.ag || {}).vets || []).filter((v) => c.year - v.y >= 2 && c.year - v.y <= 12)[0]; return x ? "Farmers say that they still find weapons in their fields from " + String(x.war).replace(/^The /, "the ") + ", and that somebody pays well for them." : null; },
];

export function rumorTick(c, L) {
  if (roll(40)) { const t = pick(HEARSAY.map((f) => f(c)).filter(Boolean)); if (t) rumor(c, t, "rumored"); }
  /* things that did happen stop being rumors */
  (c.rumors || []).forEach((r) => {
    if (r.s === "suspected" && r.about && c.agendas) {
      const a = Object.entries(c.agendas).find(([id, x]) => NAMED[id] && NAMED[id].name === r.about);
      if (a && a[1].done && a[1].ok) r.s = "confirmed";
    }
  });
}


/* ---- anniversaries: the Times remembers so the reader does not have to ---- */
export const ANNIV = [25, 50, 100];

export function anniversaryTick(c) {
  let n = 0;
  (c.chron || []).forEach((x) => {
    if (n >= 1 || !x.big) return;
    const k = c.year - x.y;
    if (!ANNIV.includes(k)) return;
    /* only what people in your village would remember: its own days, your family, wars and beasts */
    if (!x.line && !["war", "beasts", "deaths"].includes(x.cat)) return; if (x.cat === "deaths" && !(c.village && x.txt.includes(vName2(c.village)))) return;
    n += 1;
    newsItem(c, (k === 100 ? "A hundred" : k === 50 ? "Fifty" : "Twenty-five") + " years ago, in " + x.y + ": “" + shortTxt(x.txt, 220).replace(/[.]?$/, ".") + "”", "HISTORY");
  });
}


/* ---- family feuds: somebody you killed had a family ---- */
export function surnameOf(name) { const p = String(name || "").trim().split(/\s+/); return p.length > 1 ? p[p.length - 1] : null; }

export function famName(c) { return familyName(c); }

export function vendettaStart(c, L, victimName, why, heat) {
  const fam = surnameOf(victimName);
  const key = fam ? "the " + fam + " family" : "the kin of " + victimName;
  if (!c.vendettas) c.vendettas = [];
  /* nobody swears a feud against their own, and a clan that is gone has nobody left to swear one */
  if (fam && (fam === famName(c) || fam === c.clan || (c.extinct || []).includes(fam))) return null;
  const ex = c.vendettas.find((v) => (v.fam === key || (fam && v.surname === fam)) && !v.ended);
  if (ex) { ex.heat = cl(ex.heat + (heat || 25)); return ex; }
  const v = { fam: key, surname: fam, since: c.year, why, heat: heat || 55, by: c.name, ended: null, how: null, strikes: 0 };
  c.vendettas.push(v);
  v.root = chron(c, { cat: "outlaws", line: c.name, txt: cap(key) + " swears a blood feud against the family of " + c.name + ", over " + why + "." });
  rumor(c, cap(key) + " has sworn a feud against the family of " + c.name + ".", "rumored", c.name);
  if (L) P(L, cap(key) + " has sworn a feud against your family over " + why + ". Their children will know about it as well.", "b");
  return v;
}

export function vendettaTick(c, L) {
  (c.vendettas || []).forEach((v) => {
    if (v.ended) return;
    v.heat = cl(v.heat - rr(1, 4));
    const inherited = v.by !== c.name;
    if (v.heat <= 4) {
      v.ended = c.year; v.how = "faded";
      chron(c, { cat: "villages", cause: v.root, line: c.name, txt: cap(v.fam) + " lets the feud with the family of " + v.by + " go, after " + (c.year - v.since) + " years. They have stopped looking for revenge." });
      if (L) P(L, "The feud with " + v.fam + " is over. They have not come for several years, and one of them greeted you at a funeral.", "g");
      return;
    }
    if (v.heat >= 35 && c.age >= 12 && roll(Math.round(v.heat / 6))) {
      v.strikes += 1; if (inherited) c.wronged = (c.wronged || 0) + 1;
      const hit = ask("feudHit", c, L || [], v); if (hit === "caught") return;
      /* a moment of its own, with something to do about it. If the year is full already, it simply happens */
      if (queueScene(c, "feud:hit", { name: null, fam: v.fam, hit })) return;
      if (hit === "body") c.health = cl(c.health - rr(6, 16));
      else if (hit === "money") c.ryo = Math.max(0, c.ryo - rr(20000, 90000));
      else c.standing = cl(c.standing - rr(2, 6));
      const why = inherited ? " They did it because of what your " + (relOf(c, v.by) || "family") + " had done." : "";
      if (L) P(L, (hit === "body" ? "Somebody from " + v.fam + " was waiting for you on the way home. You got home with a wound in your side." : hit === "money" ? cap(v.fam) + " burned down the warehouse where you kept your money." : cap(v.fam) + " tells lies about your family in every teahouse of the village.") + why, "b");
      chron(c, { cat: "outlaws", cause: v.root, line: c.name, txt: cap(v.fam) + " has attacked the family of " + v.by + " again" + (inherited ? ", " + (c.year - v.since) + " years after it began" : "") + "." });
    }
    /* a match across the feud */
    if (!c.spouse && c.age >= 19 && c.age <= 40 && v.surname && !c.dilemma && roll(7)) { c.dilemma = "feudmatch"; c.dilemmaCtx = { fam: v.fam }; }
  });
}

export function vendettaEnd(c, L, fam, how, cost) {
  const v = (c.vendettas || []).find((x) => x.fam === fam && !x.ended); if (!v) return;
  if (how === "price") {
    if (c.ryo < cost) { P(L, "You do not have enough money for the blood price, and they do not accept a promise.", "b"); return; }
    c.ryo -= cost;
    if (!roll(cl(40 + (100 - v.heat) * 0.5, 20, 90))) { v.heat = cl(v.heat - 15); P(L, cap(v.fam) + " took the money, but the feud goes on. They are less angry than before.", "n"); return; }
  }
  v.ended = c.year; v.how = how;
  chron(c, { cat: "villages", cause: v.root, line: c.name, big: how === "marriage", txt: how === "marriage" ? "A marriage ends the feud between " + v.fam + " and the family of " + v.by + "." : cap(v.fam) + " accepts a blood price from " + c.name + ". The feud is over." });
  P(L, how === "marriage" ? "The feud is over. At the wedding, people sat at one table who had tried to kill each other a year ago." : "They have accepted the blood price, and the feud is over.", "g");
}


/* ---- the people you do not see: hidden agendas ---- */
export const AGENDAS = [
  { k: "seat", n: "Wants the Kage seat", tell: "has been having dinner with the elders of the council, one after the other", ok: (n) => n + " asked the council for the seat and lost by a few votes.", bad: (n) => n + " wanted the seat. Letters to the elders were found, and the plan was over." },
  { k: "sell", n: "Is selling secrets to another village", tell: "is seen at the border more often than any mission explains", ok: (n) => "Patrol routes were sold to another village. " + n + " was questioned, and nobody could prove anything.", bad: (n) => n + " was caught selling patrol routes to another village." },
  { k: "revenge", n: "Wants revenge for an old death", tell: "keeps asking where one particular person will be, and when", ok: (n) => n + " killed somebody on a road at night, because of an old death in the family. There were no witnesses.", bad: (n) => n + " had planned to kill somebody because of an old death, and gave it up on the last evening." },
  { k: "child", n: "Is hiding who a child's parents are", tell: "pays for a child every month and does not say whose it is", ok: (n) => n + " has kept a child's parents secret for years, so that nobody takes revenge on the child.", bad: (n) => "It has come out whose child " + n + " had been protecting." },
  { k: "forbidden", n: "Is studying a forbidden technique", tell: "was seen in the archive at night, and the next morning a sealed scroll was missing", ok: (n) => n + " has learned a technique that the village had sealed away, and only uses it where nobody can see it.", bad: (n) => n + " was caught with a sealed scroll and had to answer for it before the council." },
  { k: "peace", n: "Is building a secret peace", tell: "writes letters to somebody in an enemy village", ok: (n) => n + "'s private letters to another village have turned into official talks.", bad: (n) => n + "'s letters to another village were intercepted and read out before the council." },
  { k: "leave", n: "Is planning to disappear", tell: "has been selling furniture, one piece after the other", ok: (n) => n + " left the village for a season without telling anybody why, and came back.", bad: (n) => n + " was stopped at the gate with everything packed." },
];

/* Only people who had something to hide in the story as well. Anybody else with a name would be somebody they are not: [what, from which year] */
const HIDES = { danzo: [["seat", "forbidden"]], orochimaru: [["forbidden"]], kabuto: [["sell"]], zabuza: [["seat"]], hiruzen: [["child"], 984], chiyo: [["forbidden"]], sasori: [["forbidden"]], tobirama: [["forbidden"]], jiraiya: [["peace"]], mei: [["peace"]], tsunade: [["leave"]], fu: [["leave"]], madara: [["seat", "leave"]] };
export function agendaTick(c, L) {
  if (!c.agendas) c.agendas = {};
  Object.keys(c.agendas).forEach((id) => { if (!HIDES[id] && !c.agendas[id].done) delete c.agendas[id]; }); const pool = (c.roster || []).filter((id) => NAMED[id] && HIDES[id] && c.year >= (HIDES[id][1] || 0) && !isDead(c, id) && !isPlayerNamed(c, id) && !AGELESS.includes(id));
  pool.forEach((id) => {
    const age = livingAge(c, id);
    if (age != null && age < 16) return;
    let a = c.agendas[id];
    if (!a && roll(6)) {
      a = c.agendas[id] = { k: pick(HIDES[id][0]), since: c.year, prog: rr(0, 30), known: 0, done: null };
    }
    if (!a || a.done) return;
    a.prog += rr(4, 11);
    const A = AGENDAS.find((x) => x.k === a.k) || AGENDAS[0];
    const nm = NAMED[id].name;
    if (!a.known && roll(10)) { a.known = 1; rumor(c, nm + " " + A.tell + ".", "suspected", nm); }
    if (a.prog >= 100) {
      a.done = c.year; a.ok = roll(a.known >= 2 ? 30 : 60);
      a.known = 2;
      const id2 = chron(c, { cat: "villages", txt: (a.ok ? A.ok : A.bad)(nm) });
      a.entry = id2;
      rumor(c, (a.ok ? A.ok : A.bad)(nm), "confirmed", nm);
    }
  });
}

/* you can look harder at somebody */
export function agendaWatch(c, L, id) {
  const a = (c.agendas || {})[id]; const n = NAMED[id]; if (!a || !n) return;
  const odds = cl(30 + c.stats.int * 0.45 + (c.anbu ? 15 : 0) + (c.career && ["intel", "interrogator", "journalist"].includes(c.career.id) ? 15 : 0), 15, 90);
  if (!roll(odds)) { P(L, "You watched " + n.name + " for a season. You did not see anything unusual.", "n"); return; }
  const A = AGENDAS.find((x) => x.k === a.k);
  a.known = 2;
  P(L, "You are sure now: " + n.name + " " + A.n.toLowerCase() + ".", "e");
}

export function agendaExpose(c, L, id) {
  const a = (c.agendas || {})[id]; const n = NAMED[id]; if (!a || !n || a.done) return;
  const A = AGENDAS.find((x) => x.k === a.k);
  a.done = c.year; a.ok = false; a.exposedBy = c.name;
  remember(c, n.name, "You exposed my secret", -6);
  const good = ["sell", "forbidden", "seat"].includes(a.k);
  c.standing = cl(c.standing + (good ? 6 : -4));
  chron(c, { cat: "villages", line: c.name, big: a.k === "sell", txt: c.name + " exposes " + n.name + ": " + A.n.toLowerCase() + ". " + (good ? "The village is grateful." : "Not everybody thinks that this was right.") });
  P(L, good ? "You exposed " + n.name + ". It was the right thing to do, and they will not forgive you." : "You exposed " + n.name + ". Half of the village says that you were right. The other half says that it was nobody's business.", good ? "e" : "n");
}

/* ---- a death, four ways ---- */
export const OFFICIAL_HOW = ["died in the line of duty", "died of an illness", "died on a secret mission", "died defending the village"];

export const PUBLIC_HOW = ["was betrayed by someone close", "was poisoned at a banquet", "took on a fight that could not be won", "was killed by {his} own student", "is not dead at all and has gone into hiding"];

export function deathViews(c, name, how, vid) {
  const a = pick(OFFICIAL_HOW), b = pick(PUBLIC_HOW).replace("{his}", isWoman(name) ? "her" : "his"); return {
    pub: "People say that " + name + " " + b + ".",
    off: (vid && villageExists(c, vid) ? vName2(vid) : "The village") + " announced that " + name + " " + a + ".",
    act: name + " " + how + ".",
    later: null, how: how, offHow: a, pubHow: b,
  };
}

/* people talk about a violent death, and not about somebody who has died of old age. How the people of the story died in their own year is known as it is in the source */
const settledDeath = (c, name, how) => /old age|illness|fever|in bed|asleep|birth of|wounds from/.test(String(how)) || Object.keys(NAMED).some((id) => NAMED[id].name === name && DEATH_YEAR[id] === c.year && howDied(c, id) === how);
export function attachDeathViews(c, name, how, vid, lvl) {
  if (settledDeath(c, name, how)) return null;
  const x = (c.chron || []).slice(-6).reverse().find((e) => e.cat === "deaths" && e.txt.includes(name) && e.y === c.year);
  const id = x ? x.id : lvl >= 60 ? chron(c, { cat: "deaths", txt: name + " " + how + "." }) : null;
  const e = chronById(c, id); if (!e) return null;
  e.views = deathViews(c, name, how, vid);
  echo(c, "deathLater", rr(25, 45), { entry: id, name });
  return e;
}

ECHOES.deathLater = (c, L, e) => {
  const x = chronById(c, e.entry); if (!x || !x.views || settledDeath({ ...c, year: x.y }, e.name, x.views.how)) return;
  const V = x.views, pickView = pick(V.offHow ? ["off", "pub", "act", "act"] : ["act"]);
  x.views.later = pickView === "off" ? "The history books say that " + e.name + " " + V.offHow + ", as the village announced at the time." : pickView === "pub" ? "The history books say that " + e.name + " " + V.pubHow + ". It is what people told each other at the time." : pickView === "act" ? "The Academy now teaches how " + e.name + " really died" + (V.how ? ": " + e.name + " " + V.how : "") + ". It took " + (c.year - x.y) + " years." : "";
  x.views.laterY = c.year;
  chron(c, { cat: "legend", cause: x.id, txt: x.views.later });
};


/* ---- secrets the world is keeping from itself ---- */
export const SECRET_TPL = [
  (c, v, v2, y) => (canonLast(c, v) ? null : { cover: "the " + ordinalKage(c, v) + " of " + vName2(v) + " died of an illness", truth: "the " + ordinalKage(c, v) + " of " + vName2(v) + " was poisoned on the orders of their own council", k: "kage" }),
  (c, v, v2, y) => ({ cover: vName2(v) + "'s border treaty with " + vName2(v2) + " was published in full", truth: vName2(v) + "'s border treaty with " + vName2(v2) + " had a secret part: three forts change hands if no new leader is chosen", k: "treaty" }),
  (c, v, v2, y) => ({ cover: "the border war of " + y + " began with an attack from " + vName2(v2), truth: "the border war of " + y + " began with a letter forged by " + vName2(v) + "'s own intelligence division", k: "war" }),
  (c, v, v2, y) => ({ cover: "a seal failed in the " + landOf(v) + " in " + y + " and a beast got loose", truth: "the beast that got loose in the " + landOf(v) + " in " + y + " was released on purpose, as a weapon", k: "beast" }),
  (c, v, v2, y) => ({ cover: "the famine of " + y + " in the " + landOf(v) + " came from a bad harvest", truth: "the famine of " + y + " in the " + landOf(v) + " was made worse by a daimyo hoarding grain to sell to " + vName2(v2), k: "famine" }),
  (c, v, v2, y) => { const cl2 = pick(CLANS.filter((x) => x.v === v && !x.celestial)); return cl2 ? { cover: "a " + cl2.n + " branch family was wiped out by a rogue member in " + y, truth: "the " + cl2.n + " branch family was wiped out in " + y + " on the orders of " + vName2(v) + "'s council", k: "clan" } : null; },
  (c, v, v2, y) => ({ cover: "a hero of " + vName2(v) + " died holding a bridge in " + y, truth: "the hero who died holding a bridge in " + y + " had worked for the enemy as well, and was killed by " + vName2(v) + " itself", k: "hero" }),
];

/* a leader whose death is told in the story did not die of anything else */
const canonLast = (c, v) => { const p = (((c.line || {})[v] || {}).past || []).slice(-1)[0]; return !!(p && p.id); };
export function ordinalKage(c, v) { const ln = c.line && c.line[v]; const n = ln ? Math.max(1, (ln.past || []).length) : 1; return (ORDINALS[n - 1] || "First") + " " + kageWordFor(c, v); }

export function secretMake(c, from) {
  const vs = VILLAGES.filter((x) => there(c, x.id)).map((x) => x.id);
  if (vs.length < 2) return null;
  const v = pick(vs), v2 = pick(vs.filter((x) => x !== v));
  const y = Math.max((VILLAGE_FOUNDED[v] || 40) + 1, c.year - rr(8, 60));
  const tpl = pick(SECRET_TPL)(c, v, v2, y);
  if (!tpl || (c.secrets || []).some((s) => s.truth === tpl.truth)) return null;
  const s = { id: (c.secretNo = (c.secretNo || 0) + 1), vid: v, y, cover: tpl.cover, truth: tpl.truth, k: tpl.k, clues: 0, need: rr(3, 5), found: null, fate: null, from: from || null };
  s.entry = chron(c, { y, cat: "villages", txt: cap(tpl.cover) + ".", reported: tpl.cover, truth: tpl.truth, revealed: false });
  (c.secrets || (c.secrets = [])).push(s);
  return s;
}

export function secretsTick(c, L) {
  if (!c.secrets) c.secrets = [];
  if (!c.secretsSeeded) { c.secretsSeeded = true; for (let i = 0; i < 12 && c.secrets.length < 3; i++) secretMake(c); }
  if (c.secrets.filter((s) => !s.fate).length < 4 && roll(5)) secretMake(c);
  /* the journalist's beat: stories find you */
  if (c.career && c.career.id === "journalist" && roll(30)) {
    const s = pick(c.secrets.filter((x) => !x.fate && x.clues < x.need));
    if (s) {
      s.clues += 1; const T9 = ["a page from an account book", "an old letter", "a photograph with a date on the back", "a list of names", "a diary", "a bill that was never paid", "an order with two signatures"], free = T9.filter((x) => !(s.brought || []).includes(x)), it = pick(free.length ? free : T9), left = s.need - s.clues; s.brought = (s.brought || []).concat(it);
      if (L) P(L, "Somebody brought you " + it + ". It does not fit with what everybody has been told: that " + s.cover + "." + (left > 0 ? " You need " + (left === 1 ? "one more thing" : left + " more things") + " like that before you can prove what really happened." : ""), "g"); secretCheck(c, L, s);
    }
  }
  c.secrets.forEach((s) => {
    if (s.fate === "kept" && roll(4)) { secretPublish(c, L, s, true); }
  });
}

export function secretCheck(c, L, s) {
  if (s.clues >= s.need && !s.found) {
    s.found = c.year;
    if (L) P(L, "Now you know what really happened: " + s.truth + ".", "e");
    if (!c.dilemma) { c.dilemma = "secretfound"; c.dilemmaCtx = { id: s.id }; }
  }
}

export function secretDig(c, L, id) {
  const s = (c.secrets || []).find((x) => x.id === id && !x.fate); if (!s) return;
  const odds = cl(28 + c.stats.int * 0.5 + (c.career && ["archivist", "intel", "journalist", "research"].includes(c.career.id) ? 18 : 0) + (c.anbu ? 8 : 0), 12, 90);
  if (!roll(odds)) { P(L, "You searched the archives for a season. The files that you were looking for are missing.", "n"); return; }
  s.clues += 1;
  const TH = [["an order with a seal that did not exist in that year", "Archive"], ["a witness who was paid to move away", "Witness"], ["two versions of the same report", "ANBU report"], ["a burial record for somebody who is still on the payroll", "Archive"], ["a letter that was supposed to be burned", "Letter"]];
  const th = pick(TH.filter((x) => !(s.threads || []).some((y) => y.t === x[0]))) || pick(TH);
  s.threads = (s.threads || []).concat([{ t: th[0], src: th[1], y: c.year }]);
  P(L, "You have found " + th[0] + "." + (s.clues >= s.need ? "" : " You need " + (s.need - s.clues) + " more to be able to prove it."), "g");
  secretCheck(c, L, s);
}

export function secretPublish(c, L, s, leaked) {
  if (!s || s.fate === "published" || s.fate === "leaked") return;
  s.fate = leaked ? "leaked" : "published";
  const x = chronById(c, s.entry);
  if (x) x.revealed = c.year;
  const home = s.vid === c.village;
  chron(c, { cat: "villages", cause: s.entry, big: true, line: leaked ? null : c.name, txt: (leaked ? "It has come out that " : c.name + " has proved that ") + s.truth + ". Until now everybody had been told that " + s.cover + "." });
  newsItem(c, cap(s.truth) + ". For " + (c.year - s.y) + " years everybody had been told that " + s.cover + ".", "THE COURTS", true);
  const W = c.world; if (W && W.stability) W.stability[s.vid] = cl((W.stability[s.vid] || 50) - 8);
  const mv = movementStart(c, "reform", s.vid, s.entry); if (mv) mv.str = cl(mv.str + 20);
  if (!leaked) {
    if (home) { c.standing = cl(c.standing - 8); addTitle(c, "The one who told the truth"); } else c.standing = cl(c.standing + 5);
    if (c.career && c.career.id === "journalist") c.career.xp = (c.career.xp || 0) + 2;
    momentOf(c, "The truth is out", cap(s.truth) + ".", "gold");
    P(L, home ? "You have published a secret of your own village, under your own name. Some people in the village no longer greet you, and others thank you for it." : "You have published it. " + vName2(s.vid) + " is furious, and in every other village people are reading it.", "e");
  } else if (L && s.keptBy === c.name) P(L, "The secret that you had kept has come out: " + s.truth + ". Somebody else knew it as well.", "b");
}


/* ---- disasters: the world is not only people ---- */
export const DISASTERS = [
  { id: "famine", n: "Famine", w: 3, fx: (Ld) => { Ld.pop = Math.max(10, Ld.pop - rr(2, 6)); Ld.prosper = cl(Ld.prosper - rr(8, 14)); Ld.shortage = "rice"; Ld.price = Math.min(260, Ld.price + 25); }, t: (l) => "There was a famine in the " + l + ". The granaries were empty by midwinter.", chain: "hunger" },
  { id: "crop", n: "Crop failure", w: 3, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(5, 9)); Ld.price = Math.min(260, Ld.price + 14); }, t: (l) => "A plant disease destroyed the harvest in the " + l + ".", chain: "hunger" },
  { id: "plague", n: "Plague", w: 2, fx: (Ld) => { Ld.pop = Math.max(10, Ld.pop - rr(3, 8)); Ld.prosper = cl(Ld.prosper - rr(5, 10)); Ld.shortage = "medicine"; }, t: (l) => "A fever went through the " + l + ". Medics worked day and night, and some of them fell ill as well." },
  { id: "quake", n: "Earthquake", w: 2, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(6, 12)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(2, 5)); }, t: (l) => "An earthquake in the " + l + " destroyed half a town." },
  { id: "flood", n: "Flood", w: 2, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(5, 10)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(1, 3)); Ld.displaced = (Ld.displaced || 0) + rr(1, 4); }, t: (l) => "The rivers of the " + l + " flooded, and people waited on their roofs for boats." },
  { id: "eruption", n: "Eruption", w: 1, fx: (Ld) => { Ld.pop = Math.max(10, Ld.pop - rr(1, 3)); Ld.prosper = cl(Ld.prosper - rr(8, 14)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(3, 6)); }, t: (l) => "A mountain in the " + l + " erupted. Ash fell for nine days." },
  { id: "fire", n: "Great fire", w: 2, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(4, 9)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(1, 3)); }, t: (l) => "A fire began in a market in the " + l + " and burned for three days." },
  { id: "beast", n: "Beast attack", w: 1, fx: (Ld) => { Ld.pop = Math.max(10, Ld.pop - rr(1, 4)); Ld.prosper = cl(Ld.prosper - rr(6, 12)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(2, 4)); }, t: (l) => "A giant animal came out of the forest in the " + l + " and walked through two towns before anybody could stop it." },
  { id: "chakra", n: "Chakra phenomenon", w: 1, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(1, 4)); }, t: (l) => "The sky over the " + l + " turned green for three nights. Sensors could not sleep, and nobody has found out what it was." },
];

export function disasterTick(c, L) {
  const W = c.world || {}; if (!W.lands) return;
  if (!W.disasters) W.disasters = [];
  if (!roll(16)) return;
  const vs = VILLAGES.filter((v) => villageExists(c, v.id) && W.lands[v.id]);
  const v = pick(vs); if (!v) return;
  const tot = DISASTERS.reduce((a, d) => a + d.w, 0); let r = R(tot); let D = DISASTERS[0];
  for (const d of DISASTERS) { if (r < d.w) { D = d; break; } r -= d.w; }
  const Ld = W.lands[v.id];
  D.fx(Ld);
  const dz = { id: D.id, n: D.n, vid: v.id, y: c.year, relief: 0 };
  W.disasters.push(dz);
  if (W.disasters.length > 40) W.disasters.shift();
  dz.root = chron(c, { cat: "villages", big: true, txt: D.t(v.land) });
  newsItem(c, D.t(v.land), "THE ROAD");
  if (D.chain && roll(55)) chainStart(c, D.chain, { vid: v.id, what: D.n.toLowerCase(), season: pick((() => { const all = ["Winter", "Long", "Gray", "Hungry", "Salt", "Ash", "Dry", "Bitter"], used = (c.chains || []).filter((x) => x.kind === D.chain).slice(-6).map((x) => (x.data || {}).season), free = all.filter((q) => !used.includes(q)); return free.length ? free : all; })()) }, dz.root);
  if (v.id === c.village && !c.rogue && c.age >= 14) {
    momentOf(c, D.n, D.t(v.land), "blood");
    if (!c.dilemma) { c.dilemma = "disaster"; c.dilemmaCtx = { i: W.disasters.length - 1 }; }
  }
}

export function disasterRelief(c, L, i, how) {
  const W = c.world || {}; const dz = (W.disasters || [])[i]; if (!dz) return;
  const Ld = landAt(c, dz.vid), mine = lordOf(c, dz.vid); if (mine) c.daimyoSeat.unrest = cl((c.daimyoSeat.unrest || 20) + ({ lead: -10, give: -7, help: -7 }[how] || 9)); /* it is their own country */
  if (how === "lead") {
    c.health = cl(c.health - rr(2, 8)); c.standing = cl(c.standing + 6); dz.relief += 2; if (Ld) Ld.prosper = cl(Ld.prosper + 5);
    chron(c, { cat: "villages", cause: dz.root, line: c.name, txt: c.name + " leads the relief in the " + landOf(dz.vid) + " after the " + dz.n.toLowerCase() + "." });
    P(L, "You led the relief for a season, and dug people out with your own hands. They remember your face.", "e");
  } else if (how === "give") {
    const g = Math.min(c.ryo, 150000); c.ryo -= g; c.standing = cl(c.standing + (g >= 100000 ? 4 : 2)); dz.relief += 1; if (Ld) Ld.prosper = cl(Ld.prosper + Math.round(g / 50000));
    P(L, "You gave " + money(g) + " to the relief. It was spent on rice and new roofs.", "g");
  } else if (how === "help") {
    c.standing = cl(c.standing + 3); dz.relief += 1; if (Ld) Ld.prosper = cl(Ld.prosper + 3);
    P(L, "You spent a season helping in the " + landOf(dz.vid) + " after the " + dz.n.toLowerCase() + ". The people you dug out know your name.", "g");
  } else { c.standing = cl(c.standing - 2); P(L, "You left the relief to others" + (mine ? ". People in the country have noticed that you did not come." : (c.rank || 0) >= 6 ? "." : ", and went on with your missions."), "n"); }
}


/* ---- political movements ---- */
const lowerThe = (n) => String(n).replace(/^The /, "the "), sayMove = (m, t) => t.replace("{V}", vName2(m.vid));
export const MOVEMENT_KINDS = {
  antiwar: { n: ["The White Lantern", "The Mothers of the Front", "The Unsent"], goal: "End the war", win: "The council of {V} has begun to negotiate", lose: "The council of {V} has forbidden the marches" },
  open: { n: ["The Open Gate League", "The Crossing Committee", "Roof for All"], goal: "Let the refugees in", win: "The border of {V} is open again", lose: "The council of {V} has forbidden the group" },
  closed: { n: ["The Closed Gate", "The Walls First Society"], goal: "Keep the refugees out", win: "The border of {V} is closed to people who have fled", lose: "The members have quarreled, and the group in {V} does not exist anymore" },
  reform: { n: ["The Charter Reform", "The Clean Hands Movement", "The Open Archive"], goal: "Open the council's records", win: "The council of {V} publishes its records now", lose: "The council of {V} has sent the members to the border" },
  academy: { n: ["The Children's Petition", "The Twelve-Year League"], goal: "Raise the graduation age to twelve", win: "No child in {V} graduates before twelve anymore", lose: "The council of {V} did not even discuss it" },
  civil: { n: ["The Civil Council", "The Lamplighters' Union"], goal: "Give civilians a vote", win: "The civilians of {V} have a council of their own now", lose: "The leaders have been arrested in {V}" },
};

export function movementStart(c, kind, vid, cause) {
  const W = c.world || (c.world = {});
  if (!W.movements) W.movements = [];
  if (!vid || !villageExists(c, vid)) return null;
  if (W.movements.some((m) => !m.done && m.kind === kind && m.vid === vid)) return W.movements.find((m) => !m.done && m.kind === kind && m.vid === vid);
  if (W.movements.filter((m) => !m.done).length >= 6) return null;
  const K = MOVEMENT_KINDS[kind]; if (!K) return null;
  const m = { id: (W.mvNo = (W.mvNo || 0) + 1), kind, vid, n: pick(K.n), goal: K.goal, str: rr(18, 35), founded: c.year, leader: freshName(c, null), done: null, outcome: null, you: 0 };
  m.root = chron(c, { cat: "villages", cause: cause || null, txt: m.leader + " has founded " + lowerThe(m.n) + " in " + vName2(vid) + ". The group wants to " + K.goal.charAt(0).toLowerCase() + K.goal.slice(1) + "." });
  W.movements.push(m);
  return m;
}

export function movementTick(c, L) {
  const W = c.world || {}; if (!W.lands) return;
  if (!W.movements) W.movements = [];
  /* conditions make movements */
  VILLAGES.filter((v) => there(c, v.id)).forEach((v) => {
    if (atWarWith(c, v.id).length && roll(8)) movementStart(c, "antiwar", v.id);
    const hosting = (W.refugees || []).filter((r) => r.to === v.id && !r.settled).length;
    if (hosting && roll(6)) movementStart(c, roll(50) ? "open" : "closed", v.id);
    const Ld = W.lands[v.id];
    if (Ld && Ld.prosper < 35 && roll(5)) movementStart(c, "civil", v.id);
    if (gradAge(c, v.id) < 12 && !atWarWith(c, v.id).length && roll(3)) movementStart(c, "academy", v.id);
  });
  W.movements.forEach((m) => {
    if (m.done) return;
    const K = MOVEMENT_KINDS[m.kind];
    let d = rr(-4, 6);
    if (m.kind === "antiwar") d += atWarWith(c, m.vid).length ? 3 : -6;
    if (m.kind === "open" || m.kind === "closed") d += (W.refugees || []).some((r) => r.to === m.vid && !r.settled) ? 2 : -4;
    if (m.kind === "civil") d += ((W.lands[m.vid] || {}).prosper || 50) < 40 ? 3 : -2;
    if (m.kind === "academy") { const a = gradAge(c, m.vid); if (a >= 12) { m.done = c.year; m.outcome = "won"; chron(c, { cat: "villages", cause: m.root, txt: m.n + " of " + vName2(m.vid) + " is over. Nobody graduates there before twelve anymore." }); return; } d += (12 - a) + (atWarWith(c, m.vid).length ? -4 : 1); }
    m.str = Math.max(0, Math.min(100, m.str + d));
    if (m.str >= 100) {
      m.done = c.year; m.outcome = "won";
      chron(c, { cat: "villages", cause: m.root, big: true, line: m.you > 0 ? c.name : null, txt: sayMove(m, K.win) + ". That is what " + lowerThe(m.n) + " had asked for." });
      kageDecide(c, m.vid, "compromised", "agreed to what " + lowerThe(m.n) + " wanted");
      newsItem(c, sayMove(m, K.win) + ". That is what " + lowerThe(m.n) + " had asked for.", "THE VILLAGES", true); if (m.kind === "academy" && gradAge(c, m.vid) < 12) setGradLaw(c, L || [], m.vid, 12, m.n, "the parents had asked for it");
      if (m.kind === "antiwar") (W.wars || []).forEach((w) => { if (w.years > 0 && (w.a === m.vid || w.b === m.vid) && !(c.war && [w.a, w.b].includes(c.village))) w.years = 1; });
      if (m.kind === "open") (W.refugees || []).forEach((r) => { if (r.to === m.vid && !r.settled) r.settled = c.year; });
      if (m.kind === "civil" || m.kind === "reform") { if (W.stability) W.stability[m.vid] = cl((W.stability[m.vid] || 50) + 6); if (W.lands[m.vid]) W.lands[m.vid].prosper = cl(W.lands[m.vid].prosper + 4); }
      if (m.vid === c.village) momentOf(c, m.n, sayMove(m, K.win) + ".", "good");
    } else if (m.str <= 0) {
      m.done = c.year; m.outcome = "lost";
      chron(c, { cat: "villages", cause: m.root, line: m.you < 0 ? c.name : null, txt: sayMove(m, K.lose) + ". " + m.n + " wanted to " + K.goal.charAt(0).toLowerCase() + K.goal.slice(1) + "." });
      kageDecide(c, m.vid, "rejected", "refused " + m.n);
    }
  });
  if (W.movements.length > 40) W.movements = W.movements.filter((m) => !m.done || c.year - m.done < 40).slice(-40);
}

export function movementBack(c, L, id, dir) {
  const W = c.world || {}; const m = (W.movements || []).find((x) => x.id === id && !x.done); if (!m) return;
  const loud = c.rank >= 6 ? 30 : c.rank >= 4 ? 18 : 10;
  m.str = Math.max(0, Math.min(100, m.str + dir * loud)); m.you += dir;
  remember(c, m.leader, dir > 0 ? "You spoke for us when others were afraid to" : "You spoke against us", dir > 0 ? 4 : -4);
  const home = m.vid === c.village;
  const brave = ["reform", "civil", "antiwar"].includes(m.kind) && home;
  if (dir > 0) { c.standing = cl(c.standing + (brave ? -3 : 2)); c.stats.int = cl(c.stats.int + 1); P(L, "You spoke for " + m.n + " in public. " + (brave ? "Somebody from the Kage's office stood in the back and wrote down your name." : "More people came than the hall could hold."), "g"); }
  else { c.standing = cl(c.standing + (brave ? 3 : -1)); P(L, "You spoke against " + m.n + ". " + (brave ? "The Kage's office thanked you for it, and somebody threw a radish at you." : "Its members shouted at you until you had finished."), "n"); }
  chron(c, { cat: "villages", cause: m.root, line: c.name, txt: c.name + " has spoken " + (dir > 0 ? "for" : "against") + " " + m.n + " in " + vName2(m.vid) + "." });
}


/* ---- organizations: doctrine, splits, mergers, collapse, founders ---- */
export const ORG_DOCTRINES = {
  samurai: "We take no side", guild: "Trade goes on, even in a war", stations: "We pay for every head on the list", medics: "We treat everybody who is wounded",
  monks: "Whoever asks for shelter gets it", mercs: "We never change sides once we are paid", syndicate: "Everybody has to pay", seals: "The art of sealing must not die out", network: "We sell what we know, but only once",
  root: "The village comes before the people in it",
};

export const DOCTRINE_POOL = ["We leave nobody behind", "We do what the founder wrote down", "Whoever pays, decides", "Revenge for our burned village", "No village gives us orders", "We take back what was taken from us"];

export const SPLIT_WORDS = ["Reformed", "Free", "Old", "True", "Black", "Second"];

export function orgLifeTick(c, L) {
  const live = (c.orgs || []).filter((o) => !o.gone);
  live.forEach((o) => {
    if (!o.doctrine) o.doctrine = ORG_DOCTRINES[o.id] || pick(DOCTRINE_POOL);
    if (!o.founder) o.founder = o.leaderId && NAMED[o.leaderId] && lives(c, o.leaderId) ? NAMED[o.leaderId].name : freshName(c, null);
    const age = c.year - (o.founded || c.year);
    [50, 100, 150].forEach((k) => {
      if (age === k) chron(c, { cat: "villages", txt: o.n + (many(o.n) ? " were" : " was") + " founded " + k + " years ago by " + o.founder + ". " + (many(o.n) ? "They have " : "It has ") + Math.max(1, Math.round(o.members || 1)).toLocaleString("en-US") + " members today." });
    });
    /* collapse */
    if ((o.str <= 8 || o.members < (o.own ? 3 : 20)) && o.id !== "samurai") {
      o.gone = c.year;
      chron(c, { cat: "villages", big: true, txt: o.n + (many(o.n) ? " do" : " does") + " not exist anymore, " + (age > 1 ? age + " years after the founding. " : "a year after the founding. ") + (o.members < 20 ? "Only " + Math.max(1, Math.round(o.members)) + " members were left." : "It could not pay its members any longer.") });
      if (c.org && c.org.id === o.id) { c.org = null; if (L) P(L, o.n + " does not exist anymore, and so you are not a member of a group now.", "b"); }
    }
  });
  /* splits */
  const big = live.filter((o) => !o.gone && o.members > 320 && o.str > 55 && o.leader !== c.name && !o.custom);
  if (big.length && roll(4) && (c.orgs || []).length < 22) {
    const o = pick(big);
    const w = pick(SPLIT_WORDS);
    const last = o.n.replace(/^The /, "").split(" ").slice(-1)[0];
    const n = "The " + w + " " + last;
    if (!(c.orgs || []).some((x) => x.n === n)) {
      const nw = { id: "s" + ((c.orgs || []).length + 1) + "_" + c.year, n, kind: o.kind, leader: freshName(c, null), leaderId: null, members: Math.round(o.members * 0.4), str: cl(o.str - 15), wealth: 30, founded: c.year, stance: o.stance, rival: o.id, gone: null, hist: [], custom: true, doctrine: pick(DOCTRINE_POOL.filter((d) => d !== o.doctrine)), founder: null, splitFrom: o.n };
      nw.founder = nw.leader;
      o.members = Math.round(o.members * 0.6); o.str = cl(o.str - 8);
      c.orgs.push(nw);
      const root = chron(c, { cat: "villages", big: true, txt: nw.leader + " has left " + o.n + " with four out of ten members and founded " + n + ". They had quarreled about what the group is for. The new one says: “" + nw.doctrine + ".”" });
      chainStart(c, "schism", { org: o.n, split: n }, root);
      if (c.org && c.org.id === o.id && L) P(L, o.n + " has split. Four out of ten of the people you worked with have gone to " + n + ".", "b");
    }
  }
  /* mergers */
  const weak = live.filter((o) => !o.gone && o.str < 35 && o.leader !== c.name);
  if (weak.length >= 2 && roll(6)) {
    const a = pick(weak), b = pick(weak.filter((x) => x !== a && x.kind === a.kind)) || null;
    if (b) {
      const win = a.members >= b.members ? a : b, lose = win === a ? b : a;
      lose.gone = c.year; win.members = Math.min(900, win.members + lose.members); win.str = cl(win.str + 8);
      chron(c, { cat: "villages", big: true, txt: lose.n + " had become too weak to go on alone, and has joined " + win.n + "." });
      if (c.org && c.org.id === lose.id) { c.org = { ...c.org, id: win.id }; if (L) P(L, lose.n + " has joined " + win.n + ", and so you work for " + win.n + " now.", "n"); }
    }
  }
}


/* ---- the Iron Scales, as a constitution that can crack ---- */
export const IRON_CRISES = [
  { k: "defy", n: (v) => "The " + vName2(v).replace(/^The /, "") + " Defiance", t: (v) => vName2(v) + " says that it will only accept judgments of the Iron Scales that it has agreed to." },
  { k: "charter", n: (v) => "The Charter Question", t: (v) => vName2(v) + " wants the Charter of Tetsu to be changed, and will not send any more cases until then." },
  { k: "army", n: () => "The Question of the Army", t: () => "Half of the samurai of the Land of Iron want the court to have an army, so that its judgments are carried out. The other half say that the land would no longer be neutral." },
  { k: "chair", n: () => "The Two Chairs", t: () => "A second judge has come to Tetsu, and says that the election of the Arbiter was not valid." },
];

export function ironCrisisTick(c, L) {
  const I = c.iron; if (!I || typeof ironNations !== "function" || ironNations(c).length < 3) return;
  if (!I.memory) I.memory = [];
  if (I.crisis) return;
  if (!roll((I.legit || 50) < 35 ? 9 : 3)) return;
  const K = pick(IRON_CRISES);
  const v = pick(ironNations(c));
  const prev = I.memory.filter((m) => m.k === K.k).slice(-1)[0];
  I.crisis = { k: K.k, vid: v, n: K.n(v) + " of " + c.year, d: K.t(v), y: c.year, prev: prev ? prev.n : null };
  I.crisis.root = chron(c, { cat: "courts", big: true, txt: K.t(v) + (prev ? " It is the same quarrel as in " + prev.y + "." : "") });
  if (K.k === "defy" || K.k === "charter") kageDecide(c, v, "rejected", K.k === "defy" ? "refused to accept the judgments of the Iron Scales" : "demanded that the Charter of Tetsu be changed");
  if (I.seated && !c.dilemma) { c.dilemma = "ironcrisis"; c.dilemmaCtx = {}; }
  else if (!I.seated) ironCrisisResolve(c, L, pick(["firm", "bend", "convene"]), true);
}

export function ironCrisisResolve(c, L, how, auto) {
  const I = c.iron; const k = I && I.crisis; if (!k) return;
  const prev = I.memory.filter((m) => m.k === k.k).slice(-1)[0];
  const bonus = prev && prev.how === how && prev.held ? 12 : prev && prev.how === how && !prev.held ? -10 : 0;
  const odds = cl((how === "firm" ? 45 : how === "bend" ? 70 : 58) + ((I.legit || 50) - 50) * 0.5 + bonus, 10, 92);
  const held = roll(odds);
  const delta = how === "firm" ? (held ? 10 : -12) : how === "bend" ? (held ? 3 : -6) : (held ? 8 : -4);
  I.legit = cl((I.legit || 50) + delta);
  if (how === "bend") I.authority = cl((I.authority || 50) - 4);
  if (how === "firm" && held) I.authority = cl((I.authority || 50) + 6);
  const word = how === "firm" ? "The court did not give way" : how === "bend" ? "The court gave way a little" : "The court called all five nations together";
  I.memory.push({ k: k.k, n: k.n, y: k.y, how, held, by: auto ? "Tetsu" : c.name });
  if (I.memory.length > 20) I.memory.shift();
  chron(c, { cat: "courts", cause: k.root, big: true, line: auto ? null : c.name, txt: word + " in the quarrel that is called " + k.n + ", and " + (held ? "the nations accepted it" : "the nations did not accept it") + "." });
  if (!auto && L) P(L, word + ", and " + (held ? "the villages have accepted it. More people think now that the court is fair." : "the villages have not accepted it. Fewer people think now that the court is fair."), held ? "e" : "b");
  if (!auto) momentOf(c, k.n, held ? "The nations have accepted what you decided." : "The nations have not accepted what you decided.", held ? "gold" : "blood");
  I.crisis = null;
}


/* ---- when systems collide ---- */
export function collisionTick(c, L) {
  const W = c.world || {};
  const done = c.collided || (c.collided = {});
  const once = (k, gap) => { if (done[k] && c.year - done[k] < (gap || 12)) return false; done[k] = c.year; return true; };
  /* the retired hero and the refugees at the gate */
  if (c.retiredLife && !c.dilemma && (W.refugees || []).some((r) => r.to === c.village && !r.settled) && roll(30) && once("retref")) { c.dilemma = "retiredrefugees"; c.dilemmaCtx = {}; }
  /* a fugitive and the price of bread */
  if (c.rogue && landAt(c, c.village) && landAt(c, c.village).price > 130 && roll(25) && once("fugbread", 6)) {
    c.infamy = cl((c.infamy || 0) + 3); c.ryo += 60000;
    if (L) P(L, "Rice has become so expensive in " + vName2(c.village) + " that people smuggle it across the border. The smugglers paid you " + money(60000) + " to come with them, because the guards are afraid of you. It has been added to your page in the Bingo Book.", "n");
  }
  /* your student and somebody's empty seat */
  (c.crises || []).forEach((k) => {
    if (k.done || k.student) return;
    const st = (c.formerStudents || []).concat(c.lineStudents || []).find((s) => !s.dead && !s.rogue && roll(35));
    if (!st) return;
    k.student = st.name;
    st.path = (st.path || []).concat([{ y: c.year, t: "was put forward for the seat of " + vName2(k.vid) }]);
    chron(c, { cat: "villages", cause: k.root, line: st.teacher || c.name, txt: st.name + ", a student of " + (st.teacher || c.name) + ", has been put forward as another candidate for the seat of " + vName2(k.vid) + "." });
    if (L) P(L, st.name + ", whom " + (st.teacher && st.teacher !== c.name ? "your " + (relOf(c, st.teacher) || "family") + " taught" : "you taught") + ", has been put forward for the seat of " + vName2(k.vid) + ", and asks whether you would speak for them.", "e");
  });
  /* the court and the people on the roads */
  const I = c.iron;
  if (I && I.seated && (W.refugees || []).some((r) => !r.settled) && roll(14) && once("ironref", 6) && typeof buildIronCase === "function") {
    try { const k = buildIronCase(c, { kind: "refugee" }); if (k) { I.docket.push(k); if (L) P(L, "A case about the refugees has come before the court. You will have to decide it.", "n"); } } catch (e) { /* the docket can wait a year */ }
  }
  /* Akatsuki inside the mercenaries */
  const mercs = (c.orgs || []).find((o) => o.id === "mercs" && !o.gone);
  if (akaIsThere(c) && mercs && !mercs.infiltrated && roll(6)) {
    mercs.infiltrated = c.year;
    chron(c, { cat: "outlaws", txt: "One of the captains of " + mercs.n + " takes orders from the Akatsuki. Nobody else knows it yet." });
    rumor(c, "A captain of " + mercs.n + " has been seen with a man in a black cloak with a red dawn on it.", "classified");
    if (c.org && c.org.id === "mercs" && !c.dilemma) { c.dilemma = "infiltration"; c.dilemmaCtx = {}; }
  }
  /* the family name in the Bingo Book */
  const fam = familyOf(c);
  if (!c.rogue && fam.some((f) => f.tag === "criminal" || f.tag === "akatsuki") && roll(7) && once("fambook", 5)) {
    const f = fam.find((x) => x.tag === "criminal" || x.tag === "akatsuki");
    c.standing = cl(c.standing - 2);
    if (L) P(L, "Hunter-nin stopped you at the gate and asked you for two hours where your " + f.rel + " is. Your " + f.rel + " is in the Bingo Book, and your name has been written next to it.", "b");
  }
  /* a body that cannot do the old work */
  if ((c.injuries || []).length >= 2 && c.age >= 25 && !c.career && !c.dilemma && roll(30) && once("injcareer", 30)) { c.dilemma = "injurycareer"; c.dilemmaCtx = {}; }
}


/* ---- the lands, remembered ---- */
export function landHistTick(c) {
  const W = c.world || {}; if (!W.lands) return;
  Object.values(W.lands).forEach((Ld) => { Ld.hist = (Ld.hist || []).concat([Ld.prosper]).slice(-30); });
}


/* ---- family history ---- */
export function familyHistory(c) {
  const anc = c.ancestors || [];
  const me = lifeRecord(c);
  const all = anc.concat([me]);
  const first = anc.length ? Math.min.apply(null, anc.map((a) => (a.born != null ? a.born : c.birthYear))) : c.birthYear;
  const names = all.map((a) => a.name);
  const I = c.iron || {};
  const vds = c.vendettas || [];
  return {
    years: Math.max(0, c.year - (first || c.year)), gens: all.length,
    kage: all.filter((a) => (a.tags || []).includes("kage")).length,
    missing: all.filter((a) => (a.tags || []).some((t) => t === "criminal" || t === "akatsuki")).length,
    famous: all.filter((a) => a.impact === "Major" || a.impact === "Legendary").length,
    precedents: (I.precedents || []).filter((p) => names.includes(p.by)).length,
    marriages: all.filter((a) => a.spouse).length + (c.spouse && !me.spouse ? 1 : 0),
    feudsOpen: vds.filter((v) => !v.ended).length, feudsEnded: vds.filter((v) => v.ended).length,
    events: (c.chron || []).filter((x) => names.includes(x.line)).length,
  };
}


/* ---- the whole year of it ---- */
export function v11Tick(c, L) {
  [landHistTick, chainTick, vendettaTick, agendaTick, secretsTick, disasterTick, movementTick, orgLifeTick, ironCrisisTick, collisionTick, rumorTick, anniversaryTick].forEach((fn) => safeTick(fn, c, L));
}


/* ---- the file on somebody, all of it ---- */
export function dossierV11(c, id, out) {
  const n = NAMED[id]; if (!n) return;
  const a = (c.agendas || {})[id];
  if (a) {
    const A = AGENDAS.find((x) => x.k === a.k);
    out.agenda = a.done ? { s: "confirmed", t: A.n + (a.ok ? ". It worked." : ". It has come out.") } : a.known >= 2 ? { s: "confirmed", t: A.n + "." } : a.known ? { s: "suspected", t: "People say that " + n.name + " " + A.tell + "." } : { s: "classified", t: "Nobody knows anything about it." };
    out.agendaId = id; out.agendaOpen = !a.done;
  }
  out.record = (c.chron || []).filter((x) => { const s = subjOf(c, x); return s.p.includes(n.name); }).sort((x, y) => y.y - x.y).slice(0, 12);
  const dx = (c.chron || []).find((x) => x.views && x.txt.includes(n.name));
  if (dx) out.death = dx.views;
  out.memory = memoryOf(c, n.name);
  out.grudge = grudgeOf(c, n.name);
  out.decisions = decisionsOf(c, n.name);
  dossierV12(c, id, out);
  const fam = surnameOf(n.name);
  const vd = fam && (c.vendettas || []).find((v) => v.surname === fam && !v.ended);
  if (vd) out.lines.push({ k: "Feud", v: cap(vd.fam) + " is in a blood feud with your family, since " + vd.since + "." });
}


/* ---- the world, without you ---- */
export function watchWorld(c0, years) {
  let c;
  try { c = JSON.parse(JSON.stringify(c0)); } catch (e) { return { entries: [], seats: [] }; }
  const before = c.chronNo || 0;
  const L = [];
  c.watching = true; c.dilemma = null;
  const kidsW = (c.kids || []).filter((k) => !k.dead);
  for (let i = 0; i < years; i++) {
    c.year += 1;
    /* your children keep living, in this version of it */
    kidsW.forEach((k) => {
      if (k.dead) return;
      k.age += 1;
      const vn = villageExists(c, c.village) ? vName2(c.village) : "the village";
      const note = (t) => chron(c, { cat: "villages", txt: t, src: "One way it could go" });
      if (k.age >= (k.span || 80) && roll(35)) { k.dead = true; note(k.name + " has died at the age of " + k.age + "."); return; }
      if (k.age === 12) note(k.name + " has graduated from the Academy in " + vn + ".");
      if (!k.wChunin && k.age >= 15 && k.age <= 19 && roll(30)) { k.wChunin = 1; note(k.name + " is a Chunin now."); }
      if (k.wChunin && !k.wJonin && k.age >= 20 && k.age <= 32 && roll(14)) { k.wJonin = 1; note(k.name + " is a Jonin of " + vn + " now."); }
      if (!k.wWed && k.age >= 24 && roll(7)) { k.wWed = 1; note(k.name + " has married."); }
      if (k.wJonin && !k.wSeat && k.age >= 34 && roll(3)) { k.wSeat = 1; note("Some people would like " + k.name + " to be the next leader of " + vn + "."); }
    });
    const nowEra = eraAtYear(c.year);
    if (nowEra !== c.era) { const to = ERAS.find((e) => e.id === nowEra); c.era = nowEra; }
    [advanceLines, (cc, LL) => historicOf(cc, cc.year).forEach((h) => newsItem(cc, h.t, h.c, h.big)), worldTick, greatWarTick, renew].forEach((fn) => safeTick(fn, c, L));
    c.dilemma = null;
  }
  const entries = (c.chron || []).filter((x) => x.id > before).sort((a, b) => a.y - b.y || a.id - b.id);
  /* the part of it that is about you */
  const lineN = [c0.name].concat((c0.ancestors || []).map((a) => a.name));
  const near = (c0.kids || []).map((k) => k.name).concat((c0.formerStudents || []).concat(c0.lineStudents || []).map((s2) => s2.name)).concat(c0.spouse ? [c0.spouse.name] : []).concat(c0.rival ? [c0.rival.name] : []);
  const roots = (c.chron || []).filter((x) => lineN.includes(x.line)).map((x) => x.id);
  const reach = {}; const q = roots.slice();
  while (q.length) { const id = q.shift(); (c.chron || []).forEach((y) => { if (y.cause === id && !reach[y.id]) { reach[y.id] = 1; q.push(y.id); } }); }
  const myCases = (c0.iron && (c0.iron.precedents || []).filter((p) => lineN.includes(p.by)).map((p) => p.name)) || [];
  const myTreaties = (c0.iron && (c0.iron.treaties || []).filter((t) => lineN.includes(t.by)).map((t) => t.name)) || [];
  const personal = entries.filter((x) => lineN.includes(x.line) || reach[x.id] || near.some((n) => n && x.txt.includes(n)) || myCases.concat(myTreaties).some((n) => n && x.txt.includes(n.replace(/^The /, ""))) || (c0.vendettas || []).some((v) => x.txt.includes(v.fam.replace(/^the /, ""))));
  const legacy = legacyStats(c0, c0.name, c);
  const seats = VILLAGES.filter((v) => there(c, v.id)).map((v) => { const ln = c.line && c.line[v.id]; return { vid: v.id, name: ln && ln.current ? ln.current.name : null }; });
  return { entries, seats, year: c.year, personal, legacy, years };
}
