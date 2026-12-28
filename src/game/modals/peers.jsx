/* Classmates: the three other squads, and whoever is after you. Who they are and what happens to them: systems/peers.js and systems/bitter.js */
import { early } from "../core/oldwords.js";
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { TT, eraOf } from "../data/shinobi.js";
import { TRAITS } from "../data/gifts.js";
import { relState } from "../life/starts.js";
import { hasTime } from "../core/time.js";
import { bitterOf, foesOf } from "../systems/bitter.js";
import { peer, peersOf, rankText, wants } from "../systems/peers.js";
import { faceFor } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { Modal } from "../ui/pieces.jsx";
import { firstName } from "../core/text.js";

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1), last = (p) => (p.log || []).slice(-1)[0];
const heat = (h) => (h >= 70 ? "Wants you dead" : h >= 48 ? "Has not forgiven you" : h >= 28 ? "Is losing interest" : "Has almost let it go"), warm = (h) => (h >= 60 ? "It is becoming bitter" : h >= 38 ? "Serious about it" : "Mostly for fun");
/* how close somebody is to you, as a sentence */
const near = (p) => ((p.rel || 0) < 20 ? "Hardly knows you" : cap(relState(p.rel).d.replace("their way", (p.g || p.gender) === "f" ? "her way" : "his way")));
export function Mark({ p }) { if (!p.rv || p.rv.over || p.alive === false) return null; const n = p.rv.k === "nemesis"; return <em className="yr-rv" data-rv={p.rv.k} style={{ background: (n ? T.blood : T.gold) + "26", color: n ? T.bad : T.gold, border: "1px solid " + (n ? T.blood : T.gold) }}>{n ? "Nemesis" : "Rival"}</em>; }
function Card({ c, p, game }) {
  const dead = p.alive === false, l = last(p), open = () => game.look({ n: p.name, back: "peers" });
  return <button type="button" className="yr-p" data-peer={p.name} onClick={open} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text, opacity: dead ? 0.62 : 1 }}>
    <span aria-hidden style={{ filter: dead ? "grayscale(.9)" : undefined }}><Figure look={faceFor(c, p)} w={72} h={78} crop="bust" still /></span>
    <span className="yr-t"><b style={{ fontFamily: SERIF }}>{p.name} <Mark p={p} /></b><i style={{ color: T.soft }}>{dead ? "Died in " + p.diedY : p.st === "rogue" ? "Wanted since " + ((p.log.find((x) => x.k === "rogue") || {}).y || "") : p.st === "out" ? cap(p.job) : cap(rankText(c, p.rank)) + ", " + TRAITS[p.temper].n.toLowerCase() + ". Power " + grade(p.pw || p.lvl || 10)}</i>
      {!dead && <i style={{ color: T.dim }}>{near(p)}. Wants {wants(p)}</i>}{l && <i style={{ color: T.soft }}><b>{l.y} AH</b> {cap(l.t)}.</i>}</span></button>;
}
function Foe({ c, p, game }) {
  const rv = p.rv, dead = p.alive === false, n = rv && rv.k === "nemesis" && !rv.over;
  return <button type="button" className="yr-p is-foe" data-foe={p.name} onClick={() => game.look({ n: p.name, back: "peers" })} style={{ background: T.panel, border: "1px solid " + (n ? T.blood : T.line), color: T.text, opacity: dead ? 0.62 : 1 }}>
    <span aria-hidden style={{ filter: dead ? "grayscale(.9)" : undefined }}><Figure look={faceFor(c, p)} w={92} h={100} crop="bust" still /></span>
    <span className="yr-t"><b style={{ fontFamily: SERIF }}>{p.name} <Mark p={p} /></b>{rv && rv.why && <i style={{ color: T.text }}>{rv.why}.</i>}<i style={{ color: T.soft }}>{dead ? "Died in " + p.diedY : p.st === "held" ? "In prison since " + p.heldY : rv && rv.over ? { tired: "Stopped looking for you in ", spared: "You let them go in ", truce: "You made peace in ", ally: "You fought on the same side in ", heart: "Gave up fighting in " }[p.end || "spared"] + rv.over : rv ? (n ? heat(rv.heat) : warm(rv.heat)) + ", since " + rv.y + ((rv.w || 0) + (rv.l || 0) ? ". Fights: " + (rv.w || 0) + " won, " + (rv.l || 0) + " lost." : ".") : ""}</i>
      {!dead && n && p.saw && <i style={{ color: T.dim }}>Knows your {p.saw}</i>}</span></button>;
}
export function peersModal(game) {
  const { modal, c, setModal, accent, meetPeers } = game; if (modal !== "peers" || !c) return null; const Y = c.peers, R = bitterOf(c), foes = foesOf(c).filter((p) => p.rv || p.owes), old = foes.filter((p) => !R.includes(p)), war = eraOf(c).hideVillages;
  return <Modal huge wide title={early(c, "Classmates").toUpperCase()} accent={accent} onClose={() => setModal(null)}>
    <p className="ch-note" style={{ color: T.soft }}>{Y ? (war ? "The others of your age. " : "The squads that finished the Academy at about the same time as yours. ") + "They have lives of their own, and you hear about the ones you are close to." : "You will meet the others of your age at six."}</p>
    {R.length > 0 && <><div className="in-lab" style={{ color: T.text }}>{R.some((p) => p.rv && p.rv.k === "nemesis" && !p.rv.over) ? "Rivals and Nemeses" : "Rivals"}</div><div className="yr-g is-two">{R.map((p) => <Foe key={p.name} c={c} p={p} game={game} />)}</div></>}
    {Y && Y.sq.map((s) => <section key={s.n} className="yr-s" data-sq={s.n}><h3 style={{ fontFamily: SERIF, color: T.text }}>{war ? "War band " + s.n : TT(c, "squad") + " " + s.n}<i style={{ color: T.dim }}>{s.sensei.alive ? "Taught by " + s.sensei.name : "Taught by " + s.sensei.name + ", who has died"}</i></h3><div className="yr-g">{s.who.map((n) => peer(c, n)).filter(Boolean).map((p) => <Card key={p.name} c={c} p={p} game={game} />)}</div></section>)}
    {Y && peersOf(c).some((p) => p.left) && <section className="yr-s" data-sq="left"><h3 style={{ fontFamily: SERIF, color: T.text }}>Without a Squad</h3><div className="yr-g">{peersOf(c).filter((p) => p.left).map((p) => <Card key={p.name} c={c} p={p} game={game} />)}</div></section>}
    {Y && c.age >= 8 && !c.rogue && <button type="button" className="ch-b" data-do="meet" disabled={!hasTime(c, "people") || c.metYear === c.year} onClick={() => meetPeers()} style={{ marginTop: 14, background: T.panel2, border: "1px solid " + T.line, color: T.text }}>{c.metYear === c.year ? "You have already met them this year" : "Spend an evening with them"}</button>}
    {old.length > 0 && <details className="yr-old"><summary style={{ color: T.gold }}>It is over ({old.length})</summary><div className="yr-g is-two">{old.map((p) => <Foe key={p.name} c={c} p={p} game={game} />)}</div></details>}
  </Modal>;
}
