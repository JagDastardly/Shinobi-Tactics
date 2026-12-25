/* Border patrol */
import "../war/field.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { ENEMIES, NAMED, eraOf, newsItem } from "../data/shinobi.js";
import { BOUNTY_TIERS, livingRoster, namedVillage } from "../world/named.js";
import { isAkatsukiId } from "../law/vault.js";
import { myClanWord, preVillage } from "../war/warroom.js";
import { addTitle, cap, villageExists } from "../world/kagelines.js";
import { P, cl, money, pick, power, randName, roll, rr } from "../core/helpers.js";
import { folkBond } from "../life/folk.js";
import { isPlayerNamed } from "../world/court.js";
import { there } from "../world/incidents.js";

/* ============================ BORDER PATROL ============================ */
/* The border watch used to be one line of text. Now it is three stops along the line,
   each one somebody or something crossing, and you decide what to do about it. */
export const PATROL_BEASTS = [["Border Boar", "a boar the size of a cart"], ["Ridge Bear", "a bear that has learned the farms are easier than the forest"], ["Wall Serpent", "a snake as long as the outer wall"], ["Marked Wolf", "a wolf pack with a summoner's mark on the leader"]];

export const PATROL_ROGUES = ["zabuza", "kisame", "orochimaru", "kabuto", "hidan", "kakuzu", "deidara", "sasori", "itachi", "kimimaro", "guren", "koji", "delta", "konan", "hanzo"];

export function patrolWhere(c) {
  if (preVillage(c)) return "the edge of the " + myClanWord(c) + " lands";
  const nb = VILLAGES.filter((v) => v.id !== c.village && there(c, v.id) && !(c.razed || []).includes(v.name));
  return "the " + (nb.length ? pick(nb).land : "northern") + " border";
}

export const patrolOdds = (c, stat, dc) => cl(48 + ((c.stats[stat] || 0) - dc) * 1.8, 12, 94);

