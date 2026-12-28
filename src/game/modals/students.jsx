/* modals/students: the people whom you teach, and those whom you have taught. What they do is in systems/pupils.js */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { cl } from "../core/helpers.js";
import { rankLabel } from "../data/shinobi.js";
import { ADJ, wants } from "../systems/peers.js";
import { they } from "../systems/arcs.js";
import { canPass, fieldOdds, past, pupilsOf, rankWord } from "../systems/pupils.js";
import { oddsWord } from "../systems/scenes.js";
import { nowOf } from "../systems/roots.js";
import { ageWord, gradAge } from "../systems/gradlaw.js";
import { glass } from "../ui/art.jsx";
import { faceFor } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { Lbl, Modal, Row } from "../ui/pieces.jsx";

const up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const TRUST = [[0, "Does not trust you"], [35, "Is not sure about you yet"], [52, "Trusts you"], [72, "Would follow you anywhere"]], TEAM = [[0, "They get in each other's way."], [36, "They are learning to work together."], [58, "They work well together."], [78, "They know what the others will do before they do it."]];
const of = (l, v) => l.filter((x) => v >= x[0]).pop()[1];
/* one line about somebody who has left you: what they are, and the last thing that happened to them */
export function lately(c, p) {
  const n = nowOf(c, p.name), x = (p.log || []).filter((q) => !["n", "free"].includes(q.k)).slice(-1)[0], w = p.alive === false || p.dead ? "Dead" : p.st === "rogue" || p.rogue ? "Has left the village" : p.st === "held" || n.st === "held" ? "In prison" : p.st === "out" ? up(p.job || "Not a shinobi anymore") : rankWord(p);
  if (x && x.k === "rank" && w === rankWord(p)) return w + " since " + x.y + ".";
  return w + (x && !(p.st === "out" && x.k === "out") ? ". " + up(they(p)) + " " + x.t.replace(/[.]$/, "") + (p.alive === false || p.dead ? " in " + x.y : c.year - x.y > 1 && x.k !== "rank" ? ", in " + x.y : "") : "") + ".";
}
function Card({ c, p, game }) {
  const { look, studentAct } = game, hurt = p.hurtY === c.year, none = c.actions < 1, fresh = canPass(c).some((n) => !(p.jutsu || []).includes(n));
  return <article className="pu-c" data-student={p.name} style={{ background: T.panel2, border: "1px solid " + T.line }}>
    <button type="button" className="pu-f" data-person={p.name} onClick={() => look({ n: p.name })} aria-label={"About " + p.name}><Figure look={faceFor(c, p)} w={74} h={84} crop="bust" still /></button>
    <div className="pu-t"><b style={{ fontFamily: SERIF, color: T.text }}>{p.name}</b><span style={{ color: T.soft }}>{rankWord(p)}, {p.age}. {up(ADJ[p.temper] || "Quiet")}. {p.skill ? "Best as a " + p.skill.toLowerCase() + "." : ""}</span>
      <span style={{ color: T.soft }}>{p.told ? "Wants " + wants(p) + "." : "You do not know yet what " + they(p) + " wants."}{p.of ? " Child of " + p.of + "." : ""}</span>
      <span style={{ color: hurt ? T.bad : p.trust < 35 ? T.bad : T.dim }}>{hurt ? "Badly hurt, and cannot train this year." : of(TRUST, p.trust || 0) + "."} <span className="whitespace-nowrap">Strength: {grade(p.pw)}</span></span>
      <div className="pu-b"><button type="button" data-do="talk" className="ar-b" disabled={none || p.asked === c.year} onClick={() => studentAct("talk", p.name)} style={{ background: T.panel, border: "1px solid " + T.line, color: none || p.asked === c.year ? T.dim : T.text }}>{p.asked === c.year ? "You have talked" : "Eat Together"}</button>
        <button type="button" data-do="pass" className="ar-b" disabled={none || hurt || !fresh} onClick={() => studentAct("pass", p.name)} style={{ background: T.panel, border: "1px solid " + T.line, color: none || hurt || !fresh ? T.dim : T.text }}>{hurt ? "Too hurt to learn" : !fresh ? "Nothing new to teach" : "Teach a Technique"}</button></div>
    </div>
  </article>;
}
export function studentsModal(game) {
  const { modal, c, accent, setModal, studentAct, look } = game; if (modal !== "students") return null; const l = pupilsOf(c), gone = (c.students || []).filter((p) => !l.includes(p)), were = past(c).slice().sort((a, b) => (b.year || 0) - (a.year || 0)), old = (c.formerStudents || []).filter((p) => p && !p.pupil), bond = c.studentBond === undefined ? 40 : c.studentBond, none = c.actions < 1;
  return <Modal wide title="YOUR STUDENTS" accent={accent} onClose={() => setModal(null)}>
    {!c.students ? <>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.5 }} className="mb-3">The village gives three young Genin to a Jonin who wants to teach. You train with them and go on missions with them for some years, and they stay in your life after that. What you do with them decides who they become, and the more they learn from you, the more often they come home.</p>
      <Row time="people" label="Take Three Students" sub={c.rank < 4 ? "You have to be " + rankLabel(c, 4) + " first." : c.rogue ? "Not while you are wanted." : "They come from the Academy, and are " + ageWord(gradAge(c)) + "."} right="Take" onClick={() => studentAct("take")} disabled={none || c.rank < 4 || c.rogue} tone={T.gold} />
    </> : <>
      <div style={{ ...glass(accent) }} className="p-3.5 mb-3"><div className="flex justify-between items-baseline gap-3 flex-wrap"><b style={{ fontFamily: SERIF, fontSize: 18, color: T.text }}>{c.studentSquad || "Your Squad"}</b><span style={{ color: T.dim, fontSize: 13 }}>{c.studentYears ? c.studentYears + (c.studentYears === 1 ? " year" : " years") + " together" : "New"}</span></div>
        <div className="pn-bar" role="img" aria-label={"Teamwork " + Math.round(bond) + " of 100"} style={{ background: T.line, margin: "8px 0 5px" }}><i style={{ width: Math.max(3, cl(bond)) + "%", background: accent }} /></div><span style={{ color: T.soft, fontSize: 13.5 }}>{of(TEAM, bond)}</span>
        {c.studentEarn && !c.studentTitled ? <p style={{ color: T.dim, fontSize: 13 }}>They do not have a name of their own yet. Shinobi get one from their enemies.</p> : null}</div>
      {none && <p style={{ color: T.gold, fontSize: 13.5, margin: "0 0 10px" }}>You have no time left for them this year.</p>}<div className="pu-l">{l.map((p) => <Card key={p.name} c={c} p={p} game={game} />)}</div>
      {gone.length > 0 && <p style={{ color: T.dim, fontSize: 13.5, margin: "4px 0 10px" }}>{gone.map((p) => p.name + " " + (((p.log || []).slice(-1)[0] || {}).t || "is dead")).join(". ")}.</p>}
      <Row time="people" label="Train Together" sub={"All of them become better, and they learn to work together." + ((c.yr || {}).drilled ? " You have done this already this year, so they will learn less." : "")} right="Train" onClick={() => studentAct("drill")} disabled={none || !l.length} />
      <Row time="people" label="Go on a Mission" sub="They learn more than in training, and you are paid. If it goes wrong, one of them can be hurt or killed." right={l.length ? oddsWord(fieldOdds(c)) : ""} onClick={() => studentAct("field")} disabled={none || !l.length} tone={T.blood} />
    </>}
    {were.length + old.length > 0 && <><Lbl>Former Students</Lbl><ul className="pn-l">{were.concat(old).slice(0, 24).map((p) => <li key={p.name + p.year}><button type="button" data-person={p.name} onClick={() => look({ n: p.name })} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}><span aria-hidden style={{ filter: p.alive === false || p.dead ? "grayscale(.85)" : undefined, opacity: p.alive === false || p.dead ? 0.72 : 1 }}><Figure look={faceFor(c, p)} w={48} h={52} crop="bust" still /></span><span><b>{p.name}</b><em style={{ color: T.soft }}>{p.pupil ? lately(c, p) : rankWord(p) + ". " + up(String(p.fate || "")) + "."}</em></span></button></li>)}</ul></>}
  </Modal>;
}
