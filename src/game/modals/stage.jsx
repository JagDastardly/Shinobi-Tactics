/* The window in which a story is told: one picture across the top, and the words under it. Used by the hunts and the cutscenes. modals/scene.jsx has its own, which looks the same */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { Crest, glass } from "../ui/art.jsx";
import { DecisionPic } from "../ui/decisionPic.jsx";
import { still } from "../ui/sceneView.jsx";
import { Moment } from "./scene.jsx";

/* somebody whom the whole world talks about: the name is written over the picture. card: { n, by, why, tier, vid, prey } (systems/hunt.js, cardOf). wait: how long the picture is left alone first. until: when it goes away again, because something comes that it would cover */
export function NameCard({ card, wait, mid, until }) { if (until && still()) return null; return <div className={"nc" + (mid ? " mid" : "") + (until ? " gone" : "")} data-card={card.by || ""} style={{ "--nw": (wait || 1.6) + "s", ...(until ? { "--ng": until + "s" } : {}) }}><b style={{ fontFamily: SERIF }}>{card.n}</b>{card.by && <i style={{ fontFamily: SERIF }}>{card.by}</i>}<small>{card.vid && <Crest vid={card.vid} size={15} color="currentColor" />}{card.tier} Rank{card.prey ? ", hunter" : ", missing-nin"}</small></div>; }
export function Stage({ game, label, of, pic, card, wait, until, children }) {
  const { c, accent } = game, kids = <>{pic && <div className="sc-band"><DecisionPic c={c} pic={pic} label={label} />{card && <NameCard key={card.n + of} card={card} wait={wait} mid={wait > 5} until={until} />}</div>}{children}</>;
  return <Moment label={label} of={of}><div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sl-scene" style={{ background: T.bg + "ee" }}>
    <div style={{ ...glass(accent), maxWidth: pic ? 860 : 620, width: "100%", maxHeight: "94dvh", overflowY: "auto", background: "linear-gradient(170deg," + T.panel2 + "," + T.ink + ")" }} className="p-5 sl-rise">{game.next ? <><i className="sn-rule" aria-hidden /><div className="sn-in sl-scroll">{kids}</div></> : kids}</div>
  </div></Moment>;
}
