/* A film that lies over the whole page, and the words that belong to it. They come when its last picture stands, or at a click.
     <FilmPage o={the shot, ui/shots.js} like place time sig wait={seconds until the words} say={{ top, t, sub, l: [lines], go }} onGo data={{ name: value }} side />
     side: the picture has its room on the right, and the words stand there
   Used by modals/last.jsx (the eighth Gate) and modals/beastFilm.jsx (the tailed beasts). With Reduced motion, or with pictures switched off, the words are there at once */
import React, { useEffect, useState } from "react";
import { SERIF, UI } from "../core/theme.js";
import { pics } from "./decisionPic.jsx";
import { Film } from "./film.jsx";
import { useDialog } from "./pieces.jsx";
import { still } from "./sceneView.jsx";

export function FilmPage({ o, like, place, time, sig, wait, say, onGo, data, onClose, side }) {
  const calm = still() || pics.get() !== "all" || !o, [on, setOn] = useState(calm), ref = useDialog(onClose || null), [done, setDone] = useState(false), d = Object.fromEntries(Object.entries(data || {}).map(([k, v]) => ["data-" + k, v]));
  useEffect(() => { if (on) return undefined; const t = setTimeout(() => setOn(true), wait * 1000); return () => clearTimeout(t); }, []); // eslint-disable-line
  const go = () => { if (done) return; setDone(true); onGo(); };
  return <div className={"fpg" + (on ? " is-on" : "") + (side ? " is-side" : "")} {...d} role="dialog" aria-modal="true" aria-label={say.t} tabIndex={-1} ref={ref} style={{ fontFamily: UI }} onClick={() => setOn(true)}><style>{CSS}</style>
    {o && <Film className="fpg-film" sig={sig} label={say.l.join(" ")} make={() => ({ ...o, like: o.like || like, place: place || "wild", time: time || "evening" })} w={1600} h={820} />}
    <div className="fpg-t" aria-live="polite">{on && <><small>{say.top}</small><h2 style={{ fontFamily: SERIF }}>{say.t}</h2>{say.sub && <i>{say.sub}</i>}{say.l.filter(Boolean).map((t, i) => <p key={i} style={{ fontFamily: SERIF }}>{t}</p>)}<button type="button" data-do="film-go" autoFocus disabled={done} onClick={(e) => { e.stopPropagation(); go(); }}>{say.go}</button></>}</div>
  </div>;
}
const CSS = `.fpg { position: fixed; inset: 0; z-index: 920; background: #07050a; color: #fdf6e6; overflow: hidden; outline: 0; } .fpg-film { position: absolute; inset: 0; height: 100% !important; aspect-ratio: auto !important; object-fit: cover; }
.fpg::after { content: ""; position: absolute; inset: auto 0 0 0; height: 62%; background: linear-gradient(0deg, rgba(7,5,10,.94), rgba(7,5,10,.72) 34%, transparent); opacity: 0; transition: opacity .9s; pointer-events: none; } .fpg.is-on::after { opacity: 1; }
.fpg-t { position: absolute; z-index: 1; left: 6%; right: 6%; bottom: 6.5%; text-align: center; text-shadow: 0 2px 16px #05030a, 0 1px 3px #05030a; } .fpg-t > * { animation: fpgIn .9s both cubic-bezier(.2,.8,.3,1); } .fpg-t small { display: block; font-size: clamp(15px, 1vw, 21px); font-weight: 700; } .fpg-t h2 { margin: 4px 0 2px; font-size: clamp(38px, 4.4vw, 88px); line-height: 1.02; } .fpg-t i { display: block; font-style: normal; font-size: clamp(16px, 1.15vw, 23px); margin-bottom: 8px; } .fpg-t p { margin: 8px auto 0; max-width: 46em; font-size: clamp(18px, 1.35vw, 28px); line-height: 1.38; text-wrap: balance; }
.fpg.is-side::after { inset: 0 0 0 auto; width: 56%; height: auto; background: linear-gradient(270deg, rgba(7,5,10,.95), rgba(7,5,10,.8) 52%, transparent); } .fpg.is-side .fpg-t { left: 61%; right: 4%; top: 0; bottom: 0; display: grid; align-content: center; justify-items: start; text-align: left; } .fpg.is-side .fpg-t h2 { font-size: clamp(34px, 3.6vw, 76px); } .fpg.is-side .fpg-t p { margin-left: 0; text-wrap: pretty; }
.fpg-t button { margin-top: 20px; min-height: 48px; padding: 0 26px; border-radius: 5px; border: 1px solid #d0523f; background: #b5301f; color: #fff8ea; font: inherit; font-size: clamp(16px, 1.05vw, 20px); font-weight: 700; cursor: pointer; animation-delay: .5s; } .fpg-t button:hover { filter: brightness(1.15); } .fpg-t button:focus-visible { outline: 2px solid #f2d9a0; outline-offset: 3px; } @keyframes fpgIn { from { opacity: 0; transform: translateY(16px); } } @media (prefers-reduced-motion: reduce) { .fpg-t > * { animation: none; } .fpg::after { transition: none; } } .sl-motion-off .fpg-t > * { animation: none; }`;
