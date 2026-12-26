/* The trees: what you can learn step by step. A sheet of paper with one tree on it, and next to it the step that is chosen. The rules are systems/trees.js */
import React, { useEffect, useRef, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { ON } from "../ui/art.jsx";
import { hasTime } from "../core/time.js";
import { quietly, STEPS, TREES } from "../data/trees.js";
import { choose, doStep, goodNeeded, gradeOfClan, has, known, lockOf, notYet, odds, treeOf, treesFor, tryOdds, workHard, YEARLY } from "../systems/trees.js";
import { TREE as TINT, icon } from "../ui/stepIcon.js";
import { Modal } from "../ui/pieces.jsx";

function Pic({ s, size, dim }) { const cv = useRef(null); useEffect(() => { const el = cv.current; if (!el) return; const d = Math.min(2, window.devicePixelRatio || 1), px = Math.round(size * d); el.width = el.height = px; const g = el.getContext("2d"); g.clearRect(0, 0, px, px); g.globalAlpha = dim ? 0.5 : 1; g.drawImage(icon(s.n || s, px, s.n ? { w: s.w, bg: COLOR[s.tree] || TINT[s.tree], big: s.p === "M" || s.p === "N", tree: s.tree } : { bare: true, tree: s }), 0, 0, px, px); }, [s, size, dim]); return <canvas ref={cv} aria-hidden style={{ width: size, height: size, display: "block" }} />; }
const COLOR = { Ninjutsu: "#b5654f", Taijutsu: "#a87a52", Genjutsu: "#8f7aa8", Chakra: "#4f8aa8", Control: "#5f8a7c", Speed: "#c0964a", Strength: "#8a6f5a", Intellect: "#5d6fa0" };
const FACE = { Ninjutsu: "Build Up", Taijutsu: "Push", Genjutsu: "False Tile", Chakra: "Overcharge", Control: "Walk on Water", Speed: "Move Again", Strength: "Throw Objects", Intellect: "Recognize a Plan", Nara: "Shadow Imitation", Hozuki: "Water Body", Kazekari: "Chakra Thread" };
export function treesModal(game) { return game.c && String(game.modal || "").split(":")[0] === "trees" ? <Trees game={game} /> : null; }
const GROUPS = [["clan", "Your Clan"], ["skill", "Skills"], ["release", "Your Releases"], ["work", "Professions"]];
const first = (t) => t.steps.find((s) => s.p === "0");
/* what somebody is looking at first: what they practice, or their clan's tree */
const start = (c, l, want) => { const on = treeOf(c).on; return want && l.some((t) => t.n === want) ? want : on ? STEPS[on].tree : (l.find((t) => t.clan) || l[0]).n; };
function Trees({ game }) {
  const { c, commit, setModal, accent, modal } = game, l = treesFor(c), [tree, setTree] = useState(() => start(c, l, String(modal).split(":")[1])), t = TREES[tree], [id, setId] = useState(() => (treeOf(c).on && STEPS[treeOf(c).on].tree === tree ? treeOf(c).on : tree + ":0")), s = STEPS[id], X = treeOf(c);
  const go = (n) => { setTree(n); setId(X.on && STEPS[X.on].tree === n ? X.on : n + ":0"); };
  const Node = ({ k }) => { const q = STEPS[tree + ":" + k]; if (!q) return null; const mine = has(c, q.id), lock = lockOf(c, q.id), on = X.on === q.id; return <button type="button" className="tr-n" data-step={q.id} data-state={mine ? "mine" : on ? "on" : lock ? "locked" : "open"} aria-pressed={id === q.id} onClick={() => setId(q.id)} aria-label={q.n + (mine ? ", learned" : on ? ", you practice it" : lock ? ", not yet" : ", can be practiced")}><Pic s={q} size={k === "M" || k === "N" ? 74 : 62} dim={!mine && !!lock} /><b>{q.n}</b><i>{mine ? "Learned" : on ? X.good + " of " + goodNeeded(q.id) + " good years" : lock ? "" : "Can be practiced"}</i></button>; };
  const cols = ["A", "B", "C"].map((k, i) => [k, t.styles[i]]).filter((x) => x[1]);
  const mine = has(c, id), lock = lockOf(c, id), on = X.on === id, o = odds(c, id), yearly = YEARLY[id], wait = mine && yearly ? notYet(c, id) : null;
  const act = (fn) => commit((x, L) => { fn(x, L); });
  const Do = ({ k, l: label, f, off, main }) => <button type="button" className="ch-b is-big" data-do={k} disabled={!!off} onClick={f} style={main && !off ? { background: accent, color: ON(), border: "1px solid " + accent } : { background: "transparent", color: off ? T.dim : T.text, border: "1px solid " + T.line }}>{label}{off ? ". " + off : ""}</button>;
  return <Modal wide title="YOUR TREES" accent={accent} onClose={() => setModal(null)}>
    <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.5 }} className="mb-2">{X.on ? <>You practice <b style={{ color: T.text }}>{STEPS[X.on].n}</b> every year: {X.good} of {goodNeeded(X.on)} good years.</> : "Choose a step and practice it. You do it every year next to everything else, and it costs no action."} You know {known(c).length} {known(c).length === 1 ? "step" : "steps"}.</p>
    {GROUPS.map(([k, title]) => { const m = l.filter((q) => q.k === k); return m.length ? <div key={k}><h4 className="tr-k" style={{ color: T.soft }}>{title}</h4><div className="tr-pick" role="tablist" aria-label={title}>{m.map((q) => <button key={q.n} role="tab" data-tree={q.n} aria-selected={q.n === tree} onClick={() => go(q.n)} style={{ borderColor: q.n === tree ? accent : T.line, background: q.n === tree ? accent + "22" : T.panel, color: q.n === tree ? T.text : T.soft }}><Pic s={{ ...first(q), n: FACE[q.n] || first(q).n }} size={34} /><span>{q.n}<i style={{ color: T.dim }}>{q.steps.filter((x) => has(c, x.id)).length} of {q.steps.length}</i></span></button>)}</div></div> : null; })}
    <div className="tr-page">
      <div className="tr-paper" role="group" aria-label={"The tree of " + tree}><h3 style={{ fontFamily: SERIF }}>{tree}</h3><p>{t.d}{t.clan ? " Your clan has grade " + gradeOfClan(c) + "." : ""}</p>
        <div className="tr-top"><Node k="0" /></div>
        <div className="tr-cols" style={{ "--n": cols.length }}>{cols.map(([k, n]) => <div key={k}><h4>{n}</h4><Node k={k + "1"} /><Node k={k + "2"} /></div>)}</div>
        <div className="tr-top is-m"><h4>{STEPS[tree + ":N"] ? "Masteries" : "Mastery"}</h4><Node k="M" /><Node k="N" /></div>
        {t.clan && <div className="tr-cols" style={{ "--n": 2 }}><div><h4>What the Clan Does</h4><Node k="1" /><Node k="2" /></div><div><h4>{t.lost}</h4><Node k="L1" /><Node k="L2" /></div></div>}
      </div>
      <div className="tr-card" data-card={id} style={{ border: "1px solid " + T.line, background: T.panel }}>
        <div className="tr-head"><Pic s={s} size={84} /><div><b style={{ fontFamily: SERIF, fontSize: 21, color: T.text }}>{s.n}</b><span style={{ color: T.dim }}>{s.w === "Y" ? "Once a year" : quietly(s) ? "In a fight, works by itself" : "In a fight, brought along like a technique"}. Grade {s.g}.</span></div></div>
        <p style={{ color: T.text, fontSize: 15.5, lineHeight: 1.55 }}>{s.d}{tree === "Kaguya" && c.kg === "Shikotsumyaku" && s.how && s.how.pow > 0 ? " You were born with bones that you can shape, and use them instead of a blade. That does a fifth more damage." : ""}</p>
        {mine ? <>{yearly ? <Do k="step-do" main l="Do it this year" off={wait} f={() => act((x, L) => doStep(x, L, id))} /> : <p style={{ color: T.good }}>You know this.{s.how && !quietly(s) ? " Bring it along on the page where you prepare your techniques." : ""}</p>}</>
          : lock ? <p style={{ color: T.gold }}>{lock}.</p>
          : <><p style={{ color: T.soft, fontSize: 14, lineHeight: 1.5 }}>Needs {goodNeeded(id)} good {goodNeeded(id) === 1 ? "year" : "years"}. Next year is a good one in <b style={{ color: T.text }}>{o.p} of 100</b> cases{o.why.length ? ", because " + o.why.map((w) => w[0]).join(", ").replace(/, ([^,]*)$/, " and $1") : ""}. Then you try it for the first time, and it works in {tryOdds(c, id)} of 100 cases. If it does not, you need one more good year.</p>
            <div className="tr-acts">{on ? <><Do k="step-hard" main l={X.hard === c.year ? "You work on it this year" : "Spend an action on it: +22 of 100"} off={X.hard === c.year ? "" : hasTime(c, "own") ? "" : "No action left"} f={() => { if (X.hard !== c.year) act((x, L) => workHard(x, L)); }} /><Do k="step-stop" l="Stop practicing" f={() => act((x, L) => choose(x, L, null))} /></> : <Do k="step-go" main l={X.on ? "Practice this instead" : "Practice this"} f={() => act((x, L) => choose(x, L, id))} />}</div></>}
      </div>
    </div>
  </Modal>;
}
