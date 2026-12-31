/* Only for whoever builds the storyteller (systems/storyteller.js): who tells this life, how much it has to carry, what could have happened and why something else did.
   It is there if the browser knows "shinobiLife.dev" with the value "teller". No player sees it, and nothing in the game leads to it */
import React, { useState } from "react";
import { TELLERS } from "../data/tellers.js";
import { ask } from "../systems/registry.js";
export const devOn = () => { try { return localStorage.getItem("shinobiLife.dev") === "teller"; } catch (e) { return false; } };
export function TellerView({ game }) {
  const { c, commit } = game, [open, setOpen] = useState(false); if (!c || !devOn()) return null; const now = c.teller || "none", log = ask("whyTold", c) || [], p = ask("pressure", c);
  return <aside data-dev="teller" style={{ position: "fixed", left: 10, bottom: 10, zIndex: 80, maxWidth: 420, maxHeight: "60vh", overflow: "auto", background: "#17131f", color: "#f2ead8", font: "13px/1.5 ui-monospace, monospace", padding: 10, borderRadius: 8 }}>
    <button type="button" onClick={() => setOpen(!open)} style={{ color: "inherit", background: "none", border: 0, font: "inherit", cursor: "pointer" }}>{TELLERS[now].n + ", pressure " + p + (open ? "" : " (open)")}</button>
    {open && <><p style={{ margin: "6px 0" }}>{Object.entries(TELLERS).map(([k, t]) => <button key={k} type="button" aria-pressed={k === now} onClick={() => commit((c2) => { ask("chooseTeller", c2, k); })} style={{ margin: "0 6px 4px 0", padding: "2px 7px", background: k === now ? "#f2ead8" : "transparent", color: k === now ? "#17131f" : "inherit", border: "1px solid #f2ead8", borderRadius: 4, font: "inherit", cursor: "pointer" }}>{t.n}</button>)}</p><p style={{ margin: 0 }}>{TELLERS[now].d}</p>
      {log.map((y) => <div key={y.y} style={{ marginTop: 8, borderTop: "1px solid #55495f", paddingTop: 6 }}><b>{y.y}</b>{": pressure " + y.p + ", wants " + y.want + (y.rest ? ", rests" : "") + ", " + y.had + " on the list"}{y.got.map((g) => <div key={g.k}>{"+ " + g.k + " (" + g.n + "): " + g.why.map(([w, n]) => w + " " + (n > 0 ? "+" : "") + n).join(", ")}</div>)}{y.not.length > 0 && <div style={{ opacity: 0.7 }}>{"not: " + y.not.map((g) => g.k + " (" + g.n + ")").join(", ")}</div>}</div>)}</>}
  </aside>;
}
