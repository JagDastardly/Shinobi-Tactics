/* The few things that stop the game and ask: what you were born with, your temperament, your Ninja Way, and whether you
   really mean to break it. And the Guide, which explains every word the game uses. */
import React, { useState } from "react";
import { SERIF, T, THEME } from "../core/theme.js";
import { named } from "../next/nav.js";
import { NINDO } from "../data/nindo.js";
import { TRAITS } from "../data/gifts.js";
import { TERMS, TERM_GROUPS } from "../data/terms.js";
import { chooseTemper } from "../systems/temper.js";
import { temperOf } from "../systems/nature.js";
import { canChoose } from "../systems/nindo.js";
import { WayPick } from "../screens/character.jsx";
import { TraitCard, traitSay } from "./self.jsx";
import { ON, glass } from "../ui/art.jsx";
import { TourAsk } from "../ui/tour.jsx";
import { Inside, Lbl, Modal, roll, useDialog } from "../ui/pieces.jsx";

function Ask({ head, title, children, tone, k, wide }) {
  const ref = useDialog(null);
  return <div className={"fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sl-ask" + roll()} data-ask={k} style={{ background: T.bg + "ee" }}>
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="p-5 sl-rise" style={{ ...glass(tone), outline: "none", maxWidth: wide ? 760 : 580, width: "100%", maxHeight: "calc(92dvh / var(--zoom, 1))", overflowY: "auto", background: "linear-gradient(170deg," + T.panel2 + "," + T.ink + ")" }}>
      <Inside><Lbl c={tone}>{head}</Lbl><h2 style={{ fontFamily: SERIF, fontSize: 25, lineHeight: 1.12, color: T.text }} className="font-bold mb-2">{title}</h2>{children}</Inside>
    </div></div>;
}
const Say = ({ children }) => <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.5 }} className="mb-3">{children}</p>;
const Go = ({ l, on, tone, quiet, k }) => <button data-do={k} className="ch-b is-big" onClick={on} style={quiet ? { background: "transparent", color: T.text, border: "1px solid " + T.line } : { background: tone, color: THEME.light ? "#f6f0e0" : ON(), border: "1px solid " + tone }}>{l}</button>;

function Temper({ game }) {
  const { c, commit } = game; const [id, setId] = useState(null); const late = c.age > 6, two = !!c.temperTwo, did = !two && !late ? ((c.child || {}).did || []).slice(-3) : [];
  return <Ask k="temper" head={two ? "ANOTHER SIDE OF YOU" : late ? "WHO YOU ARE" : "YOU ARE FOUR"} title={two ? "What else are you like?" : "What are you like?"} tone={T.gold}>
    <Say>{two ? "People know you as " + TRAITS[temperOf(c)].n.toLowerCase() + ". Those who are close to you have noticed something else. What you have done so far makes some of these more likely." : late ? "Everybody has a temperament now. Choose the one that fits the life you have been living." : did.length ? "People have started to describe you, and what you did when you were small has a lot to do with it." : "People have started to describe you, and they all say the same thing."} You keep it for life. It opens choices that other people do not get.</Say>
    {did.length > 0 && <ul data-did style={{ color: T.text, fontSize: 14.5, lineHeight: 1.5, listStyle: "none", padding: 0 }} className="mb-3">{did.map(([t, a]) => <li key={t}><span style={{ color: T.dim }}>{t}: </span>“{a}”</li>)}</ul>}
    <div className="nd-grid is-3" role="radiogroup" aria-label="Temperament">{c.temperAsk.map((k) => <button key={k} role="radio" aria-checked={id === k} data-temper={k} onClick={() => setId(k)} style={{ border: "1px solid " + (id === k ? T.gold : T.line), background: id === k ? T.gold + "22" : T.panel, color: T.text }}><b style={{ fontFamily: SERIF }}>{TRAITS[k].n}</b><span style={{ color: T.text }}>{traitSay(k, 0)}</span><span style={{ color: T.dim, fontFamily: SERIF, fontStyle: "italic" }}>{TRAITS[k].d}</span></button>)}</div>
    <div className="ch-acts">{id ? <Go k="temper-go" l={(two ? "I Am Also " : "I Am ") + TRAITS[id].n} tone={T.gold} on={() => commit((c2, L) => chooseTemper(c2, L, id))} /> : <span style={{ color: T.dim }}>Press one of the three.</span>}{two && <Go k="temper-no" quiet l={"No, Only " + TRAITS[temperOf(c)].n} on={() => commit((c2, L) => chooseTemper(c2, L, null))} />}</div>
  </Ask>;
}
function Born({ game }) {
  const { c, commit } = game;
  return <Ask k="born" head="BORN WITH" title={c.name} tone={T.gold}>
    <Say>{c.age >= 6 ? "These came with you." : "This is what you came into the world with."} Gifts grow if you live by them, and flaws can be overcome.</Say>
    <div className="self-traits is-one">{(c.traits || []).filter((t) => TRAITS[t.id]).map((t) => <TraitCard key={t.id} id={t.id} lv={t.lv} />)}</div>
    <p style={{ color: T.dim, fontSize: 13 }} className="mt-3">{named("Your traits are always at the top of the Character page.")}{c.age < 4 ? " At four, you choose a temperament as well." : ""}</p>
    <div className="ch-acts"><Go k="born-go" l="Continue" tone={T.gold} on={() => commit((c2) => { c2.bornAsk = null; })} /></div>
  </Ask>;
}

