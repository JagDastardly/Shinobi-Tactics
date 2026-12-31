/* The court of a village: the page of a judge, and a hearing. The rules and the words are in law/tribunal.js, and what comes of a sentence is in actions/law.js.
   A hearing goes from the top to the bottom: who it is about, what is known, what you can ask, and then the sentence, which is put together out of one main part and what is added to it */
import React, { useState } from "react";
import { SERIF, T, inkOf, onGold, readable } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { rankLabel } from "../data/shinobi.js";
import { grade } from "../core/grades.js";
import { firstName } from "../core/text.js";
import { cl } from "../core/helpers.js";
import { homeName } from "../world/incidents.js";
import { BENCH_SEATS, RIDERS, SENTENCES, benchSeat, chargeOf, executionOf, riderSev, roleOf, tooYoung } from "../law/tribunal.js";
import { IRON } from "../law/scales.js";
import { glass } from "../ui/art.jsx";
import { Lbl, Modal, Row, Sure } from "../ui/pieces.jsx";
import { SceneView } from "../ui/sceneView.jsx";
import { Mug, mugOf } from "./person.jsx";
import { costText, mayTake } from "../systems/offices.js";
const NEW = { seat: null, docket: [], prison: [], fair: 50, heard: 0 };
const kageOf = (c) => (VILLAGES.find((v) => v.id === c.village) || { kage: "Kage" }).kage;
const Tag = ({ children, col }) => <span className="jc-tag" style={{ color: readable(col || T.soft), borderColor: (col || T.line) + (col ? "88" : "") }}>{children}</span>;
const Say = ({ children, col, t }) => <div className="jc-say" style={{ background: T.panel2, borderColor: T.line, borderLeftColor: col || T.gold }}>{t && <b style={{ color: readable(col || T.text) }}>{t}</b>}<span style={{ color: T.soft }}>{children}</span></div>;

/* what you can do in a hearing: name, what it is, and under which heading its answer is kept */
const STEPS = [
  { id: "pros", n: "Hear the prosecution", f: "PROSECUTION", d: "What the village says has happened, and what it can prove." },
  { id: "def", n: "Hear the defense", f: "DEFENSE", d: "What speaks for the accused." },
  { id: "ask", n: "Question the accused", f: "THE DEFENDANT", d: "You ask them directly, and watch how they answer." },
  { id: "wit", n: "Call a witness", f: "WITNESS", d: "Somebody who was there, or says so." },
  { id: "file", n: "Read the service record", f: "THE SERVICE RECORD", d: "What the village has written down about this person so far." },
  { id: "anbu", n: "Have ANBU check it", f: "ANBU VERIFICATION", d: "They find out what really happened. It costs you 4 points of standing." },
  { id: "ti", n: "Have their memory searched", f: "TORTURE AND INTERROGATION", d: "The Yamanaka find out the truth, and who else was involved. If the accused has done nothing, they will suffer from it for life." },
];
/* the sentences, by what they are. The words in the buttons are short, because the heading says the rest */
const KINDS = [
  ["Set Free", [["dismiss", "Dismiss the case"], ["acquit", "Acquit"]]],
  ["Mild", [["suspend", "Suspended sentence"], ["fine", "Fine"], ["probation", "Probation"], ["reserve", "Reserve list"], ["strip", "Loss of rank"]]],
  ["Hard Labor", [["labor1", "1 year"], ["labor", "2 years"], ["labor5", "5 years"], ["labor10", "10 years"], ["penance", "Penal unit"]]],
  ["Prison", [["house", "House arrest"], ["p5", "5 years"], ["p10", "10 years"], ["p15", "15 years"], ["seal", "15 years, chakra sealed"], ["p25", "25 years"], ["life", "For life"], ["blood", "Blood Prison"], ["vault", "Iron Vault"]]],
  ["Another Way", [["exile", "Exile"], ["clanhand", "Their clan decides"], ["memory", "Seal the memory"], ["combat", "Trial by combat"], ["anbuhand", "Hand over to ANBU"], ["death", "Execution"]]],
];
const ADD = { rlabor: "Hard labor", rstrip: "Loss of rank", rseal: "Seal their chakra", rfine: "Take what they own", rbar: "Never in command again", rclan: "Out of their clan", rbook: "Bingo Book", rexile: "Exile afterward", rfamily: "No money for the family" };
const TOP = 12;

