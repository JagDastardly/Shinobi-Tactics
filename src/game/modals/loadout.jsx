/* The techniques you bring, and how hard fights are */
import { deedOf, shortOf, together } from "../data/deeds.js";
import React from "react";
import { T } from "../core/theme.js";
import { MOVES, NC } from "../data/jutsu.js";
import { ROLES, rolesOf } from "../data/skillRoles.js";
import { CAT_ORDER, catInfo, catOf } from "../battle/skills.js";
import { EASE } from "../actions/battle.js";
import { levelOf } from "../core/practice.js";
import { Pips } from "./techniques.jsx";
import { bestLoad, fightable, loadOf, sigOf, yours } from "../combat/loadout.js";
import { rankLabel } from "../data/shinobi.js";
import { nextSlots, techSlots } from "../core/slots.js";
import { Modal } from "../ui/pieces.jsx";

/* the two ways a fight can be played */
export const COMBAT = {
  grid: { n: "Tactics", d: "A battlefield you can see. Move, face, take the high ground, and bring your squad." },
  duel: { n: "Classic duel", d: "One against one, from a menu. Quicker, and all about reading your opponent." },
};
export const CombatMark = ({ k, col }) => (
  <svg width="54" height="40" viewBox="0 0 54 40" aria-hidden style={{ flex: "none" }} fill="none" stroke={col} strokeWidth="1.4" strokeLinejoin="round">
    {k === "grid" ? [[27, 6], [16, 12], [38, 12], [27, 18], [5, 18], [49, 18], [16, 24], [38, 24], [27, 30]].map(([x, y], i) => <path key={i} d={"M" + x + " " + (y - 5) + "l10 5l-10 5l-10 -5z"} fill={i === 3 ? col : i === 1 ? col + "55" : "none"} />)
      : <><circle cx="14" cy="13" r="6" fill={col + "55"} /><circle cx="40" cy="13" r="6" /><path d="M5 34c0-9 18-9 18 0M31 34c0-9 18-9 18 0M24 20l6-6" /></>}
  </svg>
);

/* how fights are played, and how hard they are. Here, and under Options */
export function BattleOptions({ game }) {
  const { c, setC, accent } = game; return <><div className="bt-lab" style={{ color: T.text, marginTop: 14 }}>Battle Mode</div>
        <div className="ld-grid">{Object.entries(COMBAT).map(([k, m]) => { const on = (c.combat === "grid" ? "grid" : "duel") === k; return <button key={k} className="ld-row" data-combat={k} aria-pressed={on} onClick={() => setC((p) => ({ ...p, combat: k }))} style={{ background: on ? accent + "26" : T.panel, border: "1px solid " + (on ? accent : T.line), color: T.text }}><b>{m.n}</b><span style={{ color: T.soft }}>{m.d}</span></button>; })}</div>
        <div className="bt-lab" style={{ color: T.text, marginTop: 14 }}>Difficulty</div>
        <div className="ld-grid">{Object.entries(EASE).map(([k, [n, , d]]) => <button key={k} className="ld-row" aria-pressed={(c.fightEase || "std") === k} onClick={() => setC((p) => ({ ...p, fightEase: k }))} style={{ background: (c.fightEase || "std") === k ? accent + "26" : T.panel, border: "1px solid " + ((c.fightEase || "std") === k ? accent : T.line), color: T.text }}><b>{n}</b><span style={{ color: T.soft }}>{d}</span></button>)}</div></>;
}

export function loadoutModal(game) {
  const { modal, setModal, c, accent, setC, bt } = game;
  if (modal !== "loadout") return null;
  const load = loadOf(c), known = fightable(c), LOAD_MAX = techSlots(c), nx = nextSlots(c), S = sigOf(c);
  const put = (l) => setC((p) => ({ ...p, load: l }));
  const [out, setOut] = [c.loadOut || null, (n) => setC((p) => ({ ...p, loadOut: n }))];
  const swap = (n) => { if (load.includes(n)) { setOut(out === n ? null : n); return; } if (load.length < LOAD_MAX) { put(load.concat(n)); return; } if (out && load.includes(out)) { setC((p) => ({ ...p, load: load.map((x) => (x === out ? n : x)), loadOut: null })); } };
  const row = (n) => { const m = yours(c, n), lv = levelOf(c, n), on = load.includes(n), sel = out === n; const col = m.nature ? NC[m.nature] || T.gold : accent;
    return <button key={n} data-skill={n} data-move={JSON.stringify(m)} data-load={on ? "in" : "out"} aria-pressed={on} onClick={() => swap(n)} className="ld-row" style={{ background: sel ? T.gold + "26" : on ? col + "20" : T.panel, border: "1px solid " + (sel ? T.gold : on ? col + "88" : T.line), color: T.text, opacity: on || load.length < LOAD_MAX || out ? 1 : 0.6 }}>
      <b>{S && S.j === n && S.n ? S.n : n} <Pips lv={lv} col={col} /></b><span style={{ color: T.soft }}>{m.cost} chakra{m.pow && !["buff"].includes(m.kind) ? " · power " + (m.pow >= 900 ? "full" : m.pow) : ""}{(() => { const w = shortOf(deedOf(m)), l = w.length ? w.slice(0, 3) : rolesOf(m).map((r) => ROLES[r].t); return l.length ? " · " + l.join(", ") : ""; })()}</span></button>; };
  return (
    <Modal wide title="BATTLE TECHNIQUES" accent={accent} onClose={() => { setOut(null); setModal(null); }}>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">You bring {LOAD_MAX} techniques to a fight. Strike, guard, focus and movement are always there.{nx && nx.n > 0 ? " " + nx.n + " more at " + rankLabel(c, nx.rank) + "." : ""} {known.length <= LOAD_MAX ? "You know " + known.length + ", so all of them come with you." : out ? "Now choose what replaces " + out + "." : "Press one you have chosen, then the one to replace it with."}</p>
      <div className="bt-lab" style={{ color: T.text }}>Chosen {load.length}/{LOAD_MAX}</div>
      <div className="ld-grid">{load.map(row)}</div>
      {together(load).length > 0 && <div className="ld-with"><div className="bt-lab" style={{ color: T.text, marginTop: 12 }}>What goes together</div><ul style={{ color: T.soft }}>{together(load).map(([a, b, t]) => <li key={a + b}><b style={{ color: T.text }}>{a}</b> and <b style={{ color: T.text }}>{b}</b>. {t}</li>)}</ul></div>}
      {known.length > LOAD_MAX && <div className="ar-acts" style={{ margin: "10px 0" }}><button className="ar-b" onClick={() => put(bestLoad(c, []))} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>Choose for me</button></div>}
      {known.length > LOAD_MAX && CAT_ORDER.map((k) => { const l = known.filter((n) => !load.includes(n) && catOf(MOVES[n]).k === k); return l.length ? <div key={k}><div className="bt-lab" style={{ color: T.text, marginTop: 10 }}>{catInfo(k).n}</div><div className="ld-grid">{l.map(row)}</div></div> : null; })}
      {!bt && <BattleOptions game={game} />}
    </Modal>
  );
}
