/* Courting, on a page: who it could be, where you can meet somebody new, and, once you have chosen somebody, what stands between the two of you and what you can do (systems/courting.js) */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { money } from "../core/helpers.js";
import { firstName } from "../core/text.js";
import { costWord } from "../core/time.js";
import { TRAITS } from "../data/gifts.js";
import { askBlock, askOdds, feelNow, knowsTemper, loveOf, meetBlock, places, pool, reasons, tasteOf, tellBlock, tellOdds, timesLeft } from "../systems/courting.js";
import { seen, whyNot } from "../systems/matches.js";
import { ADJ } from "../systems/peers.js";
import { ask } from "../systems/registry.js";
import { oddsWord } from "../systems/scenes.js";
import { memoryOf } from "../world/memory.js";
import { relState } from "../life/starts.js";
import { ON } from "../ui/art.jsx";
import { faceFor } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { Sure } from "../ui/pieces.jsx";
import { TraitCard } from "./self.jsx";

const F = firstName, WHERE = { home: "From your village", away: "From another village", left: "From the village you left", town: "Lives where you are staying", rogue: "Missing-nin", org: "In your organization", hide: "Missing-nin" }, STEPS = ["Getting to know each other", "Together", "Married"], andL = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]), up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const Do = ({ id, t, s, off, on, main, accent }) => <button type="button" className="cg-do" data-do={id} disabled={!!off} onClick={on} style={{ background: main && !off ? accent : T.panel, color: off ? T.dim : main ? ON() : T.text, border: "1px solid " + (main && !off ? accent : T.line) }}><b>{t}</b><span style={{ color: off ? T.dim : main ? ON() : T.soft }}>{off || s}</span></button>;
const List = ({ n, l, col }) => <section className="cg-why" style={{ borderTop: "2px solid " + col }}><h4 style={{ color: T.text }}>{n}</h4>{l.length ? <ul>{l.slice(0, 5).map((q) => <li key={q.k + q.t} data-reason={q.k} style={{ color: T.soft }}>{q.t}</li>)}</ul> : <p style={{ color: T.dim }}>Nothing that you know of.</p>}</section>;

