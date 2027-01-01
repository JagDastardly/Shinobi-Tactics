/* The Eight Gates in a fight: one button for each of them, in the duel (screens/battleMenu.jsx) and on the field (screens/tactics.jsx).
   A button says what the Gate gives, what it costs this very body, and which techniques need it. What is open has its sign filled in.
     <GateTable c />                     all eight on the page of hidden arts
     <GateLadder f match open shut duel />    duel: one against one, without a field   f: who it is (a fighter of combat/core.js)   match: a fight that both sides want to walk away from   open(n), shut(): what happens
   The old signs stand for the Gates since long before there were any ninja: open, rest, life, wound, limit, view, surprise, death */
import React from "react";
import { T, THEME } from "../core/theme.js";
import { LEVELS, levelOf } from "../core/practice.js";
import { MOVES } from "../data/jutsu.js";
import { GATE } from "../data/gates.js";
import { gateAtk, gateOf, mayOpen, priceOf, strain, weakFor } from "../combat/gates.js";
import { Sure } from "./pieces.jsx";

/* the color of what comes off a body: green for the first six, blue for the seventh, red for the last one (ui/gateLook.js has the same) */
const LIGHT = { a: "#2f7d4f", b: "#1f7a78", c: "#2b62a8", d: "#a3261f" }, DARK = { a: "#62c98a", b: "#4fc4bd", c: "#6aa8f0", d: "#f0685a" };
export const gateColor = (n) => (THEME.light ? LIGHT : DARK)[n > 7 ? "d" : n > 6 ? "c" : n > 5 ? "b" : "a"];
const SHORT = ["", "", "rest once a fight", "one tile further", "breaks guards", "you act sooner", "what you hit burns", "nothing stops you", "nothing brings you down"];
/* in a duel there are no tiles */
const extra = (n, duel) => (duel && n === 3 ? "harder to hit" : SHORT[n]);
const hits = (f, n) => { const a = gateAtk(f, n); return a >= 2 ? Math.round(a * 10) / 10 + " times as hard" : Math.round((a - 1) * 100) + "% harder"; };
const turns = (n) => (n === 1 ? "one turn" : n + " turns");

export function GateLadder({ f, match, open, shut, duel }) {
  const at = gateOf(f), most = f.gates || 0, list = GATE.slice(1).map((G, i) => [i + 1, G]).filter(([n]) => n <= most || (n === 8 && most >= 7));
  return <>
    {at > 0 && at < 8 && <div className="bt-skill gt-shut" data-gate="0" data-hint={"Close your Gates|They stop costing you health. Your body pays for it all the same: you are weak for " + turns(weakFor(f, at)) + ", and your hits land at about half strength. If you wait until your body cannot hold them anymore, it is the same."}>
      <button type="button" className="bt-skill-b" onClick={shut} style={{ background: T.panel, border: "1px solid " + T.bad + "88", color: T.text }}><span className="bt-skill-n">Close Your Gates</span><span className="bt-skill-s" style={{ color: T.soft }}>−{Math.min(f.hp - 1, Math.round(f.max * GATE[at].shut[0]))} HP, and weak for {turns(weakFor(f, at))}</span></button></div>}
    {list.map(([n, G]) => {
      const no = mayOpen(null, f, n, match), on = at >= n, col = gateColor(n), now = priceOf(f, n), each = strain(f, n), dim = !!no && !on;
      const face = <><span className="gt-sign" aria-hidden style={{ color: on ? "#fffdf4" : dim ? T.dim : col, background: on ? col : "transparent", border: "1.5px solid " + (dim ? T.line : col) }}>{G.mark}</span><span className="gt-words"><span className="bt-skill-n">{G.g}</span>
        <span className="bt-skill-s" style={{ color: T.soft }}>{at === n ? (G.last ? turns(f.formLeft) + " left" : "open, HP −" + each + " a turn") : on ? "open" : no ? no : G.last ? "once in a life" : (now ? "HP −" + now + ", −" + each + " a turn" : "HP −" + each + " a turn")}</span>
        <span className="bt-skill-t" style={{ color: dim ? T.dim : col }}>{hits(f, n)}{SHORT[n] ? ", " + extra(n, duel) : ""}</span>
        {G.arts.length > 0 && <span className="bt-skill-t" style={{ color: dim ? T.dim : T.text }}>{G.arts.join(" and ")}</span>}
        {G.years && !on ? <span className="bt-skill-t" data-toll style={{ color: T.bad }}>{"A year of life every " + Math.round(1 / G.years) + " times"}</span> : null}</span></>;
      const style = { background: on ? col + "1f" : T.panel, border: "1px solid " + (on || !dim ? col + (on ? "" : "77") : T.line), color: dim ? T.dim : T.text };
      return <div key={n} className="bt-skill" data-gate={n} data-skill={G.g} data-move={JSON.stringify(MOVES[G.g])}>{G.last && !on && !no
        ? <Sure className="bt-skill-b gt-b" data-last="gate8" onSure={() => open(n)} style={style} ask={<span className="gt-words"><span className="bt-skill-n">Open the eighth Gate?</span><span className="bt-skill-s">You have four turns. Hardly anybody has ever lived through it. Press again</span></span>}>{face}</Sure>
        : <button type="button" className={"bt-skill-b gt-b" + (dim ? " is-off" : "")} aria-disabled={on || !!no} aria-pressed={on} onClick={() => { if (!on && !no) open(n); }} style={style}>{face}</button>}</div>;
    })}
  </>;
}

/* the same eight on the page of hidden arts, to read up on: what each of them is worth to you, and how well you hold it */
export function GateTable({ c }) {
  const most = Math.min(7, c.gates || 0), f = { max: 100, gates: most, gateUps: {} };
  return <div className="gt-all">{GATE.slice(1).map((G, i) => { const n = i + 1, can = n <= most, next = n === 8 && most >= 7, col = gateColor(n); return <div key={n} className="gt-one" data-gate={n} data-skill={G.g} data-move={JSON.stringify(MOVES[G.g])} style={{ border: "1px solid " + (can || next ? col + "88" : T.line), background: T.panel, color: can || next ? T.text : T.dim }}>
    <span className="gt-sign" aria-hidden style={{ color: can ? "#fffdf4" : next ? col : T.dim, background: can ? col : "transparent", border: "1.5px solid " + (can || next ? col : T.line) }}>{G.mark}</span>
    <span className="gt-words"><b>{G.g}</b><span style={{ color: T.soft }}>{hits(f, n)}{SHORT[n] ? ", " + SHORT[n] : ""}</span>{G.arts.length > 0 && <span style={{ color: can ? col : T.dim }}>{G.arts.join(" and ")}</span>}<span style={{ color: T.dim }}>{can ? LEVELS[levelOf(c, G.g)] : next ? "Once in a life, in a fight" : "Not yet"}</span></span></div>; })}</div>;
}
