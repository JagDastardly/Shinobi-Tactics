/* Clan wars: prisoners, spoils and terms */
import "../world/legacy.js"; /* load order: keep this line first */
import { NAMED, freshName, killFeat, killFolk, killNamed, newsItem, setClanHead } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { chron } from "../world/chronicle.js";
import { vendettaStart } from "../world/consequences.js";
import { remember, rememberVillage } from "../world/memory.js";
import { occupationCarry } from "../war/warroom.js";
import { trustOf } from "../world/minds.js";
import { addTitle, cap } from "../world/kagelines.js";
import { focusFoe, foeWill, joinList, liveFoes, lowerName } from "../war/greatwars.js";
import { vName2 } from "../world/incidents.js";
import { buildClanMembers } from "../world/village.js";
import { P, cl, money, pick, roll, rr } from "../core/helpers.js";



/* ============================================================
   12.0.2 — TAKEN ALIVE
   A beaten enemy does not have to die. Take the head of a clan, a
   champion or an army's commander alive, take prisoners off their
   outposts, and then decide what they are worth: a ransom, a peace,
   a sworn sword, a public example, or a debt of mercy.
   ============================================================ */
export const PRISONER_VAL = { head: 420000, champion: 180000, commander: 220000, captain: 150000, fighter: 45000 };

export const PRISONER_KIND = { head: "head of the clan", champion: "champion", commander: "army commander", captain: "war captain", fighter: "fighter" };

export const prisonerSide = (x) => x.clan || x.vid || null;

export const prisonerWhose = (x) => (x.clan ? "the " + x.clan : x.vid ? vName2(x.vid) : "the enemy");

export function prisonerFoe(c, x) { const w = c.war; return w ? (w.foes || []).find((f) => !f.out && f.key === prisonerSide(x)) || null : null; }

export function prisonerTake(c, L, p) {
  if (!c.prisoners) c.prisoners = [];
  if (c.prisoners.some((x) => x.name === p.name && !x.done)) return null;
  const x = { ...p, y: c.year, by: c.name, done: null, fate: null, tries: 0 };
  c.prisoners.push(x);
  if (x.id && NAMED[x.id]) c.held = (c.held || []).filter((y) => y !== x.id).concat([x.id]);
  x.root = chron(c, { cat: "war", big: x.kind === "head" || x.kind === "commander", line: c.name, txt: x.name + (x.title ? ", " + x.title + "," : "") + " is taken alive by " + c.name + (x.war ? " during " + lowerName(x.war) : "") + "." });
  remember(c, x.name, "You took me alive when you could have killed me", -1);
  const f = prisonerFoe(c, x);
  if (f) f.will = cl(foeWill(f) - (x.kind === "head" ? 25 : x.kind === "commander" ? 12 : x.kind === "champion" ? 10 : 4));
  const ph = c.phil || (c.phil = {}); ph.mercy = cl((ph.mercy || 0) + 3, -100, 100);
  if (c.prisoners.length > 40) c.prisoners = c.prisoners.filter((y) => !y.done || c.year - y.done < 30).slice(-40);
  return x;
}

export function prisonerFree(c, x) { if (x.id) c.held = (c.held || []).filter((y) => y !== x.id); }

/* the war ends because you handed back the one person they could not do without */
export function prisonerPeace(c, L, x) {
  const w = c.war; const f = prisonerFoe(c, x); if (!w || !f) return false;
  if (x.kind === "fighter") return false;
  /* a clan head is worth a peace. anybody less is worth one only if they were already tired of it */
  if (x.kind !== "head") {
    const odds = cl(85 - foeWill(f), 10, 85);
    if (!roll(odds)) { P(L, cap(f.name) + " would not sign for " + x.name + ". They want them back, just not that much. (" + Math.round(odds) + "%; the less fight they have left, the likelier.)", "n"); remember(c, x.name, "My own people would not trade for me", -1); return "refused"; }
  }
  f.out = true; f.peace = true;
  if (!c.pacts) c.pacts = {};
  c.pacts[f.key] = c.year + rr(8, 15);
  const txt = cap(f.name) + " signs for " + x.name + ". " + cap(prisonerWhose(x)) + " leave " + lowerName(w.name) + " and swear not to come back across the line until " + c.pacts[f.key] + ".";
  chron(c, { cat: "war", big: true, line: c.name, cause: x.root, txt });
  newsItem(c, txt, "WAR", true);
  P(L, "You handed " + x.name + " back across the line. " + cap(f.name) + " signed the same afternoon.", "e");
  c.standing = cl((c.standing || 0) + 8);
  if (!liveFoes(w).length) {
    if (w.room && typeof occupationCarry === "function") occupationCarry(c);
    chron(c, { cat: "war", big: true, line: c.name, txt: w.name + " ends at the exchange, not on the field." });
    addTitle(c, "Ended " + w.name + " with a prisoner");
    c.war = null;
  } else focusFoe(w, 0);
  return true;
}

