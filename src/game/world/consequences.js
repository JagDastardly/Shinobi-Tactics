/* Chains, rumours, agendas, secrets, disasters, movements */
import "../life/wholelife.js"; /* load order: keep this line first */
import { ask } from "../systems/registry.js";
import { queueScene } from "../systems/scenes.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { ERAS, NAMED, freshName, newsItem } from "../data/shinobi.js";
import { isDead } from "./named.js";
import { buildIronCase, ironNations } from "../law/scales.js";
import { ECHOES, chron, chronById, echo, familyOf, isAncestor, lifeRecord, relOf } from "./chronicle.js";
import { SETTLEMENT_NAMES, atWarWith, landAt, landOf } from "./lands.js";
import { safeTick } from "./organisations.js";
import { REOPEN_SRC, decisionsOf, grudgeOf, kageDecide, legacyStats, memoryOf, remember } from "./memory.js";
import { dossierV12 } from "./legacy.js";
import { AGELESS, GREAT_WARS, HISTORIC, VILLAGE_FOUNDED, addTitle, advanceLines, cap, eraAtYear, kageWordFor,
  livingAge, villageExists } from "./kagelines.js";
import { vName2 } from "./incidents.js";
import { worldTick } from "../clans/feuds.js";
import { ORDINALS, greatWarTick } from "./village.js";
import { P, R, cl, money, pick, roll, rr } from "../core/helpers.js";
import { isPlayerNamed } from "./court.js";


