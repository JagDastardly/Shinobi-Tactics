/* What there is in the game, sorted once: every category with its groups, and every entry with how things stand right now.
   The drop-downs of the roof and the list on each page are both made from it, so that something always has the same name, the same place and the same order.
   An entry: { id, n, d: how it stands, on, now: why it matters at this moment, badge, dis: why it is not open yet, own: the windows that belong to it, a: attributes that the tutorial and the suggestions look for } */
import { tailed } from "../data/villages.js";
import { thingsIn } from "../systems/room.js";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cap } from "../world/kagelines.js";
import { shortTxt, situationOf } from "../world/memory.js";
import { TIME, timeOf } from "../core/time.js";
import { lostYears, yearsWord } from "../core/years.js";
import { mind, leaning } from "../core/mind.js";
import { NINDO } from "../data/nindo.js";
import { NATURES } from "../data/natures.js";
import { early } from "../core/oldwords.js";
import { tabsOf } from "../screens/character.jsx";
import { forTime } from "../ui/suggested.jsx";
import { FRONT } from "./nav.js";
export const NAV = [["home", "Home"], ["explore", "Places"], ["character", "You"], ["people", "People"], ["world", "World"], ["chronicle", "Story"]];
export const pageName = (c, k) => (k === "explore" && c.rogue ? "The Road" : (NAV.find((x) => x[0] === k) || NAV[0])[1]);
/* the windows that belong to a category without being an entry of it */
const OWN = { character: "trees mind forms nindo mirror things body loadout armory train study jutsu scrolls powers path allegiance myclan compound beast self spoils rituals invent fighthelp look school iron ritual otsu char iv", people: "theirlook family party peers students feuds inspect profile prof mate kin bonds teacher child", world: "nine war warroom news board bingo villageroll akatsuki akhunt realm lands map culture discover friction clans indict", chronicle: "chronicle history record records story histories register", explore: "mission shop market proving bounty hospital court bench prison patrol summit summitraid hostile strike raid tower rule rulebook vault cases contract place" };
const HUBS = { people: "people", politics: "world", society: "world", world: "world", power: "world", law: "world", records: "chronicle" };
/* the building that a window belongs to: it stays in the picture while you are inside */
const DOOR = { realm: "realm", students: "students", bench: "tribunal", court: "court", school: "school", register: "register", hostile: "hostile", strike: "hostile", raid: "hostile", prison: "prison", bounty: "bounty", bountydone: "bounty", proving: "proving", shop: "market", armory: "market", scrolls: "market", mission: "desk", rule: "tower", anbu: "anbu", myclan: "clan", compound: "clan" };
export const doorOf = (game) => (game.dest === "explore" && game.modal ? DOOR[String(game.modal).split(":")[0]] || game.seenPlace || null : game.seenPlace || null);
export const ownerOf = (game) => { const m = String(game.modal || "").split(":")[0]; if (!m) return game.dest; if (game.dest === "explore" && DOOR[m]) return "explore"; if (m === "hub") return HUBS[game.hub] || game.dest; return Object.keys(OWN).find((k) => (" " + OWN[k] + " ").includes(" " + m + " ")) || game.dest; };

