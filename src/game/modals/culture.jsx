/* Life in the Villages: how people live in each of them. Opened from the world page */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { villageExists } from "../world/kagelines.js";
import { Culture, hasCulture } from "../ui/culture.jsx";
import { Crest } from "../ui/art.jsx";
import { Modal } from "../ui/pieces.jsx";
import { Looks } from "../next/looks.jsx";

export function cultureModal(game) { return game.c && game.modal === "culture" ? (game.next ? <Looks game={game} /> : <Cultures game={game} />) : null; }
function Cultures({ game }) {
  const { c, setModal, accent } = game, l = VILLAGES.filter((v) => hasCulture(v.id) && villageExists(c, v.id)), [at, set] = useState(l.some((v) => v.id === c.village) ? c.village : (l[0] || {}).id), V = l.find((v) => v.id === at);
  return <Modal wide title="LIFE IN THE VILLAGES" accent={accent} onClose={() => setModal(null)}>
    {!V ? <p style={{ color: T.soft }}>There are no hidden villages yet. Every clan still lives by its own rules.</p> : <>
      <div className="cu-pick" role="tablist" aria-label="Village">{l.map((v) => <button key={v.id} role="tab" aria-selected={v.id === at} data-village={v.id} onClick={() => set(v.id)} style={{ color: v.id === at ? T.text : T.soft, background: v.id === at ? v.accent + "26" : T.panel, borderColor: v.id === at ? v.accent : T.line }}><Crest vid={v.id} size={18} color="currentColor" />{v.name}</button>)}</div>
      <h3 style={{ fontFamily: SERIF, fontSize: 24, fontWeight: 700, color: T.text, margin: "12px 0 8px" }}>{V.name}<span style={{ color: T.dim, fontSize: 14, fontWeight: 400, marginLeft: 10 }}>{V.land}{V.id === c.village ? ", where you live" : ""}</span></h3>
      <Culture c={c} vid={V.id} name={V.name} accent={V.accent} /></>}
  </Modal>;
}
