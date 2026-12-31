/* modals/missions */
import { Mug } from "./person.jsx";
import { orgNow } from "../world/figures.js";
import { offerOf, targetById } from "../systems/contract.js";
import { lvlOf } from "../world/calendar.js";
import { Coming } from "./squad.jsx";
import { BeastPicture } from "../ui/fxStage.jsx";
import React from "react";
import { SERIF, T, readable } from "../core/theme.js";
import { BEASTS, VILLAGES, tailed } from "../data/villages.js";
import { NAMED, TT, eraOf, rankLabel } from "../data/shinobi.js";
import { TERROR, hasDestructive, namedVillage } from "../world/named.js";
import { CRIME_LINE, RISK, boardLine } from "../data/lore.js";
import { wantedFor } from "../systems/cases.js";
import { askedOf } from "../systems/cases.js";
import { startAsked } from "../actions/missions.js";
import { dangerLine } from "../actions/battle.js";
import { SEV_COL, situationOf } from "../world/memory.js";
import { saidOf, namedTitle, villageExists } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { vName2, there, ledBy } from "../world/incidents.js";
import { SecretWork } from "./ops.jsx";
import { SceneView } from "../ui/sceneView.jsx";
import { Figure } from "../ui/look.jsx";
import { lookOfLife } from "../ui/figures.js";
import { maskOf } from "../ui/decisionPic.jsx";
import { everybody } from "../systems/people.js";
import { P, STAT_KEYS, cl, money } from "../core/helpers.js";
import { beastWhere } from "../powers/eyes.js";
import { patrolEnc, patrolOdds, patrolSum } from "../adventure/patrol.js";
import { STRIKE_HOW, akPartnerUp, stNamed, stageLvl, strikeAlive, strikeEscorts, strikeGroups, strikeTargets } from "../adventure/strikes.js";
import { CANON_MISSIONS, RANK_MIN, missionOpen } from "../data/missions.js";
import { Bar, ON, glass } from "../ui/art.jsx";
import { Modal, Row, Lbl } from "../ui/pieces.jsx";
import { grade, lacks } from "../core/grades.js";
import { Annexed } from "../ui/annexed.jsx";

