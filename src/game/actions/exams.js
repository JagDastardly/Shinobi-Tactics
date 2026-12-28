/* The graduation exam and the clan trials. The Chunin Exams are in systems/exams.js */
import { childhoodEnds } from "../systems/childhood.js";
import { TT, eraOf, newsItem, rankLabel } from "../data/shinobi.js";
import { vName2 } from "../world/incidents.js";
import { P, cl, makeTeam, roll } from "../core/helpers.js";
import { schooled } from "../systems/nature.js";
import { ask, provide } from "../systems/registry.js";

export function attemptStep(game) {
  const { attemptStep, quest, startBattle, c, setLog, commit, finishExam, setQuest } = game;
  const q = quest; const st = q.steps[q.step];
  if (st.battle) { startBattle(st.battle, { type: "exam", quest: q }, 0, st.n + ": " + st.d); return; }
  /* the third time you sit it, you know what is coming */
  const again = q.kind === "academy" ? Math.max(0, (c.gradFails || 0) - 1) * 20 : 0; const ok = roll(cl(45 + (c.stats[st.stat] - st.dc) * 2.4 + again, 10, 95));
  const passes = q.passes + (ok ? 1 : 0);
  const did = (q.did || []).concat([[st.n, ok]]); const L = [{ txt: st.n + ": " + (ok ? "passed." : "failed."), k: ok ? "g" : "b", age: c.age }];
  setLog((p) => [...p, ...L]);
  if (q.step + 1 >= q.steps.length) { commit((c2, L2) => finishExam(c2, L2, q.kind, passes, q.steps.length)); setQuest(null); }
  else setQuest({ ...q, step: q.step + 1, passes, did });
}

/* the headband, and the people that come with it */
export function graduate(c, L) {
  c.rank = 2; c.rankName = rankLabel(c, 2);
  P(L, TT(c, "gradPass"), "e");
  newsItem(c, c.name + " has graduated " + TT(c, "school") + " and been placed with a squad in " + vName2(c.village) + ".", "THE VILLAGES");
  if (c.squadLocked) P(L, "You were already placed. " + (c.squad ? c.squad.name : "Your cell") + " under " + (c.sensei ? c.sensei.name : "your sensei") + ".", "e"); else if (!ask("placeGenin", c, L)) makeTeam(c, L);
  if (c.look && c.look.hat === "none" && c.look.neck !== "band") c.look = { ...c.look, hat: "band" }; /* it can be taken off again under Appearance */
  childhoodEnds(c, L); schooled(c, L);
  c.pending = "specialty";
}
provide("graduate", graduate);
export function finishExam(game, c, L, kind, passes, total) {
  const { finishExam, setQuest, examNeed, spend } = game;
  setQuest(null);
  const need = examNeed(total || 3);
  if (kind === "academy") {
    spend(c);
    if (passes >= need) { if (!ask("lastExam", c, L)) graduate(c, L); } else { c.gradFails += 1; c.gradTry = c.year; c.stats.con = cl(c.stats.con + 3); P(L, eraOf(c).hideVillages ? "They carried you back. Another year before they let you near the line again." : "You passed " + passes + " of " + (total || 3) + ". Not enough. Another year in " + TT(c, "school") + ".", "b"); }
  } else {
    spend(c); c.examCooldown = 1;
    if (passes >= need) {
      c.rank = 3; c.rankName = rankLabel(c, 3); c.standing = cl(c.standing + 12);
      P(L, TT(c, "examPass"), "e");
      newsItem(c, c.name + " has passed " + TT(c, "exam") + " and been raised to Chunin in " + vName2(c.village) + ".", "THE VILLAGES");
    } else { c.standing = cl(c.standing - 3); P(L, "You washed out of " + TT(c, "exam") + ". Next year.", "b"); }
  }
}
