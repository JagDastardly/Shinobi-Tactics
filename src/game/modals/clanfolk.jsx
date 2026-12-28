/* The people of your clan: who they are, what they do, and what has happened to them last. Every name leads to the page of that person. Who is on the list: clanList in systems/clanlife.js */
import React, { useMemo, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { Mug } from "./person.jsx";
import { clanList } from "../systems/clanlife.js";

const GROUPS = [
  ["lead", "Leads the Clan", "", (q) => q.role === "Clan Head"], ["cap", "War Captains", "They lead others in a fight.", (q) => q.role === "War Captain"], ["war", "Warriors", "They have proven themselves.", (q) => q.role === "Warrior"],
  ["blood", "Blooded", "They have been in a real fight.", (q) => q.role === "Blooded"], ["eld", "Elders", "", (q) => q.role === "Elder"], ["fam", "Family and Friends", "", (q) => !q.role && !q.kid], ["new", "Untested", "They have not been in a fight yet.", (q) => q.role === "Untested" && !q.kid && !q.plain], ["work", "Other Work", "", (q) => q.role === "Untested" && !q.kid && q.plain], ["kid", "Children", "", (q) => q.kid],
];
const Lab = ({ t, s }) => <div className="gf-lab"><b style={{ color: T.text }}>{t}</b>{s && <span style={{ color: T.dim }}>{s}</span>}</div>;
const small = (t) => t.charAt(0).toLowerCase() + t.slice(1), SHOW = 6;
function One({ c, q, look }) {
  const say = q.as || (q.last && !["born", "first"].includes(q.last.k) && c.year - q.last.y <= 4 ? "In " + q.last.y + ": " + q.last.t : ""), gone = { rogue: "has left the village", held: "is in prison", away: "lives somewhere else", out: "" }[q.st];
  return <li><button type="button" data-person={q.n} onClick={() => look({ n: q.n })} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}><Mug c={c} n={q.n} h={{ age: q.age, vid: c.village, id: q.x.id, g: q.x.g }} size={44} />
    <span><b style={{ fontFamily: SERIF }}>{q.n}</b><em style={{ color: T.dim }}>{[q.age !== null && q.age !== undefined ? (q.age < 1 ? "born this year" : q.age + " years old") : "", q.kid && q.work === "At the Academy" ? "at the Academy" : q.kid ? "" : q.work ? small(q.work) : "", gone].filter(Boolean).join(", ")}</em>{say && <i style={{ color: T.soft }}>{say.replace(/[.]$/, "")}</i>}</span>{q.pw && !q.kid && q.role !== "Untested" ? <u style={{ color: T.soft }}>{grade(q.pw)}</u> : null}</button></li>;
}
export function ClanFolk({ game }) {
  const { c, look } = game, l = useMemo(() => clanList(c), [c]), [open, setOpen] = useState({}), head = (c.clanHeads || {})[c.clan], you = head === c.name, news = (c.clanNews || []).slice(-6).reverse(); if (!l.length) return null;
  return <div className="cf" data-clan-folk={l.length}>
    <Lab t={(l.length + 1) + " people carry the name"} s={you ? "You lead the clan." : head ? head + " leads the clan" + ((c.myClan || {}).regent ? " until you are thirty." : ".") : ""} />
    {GROUPS.map(([k, t, s, f]) => { const g = l.filter(f), all = open[k]; if (!g.length) return null; return <section key={k} data-folk={k}><h4 style={{ color: T.text }}>{t} <span style={{ color: T.dim }}>{k === "lead" ? "" : g.length}</span>{s && <small style={{ color: T.soft }}>{s}</small>}</h4><ul>{(all ? g : g.slice(0, SHOW)).map((q) => <One key={q.n} c={c} q={q} look={look} />)}</ul>{g.length > SHOW && <button type="button" className="v13-link" aria-expanded={!!all} onClick={() => setOpen({ ...open, [k]: !all })} style={{ color: T.gold }}>{all ? "Show fewer" : "Show all " + g.length}</button>}</section>; })}
    {news.length > 0 && <section data-folk="news"><h4 style={{ color: T.text }}>Lately in the Clan</h4><ol>{news.map((q, i) => <li key={i} style={{ color: T.soft }}><b style={{ color: T.dim }}>{q.y} AH</b> {q.n} {q.t}.</li>)}</ol></section>}
  </div>;
}
