/* Everything that you own, on one page: what you wear, what is in the bag, what you use up, scrolls, materials, what was left to you and what the family has.
   Each group says what it is for, and its button leads to the page where you use it */
import { FURNITURE } from "../data/furniture.js";
import { howOf, owned } from "../systems/room.js";
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { money } from "../core/helpers.js";
import { SLOTS } from "../data/gear.js";
import { MATERIALS } from "../data/materials.js";
import { ROOMS, levelOf } from "../data/house.js";
import { KEEPSAKES } from "../systems/heirlooms.js";
import { defOf, nameOf, oneOf } from "../systems/keep.js";
import { Modal } from "../ui/pieces.jsx";
import { Piece, statLine } from "./armory.jsx";

const Card = ({ n, d, x, col }) => <div className="th-c" style={{ background: T.panel, border: "1px solid " + T.line, borderLeft: "3px solid " + (col || T.line) }}><b style={{ color: T.text }}>{n}{x ? <em style={{ color: T.gold }}>{x}</em> : null}</b>{d && <span style={{ color: T.soft }}>{d}</span>}</div>;
export function thingsModal(game) { return game.modal === "things" && game.c ? <Things game={game} /> : null; }
function Things({ game }) {
  const { c, setModal, setArmTab, accent, ITEM_DEF } = game, [q, setQ] = useState(""), hit = (t) => !q || String(t).toLowerCase().includes(q.toLowerCase()); const arm = (k) => () => { setArmTab(k); setModal("armory"); };
  const worn = SLOTS.map(([s, n]) => [c.gear[s], n, s]).filter(([g]) => g), bag = c.bag || [], used = Object.entries(c.items || {}).filter(([k, n]) => n > 0 && ITEM_DEF[k]), mats = Object.entries(c.mats || {}).filter(([k, n]) => n > 0 && MATERIALS[k]), heir = c.heirlooms || [], rooms = c.house ? Object.keys(ROOMS).filter((r) => levelOf(c, r)) : [], kp = c.keep && defOf(c);
  const G = [
    ["What You Wear", worn.length, "It works in every fight.", "Change It", arm("worn"), worn.filter(([g, n]) => hit(g.n + n)).map(([g, n, s]) => <Piece key={s} it={{ ...g, slot: s }} />)],
    ["In Your Bag", bag.length, "Put it on, sell it, or take it apart for materials.", "Open the Bag", arm("bag"), bag.filter((g) => hit(g.n)).map((g, i) => <Card key={i} n={g.n} d={statLine(g) || g.d} />)],
    ["To Use in a Fight", used.length, "Each of them is used up. You find them in the battle menu under Items.", "Buy More", () => setModal("shop"), used.filter(([k]) => hit(ITEM_DEF[k].n)).map(([k, n]) => <Card key={k} n={ITEM_DEF[k].n} x={" × " + n} d={ITEM_DEF[k].d} />)],
    ["Scrolls", (c.scrolls || []).length, "A scroll teaches you its technique at once.", "Read Them", () => setModal("study"), (c.scrolls || []).filter((s) => hit(s.n)).map((s, i) => <Card key={i} n={s.n} d={s.from ? "From the mission “" + s.from + "” in " + s.y + "." : ""} />)],
    ["Materials", mats.length, "For making and improving equipment.", "Go to the Workbench", arm("bench"), mats.filter(([k]) => hit(MATERIALS[k].n)).map(([k, n]) => <Card key={k} n={MATERIALS[k].n} x={" × " + n} d={MATERIALS[k].d} />)],
    ["Left to You", heir.length, "Things that somebody before you carried. They stay in the family.", null, null, heir.filter((h) => hit(h.n)).map((h, i) => <Card key={i} col={T.gold} n={h.n} d={((KEEPSAKES[h.k] || {}).d || "") + " From " + h.from + "."} />)],
    ["For Your Room", owned(c).length, "Furniture and decorations from every country.", "Go to Your Room", () => setModal("room"), owned(c).filter((id) => hit(FURNITURE[id].n)).map((id) => <Card key={id} n={FURNITURE[id].n} d={howOf(c, id) + "."} />)],
    ["Of Your Family", (kp ? 1 : 0) + rooms.length, "The house, and what your clan keeps.", c.house ? "Open the Family" : null, c.house ? () => setModal("family") : null, (kp ? [<Card key="keep" col={accent} n={nameOf(c)} d={"What your clan keeps: " + oneOf(c).replace(/[.]?$/, ".")} />] : []).concat(rooms.filter((r) => hit(ROOMS[r].n)).map((r) => <Card key={r} n={ROOMS[r].n} x={" " + ["", "I", "II", "III"][levelOf(c, r)]} d={ROOMS[r].say[levelOf(c, r) - 1]} />))],
  ];
  const full = G.filter((g) => g[1] > 0), none = G.filter((g) => !g[1]);
  return <Modal wide title="YOUR THINGS" accent={accent} onClose={() => setModal(null)}>
    <div className="th-top"><p style={{ color: T.text, fontFamily: SERIF, fontSize: 19 }}>{money(c.ryo || 0)}</p><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your things" aria-label="Search your things" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text }} /></div>
    {full.map(([n, , d, b, go, l]) => (q && !l.length ? null : <section key={n} className="th-g" data-things={n}><header><h3 style={{ color: T.text, fontFamily: SERIF }}>{n}</h3>{b && <button type="button" className="ch-b" onClick={go} style={{ border: "1px solid " + T.line, color: T.gold }}>{b}</button>}</header><p style={{ color: T.dim }}>{d}</p><div className="th-l">{l}</div></section>))}
    {!q && none.length > 0 && <details className="th-none"><summary style={{ color: T.gold }}>What you do not have yet ({none.length})</summary>{none.map(([n, , d, b, go]) => <p key={n} style={{ color: T.soft }}><b style={{ color: T.text }}>{n}.</b> {d} {b && ["Buy More", "Go to the Workbench", "Go to Your Room"].includes(b) ? <button type="button" className="v13-link" onClick={go} style={{ color: T.gold }}>{b}</button> : null}</p>)}</details>}
  </Modal>;
}
