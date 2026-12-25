/* The numbers of a finished life, for anybody who wants them. The end screen tells the story (farewell.jsx) and keeps this closed.
   A row that would say nothing, none or 0 is left out */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { FAMILY_TAGS, lifeRecord } from "../world/chronicle.js";
import { impactOf } from "../world/consequences.js";
import { commandDoctrine } from "../war/warroom.js";
import { money, power } from "../core/helpers.js";
import { Chip } from "../ui/art.jsx";
import { grade } from "../core/grades.js";

const some = (rows) => rows.filter(([, v]) => v && v !== "None" && !/^0( |$)|^none yet/.test(String(v)));
const Part = ({ t, children }) => <section className="fw-part" style={{ borderColor: T.line }}><h3 style={{ color: T.text }}>{t}</h3>{children}</section>;
const Rows = ({ l }) => <dl className="fw-rows">{some(l).map(([k, v]) => <div key={k} style={{ borderColor: T.line }}><dt style={{ color: T.soft }}>{k}</dt><dd style={{ color: T.text }}>{v}</dd></div>)}</dl>;
export function LifeRecord({ game }) {
  const { c } = game, a = lifeRecord(c), C = c.command, dct = C && commandDoctrine(C), im = impactOf(c, c.name), chain = im.conseq.filter((x) => x.txt).slice(0, 5);
  return (
    <details className="fw-all" data-record><summary style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}>The numbers<span style={{ color: T.dim }}>Rank, missions, techniques, titles and the family line</span></summary>
      <div className="p-3">
        <Rows l={[["Born", AH(a.born)], ["Village", a.village], ["Clan", c.clan === "Civilian-born" ? null : c.clan], ["Last rank", c.rankName], ["Power at the end", grade(power(c))], ["Releases", (c.natures || []).join(", ")], ["Missions", c.missions], ["Fights won", c.wins], ["People killed", c.kills], ["Wars fought in", a.wars], ["Students", a.students], ["Children", a.children], ["Rulings", a.rulings], ["Money", money(c.ryo)]]} />
        {c.titles.length > 0 && <Part t="Titles"><div className="flex flex-wrap gap-2">{c.titles.map((t, i) => <Chip key={i} col={T.gold}>{t}</Chip>)}</div></Part>}
        {C && C.wars > 0 && <Part t="As a commander"><Rows l={[["Wars commanded", C.wars], ["Battles", C.battles || 0], ["Battles won", C.wins || 0], ["Battles lost", C.defeats || 0], ["Wars ended by talking", C.peaces || 0], ["Generals lost", C.lost || 0], ["Major operations", C.ops || 0]]} />{dct && <p style={{ color: T.soft, fontFamily: SERIF }}>{dct.you}</p>}</Part>}
        {chain.length > 0 && <Part t="What followed from what you did"><ul className="fw-chain">{chain.map((x) => <li key={x.id} style={{ color: T.soft, fontFamily: SERIF }}><i style={{ color: T.gold }}>{x.y}</i>{x.txt}</li>)}</ul></Part>}
        {c.jutsu.length > 0 && <Part t={c.jutsu.length + (c.jutsu.length === 1 ? " technique" : " techniques")}><p style={{ color: T.soft }}>Whoever plays on is taught the four best of them, and can study the rest from your notes in about half the time.</p><div className="mt-2 flex flex-wrap gap-1.5">{c.jutsu.slice(0, 14).map((j, i) => <span key={i} data-skill={j}><Chip col={T.soft}>{j}</Chip></span>)}{c.jutsu.length > 14 ? <Chip col={T.dim}>and {c.jutsu.length - 14} more</Chip> : null}</div></Part>}
        {a.tags.length > 0 && <Part t="What the family name carries now"><p style={{ color: T.soft }}>{a.tags.map((t) => FAMILY_TAGS[t]).filter(Boolean).map((t) => t.n + ". " + t.d).join(" ")}</p></Part>}
        {c.lineage && c.lineage.length > 0 && <Part t="The family line"><ul className="fw-chain">{c.lineage.map((h, i) => <li key={i} style={{ color: T.soft, fontFamily: SERIF }}>{h.name}, {h.title}{h.living ? "" : ", died at " + h.died}</li>)}<li style={{ color: T.text, fontFamily: SERIF }}>{c.name}, {c.rankName}, died at {c.age}</li></ul></Part>}
      </div>
    </details>
  );
}
