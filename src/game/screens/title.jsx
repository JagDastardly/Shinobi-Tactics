/* The front of the game: every life you have going, each standing on its own small stage, and the way to a new one.
   Whoever you leave is exactly where you left them. */
import { askReport } from "../core/now.js";
import { useLost } from "../ui/canvases.js";
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Modal, useSure } from "../ui/pieces.jsx";
import { ERA_SKIN, T, UI } from "../core/theme.js";
import { placeIn } from "../core/made.js";
import { SLOTS, clearSave, downloadSave, livesList, loadSave } from "../core/save.js";
import { downloadAll, launcher } from "../core/backup.js";
import { useBring } from "../ui/bring.jsx";
import { Lamp } from "../next/lamp.jsx";
import { AtMenu } from "../next/sheet.jsx";
import { PreStyle, Scenery } from "../next/pre.jsx";
import { PATCHES } from "../data/patches.js";
import { LOGO, logo } from "../ui/logo.js";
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
import { makersModal } from "../modals/makers.jsx";
import { CHANGELOG } from "../data/changelog.js";

function Logo() { const ref = useRef(null), lost = useLost(); useLayoutEffect(() => { const z = 0.43 * Math.min(3, Math.max(1, window.devicePixelRatio || 1)), el = ref.current; el.width = Math.ceil(LOGO.w * z); el.height = Math.ceil(LOGO.h * z); const g = el.getContext("2d"); g.scale(z, z); logo(g); }, [lost]); return <canvas ref={ref} className="tm-logo" aria-hidden />; }

