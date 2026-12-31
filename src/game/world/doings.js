/* What villages, clans and the tailed beasts do in a year, apart from wars (world/friction.js) and disasters (world/consequences.js). Nothing here happens without a reason that can be found in the world,
   and everything leaves something behind that other systems read: friction and trust, how well a land lives, who is in the Bingo Book, who leads.
     DEEDS   { k, w: how likely next to the others, when(c, v, W) → what it is about, or null, go(c, L, v, x, W) → [text, section, big] }
   What the papers write about without anything changing is world/papers.js */
import { BEASTS, CLANS, tailed } from "../data/villages.js";
import { NAMED, killNamed, newsItem } from "../data/shinobi.js";
import { namedVillage } from "./named.js";
import { cl, money, pick, roll, rr } from "../core/helpers.js";
import { alive, fighting, frictionOf, leanOfVillage, minds, press, reasonsFor } from "./friction.js";
import { beastLabel, vName2, yoursBeast } from "./incidents.js";
import { cap, kageOrdinal, kageWordFor, villageExists } from "./kagelines.js";
import { landAt, landOf } from "./lands.js";
import { notables, tierOf } from "./book.js";
import { ask } from "../systems/registry.js";
import { townOf } from "../core/facts.js";
import { knowOf } from "./institutions.js";
import { leftIn } from "../core/text.js";
import { lordOf } from "../core/leads.js";
const st = (W, v) => (W.stability || {})[v] === undefined ? 50 : W.stability[v], steady = (W, v, n) => { if (W.stability) W.stability[v] = cl(st(W, v) + n); };
const clansAt = (c, vid) => CLANS.filter((x) => x.v === vid && !x.celestial && x.n !== "Civilian-born" && !(c.extinct || []).includes(x.n) && !(c.broken || []).includes(x.n)).map((x) => x.n);
/* another village that something is true of. The ones that come first in the list are not always the ones */
const other = (c, v, f) => pick(alive(c).filter((o) => o.id !== v.id && !fighting(c, v.id, o.id) && f(o, frictionOf(c, v.id, o.id))));
const stolenFrom = (c, vid, years) => Object.entries((c.disc || {}).V || {}).flatMap(([v, S]) => Object.entries(S.got).filter(([, g]) => g.from === vid && g.how === "stolen" && c.year - g.y <= years).map(([n]) => ({ n, v })))[0] || null;

/* what a poor land takes from a richer one, and how much of it */
const LOOT = { rice: "forty wagons of rice", steel: "nine wagons of steel", medicine: "a whole store of medicine", salt: "thirty wagons of salt", paper: "the paper of a whole winter", "lamp oil": "two hundred barrels of lamp oil", horses: "eighty horses" };
const calmed = (c, F) => F.truce > c.year;

/* dead and won are two people whom the Bingo Book knows, dv and wv their villages. Whoever has done it is known for it from now on, and the village of the dead one does not forget it for some years */
function meet(c, dead, won, dv, wv) {
  const pl = townOf(pick([dv.id, wv.id])), was = dead.did || "was known in three countries", again = was.startsWith("killed ") && was.includes(" of " + wv.name + " ");
  dead.alive = false; dead.diedY = c.year; won.did = "killed " + dead.name + " of " + dv.name + " near " + pl + " in " + c.year; won.lvl = Math.min(92, won.lvl + 2);
  ask("castDead", c, dead.name, "was killed near " + pl + " by " + won.name + " of " + wv.name); press(c, dv.id, wv.id, 21, "the death of " + dead.name + " near " + pl, { flat: 1, grave: 1 }); frictionOf(c, dv.id, wv.id).blood = { y: c.year, v: dv.id, by: won.name };
  return [dead.name + " of " + dv.name + ", who " + was + ", has been killed near " + pl + " by " + won.name + " of " + wv.name + ". " + (again ? wv.name + " had been looking for " + (dead.g === "f" ? "her" : "him") + " since then." : "Each village says that the other one attacked first."), "BINGO BOOK", true];
}
/* somebody was killed, and the village wants whoever did it. A patient one lets it rest, and a bold one does not. Two or three of these in a row are how quarrels become wars */
export function bloodTick(c) {
  const live = alive(c); Object.entries(c.friction || {}).forEach(([key, F]) => {
    const B = F.blood; if (!B) return; if (c.year - B.y > 3 || calmed(c, F)) { delete F.blood; return; } if (B.y === c.year) return; const o = key.split("|").find((q) => q !== B.v), dv = live.find((q) => q.id === o), wv = live.find((q) => q.id === B.v); if (!dv || !wv || fighting(c, dv.id, wv.id) || !roll(30 * minds(c, wv.id))) return;
    const l = notables(c, dv.id).filter((p) => !p.seat), dead = l.find((p) => p.name === B.by) || pick(l), won = notables(c, wv.id).filter((p) => !p.seat && p !== dead).sort((p, q) => q.lvl - p.lvl)[0]; if (!dead || !won || dv.id === c.village) return; const r = meet(c, dead, won, dv, wv); newsItem(c, r[0], r[1], r[2]);
  });
}

