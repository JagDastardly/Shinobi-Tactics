/* A village of your own, step by step: people, a place, the building, the founding (systems/newHomes.js) */
import { NameIdeas } from "../ui/nameIdeas.jsx";
import { villageIdeas } from "../data/placeNames.js";
import { EmblemPick } from "../ui/emblems.jsx";
import { Sign } from "./makerParts.jsx";
import { SIGNS } from "../core/made.js";
import React, { useState } from "react";
import { SERIF, T, onGold } from "../core/theme.js";
import { Modal, Row } from "../ui/pieces.jsx";
import { Culture } from "../ui/culture.jsx";
import { BuildStyle } from "../ui/buildStyle.jsx";
import { livesAs } from "../core/building.js";
import { CLANS, VILLAGES } from "../data/villages.js";
import { CULTURE } from "../data/customs.js";
import { BLOOD } from "../data/bloodlines.js";
import { isRel } from "../core/relblood.js";
import { money } from "../core/helpers.js";
import { hasTime } from "../core/time.js";
import { SPOTS, lifeIn, spotFor } from "../core/made.js";
import { mendBuilt } from "../data/builds.js";
import { CAMP_COST, NEED, STEPS, WORKS, WORK_COST, askClan, askOdds, askable, campBlock, foundList, canFoundVillage, freeSpots, startCamp, workBlock, workCamp } from "../systems/newHomes.js";

