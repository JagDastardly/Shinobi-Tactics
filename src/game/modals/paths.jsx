/* The top of Hidden Arts: the path somebody is on, what they have heard about, and asking around for more */
import React, { useState } from "react";
import { Sure, useSure } from "../ui/pieces.jsx";
import { SERIF, T } from "../core/theme.js";
import { ON } from "../ui/art.jsx";
import { hasTime } from "../core/time.js";
import { grade } from "../core/grades.js";
import { STAT_KEYS } from "../core/helpers.js";
import { FATES, fateMode } from "../systems/destiny.js";
import { whoLine } from "../core/know.js";
import { MASTERS, WANTS, canSettle, findOdds, hasTeacher, leave, lesson, lessonsFor, seek, settle } from "../systems/teachers.js";
import { PATHS, THEMES, askAround, bury, chanceOf, chanceWord, drop, faceTrial, follow, goes, left, kindOf, needPower, needWork, noRoom, onRoad, ready, stepOf, strongEnough, trialOdds, tried, wayBlock, workOn, told, fateNeed } from "../systems/paths.js";
import { PowerStill } from "../ui/film.jsx";
import { soFar } from "../systems/sagas.js";

import { total, within } from "../systems/farArts.js";

const NM = Object.fromEntries(STAT_KEYS);
const Head = ({ t, x }) => <div className="flex justify-between items-baseline mt-5 mb-2 sp-head" style={{ color: T.gold }}><b>{t}</b><span>{x}</span></div>;
const nameOf = (c, id) => (id === "blood" && ((c.trails || {}).leads || {}).blood && c.trails.leads.blood.known ? c.trails.leads.blood.kg : PATHS[id].n);

/* the arts that take a family: what has to be true, and what is. Those without a single thing true are only counted */
function FamilyArts({ c }) {
  const l = within(c), rest = total - l.length; const on = (c.trails || {}).on, led = (c.trails || {}).leads || {};
  return <details className="bt-more pth-far" data-art="family arts" style={{ color: T.soft }} open={l.some((x) => !x.done && (x.kin || x.asks.every((a) => a[1])))}><summary><b style={{ color: T.gold }}>Family Arts</b> <span style={{ color: T.dim }}>{l.length ? l.length + " of " + total + " known to you" : "None known to you yet"}</span></summary>
    <p className="text-sm my-2" style={{ fontFamily: SERIF }}>{total} rare arts only become possible when certain things are true of your family. Then you hear about them within a few years, or sooner if you ask around. Once somebody in your family has learned one, everybody after them can.</p>
    <div className="pth-farl">{l.map((x) => <div key={x.id} data-far={x.id} className="pth-farrow" style={{ borderTop: "1px solid " + T.line }}><b style={{ color: x.done ? T.good : T.text }}>{x.n}</b><p style={{ color: T.soft }}>{x.d}</p>
      {x.done ? <p style={{ color: T.good }}>You have learned it.</p> : x.kin ? <p style={{ color: T.gold }}>Somebody in your family could do this, so you can look for it too.</p> : <ul>{x.asks.map(([t, ok]) => <li key={t} data-ok={ok ? 1 : 0} style={{ color: ok ? T.good : T.dim }}>{ok ? "✓ " : "○ "}{t}</li>)}</ul>}
      {!x.done && (led[x.id] || on === x.id) && <p style={{ color: T.gold }}>{on === x.id ? "You are following this path now." : "You have heard about it. It is listed above."}</p>}</div>)}</div>
    {rest > 0 && <p style={{ color: T.dim }}>{rest === total ? "" : rest + " more that nobody in your family has come near yet."}</p>}
  </details>;
}

