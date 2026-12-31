/* The Clan tab of the Character page: everything about your clan in one place. What you need this year is open; everything that
   used to be a window of its own is folded below it. Built from systems/keep.js, goals.js and watched.js */
import { early } from "../core/oldwords.js";
import React, { useState } from "react";
import { giftOf } from "../combat/clanGifts.js";
import { TREES } from "../data/trees.js";
import { SERIF, T, inkOf } from "../core/theme.js";
import { cl, money } from "../core/helpers.js";
import { WAYS } from "../data/goals.js";
import { bornClan } from "../clans/ladder.js";
import { KEEPS, acts, defOf, doAct, kindFor, nameOf, oneOf } from "../systems/keep.js";
import { ageOfDog, dogOf, speciesOf, S } from "../systems/keeps/dog.js";
import { STEPS as ROOMS_TO, TRADES, onStreet } from "../systems/street.js";
import { chanceNow, chooseWay, farOf, goalOf, hasClan, pointBlock, pointGoal, stepBlock, stepOf, workGoal } from "../systems/goals.js";
import { STEPS, reasons, visit, visitBlock } from "../systems/watched.js";
import { sworn } from "../systems/keeps/oath.js";
import { CLANS } from "../data/villages.js";
import { ClanMark, DYE } from "../ui/clanMarks.jsx";
import { ON, glass } from "../ui/art.jsx";
import { AnimalPic } from "../ui/animalPic.jsx";
import { Crest } from "../ui/compoundArt.jsx";
import "../ui/figures.js";
import { InTab } from "../ui/pieces.jsx";
import { ClanBlood, ClanPeople, Compound, LandOrFound, Strengths } from "./clan.jsx";
import { folkOf, inClan } from "../core/clanfolk.js";
import { clanList } from "../systems/clanlife.js";
import { ClanFolk } from "./clanfolk.jsx";
import { myclanModal, myclanModal2 } from "./people.jsx";
import { realmModal } from "./realm.jsx";
import { feudsModal } from "./feuds.jsx";
import { FamilyTree } from "./familyTree.jsx";
import { firstName } from "../core/text.js";

const F = (n) => firstName(n || ""); const COST = { own: "1 Training action", people: "1 People action", duty: "1 Duty action" };
/* a life with no clan: the five steps, and who is in them */
function Street({ c }) {
  if (!onStreet(c)) return null; const s = c.street || { step: 0, seen: {}, helped: 0 }, W = TRADES[s.trade], who = ((c.folk || {}).list || []).find((f) => f.id === s.who), at = Math.min(4, s.step);
  const got = [who ? who.name + " vouched for you." : s.step > 0 ? "You have a room above the lamp shop." : null, s.teach ? s.teach.n + " teaches you. " + (s.teach.got.length ? "So far: " + s.teach.got.join(", ") + "." : "") : s.step > 1 ? "Nobody came forward." : null, W ? W.n + ". " + W.gives : null, Object.keys(s.seen).length ? "Helped " + ["never", "once", "twice", "three times"][s.helped] + " out of " + Object.keys(s.seen).length + "." : null, s.end ? { found: "You are founding a clan of your own.", in: "You joined the " + s.clan + ".", stay: "You stayed on the street." }[s.end] : null];
  return <Card t="A life with no clan" sub={"Step " + (at + 1) + " of 5"} k="street"><p className="ch-note" style={{ color: T.soft }}>You have no family techniques and nobody who decides for you. Whoever likes you can teach you, whatever clan they are from. The steps come to you by themselves, about one every few years.</p>
    <ol className="cl-street">{ROOMS_TO.map(([n, d, when], i) => { const done = i < s.step || (i === 4 && !!s.end), on = i === at && !done; return <li key={n} data-street={i} aria-current={on ? "step" : undefined} style={{ color: done ? T.text : on ? T.text : T.dim }}><b style={{ color: done ? T.good : on ? T.gold : T.dim }}>{done ? "✓ " : (i + 1) + ". "}{n}</b><span>{got[i] || d + (done ? "" : " Usually " + (when.startsWith("from") ? when : "between " + when.replace(" to ", " and ")) + ".")}</span></li>; })}</ol></Card>;
}

