/* A mask that somebody makes: its shape, its eyes, what is on it, and two colors. The parts are in data/uniforms.js, MASK, and ui/hunterMask.js draws them.
   It is used for the hunter-nin (modals/hunter.jsx), for a group of your own (modals/orgs.jsx) and for a village of your own (modals/makers.jsx) */
import React from "react";
import { T } from "../core/theme.js";
import { MASK } from "../data/uniforms.js";

export const MASK0 = { form: "human", eyes: "slit", art: "none", c: MASK.c[0], m: MASK.m[0] };
const HALF = ["none", "rays", "rings", "chisel"], COLORS = { "#e9ecea": "White", "#e8dcc2": "Bone", "#7a5534": "Brown", "#4a4f63": "Slate", "#1c1a22": "Black", "#7d322c": "Dark red", "#2f5a45": "Green", "#2b3950": "Blue", "#c8392c": "Red", "#4f7fa3": "Light blue", "#d9a441": "Gold", "#17101a": "Black", "#e8e0cd": "Cream", "#8aa05c": "Moss", "#8c6bb0": "Violet" };
export const pickStyle = (on, col) => ({ background: on ? col + "2e" : T.panel, border: "1px solid " + (on ? col : T.line), color: T.text });
export function MaskPick({ mk, put, col }) {
  const g = col || T.gold;
  return <div className="og-mk" style={{ background: T.panel2, border: "1px solid " + T.line }}>{[["form", "Shape"], ["eyes", "Eyes"], ["art", "What Is on It"], ["c", "Mask"], ["m", "Paint"]].map(([k, n]) => <div key={k}><b style={{ color: T.text }}>{n}</b>
    {k === "c" || k === "m" ? <div className="og-d" role="group" aria-label={n}>{MASK[k].map((x) => <button key={x} type="button" data-mk={k + ":" + x} title={COLORS[x] || x} aria-label={n + ": " + (COLORS[x] || x)} aria-pressed={mk[k] === x} onClick={() => put({ ...mk, [k]: x })} style={{ background: x, border: "2px solid " + (mk[k] === x ? g : T.line), boxShadow: mk[k] === x ? "0 0 0 2px " + g : "none" }} />)}</div>
      : <div className="og-c" role="group" aria-label={n}>{MASK[k].filter(([id]) => k !== "art" || mk.form !== "half" || HALF.includes(id)).map(([id, x]) => <button key={id} type="button" data-mk={k + ":" + id} aria-pressed={mk[k] === id} onClick={() => put({ ...mk, [k]: id, ...(k === "form" && id === "half" && !HALF.includes(mk.art) ? { art: "none" } : {}) })} style={pickStyle(mk[k] === id, g)}>{x}</button>)}</div>}</div>)}</div>;
}
