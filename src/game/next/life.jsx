/* The new front of a life. The picture is the page; paper lies on it. Everything here opens the same windows and runs the same actions
   as before (screens/life.jsx hands them over), so nothing of the game can be missing: it only stands somewhere else */
import { thingsIn } from "../systems/room.js";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { T } from "../core/theme.js";
import { TIME, timeOf } from "../core/time.js";
import { STAT_KEYS, money } from "../core/helpers.js";
import { potential } from "../core/growth.js";
import { builtOf } from "../core/building.js";
import { base } from "../core/where.js";
import { grade } from "../core/grades.js";
import { firstName } from "../core/text.js";
import { cap } from "../world/kagelines.js";
import { shortTxt, situationOf } from "../world/memory.js";
import { CAT_COL } from "../world/news.js";
import { rankShown } from "../data/shinobi.js";
import { NINDO } from "../data/nindo.js";
import { TRAITS } from "../data/gifts.js";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { myGarb } from "../systems/hunters.js";
import { carvedOf } from "../ui/mountain.js";
import { doorLine } from "../systems/townSigns.js";
import { TALL, tallAt } from "../ui/scale.js";
import { holding } from "../ui/newborn.js";
import { kinOf, livingIn } from "../ui/stroll.js";
import { Face, Figure } from "../ui/look.jsx";
import { PlacePicture, TownPicture, homeSky } from "../ui/places.jsx";
import { Suggested } from "../ui/suggested.jsx";
import { StatWeb } from "../ui/web.jsx";
import { WebPic } from "../ui/webPic.jsx";
import { ReleaseWheel } from "../ui/releaseWheel.jsx";
import { Icon as StepIcon } from "../ui/treeWheel.jsx";
import { BeastFace } from "../ui/fxStage.jsx";
import { ClanMark } from "../ui/clanMarks.jsx";
import { InTab } from "../ui/pieces.jsx";
import { NATURES } from "../data/natures.js";
import { circleOf, everybody } from "../systems/people.js";
import { faceOf } from "../modals/person.jsx";
import { Inner } from "../modals/mind.jsx";
import { WheelPicture } from "../modals/trees.jsx";
import { leaning, mind } from "../core/mind.js";
import { mapModal } from "../modals/world.jsx";
import { CharTab, tabsOf } from "../screens/character.jsx";
import { CLOTH, FRONT, named } from "./nav.js";
import { Ask, helpFor } from "./help.jsx";
import { TERMS } from "../data/terms.js";
import { SkinStyle } from "./skins.jsx";
import { Town } from "./town.jsx";
import { Lamp } from "./lamp.jsx";
import { Learned } from "./learned.jsx";
import { NextStyle } from "./style.jsx";
import { Drops, Fold, NAV, Rod, Side, Unfold, menuOf, nowOf, doorOf, ownerOf, pageName } from "./menu.jsx";

const Sheet = ({ t, extra, children, cls, tag, ask }) => <section className={"nx-p " + (cls || "")} data-part={tag}>{t ? <header><h2>{t}</h2>{ask ? <Ask k={ask} name={t} /> : null}{extra}</header> : ask ? <Ask k={ask} name="Home" /> : null}<div className="nx-pin sl-scroll">{children}</div></section>;
const WHAT = { duty: "Duty", own: "Training", people: "People", any: "Spare" };
/* what pays for it: its own kind first, then what the game takes instead (core/time.js) */
const ORDER = { duty: ["duty", "any", "own", "people"], own: ["own", "any"], people: ["people", "any", "own", "duty"], any: ["any", "duty", "own", "people"] };
export const payer = (c, kind) => { const t = timeOf(c); return c.cheats && c.cheats.infActions ? kind : ORDER[kind].find((k) => t[k] > 0) || null; };
const Pay = ({ c, kind }) => { const p = payer(c, kind); return <em className={"nx-pay is-" + (p || "none")} data-term={{ duty: "duty", own: "training", people: "people", any: "spare" }[p || kind]}>{p ? (p === kind ? "1 " + WHAT[kind] : "1 " + WHAT[p] + ", for " + WHAT[kind]) : "No time left"}</em>; };