export function prisonerAct(c, L, i, act) {
  const x = (c.prisoners || [])[i]; if (!x || x.done) return;
  const whose = prisonerWhose(x);
  const ph = c.phil || (c.phil = {});
  const done = (fate) => { prisonerFree(c, x); x.done = c.year; x.fate = fate; };
  if (act === "ransom") {
    const v = Math.round((PRISONER_VAL[x.kind] || 60000) * (0.8 + Math.random() * 0.5));
    c.ryo += v; done("ransomed");
    remember(c, x.name, "You sold me back to my own people", -1);
    const f = prisonerFoe(c, x); if (f) f.will = cl(foeWill(f) + 4);
    chron(c, { cat: "war", line: c.name, cause: x.root, txt: whose.charAt(0).toUpperCase() + whose.slice(1) + " pay " + money(v) + " to get " + x.name + " back from " + c.name + "." });
    P(L, cap(whose) + " paid " + money(v) + " for " + x.name + ". The money came in a lacquered box, counted twice.", "g");
  } else if (act === "exchange") {
    const r = prisonerPeace(c, L, x);
    if (r === true) { done("exchanged for peace"); remember(c, x.name, "You traded me for a peace, and kept your word", 3); }
    else if (!r) P(L, x.kind === "fighter" ? "Nobody signs a peace for one fighter. Ransom them, or keep them." : "There is no war with " + whose + " to trade " + x.name + " for.", "n");
  } else if (act === "recruit") {
    const odds = cl(22 + (c.standing || 0) / 4 + (trustOf(c, x.name).v - 50) / 2 - (x.kind === "head" ? 18 : 0) + (c.year - x.y) * 4, 5, 85);
    if (roll(odds)) {
      done("sworn to you");
      remember(c, x.name, "I swore to you, and meant it", 6);
      if (x.kind === "head" && x.clan) {
        if (c.rule && !c.rule.allies.includes(x.clan)) c.rule.allies.push(x.clan);
        const f = prisonerFoe(c, x); if (f) { f.out = true; f.peace = true; }
        if (c.war && !liveFoes(c.war).length) { chron(c, { cat: "war", big: true, line: c.name, txt: c.war.name + " ends when " + x.name + " swears the " + x.clan + " to " + c.name + "." }); c.war = null; }
        newsItem(c, x.name + ", head of the " + x.clan + ", has sworn the clan to " + c.name + " from inside a cell. The " + x.clan + " fight under your banner now.", "THE COURTS", true);
      } else if (c.clan && c.clan !== "Civilian-born" && c.clanMembers) {
        const r = c.clanMembers[c.clan] || (c.clanMembers[c.clan] = buildClanMembers(c.clan));
        r.push({ name: x.name, role: "Warrior", alive: true, pw: rr(35, 60), sworn: x.clan || x.vid || true });
      }
      chron(c, { cat: "war", big: x.kind === "head", line: c.name, cause: x.root, txt: x.name + ", once of " + whose + ", swears to fight for " + c.name + "." });
      P(L, x.name + " knelt, and meant it. They fight for you now.", "e");
    } else {
      remember(c, x.name, "You asked me to betray my own people", -3);
      P(L, x.name + " spat on the floor of the cell. Not yet. Maybe not ever. (" + Math.round(odds) + "% this time; it gets likelier the longer they are held and the more they trust you.)", "n");
    }
  } else if (act === "release") {
    done("released");
    c.standing = cl((c.standing || 0) + 4); ph.mercy = cl((ph.mercy || 0) + 10, -100, 100);
    remember(c, x.name, "You let me go for nothing", 6);
    if (x.vid) rememberVillage(c, x.vid, c.name + " let one of ours go", 3);
    const f = prisonerFoe(c, x); if (f) f.will = cl(foeWill(f) - 6);
    chron(c, { cat: "war", line: c.name, cause: x.root, txt: c.name + " lets " + x.name + " walk home to " + whose + ", asking nothing." });
    P(L, "You opened the door and pointed. " + x.name + " looked back twice on the way out.", "g");
  } else if (act === "execute") {
    done("executed");
    if (x.id && NAMED[x.id] && !isDead(c, x.id)) killNamed(c, x.id, L, "was executed as a prisoner of " + c.name);
    else killFolk(c, x.name);
    c.kills += 1; c.infamy = cl((c.infamy || 0) + 10); ph.mercy = cl((ph.mercy || 0) - 14, -100, 100);
    const f = prisonerFoe(c, x); if (f) f.will = cl(foeWill(f) + (x.kind === "head" ? -15 : 6));
    if (x.kind === "head" || x.id) vendettaStart(c, L, x.name, "the execution of " + x.name + " as a prisoner", x.kind === "head" ? 70 : 50);
    chron(c, { cat: "deaths", big: x.kind === "head", line: c.name, cause: x.root, txt: x.name + (x.title ? ", " + x.title + "," : "") + " is executed as a prisoner of " + c.name + "." });
    P(L, "You had " + x.name + " executed where " + whose + " could see it. It was meant as a message and it was read as one.", "b");
  }
}