/* the hall, with the people who are in it. The scales lean to the side of the accused when much speaks against them */
function Hall({ c, cs }) {
  const face = mugOf(c, cs.name, { age: cs.age, vid: c.village }), who = [{ id: "me", x: 292, tall: 258 }].concat(cs.fled ? [] : [{ id: "guard1", x: 640, tall: 236, left: true }, { id: "accused", x: 742, tall: 250, left: true, look: face, k: cs.name }, { id: "guard2", x: 848, tall: 244, left: true }]);
  return <SceneView c={c} host={c.village} seed={"court " + cs.no} who={who} scene={{ feel: { me: "thinking", accused: cs.evidence > 66 ? "ashamed" : "worried", guard1: "guarded", guard2: "guarded" }, stage: "hall", time: cs.extreme ? "night" : "day", place: "village", who: [], back: "balance 500 262 84 " + Math.round((cs.evidence - 50) * 1.8), front: "dais 292 412 150" + (cs.extreme ? ",candle 180 300 34,candle 404 300 34" : "") }}
    label={"The court of " + homeName(c) + ". You are sitting at the high table" + (cs.fled ? ", and nobody is standing in front of you." : ", and " + cs.name + " is standing in front of you between two guards.")} />;
}

function Step({ c, st, f, no, go }) {
  if (f) return <div className="jc-step" style={{ background: T.panel2, borderColor: T.line }}><b style={{ color: T.text }}>{st.n}{f.w ? <i style={{ color: readable(f.w > 0 ? T.blood : T.good) }}>{f.w > 0 ? "Speaks against them, +" + f.w : "Speaks for them, \u2212" + -f.w}</i> : null}</b><span style={{ color: T.soft }}>{f.txt}</span></div>;
  const P = { className: "jc-step", "data-hear": st.id, disabled: !!no, style: { background: no ? T.panel2 : T.panel, borderColor: no ? T.line : T.gold + "77", color: T.text } }, body = <><b>{st.n}</b><span style={{ color: T.soft }}>{no || st.d}</span></>;
  return st.id === "ti" && !no ? <Sure {...P} onSure={go} ask="Press again if you want that. It cannot be undone.">{body}</Sure> : <button type="button" {...P} onClick={go}>{body}</button>;
}

