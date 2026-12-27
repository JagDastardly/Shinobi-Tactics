/* Strikes */
import "../life/folk.js"; /* load order: keep this line first */
import { lvlOf } from "../world/calendar.js";
import { ENEMIES, NAMED, NAMED_ERA, eraIndex, eraOf, freshName, newsItem } from "../data/shinobi.js";
import { isDead, isHeld, namedVillage } from "../world/named.js";
import { addTitle, cap, livingAge, namedTitle, villageExists } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2 } from "../world/incidents.js";
import { liveClans } from "../world/village.js";
import { P, cl, money, pick, power, roll, rr } from "../core/helpers.js";
import { AKATSUKI_ERAS, isKageId } from "../powers/arts.js";
import { isPlayerNamed } from "../world/court.js";


/* ============================ STRIKES ============================ */
/* A missing-nin could already march on a village or hit it once. Now a missing-nin or an
   Akatsuki member can also go after one named shinobi, that shinobi together with the
   people who stand with them, or a whole fighting group. Each one is a run of real
   fights, one action a fight, and the Bingo Book hears about every one of them. */
export const STRIKE_NOT = ["madaraRe", "kaguya", "isshiki", "momoshiki", "urashiki"];

export const AK_PAIR = { itachi: "kisame", kisame: "itachi", deidara: "sasori", sasori: "deidara", hidan: "kakuzu", kakuzu: "hidan", pain: "konan", konan: "pain", obito: "zetsu", zetsu: "obito" };

/* who is standing next to whom when you come for them */
export const STRIKE_TEAMS = {
  kakashi: ["naruto", "sasuke", "sakura"], minato: ["kakashiYoung", "obitoYoung", "rin"], guy: ["lee", "neji", "tenten"], kurenai: ["hinata"],
  naruto: ["sasuke", "sakura"], sasuke: ["naruto", "sakura"], sakura: ["naruto", "sasuke"], hinata: ["neji", "hanabi"], neji: ["lee", "tenten"],
  orochimaru: ["kabuto", "kimimaro", "tayuya"], kabuto: ["orochimaru"], tsunade: ["shizune"], hiruzen: ["danzo"],
  hashirama: ["tobirama", "toka"], tobirama: ["hashirama", "toka"], madara: ["izuna"], izuna: ["madara"], tajima: ["izuna"], butsuma: ["kawarama"],
  gaara: ["temari"], temari: ["gaara"], rasa: ["temari"], ay: ["killerb", "darui", "mabui"], killerb: ["ay", "samui"], darui: ["samui", "karui"], samui: ["karui"],
  mei: ["chojuro"], onoki: ["kurotsuchi"], kurotsuchi: ["onoki"], zabuza: ["haku"], haku: ["zabuza"],
  narutoAdult: ["sasukeAdult", "hinata"], sasukeAdult: ["sarada"], boruto: ["sarada", "mitsuki"], sarada: ["boruto", "mitsuki"], mitsuki: ["boruto", "sarada"],
  jigen: ["delta", "koji", "code"], delta: ["koji"], koji: ["delta"],
};

/* the same person filed twice, young and grown (Kakashi and teenage Kakashi, the masked Obito and the boy
   at Kannabi Bridge): once the later file's era has arrived, the earlier one is the same person, not a second target */
export const STRIKE_SAME = {};

/* filled when it is first asked for: whoever loads this file before the people exist would find nothing */
const sameName = () => { if (!Object.keys(STRIKE_SAME).length) Object.keys(NAMED).forEach((id) => { (STRIKE_SAME[NAMED[id].name] = STRIKE_SAME[NAMED[id].name] || []).push(id); }); return STRIKE_SAME; };

export function strikeSuperseded(c, id) {
  const e = eraIndex(c); const mine = NAMED_ERA[id] === undefined ? -1 : NAMED_ERA[id];
  return (sameName()[NAMED[id].name] || []).some((x) => x !== id && !STRIKE_NOT.includes(x) && NAMED_ERA[x] !== undefined && NAMED_ERA[x] <= e && NAMED_ERA[x] > mine);
}

