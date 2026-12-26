/* modals/missions */
import { offerOf, targetById } from "../systems/contract.js";
import { lvlOf } from "../world/calendar.js";
import { Coming } from "./squad.jsx";
import { BeastPicture } from "../ui/fxStage.jsx";
import React from "react";
import { SERIF, T } from "../core/theme.js";
import { BEASTS, VILLAGES } from "../data/villages.js";
import { NAMED, TT, eraOf, rankLabel } from "../data/shinobi.js";
import { ORGS, TERROR, hasDestructive, namedVillage } from "../world/named.js";
import { boardLine } from "../data/lore.js";
import { askedOf } from "../systems/cases.js";
import { startAsked } from "../actions/missions.js";
import { dangerLine } from "../actions/battle.js";
import { SEV_COL, situationOf } from "../world/memory.js";
import { namedTitle, villageExists } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2, there, ledBy } from "../world/incidents.js";
import { ANBU_OPS } from "../data/changelog.js";
import { P, STAT_KEYS, cl, money } from "../core/helpers.js";
import { beastWhere, tailsWord } from "../powers/eyes.js";
import { patrolEnc, patrolOdds } from "../adventure/patrol.js";
import { STRIKE_HOW, akPartnerUp, stNamed, stageLvl, strikeAlive, strikeEscorts, strikeGroups, strikeTargets } from "../adventure/strikes.js";
import { CANON_MISSIONS, RANK_MIN, missionOpen } from "../data/missions.js";
import { Bar, ON, glass } from "../ui/art.jsx";
import { Modal, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";
import { Annexed } from "../ui/annexed.jsx";

export function missionModal(game) {
  const { modal, c, accent, setModal, startCanonMission, startMission, startCrime, ATROCITIES, atrocity } = game;
  return (modal === "mission" && (
    <Modal title={c.rogue ? "CONTRACTS" : "MISSION BOARD"} accent={accent} onClose={() => setModal(null)}>
      <Coming game={game} />
      {!c.rogue && (() => {
        const open2 = CANON_MISSIONS.filter((m) => missionOpen(c, m));
        if (!open2.length) return null;
        return (
          <>
            <div style={{ color: T.gold, letterSpacing: ".22em", fontSize: 12 }} className="mb-1 font-bold">ASSIGNED BY NAME</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              The Kage's office asked for you specifically. These run in stages and the last stage has a name on it.
            </div>
            {open2.map((m) => {
              const locked = c.rank < (RANK_MIN[m.rank] || 2);
              const vil = m.villain && NAMED[m.villain] ? NAMED[m.villain] : null;
              return (
                <Row key={m.id} label={m.rank + "-rank · " + m.t}
                  sub={m.brief + (vil ? " Ends with " + vil.name + "." : "")}
                  right={locked ? "Needs " + rankLabel(c, RANK_MIN[m.rank] || 2) : m.beats.length + " stages"}
                  onClick={() => startCanonMission(m.id)} disabled={locked || c.actions < 1}
                  tone={locked ? null : m.rank === "S" ? T.blood : T.gold} />
              );
            })}
            <div style={{ color: T.dim, letterSpacing: ".22em", fontSize: 12 }} className="mt-4 mb-1 font-bold">STANDING BOARD</div>
          </>
        );
      })()}
      {(() => { const o = offerOf(c); if (!o) return null; const t = targetById(o.id); return <Row label={"A-rank \u00b7 The Journey of " + t.n} sub={"You lead three Genin for four days. " + (o.sides.length > 1 ? "You can be the defenders or the attackers." : o.sides[0] === "guard" ? "You are the defenders." : "You are the attackers.")} right="Read it" onClick={() => { setModal("contract"); }} tone={T.gold} />; })()}
      {askedOf(c).map((x) => { const locked = c.rank < (RANK_MIN[x.r] || 2); return <Row key={x.id} label={x.r + "-rank \u00b7 " + x.t} sub={"Asked for by " + x.by + ". They want somebody from your family."} right={locked ? "Needs " + rankLabel(c, RANK_MIN[x.r] || 2) : "Take it"} disabled={locked || c.actions < 1} onClick={() => startAsked(game, x.id)} tone={T.gold} />; })}
      {!c.rogue && ["D", "C", "B", "A", "S"].map((k) => {
        const req = k === "S" || k === "A" ? 4 : k === "B" ? 3 : 2;
        const locked = c.rank < req;
        return <Row key={k} label={eraOf(c).hideVillages ? k + "-rank contract" : k + "-rank mission"} sub={locked ? "Requires " + rankLabel(c, req) : boardLine(k) + dangerLine(c, k)} right={locked ? "Locked" : "Take it"} onClick={() => startMission(k)} disabled={locked} />;
      })}
      {c.rogue && ["Low", "Mid", "High"].map((k) => <Row key={k} label={k + "-risk contract"} sub="No backup, no extraction, no questions." right="Go" onClick={() => startCrime(k)} />)}
      {c.rogue && (
        <>
          <div style={{ color: T.blood, letterSpacing: ".22em", fontSize: 12 }} className="mt-4 mb-1 font-bold">THE OTHER WORK</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
            Nobody contracts this out. You do it because it moves something, and the Bingo Book entry gets longer either way. ◆ marks the ones that cost you something other than health.
          </div>
          {ATROCITIES.map((a) => (
            <Row key={a.id} label={a.n + (a.dark ? " ◆" : "")} sub={a.d}
              right={a.pay[1] ? "+" + a.inf + " infamy" : "+" + a.inf + " infamy"}
              onClick={() => atrocity(a.id)} disabled={c.actions < 1} tone={a.dark ? T.blood : null} />
          ))}
        </>
      )}
    </Modal>
  ));
}

export function huntModal(game) {
  const { modal, accent, setModal, c, huntBeast } = game;
  return (modal === "hunt" && (
    <Modal wide title="TAILED BEASTS" accent={accent} onClose={() => setModal(null)}>
      <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">Find one and beat it in a fight, and you can hold it for a while. Where it is sealed after that is up to you.</p>
      <div className="bn-grid">{BEASTS.map((b) => {
        const w = beastWhere(c, b), held = w.k === "yours", gone = w.k === "statue", off = held || gone;
        return <button key={b.id} className="bn" data-beast={b.id} disabled={off} onClick={() => huntBeast(b.id)} style={{ background: T.panel, border: "1px solid " + (held ? T.gold : T.line), color: T.text, opacity: gone ? 0.5 : 1 }}><BeastPicture id={b.id} h={132} /><b style={{ fontFamily: SERIF }}>{tailsWord(b.tails)} {"\u00b7"} {b.name}</b><span style={{ color: T.soft }}>{b.t.replace(/^./, (x) => x.toUpperCase())}.</span><em style={{ color: held ? T.gold : gone ? T.dim : T.blood }}>{held ? "Already yours" : gone ? "In the Akatsuki's statue. Nobody is getting it back" : w.t}</em></button>;
      })}</div>
    </Modal>
  ));
}

export function akhuntModal(game) {
  const { modal, setModal, c, akHunt } = game;
  return (modal === "akhunt" && (
    <Modal title="HUNT A JINCHURIKI" accent={T.epic} onClose={() => setModal("akatsuki")}>
      <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">Pick the beast. The file says where it is and who is carrying it.</p>
      {BEASTS.map((b) => {
        const w = beastWhere(c, b);
        const off = w.k === "statue" || w.k === "yours";
        return <Row key={b.id} label={tailsWord(b.tails) + " \u00b7 " + b.name} sub={w.k === "statue" ? "Already in the statue." : w.k === "yours" ? "Inside you. The organisation has noticed." : w.t}
          right={w.k === "statue" ? "Sealed" : w.k === "yours" ? "Yours" : "Hunt"} onClick={() => akHunt(b.id)} disabled={off || c.actions < 1} tone={off ? null : T.blood} />;
      })}
    </Modal>
  ));
}

export function anbuModal(game) {
  const { modal, c, setModal, leaveAnbu, anbuCapt, anbuComm, anbuPromote, anbuOp } = game;
  return (modal === "anbu" && c.anbu && (
    <Modal wide title={TT(c, "anbuName").toUpperCase() + " \u00b7 OPERATIVE " + c.anbu.code.toUpperCase()} accent={T.epic} onClose={() => setModal(null)}>
      <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 8 }} className="p-3 mb-3">
        <div className="flex justify-between items-baseline">
          <div>
            <div className="text-lg font-bold" style={{ color: T.epic }}>{c.anbu.code}{c.anbu.alias ? <span style={{ color: T.dim, fontWeight: 500, fontSize: 13 }}>, {c.anbu.alias}</span> : null}</div>
            <div style={{ color: T.dim }} className="text-xs">Squad {c.anbu.squad} · {c.anbu.commander ? "Commander" : c.anbu.captain ? "Squad Captain" : "Operative"} · sworn in at {c.anbu.joined != null ? c.anbu.joined : c.age}</div>
          </div>
          <div className="text-right"><div style={{ color: T.gold }} className="text-sm font-bold">{c.anbu.missions}</div><div style={{ color: T.dim }} className="text-xs">operations</div></div>
        </div>
        <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-2">Nothing here is filed under your own name. Nothing here counts toward your public record either.</div>
      </div>
      <Row label={"Hand back the mask"} sub={"Leave " + TT(c, "anbuName") + " for good. You keep what you learned and lose what it got you."} right="Retire" onClick={() => leaveAnbu("choice")} />
      {(anbuCapt || anbuComm) && (
        <>
          <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="mb-2 font-bold">PROMOTION AVAILABLE</div>
          {anbuCapt && <Row label="Take command of your squad" sub="Four masks answering to yours." right="Captain" onClick={() => anbuPromote("captain")} tone={T.gold} />}
          {anbuComm && <Row label={"Take command of " + TT(c, "anbuName")} sub={"Every black operation in the village crosses your desk. You are " + c.age + "."} right="Commander" onClick={() => anbuPromote("commander")} tone={T.gold} />}
        </>
      )}
      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-3 mb-2 font-bold">OPEN OPERATIONS</div>
      {ANBU_OPS.map((op) => (
        <Row key={op.id} label={op.n + (op.dark ? " \u25c6" : "")} sub={op.d} right={money(op.pay[0]) + "+"} onClick={() => anbuOp(op)} tone={op.dark ? T.blood + "55" : null} />
      ))}
      <div style={{ color: T.dim }} className="text-xs mt-2">◆ marks work that costs you something other than chakra.</div>
      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">PROGRESSION</div>
      <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs">
        Squad Captain at 3 operations and power B. Commander at 8 operations and power A. Both are reachable before you are fourteen if you were recruited early enough. It has been done.
      </div>
    </Modal>
  ));
}

