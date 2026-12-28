/* The Academy: how good it is and why, what you can do for it, and the children there whom you know. What it changes is in systems/school.js */
import React, { useMemo } from "react";
import { SERIF, T } from "../core/theme.js";
import { money } from "../core/helpers.js";
import { ageWord, gradAge } from "../systems/gradlaw.js";
import { everybody } from "../systems/people.js";
import { GIFTS, doing, giftBlock, giveMoney, helpBlock, helpOut, kidsThere, pullsOf, schoolOf, whyOf, wordOf } from "../systems/school.js";
import { vName2 } from "../world/incidents.js";
import { faceOf } from "./person.jsx";
import { Figure } from "../ui/look.jsx";
import { Modal, Row } from "../ui/pieces.jsx";
import { glass } from "../ui/art.jsx";
import { firstName } from "../core/text.js";

const SAYS = [[74, "Children leave it stronger than anywhere else, and hardly anybody is left without a squad."], [58, "Children learn more here than in most villages."], [42, "It does what an Academy has to do, and not much more."], [26, "Children learn less here than they could, and more of them are left behind."], [-1, "Whoever finishes it has learned most things alone."]];
export function schoolModal(game) { return game.modal === "school" && game.c ? <School game={game} /> : null; }
function School({ game }) {
  const { c, setModal, accent, commit, look } = game, q = schoolOf(c), A = useMemo(() => everybody(c), [c]), kids = kidsThere(c, A), pulls = pullsOf(c), why = whyOf(c), no = helpBlock(c), col = q >= 58 ? T.good : q >= 42 ? T.gold : T.bad;
  const act = (f) => commit((d, L) => { f(d, L); });
  return <Modal wide title="THE ACADEMY" accent={accent} onClose={() => setModal(null)}>
    <div style={{ ...glass(accent) }} className="p-3.5 mb-3" data-school={Math.round(q)}><div className="flex justify-between items-baseline gap-3 flex-wrap"><b style={{ fontFamily: SERIF, fontSize: 18, color: T.text }}>The Academy of {vName2(c.village)}</b><b style={{ color: col, fontSize: 14 }}>{wordOf(q)}</b></div>
      <div className="pn-bar" role="img" aria-label={"How good the Academy is: " + Math.round(q) + " of 100"} style={{ background: T.line, margin: "8px 0 5px" }}><i style={{ width: Math.max(3, q) + "%", background: col }} /></div>
      <p className="in-p" style={{ color: T.soft }}>{SAYS.find((s) => q >= s[0])[1]} Children graduate at {ageWord(gradAge(c))}.</p>
      {(pulls.length > 0 || why.length > 0) && <ul className="pn-why">{pulls.map((p) => <li key={p.t} style={{ color: T.soft }}><b style={{ color: p.n > 0 ? T.good : T.bad }}>{p.n > 0 ? "+" : "−"}</b>{p.t}</li>)}{why.slice(0, 5).map((p, i) => <li key={i} style={{ color: p.me ? T.text : T.soft }}><b style={{ color: p.n > 0 ? T.good : T.bad }}>{p.n > 0 ? "+" : "−"}</b>{p.t} <i style={{ color: T.dim }}>{p.y}</i></li>)}</ul>}</div>
    <Row time="people" label="Help for a Week" sub={kids.length ? "You take the lessons that nobody else wants to give, and one of the children learns something from you." : "You take the lessons that nobody else wants to give."} right={no || "Help"} onClick={() => act((d, L) => helpOut(d, L, null, null))} disabled={!!no} tone={accent} />
    {GIFTS.map(([n], i) => { const w = giftBlock(c, i); return <Row key={n} label={"Give " + money(n)} sub={["For better practice weapons and a roof that keeps the rain out.", "For a second teacher in every class.", "For a library, a second yard and four new teachers."][i]} right={w || "Give"} onClick={() => act((d, L) => giveMoney(d, L, i))} disabled={!!w} tone={T.gold} />; })}
    {c.rank >= 4 && !c.students && <Row label="Your Own Students" sub="Three Genin are given to a Jonin who wants to teach. Children you have taught or helped here come to you first." right="Open" onClick={() => setModal("students")} />}
    {c.rank >= 6 && c.vil && !(c.vil.decrees || []).includes("academy") && <Row label="Reform It" sub="As Kage you can give the children more years. It is one of your decrees." right="Open" onClick={() => setModal("rule")} />}
    <div className="in-lab" style={{ color: T.text }}>Children You Know</div>
    {!kids.length && <p style={{ color: T.soft, fontSize: 14.5 }}>You do not know any of the children. If you help or teach here, you get to know some.</p>}
    <div className="yr-g" data-kids-there>{kids.slice(0, 12).map((k) => { const face = faceOf(c, k.x); return <div key={k.n} className="yr-p" data-school-kid={k.n} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}>
      <button type="button" data-person={k.n} onClick={() => look({ n: k.n, back: "school" })} aria-label={"About " + k.n} style={{ background: "transparent", border: 0, padding: 0 }}>{face && <Figure look={face} w={72} h={78} crop="bust" still />}</button>
      <span className="yr-t"><b style={{ fontFamily: SERIF }}>{k.n}</b><i style={{ color: T.soft }}>{k.age}. {doing(c, k)}.</i><i style={{ color: T.dim }}>{k.x.as[0] || ""}{(k.r.help || 0) > 0 ? ". You have helped " + (k.g === "f" ? "her" : "him") + (k.r.help > 1 ? " " + k.r.help + " times" : "") + "." : "."}</i>
        <button type="button" className="ar-b" data-help={k.n} disabled={!!no} onClick={() => act((d, L) => helpOut(d, L, k.n, null))} style={{ background: T.panel2, border: "1px solid " + T.line, color: no ? T.dim : T.text, marginTop: 5 }}>Help {firstName(k.n)}</button></span></div>; })}</div>
    <p style={{ color: T.dim, fontSize: 13.5, marginTop: 10 }}>What children learn here stays with them for life. It counts for how strong they can become, for their way to Jonin and to the ANBU, and for what they can do when they come on a mission with you.</p>
  </Modal>;
}
