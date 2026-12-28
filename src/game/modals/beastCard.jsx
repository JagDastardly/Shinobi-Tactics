/* The blood of an animal, on the page of whoever has it: what it does for them, what it costs, and what it can teach */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { BEASTS } from "../data/beasts.js";
import { beastIn } from "../core/beastBlood.js";
import { JUTSU } from "../data/jutsu.js";
import { fxNums } from "./self.jsx";

export function BeastCard({ c }) {
  const [open, setOpen] = useState(false), b = beastIn(c); if (!b) return null; const B = BEASTS[b.k], l = (B.pool ? JUTSU[B.pool] || [] : []).filter(([, t]) => b.much || t <= 2), know = l.filter(([n]) => (c.jutsu || []).includes(n)).length;
  return <div className="tr-card" data-beast-card={b.k} style={{ border: "1px solid " + T.line, borderLeft: "3px solid " + T.jade, background: T.panel, color: T.text }}>
    <span className="tr-h"><b style={{ fontFamily: SERIF }}>{B.n} Blood <i className="tr-k" style={{ color: T.jade }}>{b.much ? "Shows clearly" : "A little"}</i></b><button className="tr-more" aria-expanded={open} aria-label={(open ? "Hide" : "Show") + " the exact effect of the " + B.n.toLowerCase() + " blood"} onClick={() => setOpen(!open)} style={{ color: T.gold }}>{open ? "Less" : "Details"}</button></span>
    <span style={{ color: T.good }}>{B.you[0]}</span><span style={{ color: T.gold }}>{B.you[1]}</span>{l.length > 0 && <span style={{ color: T.soft }}>Techniques of your own: {l.map(([n]) => n).join(", ")}{know ? ". You know " + know + " of " + l.length : ""}.</span>}
    {open && <ul className="tr-num" style={{ color: T.soft }}>{fxNums(B.fx[b.much]).map((x) => <li key={x}>{x}</li>)}{B.frail && <li>{B.frail} against you: {b.much ? "+15%" : "+7%"} damage</li>}<li>Handed on to children like hair and skin</li></ul>}</div>;
}