export function boardModal(game) {
  const { modal, c, setModal, goTo, whyEl } = game;
  return (modal === "board" && (() => {
    const items = situationOf(c);
    const SC = SEV_COL(T);
    return (
      <Modal wide title={"ONGOING: " + items.length} accent={T.blood} onClose={() => setModal(null)}>
        <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">Everything that is still happening, worst first. Press one to go to it.</p>
        {!items.length && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nothing. A quiet year. Enjoy it; they do not last.</div>}
        <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {items.map((it) => (
            <div key={it.k} style={{ background: T.panel2, border: "1px solid " + SC[it.sev] + "55", borderLeft: "4px solid " + SC[it.sev], borderRadius: 10 }} className="p-3 sl-board-card">
              <button onClick={() => goTo(it.go)} className="w-full text-left">
                <div className="flex items-center gap-2"><span className="sl-live" style={{ width: 8, height: 8, borderRadius: 99, background: SC[it.sev], flexShrink: 0 }} /><span style={{ color: SC[it.sev], fontSize: 12, letterSpacing: ".14em", fontWeight: 800 }}>{it.title}</span></div>
                {it.lines.map((l, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF, fontSize: 12.5, marginTop: 3 }}>{l}</div>)}
                <div style={{ color: T.text, fontSize: 12, fontWeight: 700, marginTop: 5 }}>{it.status} {"→"}</div>
              </button>
              {it.why && whyEl("board" + it.k, it.why)}
            </div>
          ))}
        </div>
      </Modal>
    );
  })());
}

