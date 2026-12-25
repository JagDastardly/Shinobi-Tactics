/* modals/rule */
import { lvlOf } from "../world/calendar.js";
import React from "react";
import { GRAD_MAX, GRAD_MIN, ageWord, gradAge, gradLine, gradVote, signGradLaw } from "../systems/gradlaw.js";
import { oddsWord } from "../systems/scenes.js";
import { SERIF, T } from "../core/theme.js";
import { VILLAGES } from "../data/villages.js";
import { DUTIES } from "../data/training.js";
import { NAMED, TT, eraOf, rankLabel } from "../data/shinobi.js";
import { DESTRUCTIVE, canBurnVillage, hasDestructive } from "../world/named.js";
import { pardonOdds, pardonWord, roadBest } from "../life/road.js";
import { cap, namedTitle, villageExists } from "../world/kagelines.js";
import { joinList, lowerName } from "../war/greatwars.js";
import { DECREES, councilLoyalty, headOf, kageTitleFor, liveClans } from "../world/village.js";
import { cl, money } from "../core/helpers.js";
import { EYE_STAT_WORD, WAYS, kageTargets, strongestAlive, wayReady } from "../powers/eyes.js";
import { KAGE_JUTSU, VILLAGE_JUTSU } from "../powers/arts.js";
import { Bar, Chip, ON, glass } from "../ui/art.jsx";
import { Fold, Modal, Row } from "../ui/pieces.jsx";
import { grade } from "../core/grades.js";
import { isAnnexed, ledBy, there } from "../world/incidents.js";
import { Annexed } from "../ui/annexed.jsx";

/* the age children may graduate at, and the council's answer to moving it */
function GradLaw({ game }) {
  const { c, commit, spend } = game;
  const now = gradAge(c); const [to, setTo] = React.useState(now);
  return (
    <div className="sl-gradlaw">
      <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">THE GRADUATION AGE</div>
      <div style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-2">{gradLine(c)} Lower it and you have more shinobi, sooner, and some of them do not come home. Raise it and parents sleep, and the border is thinner.</div>
      <div className="flex items-center gap-3 mb-2">
        <input type="range" min={GRAD_MIN} max={GRAD_MAX} value={to} aria-label="Graduation age" onChange={(e) => setTo(Number(e.target.value))} style={{ flex: 1, accentColor: T.gold }} />
        <b style={{ fontFamily: SERIF, fontSize: 24, width: 34, textAlign: "right" }}>{to}</b>
      </div>
      <Row label={to === now ? "It stays at " + ageWord(now) : "Set it at " + ageWord(to)} sub={to === now ? "Move it to propose a change." : "The council votes: " + oddsWord(gradVote(c, to))} right={to === now ? "" : "Propose"} disabled={to === now || c.actions < 1}
        onClick={() => commit((c2, L) => { spend(c2); signGradLaw(c2, L, to); })} />
    </div>
  );
}