export const DEEDS = [
  { k: "trade", w: 3, when: (c, v, W) => { const o = other(c, v, (q, F) => F.n < 24 && !(W.pacts || []).some((p) => [p.a, p.b].includes(v.id) && [p.a, p.b].includes(q.id) && c.year - p.y < 15)); return o ? { o } : null; },
    go: (c, L, v, x, W) => { (W.pacts = W.pacts || []).push({ a: v.id, b: x.o.id, y: c.year }); if (W.pacts.length > 30) W.pacts.shift(); press(c, v.id, x.o.id, -12, "their trade agreement", { keep: true }); [v.id, x.o.id].forEach((q) => { const l = landAt(c, q); if (l) l.prosper = cl(l.prosper + 3); }); return [v.name + " and " + x.o.name + " have signed a trade agreement. Merchants do not pay at the border anymore.", "THE COURTS"]; } },
  { k: "aid", w: 6, when: (c, v, W) => { const d = (W.disasters || []).filter((q) => q.vid !== v.id && c.year - q.y <= 1 && !q.aid && villageExists(c, q.vid) && !fighting(c, v.id, q.vid)).slice(-1)[0]; return d && ((leanOfVillage(c, v.id).kind || 0) > 0.2 || frictionOf(c, v.id, d.vid).n < 20) ? { d } : null; },
    go: (c, L, v, x) => { x.d.aid = v.id; press(c, v.id, x.d.vid, -14, vName2(v.id) + " sent help after the " + x.d.n.toLowerCase(), { keep: true }); const l = landAt(c, x.d.vid); if (l) l.prosper = cl(l.prosper + 4); return [v.name + " has sent rice and medics to the " + landOf(x.d.vid) + ", because of the " + x.d.n.toLowerCase() + ".", "THE VILLAGES"]; } },
  { k: "envoy", w: 5, when: (c, v) => { const o = other(c, v, (q, F) => F.n >= 42), R = o && reasonsFor(c, v.id, o.id, 1)[0]; return R ? { o, why: R.t } : null; },
    go: (c, L, v, x) => { press(c, v.id, x.o.id, 5, v.name + " sent an envoy home", {}); return [v.name + " has sent the envoy of " + x.o.name + " home. The reason: " + x.why + ".", "THE COURTS"]; } },
  /* a land that has too little, a leader who does not wait, and a neighbor who has more */
  { k: "raid", w: 9, when: (c, v) => { const l = landAt(c, v.id), n = leanOfVillage(c, v.id); if (!l || !(l.shortage || l.prosper < 40) || (n.bold || 0) - (n.kind || 0) * 0.5 < -0.1) return null;
      const o = other(c, v, (q, F) => F.n >= 20 && !calmed(c, F) && (landAt(c, q.id) || {}).prosper >= 44 && (landAt(c, q.id) || {}).shortage !== l.shortage); return o ? { o, what: l.shortage || "rice" } : null; },
    go: (c, L, v, x) => { const a = landAt(c, v.id), b = landAt(c, x.o.id), pl = townOf(x.o.id), t = LOOT[x.what] || LOOT.rice; press(c, v.id, x.o.id, 17, "shinobi from " + v.name + " took " + t + " near " + pl, { flat: 1, grave: 1 }); a.prosper = cl(a.prosper + 5); if (a.shortage === x.what) a.shortage = null; b.prosper = cl(b.prosper - 6);
      return ["Shinobi from " + v.name + " have taken " + t + " near " + pl + ". There " + (x.what === "horses" ? "were not enough horses" : "was not enough " + (x.what || "rice")) + " in the " + v.land + " this year. " + x.o.name + " wants to have it back.", "THE ROAD", true]; } },
  /* two people whom the Bingo Book knows meet on a road, and only one of them goes home */
  { k: "blood", w: 5, when: (c, v) => { if (v.id === c.village) return null; const l = notables(c, v.id).filter((p) => !p.seat), o = other(c, v, (q, F) => F.n >= 28 && !calmed(c, F)), k = o && pick(notables(c, o.id).filter((p) => !p.seat)); return l.length && k ? { p: pick(l), o, k } : null; },
    go: (c, L, v, x) => { const low = x.p.lvl > x.k.lvl + 6; return low && x.o.id === c.village ? null : low ? meet(c, x.k, x.p, x.o, v) : meet(c, x.p, x.k, v, x.o); } },
  { k: "tax", w: 4, when: (c, v) => { const l = landAt(c, v.id); return l && l.prosper < 40 && !lordOf(c, v.id) ? {} : null; },
    go: (c, L, v, x, W) => { steady(W, v.id, -5); landAt(c, v.id).prosper = cl(landAt(c, v.id).prosper + 4); return ["The daimyo of the " + v.land + " has no money, and has raised the taxes. " + v.name + " has to pay more as well.", "THE COURTS"]; } },
  { k: "bandits", w: 4, when: (c, v, W) => { const l = landAt(c, v.id); return l && l.prosper < 34 && st(W, v.id) < 50 ? {} : null; },
    go: (c, L, v, x, W) => { const l = landAt(c, v.id); l.price = Math.min(260, l.price + 12); steady(W, v.id, -2); return ["Bandits have closed a road in the " + v.land + ". Many of them are farmers who had nothing to eat.", "THE ROAD"]; } },
  { k: "school", w: 3, when: (c, v, W) => { const l = landAt(c, v.id); return l && l.prosper >= 62 && st(W, v.id) >= 56 ? {} : null; },
    go: (c, L, v, x, W) => { steady(W, v.id, 4); return ["The Academy of " + v.name + " has a new building, because there were more children than seats.", "THE VILLAGES"]; } },
  { k: "clans", w: 4, when: (c, v) => { const l = clansAt(c, v.id), r = (c.clanRel || []).find((q) => ["feud", "rivalry"].includes(q.kind) && l.includes(q.a) && l.includes(q.b)); return r ? { r } : null; },
    go: (c, L, v, x, W) => { steady(W, v.id, -3); return ["The council of " + v.name + " wanted the " + x.r.a + " and the " + x.r.b + " to end their quarrel. It is about " + x.r.why + ". The " + pick([x.r.a, x.r.b]) + " did not even come.", "THE VILLAGES"]; } },
  /* somebody whom people know leaves the village for good, and is in the Bingo Book from then on */
  { k: "left", w: 5, when: (c, v, W) => { if (v.id === c.village && !c.rogue) return null; const l = notables(c, v.id).filter((p) => !p.seat); if (!l.length) return null; const s = stolenFrom(c, v.id, 2), civ = ((c.ag || {}).civil || []).find((q) => q.vid === v.id && q.done && c.year - q.done <= 2 && q.win !== "draw"), low = st(W, v.id) < 34, war = alive(c).find((o) => fighting(c, v.id, o.id));
      const why = s ? "is accused of having helped " + vName2(s.v) + " to steal the plans for " + s.n : civ ? "was on the losing side in " + civ.n.replace(/^The /, "the ") : war && roll(30) ? "does not want to fight in the war against " + war.name + " anymore" : low ? "does not trust the leaders of " + v.name + " anymore" : null; return why ? { p: pick(l), why } : null; },
    go: (c, L, v, x) => { const p = x.p; c.notable[v.id] = c.notable[v.id].filter((q) => q !== p); p.rogue = true; p.left = c.year; p.why = x.why; (c.strays = c.strays || []).push(p); c.strays = c.strays.filter((q) => q.alive !== false && c.year - q.b < 66).slice(-14); return [p.name + " has left " + v.name + " without permission. " + (p.g === "f" ? "She " : "He ") + x.why + ". The bounty is " + money(Math.round(p.lvl * p.lvl * 60 / 10000) * 10000) + ".", "BINGO BOOK", tierOf(p.lvl) === "S"]; } },
];

