/* What comes of an exam: a headband, a rank, or another year. The days themselves are in systems/trials.js and systems/chuninExam.js */
import { childhoodEnds } from "../systems/childhood.js";
import { TT, eraOf, newsItem, rankLabel } from "../data/shinobi.js";
import { vName2 } from "../world/incidents.js";
import { P, cl, makeTeam } from "../core/helpers.js";
import { schooled } from "../systems/nature.js";
import { ask, provide } from "../systems/registry.js";

/* the headband, and the people that come with it */
export function graduate(c, L) {
  c.rank = 2; c.rankName = rankLabel(c, 2);
  P(L, TT(c, "gradPass"), "e");
  newsItem(c, eraOf(c).hideVillages ? c.name + " has come back from a first battle, and fights for the " + (c.clan && c.clan !== "Civilian-born" ? c.clan : "band") + " from now on." : c.name + " has graduated from " + TT(c, "school") + " and been placed with a squad in " + vName2(c.village) + ".", "THE VILLAGES");
  if (c.squadLocked) P(L, "You were already placed. " + (c.squad ? c.squad.name : "Your cell") + " under " + (c.sensei ? c.sensei.name : "your sensei") + ".", "e"); else if (!ask("placeGenin", c, L)) makeTeam(c, L);
  if (c.look && c.look.hat === "none" && c.look.neck !== "band") c.look = { ...c.look, hat: "band" }; /* it can be taken off again under Appearance */
  childhoodEnds(c, L); schooled(c, L);
  c.pending = "specialty";
}
provide("graduate", graduate);
/* passes of total, and two of three are enough. day: which of the days in systems/trials.js it was, and who was there */
export function finishExam(game, c, L, kind, passes, total, day) {
  const { setQuest, spend } = game, D = day || {}, need = Math.min(2, total || 3);
  setQuest(null); spend(c);
  if (kind === "academy") {
    if (passes >= need) { if (!ask("lastExam", c, L)) graduate(c, L); return; }
    c.gradFails += 1; c.gradTry = c.year; c.stats.con = cl(c.stats.con + 3); P(L, D.kind === "first" ? D.V + " does not take you along again before next year." : "You passed " + ["none", "one"][passes] + " of the three parts, and stay in " + TT(c, "school") + " for another year. You have learned something from it: your Control is better.", "b"); return;
  }
  c.examCooldown = 1;
  if (passes >= need) {
    c.rank = 3; c.rankName = rankLabel(c, 3); c.standing = cl(c.standing + 12);
    P(L, TT(c, "examPass"), "e"); ask("vestNow", c, 3);
    newsItem(c, c.name + " has passed " + TT(c, "exam") + " and is " + (/^[AEIOU]/.test(c.rankName) ? "an " : "a ") + c.rankName + (eraOf(c).hideVillages ? " now." : " of " + vName2(c.village) + " now."), "THE VILLAGES");
  } else { c.standing = cl(c.standing - 3); P(L, D.kind === "head" ? D.H + " did not make you a Warrior. " + D.against + (/ and /.test(D.against) ? " were" : " was") + " against it. You can try again next year." : "You were not promoted in " + TT(c, "exam") + ". You can try again next year.", "b"); }
}
