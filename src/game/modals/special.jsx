/* Hidden Arts: the rare powers. Habits, the signature technique and masteries are here too, for the tabs they belong on */
import { lvlOf } from "../world/calendar.js";
import { ON } from "../ui/art.jsx";
import React, { useState } from "react";
import { gateFor } from "../data/gates.js";
import { NAME_MAX } from "../core/text.js";
import { costWord, yearsWord } from "../core/years.js";
import { SERIF, T } from "../core/theme.js";
import { MOVES } from "../data/jutsu.js";
import { NAMED, rankLabel } from "../data/shinobi.js";
import { PAS, PASSIVES, TWISTS } from "../data/passives.js";
import { canSign, habitSlots, nextSlots } from "../core/slots.js";
import { powersOf } from "../core/growth.js";
import { POWERS } from "../data/gifts.js";
import { artParts } from "./training.jsx";
import { giftOf } from "../combat/clanGifts.js";
import { earned, habitsOf } from "../combat/passives.js";
import { sigOf, signable, yours } from "../combat/loadout.js";
import { FORBIDDEN, FORMS, KIN_COST, RITUALS, ULT_RULES } from "../battle/forms.js";
import { formAs } from "../combat/cloak.js";
import { MANGEKYO_POWERS, RINNEGAN_PATHS } from "../powers/eyes.js";
import { canSeek, vials } from "../systems/graft.js";
import { EyeShelf } from "./eyes.jsx";
import { KAGE_JUTSU, VILLAGE_JUTSU } from "../powers/arts.js";
import { joinList } from "../war/greatwars.js";
import { P, STAT_KEYS } from "../core/helpers.js";
import { hasTime } from "../core/time.js";
import { tellTime } from "../ui/timebar.jsx";
import { MASTERIES, WORK } from "../data/masteries.js";
import { mastActive, mastBlock, mastOf, mastUse, mastWork } from "../systems/masteries.js";
import { grade } from "../core/grades.js";
import { Modal, Row } from "../ui/pieces.jsx";
import { Sealing } from "./sealing.jsx";
import { Teacher, Trails } from "./paths.jsx";

const Head = ({ t, x, col }) => <div className="flex justify-between items-baseline mt-5 mb-2 sp-head" style={{ color: col || T.dim }}><b>{t}</b><span>{x}</span></div>;
const Note = ({ children }) => <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">{children}</p>;

/* the ones you use fill the places; pressing one takes it up or puts it down */
export function toggleHabit(game, id) {
  game.setC((c) => { const max = habitSlots(c), on = habitsOf(c); const next = on.includes(id) ? on.filter((x) => x !== id) : on.concat(id); if (next.length > max) return c; return { ...c, habits: next, habitsOff: next.length < max }; });
}
export function Habits({ game }) {
  const { c } = game; const max = habitSlots(c), on = habitsOf(c), have = earned(c).map((p) => p.id); const nx = nextSlots(c);
  const later = PASSIVES.filter((p) => !have.includes(p.id) && (!p.spec || p.spec === c.specialty));
  return <>
    {giftOf(c) && <div className="ld-row" data-gift={giftOf(c).id} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text, marginBottom: 12 }}><b>{giftOf(c).g.n}</b><span style={{ color: T.soft }}>{giftOf(c).g.d}</span><span style={{ color: T.dim }}>In your blood, always active. It takes no place</span></div>}
    <Head t="Battle Habits" x={max ? on.length + " of " + max + " in use" : ""} col={T.gold} />
    <Note>{max ? "Always on in a fight. Choose the ones you want." : "Always on in a fight. A Genin can keep one."}{nx && nx.habits > 0 ? " One more at " + rankLabel(c, nx.rank) + "." : ""}{max && on.length >= max && have.length > max ? " To use another, put one down first." : ""}</Note>
    <div className="ld-grid">{on.concat(have.filter((id) => !on.includes(id))).map((id) => { const p = PAS[id], y = on.includes(id), full = !y && on.length >= max; return <button key={id} className="ld-row" data-habit={id} aria-pressed={y} aria-disabled={full} onClick={() => !full && toggleHabit(game, id)} style={{ background: y ? T.gold + "22" : T.panel, border: "1px solid " + (y ? T.gold : T.line), color: T.text, opacity: full ? 0.6 : 1 }}><b>{p.n}</b><span style={{ color: T.soft }}>{p.d}</span></button>; })}</div>
    {later.length > 0 && <details className="sp-later"><summary style={{ color: T.soft }}>{later.length} more to earn</summary><div className="ld-grid" style={{ marginTop: 8 }}>{later.map((p) => <div key={p.id} className="ld-row" style={{ background: "transparent", border: "1px dashed " + T.line, color: T.soft }}><b>{p.n}</b><span>{p.d}</span><span style={{ color: T.gold }}>{p.need[0]}</span></div>)}</div></details>}
  </>;
}