/* the paper stage each village has */
export const STAGE = { konoha: "leaf", suna: "sand", kiri: "mist", kumo: "snow", iwa: "stone", ame: "mist" };
const nth = (n) => (n === 1 ? "" : n + (n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th") + " of the line");
const ago = (at) => { if (!at) return ""; const d = Math.floor((Date.now() - at) / 864e5); return d < 1 ? "Played today" : d === 1 ? "Played yesterday" : d < 45 ? "Played " + d + " days ago" : ""; };

function Life({ s, on, open, menu, setMenu, refresh }) {
  const [sure, press] = useSure(); const c = s.c; const look = useMemo(() => { try { return c && lookOfLife(c); } catch (e) { return null; } }, [c]);
  if (s.damaged) return <div className="tm-card is-bad"><div className="tm-t"><b>Life {s.n}</b><span>It could not be read. The damaged copy has been kept.</span></div><button className="tm-x" onClick={() => { clearSave(s.n); refresh(); }}>Clear this place</button></div>;
  const dead = !s.alive; const place = s.rogue ? "No village" : (placeIn(s.c, s.village) || {}).name || vName2(s.village);
  return (
    <div className={"tm-card" + (on ? " is-on" : "") + (dead ? " is-dead" : "")} data-life={s.n}>
      <button className="tm-go" onClick={() => open(s.n)} aria-label={(dead ? "Look back on " : "Play ") + s.name}>
        <span className="tm-pic">{look && <Figure look={look} scene={dead ? "ash" : s.rogue ? "night" : STAGE[s.village] || "dusk"} w={256} h={176} />}</span>
        <span className="tm-t"><b>{s.name}</b><span>{dead ? "Died at " + s.age : s.rank + ", " + s.age}</span><span>{place}, {s.year} AH</span><span className="tm-dim">{[nth(s.gens), ago(s.at)].filter(Boolean).join(". ")}</span></span>
      </button>
      <button className="tm-dots" aria-label={"More for " + s.name} aria-expanded={menu} onClick={() => { setMenu(menu ? null : s.n); }}>⋯</button>
      {menu && <div className="tm-menu"><button data-do="copy" onClick={() => { const v = loadSave(s.n); if (v) downloadSave(v.c, v.log); setMenu(null); }}>Save a copy as a file</button><button data-do="delete" className={sure ? "is-sure" : ""} onClick={press("delete", () => { clearSave(s.n); setMenu(null); refresh(true, s.n); })}>{sure ? "Yes, delete " + s.name + " for good" : "Delete this life"}</button></div>}
    </div>);
}

export function titleScreen(game) { return <Title game={game} />; }
function Title({ game }) {
  const { c, slotNow, openSlot, newLifeIn, resume, dropLife, modal, setModal, chakraCanvas, dropSheet, engineOn } = game;
  const [ver, setVer] = useState(0); const [menu, setMenu] = useState(null); const [notes, setNotes] = useState(false); const [msg, setMsg] = useState(null);
  const lives = useMemo(() => livesList(), [ver, c]); const kept = lives.filter((s) => !s.empty), free = lives.find((s) => s.empty); const living = kept.filter((s) => s.alive && !s.damaged);
  const last = living.slice().sort((a, b) => (b.at || 0) - (a.at || 0) || (b.n === slotNow ? 1 : 0) - (a.n === slotNow ? 1 : 0))[0]; const era = (last && last.c.era) || "naruto"; const skin = ERA_SKIN[era] || ERA_SKIN.naruto;
  const open = (n) => { if (c && n === slotNow) { resume(); return; } const v = loadSave(n); if (v) openSlot(n, v); else setMsg("That life could not be opened. A damaged copy has been kept."); };
  const refresh = (gone, n) => { if (gone && n === slotNow) dropLife(); setVer((v) => v + 1); };
  const file = useBring(() => setVer((x) => x + 1)), L = launcher(), /* one paper at a time */ show = (k) => { if (game.next) setNotes(false); setModal(k); };
  const nav = <>
          {last && <button className="tm-main" data-do="continue" onClick={() => open(last.n)}><b>Continue</b><span>{last.name}, {last.age}, {last.rank}</span></button>}
          <button className={last ? "tm-btn" : "tm-main"} data-do="new-life" disabled={!free} onClick={() => newLifeIn(free.n)}><b>New life</b><span>{free ? (last ? "The others stay as they are" : "One life, one year at a time") : "All " + SLOTS.length + " places are taken. Delete one first"}</span></button>
          <button className="tm-btn" data-do="makers" onClick={() => show("makers")}><b>Your Worlds</b><span>Make clans, villages and worlds for new lives</span></button>
          <div className="tm-row">{L && <button data-do="launcher" onClick={() => { window.location.href = L.home; }}>{L.trial ? "Stop trying it" : "Back to the launcher"}</button>}<button data-do="options" onClick={() => show("look")}>Options</button><button data-do="title-report" onClick={() => askReport()}>Report something</button><button data-do="bring" onClick={file.pick}>Bring in a file</button>{kept.length > 0 && <button data-do="all" onClick={downloadAll}>Save everything as a file</button>}<button data-do="notes" aria-expanded={notes} onClick={() => { if (modal) setModal(null); setNotes(!notes); }}>Changelog</button></div>
          {file.view}
          {msg && <p role="status" className="tm-msg">{msg}</p>}</>;
  const log = notes ? <div className="fn-w"><LongShort game={game} />{CHANGELOG.slice(0, PATCHES.length).map((v, i) => <Version key={v.v} v={v} long={game.longNotes} first={i === 0} accent={T.gold} onSeven={i === 0 && !game.luck ? () => game.setLuck(1) : undefined} />)}</div> : null;
  const cards = <>
          {!game.next && <h2>{kept.length ? "Your lives" : "No lives yet"}<span>{kept.length} of {SLOTS.length}</span></h2>}
          <div className="tm-grid">{(game.next ? lives.filter((x) => !x.empty || x === free) : lives).map((s) => (s.empty ? <button key={s.n} className="tm-card tm-empty" data-empty={s.n} onClick={() => newLifeIn(s.n)}><i aria-hidden>+</i><span>New life</span></button> : <Life key={s.n} s={s} on={last && s.n === last.n} open={open} menu={menu === s.n} setMenu={setMenu} refresh={refresh} />))}</div></>;
  const foot = <>Version {PATCHES[0].v}. {L ? (L.trial ? "You are trying this version with a copy of your lives. Nothing you do here counts." : "Your lives are kept as files on this computer, in " + L.folder + ".") : "Everything is kept in this browser and nowhere else."}</>;
  /* the new front: the village of the last life, a scroll with the menu, and every life on a card of its own */
  if (game.next) return <div className="pre pre-new" style={{ "--key": "var(--red)", fontFamily: UI }}>{dropSheet}<NewStyles accent={T.gold} /><PreStyle /><HintLayer /><NudgeLayer /><Scenery c={last ? last.c : { village: "konoha", year: 987 }} />
    <div className="pr-roof is-menu"><h2>{kept.length ? "Your lives" : "No lives yet"}<span>{kept.length} of {SLOTS.length}</span></h2><div className="pr-lamp"><span>{game.dress === "night" ? "By Night" : "By Day"}</span><Lamp game={game} /></div></div>
    <main className="pr-menu"><section className="pr-hang"><h1 aria-label="Shinobi Tactics"><Logo /></h1><nav className="tm-nav sl-scroll" aria-label="Main menu">{nav}</nav><p className="pr-foot">{foot}</p></section><section className="pr-lives sl-scroll" aria-label="Your lives">{cards}</section></main>
    <AtMenu.Provider value="Main Menu">{log && <Modal wide title="CHANGELOG" onClose={() => setNotes(false)}>{log}</Modal>}{modal === "look" && lookModal(game)}{makersModal(game)}{tourModal(game)}{guideModal(game)}</AtMenu.Provider></div>;
  return (
    <div className="tm" style={{ "--key": skin.key, "--key2": skin.key2, fontFamily: UI }}>
      {chakraCanvas}{dropSheet}<NewStyles accent={T.gold} /><HintLayer /><NudgeLayer />
      {!engineOn && <div className="tm-bg" aria-hidden><EraArt era={era} height="100%" /></div>}<div className="tm-shade" aria-hidden />
      <main className="tm-in">
        <header><h1 aria-label="Shinobi Tactics"><Logo /></h1></header>
        <nav className="tm-nav" aria-label="Main menu">
          {nav}{log}
        </nav>
        <section className="tm-lives" aria-label="Your lives">
          {cards}
        </section>
      </main>
      <footer className="tm-foot">{foot}</footer>
      {modal === "look" && lookModal(game)}{makersModal(game)}{tourModal(game)}{guideModal(game)}
    </div>);
}
