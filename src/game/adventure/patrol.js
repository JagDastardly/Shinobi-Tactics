/* Border patrol */
import "../war/field.js"; /* load order: keep this line first */
import { VILLAGES } from "../data/villages.js";
import { ENEMIES, NAMED, eraOf, newsItem } from "../data/shinobi.js";
import { BOUNTY_TIERS, livingRoster, namedVillage } from "../world/named.js";
import { overBounty } from "../world/wanted.js";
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
export const PATROL_BEASTS = [["Border Boar", "a boar the size of a cart"], ["Ridge Bear", "a bear that takes cattle from the farms because it is easier than hunting"], ["Wall Serpent", "a snake as long as the outer wall"], ["Marked Wolf", "a pack of wolves, whose leader carries the mark of a summoner"]];

export const PATROL_ROGUES = ["zabuza", "kisame", "orochimaru", "kabuto", "hidan", "kakuzu", "deidara", "sasori", "itachi", "kimimaro", "guren", "koji", "delta", "konan", "hanzo"];

export function patrolWhere(c) {
  if (preVillage(c)) return "the edge of the " + myClanWord(c) + " lands";
  const nb = VILLAGES.filter((v) => v.id !== c.village && there(c, v.id) && !(c.razed || []).includes(v.name));
  return "the " + (nb.length ? pick(nb).land : "northern") + " border";
}

export const patrolOdds = (c, stat, dc) => cl(48 + ((c.stats[stat] || 0) - dc) * 1.8, 12, 94);