/* the districts of the village, from the top down to the gate, as they stand in the picture (ui/plan.js) */
const PLACES = [["On the hill", ["tower", "desk", "academy", "school", "tribunal", "anbu", "prison"]], ["The upper village", ["train", "hospital", "proving", "students", "clan"]], ["The streets", ["streets", "market", "realm", "register"]], ["At the gate", ["border", "bounty", "hostile", "beyond", "underworld", "hideout"]], ["Far away", ["court", "summit"]]];
/* places whose only button opens a page. Where it does something at once, the place comes first */
const LOOK = ["bounty", "clan", "court", "hostile", "prison", "realm", "register", "school", "students", "tower", "tribunal"];
export function menuOf(game, d, cat) {
  const { c, setModal, setYou, setCharTab, setChronTab, setLandsTab } = game, W = (m) => () => setModal(m), at = (k) => () => { if (game.dest !== cat) d.goDest(cat); setModal(null); setYou(k); setCharTab(k); }, chron = (k) => () => { setChronTab(k); setModal("chronicle"); }, land = (k) => () => { setLandsTab(k); setModal("lands"); }, tab = (k) => ({ "data-char-tab": k }), h = d.hubOpen, hub = (k) => game.modal === "hub" && game.hub === k;
  if (cat === "explore") return PLACES.map(([t, ks], i) => ({ t: !i && c.village === "konoha" && !c.founded && c.year >= 903 ? "Under the mountain" : t, l: ks.map((k) => (d.town || d.shown).find((x) => x.k === k)).filter(Boolean).map((x) => ({ id: x.k, n: x.n, d: x.d, dis: x.closed ? x.why || "later" : null, here: game.dest === "explore" && x.k === game.seenPlace, own: { realm: "realm clans", students: "students", tribunal: "bench", court: "court", school: "school", register: "register", hostile: "hostile strike", prison: "prison", bounty: "bounty", proving: "proving" }[x.k], a: { "data-place-line": x.k }, wrap: x.k === "desk" && x.k !== game.seenPlace ? x.k : undefined, on: () => { /* with only one thing to do there, it is done at once: no page with a single button */ const l = (x.acts || []).filter(Boolean), one = l.length === 1 && !l[0].dis && l[0].l !== "Rank and promotion" && !(x.rows && x.rows().filter(Boolean).length) && !d.did(x.k).length && LOOK.includes(x.k); if (game.dest !== "explore") d.goDest("explore"); d.setInl(null); if (one) { game.setSeenPlace(null); game.setOpenPlace(null); l[0].on(); return; } setModal(null); game.setSeenPlace(x.k); game.setOpenPlace(x.k); } })) })).filter((g) => g.l.length);
  if (cat === "character") {
    const has = tabsOf(c).map((t) => t[0]), nindo = c.nindo && NINDO[c.nindo.id], sp = (c.sp || {}).n || 0, bt = (c.bt || {}).n || 0, hurt = (c.injuries || []).length, born = (c.natures || []).filter((n) => NATURES.includes(n)), clan = c.clan && c.clan !== "Civilian-born", know = (c.jutsu || []).length, work = mind(c).work, late = (k, t) => (has.includes(k) ? null : t);
    return [
      { t: "What you can do", l: [
        { id: "trees", n: "Skill Trees", d: "What you were born with, your skills, professions", now: sp ? sp + (sp === 1 ? " point" : " points") + " to spend" : "", dis: c.age < 6 ? "from the age of six" : null, a: { "data-do": "trees" }, on: W("trees"), own: "trees" },
        { id: "skills", n: "Skills", d: "Grades, limits, senses" + (born.length ? ", " + born.join(" and ") : ""), now: d.readyN ? (bt === 1 ? "A breakthrough to spend" : bt + " breakthroughs to spend") : "", a: tab("skills"), on: at("skills"), k: "skills", own: "self train iv" },
        { id: "techniques", n: "Techniques", d: c.study ? "Learning " + c.study.name : know ? know + " known" : "None yet", on: () => game.studyJutsu(), own: "study jutsu scrolls school invent" },
] },
      { t: "Who you are", l: [
        { id: "mind", n: "Inner Mind", d: work ? "You are working on yourself" : Object.values(leaning(c) || {}).some((x) => Math.abs(x) > 1.5) ? "What you are like, and what you can change" : "You have not become anybody in particular yet", dis: c.age < 5 ? "from the age of five" : null, a: { "data-do": "mind" }, on: W("mind"), own: "mind" },
        { id: "nindo", n: "Your Nindo", d: nindo ? nindo.n : c.rank >= 2 ? "What do you live by?" : "Something that you find as a Genin", now: !nindo && c.rank >= 2 ? "Not chosen yet" : "", a: { "data-do": "nindo" }, on: W("nindo"), own: "nindo" },
        { id: "traits", n: "Traits and Strengths", d: (c.traits || []).length + " traits, health, standing", a: tab("overview"), on: at("overview"), k: "overview" },
        { id: "looks", n: "Appearance", d: "Hair, clothes, unlocks", on: W("mirror"), own: "mirror" }] },
      { t: "In a fight", l: [
        { id: "combat", n: "For the Fight", d: "What you bring, habits, equipment", dis: late("combat", "a little later"), a: tab("combat"), on: at("combat"), k: "combat", own: "loadout fighthelp" },
        { id: "arts", n: "Hidden Arts", d: c.beast ? "You carry a tailed beast" : c.eye ? "Your eyes" : "Rare powers, and the paths to them", dis: late("arts", "a little later"), a: tab("arts"), on: at("arts"), k: "arts", own: "powers rituals ritual beast otsu" },
        { id: "things", n: "Things", d: "Worn, carried, and the workbench", a: { "data-do": "things" }, on: W("things"), own: "things armory spoils" },
        { id: "body", n: "Body", d: hurt ? "Something has not healed" : lostYears(c) ? "It has lost " + yearsWord(lostYears(c)) : "You are in one piece", now: hurt ? hurt + (hurt === 1 ? " injury" : " injuries") : "", on: W("body"), own: "body" }] },
      { t: "Where you belong", l: [
        { id: "clan", n: clan ? "The " + c.clan : "Your House", d: clan ? "Its year, its art, its grounds" : "Land and a name of your own", dis: late("clan", "from the age of fourteen"), a: tab("clan"), on: at("clan"), k: "clan", own: "myclan compound" },
        { id: "room", n: "Your Room", d: (c.rogue ? "It is still standing in your old village" : thingsIn(c).length ? thingsIn(c).length + (thingsIn(c).length === 1 ? " thing of your own" : " things of your own") : "Things from every country to put in it"), dis: c.age < 8 ? "from the age of eight" : null, a: { "data-do": "room" }, on: W("room"), own: "room" },
        { id: "career", n: "Career", d: "Rank, exams, duties, profession", dis: late("career", "a little later"), a: tab("career"), on: at("career"), k: "career", own: "path allegiance iron" }] }];
  }
  if (cat === "people") return [
    { t: "Close to you", l: [
      { id: "with", n: "This Year With Them", d: "Squad, dinner, love, open questions", a: game.dest === "people" ? tab("bonds") : {}, on: at("bonds"), k: "bonds" },
      { id: "family", n: "Family", d: "Marriage, children, the house", dis: c.age < 6 ? "from the age of six" : null, on: W("family"), own: "family child" },
      { id: "lineage", n: "Family Tree", d: "Everybody before you", on: chron("line"), here: game.modal === "chronicle" && game.chronTab === "line" }] },
    { t: "At your side", l: [
      { id: "party", n: "Who Goes With You", d: "Your squad and their techniques", dis: c.rank >= 2 || c.rogue ? null : "as a Genin", on: W("party:home"), own: "party mate" },
      { id: "students", n: "Students", d: c.students ? "The ones you teach" : "Take a squad of your own", dis: c.rank >= 4 || c.students ? null : "as a Jonin", on: W("students"), own: "students" }] },
    { t: "Everybody else", l: [
      { id: "peers", n: early(c, "Classmates and Rivals"), d: "The other squads of your age", dis: c.age < 6 ? "from the age of six" : null, on: W("peers"), own: "peers" },
      { id: "stand", n: "Where You Stand", d: "Who is with you, and who is not", on: () => h("people"), here: hub("people") },
      { id: "feuds", n: "Feuds", d: "Who has sworn something against you", on: W("feuds"), own: "feuds" }] }];
  if (cat === "world") { const live = situationOf(c).length; return [
    { t: "This year", l: [
      c.war && { id: "war", n: cap(String(c.war.name)), d: "The front stands at " + c.war.momentum + "%", now: "War", hot: 1, on: () => (d.warLead || c.rank < 2 ? game.openWarRoom() : setModal("war")), own: "war warroom" },
      { id: "times", n: "The Shinobi Times", d: c.news && c.news.length ? shortTxt(c.news[0].txt, 80) : "Nothing has been printed yet", on: W("news"), own: "news" },
      { id: "live", n: "Ongoing Matters", d: live ? live + (live === 1 ? " matter that is" : " matters that are") + " not over" : "Everything is settled", on: W("board"), own: "board" },
      { id: "today", n: "This Year in the World", d: "Disasters, refugees and crises", on: () => h("world"), here: hub("world") }].filter(Boolean) },
    { t: "Who is strong", l: [
      { id: "bingo", n: "The Bingo Book", d: "Everybody who is wanted", dis: c.rank < 2 && !c.rogue ? "as a Genin" : null, on: W("bingo"), own: "bingo akhunt" },
      { id: "roll", n: "The Village Roll", d: "Rank and strength in your village", on: W("villageroll"), own: "villageroll" },
      c.akatsuki && { id: "akatsuki", n: "The Ring " + c.akatsuki.ring, d: "Your place in the Akatsuki", on: W("akatsuki"), own: "akatsuki" },
      { id: "nine", n: "The Tailed Beasts", d: c.hunt9 ? "You are looking for the " + tailed(c.hunt9.id) : "Who carries them, and which are free", dis: c.year < 900 ? "from 900 AH" : null, on: W("nine"), own: "nine hunt" },
      { id: "realm", n: "Clans", d: "How they stand with each other", on: W("realm"), own: "realm clans" },
      { id: "orgs", n: "Organizations", d: "Their members and goals", on: land("orgs"), here: game.modal === "lands" && game.landsTab === "orgs" }].filter(Boolean) },
    { t: "How people live", l: [
      { id: "lands", n: "Countries", d: "People, prices, unrest", on: land("lands"), here: game.modal === "lands" && game.landsTab !== "orgs" },
      { id: "politics", n: "Politics", d: "Who leads, and which villages are angry", on: () => h("politics"), here: hub("politics"), own: "friction" },
      { id: "society", n: "Society", d: "What the villages believe", on: () => h("society"), here: hub("society") },
      { id: "culture", n: "Villages and Clans", d: "How they look, live and differ", on: W("culture"), own: "culture" },
      { id: "discover", n: "What the Villages Have Learned", d: "Medicine, sealing, weapons", on: W("discover"), own: "discover" },
      d.justice && { id: "law", n: "The Law", d: "Courts, prison and rules", on: () => h("law"), here: hub("law") }].filter(Boolean) }]; }
  if (cat === "chronicle") return [
    { t: "You and yours", l: [
      { id: "begin", n: "From the Beginning", d: "Every year of your life", on: W("history"), own: "history" },
      { id: "record", n: "Titles and Record", d: "Missions, battles, epithets", on: W("record"), own: "record" },
      { id: "deeds", n: "Deeds of the Age", d: "What your family has done", on: chron("deeds"), here: game.modal === "chronicle" && game.chronTab === "deeds" },
      { id: "line", n: "Your Line", d: "Your family across the generations", on: chron("line"), here: game.modal === "chronicle" && game.chronTab === "line" }] },
    { t: "The world", l: [
      { id: "records", n: "The Shinobi Chronicle", d: (c.chron || []).length + " entries", on: chron("chron"), here: game.modal === "chronicle" && game.chronTab === "chron" },
      { id: "story", n: "World Timeline", d: "Years, generations, wars", on: W("story"), own: "story" },
      { id: "histories", n: "Histories", d: "The ages, the villages, the clans", on: W("histories"), own: "histories" },
      { id: "kage", n: "Kage Lines", d: "Every Kage of every village", on: W("records"), own: "records" },
      { id: "rumors", n: "Rumors and Cases", d: d.openCases ? d.openCases + " open" : "What people say, and what you know", now: d.openCases ? d.openCases + (d.openCases === 1 ? " open case" : " open cases") : "", on: () => h("records"), here: hub("records"), own: "register" }] }];
  return [];
}
const isHere = (game, x) => { if (x.here) return true; const m = String(game.modal || "").split(":")[0]; if (m) return !!x.own && (" " + x.own + " ").includes(" " + m + " "); return !!x.k && game.you === x.k; };
/* what waits for you in a category: its own entries that say so, and the matters that need an answer */
export function nowOf(game, d, cat, menu) {
  const l = (menu || menuOf(game, d, cat)).flatMap((g) => g.l).filter((x) => x.now && !x.dis).map((x) => ({ id: x.id, n: x.n, d: x.now, on: x.on }));
  const home = (a) => (a.go.place ? "explore" : a.go.dest && NAV.some((n) => n[0] === a.go.dest) ? a.go.dest : a.go.hub ? HUBS[a.go.hub] || "home" : a.go.modal ? ownerOf({ modal: a.go.modal, dest: "home" }) : a.go.tab ? "character" : "home");
  return l.concat(d.pend.filter((a) => home(a) === cat).map((a) => ({ id: a.k, n: a.chip || cap(a.title.toLowerCase()), d: a.status, on: () => (a.go.on ? a.go.on() : a.go.place ? d.goDest("explore") : game.goTo(a.go)) })));
}

