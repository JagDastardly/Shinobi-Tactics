/* The Character page. Who you are stays at the top; everything else about you is behind one of six names.
   The tabs are built from the same pieces the windows use (ui/pieces.jsx, InTab), so nothing exists twice.
   To add something: put it in the tab where somebody who knew its name would look for it first. */
import { early } from "../core/oldwords.js";
import { LostYears } from "../ui/lostYears.jsx";
import { lifeOf } from "../systems/siblings.js";
import { sibAge, sibsOf } from "../core/kin.js";
import { BeastCard } from "../modals/beastCard.jsx";
import { wordIn } from "../core/lean.js";
import { leaning } from "../core/mind.js";
import { nameOf as workName } from "../systems/mind.js";
import { eveningBlock, guests } from "../systems/evenings.js";
import { waiting } from "../core/practice.js";
import React, { useState } from "react";
import { SERIF, T, inkOf } from "../core/theme.js";
import { STAT_KEYS, maxCK, maxHP, money, power } from "../core/helpers.js";
import { GRADE_COL, grade, gradeIdx } from "../core/grades.js";
import { hasTime } from "../core/time.js";
import { bonds, potential } from "../core/growth.js";
import { AGE_STAGES, INJURIES, ageStage } from "../life/wholelife.js";
import { SLOTS } from "../data/gear.js";
import { NINDO } from "../data/nindo.js";
import { TRAITS } from "../data/gifts.js";
import { SPECIALTIES } from "../data/jutsu.js";
import { TT } from "../data/shinobi.js";
import { Outlook } from "../ui/outlook.jsx";
import { cap } from "../world/kagelines.js";
import { relState } from "../life/starts.js";
import { CHILD_KINDS, kidPeople } from "../systems/childhood.js";
import { KEEPSAKES } from "../systems/heirlooms.js";
import { arcWant } from "../systems/arcs.js";
import { HOME_ACTS, kidBlock, marriageWord } from "../systems/family.js";
import { canChoose, vowsOf } from "../systems/nindo.js";
import { GROWN, feelNow, loveOf, meetBlock } from "../systems/courting.js";
import { temperOf } from "../systems/nature.js";
import { lookOfLife } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { Releases } from "../ui/natures.jsx";
import { ON, glass } from "../ui/art.jsx";
import { InTab, Modal } from "../ui/pieces.jsx";
import { StatWeb } from "../ui/web.jsx";
import { Senses } from "../modals/inspect.jsx";
import { sensesOf } from "../combat/senses.js";
import { Skills, TraitCard, TraitChip, traitNote } from "../modals/self.jsx";
import { Habits, HiddenArts, Masteries, Signature } from "../modals/special.jsx";
import { loadoutModal } from "../modals/loadout.jsx";
import { SquadCard } from "../modals/squad.jsx";
import { careerModal } from "../modals/rule.jsx";
import { lifeModal, profileModal } from "../modals/people.jsx";
import { Ambition } from "../modals/rule.jsx";
import { ClanTab } from "../modals/clanpage.jsx";
import { Elders, HandRow } from "../modals/handover.jsx";
import { Unfinished } from "../modals/person.jsx";
import { openAsks } from "../systems/roots.js";
import { callOf, goals } from "../systems/threads.js";
import { firstName } from "../core/text.js";

export const CHAR_TABS = [["overview", "Overview"], ["skills", "Skills"], ["combat", "Combat"], ["arts", "Hidden Arts"], ["bonds", "Relationships"], ["clan", "Clan"], ["career", "Career"]];
const Card = ({ t, term, children, tone, right, wide }) => <section className={"v13-card ch-card" + (wide ? " is-wide" : "")} style={{ ...glass(tone) }}>{t && <div className="ch-h"><h2 style={{ color: tone || T.text }} data-term={term} tabIndex={term ? 0 : undefined}>{t}</h2>{right}</div>}{children}</section>;
const B = ({ l, on, dis, main, k, why }) => <button data-do={k} className={"ch-b" + (main ? " is-main" : "")} disabled={!!dis} data-hint={dis && why ? l + "|" + why : undefined} onClick={on} style={main && !dis ? { background: T.gold, color: ON(), border: "1px solid " + T.gold } : { background: "transparent", color: dis ? T.dim : T.text, border: "1px solid " + T.line }}>{l}</button>;
const KV = ({ k, v, col, hint, term }) => <div className="v13-kv" data-hint={hint} data-term={term} tabIndex={hint || term ? 0 : undefined}><span style={{ color: T.dim }}>{k}</span><span style={{ color: col || T.text, textAlign: "right" }}>{v}</span></div>;
const Inline = ({ children }) => <InTab.Provider value>{children}</InTab.Provider>;
/* a few parts of one tab, one at a time */
function Parts({ list, name, at }) {
  const l = list.filter(Boolean); const [cur, setCur] = useState(at || l[0][0]); const on = l.find((x) => x[0] === cur) || l[0];
  return <>{l.length > 1 && <div className="ar-tabs ch-parts" role="tablist" aria-label={name}>{l.map(([k, n]) => <button key={k} role="tab" data-part-tab={k} aria-selected={on[0] === k} onClick={() => setCur(k)} style={{ color: on[0] === k ? T.text : T.soft, background: on[0] === k ? T.gold + "26" : "transparent", border: "1px solid " + (on[0] === k ? T.gold : T.line) }}>{n}</button>)}</div>}{on[2]()}</>;
}