/* ---------- the roof: who you are, where you can go, and what is left of the year ---------- */
/* one thing that can be spent: its name, a token for each one, and the number when the tokens do not fit */
function Year({ game }) {
  const { c, setModal } = game, t = timeOf(c), f = c.timeFull || t, inf = c.cheats && c.cheats.infActions, sp = (c.sp || {}).n || 0, xp = Math.floor((c.sp || {}).xp || 0);
  return <div className="nx-year" role="group" aria-label="What is left of the year">{Object.keys(TIME).filter((k) => (f[k] || 0) > 0 || t[k] > 0).map((k) => { const n = t[k], all = Math.max(f[k] || 0, n), out = !n && !inf; return <button key={k} type="button" className={"yr is-" + k + (out ? " is-out" : "")} data-time={k} data-left={n} data-drop={"time:" + k} data-press="1" aria-haspopup="menu" onClick={() => setModal("time:" + k)} aria-label={TIME[k][0] + ", " + (n || "none") + " left this year"} data-hint={TIME[k][0] + (out ? ": none left this year" : ": " + n + " left this year") + "|" + TIME[k][1] + " Press it to see what you can do with it."}><b>{TIME[k][0]}</b>{all <= 6 && <span className="yr-dots" aria-hidden>{Array.from({ length: all }).map((_, i) => <i key={i} className={i < n ? "on" : ""} />)}</span>}<em data-many={all > 6 ? 1 : undefined}>{inf ? "\u221e" : n}</em></button>; })}
    {c.age >= 6 && <button type="button" className={"yr is-sp" + (sp ? " has" : "")} data-sp={sp} onClick={() => setModal("trees")} aria-label={"Skill points, " + sp + " to spend"} data-hint={(sp ? sp + (sp === 1 ? " skill point" : " skill points") + " to spend" : "Skill Points") + "|You earn them with missions, exams, training and people, and spend them in Your Trees. " + xp + " of 100 toward the next one. Press it to open them."}><b>Skill<s> Points</s></b><em>{sp}</em></button>}</div>;
}
/* the roof takes away what it can do without, step by step, until everything fits: at any width, any text size, and with any number of actions */
function useFit(deps) {
  const ref = useRef(null);
  useLayoutEffect(() => { const e = ref.current; if (!e) return; const fit = () => { for (let n = 0; n < 6; n++) { e.dataset.fit = n; if (document.body) document.body.dataset.rows = n >= 5 ? 2 : 1; const own = window.getComputedStyle(e).display === "contents", l = [...e.children].filter((x) => x.offsetWidth && (own || window.getComputedStyle(x).position !== "fixed")); if (own) { const y = e.querySelector(".nx-year"), q = e.querySelector(".nx-tools"), w = e.querySelector(".nx-who"), bs = [...e.querySelectorAll("nav button")], z0 = bs[0], z1 = bs[bs.length - 1], hit = (a, b) => { if (!a || !b) return false; const p = a.getBoundingClientRect(), r = b.getBoundingClientRect(); return p.left < r.right - 1 && r.left < p.right - 1 && p.top < r.bottom - 1 && r.top < p.bottom - 1; }; if (!hit(y, q) && !hit(w, z0) && !hit(z1, q) && bs.every((x) => x.firstChild.offsetWidth <= x.clientWidth - 6) && !hit(w, y) && !hit(y, e.querySelector(".nx-end")) && !hit(q, e.querySelector(".nx-end")) && l.every((x) => x.getBoundingClientRect().right <= window.innerWidth + 1 && x.getBoundingClientRect().left >= -1)) return; } else if (e.scrollWidth <= e.clientWidth + 1 && l.every((x, i) => !i || n >= 5 || x.getBoundingClientRect().left >= l[i - 1].getBoundingClientRect().right - 1) && l.every((x) => x.classList.contains("nx-end") || x.scrollWidth <= x.clientWidth + 2)) return; } };
    fit(); const o = new ResizeObserver(fit); o.observe(document.documentElement); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); return () => o.disconnect(); }, deps); return ref;
}
function Roof({ game, d }) {
  const { c, dest, setModal, ageUp, bt, Headband, setYou, owner, ownerTap, dress } = game, left = c.actions, at = ownerOf(game), ref = useFit([c, dress, dest]);
  return <header ref={ref} className="nx-roof"><div className="nx-who"><span onClick={() => ownerTap()}><Headband size={34} slashed={c.rogue} /></span><button type="button" data-do="lives" onClick={() => game.toTitle()} data-hint="Your Lives|This one is saved. Here you go to another one, or begin a new one."><b>{c.name}</b><i>{c.year} AH, age {c.age}</i></button></div>
    <nav aria-label="Destinations">{NAV.map(([k]) => { const now = k !== "home" && nowOf(game, d, k).length; return <button key={k} type="button" data-dest={k} data-drop={k === "home" ? undefined : k} data-char-tab={k === "people" && dest !== "people" ? "bonds" : undefined} aria-haspopup={k === "home" ? undefined : "menu"} aria-current={at === k ? "page" : undefined} onClick={() => { setModal(null); setYou(null); if (k === "explore") { game.setSeenPlace(null); game.setOpenPlace(null); } d.goDest(k); }}><span>{pageName(c, k)}{now ? <i className="nv-now" title="" aria-label={now + " waiting"} /> : null}</span></button>; })}</nav>
    <Year game={game} />
    <div className="nx-tools"><button type="button" data-do="find" onClick={() => setModal("more")} data-hint="Find|Everything in the game by its name. The / key opens it.">Find <kbd>/</kbd></button><button type="button" data-do="words" onClick={() => setModal("guide")} data-hint="Words|Every word that the game uses for something it counts, explained.">Words</button><Lamp game={game} /><button type="button" data-do="menu" onClick={() => setModal("look")} aria-label="Options" data-hint="Options|Text size, sounds, saves and everything else about the game itself.">{"\u2699"}</button>{owner && <button type="button" onClick={() => setModal("owner")}>{"\u25c6"}</button>}</div>
    <button type="button" className="nx-end" data-do="year" disabled={!!bt} onClick={() => ageUp()} data-spent={left < 1 ? 1 : 0} data-hint={"End the Year|" + (left > 0 ? "You still have " + left + (left === 1 ? " action" : " actions") + ". What you do not use is gone. " : "") + "Everybody gets a year older, and the world goes on."}><b>End the Year</b>{left > 0 ? <i>{left}<span> left</span></i> : null}</button></header>;
}
/* the head of a page that belongs to a category: the way back, and the drop-down with everything beside it */
const Head = ({ cat, c, back, name, ask, extra }) => <><Rod /><header className="nx-head"><span className="nx-split"><button type="button" className="nx-back" data-do="wall" aria-label={"Back to " + pageName(c, cat)} onClick={back}>{"\u2190"} {pageName(c, cat)}</button><button type="button" className="nx-more" data-drop={cat} data-press="1" aria-haspopup="menu" aria-label={"Everything under " + pageName(c, cat)} /></span><h2>{name}</h2>{ask ? <Ask k={ask} name={name} /> : null}{extra}</header></>;