export function doingsTick(c, L) {
  bloodTick(c);
  const W = c.world, l = alive(c); if (!l.length || !roll(58)) return;
  const all = l.flatMap((v) => DEEDS.map((D) => { try { const x = D.when(c, v, W); return x ? { D, v, x } : null; } catch (e) { return null; } })).filter(Boolean).filter((q) => !((c.deedY || {})[q.D.k + q.v.id] > c.year - 7)); if (!all.length) return;
  let t = Math.random() * all.reduce((a, q) => a + q.D.w, 0); const q = all.find((z) => (t -= z.D.w) <= 0) || all[0], r = q.D.go(c, L, q.v, q.x, W); (c.deedY = c.deedY || {})[q.D.k + q.v.id] = c.year; if (r) newsItem(c, r[0], r[1], r[2]);
}

/* a seat that changes hands where nobody from the story sits. Whoever takes it is somebody whom people know already */
export function seatsTick(c, L) {
  const W = c.world; if (!roll(11)) return;
  const v = pick(alive(c).filter((x) => x.id !== c.village && (c.kages || {})[x.id] && !c.kages[x.id].named && c.kages[x.id].name)), ln = v && (c.line || {})[v.id]; if (!ln || !ln.current || ln.current.player) return;
  const old = c.kages[v.id].name, long = c.year - (ln.current.from || c.year), foe = alive(c).find((o) => fighting(c, v.id, o.id)); if (long < 3) return;
  const how = foe ? "was killed in the war against " + foe.name : st(W, v.id) < 34 ? "was removed by the council" : long >= 20 ? pick(["died of old age", "has stepped down after " + long + " years"]) : pick(["died of an illness", "has stepped down because of an old injury"]);
  const p = notables(c, v.id).slice().sort((a, b) => b.lvl - a.lvl)[0]; if (!p) return; p.seat = c.year; c.notable[v.id] = c.notable[v.id].filter((q) => q !== p); const title = ln.past.length && ln.current.title ? ln.current.title : c.kages[v.id].title;
  ln.past.push({ ...ln.current, to: c.year, left: how }); ln.current = { id: null, name: p.name, from: c.year, term: rr(12, 26), player: false }; c.kages[v.id] = { named: null, name: p.name, title: kageOrdinal(ln) + " " + kageWordFor(c, v.id) };
  newsItem(c, old + (title ? ", the " + title + " of " + v.name + "," : " of " + v.name) + " " + how + ". The new leader is " + p.name + ", who " + p.did + ".", "OBITUARIES", true);
}

