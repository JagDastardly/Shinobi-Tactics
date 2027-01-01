/* Two pages about the tailed beasts.
     nineModal(game)     "nine": where each of the nine is, who carries it and who has carried it, and everything you can do about it: look for one that is free, go to it, fight somebody who carries one (systems/beastHunt.js)
     beastModal(game)    "beast": the one inside you: how well you get along (data/beastBond.js), what you look like in each cloak and what it costs, who carries it after you (systems/jinchuriki.js), and who did before
     BeastPart           the same in short, for the page of hidden arts */
import React, { useState } from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { grade } from "../core/grades.js";
import { power } from "../core/helpers.js";
import { likeOf } from "../core/where.js";
import { formAs } from "../combat/cloak.js";
import { BEASTS, tailed } from "../data/villages.js";
import { BEAST_ACTS, BEAST_BOND } from "../data/beastBond.js";
import { MOST, NEED, WAYS, hostRule, huntOf, lookFor, goTo, sendSealers, tellThem, wayOdds } from "../systems/beastHunt.js";
import { beastStageName, stepOf } from "../systems/bond.js";
import { ends, wishOf, wishes } from "../systems/jinchuriki.js";
import { holdWord } from "../systems/sealing.js";
import { oddsWord } from "../systems/scenes.js";
import { AH } from "../world/calendar.js";
import { TEMPER, angerWord, beastWhere, hostAge, lineOf } from "../world/hosts.js";
import { beastKnown, vName2 } from "../world/incidents.js";
import { cap } from "../world/kagelines.js";
import { akWaits } from "../actions/powers.js";
import { Modal, Row } from "../ui/pieces.jsx";
import { lookOfLife } from "../ui/figures.js";
import { BeastHead } from "../ui/beastHead.jsx";
import { ShotStill } from "../ui/film.jsx";

const ONE = (b) => tailed(b.tails), named = (c, b) => (beastKnown(c, b) ? b.name : null), pct = (n) => Math.round(n) + "%";
const Head = ({ t, x }) => <h3 className="nb-h" style={{ color: T.text, fontFamily: SERIF }}>{t}{x && <span style={{ color: T.soft }}>{x}</span>}</h3>;
const MOOD = { Calm: "good", Wary: "soft", Restless: "gold", Angry: "blood", Raging: "blood" };
/* in a few words, and in which color */
const SHORT = (c, b) => { const w = beastWhere(c, b); return w.k === "free" ? [w.r ? "Free, " + angerWord(w.r.anger).toLowerCase() : "Free", T[w.r ? MOOD[angerWord(w.r.anger)] : "soft"]] : { yours: ["Inside you", T.gold], bound: ["You hold it", T.gold], jar: ["In your kettle", T.gold], near: ["Inside " + w.host, T.gold], host: ["Inside " + w.host, T.soft], statue: ["With the Akatsuki", T.dim], gone: ["Gone for now", T.dim], wait: ["Waits for you", T.gold], unknown: ["Nobody knows", T.dim] }[w.k]; };

/* whoever has carried it, the last one first */
function Line({ c, b }) {
  const l = lineOf(c, b.id).slice().reverse(); if (!l.length) return null;
  return <><Head t="Former Hosts" /><ol className="nb-line">{l.map((q, i) => <li key={q.n + i} style={{ borderColor: T.line }}><b style={{ color: T.text }}>{q.n}</b><span style={{ color: T.soft }}>{q.v ? vName2(q.v) : "No village"}</span><span style={{ color: T.dim }}>{(q.from ? AH(q.from) + " to " : "until ") + AH(q.to)}{q.how ? ", " + q.how : ""}</span></li>)}</ol></>;
}