const Card = ({ t, sub, children, tone, k }) => <section className="v13-card ch-card" data-clan-card={k} style={{ ...glass(tone) }}><div className="ch-h"><h2 style={{ color: tone || T.text }}>{t}</h2>{sub && <span style={{ color: T.dim, fontSize: 13 }}>{sub}</span>}</div>{children}</section>;
export const Fold = ({ t, sub, k, children, open }) => { const [on, set] = useState(!!open); return <details className="cl-fold" data-fold={k} open={on} onToggle={(e) => set(e.currentTarget.open)} style={{ borderColor: T.line, background: T.panel }}><summary><b style={{ color: T.text }}>{t}</b><span style={{ color: T.dim }}>{sub}</span></summary>{on && <div className="cl-in">{children}</div>}</details>; };
const Bar = ({ n, col }) => <span className="cl-bar" role="img" aria-label={n + " of 100"} style={{ background: T.line }}><i style={{ width: cl(n) + "%", background: col || T.gold }} /></span>;
const Pips = ({ n, of }) => <span className="tr-pips" role="img" aria-label={n + " of " + (of || 5)}>{Array.from({ length: of || 5 }, (x, i) => <i key={i} style={{ background: i < n ? T.gold : "transparent", borderColor: T.gold }} />)}</span>;

/* one thing that can be done, and the choices that belong to it, which open under it */
function Act({ a, run, main }) {
  const [on, set] = useState(!!(main && a.pick && !a.no && !a.multi && a.pick.length <= 3)), [sel, setSel] = useState([]); const many = a.multi || 1; const chip = [a.cost ? COST[a.cost] : null, a.pay ? money(a.pay) : null].filter(Boolean).join(" · ") || "Free";
  const go = (x) => { set(false); setSel([]); run(a.id, x); }; const flip = (k) => setSel(sel.includes(k) ? sel.filter((q) => q !== k) : sel.concat(k).slice(-many));
  return <div className="cl-act" data-act={a.id} style={{ border: "1px solid " + (on ? T.gold : T.line), background: T.panel }}>
    <button className="cl-act-b" disabled={!!a.no} aria-expanded={a.pick ? on : undefined} onClick={() => (a.pick ? set(!on) : go())} style={{ color: a.no ? T.dim : T.text }}><span><b>{a.n}</b><i style={{ color: T.soft }}>{a.d}</i></span><em style={{ color: a.no ? T.dim : main ? T.gold : T.soft }}>{a.no || chip}</em></button>
    {on && a.pick && !a.no && <div className="cl-pick" role="group" aria-label={a.n}>{a.pick.map((p) => <button key={p.k} data-pick-act={p.k} disabled={!!p.no} aria-pressed={many > 1 ? sel.includes(p.k) : undefined} onClick={() => (many > 1 ? flip(p.k) : go(p.k))} style={{ border: "1px solid " + (sel.includes(p.k) ? T.gold : T.line), background: sel.includes(p.k) ? T.gold + "22" : T.panel2, color: p.no ? T.dim : T.text }}><b>{p.n}</b>{p.d && <span style={{ color: T.soft }}>{p.d}{/[.!?]$/.test(p.d) ? "" : "."}</span>}</button>)}
      {many > 1 && <button className="ch-b is-main" data-do="feast-go" disabled={!sel.length} onClick={() => go(sel)} style={{ background: sel.length ? T.gold : T.panel2, color: sel.length ? ON() : T.dim, border: "1px solid " + T.line }}>{sel.length ? "Invite " + sel.map(F).join(", ") : "Choose up to " + many}</button>}</div>}
  </div>;
}

