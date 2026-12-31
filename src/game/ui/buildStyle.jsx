/* How a village is built, chosen by a player (data/builds.js). First the picture, and what it is made of in one line. Whoever wants to choose
   everything opens the parts. Used by the page A New Village and by the villages from the main menu.
     like    the known village whose way of life it has: that decides everything nobody has chosen
     built   what has been chosen so far. put(built) keeps a change */
import React, { useState } from "react";
import { colorWord } from "../data/looks.js";
import { SERIF, T } from "../core/theme.js";
import { EDGES, HOUSES, MIDDLES, ROOFS, ROOMS, builtFor } from "../data/builds.js";
import { TownPicture } from "./places.jsx";

const of = (l) => l[Math.floor(Math.random() * l.length)];
export function BuildStyle({ like, name, spot, built, put, accent, stage, flag }) {
  const [inside, setInside] = useState(false), [open, setOpen] = useState(false), own = built || {}, B = builtFor(like, spot, own), full = { ...B, stage: stage || "old", seed: 1, small: 1, flag };
  const box = (on) => ({ background: on ? (accent || T.gold) + "2e" : T.panel, border: "1px solid " + (on ? accent || T.gold : T.line), borderRadius: "var(--rad, 10px)", color: T.text, padding: "8px 12px", textAlign: "left" });
  const set = (k, v) => { const n = { ...own, [k]: v }; if (k === "house" && own.room && own.room === B.room) delete n.room; put(n); setInside(k === "room"); };
  const rows = [["house", "Houses", HOUSES], ["room", "Rooms", ROOMS], ["middle", "In the Middle", MIDDLES], ["edge", "Around the Village", EDGES]];
  return <div data-build>
    <div role="group" aria-label="Picture" style={{ display: "flex", gap: 8, marginBottom: 8 }}>{[[false, "The village"], [true, "A room in it"]].map(([k, n]) => <button key={n} data-build-view={k ? "room" : "town"} aria-pressed={inside === k} onClick={() => setInside(k)} style={box(inside === k)}>{n}</button>)}</div>
    <div style={{ position: "sticky", top: 0, zIndex: 2, height: 210, borderRadius: "var(--rad, 12px)", overflow: "hidden", border: "1px solid " + T.line }}><TownPicture built={full} room={inside} /></div>
    <p style={{ color: T.soft, fontFamily: SERIF, margin: "8px 0" }}>{HOUSES[B.house][0]}. {HOUSES[B.house][1]}. Inside: {ROOMS[B.room][1].charAt(0).toLowerCase() + ROOMS[B.room][1].slice(1)}.</p>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><button data-do="build-parts" aria-expanded={open} onClick={() => setOpen(!open)} style={box(open)}>{open ? "Close the List" : "Choose Everything Yourself"}</button><button data-do="build-dice" onClick={() => put({ house: of(Object.keys(HOUSES)), room: undefined, middle: of(Object.keys(MIDDLES)), edge: of(Object.keys(EDGES)), roof: of(ROOFS) })} style={box(false)}>Random</button>{Object.values(own).some(Boolean) && <button data-do="build-usual" onClick={() => put({})} style={box(false)}>Back to How People Build in {name}</button>}</div>
    {open && <div className="nh-parts">{rows.map(([k, n, L]) => <fieldset key={k} style={{ border: 0, padding: 0, margin: "14px 0 0" }}><legend style={{ fontFamily: SERIF, fontWeight: 700, color: T.text, fontSize: 16, marginBottom: 6 }}>{n}</legend><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 7 }}>{Object.entries(L).map(([id, [t, d]]) => <button key={id} data-build-part={k + ":" + id} aria-pressed={B[k] === id} onClick={() => set(k, id)} style={box(B[k] === id)}><b style={{ display: "block", fontSize: 14 }}>{t}</b><span style={{ color: T.soft, fontSize: 12.5, lineHeight: 1.35, display: "block" }}>{d}</span></button>)}</div></fieldset>)}
      <div style={{ fontFamily: SERIF, fontWeight: 700, color: T.text, fontSize: 16, margin: "14px 0 6px" }}>Color of the Roofs</div><div className="lk-dots" role="radiogroup" aria-label="Color of the roofs">{ROOFS.map((h, i) => <button key={h} role="radio" data-build-part={"roof:" + i} aria-checked={B.roof === h} aria-label={"Roof: " + colorWord(h)} title={colorWord(h).replace(/^./, (q) => q.toUpperCase())} onClick={() => set("roof", h)} style={{ background: h, boxShadow: B.roof === h ? "0 0 0 2px " + T.bg + ", 0 0 0 4px " + T.text : "none" }} />)}</div></div>}
  </div>;
}