/* ============================================================
   V11 — THE GREAT SHINOBI LIFE UPDATE
   Everything below reads from and writes to the same Chronicle. A disaster
   starts a chain, the chain names a crisis, the crisis shows up in the Times,
   the Times prints a rumour, the rumour is somebody's hidden agenda, and the
   agenda is in that person's file. None of it is decoration: every entry has
   an id, a cause, and the people, villages, clans and organisations it is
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
export const CHAIN_NAMES = { vendetta: (d) => "The " + d.fam + " Affair", hunger: (d) => "The " + d.season + " Crossing Crisis", schism: (d) => "The " + String(d.org).replace(/^The /, "") + " Schism" };

export function chainStart(c, kind, data, root) {
  if (!c.chains) c.chains = [];
  if (c.chains.filter((x) => !x.done).length >= 6) return null;
  const ch = { id: (c.chainNo = (c.chainNo || 0) + 1), kind, data: data || {}, stage: 0, next: c.year + rr(1, 3), last: root || null, ids: root ? [root] : [], done: null, y: c.year };
  ch.name = CHAIN_NAMES[kind] ? CHAIN_NAMES[kind](ch.data) : "The Unnamed Affair";
  c.chains.push(ch);
  return ch;
}

export function chainStep(c, ch, txt, opts) {
  const id = chron(c, { cat: (opts && opts.cat) || "villages", cause: ch.last, txt, big: !!(opts && opts.big), line: (opts && opts.line) || null });
  if (id) { ch.last = id; ch.ids.push(id); }
  return id;
}

export const CHAIN_STAGES = {
  /* a famous death does not stay a death */
  vendetta: [
    (c, L, ch, d) => {
      const o = (c.orgs || []).find((x) => !x.gone && ["mercs", "syndicate"].includes(x.id)) || (c.orgs || []).find((x) => !x.gone && x.custom);
      d.org = o ? o.n : "a band of hired swords"; d.orgId = o ? o.id : null;
      if (o) { o.str = cl(o.str + 4); o.members += rr(10, 40); }
      chainStep(c, ch, d.rel + ", " + d.relWord + " of " + d.victim + ", joins " + d.org + ". They have told people exactly why.", { cat: "outlaws" });
      rumour(c, d.rel + " is said to be spending a dead relative's inheritance on " + d.org + ".", "rumoured", d.rel);
    },
    (c, L, ch, d) => {
      const Ld = landAt(c, d.killerVid);
      if (Ld) { Ld.prosper = cl(Ld.prosper - rr(3, 7)); }
      chainStep(c, ch, cap(d.org) + " hits " + pick(["a supply caravan", "a border outpost", "a river crossing", "a tax convoy"]) + " in the " + landOf(d.killerVid) + ". " + d.rel + " was seen leading it.", { cat: "war" });
      newsItem(c, cap(d.org) + " has attacked " + vName2(d.killerVid) + " territory in the " + landOf(d.killerVid) + ". The name of " + d.victim + " was painted on what was left.", "WAR");
    },
    (c, L, ch, d) => {
      const other = d.victimVid && d.victimVid !== d.killerVid && villageExists(c, d.victimVid) ? d.victimVid : pick(VILLAGES.filter((v) => villageExists(c, v.id) && v.id !== d.killerVid).map((v) => v.id));
      if (!other) return false;
      d.other = other;
      chainStep(c, ch, vName2(d.killerVid) + " blames " + vName2(other) + " for sheltering " + d.org + ". " + vName2(other) + " says " + vName2(d.killerVid) + " started all of it the day " + d.victim + " died.", { cat: "war" });
      const W = c.world;
      if (W && W.stability) { W.stability[other] = cl((W.stability[other] || 50) - 3); W.stability[d.killerVid] = cl((W.stability[d.killerVid] || 50) - 3); }
    },
    (c, L, ch, d) => {
      const ln = c.line && c.line[d.other];
      const who = ln && ln.current ? ln.current.name : "the " + kageWordFor(c, d.other);
      chainStep(c, ch, who + " of " + vName2(d.other) + " cites the death of " + d.victim + " in an address to the council, and asks for the border garrisons to be doubled.", { cat: "villages" });
      kageDecide(c, d.other, "accepted", "doubled the border garrisons over the death of " + d.victim);
    },
    (c, L, ch, d) => {
      const mine = d.killer === c.name || isAncestor(c, d.killer);
      if (!mine) return true;
      if (!c.dilemma && c.age >= 14) { c.dilemma = "vendettameet"; c.dilemmaCtx = { chain: ch.id }; }
      else if (L) P(L, "A stranger in the market said your family name the way people say the name of a debt. " + d.rel + ". They know what " + (d.killer === c.name ? "you" : "your " + relOf(c, d.killer)) + " did to " + d.victim + ".", "b");
      chainStep(c, ch, d.rel + " finds the family of " + d.killer + ", " + (c.year - ch.y) + " years after " + d.victim + " died.", { cat: "outlaws", line: c.name });
    },
    (c, L, ch, d) => {
      if (ch.peace) { chainStep(c, ch, ch.name + " ends quietly. " + d.rel + " lays down the grudge at a shrine in the " + landOf(d.killerVid) + ".", { cat: "villages", big: true }); momentOf(c, "A GRUDGE LAID DOWN", ch.name + " is over.", "good"); return; }
      const o = d.orgId && (c.orgs || []).find((x) => x.id === d.orgId);
      if (o) o.str = cl(o.str + 6);
      chainStep(c, ch, ch.name.toUpperCase() + ". What began with the death of " + d.victim + " ends with " + d.org + " burning a garrison on the " + landOf(d.killerVid) + " border and " + vName2(d.killerVid) + " and " + vName2(d.other) + " recalling their envoys.", { cat: "war", big: true });
      newsItem(c, ch.name.toUpperCase() + ": " + vName2(d.killerVid) + " and " + vName2(d.other) + " have recalled their envoys. Historians are already tracing it back to " + d.victim + ".", "WAR", true);
      if (d.killer === c.name || isAncestor(c, d.killer)) momentOf(c, "A NAMED CRISIS", ch.name + ", and it runs back to your family.", "blood");
    },
  ],
  /* hunger moves people, and people moving is a border problem */
  hunger: [
    (c, L, ch, d) => {
      const to = pick(VILLAGES.filter((v) => villageExists(c, v.id) && v.id !== d.vid).map((v) => v.id));
      if (!to) return false; d.to = to;
      const n = rr(4, 14);
      const W = c.world || {}; if (W.refugees) W.refugees.push({ from: d.vid, to, n, year: c.year });
      chainStep(c, ch, (n * 1000).toLocaleString() + " people leave the " + landOf(d.vid) + " for the " + landOf(to) + ", walking, after the " + d.what + ".", { cat: "villages" });
    },
    (c, L, ch, d) => {
      chainStep(c, ch, vName2(d.to) + " closes three border crossings with the " + landOf(d.vid) + ". The camps on the other side keep growing.", { cat: "villages" });
      rumour(c, "Border guards in the " + landOf(d.to) + " have been told to turn back anyone without papers from the " + landOf(d.vid) + ".", "suspected");
    },
    (c, L, ch, d) => {
      const mv = movementStart(c, "open", d.to, ch.last);
      if (mv) chainStep(c, ch, "In " + vName2(d.to) + ", " + mv.n + " forms to demand the crossings reopen. " + mv.leader + " speaks for it.", { cat: "villages" });
      else return true;
    },
    (c, L, ch, d) => {
      const ok = (ch.calm || 0) >= 2 || roll(50 + (ch.calm || 0) * 20); /* systems/affairs.js: what you did about it */
      const W = c.world || {};
      if (ok) {
        const nm = pick(SETTLEMENT_NAMES.filter((x) => !(W.settlements || []).some((s2) => s2.name === x))) || "New Crossing";
        (W.settlements || (W.settlements = [])).push({ name: nm, land: landOf(d.to), founded: c.year, from: d.vid, pop: rr(3, 9) });
        chainStep(c, ch, ch.name.toUpperCase() + " ends with the founding of " + nm + " in the " + landOf(d.to) + ", by the people who were not let in.", { cat: "villages", big: true });
      } else {
        chainStep(c, ch, ch.name.toUpperCase() + ". Border guards of " + vName2(d.to) + " fire on a camp of people from the " + landOf(d.vid) + ". Nobody will say how many.", { cat: "war", big: true });
        newsItem(c, ch.name.toUpperCase() + ": shots fired at the " + landOf(d.to) + " border crossing. The camps are emptying in every direction.", "WAR", true);
      }
      if (d.to === c.village || d.vid === c.village) momentOf(c, "A NAMED CRISIS", ch.name, ok ? "gold" : "blood");
    },
  ],
  /* an organisation that splits does not split cleanly */
  schism: [
    (c, L, ch, d) => chainStep(c, ch, "Members of " + d.org + " and " + d.split + " fight in the street in " + pick(["Tanzaku", "the Wave harbour", "a border town", "Otafuku Gai"]) + ". Four are dead.", { cat: "outlaws" }),
    (c, L, ch, d) => {
      const v = pick(VILLAGES.filter((x) => villageExists(c, x.id)));
      if (!v) return false;
      const W = c.world; if (W && W.stability) W.stability[v.id] = cl((W.stability[v.id] || 50) - 4);
      chainStep(c, ch, v.name + " is dragged into it when both sides of the " + d.org + " split start recruiting its genin.", { cat: "villages" });
    },
    (c, L, ch, d) => {
      const a = (c.orgs || []).find((o) => o.n === d.org && !o.gone), b = (c.orgs || []).find((o) => o.n === d.split && !o.gone);
      if (!a || !b) { chainStep(c, ch, ch.name + " ends because one side of it no longer exists.", { cat: "villages", big: true }); return; }
      const win = a.str + rr(-12, 12) >= b.str ? a : b, lose = win === a ? b : a;
      lose.gone = c.year; win.members += Math.round(lose.members / 2); win.str = cl(win.str + 6);
      chainStep(c, ch, ch.name.toUpperCase() + " ends: " + win.n + " takes back what " + lose.n + " took, and " + lose.n + " is no more.", { cat: "villages", big: true });
      if (c.org && c.org.id === lose.id) { c.org = null; if (L) P(L, lose.n + " is gone. You are not a member of anything anymore.", "b"); }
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


/* ---- rumours: what people say, and how sure anybody is ---- */
export const RUMOUR_STATUS = { confirmed: "CONFIRMED", suspected: "SUSPECTED", rumoured: "RUMOURED", classified: "CLASSIFIED" };

export function rumour(c, t, s, about) {
  if (!c.rumours) c.rumours = [];
  if (c.rumours.some((r) => r.t === t)) return;
  c.rumours.unshift({ y: c.year, t, s: s || "rumoured", about: about || null, src: s === "classified" ? "An ANBU leak" : s === "confirmed" ? "The Shinobi Times" : s === "suspected" ? pick(["A border guard", "A clerk in the tower", "Somebody who was there"]) : pick(["Teahouse talk", "The bathhouses", "A merchant on the east road", "Children repeating their parents"]) });
  if (c.rumours.length > 50) c.rumours.pop();
}

export const IDLE_RUMOURS = [
  (c) => "A jonin of " + vName2(pick(VILLAGES.filter((v) => villageExists(c, v.id))).id) + " is said to have turned down the hat in secret.",
  (c) => "Somebody paid a fortune in Tanzaku for a scroll that turned out to be blank. Or says it was blank.",
  (c) => "There is a tailed beast nobody has accounted for. There always is, according to the teahouses.",
  (c) => "The Daimyo of the " + pick(VILLAGES).land + " has not been seen in public for a season.",
  (c) => "A sensor-nin swears the chakra over the old battlefield is moving again.",
];

export function rumourTick(c, L) {
  if (roll(40)) rumour(c, pick(IDLE_RUMOURS)(c), "rumoured");
  /* things that did happen stop being rumours */
  (c.rumours || []).forEach((r) => {
    if (r.s === "suspected" && r.about && c.agendas) {
      const a = Object.entries(c.agendas).find(([id, x]) => NAMED[id] && NAMED[id].name === r.about);
      if (a && a[1].done && a[1].ok) r.s = "confirmed";
    }
  });
}


/* ---- anniversaries: the Times remembers so the reader does not have to ---- */
export const ANNIV = [10, 25, 50, 100];

export function anniversaryTick(c) {
  let n = 0;
  (c.chron || []).forEach((x) => {
    if (n >= 2 || !x.big) return;
    const k = c.year - x.y;
    if (!ANNIV.includes(k)) return;
    n += 1;
    newsItem(c, (k === 100 ? "A hundred years ago" : k === 50 ? "Fifty years ago" : k === 25 ? "Twenty-five years ago" : "Ten years ago") + " this year: " + x.txt.replace(/\.$/, "") + ".", "HISTORY");
  });
}


/* ---- family feuds: somebody you killed had a family ---- */
export function surnameOf(name) { const p = String(name || "").trim().split(/\s+/); return p.length > 1 ? p[p.length - 1] : null; }

export function famName(c) { return surnameOf(c.name) || c.name; }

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
  rumour(c, cap(key) + " has sworn a feud against the family of " + c.name + ".", "rumoured", c.name);
  if (L) P(L, cap(key) + " has sworn a feud against your family over " + why + ". Feuds like this outlive the people who start them.", "b");
  return v;
}

export function vendettaTick(c, L) {
  (c.vendettas || []).forEach((v) => {
    if (v.ended) return;
    v.heat = cl(v.heat - rr(1, 4));
    const inherited = v.by !== c.name;
    if (v.heat <= 4) {
      v.ended = c.year; v.how = "faded";
      chron(c, { cat: "villages", cause: v.root, line: c.name, txt: cap(v.fam) + " lets the feud with the family of " + v.by + " go, after " + (c.year - v.since) + " years. Nobody signed anything." });
      if (L) P(L, "The feud with " + v.fam + " is over. Nobody announced it. They simply stopped coming.", "g");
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
      const why = inherited ? " It was never about you. It was about what your " + (relOf(c, v.by) || "family") + " did." : "";
      if (L) P(L, (hit === "body" ? "Somebody from " + v.fam + " was waiting in the rain. You walked home, just." : hit === "money" ? cap(v.fam) + " burned the warehouse your money was in." : cap(v.fam) + " has been telling a story about your family in every teahouse in the village.") + why, "b");
      chron(c, { cat: "outlaws", cause: v.root, line: c.name, txt: cap(v.fam) + " strikes at the family of " + v.by + " again" + (inherited ? ", a generation on" : "") + "." });
    }
    /* a match across the feud */
    if (!c.spouse && c.age >= 19 && c.age <= 40 && v.surname && !c.dilemma && roll(7)) { c.dilemma = "feudmatch"; c.dilemmaCtx = { fam: v.fam }; }
  });
}

export function vendettaEnd(c, L, fam, how, cost) {
  const v = (c.vendettas || []).find((x) => x.fam === fam && !x.ended); if (!v) return;
  if (how === "price") {
    if (c.ryo < cost) { P(L, "You do not have the blood price. They will not take a promise.", "b"); return; }
    c.ryo -= cost;
    if (!roll(cl(40 + (100 - v.heat) * 0.5, 20, 90))) { v.heat = cl(v.heat - 15); P(L, cap(v.fam) + " took the money and did not take the peace. It is cooler than it was.", "n"); return; }
  }
  v.ended = c.year; v.how = how;
  chron(c, { cat: "villages", cause: v.root, line: c.name, big: how === "marriage", txt: how === "marriage" ? "A marriage ends the feud between " + v.fam + " and the family of " + v.by + "." : cap(v.fam) + " accepts a blood price from " + c.name + ". The feud is over." });
  P(L, how === "marriage" ? "The wedding ended it. Half the guests had tried to kill the other half. They all stayed for the food." : "They took the blood price. The feud is over, on paper and, after a while, in fact.", "g");
}


/* ---- the people you do not see: hidden agendas ---- */
export const AGENDAS = [
  { k: "seat", n: "Wants the Kage seat", tell: "has been dining with council elders, one at a time", ok: (n) => n + " makes an open bid for the seat and loses, narrowly. The council will remember who voted which way.", bad: (n) => n + "'s campaign for the seat collapses when the letters come out." },
  { k: "sell", n: "Is selling secrets to another village", tell: "has been seen at the border more often than their missions explain", ok: (n) => n + " is never caught. Somewhere, a file on your village is thicker than it should be.", bad: (n) => n + " is exposed selling patrol routes to a foreign village." },
  { k: "revenge", n: "Wants revenge for an old death", tell: "keeps asking where one particular person will be, and when", ok: (n) => n + " settles an old account on a road at night. Nobody is charged.", bad: (n) => n + " is talked down from a killing at the last moment, by the person they meant to kill." },
  { k: "child", n: "Is protecting a secret child", tell: "sends money somewhere every month and will not say where", ok: (n) => n + "'s secret child grows up safely, in a village that never learns whose child they are.", bad: (n) => n + "'s secret child is revealed, and the village has questions about the other parent." },
  { k: "forbidden", n: "Is studying a forbidden technique", tell: "has borrowed sealed scrolls the archive log says nobody borrowed", ok: (n) => n + " masters a technique the village had sealed. They do not use it where anybody can see.", bad: (n) => n + " is caught with a sealed technique and loses a year to a council hearing." },
  { k: "peace", n: "Is building a secret peace", tell: "writes letters to somebody in an enemy village", ok: (n) => n + "'s private letters turn into public talks. Nobody credits them.", bad: (n) => n + "'s letters to an enemy village are intercepted and read out in council." },
  { k: "leave", n: "Is planning to disappear", tell: "has quietly been selling their furniture", ok: (n) => n + " vanishes for a season and comes back as if nothing happened. Something did.", bad: (n) => n + " is stopped at the gate with a travelling pack and a very poor explanation." },
];

export function agendaTick(c, L) {
  if (!c.agendas) c.agendas = {};
  const pool = (c.roster || []).filter((id) => NAMED[id] && !isDead(c, id) && !isPlayerNamed(c, id) && !AGELESS.includes(id));
  pool.forEach((id) => {
    const age = livingAge(c, id);
    if (age != null && age < 16) return;
    let a = c.agendas[id];
    if (!a && roll(6) && Object.values(c.agendas).filter((x) => !x.done).length < 10) {
      a = c.agendas[id] = { k: pick(AGENDAS).k, since: c.year, prog: rr(0, 30), known: 0, done: null };
    }
    if (!a || a.done) return;
    a.prog += rr(4, 11);
    const A = AGENDAS.find((x) => x.k === a.k) || AGENDAS[0];
    const nm = NAMED[id].name;
    if (!a.known && roll(10)) { a.known = 1; rumour(c, nm + " " + A.tell + ".", "suspected", nm); }
    if (a.prog >= 100) {
      a.done = c.year; a.ok = roll(a.known >= 2 ? 30 : 60);
      a.known = 2;
      const id2 = chron(c, { cat: "villages", txt: (a.ok ? A.ok : A.bad)(nm) });
      a.entry = id2;
      rumour(c, (a.ok ? A.ok : A.bad)(nm), "confirmed", nm);
    }
  });
}

/* you can look harder at somebody */
export function agendaWatch(c, L, id) {
  const a = (c.agendas || {})[id]; const n = NAMED[id]; if (!a || !n) return;
  const odds = cl(30 + c.stats.int * 0.45 + (c.anbu ? 15 : 0) + (c.career && ["intel", "interrogator", "journalist"].includes(c.career.id) ? 15 : 0), 15, 90);
  if (!roll(odds)) { P(L, "You watched " + n.name + " for a season. They were careful, or there was nothing to see.", "n"); return; }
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
  chron(c, { cat: "villages", line: c.name, big: a.k === "sell", txt: c.name + " exposes " + n.name + ": " + A.n.toLowerCase() + ". " + (good ? "The village thanks them." : "Not everybody thinks it was theirs to expose.") });
  P(L, good ? "You exposed " + n.name + ". It was the right thing to do, and they will never forgive you for it." : "You exposed " + n.name + ". Half the village says you did right. The other half says some things are private.", good ? "e" : "n");
}

/* students grow up and some of them grow away */
export function studentRivalTick(c, L) {
  (c.formerStudents || []).forEach((st) => {
    if (st.dead || st.rivalOf || (st.rel == null ? 50 : st.rel) >= 35 || !roll(8)) return;
    st.rivalOf = c.year;
    st.path = (st.path || []).concat([{ y: c.year, t: "became their teacher's rival" }]);
    chron(c, { cat: "villages", line: c.name, txt: st.name + ", once a student of " + c.name + ", is now openly their rival." });
    rumour(c, st.name + " says they learned more from what " + c.name + " got wrong than from what they got right.", "rumoured", st.name);
    if (L) P(L, st.name + " has stopped pretending. They are your rival now, and they know every one of your habits because you taught them.", "b");
  });
}


/* ---- a death, four ways ---- */
export const OFFICIAL_HOW = ["died in the line of duty", "died of an illness they had kept private", "died on a mission the village cannot discuss", "died defending the village"];

export const PUBLIC_HOW = ["was betrayed by someone close", "was poisoned at a banquet", "went looking for a fight they could not win", "was killed by their own student", "is not dead at all and has gone into hiding"];

export function deathViews(c, name, how, vid) {
  return {
    pub: "People say " + name + " " + pick(PUBLIC_HOW) + ".",
    off: (vid && villageExists(c, vid) ? vName2(vid) : "The village") + " announced that " + name + " " + pick(OFFICIAL_HOW) + ".",
    act: name + " " + how + ".",
    later: null,
  };
}

export function attachDeathViews(c, name, how, vid, lvl) {
  const x = (c.chron || []).slice(-6).reverse().find((e) => e.cat === "deaths" && e.txt.includes(name) && e.y === c.year);
  const id = x ? x.id : lvl >= 60 ? chron(c, { cat: "deaths", txt: name + " " + how + "." }) : null;
  const e = chronById(c, id); if (!e) return null;
  e.views = deathViews(c, name, how, vid);
  echo(c, "deathLater", rr(25, 45), { entry: id, name });
  return e;
}

ECHOES.deathLater = (c, L, e) => {
  const x = chronById(c, e.entry); if (!x || !x.views) return;
  const pickView = pick(["off", "pub", "act", "new"]);
  x.views.later = pickView === "off" ? "Historians now accept the official account of " + e.name + "'s death, more or less." : pickView === "pub" ? "A generation later, the story the markets told about " + e.name + " is the one the history books print." : pickView === "act" ? "The truth about " + e.name + "'s death is finally in the textbooks, " + (c.year - x.y) + " years late." : "A new history argues that " + e.name + " was never the target at all.";
  x.views.laterY = c.year;
  chron(c, { cat: "legend", cause: x.id, txt: x.views.later });
};


/* ---- secrets the world is keeping from itself ---- */
export const SECRET_TPL = [
  (c, v, v2, y) => ({ cover: "the " + ordinalKage(c, v) + " of " + vName2(v) + " died of illness", truth: "the " + ordinalKage(c, v) + " of " + vName2(v) + " was poisoned on the orders of their own council", k: "kage" }),
  (c, v, v2, y) => ({ cover: vName2(v) + "'s border treaty with " + vName2(v2) + " was published in full", truth: vName2(v) + "'s border treaty with " + vName2(v2) + " had a secret clause handing over three forts if its Kage line failed", k: "treaty" }),
  (c, v, v2, y) => ({ cover: "the border war of " + y + " began with an attack from " + vName2(v2), truth: "the border war of " + y + " began with a letter forged by " + vName2(v) + "'s own intelligence division", k: "war" }),
  (c, v, v2, y) => ({ cover: "a seal failed in the " + landOf(v) + " in " + y + " and a beast got loose", truth: "the beast that got loose in the " + landOf(v) + " in " + y + " was released on purpose, as a weapon", k: "beast" }),
  (c, v, v2, y) => ({ cover: "the famine of " + y + " in the " + landOf(v) + " was a bad harvest", truth: "the famine of " + y + " in the " + landOf(v) + " was made worse by a daimyo hoarding grain to sell to " + vName2(v2), k: "famine" }),
  (c, v, v2, y) => { const cl2 = pick(CLANS.filter((x) => x.v === v && !x.celestial)); return cl2 ? { cover: "a " + cl2.n + " branch family was wiped out by a rogue member in " + y, truth: "the " + cl2.n + " branch family was wiped out in " + y + " on the orders of " + vName2(v) + "'s council", k: "clan" } : null; },
  (c, v, v2, y) => ({ cover: "a hero of " + vName2(v) + " died holding a bridge in " + y, truth: "the hero who died holding a bridge in " + y + " was a double agent, and was killed by their own side", k: "hero" }),
];

export function ordinalKage(c, v) { const ln = c.line && c.line[v]; const n = ln ? Math.max(1, (ln.past || []).length) : 1; return (ORDINALS[n - 1] || "First") + " " + kageWordFor(c, v); }

export function secretMake(c, from) {
  const vs = VILLAGES.filter((x) => villageExists(c, x.id)).map((x) => x.id);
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
    if (s) { s.clues += 1; if (L) P(L, "A source at the Times brought you something: " + pick(["a ledger page", "a name", "an old letter", "a photograph with the wrong date on the back"]) + ". It is about " + s.cover + ", and it does not match.", "g"); secretCheck(c, L, s); }
  }
  c.secrets.forEach((s) => {
    if (s.fate === "kept" && roll(4)) { secretPublish(c, L, s, true); }
  });
}