export function terrorModal(game) {
  const { modal, setModal, c, terrorStrike } = game;
  return (modal === "terror" && (
    <Modal wide title="TERROR STRIKES" accent={T.blood} onClose={() => setModal(null)}>
      <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">Pick the village, then pick what you take from it. Striking your own village makes you a missing-nin the moment you move.</p>
      {VILLAGES.filter((v) => !c.razed.includes(v.name)).map((v) => (
        <div key={v.id} style={{ background: T.panel, border: "1px solid " + T.line, borderRadius: 8 }} className="p-3 mb-2">
          <div className="flex justify-between items-baseline mb-1">
            <div className="text-sm font-bold">{v.name}{v.id === c.village ? " (yours)" : ""}</div>
            <div style={{ color: T.blood }} className="text-xs font-bold">{c.vdamage[v.id] || 0}% damaged</div>
          </div>
          <Bar v={c.vdamage[v.id] || 0} max={100} col={T.blood} h={4} />
          <div className="flex flex-wrap gap-1 mt-2">
            {TERROR.map((tg) => {
              const blocked = tg.fire && !hasDestructive(c);
              return <button key={tg.id} onClick={() => terrorStrike(v.id, tg.id)} disabled={blocked}
                title={tg.d}
                style={{ background: T.panel2, border: "1px solid " + (blocked ? T.line : T.blood + "66"), color: blocked ? T.dim : T.text, opacity: blocked ? .45 : 1, borderRadius: 99, fontSize: 12 }}
                className="px-2.5 py-1.5 font-semibold">{tg.n}{tg.fire ? " 🔥" : ""} +{tg.dmg}%</button>;
            })}
          </div>
        </div>
      ))}
    </Modal>
  ));
}

