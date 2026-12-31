/* The trees: what you can learn step by step, paid with skill points. First the wheel with everything that you can learn from, and beside it what you have, what you want to be able
   to do, and what suits you best. A press on a tree opens its scroll, with the step that is chosen beside it. The rules are systems/trees.js and systems/points.js, the wheel is
   ui/treeWheel.jsx and the scroll ui/treeScroll.jsx */
import { sound } from "../ui/sounds.js";
import { Reach } from "../ui/reach.jsx";
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { ON } from "../ui/art.jsx";
import { AREAS, areasOf, LINKS } from "../data/stepAreas.js";
import { quietly, STEPS, TREES } from "../data/trees.js";
import { earlyOf } from "../core/early.js";
import { GAINS, fullness, paceOf, thisYear, tradeWall, worthNow } from "../systems/points.js";
import { affects } from "../systems/affects.js";
import { bestFor, canPay, choose, costOf, doStep, gradeOfClan, has, learnStep, lockOf, notYet, pointsLeft, treeOf, treesFor, YEARLY } from "../systems/trees.js";
import { VILLAGES } from "../data/villages.js";
import { vNameOf } from "../powers/eyes.js";
import { tintOfTree as TINT } from "../ui/stepIcon.js";
import { TreeScroll } from "../ui/treeScroll.jsx";
import { AREA_PIC, Icon, Wheel } from "../ui/treeWheel.jsx";
import { Modal } from "../ui/pieces.jsx";
import { LuckDoor, LuckTree, hasLuckTree } from "./falkorTree.jsx";

