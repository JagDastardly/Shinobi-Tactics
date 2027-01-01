/* What has taken years off somebody, and what that means (core/years.js). Nothing at all for everybody else */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { bodyAge, lostTo, lostYears, yearsWord } from "../core/years.js";

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export function LostYears({ c }) {
  const n = lostYears(c); if (!n) return null; const row = { display: "flex", justifyContent: "space-between", gap: 12, padding: "5px 0", borderBottom: "1px solid " + T.line, fontSize: 14.5, color: T.text };
  return <section data-lost-years={n} style={{ margin: "12px 0" }}><b style={{ color: T.bad, fontFamily: SERIF, fontSize: 16 }}>Years Lost</b>
    {lostTo(c).map(([of, k]) => <div key={of} style={row}><span>{cap(of)}</span><b style={{ color: T.bad }}>{k === 1 ? "1 year" : k + " years"}</b></div>)}
    <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.45, margin: "6px 0 0" }}>You are {c.age}, and your body is as old as that of somebody of {bodyAge(c)}. Old age begins {yearsWord(n)} earlier for you.</p></section>;
}
