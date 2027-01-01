/* Forms, and techniques that take something for good. The Eight Gates have buttons of their own: ui/gateLadder.jsx
     <FormBtn k f on off left note go />   one form in a fight, as ui of both kinds of fights uses it (screens/tactics.jsx, screens/battleMenu.jsx)
     tollOf(m)    what a technique takes for good, in a few words, or null      deadly(m)   whether it kills whoever uses it */
import React from "react";
import { T } from "../core/theme.js";
import { costWord } from "../core/years.js";
import { ULT_RULES } from "../battle/forms.js";

const costOf = (m) => (ULT_RULES[m.base || m.name] || {}).cost2 || {};
export const deadly = (m) => !!(m && costOf(m).fatal);
export const tollOf = (m) => { const k = m ? costOf(m) : {}; return k.fatal ? "You die of it as soon as the fight is over, and nobody can stop that." : k.lifespan ? "Takes " + costWord(k.lifespan) + "." : null; };
export const DIES = <><span className="bt-skill-n">Use it all the same?</span><span className="bt-skill-s">You die of it when the fight is over. Press again</span></>;
export function FormBtn({ k, f, on, off, left, note, sub, go }) {
  const style = { background: on ? T.epic + "26" : T.panel, border: "1px solid " + T.epic + (on ? "" : "88"), color: off ? T.dim : T.text };
  return <button type="button" className={"bt-skill-b" + (off ? " is-off" : "")} data-form-b={k} aria-disabled={on || off} onClick={() => { if (!on && !off) go(); }} style={style}><span className="bt-skill-n">{f.n}</span><span className="bt-skill-s" style={{ color: T.soft }}>{on ? left + (left === 1 ? " turn left" : " turns left") : note || (f.enter || 0) + " chakra, " + f.turns + " turns"}</span>{sub}</button>;
}