export function Trails({ game }) {
  const { c, commit } = game; const [bin, press] = useSure(); if (c.age < 6 || c.canonId) return null;
  const t = c.trails || { leads: {}, w: {}, tries: {}, last: {} }, id = onRoad(c), D = id && PATHS[id], story = id && soFar(c, id); const rest = Object.keys(t.leads || {}).filter((k) => k !== id && !(t.shut || {})[k]); const own = hasTime(c, "own"), ppl = hasTime(c, "people"); const asked = (c.yr || {}).asked;
  const go = { background: T.gold, color: ON(), border: "1px solid " + T.gold }, no = { background: T.panel2, color: T.dim, border: "1px solid " + T.line }, plain = { background: T.panel2, color: T.text, border: "1px solid " + T.line };
  return <section className="pth" data-art="paths">
    <Head t="Your Path" x={id ? kindOf(id).n + " of work" : ""} />
    {!id && <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">Each path leads to a rare power. First you learn of it, then you train for years, then you face a trial. You can follow one path at a time.{rest.length ? " Choose one below." : ""}</p>}
    {id && <div className="pth-on" data-path={id} style={{ background: T.panel, border: "1px solid " + T.gold, color: T.text }}>
      <PowerStill c={c} id={id} className="pth-pic" />
      <h4 style={{ fontFamily: SERIF }}>{nameOf(c, id)}</h4><p style={{ color: T.soft }}>{D.d}</p>{story && <dl className="pth-tale" data-tale={id}><div><dt style={{ color: T.gold }}>Why</dt><dd>{story.a}</dd></div><div><dt style={{ color: T.gold }}>Your promise</dt><dd>{story.vow}</dd></div><div><dt style={{ color: T.gold }}>Your teacher</dt><dd>{story.T}</dd></div>{story.cost && <div><dt style={{ color: T.gold }}>What it has cost</dt><dd>{story.cost}</dd></div>}</dl>}<p style={{ color: T.dim }}><b>Cost: </b>{D.price}</p>{fateNeed(c, id) && <p data-fate={fateNeed(c, id).ok ? 1 : 0} style={{ color: fateNeed(c, id).ok ? T.dim : T.gold }}><b>Destiny: </b>It asks for {grade(fateNeed(c, id).need)}, and yours is {grade(fateNeed(c, id).has)}.{fateNeed(c, id).ok ? "" : " As things are, it will stay closed to you."}</p>}{noRoom(c, id) && <p data-full="1" style={{ color: T.gold }}>You already carry as many great powers as your body can hold, so you cannot finish this path at the moment. You can keep working on it.</p>}
      <ol>{D.steps.map(([n], i) => { const at = stepOf(c, id), part = i < at ? 1 : i > at ? 0 : Math.min(1, ((t.w[id] || 0) / needWork(id)) * D.steps.length - at); return <li key={n} data-step={i} aria-current={i === at ? "step" : undefined} style={{ color: i <= at ? T.text : T.dim }}><span>{i > at ? "Something comes after that" : told(c, id, n)}</span><i style={{ background: T.line }}><u style={{ width: Math.round(part * 100) + "%", background: i < at ? T.good : T.gold }} /></i></li>; })}<li data-step="trial" aria-current={ready(c, id) ? "step" : undefined} style={{ color: ready(c, id) ? T.text : T.dim }}><span>{ready(c, id) ? D.trial.t : "The trial"}</span></li></ol>
      {!ready(c, id) && <div className="ar-acts"><button className="ar-b" data-do="path-work" disabled={!own} onClick={() => commit((x, L) => workOn(x, L))} style={own ? go : no}>{own ? "Work on it" : "No Training actions left"}</button><button className="ar-b" data-do="path-drop" onClick={() => commit((x) => drop(x))} style={plain}>Pause this path</button><span style={{ color: T.dim }}>The first session of a year counts for most.</span></div>}
      {ready(c, id) && <div className="pth-trial"><p style={{ color: T.soft, fontFamily: SERIF }}>{told(c, id, D.trial.d)}</p>
        {!strongEnough(c, id) && <p style={{ color: T.gold }}>You are not strong enough yet. It asks for Power {grade(needPower(id))}.</p>}{tried(c, id) && <p style={{ color: T.gold }}>You have tried this year. You can try again next year, and it is likelier each time.</p>}{goes(c, id) > 0 && <p data-goes={left(c, id)} style={{ color: left(c, id) < 2 ? T.gold : T.dim }}>{left(c, id) > 1 ? "You can face this " + ["", "once", "twice", "three times", "four times", "five times"][left(c, id)] + (t.tries[id] ? " more" : "") + "." : "This is the last time that you can face it."}</p>}
        <div className="pth-ways">{D.trial.ways.map(([w, n, d, stat, , hurt]) => { const why = wayBlock(c, id, w), off = why || !own || !strongEnough(c, id) || tried(c, id); return <button key={w} data-way={w} disabled={!!off} onClick={() => commit((x, L) => faceTrial(x, L, w))} style={{ ...plain, opacity: off ? 0.6 : 1 }}><b>{told(c, id, n)}<em style={{ color: T.gold }}>{trialOdds(c, id, w)}%</em></b><span style={{ color: T.soft }}>{why ? why + "." : d + " Uses " + NM[stat] + "." + (hurt ? " Failing costs about " + hurt + " health." : "")}</span></button>; })}</div>
        {!own && <p style={{ color: T.dim }}>You have no training left this year.</p>}<div className="ar-acts"><button className="ar-b" data-do="path-drop" onClick={() => commit((x) => drop(x))} style={plain}>Pause this path</button></div></div>}
    </div>}
    {rest.length > 0 && <><Head t="Known Paths" x={rest.length} /><div className="ld-grid pth-known">{rest.map((k) => <div key={k} className="ld-row pth-l" data-lead={k} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}><PowerStill c={c} id={k} w={420} h={170} className="pth-pic" /><b>{nameOf(c, k)}</b><span style={{ color: T.soft }}>{PATHS[k].d}</span><span style={{ color: T.dim }}>{kindOf(k).n} of work.{t.w[k] > 0.05 * needWork(k) ? " You have done some of it already." : ""} {PATHS[k].price}</span><div className="ar-acts"><button className="ar-b" data-do={"follow-" + k} onClick={() => commit((x, L) => follow(x, L, k))} style={go}>Follow this path</button><button className="ar-b" onClick={press(k, () => commit((x) => bury(x, k)))} style={{ ...plain, background: "transparent", color: T.soft }}>{bin === k ? "Forget it for good?" : "Forget it"}</button></div></div>)}</div></>}
    {c.age >= 12 && <details className="sp-later" data-ask={asked || ""}><summary style={{ color: T.gold }}>Search for a path</summary><p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mt-2 mb-2">Takes time for people. {asked ? "You have already asked this year." : "Once a year."}</p>
      <div className="ld-grid">{Object.entries(THEMES).map(([k, h]) => { const p = chanceOf(c, k), off = !!asked || !ppl || p <= 0; return <button key={k} className="ld-row" data-theme={k} disabled={off} onClick={() => commit((x, L) => { askAround(x, L, k); })} style={{ background: T.panel, border: "1px solid " + (asked === k ? T.gold : T.line), color: T.text, opacity: off ? 0.6 : 1 }}><b>{h.n}</b><span style={{ color: T.soft }}>{h.d}</span><span style={{ color: T.gold }}>{chanceWord(p)}</span></button>; })}</div></details>}
    <p className="pth-f" data-term="destiny" style={{ color: T.dim }}>{FATES[fateMode(c)][0]}: {FATES[fateMode(c)][1]}</p>
    <FamilyArts c={c} />
  </section>;
}