export function bountyModal(game) {
  const { modal, c, accent, setModal, pw, huntBounty, huntOrg } = game;
  return (modal === "bounty" && (() => {
    const org = ORGS[c.era];
    return (
      <Modal wide title="BOUNTY BOARD" accent={accent} onClose={() => setModal(null)}>
        <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">
          Missing-nin worth money to somebody. {c.rogue ? "You are on a board like this one yourself." : "Collecting raises your standing as well as your purse."} Your power: {grade(pw)}.
        </p>
        <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mb-2 font-bold">OPEN BOUNTIES</div>
        {c.bounties.length === 0 && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">The board is empty this year. Advance the year and new names go on it.</div>}
        {c.bounties.map((b, i) => (
          <Row key={i} label={b.name + " · " + b.rank + "-rank"} sub={"Formerly of " + b.from + " · level " + grade(b.lvl)}
            right={money(b.pay)} onClick={() => huntBounty(i)} tone={b.lvl > pw + 15 ? T.blood + "55" : null} />
        ))}
        {org && (
          <>
            <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">{org.n.toUpperCase()}</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              {c.akatsuki ? "You wear the same cloak. Hunting your own is how people leave." : "They travel in pairs and nobody has managed to bring one in alive."}
            </div>
            {org.ids.filter((id) => !c.dead.includes(id)).map((id) => {
              const nm = NAMED[id]; const done = false;
              const odds = cl(50 + (pw - lvlOf(c, id)) * 2.2, 3, 97);
              return <Row key={id} label={nm.name + " · " + namedTitle(c, id)} sub={nm.desc} right={done ? "Killed" : "Lvl " + grade(lvlOf(c, id)) + " · ~" + Math.round(odds) + "%"}
                onClick={() => huntOrg(id)} disabled={done} tone={odds < 25 ? T.blood + "55" : null} />;
            })}
          </>
        )}
      </Modal>
    );
  })());
}

export function canonmissionModal(game) {
  const { modal, c, setModal, pw, canonBeat, commit } = game;
  return (modal === "canonmission" && c.canonRun && (() => {
    const m = CANON_MISSIONS.find((x) => x.id === c.canonRun.id);
    if (!m) return null;
    const st = c.canonRun.stage;
    const last = st >= m.beats.length - 1;
    const who = last ? m.villain : st === m.beats.length - 2 && m.second ? m.second : null;
    return (
      <Modal wide title={(m.rank + "-RANK · " + m.t).toUpperCase()} accent={m.rank === "S" ? T.blood : T.gold} onClose={() => setModal(null)}>
        <p style={{ fontFamily: SERIF, color: T.soft, lineHeight: 1.55 }} className="text-sm mb-3">{m.brief}</p>
        <div className="flex gap-1.5 mb-3">
          {m.beats.map((_, i) => (
            <span key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i < st ? T.good : i === st ? (m.rank === "S" ? T.blood : T.gold) : T.line }} />
          ))}
        </div>
        <div style={{ ...glass(m.rank === "S" ? T.blood : T.gold) }} className="p-4 mb-3">
          <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1.5">STAGE {st + 1} OF {m.beats.length}</div>
          <p style={{ fontFamily: SERIF, fontSize: 15, lineHeight: 1.5 }}>{m.beats[st]}</p>
          {who && NAMED[who] && (
            <div style={{ borderTop: "1px solid rgba(255,255,255,.08)", marginTop: 10, paddingTop: 10 }}>
              <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".2em" }} className="font-bold">ACROSS THE FIELD</div>
              <div className="text-sm font-bold mt-0.5">{NAMED[who].name}: {NAMED[who].title}</div>
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs">{NAMED[who].desc}</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>Level {grade(lvlOf(c, who))} against your {grade(pw)}.</div>
            </div>
          )}
        </div>
        <button onClick={canonBeat} style={{ background: m.rank === "S" ? T.blood : T.gold, color: ON(), borderRadius: 12 }} className="sl-ab w-full py-3 font-bold">
          {last ? "Finish it" : "Move on it"}
        </button>
        <button onClick={() => { commit((c2) => { c2.canonRun = null; }); setModal(null); }} style={{ color: T.dim }} className="w-full text-xs mt-2 py-2">Pull out. The mission stays open</button>
      </Modal>
    );
  })());
}