const H = ({ n, t, s }) => <div style={{ margin: "20px 0 8px" }}><h3 style={{ fontFamily: SERIF, color: T.text, fontSize: 19 }}>{n}. {t}</h3>{s && <p style={{ color: T.soft, fontFamily: SERIF }}>{s}</p>}</div>;
const WEATHER = { snow: "Snow for most of the year, and mountains around it.", rivers: "Valleys with a river in each of them.", tea: "Green hills, and roads that merchants use.", bears: "Deep gorges in the forest, far from any road." };
/* what the families who come along are known for: their releases, and where their power is */
const founders = (c) => { const l = (c.coalition || []).concat(c.clan).map((n) => CLANS.find((x) => x.n === n)).filter(Boolean), mine = (c.myClan || {}).kg; return { rels: [...new Set(l.map((x) => x.nat || (isRel(x.kg) ? x.kg : null)).concat(mine ? mine.rel || (mine.nats || [])[0] : null).filter(Boolean))].slice(0, 3), powers: [...new Set(l.map((x) => ({ eye: "dojutsu", body: "body", release: null })[(BLOOD[x.kg] || {}).kind]).concat(mine ? mine.kind : null).filter(Boolean))].slice(0, 2) }; };
const nameOf = (v) => (VILLAGES.find((x) => x.id === v) || { name: "your old home" }).name;
export function newHomeModal(game) { return game.modal === "newhome" ? <NewHome game={game} /> : null; }
function NewHome({ game }) {
  const { c, commit, setModal, accent, pw, vName, setVName, foundVillage } = game, [spot, setSpot] = useState(null), [land, setLand] = useState(""), [all, setAll] = useState(false);
  if (c.founded) return <Modal wide title="A NEW VILLAGE" accent={accent} onClose={() => setModal("allegiance")}><p style={{ color: T.soft, fontFamily: SERIF }}>You have founded {c.founded.name}, in {c.founded.land}. The settings of your village are under Rule. Here you can change how it is built.</p><BuildStyle like={c.founded.like || (c.cult || {}).vid || c.homeland || "konoha"} name={nameOf(c.founded.like || (c.cult || {}).vid || c.homeland)} spot={c.founded.spot} built={c.founded.built} put={(built) => commit((z) => { z.founded.built = mendBuilt(built) || undefined; })} accent={T.gold} /><H n={2} t="The Mark" s="It is on every headband of the village." /><EmblemPick of={SIGNS} value={c.founded.sign || ""} put={(k) => commit((z) => { z.founded.sign = k; })} draw={(k, n) => <Sign k={k} col={T.gold} size={n} />} col={T.gold} attr="data-sign" /></Modal>;
  const list = foundList(c, pw), ask = askable(c), homeless = ask.filter((x) => x.home === false), rest = ask.filter((x) => x.home === null), shown = homeless.concat(all ? rest : rest.slice(0, 3)), free = freeSpots(c), block = campBlock(c), own = spot === "own", at = own ? spotFor(land) : spot, lives = c.camp ? livesAs(c, c.camp.spot) : [], like = c.camp ? c.camp.like || (lives[0] || {}).v : null, life = at && lifeIn(at), ready = canFoundVillage(c, pw) && !!vName.trim();
  const box = (on) => ({ background: on ? T.panel2 : T.panel, border: "1px solid " + (on ? T.gold : T.line), borderRadius: "var(--rad, 10px)", color: T.text, padding: "9px 13px", textAlign: "left" }), people = hasTime(c, "people");
  const word = vName.trim().replace(/gakure$/i, "").replace(/kage$/i, "").replace(/[^A-Za-z'\- ]/g, "").trim(), base = word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : "";
  return <Modal wide title="A NEW VILLAGE" accent={accent} onClose={() => setModal("allegiance")}>
    <p style={{ color: T.soft, fontFamily: SERIF }}>A village begins as a camp. The clans that come with you build it over the years, and you can help. When everything on this list is there, you found it and lead it.</p>
    <p style={{ color: T.text }}>You have {money(c.ryo)} and {hasTime(c, "people") ? "time for people this year" : "no time for people left this year"}.</p><ul data-needs style={{ listStyle: "none", margin: "12px 0", padding: 0, display: "grid", gap: 6 }}>{list.map(([ok, t, s]) => <li key={t} style={{ ...box(false), display: "flex", justifyContent: "space-between", gap: 12, borderLeft: "4px solid " + (ok ? T.good : T.line) }}><span>{ok ? "✓ " : ""}{t}</span><span style={{ color: ok ? T.good : T.dim }}>{s}</span></li>)}</ul>
    <H n={1} t="People" s={"A village needs " + NEED + " clans. Each of them costs " + money(CAMP_COST) + " for the journey. Clans that have no home are more likely to say yes."} />
    {(c.coalition || []).length > 0 && <p style={{ color: T.text }}>With you: the {c.coalition.join(", the ")}.</p>}
    {shown.map((x) => <Row key={x.n} label={"Ask the " + x.n} sub={x.why} right={"Chance: " + askOdds(c, x) + "%"} disabled={c.age < 16 || c.ryo < CAMP_COST || !people} onClick={() => commit((z, L) => { askClan(z, L, x.n); })} />)}
    {rest.length > 3 && <button data-do="more-clans" onClick={() => setAll(!all)} style={{ ...box(false), marginTop: 6 }}>{all ? "Show fewer clans" : "Show " + (rest.length - 3) + " more clans"}</button>}
    <p style={{ color: T.dim }}>{c.age < 16 ? "You can ask from sixteen years old." : c.ryo < CAMP_COST ? "You need " + money(CAMP_COST) + " to ask somebody." : !people ? "You have no time for people left this year." : "Asking takes 1 People action."}</p>
    <H n={2} t="Place" s={c.camp ? "Your camp is in " + (/^Land/.test(c.camp.land) ? "the " : "") + c.camp.land + "." : "Only one village fits into each of these countries. You can also name a place yourself."} />
    {!c.camp && <><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{free.map((k) => <button key={k} data-place-for={k} aria-pressed={spot === k} onClick={() => setSpot(k)} style={{ ...box(spot === k), flex: "1 1 200px" }}><b style={{ fontFamily: SERIF }}>{SPOTS[k][0]}</b><br /><span style={{ color: T.soft }}>{WEATHER[k]}</span></button>)}<button data-place-for="own" aria-pressed={own} onClick={() => setSpot("own")} style={{ ...box(own), flex: "1 1 200px" }}><b style={{ fontFamily: SERIF }}>Another Place</b><br /><span style={{ color: T.soft }}>You write down its name.</span></button></div>
      {own && <input value={land} onChange={(e) => setLand(e.target.value.slice(0, 30))} aria-label="Name of the country" placeholder="Name of the country, such as Ash" className="w-full px-3 py-2 outline-none" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text, borderRadius: "var(--rad, 8px)", marginTop: 8 }} />}
      <button data-do="camp" disabled={!!block || !spot || (own && !land.trim())} onClick={() => commit((z, L) => { const t = land.trim().replace(/[^A-Za-z'\- ]/g, ""); startCamp(z, L, own ? null : spot, /^land/i.test(t) ? t : "Land of " + t.charAt(0).toUpperCase() + t.slice(1)); })} style={{ ...box(false), marginTop: 10, fontWeight: 700, background: !block && spot ? T.gold : T.panel2, color: !block && spot ? onGold() : T.dim }}>Put up the first tents, {money(CAMP_COST)}</button><p style={{ color: T.dim }}>{block || (!spot ? "Choose a place first." : life ? "People there have a way of life of their own, which you can take over." : "")}</p></>}

    {c.camp && <><H n={3} t="Building" s={"Every clan that is with you finishes one part a year. You can add up to two parts yourself: 1 People action and " + money(WORK_COST) + " each."} />{Object.entries(WORKS).map(([k, w]) => <Row key={k} label={w[0]} sub={w[1]} right={c.camp.w[k] + " of " + STEPS + " finished"} disabled={!!workBlock(c, k)} onClick={() => commit((z, L) => { workCamp(z, L, k); })} />)}{Object.keys(WORKS).every((k) => workBlock(c, k) && c.camp.w[k] < STEPS) && <p style={{ color: T.dim }}>{workBlock(c, Object.keys(WORKS).find((k) => c.camp.w[k] < STEPS))}.</p>}
      <H n={4} t="Way of Life and Buildings" s="The clans bring their customs with them. Whose way of life the village takes over decides about clothes, first names, food and festivals, and about how people build." />
      <div role="radiogroup" aria-label="Way of life" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>{lives.map((l) => <button key={l.v} role="radio" data-life={l.v} aria-checked={like === l.v} onClick={() => commit((z) => { z.camp.like = l.v; })} style={{ ...box(like === l.v), flex: "1 1 200px" }}><b style={{ fontFamily: SERIF }}>As in {nameOf(l.v)}</b><br /><span style={{ color: T.soft }}>Known to {l.who.slice(0, 3).join(", ")}</span></button>)}</div>
      <BuildStyle like={like} name={nameOf(like)} spot={c.camp.spot} built={c.camp.built} put={(built) => commit((z) => { z.camp.built = mendBuilt(built) || undefined; })} accent={T.gold} />
      <details style={{ marginTop: 10 }}><summary style={{ color: T.gold, cursor: "pointer" }}>What life is like there</summary><Culture vid={like} name={nameOf(like)} accent={T.gold} short /></details>
      <H n={5} t="The Mark" s="It is on every headband of the village." /><EmblemPick of={SIGNS} value={c.camp.sign || "sun"} put={(k) => commit((z) => { z.camp.sign = k; })} draw={(k, n) => <Sign k={k} col={T.gold} size={n} />} col={T.gold} attr="data-sign" />
      <H n={6} t="Founding" s="You choose the name. The leader of the village is called after it." /><input value={vName} onChange={(e) => setVName(e.target.value.slice(0, 20))} aria-label="Name of the village" placeholder="Name of the village, such as Tsuki" className="w-full px-3 py-2 outline-none" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text, borderRadius: "var(--rad, 8px)" }} /><NameIdeas k="village" now={base + "gakure"} ideas={(n) => villageIdeas({ spot: c.camp.spot, cares: (CULTURE[like] || {}).cares, sign: c.camp.sign || "sun", bias: (c.natures || [])[0], seed: c.birthYear, ...founders(c) }, n, VILLAGES.map((v) => v.name))} pick={(x) => setVName(x.name.replace(/gakure$/, ""))} />{base && <p style={{ color: T.gold }}>{base}gakure, in {/^Land/.test(c.camp.land) ? "the " : ""}{c.camp.land}. You are the First {base}kage.</p>}
      <button data-do="found-village" disabled={!ready} onClick={foundVillage} style={{ ...box(false), marginTop: 8, fontWeight: 700, width: "100%", textAlign: "center", background: ready ? T.gold : T.panel2, color: ready ? onGold() : T.dim }}>Found the village</button><p style={{ color: T.dim }}>{ready ? "" : !vName.trim() && list.every(([ok]) => ok) ? "It needs a name." : "What is missing is on the list at the top."}</p></>}
  </Modal>;
}