/* one main part, and what is added to it */
function Sentence({ c, cs, ch, seat, riders, act }) {
  const [id, pick] = useState(null), at = BENCH_SEATS.indexOf(seat), sn = SENTENCES.find((x) => x.id === id) || null;
  const no = (x) => (tooYoung(cs, x) ? "Nobody under sixteen can be sentenced to that." : (x.sev >= 8 || x.vanish) && at < 2 ? "Only the high bench can decide that." : x.sev >= 6 && at < 1 ? "Only the tribunal and the high bench can decide that." : null);
  const fits = sn ? RIDERS.filter((r) => r.ok(sn, cs)) : [], on = fits.filter((r) => riders.includes(r.id)), sev = sn ? cl(sn.sev + riderSev(on.map((r) => r.id)), 0, TOP) : 0;
  const usual = cl(ch.sev - (cs.surrendered ? 2 : 0), 0, TOP), lo = Math.max(1, usual - 1), hi = Math.min(TOP, usual + 1), stop = sn && no(sn), ex = sn && sn.death && !stop ? executionOf(cs.rank) : null;
  return <><Lbl c={T.blood} s="Choose one. You can add something to it below.">The Sentence</Lbl>
    {KINDS.map(([t, l]) => <div key={t} className="jc-kind"><b style={{ color: T.soft }}>{t}</b><div className="jc-chips" role="radiogroup" aria-label={t}>{l.map(([k, n]) => { const x = SENTENCES.find((q) => q.id === k), out = no(x), mine = id === k; return <button key={k} type="button" role="radio" aria-checked={mine} data-sentence={k} onClick={() => pick(mine ? null : k)} className="jc-chip" title={out || undefined} style={{ background: mine ? (out ? T.panel2 : T.gold) : T.panel2, color: mine && !out ? onGold() : out ? T.dim : T.text, borderColor: mine ? T.gold : T.line }}>{out ? "✕ " : ""}{n}</button>; })}</div></div>)}
    {sn && <div className="jc-verdict" style={{ ...glass(stop ? T.dim : T.gold) }}>
      <b style={{ fontFamily: SERIF, color: T.text }}>{sn.n}{on.length ? ", " + on.map((r) => r.n).join(", ") : ""}</b>
      <p style={{ color: T.soft }}>{stop || [sn.d].concat(on.map((r) => r.d)).join(" ")}</p>
      {ex && <p style={{ color: T.soft }}>It happens {ex.where}, and is done by {ex.by}. Before that the Yamanaka search their memory. If they have not done it, it is stopped.</p>}
      {!stop && fits.length > 0 && <><Lbl>Add to It</Lbl><div className="jc-chips">{fits.map((r) => { const y = riders.includes(r.id), lock = r.seat != null && at < r.seat; return <button key={r.id} type="button" aria-pressed={y} data-rider={r.id} disabled={lock} title={lock ? "Only a higher court can add that." : r.d} onClick={() => act("rider", r.id)} className="jc-chip" style={{ background: y ? T.gold : T.panel2, color: y ? onGold() : lock ? T.dim : T.text, borderColor: y ? T.gold : T.line }}>{y ? "✓ " : "+ "}{ADD[r.id] || r.n}</button>; })}</div></>}
      {!stop && <div className="jc-scale" aria-hidden><i style={{ left: (lo / TOP) * 100 + "%", width: ((hi - lo + 0.001) / TOP) * 100 + "%", background: T.good + "66" }} /><u style={{ left: (sev / TOP) * 100 + "%", background: T.gold, borderColor: T.ink }} /></div>}
      {!stop && <p style={{ color: T.soft }}><b style={{ color: readable(sev > hi ? T.blood : sev < lo ? T.ck : T.good) }}>{sn.sev === 0 ? "They go free." : sev > hi ? "Harder than usual for this." : sev < lo ? "Milder than usual for this." : "What people usually get for this."}</b> {sn.sev === 0 ? "If they have done it, the court will be seen as weak." : (cs.surrendered ? "Because they came by themselves, a milder sentence is fair. " : "") + "If they have not done it, every punishment is wrong."}</p>}
      {!stop && <div className="jc-end"><Sure className="jc-go" data-do="sentence" disabled={c.actions < 1} ask="Press again. It cannot be taken back." onSure={() => act("rule", sn.id)} style={{ background: c.actions < 1 ? T.panel2 : T.gold, color: c.actions < 1 ? T.dim : onGold(), border: "1px solid " + (c.actions < 1 ? T.line : T.gold) }}>{c.actions < 1 ? "No actions left this year" : sn.combat ? "Demand a trial by combat" : sn.free ? "Decide it like that" : "Pronounce the sentence"}</Sure></div>}
    </div>}</>;
}

