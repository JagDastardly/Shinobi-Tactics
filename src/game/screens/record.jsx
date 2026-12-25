/* Everything a finished life did, for anybody who wants all of it. The end screen shows the short version (farewell.jsx) and
   keeps this closed. A row that would say nothing, none or 0 is left out */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { AH } from "../world/calendar.js";
import { FAMILY_TAGS, lifeRecord } from "../world/chronicle.js";
import { impactOf } from "../world/consequences.js";
import { legacyStats } from "../world/memory.js";
import { commandDoctrine } from "../war/warroom.js";
import { philName, repOf } from "../world/legacy.js";
import { money, power } from "../core/helpers.js";
import { Chip, glass } from "../ui/art.jsx";
import { grade } from "../core/grades.js";

const some = (rows) => rows.filter(([, v]) => v && v !== "None" && !/^0( |$)|^none yet/.test(String(v)));
export function LifeRecord({ game }) {
  const { c, accent, watchOut } = game;
  return (
    <details className="fw-all" data-record><summary style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}>Historical record<span style={{ color: T.dim }}>Everything that was written down</span></summary>
        <div className="p-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            {some([["Final rank", c.rankName], ["Power", grade(power(c))], ["Missions", c.missions], ["Battles won", c.wins], ["Kills", c.kills], ["Jutsu", c.jutsu.length], ["Clan", c.clan], ["Nature", c.natures.join(", ") || "None"], ["Wealth", money(c.ryo)]]).map(([l, v2]) => (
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
                  {some([["Born", AH(a.born)], ["Village", a.village], ["Clan", a.clan], ["Rank achieved", a.rank], ["Wars fought in", a.wars], ["Students", a.students], ["Children", a.children], ["Major rulings", a.rulings]]).map(([k2, v2]) => (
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
                <div style={{ fontFamily: SERIF, fontSize: 18, marginTop: 3 }} className="font-bold">{pn.n === "No philosophy" ? "No philosophy anybody could name" : "What you believed in: " + pn.n}</div>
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
                  {some([["Wars commanded", C.wars], ["Battles", C.battles || 0], ["Victories", C.wins || 0], ["Defeats", C.defeats || 0], ["Peace settlements", C.peaces || 0], ["Generals lost", C.lost || 0], ["Major operations", C.ops || 0]]).map(([k2, v2]) => <div key={k2} className="flex justify-between gap-2" style={{ borderBottom: "1px dotted " + T.line, padding: "2px 0" }}><span style={{ color: T.dim }}>{k2}</span><span>{v2}</span></div>)}
                </div>
                {dct && <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13, marginTop: 8 }}>How you made war: <b style={{ color: T.gold }}>{dct.n}</b>: a doctrine that {dct.d}.</div>}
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
                  {some([["You directly changed", L2.direct + " events"], ["Your actions indirectly caused", L2.indirect + " events"], ["Your family influenced", L2.family + " events"], ["Your students influenced", L2.students + " events"], ["Your longest-running consequence", L2.longest ? L2.longest + " years" : "none yet"]]).map(([k2, v2]) => (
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
    </details>
  );
}
