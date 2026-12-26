/* Step 2: the era */
import React from "react";
import { ERA_SKIN, SERIF, T } from "../../core/theme.js";
import { ERAS, NAMED } from "../../data/shinobi.js";
import { VILLAGES } from "../../data/villages.js";
import { VILLAGE_FOUNDED } from "../../data/founded.js";
import { joinList } from "../../war/greatwars.js";
import { EraArt } from "../../ui/art.jsx";
import { shelf, tellWorld } from "../../core/made.js";
import { Box, DARK, Facts, Head, Pick, Spread, bornIn, eraOfDraft } from "./parts.jsx";

const OFTEN = (n) => (n >= 40 ? "Almost all the time" : n >= 25 ? "Often" : n >= 18 ? "Now and then" : "Rarely");
export function Era({ draft, set, accent }) {
  const E = eraOfDraft(draft), born = bornIn(draft), there = VILLAGES.filter((v) => (VILLAGE_FOUNDED[v.id] || 890) <= born + 12);
  const worlds = shelf().worlds, W = worlds.find((w) => w.id === draft.world);
  return <div className="in-rise">
    {worlds.length > 0 && <><Head s={W ? tellWorld(W) : "The world of the story, as it is without your changes"}>World</Head><div className="cr-worlds" role="radiogroup" aria-label="World">{[{ id: null, n: "The Story" }, ...worlds].map((w) => <Pick key={w.id || "story"} on={(draft.world || null) === w.id} accent={accent} data-world={w.id || "story"} onClick={() => set({ world: w.id, village: "konoha", clan: "__random" })}><span><b>{w.n}</b></span></Pick>)}</div></>}
    <Spread className="cr-eras" items={ERAS.map((e) => { const on = draft.era === e.id, sk = ERA_SKIN[e.id] || ERA_SKIN.naruto; return { k: e.id, on, el: <button type="button" aria-pressed={on} data-era={e.id} onClick={() => set({ era: e.id })} className="cr-era in-card" style={{ borderColor: on ? sk.key : "rgba(255,255,255,.1)", boxShadow: on ? "0 0 0 1px " + sk.key + "55, 0 0 40px " + sk.key + "22" : "none" }}>
      <EraArt era={e.id} height={96} dim={!on} /><span><b style={{ color: on ? DARK.on : DARK.soft }}>{e.n}</b><i style={{ color: on ? sk.key : DARK.dim }}>{e.yr}</i></span></button> }; })} box={<Box accent={accent} className="cr-pic" data-about="era"><div className="cr-wide"><EraArt era={draft.era} height={140} /><h3 style={{ fontFamily: SERIF }}>{E.n}</h3></div>
      <div className="cr-in"><p className="cr-say" style={{ color: T.soft }}>{E.d}</p><Facts rows={[["You are born", "Around " + born + ", so that you are about twelve when the era begins"], ["Hidden villages", E.hideVillages ? "None yet. You live on your clan's land" : there.length === VILLAGES.length ? "All " + there.length : there.length + " of " + VILLAGES.length + ". The others are founded later"], ["The great war", E.war], ["Other wars", OFTEN(E.warChance)], ["Known people", joinList(E.roster.slice(0, 5).map((r) => NAMED[r].name))]]} /></div></Box>} />
  </div>;
}