/* ---------- Home: one sheet with what matters, in the order in which it matters, and the picture ---------- */
function Home({ game, d }) {
  const { c, setModal, goTo, setReview } = game, { chapter, pend, situ, rv, SC, goDest, openEvent, bec, whose, whyTxt, recentImp, Of, readyN } = d, Go = ({ b, main }) => (b ? <button type="button" className={"nx-b v13-btn" + (main ? " is-main" : "")} data-name={b.l} disabled={!!b.dis} onClick={b.on} data-hint={b.dis ? b.l + "|" + (b.why || (c.actions < 1 ? "You have no time left this year." : "Not possible at the moment.")) : undefined}>{b.l}</button> : null), n = pend.length + (readyN > 0 ? 1 : 0), late = recentImp[0];
  return <><section className="nx-p nx-home"><Fold game={game} page="home" /><Ask k="page:home" name="Home" /><div className="nx-pin sl-scroll">
      <article className="is-goal" data-part="goal"><small>Next goal</small><h2 className="nx-big">{cap(chapter.title)}</h2>{chapter.text ? <p>{chapter.text}</p> : null}<div className="nx-row"><Go b={chapter.go} main />{(chapter.alt || []).map((b, i) => <Go key={i} b={b} />)}</div></article>
      {(n > 0 || situ.length > 0) && <article className="is-needs" data-part="needs"><header><h2>{n ? "Needs You" : "Nothing Needs You"}</h2>{situ.length > pend.length ? <button type="button" className="nx-a" onClick={() => setModal("board")}>Ongoing matters ({situ.length})</button> : null}</header>
        {readyN > 0 && <button type="button" className="nx-ask" data-do="self" onClick={() => setModal("self")}><i style={{ background: T.gold }} /><b>{(c.bt || {}).n === 1 ? "A breakthrough to spend" : ((c.bt || {}).n || 0) + " breakthroughs to spend"}</b><span>It raises the limit of one skill.</span></button>}
        {pend.map((a) => <button key={a.k} type="button" data-pend={a.k} className="nx-ask" onClick={() => (a.go.on ? a.go.on() : a.go.place ? goDest("explore") : goTo(a.go))}><i style={{ background: SC[a.sev] }} /><b>{a.chip || cap(a.title.toLowerCase())}</b><span>{a.status}</span></button>)}</article>}
      <Suggested game={game} skip={d.taken} o={d.sugO} /></div></section>
    {rv ? <Sheet t={"New in " + rv.year} cls="nx-news" extra={<button type="button" className="nx-x" aria-label="Close" onClick={() => setReview(null)}>{"\u2715"}</button>}>{!rv.items.length && !rv.world.length && <p>A quiet year. You are {rv.age}.</p>}{rv.items.map((x, i) => <p key={i} className={"is-" + x.k}>{x.t}</p>)}{(rv.because || []).map((b) => <button key={b.id} type="button" className="nx-a" onClick={() => openEvent(b.id)}>{b.t}</button>)}{bec.slice(0, 1).map((b) => <button key={b.x.id} type="button" className="nx-ask" onClick={() => openEvent(b.x.id)}><i style={{ background: T.gold }} /><b>{shortTxt(b.x.txt, 110)}</b><span>{whose(b)}: {whyTxt(b.root.txt)}</span></button>)}{rv.world.length > 0 && <p className="nx-dim">In the world: {rv.world.join(" ")}</p>}{rv.more > 0 && <button type="button" className="nx-a" onClick={() => goDest("chronicle")}>Everything else that happened ({rv.more})</button>}</Sheet>
      : <div className="nx-last" role="group" aria-label="Lately">{late ? <button type="button" onClick={() => goDest("chronicle")} data-hint={"Lately|" + named(late.txt) + " Press it to read your story."}><b>Lately</b><span><Of e={late} />{named(late.txt)}</span></button> : <span className="nx-dim">Your story has not started yet.</span>}{c.news && c.news.length > 0 && <button type="button" onClick={() => setModal("news")} data-hint={"The Shinobi Times|" + shortTxt(c.news[0].txt, 220)}><b>The Shinobi Times</b><span>{shortTxt(c.news[0].txt, 130)}</span></button>}</div>}</>;
}

