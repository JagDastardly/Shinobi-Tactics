/* The Proving Ground: practice, trials and the stair */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { ENEMIES } from "../data/shinobi.js";
import { P, power } from "../core/helpers.js";
import { PRACTICE, TRIALS, nameOf, openTrials, stairFoe, stairLevel, winText } from "../systems/proving.js";
import { GROUND } from "../combat/rules.js";
import { Modal, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";

const RULE = { nin: "no ninjutsu", gen: "no genjutsu", tai: "no taijutsu", heal: "no healing", item: "no items", guard: "no guarding" };
const ruleText = (r) => [r.turns ? "win within " + r.turns + " turns" : null, r.ck ? "start with " + Math.round(r.ck * 100) + "% chakra" : null, r.hp ? "start with " + Math.round(r.hp * 100) + "% health" : null, r.ground ? GROUND[r.ground].n.toLowerCase() + " throughout" : null].concat((r.ban || []).map((b) => RULE[b])).filter(Boolean).join(" · ");

export function startProving(game, kind, id) {
  const { setModal, startBattle, commit, spend, c } = game;
  if (kind !== "practice") { if (c.actions < 1) return; commit((x, L) => { spend(x); if (kind === "stair") P(L, "You started up the stair again.", "n"); }); }
  setModal(null);
  if (kind === "practice") startBattle(id, { type: "proving", kind }, 0, "Practice. Nobody gets hurt, and nothing counts.");
  if (kind === "trial") { const t = TRIALS.find((x) => x.id === id); startBattle(t.foe, { type: "proving", kind, id, lvl: t.lvl, rules: t.rules }, 0, t.n + ". " + t.d); }
  if (kind === "stair") startBattle(stairFoe(1), { type: "proving", kind, n: 1, lvl: stairLevel(1), rules: { solo: true } }, 0, "Step 1. They say there is a top. Nobody has said what is up there.");
}

export function provingModal(game) {
  const { modal, setModal, c, accent } = game;
  if (modal !== "proving") return null;
  const p = c.prove || { done: {}, best: 0 }; const done = p.done || {}; const open = openTrials(c); const tired = c.actions < 1;
  return (
    <Modal wide title="PRACTICE BATTLES" accent={accent} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">A square of packed earth behind the academy, and an old man with a bell. Losing here costs you nothing but the afternoon.</p>
      <div className="ar-acts" style={{ marginBottom: 12 }}><button className="ar-b" onClick={() => setModal("loadout")} style={{ background: T.panel2, border: "1px solid " + accent + "88", color: T.text }}>Battle Techniques</button><button className="ar-b" onClick={() => setModal("armoury")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Armoury</button></div>
      <div className="bt-lab" style={{ color: T.gold }}>THE STAIR</div>
      <Row label="Climb" sub={"One opponent after another, each stronger, with a third of your health back between them. " + (p.best ? "Your best is step " + p.best + "." : "You have not climbed it yet.") + (p.house > p.best ? " Your family's best is " + p.house + "." : "")} right={tired ? "Next year" : "1 action"} disabled={tired} onClick={() => startProving(game, "stair")} tone={T.gold} />
      <div className="bt-lab" style={{ color: T.dim, marginTop: 14 }}>TRIALS {Object.keys(done).length}/{TRIALS.length}</div>
      {TRIALS.slice(0, open).map((t) => <Row key={t.id} label={(done[t.id] !== undefined ? "✓ " : "") + t.n} sub={t.d + " " + nameOf(t.foe) + ", level " + grade(t.lvl) + "." + (ruleText(t.rules) ? " Rule: " + ruleText(t.rules) + "." : "") + (done[t.id] === undefined ? " Win: " + winText(t.win) + "." : "")} right={done[t.id] !== undefined ? "Again" : tired ? "Next year" : "1 action"} disabled={tired} onClick={() => startProving(game, "trial", t.id)} tone={done[t.id] !== undefined ? T.good : accent} />)}
      {open < TRIALS.length && <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm my-2">Pass one to see the next. There are {TRIALS.length - open} more.</p>}
      <div className="bt-lab" style={{ color: T.dim, marginTop: 14 }}>PRACTICE · FREE</div>
      {PRACTICE.map((k) => <Row key={k} label={ENEMIES[k].name} sub={"Level " + grade(ENEMIES[k].lvl) + ". " + (ENEMIES[k].lvl > power(c) + 18 ? "Far above you." : ENEMIES[k].lvl > power(c) + 4 ? "Above you." : ENEMIES[k].lvl < power(c) - 14 ? "Below you." : "About your level.")} right="Practise" onClick={() => startProving(game, "practice", k)} />)}
    </Modal>
  );
}
