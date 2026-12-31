/* Step 2: the era */
import { lvlOf } from "../../world/calendar.js";
import { WINDOW, knownNow } from "../../world/figures.js";
import React from "react";
import { ERA_SKIN, SERIF, T } from "../../core/theme.js";
import { ERAS, NAMED, eraSays } from "../../data/shinobi.js";
import { VILLAGES } from "../../data/villages.js";
import { VILLAGE_FOUNDED } from "../../data/founded.js";
import { joinList } from "../../war/greatwars.js";
import { EraArt } from "../../ui/art.jsx";
import { shelf, tellWorld } from "../../core/made.js";
import { Box, DARK, Facts, Head, Pick, Spread, bornIn, eraOfDraft } from "./parts.jsx";

const OFTEN = (n) => (n >= 40 ? "Almost all the time" : n >= 25 ? "Often" : n >= 18 ? "Now and then" : "Rarely");
/* the best known people in a year, for somebody who is about to be born */
const famous = (year, mode) => { const c = { year, dead: [], met: {}, noStory: mode }; return Object.keys(NAMED).filter((id) => knownNow(c, id) && !WINDOW[id]).sort((a, b) => lvlOf(c, b) - lvlOf(c, a)).slice(0, 5).map((id) => NAMED[id].name); };
const STORY = [[0, "Everybody from the story", "Naruto, Sasuke, the Sannin and all the others are born, live and die in their years. What happened in the story can happen here."], [2, "Only the Kage", "The great villages have the same leaders as in the story, in the same years. Everybody else is made up."], [1, "Nobody", "Everybody is made up, the leaders as well. Villages, clans and the great wars stay, and the rest is yours."]];
export function Era({ draft, set, accent, city, setCityLook }) {
  const E = eraOfDraft(draft), born = bornIn(draft), there = VILLAGES.filter((v) => (VILLAGE_FOUNDED[v.id] || 890) <= born + 12);
  const worlds = shelf().worlds, W = worlds.find((w) => w.id === draft.world), open = !draft.canon || draft.canon === "own", set1 = open && W && W.people !== true, mode = !open ? 0 : set1 ? (W.people === "kage" ? 2 : 1) : draft.noStory || 0, own = open && W && W.past === "own", known = mode === 1 ? [] : famous(born + 14, mode);
  return <div className="in-rise">
    {worlds.length > 0 && <><Head s={W ? tellWorld(W) : "The world of the story, as it is without your changes"}>World</Head><div className="cr-worlds" role="radiogroup" aria-label="World">{[{ id: null, n: "The Story" }, ...worlds].map((w) => <Pick key={w.id || "story"} on={(draft.world || null) === w.id} accent={accent} data-world={w.id || "story"} onClick={() => set({ world: w.id, village: "konoha", clan: "__random" })}><span><b>{w.n}</b></span></Pick>)}</div></>}
    <Spread className="cr-eras" items={ERAS.map((e) => { const on = draft.era === e.id, sk = ERA_SKIN[e.id] || ERA_SKIN.naruto; return { k: e.id, on, el: <button type="button" aria-pressed={on} data-era={e.id} onClick={() => set({ era: e.id })} className="cr-era in-card" style={{ borderColor: on ? sk.key : "var(--pr-line, rgba(255,255,255,.1))", boxShadow: on ? "0 0 0 1px " + sk.key + "55, 0 0 40px " + sk.key + "22" : "none" }}>
      <EraArt era={e.id} height={96} dim={!on} /><span><b style={{ color: on ? DARK.on : DARK.soft }}>{e.n}</b><i style={{ color: on ? sk.key : DARK.dim }}>{e.yr}</i></span></button> }; })} box={<Box accent={accent} className="cr-pic" data-about="era"><div className="cr-wide"><EraArt era={draft.era} height={140} /><h3 style={{ fontFamily: SERIF }}>{E.n}</h3></div>
      <div className="cr-in"><p className="cr-say" style={{ color: T.soft }}>{eraSays({ noStory: mode }, E)}</p><Facts rows={[["You are born", "Around " + born + ", about twelve years before it begins. You are a child in the age before it, and old enough to be a Genin when it starts"], ["Hidden villages", E.hideVillages ? "None yet. You live on your clan's land" : there.length === VILLAGES.length ? "All " + there.length : there.length + " of " + VILLAGES.length + ". The others are founded later"], ["The great war", own ? "None that is certain. Wars begin here when villages quarrel" : mode && E.id === "boruto" ? "None that is certain" : E.war], ["Other wars", OFTEN(E.warChance)], ["People you may hear of", known.length ? joinList(known) : "Nobody from the story. This world makes its own people"]]} /></div></Box>} />
    {draft.era === "boruto" && setCityLook && <><Head s="You can change it at any time in the Options">What the villages look like</Head><div className="cr-two" role="radiogroup" aria-label="What the villages look like">{[[true, "Cities", "Towers, shops, streets and a railway. They grow every year"], [false, "As before", "Villages keep the look of the years before"]].map(([v, n, d]) => <Pick key={n} on={city === v} accent={accent} data-city={String(v)} onClick={() => setCityLook(v)}><span><b>{n}</b><i>{d}</i></span></Pick>)}</div></>}
    {open && !set1 && <><Head s="Who lives in this world. You can change it later in the Options">People</Head><div className="cr-two" role="radiogroup" aria-label="People">{STORY.map(([v, n, d]) => <Pick key={n} on={(draft.noStory || 0) === v} accent={accent} data-story={v} onClick={() => set({ noStory: v })}><span><b>{n}</b><i>{d}</i></span></Pick>)}</div></>}
  </div>;
}