/* ---------- who you are, whichever tab is open ---------- */
function Top({ game, placeName }) {
  const { c, accent, setModal } = game; const pw = power(c); const W = c.nindo && NINDO[c.nindo.id];
  const nums = [["Power", grade(pw), inkOf(GRADE_COL[gradeIdx(pw)]), "power"], ["Health", c.health, c.health > 60 ? T.good : c.health > 30 ? T.gold : T.bad, "health"], [c.rogue ? "Infamy" : "Standing", Math.round((c.rogue ? c.infamy : c.standing) || 0), c.rogue ? T.blood : T.gold, c.rogue ? "infamy" : "standing"], ["Battle HP", maxHP(c), T.text, "hp"], ["Chakra", maxCK(c), T.ck, "chakra"], ["Ryo", money(c.ryo), T.gold, "ryo"]];
  return (
    <section className="v13-card ch-top" style={{ ...glass(accent) }}>
      <button className="lk-you-fig" onClick={() => setModal("mirror")} aria-label="Appearance"><Figure look={lookOfLife(c)} w={112} h={168} scene="dusk" /><span className="ch-mir" style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }}>Appearance</span></button>
      <div className="ch-who">
        <h1 className="v13-ch-t" style={{ color: T.text }}>{c.name}</h1>
        <p className="v13-p" style={{ color: T.soft }}>{c.rankName} {"\u00b7"} {placeName}{c.clan !== "Civilian-born" ? " \u00b7 " + c.clan : ""} {"\u00b7"} age {c.age}</p>
        <div className="ch-traits"><b style={{ color: T.dim }} data-term="trait" tabIndex={0}>TRAITS</b>{(c.traits || []).map((t) => TRAITS[t.id] && <TraitChip key={t.id} t={t} />)}{!(c.traits || []).length && <span style={{ color: T.dim }}>None recorded</span>}</div>
        <button className="ch-nindo" data-do="nindo" onClick={() => setModal("nindo")} style={{ border: "1px solid " + (canChoose(c) ? T.gold : T.line), background: canChoose(c) ? T.gold + "22" : T.panel, color: T.text }}>
          <b style={{ color: T.gold }}>YOUR NINDO</b><span>{W ? <>{W.n}{c.nindo.broken ? <i style={{ color: T.bad }}> (broken in {c.nindo.broken.y})</i> : null}{c.nindo.m ? <i style={{ color: T.soft }}> {"\u201c"}{c.nindo.m}{"\u201d"}</i> : null}</> : canChoose(c) ? "Choose your Ninja Way" : "You find your Ninja Way when you become a Genin."}</span></button>
        {c.age >= 5 && <button className="ch-nindo" data-do="mind" onClick={() => setModal("mind")} style={{ border: "1px solid " + T.line, background: T.panel, color: T.text }}><b style={{ color: T.gold }}>INNER MIND</b><span>{selfIn(c)}</span></button>}
      </div>
      <div className="v13-nums ch-nums">{nums.map(([l, v, col, term]) => <div key={l} className="v13-num" data-term={term} tabIndex={0}><b style={{ color: col }}>{v}</b><span style={{ color: T.dim }}>{l}</span></div>)}</div>
    </section>);
}

