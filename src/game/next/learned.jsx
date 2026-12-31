/* The moment in which a technique is yours: it is shown once, large, with yourself in the picture. And the moment in which it becomes something else: both ways can be
   looked at, and one of them chosen. Nothing here decides anything by itself; the same choice waits on the page of the technique (modals/techniques.jsx) */
import React, { useEffect, useRef, useState } from "react";
import { MOVES } from "../data/jutsu.js";
import { SKILL_TEXT } from "../data/skillText.js";
import { deedOf, formOf, wordsOf } from "../data/deeds.js";
import { levelOf, offered, rowOf } from "../core/practice.js";
import { busy } from "../systems/busy.js";
import { yours } from "../combat/loadout.js";
import { TechStage } from "./techStage.jsx";
const idOf = (c) => c.name + "|" + (c.birthYear || c.year - c.age), waits = (c) => (c.jutsu || []).filter((n) => MOVES[n] && offered(c, n).some((u) => u.slice(0, 2) === "f:"));
/* the same technique with one form more */
const seen = (c, n, u) => yours({ ...c, jl: { ...(c.jl || {}), [n]: { ...rowOf(c, n), u: (rowOf(c, n).u || []).concat(u ? [u] : []) } } }, n);
export function Learned({ game }) {
  const { c, artDo, setModal } = game, was = useRef(null), [list, setList] = useState([]), [see, setSee] = useState(null), box = useRef(null);
  useEffect(() => {
    const now = { id: idOf(c), know: new Set(c.jutsu || []), wait: new Set(waits(c)) }, old = was.current; was.current = now; if (!old || old.id !== now.id) { setList([]); return; }
    const fresh = [...now.know].filter((n) => !old.know.has(n) && MOVES[n] && !MOVES[n].keeps), grown = [...now.wait].filter((n) => !old.wait.has(n) && old.know.has(n)), add = (fresh.length > 2 ? [] : fresh.map((n) => ({ k: "new", n }))).concat(grown.slice(0, 2).map((n) => ({ k: "grow", n }))); if (add.length) setList((l) => l.concat(add));
  }, [c.jutsu, c.jl, c.name]); // eslint-disable-line
  /* it waits until nothing else is open */ const it = !busy(game) && c.alive !== false ? list.find((q) => MOVES[q.n] && (q.k === "new" || waits(c).includes(q.n))) : null, away = () => { setSee(null); setList((l) => l.slice(l.indexOf(it) + 1)); };
  useEffect(() => { if (!it) return undefined; const b = box.current && box.current.querySelector("button"); if (b) b.focus({ preventScroll: true }); const f = (e) => { if (e.key === "Escape") { e.stopPropagation(); away(); } }; window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true); }, [it]); // eslint-disable-line
  if (!it) return null; const n = it.n, forms = it.k === "grow" ? offered(c, n).filter((u) => u.slice(0, 2) === "f:") : [], cur = forms.includes(see) ? see : forms[0], move = seen(c, n, it.k === "grow" ? cur : null), W = wordsOf(deedOf(move));
  return <div className="ln" role="dialog" aria-modal="true" aria-label={n}><div className="ln-p" ref={box}><i className="sn-rule" aria-hidden /><div className="ln-in sl-scroll"><header><h2>{n}</h2><p>{it.k === "new" ? "You can do it now." : (levelOf(c, n) >= 5 ? "You have perfected it, and it becomes something else once more." : "You have practiced it for so long that it becomes something else.") + " Which way does it go?"}</p></header>
    <TechStage key={n} c={c} move={move} h={330} />
    {it.k === "new" ? <div className="ln-t"><p>{SKILL_TEXT[n] || ""}</p>{W.length > 0 && <ul>{W.slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul>}</div> : <div className="ln-f">{forms.map((u) => { const f = formOf(MOVES[n], u); return <button key={u} type="button" data-learn-form={f.id} aria-pressed={cur === u} onMouseEnter={() => setSee(u)} onFocus={() => setSee(u)} onClick={() => setSee(u)}><b>{f.n}</b><span>{f.d}</span></button>; })}</div>}
    <footer>{it.k === "new" ? <><button type="button" className="nx-b is-main" data-do="learned-ok" onClick={away}>Good</button><button type="button" className="nx-b" onClick={() => { away(); setModal("study"); }}>See Your Techniques</button></> : <><button type="button" className="nx-b is-main" data-do="learned-take" onClick={() => { artDo("up", n, cur); away(); }}>Choose {"\u201c" + formOf(MOVES[n], cur).n + "\u201d"}</button><button type="button" className="nx-b" onClick={away}>Decide Later</button></>}</footer></div></div></div>;
}