/* the tailed beasts. Nobody from the story dies here: what happens to them is told elsewhere */
export function beastsTick(c, L) {
  const W = c.world; if (c.year < 900 || !W.hosts) return;
  if (roll(9)) {
    const l = Object.entries(W.hosts).filter(([id, h]) => h.alive && h.name && !h.you && !h.canon && !h.named && !yoursBeast(c, id) && villageExists(c, h.village) && c.year - (h.since || 0) >= 8);
    if (l.length) { const [id, h] = pick(l), b = BEASTS.find((x) => x.id === +id), foe = alive(c).find((o) => fighting(c, h.village, o.id)); h.alive = false; h.loose = true; const who = h.name; h.name = null; (W.loose = W.loose || []).push(+id); steady(W, h.village, -rr(8, 18)); newsItem(c, who + ", who carried the " + tailed(b.tails) + " for " + vName2(h.village) + ", " + (foe ? "was killed in the war against " + foe.name : "has died") + ". The seal broke, and the beast got away.", "THE BEASTS", true); }
  }
  W.loose = (W.loose || []).filter((x) => !yoursBeast(c, x)); if (!W.loose.length || !roll(22)) return; const id = pick(W.loose), b = BEASTS.find((x) => x.id === id); if (!b) return;
  /* it is caught by whoever knows most about seals */
  if (roll(55)) { const v = alive(c).filter((q) => !Object.values(W.hosts).some((h) => h.alive && h.village === q.id)).map((q) => [q, knowOf(c, q.id).sealing + Math.random() * 1.5]).sort((p, q) => q[1] - p[1])[0]; if (!v) return; W.loose = W.loose.filter((x) => x !== id); W.hosts[id] = { village: v[0].id, alive: true, loose: false, everTaken: true, since: c.year }; W.hosts[id].name = pick(notables(c, v[0].id)).name; newsItem(c, v[0].name + " has caught the " + tailed(b.tails) + " and sealed it. It is said that " + W.hosts[id].name + " carries it now.", "THE BEASTS", true); }
  else { const v = pick(alive(c)); if (!v) return; steady(W, v.id, -rr(5, 14)); const l = landAt(c, v.id); if (l) l.prosper = cl(l.prosper - 4); newsItem(c, cap(beastLabel(c, b)) + " has destroyed a border town in the " + v.land + ". " + v.name + " is asking for sealers.", "THE BEASTS", true); }
}