function Hearing({ game, b, cs, seat }) {
  const { c, benchAct, benchRiders } = game, ch = chargeOf(cs), ev = cs.evidence, col = ev >= 62 ? T.blood : ev >= 45 ? T.gold : T.good, at = BENCH_SEATS.indexOf(seat), rl = cs.coOf && roleOf(cs), said = (st) => (cs.steps.includes(st.id) ? cs.facts.find((f) => f.t === st.f) : null);
  const read = ev >= 80 ? "The evidence is very clear." : ev >= 62 ? "Most of the evidence is against them." : ev >= 45 ? "The evidence could mean the one or the other." : ev >= 26 ? "There is not much evidence." : "There is hardly any evidence.";
  const no = { anbu: c.standing < 30 ? "ANBU only does that for somebody with a standing of 30." : null, ti: at < 1 ? "Only the tribunal and the high bench can order that." : null }; void b;
  return <>
    <button type="button" onClick={() => benchAct("back")} className="jc-chip" style={{ background: T.panel2, borderColor: T.line, color: T.soft, marginBottom: 10 }}>← All cases</button>
    <Hall c={c} cs={cs} />
    <div className="jc-head"><div>
      <span style={{ color: T.dim }}>Case {cs.no} · {cs.year} AH{cs.extreme ? " · the public is not allowed in" : ""}</span>
      <h3 style={{ fontFamily: SERIF, color: T.text }}>{ch.n}</h3>
      <p style={{ color: T.soft }}>The village says that {cs.name} {ch.line}. {cs.how || ""}</p>
    </div>
      <div className="jc-who" style={{ background: T.panel2, borderColor: T.line }}><Mug c={c} n={cs.name} h={{ age: cs.age, vid: c.village }} size={62} /><span><b style={{ fontFamily: SERIF, color: T.text }}>{cs.name}</b><span style={{ color: T.soft }}>{cs.resigned ? "Former " + kageOf(c) : cs.rank === "Kage" ? kageOf(c) : cs.rank}, {cs.age}</span><span style={{ color: T.dim }}>Power {grade(cs.pw)}</span><span style={{ color: readable(cs.fled ? T.blood : cs.plea === "guilty" ? T.blood : T.soft) }}>{cs.fled ? "Has fled across the border" : cs.plea === "guilty" ? "Admits it" : cs.plea === "silent" ? "Says nothing" : "Denies it"}</span></span></div></div>
    {cs.tie ? <button type="button" className="self-link" data-person={cs.cast} onClick={() => game.look({ n: cs.cast })} style={{ border: "1px solid " + T.line, background: T.panel, color: T.text, marginBottom: 9 }}><span><b>You know each other</b> <span style={{ color: T.soft }}>You know {firstName(cs.name)} as {cs.tie}.{cs.close ? " You like each other, and people will look closely at what you decide." : ""}</span></span></button> : null}
    {cs.extreme && <Say col={T.blood} t="A very serious case">A village has a case like this perhaps once in a generation. What you decide will change the village.</Say>}
    {cs.escalated && ch.note && <Say col={T.blood} t="A heavier charge">{ch.note}</Say>}
    {cs.surrendered && <Say t={cs.resigned ? "The leader has resigned" : "They came by themselves"}>{cs.resigned ? "The former leader came alone, handed over the document, and resigned the same morning. Somebody else leads the village now, and the court only decides about the sentence. Because they came by themselves, five to ten years or house arrest would be fair. The others who are named in the document have their own cases." : "They came to the court by themselves and admitted it. That counts in their favor. Most people who do this are guilty."}</Say>}
    {rl && <Say t="Their part in it">The name is in the document that {cs.coOf} {cs.coOfSurrendered ? "handed over" : "was charged with"}. The charge is that they {rl.n}, and this is the only thing that the court decides about.</Say>}
    {cs.fromNetwork ? <Say t="Named by somebody else">{cs.fromNetwork} gave this name when the Yamanaka searched their memory.</Say> : null}
    {cs.pressure && cs.pressure.want && <Say col={T.blood} t="Somebody puts pressure on you">{cs.pressure.txt}</Say>}
    <Lbl s={read + (cs.revealed ? " It has been checked, and is certain." : "")}>Evidence</Lbl>
    <div className="jc-ev" role="img" aria-label={"Evidence: " + ev + " of 100. " + read} style={{ background: T.panel2, borderColor: T.line }}><i style={{ width: ev + "%", background: col }} /><b style={{ color: T.text }}>{ev}</b></div><p style={{ color: T.dim, fontSize: 13, margin: "4px 0 0" }}>0 means that nothing speaks against them, and 100 that it is certain. Everybody you hear changes it, and beside their words you can see by how much.</p>
    <Lbl s="It costs no action.">The Hearing</Lbl>
    <div className="jc-steps">{STEPS.map((st) => <Step key={st.id} c={c} st={st} f={said(st)} no={said(st) ? null : no[st.id]} go={() => benchAct("hear", st.id)} />)}</div>
    {cs.fled ? <><Lbl c={T.blood} s="You cannot sentence somebody who is not here.">{firstName(cs.name)} Has Fled</Lbl>
      <Row sure="Hunter-nin cross the border without asking, to kill them. The other country will not like it." label="Send the hunter-nin" sub="They are put into the Bingo Book at S-rank, and a squad goes into the other country to kill them." right="Sign the order" onClick={() => benchAct("hunt")} disabled={c.actions < 1} tone={T.blood} />
      <Row label="Do nothing" sub="You avoid trouble with the other country, and they get away with it." right="Dismiss" onClick={() => benchAct("rule", "dismiss")} disabled={c.actions < 1} /></>
      : <Sentence c={c} cs={cs} ch={ch} seat={seat} riders={benchRiders} act={benchAct} />}
  </>;
}

