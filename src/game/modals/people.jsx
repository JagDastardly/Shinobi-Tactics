/* modals/people */
import { lifeOf } from "../systems/siblings.js";
import { sibAge, sibsOf } from "../core/kin.js";
import { ClanFolk } from "./clanfolk.jsx";
import { leftBecause, seatOf } from "../data/cameFrom.js";
import { eveningBlock, guests } from "../systems/evenings.js";
import { NAMED_ID_BY_NAME } from "../data/shinobi.js";
import { fitMates, whyNot } from "../actions/people.js";
import React from "react";
import { describe, isWoman } from "../data/looks.js";
import { faceFor, lookOfLife } from "../ui/figures.js";
import { Figure } from "../ui/look.jsx";
import { HOME_ACTS, kidBlock, marriageWord } from "../systems/family.js";
import { arcWant } from "../systems/arcs.js";
import { SERIF, T } from "../core/theme.js";
import { CLAN_LORE } from "../data/villages.js";
import { MOVES, NC } from "../data/jutsu.js";
import { NAMED, TT } from "../data/shinobi.js";
import { isDead } from "../world/named.js";
import { AH } from "../world/calendar.js";
import { LostYears } from "../ui/lostYears.jsx";
import { AGE_STAGES, CAREERS, CAREER_LEVELS, INJURIES, RETIREMENTS, ageStage, careerLevel } from "../life/wholelife.js";
import { Inquiries } from "./inquiries.jsx";
import "../war/warroom.js";
import { ask } from "../systems/registry.js";
import { VILLAGE_FOUNDED, cap } from "../world/kagelines.js";
import { joinList } from "../war/greatwars.js";
import { WARRING_CLANS } from "../world/incidents.js";
import { CELESTIAL, canonHead, headIsGone, headOf, isCelestialClan } from "../world/village.js";
import { moveCat } from "../data/lore.js";
import { cl, maxCK, maxHP, money, power } from "../core/helpers.js";
import { OTSUTSUKI_ANCESTORS, relState } from "../life/starts.js";
import { folkReq, folkVillageName } from "../life/folk.js";
import { villageRoll } from "../world/histories.js";
import { CLAN_GATES, CLAN_LADDER, bornClan, clanRankIdx } from "../clans/ladder.js";
import { Chip, ON, glass } from "../ui/art.jsx";
import { Modal, Row, Lbl } from "../ui/pieces.jsx";
import { Mug, mugOf } from "./person.jsx";
import { GROWN, feelNow, loveOf, meetBlock } from "../systems/courting.js";
import { grade } from "../core/grades.js";
import { backIn } from "../systems/ruin.js";
import { firstName, spouseWord } from "../core/text.js";
import { NO_GEAR } from "../data/accessories.js";