/* the one you have chosen */
function One({ game, x }) {
  const { c, familyDo, accent, look } = game, f = F(x.n), R = reasons(c, x), taste = tasteOf(c, x.n), no = meetBlock(c, x), left = timesLeft(c, x), tb = tellBlock(c, x), ab = askBlock(c, x), gift = c.crush && c.crush.name === x.n ? c.crush : null, facts = memoryOf(c, x.n).slice(-4).reverse(), him = x.g === "f" ? "her" : "him", job = x.p.job ? (/^(a|an|somebody|the|who) /.test(x.p.job) ? "Is " + x.p.job : up(x.p.job)) + "." : "", woo = (k) => () => { familyDo(k); game.setModal(null); };
  return <div className="cg-one" data-woo={x.n} data-step={x.step}>
    <aside style={{ border: "1px solid " + T.line, background: T.panel }}><Figure look={faceFor(c, x.p)} w={170} h={236} scene="day" label={x.n} /><h3 style={{ fontFamily: SERIF, color: T.text }}>{x.n}</h3><p style={{ color: T.soft }}>{WHERE[x.k]}{x.clan ? ", of the " + x.clan : ""}. {c.year - x.b} years old. {job}</p><button type="button" className="v13-link" data-do="woo-look" onClick={() => look({ n: x.n, back: "family" })} style={{ color: T.gold }}>Look at {f}</button></aside>
    <div className="cg-main">
      <ol className="cg-steps" aria-label="How far you have come">{STEPS.map((t, i) => <li key={t} aria-current={i === x.step ? "step" : undefined} style={{ color: i === x.step ? T.text : T.dim, borderTop: "3px solid " + (i <= x.step ? accent : T.line) }}>{i === 2 && x.step === 2 ? "Married in secret" : t}</li>)}</ol>
      <p className="cg-feel" data-feel style={{ fontFamily: SERIF, color: T.text }}>{feelNow(c, x)}</p>
      <p style={{ color: T.soft }}>{knowsTemper(c, x) ? up(x.g === "f" ? "she" : "he") + " is " + (ADJ[x.temper] || x.temper) + ". " : "You do not know yet what " + (x.g === "f" ? "she" : "he") + " is like. "}{taste.likes.length ? "Likes " + andL(taste.likes) + ". " : ""}{taste.not.length ? "Does not like " + andL(taste.not) + "." : ""}{!taste.likes.length && !taste.not.length ? "You find out what " + (x.g === "f" ? "she" : "he") + " likes when you spend time together." : ""}</p>
      <div className="cg-acts"><Do id="woo-day" main accent={accent} t={"Spend a day with " + him} s={costWord(c, "people") + ". " + (left === 1 ? "Once more" : left + " more times") + " this year."} off={no} on={woo("day")} />
        {x.step === 0 && <Do id="woo-tell" main={!tb && x.rel >= 60} accent={accent} t={"Tell " + him + " how you feel"} s={"It costs no action. " + up(oddsWord(tellOdds(c, x))) + "."} off={tb} on={woo("tell")} />}
        {x.step === 1 && <Do id="woo-ask" main={!ab} accent={accent} t={"Ask " + him + " to marry you"} s={"It costs no action. " + up(oddsWord(askOdds(c, x))) + "."} off={ab} on={woo("propose")} />}
        {x.step < 2 && <Sure ask={<b>{x.step ? "Really end it?" : "Really let go?"}</b>} className="cg-do" data-do="woo-end" onSure={() => familyDo("letgo")} style={{ background: T.panel, color: T.text, border: "1px solid " + T.line }}><b>{x.step ? "End it" : "Let go"}</b><span style={{ color: T.soft }}>{x.step ? "You are not together anymore then." : "You can choose somebody else."}</span></Sure>}</div>
      <div className="cg-two"><List n="What Speaks for You" l={R.good} col={T.good} /><List n="What Stands between You" l={R.bad} col={T.blood} /></div>
      {gift && seen(gift).length > 0 && <section><h4 style={{ color: T.text }}>What {f} Would Give Your Children</h4><div className="self-traits">{seen(gift).map((id) => TRAITS[id] && <TraitCard key={id} id={id} />)}</div></section>}
      {facts.length > 0 && <section><h4 style={{ color: T.text }}>What {f} Remembers</h4><ul className="cg-mem">{facts.map((m, i) => <li key={i} style={{ color: T.soft }}><b style={{ color: T.dim }}>{m.y}</b> “{m.t}.”</li>)}</ul></section>}
    </div></div>;
}