/* ---------- Places: the village is the menu. Signs in the picture, and the same places as a list ---------- */
const INSIDE = { train: "floor", proving: "floor", market: "market", border: "border", prison: "prison", underworld: "underworld", hideout: "hideout", beyond: "land", hostile: "land" };
function Places({ game, d }) {
  const { c, setOpenPlace, seenPlace, setSeenPlace } = game, p = d.town.find((x) => x.k === seenPlace), rows = p && p.rows ? p.rows().filter(Boolean) : [], out = () => { setSeenPlace(null); setOpenPlace(null); };
  const done = p ? d.did(p.k) : [];
  return <><Side game={game} d={d} cat="explore" head={<header><h2>{d.exploreTitle}</h2><Ask k="page:explore" name={d.exploreTitle} /></header>} />
    {p && <section className="nx-p nx-one is-place" data-part={p.k}><Head cat="explore" c={c} back={out} name={p.n} /><div className="nx-pin sl-scroll"><article data-place={p.k}><p>{p.d}</p>{p.closed && <p className="nx-shut">{doorLine(p)}</p>}
      <div className="nx-row">{(p.acts || []).filter(Boolean).map((b, i) => <button key={i} type="button" className={"nx-b v13-btn" + (!rows.length && !i ? " is-main" : "")} data-name={b.l} disabled={!!b.dis} onClick={b.on}>{b.l}</button>)}</div>
      {done.length > 0 && <div className="nx-did" role="status">{done.map((e, i) => <p key={i}><d.Of e={e} />{e.txt}</p>)}</div>}
      {rows.map((r) => <button key={r.k} type="button" className="nx-do v13-irow" data-irow={r.k} data-name={r.l} disabled={!!r.dis} onClick={() => { d.setInl({ k: p.k, n: game.log.length }); r.on(); }}><b>{r.l}</b><span>{r.s}</span><u>{r.r}</u>{r.cost ? <Pay c={c} kind={r.cost} /> : null}</button>)}</article></div></section>}</>;
}

