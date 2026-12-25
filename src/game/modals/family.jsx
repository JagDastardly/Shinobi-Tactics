/* Family: who you might marry, the children you are raising, and what people will do for you */
import React, { useState } from "react";
import { FS, SERIF, T } from "../core/theme.js";
import { STAT_KEYS, money } from "../core/helpers.js";
import { APT, TRAITS } from "../data/gifts.js";
import { kidLook, personLook, spouseLook } from "../data/looks.js";
import { LV } from "../systems/nature.js";
import { clanOf, seen, whyNot } from "../systems/matches.js";
import { FROM, STEPS, TUTOR, giftOf, learning, lessons, progress, upOf, wayOf } from "../systems/raising.js";
import { EVERY, FAVOURS, friends } from "../systems/favours.js";
import { OATHS } from "../systems/heirlooms.js";
import { Figure } from "../ui/look.jsx";
import { ON, glass } from "../ui/art.jsx";
import { Modal } from "../ui/pieces.jsx";
import { TraitCard } from "./self.jsx";

const STAT = Object.fromEntries(STAT_KEYS); const clanWord = (p) => (clanOf(p) === "Civilian-born" ? "No clan" : "Of the " + clanOf(p));
const Btn = ({ t, on, off, id, main, accent }) => <button data-act={id} disabled={!!off} onClick={on} className="ar-b" style={{ background: off ? T.panel2 : main ? accent : T.panel, color: off ? T.dim : main ? ON() : T.text, border: "1px solid " + T.line }}>{off || t}</button>;

