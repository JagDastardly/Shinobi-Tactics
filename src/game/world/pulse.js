/* The world in one line, grudges, where organisations came from */
import "../life/road.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { NAMED, freshName } from "../data/shinobi.js";
import { isDead } from "./named.js";
import { safeTick } from "./organisations.js";
import { ageNameTick, currentAgeName, grudgesOf, placesTick } from "./memory.js";
import { greatWarAt, kageOrdinal, kageWordFor } from "./kagelines.js";
import { vName2, worldEnsure } from "./incidents.js";
import { cl, roll, rr } from "../core/helpers.js";


/* ---- the world, in one line ---- */
export function worldStateOf(c) {
  const W = c.world || {};
  const tags = [];
  const wars = (W.wars || []).filter((w) => w.years > 0).length + (c.war ? 1 : 0);
  tags.push((c.war && c.war.great) || greatWarAt(c.year) ? "GREAT WAR" : wars ? (wars === 1 ? "WAR" : wars + " WARS") : "PEACE");
  const Ld = (W.lands || {})[c.village];
  const h = (Ld && Ld.hist) || [];
  const d = h.length >= 4 ? h[h.length - 1] - h[h.length - 4] : 0;
  tags.push(d >= 3 ? "PROSPERITY RISING" : d <= -3 ? "PROSPERITY FALLING" : "PROSPERITY STEADY");
  const ref = (W.refugees || []).filter((r) => !r.settled).reduce((a, r) => a + r.n, 0);
  if (ref >= 15) tags.push("REFUGEE CRISIS");
  if (c.ag && (c.ag.civil || []).some((x) => !x.done && x.vid === c.village)) tags.push("CIVIL WAR");
  if (Ld && Ld.shortage) tags.push(Ld.shortage.toUpperCase() + " SHORTAGE");
  const crises = (c.chains || []).filter((x) => !x.done).length + (c.crises || []).filter((x) => !x.done).length + (c.iron && c.iron.crisis ? 1 : 0);
  if (crises) tags.push(crises + " ACTIVE CRIS" + (crises === 1 ? "IS" : "ES"));
  const I = c.iron || {};
  const tv = Object.values(I.trust || {}); const trust = tv.length ? Math.round(tv.reduce((a, b) => a + b, 0) / tv.length) : null;
  const aka = ["naruto", "third", "sannin"].includes(c.era) ? ((W.akTaken || []).length ? (W.akTaken || []).length + " beasts taken" : "active") : null;
  return { tags, age: currentAgeName(c), ind: [
    ["trust", "World trust", trust != null ? trust : "—", "law"], ["war", "War", wars ? wars : "none", "world"],
    ["econ", "Economy", Ld ? Ld.price + (Ld.price > 110 ? "↑" : Ld.price < 98 ? "↓" : "") : "—", "world"],
    ["court", "Court", I.legit != null ? I.legit : "—", "law"], aka ? ["aka", "Akatsuki", aka, "power"] : null,
  ].filter(Boolean) };
}


/* ---- grudges come looking ---- */
export function grudgeTick(c, L) {
  if (c.dilemma || c.age < 18) return;
  const g = grudgesOf(c).find((x) => x.lvl >= 6 && x.age >= 8 && !x.settled && !(NAMED_ID_OF(x.name) && isDead(c, NAMED_ID_OF(x.name))));
  if (!g || !roll(6)) return;
  c.dilemma = "grudgemeet"; c.dilemmaCtx = { name: g.name };
}

export const NAMED_ID_OF = (name) => Object.keys(NAMED).find((id) => NAMED[id].name === name) || null;


/* ---- organisations remember why they exist ---- */
export const ORG_ORIGINS = {
  samurai: "Founded when the Land of Iron refused to take a side in the first war between the villages, and has refused every one since",
  guild: "Founded by harbour masters who were tired of paying three villages for the same protection",
  stations: "Founded after the first Bingo Book, by people who saw a price list and saw a business",
  medics: "Founded by a medic-nin who was court-martialled for treating the enemy, and would not apologise",
  monks: "Older than the villages. Its founding is a story the monks tell differently every time",
  mercs: "Founded by the survivors of a village militia that was disbanded after a war it had won",
  syndicate: "Founded in a gambling house in Tanzaku, over a debt nobody could collect by force",
  seals: "Founded by what was left of the Uzumaki craft after Uzushio fell",
  network: "Founded by a teahouse owner who noticed that everybody talks to the woman who pours the tea",
  root: "Founded by Danzo Shimura, who believed the village needed a root nobody could see",
};