export function prisonerTick(c, L) {
  (c.prisoners || []).forEach((x) => {
    if (x.done) return;
    if (x.id && isDead(c, x.id)) { x.done = c.year; x.fate = "died in your cells"; return; }
    const f = prisonerFoe(c, x);
    if (f) f.will = cl(foeWill(f) - (x.kind === "head" ? 4 : 1));
    /* their people come for them */
    if (roll(x.kind === "head" ? 16 : x.kind === "fighter" ? 5 : 9)) {
      x.tries += 1;
      if (roll(40)) {
        prisonerFree(c, x); x.done = c.year; x.fate = "escaped";
        remember(c, x.name, "You kept me in a cell for " + Math.max(1, c.year - x.y) + " years", -4);
        chron(c, { cat: "war", big: x.kind === "head", cause: x.root, txt: prisonerWhose(x).charAt(0).toUpperCase() + prisonerWhose(x).slice(1) + " break " + x.name + " out of " + c.name + "'s hold in the night." });
        if (!c.watching) P(L, x.name + " is gone. " + cap(prisonerWhose(x)) + " came for them in the night, and this time they got through.", "b");
      } else {
        chron(c, { cat: "war", cause: x.root, txt: "An attempt by " + prisonerWhose(x) + " to free " + x.name + " fails at the gate." });
        if (!c.watching) P(L, "Somebody came for " + x.name + " in the night. They did not get to the cell.", "n");
      }
    }
  });
}

/* after a fight you won: they are on the ground, and it is your call */
export function beatenKill(c, L, x) {
  const w = c.war;
  c.kills += 1;
  if (x.kind === "head" && w) {
    const f = (w.foes || []).find((f2) => f2.key === x.clan);
    if (x.id && NAMED[x.id] && !isDead(c, x.id)) { killNamed(c, x.id, L, "was killed in single combat by " + c.name + " in front of both war bands"); killFeat(c, L, x.id); }
    const nh = setClanHead(c, x.clan);
    w.leaderName = nh; if (f) { f.leaderName = nh; f.leaderId = null; }
    addTitle(c, "Killed " + x.name);
    P(L, "You killed " + x.name + " where they lay. " + nh + " has the clan now.", "e");
    newsItem(c, x.name + ", head of the " + x.clan + ", was killed in single combat by " + c.name + ". " + nh + " has taken the clan.", "OBITUARIES", true);
  } else if (x.kind === "commander" && w && w.room) {
    const a = ((w.room.foes || {})[x.foeKey] || []).find((y) => y.cmd && y.cmd.name === x.name);
    if (x.id && NAMED[x.id] && !isDead(c, x.id)) { killNamed(c, x.id, L, "was killed commanding at the front by " + c.name); killFeat(c, L, x.id); }
    else killFolk(c, x.name);
    if (a) { a.cmd = { name: freshName(c, x.clan || null), id: null, traits: ["Cautious"] }; a.morale = cl(a.morale - 20); }
    P(L, "You finished it. The " + (a ? a.n : "enemy army") + " has a new commander by nightfall, and a worse one.", "e");
  } else {
    if (x.id && NAMED[x.id] && !isDead(c, x.id)) { killNamed(c, x.id, L, "was killed in single combat with " + c.name + " on the front line"); killFeat(c, L, x.id); }
    else killFolk(c, x.name);
    P(L, "You finished " + x.name + ". Their side watched you do it.", "e");
  }
}

