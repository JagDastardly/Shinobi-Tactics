/* modals/rule */
import { askHunt, canHunter, headOdds, headOf as postHeldBy, hunterOdds, postBar, wayOf } from "../systems/hunters.js";
import { hostOf } from "../systems/wonWars.js";
import { costWord } from "../core/time.js";
import { slateHangs } from "../systems/register.js";
import { lvlOf } from "../world/calendar.js";
import React from "react";
import { GRAD_MAX, GRAD_MIN, ageWord, chuninAge, gradAge, gradLine, gradVote, signGradLaw } from "../systems/gradlaw.js";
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
import { Modal, Row, Lbl } from "../ui/pieces.jsx";
import { grade, lacks } from "../core/grades.js";
import { isAnnexed, ledBy, there } from "../world/incidents.js";
import { Annexed } from "../ui/annexed.jsx";
import { asWord, costText, mayTake, officesOf } from "../systems/offices.js";
import { noDesk } from "../core/leads.js";
/* the age children may graduate at, and the council's answer to moving it */
function GradLaw({ game }) {
  const { c, commit, spend } = game;
  const now = gradAge(c); const [to, setTo] = React.useState(now);
  return (
    <div className="sl-gradlaw">
      <Lbl>The Graduation Age</Lbl>
      <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">{gradLine(c)} If it is lower, you have more shinobi, but more of the young ones are killed. If it is higher, fewer children die, and there are fewer people at the border.</div>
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
              <Lbl c={accent}>Ambition</Lbl>
              <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">A long goal for this life. Each has seven steps, a reward for every one, and a fight at the end. You can change it or give it up.</div>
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
                <Lbl c={W.col}>{W.tag}</Lbl>
                <div style={{ color: T.dim, fontSize: 12 }}>{fin ? "Finished in " + fin + " AH" : W.steps.filter((x) => done[x.id]).length + " of " + W.steps.length}</div>
              </div>
              <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">{W.d}</div>
              {W.steps.map((x, i) => {
                const isDone = !!done[x.id];
                const cur = !isDone && !reached;
                if (cur) reached = true;
                return (
                  <div key={x.id} className="flex gap-2.5 py-1.5 sl-way-step" data-done={isDone ? "1" : "0"} style={{ borderTop: i ? "1px solid " + T.line : "none", opacity: !isDone && !cur ? 0.78 : 1 }}>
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
                ? <Row label={"Challenge " + NAMED[top].name} sub={"The strongest name alive in the Bingo Book: " + namedTitle(c, top) + ", power " + grade(lvlOf(c, top)) + ". You are at " + grade(pw) + ". You have to beat this person in front of witnesses."} right="Challenge" onClick={() => wayFight("top", top)} disabled={c.actions < 1 || !!bt} tone={W.col} />
                : <Row label="Claim it" sub="Everybody in the Bingo Book is dead, so there is nobody you could challenge." right="Claim" onClick={() => wayUi("claim")} tone={W.col} />)}
              {!fin && ready && c.way.id === "rogue" && (kg.length
                ? kg.map((k) => <Row key={k.vid} label={"Take " + k.name + "'s head"} sub={k.title + " of " + k.village + ", power " + grade(lvlOf(c, k.id)) + ". You are at " + grade(pw) + "."} right="Go" onClick={() => wayFight("kage", k.id, k.vid)} disabled={c.actions < 1 || !!bt} tone={W.col} />)
                : top || strongestAlive(c) ? <Row label={"Take " + NAMED[strongestAlive(c)].name + "'s head"} sub="There are no Kage yet, so you have to beat the strongest person alive." right="Go" onClick={() => wayFight("kage", strongestAlive(c), null)} disabled={c.actions < 1 || !!bt} tone={W.col} /> : null)}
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

const an = (w) => (/^[AEIOU]/.test(w) ? "an " : "a ") + w;
/* The ranks one after another: what is behind you, what you can try now, and what comes later together with what it asks for */
function Ranks({ game }) {
  const { accent, setModal, c, pw, canAcademy, openExam, canExam, canJonin, joninOdds, promote, canAnbu, joinAnbu, canElite, V, canKage } = game; if (c.rogue) return null;
  const old = eraOf(c).hideVillages, kage = eraOf(c).kage || V.kage, N = (i) => rankLabel(c, i), had = {}; (c.facts || []).forEach((f) => { if (f.k === "rank" && f.r && !had[f.r]) had[f.r] = f.y; }); const past = [2, 3, 4, 5, 6].filter((i) => had[i] && i <= c.rank), left = (n) => (n === 1 ? "one more year" : n + " more years"), exam = chuninAge(c);
  const bar = postBar(c, "head"), head = c.rank === 4 ? postHeldBy(c) : null, secret = postBar(c, "anbu"), next = [], later = [];
  if (c.rank < 2) next.push(<Row key="g" label={old ? "Go to your first battle" : "Take " + TT(c, "grad")} sub={canAcademy ? (old ? "One day with the war band. You decide three times what you do, and you do not have to fight." : "It has three parts, and you need two of them. There is more than one way through each of them.") : c.rank < 1 ? "You begin at the Academy when you are six." : "You are not old enough for it yet."} right={canAcademy ? "Begin" : null} onClick={() => openExam("academy")} disabled={!canAcademy} tone={accent} />);
  if (c.rank === 2) next.push(<Row key="c" label={old ? "Prove yourself in the field" : "Enter " + TT(c, "exam")} sub={canExam ? (old ? "One day in the field. Afterward four people say what they think of you. If three of them are for you, you are " + an(N(3)) + "." : "Three parts, and in the end the judges say what they think of you. If they are for you, you are " + an(N(3)) + ".") : c.age < exam ? "You can enter when you are " + exam + "." : "You have entered this year. You can try again next year."} right={canExam ? "Begin" : null} onClick={() => openExam("chunin")} disabled={!canExam} tone={accent} />); else if (c.rank < 2) later.push([N(3), "through " + TT(c, "exam")]);
  if (c.rank === 3) next.push(<Row key="j" label={"Ask to become " + an(N(4))} sub={!canJonin ? "You have to be " + an(N(3)) + " for one more year." : c.joninVacancy ? "One place is free. You have power " + grade(pw) + ", a standing of " + c.standing + ", and " + c.jutsu.length + " techniques." : "There are already fifty of them, and that is the limit. Somebody has to die or retire before a place is free. You see it here."} right={canJonin && c.joninVacancy ? Math.round(joninOdds(c)) + "%" : null} onClick={() => promote(4)} disabled={!canJonin || !c.joninVacancy} tone={accent} />); else if (c.rank < 3) later.push([N(4), "a year as " + an(N(3)) + ", and a free place"]);
  if (c.rank === 4) next.push(<Row key="e" label={"Ask to become " + an(N(5))} sub={canElite ? "Every other " + N(4) + " takes orders from you, and you have a say in the village." + (bar.low ? " " + bar.why : "") + costText(c, "head") : mayTake(c, "head").no ? mayTake(c, "head").no + "." : (c.joninYears || 0) < 2 ? "You have to be " + an(N(4)) + " for " + left(Math.max(1, 2 - (c.joninYears || 0))) + (bar.ok ? "." : ", and have S rank.") : bar.ok ? "There is somebody in this post." : bar.why + (head ? " " + head.n + " has the post now." : "")} right={canElite ? headOdds(c) + "%" : null} onClick={() => promote(5)} disabled={!canElite} tone={accent} />); else if (c.rank < 4) later.push([N(5), "two years as " + an(N(4)) + ", and S rank"]);
  if (c.rank >= 4 && c.rank < 6) next.push(<Row key="k" label={"Stand for " + kage} sub={canKage ? "The village votes about it." + costText(c, "kage") : "You need " + [c.age < 22 ? "to be 22" : null, c.standing < 65 ? "a standing of 65. Yours is " + c.standing : null].filter(Boolean).join(", and ") + "."} right={canKage ? "Begin" : null} onClick={() => promote(6)} disabled={!canKage} tone={accent} />); else if (c.rank < 4) later.push([kage, "the rank of " + N(4) + ", 22 years, and a standing of 65"]);
  return <section data-ranks>{past.length > 0 && <p className="in-p" style={{ color: T.soft }}>{past.map((i) => N(i) + " since " + had[i]).join(", ")}.</p>}{next}
    {later.length > 0 && <p className="in-p" style={{ color: T.dim }}>What comes later: {later.map(([n, t]) => n + " (" + t + ")").join(", ")}.</p>}
    {(!old || c.anbu) && c.rank >= 2 && <><Lbl>{TT(c, "anbuName")}</Lbl><Row label={c.anbu ? "You are " + c.anbu.code + (c.anbu.alias ? ", " + c.anbu.alias : "") : "Answer " + TT(c, "anbu")} sub={c.anbu ? "Your file, and the missions without a number." : canAnbu ? "Secret missions with a mask. Nobody may know that it is you." + costText(c, "anbu") : mayTake(c, "anbu").no ? mayTake(c, "anbu").no + "." : c.anbuTry === c.year ? "You have answered this year. They may ask again next year." : c.hunter ? "You belong to the hunter-nin. Nobody wears two masks." : c.age < 11 ? "They ask nobody who is younger than 11." : secret.why} right={c.anbu ? "Open" : canAnbu ? "Join" : null} onClick={() => (c.anbu ? setModal("anbu") : joinAnbu())} disabled={!c.anbu && !canAnbu} tone={T.epic} />
      {(c.hunter || c.rank >= 3) && <Row label={c.hunter ? "You are one of " + wayOf(c, c.village).n : "Go to the hunter-nin"} sub={c.hunter ? "Your mask, your clothes, and how they work." : c.anbu ? "You wear a mask already. Nobody wears two." : canHunter(c) ? "They go after those who have left the village. You get a mask, and clothes that nobody else wears." + costText(c, "hunter") : mayTake(c, "hunter").no ? mayTake(c, "hunter").no + "." : c.hunterTry === c.year ? "You have answered this year. They may ask again next year." : c.rank < 4 ? "They take nobody below " + N(4) + ", and it takes somebody of A rank." : postBar(c, "hunter").why || "They take nobody at the moment."} right={c.hunter ? "Open" : canHunter(c) ? hunterOdds(c) + "%" : null} onClick={() => (c.hunter ? setModal("hunter") : (game.commit((c2) => { askHunt(c2); }), setModal(null)))} disabled={!c.hunter && !canHunter(c)} tone={T.epic} />}</>}</section>;
}
/* what somebody is besides their rank. One of them at a time (systems/offices.js) */
const PAGE = { kage: "rule", daimyo: "court", anbu: "anbu", hunter: "hunter", court: "court", bench: "bench", clan: "myclan" };
const WHAT = { kage: "You lead the village, and nobody there gives you orders.", daimyo: "You rule the country, and pay for its village.", iron: "You judge the quarrels of the five nations.", head: "Every Jonin takes orders from you.", anbu: "You work at night, and nobody may know who you are.", hunter: "You look for people who have left the village.", court: "You serve the daimyo.", bench: "You decide what happens to shinobi who have broken the law.", clan: "You decide what your clan does. It goes with most of the other offices." };
function Office({ game }) {
  const { c, setModal, officeAct, openIron } = game, l = officesOf(c); if ((c.age < 12 && !l.length) || (c.rogue && !l.length) || (eraOf(c).hideVillages && !l.length)) return null; const up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  return <section data-office><Lbl s="Nobody can have two of them. Whoever takes another one gives up the first, and somebody else gets it.">{l.length > 1 ? "Your Offices" : "Your Office"}</Lbl>
    {l.map((k) => { const go = k === "iron" ? openIron : PAGE[k] ? () => setModal(PAGE[k]) : null; return <Row key={k} label={up(asWord(c, k))} sub={WHAT[k] + ((c.offY || {})[k] ? " Since " + c.offY[k] + "." : "")} right={go ? "Open" : "Give Up"} sure={go ? undefined : "Somebody else gets it, and you are an ordinary Jonin again."} onClick={go || (() => officeAct(k))} />; })}
    {!l.length && <p className="in-p" style={{ color: T.soft }}>You do not have one. You could lead the village or command its Jonin, judge in its court, serve the daimyo or even rule the country, or wear a mask for ANBU or the hunter-nin.</p>}</section>;
}
/* everything about your rank and the work that comes with it */
function Career({ game }) {
  const { accent, setModal, c, patrolUi, doDuty } = game;
  return <>
    {(c.rank < 1 && !c.rogue) && <p style={{ color: T.soft, fontFamily: SERIF }}>Your career begins at six, with the Academy.</p>}
    {c.rogue && <p style={{ color: T.soft, fontFamily: SERIF }} className="mb-2">A missing-nin has no rank. The way back is a pardon, under Allegiance.</p>}
    {c.daimyoSeat && <p style={{ color: T.soft, fontFamily: SERIF }} className="mb-2">You rule the {c.daimyoSeat.land}, so no village sends you anywhere. If you give up the seat, you are {/^[AEIOU]/.test(c.daimyoSeat.rn || "") ? "an" : "a"} {c.daimyoSeat.rn || "shinobi"} of the village again.</p>}
    {c.founded && <p style={{ color: T.soft, fontFamily: SERIF }} className="mb-2">You are {c.rankName} of {c.founded.name}, {c.founded.land}. There is no rank above this one.</p>}
    {!c.founded && <Ranks game={game} />}
    <Office game={game} />
      {!c.rogue && c.rank >= 2 && !noDesk(c) && (
        <>
          <Lbl>Border Patrol</Lbl>
          <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">You stop at three places along the border, and decide what to do about whatever you find there.</div>
          {c.patrol && !c.patrol.done
            ? <Row label="Back to the patrol" sub={"Stop " + (c.patrol.step + 1) + " of " + c.patrol.list.length + " along " + c.patrol.where} right="Go" onClick={() => setModal("patrol")} tone={accent} />
            : <Row label="Walk the border patrol" sub={(c.patrols ? "Walked " + c.patrols + " time" + (c.patrols === 1 ? "" : "s") + ". " : "") + "You may meet smugglers, enemy scouts, missing-nin or wild animals" + (c.war ? " and enemy patrols" : "") + ". It brings money and standing, and makes your chakra and your speed a little better."} right={costWord(c, "duty")} onClick={() => patrolUi("start")} disabled={c.actions < 1} tone={accent} />}
        </>
      )}
      {!c.rogue && c.rank >= 3 && !noDesk(c) && (() => {
        /* the work that comes with the rank, rather than the mission board
           a twelve-year-old picks from. Repeatable, one action each. */
        const mine = DUTIES.filter((d) => d.id !== "border" && c.rank >= d.min && c.rank <= d.max && (!d.vill || !eraOf(c).hideVillages));
        if (!mine.length) return null;
        const served = Object.values(c.dutyLog || {}).reduce((a, b) => a + b, 0);
        return (
          <>
            <Lbl>Duties of your rank</Lbl>
            <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
              {c.rank >= 4
                ? "Work that comes with being " + an(rankLabel(c, Math.min(5, c.rank))) + ". You can take any of it as often as you have time for it."
                : "Work that comes with being a Chunin, besides the missions."}
              {served ? " You have done this " + (served === 1 ? "once" : served + " times") + " so far." : ""}
            </div>
            {mine.map((d) => {
              const done = (c.dutyLog || {})[d.id] || 0;
              return <Row key={d.id} label={d.n} sub={d.d + (done ? " You have done it " + (done === 1 ? "once" : done + " times") + "." : "")}
                right={costWord(c, "duty") + ", from " + money(d.pay[0])} onClick={() => doDuty(d)} disabled={c.actions < 1}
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
  const { modal, accent, setModal, c, isLeader, emigrate, seekPardon, defect } = game;
  return (modal === "allegiance" && (
    <Modal wide title="ALLEGIANCE" accent={accent} onClose={() => setModal(null)}>
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">{c.rogue ? "You do not belong to any village. Here you see how you could join one." : c.founded ? "You lead a village of your own." : "Which village you serve, and every way of changing that."}</p>
      {!c.founded && c.rank >= 2 && <>
        <Lbl>A village of your own</Lbl>
        <Row label="A New Village" sub={c.camp ? "Your camp is in " + (/^Land/.test(c.camp.land) ? "the " : "") + c.camp.land + ". " + Object.values(c.camp.w).reduce((a, n) => a + n, 0) + " of 9 parts are built." : c.coalition.length ? "With you: the " + c.coalition.join(", the ") + "." : "Gather clans, build a camp, and found a village when it is ready."} right={c.coalition.length + " of 3 clans"} onClick={() => setModal("newhome")} />
      </>}
      {!c.rogue && !c.founded && !isLeader(c) && (
        <>
          <Lbl>Move to another village</Lbl>
          <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">Emigrate legally. Costs {money(60000)}, drops your standing to 25 and your rank to {rankLabel(c, 3)}, and you lose your squad. You keep your life.</div>
          {VILLAGES.filter((v) => v.id !== c.village && !c.razed.includes(v.name) && !isAnnexed(c, v.id)).map((v) => (
            <Row key={v.id} label={"Move to " + (villageExists(c, v.id) ? v.name : "the " + v.land)} sub={villageExists(c, v.id) ? v.hidden + " · " + v.land : "No hidden village there yet: just the country"} right={money(60000)} onClick={() => emigrate(v.id)} disabled={c.ryo < 60000 || c.actions < 1} />
          ))}
        </>
      )}
      {c.rogue && <Lbl>Come Home</Lbl>}
      {c.rogue && <Row label="Seek a pardon" sub={pardonWord(pardonOdds(c)) + (roadBest(c).f > 0 ? " It is more likely the more you have done for it on The Road." : " Long odds at " + c.infamy + " infamy.")} onClick={seekPardon} />}
      {!c.rogue && !c.founded && c.rank >= 2 && <Lbl c={T.blood}>Defect</Lbl>}
      {!c.rogue && !c.founded && c.rank >= 2 && <Row sure={eraOf(c).hideVillages ? "You will be hunted. The way back is long." : undefined} label={eraOf(c).hideVillages ? "Walk out on the clan" : "Defect from the village"} sub={eraOf(c).hideVillages ? "You leave your clan. After that you are hunted, and there is a bounty on you." : "You take a kunai to the mark on your headband. Once it is scratched through you are a missing-nin: hunted, without a rank, a squad or pay."} right={eraOf(c).hideVillages ? "Ronin" : "Rogue"} onClick={defect} tone={T.blood + "66"} />}
      {c.founded && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>You are {c.rankName} of {c.founded.name}, {c.founded.land}. There is no rank above this one.</div>}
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
      <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">Attacks that you start yourself. All of them have consequences for you, for your village and for the people around you.</p>
      {!c.rogue && !eraOf(c).hideVillages && villageExists(c, c.village) && c.kages[c.village] && c.rank >= 2 && c.rank < 6 && (
        <>
          <Lbl c={T.blood}>Against your own Kage</Lbl>
          <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
            {c.kages[c.village].name} holds the seat of {eraOf(c).kage || V.kage}. {c.anbu ? "There are three ways to take it. If the first one works, nobody finds out that it was you." : "There are two ways to take it. If you only kill the Kage, you have to flee."}
          </div>
          {c.anbu && (
            <Row label={"Take " + c.kages[c.village].name + " in their sleep"}
              sub={"You have learned in ANBU how to do it without being seen. It works with " + Math.round(shadowKillOdds(c)) + "%, and then nobody knows that it was you. Otherwise the Kage wakes up, and you have to fight."}
              right={"~" + Math.round(shadowKillOdds(c)) + "% clean"} onClick={() => rule("shadow")} tone={T.epic} />
          )}
          <Row sure="This cannot be undone." label={"Assassinate " + c.kages[c.village].name} sub="You kill the Kage and flee. Every hunter-nin will look for you, and you learn the best technique of the Kage." right="Rogue" onClick={() => rule("kill")} tone={T.blood} />
          <Row label="Stage a coup" sub={c.rank >= 5 && c.standing >= 70 ? "You kill the Kage and take the seat. Most of the village will accept it." : "Requires " + rankLabel(c, 5) + " and standing 70. Without that, nobody would accept you"} right="Seize the hat" onClick={() => rule("coup")} disabled={c.rank < 5 || c.standing < 70} tone={c.rank >= 5 && c.standing >= 70 ? T.gold : null} />
        </>
      )}
      {(c.rogue || c.akatsuki) && (
        <>
          <Lbl c={T.blood}>Strikes on People</Lbl>
          <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
            You can attack one well-known shinobi, or a shinobi together with their friends, or a whole group, or a village. You have to win several fights, and each of them takes one action.
          </div>
          {c.hit && !c.hit.done && c.hit.stages[c.hit.i] && <Row label={"Continue: " + c.hit.label} sub={"Fight " + (c.hit.i + 1) + " of " + c.hit.stages.length + ": " + c.hit.stages[c.hit.i].n} right="Go" onClick={() => setModal("hit")} tone={T.blood} />}
          <Row label="Choose a target" sub={(c.hits ? c.hits + " done so far. " : "") + "Infamy " + c.infamy + (c.bounty ? ", bounty " + money(c.bounty) : "")} right="Open" onClick={() => { setStrikeSel(null); setModal("strike"); }} tone={T.blood} />
        </>
      )}
      {!eraOf(c).hideVillages && (
        <>
          <Lbl c={T.blood}>Invade a Village</Lbl>
          <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-3">
            You have to win three fights: against the guards, against their best fighters and against the Kage. If you do, the village has fallen, and you take what is in its treasury. Your Power has to be {lacks(70, pw)}. If you attack your own village, you are a missing-nin from that moment on.
          </div>
          {c.raid ? <Row label={"Continue the assault on " + VILLAGES.find((v) => v.id === c.raid.vid).name} sub={"Stage " + (c.raid.stage + 1) + " of 3: " + raidStage(c, c.raid.vid, c.raid.stage).n} right="Fight" onClick={() => { setModal(null); raidFight(); }} tone={T.blood} />
            : VILLAGES.filter((v) => there(c, v.id) && c.kages[v.id]).map((v) => {
              const gone = c.destroyed.includes(v.name);
              return <Row key={v.id} label={v.name} sub={gone ? "Already taken" : ledBy(c, v) + (v.id === c.village ? " (your own village)" : "")}
                right={gone ? "Fallen" : pw < 70 ? "Not strong enough" : "Invade"} onClick={() => startRaid(v.id)} disabled={gone || pw < 70} tone={v.id === c.village ? T.blood + "66" : null} />;
            })}
          {!c.raid && <Annexed c={c} />}
        </>
      )}
      {c.canRaze.length > 0 && (
        <>
          <Lbl c={T.blood}>Destroy a fallen village</Lbl>
          <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
            {canBurnVillage(c)
              ? "Their leader is dead, and nobody is defending the village. With " + (hasDestructive(c) ? c.natures.filter((n) => DESTRUCTIVE.includes(n)).join(" or ") : "Fury") + " you can finish it in a night."
              : "You could level it if you had a nature that burns (Fire, Lava, Explosion, Scorch, Boil, Dust or Storm) or the forbidden technique Fury."}
          </div>
          {c.canRaze.map((vid) => {
            const v = VILLAGES.find((x) => x.id === vid);
            return <Row sure="Nobody will ever live there again." key={vid} label={"Raze " + v.name + " to the ground"} sub={canBurnVillage(c) ? "You destroy the village for good. All of the others will unite against you." : "Requires a destructive chakra nature, or Fury"} right="Burn" onClick={() => razeVillage(vid)} disabled={!canBurnVillage(c)} tone={canBurnVillage(c) ? T.blood : null} />;
          })}
        </>
      )}
      <Lbl c={T.blood}>Terror strikes on a village</Lbl>
      <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
        You attack a village once, without trying to take it. It takes one fight. The village is weaker after every strike, which helps you if you want to take it later.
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
        <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-4">
          {cap(lowerName(st.war))} is over, and you have won. {cap(names)} {st.foes.length > 1 ? "have" : "has"} sent envoys, who cannot refuse anything. What you demand now will count for a long time.
        </p>
        <Row label="Demand reparations" sub="They pay you now, and every year for ten years. Their people will be poor because of it." right="Treasury" onClick={() => settle("reparations")} tone={T.gold} />
        <Row label="Disarm them" sub="They have to tear down their walls and lose half of their ANBU. They cannot attack anybody for a long time." right="Defenses" onClick={() => settle("disarm")} tone={T.blood} />
        <Row label="Install your own Kage" sub="You decide who their Kage is. The village stays as it is, and does what you say." right="+18 infamy" onClick={() => settle("puppet")} tone={T.epic} />
        <Row label="Redraw the border" sub="You get the land that you fought over, with the people who live there." right="Territory" onClick={() => settle("land")} tone={T.blood} />
        <Row label="Take their archives" sub="You can read their technique scrolls, and learn two techniques from them. They will hate you for it more than for the lost war." right="+2 jutsu" onClick={() => settle("scrolls")} tone={T.epic} />
        <Row label="Take hostages" sub="Children of their most important families have to live in your village. As long as they do, their village will not attack you." right="Guarantee" onClick={() => settle("hostage")} />
        <Row label="Bind them to your next war" sub="They have to fight for you in your next war." right="Conscript" onClick={() => settle("conscript")} tone={T.blood} />
        {hostOf(c, st.foes[0].key) && <Row label="Demand their jinchuriki" sub={(hostOf(c, st.foes[0].key).h.name || "Somebody there") + " carries " + hostOf(c, st.foes[0].key).b.name + ", and has to live in your village from now on. Other villages will say that this is wrong."} right="+20 infamy" onClick={() => settle("beast")} tone={T.epic} />}
        <Row label="Try their commanders" sub="Their commanders come before a court of your village for what they did in the war." right="+14 standing" onClick={() => settle("trial")} tone={T.gold} />
        <Row label="Offer terms that they can accept" sub="They keep their walls and their Kage. They will not hate you, and other villages will respect you for it." right="+18 standing" onClick={() => settle("terms")} />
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
        <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">You are {c.rankName}. The seat pays {money(40000 + c.rule.built.length * 20000 + (c.rule.built.includes("anbu") ? 40000 : 0))} a year on its own.</p>
        {c.vil && (
          <>
            <div style={{ background: T.panel2, border: "1px solid " + T.line, borderRadius: "var(--rad, 8px)" }} className="p-3 mb-3">
              <div className="flex justify-between items-baseline mb-2">
                <div className="text-sm font-bold">{c.vil.name}</div>
                <div style={{ color: T.gold }} className="text-xs font-bold">Treasury {money(c.vil.treasury)}</div>
              </div>
              {[["Morale", c.vil.morale, T.good], ["Prosperity", c.vil.prosperity, T.gold], ["Defense", c.vil.defense, T.ck], ["Council loyalty", councilLoyalty(c.vil), councilLoyalty(c.vil) < 35 ? T.bad : T.epic]].map(([l, val, col]) => (
                <div key={l} className="mb-1.5">
                  <div className="flex justify-between text-xs mb-1"><span style={{ color: T.dim }}>{l}</span><b>{val}</b></div>
                  <Bar v={val} max={100} col={col} h={4} />
                </div>
              ))}
              <div style={{ color: T.dim }} className="text-xs mt-2">{c.vil.shinobi} active shinobi on the rolls · generation {c.vil.gen} · reigning since your {c.vil.reignStart}th year</div>
              {councilLoyalty(c.vil) < 35 && <div style={{ color: T.bad }} className="text-xs mt-1 font-bold">The council does not trust you anymore, and meets without you. Win its members back, or replace them.</div>}
            </div>
            {c.vil.history.length > 0 && (
              <div className="mb-3">
                <Lbl>Those who came before</Lbl>
                {c.vil.history.map((h, i) => <div key={i} style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }}>{h.title} {h.name}: years {h.from} to {h.to}, {h.deed}</div>)}
              </div>
            )}
            <Lbl>The Council</Lbl>
            {c.vil.council.map((m, i) => (
              <div key={i} style={{ background: T.panel, border: "1px solid " + T.line, borderRadius: "var(--rad, 8px)" }} className="p-2.5 mb-2">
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
            <Row label="Replace the entire council" sub="You replace all five of them in one night. Nobody will dare to contradict you after that." right="Purge" onClick={() => council("purge")} tone={T.blood + "66"} />

            <Lbl>Decrees</Lbl>
            <div style={{ color: T.dim }} className="text-xs mb-2">The council votes on each one. Loyalty {councilLoyalty(c.vil)} plus your Intellect decides whether it passes.</div>
            {DECREES.map((d) => {
              const done = c.vil.decrees.includes(d.id);
              return <Row key={d.id} label={d.n + (d.dark ? " ◆" : "")} sub={done ? "In force: " + d.t : d.d + " " + d.t + (d.cost ? " Costs " + money(d.cost) + "." : "")}
                right={done ? "In force" : "Propose"} onClick={() => council("decree", d.id)} disabled={done} tone={done ? T.gold + "55" : d.dark ? T.blood + "55" : null} />;
            })}

            {!eraOf(c).hideVillages && !c.founded && <GradLaw game={game} />}
            <Lbl c={T.gold}>Succession</Lbl>
            <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
              You can step down at any age. {heirName(c) ? "The seat would pass to " + heirName(c) + " as " + kageTitleFor(c.vil, c.vil.gen + 1) + "." : "Name a successor first."}
            </div>
            <Row sure="Somebody else will be the Kage." label="Step down and stay in the village" sub="You become an Elder and go on with this life. Somebody else is the Kage." right="Retire" onClick={() => stepDown("retire")} />
            <Row label={"Step down and play as " + heirName(c)} sub={"You go on as " + kageTitleFor(c.vil, c.vil.gen + 1) + ", inheriting the village, its council, its buildings and its allies."} right="Continue the line" onClick={() => stepDown("succeed")} tone={T.gold} />
          </>
        )}
        <div className="flex flex-wrap gap-2 mb-4">
          {c.rule.allies.map((a) => <Chip key={a} col={T.good}>Allied: {eraOf(c).hideVillages ? "the " + a + " clan" : (VILLAGES.find((v) => v.id === a) ? VILLAGES.find((v) => v.id === a).name : a)}</Chip>)}
          {c.rule.apprentice && <Chip col={T.epic}>Student: {c.rule.apprentice.name} ({c.rule.apprentice.pw})</Chip>}
          {c.rule.successor && <Chip col={T.gold}>Successor: {c.rule.successor}</Chip>}
        </div>

        <Lbl>Governing</Lbl>
        {c.village === "kiri" && !eraOf(c).hideVillages && (slateHangs(c) || c.slate === 0 || c.year >= 992) && <Row label={slateHangs(c) ? "Take Down the Slate of the Genin" : "Hang Up the Slate of the Genin"} sub={slateHangs(c) ? "Every Genin gets a teacher, and nobody is marked anymore. The old families will not like it." : "Every Genin gets a number at the harbor again, and has to earn a teacher."} onClick={() => game.regAct("slate", !slateHangs(c))} />}
        {!eraOf(c).hideVillages && <Row label={"Host " + TT(c, "exam")} sub="Every village sends Genin, and every daimyo sends money." right="+¥80k to 200k" onClick={() => rule("exams")} />}
        {eraOf(c).hideVillages && <Row label="Muster the clan for the season" sub="You arm your fighters, and decide which lord you fight for this year." right="+¥40k to 90k" onClick={() => rule("exams")} />}
        <Row label={eraOf(c).hideVillages ? "Sell your fighters to a daimyo" : "Assign your best squads"} sub={eraOf(c).hideVillages ? "A lord in another country pays well for them." : "Your best people take the missions that pay most, and the village gets a part of it."} right="+¥60k to 160k" onClick={() => rule("assign")} />
        <Row label={eraOf(c).hideVillages ? "Call the clans to a table" : "Call a Kage Summit"} sub={"You decide who comes and what you talk about. It depends on your Intellect: " + grade(c.stats.int) + (c.pacts && Object.keys(c.pacts).filter((k) => c.pacts[k] > c.year).length ? " · " + Object.keys(c.pacts).filter((k) => c.pacts[k] > c.year).length + " pact(s) holding" : "")} right="Summit" onClick={() => { setSummitPick([]); setSummitAgenda("alliance"); setModal("summit"); }} tone={T.gold} />
        <Row label={eraOf(c).hideVillages ? "Take in exiles" : "Pardon a missing-nin"} sub={eraOf(c).hideVillages ? "People from destroyed clans are looking for a new home." : "Give a home and work to somebody who has none."} right="+5 standing" onClick={() => rule("pardon")} />
        <Row label={c.rule.apprentice ? "Train " + c.rule.apprentice.name : "Take a personal student"} sub={c.rule.apprentice ? "You have a personal student, who improves every year." : eraOf(c).hideVillages ? "Pick one of the clan children and raise them yourself." : "Pick someone out of the Academy and raise them yourself."} right={c.rule.apprentice ? "Power " + grade(c.rule.apprentice.pw) : "New"} onClick={() => rule("apprentice")} />
        <Row label="Name your successor" sub={c.rule.successor ? "Currently " + c.rule.successor : "Decide who gets the seat when you are gone."} onClick={() => rule("successor")} />

        <Lbl>Build</Lbl>
        {buildList(c).map((b) => {
          const done = c.rule.built.includes(b.id);
          return <Row key={b.id} label={b.n} sub={done ? b.e : b.d + ": " + b.e} right={done ? "Built" : money(b.cost)} onClick={() => rule("build", b.id)} disabled={done || c.ryo < b.cost} tone={done ? T.gold + "55" : null} />;
        })}

        {c.succession && (
          <>
            <Lbl c={T.gold}>Inherited Claim</Lbl>
            <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">
              {c.succession.holder} has the seat at {c.succession.seat}, who got it when your parent died. You were {c.age === undefined ? "a child" : "too young"} , and the council thought that you were too young.
            </div>
            <Row label={"Put yourself forward for the seat"} sub={"On your own record, not your parent's. Power " + grade(pw) + ", standing " + c.standing + ", rank " + c.rankName + ". The council looks at all of it."} right="Claim" onClick={reclaimSeat} disabled={c.actions < 1 || c.rank < 4} tone={T.gold} />
          </>
        )}
        {(() => {
          const vj = VILLAGE_JUTSU[c.village];
          const all = KAGE_JUTSU.concat(vj ? [vj] : []);
          return (
            <>
              <Lbl c={T.gold}>The archive under the tower</Lbl>
              <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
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
        <Lbl c={T.blood}>Declare War</Lbl>
        {c.war ? <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>You are already fighting {c.war.name}.</div> : (() => {
          const clanMode = eraOf(c).hideVillages;
          const targets = clanMode
            ? liveClans(c).filter((x) => x !== c.clan).map((x) => ({ key: x, label: "the " + x + " clan", sub: c.rule.allies.includes(x) ? "They have promised to serve you. If you break that, it will cost you standing." : "Led by " + headOf(c, x) }))
            : VILLAGES.filter((v) => v.id !== c.village && there(c, v.id) && c.kages[v.id] && !c.destroyed.includes(v.name)).map((v) => ({ key: v.id, label: v.name, sub: c.rule.allies.includes(v.id) ? "They are your allies. If you break that, it will cost you standing." : ledBy(c, v) }));
          const n = warPick.length;
          return (
            <>
              <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
                Choose as many as you want. There is a front for every one of them, the war begins less well for you with every enemy, and they can help each other.
              </div>
              {targets.map((t) => {
                const on = warPick.includes(t.key);
                return (
                  <button key={t.key} onClick={() => setWarPick(on ? warPick.filter((x) => x !== t.key) : warPick.concat([t.key]))}
                    style={{ background: on ? T.blood + "22" : T.panel, border: "1px solid " + (on ? T.blood : T.line), borderRadius: "var(--rad, 8px)" }}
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
                <div style={{ background: T.panel2, border: "1px solid " + T.blood + "66", borderRadius: "var(--rad, 8px)" }} className="p-3 mt-2">
                  <div style={{ fontSize: 14.5, lineHeight: 1.45 }} className="mb-1">
                    {n === 1 ? "One war." : n + " at once: " + joinList(warPick.map((k) => clanMode ? "the " + k : (VILLAGES.find((v) => v.id === k) || {}).name)) + "."}
                  </div>
                  <div style={{ color: n >= 3 ? T.bad : T.dim }} className="text-xs mb-2">
                    {n === 1 ? "Starting momentum 50%."
                      : "Starting momentum " + cl(50 - (n - 1) * 8) + "%. " + (n >= 3 ? "Your council thinks that you cannot win this war." : "Your council has asked you to reconsider.")}
                    {c.rule.allies.length ? " " + c.rule.allies.length + " sworn to you, none of them committed until you call them." : " You have nobody sworn to you."}
                  </div>
                  <button onClick={() => { rule(clanMode ? "declareClan" : "declare", warPick.slice()); setWarPick([]); }}
                    style={{ background: T.blood, color: "#fff", borderRadius: "var(--rad, 8px)" }} className="w-full py-2.5 font-bold text-sm">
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
