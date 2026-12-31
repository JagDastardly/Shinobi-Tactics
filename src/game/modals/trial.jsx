/* The graduation exam, the first battle and the judgment of the head of a clan on screen (systems/trials.js): one large scene and one question at a time, like the Chunin Exams */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { STAT_KEYS } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { TRIAL_SCENES } from "../data/trialScenes.js";
import { oddsWord } from "../systems/scenes.js";
import { NAMES, choose, closeTrial, endOf, fightFor, introOf, judgesNow, onward, partNow, pastOf, say, titleOf } from "../systems/trials.js";
import { ON, glass } from "../ui/art.jsx";
import { Inside, Row, ToTop, roll } from "../ui/pieces.jsx";
import { SceneView } from "../ui/sceneView.jsx";
import { castOf, colorsOf, lookFor2 } from "../ui/trialCast.js";

const skill = (k) => (STAT_KEYS.find((s) => s[0] === k) || [0, k])[1];
export function trialModal(game) {
  const { c, accent, commit, startBattle, bt } = game; if (!c || !c.trial || bt || c.alive === false) return null;
  const E = c.trial, act = (fn) => () => commit((z, L) => fn(z, L)), part = E.stage === "end" ? null : partNow(c), end = E.stage === "end" ? endOf(c) : null, past = pastOf(c), now = past[past.length - 1], id = end ? E.kind + (end.up ? ":up" : ":down") : part.id, scene = TRIAL_SCENES[id], fail = E.kind === "yard" ? "Failed" : "Went wrong", good = E.kind === "yard" ? "Passed" : "Went well";
  const H = ({ children }) => <h2 style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.15, color: T.text }} className="font-bold mb-1">{children}</h2>, Txt = ({ children, c: col }) => <p style={{ fontFamily: SERIF, color: col || T.soft, fontSize: 16, lineHeight: 1.55 }} className="mb-3">{children}</p>;
  const sub = (a) => (a.fight ? "A fight. " + (E.kind === "head" ? "If you win, all four of them are easier to convince." : E.kind === "first" ? "You can win it or lose it, and somebody watches you." : "It counts if you win it.") : a.rel ? "Depends on how much " + firstName(E.who[a.rel].name) + " likes you: " + oddsWord(a.odds) : a.stat ? skill(a.stat) + ": " + oddsWord(a.odds) : null);
  const fight = () => { const f = fightFor(c); startBattle(f.key, { type: "exam", trial: E.kind, iron: f.iron }, f.adv, f.line, { name: f.who, title: f.title, desc: f.desc, look: lookFor2(c, E, f.k) }); };
  const judges = judgesNow(c), names = NAMES[E.kind], at = end ? names.length : E.i;
  let body = null; const gap = judges.length > 0 && !end ? 0 : 12;
  if (E.stage === "part") body = <>
    {E.i === 0 && <Txt>{introOf(c)}</Txt>}<H>{part.n}</H><Txt c={T.text}>{part.t}</Txt>
    {part.a.map((a, i) => <Row key={i} label={a.t} sub={sub(a)} tone={a.fight ? T.blood : undefined} onClick={a.fight ? fight : act((z, L) => choose(z, L, i))} />)}
    {E.i === 0 && <Row label="Not today" sub="You can still do it later in the year." onClick={act((z) => { z.trial = null; })} />}
  </>;
  if (E.stage === "told") body = <><H>{now.n}</H><Txt c={T.dim}>You chose: {String(now.did).replace(/[.]$/, "")}.</Txt><Txt c={T.text}>{now.t}</Txt>
    <div data-told={now.ok ? "yes" : "no"} className="mb-3" style={{ fontSize: 14.5, lineHeight: 1.5 }}>{E.kind !== "head" && <b style={{ display: "block", color: now.ok ? T.good : T.bad }}>{now.ok ? good : fail}</b>}{(E.ans[E.ans.length - 1].notes || []).map(([t, k], i) => <span key={i} style={{ display: "block", color: k === "g" ? T.good : T.bad }}>{t}</span>)}</div>
    <Row label={E.i < E.parts.length - 1 ? "Go on" : E.kind === "yard" ? "Hear the result" : "Go to " + (E.kind === "head" ? say(c, "{h}") : say(c, "{v}"))} tone={accent} onClick={act(onward)} /></>;
  if (end) body = <><H>{end.head}</H><Txt c={T.text}>{end.t}</Txt>
    {end.reports ? <><Txt>{end.yes} of 4 speak for you, and {end.need} are needed.</Txt><ul className="ex-r">{end.reports.map((r) => <li key={r.k} style={{ borderLeft: "4px solid " + (r.yes ? T.good : T.line), background: T.panel, color: T.text }}><b>{r.n}</b><span style={{ color: T.soft }}>{r.t}</span><em style={{ color: r.yes ? T.good : T.dim }}>{r.yes ? "For you" : "Not yet"}</em></li>)}</ul></>
      : <ul className="ex-r">{past.map((p) => <li key={p.n} style={{ borderLeft: "4px solid " + (p.ok ? T.good : T.line), background: T.panel, color: T.text }}><b>{p.n}</b><span style={{ color: T.soft }}>{p.did}</span><em style={{ color: p.ok ? T.good : T.dim }}>{p.ok ? good : fail}</em></li>)}</ul>}
    {!end.up && <Txt>{end.reports ? "You can try again next year. They still want to see " + [...new Set(end.reports.filter((r) => !r.yes).map((r) => r.looks))].slice(0, 2).join(", and ") + "." : "You can try again next year. The parts will be different."}</Txt>}
    <button onClick={act((z, L) => closeTrial(game, z, L))} style={{ background: accent, color: ON(), borderRadius: "var(--rad, 10px)" }} className="w-full py-3 font-bold">{end.up ? { yard: "Take the headband", first: "Go home", head: "Bow to " + say(c, "{h}") }[E.kind] : "Go home"}</button></>;
  return <div className={"fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 cx-root" + roll()} style={{ background: T.bg + "f2" }}>
    <div role="dialog" aria-modal="true" aria-label={titleOf(E)} data-trial={E.kind} data-stage={E.stage} style={{ ...glass(accent), maxWidth: 920, width: "100%", maxHeight: "96dvh", overflowY: "auto", background: "linear-gradient(170deg," + T.panel2 + "," + T.ink + ")" }} className="p-5 sl-rise"><Inside>
      <ToTop at={E.stage + E.i} />
      <div className="cx-parts" style={{ gridTemplateColumns: "repeat(" + names.length + ",1fr)" }}>{names.map((n, k) => <span key={n} aria-current={k === at ? "step" : undefined} style={{ color: k === at ? T.text : T.dim, borderTop: "3px solid " + (k < at ? accent : k === at ? accent + "aa" : T.line) }}>{k + 1}. {n}</span>)}</div>
      {scene && <SceneView c={c} scene={colorsOf(c, E, scene)} host={c.village} seed={E.seed + E.i * 7 + (end ? 40 : 0)} who={castOf(c, E, scene, end ? 0 : E.i + 1)} label={end ? end.head : part.n + ". " + part.t} />}
      {judges.length > 0 && !end && <ul className="tr-j" aria-label="Who watches you">{judges.map((j) => <li key={j.k} style={{ color: T.soft }}><b style={{ color: T.text }}>{j.n}</b>{", " + j.role + ", looks at " + j.looks + "."}</li>)}</ul>}
      <div style={{ paddingTop: gap }}>{body}</div>
    </Inside></div>
  </div>;
}