/* the family, with faces */
/* what goes on in the child that is chosen in the family tree, when they continue after you */
function Tree({ game }) {
  const { c } = game, keep = defOf(c), g = goalOf(c);
  return <FamilyTree game={game} below={(k) => <p className="ch-note" data-inherits style={{ color: T.soft }}>If {k.name} continues after you: {[keep && c.keep && (keep.k === "dog" || keep.k === "animal" ? "a young " + S(c).n + " from the same line" : nameOf(c).charAt(0).toLowerCase() + nameOf(c).slice(1) + ", as you leave " + (keep.k === "trust" ? "it" : "them")), g && g.D ? "the clan's goal, at step " + Math.min(g.D.steps.length, (g.G.step || 0) + 1) + " of " + g.D.steps.length : null, "the house, and part of the money"].filter(Boolean).join("; ")}.</p>} />;
}

/* what the clan keeps */
function Kept({ game }) {
  const { c, commit } = game; const D = defOf(c), k = c.keep, [nm, setNm] = useState(null); if (!D) { const w = KEEPS[kindFor(c)]; return w ? <Card t={nameOf(c, w.k)} k="keep"><p className="ch-note" style={{ color: T.soft }}>It begins when you are {w.from}.</p></Card> : null; }
  const dog = dogOf(c), an = D.k === "dog" || D.k === "animal", sp = an ? S(c) : null; const dark = (v) => (typeof v === "string" && v.startsWith("bar:") ? <><Bar n={+v.slice(4)} /><span className="cl-n" style={{ color: T.soft }}>{v.slice(4)} of 100</span></> : typeof v === "string" && v.startsWith("level:") ? <Pips n={+v.slice(6)} of={Math.max(5, +v.slice(6))} /> : v);
  return <Card t={nameOf(c)} k="keep">
    <div className={an ? "cl-dog" : ""}>{an && dog && <div className="cl-dogp" style={{ background: T.panel2, border: "1px solid " + T.line }}><AnimalPic sp={speciesOf(c)} coat={dog.coat} stage={ageOfDog(c, dog) < 2 ? 0 : ageOfDog(c, dog) >= sp.life - 4 ? 2 : 1} tag={c.clan === "Inuzuka" ? "#a8323a" : "#3b5b7a"} w={170} h={150} label={dog.n + ", a " + dog.coat + " " + sp.n} />{nm === null ? <button className="v13-link" data-do="rename" onClick={() => setNm(dog.n)} style={{ color: T.gold }}>Rename {dog.n}</button> : <form onSubmit={(e) => { e.preventDefault(); const v = nm.trim().slice(0, 16); if (v) commit((x) => { if (dogOf(x)) dogOf(x).n = v; }); setNm(null); }}><input autoFocus value={nm} maxLength={16} aria-label="Name" onChange={(e) => setNm(e.target.value)} style={{ background: T.ink, color: T.text, border: "1px solid " + T.line }} /><button className="ch-b" type="submit" style={{ color: T.text, border: "1px solid " + T.line }}>Save</button></form>}</div>}
      <dl className="cl-kv">{D.show(c).map((r) => r.map((x) => (typeof x === "string" ? early(c, x) : x))).map(([a, v, say], i) => <div key={i}><dt style={{ color: T.soft }}>{a}</dt><dd style={{ color: T.text }}>{dark(v)}{say && <span style={{ display: "block", color: T.soft }}>{say}</span>}</dd></div>)}</dl></div>
    {an && (k.line || []).length > 0 && <Fold t={"Every " + sp.n + " before " + (dog ? dog.n : "now")} sub={k.line.length} k="line"><ul className="cl-line">{k.line.slice().reverse().map((d, i) => <li key={i} style={{ color: T.soft }}><b style={{ color: T.text }}>{d.n}</b>, {d.coat}, {d.b} to {d.d}{d.lv ? ". Best at " + sp.does[["track", "guard", "fight"].indexOf(d.best)].toLowerCase() : ""}{d.of ? ". Young of " + d.of : ""}</li>)}</ul></Fold>}
    {c.oath3 && <p className="ch-note" style={{ color: T.soft }}>You swore the oath of the three clans in {c.oath3.y}. {sworn(c).length ? "With " + sworn(c).map((p) => F(p.name)).join(" or ") + " at your side you can use the Formation of the Three Clans." : "Nobody who swore it with you is left."}</p>}
  </Card>;
}

