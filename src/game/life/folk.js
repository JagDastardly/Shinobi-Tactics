/* The people of your street */
import { lift, studentAge } from "../core/grown.js";
import { ask } from "../systems/registry.js";
import "../adventure/patrol.js"; /* load order: keep this line first */
import { gradAge } from "../systems/gradlaw.js";
import { freshName, newsItem } from "../data/shinobi.js";
import { chron, echo } from "../world/chronicle.js";
import { myClanWord, preVillage } from "../war/warroom.js";
import { addTitle } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { atWarWith } from "../world/lands.js";
import { P, cl, pick, power, roll, rr } from "../core/helpers.js";
import { ASK, MEET, PLACES, SAY } from "../data/street.js";
import { isWoman } from "../data/looks.js";
import { tableOf } from "../systems/evenings.js";
import { patrolOdds } from "../adventure/patrol.js";
import { firstName } from "../core/text.js";

/* ============================ THE VILLAGE ============================ */
/* Getting stronger used to mean the village went quiet around you: more ranks, more
   missions, and nobody in the street to talk to. Now there are people. The same nine of
   them, every year: they get older, they ask you for things, they remember what you did,
   and the way they talk to you changes as you go from a face at the Academy to a name
   the whole country knows. */
export const FOLK_ROLES = {
  cook: { s: "Noodle cook", n: "runs the noodle stall by the gate", pre: "keeps the cookfire for the war band", perk: 60, pd: "{He} cooks for you whenever you come by: +6 health every year." },
  teacher: { s: "Academy teacher", n: "teaches at the Academy", pre: "teaches the clan children their first seals", perk: 60, pd: "If you have children or students, {he} looks after them, and they grow faster." },
  smith: { s: "Weaponsmith", n: "forges blades in the market quarter", pre: "keeps the clan forge", perk: 60, pd: "{He} makes a blade for your hand, once. Your taijutsu gets clearly better, and your speed a little." },
  veteran: { s: "Old soldier", n: "fought in the last war and sits outside the Kage's office most days", pre: "is the oldest fighter still alive in the clan", perk: 50, pd: "{He} teaches you to read a battlefield. You learn more about the enemy in Field Command." },
  medic: { s: "Medic", n: "works the wards at the hospital", pre: "is the clan's healer", perk: 60, pd: "{He} takes care of you between missions: +8 health every year." },
  merchant: { s: "Merchant", n: "trades at the market", pre: "trades with the river towns for the clan", perk: 60, pd: "{He} gives you a part of what the stall earns, every year." },
  guard: { s: "Gate guard", n: "stands the main gate", pre: "keeps the watch on the compound wall", perk: 50, pd: "{He} speaks for you at the Kage's office: +2 standing every year." },
  elder: { s: "Old neighbor", n: "feeds every stray cat in the village and knows everybody's business", pre: "keeps the shrine and knows everybody's business", perk: 50, pd: "{He} hears everything and tells you about it: +1 Intellect every year." },
  apprentice: { s: "Your apprentice", n: "an Academy kid who has decided you are their hero", pre: "a clan child who follows you to the training yard", perk: 50, pd: "{He} stands with you in a war once {he} has a headband, as a lieutenant in Field Command." },
};

/* what somebody is called. A child of twelve has no apprentice, but there may be a smaller one who follows them */
export const folkCalled = (c, f) => (f.role === "apprentice" && c.age < 16 ? "Child who follows you" : FOLK_ROLES[f.role].s) + (f.role === "apprentice" && f.rank ? ", " + ["", "Genin", "Chunin", "Jonin"][f.rank] : "");
export const FOLK_ORDER = ["cook", "teacher", "smith", "veteran", "medic", "merchant", "guard", "elder", "apprentice"];

export const FAME_WORD = ["a face from the Academy", "a shinobi people know", "somebody people stop to look at", "a living legend"];

/* how the street sees you */
export function fameTier(c) {
  const pw = power(c);
  if (c.rank >= 6 || pw >= 88 || (c.titles || []).length >= 14 || c.standing >= 95) return 3;
  if (c.rank >= 4 || pw >= 66 || c.standing >= 70) return 2;
  if (c.rank >= 2) return 1;
  return 0;
}

export const FOLK_SAY = SAY, FOLK_REQ = ASK;
/* the words of data/street.js for one person */
export const isHer = (f) => (f.g || (isWoman(f.name) ? "f" : "m")) === "f";
export const folkText = (c, f, t) => { const h = isHer(f), w = { he: h ? "she" : "he", him: h ? "her" : "him", his: h ? "her" : "his", himself: h ? "herself" : "himself" }; return String(t || "").replace(/\{(he|him|his|himself)\}/g, (_, k) => w[k]).replace(/\{(He|Him|His)\}/g, (_, k) => { const x = w[k.toLowerCase()]; return x.charAt(0).toUpperCase() + x.slice(1); }); };