export function secretCheck(c, L, s) {
  if (s.clues >= s.need && !s.found) {
    s.found = c.year;
    if (L) P(L, "You have it all now. " + cap(s.truth) + ". The question is what you do with it.", "e");
    if (!c.dilemma) { c.dilemma = "secretfound"; c.dilemmaCtx = { id: s.id }; }
  }
}

export function secretDig(c, L, id) {
  const s = (c.secrets || []).find((x) => x.id === id && !x.fate); if (!s) return;
  const odds = cl(28 + c.stats.int * 0.5 + (c.career && ["archivist", "intel", "journalist", "research"].includes(c.career.id) ? 18 : 0) + (c.anbu ? 8 : 0), 12, 90);
  if (!roll(odds)) { P(L, "A season in the archives and nothing. The files that should be there are not.", "n"); return; }
  s.clues += 1;
  const TH = [["a requisition order with the wrong seal", "Archive record"], ["a witness who was paid to move away", "Witness"], ["two versions of the same report", "ANBU report"], ["a burial record for somebody listed alive", "Historical record"], ["a letter somebody forgot to burn", "Personal letter"]];
  const th = pick(TH.filter((x) => !(s.threads || []).some((y) => y.t === x[0]))) || pick(TH);
  s.threads = (s.threads || []).concat([{ t: th[0], src: th[1], y: c.year }]);
  P(L, "A thread: " + th[0] + ". " + (s.clues >= s.need ? "" : (s.need - s.clues) + " more and you will have it."), "g");
  secretCheck(c, L, s);
}

