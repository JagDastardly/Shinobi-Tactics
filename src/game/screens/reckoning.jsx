/* On the death screen: the one time Destiny is shown, what the life was worth, and what to spend it on */
import React, { useEffect, useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { capacity, destinyOf, powersOf } from "../core/growth.js";
import { BOONS, TRAITS } from "../data/gifts.js";
import { bank, bequestCost, bestGift, idOf, ledger, tally } from "../systems/nature.js";
import { glass } from "../ui/art.jsx";
import { BoonRow } from "./gifts.jsx";
import { TraitCard } from "../modals/self.jsx";

const FATE = (d) => (d >= 97 ? "There are not ten people in the histories with a number like that." : d >= 84 ? "Something was holding a door open for you, all your life." : d >= 45 ? "An ordinary amount of luck. The rest was you." : d >= 20 ? "The world was not on your side. Look how far you got." : "Everything you had, you took out of the hands of something that did not want you to have it.");
const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : n + " times");
/* how often luck decided something that would have gone the other way: core/luck.js keeps count */
const steps = (f) => (!f || !(f.for + f.against) ? "" : f.for && f.against ? " Luck stepped in for you " + times(f.for) + ", and against you " + times(f.against) + "." : f.for ? " Luck stepped in for you " + times(f.for) + "." : " Luck went against you " + times(f.against) + ".");
export function Reckoning({ game, heirs }) {
  const { c, commit } = game; const [, again] = useState(0); useEffect(() => { bank(c); again(1); /* once for each life */ }, [idOf(c)]); // eslint-disable-line react-hooks/exhaustive-deps
  const t = tally(c), lp = ledger(), B = c.bequest || {}, used = bequestCost(B), d = destinyOf(c), room = capacity(c), held = powersOf(c).length, best = bestGift(c);
  const go = (id, k) => { const n = (B[id] || 0) + k; if (n < 0 || n > BOONS[id].max || (k > 0 && used + BOONS[id].cost > lp.n)) return; commit((c2) => { c2.bequest = { ...(c2.bequest || {}), [id]: n }; if (!n) delete c2.bequest[id]; }); };
  return (
    <div style={{ ...glass(T.gold) }} className="p-4 mb-3 sl-reckon">
      <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold">DESTINY</div>
      <div className="rk-top"><b data-destiny={d} style={{ fontFamily: SERIF, color: T.gold }}>{d}</b><p style={{ fontFamily: SERIF, color: T.soft }}>{FATE(d)} Your body could have carried {room === 1 ? "one power" : room + " powers"}. You carried {held || "none"}.{steps(c.fate)}</p></div>
      {(c.traits || []).length > 0 && <div className="self-traits mt-3">{c.traits.map((q) => TRAITS[q.id] && <TraitCard key={q.id} id={q.id} lv={q.lv} />)}</div>}
      <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mt-5">LEGACY POINTS</div>
      {t.rows.map(([l, n]) => <div key={l} className="self-kv"><span style={{ color: T.soft }}>{l}</span><b>{n}</b></div>)}
      <div className="self-kv"><b>{t.why || "Legacy points from this life"}</b><b style={{ color: T.gold, fontSize: 18 }}>{t.sum}</b></div>
      <p style={{ color: T.dim, fontSize: 13, marginTop: 6 }}>You have {lp.n} legacy {lp.n === 1 ? "point" : "points"} in all. They keep, across every life, until you spend them{heirs ? " here or" : ""} on the creation screen.</p>
      {heirs && lp.n >= 3 && <><div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mt-4 mb-2">FOR WHOEVER IS NEXT · {lp.n - used} LEFT</div><div className="self-traits">{Object.entries(BOONS).filter(([id, q]) => q.for !== "new" && (id !== "whole" || best) && !(id === "vessel" && c.kin && c.kin.vessel)).map(([id, q]) => <BoonRow key={id} id={id} q={id === "whole" ? { ...q, d: TRAITS[best.id].n + " goes to them for certain, at the strength you left it." } : q} n={B[id] || 0} can={used + q.cost <= lp.n} go={(k) => go(id, k)} />)}</div></>}
    </div>
  );
}
