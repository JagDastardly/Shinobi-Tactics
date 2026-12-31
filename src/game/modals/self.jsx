/* Traits and skills: how they are shown everywhere, and how a limit is broken through */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { P, STAT_KEYS, power, rankAsks } from "../core/helpers.js";
import { GRADES, grade, gradeIdx } from "../core/grades.js";
import { atWall, breakWall, fading, guidance, guides, openTo, paceWord, potential, wallCost, tooYoung, oldEnough } from "../core/growth.js";
import { APT, TRAITS } from "../data/gifts.js";
import { DEEDS, LV, rarityOf } from "../systems/nature.js";
import { ON, glass } from "../ui/art.jsx";
import { Gr, GradeBar } from "../ui/grade.jsx";

const LINES = { nin: "You tried a technique that had always failed, and this time it worked.", tai: "You hit the training post harder than you ever had, and it broke.", gen: "You put an illusion on somebody who had always seen through yours.", cha: "You used all of your chakra, and found that there was more.", con: "You walked up a wall without thinking about your feet.", spd: "You caught something that you had always been too slow for.", str: "You moved a rock that nobody in your street can move alone.", int: "You understood something that you had read ten times before." };
export function breakThrough(game, k) { game.commit((c, L) => { const r = breakWall(c, k); if (r) P(L, LINES[k] + " " + STAT_KEYS.find((x) => x[0] === k)[1] + " can grow to " + r.to + " now.", "e"); }); }
export const readyWalls = (c) => STAT_KEYS.filter(([k]) => atWall(c, k) && !tooYoung(c, k) && wallCost(c, k) <= ((c.bt || {}).n || 0)).length;