export function secretPublish(c, L, s, leaked) {
  if (!s || s.fate === "published" || s.fate === "leaked") return;
  s.fate = leaked ? "leaked" : "published";
  const x = chronById(c, s.entry);
  if (x) x.revealed = c.year;
  const home = s.vid === c.village;
  chron(c, { cat: "villages", cause: s.entry, big: true, line: leaked ? null : c.name, txt: "THE TRUTH COMES OUT" + (leaked ? "" : ", through " + c.name) + ": " + s.truth + ". The world had been told " + s.cover + "." });
  newsItem(c, "THE TRUTH COMES OUT: " + cap(s.truth) + ". For " + (c.year - s.y) + " years the official account was that " + s.cover + ".", "THE COURTS", true);
  const W = c.world; if (W && W.stability) W.stability[s.vid] = cl((W.stability[s.vid] || 50) - 8);
  const mv = movementStart(c, "reform", s.vid, s.entry); if (mv) mv.str = cl(mv.str + 20);
  if (!leaked) {
    if (home) { c.standing = cl(c.standing - 8); addTitle(c, "The one who said it out loud"); } else c.standing = cl(c.standing + 5);
    if (c.career && c.career.id === "journalist") c.career.xp = (c.career.xp || 0) + 2;
    momentOf(c, "THE TRUTH COMES OUT", cap(s.truth) + ".", "gold");
    P(L, home ? "You published it. Your own village's secret, in your own name. Some people will never look at you the same way. Some people will finally look at you." : "You published it. " + vName2(s.vid) + " is furious. Everybody else is reading.", "e");
  } else if (L && s.keptBy === c.name) P(L, "The secret you were sitting on got out without you. " + cap(s.truth) + ". Somebody else had it too.", "b");
}


