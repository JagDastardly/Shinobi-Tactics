/* Somebody with a name is on the ground in front of you, and what happens next is yours to say. Any fight that was not
   a killing from the start ends here: call beaten(), and the decision window in modals/quest.jsx does the rest.
     kill     they are dead. Whoever loved them may come for you
     take     to the Vault, if you can hold them that long
     teach    the technique they are known for: a beginning, that you then have to study (shown.js)
     press    what they know, and then the road. The organisation goes quiet for a while
     letgo    they walk away owing you, and people like that remember */
import { fit } from "../core/know.js";
import { canShow, show, sigOf } from "./shown.js";
import { provide } from "./registry.js";
import { P, STAT_KEYS, cl, money, pick, roll, rr } from "../core/helpers.js";
import { NAMED, killFeat, killNamed, newsItem } from "../data/shinobi.js";
import { isDead, namedVillage } from "../world/named.js";
import { isAkatsukiId, namedRank, vaultAdmit } from "../law/vault.js";
import { namedAge, lvlOf } from "../world/calendar.js";
import { remember } from "../world/memory.js";
import { namedName } from "../world/kagelines.js";

/* x: { id, how: how the histories would put a death, where } */
export function beaten(c, L, x) {
  if (!x || !NAMED[x.id] || isDead(c, x.id)) return;
  if (c.dilemma || c.watching) { beatenEnd(c, L, x, "letgo"); return; }
  c.dilemma = "beaten"; c.dilemmaCtx = { ...x };
}
export const holdOdds = (c, x) => cl(56 + ((c.stats.tai || 0) + (c.stats.int || 0)) * 0.24 - ((NAMED[x.id] || {}).lvl || 60) * 0.3, 20, 90);
export const talkOdds = (c, x) => cl(48 + (c.stats.gen || 0) * 0.2 + (c.stats.int || 0) * 0.28 - ((NAMED[x.id] || {}).lvl || 60) * 0.22, 15, 88);
/* somebody who has lost can be made to teach, if they are more afraid of you than they are proud. sig: what they would teach */
export const teaches = (c, x) => { const n = NAMED[(x || {}).id]; return n && n.sig && canShow(c, n.sig) && fit(c, n.sig) ? n.sig : null; };
export const forceOdds = (c, x) => Math.round(cl(talkOdds(c, x) - 14 + Math.min(12, (c.infamy || 0) * 0.12), 8, 72));
const quiet = (c, n) => { c.orgSuppressed = Math.max(c.orgSuppressed || 0, c.year + n); };
export function beatenEnd(c, L, x, how) {
  const n = NAMED[x.id]; if (!n) return; const nm = namedName(c, x.id), aka = isAkatsukiId(x.id);
  if (how === "kill") {
    c.kills += 1; killNamed(c, x.id, L, x.how || "was killed by " + c.name); killFeat(c, L, x.id);
    sigOf(c, L, x.id); return;
  }
  c.defeated = (c.defeated || []).concat([n.name]).filter((y, i, a) => a.indexOf(y) === i);
  if (how === "take") {
    if (roll(holdOdds(c, x))) {
      vaultAdmit(c, L, { name: n.name, named: x.id, from: namedVillage(x.id), rank: namedRank(c, x.id), pw: lvlOf(c, x.id), age: namedAge(c, x.id), crime: aka ? "membership of the Akatsuki" : "taken in the field" });
      const pay = rr(200000, 700000); c.ryo += pay; if (aka) quiet(c, rr(2, 4)); if (!c.rogue) c.standing = cl(c.standing + 10);
      P(L, "It took nine seals and two nights without sleep. " + nm + " is a prisoner in Tetsu now. It took nine seals and two nights without sleep to get them there. +" + money(pay), "e");
      newsItem(c, n.name + " has been taken alive by " + c.name + " and is on the road to Tetsu under seal.", "THE COURTS", true); return;
    }
    const d = rr(6, 14); c.health = Math.max(1, cl(c.health - d)); P(L, nm + " broke free on the way to the prison and attacked you. −" + d + " health.", "b"); remember(c, n.name, "You tried to put me in the Vault", -4); return;
  }
  if (how === "teach") {
    const sig = teaches(c, x); if (sig && roll(forceOdds(c, x))) { show(c, L, sig, n.name, nm + " showed you slowly, twice, with your blade at their throat."); remember(c, n.name, "You made me teach you", -3); return; }
    const d = rr(8, 18); c.health = Math.max(1, cl(c.health - d)); P(L, nm + " tricked you: the technique that they taught you exploded in your hands, and they escaped. −" + d + " health.", "b"); remember(c, n.name, "You tried to make me teach you", -4); return;
  }
  if (how === "press") {
    if (roll(talkOdds(c, x))) { if (aka) quiet(c, rr(3, 6)); c.stats.int = cl(c.stats.int + 2); if (!c.rogue) c.standing = cl(c.standing + 7); P(L, nm + " told you about two safe houses and gave you a name, so you let them go, as you had promised." + (aka ? " Both houses were given up by the end of the week." : ""), "g"); }
    else P(L, nm + " told you a story about a warehouse, and it was a lie.", "n");
    remember(c, n.name, "You asked, and you let me go", 1); return;
  }
  c.mercy = (c.mercy || 0) + 1; c.spared = (c.spared || []).filter((s) => s.id !== x.id).concat([{ id: x.id, y: c.year }]).slice(-20); remember(c, n.name, "You let me walk away", 5);
  if (n.sig && canShow(c, n.sig) && fit(c, n.sig) && roll(25)) show(c, L, n.sig, n.name, nm + " showed you how it begins, and left.");
  else { const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + rr(1, 3)); P(L, nm + " got up, looked at you for a while and left without " + pick(["their hat", "saying a word", "any thanks"]) + ".", "n"); }
}
/* people who owe you do not come to your door */
export const owes = (c, id) => (c.spared || []).some((s) => s.id === id && c.year - s.y <= 10);
provide("owes", owes);
