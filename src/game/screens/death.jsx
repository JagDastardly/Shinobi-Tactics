/* screens/death */
import React from "react";
import { LastWords } from "./lastWords.jsx";
import { HintLayer } from "../ui/hints.jsx";
import { NewStyles } from "../ui/styles.jsx";
import { SERIF, T, UI } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { vName2 } from "../world/incidents.js";
import { kageTitleFor } from "../world/village.js";
import { money } from "../core/helpers.js";
import { EraArt, ON, card } from "../ui/art.jsx";
import { Row } from "../ui/pieces.jsx";
import { Farewell } from "./farewell.jsx";
import { LifeRecord } from "./record.jsx";
import { Reckoning } from "./reckoning.jsx";
import { grade } from "../core/grades.js";
import { TRAITS } from "../data/gifts.js";

export function deadScreen(game) {
  const { chakraCanvas, dropSheet, engineOn, c, accent, watchOut, nextGeneration, namedHeir,
    setWatchSkip, motion, watchTheWorld, watchSkip, setWatchAll, watchAll, setWatchOut, playRelative, setScreen,
    setPreview, setC, setLog, setBt, setQuest } = game;
  const kids = (c.kids || []).map((k, i) => [k, i]).filter(([k]) => !k.dead && k.alive !== false);
  return (
    <div style={{ background: "#04050a", color: T.text, minHeight: "100dvh", fontFamily: UI, position: "relative", overflow: "hidden" }} className="p-4 sm:p-8">
      {chakraCanvas}
      {dropSheet}
      <NewStyles accent={T.gold} />
      <HintLayer />
      {!engineOn && <div style={{ position: "fixed", inset: 0, zIndex: 0, opacity: .5 }}><EraArt era={c.era} height="100%" dim /></div>}
      {!engineOn && <div style={{ position: "fixed", inset: 0, zIndex: 0, background: "linear-gradient(180deg, rgba(4,5,10,.75), #04050a 70%)" }} />}
      <style>{"@keyframes slCredit { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } } .sl-credit { opacity: 0; animation: slCredit .7s ease-out forwards; } @media (prefers-reduced-motion: reduce) { .sl-credit { opacity: 1; animation: none; } }"}</style>
      <div className="sl-grain" style={{ position: "fixed", inset: 0, zIndex: 0, opacity: .5 }} />
      <div className="max-w-2xl mx-auto sl-rise" style={{ position: "relative", zIndex: 1 }}>
        <Farewell game={game} />
        <LastWords game={game} />
        <Reckoning game={game} heirs={!!(c.vil || c.kids.length)} />
        {c.vil && (() => {
          const nh = namedHeir(c);
          const succ = c.line && c.line[c.village] && c.line[c.village].current;
          return (
            <div style={{ ...card, borderLeft: "3px solid " + (nh ? T.gold : T.line) }} className="p-4 mb-3">
              <div style={{ color: nh ? T.gold : T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">
                {nh ? "THE LINE CONTINUES" : "THE SEAT PASSES ON"}
              </div>
              {nh ? (
                <>
                  <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">
                    {c.vil.name} outlived you, and the council turned to {nh.name}: {nh.how}. They take the hat as {kageTitleFor(c.vil, c.vil.gen + 1)} and inherit the village exactly as you left it: the council, the buildings, the alliances, {money(c.vil.treasury)} in the treasury and {c.vil.shinobi} shinobi on the rolls.
                  </p>
                  <button onClick={() => nextGeneration(null)} style={{ background: T.gold, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold sl-ab">
                    Play on as {nh.name}
                  </button>
                </>
              ) : (
                <>
                  <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">
                    {c.vil.name} outlived you and you left nobody behind for it. You named no successor, took no apprentice and raised no child old enough to serve, so the council chose on its own and gave the hat to {succ && !succ.player ? succ.name: "somebody from the jonin rolls"}, a name you never had reason to learn.
                  </p>
                  <p style={{ fontFamily: SERIF, color: T.dim }} className="text-xs mb-3">
                    Name a successor, take an apprentice, or raise a child past sixteen, and the seat stays in hands you chose.
                  </p>
                </>
              )}
            </div>
          );
        })()}
        {kids.length > 0 && (
          <div style={{ ...card, borderLeft: "3px solid " + T.gold }} className="p-4 mb-3">
            <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">PLAY ON AS YOUR CHILD</div>
            <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">They start with {[c.clan !== "Civilian-born" ? "your clan" : null, c.house ? "your house" : null].filter(Boolean).map((x) => x + ", ").join("")}{money(Math.round(c.ryo * 0.35) + 50000)} and whatever you taught them. {c.vil ? "They do not get your rank or your seat." : "They do not get your rank."}</p>
            {kids.map(([k, i]) => (
              <Row key={i} label={k.name} sub={"Age " + k.age + ", power " + grade(k.pw || 0) + (k.gift && k.gift.traits.length ? ". " + k.gift.traits.map((q) => TRAITS[q.id].n).join(", ") : "") + (k.trained ? ". Taught by you for " + k.trained + (k.trained === 1 ? " year" : " years") : "")}
                right="Play on" onClick={() => nextGeneration(k.name, i)} tone={T.gold} />
            ))}
          </div>
        )}
        <div style={{ ...card, borderLeft: "3px solid " + T.gold }} className="p-4 mb-3 sl-continues">
          <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">THE WORLD CONTINUES</div>
          <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">See what happens to the people and places you knew. This changes nothing for whoever plays on.</p>
          {!watchOut && (
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => { setWatchSkip(motion === "reduced"); watchTheWorld(10); }} style={{ background: T.panel2, border: "1px solid " + T.gold + "88", color: T.gold, borderRadius: 8 }} className="px-3 py-2 text-sm font-bold">Watch 10 years</button>
              <button onClick={() => { setWatchSkip(motion === "reduced"); watchTheWorld(25); }} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-2 text-sm font-bold">Watch 25 years</button>
              <button onClick={() => { setWatchSkip(motion === "reduced"); watchTheWorld(50); }} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-2 text-sm font-bold">Watch 50 years</button>
            </div>
          )}
          {!watchOut && <div style={{ color: T.dim, fontSize: 12, marginTop: 6 }}>Ten years shows what happens next. Twenty-five, your family and students grown. Fifty, your life becoming history.</div>}
          {watchOut && (
            <>
              <div style={{ color: T.dim, fontSize: 12, marginBottom: 8 }}>{AH(c.year)} to {AH(watchOut.year)}, without you. One way it could go; your heir lives the real one.</div>
              <div className="sl-credits" style={{ textAlign: "center", maxHeight: 420, overflowY: "auto", padding: "4px 0 10px" }}>
                {!watchOut.personal.length && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 13 }}>Nothing that touched your name. The world went on as if you had never been in it, which is the other way a life ends.</div>}
                {watchOut.personal.slice(0, 40).map((x, i) => (
                  <div key={x.id} className={watchSkip ? "" : "sl-credit"} style={watchSkip ? {} : { animationDelay: (i * 0.55) + "s" }}>
                    {i > 0 && <div style={{ color: T.gold, opacity: .55, fontSize: 12, lineHeight: "18px" }}>{"\u2193"}</div>}
                    <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".3em", fontWeight: 800 }}>YEAR +{x.y - c.year} · {x.y} AH</div>
                    <div style={{ color: T.text, fontFamily: SERIF, fontSize: 14, lineHeight: 1.4, maxWidth: 520, margin: "2px auto 0" }}>{x.txt}</div>
                  </div>
                ))}
                <div className={watchSkip ? "" : "sl-credit"} style={watchSkip ? { marginTop: 18 } : { marginTop: 18, animationDelay: (Math.min(40, watchOut.personal.length) * 0.55 + 0.4) + "s" }}>
                  <div style={{ width: 120, height: 1, background: "linear-gradient(90deg, transparent, " + T.gold + ", transparent)", margin: "0 auto 10px" }} />
                  <div style={{ fontFamily: SERIF, fontSize: 22, letterSpacing: ".08em", color: T.gold }} className="font-bold">THE WORLD HAS MOVED ON.</div>
                </div>
              </div>
              <div className="flex gap-3 flex-wrap mt-2">
                {!watchSkip && <button onClick={() => setWatchSkip(true)} style={{ color: T.soft, fontSize: 12 }} className="font-semibold">Skip to the end</button>}
                <button onClick={() => setWatchAll((v) => !v)} style={{ color: T.dim, fontSize: 12 }}>{watchAll ? "Hide" : "Everything else that happened"} ({watchOut.entries.length})</button>
                <button onClick={() => setWatchOut(null)} style={{ color: T.dim, fontSize: 12 }}>close</button>
              </div>
              {watchAll && (
                <div style={{ maxHeight: 300, overflowY: "auto", marginTop: 8 }} className="pr-1">
                  {watchOut.entries.map((x) => <div key={x.id} style={{ color: x.big ? T.text : T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1"><span style={{ color: T.dim, fontSize: 12 }}>{x.y} AH</span> {x.txt}</div>)}
                  <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em", marginTop: 8 }} className="font-bold">THE SEATS, {AH(watchOut.year)}</div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{watchOut.seats.map((sx) => vName2(sx.vid) + ": " + (sx.name || "empty")).join(" · ")}</div>
                </div>
              )}
            </>
          )}
        </div>
        {!kids.length && !c.vil && (
          <div style={{ ...card, borderLeft: "3px solid " + accent }} className="p-4 mb-3">
            <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">ENTER THE FAMILY</div>
            <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">You left no children. The family is bigger than you were: there is a niece or nephew who carries the name, and everything the name carries.</p>
            <button onClick={() => playRelative()} style={{ background: accent, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold sl-ab">Play on as a relative</button>
          </div>
        )}
        <LifeRecord game={game} />
        <button data-do="title" onClick={() => game.toTitle()} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line, borderRadius: 8 }} className="w-full py-3 font-bold">Main menu<span style={{ display: "block", fontWeight: 400, fontSize: 12.5, opacity: .8 }}>Start somebody new, or go back to another life. This one is kept until you delete it.</span></button>
      </div>
    </div>
  );
}