export function strikeAlive(c, id) {
  if (!NAMED[id] || STRIKE_NOT.includes(id) || isDead(c, id) || isPlayerNamed(c, id) || isHeld(c, id)) return false;
  if (strikeSuperseded(c, id)) return false;
  if (NAMED_ERA[id] !== undefined && NAMED_ERA[id] > eraIndex(c)) return false;
  if (c.akatsuki && c.akatsuki.partnerId === id) return false;
  const a = livingAge(c, id);
  if (a != null) return a >= 12 && a <= 105;
  return (c.roster || []).includes(id);
}

export const stageLvl = (s) => (NAMED[s.key] ? s.lvl || NAMED[s.key].lvl : ENEMIES[s.key] ? ENEMIES[s.key].lvl : 50);

export const stNamed = (c, id) => ({ key: id, id, lvl: lvlOf(c, id), n: NAMED[id].name, t: namedTitle(c, id) });

/* a stage with no name yet: it gets one when you actually set out, so the list does not reshuffle every time it is drawn */
export const stGen = (key, t) => ({ key, gen: true, n: null, t });

export function strongestLast(c, ids, max) {
  return ids.filter((x) => strikeAlive(c, x)).sort((a, b) => lvlOf(c, a) - lvlOf(c, b)).slice(-max).map((x) => stNamed(c, x));
}

/* every named shinobi you could go after, strongest first */
export function strikeTargets(c) {
  return Object.keys(NAMED).filter((id) => strikeAlive(c, id)).sort((a, b) => lvlOf(c, b) - lvlOf(c, a));
}

/* the people who would be with them: their partner, their team, or the guard their seat comes with */
export function strikeEscorts(c, id) {
  const ok = (x) => x !== id && strikeAlive(c, x);
  let ids = [];
  if (AK_PAIR[id] && ok(AK_PAIR[id])) ids.push(AK_PAIR[id]);
  (STRIKE_TEAMS[id] || []).forEach((x) => { if (ok(x) && !ids.includes(x)) ids.push(x); });
  const v = namedVillage(id);
  if (ids.length < 2 && v) {
    const more = (c.roster || []).filter((x) => ok(x) && !ids.includes(x) && namedVillage(x) === v && lvlOf(c, x) < lvlOf(c, id) && !isKageId(x));
    more.sort((a, b) => lvlOf(c, b) - lvlOf(c, a));
    ids = ids.concat(more);
  }
  const out = ids.slice(0, 2).sort((a, b) => lvlOf(c, a) - lvlOf(c, b)).map((x) => stNamed(c, x));
  const seat = isKageId(id) || (v && c.kages && c.kages[v] && c.kages[v].named === id);
  while (out.length < 2) out.unshift(stGen(seat ? "guard" : "jonin", seat ? "Kage's guard" : "Bodyguard of " + NAMED[id].name));
  return out;
}

export const STRIKE_GANGS = ["Kurogane Pass", "Red Ford", "Hollow Cedar", "Nine Bells", "Saltwind"];

