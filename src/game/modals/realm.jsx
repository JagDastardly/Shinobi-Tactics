/* The clans: who is rising, who is going, what they think of yours, the law between them, and the wars it allows */
import React, { useState } from "react";
import { SERIF, T } from "../core/theme.js";
import { clanGone, eraOf } from "../data/shinobi.js";
import { PEACE } from "../data/realm.js";
import { REL_WORDS, clanRelOf } from "../world/chronicle.js";
import { headOf } from "../world/village.js";
import { cap } from "../world/kagelines.js";
import { vName2 } from "../world/incidents.js";
import { COURT, TERMS, allyOf, clanAt, course, courtBlock, foeLevel, homeOf, lawAt, lawOdds, mineOf, outlawed, peaceOdds, raidBlock, realm, termOpen, warBlock, wordFor } from "../clans/realm.js";
import { grade } from "../core/grades.js";
import { glass } from "../ui/art.jsx";
import { Modal } from "../ui/pieces.jsx";

const tone = (w) => ({ thriving: T.good, strong: T.good, steady: T.text, waning: T.gold, scattered: T.bad, "wiped out": T.dim }[w]);
const feel = (n) => (n >= 60 ? "Would do anything for you" : n >= 30 ? "Fond of you" : n >= 10 ? "Friendly" : n > -10 ? "Nothing either way" : n > -30 ? "Cold" : n > -55 ? "Hostile" : "Would like you dead");
const Meter = ({ v, col }) => <span className="rl-meter" aria-hidden style={{ background: T.ink }}><i style={{ width: Math.max(2, v) + "%", background: col }} /></span>;
const Act = ({ t, s, on, off, col, id }) => <button data-act={id} className="rl-act" disabled={!!off} onClick={on} style={{ border: "1px solid " + (off ? T.line : col || T.line), background: T.panel, color: off ? T.dim : T.text }}><b>{t}</b><span style={{ color: off ? T.gold : T.soft }}>{off || s}</span></button>;