/* the teacher somebody has, or a way to look for one */
export function Teacher({ game }) {
  const { c, commit } = game; const m = hasTeacher(c), all = lessonsFor(c); const [pick, setPick] = useState(""); if (c.age < 14 || (!m && !all.length)) return null; const own = hasTime(c, "own"), ppl = hasTime(c, "people");
  const go = { background: T.gold, color: ON(), border: "1px solid " + T.gold }, no = { background: T.panel2, color: T.dim, border: "1px solid " + T.line }, plain = { background: T.panel2, color: T.text, border: "1px solid " + T.line };
  if (m) { const W = m.want, kind = { pay: null, work: "duty", sit: "people", proof: null, peace: null }[W.k], can = canSettle(c, m) && (!kind || hasTime(c, kind)); const verb = { pay: "Pay", work: "Do the job", sit: "Spend time with them", proof: "Show them", peace: "Promise" }[W.k];
    return <section className="pth" data-art="teacher"><Head t="Your Teacher" x={W.ok ? Math.round(Math.min(1, m.put / m.need) * 100) + "%" : ""} /><div className="pth-on" data-teacher={m.tech} style={{ background: T.panel, border: "1px solid " + T.gold, color: T.text }}><h4 style={{ fontFamily: SERIF }}>{m.n}</h4><p style={{ color: T.soft }}>{MASTERS[m.k][0].replace(/^./, (x) => x.toUpperCase())}. Can teach you {m.tech}.</p>
      {W.ok ? <><ol><li><span>Lessons</span><i style={{ background: T.line }}><u style={{ width: Math.min(100, (m.put / m.need) * 100) + "%", background: T.gold }} /></i></li><li><span>Friendship</span><i style={{ background: T.line }}><u style={{ width: m.bond + "%", background: T.good }} /></i></li></ol>{W.k === "peace" && <p style={{ color: T.gold }}>You promised not to kill anybody until the lessons are over.</p>}<div className="ar-acts"><button className="ar-b" data-do="lesson" disabled={!own} onClick={() => commit((x, L) => { lesson(x, L); })} style={own ? go : no}>{own ? "Take a lesson" : "No Training actions left"}</button><Sure ask="Really give up?" className="ar-b" onSure={() => commit((x, L) => leave(x, L))} style={plain}>Stop going</Sure><span style={{ color: T.dim }}>The first lesson of a year counts for most.</span></div></>
        : <><p style={{ color: T.gold }}>They want: {WANTS[W.k].n(m)}.{W.put ? " Half of it is done." : ""}</p><p style={{ color: T.soft }}>{WANTS[W.k].d}</p><div className="ar-acts"><button className="ar-b" data-do="settle" disabled={!can} onClick={() => commit((x, L) => { settle(x, L); })} style={can ? go : no}>{verb}</button><button className="ar-b" onClick={() => commit((x, L) => leave(x, L))} style={plain}>Give up on them</button></div></>}</div></section>; }
  const sought = (c.yr || {}).sought, ok = pick && all.includes(pick) && !sought && ppl;
  return <section className="pth" data-art="teacher"><details className="sp-later" data-seek><summary style={{ color: T.gold }}>Find a Teacher</summary><p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mt-2 mb-2">The strongest techniques are not in any archive. Somebody has to show you, and they will want something for it. Takes time for people, once a year.</p>
    <div className="sp-sign" style={{ border: "1px solid " + T.line, background: T.panel }}><label>What you want to learn<select value={pick} data-seek-t onChange={(e) => setPick(e.target.value)} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }}><option value="">Choose one</option>{all.slice().sort().map((n) => <option key={n} value={n}>{n}{whoLine(c, n) ? " (" + whoLine(c, n).replace(/\.$/, "") + ")" : ""}</option>)}</select></label><div className="ar-acts"><button className="ar-b" data-do="seek" disabled={!ok} onClick={() => commit((x, L) => { seek(x, L, pick); })} style={ok ? go : no}>{sought ? "You have asked this year" : !ppl ? "No time for people left" : pick ? "Ask around, " + findOdds(c, pick) + "%" : "Ask around"}</button></div></div></details></section>;
}