/* what became of those whom you have judged */
const DONE = [["executed", "put to death", "put to death"], ["exiled", "sent away", "sent away"], ["toVault", "taken to the Iron Vault", "taken to the Iron Vault"], ["toClans", "given to their own clan", "given to their own clans"], ["vanished", "taken off every list", "taken off every list"], ["delves", "memory searched", "memories searched"], ["defied", "powerful person you did not listen to", "powerful people you did not listen to"]];
const Stat = ({ n, v, col }) => <span style={{ color: T.dim }}>{n} <b style={{ color: readable(col || T.text) }}>{v}</b></span>;
function Bench({ game, b, seat }) {
  const { c, benchAct, openIndict, openVault } = game, fair = b.fair == null ? 50 : b.fair, open = (b.docket || []).filter((x) => !x.done), all = b.prison || [], serving = all.filter((x) => x.status === "serving"), past = all.filter((x) => x.status !== "serving"), have = seat ? BENCH_SEATS.indexOf(seat) : -1, face = (x) => ({ age: x.age, vid: c.village });
  return <>
    {seat ? <div style={{ ...glass(T.gold) }} className="jc-top"><h3 style={{ fontFamily: SERIF, color: T.text }}>{seat.n}</h3><p style={{ color: T.soft }}>{seat.d.replace("you would lead", "you lead")}</p>
      <div className="jc-nums"><Stat n="Cases" v={b.heard || 0} /><Stat n="Convicted" v={b.convicted || 0} col={T.blood} /><Stat n="Set free" v={b.acquitted || 0} col={T.good} /><Stat n="In prison" v={serving.length} /></div>
      {DONE.some(([k]) => b[k]) && <p data-done style={{ color: T.dim, fontSize: 13.5, margin: "2px 0 8px" }}>{DONE.filter(([k]) => b[k]).map(([k, one, more]) => b[k] + " " + (b[k] === 1 ? one : more)).join(", ").replace(/^./, (x) => x.toUpperCase())}.</p>}
      <div className="jc-ev" role="img" aria-label={"Fairness: " + fair + " of 100"} style={{ background: T.panel2, borderColor: T.line }}><i style={{ width: cl(fair) + "%", background: fair >= 62 ? T.good : fair >= 38 ? T.gold : T.blood }} /><b style={{ color: T.text }}>Fairness {cl(fair)}</b></div>
      <p style={{ color: T.soft }}>{fair >= 74 ? "People say that your judgments are fair." : fair >= 50 ? "Most people think that your judgments are fair." : fair >= 30 ? "Many people doubt that your judgments are fair." : "Hardly anybody believes that your court is fair."}</p>
      {have > 0 && <div className="jc-chips"><button type="button" onClick={() => openIndict()} className="jc-chip" style={{ background: T.blood, color: "#fff", borderColor: T.blood }}>Accuse somebody of {homeName(c)}</button><button type="button" onClick={() => openVault()} className="jc-chip" style={{ background: T.panel2, borderColor: IRON + "88", color: inkOf(IRON) }}>The Iron Vault</button></div>}</div>
      : <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">The court decides what happens to shinobi who have broken the law: a Chunin who left a post, a Jonin who sold secrets, or a member of ANBU who went too far. Neither the Kage nor the council does that. If you want, you can be one of the judges.</p>}
    {b.duel && <><Say t="A trial by combat">{b.duel.name}, {b.duel.rank}, is waiting for you. You have chosen the old way: a fight decides, and you have to fight it yourself.</Say><Row art={<Mug c={c} n={b.duel.name} h={face(b.duel)} />} label={"Fight " + b.duel.name} sub="If they win the fight, they are free." right="Fight" onClick={() => benchAct("duel")} tone={T.gold} /></>}
    {b.incoming && <><Say col={T.blood} t="Somebody has come back">{b.incoming.name} is back in the country and looking for you. {b.incoming.why ? "You sentenced them because they were " + b.incoming.why + "." : "You sentenced them."}</Say><Row art={<Mug c={c} n={b.incoming.name} h={{ rogue: 1 }} />} label={"Go and meet " + firstName(b.incoming.name)} sub="They will try again, and the village cannot guard you forever." right="Fight" onClick={() => benchAct("face")} tone={T.blood} /></>}
    {seat && <><Lbl c={T.gold} s={open.length ? "Listening to a case costs nothing. The sentence costs an action." : null}>Open Cases</Lbl>
      {!open.length && <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }}>There are no open cases. You get new ones next year.</p>}
      <div className="jc-cases">{open.map((x) => { const q = chargeOf(x); return <button key={x.no} type="button" className="jc-case" data-case={x.no} onClick={() => benchAct("case", x.no)} style={{ background: T.panel, borderColor: x.extreme || x.rank === "Kage" ? T.blood + "99" : T.gold + "55", color: T.text }}><Mug c={c} n={x.name} h={face(x)} size={56} /><span><b style={{ fontFamily: SERIF }}>{x.name}</b><i style={{ color: T.dim }}>{x.resigned ? "Former " + kageOf(c) : x.rank === "Kage" ? kageOf(c) : x.rank}, {x.age}</i><i style={{ color: T.soft }}>{q.n}</i>
        <span className="jc-tags">{x.fled && <Tag col={T.blood}>Has fled</Tag>}{x.surrendered && <Tag col={T.good}>Came by themselves</Tag>}{x.extreme && <Tag col={T.blood}>Very serious</Tag>}{x.tie && <Tag>You know each other</Tag>}{x.coOf && <Tag>With {firstName(x.coOf)}</Tag>}{x.fromNetwork && <Tag>Named by {firstName(x.fromNetwork)}</Tag>}{x.steps.length > 0 && <Tag>Heard in part</Tag>}{x.pressure && x.pressure.want && <Tag col={T.gold}>Under pressure</Tag>}</span></span></button>; })}</div></>}
    <Lbl s="Each of them judges more serious cases than the one before.">The Three Courts</Lbl>
    {BENCH_SEATS.map((q, i) => { const mine = have === i, need = [[c.rank >= q.rank, rankLabel(c, q.rank)], [c.standing >= q.standing, "standing " + q.standing], q.heard ? [(b.heard || 0) >= q.heard, q.heard + " cases judged"] : null].filter(Boolean), miss = need.filter((x) => !x[0]), no = i > have && !seat ? mayTake(c, "bench").no : ""; return <Row key={q.id} label={q.n} sub={q.d + (i > have && miss.length ? " You still need: " + miss.map((x) => x[1]).join(", ") + "." : i > have && !seat ? costText(c, "bench") : "")} right={mine ? "Yours" : i < have ? "Done" : miss.length || no ? "Not yet" : "Take it"} onClick={() => benchAct("take", q.id)} disabled={i <= have || miss.length > 0 || !!no || c.actions < 1} tone={!miss.length && !no && i > have ? T.gold : null} />; })}
    {seat && <Row sure="Somebody else becomes the judge, and you cannot take it back." label="Stop being a judge" sub="Somebody else gets the open cases." right="Resign" onClick={() => benchAct("leave")} />}
    {(serving.length > 0 || past.length > 0) && <><Lbl s={seat ? "You can pardon somebody, or shorten the sentence. Each costs an action." : null}>In Prison</Lbl>
      <div className="jc-cases">{serving.map((x) => { const i = all.indexOf(x); return <div key={"s" + i} className="jc-case" style={{ background: T.panel2, borderColor: x.unjust && x.served >= 2 ? T.blood + "88" : T.line, color: T.text }}><Mug c={c} n={x.name} h={face(x)} /><span><b style={{ fontFamily: SERIF }}>{x.name}</b><i style={{ color: T.dim }}>{x.rank}, since {x.since}</i><i style={{ color: T.soft }}>{x.charge}. {x.sentence}{x.years >= 99 ? "" : ", " + Math.max(0, x.left) + (x.left === 1 ? " year" : " years") + " left"}.{x.sealed ? " Chakra sealed." : ""}{x.unjust && x.served >= 2 ? " It has turned out that this is more than they deserve." : ""}</i>
        {seat && <span className="jc-tags"><Sure className="jc-chip" disabled={c.actions < 1} onSure={() => benchAct("pardon", i)} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}>Pardon</Sure>{x.years < 99 && x.left > 1 && <Sure className="jc-chip" disabled={c.actions < 1} onSure={() => benchAct("commute", i)} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}>Shorten</Sure>}</span>}</span></div>; })}
        {past.slice(-6).reverse().map((x, i) => <div key={"p" + i} className="jc-case" style={{ background: T.panel2, borderColor: T.line, color: T.dim }}><Mug c={c} n={x.name} h={{ ...face(x), dead: x.status === "died" }} /><span><b style={{ fontFamily: SERIF }}>{x.name}</b><i>{x.charge}</i><i style={{ color: T.soft }}>{x.status === "escaped" ? "Escaped in " + x.out : x.status === "died" ? "Died in prison in " + x.out : x.status === "pardoned" ? "Pardoned in " + x.out : x.status === "taken" ? "Freed by strangers in " + x.out : "Free since " + x.out}</i></span></div>)}</div></>}
    {(b.hunts || []).length > 0 && <><Lbl c={T.blood}>Orders for the Hunter-nin</Lbl><div className="jc-cases">{(b.hunts || []).slice(-6).reverse().map((h, i) => <div key={"h" + i} className="jc-case" style={{ background: T.panel2, borderColor: h.done ? T.line : T.blood + "88", color: T.text }}><Mug c={c} n={h.name} h={{ rogue: 1, dead: h.result === "killed" }} /><span><b style={{ fontFamily: SERIF }}>{h.name}</b><i style={{ color: T.dim }}>{h.rank}, {String(h.charge || "").toLowerCase()}</i><i style={{ color: T.soft }}>{!h.done ? "A squad has been looking for them for " + h.years + (h.years === 1 ? " year" : " years") : h.result === "killed" ? "Found and killed in " + h.out : h.result === "lost" ? "The squad did not come back" : "Nobody has been looking since " + h.out}</i></span></div>)}</div></>}
    {(b.precedents || []).length > 0 && <><Lbl>What You Have Decided</Lbl><div className="jc-log" style={{ background: T.panel2, borderColor: T.line }}>{(b.precedents || []).slice(-10).reverse().map((p, i) => <p key={i} style={{ color: T.soft }}><b style={{ color: T.dim }}>{p.y}</b> {p.txt}</p>)}</div></>}
  </>;
}

export function benchModal(game) {
  const { modal, c, benchCase, setBenchCase, setModal } = game; if (modal !== "bench") return null;
  const b = c.bench || NEW, seat = benchSeat(c), cs = seat && benchCase != null ? (b.docket || []).find((x) => x.no === benchCase && !x.done) : null;
  return <Modal wide title={seat ? seat.n.toUpperCase() : "THE TRIBUNAL"} accent={T.gold} onClose={() => { setBenchCase(null); setModal(null); }}>{cs && chargeOf(cs) ? <Hearing key={cs.no} game={game} b={b} cs={cs} seat={seat} /> : <Bench game={game} b={b} seat={seat} />}</Modal>;
}