/* ---- one that is free ---- */
const STEPS = ["a trail", "where it is", "its habits"];
function Search({ game, b, w }) {
  const { c, commit, setModal } = game, h = huntOf(c, b.id), n = h ? h.n : 0, leads = c.rank >= 6 && !c.retired && !c.rogue && !!c.vil, r = w.r || {}; if (c.age < 15) return <p className="nb-p" style={{ color: T.soft }}>You are too young to go after a tailed beast.</p>;
  const ways = Object.entries(WAYS).filter(([k, W]) => k !== "name" || W.can(c, b.id));
  return <>
    <Head t="Look for It" x={n ? "You know " + STEPS[n - 1] : null} />
    <div className="nb-steps" aria-label={"You know " + n + " of 3 things"}>{STEPS.map((t, i) => <span key={t} style={{ color: i < n ? T.text : T.dim }}><i style={{ background: i < n ? T.gold : "transparent", borderColor: i < n ? T.gold : T.line }} />{cap(t)}</span>)}</div>
    {h && h.say.length > 0 && <div className="nb-say" style={{ borderColor: T.gold }}>{h.say.slice(-3).map((t, i) => <p key={i} style={{ color: T.text, fontFamily: SERIF }}>{t}</p>)}</div>}
    {n >= NEED && <div className="nb-go"><button type="button" data-do="beast-go" onClick={() => { commit((c2, L) => { goTo(c2, L); }); setModal(null); }} style={{ background: T.blood, color: "#fff8ea", border: "1px solid " + T.blood }}>Go to it</button>{!c.rogue && !r.sent && <button type="button" data-do="beast-tell" onClick={() => commit((c2, L) => { tellThem(c2, L, b.id); })} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }}>Tell the village where it is</button>}</div>}
    {n < MOST && <div className="nb-ways">{ways.map(([k, W]) => { const can = W.can(c, b.id), did = h && h.did[k]; return <Row key={k} time="duty" label={W.n} sub={did ? "You have tried it this year." : can ? W.d(c, b.id) + " " + cap(oddsWord(wayOdds(c, b.id, k))) + "." : W.why + "."} right={did ? "Done" : can ? "Try it" : "Not you"} disabled={!can || !!did} onClick={() => commit((c2, L) => { lookFor(c2, L, b.id, k); })} tone={T.gold} />; })}</div>}
    {leads && <Row time="duty" label="Send your sealers after it" sub={r.sent ? "They are on their way. You will hear from them next year." : "Twelve people. Two times out of three they bring it home and seal it into somebody of the village. If they fail, it is angrier than before."} right={r.sent ? "Sent" : "Send them"} disabled={!!r.sent} onClick={() => commit((c2, L) => { sendSealers(c2, L, b.id); })} />}
  </>;
}
function Detail({ game, b }) {
  const { c, setModal, fightHost, akHunt } = game, w = beastWhere(c, b), rule = w.k === "host" ? hostRule(c, b) : null, age = w.k === "host" || w.k === "near" ? hostAge(c, b.id) : null, me = power(c), r = w.r, waits = c.akatsuki ? akWaits(c, b) : null;
  const facts = [["Where it is", w.k === "host" ? "Inside " + w.host + (age !== null ? ", " + age + (age === 1 ? " year old" : " years old") : "") + ", in " + (w.vid ? vName2(w.vid) : "no village") : w.t], r ? ["Its mood", angerWord(r.anger) + (r.peace && c.year < r.peace ? ". It has promised to leave people alone" : "")] : null, r && r.hits ? ["Destroyed since it is free", r.hits === 1 ? "One town" : r.hits + " towns"] : null, r && r.from ? ["Who carried it last", r.from] : null, ["Its strength", "Grade S. You are grade " + grade(me)]].filter(Boolean);
  return <section className="nb-d" data-nine={b.id}>
    <div className="nb-pic" style={{ borderColor: T.line }}><ShotStill sig={"nine" + b.id} w={920} h={360} label={"The " + ONE(b)} make={() => ({ cut: "beast", page: 1, step: "free", id: b.id, home: 0, alone: 1, like: b.v, who: [] })} /><div><h2 style={{ fontFamily: SERIF }}>{named(c, b) || "The " + ONE(b)}</h2>{named(c, b) && <span>The {ONE(b)}</span>}</div></div>
    <p className="nb-p" style={{ color: T.text, fontFamily: SERIF }}>{cap(b.t)}. {TEMPER[b.id].is}</p>
    <dl className="nb-facts">{facts.map(([k, t]) => <div key={k} style={{ borderColor: T.line }}><dt style={{ color: T.soft }}>{k}</dt><dd style={{ color: T.text }}>{t}</dd></div>)}</dl>
    {w.k === "free" && (c.akatsuki ? <Row label="Hunt it for the Akatsuki" sub="You fight it together with your partner. If you win, it goes into the statue." right="Hunt" onClick={() => akHunt(b.id)} tone={T.blood} time="duty" /> : null)}
    {w.k === "free" && <Search game={game} b={b} w={w} />}
    {w.k === "host" && <><Head t={w.host} /><p className="nb-p" style={{ color: T.soft }}>As long as somebody carries it, nobody can get at the beast itself. Whoever wants it has to fight {w.host}. A beast is taken out of a person at the price of their life.</p>
      {c.akatsuki ? <Row label={"Hunt " + w.host + " for the Akatsuki"} sub={waits || "If you win, the beast goes into the statue, and " + w.host + " dies."} right={waits ? "Not yet" : "Hunt"} disabled={!!waits} onClick={() => akHunt(b.id)} tone={T.blood} time="duty" /> : <Row label={"Fight " + w.host} sub={rule.why + (rule.ok ? " What happens afterward is your decision." : "")} right={rule.ok ? "Fight" : "Not you"} disabled={!rule.ok} onClick={() => fightHost(b.id)} tone={T.blood} time="duty" />}</>}
    {w.k === "yours" && <Row label="Your Tailed Beast" sub="How well you get along, what you can do together, and who carries it after you." right="Open" onClick={() => setModal("beast")} tone={T.epic} />}
    {["near", "jar", "bound"].includes(w.k) && <Row label="Seals" sub={w.k === "near" ? "You have sealed it into " + w.host + ". You can look after the seal." : w.k === "jar" ? "The kettle does not hold it forever." : "It has to be sealed before it breaks free."} right="Open" onClick={() => setModal("special")} tone={T.epic} />}
    {w.k === "wait" && <p className="nb-p" style={{ color: T.soft }}>Whoever carried it is dead, and the sealers hold it until you have said who comes next.</p>}
    {w.k === "statue" && <p className="nb-p" style={{ color: T.soft }}>The Akatsuki has pulled it out of the one who carried it. As long as they hold it, nobody can reach it. If the Akatsuki falls, it will be free.</p>}
    {w.k === "gone" && <p className="nb-p" style={{ color: T.soft }}>It went with the one who carried it. A tailed beast cannot be killed for good. In a few years it takes shape again somewhere, and then it is free.</p>}
    <Line c={c} b={b} />
  </section>;
}
export function nineModal(game) { return game.modal === "nine" || game.modal === "hunt" ? <Nine game={game} /> : null; }
function Nine({ game }) {
  const { c, accent, setModal } = game, first = (c.hunt9 && c.hunt9.id) || (c.beast && c.beast.id) || ((c.world || {}).loose || [])[0] || 1, [on, setOn] = useState(first), b = BEASTS.find((x) => x.id === on) || BEASTS[0];
  return <Modal huge title="THE TAILED BEASTS" accent={accent} onClose={() => setModal(null)}><style>{CSS}</style>
    {c.year < 900 ? <p className="nb-p" style={{ color: T.soft }}>All nine still live in freedom, and nobody knows how to seal one of them into a person. The Kage divide them among the villages in 900 AH.</p> : <div className="nb">
      <div className="nb-l" role="tablist" aria-label="The nine tailed beasts">{BEASTS.map((x) => { const [t, col] = SHORT(c, x), k = beastWhere(c, x).k, sel = x.id === b.id; return <button key={x.id} type="button" role="tab" aria-selected={sel} data-beast={x.id} className="nb-t" onClick={() => setOn(x.id)} style={{ background: sel ? T.panel2 : T.panel, border: "1px solid " + (sel ? T.gold : T.line), color: T.text }}><BeastHead id={x.id} h={104} asleep={["statue", "gone", "unknown"].includes(k)} /><b style={{ fontFamily: SERIF }}>{ONE(x)}</b><span style={{ color: readable(col) }}>{t}</span></button>; })}</div>
      <Detail key={b.id} game={game} b={b} /></div>}
  </Modal>;
}
/* gold and red are hard to read on paper in small letters */
const readable = (col) => col;