/* a trait in one word, with its color, a mark for anybody who cannot tell the colors apart, and how strong it is */
const MARK = { gift: ["\u25b2", "Gift"], flaw: ["\u25bc", "Flaw"], mixed: ["\u25c6", "Mixed"], temper: ["\u25cf", "Temperament"], broken: ["\u2715", "Broken Way"] };
export const traitKind = (id) => { const D = TRAITS[id]; return D.temper ? "temper" : D.broken ? "broken" : D.kind; };
export const traitTone = (id) => { const k = traitKind(id); return k === "flaw" || k === "broken" ? T.bad : k === "gift" ? T.good : k === "temper" ? T.gold : T.epic; };
export const traitSay = (id, lv) => TRAITS[id].say || fxWords(TRAITS[id].fx[lv === undefined ? 1 : lv]);
export const traitNote = (t) => (TRAITS[t.id].temper || TRAITS[t.id].broken ? null : (t.xp || 0) >= 2 ? (TRAITS[t.id].kind === "flaw" ? "It has become better in the last years." : "It has become stronger in the last years.") : (t.xp || 0) <= -2 ? (TRAITS[t.id].kind === "flaw" ? "It has become worse in the last years." : "It has become weaker in the last years.") : null);
export function TraitChip({ t }) {
  const D = TRAITS[t.id], tone = traitTone(t.id), k = traitKind(t.id); const lv = k === "temper" || k === "broken" ? "" : ", " + LV[D.kind][t.lv];
  return <span className="tc-chip" data-trait-chip={t.id} tabIndex={0} data-hint={D.n + " \u00b7 " + MARK[k][1] + lv + "|" + traitSay(t.id, t.lv) + " " + D.d} style={{ border: "1px solid " + tone + "99", color: T.text, background: tone + "1c" }}><i aria-hidden style={{ color: tone }}>{MARK[k][0]}</i>{D.n}</span>;
}
/* the numbers, for whoever wants them */
export function fxNums(f) {
  const o = [], sg = (n) => (n > 0 ? "+" : "\u2212") + Math.abs(n); Object.entries(f.pot || {}).forEach(([k, n]) => n && o.push((k === "all" ? "Every skill" : N[k]) + " comes naturally " + sg(n) + " further")); Object.entries(f.learn || {}).forEach(([k, n]) => n && o.push((k === "all" ? "All training" : N[k] + " training") + " " + sg(Math.round(n * 100)) + "%"));
  [["study", "Learning techniques", 100], ["bond", "Bonds grow", 1], ["pay", "Pay for work", 1]].forEach(([k, w, m]) => f[k] && o.push(w + " " + sg(Math.round(f[k] * m)) + "%")); [["hp", "Battle HP"], ["ck", "Chakra"], ["atk", "Attack"], ["def", "Defense"], ["nin", "Ninjutsu"], ["gen", "Genjutsu"], ["eva", "Dodging"], ["poise", "Composure"], ["read", "Reading people"], ["heal", "Health each year"]].forEach(([k, w]) => typeof f[k] === "number" && f[k] && o.push(w + " " + sg(f[k])));
  if (f.shun) o.push("Standing " + sg(-f.shun) + " each year"); if (f.luck) o.push(f.luck > 0 ? "Luck leans your way" : "Luck leans against you"); if (f.bear) o.push("Room for one more rare power"); if (f.pure) o.push("Techniques of your release +" + f.pure + "%"); if (f.dull) o.push("Techniques with a release \u2212" + f.dull + "%"); if (f.rel) o.push("One more release can be learned, and a try works 15 times in 100 more often"); return o;
}
const FROM = { birth: "You were born with it.", family: "It runs in the family.", other: "It came from your other parent.", temper: "You chose it at four.", second: "It showed when you were growing up.", life: "Life gave it to you.", raising: "It is how you were brought up.", nindo: "It is what breaking your word left behind." };
/* name, then what it does, then the flavor. more: the numbers and where it came from, one press away */
export function TraitCard({ id, lv, note, on, off, onClick, right, more, from }) {
  const D = TRAITS[id]; const k = traitKind(id), tone = traitTone(id), at = lv === undefined ? 1 : lv; const Tag = onClick ? "button" : "div"; const flat = D.temper || D.broken; const [open, setOpen] = useState(false);
  return <Tag className="tr-card" data-trait-card={id} {...(onClick ? { onClick, "aria-pressed": !!on, "data-trait": id, "aria-disabled": !!off } : {})} style={{ border: "1px solid " + (on ? tone : T.line), borderLeft: "3px solid " + tone, background: on ? tone + "22" : T.panel, color: T.text, opacity: off && !on ? 0.5 : 1 }}>
    <span className="tr-h"><b style={{ fontFamily: SERIF }}>{D.n} <i className="tr-k" style={{ color: tone }}>{MARK[k][0]} {MARK[k][1]}</i></b>{right !== undefined ? <span style={{ color: tone }}>{right}</span> : lv === undefined || flat ? null : <span className="tr-pips" aria-label={LV[D.kind][lv]}>{[0, 1, 2].map((i) => <i key={i} style={{ background: i <= lv ? tone : "transparent", borderColor: tone }} />)}</span>}{more && <button className="tr-more" aria-expanded={open} aria-label={(open ? "Hide" : "Show") + " the exact effect of " + D.n} onClick={() => setOpen(!open)} style={{ color: T.gold }}>{open ? "Less" : "Details"}</button>}</span>
    <span style={{ color: T.text }}>{traitSay(id, at)}</span>{note && <span style={{ color: off ? T.gold : T.soft }}>{note}</span>}<span style={{ color: T.dim, fontFamily: SERIF, fontStyle: "italic" }}>{D.d}</span>
    {more && open && <ul className="tr-num" style={{ color: T.soft }}>{fxNums(D.fx[at]).map((x) => <li key={x}>{x}</li>)}{from && <li>{FROM[from]}</li>}{rarityOf(id) && <li>At birth: {rarityOf(id).toLowerCase()}</li>}{D.turns && <li>Overcome it, and it leaves {TRAITS[D.turns].n} behind</li>}</ul>}
  </Tag>;
}
const N = Object.fromEntries(STAT_KEYS); const much = (n, a, b) => (Math.abs(n) >= b ? "much " : Math.abs(n) >= a ? "" : "a little ");
export function fxWords(f) {
  const o = []; if (!f) return ""; Object.entries(f.pot || {}).forEach(([k, n]) => n && o.push((k === "all" ? "Everything" : N[k]) + " comes " + much(n, 9, 18) + (n > 0 ? "more easily" : "harder")));
  Object.entries(f.learn || {}).forEach(([k, n]) => n && o.push((k === "all" ? "all training" : N[k] + " training") + " " + much(n, 0.12, 0.3) + (n > 0 ? "faster" : "slower")));
  if (f.study) o.push("techniques learned " + much(f.study, 0.15, 0.45) + (f.study > 0 ? "faster" : "slower")); if (f.bear) o.push("room for one more power"); if (f.fate) o.push("the rarest things may open"); if (f.luck) o.push(f.luck > 0 ? "luck leans your way" : "luck leans the other way");
  [["hp", "health in a fight"], ["ck", "chakra in a fight"], ["poise", "composure"], ["atk", "attack"], ["def", "defense"], ["nin", "ninjutsu power"], ["gen", "genjutsu power"], ["eva", "dodging"], ["read", "reading people"]].forEach(([k, w]) => { if (typeof f[k] === "number" && f[k]) o.push((f[k] > 0 ? "more " : "less ") + w); });
  if (f.heal) o.push(f.heal > 0 ? "heals well" : "health slips every year"); if (f.shun) o.push(f.shun > 0 ? "standing slips every year" : "standing grows by itself"); if (f.late) o.push("slow before twenty, quick after"); if (f.raise) o.push("good with students"); if (f.bond) o.push(f.bond > 0 ? "people come around to you sooner" : "slower to get close to people"); if (f.pay) o.push(f.pay > 0 ? "better paid" : "money does not stay with you"); if (f.pure) o.push("techniques of your one release hit harder"); if (f.dull) o.push("techniques with a release hit less hard"); if (f.rel) o.push("one more release can be learned, and sooner"); const t = o.join(", "); return t.charAt(0).toUpperCase() + t.slice(1) + ".";
}