/* ---- disasters: the world is not only people ---- */
export const DISASTERS = [
  { id: "famine", n: "Famine", w: 3, fx: (Ld) => { Ld.pop = Math.max(10, Ld.pop - rr(2, 6)); Ld.prosper = cl(Ld.prosper - rr(8, 14)); Ld.shortage = "rice"; Ld.price = Math.min(260, Ld.price + 25); }, t: (l) => "Famine in the " + l + ". The granaries were empty by midwinter.", chain: "hunger" },
  { id: "crop", n: "Crop failure", w: 3, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(5, 9)); Ld.price = Math.min(260, Ld.price + 14); }, t: (l) => "Blight takes the harvest across the " + l + ".", chain: "hunger" },
  { id: "plague", n: "Plague", w: 2, fx: (Ld) => { Ld.pop = Math.max(10, Ld.pop - rr(3, 8)); Ld.prosper = cl(Ld.prosper - rr(5, 10)); Ld.shortage = "medicine"; }, t: (l) => "A fever is moving through the " + l + ". Medic-nin are working in shifts nobody could survive twice." },
  { id: "quake", n: "Earthquake", w: 2, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(6, 12)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(2, 5)); }, t: (l) => "An earthquake in the " + l + " brings down half a town and a stretch of the old wall." },
  { id: "flood", n: "Flood", w: 2, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(5, 10)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(1, 3)); Ld.displaced = (Ld.displaced || 0) + rr(1, 4); }, t: (l) => "The rivers of the " + l + " break their banks. Whole villages are on the rooftops." },
  { id: "eruption", n: "Eruption", w: 1, fx: (Ld) => { Ld.pop = Math.max(10, Ld.pop - rr(1, 3)); Ld.prosper = cl(Ld.prosper - rr(8, 14)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(3, 6)); }, t: (l) => "A mountain in the " + l + " wakes up. Ash falls for nine days." },
  { id: "fire", n: "Great fire", w: 2, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(4, 9)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(1, 3)); }, t: (l) => "A fire starts in a market in the " + l + " and does not stop for three days." },
  { id: "beast", n: "Beast attack", w: 1, fx: (Ld) => { Ld.pop = Math.max(10, Ld.pop - rr(1, 4)); Ld.prosper = cl(Ld.prosper - rr(6, 12)); Ld.rebuild = Math.max(Ld.rebuild || 0, rr(2, 4)); }, t: (l) => "Something enormous came out of the forest in the " + l + " and walked through two towns before anybody could stop it." },
  { id: "chakra", n: "Chakra phenomenon", w: 1, fx: (Ld) => { Ld.prosper = cl(Ld.prosper - rr(1, 4)); }, t: (l) => "The sky over the " + l + " turned green for three nights. Sensor-nin could not sleep. Some of the children still cannot." },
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
  if (D.chain && roll(55)) chainStart(c, D.chain, { vid: v.id, what: D.n.toLowerCase(), season: pick(["Winter", "Long", "Grey", "Hungry", "Salt", "Ash"]) }, dz.root);
  if (v.id === c.village && !c.rogue && c.age >= 14) {
    momentOf(c, D.n.toUpperCase(), D.t(v.land), "blood");
    if (!c.dilemma) { c.dilemma = "disaster"; c.dilemmaCtx = { i: W.disasters.length - 1 }; }
  }
}

export function disasterRelief(c, L, i, how) {
  const W = c.world || {}; const dz = (W.disasters || [])[i]; if (!dz) return;
  const Ld = landAt(c, dz.vid);
  if (how === "lead") {
    c.health = cl(c.health - rr(2, 8)); c.standing = cl(c.standing + 6); dz.relief += 2; if (Ld) Ld.prosper = cl(Ld.prosper + 5);
    chron(c, { cat: "villages", cause: dz.root, line: c.name, txt: c.name + " leads the relief in the " + landOf(dz.vid) + " after the " + dz.n.toLowerCase() + "." });
    P(L, "You led it. Digging, carrying, sleeping in your clothes. People will remember whose face they saw first.", "e");
  } else if (how === "give") {
    const g = Math.min(c.ryo, 150000); c.ryo -= g; c.standing = cl(c.standing + (g >= 100000 ? 4 : 2)); dz.relief += 1; if (Ld) Ld.prosper = cl(Ld.prosper + Math.round(g / 50000));
    P(L, "You gave " + money(g) + " to the relief. It was spent on rice and roofs, which is what money is for.", "g");
  } else if (how === "help") {
    c.standing = cl(c.standing + 3); dz.relief += 1; if (Ld) Ld.prosper = cl(Ld.prosper + 3);
    P(L, "You spent a season helping in the " + landOf(dz.vid) + " after the " + dz.n.toLowerCase() + ". It did not make the papers. It did not need to.", "g");
  } else { c.standing = cl(c.standing - 2); P(L, "You kept taking missions. Somebody has to, you told yourself.", "n"); }
}