export function missionModal(game) {
  const { modal, c, accent, setModal, startCanonMission, startMission, startCrime } = game;
  return (modal === "mission" && (
    <Modal title={c.rogue ? "CONTRACTS" : "MISSION BOARD"} accent={accent} onClose={() => setModal(null)}>
      <Coming game={game} />
      {!c.rogue && (() => {
        const open2 = CANON_MISSIONS.filter((m) => missionOpen(c, m));
        if (!open2.length) return null;
        return (
          <>
            <Lbl c={T.gold}>Assigned to You</Lbl>
            <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
              The Kage's office has asked for you. These missions have several stages, and in the last one you meet somebody well known.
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
            <Lbl>Standing Board</Lbl>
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
      {c.rogue && ["Low", "Mid", "High", "Extreme"].map((k) => { const ok = wantedFor(c, k); return <Row key={k} label={RISK[k]} sub={ok ? CRIME_LINE[k] : "Not enough people know your name yet. Work like this goes to somebody who is feared in every village."} right={ok ? "Take it" : "Not yet"} disabled={!ok} tone={k === "Extreme" ? T.bad : undefined} onClick={() => startCrime(k)} />; })}
      {c.rogue && <SecretWork game={game} />}
    </Modal>
  ));
}

export function huntModal(game) {
  const { modal, accent, setModal, c, huntBeast } = game;
  return (modal === "hunt" && (
    <Modal wide title="TAILED BEASTS" accent={accent} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">You have to find one and beat it in a fight. Then you can hold it for a while. Where it is sealed after that is up to you.</p>
      <div className="bn-grid">{BEASTS.map((b) => {
        const w = beastWhere(c, b), held = w.k === "yours", gone = w.k === "statue", off = held || gone;
        return <button key={b.id} className="bn" data-beast={b.id} disabled={off} onClick={() => huntBeast(b.id)} style={{ background: T.panel, border: "1px solid " + (held ? T.gold : T.line), color: T.text, opacity: gone ? 0.5 : 1 }}><BeastPicture id={b.id} h={132} /><b style={{ fontFamily: SERIF }}>{tailed(b.tails)} {"\u00b7"} {b.name}</b><span style={{ color: T.soft }}>{b.t.replace(/^./, (x) => x.toUpperCase())}.</span><em style={{ color: held ? T.gold : gone ? T.dim : T.blood }}>{held ? "Already yours" : gone ? "Sealed in the Akatsuki's statue" : w.t}</em></button>;
      })}</div>
    </Modal>
  ));
}

export function akhuntModal(game) {
  const { modal, setModal, c, akHunt } = game;
  return (modal === "akhunt" && (
    <Modal title="HUNT A JINCHURIKI" accent={T.epic} onClose={() => setModal("akatsuki")}>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">Pick the beast. The file says where it is and who is carrying it.</p>
      {BEASTS.map((b) => {
        const w = beastWhere(c, b);
        const off = w.k === "statue" || w.k === "yours";
        return <Row key={b.id} label={tailed(b.tails) + " \u00b7 " + b.name} sub={w.k === "statue" ? "Already in the statue." : w.k === "yours" ? "Inside you. The organization has noticed." : w.t}
          right={w.k === "statue" ? "Sealed" : w.k === "yours" ? "Yours" : "Hunt"} onClick={() => akHunt(b.id)} disabled={off || c.actions < 1} tone={off ? null : T.blood} />;
      })}
    </Modal>
  ));
}

export function anbuModal(game) {
  const { modal, c, setModal, leaveAnbu, anbuCapt, anbuComm, anbuPromote } = game;
  return (modal === "anbu" && c.anbu && (
    <Modal wide title={TT(c, "anbuName").toUpperCase() + " \u00b7 OPERATIVE " + c.anbu.code.toUpperCase()} accent={T.epic} onClose={() => setModal(null)}>
      <div className="pr-pic is-wide"><SceneView c={c} scene={{ stage: "land", place: "village", time: "night", back: "", front: "", who: [] }} host={c.village} seed={7} band={290} who={[{ id: "me", x: 250, tall: 250, left: false, look: { ...lookOfLife(c), mask: maskOf(c.anbu.code) }, k: "mask" + c.anbu.code }]} label={"You, as " + c.anbu.code} /></div>
      <section className="an-me" style={{ background: T.panel2, border: "1px solid " + T.line }}>
        <span aria-hidden style={{ border: "1px solid " + T.line }}><Figure look={{ ...lookOfLife(c), mask: maskOf(c.anbu.code) }} w={74} h={82} crop="bust" still /></span>
        <div><h3 style={{ fontFamily: SERIF, color: T.text }}>{c.anbu.code}{c.anbu.alias ? <i style={{ color: T.soft }}>, who is called {c.anbu.alias}</i> : null}</h3>
          <p style={{ color: T.soft }}>{c.anbu.commander ? "You command ANBU." : c.anbu.captain ? "You lead Squad " + c.anbu.squad + "." : "You belong to Squad " + c.anbu.squad + "."} You have worn the mask since you were {c.anbu.joined != null ? c.anbu.joined : c.age}{c.anbu.missions ? ", on " + c.anbu.missions + (c.anbu.missions === 1 ? " mission" : " missions") : ""}.</p>
          <p style={{ color: T.dim }}>Nothing that you do here is written down under your name, so it does not make you better known.</p></div>
      </section>
      {(anbuCapt || anbuComm) && (
        <>
          <Lbl c={T.gold}>Promotion Available</Lbl>
          {anbuCapt && <Row label="Take command of your squad" sub="Four members of ANBU take orders from you." right="Captain" onClick={() => anbuPromote("captain")} tone={T.gold} />}
          {anbuComm && <Row label={"Take command of " + TT(c, "anbuName")} sub={"You decide about every secret operation of the village. You are " + c.age + "."} right="Commander" onClick={() => anbuPromote("commander")} tone={T.gold} />}
        </>
      )}
      <SecretWork game={game} />
      <Lbl>Progression</Lbl>
      <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }}>
        You become a Squad Captain after 3 missions with power B, and Commander after 8 missions with power A. A few people have done that before they were fourteen.
      </div>
      <Lbl>Leaving</Lbl>
      <Row sure="You cannot take the mask up again." label={"Hand back the mask"} sub={"Leave " + TT(c, "anbuName") + " for good. You keep what you have learned, and lose your rank and your pay in ANBU."} right="Retire" onClick={() => leaveAnbu("choice")} />
    </Modal>
  ));
}

export function boardModal(game) {
  const { modal, c, setModal, goTo, whyEl } = game;
  return (modal === "board" && (() => {
    const items = situationOf(c), SC = SEV_COL(T), mine = items.filter((it) => !it.fyi), rest = items.filter((it) => it.fyi);
    const List = (l) => <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
      {l.map((it) => (
        <div key={it.k} data-matter={it.k} style={{ background: T.panel2, border: "1px solid " + SC[it.sev] + "55", borderLeft: "4px solid " + SC[it.sev], borderRadius: "var(--rad, 10px)" }} className="p-3 sl-board-card">
          <button onClick={() => goTo(it.go)} className="w-full text-left">
            <div className="flex items-center gap-2"><span className="sl-live" style={{ width: 8, height: 8, borderRadius: 99, background: SC[it.sev], flexShrink: 0 }} /><span style={{ color: readable(SC[it.sev]), fontSize: 12, fontWeight: 800 }}>{it.title}</span></div>
            {it.lines.map((l2, i) => <div key={i} style={{ color: T.soft, fontSize: 14, marginTop: 3, lineHeight: 1.45 }}>{l2}</div>)}
            <div style={{ color: T.text, fontSize: 12, fontWeight: 700, marginTop: 5 }}>{it.status}</div>
          </button>
          {it.why && whyEl("board" + it.k, it.why)}
        </div>
      ))}
    </div>;
    return (
      <Modal wide title="ONGOING MATTERS" accent={T.blood} onClose={() => setModal(null)}>
        {!items.length && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>Nothing is waiting for you this year.</div>}
        {mine.length > 0 && <><Lbl>You can do something about it</Lbl>{List(mine)}</>}
        {rest.length > 0 && <><Lbl>Elsewhere in the world</Lbl><p style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }} className="mb-2">There is nothing for you to decide here, but prices, roads and moods can change because of it.</p>{List(rest)}</>}
      </Modal>
    );
  })());
}