/* the list says what has happened; this says what to do */
const EARN_BY = { genin: "Become a Genin", chunin: "Become a Chunin", jonin: "Become a Jonin", elite: "Reach the rank below Kage", kage: "Become Kage", mis: "Complete # missions", srank: "Complete # S-rank missions", win: "Win # fights", upset: "Beat # opponents at your level or above", name: "Defeat # famous shinobi", brink: "Win # fights at the edge of death", war: "Serve a year at war", war5: "Serve five years at war", loss: "Lose somebody who mattered, and carry on", bond: "Have # close bonds", student: "See a student through to standing on their own", jutsu: "Know # techniques", infamy: "Reach # infamy", age: "Live to #", self: "Overcome # of your flaws", stair: "Reach step 10 of the Stair", stair25: "Reach step 25 of the Stair", plot: "Buy land of your own", founder: "Found a clan", clanwar: "Win a clan war, fighting in front", saved: "Save a clan the histories say was lost", raised: "Teach a child until they become a Genin", married: "Stay married for twenty years", oath: "Keep a promise to a parent", late: "Win three fights after forty", react: "Set off 15 reactions between natures", way: "Finish your Ambition" };
export const toEarn = (id) => { if (EARN_BY[id]) return EARN_BY[id]; const m = id.match(/^([a-z]+)(\d+)$/); const t = m && EARN_BY[m[1]]; return t ? t.replace("#", m[2]).replace(/\b1 (missions|S-rank missions|fights|opponents|close bonds)/, (x, w) => "1 " + w.replace(/s$/, "")).replace("1 of your flaws", "one of your flaws") : null; };

