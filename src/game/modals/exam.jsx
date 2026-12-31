/* The Chunin Exams on screen (systems/chuninExam.js): one large scene and one question at a time. Who judges you stands below it all the time */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { vName2 } from "../world/incidents.js";
import { EXAM_SCENES } from "../data/examScenes.js";
import { answer, canPrepare, enterRing, goOn, judgesOf, likes, partNow, prepareExam } from "../systems/chuninExam.js";
import { ROUND, chuninFight, closeChunin, mercy, opponent } from "../systems/exams.js";
import { ON, glass } from "../ui/art.jsx";
import { Inside, Row, ToTop, roll } from "../ui/pieces.jsx";
import { SceneView } from "../ui/sceneView.jsx";
import { firstName } from "../core/text.js";

const NAMES = ["Thinking", "Outside", "In Front of Everybody"], first = (n) => firstName(n);
const RING = { stage: "arena", place: undefined, time: "day", back: "", front: "", who: [{ id: "me", x: 320, tall: 280, left: false }, { id: "rival", x: 680, tall: 280, left: true }, { id: "chief", x: 500, tall: 210, left: false }] };
const HALL = { stage: "hall", time: "day", back: "", front: "", who: [{ id: "a", x: 330, tall: 250 }, { id: "me", x: 450, tall: 250 }, { id: "b", x: 570, tall: 250 }, { id: "chief", x: 830, tall: 265, left: true }] };
export function examModal(game) {
  const { c, accent, commit, startBattle, finishExam } = game, E = c.chunin, ex = E.ex, here = vName2(E.host), own = E.host === c.village, act = (fn) => () => commit((z, L) => fn(z, L)), P = E.stage === "part" ? partNow(E) : E.stage === "told" ? ex.parts[E.ans.length - 1] : null, i = P ? ex.parts.indexOf(P) : -1;
  const H = ({ children }) => <h2 style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.15, color: T.text }} className="font-bold mb-1">{children}</h2>, Txt = ({ children, c: col }) => <p style={{ fontFamily: SERIF, color: col || T.soft, fontSize: 16, lineHeight: 1.55 }} className="mb-3">{children}</p>;
  const scene = P ? EXAM_SCENES[P.id] : ["ring", "mercy"].includes(E.stage) ? RING : HALL, o = E.stage === "ring" || E.stage === "mercy" ? opponent(E) : null;
  const pic = <SceneView c={c} scene={P && /Fog|Mist/.test(P.n) ? { ...scene, weather: "fog" } : scene} host={P ? P.by : E.host} team={E.mates} rivals={o ? { v: o.v, names: [{ name: o.name }] } : E.rivals} clan={P && P.clan} seed={E.seed + i * 5 + (E.round || 0)} label={P ? P.n + ". " + P.t : "The Chunin Exams in " + here} />;
  const judges = <div className="ex-j" aria-label="Judges">{ex.judges.map((j, k) => <span key={k} style={{ border: "1px solid " + T.line, background: T.panel, color: T.text }}><b>{j.kind === "client" ? "The clients" : j.from}</b> <i style={{ color: T.soft }}>look{j.kind === "client" ? "" : "s"} at {j.looks}{E.know.includes(k) ? ". Liked last year: " + likes(j.value).join(", ") : ""}</i></span>)}</div>;
  let body = null;
  if (E.stage === "brief") body = <>
    <H>{own ? "The exam is in your own village" : here + " holds the exam this year"}</H>
    <Txt>The examiner believes that {ex.idea}. There are three parts, and somebody watches each of them. In the end the judges write down what they think of you.</Txt>
    <Txt>With you are {E.mates[0].name} and {E.mates[1].name}{E.mates.some((m) => m.lent) ? ". Your own team is not complete, so the village sends somebody along" : ""}. {ex.joint ? (ex.guests.length ? "Genin from " + ex.guests.map(vName2).join(", ").replace(/, ([^,]*)$/, " and $1") + " take part as well." : "No other village has sent anybody.") : "The villages do not hold exams together yet, so only Genin from your own village take part."}</Txt>
    {E.teach !== null && E.teach !== undefined && <Txt>{E.by} has written about your years as a Genin, and the judges read it as well.</Txt>}
    {ex.rules.map((r) => <Txt key={r.n} c={T.text}><b>{r.n}.</b> {r.t.replace(/\.$/, "")}. {r.from} has asked for this rule.</Txt>)}
    <Row label="Go in" sub="The whole exam takes one Duty action." tone={accent} onClick={act(goOn)} />
    <Row label={c.sensei && c.sensei.alive ? "Prepare with " + c.sensei.name + " first" : "Prepare first"} sub={E.prep >= 2 || E.know.length >= ex.judges.length ? "You are as well prepared as you can be." : canPrepare(c) ? "Takes one Training action. You learn what one of the judges likes, and all of them are easier to convince." : "You have no Training action left this year."} disabled={!canPrepare(c)} onClick={act(prepareExam)} />
    <Row label="Not this year" sub="You can still enter later in the year." onClick={act((z) => { z.chunin = null; })} />
  </>;
  if (E.stage === "part") body = <>
    <H>{P.n}</H><Txt>{P.t}{P.clan ? " " + P.clan.t : ""}</Txt>{P.by !== E.host && <Txt>{P.from} holds this part, because the two villages are allies.</Txt>}
    {P.a.map((a, k) => <Row key={k} label={a.t} sub={P.clan && k === P.a.length - 1 ? "Because of the " + P.clan.clan : null} onClick={act((z) => answer(z, k))} />)}
  </>;
  if (E.stage === "told") { const a = P.a[E.ans[i]]; body = <><H>{P.n}</H><Txt c={T.dim}>You chose: {a.t}.</Txt><Txt c={T.text}>{a.r}</Txt><Row label={i < ex.parts.length - 1 ? "Go on to the next part" : "The three parts are over"} tone={accent} onClick={act(goOn)} /></>; }
  if (E.stage === "offer") body = <><H>The Matches</H><Txt>The judges have seen all three parts. In the afternoon there are matches for everybody who wants to fight in front of the crowd. There are three rounds. Every match that you win makes the judges more certain, and whoever loses keeps what they have earned already.</Txt>
    <Row label="Fight in the matches" sub="Up to three battles. The winner becomes known in every village." tone={T.blood} onClick={act(enterRing)} /><Row label="Watch, and wait for the reports" sub="The judges decide with what they have seen." onClick={act(goOn)} /></>;
  if (E.stage === "ring") body = <><H>{ROUND[E.round]}: {o.name}</H><Txt>{vName2(o.v)}. {o.rival ? "You have known each other since you were children, and both of you have waited for this." : o.mate ? first(o.name) + " is on your own team. The rules allow it." : first(o.name) + " " + o.st + "."}</Txt><Bracket E={E} me={c.name} /><Row label="Step into the ring" tone={T.blood} onClick={() => { const f = chuninFight(c); startBattle(f.key, { type: "chunin" }, f.adv, f.line, { name: f.who, title: f.title }); }} /></>;
  if (E.stage === "mercy") body = <><H>{o.name} Cannot Go On</H><Txt>{first(o.name)} tries to stand up and falls again. The examiner has not ended the match yet, and everybody looks at you.</Txt><Row label="Step back" onClick={act((z) => mercy(z, true))} /><Row label="Hit them again" sub="It would end the match for certain, and everybody would see it." onClick={act((z) => mercy(z, false))} /></>;
  if (E.stage === "result") { const r = judgesOf(E); body = <>
    <H>{r.up ? "You Are Promoted" : "Not This Year"}</H><Txt>{r.yes} of {r.reports.length} reports speak for you, and {r.need} are needed.{E.champ === c.name ? " You also won the matches." : E.champ ? " " + E.champ + " won the matches." + (r.up ? " Whoever becomes a Chunin does not have to win them. The judges look at everything that you did." : "") : ""}</Txt>
    <ul className="ex-r">{r.reports.map((j, k) => <li key={k} style={{ borderLeft: "4px solid " + (j.yes ? T.good : T.line), background: T.panel, color: T.text }}><b>{j.kind === "home" ? "Your own village" : j.kind === "client" ? "The clients" : j.from}</b><span style={{ color: T.soft }}>{j.t}</span><em style={{ color: j.yes ? T.good : T.dim }}>{j.yes ? "For you" : "Not yet"}</em></li>)}</ul>
    {E.line && E.line.length > 0 && <Bracket E={E} me={c.name} />}{!r.up && <Txt>You can try again next year. The parts will be different, and you know more about the judges now: they write about {[...new Set(r.reports.filter((j) => !j.yes).map((j) => j.looks))].slice(0, 2).join(", and about ")}.</Txt>}
    <button onClick={act((z, L) => { const ok = closeChunin(z, L); finishExam(z, L, "chunin", ok ? 3 : 0, 3); })} style={{ background: accent, color: ON(), borderRadius: "var(--rad, 10px)" }} className="w-full py-3 font-bold">{r.up ? "Take the vest" : "Go home"}</button></>; }
  const at = E.stage === "brief" ? -1 : ["part", "told"].includes(E.stage) ? i : 3;
  return <div className={"fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 cx-root" + roll()} style={{ background: T.bg + "f2" }}>
    <div role="dialog" aria-modal="true" aria-label="The Chunin Exams" data-exam={E.stage} style={{ ...glass(accent), maxWidth: 920, width: "100%", maxHeight: "96dvh", overflowY: "auto", background: "linear-gradient(170deg," + T.panel2 + "," + T.ink + ")" }} className="p-5 sl-rise"><Inside>
      <ToTop at={E.stage + E.ans.length} />
      <div className="cx-parts">{NAMES.map((n, k) => <span key={n} aria-current={k === at ? "step" : undefined} style={{ color: k === at ? T.text : T.dim, borderTop: "3px solid " + (k < at ? accent : k === at ? accent + "aa" : T.line) }}>{k + 1}. {n}</span>)}</div>
      {E.stage !== "result" && pic}{E.stage !== "result" && judges}
      {E.stage !== "told" && (E.last || []).map((l, k) => <p key={k} style={{ fontFamily: SERIF, fontSize: 15.5, lineHeight: 1.5, color: l.k === "b" ? T.bad : l.k === "e" ? T.epic : l.k === "g" ? T.good : T.text, borderLeft: "2px solid " + T.line, paddingLeft: 12 }} className="mb-3">{l.txt}</p>)}
      {body}
    </Inside></div>
  </div>;
}
export function Bracket({ E, me }) {
  const now = E.stage === "result" ? [] : E.alive || [];
  return <div className="cx-br mb-4" style={{ fontSize: 13 }}>
    {(E.line || []).map((x, i) => <div key={i} style={{ color: x.me ? T.text : T.dim }}><span style={{ color: T.dim, fontSize: 12 }}>{ROUND[x.r]}</span><span><b style={{ color: x.w === me ? T.good : undefined }}>{x.w}</b> beat {x.l}</span></div>)}
    {now.map((x, i) => (i % 2 ? null : <div key={"n" + i} style={{ color: x.me || now[i + 1].me ? T.text : T.soft }}><span style={{ color: T.dim, fontSize: 12 }}>{ROUND[E.round]}</span><span>{x.name} and {now[i + 1].name}</span></div>))}
  </div>;
}