/* a long goal for one life, which can be changed. Not the Ninja Way, which cannot: that is data/nindo.js */
export function Ambition({ game }) {
  const { accent, c, wayUi, pw, wayFight, bt } = game;
  return <div className="sl-way mb-4">
        {(() => {
          const W = c.way && WAYS[c.way.id];
          if (!W) return (
            <>
              <div style={{ color: accent, letterSpacing: ".2em", fontSize: 12 }} className="mb-1 font-bold">AMBITION</div>
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">A long goal for this life. Each has seven steps, a reward for every one, and a fight at the end. You can change it or give it up.</div>
              {Object.entries(WAYS).map(([id, w]) => (
                <Row key={id} label={w.n} sub={w.d + " " + w.steps.length + " steps, ending in: " + w.steps[w.steps.length - 1].n + "."} right="Choose" onClick={() => wayUi("choose", id)} tone={w.col} />
              ))}
            </>
          );
          const done = c.way.done || {};
          const ready = wayReady(c);
          const fin = c.way.finished;
          const top = c.way.id === "strongest" ? strongestAlive(c) : null;
          const kg = c.way.id === "rogue" ? kageTargets(c) : [];
          const other = Object.keys(WAYS).find((k) => k !== c.way.id);
          let reached = false;
          return (
            <div style={{ ...glass(W.col) }} className="p-3.5">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <div style={{ color: W.col, letterSpacing: ".2em", fontSize: 12 }} className="font-bold">{W.tag}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>{fin ? "Finished in " + fin + " AH" : W.steps.filter((x) => done[x.id]).length + " of " + W.steps.length}</div>
              </div>
              <div style={{ color: T.soft, fontFamily: SERIF }} className="text-xs mb-2">{W.d}</div>
              {W.steps.map((x, i) => {
                const isDone = !!done[x.id];
                const cur = !isDone && !reached;
                if (cur) reached = true;
                return (
                  <div key={x.id} className="flex gap-2.5 py-1.5 sl-way-step" data-done={isDone ? "1" : "0"} style={{ borderTop: i ? "1px solid " + T.line : "none", opacity: !isDone && !cur ? 0.55 : 1 }}>
                    <div style={{ width: 22, height: 22, borderRadius: 99, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800,
                      background: isDone ? W.col : cur ? W.col + "22" : "transparent", color: isDone ? ON() : cur ? W.col : T.dim, border: "1px solid " + (isDone || cur ? W.col : T.line) }}>{isDone ? "\u2713" : i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2"><span style={{ color: T.text, fontSize: 12.5 }} className="font-semibold">{x.n}</span><span style={{ color: T.dim, fontSize: 12, flexShrink: 0 }}>{isDone ? done[x.id] + " AH" : x.now(c)}</span></div>
                      <div style={{ color: T.dim, fontSize: 12 }}>{x.d}{x.gain && !isDone ? " Reward: " + Object.entries(x.gain).map(([k, n]) => "+" + n + " " + (EYE_STAT_WORD[k] || k)).join(", ") + "." : ""}</div>
                    </div>
                  </div>
                );
              })}
              {!fin && ready && c.way.id === "strongest" && (top
                ? <Row label={"Challenge " + NAMED[top].name} sub={"The strongest name alive in the Bingo Book: " + namedTitle(c, top) + ", power " + grade(lvlOf(c, top)) + ". You are at " + grade(pw) + ". Win in front of witnesses."} right="Challenge" onClick={() => wayFight("top", top)} disabled={c.actions < 1 || !!bt} tone={W.col} />
                : <Row label="Claim it" sub="There is nobody alive left in the Bingo Book to challenge. Nobody is going to argue." right="Claim" onClick={() => wayUi("claim")} tone={W.col} />)}
              {!fin && ready && c.way.id === "rogue" && (kg.length
                ? kg.map((k) => <Row key={k.vid} label={"Take " + k.name + "'s head"} sub={k.title + " of " + k.village + ", power " + grade(lvlOf(c, k.id)) + ". You are at " + grade(pw) + "."} right="Go" onClick={() => wayFight("kage", k.id, k.vid)} disabled={c.actions < 1 || !!bt} tone={W.col} />)
                : top || strongestAlive(c) ? <Row label={"Take " + NAMED[strongestAlive(c)].name + "'s head"} sub="There are no Kage yet. The strongest name alive will do." right="Go" onClick={() => wayFight("kage", strongestAlive(c), null)} disabled={c.actions < 1 || !!bt} tone={W.col} /> : null)}
              {!fin && !ready && <div style={{ color: T.dim, fontSize: 12 }} className="mt-2">The last step opens when every step above it is done.</div>}
              {c.way.id === "rogue" && !c.rogue && <div style={{ color: T.dim, fontSize: 12 }} className="mt-1">The first step is to leave your village, under Allegiance.</div>}
              <div className="flex gap-3 mt-2" style={{ fontSize: 12 }}>
                <button onClick={() => wayUi("choose", other)} style={{ color: T.soft, textDecoration: "underline" }}>Change to {WAYS[other].n.replace(/^The /, "the ")}</button>
                <button onClick={() => wayUi("leave")} style={{ color: T.dim, textDecoration: "underline" }}>Give it up</button>
              </div>
            </div>
          );
        })()}
  </div>;
}

/* everything about your rank and the work that comes with it */
function Career({ game }) {
  const { accent, setModal, c, pw, canAcademy, openExam, canExam, canJonin, joninOdds, promote, canAnbu, joinAnbu, canElite, V, canKage, patrolUi, doDuty } = game;
  return <>
    {(c.rank < 1 && !c.rogue) && <p style={{ color: T.soft, fontFamily: SERIF }}>Your career begins at six, with the Academy.</p>}
    {c.rogue && <p style={{ color: T.soft, fontFamily: SERIF }} className="mb-2">A missing-nin has no rank. The way back is a pardon, under Allegiance.</p>}
    {c.founded && <p style={{ color: T.soft, fontFamily: SERIF }} className="mb-2">You are {c.rankName} of {c.founded.name}, {c.founded.land}. There is no rank above this one.</p>}
    <Fold k="ranks">
      {canAcademy && <Row label={eraOf(c).hideVillages ? "Go to your first battle" : "Sit " + TT(c, "grad")} sub={eraOf(c).hideVillages ? "No exam, no ceremony. They hand you a blade and point." : "Three stages: clones, accuracy, and a sparring match."} right="Enter" onClick={() => openExam("academy")} tone={accent} />}
      {!c.rogue && !c.founded && <>
        <Row label={eraOf(c).hideVillages ? "Prove yourself in the field" : "Enter " + TT(c, "exam")} sub={canExam ? (eraOf(c).hideVillages ? "Two fights with the clan head watching. Win both." : "Written test, the forest, then the arena.") : c.rank > 2 ? "Already passed" : c.rank < 2 ? "Graduate first" : "Not eligible this year"} onClick={() => openExam("chunin")} disabled={!canExam} tone={canExam ? accent : null} />
        <Row label={"Accept " + TT(c, "jonin")}
          sub={canJonin
            ? (c.joninVacancy
                ? "A place on the roll is open. Power " + grade(pw) + ", standing " + c.standing + ", " + c.jutsu.length + " techniques: about " + Math.round(joninOdds(c)) + "% they take you."
                : "The roll is at strength: fifty of them, all breathing. Nothing opens until somebody dies or stands down.")
            : "Requires 2 years at " + rankLabel(c, 3)}
          right={canJonin && c.joninVacancy ? "~" + Math.round(joninOdds(c)) + "%" : canJonin ? "Roll full" : null}
          onClick={() => promote(4)} disabled={!canJonin} tone={canJonin && c.joninVacancy ? accent : null} />
        {(!eraOf(c).hideVillages || c.anbu) && <Row label={c.anbu ? TT(c, "anbuName") + ", you are " + c.anbu.code + (c.anbu.alias ? ", " + c.anbu.alias : "") : "Answer " + TT(c, "anbu")}
          sub={c.anbu ? "Open the black ops file" : canAnbu ? (c.age < 14 ? "They do not usually take anyone this young. They are watching you anyway." : "Masks, black ops, no names") : "Requires age 11 and power C"}
          right={c.anbu ? "Open" : "Join them"} onClick={() => (c.anbu ? setModal("anbu") : joinAnbu())} disabled={!c.anbu && !canAnbu} tone={c.anbu ? T.epic : null} />}
        <Row label={"Accept promotion to " + rankLabel(c, 5)} sub={canElite ? "The rank above jonin, and the paperwork that comes with it" : "Requires 2 years at " + rankLabel(c, 4)} onClick={() => promote(5)} disabled={!canElite} />
        <Row label={"Stand for " + (eraOf(c).kage || V.kage)} sub={canKage ? "They will vote" : "Requires " + rankLabel(c, 4) + ", age 22, standing 65"} onClick={() => promote(6)} disabled={!canKage} />
      </>}
    </Fold>
      {!c.rogue && c.rank >= 2 && (
        <>
          <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold sl-patrol-h">BORDER PATROL</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Three stops along the line. Whatever is crossing, you decide what to do about it.</div>
          {c.patrol && !c.patrol.done
            ? <Row label="Back to the patrol" sub={"Stop " + (c.patrol.step + 1) + " of " + c.patrol.list.length + " along " + c.patrol.where} right="Go" onClick={() => setModal("patrol")} tone={accent} />
            : <Row label="Walk the border patrol" sub={(c.patrols ? "Walked " + c.patrols + " time" + (c.patrols === 1 ? "" : "s") + ". " : "") + "Smugglers, scouts, missing-nin, beasts" + (c.war ? " and enemy patrols" : "") + ". Pay, standing, Chakra and Speed."} right="1 action" onClick={() => patrolUi("start")} disabled={c.actions < 1} tone={accent} />}
        </>
      )}
      {!c.rogue && c.rank >= 3 && (() => {
        /* the work that comes with the rank, rather than the mission board
           a twelve-year-old picks from. Repeatable, one action each. */
        const mine = DUTIES.filter((d) => d.id !== "border" && c.rank >= d.min && c.rank <= d.max && (!d.vill || !eraOf(c).hideVillages));
        if (!mine.length) return null;
        const served = Object.values(c.dutyLog || {}).reduce((a, b) => a + b, 0);
        return (
          <>
            <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">DUTIES OF YOUR RANK</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              {c.rank >= 4
                ? "A jonin is not asked, they are assigned, and the village runs on who takes which of these."
                : "Chunin do not only take missions. These are the rotations the Kage's office puts your name down for."}
              {served ? " You have served " + served + (served === 1 ? " rotation." : " rotations.") : ""}
            </div>
            {mine.map((d) => {
              const done = (c.dutyLog || {})[d.id] || 0;
              return <Row key={d.id} label={d.n} sub={d.d + (done ? " \u00b7 served " + done + "\u00d7" : "")}
                right={"1 action, " + money(d.pay[0]) + "+"} onClick={() => doDuty(d)} disabled={c.actions < 1}
                tone={d.dark ? T.blood : T.dim} />;
            })}
          </>
        );
      })()}
  </>;
}
export function careerModal(game) { return game.modal === "path" ? <Modal wide title="CAREER" accent={game.accent} onClose={() => game.setModal(null)}><Career game={game} /></Modal> : null; }

