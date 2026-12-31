/* screens/death */
import { lineOf } from "../systems/lived.js";
import React from "react";
import { LastWords } from "./lastWords.jsx";
import { HintLayer } from "../ui/hints.jsx";
import { NewStyles } from "../ui/styles.jsx";
import { SERIF, T, THEME, UI } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { vName2 } from "../world/incidents.js";
import { kageTitleFor } from "../world/village.js";
import { money } from "../core/helpers.js";
import { EraArt, ON, card } from "../ui/art.jsx";
import { Row } from "../ui/pieces.jsx";
import { PreStyle, Scenery } from "../next/pre.jsx";
import { Farewell, Lab } from "./farewell.jsx";
import { Reckoning } from "./reckoning.jsx";
import { grade } from "../core/grades.js";
import { TRAITS } from "../data/gifts.js";

export function deadScreen(game) {
  const { chakraCanvas, dropSheet, engineOn, c, accent, watchOut, nextGeneration, namedHeir,
    setWatchSkip, motion, watchTheWorld, watchSkip, setWatchAll, watchAll, setWatchOut, playRelative, setScreen,
    setPreview, setC, setLog, setBt, setQuest } = game;
  const kids = (c.kids || []).map((k, i) => [k, i]).filter(([k]) => !k.dead && k.alive !== false);
  return (
    <div style={{ background: THEME.light ? T.bg : "#04050a", color: T.text, minHeight: "100dvh", fontFamily: UI, position: "relative", overflow: "hidden" }} className={game.next ? "pre-new pre-end" : "p-4 sm:p-8"}>
      {game.next ? <><PreStyle /><div className="pe-back"><Scenery c={c} /></div></> : chakraCanvas}
      {dropSheet}
      <NewStyles accent={T.gold} />
      <HintLayer />
      {!engineOn && !game.next && <div style={{ position: "fixed", inset: 0, zIndex: 0, opacity: .5 }}><EraArt era={c.era} height="100%" dim /></div>}
      {!engineOn && !game.next && <div style={{ position: "fixed", inset: 0, zIndex: 0, background: THEME.light ? "linear-gradient(180deg, " + T.bg + "cc, " + T.bg + " 60%)" : "linear-gradient(180deg, rgba(4,5,10,.75), #04050a 70%)" }} />}
      <style>{"@keyframes slCredit { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } } .sl-credit { opacity: 0; animation: slCredit .7s ease-out forwards; } @media (prefers-reduced-motion: reduce) { .sl-credit { opacity: 1; animation: none; } }"}</style>
      {game.next ? null : <div className="sl-grain" style={{ position: "fixed", inset: 0, zIndex: 0, opacity: .5 }} />}
      <div className="mx-auto sl-rise fw-page" style={{ position: "relative", zIndex: 1 }}>
        <Farewell game={game} />
        <div className="fw-after"><div>
        <Lab>Last words and legacy</Lab>
        <LastWords game={game} />
        <Reckoning game={game} heirs={!!(c.vil || c.kids.length)} />
        </div><div>
        <Lab id="fw-next">Who Comes Next</Lab>
        {c.vil && (() => {
          const nh = namedHeir(c), succ = c.line && c.line[c.village] && c.line[c.village].current, title = kageTitleFor(c.vil, c.vil.gen + 1);
          return <div style={{ ...card, borderLeft: "3px solid " + (nh ? T.gold : T.line) }} className="p-4 mb-3" data-next="seat">
            <h3 className="fw-next" style={{ color: nh ? T.gold : T.text }}>{nh ? nh.name + ", " + title + " of " + c.vil.name : "Nobody of yours leads " + c.vil.name}</h3>
            {nh ? <><p className="fw-say" style={{ color: T.soft }}>The council chose {nh.name}: {nh.how}. The village stays as you left it, with its council, its buildings, its alliances, {money(c.vil.treasury)} in the treasury and {c.vil.shinobi} shinobi.</p>
              <button onClick={() => nextGeneration(null)} style={{ background: T.gold, color: ON(), borderRadius: "var(--rad, 8px)" }} className="w-full py-3 font-bold sl-ab">Play on as {nh.name}</button></>
              : <p className="fw-say" style={{ color: T.soft }}>You had named no successor, and had no apprentice and no child old enough to serve. The council gave the seat to {succ && !succ.player ? succ.name : "one of the Jonin"}.</p>}</div>;
        })()}
        {kids.length > 0 && <div style={{ ...card, borderLeft: "3px solid " + T.gold }} className="p-4 mb-3" data-next="child">
          <h3 className="fw-next" style={{ color: T.gold }}>{kids.length === 1 ? "Your child" : "One of your children"}</h3>
          <p className="fw-say" style={{ color: T.soft }}>They start with {[c.clan !== "Civilian-born" ? "your clan" : null, c.house ? "your house" : null].filter(Boolean).map((x) => x + ", ").join("")}{money(Math.round(c.ryo * 0.35) + 50000)} and what you taught them. {c.vil ? "They do not get your rank or your seat." : "They do not get your rank."}</p>
          {kids.map(([k, i]) => <Row key={i} label={k.name} sub={"Age " + k.age + ", power " + grade(k.pw || 0) + (k.age >= 13 ? ". " + lineOf(c, k).replace(/\.$/, "") : "") + (k.gift && k.gift.traits.length ? ". " + k.gift.traits.map((q) => TRAITS[q.id].n).join(", ") : "") + (k.trained ? ". Taught by you for " + k.trained + (k.trained === 1 ? " year" : " years") : "")} right="Play on" onClick={() => nextGeneration(k.name, i)} tone={T.gold} />)}</div>}
        {!kids.length && !c.vil && <div style={{ ...card, borderLeft: "3px solid " + accent }} className="p-4 mb-3" data-next="relative">
          <h3 className="fw-next" style={{ color: accent }}>A relative</h3><p className="fw-say" style={{ color: T.soft }}>You left no children. A niece or nephew carries the family name, and starts with what that name is worth.</p>
          <button onClick={() => playRelative()} style={{ background: accent, color: ON(), borderRadius: "var(--rad, 8px)" }} className="w-full py-3 font-bold sl-ab">Play on as a relative</button></div>}
        <details className="fw-all sl-continues" data-watch open={!!watchOut}><summary style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}>What happens without you<span style={{ color: T.dim }}>Watch the next 10, 25 or 50 years. Nothing in it counts for whoever plays on</span></summary><div className="p-4">
          {!watchOut && <div className="fw-watch">{[[10, "What happens next"], [25, "How your family and your students turn out"], [50, "What people who never met you say about you"]].map(([n, t]) => <button key={n} data-years={n} onClick={() => { setWatchSkip(motion === "reduced"); watchTheWorld(n); }} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}><b>{n} years</b><span style={{ color: T.dim }}>{t}</span></button>)}</div>}
          {watchOut && <>
            <p className="fw-say" style={{ color: T.dim }}>{AH(c.year)} to {AH(watchOut.year)}. This is one way it could go. If you play on, other things will happen.</p>
            <ol className="fw-years">{!watchOut.personal.length && <li style={{ color: T.soft }}>Nothing in these years had anything to do with you or your family.</li>}
              {watchOut.personal.slice(0, 40).map((x, i) => <li key={x.id} className={watchSkip ? "" : "sl-credit"} style={watchSkip ? {} : { animationDelay: (i * 0.4) + "s" }}><i style={{ color: T.gold }}>{x.y - c.year} {x.y - c.year === 1 ? "year" : "years"} later</i><span style={{ color: T.text, fontFamily: SERIF }}>{x.txt}</span></li>)}</ol>
            <div className="flex gap-3 flex-wrap mt-2">
              {!watchSkip && watchOut.personal.length > 3 && <button onClick={() => setWatchSkip(true)} style={{ color: T.soft, fontSize: 13 }} className="font-semibold">Show all at once</button>}
              <button onClick={() => setWatchAll((v) => !v)} style={{ color: T.soft, fontSize: 13 }}>{watchAll ? "Hide the rest" : "Everything else that happened"} ({watchOut.entries.length})</button>
              <button onClick={() => setWatchOut(null)} style={{ color: T.soft, fontSize: 13 }}>Another number of years</button>
            </div>
            {watchAll && <div style={{ maxHeight: 300, overflowY: "auto", marginTop: 8 }} className="pr-1">
              {watchOut.entries.map((x) => <div key={x.id} style={{ color: x.big ? T.text : T.soft, fontSize: 14, lineHeight: 1.45 }} className="mb-1"><span style={{ color: T.dim, fontSize: 12.5 }}>{x.y} AH</span> {x.txt}</div>)}
              <div style={{ color: T.dim, fontSize: 13, marginTop: 8 }} className="font-bold">Who leads the villages in {AH(watchOut.year)}</div>
              <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }}>{watchOut.seats.map((sx) => vName2(sx.vid) + ": " + (sx.name || "nobody")).join(", ")}</div></div>}</>}
        </div></details>
        </div></div>
        <button data-do="title" onClick={() => game.toTitle()} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line, borderRadius: "var(--rad, 8px)" }} className="w-full py-3 font-bold">Main menu<span style={{ display: "block", fontWeight: 400, fontSize: 12.5, opacity: .8 }}>Start somebody new, or go back to another life. This one is kept until you delete it.</span></button>
      </div>
    </div>
  );
}
