/* screens/dossier */
import React from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { BEASTS, BEAST_STAGES, VILLAGES } from "../data/villages.js";
import { NC, SPECIALTIES } from "../data/jutsu.js";
import { NAMED, TT, eraOf } from "../data/shinobi.js";
import { AH } from "../world/calendar.js";
import { IRON } from "../law/scales.js";
import { SEV_COL, situationOf } from "../world/memory.js";
import { worldStateOf } from "../world/pulse.js";
import { cap, eraSpan, greatWarsFought, villageExists } from "../world/kagelines.js";
import { CAT_COL, NEWS_CATS, V11_HUBS } from "../world/news.js";
import { foeSummary, liveFoes } from "../war/greatwars.js";
import { beastLabel } from "../world/incidents.js";
import { councilLoyalty } from "../world/village.js";
import { CHANGELOG } from "../data/changelog.js";
import { STAT_KEYS, cl, maxCK, maxHP, money } from "../core/helpers.js";
import { otsuAvailable } from "../life/starts.js";
import { RITUALS } from "../battle/forms.js";
import { TRANSMIGRANTS } from "../world/court.js";
import { kgStageName } from "../clans/founding.js";
import { Chip, Icon, ON, card, glass } from "../ui/art.jsx";
import { grade, gradeSpan } from "../core/grades.js";
import { StatWeb } from "../ui/web.jsx";
import { atWall, potential } from "../core/growth.js";
import { Gr } from "../ui/grade.jsx";
import { TimeBar } from "../ui/timebar.jsx";

