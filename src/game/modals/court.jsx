/* The daimyo's court for somebody who does not rule it: who is there, what you can do with this year, your post and your place (systems/daimyoCourt.js) */
import React, { useEffect } from "react";
import { SERIF, T } from "../core/theme.js";
import { grade, lacks } from "../core/grades.js";
import { power } from "../core/helpers.js";
import { LEANS, TEMPER_LEAN } from "../core/lean.js";
import { hasTime } from "../core/time.js";
import { ASK, COURTIERS } from "../data/court.js";
import { TRAITS } from "../data/gifts.js";
import { rankLabel } from "../data/shinobi.js";
import { COURT_POSTS } from "../world/court.js";
import { askBlock, askChance, chanceWord, claimBlock, favorWord, postOf, rulerOf, seasonDone, temperOfRuler, trustWord } from "../systems/daimyoCourt.js";
import { Figure } from "../ui/look.jsx";
import { Fold, Modal, Row } from "../ui/pieces.jsx";
import { SceneView, courtLook } from "../ui/sceneView.jsx";
import { firstName } from "../core/text.js";
import { costText, mayTake } from "../systems/offices.js";
const Lab = ({ children }) => <div className="in-lab" style={{ color: T.text, marginTop: 18 }}>{children}</div>, F = (n) => firstName(n || "");
const HALL = { feel: { me: "guarded", "ct:c": "guarded", "ct:h": "thinking" }, stage: "hall", time: "day", back: "lamp 80 100 14,lamp 920 100 14", front: "", who: [["me", 150, 235], ["ct:p", 330, 225], ["ct:m", 440, 230], ["ct:d", 570, 250, 1], ["ct:h", 680, 215, 1], ["ct:t", 790, 228, 1], ["ct:c", 900, 250, 1]].map(([id, x, tall, l]) => ({ id, x, tall, y: 0, left: !!l })) };
/* what suits a daimyo, in words: the two strongest leanings of the temperament (core/lean.js) */
const tastes = (t) => Object.entries(TEMPER_LEAN[t] || {}).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2).map(([k, n]) => LEANS[k][n > 0 ? 2 : 1]).join(" and ");
export function Court({ game, land }) {
  const { c, setModal, courtAct, look } = game; useEffect(() => { courtAct("look"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ct = c.court; if (!ct || !ct.folk || !ct.folk.t) return <Modal wide title={("The Court of the " + land).toUpperCase()} accent={T.gold} onClose={() => setModal(null)}><p style={{ color: T.soft }}>The gates are being opened.</p></Modal>;
  const ruler = rulerOf(c), fav = ct.favor || 0, post = postOf(c), duty = hasTime(c, "duty"), folk = hasTime(c, "people"), strong = power(c) >= 60, claim = claimBlock(c) || mayTake(c, "daimyo").no, done = seasonDone(c), out = c.rogue ? "The court does not receive missing-nin" : "", temper = TRAITS[temperOfRuler(ruler)] || {};
  const open = (n) => look({ n, back: "court" });
  return <Modal wide title={("The Court of the " + land).toUpperCase()} accent={T.gold} onClose={() => setModal(null)}>
    <SceneView c={c} scene={HALL} host={c.village} team={[]} rivals={{ v: c.village, names: [] }} seed={"court" + c.village} label={"The hall of the daimyo, with " + ruler + " and the people of the court"} />
    <p style={{ color: T.soft, fontFamily: SERIF, fontSize: 15, lineHeight: 1.5, margin: "10px 0 0" }}>{ruler} rules the {land}, pays for your village, and confirms every new Kage. {post ? "You are " + post.n + " here." : "You are a guest here."}{ct.married ? " You belong to the family of the daimyo by marriage." : ""}</p>
    <div data-favor style={{ background: T.panel, border: "1px solid " + T.line, borderRadius: "var(--rad, 11px)", padding: "10px 13px", marginTop: 11 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 14 }}><b style={{ color: T.text }}>Favor</b><span style={{ color: T.gold }}>{favorWord(fav)}</span></div>
      <div style={{ height: 6, background: T.line, borderRadius: 99, overflow: "hidden", margin: "7px 0" }}><div style={{ width: fav + "%", height: "100%", background: T.gold, borderRadius: 99 }} /></div>
      <p style={{ color: T.dim, fontSize: 13, margin: 0 }}>You earn it with seasons at court, and use it when you ask for something. {fav >= 15 ? F(ruler) + " is " + String(temper.n || "").toLowerCase() + ", and likes answers that are " + tastes(temperOfRuler(ruler)) + "." : "Once the daimyo remembers you, you will also know what " + F(ruler) + " likes."}</p></div>
    <Lab>People at Court</Lab>
    <div className="ct-folk">{Object.entries(COURTIERS).map(([k, r]) => { const p = ct.folk[k], off = !!out || !folk || p.talked === c.year; return <div key={k} data-courtier={k} style={{ background: T.panel, border: "1px solid " + T.line }}>
      <button type="button" className="ct-who" onClick={() => open(p.name)} aria-label={"Look at " + p.name}><Figure look={courtLook(c, { ...p, office: k })} w={54} h={58} crop="bust" still /><span><b style={{ color: T.text }}>{p.name}</b><i style={{ color: T.soft }}>{r.n}</i><i style={{ color: p.trust >= 55 ? T.good : p.trust < 18 ? T.bad : T.dim }}>{trustWord(p.trust)}</i></span></button>
      <button type="button" className="ch-b" data-do={"talk-" + k} disabled={off} title={p.talked === c.year ? "You have already spent an evening with " + F(p.name) + " this year" : !folk ? "You have no time for people left this year" : ""} onClick={() => courtAct("talk", k)} style={{ border: "1px solid " + T.line, color: off ? T.dim : T.gold }}>{p.talked === c.year ? "Talked" : "Talk"}</button></div>; })}</div>
    <Lab>This Year</Lab>
    <Row time="duty" label={"Spend a Season at Court" + (post ? " as " + post.n : "")} sub={out || (done ? "You have already been here this year. Another season brings money, and a little favor." : "One day of it is told in full, and your answer decides who likes you for it. You are paid.")} right={done ? "Paid" : "Favor"} onClick={() => { courtAct("serve"); }} disabled={!!out || !duty} tone={T.gold} />
    <Fold k="ask" n="What you cannot ask for now">{Object.entries(ASK).map(([k, a]) => { const b = askBlock(c, k); return <Row key={k} time="duty" label={"Ask for " + a.n.replace(/^A (?=[A-Z])/, "a ")} sub={a.d + " " + F(ct.folk[a.glad].name) + " is for it, and " + F(ct.folk[a.cross].name) + " is against it." + (b ? " " + b + "." : "")} right={b ? "" : chanceWord(askChance(c, k))} onClick={() => courtAct("ask", k)} disabled={!!b || !duty} />; })}</Fold>
    {ct.asked !== c.year && !out && <p style={{ color: T.dim, fontSize: 13, margin: "4px 0 0" }}>The daimyo hears you once a year. The answer depends on how well the two people that are named know you, on your favor, and on what {F(ruler)} is like. If you are refused, you lose very little favor.</p>}
    <Lab>{post ? "Your Post" : "Posts"}</Lab>
    {post ? <Row label={post.n} sub={post.d + " You have to be here at least every second year, or somebody else gets the post."} right="Give Up" onClick={() => courtAct("leave")} /> : COURT_POSTS.map((p) => { const taken = mayTake(c, "court").no, no = !!taken || c.rank < (p.need.rank || 0) || (p.need.int && c.stats.int < p.need.int) || (p.need.standing && c.standing < p.need.standing); return <Row key={p.id} time="duty" label={p.n} sub={p.d + " You have to be " + rankLabel(c, p.need.rank || 0) + (p.need.int ? ", with Intellect at " + grade(p.need.int) : "") + (p.need.standing ? ", with a standing of " + p.need.standing : "") + "." + costText(c, "court")} right={no ? "" : "Apply"} onClick={() => courtAct("post", p.id)} disabled={!!out || !duty || !!no} />; })}
    <Lab>The Daimyo's Family</Lab>
    {!ct.married && !c.spouse && <Row time="duty" label="Marry into the Family" sub={"A cousin of " + ruler + " would marry you, if the family agrees. It makes you much better known at court."} right={fav >= 40 ? "Likely" : fav >= 20 ? "Uncertain" : "Unlikely"} onClick={() => courtAct("marry")} disabled={!!out || !duty} />}
    <Row time="duty" label="Put Yourself Forward for the Seat" sub={claim || out ? (out || claim) + "." : ruler + " is thinking about who comes next. " + F(ct.folk.h.name) + ", the heir, " + (ct.folk.h.trust >= 55 ? "would support you." : "would speak against you.") + costText(c, "daimyo")} right={claim || out ? "" : "Claim"} onClick={() => courtAct("claim")} disabled={!!claim || !!out || !duty} tone={T.gold} />
    <Row time="duty" label="Take the Country by Force" sub={strong ? "You walk into the residence with people who follow you. People will fear you for it, and if it fails, you are hurt and your standing falls." + costText(c, "daimyo") : "Your Power has to be " + lacks(60, power(c)) + "."} right={strong ? "Seize" : ""} onClick={() => courtAct("seize")} disabled={!strong || !duty || !!mayTake(c, "daimyo").no} tone={T.blood} />
  </Modal>;
}