/* who you belong to: staying, moving, leaving, coming back, starting your own */
export function allegianceModal(game) {
  const { modal, accent, setModal, c, isLeader, emigrate, seekPardon, defect, recruitClan, pw, vName, setVName, vLand, setVLand, foundVillage, canFound } = game;
  return (modal === "allegiance" && (
    <Modal wide title="ALLEGIANCE" accent={accent} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">{c.rogue ? "You belong to nobody. Here is how that could change." : c.founded ? "You answer to nobody but the people inside your own walls." : "Which village you serve, and every way of changing that."}</p>
      {!c.rogue && !c.founded && !isLeader(c) && (
        <>
          <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">MOVE TO ANOTHER VILLAGE</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">Emigrate legally. Costs {money(60000)}, drops your standing to 25 and your rank to {rankLabel(c, 3)}, and you lose your squad. You keep your life.</div>
          {VILLAGES.filter((v) => v.id !== c.village && !c.razed.includes(v.name) && !isAnnexed(c, v.id)).map((v) => (
            <Row key={v.id} label={"Move to " + (villageExists(c, v.id) ? v.name : "the " + v.land)} sub={villageExists(c, v.id) ? v.hidden + " · " + v.land : "No hidden village there yet: just the country"} right={money(60000)} onClick={() => emigrate(v.id)} disabled={c.ryo < 60000 || c.actions < 1} />
          ))}
        </>
      )}
      {c.rogue && <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">COME HOME</div>}
      {c.rogue && <Row label="Seek a pardon" sub={pardonWord(pardonOdds(c)) + (roadBest(c).f > 0 ? " The further down a road home you are, the better your odds." : " Long odds at " + c.infamy + " infamy.")} onClick={seekPardon} />}
      {!c.rogue && !c.founded && c.rank >= 2 && <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">DEFECT</div>}
      {!c.rogue && !c.founded && c.rank >= 2 && <Row label={eraOf(c).hideVillages ? "Walk out on the clan" : "Defect from the village"} sub={eraOf(c).hideVillages ? "Take your name off the roll and go. Clanless, hunted, and worth something dead." : "Slash your headband. You become a missing-nin: hunted, with no rank, no squad and no pay."} right={eraOf(c).hideVillages ? "Ronin" : "Rogue"} onClick={defect} tone={T.blood + "66"} />}
      {!c.founded && c.rank >= 2 && <>
        <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2">FOUND YOUR OWN VILLAGE</div>
        <Row label="Gather a clan to your banner" sub={c.coalition.length ? "With you: " + c.coalition.join(", ") : "Three clans, or nobody takes you seriously"} right={c.coalition.length + "/3"} onClick={recruitClan} disabled={c.age < 16} />
        <div style={{ background: T.panel, border: "1px solid " + T.line, borderRadius: 8 }} className="p-3">
          <div className="text-sm font-semibold mb-1">Break ground</div>
          <div style={{ color: T.dim }} className="text-xs mb-3">Needs 3 clans, power A, {money(200000)}, age 18. You have {c.coalition.length} clans, power {grade(pw)}, {money(c.ryo)}.</div>
          <input value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Village name (e.g. Tsuki)" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text, borderRadius: 8 }} className="w-full px-3 py-2 text-sm outline-none mb-2" />
          <input value={vLand} onChange={(e) => setVLand(e.target.value)} placeholder="Land (e.g. Iron, Rivers, Ash)" style={{ background: T.ink, border: "1px solid " + T.line, color: T.text, borderRadius: 8 }} className="w-full px-3 py-2 text-sm outline-none mb-2" />
          {vName.trim() && (() => {
            const raw = vName.trim().replace(/gakure$/i, "").replace(/kage$/i, "").replace(/[^A-Za-z'\- ]/g, "").trim();
            const b = raw ? raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase() : "Kage";
            const ld = vLand.trim() ? (/^land/i.test(vLand.trim()) ? vLand.trim() : "Land of " + vLand.trim()) : "an unclaimed valley";
            return (
              <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 8 }} className="p-2.5 mb-2">
                <div style={{ fontFamily: SERIF, fontSize: 13 }}>
                  <b>{b}gakure</b>, {ld}
                </div>
                <div style={{ color: T.gold, fontSize: 12 }} className="mt-0.5">
                  You: First {b}kage · your heir: Second {b}kage · then Third, Fourth, and on
                </div>
              </div>
            );
          })()}
          <button onClick={foundVillage} disabled={!canFound || !vName.trim()} style={{ background: canFound && vName.trim() ? T.gold : T.panel2, color: canFound && vName.trim() ? "#0b0d11" : T.dim, border: "1px solid " + T.line, borderRadius: 8 }} className="w-full py-2.5 font-bold text-sm">Found the village and take the hat</button>
        </div>
      </>}
      {c.founded && <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">You are {c.rankName} of {c.founded.name}, {c.founded.land}. There is no rank above this one.</div>}
      {c.founded && <p style={{ color: T.dim, fontFamily: SERIF }}>You founded {c.founded.name}, in {c.founded.land}.</p>}
      {c.rank < 2 && !c.rogue && <p style={{ color: T.dim, fontFamily: SERIF }}>There is nothing for you to decide here until you are a Genin.</p>}
    </Modal>
  ));
}

/* attacking people and places. Nothing in here is asked of you */
export function hostileModal(game) {
  const { modal, accent, setModal, c, pw, shadowKillOdds, rule, setStrikeSel, raidStage, raidFight, startRaid, razeVillage, V } = game; void accent;
  return (modal === "hostile" && (
    <Modal wide title="HOSTILE OPERATIONS" accent={T.blood} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontFamily: SERIF }} className="text-sm mb-3">Attacks you start yourself. Every one of them has consequences: for your name, your village and the people around you.</p>
      {!c.rogue && !eraOf(c).hideVillages && villageExists(c, c.village) && c.kages[c.village] && c.rank >= 2 && c.rank < 6 && (
        <>
          <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">AGAINST YOUR OWN KAGE</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
            {c.kages[c.village].name} holds the seat of {eraOf(c).kage || V.kage}. {c.anbu ? "There are three ways to take it and only one of them leaves nobody the wiser." : "There are two ways to take it and only one of them leaves you welcome here."}
          </div>
          {c.anbu && (
            <Row label={"Take " + c.kages[c.village].name + " in their sleep"}
              sub={"ANBU training means you do not have to be seen doing this. About " + Math.round(shadowKillOdds(c)) + "% you are gone before the body is found and nobody ever has a name for it. The rest, they wake up and it becomes exactly the fight the loud way would have been."}
              right={"~" + Math.round(shadowKillOdds(c)) + "% clean"} onClick={() => rule("shadow")} tone={T.epic} />
          )}
          <Row label={"Assassinate " + c.kages[c.village].name} sub="Kill them and run. Infamy 100, every hunter alive on your trail, and their signature technique." right="Rogue" onClick={() => rule("kill")} tone={T.blood} />
          <Row label="Stage a coup" sub={c.rank >= 5 && c.standing >= 70 ? "Kill them and claim the seat as a succession. The village mostly goes along with it." : "Requires " + rankLabel(c, 5) + " and standing 70. Without that, nobody would accept you"} right="Seize the hat" onClick={() => rule("coup")} disabled={c.rank < 5 || c.standing < 70} tone={c.rank >= 5 && c.standing >= 70 ? T.gold : null} />
        </>
      )}
      {(c.rogue || c.akatsuki) && (
        <>
          <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-5 mb-1 font-bold sl-strikes">STRIKES ON PEOPLE</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
            Go after one named shinobi, that shinobi and the people who stand with them, a whole fighting group, or a village. Every target is a run of real fights, one action each.
          </div>
          {c.hit && !c.hit.done && c.hit.stages[c.hit.i] && <Row label={"Continue: " + c.hit.label} sub={"Fight " + (c.hit.i + 1) + " of " + c.hit.stages.length + ": " + c.hit.stages[c.hit.i].n} right="Go" onClick={() => setModal("hit")} tone={T.blood} />}
          <Row label="Choose a target" sub={(c.hits ? c.hits + " done so far. " : "") + "Infamy " + c.infamy + (c.bounty ? ", bounty " + money(c.bounty) : "")} right="Open" onClick={() => { setStrikeSel(null); setModal("strike"); }} tone={T.blood} />
        </>
      )}
      {!eraOf(c).hideVillages && (
        <>
          <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-5 mb-1 font-bold">INVADE A VILLAGE</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-3">
            Three fights: the gate, their best, then the Kage. Win all three and the village falls and everything in it is yours. Needs power A. Marching on your own village makes you a missing-nin the moment you set out.
          </div>
          {c.raid ? <Row label={"Continue the assault on " + VILLAGES.find((v) => v.id === c.raid.vid).name} sub={"Stage " + (c.raid.stage + 1) + " of 3: " + raidStage(c, c.raid.vid, c.raid.stage).n} right="Fight" onClick={() => { setModal(null); raidFight(); }} tone={T.blood} />
            : VILLAGES.filter((v) => there(c, v.id) && c.kages[v.id]).map((v) => {
              const gone = c.destroyed.includes(v.name);
              return <Row key={v.id} label={v.name} sub={gone ? "Already taken" : ledBy(c, v) + (v.id === c.village ? " (your own village)" : "")}
                right={gone ? "Fallen" : "Invade"} onClick={() => startRaid(v.id)} disabled={gone || pw < 70} tone={v.id === c.village ? T.blood + "66" : null} />;
            })}
          {!c.raid && <Annexed c={c} />}
        </>
      )}
      {c.canRaze.length > 0 && (
        <>
          <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">DESTROY A FALLEN VILLAGE</div>
          <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
            {canBurnVillage(c)
              ? "Their leader is dead and nothing is holding the line. With " + (hasDestructive(c) ? c.natures.filter((n) => DESTRUCTIVE.includes(n)).join(" or ") : "Fury") + " you can finish it in a night."
              : "You could level it if you had a nature that burns (Fire, Lava, Explosion, Scorch, Boil, Dust or Storm) or the forbidden technique Fury."}
          </div>
          {c.canRaze.map((vid) => {
            const v = VILLAGES.find((x) => x.id === vid);
            return <Row key={vid} label={"Raze " + v.name + " to the ground"} sub={canBurnVillage(c) ? "Nothing rebuilt, nobody left, and every surviving village united against you." : "Requires a destructive chakra nature, or Fury"} right="Burn" onClick={() => razeVillage(vid)} disabled={!canBurnVillage(c)} tone={canBurnVillage(c) ? T.blood : null} />;
          })}
        </>
      )}
      <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">TERROR STRIKES ON A VILLAGE</div>
      <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
        Hit a village without trying to take it. One fight each, and every strike leaves permanent damage that thins their defenders when you do come for the Kage's office.
      </div>
      <Row label="Choose a target village" sub={Object.keys(c.vdamage).length ? Object.entries(c.vdamage).map(([k, v2]) => VILLAGES.find((x) => x.id === k).short + " " + v2 + "%").join(" · ") : "No village has been hit yet"} right="Open" onClick={() => setModal("terror")} tone={T.blood + "66"} />
    </Modal>
  ));
}

export function settlementModal(game) {
  const { modal, c, setModal, settle } = game;
  return (modal === "settlement" && c.settlement && !c.settlement.taken && (() => {
    const st = c.settlement;
    const names = joinList(st.foes.map((f) => f.name));
    return (
      <Modal wide title="THE TERMS" accent={T.gold} onClose={() => setModal(null)}>
        <p style={{ fontFamily: SERIF, color: T.soft }} className="text-sm mb-4">
          {cap(lowerName(st.war))} is over and you won it. {cap(names)} {st.foes.length > 1 ? "have" : "has"} sent envoys with nothing to offer and no position to offer it from. What you write down now is what the next generation inherits.
        </p>
        <Row label="Demand reparations" sub="They pay now and every year for a decade. Their economy carries the war long after the fighting stops." right="Treasury" onClick={() => settle("reparations")} tone={T.gold} />
        <Row label="Disarm them" sub="Walls down, ANBU halved, no army for a generation. They stay standing and they stay harmless." right="Defences" onClick={() => settle("disarm")} tone={T.blood} />
        <Row label="Install your own Kage" sub="Their office, your appointment. The village survives intact and answers to you." right="+18 infamy" onClick={() => settle("puppet")} tone={T.epic} />
        <Row label="Redraw the border" sub="Take the country you fought over. Their maps get reprinted and the villages on it wake up somewhere else." right="Territory" onClick={() => settle("land")} tone={T.blood} />
        <Row label="Take their archives" sub="Their technique scrolls, open to you. Their jonin will call it worse than losing the war, and you will learn two things from it." right="+2 jutsu" onClick={() => settle("scrolls")} tone={T.epic} />
        <Row label="Take hostages" sub="Children of their ruling houses, living in your village as guests. The oldest guarantee there is." right="Guarantee" onClick={() => settle("hostage")} />
        <Row label="Bind them to your next war" sub="They field shinobi under your banner whenever you march. Sworn to you, on paper you wrote." right="Conscript" onClick={() => settle("conscript")} tone={T.blood} />
        <Row label="Demand their jinchuriki" sub="A person, listed in the terms between the reparations and the border. Three villages will call it what it is." right="+20 infamy" onClick={() => settle("beast")} tone={T.epic} />
        <Row label="Try their commanders" sub="They answer for what was done at the front, in a court you convene, before judges you choose." right="+14 standing" onClick={() => settle("trial")} tone={T.gold} />
        <Row label="Write terms they can live with" sub="They keep their walls, their Kage and their pride. It buys you something no treasury can." right="+18 standing" onClick={() => settle("terms")} />
      </Modal>
    );
  })());
}

export function ruleModal(game) {
  const { modal, isLeader, c, V, setModal, council, heirName, stepDown, rule, setSummitPick, setSummitAgenda,
    buildList, pw, reclaimSeat, kageJutsu, warPick, setWarPick } = game;
  return (modal === "rule" && isLeader(c) && (() => {
    const seat = c.founded ? c.founded.name : eraOf(c).hideVillages ? "the " + c.clan + " clan" : V.name;
    return (
      <Modal wide title={("RULING " + seat).toUpperCase()} accent={T.gold} onClose={() => setModal(null)}>
        <p style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-3">You are {c.rankName}. The seat pays {money(40000 + c.rule.built.length * 20000 + (c.rule.built.includes("anbu") ? 40000 : 0))} a year on its own.</p>
        {c.vil && (
          <>
            <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: 8 }} className="p-3 mb-3">
              <div className="flex justify-between items-baseline mb-2">
                <div className="text-sm font-bold">{c.vil.name}</div>
                <div style={{ color: T.gold }} className="text-xs font-bold">Treasury {money(c.vil.treasury)}</div>
              </div>
              {[["Morale", c.vil.morale, T.good], ["Prosperity", c.vil.prosperity, T.gold], ["Defence", c.vil.defense, T.ck], ["Council loyalty", councilLoyalty(c.vil), councilLoyalty(c.vil) < 35 ? T.bad : T.epic]].map(([l, val, col]) => (
                <div key={l} className="mb-1.5">
                  <div className="flex justify-between text-xs mb-1"><span style={{ color: T.dim }}>{l}</span><b>{val}</b></div>
                  <Bar v={val} max={100} col={col} h={4} />
                </div>
              ))}
              <div style={{ color: T.dim }} className="text-xs mt-2">{c.vil.shinobi} active shinobi on the rolls · generation {c.vil.gen} · reigning since your {c.vil.reignStart}th year</div>
              {councilLoyalty(c.vil) < 35 && <div style={{ color: T.bad }} className="text-xs mt-1 font-bold">The council is meeting without you. Win them back or replace them.</div>}
            </div>
            {c.vil.history.length > 0 && (
              <div className="mb-3">
                <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mb-1 font-bold">THOSE WHO CAME BEFORE</div>
                {c.vil.history.map((h, i) => <div key={i} style={{ color: T.soft, fontFamily: SERIF }} className="text-xs">{h.title} {h.name}: years {h.from} to {h.to}, {h.deed}</div>)}
              </div>
            )}
            <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mb-2 font-bold">THE COUNCIL</div>
            {c.vil.council.map((m, i) => (
              <div key={i} style={{ background: T.panel, border: "1px solid " + T.line, borderRadius: 8 }} className="p-2.5 mb-2">
                <div className="flex justify-between items-baseline">
                  <div><span className="text-sm font-semibold">{m.name}</span> <span style={{ color: T.dim }} className="text-xs">· {m.role} · {m.stance}</span></div>
                  <b style={{ color: m.loyalty < 35 ? T.bad : m.loyalty > 70 ? T.good : T.gold }} className="text-xs">{m.loyalty}</b>
                </div>
                <div className="mt-1.5"><Bar v={m.loyalty} max={100} col={m.loyalty < 35 ? T.bad : T.good} h={3} /></div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => council("court", i)} style={{ background: T.panel2, border: "1px solid " + T.line, color: T.text, borderRadius: 6, fontSize: 12 }} className="px-2.5 py-1 font-semibold">Win them over</button>
                  <button onClick={() => council("dismiss", i)} style={{ background: T.panel2, border: "1px solid " + T.blood + "55", color: T.bad, borderRadius: 6, fontSize: 12 }} className="px-2.5 py-1 font-semibold">Dismiss</button>
                </div>
              </div>
            ))}
            <Row label="Replace the entire council" sub="One night, five new names, and a village that stops asking questions." right="Purge" onClick={() => council("purge")} tone={T.blood + "66"} />

            <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">DECREES</div>
            <div style={{ color: T.dim }} className="text-xs mb-2">The council votes on each one. Loyalty {councilLoyalty(c.vil)} plus your Intellect decides whether it passes.</div>
            {DECREES.map((d) => {
              const done = c.vil.decrees.includes(d.id);
              return <Row key={d.id} label={d.n + (d.dark ? " ◆" : "")} sub={done ? "In force: " + d.t : d.d + " " + d.t + (d.cost ? " Costs " + money(d.cost) + "." : "")}
                right={done ? "In force" : "Propose"} onClick={() => council("decree", d.id)} disabled={done} tone={done ? T.gold + "55" : d.dark ? T.blood + "55" : null} />;
            })}

            {!eraOf(c).hideVillages && !c.founded && <GradLaw game={game} />}
            <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-1 font-bold">SUCCESSION</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
              You can step down at any age. {heirName(c) ? "The seat would pass to " + heirName(c) + " as " + kageTitleFor(c.vil, c.vil.gen + 1) + "." : "Name a successor first."}
            </div>
            <Row label="Step down and stay in the village" sub="You become an Elder. You keep playing this life; someone else carries the hat." right="Retire" onClick={() => stepDown("retire")} />
            <Row label={"Step down and play as " + heirName(c)} sub={"Jump a generation. You take over as " + kageTitleFor(c.vil, c.vil.gen + 1) + ", inheriting the village, its council, its buildings and its allies."} right="Continue the line" onClick={() => stepDown("succeed")} tone={T.gold} />
          </>
        )}
        <div className="flex flex-wrap gap-2 mb-4">
          {c.rule.allies.map((a) => <Chip key={a} col={T.good}>Allied: {eraOf(c).hideVillages ? "the " + a + " clan" : (VILLAGES.find((v) => v.id === a) ? VILLAGES.find((v) => v.id === a).name : a)}</Chip>)}
          {c.rule.apprentice && <Chip col={T.epic}>Student: {c.rule.apprentice.name} ({c.rule.apprentice.pw})</Chip>}
          {c.rule.successor && <Chip col={T.gold}>Successor: {c.rule.successor}</Chip>}
        </div>

        <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mb-2 font-bold">GOVERNING</div>
        {!eraOf(c).hideVillages && <Row label={"Host " + TT(c, "exam")} sub="Every village sends genin. Every daimyo sends money." right="+¥80k to 200k" onClick={() => rule("exams")} />}
        {eraOf(c).hideVillages && <Row label="Muster the clan for the season" sub="Count the fighters, arm them, and decide which lord is worth answering this year." right="+¥40k to 90k" onClick={() => rule("exams")} />}
        <Row label={eraOf(c).hideVillages ? "Sell your fighters to a daimyo" : "Assign your best squads"} sub={eraOf(c).hideVillages ? "A lord in another country is paying well and asking nothing." : "Put your elite on the high-paying contracts and take a cut."} right="+¥60k to 160k" onClick={() => rule("assign")} />
        <Row label={eraOf(c).hideVillages ? "Call the clans to a table" : "Call a Kage Summit"} sub={"Set an agenda, choose who is in the room, and live with what they sign. Intellect " + grade(c.stats.int) + (c.pacts && Object.keys(c.pacts).filter((k) => c.pacts[k] > c.year).length ? " · " + Object.keys(c.pacts).filter((k) => c.pacts[k] > c.year).length + " pact(s) holding" : "")} right="Summit" onClick={() => { setSummitPick([]); setSummitAgenda("alliance"); setModal("summit"); }} tone={T.gold} />
        <Row label={eraOf(c).hideVillages ? "Take in exiles" : "Pardon a missing-nin"} sub={eraOf(c).hideVillages ? "Broken clans have survivors and nowhere to go." : "Bring someone in from the cold and put them to work."} right="+5 standing" onClick={() => rule("pardon")} />
        <Row label={c.rule.apprentice ? "Train " + c.rule.apprentice.name : "Take a personal student"} sub={c.rule.apprentice ? "They grow every year whether you teach them or not." : eraOf(c).hideVillages ? "Pick one of the clan children and raise them yourself." : "Pick someone out of the Academy and raise them yourself."} right={c.rule.apprentice ? "Power " + grade(c.rule.apprentice.pw) : "New"} onClick={() => rule("apprentice")} />
        <Row label="Name your successor" sub={c.rule.successor ? "Currently " + c.rule.successor : "Decide who gets the seat when you are gone."} onClick={() => rule("successor")} />

        <div style={{ color: T.dim, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">BUILD</div>
        {buildList(c).map((b) => {
          const done = c.rule.built.includes(b.id);
          return <Row key={b.id} label={b.n} sub={done ? b.e : b.d + ": " + b.e} right={done ? "Built" : money(b.cost)} onClick={() => rule("build", b.id)} disabled={done || c.ryo < b.cost} tone={done ? T.gold + "55" : null} />;
        })}

        {c.succession && (
          <>
            <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">INHERITED CLAIM</div>
            <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm mb-2">
              {c.succession.holder} has the seat at {c.succession.seat}, given to them the week your parent died. You were {c.age === undefined ? "a child" : "too young"} and the council said so out loud.
            </div>
            <Row label={"Put yourself forward for the seat"} sub={"On your own record, not your parent's. Power " + grade(pw) + ", standing " + c.standing + ", rank " + c.rankName + ", all of it is being weighed."} right="Claim" onClick={reclaimSeat} disabled={c.actions < 1 || c.rank < 4} tone={T.gold} />
          </>
        )}
        {(() => {
          const vj = VILLAGE_JUTSU[c.village];
          const all = KAGE_JUTSU.concat(vj ? [vj] : []);
          return (
            <>
              <div style={{ color: T.gold, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">THE ARCHIVE UNDER THE TOWER</div>
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
                Techniques the seat comes with. The last one on this list belongs to {c.founded ? c.founded.name : (VILLAGES.find((v) => v.id === c.village) || {}).name} and to nobody else.
              </div>
              {all.map((m) => {
                const got = c.jutsu.includes(m.name);
                const sig = vj && m.name === vj.name;
                return <Row key={m.name} label={m.name + (sig ? " · this village only" : "")} sub={got ? "Yours." : m.d}
                  right={got ? "Learned" : "Tier " + m.tier} onClick={() => kageJutsu(m.name)}
                  disabled={got || c.actions < 1} tone={got ? null : sig ? T.gold : null} />;
              })}
            </>
          );
        })()}
        <div style={{ color: T.blood, letterSpacing: ".2em", fontSize: 12 }} className="mt-4 mb-2 font-bold">DECLARE WAR</div>
        {c.war ? <div style={{ color: T.dim, fontFamily: SERIF }} className="text-sm">You are already fighting {c.war.name}.</div> : (() => {
          const clanMode = eraOf(c).hideVillages;
          const targets = clanMode
            ? liveClans(c).filter((x) => x !== c.clan).map((x) => ({ key: x, label: "the " + x + " clan", sub: c.rule.allies.includes(x) ? "Currently sworn to you. Breaking that will cost you." : "Led by " + headOf(c, x) }))
            : VILLAGES.filter((v) => v.id !== c.village && there(c, v.id) && c.kages[v.id] && !c.destroyed.includes(v.name)).map((v) => ({ key: v.id, label: v.name, sub: c.rule.allies.includes(v.id) ? "Currently your ally. Breaking it will cost you standing." : ledBy(c, v) }));
          const n = warPick.length;
          return (
            <>
              <div style={{ color: T.dim, fontFamily: SERIF }} className="text-xs mb-2">
                Choose as many as you mean to fight. Every one you add opens its own front, costs you starting momentum, and they will talk to each other about you.
              </div>
              {targets.map((t) => {
                const on = warPick.includes(t.key);
                return (
                  <button key={t.key} onClick={() => setWarPick(on ? warPick.filter((x) => x !== t.key) : warPick.concat([t.key]))}
                    style={{ background: on ? T.blood + "22" : T.panel, border: "1px solid " + (on ? T.blood : T.line), borderRadius: 8 }}
                    className="w-full text-left px-3 py-2.5 mb-1.5 flex items-center gap-3">
                    <span style={{ width: 16, height: 16, borderRadius: 4, border: "1px solid " + (on ? T.blood : T.line), background: on ? T.blood : "transparent", color: "#fff", fontSize: 12, lineHeight: "15px", textAlign: "center" }}>{on ? "\u2713" : ""}</span>
                    <span style={{ flex: 1 }}>
                      <span className="text-sm font-semibold" style={{ color: on ? T.text : T.soft }}>{cap(t.label)}</span>
                      <span style={{ color: T.dim, display: "block", fontSize: 12 }}>{t.sub}</span>
                    </span>
                  </button>
                );
              })}
              {!clanMode && <Annexed c={c} />}
              {n > 0 && (
                <div style={{ background: T.panel2, border: "1px solid " + T.blood + "66", borderRadius: 8 }} className="p-3 mt-2">
                  <div style={{ fontFamily: SERIF }} className="text-sm mb-1">
                    {n === 1 ? "One war." : n + " at once: " + joinList(warPick.map((k) => clanMode ? "the " + k : (VILLAGES.find((v) => v.id === k) || {}).name)) + "."}
                  </div>
                  <div style={{ color: n >= 3 ? T.bad : T.dim }} className="text-xs mb-2">
                    {n === 1 ? "Starting momentum 50%."
                      : "Starting momentum " + cl(50 - (n - 1) * 8) + "%. " + (n >= 3 ? "Nobody on your council thinks this is survivable." : "Your council has asked you to reconsider.")}
                    {c.rule.allies.length ? " " + c.rule.allies.length + " sworn to you, none of them committed until you call them." : " You have nobody sworn to you."}
                  </div>
                  <button onClick={() => { rule(clanMode ? "declareClan" : "declare", warPick.slice()); setWarPick([]); }}
                    style={{ background: T.blood, color: "#fff", borderRadius: 8 }} className="w-full py-2.5 font-bold text-sm">
                    Declare war on {n === 1 ? "them" : "all " + n}
                  </button>
                </div>
              )}
            </>
          );
        })()}
      </Modal>
    );
  })());
}