/* ---------- Overview ---------- */
function Overview({ game }) {
  const { c, accent, setModal, setLifeTab } = game; const inj = (c.injuries || []).map((x) => ({ ...INJURIES.find((y) => y.id === x.id), ...x })).filter((x) => x.n); const st = ageStage(c); const open = () => { setLifeTab("body"); setModal("body"); };
  return <div className="v13-grid2">
    <Card t="Shinobi Overview" tone={accent}><StatWeb stats={c.stats} could={Object.fromEntries(STAT_KEYS.map(([k]) => [k, potential(c, k)]))} col={accent} /><p className="ch-note" style={{ color: T.dim }}>The dashed line is how far each skill comes naturally.</p></Card>
    <Card t="Traits" term="trait"><div className="self-traits is-one">{(c.traits || []).map((t) => TRAITS[t.id] && <TraitCard key={t.id} id={t.id} lv={t.lv} more from={t.from} note={traitNote(t)} />)}<BeastCard c={c} /></div>{c.age < 4 && <p className="ch-note" style={{ color: T.dim }}>At four you choose a temperament.</p>}{c.age >= 4 && !temperOf(c) && <p className="ch-note" style={{ color: T.dim }}>No temperament yet.</p>}</Card>
    <Card t="Lasting Injuries" term="injury" right={inj.length ? <B l="Treat them" on={open} k="injuries" /> : null}>{inj.length ? inj.map((x) => <KV key={x.id} k={x.n} v={x.treated ? "Treated" : Object.entries(x.fx || {}).map(([k, v]) => (v > 0 ? "+" : "") + v + " " + k).join(", ")} col={x.treated ? T.soft : T.bad} />) : <p className="ch-note" style={{ color: T.soft }}>None.</p>}
      <div className="ch-sub" style={{ color: T.dim }}>Age</div><p className="ch-note" style={{ color: T.soft }}>{cap(st)}. {AGE_STAGES[st]} {c.age >= 45 ? "Speed, strength and taijutsu slip a little every year." : ""}</p>
      <LostYears c={c} /></Card>
    <Card t="Titles and Record" right={<B l="See all" on={() => setModal("record")} k="record" />}><KV k="Missions" v={c.missions + (c.sMissions ? " (" + c.sMissions + " S-rank)" : "")} /><KV k="Battles won" v={c.wins} /><KV k="Titles" v={c.titles.length ? c.titles.slice(-2).join(", ") : "None yet"} />{c.child && c.child.kind && <KV k="As a child" v={cap(CHILD_KINDS[c.child.kind].n.replace(/^an? | child$/g, ""))} hint={"As a child|You were " + CHILD_KINDS[c.child.kind].n + ". " + CHILD_KINDS[c.child.kind].d} />}{(c.heirlooms || []).map((h, i) => <KV key={i} k="Left to you" v={h.n} col={T.gold} hint={h.n + "|" + ((KEEPSAKES[h.k] || {}).d || "") + " From " + h.from + "."} />)}{c.oath && <KV k={c.oath.kept ? "Promise kept" : "Promise to " + firstName(c.oath.from)} v={c.oath.t} col={c.oath.kept ? T.good : T.text} />}{vowsOf(c).map((v, i) => <KV key={"v" + i} k={"Your word to " + firstName(v.to)} v={"Due in " + v.due} />)}</Card>
  </div>;
}

/* the two leanings that say the most about somebody, and what they are working on */
const selfIn = (c) => { const v = leaning(c), l = Object.keys(v).map((k) => [k, Math.abs(v[k] || 0)]).filter((x) => x[1] >= 1.5).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => wordIn(v, k).w), w = (c.mind || {}).work; return (l.length ? l.join(" and ").replace(/^./, (q) => q.toUpperCase()) : "Balanced") + (w ? ". " + workName(w) + ": in progress" : ""); };
/* ---------- Skills ---------- */
const toChoose = (c) => (c.jutsu || []).filter((n) => waiting(c, n)).length;
function SkillsTab({ game }) {
  const { c, setModal, studyJutsu } = game; const own = hasTime(c, "own");
  return <Card wide><div className="ch-acts"><B main l={own ? "Train" : "No Training actions left"} on={() => setModal("train")} dis={c.age < 4} why="From four years old." k="train" /><B l={toChoose(c) ? "Techniques (" + toChoose(c) + " to choose)" : "Techniques"} on={studyJutsu} dis={c.rank < 1} why="The Academy starts at six." k="study" /><B main={(c.sp || {}).n > 0} l={"Your Trees" + ((c.sp || {}).n > 0 ? " (" + c.sp.n + (c.sp.n === 1 ? " point)" : " points)") : "")} on={() => setModal("trees")} dis={c.age < 6} why="From six years old." k="trees" /></div>
    <Parts name="Skills" list={[["skills", "Skills and Limits", () => <Skills game={game} />], ["senses", "Senses", () => <><p className="ch-note" style={{ color: T.soft }}>How well you read people. The better these are, the more you can tell about an opponent.</p><Senses s={sensesOf(c)} /></>], ["natures", "Chakra Releases", () => <Releases c={c} onAim={(n) => game.commit((x) => { x.relAim = n; })} act={(f) => game.commit((x, L) => { f(x, L); })} />], c.age >= 12 && ["mast", "Masteries", () => <Masteries game={game} />]]} />
  </Card>;
}

