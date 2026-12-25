/* modals/world */
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { ERAS, NAMED, NAMED_ERA, eraIndex, eraOf } from "../data/shinobi.js";
import { isDead, namedVillage } from "../world/named.js";
import { AH, TIMELINE, namedAge, lvlOf } from "../world/calendar.js";
import { broadcastOdds, canTalkToThem } from "../actions/training.js";
import { isAkatsukiId, namedRank, steadyAge, vaultKnown, warrantAlive, warrantOf } from "../law/vault.js";
import { AMNESTY_REASONS, IRON } from "../law/scales.js";
import { CHRON_BROWSE, CHRON_CATS, DEEDS, FAMILY_TAGS, REL_WORDS, chronById, familyOf, isAncestor, lifeRecord, relOf } from "../world/chronicle.js";
import { atWarWith, landOf, landTrades } from "../world/lands.js";
import { ORG_RANKS, orgDef, threatOf } from "../world/organisations.js";
import { CAREERS, ageStage } from "../life/wholelife.js";
import { AGENDAS, CHAIN_STAGES, RUMOUR_STATUS, chronAbout, chronChain, familyHistory, subjOf } from "../world/consequences.js";
import { PLACE_STAGES, attitudeOf, currentAgeName, decisionsOf, grudgesOf, saveStory, shortTxt, srcOf, vidOfLand,
  whyFeud, whyMovement, whyPrice, whyProsper } from "../world/memory.js";