export function orgOriginTick(c) {
  (c.orgs || []).forEach((o) => {
    if (o.origin) return;
    if (ORG_ORIGINS[o.id]) o.origin = ORG_ORIGINS[o.id];
    else if (o.splitFrom) o.origin = "Split from " + o.splitFrom + " in " + o.founded + ", under " + (o.founder || o.leader) + ", who would not keep its old doctrine";
    else if (o.custom) {
      const e = (c.booked || []).find((x) => x.name === o.leader || x.name === o.founder);
      o.origin = e ? "Founded by " + e.name + ", a fugitive the Bingo Book would not let go of" + (e.by && /Arbiter|Tetsu|Iron/.test(e.why || "") ? ", after the Iron Scales put their name in it" : "") : "Founded by " + (o.founder || o.leader) + ", with nobody else to go to";
      if (e && !o.doctrineSet && roll(50)) { o.doctrine = "We answer to no court, least of all Tetsu"; o.doctrineSet = true; }
    }
  });
}


export function v111Tick(c, L) {
  [placesTick, ageNameTick, grudgeTick, orgOriginTick].forEach((fn) => safeTick(fn, c, L));
}


/* one beaten country, one term. used by the settlement after a won war and by the peace table in the War Room */
export function settleFoe(c, L, f, kind) {
  worldEnsure(c);
  if (!c.pacts) c.pacts = {};
  if (!c.vdamage) c.vdamage = {};
  const stab = c.world.stability;
  if (kind === "reparations") {
    const take = rr(180000, 520000);
    c.ryo += take;
    c.tribute = c.tribute || {};
    c.tribute[f.key] = { name: f.name, until: c.year + rr(8, 16), yearly: rr(30000, 90000) };
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(8, 14));
  } else if (kind === "disarm") {
    c.vdamage[f.key] = cl((c.vdamage[f.key] || 0) + rr(25, 45));
    c.pacts[f.key] = c.year + rr(12, 25);
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(12, 20));
  } else if (kind === "puppet") {
    const ln7 = c.line && c.line[f.key];
    const puppet = freshName(c, null);
    if (ln7 && ln7.current && !ln7.current.player) {
      ln7.past.push({ ...ln7.current, to: c.year });
      ln7.current = { id: null, name: puppet, from: c.year, term: rr(10, 20), player: false, installed: true };
      c.kages[f.key] = { named: null, name: puppet, title: kageOrdinal(ln7) + " " + kageWordFor(c, f.key) };
    }
    c.rule.allies = c.rule.allies.concat([f.key]).filter((x, i, a) => a.indexOf(x) === i);
    c.pacts[f.key] = c.year + rr(15, 30);
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(18, 28));
  } else if (kind === "terms") {
    c.pacts[f.key] = c.year + rr(15, 30);
    if (stab) stab[f.key] = cl((stab[f.key] || 50) + rr(3, 8));
  } else if (kind === "land") {
    /* annexation is not a line in a treaty. the country stops being a country. */
    const av = VILLAGES.find((v) => v.id === f.key);
    c.territory = (c.territory || []).concat([{ from: f.key, name: f.name, land: av ? av.land : f.name, since: c.year }]);
    c.annexed = (c.annexed || []).concat([f.key]).filter((x, i2, a2) => a2.indexOf(x) === i2);
    /* their line ends here, and the record says why */
    const aln = c.line && c.line[f.key];
    if (aln) {
      if (aln.current) aln.past.push({ ...aln.current, to: c.year, annexed: true });
      aln.current = { id: null, name: "— under " + (c.founded ? c.founded.name : vName2(c.village)) + " —", from: c.year, term: 9999, player: false, annexed: true };
      aln.annexedYear = c.year;
      aln.annexedBy = c.founded ? c.founded.name : vName2(c.village);
    }
    c.kages[f.key] = { named: null, name: null, title: "No seat", annexed: true, annexedYear: c.year };
    /* their shinobi, their income and their missions are yours now */
    c.annexIncome = (c.annexIncome || 0) + rr(60000, 140000);
    if (c.vil) { c.vil.shinobi = (c.vil.shinobi || 0) + rr(120, 340); c.vil.treasury = (c.vil.treasury || 0) + rr(200000, 500000); }
    c.ryo += rr(200000, 480000);
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(25, 40));
    if (c.world) c.world.annexed = (c.world.annexed || []).concat([f.key]);
  } else if (kind === "hostage") {
    c.hostages = (c.hostages || []).concat([{ from: f.key, name: freshName(c, null), until: c.year + rr(10, 20) }]);
    c.pacts[f.key] = c.year + rr(10, 20);
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(6, 12));
  } else if (kind === "scrolls") {
    c.ryo += rr(20000, 60000);
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(8, 14));
  } else if (kind === "conscript") {
    c.rule.allies = c.rule.allies.concat([f.key]).filter((x, i2, a2) => a2.indexOf(x) === i2);
    c.pacts[f.key] = c.year + rr(10, 18);
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(10, 16));
  } else if (kind === "beast") {
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(16, 26));
  } else if (kind === "trial") {
    if (stab) stab[f.key] = cl((stab[f.key] || 50) - rr(10, 18));
  }
}