export function peopleModal(game) {
  const { modal, accent, setModal, c, folkUi, socialize, look } = game, love = modal === "people" && c ? loveOf(c) : null, pic = (n, h) => <Mug c={c} n={n} h={h} />, how = (p) => { const f = (p.gender || p.g || (isWoman(p.name) ? "f" : "m")) === "f"; return (f ? "She " : "He ") + relState(p.rel).d.replace("their", f ? "her" : "his") + "."; };
  return (modal === "people" && (
    <Modal title="PEOPLE YOU KNOW" accent={accent} onClose={() => setModal(null)}>
      <Row label="Find a Person" sub="Anybody you know or have heard of, living or dead, and everybody who belongs to them." right="Open" onClick={() => look({ all: 1 })} />
      {c.age >= 6 && <Row time="people" label="Invite Everybody" sub={"One evening for all of the people who are close to you" + (guests(c).length > 1 ? ": " + guests(c).slice(0, 4).map((x) => firstName(x.n)).join(", ") + (guests(c).length > 4 ? " and " + (guests(c).length - 4) + " more" : "") : "") + "."} right={eveningBlock(c) || "1 People action"} disabled={!!eveningBlock(c)} onClick={() => socialize("evening")} />}
      <div className="lk-people">{[{ k: "you", n: c.name, l: lookOfLife(c) }].concat(c.spouse && c.spouse.alive !== false ? [{ n: c.spouse.name, l: faceFor(c, c.spouse), p: c.spouse, title: "Your " + spouseWord(c) }] : [], (c.kids || []).filter((k) => !k.dead).map((k) => ({ n: k.name, l: { ...faceFor(c, k), ...(k.age < 12 ? { hat: "none", ...NO_GEAR } : {}) }, p: k, title: "Your child, " + k.age })), c.crush ? [{ n: c.crush.name, l: mugOf(c, c.crush.name), go: 1 }] : [], ["f", "m"].map((k) => c.parents[k]).filter((p) => p && p.alive).map((p) => ({ n: p.name, l: mugOf(c, p.name), go: 1 })), c.sibling && c.sibling.alive ? [{ n: c.sibling.name, l: mugOf(c, c.sibling.name), go: 1 }] : [], (c.team || []).filter((t) => t.alive).map((t) => ({ n: t.name, l: faceFor(c, t), p: t, who: "mate" })), c.sensei && c.sensei.alive ? [{ n: c.sensei.name, l: faceFor(c, c.sensei), p: c.sensei, title: "Your " + TT(c, "sensei") }] : [], c.rival ? [{ n: c.rival.name, l: faceFor(c, c.rival), p: c.rival, title: "Your rival" }] : []).slice(0, 10).map((q, i) => { const id = q.p && NAMED_ID_BY_NAME[q.p.name]; const pic = <><Figure look={q.l} w={58} h={88} /><span className="lk-n">{firstName(q.n)}</span></>; return q.p || q.go ? <button key={i} data-person={q.n} onClick={() => look(q.go ? { n: q.n } : { p: { ...q.p, look: q.l }, id, who: q.who, title: q.title })} aria-label={"About " + q.n} data-hint={"Inspect|Look properly at " + q.n + "."}>{pic}</button> : <figure key={i}>{pic}</figure>; })}</div>
      <Row label={c.rogue ? "The people you left behind" : "Walk through " + folkVillageName(c)}
        sub={c.rogue ? "After dark, if you are quick and nobody sees you." : (c.folk ? c.folk.list.filter((f) => folkReq(f)).length + " of them could use your help. " : "") + "The people who live there: the cook, the teacher, the smith, the old soldier and the rest."}
        right="Visit" onClick={() => folkUi("open")} tone={accent} />
      <Lbl>Your Squad</Lbl>
      {!c.team && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">{c.rank < 2 ? "You get a squad when you pass " + TT(c, "grad") + "." : "You are not in a squad at the moment."}</div>}
      {c.team && c.team.map((t, i) => (t.alive
        ? <Row key={i} art={pic(t.name)} label={t.name} sub={(arcWant(t) ? "Wants " + arcWant(t) : t.per || "Your teammate") + ". " + how(t)} right={t.rel >= 60 ? "Confide" : "Spar"} onClick={() => socialize(t.rel >= 60 ? "confide" : "spar", i)} disabled={c.actions < 1} />
        : <Row key={i} art={pic(t.name, { dead: 1 })} label={t.name} sub="Was in your squad, and is dead." right="Look" onClick={() => look({ n: t.name })} />))}
      {c.team && c.team.some((t) => t.alive) && (
        <>
          <Row label="Train as a squad" sub={fitMates(c).length ? "Drills with " + joinList(fitMates(c).map((t) => firstName(t.name))) + ". Everybody improves, and you get on better." : "Nobody can come this year. " + whyNot(c)} right="+all stats" onClick={() => socialize("squadtrain")} disabled={c.actions < 1 || !fitMates(c).length} tone={accent} />
          <Row label="Take a job as a unit" sub={fitMates(c).length ? "A real mission with " + joinList(fitMates(c).map((t) => firstName(t.name))) + ", and no Jonin beside you. How it goes depends on how close you are." : "Nobody can come this year. " + whyNot(c)} right="Squad mission" onClick={() => socialize("squadmission")} disabled={c.actions < 1 || !fitMates(c).length} />
        </>
      )}
      {c.sensei && c.sensei.alive && <Row art={pic(c.sensei.name)} label={c.sensei.name} sub={"Your " + TT(c, "sensei") + ". " + how(c.sensei)} right="Train with" onClick={() => socialize("sensei")} disabled={c.actions < 1} />}
      {c.rival && <Row art={pic(c.rival.name)} label={c.rival.name} sub={"Your rival. " + how(c.rival)} right="Challenge" onClick={() => socialize("rival")} disabled={c.actions < 1} />}
      {(c.crush || c.spouse || c.age >= 15) && <Lbl>Love</Lbl>}
      {!c.crush && !c.spouse && c.age >= 15 && !love && <Row label={c.age >= GROWN ? "Find Somebody" : "Look for Love"} sub={c.age >= GROWN ? "Choose who you want to get to know, or meet somebody new." : "There is nobody at the moment."} right="Open" onClick={() => game.toLove()} tone={accent} />}
      {love && <Row time="people" art={pic(love.n)} label={love.n} sub={(love.step ? "The two of you are together. " : "You are getting to know each other. ") + feelNow(c, love)} right={meetBlock(c, love) || "Spend a day"} onClick={() => { game.familyDo("day"); setModal(null); }} disabled={!!meetBlock(c, love)} />}
      {love && <Row label={love.step === 1 ? "The Two of You" : "You and " + firstName(love.n)} sub={love.step === 1 ? "What speaks for the two of you, what stands between you, and when you can marry." : "What speaks for you, what stands between you, and how to tell " + (love.g === "f" ? "her" : "him") + "."} right="Open" onClick={() => game.toLove()} tone={accent} />}
      {c.crush && !love && <Row art={pic(c.crush.name)} label={c.crush.name} sub={"The two of you are together. " + how(c.crush)} right="Spend the day" onClick={() => socialize("date")} disabled={c.actions < 1} />}
      {c.spouse && <Row art={pic(c.spouse.name)} label={c.spouse.name} sub={"Your " + spouseWord(c) + ". You have " + (c.kids.length ? c.kids.length + (c.kids.length === 1 ? " child" : " children") : "no children") + "."} right="Have a child" onClick={() => socialize("kid")} disabled={!!kidBlock(c) || c.actions < 1} tone={c.kids.length ? null : accent} />}
      {c.spouse && c.spouse.want && Object.keys(HOME_ACTS).map((k) => { const h = HOME_ACTS[k]; return h.can(c) ? <Row key={k} label={h.l(c)} sub={k === "evening" ? marriageWord(c.spouse) + "." : h.s(c)} right="Together" onClick={() => socialize("home", k)} disabled={c.actions < 1} /> : null; })}
      <Lbl>Your Family</Lbl>
      {c.kids.map((k, i) => (k.estranged && !k.dead ? <Row key={"m" + i} art={pic(k.name)} label={"Go and see " + k.name} sub="The two of you have not talked for a long time." right="Knock" onClick={() => socialize("mend", i)} disabled={c.actions < 1} tone={T.bad} /> : null))}
      {c.kids.map((k, i) => (k.dead ? <Row key={i} art={pic(k.name, { dead: 1 })} label={k.name} sub="Your child, who is dead." right="Look" onClick={() => look({ n: k.name })} /> : (
        <Row key={i} art={pic(k.name)} label={k.name} sub={"Your child, " + k.age + " years old, power " + grade((k.pw || 0)) + (k.trained ? ". You have taught " + (k.gender === "f" ? "her" : "him") + " for " + (k.trained === 1 ? "a year" : k.trained + " years") : "") + "."}
          right={k.age < 5 ? "Too young" : ((k.up || {}).last === c.year) ? "Taught this year" : "Train them"} onClick={() => socialize("raise", i)} disabled={k.age < 5 || c.actions < 1 || (k.up || {}).last === c.year} />)))}
      {sibsOf(c).map((s) => <Row key={"s" + s.name} art={pic(s.name)} label={s.name} sub={"Your " + (s.g === "f" ? "sister" : s.g === "m" ? "brother" : "sibling") + (lifeOf(c, s) ? ", " + lifeOf(c, s) : "") + "."} right={sibAge(c, s) < 6 ? "Spend the day" : "Train together"} onClick={() => socialize("sibling", s.name)} disabled={c.actions < 1} />)}
      {[["f", "father"], ["m", "mother"]].map(([k, w]) => <Row key={k} art={pic(c.parents[k].name, { dead: c.parents[k].alive ? 0 : 1 })} label={c.parents[k].name} sub={"Your " + w + (c.parents[k].alive ? "." : ", who is dead.")} right="Look" onClick={() => look({ n: c.parents[k].name })} />)}
      {c.clan === "Otsutsuki" && (
        <>
          <Lbl c={T.epic}>Lineage</Lbl>
          <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">All of them died long ago, and you come from them.</div>
          {OTSUTSUKI_ANCESTORS.map((a) => (
            <Row key={a.id} label={a.n} sub={a.d + " Deceased, long before you were born."} disabled />
          ))}
        </>
      )}
    </Modal>
  ));
}

export function clansModal(game) {
  const { modal, c, accent, setModal, isLeader, huntRemnant } = game;
  return (modal === "clans" && (() => {
    return (
      <Modal wide title="CLANS" accent={accent} onClose={() => setModal(null)}>
        {c.clan !== "Civilian-born" && (
          <>
            <Lbl c={accent}>The {c.clan}, Your Own</Lbl>
            <ClanFolk game={game} />
          </>
        )}
        <Lbl>The Other Clans</Lbl>
        {WARRING_CLANS.filter((x) => x !== c.clan).map((x) => {
          const ext = c.extinct.includes(x), brk = c.broken.includes(x);
          const allied = c.rule.allies.includes(x), atWar = c.war && c.war.foeClan === x;
          const done = c.hunted[x] || 0;
          return (
            <Row key={x} label={"The " + x}
              sub={ext ? "All of them are dead." : brk ? "They have lost their compound: " + done + " of 3 nests found" : atWar ? "At war with you, under " + headOf(c, x) : allied ? "Sworn to you, under " + headOf(c, x) : "Led by " + headOf(c, x)}
              right={ext ? "Gone" : brk ? "Hunt them" : atWar ? "At war" : allied ? "Allied" : ""}
              onClick={() => (brk ? huntRemnant(x) : null)} disabled={!brk || c.actions < 1}
              tone={ext ? null : brk ? T.blood : allied ? T.good : null} />
          );
        })}
      </Modal>
    );
  })());
}

/* one: only the part asked for, without the row of tabs */
export function lifeModal(game, one) {
  const { modal, accent, c, setModal, setLifeTab, lifeTab, lifeUi } = game;
  return (modal === "life" && (() => {
    const G = accent;
    const H = ({ children, col }) => <Lbl c={col}>{children}</Lbl>;
    const inj = c.injuries || [];
    const stage = ageStage(c);
    const Cd = c.career && CAREERS.find((x) => x.id === c.career.id);
    const open = (c.cases || []).filter((x) => !x.done && !x.cold);
    return (
      <Modal wide title={{ body: "INJURIES AND AGE", cases: "INVESTIGATIONS", work: "PROFESSION", retire: "RETIREMENT" }[lifeTab] || "INJURIES AND AGE"} accent={G} onClose={() => setModal(null)}>
        {!one && <div className="flex gap-1.5 mb-3 flex-wrap">
          {[["body", "Injuries"], ["work", "Profession"], ["retire", "Retirement"], ["cases", "Investigations" + (open.length ? " (" + open.length + ")" : "")]].map(([k2, n2]) => (
            <button key={k2} onClick={() => setLifeTab(k2)} style={{ background: lifeTab === k2 ? G : T.panel2, color: lifeTab === k2 ? ON() : T.soft, border: "1px solid " + (lifeTab === k2 ? G : T.line), borderRadius: 99 }} className="px-3 py-1.5 text-xs font-semibold">{n2}</button>
          ))}
        </div>}

        {lifeTab === "body" && (
          <>
            <div style={{ ...glass(G) }} className="p-3.5">
              <Lbl c={G}>Age {c.age} {"·"} {stage}</Lbl>
              <div style={{ color: T.soft, fontSize: 14, marginTop: 4, lineHeight: 1.45 }}>{AGE_STAGES[stage]}</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 6 }}>
                {c.age >= 45 ? "Speed, Strength and Taijutsu go down a little every year. " : "None of your skills go down because of your age yet. "}
                {c.age >= 40 ? "Your Intellect goes up. " : ""}{c.age >= 50 && !c.rogue ? "Your standing goes up a little every year." : ""}
              </div>
            </div>
            <LostYears c={c} />
            <H col={G}>Lasting Injuries</H>
            {!inj.length && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>You have none. A very hard fight, or a year that you end with little health, can leave one.</div>}
            {inj.map((x) => {
              const I = INJURIES.find((y) => y.id === x.id); if (!I) return null;
              const cut = c.career && c.career.id === "medic" ? 0.5 : 1;
              return (
                <div key={x.id} style={{ background: T.panel2, border: "1px solid " + (x.treated ? T.line : T.blood + "55"), borderRadius: "var(--rad, 10px)" }} className="p-3 mb-2">
                  <div className="flex justify-between items-baseline gap-2"><span style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{I.n}</span><span style={{ color: T.dim, fontSize: 12 }}>since {x.y}{x.treated ? " · treated " + x.treated : ""}</span></div>
                  <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.45 }}>{I.seen}</div>
                  <div style={{ color: T.dim, fontSize: 12 }}>{Object.entries(I.fx).map(([k2, v2]) => (v2 > 0 ? "+" : "") + v2 + " " + k2).join(", ")}</div>
                  {!x.treated && I.heal && <Row label={I.heal === "prosthetic" ? "Get a prosthetic" : "Go to the medics"} sub={(I.heal === "prosthetic" ? "It works for most people. " : "It takes a season, and does not always help. ") + money(Math.round((I.heal === "prosthetic" ? 280000 : 180000) * cut)) + (cut < 1 ? " (half, because you work at the hospital)" : "") + "."} right="Treat" onClick={() => lifeUi("treat", x.id, I.heal)} disabled={c.actions < 1} />}
                  {!I.heal && <div style={{ color: T.dim, fontSize: 14, lineHeight: 1.45 }}>This cannot be treated.</div>}
                </div>
              );
            })}
          </>
        )}

        {lifeTab === "work" && (
          <>
            <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">You can work in a profession beside your missions. It pays you, you get better at it, and you can go on with it when you are old. You can have one at a time.</p>
            {Cd && (
              <div style={{ ...glass(G) }} className="p-3.5 mb-3">
                <Lbl c={G}>Your Profession</Lbl>
                <div style={{ fontFamily: SERIF, fontSize: 17 }} className="font-bold">{CAREER_LEVELS[careerLevel(c.career)]} {Cd.n.toLowerCase()}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>Since {c.career.since} {"·"} worked {c.career.xp || 0} {(c.career.xp || 0) === 1 ? "time" : "times"} {"·"} {careerLevel(c.career) < 2 ? "next level at " + (careerLevel(c.career) === 0 ? 4 : 10) : "a master"}</div>
                <Row label={"Work as " + (/^[aeiou]/i.test(Cd.n) ? "an " : "a ") + Cd.n.toLowerCase()} sub={Cd.d} right="Work" onClick={() => lifeUi("work")} disabled={c.actions < 1} tone={G} />
                <Row sure="What you have learned in it stays with you, but your place is gone." label="Give it up" sub="You can start another profession afterward." right="Give up" onClick={() => lifeUi("quit")} />
              </div>
            )}
            {!Cd && CAREERS.map((x) => (
              <Row key={x.id} label={x.n} sub={x.d + (x.need(c) ? "" : " · needs: " + x.needTxt)} right={x.need(c) ? "Take it up" : "Locked"} onClick={() => lifeUi("career", x.id)} disabled={!x.need(c) || c.actions < 1} />
            ))}
          </>
        )}

        {lifeTab === "retire" && (
          <>
            {c.retiredLife ? (
              <div style={{ ...glass(G) }} className="p-3.5">
                <Lbl c={G}>Retired Since {c.retiredLife.since}</Lbl>
                <div style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{(RETIREMENTS.find((x) => x.id === c.retiredLife.id) || {}).n}</div>
                <div style={{ color: T.soft, fontSize: 14, marginTop: 4, lineHeight: 1.45 }}>{(RETIREMENTS.find((x) => x.id === c.retiredLife.id) || {}).d} Your students visit you, the village asks for your advice, and in an emergency somebody may still come to your door.</div>
              </div>
            ) : c.age < 35 ? (
              <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>You can retire from the age of thirty-five.</div>
            ) : c.rogue ? (
              <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>You cannot retire while you are wanted.</div>
            ) : (
              <>
                <p style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-2">You can give up active duty. You will not be sent on missions anymore, and live from something else.</p>
                {RETIREMENTS.map((r) => <Row sure="You will not go back into the service." key={r.id} label={r.n} sub={r.d + " About " + money(r.income) + " a year." + (r.need && !r.need(c) ? " · not open to you" : "")} right="Retire" onClick={() => lifeUi("retire", r.id)} disabled={(r.need && !r.need(c)) || c.actions < 1} />)}
              </>
            )}
          </>
        )}

        {lifeTab === "cases" && <Inquiries game={game} />}
      </Modal>
    );
  })());
}

