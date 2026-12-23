/* The front of the game: every life you have going, each standing on its own small stage, and the way to a new one.
   Whoever you leave is exactly where you left them. */
import React, { useMemo, useRef, useState } from "react";
import { ERA_SKIN, SERIF, T, UI } from "../core/theme.js";
import { SLOTS, clearSave, downloadSave, livesList, loadSave, putInSlot, readSaveText } from "../core/save.js";
import { PATCHES } from "../data/patches.js";
import { lookOfLife } from "../ui/figures.js";
import { vName2 } from "../world/incidents.js";
import { EraArt } from "../ui/art.jsx";
import { Figure } from "../ui/look.jsx";
import { NewStyles } from "../ui/styles.jsx";
import { HintLayer } from "../ui/hints.jsx";
import { NudgeLayer } from "../ui/tips.jsx";
import { tourModal } from "../ui/tour.jsx";
import { guideModal } from "../modals/ways.jsx";
import { LongShort, Version, lookModal } from "../modals/system.jsx";
import { CHANGELOG } from "../data/changelog.js";

/* the paper stage each village has */
const STAGE = { konoha: "leaf", suna: "sand", kiri: "mist", kumo: "snow", iwa: "stone", ame: "mist" };
const nth = (n) => (n === 1 ? "" : n + (n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th") + " of the line");
const ago = (at) => { if (!at) return ""; const d = Math.floor((Date.now() - at) / 864e5); return d < 1 ? "Played today" : d === 1 ? "Played yesterday" : d < 45 ? "Played " + d + " days ago" : ""; };

function Life({ s, on, open, menu, setMenu, refresh }) {
  const [sure, setSure] = useState(false); const c = s.c; const look = useMemo(() => { try { return c && lookOfLife(c); } catch (e) { return null; } }, [c]);
  if (s.damaged) return <div className="tm-card is-bad"><div className="tm-t"><b>Life {s.n}</b><span>It could not be read. The damaged copy has been kept.</span></div><button className="tm-x" onClick={() => { clearSave(s.n); refresh(); }}>Clear this place</button></div>;
  const dead = !s.alive; const place = s.rogue ? "No village" : vName2(s.village);
  return (
    <div className={"tm-card" + (on ? " is-on" : "") + (dead ? " is-dead" : "")} data-life={s.n}>
      <button className="tm-go" onClick={() => open(s.n)} aria-label={(dead ? "Look back on " : "Play ") + s.name}>
        <span className="tm-pic">{look && <Figure look={look} scene={dead ? "ash" : s.rogue ? "night" : STAGE[s.village] || "dusk"} w={256} h={176} />}</span>
        <span className="tm-t"><b>{s.name}</b><span>{dead ? "Died at " + s.age : s.rank + ", " + s.age}</span><span>{place}, {s.year} AH</span><span className="tm-dim">{[nth(s.gens), ago(s.at)].filter(Boolean).join(". ")}</span></span>
      </button>
      <button className="tm-dots" aria-label={"More for " + s.name} aria-expanded={menu} onClick={() => { setMenu(menu ? null : s.n); setSure(false); }}>⋯</button>
      {menu && <div className="tm-menu"><button data-do="copy" onClick={() => { const v = loadSave(s.n); if (v) downloadSave(v.c, v.log); setMenu(null); }}>Save a copy as a file</button><button data-do="delete" className={sure ? "is-sure" : ""} onClick={() => { if (!sure) { setSure(true); return; } clearSave(s.n); setMenu(null); refresh(true, s.n); }}>{sure ? "Yes, delete " + s.name + " for good" : "Delete this life"}</button></div>}
    </div>);
}

export function titleScreen(game) { return <Title game={game} />; }
function Title({ game }) {
  const { c, slotNow, openSlot, newLifeIn, resume, dropLife, modal, setModal, chakraCanvas, dropSheet, engineOn } = game;
  const [ver, setVer] = useState(0); const [menu, setMenu] = useState(null); const [notes, setNotes] = useState(false); const [msg, setMsg] = useState(null); const file = useRef(null);
  const lives = useMemo(() => livesList(), [ver, c]); const kept = lives.filter((s) => !s.empty), free = lives.find((s) => s.empty); const living = kept.filter((s) => s.alive && !s.damaged);
  const last = living.slice().sort((a, b) => (b.at || 0) - (a.at || 0) || (b.n === slotNow ? 1 : 0) - (a.n === slotNow ? 1 : 0))[0]; const era = (last && last.c.era) || "naruto"; const skin = ERA_SKIN[era] || ERA_SKIN.naruto;
  const open = (n) => { if (c && n === slotNow) { resume(); return; } const v = loadSave(n); if (v) openSlot(n, v); else setMsg("That life could not be opened. A damaged copy has been kept."); };
  const refresh = (gone, n) => { if (gone && n === slotNow) dropLife(); setVer((v) => v + 1); };
  const bring = (f) => { if (!f || !free) return; const r = new FileReader(); r.onerror = () => setMsg("That file could not be opened."); r.onload = () => { const v = readSaveText(String(r.result)); if (!v) { setMsg("That file is not a Shinobi Tactics life. Nothing was changed."); return; } if (!putInSlot(free.n, v)) { setMsg("There is no room left in this browser for that life. Nothing was changed."); return; } setMsg(v.c.name + " is here."); setVer((x) => x + 1); }; r.readAsText(f); };
  return (
    <div className="tm" style={{ "--key": skin.key, "--key2": skin.key2, fontFamily: UI }}>
      {chakraCanvas}{dropSheet}<NewStyles accent={T.gold} /><HintLayer /><NudgeLayer />
      {!engineOn && <div className="tm-bg" aria-hidden><EraArt era={era} height="100%" /></div>}<div className="tm-shade" aria-hidden />
      <main className="tm-in">
        <header><span className="tm-kick">THE LONG MISSION</span><h1 style={{ fontFamily: SERIF }}>Shinobi <em>Tactics</em></h1></header>
        <nav className="tm-nav" aria-label="Main menu">
          {last && <button className="tm-main" data-do="continue" onClick={() => open(last.n)}><b>Continue</b><span>{last.name}, {last.age}, {last.rank}</span></button>}
          <button className={last ? "tm-btn" : "tm-main"} data-do="new-life" disabled={!free} onClick={() => newLifeIn(free.n)}><b>New life</b><span>{free ? (last ? "The others stay as they are" : "One life, one year at a time") : "All " + SLOTS.length + " places are taken. Delete one first"}</span></button>
          <div className="tm-row"><button data-do="options" onClick={() => setModal("look")}>Options</button><button data-do="bring" disabled={!free} onClick={() => file.current.click()}>Bring in a life</button><button data-do="notes" aria-expanded={notes} onClick={() => setNotes(!notes)}>Changelog</button></div>
          <input ref={file} type="file" accept=".json,application/json" hidden aria-label="A saved life" onChange={(e) => { bring(e.target.files && e.target.files[0]); e.target.value = ""; }} />
          {msg && <p role="status" className="tm-msg">{msg}</p>}
          {notes && <div className="fn-w"><LongShort game={game} />{CHANGELOG.slice(0, PATCHES.length).map((v, i) => <Version key={v.v} v={v} long={game.longNotes} first={i === 0} accent={T.gold} />)}</div>}
        </nav>
        <section className="tm-lives" aria-label="Your lives">
          <h2>{kept.length ? "Your lives" : "No lives yet"}<span>{kept.length} of {SLOTS.length}</span></h2>
          <div className="tm-grid">{lives.map((s) => (s.empty ? <button key={s.n} className="tm-card tm-empty" data-empty={s.n} onClick={() => newLifeIn(s.n)}><i aria-hidden>+</i><span>New life</span></button> : <Life key={s.n} s={s} on={last && s.n === last.n} open={open} menu={menu === s.n} setMenu={setMenu} refresh={refresh} />))}</div>
        </section>
      </main>
      <footer className="tm-foot">Version {PATCHES[0].v}. Everything is kept in this browser and nowhere else.</footer>
      {modal === "look" && lookModal(game)}{tourModal(game)}{guideModal(game)}
    </div>);
}
