/* The eighth Gate has been opened, or the Reaper has been called, and the fight is over (c.last, systems/toll.js). What became of somebody is decided, and this is how they learn it.
   It lies over everything else, and it comes again until somebody has seen it: a life cannot go on around it */
import React, { useEffect, useMemo, useState } from "react";
import { SERIF, UI } from "../core/theme.js";
import { likeOf } from "../core/where.js";
import { lastDone } from "../systems/toll.js";
import { pics } from "../ui/decisionPic.jsx";
import { useDialog } from "../ui/pieces.jsx";
import { Film } from "../ui/film.jsx";
import { lastWait } from "../ui/lastShots.js";
import { lastCast, lastSay } from "../ui/lastWho.js";
import { still } from "../ui/sceneView.jsx";

function Last({ game }) {
  const { c, commit } = game, X = c.last, o = useMemo(() => { try { return lastCast(c, X); } catch (e) { console.error("the last scene", e); return null; } }, []), say = useMemo(() => lastSay(c, X), []), calm = still() || pics.get() !== "all" || !o, [on, setOn] = useState(calm), ref = useDialog(null), [done, setDone] = useState(false); // eslint-disable-line
  useEffect(() => { if (on) return undefined; const t = setTimeout(() => setOn(true), lastWait(o) * 1000); return () => clearTimeout(t); }, []); // eslint-disable-line
  const go = () => { if (done) return; setDone(true); commit((c2, L) => lastDone(c2, L, game.die)); };
  return <div className={"lastb" + (on ? " is-on" : "")} data-last={X.k} data-lives={X.lives ? 1 : 0} role="dialog" aria-modal="true" aria-label={say.t} tabIndex={-1} ref={ref} style={{ fontFamily: UI }} onClick={() => setOn(true)}><style>{CSS}</style>
    {o && <Film className="lastb-film" sig={"last" + X.y} label={say.l.join(" ")} make={() => ({ ...o, like: likeOf(c, X.vid || c.village), place: "wild", time: "evening" })} w={1600} h={820} />}
    <div className="lastb-t" aria-live="polite">{on && <><small>{say.top}</small><h2 style={{ fontFamily: SERIF }}>{say.t}</h2>{say.sub && <i>{say.sub}</i>}{say.l.map((t, i) => <p key={i} style={{ fontFamily: SERIF }}>{t}</p>)}<button type="button" data-do="last-go" autoFocus disabled={done} onClick={(e) => { e.stopPropagation(); go(); }}>{say.go}</button></>}</div>
  </div>;
}
export function lastOverlay(game) { const { c, bt, screen } = game; return c && c.last && !bt && screen === "play" && c.alive !== false ? <Last key={"last" + c.last.y + c.last.k} game={game} /> : null; }
const CSS = `.lastb { position: fixed; inset: 0; z-index: 920; background: #07050a; color: #fdf6e6; overflow: hidden; outline: 0; } .lastb-film { position: absolute; inset: 0; height: 100% !important; aspect-ratio: auto !important; object-fit: cover; }
.lastb::after { content: ""; position: absolute; inset: auto 0 0 0; height: 62%; background: linear-gradient(0deg, rgba(7,5,10,.94), rgba(7,5,10,.72) 34%, transparent); opacity: 0; transition: opacity .9s; pointer-events: none; } .lastb.is-on::after { opacity: 1; }
.lastb-t { position: absolute; z-index: 1; left: 6%; right: 6%; bottom: 6.5%; text-align: center; text-shadow: 0 2px 16px #05030a, 0 1px 3px #05030a; } .lastb-t > * { animation: lastIn .9s both cubic-bezier(.2,.8,.3,1); } .lastb-t small { display: block; font-size: clamp(15px, 1vw, 21px); font-weight: 700; } .lastb-t h2 { margin: 4px 0 2px; font-size: clamp(38px, 4.4vw, 88px); line-height: 1.02; } .lastb-t i { display: block; font-style: normal; font-size: clamp(16px, 1.15vw, 23px); margin-bottom: 8px; } .lastb-t p { margin: 8px auto 0; max-width: 46em; font-size: clamp(18px, 1.35vw, 28px); line-height: 1.38; text-wrap: balance; }
.lastb-t button { margin-top: 20px; min-height: 48px; padding: 0 26px; border-radius: 5px; border: 1px solid #d0523f; background: #b5301f; color: #fff8ea; font: inherit; font-size: clamp(16px, 1.05vw, 20px); font-weight: 700; cursor: pointer; animation-delay: .5s; } .lastb-t button:hover { filter: brightness(1.15); } .lastb-t button:focus-visible { outline: 2px solid #f2d9a0; outline-offset: 3px; } @keyframes lastIn { from { opacity: 0; transform: translateY(16px); } } @media (prefers-reduced-motion: reduce) { .lastb-t > * { animation: none; } .lastb::after { transition: none; } } .sl-motion-off .lastb-t > * { animation: none; }`;