export function patrolModal(game) {
  const { modal, c, patrolUi, setModal, accent } = game;
  return (modal === "patrol" && c.patrol && c.alive !== false && (() => {
    const p = c.patrol; const cur = patrolEnc(c);
    const close = () => { if (p.done) patrolUi("close"); else setModal(null); };
    const statName = (k) => (STAT_KEYS.find((x) => x[0] === k) || [k, k])[1];
    return (
      <Modal title="BORDER PATROL" accent={accent} onClose={close}>
        <div className="flex gap-2 mb-2">{p.list.map((_, i) => <span key={i} style={{ flex: 1, height: 5, borderRadius: 99, background: i < p.step ? accent : T.line }} />)}</div>
        <div style={{ color: T.dim, fontSize: 12 }} className="mb-3">Along {p.where}</div>
        {!p.done && cur && cur.e && (
          <div className="sl-patrol-stop">
            <div style={{ color: accent, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-1">STOP {p.step + 1} OF {p.list.length}</div>
            <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-3">{cur.e.t(c, cur.it.x)}</p>
            {cur.e.o.map((o, i) => (
              <Row key={i} label={o.n}
                sub={o.d + (o.stat ? " " + statName(o.stat) + " " + grade(c.stats[o.stat]) + "." : o.fight ? " A fight." : "")}
                right={o.fight ? "Fight" : o.stat ? "~" + Math.round(patrolOdds(c, o.stat, o.dc)) + "%" : "Do it"}
                onClick={() => patrolUi("pick", i)} tone={o.fight ? T.blood : accent} />
            ))}
          </div>
        )}
        {p.done && (
          <div style={{ ...glass(accent) }} className="p-3.5 mb-3 sl-patrol-done">
            <div style={{ color: accent, letterSpacing: ".22em", fontSize: 12 }} className="font-bold mb-1">PATROL DONE</div>
            <div style={{ fontFamily: SERIF, color: T.soft, fontSize: 13 }}>
              +{money(p.paid || 0)}{p.stand ? ", " + (p.stand > 0 ? "+" : "") + p.stand + " standing" : ""}, +1 Chakra, +1 Speed. {c.patrols ? "That is patrol number " + c.patrols + "." : ""}
            </div>
            <button onClick={close} style={{ background: accent, color: ON(), borderRadius: 8 }} className="w-full py-2.5 mt-3 font-bold text-sm">Close</button>
          </div>
        )}
        {p.log.length > 0 && <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1.5 mt-2">SO FAR</div>}
        {p.log.map((x, i) => (
          <div key={i} style={{ fontFamily: SERIF, fontSize: 12, color: x.k === "g" || x.k === "e" ? T.good : x.k === "b" ? T.bad : T.soft, borderLeft: "2px solid " + T.line, paddingLeft: 8 }} className="mb-1.5">{i + 1}. {x.t}</div>
        ))}
      </Modal>
    );
  })());
}

export function strikeModal(game) {
  const { modal, c, pw, strikeSel, setStrikeSel, setModal, strikeGo, strikeTab, setStrikeTab, startRaid } = game;
  return (modal === "strike" && (c.rogue || c.akatsuki) && (() => {
    const lvTone = (lv) => (lv > pw + 10 ? T.blood : lv > pw - 5 ? T.gold : T.good);
    const odds = (lv) => (lv > pw + 10 ? "well above you" : lv > pw - 5 ? "an even fight" : "below you");
    const stName = (s) => s.n || s.t;
    const sel = strikeSel;
    if (sel) {
      const g = sel.kind === "group" ? strikeGroups(c).find((x) => x.key === sel.key) : null;
      const live = sel.kind === "group" ? !!g : strikeAlive(c, sel.key);
      const stages = !live ? [] : sel.kind === "person" ? [stNamed(c, sel.key)] : sel.kind === "crew" ? strikeEscorts(c, sel.key).concat([stNamed(c, sel.key)]) : g.stages;
      const title = sel.kind === "group" ? (g ? g.n : "") : NAMED[sel.key] ? NAMED[sel.key].name + (sel.kind === "crew" ? " and their people" : "") : "";
      return (
        <Modal wide title={"MARK: " + title.toUpperCase()} accent={T.blood} onClose={() => { setStrikeSel(null); setModal(null); }}>
          {!live && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">That target is not there to go after any more.</div>}
          {live && (
            <div style={{ ...glass(T.blood) }} className="p-3.5 mb-3 sl-strike-plan">
              <div style={{ color: T.blood, fontSize: 12, letterSpacing: ".22em" }} className="font-bold mb-2">THE FIGHTS, IN ORDER</div>
              {stages.map((s, i) => (
                <div key={i} className="flex justify-between gap-2 mb-1" style={{ fontSize: 12.5 }}>
                  <span style={{ color: T.text }}>{i + 1}. {stName(s)}{s.n ? <span style={{ color: T.dim }}> {"·"} {s.t}</span> : null}</span>
                  <b style={{ color: lvTone(stageLvl(s)), flexShrink: 0 }}>Lvl {stageLvl(s)}</b>
                </div>
              ))}
              <div style={{ color: T.dim, fontFamily: SERIF, fontSize: 12 }} className="mt-2">
                One action a fight. Lose any one of them and it is over. Your power is {grade(pw)}.
              </div>
            </div>
          )}
          {live && Object.entries(STRIKE_HOW).filter(([k]) => k !== "partner" || akPartnerUp(c)).map(([k, h]) => (
            <Row key={k} label={h.n}
              sub={(k === "ambush" ? "Speed " + grade(c.stats.spd) + ". " : k === "partner" ? c.akatsuki.partner + " comes with you. " : "") + h.d}
              right={k === "partner" ? "Edge in every fight" : k === "ambush" ? "Edge or not" : "More infamy"}
              onClick={() => strikeGo(sel.kind, sel.key, k)} disabled={c.actions < 1 || !!(c.hit && !c.hit.done)} tone={T.blood} />
          ))}
          {c.hit && !c.hit.done && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">You are already after {c.hit.label}. Finish that or call it off first.</div>}
          <button onClick={() => setStrikeSel(null)} style={{ color: T.dim }} className="w-full text-xs mt-1 py-2">Back to the list</button>
        </Modal>
      );
    }
    const tabs = [["person", "A person"], ["crew", "A person and their people"], ["group", "A group"], ["village", "A village"]];
    const tab = strikeTab;
    const ids = tab === "person" || tab === "crew" ? strikeTargets(c).slice(0, 80) : [];
    const groups = tab === "group" ? strikeGroups(c) : [];
    return (
      <Modal wide title="STRIKE" accent={T.blood} onClose={() => setModal(null)}>
        <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">
          Pick who. Every target is a run of real fights, one action each, and the Bingo Book hears about all of it.
          {c.akatsuki ? " Every strike you finish counts as a job for the organisation." : ""}
        </p>
        <div className="flex gap-1.5 mb-3 overflow-x-auto sl-quick">
          {tabs.map(([k, n]) => {
            const on = tab === k;
            return (
              <button key={k} onClick={() => setStrikeTab(k)}
                style={{ flexShrink: 0, background: on ? T.blood + "22" : "transparent", border: "1px solid " + (on ? T.blood : T.line), color: on ? T.blood : T.dim, borderRadius: 99, fontSize: 12, letterSpacing: ".1em" }}
                className="sl-card px-2.5 py-1 font-bold">{n}</button>
            );
          })}
        </div>
        {c.hit && !c.hit.done && c.hit.stages[c.hit.i] && <Row label={"Continue: " + c.hit.label} sub={"Fight " + (c.hit.i + 1) + " of " + c.hit.stages.length + ": " + c.hit.stages[c.hit.i].n} right="Go" onClick={() => setModal("hit")} tone={T.blood} />}
        {tab === "person" && (ids.length ? ids.map((id) => (
          <Row key={id} label={NAMED[id].name}
            sub={namedTitle(c, id) + (namedVillage(id) && villageExists(c, namedVillage(id)) ? " · " + vName2(namedVillage(id)) : "") + " · " + odds(lvlOf(c, id))}
            right={"Lvl " + grade(lvlOf(c, id))} onClick={() => setStrikeSel({ kind: "person", key: id })} tone={lvTone(lvlOf(c, id))} />
        )) : <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody worth the trouble is alive right now.</div>)}
        {tab === "crew" && (ids.length ? ids.map((id) => {
          const esc = strikeEscorts(c, id);
          return (
            <Row key={id} label={NAMED[id].name + " and their people"}
              sub={"With " + joinList(esc.map(stName)) + " · three fights, " + NAMED[id].name + " last"}
              right={"Lvl " + grade(lvlOf(c, id))} onClick={() => setStrikeSel({ kind: "crew", key: id })} tone={lvTone(Math.max(lvlOf(c, id), ...esc.map(stageLvl)))} />
          );
        }) : <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">Nobody worth the trouble is alive right now.</div>)}
        {tab === "group" && (groups.length ? groups.map((g) => {
          const top = Math.max(...g.stages.map(stageLvl));
          return (
            <Row key={g.key} label={g.n} sub={g.d + " " + g.stages.map(stName).join(" → ")}
              right={"Lvl " + top} onClick={() => setStrikeSel({ kind: "group", key: g.key })} tone={lvTone(top)} />
          );
        }) : <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">There is no group left worth going after.</div>)}
        {tab === "village" && (
          <>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              Two ways in. March on it and fight through the gate, their best and then their Kage to take it (power A). Or hit it once with a terror strike and leave.
            </div>
            {c.raid && <Row label={"Continue the assault on " + vName2(c.raid.vid)} sub={"Stage " + (c.raid.stage + 1) + " of 3"} right="Fight" onClick={() => setModal("raid")} tone={T.blood} />}
            {VILLAGES.filter((v) => there(c, v.id) && c.kages[v.id] && !c.destroyed.includes(v.name)).map((v) => (
              <Row key={v.id} label={"March on " + v.name}
                sub={ledBy(c, v) + (v.id === c.village ? " (your old village)" : "")}
                right="Invade" onClick={() => startRaid(v.id)} disabled={!!c.raid || pw < 70} tone={T.blood} />
            ))}
            <Annexed c={c} />
            {!VILLAGES.some((v) => villageExists(c, v.id)) && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-2">There are no hidden villages yet. There are only clans.</div>}
            <Row label="Hit a village once" sub="One fight, lasting damage that thins their defenders for when you do come for the Kage's office." right="Open" onClick={() => setModal("terror")} tone={T.blood + "88"} />
          </>
        )}
      </Modal>
    );
  })());
}

export function hitModal(game) {
  const { modal, c, commit, setModal, hitFight } = game;
  return (modal === "hit" && c.hit && c.alive !== false && (() => {
    const H = c.hit;
    const s = H.stages[Math.min(H.i, H.stages.length - 1)];
    const close = () => { if (H.done) commit((c2) => { c2.hit = null; }); setModal(null); };
    const edge = H.all ? (c.akatsuki ? c.akatsuki.partner + " is with you. You have the edge." : "You have the edge.")
      : H.i === 0 && H.first > 0 ? "You have the jump on them."
      : H.i === 0 && H.first < 0 ? "They saw you coming. This one starts against you."
      : H.i > 0 ? "They know you are coming now." : "Even odds.";
    return (
      <Modal title={(H.kind === "group" ? "STRIKE: " : "MARKED: ") + H.label.toUpperCase()} accent={T.blood} onClose={close}>
        <div className="flex gap-2 mb-3">{H.stages.map((x, i) => <span key={i} style={{ flex: 1, height: 5, borderRadius: 99, background: i < H.i ? T.blood : T.line }} />)}</div>
        {!H.done && (
          <div className="sl-hit-live">
            <div style={{ color: T.dim, fontSize: 12, letterSpacing: ".2em" }} className="font-bold mb-1">FIGHT {H.i + 1} OF {H.stages.length}</div>
            <h2 className="text-lg font-bold">{s.n}</h2>
            <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">{s.t} {"·"} Lvl {stageLvl(s)}</div>
            <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-4">{edge}</p>
            <button onClick={hitFight} disabled={c.actions < 1} style={{ background: c.actions < 1 ? T.panel2 : T.blood, color: c.actions < 1 ? T.dim : ON(), borderRadius: 8 }} className="w-full py-3 font-bold">Fight</button>
            {c.actions < 1 && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mt-2">No actions left this year. The mark holds through next year, and then the trail goes cold.</div>}
            <button onClick={() => { commit((c2, L) => { if (c2.hit) P(L, "You called it off. " + c2.hit.tgt + " never knew how close it came.", "n"); c2.hit = null; }); setModal(null); }} style={{ color: T.dim }} className="w-full text-xs mt-2 py-2">Call it off</button>
          </div>
        )}
        {H.done && (
          <div className="sl-hit-done">
            <div style={{ color: H.done === "won" ? T.gold : T.bad, letterSpacing: ".2em", fontSize: 12 }} className="font-bold mb-1">{H.done === "won" ? "IT IS DONE" : "IT FAILED"}</div>
            <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-4">
              {H.done === "won"
                ? ((H.beat || []).length > 1 ? joinList(H.beat) + " are down." : (H.beat || [H.tgt])[0] + " is down.") + (H.paid ? " +" + money(H.paid) + "." : "") + " The Bingo Book will have it by morning."
                : ((H.beat || []).length ? "You got through " + joinList(H.beat) + " and no further. " : "") + H.tgt + " is still out there, and knows your face now."}
            </p>
            <button onClick={close} style={{ background: T.blood, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold">Close</button>
          </div>
        )}
      </Modal>
    );
  })());
}

export function raidModal(game) {
  const { modal, c, raidStage, setModal, raidFight, commit } = game;
  return (modal === "raid" && c.raid && (() => {
    const v = VILLAGES.find((x) => x.id === c.raid.vid);
    const st = raidStage(c, c.raid.vid, c.raid.stage);
    return (
      <Modal title={("ASSAULT ON " + v.name).toUpperCase()} accent={T.blood} onClose={() => setModal(null)}>
        <div className="flex gap-2 mb-3">{[0, 1, 2].map((i) => <span key={i} style={{ flex: 1, height: 5, borderRadius: 99, background: i < c.raid.stage ? T.blood : T.line }} />)}</div>
        <h2 className="text-lg font-bold mb-1">{st.n}</h2>
        <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-4">{st.d}</p>
        <button onClick={() => { setModal(null); raidFight(); }} style={{ background: T.blood, color: ON(), borderRadius: 8 }} className="w-full py-3 font-bold">Push forward</button>
        <button onClick={() => { commit((c) => { c.raid = null; }); setModal(null); }} style={{ color: T.dim }} className="w-full text-xs mt-2 py-2">Call off the assault</button>
      </Modal>
    );
  })());
}