/* ---- political movements ---- */
export const MOVEMENT_KINDS = {
  antiwar: { n: ["The White Lantern", "The Mothers of the Front", "The Unsent"], goal: "End the war", win: "The council opens talks", lose: "The marches are broken up" },
  open: { n: ["The Open Gate League", "The Crossing Committee", "Roof for All"], goal: "Let the refugees in", win: "The crossings reopen", lose: "The league is banned" },
  closed: { n: ["The Closed Gate", "The Walls First Society"], goal: "Keep the refugees out", win: "The border is sealed", lose: "The society splits over its own leader" },
  reform: { n: ["The Charter Reform", "The Clean Hands Movement", "The Open Archive"], goal: "Open the council's records", win: "The council publishes its records", lose: "The reformers are quietly reassigned to border posts" },
  academy: { n: ["The Children's Petition", "The Twelve-Year League"], goal: "Raise the Academy age", win: "No child graduates before twelve", lose: "The petition is filed and forgotten" },
  civil: { n: ["The Civil Council", "The Lamplighters' Union"], goal: "Give civilians a vote", win: "A civilian council is seated beside the shinobi one", lose: "The union's leaders are arrested for sedition" },
};

export function movementStart(c, kind, vid, cause) {
  const W = c.world || (c.world = {});
  if (!W.movements) W.movements = [];
  if (!vid || !villageExists(c, vid)) return null;
  if (W.movements.some((m) => !m.done && m.kind === kind && m.vid === vid)) return W.movements.find((m) => !m.done && m.kind === kind && m.vid === vid);
  if (W.movements.filter((m) => !m.done).length >= 6) return null;
  const K = MOVEMENT_KINDS[kind]; if (!K) return null;
  const m = { id: (W.mvNo = (W.mvNo || 0) + 1), kind, vid, n: pick(K.n), goal: K.goal, str: rr(18, 35), founded: c.year, leader: freshName(c, null), done: null, outcome: null, you: 0 };
  m.root = chron(c, { cat: "villages", cause: cause || null, txt: m.n + " is founded in " + vName2(vid) + ". It wants one thing: " + K.goal.toLowerCase() + "." });
  W.movements.push(m);
  return m;
}

export function movementTick(c, L) {
  const W = c.world || {}; if (!W.lands) return;
  if (!W.movements) W.movements = [];
  /* conditions make movements */
  VILLAGES.filter((v) => villageExists(c, v.id)).forEach((v) => {
    if (atWarWith(c, v.id).length && roll(8)) movementStart(c, "antiwar", v.id);
    const hosting = (W.refugees || []).filter((r) => r.to === v.id && !r.settled).length;
    if (hosting && roll(6)) movementStart(c, roll(50) ? "open" : "closed", v.id);
    const Ld = W.lands[v.id];
    if (Ld && Ld.prosper < 35 && roll(5)) movementStart(c, "civil", v.id);
    if (roll(1)) movementStart(c, "academy", v.id);
  });
  W.movements.forEach((m) => {
    if (m.done) return;
    const K = MOVEMENT_KINDS[m.kind];
    let d = rr(-4, 6);
    if (m.kind === "antiwar") d += atWarWith(c, m.vid).length ? 3 : -6;
    if (m.kind === "open" || m.kind === "closed") d += (W.refugees || []).some((r) => r.to === m.vid && !r.settled) ? 2 : -4;
    if (m.kind === "civil") d += ((W.lands[m.vid] || {}).prosper || 50) < 40 ? 3 : -2;
    m.str = Math.max(0, Math.min(100, m.str + d));
    if (m.str >= 100) {
      m.done = c.year; m.outcome = "won";
      chron(c, { cat: "villages", cause: m.root, big: true, line: m.you > 0 ? c.name : null, txt: m.n + " wins in " + vName2(m.vid) + ": " + K.win.toLowerCase() + "." });
      kageDecide(c, m.vid, "compromised", "gave " + m.n + " what it wanted: " + K.win.toLowerCase());
      newsItem(c, m.n + " has won. " + K.win + " in " + vName2(m.vid) + ".", "THE VILLAGES", true);
      if (m.kind === "antiwar") (W.wars || []).forEach((w) => { if (w.years > 0 && (w.a === m.vid || w.b === m.vid) && !(c.war && [w.a, w.b].includes(c.village))) w.years = 1; });
      if (m.kind === "open") (W.refugees || []).forEach((r) => { if (r.to === m.vid && !r.settled) r.settled = c.year; });
      if (m.kind === "civil" || m.kind === "reform") { if (W.stability) W.stability[m.vid] = cl((W.stability[m.vid] || 50) + 6); if (W.lands[m.vid]) W.lands[m.vid].prosper = cl(W.lands[m.vid].prosper + 4); }
      if (m.vid === c.village) momentOf(c, "THE MOVEMENT WINS", m.n + ": " + K.win.toLowerCase() + ".", "good");
    } else if (m.str <= 0) {
      m.done = c.year; m.outcome = "lost";
      chron(c, { cat: "villages", cause: m.root, line: m.you < 0 ? c.name : null, txt: m.n + " is finished in " + vName2(m.vid) + ": " + K.lose.toLowerCase() + "." });
      kageDecide(c, m.vid, "rejected", "refused " + m.n);
    }
  });
  if (W.movements.length > 40) W.movements = W.movements.filter((m) => !m.done || c.year - m.done < 40).slice(-40);
}

export function movementBack(c, L, id, dir) {
  const W = c.world || {}; const m = (W.movements || []).find((x) => x.id === id && !x.done); if (!m) return;
  const loud = c.rank >= 6 ? 30 : c.rank >= 4 ? 18 : 10;
  m.str = Math.max(0, Math.min(100, m.str + dir * loud)); m.you += dir;
  remember(c, m.leader, dir > 0 ? "You spoke for our cause when it was not safe to" : "You spoke against our cause", dir > 0 ? 4 : -4);
  const home = m.vid === c.village;
  const brave = ["reform", "civil", "antiwar"].includes(m.kind) && home;
  if (dir > 0) { c.standing = cl(c.standing + (brave ? -3 : 2)); c.stats.cha = cl(c.stats.cha + 1); P(L, "You spoke for " + m.n + " in public. " + (brave ? "The tower noted your name." : "People listened."), "g"); }
  else { c.standing = cl(c.standing + (brave ? 3 : -1)); P(L, "You spoke against " + m.n + ". " + (brave ? "The tower was grateful. The crowd was not." : "Some people will not forget it."), "n"); }
  chron(c, { cat: "villages", cause: m.root, line: c.name, txt: c.name + " speaks " + (dir > 0 ? "for" : "against") + " " + m.n + " in " + vName2(m.vid) + "." });
}


/* ---- organisations: doctrine, splits, mergers, collapse, founders ---- */
export const ORG_DOCTRINES = {
  samurai: "Neutrality is a weapon if you hold it long enough", guild: "Trade outlasts every war", stations: "A head is a head", medics: "Whoever is bleeding",
  monks: "Sanctuary for anybody who asks", mercs: "Stay bought", syndicate: "Everybody pays somebody", seals: "The craft survives the clan", network: "Everything is for sale, once",
  root: "The village, whatever it costs the village",
};

export const DOCTRINE_POOL = ["Nobody gets left in the field", "The founder was right about everything", "Profit, then principle", "Vengeance for the burned village", "Answer to no village", "Take back what was taken"];

export const SPLIT_WORDS = ["Reformed", "Free", "Old", "True", "Black", "Second"];

