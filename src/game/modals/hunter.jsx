/* You as one of the hunter-nin: what you look like behind the mask, how your people work, and what comes with time (systems/hunters.js) */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { KINDS, HUNTERS } from "../data/hunters.js";
import { GEAR, inGarb, leaveHunt, opened, wayOf } from "../systems/hunters.js";
import { vName2 } from "../world/incidents.js";
import { lookOfLife } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { Lbl, Modal, Row } from "../ui/pieces.jsx";
import { MASK0, MaskPick, pickStyle } from "./maskPick.jsx";

const PIECES = [["none", "What everybody wears", null], ["mantle", "Feather Mantle", { coat: "mantle", hat: "none" }], ["half", "One-Sided Cloak", { coat: "half", hat: "none" }], ["tags", "Paper Strips on a Cord", { over: "tags", coat: "none" }]];
const kids = (c) => (c.kids || []).filter((k) => !k.dead && (k.age || 0) >= 10);
export function hunterModal(game) {
  const { modal, c, setModal, commit } = game; if (modal !== "hunter" || !c.hunter) return null; const H = c.hunter, W = wayOf(c, H.vid), V = HUNTERS[H.vid] || HUNTERS.konoha, set = (o) => commit((c2) => { Object.assign(c2.hunter, o); }), kindsOn = opened(c, "kinds"), gearOn = opened(c, "gear"), own = opened(c, "own"), next = GEAR.find((g) => H.n < g[0]), piece = H.piece || "none", heir = c.heirMask;
  const look = (kind, mk, extra) => ({ ...inGarb(lookOfLife(c), H.vid, kind, mk), ...(extra || {}) }), at = (n) => "after " + n + (n === 1 ? " person" : " people") + " brought back";
  return <Modal wide title={"Hunter-nin of " + vName2(H.vid)} accent={T.epic} onClose={() => setModal(null)}>
    <div className="hu-top" data-hunter={H.kind}><span className="hu-fig" aria-hidden style={{ background: T.panel2, border: "1px solid " + T.line }}><Figure look={look(H.kind, H.mk, H.wear2)} w={190} h={250} still /></span>
      <div><h3 style={{ fontFamily: SERIF, color: T.text, fontSize: 22 }}>{W.n}</h3><p style={{ color: T.soft }}>{W.d}</p><p style={{ fontFamily: SERIF, color: T.text }}>“{W.creed}”</p>
        <p style={{ color: T.soft }}>{V.d}</p><p style={{ color: T.soft }}><b style={{ color: T.text }}>{W.trick.n}.</b> {W.trick.d} You can use it on a hunt if you have followed the trail well.</p>
        <p style={{ color: T.dim }}>You have worn the mask since you were {H.a}, and have brought back {H.n === 0 ? "nobody yet" : H.n === 1 ? "one person" : H.n + " people"}.{next ? " Next: " + next[2].charAt(0).toLowerCase() + next[2].slice(1) + ", " + at(next[0]) + "." : ""}</p></div></div>
    <Lbl>Clothes</Lbl><div className="hu-row">{Object.entries(KINDS).map(([k, [n, d]]) => { const on = H.kind === k, no = !on && !kindsOn; return <button key={k} type="button" data-kind={k} aria-pressed={on} disabled={no} title={d} onClick={() => set({ kind: k })} style={pickStyle(on, T.epic)}><Figure look={look(k, H.mk)} w={104} h={132} still /><b>{n}</b><small style={{ color: T.dim }}>{no ? "Opens " + at(2) : d}</small></button>; })}</div>
    <Lbl>Pieces</Lbl><div className="hu-row">{PIECES.map(([k, n, w]) => { const on = piece === k, no = k !== "none" && !gearOn; return <button key={k} type="button" data-piece={k} aria-pressed={on} disabled={no} onClick={() => set({ piece: k, wear2: w })} style={pickStyle(on, T.epic)}><Figure look={look(H.kind, H.mk, w)} w={104} h={132} still /><b>{n}</b>{no && <small style={{ color: T.dim }}>Opens {at(4)}</small>}</button>; })}</div>
    <Lbl>Mask</Lbl><div className="og-c" role="group">{[["", V.n.replace(/Masks/, "Mask").replace(/^Masks? /, "Mask ")], ...(heir ? [["heir", "The mask of " + heir.from]] : []), ["own", "Your Own"]].map(([k, n]) => { const on = (H.mw || "") === k, no = k === "own" && !own; return <button key={k} type="button" data-mask={k || "village"} aria-pressed={on} disabled={no} onClick={() => set({ mw: k, mk: k === "heir" ? heir.mk || null : k === "own" ? H.own || { ...MASK0, c: V.mask.c, m: V.mask.m } : null })} style={pickStyle(on, T.epic)}>{n}{no ? ", opens " + at(7) : ""}</button>; })}</div>
    {H.mw === "own" && own && <MaskPick mk={H.mk || MASK0} put={(m) => set({ mk: m, own: m })} col={T.epic} />}
    <Lbl>Orders</Lbl>
    <Row label={H.wear ? "Hunt without the clothes" : "Wear the clothes on a hunt"} sub={H.wear ? "You wear them in every hunt, also in the fight." : "At the moment you hunt in your own clothes, and everybody can see who you are."} onClick={() => set({ wear: H.wear ? 0 : 1 })} />
    {own && kids(c).map((k) => <Row key={k.name} label={(c.maskTo === k.name ? "Your mask is for " : "Leave your mask to ") + k.name.split(" ")[0]} sub={c.maskTo === k.name ? "It hangs on the wall until then." : "Whoever plays on as " + k.name.split(" ")[0] + " has it from the first day."} onClick={() => commit((c2) => { c2.maskTo = c2.maskTo === k.name ? null : k.name; })} />)}
    <Row sure="You can ask again later, but you begin with the first mask." label="Give the mask back" sub="You leave the hunter-nin. What you have learned to wear stays in your family." onClick={() => { commit((c2, L) => leaveHunt(c2, L)); setModal(null); }} />
  </Modal>;
}