const StepPic = ({ s, size, dim }) => <Icon n={s.n} size={size} dim={dim} o={{ w: s.w, bg: TINT(s.tree), big: s.p === "M" || s.p === "N", tree: s.tree }} />;
/* the farther out a step is, the higher its string (ui/sounds.js) */
const toneOf = (id) => ({ A: 1, B: 2, C: 3, M: 5, N: 5 }[String((STEPS[id] || {}).p || "0")[0]] || 0);
export function treesModal(game) { const [k, n] = String(game.modal || "").split(":"); return game.c && k === "trees" ? (n === "falkor" && hasLuckTree(game.c) ? <LuckTree game={game} /> : <Trees game={game} />) : null; }
const pts = (n) => n + (n === 1 ? " point" : " points"), and = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
const NAMED = {}; Object.values(STEPS).forEach((s) => { if (!NAMED[s.n]) NAMED[s.n] = s; });
/* which steps go well with this one. Those from your own trees can be opened, the others belong to people who could stand beside you */
function Pairs({ s, mine, show }) {
  const own = new Set(mine.map((t) => t.n)), l = LINKS.flatMap((k) => [k.makes.includes(s.n) ? [k.m, k.uses] : null, k.uses.includes(s.n) ? [k.u, k.makes] : null]).filter(Boolean).slice(0, 2); if (!l.length) return null;
  return <div className="tr-pair" data-pairs style={{ borderTop: "1px solid " + T.line }}>{l.map(([text, names]) => { const q = names.filter((n) => n !== s.n && NAMED[n]).map((n) => NAMED[n]), a = q.filter((x) => own.has(x.tree)).slice(0, 4), b = q.filter((x) => !own.has(x.tree)).slice(0, Math.max(2, 4 - a.length)); return <React.Fragment key={text}><p style={{ color: T.soft }}>{text}:</p><div>{a.concat(b).map((x) => { const me = own.has(x.tree); return <button key={x.id} type="button" disabled={!me} title={x.d} onClick={() => show(x.id)} style={{ color: T.text, background: me ? T.panel2 : "transparent", border: "1px " + (me ? "solid " : "dashed ") + T.line }}><StepPic s={x} size={38} /><span>{x.n}<i style={{ color: T.dim }}>{x.tree}{me ? "" : ", a teammate can have it"}</i></span></button>; })}</div></React.Fragment>; })}</div>;
}
/* a step that works by itself: which of the techniques you have prepared it changes. What is missing is written out, with the way to it */
function Affects({ c, s, mine, open }) {
  const A = affects(c, s); if (!A) return null; return <section className="re tr-aff" data-affects={A.on.length}><h4>{mine ? "What It Changes for You" : "What It Would Change for You"}</h4>
    {A.on.length ? <><p style={{ color: T.soft }}>{A.text}:</p><div>{A.on.slice(0, 8).map((n) => <i key={n} style={{ color: T.text, border: "1px solid " + T.line, background: T.panel2 }}>{n}</i>)}{A.on.length > 8 ? <i style={{ color: T.dim }}>and {A.on.length - 8} more</i> : null}</div></> : <p style={{ color: T.gold }}>{A.none} <button type="button" className="rg-link" data-do="aff-load" onClick={open} style={{ color: T.gold }}>Prepare your techniques</button></p>}</section>;
}
/* what earns experience, in the order in which a life meets it */
const HOW = [["Missions", ["D", "C", "B", "A", "S", "win", "command"]], ["Rank", ["r2", "exam", "r3", "r4", "r5", "anbu", "r6"]], ["Every Year", ["year", "own", "people", "duty", "report"]], ["Getting Better", ["level", "wall", "own1", "slate"]]];
const KEY = [["mine", "\u2713", "You have it"], ["ready", "2", "You can learn it now, for this many points"], ["open", "3", "It costs more points than you have"], ["locked", "", "Something else comes first"]];
/* how points are earned: what has brought something this year, and what each thing is worth to this person now */
function Earn({ c, pace }) {
  const now = thisYear(c), full = fullness(c), [all, setAll] = useState(false), row = (k, n) => <p key={k}><span style={{ color: T.soft }}>{GAINS[k][1]}</span><b style={{ color: T.text }}>+{n}</b></p>, good = pace.why.filter((w) => w[0] > 0).map((w) => w[1]), bad = pace.why.filter((w) => w[0] < 0).map((w) => w[1]);
  return <div className="tr-how" data-how style={{ background: T.panel, border: "1px solid " + T.line }}>
    <p className="tr-say" style={{ color: T.text }}>What you do fills the bar. Missions and promotions fill it fastest, and every year fills some of it by itself.</p>
    <h4 style={{ color: T.gold }}>This year</h4>{now.length ? now.slice(0, 5).map(([k, n]) => row(k, n)) : <p className="tr-say" style={{ color: T.soft }}>Nothing yet.</p>}
    {full < 1 && <p className="tr-say" style={{ color: T.gold }}>You have learned a lot this year. What comes now counts {full === 0.5 ? "half" : "a quarter"}, until the year turns.</p>}
    {HOW.slice(0, all ? 4 : 1).map(([n, l]) => <React.Fragment key={n}><h4 style={{ color: T.gold }}>{n}</h4>{l.map((k) => row(k, worthNow(c, k)))}</React.Fragment>)}
    <button type="button" className="rg-link" data-do="earn-all" onClick={() => setAll(!all)} style={{ color: T.gold }}>{all ? "Show less" : "Rank, training, people and the rest"}</button>
    {good.length > 0 && <p className="tr-say" style={{ color: T.soft }}>You learn faster because {and(good)}.</p>}{bad.length > 0 && <p className="tr-say" style={{ color: T.soft }}>You learn more slowly because {and(bad)}.</p>}
  </div>;
}
/* the trees that belong to somebody, by ring: what you were born with, what everybody can train, and professions */
function ringsOf(c) { const l = treesFor(c), g = [l.filter((q) => q.k === "clan" || q.k === "release").sort((a, b) => (b.clan ? 1 : 0) - (a.clan ? 1 : 0)), l.filter((q) => q.k === "skill"), l.filter((q) => q.k === "work")]; const V = !c.rogue && !c.missing && c.village && VILLAGES.some((v) => v.id === c.village) ? vNameOf(c.village) : ""; if (V) g[0].push({ n: V, k: "village", steps: [], d: "" }); return g; }
/* the wheel as a small picture that cannot be pressed */
export function WheelPicture({ c }) { const had = (n) => ((TREES[n] || {}).steps || []).filter((x) => has(c, x.id)).length; return <span className="nx-wheel"><Wheel c={c} groups={ringsOf(c)} go={() => {}} count={had} mark={() => 0} dim={() => false} note={() => ""} still /></span>; }
/* the step that was looked at last. It stays while the game is open, so that a visit to another page or a change of theme does not lose it */
const LAST = { id: null };
function Trees({ game }) {
  const [how, setHow] = useState(false), { c, commit, setModal, accent, modal } = game, l = treesFor(c), X = treeOf(c), asked = String(modal).split(":")[1], [tree, setTree] = useState(() => (l.some((t) => t.n === asked) ? asked : "")), [id, setId] = useState(() => tree + ":0"), [want, setWant] = useState(""), left = pointsLeft(c), xp = Math.floor((c.sp || {}).xp || 0), pace = paceOf(c), card = useRef(null), top = useRef(null), t = TREES[tree], s = STEPS[id];
  const near = (r) => setTimeout(() => { if (r.current && r.current.scrollIntoView) r.current.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 30), pick = (step) => { sound("skill", toneOf(step)); setId(step); near(card); }, show = (step) => { sound("skill", toneOf(step)); setTree(STEPS[step].tree); setId(step); near(top); }, go = (n) => { setTree(n); if (n) setId(X.on && STEPS[X.on].tree === n ? X.on : (TREES[n].steps.find((q) => canPay(c, q.id)) || { id: n + ":0" }).id); };
  useEffect(() => { if (top.current && top.current.scrollIntoView) top.current.scrollIntoView({ block: "nearest" }); }, [tree]);
  useEffect(() => { if (tree && STEPS[id]) LAST.id = id; }, [tree, id]);
  const act = (fn) => commit((x, L) => { fn(x, L); });
  const word = (q) => { if (has(c, q.id)) return "you have it"; const lock = lockOf(c, q.id); if (lock) return lock; const p = costOf(c, q.id).n; return X.on === q.id ? "you are saving for it, " + left + " of " + p : pts(p) + (p <= left ? ", you can learn it now" : ""); };
  const state = (q) => (has(c, q.id) ? "mine" : lockOf(c, q.id) ? "locked" : canPay(c, q.id) ? "ready" : X.on === q.id ? "on" : "open");
  const best = bestFor(c, 3), early = earlyOf(c), young = c.age < 12 && c.rank < 2;
  const Bank = () => <>
    <div className="tr-bank" data-points={left} style={{ background: T.panel, border: "1px solid " + (left ? T.gold : T.line) }}>
      <b style={{ fontFamily: SERIF, color: left ? T.gold : T.text }}>{left}</b>
      <div><span style={{ color: T.text }}>{left === 1 ? "Skill point to spend" : "Skill points to spend"}</span><div className="tr-bar" style={{ background: T.line }} role="progressbar" aria-valuenow={xp} aria-valuemin={0} aria-valuemax={100} aria-label="Experience toward the next skill point"><i style={{ width: xp + "%", background: T.gold }} /></div><small style={{ color: T.soft }}>{xp} of 100 experience. At 100 you get a point.</small></div>
      <button type="button" className="rg-link tr-earn" data-do="earn" aria-expanded={how} onClick={() => setHow(!how)} style={{ color: T.gold }}>{how ? "Close" : "How to earn more"}</button></div>
    {how && <Earn c={c} pace={pace} />}
  </>;
  if (!t) {
    const groups = [l.filter((q) => q.k === "clan" || q.k === "release").sort((a, b) => (b.clan ? 1 : 0) - (a.clan ? 1 : 0)), l.filter((q) => q.k === "skill"), l.filter((q) => q.k === "work")], fits = (q) => q.steps.filter((x) => AREAS[want].ids.has(x.id)), had = (n) => ((TREES[n] || {}).steps || []).filter((x) => has(c, x.id)).length;
    /* the village is on the wheel as well: what it finds out makes steps cheaper, and it has a page of its own */
    const V = !c.rogue && !c.missing && c.village && VILLAGES.some((v) => v.id === c.village) ? vNameOf(c.village) : ""; if (V) groups[0].push({ n: V, k: "village", steps: [], d: "What your village has found out about medicine, sealing and six other fields. It makes some of these steps cheaper for you." });
    const found = want ? l.flatMap(fits).map((q) => [q, state(q)]).sort((a, b) => ["ready", "on", "open", "mine", "locked"].indexOf(a[1]) - ["ready", "on", "open", "mine", "locked"].indexOf(b[1])) : [];
    return <Modal huge wide title="YOUR TREES" accent={accent} onClose={() => setModal(null)}>
    <div className="tr-two" ref={top}>
      <Wheel c={c} groups={groups} go={(n) => (n === V ? setModal("discover") : go(n))} count={had} mark={(q) => (want ? fits(q).length : q.steps.some((x) => canPay(c, x.id)) && (had(q.n) || best.some((b) => b.s.tree === q.n)) ? "+" : 0)} dim={(q) => !!want && !fits(q).length} note={(q) => [q.clan ? "Your clan" : q.k === "release" ? "Release" : q.k === "village" ? "Your village" : "", had(q.n) ? had(q.n) + " of " + q.steps.length : ""].filter(Boolean).join(", ")} />
      <div className="tr-side"><Bank />
    {(c.bt || {}).n >= 1 && <p className="tr-trade" data-bt={c.bt.n} style={{ color: T.soft }}>You also have {c.bt.n} {c.bt.n === 1 ? "breakthrough" : "breakthroughs"}. They raise a limit under Skills. One can also become a skill point. <button type="button" className="rg-link" data-do="trade" style={{ color: T.gold }} onClick={() => act((x, L) => tradeWall(x, L))}>Trade one</button></p>}
    {young && <p data-early style={{ color: T.gold, fontSize: 14, margin: "0 0 10px" }}>{lockOf(c, "Ninjutsu:0") ? "Most people begin at twelve, or when they become a Genin." + (early.why.length ? " You can begin earlier than others, because " + and(early.why) + "." : " Talent, a high Destiny and a family that can teach you bring that forward.") : "You can begin before others do, because " + and(early.why) + "."}</p>}
    {/* the way back: what you are saving for, the tree you looked at last, and your clan */}
    {(() => { const seen = LAST.id && STEPS[LAST.id] && l.some((q) => q.n === STEPS[LAST.id].tree) ? LAST.id : null, clan = l.find((q) => q.clan && q.n === c.clan), b = [X.on && ["on", X.on, STEPS[X.on].n, "You are saving for it: " + left + " of " + costOf(c, X.on).n], seen && seen !== X.on && ["last", seen, STEPS[seen].tree, "You were here last, at " + STEPS[seen].n], clan && !(seen && STEPS[seen].tree === clan.n) && ["clan", null, clan.n, "Your clan. " + (had(clan.n) ? "You have " + had(clan.n) + " of " + clan.steps.length : "You have not begun")]].filter(Boolean); return b.length ? <div className="tr-back" data-back={b.length}>{b.map(([k, step, n, sub]) => <button key={k} type="button" data-to={k} onClick={() => (step ? show(step) : go(n))} style={{ color: T.text, background: "transparent", borderBottom: "1px solid " + T.line }}><Icon n={k === "on" ? n : k === "last" ? n : n} size={34} o={k === "on" ? { w: STEPS[step].w, bg: TINT(STEPS[step].tree), tree: STEPS[step].tree } : { w: "T", bg: TINT(n), tree: n }} /><span>{n}<i style={{ color: T.soft }}>{sub}</i></span><u aria-hidden style={{ color: T.dim }}>{"\u203a"}</u></button>)}</div> : null; })()}
    <LuckDoor c={c} go={() => setModal("trees:falkor")} />
    <h4 className="tr-k" style={{ color: T.text, fontFamily: SERIF, fontSize: 18 }}>What do you want to be able to do?</h4>
    <div className="tr-want">{Object.keys(AREAS).map((a) => <button key={a} type="button" data-want={a} aria-pressed={want === a} onClick={() => setWant(want === a ? "" : a)} style={{ color: T.text, background: want === a ? accent + "2e" : T.panel, border: "1px solid " + (want === a ? accent : T.line) }}><Icon n={AREA_PIC(a)} size={30} o={{ bare: 1 }} />{a}</button>)}</div>
    {want ? <><p style={{ color: T.soft, fontSize: 13.5 }}>{found.length} steps change something about {want.toLowerCase()}. The wheel shows which trees they are in.</p><div className="tr-found">{found.map(([q, S]) => <button key={q.id} type="button" data-found={q.id} onClick={() => show(q.id)} title={q.d} style={{ color: T.text, background: T.panel, border: "1px solid " + (S === "ready" ? T.good : T.line) }}><StepPic s={q} size={42} dim={S === "locked"} /><span>{q.n}<i style={{ color: S === "ready" ? T.good : T.dim }}>{q.tree}{S === "mine" ? ", you have it" : S === "locked" ? "" : ", " + pts(costOf(c, q.id).n)}</i></span></button>)}</div></> : <>
    {best.length > 0 && !(young && lockOf(c, "Ninjutsu:0")) && <><h4 className="tr-k" style={{ color: T.soft }}>Good Choices for You</h4><div className="tr-best">{best.map(({ s: q, p }) => <button key={q.id} type="button" data-best={q.id} onClick={() => show(q.id)} style={{ background: T.panel, border: "1px solid " + (p <= left ? T.good : T.line) }}><StepPic s={q} size={48} /><span><b style={{ color: T.text }}>{q.n}</b><i style={{ color: T.soft }}>{q.tree}</i><em style={{ color: p <= left ? T.good : T.dim }}>{p <= left ? "Learn it for " + pts(p) : pts(p) + ", " + (p - left) + " more"}</em></span></button>)}</div></>}
    </>}
      </div></div>
  </Modal>; }
  const mine = has(c, id), lock = lockOf(c, id), on = X.on === id, cost = costOf(c, id), can = canPay(c, id), yearly = YEARLY[id], wait = mine && yearly ? notYet(c, id) : null;
  const Do = ({ k, l: label, f, off, main }) => <button type="button" className="ch-b is-big" data-do={k} disabled={!!off} onClick={f} style={main && !off ? { background: accent, color: ON(), border: "1px solid " + accent } : { background: "transparent", color: off ? T.dim : T.text, border: "1px solid " + T.line }}>{label}{off ? ". " + off : ""}</button>;
  return <Modal huge wide title="YOUR TREES" accent={accent} onClose={() => setModal(null)}>
    <div className="tr-nav" ref={top}><button type="button" className="ch-b" data-do="wheel" onClick={() => go("")} style={{ color: T.text, border: "1px solid " + T.line }}>{"\u2190"} All Trees</button><Icon n={tree} size={52} o={{ w: "T", bg: TINT(tree), tree }} /><div><h3 style={{ fontFamily: SERIF, color: T.text }}>{tree}</h3><p style={{ color: T.soft }}>{t.d}{t.clan ? " Your clan has grade " + gradeOfClan(c) + "." : ""}</p></div><b className="tr-left" data-points={left} style={{ color: left ? T.gold : T.soft, border: "1px solid " + (left ? T.gold : T.line) }}>{pts(left)} to spend</b></div>
    <div className="tr-page">
      <div><TreeScroll t={t} home={c.village} sel={id} state={state} word={word} price={(q) => costOf(c, q.id).n} pick={pick} />
        <div className="tr-key" style={{ color: T.soft }}>{KEY.map(([k, n, text]) => <span key={k}><u data-k={k}>{n}</u>{text}</span>)}<span><Icon n="blank" size={26} o={{ w: "F", bg: "#b9a57e" }} />In a fight</span><span><Icon n="blank" size={26} o={{ w: "Y", bg: "#b9a57e" }} />Once a year</span></div></div>
      <div className="tr-card" ref={card} data-card={id} style={{ border: "1px solid " + T.line, background: T.panel }}>
        <div className="tr-head"><StepPic s={s} size={96} /><div><b style={{ fontFamily: SERIF, fontSize: 21, color: T.text }}>{s.n}</b><span style={{ color: T.dim }}>{s.w === "Y" ? "Once a year" : quietly(s) ? "In a fight, works by itself" : "In a fight, brought along like a technique"}. Grade {s.g}.</span>{areasOf(id).filter((a) => a !== "Fights").length > 0 && <em className="tr-ar">{areasOf(id).filter((a) => a !== "Fights").map((a) => <i key={a} style={{ color: T.soft, border: "1px solid " + T.line }}>{a}</i>)}</em>}</div></div>
        <p style={{ color: T.text, fontSize: 15.5, lineHeight: 1.55 }}>{s.d}{tree === "Kaguya" && c.kg === "Shikotsumyaku" && s.how && s.how.pow > 0 ? " You were born with bones that you can shape, and use them instead of a blade. That does a fifth more damage." : ""}</p>
        <Reach s={s} />
        <Affects c={c} s={s} mine={mine} open={() => setModal("loadout")} />
        {mine ? <>{yearly ? <Do k="step-do" main l="Do it this year" off={wait} f={() => act((x, L) => doStep(x, L, id))} /> : <><p style={{ color: T.good }}>{s.how && quietly(s) ? "You know this. It is always active, and takes up no place." : "You know this. It only works in a fight if you bring it along."}</p>{s.how && !quietly(s) ? <div className="tr-acts"><Do k="step-bring" l="Prepare Your Techniques" f={() => setModal("loadout")} /></div> : null}</>}</>
          : lock ? <><p style={{ color: T.gold }}>{lock.startsWith("First: ") && NAMED[lock.slice(7)] ? <>First: <button type="button" className="rg-link" data-do="step-first" onClick={() => show(NAMED[lock.slice(7)].id)} style={{ color: T.gold }}>{lock.slice(7)}</button>.</> : lock + "."}</p><p style={{ color: T.dim, fontSize: 13.5 }}>It will cost {pts(cost.n)}.</p></>
          : <><dl className="tr-cost"><dt style={{ color: T.soft }}>Grade {s.g}</dt><dd style={{ color: T.text }}>{cost.base}</dd>{cost.why.map(([n, w]) => <React.Fragment key={w}><dt style={{ color: T.soft }}>{w.charAt(0).toUpperCase() + w.slice(1)}</dt><dd style={{ color: n < 0 ? T.good : T.bad }}>{n > 0 ? "+" + n : "\u2212" + -n}</dd></React.Fragment>)}<dt style={{ color: T.text, fontWeight: 700 }}>It costs you</dt><dd style={{ color: T.gold, fontWeight: 700 }}>{pts(cost.n)}</dd>{can ? <><dt style={{ color: T.soft }}>Left afterward</dt><dd style={{ color: T.text }}>{left - cost.n}</dd></> : null}</dl>
            <div className="tr-acts">{can ? <Do k="step-go" main l={"Learn It for " + pts(cost.n)} f={() => act((x, L) => learnStep(x, L, id))} /> : on ? <><p style={{ color: T.gold, margin: 0, width: "100%" }}>You are saving for it. {pts(cost.n - left)} more, and you learn it at once.</p><Do k="step-stop" l="Stop Saving" f={() => act((x, L) => choose(x, L, null))} /></> : <Do k="step-save" main l={"Save for It: " + pts(cost.n - left) + " more"} f={() => act((x, L) => choose(x, L, id))} />}</div></>}
        <Pairs s={s} mine={l} show={show} />
      </div>
    </div>
  </Modal>;
}
