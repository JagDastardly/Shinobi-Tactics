/* What is left of the year, and by who it belongs to. Said in the same words everywhere it matters. */
import React, { createContext, useContext } from "react";
import { T, THEME, onGold } from "../core/theme.js";
import { TIME, hasTime, timeOf } from "../core/time.js";
import { nudge } from "./nudge.js";

/* { c, turn }: the life on screen and how to end its year, for anything that needs to say "no time left" */
export const YearCtx = createContext(null);
export const NONE = { own: "No Training actions left", people: "No actions left", duty: "No actions left" };
export function useSpent(kind) { const y = useContext(YearCtx); return !!(kind && y && y.c && !hasTime(y.c, kind)); }
export const leftFor = (c, kind) => { const t = timeOf(c); return kind === "own" ? t.own + t.any : kind === "people" ? t.people + t.any + t.own + t.duty : t.duty + t.any + t.own + t.people; };

const COL = { duty: "blood", own: "ck", people: "good", any: "gold" };
/* skill points stand next to the time, because both are something to spend (systems/points.js) */
const Points = ({ c, onPick }) => { const n = (c.sp || {}).n || 0, xp = Math.floor((c.sp || {}).xp || 0); return <button type="button" className={"tb-k is-sp" + (n ? " has" : "")} data-sp={n} onClick={onPick} data-hint={(n ? n + (n === 1 ? " skill point" : " skill points") + " to spend" : "Skill points") + "|You earn them with missions, exams, training and people, and spend them in Your Trees. " + xp + " of 100 toward the next one. Press it to open them."} aria-label={"Skill points, " + n + " to spend"} style={{ color: n ? T.gold : T.soft, border: "1px solid " + (n ? T.gold : T.line), background: T.panel }}><b>Skill Points</b><span className="tb-n">{n}</span><span className="tb-xp" style={{ background: T.line }}><i style={{ width: xp + "%", background: T.gold }} /></span></button>; };
export function TimeBar({ c, onPick, onTrees, most = 9 }) {
  const t = timeOf(c), f = c.timeFull || t; const ks = Object.keys(TIME).filter((k) => (f[k] || 0) > 0 || t[k] > 0); const inf = c.cheats && c.cheats.infActions;
  return <div className="tb" role="group" aria-label="What is left of the year">{ks.map((k) => { const n = t[k], all = Math.min(9, Math.max(f[k] || 0, n)); const out = !n && !inf; return (
    <button key={k} type="button" className={"tb-k" + (out ? " is-out" : "")} onClick={onPick ? () => onPick(k) : undefined} data-time={k} data-left={n} data-hint={TIME[k][0] + (out ? ": none left this year" : ": " + n + " left this year") + "|" + TIME[k][1] + (onPick ? " Press it to see what you can do with it." : "")} aria-label={TIME[k][0] + ", " + (n || "none") + " left this year"} style={{ color: out ? T.dim : T.text, border: "1px " + (out ? "dashed " : "solid ") + T.line, background: T.panel, opacity: out ? 0.82 : 1 }}><b>{TIME[k][0]}</b>{out ? <em>none left</em> : <span className="tb-p">{n > most || (most < 9 && all > most) ? n : Array.from({ length: all }).map((_, i) => <i key={i} style={{ background: i < n ? T[COL[k]] : "transparent", borderColor: T[COL[k]] }} />)}</span>}</button>); })}{onTrees && c.age >= 6 && <Points c={c} onPick={onTrees} />}</div>;
}
/* at the top of a window that spends it: how many are left, and what to do when there are none */
export function TimeLeft({ kind = "own", what = ["Training action", "Training actions"] }) {
  const y = useContext(YearCtx); if (!y || !y.c) return null; const c = y.c; if (c.cheats && c.cheats.infActions) return null; const n = leftFor(c, kind), t = timeOf(c);
  /* the bar at the top counts Training and Spare apart, so this says both numbers and never one that stands nowhere else */
  const both = kind === "own" && t.any > 0, line = !both ? n + " " + (n === 1 ? what[0] : what[1]) + " left this year." : t.own > 0 ? t.own + " " + (t.own === 1 ? what[0] : what[1]) + " and " + t.any + " Spare left this year." : "No " + what[1] + " left, but " + t.any + " Spare.";
  return n > 0 ? <p className="tl" data-timeleft={n} style={{ color: T.soft, borderLeft: "3px solid " + T[COL[both && !t.own ? "any" : kind]] }}><b style={{ color: T.text }}>{line}</b>{both ? " Spare actions can be used for anything, also for this." : ""}</p>
    : <div className="tl is-out" data-timeleft="0" role="status" style={{ color: T.text, background: T.gold + (THEME.light ? "26" : "1c"), border: "1px solid " + T.gold }}><div><b>No {what[1]} left this year.</b><span style={{ color: T.soft }}>You get more when the year turns.{leftFor(c, "duty") > 0 ? " You still have other actions." : ""}</span></div>{y.turn && <button data-do="turn" onClick={y.turn} style={{ background: T.gold, color: (THEME.light ? "#f6f0e0" : onGold()), border: 0 }}>End the year</button>}</div>;
}
/* said once, the moment it runs out */
export function tellTime(c, had) {
  if (c.cheats && c.cheats.infActions) return; if ((c.actions || 0) < 1) { nudge("That was the last of this year. End the year when you are ready."); return; }
  if (had && !hasTime(c, "own")) { const t = timeOf(c); nudge("No Training actions left this year. You still have actions for " + [t.duty > 0 && "duty", t.people > 0 && "people"].filter(Boolean).join(" and ") + "."); }
}
