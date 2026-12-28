/* Four ideas for a name, each with what it means and why it fits. Nothing has to be typed, and nothing is lost: another four are one press away (data/placeNames.js)
     ideas(turn) -> [{ name, means, why }]    pick(idea)    now: the name that stands there already */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";

export function NameIdeas({ ideas, pick, now, col, k }) {
  const [turn, set] = useState(0), l = ideas(turn); if (!l.length) return null;
  return <div className="nm-i" data-ideas={k || "name"}>{l.map((x) => { const on = now === x.name; return <button key={x.name} type="button" data-idea={x.name} aria-pressed={on} onClick={() => pick(x)} style={{ background: on ? (col || T.gold) + "2e" : T.panel, border: "1px solid " + (on ? col || T.gold : T.line), color: T.text }}><b style={{ fontFamily: SERIF }}>{x.name}</b><span style={{ color: T.soft }}>{[x.means, x.why].filter(Boolean).join(", ")}</span></button>; })}<button type="button" className="nm-more" data-do="more-names" onClick={() => set(turn + 1)} style={{ color: T.gold }}>Other names</button></div>;
}