export function dossierPart(game) {
  const { ui, owner, setModal, taps, setTaps, setOwner, accent, Headband, c, V, ironTaps, openIron, pw, ripple, ageUp,
    bt, setHub, summitAct, goTo, skin, feedRef, feed, recent, acts, AB } = game;
  return (ui === "dossier" && (<>
  {/* ---------- THE DOSSIER ---------- */}
  <div style={{ position: "sticky", top: 0, zIndex: 20, background: THEME.light ? "linear-gradient(180deg, " + T.ink + "f2, " + T.panel + "e0)" : "linear-gradient(180deg, rgba(13,16,21,.96), rgba(7,8,12,.88))", borderBottom: "1px solid " + (THEME.light ? T.line : "rgba(255,255,255,.07)"), backdropFilter: "blur(14px)" }} className="px-3 sm:px-4 pt-2 pb-1.5">
    <div className="sl-wrap max-w-7xl mx-auto">
      <div className="flex items-center gap-2 sm:gap-4 sl-tight-sm">
        <div onClick={() => { if (owner) { setModal("owner"); return; } const n = taps + 1; setTaps(n); if (n >= 5) { setOwner(true); setModal("owner"); } }}
          style={{ cursor: "pointer", position: "relative", flexShrink: 0 }}>
          <div style={{ position: "absolute", inset: -7, borderRadius: 99, background: "radial-gradient(circle," + accent + "33, transparent 70%)" }} />
          <div style={{ position: "relative" }}><Headband size={40} slashed={c.rogue} /></div>
        </div>
        <div className="min-w-0 flex-1">
          <div style={{ fontFamily: SERIF, fontSize: 23, lineHeight: 1.05, letterSpacing: "-.02em" }} className="font-bold truncate">{c.name}</div>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span style={{ background: accent + "1f", border: "1px solid " + accent + "55", color: accent, fontSize: 12, fontWeight: 800, letterSpacing: ".08em", borderRadius: 99 }} className="px-2 py-0.5">{c.rankName}</span>
            <span style={{ color: T.dim, fontSize: 12 }} className="truncate">
              {c.founded ? c.founded.name : c.rogue ? "no village" : villageExists(c, c.village) ? V.name : "the " + c.land}
              {c.clan !== "Civilian-born" ? " · " + c.clan : ""}
            </span>
          </div>
        </div>
        {/* the year, as the anchor of the whole screen */}
        <div className="text-right shrink-0" style={{ lineHeight: 1, cursor: "default", userSelect: "none" }}
          onClick={() => {
            /* nothing here says it does anything */
            const now = Date.now(), tp = ironTaps.current;
            tp.n = now - tp.t < 700 ? tp.n + 1 : 1; tp.t = now;
            if (tp.n >= 3) { tp.n = 0; openIron(); }
          }}>
          <div style={{ fontFamily: SERIF, fontSize: 27, letterSpacing: "-.02em", color: T.text, fontVariantNumeric: "tabular-nums" }} className="font-bold">
            {c.iron && c.iron.seated ? <span title="Tetsu" onClick={(e) => { e.stopPropagation(); openIron(); }} style={{ color: IRON, fontSize: 15, marginRight: 8, cursor: "pointer", verticalAlign: "middle", opacity: .8 }}>{"\u2696"}</span> : null}
            {c.year}
          </div>
          <div style={{ color: accent, fontSize: 12, letterSpacing: ".26em", fontWeight: 800, marginTop: 2 }}>AH · AGE {c.age}</div>
        </div>
        {/* power ring */}
        <div className="shrink-0 hidden sm:block" style={{ position: "relative", width: 54, height: 54 }}>
          <svg width="54" height="54" viewBox="0 0 54 54" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="27" cy="27" r="23" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="4" />
            <circle cx="27" cy="27" r="23" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 23} strokeDashoffset={2 * Math.PI * 23 * (1 - cl(pw) / 100)}
              style={{ transition: "stroke-dashoffset .7s cubic-bezier(.2,.7,.3,1)", filter: "drop-shadow(0 0 6px " + accent + "88)" }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 15, fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{grade(pw)}</span>
            <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em" }}>PWR</span>
          </div>
        </div>
        {owner && (
          <button onClick={() => setModal("owner")} aria-label="Owner panel"
            style={{ background: "#1a1420", border: "1px solid " + T.epic + "88", color: T.epic, borderRadius: 12 }}
            className="px-3 py-2.5 text-sm font-bold shrink-0 sl-ab">◆</button>
        )}
      </div>

      {/* vitals rail */}
      <div className="flex items-center gap-2 sm:gap-3 mt-1.5 flex-wrap sl-fs-sm">
        {[["HEALTH", c.health, c.health > 60 ? T.good : c.health > 30 ? T.gold : T.bad],
          [c.rogue ? "INFAMY" : "STANDING", Math.round((c.rogue ? c.infamy : c.standing) || 0), c.rogue ? T.blood : T.gold]].map(([l, v2, col]) => (
          <div key={l} className="flex items-center gap-2" style={{ flex: "1 1 130px", minWidth: 118 }}>
            <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em", width: 52 }}>{l}</span>
            <div style={{ flex: 1, height: 6, background: "rgba(0,0,0,.5)", borderRadius: 99, overflow: "hidden", border: "1px solid rgba(255,255,255,.05)" }}>
              <div className="sl-fill" style={{ width: cl(v2) + "%", height: "100%", background: "linear-gradient(90deg," + col + "88," + col + ")", borderRadius: 99, boxShadow: "0 0 12px " + col + "77" }} />
            </div>
            <b style={{ fontSize: 12, color: col, fontVariantNumeric: "tabular-nums", width: 20, textAlign: "right" }}>{v2}</b>
          </div>
        ))}
        <div className="flex items-center gap-2 shrink-0">
          <span style={{ color: T.gold, fontSize: 12, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{money(c.ryo)}</span>
          <span style={{ width: 1, height: 14, background: "rgba(255,255,255,.1)" }} />
          <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".16em" }}>ACTIONS</span>
          <span className="flex gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} style={{ width: 10, height: 10, borderRadius: 3, transform: "rotate(45deg)", transition: "all .3s ease", background: i < c.actions ? accent : "transparent", border: "1px solid " + (i < c.actions ? accent : "rgba(255,255,255,.16)"), boxShadow: i < c.actions ? "0 0 9px " + accent + "88" : "none" }} />
            ))}
          </span>
          {/* always here, whatever the layout and however far you have scrolled */}
          <button onClick={(e) => { ripple(e); ageUp(); }} disabled={!!bt}
            title={"Advance to age " + (c.age + 1) + " · " + AH(c.year + 1)}
            style={{
              position: "relative", overflow: "hidden", marginLeft: 4,
              background: c.actions > 0
                ? "linear-gradient(160deg," + T.panel2 + "," + T.ink + ")"
                : "linear-gradient(160deg," + accent + "," + accent + "cc)",
              color: c.actions > 0 ? T.soft : ON(),
              border: "1px solid " + (c.actions > 0 ? T.line : accent),
              boxShadow: c.actions > 0 ? "none" : "0 0 18px " + accent + "66",
              borderRadius: 10, padding: "0 12px", height: 32, lineHeight: 1, cursor: bt ? "not-allowed" : "pointer",
              opacity: bt ? .4 : 1, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 4,
            }}
            className="sl-tap text-xs font-bold">
            Advance Year → {c.age + 1}
            {c.actions > 0 && <span style={{ color: T.dim, fontWeight: 600 }}> · {c.actions} left</span>}
          </button>
        </div>
      </div>
      {/* the world, in one line, before you decide anything */}
      {(() => {
        const ws = worldStateOf(c);
        const icon = { trust: "\u25CE", war: "\u2694", econ: "\u2197", court: "\u2696", aka: "\u2601" };
        return (
          <div className="sl-worldstate flex items-center gap-2 mt-1.5 overflow-x-auto sl-quick" style={{ scrollbarWidth: "none", fontSize: 12, letterSpacing: ".14em", whiteSpace: "nowrap" }}>
            <button onClick={() => setModal("story")} style={{ color: T.soft, fontWeight: 800 }}>{c.year} AH{ws.age ? " · " + ws.age.toUpperCase() : ""}</button>
            {ws.tags.map((t2) => <span key={t2} style={{ color: /WAR|CRISIS|SHORTAGE|FALLING|CRISES/.test(t2) && t2 !== "PEACE" ? T.blood : T.dim, fontWeight: 700 }}>· {t2}</span>)}
            <span style={{ flex: 1, minWidth: 8 }} />
            {ws.ind.map(([k2, n2, v2, hb]) => (
              <button key={k2} title={n2} onClick={() => { setHub(hb); setModal("hub"); }} style={{ color: T.soft, border: "1px solid " + T.line, borderRadius: 99, padding: "1px 8px", letterSpacing: ".04em", fontWeight: 700, flexShrink: 0 }}>
                <span style={{ color: accent }}>{icon[k2]}</span> {n2} <b style={{ color: T.text }}>{v2}</b>
              </button>
            ))}
          </div>
        );
      })()}
      {/* the seven doors: every screen in the game, arranged by what it is about */}
      <div className="sl-quick sl-hubs flex items-center gap-1.5 mt-1.5 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
        {V11_HUBS.map(([k2, n2, ic]) => (
          <button key={k2} onClick={(e) => { ripple(e); setHub(k2); setModal("hub"); }}
            style={{ position: "relative", overflow: "hidden", flexShrink: 0, background: "linear-gradient(160deg," + accent + "22," + T.s0 + ")", border: "1px solid " + accent + "55",
              color: T.text, borderRadius: 8, padding: "5px 11px", display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", height: 30, lineHeight: 1, letterSpacing: ".02em" }}
            className="sl-tap">
            <Icon name={ic} size={13} color={accent} />{n2}
          </button>
        ))}
      </div>
      {/* quick jumps: everything you open often, one press away and always on screen */}
      <div className="sl-quick flex items-center gap-1.5 mt-1.5 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
        {[
          { k: "news", n: "The Times", i: "times", on: () => setModal("news"), badge: c.news && c.news.length ? c.news.length : null },
          { k: "villageroll", n: "Village Roll", i: "path", on: () => setModal("villageroll") },
          { k: "chronicle", n: "Chronicle", i: "records", on: () => setModal("chronicle"), tone: T.gold, badge: (c.chron || []).length || null },
          { k: "histories", n: "Histories", i: "records", on: () => setModal("histories"), tone: T.gold },
          { k: "lands", n: c.org ? "Lands & your org" : "The Lands", i: "path", on: () => setModal("lands") },
          { k: "char", n: "Character", i: "people", on: () => setModal("char:overview") },
          { k: "cases", n: "Investigations", i: "bingo", on: () => setModal("cases"), badge: (c.cases || []).filter((x) => !x.done).length || null },
          { k: "records", n: "Kage and Ages", i: "records", on: () => setModal("records") },
          { k: "special", n: "Hidden Arts", i: "powers", on: () => setModal("special"), tone: T.gold },
          otsuAvailable(c) ? { k: "otsu", n: "The Celestial", i: "powers", on: () => setModal("otsu"), tone: T.epic } : null,
          { k: "bingo", n: "Bingo Book", i: "bingo", on: () => setModal("bingo") },
          { k: "people", n: "People You Know", i: "people", on: () => setModal("people") },
          c.beast ? { k: "beast", n: (BEASTS.find((b) => b.id === c.beast.id) || {}).tails + "-Tails", i: "powers", on: () => setModal("beast"), tone: T.epic } : null,
          c.akatsuki ? { k: "akatsuki", n: "Ring " + c.akatsuki.ring, i: "bingo", on: () => setModal("akatsuki"), tone: T.blood } : null,
          c.war ? { k: "war", n: "The War", i: "war", on: () => setModal("war"), tone: T.blood } : null,
          (c.summit || (c.summitOpen && !c.summitOpen.raided)) && c.rogue && c.age >= 14 ? { k: "summitraid", n: "The Summit", i: "war", on: () => summitAct("open"), tone: T.blood } : null,
          c.students ? { k: "students", n: c.studentSquad || "Your cell", i: "people", on: () => setModal("students"), tone: T.gold } : null,
          RITUALS.some((r2) => r2.needs(c)) ? { k: "rituals", n: "Rituals", i: "powers", on: () => setModal("rituals"), tone: T.blood } : null,
          { k: "look", n: "Options", i: "rule", on: () => setModal("look") },
        ].filter(Boolean).map((q) => (
          <button key={q.k} onClick={(e) => { ripple(e); q.on(); }}
            style={{ position: "relative", overflow: "hidden", flexShrink: 0,
              background: T.s0, border: "1px solid " + (q.tone ? q.tone + "55" : T.line),
              color: q.tone || T.soft, borderRadius: 99, padding: "5px 11px 5px 8px",
              display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
              height: 30, lineHeight: 1 }}
            className="sl-tap">
            <Icon name={q.i} size={13} color={q.tone || T.dim} />
            <span className="sl-qlabel">{q.n}</span>
            {q.badge ? <span style={{ color: T.dim, fontSize: 12 }}>{q.badge}</span> : null}
          </button>
        ))}
      </div>
    </div>
  </div>
  {c.war && (
    <button onClick={() => setModal("war")} style={{ width: "100%", background: "linear-gradient(90deg, rgba(192,57,43,.16), rgba(7,8,12,.4) 62%)", borderBottom: "1px solid " + T.blood + "44" }} className="px-4 py-2 text-left sl-card">
      <div className="sl-wrap max-w-7xl mx-auto flex items-center gap-2">
        <Icon name="war" size={14} color={T.blood} />
        <span style={{ color: T.blood, fontSize: 12, letterSpacing: ".2em", fontWeight: 800 }}>AT WAR</span>
        <span style={{ color: T.soft, fontFamily: SERIF }} className="text-xs truncate flex-1">
          {c.war.name}: {liveFoes(c.war).length > 1 ? liveFoes(c.war).length + " fronts against ": "against "}{foeSummary(c.war, 2)}
        </span>
        <span style={{ color: c.war.momentum >= 60 ? T.good : c.war.momentum >= 35 ? T.gold : T.bad, fontSize: 12, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{c.war.momentum}%</span>
      </div>
    </button>
  )}
  {c.news.length > 0 && (
    <button onClick={() => setModal("news")} style={{ background: "rgba(255,255,255,.028)", borderBottom: "1px solid rgba(255,255,255,.06)", width: "100%" }} className="px-4 py-2 text-left sl-card">
      <div className="sl-wrap max-w-7xl mx-auto flex items-center gap-2">
        <Icon name="times" size={13} color={T.dim} />
        <span className={c.news[0].kage ? "news-kage" : ""} style={{ background: c.news[0].kage ? T.gold : CAT_COL[c.news[0].cat] || accent, color: ON(), fontSize: 12, fontWeight: 800, letterSpacing: ".12em", borderRadius: 4, padding: "2px 6px", whiteSpace: "nowrap" }}>{c.news[0].kage ? "THE SEAT" : c.news[0].cat}</span>
        <span style={{ color: T.soft, fontFamily: SERIF }} className="text-xs truncate flex-1">{c.news[0].txt}</span>
        <span style={{ color: T.dim, fontSize: 12 }}>{c.news.length}</span>
      </div>
    </button>
  )}
  {(() => {
    /* the command centre: everything still happening, worst first, one press from where it lives */
    const items = situationOf(c);
    if (!items.length) return null;
    const SC = SEV_COL(T);
    return (
      <div style={{ background: "rgba(0,0,0,.22)", borderBottom: "1px solid rgba(255,255,255,.05)" }} className="px-4 py-1.5 sl-alerts">
        <div className="sl-wrap max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto sl-quick" style={{ scrollbarWidth: "none" }}>
          <button onClick={() => setModal("board")} style={{ color: T.text, fontSize: 12, letterSpacing: ".2em", fontWeight: 800, flexShrink: 0, border: "1px solid " + T.line, borderRadius: 4, padding: "2px 7px", background: "rgba(255,255,255,.04)" }}>ONGOING: {items.length}</button>
          {items.slice(0, 6).map((a) => (
            <button key={a.k} onClick={() => goTo(a.go)} title={a.lines.join(" ") + " " + a.status} style={{ flexShrink: 0, border: "1px solid " + SC[a.sev] + "66", color: SC[a.sev], background: SC[a.sev] + "12", borderRadius: 99, padding: "2px 10px", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>
              <span className="sl-live" style={{ display: "inline-block", width: 6, height: 6, borderRadius: 99, background: SC[a.sev], marginRight: 6, verticalAlign: "middle" }} />{a.chip || cap(a.title.toLowerCase())}<span style={{ color: T.dim, fontWeight: 600 }}> · {a.status}</span>
            </button>
          ))}
        </div>
      </div>
    );
  })()}
  <div className="sl-wrap sl-shell max-w-7xl mx-auto w-full p-3" style={{ position: "relative", zIndex: 1 }}>
    <div className="sl-a-aside sl-stagger space-y-3">
      <div style={{ ...glass(skin.key) }} className="p-3.5">
        <div className="flex items-center gap-2 mb-3">
          <Icon name="profile" size={13} color={accent} />
          <div style={{ color: T.soft, fontSize: 12, letterSpacing: ".24em" }} className="font-bold">SHINOBI OVERVIEW</div>
        </div>
        <StatWeb stats={c.stats} could={Object.fromEntries(STAT_KEYS.map(([k]) => [k, potential(c, k)]))} col={accent} />
        {STAT_KEYS.map(([k, l]) => (
          <div key={k} data-stat={k} className="mb-2">
            <div className="flex justify-between text-xs mb-1">
              <span style={{ color: T.dim }}>{l}</span>
              <b style={{ fontVariantNumeric: "tabular-nums", color: T.text }}><Gr n={c.stats[k]} size={14} />{atWall(c, k) ? " · wall" : ""}</b>
            </div>
            <div style={{ height: 4, background: "#0b0e13", borderRadius: 99, overflow: "hidden" }}>
              <div className="sl-fill" style={{ width: gradeSpan(c.stats[k]) + "%", height: "100%", borderRadius: 99, background: c.stats[k] >= 90 ? "linear-gradient(90deg," + accent + "," + T.gold + ")" : "linear-gradient(90deg," + accent + "99," + accent + ")" }} />
            </div>
          </div>
        ))}
        <button className="self-link" data-do="self" onClick={() => setModal("self")} style={{ border: "1px solid " + T.line, background: T.panel, color: T.text }}><b>Skills</b><b style={{ color: T.gold }}>{(c.bt || {}).n || 0}</b></button>
        <div style={{ borderTop: "1px solid " + T.line }} className="mt-3 pt-3 space-y-2">
          {[["Health", c.health, c.health > 60 ? T.good : c.health > 30 ? T.gold : T.bad],
            [c.rogue ? "Infamy" : "Standing", c.rogue ? c.infamy : c.standing, c.rogue ? T.blood : T.gold]].map(([l, v2, col]) => (
            <div key={l}>
              <div className="flex justify-between text-xs mb-1"><span style={{ color: T.dim }}>{l}</span><b style={{ color: col, fontVariantNumeric: "tabular-nums" }}>{v2}</b></div>
              <div style={{ height: 4, background: "#0b0e13", borderRadius: 99, overflow: "hidden" }}>
                <div className="sl-fill" style={{ width: cl(v2) + "%", height: "100%", borderRadius: 99, background: "linear-gradient(90deg," + col + "99," + col + ")" }} />
              </div>
            </div>
          ))}
          <div className="flex gap-2 pt-1.5">
            <div style={{ flex: 1, background: T.ink, border: "1px solid " + T.line, borderRadius: 8 }} className="px-2 py-1.5">
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em" }}>BATTLE HP</div>
              <div style={{ fontVariantNumeric: "tabular-nums" }} className="text-sm font-bold">{maxHP(c)}</div>
            </div>
            <div style={{ flex: 1, background: T.ink, border: "1px solid " + T.ck + "44", borderRadius: 8 }} className="px-2 py-1.5">
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".14em" }}>CHAKRA</div>
              <div style={{ color: T.ck, fontVariantNumeric: "tabular-nums" }} className="text-sm font-bold">{maxCK(c)}</div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ ...glass() }} className="p-3.5 text-xs space-y-1.5">
        <div className="flex items-center gap-2 mb-2">
          <Icon name="records" size={13} color={T.soft} />
          <div style={{ color: T.soft, fontSize: 12, letterSpacing: ".24em" }} className="font-bold">THE RECORD</div>
        </div>
        <div><span style={{ color: T.dim }}>Clan </span>{c.clan}</div>
        {c.kg && <div><span style={{ color: T.dim }}>Bloodline </span><span style={{ color: (c.myClan && c.myClan.kg.name === c.kg ? c.myClan.kg.colour : NC[c.kg]) || T.epic }}>{c.kg}</span>{c.myClan && c.myClan.kg.name === c.kg ? <span style={{ color: T.dim }}> · {kgStageName(c.myClan.kg)}</span> : null}</div>}
        {c.natures && c.natures.length > 1 && <div><span style={{ color: T.dim }}>Natures </span>{c.natures.map((n) => <span key={n} style={{ color: NC[n] || T.soft }}>{n}{c.natures[c.natures.length - 1] === n ? "" : ", "}</span>)}{c.polymath ? <span style={{ color: T.gold }}> · can hold all five</span> : null}</div>}
        {c.students && <div><span style={{ color: T.dim }}>Your cell </span>{c.studentSquad} · <b style={{ color: T.soft }}>{c.students.filter((x) => x.alive).map((x) => x.name).join(", ")}</b></div>}
        {c.squad && <div><span style={{ color: T.dim }}>Squad </span>{c.squad.name} · sensei <b style={{ color: T.soft }}>{c.squad.sensei}</b>{c.team ? <span style={{ color: T.dim }}> · with {c.team.filter((t) => t.alive).map((t) => t.name.split(" ")[0]).join(", ")}</span> : null}</div>}
        {c.akatsuki && <div><span style={{ color: T.blood }}>Akatsuki </span>ring {c.akatsuki.ring} · with {c.akatsuki.partner}</div>}
        {c.transmigrant && <div><span style={{ color: T.epic }}>Transmigrant </span>{TRANSMIGRANTS[c.transmigrant].n}{c.transMet ? <span style={{ color: T.dim }}> · met {c.transMet}</span> : null}</div>}
        {c.myClan && <div><span style={{ color: T.gold }}>Founded the {c.myClan.name} </span><span style={{ color: T.dim }}>in {AH(c.myClan.founded)}</span></div>}
        {c.eye && <div><span style={{ color: T.dim }}>Eyes </span><span style={{ color: T.blood }}>{c.eye.rinnegan ? "Rinnegan" : c.eye.tenseigan ? "Tenseigan" : c.eye.eternal ? "Eternal Mangekyo" : c.eye.mangekyo ? "Mangekyo" : c.eye.t + (c.eye.t === "Sharingan" ? (c.eye.lv ? " " + c.eye.lv + " tomoe" : " (dormant)") : "")}</span></div>}
        <div className="flex flex-wrap gap-1 pt-1">{c.natures.map((n) => <Chip key={n} col={NC[n]}>{n}</Chip>)}</div>
        {c.specialty && <div><span style={{ color: T.dim }}>Path </span>{SPECIALTIES.find((s) => s.id === c.specialty).n}</div>}
        {c.summon && <div><span style={{ color: T.dim }}>Contract </span>{c.summon}</div>}
        {c.sage && <div style={{ color: T.epic }}>{c.sageType}</div>}
        {c.gates > 0 && <div><span style={{ color: T.dim }}>Gates </span>{c.gates}/8</div>}
        {c.curse > 0 && <div><span style={{ color: T.dim }}>Curse Mark </span>stage {c.curse}</div>}
        {c.beast && <div><span style={{ color: T.dim }}>Sealed </span><span style={{ color: T.epic }}>{c.beast.name} ({c.beast.tails}-Tails) · {BEAST_STAGES[c.beast.stage].n}</span></div>}
        {c.bingo && <div><span style={{ color: T.dim }}>Bingo Book </span><span style={{ color: T.blood }}>{c.bingo}-rank</span></div>}
        {c.gear.weapon && <div><span style={{ color: T.dim }}>Weapon </span>{c.gear.weapon.n}</div>}
        {c.gear.armor && <div><span style={{ color: T.dim }}>Armour </span>{c.gear.armor.n}</div>}
        {c.team && !c.squad && <div><span style={{ color: T.dim }}>Squad </span>{c.team.filter((t) => t.alive).map((t) => t.name.split(" ")[0]).join(", ") || "gone"}</div>}
        <div><span style={{ color: T.dim }}>Era </span>{eraOf(c).n} ({eraSpan(c.era).from}–{eraSpan(c.era).to} AH)</div>
        <div><span style={{ color: T.dim }}>Born </span>{AH(c.birthYear)}</div>
        {villageExists(c, c.village) && <div><span style={{ color: T.dim }}>Home </span>{V.hidden}</div>}
        {c.daimyo[c.village] && <div><span style={{ color: T.dim }}>Daimyo of the {c.land} </span>{c.daimyo[c.village].name}</div>}
        {!c.founded && villageExists(c, c.village) && c.kages[c.village] && c.kages[c.village].name && <div><span style={{ color: T.dim }}>{c.kages[c.village].title} </span>{c.kages[c.village].name === c.name ? "you" : c.kages[c.village].name}</div>}
        {c.founded && <div><span style={{ color: T.dim }}>Founded </span>{c.founded.name}</div>}
        {c.rule && c.rule.built.length > 0 && <div><span style={{ color: T.dim }}>Built </span>{c.rule.built.length}/5</div>}
        {c.vil && <div><span style={{ color: T.gold }}>{c.vil.name} </span>gen {c.vil.gen} · morale {c.vil.morale} · council {councilLoyalty(c.vil)}</div>}
        {c.vil && c.vil.decrees.length > 0 && <div><span style={{ color: T.dim }}>Decrees </span>{c.vil.decrees.length}</div>}
        {c.retired && <div style={{ color: T.dim }}>Retired from the seat</div>}
        {c.anbu && <div><span style={{ color: T.epic }}>{TT(c, "anbuName")} </span>{c.anbu.code}{c.anbu.alias ? " (" + c.anbu.alias + ")" : ""} · Squad {c.anbu.squad}{c.anbu.commander ? " · Commander" : c.anbu.captain ? " · Captain" : ""} · {c.anbu.missions} ops</div>}
        {c.war && <div><span style={{ color: T.blood }}>{c.war.name} </span>vs {c.war.enemyName} · {c.war.momentum}% · front {c.war.front}</div>}
        {c.reanimated.length > 0 && <div><span style={{ color: T.epic }}>Reanimated </span>{c.reanimated.map((id) => NAMED[id].name).join(", ")}</div>}
        {c.dead.length > 0 && <div><span style={{ color: T.dim }}>Names killed </span>{c.dead.length}</div>}
        {c.destroyed.length > 0 && <div><span style={{ color: T.blood }}>Villages fallen </span>{c.destroyed.join(", ")}</div>}
        {c.razed.length > 0 && <div><span style={{ color: T.blood }}>Burned to ash </span>{c.razed.join(", ")}</div>}
        {Object.keys(c.vdamage).length > 0 && <div><span style={{ color: T.dim }}>Struck </span>{Object.entries(c.vdamage).map(([k, v2]) => VILLAGES.find((x) => x.id === k).short + " " + v2 + "%").join(", ")}</div>}
      </div>
    </div>

    <div className="sl-a-main flex flex-col min-h-0">
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2">
          <span style={{ width: 5, height: 5, borderRadius: 99, background: accent, boxShadow: "0 0 10px " + accent }} />
          <div style={{ color: T.soft, fontSize: 12, letterSpacing: ".24em", fontWeight: 700 }}>THE LIFE SO FAR</div>
        </div>
        <button onClick={() => setModal("history")} style={{ color: accent }} className="text-xs font-semibold sl-card">Full history →</button>
      </div>
      <div ref={feedRef} className="px-3 pb-3 flex-1 sl-scroll sl-feed-sm sl-feed" style={{ ...glass(skin.key), minHeight: 200, maxHeight: "52vh", overflowY: "auto", position: "relative" }}>
        <div style={{ position: "absolute", left: 15, top: 12, bottom: 12, width: 1, background: "linear-gradient(180deg,transparent," + T.line + " 12%," + T.line + " 88%,transparent)" }} />
        <div style={{ position: "relative" }}>{feed(recent)}</div>
      </div>
      <div className="mt-3">
        <div className="flex items-center gap-2 mb-2">
          <div style={{ color: T.dim }} className="text-xs">{c.actions} action{c.actions === 1 ? "" : "s"} left</div>
          <TimeBar c={c} />
          <div className="flex gap-1">{[0, 1, 2, 3].map((i) => <span key={i} style={{ width: 6, height: 6, borderRadius: 99, background: i < c.actions ? accent : T.line }} />)}</div>
        </div>
        {/* The deck used to be one flat grid where a village census and a
            war you are losing were the same size and the same weight. Two
            groups now: the things that spend a year, and the things you
            read. The urgent ones are lifted out above both. */}
        {(() => {
          const urgent = acts.filter((a) => !a.disabled && (a.id === "war" || a.id === "summitraid" || (a.badge === "!" && (a.id === "path" || a.id === "akatsuki"))));
          const doing = acts.filter((a) => a.grp !== "know" && !urgent.includes(a));
          const knowing = acts.filter((a) => a.grp === "know");
          const Head = ({ t, n }) => (
            <div className="flex items-center gap-2 mb-1.5 mt-1" style={{ gridColumn: "1 / -1" }}>
              <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".26em", fontWeight: 800 }}>{t}</div>
              <span style={{ flex: 1, height: 1, background: T.line }} />
              {n ? <div style={{ color: T.dim, fontSize: 12 }}>{n}</div> : null}
            </div>
          );
          const grid = { display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))" };
          return (
            <>
              {urgent.length ? (
                <div className="sl-deck mb-2.5" style={grid}>
                  <Head t="NEEDS YOU NOW" />
                  {urgent.map((a) => <AB key={a.id} icon={a.icon} label={a.label} sub={a.sub} onClick={a.onClick} disabled={a.disabled} tone={a.tone || T.blood} badge={a.badge} />)}
                </div>
              ) : null}
              <div className="sl-deck mb-2.5" style={grid}>
                <Head t="THIS YEAR" n={c.actions + (c.actions === 1 ? " action" : " actions") + " left"} />
                {doing.map((a) => <AB key={a.id} icon={a.icon} label={a.label} sub={a.sub} onClick={a.onClick} disabled={a.disabled} tone={a.tone} badge={a.badge} />)}
              </div>
              {knowing.length ? (
                <div className="sl-deck mb-2.5" style={grid}>
                  <Head t="THE WORLD" />
                  {knowing.map((a) => <AB key={a.id} icon={a.icon} label={a.label} sub={a.sub} onClick={a.onClick} disabled={a.disabled} tone={a.tone} badge={a.badge} />)}
                </div>
              ) : null}
            </>
          );
        })()}
        <div className="sl-dock sl-safe-b grid grid-cols-4 gap-2"
          /* The scrim used to go from transparent to 94% black inside the
             top third, which over a bright background painted a hard black
             slab behind People and Profile while every tile above them
             stayed translucent. Same material as the cards now: a gentle
             fall-off plus the same blur, so the bottom of the screen reads
             as one surface instead of a black bar stuck under it. */
          style={{ background: THEME.light
              ? "linear-gradient(180deg, rgba(221,210,182,0) 0%, rgba(221,210,182,.55) 42%, rgba(221,210,182,.74) 100%)"
              : "linear-gradient(180deg, rgba(6,8,13,0) 0%, rgba(6,8,13,.42) 42%, rgba(6,8,13,.62) 100%)",
            backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
            paddingTop: 10, paddingBottom: 8 }}>
          {/* These two sat on glass() while every tile above them sat on the
              warm surface tokens, so side by side they read as two different
              materials. the tiles picked up the background and these went
              grey. Same surface as the deck now, just without the accent. */}
          {[["people", "People"], ["profile", "Profile"]].map(([k, lab]) => (
            <button key={k} onClick={() => setModal(k)}
              style={{
                position: "relative", overflow: "hidden", color: T.text, borderRadius: 14,
                background: "linear-gradient(158deg," + T.s2 + " 0%," + T.s0 + " 34%, rgba(0,0,0,.34) 100%)",
                border: "1px solid rgba(255,255,255,.10)",
                boxShadow: "inset 0 1px 0 " + T.edgeHi + ", inset 0 -2px 0 rgba(0,0,0,.55), 0 6px 18px " + T.shadow,
              }}
              className="sl-ab py-3 font-semibold text-sm flex flex-col items-center justify-center gap-1">
              <Icon name={k} size={17} color={T.soft} /><span>{lab}</span>
            </button>
          ))}
          {/* the dock keeps the two things you press most within thumb reach on a phone */}
          {c.broadcast && !c.broadcast.answered && (
            <button onClick={() => setModal("broadcast")}
              style={{ background: "#1a0c10", border: "1px solid " + T.blood, color: T.blood, borderRadius: 10 }}
              className="sl-ab col-span-2 py-2.5 font-bold text-xs tracking-widest">
<span className="sl-live" style={{ display: "inline-flex", verticalAlign: "-2px", marginRight: 6 }}><Icon name="live" size={13} color={T.blood} /></span>LIVE — {c.broadcast.org.toUpperCase()} AT {c.broadcast.targetName.toUpperCase()}
            </button>
          )}
          <button onClick={ageUp}
            style={{
              background: "linear-gradient(140deg," + accent + " 0%," + skin.key2 + " 100%)",
              color: ON(), borderRadius: 14, border: "1px solid " + accent,
              boxShadow: "0 8px 26px " + skin.glow + ", inset 0 1px 0 rgba(255,255,255,.3), inset 0 -2px 0 rgba(0,0,0,.2)",
              position: "relative", overflow: "hidden",
            }}
            className={"sl-ab col-span-2 py-3 font-bold text-sm" + (c.actions === 0 ? " sl-hero" : "")}>
            <span aria-hidden style={{ position: "absolute", right: -8, top: -10, opacity: .22 }}><Icon name="age" size={62} color="#0b0d11" w={1.4} /></span>
            <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Icon name="age" size={17} color="#0b0d11" w={2} />
              <span style={{ fontSize: 16, lineHeight: 1.1 }}>Advance Year → {c.age + 1}</span>
            </span>
            <span style={{ position: "relative", display: "block", fontSize: 12, letterSpacing: ".18em", opacity: .75, marginTop: 2 }}>
              {AH((c.birthYear || 0) + c.age + 1)}{c.actions > 0 ? " · " + c.actions + " ACTION" + (c.actions === 1 ? "" : "S") + " UNSPENT" : " · THE YEAR IS SPENT"}
            </span>
          </button>
        </div>
        {owner && (
          <button onClick={() => setModal("owner")} style={{ background: "#1a1420", border: "1px solid " + T.epic + "77", color: T.epic, borderRadius: 10 }} className="w-full mt-2 py-2.5 font-bold text-xs tracking-widest">
            ◆ OWNER PANEL {c.cheats && c.cheats.god ? "· GOD" : ""}{c.cheats && c.cheats.infActions ? " · ∞ACT" : ""}{c.cheats && c.cheats.oneShot ? " · 1HIT" : ""}
          </button>
        )}
      </div>
    </div>

    <div className="sl-a-news sl-stagger space-y-3">
      <div style={{ ...glass(), borderTop: "3px double rgba(255,255,255,.16)" }} className="p-3.5">
        <div className="text-center" style={{ borderBottom: "2px solid " + T.line, paddingBottom: 7, marginBottom: 3 }}>
          <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".35em" }}>ESTABLISHED IN THE AGE OF FIRE</div>
          <div style={{ fontFamily: SERIF, fontSize: 24, letterSpacing: "-.01em", lineHeight: 1.05 }} className="font-bold">The Shinobi Times</div>
        </div>
        <div className="flex justify-between items-center" style={{ borderBottom: "1px solid " + T.line, paddingBottom: 5, marginBottom: 8 }}>
          <span style={{ color: T.dim, fontSize: 12, letterSpacing: ".12em" }}>{AH(c.year)} · NO. {c.news.length}</span>
          <span style={{ color: accent, fontSize: 12, letterSpacing: ".12em", fontWeight: 700 }}>
            {(c.founded ? c.founded.name : eraOf(c).hideVillages ? c.land : V.name).toUpperCase()}
          </span>
        </div>

        {c.news.length === 0 ? (
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs italic">The presses are set but nothing has happened yet. Advance the year and the world will start without you.</div>
        ) : (() => {
          const lead = c.news.find((n) => n.big) || c.news[0];
          const rest = c.news.filter((n) => n !== lead);
          const bySection = NEWS_CATS.map((cat) => [cat, rest.filter((n) => n.cat === cat).slice(0, 3)]).filter((x) => x[1].length);
          return (
            <>
              <div style={{ color: CAT_COL[lead.cat] || T.dim, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">{lead.cat}</div>
              <div style={{ fontFamily: SERIF, fontSize: 16, lineHeight: 1.22 }} className="font-bold mb-1">{lead.txt}</div>
              <div style={{ color: T.dim, fontSize: 12, fontStyle: "italic" }}>{lead.year != null ? AH(lead.year) : "year " + lead.age} · you were {lead.age}</div>
              <div style={{ borderTop: "1px solid " + T.line, margin: "10px 0" }} />
              {bySection.map(([cat, items]) => (
                <div key={cat} className="mb-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span style={{ color: CAT_COL[cat], fontSize: 12, letterSpacing: ".22em" }} className="font-bold">{cat}</span>
                    <span style={{ flex: 1, height: 1, background: T.line }} />
                  </div>
                  {items.map((n, i) => (
                    <div key={i} className="mb-2" style={{ paddingLeft: 8, borderLeft: "2px solid " + (CAT_COL[cat] || T.line) + "55" }}>
                      <div style={{ fontFamily: SERIF, fontSize: 12, lineHeight: 1.32 }}>{n.txt}</div>
                      <div style={{ color: T.dim, fontSize: 12 }}>{n.year != null ? AH(n.year) : "year " + n.age}</div>
                    </div>
                  ))}
                </div>
              ))}
              <button onClick={() => setModal("news")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text, borderRadius: 8 }} className="w-full py-2 text-xs font-semibold">Full archive · {c.news.length} stories</button>
            </>
          );
        })()}
      </div>

      {c.world && (
        <div style={{ ...glass() }} className="p-3.5">
          <div className="flex items-center gap-2 mb-2.5">
            <Icon name="clans" size={13} color={accent} />
            <div style={{ color: T.soft, fontSize: 12, letterSpacing: ".22em" }} className="font-bold">THE WORLD AT A GLANCE</div>
          </div>
          <div className="text-xs space-y-1.5">
            <div className="flex justify-between"><span style={{ color: T.dim }}>Great Ninja Wars fought</span><b>{greatWarsFought(c.year)} of 4</b></div>
            <div className="flex justify-between"><span style={{ color: T.dim }}>Wars burning right now</span><b style={{ color: c.world.wars.length ? T.blood : T.good }}>{c.world.wars.length}</b></div>
            <div className="flex justify-between"><span style={{ color: T.dim }}>Tailed beasts</span><b>{c.year < 900 ? "undivided" : 9 - c.world.loose.length + " / 9 sealed"}</b></div>
            {c.world.loose.length > 0 && <div style={{ color: T.epic, fontSize: 12 }}>Loose: {c.world.loose.map((id) => { const bb = BEASTS.find((b) => b.id === id); return bb ? beastLabel(c, bb) : null; }).filter(Boolean).join(", ")}</div>}
          </div>
          <div style={{ borderTop: "1px solid " + T.line, margin: "8px 0" }} />
          <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".22em" }} className="mb-2 font-bold">{c.year < 900 ? "THE NINE, STILL WILD" : "JINCHURIKI OF THE AGE"}</div>
          <div className="text-xs space-y-1">
            {BEASTS.map((b) => {
              const h = c.world.hosts[b.id];
              return (
                <div key={b.id} className="flex justify-between gap-2">
                  <span style={{ color: NC[b.nat] || T.soft }}>{b.tails}· {beastLabel(c, b)}</span>
                  <span style={{ color: h.you ? accent : c.year < 900 ? T.dim : h.alive ? T.soft : T.bad, textAlign: "right" }}>
                    {h.you ? "you"
                      : c.year < 900 ? "unsealed"
                      : h.taken ? "taken"
                      : h.alive && h.name ? h.name.split(" ")[0] + " of " + ((VILLAGES.find((v) => v.id === h.village) || {}).short || "?")
                      : "loose"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={card} className="p-3">
        <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".22em" }} className="mb-2 font-bold">SHINOBI TACTICS</div>
        <div style={{ color: T.dim }} className="text-xs mb-2">Version {CHANGELOG[0].v}: {CHANGELOG[0].n}</div>
        <button onClick={(e) => { ripple(e); setModal("look"); }} style={{ background: T.panel2, border: "1px solid " + accent + "55", color: accent, borderRadius: 8, position: "relative", overflow: "hidden" }} className="sl-tap w-full py-2 text-xs font-bold mb-2">Options</button>
        <button onClick={() => setModal("changelog")} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text, borderRadius: 8 }} className="w-full py-2 text-xs font-semibold">Changelog</button>
      </div>
    </div>
  </div>
  </>));
}

