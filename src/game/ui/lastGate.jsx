/* Buttons for what cannot be taken back: the eighth Gate, and a technique that kills whoever uses it. They ask once more before anything happens.
     <FormBtn k f on off left note go />   one form in a fight, as ui of both kinds of fights uses it (screens/tactics.jsx, screens/battleMenu.jsx)
     tollOf(m)    what a technique takes for good, in a few words, or null      deadly(m)   whether it kills whoever uses it */
import React from "react";
import { T } from "../core/theme.js";
import { costWord } from "../core/years.js";
import { EIGHTH } from "../data/gates.js";
import { ULT_RULES } from "../battle/forms.js";
import { Sure } from "./pieces.jsx";

const costOf = (m) => (ULT_RULES[m.base || m.name] || {}).cost2 || {};
export const deadly = (m) => !!(EIGHTH && m && costOf(m).fatal);
export const tollOf = (m) => { const k = m ? costOf(m) : {}; return k.fatal ? (EIGHTH ? "You die of it as soon as the fight is over, and nobody can stop that." : null) : k.lifespan ? "Takes " + costWord(k.lifespan) + "." : null; };
export const DIES = <><span className="bt-skill-n">Use it all the same?</span><span className="bt-skill-s">You die of it when the fight is over. Press again</span></>;
export function FormBtn({ k, f, on, off, left, note, sub, go }) {
  const style = { background: on ? T.epic + "26" : T.panel, border: "1px solid " + (f.last ? T.blood : T.epic) + (on ? "" : "88"), color: off ? T.dim : T.text }, inside = <><span className="bt-skill-n">{f.n}</span><span className="bt-skill-s" style={{ color: T.soft }}>{on ? left + (left === 1 ? " turn left" : " turns left") : note || (f.last ? "once in a life" : (f.enter || 0) + " chakra") + ", " + f.turns + " turns"}</span>{sub}</>;
  if (f.last && !on && !off) return <Sure className="bt-skill-b" data-last={k} onSure={go} style={style} ask={<><span className="bt-skill-n">Open it?</span><span className="bt-skill-s">Hardly anybody has ever lived through it. Press again</span></>}>{inside}</Sure>;
  return <button className={"bt-skill-b" + (off ? " is-off" : "")} aria-disabled={on || off} onClick={() => { if (!on && !off) go(); }} style={style}>{inside}</button>;
}