export const folkReq = (f) => (f && f.req ? (FOLK_REQ[f.role] || []).find((r) => r.id === f.req) : null);

export const folkPerk = (c, role) => !!(c && c.folk && !c.rogue && (c.folk.list || []).some((f) => f.role === role && f.alive !== false && f.bond >= FOLK_ROLES[role].perk));

export function folkBond(c, role, n) { const f = c && c.folk && (c.folk.list || []).find((x) => x.role === role); if (f) f.bond = cl(f.bond + n); }

export const folkVillageName = (c) => (c.founded ? c.founded.name : preVillage(c) ? "the " + myClanWord(c) + " compound" : vName2(c.village));

export const folkHome = (c) => (c.founded ? "founded:" + c.founded.name : preVillage(c) ? "clan:" + myClanWord(c) : c.village);

export function folkInit(c) {
  const surname = preVillage(c) && c.clan && c.clan !== "Civilian-born" ? c.clan : null;
  /* nobody in your street has the first name of somebody you know already */
  const used = new Set([c.name].concat(Object.keys((c.web || {}).p || {}), ((c.peers || {}).p || []).map((p) => p.name), (c.kids || []).map((k) => k.name), [(c.parents || {}).m, (c.parents || {}).f, c.spouse, c.sibling, c.sensei, c.rival].concat(c.team || [], c.sibs || []).filter(Boolean).map((p) => p.name)).filter(Boolean).map(firstName)), named = (clan) => { let n = ""; for (let i = 0; i < 24; i++) { n = freshName(c, clan); if (!used.has(firstName(n))) break; } used.add(firstName(n)); return n; };
  c.folk = {
    home: folkHome(c), since: c.year, fest: null, tier: fameTier(c),
    list: FOLK_ORDER.map((r, i) => ({
      id: r + i, role: r, name: named(["veteran", "teacher", "medic", "apprentice"].includes(r) ? surname : null),
      age: r === "apprentice" ? Math.max(0, Math.min(rr(7, 9), (c.age || 0) - rr(3, 4))) : r === "veteran" || r === "elder" ? rr(62, 76) : rr(24, 50),
      bond: r === "apprentice" ? rr(18, 26) : rr(4, 14), alive: true, seen: null, req: null, rank: 0, mentor: 0, perked: false,
    })),
  };
  return c.folk;
}

/* make sure the list belongs to where you live now */
export function folkEnsure(c, L) {
  if (c.rogue) return c.folk || null;
  if (!c.folk) return folkInit(c);
  if (c.folk.home !== folkHome(c)) {
    if (L) P(L, "You left the people you knew behind. It will take a while to get to know anybody in the new place.", "n");
    return folkInit(c);
  }
  return c.folk;
}

export function folkReqFor(c, f) {
  const tier = fameTier(c);
  const opts = (FOLK_REQ[f.role] || []).filter((r) => r.min <= tier && (!r.need || r.need(c, f)));
  if (!opts.length) return null;
  /* the most famous thing they could ask, more often than not */
  const top = opts.filter((r) => r.min === Math.max(...opts.map((x) => x.min)));
  return (roll(55) ? pick(top) : pick(opts)).id;
}

export function folkVisit(c, L, id) {
  const F = folkEnsure(c, L); if (!F) return;
  const f = F.list.find((x) => x.id === id); if (!f || f.seen === c.year) return;
  f.seen = c.year;
  const tier = fameTier(c);
  if (c.rogue) {
    if (!roll(patrolOdds(c, "spd", 45))) { c.infamy = cl(c.infamy + 2); P(L, "Somebody in the street where " + f.name + " lives recognized you. You got away before the guard came, but you did not see " + f.name + ".", "b"); return; }
    f.bond = cl(f.bond + rr(2, 5));
    P(L, "You visited " + f.name + " after dark for a few minutes. Nobody asked where you had been.", "n");
    return;
  }
  const add = rr(3, 7) + tier;
  f.bond = cl(f.bond + add);
  const line = FOLK_SAY[f.role][Math.min(tier, FOLK_SAY[f.role].length - 1)];
  F.said = { id: f.id, y: c.year, t: folkText(c, f, line) }; P(L, "You stopped by at " + f.name + "'s. " + F.said.t, "n");
  if (f.role === "cook" && roll(30)) c.health = cl(c.health + 3);
  if (!f.req && roll(35)) { f.req = folkReqFor(c, f); f.reqY = c.year; }
  folkPerkCheck(c, L, f);
}

