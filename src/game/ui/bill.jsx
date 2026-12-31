/* The price on your head, and what it is for: one line for each thing, with the one who pays it (systems/price.js) */
import React, { useState } from "react";
import { T } from "../core/theme.js";
import { money } from "../core/helpers.js";
import { billOf, priceOf } from "../systems/price.js";

export function Bill({ c, all }) {
  const l = billOf(c), [open, setOpen] = useState(!!all); if (!l.length) return null; const rows = open ? l : l.slice(0, 3), paid = ((c.road || {}).cut && c.road.paid) || 0;
  return <section className="bl" data-bill={l.length} style={{ borderTop: "1px solid " + T.line }}><h4 style={{ color: T.text }}>What the Money Is For</h4>
    <dl>{rows.map((x) => <React.Fragment key={x.k}><dt style={{ color: T.text }}>{x.t}<i style={{ color: T.dim }}>{x.by}</i></dt><dd style={{ color: x.v < 0 ? T.good : T.text }}>{x.v < 0 ? "\u2212" + money(-x.v) : money(x.v)}</dd></React.Fragment>)}
      {open && paid > 0 ? <><dt style={{ color: T.text }}>You have paid back</dt><dd style={{ color: T.good }}>{"\u2212" + money(paid)}</dd></> : null}{open ? <><dt style={{ color: T.text, fontWeight: 700 }}>On your head</dt><dd style={{ color: T.gold, fontWeight: 700 }}>{money(priceOf(c))}</dd></> : null}</dl>
    {l.length > 3 && !all ? <button type="button" className="rg-link" data-do="bill" onClick={() => setOpen(!open)} style={{ color: T.gold }}>{open ? "Show less" : "Read all of it"}</button> : null}</section>;
}