/* ---------- You: yourself, and the pictures of what makes you ---------- */
function Tile({ n, d, id, on, children, badge, help }) { const h = help ? helpFor(help) : null; return <button type="button" className={"nx-t is-" + id} data-tile={id} data-hint={h ? n + "|" + h.d : undefined} onClick={on}><span className="nx-tp" aria-hidden>{children}</span><b>{n}{badge ? <i>{badge}</i> : null}</b>{d ? <span className="nx-td">{d}</span> : null}</button>; }
function You({ game, d }) {
  const { c, setModal, you, setYou, charTab, pw } = game, look = lookOfLife(c), items = Object.fromEntries(menuOf(game, d, "character").flatMap((g) => g.l).map((x) => [x.id, x])), W = c.nindo && NINDO[c.nindo.id], born = (c.natures || []).filter((n) => NATURES.includes(n)), tabs = tabsOf(c), open = (id) => () => items[id].on(); void setModal;
  const could = useMemo(() => Object.fromEntries(STAT_KEYS.map(([k]) => [k, potential(c, k)])), [c]), name = (Object.values(items).find((x) => x.k === charTab) || {}).n || "You";
  return <><Side game={game} d={d} cat="character" head={<header><h2>{c.name}</h2><Ask k="page:character" name="You" /></header>} />
    {you ? <section className="nx-p nx-one"><Head cat="character" c={c} back={() => setYou(null)} name={tabs.some(([k]) => k === charTab) ? name : "You"} ask={"you:" + charTab} /><div className="nx-pin sl-scroll"><CharTab game={game} k={charTab} /></div></section>
      : <div className="nx-self"><section className="nx-me"><div className="nx-figw"><Figure className="nx-fig" look={look} w={330} h={470} /></div><div className="is-id nx-p"><div className="nx-pin"><p>{rankShown(c)}, {d.placeName}{c.clan && c.clan !== "Civilian-born" ? ", " + c.clan : ""}. {c.age} years old.</p>
        <dl className="nx-nums"><div data-term="power" tabIndex={0}><dt>Power</dt><dd>{grade(pw)}</dd></div><div data-term="health" tabIndex={0}><dt>Health</dt><dd>{Math.round(c.health)}</dd></div><div data-term="standing" tabIndex={0}><dt>Standing</dt><dd>{Math.round(c.standing || 0)}</dd></div>{c.rank < 2 && !c.rogue && c.age < 16 ? <div><dt>Academy</dt><dd>{c.rank < 1 ? "At six" : "Year " + Math.max(1, c.age - 5)}</dd></div> : <div data-term="ryo" tabIndex={0}><dt>Ryo</dt><dd>{money(c.ryo || 0).replace(/^[^\d-]+/, "")}</dd></div>}</dl>
        <div className="nx-traits">{(c.traits || []).map((t) => { const x = TRAITS[t.id]; return x ? <button key={t.id} type="button" className={"is-" + (x.k || x.kind || "")} data-hint={x.n + "|" + x.d} onClick={open("traits")}>{x.n}</button> : null; })}</div></div></div></section>
      {!items.trees.dis && <Tile id="trees" n="Skill Trees" badge={items.trees.now} on={open("trees")} help="YOUR TREES"><WheelPicture c={c} /></Tile>}
      {!items.mind.dis && <Tile id="mind" n="Inner Mind" badge={mind(c).work ? "In progress" : ""} on={open("mind")} help="INNER MIND"><Inner c={c} v={leaning(c)} /></Tile>}
      <Tile id="skills" n="Skills" badge={d.readyN ? "Breakthrough" : ""} on={open("skills")} help="you:skills"><StatWeb stats={c.stats} could={could} size={250} /></Tile>
      <Tile id="releases" n="Chakra Releases" d={born.length ? born.join(", ") : "Not awake yet"} on={open("skills")}><ReleaseWheel picks={born} lean={c.yy || "even"} label="Your releases" /></Tile>
      <Tile id="nindo" n="Your Nindo" badge={items.nindo.now} on={open("nindo")} help="YOUR NINDO"><q>{W ? (c.nindo.m || W.d) : c.rank >= 2 ? "What do you live by?" : "You find it when you become a Genin."}</q></Tile></div>}</>;
}