export function Signature({ game }) {
  const { c, commit } = game; const s = sigOf(c); const can = (c.jutsu || []).filter(signable).sort((a, b) => (MOVES[b].pow || 0) - (MOVES[a].pow || 0)); const [j, setJ] = useState(s ? s.j : ""), [t, setT] = useState(s ? s.t : ""), [n, setN] = useState(s ? s.n || "" : ""); const [open, setOpen] = useState(false);
  if (!canSign(c)) return <><Head t="Signature Technique" col={T.gold} /><Note>A Jonin can take one technique they know and make it theirs: change what it does, and give it a name.</Note></>;
  const m = s && yours(c, s.j); const wait = s && c.year - (s.y || 0) < 3 ? 3 - (c.year - s.y) : 0;
  const keep = () => { const name = n.trim().slice(0, NAME_MAX); commit((x, L) => { x.sig = { j, t, n: name && name !== j && !MOVES[name] ? name : "", y: x.year }; P(L, name && name !== j ? "You have stopped calling it " + j + ". It is " + name + " now, and nobody else does it that way." : "You have made " + j + " your own.", "e"); }); setOpen(false); };
  return <>
    <Head t="Signature Technique" col={T.gold} />
    {s && !open ? <div className="ld-row" data-sig={s.t} style={{ background: T.gold + "18", border: "1px solid " + T.gold, color: T.text }}><b>{m.name}</b><span style={{ color: T.soft }}>{s.n ? "From " + s.j + ". " : ""}{TWISTS[s.t].n}: {TWISTS[s.t].d.charAt(0).toLowerCase() + TWISTS[s.t].d.slice(1)} {m.pow} power, {m.cost} chakra.</span></div> : null}
    {!s && !open && <Note>Take one technique you know and make it yours: change what it does, and give it a name if you like. You can change your mind every three years.</Note>}
    {!open && can.length > 0 && <div className="ar-acts" style={{ marginTop: 8 }}><button className="ar-b" data-do="sign" disabled={wait > 0} onClick={() => setOpen(true)} style={{ background: T.panel2, border: "1px solid " + T.line, color: wait ? T.dim : T.text }}>{s ? (wait ? "You can change it in " + (wait === 1 ? "a year" : wait + " years") : "Change it") : "Choose a technique"}</button></div>}
    {!can.length && <Note>You do not know one that would suit. It has to be an attack, and not a legendary one.</Note>}
    {open && <div className="sp-sign" style={{ border: "1px solid " + T.line, background: T.panel }}>
      <label>Technique<select value={j} onChange={(e) => setJ(e.target.value)} data-sig-j style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }}><option value="">Choose one</option>{can.map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
      <div className="ld-grid">{Object.entries(TWISTS).map(([k, w]) => <button key={k} className="ld-row" data-twist={k} aria-pressed={t === k} onClick={() => setT(k)} style={{ background: t === k ? T.gold + "22" : T.panel2, border: "1px solid " + (t === k ? T.gold : T.line), color: T.text }}><b>{w.n}</b><span style={{ color: T.soft }}>{w.d}</span></button>)}</div>
      <label>What you call it, if you want to<input value={n} maxLength={NAME_MAX} onChange={(e) => setN(e.target.value)} placeholder={j || "Its own name"} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }} /></label>
      <div className="ar-acts"><button className="ar-b" data-do="sign-go" disabled={!j || !t} onClick={keep} style={{ background: j && t ? T.gold : T.panel2, color: j && t ? ON() : T.dim, border: "1px solid " + (j && t ? T.gold : T.line) }}>Make it yours</button><button className="ar-b" onClick={() => setOpen(false)} style={{ background: "transparent", border: "1px solid " + T.line, color: T.soft }}>Not now</button></div>
    </div>}
  </>;
}