export function folkPerkCheck(c, L, f) {
  const R2 = FOLK_ROLES[f.role];
  if (f.perked || f.bond < R2.perk) return;
  f.perked = true;
  P(L, f.name + " would do a lot for you now. " + folkText(c, f, R2.pd), "e");
  if (f.role === "smith") { c.stats.tai = cl(c.stats.tai + 4); c.stats.spd = cl(c.stats.spd + 2); }
}

/* the result of helping, once you know whether it went well */
export function folkDone(c, L, id, ok) {
  const F = c.folk; if (!F) return;
  const f = F.list.find((x) => x.id === id); const r = folkReq(f); if (!r) return;
  const V = folkVillageName(c);
  f.req = null;
  f.bond = cl(f.bond + (ok ? r.bond : Math.round(r.bond / 2)));
  if (ok) {
    if (r.stand) c.standing = cl(c.standing + r.stand);
    if (r.hp) c.health = cl(c.health + r.hp);
    if (r.ryo) c.ryo += rr(r.ryo[0], r.ryo[1]);
    Object.entries(r.gain || {}).forEach(([k, v]) => { c.stats[k] = cl(c.stats[k] + v); });
    if (r.mentor) f.mentor = (f.mentor || 0) + r.mentor;
    if (r.mentor && f.role === "apprentice" && !f.root) f.root = chron(c, { cat: "villages", line: c.name, txt: c.name + " started teaching " + f.name + ", " + (preVillage(c) ? "a clan child" : "an Academy kid") + " in " + V + "." });
    if (r.news) newsItem(c, r.news.replace("{V}", V).replace("{name}", c.name), "THE VILLAGES", r.min >= 3);
    F.helped = (F.helped || 0) + 1;
    if (F.helped === 10) { addTitle(c, "Everybody's Shinobi"); newsItem(c, "When something goes wrong, people in " + V + " ask for " + c.name + " first.", "THE VILLAGES"); }
  }
  F.said = { id: f.id, y: c.year, t: folkText(c, f, ok ? r.ok : r.no || r.ok) }; P(L, "You helped " + f.name + ". " + F.said.t, ok ? "g" : "n");
  folkPerkCheck(c, L, f);
}

/* a year in the street */
export function folkTick(c, L) {
  if (c.rogue || c.alive === false || c.age < 6) return;
  const F = folkEnsure(c, null); if (!F) return;
  const V = folkVillageName(c);
  const tier = fameTier(c);
  F.list.forEach((f) => {
    if (f.alive === false) return;
    f.age += 1;
    if (f.role === "apprentice") {
      /* whoever follows you around is smaller than you are. Before 23 a child of six could be followed by one of nine */
      if (f.rank === 0 && c.age < 14 && f.age > c.age - 2) f.age = Math.max(1, c.age - rr(3, 4));
      const was = f.rank;
      if (f.rank === 0 && f.age >= gradAge(c)) f.rank = 1;
      else if (f.rank === 1 && f.age >= Math.max(13, gradAge(c) + 2) && roll(28 + (f.mentor || 0) * 8)) f.rank = 2;
      else if (f.rank === 2 && f.age >= 19 && roll(14 + (f.mentor || 0) * 4)) f.rank = 3;
      if (f.rank > was) {
        const word = ["", preVillage(c) ? "fought in their first battle" : "graduated from the Academy", "made Chunin", "made Jonin"][f.rank];
        P(L, f.name + (c.age < 16 ? ", a child from your street, " : ", the child who used to follow you around, ") + word + ". You were the first to hear about it.", "e");
        if (f.bond >= 40) newsItem(c, f.name + " " + word + " in " + V + " this year. " + c.name + " had taught " + (isHer(f) ? "her" : "him") + ".", "THE VILLAGES");
        if (f.root) chron(c, { cat: "villages", cause: f.root, txt: f.name + " " + word + " in " + V + ". " + c.name + " taught " + (isHer(f) ? "her" : "him") + "." });
        if (f.root && f.rank === 3) echo(c, "apprenticeCell", 6, { root: f.root, name: c.name, ap: f.name });
        if (f.rank >= 1 && f.bond >= FOLK_ROLES.apprentice.perk) P(L, f.name + " will fight on your side if there is a war.", "n");
      }
    }
    if (f.bond >= FOLK_ROLES[f.role].perk) {
      folkPerkCheck(c, L, f);
      if (f.role === "cook") c.health = cl(c.health + 6);
      if (f.role === "medic") c.health = cl(c.health + 8);
      if (f.role === "merchant") c.ryo += Math.round(rr(6000, 20000) * (1 + tier * 0.5));
      if (f.role === "guard") c.standing = cl(c.standing + 2);
      if (f.role === "elder") c.stats.int = cl(c.stats.int + 1);
      if (f.role === "teacher") { (c.kids || []).forEach((k) => { if (k.age >= 5) ask("teachKid", c, k, 2); }); (c.students || []).forEach((s) => { if (s.alive) lift(s, 2, studentAge(c, s), { by: power(c) }); }); }
    }
    /* nobody waits for years. After the second year they have found somebody else, and may ask for something new */
    if (f.req && f.reqY === undefined) f.reqY = c.year; if (f.req && c.year - f.reqY >= 2) { f.req = null; f.missed = c.year; f.bond = cl(f.bond - 2); }
    else if (!f.req && roll(40)) { f.req = folkReqFor(c, f); f.reqY = c.year; }
  });
  if (tier > (F.tier || 0)) {
    F.tier = tier;
    P(L, ["", "People in your street have begun to say hello to you first.", "People in " + V + " talk about you when you walk into a room.", "Everybody in " + V + " knows your name now."][tier], "n");
  }
  if (tier >= 3 && !F.fest) {
    F.fest = c.year;
    addTitle(c, "Pride of " + V);
    P(L, V + " has held a festival in your honor. You had to stand on a stage for an hour, and people you do not know shook your hand.", "e");
    const ftxt = V + " held a festival this year for " + c.name + ". Every stall on the main street was named after something that " + (c.gender === "f" ? "she" : "he") + " had done.";
    const root = chron(c, { cat: "villages", big: true, line: c.name, txt: ftxt });
    newsItem(c, ftxt, "THE VILLAGES", true);
    echo(c, "festival", 10, { root, name: c.name, V });
  }
}