export function beatenTake(c, L, x) {
  const w = c.war;
  if (x.kind === "head" && w) {
    const f = (w.foes || []).find((f2) => f2.key === x.clan);
    const nh = freshName(c, x.clan);
    if (c.clanHeads) c.clanHeads[x.clan] = nh;
    w.leaderName = nh; if (f) { f.leaderName = nh; f.leaderId = null; }
    prisonerTake(c, L, x);
    addTitle(c, "Took " + x.name + " alive");
    P(L, "You bound " + x.name + "'s hands in front of both war bands and walked them back through your own line. " + nh + " holds the " + x.clan + " until they come home, if they come home.", "e");
    newsItem(c, x.name + ", head of the " + x.clan + ", was beaten in single combat by " + c.name + " and taken alive. " + nh + " holds the clan while they are a prisoner.", "WAR", true);
  } else if (x.kind === "commander" && w && w.room) {
    const a = ((w.room.foes || {})[x.foeKey] || []).find((y) => y.cmd && y.cmd.name === x.name);
    if (a) { a.cmd = { name: freshName(c, x.clan || null), id: null, traits: ["Cautious"] }; a.morale = cl(a.morale - 25); a.org = cl((a.org || 70) - 15); }
    prisonerTake(c, L, x);
    P(L, "You brought " + x.name + " back through the line alive. The " + (a ? a.n : "enemy army") + " woke up without its commander.", "e");
  } else {
    prisonerTake(c, L, x);
    P(L, "You took " + x.name + " alive. They will be worth more to you breathing.", "e");
  }
}

export function beatenOffer(c, L, x) {
  if (c.dilemma || c.watching) { beatenKill(c, L, x); return; }
  c.dilemma = "takealive"; c.dilemmaCtx = x;
}

/* raid their outposts for prisoners */
export function takeCaptives(c, L) {
  const w = c.war; if (!w) return;
  const f = (w.foes || [])[w.active] || liveFoes(w)[0]; if (!f) return;
  if (!roll(cl(34 + c.stats.spd * 0.35 + c.stats.int * 0.35, 10, 90))) { const d = rr(8, 22); c.health = cl(c.health - d); P(L, "The outpost was waiting for you. You came back with nobody and " + d + " less health.", "b"); return; }
  const clan = f.kind === "clan" ? f.key : null;
  const roster = clan && c.clanMembers ? (c.clanMembers[clan] || (c.clanMembers[clan] = buildClanMembers(clan))) : null;
  const n = rr(1, 2); const got = [];
  for (let i = 0; i < n; i++) {
    const live = roster ? roster.filter((m) => m.alive && m.role !== "Clan Head" && !(c.prisoners || []).some((p) => p.name === m.name && !p.done)) : [];
    const m = live.length ? pick(live) : null;
    const name = m ? m.name : freshName(c, clan);
    if (m) m.alive = false;
    const x = prisonerTake(c, L, { kind: m && /Captain/.test(m.role) ? "captain" : "fighter", name, clan, vid: f.kind === "village" ? f.key : null, title: m ? m.role + " of the " + clan : "a " + (clan ? clan : vName2(f.key)) + " fighter", war: w.name });
    if (x) got.push(name);
  }
  w.momentum = cl(w.momentum + rr(4, 8)); w.contribution += 1;
  P(L, "You hit their outpost at " + (f.front || w.front) + " before dawn and came back with " + joinList(got) + " in ropes. Momentum " + w.momentum + "%.", "g");
}