/* the list of a category, beside its page */
/* the paper on the left can be slid away, to look at the picture behind it. Every page remembers it for itself; V does the same */
const HIDDEN = { home: "Your Goals", explore: "All Places", character: "All Pages", people: "All People", world: "All of the World", chronicle: "All of the Story" };
const fold = (game, page, v) => game.setBare((o) => ({ ...o, [page]: v }));
/* the rod and the cords on which a page hangs */
export const Rod = () => <i className="nx-rod" aria-hidden />;
export const Fold = ({ game, page }) => <><Rod /><button type="button" className="nx-fold" data-do="look-around" aria-label="Look around" data-hint={"Look Around|" + (page === "home" ? "Slides this away, so that you can see your whole home." : page === "explore" ? "Slides this away, so that you can see the whole village. You can still press every building." : "Slides this away, and gives the page more room.") + " The V key does the same."} onClick={() => fold(game, page, true)} /></>;
export const Unfold = ({ game, page, n }) => <button type="button" className="nx-unfold" data-do="look-back" onClick={() => fold(game, page, false)} data-hint={HIDDEN[page] + "|Brings the page back. The V key does the same."}>{HIDDEN[page]}{n ? <i aria-label={n + " waiting"} /> : null}</button>;
export function Side({ game, d, cat, head }) {
  const menu = menuOf(game, d, cat);
  return <nav className="nx-side nx-p" aria-label={pageName(game.c, cat)} data-side={cat}><Fold game={game} page={cat} />{head}<div className="nx-pin sl-scroll">{menu.filter((g) => g.l.some((x) => !x.dis)).map((g) => <section key={g.t}><h3>{g.t}</h3>{g.l.filter((x) => !x.dis).map((x) => { const b = <button key={x.id} type="button" className="nx-line v13-btn" data-door={x.id} data-hint={x.n + "|" + x.d} {...x.a} aria-current={isHere(game, x) ? "true" : undefined} onClick={x.on}><b>{x.n}</b><span>{x.now ? <em>{x.now}</em> : x.d}</span></button>; return x.wrap ? <div key={x.id} data-place={x.wrap}>{b}</div> : b; })}</section>)}<Later menu={menu} /></div></nav>;
}
/* what is not open yet, sorted by what it is waiting for: "As a Genin: The Mission Desk, The Border." */
const Later = ({ menu }) => { const l = menu.flatMap((g) => g.l).filter((x) => x.dis), whys = [...new Set(l.map((x) => x.dis))]; return l.length ? <div className="mn-later"><p>Not open yet</p>{whys.map((w) => <p key={w}><b>{cap(w)}:</b> {l.filter((x) => x.dis === w).map((x) => x.n).join(", ")}</p>)}</div> : null; };