export const PATROL_ENC = [
  { id: "smugglers", w: () => 14,
    t: () => "A mule train is coming down the goat path after dark, loaded heavier than anything honest needs to be.",
    o: [
      { n: "Stop them and search the loads", d: "Six of them, and one is not a mule driver.", fight: () => ({ key: "bandit", title: "Smuggler boss" }),
        go: (c, P2, x, ok) => ok ? (P2.ryo += rr(6000, 18000), P2.stand += 3, ["The loads were contraband sealing tags. The Kage's office let you keep a finder's share.", "g"]) : ["They scattered into the dark with most of the loads.", "b"] },
      { n: "Let them through and follow them to the buyer", d: "The loads are nothing. The buyer is something.", stat: "int", dc: 40,
        go: (c, P2, x, ok) => {
          if (!ok) return ["You lost them at the river crossing.", "b"];
          P2.stand += 5; if (c.war) c.war.intel = true;
          newsItem(c, "A smuggling ring moving contraband across " + P2.where + " has been broken up from the buyer's end. The Kage's office credits " + c.name + ".", "THE ROAD");
          return ["You followed them two days to a warehouse with a name on the door. The Kage's office has the name now.", "g"];
        } },
      { n: "Count them and report it", d: "Somebody else's problem, properly written down.", go: (c, P2) => (P2.stand += 1, ["You noted the time, the count and the direction.", "n"]) },
    ] },
  { id: "scouts", w: (c) => (c.war ? 22 : 7),
    t: (c) => "Three sets of tracks, too careful to be hunters, heading inland" + (c.war ? " from " + (c.war.enemyName || "the enemy") + "'s side." : "."),
    o: [
      { n: "Run them down", d: "Before they get home with whatever they saw.", fight: (c) => ({ key: "chunin", title: c.war && c.war.foeClan ? "Scout of the " + c.war.foeClan : "Enemy scout" }),
        go: (c, P2, x, ok) => {
          if (!ok) return ["They got away, and they know the patrol routes now.", "b"];
          P2.stand += 4;
          if (c.war) { c.war.momentum = cl(c.war.momentum + rr(2, 5)); c.war.contribution += 1; if (roll(50)) newsItem(c, "A scouting party was caught on " + P2.where + " before it could report back. " + cap(c.war.enemyName || "The enemy") + " is fighting blind on that front.", "WAR"); }
          return ["Nobody is reporting back from that scouting party.", "g"];
        } },
      { n: "Shadow them back to their camp", d: "Let them show you the thing worth knowing.", stat: "spd", dc: 45,
        go: (c, P2, x, ok) => {
          if (!ok) { const d = rr(6, 14); c.health = cl(c.health - d); return ["They doubled back and you had to fight your way clear. -" + d + " health.", "b"]; }
          if (c.war) { c.war.intel = true; P2.stand += 3; return ["You came back with where their camp is and how many are in it. The front has it by morning.", "g"]; }
          P2.stand += 5; return ["You found a camp nobody knew about. The Kage's office has sent people to ask why it is there.", "g"];
        } },
      { n: "Light the signal", d: "Safe, and the Kage's office takes it from here.", go: (c, P2) => (P2.stand += 2, ["The signal went up and a hunter team went out. Your part was done.", "n"]) },
    ] },
  { id: "caravan", w: () => 12,
    t: () => "A merchant caravan is stopped on the road below the ridge, and the men around it are not merchants.",
    o: [
      { n: "Drive them off", d: "There are more of them than there should be.", fight: () => ({ key: "thug", title: "Road bandit" }),
        go: (c, P2, x, ok) => {
          if (!ok) return ["They took two carts and ran. The merchants were shaken but whole.", "b"];
          P2.ryo += rr(8000, 25000); P2.stand += 3; folkBond(c, "merchant", 8);
          if (roll(55)) newsItem(c, "Bandits who stopped a caravan on " + P2.where + " were driven off by " + c.name + ". The merchants paid the reward twice over.", "THE ROAD");
          return ["They will not be back on this road. The merchants insisted on paying you.", "g"];
        } },
      { n: "Talk them down", d: "Make them decide the cargo is not worth it.", stat: "int", dc: 40,
        go: (c, P2, x, ok) => ok ? (P2.stand += 3, ["They looked at your headband for a long moment and decided the cargo was not worth it.", "g"]) : ["They took a cart and ran before you finished talking. Nobody was hurt.", "n"] },
    ] },
  { id: "missing", w: () => 12,
    mk: (c) => { const tiers = BOUNTY_TIERS.filter((t) => ENEMIES[t.key].lvl <= power(c) + 12); const t = pick(tiers.length ? tiers : BOUNTY_TIERS.slice(0, 1)); const v = pick(VILLAGES); return { name: randName(roll(50) ? "m" : "f"), rank: t.r, key: t.key, pay: rr(t.pay[0], t.pay[1]), from: villageExists(c, v.id) ? v.name : "the " + v.land }; },
    t: (c, x) => "Somebody is crossing at the old ford with their hood up. The face matches a page in the Bingo Book: " + x.name + ", " + x.rank + "-rank, formerly of " + x.from + ".",
    o: [
      { n: "Take them", d: "The bounty is on the page.", fight: (c, x) => ({ key: x.key, name: x.name, title: x.rank + "-rank missing-nin" }),
        go: (c, P2, x, ok) => {
          if (!ok) return [x.name + " got across and kept going.", "b"];
          P2.ryo += x.pay; P2.stand += 5; c.kills += 1;
          newsItem(c, x.name + ", " + x.rank + "-rank missing-nin formerly of " + x.from + ", was taken at " + P2.where + " by " + c.name + ". The bounty has been paid.", "BINGO BOOK");
          return [x.name + " is off the Bingo Book. +" + money(x.pay) + " bounty.", "g"];
        } },
      { n: "Track them and send word", d: "Let the hunter-nin do the rest.", stat: "int", dc: 40,
        go: (c, P2, x, ok) => ok ? (P2.stand += 3, ["You followed far enough to know where they are going and sent it on. The hunter-nin have it.", "g"]) : ["They lost you in the hills.", "b"] },
    ] },
  { id: "beast", w: () => 8,
    mk: () => pick(PATROL_BEASTS),
    t: (c, x) => "Something has been taking cattle from the farms along the line: " + x[1] + ".",
    o: [
      { n: "Put it down", d: "The farmers are not going to manage it.", fight: (c, x) => ({ key: "beast", name: x[0], title: "Border beast" }),
        go: (c, P2, x, ok) => {
          if (!ok) return ["It threw you into a ditch and went back to the hills.", "b"];
          P2.stand += 3; P2.ryo += rr(3000, 9000); c.stats.str = cl(c.stats.str + 2);
          if (roll(40)) newsItem(c, "The farms on " + P2.where + " have their cattle back. The " + x[0].toLowerCase() + " that had been taking them was dealt with by " + c.name + ".", "THE ROAD");
          return ["The farms have their cattle back. The farmers would not let you leave without paying.", "g"];
        } },
      { n: "Turn it with a genjutsu", d: "Convince it the valley belongs to something bigger.", stat: "gen", dc: 40,
        go: (c, P2, x, ok) => { if (ok) { c.stats.gen = cl(c.stats.gen + 2); P2.stand += 2; return ["It left convinced the valley was full of something bigger than it.", "g"]; } const d = rr(5, 12); c.health = cl(c.health - d); return ["It did not believe you. -" + d + " health.", "b"]; } },
      { n: "Track it back to its den", d: "See where it came from.", stat: "spd", dc: 40,
        go: (c, P2, x, ok) => { if (!ok) return ["It lost you in the rocks.", "n"]; const k = pick(["tai", "nin", "spd", "con"]); c.stats[k] = cl(c.stats[k] + 2); return ["It led you to an old training ground nobody has used in a century. You stayed a day.", "g"]; } },
    ] },
  { id: "courier", w: () => 10,
    t: () => "A courier on the wrong road, carrying a scroll with a seal that is almost right.",
    o: [
      { n: "Read the scroll", d: "Breaking a seal you do not know is a risk.", stat: "int", dc: 40,
        go: (c, P2, x, ok) => {
          if (!ok) { const d = rr(3, 8); c.health = cl(c.health - d); return ["The scroll burned itself the moment you broke the seal. -" + d + " health.", "b"]; }
          if (c.war) { c.war.intel = true; return ["Troop movements, in a code you can read. The front has their order of battle because of you.", "g"]; }
          P2.stand += 4; return ["It was a forgery of the Kage's own seal. Somebody is going to have a very bad week.", "g"];
        } },
      { n: "Detain them", d: "Couriers do not usually fight back.", fight: () => ({ key: "chunin", title: "Courier with a forged seal" }),
        go: (c, P2, x, ok) => {
          if (!ok) return ["This one fought back, and got away.", "b"];
          P2.stand += 6;
          if (!preVillage(c)) newsItem(c, "A courier carrying forged seals was stopped at " + P2.where + " by " + c.name + ". The Kage's office is not saying whose seals they were.", "THE VILLAGES");
          return ["Not a courier. The Kage's office took them off your hands without asking any questions.", "g"];
        } },
      { n: "Wave them through", d: "It is probably nothing.", go: () => ["You let it go. It was probably nothing.", "n"] },
    ] },
  { id: "skirmish", w: (c) => (c.war ? 18 : 0), ok: (c) => !!c.war,
    t: (c) => "A patrol from " + (c.war.enemyName || "the other side") + " has come over the same ridge as you. Both sides see each other at the same moment.",
    o: [
      { n: "Engage", d: "Before they get the high ground.", fight: (c) => ({ key: pick((c.war && c.war.pool) || eraOf(c).pool || ["chunin"]), title: "Patrol leader" }),
        go: (c, P2, x, ok) => {
          if (!ok || !c.war) return ["They held the ridge. You pulled your patrol back.", "b"];
          c.war.momentum = cl(c.war.momentum + rr(3, 6)); c.war.contribution += 1; c.kills += 1;
          if (roll(40)) newsItem(c, "A patrol clash on " + P2.where + " went " + c.war.side + "'s way. " + c.name + " led it.", "WAR");
          return ["The ridge is yours. Momentum " + c.war.momentum + "%.", "g"];
        } },
      { n: "Parley", d: "Two patrols, nobody's orders say fight.", stat: "int", dc: 45,
        go: (c, P2, x, ok) => { if (ok) { P2.stand += 3; if (c.war && roll(50)) c.war.intel = true; return ["Both patrols backed off. Their captain told you more than they meant to.", "g"]; } const d = rr(6, 14); c.health = cl(c.health - d); return ["Talking did not work. You got your people out. -" + d + " health.", "b"]; } },
      { n: "Pull back", d: "Not worth it today.", go: (c, P2) => (P2.stand -= 1, ["You gave them the ridge.", "n"]) },
    ] },
  { id: "pilgrims", w: () => 8,
    t: () => "A party of pilgrims has wandered off the road in the fog and is walking straight toward the old trap line.",
    o: [
      { n: "Guide them out through the fog", d: "It will take all night.", stat: "cha", dc: 30,
        go: (c, P2, x, ok) => { P2.stand += ok ? 4 : 1; return [ok ? "You walked them back to the road and down to the next town. They are still talking about you there." : "It took all night and you are soaked, but everybody got home.", ok ? "g" : "n"]; } },
      { n: "Mark the trap line and send them round", d: "Quick and safe.", go: (c, P2) => (P2.stand += 1, ["You marked the line and pointed them the long way round.", "n"]) },
    ] },
  { id: "seal", w: () => 6,
    t: () => "Somebody has tampered with the barrier seal on a boundary stone. The ink is still wet.",
    o: [
      { n: "Repair it yourself", d: "Fuinjutsu, under a deadline.", stat: "int", dc: 45,
        go: (c, P2, x, ok) => { if (ok) { c.stats.int = cl(c.stats.int + 1); P2.stand += 5; return ["The barrier is whole again, and you know which way whoever did it went.", "g"]; } const d = rr(8, 16); c.health = cl(c.health - d); return ["It went off in your hands. -" + d + " health.", "b"]; } },
      { n: "Mark it and report", d: "The sealing team can come out.", go: (c, P2) => (P2.stand += 2, ["The sealing team came out the next morning.", "n"]) },
    ] },
  { id: "rogue", w: (c) => 9,
    ok: (c) => power(c) >= 72 && patrolRogues(c).length > 0,
    mk: (c) => pick(patrolRogues(c)),
    t: (c, id) => NAMED[id].name + " is crossing " + "the line alone, at night, the way people do when they do not want to be seen.",
    o: [
      { n: "Confront them", d: "A name like that does not cross quietly by accident.", fight: (c, id) => ({ key: id, id }),
        go: (c, P2, id, ok) => { if (!ok) return [NAMED[id].name + " left you on the ground and kept walking.", "b"]; P2.stand += 10; return [NAMED[id].name + " will not be crossing anybody's border again.", "e"]; } },
      { n: "Shadow them", d: "Find out where they are going.", stat: "spd", dc: 55,
        go: (c, P2, id, ok) => {
          if (!ok) { const d = rr(10, 20); c.health = cl(c.health - d); return [NAMED[id].name + " knew you were there the whole time. -" + d + " health.", "b"]; }
          P2.stand += 6; newsItem(c, NAMED[id].name + " was tracked across " + P2.where + " by " + c.name + ". Every village has the route now.", "BINGO BOOK");
          return ["You followed them a day and a night and came back with the route.", "g"];
        } },
      { n: "Let them pass and report it", d: "Some fights are not yours to pick.", go: (c, P2) => (P2.stand += 1, ["You wrote down the time and the direction.", "n"]) },
    ] },
];

