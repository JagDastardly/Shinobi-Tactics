/* Choosing an emblem: groups across the top, the drawings below, and the chosen one large beside them on what it will be on.
   of: { id: [name, ...] } everything that can be chosen, draw(id, size): the picture, old: ids from before there were groups */
import React, { useState } from "react";
import { T } from "../core/theme.js";
import { EMBLEMS, GROUPS } from "../data/emblems.js";

export function EmblemPick({ of, value, put, draw, col, attr }) {
  const groupOf = (id) => (EMBLEMS[id] ? EMBLEMS[id][1] : "Simple"), list = ["Simple"].concat(GROUPS), [g, set] = useState(groupOf(value)), ids = Object.keys(of).filter((id) => groupOf(id) === g);
  return <div className="em" data-emblems>
    <div className="em-t" role="tablist" aria-label="Kinds of emblems">{list.map((n) => <button key={n} type="button" role="tab" aria-selected={g === n} data-group={n} onClick={() => set(n)} style={{ color: g === n ? T.text : T.soft, borderBottom: "2px solid " + (g === n ? col : "transparent") }}>{n}</button>)}</div>
    <div className="em-g">{ids.map((id) => { const on = value === id; return <button key={id} type="button" {...{ [attr]: id }} aria-pressed={on} onClick={() => put(id)} style={{ background: on ? col + "2e" : T.panel, border: "1px solid " + (on ? col : T.line), color: on ? T.text : T.soft }}>{draw(id, 44)}<span>{of[id][0]}</span></button>; })}</div>
  </div>;
}
