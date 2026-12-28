/* Small parts that the makers of clans, villages and worlds share */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { VALUES } from "../data/customs.js";
import { SIGNS } from "../core/made.js";

export const Drawn = ({ m }) => <g fill="none" stroke="currentColor" strokeWidth={m.w} strokeLinecap="round" strokeLinejoin="round">{(m.l || []).map((p, i) => <path key={i} d={"M" + p.map((q) => q.join(" ")).join("L")} />)}{(m.f || []).map((p, i) => <path key={"f" + i} d={"M" + p.map((q) => q.join(" ")).join("L") + "Z"} fill="currentColor" />)}</g>;
/* the mark of a village that somebody has made */
export const Sign = ({ k, col, size = 34 }) => <svg viewBox="-1.2 -1.2 2.4 2.4" width={size} height={size} aria-hidden style={{ color: col, display: "block" }}><Drawn m={SIGNS[k][1]} /></svg>;
export const box = (on, col) => ({ background: on ? (col || T.gold) + "2e" : T.panel, border: "1px solid " + (on ? col || T.gold : T.line), color: T.text });
export const inp = () => ({ background: T.ink, border: "1px solid " + T.line, color: T.text, fontFamily: SERIF });
/* the three things a village cares about, in order */
export function Cares({ v, set, col, k }) { return <div className="cp-chips" data-cares={k}>{Object.keys(VALUES).map((n) => { const at = v.indexOf(n); return <button key={n} type="button" data-care={n} aria-pressed={at >= 0} title={VALUES[n].d} onClick={() => set(at >= 0 ? v.filter((x) => x !== n) : v.concat([n]).slice(-3))} style={box(at >= 0, col)}>{at >= 0 ? at + 1 + ". " : ""}{n}</button>; })}</div>; }