/* fighting groups: organisations, teams, corps. never anybody who is not a fighter */
export function strikeGroups(c) {
  const out = [];
  const pre = !!eraOf(c).hideVillages;
  const add = (key, n, d, stages, pay) => { if (stages.length >= 2) out.push({ key, n, d, stages: stages.slice(-3), pay: pay || 0 }); };
  if (!c.akatsuki && AKATSUKI_ERAS.includes(c.era)) add("akatsuki", "The Akatsuki", "The cloaks with red clouds. Two of their members, then the strongest one left.", strongestLast(c, ["kisame", "itachi", "deidara", "sasori", "hidan", "kakuzu", "konan", "obito", "zetsu", "pain"], 3));
  add("kara", "Kara", "The organisation of this age: its Inners, then whoever is at the top.", strongestLast(c, ["delta", "koji", "code", "jigen"], 3));
  add("sannin", "The Legendary Sannin", "The three names that came out of the Rain alive.", strongestLast(c, ["jiraiya", "tsunade", "orochimaru"], 3));
  add("sound", "Orochimaru's people", "The ones he made and kept, and then the man himself.", strongestLast(c, ["tayuya", "guren", "kimimaro", "kabuto", "orochimaru"], 3));
  [["kakashi", "Team Kakashi"], ["minato", "Team Minato"], ["guy", "Team Guy"], ["boruto", "Team Seven of the new era"]].forEach(([lead, n]) => {
    if (!strikeAlive(c, lead)) return;
    const mem = strongestLast(c, STRIKE_TEAMS[lead] || [], 2);
    if (mem.length) add("team-" + lead, n, "The team, then " + NAMED[lead].name + ".", mem.concat([stNamed(c, lead)]));
  });
  if (!pre && villageExists(c, "kiri")) {
    const sw = strongestLast(c, ["zabuza", "chojuro", "kisame"], 2);
    const st = sw.length >= 2 ? sw : [stGen("swordsman", "Swordsman of the Mist")].concat(sw.length ? sw : [stGen("swordsman", "Swordsman of the Mist")]);
    add("swords", "The Seven Swordsmen of the Mist", "Whoever is carrying the blades this year.", st);
  }
  if (!pre && villageExists(c, "konoha") && strikeAlive(c, "danzo")) add("root", "Root", "The part of Konoha's ANBU that does not exist, and the man who runs it.", [stGen("hunter", "Root agent"), stGen("hunter", "Root agent"), stNamed(c, "danzo")]);
  if (c.rogue && !pre && villageExists(c, c.village)) add("hunters", "The " + vName2(c.village) + " hunter-nin", "The squad your old village keeps sending after you.", [stGen("hunter", "Hunter-nin of " + vName2(c.village)), stGen("hunter", "Hunter-nin of " + vName2(c.village)), stGen("hunter", "Hunter-nin captain")]);
  if (pre) liveClans(c).filter((x) => x !== c.clan).forEach((x) => add("clan-" + x, "The " + x + " war band", "Two of their warriors in the field, then a War Captain.", [stGen("chunin", "Warrior of the " + x), stGen("chunin", "Warrior of the " + x), stGen("hunter", "War Captain of the " + x)]));
  if (!pre) add("samurai", "The samurai of the Land of Iron", "Three swords from the mountain, the last one a general.", [stGen("samurai", "Samurai of the Land of Iron"), stGen("samurai", "Samurai of the Land of Iron"), stGen("samurai", "General of the Iron samurai")]);
  add("bandits", "The " + STRIKE_GANGS[(c.year || 0) % STRIKE_GANGS.length] + " bandit company", "Forty sell-swords holding a mountain road. Their chest is the point.", [stGen("thug", "Bandit sell-sword"), stGen("thug", "Bandit sell-sword"), stGen("thug", "Bandit captain")], rr(180000, 420000));
  return out;
}

export function strikePlan(c, kind, key) {
  let stages; let label; let tgt; let tid = null; let pay = 0;
  if (kind === "person" || kind === "crew") {
    if (!strikeAlive(c, key)) return null;
    tid = key; tgt = NAMED[key].name;
    stages = kind === "person" ? [stNamed(c, key)] : strikeEscorts(c, key).concat([stNamed(c, key)]);
    label = kind === "person" ? tgt : tgt + " and their people";
  } else {
    const g = strikeGroups(c).find((x) => x.key === key);
    if (!g) return null;
    stages = g.stages; label = g.n; tgt = g.n; pay = g.pay || 0;
  }
  const clan = key && String(key).startsWith("clan-") ? String(key).slice(5) : null;
  stages = stages.map((s) => {
    if (!s.gen) return { ...s };
    const nm = freshName(c, clan);
    return { key: s.key, n: nm, t: s.t, forced: { name: nm, title: s.t } };
  });
  return { kind, key, label, tgt, tid, stages, pay };
}

/* a partner who is dead cannot come with you */
export const akPartnerUp = (c) => !!c.akatsuki && !(c.akatsuki.partnerId && isDead(c, c.akatsuki.partnerId));

export const STRIKE_HOW = {
  ambush: { n: "Ambush them on the road", d: "Catch them moving and the first fight starts in your favour. Get spotted and it starts against you." },
  open: { n: "Call them out in the open", d: "No tricks. Even odds, and everybody hears about it afterwards." },
  partner: { n: "Bring your partner", d: "Every fight starts in your favour." },
};

export function hitStart(c, L, kind, key, how) {
  const plan = strikePlan(c, kind, key); if (!plan) return false;
  let first = 0; let all = 0;
  if (how === "ambush") {
    const top = Math.max(...plan.stages.map(stageLvl));
    first = roll(cl(45 + c.stats.spd * 0.45 - Math.max(0, top - power(c)) * 0.8, 12, 92)) ? 1 : -1;
  }
  if (how === "partner" && akPartnerUp(c)) all = 1;
  c.hit = { ...plan, i: 0, first, all, how, year: c.year, done: null, beat: [] };
  P(L, (kind === "group" ? "You have picked a fight with " + plan.label + "." : "You have marked " + plan.tgt + ".")
    + (how === "ambush" ? (first > 0 ? " You know the road they take." : " Somebody saw you asking about the road they take.") : how === "partner" && all ? " " + c.akatsuki.partner + " is coming with you." : " You are not going to hide it."), first < 0 ? "b" : "n");
  return true;
}