export function myclanModal(game) {
  const { modal, c, setModal } = game;
  return (modal === "myclan" && bornClan(c) && isCelestialClan(c) && (() => {
    /* who else there has ever been, and what became of them */
    const line = [
      ["kaguya", "Ate the fruit of the God Tree herself, and did not ask the others for permission."],
      ["isshiki", "Came to this world with Kaguya, who nearly killed him and left him behind. He waited a thousand years for another chance."],
      ["momoshiki", "Came to plant a God Tree here and to eat its fruit."],
      ["urashiki", "Came for the same reason, and stole chakra from the tailed beasts for it."],
    ];
    const alive = (id) => NAMED[id] && !isDead(c, id);
    const ch = c.otsu || 0;
    return (
      <Modal wide title="THE CELESTIAL LINE" accent={T.epic} onClose={() => setModal(null)}>
        <div style={{ ...glass(T.epic) }} className="p-4 mb-3">
          <div style={{ fontFamily: SERIF, fontSize: 24, lineHeight: 1 }} className="font-bold">The Otsutsuki</div>
          <div style={{ color: T.dim, fontSize: 14, lineHeight: 1.5, marginTop: 6 }}>
            Your family has no compound, no elders and no ranks. There have never been many Otsutsuki, and most of them are dead, sealed or on the moon. You are stronger than any human, and can decide what you want to do with this world.
          </div>
          <div className="flex gap-2 mt-3 flex-wrap">
            <div style={{ flex: 1, minWidth: 130, background: T.ink, border: "1px solid " + T.epic + "44", borderRadius: "var(--rad, 10px)" }} className="px-3 py-2">
              <div style={{ color: T.dim, fontSize: 12 }}>Celestial Chakra</div>
              <div style={{ color: T.epic, fontVariantNumeric: "tabular-nums" }} className="text-lg font-bold">{ch}</div>
            </div>
            <div style={{ flex: 1, minWidth: 130, background: T.ink, border: "1px solid " + T.line, borderRadius: "var(--rad, 10px)" }} className="px-3 py-2">
              <div style={{ color: T.dim, fontSize: 12 }}>The Fruit</div>
              <div style={{ color: c.fruit ? T.gold : T.dim }} className="text-sm font-bold">{c.fruit ? "Eaten" : "Not yet"}</div>
            </div>
            <div style={{ flex: 1, minWidth: 130, background: T.ink, border: "1px solid " + T.line, borderRadius: "var(--rad, 10px)" }} className="px-3 py-2">
              <div style={{ color: T.dim, fontSize: 12 }}>Your Eyes</div>
              <div style={{ color: T.blood }} className="text-sm font-bold">{c.eye ? (c.eye.rinnegan ? "Rinnegan" : c.eye.tenseigan ? "Tenseigan" : c.eye.t || "Byakugan") : "Byakugan"}</div>
            </div>
          </div>
        </div>
        <Lbl>Other Otsutsuki</Lbl>
        {line.map(([id, what]) => (
          <div key={id} className="py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}>
            <div className="flex justify-between items-baseline gap-2 flex-wrap">
              <span style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{NAMED[id] ? NAMED[id].name : id}</span>
              <span style={{ color: alive(id) ? T.epic : T.dim, fontSize: 12, fontWeight: 700 }}>
                {alive(id) ? "Still Out There" : "Accounted for"}
              </span>
            </div>
            <div style={{ color: T.soft, fontSize: 14, lineHeight: 1.45, marginTop: 2 }}>{what}</div>
          </div>
        ))}
        <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mt-3">
          Hagoromo and Hamura lived too long ago to be listed here. All shinobi have their chakra from the two of them.
        </div>
        {(() => { const lore = CLAN_LORE[CELESTIAL]; return lore ? (
          <>
            <Lbl>Origin</Lbl>
            <div style={{ ...glass() }} className="p-3.5">
              <div style={{ color: T.gold, fontSize: 12 }} className="mb-2">{lore.seat}</div>
              <div style={{ fontSize: 14, lineHeight: 1.5, color: T.soft }}>{lore.past}</div>
            </div>
          </>
        ) : null; })()}
        <button onClick={() => { setModal(null); setTimeout(() => setModal("otsu"), 120); }}
          style={{ background: T.epic + "22", border: "1px solid " + T.epic, color: T.epic, borderRadius: "var(--rad, 10px)" }}
          className="w-full mt-4 py-2.5 font-bold text-xs tracking-widest">OPEN THE CELESTIAL</button>
      </Modal>
    );
  })());
}