/* ---------- People: the web of everybody around you ---------- */
const ME = (c) => ({ me: 1, n: c.name, as: ["You"], alive: true, age: c.age, clan: c.clan, vid: c.village });
function People({ game, d }) {
  const { c, look, you, setYou } = game, [on, setOn] = useState(""), A = useMemo(() => everybody(c), [c]), me = ME(c), circle = circleOf(c, me, A), face = (n) => { const x = n === c.name ? me : A[n]; return x ? faceOf(c, x) : null; };
  return <><Side game={game} d={d} cat="people" head={<header><h2>People</h2><Ask k="page:people" name="People" /></header>} />
    {you ? <section className="nx-p nx-one"><Head cat="people" c={c} back={() => setYou(null)} name="This Year With Them" ask="you:bonds" /><div className="nx-pin sl-scroll is-people"><CharTab game={game} k="bonds" /></div></section>
      : <section className="nx-p nx-one is-pic"><Rod /><div className="nx-pin sl-scroll"><WebPic me={faceOf(c, me)} circle={{ ...circle, more: 0 }} faceOf={face} onGo={(n) => look({ n })} name="you" on={on} setOn={setOn} /></div></section>}</>;
}

/* ---------- World: the map ---------- */
function World({ game, d }) {
  return <><Side game={game} d={d} cat="world" head={<header><h2>{d.ws.tags.slice(0, 2).map((t) => cap(t.toLowerCase())).join(", ")}</h2><Ask k="page:world" name="World" /></header>} />
    <section className="nx-p nx-one is-pic is-map"><Rod /><div className="nx-pin sl-scroll"><InTab.Provider value>{mapModal({ ...game, modal: "map" })}</InTab.Provider><p className="nx-dim">{d.says}</p></div></section></>;
}

/* ---------- Story ---------- */
function Story({ game, d }) {
  const { recent, feed } = game;
  return <><Side game={game} d={d} cat="chronicle" head={<header><h2>Story</h2><Ask k="page:chronicle" name="Story" /></header>} />
    <section className="nx-p nx-one"><Rod /><div className="nx-pin sl-scroll">{d.bec.length > 0 && <><h3>Because of you</h3>{d.bec.slice(0, 3).map((b) => <button key={b.x.id} type="button" className="nx-ask" onClick={() => d.openEvent(b.x.id)}><i style={{ background: T.gold }} /><b>{b.x.y} AH. {shortTxt(b.x.txt, 120)}</b><span>{d.whose(b)}: {d.whyTxt(b.root.txt)}</span></button>)}{d.stillComing && <p className="nx-dim">{d.stillComing}</p>}<h3>Your story so far</h3></>}<div className="nx-feed">{recent.length ? feed(recent) : <p className="nx-dim">Nothing has happened yet.</p>}</div></div></section></>;
}