import { HUB_GROUP, warLeadOf } from "../life/destinations.js";
import { worldStateOf } from "../world/pulse.js";
import { OCC_MODES, preVillage } from "../war/warroom.js";
import { TEMPER_LINE, liveVillages12, planTraj, planWhere, trustOf } from "../world/minds.js";
import { CREEDS, INST12, KNOW12, POSTS12, instOf, instWhy, knowOf, postHeldBy } from "../world/institutions.js";
import { HIST_BIAS, PHIL_AX, SOFT_KINDS, civilTension, distOf, histReadings, philName, softPower } from "../world/legacy.js";
import { AGELESS, GREAT_WARS, VILLAGE_FOUNDED, cap, eraAtYear, kageWordFor, namedName, namedTitle, villageExists } from "../world/kagelines.js";
import { CAT_COL, MAP_MODES, MAP_POS, ORG_HOME, SECTION_OF, TIMES_SECTIONS, V11_HUBS } from "../world/news.js";
import { joinList, liveFoes } from "../war/greatwars.js";
import { homeName, incidentNames, vName2, annexedLine, isAnnexed } from "../world/incidents.js";
import { LandSign, PaperGrain, PaperWorld, landShape } from "../ui/paperMap.jsx";
import { ORDINALS } from "../world/village.js";
import { cl, maxCK, money } from "../core/helpers.js";
import { AKATSUKI_RINGS, BINGO_TIERS, bookedOf } from "../powers/arts.js";
import { dossier, playerNamedId } from "../world/court.js";
import { historyBeasts, historyEras, historyJutsu, historyLine, historyPeople, historyWars } from "../world/histories.js";
import { Chip, Icon, ON, glass } from "../ui/art.jsx";
import { Modal, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";
import { pageNamed, pageOf } from "../systems/page.js";

export function bingoModal(game) {
  const { modal, c, accent, setModal, pw, clearUi, indictScopeOf, openIndict, openVault, bookAct, setAmnestyFor,
    amnestyFor, huntNamed, setOpenFile, openFile, fileBody } = game;
  return (modal === "bingo" && (() => {
    const ERA = eraOf(c);
    const me = playerNamedId(c);
    /* one entry per name, nobody dead, nobody from an age that has not arrived,
       nobody you have already put down, and never you */
    const ok = (id) => NAMED[id] && id !== me && !c.dead.includes(id) && !(me === "madara" && id === "madaraRe")
      && !(c.defeated || []).includes(NAMED[id].name)
      && (NAMED_ERA[id] === undefined || NAMED_ERA[id] <= eraIndex(c));
    const list = (c.roster || []).concat(ERA.bosses || [])
      .filter((id, i, a) => ok(id) && a.indexOf(id) === i)
      .sort((a2, b2) => lvlOf(c, b2) - lvlOf(c, a2));
    return (
      <Modal wide title="BINGO BOOK" accent={c.rogue ? T.blood : accent} onClose={() => setModal(null)}>
        <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-1">The names that define {ERA.n}. Beat one and spare them, and you may be able to make them teach you.</p>
        <p style={{ color: T.dim }} className="text-xs mb-3">
          {c.rogue ? "As a missing-nin they are hunting you as well. Expect visitors." : "Challenging your own village's names is a duel, not a crime."} Your power: {grade(pw)}.
        </p>
        {!me && (c.bingo || c.epithet) && (
          <div style={{ ...glass(T.blood), borderLeft: "3px solid " + T.blood }} className="p-3 mb-3">
            <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">YOUR OWN ENTRY · {c.bingo || "C"}-RANK</div>
            <div className="flex justify-between items-baseline gap-3">
              <div>
                <div className="text-sm font-bold">{c.name}{c.epithet ? ": " + c.epithet : ""}</div>
                <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-0.5">
                  {cap((BINGO_TIERS.find((t) => t.r === (c.bingo || "C")) || {}).d || "a nuisance with a name")}.
                  {c.bounty ? " Bounty " + money(c.bounty) + (c.bountyLog && c.bountyLog.year === c.year && c.bountyLog.gain ? " (up " + money(c.bountyLog.gain) + " this year)" : "") + "." : ""}
                </div>
              </div>
              <div style={{ color: T.blood, fontSize: 12, whiteSpace: "nowrap" }} className="font-bold">Lvl {grade(pw)}</div>
            </div>
            <div data-page="you" style={{ color: T.soft, fontFamily: SERIF, fontSize: 13.5, lineHeight: 1.5 }} className="mt-2 pt-2">{pageOf(c).map((x) => <p key={x} className="mb-1">{x}</p>)}</div>
          </div>
        )}
        {c.wrongful && (
          <div style={{ ...glass(T.blood), borderLeft: "3px solid " + T.blood }} className="p-3 mb-3">
            <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">YOU ARE WANTED FOR SOMETHING YOU DID NOT DO</div>
            <div style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-2">Listed since {c.wrongful.year} for {c.wrongful.why}. You know, roughly, who did it: {c.wrongful.real}. Hunter-nin do not.</div>
            <Row label="Petition the Iron Scales" sub="Your standing decides how seriously they take it." right="Petition" onClick={() => clearUi("scales")} disabled={c.actions < 1} />
            <Row label="Turn yourself in and stand trial" sub="A tribunal can clear you. It can also not." right="Trial" onClick={() => clearUi("trial")} disabled={c.actions < 1} />
            <Row label="Find the one who did it" sub={"Drag " + c.wrongful.real + " in yourself."} right="Hunt" onClick={() => clearUi("hunt")} disabled={c.actions < 1} tone={T.blood} />
          </div>
        )}
        {me && NAMED[me] && (
          <div style={{ ...glass(T.gold), borderLeft: "3px solid " + T.gold }} className="p-3 mb-3">
            <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">YOUR OWN ENTRY</div>
            <div className="flex justify-between items-baseline gap-3">
              <div>
                <div className="text-sm font-bold">{NAMED[me].name}, you{c.epithet ? ", " + c.epithet: ""}</div>
                <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-0.5">{NAMED[me].desc}</div>
              </div>
              <div style={{ color: T.gold, fontSize: 12, whiteSpace: "nowrap" }} className="font-bold">Lvl {grade(pw)}</div>
            </div>
          </div>
        )}
        {/* the doors out of the book: who can put a name in, and where the living ones go */}
        {(indictScopeOf(c) || (c.vault && c.vault.known) || vaultKnown(c)) && (
          <div className="flex gap-2 flex-wrap mb-3">
            {indictScopeOf(c) && <button onClick={() => openIndict()} style={{ background: T.blood, color: "#fff", borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">{indictScopeOf(c) === "world" ? "Indict a shinobi of the five nations" : "Indict a shinobi of " + homeName(c)}</button>}
            {((c.vault && c.vault.known) || vaultKnown(c)) && <button onClick={() => openVault()} style={{ background: T.panel2, border: "1px solid " + IRON + "66", color: IRON, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold">The Iron Vault</button>}
          </div>
        )}
        {/* names somebody's court put in the book */}
        {bookedOf(c).filter((e) => !e.captured).length > 0 && (
          <>
            <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2">INDICTED</div>
            {bookedOf(c).filter((e) => !e.captured).slice().reverse().map((e, i) => {
              const squad = (c.bookHunts || []).find((h) => h.name === e.name && !h.done);
              const odds = cl(50 + (pw - (e.pw || 60)) * 2.2, 3, 97);
              return (
                <div key={"bk" + i} style={{ background: T.panel2, border: "1px solid " + T.line, borderLeft: "3px solid " + T.blood, borderRadius: 10 }} className="p-3 mb-2">
                  <div className="flex justify-between items-baseline gap-3">
                    <div className="text-sm font-bold">{e.name}{e.kage ? " · " + e.rank : ""}{(c.gone || []).some((x) => x.name === e.name) ? <span data-own style={{ color: T.gold, fontWeight: 400 }}> · once of your squad</span> : null}</div>
                    <div style={{ color: T.blood, fontSize: 12, whiteSpace: "nowrap" }} className="font-bold">{e.tier}-rank</div>
                  </div>
                  <div style={{ color: T.dim, fontSize: 12, marginTop: 2 }}>
                    {e.rank || "Unranked"} {"·"} {e.from ? vName2(e.from) : "no village"}{e.age ? " · age " + e.age : ""}{e.pw ? " · power " + grade(e.pw) : ""}
                  </div>
                  <div style={{ color: T.soft, fontFamily: SERIF }} className="text-xs mt-1">
                    {cap(e.why)}. Listed {e.year} AH by {e.by}. Bounty {money(e.bounty)}.
                  </div>
                  {warrantOf(e) && <div style={{ color: IRON, fontSize: 12, marginTop: 3 }}><b>Warrant: {warrantOf(e).n}.</b> <span style={{ color: T.dim }}>{warrantOf(e).d}</span></div>}
                  {(() => { const th = threatOf(e); const org = e.org && (c.orgs || []).find((o) => o.id === e.org); const ago = e.seen != null ? c.year - e.seen : null; return (
                    <div style={{ color: T.dim, fontSize: 12, marginTop: 3 }}>
                      Threat {th.tier} {"\u00b7"} known locations {e.locs || 1} {"\u00b7"} known allies {e.allies || 0} {"\u00b7"} last sighting {ago == null ? "unknown" : ago === 0 ? "this year" : ago * 12 + " months ago"}{e.loc ? ", " + e.loc : ""} {"\u00b7"} capture difficulty <b style={{ color: th.diff === "Extreme" || th.diff === "Severe" ? T.blood : T.soft }}>{th.diff}</b>
                      {e.alias ? <span> {"\u00b7"} may be living as {"\u201c"}{e.alias}{"\u201d"}</span> : null}{org ? <span> {"\u00b7"} with {org.n}</span> : null}{e.hidden ? <span> {"\u00b7"} hiding among civilians</span> : null}
                    </div>); })()}
                  <div className="flex gap-3 mt-2 flex-wrap" style={{ fontSize: 12 }}>
                    {!warrantAlive(e) && <button onClick={() => bookAct("hunt", e.name)} disabled={c.actions < 1} style={{ color: T.blood }}>hunt them down {"·"} ~{Math.round(odds)}%</button>}
                    <button onClick={() => bookAct("capture", e.name)} disabled={c.actions < 1} style={{ color: IRON }}>take them alive {"→"} the Iron Vault</button>
                    <button onClick={() => bookAct("order", e.name)} disabled={c.actions < 1 || !!squad} style={{ color: squad ? T.dim : T.soft }}>{squad ? "hunter-nin out, " + squad.years + "y" : warrantAlive(e) ? "send hunter-nin to bring them in" : "send the hunter-nin"}</button>
                    {((c.iron && c.iron.seated) || e.by === c.name) && <button onClick={() => setAmnestyFor(amnestyFor && amnestyFor.src === "book" && amnestyFor.name === e.name ? null : { src: "book", name: e.name })} style={{ color: T.gold }}>amnesty</button>}
                  </div>
                  {amnestyFor && amnestyFor.src === "book" && amnestyFor.name === e.name && (
                    <div className="mt-2">
                      <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold mb-1">STRIKE THE PAGE, FOR</div>
                      <div className="flex flex-wrap gap-1.5">
                        {AMNESTY_REASONS.map((r) => <button key={r} onClick={() => bookAct("amnesty", e.name, r)} disabled={c.actions < 1} style={{ background: T.panel2, border: "1px solid " + T.gold + "66", color: T.gold, borderRadius: 99 }} className="px-2.5 py-1 text-xs">{r}</button>)}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-2 mt-4">THE NAMES OF THE AGE</div>
          </>
        )}
        {!list.length && !bookedOf(c).length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Every name in this book is dead, retired, or you.</div>}
        {list.map((id) => {
          const nm = NAMED[id];
          if (!nm) return null;
          const odds = cl(50 + (pw - lvlOf(c, id)) * 2.2, 3, 97);
          const mine = c.akatsuki && AKATSUKI_RINGS.some((r) => r.who === id && !isDead(c, id));
          return (
            <div key={id} className="mb-2">
              <Row label={namedName(c, id) + " · " + namedTitle(c, id) + (mine ? " · your organisation" : "")}
                sub={(namedVillage(id) ? vName2(namedVillage(id)) : isAkatsukiId(id) ? "the Akatsuki" : "no village") + " · " + namedRank(c, id) + " · age " + (AGELESS.includes(id) ? "unknowable" : namedAge(c, id) || steadyAge(c, nm.name, 24, 30, null)) + " · power " + grade(lvlOf(c, id)) + ": " + nm.desc}
                right={mine ? "One of yours" : "Lvl " + grade(lvlOf(c, id)) + " · ~" + Math.round(odds) + "%"}
                onClick={() => huntNamed(id)} disabled={mine || c.actions < 1}
                tone={mine ? null : odds < 25 ? T.blood + "55" : null} />
              <div className="flex gap-3 items-center" style={{ marginTop: -4, marginLeft: 14 }}>
                {!mine && (
                  <button onClick={() => huntNamed(id, true)} disabled={c.actions < 1}
                    style={{ color: T.dim, fontSize: 12 }} className="mb-1">
                    …fight them, but let them live
                  </button>
                )}
                {!mine && (
                  <button onClick={() => huntNamed(id, "capture")} disabled={c.actions < 1}
                    style={{ color: IRON, fontSize: 12 }} className="mb-1">
                    …take them alive {"\u2192"} the Iron Vault
                  </button>
                )}
                <button onClick={() => setOpenFile(openFile === id ? null : id)}
                  style={{ color: openFile === id ? accent : T.dim, fontSize: 12 }} className="mb-1">
                  {openFile === id ? "close the file" : "open the file"}
                </button>
              </div>
              {openFile === id && (() => {
                const f = dossier(c, id);
                if (!f) return null;
                return (
                  <div style={{ ...glass(), marginLeft: 14, marginBottom: 8 }} className="p-3 sl-panel-in">
                    <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1.5">THE WHOLE FILE</div>
                    <div data-page={id} style={{ color: T.soft, fontFamily: SERIF, fontSize: 13.5, lineHeight: 1.5, marginBottom: 6 }}>{[f.desc].concat(pageNamed(c, id)).map((x) => <p key={x} className="mb-1">{x}</p>)}</div>
                    {f.village || f.clan ? (
                      <div style={{ color: T.dim, fontSize: 12, marginBottom: 6 }}>
                        {[f.clan ? "Of the " + f.clan : null, f.village ? vName2(f.village) : null, "Level " + grade(f.lvl)].filter(Boolean).join(" · ")}
                      </div>
                    ) : null}
                    {fileBody(f)}
                  </div>
                );
              })()}
            </div>
          );
        })}
        {c.dead.length > 0 && (
          <>
            <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">CONFIRMED DEAD</div>
            <div className="flex flex-wrap gap-2">
              {c.dead.map((id) => <Chip key={id} col={T.bad}>{NAMED[id].name}{c.reanimated.includes(id) ? " (reanimated)" : ""}</Chip>)}
            </div>
          </>
        )}
      </Modal>
    );
  })());
}

export function recordsModal(game) {
  const { modal, accent, setModal, c, Houses } = game;
  return (modal === "records" && (
    <Modal wide title="KAGE AND AGES" accent={accent} onClose={() => setModal(null)}>
      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mb-2 font-bold">THE AGES</div>
      {TIMELINE.map((t) => {
        const e = ERAS.find((x) => x.id === t.id); const now = t.id === c.era;
        const lived = c.birthYear <= t.to && c.year >= t.from;
        return (
          <div key={t.id} style={{ background: now ? T.panel2 : T.panel, border: "1px solid " + (now ? accent : T.line), borderLeft: "3px solid " + (now ? accent : lived ? T.gold : T.line), borderRadius: 8 }} className="p-2.5 mb-2">
            <div className="flex justify-between items-baseline">
              <span className="text-sm font-semibold">{e.n}</span>
              <span style={{ color: T.dim }} className="text-xs">{t.from}–{t.to} AH</span>
            </div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-0.5">{now ? "You are living through this." : lived ? "You lived through part of this." : c.year < t.from ? "Not yet." : "Before your time."}</div>
          </div>
        );
      })}
      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">THE HOUSES</div>
      <Houses />
      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">THE ROLL OF KAGE</div>
      {VILLAGES.filter((v) => villageExists(c, v.id)).map((v) => {
        const ln = c.line[v.id]; if (!ln) return null;
        const all = ln.past.concat([ln.current]);
        const annexed = ln.annexedYear;
        /* a returning Kage keeps their number, so count distinct holders as we go */
        const seenIds = [];
        return (
          <div key={v.id} className="mb-3" style={{ opacity: annexed ? .78 : 1 }}>
            <div className="flex items-baseline gap-2 mb-1 flex-wrap">
              <span className="text-sm font-bold" style={{ textDecoration: annexed ? "line-through" : "none", textDecorationColor: T.blood }}>{v.name}</span>
              <span style={{ color: T.dim }} className="text-xs">{v.hidden} · founded {AH(VILLAGE_FOUNDED[v.id])}</span>
              {annexed && <span style={{ color: T.blood, fontSize: 12, letterSpacing: ".16em", fontWeight: 800 }}>ANNEXED {AH(annexed)} BY {String(ln.annexedBy || "").toUpperCase()}</span>}
            </div>
            {all.map((k, i) => {
              if (k.annexed && k.term === 9999) {
                return (
                  <div key={i} className="flex justify-between gap-2" style={{ color: T.blood, fontFamily: SERIF, fontSize: 12, fontStyle: "italic" }}>
                    <span>No seat. The village was annexed</span>
                    <span style={{ color: T.dim }}>{k.from}–</span>
                  </div>
                );
              }
              const key = k.id || k.name;
              let ord = k.caretaker ? -1 : seenIds.indexOf(key);
              if (!k.caretaker && ord < 0) { seenIds.push(key); ord = seenIds.length - 1; }
              return (
                <div key={i} className="flex justify-between gap-2" style={{ color: k.player ? T.gold : T.soft, fontFamily: SERIF, fontSize: 12, fontStyle: k.caretaker ? "italic" : "normal" }}>
                  <span>{k.caretaker ? "Acting": ORDINALS[ord] || "Latest"} {kageWordFor(c, v.id)}: {k.name}{k.player ? " (you)": ""}</span>
                  <span style={{ color: T.dim }}>{k.from}–{k.to != null ? k.to : annexed ? AH(annexed).replace(" AH", "") : "present"}{k.annexed ? " (annexed)" : ""}</span>
                </div>
              );
            })}
          </div>
        );
      })}
      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">THE FEUDAL LORDS</div>
      {VILLAGES.map((v) => c.daimyo[v.id] ? (
        <div key={v.id} className="flex justify-between" style={{ fontFamily: SERIF, fontSize: 12, color: T.soft }}>
          <span>Daimyo of the {v.land}</span><span style={{ color: T.dim }}>{c.daimyo[v.id].name}</span>
        </div>
      ) : null)}
    </Modal>
  ));
}

export function eventModal(game) {
  const { modal, eventId, c, setModal, setEventId, setChronBrowse, setChronTab, goTo, setLandsTab } = game;
  return (modal === "event" && eventId != null && (() => {
    const x = chronById(c, eventId);
    const G = T.gold;
    if (!x) return <Modal title="CHRONICLE ENTRY" accent={G} onClose={() => setModal(null)}><div style={{ color: T.dim, fontFamily: SERIF }}>That entry has been lost. The Chronicle forgets small things first.</div></Modal>;
    const ch = chronChain(c, x.id);
    const sj = subjOf(c, x);
    const H = ({ children, col }) => <div style={{ color: col || T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-1.5">{children}</div>;
    const Src = ({ s }) => <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em", border: "1px solid " + T.line, borderRadius: 3, padding: "0 4px", marginLeft: 6, whiteSpace: "nowrap" }}>{s}</span>;
    const know = x.truth && (x.revealed || x.line === c.name || isAncestor(c, x.line));
    /* the downstream tree, by depth, so branches read as branches */
    const depth = {}; depth[x.id] = 0;
    ch.down.forEach((d) => { depth[d.id] = (depth[d.cause] != null ? depth[d.cause] : 0) + 1; });
    const related = (c.chron || []).filter((y) => y.id !== x.id && !ch.up.some((u) => u.id === y.id) && !ch.down.some((d) => d.id === y.id) && (() => { const s2 = subjOf(c, y); return s2.p.some((p) => sj.p.includes(p)) || (sj.v.length === 1 && s2.v.includes(sj.v[0]) && Math.abs(y.y - x.y) <= 3); })()).sort((a, b) => Math.abs(a.y - x.y) - Math.abs(b.y - x.y)).slice(0, 8);
    const annivs = (c.news || []).filter((n) => n.cat === "HISTORY" && n.txt.includes(shortTxt(x.txt, 60).replace(/…$/, "").slice(0, 40)));
    const Node = ({ e, cur, ind }) => (
      <button onClick={() => setEventId(e.id)} className="w-full text-left" style={{ marginLeft: (ind || 0) * 18, width: "calc(100% - " + (ind || 0) * 18 + "px)", background: cur ? G + "1c" : T.panel2, border: "1px solid " + (cur ? G : T.line), borderRadius: 10, padding: "7px 11px", boxShadow: cur ? "0 0 22px " + G + "33" : "none" }}>
        <div style={{ color: cur ? G : T.dim, fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>{e.y} AH{e.big ? " · MAJOR" : ""}</div>
        <div style={{ color: cur ? T.text : T.soft, fontFamily: SERIF, fontSize: cur ? 14 : 12.5, fontWeight: cur ? 700 : 400 }}>{cur ? e.txt : shortTxt(e.txt, 110)}</div>
      </button>
    );
    const Arrow = ({ ind }) => <div style={{ marginLeft: (ind || 0) * 18 + 18, color: G, opacity: .7, fontSize: 13, lineHeight: "16px" }}>{"↓"}</div>;
    return (
      <Modal wide title="CHRONICLE ENTRY" accent={G} onClose={() => setModal(null)}>
        <div style={{ color: G, fontSize: 12, letterSpacing: ".3em" }} className="font-bold">{x.y} AH · {(CHRON_CATS.find((k) => k[0] === x.cat) || [0, "Record"])[1].toUpperCase()}</div>
        <div style={{ fontFamily: SERIF, fontSize: 22, lineHeight: 1.18 }} className="font-bold mt-1">{shortTxt(x.txt, 140)}</div>

        {(() => { const ch = (c.chains || []).find((q) => !q.done && (q.ids || []).includes(x.id)); return ch ? <button onClick={() => goTo({ affair: ch.id })} style={{ border: "1px solid " + G, color: G, borderRadius: 9, padding: "7px 13px", fontSize: 13, marginTop: 10 }} className="font-semibold">This is part of {ch.name}. See what can be done</button> : null; })()}
        <H col={G}>WHAT HAPPENED <Src s={srcOf(c, x)} /></H>
        <div style={{ color: T.text, fontFamily: SERIF, fontSize: 13.5, lineHeight: 1.5 }}>{x.truth && !x.revealed && !know ? x.txt : x.txt}</div>

        <H col={G}>{ch.up.length || ch.down.length ? "THE CHAIN" : "WHY IT HAPPENED"}</H>
        {!ch.up.length && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1.5">Nothing the Chronicle wrote down caused it. Some things just happen, or the cause was never recorded.</div>}
        <div className="sl-chain">
          {ch.up.map((u) => <div key={u.id}><Node e={u} /><Arrow /></div>)}
          <Node e={x} cur />
          {ch.down.slice(0, 24).map((d) => <div key={d.id}><Arrow ind={Math.max(0, (depth[d.id] || 1) - 1)} /><Node e={d} ind={Math.max(0, (depth[d.id] || 1) - 1)} /></div>)}
          {ch.down.length > 24 && <div style={{ color: T.dim, fontSize: 12, marginTop: 6 }}>and {ch.down.length - 24} more after that.</div>}
        </div>
        {!ch.down.length && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12.5, marginTop: 6 }}>Nothing has followed from it yet that anybody wrote down. Give it time.</div>}

        {(x.views || x.truth) && (
          <div className="grid gap-3 mt-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
            <div><H>WHAT PEOPLE BELIEVED <Src s={x.views ? "Rumour" : "The Shinobi Times"} /></H><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{x.views ? x.views.pub : cap(x.reported || "What the paper printed") + "."}</div></div>
            {x.views && <div><H>THE OFFICIAL ACCOUNT <Src s="Village statement" /></H><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{x.views.off}</div></div>}
            <div><H col={know || (x.views && !x.truth) ? T.good : T.blood}>WHAT WAS TRUE <Src s={x.revealed && x.truth ? "Revealed " + x.revealed : know ? "Personal knowledge" : x.views ? "The record" : "Classified"} /></H><div style={{ color: T.text, fontFamily: SERIF, fontSize: 12.5 }}>{x.truth ? (know ? cap(x.truth) + "." : "Sealed. Somebody knows. It is not you.") : x.views ? x.views.act : ""}</div></div>
            {x.views && <div><H col={x.views.later ? G : T.dim}>WHAT HISTORY REMEMBERED <Src s="Historical record" /></H><div style={{ color: x.views.later ? T.text : T.dim, fontFamily: SERIF, fontSize: 12.5 }}>{x.views.later || "Too soon for historians. Ask again in a generation."}</div></div>}
          </div>
        )}
        {x.legend && (
          <div className="grid gap-3 mt-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
            <div><H>THE HISTORICAL RECORD <Src s="Historical record" /></H><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{x.record}</div></div>
            <div><H col={G}>THE POPULAR LEGEND <Src s="Popular tradition" /></H><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, fontStyle: "italic" }}>{x.legend}</div></div>
          </div>
        )}

        {(() => { const rd = histReadings(c, x); if (!rd.length) return null; return (
          <div className="sl-historians">
            <H col={G}>HISTORIANS DISAGREE</H>
            {rd.map((r, i) => (
              <div key={i} className="mb-2" style={{ borderLeft: "2px solid " + G + "66", paddingLeft: 9 }}>
                <div style={{ color: T.text, fontFamily: SERIF, fontSize: 12.5 }}><b>{r.who}</b>, {r.bias}, {r.t}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>Sources: {r.access}.{r.press ? " Under pressure: " + r.press + "." : ""}{r.miss ? " " + r.miss : ""}</div>
              </div>
            ))}
          </div>
        ); })()}

        {(sj.p.length + sj.v.length + sj.cl.length + sj.o.length > 0 || sj.w || related.length || annivs.length) && <H col={G}>RELATED</H>}
        <div className="flex flex-wrap gap-1 mb-2">
          {sj.w ? <button onClick={() => { setChronBrowse({ k: "w", id: sj.w }); setChronTab("chron"); setModal("chronicle"); }} style={{ color: T.blood, border: "1px solid " + T.blood + "55", borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{"The " + (ORDINALS[sj.w - 1] || "") + " Great War"}</button> : null}
          {sj.v.map((v2) => <button key={v2} onClick={() => goTo({ land: v2 })} style={{ color: G, border: "1px solid " + G + "55", borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{vName2(v2)}</button>)}
          {sj.p.map((p2) => <button key={p2} onClick={() => { setChronBrowse({ k: "p", id: p2 }); setChronTab("chron"); setModal("chronicle"); }} style={{ color: T.text, border: "1px solid " + T.line, borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{p2}{relOf(c, p2) ? " · your " + relOf(c, p2) : ""}</button>)}
          {sj.cl.map((k3) => <button key={k3} onClick={() => { setChronBrowse({ k: "cl", id: k3 }); setChronTab("chron"); setModal("chronicle"); }} style={{ color: T.soft, border: "1px dashed " + T.line, borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{"The " + k3}</button>)}
          {sj.o.map((o2) => <button key={o2} onClick={() => { setLandsTab("orgs"); setModal("lands"); }} style={{ color: T.soft, border: "1px dotted " + G + "88", borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{((c.orgs || []).find((o) => o.id === o2) || { n: o2 }).n}</button>)}
        </div>
        {related.map((r) => <button key={r.id} onClick={() => setEventId(r.id)} style={{ display: "block", textAlign: "left", color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-0.5"><span style={{ color: T.dim, fontSize: 12 }}>{r.y} AH</span> {shortTxt(r.txt, 110)}</button>)}
        {annivs.map((n, i) => <div key={i} style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Remembered in {n.year}: {n.txt}</div>)}
      </Modal>
    );
  })());
}

export function mapModal(game) {
  const { modal, c, placeId, setPlaceId, setModal, setMapMode, mapMode, accent, goTo, v11Act, setEventId } = game;
  return (modal === "map" && (() => {
    const W = c.world || {};
    const lands = W.lands || {};
    const G = T.gold;
    const maxPop = Math.max.apply(null, Object.values(lands).map((l) => l.pop || 1).concat([1]));
    const vs = VILLAGES.filter((v) => MAP_POS[v.id]);
    const pos = (vid) => MAP_POS[vid] || [500, 300];
    const rad = (vid) => 30 + Math.sqrt(((lands[vid] || {}).pop) || 60) * 2.1;
    const warPairs = (W.wars || []).filter((w) => w.years > 0).map((w) => [w.a, w.b]).concat(c.war ? liveFoes(c.war).filter((f) => f.kind === "village").map((f) => [c.village, f.key]) : []);
    const refs = (W.refugees || []).filter((r) => !r.settled && r.to);
    const places = W.places || [];
    const off = (id, i) => { const a = (id * 2.399) % (Math.PI * 2); const d = 26 + (i % 3) * 12; return [Math.cos(a) * d, Math.sin(a) * d]; };
    const prosCol = (p) => (p >= 60 ? T.good : p >= 35 ? G : T.blood);
    const fug = bookedOf(c).filter((e) => e.loc && !e.captured);
    const PK = { settlement: "▲", battlefield: "✖", ruin: "■", grave: "✝" };
    const pl = placeId != null ? places.find((p) => p.id === placeId) : null;
    return (
      <Modal wide title="WORLD MAP" accent={G} onClose={() => { setPlaceId(null); setModal(null); }}>
        <div className="flex gap-1 mb-2 overflow-x-auto sl-quick">
          {MAP_MODES.map(([k2, n2]) => <button key={k2} onClick={() => setMapMode(k2)} style={{ flexShrink: 0, background: mapMode === k2 ? G : "transparent", color: mapMode === k2 ? "#0b0d11" : T.soft, border: "1px solid " + (mapMode === k2 ? G : T.line), borderRadius: 6, padding: "0 9px", height: 26, fontSize: 12, fontWeight: 700 }}>{n2}</button>)}
        </div>
        <div style={{ background: "#4f8ea7", border: "1px solid " + T.line, borderRadius: 12, overflow: "hidden" }}>
          <svg viewBox="0 0 1000 600" style={{ width: "100%", height: "auto", display: "block" }} className="sl-map">
            <defs>
              <marker id="slArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={G} /></marker>
            </defs>
            <PaperWorld lands={vs.map((v) => ({ id: v.id, x: pos(v.id)[0], y: pos(v.id)[1], r: rad(v.id) }))} />
            <PaperGrain />
            {mapMode === "war" && warPairs.map(([a, b], i) => { const [x1, y1] = pos(a), [x2, y2] = pos(b); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.blood} strokeWidth="5" strokeDasharray="10 7" opacity=".8" />; })}
            {mapMode === "refugees" && refs.map((r, i) => { const [x1, y1] = pos(r.from), [x2, y2] = pos(r.to); const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 60; return <path key={i} d={"M" + x1 + "," + y1 + " Q" + mx + "," + my + " " + x2 + "," + y2} stroke={G} strokeWidth={Math.min(9, 1.5 + r.n / 3)} fill="none" opacity=".7" markerEnd="url(#slArrow)" />; })}
            {vs.map((v) => {
              const [x, y] = pos(v.id); const Ld = lands[v.id] || {}; const r = rad(v.id);
              const exists = villageExists(c, v.id); const annexed = ((W.annexed || []).concat(c.annexed || [])).includes(v.id);
              const inf12 = mapMode === "influence" && exists ? softPower(c, v.id, true) : null;
              const fill = mapMode === "influence" ? (inf12 ? G : "#555") : mapMode === "prosperity" ? prosCol(Ld.prosper || 50) : mapMode === "population" ? G : v.id === c.village ? accent : exists ? "#8fa3b8" : "#555";
              const op = mapMode === "influence" ? (inf12 ? 0.1 + (inf12.total / 100) * 0.85 : 0.15) : mapMode === "population" ? 0.15 + ((Ld.pop || 0) / maxPop) * 0.7 : mapMode === "prosperity" ? 0.55 : v.id === c.village ? 0.5 : 0.28;
              const ln = c.line && c.line[v.id];
              const atWar = warPairs.some((p) => p.includes(v.id));
              return (
                <g key={v.id} onClick={() => goTo({ land: v.id })} style={{ cursor: "pointer" }} className="sl-map-land">
                  <path d={landShape(v.id, x, y, r)} fill="#f4e8c8" filter="url(#pwTop)" />
                  <path d={landShape(v.id, x, y, r)} fill={fill} opacity={Math.min(0.88, op + 0.06)} stroke={mapMode === "war" && atWar ? T.blood : v.id === c.village ? "#3a2418" : "#fffaf0"} strokeWidth={v.id === c.village || (mapMode === "war" && atWar) ? 3.4 : 1.4} strokeDasharray={annexed ? "6 5" : "none"} />
                  <LandSign id={v.id} x={x} y={y} r={r} />
                  <text x={x} y={y + 6} textAnchor="middle" fill="#2c1a14" stroke="#fbf1d8" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" fontSize="16.5" fontWeight="800" style={{ pointerEvents: "none" }}>{v.land.replace(/^Land of /, "")}</text>
                  <text x={x} y={y + 22} textAnchor="middle" fill="#4a3024" stroke="#fbf1d8" strokeWidth="3.4" strokeLinejoin="round" paintOrder="stroke" fontSize="12" fontWeight="600" style={{ pointerEvents: "none" }}>
                    {mapMode === "influence" ? (inf12 ? "influence " + inf12.total + " \u00b7 " + (SOFT_KINDS.find((x) => x[0] === inf12.top) || [0, ""])[1].toLowerCase() : "no village") : mapMode === "population" ? ((Ld.pop || 0) * 1000).toLocaleString() : mapMode === "prosperity" ? "prosperity " + (Ld.prosper || "?") : mapMode === "kage" ? (ln && ln.current ? ln.current.name : "no Kage") : annexed ? "annexed" : exists ? v.name : "no village"}
                  </text>
                </g>
              );
            })}
            {mapMode === "orgs" && (c.orgs || []).filter((o) => !o.gone).map((o, i) => { const home = ORG_HOME[o.id] || VILLAGES[(o.n.length * 7) % VILLAGES.length].id; const [x, y] = MAP_POS[home] || pos(home); const [dx, dy] = off(i + 3, i); return <g key={o.id}><circle cx={x + dx} cy={y + dy} r={4 + o.str / 12} fill={G} stroke="#fffaf0" strokeWidth="1.4" filter="url(#pwTop)" /><text x={x + dx + 8} y={y + dy + 4} fill="#2c1a14" stroke="#fbf1d8" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" fontWeight="700" fontSize="11">{o.n.replace(/^The /, "")}</text></g>; })}
            {mapMode === "fugitives" && fug.map((e, i) => { const vid = vidOfLand(e.loc); if (!vid) return null; const [x, y] = pos(vid); const [dx, dy] = off(i + 11, i); return <g key={e.name}><circle cx={x + dx} cy={y + dy} r="6" fill={T.blood} stroke="#fffaf0" strokeWidth="1.4" filter="url(#pwTop)" /><text x={x + dx + 7} y={y + dy + 4} fill="#2c1a14" stroke="#fbf1d8" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" fontWeight="700" fontSize="11">{e.name}{e.seen ? " (" + e.seen + ")" : ""}</text></g>; })}
            {(mapMode === "history" || mapMode === "war") && places.filter((p) => mapMode === "history" || p.kind === "battlefield").map((p, i) => { const [x, y] = pos(p.vid); const [dx, dy] = off(p.id, i); return <g key={p.id} onClick={() => setPlaceId(p.id)} style={{ cursor: "pointer" }}><text x={x + dx} y={y + dy} textAnchor="middle" fill={p.kind === "battlefield" ? T.blood : p.kind === "grave" ? "#6d6258" : "#8a5a12"} stroke="#fbf1d8" strokeWidth="3" paintOrder="stroke" fontSize="16">{PK[p.kind] || "●"}</text>{mapMode === "history" && <text x={x + dx + 9} y={y + dy} fill="#2c1a14" stroke="#fbf1d8" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" fontWeight="700" fontSize="10.5">{p.n.replace(/^The /, "")}</text>}</g>; })}
          </svg>
        </div>
        <div style={{ color: T.dim, fontSize: 12, marginTop: 6 }}>{(MAP_MODES.find((m) => m[0] === mapMode) || [0, 0, ""])[2]} Press a country for its profile{mapMode === "history" || mapMode === "war" ? ", a marker for its place" : ""}.</div>
        {pl && (
          <div style={{ ...glass(G), marginTop: 10 }} className="p-3.5">
            <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{pl.n}</span><span style={{ color: G, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">{((PLACE_STAGES[pl.kind] || [])[pl.stage] || ["Place"])[0].toUpperCase()}</span></div>
            <div style={{ color: T.dim, fontSize: 12 }}>The {landOf(pl.vid)} · since {pl.y}{pl.dead ? " · " + pl.dead.toLocaleString() + " dead" : ""}</div>
            {(pl.hist || []).map((h, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{h.y}: {h.t}.</div>)}
            <div className="flex gap-3 mt-2">
              <button onClick={() => v11Act("visit", pl.id)} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : G, fontSize: 12 }} className="font-semibold">Visit it</button>
              {pl.event && <button onClick={() => { setEventId(pl.event); setModal("event"); }} style={{ color: T.soft, fontSize: 12 }} className="font-semibold">The full record {"→"}</button>}
            </div>
          </div>
        )}
      </Modal>
    );
  })());
}

export function storyModal(game) {
  const { modal, c, setModal } = game;
  return (modal === "story" && (() => {
    const st = saveStory(c);
    const G = T.gold;
    return (
      <Modal wide title="WORLD TIMELINE" accent={G} onClose={() => setModal(null)}>
        <div style={{ textAlign: "center" }} className="py-3">
          <div style={{ width: 140, height: 1, background: "linear-gradient(90deg, transparent, " + G + ", transparent)", margin: "0 auto 12px" }} />
          <div style={{ fontFamily: SERIF, fontSize: "clamp(24px,4.6vw,36px)", lineHeight: 1.1, color: G }} className="font-bold">{st.title.toUpperCase()}</div>
          <div style={{ width: 140, height: 1, background: "linear-gradient(90deg, transparent, " + G + ", transparent)", margin: "12px auto 0" }} />
        </div>
        <div className="grid gap-2 mt-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
          {[["Years simulated", st.years], ["Generations", st.gens], ["Wars begun", st.wars], ["Arbiters in the line", st.arbiters], ["Villages destroyed or annexed", st.destroyed], ["Major events", st.big], ["Longest peace", st.peace ? st.peace + " yrs" : "—"], ["Longest war", st.war ? st.war + " yrs" : "—"], ["Named crises", st.chains]].map(([k2, v2]) => (
            <div key={k2} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10, padding: "8px 10px" }}>
              <div style={{ fontFamily: SERIF, fontSize: 20, color: v2 && v2 !== "—" ? G : T.dim, lineHeight: 1 }} className="font-bold">{v2}</div>
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em", marginTop: 3 }}>{k2.toUpperCase()}</div>
            </div>
          ))}
        </div>
        <p style={{ color: T.text, fontFamily: SERIF, fontSize: 15, lineHeight: 1.55 }} className="mt-4">{st.line}</p>
        {st.ages.length > 0 && <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mt-4 mb-1">THE AGES OF THIS WORLD</div>}
        {st.ages.map((a, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 13 }}>{a}</div>)}
        <div style={{ color: T.dim, fontSize: 12, marginTop: 10 }}>Peace and war are counted from when the world began keeping track of them, in 11.1.</div>
      </Modal>
    );
  })());
}

export function hubModal(game) {
  const { modal, accent, c, ripple, ui, hub, setModal, setHub, setChronTab, whyEl, v11Act, setLandsTab, openWarRoom,
    setEventId, planOpen, setPlanOpen, v12Act, goTo, prisonersEl, occUi, seatOpen, setSeatOpen, cityEl,
    openIron, openVault, setRuleSec, acts } = game;
  return (modal === "hub" && (() => {
    const G = accent;
    const W = c.world || {};
    const H = ({ children, col }) => <div style={{ color: col || T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">{children}</div>;
    const Bar = ({ v, col }) => <div style={{ height: 4, background: "rgba(0,0,0,.5)", borderRadius: 99 }}><div style={{ width: cl(v) + "%", height: "100%", background: col, borderRadius: 99 }} /></div>;
    const Door = ({ n, sub, on, tone, badge }) => (
      <button onClick={(e) => { ripple(e); on(); }} className="sl-card text-left w-full"
        style={{ background: T.panel2, border: "1px solid " + (tone ? tone + "55" : T.line), borderRadius: 10, padding: "10px 12px", marginBottom: 6 }}>
        <div className="flex justify-between items-baseline gap-2">
          <span style={{ fontFamily: SERIF, fontSize: 14.5, color: tone || T.text }} className="font-bold">{n}</span>
          {badge != null && badge !== 0 && <span style={{ color: T.dim, fontSize: 12 }}>{badge}</span>}
        </div>
        {sub && <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{sub}</div>}
      </button>
    );
    const RS = { confirmed: T.good, suspected: T.gold, rumoured: T.soft, classified: T.blood };
    const openCases = (c.cases || []).filter((x) => !x.done && !x.cold);
    const vds = (c.vendettas || []).filter((v) => !v.ended);
    const pois = Object.entries(c.agendas || {}).filter(([id, a]) => a.known >= 1 && !a.done && NAMED[id] && !isDead(c, id));
    const secrets = (c.secrets || []).filter((x) => !x.fate);
    const mvs = (W.movements || []).filter((m) => !m.done);
    const chains = (c.chains || []).filter((x) => !x.done);
    const dz = (W.disasters || []).map((d, i) => ({ ...d, i })).filter((d) => c.year - d.y <= 3).reverse();
    const I = c.iron;
    const fh = familyHistory(c);
    const recentBig = (c.chron || []).filter((x) => x.big).sort((a, b) => b.y - a.y || b.id - a.id).slice(0, 10);
    /* every hub opens on the state of the thing it is about */
    const Hero = ({ k, n, stats, line }) => (
      <div style={{ ...glass(G), marginBottom: 12 }} className="p-3.5 sl-hero-panel">
        <div style={{ color: G, letterSpacing: ".24em", fontSize: 12 }} className="font-bold">{k}</div>
        <div style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.15 }} className="font-bold mt-0.5">{n}</div>
        {line && <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 3 }}>{line}</div>}
        <div className="grid gap-1.5 mt-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))" }}>
          {stats.map(([a2, b2]) => <div key={a2} style={{ background: "rgba(0,0,0,.25)", borderRadius: 8, padding: "5px 8px" }}><div style={{ fontFamily: SERIF, fontSize: 17, lineHeight: 1, color: b2 ? T.text : T.dim }} className="font-bold">{b2}</div><div style={{ color: T.dim, fontSize: 12, letterSpacing: ".06em", marginTop: 2 }}>{a2}</div></div>)}
        </div>
      </div>
    );
    const refN = (W.refugees || []).filter((r) => !r.settled).reduce((a, r) => a + r.n, 0);
    const warsN = (W.wars || []).filter((w) => w.years > 0).length + (c.war ? 1 : 0);
    const grs = grudgesOf(c).filter((g) => !g.settled);
    const ws = worldStateOf(c);
    return (
      <Modal wide title={ui === "life" ? ({ world: "THE WORLD", character: "RELATIONSHIPS", chronicle: "HISTORY" }[HUB_GROUP[hub]] || "THE WORLD, ARRANGED") : "THE WORLD, ARRANGED"} accent={G} onClose={() => setModal(null)}>
        <div className="flex gap-1.5 mb-3 overflow-x-auto sl-quick">
          {V11_HUBS.filter(([k2]) => ui !== "life" || HUB_GROUP[k2] === HUB_GROUP[hub]).map(([k2, n2, ic]) => (
            <button key={k2} onClick={() => setHub(k2)} style={{ flexShrink: 0, background: hub === k2 ? G : T.panel2, color: hub === k2 ? ON() : T.soft, border: "1px solid " + (hub === k2 ? G : T.line), borderRadius: 99, display: "flex", alignItems: "center", gap: 6 }} className="px-3 py-1.5 text-xs font-semibold">
              <Icon name={ic} size={12} color={hub === k2 ? ON() : T.dim} />{n2}
            </button>
          ))}
        </div>

        {hub === "life" && (
          <>
            <Hero k="YOU" n={"Age " + c.age + " \u00b7 " + (c.rankName || "").toUpperCase()} line={(c.age >= 45 ? "Your body is ageing. " : c.age >= 25 ? "You are in your prime, for now. " : "You are young, and the world has not decided about you yet. ") + (c.spouse ? "Married to " + c.spouse.name + "." : "")}
              stats={[["Relationships", [c.spouse, c.crush, c.rival].filter(Boolean).length + (c.team || []).filter((t2) => t2.alive).length], ["Students", (c.formerStudents || []).length + ((c.students || []).filter((x) => x.alive).length)], ["Children", (c.kids || []).filter((k2) => !k2.dead).length], ["Open cases", openCases.length], ["Feuds", vds.length], ["Injuries", (c.injuries || []).length]]} />
            <Door n="Career" sub={"Age " + c.age + " · " + ageStage(c) + ((c.injuries || []).length ? " · " + c.injuries.length + " lasting injur" + (c.injuries.length === 1 ? "y" : "ies") : "") + (c.career ? " · " + ((CAREERS.find((x) => x.id === c.career.id) || {}).n || "working") : "")} on={() => setModal("life")} tone={G} badge={openCases.length ? openCases.length + " open case" + (openCases.length === 1 ? "" : "s") : null} />
            <Door n="Lineage" sub={fh.gens > 1 ? "The family has been in the record for " + fh.years + " years, across " + fh.gens + " lives." : "You are the first of your line anybody has written down."} on={() => { setChronTab("line"); setModal("chronicle"); }} />
            {c.students && <Door n={c.studentSquad || "Your cell"} sub="The students in your charge." on={() => setModal("students")} />}
            {(() => { const pn = philName(c); const Pp = ((c.ag || {}).posts || {})[c.village] || {}; const held = POSTS12.filter(([k]) => Pp[k] && Pp[k].name === c.name && !Pp[k].vacant); return (
              <div style={{ background: T.panel2, border: "1px solid " + G + "44", borderRadius: 10 }} className="p-3 mb-2 sl-phil">
                <div style={{ color: G, fontSize: 12, letterSpacing: ".2em" }} className="font-bold">OUTLOOK</div>
                <div style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{pn.n}</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{pn.d} Historians will name it from what you did, not from what you said.</div>
                {PHIL_AX.map(([k, a, b3]) => { const v = pn.p[k] || 0; return (
                  <div key={k} className="flex items-center gap-2 mt-1">
                    <span style={{ color: v < 0 ? T.text : T.dim, fontSize: 12, minWidth: 72, textAlign: "right" }}>{b3}</span>
                    <div style={{ flex: 1, height: 5, background: "rgba(0,0,0,.45)", borderRadius: 99, position: "relative" }}>
                      <div style={{ position: "absolute", left: v >= 0 ? "50%" : (50 + v / 2) + "%", width: Math.abs(v) / 2 + "%", height: "100%", background: v >= 0 ? G : T.blood, borderRadius: 99 }} />
                      <div style={{ position: "absolute", left: "50%", top: -2, width: 1, height: 9, background: T.soft }} />
                    </div>
                    <span style={{ color: v > 0 ? T.text : T.dim, fontSize: 12, minWidth: 72 }}>{a}</span>
                  </div>
                ); })}
                {held.length > 0 && <div style={{ color: T.gold, fontFamily: SERIF, fontSize: 12.5, marginTop: 6 }}>You hold {joinList(held.map(([, n]) => n))}. You can order what it believes, from Society.</div>}
              </div>
            ); })()}
            <H col={T.blood}>FAMILY FEUDS</H>
            {!vds.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody has sworn anything against your family. Kill somebody famous and that will change.</div>}
            {vds.map((v) => {
              return (
                <div key={v.fam} style={{ background: T.panel2, border: "1px solid " + T.blood + "44", borderRadius: 10 }} className="p-3 mb-2">
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{cap(v.fam)}</span><span style={{ color: T.dim, fontSize: 12 }}>since {v.since}{v.by !== c.name ? " · started by your " + (relOf(c, v.by) || "family") : ""}{v.divided ? " · divided" : ""}</span></div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>Over {v.why}. {v.strikes ? "They have struck " + v.strikes + " time" + (v.strikes === 1 ? "" : "s") + "." : "They have not struck yet."}</div>
                  {whyEl("vd" + v.fam, whyFeud(c, v))}
                  <div className="flex items-center gap-2 mt-1.5"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em", minWidth: 54 }}>HEAT</span><div style={{ flex: 1 }}><Bar v={v.heat} col={T.blood} /></div><span style={{ color: T.blood, fontSize: 12 }}>{v.heat}</span></div>
                  <Row label="Deal with it" sub="Fight, talk, pay or ask for help, whenever you like." right="Open" onClick={() => setModal("feuds")} />
                </div>
              );
            })}
          </>
        )}

        {hub === "world" && (
          <>
            <Hero k="WORLD AT A GLANCE" n={ws.tags.slice(0, 2).join(" \u00b7 ")} line={ws.age ? "Historians call these years " + ws.age + "." : null}
              stats={[["Wars", warsN], ["Disasters, 3 yrs", dz.length], ["Refugees", refN ? (refN * 1000).toLocaleString() : 0], ["Prices rising", Object.values(W.lands || {}).filter((l) => l.price > 110).length + " lands"], ["Movements", mvs.length], ["Crises", chains.length + (c.crises || []).filter((k2) => !k2.done).length]]} />
            <Door n="The World Map" sub="Political, population, prosperity, war, refugees, organisations, history, Kage and fugitives, on one map." on={() => setModal("map")} tone={G} />
            <Door n="The Lands" sub="Every country: its people, its prices, its government, what happened to it." on={() => { setLandsTab("lands"); setModal("lands"); }} tone={T.gold} />
            <Door n="The Shinobi Times" sub={(c.news || []).length + " stories · " + (c.rumours || []).length + " rumours going round"} on={() => setModal("news")} />
            {c.war && ui === "life" && <Door n={c.war.name} sub="Your part in it and the War Room: one screen, two views." on={() => (warLeadOf(c) || c.rank < 2 ? openWarRoom() : setModal("war"))} tone={T.blood} />}
            {c.war && ui !== "life" && <Door n="The War Room" sub={c.war.name + ": fronts, armies, plans, production, intelligence, assets and the peace table."} on={() => openWarRoom()} tone={T.blood} />}
            {c.war && ui !== "life" && <Door n="The War" sub="Your own place in it, the old way." on={() => setModal("war")} />}
            <H col={T.blood}>DISASTERS</H>
            {!dz.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing in the last few years worse than ordinary.</div>}
            {dz.map((d) => (
              <Row key={d.i} label={d.n + " · the " + landOf(d.vid) + " · " + d.y} sub={d.relief ? "Relief has reached it " + d.relief + " time" + (d.relief === 1 ? "" : "s") + "." : "Nobody has come yet."} right="Help" onClick={() => v11Act("relief", d.i)} disabled={c.actions < 1 || c.rogue} />
            ))}
            <H col={G}>CRISES IN MOTION</H>
            {!chains.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing is unwinding that anybody has noticed yet.</div>}
            {chains.map((ch) => {
              const last = chronById(c, ch.last);
              return (
                <button key={ch.id} onClick={() => goTo({ affair: ch.id })} className="w-full text-left mb-2"
                  style={{ background: T.panel2, border: "1px solid " + T.line, borderLeft: "3px solid " + G, borderRadius: 8, padding: "8px 10px" }}>
                  <div style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{ch.name}</div>
                  <div style={{ color: T.dim, fontSize: 12 }}>Part {ch.stage + 1} of {(CHAIN_STAGES[ch.kind] || []).length} · since {ch.y}</div>
                  {last && <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>Latest: {last.txt}</div>}
                </button>
              );
            })}
          </>
        )}

        {hub === "people" && (
          <>
            <Hero k="PEOPLE AROUND YOU" n={(c.formerStudents || []).length + (c.kids || []).filter((k2) => !k2.dead).length + (c.spouse ? 1 : 0) + " people who are yours"}
              stats={[["Students", (c.formerStudents || []).length], ["Family", (c.kids || []).filter((k2) => !k2.dead).length + (c.spouse ? 1 : 0)], ["Rivals", (c.rival ? 1 : 0) + (c.formerStudents || []).filter((x) => x.rivalOf).length], ["Kage", VILLAGES.filter((v) => villageExists(c, v.id)).length], ["Wanted", bookedOf(c).length], ["Grudges", grs.length]]} />
            <Door n="People" sub="Everyone you know, and how they feel about it." on={() => setModal("people")} tone={G} />
            <Door n="The Village Roll" sub="Who serves, at what rank, and how old they are." on={() => setModal("villageroll")} />
            <Door n="The Bingo Book" sub="The named, the wanted, and their files." on={() => setModal("bingo")} disabled={c.rank < 2} />
            <H col={G}>LIFE PLANS</H>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">What the people who matter are trying to do with their lives. None of them are waiting for you. Press one for the whole of it.</p>
            {(() => {
              const ps = Object.values((c.ag || {}).plans || {}).sort((a, b) => (a.status === "active" ? 0 : 1) - (b.status === "active" ? 0 : 1) || (b.vid === c.village ? 1 : 0) - (a.vid === c.village ? 1 : 0) || (b.canon ? 1 : 0) - (a.canon ? 1 : 0) || b.prog - a.prog).slice(0, 18);
              if (!ps.length) return <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody's plans are on record yet. Give it a year.</div>;
              return ps.map((p) => {
                const op = planOpen === p.key; const tj = planTraj(p); const tr = trustOf(c, p.name);
                const tc = { rising: T.good, falling: T.blood, steady: T.soft, achieved: T.gold, failed: T.dim, abandoned: T.dim }[tj] || T.soft;
                const rp = ((c.ag || {}).rep || {})[p.name];
                const known = p.status !== "active" || tr.v >= 80 || (rp && rp.archive && rp.archive.found);
                const ties = Object.entries(p.ties || {}).filter(([, t2]) => t2.v !== 0);
                return (
                  <div key={p.key} className="mb-2 sl-plan" style={{ background: T.panel2, border: "1px solid " + (p.vid === c.village ? G + "55" : T.line), borderRadius: 10, padding: "8px 11px" }}>
                    <button onClick={() => setPlanOpen(op ? null : p.key)} className="w-full text-left">
                      <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{p.name}</span><span style={{ color: tc, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">{tj.toUpperCase()}</span></div>
                      <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{p.t}.</div>
                      <div className="flex items-center gap-2 mt-1"><div style={{ flex: 1 }}><Bar v={p.prog} col={tc} /></div><span style={{ color: T.dim, fontSize: 12 }}>{p.prog}% {"·"} {planWhere(c, p)}</span></div>
                    </button>
                    {op && (
                      <div style={{ marginTop: 6, fontFamily: SERIF, fontSize: 12, color: T.soft }}>
                        {[["Long-term", p.long || ((p.achieved || []).length ? "Already did what they set out to do: " + p.achieved.join("; ").toLowerCase() : "—")], ["Fear", p.fear || "—"], ["Values", joinList(p.v) + ", " + (TEMPER_LINE[p.tm] || "")], ["Trusts", p.trusts.length ? joinList(p.trusts) : "nobody much"], ["Rival", p.rival || "nobody in particular"], ["Secret", p.secret ? (known ? p.secret : "Something. Nobody who knows is saying.") : "Nothing anybody has found"], ["Legacy", p.legacy || "Not decided yet"], ["How they see you", tr.word + " (" + tr.v + ")"]].map(([k2, v2]) => <div key={k2} className="flex gap-2"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em", minWidth: 104, flexShrink: 0 }}>{k2.toUpperCase()}</span><span>{v2}</span></div>)}
                        {ties.length > 0 && <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>{ties.map(([n2, t2]) => n2 + ": " + (t2.v > 0 ? "closer" : "further apart") + " (" + (t2.why || []).slice(-1)[0] + ")").join(" · ")}</div>}
                        <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em", marginTop: 6 }} className="font-bold">WHAT HAPPENED TO THE PLAN</div>
                        {!(p.hist || []).length && <div style={{ color: T.dim }}>Nothing yet. They have been working on it since {p.since}.</div>}
                        {(p.hist || []).slice().reverse().map((h2, i) => <div key={i}><span style={{ color: T.dim, fontSize: 12 }}>{h2.y}</span> {h2.t}</div>)}
                        {p.status === "active" && !c.rogue && <div className="flex gap-3 mt-1.5"><button onClick={() => v12Act("plan", p.key, 1)} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : T.good, fontSize: 12 }} className="font-semibold">Help them</button><button onClick={() => v12Act("plan", p.key, -1)} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : T.blood, fontSize: 12 }} className="font-semibold">Work against it</button></div>}
                      </div>
                    )}
                  </div>
                );
              });
            })()}
            <H col={T.gold}>TRUST</H>
            {(() => {
              const names = Object.keys(c.mem || {}).concat(c.spouse ? [c.spouse.name] : []).concat((c.formerStudents || []).map((s2) => s2.name)).filter((x, i, a) => x && a.indexOf(x) === i);
              const rows = names.map((n) => ({ n, t: trustOf(c, n) })).filter((r) => r.t.why.length).sort((a, b) => Math.abs(b.t.v - 50) - Math.abs(a.t.v - 50)).slice(0, 10);
              if (!rows.length) return <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody has an opinion of you worth writing down yet.</div>;
              return rows.map((r) => (
                <div key={r.n} className="mb-1.5 sl-trust">
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 13 }} className="font-bold">{r.n}</span><span style={{ color: r.t.v >= 62 ? T.good : r.t.v < 45 ? T.blood : T.soft, fontSize: 12 }}>{r.t.v} {"·"} {r.t.word}</span></div>
                  {whyEl("tr" + r.n, r.t.why)}
                </div>
              ));
            })()}
            <H col={T.blood}>GRUDGES AGAINST YOU</H>
            {!grs.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody that anybody knows of. People forgive more than you would think, or they hide it better.</div>}
            {grs.slice(0, 8).map((g) => (
              <div key={g.name} style={{ background: T.panel2, border: "1px solid " + T.blood + "33", borderRadius: 10 }} className="p-3 mb-2">
                <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{g.name}</span><span style={{ color: T.blood, fontSize: 12, fontWeight: 800 }}>GRUDGE {g.lvl}/10</span></div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>Reason: “{g.reason}.”{g.by !== c.name ? " (It was your " + (relOf(c, g.by) || "family") + ".)" : ""}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>Age: {g.age} year{g.age === 1 ? "" : "s"} · Forgiveness: {g.forgive}</div>
              </div>
            ))}
            <H col={T.gold}>OPEN INVESTIGATIONS</H>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">People with something they are not saying. You only see the ones somebody has noticed.</p>
            {!pois.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody you have noticed. That does not mean there is nobody.</div>}
            {pois.map(([id, a]) => {
              const A = AGENDAS.find((x) => x.k === a.k) || AGENDAS[0];
              return (
                <div key={id} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-3 mb-2">
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{NAMED[id].name}</span><span style={{ color: a.known >= 2 ? T.good : T.gold, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">{a.known >= 2 ? "CONFIRMED" : "SUSPECTED"}</span></div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{a.known >= 2 ? A.n + "." : "Has been noticed: " + A.tell + "."}</div>
                  {a.known < 2 && <Row label="Watch them" sub="A season of paying attention. They may notice you noticing." right="Watch" onClick={() => v11Act("watch", id)} disabled={c.actions < 1} />}
                  {a.known >= 2 && <Row label="Expose them" sub="Make it public. It will be remembered who did." right="Expose" onClick={() => v11Act("expose", id)} disabled={c.actions < 1} tone={T.blood} />}
                </div>
              );
            })}
          </>
        )}

        {hub === "records" && (
          <>
            <Hero k="HISTORY IS MOVING" n={(currentAgeName(c) || "An age without a name yet")}
              stats={[["Events this year", (c.chron || []).filter((x) => x.y === c.year).length], ["Major this year", (c.chron || []).filter((x) => x.y === c.year && x.big).length], ["Anniversaries", (c.news || []).filter((n2) => n2.cat === "HISTORY" && n2.year === c.year).length], ["Secrets found", (c.secrets || []).filter((x) => x.found).length], ["In the record", (c.chron || []).length], ["Places", (W.places || []).length]]} />
            <Door n="World Timeline" sub={saveStory(c).title + ". Years, generations, wars, and what shaped it."} on={() => setModal("story")} tone={G} />
            <Door n="The Shinobi Chronicle" sub={(c.chron || []).length + " entries, browsable by year, era, war, village, person, clan, organisation and court case."} on={() => { setChronTab("chron"); setModal("chronicle"); }} tone={T.gold} />
            <Door n="Histories" sub="The ages, the wars, the seats, the houses." on={() => setModal("histories")} />
            <Door n="Kage and Ages" sub="Kage lines and the shape of the world." on={() => setModal("records")} />
            <Door n="Investigations" sub={openCases.length ? openCases.length + " open, on the investigation board." : "No open cases."} on={() => { setModal("cases"); }} badge={(c.cases || []).filter((x) => x.cold).length ? (c.cases || []).filter((x) => x.cold).length + " cold" : null} />
            <H col={T.gold}>TIMELINE</H>
            <div className="flex gap-1.5 overflow-x-auto sl-quick pb-1">
              {recentBig.map((x) => (
                <button key={x.id} onClick={() => { setEventId(x.id); setModal("event"); }}
                  style={{ flexShrink: 0, maxWidth: 220, background: T.s0, border: "1px solid " + T.line, borderRadius: 10, padding: "6px 10px", textAlign: "left" }}>
                  <div style={{ color: T.gold, fontSize: 12, fontWeight: 800 }}>{x.y} AH</div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{x.txt}</div>
                </button>
              ))}
            </div>
            <H col={G}>THE AGES</H>
            {!(c.ages || []).length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">No age has a name yet. Something has to go on long enough for historians to notice.</div>}
            {(c.ages || []).slice().reverse().map((a, i) => (
              <div key={i} className="mb-1.5 sl-age">
                <div style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{a.n} <span style={{ color: T.dim, fontSize: 12, fontWeight: 400 }}>{a.from}{"–"}{a.to || "now"}</span></div>
                {a.why && <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{a.why}{a.by ? " Caused by " + (a.by === c.name ? "you" : (isAncestor(c, a.by) ? "your " + (relOf(c, a.by) || "family") + ", " : "") + a.by) + "." : ""}</div>}
              </div>
            ))}
            <H col={T.gold}>LEGENDS IN THE MAKING</H>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">How a thing that happened becomes a thing people say: a year, three, five, thirty.</p>
            {!((c.ag || {}).tales || []).length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing has been retold enough to change shape yet.</div>}
            {((c.ag || {}).tales || []).slice().reverse().slice(0, 8).map((t) => (
              <div key={t.id} className="mb-2 sl-tale" style={{ background: T.panel2, border: "1px solid " + (t.stage >= 3 ? T.gold + "66" : T.line), borderRadius: 10, padding: "8px 11px" }}>
                <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{t.stage >= 3 ? t.name : "A story about " + t.subj}</span><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em" }} className="font-bold">{["THE RECORD", "TEAHOUSE TALK", "A HUNDRED, NOW", "A LEGEND", "A CHILDREN'S STORY"][t.stage]}</span></div>
                {t.lines.map((l, i) => <div key={i} style={{ color: i === t.lines.length - 1 ? T.text : T.dim, fontFamily: SERIF, fontSize: 12, fontStyle: i ? "italic" : "normal" }}><span style={{ fontSize: 12, fontStyle: "normal" }}>{l.y}</span> {l.t} <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em", border: "1px solid " + T.line, borderRadius: 3, padding: "0 4px", fontStyle: "normal" }}>{l.s}</span></div>)}
              </div>
            ))}
            <H col={T.gold}>HOW THEY ARE REMEMBERED</H>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">What the lives of people who have died were about, and what is said of them now.</p>
            {!Object.keys((c.ag || {}).rep || {}).length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody yet.</div>}
            {Object.values((c.ag || {}).rep || {}).sort((a, b) => (b.y || 0) - (a.y || 0)).slice(0, 8).map((r) => (
              <div key={r.name} className="mb-2 sl-rep" style={{ background: T.panel2, border: "1px solid " + (isAncestor(c, r.name) ? G + "66" : T.line), borderRadius: 10, padding: "8px 11px" }}>
                <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{r.name}</span><span style={{ color: T.dim, fontSize: 12 }}>{isAncestor(c, r.name) ? "your " + (relOf(c, r.name) || "family") + " · " : ""}died {r.y}{!r.way && r.phil && r.phil.n !== "No philosophy" ? " · " + r.phil.n : ""}</span></div>
                <div className="grid gap-2 mt-1" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
                  {r.way ? <><div style={{ gridColumn: "1 / -1", color: T.soft, fontFamily: SERIF, fontSize: 13.5 }}><b style={{ color: T.text }}>{r.way.n}.</b> {r.way.o}{r.way.why.map((q) => <div key={q.t} style={{ fontSize: 13, marginTop: 3 }}><span style={{ color: T.gold }}>{q.a === undefined ? "In all" : "At " + q.a}</span> {q.t}.</div>)}</div>{(r.says || []).slice(0, 3).map((v) => <div key={v.n}><div style={{ color: T.dim, fontSize: 12.5 }}><b>{v.n}</b>, {v.who.charAt(0).toLowerCase() + v.who.slice(1)}</div><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13 }}>{/^what the/i.test(v.who) ? v.t : "“" + v.t + "”"}</div></div>)}</> : [["What they were", r.actual], ["What people say", r.pub + (r.pub2 ? " " + r.pub2 : "")], ["The official version", r.off], ["What the family says", r.fam]].filter((x) => x[1]).map(([h2, t2]) => <div key={h2}><div style={{ color: T.dim, fontSize: 12.5 }} className="font-bold">{h2}</div><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 13 }}>{t2}</div></div>)}
                </div>
                {r.archive && <div style={{ color: r.archive.found ? T.gold : T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 4 }}>{r.archive.found ? "THE ARCHIVE: " + r.archive.t : ""}</div>}
              </div>
            ))}
            <H col={T.gold}>THE HISTORIANS</H>
            {((c.ag || {}).hists || []).map((h) => <div key={h.name} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-0.5 sl-hist"><b>{h.name}</b> of {vName2(h.vid)}, {HIST_BIAS[h.bias] ? HIST_BIAS[h.bias].n : h.bias}. Works from {h.access}{h.press ? "; " + h.press : ""}. Writing since {h.y}.</div>)}
            <H col={T.gold}>WHAT THE ARCHIVES DO NOT SAY</H>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Official stories, as the villages tell them. Some of them are true. Dig, and you will find out which ones are not.</p>
            {secrets.map((sx) => (
              <div key={sx.id} style={{ background: T.panel2, border: "1px solid " + (sx.found ? T.gold + "88" : T.line), borderRadius: 10 }} className="p-3 mb-2">
                <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }} className="font-bold">THE OFFICIAL STORY · {sx.y} AH</div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{cap(sx.cover)}.</div>
                {(sx.threads || []).map((th, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}> {cap(th.t)}. <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em", border: "1px solid " + T.line, borderRadius: 3, padding: "0 4px" }}>{th.src}</span></div>)}
                {sx.clues > 0 && <div className="flex items-center gap-2 mt-1.5"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em", minWidth: 60 }}>THREADS</span><div style={{ flex: 1 }}><Bar v={Math.round((sx.clues / sx.need) * 100)} col={T.gold} /></div><span style={{ color: T.gold, fontSize: 12 }}>{sx.clues}/{sx.need}</span></div>}
                {sx.found ? (
                  <>
                    <div style={{ color: T.gold, fontFamily: SERIF, fontSize: 12.5, marginTop: 4 }}>What actually happened: {sx.truth}.</div>
                    <Row label="Publish it" sub={sx.vid === c.village ? "Your own village's secret. It will cost you, and it will matter." : "It will cost " + vName2(sx.vid) + " far more than it costs you."} right="Publish" onClick={() => v11Act("publish", sx.id)} disabled={c.actions < 1} tone={T.gold} />
                  </>
                ) : <Row label="Dig" sub="A season in the archives, with the files that are there and the ones that should be." right="Dig" onClick={() => v11Act("dig", sx.id)} disabled={c.actions < 1} />}
              </div>
            ))}
            {(c.secrets || []).filter((x) => x.fate).map((sx) => <div key={sx.id} style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>{cap(sx.cover)}: {sx.fate === "published" || sx.fate === "leaked" ? "not true: " + sx.truth + " (" + sx.fate + ")": sx.fate === "kept" ? "you know better, and you are keeping it": "you burned the file"}.</div>)}
          </>
        )}

        {hub === "power" && (
          <>
            {(() => { const live = (c.orgs || []).filter((o) => !o.gone); const top = live.slice().sort((a, b) => b.str - a.str)[0]; return (
              <Hero k="SEATS OF POWER" n={top ? top.n + " is the strongest" : "Nobody outside the villages"} line={c.org ? "You belong to " + (live.find((o) => o.id === c.org.id) || { n: "an organisation" }).n + "." : "You belong to no organisation."}
                stats={[["Organisations", live.length], ["Fallen", (c.orgs || []).filter((o) => o.gone).length], ["Your org rank", c.org ? ORG_RANKS[c.org.rank] || "Member" : "—"], ["Akatsuki", c.akatsuki ? "Ring " + c.akatsuki.ring : "outside"], ["Wanted names", bookedOf(c).length], ["Your infamy", c.infamy || 0]]} />
            ); })()}
            <Door n="Organisations" sub={(c.orgs || []).filter((o) => !o.gone).length + " standing, with doctrines, rivals, splits and founders."} on={() => { setLandsTab("orgs"); setModal("lands"); }} tone={G} />
            <Door n="The Bingo Book" sub="Who is dangerous, and how dangerous." on={() => setModal("bingo")} />
            {c.akatsuki && <Door n="Akatsuki" sub={"Ring " + c.akatsuki.ring} on={() => setModal("akatsuki")} tone={T.blood} />}
            {c.beast && <Door n="The beast" sub="What is sealed inside you." on={() => setModal("beast")} tone={T.epic} />}
            <Door n="Hidden Arts" sub="Bloodlines, tailed beasts, curse marks, Sage Mode and forbidden techniques." on={() => setModal("special")} />
          </>
        )}

        {hub === "politics" && (
          <>
            <Hero k="POLITICS" n={(c.crises || []).filter((k2) => !k2.done).length ? "Seats are contested" : "The seats are held"}
              stats={[["Seats", VILLAGES.filter((v) => villageExists(c, v.id)).length], ["Crises", (c.crises || []).filter((k2) => !k2.done).length], ["Movements", mvs.length], ["Won, 20 yrs", (W.movements || []).filter((m) => m.outcome === "won" && c.year - m.done <= 20).length], ["Your standing", c.rogue ? "rogue" : c.standing], ["Home", attitudeOf(c, c.village).word]]} />
            <H col={G}>MOVEMENTS</H>
            {!mvs.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody is marching for anything. Give it a war, or a famine.</div>}
            {mvs.map((m) => (
              <div key={m.id} style={{ background: T.panel2, border: "1px solid " + (m.vid === c.village ? G + "88" : T.line), borderRadius: 10 }} className="p-3 mb-2">
                <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{m.n}</span><span style={{ color: T.dim, fontSize: 12 }}>{vName2(m.vid)} · since {m.founded}</span></div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{m.goal}. Led by {m.leader}.{m.you ? " You have spoken " + (m.you > 0 ? "for" : "against") + " it." : ""}</div>
                {whyEl("mv" + m.id, whyMovement(c, m))}
                <div className="flex items-center gap-2 mt-1.5"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em", minWidth: 62 }}>SUPPORT</span><div style={{ flex: 1 }}><Bar v={m.str} col={G} /></div><span style={{ color: T.soft, fontSize: 12 }}>{m.str}</span></div>
                <div className="flex gap-2 mt-1.5">
                  <button onClick={() => v11Act("movement", m.id, 1)} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : T.good, fontSize: 12 }} className="font-semibold">Speak for it</button>
                  <button onClick={() => v11Act("movement", m.id, -1)} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : T.blood, fontSize: 12 }} className="font-semibold">Speak against it</button>
                </div>
              </div>
            ))}
            <H col={G}>INFLUENCE</H>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Soft power: military, economic, diplomatic, cultural, religious, informational, scientific and legal reach. How far each village gets without sending an army. Press one for its profile.</p>
            <div className="sl-influence">
              {!liveVillages12(c).length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">There are no villages yet. Influence belongs to whichever clan won its last battle.</div>}
              {liveVillages12(c).map((v) => ({ v, sp: softPower(c, v.id, true) })).sort((a, b) => b.sp.total - a.sp.total).map(({ v, sp }) => (
                <button key={v.id} onClick={() => goTo({ land: v.id })} className="w-full text-left flex items-center gap-2 mb-1">
                  <span style={{ minWidth: 118, color: v.id === c.village ? G : T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{v.name}</span>
                  <div style={{ flex: 1 }}><Bar v={sp.total} col={v.id === c.village ? G : T.soft} /></div>
                  <span style={{ color: T.dim, fontSize: 12, minWidth: 104, textAlign: "right" }}>{sp.total} {"·"} {(SOFT_KINDS.find((x) => x[0] === sp.top) || [0, ""])[1].toLowerCase()}</span>
                </button>
              ))}
            </div>
            <H col={T.blood}>WAR SCARS</H>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">What villages hold against each other, and why. It fades a little every generation. A marriage can do more than a treaty.</p>
            {(() => {
              const sc = Object.entries((c.ag || {}).scars || {}).filter(([, s2]) => s2.n >= 3).sort((a, b) => (b[0].split("|").includes(c.village) ? 1 : 0) - (a[0].split("|").includes(c.village) ? 1 : 0) || b[1].n - a[1].n).slice(0, 8);
              if (!sc.length) return <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing that has not healed. Give it a war.</div>;
              return sc.map(([k2, s2]) => { const [a2, b3] = k2.split("|"); const mine = [a2, b3].includes(c.village); return (
                <div key={k2} className="mb-1.5 sl-scar">
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 13, color: mine ? G : T.text }} className="font-bold">{vName2(a2)} {"–"} {vName2(b3)}</span><span style={{ color: T.blood, fontSize: 12 }}>resentment {Math.round(s2.n)}{s2.gen ? " · " + s2.gen + " generation" + (s2.gen === 1 ? "" : "s") + " on" : ""}</span></div>
                  {whyEl("scar" + k2, s2.why.map((w) => w.y + ": " + cap(w.t) + " (" + (w.d > 0 ? "+" : "") + w.d + ")"))}
                </div>
              ); });
            })()}
            {prisonersEl()}
            {(c.occupations || []).length > 0 && <H col={T.blood}>OCCUPATIONS</H>}
            {(c.occupations || []).map((O2) => (
              <div key={O2.key} style={{ background: T.panel2, border: "1px solid " + (O2.resist >= 50 ? T.blood + "88" : T.line), borderRadius: 10 }} className="p-3 mb-2 sl-post-occ">
                <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{O2.land}</span><span style={{ color: T.dim, fontSize: 12 }}>since {O2.since} · {OCC_MODES[O2.mode].n}</span></div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>Held since {O2.war}. Control {O2.control}, resistance {O2.resist}.{O2.resist >= 50 ? " There is an insurgency." : ""}</div>
                <div className="flex gap-2 flex-wrap mt-1.5">{Object.entries(OCC_MODES).filter(([m2]) => m2 !== O2.mode).map(([m2, M2]) => <button key={m2} onClick={() => occUi(O2.key, m2)} disabled={c.rank < 6} style={{ color: c.rank < 6 ? T.dim : m2 === "withdraw" ? T.good : T.soft, fontSize: 12 }} className="font-semibold">{M2.n}</button>)}</div>
              </div>
            ))}
            <H col={G}>THE SEATS</H>
            {VILLAGES.filter((v) => villageExists(c, v.id)).map((v) => {
              const ln = c.line && c.line[v.id];
              const k = (c.crises || []).find((x) => x.vid === v.id && !x.done);
              const gone = isAnnexed(c, v.id); if (gone) return <div key={v.id} className="mb-1.5" style={{ borderBottom: "1px dotted " + T.line, paddingBottom: 4, color: T.dim, fontFamily: SERIF, fontSize: 12.5 }}><b>{v.name}</b>: {annexedLine(c, v.id)}</div>;
              const kn = ln && ln.current ? ln.current.name : null;
              const dr = kn ? decisionsOf(c, kn) : null;
              const att = attitudeOf(c, v.id);
              const op = seatOpen === v.id;
              return (
                <div key={v.id} className="mb-1.5" style={{ borderBottom: "1px dotted " + T.line, paddingBottom: 4 }}>
                  <button onClick={() => setSeatOpen(op ? null : v.id)} className="w-full text-left" style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}><b>{v.name}</b>: {kn ? kn + (ln.current.caretaker ? " (acting)" : "") : "empty"}{c.daimyo && c.daimyo[v.id] ? " · Daimyo " + c.daimyo[v.id].name : ""}{k ? " · contested" : ""} <span style={{ color: att.score >= 3 ? T.good : att.score <= -3 ? T.blood : T.dim, fontSize: 12 }}>· {att.word}</span> <span style={{ color: G, fontSize: 12 }}>{op ? "\u25B4" : "\u25BE"}</span></button>
                  {op && (
                    <div style={{ paddingLeft: 10, marginTop: 4 }}>
                      {k && <button onClick={() => goTo({ seat: v.id })} style={{ color: T.gold, fontSize: 12.5, minHeight: 32 }} className="font-semibold">Who else wants the seat</button>}
                      <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">HOW THEY SEE YOU: {att.word.toUpperCase()}</div>
                      {whyEl("att" + v.id, att.why)}
                      {kn && <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold mt-2">KAGE RECORD — {kn.toUpperCase()}</div>}
                      {kn && <div style={{ color: T.soft, fontSize: 12 }}>Accepted {dr.accepted} · Rejected {dr.rejected} · Compromised {dr.compromised}</div>}
                      {kn && dr.list.slice().reverse().slice(0, 8).map((d2, i2) => <div key={i2} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{d2.y}: {d2.t}.</div>)}
                      {kn && !dr.list.length && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Nothing on record yet. They have not had to decide anything the world noticed.</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {hub === "society" && (() => {
          const vid = c.village; const A = c.ag || {};
          if (!A.inst || !A.inst[vid] || !villageExists(c, vid)) return <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm sl-society">{preVillage(c) ? "There is no village yet. In the age of the clans there is no Academy, no council and no hospital: there is the clan, its elders and its blood. When a village is founded it will have institutions, posts, generations and districts, and they will show up here." : c.rogue ? "You have no village to belong to. Its institutions go on without you; open its country profile to see them." : "The village has not had a year to decide anything yet. Advance the year once."}</div>;
          const I = instOf(c, vid, true);
          const Pp = (A.posts || {})[vid] || {};
          const succ = (A.succ || []).filter((s2) => s2.vid === vid && !s2.done);
          const gens = (A.gens || []).filter((g) => g.vid === vid && !g.done).sort((a, b) => a.y - b.y);
          const civ = (A.civil || []).filter((x) => !x.done || c.year - x.done <= 12).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || b.y - a.y);
          const vacs = (A.vac || []).filter((x) => c.year - x.y <= 6 && (x.vid === vid || (!x.vid && x.role === "org"))).slice().reverse();
          const vets = (A.vets || []).filter((x) => x.alive && x.vid === vid);
          const K = knowOf(c, vid, true);
          const fams = (A.fams || []).filter((f) => f.vid === vid && !f.gone);
          const tn = civilTension(c, vid, true);
          const kage = c.rank >= 6 && !c.rogue;
          const changed = Object.values(I).reduce((a, x) => a + (x.hist || []).filter((h) => c.year - h.y <= 20).length, 0);
          const Card = ({ children, tone }) => <div className="mb-2" style={{ background: T.panel2, border: "1px solid " + (tone || T.line), borderRadius: 10, padding: "8px 11px" }}>{children}</div>;
          return (
            <div className="sl-society">
              <Hero k="VILLAGE INSTITUTIONS" n={vName2(vid)} line={"Civil tension " + tn.t + "/100" + (tn.why.length ? ": " + tn.why.slice(0, 2).join("; ") + "." : ". Nothing is pulling it apart right now.")}
                stats={[["Creeds changed, 20 yrs", changed], ["Generations", gens.length], ["Open posts", succ.length], ["Civil wars", civ.filter((x) => !x.done).length], ["Veterans", vets.length ? vets.reduce((a, v) => a + Math.round(v.n), 0) + ",000" : 0], ["Districts", distOf(c, vid, true).length]]} />
              <H col={G}>INSTITUTIONS</H>
              <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">What each part of the village believes, since when, and why. {kage ? "You sit in the chair: you can order a new creed." : c.rank >= 4 && !c.rogue ? "You can petition the Kage's office to change one. The head of an institution can order it." : "You are not senior enough to ask for anything yet."}</p>
              {Object.keys(INST12).map((k) => {
                const x = I[k]; const D = INST12[k];
                const canOrder = kage || postHeldBy(c, vid, k) === c.name;
                return (
                  <div key={k} className="mb-2 sl-inst" style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10, padding: "8px 11px" }}>
                    <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{D.n}</span><span style={{ color: T.dim, fontSize: 12 }}>since {x.since}{(x.hist || []).length ? " · changed " + x.hist.length + "×" : ""}</span></div>
                    <div style={{ color: G, fontFamily: SERIF, fontSize: 13, fontStyle: "italic" }}>{"“"}{D.phils[x.p]}.{"”"}</div>
                    {whyEl("inst" + k, instWhy(c, vid, k))}
                    {c.rank >= 4 && !c.rogue && <div className="flex gap-1.5 flex-wrap mt-1.5">{D.phils.map((ph, i) => i === x.p ? null : <button key={i} onClick={() => v12Act("reform", k, i)} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : canOrder ? G : T.soft, fontSize: 12, border: "1px dashed " + (canOrder ? G + "88" : T.line), borderRadius: 6, padding: "1px 7px", textAlign: "left" }}>{canOrder ? "Order: " : "Petition: "}{ph}</button>)}</div>}
                  </div>
                );
              })}
              <H col={T.gold}>OFFICES</H>
              {POSTS12.map(([k, n]) => { const x = Pp[k]; return <div key={k} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-0.5 sl-post"><b>{n}</b>: {x ? (x.vacant ? "vacant" : x.name + (x.you || x.name === c.name ? " (you)" : ", " + x.age) + ", since " + x.since + " · “" + INST12[k].phils[x.p] + "”") : "—"}</div>; })}
              {succ.map((s2) => (
                <div key={s2.id} className="mt-2 p-3 sl-succ" style={{ ...glass(T.gold) }}>
                  <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".2em" }} className="font-bold">OPEN {"·"} {s2.post.toUpperCase()}</div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{cap(s2.why)}. It is decided in {s2.due}.</div>
                  {s2.cands.map((cd, i) => (
                    <div key={i} className="flex justify-between items-center gap-2 mt-1.5">
                      <div><div style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{cd.name}{s2.backed === i ? " ✓" : ""}</div><div style={{ color: T.dim, fontSize: 12 }}>{cd.faction} {"·"} would make it believe {"“"}{INST12[s2.k].phils[cd.p]}{"”"}</div></div>
                      {!cd.you && <button onClick={() => v12Act("back", s2.id, i)} disabled={c.actions < 1 || s2.backed != null || c.rogue} style={{ color: c.actions < 1 || s2.backed != null || c.rogue ? T.dim : T.gold, fontSize: 12, border: "1px solid " + T.line, borderRadius: 6, padding: "2px 10px", flexShrink: 0 }} className="font-semibold">Back</button>}
                    </div>
                  ))}
                  {!s2.stood && c.rank >= 4 && c.age >= 28 && !c.rogue && !kage && <Row label="Stand for it yourself" sub={"You would run " + INST12[s2.k].n.toLowerCase() + ", and could change what it believes."} right="Stand" onClick={() => v12Act("back", s2.id, "self")} disabled={c.actions < 1 || s2.backed != null} tone={T.gold} />}
                </div>
              ))}
              <H col={G}>THE GENERATIONS</H>
              <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Every fourteen years a new generation comes of age, shaped by what it grew up through. They do not have to agree with their parents, and mostly they do not.</p>
              {!gens.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody has come of age with anything to say yet.</div>}
              {gens.map((g) => {
                const C2 = CREEDS[g.creed] || {}; const foe = gens.find((h) => h !== g && C2.vs === h.creed);
                return (
                  <Card key={g.id} tone={foe ? T.blood + "55" : null}>
                    <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{g.n}</span><span style={{ color: T.dim, fontSize: 12 }}>came of age {g.y}</span></div>
                    <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>They believe {C2.d}. Loudest voice: {g.leader}{g.fam ? " (" + (relOf(c, g.leader) || "your family") + ")" : ""}.</div>
                    {foe && <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".1em" }} className="font-bold mt-0.5">AT ODDS WITH {foe.n.toUpperCase()}</div>}
                    <div className="flex items-center gap-2 mt-1"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em", minWidth: 70 }}>INFLUENCE</span><div style={{ flex: 1 }}><Bar v={g.str} col={G} /></div><span style={{ color: T.soft, fontSize: 12 }}>{g.str}</span></div>
                  </Card>
                );
              })}
              {civ.length > 0 && <H col={T.blood}>CIVIL WARS</H>}
              {civ.map((cw) => (
                <Card key={cw.id} tone={cw.done ? null : T.blood + "77"}>
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{cw.n}</span><span style={{ color: T.dim, fontSize: 12 }}>{vName2(cw.vid)} {"·"} {cw.y}{cw.done ? "–" + cw.done : ""}</span></div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{cap(cw.a)} against {cw.b}.{cw.done ? " " + (cw.win === "draw" ? "It ended in a settlement." : cap(cw.win === "a" ? cw.a : cw.b) + " won.") : ""}</div>
                  {whyEl("civ" + cw.id, (cw.why || []).map((w) => w + "."))}
                  {!cw.done && <div className="flex items-center gap-2 mt-1"><span style={{ color: T.dim, fontSize: 12, minWidth: 70 }}>{cw.a.toUpperCase().slice(0, 12)}</span><div style={{ flex: 1 }}><Bar v={cw.str} col={T.blood} /></div><span style={{ color: T.soft, fontSize: 12 }}>{cw.str}%</span></div>}
                  {!cw.done && cw.vid === vid && !c.rogue && (
                    <div className="flex gap-3 flex-wrap mt-1.5">
                      <button onClick={() => v12Act("civil", cw.id, "a")} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : T.soft, fontSize: 12 }} className="font-semibold">Stand with {cw.a}</button>
                      <button onClick={() => v12Act("civil", cw.id, "b")} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : T.soft, fontSize: 12 }} className="font-semibold">Stand with {cw.b}</button>
                      <button onClick={() => v12Act("civil", cw.id, "settle")} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : T.gold, fontSize: 12 }} className="font-semibold">Broker a settlement</button>
                    </div>
                  )}
                </Card>
              ))}
              {vacs.length > 0 && <H col={T.blood}>THE VACUUM</H>}
              {vacs.map((vc) => (
                <Card key={vc.id}>
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">After {vc.who}</span><span style={{ color: T.dim, fontSize: 12 }}>{vc.y}{vc.closed ? "–" + vc.closed : " · still open"}</span></div>
                  {vc.fx.map((x, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}> {x}.</div>)}
                  {!vc.closed && vc.vid === vid && !c.rogue && <Row label="Hold things together" sub="A season spent in the rooms where it is being decided." right="Steady" onClick={() => v12Act("steady", vc.id)} disabled={c.actions < 1} />}
                </Card>
              ))}
              <H col={T.gold}>VETERANS</H>
              {!vets.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody here came back from a war that is still remembered.</div>}
              {vets.map((v) => (
                <div key={v.id} className="mb-1.5">
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}><b>{cap(v.war)}</b>: about {(Math.round(v.n) * 1000).toLocaleString()} left, who {v.won ? "won it" : "lost it"}. They speak through {v.voice}.</div>
                  <div className="flex items-center gap-2"><span style={{ color: T.dim, fontSize: 12, minWidth: 70 }}>BITTERNESS</span><div style={{ flex: 1 }}><Bar v={v.bitter} col={T.blood} /></div><span style={{ color: T.soft, fontSize: 12 }}>{v.bitter}</span></div>
                </div>
              ))}
              <H col={G}>THE CITY</H>
              {cityEl(vid)}
              <H col={G}>RUMOURS</H>
              {Object.keys(KNOW12).map((f) => (
                <div key={f} className="mb-1.5 sl-know">
                  <div className="flex justify-between items-baseline"><span style={{ fontFamily: SERIF, fontSize: 13 }} className="font-bold">{KNOW12[f].n}</span><span style={{ color: T.dim, fontSize: 12 }}>{K[f]}/8</span></div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{K[f] ? KNOW12[f].steps[K[f] - 1] : "Nothing yet"}.{K[f] < 8 ? " Next: " + KNOW12[f].steps[K[f]].toLowerCase() + "." : " There is nothing left to learn."}</div>
                  <Bar v={K[f] * 12.5} col={G} />
                </div>
              ))}
              <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }} className="mb-1">Medicine at 3 or more heals you between years. Weapons against an enemy's weapons moves a war's momentum. Intelligence decides who steals from whom. All of it counts toward the village's influence.</div>
              {(K.log || []).slice().reverse().slice(0, 6).map((e, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}><span style={{ color: T.dim, fontSize: 12 }}>{e.y}</span> {e.t}: {e.how === "developed" ? "developed here" + (e.why ? ", out of " + e.why: ""): e.how === "stolen" ? "stolen from " + vName2(e.from): e.how === "traded" ? "bought from " + vName2(e.from): "brought over by a defector from " + vName2(e.from)}.</div>)}
              <H col={G}>FAMILIES</H>
              <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Not shinobi. The people the wars are fought over, and the streets they built.</p>
              {fams.map((f) => (
                <Card key={f.sur}>
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{cap(f.name)}</span><span style={{ color: T.dim, fontSize: 12 }}>{f.trade}{f.refugee ? " · from the " + landOf(f.refugee).replace(/^the /, "") : ""} {"·"} since {f.since}</span></div>
                  <div className="flex items-center gap-2"><span style={{ color: T.dim, fontSize: 12, minWidth: 70 }}>FORTUNE</span><div style={{ flex: 1 }}><Bar v={f.fortune} col={T.gold} /></div><span style={{ color: T.soft, fontSize: 12 }}>{f.fortune}</span></div>
                  {(f.hist || []).slice(-3).reverse().map((h, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}><span style={{ color: T.dim, fontSize: 12 }}>{h.y}</span> {cap(h.t)}.</div>)}
                </Card>
              ))}
            </div>
          );
        })()}

        {hub === "law" && (
          <>
            <Hero k="THE LAW" n={I && I.seated ? "You sit in the sixth chair" : I && I.arbiterName ? "Tetsu has an Arbiter" : "The sixth chair"}
              stats={[["Authority", I && I.authority != null ? I.authority : "—"], ["Legitimacy", I && I.legit != null ? I.legit : "—"], ["Docket", I && I.seated ? (I.docket || []).filter((x) => !x.done).length : "—"], ["Precedents", I ? (I.precedents || []).length : 0], ["Treaties", I ? (I.treaties || []).filter((t2) => !t2.broken).length : 0], ["Crises remembered", I ? (I.memory || []).length : 0]]} />
            <Door n="The Iron Scales" sub={I && I.seated ? "Your court at Tetsu." : "The court at Tetsu, and whoever sits in its sixth chair."} on={() => openIron()} tone={IRON} />
            <Door n="The Iron Vault" sub="Where the five nations keep the people they cannot keep anywhere else." on={() => openVault()} />
            <Door n="The Standing Orders" sub="The rules the Scales run on." on={() => { setRuleSec(null); setModal("rulebook"); }} />
            {(() => { const b = acts.find((a) => a.id === "bench"); return b ? <Door n="The Tribunal" sub={b.sub} on={() => { if (!b.disabled) b.onClick(); }} /> : null; })()}
            {I && I.crisis && <div style={{ ...glass(T.blood), marginTop: 8 }} className="p-3"><div style={{ color: T.blood, fontSize: 12, letterSpacing: ".2em" }} className="font-bold">CONSTITUTIONAL CRISIS</div><div style={{ fontFamily: SERIF, fontSize: 14 }} className="font-bold">{I.crisis.n}</div></div>}
            <H col={IRON}>THE COURT REMEMBERS</H>
            {!(I && (I.memory || []).length) && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">The court has not been tested yet. It will be.</div>}
            {((I && I.memory) || []).slice().reverse().map((m, i) => (
              <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1"><b>{m.n}</b> {m.how === "firm" ? "the court stood firm": m.how === "bend" ? "the court gave ground": "a convention was called"}, and {m.held ? "it held": "it did not hold"}{m.by && m.by !== "Tetsu" ? " (" + (m.by === c.name ? "you": m.by) + ")": ""}.</div>
            ))}
          </>
        )}
      </Modal>
    );
  })());
}

export function newsModal(game) {
  const { modal, c, timesSec, accent, setModal, skin, V, setTimesSec } = game;
  return (modal === "news" && (() => {
    const secOf = (n) => SECTION_OF[n.cat] || "politics";
    const all = c.news || [];
    const bigs = all.filter((n) => n.big);
    const items = timesSec === "front" ? (bigs.length ? bigs : all).slice(0, 40)
      : timesSec === "rumours" ? [] : all.filter((n) => secOf(n) === timesSec);
    const lead = items[0];
    const rest = items.slice(1);
    const RS = { confirmed: T.good, suspected: T.gold, rumoured: T.soft, classified: T.blood };
    const count = (k) => (k === "front" ? all.filter((n) => n.big).length : k === "rumours" ? (c.rumours || []).length : all.filter((n) => secOf(n) === k).length);
    return (
      <Modal wide title={"THE SHINOBI TIMES"} accent={accent} onClose={() => setModal(null)}>
        {/* masthead */}
        <div style={{ borderBottom: "3px double " + T.line, marginBottom: 12, paddingBottom: 8 }}>
          <div className="flex items-baseline justify-between gap-2">
            <div style={{ fontFamily: SERIF, fontSize: 25, letterSpacing: "-.02em", lineHeight: 1 }} className="font-bold">The Shinobi Times</div>
            <div style={{ color: accent, fontSize: 15 }}>{skin.mark}</div>
          </div>
          <div className="flex items-center justify-between mt-1.5" style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }}>
            <span>{AH(c.year)} · NO. {all.length}</span>
            <span style={{ color: accent }}>{skin.label}</span>
            <span>{(V ? V.land : "").toUpperCase()}</span>
          </div>
        </div>
        {/* sections */}
        <div className="flex gap-1.5 mb-3 overflow-x-auto sl-quick">
          {TIMES_SECTIONS.map(([k2, n2]) => {
            const on = timesSec === k2;
            return (
              <button key={k2} onClick={() => setTimesSec(k2)}
                style={{ flexShrink: 0, background: on ? accent + "22" : "transparent", border: "1px solid " + (on ? accent : T.line), color: on ? accent : T.dim, borderRadius: 99, fontSize: 12, letterSpacing: ".12em" }}
                className="sl-card px-2.5 py-1 font-bold">{n2} {count(k2)}</button>
            );
          })}
        </div>
        {timesSec === "rumours" && (
          <>
            <p style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-3">What people are saying, marked by how sure anybody is. The Times prints rumours as rumours. Most papers do not.</p>
            {!(c.rumours || []).length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody is saying anything worth printing. Yet.</div>}
            {(c.rumours || []).map((r, i) => (
              <div key={i} className="mb-2.5" style={{ borderLeft: "2px solid " + (RS[r.s] || T.line), paddingLeft: 9 }}>
                <span style={{ color: RS[r.s] || T.dim, fontSize: 12, letterSpacing: ".2em", border: "1px solid " + (RS[r.s] || T.line), borderRadius: 3, padding: "1px 5px" }} className="font-bold">{RUMOUR_STATUS[r.s] || "RUMOURED"}</span>
                <div style={{ fontFamily: SERIF, fontSize: 12.5, lineHeight: 1.35, marginTop: 3 }}>{r.s === "classified" ? r.t.replace(/[A-Z][a-z]+ [A-Z][a-z]+/g, "\u2588\u2588\u2588\u2588\u2588") : r.t}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>{AH(r.y)}{r.src ? " · source: " + r.src : ""}</div>
              </div>
            ))}
          </>
        )}
        {timesSec !== "rumours" && !items.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing has been filed under this section yet.</div>}
        {/* lead story */}
        {timesSec !== "rumours" && lead && (
          <div className={"sl-in mb-4" + (lead.kage ? " news-kage" : "")} style={lead.kage
            ? { border: "1px solid " + T.gold + "77", background: "linear-gradient(160deg," + T.gold + "14, rgba(6,8,14,.6))", borderRadius: 12, padding: 14, marginBottom: 16, boxShadow: "0 0 40px " + T.gold + "1c" }
            : { borderBottom: "1px solid " + T.line, paddingBottom: 12 }}>
            {lead.kage && <div style={{ color: T.gold, fontSize: 12, letterSpacing: ".28em" }} className="font-bold mb-1.5">◆ THE SEAT CHANGES HANDS ◆</div>}
            <div style={{ color: lead.kage ? T.gold : CAT_COL[lead.cat] || accent, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-1">{lead.cat}</div>
            <div style={{ fontFamily: SERIF, fontSize: 20, lineHeight: 1.16, letterSpacing: "-.01em" }} className="font-bold mb-1.5">{lead.txt}</div>
            {(() => {
              /* the same story from three desks, and what you know that they do not */
              const x = (c.chron || []).find((y) => y.txt === lead.txt) || (c.chron || []).slice().reverse().find((y) => y.y === lead.year && y.views && lead.txt.includes(y.txt.split(",")[0]));
              const who = (subjOf(c, x || { txt: lead.txt, y: lead.year }).p || [])[0];
              const rm = (c.rumours || []).find((r) => who && (r.about === who || r.t.includes(who)));
              const rows = [];
              if (x && x.views) { rows.push(["OFFICIAL", x.views.off, T.soft]); rows.push(["RUMOUR", x.views.pub, T.gold]); }
              else if (rm) rows.push([RUMOUR_STATUS[rm.s] || "RUMOUR", rm.t, T.gold]);
              if (x && x.truth && !x.revealed) rows.push(["CLASSIFIED", x.line === c.name || isAncestor(c, x.line) ? "You know what the paper does not: " + x.truth + "." : "Records exist that say something else. They are sealed.", T.blood]);
              if (!rows.length) return null;
              return <div className="mb-2 space-y-0.5">{rows.map(([k2, t2, col2]) => <div key={k2} style={{ fontFamily: SERIF, fontSize: 12.5, color: T.soft }}><b style={{ color: col2, fontSize: 12, letterSpacing: ".2em", marginRight: 6 }}>{k2}</b>{t2}</div>)}</div>;
            })()}
            <div style={{ color: T.dim, fontSize: 12, fontStyle: "italic" }}>
              {lead.year != null ? AH(lead.year) : "year " + lead.age}{lead.age != null ? " · you were " + lead.age : ""}
            </div>
          </div>
        )}
        {/* the rest, in columns on anything wider than a phone */}
        {timesSec !== "rumours" && (
          <div style={{ columnGap: 18 }} className="sm:columns-2">
            {rest.map((n, i) => (
              <div key={i} className={"mb-3" + (n.kage ? " news-kage" : "")} style={{ breakInside: "avoid", borderLeft: "2px solid " + (n.kage ? T.gold : CAT_COL[n.cat] || T.line), paddingLeft: 9, background: n.kage ? "linear-gradient(90deg," + T.gold + "12, transparent)" : "none", borderRadius: n.kage ? 6 : 0 }}>
                <div style={{ color: CAT_COL[n.cat] || T.dim, fontSize: 12, letterSpacing: ".2em" }} className="font-bold">{n.cat}</div>
                <div style={{ fontFamily: SERIF, fontSize: n.big ? 14 : 12.5, lineHeight: 1.32 }} className={n.big ? "font-bold" : ""}>{n.txt}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>{n.year != null ? AH(n.year) : "year " + n.age}</div>
              </div>
            ))}
          </div>
        )}
        {timesSec === "front" && (c.rumours || []).length > 0 && (
          <div style={{ borderTop: "3px double " + T.line, marginTop: 8, paddingTop: 8 }}>
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">HEARD ON THE STREET</div>
            {(c.rumours || []).slice(0, 3).map((r, i) => <div key={i} style={{ fontFamily: SERIF, fontSize: 12, color: T.soft }}><b style={{ color: RS[r.s], fontSize: 12, letterSpacing: ".14em" }}>{RUMOUR_STATUS[r.s]}</b> {r.s === "classified" ? "A matter the council has sealed." : r.t}</div>)}
          </div>
        )}
      </Modal>
    );
  })());
}

export function landsModal(game) {
  const { modal, c, setModal, setLandsTab, landsTab, landPick, setLandPick, whyEl, softEl, cityEl, setEventId, v11Act,
    setChronBrowse, setChronTab, setChronLimit, orgUi } = game;
  return (modal === "lands" && (() => {
    const W = c.world || {};
    const lands = W.lands || {};
    const vs = VILLAGES.filter((v) => villageExists(c, v.id));
    const orgs = (c.orgs || []).filter((o) => !o.gone);
    const mine = c.org && orgs.find((o) => o.id === c.org.id);
    const H = ({ children, col }) => <div style={{ color: col || T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">{children}</div>;
    const Bar = ({ v, col }) => <div style={{ height: 4, background: "rgba(0,0,0,.5)", borderRadius: 99 }}><div style={{ width: cl(v) + "%", height: "100%", background: col, borderRadius: 99 }} /></div>;
    const G = T.gold;
    return (
      <Modal wide title="LANDS AND ORGANISATIONS" accent={G} onClose={() => setModal(null)}>
        <div className="flex gap-1.5 mb-3 flex-wrap">
          {[["lands", "The People"], ["orgs", "Organisations"]].map(([k2, n2]) => (
            <button key={k2} onClick={() => setLandsTab(k2)} style={{ background: landsTab === k2 ? G : T.panel2, color: landsTab === k2 ? "#0b0d11" : T.soft, border: "1px solid " + (landsTab === k2 ? G : T.line), borderRadius: 99 }} className="px-3 py-1.5 text-xs font-semibold">{n2}</button>
          ))}
        </div>
        {landsTab === "lands" && landPick && (() => {
          const v = VILLAGES.find((x) => x.id === landPick); const Ld = lands[landPick];
          if (!v || !Ld) return null;
          const ln = c.line && c.line[v.id];
          const dm = c.daimyo && c.daimyo[v.id];
          const out = (W.refugees || []).filter((r) => r.from === v.id && !r.settled);
          const inn = (W.refugees || []).filter((r) => r.to === v.id && !r.settled);
          const dzs = (W.disasters || []).filter((d) => d.vid === v.id).slice(-5).reverse();
          const mv = (W.movements || []).filter((m) => m.vid === v.id).slice(-5).reverse();
          const hist = chronAbout(c, "v", v.id).sort((a, b) => b.y - a.y).slice(0, 10);
          const hs = Ld.hist || [];
          const foes = atWarWith(c, v.id);
          const kv = (k2, v2) => <div className="flex justify-between gap-2" style={{ borderBottom: "1px dotted " + T.line, padding: "3px 0", fontSize: 12 }}><span style={{ color: T.dim }}>{k2}</span><span style={{ textAlign: "right" }}>{v2}</span></div>;
          return (
            <>
              <button onClick={() => setLandPick(null)} style={{ color: T.dim, fontSize: 12 }} className="mb-2">{"\u2190"} all lands</button>
              <div style={{ ...glass(G) }} className="p-3.5 mb-3">
                <div style={{ color: G, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">COUNTRY PROFILE</div>
                <div style={{ fontFamily: SERIF, fontSize: 20 }} className="font-bold">The {v.land}</div>
                <div className="mt-2">
                  {kv("Population", (Ld.pop * 1000).toLocaleString() + (Ld.peak && Ld.peak > Ld.pop ? " (peak " + (Ld.peak * 1000).toLocaleString() + ")" : ""))}
                  {kv("Government", dm ? "Daimyo " + dm.name + (dm.since ? ", since " + dm.since : "") : "A daimyo nobody outside the court can name")}
                  {kv("Hidden village", villageExists(c, v.id) ? v.name : "none")}
                  {kv("Kage", ln && ln.current ? ln.current.name + (ln.current.caretaker ? " (acting)" : "") + (ln.current.from ? ", since " + ln.current.from : "") : "none")}
                  {kv("Prosperity", Ld.prosper + " / 100")}
                  {whyEl("pro" + v.id, whyProsper(c, v.id))}
                  {kv("Prices", Ld.price + (Ld.price > 110 ? ", dear" : Ld.price < 98 ? ", cheap" : ", normal"))}
                  {whyEl("pri" + v.id, whyPrice(c, v.id))}
                  {v.id !== c.village || c.rogue ? kv("How they see you", attitudeOf(c, v.id).word) : null}
                  {(v.id !== c.village || c.rogue) && whyEl("att2" + v.id, attitudeOf(c, v.id).why)}
                  {kv("Shortages", Ld.shortage || "none")}
                  {kv("At war with", foes.length ? joinList(foes.map(vName2)) : "nobody")}
                  {kv("Refugees", (out.length ? (out.reduce((a, r) => a + r.n, 0) * 1000).toLocaleString() + " have fled" : "none fleeing") + " · " + (inn.length ? (inn.reduce((a, r) => a + r.n, 0) * 1000).toLocaleString() + " sheltering here" : "none sheltering"))}
                </div>
                {hs.length > 2 && (
                  <div className="mt-3">
                    <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold mb-1">PROSPERITY, LAST {hs.length} YEARS</div>
                    <div className="flex items-end gap-px" style={{ height: 38 }}>
                      {hs.map((h, i) => <div key={i} title={String(h)} style={{ flex: 1, height: Math.max(2, h * 0.38), background: h >= 60 ? T.good : h >= 35 ? G : T.blood, opacity: .45 + (i / hs.length) * .55, borderRadius: 1 }} />)}
                    </div>
                  </div>
                )}
              </div>
              {(() => {
                const A = c.ag || {}; if (!A.know) return null;
                const vid2 = v.id; const I2 = A.inst && A.inst[vid2];
                const K2 = knowOf(c, vid2, true);
                const sc = Object.entries(A.scars || {}).filter(([k2, s2]) => k2.split("|").includes(vid2) && s2.n >= 3).sort((a, b) => b[1].n - a[1].n);
                const gs = (A.gens || []).filter((g) => g.vid === vid2 && !g.done);
                const cw = (A.civil || []).filter((x) => x.vid === vid2);
                const tn = I2 ? civilTension(c, vid2, true) : null;
                return (
                  <div className="sl-land12">
                    <H col={G}>INFLUENCE</H>
                    {softEl(vid2)}
                    {villageExists(c, vid2) && <><H col={G}>THE CITY</H>{cityEl(vid2)}</>}
                    {I2 && <H col={G}>WHAT ITS INSTITUTIONS BELIEVE</H>}
                    {I2 && Object.keys(INST12).map((k) => <div key={k} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}><b>{INST12[k].n}</b>: {"“"}{INST12[k].phils[I2[k].p]}{"”"} <span style={{ color: T.dim, fontSize: 12 }}>since {I2[k].since}</span></div>)}
                    {tn && <div style={{ color: tn.t >= 50 ? T.blood : T.dim, fontSize: 12, marginTop: 4 }}>Civil tension {tn.t}/100{tn.why.length ? ": " + tn.why.join("; ") : ""}.</div>}
                    <H col={G}>WHAT IT KNOWS</H>
                    {Object.keys(KNOW12).map((f) => <div key={f} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}><b>{KNOW12[f].n}</b> {K2[f]}/8: {K2[f] ? KNOW12[f].steps[K2[f] - 1] : "nothing yet"}.</div>)}
                    {gs.length > 0 && <H col={G}>ITS GENERATIONS</H>}
                    {gs.map((g) => <div key={g.id} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}><b>{g.n}</b> ({g.y}): they believe {(CREEDS[g.creed] || {}).d}. Influence {g.str}.</div>)}
                    {sc.length > 0 && <H col={T.blood}>WAR SCARS</H>}
                    {sc.map(([k2, s2]) => { const o = k2.split("|").find((y2) => y2 !== vid2); return <div key={k2} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>With <b>{vName2(o)}</b>: resentment {Math.round(s2.n)}{s2.gen ? ", " + s2.gen + " generation" + (s2.gen === 1 ? "" : "s") + " on" : ""}. {s2.why.slice(-3).map((w) => w.y + ": " + w.t).join("; ")}.</div>; })}
                    {cw.length > 0 && <H col={T.blood}>CIVIL WARS</H>}
                    {cw.map((x2) => <div key={x2.id} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}><b>{x2.n}</b> ({x2.y}{x2.done ? "–" + x2.done : ", still going"}): {x2.a} against {x2.b}{x2.done ? ". " + (x2.win === "draw" ? "It ended in a settlement." : cap(x2.win === "a" ? x2.a : x2.b) + " won.") : "."}</div>)}
                  </div>
                );
              })()}
              {(W.places || []).filter((p2) => p2.vid === v.id).length > 0 && <H col={G}>PLACES</H>}
              {(W.places || []).filter((p2) => p2.vid === v.id).map((p2) => (
                <div key={p2.id} className="flex justify-between gap-2 items-baseline mb-1" style={{ fontFamily: SERIF, fontSize: 12.5 }}>
                  <span style={{ color: T.soft }}><b>{p2.n}</b> <span style={{ color: T.dim, fontSize: 12 }}>{((PLACE_STAGES[p2.kind] || [])[p2.stage] || ["Place"])[0]} · since {p2.y}{p2.dead ? " · " + p2.dead.toLocaleString() + " dead" : ""}</span></span>
                  <span className="flex gap-2 shrink-0">
                    {p2.event && <button onClick={() => { setEventId(p2.event); setModal("event"); }} style={{ color: T.dim, fontSize: 12 }}>record</button>}
                    <button onClick={() => v11Act("visit", p2.id)} disabled={c.actions < 1} style={{ color: c.actions < 1 ? T.dim : G, fontSize: 12 }} className="font-semibold">visit</button>
                  </span>
                </div>
              ))}
              {dzs.length > 0 && <H col={T.blood}>DISASTERS</H>}
              {dzs.map((d, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{d.y}: {d.n}{d.relief ? ", relief sent " + d.relief + " time" + (d.relief === 1 ? "" : "s") : ""}.</div>)}
              {mv.length > 0 && <H col={G}>MOVEMENTS</H>}
              {mv.map((m) => <div key={m.id} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{m.n} ({m.founded}): {m.goal.toLowerCase()}: {m.done ? (m.outcome === "won" ? "won, " + m.done: "finished, " + m.done): "support " + m.str}.</div>)}
              <H col={G}>ITS HISTORY</H>
              {!hist.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing written down yet.</div>}
              {hist.map((x) => <button key={x.id} onClick={() => { setEventId(x.id); setModal("event"); }} style={{ display: "block", textAlign: "left", color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1"><span style={{ color: T.dim, fontSize: 12 }}>{x.y} AH</span> {x.txt}</button>)}
              {hist.length > 0 && <button onClick={() => { setChronBrowse({ k: "v", id: v.id }); setChronTab("chron"); setChronLimit(120); setModal("chronicle"); }} style={{ color: G, fontSize: 12 }} className="mt-2 font-semibold">The whole of it in the Chronicle {"\u2192"}</button>}
            </>
          );
        })()}
        {landsTab === "lands" && !landPick && (
          <>
            <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-2">The people who pay for every war in this world, and what it costs them. Mission pay follows the price of bread: the Kage's office pays more when everything costs more. Open a country for its whole profile.</p>
            {vs.map((v) => {
              const Ld = lands[v.id]; if (!Ld) return null;
              const foes = atWarWith(c, v.id);
              const pcol = Ld.prosper >= 60 ? T.good : Ld.prosper >= 35 ? G : T.blood;
              return (
                <div key={v.id} style={{ background: T.panel2, border: "1px solid " + (v.id === c.village ? G + "88" : T.line), borderRadius: 10 }} className="p-3 mb-2">
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <button onClick={() => setLandPick(v.id)} style={{ fontFamily: SERIF, fontSize: 14.5, textAlign: "left" }} className="font-bold">{v.land}{v.id === c.village ? " · home" : ""} <span style={{ color: G, fontSize: 12 }}>{"\u203a"}</span></button>
                    <span style={{ color: T.dim, fontSize: 12 }}>{(Ld.pop * 1000).toLocaleString()} people {"·"} prices {Ld.price}{Ld.price > 110 ? " ↑" : Ld.price < 98 ? " ↓" : ""}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em", minWidth: 78 }}>PROSPERITY</span><div style={{ flex: 1 }}><Bar v={Ld.prosper} col={pcol} /></div><span style={{ color: pcol, fontSize: 12 }}>{Ld.prosper}</span></div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 5 }}>
                    {foes.length ? "At war with " + joinList(foes.map(vName2)) + ". " : ""}
                    {Ld.shortage ? "There is no " + Ld.shortage + " to be had. " : ""}
                    {Ld.displaced ? (Ld.displaced * 1000).toLocaleString() + " have fled in living memory. " : ""}
                    {Ld.rebuild ? "Still rebuilding, " + Ld.rebuild + " years to go. " : ""}
                    {!foes.length && !Ld.shortage && !Ld.rebuild ? (Ld.prosper >= 60 ? "A good time to be alive here." : "Getting by.") : ""}
                  </div>
                  {v.id === c.village && (
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2" style={{ fontSize: 12 }}>
                      {landTrades(Ld, !!(foes.length || c.war)).map(([k2, v2]) => <span key={k2} style={{ color: T.dim }}>{k2} <b style={{ color: T.soft }}>{v2}%</b></span>)}
                    </div>
                  )}
                </div>
              );
            })}
            {(W.refugees || []).filter((r) => !r.settled).length > 0 && <H col={G}>ON THE ROADS</H>}
            {(W.refugees || []).filter((r) => !r.settled).map((r, i) => (
              <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1">{(r.n * 1000).toLocaleString()} from the {landOf(r.from)}{r.to ? ", living in camps in the " + landOf(r.to) : ", with nowhere to go"}, since {r.year}.</div>
            ))}
            {(W.settlements || []).length > 0 && <H col={G}>TOWNS THAT WERE NOT THERE BEFORE</H>}
            {(W.settlements || []).map((s2, i) => (
              <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1"><b>{s2.name}</b>, in the {s2.land}: founded {s2.founded} by {(s2.pop * 1000).toLocaleString()} who fled the {landOf(s2.from)}.</div>
            ))}
          </>
        )}
        {landsTab === "orgs" && (
          <>
            <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-2">Not every life runs through a village or away from one. These answer to their own leaders, keep their own histories and fight their own rivals, and you can belong to one of them as well as to whatever else you are.</p>
            {mine && (() => {
              const d = orgDef(mine.id) || { head: "Leader", work: "Help", stances: [] };
              const lead = mine.leader === c.name;
              const rankN = lead ? d.head : ORG_RANKS[c.org.rank] || "Member";
              return (
                <div style={{ ...glass(G) }} className="p-3.5 mb-3">
                  <div style={{ color: G, letterSpacing: ".22em", fontSize: 12 }} className="font-bold">YOUR ORGANISATION</div>
                  <div style={{ fontFamily: SERIF, fontSize: 17 }} className="font-bold">{mine.n}</div>
                  <div style={{ color: T.dim, fontSize: 12 }}>{rankN} {"·"} standing inside {c.org.rep || 0} {"·"} since {c.org.since}</div>
                  <div className="mt-2">
                    <Row label={d.work} sub="A season's work for them. Pays, and they notice." right="Work" onClick={() => orgUi("work", mine.id)} disabled={c.actions < 1} tone={G} />
                    {!lead && <Row label={c.org.rank < 2 ? "Ask to rise to " + ORG_RANKS[c.org.rank + 1] : "Take the organisation"} sub={"Needs standing " + 30 * (c.org.rank + 1) + " inside it and power " + (40 + c.org.rank * 15) + "."} right="Rise" onClick={() => orgUi("rise", mine.id)} disabled={c.actions < 1} />}
                    {lead && (d.stances || []).map(([k2, n2]) => <Row key={k2} label={n2} sub={mine.stance === k2 ? "This is what the organisation does now." : "Change what the organisation does."} right={mine.stance === k2 ? "Current" : "Decide"} onClick={() => orgUi("stance", mine.id, k2)} disabled={mine.stance === k2} tone={mine.stance === k2 ? T.good : null} />)}
                    <Row label="Leave them" sub="Some of them let you." right="Leave" onClick={() => orgUi("leave", mine.id)} disabled={c.actions < 1} tone={T.blood} />
                  </div>
                </div>
              );
            })()}
            {orgs.map((o) => {
              const d = orgDef(o.id) || { head: "Leader", d: "A band of people with nowhere else to go.", req: () => false, reqTxt: "They do not take applications", stances: [] };
              const rv = o.rival && orgs.find((x) => x.id === o.rival);
              const st = (d.stances || []).find((x) => x[0] === o.stance);
              return (
                <div key={o.id} style={{ background: T.panel2, border: "1px solid " + (c.org && c.org.id === o.id ? G + "88" : T.line), borderRadius: 10 }} className="p-3 mb-2">
                  <div className="flex justify-between items-baseline gap-2 flex-wrap">
                    <span style={{ fontFamily: SERIF, fontSize: 14.5 }} className="font-bold">{o.n}</span>
                    <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em" }}>{o.kind.toUpperCase()}</span>
                  </div>
                  <div style={{ color: T.dim, fontSize: 12 }}>{d.head}: {o.leader === c.name ? "you" : o.leader} {"·"} {o.members} members {"·"} founded {o.founded}{rv ? " · rival: " + rv.n : ""}</div>
                  <div className="flex items-center gap-2 mt-1.5"><span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em", minWidth: 70 }}>STRENGTH</span><div style={{ flex: 1 }}><Bar v={o.str} col={G} /></div><span style={{ color: T.soft, fontSize: 12 }}>{o.str}</span></div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 4 }}>{d.d}{st ? " Right now: " + st[1].toLowerCase() + "." : ""}</div>
                  {(o.doctrine || o.founder) && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12, marginTop: 2 }}>{o.doctrine ? "Doctrine: \u201c" + o.doctrine + ".\u201d " : ""}{o.founder ? "Founded by " + o.founder + "." : ""}{o.splitFrom ? " Split from " + o.splitFrom + "." : ""}</div>}
                  {o.origin && whyEl("org" + o.id, [o.origin + ".", o.doctrine ? "Its doctrine, \u201c" + o.doctrine + "\u201d, is what that origin taught it." : null, (o.hist || []).length ? "Since then: " + (o.hist || []).slice(-1)[0].t : null].filter(Boolean))}
                  {(o.hist || []).slice(-2).map((h, i) => <div key={i} style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>{h.y}: {h.t}</div>)}
                  {!c.org && !o.custom && <button onClick={() => orgUi("join", o.id)} disabled={c.actions < 1 || !d.req(c)} style={{ color: d.req(c) ? G : T.dim, fontSize: 12, marginTop: 4 }}>{d.req(c) ? "Join them" : "They want: " + d.reqTxt}</button>}
                </div>
              );
            })}
          </>
        )}
      </Modal>
    );
  })());
}

export function chronicleModal(game) {
  const { modal, c, chronFilter, chronBrowse, setChronBrowse, setChronLimit, setChronOpen, chronLimit, setModal,
    setChronTab, chronTab, setChronFilter, chronOpen, setEventId } = game;
  return (modal === "chronicle" && (() => {
    const GOLD = T.gold;
    const all = (c.chron || []).slice();
    const anc = (c.ancestors || []);
    const lineNames = [c.name].concat(anc.map((a) => a.name));
    const catCol = { war: T.blood, courts: IRON, deaths: T.dim, outlaws: T.blood, beasts: T.epic || GOLD, villages: GOLD, legend: GOLD };
    const byCat = (x) => chronFilter === "all" ? true : chronFilter === "line" ? lineNames.includes(x.line) : chronFilter === "legend" ? (x.cat === "legend" || x.legend) : x.cat === chronFilter;
    const bk = chronBrowse.k;
    const shown = (bk === "cat" ? all.filter(byCat) : bk === "court" ? all.filter((x) => x.cat === "courts") : chronBrowse.id == null ? [] : chronAbout(c, bk, chronBrowse.id))
      .sort((a, b) => b.y - a.y || b.id - a.id);
    /* the values each way of browsing can take, from what is actually in the record */
    const tally = (f) => { const m = {}; all.forEach((x) => f(subjOf(c, x), x).forEach((k) => { m[k] = (m[k] || 0) + 1; })); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
    const browseVals = bk === "dec" ? Object.entries(all.reduce((m, x) => { const d = Math.floor(x.y / 10) * 10; m[d] = (m[d] || 0) + 1; return m; }, {})).sort((a, b) => b[0] - a[0]).map(([k, n]) => [+k, k + "s", n])
      : bk === "era" ? ERAS.map((e) => [e.id, e.n, all.filter((x) => eraAtYear(x.y) === e.id).length]).filter((r) => r[2])
      : bk === "w" ? GREAT_WARS.map((g) => [g.no, "The " + (ORDINALS[g.no - 1] || "") + " Great War", all.filter((x) => subjOf(c, x).w === g.no).length]).filter((r) => r[2])
      : bk === "v" ? tally((sj) => sj.v).map(([k, n]) => [k, vName2(k), n])
      : bk === "p" ? tally((sj, x) => sj.p.concat(x.line && !sj.p.includes(x.line) ? [x.line] : [])).filter((r) => r[1] >= 2).slice(0, 40).map(([k, n]) => [k, k, n])
      : bk === "cl" ? tally((sj) => sj.cl).map(([k, n]) => [k, "The " + k, n])
      : bk === "o" ? tally((sj) => sj.o).map(([k, n]) => [k, ((c.orgs || []).find((o) => o.id === k) || { n: k }).n, n])
      : [];
    const goSubj = (k, id) => { setChronBrowse({ k, id }); setChronLimit(120); setChronOpen(null); };
    const list = shown.slice(0, chronLimit);
    const led = (id) => all.filter((x) => x.cause === id);
    const relWord = (r) => (r >= 75 ? "close" : r >= 55 ? "warm" : r >= 35 ? "cool" : "estranged");
    const H = ({ children, col }) => <div style={{ color: col || T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-4 mb-2">{children}</div>;
    const Rec = ({ a, live }) => (
      <div style={{ background: T.panel2, border: "1px solid " + (a.impact === "Legendary" ? GOLD : T.line), borderLeft: "3px solid " + (a.impact === "Legendary" || a.impact === "Major" ? GOLD : T.line), borderRadius: 10 }} className="p-3 mb-2">
        <div className="flex justify-between items-baseline gap-2">
          <span style={{ fontFamily: SERIF, fontSize: 15.5 }} className="font-bold">{a.name.toUpperCase()}{live ? "" : ": HISTORICAL RECORD"}</span>
          <span style={{ color: GOLD, fontSize: 12, letterSpacing: ".14em", whiteSpace: "nowrap" }} className="font-bold">{a.impact.toUpperCase()}</span>
        </div>
        {!live && relOf(c, a.name) && <div style={{ color: T.dim, fontSize: 12 }}>Your {relOf(c, a.name)}</div>}
        <div className="grid gap-x-4 gap-y-0.5 mt-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", fontSize: 12 }}>
          {[["Born", AH(a.born)], [live ? "Now" : "Died", live ? "age " + a.age : AH(a.died) + ", at " + a.age], ["Village", a.village], ["Clan", a.clan], ["Rank achieved", a.rank], ["Wars", a.wars], ["Students", a.students], ["Children", a.children], ["Major rulings", a.rulings], ["Confirmed kills", a.kills]].map(([k2, v]) => (
            <div key={k2} className="flex justify-between gap-2" style={{ borderBottom: "1px dotted " + T.line, padding: "2px 0" }}><span style={{ color: T.dim }}>{k2}</span><span style={{ color: T.text, textAlign: "right" }}>{v}</span></div>
          ))}
        </div>
        <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 6 }}><b>Known for:</b> {a.knownFor}.{live ? "" : " " + cap(a.cause || "died") + "."}</div>
        {a.legend && <div style={{ color: GOLD, fontFamily: SERIF, fontSize: 12, marginTop: 4, fontStyle: "italic" }}>Popular legend: {a.legend}</div>}
      </div>
    );
    return (
      <Modal wide title="CHRONICLE" accent={GOLD} onClose={() => { setChronOpen(null); setModal(null); }}>
        <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
          The history this world has actually had: what happened, what caused it, what it led to, and what people were told. It outlives you. {AH(c.year)}.
        </p>
        {currentAgeName(c) && <div style={{ color: GOLD, fontSize: 12, letterSpacing: ".24em" }} className="font-bold mb-3">CURRENT AGE: {currentAgeName(c).toUpperCase()}</div>}
        <div className="flex gap-1.5 mb-3 flex-wrap">
          {[["chron", "The Chronicle"], ["line", "Lineage"], ["deeds", "Deeds of the Age"]].map(([k2, n2]) => (
            <button key={k2} onClick={() => setChronTab(k2)} style={{ background: chronTab === k2 ? GOLD : T.panel2, color: chronTab === k2 ? "#0b0d11" : T.soft, border: "1px solid " + (chronTab === k2 ? GOLD : T.line), borderRadius: 99 }} className="px-3 py-1.5 text-xs font-semibold">{n2}</button>
          ))}
        </div>

        {chronTab === "chron" && (
          <>
            <div className="flex gap-1 mb-2 overflow-x-auto sl-quick items-center">
              <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em", flexShrink: 0 }} className="font-bold mr-1">BROWSE BY</span>
              {CHRON_BROWSE.map(([k2, n2]) => (
                <button key={k2} onClick={() => { setChronBrowse({ k: k2, id: null }); setChronLimit(120); setChronOpen(null); }} style={{ flexShrink: 0, background: bk === k2 ? GOLD : "transparent", color: bk === k2 ? "#0b0d11" : T.soft, border: "1px solid " + (bk === k2 ? GOLD : T.line), borderRadius: 6, padding: "0 9px", height: 24, fontSize: 12, fontWeight: 700 }}>{n2}</button>
              ))}
            </div>
            {bk === "cat" && (
            <div className="flex gap-1.5 mb-3 overflow-x-auto sl-quick">
              {CHRON_CATS.map(([k2, n2]) => (
                <button key={k2} onClick={() => { setChronFilter(k2); setChronLimit(120); }} style={{ flexShrink: 0, background: chronFilter === k2 ? GOLD + "22" : T.s0, border: "1px solid " + (chronFilter === k2 ? GOLD : T.line), color: chronFilter === k2 ? T.text : T.dim, borderRadius: 99, padding: "0 11px", height: 28, fontSize: 12, fontWeight: 700 }}>{n2}</button>
              ))}
            </div>
            )}
            {bk !== "cat" && bk !== "court" && (
              <div className={"flex gap-1.5 mb-3 sl-quick " + (bk === "dec" ? "overflow-x-auto" : "flex-wrap")}>
                {!browseVals.length && <span style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Nothing in the record to browse this way yet.</span>}
                {browseVals.map(([id2, n2, cnt]) => (
                  <button key={String(id2)} onClick={() => goSubj(bk, id2)} style={{ flexShrink: 0, background: chronBrowse.id === id2 ? GOLD + "22" : T.s0, border: "1px solid " + (chronBrowse.id === id2 ? GOLD : T.line), color: chronBrowse.id === id2 ? T.text : T.dim, borderRadius: bk === "dec" ? 6 : 99, padding: "0 10px", height: 26, fontSize: 12, fontWeight: 700 }}>{n2} <span style={{ opacity: .6 }}>{cnt}</span></button>
                ))}
              </div>
            )}
            {bk !== "cat" && bk !== "court" && chronBrowse.id == null && browseVals.length > 0 && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-2">Pick one.</div>}
            {!list.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing here yet. It will fill as the years go.</div>}
            {list.map((x, i) => {
              const prev = list[i - 1];
              const era = eraAtYear(x.y); const prevEra = prev ? eraAtYear(prev.y) : null;
              const open = chronOpen === x.id;
              const cause = x.cause ? chronById(c, x.cause) : null;
              const chainAll = open ? chronChain(c, x.id) : { up: [], down: [] };
              const kids = open ? chainAll.down : [];
              const sj = open ? subjOf(c, x) : null;
              const mineLine = lineNames.includes(x.line);
              return (
                <div key={x.id}>
                  {era !== prevEra && <H col={GOLD}>{((ERAS.find((e) => e.id === era) || {}).n || "").toUpperCase()}</H>}
                  <button onClick={() => setChronOpen(open ? null : x.id)} className="w-full text-left mb-1.5"
                    style={{ background: open ? T.panel2 : "transparent", border: "1px solid " + (open ? GOLD + "66" : "transparent"), borderLeft: "3px solid " + (catCol[x.cat] || T.line), borderRadius: 8, padding: "6px 10px" }}>
                    <div className="flex gap-2 items-baseline">
                      <span style={{ color: T.dim, fontSize: 12, minWidth: 54, fontVariantNumeric: "tabular-nums" }}>{x.y} AH</span>
                      <span style={{ color: x.big ? T.text : T.soft, fontFamily: SERIF, fontSize: 12.5, flex: 1 }}>{x.txt}</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap" style={{ marginLeft: 62 }}>
                      {mineLine && <span style={{ color: GOLD, fontSize: 12, letterSpacing: ".14em" }} className="font-bold">{x.line === c.name ? "YOU" : "YOUR " + (relOf(c, x.line) || "LINE").toUpperCase()}</span>}
                      {x.truth && !x.revealed && <span style={{ color: T.blood, fontSize: 12, letterSpacing: ".14em" }} className="font-bold">THE WORLD WAS TOLD OTHERWISE</span>}
                      {x.legend && <span style={{ color: GOLD, fontSize: 12, letterSpacing: ".14em" }} className="font-bold">A LEGEND GREW FROM THIS</span>}
                      {x.cause && <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em" }} className="font-bold">CAUSED</span>}
                      {all.some((y) => y.cause === x.id) && <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em" }} className="font-bold">HAD CONSEQUENCES</span>}
                    </div>
                  </button>
                  {open && (
                    <div style={{ marginLeft: 16, borderLeft: "1px dashed " + T.line, paddingLeft: 12 }} className="mb-3">
                      <button onClick={() => { setEventId(x.id); setModal("event"); }} style={{ background: GOLD, color: "#0b0d11", borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 800 }} className="mb-2">The full record {"\u2192"}</button>
                      {sj && (sj.v.length + sj.p.length + sj.cl.length + sj.o.length > 0 || sj.w) && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {sj.w ? <button onClick={() => goSubj("w", sj.w)} style={{ color: T.blood, border: "1px solid " + T.blood + "55", borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{"The " + (ORDINALS[sj.w - 1] || "") + " Great War"}</button> : null}
                          {sj.v.map((v2) => <button key={v2} onClick={() => goSubj("v", v2)} style={{ color: GOLD, border: "1px solid " + GOLD + "55", borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{vName2(v2)}</button>)}
                          {sj.p.map((p2) => <button key={p2} onClick={() => goSubj("p", p2)} style={{ color: T.text, border: "1px solid " + T.line, borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{p2}</button>)}
                          {sj.cl.map((k3) => <button key={k3} onClick={() => goSubj("cl", k3)} style={{ color: T.soft, border: "1px dashed " + T.line, borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{"The " + k3}</button>)}
                          {sj.o.map((o2) => <button key={o2} onClick={() => goSubj("o", o2)} style={{ color: T.soft, border: "1px dotted " + GOLD + "88", borderRadius: 99, padding: "0 8px", fontSize: 12 }}>{((c.orgs || []).find((o) => o.id === o2) || { n: o2 }).n}</button>)}
                        </div>
                      )}
                      {chainAll.up.length > 0 && (
                        <div className="mb-2">
                          <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">BECAUSE OF{chainAll.up.length > 1 ? " · " + chainAll.up.length + " STEPS BACK" : ""}</div>
                          {chainAll.up.map((u) => <button key={u.id} onClick={() => setChronOpen(u.id)} style={{ display: "block", color: u.id === (cause && cause.id) ? T.soft: T.dim, fontFamily: SERIF, fontSize: 12.5, textAlign: "left" }}>{u.y} AH: {u.txt}</button>)}
                        </div>
                      )}
                      {x.views && (
                        <div className="mb-2 grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
                          {[["WHAT PEOPLE SAY", x.views.pub, T.soft], ["THE OFFICIAL ACCOUNT", x.views.off, T.soft], ["WHAT HAPPENED", x.views.act, T.text], ["WHAT HISTORY DECIDED", x.views.later || "Too soon for historians. Ask again in a generation.", x.views.later ? GOLD : T.dim]].map(([h2, t2, col2]) => (
                            <div key={h2}><div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">{h2}</div><div style={{ color: col2, fontFamily: SERIF, fontSize: 12.5 }}>{t2}</div></div>
                          ))}
                        </div>
                      )}
                      {x.truth && (
                        <div className="mb-2">
                          <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">WHAT THE WORLD WAS TOLD</div>
                          <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{cap(x.reported || "nothing")}.</div>
                          <div style={{ color: x.revealed ? T.good : T.blood, fontSize: 12, letterSpacing: ".18em", marginTop: 4 }} className="font-bold">{x.revealed ? "WHAT HAPPENED · CAME OUT IN " + x.revealed : "WHAT ACTUALLY HAPPENED · NOBODY ELSE KNOWS"}</div>
                          <div style={{ color: T.text, fontFamily: SERIF, fontSize: 12.5 }}>{cap(x.truth)}.</div>
                        </div>
                      )}
                      {x.legend && (
                        <div className="mb-2 grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                          <div><div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">HISTORICAL RECORD</div><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5 }}>{x.record}</div></div>
                          <div><div style={{ color: GOLD, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">POPULAR LEGEND</div><div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, fontStyle: "italic" }}>{x.legend}</div></div>
                        </div>
                      )}
                      {kids.length > 0 && (
                        <div className="mb-1">
                          <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }} className="font-bold">WHAT IT LED TO{kids.length > 1 ? " · " + kids.length + " EVENTS" : ""}</div>
                          {kids.slice(0, 16).map((k2) => <button key={k2.id} onClick={() => setChronOpen(k2.id)} style={{ display: "block", color: k2.cause === x.id ? T.soft: T.dim, fontFamily: SERIF, fontSize: 12.5, textAlign: "left", paddingLeft: k2.cause === x.id ? 0: 12 }}>{k2.y} AH: {k2.txt}</button>)}
                        </div>
                      )}
                      {!cause && !x.truth && !x.legend && !kids.length && !x.views && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }}>Nothing has come of it yet that anybody has written down.</div>}
                    </div>
                  )}
                </div>
              );
            })}
            {shown.length > list.length && <button onClick={() => setChronLimit((n) => n + 150)} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.soft, borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold mt-2">Earlier ({shown.length - list.length} more)</button>}
          </>
        )}

        {chronTab === "line" && (() => {
          const fam = familyOf(c);
          const rels = (c.clanRel || []).slice().sort((a, b) => a.since - b.since);
          const mineRels = rels.filter((r) => [r.a, r.b].includes(c.clan));
          const studs = (c.formerStudents || []).concat(c.lineStudents || []);
          return (
            <>
              {(() => {
                const fh = familyHistory(c);
                return (
                  <>
                    <H col={GOLD}>FAMILY HISTORY</H>
                    <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))" }}>
                      {[["Years in the record", fh.years], ["Lives", fh.gens], ["Kage", fh.kage], ["Missing-nin", fh.missing], ["Famous members", fh.famous], ["Precedents set", fh.precedents], ["Marriages", fh.marriages], ["Feuds unresolved", fh.feudsOpen], ["Feuds ended", fh.feudsEnded], ["Recorded events", fh.events]].map(([k2, v2]) => (
                        <div key={k2} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10, padding: "8px 10px" }}>
                          <div style={{ fontFamily: SERIF, fontSize: 20, color: v2 ? GOLD : T.dim, lineHeight: 1 }} className="font-bold">{v2}</div>
                          <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".08em", marginTop: 3 }}>{k2.toUpperCase()}</div>
                        </div>
                      ))}
                    </div>
                    {(c.vendettas || []).length > 0 && <H col={T.blood}>FEUDS</H>}
                    {(c.vendettas || []).map((v, i) => <div key={i} style={{ color: v.ended ? T.dim : T.text, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1">{cap(v.fam)}, since {v.since}, over {v.why}{v.ended ? ", ended " + v.ended + (v.how === "marriage" ? " by a marriage" : v.how === "price" ? " with a blood price" : ", faded") : v.divided ? ", divided by a marriage, still burning in half of them" : ": unresolved"}.</div>)}
                  </>
                );
              })()}
              <H col={GOLD}>FAMILY REPUTATION</H>
              {!fam.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing yet. Nobody before you did anything the world remembers, which leaves you free to be the first.</div>}
              {fam.map((f) => (
                <div key={f.tag} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-2.5 mb-1.5">
                  <div className="flex justify-between gap-2"><span style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{(FAMILY_TAGS[f.tag] || { n: f.tag }).n}</span><span style={{ color: T.dim, fontSize: 12 }}>from your {f.rel}, {f.who}</span></div>
                  <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{(FAMILY_TAGS[f.tag] || { d: "" }).d}</div>
                </div>
              ))}
              <H col={GOLD}>YOU, SO FAR</H>
              <Rec a={lifeRecord(c)} live />
              {anc.length > 0 && <H col={GOLD}>THOSE BEFORE YOU</H>}
              {anc.slice().reverse().map((a, i) => <Rec key={i} a={a} />)}
              <H col={GOLD}>FAMILIES THAT REMEMBER EACH OTHER</H>
              {mineRels.map((r, i) => {
                const other = r.a === c.clan ? r.b : r.a;
                return <div key={"m" + i} style={{ color: T.text, fontFamily: SERIF, fontSize: 13 }} className="mb-1">Your clan has been {REL_WORDS[r.kind]} with the {other} for {c.year - r.since} year{c.year - r.since === 1 ? "" : "s"}. <span style={{ color: T.dim }}>{cap(r.why)}.</span></div>;
              })}
              {!mineRels.length && <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12.5 }} className="mb-1">{c.clan === "Civilian-born" ? "You have no clan, and no clan has any feeling about you either way." : "The " + c.clan + " have no standing quarrel or friendship with any other house. Yet."}</div>}
              {rels.filter((r) => ![r.a, r.b].includes(c.clan)).slice(0, 10).map((r, i) => (
                <div key={"o" + i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>The {r.a} and the {r.b}: {REL_WORDS[r.kind]} for {c.year - r.since} years: {r.why}.</div>
              ))}
              {studs.length > 0 && <H col={GOLD}>STUDENTS OF YOUR FAMILY</H>}
              {studs.slice().reverse().slice(0, 24).map((st, i) => {
                const last = (st.path || []).slice(-1)[0];
                const status = st.dead ? "dead" : st.rogue ? "missing-nin" : st.rank || "Chunin";
                return (
                  <div key={i} style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 10 }} className="p-2.5 mb-1.5">
                    <div className="flex justify-between gap-2 items-baseline">
                      <span style={{ fontFamily: SERIF, fontSize: 13.5 }} className="font-bold">{st.name}</span>
                      <span style={{ color: st.dead ? T.dim : st.rogue ? T.blood : T.soft, fontSize: 12 }}>{status}{st.rel != null && !st.dead ? " · " + relWord(st.rel) : ""}</span>
                    </div>
                    <div style={{ color: T.dim, fontSize: 12 }}>Taught by {st.teacher === c.name || !st.teacher ? "you" : st.teacher + (relOf(c, st.teacher) ? ", your " + relOf(c, st.teacher) : "")}{st.teach ? " · carries " + st.teach : ""}{st.surpassed ? " · surpassed their teacher" : ""}</div>
                    <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12 }}>{last ? AH(last.y) + ": " + last.t + "." : cap(st.fate || "") + "."}{st.why ? " " + st.why : ""}</div>
                  </div>
                );
              })}
            </>
          );
        })()}

        {chronTab === "deeds" && <Deeds c={c} />}
      </Modal>
    );
  })());
}

/* deeds belong to the family. A hidden one shows its name and a hint until somebody has earned it */
function Deeds({ c }) {
  const has = (d) => (c.deeds || {})[d.id], order = DEEDS.filter(has).concat(DEEDS.filter((d) => !has(d) && !d.hint), DEEDS.filter((d) => !has(d) && d.hint));
  return <><p style={{ color: T.soft, fontFamily: SERIF, fontSize: 15 }} className="mb-1">Deeds that echo through the generations.</p><p style={{ color: T.dim, fontSize: 13 }} className="mb-3">{DEEDS.filter(has).length} of {DEEDS.length} in your family</p>
    <div className="dd-l">{order.map((d) => { const got = has(d); let at = null; if (!got && !d.hint && d.at) { try { at = d.at(c); } catch (e) { at = null; } }
      return <div key={d.id} data-deed={d.id} data-got={got ? 1 : undefined} style={{ background: T.panel2, border: "1px solid " + (got ? T.gold : T.line) }}><b style={{ color: got ? T.gold : T.text, fontFamily: SERIF }}>{got ? "★ " : ""}{d.n}</b><p style={{ color: T.soft }}>{!got && d.hint ? "“" + d.hint + "”" : d.d}</p><span style={{ color: got ? T.gold : T.dim }}>{got ? (got.who === c.name ? "You" : got.who) + ", " + got.y : d.hint ? "Hidden" : at || "Not yet"}</span></div>; })}</div></>;
}

export function historiesModal(game) {
  const { modal, setModal, c, ripple, setHistTab, histTab, accent, setHistVid, histVid, setOpenFile, openFile,
    fileBody, Houses } = game;
  return (modal === "histories" && (() => {
    const TABS = [["ages", "The Ages"], ["wars", "The Wars"], ["seats", "The Seats"], ["houses", "The Houses"], ["people", "The Names"], ["jutsu", "The Techniques"], ["beasts", "The Beasts"]];
    const H = ({ children }) => <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mt-3 mb-1.5">{children}</div>;
    return (
      <Modal wide title="HISTORIES" accent={T.gold} onClose={() => setModal(null)}>
        <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
          Everything the world did before you, and everything it has done since. {AH(c.year)}, and you are {c.age}.
        </p>
        <button onClick={() => setModal("chronicle")} style={{ background: T.gold, color: "#0b0d11", borderRadius: 8 }} className="px-3 py-1.5 text-xs font-bold mb-3">Open the Shinobi Chronicle {"\u2192"}</button>
        <div className="flex gap-1.5 mb-3 overflow-x-auto sl-quick">
          {TABS.map(([k, n2]) => (
            <button key={k} onClick={(e) => { ripple(e); setHistTab(k); }}
              style={{ flexShrink: 0, background: histTab === k ? T.gold + "22" : T.s0, border: "1px solid " + (histTab === k ? T.gold : T.line), color: histTab === k ? T.text : T.dim, borderRadius: 99, padding: "0 12px", height: 30, fontSize: 12, fontWeight: 700 }}
              className="sl-tap">{n2}</button>
          ))}
        </div>

        {histTab === "ages" && historyEras(c).map((e) => (
          <div key={e.id} className="mb-2.5 p-3" style={{ ...glass(e.now ? accent : null), opacity: e.future ? .45 : 1 }}>
            <div className="flex justify-between items-baseline gap-2 flex-wrap">
              <span style={{ fontFamily: SERIF, fontSize: 15 }} className="font-bold">{e.n}</span>
              <span style={{ color: e.now ? accent : T.dim, fontSize: 12, fontWeight: 700 }}>{e.from}–{e.to}{e.now ? " · you are here" : e.future ? " · not yet" : ""}</span>
            </div>
            <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, lineHeight: 1.4, marginTop: 3 }}>{e.d}</div>
          </div>
        ))}

        {histTab === "wars" && historyWars(c).map((w) => (
          <div key={w.no} className="mb-2.5 p-3" style={{ ...glass(w.now ? T.blood : null), opacity: !w.done && !w.now ? .45 : 1 }}>
            <div className="flex justify-between items-baseline gap-2 flex-wrap">
              <span style={{ fontFamily: SERIF, fontSize: 15 }} className="font-bold">The {ORDINALS[w.no - 1]} Great Ninja War</span>
              <span style={{ color: w.now ? T.blood : T.dim, fontSize: 12, fontWeight: 700 }}>{w.from}–{w.to}{w.now ? " · burning now" : !w.done ? " · has not happened" : ""}</span>
            </div>
            <div style={{ color: T.text, fontSize: 12, marginTop: 3 }}>{w.who}</div>
            <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 3 }}>Over {w.over}. {w.note}</div>
            {w.done && w.dead.length > 0 && (
              <div style={{ color: T.dim, fontSize: 12, marginTop: 5 }}>Died in those years: {joinList(w.dead.map((id) => NAMED[id].name))}</div>
            )}
          </div>
        ))}

        {histTab === "seats" && (
          <>
            <div className="flex gap-1.5 mb-3 flex-wrap">
              {VILLAGES.filter((v) => villageExists(c, v.id)).map((v) => (
                <button key={v.id} onClick={(e) => { ripple(e); setHistVid(v.id); }}
                  style={{ background: (histVid || c.village) === v.id ? accent + "22" : T.s0, border: "1px solid " + ((histVid || c.village) === v.id ? accent : T.line), color: (histVid || c.village) === v.id ? T.text : T.dim, borderRadius: 99, padding: "0 11px", height: 28, fontSize: 12 }}
                  className="sl-tap font-semibold">{v.short}</button>
              ))}
            </div>
            {(() => {
              const vid = histVid || c.village;
              const v = VILLAGES.find((x) => x.id === vid);
              const line = historyLine(c, vid) || [];
              return (
                <>
                  <div style={{ color: T.soft, fontFamily: SERIF }} className="text-xs mb-2">
                    {v.name}, {v.hidden}, founded {AH(VILLAGE_FOUNDED[vid])} in the {v.land}.
                  </div>
                  {line.map((k, i) => (
                    <div key={i} className="py-2" style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}>
                      <div className="flex justify-between items-baseline gap-2">
                        <span style={{ fontFamily: SERIF, fontSize: 13, color: k.player ? T.gold : T.text }}>
                          {k.annexed ? "No seat: annexed" : k.ord + " " + kageWordFor(c, vid) + ": " + k.name}{k.player ? " (you)" : ""}
                        </span>
                        <span style={{ color: T.dim, fontSize: 12, whiteSpace: "nowrap" }}>{k.from}–{k.to != null ? k.to : "present"}</span>
                      </div>
                      {k.how && <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 2 }}>{cap(k.how)}.</div>}
                    </div>
                  ))}
                </>
              );
            })()}
          </>
        )}

        {histTab === "people" && (
          <>
            <H>THE DEAD</H>
            {historyPeople(c, "dead").slice(0, 40).map((n) => (
              <div key={n.id} className="py-2" style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}>
                <div className="flex justify-between items-baseline gap-2 flex-wrap">
                  <span style={{ fontFamily: SERIF, fontSize: 13 }}>{n.name}</span>
                  <span style={{ color: T.dim, fontSize: 12 }}>{n.title}{n.died ? " · died " + AH(n.died) : ""}</span>
                </div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 2 }}>{n.how ? cap(n.how) + "." : n.desc}</div>
              </div>
            ))}
            <H>STILL BREATHING</H>
            {historyPeople(c, "alive").slice(0, 40).map((n) => (
              <div key={n.id} className="py-2" style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}>
                <div className="flex justify-between items-baseline gap-2 flex-wrap">
                  <span style={{ fontFamily: SERIF, fontSize: 13 }}>{n.name}</span>
                  <span style={{ color: T.dim, fontSize: 12 }}>{n.title}{n.village ? " · " + vName2(n.village) : ""}</span>
                </div>
                <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 2 }}>{n.desc}{n.sig ? " Known for " + n.sig + "." : ""}</div>
                <button onClick={() => setOpenFile(openFile === n.id ? null : n.id)} style={{ color: openFile === n.id ? accent : T.dim, fontSize: 12, marginTop: 3 }}>
                  {openFile === n.id ? "close the file" : "open the file"}
                </button>
                {openFile === n.id && (() => {
                  const f = dossier(c, n.id);
                  return f ? (
                    <div style={{ ...glass(), marginTop: 6 }} className="p-3 sl-panel-in">
                      {fileBody(f)}
                    </div>
                  ) : null;
                })()}
              </div>
            ))}
          </>
        )}

        {histTab === "jutsu" && historyJutsu(c).map((j) => (
          <div key={j.n} className="py-2" style={{ borderBottom: "1px solid rgba(255,255,255,.05)", opacity: j.known ? 1 : .4 }}>
            <div className="flex justify-between items-baseline gap-2 flex-wrap">
              <span style={{ fontFamily: SERIF, fontSize: 13, color: j.mine ? T.gold : T.text }}>{j.n}{j.mine ? " · yours" : ""}</span>
              <span style={{ color: T.dim, fontSize: 12 }}>{j.year ? "first done " + AH(j.year) : "origin unrecorded"}</span>
            </div>
            <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 2 }}>
              Made by {j.by}. {j.tier ? "Tier " + j.tier + ". " : ""}{j.pow ? j.pow + " power. " : ""}{j.note || ""}
              {j.firstHere ? " In this world " + j.firstHere + " did it first." : ""}
              {!j.known ? " Nobody has done it yet." : ""}
            </div>
          </div>
        ))}

        {histTab === "houses" && <Houses />}
        {histTab === "beasts" && historyBeasts(c).map((b) => (
          <div key={b.id} className="py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}>
            <div className="flex justify-between items-baseline gap-2 flex-wrap">
              <span style={{ fontFamily: SERIF, fontSize: 13 }}>{b.tails}-Tails · {b.name}</span>
              <span style={{ color: b.now === "loose" ? T.epic : T.dim, fontSize: 12 }}>{b.now === "you" ? "sealed in you" : b.now === "taken" ? "taken" : b.now === "loose" ? "loose" : "carried by " + b.now}</span>
            </div>
            <div style={{ color: T.soft, fontFamily: SERIF, fontSize: 12, marginTop: 2 }}>
              {b.hosts.length ? "Carried by " + b.hosts.map((h) => h.n + " (" + h.from + (h.to && c.year >= h.to ? "–" + h.to : "–") + ")").join(", ") + "." : "No recorded host."}
            </div>
          </div>
        ))}
      </Modal>
    );
  })());
}

export function reanimModal(game) {
  const { modal, reanimPool, c, setModal, reanimUpkeep, releaseSoul, reanimate } = game;
  return (modal === "reanim" && (() => {
    const pool = reanimPool(c);
    return (
      <Modal wide title="EDO TENSEI" accent={T.epic} onClose={() => setModal(null)}>
        <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">
          Bind a soul to a living sacrifice and pull it back out of the ground. There is no limit on how many you raise. The limit is your chakra. Every soul you hold drains chakra from you on every turn of every battle, and if you cannot pay it they all stand still.
        </p>
        <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 8 }} className="p-3 mb-3 text-xs">
          <div className="flex justify-between"><span style={{ color: T.dim }}>Souls bound</span><b>{c.reanimated.length}</b></div>
          <div className="flex justify-between mt-1"><span style={{ color: T.dim }}>Upkeep per turn</span><b style={{ color: reanimUpkeep(c) > maxCK(c) / 4 ? T.bad : T.ck }}>{reanimUpkeep(c)} chakra</b></div>
          <div className="flex justify-between mt-1"><span style={{ color: T.dim }}>Your chakra pool</span><b style={{ color: T.ck }}>{maxCK(c)}</b></div>
          <div style={{ color: T.dim }} className="mt-2">Sustainable for about {reanimUpkeep(c) ? Math.floor(maxCK(c) / reanimUpkeep(c)) : "\u221E"} turns before you have to Focus.</div>
        </div>
        {c.reanimated.length > 0 && (
          <>
            <div style={{ color: T.epic, letterSpacing: ".2em", fontSize: 12 }} className="mb-2 font-bold">UNDER YOUR CONTROL ({c.reanimated.length})</div>
            {c.reanimated.map((id) => (
              <Row key={id} label={NAMED[id].name + " · " + NAMED[id].title} sub={"Strikes for about " + Math.round(lvlOf(c, id) * 0.5) + " damage on roughly half of all turns \u00b7 " + Math.max(3, Math.round(lvlOf(c, id) / 14)) + " chakra upkeep"} right="Release" onClick={() => releaseSoul(id)} tone={T.epic} />
            ))}
          </>
        )}
        <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">IN THE GROUND</div>
        {pool.length === 0 && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody worth raising is buried yet. Kill someone notable, or be born late enough that history has some names in it.</div>}
        {pool.slice(0, 40).map((id) => {
          const n = NAMED[id];
          return <Row key={id} label={n.name + " · " + n.title} sub={(c.dead.includes(id) ? "You watched this one die. " : "Died before your time. ") + n.desc}
            right={"Lvl " + grade(lvlOf(c, id)) + " · " + Math.max(3, Math.round(lvlOf(c, id) / 14)) + " chakra a turn"} onClick={() => reanimate(id)} disabled={c.actions < 1} />;
        })}
      </Modal>
    );
  })());
}

export function broadcastModal(game) {
  const { modal, c, isLeader, pw, setModal, answerBroadcast } = game;
  return (modal === "broadcast" && c.broadcast && (() => {
    const b = c.broadcast;
    const who = incidentNames(c, b).split(" and ");
    const canSend = isLeader(c) || c.rank >= 4;
    const strongest = b.ids.map((id) => lvlOf(c, id)).sort((x, y) => y - x)[0];
    const odds = cl(50 + (pw - strongest) * 2.2, 3, 97), bo = broadcastOdds(c, b);
    return (
      <Modal wide title="BREAKING NEWS" accent={T.blood} onClose={() => setModal(null)}>
        <div style={{ background: "#120a0c", border: "1px solid " + T.blood + "66", borderRadius: 10 }} className="p-3 mb-3">
          <div className="flex items-center gap-2 mb-2">
            <span style={{ background: T.blood, color: "#fff", borderRadius: 3, fontSize: 12, letterSpacing: ".18em" }} className="px-2 py-0.5 font-bold">◉ LIVE</span>
            <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".18em" }}>{AH(b.year)} · {b.vName.toUpperCase()} DESK</span>
          </div>
          <div style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 1.18 }} className="font-bold mb-2">
            {incidentNames(c, b)} strike {b.targetName} in the {b.land}
          </div>
          <div style={{ background: "#0b0d11", borderLeft: "3px solid " + T.blood, borderRadius: 4 }} className="px-2 py-1.5 mb-2">
            <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".2em" }} className="font-bold">DEAD {b.dead} · COUNT ONGOING · {b.org.toUpperCase()} CONFIRMED ON SITE</div>
          </div>
          <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-2">
            <span style={{ color: T.dim }}>ANCHOR — </span>
            We are going to {b.site} now, where {b.targetDesc} was attacked before first light. What we can confirm is that {incidentNames(c, b)} were seen leaving, unhurried, and that nobody stopped them.
          </p>
          <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-2">
            <span style={{ color: T.dim }}>CORRESPONDENT — </span>
            {b.target === "temple" ? "The monks fought. You can see where they fought, and how long it took, and it was not long."
              : b.target === "jin" ? "The host is missing. The seal team were left where they stood and the beast was taken out of the country."
              : b.target === "town" ? "It was market day."
              : b.target === "caravan" ? "The strongbox is open and empty and the guard detail is still in formation, which tells you how fast it happened."
              : b.target === "lab" ? "Whatever was inside is not inside any more, and nobody from the Kage's office will tell us what was."
              : "The garrison had eleven minutes of warning. They used it to get the civilians out, and that is why the count is not higher."}
          </p>
          <p style={{ fontFamily: SERIF, color: T.dim }} className="text-xs italic">{cap(b.vName)} has not issued a statement. {b.named || c.year >= 1000 ? (b.tag ? cap(b.tag) + " are being named in every account we have." : "") : "Nobody has a name to give us. The descriptions do not match anything on file."}</p>
        </div>
        {b.answered ? (
          <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">You have already made your call on this one.</p>
        ) : (
          <>
            <p style={{ color: T.dim }} className="text-xs mb-2">Your power: {grade(pw)}. Strongest of them: {grade(strongest)}.</p>
            <Row label="Go after them yourself" sub={"Cut them off before they leave the " + b.land + ". If you win, you decide what happens to them."} right={"Power " + grade(pw) + " against " + grade(strongest)} onClick={() => answerBroadcast("go")} disabled={c.actions < 1} tone={odds < 30 ? T.blood : T.gold} />
            <Row label="Follow them" sub="Stay out of sight and find out where they sleep. The organisation loses its safe houses." right={Math.round(bo.track) + "%"} onClick={() => answerBroadcast("track")} disabled={c.actions < 1} />
            {canTalkToThem(c, b) && <Row label="Talk to them" sub="Ask them to be somewhere else for a while. They may ask you something in return." right={Math.round(bo.talk) + "%"} onClick={() => answerBroadcast("talk")} disabled={c.actions < 1} />}
            {canSend && <Row label="Send a team to drive them off" sub="Your best squad. Nobody is asked to be a hero." right={Math.round(bo.send) + "%"} onClick={() => answerBroadcast("send")} disabled={c.actions < 1} />}
            {canSend && <Row label="Send a team to bring one back alive" sub="Harder, and it costs more people when it goes wrong." right={Math.round(bo.sendtake) + "%"} onClick={() => answerBroadcast("sendtake")} disabled={c.actions < 1} />}
            <Row label="Help the wounded" sub={"Go to " + b.targetName + " and leave the chase to somebody else."} right="Standing" onClick={() => answerBroadcast("help")} disabled={c.actions < 1} />
            <Row label={b.mine ? "Hold the village together instead" : "Let it lie"} sub={b.mine ? "Your people are frightened. Being visible at home is worth something too." : "It is not your country and not your dead."} right={b.mine ? "+ morale" : "—"} onClick={() => answerBroadcast("hold")} />
          </>
        )}
      </Modal>
    );
  })());
}