export function myclanModal2(game) {
  const { modal, c, setModal, pw, bornClanAct, accent } = game;
  return (modal === "myclan" && bornClan(c) && !isCelestialClan(c) && (() => {
    const roster = (c.clanMembers && c.clanMembers[c.clan]) || [];
    const idx = clanRankIdx(c);
    const gate = CLAN_GATES[idx];
    const head = c.clanHeadIsYou ? c.name : headOf(c, c.clan);
    const canon = canonHead(c, c.clan);
    return (
      <Modal wide title={("THE " + c.clan + " CLAN").toUpperCase()} accent={T.epic} onClose={() => setModal(null)}>
        <div style={{ ...glass(T.epic) }} className="p-4 mb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div style={{ fontFamily: SERIF, fontSize: 24, lineHeight: 1 }} className="font-bold">The {c.clan}</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 4 }}>
                Head of the clan: <b style={{ color: c.clanHeadIsYou ? T.gold : T.soft }}>{head}{c.clanHeadIsYou ? " (you)" : ""}</b>
                {canon && !c.clanHeadIsYou ? ", and still has a part in the series" : ""}
              </div>
            </div>
            <div className="text-right">
              <div style={{ color: T.epic, fontSize: 12, fontWeight: 800 }}>{(c.clanRole || "Untested")}</div>
              <div style={{ color: T.dim, fontSize: 12 }}>standing in the house {c.clanStanding || 0}</div>
            </div>
          </div>
          <div className="flex gap-1.5 mt-3">
            {CLAN_LADDER.map((r, i) => (
              <div key={r} style={{ flex: 1, textAlign: "center", padding: "5px 3px", borderRadius: "var(--rad, 8px)",
                background: i <= idx ? T.epic + "22" : "rgba(255,255,255,.03)",
                border: "1px solid " + (i === idx ? T.epic : i < idx ? T.epic + "44" : "rgba(255,255,255,.07)"),
                color: i <= idx ? T.text : T.dim, fontSize: 12, fontWeight: 700 }}>{r}</div>
            ))}
          </div>
          {c.house && <button className="self-link" data-do="compound" onClick={() => setModal("compound")} style={{ border: "1px solid " + T.epic, background: T.epic + "1f", color: T.text, marginTop: 10 }}><span><b>The compound</b></span></button>}
          {gate && !c.clanHeadIsYou && (
            <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mt-2.5">
              To be named <b style={{ color: T.soft }}>{gate.to}</b>: {gate.d} They want {gate.need} standing in the clan (you have {c.clanStanding || 0}) and enough power ({grade(gate.pw)}, you are {grade(pw)}).
            </div>
          )}
          {idx === 3 && !c.clanHeadIsYou && (
            <div style={{ color: T.gold, fontSize: 13.5, lineHeight: 1.45 }} className="mt-2.5">
              You are a War Captain. The seat comes to you when {head} dies or retires, if the elders think more of you than of the other captains.
            </div>
          )}
        </div>
        {!c.clanHeadIsYou && (
          <>
            <Lbl>Serving the House</Lbl>
            {c.age < 6 ? (
              <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>
                You are {c.age}. You are too young to do anything for the clan.
              </div>
            ) : (
              <>
                <Row label="Work for the clan" sub={c.age < 10 ? "You sweep the hall and carry water. The elders notice who helps." : "You guard travelers, go on patrols and help at funerals. The elders notice who helps."} right="+standing" onClick={() => bornClanAct("serve")} disabled={c.actions < 1} />
                <Row label="Go on a mission for the clan" sub={c.rank < 2 ? "You have to be a Genin first." : "It is dangerous. If it goes well, the clan will respect you much more, and if it goes wrong, less."} right="+9 to 16" onClick={() => bornClanAct("prove")} disabled={c.actions < 1 || c.rank < 2} tone={c.rank >= 2 ? T.gold : null} />
                <Row label="Speak before the elders" sub={c.age < 12 ? "They do not listen to children. You have to be twelve." : "You suggest something that the clan should do. It depends on your Intellect: " + grade(c.stats.int) + "."} right="+standing" onClick={() => bornClanAct("elders")} disabled={c.actions < 1 || c.age < 12} />
                {idx >= 2 && <Row label="Challenge a War Captain" sub="If you win, you take their place. The whole clan is watching, so you lose respect if you are beaten." right="Challenge" onClick={() => bornClanAct("challenge")} disabled={c.actions < 1 || c.rank < 3} tone={T.blood} />}
              </>
            )}
          </>
        )}
        {c.clanHeadIsYou && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }} className="mb-3">You lead the clan, and decide what it does.</div>}
        {(() => {
          /* where the name came from, which the game knew and never said */
          const lore = CLAN_LORE[c.clan];
          if (!lore) return null;
          return (
            <>
              <Lbl>The history of the clan</Lbl>
              <div style={{ ...glass() }} className="p-3.5 mb-3">
                <div style={{ color: T.gold, fontSize: 12 }} className="mb-2">{seatOf(c.clan)}{c.cameFrom ? ". " + leftBecause(c.clan) : ""}</div>
                <div style={{ fontSize: 14, lineHeight: 1.5, color: T.soft }}>{lore.past}</div>
                {lore.names && lore.names.length ? (
                  <>
                    <div style={{ borderTop: "1px solid " + T.line, margin: "11px 0 9px" }} />
                    <Lbl>Famous Members</Lbl>
                    {lore.names.map(([n2, what], i) => (
                      <div key={i} className="mb-2" style={{ paddingLeft: 9, borderLeft: "2px solid " + accent + "55" }}>
                        <span style={{ fontFamily: SERIF, fontSize: 13, color: T.text }} className="font-bold">{n2}</span>
                        <span style={{ color: T.dim, fontSize: 12, lineHeight: 1.45 }}>, {what}.</span>
                      </div>
                    ))}
                  </>
                ) : null}
              </div>
            </>
          );
        })()}
        {(c.broken || []).includes(c.clan) && <p data-fell style={{ color: T.text, fontFamily: SERIF, borderLeft: "3px solid " + T.blood, padding: "4px 0 4px 12px" }} className="mt-4">{c.clanNight && c.clanNight.y ? "The " + c.clan + " were killed in " + c.clanNight.y + " AH. " : "The " + c.clan + " are gone. "}{cap(ask("clanLeft", c) || "only you left")}. {(() => { const b = backIn(c); return b ? "The clan is counted as a clan again when eight years have passed (" + (b.years ? b.years + " to go" : "done") + "), two of its houses stand again (" + Math.min(2, b.rooms) + " of 2) and somebody of the family is alive (" + (b.family ? "yes" : "no") + ")." : "Children, matches and the compound are how a clan comes back."; })()}</p>}
        <Lbl>Clan Roll</Lbl>
        {(() => {
          /* you are on your own clan's roll, at the rank the elders have you at */
          const headNow = c.clanHeadIsYou ? c.name : headOf(c, c.clan);
          const live = roster.filter((m) => m.alive && m.name !== c.name && !(c.clanHeadIsYou && m.role === "Clan Head") && !headIsGone(c, m.name))
            .map((m) => (m.role === "Clan Head" ? { ...m, name: headNow } : m))
            .filter((m, i2, a2) => a2.findIndex((x) => x.name === m.name) === i2);
          /* after the night it fell there is nobody on the roll but the people in your house */
          if ((c.broken || []).includes(c.clan)) { live.length = 0; (ask("clanHouse", c) || []).forEach((p) => live.push({ name: p.name, role: "Untested", pw: p.pw || 12 })); }
          const mine = { name: c.name, role: c.clanHeadIsYou ? "Clan Head" : (c.clanRole || "Untested"), you: true, pw: power(c) };
          const order = CLAN_LADDER.slice().reverse();
          const all = live.concat([mine]).sort((a2, b2) => order.indexOf(a2.role) - order.indexOf(b2.role) || (b2.pw || 0) - (a2.pw || 0));
          return all.slice(0, 16).map((m, i) => (
            <div key={i} className="flex justify-between items-center py-1.5"
              style={{ borderBottom: "1px solid rgba(255,255,255,.05)", fontSize: 12, background: m.you ? T.epic + "12" : "none", borderRadius: m.you ? 6 : 0, paddingLeft: m.you ? 6 : 0, paddingRight: m.you ? 6 : 0 }}>
              <span style={{ fontFamily: SERIF, color: m.you ? T.epic : T.text }}>{m.name}{m.you ? ", you" : ""}</span>
              <span className="flex items-center gap-2">
                {m.pw ? <span style={{ width: 38, height: 3, background: "rgba(0,0,0,.5)", borderRadius: 99, display: "inline-block" }}>
                  <span style={{ display: "block", width: cl(m.pw) + "%", height: "100%", background: m.you ? T.epic : T.soft, borderRadius: 99 }} />
                </span> : null}
                <span style={{ color: m.you ? T.epic : T.dim, minWidth: 74, textAlign: "right" }}>{m.role}</span>
              </span>
            </div>
          ));
        })()}
      </Modal>
    );
  })());
}