/* ---------- the picture behind it all ---------- */
function Stage({ game, d, page }) {
  const { c, seenPlace, modal } = game, m = String(modal || "").split(":")[0], place = page === "explore" && seenPlace && INSIDE[seenPlace], own = useMemo(() => ({ kin: kinOf(c), is: livingIn(c) }), [c.name, c.year, c.village, c.clan, c.spouse && c.spouse.name, (c.kids || []).length, (c.students || []).length, !!c.war]), /* through the window at home one sees the village as anybody would from their room. The one with buildings that can be pressed, and names on them, is only on the page of the places */ built = { ...builtOf(c), things: thingsIn(c), kin: own.kin, is: own.is, cover: page === "home" && !(game.bare || {}).home ? 472 : 0 }, faces = c.village === "konoha" && !c.founded ? carvedOf(c) : undefined, /* a missing-nin lives in a cave, in whatever country they are at the moment (ui/hideout.js) */ out = c.rogue && !c.founded, room = out ? <TownPicture room built={{ ...builtOf(c, base(c)), hideout: 1, cloak: c.akatsuki ? 1 : 0 }} /> : c.missing ? <PlacePicture place="room" sky={homeSky(c)} /> : <TownPicture room built={built} faces={faces} />;
  const night = m === "trees" || m === "mind" || m === "forms", ref = useRef(null), [H, setH] = useState(0);
  /* you stand in your own room, and are as large as people are there (ui/scale.js), however large the window is. 1.42: a picture of somebody leaves that much room around them */
  useLayoutEffect(() => { const e = ref.current; if (!e) return undefined; const f = () => setH(Math.round(Math.min(e.clientHeight, e.clientWidth * 0.56))); f(); if (typeof ResizeObserver === "undefined") return undefined; const R = new ResizeObserver(f); R.observe(e); return () => R.disconnect(); }, []);
  /* A child is as tall in the room as it would be. In its first year somebody holds it */ const arms = page === "home" && c.age < 1 ? [(c.parents || {}).m, (c.parents || {}).f].find((p) => p && p.name && p.alive !== false && !p.dead) : null, me0 = lookOfLife(c), grown = arms || page !== "home" ? 1 : tallAt(c.age) / (me0.kid >= 2 ? 0.8 : me0.kid ? 0.9 : 1), tall = page === "home" && H > 300 ? Math.round(H * TALL * 1.42 * grown) : 500;
  return <div ref={ref} className={"nx-stage is-" + page + (night ? " is-night" : "")} aria-hidden><div className="nx-pic">{place ? <PlacePicture place={place} sky={homeSky(c)} /> : page === "explore" && !c.rogue ? <TownPicture built={built} faces={faces} /> : page === "explore" ? <PlacePicture place="land" sky="night" /> : page === "world" ? <PlacePicture place="land" sky={homeSky(c)} /> : room}</div>
    <Figure className={"nx-you" + (page === "home" ? "" : " is-by")} look={arms ? faceFor(c, arms) : (game.modal === "hunter" && myGarb(c, me0)) || me0} pose={arms ? { ...holding({ skin: me0.skin, hair: me0.hairC, cloth: "#e9dcc0", trim: "#c8553c" }), mood: { mouth: "gentle", gx: 0.3, gy: 0.7, lid: 0.4, brow: -0.02 } } : undefined} w={Math.round(tall * 0.66)} h={tall} left /><div className="nx-dusk" />{night && <div className="nx-sky"><i /><i /><i /></div>}</div>;
}