export const PATROL_ENC = [
  { id: "smugglers", w: () => 14,
    t: () => "A few men are leading mules down a side path in the dark, with very heavy loads. They look like smugglers.",
    o: [
      { n: "Stop them and search the loads", d: "There are six of them, and one of them knows how to fight.", fight: () => ({ key: "bandit", title: "Smuggler boss" }),
        go: (c, P2, x, ok) => ok ? (P2.ryo += rr(6000, 18000), P2.stand += 3, ["You stopped them, and found forbidden sealing tags in the loads. You were allowed to keep a part of them as a reward.", "g"]) : ["They got away in the dark, with most of the loads.", "b"] },
      { n: "Let them through and follow them to the buyer", d: "The buyer is more important than the loads.", stat: "int", dc: 40,
        go: (c, P2, x, ok) => {
          if (!ok) return ["You lost them at the river crossing.", "b"];
          P2.stand += 5; if (c.war) c.war.intel = true;
          newsItem(c, "A group of smugglers on " + P2.where + " has been caught, together with the people who bought from them. The Kage's office thanks " + c.name + ".", "THE ROAD");
          return ["You followed them for two days to a warehouse. The Kage's office knows the name of the buyer now.", "g"];
        } },
      { n: "Count them and report it", d: "Somebody else can take care of it.", go: (c, P2) => (P2.stand += 1, ["You wrote down when you had seen them, how many there were, and where they were going.", "n"]) },
    ] },
  { id: "scouts", w: (c) => (c.war ? 22 : 7),
    t: (c) => "There are the tracks of three people who have tried hard to leave none. They are on the way into the country" + (c.war ? " from " + (c.war.enemyName || "the enemy") + "'s side." : "."),
    o: [
      { n: "Follow and attack them", d: "Before they can tell anybody what they have seen.", fight: (c) => ({ key: "chunin", title: c.war && c.war.foeClan ? "Scout of the " + c.war.foeClan : "Enemy scout" }),
        go: (c, P2, x, ok) => {
          if (!ok) return ["They got away, and they know now where your patrols go.", "b"];
          P2.stand += 4;
          if (c.war) { c.war.momentum = cl(c.war.momentum + rr(2, 5)); c.war.contribution += 1; if (roll(50)) newsItem(c, "Three enemy scouts were caught on " + P2.where + " before they could report. " + cap(c.war.enemyName || "The enemy") + " knows less about that front now.", "WAR"); }
          return ["You caught all three of them, and nobody will hear what they have seen.", "g"];
        } },
      { n: "Follow them to their camp", d: "You could find out where the others are.", stat: "spd", dc: 45,
        go: (c, P2, x, ok) => {
          if (!ok) { const d = rr(6, 14); c.health = cl(c.health - d); return ["They noticed you, and you had to fight to get away. -" + d + " health.", "b"]; }
          if (c.war) { c.war.intel = true; P2.stand += 3; return ["You know where their camp is and how many of them there are. It will help your side at the front.", "g"]; }
          P2.stand += 5; return ["You found a secret camp in your own country. The Kage's office has sent people there.", "g"];
        } },
      { n: "Light the signal", d: "It is safe, and the Kage's office takes care of the rest.", go: (c, P2) => (P2.stand += 2, ["You lit the signal, and hunter-nin took care of the rest.", "n"]) },
    ] },
  { id: "caravan", w: () => 12,
    t: () => "A merchant caravan has been stopped on the road below you by armed men.",
    o: [
      { n: "Drive them off", d: "There are many of them.", fight: () => ({ key: "thug", title: "Road bandit" }),
        go: (c, P2, x, ok) => {
          if (!ok) return ["They got away with two carts. None of the merchants was hurt.", "b"];
          P2.ryo += rr(8000, 25000); P2.stand += 3; folkBond(c, "merchant", 8);
          if (roll(55)) newsItem(c, "Bandits who stopped a caravan on " + P2.where + " were driven off by " + c.name + ". The merchants paid double the reward out of gratitude.", "THE ROAD");
          return ["You drove them off, and the merchants wanted you to take a reward.", "g"];
        } },
      { n: "Talk to the robbers", d: "Tell them what will happen if they do not leave.", stat: "int", dc: 40,
        go: (c, P2, x, ok) => ok ? (P2.stand += 3, ["They saw your headband, believed you, and left.", "g"]) : ["They took a cart and ran. Nobody was hurt.", "n"] },
    ] },
  { id: "missing", w: () => 12,
    mk: (c) => { const known = (c.bounties || []).filter((b) => b.why && b.lvl <= power(c) + 12); if (known.length) return { ...pick(known) }; const tiers = BOUNTY_TIERS.filter((t) => ENEMIES[t.key].lvl <= power(c) + 12); const t = pick(tiers.length ? tiers : BOUNTY_TIERS.slice(0, 1)); const v = pick(VILLAGES); return { name: randName(roll(50) ? "m" : "f"), rank: t.r, key: t.key, pay: rr(t.pay[0], t.pay[1]), from: villageExists(c, v.id) ? v.name : "the " + v.land }; },
    t: (c, x) => "Somebody with a hood is crossing the river at the old ford. You know the face from the Bingo Book: " + x.name + ", " + x.rank + "-rank, once of " + x.from + "." + (x.why ? " " + x.why : ""),
    o: [
      { n: "Attack", d: "There is a bounty.", fight: (c, x) => ({ key: x.key, name: x.name, title: x.rank + "-rank missing-nin" }),
        go: (c, P2, x, ok) => {
          if (!ok) return [x.name + " beat you, and got across the river.", "b"];
          P2.ryo += x.pay; P2.stand += 5; c.kills += 1;
          overBounty(c, x, "dead"); c.bounties = (c.bounties || []).filter((b) => b.name !== x.name);
          newsItem(c, x.name + ", " + x.rank + "-rank missing-nin, once of " + x.from + ", has been killed at " + P2.where + " by " + c.name + ". The bounty has been paid.", "BINGO BOOK");
          return ["You killed " + x.name + ", and got the bounty of " + money(x.pay) + ".", "g"];
        } },
      { n: "Follow, and send a message", d: "The hunter-nin can do the rest.", stat: "int", dc: 40,
        go: (c, P2, x, ok) => ok ? (P2.stand += 3, ["You found out where the missing-nin is going, and the hunter-nin have taken over.", "g"]) : ["You lost the trail in the hills.", "b"] },
    ] },
  { id: "beast", w: () => 8,
    mk: () => pick(PATROL_BEASTS),
    t: (c, x) => "An animal has been killing cattle on the farms along the border: " + x[1] + ".",
    o: [
      { n: "Kill it", d: "The farmers cannot do it alone.", fight: (c, x) => ({ key: "beast", name: x[0], title: "Border beast" }),
        go: (c, P2, x, ok) => {
          if (!ok) return ["It threw you into a ditch and got away into the hills.", "b"];
          P2.stand += 3; P2.ryo += rr(3000, 9000); c.stats.str = cl(c.stats.str + 2);
          if (roll(40)) newsItem(c, "The farms on " + P2.where + " can let their cattle out again. The " + x[0].toLowerCase() + " that had been killing them has been dealt with by " + c.name + ".", "THE ROAD");
          return ["You killed it, and the farmers wanted you to take a reward.", "g"];
        } },
      { n: "Drive it away with a genjutsu", d: "Make it believe that something bigger lives here.", stat: "gen", dc: 40,
        go: (c, P2, x, ok) => { if (ok) { c.stats.gen = cl(c.stats.gen + 2); P2.stand += 2; return ["It believed you, and ran away. It will not come back.", "g"]; } const d = rr(5, 12); c.health = cl(c.health - d); return ["The genjutsu did not work, and it attacked you. -" + d + " health.", "b"]; } },
      { n: "Follow it to its den", d: "You could find out where it comes from.", stat: "spd", dc: 40,
        go: (c, P2, x, ok) => { if (!ok) return ["You lost it between the rocks.", "n"]; const k = pick(["tai", "nin", "spd", "con"]); c.stats[k] = cl(c.stats[k] + 2); return ["It led you to an old training ground that nobody had used for a hundred years. You stayed for a day, and have become a little better.", "g"]; } },
    ] },
  { id: "courier", w: () => 10,
    t: () => "You have stopped a messenger on the wrong road. The seal on the scroll looks wrong.",
    o: [
      { n: "Read the scroll", d: "It is dangerous to open a seal that you do not know.", stat: "int", dc: 40,
        go: (c, P2, x, ok) => {
          if (!ok) { const d = rr(3, 8); c.health = cl(c.health - d); return ["The scroll caught fire when you opened it. -" + d + " health.", "b"]; }
          if (c.war) { c.war.intel = true; return ["It is a secret message about where the enemy is sending its soldiers. It will help your side at the front.", "g"]; }
          P2.stand += 4; return ["The seal of the Kage on it is forged. The Kage's office is looking for the one who did it.", "g"];
        } },
      { n: "Arrest the messenger", d: "Messengers do not usually fight.", fight: () => ({ key: "chunin", title: "Courier with a forged seal" }),
        go: (c, P2, x, ok) => {
          if (!ok) return ["This one fought back, and got away.", "b"];
          P2.stand += 6;
          if (!preVillage(c)) newsItem(c, "Somebody who carried letters with a forged seal has been caught at " + P2.where + " by " + c.name + ". The Kage's office does not say whose seal it was.", "THE VILLAGES");
          return ["It was not a real messenger. The Kage's office has taken over the case, and is grateful to you.", "g"];
        } },
      { n: "Let the messenger go", d: "It is probably nothing.", go: () => ["You let the messenger go, and will not find out what was in the scroll.", "n"] },
    ] },
  { id: "skirmish", w: (c) => (c.war ? 18 : 0), ok: (c) => !!c.war,
    t: (c) => "A patrol from " + (c.war.enemyName || "the other side of the border") + " has come up the same hill as yours, and both of you have seen each other at the same moment.",
    o: [
      { n: "Engage", d: "Before they reach the top.", fight: (c) => ({ key: pick((c.war && c.war.pool) || eraOf(c).pool || ["chunin"]), title: "Patrol leader" }),
        go: (c, P2, x, ok) => {
          if (!ok || !c.war) return ["They won, and you had to go back with your people.", "b"];
          c.war.momentum = cl(c.war.momentum + rr(3, 6)); c.war.contribution += 1; c.kills += 1;
          if (roll(40)) newsItem(c, "The fight between two patrols on " + P2.where + " was won by " + c.war.side + ". " + c.name + " led the patrol.", "WAR");
          return ["The ridge is yours. Momentum " + c.war.momentum + "%.", "g"];
        } },
      { n: "Parley", d: "Neither patrol has an order to fight, so you can try to talk.", stat: "int", dc: 45,
        go: (c, P2, x, ok) => { if (ok) { P2.stand += 3; if (c.war && roll(50)) c.war.intel = true; return ["Both patrols went back without a fight. Their captain told you more than he had wanted to.", "g"]; } const d = rr(6, 14); c.health = cl(c.health - d); return ["They did not want to talk, and attacked you. You got your people out. -" + d + " health.", "b"]; } },
      { n: "Pull back", d: "It is not worth a fight.", go: (c, P2) => (P2.stand -= 1, ["You went back, and there was no fight.", "n"]) },
    ] },
  { id: "pilgrims", w: () => 8,
    t: () => "Pilgrims have lost their way in the fog, and are walking toward the traps at the border.",
    o: [
      { n: "Guide them out through the fog", d: "It will take all night.", stat: "cha", dc: 30,
        go: (c, P2, x, ok) => { P2.stand += ok ? 4 : 1; return [ok ? "You led them back to the road and to the next town. They are very grateful, and tell people about you." : "You got all of them out, but it took the whole night, and you are cold and wet.", ok ? "g" : "n"]; } },
      { n: "Put up signs, and send them another way", d: "Quick and safe.", go: (c, P2) => (P2.stand += 1, ["You put up signs, and showed them the way around the traps.", "n"]) },
    ] },
  { id: "seal", w: () => 6,
    t: () => "Somebody has changed the seal on a boundary stone. The ink is still wet.",
    o: [
      { n: "Repair it yourself", d: "You have to be quick.", stat: "int", dc: 45,
        go: (c, P2, x, ok) => { if (ok) { c.stats.int = cl(c.stats.int + 1); P2.stand += 5; return ["You repaired the seal, and found out which way the person had gone.", "g"]; } const d = rr(8, 16); c.health = cl(c.health - d); return ["The seal exploded while you were working on it. -" + d + " health.", "b"]; } },
      { n: "Mark it and report", d: "The sealing team can repair it.", go: (c, P2) => (P2.stand += 2, ["The sealing team repaired it the next morning.", "n"]) },
    ] },
  { id: "rogue", w: (c) => 9,
    ok: (c) => power(c) >= 72 && patrolRogues(c).length > 0,
    mk: (c) => pick(patrolRogues(c)),
    t: (c, id) => NAMED[id].name + " is crossing " + "the border alone at night, and does not want to be seen.",
    o: [
      { n: "Stop and question them", d: "Nobody that famous comes here at night without a reason.", fight: (c, id) => ({ key: id, id }),
        go: (c, P2, id, ok) => { if (!ok) return [NAMED[id].name + " beat you and went on.", "b"]; P2.stand += 10; return [NAMED[id].name + " has been beaten, and will not cross this border again.", "e"]; } },
      { n: "Follow in secret", d: "You could find out where they are going.", stat: "spd", dc: 55,
        go: (c, P2, id, ok) => {
          if (!ok) { const d = rr(10, 20); c.health = cl(c.health - d); return [NAMED[id].name + " had noticed you the whole time, and attacked you. -" + d + " health.", "b"]; }
          P2.stand += 6; newsItem(c, NAMED[id].name + " has been followed across " + P2.where + " by " + c.name + ". Every village knows the way now.", "BINGO BOOK");
          return ["You followed for a day and a night, and know the way now.", "g"];
        } },
      { n: "Report it", d: "This fight would be too dangerous.", go: (c, P2) => (P2.stand += 1, ["You reported when you had seen them, and where they were going.", "n"]) },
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
  const [t0, k] = o.go(c, p, cur.it.x, ok), t = o.fight && !ok && !/beat you|wounded you|threw you/.test(t0) ? "You lost the fight. " + t0 : t0;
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
  if (c.patrols === 10) { addTitle(c, "Keeper of the Border"); newsItem(c, c.name + " has been on patrol on " + p.where + " ten times now, and the people who live there know the face.", "THE VILLAGES"); }
  p.paid = pay + p.ryo;
  P(L, patrolSum(p), "n");
}
/* what a patrol has brought, in one or two sentences. Also on its page (modals/missions.jsx) */
export const patrolSum = (p) => "The patrol is over. You were paid " + money(p.paid || 0) + (p.stand > 0 ? ", and people think better of you" : p.stand < 0 ? ", and people think less of you" : "") + ". Your chakra and your speed have improved a little.";
