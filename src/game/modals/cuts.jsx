/* A cutscene on the screen (systems/cuts.js) */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { nextFrame, skipCut } from "../systems/cuts.js";
import { linePic } from "../ui/decisionPic.jsx";
import { lookOfLife } from "../ui/figures.js";
import { Row } from "../ui/pieces.jsx";
import { Stage } from "./stage.jsx";

const Frame = ({ game, q }) => {
  const { c, accent, commit } = game, f0 = q.frames[q.i], f = f0.whole && !lookOfLife(c).slash ? { ...f0, ...f0.whole } : f0, last = q.i + 1 >= q.frames.length, pic = React.useMemo(() => linePic(c, f.pic, q.s, f.txt, f.after, f.next), [q.y, q.k, q.t, q.i]), paras = Array.isArray(f.txt) ? f.txt : [f.txt];
  return <Stage game={game} label={q.t} of={"cut:" + q.k} pic={pic}><div data-cutscene={q.k} data-frame={q.i}>
    <div className="flex justify-between items-baseline gap-3 mb-2"><span style={{ color: accent, fontSize: 13 }} className="font-bold">{[q.t, q.head].filter(Boolean).join(", ")}</span>{q.frames.length > 1 && <span style={{ color: T.dim, fontSize: 12.5 }}>{q.i + 1} of {q.frames.length}</span>}</div>
    {paras.map((t, i) => <p key={i} style={{ fontFamily: SERIF, fontSize: 17.5, lineHeight: 1.5, color: f.k === "b" ? T.bad : f.k === "e" ? T.epic : T.text }} className="mb-3">{t}</p>)}
    <Row label={last ? "Continue" : "Go on"} onClick={() => commit((c2) => nextFrame(c2))} tone={accent} />{!last && <button type="button" data-do="skip" onClick={() => commit((c2) => skipCut(c2))} style={{ color: T.dim, fontSize: 13 }} className="w-full py-2">Skip this</button>}
  </div></Stage>;
};
/* somebody who has just left scratches through their headband first (modals/cut.jsx). The pictures after that show it */
export function cutsModal(game) { const { c, bt, quest, yearFlash } = game, q = c && !c.last && !(c.films9 || []).length && !game.cut && !c.cutAsk && !bt && !quest && yearFlash == null && !c.dilemma && c.alive !== false && (c.cuts || [])[0]; return q ? <Frame key={q.k + q.y + q.i + q.t} game={game} q={q} /> : null; }
