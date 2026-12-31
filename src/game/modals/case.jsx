/* A mission you settle yourself: what happened so far, the decision now, and how it ended */
import React from "react";
import { RISK } from "../data/lore.js";
import { SERIF, T } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { answerCase, briefOf, caseOf, chanceOf, endCase, endText, factsOf, fightFor, fill, planOf, stepAt, skillName, wayText, withYou } from "../systems/cases.js";
import { ENEMIES } from "../data/shinobi.js";
import { Crest, glass } from "../ui/art.jsx";
import { noise, sideNote } from "../systems/sides.js";
import { Inside, Row, roll } from "../ui/pieces.jsx";
import { Moment } from "./scene.jsx";
import { DecisionPic, casePic } from "../ui/decisionPic.jsx";

const say = (x, f) => (typeof x === "function" ? x(f) : x);
export function Case({ game }) {
  const { quest: q, setQuest, c, commit, startBattle, accent } = game, x = caseOf(q), plan = planOf(q), n = plan.length, now = stepAt(q), F = factsOf(c, q), who = q.by ? q.by + ", " + q.role : q.role;
  const go = (i) => setQuest(answerCase(c, q, i)); const over = q.over && !q.fight, pic = React.useMemo(() => casePic(c, q, over ? "" : q.step === 0 ? briefOf(c, q) + " " + fill(say(now.q, F), F) : fill(say(now ? now.q : "", F), F), over ? { good: q.end === "good", bad: q.end !== "good" && q.end !== "mixed", d: 0, s: {}, was: 1, said: endText(c, q) } : null), [q.id, q.step, q.by, c.year, over]);
  return <Moment label={x.t}><div className={"fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3" + roll()} style={{ background: T.bg + "ee" }}>
    <div data-case={x.id} style={{ ...glass(accent), maxWidth: pic ? (game.next ? 860 : 640) : 600, width: "100%", maxHeight: "92dvh", overflowY: "auto", background: "linear-gradient(170deg," + T.panel2 + "," + T.ink + ")" }} className="p-5 sl-rise"><Inside>
      {pic && <div className={"mb-3" + (roll() ? " sc-band" : "")} data-pic={q.id}><DecisionPic c={c} pic={pic} label={x.t} /></div>}
      <div className="flex justify-between items-baseline gap-2"><span style={{ color: accent, fontSize: 12 }} className="font-bold">{x.rogue ? RISK[{ C: "Low", B: "Mid", A: "High", S: "Extreme" }[x.r]] : x.r + "-Rank"}</span><span style={{ color: T.dim, fontSize: 12.5 }}>Asked for by {who}</span></div>
      <h2 style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.12 }} className="font-bold mt-1 mb-2">{x.t}</h2>
      <div className="flex gap-1.5 mb-3" role="img" aria-label={"Decision " + Math.min(n, q.step + 1) + " of " + n}>{plan.map((s, i) => <i key={i} style={{ flex: 1, height: 4, borderRadius: "var(--rad, 9px)", background: i < q.step ? (q.lines[i] && q.lines[i].k === "g" ? T.good : T.bad) : i === q.step && !over ? accent : T.line }} />)}</div>
      {q.sides && (() => { const n = sideNote(c, q); return n && <p className="cs-side mb-3" data-side={n.vid || "none"} style={{ border: "1px solid " + (n.n >= 60 ? T.bad : n.n >= 40 ? T.gold : T.line), color: T.text, background: T.panel }}>{n.vid && <Crest vid={n.vid} size={20} color="currentColor" />}<span>{n.t}</span></p>; })()}
      {q.step === 0 ? <p style={{ fontFamily: SERIF, color: T.soft, lineHeight: 1.55, fontSize: 15.5 }} className="mb-3">{briefOf(c, q)}</p>
        : <details className="cs-fold mb-2"><summary style={{ color: T.dim, fontSize: 13 }}>{x.rogue ? "The contract" : "The mission"}</summary><p style={{ fontFamily: SERIF, color: T.soft, fontSize: 14.5 }}>{briefOf(c, q)}</p></details>}
      {q.lines.map((l, i) => <p key={i} style={{ fontFamily: SERIF, fontSize: 15.5, lineHeight: 1.5, borderLeft: "3px solid " + (l.k === "g" ? T.good : T.bad), paddingLeft: 10, color: i === q.lines.length - 1 ? T.text : T.soft }} className="mb-2"><span style={{ display: "block", color: T.dim, fontSize: 13 }}>{l.did}</span>{l.t}</p>)}
      {q.fight ? <Row label="Fight" sub={(ENEMIES[q.fight] || {}).name + (q.last ? ". This is what you came for." + (q.adv > 0 ? " You have the advantage." : q.adv < 0 ? " They have the advantage." : "") : ". Winning it saves what can still be saved.")} right={grade((ENEMIES[q.fight] || {}).lvl || 40)} tone={T.bad} onClick={() => { const a = fightFor(c, q); setQuest(null); startBattle(...a); }} />
        : over ? <><p data-case-end={q.end} style={{ fontFamily: SERIF, fontSize: 17, lineHeight: 1.45, color: q.end === "good" ? T.epic : q.end === "mixed" ? T.text : T.bad }} className="mt-3 mb-3">{endText(c, q)}</p><Row label={x.rogue ? "Go on" : "Go home"} sub={x.rogue ? "Take your money and leave" : "Hand in the report"} onClick={() => { commit((c2, L) => { game.spend(c2); endCase(c2, L, q); }); setQuest(null); }} tone={accent} /></>
        : <><p style={{ fontFamily: SERIF, fontSize: 16, lineHeight: 1.45 }} className="mb-2">{fill(say(now.q, F), F)}</p>
          {now.a.map((a, i) => <Row key={i} label={wayText(c, q, i)} sub={(a[1] ? skillName(a[1]) + ", you have " + grade(c.stats[a[1]] || 0) + noise(q, a) : "It always works") + (a[5] && a[5].less ? ". You get less money" : "") + (a[5] && a[5].fight ? ". If it fails, you will have to fight" : a[5] && a[5].hurt ? ". If it fails, you will be hurt" : "")} right={a[1] ? chanceOf(c, q, i) + "%" : "Do it"} onClick={() => go(i)} />)}
          {q.step === 0 && <button onClick={() => setQuest(null)} style={{ color: T.dim }} className="w-full text-xs mt-1 py-2">Do not take it</button>}
          {q.step === 0 && withYou(c) > 0 && <p style={{ color: T.dim, fontSize: 12.5 }}>Whoever comes with you makes every chance a little better.</p>}</>}
    </Inside></div></div></Moment>;
}