/* everybody it could be, and where you find somebody else */
function Many({ game }) {
  const { c, familyDo, accent } = game, [all, more] = useState(false), [kind, setKind] = useState(""), l = pool(c), kinds = [...new Set(l.map((x) => x.k))], show = l.filter((x) => !kind || x.k === kind), ps = places(c), sug = !c.rogue ? ((c.suitors && c.suitors.y === c.year ? c.suitors.list : null) || null) : null, who = [["", "Everybody"], ["f", "Women"], ["m", "Men"]], go = (k) => () => { familyDo("place", k); game.setModal(null); };
  return <div className="cg-many" data-pool={l.length}>
    <p style={{ color: T.soft, fontFamily: SERIF, fontSize: 16 }}>Choose who you want to get to know as more than a friend. It takes about a year until two people who suit each other are together, and longer if something stands between them.</p>
    <div className="ar-tabs" role="group" aria-label="Who you would like to meet">{who.map(([g, n]) => <button key={n} type="button" data-who={g || "all"} aria-pressed={(c.wooG || "") === g} onClick={() => familyDo("who", g)} style={{ color: (c.wooG || "") === g ? T.text : T.soft, background: (c.wooG || "") === g ? accent + "2e" : "transparent", border: "1px solid " + ((c.wooG || "") === g ? accent : T.line) }}>{n}</button>)}{kinds.length > 1 && [["", "From anywhere"]].concat(kinds.map((k) => [k, WHERE[k]])).map(([k, n]) => <button key={"k" + k} type="button" data-kind={k || "any"} aria-pressed={kind === k} onClick={() => setKind(k)} style={{ color: kind === k ? T.text : T.soft, background: kind === k ? T.gold + "24" : "transparent", border: "1px solid " + (kind === k ? T.gold : T.line) }}>{n}</button>)}</div>
    <h4 style={{ color: T.text }}>People You Know</h4>
    {show.length ? <div className="cg-grid">{show.slice(0, all ? 40 : 8).map((x) => { const R = reasons(c, x), r = relState(typeof x.p.rel === "number" ? x.p.rel : x.p.bond || 0).d.replace("their", x.g === "f" ? "her" : "his"); return <article key={x.n} data-pick={x.n} data-k={x.k} style={{ background: T.panel, border: "1px solid " + T.line }}><Figure look={faceFor(c, x.p)} w={74} h={92} crop="bust" still label={x.n} /><div><b style={{ fontFamily: SERIF, color: T.text }}>{x.n}</b><small style={{ color: T.dim }}>{(ask("whoIs", c, x.n) || WHERE[x.k]).replace(/[.]$/, "")}, {c.year - x.b}</small><span style={{ color: T.soft }}>{up(r)}.</span>{R.good[0] && <span style={{ color: T.good }}>{R.good[0].t}</span>}{R.bad[0] && <span style={{ color: T.blood }}>{R.bad[0].t}</span>}</div><button type="button" className="ar-b" data-do="woo" onClick={() => familyDo("woo", x.n)} style={{ background: accent, color: ON(), border: "1px solid " + accent }}>Get to know {x.g === "f" ? "her" : "him"}</button></article>; })}</div> : <p style={{ color: T.dim }}>Nobody you know is free and about your age. You can meet somebody new below.</p>}
    {show.length > 8 && !all && <button type="button" className="v13-link" data-do="woo-all" onClick={() => more(true)} style={{ color: T.gold }}>Show all {show.length}</button>}
    <h4 style={{ color: T.text }}>Meet Somebody New</h4>
    <div className="cg-places">{ps.map((p) => <Do key={p.k} id={"place-" + p.k} t={p.n} s={p.s + " " + costWord(c, "people") + "."} off={p.no} on={go(p.k)} />)}</div>
    {!c.rogue && <><h4 style={{ color: T.text }}>The Matchmaker</h4>{!sug ? <div className="cg-places"><Do id="woo-ask-around" t="Ask the matchmaker" s="She knows three people who would be glad to meet you. It costs nothing to ask." on={() => familyDo("ask")} /></div> : <div className="fm-three">{sug.map((s, i) => (s.known ? null : <div key={s.name} data-suitor={s.kind} className="fm-card" style={{ background: T.panel, border: "1px solid " + T.line }}><Figure look={faceFor(c, s)} w={84} h={120} /><b style={{ fontFamily: SERIF, fontSize: 18 }}>{s.name}</b><span style={{ color: s.clan === "Civilian-born" ? T.soft : T.gold }}>{s.clan === "Civilian-born" ? "No clan" : "Of the " + s.clan}</span><p style={{ color: T.soft }}>{s.d}</p>{seen(s).map((id) => TRAITS[id] && <TraitCard key={id} id={id} />)}<button type="button" className="ar-b" data-act={"court" + i} disabled={!!whyNot(c, s) || c.actions < 1} onClick={() => familyDo("court", i)} style={{ background: whyNot(c, s) ? T.panel2 : accent, color: whyNot(c, s) ? T.dim : ON(), border: "1px solid " + T.line }}>{whyNot(c, s) || (s.kind === "clan" ? "Agree with the family" + (s.cost ? ". " + money(s.cost) : "") : "Have tea with " + (s.gender === "f" ? "her" : "him"))}</button></div>))}</div>}</>}
  </div>;
}
export function Courting({ game }) { const x = loveOf(game.c); return x ? <One game={game} x={x} /> : <Many game={game} />; }
