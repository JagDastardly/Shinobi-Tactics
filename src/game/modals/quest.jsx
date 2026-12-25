/* modals/quest */
import React from "react";
import { optionNote, suits } from "../systems/temper.js";
import { Moment } from "./scene.jsx";
import { Case } from "./case.jsx";
import { SERIF, T } from "../core/theme.js";
import { TT } from "../data/shinobi.js";
import { AH } from "../world/calendar.js";
import { HARD_QS, trustOf } from "../world/minds.js";
import { cap } from "../world/kagelines.js";
import { STAT_KEYS, cl } from "../core/helpers.js";
import { DILEMMAS } from "../life/dilemmas.js";
import { ON, glass } from "../ui/art.jsx";
import { Option, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";
import { ask } from "../systems/registry.js";

export function questModal(game) {
  const { quest, accent, c, choose, startBattle, setQuest } = game;
  if (quest && quest.type === "case") return <Case game={game} />;
  return (quest && quest.type !== "exam" && (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3" style={{ background: "rgba(4,5,8,.9)" }}>
      <div style={{ background: T.ink, border: "1px solid " + T.line, borderRadius: 14 }} className="w-full max-w-lg p-5">
        <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">{quest.key}-RANK</div>
        <h2 className="text-xl font-bold mb-2">{quest.story.t}</h2>
        <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm leading-relaxed mb-4">{quest.story.i}</p>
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
        <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">{(quest.kind === "academy" ? TT(c, "grad") : TT(c, "exam")).toUpperCase()}{quest.steps.length > 1 ? " · STAGE " + (quest.step + 1) + " OF " + quest.steps.length : ""}</div>
        <h2 className="text-xl font-bold mb-1">{quest.steps[quest.step].n}</h2>
        <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">{quest.steps[quest.step].d}</p>
        <div className="flex gap-2 mb-4">{quest.steps.map((s, i) => <span key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i < quest.step ? accent : T.line }} />)}</div>
        <div style={{ color: T.dim }} className="text-xs mb-3">{quest.steps.length === 1 ? "One fight. Win it." : "Won so far: " + quest.passes + ". You need " + examNeed(quest.steps.length) + " of " + quest.steps.length + "."}</div>
        <button onClick={attemptStep} style={{ background: accent, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold">
          {quest.steps[quest.step].battle ? "Step into the ring" : "Attempt · " + STAT_KEYS.find((s) => s[0] === quest.steps[quest.step].stat)[1] + " " + grade(c.stats[quest.steps[quest.step].stat]) + " vs " + grade(quest.steps[quest.step].dc)}
        </button>
      </div>
    </div>
  ));
}

export function dilemmaModal(game) {
  const { c, accent, commit } = game;
  return (c.dilemma && (() => {
    const d = DILEMMAS.find((x) => x.id === c.dilemma);
    if (!d) return null;
    return (
      <Moment label="A decision"><div className="fixed inset-0 z-50 flex items-center justify-center p-3" style={{ background: "rgba(4,5,8,.93)" }}>
        <div style={{ ...glass(accent), maxWidth: 560, width: "100%", maxHeight: "92dvh", overflowY: "auto" }} className="p-5 sl-rise">
          <div style={{ color: accent, letterSpacing: ".24em", fontSize: 12 }} className="font-bold mb-1">A DECISION · {AH(c.year)}</div>
          <h2 style={{ fontFamily: SERIF, fontSize: 24, lineHeight: 1.1 }} className="font-bold mb-2">{typeof d.t === "function" ? d.t(c) : d.t}</h2>
          <p style={{ fontFamily: SERIF, color: T.soft, lineHeight: 1.55 }} className="text-sm mb-4">
            {d.id === "marriage" && c.crush ? c.crush.name + " asked you tonight, in the plainest words either of you has ever used, whether this is going somewhere." : typeof d.d === "function" ? d.d(c) : typeof d.d === "string" ? d.d : ""}
          </p>
          {d.id === "hardq" && (c.dilemmaCtx || {}).voices && HARD_QS[c.dilemmaCtx.q] && (
            <div className="mb-3 sl-stances">
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-1.5">WHERE THEY STAND</div>
              {c.dilemmaCtx.voices.map((vc, i) => {
                const tr = trustOf(c, vc.name);
                return (
                  <div key={i} style={{ borderLeft: "3px solid " + [T.blood, T.good, T.gold][vc.opt] , paddingLeft: 9, marginBottom: 7 }}>
                    <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{vc.name}{vc.role ? <span style={{ color: T.dim, fontWeight: 400, fontSize: 12 }}> {vc.role}</span> : null}</span><span style={{ color: T.dim, fontSize: 12 }}>trust {tr.v}</span></div>
                    <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{cap(HARD_QS[c.dilemmaCtx.q].o[vc.opt].s)}. <span style={{ color: T.dim }}>Why: {vc.why}.</span></div>
                  </div>
                );
              })}
            </div>
          )}
          {d.a.map((opt, i) => (
            suits(c, opt) && <Option key={i} note={optionNote(c, opt)} label={typeof opt.t === "function" ? opt.t(c) : opt.t} sub={typeof opt.s === "function" ? opt.s(c) : opt.s} onClick={() => { const go = () => commit((c2, L2) => { const dd = DILEMMAS.find((x) => x.id === c2.dilemma); const n = L2.length, say = (t) => (typeof t === "function" ? t(c2) : t); if (dd) { const about = say(dd.t), chose = say(dd.a[i].t); ask("chose", c2, "D:" + dd.id, i, {}); dd.a[i].e(c2, L2); if (L2[n]) { L2[n].of = about; L2[n].did = chose; } } c2.dilemma = null; c2.dilemmaCtx = null; }); if (opt.breaks) game.guard(opt.breaks, go); else go(); }} />
          ))}
        </div>
      </div></Moment>
    );
  })());
}
