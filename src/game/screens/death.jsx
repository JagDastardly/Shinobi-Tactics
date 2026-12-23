/* screens/death */
import React from "react";
import { LastWords } from "./lastWords.jsx";
import { HintLayer } from "../ui/hints.jsx";
import { NewStyles } from "../ui/styles.jsx";
import { SERIF, T, UI } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { FAMILY_TAGS, lifeRecord } from "../world/chronicle.js";
import { impactOf } from "../world/consequences.js";
import { legacyStats } from "../world/memory.js";
import { commandDoctrine } from "../war/warroom.js";
import { philName, repOf } from "../world/legacy.js";
import { vName2 } from "../world/incidents.js";
import { kageTitleFor } from "../world/village.js";
import { money, power } from "../core/helpers.js";
import { Chip, EraArt, ON, card, glass } from "../ui/art.jsx";
import { Row } from "../ui/pieces.jsx";
import { Reckoning } from "./reckoning.jsx";
import { grade } from "../core/grades.js";
import { TRAITS } from "../data/gifts.js";

export function deadScreen(game) {
  const { chakraCanvas, dropSheet, engineOn, c, Headband, accent, skin, V, watchOut, nextGeneration, namedHeir,
    setWatchSkip, motion, watchTheWorld, watchSkip, setWatchAll, watchAll, setWatchOut, playRelative, setScreen,
    setPreview, setC, setLog, setBt, setQuest } = game;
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
        <div className="flex items-center gap-4 mb-6">
          <Headband slashed={c.rogue} />
          <div>
            <div style={{ color: accent, letterSpacing: ".34em", fontSize: 12, fontWeight: 700 }}>THE MISSION ENDS</div>
            <h1 style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1, letterSpacing: "-.02em", textShadow: "0 0 50px " + skin.glow }} className="font-bold">{c.name}</h1>
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em", marginTop: 4 }}>{AH(c.birthYear)} to {AH(c.year)} · {c.age} YEARS</div>
          </div>
        </div>
        <div style={{ ...card, borderLeft: "3px solid " + accent }} className="p-5 mb-4">
          <p style={{ fontFamily: SERIF }} className="text-base mb-4">{c.name} {c.cause} at the age of {c.age}, having reached the rank of {c.rankName}{c.founded ? ", founder of " + c.founded.name : c.rogue ? ", hunted to the end" : " of " + V.name}.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            {[["Final rank", c.rankName], ["Power", grade(power(c))], ["Missions", c.missions], ["Battles won", c.wins], ["Kills", c.kills], ["Jutsu", c.jutsu.length], ["Clan", c.clan], ["Nature", c.natures.join(", ") || "None"], ["Wealth", money(c.ryo)]].map(([l, v2]) => (
              <div key={l}><div style={{ color: T.dim }} className="text-xs">{l}</div><div className="font-semibold">{v2}</div></div>
            ))}
          </div>
          {c.titles.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{c.titles.map((t, i) => <Chip key={i} col={T.gold}>{t}</Chip>)}</div>}
          {c.jutsu.length > 0 && (
            <div style={{ ...glass(T.gold), marginTop: 16 }} className="p-3.5">
              <div style={{ color: T.gold, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-1.5">ESTATE AND LEGACY</div>
              <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13, lineHeight: 1.5 }}>
                {c.jutsu.length} technique{c.jutsu.length === 1 ? "" : "s"}, written down in your own hand.
                Whoever takes up the line after you is taught the best of them outright and can work through the rest off your notes in about half the time it took you.
                {c.legacy && c.legacy.from ? " " + c.legacy.from + "'s notes are in there too. The archive grows." : ""}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.jutsu.slice(0, 14).map((j, i) => <span key={i} data-skill={j}><Chip col={T.soft}>{j}</Chip></span>)}
                {c.jutsu.length > 14 ? <Chip col={T.dim}>and {c.jutsu.length - 14} more</Chip> : null}
              </div>
            </div>
          )}
          {(() => {
            const alive = c.kids.filter((k) => !k.dead);
            const gone = c.kids.filter((k) => k.dead);
            if (!c.kids.length) return null;
            return (
              <div style={{ color: T.dim, fontFamily: SERIF }} className="mt-4 text-sm">
                {alive.length ? "Survived by " + alive.map((k) => k.name + " (" + k.age + ")").join(", ") + "." : "No children outlived you."}
                {gone.length ? " You buried " + gone.map((k) => k.name + " (" + k.diedAt + ")").join(", ") + "." : ""}
              </div>
            );
          })()}
          {(() => {
            const a = lifeRecord(c);
            return (
              <div style={{ ...glass(T.gold), marginTop: 16 }} className="p-3.5">
                <div className="flex justify-between items-baseline gap-2">
                  <div style={{ color: T.gold, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">{c.name.toUpperCase()}, HISTORICAL RECORD</div>
                  <div style={{ color: T.gold, letterSpacing: ".14em", fontSize: 12 }} className="font-bold">IMPACT: {a.impact.toUpperCase()}</div>
                </div>
                <div className="grid gap-x-4 gap-y-0.5 mt-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", fontSize: 12 }}>
                  {[["Born", AH(a.born)], ["Village", a.village], ["Clan", a.clan], ["Rank achieved", a.rank], ["Wars fought in", a.wars], ["Students", a.students], ["Children", a.children], ["Major rulings", a.rulings]].map(([k2, v2]) => (
                    <div key={k2} className="flex justify-between gap-2" style={{ borderBottom: "1px dotted " + T.line, padding: "2px 0" }}><span style={{ color: T.dim }}>{k2}</span><span style={{ textAlign: "right" }}>{v2}</span></div>
                  ))}
                </div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13, marginTop: 8 }}><b>Known for:</b> {a.knownFor}. <b>Cause of death:</b> {a.cause}.</div>
                {a.tags.length > 0 && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 4 }}>Whoever carries the name next inherits it as {a.tags.map((t) => (FAMILY_TAGS[t] || { n: t }).n.toLowerCase()).join(", ")}.</div>}
              </div>
            );
          })()}
          {(() => {
            const pn = philName(c); const rp = repOf(c, c.name, lifeRecord(c), c);
            return (
              <div style={{ ...glass(T.gold), marginTop: 16 }} className="p-3.5 sl-history-sees">
                <div style={{ color: T.gold, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">REPUTATION</div>
                <div style={{ fontFamily: SERIF, fontSize: 18, marginTop: 3 }} className="font-bold">{pn.n === "No philosophy" ? "No philosophy anybody could name" : "Historians will call it " + pn.n}</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{pn.d}</div>
                <div className="grid gap-2 mt-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
                  {[["WHAT YOU WERE", rp.actual], ["WHAT PEOPLE SAY", rp.pub], ["THE OFFICIAL LINE", rp.off], ["THE FAMILY WILL SAY", rp.fam]].map(([h2, t2]) => <div key={h2}><div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">{h2}</div><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{t2}</div></div>)}
                </div>
                <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 6 }}>Somewhere, forty to eighty years from now, somebody will open a box of your papers.</div>
              </div>
            );
          })()}
          {c.command && c.command.wars > 0 && (() => {
            const C = c.command; const dct = commandDoctrine(C);
            return (
              <div style={{ ...glass(T.blood), marginTop: 16 }} className="p-3.5 sl-command-rec">
                <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">YOUR COMMAND</div>
                <div className="grid gap-x-4 gap-y-0.5 mt-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", fontSize: 12.5 }}>
                  {[["Wars commanded", C.wars], ["Battles", C.battles || 0], ["Victories", C.wins || 0], ["Defeats", C.defeats || 0], ["Peace settlements", C.peaces || 0], ["Generals lost", C.lost || 0], ["Major operations", C.ops || 0]].map(([k2, v2]) => <div key={k2} className="flex justify-between gap-2" style={{ borderBottom: "1px dotted " + T.line, padding: "2px 0" }}><span style={{ color: T.dim }}>{k2}</span><span>{v2}</span></div>)}
                </div>
                {dct && <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13, marginTop: 8 }}>Historians will call it <b style={{ color: T.gold }}>{dct.n}</b>: a doctrine that {dct.d}.</div>}
              </div>
            );
          })()}
          {(() => {
            const ls = legacyStats(c, c.name, watchOut && watchOut.clone ? watchOut.clone : null);
            const lsW = watchOut ? watchOut.legacy : null;
            const L2 = lsW || ls;
            return (
              <div style={{ ...glass(T.gold), marginTop: 16 }} className="p-3.5 sl-because">
                <div style={{ color: T.gold, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">CONSEQUENCES{lsW ? " \u00b7 " + watchOut.years + " YEARS ON" : ""}</div>
                <div className="grid gap-x-4 gap-y-0.5 mt-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", fontSize: 12.5 }}>
                  {[["You directly changed", L2.direct + " events"], ["Your actions indirectly caused", L2.indirect + " events"], ["Your family influenced", L2.family + " events"], ["Your students influenced", L2.students + " events"], ["Your longest-running consequence", L2.longest ? L2.longest + " years" : "none yet"]].map(([k2, v2]) => (
                    <div key={k2} className="flex justify-between gap-2" style={{ borderBottom: "1px dotted " + T.line, padding: "2px 0" }}><span style={{ color: T.dim }}>{k2}</span><span style={{ textAlign: "right", color: T.text }}>{v2}</span></div>
                  ))}
                </div>
                {L2.line && <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13, marginTop: 8, fontStyle: "italic" }}>{L2.line}</div>}
              </div>
            );
          })()}
          {(() => {
            const im = impactOf(c, c.name);
            const vd = (c.vendettas || []).filter((v) => !v.ended);
            const pub = (c.secrets || []).filter((x) => x.fate === "published").length;
            return (
              <div style={{ ...glass(accent), marginTop: 16 }} className="p-3.5 sl-legacy">
                <div style={{ color: accent, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">YOUR MARK ON THE WORLD</div>
                <div style={{ fontFamily: SERIF, fontSize: 22, lineHeight: 1.15, marginTop: 4 }} className="font-bold">Your decisions affected {im.total} recorded event{im.total === 1 ? "" : "s"}.</div>
                <div style={{ color: T.dim, fontSize: 12, marginTop: 2 }}>{im.direct} you did yourself · {im.led} that followed from them{vd.length ? " · " + vd.length + " feud" + (vd.length === 1 ? "" : "s") + " left to your heirs" : ""}{pub ? " · " + pub + " secret" + (pub === 1 ? "" : "s") + " you made public" : ""}</div>
                {im.conseq.length > 0 && (
                  <div className="mt-2">
                    <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold mb-1">YOUR EFFECT ON THE WORLD</div>
                    {im.conseq.map((x) => <div key={x.id} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-0.5"><span style={{ color: T.dim, fontSize: 12 }}>{x.y} AH</span> {x.txt}</div>)}
                  </div>
                )}
              </div>
            );
          })()}
          {c.lineage && c.lineage.length > 0 && (
            <div className="mt-4">
              <div style={{ color: T.dim }} className="text-xs mb-1">LINEAGE</div>
              {c.lineage.map((h, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF }} className="text-xs">{h.name}: {h.title}, died at {h.died}</div>)}
            </div>
          )}
        </div>
        <Reckoning game={game} heirs={!!(c.vil || c.kids.length)} />
        <LastWords game={game} />
        {!c.vil && c.kids.length > 0 && (
          <div style={{ ...card, borderLeft: "3px solid " + T.gold }} className="p-4 mb-3">
            <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">THE NEXT GENERATION</div>
            <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">
              You left {c.kids.length === 1 ? "a child": c.kids.length + " children"} behind. Pick one and carry the name on. they inherit your clan, a share of your strength, {money(Math.round(c.ryo * 0.35) + 50000)}, and every year you spent training them.
            </p>
            {c.kids.map((k, i) => (
              <Row key={i} label={k.name} sub={"Age " + k.age + " · power " + grade(k.pw || 0) + (k.gift && k.gift.traits.length ? " · " + k.gift.traits.map((q) => TRAITS[q.id].n).join(", ") : "") + (k.trained ? " · you trained them " + k.trained + " year" + (k.trained === 1 ? "" : "s") : " · you never trained them")}
                right="Play on" onClick={() => nextGeneration(k.name, i)} tone={T.gold} />
            ))}
          </div>
        )}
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
        {c.kids && c.kids.length > 0 && (
          <div style={{ ...card, borderLeft: "3px solid " + accent }} className="p-4 mb-3">
            <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">YOUR BLOOD</div>
            <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">
              {c.kids[0].name} is {c.kids[0].age}. They inherit your name, your house and whatever runs in your blood, but not your rank or your seat. Those have to be earned again.
            </p>
            <button onClick={() => nextGeneration(c.kids[0].name, 0)} style={{ background: accent, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold sl-ab">
              Play on as {c.kids[0].name}
            </button>
          </div>
        )}
        <div style={{ ...card, borderLeft: "3px solid " + T.gold }} className="p-4 mb-3 sl-continues">
          <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">THE WORLD CONTINUES</div>
          <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">It does not stop because you did. Wars you started are still running, feuds you began are still burning, and somebody is already sitting in a chair you wanted.</p>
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
        {!c.kids.length && !c.vil && (
          <div style={{ ...card, borderLeft: "3px solid " + accent }} className="p-4 mb-3">
            <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">ENTER THE FAMILY</div>
            <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">You left no children. The family is bigger than you were: there is a niece or nephew who carries the name, and everything the name carries.</p>
            <button onClick={() => playRelative()} style={{ background: accent, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold sl-ab">Play on as a relative</button>
          </div>
        )}
        <button data-do="title" onClick={() => game.toTitle()} style={{ background: c.vil ? T.panel2 : accent, color: c.vil ? T.text : "#0b0d11", border: "1px solid " + T.line, borderRadius: 8 }} className="w-full py-3 font-bold">Main menu<span style={{ display: "block", fontWeight: 400, fontSize: 12.5, opacity: .8 }}>Start somebody new, or go back to another life. This one is kept until you delete it.</span></button>
      </div>
    </div>
  );
}
