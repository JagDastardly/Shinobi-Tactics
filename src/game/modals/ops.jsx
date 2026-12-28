/* The list of secret work: for ANBU on their own page, for somebody without a village under the contracts. Every line is about something that is true in this world this year (systems/ops.js) */
import React from "react";
import { T } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { Lbl, Row } from "../ui/pieces.jsx";
import { fillOps, opText, opsNow, sideOf } from "../systems/ops.js";
import { Mug } from "./person.jsx";

export function SecretWork({ game }) {
  const { c, commit, secretWork } = game, side = sideOf(c), stale = !!side && (!c.ops || c.ops.y !== c.year || c.ops.side !== side), l = opsNow(c), old = side === "rogue";
  React.useEffect(() => { if (stale) commit((c2) => { fillOps(c2); }); }, [stale]);
  return (
    <>
      <Lbl c={old ? T.blood : undefined}>{old ? "The Other Work" : "Orders This Year"}</Lbl>
      <p style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">{old ? "People come to somebody without a village with work that nobody else would do. How far you go is up to you, and some of it can be turned into something good. Others hear about it." : "All of these are about something that is happening now. What you do at the end is your own decision, and it has consequences."}</p>
      {l.map((o, i) => { const x = opText(c, o); return <Row key={o.k + (o.n || "")} art={x.n ? <Mug c={c} n={x.n} h={{ id: x.id || undefined, g: o.g, vid: o.vid, rogue: o.k === "hunt" ? 1 : undefined }} size={48} /> : null} label={x.t} sub={x.d} right={x.fight ? "Fight · " + grade(x.lvl) : "Decide"} onClick={() => secretWork(i)} disabled={c.actions < 1} tone={x.dark ? T.blood + "88" : null} />; })}
      {!l.length && !stale && <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }} className="mb-2">{old ? "Nobody has any work for you this year." : "There are no more orders for you this year."}</p>}
    </>
  );
}