function Matches({ game }) {
  const { c, familyDo, accent } = game, p = c.spouse || c.crush, no = c.actions < 1 ? "No actions left this year" : null; const list = (c.suitors && c.suitors.y === c.year ? c.suitors.list : []) || [];
  if (p) { const known = seen(p), all = ((p.gift || {}).traits || []).length; return <div className="fm-one" style={{ ...glass(T.gold) }}><Figure look={c.spouse ? spouseLook(c) : personLook(p.name)} w={112} h={164} /><div><b style={{ fontFamily: SERIF, fontSize: 22 }}>{p.name}</b><p style={{ color: T.soft }}>{clanWord(p)}. {c.spouse ? "Married to you." : "You are seeing each other."} {all > known.length ? "There is more to know." : ""}</p><div className="self-traits">{known.map((id) => TRAITS[id] && <TraitCard key={id} id={id} />)}</div>{c.spouse && Object.keys((p.gift || {}).apt || {}).length > 0 && <p style={{ color: T.soft, fontSize: 13.5, marginTop: 8 }}>{Object.entries(p.gift.apt).map(([k, n]) => STAT[k] + ": " + APT[Math.min(2, n)][0].toLowerCase()).join(". ")}.</p>}<p style={{ color: T.dim, fontSize: 13, marginTop: 8 }}>A child takes after both of you, and gets nearly half of the other clan's talent.</p></div></div>; }
  if (c.age < 15) return <p style={{ color: T.soft, fontFamily: SERIF }}>There is time.</p>;
  if (!list.length) return <div><p style={{ color: T.soft, fontFamily: SERIF, marginBottom: 12 }}>Three people, once a year: one you met, one somebody arranged, and one you should know better than to talk to. You can see part of what each of them is like. The rest you find out the usual way.</p><Btn id="ask" t="Ask around" main accent={accent} on={() => familyDo("ask")} /></div>;
  return <div className="fm-three">{list.map((s, i) => { const no2 = whyNot(c, s) || no; return <div key={s.name} data-suitor={s.kind} className="fm-card" style={{ background: T.panel, border: "1px solid " + T.line }}><Figure look={personLook(s.name)} w={96} h={140} /><b style={{ fontFamily: SERIF, fontSize: 18 }}>{s.name}</b><span style={{ color: s.clan === "Civilian-born" ? T.soft : T.gold }}>{clanWord(s)}</span><p style={{ color: T.soft, fontFamily: SERIF }}>{s.d}</p>{seen(s).map((id) => TRAITS[id] && <TraitCard key={id} id={id} note={s.gift.traits.length > 1 ? "And something else." : null} />)}{!s.gift.traits.length && <span style={{ color: T.dim }}>Nobody can think of anything to say about them.</span>}<Btn id={"court" + i} main accent={accent} t={s.cost ? "Call on them · " + money(s.cost) : "Call on them"} off={no2} on={() => familyDo("court", i)} /></div>; })}</div>;
}
function Child({ game, k, i }) {
  const { c, familyDo, accent } = game, g = giftOf(c, k), u = upOf(k), open = learning(c, k), no = c.actions < 1 ? "No actions left this year" : null, w = wayOf(k); if (k.age < FROM) return <div className="fm-kid" style={{ background: T.panel, border: "1px solid " + T.line }}><Figure look={{ ...kidLook(c, k), kid: 2, hat: "none", carry: "none" }} w={70} h={90} /><div><b style={{ fontFamily: SERIF, fontSize: 19 }}>{k.name}</b><p style={{ color: T.soft, fontFamily: SERIF }}>{k.age}. Too small for anybody to tell.</p><Btn id={"be" + i} t="Just be there" off={no} on={() => familyDo("together", i)} /></div></div>;
  return <div className="fm-kid" data-kid={i} style={{ background: T.panel, border: "1px solid " + T.line }}><Figure look={{ ...kidLook(c, k), kid: k.age < 13 ? (k.age < 8 ? 2 : 1) : 0, ...(k.age < 12 ? { hat: "none", carry: "none" } : {}) }} w={84} h={122} /><div><b style={{ fontFamily: SERIF, fontSize: 19 }}>{k.name}</b><p style={{ color: T.soft }}>{k.age}. Bond {k.bond}. {open ? u.n + " of " + STEPS + " lessons have taken." : k.age > 17 ? "Grown, and past teaching." : "They are not coming home at the moment."}{w ? " " + TRAITS[w].n + "." : ""}{g && g.half ? " Half " + g.half + "." : ""}</p>
    {g && <><div className="self-traits">{g.traits.map((t) => TRAITS[t.id] && <TraitCard key={t.id} id={t.id} lv={t.lv} note={(t.from === "family" ? "From your side. " : t.from === "other" ? "Not from your side. " : "") + LV[TRAITS[t.id].kind][t.lv].replace(/^./, (q) => q.toUpperCase()) + "."} />)}</div><p style={{ color: T.soft, fontSize: 13.5, margin: "7px 0" }}>{Object.entries(g.apt).map(([s, n]) => STAT[s] + ": " + APT[n][0].toLowerCase()).join(". ") || "No special aptitude yet"}.</p></>}
    {open && <div className="fm-less">{lessons(c, k).map((l) => { const [n, of] = progress(c, k, l.key); return <div key={l.key} style={{ borderTop: "1px solid " + T.line }}><span><b>{l.n}</b><span style={{ color: T.dim }}>{l.d} {n ? n + " of " + of + " years." : "Takes " + of + " year" + (of === 1 ? "." : "s.")}</span></span><Btn id={"l-" + l.key} main accent={accent} t="Teach" off={u.last === c.year ? "Next year" : no} on={() => familyDo("lesson", i, l.key)} /><Btn id={"t-" + l.key} t={"Tutor · " + money(TUTOR)} off={u.paid === c.year ? "Next year" : c.ryo < TUTOR ? "Tutor: too dear" : null} on={() => familyDo("tutor", i, l.key)} /></div>; })}{u.n >= STEPS && <p style={{ color: T.dim }}>You have taught them what you can. The rest is theirs.</p>}</div>}
    <Btn id={"be" + i} t="Just be there" off={no} on={() => familyDo("together", i)} /></div></div>;
}
function People({ game }) {
  const { c, familyDo, accent } = game, f = friends(c), no = c.actions < 1 ? "No actions left this year" : null, o = c.oath;
  return <div>{o && <div className="p-4 mb-4" style={{ ...glass(T.gold) }}><b style={{ fontFamily: SERIF, fontSize: 18 }}>“{o.t}.”</b><p style={{ color: T.soft }}>{o.from} asked you. {o.kept ? "You did it, in " + o.kept + "." : OATHS[o.k] && OATHS[o.k].at ? OATHS[o.k].at(c, o) : "Not yet."}</p></div>}
    <p style={{ color: T.soft, fontFamily: SERIF, marginBottom: 10 }}>People who are close enough can be asked for one thing. Each of them gives something nobody else does, and none of them likes to be asked twice in {EVERY} years.</p>
    {!f.length && <p style={{ color: T.dim }}>Nobody yet.</p>}<div className="fm-less">{f.map((x) => <div key={x.p.name} data-friend={x.k} style={{ borderTop: "1px solid " + T.line }}><span><b>{FAVOURS[x.k].n(x.p)}</b><span style={{ color: T.dim }}>{FAVOURS[x.k].d} Bond {Math.round(x.bond)}.</span></span><Btn main accent={accent} t="Ask" off={x.bond < x.need ? "Bond " + x.need + " needed" : x.wait ? "In " + x.wait + (x.wait === 1 ? " year" : " years") : no} on={() => familyDo("favour", x.p.name)} /></div>)}</div></div>;
}
function Family({ game }) {
  const { c, setModal, accent } = game, kids = (c.kids || []).map((k, i) => [k, i]).filter(([k]) => !k.dead && !k.relative); const [tab, setTab] = useState(kids.length ? "kids" : "match"); const tabs = [["kids", "Children"], ["match", c.spouse ? "Your marriage" : "Matches"], ["ask", "People you can ask"]];
  return <Modal wide title="FAMILY" accent={accent} onClose={() => setModal(null)}><div className="ar-tabs" role="tablist" aria-label="Family">{tabs.map(([k, n]) => <button key={k} role="tab" data-fam-tab={k} aria-selected={tab === k} onClick={() => setTab(k)} style={{ color: tab === k ? T.text : T.soft, background: tab === k ? accent + "2e" : "transparent", border: "1px solid " + (tab === k ? accent : T.line), fontSize: FS(12.5, 13) }}>{n}</button>)}</div>
    {tab === "match" ? <Matches game={game} /> : tab === "ask" ? <People game={game} /> : kids.length ? <div className="fm-kids">{kids.map(([k, i]) => <Child key={k.name} game={game} k={k} i={i} />)}</div> : <p style={{ color: T.soft, fontFamily: SERIF }}>No children. What somebody is born with comes from both parents. What they do with it comes from whoever is there.</p>}</Modal>;
}
export function familyModal(game) { return game.modal === "family" && game.c ? <Family game={game} /> : null; }
