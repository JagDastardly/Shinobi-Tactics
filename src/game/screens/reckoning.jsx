/* On the death screen: the one time Destiny is shown, what the life was worth, and what to spend it on */
import React, { useEffect, useState } from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { capacity, destinyOf, powersOf } from "../core/growth.js";
import { BOONS, TRAITS, boonNext } from "../data/gifts.js";
import { bank, bequestCost, bestGifts, idOf, ledger, tally } from "../systems/nature.js";
import { PROJECTS, ROOMS, STRENGTHS, strLevel } from "../data/house.js";
import { BoonRow } from "./gifts.jsx";
import { TraitCard } from "../modals/self.jsx";
import { FATES, fateMode, fateName, fateSay } from "../systems/destiny.js";

const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : n + " times");
/* how often luck decided something that would have gone the other way: core/luck.js keeps count */
const steps = (f) => (!f || !(f.for + f.against) ? "" : f.for && f.against ? " Luck stepped in for you " + times(f.for) + ", and against you " + times(f.against) + "." : f.for ? " Luck stepped in for you " + times(f.for) + "." : " Luck went against you " + times(f.against) + ".");
/* what is still there afterwards */
function built(c) {
  const h = c.house || {}, o = []; const rooms = (h.log || []).filter((x) => x.by === c.name && ROOMS[x.id]); if (rooms.length) o.push(["At home", [...new Set(rooms.map((x) => ROOMS[x.id].n.replace(/^The /, "")))].join(", ")]);
  Object.entries(c.built || {}).forEach(([id, n]) => { const D = PROJECTS[id], d = ((h.proj || {}).done || {})[id]; if (D) o.push([D.n.replace(/^./, (x) => x.toUpperCase()), d ? (d.by === c.name ? "Finished by you" : "Finished") : Math.round((n / D.need) * 100) + "% of it is yours"]); });
  Object.entries(c.gave || {}).filter(([, n]) => n >= 8).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([k]) => { if (STRENGTHS[k]) o.push(["The family's " + STRENGTHS[k].n.toLowerCase(), "Level " + strLevel(c, k)]); });
  (c.own || []).filter((x) => x.done).forEach((x) => o.push(["A technique nobody had seen", x.m.name])); const st = (c.formerStudents || []).length; if (st) o.push(["Students", st + " of them"]); const k = (c.kids || []).filter((q) => !q.dead).length; if (k) o.push(["Children", k + (k === 1 ? ", living" : " living")]); return o;
}
/* before: shown while the life is still going on. It is counted, and nothing is paid out yet */
export function Reckoning({ game, heirs, before }) {
  const { c, commit } = game; const [, again] = useState(0); useEffect(() => { if (before) return; bank(c); again(1); /* once for each life */ }, [idOf(c)]); // eslint-disable-line react-hooks/exhaustive-deps
  const t = tally(c), l0 = ledger(), lp = before && !l0.seen.includes("life:" + idOf(c)) ? { ...l0, n: l0.n + t.sum } : l0, B = c.bequest || {}, used = bequestCost(B), d = destinyOf(c), room = capacity(c), held = powersOf(c).length, best = bestGifts(c);
  const go = (id, k) => { const n = (B[id] || 0) + k; if (n < 0 || n > BOONS[id].max || (k > 0 && used + boonNext(id, B[id] || 0) > lp.n)) return; commit((c2) => { c2.bequest = { ...(c2.bequest || {}), [id]: n }; if (!n) delete c2.bequest[id]; }); };
  return (
    <details className="fw-all sl-reckon" data-legacy={lp.n}><summary style={{ background: T.panel, border: "1px solid " + (heirs && lp.n >= 3 ? T.gold : T.line), color: T.text }}>Destiny: {fateName(d)}<span style={{ color: T.gold }}>{t.sum} legacy points from this life{heirs && lp.n >= 3 ? ", " + (lp.n - used) + " to spend on whoever is next" : ", " + lp.n + " in all"}</span></summary>
    <div className="p-4">
      <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold">DESTINY: <span data-fate-name>{fateName(d).toUpperCase()}</span></div>
      <div className="rk-top"><b data-destiny={d} style={{ fontFamily: SERIF, color: T.gold }}>{d}</b><p style={{ fontFamily: SERIF, color: T.soft }}>{fateMode(c) === "naruto" && c.destiny0 && c.destiny !== c.destiny0 ? "You were born with " + c.destiny0 + ", and it rose. " : ""}{fateSay(c, d)} Your body could have carried {room === 1 ? "one power" : room + " powers"}. You carried {held || "none"}.{steps(c.fate)}</p></div>
      {(c.traits || []).length > 0 && <div className="self-traits mt-3">{c.traits.map((q) => TRAITS[q.id] && <TraitCard key={q.id} id={q.id} lv={q.lv} />)}</div>}
      {built(c).length > 0 && <><div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mt-5">WHAT YOU BUILT</div>{built(c).map(([l, n]) => <div key={l} className="self-kv" data-built><span style={{ color: T.soft }}>{l}</span><span>{n}</span></div>)}</>}
      <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mt-5">LEGACY POINTS</div>
      {t.rows.map(([l, n]) => <div key={l} className="self-kv"><span style={{ color: T.soft }}>{l}</span><b>{n}</b></div>)}
      <div className="self-kv"><b>{t.why || "Legacy points from this life"}</b><b style={{ color: T.gold, fontSize: 18 }}>{t.sum}</b></div>
      <p style={{ color: T.dim, fontSize: 13, marginTop: 6 }}>You have {lp.n} legacy {lp.n === 1 ? "point" : "points"} in all. They keep, across every life, until you spend them{heirs ? " here or" : ""} on the creation screen.</p>
      {heirs && <><div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mt-4 mb-2">DESTINY IN THE NEXT LIFE</div><div className="gf-modes" role="radiogroup" aria-label="Destiny in the next life">{Object.entries(FATES).map(([k, [n, q]]) => { const on = (c.nextFate || fateMode(c)) === k; return <button key={k} role="radio" aria-checked={on} data-fate={k} onClick={() => commit((x) => { x.nextFate = k; })} style={{ background: on ? T.gold : T.panel, color: on ? (THEME.light ? "#fbf6ea" : "#06070c") : T.text, border: "1px solid " + (on ? T.gold : T.line) }}><b>{n}</b><span>{q}</span></button>; })}</div></>}
      {heirs && lp.n >= 3 && <><div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mt-4 mb-2">FOR WHOEVER IS NEXT · {lp.n - used} LEFT</div><div className="self-traits">{Object.entries(BOONS).filter(([id, q]) => q.for !== "new" && (id !== "whole" || best.length) && !(id === "vessel" && c.kin && c.kin.vessel)).map(([id, q]) => <BoonRow key={id} id={id} q={id === "whole" ? { ...q, max: Math.min(q.max, best.length), d: best.slice(0, 3).map((t) => TRAITS[t.id].n).join(", then ") + ". One for each level, at the strength you left it." } : q} n={B[id] || 0} can={used + boonNext(id, B[id] || 0) <= lp.n} go={(k) => go(id, k)} />)}</div></>}
    </div></details>
  );
}
