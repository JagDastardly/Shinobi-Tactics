/* The pages of the Bingo Book: who is wanted, who is an enemy because of a war, who is only being watched, and everybody else whose name people know. The rules: world/book.js */
import { Inside, Sure, roll } from "../ui/pieces.jsx";
import React, { useState } from "react";
import { SERIF, T, THEME, onGold } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { cl } from "../core/helpers.js";
import { VILLAGES } from "../data/villages.js";
import { pageNamed } from "../systems/page.js";
import { blowOf, bookOf, knownOf } from "../world/book.js";
import { dossier } from "../world/court.js";
import { fighting, frictionOf, levelOf, reasonsFor } from "../world/friction.js";
import { AGELESS } from "../world/kagelines.js";
import { namedAge, lvlOf } from "../world/calendar.js";
import { homeOf } from "../world/homes.js";
import { vName2 } from "../world/incidents.js";
import { faceFor, lookOf } from "../ui/figures.js";
import { Crest } from "../ui/art.jsx";
import { Figure } from "../ui/look.jsx";
import { Moment } from "./scene.jsx";
import { firstName } from "../core/text.js";
import { isWoman } from "../data/looks.js";

const face = (c, e) => { try { return e.id ? lookOf({ name: e.n, ...homeOf(c, e.id), team: "e", key: e.id, look: e.id, named: true, boss: true, lvl: lvlOf(c, e.id) }) : faceFor(c, { ...e.p, age: e.p.age || c.year - e.p.b }); } catch (q) { return null; } };
const TONE = { rogue: () => T.bad, hunter: () => T.bad, war: () => T.blood, watch: () => T.gold, own: () => T.good, free: () => T.soft };
function Page({ c, e, game, pw, open, setOpen }) {
  const { goAfter, fileBody } = game, l = face(c, e), tone = (TONE[e.st] || TONE.free)(), odds = Math.round(cl(50 + (pw - e.lvl) * 2.2 - (["rogue", "hunter"].includes(e.st) ? 14 : 0), 3, 97)) /* whoever has left holds something back: combat/boss.js */, off = c.actions < 1, a = e.id ? (AGELESS.includes(e.id) ? null : namedAge(c, e.id)) : e.p.age || (e.p.b ? c.year - e.p.b : null), mine = open === e.k, own = e.st === "own";
  /* somebody who would most likely beat you: ask twice. A warning about another village asks by itself */
  const B = (k, t, warn) => { const st = { color: warn ? T.gold : T.text, border: "1px solid " + (warn ? T.gold : T.line), background: T.panel2, opacity: off ? 0.5 : 1 }; return odds < 20 && !warn && !own ? <Sure key={k} data-act={k} disabled={off || !!c.hunt} ask={"You win about " + odds + " in 100. Sure?"} onSure={() => goAfter(e, k)} style={st}>{t}</Sure> : <button key={k} type="button" data-act={k} disabled={off || !!c.hunt} onClick={() => goAfter(e, k)} style={st}>{t}</button>; };
  return <article className="bk-p" data-entry={e.k} data-st={e.st} style={{ background: T.panel, border: "1px solid " + T.line, borderTop: "3px solid " + tone }}>
    <span className="bk-f" aria-hidden style={{ background: "linear-gradient(180deg," + tone + "2b, transparent)" }}>{l && <Figure look={l} w={104} h={118} crop="bust" still />}<em style={{ color: THEME.light ? "#f3d79a" : tone, borderColor: tone }}>{e.tier}</em></span>
    <div className="bk-t"><h4 style={{ fontFamily: SERIF, color: T.text }}>{e.n}</h4><p style={{ color: T.dim }}>{e.vid && <Crest vid={e.vid} size={15} color={T.dim} />}{up1([e.title, e.vid && !(e.title || "").includes(vName2(e.vid)) ? (e.st === "rogue" ? "once of " : "") + vName2(e.vid) : null, a ? a + " years old" : null].filter(Boolean).join(", "))}</p>
      {e.by && <p className="bk-by" data-byname style={{ color: T.gold, fontFamily: SERIF }}>{up1(e.by.why)}.</p>}<p style={{ color: T.soft }}>{e.why}.</p><p style={{ color: T.dim }}>Power {grade(e.lvl)}. You would win about {odds} times in 100.</p>
      <div className="bk-a">{own ? B("duel", "Ask for a duel") : <>{B("kill", e.st === "hunter" ? "Go after " + (e.g || (e.p || {}).g || (isWoman(e.n) ? "f" : "m")).replace(/^f$/, "her").replace(/^m$/, "him") : "Start the hunt", !!blowOf(c, e, "kill"))}{e.st !== "rogue" && e.st !== "war" && e.st !== "hunter" ? B("duel", "Ask for a duel") : null}</>}
        <button type="button" data-act="file" aria-expanded={mine} onClick={() => (e.id ? setOpen(mine ? null : e.k) : game.look({ n: e.n, back: "bingo" }))} style={{ color: T.gold, border: "1px solid transparent", background: "none" }}>{mine ? "Close the file" : e.id ? "Open the file" : e.p.did ? "" : "Look closer"}</button></div>
      {mine && e.id && (() => { const f = dossier(c, e.id); return f ? <div className="bk-file" style={{ borderTop: "1px solid " + T.line }}><div data-page={e.id} style={{ color: T.soft, fontFamily: SERIF }}>{[f.desc].concat(pageNamed(c, e.id)).map((x) => <p key={x}>{x}</p>)}</div>{fileBody(f)}</div> : null; })()}</div>
  </article>;
}
const up1 = (t) => t.replace(/^./, (q) => q.toUpperCase());
export function Book({ game, pw }) {
  const { c } = game, [open, setOpen] = useState(null), [all, setAll] = useState(false), S = bookOf(c), K = all ? knownOf(c) : [], tense = c.rogue ? [] : VILLAGES.filter((v) => v.id !== c.village && S.some((s) => ["war", "watch"].includes(s.k) && s.l.some((e) => e.vid === v.id)));
  return <div className="bk" data-book>
    {tense.length > 0 && <div className="bk-v">{tense.map((v) => { const F = frictionOf(c, c.village, v.id), at = fighting(c, c.village, v.id), R = reasonsFor(c, c.village, v.id, 1)[0]; return <button type="button" key={v.id} onClick={() => game.setModal("friction")} style={{ border: "1px solid " + (at ? T.blood : T.gold), background: T.panel, color: T.text }}><Crest vid={v.id} size={22} color={at ? T.bad : T.gold} /><span><b>{v.name}: {at ? "at war" : levelOf(F.n)[1].toLowerCase()}</b>{R && <i style={{ color: T.soft }}>{R.t.charAt(0).toUpperCase() + R.t.slice(1)}</i>}</span></button>; })}</div>}
    {S.map((s) => <section key={s.k} data-section={s.k}><h3 style={{ fontFamily: SERIF, color: T.text }}>{s.t} <small style={{ color: T.dim }}>{s.l.length}</small></h3><p style={{ color: T.soft }}>{s.s}</p><div className="bk-g">{s.l.map((e) => <Page key={e.k} c={c} e={e} game={game} pw={pw} open={open} setOpen={setOpen} />)}</div></section>)}
    {!S.length && <p style={{ color: T.soft }}>The book is empty. There is no war, nobody is wanted, and nobody is being watched.</p>}
    <button type="button" className="ch-b" data-do="known" aria-expanded={all} onClick={() => setAll(!all)} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>{all ? "Close the list" : "Other famous people"}</button>
    {all && <section data-section="known"><p style={{ color: T.soft }}>They are not in the book. You can ask any of them for a duel.</p><div className="bk-g">{K.map((e) => <Page key={e.k} c={c} e={e} game={game} pw={pw} open={open} setOpen={setOpen} />)}</div></section>}
  </div>;
}
/* before you attack somebody whom nobody has allowed you to attack */
export function warnModal(game) {
  const { c, attackAsk, answerAttack, warnAttack, setWarnAttack } = game; if (!attackAsk || !c) return null; const { e, how } = attackAsk, B = blowOf(c, e, how); if (!B) return null; const R = reasonsFor(c, c.village, e.vid, 2);
  return <Moment label="Are you sure"><div className={"fixed inset-0 z-50 flex items-center justify-center p-3" + roll()} style={{ background: "rgba(4,5,8,.9)" }}><div data-warn style={{ background: T.panel, border: "1px solid " + T.gold, borderRadius: "var(--rad, 16px)", maxWidth: 520, width: "100%", maxHeight: "92dvh", overflowY: "auto" }} className="p-5 sl-rise"><Inside>
    <div style={{ color: T.gold, letterSpacing: ".18em", fontSize: 12 }} className="font-bold">NOT A ROGUE</div><h2 style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.15, color: T.text }} className="font-bold mt-1 mb-2">{e.n} belongs to {vName2(e.vid)}</h2>
    <p style={{ color: T.soft, lineHeight: 1.5 }} className="mb-2">There is no war between your villages. If you {how === "take" ? "take " + (firstName(e.n)) + " prisoner" : "attack " + firstName(e.n)}, {vName2(e.vid)} will blame yours.</p>
    <p className="bk-shift" style={{ color: T.text }}><b>{B.now}</b><span aria-hidden style={{ color: T.gold }}>→</span><b style={{ color: B.war ? T.bad : T.gold }}>{B.then}</b></p>{B.war && <p style={{ color: T.bad }} className="mb-2">This could start a war.</p>}
    {R.length > 0 && <p style={{ color: T.dim, fontSize: 13.5 }} className="mb-2">They already hold this against you: {R.map((x) => x.t).join("; ")}.</p>}
    <div className="ch-acts"><button type="button" className="ch-b" data-do="no" onClick={() => answerAttack(false)} style={{ background: T.gold, color: onGold(), border: "1px solid " + T.gold }}>Leave it</button><button type="button" className="ch-b" data-do="yes" onClick={() => answerAttack(true)} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }}>Do it anyway</button></div>
    <label className="bk-no" style={{ color: T.soft }}><input type="checkbox" checked={!warnAttack} onChange={(ev) => setWarnAttack(!ev.target.checked)} /> Do not ask me again. You can switch it on again in the Options.</label>
  </Inside></div></div></Moment>;
}