export function patrolRogues(c) {
  return livingRoster(c).filter((id) => (isAkatsukiId(id) || PATROL_ROGUES.includes(id)) && namedVillage(id) !== c.village && !isPlayerNamed(c, id));
}

export function patrolStart(c, L) {
  const pool = PATROL_ENC.filter((e) => (!e.ok || e.ok(c)) && e.w(c) > 0);
  const list = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const tot = pool.reduce((a, e) => a + e.w(c), 0);
    let r2 = Math.random() * tot; let pickI = 0;
    for (let j = 0; j < pool.length; j++) { r2 -= pool[j].w(c); if (r2 <= 0) { pickI = j; break; } }
    const e = pool.splice(pickI, 1)[0];
    list.push({ id: e.id, x: e.mk ? e.mk(c) : null });
  }
  c.patrol = { where: patrolWhere(c), step: 0, list, log: [], ryo: 0, stand: 0, done: false, year: c.year };
  P(L, "You took the patrol out along " + c.patrol.where + ".", "n");
}

export const patrolEnc = (c) => { const p = c.patrol; const it = p && p.list[p.step]; return it ? { it, e: PATROL_ENC.find((x) => x.id === it.id) } : null; };

/* resolve the option you chose at this stop. won is the result of a fight, if it was one */
export function patrolPick(c, L, oi, won) {
  const p = c.patrol; if (!p || p.done) return;
  const cur = patrolEnc(c); if (!cur || !cur.e) return;
  const o = cur.e.o[oi]; if (!o) return;
  const ok = o.fight ? !!won : o.stat ? roll(patrolOdds(c, o.stat, o.dc)) : true;
  const [t, k] = o.go(c, p, cur.it.x, ok);
  p.log.push({ t: o.n + ". " + t, k });
  P(L, t, k);
  p.step += 1;
  if (p.step >= p.list.length) patrolFinish(c, L);
}

export function patrolFinish(c, L) {
  const p = c.patrol; p.done = true;
  const pay = Math.round(rr(4000, 12000) * (1 + (c.rank || 1) * 0.35));
  c.ryo += pay + p.ryo;
  c.standing = cl(c.standing + p.stand);
  c.stats.cha = cl(c.stats.cha + 1); c.stats.spd = cl(c.stats.spd + 1);
  if (!c.dutyLog) c.dutyLog = {};
  c.dutyLog.border = (c.dutyLog.border || 0) + 1;
  c.patrols = (c.patrols || 0) + 1;
  if (c.patrols === 10) { addTitle(c, "Keeper of the Border"); newsItem(c, c.name + " has walked " + p.where + " ten times now. The people who live along it know the face.", "THE VILLAGES"); }
  p.paid = pay + p.ryo;
  P(L, "Patrol done: +" + money(pay + p.ryo) + (p.stand ? ", " + (p.stand > 0 ? "+" : "") + p.stand + " standing" : "") + ", +1 Chakra, +1 Speed.", "n");
}