function War({ game }) {
  const { c, clanDo, clanRaid } = game, w = c.clanWar, no = c.actions < 1 ? "No actions left this year" : null, s = Math.round(w.score), ally = allyOf(c);
  return <div className="p-4 mb-4" data-clanwar style={{ ...glass(T.blood) }}>
    <b style={{ fontFamily: SERIF, fontSize: 22 }}>War with the {w.foe}</b><p style={{ color: T.soft, fontFamily: SERIF, margin: "4px 0 10px" }}>Since {w.y}. {s >= 60 ? "They are asking what you want." : s >= 20 ? "It is going your way." : s > -20 ? "Nobody is winning." : s > -45 ? "It is going their way." : "One more bad season and they will be writing the terms."} {ally ? "The " + ally + " are with you." : ""}{w.out ? " The tower is with them." : ""}</p>
    <div className="rl-score" role="img" aria-label={"Score " + s + ", from minus 100 to 100"} style={{ background: T.ink }}><i style={{ left: (s >= 0 ? 50 : 50 + s / 2) + "%", width: Math.abs(s) / 2 + "%", background: s >= 0 ? T.good : T.bad }} /><u style={{ background: T.text }} /></div>
    <div className="rl-kv"><span style={{ color: T.dim }}>Their walls</span><Meter v={w.walls} col={T.blood} /></div>
    <div className="rl-acts"><Act id="raid" t="Raid their compound" s={"A battle at their gate. They are about " + grade(foeLevel(c)) + "."} off={raidBlock(c) || no} col={T.blood} on={clanRaid} /><Act id="sue" t="Offer peace" s={"As things stand, " + peaceOdds(c) + "%."} off={no} on={() => clanDo("sue")} />{Object.keys(TERMS).map((k) => <Act key={k} id={"term-" + k} t={TERMS[k].n} s={TERMS[k].d(c)} col={T.gold} off={termOpen(c, k) ? null : "When you are winning by " + (TERMS[k].need || 60)} on={() => clanDo("terms", k)} />)}</div>
  </div>;
}
function Law({ game }) {
  const { c, clanDo } = game, lv = lawAt(c), l = realm(c).law[c.village], no = c.rogue ? "Nobody in the tower is reading your letters" : c.actions < 1 ? "No actions left this year" : null; if (eraOf(c).hideVillages) return <p style={{ color: T.soft, fontFamily: SERIF }} className="mb-3">There are no villages yet, and no law but what a clan can hold.</p>;
  return <div className="p-4 mb-4" style={{ ...glass(T.gold) }} data-clanlaw={lv}><div className="cp-stages" style={{ marginTop: 0 }}>{PEACE.map((p, i) => <span key={p.n} style={{ background: i <= lv ? T.gold + "26" : "transparent", border: "1px solid " + (i === lv ? T.gold : T.line), color: i <= lv ? T.text : T.dim }}>{p.n}</span>)}</div><p style={{ fontFamily: SERIF, color: T.soft }}>{PEACE[lv].d}{l && l.by ? " Set by " + l.by + " in " + l.since + "." : ""}</p>
    <div className="rl-acts"><Act id="law-up" t="Tighten it" s={lv < 3 ? "To “" + PEACE[lv + 1].n + "”. " + lawOdds(c) + "% to pass. Strong clans will resent it." : ""} off={lv >= 3 ? "It cannot go further" : no} on={() => clanDo("law", 1)} /><Act id="law-down" t="Loosen it" s={lv > 0 ? "To “" + PEACE[lv - 1].n + "”. " + lawOdds(c) + "% to pass. Weak clans will be afraid." : ""} off={lv <= 0 ? "There is nothing left to loosen" : no} on={() => clanDo("law", -1)} /></div></div>;
}
function Clan({ game, n, open, toggle }) {
  const { c, clanDo } = game, k = clanAt(c, n), w = wordFor(c, n), gone = clanGone(c, n) || k.p < 7, me = mineOf(c), r = me && clanRelOf(c, me, n), why = course(c, n)[2], no = c.actions < 1 ? "No actions left this year" : null, wb = me ? warBlock(c, n) : null;
  return <div className="rl-clan" data-clan={n} style={{ background: T.panel, border: "1px solid " + (open ? T.gold : T.line) }}><button aria-expanded={open} onClick={toggle} style={{ color: T.text }}><b style={{ fontFamily: SERIF }}>{n}</b><span style={{ color: tone(w) }}>{cap(w)}</span><span style={{ color: T.dim }}>{r ? cap(REL_WORDS[r.kind]) : gone ? "" : me ? feel(k.op) : ""}</span></button>
    {open && <div className="rl-in">{!gone && <div className="rl-kv"><span style={{ color: T.dim }}>Prosperity</span><Meter v={k.p} col={tone(w)} /></div>}<p style={{ fontFamily: SERIF, color: T.soft }}>{gone ? "There is nobody left to write to." : "Led by " + headOf(c, n) + "."} {why || ""} {r ? "You are " + REL_WORDS[r.kind] + ": " + r.why + "." : ""}{(k.off || 0) >= 10 ? " They stand better than anybody expected." : (k.off || 0) <= -10 ? " They have had a bad few years." : ""}</p>
      {!gone && me && <div className="rl-acts">{Object.keys(COURT).filter((q) => q !== "mend" || (r && ["feud", "rivalry"].includes(r.kind))).map((q) => <Act key={q} id={q} t={COURT[q].n} s={COURT[q].d(c)} off={courtBlock(c, n, q) || no} on={() => clanDo("court", n, q)} />)}<Act id="declare" t={outlawed(c, n) ? "Go to war anyway" : "Declare a clan war"} s={outlawed(c, n) ? "It is forbidden. You would be an outlaw, and the tower would fight for them." : "Raids on both compounds until somebody signs."} col={T.blood} off={wb || no} on={() => clanDo("declare", n)} /></div>}{!gone && !me && <p style={{ color: T.dim, fontSize: 13 }}>You have no clan, so there is nobody for them to talk to.</p>}</div>}</div>;
}
function Realm({ game }) {
  const { c, setModal } = game, [open, setOpen] = useState(c.clanWar ? c.clanWar.foe : null), R = realm(c), me = mineOf(c), all = Object.keys(R.k).filter((n) => n !== c.clan), here = all.filter((n) => homeOf(n) === c.village), away = all.filter((n) => homeOf(n) !== c.village), by = (a, b) => R.k[b].p - R.k[a].p;
  const list = (t, l) => l.length > 0 && <><div className="gf-lab"><b style={{ color: T.text }}>{t}</b></div><div className="rl-list">{l.sort(by).map((n) => <Clan key={n} game={game} n={n} open={open === n} toggle={() => setOpen(open === n ? null : n)} />)}</div></>;
  return <Modal wide title="CLAN RELATIONS" accent={T.gold} onClose={() => setModal(null)}>
    {me && R.k[me] && <div className="rl-me"><span style={{ fontFamily: SERIF, fontSize: 20 }}>The {me}, yours</span><b style={{ color: tone(wordFor(c, me)) }}>{cap(stateWord(c, me))}</b><Meter v={R.k[me].p} col={tone(wordFor(c, me)) || T.gold} /></div>}
    {c.clanWar && <War game={game} />}<Law game={game} />{list(eraOf(c).hideVillages ? "In this country" : "In " + vName2(c.village), here)}{list("Everywhere else", away)}
  </Modal>;
}
const stateWord = (c, n) => wordFor(c, n);
export function realmModal(game) { return game.modal === "realm" && game.c ? <Realm game={game} /> : null; }