/* ---------- Combat ---------- */
function CombatTab({ game }) {
  const { c, setModal, itemCount } = game;
  return <Card wide><Parts name="Combat" list={[
    ["tech", "Battle Techniques", () => <Inline>{loadoutModal({ ...game, modal: "loadout" })}</Inline>],
    ["habits", "Habits and Signature", () => <><Habits game={game} /><Signature game={game} /></>],
    ["gear", "Equipment", () => <>{SLOTS.map(([s, n]) => <KV key={s} k={n} v={c.gear[s] ? c.gear[s].n : "None"} col={c.gear[s] ? T.text : T.dim} />)}<KV k="Items" v={itemCount} /><div className="ch-acts"><B main l="Your Things" on={() => setModal("things")} k="things" /><B l="Armory" on={() => setModal("armory")} k="armory" /><B l="Shop" on={() => setModal("shop")} k="shop" /></div></>],
  ]} /></Card>;
}

/* ---------- Relationships ---------- */
export function peopleRows(game) {
  const { c, socialize, setModal, accent } = game;
    const no = c.actions < 1;
    const rows = [];
    kidPeople(c).forEach(([k, l, sub]) => rows.push({ k: "kd" + k, l, s: sub, r: "1 People action", on: () => socialize("kid:time", k), dis: no }));
    (c.team || []).forEach((t, i) => { if (t.alive) rows.push({ k: "t" + i, mate: true, l: (t.rel >= 60 ? "Confide in " : "Spar with ") + firstName(t.name), s: (arcWant(t) ? "Wants " + arcWant(t) : t.per || "your teammate") + " · " + relState(t.rel).n, r: "Bond " + t.rel, on: () => socialize(t.rel >= 60 ? "confide" : "spar", i), dis: no }); });
    if (c.sensei && c.sensei.alive) rows.push({ k: "sen", l: "Train with " + c.sensei.name, s: "Your " + TT(c, "sensei"), r: "Bond " + c.sensei.rel, on: () => socialize("sensei"), dis: no });
    if (c.rival) rows.push({ k: "riv", l: "Challenge " + c.rival.name, s: "Your rival", r: "Bond " + c.rival.rel, on: () => socialize("rival"), dis: no });
    sibsOf(c).slice(0, 6).forEach((s) => { const small = sibAge(c, s) < 6, w = lifeOf(c, s); rows.push({ k: "sib", l: (small ? "Spend the day with " : "Train with ") + firstName(s.name), s: "Your " + (s.g === "f" ? "sister" : "brother") + (w ? ", " + w : ""), r: typeof s.rel === "number" ? "Bond " + s.rel : "Together", on: () => socialize("sibling", s.name), dis: no }); });
    /* love: whoever is grown up chooses for themselves, and gets to know them first (systems/courting.js) */
    const love = loveOf(c), busy1 = love && meetBlock(c, love), her = love && love.g === "f" ? "her" : "him";
    if (!c.crush && !c.spouse && !love && c.age >= 15) rows.push({ k: "seek", l: c.age >= GROWN ? "Find Somebody" : "Look for Love", s: c.age >= GROWN ? "Choose who you want to get to know, or meet somebody new." : "You meet somebody you could fall in love with.", r: "Open", on: () => game.toLove(), dis: c.age >= GROWN ? false : no, tone: accent });
    if (love) { rows.push({ k: "date", l: "Spend a day with " + firstName(love.n), s: feelNow(c, love), r: busy1 || "1 People action", on: () => game.familyDo("day"), dis: !!busy1 }); rows.push({ k: "love", l: "You and " + firstName(love.n), s: love.step === 1 ? "What stands between you, and when you can marry." : love.step ? "You are married in secret." : "What stands between you, and how to tell " + her + ".", r: "Open", on: () => game.toLove(), tone: T.gold }); }
    if (c.crush && !love) rows.push({ k: "date", l: "Spend the day with " + firstName(c.crush.name), s: c.crush.rel > 70 ? "You get on very well." : "You are not very close yet. Spend more time together first.", r: "Bond " + c.crush.rel, on: () => socialize("date"), dis: no });
    if (c.spouse && c.spouse.want) Object.keys(HOME_ACTS).forEach((k) => { const h = HOME_ACTS[k]; if (k !== "evening" && !h.can(c) && !(k === "want" && (c.spouse.done || 0) < 2)) return; rows.push({ k: "home" + k, l: h.l(c), s: h.s(c), r: k === "evening" ? "Bond " + c.spouse.rel : "Together", on: () => socialize("home", k), dis: no || !h.can(c), tone: k === "talk" ? T.bad : null }); });
        (c.kids || []).forEach((k, i) => { if (!k.dead && k.estranged) rows.push({ k: "mend" + i, l: "Go and see " + firstName(k.name), s: "They have stopped coming by.", r: "Knock", on: () => socialize("mend", i), dis: no, tone: T.bad }); });
        if (c.spouse) rows.push({ k: "kid", l: "Have a child with " + firstName(c.spouse.name), s: kidBlock(c) || (c.kids.length ? c.kids.length + " already" : "Your first"), r: "Family", on: () => socialize("kid"), dis: no || !!kidBlock(c) });
    (c.kids || []).forEach((k, i) => { if (!k.dead && k.age >= 5) rows.push({ k: "kid" + i, l: "Train " + firstName(k.name), s: "Your child · age " + k.age + " · power " + grade(k.pw || 0), r: (k.up || {}).last === c.year ? "Taught this year" : "Raise", on: () => socialize("raise", i), dis: no || (k.up || {}).last === c.year }); });
  return rows;
}
function Bonds({ game }) {
  const { c, accent, setModal, setChronTab, setHub } = game; const rows = peopleRows(game); const fam = ["home", "kd", "sib", "seek", "date", "love", "mend", "kid"];
  const known = [
    c.spouse ? ["Married to", c.spouse.name + (c.spouse.want ? " · " + marriageWord(c.spouse).toLowerCase() : "")] : c.crush ? ["Seeing", c.crush.name] : null,
    c.team && c.team.some((t) => t.alive) ? [TT(c, "squad") || "Squad", c.team.filter((t) => t.alive).map((t) => firstName(t.name)).join(", ")] : null,
    c.sensei && c.sensei.alive ? [cap(TT(c, "sensei") || "sensei"), c.sensei.name] : null,
    c.rival ? ["Rival", c.rival.name] : null,
    c.akatsuki ? ["Partner", c.akatsuki.partner] : null,
    (c.kids || []).filter((k) => !k.dead).length ? ["Children", (c.kids || []).filter((k) => !k.dead).map((k) => firstName(k.name)).join(", ")] : null,
    (c.students || []).some((s) => s.alive) ? ["Students", c.students.filter((s) => s.alive).map((s) => firstName(s.name)).join(", ")] : null,
  ].filter(Boolean);
  const list = (l) => l.map((r) => <button key={r.k} className="ch-row" data-row={r.k} disabled={!!r.dis} onClick={r.on} style={{ background: T.panel, border: "1px solid " + (r.tone || T.line), color: T.text }}><span><b>{r.l}</b><i style={{ color: T.soft }}>{r.s}</i></span><em style={{ color: r.dis ? T.dim : T.gold }}>{r.dis && c.actions < 1 ? "No time left" : r.r}</em></button>); const isFam = (r) => fam.some((f) => r.k.startsWith(f)); const f = rows.filter(isFam), o = rows.filter((r) => !isFam(r) && !r.mate); const n = bonds(c);
  return <div className="v13-grid2">
    <Card t="Family" right={c.age >= 15 ? <B l="Open" on={() => setModal("family")} k="family" /> : null}><HandRow game={game} /><Elders game={game} />{f.length ? list(f) : <p className="ch-note" style={{ color: T.soft }}>Your parents are {c.parents.f.name} and {c.parents.m.name}.</p>}</Card>
    <Card t="Squad and Friends"><SquadCard game={game} />{o.length ? list(o) : c.rank < 2 && !c.rogue ? <p className="ch-note" style={{ color: T.soft }}>You are given a squad when you become a Genin.</p> : null}</Card>
    {(c.reports || []).length > 0 && c.sensei && <Card t="Your Sensei's Reports"><p className="ch-note" style={{ color: T.soft }}>{c.rank === 2 ? c.sensei.name + " writes one line every year. The judges of the Chunin Exams read them." : "What " + c.sensei.name + " wrote about you when you were a Genin."}</p>{c.reports.map((r) => <KV key={r.y} k={r.y + " AH"} v={<>{r.t} <span style={{ color: T.soft }}>({r.n})</span></>} />)}</Card>}
    {((c.cmd || {}).done || []).length > 0 && <Card t="Your Commands"><p className="ch-note" style={{ color: T.soft }}>You led {c.cmd.team[0].name} and {c.cmd.team[1].name}. {c.rank === 3 ? "Whoever decides about new Jonin reads your reports." : "These are the reports that you wrote."}</p>{c.cmd.done.map((r) => <KV key={r.y} k={r.y + " AH"} v={<>{r.id} <span style={{ color: r.ok ? T.good : T.soft }}>({r.ok ? "went well" : "went wrong"}{{ true: ", and you wrote what happened", shared: r.ok ? ", and you gave them the credit" : ", and you wrote about all three of you", mine: ", and you wrote about yourself", hidden: ", and you left the mistake out", found: ", and they found out that you had left it out" }[r.how] || ""})</span></>} />)}</Card>}
    {c.age >= 6 && guests(c).length > 1 && <Card t="Host a Dinner" right={<B l={c.evening === c.year ? "Done This Year" : "Invite Them"} dis={!!eveningBlock(c) || !hasTime(c, "people")} on={() => game.socialize("evening")} k="evening" />}><p className="ch-note" style={{ color: T.soft }}>Once a year, one People action is enough for {guests(c).length > 2 ? "all " + guests(c).length + " people" : "both people"} who are close to you.</p></Card>}
    {goals(c).length > 0 && <Card t="Unfinished Business"><Unfinished game={game} bare /></Card>}
    {(() => { const l = openAsks(c, 1); return l.length > 0 && <Card t="Open Questions"><p className="ch-note" style={{ color: T.soft }}>You have noticed something, and somebody could tell you more. Asking costs no time.</p>{l.slice(0, 4).map((q) => <button key={q.s.id} type="button" className="ch-row" data-q={q.s.k} onClick={() => game.look({ n: q.n })} style={{ background: T.panel, border: "1px solid " + T.line, color: T.text }}><span><b>{cap(q.label)}</b><i style={{ color: T.soft }}>{q.was ? "You have asked " + callOf(c, q.n) + " about something this year." : q.i > 0 ? "You know the beginning of it." : "Nobody has told you about it yet."}</i></span><em style={{ color: q.was ? T.dim : T.gold }}>{q.was ? "Again in " + (c.year + 1) : "Ask " + callOf(c, q.n)}</em></button>)}</Card>; })()}
    <Card t="Close Bonds" term="bond">{known.map(([l, v]) => <KV key={l} k={l} v={v} />)}<p className="ch-note" style={{ color: T.soft }}>{n === 0 ? "Nobody is close enough yet to make a difference." : (n === 1 ? "One person is" : n + " people are") + " close enough that training comes easier, and you are steadier in a fight."}</p></Card>
    <Card t="More"><div className="ch-acts"><B l="Where You Stand" on={() => { setHub("people"); setModal("hub"); }} k="trust" />{c.age >= 6 && <B l={early(c, "Classmates")} on={() => setModal("peers")} k="peers" />}<B l="People You Know" on={() => setModal("people")} k="people" /><B l="Find a Person" on={() => game.look({ all: 1 })} k="everybody" /><B l="Lineage" on={() => { setChronTab("line"); setModal("chronicle"); }} k="line" /><B l="Family Feuds" on={() => { setModal("feuds"); }} k="feuds" /></div></Card>
  </div>;
}