export function villagerollModal(game) {
  const { modal, c, accent, setModal } = game;
  return (modal === "villageroll" && (() => {
    const vid = c.founded ? c.village : c.village;
    const roll2 = villageRoll(c, vid);
    if (!roll2) return null;
    return (
      <Modal wide title={("THE ROLL OF " + (c.founded ? c.founded.name : roll2.v.name)).toUpperCase()} accent={accent} onClose={() => setModal(null)}>
        <div style={{ ...glass(accent) }} className="p-3.5 mb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <div style={{ fontFamily: SERIF, fontSize: 20, lineHeight: 1 }} className="font-bold">{c.founded ? c.founded.name : roll2.v.name}</div>
              <div style={{ color: T.dim, fontSize: 12, marginTop: 3 }}>{roll2.v.land} · about {roll2.total} on the rolls · founded {AH(VILLAGE_FOUNDED[vid] || 890)}</div>
            </div>
            {roll2.strongest && (
              <div className="text-right">
                <div style={{ color: T.gold, fontSize: 12, fontWeight: 800 }}>Strongest in the Village</div>
                <div style={{ fontFamily: SERIF, fontSize: 16 }} className="font-bold">{roll2.strongest.name}{roll2.strongest.you ? " (you)" : ""}</div>
                <div style={{ color: T.dim, fontSize: 12 }}>{roll2.strongest.note} · power {grade(roll2.strongest.pw)}</div>
              </div>
            )}
          </div>
        </div>
        {roll2.rows.map((row) => (
          <div key={row.rank} className="mb-3">
            <div className="flex items-baseline justify-between mb-1.5">
              <div style={{ color: T.soft, fontSize: 12 }} className="font-bold">{row.rank}</div>
              <div style={{ color: T.dim, fontSize: 12 }}>{row.count} on the roll <span style={{ opacity: .85 }}>· age · power</span></div>
            </div>
            {row.people.length ? row.people.map((p2, i) => (
              <div key={i} className="flex justify-between items-center py-1.5" style={{ borderBottom: "1px solid rgba(255,255,255,.05)", fontSize: 12 }}>
                <span className="flex items-center gap-2"><Mug c={c} n={p2.name} h={{ age: p2.age, vid: c.village, id: p2.named, g: p2.g }} size={30} />{p2.known ? <button type="button" data-person={p2.name} onClick={() => game.look({ n: p2.name })} style={{ fontFamily: SERIF, color: T.text, background: "transparent", border: 0, padding: 0, textDecoration: "underline", textDecorationColor: T.dim, textUnderlineOffset: 3, cursor: "pointer" }}>{p2.name}</button> : <span style={{ fontFamily: SERIF, color: p2.you ? T.gold : T.text }}>{p2.name}{p2.you ? ", you" : ""}</span>}</span>
                <span className="flex items-center gap-2">
                  <span style={{ color: T.dim, fontSize: 12 }}>{p2.note}</span>
                  <span title="age" style={{ color: p2.age == null ? T.line : T.dim, fontSize: 12, fontVariantNumeric: "tabular-nums", minWidth: 24, textAlign: "right" }}>{p2.age == null ? "\u2014" : p2.age}</span>
                  <span style={{ color: T.soft, fontSize: 12, fontVariantNumeric: "tabular-nums", minWidth: 26, textAlign: "right" }}>{grade(p2.pw)}</span>
                  <span style={{ width: 42, height: 3, background: "rgba(0,0,0,.5)", borderRadius: 99, display: "inline-block" }}>
                    <span style={{ display: "block", width: cl(p2.pw) + "%", height: "100%", background: p2.you ? T.gold : accent, borderRadius: 99 }} />
                  </span>
                </span>
              </div>
            )) : <div style={{ color: T.dim, fontSize: 12, fontStyle: "italic" }}>{row.count === 1 ? "One person has" : row.count + " people have"} this rank, and you do not know {row.count === 1 ? "them" : "any of them"}.</div>}
          </div>
        ))}
      </Modal>
    );
  })());
}