/* what the next letter of overall power asks for, in words */
const N8 = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"];
export function rankLine(c) {
  const R = rankAsks(c), at = gradeIdx(power(c)), next = at + 1; if (next >= GRADES.length) return "There is no higher grade."; if (!R || gradeIdx(R.at) > next) return "For " + GRADES[next][0] + ", keep raising your best skills.";
  return "For " + GRADES[next][0] + " you need " + R.lack.map(([m, have, need]) => N8[need] + (need === 1 ? " skill" : " skills") + " at " + grade(m) + " or better, and have " + N8[Math.min(8, have)]).join("; and ") + "." + (R.great ? " Your great power counts as one." : "");
}
/* who is making you better, and what would help more */
function Guides({ c }) {
  const g = guides(c), all = Math.min(1, guidance(c)), none = !c.clan || c.clan === "Civilian-born", tips = [];
  if (!g.some(([n]) => c.sensei && n === c.sensei.name) && c.sensei && c.sensei.alive !== false) tips.push("get closer to " + c.sensei.name); if (!c.master) tips.push("find a master"); if (c.myClan) tips.push("build up your clan"); else if (!none) tips.push("rise in the clan"); else if (c.age >= 18) tips.push("found a clan, or marry into one");
  return <div className="self-stat" data-guides={Math.round(all * 100)} style={{ border: "1px solid " + T.line, background: T.panel }}><div className="flex justify-between items-baseline"><b style={{ fontSize: 14 }}>Teachers and clan</b><span style={{ color: T.gold, fontSize: 13 }}>{all >= 0.85 ? "The best there is" : all >= 0.5 ? "Well taught" : all >= 0.2 ? "Some help" : g.length ? "Very little help" : "On your own"}</span></div>
    <span style={{ display: "block", height: 6, borderRadius: "var(--rad, 9px)", background: T.line, overflow: "hidden", margin: "6px 0" }}><i style={{ display: "block", height: "100%", width: Math.round(all * 100) + "%", background: T.gold }} /></span>
    <span style={{ color: T.soft, fontSize: 13 }}>{g.length ? "Every skill grows faster because of " + g.map((x) => x[0]).join(", ").replace(/^The /, "the ").replace(/, The /g, ", the ") + "." : "Nobody is teaching you, so everything grows slowly."}{tips.length && all < 0.85 ? " To grow faster: " + tips.join(", ") + "." : ""}</span></div>;
}