/* the drop-downs. Pointing at a category opens its menu after a moment, and the next one at once; pressing it goes to its page.
   They close when the pointer leaves, with Escape, and with every choice */
export function Drops({ game, d, forget }) {
  const [at, setAt] = useState(null), box = useRef(null), open = useRef(null), t = useRef(0), quiet = useRef(null), [pos, setPos] = useState(null); open.current = at;
  const shut = () => { clearTimeout(t.current); setAt(null); };
  useEffect(() => {
    const find = (e) => e.target.closest && e.target.closest("[data-drop]"), show = (el, foc) => { clearTimeout(t.current); setAt({ k: el.dataset.drop, el, foc }); };
    const over = (e) => { if (e.pointerType === "touch") return; const el = find(e); if (el) { if (quiet.current === el) return; quiet.current = null; if (open.current && open.current.k === el.dataset.drop) { clearTimeout(t.current); return; } if (el.dataset.press) { if (open.current) { clearTimeout(t.current); t.current = setTimeout(shut, 240); } return; } clearTimeout(t.current); t.current = setTimeout(() => show(el), open.current ? 70 : 280); return; } quiet.current = null; if (box.current && box.current.contains(e.target)) { clearTimeout(t.current); return; } if (e.target.closest("[data-tip]")) return; clearTimeout(t.current); if (open.current) t.current = setTimeout(shut, 260); };
    const click = (e) => { const el = find(e); if (el && el.dataset.press) { e.stopPropagation(); e.preventDefault(); if (open.current && open.current.k === el.dataset.drop) shut(); else show(el, e.detail === 0); return; } if (el) { quiet.current = el; shut(); return; } if (open.current && !(box.current && box.current.contains(e.target)) && !e.target.closest("[data-tip]")) shut(); };
    const key = (e) => { const el = find(e); if (el && e.key === "ArrowDown") { e.preventDefault(); show(el, true); return; } if (!open.current) return; if (e.key === "Escape") { e.stopPropagation(); const b = open.current.el; shut(); if (b && b.focus) b.focus(); return; }
      if (box.current && box.current.contains(e.target) && /^Arrow/.test(e.key)) { const l = [...box.current.querySelectorAll("button")], i = l.indexOf(e.target), n = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : i - 1; e.preventDefault(); if (l[n]) l[n].focus(); } };
    document.addEventListener("pointerover", over); document.addEventListener("click", click, true); document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("pointerover", over); document.removeEventListener("click", click, true); document.removeEventListener("keydown", key, true); clearTimeout(t.current); };
  }, []);
  useEffect(() => { shut(); }, [forget]); // eslint-disable-line
  useLayoutEffect(() => { if (!at || !box.current) { setPos(null); return; } const r = at.el.getBoundingClientRect(), b = box.current.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, S = FRONT.skin;
    setPos([Math.max(12, Math.min(r.left, W - b.width - 14)), r.top > H / 2 ? r.top - b.height - 8 : r.bottom + (7)]);
    if (at.foc) { const f = box.current.querySelector("button"); if (f) f.focus(); } }, [at]);
  if (!at) return null; const pick = (f) => () => { shut(); f(); }, style = { left: pos ? pos[0] : 0, top: pos ? pos[1] : -9999, visibility: pos ? "visible" : "hidden" };
  if (at.k.startsWith("time:")) { const k = at.k.slice(5), n = timeOf(game.c)[k], l = forTime(game, k); return createPortal(<div ref={box} className="nx-menu is-time" data-menu={at.k} style={style}><h3>{TIME[k][0]}: {n || "none"} left</h3>{!l.length && <p className="nx-dim">Nothing special needs it right now.</p>}{l.slice(0, 6).map((x) => <button key={x.id} type="button" className="mn-i" data-menu-item={x.id} onClick={pick(x.go)}><b>{x.n}</b><span>{x.d}</span></button>)}{l.length > 6 && <button type="button" className="nx-a" onClick={pick(() => game.setModal(at.k))}>Everything it can go on ({l.length})</button>}</div>, document.body); }
  const menu = menuOf(game, d, at.k), now = nowOf(game, d, at.k, menu);
  return createPortal(<div ref={box} className="nx-menu" data-menu={at.k} style={style}>{now.length > 0 && <div className="mn-now">{now.slice(0, 4).map((x) => <button key={x.id} type="button" onClick={pick(x.on)}><b>{x.n}</b><span>{x.d}</span></button>)}</div>}
    <div className="mn-g" data-cols={menu.length}>{menu.filter((g) => g.l.some((x) => !x.dis)).map((g) => <section key={g.t}><h3>{g.t}</h3>{g.l.filter((x) => !x.dis).map((x) => <button key={x.id} type="button" className="mn-i" data-menu-item={x.id} aria-current={game.dest === at.k && isHere(game, x) ? "true" : undefined} onClick={pick(x.on)}><b>{x.n}</b><span>{x.d}</span></button>)}</section>)}</div><Later menu={menu} /></div>, document.body);
}
