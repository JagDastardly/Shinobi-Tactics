/* modals/quest */
import React from "react";
import { RISK } from "../data/lore.js";
import { optionNote, suits } from "../systems/temper.js";
import { Moment } from "./scene.jsx";
import { Case } from "./case.jsx";
import { SERIF, T } from "../core/theme.js";
import { TT } from "../data/shinobi.js";
import { AH } from "../world/calendar.js";
import { trustOf } from "../world/minds.js";
import { cap } from "../world/kagelines.js";
import { STAT_KEYS, cl } from "../core/helpers.js";
import { DILEMMAS } from "../life/dilemmas.js";
import { ON, glass } from "../ui/art.jsx";
import { Option, Row, Lbl } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";
import { ask } from "../systems/registry.js";
import { DecisionPic, picAt } from "../ui/decisionPic.jsx";

/* one low band above the text, where there is a line for it in data/missionPics.js */
function Band({ c, k, s, label }) { const pic = React.useMemo(() => picAt(c, k, s), [k, c.year]); return pic ? <div className="mb-3" data-pic={k}><DecisionPic c={c} pic={pic} label={label} /></div> : null; }

export function questModal(game) {
  const { quest, accent, c, choose, startBattle, setQuest } = game;
  if (quest && quest.type === "case") return <Case game={game} />;
  return (quest && quest.type !== "exam" && (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3" style={{ background: "rgba(4,5,8,.9)" }}>
      <div style={{ background: T.ink, border: "1px solid " + T.line, borderRadius: 14 }} className="w-full max-w-lg p-5">
        <Band c={c} k={"one:" + quest.story.t} label={quest.story.t} />
        <Lbl c={accent}>{RISK[quest.key] || quest.key + "-Rank"}</Lbl>
        <h2 className="text-xl font-bold mb-2">{quest.story.t}</h2>
        <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="leading-relaxed mb-4">{quest.story.i}</p>
        {quest.story.c ? (
          <>
            <div style={{ color: T.dim }} className="text-xs mb-2">{quest.story.c.q}</div>
            {quest.story.c.a.map((o, i) => <Row key={i} label={o.t} sub={STAT_KEYS.find((s) => s[0] === o.stat)[1] + ", you have " + grade(c.stats[o.stat]) + ". It decides who has the better start"} right={Math.round(cl(50 + (c.stats[o.stat] - o.dc) * 2.2, 15, 92)) + "%"} onClick={() => choose(i)} />)}
          </>
        ) : (
          <button onClick={() => startBattle(quest.story.e, { type: quest.type, key: quest.key, story: quest.story }, 0)} style={{ background: accent, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold">Engage</button>
        )}
        <button onClick={() => setQuest(null)} style={{ color: T.dim }} className="w-full text-xs mt-2 py-2">Back out</button>
      </div>
    </div>
  ));
}

export function examModal(game) {
  const { quest, accent, c, examNeed, attemptStep } = game;
  return (quest && quest.type === "exam" && (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3" style={{ background: "rgba(4,5,8,.9)" }}>
      <div style={{ background: T.ink, border: "1px solid " + T.line, borderRadius: 14 }} className="w-full max-w-lg p-5">
        {quest.kind === "academy" && <Band c={c} k="grad:academy" label={TT(c, "grad")} />}
        <Lbl c={accent}>{(quest.kind === "academy" ? TT(c, "grad") : TT(c, "exam")).replace(/^the /, "The ").replace(/^./, (x) => x.toUpperCase())}{quest.steps.length > 1 ? " · Stage " + (quest.step + 1) + " of " + quest.steps.length : ""}</Lbl>
        <h2 className="text-xl font-bold mb-1">{quest.steps[quest.step].n}</h2>
        <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">{quest.steps[quest.step].d}</p>
        <div className="flex gap-2 mb-4">{quest.steps.map((s, i) => <span key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i < quest.step ? accent : T.line }} />)}</div>
        {(quest.did || []).length > 0 && <ul data-did style={{ listStyle: "none", padding: 0, margin: "0 0 12px" }}>{quest.did.map(([n, ok]) => <li key={n} style={{ color: ok ? T.good : T.bad, fontSize: 14.5 }}>{ok ? "\u2713 " : "\u2717 "}{n}: {ok ? "passed" : "failed"}</li>)}</ul>}
        <div style={{ color: T.dim }} className="text-xs mb-3">{quest.steps.length === 1 ? "One fight. Win it." : "Won so far: " + quest.passes + ". You need " + examNeed(quest.steps.length) + " of " + quest.steps.length + "."}</div>
        <button onClick={attemptStep} style={{ background: accent, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold">
          {quest.steps[quest.step].battle ? "Step into the ring" : "Attempt · " + STAT_KEYS.find((s) => s[0] === quest.steps[quest.step].stat)[1] + " " + grade(c.stats[quest.steps[quest.step].stat]) + " vs " + grade(quest.steps[quest.step].dc)}
        </button>
      </div>
    </div>
  ));
}

/* who wants this answer, and why. Everybody who speaks stands below the answer that they are for */
function Voices({ c, i }) {
  const l = ((c.dilemmaCtx || {}).voices || []).filter((v) => v.opt === i); if (!l.length) return <p className="dq-no" style={{ color: T.dim }}>Nobody has spoken for this so far.</p>;
  return <ul className="dq-for" data-for={i}>{l.map((v) => { const t = trustOf(c, v.name); return <li key={v.name} style={{ color: T.soft }}><b style={{ fontFamily: SERIF, color: T.text }}>{v.name}</b>{v.role ? ", " + v.role : ""}. {cap(v.why)}. {t.why.length > 0 && <i style={{ color: T.dim }}>{t.word}.</i>}</li>; })}</ul>;
}
export function dilemmaModal(game) {
  const { c, accent, commit } = game;
  return (c.dilemma && (() => {
    const d = DILEMMAS.find((x) => x.id === c.dilemma);
    if (!d) return null;
    return (
      <Moment label="A decision"><div className="fixed inset-0 z-50 flex items-center justify-center p-3" style={{ background: "rgba(4,5,8,.93)" }}>
        <div style={{ ...glass(accent), maxWidth: 560, width: "100%", maxHeight: "92dvh", overflowY: "auto" }} className="p-5 sl-rise">
          <Band c={c} k={"dl:" + d.id} s={c.dilemmaCtx && typeof c.dilemmaCtx === "object" ? { vid: c.dilemmaCtx.vid, pl: c.dilemmaCtx.pl } : null} label="A decision" />
          <Lbl c={accent}>A Decision · {AH(c.year)}</Lbl>
          <h2 style={{ fontFamily: SERIF, fontSize: 24, lineHeight: 1.1 }} className="font-bold mb-2">{typeof d.t === "function" ? d.t(c) : d.t}</h2>
          <p style={{ color: T.soft, lineHeight: 1.55, fontSize: 14.5 }} className="mb-4">
            {typeof d.d === "function" ? d.d(c) : typeof d.d === "string" ? d.d : ""}
          </p>
          {d.a.map((opt, i) => (
            suits(c, opt) && <React.Fragment key={i}><Option note={optionNote(c, opt)} label={typeof opt.t === "function" ? opt.t(c) : opt.t} sub={typeof opt.s === "function" ? opt.s(c) : opt.s} onClick={() => { const go = () => commit((c2, L2) => { const dd = DILEMMAS.find((x) => x.id === c2.dilemma); const n = L2.length, say = (t) => (typeof t === "function" ? t(c2) : t); if (dd) { const about = say(dd.t), chose = say(dd.a[i].t); ask("chose", c2, "D:" + dd.id, i, {}); dd.a[i].e(c2, L2); if (L2[n]) { L2[n].of = about; L2[n].did = chose; } } c2.dilemma = null; c2.dilemmaCtx = null; }); if (opt.breaks) game.guard(opt.breaks, go); else go(); }} />{d.id === "hardq" && <Voices c={c} i={i} />}</React.Fragment>
          ))}
        </div>
      </div></Moment>
    );
  })());
}