export function dossierPart2(game) {
  const { ui, bt, modal, c, yearFlash, ripple, ageUp, accent } = game;
  return (ui === "dossier" && !bt && !modal && !c.dilemma && !c.investiture && yearFlash == null && (
    <button onClick={(e) => { ripple(e); ageUp(); }}
      title={"Advance to age " + (c.age + 1)}
      className="sl-fab"
      style={{
        position: "fixed", right: "max(14px, env(safe-area-inset-right))",
        bottom: "calc(14px + env(safe-area-inset-bottom))", zIndex: 40,
        width: 62, height: 62, borderRadius: "50%", overflow: "hidden",
        /* was a near-opaque dark disc (ee = 93%) sitting on a bright
           animated field, which read as a black hole rather than as glass */
        background: c.actions > 0
          ? "linear-gradient(158deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.03) 34%, rgba(0,0,0,.42) 100%)"
          : "linear-gradient(160deg," + accent + "," + accent + "bb)",
        color: c.actions > 0 ? T.soft : ON(),
        border: "1px solid " + (c.actions > 0 ? "rgba(255,255,255,.14)" : accent),
        boxShadow: c.actions > 0
          ? "inset 0 1px 0 rgba(255,255,255,.12), 0 8px 24px rgba(0,0,0,.45)"
          : "0 8px 26px rgba(0,0,0,.55), 0 0 26px " + accent + "77",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        lineHeight: 1.05, cursor: "pointer", backdropFilter: "blur(8px)",
      }}>
      <span style={{ fontSize: 16, fontWeight: 800 }}>{c.age + 1}</span>
      <span style={{ fontSize: 12, letterSpacing: ".14em", opacity: .8 }}>ADVANCE YEAR</span>
      {c.actions > 0 && (
        <span style={{ position: "absolute", top: 5, right: 5, width: 15, height: 15, borderRadius: "50%",
          background: T.gold, color: ON(), fontSize: 12, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center" }}>{c.actions}</span>
      )}
    </button>
  ));
}