/* People die in wars, and on the trail of somebody who is wanted. It meets those whom the papers write about and who are not from the story. Nobody from the story dies by chance:
   only where the world has been let loose from it (simMode "sandbox") can a war take them as well */
export function tollTick(c, L) {
  const l = alive(c), at = l.map((v) => [v, l.find((o) => fighting(c, v.id, o.id))]).filter((x) => x[1]), hunted = (c.strays || []).filter((p) => p.alive !== false && !p.st);
  if (at.length && roll(c.war ? 16 : 12)) {
    const [v, o] = pick(at), ids = c.simMode === "sandbox" ? (c.roster || []).filter((id) => NAMED[id] && !(c.dead || []).includes(id) && namedVillage(id) === v.id) : [];
    if (ids.length && roll(50)) { killNamed(c, pick(ids), L, "was killed in the war between " + v.name + " and " + o.name); return; }
    const p = pick(notables(c, v.id)); if (!p) return; p.alive = false; newsItem(c, p.name + " of " + v.name + ", who " + p.did + ", was killed in the war against " + o.name + ".", "OBITUARIES", v.id === c.village); return;
  }
  if (hunted.length && roll(7)) {
    const s = pick(hunted), p = pick(villageExists(c, s.vid) ? notables(c, s.vid) : []); if (!p) return;
    if (p.lvl + rr(-14, 14) > s.lvl) { s.alive = false; newsItem(c, s.name + ", who left " + vName2(s.vid) + leftIn(s) + ", has been found and killed by " + p.name + ".", "BINGO BOOK"); }
    else if (roll(16)) { if (roll(50)) ask("strayTurned", c, s, p.name); else newsItem(c, p.name + " of " + vName2(s.vid) + " was sent after " + s.name + ", lost the fight, and was sent home alive. " + (p.g === "f" ? "She" : "He") + " does not hunt anybody anymore.", "BINGO BOOK"); }
    else { p.alive = false; s.killer = (s.killer || 0) + 1; newsItem(c, p.name + " of " + vName2(s.vid) + ", who " + p.did + ", was sent after " + s.name + " and is dead. The bounty has been raised.", "OBITUARIES"); s.lvl = Math.min(96, s.lvl + 2); }
  }
}
