/* Handing the family over while you are alive, and the elders who live on beside you: systems/elders.js */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { money } from "../core/helpers.js";
import { grade } from "../core/grades.js";
import { askBlock, askElder, eldersOf, handBlock, heirsNow, jobOf, lessonsOf, playOn, retireWays } from "../systems/elders.js";
import { ON } from "../ui/art.jsx";
import { faceFor } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { Modal } from "../ui/pieces.jsx";
import { LastWords } from "../screens/lastWords.jsx";
import { Reckoning } from "../screens/reckoning.jsx";
import { lineOf } from "../systems/lived.js";
import { mend } from "../data/looks.js";
import { bank } from "../systems/nature.js";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""); const HE = (e) => (e.g === "f" ? "her" : "him");
const REL = (e) => (e.rel === "uncle" ? (e.g === "f" ? "aunt" : "uncle") : e.rel);
const feels = (b) => (b >= 75 ? "Proud of you" : b >= 55 ? "Fond of you" : b >= 35 ? "Has some doubts about you" : "Disappointed in you");
/* one elder: who they are, a visit, and what they can teach this year */
function Elder({ game, e }) {
  const { c, commit } = game, [on, set] = useState(false), v = askBlock(c, e, "visit"), t = askBlock(c, e, "teach"), run = (k, x) => { set(false); commit((c2, L) => { askElder(c2, L, e.n, k, x); }); };
  return <div className="el-card" data-elder={e.n} style={{ border: "1px solid " + T.line, background: T.panel }}><Figure look={{ ...mend(e.look), old: e.age >= 62, band: e.vid }} w={64} h={74} crop="bust" still /><div>
    <b style={{ color: T.text, fontFamily: SERIF, fontSize: 16 }}>{e.n}</b><span style={{ color: T.soft }}>Your {REL(e)}, {e.age}, {jobOf(e)}. {feels(e.bond)}.</span>
    <div className="ch-acts"><button className="ch-b" data-do="elder-visit" disabled={!!v} onClick={() => run("visit")} style={{ background: T.panel2, border: "1px solid " + T.line, color: v ? T.dim : T.text }}>{v || "Visit " + HE(e) + " · 1 People"}</button><button className="ch-b" data-do="elder-learn" disabled={!!t} aria-expanded={on} onClick={() => set(!on)} style={{ background: on ? T.gold + "22" : T.panel2, border: "1px solid " + (on ? T.gold : T.line), color: t ? T.dim : T.text }}>{t || "Learn from " + HE(e) + " · 1 Training"}</button></div>
    {on && !t && <div className="cl-pick" role="group" aria-label={"What " + F(e.n) + " can teach you"}>{lessonsOf(c, e).map((q) => <button key={q.k} data-lesson={q.k} onClick={() => run("teach", q.k)} style={{ border: "1px solid " + T.line, background: T.panel2, color: T.text }}><b>{q.n}</b><span style={{ color: T.soft }}>{q.d}.</span></button>)}</div>}
  </div></div>;
}
export function Elders({ game }) { const l = eldersOf(game.c); return l.length ? <>{l.map((e) => <Elder key={e.n} game={game} e={e} />)}</> : null; }
/* the way in. Only for somebody who wants it, and only when it is possible */
export function HandRow({ game }) {
  const { c, setModal } = game; if (playOn() === "off" || c.age < 45 || c.alive === false) return null; const no = handBlock(c);
  return <button className="ch-row" data-row="handover" disabled={!!no} onClick={() => setModal("handover")} style={{ background: T.panel, border: "1px solid " + (no ? T.line : T.gold), color: T.text }}><span><b>Hand the family over</b><i style={{ color: T.soft }}>Live on as an elder, and play on as one of your children.</i></span><em style={{ color: no ? T.dim : T.gold }}>{no || "Choose who"}</em></button>;
}

function Hand({ game }) {
  const { c, setModal, accent, nextGeneration } = game, l = heirsNow(c), [who, setWho] = useState(l.length === 1 ? l[0][1] : null), ways = retireWays(c), [ret, setRet] = useState(null), no = handBlock(c); if (no) return null; const kid = who === null ? null : c.kids[who];
  const pick = (on) => ({ border: "1px solid " + (on ? T.gold : T.line), background: on ? T.gold + "22" : T.panel, color: T.text });
  return <Modal wide title="HAND THE FAMILY OVER" accent={accent} onClose={() => setModal(null)}>
    <p style={{ fontFamily: SERIF, color: T.soft, fontSize: 15.5, lineHeight: 1.5 }} className="mb-3">You stop playing {c.name} and go on as somebody younger. {F(c.name)} lives on as an elder: with the same face, the same temperament and the same opinions, and can teach whoever comes next one thing a year.</p>
    <h3 className="ho-h" style={{ color: T.text }}>1. Who takes over?</h3>
    <div className="cl-pick ho-who">{l.map(([k, i]) => <button key={i} data-heir={k.name} aria-pressed={who === i} onClick={() => setWho(i)} style={pick(who === i)}><Figure look={faceFor(c, k)} w={52} h={58} crop="bust" still /><b>{k.name}</b><span style={{ color: T.soft }}>{k.age}, {grade(k.pw || 0)}{k.relative ? ", your " + k.relative : ""}{k.age >= 13 ? ". " + lineOf(c, k).replace(/\.$/, "") : ""}</span></button>)}</div>
    <h3 className="ho-h" style={{ color: T.text }}>2. What will you do afterward?</h3>
    <div className="cl-pick">{ways.map((r) => <button key={r.id} data-ret={r.id} aria-pressed={ret === r.id} onClick={() => setRet(r.id)} style={pick(ret === r.id)}><b>{r.n}</b><span style={{ color: T.soft }}>{r.d}</span></button>)}</div>
    <h3 className="ho-h" style={{ color: T.text }}>3. What do you leave them one day?</h3>
    <p className="ch-note" style={{ color: T.soft }}>These go to them when you die, and not before.</p><LastWords game={game} />
    <Reckoning game={game} heirs before />
    <dl className="cl-kv" style={{ margin: "14px 0" }}><div><dt style={{ color: T.soft }}>They get at once</dt><dd style={{ color: T.text }}>{[c.house ? "The house" : null, c.clan !== "Civilian-born" ? "what the clan keeps, and its goal" : null, money(50000) + " to begin with"].filter(Boolean).join(", ")}</dd></div><div><dt style={{ color: T.soft }}>When you die</dt><dd style={{ color: T.text }}>{money(Math.round(c.ryo * 0.35))}, your heirloom and your last words</dd></div></dl>
    <button data-do="hand-over" disabled={who === null || !ret} onClick={() => { bank(c); setModal(null); nextGeneration(kid.name, who, { ret }); }} style={{ background: who === null || !ret ? T.panel2 : T.gold, color: who === null || !ret ? T.dim : ON(), borderRadius: "var(--rad, 10px)", border: "1px solid " + T.line }} className="w-full py-3 font-bold">{who === null ? "Choose who takes over" : !ret ? "Choose what you will do" : "Play on as " + kid.name + ". You cannot go back"}</button>
  </Modal>;
}
export function handModal(game) { return game.modal === "handover" && game.c && game.c.alive !== false ? <Hand game={game} /> : null; }
