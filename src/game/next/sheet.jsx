/* A window of the game, as a sheet of paper that lies on the picture. What stands to the left of it stays there and still works */
import React from "react";
import { T } from "../core/theme.js";
import { FRONT, WHOLE } from "./nav.js";
const SMALL = /^(of|the|and|in|with|to|for|at|a|by)$/;
export const say = (t) => (typeof t === "string" && t === t.toUpperCase() ? t.toLowerCase().split(" ").map((w, i) => (w === "anbu" ? "ANBU" : i && SMALL.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ") : t);
export const NextNav = React.createContext(null);
/* where a paper goes back to that hangs outside of a life: "Main Menu", or the page on which a life is made */
export const AtMenu = React.createContext(false);
export function Paper({ title, onClose, children, wide, huge, box, said, forms }) {
  const k = forms ? "forms" : WHOLE[title] || (huge ? "huge" : wide ? "wide" : "plain"), menu = React.useContext(AtMenu), way = React.useContext(NextNav), nav = menu ? null : way, last = FRONT.trail[FRONT.trail.length - 1], me = menu ? null : FRONT.now, scr = React.useRef(null); if (me) FRONT.names[me] = say(title);
  /* whoever comes back to a page finds it where they left it */
  React.useLayoutEffect(() => { const e = scr.current; if (e && FRONT.back === me && FRONT.at[me]) e.scrollTop = FRONT.at[me]; FRONT.back = null; }, [me]);
  const back = last && nav ? () => { FRONT.back = last; nav(last); } : onClose, fight = typeof document !== "undefined" && !!document.querySelector(".bt-root"), to = menu ? menu : last && nav ? FRONT.names[last] || "Back" : fight ? "The Fight" : FRONT.home || "Back"; /* in a fight there is no menu to go to */
  return <div ref={box} tabIndex={-1} role="dialog" aria-label={typeof title === "string" ? say(title) : undefined} className={"nx-sheet sl-modal-sheet is-" + k} data-window={k} style={{ color: T.text }}>
    {/* a paper hangs from the beam of the roof. A table does not, and in a fight there is no roof */ fight || ["trees", "mind", "forms"].includes(k) ? null : <i className="nx-rod" aria-hidden />}<header className="nx-head"><span className="nx-split"><button type="button" className="nx-back" data-do="nx-back" aria-label={last && nav ? "Back to " + to : "Close"} onClick={back}>{"\u2190"} {to}</button>{FRONT.cat && !fight && !menu ? <button type="button" className="nx-more" data-drop={FRONT.cat} data-press="1" aria-haspopup="menu" aria-label="Everything beside this page" /> : null}</span><h2>{say(title)}</h2>{FRONT.Ask && !menu ? <FRONT.Ask k={typeof title === "string" ? title : ""} name={say(title)} /> : null}{last && nav ? <button type="button" className="nx-x" aria-label="Close" data-hint={"Close|Back to " + (fight ? "the fight" : FRONT.home || "the page")} onClick={onClose}>{"\u2715"}</button> : null}</header>
    {said}<div ref={scr} className="nx-in sl-scroll" onScroll={(e) => { if (me) FRONT.at[me] = e.currentTarget.scrollTop; }}>{children}</div></div>;
}