export function orgLifeTick(c, L) {
  const live = (c.orgs || []).filter((o) => !o.gone);
  live.forEach((o) => {
    if (!o.doctrine) o.doctrine = ORG_DOCTRINES[o.id] || pick(DOCTRINE_POOL);
    if (!o.founder) o.founder = o.leaderId && NAMED[o.leaderId] ? NAMED[o.leaderId].name : freshName(c, null);
    const age = c.year - (o.founded || c.year);
    [50, 100, 150].forEach((k) => {
      if (age === k) chron(c, { cat: "villages", txt: o.n + " marks " + k + " years. Its founder, " + o.founder + ", " + pick(["is still quoted at every initiation", "is painted on the wall of the main hall, badly", "would not recognise it, its members admit", "wrote the rule it still breaks most often"]) + "." });
    });
    /* collapse */
    if ((o.str <= 8 || o.members < 20) && o.id !== "samurai") {
      o.gone = c.year;
      chron(c, { cat: "villages", big: true, txt: o.n + " collapses after " + age + " years. " + pick(["The last members sold the hall.", "Nobody came to the final meeting.", "Its debts outlived it."]) });
      if (c.org && c.org.id === o.id) { c.org = null; if (L) P(L, o.n + " has collapsed. You are a member of nothing.", "b"); }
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
      const root = chron(c, { cat: "villages", big: true, txt: o.n + " splits. " + nw.leader + " walks out with four in ten of its members and founds " + n + ", under a new doctrine: \"" + nw.doctrine + ".\"" });
      chainStart(c, "schism", { org: o.n, split: n }, root);
      if (c.org && c.org.id === o.id && L) P(L, o.n + " has split. Four in ten of the people you worked beside have walked out to join " + n + ".", "b");
    }
  }
  /* mergers */
  const weak = live.filter((o) => !o.gone && o.str < 35 && o.leader !== c.name);
  if (weak.length >= 2 && roll(6)) {
    const a = pick(weak), b = pick(weak.filter((x) => x !== a && x.kind === a.kind)) || null;
    if (b) {
      const win = a.members >= b.members ? a : b, lose = win === a ? b : a;
      lose.gone = c.year; win.members = Math.min(900, win.members + lose.members); win.str = cl(win.str + 8);
      chron(c, { cat: "villages", big: true, txt: win.n + " absorbs " + lose.n + ". The merger was signed in a teahouse and nobody from " + lose.n + " kept their title." });
      if (c.org && c.org.id === lose.id) { c.org = { ...c.org, id: win.id }; if (L) P(L, lose.n + " has merged into " + win.n + ". You work for them now.", "n"); }
    }
  }
}


/* ---- the Iron Scales, as a constitution that can crack ---- */
export const IRON_CRISES = [
  { k: "defy", n: (v) => "The " + vName2(v).replace(/^The /, "") + " Defiance", t: (v) => vName2(v) + " announces that it no longer recognises rulings of the Iron Scales it did not agree to." },
  { k: "charter", n: (v) => "The Charter Question", t: (v) => vName2(v) + " demands the Charter of Tetsu be rewritten before it will send another case." },
  { k: "army", n: () => "The Question of the Army", t: () => "The samurai of Iron split over whether the Scales should have an army of their own to enforce its rulings." },
  { k: "chair", n: () => "The Two Chairs", t: () => "A second claimant appears at Tetsu, saying the sixth chair was filled improperly and belongs to them." },
];

export function ironCrisisTick(c, L) {
  const I = c.iron; if (!I || typeof ironNations !== "function" || ironNations(c).length < 3) return;
  if (!I.memory) I.memory = [];
  if (I.crisis) return;
  if (!roll((I.legit || 50) < 35 ? 9 : 3)) return;
  const K = pick(IRON_CRISES);
  const v = pick(ironNations(c));
  const prev = I.memory.filter((m) => m.k === K.k).slice(-1)[0];
  I.crisis = { k: K.k, vid: v, n: K.n(v) + " of " + c.year, y: c.year, prev: prev ? prev.n : null };
  I.crisis.root = chron(c, { cat: "courts", big: true, txt: "A CONSTITUTIONAL CRISIS AT TETSU. " + K.t(v) + (prev ? " The court remembers " + prev.n + ", and how it ended." : "") });
  if (K.k === "defy" || K.k === "charter") kageDecide(c, v, "rejected", K.k === "defy" ? "refused to recognise the Iron Scales" : "demanded the Charter of Tetsu be rewritten");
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
  const word = how === "firm" ? "the court stood firm" : how === "bend" ? "the court gave ground" : "a convention of all five nations was called";
  I.memory.push({ k: k.k, n: k.n, y: k.y, how, held, by: auto ? "Tetsu" : c.name });
  if (I.memory.length > 20) I.memory.shift();
  chron(c, { cat: "courts", cause: k.root, big: true, line: auto ? null : c.name, txt: k.n + " ends: " + word + ", and " + (held ? "it held" : "it did not hold") + "." + (prev ? " Everybody at Tetsu remembered " + prev.n + "." : "") });
  if (!auto && L) P(L, held ? "It held. " + k.n + " will be cited by whoever sits in your chair next, and they will be grateful." : "It did not hold. " + k.n + " is going into the record as a lesson, and you are the example in it.", held ? "e" : "b");
  if (!auto) momentOf(c, k.n.toUpperCase(), held ? "The Scales hold." : "The Scales bend.", held ? "gold" : "blood");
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
    if (L) P(L, "Bread in " + vName2(c.village) + " costs what a mission used to pay. Smugglers need someone the border guards are afraid of. You took the work, and your page in the Bingo Book got a new line.", "n");
  }
  /* your student and somebody's empty seat */
  (c.crises || []).forEach((k) => {
    if (k.done || k.student) return;
    const st = (c.formerStudents || []).concat(c.lineStudents || []).find((s) => !s.dead && !s.rogue && roll(35));
    if (!st) return;
    k.student = st.name;
    st.path = (st.path || []).concat([{ y: c.year, t: "was put forward for the seat of " + vName2(k.vid) }]);
    chron(c, { cat: "villages", cause: k.root, line: st.teacher || c.name, txt: st.name + ", a student of " + (st.teacher || c.name) + ", is put forward as a compromise candidate for the seat of " + vName2(k.vid) + "." });
    if (L) P(L, st.name + ", whom " + (st.teacher && st.teacher !== c.name ? "your " + (relOf(c, st.teacher) || "family") + " taught" : "you taught") + ", has been put forward for the seat of " + vName2(k.vid) + ". Everyone wants to know whose side you are on.", "e");
  });
  /* the court and the people on the roads */
  const I = c.iron;
  if (I && I.seated && (W.refugees || []).some((r) => !r.settled) && roll(14) && once("ironref", 6) && typeof buildIronCase === "function") {
    try { const k = buildIronCase(c, { kind: "refugee" }); if (k) { I.docket.push(k); if (L) P(L, "The camps have reached the court. A case about the people on the roads is on your docket.", "n"); } } catch (e) { /* the docket can wait a year */ }
  }
  /* Akatsuki inside the mercenaries */
  const mercs = (c.orgs || []).find((o) => o.id === "mercs" && !o.gone);
  if (c.era === "naruto" && mercs && !mercs.infiltrated && roll(6)) {
    mercs.infiltrated = c.year;
    chron(c, { cat: "outlaws", txt: "Akatsuki agents are inside " + mercs.n + ". Nobody outside the organisation knows yet." });
    rumour(c, "Somebody inside " + mercs.n + " is taking orders from a man in a cloak with red clouds.", "classified");
    if (c.org && c.org.id === "mercs" && !c.dilemma) { c.dilemma = "infiltration"; c.dilemmaCtx = {}; }
  }
  /* the family name in the Bingo Book */
  const fam = familyOf(c);
  if (!c.rogue && fam.some((f) => f.tag === "criminal" || f.tag === "akatsuki") && roll(7) && once("fambook", 5)) {
    const f = fam.find((x) => x.tag === "criminal" || x.tag === "akatsuki");
    c.standing = cl(c.standing - 2);
    if (L) P(L, "Hunter-nin stopped you at the gate with the Bingo Book open at your " + f.rel + "'s page. Under \"known relatives\", somebody has added your name in pencil.", "b");
  }
  /* a body that cannot do the old work */
  if ((c.injuries || []).length >= 2 && c.age >= 25 && !c.career && !c.dilemma && roll(30) && once("injcareer", 30)) { c.dilemma = "injurycareer"; c.dilemmaCtx = {}; }
}