/* ---------- Career ---------- */
function CareerTab({ game }) {
  const { c, setModal } = game; const part = (k) => () => <Inline>{lifeModal({ ...game, modal: "life", lifeTab: k }, true)}</Inline>; const sp = SPECIALTIES.find((s) => s.id === c.specialty);
  return <Card wide><div className="ch-acts">{sp && <span className="ch-pill" style={{ border: "1px solid " + T.line, color: T.soft }} data-hint={sp.n + "|" + sp.d} tabIndex={0}>Specialty: <b style={{ color: T.text }}>{sp.n}</b></span>}{c.bingo && <span className="ch-pill" style={{ border: "1px solid " + T.blood, color: T.soft }} data-term="bounty" tabIndex={0}>Bingo Book: <b style={{ color: T.blood }}>{c.bingo}-rank{c.bounty ? ", " + money(c.bounty) : ""}</b></span>}{c.rank >= 2 || c.rogue ? <B l="Allegiance" on={() => setModal("allegiance")} k="allegiance" /> : null}{(c.rank >= 4 || c.students) && !c.rogue ? <B l={c.students ? c.studentSquad || "Your students" : "Take students"} on={() => setModal("students")} k="students" /> : null}</div>
    <Parts name="Career" list={[["rank", "Rank and Duties", () => <Inline>{careerModal({ ...game, modal: "path" })}</Inline>], c.age >= 12 && ["work", "Profession", part("work")], c.age >= 35 && ["retire", "Retirement", part("retire")]]} /></Card>;
}