function Goal({ game }) {
  const { c, commit } = game; const g = goalOf(c); if (!g) return null;
  if (!g.D) return <Card t="The Clan's Goal" k="goal"><p className="ch-note" style={{ color: T.soft }}>What should the {c.clan} be known for? You choose once, for this life and every later one. It takes a family several lives.</p><div className="cl-pick">{Object.entries(WAYS).map(([k, W]) => <button key={k} data-way-goal={k} onClick={() => commit((x, L) => { chooseWay(x, L, k); })} style={{ border: "1px solid " + T.line, background: T.panel2, color: T.text }}><b>{W.n}</b><span style={{ color: T.soft }}>{W.d} It begins with: {W.steps[0].t.charAt(0).toLowerCase() + W.steps[0].t.slice(1)}. You have {W.steps[0].when(c, c.goal || {})[0]}.</span><span style={{ color: T.gold }}>{W.open}</span></button>)}</div></Card>;
  const { D, G } = g, s = stepOf(c), far = farOf(c), no = stepBlock(c), W = s && (s.work || s.odds), ch = chanceNow(c), pt = pointBlock(c);
  return <Card t={D.n} sub={G.done ? "Reached in " + G.done : "Step " + ((G.step || 0) + 1) + " of " + D.steps.length} k="goal"><p className="ch-note" style={{ color: T.soft }}>{D.d}</p>
    <ol className="cl-steps">{D.steps.map((x, i) => { const at = i === (G.step || 0) && !G.done, did = i < (G.step || 0); return <li key={i} data-step={at ? "now" : did ? "done" : "later"} style={{ color: at ? T.text : T.soft }}><i style={{ background: did ? T.gold : "transparent", borderColor: at || did ? T.gold : T.line }} /><span><b>{x.t}</b>{did && G.by && G.by[i] ? <em style={{ color: T.dim }}> {G.by[i] === c.name ? "You" : G.by[i]}</em> : null}{at && <span style={{ display: "block", color: T.soft }}>{x.d}</span>}</span></li>; })}</ol>
    {s && far && far[1] > 1 && <div className="cl-far"><Bar n={(far[0] / Math.max(1, far[1])) * 100} /><span style={{ color: T.dim }}>{far[0]} of {far[1]}</span></div>}
    {W && <div className="ch-acts"><button className="ch-b is-main" data-do="goal" disabled={!!no} onClick={() => commit((x, L) => { workGoal(x, L); })} style={{ background: no ? T.panel2 : T.gold, color: no ? T.dim : ON(), border: "1px solid " + T.line }}>{no || (s.odds ? "Try it: " + ch + "%" : "Work on it") + (W.cost ? " · " + COST[W.cost] : "") + (W.pay ? " · " + money(W.pay) : "")}</button>{!pt && <button className="ch-b" data-do="goal-point" onClick={() => commit((x, L) => { pointGoal(x, L); })} style={{ background: "transparent", color: T.text, border: "1px solid " + T.line }}>Use a legacy point</button>}</div>}
    <p className="ch-note" style={{ color: T.soft }}><b style={{ color: T.gold }}>{G.done ? "You have this now: " : "What you get for it: "}</b>{D.open.charAt(0).toLowerCase() + D.open.slice(1)}</p>
  </Card>;
}