const GIVES = { any: "spare time", duty: "time for duty", people: "time for people", own: "training" };
const giveWords = (g) => Object.entries(g).map(([k, n]) => "+" + n + " " + GIVES[k]).join(", "); const NM = Object.fromEntries(STAT_KEYS);
export function Masteries({ game }) {
  const { c, commit } = game; const list = Object.keys(MASTERIES).filter((id) => MASTERIES[id].can(c) || mastOf(c, id).lv > 0); const others = Object.keys(MASTERIES).filter((id) => !list.includes(id)); const on = mastActive(c);
  return <><Head t="Masteries" x={on ? MASTERIES[on].n : ""} col={T.gold} /><Note>A technique taken so far that it gives you back part of every year. It takes years of training, and living that way wears on you. One at a time.</Note>
    {list.map((id) => { const M = MASTERIES[id], m = mastOf(c, id), b = mastBlock(c, id), done = m.lv >= 3; return <div key={id} className="ms" data-mastery={id} style={{ background: T.panel, border: "1px solid " + (on === id ? T.gold : T.line), color: T.text }}>
      <div className="ms-h"><b>{M.n}<i style={{ color: T.dim }}>{M.tech}</i></b><span className="tr-pips" aria-label={"Stage " + m.lv + " of 3"}>{[1, 2, 3].map((i) => <i key={i} style={{ background: i <= m.lv ? T.gold : "transparent", borderColor: T.gold }} />)}</span></div><p style={{ color: T.soft }}>{M.d}</p>
      <p style={{ color: T.dim }}>{[1, 2].map((i) => <span key={i} style={{ display: "block", color: m.lv === i + 1 && on === id ? T.gold : undefined }}>{i === 1 ? "Second" : "Third"} stage: {giveWords(M.gives[i])} a year, for {M.toll[i]} health.</span>)}</p>
      {!done && b && <p style={{ color: T.gold }}>{typeof b === "string" ? b : "Needs " + joinList(b.low.map((k) => NM[k])) + " at " + grade(b.at) + "."}</p>}
      {!done && !b && <p style={{ color: T.dim }}>{m.put} of {WORK[m.lv]} sessions.</p>}
      <div className="ar-acts">{!done && <button className="ar-b" data-do={"work-" + id} disabled={!!b || !hasTime(c, "own")} onClick={() => commit((x, L) => { const had = hasTime(x, "own"); if (mastWork(x, L, id)) tellTime(x, had); })} style={{ background: b || !hasTime(c, "own") ? T.panel2 : T.gold, color: b || !hasTime(c, "own") ? T.dim : ON(), border: "1px solid " + T.line }}>{!b && !hasTime(c, "own") ? "No Training actions left" : "Work on it"}</button>}{m.lv >= 2 && <button className="ar-b" data-do={"use-" + id} aria-pressed={on === id} onClick={() => commit((x, L) => mastUse(x, L, id))} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text }}>{on === id ? "Stop living this way" : "Live this way"}</button>}</div>
    </div>; })}
    {others.length > 0 && <p className="in-p" style={{ color: T.dim }}>{list.length ? "Others need something first: " : "Each needs something first: "}{others.map((id) => MASTERIES[id].n + " (" + MASTERIES[id].needs.charAt(0).toLowerCase() + MASTERIES[id].needs.slice(1) + ")").join(", ")}.</p>}</>;
}

/* the rare powers somebody holds, sorted: Bloodline, Sealed Within, Transformations, Forbidden, Legendary. What can be done
   about each of them comes from modals/training.jsx, and is shown in the same section */