/* ---------- walking through ---------- */
/* what happens on the way: once a year in each place, and it stays the same until it is answered. None of them comes twice before all have been there */
const TRUE = { war: (c) => !!c.war || atWarWith(c, c.village).length > 0, grown: (c) => c.age >= 14, cold: (c) => ["yuki", "iron", "kumo", "taki"].includes(c.village), power: (c, n) => power(c) >= +n };
const fits = (c, m) => !m.when || (() => { const [k, n] = m.when.split(" "); return TRUE[k](c, n); })();
export function meetAt(c, at) {
  const F = c.folk; if (!F || c.rogue || preVillage(c) || c.age < 6) return null; F.met = F.met || {}; const now = (F.now || {})[at]; if (now && now.y === c.year) return now.done ? null : MEET.find((m) => m.id === now.id) || null;
  const l = MEET.filter((m) => m.at === at && fits(c, m)), least = Math.min(...l.map((m) => F.met[m.id] || 0)), q = l.filter((m) => (F.met[m.id] || 0) === least); if (!q.length) return null; const m = q[(c.year * 7 + (c.birthYear || 0) + at.length) % q.length]; F.now = { ...(F.now || {}), [at]: { y: c.year, id: m.id } }; return m;
}
export const meetText = (c, t) => String(t).replace(/\{(cook|merchant|smith|guard|veteran|teacher|medic|elder|apprentice)\}/g, (_, r) => firstName((c.folk.list.find((f) => f.role === r) || {}).name || "somebody")).replace(/\{food\}/g, tableOf(c)[1]).replace(/\{V\}/g, folkVillageName(c));
export function meetAnswer(c, L, at, i) {
  const m = meetAt(c, at); if (!m || !m.a[i]) return false; const a = m.a[i], F = c.folk; F.met = { ...(F.met || {}), [m.id]: (F.met || {})[m.id] ? F.met[m.id] + 1 : 1 }; F.now[at] = { y: c.year, id: m.id, done: 1, t: meetText(c, a.t), r: meetText(c, a.r) };
  a.fx.forEach(([k, x, n]) => { if (k === "bond") folkBond(c, x, +n); else if (k === "like") c.standing = cl((c.standing || 0) + +x); else if (k === "hp") c.health = cl((c.health || 0) + +x, 5); else if (k === "money") c.ryo = Math.max(0, (c.ryo || 0) + +x * 1000); else if (c.stats[k] !== undefined) c.stats[k] = cl(c.stats[k] + +x); }); P(L, meetText(c, a.r), "n"); F.list.forEach((f) => { if (f.alive !== false) folkPerkCheck(c, L, f); }); return true;
}
export const PLACE_IDS = Object.keys(PLACES);