function Eyes({ game }) {
  const { c, commit } = game, w = c.watch; if (!w || !hasClan(c) || c.age < 10) return null; const R = reasons(c).slice(0, 5), h = c.hostage, no = h && visitBlock(c);
  return <Card t={"The clan is " + STEPS[w.step][0].toLowerCase()} k="watch" tone={w.step === 3 ? T.blood : null}><div className="cl-four" role="img" aria-label={"Step " + (w.step + 1) + " of 4"}>{STEPS.map(([n], i) => <span key={n} style={{ borderTop: "4px solid " + (i <= w.step ? (w.step === 3 ? T.blood : T.gold) : T.line), color: i === w.step ? T.text : T.dim }}>{n}</span>)}</div><p className="ch-note" style={{ color: T.soft }}>{STEPS[w.step][1]}{w.bad ? " You have left " + w.bad + (w.bad === 1 ? " warning" : " warnings") + " without a good answer. After three, and three years at Hunted, somebody will attack." : ""}</p>
    {h && <div className="cl-act" data-hostage style={{ border: "1px solid " + T.line, background: T.panel }}><button className="cl-act-b" disabled={!!no} onClick={() => commit((x, L) => { visit(x, L); })} style={{ color: no ? T.dim : T.text }}><span><b>{h.taken ? h.n + " has been taken" : "Visit " + h.n}</b><i style={{ color: T.soft }}>{h.taken ? "A mission to bring " + F(h.n) + " home is at the mission desk." : "Lives with " + h.at + " until " + h.until + ". What " + F(h.n) + " thinks of you depends on whether you come."}</i></span><em style={{ color: T.gold }}>{no || "1 People action"}</em></button></div>}
    <Fold t="Why" sub={R.length ? R[0][0] : "Nothing stands out"} k="why"><dl className="cl-kv">{R.map(([t, n], i) => <div key={i}><dt style={{ color: T.soft }}>{t}</dt><dd style={{ color: n > 0 ? T.bad : T.good }}>{n > 0 ? "draws attention" : "calms people"}</dd></div>)}</dl></Fold>
  </Card>;
}