/* which of its parts a life has yet */
export const tabsOf = (c) => { const small = c.age < 6 && c.rank < 1; return CHAR_TABS.filter(([k]) => !(small && ["career", "combat"].includes(k)) && !(k === "clan" && c.clan === "Civilian-born" && !c.house && (c.age < 14 || c.rogue)) && !(small && k === "arts" && !c.beast && !c.eye && c.clan === "Civilian-born")); };
/* one part alone, for the new front */
export const CharTab = ({ game, k }) => (k === "overview" ? <Overview game={game} /> : k === "skills" ? <SkillsTab game={game} /> : k === "combat" ? <CombatTab game={game} /> : k === "arts" ? <Card wide><HiddenArts game={game} /></Card> : k === "bonds" ? <Bonds game={game} /> : k === "career" ? <CareerTab game={game} /> : k === "clan" ? <ClanTab game={game} /> : null);
export function CharacterPage({ game, placeName }) {
  const { c, charTab, setCharTab } = game; const tabs = tabsOf(c); const cur = tabs.some(([k]) => k === charTab) ? charTab : "overview";
  /* whatever a press on this page led to, said where it was pressed */
  const [mark, setMark] = useState(null); const log = game.log || [], fresh = mark === null ? [] : log.slice(mark).filter((e) => e && e.txt).slice(-3);
  const go = (i) => { const k = tabs[(i + tabs.length) % tabs.length][0]; setCharTab(k); setTimeout(() => { const el = document.querySelector('[data-char-tab="' + k + '"]'); if (el) el.focus(); }, 0); };
  return (
    <div className="ch sl-in" onClickCapture={() => setMark(log.length)}>
      <Top game={game} placeName={placeName || ""} />
      <div className="ch-tabs" role="tablist" aria-label="Character" onKeyDown={(e) => { const i = tabs.findIndex(([k]) => k === cur); if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>{tabs.map(([k, n]) => <button key={k} role="tab" data-char-tab={k} aria-selected={cur === k} tabIndex={cur === k ? 0 : -1} onClick={() => setCharTab(k)} style={{ color: cur === k ? T.text : T.soft, borderBottom: "3px solid " + (cur === k ? T.gold : "transparent"), background: cur === k ? T.gold + "1c" : "transparent" }}>{n}</button>)}</div>
      {fresh.length > 0 && <div className="v13-did" role="status" style={{ borderColor: game.accent + "55", background: game.accent + "0d" }}><div className="v13-kick" style={{ color: game.accent }}>JUST NOW</div>{fresh.map((e, i) => <p key={i} className="v13-did-l" style={{ color: e.k === "b" ? T.bad : e.k === "e" ? T.text : T.soft }}>{e.txt}</p>)}</div>}
      <div role="tabpanel" aria-label={(tabs.find(([k]) => k === cur) || [])[1]}>
        {cur === "overview" && <Overview game={game} />}{cur === "skills" && <SkillsTab game={game} />}{cur === "combat" && <CombatTab game={game} />}
        {cur === "arts" && <Card wide><HiddenArts game={game} /></Card>}{cur === "bonds" && <Bonds game={game} />}{cur === "career" && <CareerTab game={game} />}{cur === "clan" && <ClanTab game={game} />}
      </div>
    </div>);
}
/* the older interfaces open the same page as a window */
export function charModal(game) { return game.modal === "char" ? <Modal wide big title="CHARACTER" accent={game.accent} onClose={() => game.setModal(null)}><CharacterPage game={game} placeName={game.c.rogue ? "no village" : game.V ? game.V.name : ""} /></Modal> : null; }
export function recordModal(game) { return game.modal === "record" ? profileModal({ ...game, modal: "profile" }) : null; }
export function bodyModal(game) { return game.modal === "body" ? lifeModal({ ...game, modal: "life", lifeTab: "body" }, true) : null; }
export function casesModal(game) { return game.modal === "cases" ? lifeModal({ ...game, modal: "life", lifeTab: "cases" }, true) : null; }

/* ---------- Your Nindo: the Way, what your deeds say, and what you are working toward ---------- */
export function nindoModal(game) {
  const { modal, setModal, c } = game; if (modal !== "nindo") return null; const W = c.nindo && NINDO[c.nindo.id];
  return <Modal wide title="YOUR NINDO" accent={T.gold} onClose={() => setModal(null)}>
    <div className="ch-sub" style={{ color: T.gold }} data-term="nindo" tabIndex={0}>Ninja Way</div>
    {W ? <div className="nd-way" data-way={c.nindo.id} style={{ border: "1px solid " + (c.nindo.broken ? T.bad : T.gold), background: T.panel }}><b style={{ fontFamily: SERIF }}>{W.n}</b>{c.nindo.m && <q style={{ color: T.text }}>{c.nindo.m}</q>}<span style={{ color: T.soft }}>{c.nindo.broken ? "Broken in " + c.nindo.broken.y + ". You " + c.nindo.broken.how + ". What it gave you is gone, and there is no second one." : W.say}</span><span style={{ color: T.dim, fontFamily: SERIF }}>{W.d}</span>{!c.nindo.broken && <span style={{ color: W.breaks ? T.bad : T.dim }}>{W.breaks ? "It breaks only if you choose to: " + W.breaks.charAt(0).toLowerCase() + W.breaks.slice(1) + " You are always asked first." : "Nothing can break it."}</span>}{c.nindo.t && <span style={{ color: T.soft }}>{c.nindo.t.done ? c.nindo.t.name + (c.nindo.t.done === "killed" ? " is dead." : " is alive, and forgiven.") : "You are looking for " + c.nindo.t.name + ", who " + c.nindo.t.what + "."}</span>}</div>
      : canChoose(c) ? <WayPick game={game} /> : <p className="ch-note" style={{ color: T.soft }}>You find your Ninja Way when you become a Genin.</p>}
    <div className="ch-sub" style={{ color: T.gold }} data-term="outlook" tabIndex={0}>Outlook</div>
    <Outlook c={c} open={() => setModal("mind")} />
    {c.age >= 6 && <><div className="ch-sub" style={{ color: T.gold }} data-term="ambition" tabIndex={0}>Ambition</div><Ambition game={game} /></>}
  </Modal>;
}
export function WayPick({ game, done }) {
  const { commit } = game; const [id, setId] = useState(null), [m, setM] = useState(""); const W = id && NINDO[id];
  return <div data-waypick>
    <p className="ch-note" style={{ color: T.soft }}>What will you live by? You choose once, and keep it for life. Six of these can be broken, and only on purpose.</p>
    <div className="nd-grid" role="radiogroup" aria-label="Ninja Way">{Object.entries(NINDO).map(([k, w]) => <button key={k} role="radio" aria-checked={id === k} data-pick-way={k} onClick={() => setId(k)} style={{ border: "1px solid " + (id === k ? T.gold : T.line), background: id === k ? T.gold + "22" : T.panel, color: T.text }}><b style={{ fontFamily: SERIF }}>{w.n}</b><span style={{ color: T.soft }}>{w.say}</span>{w.breaks && <span style={{ color: T.dim }}>Breaks if you choose to {w.breaks.charAt(0).toLowerCase() + w.breaks.slice(1)}</span>}</button>)}</div>
    <label className="nd-m" style={{ color: T.soft }}>Your motto, in your own words, if you want one<input value={m} maxLength={90} onChange={(e) => setM(e.target.value)} placeholder={W ? W.d : ""} style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line }} /></label>
    <B main k="take-way" l={W ? "Live by it: " + W.n : "Choose one"} dis={!W} on={() => { commit((c2, L) => { game.takeWay(c2, L, id, m); }); if (done) done(); }} />
  </div>;
}
