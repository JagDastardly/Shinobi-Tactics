/* What it is like to live in a village: a few of its people, what it cares about, and what is usual there. The facts are data/customs.js, the looks
   data/cultures.js. Used by the creation screen (short) and by the page Life in the Villages */
import React from "react";
import { T } from "../core/theme.js";
import { CULTURE, VALUES } from "../data/customs.js";
import { DRESS, cultureLook } from "../data/cultures.js";
import { M_BY, F_BY } from "../data/cultureNames.js";
import { STYLE, caresOf, lostCares, styleOf } from "../core/ethos.js";
import { TRAITS } from "../data/gifts.js";
import { Figure } from "./look.jsx";
import { landUrl } from "./lands.js";

const looks = {};
/* seven people of that village, always the same ones */
export function peopleOf(vid) { if (!looks[vid]) looks[vid] = Array.from({ length: 7 }, (_, i) => { const g = i % 2 ? "m" : "f", l = (g === "f" ? F_BY : M_BY)[vid] || []; return cultureLook((l[i * 3 % (l.length || 1)] || "Aki") + " " + i, { vid, gender: g, civil: i === 2 || i === 5 }); }); return looks[vid]; }
export const hasCulture = (vid) => !!(CULTURE[vid] && DRESS[vid]);
export function Culture({ vid, name, short, accent, c }) {
  const C = CULTURE[vid]; if (!hasCulture(vid)) return null; const cares = caresOf(c, vid), lost = lostCares(c, vid), often = [...new Set(cares.flatMap((v) => VALUES[v].kids))].map((k) => TRAITS[k].n);
  const rows = [["Growing up", C.up + "."], !short && ["As a child", C.young + "."], ["Clothes", C.wear + "."], ["Rarely worn", C.rare + "."], ["Festival", C.feast + "."], ["Manners", C.manners + "."], !short && ["Homes", C.homes + "."], !short && ["Food", C.food + "."], ["Contracts", STYLE[styleOf(c, vid)]], ["Admired", C.admired + "."], ["Frowned upon", C.frowned + "."], ["Temperaments", "Children here are more often " + often.slice(0, -1).join(", ").toLowerCase() + " or " + often[often.length - 1].toLowerCase() + "."]];
  return <div className="cu" data-culture={vid}>
    <div className="cu-people" style={{ backgroundImage: "url(" + landUrl(vid) + ")", backgroundColor: C.col }} role="img" aria-label={"People in " + name}>{peopleOf(vid).map((l, i) => <Figure key={i} look={l} w={116} h={168} left={i % 2 === 1} />)}</div>
    <div className="cu-vals">{cares.map((v) => <span key={v} style={{ borderColor: accent + "66", background: T.panel2, color: T.text }}><b>{v}</b><i style={{ color: T.soft }}>{VALUES[v].d}</i></span>)}</div>
    {lost.length > 0 && <p style={{ color: T.gold, fontSize: 14.5, lineHeight: 1.5, margin: "0 0 10px" }}>{name} has changed. {lost.join(" and ")} used to matter more here.</p>}
    <dl className="cr-facts">{rows.filter(Boolean).map(([k, v]) => <div key={k} style={{ borderColor: T.line }}><dt style={{ color: T.dim }}>{k}</dt><dd style={{ color: T.text }}>{v}</dd></div>)}</dl>
  </div>;
}