export function NextLife({ game, d, main }) {
  const { c, dest, setModal, modal } = game, page = NAV.some(([k]) => k === dest) ? dest : "home";
  useEffect(() => { const f = (e) => { const t = e.target; if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setModal("more"); setTimeout(() => { const q = document.querySelector("[data-more-find]"); if (q) q.focus(); }, 60); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); });
  const P = { home: Home, explore: Places, character: You, people: People, world: World, chronicle: Story }[page], road = page === "explore" && c.rogue, m = String(modal || "").split(":")[0], whole = ["trees", "mind", "forms"].includes(m), cat = ownerOf(game), sub = modal ? 2 : (["character", "people"].includes(page) && game.you) || (page === "explore" && game.seenPlace) ? 1 : 0, shown = cat === page ? page : cat;
  /* the list and the picture of the village point at each other */
  const town = page === "explore" && !c.rogue && !whole && !game.bt && (!modal || !!doorOf(game)), [hot, setHot] = useState(""), built = builtOf(c), goPlace = (k) => { const x = menuOf(game, d, "explore").flatMap((g) => g.l).find((q) => q.id === k); if (x) x.on(); };
  useEffect(() => { if (!town) return undefined; const f = (e) => { const x = e.target.closest && e.target.closest(".nx-side [data-door], [data-sign]"); setHot(x ? x.dataset.door || x.dataset.sign : ""); }; document.addEventListener("pointerover", f); document.addEventListener("focusin", f); return () => { document.removeEventListener("pointerover", f); document.removeEventListener("focusin", f); }; }, [town]);
  useEffect(() => { document.querySelectorAll(".nx-side [data-door]").forEach((e) => e.classList.toggle("is-hot", !!hot && e.dataset.door === hot)); }, [hot]);
  /* the paper slides away, and the picture is all there is */
  const bare = !!(game.bare || {})[page] && !(road ? modal : sub) && !game.bt; useEffect(() => { const f = (e) => { if (e.key.toLowerCase() !== "v" || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (road ? modal : sub) || game.bt) return; game.setBare((o) => ({ ...o, [page]: !(o || {})[page] })); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [page, sub, road, !!game.bt]); // eslint-disable-line
  FRONT.home = pageName(c, page); FRONT.cat = cat === "home" ? null : cat;
  useLayoutEffect(() => { const b = document.body.dataset; b.sub = sub; b.cat = cat; b.page = page; b.whole = whole ? 1 : 0; b.bare = bare ? 1 : 0; document.body.style.setProperty("--cloth", c.rogue ? "#34333d" : CLOTH[c.village] || (c.founded ? "#6a4a34" : "#2f5d4a")); return () => { delete b.sub; delete b.bare; }; }, [sub, cat, page, whole, bare, c.village, c.rogue]);
  return <div className="nx" data-page={page} data-cat={cat} data-sub={sub || undefined} data-whole={whole ? 1 : undefined} data-open={modal ? 1 : undefined}><NextStyle /><SkinStyle /><h1 className="nx-h1">{pageName(c, cat)}</h1><Stage game={game} d={d} page={page} />{town && <Town c={c} built={built} faces={c.village === "konoha" && !c.founded ? carvedOf(c) : undefined} places={d.town} open={doorOf(game)} win={modal || ""} bare={bare} hot={hot} go={goPlace} me={<Figure look={lookOfLife(c)} w={210} h={300} left />} />}{!game.bt && <Roof game={game} d={d} />}<Learned game={game} />{!game.bt && <Drops game={game} d={d} forget={dest + modal + game.you + game.seenPlace} />}
    {!game.bt && c.alive !== false && <main className="nx-page">{modal ? (cat !== "home" && !whole && <Side game={game} d={d} cat={shown} head={<header><h2>{pageName(c, cat)}</h2></header>} />) : road ? <><section className="nx-p nx-side"><Fold game={game} page="explore" /><header><h2>Places</h2></header><div className="nx-pin sl-scroll">{d.shown.map((x) => <article key={x.k} data-place={x.k} className="nx-roadp"><b>{x.n}</b><p>{x.d}</p><div className="nx-row">{(x.acts || []).filter(Boolean).map((b, i) => <button key={i} type="button" className="nx-b" disabled={!!b.dis} onClick={b.on}>{b.l}</button>)}</div></article>)}</div></section><section className="nx-p nx-one is-road"><header><h2>The Road</h2></header><div className="nx-pin sl-scroll">{main}</div></section>{bare && <Unfold game={game} page="explore" n={0} />}</> : <><P game={game} d={d} />{bare && <Unfold game={game} page={page} n={page === "home" ? d.pend.length : 0} />}</>}</main>}</div>;
}
void firstName;