export function HiddenArts({ game }) {
  const { c, ritual, reanimUpkeep } = game;
  const forms = Object.keys(FORMS).filter((k) => { try { return !FORMS[k].ladder && FORMS[k].needs(c); } catch (e) { return false; } });
  const forb = c.jutsu.filter((j) => FORBIDDEN.some((f) => f.n === j)), eyes = c.jutsu.filter((j) => MANGEKYO_POWERS.some((m) => m.j === j) || RINNEGAN_PATHS.some((r) => r.j === j));
  const legend = c.jutsu.filter((j) => MOVES[j] && (MOVES[j].tier >= 6 || ULT_RULES[j]) && !gateFor(j) && !forb.includes(j) && !eyes.includes(j));
  const seat = c.jutsu.filter((j) => (KAGE_JUTSU.some((k) => k.name === j) || Object.values(VILLAGE_JUTSU).some((k) => k.name === j)) && !legend.includes(j));
  const blood = c.jutsu.filter((j) => MOVES[j] && MOVES[j].nature && (MOVES[j].nature === c.kg || (c.myClan && c.myClan.kg && MOVES[j].nature === c.myClan.kg.name)) && !legend.includes(j)); const rit = RITUALS.filter((r) => r.needs(c));
  const limits = (j) => { const r = ULT_RULES[j]; if (!r) return ""; const k = r.cost2 || {}; const o = [r.once && (r.once === 1 ? "once a fight" : r.once + " times a fight"), r.cd && r.cd < 90 && r.cd + " turns between uses", r.charge && "takes " + (r.charge === 1 ? "a turn" : r.charge + " turns") + " to form", r.needsForm && "needs " + joinList(r.needsForm.map((x) => (FORMS[x] || {}).n || x)), k.hp && "costs " + k.hp + " health", k.blind && "costs sight", k.eye && "costs the eye for good", k.lifespan && "takes " + costWord(k.lifespan), k.fatal && "kills you"].filter(Boolean); return o.length ? o.join(", ").replace(/^./, (x) => x.toUpperCase()) + "." : ""; };
  const tech = (j, sub, col) => <Row key={j} label={j} sub={sub} right={MOVES[j] && MOVES[j].pow ? (MOVES[j].pow >= 900 ? "Full" : MOVES[j].pow + " power") : "Support"} disabled plain tone={col} />;
  const P = artParts(game), held = powersOf(c); const sect = (t, say, col, kids) => (kids.some(Boolean) ? <section className="ha" data-art={t} key={t}><Head t={t} col={col} />{say && <Note>{say}</Note>}{kids}</section> : null);
  const list = [
    sect("Bloodline", null, T.ck, [P.eyes, vials(c).length || canSeek(c) ? <EyeShelf key="shelf" game={game} /> : null, ...blood.map((j) => tech(j, MOVES[j].nature + ". It cannot be taught to anybody outside your line.", T.ck)), ...eyes.map((j) => tech(j, ((MANGEKYO_POWERS.find((m) => m.j === j) || RINNEGAN_PATHS.find((r) => r.j === j) || {}).d || "") + " " + limits(j), T.blood)), P.celestial]),
    sect("Sealed Within", null, T.epic, [P.beast, P.curse]),
    sect("Transformations", "Entered in a fight. They cost chakra to open and more every turn, and leave you weak when they end.", T.epic, [...forms.map((k) => { const f = formAs(k, c.beast ? c.beast.stage || 0 : undefined); return <Row key={k} label={f.n} sub={f.d + " " + (f.enter ? f.enter + " chakra to open" + (f.upkeep ? ", " + f.upkeep + " a turn" : "") + (f.hpTick ? ", " + f.hpTick + " health a turn" : "") + ". " : f.hpTick ? f.hpTick + " health a turn. " : "") + "Lasts " + f.turns + " turns." + (f.exhaust && f.exhaust.hp ? " " + f.exhaust.hp + " damage when it ends." : "") + (f.exhaust && f.exhaust.lifespan ? " Takes " + yearsWord(f.exhaust.lifespan) + " off your life." : "")} right={"×" + f.atk + " damage"} disabled plain tone={T.epic} />; })]),
    sect("The Eight Gates", null, T.epic, [P.gates]),
    sect("Forbidden Techniques", "You pay the price every time you use one.", T.blood, [...forb.map((j) => { const f = FORBIDDEN.find((x) => x.n === j) || {}; return tech(j, (f.d || "") + " " + ((KIN_COST[f.cost] || {}).n || "") + ".", T.blood); }), ...rit.map((r) => <Row key={r.id} time="own" label={r.n} sub={"Ritual, done outside a fight. " + r.d + " " + r.warn} right="Perform" onClick={() => ritual(r.id)} tone={T.blood} />), P.edo, (c.reanimated || []).length > 0 ? <div key="re"><b className="ha-s" style={{ color: T.dim }}>Reanimated</b>{c.reanimated.map((id) => NAMED[id] ? <div key={id} className="self-kv"><span>{NAMED[id].name}</span><span style={{ color: T.dim }}>{NAMED[id].title}, {grade(lvlOf(c, id))}</span></div> : null)}<Note>They have to fight for you, although they do not want to. They cost you {reanimUpkeep(c)} chakra a turn.</Note></div> : null, P.scroll]),
    sect("Legendary Techniques", null, T.gold, [...legend.map((j) => tech(j, limits(j), T.gold)), ...seat.map((j) => tech(j, "One of the Kage's secret techniques, kept for whoever holds the seat.", T.gold)), P.hunt, P.legends]),
  ].filter(Boolean); const none = !held.length && !blood.length && !forb.length && !legend.length && !eyes.length && !forms.length && !seat.length;
  return <>
    <div className="ha-cap" style={{ border: "1px solid " + T.line, background: T.panel }} data-term="capacity"><b style={{ color: T.text }}>Power Capacity</b>{held.length > 0 && <span className="tr-pips" aria-label={held.length + " held"}>{held.map(([id]) => <i key={id} style={{ background: T.epic, borderColor: T.epic }} />)}</span>}<span style={{ color: T.soft }}>{held.length ? held.map(([id, v]) => POWERS[id].n + ": " + v).join(". ") + "." : "You hold no rare power."} {Object.values(c.refused || {}).includes("full") ? "Your body has refused another." : "Nobody can tell you how much one body will carry. You find out by trying."}</span></div>
    <Sealing game={game} /><Trails game={game} /><Teacher game={game} />
    {none && <p className="ha-none" style={{ color: T.soft, fontFamily: SERIF }}>You have no hidden arts yet. Some people are born with one, and others get one from a tailed beast, an animal or a forbidden scroll.</p>}
    {list}
  </>;
}
export function specialModal(game) { const { modal, c, setModal, accent } = game; return modal === "special" && c ? <Modal wide title="HIDDEN ARTS" accent={accent} onClose={() => setModal(null)}><HiddenArts game={game} /></Modal> : null; }
