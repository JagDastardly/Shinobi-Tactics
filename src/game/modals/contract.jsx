/* A contract with two sides: the offer, the four days with your students, and the last decision. The rules are systems/contract.js. A contract that has begun
   is kept in the life (c.contractRun), so this page comes back after a fight and after a reload */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { DAYS, answerEvent, eventDone, eventFight, landNow, meetRoad, roadEvent, ends, fightFor, finish, heard, leave, offerOf, reasonFor, openPlans, placeAt, plan, plansOf, reasons, settle, signText, story, take, targetById, targetOf, temperName, theirPlans, wish, won } from "../systems/contract.js";
import { KILL, GUARD } from "../data/contracts.js";
import { WAYS } from "../data/teaching.js";
import { ON } from "../ui/art.jsx";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { roadUrl } from "../ui/lands.js";
import { builtOf } from "../core/building.js";
import { shave } from "../data/looks.js";
import { Figure } from "../ui/look.jsx";
import { Modal } from "../ui/pieces.jsx";
import { F } from "../systems/arcs.js";

export function contractModal(game) { const c = game.c; if (!c || c.alive === false || game.bt) return null; return c.contractRun ? <Journey game={game} /> : game.modal === "contract" ? <Offer game={game} /> : null; }
const in1 = (t) => String(t || "").replace(/^The (?=[a-z])/, "the "); /* the name of a place in the middle of a sentence */
const HEAD = { fontFamily: SERIF, fontSize: 19, fontWeight: 700, get color() { return T.text; }, margin: "14px 0 4px" };
const TEXT = { fontFamily: SERIF, fontSize: 15.5, lineHeight: 1.55, get color() { return T.text; }, margin: "0 0 10px" }; /* the theme can change while the game is open, so a color is never read once and kept */
const studentLook = (c, s) => ({ ...shave(faceFor(c, { name: s.name, gender: s.g, age: s.age, grad: true }), { gender: s.g, age: Math.min(15, s.age) }), beard: "none", kid: s.age < 14 ? 1 : 0 });
const targetLook = (c, t) => ({ ...faceFor(c, { name: t.n, gender: t.g, age: t.age, path: "civilian" }), band: null });
const Choice = ({ on, k, title, d, act, accent, children }) => <button type="button" data-pick={k} aria-pressed={on} onClick={act} style={{ borderColor: on ? accent : T.line, background: on ? accent + "26" : T.panel, color: T.text }}>{children || <><b style={{ fontFamily: SERIF }}>{title}</b><span style={{ color: T.soft }}>{d}</span></>}</button>;

function Offer({ game }) {
  const { c, setModal, commit, accent, spend } = game, o = offerOf(c); if (!o) return null; const t = targetById(o.id), no = c.actions < 1;
  return <Modal wide title={"THE JOURNEY OF " + t.n.toUpperCase()} accent={accent} onClose={() => setModal(null)}>
    <p style={TEXT}>{t.n} is {t.who}, {t.age} years old. {t.d} {t.foe}</p>
    {o.sides.map((s) => <p key={s} style={{ ...TEXT, borderLeft: "3px solid " + T.gold, paddingLeft: 11 }}>{o.sides.length > 1 ? (s === "guard" ? "About defending: " : "About attacking: ") : ""}{reasonFor(c, t, s)}</p>)}
    <p style={{ ...TEXT, color: T.soft }}>You lead three Genin on the road from {in1(t.from)} to {in1(t.to)}. It takes four days. Every evening you choose a plan for the next day and a student who leads it, and an attack can be fought by you or by your people. {(c.students || []).filter((s) => s.alive).length >= 3 ? "Your own students come with you." : (c.students || []).some((s) => s.alive) ? "Your own students come with you, and the village lends you others." : "You have no students of your own, so the village lends you three."}</p>
    <div className="ct-ops">{o.sides.map((s) => <button key={s} type="button" data-side={s} disabled={no} onClick={() => { commit((x, L) => { if (take(x, L, s)) spend(x); }); setModal(null); }} style={{ borderColor: accent, background: T.panel, color: T.text }}><b style={{ fontFamily: SERIF }}>{s === "guard" ? "Bring " + t.n + " to " + t.to : "Stop " + t.n}</b><span style={{ color: T.soft }}>{s === "guard" ? "You are the defenders. " + t.n + " has to arrive alive." : "You are the attackers. You decide at the end what happens to " + t.n + "."}</span></button>)}</div>
    {no && <p style={{ color: T.gold }}>You have no action left this year.</p>}
    {o.sides.length > 1 ? <p style={{ color: T.dim, fontSize: 13.5 }}>Both sides have asked your village. It takes only one of the two contracts.</p> : null}
    <button type="button" onClick={() => setModal(null)} style={{ color: T.dim, minHeight: 40 }}>Do not take it</button>
  </Modal>;
}