/* ---- cold cases ---- */
export const REOPEN_LINES = ["A deathbed letter arrives at the tower, addressed to nobody in particular.", "Builders digging a foundation found what should not have been under it.", "Somebody who was a child at the time has come forward.", "A ledger turned up in an estate sale.", "A retired ANBU operative has started talking."];

export const POI_FOR = (o) => /council/.test(o) ? "A councillor who voted against the inquiry" : /Akatsuki/.test(o) ? "A cloaked stranger seen at the gate" : /archivist/.test(o) ? "The archivist on duty" : /merchant/.test(o) ? "A merchant from the east road" : /clan/.test(o) ? "The head of a minor branch family" : /missing|rogue/.test(o) ? "A chunin who never came back from leave" : /twin/.test(o) ? "A woman nobody can place" : "Somebody who was there that night";

export function caseBoard(cs) {
  if (!cs.poi) cs.poi = cs.options.map((o) => ({ o, n: POI_FOR(o) }));
  if (!cs.ev) cs.ev = (cs.clues || []).map((t, i) => ({ t, s: "✗", o: cs.ruled[i] || null }));
  return cs;
}

export function coldTick(c, L) {
  (c.cases || []).forEach((cs) => {
    caseBoard(cs);
    if (!cs.done && !cs.cold && c.year - (cs.reopened || cs.year) >= 6) {
      cs.cold = c.year;
      if (L) P(L, cap(cs.t.toLowerCase()) + " has gone cold. The file is in a box now, and the box is in a basement.", "n");
    }
    const closedWrong = cs.done && (cs.how === "bury" || cs.guess !== cs.truth) && !cs.reopened;
    const since = cs.cold || (closedWrong ? cs.done : null);
    if (!since || c.year - since < 15 || !roll(4)) return;
    caseBoard(cs);
    cs.reopened = c.year; cs.cold = null; cs.done = null; cs.how = null; cs.guess = null;
    const ri = R(REOPEN_LINES.length);
    const line = REOPEN_LINES[ri];
    cs.ev.push({ t: line, s: "?", o: null, src: REOPEN_SRC[ri] });
    const wrong = cs.options.filter((o) => o !== cs.truth && !cs.ruled.includes(o));
    if (wrong.length) { const w = pick(wrong); cs.ruled.push(w); cs.ev.push({ t: "The new evidence rules out " + w + ".", s: "✗", o: w, src: REOPEN_SRC[ri] }); }
    const who = cs.by && cs.by !== c.name ? "your " + (relOf(c, cs.by) || "family") : null;
    chron(c, { cat: "courts", line: c.name, txt: cs.t + " in " + vName2(cs.where) + ", from " + cs.year + ", is reopened. " + line });
    if (L) P(L, "A case from " + cs.year + " is open again: " + cs.t.toLowerCase() + ". " + line + (who ? " It was " + who + "'s case." : ""), "e");
    rumour(c, "The file on " + cs.t.toLowerCase() + " has come up out of the basement.", "suspected");
  });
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
  [landHistTick, chainTick, vendettaTick, agendaTick, studentRivalTick, secretsTick, disasterTick, movementTick, orgLifeTick, ironCrisisTick, collisionTick, coldTick, rumourTick, anniversaryTick].forEach((fn) => safeTick(fn, c, L));
}


/* ---- the file on somebody, all of it ---- */
export function dossierV11(c, id, out) {
  const n = NAMED[id]; if (!n) return;
  const a = (c.agendas || {})[id];
  if (a) {
    const A = AGENDAS.find((x) => x.k === a.k);
    out.agenda = a.done ? { s: "confirmed", t: A.n + (a.ok ? ", and it worked." : ", and it came out.") } : a.known >= 2 ? { s: "confirmed", t: A.n + "." } : a.known ? { s: "suspected", t: "Somebody says they " + A.tell + "." } : { s: "classified", t: "Nothing anybody has written down." };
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
      if (k.age >= (k.span || 80) && roll(35)) { k.dead = true; note(k.name + " dies at " + k.age + "."); return; }
      if (k.age === 12) note(k.name + " graduates from the Academy in " + vn + ".");
      if (!k.wChunin && k.age >= 15 && k.age <= 19 && roll(30)) { k.wChunin = 1; note(k.name + " makes chunin."); }
      if (k.wChunin && !k.wJonin && k.age >= 20 && k.age <= 32 && roll(14)) { k.wJonin = 1; note(k.name + " is made jonin of " + vn + "."); }
      if (!k.wWed && k.age >= 24 && roll(7)) { k.wWed = 1; note(k.name + " marries."); }
      if (k.wJonin && !k.wSeat && k.age >= 34 && roll(3)) { k.wSeat = 1; note(k.name + " is put forward for the seat of " + vn + "."); }
    });
    const nowEra = eraAtYear(c.year);
    if (nowEra !== c.era) { const to = ERAS.find((e) => e.id === nowEra); c.era = nowEra; if (to) c.roster = (to.roster || []).filter((id) => !(c.dead || []).includes(id)); }
    [advanceLines, (cc, LL) => HISTORIC.filter((h) => h.y === cc.year).forEach((h) => newsItem(cc, h.t, h.c, h.big)), worldTick, greatWarTick].forEach((fn) => safeTick(fn, c, L));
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
  const personal = entries.filter((x) => lineN.includes(x.line) || reach[x.id] || near.some((n) => n && x.txt.includes(n)) || myCases.concat(myTreaties).some((n) => n && x.txt.includes(n)) || (c0.vendettas || []).some((v) => x.txt.includes(v.fam.replace(/^the /, ""))));
  const legacy = legacyStats(c0, c0.name, c);
  const seats = VILLAGES.filter((v) => villageExists(c, v.id)).map((v) => { const ln = c.line && c.line[v.id]; return { vid: v.id, name: ln && ln.current ? ln.current.name : null }; });
  return { entries, seats, year: c.year, personal, legacy, years };
}
