/* The page of a person, and the list of everybody. From one person you can go on to everybody who belongs to them, living or dead, and back again.
   What can be told about them, and why, comes from systems/people.js, what they have behind them from systems/roots.js, and what you make of it from systems/threads.js. Opened with game.look({ n: name }) or game.look({ all: 1 }) */
import { plain } from "../core/ids.js";
import { whenWord } from "../data/callings.js";
import { peer } from "../systems/peers.js";
import { along, alongBlock, isLeft } from "../systems/leftover.js";
import { seenOn } from "../data/beasts.js";
import React, { useLayoutEffect, useMemo, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { aboutIt, askOf, closeTo, knows, knowsPart, locOf, nextPart, partKey, storiesOf } from "../core/web.js";
import { circleOf, everybody, readOf, storyOf } from "../systems/people.js";
import { agedLook, describe, isWoman } from "../data/looks.js";
import { asMade, faceFor, kinFace, lookOf, lookOfLife } from "../ui/figures.js";
import { FOLK_ROLES as WORKERS } from "../life/folk.js";
import { courtLook, folkLook, someLook } from "../ui/sceneView.jsx";
import { homeOf } from "../world/homes.js";
import "../data/shinobi.js";
import { lvlOf } from "../world/calendar.js";
import { dossier } from "../world/court.js";
import { HOW, canTell, knownBy, pastsFor, tellAbout } from "../systems/pasts.js";
import { askAbout, asked, asksFor, byLetter, partText } from "../systems/roots.js";
import { weave, woven } from "../systems/beginnings.js";
import { askOut, canAsk, canVisit, endLove, sway, visit } from "../systems/bonds.js";
import { GROWN, canCourt, loveOf, start } from "../systems/courting.js";
import { prisoner, stateOf, visitBlock, visitCell } from "../systems/second.js";
import { begin, callOf, drop, goals, nextOf, offersFor, workOn } from "../systems/threads.js";
import { hasTime } from "../core/time.js";
import { askBack, owing } from "../systems/owed.js";
import { Figure } from "../ui/look.jsx";
import { WebPic, toneOf } from "../ui/webPic.jsx";
import { Modal, Sure } from "../ui/pieces.jsx";
import { vName2 } from "../world/incidents.js";
import { andList, firstName } from "../core/text.js";
import { NO_GEAR } from "../data/accessories.js";

const F = (n) => firstName(n || ""), up = (t) => String(t || "").replace(/^./, (q) => q.toUpperCase()), Lab = ({ children, id }) => <div className="in-lab" id={id} style={{ color: T.text }}>{children}</div>;
/* somebody from the story who lives in your village has a face like everybody there. The others are covered (ui/figures.js) */
const ours = (c, x) => !c.rogue && x.vid === c.village && x.st !== "rogue";
export const faceOf = (c, x) => { const l = faceOf0(c, x); return l && !x.me ? asMade(l, x.id, x.n, x.age) : l; };
function faceOf0(c, x) {
  try { if (x.court) return courtLook(c, { ...x.p, office: x.court === "d" ? null : x.court, ruler: x.court === "d" }); if (x.p && x.p.role && WORKERS[x.p.role]) return folkLook(c, x.p); if (x.me) return lookOfLife(c); if (x.met === "surgeon") return { ...someLook(c, x.vid || c.village, "surgeon " + x.n, { nin: 1, age: 57, g: x.g }), coat: "medic", coatC: "#f1ece0", ...NO_GEAR }; if (x.id) return lookOf({ name: x.n, ...homeOf(c, x.id), team: ours(c, x) ? "p" : "e", key: x.id, look: x.id, named: true, boss: true, lvl: lvlOf(c, x.id) }); if (x.look) return kinFace(c, x, x.age || 40); const l = faceFor(c, { ...x.p, gender: x.g, ...(x.age ? { age: x.age } : {}), rogue: x.st === "rogue" || (x.p || {}).rogue }); return l && l.kid && x.age >= 15 ? { ...l, kid: 0 } : l; } catch (e) { return null; }
}
/* The face of somebody by name, for rows and lists on every page. h: what the page knows about people whom you do not know: { g, age, vid, id, rogue } */
const found = new WeakMap(), all = (c) => { let A = found.get(c); if (!A) { try { A = everybody(c); } catch (e) { A = {}; } found.set(c, A); } return A; };
export function mugOf(c, n, h) {
  if (n === c.name) return lookOfLife(c); if (all(c)[n]) return faceOf(c, all(c)[n]); const l = faceOf(c, { alive: true, ...h, n, g: (h || {}).g || (isWoman(n) ? "f" : "m"), p: { name: n, vid: (h || {}).vid, age: (h || {}).age, ...((h || {}).rogue ? { rogue: true } : {}) } });
  return l && h && h.age >= 15 && !h.id ? agedLook({ ...l, kid: 0 }, h.age) : l;
}
export function Mug({ c, n, h, size }) { const w = size || 44, l = useMemo(() => (n ? mugOf(c, n, h) : null), [c, n]); return l ? <span className="pg-mug" aria-hidden style={{ width: w, height: w, borderColor: T.line, filter: (h || {}).dead ? "grayscale(.85)" : undefined }}><Figure look={l} w={w - 2} h={w - 2} crop="face" still /></span> : null; }
/* the reason that explains the most, so that it stands there once */
const mostOf = (l) => { const n = {}; l.forEach((q) => { n[q] = (n[q] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || ""; };
const Face = ({ c, x, w, h }) => { const l = faceOf(c, x); return <span aria-hidden style={{ display: "grid", placeItems: "center", filter: x.alive || x.me ? undefined : "grayscale(.85)", opacity: x.alive || x.me ? 1 : 0.72 }}>{l ? <Figure look={l} w={w} h={h} crop="bust" still /> : null}</span>; };
const Chip = ({ c, x, as, on }) => <button type="button" className="pp-chip" data-person={x.n} onClick={on} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}><Face c={c} x={x} w={44} h={46} /><span><b>{x.n}</b><i style={{ color: T.soft }}>{as}{x.alive || x.me ? "" : (as ? ", " : "") + "dead"}</i></span></button>;
const YOU = (c) => ({ me: 1, n: c.name, as: ["You"], alive: true, age: c.age, clan: c.clan, vid: c.village });
/* where somebody is, if they are not at home */
const WHERE = { rogue: "Has left the village, and is in the Bingo Book", held: "In the Iron Vault", lost: "Missing. The name is on the stone for the dead", away: "Lives somewhere else" };
/* somebody who is away: where, if anybody knows it */
const whereIs = (x) => { const st = x.st || (x.p || {}).st, at = x.at || locOf(x.p); if (x.p && x.p.caught && x.p.caught.v) return "Has been a prisoner in " + vName2(x.p.caught.v) + " since " + x.p.caught.y; if (st !== "away" || !at) return WHERE[st]; const t = /^(in|somewhere)\b/.test(at) ? "lives " + at : at; return t.charAt(0).toUpperCase() + t.slice(1); };

export function personModal(game) { const { modal, inspect, c } = game; if (modal !== "inspect" || !inspect || !c || inspect.u) return null; if (inspect.all) return <Index game={game} />; const n = inspect.n || (inspect.p && inspect.p.name); return n ? <Person key={n} game={game} start={n} /> : null; }

/* how close the two of you are, and what has made it so */
function Between({ c, x, facts }) {
  const p = x.p || {}, rel = typeof p.rel === "number" ? p.rel : typeof p.bond === "number" ? p.bond : null, f = facts.find((q) => q.k === "feels"), rv = p.rv && !p.rv.over ? p.rv : null; if (rel === null && !rv) return null;
  const mem = ((c.mem || {})[x.n] || []).slice().sort((a, b) => Math.abs(b.w) - Math.abs(a.w) || b.y - a.y).slice(0, 4), S = sway(c, x.n), bad = rel !== null && rel < 26, col = rv && rv.k === "nemesis" ? T.bad : bad ? T.bad : rel >= 62 ? T.good : T.gold;
  const debt = x.alive ? owing(c).find((q) => q.n === x.n) : null;
  return <section data-between><Lab>Between You</Lab>
    {rel !== null && <div className="pn-bar" role="img" aria-label={"Closeness " + Math.round(rel) + " of 100"} style={{ background: T.line }}><i style={{ width: Math.max(3, rel) + "%", background: col }} /></div>}
    <p className="in-p" style={{ color: T.text }}>{rv ? (rv.k === "nemesis" ? F(x.n) + " wants to see you fall. " : F(x.n) + " measures " + (x.g === "f" ? "herself" : "himself") + " against you. ") + (rv.why ? rv.why + "." : "") : f && f.text ? up(f.text.replace(/^(Does|Is|Would)/, (m) => F(x.n) + " " + m.toLowerCase())) + "." : ""}</p>
    {debt && <p className="in-p" data-owes data-term="owes" tabIndex={0} style={{ color: T.gold }}>{F(x.n)} has owed you something since {debt.y}.</p>}
    {(mem.length > 0 || S.length > 0) && <ul className="pn-why">{mem.map((m, i) => <li key={i} style={{ color: T.soft }}><b aria-label={m.w >= 0 ? "Speaks for you" : "Speaks against you"} style={{ color: m.w >= 0 ? T.good : T.bad }}>{m.w >= 0 ? "+" : "−"}</b>{m.t.replace(/[.]$/, "")} <i style={{ color: T.dim }}>{m.y}</i></li>)}{S.map((q) => <li key={q.n} style={{ color: T.soft }}><b style={{ color: q.good ? T.good : T.bad }}>{q.good ? "+" : "−"}</b>{q.good ? up(callOf(c, q.n)) + " speaks well of you" : q.k === "grudge" ? "You are close to " + q.n + ", and " + F(x.n) + " is not" : up(callOf(c, q.n)) + " speaks badly of you"}</li>)}</ul>}</section>;
}
/* why nobody can be asked: they are dead, or they have left */
const GONE = { lost: "is missing", rogue: "has left the village", away: "has left the country", held: "is in prison" };
const shut = (c, l, A) => { const q = [...new Set(l)].map((n) => { const x = A[n]; return x ? up(callOf(c, n)) + " " + (!x.alive && x.st !== "lost" ? "is dead" : GONE[x.st] || "") : ""; }).filter((t) => t && !/ $/.test(t)).slice(0, 3); return q.length ? "Whoever knew more cannot be asked: " + q.map((t) => t.replace(/^Your/, "your")).join(", ").replace(/, ([^,]+)$/, " and $1") + "." : "Nobody you know can tell you more."; };
const byLine = (c, k) => (!k || !k.by ? "" : k.by === c.name ? "You found it out in " + k.y + "." : up(callOf(c, k.by)) + " told you in " + k.y + ".");
/* one story, as far as you know it, and how you could learn more */
function Story({ c, s, x, game, go, A }) {
  const i = nextPart(c, s), known = s.parts.map((p, j) => [p, j]).filter(([, j]) => knowsPart(c, s, j)), ask = asksFor(c, x).find((q) => q.s === s), off = offersFor(c, x.n).filter((o) => o.s === s), g = goals(c).find((q) => q.s === s.id), near = closeTo(c, x), done = ((c.web || {}).g || []).filter((q) => q.s === s.id && q.done && !["rest"].includes(q.how)).pop(); if (!known.length && !(ask && near >= s.parts[0].h - 1)) return null;
  const was = asked(c).includes(x.n), others = ask ? ask.others.filter((n) => A[n]) : i >= 0 ? s.parts[i].from.filter((n) => n !== x.n && A[n] && A[n].alive && (!["lost", "held", "rogue", "away"].includes(A[n].st) || byLetter(c, n))) : [], N = g ? nextOf(c, g) : null, act = (f) => game.commit((d, L) => f(d, L));
  return <article className="pn-s" data-story={s.k} data-known={known.length} style={{ background: T.panel, border: "1px solid " + T.line, borderLeft: "3px solid " + (i < 0 ? T.good : T.gold) }}>
    <h4 style={{ fontFamily: SERIF, color: T.text }}>{known.length ? s.n : up(askOf(s))}{known.length > 0 && <small style={{ color: T.dim }}>{s.y} AH</small>}</h4>
    {known.map(([, j]) => { const k = knows(c, partKey(s, j)); return <p key={j} style={{ color: T.soft }}>{partText(c, s, j)}{k && k.by ? <i style={{ color: T.dim }}> {byLine(c, k)}</i> : null}</p>; })}
    {!known.length && <p style={{ color: T.soft }}>You have noticed it, but do not know what is behind it.</p>}
    {i >= 0 && known.length > 0 && <p style={{ color: T.dim }}>You do not know the whole story yet.{ask && !ask.can ? " " + F(x.n) + " does not know more than you do." : ""}{!(ask && ask.can) && !others.length ? " " + shut(c, s.parts[i].from.filter((n) => n !== c.name && (n !== x.n || !(ask && !ask.can))), A) : ""}</p>}
    {ask && ask.can && <button type="button" className="ch-b" data-ask={s.k} disabled={was} onClick={() => act((d, L) => askAbout(d, L, everybody(d)[x.n], s.id))} style={{ border: "1px solid " + T.gold, color: T.text }}><b>{ask.letter ? "Write to " + F(x.n) + " in prison, and ask " + aboutIt(askOf(s, x.n)) : "Ask " + F(x.n) + " " + aboutIt(askOf(s, x.n))}</b><span style={{ color: T.soft }}>{was ? "You have asked " + F(x.n) + " about something this year. You can ask again in " + (c.year + 1) + "." : ask.odds + "% that " + F(x.n) + (ask.letter ? " answers" : " tells you") + ". It costs no time."}</span></button>}
    {i >= 0 && others.length > 0 && <p className="pn-o" style={{ color: T.soft }}>{ask && ask.can ? "Also known to: " : "Somebody who knows more: "}{others.slice(0, 3).map((n, j) => <React.Fragment key={n}>{j > 0 && ", "}<button type="button" data-person={n} onClick={() => go(n)} style={{ color: T.gold }}>{callOf(c, n) === F(n) ? n : up(callOf(c, n))}</button></React.Fragment>)}</p>}
    {off.map((o) => <button key={o.k + o.to} type="button" className="ch-b" data-offer={o.k} onClick={() => act((d, L) => begin(d, L, s.id, o.k, o.to))} style={{ border: "1px solid " + T.line, color: T.text }}><b>{o.t}</b><span style={{ color: T.soft }}>{o.note}</span></button>)}
    {g && N && <div className="pn-g" data-goal={g.k} style={{ borderTop: "1px solid " + T.line }}><button type="button" className="ch-b" disabled={!!N.no} onClick={() => { act((d, L) => workOn(d, L, g.id)); }} style={{ border: "1px solid " + T.gold, color: T.text }}><b>{N.t}</b><span style={{ color: T.soft }}>{N.no || N.note}</span></button><button type="button" className="v13-link" data-do="rest" onClick={() => act((d, L) => drop(d, L, g.id))} style={{ color: T.dim }}>Let it rest</button></div>}
    {done && <p style={{ color: T.gold }}>{ENDED[done.how] || "It is settled"}, in {done.done}.</p>}
  </article>;
}
const ENDED = { back: "You brought them back", let: "You let it be", killed: "It ended with a death", held: "It ended in the Iron Vault", mended: "You brought them back together", paid: "You paid it back", used: "You made use of it", truth: "The truth has been told", lied: "Nobody would have believed you", seen: "You left it at that", cleared: "You cleared the name", given: "You left it to the one it belonged to", found: "You brought them together again", kid: "You found somebody new", quiet: "You kept it to yourself", late: "It came too late" };

function Person({ game, start }) {
  const { c, setModal, inspect, accent, fileBody } = game, A = useMemo(() => everybody(c), [c]); // eslint-disable-line react-hooks/exhaustive-deps
  const [way, setWay] = useState([start]), [whole, setWhole] = useState(false), [on, setOn] = useState(""), n = way[way.length - 1], me = n === c.name, x = me ? YOU(c) : A[n] || (inspect.p && inspect.p.name === n ? { n, p: inspect.p, as: [inspect.who || ""], alive: true, g: inspect.p.gender || "m", age: inspect.p.age || null, clan: inspect.p.clan } : null), go = (q) => { setWhole(false); setOn(""); setWay(way.concat([q]).slice(-12)); };
  /* whoever is looked at for the first time gets the people who belong to them (systems/beginnings.js), before anything is drawn */
  useLayoutEffect(() => { if (x && !me && A[n] && !woven(c, n)) game.commit((d) => { const B = everybody(d); if (B[n]) weave(d, B[n], B); }); }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!x) return <Modal wide title="PROFILE" accent={accent} onClose={() => setModal(inspect.back || null)}><p style={{ color: T.soft }}>Nobody in this life remembers {n}.</p></Modal>;
  const pasts = me ? pastsFor(c, A) : [], known2 = me ? [] : knownBy(c, x), tells = me ? [] : canTell(c, x), facts = me ? [] : readOf(c, x), known = facts.filter((f) => f.text && f.k !== "feels"), not = facts.filter((f) => !f.text), how = mostOf(known.map((f) => f.by).filter(Boolean)), story = storyOf(c, n, A), short = whole ? story : story.slice(-7), file = x.id ? (() => { try { return dossier(c, x.id); } catch (e) { return null; } })() : null, face = faceOf(c, x);
  const circle = circleOf(c, x, A), get = (q) => (q === c.name ? YOU(c) : A[q]), faces = (q) => { const y = get(q); return y ? faceOf(c, y) : null; };
  const years = x.alive || me ? "" : x.st === "lost" ? "" : x.died ? "Died in " + x.died + " AH" + ((x.how || (x.p || {}).how) && !/^died at/.test(x.how || x.p.how) ? ". " + up(F(n)) + " " + (x.how || x.p.how) : "") : x.line && x.age ? "Died at " + x.age : "Dead", stories = me ? [] : storiesOf(c, n), act = (f) => game.commit((d, L) => f(d, L)), cell = me ? null : prisoner(c, n), cellNo = cell && visitBlock(c, cell), seeing = !me && c.crush && c.crush.name === n, hurt = (x.p || {}).hurt, job = (x.p || {}).trade || ((x.p || {}).job && !(x.p || {}).role ? x.p.job : "");
  return <Modal wide title={me ? "YOU" : "PROFILE"} accent={accent} onClose={() => (way.length > 1 ? setWay(way.slice(0, -1)) : setModal(inspect.back || null))}>
    {way.length > 1 && <nav className="pp-way" aria-label="The way you came">{way.map((q, i) => <React.Fragment key={i}>{i > 0 && <i aria-hidden style={{ color: T.dim }}>·</i>}<button type="button" aria-current={i === way.length - 1 ? "page" : undefined} onClick={() => setWay(way.slice(0, i + 1))} style={{ color: i === way.length - 1 ? T.text : T.gold }}>{F(q)}</button></React.Fragment>)}<button type="button" data-do="person-close" onClick={() => setModal(inspect.back || null)} style={{ color: T.soft, marginLeft: "auto" }}>Close all</button></nav>}
    <div className="pn-top" data-person-page={n}>
      <div className="pn-me"><div className="in-pic" style={{ borderColor: T.line, filter: x.alive || me ? undefined : "grayscale(.8)" }}>{face && <Figure look={face} w={150} h={190} scene={x.alive || me ? "day" : "dusk"} label={n} />}</div>
        <div className="in-who"><h3 style={{ fontFamily: SERIF, color: T.text }}>{n}</h3>{!me && face && x.alive !== undefined && <button type="button" className="v13-link pp-look" data-do="their-look" onClick={() => setModal("theirlook")} style={{ color: T.gold }}>Change how {F(n)} looks</button>}<p style={{ color: T.soft }}>{x.as.filter(Boolean).join(". ")}</p><p style={{ color: T.dim }}>{[x.clan && x.clan !== "Civilian-born" ? "Of the " + x.clan : "", x.vid ? "From " + vName2(x.vid) : "", years].filter(Boolean).join(". ")}{x.clan || x.vid || years ? "." : ""}</p>{!me && (x.st || (x.p || {}).st) && WHERE[x.st || x.p.st] && <p data-where style={{ color: T.gold }}>{whereIs(x)}.</p>}{job && x.alive && <p style={{ color: T.dim }}>{/^(a|an|somebody|the|who) /.test(job) ? "Is " + job : up(job)}.</p>}{hurt && <p style={{ color: T.dim }}>Cannot use {hurt} anymore.</p>}{face && !me && <p style={{ color: T.dim }}>{describe(face)}</p>}{face && !me && seenOn(face) && <p data-blood style={{ color: T.soft }}>{seenOn(face)}</p>}</div>
        {me && pasts.length > 0 && <section><Lab>Your Past</Lab><ul className="pp-pasts pn-pasts">{pasts.map((q) => <li key={q.id} data-past={q.id} style={{ background: T.panel, border: "1px solid " + T.line }}><b style={{ color: T.gold }}>{q.n}</b><span style={{ color: T.text }}>{q.t}</span><i style={{ color: T.dim }}>{q.who.length ? (q.who.length > 4 ? q.who.length + " people around you know about it" : andList(q.who.map((w) => F(w.n))) + (q.who.length === 1 ? " knows" : " know") + " about it") + "." : "Nobody around you knows about it."}</i></li>)}</ul></section>}
        {!me && <Between c={c} x={x} facts={facts} />}
        {!me && <div className="pn-act">
          {canVisit(c, x) && <button type="button" className="ch-b" data-do="visit" disabled={!hasTime(c, "people")} onClick={() => act((d, L) => visit(d, L, everybody(d)[n]))} style={{ border: "1px solid " + T.line, color: T.text }}><b>Spend an evening with {F(n)}</b><span style={{ color: T.soft }}>{hasTime(c, "people") ? "People time. The two of you get to know each other better." : "No time for people left this year."}</span></button>}
          {cell && <button type="button" className="ch-b" data-do="cell" disabled={!!cellNo} onClick={() => act((d) => visitCell(d, n))} style={{ border: "1px solid " + T.line, color: T.text }}><b>Visit {F(n)} in prison</b><span style={{ color: T.soft }}>{cellNo || "People time. " + stateOf(cell.r)[1] + " so far. Whoever is sorry can be let out, if you speak for them."}</span></button>}
          {!me && isLeft(c, n) && alongBlock(c, peer(c, n)) !== "no" && <button type="button" className="ch-b" data-do="along" disabled={!!alongBlock(c, peer(c, n))} onClick={() => act((d, L) => along(d, L, n))} style={{ border: "1px solid " + T.gold, color: T.text }}><b>Take {F(n)} along on your missions</b><span style={{ color: T.soft }}>{alongBlock(c, peer(c, n)) || "People time. " + F(n) + " has no squad. After two years the mission desk notices, and finds a place."}</span></button>}
          {canCourt(c, x) && <button type="button" className="ch-b" data-do="court" onClick={() => { act((d, L) => start(d, L, n)); game.toLove(); }} style={{ border: "1px solid #e0728f88", color: T.text }}><b>Get to know {F(n)} as more than a friend</b><span style={{ color: T.soft }}>It costs no time. You see what speaks for you, and what stands between you.</span></button>}
          {!me && loveOf(c) && loveOf(c).n === n && <button type="button" className="ch-b" data-do="to-love" onClick={() => game.toLove()} style={{ border: "1px solid #e0728f88", color: T.text }}><b>You and {F(n)}</b><span style={{ color: T.soft }}>Spend a day together, tell {(x.g === "f" ? "her" : "him")} how you feel, or marry.</span></button>}
          {c.age < GROWN && canAsk(c, x) && <button type="button" className="ch-b" data-do="askout" onClick={() => act((d, L) => askOut(d, L, everybody(d)[n]))} style={{ border: "1px solid #e0728f88", color: T.text }}><b>Tell {F(n)} how you feel</b><span style={{ color: T.soft }}>You do not know what {F(n)} will say.</span></button>}
          {!me && x.alive && owing(c).some((q) => q.n === n) && <button type="button" className="ch-b" data-do="owed" onClick={() => { act((d) => askBack(d, n)); setModal(null); }} style={{ border: "1px solid " + T.gold, color: T.text }}><b>Ask {F(n)} to pay you back</b><span style={{ color: T.soft }}>It costs no time. You decide what you want when you meet.</span></button>}
          {seeing && <Sure ask={<b>Really end it?</b>} className="ch-b" data-do="endlove" onSure={() => act((d, L) => endLove(d, L))} style={{ border: "1px solid " + T.line, color: T.text }}><b>End it</b><span style={{ color: T.soft }}>You have been seeing each other.</span></Sure>}
        </div>}
      </div>
      <WebPic key={n} me={face} circle={me ? { ...circle, more: 0 } : circle} faceOf={faces} onGo={go} name={me ? "you" : F(n)} on={on} setOn={setOn} />
    </div>
    {!me && <section data-tell><Lab>What You Know</Lab><dl className="in-rows pp-facts pn-facts">{known.map((f) => <div key={f.k} data-fact={f.k}><dt style={{ color: T.dim }}>{f.name}</dt><dd style={{ color: T.text }}>{f.text}{f.by && f.by !== how && <i style={{ color: T.dim }}>{up(f.by)}.</i>}</dd></div>)}</dl>{how && <p className="in-p" style={{ color: T.dim }}>You can tell {known.some((f) => f.by && f.by !== how) ? "the rest " : "this "}{how}.</p>}{!known.length && <p className="in-p" style={{ color: T.dim }}>You cannot tell anything about them yet.</p>}
        {not.length > 0 && <details className="pp-not"><summary style={{ color: T.gold }}>What you do not know ({not.length})</summary><ul>{not.map((f) => <li key={f.k} style={{ color: T.soft }}><b style={{ color: T.text }}>{f.name}.</b> {f.tip}</li>)}</ul></details>}</section>}
    {stories.length > 0 && (() => { const l = stories.map((s) => <Story key={s.id} c={c} s={s} x={x} game={game} go={go} A={A} />); return <section data-stories><Lab>Stories about {F(n)}</Lab><div className="pn-ss">{l}</div></section>; })()}
    {circle.l.length > 0 && <section data-people><Lab>{me ? "Your Relations" : F(n) + (/s$/.test(F(n)) ? "' Relations" : "'s Relations")}</Lab>{circle.groups.filter(([k]) => !on || k === on).map(([k, t, many]) => { const l = circle.l.filter((q) => q.g === k), told = l.filter((q) => q.why), plain = l.filter((q) => !q.why), a = on ? told : told.slice(0, 4), b = on ? plain : plain.slice(0, Math.max(4, 8 - a.length * 2)), col = toneOf(k); return <div key={k} className="pn-c" data-group={k}><small style={{ color: T.soft }}><i aria-hidden style={{ background: col }} />{t} <span style={{ color: T.dim }}>{many}</span></small>
      {a.length > 0 && <ul className="pn-l">{a.map((q) => { const y = get(q.n); return y && <li key={q.n}><button type="button" data-person={q.n} data-kind={q.k} onClick={() => go(q.n)} style={{ background: T.panel, border: "1px solid " + T.line, borderLeft: "3px solid " + col, color: T.text }}><Face c={c} x={y} w={48} h={52} /><span><b>{q.n}{y.alive || y.me ? "" : <i style={{ color: T.dim }}> {y.st === "lost" ? "missing" : "dead"}</i>}</b><em style={{ color: col }}>{[q.as].concat(q.also || []).filter((z, i, m) => m.indexOf(z) === i).slice(0, 2).map((z, i) => (i ? z.charAt(0).toLowerCase() + z.slice(1) : z)).join(", ")}{whenWord(q.k, q.y)}</em><span style={{ color: T.soft }}>{q.why}.</span></span></button></li>; })}</ul>}
      {b.length > 0 && <div className="pp-g"><div>{b.map((q) => <Chip key={q.n} c={c} x={get(q.n)} as={q.as} on={() => go(q.n)} />)}</div></div>}
      {!on && a.length + b.length < many && <button type="button" className="v13-link" data-do="all-of" onClick={() => setOn(k)} style={{ color: T.gold }}>Show all {many}</button>}</div>; })}{on && circle.groups.length > 1 && <button type="button" className="v13-link" onClick={() => setOn("")} style={{ color: T.gold }}>Show everybody</button>}</section>}
    {!me && (known2.length > 0 || tells.length > 0) && <><Lab>What {F(n)} Knows about You</Lab>{known2.length > 0 && <ul className="pp-know">{known2.map((k) => <li key={k.past.id} style={{ color: T.soft }}><b style={{ color: T.text }}>{k.past.n}.</b> {F(n)} {HOW[k.how]}{k.sure ? "" : ", but not all of it is true"}.</li>)}</ul>}{tells.length > 0 && <><p className="in-p" style={{ color: T.soft }}>You can tell {F(n)} about one of these. It costs no time, you can do it once a year, and it brings the two of you closer. Some people pass on what they have heard.</p><div className="rl-acts">{tells.map((q) => <button key={q.id} type="button" className="rl-act" data-tell={q.id} onClick={() => act((d, L) => { tellAbout(d, L, everybody(d)[n], q.id); })} style={{ border: "1px solid " + T.line, background: T.panel, color: T.text }}><b>{q.n}</b><span style={{ color: T.soft }}>{q.t}</span></button>)}</div></>}</>}
    {story.length > 0 && <><Lab>History</Lab><ol className="pp-story">{short.map((s, i) => <li key={i} style={{ borderLeft: "3px solid " + (s.mine ? accent : T.line), color: s.mine ? T.text : T.soft }}><b style={{ color: T.dim }}>{s.y} AH</b> {s.t}</li>)}</ol>{story.length > 7 && <button type="button" className="v13-link" onClick={() => setWhole(!whole)} style={{ color: T.gold }}>{whole ? "Show less" : "Show all " + story.length}</button>}</>}
    {file && fileBody && <><Lab>On Record</Lab>{fileBody(file, 1)}</>}
  </Modal>;
}
/* everything you have set out to do about somebody, on one list */
export function Unfinished({ game, bare }) {
  const { c, look } = game, inspect = game.inspect || {}, l = goals(c); if (!l.length) return null;
  return <section data-goals="1">{!bare && <Lab>Unfinished Business</Lab>}<div className="pn-ss">{l.map((g) => { const s = c.web.s.find((q) => q.id === g.s), N = nextOf(c, g); return s && N && <article key={g.id} className="pn-s" data-goal={g.k} style={{ background: T.panel, border: "1px solid " + T.line, borderLeft: "3px solid " + T.gold }}><h4 style={{ fontFamily: SERIF, color: T.text }}>{s.n}<small style={{ color: T.dim }}>since {g.y}</small></h4><button type="button" className="ch-b" disabled={!!N.no} onClick={() => game.commit((d, L) => { workOn(d, L, g.id); })} style={{ border: "1px solid " + T.gold, color: T.text }}><b>{N.t}</b><span style={{ color: T.soft }}>{N.no || N.note}</span></button><button type="button" className="v13-link" onClick={() => look({ n: g.to, back: bare ? null : inspect.back })} style={{ color: T.gold }}>Look at {g.to}</button></article>; })}</div></section>;
}
const SORT = [["all", "Everybody", () => true], ["fam", "Family", (x) => x.fam], ["near", "People you know", (x) => !x.fam && !x.id && !x.web && !(x.clanf && ((x.p || {}).rel || 0) < 52)], ["clan", "Your clan", (x) => !!x.clanf], ["web", "Friends of friends", (x) => x.web], ["hist", "Famous people", (x) => !!x.id], ["dead", "Dead", (x) => !x.alive]];
function Index({ game }) {
  const { c, setModal, inspect, accent, look } = game, A = useMemo(() => everybody(c), [c.name, c.year]), [k, setK] = useState("near"), [q, setQ] = useState(""), f = SORT.find((s) => s[0] === k)[2], w = q.trim().toLowerCase(), all = Object.values(A), l = all.filter((x) => (w ? (plain(x.n) + " " + x.as.join(" ") + " " + (x.clan || "")).toLowerCase().includes(w) : f(x))); // eslint-disable-line react-hooks/exhaustive-deps
  return <Modal wide title="EVERYBODY" accent={accent} onClose={() => setModal(inspect.back || null)}>
    <Unfinished game={game} />
    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a name, a clan, or who they are to you" aria-label="Search" className="w-full px-3 py-2 outline-none" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text, borderRadius: "var(--rad, 8px)", marginTop: 8 }} />
    <div role="group" aria-label="Who to show" style={{ display: "flex", flexWrap: "wrap", gap: 7, margin: "10px 0" }}>{SORT.map(([id, n, g]) => <button key={id} data-sort={id} aria-pressed={!w && k === id} onClick={() => { setQ(""); setK(id); }} style={{ background: !w && k === id ? accent + "2e" : T.panel, border: "1px solid " + (!w && k === id ? accent : T.line), color: T.text, borderRadius: 99, padding: "5px 12px", fontSize: 13 }}>{n} <span style={{ color: T.dim }}>{all.filter(g).length}</span></button>)}</div>
    <div className="pp-g"><div>{l.slice(0, 90).map((x) => <Chip key={x.n} c={c} x={x} as={x.as[0] || ""} on={() => look({ n: x.n, back: inspect.back })} />)}</div></div>{!l.length && <p style={{ color: T.dim }}>Nobody.</p>}
  </Modal>;
}