/* one thing at a time, and never over a fight or a scene that is already open */
export function waysOverlay(game) {
  const { c, bt, quest, wayAsk, answerWay, arrival, yearFlash, film, commit } = game; if (!c || c.alive === false || film || game.cut) return null; /* a film (modals/villageFilm.jsx) has the screen to itself. What you were born with, and the tutorial, come when it is over */
  if (wayAsk) { const W = NINDO[wayAsk.id]; return <Ask k="break" head="THIS BREAKS YOUR NINJA WAY" title={W.n} tone={T.bad}>
    <Say>You swore to live by this{c.nindo && c.nindo.m ? ": “" + c.nindo.m + "”" : ""}. If you go on, it is broken for good. You lose what it gives you, you cannot choose another, and the people close to you will know.</Say>
    <div className="ch-acts"><Go k="keep-way" l="Keep my word" tone={T.gold} on={() => answerWay(false)} /><Go k="break-way" l="Break it" quiet on={() => answerWay(true)} /></div></Ask>; }
  if (bt || quest || arrival || yearFlash != null || c.dilemma || c.scene || c.investiture || c.eyeAwake || c.chunin || c.trial || c.raid || c.hit || c.sceneOut) return null;
  if (c.bornAsk) return <Born game={game} />;
  if (c.tourAsk) return <TourAsk game={game} Ask={Ask} Say={Say} Go={Go} />;
  /* after whatever has happened this year, so that two questions never lie one over the other */
  if ((c.temperAsk || []).length && !c.pending) return <Temper game={game} />;
  if (c.nindoAsk && canChoose(c) && !c.pending) return <Ask k="way" head="YOU HAVE THE HEADBAND" title="Your Ninja Way" tone={T.gold} wide><WayPick game={game} /><button data-do="way-later" onClick={() => commit((c2) => { c2.nindoAsk = null; })} style={{ color: T.soft, textDecoration: "underline", fontSize: 13, marginTop: 10, minHeight: 32 }}>{named("Decide later, on the Character page")}</button></Ask>;
  return null;
}

/* ---------- the Guide ---------- */
export function guideModal(game) { return game.modal === "guide" ? <Guide game={game} /> : null; }
function Guide({ game }) {
  const { accent, setModal, setCharTab, setDest, ui } = game; const [q, setQ] = useState(""); const words = q.trim().toLowerCase();
  const hit = Object.entries(TERMS).filter(([, t]) => !words || (t.n + " " + t.d + " " + (t.up || "") + " " + (t.down || "")).toLowerCase().includes(words)).sort((a, b) => (b[1].n.toLowerCase().includes(words) ? 1 : 0) - (a[1].n.toLowerCase().includes(words) ? 1 : 0));
  const go = (g) => { if (g[0] === "modal") { setModal(g[1]); return; } setCharTab(g[0]); if (ui === "life") { setModal(null); setDest("character"); } else setModal("char"); };
  const one = ([id, t]) => <div key={id} className="gd-t" data-guide={id} style={{ border: "1px solid " + T.line, background: T.panel }}><div className="tr-h"><b style={{ fontFamily: SERIF, color: T.text }}>{t.n}</b>{t.go && game.c && <button onClick={() => go(t.go)} style={{ color: T.gold }}>Show me</button>}</div><p style={{ color: T.soft }}>{t.d}</p>{t.up && <p style={{ color: T.soft }}><i style={{ color: T.good }}>▲ Goes up with:</i> {t.up}</p>}{t.down && <p style={{ color: T.soft }}><i style={{ color: T.bad }}>▼ Goes down with:</i> {t.down}</p>}</div>;
  return <Modal wide title="GUIDE" accent={accent} onClose={() => setModal(null)}>
    <label className="gd-q" style={{ color: T.soft }}>Look up a word<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Standing, composure, bond" style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }} /></label>
    {words ? (hit.length ? <div className="gd-l">{hit.map(one)}</div> : <p style={{ color: T.soft }}>Nothing in the Guide matches that.</p>) : TERM_GROUPS.map(([g, n]) => <section key={g}><div className="ch-sub" style={{ color: T.dim }}>{n}</div><div className="gd-l">{hit.filter(([, t]) => t.g === g).map(one)}</div></section>)}
  </Modal>;
}