const Inline = ({ children }) => <InTab.Provider value>{children}</InTab.Provider>;
export function ClanTab({ game }) {
  const { c, commit, accent } = game, mc = c.myClan, born = bornClan(c), run = (id, x) => commit((c2, L) => { doAct(c2, L, id, x); });
  if (!hasClan(c) && c.clan !== "Otsutsuki") return <><Street c={c} /><Inline><LandOrFound game={game} /></Inline></>;
  const markCol = (CLANS.find((x) => x.n === c.clan) || {}).col || accent, list = acts(c), D = defOf(c), head = c.clanHeadIsYou || (mc && (c.clanHeads || {})[mc.name] === c.name) || (mc && !mc.regent) ? "You lead the clan" : mc ? mc.regent + " leads the clan until you are thirty" : c.clanRole ? c.clanRole : "A member of the clan"; const choose = mc && !mc.keep;
  return <div className="cl">
    <section className="v13-card ch-card cl-top" style={{ ...glass(mc ? mc.kg.color : accent) }}><div className="cl-name">{mc ? <Crest id={mc.crest} col={mc.kg.color} size={54} /> : <span className="cl-mark" style={{ color: inkOf(markCol), borderColor: markCol + "88", background: DYE[c.clan] ? "#f7f0dd" : markCol + "1c" }}><ClanMark n={c.clan} size={DYE[c.clan] ? 42 : 36} dye /></span>}<div><h2 style={{ fontFamily: SERIF, color: T.text }}>The {c.clan}</h2><p className="ch-note" style={{ color: T.soft }}>{head}{born ? ". Standing in the clan: " + (c.clanStanding || 0) + " of 100" : ""}{(c.lineage || []).length ? ". " + ((c.lineage || []).length + 1) + " generations that you know of" : ""}</p></div></div>{kindFor(c) && KEEPS[kindFor(c)] && <p style={{ fontFamily: SERIF, color: T.text, fontSize: 16, lineHeight: 1.5 }}>{oneOf(c, kindFor(c))}</p>}</section>
    {giftOf(c) && <section className="v13-card ch-card cl-gift" data-gift={giftOf(c).id} style={{ ...glass(null) }}><div className="ch-h"><h2 style={{ color: T.text }}>{giftOf(c).g.n}</h2><span style={{ color: T.dim }}>In your blood, always active</span></div><p className="ch-note" style={{ color: T.soft }}>{giftOf(c).g.d}{giftOf(c).k < 1 ? " It is not very strong yet. It grows with your rank." : giftOf(c).k > 1 ? " You have mastered it." : ""}</p></section>}
    {TREES[c.clan] && c.age >= 6 && <div className="ch-acts" style={{ margin: "0 0 12px" }}><button className="ch-b is-main" data-do="clantree" onClick={() => game.setModal("trees:" + c.clan)} style={{ background: T.gold, color: ON(), border: "1px solid " + T.gold }}>What the {c.clan} teach</button></div>}
    {c.clan !== "Otsutsuki" && <div className="cl-cols"><div>
      {choose ? <Card t="Choose a Clan Tradition" k="choose"><p className="ch-note" style={{ color: T.soft }}>Every clan has one thing that it hands on. You choose it once, for everybody who comes after you.</p><div className="cl-pick">{[["animal", "Animals", "A dog, a hawk or a cat for everybody in the family. It fights beside you and finds what you cannot."], ["book:cure", "A book of cures", "Medicine that gets better with every page."], ["book:craft", "A book of craft", "Things that nobody else can make, and that sell well."], ["book:seal", "A book of seals", "Seals that people in high places ask for."], ["duty:border", "A post at the border", "Once a year you decide something there, and people come to rely on you."], ["duty:lord", "A post with the daimyo", "The same, at court."], ["table", "A table", "Once a year you invite people, and a feast can end a quarrel."]].map(([k, n, d]) => <button key={k} data-keep-choice={k} onClick={() => commit((x, L) => { const [a, b] = k.split(":"); x.myClan.keep = a; if (b) x.myClan.sub = b; if (a === "animal") x.myClan.animal = "dog"; x.keep = null; const K = KEEPS[a]; x.keep = { k: a, y: x.year, used: null, ...K.make(x) }; L.push({ txt: "You decided what the " + x.clan + " hand on from now on: " + n.charAt(0).toLowerCase() + n.slice(1) + ". You will find it on the clan page every year.", k: "e" }); })} style={{ border: "1px solid " + T.line, background: T.panel2, color: T.text }}><b>{n}</b><span style={{ color: T.soft }}>{d}</span></button>)}</div></Card> : null}
      {D && list.length > 0 && <Card t="This year" k="year" sub={c.keep.used === c.year ? "Decided" : "Nothing decided yet"}>{D.need && <p className="ch-note" style={{ color: c.keep.used === c.year ? T.soft : T.gold }}>{c.keep.used === c.year ? "You have made this year's decision. What is left below can still be done." : typeof D.need === "function" ? D.need(c) : D.need}</p>}{list.slice(0, 4).map((a) => <Act key={a.id} a={a} run={run} main={a.main} />)}{c.keep.used !== c.year && <p className="ch-note" style={{ color: T.soft }}>You can also let the year pass without deciding anything.</p>}</Card>}
      <Goal game={game} /></div><div><Kept game={game} /><Eyes game={game} /><section className="v13-card ch-card" data-clan-card="family" style={{ ...glass(null) }}><Tree game={game} /></section></div></div>}
    <div className="cl-folds"><Inline>
      {born && <Fold t="Your place in the clan" sub={(c.clanRole || "No role yet") + ". What the elders think of you, and its history"} k="ladder">{c.clan === "Otsutsuki" ? myclanModal({ ...game, modal: "myclan" }) : myclanModal2({ ...game, modal: "myclan" })}</Fold>}
      {inClan(c) && folkOf(c).length > 0 && <Fold t="The people" sub={(clanList(c).length + 1) + ""} k="people">{mc ? <ClanPeople game={game} /> : <ClanFolk game={game} />}</Fold>}
      {mc && <Fold t="The bloodline" sub={mc.kg.name} k="blood"><ClanBlood game={game} /></Fold>}
      {c.house && <Fold t="The compound" sub="Buildings, and what each one gives you" k="compound"><Compound game={game} /></Fold>}
      {c.house && <Fold t="Strengths and projects" sub="What the family is good at, its yearly focus, and what it is building" k="strengths"><Strengths game={game} /></Fold>}
      {c.age >= 6 && <Fold t="Clan Relations" sub={c.clanWar ? "At war with the " + c.clanWar.foe : "How the other clans stand"} k="realm">{realmModal({ ...game, modal: "realm" })}</Fold>}
      <Fold t="Family Feuds" sub={(c.vendettas || []).filter((v) => !v.ended).length || "None"} k="feuds">{feudsModal({ ...game, modal: "feuds" })}</Fold>
    </Inline></div>
  </div>;
}
