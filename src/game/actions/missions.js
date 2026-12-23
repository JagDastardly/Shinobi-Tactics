/* actions/missions */
import { ENEMIES, NAMED } from "../data/shinobi.js";
import { landPayMult } from "../world/lands.js";
import { STORIES } from "../data/lore.js";
import { P, STAT_KEYS, cl, money, pick, rr } from "../core/helpers.js";
import { CANON_MISSIONS } from "../data/missions.js";


/* ---------- quests & battles ---------- */
/* an assigned mission runs in stages and ends with the name on the scroll */
export function startCanonMission(game, id) {
  const { startCanonMission, commit, setModal } = game;
  const m = CANON_MISSIONS.find((x) => x.id === id);
  if (!m) return;
  commit((c, L) => {
    c.canonRun = { id, stage: 0 };
    P(L, "The tower gave you this one by name. " + m.t + ": " + m.brief, "e");
  });
  setModal("canonmission");
}

export function canonBeat(game) {
  const { canonBeat, c, startBattle, setModal } = game;
  const run = c.canonRun; if (!run) return;
  const m = CANON_MISSIONS.find((x) => x.id === run.id); if (!m) return;
  const last = run.stage >= m.beats.length - 1;
  const who = last ? m.villain : run.stage === m.beats.length - 2 && m.second ? m.second : null;
  if (who && NAMED[who]) {
    startBattle(who, { type: "canon", id: m.id, stage: run.stage, named: who }, 0, m.beats[run.stage]);
  } else {
    startBattle(pick(["hunter", "chunin", "missing", "swordsman"].filter((x) => ENEMIES[x])) || "hunter",
      { type: "canon", id: m.id, stage: run.stage }, 0, m.beats[run.stage]);
  }
  setModal(null);
}

export function startMission(game, key) {
  const { startMission, commit, spend, setModal, setQuest } = game;
  const story = pick(STORIES[key]);
  if (story.noFight) {
    commit((c, L) => {
      spend(c);
      const pay = Math.round(rr(3500, 11000) * landPayMult(c)); c.ryo += pay; c.missions += 1; c.standing = cl(c.standing + 2);
      const k = pick(STAT_KEYS)[0]; c.stats[k] = cl(c.stats[k] + 1);
      P(L, story.t + ": " + story.i + " Done, badly paid. +" + money(pay), "g");
    });
    setModal(null); return;
  }
  setQuest({ type: "mission", key, story, phase: "brief" }); setModal(null);
}