/* a trait that raises or lowers this one skill, by name, so that the two pages never seem to disagree */
const helped = (c, k) => { const on = (s) => (c.traits || []).filter((t) => { const f = TRAITS[t.id] && TRAITS[t.id].fx[t.lv]; const n = f ? ((f.learn || {})[k] || 0) * 40 + ((f.pot || {})[k] || 0) : 0; return s > 0 ? n > 0 : n < 0; }).map((t) => TRAITS[t.id].n); const a = on(1), b = on(-1); return (a.length ? ", raised by " + a.join(" and ") : "") + (b.length ? (a.length ? "," : ",") + " lowered by " + b.join(" and ") : ""); };
/* the eight skills, what limits them, and what would lift the limit */
export function Skills({ game }) {
  const { c } = game; const B = c.bt || {}, n = B.n || 0;
  const next = DEEDS.filter(([id, , , ok]) => { if ((B.done || {})[id]) return false; try { return !ok(c); } catch (e) { return false; } }).filter(([id], i, a) => a.findIndex((q) => q[0].replace(/\d+$/, "") === id.replace(/\d+$/, "")) === i && !(c.rogue && /^(chunin|jonin|elite|kage)$/.test(id)) && !(!c.rogue && /^infamy/.test(id))).slice(0, 7);
  return <>
    <div className="self-stat mb-2" data-overall={power(c)} style={{ border: "1px solid " + T.line, background: T.panel }}><div className="flex justify-between items-baseline"><b data-term="power" tabIndex={0} style={{ fontSize: 15 }}>Overall power</b><Gr n={power(c)} size={26} /></div><span style={{ color: T.soft, fontSize: 13 }}>{rankLine(c)}</span></div>
    <div className="p-3 self-top" style={{ ...glass(T.gold) }} data-term="breakthrough" tabIndex={0}><b style={{ fontFamily: SERIF, fontSize: 30, color: T.gold, lineHeight: 1 }}>{n}</b><div><b>{n === 1 ? "Breakthrough" : "Breakthroughs"} to spend</b><p style={{ color: T.soft, fontSize: 13.5 }}>Training takes a skill to the limit of its grade. A breakthrough takes it past.</p></div></div>
    <p className="ch-note gr-key" style={{ color: T.dim }}><i style={{ background: T.soft }} /> the limit of the grade you have reached. <em style={{ borderBottomColor: T.soft }} /> how far it comes naturally.</p>
    <div className="self-stats">{STAT_KEYS.map(([k, l]) => { const at = atWall(c, k), cost = wallCost(c, k), pot = potential(c, k), top = openTo(c, k) >= GRADES.length - 1, to = GRADES[Math.min(GRADES.length - 1, openTo(c, k) + 1)][0]; const past = c.stats[k] > pot; return (
      <div key={k} className="self-stat" data-wall={k} style={{ border: "1px solid " + (at ? T.gold + "88" : T.line), background: T.panel }}>
        <div className="flex justify-between items-baseline"><b data-stat={k} tabIndex={0} style={{ fontSize: 14 }}>{l}</b><Gr n={c.stats[k]} size={24} /></div>
        <GradeBar c={c} k={k} tall />
        <span style={{ color: T.soft, fontSize: 12.5 }}>{APT[Math.max(-1, Math.min(3, (c.apt || {})[k] || 0))][0]} aptitude{helped(c, k)}. {fading(c, k) ? "Past its prime, and slipping" + (((c.yr || {}).t || {})[k] >= 3 ? ", though training is holding it. " : ". Training slows that. ") : at ? "" : paceWord(c, k) + ". "}{past ? "Already past your natural level, so it grows slowly." : "Your natural level is " + grade(pot) + "."}</span>
        {c.age < 4 ? <span style={{ color: T.dim, fontSize: 12.5 }}>You can train it from the age of four.</span> : tooYoung(c, k) && !top ? <span data-young={k} style={{ color: T.gold, fontSize: 12.5 }}>You cannot get any better at it at the age of {c.age}. If you train it all the same, half of that is saved for you until you are {oldEnough(c, k)}.</span> : at && !top ? <button onClick={() => breakThrough(game, k)} disabled={n < cost} className="self-go" style={{ background: n >= cost ? T.gold : "transparent", color: n >= cost ? ON() : T.dim, border: "1px solid " + (n >= cost ? T.gold : T.line) }}>Break through to {to}<span>{!cost ? "Free, as long as you are young" : n >= cost ? "Costs " + cost : "Needs " + cost + ", and you have " + n}</span></button> : <span style={{ color: T.dim, fontSize: 12 }}>{top ? "Nothing limits this anymore." : "Limit: the top of " + GRADES[openTo(c, k)][0] + (openTo(c, k) >= 2 ? ". You will need " + cost + (cost === 1 ? " breakthrough" : " breakthroughs") + " to pass it, and have " + n + "." : ". School lifts it.")}</span>}
      </div>); })}</div>
    <Guides c={c} />
    <details className="sp-later" data-next open={c.rank >= 2}><summary style={{ color: T.soft }}>How to Earn Breakthroughs</summary><ul className="self-next" style={{ color: T.soft }}>{next.map(([id, pay, say]) => <li key={id}><span>{toEarn(id) || say}</span><b style={{ color: T.gold }}>+{pay}</b></li>)}</ul></details>
  </>;
}