export function hitOpener(c, H) {
  const s = H.stages[H.i];
  if (H.i > 0) return s.n + " is next, and they know you are coming now.";
  if (H.how === "partner" && H.all && c.akatsuki) return "You and " + c.akatsuki.partner + " came at them from two sides.";
  if (H.how === "ambush") return H.first > 0 ? "You were already waiting when " + s.n + " came round the bend." : "They saw you first. " + s.n + " was ready.";
  return "You stood in the road and said " + (H.kind === "group" ? "who you had come for" : H.tgt + "'s name") + " loud enough to carry. " + s.n + " stepped out to answer.";
}

export function strikeNews(c, H, who) {
  const ak = c.akatsuki ? " Witnesses describe black cloaks with red clouds." : "";
  const partner = H.how === "partner" && H.all && c.akatsuki ? " " + c.akatsuki.partner + " was seen with them." : "";
  const others = (H.beat || []).slice(0, -1);
  const vid = H.tid ? namedVillage(H.tid) : null;
  if (H.kind === "person") return pick(H.how === "open" ? [
    cap(who) + " called " + H.tgt + " out in the open and won. Everybody who was there tells it the same way." + ak,
    H.tgt + " accepted a challenge from " + who + " and lost it. The Bingo Book has two pages to rewrite." + ak,
  ] : [
    H.tgt + " was caught on the road" + (vid ? " outside " + vName2(vid) : "") + ". Every bounty station is already putting " + who + "'s name to it." + ak + partner,
    "Nobody saw it coming for " + H.tgt + ". " + cap(who) + " is the name pinned to it." + ak + partner,
  ]);
  if (H.kind === "crew") return pick([
    H.tgt + " and " + joinList(others) + " were taken down together in a single attack. " + cap(who) + " walked away from it." + ak + partner,
    "An attack on " + H.tgt + "'s party has ended with " + joinList(others.concat([H.tgt])) + " all gone. The villages are calling it the work of " + who + "." + ak + partner,
  ]);
  return pick([
    H.label + " has been broken. " + cap(who) + " went through " + joinList(H.beat) + ", one after another." + ak + partner,
    cap(who) + " took on " + H.label + " and is the only one still standing. " + joinList(H.beat) + " are gone." + ak + partner,
  ]);
}

export function hitFinish(c, L, who) {
  const H = c.hit; if (!H) return;
  H.done = "won";
  const lv = H.stages.reduce((a, s) => a + stageLvl(s), 0);
  const pay = Math.round((lv * rr(1800, 3200) + (H.pay || 0)) / 1000) * 1000;
  c.ryo += pay; H.paid = pay;
  const inf = ({ person: 10, crew: 16, group: 22 }[H.kind] || 10) + (H.how === "open" ? 6 : 0);
  c.infamy = cl(c.infamy + inf);
  c.bingo = c.infamy > 80 ? "S" : c.infamy > 55 ? "A" : c.infamy > 30 ? "B" : "C";
  if (c.akatsuki) c.akatsuki.jobs = (c.akatsuki.jobs || 0) + 1;
  c.hits = (c.hits || 0) + 1;
  if (H.kind === "crew") addTitle(c, "Went Through " + H.tgt + "'s Guard");
  if (H.kind === "group") addTitle(c, "Broke " + H.label.replace(/^The /, "the "));
  if (c.hits === 5) addTitle(c, "Nobody Is Out of Reach");
  if (c.hits === 10) addTitle(c, "The Name in Every Ledger");
  P(L, (H.kind === "group" ? H.label + " is finished." : H.kind === "crew" ? H.tgt + " and everybody with them are down." : H.tgt + " is down.") + " +" + money(pay) + ", infamy " + c.infamy + ".", "e");
  const big = H.kind === "group" || H.stages.some((s) => stageLvl(s) >= 85);
  newsItem(c, strikeNews(c, H, who), "BINGO BOOK", big);
}