/* attacks on a village without taking it. Everything that a line promises is done in systems/downfall.js */
function Attack({ game }) {
  const { c, terrorStrike } = game, l = VILLAGES.filter((v) => there(c, v.id) && !c.razed.includes(v.name)), [vid, pick] = React.useState((l.find((v) => v.id === c.village) || l[0] || {}).id), v = l.find((q) => q.id === vid), hit = c.vdamage[vid] || 0, who = v ? Object.values(everybody(c)).filter((x) => x.alive && !x.id && !x.line && !x.court && (x.vid || c.village) === vid && x.p && !x.p.st && (x.p.rank || 0) >= 2) : [];
  if (!v) return <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>There is no village left that you could attack.</p>;
  return (
    <>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">You go in at night and do one thing. The village still stands afterward, but it is weaker when somebody attacks it openly.{c.rogue ? "" : " If you do this to your own village, you are a missing-nin from then on."}</p>
      <div className="flex flex-wrap gap-1.5 mb-3">{l.map((q) => <button key={q.id} type="button" data-on={q.id === vid ? 1 : 0} aria-pressed={q.id === vid} onClick={() => pick(q.id)} className="jc-chip" style={{ background: q.id === vid ? T.blood + "33" : T.panel2, borderColor: q.id === vid ? T.blood : T.line, color: T.text }}>{q.name}{q.id === c.village ? " (yours)" : ""}{c.vdamage[q.id] ? " · " + c.vdamage[q.id] : ""}</button>)}</div>
      <div className="flex justify-between items-baseline mb-1"><b style={{ fontFamily: SERIF, fontSize: 18 }}>{v.name}</b><span style={{ color: T.soft, fontSize: 13 }}>Damage {hit} of 100</span></div><Bar v={hit} max={100} col={T.blood} h={5} />
      {who.length > 0 && <p style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }} className="mt-2">You know {who.length === 1 ? "somebody who serves" : who.length + " people who serve"} there: {joinList(who.slice(0, 4).map((x) => x.n))}{who.length > 4 ? " and others" : ""}. One of them may be on guard.</p>}
      <div className="mt-3">{TERROR.map((tg) => { const no = tg.fire && !hasDestructive(c); return <Row key={tg.id} label={tg.n} sub={tg.d + (no ? " You would need a release that burns or explodes." : "")} right={"Damage +" + tg.dmg} disabled={no || c.actions < 1} onClick={() => terrorStrike(v.id, tg.id)} tone={no ? null : T.blood + "66"} />; })}</div>
    </>
  );
}
export function terrorModal(game) { const { modal, setModal } = game; return modal === "terror" && <Modal wide title="ATTACK A VILLAGE" accent={T.blood} onClose={() => setModal(null)}><Attack game={game} /></Modal>; }

