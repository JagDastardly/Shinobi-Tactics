/* A stat as people see it: a letter, how far along it is, and a line where the wall is */
import React from "react";
import { T, THEME } from "../core/theme.js";
import { GRADE_COL, GRADES, grade, gradeAt, gradeIdx, gradeSpan } from "../core/grades.js";
import { atWall, openTo, potential, tooYoung } from "../core/growth.js";

const col = (n) => (THEME.light ? "color-mix(in srgb, " + GRADE_COL[gradeIdx(n)] + " 62%, #1c120a)" : GRADE_COL[gradeIdx(n)]);
export const Gr = ({ n, size }) => <b className="gr" style={{ color: col(n || 0), fontSize: size || "inherit" }}>{grade(n)}</b>;
export function GradeBar({ c, k, tall }) {
  const v = c.stats[k], wall = atWall(c, k), pot = potential(c, k);
  return <div className={"gr-track" + (tall ? " is-tall" : "")} style={{ background: THEME.light ? "rgba(60,40,20,.16)" : "rgba(255,255,255,.09)" }}>
    <div className="sl-fill" style={{ width: gradeSpan(v) + "%", background: "linear-gradient(90deg," + GRADE_COL[gradeIdx(v)] + "77," + GRADE_COL[gradeIdx(v)] + ")" }} />
    {GRADES.slice(1).map(([g], i) => <i key={g} style={{ left: ((i + 1) / GRADES.length) * 100 + "%", background: i + 1 === openTo(c, k) + 1 ? (wall ? T.gold : T.soft) : "transparent", width: i + 1 === openTo(c, k) + 1 ? 2.5 : 1, borderLeft: i + 1 === openTo(c, k) + 1 ? "none" : "1px solid rgba(128,128,128,.35)" }} />)}
    {tall && <em style={{ left: Math.min(99, gradeSpan(pot)) + "%", borderBottomColor: T.soft }} />}
  </div>;
}
export const GradeStat = ({ c, k, l }) => (
  <div className="v13-stat" data-stat={k} tabIndex={0} aria-label={l + ", grade " + grade(c.stats[k]) + (tooYoung(c, k) ? ", as good as it can be at " + c.age : atWall(c, k) ? ", at a wall" : ", " + Math.round(gradeAt(c.stats[k]) * 100) + "% of the way through it")}>
    <div className="flex justify-between items-baseline" style={{ fontSize: 12 }}><span style={{ color: T.dim }}>{l}{tooYoung(c, k) ? <span style={{ color: T.gold }}> · too young for more</span> : atWall(c, k) ? <span style={{ color: T.gold }}> · wall</span> : null}</span><Gr n={c.stats[k]} size={16} /></div>
    <GradeBar c={c} k={k} />
  </div>
);