export function profileModal(game) {
  const { modal, accent, setModal, c, pw, chooseEpithet } = game;
  return (modal === "profile" && (
    <Modal wide title="TITLES AND RECORD" accent={accent} onClose={() => setModal(null)}>
      <div className="lk-you" style={{ marginBottom: 14 }}><button className="lk-you-fig" onClick={() => setModal("mirror")} aria-label="Appearance"><Figure look={lookOfLife(c)} w={112} h={168} scene="dusk" /></button><div><b style={{ fontFamily: SERIF, fontSize: 21, color: T.text }}>{c.name}</b><p className="v13-p" style={{ color: T.soft }}>{describe(lookOfLife(c))}</p><button className="ar-b" onClick={() => setModal("mirror")} style={{ background: T.panel2, border: "1px solid " + accent + "88", color: T.text }}>Appearance</button></div></div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4 text-sm">
        {[["Missions", c.missions + " (" + c.sMissions + " S-rank)"], ["Battles won", c.wins], ["Kills", c.kills], ["Power", grade(pw)], ["Battle HP", maxHP(c)], ["Chakra pool", maxCK(c)]].map(([l, v2]) => (
          <div key={l}><div style={{ color: T.dim }} className="text-xs">{l}</div><div className="font-semibold">{v2}</div></div>
        ))}
      </div>
      {c.titles.length > 0 && <div className="mb-4 flex flex-wrap gap-2">{c.titles.map((t, i) => <Chip key={i} col={T.gold}>{t}</Chip>)}</div>}
      {(c.epithets || []).length > 0 && (
        <div className="mb-4">
          <Lbl>Epithets</Lbl>
          <div style={{ color: T.soft, fontSize: 13.5, lineHeight: 1.45 }} className="mb-2">
            People have given you these names for what you have done. You can choose what you want to be called, or leave it to them.
          </div>
          {c.epithets.map((e, i) => (
            <Row key={i} label={e} sub={c.epithetPicked && c.epithet === e ? "This is what people call you" : "You do not use it at the moment"}
              right={c.epithetPicked && c.epithet === e ? "In use" : "Use this"}
              onClick={() => chooseEpithet(e)} disabled={c.epithetPicked && c.epithet === e} tone={c.epithetPicked && c.epithet === e ? T.gold : null} />
          ))}
          <Row label="Let the world decide" sub="People call you by whatever has impressed them most."
            right={!c.epithetPicked ? "In use" : "Use"} onClick={() => chooseEpithet(null)} disabled={!c.epithetPicked} tone={!c.epithetPicked ? T.gold : null} />
        </div>
      )}
      <Lbl>Jutsu ({c.jutsu.length})</Lbl>
      {c.jutsu.length === 0 && <div style={{ color: T.soft, fontSize: 14.5, lineHeight: 1.45 }}>You have not learned a single technique yet.</div>}
      {["LEGENDARY", "Ninjutsu", "Taijutsu", "Illusion", "Transformation", "Defense", "Evasion", "Support", "Healing", "Technique"].map((cat) => {
        const list = c.jutsu.filter((j) => moveCat(MOVES[j]).t === cat);
        if (!list.length) return null;
        return (
          <div key={cat} className="mb-3">
            <div style={{ color: moveCat({ tier: cat === "LEGENDARY" ? 6 : 0, kind: cat === "Taijutsu" ? "tai" : cat === "Illusion" ? "gen" : cat === "Healing" ? "heal" : "nin" }).c, fontSize: 12 }} className="mb-1 font-bold">{cat} ({list.length})</div>
            <div className="flex flex-wrap gap-2">
              {list.map((j, i) => { const m = MOVES[j]; return <span key={i} data-skill={j} tabIndex={0}><Chip col={m && m.tier >= 6 ? T.gold : m && m.nature ? NC[m.nature] : T.text}>{j}{m && m.pow ? " · " + m.pow : ""}</Chip></span>; })}
            </div>
          </div>
        );
      })}
    </Modal>
  ));
}