export function bountyModal(game) {
  const { modal, c, accent, setModal, pw, huntBounty, huntOrg } = game;
  return (modal === "bounty" && (() => {
    const org = orgNow(c);
    return (
      <Modal wide title="BOUNTY BOARD" accent={accent} onClose={() => setModal(null)}>
        <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">
          These people have left their villages and are wanted. Bring them in, dead or alive, and you are paid. {c.rogue ? "You are on a board like this one yourself." : "It also improves your standing."} Your strength is {grade(pw)}.
        </p>
        <Lbl>Open Bounties</Lbl>
        {c.bounties.length === 0 && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">Nobody is on the board this year.</div>}
        {c.bounties.map((b, i) => (
          <Row key={i} art={<Mug c={c} n={b.name} h={{ rogue: 1, age: b.age, g: b.g, vid: b.vid }} size={48} />} label={b.name + (b.by ? ", " + b.by : "") + ", " + b.rank + "-rank"} sub={(b.by ? b.byWhy.replace(/^./, (q) => q.toUpperCase()) + ". " : "") + (b.why || "Once of " + b.from + ".") + (b.who ? " You know each other." : "") + " Strength " + grade(b.lvl) + "."}
            right={money(b.pay)} onClick={() => huntBounty(i)} tone={b.lvl > pw + 15 ? T.blood + "55" : null} />
        ))}
        {org && (
          <>
            <Lbl c={T.blood}>{org.n}</Lbl>
            <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
              {c.akatsuki ? "You are one of them. If you attack another member, you have left the group." : "They travel in pairs, and nobody has brought one of them in alive yet."}
            </div>
            {org.ids.filter((id) => !c.dead.includes(id)).map((id) => {
              const nm = NAMED[id];
              const odds = cl(50 + (pw - lvlOf(c, id)) * 2.2, 3, 97);
              return <Row key={id} art={<Mug c={c} n={nm.name} h={{ id }} size={48} />} label={nm.name + ", " + namedTitle(c, id)} sub={saidOf(c, id) + " You would win about " + (Math.round(odds) === 1 ? "once" : Math.round(odds) + " times") + " in 100."} right={"Power " + grade(lvlOf(c, id))}
                onClick={() => huntOrg(id)} tone={odds < 25 ? T.blood + "55" : null} />;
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
        <p style={{ color: T.soft, lineHeight: 1.55, fontSize: 14.5 }} className="mb-3">{m.brief}</p>
        <div className="flex gap-1.5 mb-3">
          {m.beats.map((_, i) => (
            <span key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i < st ? T.good : i === st ? (m.rank === "S" ? T.blood : T.gold) : T.line }} />
          ))}
        </div>
        <div style={{ ...glass(m.rank === "S" ? T.blood : T.gold) }} className="p-4 mb-3">
          <div style={{ color: T.dim, fontSize: 12 }} className="font-bold mb-1.5">Stage {st + 1} Of {m.beats.length}</div>
          <p style={{ fontFamily: SERIF, fontSize: 15, lineHeight: 1.5 }}>{m.beats[st]}</p>
          {who && NAMED[who] && (
            <div style={{ borderTop: "1px solid rgba(255,255,255,.08)", marginTop: 10, paddingTop: 10 }}>
              <div style={{ color: T.blood, fontSize: 12 }} className="font-bold">Across the Field</div>
              <div className="text-sm font-bold mt-0.5">{NAMED[who].name}: {NAMED[who].title}</div>
              <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }}>{saidOf(c, who)}</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>Level {grade(lvlOf(c, who))} against your {grade(pw)}.</div>
            </div>
          )}
        </div>
        <button onClick={canonBeat} style={{ background: m.rank === "S" ? T.blood : T.gold, color: ON(), borderRadius: "var(--rad, 12px)" }} className="sl-ab w-full py-3 font-bold">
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
            <div style={{ color: accent, fontSize: 12 }} className="font-bold mb-1">Stop {p.step + 1} Of {p.list.length}</div>
            <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">{cur.e.t(c, cur.it.x)}</p>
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
            <Lbl c={accent}>Patrol Done</Lbl>
            <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }}>
              {patrolSum(p)}{c.patrols > 1 ? " It was your patrol number " + c.patrols + "." : ""}
            </div>
            <button onClick={close} style={{ background: accent, color: ON(), borderRadius: "var(--rad, 8px)" }} className="w-full py-2.5 mt-3 font-bold text-sm">Close</button>
          </div>
        )}
        {p.log.length > 0 && <Lbl>So Far</Lbl>}
        {p.log.map((x, i) => (
          <div key={i} style={{ fontSize: 14, color: x.k === "g" || x.k === "e" ? T.good : x.k === "b" ? T.bad : T.soft, borderLeft: "2px solid " + T.line, paddingLeft: 8, lineHeight: 1.45 }} className="mb-1.5">{i + 1}. {x.t}</div>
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
          {!live && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">You cannot go after this target anymore.</div>}
          {live && (
            <div style={{ ...glass(T.blood) }} className="p-3.5 mb-3 sl-strike-plan">
              <div style={{ color: T.blood, fontSize: 12 }} className="font-bold mb-2">The Fights, in Order</div>
              {stages.map((s, i) => (
                <div key={i} className="flex justify-between gap-2 mb-1" style={{ fontSize: 12.5 }}>
                  <span style={{ color: T.text }}>{i + 1}. {stName(s)}{s.n ? <span style={{ color: T.dim }}> {"·"} {s.t}</span> : null}</span>
                  <b style={{ color: lvTone(stageLvl(s)), flexShrink: 0 }}>Lvl {stageLvl(s)}</b>
                </div>
              ))}
              <div style={{ color: T.dim, fontSize: 14, lineHeight: 1.45 }} className="mt-2">
                Every fight takes one action. If you lose one of them, you have failed. Your power is {grade(pw)}.
              </div>
            </div>
          )}
          {live && Object.entries(STRIKE_HOW).filter(([k]) => k !== "partner" || akPartnerUp(c)).map(([k, h]) => (
            <Row key={k} label={h.n}
              sub={(k === "ambush" ? "Speed " + grade(c.stats.spd) + ". " : k === "partner" ? c.akatsuki.partner + " comes with you. " : "") + h.d}
              right={k === "partner" ? "Edge in every fight" : k === "ambush" ? "Edge or not" : "More infamy"}
              onClick={() => strikeGo(sel.kind, sel.key, k)} disabled={c.actions < 1 || !!(c.hit && !c.hit.done)} tone={T.blood} />
          ))}
          {c.hit && !c.hit.done && <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">You are already after {c.hit.label}. Finish that or call it off first.</div>}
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
        <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">
          Choose somebody. For every target you have to win several fights, and each of them takes one action. Everybody will hear about it.
          {c.akatsuki ? " Every strike you finish counts as a job for the organization." : ""}
        </p>
        <div className="flex gap-1.5 mb-3 overflow-x-auto sl-quick">
          {tabs.map(([k, n]) => {
            const on = tab === k;
            return (
              <button key={k} onClick={() => setStrikeTab(k)}
                style={{ flexShrink: 0, background: on ? T.blood + "22" : "transparent", border: "1px solid " + (on ? T.blood : T.line), color: on ? T.blood : T.dim, borderRadius: 99, fontSize: 12 }}
                className="sl-card px-2.5 py-1 font-bold">{n}</button>
            );
          })}
        </div>
        {c.hit && !c.hit.done && c.hit.stages[c.hit.i] && <Row label={"Continue: " + c.hit.label} sub={"Fight " + (c.hit.i + 1) + " of " + c.hit.stages.length + ": " + c.hit.stages[c.hit.i].n} right="Go" onClick={() => setModal("hit")} tone={T.blood} />}
        {tab === "person" && (ids.length ? ids.map((id) => (
          <Row key={id} label={NAMED[id].name}
            sub={namedTitle(c, id) + (namedVillage(id) && villageExists(c, namedVillage(id)) ? " · " + vName2(namedVillage(id)) : "") + " · " + odds(lvlOf(c, id))}
            right={"Lvl " + grade(lvlOf(c, id))} onClick={() => setStrikeSel({ kind: "person", key: id })} tone={lvTone(lvlOf(c, id))} />
        )) : <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>Nobody worth the trouble is alive right now.</div>)}
        {tab === "crew" && (ids.length ? ids.map((id) => {
          const esc = strikeEscorts(c, id);
          return (
            <Row key={id} label={NAMED[id].name + " and their people"}
              sub={"With " + joinList(esc.map(stName)) + " · three fights, " + NAMED[id].name + " last"}
              right={"Lvl " + grade(lvlOf(c, id))} onClick={() => setStrikeSel({ kind: "crew", key: id })} tone={lvTone(Math.max(lvlOf(c, id), ...esc.map(stageLvl)))} />
          );
        }) : <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>Nobody worth the trouble is alive right now.</div>)}
        {tab === "group" && (groups.length ? groups.map((g) => {
          const top = Math.max(...g.stages.map(stageLvl));
          return (
            <Row key={g.key} label={g.n} sub={g.d + " " + g.stages.map(stName).join(", ")}
              right={"Lvl " + top} onClick={() => setStrikeSel({ kind: "group", key: g.key })} tone={lvTone(top)} />
          );
        }) : <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>There is no group left that you could attack.</div>)}
        {tab === "village" && (
          <>
            <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
              There are two ways. You can take the village: then you have to beat the guards, their best fighters and the Kage, and your Power has to be {lacks(70, pw)}. Or you attack once and leave.
            </div>
            {c.raid && <Row label={"Continue the assault on " + vName2(c.raid.vid)} sub={"Stage " + (c.raid.stage + 1) + " of 3"} right="Fight" onClick={() => setModal("raid")} tone={T.blood} />}
            {VILLAGES.filter((v) => there(c, v.id) && c.kages[v.id] && !c.destroyed.includes(v.name)).map((v) => (
              <Row key={v.id} label={"March on " + v.name}
                sub={ledBy(c, v) + (v.id === c.village ? " (your old village)" : "")}
                right={pw < 70 ? "Not strong enough" : "Invade"} onClick={() => startRaid(v.id)} disabled={!!c.raid || pw < 70} tone={T.blood} />
            ))}
            <Annexed c={c} />
            {!VILLAGES.some((v) => villageExists(c, v.id)) && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">There are no hidden villages yet. There are only clans.</div>}
            <Row label="Hit a village once" sub="One fight. The village is weaker afterward, which helps you if you want to take it later." right="Open" onClick={() => setModal("terror")} tone={T.blood + "88"} />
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
    const edge = H.all ? (c.akatsuki ? c.akatsuki.partner + " is with you, so you have the advantage." : "You have the advantage.")
      : H.i === 0 && H.first > 0 ? "They have not seen you yet, so you attack first."
      : H.i === 0 && H.first < 0 ? "They have seen you, so they attack first."
      : H.i > 0 ? "They know you are coming now." : "Even odds.";
    return (
      <Modal title={(H.kind === "group" ? "STRIKE: " : "MARKED: ") + H.label.toUpperCase()} accent={T.blood} onClose={close}>
        <div className="flex gap-2 mb-3">{H.stages.map((x, i) => <span key={i} style={{ flex: 1, height: 5, borderRadius: 99, background: i < H.i ? T.blood : T.line }} />)}</div>
        {!H.done && (
          <div className="sl-hit-live">
            <div style={{ color: T.dim, fontSize: 12 }} className="font-bold mb-1">Fight {H.i + 1} Of {H.stages.length}</div>
            <h2 className="text-lg font-bold">{s.n}</h2>
            <div style={{ color: T.dim, fontSize: 12 }} className="mb-2">{s.t} {"·"} Lvl {stageLvl(s)}</div>
            <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-4">{edge}</p>
            <button onClick={hitFight} disabled={c.actions < 1} style={{ background: c.actions < 1 ? T.panel2 : T.blood, color: c.actions < 1 ? T.dim : ON(), borderRadius: "var(--rad, 8px)" }} className="w-full py-3 font-bold">Fight</button>
            {c.actions < 1 && <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mt-2">You have no actions left this year. You can still do it next year, and after that you lose the trail.</div>}
            <button onClick={() => { commit((c2, L) => { if (c2.hit) P(L, "You called it off. " + c2.hit.tgt + " does not know that you were there.", "n"); c2.hit = null; }); setModal(null); }} style={{ color: T.dim }} className="w-full text-xs mt-2 py-2">Call it off</button>
          </div>
        )}
        {H.done && (
          <div className="sl-hit-done">
            <Lbl c={H.done === "won" ? T.gold : T.bad}>{H.done === "won" ? "It Is Done" : "It Failed"}</Lbl>
            <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-4">
              {H.done === "won"
                ? ((H.beat || []).length > 1 ? joinList(H.beat) + " are down." : (H.beat || [H.tgt])[0] + " is down.") + (H.paid ? " +" + money(H.paid) + "." : "") + " It will be in the Bingo Book tomorrow."
                : ((H.beat || []).length ? "You got through " + joinList(H.beat) + " and no further. " : "") + H.tgt + " got away, and knows your face now."}
            </p>
            <button onClick={close} style={{ background: T.blood, color: ON(), borderRadius: "var(--rad, 8px)" }} className="w-full py-3 font-bold">Close</button>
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
        <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-4">{st.d}</p>
        <button onClick={() => { setModal(null); raidFight(); }} style={{ background: T.blood, color: ON(), borderRadius: "var(--rad, 8px)" }} className="w-full py-3 font-bold">Push forward</button>
        <button onClick={() => { commit((c) => { c.raid = null; }); setModal(null); }} style={{ color: T.dim }} className="w-full text-xs mt-2 py-2">Call off the assault</button>
      </Modal>
    );
  })());
}