/* where you are today, in the colors of your country, with the light of the hour: you plan in the evening. Under it are the four days as small pictures */
function Road({ c, M, t }) {
  const planning = !M.over && !M.meet && !M.event, at = placeAt(M, Math.min(DAYS - 1, M.over ? DAYS - 1 : M.day));
  const people = [lookOfLife(c)].concat(M.side === "guard" && M.alive ? [targetLook(c, t)] : [], M.squad.map((s) => studentLook(c, s)));
  const landAt = (i) => (M.lands || [])[Math.min(DAYS - 1, i)] || c.village; /* and the years show on the road as well */
  return <><div className="ct-road" style={{ backgroundImage: "url(" + roadUrl(at.id, landAt(M.day), planning && !M.event, builtOf(c, landAt(M.day))) + ")" }} role="img" aria-label={at.n + (planning ? " in the evening" : "") + ". You and your three students" + (M.side === "guard" && M.alive ? ", with " + t.n : "")}>{people.map((l, i) => <Figure key={i} look={l} w={104} h={150} left={i % 2 === 1} still />)}</div>
    <ol className="ct-days" style={{ padding: 0 }}>{M.places.map((p, i) => { const E = M.log[i]; return <li key={p} data-on={i === M.day && !M.over ? 1 : 0} style={{ borderColor: E ? (E.good ? T.good : T.bad) : i === M.day && !M.over ? T.gold : T.line, color: i === M.day && !M.over ? T.text : T.dim }}><span aria-hidden style={{ backgroundImage: "url(" + roadUrl(p, landAt(i), false, builtOf(c, landAt(i))) + ")" }} />Day {i + 1}<br />{placeAt(M, i).n}<i style={{ display: "block", fontStyle: "normal", color: T.dim }}>{landNow(M, i)}</i></li>; })}</ol></>;
}
/* the journey can be put aside to look something up. A line at the bottom brings it back */
function Journey({ game }) {
  const [away, setAway] = useState(false), c = game.c, M = c.contractRun, t = targetOf(M); if (!away) return <Run game={game} onAway={() => setAway(true)} />;
  return <div className="ct-away" role="status" style={{ background: T.panel2, border: "1px solid " + game.accent, color: T.text }}><span><b>You are on the road{M.side === "guard" ? " with " + t.n : ""}.</b> Day {Math.min(DAYS, M.day + 1)} of {DAYS}. If you end the year now, you break off the mission.</span><button type="button" className="ch-b is-big" data-do="ct-back" onClick={() => setAway(false)} style={{ background: game.accent, color: ON() }}>Back to the road</button></div>;
}
function Run({ game, onAway }) {
  const { c, commit, accent, startBattle } = game, M = c.contractRun, t = targetOf(M), S = plansOf(M), guard = M.side === "guard", [mine, setMine] = useState(""), [lead, setLead] = useState(-1), last = M.log[M.log.length - 1];
  const act = (fn) => commit((x, L) => { fn(x, L); }); const go = { background: accent, color: ON(), border: "1px solid " + accent }, quiet = { background: "transparent", color: T.text, border: "1px solid " + T.line };
  const Btn = ({ k, l, f, main, off }) => <button type="button" className="ch-b is-big" data-do={k} disabled={!!off} onClick={f} style={main && !off ? go : { ...quiet, color: off ? T.dim : T.text }}>{l}</button>;
  let body;
  if (M.end) body = <>
    <h3 style={HEAD}>{guard ? (M.end === "court" ? "A Matter for the Court" : M.alive ? "A Safe Arrival" : "A Failed Mission") : M.end === "do" || (M.end === "inside" && !M.alive) ? "A Fulfilled Contract" : M.end === "court" ? "A Matter for the Court" : M.end === "fake" ? "A Pretended Death" : M.end === "away" ? "A Returned Payment" : "A Failed Mission"}</h3>
    <p style={TEXT} data-end={M.end} data-won={won(M) ? 1 : 0}>{M.result}</p>
    <h3 style={HEAD}>Your Students</h3>
    {M.squad.map((s) => <p key={s.name} style={TEXT}><b>{F(s)}</b> {(s.notes || []).length ? s.notes.join(", and ") : "says nothing on the way home"}. {s.lent ? "" : s.trust > s.trust0 + 3 ? F(s) + " trusts you more than before." : s.trust < s.trust0 - 3 ? F(s) + " trusts you less than before." : ""}</p>)}
    <Btn k="ct-home" main l="Go home" f={() => act((x) => leave(x))} /></>;
  else if (M.over) body = <>
    <h3 style={HEAD}>{guard && !M.alive ? "The Death of " + t.n : "The Last Decision"}</h3>
    <p style={TEXT}>{guard ? (M.alive ? (t.truth ? "On the last evening you learn something about " + t.n + ". " + t.truth : "You can already see " + t.to + ". Nobody has followed you since this morning.") : "You could not prevent it. " + t.n + " was " + t.age + ".") : !M.alive ? "You have reached " + t.n + ", and the defenders are too far away to help." + (t.truth ? " Before you decide, you learn something. " + t.truth : "") : t.n + " has reached " + t.to + "."}</p>
    <div className="ct-ops">{ends(M).map((e) => <Choice key={e.id} k={"end-" + e.id} title={e.t} d={e.d} accent={accent} act={() => act((x, L) => finish(x, L, e.id))} />)}</div></>;
  else if (M.event) { const E = M.event, q = E.out ? null : roadEvent(c); body = E.out ? <>
    <h3 style={HEAD}>{E.head}</h3><p style={{ ...TEXT, color: T.soft }}>{E.did}.</p><p style={TEXT} data-road-out={E.k}>{E.out}</p>
    <Btn k="ct-on" main l="Go on" f={() => act((x) => eventDone(x))} /></> : <>
    <h3 style={HEAD}>{q.t}</h3><p style={TEXT} data-road={E.k}>{q.d}</p>
    <div className="ct-ops">{q.a.flatMap((a, i) => a.fight ? [<Choice key={i + "f"} k={"road-fight-" + i} title={a.t} d={a.s + " You fight it yourself."} accent={accent} act={() => { let go2 = null; act((x) => { go2 = eventFight(x, x.contractRun, i, (s) => studentLook(c, s)); }); setTimeout(() => { if (go2) startBattle(...go2); }, 0); }} />, <Choice key={i + "l"} k={"road-" + i} title="Let your students drive them away" d={"It works in " + a.odds + " of 100 cases."} accent={accent} act={() => act((x, L) => answerEvent(x, L, i))} />] : [<Choice key={i} k={"road-" + i} title={a.t} d={(a.s + (a.odds !== undefined ? " It works in " + a.odds + " of 100 cases." : "")).trim()} accent={accent} act={() => act((x, L) => answerEvent(x, L, i))} />])}</div></>; }
  else if (M.meet) { const E = M.meet, f = Math.round(100 * (guard ? 1 - E.p : E.p)); body = <>
    <h3 style={HEAD}>{guard ? "The Attack" : "Your Attack"}</h3>
    <p style={TEXT}>You chose {S[E.mine].n}, and they chose {theirPlans(M)[E.theirs].n}. {fightFor(M)[3]}</p>
    <div className="ct-ops"><Choice k="meet-fight" title="Fight them yourself" d={((c.students || []).some((s) => s.alive !== false) ? "You and your students fight them now. " : "You fight them now. ") + ({ 1: "Your plan gives you an advantage at the beginning.", 0: "Neither side has an advantage at the beginning.", "-1": "They have an advantage at the beginning." })[fightFor(M)[2]]} accent={accent} act={() => startBattle(...fightFor(M, (s) => studentLook(c, s)))} />
      <Choice k="meet-leave" title={"Leave it to " + F({ name: E.lead }) + " and the plan"} d={"It works in " + f + " of 100 cases."} accent={accent} act={() => act((x) => { const m = x.contractRun; settle(m, m.meet, Math.random() < m.meet.p); meetRoad(x); })} /></div></>; }
  else { const P0 = placeAt(M, M.day), good = Object.keys(P0.good).filter((k) => P0.good[k] > 0), why = mine && lead >= 0 ? reasons(M, mine, lead) : null; body = <>
    <h3 style={HEAD}>Evening before Day {M.day + 1}: {P0.n}</h3>
    <p style={TEXT}>{P0.d} {good.length ? (guard ? "Watch out for " : "It is a good place for ") + good.map((k) => (KILL[k] || GUARD[k]).n).join(" and ") + "." : ""}</p>
    <p style={{ ...TEXT, borderLeft: "3px solid " + T.gold, paddingLeft: 11 }} data-sign={M.sign ? M.sign.k : ""}>{signText(M)}{M.sign && !M.sign.sure && M.day === 0 ? " A sign can be wrong." : ""}</p>
    <h3 style={HEAD}>Plan for Tomorrow</h3>
    <div className="ct-ops">{openPlans(M).map((k) => <Choice key={k} k={"plan-" + k} on={mine === k} title={S[k].n} d={S[k].d} accent={accent} act={() => setMine(k)} />)}</div>
    <h3 style={HEAD}>Student in the Lead</h3>
    <div className="ct-ops ct-sq">{M.squad.map((s, i) => <Choice key={s.name} k={"lead-" + i} on={lead === i} accent={accent} act={() => setLead(i)}><Figure look={studentLook(c, s)} w={58} h={64} crop="bust" still /><span><b style={{ fontFamily: SERIF }}>{F(s)}, {s.age}</b><span style={{ color: T.soft }}>{s.skill}, {temperName(s).toLowerCase()}{s.hurt ? ", injured" : ""}. {s.led ? "Has led " + (s.led === 1 ? "once" : s.led === 2 ? "twice" : s.led + " times") : "Has not led yet"}</span><i style={{ color: T.text }}>“{wish(M, i).t}”</i></span></Choice>)}</div>
    {why && <ul className="ct-why">{why.length ? why.map(([v, w]) => <li key={w} style={{ color: v < 0 ? T.bad : T.good }}>{v < 0 ? "− " : "+ "}{w}</li>) : <li style={{ color: T.soft }}>This student is neither better nor worse for it than the others.</li>}</ul>}
    <Btn k="ct-go" main l="Carry out the plan" off={!why} f={() => { act((x) => { plan(x.contractRun, mine, lead); meetRoad(x); }); setMine(""); setLead(-1); }} /></>; }
  return <Modal wide title={guard ? "BRING " + t.n.toUpperCase() + " TO " + t.to.toUpperCase() : "STOP " + t.n.toUpperCase()} accent={accent} onClose={() => { if (M.end) act((x) => leave(x)); else onAway(); }}>
    <details className="cs-fold mb-2" open={M.day === 0 && !M.meet}><summary style={{ color: T.dim, fontSize: 14 }}>The contract</summary>
      <p style={{ ...TEXT, color: T.soft }}>{t.n} is {t.who}, {t.age} years old. {t.d} {t.foe} {reasonFor(c, t, M.side)}</p>
      <p style={{ ...TEXT, color: T.soft }}>{guard ? "Whoever took the other contract leads three people as well." : "Four shinobi from another village walk with " + t.n + "."} Their leader is said to be {M.foe}. {heard(M)} You teach on the road in the way you teach at home: {WAYS[M.way].n}.</p></details>
    <Road c={c} M={M} t={t} />
    {last && !M.end && !(M.event && M.event.out) && <div style={{ borderBottom: "1px solid " + T.line, marginBottom: 6 }}><p style={TEXT}><b>Day {last.day + 1}, {placeAt(M, last.day).n}.</b> {story(M, last)}</p><p style={{ ...TEXT, color: T.soft }}>{last.lesson} {last.moment}</p></div>}
    {body}
  </Modal>;
}