/* ---- your own ---- */
const LOOKS = [["beast", "The beast"], ["v1", "Version One"], ["v2", "Version Two"], ["tbm", "Tailed Beast Mode"]], FROM = { v1: 0, v2: 1, tbm: 3 };
const price = (f) => ["Hits " + f.atk + " times as hard.", f.hpTick ? f.hpTick + " health a turn." : "No health.", (f.enter || 0) + " chakra to open it, and " + (f.upkeep || 0) + " a turn.", "Lasts " + f.turns + " turns. After that you are weak for " + (f.exhaust.turnsWeak === 1 ? "one turn." : f.exhaust.turnsWeak + " turns.")].join(" ");
export function beastModal(game) { return game.modal === "beast" && game.c.beast ? <Mine game={game} /> : null; }
function Mine({ game }) {
  const { c, commit, setModal, beastAct } = game, B = c.beast, b = BEASTS.find((x) => x.id === B.id) || BEASTS[8], at = stepOf(c), [k, setK] = useState("beast"), open = k === "beast" || at >= FROM[k], n = B.named ? b.name : "The " + ONE(b), w = wishOf(c), E = ends(c), next = BEAST_BOND[at + 1];
  const odds = (o) => [["sealed into somebody else", o.sealed], ["free", o.free], ["taken by the enemy", o.taken], ["gone for some years", o.gone]].filter((x) => x[1] >= 1).map(([t, v]) => t + " " + pct(v)).join(", ");
  return <Modal huge title="YOUR TAILED BEAST" accent={T.epic} onClose={() => setModal(null)}><style>{CSS}</style><div className="nb nb-mine" data-mine={b.id}>
    <div>
      <div className="nb-pic" style={{ borderColor: T.line }}><ShotStill sig={["mine", b.id, k, c.year, open].join()} w={920} h={430} label={k === "beast" ? n : "You in " + (LOOKS.find((x) => x[0] === k) || [])[1]} make={() => (k === "beast" || !open ? { cut: "beast", page: 1, step: "free", id: b.id, home: 0, alone: 1, like: b.v, who: [] } : { cut: "cloak", page: 1, form: k, id: b.id, n: k === "v1" ? (b.id === 7 ? 1 : Math.min(3, b.id)) : b.id, like: likeOf(c, c.village), who: [{ L: lookOfLife(c, true) }] })} /><div><h2 style={{ fontFamily: SERIF }}>{k === "beast" ? n : (LOOKS.find((x) => x[0] === k) || [])[1]}</h2>{k === "beast" && B.named && <span>The {ONE(b)}</span>}</div></div>
      <div className="nb-looks" role="group" aria-label="What to look at">{LOOKS.map(([id, t]) => { const ok = id === "beast" || at >= FROM[id]; return <button key={id} type="button" aria-pressed={k === id} disabled={!ok} data-look9={id} onClick={() => setK(id)} style={{ background: k === id ? T.epic + "26" : T.panel, border: "1px solid " + (k === id ? T.epic : T.line), color: ok ? T.text : T.dim }}>{t}{!ok && <i style={{ color: T.dim }}>From “{BEAST_BOND[FROM[id]].n}” on</i>}</button>; })}</div>
      <p className="nb-p" style={{ color: T.soft }}>{k === "beast" ? cap(b.t) + ". " + TEMPER[b.id].is : formAs(k, at).d + " " + price(formAs(k, at))}</p>
      <Line c={c} b={b} />
    </div>
    <div>
      <Head t={"The Two of You: " + beastStageName(c)} x={next ? next.at - (B.rel || 0) + " more until “" + next.n + "”" : null} />
      <div className="nb-bar" role="img" aria-label={"Bond " + (B.rel || 0) + " of 100"} style={{ background: T.line }}><i style={{ width: (B.rel || 0) + "%", background: T.epic }} />{BEAST_BOND.slice(1).map((s) => <u key={s.n} style={{ left: s.at + "%", background: THEME.light ? "#fff" : "#0d0b12" }} />)}</div>
      <ol className="nb-bond">{BEAST_BOND.map((s, i) => <li key={s.n} aria-current={i === at ? "step" : undefined} style={{ background: i === at ? T.epic + "1c" : "transparent", borderColor: i === at ? T.epic : T.line, color: i <= at ? T.text : T.dim }}><b>{s.n}</b><span style={{ color: i <= at ? T.soft : T.dim }}>{i === at ? s.d + " " : ""}{s.gives}.</span></li>)}</ol>
      {(B.rel || 0) <= 15 && <p className="nb-p" style={{ color: T.bad }}>Your bond is so weak that the beast can take over your body, and people near you die when it does.</p>}
      <Head t="Time With It" />{c.age < 8 && <p className="nb-p" style={{ color: T.soft }}>You are too small for this. You only know that there is something, and that the grown people stop talking about it when you come in.</p>}<div className="nb-acts">{BEAST_ACTS.filter((a) => !(a.once && B.named)).map((a) => { const young = c.age < 8, no = young || (a.needs || 0) > at; return <Row key={a.id} label={a.n} sub={young ? "From the age of eight." : no ? "From “" + BEAST_BOND[a.needs].n + "” on." : a.d} right={no ? "Not yet" : a.rel[0] < 0 ? "Less trust" : a.rel[1] >= 18 ? "Much more trust" : "More trust"} onClick={() => beastAct(a.id)} time="own" disabled={no} tone={a.rel[0] < 0 ? T.blood : T.epic} />; })}</div>
      <Head t="The Seal" x={holdWord(B.hold === undefined ? 60 : B.hold)} /><Row label="Look after the seal" sub="Mend it, or loosen it a little. If it breaks, the beast comes out for some minutes, and somebody is hurt." right="Open" onClick={() => setModal("special")} />
      <Head t="The Next Host" /><p className="nb-p" style={{ color: T.soft }}>If you die at home, the sealers have a few hours to put it into somebody else. On a mission nobody is there who could do that, and it mostly breaks free. Nobody can kill it.</p>
      <div className="nb-wish" role="radiogroup" aria-label="Who carries it after you">{wishes(c).map((x) => { const sel = w.k === x.k && (x.k !== "p" || w.n === x.n); return <button key={x.k + (x.n || "")} type="button" role="radio" aria-checked={sel} data-wish={x.k} onClick={() => commit((c2) => { c2.wish9 = { k: x.k, ...(x.n ? { n: x.n } : {}) }; })} style={{ background: sel ? T.gold + "22" : T.panel, border: "1px solid " + (sel ? T.gold : T.line), color: T.text }}><b>{x.t}</b><span style={{ color: T.soft }}>{x.s}</span></button>; })}</div>
      <p className="nb-p" style={{ color: T.dim }}>{w.k === "free" ? "It goes free, wherever you die." : "At home: " + odds(E.home) + ". Away from home: " + odds(E.away) + "."}</p>
    </div></div></Modal>;
}
/* on the page of hidden arts */
export function BeastPart({ game }) {
  const { c, setModal } = game, b = BEASTS.find((x) => x.id === c.beast.id) || BEASTS[8]; return <><style>{CSS}</style><button type="button" className="nb-part" data-open="beast" onClick={() => setModal("beast")} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}><BeastHead id={b.id} h={132} /><div><b style={{ fontFamily: SERIF }}>{c.beast.named ? b.name : "The " + ONE(b)}</b><span style={{ color: T.soft }}>{beastStageName(c)}. {BEAST_BOND[stepOf(c)].d}</span><em style={{ color: T.epic }}>Talk to it, see what you can do together, and decide who carries it after you</em></div></button></>;
}
const CSS = `.nb { display: grid; grid-template-columns: minmax(330px, 30%) minmax(0, 1fr); gap: 22px; align-items: start; } .nb-l { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; position: sticky; top: 0; } .nb-t { display: grid; align-content: start; text-align: left; padding: 0 0 9px; border-radius: 5px; overflow: hidden; cursor: pointer; } .nb-t b { padding: 7px 9px 0; font-size: 15.5px; line-height: 1.15; } .nb-t span { padding: 2px 9px 0; font-size: 13px; line-height: 1.3; } .nb-t:hover { filter: brightness(1.06); } .nb-t:focus-visible, .nb-looks button:focus-visible, .nb-wish button:focus-visible, .nb-go button:focus-visible, .nb-part:focus-visible { outline: 2px solid #d9a441; outline-offset: 2px; }
.nb-pic { position: relative; border: 1px solid; border-radius: 5px; overflow: hidden; } .nb-pic > div { position: absolute; left: 0; right: 0; bottom: 0; padding: 46px 18px 12px; background: linear-gradient(0deg, rgba(7,5,10,.86), transparent); color: #fdf6e6; } .nb-pic h2 { margin: 0; font-size: clamp(24px, 1.7vw, 36px); line-height: 1.05; } .nb-pic span { font-size: 15px; }
.nb-p { margin: 10px 0; font-size: 15.5px; line-height: 1.5; max-width: 72em; } .nb-h { margin: 20px 0 8px; font-size: 20px; font-weight: 700; display: flex; justify-content: space-between; align-items: baseline; gap: 14px; flex-wrap: wrap; } .nb-h span { font-size: 14px; font-weight: 400; }
.nb-facts { margin: 12px 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0 22px; } .nb-facts div { border-top: 1px solid; padding: 7px 0 8px; } .nb-facts dt { font-size: 13.5px; } .nb-facts dd { margin: 0; font-size: 15.5px; line-height: 1.35; }
.nb-steps { display: flex; gap: 20px; flex-wrap: wrap; font-size: 14.5px; } .nb-steps span { display: inline-flex; align-items: center; gap: 7px; } .nb-steps i { width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid; } .nb-say { border-left: 3px solid; padding: 2px 0 2px 13px; margin: 12px 0; } .nb-say p { margin: 5px 0; font-size: 15.5px; line-height: 1.45; } .nb-go { display: flex; gap: 10px; flex-wrap: wrap; margin: 12px 0; } .nb-go button { min-height: 46px; padding: 0 22px; border-radius: 5px; font-size: 16px; font-weight: 700; cursor: pointer; }
.nb-ways, .nb-acts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); gap: 0 10px; align-items: start; }
.nb-line { list-style: none; margin: 0; padding: 0; } .nb-line li { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .8fr) minmax(0, 1.5fr); gap: 12px; padding: 7px 0; border-top: 1px solid; font-size: 14.5px; line-height: 1.35; }
.nb-mine { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .nb-mine > div:first-child { position: sticky; top: 0; } .nb-mine > div > .nb-h:first-child { margin-top: 0; } .nb-looks { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 10px 0; } .nb-looks button { min-height: 50px; padding: 6px 8px; border-radius: 5px; font-size: 14.5px; font-weight: 700; line-height: 1.2; cursor: pointer; } .nb-looks button:disabled { cursor: default; } .nb-looks i { display: block; font-style: normal; font-weight: 400; font-size: 12.5px; margin-top: 2px; }
.nb-bar { position: relative; height: 10px; border-radius: 5px; overflow: hidden; } .nb-bar i { display: block; height: 100%; } .nb-bar u { position: absolute; top: 0; bottom: 0; width: 2px; } .nb-bond { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 5px; } .nb-bond li { display: grid; grid-template-columns: 108px minmax(0, 1fr); gap: 12px; padding: 8px 12px; border: 1px solid; border-radius: 5px; font-size: 14.5px; line-height: 1.4; }
.nb-wish { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 8px; } .nb-wish button { text-align: left; padding: 10px 12px; border-radius: 5px; cursor: pointer; } .nb-wish b { display: block; font-size: 15px; } .nb-wish span { display: block; font-size: 13.5px; line-height: 1.35; margin-top: 2px; }
.nb-part { display: grid; grid-template-columns: minmax(150px, 240px) minmax(0, 1fr); gap: 0 16px; align-items: center; width: 100%; text-align: left; padding: 0 16px 0 0; border-radius: 5px; overflow: hidden; margin-bottom: 10px; cursor: pointer; } .nb-part b { display: block; font-size: 20px; } .nb-part span, .nb-part em { display: block; font-size: 14.5px; line-height: 1.45; font-style: normal; margin-top: 3px; } .nb-part:hover { filter: brightness(1.05); }
@media (max-width: 1080px) { .nb, .nb-mine { grid-template-columns: minmax(0, 1fr); } .nb-l, .nb-mine > div:first-child { position: static; } }`;
